<?php
// LTI step 2: Canvas posts the signed launch here. Shows the game, or the "add to page" button.
require __DIR__ . '/lib.php';
const CLAIM = 'https://purl.imsglobal.org/spec/lti/claim/';
const DLCLAIM = 'https://purl.imsglobal.org/spec/lti-dl/claim/';
try {
    $c = cfg(); $pl = $c['platform'];
    $idt = (string)($_POST['id_token'] ?? ''); $state = (string)($_POST['state'] ?? '');
    if ($idt === '' || $state === '') { throw new LtiError('Open this tool from inside Canvas.'); }
    $st = take_state($state);
    if (!$st) { throw new LtiError('This launch expired. Reload the Canvas page and try again.'); }

    [, $claims] = jwt_verify_platform($idt);
    $now = time();
    if (($claims['iss'] ?? '') !== $pl['issuer']) { throw new LtiError('Launch came from an unknown Canvas site.'); }
    if (($claims['exp'] ?? 0) < $now - 60 || ($claims['iat'] ?? 0) > $now + 60) { throw new LtiError('Launch token is expired. Reload the page.'); }
    if (!hash_equals($st['nonce'], (string)($claims['nonce'] ?? ''))) { throw new LtiError('Launch could not be matched to its login. Reload the page.'); }
    if (($claims[CLAIM . 'version'] ?? '') !== '1.3.0') { throw new LtiError('Unsupported LTI version.'); }

    $aud = (array)($claims['aud'] ?? []);
    $dep = (string)($claims[CLAIM . 'deployment_id'] ?? '');
    $depOk = $dep !== '' && in_array($dep, array_map('strval', $pl['deployment_ids']), true);
    if (!in_array((string)$pl['client_id'], array_map('strval', $aud), true) || !$depOk) {
        throw new LtiError('This Canvas course is not registered with the tool. The Client ID or Deployment ID in config.php does not match Canvas.',
            !empty($c['debug']) ? 'Canvas sent client_id ' . implode(',', $aud) . ' and deployment_id ' . $dep . '.' : '');
    }

    $type = (string)($claims[CLAIM . 'message_type'] ?? '');
    send_headers();
    header('Content-Type: text/html; charset=utf-8');
    if ($type === 'LtiResourceLinkRequest') {
        // The game is plain HTML/JS/audio. Nothing about the student is sent to it or stored.
        // If config.php has 'game_base_url' (the GitHub Pages address), the game files and the voices
        // are loaded from there, so updating the game is just a GitHub commit. Otherwise the local game/ folder is used.
        $remote = rtrim((string)(cfg()['game_base_url'] ?? ''), '/');
        $html = false;
        if (preg_match('#^https?://#', $remote)) {
            $cache = storage_dir() . '/index-cache.html';
            if (is_file($cache) && time() - filemtime($cache) < 300) { $html = @file_get_contents($cache); }
            if ($html === false || $html === '') {
                [$st, $body] = http('GET', $remote . '/index.html', null, [], 10);
                if ($st === 200 && str_contains($body, '<!--BASE-->')) { $html = $body; @file_put_contents($cache, $body, LOCK_EX); }
                else { $html = false; }
            }
        }
        $useRemote = $html !== false;
        if ($html === false) { $html = @file_get_contents(__DIR__ . '/game/index.html'); }
        if ($html === false) { throw new LtiError('The game files are missing. Upload the game/ folder or set game_base_url.'); }
        $base = $useRemote ? $remote . '/' : base_url() . '/game/';
        echo str_replace('<!--BASE-->', '<base href="' . h($base) . '">', $html);
    } elseif ($type === 'LtiDeepLinkingRequest') {
        $s = $claims[DLCLAIM . 'deep_linking_settings'] ?? null;
        if (!is_array($s) || empty($s['deep_link_return_url'])) { throw new LtiError('Canvas did not send a return address.'); }
        $bot = bot();
        $item = ['type' => 'ltiResourceLink', 'title' => $bot['title'], 'url' => base_url() . '/launch.php',
                 'iframe' => ['height' => (int)($bot['embed_height'] ?? 900)]];
        $payload = [
            'iss' => (string)$pl['client_id'], 'aud' => $pl['issuer'], 'iat' => $now, 'exp' => $now + 300,
            'nonce' => bin2hex(random_bytes(12)),
            CLAIM . 'message_type' => 'LtiDeepLinkingResponse', CLAIM . 'version' => '1.3.0', CLAIM . 'deployment_id' => $dep,
            DLCLAIM . 'content_items' => [$item],
        ];
        if (isset($s['data'])) { $payload[DLCLAIM . 'data'] = $s['data']; }
        require __DIR__ . '/ui.php';
        render_deeplink($bot['title'], (string)$s['deep_link_return_url'], jwt_sign($payload));
    } else {
        throw new LtiError('Unsupported launch type: ' . $type);
    }
} catch (LtiError $e) { page_error($e->getMessage(), 400, $e->detail); }
