<?php
/* Live rooms: one teacher's page (/teach) and up to 300 phones play the same patient at the same time. No accounts, no database.

   Everything lives in a folder outside the web space (CODERAMA_ROOMS, else ~/coderama-rooms, else the temp folder):
     r/1234/room.json    the teacher's key (only its hash) and the secret that signs the players' tokens
     r/1234/pub.json     what the phones may know: v (goes up with every change), ph (lobby play look show rank end), k, id, t0, end, cut, and x: small things
                         the teacher's page puts there for the phones (vote again, a question to the room, a name that is called). The server does not look into x
     r/1234/rank.json    player -> [place, points, gained, ...]
     r/1234/log.jsonl    what happened, one line each: join, ans, dx, ok, say, ask, hop, bye, go. The teacher's page reads it on from where it was and works out the points
     r/1234/teams.json   player -> team, when the class plays in teams (tm in pub.json says how many)
     r/1234/joined, d0.. one byte per player, so counting them is asking for the size of the file
     pair/123456         a phone that wants to be the teacher's remote waits here for the key, ten minutes at most
     hw/k3m9x2/          a set to do at home: set.json (what, until when, the teacher's key as a hash), log.jsonl (one line per patient somebody has finished)
     own/u_1a2b3c4d.json a patient that a teacher wrote (game/teach/make.js), with the key of its author as a hash
   A room is deleted a day after it was made, homework 60 days after it was due, a teacher's patient when nobody has used it for 400 days. What stays is
   stats.jsonl (how many played which patient and what they did first, no names), notes.jsonl (what teachers who read the patients send in: corrections, or that
   it is right) and seen.json (who has read which patient and may be named, put there by the author of the game only).

   Times are milliseconds on this server's clock. Every answer carries now, so a phone with a wrong clock still starts and stops with the others. */

const DAY = 86400, KEEP_HW = 60 * DAY, MAX_PLAYERS = 300, MAX_LOG = 6000000;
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
/** a student's number: digits, letters, - and / */
function sid($s) { return substr(preg_replace('~[^0-9A-Za-z/-]~', '', is_scalar($s) ? (string) $s : '') ?? '', 0, 20); }
/** what the teacher wants to add to an answer, by patient */
function extra($N, $ids) { $o = []; foreach (is_array($N) ? $N : [] as $k => $t) if (in_array($k, $ids, true) && ($t = words($t, 240)) !== '') $o[$k] = $t; return $o; }
/** is this one that a teacher wrote? Exactly u_ and eight hex digits: u_g6pd and its set belong to the game */
function theirs($i) { return (bool) preg_match('/^u_[0-9a-f]{8}$/', (string) $i); }
/** the patients that somebody asks for, without those that do not exist */
function ids($L) { return array_values(array_filter(array_map('id', is_array($L) ? $L : []), fn($i) => $i && (!theirs($i) || is_file(root() . "/own/$i.json")))); }
/** the teachers' own patients among them, packed so that nobody reads the answer over somebody's shoulder */
function own($ids) { $o = []; foreach (array_unique($ids) as $i) if (theirs($i) && ($q = get(root() . "/own/$i.json"))) { $o[] = $q['c'] + ['id' => $i]; @touch(root() . "/own/$i.json"); } return $o ? rtrim(strtr(base64_encode(json_encode($o, JSON_UNESCAPED_UNICODE)), '+/', '-_'), '=') : null; }
/** what other classes made of a patient: [classes, students, points on average, percent of diagnoses right], once two classes and 20 students have met it. Counted again only
    when a class has ended since */
function pop() {
  $f = root() . '/stats.jsonl'; $c = root() . '/pop.json'; if (!is_file($f)) return []; if (is_file($c) && filemtime($c) > filemtime($f)) return get($c) ?: []; $C = []; $o = [];
  foreach (@file($f) ?: [] as $l) if ($q = json_decode($l, true)) foreach ($q['c'] ?? [] as $p) { $w = $C[$p['id']] ?? [0, 0, 0, 0]; $C[$p['id']] = [$w[0] + 1, $w[1] + $p['n'], $w[2] + $p['n'] * $p['avg'], $w[3] + $p['n'] * ($p['dx'] ?? 0)]; }
  foreach ($C as $i => $w) if ($w[0] >= 2 && $w[1] >= 20) $o[$i] = [$w[0], $w[1], (int) round($w[2] / $w[1]), (int) round($w[3] / $w[1])]; put($c, $o ?: new stdClass); return $o;
}
/** Throws away what has had its time: rooms after a day, homework 60 days after it was due, a teacher's patient that nobody has used for 400 days, the small files of often() and
    pair. Whoever opens /teach, a room or a homework sets it off, once an hour at most. What the page /privacy promises is kept here */
