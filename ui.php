<?php
// The small "Add to this page" screen shown when an instructor picks the tool in Canvas.
if (!defined('VVA_LTI')) { http_response_code(403); exit; }

function render_deeplink(string $title, string $returnUrl, string $jwt): void {
    echo '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Add ' . h($title) . '</title>'
       . '<style>body{font:16px/1.5 Arial,sans-serif;margin:0;padding:16px}h1{font-size:1.2rem;background:#fff3b0;padding:6px 10px;margin:0 0 12px}button{font:inherit;font-weight:700;background:#0b5cad;color:#fff;border:0;border-radius:6px;padding:10px 20px;cursor:pointer}</style></head>'
       . '<body><main><h1>Add this activity</h1><p>This will place <strong>' . h($title) . '</strong> here.</p>'
       . '<form method="post" action="' . h($returnUrl) . '"><input type="hidden" name="JWT" value="' . h($jwt) . '"><button type="submit">Add ' . h($title) . '</button></form></main></body></html>';
}
