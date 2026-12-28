<?php
// Step 1: open diag.php?x=1 - every line should say OK before you go on. Delete this file when finished.
require __DIR__ . '/lib.php';
if (($_GET['x'] ?? '') !== '1') { http_response_code(404); exit; }
send_headers();
header('Content-Type: text/html; charset=utf-8');

$rows = [];
function chk(string $label, bool $ok, string $note = ''): void { global $rows; $rows[] = [$label, $ok, $note]; }

try { $c = cfg(); $b = bot(); } catch (Throwable $e) { echo 'config.php or content.php has an error: ' . h($e->getMessage()); exit; }
$pl = $c['platform'];

chk('PHP 7.4 or newer', version_compare(PHP_VERSION, '7.4', '>='), PHP_VERSION);
foreach (['openssl', 'curl', 'json', 'mbstring'] as $x) { chk("PHP extension: $x", extension_loaded($x)); }
$sd = storage_dir();
chk('storage/ folder is writable', is_writable($sd), $sd);

$base = base_url();
$here = (isset($_SERVER['HTTPS']) ? 'https' : 'http') . '://' . ($_SERVER['HTTP_HOST'] ?? '') . rtrim(dirname($_SERVER['REQUEST_URI'] ?? ''), '/');
chk('base_url is set and uses https', str_starts_with($base, 'https://') && !str_contains($base, '['), $base);
chk('base_url matches this folder', strcasecmp($base, $here) === 0, 'this page is at ' . $here);
chk('frame_ancestors is set', !empty($c['frame_ancestors']), implode(' ', (array)$c['frame_ancestors']));
chk('Tool has its title (content.php)', trim((string)$b['title']) !== '', (string)$b['title']);
$gd = __DIR__ . '/game';
foreach (['index.html', 'game.js', 'art.js', 'style.css', 'data.js', 'data.json'] as $f) { chk("Game file: game/$f", is_file("$gd/$f")); }
$data = is_file("$gd/data.json") ? json_decode((string)file_get_contents("$gd/data.json"), true) : null;
$nLines = is_array($data) ? count($data['lines']) : 0;
$nAudio = count(glob("$gd/audio/*.mp3") ?: []);
$remote = rtrim((string)($c['game_base_url'] ?? ''), '/');
if ($remote !== '') {
    // Game and voices are served from GitHub Pages, so check them there.
    [$s1, $b1] = http('GET', $remote . '/index.html', null, [], 15);
    chk('GitHub Pages game loads (game_base_url)', $s1 === 200 && str_contains($b1, '<!--BASE-->'), $remote . '/index.html  HTTP ' . $s1);
    [$s2, $b2] = http('GET', $remote . '/audio/lupe_greet_am.mp3', null, [], 20);
    chk('A vendor voice loads from GitHub Pages', $s2 === 200 && strlen($b2) > 500, 'audio/lupe_greet_am.mp3  HTTP ' . $s2 . ' (the voices are made by the GitHub Action)');
} else {
    chk('game/audio/ folder is writable (needed once, for make-audio.php)', is_dir("$gd/audio") && is_writable("$gd/audio"), "$gd/audio");
    chk('Vendor audio files made', $nLines > 0 && $nAudio >= $nLines, "$nAudio of $nLines lines have an mp3 (the game still works without them, using the browser voice)");
}

try { $jwk = tool_jwk(); chk('Private key loads', true, 'key id ' . $jwk['kid']); }
catch (Throwable $e) { chk('Private key loads', false, $e->getMessage()); }

[$s, $body] = http('GET', $base . '/jwks.php', null, [], 10);
$j = json_decode($body, true);
chk('Public key is reachable at jwks.php', $s === 200 && !empty($j['keys'][0]['n']), 'HTTP ' . $s);
[$s, $body] = http('GET', $base . '/canvas-config.php', null, [], 10);
$j = json_decode($body, true);
chk('canvas-config.php returns valid JSON', $s === 200 && !empty($j['oidc_initiation_url']), 'HTTP ' . $s);

$cid = (string)$pl['client_id']; $dids = array_filter(array_map('strval', $pl['deployment_ids']));
chk('Client ID is set (steps 2 and 4)', ctype_digit($cid) && $cid !== '', $cid);
chk('Deployment ID is set (steps 3 and 4)', count($dids) > 0, implode(', ', $dids));

try { chk('Canvas public keys are reachable', count(platform_keys(true)) > 0); }
catch (Throwable $e) { chk('Canvas public keys are reachable', false, $e->getMessage()); }

$key = (string)$c['openai']['api_key'];
chk('OpenAI key (only needed to make the audio)', $key === '' || str_starts_with($key, 'sk-'), $key ? substr($key, 0, 7) . '...' : 'empty - fine once the audio is made');
if ($key !== '') {
    [$s, ] = http('GET', $c['openai']['api_base'] . '/models/' . rawurlencode($c['openai']['model']), null, ['Authorization: Bearer ' . $key], 15);
    chk('OpenAI accepts the key', $s === 200, 'HTTP ' . $s);
}
chk('admin_password is set (only needed for make-audio.php)', (string)($c['admin_password'] ?? '') === '' || strlen((string)$c['admin_password']) >= 12, 'at least 12 characters');
chk('make-audio.php deleted when finished', !is_file(__DIR__ . '/make-audio.php'), 'delete it after the audio is made');
chk('setup.php deleted when finished', !is_file(__DIR__ . '/setup.php'), 'delete it after you saved the key');

$bad = count(array_filter($rows, fn($r) => !$r[1]));
echo '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Tool checks</title><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{font:16px/1.5 Arial,sans-serif;max-width:800px;margin:24px auto;padding:0 16px}h1{background:#fff3b0;padding:6px 10px}table{border-collapse:collapse;width:100%}td{border-bottom:1px solid #ccc;padding:6px}.ok{color:#0a6b2d;font-weight:bold}.no{color:#9d1c2e;font-weight:bold}</style></head><body><h1>Tool checks</h1><table>';
foreach ($rows as [$l, $ok, $n]) {
    echo '<tr><td>' . h($l) . '</td><td class="' . ($ok ? 'ok' : 'no') . '">' . ($ok ? 'OK' : 'FIX') . '</td><td>' . h($n) . '</td></tr>';
}
echo '</table><p>' . ($bad ? "$bad item(s) need attention." : 'All checks passed.') . ' The Client ID and Deployment ID lines can stay at FIX until you finish steps 2 to 4.</p></body></html>';