function sweep() {
  $R = root(); if (@filemtime("$R/swept") > time() - 3600) return; @touch("$R/swept"); $left = 200;
  foreach (@scandir("$R/r") ?: [] as $f) if ($f[0] !== '.' && $left && (int) (@filemtime("$R/r/$f/room.json") ?: @filemtime("$R/r/$f")) < time() - DAY) { wipe("$R/r/$f"); $left--; }
  foreach (array_merge(glob("$R/ip/*") ?: [], glob("$R/pair/*") ?: []) as $f) if (filemtime($f) < time() - 7200) @unlink($f);
  foreach (glob("$R/hw/*/set.json") ?: [] as $f) if (($o = get($f)) && $o['due'] / 1000 < time() - KEEP_HW) wipe(dirname($f));
  foreach (glob("$R/own/*.json") ?: [] as $f) if (filemtime($f) < time() - 400 * DAY) @unlink($f);
}
/** whoever reads the corrections: the key is in notes.key on the host */
function mine($q) { $k = root() . '/notes.key'; if (!is_file($k)) put($k, bin2hex(random_bytes(12))); if (!hash_equals(trim(file_get_contents($k)), (string) ($q['key'] ?? ''))) no('key', 403); }

/** small things a phone has to say, m = base64url of a JSON list, so that no filter in front of this server stumbles over a word. They travel with the question it asks anyway, so a class that votes knocks no more often than one that waits.
    hop | dx patient round option sureness | ok patient 0-1 (got it, lost) | say number text (answer to a question to the room) | ask text (a question for the
    teacher: it is written down without who asked, only how many somebody has asked is counted) | rate question answer, note text (what somebody thought of the
    class, at the end: once each, and without who it was as well) */
function hear($d, $pub, $p, $L) {
  $s = ''; foreach (array_slice(is_array($L) ? $L : [], 0, 6) as $m) { if (!is_array($m)) continue; $e = $m[0] ?? ''; $i = fn($j) => max(0, min(99, (int) ($m[$j] ?? 0))); $o = null;
    if ($e === 'hop') { if (in_array($pub['ph'], ['lobby', 'end'], true)) $o = ['e' => 'hop', 'p' => $p]; }
    elseif ($e === 'dx') $o = ['e' => 'dx', 'p' => $p, 'k' => $i(1), 'r' => min(1, $i(2)), 'x' => $i(3), 'c' => min(2, $i(4))];
    elseif ($e === 'ok') $o = ['e' => 'ok', 'p' => $p, 'k' => $i(1), 'x' => min(1, $i(2))];
    elseif ($e === 'say') { $t = words($m[2] ?? '', 40); if ($t !== '') $o = ['e' => 'say', 'p' => $p, 'n' => $i(1), 'x' => $t]; }
    elseif ($e === 'ask') { $t = words($m[1] ?? '', 160); $f = "$d/q-$p"; if ($t !== '' && size($f) < 6) { add($f, '.'); $o = ['e' => 'ask', 'k' => $pub['k'], 'x' => $t]; } }
    elseif ($e === 'rate' && $pub['ph'] === 'end') { $f = "$d/f-$p-" . min(2, $i(1)); if (!is_file($f)) { touch($f); $o = ['e' => 'rate', 'q' => min(2, $i(1)), 'x' => min(5, $i(2))]; } }
    elseif ($e === 'note' && $pub['ph'] === 'end') { $t = words($m[1] ?? '', 200); $f = "$d/f-$p-n"; if ($t !== '' && !is_file($f)) { touch($f); $o = ['e' => 'note', 'x' => $t]; } }
    if ($o) $s .= json_encode($o, JSON_UNESCAPED_UNICODE) . "\n";
  }
  if ($s !== '' && size("$d/log.jsonl") < MAX_LOG) add("$d/log.jsonl", $s);
}

$in = []; if ($_SERVER['REQUEST_METHOD'] === 'POST') { $raw = file_get_contents('php://input', false, null, 0, 65537); if (strlen($raw) > 65536) no('big', 413); $in = json_decode($raw, true); if (!is_array($in)) no('json'); }
$q = $in + $_GET; $do = $q['a'] ?? ''; $post = $_SERVER['REQUEST_METHOD'] === 'POST';
if (in_array($do, ['new', 'seen', 'hnew', 'hget', 'hlog'], true)) sweep();

