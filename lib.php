<?php
// Shared helpers: config, JWT/RS256, storage, HTTP, rate limits. Not opened directly.
declare(strict_types=1);
if (!defined('VVA_LTI')) { define('VVA_LTI', true); }

class LtiError extends RuntimeException {
    public string $detail;
    public function __construct(string $m = '', string $detail = '') { parent::__construct($m); $this->detail = $detail; }
}

function cfg(): array { static $c = null; if ($c === null) { $c = require __DIR__ . '/config.php'; } return $c; }
function bot(): array { static $b = null; if ($b === null) { $b = require __DIR__ . '/content.php'; } return $b; }
function base_url(): string { return rtrim((string)(cfg()['base_url'] ?? ''), '/'); }
function h(string $s): string { return htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }

function send_headers(): void {
    $fa = cfg()['frame_ancestors'] ?? [];
    header('Content-Security-Policy: frame-ancestors ' . ($fa ? implode(' ', $fa) : "'none'"));
    header('X-Robots-Tag: noindex, nofollow');
    header('Cache-Control: no-store');
    header('Referrer-Policy: no-referrer');
    header('Permissions-Policy: microphone=(self)');
}

function b64u_enc(string $s): string { return rtrim(strtr(base64_encode($s), '+/', '-_'), '='); }
function b64u_dec(string $s): string {
    $r = base64_decode(strtr($s, '-_', '+/') . str_repeat('=', (4 - strlen($s) % 4) % 4), true);
    return $r === false ? '' : $r;
}

/* ---------- storage (no cookies are used anywhere) ---------- */
function storage_dir(): string {
    $d = cfg()['storage_dir'] ?? (__DIR__ . '/storage');
    if (!is_dir($d)) { @mkdir($d, 0750, true); }
    if (!is_file($d . '/.htaccess')) {
        @file_put_contents($d . '/.htaccess', "<IfModule mod_authz_core.c>\nRequire all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\nDeny from all\n</IfModule>\n");
    }
    return rtrim($d, '/');
}
function storage_gc(): void {
    if (random_int(1, 25) !== 1) { return; }
    foreach (glob(storage_dir() . '/{state,rate,daily}-*', GLOB_BRACE) ?: [] as $f) {
        if (is_file($f) && filemtime($f) < time() - 172800) { @unlink($f); }
    }
}
function save_state(string $state, string $nonce): void {
    storage_gc();
    file_put_contents(storage_dir() . '/state-' . hash('sha256', $state) . '.json', json_encode(['nonce' => $nonce, 't' => time()]), LOCK_EX);
}
function take_state(string $state): ?array {
    $f = storage_dir() . '/state-' . hash('sha256', $state) . '.json';
    if (!is_file($f)) { return null; }
    $d = json_decode((string)file_get_contents($f), true);
    @unlink($f);
    return (is_array($d) && time() - (int)$d['t'] <= 600) ? $d : null;
}

/* ---------- HTTP ---------- */
function http(string $method, string $url, $body = null, array $headers = [], int $timeout = 25): array {
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_CUSTOMREQUEST => $method, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => $timeout,
        CURLOPT_CONNECTTIMEOUT => 10, CURLOPT_HTTPHEADER => array_merge(['User-Agent: VVA-LTI-Tool/1.0'], $headers), CURLOPT_FOLLOWLOCATION => false,
    ]);
    if ($body !== null) { curl_setopt($ch, CURLOPT_POSTFIELDS, $body); }
    $out = curl_exec($ch);
    $status = (int)curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
    $err = curl_error($ch);
    curl_close($ch);
    if ($out === false) { return [0, $err]; }
    return [$status, (string)$out];
}

