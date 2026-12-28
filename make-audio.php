<?php
// Makes the vendor voices ONCE. Open make-audio.php?x=1, type the admin_password from config.php,
// click "Make the missing audio". The mp3 files are saved in game/audio/. DELETE this file afterwards.
require __DIR__ . '/lib.php';
if (($_GET['x'] ?? '') !== '1') { http_response_code(404); exit; }
header('X-Robots-Tag: noindex, nofollow'); header('Cache-Control: no-store'); header('X-Frame-Options: DENY');

$c = cfg(); $pass = (string)($c['admin_password'] ?? ''); $oa = $c['openai'];
$dataFile = __DIR__ . '/game/data.json'; $outDir = __DIR__ . '/game/audio';
$data = is_file($dataFile) ? json_decode((string)file_get_contents($dataFile), true) : null;

function authed(string $pass): bool {
    if ($pass === '' || strlen($pass) < 12) { return false; }
    $given = (string)($_SERVER['HTTP_X_ADMIN'] ?? '');
    if (hash_equals($pass, $given)) { return true; }
    usleep(800000); return false;   // slow down guessing
}

$act = (string)($_GET['act'] ?? '');
if ($act !== '') {
    header('Content-Type: application/json; charset=utf-8');
    if ($pass === '' || strlen($pass) < 12) { echo json_encode(['error' => 'Set admin_password in config.php (at least 12 characters) first.']); exit; }
    if (!authed($pass)) { http_response_code(403); echo json_encode(['error' => 'Wrong password.']); exit; }
    if (!is_array($data)) { echo json_encode(['error' => 'game/data.json is missing.']); exit; }
    if (!is_dir($outDir)) { @mkdir($outDir, 0775, true); }
    if ($act === 'status') {
        $have = [];
        foreach (glob($outDir . '/*.mp3') ?: [] as $f) { $have[basename($f, '.mp3')] = filesize($f); }
        echo json_encode(['have' => (object)$have]); exit;
    }
    if ($act === 'gen' && ($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
        $id = (string)($_GET['id'] ?? '');
        if (!preg_match('/^[a-z0-9_]{3,80}$/', $id) || !isset($data['lines'][$id])) { echo json_encode(['error' => 'Unknown line.']); exit; }
        $line = $data['lines'][$id]; $v = $data['vendors'][$line['v']];
        if (($oa['api_key'] ?? '') === '') { echo json_encode(['error' => 'Paste the OpenAI key in config.php first.']); exit; }
        $payload = ['model' => $oa['tts_model'] ?? 'gpt-4o-mini-tts', 'voice' => $v['voice'], 'input' => $line['es'],
                    'instructions' => $v['instructions'], 'response_format' => 'mp3'];
        [$st, $body] = http('POST', rtrim($oa['api_base'], '/') . '/audio/speech', json_encode($payload),
            ['Authorization: Bearer ' . $oa['api_key'], 'Content-Type: application/json'], 60);
        if ($st !== 200 || strlen($body) < 500) {
            error_log('[vva-lti market tts] HTTP ' . $st . ' ' . substr(preg_replace('/sk-[A-Za-z0-9_-]+/', 'sk-***', $body), 0, 200));
            echo json_encode(['error' => 'OpenAI said HTTP ' . $st . '. ' . ($st === 401 ? 'The key is wrong.' : ($st === 429 ? 'Too many requests or no credit.' : ''))]); exit;
        }
        $tmp = $outDir . '/.' . $id . '.tmp';
        if (@file_put_contents($tmp, $body, LOCK_EX) === false || !@rename($tmp, $outDir . '/' . $id . '.mp3')) {
            echo json_encode(['error' => 'Could not write game/audio/. Make that folder writable (permissions 775 or 777).']); exit;
        }
        echo json_encode(['ok' => true, 'bytes' => strlen($body)]); exit;
    }
    if ($act === 'del' && ($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
        $id = (string)($_GET['id'] ?? '');
        if (preg_match('/^[a-z0-9_]{3,80}$/', $id) && is_file("$outDir/$id.mp3")) { @unlink("$outDir/$id.mp3"); }
        echo json_encode(['ok' => true]); exit;
    }
    if ($act === 'zip') {
        if (!class_exists('ZipArchive')) { echo json_encode(['error' => 'Zip is not available on this server. Download the audio folder with FileZilla instead.']); exit; }
        $z = new ZipArchive(); $tmp = tempnam(sys_get_temp_dir(), 'aud');
        $z->open($tmp, ZipArchive::OVERWRITE);
        foreach (glob($outDir . '/*.mp3') ?: [] as $f) { $z->addFile($f, 'audio/' . basename($f)); }
        $z->close();
        header_remove('Content-Type'); header('Content-Type: application/zip'); header('Content-Disposition: attachment; filename="market-audio.zip"');
        readfile($tmp); @unlink($tmp); exit;
    }
    echo json_encode(['error' => 'Unknown action.']); exit;
}

header('Content-Type: text/html; charset=utf-8');
$lines = is_array($data) ? $data['lines'] : [];
$vend = is_array($data) ? $data['vendors'] : [];
$ready = $pass !== '' && strlen($pass) >= 12;
?><!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Make the vendor audio</title>
<style>
body{font:16px/1.5 Arial,sans-serif;max-width:980px;margin:20px auto;padding:0 14px;color:#1c1c1c}
h1{background:#fff3b0;padding:6px 10px;font-size:1.3rem}
button{font:inherit;font-weight:700;border:2px solid #0b5cad;background:#fff;color:#0b5cad;border-radius:6px;padding:6px 12px;cursor:pointer}
button.p{background:#0b5cad;color:#fff} button:disabled{opacity:.5}
table{border-collapse:collapse;width:100%;font-size:.9rem} td,th{border-bottom:1px solid #ddd;padding:4px 6px;text-align:left;vertical-align:top}
.ok{color:#0a6b2d;font-weight:700}.no{color:#9d1c2e;font-weight:700}
#bar{height:14px;background:#e5e7e9;border-radius:7px;overflow:hidden;margin:8px 0}#bar i{display:block;height:100%;width:0;background:#0b5cad}
input{font:inherit;padding:6px;width:260px} .row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:8px 0}
.warn{background:#fde8ea;border-left:5px solid #9d1c2e;padding:6px 10px}
</style></head><body>
<h1>Make the vendor audio</h1>
<?php if (!$ready): ?>
<p class="warn">Open <code>config.php</code> and set <code>'admin_password'</code> to a long password (12+ characters), also paste the OpenAI key, save, then reload this page.</p>
<?php elseif (!$lines): ?>
<p class="warn">game/data.json was not found. Upload the game/ folder first.</p>
<?php else: ?>
<p>This page asks OpenAI to read each vendor line aloud, <strong>one time</strong>, and saves it as an mp3 in <code>game/audio/</code>. Students never contact OpenAI. Delete this file when you are done.</p>
<div class="row"><label for="pw">Password</label><input id="pw" type="password" autocomplete="off"><button id="go" type="button">Check</button><span id="msg"></span></div>
<div id="work" hidden>
  <div class="row"><button class="p" id="mk" type="button">Make the missing audio</button><button id="stop" type="button" disabled>Stop</button>
  <select id="flt" aria-label="Show"><option value="">All lines</option><option value="missing">Missing only</option><?php foreach ($vend as $k => $v): ?><option value="<?= htmlspecialchars($k) ?>"><?= htmlspecialchars($v['name']) ?></option><?php endforeach; ?></select>
  <button id="zip" type="button">Download all audio (zip)</button></div>
  <div id="bar"><i></i></div><p id="sum"></p>
  <table><thead><tr><th>File</th><th>Vendor</th><th>Spanish</th><th>Status</th><th></th></tr></thead><tbody id="rows"></tbody></table>
</div>
<script>
const LINES = <?= json_encode($lines, JSON_HEX_TAG | JSON_HEX_AMP | JSON_UNESCAPED_UNICODE) ?>;
const VEND = <?= json_encode(array_map(fn($v) => ['name' => $v['name']], $vend), JSON_HEX_TAG | JSON_HEX_AMP | JSON_UNESCAPED_UNICODE) ?>;
const $ = s => document.querySelector(s); let pw = '', have = {}, stop = false;
const api = (act, id, method) => fetch('make-audio.php?x=1&act=' + act + (id ? '&id=' + encodeURIComponent(id) : ''), { method: method || 'GET', headers: { 'X-Admin': pw } }).then(r => r.json());
function draw() {
  const f = $('#flt').value, tb = $('#rows'); tb.replaceChildren(); let n = 0, h = 0;
  Object.keys(LINES).forEach(id => {
    const L = LINES[id], ok = id in have; n++; if (ok) h++;
    if (f === 'missing' && ok) return; if (f && f !== 'missing' && L.v !== f) return;
    const tr = document.createElement('tr');
    tr.innerHTML = '<td>' + id + '.mp3</td><td>' + VEND[L.v].name + '</td><td></td><td class="' + (ok ? 'ok' : 'no') + '">' + (ok ? 'made' : 'missing') + '</td><td></td>';
    tr.children[2].textContent = L.es;
    const b = document.createElement('button'); b.textContent = ok ? 'Redo' : 'Make'; b.onclick = async () => { b.disabled = true; await one(id); draw(); };
    tr.children[4].append(b);
    if (ok) { const a = document.createElement('audio'); a.controls = true; a.preload = 'none'; a.src = 'game/audio/' + id + '.mp3?' + have[id]; a.style.height = '28px'; tr.children[4].append(a); }
    tb.append(tr);
  });
  $('#sum').textContent = h + ' of ' + n + ' lines have audio.'; $('#bar i').style.width = (100 * h / n) + '%';
}
async function refresh() { const r = await api('status'); if (r.error) { $('#msg').textContent = r.error; return false; } have = r.have; draw(); return true; }
async function one(id) { const r = await api('gen', id, 'POST'); if (r.error) { $('#msg').textContent = id + ': ' + r.error; return false; } have[id] = r.bytes; return true; }
$('#go').onclick = async () => { pw = $('#pw').value; $('#msg').textContent = 'Checking...'; if (await refresh()) { $('#msg').textContent = ''; $('#work').hidden = false; } };
$('#flt').onchange = draw;
$('#zip').onclick = async () => { const r = await fetch('make-audio.php?x=1&act=zip', { headers: { 'X-Admin': pw } }); if (r.headers.get('content-type').includes('json')) { $('#msg').textContent = (await r.json()).error; return; }
  const u = URL.createObjectURL(await r.blob()), a = document.createElement('a'); a.href = u; a.download = 'market-audio.zip'; a.click(); };
$('#stop').onclick = () => { stop = true; };
$('#mk').onclick = async () => {
  stop = false; $('#mk').disabled = true; $('#stop').disabled = false; $('#msg').textContent = '';
  for (const id of Object.keys(LINES)) { if (stop) break; if (id in have) continue; if (!(await one(id))) break; draw(); }
  $('#mk').disabled = false; $('#stop').disabled = true; draw();
};
</script>
<?php endif; ?>
</body></html>