/* ---------- without a room ---------- */
if ($do === 'new' && $post) {
  $ids = ids($in['ids'] ?? null); if (!$ids || count($ids) > 20) no('ids'); if (often('new', 60)) no('often', 429);
  $R = root() . '/r'; for ($i = 0; $i < 60; $i++) { $r = (string) random_int(1000, 9999); if (@mkdir("$R/$r", 0700)) break; $r = ''; } if (!$r) no('full', 503);
  $key = bin2hex(random_bytes(12)); $secs = max(30, min(600, (int) ($in['secs'] ?? 90))); $d = "$R/$r"; touch("$d/log.jsonl"); touch("$d/joined"); put("$d/rank.json", '{}');
  put("$d/pub.json", ['v' => 1, 'ph' => 'lobby', 'k' => 0, 'n' => count($ids), 'secs' => $secs, 'out' => []] + (empty($in['sid']) ? [] : ['sid' => 1]) + (($tm = (int) ($in['teams'] ?? 0)) >= 2 && $tm <= 12 ? ['tm' => $tm] : []));
  put("$d/room.json", ['key' => hash('sha256', $key), 'secret' => bin2hex(random_bytes(16)), 'ids' => $ids, 'secs' => $secs, 'notes' => extra($in['notes'] ?? null, $ids), 'made' => time()]); say(['r' => $r, 'key' => $key, 'now' => now()]);
}
if ($do === 'note' && $post) {   // a correction, or ok = somebody has read this patient and agrees. h says which version was read, show = may be named
  $t = trim(preg_replace('/[^\P{C}\n]/u', '', (string) ($in['t'] ?? '')) ?? ''); $ok = !empty($in['ok']); if ($t === '' && !$ok || !id($in['id'] ?? '')) no('empty'); if (often('note', 120)) no('often', 429); if (size(root() . '/notes.jsonl') > 3000000) no('full', 503);
  add(root() . '/notes.jsonl', json_encode(['d' => gmdate('c'), 'id' => $in['id'], 'by' => words($in['by'] ?? '', 80), 't' => implode('', array_slice(preg_split('//u', $t, -1, PREG_SPLIT_NO_EMPTY), 0, 2000))] + ($ok ? ['ok' => 1, 'show' => empty($in['show']) ? 0 : 1] : []) + ['h' => substr(preg_replace('/[^0-9a-z]/', '', (string) ($in['h'] ?? '')), 0, 12)], JSON_UNESCAPED_UNICODE) . "\n"); say(['ok' => 1]);
}
if ($do === 'seen') { header('Cache-Control: public, max-age=300'); say(['seen' => (object) (get(root() . '/seen.json') ?: []), 'pop' => (object) pop()]); }
/* the author's own page (/teach#inbox=key). The older address with a=notes leads there */
if ($do === 'notes') { mine($q); if (str_contains($_SERVER['HTTP_ACCEPT'] ?? '', 'text/html')) { header('Location: /teach#inbox=' . $q['key'], true, 302); exit; } header('Content-Type: text/plain; charset=utf-8'); foreach (@file(root() . '/notes.jsonl') ?: [] as $l) { $o = json_decode($l, true); echo substr($o['d'], 0, 16), 'Z  ', $o['id'], $o['by'] ? '  ' . $o['by'] : '', "\n", empty($o['ok']) ? '' : "(OK)\n", $o['t'], "\n\n"; } exit; }
if ($do === 'inbox') {
  mine($q); $L = []; foreach (array_slice(@file(root() . '/notes.jsonl') ?: [], -600) as $l) if ($o = json_decode($l, true)) $L[] = $o; $C = []; $n = $p = 0; $days = [];
  foreach (@file(root() . '/stats.jsonl') ?: [] as $l) if ($o = json_decode($l, true)) { $n++; $p += (int) $o['n']; $days[$o['d']] = ($days[$o['d']] ?? 0) + 1; foreach ($o['c'] as $c) { $w = &$C[$c['id']]; $w = $w ?? [0, 0, 0, 0]; $w[0]++; $w[1] += $c['n']; $w[2] += $c['n'] * $c['avg']; $w[3] += $c['n'] * ($c['dx'] ?? 0); unset($w); } }
  $H = [0, 0]; foreach (glob(root() . '/hw/*/set.json') ?: [] as $f) { $H[0]++; $H[1] += size(dirname($f) . '/joined'); } say(['notes' => $L, 'seen' => (object) (get(root() . '/seen.json') ?: []), 'classes' => $n, 'people' => $p, 'days' => (object) $days, 'cases' => (object) $C, 'hw' => $H, 'own' => count(glob(root() . '/own/*.json') ?: [])]);
}
if ($do === 'pass' && $post) { mine($in); $i = id($in['id'] ?? ''); if (!$i) no('ids'); $f = fopen(root() . '/seen.lock', 'c'); flock($f, LOCK_EX); $S = get(root() . '/seen.json') ?: []; if (!empty($in['off'])) unset($S[$i]); else { $by = words($in['by'] ?? '', 80); if ($by === '') no('name'); $S[$i] = ['by' => $by, 'd' => gmdate('Y-m-d'), 'h' => substr(preg_replace('/[^0-9a-z]/', '', (string) ($in['h'] ?? '')), 0, 12)]; } put(root() . '/seen.json', $S); fclose($f); say(['seen' => (object) $S]); }

