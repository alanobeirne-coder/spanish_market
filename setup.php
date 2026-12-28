<?php
// Step 1: run once, copy the key line into config.php, then DELETE this file.
require __DIR__ . '/lib.php';
send_headers();
header('Content-Type: text/html; charset=utf-8');

$already = trim((string)(cfg()['private_key'] ?? '')) !== '';
echo '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Tool setup</title><meta name="viewport" content="width=device-width,initial-scale=1">'
   . '<style>body{font:16px/1.5 Arial,sans-serif;max-width:800px;margin:24px auto;padding:0 16px}textarea{width:100%;height:340px;font:13px monospace}.h{background:#fff3b0;padding:6px 10px;font-weight:bold}</style></head><body>';
echo '<h1 class="h">Tool setup</h1>';

if ($already) {
    echo '<p>A private key is already in config.php, so no new key was made. If you really need a new one, empty <code>private_key</code> in config.php and reload this page (you will then have to re-save the key in Canvas).</p>';
    echo '<p><a href="diag.php?x=1">Run the checks</a>, then delete <code>setup.php</code>.</p></body></html>';
    exit;
}
if (!function_exists('openssl_pkey_new')) { echo '<p>The PHP openssl extension is missing.</p></body></html>'; exit; }

$k = openssl_pkey_new(['private_key_bits' => 2048, 'private_key_type' => OPENSSL_KEYTYPE_RSA]);
if (!$k) { echo '<p>Could not create a key: ' . h((string)openssl_error_string()) . '</p></body></html>'; exit; }
openssl_pkey_export($k, $pem);
$line = "'private_key' => '" . trim($pem) . "',";

echo '<p>1. Copy everything in the box.<br>2. In <code>config.php</code>, replace the line <code>\'private_key\' => \'\',</code> with it.<br>3. Save, run <a href="diag.php?x=1">diag.php?x=1</a>, then delete <code>setup.php</code>.</p>';
echo '<textarea readonly onclick="this.select()" aria-label="Private key line for config.php">' . h($line) . '</textarea>';
echo '<p><strong>Treat this like a password.</strong> This page shows a new key each time it is loaded until you save one in config.php.</p></body></html>';
