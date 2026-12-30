<?php
/* Live rooms: one teacher's page (/teach) and up to 300 phones play the same patient at the same time. No accounts, no database.

   Everything lives in a folder outside the web space (CODERAMA_ROOMS, else ~/coderama-rooms, else the temp folder):
     r/1234/room.json    the teacher's key (only its hash) and the secret that signs the players' tokens
     r/1234/pub.json     what the phones may know: v (goes up with every change), ph (lobby play look show rank end), k, id, t0, end, cut, and x: small things
                         the teacher's page puts there for the phones (vote again, a question to the room, a name that is called). The server does not look into x
     r/1234/rank.json    player -> [place, points, gained, ...]
     r/1234/log.jsonl    what happened, one line each: join, ans, dx, ok, say, ask, hop, bye, go. The teacher's page reads it on from where it was and works out the points
     r/1234/joined, d0.. one byte per player, so counting them is asking for the size of the file
     pair/123456         a phone that wants to be the teacher's remote waits here for the key, ten minutes at most
   A room is deleted a day after it was made. What stays is stats.jsonl (how many played which patient and what they did first, no names)
   and notes.jsonl (corrections that teachers send in).

   Times are milliseconds on this server's clock. Every answer carries now, so a phone with a wrong clock still starts and stops with the others. */

const DAY = 86400, MAX_PLAYERS = 300, MAX_LOG = 6000000;
header('Content-Type: application/json; charset=utf-8'); header('Cache-Control: no-store'); header('X-Robots-Tag: noindex');

function now() { return (int) floor(microtime(true) * 1000); }
function say($o, $code = 200) { http_response_code($code); echo json_encode($o, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES); exit; }
function no($why, $code = 400) { say(['err' => $why, 'now' => now()], $code); }
function root() {
  static $d = null; if ($d) return $d;
  foreach ([getenv('CODERAMA_ROOMS') ?: '', dirname(__DIR__, 4) . '/coderama-rooms', sys_get_temp_dir() . '/coderama-rooms'] as $q)
    if ($q && $q !== '/coderama-rooms' && (is_dir("$q/r") || @mkdir("$q/r", 0700, true)) && is_writable("$q/r")) return $d = $q;
  no('store', 500);
}
/** a file is either the old one or the new one, never half of it */
function put($f, $o) { $t = $f . '.' . bin2hex(random_bytes(4)); file_put_contents($t, is_string($o) ? $o : json_encode($o, JSON_UNESCAPED_UNICODE)); rename($t, $f); }
function get($f) { $s = @file_get_contents($f); return $s === false ? null : json_decode($s, true); }
function add($f, $line) { return file_put_contents($f, $line, FILE_APPEND | LOCK_EX); }
function size($f) { $n = @filesize($f); return $n ?: 0; }
function wipe($d) { foreach (@scandir($d) ?: [] as $f) if ($f !== '.' && $f !== '..') @unlink("$d/$f"); @rmdir($d); }
/** letters, marks, digits, spaces and a few signs, 16 of them. The same as CR.cleanName in js/ui.js */
function name($s, $n = 16) { $s = preg_replace('/[^\p{L}\p{M}\p{N} ._\'-]/u', '', (string) $s); $s = trim(preg_replace('/\s+/u', ' ', $s ?? '')); return implode('', array_slice(preg_split('//u', $s, -1, PREG_SPLIT_NO_EMPTY) ?: [], 0, $n)); }
/** how long a phone waits before it asks again. A class on hospital Wi-Fi is one address to the world, and the host shuts an address out that asks
    too much (it did so at 300 people a second), so a room never asks more than about 45 times a second, however many are in it */
function pace($j) { return max(1200, (int) round($j * 22)); }
function id($s) { return is_string($s) && preg_match('/^[a-z0-9_]{2,12}$/', $s) ? $s : null; }
/** at most $n of these an hour from one address. Only a hash of the address is kept, for that hour */
function often($what, $n) {
  $ip = trim(explode(',', $_SERVER['HTTP_X_FORWARDED_FOR'] ?? $_SERVER['REMOTE_ADDR'] ?? '')[0]); @mkdir(root() . '/ip', 0700);
  $f = root() . "/ip/$what-" . gmdate('YmdH') . '-' . substr(hash('sha256', $ip . gmdate('Ymd') . __DIR__), 0, 16); add($f, '.'); return size($f) > $n;
}