/* ---------- a teacher's own patients ---------- */
/** only what a patient may have, cut to the size the phone has room for. Everything in it is drawn as text, and addresses must be web addresses */
function patient($c) {
  if (!is_array($c)) return null; $t = fn($k, $n, $a = null) => words(($a ?? $c)[$k] ?? '', $n); $o = []; $num = fn($v, $a, $b, $d) => is_numeric($v) ? max($a, min($b, round((float) $v, 1))) : $d;
  foreach (['name' => 20, 'cc' => 24, 'say' => 130, 'dx' => 70, 'th' => 130, 'tip' => 160, 'more' => 900, 'after' => 260, 'bye' => 90, 'goal' => 200, 'by_t' => 60, 'base' => 12, 'face' => 12, 'at' => 12, 'by' => 12] as $k => $n) if ($t($k, $n) !== '') $o[$k] = $t($k, $n);
  foreach (['name', 'cc', 'say', 'dx'] as $k) if (empty($o[$k])) return null; $o['age'] = is_numeric($c['age'] ?? null) ? (int) $num($c['age'], 1, 110, 40) : ($t('age', 8) ?: 40); $v = is_array($c['vit'] ?? null) ? $c['vit'] : []; $o['vit'] = ['hr' => $num($v['hr'] ?? 0, 20, 260, 90), 'rr' => $num($v['rr'] ?? 0, 0, 70, 20), 'spo2' => $num($v['spo2'] ?? 0, 40, 100, 98), 't' => $num($v['t'] ?? 0, 30, 43, 37), 'bp' => preg_match('~^\d{2,3}/\d{2,3}$~', (string) ($v['bp'] ?? '')) ? $v['bp'] : '120/80'];
  $PIC = array_flip(explode(' ', 'p tear shy up slow slowR slowL red snow pale lid fix bulge foam smell dry pinklip blood droop tooth burn stain swell pink drool s sweat patch cold hot pete bump edema coin crt hives fang fas flop weak neck jerk dtr tremor fist tender preg dist jvp trach muf goit mi ant hyper u low af vt chb wide lqt'));
  $small = fn($z) => is_numeric($z) ? max(0, min(9, $z + 0)) : 0; $flat = function ($q) use ($PIC, $small) { $r = []; foreach (is_array($q) ? $q : [] as $a => $b) if (isset($PIC[$a]) && count($r) < 10) $r[$a] = is_array($b) ? [$small($b[0] ?? 3), $small($b[1] ?? 3)] : (is_string($b) ? words($b, 16) : $small($b)); return $r; };
  $ex = []; foreach (['ask', 'eyes', 'mouth', 'lung', 'heart', 'belly', 'skin', 'limb'] as $k) if (is_array($q = $c['ex'][$k] ?? null) && words($q[1] ?? '', 130) !== '') $ex[$k] = [words($q[0] ?? '', 16), words($q[1], 130), (object) $flat($q[2] ?? null)]; $o['ex'] = (object) $ex; $L = is_array($c['lab'] ?? null) ? $c['lab'] : []; $l = ['dtx' => is_numeric($L['dtx'] ?? null) ? $num($L['dtx'], 5, 1500, 108) : (words($L['dtx'] ?? '', 6) ?: 108)];
  foreach (['ekg', 'cxr', 'ct', 'us'] as $k) if (is_array($q = $L[$k] ?? null) && words($q['t'] ?? '', 90) !== '') $l[$k] = array_filter(['t' => words($q['t'], 90), 'r' => words($q['r'] ?? '', 130), 'p' => words($q['p'] ?? '', 10)], fn($z) => $z !== '') + array_intersect_key($flat($q), array_flip(['mi', 'ant', 'hyper', 'u', 'low', 'af', 'vt', 'chb', 'wide', 'lqt']));
  $q = is_array($L['lab'] ?? null) ? $L['lab'] : []; $pairs = function ($a) { $r = []; foreach (is_array($a) ? $a : [] as $x => $y) { if (is_array($y)) { $x = $y[0] ?? ''; $y = $y[1] ?? ''; } $x = words($x, 24); $y = words($y, 16); if ($x !== '' && $y !== '' && count($r) < 8) $r[] = [$x, $y]; } return $r; }; $l['lab'] = ['v' => (object) array_column($pairs($q['v'] ?? null), 1, 0), 'x' => $pairs($q['x'] ?? null), 'r' => words($q['r'] ?? '', 160)]; $o['lab'] = $l;
  $T = []; foreach (array_slice(is_array($c['tx'] ?? null) ? $c['tx'] : [], 0, 10) as $q) { $n = words($q['n'] ?? '', 22); if ($n === '') continue; $e = ['n' => $n, 'full' => words($q['full'] ?? '', 80) ?: $n, 'tool' => preg_replace('/[^a-z0-9]/', '', (string) ($q['tool'] ?? '')) ?: 'iv', 'cls' => in_array($q['cls'] ?? '', ['n', 'f', 'u', 'h'], true) ? $q['cls'] : 'u', 'say' => words($q['say'] ?? '', 90)]; if ($e['cls'] === 'n') $e += ['o' => (int) $num($q['o'] ?? 0, 0, 9, 0), 'sup' => empty($q['sup']) ? 0 : 1, 'do' => words($q['do'] ?? '', 160)];
    $m = []; foreach (['hr', 'rr', 'spo2', 't'] as $k) if (is_numeric($q['mon'][$k] ?? null)) $m[$k] = $num($q['mon'][$k], -60, 260, 0); if (preg_match('~^\d{2,3}/\d{2,3}$~', (string) ($q['mon']['bp'] ?? ''))) $m['bp'] = $q['mon']['bp']; if ($m) $e['mon'] = $m; $T[] = $e; }
  if (count($T) !== 10 || !array_filter($T, fn($q) => $q['cls'] === 'n')) return null; $o['tx'] = $T; $K = []; foreach (is_array($c['key'] ?? null) ? $c['key'] : [] as $k) if (in_array($k, ['ask', 'eyes', 'mouth', 'lung', 'heart', 'belly', 'skin', 'limb', 'dtx', 'ekg', 'lab', 'cxr', 'ct', 'us'], true) && count($K) < 4) $K[] = $k; if (!$K) return null; $o['key'] = array_values(array_unique($K));
  $D = []; foreach (array_slice(is_array($c['dd'] ?? null) ? $c['dd'] : [], 0, 10) as $n) if (($n = words($n, 26)) !== '') $D[] = $n; $o['dd'] = array_values(array_unique($D)); if (count($o['dd']) < 4) return null; $o['right'] = (int) $num($c['right'] ?? 0, 0, count($o['dd']) - 1, 0);
  $o['ref'] = []; foreach (array_slice(is_array($c['ref'] ?? null) ? $c['ref'] : [], 0, 5) as $q) { $n = words(is_array($q) ? $q[0] ?? '' : $q, 120); $u = is_array($q) && preg_match('~^https?://[^\s"<>]{4,300}$~', (string) ($q[1] ?? '')) ? $q[1] : ''; if ($n !== '') $o['ref'][] = [$n, $u]; } $o['asks'] = []; foreach (array_slice(is_array($c['asks'] ?? null) ? $c['asks'] : [], 0, 3) as $q) if (is_array($q) && words($q[0] ?? '', 140) !== '') $o['asks'][] = [words($q[0], 140), words($q[1] ?? '', 200)];
  foreach (['dep' => 4, 'sym' => 4, 'nl' => 5] as $k => $n) { $o[$k] = []; foreach (array_slice(is_array($c[$k] ?? null) ? $c[$k] : [], 0, $n) as $z) if (preg_match('/^[a-z0-9.]{1,10}$/', (string) $z)) $o[$k][] = (string) $z; } return $o;
}
if ($do === 'keep' && $post) {   // write one, or change it: whoever made it has its key
  $c = patient($in['c'] ?? null); if (!$c) no('what'); $O = root() . '/own'; @mkdir($O, 0700); $i = id($in['id'] ?? ''); $old = $i ? get("$O/$i.json") : null;
  if ($old && hash_equals($old['key'], hash('sha256', (string) ($in['key'] ?? '')))) { $old['c'] = $c; $old['at'] = time(); put("$O/$i.json", $old); say(['id' => $i, 'key' => $in['key'], 'c' => $c]); }
  if (often('keep', 40)) no('often', 429); $L = glob("$O/*.json") ?: []; if (count($L) > 4000) no('full', 503); do $i = 'u_' . substr(bin2hex(random_bytes(4)), 0, 8); while (is_file("$O/$i.json")); $k = bin2hex(random_bytes(12)); put("$O/$i.json", ['key' => hash('sha256', $k), 'c' => $c, 'made' => time(), 'at' => time()]); say(['id' => $i, 'key' => $k, 'c' => $c]);
}
if ($do === 'case') { $w = own(ids(explode(',', (string) ($q['ids'] ?? '')))); if (!$w) no('ids', 404); say(['own' => $w]); }
if ($do === 'drop' && $post) { $i = id($in['id'] ?? ''); $o = theirs($i) ? get(root() . "/own/$i.json") : null; if (!$o || !hash_equals($o['key'], hash('sha256', (string) ($in['key'] ?? '')))) no('key', 403); @unlink(root() . "/own/$i.json"); say(['ok' => 1]); }

