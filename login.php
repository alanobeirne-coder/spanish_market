<?php
// LTI step 1 (OIDC login initiation). Canvas calls this first.
require __DIR__ . '/lib.php';
try {
    $p = $_POST + $_GET; $c = cfg(); $pl = $c['platform'];
    if (($p['iss'] ?? '') !== $pl['issuer']) { throw new LtiError('Unknown Canvas site.'); }
    if (isset($p['client_id']) && (string)$p['client_id'] !== (string)$pl['client_id']) {
        throw new LtiError('This Canvas key is not registered with the tool. Check the Client ID in config.php.',
            !empty($c['debug']) ? 'Canvas sent client_id ' . $p['client_id'] : '');
    }
    if (empty($p['login_hint'])) { throw new LtiError('Missing login hint.'); }
    $state = bin2hex(random_bytes(16)); $nonce = bin2hex(random_bytes(16));
    save_state($state, $nonce);
    $q = [
        'scope' => 'openid', 'response_type' => 'id_token', 'client_id' => $pl['client_id'],
        'redirect_uri' => base_url() . '/launch.php', 'login_hint' => $p['login_hint'],
        'state' => $state, 'response_mode' => 'form_post', 'nonce' => $nonce, 'prompt' => 'none',
    ];
    if (!empty($p['lti_message_hint'])) { $q['lti_message_hint'] = $p['lti_message_hint']; }
    header('Location: ' . $pl['auth_url'] . '?' . http_build_query($q));
} catch (LtiError $e) { page_error($e->getMessage(), 400, $e->detail); }