/* ---------- RSA / JWT ---------- */
function der_len(int $l): string { if ($l < 128) { return chr($l); } $b = ltrim(pack('N', $l), "\0"); return chr(0x80 | strlen($b)) . $b; }
function der_int(string $x): string { $x = ltrim($x, "\0"); if ($x === '' || ord($x[0]) > 127) { $x = "\0" . $x; } return "\x02" . der_len(strlen($x)) . $x; }
function der_seq(string $x): string { return "\x30" . der_len(strlen($x)) . $x; }
function jwk_to_pem(array $jwk): string {
    $rsa = der_seq(der_int(b64u_dec($jwk['n'])) . der_int(b64u_dec($jwk['e'])));
    $bit = "\x03" . der_len(strlen($rsa) + 1) . "\0" . $rsa;
    $spki = der_seq(hex2bin('300d06092a864886f70d0101010500') . $bit);
    return "-----BEGIN PUBLIC KEY-----\n" . chunk_split(base64_encode($spki), 64, "\n") . "-----END PUBLIC KEY-----\n";
}

function tool_private_key() {
    $pem = trim((string)(cfg()['private_key'] ?? ''));
    if ($pem === '') { throw new LtiError('The tool key is not set. Run setup.php and paste the key into config.php.'); }
    $k = openssl_pkey_get_private($pem);
    if (!$k) { throw new LtiError('The private_key in config.php could not be read. Re-run setup.php (or re-paste the key without changes).'); }
    return $k;
}
function tool_jwk(): array {
    $d = openssl_pkey_get_details(tool_private_key());
    $n = b64u_enc($d['rsa']['n']); $e = b64u_enc($d['rsa']['e']);
    return ['kty' => 'RSA', 'alg' => 'RS256', 'use' => 'sig', 'kid' => substr(hash('sha256', $n . $e), 0, 16), 'n' => $n, 'e' => $e];
}
function jwt_sign(array $payload): string {
    $jwk = tool_jwk();
    $head = b64u_enc(json_encode(['typ' => 'JWT', 'alg' => 'RS256', 'kid' => $jwk['kid']]));
    $body = b64u_enc(json_encode($payload, JSON_UNESCAPED_SLASHES));
    openssl_sign("$head.$body", $sig, tool_private_key(), OPENSSL_ALGO_SHA256);
    return "$head.$body." . b64u_enc($sig);
}

function platform_keys(bool $refresh = false): array {
    $cache = storage_dir() . '/platform-jwks.json';
    if (!$refresh && is_file($cache) && filemtime($cache) > time() - 3600) {
        $k = json_decode((string)file_get_contents($cache), true);
        if (!empty($k['keys'])) { return $k['keys']; }
    }
    [$st, $body] = http('GET', cfg()['platform']['jwks_url']);
    $k = json_decode($body, true);
    if ($st !== 200 || empty($k['keys'])) { throw new LtiError('Could not fetch the Canvas public keys (HTTP ' . $st . ').'); }
    file_put_contents($cache, $body, LOCK_EX);
    return $k['keys'];
}

/** Verify a Canvas-signed JWT; returns [header, payload]. */
function jwt_verify_platform(string $jwt): array {
    $parts = explode('.', $jwt);
    if (count($parts) !== 3) { throw new LtiError('Launch token is malformed.'); }
    $head = json_decode(b64u_dec($parts[0]), true); $payload = json_decode(b64u_dec($parts[1]), true);
    if (!is_array($head) || !is_array($payload) || ($head['alg'] ?? '') !== 'RS256') { throw new LtiError('Launch token is not RS256.'); }
    $sig = b64u_dec($parts[2]);
    foreach ([false, true] as $refresh) {
        foreach (platform_keys($refresh) as $jwk) {
            if (($jwk['kid'] ?? null) !== ($head['kid'] ?? null) || ($jwk['kty'] ?? '') !== 'RSA') { continue; }
            if (openssl_verify($parts[0] . '.' . $parts[1], $sig, jwk_to_pem($jwk), OPENSSL_ALGO_SHA256) === 1) { return [$head, $payload]; }
        }
    }
    throw new LtiError('Launch token signature could not be verified.');
}