/* ---------- a set to do at home ---------- */
if ($do === 'hnew' && $post) {
  $ids = ids($in['ids'] ?? null); if (!$ids || count($ids) > 20) no('ids'); if (often('hnew', 40)) no('often', 429); $R = root() . '/hw'; @mkdir($R, 0700);
  $abc = 'abcdefghjkmnpqrstuvwxyz23456789'; do { $h = ''; for ($i = 0; $i < 6; $i++) $h .= $abc[random_int(0, strlen($abc) - 1)]; } while (!@mkdir("$R/$h", 0700)); $key = bin2hex(random_bytes(12)); $d = "$R/$h"; touch("$d/log.jsonl"); touch("$d/joined");
  $half = (int) ($in['half'] ?? 0); $cut = (int) ($in['cut'] ?? 0); $pair = in_array($half, [1, 2], true) && $cut > 0 && $cut < count($ids) ? ['half' => $half, 'cut' => $cut] : [];   // before (1) and after (2) a class: who gets which part is in js/hw.js
  put("$d/set.json", $pair + ['key' => hash('sha256', $key), 't' => words($in['t'] ?? '', 60), 'by' => words($in['by'] ?? '', 60), 'ids' => $ids, 'secs' => max(0, min(600, (int) ($in['secs'] ?? 0))), 'due' => now() + max(1, min(60, (int) ($in['days'] ?? 7))) * DAY * 1000, 'sid' => empty($in['sid']) && !$pair ? 0 : 1, 'notes' => extra($in['notes'] ?? null, $ids), 'made' => now()]); say(['h' => $h, 'key' => $key, 'now' => now()]);
}
if (in_array($do, ['hget', 'hsend', 'hlog', 'hset'], true)) {
  $h = (string) ($q['h'] ?? ''); $d = root() . "/hw/$h"; $set = preg_match('/^[a-z0-9]{6}$/', $h) ? get("$d/set.json") : null; if (!$set) no('room', 404); $seen = $set; unset($seen['key']);
  if ($do === 'hget') { $w = own($set['ids']); say(['s' => $seen, 'now' => now()] + ($w ? ['own' => $w] : [])); }
  if ($do === 'hsend' && $post) {
    if (now() > $set['due'] + 60000) no('late', 409); $p = (string) ($in['p'] ?? ''); $n = name($in['n'] ?? '', 40); $i = sid($in['i'] ?? ''); $k = (int) ($in['k'] ?? -1); $x = $in['x'] ?? null; if (!preg_match('/^[a-z0-9]{12,20}$/', $p) || $n === '') no('who', 403); if ($set['sid'] && $i === '') no('sid'); if ($k < 0 || $k >= count($set['ids']) || !is_array($x) || strlen(json_encode($x)) > 6000) no('what');
    if (!is_file("$d/p-$p")) { if (size("$d/joined") >= 600) no('full', 409); touch("$d/p-$p"); add("$d/joined", '.'); } if (size("$d/log.jsonl") > MAX_LOG || size("$d/p-$p") > 300) no('full', 409); add("$d/p-$p", '.'); add("$d/log.jsonl", json_encode(['p' => $p, 'n' => $n, 'k' => $k, 't' => now(), 'x' => $x] + ($i === '' ? [] : ['i' => $i]), JSON_UNESCAPED_UNICODE) . "\n"); say(['ok' => 1, 'now' => now()]);
  }
  if (!hash_equals($set['key'], hash('sha256', (string) ($q['key'] ?? '')))) no('key', 403);
  if ($do === 'hlog') { $at = max(0, (int) ($q['at'] ?? 0)); $s = (string) @file_get_contents("$d/log.jsonl", false, null, $at, 400000); $e = strrpos($s, "\n"); $s = $e === false ? '' : substr($s, 0, $e + 1); echo '{"now":', now(), ',"at":', $at + strlen($s), ',"more":', $at + strlen($s) < size("$d/log.jsonl") && $s !== '' ? 1 : 0, ',"s":', json_encode($seen, JSON_UNESCAPED_UNICODE), $at ? '' : ',"own":' . json_encode(own($set['ids'])), ',"L":[', rtrim(str_replace("\n", ',', $s), ','), ']}'; exit; }
  if ($do === 'hset' && $post) { if (!empty($in['drop'])) { wipe($d); say(['ok' => 1]); } $set['due'] = now() + max(0, min(60 * DAY, (int) ($in['secs'] ?? 0))) * 1000; put("$d/set.json", $set); unset($set['key']); say(['ok' => 1, 's' => $set, 'now' => now()]); }
  no('what');
}
if ($do === 'time') say(['now' => now()]);
/* the teacher's own phone as a remote: it asks for six digits, the teacher types them on the big screen, and the key goes over once. The digits may be seen
   by the whole class, they are worth nothing without the token that stays on the phone */