/** letters and signs without control characters, at most $n of them */
function words($s, $n) { $s = trim(preg_replace('/\s+/u', ' ', preg_replace('/[^\P{C}\n]/u', ' ', is_string($s) ? $s : '') ?? '') ?? ''); return implode('', array_slice(preg_split('//u', $s, -1, PREG_SPLIT_NO_EMPTY) ?: [], 0, $n)); }
/** small things a phone has to say, m = base64url of a JSON list, so that no filter in front of this server stumbles over a word. They travel with the question it asks anyway, so a class that votes knocks no more often than one that waits.
    hop | dx patient round option sureness | ok patient 0-1 (got it, lost) | say number text (answer to a question to the room) | ask text (a question for the
    teacher: it is written down without who asked, only how many somebody has asked is counted) */
function hear($d, $pub, $p, $L) {
  $s = ''; foreach (array_slice(is_array($L) ? $L : [], 0, 6) as $m) { if (!is_array($m)) continue; $e = $m[0] ?? ''; $i = fn($j) => max(0, min(99, (int) ($m[$j] ?? 0))); $o = null;
    if ($e === 'hop') { if (in_array($pub['ph'], ['lobby', 'end'], true)) $o = ['e' => 'hop', 'p' => $p]; }
    elseif ($e === 'dx') $o = ['e' => 'dx', 'p' => $p, 'k' => $i(1), 'r' => min(1, $i(2)), 'x' => $i(3), 'c' => min(2, $i(4))];
    elseif ($e === 'ok') $o = ['e' => 'ok', 'p' => $p, 'k' => $i(1), 'x' => min(1, $i(2))];
    elseif ($e === 'say') { $t = words($m[2] ?? '', 40); if ($t !== '') $o = ['e' => 'say', 'p' => $p, 'n' => $i(1), 'x' => $t]; }
    elseif ($e === 'ask') { $t = words($m[1] ?? '', 160); $f = "$d/q-$p"; if ($t !== '' && size($f) < 6) { add($f, '.'); $o = ['e' => 'ask', 'k' => $pub['k'], 'x' => $t]; } }
    if ($o) $s .= json_encode($o, JSON_UNESCAPED_UNICODE) . "\n";
  }
  if ($s !== '' && size("$d/log.jsonl") < MAX_LOG) add("$d/log.jsonl", $s);
}

$in = []; if ($_SERVER['REQUEST_METHOD'] === 'POST') { $raw = file_get_contents('php://input', false, null, 0, 65537); if (strlen($raw) > 65536) no('big', 413); $in = json_decode($raw, true); if (!is_array($in)) no('json'); }
$q = $in + $_GET; $do = $q['a'] ?? ''; $post = $_SERVER['REQUEST_METHOD'] === 'POST';

