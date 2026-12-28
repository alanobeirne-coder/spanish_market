<?php
// Step 2: paste this file's address into Canvas (Developer Key > Enter URL).
require __DIR__ . '/lib.php';
$base = base_url(); $bot = bot();
$dl = fn(string $placement) => ['placement' => $placement, 'message_type' => 'LtiDeepLinkingRequest', 'target_link_uri' => $base . '/launch.php', 'text' => $bot['title']];
$config = [
    'title'               => $bot['title'],
    'description'         => $bot['description'],
    'oidc_initiation_url' => $base . '/login.php',
    'target_link_uri'     => $base . '/launch.php',
    'redirect_uris'       => [$base . '/launch.php'],
    'public_jwk_url'      => $base . '/jwks.php',
    'scopes'              => [],
    'extensions' => [[
        'domain'        => parse_url($base, PHP_URL_HOST),
        'platform'      => 'canvas.instructure.com',
        'privacy_level' => 'anonymous',   // no student names or emails are sent to the tool
        'settings' => [
            'text' => $bot['title'],
            'placements' => [
                $dl('editor_button') + ['icon_url' => $base . '/icon.svg', 'selection_width' => 500, 'selection_height' => 260],
                $dl('link_selection'),
                $dl('assignment_selection'),
            ],
        ],
    ]],
];
header('Content-Type: application/json');
echo json_encode($config, JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT);