if ($do === 'pair' && $post) {
  $P = root() . '/pair'; @mkdir($P, 0700); $c = (string) ($in['c'] ?? '');
  if ($c === '') { if (often('pair', 40)) no('often', 429); foreach (glob("$P/*") ?: [] as $f) if (filemtime($f) < time() - 600) @unlink($f); do $c = (string) random_int(100000, 999999); while (is_file("$P/$c")); $t = bin2hex(random_bytes(12)); put("$P/$c", ['t' => hash('sha256', $t)]); say(['c' => $c, 't' => $t]); }
  $o = preg_match('/^[0-9]{6}$/', $c) ? get("$P/$c") : null; if (!$o || filemtime("$P/$c") < time() - 600 || !hash_equals($o['t'], hash('sha256', (string) ($in['t'] ?? '')))) no('pair', 404); if (isset($o['key'])) { @unlink("$P/$c"); say(['r' => $o['r'], 'key' => $o['key']]); } say(['ok' => 1]);
}

/* ---------- in a room ---------- */
$r = (string) ($q['r'] ?? ''); if (!preg_match('/^[0-9]{4}$/', $r)) no('room', 404); $d = root() . "/r/$r"; $pub = get("$d/pub.json"); if (!$pub) no('room', 404); if ((int) @filemtime("$d/room.json") < time() - DAY) { wipe($d); no('room', 404); }

/* a phone asks this all the time, so it touches as little as it can: one small file, two sizes */
if ($do === 'poll') {
  $j = max(0, size("$d/joined") - count($pub['out'])); $o = ['v' => $pub['v'], 'now' => now(), 'j' => $j, 'd' => size("$d/d{$pub['k']}"), 'w' => pace($j)]; $p = (string) ($q['p'] ?? '');
  if (($q['m'] ?? '') !== '' && preg_match('/^p[a-z0-9]{3,12}$/', $p) && !in_array($p, $pub['out'], true)) { $m = get("$d/room.json"); if ($m && hash_equals(substr(hash_hmac('sha256', $p, $m['secret']), 0, 20), (string) ($q['t'] ?? ''))) { $s = substr((string) $q['m'], 0, 6000); hear($d, $pub, $p, json_decode($s[0] === '[' ? $s : (string) base64_decode(strtr($s, '-_', '+/')), true)); $o['ok'] = 1; } }
  if ((int) ($q['v'] ?? 0) !== $pub['v']) { $o['s'] = $pub; if ($p !== '' && ($pub['ph'] === 'rank' || $pub['ph'] === 'end' || $pub['ph'] === 'show')) { $m = get("$d/rank.json"); if (isset($m[$p])) $o['me'] = $m[$p]; } } say($o);
}
$room = get("$d/room.json"); if (!$room) no('room', 404); $tok = fn($p) => substr(hash_hmac('sha256', (string) $p, $room['secret']), 0, 20);
$log = function ($o) use ($d) { if (size("$d/log.jsonl") < MAX_LOG) add("$d/log.jsonl", json_encode($o, JSON_UNESCAPED_UNICODE) . "\n"); };