/* ---------- without a room ---------- */
if ($do === 'new' && $post) {
  $ids = array_values(array_filter(array_map('id', is_array($in['ids'] ?? null) ? $in['ids'] : []))); if (!$ids || count($ids) > 20) no('ids'); if (often('new', 60)) no('often', 429);
  $R = root() . '/r'; $left = 40; foreach (scandir($R) as $f) if ($f[0] !== '.' && $left && @filemtime("$R/$f/room.json") < time() - DAY) { wipe("$R/$f"); $left--; }
  foreach (array_merge(glob(root() . '/ip/*') ?: [], glob(root() . '/pair/*') ?: []) as $f) if (filemtime($f) < time() - 7200) @unlink($f);
  for ($i = 0; $i < 60; $i++) { $r = (string) random_int(1000, 9999); if (@mkdir("$R/$r", 0700)) break; $r = ''; } if (!$r) no('full', 503);
  $key = bin2hex(random_bytes(12)); $secs = max(30, min(600, (int) ($in['secs'] ?? 90))); $d = "$R/$r"; touch("$d/log.jsonl"); touch("$d/joined"); put("$d/rank.json", '{}');
  put("$d/pub.json", ['v' => 1, 'ph' => 'lobby', 'k' => 0, 'n' => count($ids), 'secs' => $secs, 'out' => []]);
  put("$d/room.json", ['key' => hash('sha256', $key), 'secret' => bin2hex(random_bytes(16)), 'ids' => $ids, 'secs' => $secs, 'made' => time()]); say(['r' => $r, 'key' => $key, 'now' => now()]);
}
if ($do === 'note' && $post) {
  $t = trim(preg_replace('/[^\P{C}\n]/u', '', (string) ($in['t'] ?? '')) ?? ''); if ($t === '' || !id($in['id'] ?? '')) no('empty'); if (often('note', 40)) no('often', 429); if (size(root() . '/notes.jsonl') > 3000000) no('full', 503);
  add(root() . '/notes.jsonl', json_encode(['d' => gmdate('c'), 'id' => $in['id'], 'by' => name($in['by'] ?? '', 60), 't' => implode('', array_slice(preg_split('//u', $t, -1, PREG_SPLIT_NO_EMPTY), 0, 2000))], JSON_UNESCAPED_UNICODE) . "\n"); say(['ok' => 1]);
}
if ($do === 'notes') { $k = root() . '/notes.key'; if (!is_file($k)) put($k, bin2hex(random_bytes(12))); if (!hash_equals(trim(file_get_contents($k)), (string) ($q['key'] ?? ''))) no('key', 403); header('Content-Type: text/plain; charset=utf-8'); foreach (@file(root() . '/notes.jsonl') ?: [] as $l) { $o = json_decode($l, true); echo substr($o['d'], 0, 16), 'Z  ', $o['id'], $o['by'] ? '  ' . $o['by'] : '', "\n", $o['t'], "\n\n"; } exit; }
if ($do === 'time') say(['now' => now()]);
/* the teacher's own phone as a remote: it asks for six digits, the teacher types them on the big screen, and the key goes over once. The digits may be seen
   by the whole class, they are worth nothing without the token that stays on the phone */
if ($do === 'pair' && $post) {
  $P = root() . '/pair'; @mkdir($P, 0700); $c = (string) ($in['c'] ?? '');
  if ($c === '') { if (often('pair', 40)) no('often', 429); foreach (glob("$P/*") ?: [] as $f) if (filemtime($f) < time() - 600) @unlink($f); do $c = (string) random_int(100000, 999999); while (is_file("$P/$c")); $t = bin2hex(random_bytes(12)); put("$P/$c", ['t' => hash('sha256', $t)]); say(['c' => $c, 't' => $t]); }
  $o = preg_match('/^[0-9]{6}$/', $c) ? get("$P/$c") : null; if (!$o || filemtime("$P/$c") < time() - 600 || !hash_equals($o['t'], hash('sha256', (string) ($in['t'] ?? '')))) no('pair', 404); if (isset($o['key'])) { @unlink("$P/$c"); say(['r' => $o['r'], 'key' => $o['key']]); } say(['ok' => 1]);
}

/* ---------- in a room ---------- */
$r = (string) ($q['r'] ?? ''); if (!preg_match('/^[0-9]{4}$/', $r)) no('room', 404); $d = root() . "/r/$r"; $pub = get("$d/pub.json"); if (!$pub) no('room', 404);

/* a phone asks this all the time, so it touches as little as it can: one small file, two sizes */
if ($do === 'poll') {
  $j = max(0, size("$d/joined") - count($pub['out'])); $o = ['v' => $pub['v'], 'now' => now(), 'j' => $j, 'd' => size("$d/d{$pub['k']}"), 'w' => pace($j)]; $p = (string) ($q['p'] ?? '');
  if (($q['m'] ?? '') !== '' && preg_match('/^p[a-z0-9]{3,12}$/', $p) && !in_array($p, $pub['out'], true)) { $m = get("$d/room.json"); if ($m && hash_equals(substr(hash_hmac('sha256', $p, $m['secret']), 0, 20), (string) ($q['t'] ?? ''))) { $s = substr((string) $q['m'], 0, 6000); hear($d, $pub, $p, json_decode($s[0] === '[' ? $s : (string) base64_decode(strtr($s, '-_', '+/')), true)); $o['ok'] = 1; } }
  if ((int) ($q['v'] ?? 0) !== $pub['v']) { $o['s'] = $pub; if ($p !== '' && ($pub['ph'] === 'rank' || $pub['ph'] === 'end' || $pub['ph'] === 'show')) { $m = get("$d/rank.json"); if (isset($m[$p])) $o['me'] = $m[$p]; } } say($o);
}
$room = get("$d/room.json"); if (!$room) no('room', 404); $tok = fn($p) => substr(hash_hmac('sha256', (string) $p, $room['secret']), 0, 20);
$log = function ($o) use ($d) { if (size("$d/log.jsonl") < MAX_LOG) add("$d/log.jsonl", json_encode($o, JSON_UNESCAPED_UNICODE) . "\n"); };

