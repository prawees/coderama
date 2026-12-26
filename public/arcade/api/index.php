<?php
/* The office behind เวรแมว: who is on duty tonight, how it went, and whose handwriting nobody can read.

   GET  ?b=yon&s=n            tonight's board (s=w: this week), &o=med.si for one faculty, &x=1 not from a few seconds ago
        ?b=orgs               the faculties' fish piles this week        ?b=cats   which specialties people turned out to be
        ?b=ink                handwriting the cat could read and people could not
        ?d=yon.2.Ab3dE9x      a challenge: beat what this player did on night 2
        ?p=Ab3dE9x            who is that: for the link a friend sent
   POST {a: 'hi' | 'join' | 'save' | 'run' | 'deal' | 'guess' | 'flag' | 'reply' | 'gang' | 'move' | 'take' | 'bye', ...}

   A player is a cat with a typed name (checked by name_()) and a place it comes from. A card without one of the two is kept, but nobody else gets to see
   it: SHOWN. The key to a card lives on the player's phone.
   The settings are in ~/.wenmaew/config.php, outside the website. The tables are in server/wenmaew/schema.sql. */
declare(strict_types=1);
const NIGHTLY = ['yon' => 1, 'rd' => 1];                       // one try a night, the week adds up. In the other games the best run counts
const GAMES = ['yon', 'long', 'hard', 'rd', 'khian', 'mini', 'chapo'];
const STAMPS = ['yon' => 'yon', 'long' => 'hard', 'hard' => 'hard', 'rd' => 'rd', 'khian' => 'khian', 'mini' => 'mini', 'chapo' => 'chapo'];
const WEEK = 30000;
ini_set('display_errors', '0');

/* ---------- plumbing ---------- */
function out(array $x, int $cache = 0, int $code = 200): never {
  http_response_code($code); header('Content-Type: application/json; charset=utf-8'); header('X-Content-Type-Options: nosniff');
  header($cache ? "Cache-Control: public, max-age=$cache" : 'Cache-Control: no-store'); echo json_encode($x, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES); exit;
}
function no(string $why, int $code = 400): never { out(['no' => $why], 0, $code); }
set_exception_handler(function (Throwable $e) { error_log('wenmaew: ' . $e->getMessage() . ' ' . basename($e->getFile()) . ':' . $e->getLine()); no('busy', 503); });
function cfg(): array {
  static $c = null; if ($c) return $c; $f = getenv('WENMAEW_CONFIG'); for ($d = __DIR__, $i = 0; !($f && is_file($f)) && $i < 9; $i++, $d = dirname($d)) if (@is_file("$d/.wenmaew/config.php")) $f = "$d/.wenmaew/config.php";
  if (!$f || !is_file($f)) no('closed', 503); $c = require $f; if (!empty($c['log'])) ini_set('error_log', $c['log']); return $c;
}
function db(): PDO { static $d = null; if (!$d) { $c = cfg(); $d = new PDO($c['dsn'], $c['user'], $c['pass'], [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC, PDO::ATTR_EMULATE_PREPARES => false, PDO::ATTR_TIMEOUT => 4, PDO::MYSQL_ATTR_INIT_COMMAND => "SET SESSION sql_mode = 'STRICT_TRANS_TABLES,NO_ENGINE_SUBSTITUTION', innodb_lock_wait_timeout = 5"]); } return $d; }
function q(string $sql, array $v = []): PDOStatement { $s = db()->prepare($sql); $s->execute($v); return $s; }
function row(string $sql, array $v = []): ?array { return q($sql, $v)->fetch() ?: null; }
function num(string $sql, array $v = []): int { return (int) q($sql, $v)->fetchColumn(); }
/** changes that belong together. When two phones get in each other's way the database turns one of them down, and that one simply has another go */
function tx(callable $f): mixed {
  $d = db(); for ($i = 0; ; $i++) try { $d->exec('SET TRANSACTION ISOLATION LEVEL READ COMMITTED'); $d->beginTransaction(); $r = $f(); $d->commit(); return $r; }
  catch (PDOException $e) { if ($d->inTransaction()) $d->rollBack(); if ($i > 4 || !in_array($e->errorInfo[1] ?? 0, [1020, 1205, 1213], true)) throw $e; usleep(random_int(4, 30) * 1000 * ($i + 1)); }
}
function lists(): array { static $l = null; return $l ??= require __DIR__ . '/lists.php'; }
/** the night it is in Bangkok, counted like WM.day() */
function night(int $ahead = 0): int { static $t = null; $t ??= time(); return intdiv($t + $ahead + 25200, 86400) - intdiv(gmmktime(0, 0, 0, 12, 23, 2026), 86400) + 1; }
/** Monday to Sunday */
function week(int $night): int { return WEEK + intdiv($night + 1, 7); }
function code(int $n): string { $a = '23456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz'; $s = ''; for ($i = 0; $i < $n; $i++) $s .= $a[random_int(0, strlen($a) - 1)]; return $s; }
/** keep the answer for a few seconds, so a busy night costs the database next to nothing */
function kept(string $k, int $secs, callable $f): array {
  $p = cfg()['cache'] . '/' . preg_replace('/[^a-z0-9]/', '_', $k) . '.json'; if (@filemtime($p) > time() - $secs && ($s = @file_get_contents($p)) && is_array($v = json_decode($s, true))) return $v;
  $v = $f(); $t = $p . '.' . getmypid(); if (@file_put_contents($t, json_encode($v)) !== false) @rename($t, $p); return $v;
}
/** no more than $max times an hour. Addresses are only kept as a salted hash, and only until the hour is long over */
function limit(string $what, int $max, ?int $p = null): void {
  $slot = intdiv(time(), 3600); $k = substr(hash('sha256', cfg()['salt'] . "|$what|" . ($p ?? ($_SERVER['REMOTE_ADDR'] ?? '')) . "|$slot", true), 0, 16);
  q('INSERT INTO limits (k, slot, n) VALUES (?, ?, 1) ON DUPLICATE KEY UPDATE n = LEAST(n + 1, 60000)', [$k, $slot]); if (num('SELECT n FROM limits WHERE k = ? AND slot = ?', [$k, $slot]) > $max) no('slow', 429);
  if (random_int(0, 199) === 0) q('DELETE FROM limits WHERE slot < ?', [$slot - 2]);
}