if ($do === 'join' && $post) {
  $n = name($in['n'] ?? ''); if ($n === '') no('name'); $no = sid($in['i'] ?? ''); if (!empty($pub['sid']) && $no === '') no('sid'); $me = preg_match('/^[0-9a-z]{7}$/', (string) ($in['me'] ?? '')) ? $in['me'] : '0000000'; if ($pub['ph'] === 'end') no('over', 410);
  $f = fopen("$d/names.json", 'c+'); flock($f, LOCK_EX); $N = json_decode(stream_get_contents($f) ?: '{}', true) ?: []; $p = (string) ($in['p'] ?? ''); $old = isset($N[$p]) && hash_equals($tok($p), (string) ($in['t'] ?? '')) && !in_array($p, $pub['out'], true);
  if (!$old && count($N) >= MAX_PLAYERS) { fclose($f); no('full', 409); } $was = $old ? $N[$p] : null; if ($old) unset($N[$p]); $base = $n; for ($i = 2; in_array($n, $N, true); $i++) $n = name($base, 13) . " $i"; if (!$old) $p = 'p' . base_convert((string) (count($N) + 1), 10, 36) . bin2hex(random_bytes(2));
  /* a class in teams: the one that was chosen, or else the one with the fewest people */
  $g = 0; if (!empty($pub['tm'])) { $Z = get("$d/teams.json") ?: []; $g = (int) ($in['g'] ?? 0); if ($g < 1 || $g > $pub['tm']) $g = $old ? (int) ($Z[$p] ?? 0) : 0; if (!$g) { $c = array_fill(1, $pub['tm'], 0); foreach ($Z as $a => $b) if (isset($c[$b]) && !in_array($a, $pub['out'], true)) $c[$b]++; $g = (int) array_search(min($c), $c, true); } $Z[$p] = $g; put("$d/teams.json", $Z); }
  $N[$p] = $n; ftruncate($f, 0); rewind($f); fwrite($f, json_encode($N, JSON_UNESCAPED_UNICODE)); fflush($f); if (!$old) add("$d/joined", '.'); fclose($f); $log(['e' => 'join', 'p' => $p, 'n' => $n, 'me' => $me, 't' => now()] + ($no === '' ? [] : ['i' => $no]) + ($g ? ['g' => $g] : [])); $w = own($room['ids']); say(['p' => $p, 't' => $tok($p), 'n' => $n, 's' => $pub, 'now' => now()] + ($g ? ['g' => $g] : []) + ($w ? ['own' => $w] : []));
}
if ($do === 'send' && $post) {
  $p = (string) ($in['p'] ?? ''); if (!hash_equals($tok($p), (string) ($in['t'] ?? '')) || in_array($p, $pub['out'], true)) no('who', 403); $k = (int) ($in['k'] ?? -1); if ($k !== $pub['k'] || !(in_array($pub['ph'], ['play', 'look'], true) || $pub['ph'] === 'show' && now() - $pub['end'] < 15000)) no('late', 409);
  $x = $in['x'] ?? null; if (!is_array($x) || strlen(json_encode($x)) > 6000) no('what'); $f = @fopen("$d/a$k-" . preg_replace('/[^a-z0-9]/', '', $p), 'x'); if ($f) { fclose($f); $log(['e' => 'ans', 'p' => $p, 'k' => $k, 't' => now() - ($pub['t0'] ?? now()), 'x' => $x]); add("$d/d$k", '.'); } say(['ok' => 1, 'now' => now()]);
}

/* a phone that came in before the teacher added patients of their own */
if ($do === 'own') say(['own' => own($room['ids']), 'now' => now()]);

