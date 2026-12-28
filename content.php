<?php
// What THIS tool is called in Canvas. The game's own text and prices live in game/data.json.
if (!defined('VVA_LTI')) { http_response_code(403); exit; }

return [
    'title'        => 'En el Mercado',
    'description'  => 'A first-person Spanish I game: shop at three market stalls, listen to the vendors, and pay in pesos.',
    'embed_height' => 900,
];
