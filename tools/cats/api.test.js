/* Plays a few nights against the server of the boards and checks the answers. Needs a database of its own, never the real one:
     mariadb wm < server/wenmaew/schema.sql
     WENMAEW_CONFIG=/path/to/config.php PHP_CLI_SERVER_WORKERS=4 php -S 127.0.0.1:8123 -t public/arcade
     node tools/cats/api.test.js                       (server/wenmaew/README.md says what goes into config.php) */
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '../../public/arcade'), API = process.env.API || 'http://127.0.0.1:8123/api/';
if (!/127\.0\.0\.1|localhost/.test(API)) { console.error('only against a test server'); process.exit(1); }
let bad = 0, n = 0; const is = (what, got, want) => { n++; const a = JSON.stringify(got), b = JSON.stringify(want); if (a !== b) { bad++; console.log(`  no: ${what}\n      got  ${a}\n      want ${b}`); } }, ok = (what, v) => is(what, !!v, true);
const post = async (body, key, raw) => { const r = await fetch(API, { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, key ? { 'X-Wen': key } : {}), body: raw ?? JSON.stringify(body) }), j = await r.json().catch(() => null); return Object.assign({ code: r.status, set: r.headers.get('set-cookie') || '' }, j); };
const get = async q => { const r = await fetch(API + q), j = await r.json().catch(() => null); return Object.assign({ code: r.status, cc: r.headers.get('cache-control') }, j); };
const wait = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  /* the lists on both sides are the same */
  global.window = { WM: { COATS: { orange: 1 }, STREET: ['orange'], cat: o => o } }; require(path.join(ROOT, 'data/crew.js')); const W = window.WM, php = fs.readFileSync(path.join(ROOT, 'api/lists.php'), 'utf8'), num = k => +php.match(new RegExp(`'${k}' => (\\d+)`))[1], set = k => php.match(new RegExp(`'${k}' => explode\\(' ', '([^']*)'`))[1].split(' ');
  is('names', [num('nick'), num('tail'), num('gang')], [W.NICKS.length, W.TAILS.length, W.GANGS.length]); is('med schools', set('med'), W.MEDS.map(q => q[0])); is('universities', set('uni'), W.UNIS.map(q => q[0])); is('faculties', set('fac'), W.FACS.map(q => q[0])); is('folk', set('folk'), W.FOLK.map(q => q[0]));
  const specs = [...fs.readFileSync(path.join(ROOT, 'data/specialties.js'), 'utf8').matchAll(/^\s{2}(\w+): \{ th:/gm)].map(m => m[1]); if (specs.length) is('specialties', set('spec').sort(), specs.sort());

  /* joining */
  const now = (await post({ a: 'hi' })).night, card = (o = {}) => Object.assign({ a: 'join', nick: 3, tail: 5, org: 'med.si', yr: 4, look: 'orange.cap.glasses.green.coffee.a.0' }, o); ok('the night is a number', now > 0);
  is('no card, no run', (await post({ a: 'run', g: 'yon', night: now, n: 10, t: 400 })).no, 'card');
  const A = await post(card()), B = await post(card({ nick: 7, org: 'dent.cu', ref: A.me.id })), C = await post(card({ nick: 9, org: 'hs', yr: 5 })), D = await post(card({ nick: 11, org: 'med.si' }));
  ok('a key', /^[0-9a-f]{40}$/.test(A.key)); ok('an id for links', /^\w{7}$/.test(A.me.id)); ok('the cookie cannot be read by scripts', /HttpOnly/i.test(A.set) && /SameSite=Lax/i.test(A.set)); is('the card came back', [A.me.nick, A.me.tail, A.me.org, A.me.yr, A.me.look, A.me.fish], [3, 5, 'med.si', 4, 'orange.cap.glasses.green.coffee.a.0', 0]);
  is('joining twice is one player', (await post(card({ nick: 1 }), A.key)).me.id, A.me.id);
  is('an unknown faculty is left out', (await post(card({ org: 'med.xx' }))).me.org, ''); is('so is a wrong one', (await post(card({ org: "hs' or 1=1" }))).me.org, '');
  for (const [w, o] of [['a name that is not on the list', { nick: 9999 }], ['a typed name', { nick: 'หมอ' }], ['a negative one', { tail: -1 }], ['markup in the look', { look: '<b>.a.b.c.d.e.f' }], ['a long look', { look: 'orange.cap' }], ['a strange year', { yr: 99 }]]) is(w, (await post(card(o))).no, 'card');

  /* typed names: the phone and the office agree on every one, and what is turned down never reaches a board */
  const say = async (name, k = D) => { const r = await post(Object.assign(card({ nick: 11, name }), { a: 'save' }), k.key); return [r.me && r.me.name, r.bad || '']; };
  for (const t of ['หมอแก้มป่อง', '  แมว   Siriporn ', 'Pornchai', 'รัว ๆ', 'เเมวส้ม', 'น้ํา', 'หีบสมบัติ', 'กะหรี่ปั๊บ', 'ปี2569', 'Dr. Meow', 'เหี้ยมาก', 'ห ี ห ี', 'f u c k', 'ร.10', 'พระราชินี', '0812345678', 'cat.com', 'www.cat', '<b>x</b>', '😺', 'x'.repeat(25), 'ก่่่่ก', '...', ''])
    { const q = W.readName(t), r = await say(t); is('the name ' + JSON.stringify(t), r, [q.name, q.no ? 'name' : '']); }
  is('trimmed', (await say('  แมว   Siriporn '))[0], 'แมว Siriporn'); is('something that is no text', (await post(Object.assign(card({ name: { a: 1 } }), { a: 'save' }), D.key)).bad, 'name'); is('a name from the start', (await post(card({ name: 'หมอเหมียว' }))).me.name, 'หมอเหมียว');
  await say('ชื่อไม่ดีเลย'); const who = async () => (await get('?p=' + D.me.id)).who.name, tell = (k, p = D.me.id) => post({ a: 'flag', p }, k.key); for (const k of [D, D, A, A, B]) await tell(k); is('two reports, and my own, do not take it down', await who(), 'ชื่อไม่ดีเลย'); await tell(C); is('three do', await who(), '');
  await say('ชื่อใหม่'); await tell(A); is('the same people cannot do it again', await who(), 'ชื่อใหม่'); const X = await post(card({ nick: 21 })); await tell(X); is('somebody new can', await who(), ''); is('a report needs a card', (await post({ a: 'flag', p: D.me.id })).no, 'card'); is('nobody of that name', (await tell(A, 'nobody0')).ok, 1); await say('');

  /* a night of โยนเคส: the first result counts */
  const r1 = await post({ a: 'run', g: 'yon', night: now, n: 11, t: 420, tape: 'a1b2c3' }, A.key); is('first of the night', [r1.rank, r1.a, r1.b, r1.t, r1.streak], [1, 11, 12, 420, 1]); is('10 for playing, 11 for the cases', r1.fish.got, 21); is('why', r1.fish.why, [['run', 10], ['perk', 11]]);
  const r2 = await post({ a: 'run', g: 'yon', night: now, n: 12, t: 300 }, A.key); is('a second try changes nothing', [r2.a, r2.t, r2.fish.got], [11, 420, 0]);
  const r3 = await post({ a: 'run', g: 'yon', night: now, n: 11, t: 400 }, B.key); is('faster is better', [r3.rank, r3.of], [1, 2]); is('a guest gets 10 more', r3.fish.got, 31); is('who is behind', r3.down && r3.down.id, A.me.id); is('nobody in front', r3.up, null);
  const h1 = await post({ a: 'hi' }, A.key); is('and whoever brought them 30', h1.me.fish, 51); is('one friend', h1.me.pals, 1); is('second now', [h1.mine.yon.n.rank, h1.mine.yon.n.of], [2, 2]); is('one stamp', h1.stamps, ['yon']);
  for (const [w, o] of [['13 of 12', { n: 13, t: 400 }], ['12 in one second', { n: 12, t: 10 }], ['tomorrow', { night: now + 1, n: 5, t: 400 }], ['long ago', { night: now - 2, n: 5, t: 400 }], ['half a point', { n: 5.5, t: 400 }], ['text', { n: '5', t: 400 }], ['a game that is not there', { g: 'fish', n: 5, t: 400 }], ['minus', { n: -1, t: 400 }], ['a tape with a tag in it', { n: 5, t: 400, tape: '<b>' }]]) is('refused: ' + w, (await post(Object.assign({ a: 'run', g: 'yon', night: now }, o), C.key)).no, 'run');

  /* the other games: the best run counts */
  const l1 = await post({ a: 'run', g: 'long', night: now, n: 20, t: 900 }, A.key), l2 = await post({ a: 'run', g: 'long', night: now, n: 12, t: 500 }, A.key), l3 = await post({ a: 'run', g: 'long', night: now, n: 33, t: 1500 }, A.key); is('best run', [l1.a, l2.a, l3.a], [20, 20, 33]); is('only the difference is paid', [l1.fish.got, l2.fish.got, l3.fish.got], [16, 0, 5]);
  const steps = []; for (const [g, o] of [['hard', { n: 20, t: 700 }], ['rd', { n: 85, t: 800 }], ['khian', { n: 5, t: 160 }], ['mini', { n: 14, t: 600 }], ['chapo', { n: 1, t: 0, spec: 'med' }]]) steps.push(await post(Object.assign({ a: 'run', g, night: now }, o), A.key)); is('stamps', steps.map(s => s.stamps.length), [2, 3, 4, 5, 6]);
  is('three games', steps[1].fish.why.find(w => w[0] === 'three'), ['three', 10]); is('all of them', steps[4].fish.why.find(w => w[0] === 'full'), ['full', 30]); is('hard after long is no second stamp', steps[0].fish.why.map(w => w[0]), ['run', 'perk']); is('the specialty is on the card', (await post({ a: 'hi' }, A.key)).me.spec, 'med');
  is('the same cat twice pays once', (await post({ a: 'run', g: 'chapo', night: now, n: 2, t: 0, spec: 'ent' }, A.key)).fish.got, 0);

  /* handwriting */
  const ink = 'aBc-_9'.repeat(12), hw = [{ w: 'aB1', i: ink, t: 31 }, { w: 'cD2', i: ink, t: 28 }, { w: '<x>', i: ink, t: 28 }, { w: 'eF3', i: '<svg onload=1>', t: 28 }, { w: 'eF3', i: 'x'.repeat(2000), t: 28 }];
  await post({ a: 'run', g: 'khian', night: now, n: 5, t: 150, hands: hw }, B.key); const d1 = await post({ a: 'deal' }, C.key), mine = d1.list.filter(q => q.id === B.me.id); is('two of five were ink', mine.length, 2); is('ink comes back as it was', mine[0].ink, ink); is('nobody reads their own', (await post({ a: 'deal' }, B.key)).list.filter(q => q.id === B.me.id).length, 0);
  const one = mine[0], g1 = await post({ a: 'guess', h: one.h, w: one.word }, C.key), g2 = await post({ a: 'guess', h: one.h, w: one.word }, C.key); is('read it', [g1.ok, g1.seen, g1.got, g1.fish], [1, 1, 1, 1]); is('once', [g2.seen, g2.fish], [1, 0]); is('not my own', (await post({ a: 'guess', h: one.h, w: one.word }, B.key)).no, 'gone');
  await post({ a: 'guess', h: one.h, w: 'zzz' }, A.key); await post({ a: 'guess', h: one.h, w: 'zzz' }, D.key); const E = await post(card({ nick: 20, org: 'cat', yr: 0 })); is('one of four', await post({ a: 'guess', h: one.h, w: 'zzz' }, E.key).then(r => [r.ok, r.seen, r.got]), [0, 4, 1]);
  for (const k of [A, A, C]) await post({ a: 'flag', h: mine[1].h }, k.key); is('two people are not enough to hide it', (await post({ a: 'deal' }, E.key)).list.some(q => q.h === mine[1].h), true); await post({ a: 'flag', h: mine[1].h }, D.key); is('three are', (await post({ a: 'deal' }, E.key)).list.some(q => q.h === mine[1].h), false);

  /* boards */
  await wait(200); const b1 = await get('?b=yon&s=n'), b2 = await get('?b=yon&s=w'), b3 = await get('?b=yon&s=n&o=med.si'), b4 = await get('?b=khian&s=n'), b6 = await get('?b=cats'), b7 = await get('?b=ink');
  let b5; for (let i = 0; i < 26; i++) { b5 = await get('?b=orgs'); if (b5.list.length > 1) break; await wait(1000); }   // kept for 20 seconds
  is('tonight', b1.list.slice(0, 2).map(q => q.id), [B.me.id, A.me.id]); ok('for a few seconds in the cache', /max-age=5/.test(b1.cc)); is('week', b2.list.length >= 2, true); is('one faculty', b3.list.map(q => q.org), ['med.si']); ok('handwriting beside the name', b4.list.find(q => q.id === B.me.id).ink === ink); ok('fish piles', b5.list[0].fish >= b5.list[1].fish && b5.list.some(q => q.org === 'dent.cu')); is('census', b6.list.find(q => q.spec === 'ent').n >= 1, true); is('the one people fail at', b7.list[0] && [b7.list[0].seen, b7.list[0].got], [4, 1]); is('nothing private goes out', Object.keys(b1.list[0]).sort(), ['a', 'b', 'fish', 'id', 'look', 'name', 'nick', 'org', 'spec', 't', 'tail', 'yr']); is('no such board', (await get('?b=players')).no, 'board');

  /* a challenge */
  const d = `yon.${now}.${A.me.id}`, xd = await get('?d=' + d); is('what a friend gets', [xd.g, xd.night, xd.who.id, xd.who.a, xd.tape], ['yon', now, A.me.id, 11, 'a1b2c3']); for (const q of ['yon.1.nobody0', 'yon.99999.' + A.me.id, "yon.1.' or 1", 'yon']) is('no such challenge: ' + q, (await get('?d=' + encodeURIComponent(q))).no, 'gone');
  const re = (o, key) => post(Object.assign({ a: 'reply', to: A.me.id, g: 'yon', night: now, n: 12, t: 380 }, o), key); is('not against myself', (await re({}, A.key)).no, 'self'); is('nobody there', (await re({ to: 'nobody0' }, C.key)).no, 'gone'); is('a game that person did not play', (await re({ g: 'rd', to: B.me.id }, C.key)).no, 'gone'); const y = await re({}, C.key); is('won', [y.won, y.fish], [1, 5]); is('once', (await re({ n: 2 }, C.key)).a, 12); const h2 = await post({ a: 'hi' }, A.key); is('the news', h2.news.map(q => [q.id, q.g, q.won]), [[C.me.id, 'yon', -1]]); is('told once', (await post({ a: 'hi' }, A.key)).news, []);

  /* a group */
  const G = await post({ a: 'gang', do: 'new', nick: 2 }, A.key), J = await post({ a: 'gang', do: 'join', code: G.code }, C.key); is('two in the group', J.list.map(q => q.id), [A.me.id, C.me.id]); is('with their scores', J.list[0].n.yon.slice(1), [11, 12, 420]); is('a stranger can look', (await post({ a: 'gang', code: G.code })).list.length, 2); is('no such group', (await post({ a: 'gang', do: 'join', code: 'xxxxx' }, C.key)).no, 'gone'); is('left', (await post({ a: 'gang', do: 'leave', code: G.code }, C.key)).gangs, []); is('a name off the list', (await post({ a: 'gang', do: 'new', nick: 999 }, A.key)).no, 'gang');

  /* who sent the link, the clock, and a board that is not from a moment ago */
  is('who is that', (await get('?p=' + B.me.id)).who.nick, 7); is('nobody', (await get('?p=aaaaaaa')).code, 404); is('nonsense', (await get('?p[]=1')).code, 404); ok('the office tells the time', Math.abs((await post({ a: 'hi' })).now - Date.now() / 1000) < 5);
  is('a board may be kept for a moment, a fresh one may not', [(await get('?b=yon')).cc, (await get('?b=yon&x=1')).cc], ['public, max-age=5', 'no-store']);
  is('a line break at the end is not part of a tape', (await post({ a: 'run', g: 'mini', night: now, n: 5, t: 400, tape: 'abc\n' }, C.key)).no, 'run'); is('nor of a look', (await post(card({ look: 'orange.cap.glasses.green.coffee.a.0\n' }))).no, 'card');

  /* another phone */
  const mv = await post({ a: 'move' }, A.key), t1 = await post({ a: 'take', code: mv.code }), t2 = await post({ a: 'take', code: mv.code }); is('the same card', t1.me.id, A.me.id); ok('its own key', t1.key !== A.key); is('works once', t2.no, 'gone'); is('both phones work', [(await post({ a: 'hi' }, A.key)).me.id, (await post({ a: 'hi' }, t1.key)).me.id], [A.me.id, A.me.id]);

  /* nonsense */
  is('not JSON', (await post(null, null, '{')).no, 'what'); is('too much', (await post(null, null, JSON.stringify({ a: 'hi', x: 'y'.repeat(20000) }))).no, 'what'); is('no action', (await post({ a: 'drop' })).no, 'what'); is('arrays', (await post({ a: ['hi'] })).no, 'what'); is('a form from another site', (await fetch(API, { method: 'POST', body: new URLSearchParams({ a: 'hi' }) }).then(r => r.status)), 405); is('a wrong key', (await post({ a: 'hi' }, 'f'.repeat(40))).me, null); is('get without a question', (await get('')).no, 'board'); is('arrays in the address', (await get('?b[]=yon')).no, 'board');

  /* many at once */
  const crowd = await Promise.all(Array.from({ length: 40 }, (_, i) => post(card({ nick: i, org: ['med.ra', 'med.cu', 'phar.mu'][i % 3] })))); is('40 joined together', new Set(crowd.map(q => q.me && q.me.id)).size, 40); const T0 = Date.now(), all = await Promise.all(crowd.flatMap((q, i) => [post({ a: 'run', g: 'yon', night: now, n: i % 13, t: 500 + i }, q.key), post({ a: 'run', g: 'yon', night: now, n: i % 13, t: 500 + i }, q.key), post({ a: 'run', g: 'mini', night: now, n: 5 + i, t: 900 }, q.key)])); is('all runs were taken', all.filter(r => r.code !== 200).length, 0); is('a run sent twice counts once', all.filter((r, i) => i % 3 < 2 && r.fish.got > 0).length, 40); console.log(`  120 runs at once: ${Date.now() - T0} ms`);

  /* gone */
  await post({ a: 'bye' }, A.key); is('deleted', (await post({ a: 'hi' }, A.key)).me, null); is('on every phone', (await post({ a: 'hi' }, t1.key)).me, null); is('and the challenge with it', (await get('?d=' + d)).no, 'gone');
  console.log(bad ? `${bad} of ${n} checks failed` : `all ${n} checks passed`); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