if ($do === 'join' && $post) {
  $n = name($in['n'] ?? ''); if ($n === '') no('name'); $me = preg_match('/^[0-9a-z]{7}$/', (string) ($in['me'] ?? '')) ? $in['me'] : '0000000'; if ($pub['ph'] === 'end') no('over', 410);
  $f = fopen("$d/names.json", 'c+'); flock($f, LOCK_EX); $N = json_decode(stream_get_contents($f) ?: '{}', true) ?: []; $p = (string) ($in['p'] ?? ''); $old = isset($N[$p]) && hash_equals($tok($p), (string) ($in['t'] ?? '')) && !in_array($p, $pub['out'], true);
  if (!$old && count($N) >= MAX_PLAYERS) { fclose($f); no('full', 409); } $was = $old ? $N[$p] : null; if ($old) unset($N[$p]); $base = $n; for ($i = 2; in_array($n, $N, true); $i++) $n = name($base, 13) . " $i"; if (!$old) $p = 'p' . base_convert((string) (count($N) + 1), 10, 36) . bin2hex(random_bytes(2));
  $N[$p] = $n; ftruncate($f, 0); rewind($f); fwrite($f, json_encode($N, JSON_UNESCAPED_UNICODE)); fflush($f); if (!$old) add("$d/joined", '.'); fclose($f); $log(['e' => 'join', 'p' => $p, 'n' => $n, 'me' => $me, 't' => now()]); say(['p' => $p, 't' => $tok($p), 'n' => $n, 's' => $pub, 'now' => now()]);
}
if ($do === 'send' && $post) {
  $p = (string) ($in['p'] ?? ''); if (!hash_equals($tok($p), (string) ($in['t'] ?? '')) || in_array($p, $pub['out'], true)) no('who', 403); $k = (int) ($in['k'] ?? -1); if ($k !== $pub['k'] || !(in_array($pub['ph'], ['play', 'look'], true) || $pub['ph'] === 'show' && now() - $pub['end'] < 15000)) no('late', 409);
  $x = $in['x'] ?? null; if (!is_array($x) || strlen(json_encode($x)) > 6000) no('what'); $f = @fopen("$d/a$k-" . preg_replace('/[^a-z0-9]/', '', $p), 'x'); if ($f) { fclose($f); $log(['e' => 'ans', 'p' => $p, 'k' => $k, 't' => now() - ($pub['t0'] ?? now()), 'x' => $x]); add("$d/d$k", '.'); } say(['ok' => 1, 'now' => now()]);
}

