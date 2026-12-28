<?php
// Settings for the En el Mercado game. On the server this file is named config.php.
// config.php holds secrets, so it is NOT stored in GitHub (only this sample is).
if (!defined('VVA_LTI')) { http_response_code(403); exit; }

return [
    // Step 1: the public address of THIS folder, no trailing slash.
    'base_url' => 'https://virtualvirginia.org/LTI/lti-spanish-market',

    // Step 1: only this Canvas site may put the tool in a frame.
    'frame_ancestors' => ['https://virtualvirginia.instructure.com'],

    // Step 1: paste the line setup.php gives you. Keep this file private.
    'private_key' => '',

    // The OpenAI key is used ONLY by make-audio.php to create the vendor voices once.
    // Students never talk to OpenAI. After the audio is made you can empty api_key.
    'openai' => [
        'api_key'   => '',
        'api_base'  => 'https://api.openai.com/v1',
        'model'     => 'gpt-4.1-mini',          // only used by diag.php to test the key
        'tts_model' => 'gpt-4o-mini-tts',       // voice model
    ],

    // Password for make-audio.php (the page that spends OpenAI credit). Pick something long.
    // Leave empty and make-audio.php refuses to run.
    'admin_password' => '',

    // Steps 2-4: Canvas values. client_id comes from Admin > Developer Keys (Details column),
    // deployment_ids from Settings > Apps > gear icon > Deployment ID.
    'platform' => [
        'issuer'         => 'https://canvas.instructure.com',
        'auth_url'       => 'https://sso.canvaslms.com/api/lti/authorize_redirect',
        'jwks_url'       => 'https://sso.canvaslms.com/api/lti/security/jwks',
        'client_id'      => '',
        'deployment_ids' => [''],
    ],

    // OPTIONAL. If the game lives on GitHub Pages, put its address here (no trailing slash), for example
    // 'https://YOUR-NAME.github.io/vva-market-game'. The game files and voices then load from GitHub,
    // and updating the game is just a GitHub commit. Leave empty to use the game/ folder on this server.
    'game_base_url' => '',

    'limits' => [
        'session_minutes' => 240,
    ],

    'storage_dir' => null,   // default: the storage/ folder next to this file
    'debug'       => false,  // true shows the Client ID / Deployment ID Canvas sent when they do not match
];