/* ---------- chat session tokens (HMAC, carried in the page, not in cookies) ---------- */
function session_secret(): string { return hash_hmac('sha256', 'vva-chat-session', (string)cfg()['private_key'], true); }
function make_session_token(array $claims): string {
    $p = b64u_enc(json_encode($claims));
    return $p . '.' . b64u_enc(hash_hmac('sha256', $p, session_secret(), true));
}
function read_session_token(string $t): ?array {
    $parts = explode('.', $t);
    if (count($parts) !== 2) { return null; }
    if (!hash_equals(b64u_enc(hash_hmac('sha256', $parts[0], session_secret(), true)), $parts[1])) { return null; }
    $c = json_decode(b64u_dec($parts[0]), true);
    return (is_array($c) && ($c['exp'] ?? 0) > time()) ? $c : null;
}

/* ---------- rate limits ---------- */
function rate_ok(string $sid, int $max, int $window): bool {
    $f = storage_dir() . '/rate-' . preg_replace('/[^a-f0-9]/', '', $sid) . '.json';
    $fh = fopen($f, 'c+'); if (!$fh) { return true; }
    flock($fh, LOCK_EX);
    $times = json_decode((string)stream_get_contents($fh), true) ?: [];
    $times = array_values(array_filter($times, fn($t) => $t > time() - $window));
    $ok = count($times) < $max;
    if ($ok) { $times[] = time(); }
    ftruncate($fh, 0); rewind($fh); fwrite($fh, json_encode($times));
    flock($fh, LOCK_UN); fclose($fh);
    return $ok;
}
function daily_ok(int $cap, string $name = 'msg'): bool {
    $f = storage_dir() . '/daily-' . $name . '-' . gmdate('Ymd') . '.txt';
    $fh = fopen($f, 'c+'); if (!$fh) { return true; }
    flock($fh, LOCK_EX);
    $n = (int)stream_get_contents($fh);
    $ok = $n < $cap;
    if ($ok) { ftruncate($fh, 0); rewind($fh); fwrite($fh, (string)($n + 1)); }
    flock($fh, LOCK_UN); fclose($fh);
    return $ok;
}

/* ---------- simple pages ---------- */
function page_error(string $msg, int $code = 400, string $detail = ''): void {
    http_response_code($code);
    send_headers();
    echo '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Tool error</title>'
       . '<style>body{font:16px/1.5 Arial,sans-serif;color:#1a1a1a;margin:0;padding:24px}main{max-width:640px;border-left:6px solid #9d1c2e;padding:8px 16px}h1{font-size:1.2rem;margin:0 0 8px}</style></head><body><main role="alert"><h1>This tool could not start</h1><p>'
       . h($msg) . '</p>' . ($detail !== '' ? '<p>' . h($detail) . '</p>' : '') . '</main></body></html>';
    exit;
}

/* ---------- JSON API helpers (voice endpoints) ---------- */
function json_out(array $a, int $code = 200): void { http_response_code($code); header('Content-Type: application/json; charset=utf-8'); echo json_encode($a); exit; }
/** Checks POST, session token, OpenAI key and voice rate limits. Returns the session claims. */
function api_guard(string $token, string $kind): array {
    header('Cache-Control: no-store');
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') { json_out(['error' => 'POST only'], 405); }
    $sess = read_session_token($token);
    if (!$sess) { json_out(['error' => 'Your session ended. Reload the page to keep going.'], 401); }
    $c = cfg();
    if (($c['openai']['api_key'] ?? '') === '') { json_out(['error' => 'The tool is not finished being set up.'], 503); }
    if (!rate_ok(md5($sess['sid'] . $kind), (int)$c['limits']['voice_turns_per_hour'], 3600)) { json_out(['error' => 'You have used a lot of voice turns. Please take a break and try again later.'], 429); }
    if (!daily_ok((int)$c['limits']['daily_voice_cap'], $kind)) { json_out(['error' => 'Voice practice has reached its limit for today. Please try again tomorrow.'], 429); }
    return $sess;
}