/* ---------- the teacher ---------- */
if (!hash_equals($room['key'], hash('sha256', (string) ($q['key'] ?? '')))) no('key', 403);
if ($do === 'log') { $at = max(0, (int) ($q['at'] ?? 0)); $s = (string) @file_get_contents("$d/log.jsonl", false, null, $at, 400000); $e = strrpos($s, "\n"); $s = $e === false ? '' : substr($s, 0, $e + 1); header('X-Now: ' . now()); echo '{"now":', now(), ',"at":', $at + strlen($s), ',"v":', $pub['v'], ',"s":', json_encode($pub), ',"ids":', json_encode($room['ids']), ',"notes":', json_encode((object) ($room['notes'] ?? []), JSON_UNESCAPED_UNICODE), $at ? '' : ',"own":' . json_encode(own($room['ids'])), ',"L":[', rtrim(str_replace("\n", ',', $s), ','), ']}'; exit; }
if ($do === 'lend' && $post) { $c = (string) ($in['c'] ?? ''); $g = root() . "/pair/$c"; $o = preg_match('/^[0-9]{6}$/', $c) ? get($g) : null; if (!$o || filemtime($g) < time() - 600) no('pair', 404); put($g, $o + ['r' => $r, 'key' => $in['key']]); say(['ok' => 1, 'now' => now()]); }
$f = fopen("$d/lock", 'c'); flock($f, LOCK_EX); $pub = get("$d/pub.json"); $room = get("$d/room.json"); $pub['v']++;
/* two screens may run one room (the laptop and the remote): whoever is late must not turn a page back */
if (isset($in['was']) && $in['was'] !== $pub['ph'] . $pub['k']) { $pub['v']--; say(['ok' => 0, 'now' => now(), 's' => $pub]); }
if (is_array($in['x'] ?? null)) { $x = is_array($pub['x'] ?? null) ? $pub['x'] : []; foreach ($in['x'] as $a => $b) if (preg_match('/^[a-z]{1,8}$/', (string) $a)) { if ($b === null) unset($x[$a]); else $x[$a] = $b; } if (strlen(json_encode($x)) > 3000) no('what'); if ($x) $pub['x'] = $x; else unset($pub['x']); }
if ($do === 'go' && $post) {
  $ph = $in['ph'] ?? ''; if (!in_array($ph, ['lobby', 'play', 'look', 'show', 'rank', 'end'], true)) no('ph'); $k = (int) ($in['k'] ?? $pub['k']); if ($k < 0 || $k >= count($room['ids'])) no('k'); if (isset($in['rank']) && is_array($in['rank'])) put("$d/rank.json", $in['rank']);
  $pub['ph'] = $ph; $pub['k'] = $k; $pub['id'] = $room['ids'][$k]; $w = $ph === 'show' ? $room['notes'][$pub['id']] ?? '' : ''; if ($w !== '') $pub['note'] = $w; else unset($pub['note']); if ($ph === 'play') { unset($pub['cut']); $pub['secs'] = max(30, min(600, (int) ($in['secs'] ?? $room['secs']))); $pub['t0'] = now() + max(4000, (int) (pace(size("$d/joined")) * 1.2) + 1200); $pub['end'] = $pub['t0'] + $pub['secs'] * 1000; }
  $log(['e' => 'go', 'ph' => $ph, 'k' => $k, 'secs' => $pub['secs']]);
  if ($ph === 'end' && is_array($in['stat'] ?? null) && !is_file("$d/told")) { touch("$d/told"); $c = []; foreach (array_slice($in['stat'], 0, 20) as $s) if (id($s['id'] ?? '')) { $first = []; foreach (array_slice((array) ($s['f'] ?? []), 0, 12, true) as $a => $b) if (id((string) $a)) $first[$a] = (int) $b; $c[] = ['id' => $s['id'], 'n' => (int) ($s['n'] ?? 0), 'avg' => (int) ($s['avg'] ?? 0), 'dx' => (int) ($s['dx'] ?? 0), 'f' => $first]; } add(root() . '/stats.jsonl', json_encode(['d' => gmdate('Y-m-d'), 'n' => size("$d/joined"), 'c' => $c]) . "\n"); }
} elseif ($do === 'more' && $post) {   // the limit that the points go by grows only when the round gets longer than it was meant to be
  if ($pub['ph'] !== 'play') no('ph', 409); $pub['end'] += max(0, min(300, (int) ($in['secs'] ?? 30))) * 1000; $pub['secs'] = max($pub['secs'], (int) ceil(($pub['end'] - $pub['t0']) / 1000)); $log(['e' => 'go', 'ph' => 'play', 'k' => $pub['k'], 'secs' => $pub['secs']]);
} elseif ($do === 'cut' && $post) { if ($pub['ph'] !== 'play') no('ph', 409); $e = now() + max(15, min(300, (int) ($in['secs'] ?? 30))) * 1000; if ($e < $pub['end']) { $pub['end'] = $e; $pub['cut'] = 1; } }
elseif ($do === 'put' && $post) { if (!is_array($in['x'] ?? null)) no('what'); }
elseif ($do === 'plus' && $post) {   // more patients for the same class: nobody has to scan again
  $ids = ids($in['ids'] ?? null); if (!$ids || count($room['ids']) + count($ids) > 40) no('ids'); $room['ids'] = array_merge($room['ids'], $ids); $room['notes'] = extra($in['notes'] ?? null, $ids) + ($room['notes'] ?? []); file_put_contents("$d/room.json", json_encode($room)); $pub['n'] = count($room['ids']); $pub['ph'] = 'lobby'; @unlink("$d/told");
} elseif ($do === 'out' && $post) { foreach (array_slice(is_array($in['ps'] ?? null) ? $in['ps'] : [$in['p'] ?? ''], 0, 60) as $p) { $p = (string) $p; if (!preg_match('/^p[a-z0-9]{3,12}$/', $p)) no('who'); if (!in_array($p, $pub['out'], true)) { $pub['out'][] = $p; $log(['e' => 'bye', 'p' => $p]); } } }
else no('what');
put("$d/pub.json", $pub); fclose($f); say(['ok' => 1, 'now' => now(), 's' => $pub]);
