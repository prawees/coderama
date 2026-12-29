/* The phone's side of a live room (room.php is the server, teach.html the teacher's page). Everybody in the class gets the same patient at the same moment.
   The phone asks the room every second or so what is going on: lobby -> play -> look -> show -> rank -> play ... -> end. Time is the server's, so a phone with
   a wrong clock starts and stops with the others. A phone that was closed or lost the net carries on where the class is. */
(() => {
const { K } = CR, G = CR.G, C = G.C, cl = G.cl, sv = CR.save, S = () => CR.A.sfx, INK = '#171a3a';
const R = CR.room = { on: false, r: '', p: '', t: '', n: '', me: null, s: null, v: 0, j: 0, d: 0, row: null, got: {}, bad: 0, jam: false, w: 1200, off: 0 };
let best = 1e9, timer = 0, view = '', since = 0, pads = '', wrong = 0, busy = false, hop = 0, want = 0, asking = 0, scroll = 0, most = 0, drag = null, round = 0, awake = null, asked = 0;
R.now = () => Date.now() + R.off;
const JAM = 'เน็ตนี้แน่น ลองใช้เน็ตมือถือ';   // the host has shut this network's address out for a while: too many people behind it asked at once

/* ---------- talking to the room ---------- */
const call = async (o, get) => {
  const t = Date.now(), ab = new AbortController(), stop = setTimeout(() => ab.abort(), 7000);
  try {
    const q = await (get ? fetch('/room.php?' + new URLSearchParams(o), { cache: 'no-store', signal: ab.signal }) : fetch('/room.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(o), signal: ab.signal })), tx = await q.text(), way = Date.now() - t; let a; try { a = JSON.parse(tx); } catch (_) { throw Object.assign(new Error('no answer'), { code: [403, 429, 503, 508].includes(q.status) ? 'jam' : 'net' }); }
    /* the answer with the shortest way tells the server's clock best */
    if (a.now && way <= best * 1.2) { best = Math.min(best, way); R.off = a.now + way / 2 - Date.now(); } if (a.err) throw Object.assign(new Error(a.err), { code: a.err }); return a;
  } finally { clearTimeout(stop); }
};
CR.roomCall = call;
const keep = () => sv.set('room', R.on ? { r: R.r, p: R.p, t: R.t, n: R.n, me: R.me, got: R.got, at: Date.now() } : null);
const tick = async () => {
  clearTimeout(timer); if (!R.on) return; let wait = R.w; const mine = R.r, h = want && R.s && R.s.ph === 'lobby' ? { h: 1, t: R.t } : {}; asking = Date.now(); want = 0;
  try { const a = await call(Object.assign({ a: 'poll', r: R.r, v: R.v, p: R.p }, h), 1); if (!R.on || mine !== R.r) return; if (R.bad > 2) wait = 200; R.bad = 0; R.jam = false; R.j = a.j; R.d = a.d; wait = R.w = a.w || 1200; if (a.s) { R.v = a.v; R.s = a.s; if (a.me) R.row = a.me; if ((a.s.out || []).includes(R.p)) { out('อาจารย์ขอให้เปลี่ยนชื่อ'); return; } follow(); } }
  catch (e) { if (e.code === 'room') return gone(); R.bad++; R.jam = e.code === 'jam'; wait = R.jam ? Math.min(20000, 3000 * 1.5 ** R.bad) : Math.min(4000, 700 * R.bad); }
  if (playing() && R.s && R.s.end - R.now() > 9000) wait = Math.max(wait * 2, 3000);   /* whoever is busy with the patient only has to hear about more time, or that it is over */ timer = setTimeout(tick, wait * (.85 + Math.random() * .3));
};
document.addEventListener('visibilitychange', () => { if (!document.hidden && R.on) { best *= 1.5; tick(); stay(); } }); addEventListener('online', () => { if (R.on) tick(); });
/** the screen stays on while the class is waiting */
const stay = async () => { try { if (navigator.wakeLock && (!awake || awake.released)) awake = await navigator.wakeLock.request('screen'); } catch (_) {} };
const gone = () => { R.on = false; keep(); go('gone'); }, out = why => { R.p = R.t = ''; R.v = 0; R.on = false; R.got = {}; keep(); go('door'); R.why = why; };
/** answers go out one after the other, so that a whole class does not knock in the same instant, and again until one arrives */
const hand = (k, x, late) => { const r = R.r; let n = 0; R.got[k] = Object.assign({ sent: 0 }, x); keep(); const send = async () => { if (!R.on || r !== R.r) return; try { await call({ a: 'send', r: R.r, p: R.p, t: R.t, k, x }); R.got[k].sent = 1; keep(); } catch (e) { if (['late', 'who', 'room', 'what'].includes(e.code) || ++n > 14) return; setTimeout(send, (500 + n * 400) * (e.code === 'jam' ? 6 : 1)); } }; setTimeout(send, late ? Math.random() * Math.max(1100, R.j * 15) : 0); };

/* ---------- which page the phone is on ---------- */
const go = v => { view = v; since = G.t; scroll = 0; if (G.name !== 'room') CR.go('room', { keep: 1 }, 'cut'); }, playing = () => G.name !== 'room' && G.scene && G.scene.stay;
const follow = () => {
  const s = R.s; if (!s || !R.on) return; const done = R.got[s.k], busy2 = playing();
  if (s.ph === 'play') { if (busy2 && round === s.k + 1) return; if (busy2) G.scene.halt(); go(done ? 'wait' : 'count'); return; }
  if (busy2) G.scene.halt(); if (view !== s.ph || G.name !== 'room') { go(s.ph); if (s.ph === 'show') S().stamp(); if (s.ph === 'rank') S().fan(); if (s.ph === 'end') { S().fan(); S().cheer && S().cheer(); if ((R.row || [9])[0] <= 3) G.burst(G.W / 2, G.H * .3, ['#ff7d8c', '#ffcf4a', '#fff', '#8ff0a8', '#7fe0ff'], 60, 240); } }
};
/** the patient of this round, for as long as the wall clock allows */
const play = () => {
  const s = R.s, k = s.k, own = { left: () => (R.s.end - R.now()) / 1000, get secs() { return R.s.secs; }, k, n: s.n }, home = () => { go('wait'); if (R.s && R.s.ph !== 'play') follow(); clearTimeout(timer); timer = setTimeout(tick, R.w * (.5 + Math.random() * .5)); }; round = k + 1; stay(); if (own.left() < 5) return go('wait');
  if (CR.DX[s.id]) CR.go('dx', { id: s.id, room: own, done: res => { hand(k, res.raw, own.left() <= .5); home(); } }, 'cut');
  else if (CR.CASE[s.id]) CR.go('run', { list: [s.id], mode: 'one', room: own, done: q => { hand(k, { S: q.log, u: Math.round(Math.min(own.secs, own.secs - own.left())), d: q.stars.some(v => v) ? 1 : 0 }, own.left() <= .5); home(); } }, 'cut'); else go('wait');
};
/** points for one of the short cases: every step that was right at the first try, and some for time. raw = {S: [[step, option]], u: seconds, d: finished} */
CR.quickScore = (c, raw, secs) => { const n = c.steps.length, steps = c.steps.map((st, i) => { const f = (raw.S || []).find(q => q[0] === i); return { pick: f ? f[1] : -1, ok: !!f && f[1] === 0 }; }), hit = steps.filter(q => q.ok).length, tx = Math.round(850 * hit / Math.max(1, n)), time = raw.d ? Math.round(150 * cl((secs - raw.u) / (secs * .75))) : 0; return { id: c.id, done: !!raw.d, pts: tx + time, tx, time, steps, used: raw.u, secs }; };
/** what an answer is worth, for either kind of patient. The teacher's page asks the same question, so both always say the same number */
CR.roomScore = (id, raw, secs) => CR.DX[id] ? CR.dxScore(CR.DX[id], CR.dxLog(raw.L || []), raw.u, secs) : CR.quickScore(CR.CASE[id], raw, secs);
/** the top of a short case in a room */
CR.roomClock = q => { const t = Math.max(0, Math.ceil(q.left())); if (q.n > 1) G.txt(`${q.k + 1}/${q.n}`, 6, 17, { b: true, c: '#9aa6d6' }); G.txt(CR.mmss(t), G.W / 2, 17, { al: 'c', b: true, c: t < 10 && G.beat % 1 < .5 ? '#ff6b7a' : '#fff' }); };

/* ---------- coming in ---------- */
const enter = async () => {
  if (busy) return; if (!R.n) return CR.askName((sv.get('me', null) || {}).n || '', n => { if (n) { R.n = n; enter(); } }); busy = true; stay();
  try { const a = await call({ a: 'join', r: R.r, n: R.n, me: CR.packMe(R.me).split('.')[1], p: R.p, t: R.t }); Object.assign(R, { on: true, p: a.p, t: a.t, n: a.n, s: a.s, v: a.s.v, why: '', bad: 0 }); keep(); S().stamp(); G.kick(4); view = ''; follow(); tick(); history.pushState(null, '', '#' + G.name); }   // so that a swipe from the edge stays in the class
  catch (e) { S().no(); R.why = { room: 'ไม่เจอห้องนี้แล้ว', full: 'ห้องเต็มแล้ว', over: 'ห้องนี้จบไปแล้ว' }[e.code] || (e.code === 'jam' ? JAM : 'เน็ตไม่ถึง ลองอีกที'); } busy = false;
};
const knock = async code => { if (busy) return; busy = true; try { await call({ a: 'poll', r: code, v: 0 }, 1); R.r = code; R.got = {}; R.row = null; go('door'); S().ok(3); } catch (e) { wrong = G.t; S().no(); R.why = e.code === 'room' ? 'ไม่เจอห้องนี้ ดูเลขอีกที' : e.code === 'jam' ? JAM : 'เน็ตไม่ถึง ลองอีกที'; pads = ''; } busy = false; };
const leave = () => { R.on = false; clearTimeout(timer); keep(); CR.A.loud(); view = ''; try { history.replaceState(null, '', location.pathname + location.hash); } catch (_) {} CR.go('title'); };

/* ---------- drawing ---------- */
const HOW = [['torch', 'แตะป้ายรอบตัวคนไข้ เพื่อตรวจ'], ['labs', 'ส่งตรวจไว้ก่อน ผลค่อยๆ ออก'], ['atr', 'รักษาถูกตามลำดับ ได้คะแนนมากสุด'], ['wait', 'เดาเร็ว ไม่ชนะคนที่ตรวจครบ']];
const look = () => CR.lookOf(R.me), big = (x, y, k, face, pose, up = 0) => { CR.shadow(x, y + 90 * k, 26 * k); CR.doll(G.g, look(), { face: Object.assign({ eyes: G.t % 3.4 < .12 ? 'shut' : 'happy', mouth: 'smile', blush: 1 }, face) }, Object.assign({ aL: [.3, .2], aR: [.3, .2], b: G.wave(4) }, pose), x, y - up, k); };
const bar = (t, home) => { const W = G.W; G.rect(0, 0, W, 25, INK); G.rect(0, 25, W, 1, K); if (home) G.ibtn('home', 'home', 5, 4, leave); G.txt(t, W / 2, 18, { al: 'c', b: true, c: C.gold }); G.muteBtn(W - 26, 4); };
/** one red line across the page, under the bar and over everything else */
const alarm = t => { G.rect(0, 26, G.W, 18, '#e8344e'); G.rect(0, 44, G.W, 1, K); G.txt(t, G.W / 2, 39, { al: 'c', b: true, c: '#fff', s: G.sm }); };
const foot = (h, fn) => { const y = G.H - h; G.rect(0, y, G.W, h + 9, INK); G.rect(0, y, G.W, 1, K); fn(y); };
const quick = (c, raw, secs, x, y, w) => { const y0 = y, r = raw && CR.quickScore(c, raw, secs); c.steps.forEach((st, i) => { const q = r && r.steps[i], T = G.wrap(st.ok[1], w - 14, true, G.sm); G.txt(String(i + 1), x + 4, y + 10, { al: 'c', b: true, c: q ? q.ok ? '#8ff0a8' : '#ff8a96' : '#fff' }); G.lines(T, x + 14, y + 9, 12, { b: true, s: G.sm, c: '#fff' }); y += T.length * 12 + 2; if (q && q.pick > 0) { const n = st.no[q.pick - 1], L = G.wrap(`เลือก ${n[1]}: ${n[2]}`, w - 14, false, G.sm); G.lines(L, x + 14, y + 8, 12, { s: G.sm, c: '#ffb0b8' }); y += L.length * 12 + 2; } }); y += 14; G.txt('จำไว้', x, y, { b: true, c: C.gold }); y += 4; const L = G.wrap(c.tip, w, true, G.sm); G.lines(L, x, y + 9, 12, { b: true, s: G.sm, c: '#fff' }); y += L.length * 12 + 6; const F = G.wrap('อ้างอิง: ' + c.ref, w, false, G.sm); G.lines(F, x, y + 9, 12, { s: G.sm, c: '#7f8ad0' }); return y + F.length * 12 + 8 - y0; };
const V = {
  code() {
    const W = G.W, H = G.H, bad = cl(1 - (G.t - wrong) / .4), dx = bad > 0 ? Math.sin(G.t * 60) * 4 * bad : 0; G.rect(0, 0, W, H, '#232c63'); bar('เข้าห้องเรียน', 1); G.txt('เลขห้องบนจอของอาจารย์', W / 2, 48, { al: 'c', b: true, c: '#fff' }); for (let i = 0; i < 4; i++) { const x = W / 2 - 74 + i * 38 + dx; G.box(x, 58, 34, 42, pads[i] ? '#fff8ea' : '#3a4a86', { hi: pads[i] ? '#fff' : '#6477bd', lo: pads[i] ? '#dccba6' : '#232d57' }); if (pads[i]) G.txt(pads[i], x + 17, 89, { al: 'c', b: true, s: 2, c: K }); else if (i === pads.length && G.beat % 1 < .5) G.rect(x + 11, 88, 12, 2, '#fff'); }
    G.txt(R.why || '', W / 2, 114, { al: 'c', b: true, s: G.sm, c: '#ff9aa6' }); const y0 = 122, bw = (W - 28) / 3, bh = Math.min(44, (H - y0 - 16) / 4 - 7); ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'x'].forEach((n, i) => { if (!n) return; const x = 8 + (i % 3) * (bw + 6), y = y0 + Math.floor(i / 3) * (bh + 7); G.btn('n' + n, x, y, bw, bh, n === 'x' ? 'ลบ' : n, () => { R.why = ''; if (n === 'x') pads = pads.slice(0, -1); else if (pads.length < 4) { pads += n; if (pads.length === 4) knock(pads); } }, { skin: n === 'x' ? 'dark' : 'white', s: n === 'x' ? 1 : 1.67 }); });
  },
  door() {
    const W = G.W, H = G.H, by = H - 122, hz = Math.round(H * .4), k = Math.min(1.3, (by - 84) / 118), y = by - 96 * k - 6; CR.front(hz); big(W / 2, y, k, { mouth: 'laugh' }, { aR: [2.3 + Math.sin(G.beat * Math.PI) * .2, .6] }, Math.sin(hop * 3.14) * 9); bar('ห้อง ' + R.r, 1); if (R.why) alarm(R.why); else CR.tag('นี่คุณ', W / 2, 31, { al: 'c', bg: '#fff' });
    foot(122, y2 => { G.btn('name', 8, y2 + 8, W - 16, 28, R.n || 'แตะใส่ชื่อเล่น', () => CR.askName(R.n, n => { if (n) R.n = n; }), { skin: 'white', b: !!R.n }); G.btn('dice', 8, y2 + 45, 62, 28, 'สุ่มหน้า', () => { R.me = Object.assign(CR.anyMe(), { n: R.n }); hop = 1; S().pop(); }, { skin: 'gold', b: false }); G.btn('in', 76, y2 + 45, W - 84, 28, busy ? 'กำลังเข้า' : 'เข้าห้อง', enter, { main: true, pulse: true, skin: 'red' }); G.lines(['อาจารย์เห็นแค่ชื่อเล่นนี้กับคะแนน', 'ห้องถูกลบเองใน 24 ชั่วโมง'], W / 2, y2 + 92, 13, { al: 'c', s: G.sm, c: '#aab4e8' }); });
  },
  lobby() {
    const W = G.W, H = G.H, by = H - 96, hz = Math.round(H * .42), k = Math.min(1.25, (by - 96) / 118), y = by - 96 * k - 6, i = Math.floor(G.t / 3.6) % HOW.length, q = HOW[i], a = G.t % 3.6; CR.front(hz); big(W / 2, y, k, { mouth: hop > .1 ? 'laugh' : 'smile' }, hop > .1 ? { aL: [2.4, .5], aR: [2.4, .5] } : {}, Math.sin(Math.min(1, 1 - hop) * Math.PI) * (hop > 0 ? 26 : 0)); bar('ห้อง ' + R.r, 1); CR.plate(R.n, W / 2, 34, { bg: '#fff', hi: '#fff', lo: '#c3cde2', s: G.tw(R.n, true) > W - 40 ? G.sm : 1 }); G.txt('แตะให้กระโดดบนจอใหญ่', W / 2, 68, { al: 'c', b: true, c: '#fff', o: K, s: G.sm });
    foot(96, y2 => { G.txt(R.j > 1 ? `มาแล้ว ${R.j} คน รออาจารย์กดเริ่ม` : 'รออาจารย์กดเริ่ม', W / 2, y2 + 20, { al: 'c', b: true, c: C.gold }); const e = G.ease.out(cl(a / .25)); G.box(8, y2 + 30, W - 16, 38, '#232c63', { hi: '#5468c4', lo: '#151b42' }); G.shift((1 - e) * 30, 0, () => { const L = G.wrap(q[1], W - 66, true); G.lines(L, 46, y2 + (L.length > 1 ? 45 : 53), 15, { b: true, c: '#fff', s: L.length > 2 ? G.sm : 1 }); G.img(CR.tool(q[0]), 11, y2 + 33); }); for (let j = 0; j < HOW.length; j++) G.rect(W / 2 - 14 + j * 8, y2 + 76, 5, 3, j === i ? C.gold : '#3a4680'); });
  },
  count() {
    const s = R.s, W = G.W, H = G.H, t = Math.max(.01, (s.t0 - R.now()) / 1000), n = Math.ceil(t), c = CR.DX[s.id] || CR.CASE[s.id] || {}, q = t % 1, y = H * .34; G.rect(0, 0, W, H, '#171a3a'); G.rect(0, y - 40, W, 80, K); G.rect(0, y - 37, W, 74, '#e8344e'); G.rect(0, y - 37, W, 3, '#ff8a96'); G.rect(0, y + 32, W, 5, '#a51f3c'); const cc = c.cc || c.tag || ''; G.txt(`คนไข้คนที่ ${s.k + 1}`, W / 2, y - 18, { al: 'c', b: true, c: '#ffd6dc' }); G.txt(cc, W / 2, y + 14, { al: 'c', b: true, s: G.snug(cc, true, W - 26, 2.33), c: '#fff', o: K }); if (n <= 3) { if (asked !== n + s.k * 10) { asked = n + s.k * 10; S().beep(.09, 880); G.buzz(15); } G.txt(String(n), W / 2, H * .72, { al: 'c', b: true, s: 4 + q * 1.2, c: C.gold, o: K, sh: K }); } else G.txt('พร้อมนะ', W / 2, H * .68, { al: 'c', b: true, s: 2, c: '#fff', o: K }); bar(`ห้อง ${R.r}`);
  },
  wait() {
    const W = G.W, H = G.H, by = H - 92, hz = Math.round(H * .42), k = Math.min(1.2, (by - 80) / 118), y = by - 96 * k - 6, s = R.s, left = Math.max(0, Math.ceil((s.end - R.now()) / 1000)), g = R.got[s.k]; CR.front(hz); big(W / 2, y, k, { eyes: 'happy' }, { aL: [.3, .2], aR: [1.5, -1.6 + Math.sin(G.t * 1.6) * .15] }); G.img(CR.cup(), W / 2 + 13 * k, y + 10 * k); bar('ห้อง ' + R.r); foot(92, y2 => { const n = Math.max(R.j, 1), d = Math.min(n, Math.max(R.d, g && g.sent ? 1 : 0)); G.txt(g && !g.sent ? 'กำลังส่ง' : 'ส่งแล้ว รอเพื่อนๆ', W / 2, y2 + 22, { al: 'c', b: true, s: 1.33, c: '#8ff0a8' }); G.rect(16, y2 + 34, W - 32, 8, '#0d1030'); G.bar(16, y2 + 34, W - 32, 8, d / n, '#4cc86a'); G.txt(`เสร็จแล้ว ${d} จาก ${n} คน`, W / 2, y2 + 58, { al: 'c', c: '#fff' }); G.txt(left ? `เหลือ ${CR.mmss(left)}` : 'หมดเวลาแล้ว', W / 2, y2 + 76, { al: 'c', c: '#aab4e8', s: G.sm }); });
  },
  look() { const W = G.W, H = G.H, by = H - 70, hz = Math.round(H * .42), k = Math.min(1.25, (by - 90) / 118), y = by - 96 * k - 6; CR.front(hz); big(W / 2, y, k, { eyes: 'wide', mouth: 'o', brow: 'up' }, { aL: [2.5, .2], aR: [2.5, .2], hy: -1 }); const u = G.wave(1) * 4; for (const x of [W * .2, W * .8]) { for (let i = 0; i < 9; i++) G.rect(x - i, 60 - u + i, i * 2 + 1, 1, C.gold); G.rect(x - 3, 69 - u, 7, 12, C.gold); } bar('ห้อง ' + R.r); foot(70, y2 => { G.txt('ดูจอใหญ่', W / 2, y2 + 30, { al: 'c', b: true, s: 2, c: C.gold }); G.txt('อาจารย์กำลังเฉลย', W / 2, y2 + 52, { al: 'c', c: '#fff' }); }); },
  show() {
    const s = R.s, W = G.W, H = G.H, c = CR.DX[s.id], q = CR.CASE[s.id], raw = R.got[s.k], res = raw && CR.roomScore(s.id, raw, s.secs); G.rect(0, 0, W, H, '#1b2150'); if (!c && !q) return bar('ห้อง ' + R.r); const h = c ? CR.dxBand(c, 25) : (() => { const t = q.dx || q.tag || q.name; G.rect(0, 25, W, 34, '#e8344e'); G.rect(0, 25, W, 2, '#ff8a96'); G.rect(0, 56, W, 3, '#a51f3c'); G.txt(t, W / 2, 46, { al: 'c', b: true, c: '#fff', o: K, s: G.snug(t, true, W - 20, 1.33) }); return 34; })(), y1 = 30 + h; let y = y1;
    if (res) { const n = Math.round(res.pts * G.ease.out(cl((G.t - since) / .7))); G.txt(String(n), 8, y + 21, { b: true, s: 1.67, c: C.gold, o: K }); G.txt('คะแนน', 9, y + 35, { s: G.sm, c: '#c3cde2' }); const bx = Math.max(66, Math.ceil(G.tw(String(res.pts), true, 1.67)) + 17); if (c) CR.dxBars(res, bx, y + 2, W - bx - 8); else { [['ถูกครั้งแรก', res.tx, 850, '#4cc86a'], ['เวลา', res.time, 150, '#ffcf4a']].forEach(([a, v, m, col], i) => { const Y = y + 4 + i * 15; G.txt(a, bx + 2, Y + 8, { s: G.sm, c: '#c3cde2' }); G.rect(bx + 48, Y + 2, W - bx - 84, 6, '#0d1030'); G.bar(bx + 48, Y + 2, W - bx - 84, 6, cl(v / m), col); G.txt(String(v), W - 8, Y + 9, { al: 'r', b: true, s: G.sm, c: '#fff' }); }); } y += c && res.bad ? 56 : 44; } else { G.txt('รอบนี้ไม่ได้ส่ง ดูเฉลยได้เลย', W / 2, y + 14, { al: 'c', b: true, c: '#c3cde2', s: G.sm }); y += 22; }
    const space = Math.max(0, H - y), g = G.g; g.save(); g.beginPath(); g.rect(0, y, W, space); g.clip(); const full = 6 + (c ? CR.dxAnswer(c, res, 8, y + scroll, W - 16) : quick(q, raw, s.secs, 8, y + 4 + scroll, W - 16)); g.restore(); most = Math.min(0, space - full - 8); if (full > space) { const k2 = space / (full + 8); G.rect(W - 4, y, 2, space, '#2b336c'); G.rect(W - 4, y - scroll * k2, 2, space * k2, C.gold); } bar('ห้อง ' + R.r);
  },
  rank() {
    const W = G.W, H = G.H, r = R.row, by = H - 84, hz = Math.round(H * .46), top = r && r[0] <= 3, k = Math.min(1.1, (by - 126) / 118), y = by - 96 * k - 4; CR.front(hz, { dawn: 1 }); if (k > .4) big(W / 2, y, k, { eyes: top ? 'star' : 'happy', mouth: 'laugh' }, top ? { aL: [2.4, .5], aR: [2.4, .5] } : {}, top ? Math.abs(Math.sin(G.beat * Math.PI)) * 8 : 0); bar('ห้อง ' + R.r); if (r) { G.txt('อันดับ', W / 2, 46, { al: 'c', b: true, c: '#fff', o: K }); const e = cl((G.t - since) / .3); G.txt(String(r[0]), W / 2, 88, { al: 'c', b: true, s: 4.5 - G.ease.out(e) * 1.2, c: C.gold, o: K, sh: K }); G.txt(`จาก ${r[3]} คน`, W / 2, 106, { al: 'c', b: true, c: '#fff', o: K }); }
    foot(84, y2 => { if (!r) return G.txt('ดูจอใหญ่', W / 2, y2 + 40, { al: 'c', b: true, s: 1.67, c: C.gold }); G.txt(CR.num(r[1]), W / 2, y2 + 28, { al: 'c', b: true, s: 1.67, c: '#fff' }); G.txt(`รอบนี้ได้ ${CR.num(r[2])}`, W / 2, y2 + 46, { al: 'c', c: '#8ff0a8' }); G.txt(r[0] === 1 ? 'นำอยู่ อย่าเพิ่งวางใจ' : `ตามคนข้างหน้า ${CR.num(r[4])} คะแนน`, W / 2, y2 + 66, { al: 'c', c: '#aab4e8', s: G.sm }); });
  },
  end() {
    const W = G.W, H = G.H, r = R.row, by = H - 116, hz = Math.round(H * .46), top = r && r[0] <= 3, k = Math.min(1.15, (by - 118) / 118), y = by - 96 * k - 4; CR.front(hz, { dawn: 1 }); if (k > .35) { big(W / 2, y, k, { eyes: top ? 'star' : 'happy', mouth: 'laugh' }, { aL: [2.4, .5], aR: [2.4, .5] }, Math.abs(Math.sin(G.beat * Math.PI)) * (top ? 9 : 4)); } bar('จบแล้ว'); if (r) { G.txt(r[0] === 1 ? 'ที่ 1 ของห้อง!' : `อันดับ ${r[0]}`, W / 2, 62, { al: 'c', b: true, s: 2, c: C.gold, o: K, sh: K }); G.txt(`${CR.num(r[1])} คะแนน จาก ${r[3]} คน`, W / 2, 84, { al: 'c', b: true, c: '#fff', o: K }); } else G.txt('ขอบคุณที่มาเข้าเวร', W / 2, 62, { al: 'c', b: true, s: 1.33, c: C.gold, o: K });
    foot(116, y2 => { G.btn('brag', 8, y2 + 10, W - 16, 32, 'อวดลง Story', brag, { main: true, skin: 'red', pulse: true }); G.btn('more', 8, y2 + 52, W - 16, 24, 'เล่นเคสปริศนาต่อ', () => { leave(); CR.go('dxlist', 0, 'cut'); }, { skin: 'white', b: false }); G.btn('home2', 8, y2 + 84, W - 16, 22, 'ไปเดินเล่นที่โรงพยาบาล', leave, { skin: 'dark', b: false }); });
  },
  gone() { const W = G.W, H = G.H; CR.front(Math.round(H * .5)); CR.cat(W / 2, H * .5 + 40, { nap: 1, s: 2 }); bar('ห้อง ' + R.r, 1); G.txt('ห้องนี้ปิดแล้ว', W / 2, H * .3, { al: 'c', b: true, s: 1.67, c: C.gold, o: K }); foot(60, y2 => G.btn('h', 8, y2 + 12, W - 16, 30, 'กลับหน้าแรก', leave, { main: true, skin: 'red' })); },
};
CR.num = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ',');
const brag = () => { const r = R.row, m = R.me; CR.share({ file: 'coderama-room', text: r ? `เราได้อันดับ ${r[0]} จาก ${r[3]} คน ในห้องเรียน Code Rama` : 'เพิ่งเรียนจบคาบใน Code Rama', link: CR.link('?dx=' + (CR.DX[R.s.id] ? R.s.id : 's_op')), draw: () => { CR.front(178, { dawn: 1, still: 1 }); CR.logo(90, 47, { s: .4, still: 1 }); CR.shadow(90, 252, 26); CR.doll(G.g, CR.lookOf(m), { face: { eyes: r && r[0] <= 3 ? 'star' : 'happy', mouth: 'laugh', blush: 1 } }, { aL: [2.4, .5], aR: [2.4, .5] }, 90, 162, 1); if (r) { G.txt(r[0] === 1 ? 'ที่ 1 ของห้อง' : `อันดับ ${r[0]}`, 90, 108, { al: 'c', b: true, s: 1.67, c: C.gold, o: K, sh: K }); G.txt(`จาก ${r[3]} คน ได้ ${CR.num(r[1])} คะแนน`, 90, 128, { al: 'c', b: true, c: '#fff', o: K, s: G.sm }); } CR.plate(R.n, 90, 250, { bg: '#fff', hi: '#fff', lo: '#c3cde2' }); G.txt(CR.SITE.name, 90, 288, { al: 'c', b: true, c: '#fff', o: K }); } }); };

/** CR.go('room', {r: '1234'}) from a link, or without a number to type one in */
CR.scenes.room = arg => {
  if (!arg.keep) {
    const old = sv.get('room', null), mine = sv.get('me', null); round = 0; R.why = ''; pads = ''; CR.A.quiet(); R.me = (old && old.me) || mine || CR.anyMe(); R.n = (old && old.n) || (mine && mine.n) || ''; view = 'code'; since = G.t;
    if (old && old.p && Date.now() - old.at < 432e5 && (!arg.r || arg.r === old.r)) { Object.assign(R, { on: true, r: old.r, p: old.p, t: old.t, got: old.got || {}, v: 0, s: null }); view = 'back'; stay(); tick(); } else if (arg.r) { R.r = arg.r; R.got = {}; view = 'door'; knock(arg.r).catch(() => {}); }
  }
  CR.A.music('title', 2);
  return {
    title: 'ห้องเรียน', stay: true, timed: () => false, halt() {}, update(dt) { hop = Math.max(0, hop - dt * 1.9); if (view === 'count' && R.s && R.s.t0 <= R.now()) play(); },
    draw() { if (view === 'back' || !V[view] || (!R.s && ['lobby', 'count', 'wait', 'look', 'show', 'rank', 'end'].includes(view))) { G.rect(0, 0, G.W, G.H, INK); bar('ห้อง ' + R.r, 1); G.txt('กำลังกลับเข้าห้อง', G.W / 2, G.H / 2, { al: 'c', b: true, c: '#fff' }); return; } V[view](); if (R.on && (R.bad > 2 || R.jam)) alarm(R.jam ? 'เน็ตนี้แน่น ปิด Wi-Fi ใช้เน็ตมือถือ' : 'เน็ตหลุด กำลังต่อใหม่'); },
    down(x, y) { drag = { y, off: scroll }; if (view === 'lobby' && y > 60 && y < G.H - 96) { hop = 1; S().tap(); G.puff(G.W / 2, G.H - 104, 5); /* the teacher's screen hears of it with the next question, which comes a little sooner for it */ want = 1; if (Date.now() - asking > R.w * .6) tick(); } },
    move(x, y) { if (drag && view === 'show') scroll = cl(drag.off + y - drag.y, most, 0); }, up() { drag = null; }, drop() { drag = null; },
    key(k) { if (view === 'code' && /^\d$/.test(k) && pads.length < 4) { pads += k; if (pads.length === 4) knock(pads); return true; } if (view === 'code' && k === 'Backspace') { pads = pads.slice(0, -1); return true; } return false; },
    get state() { return { view, R, scroll, since }; },
  };
};
})();