/* ---------- the teacher ---------- */
if (!hash_equals($room['key'], hash('sha256', (string) ($q['key'] ?? '')))) no('key', 403);
if ($do === 'log') { $at = max(0, (int) ($q['at'] ?? 0)); $s = (string) @file_get_contents("$d/log.jsonl", false, null, $at, 400000); $e = strrpos($s, "\n"); $s = $e === false ? '' : substr($s, 0, $e + 1); header('X-Now: ' . now()); echo '{"now":', now(), ',"at":', $at + strlen($s), ',"v":', $pub['v'], ',"s":', json_encode($pub), ',"ids":', json_encode($room['ids']), ',"L":[', rtrim(str_replace("\n", ',', $s), ','), ']}'; exit; }
if ($do === 'lend' && $post) { $c = (string) ($in['c'] ?? ''); $g = root() . "/pair/$c"; $o = preg_match('/^[0-9]{6}$/', $c) ? get($g) : null; if (!$o || filemtime($g) < time() - 600) no('pair', 404); put($g, $o + ['r' => $r, 'key' => $in['key']]); say(['ok' => 1, 'now' => now()]); }
$f = fopen("$d/lock", 'c'); flock($f, LOCK_EX); $pub = get("$d/pub.json"); $room = get("$d/room.json"); $pub['v']++;
/* two screens may run one room (the laptop and the remote): whoever is late must not turn a page back */
if (isset($in['was']) && $in['was'] !== $pub['ph'] . $pub['k']) { $pub['v']--; say(['ok' => 0, 'now' => now(), 's' => $pub]); }
if (is_array($in['x'] ?? null)) { $x = is_array($pub['x'] ?? null) ? $pub['x'] : []; foreach ($in['x'] as $a => $b) if (preg_match('/^[a-z]{1,8}$/', (string) $a)) { if ($b === null) unset($x[$a]); else $x[$a] = $b; } if (strlen(json_encode($x)) > 3000) no('what'); if ($x) $pub['x'] = $x; else unset($pub['x']); }
if ($do === 'go' && $post) {
  $ph = $in['ph'] ?? ''; if (!in_array($ph, ['lobby', 'play', 'look', 'show', 'rank', 'end'], true)) no('ph'); $k = (int) ($in['k'] ?? $pub['k']); if ($k < 0 || $k >= count($room['ids'])) no('k'); if (isset($in['rank']) && is_array($in['rank'])) put("$d/rank.json", $in['rank']);
  $pub['ph'] = $ph; $pub['k'] = $k; $pub['id'] = $room['ids'][$k]; if ($ph === 'play') { unset($pub['cut']); $pub['secs'] = max(30, min(600, (int) ($in['secs'] ?? $room['secs']))); $pub['t0'] = now() + max(4000, (int) (pace(size("$d/joined")) * 1.2) + 1200); $pub['end'] = $pub['t0'] + $pub['secs'] * 1000; }
  $log(['e' => 'go', 'ph' => $ph, 'k' => $k, 'secs' => $pub['secs']]);
  if ($ph === 'end' && is_array($in['stat'] ?? null) && !is_file("$d/told")) { touch("$d/told"); $c = []; foreach (array_slice($in['stat'], 0, 20) as $s) if (id($s['id'] ?? '')) { $first = []; foreach (array_slice((array) ($s['f'] ?? []), 0, 12, true) as $a => $b) if (id((string) $a)) $first[$a] = (int) $b; $c[] = ['id' => $s['id'], 'n' => (int) ($s['n'] ?? 0), 'avg' => (int) ($s['avg'] ?? 0), 'dx' => (int) ($s['dx'] ?? 0), 'f' => $first]; } add(root() . '/stats.jsonl', json_encode(['d' => gmdate('Y-m-d'), 'n' => size("$d/joined"), 'c' => $c]) . "\n"); }
} elseif ($do === 'more' && $post) {   // the limit that the points go by grows only when the round gets longer than it was meant to be
  if ($pub['ph'] !== 'play') no('ph', 409); $pub['end'] += max(0, min(300, (int) ($in['secs'] ?? 30))) * 1000; $pub['secs'] = max($pub['secs'], (int) ceil(($pub['end'] - $pub['t0']) / 1000)); $log(['e' => 'go', 'ph' => 'play', 'k' => $pub['k'], 'secs' => $pub['secs']]);
} elseif ($do === 'cut' && $post) { if ($pub['ph'] !== 'play') no('ph', 409); $e = now() + max(15, min(300, (int) ($in['secs'] ?? 30))) * 1000; if ($e < $pub['end']) { $pub['end'] = $e; $pub['cut'] = 1; } }
elseif ($do === 'put' && $post) { if (!is_array($in['x'] ?? null)) no('what'); }
elseif ($do === 'plus' && $post) {   // more patients for the same class: nobody has to scan again
  $ids = array_values(array_filter(array_map('id', is_array($in['ids'] ?? null) ? $in['ids'] : []))); if (!$ids || count($room['ids']) + count($ids) > 40) no('ids'); $room['ids'] = array_merge($room['ids'], $ids); file_put_contents("$d/room.json", json_encode($room)); $pub['n'] = count($room['ids']); $pub['ph'] = 'lobby'; @unlink("$d/told");
} elseif ($do === 'out' && $post) { foreach (array_slice(is_array($in['ps'] ?? null) ? $in['ps'] : [$in['p'] ?? ''], 0, 60) as $p) { $p = (string) $p; if (!preg_match('/^p[a-z0-9]{3,12}$/', $p)) no('who'); if (!in_array($p, $pub['out'], true)) { $pub['out'][] = $p; $log(['e' => 'bye', 'p' => $p]); } } }
else no('what');
put("$d/pub.json", $pub); fclose($f); say(['ok' => 1, 'now' => now(), 's' => $pub]);