/* ---------- players ---------- */
function key_(): string { $t = $_SERVER['HTTP_X_WEN'] ?? ''; if (!preg_match('/^[0-9a-f]{40}$/D', $t)) $t = $_COOKIE['wm'] ?? ''; return is_string($t) && preg_match('/^[0-9a-f]{40}$/D', $t) ? $t : ''; }
function carry(string $tok): void { setcookie('wm', $tok, ['expires' => time() + 400 * 86400, 'path' => '/', 'secure' => ($_SERVER['HTTPS'] ?? '') !== '' || ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https', 'httponly' => true, 'samesite' => 'Lax']); }
function phone(int $p): string { $tok = bin2hex(random_bytes(20)); q('INSERT INTO phones (tok, p, at) VALUES (?, ?, ?)', [hash('sha256', $tok, true), $p, time()]); carry($tok); return $tok; }
function me(bool $must = true): ?array {
  static $m = false; if ($m === false) {
    $t = key_(); $m = $t ? row('SELECT p.* FROM phones f JOIN players p ON p.id = f.p WHERE f.tok = ?', [hash('sha256', $t, true)]) : null;
    if ($m && $m['seen'] < time() - 45) q('UPDATE players SET seen = ? WHERE id = ?', [time(), $m['id']]);
  }
  if (!$m && $must) no('card', 401); return $m;
}
function face(array $p): array { return ['id' => $p['pub'], 'name' => $p['name'], 'org' => $p['org'], 'yr' => (int) $p['yr'], 'look' => $p['look'], 'spec' => $p['spec'], 'fish' => (int) $p['fish']]; }
const FACE = 'p.pub, p.name, p.org, p.yr, p.look, p.spec, p.fish';
/** who may be seen on boards and lists. A name goes missing when three players report it, and comes back when a new one is typed */
const SHOWN = "p.hidden = 0 AND p.name <> '' AND p.org <> ''";
/** a faculty, a school or a folk key that exists, or nothing */
function org(mixed $o): string { if (!is_string($o)) return ''; $l = lists(); [$f, $u] = array_pad(explode('.', $o, 3), 2, ''); return $f === 'med' ? (in_array($u, $l['med'], true) ? "med.$u" : '') : (in_array($f, $l['fac'], true) ? (in_array($u, $l['uni'], true) ? "$f.$u" : '') : ($o === $f && in_array($f, $l['folk'], true) ? $f : '')); }
/** a name: '' for none, null if it may not go on a board. WM.readName in data/crew.js says why; the two lists here are the ones over there */
const FINE = '/เหี่ยว|หีบ|แกงกะหรี่|ผงกะหรี่|กะหรี่ปั|สัสดี|ดอกทองกวาว|ดอกทองหลาง|ดอกทองอุไร|shit[aeiou]/u';
const UNSAY = '/ควย|เหี้ย|หี|สัส|เย็ด|แตด|กะหรี่|กระหรี่|ร่าน|ดอกทอง|อีดอก|อีสัตว์|ไอ้สัตว์|ส้นตีน|เงี่ยน|ชักว่าว|แม่มึง|พ่อมึง|fuck|shit|cunt|bitch|nigg|pussy|pornhub|xvideo|ในหลวง|กษัตริย์|รัชกาล|พระเจ้าอยู่หัว|พระราช|เจ้าฟ้า|ล้มเจ้า|ภูมิพล|วชิราลงกรณ์|^ร(9|10|๙|๑๐)/u';
function name_(mixed $s): ?string {
  if ($s === null || $s === '') return ''; if (!is_string($s) || strlen($s) > 400 || !mb_check_encoding($s, 'UTF-8')) return null; $sub = fn (string $re, string $to, string $in): string => preg_replace($re, $to, $in) ?? '';
  $s = trim($sub('/ +/', ' ', $sub('/[\x{0000}-\x{001F}\x{007F}-\x{009F}\x{00AD}\x{200B}-\x{200F}\x{202A}-\x{202E}\x{2060}-\x{2069}\x{FEFF}]/u', '', $sub('/\s+/u', ' ', $s))));
  $s = str_replace([' ๆ', 'เเ'], ['ๆ', 'แ'], $s); $s = $sub('/([\x{0E48}-\x{0E4B}])([\x{0E31}\x{0E34}-\x{0E39}\x{0E47}])/u', '$2$1', $s); $s = $sub('/\x{0E4D}([\x{0E48}-\x{0E4B}]?)\x{0E32}/u', '$1' . 'ำ', $s); if ($s === '') return '';
  if (mb_strlen($s) > 24 || !preg_match('/^[\x{0E01}-\x{0E3A}\x{0E40}-\x{0E4E}\x{0E50}-\x{0E59}A-Za-z0-9 ._\'!?-]+$/uD', $s) || !preg_match('/[\x{0E01}-\x{0E2E}A-Za-z0-9\x{0E50}-\x{0E59}]/u', $s) || preg_match('/(^|[^\x{0E01}-\x{0E4E}])[\x{0E31}\x{0E34}-\x{0E3A}\x{0E47}-\x{0E4E}]|[\x{0E31}\x{0E34}-\x{0E3A}\x{0E47}-\x{0E4E}]{3}/u', $s)) return null;
  $flat = $sub('/[\s._\'!?-]+/u', '', strtolower($s)); if (preg_match('/https?|www\.|\.(com|net|org|co|th|me|io|ly|gg|online)\b/i', $s) || (preg_match('/[0-9\x{0E50}-\x{0E59}]{8,}/u', $flat, $num) && !preg_match('/^(.)\1*$/uD', $num[0]))) return null;
  return preg_match(UNSAY, $sub(FINE, ' ', $flat)) ? null : $s;
}
/** the fields of a card that came from a phone: place, year, looks, name, and whether the name was turned down */
function card(array $in): array {
  $k = $in['look'] ?? ''; $y = $in['yr'] ?? 0; if (!is_string($k) || !preg_match('/^[a-z0-9]{0,9}(\.[a-z0-9]{0,9}){6}$/D', $k) || !is_int($y) || $y < 0 || $y > 12) no('card'); $nm = name_($in['name'] ?? ''); return [org($in['org'] ?? ''), $y, $k, $nm ?? '', $nm === null];
}

/* ---------- boards ---------- */
/** what a run is worth: [score to sort by tonight, what a night adds to the week, right, out of, tenths of a second, ปลาทู] */
function judge(string $g, array $in): array {
  $i = function (string $k, int $max) use ($in): int { $v = $in[$k] ?? 0; if (!is_int($v) || $v < 0 || $v > $max) no('run'); return $v; }; $a = $i('n', 2000); $t = $i('t', 90000); $quick = fn (int $top) => max(0, $top - $t);
  switch ($g) {
    case 'yon': if ($a > 12 || $t > 1500 || $t < $a * 5) no('run'); return [$a * 100000 + $quick(9000), $a, 12, $t, $a];
    case 'rd': if ($a > 100 || $t > 9000 || $t < intdiv($a, 10) * 6) no('run'); return [$a * 100000 + $quick(9000), $a, 100, $t, intdiv($a, 10)];
    case 'hard': case 'long': if ($a > 500 || $t < $a * 4) no('run'); return [$a * 100000 + ($g === 'hard' ? $quick(90000) : 0), $a, 0, $t, min(15, intdiv($a, $g === 'hard' ? 2 : 3))];
    case 'khian': if ($a > 5 || $t > 400 || $t < $a * 4) no('run'); return [$a * 100000 + $quick(9000), $a, 5, $t, $a * 2];
    case 'mini': if ($a > 400 || $t < $a * 5) no('run'); return [$a * 100000 + $quick(90000), $a, 0, $t, min(18, $a)];
    case 'chapo': if ($a < 1 || $a > count(lists()['spec'])) no('run'); return [$a * 100000, $a, count(lists()['spec']), 0, 5];
  } no('run');
}
function place(string $g, int $span, int $score, int $at, string $org = ''): int { return 1 + num('SELECT COUNT(*) FROM scores s JOIN players p ON p.id = s.p AND ' . SHOWN . ' WHERE s.g = ? AND s.span = ? AND (s.score > ? OR (s.score = ? AND s.at < ?))' . ($org ? ' AND p.org = ?' : ''), $org ? [$g, $span, $score, $score, $at, $org] : [$g, $span, $score, $score, $at]); }
function crowd(string $g, int $span): int { return num('SELECT COUNT(*) FROM scores s JOIN players p ON p.id = s.p AND ' . SHOWN . ' WHERE s.g = ? AND s.span = ?', [$g, $span]); }
/** third of twelve. Somebody who is not shown themselves still counts themselves in */
function rank(string $g, int $span, array $r): array { $n = place($g, $span, (int) $r['score'], (int) $r['at']); return ['rank' => $n, 'of' => max($n, crowd($g, $span))]; }
function line(array $r): array { return face($r) + ['a' => (int) $r['a'], 'b' => (int) $r['b'], 't' => (int) $r['t']]; }
/** hand out fish: to the player, and to this week's pile */
function fish(int $p, int $n, int $night): void { if (!$n) return; q('UPDATE players SET fish = fish + ? WHERE id = ?', [$n, $p]); q('INSERT INTO scores (g, span, p, score, a, at) VALUES (\'fish\', ?, ?, ?, 0, ?) ON DUPLICATE KEY UPDATE score = score + VALUES(score), at = VALUES(at)', [week($night), $p, $n, time()]); }
function stamps(int $p, int $night): array { return array_values(array_unique(array_map(fn ($g) => STAMPS[$g], array_filter(q('SELECT g FROM scores WHERE p = ? AND span = ?', [$p, $night])->fetchAll(PDO::FETCH_COLUMN), fn ($g) => isset(STAMPS[$g]))))); }
/** where this player stands tonight, in every game */
function standing(array $m): array {
  $o = []; foreach (q('SELECT * FROM scores WHERE p = ? AND span IN (?, ?)', [$m['id'], night(), week(night())])->fetchAll() as $r) { $k = $r['span'] < WEEK ? 'n' : 'w'; $o[$r['g']][$k] = ['a' => (int) $r['a'], 'b' => (int) $r['b'], 't' => (int) $r['t']] + rank($r['g'], (int) $r['span'], $r) + ($r['g'] === 'fish' ? ['fish' => (int) $r['score']] : []); } return $o;
}
function gangsOf(int $p): array { return array_map(fn ($r) => ['code' => $r['code'], 'nick' => (int) $r['nick'], 'n' => (int) $r['n']], q('SELECT g.code, g.nick, (SELECT COUNT(*) FROM crew x WHERE x.gang = g.id) n FROM crew c JOIN gangs g ON g.id = c.gang WHERE c.p = ? ORDER BY c.at', [$p])->fetchAll()); }

/** the faculties' fish piles this week */
function piles(): array { $w = week(night()); return kept("orgs $w", 20, fn () => ['night' => night(), 'list' => array_map(fn ($r) => ['org' => $r['org'], 'fish' => (int) $r['f'], 'n' => (int) $r['n']], q('SELECT p.org, SUM(s.score) f, COUNT(*) n FROM scores s JOIN players p ON p.id = s.p AND ' . SHOWN . ' WHERE s.g = \'fish\' AND s.span = ? GROUP BY p.org ORDER BY f DESC, n LIMIT 80', [$w])->fetchAll())]); }

/* ---------- reading ---------- */
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
  if (isset($_GET['d'])) {
    $d = is_string($_GET['d']) && preg_match('/^([a-z]{2,6})\.(\d{1,5})\.(\w{7})$/D', $_GET['d'], $x) ? row('SELECT s.*, ' . FACE . ' FROM players p JOIN scores s ON s.p = p.id AND s.g = ? AND s.span = ? WHERE p.pub = ?', [$x[1], min((int) $x[2], WEEK - 1), $x[3]]) : null; if (!$d) no('gone', 404);
    out(['g' => $d['g'], 'night' => (int) $d['span'], 'who' => line($d), 'tape' => $d['tape'], 'back' => array_map('line', q('SELECT ' . FACE . ', r.a, r.b, r.t FROM replies r JOIN players p ON p.id = r.p AND ' . SHOWN . ' WHERE r.g = ? AND r.night = ? AND r.o = ? ORDER BY r.score DESC, r.at LIMIT 20', [$d['g'], $d['span'], $d['p']])->fetchAll())], 5);
  }
  if (isset($_GET['p'])) { $p = is_string($_GET['p']) && preg_match('/^\w{7}$/D', $_GET['p']) ? row('SELECT ' . FACE . ' FROM players p WHERE p.pub = ? AND ' . SHOWN, [$_GET['p']]) : null; $p ? out(['who' => face($p)], 30) : no('gone', 404); }
  $b = $_GET['b'] ?? ''; $s = ($_GET['s'] ?? 'n') === 'w' ? 'w' : 'n'; $o = org($_GET['o'] ?? ''); $now = night(); $span = $s === 'w' ? week($now) : $now;
  if ($b === 'orgs') out(piles(), 10);
  if ($b === 'cats') out(kept("cats $o", 60, fn () => ['list' => array_map(fn ($r) => ['spec' => $r['spec'], 'n' => (int) $r['n']], q('SELECT spec, COUNT(*) n FROM players p WHERE p.spec <> \'\' AND ' . SHOWN . ($o ? ' AND org = ?' : '') . ' GROUP BY spec ORDER BY n DESC', $o ? [$o] : [])->fetchAll())]), 20);
  /* people had at least three goes at it and mostly failed, although the cat managed */
  if ($b === 'ink') out(kept("ink $now", 20, fn () => ['night' => $now, 'list' => array_map(fn ($r) => face($r) + ['h' => (int) $r['id'], 'word' => $r['word'], 'ink' => $r['ink'], 'seen' => (int) $r['tries'], 'got' => (int) $r['got']], q('SELECT ' . FACE . ', h.id, h.word, h.ink, h.seen tries, h.got FROM hands h JOIN players p ON p.id = h.p AND ' . SHOWN . ' WHERE h.night > ? AND h.bad < 3 AND h.seen > 2 ORDER BY h.got / h.seen, h.seen DESC LIMIT 40', [max(0, $now - 7)])->fetchAll())]), 10);
  if ($b !== 'fish' && !in_array($b, GAMES, true)) no('board', 404); if ($b === 'fish') $span = week($now);
  out(kept("$b $span $o", isset($_GET['x']) ? 1 : 8, function () use ($b, $span, $o, $now) {   // x: somebody who just finished a run wants to see it there
    $L = q('SELECT s.p, s.score, ' . FACE . ', s.a, s.b, s.t FROM scores s JOIN players p ON p.id = s.p AND ' . SHOWN . ' WHERE s.g = ? AND s.span = ?' . ($o ? ' AND p.org = ?' : '') . ' ORDER BY s.score DESC, s.at LIMIT 50', $o ? [$b, $span, $o] : [$b, $span])->fetchAll(); $ink = [];
    if ($b === 'khian' && $L) { $in = implode(',', array_map(fn ($r) => (int) $r['p'], $L)); foreach (q("SELECT p, word, ink, seen, got FROM hands WHERE p IN ($in) AND night >= ? AND bad < 3 ORDER BY t", [$span < WEEK ? $span : ($span - WEEK) * 7 - 1])->fetchAll() as $h) $ink[$h['p']] ??= ['word' => $h['word'], 'ink' => $h['ink'], 'seen' => (int) $h['seen'], 'got' => (int) $h['got']]; }
    return ['night' => $now, 'n' => crowd($b, $span), 'list' => array_map(fn ($r) => line($r) + ($b === 'fish' ? ['week' => (int) $r['score']] : []) + ($ink[$r['p']] ?? []), $L)];
  }), isset($_GET['x']) ? 0 : 5);
}

/* ---------- writing ---------- */
if ($_SERVER['REQUEST_METHOD'] !== 'POST' || !str_starts_with($_SERVER['CONTENT_TYPE'] ?? '', 'application/json')) no('how', 405);
$raw = file_get_contents('php://input', false, null, 0, 16001); $in = strlen($raw) <= 16000 ? json_decode($raw, true, 8) : null; if (!is_array($in)) no('what'); $now = night(); $t = time();

switch ($in['a'] ?? '') {
  /* the menu: who am I, who else is up, who leads, and what happened while I was away */
  case 'hi': {
    $m = me(false); if ($m) carry(key_());
    $o = kept('live', 15, function () use ($now, $t) {
      $live = q('SELECT ' . FACE . ' FROM players p WHERE p.seen > ? AND ' . SHOWN . ' ORDER BY p.seen DESC LIMIT 24', [$t - 900])->fetchAll(); $tops = [];
      foreach (GAMES as $g) { $r = row('SELECT ' . FACE . ', s.a, s.b, s.t FROM scores s JOIN players p ON p.id = s.p AND ' . SHOWN . ' WHERE s.g = ? AND s.span = ? ORDER BY s.score DESC, s.at LIMIT 1', [$g, $now]); $tops[$g] = ['n' => crowd($g, $now), 'first' => $r ? line($r) : null]; }
      return ['on' => num('SELECT COUNT(*) FROM players p WHERE p.seen > ? AND ' . SHOWN, [$t - 900]), 'live' => array_map('face', $live), 'tops' => $tops];
    }); $o['night'] = $now; $o['now'] = $t; $o['me'] = null; $o['piles'] = array_slice(piles()['list'], 0, 3);
    if ($m) {
      $o['me'] = face($m) + ['streak' => $m['night'] >= $now - 1 ? (int) $m['streak'] : 0, 'pals' => (int) $m['pals']]; if ($m['name'] !== '' && $m['org'] !== '') $o['mine'] = standing($m); $o['stamps'] = stamps((int) $m['id'], $now); $o['gangs'] = gangsOf((int) $m['id']);
      $o['news'] = array_map(fn ($r) => line($r) + ['g' => $r['g'], 'night' => (int) $r['night'], 'won' => (int) $r['mine'] <=> (int) $r['theirs']], q('SELECT ' . FACE . ', r.a, r.b, r.t, r.g, r.night, s.score mine, r.score theirs FROM replies r JOIN scores s ON s.g = r.g AND s.span = r.night AND s.p = r.o JOIN players p ON p.id = r.p WHERE r.o = ? AND r.told = 0 ORDER BY r.at DESC LIMIT 5', [$m['id']])->fetchAll());
      if ($o['news']) q('UPDATE replies SET told = 1 WHERE o = ?', [$m['id']]); $h = row('SELECT SUM(seen) s, SUM(got) g FROM hands WHERE p = ? AND night > ?', [$m['id'], max(0, $now - 7)]); $o['read'] = [(int) ($h['s'] ?? 0), (int) ($h['g'] ?? 0)];
      $P = piles()['list']; $i = array_search($m['org'], array_column($P, 'org'), true); $o['org'] = $i === false || $m['org'] === '' ? null : ['rank' => $i + 1, 'of' => count($P), 'fish' => $P[$i]['fish'], 'n' => $P[$i]['n']];
    } out($o);
  }
  case 'join': {
    if ($m = me(false)) out(['me' => face($m)]); limit('join', 1500); [$g, $y, $k, $nm, $bad] = card($in); $ref = is_string($in['ref'] ?? null) ? row('SELECT id FROM players WHERE pub = ?', [$in['ref']]) : null; $s = in_array($in['spec'] ?? '', lists()['spec'], true) ? $in['spec'] : '';
    for ($try = 0; ; $try++) try { $pub = code(7); q('INSERT INTO players (pub, nick, tail, name, org, yr, look, spec, ref, born, seen) VALUES (?, 0, 0, ?, ?, ?, ?, ?, ?, ?, ?)', [$pub, $nm, $g, $y, $k, $s, $ref['id'] ?? null, $t, $t]); break; } catch (PDOException $e) { if ($e->getCode() !== '23000' || $try > 4) throw $e; }
    $id = (int) db()->lastInsertId(); $tok = phone($id); out(['key' => $tok, 'me' => face(row('SELECT * FROM players WHERE id = ?', [$id]))] + ($bad ? ['bad' => 'name'] : []));
  }
  case 'save': { $m = me(); limit('save', 120, (int) $m['id']); [$g, $y, $k, $nm, $bad] = card($in); q('UPDATE players SET name = ?, org = ?, yr = ?, look = ? WHERE id = ?', [$nm, $g, $y, $k, $m['id']]); out(['me' => face(['name' => $nm, 'org' => $g, 'yr' => $y, 'look' => $k] + $m)] + ($bad ? ['bad' => 'name'] : [])); }

  /* a finished game. Yesterday's may still come in late, from a phone that was offline */
  case 'run': {
    $m = me(); $p = (int) $m['id']; limit('run', 200, $p); $g = $in['g'] ?? ''; $n = $in['night'] ?? 0; $tape = $in['tape'] ?? ''; if (!is_string($g) || !in_array($g, GAMES, true) || !is_int($n) || $n < $now - 1 || $n > night(120) || $n < 1 || !is_string($tape) || !preg_match('/^[\w-]{0,600}$/D', $tape)) no('run'); [$score, $a, $b, $time, $perk] = judge($g, $in);
    [$why, $got, $m] = tx(function () use ($p, $g, $n, $in, $tape, $score, $a, $b, $time, $perk, $now, $t): array {
    $why = []; $m = row('SELECT * FROM players WHERE id = ? FOR UPDATE', [$p]) ?? no('card', 401); $old = row('SELECT * FROM scores WHERE g = ? AND span = ? AND p = ?', [$g, $n, $p]); $w = week($n);
    if (!$old) {
      q('INSERT INTO scores (g, span, p, score, a, b, t, at, tape) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)', [$g, $n, $p, $score, $a, $b, $time, $t, $tape]); $why[] = ['run', 10]; if ($perk) $why[] = ['perk', $perk];
      q('INSERT INTO scores (g, span, p, score, a, b, t, at) VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE ' . (isset(NIGHTLY[$g]) ? 'score = score + VALUES(score), a = a + VALUES(a), b = b + VALUES(b), t = t + VALUES(t), at = VALUES(at)' : 'at = IF(VALUES(score) > score, VALUES(at), at), a = IF(VALUES(score) > score, VALUES(a), a), t = IF(VALUES(score) > score, VALUES(t), t), score = GREATEST(score, VALUES(score))'), [$g, $w, $p, $score, $a, $b, $time, $t]);
      $c = count(stamps($p, $n)); $twin = $g === 'hard' ? 'long' : ($g === 'long' ? 'hard' : ''); $first = !$twin || !num('SELECT COUNT(*) FROM scores WHERE g = ? AND span = ? AND p = ?', [$twin, $n, $p]); if ($first && $c === 3) $why[] = ['three', 10]; if ($first && $c === 6) $why[] = ['full', 30];
      if ($m['night'] < $n) { $k = $m['night'] == $n - 1 ? $m['streak'] + 1 : 1; q('UPDATE players SET night = ?, streak = ? WHERE id = ?', [$n, $k, $p]); if ($k > 1) $why[] = ['streak', min($k, 7)]; $m['streak'] = $k; }
      /* the first game of someone who came through a friend: both get something for it */
      if ($m['ref']) { q('UPDATE players SET ref = NULL WHERE id = ?', [$p]); if ($m['ref'] != $p) { $why[] = ['guest', 10]; q('UPDATE players SET pals = pals + 1 WHERE id = ?', [$m['ref']]); if (num('SELECT pals FROM players WHERE id = ?', [$m['ref']]) <= 50) fish((int) $m['ref'], 30, $now); } }
    } elseif (!isset(NIGHTLY[$g]) && $score > $old['score']) {
      $was = judge($g, ['n' => (int) $old['a'], 't' => max((int) $old['t'], (int) $old['a'] * 5)])[4]; if ($g !== 'chapo' && $perk > $was) $why[] = ['perk', $perk - $was]; q('UPDATE scores SET score = ?, a = ?, t = ?, at = ?, tape = ? WHERE g = ? AND span = ? AND p = ?', [$score, $a, $time, $t, $tape, $g, $n, $p]); q('UPDATE scores SET a = ?, t = ?, at = ?, score = ? WHERE g = ? AND span = ? AND p = ? AND score < ?', [$a, $time, $t, $score, $g, $w, $p, $score]);
    }
    if ($g === 'chapo' && in_array($in['spec'] ?? '', lists()['spec'], true)) q('UPDATE players SET spec = ? WHERE id = ?', [$in['spec'], $p]);
    /* strokes of the words the cat could read: at most five a night, and only pen strokes, in the alphabet of js/laimue.js */
    if ($g === 'khian' && is_array($in['hands'] ?? null)) { $have = num('SELECT COUNT(*) FROM hands WHERE p = ? AND night = ?', [$p, $n]); foreach (array_slice($in['hands'], 0, 5) as $h) { if ($have >= 5 || !is_array($h) || !preg_match('/^[\w-]{3}$/D', (string) ($h['w'] ?? '')) || !preg_match('/^[\w-]{8,1400}$/D', (string) ($h['i'] ?? '')) || !is_int($h['t'] ?? null) || $h['t'] < 2 || $h['t'] > 80) continue; $have += q('INSERT IGNORE INTO hands (p, night, word, ink, t, at) VALUES (?, ?, ?, ?, ?, ?)', [$p, $n, $h['w'], $h['i'], $h['t'], $t])->rowCount(); } }
    $got = array_sum(array_column($why, 1)); fish($p, $got, $n); return [$why, $got, $m];
    });
    $r = row('SELECT * FROM scores WHERE g = ? AND span = ? AND p = ?', [$g, $n, $p]); $s = (int) $r['score']; $near = fn (string $c, string $o) => ($x = row('SELECT ' . FACE . ", s.a, s.b, s.t FROM scores s JOIN players p ON p.id = s.p AND " . SHOWN . " WHERE s.g = ? AND s.span = ? AND s.p <> ? AND (s.score $c ? OR (s.score = ? AND s.at $o ?)) ORDER BY s.score " . ($c === '>' ? 'ASC, s.at DESC' : 'DESC, s.at') . ' LIMIT 1', [$g, $n, $p, $s, $s, $r['at']])) ? line($x) : null;
    out(['fish' => ['got' => $got, 'why' => $why, 'all' => num('SELECT fish FROM players WHERE id = ?', [$p])], 'g' => $g, 'a' => (int) $r['a'], 'b' => (int) $r['b'], 't' => (int) $r['t'], 'up' => $near('>', '<'), 'down' => $near('<', '>'), 'streak' => (int) $m['streak'], 'stamps' => stamps($p, $n)] + rank($g, $n, $r));
  }

  /* other people's handwriting to read, the least read first */
  case 'deal': { $m = me(false); $p = (int) ($m['id'] ?? 0); $L = q('SELECT ' . FACE . ', h.id, h.word, h.ink, h.seen tries, h.got FROM hands h JOIN players p ON p.id = h.p AND ' . SHOWN . ' WHERE h.night > ? AND h.bad < 3 AND h.p <> ? AND NOT EXISTS (SELECT 1 FROM guesses x WHERE x.h = h.id AND x.p = ?) ORDER BY h.seen, h.id DESC LIMIT 40', [max(0, $now - 7), $p, $p])->fetchAll(); shuffle($L); out(['list' => array_map(fn ($r) => face($r) + ['h' => (int) $r['id'], 'word' => $r['word'], 'ink' => $r['ink'], 'seen' => (int) $r['tries'], 'got' => (int) $r['got']], array_slice($L, 0, 5))]); }
  case 'guess': {
    $m = me(); $p = (int) $m['id']; limit('guess', 300, $p); $h = is_int($in['h'] ?? null) ? row('SELECT * FROM hands WHERE id = ?', [$in['h']]) : null; if (!$h || $h['p'] == $p) no('gone', 404); $ok = ($in['w'] ?? '') === $h['word'] ? 1 : 0; $got = 0;
    if (q('INSERT IGNORE INTO guesses (h, p, ok, night) VALUES (?, ?, ?, ?)', [$h['id'], $p, $ok, $now])->rowCount()) { q('UPDATE hands SET seen = seen + 1, got = got + ? WHERE id = ?', [$ok, $h['id']]); if ($ok && num('SELECT COUNT(*) FROM guesses WHERE p = ? AND night = ? AND ok = 1', [$p, $now]) <= 10) { fish($p, 1, $now); $got = 1; } }
    out(['ok' => $ok, 'seen' => (int) num('SELECT seen FROM hands WHERE id = ?', [$h['id']]), 'got' => (int) num('SELECT got FROM hands WHERE id = ?', [$h['id']]), 'fish' => $got]);
  }
  /* a handwriting (h) or a name (p) that has no place on a board. Three players are enough. A name that went that way is gone, and its card is on no board
     until there is a new one. The reports stay, so the next one that somebody new has to report goes at once */
  case 'flag': { $m = me(); limit('flag', 40, (int) $m['id']); $o = is_string($in['p'] ?? null) ? (int) num("SELECT id FROM players WHERE pub = ? AND name <> ''", [$in['p']]) : 0;
    if ($o && $o !== (int) $m['id'] && q('INSERT IGNORE INTO tells (o, p) VALUES (?, ?)', [$o, $m['id']])->rowCount() && num('SELECT COUNT(*) FROM tells WHERE o = ?', [$o]) >= 3) q("UPDATE players SET name = '' WHERE id = ?", [$o]);
    if (is_int($in['h'] ?? null) && num('SELECT COUNT(*) FROM hands WHERE id = ?', [$in['h']]) && q('INSERT IGNORE INTO flags (h, p) VALUES (?, ?)', [$in['h'], $m['id']])->rowCount()) q('UPDATE hands SET bad = LEAST(bad + 1, 250) WHERE id = ?', [$in['h']]); out(['ok' => 1]); }

  /* the answer to a challenge: what a friend's run of that night has to beat is their own row on the board. The first answer counts, whenever it comes */
  case 'reply': {
    $m = me(); $p = (int) $m['id']; limit('reply', 100, $p); $g = $in['g'] ?? ''; $n = $in['night'] ?? 0; $x = is_string($g) && is_int($n) && $n > 0 && $n <= $now && is_string($in['to'] ?? null) ? row('SELECT s.* FROM players p JOIN scores s ON s.p = p.id AND s.g = ? AND s.span = ? WHERE p.pub = ?', [$g, $n, $in['to']]) : null;
    if (!$x || $g === 'chapo' || !isset(STAMPS[$g])) no('gone', 404); $o = (int) $x['p']; if ($o === $p) no('self'); [$score, $a, $b, $time] = judge($g, $in); $key = [$g, $n, $o, $p];
    $got = tx(function () use ($o, $p, $key, $score, $a, $b, $time, $t, $now): int { $got = 0; q('SELECT id FROM players WHERE id IN (?, ?) ORDER BY id FOR UPDATE', [$o, $p])->fetchAll();
    if (q('INSERT IGNORE INTO replies (g, night, o, p, score, a, b, t, at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)', [...$key, $score, $a, $b, $time, $t])->rowCount()) foreach ([[$p, 'p'], [$o, 'o']] as [$who, $side]) if (num("SELECT COUNT(*) FROM replies WHERE $side = ? AND at > ?", [$who, $t - 86400]) <= 10) { fish($who, 5, $now); if ($who === $p) $got = 5; } return $got; });
    $r = row('SELECT * FROM replies WHERE g = ? AND night = ? AND o = ? AND p = ?', $key); out(['won' => (int) $r['score'] <=> (int) $x['score'], 'a' => (int) $r['a'], 'b' => (int) $r['b'], 't' => (int) $r['t'], 'fish' => $got]);
  }

  case 'gang': {
    $do = $in['do'] ?? 'see'; $c = is_string($in['code'] ?? null) ? $in['code'] : ''; $G = $c !== '' ? row('SELECT * FROM gangs WHERE code = ?', [$c]) : null;
    if ($do === 'new') { $m = me(); limit('gang', 10, (int) $m['id']); $n = $in['nick'] ?? -1; if (!is_int($n) || $n < 0 || $n >= lists()['gang']) no('gang'); if (num('SELECT COUNT(*) FROM crew WHERE p = ?', [$m['id']]) >= 5) no('many'); $c = code(5); q('INSERT INTO gangs (code, nick, p, at) VALUES (?, ?, ?, ?)', [$c, $n, $m['id'], $t]); $G = row('SELECT * FROM gangs WHERE code = ?', [$c]); q('INSERT INTO crew (gang, p, at) VALUES (?, ?, ?)', [$G['id'], $m['id'], $t]); }
    if (!$G) no('gone', 404);
    if ($do === 'join') { $m = me(); if (num('SELECT COUNT(*) FROM crew WHERE p = ? AND gang <> ?', [$m['id'], $G['id']]) >= 5) no('many'); if (num('SELECT COUNT(*) FROM crew WHERE gang = ?', [$G['id']]) >= 80) no('full'); q('INSERT IGNORE INTO crew (gang, p, at) VALUES (?, ?, ?)', [$G['id'], $m['id'], $t]); }
    if ($do === 'leave') { $m = me(); q('DELETE FROM crew WHERE gang = ? AND p = ?', [$G['id'], $m['id']]); if (!num('SELECT COUNT(*) FROM crew WHERE gang = ?', [$G['id']])) q('DELETE FROM gangs WHERE id = ?', [$G['id']]); out(['gangs' => gangsOf((int) $m['id'])]); }
    $L = q('SELECT p.id pid, p.seen, ' . FACE . ' FROM crew c JOIN players p ON p.id = c.p WHERE c.gang = ? ORDER BY c.at', [$G['id']])->fetchAll(); $S = []; foreach (q('SELECT s.* FROM crew c JOIN scores s ON s.p = c.p AND s.span IN (?, ?) WHERE c.gang = ?', [$now, week($now), $G['id']])->fetchAll() as $r) $S[$r['p']][$r['span'] < WEEK ? 'n' : 'w'][$r['g']] = [(int) $r['score'], (int) $r['a'], (int) $r['b'], (int) $r['t']]; $m = me(false);
    out(['code' => $G['code'], 'nick' => (int) $G['nick'], 'night' => $now, 'in' => $m ? num('SELECT COUNT(*) FROM crew WHERE gang = ? AND p = ?', [$G['id'], $m['id']]) : 0, 'gangs' => $m ? gangsOf((int) $m['id']) : [], 'list' => array_map(fn ($r) => face($r) + ['on' => $r['seen'] > $t - 900, 'n' => $S[$r['pid']]['n'] ?? (object) [], 'w' => $S[$r['pid']]['w'] ?? (object) []], $L)]);
  }

  /* the same card on another phone: a link that works once, for half an hour */
  case 'move': { $m = me(); limit('move', 20, (int) $m['id']); q('DELETE FROM moves WHERE p = ? OR till < ?', [$m['id'], $t]); $c = code(12); q('INSERT INTO moves (code, p, till) VALUES (?, ?, ?)', [$c, $m['id'], $t + 1800]); out(['code' => $c]); }
  case 'take': { limit('take', 300); $x = is_string($in['code'] ?? null) ? row('SELECT * FROM moves WHERE code = ? AND till > ?', [$in['code'], $t]) : null; if (!$x) no('gone', 404); q('DELETE FROM moves WHERE code = ?', [$x['code']]); $k = q('SELECT tok FROM phones WHERE p = ? ORDER BY at DESC LIMIT 100 OFFSET 5', [$x['p']])->fetchAll(PDO::FETCH_COLUMN); foreach ($k as $old) q('DELETE FROM phones WHERE tok = ?', [$old]); $tok = phone((int) $x['p']); out(['key' => $tok, 'me' => face(row('SELECT * FROM players WHERE id = ?', [$x['p']]))]); }
  /* everything about this player, gone */
  case 'bye': {
    $m = me(); $p = $m['id']; tx(function () use ($p) { q('DELETE x FROM guesses x JOIN hands h ON h.id = x.h WHERE h.p = ?', [$p]); q('DELETE x FROM flags x JOIN hands h ON h.id = x.h WHERE h.p = ?', [$p]); q('DELETE FROM replies WHERE o = ?', [$p]); q('DELETE FROM tells WHERE o = ?', [$p]);
    foreach (['hands', 'guesses', 'flags', 'tells', 'replies', 'crew', 'moves', 'scores', 'phones'] as $T) q("DELETE FROM $T WHERE p = ?", [$p]); q('DELETE g FROM gangs g LEFT JOIN crew c ON c.gang = g.id WHERE c.gang IS NULL'); q('UPDATE players SET ref = NULL WHERE ref = ?', [$p]); q('DELETE FROM players WHERE id = ?', [$p]); }); setcookie('wm', '', ['expires' => 1, 'path' => '/']); out(['ok' => 1]);
  }
} no('what');
