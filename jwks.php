<?php
// The tool's public key. Canvas fetches this automatically.
require __DIR__ . '/lib.php';
try { $jwk = tool_jwk(); } catch (LtiError $e) { http_response_code(500); echo json_encode(['error' => $e->getMessage()]); exit; }
header('Content-Type: application/json');
header('Cache-Control: public, max-age=300');
echo json_encode(['keys' => [$jwk]], JSON_UNESCAPED_SLASHES);
