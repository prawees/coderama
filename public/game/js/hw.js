/* Homework: a set of patients that a teacher sent as a link, /?hw=k3m9x2 (room.php: hget, hsend). Everybody plays when they like and as often as they like until it is due.
   The teacher sees who did it, the first try and the best (teach/home.js). Nothing is lost without a net: what could not be sent waits on the phone and goes when it can. */
(() => {
const { K } = CR, G = CR.G, C = G.C, cl = G.cl, sv = CR.save, S = () => CR.A.sfx, U = CR.roomUi, INK = '#171a3a';
/* h = the code, s = the set as the server tells it, p = this phone, got[k] = {x: the best try, pts, n: how many}, q = what has still to be sent */
let H = null, view = '', why = '', since = 0, scroll = 0, most = 0, drag = null, moved = 0, busy = false, timer = 0, hits = [], last = null, lastK = 0;
const keep = () => { const L = sv.get('hw', {}); L[H.h] = { p: H.p, n: H.n, i: H.i, got: H.got, q: H.q, at: Date.now() }; for (const k of Object.keys(L).sort((a, b) => L[b].at - L[a].at).slice(12)) delete L[k]; sv.set('hw', L); };
const over = () => H.s.due < Date.now(), pid = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), b => (b % 36).toString(36)).join('');
/** a day the way people say it: ศ. 8 ม.ค. 18:00 น. */
CR.dayOf = t => { const d = new Date(t); return `${d.toLocaleDateString('th-TH', { weekday: 'short', day: 'numeric', month: 'short' })} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')} น.`; };
const go = v => { view = v; since = G.t; scroll = 0; if (G.name !== 'hw') CR.go('hw', { keep: 1 }, 'cut'); };
const load = async h => {
  view = 'load'; why = ''; const old = sv.get('hw', {})[h] || {}, me = sv.get('me', null) || {}; H = { h, s: null, p: old.p || pid(), n: old.n || sv.get('hn2', '') || me.n || '', i: old.i || sv.get('sid', ''), got: old.got || {}, q: old.q || [] }; const mine = H;
  try { const a = await CR.roomCall({ a: 'hget', h }, 1); if (H !== mine) return; if (a.own) CR.ownIn(a.own); H.s = a.s; H.s.ids = a.s.ids.filter(id => CR.DX[id] || CR.CASE[id]); go(old.n ? 'list' : 'door'); send(); } catch (e) { if (H !== mine) return; why = e.code === 'room' ? 'ไม่มีการบ้านนี้แล้ว' : e.code === 'jam' ? U.JAM : 'เน็ตไม่ถึง'; }
};
/** one after the other, again and again until they have all arrived */
const send = async () => {
  clearTimeout(timer); if (!H || busy || !H.q.length) return; busy = true; const mine = H, z = H.q[0]; let wait = 300;
  try { await CR.roomCall({ a: 'hsend', h: H.h, p: H.p, n: H.n, i: H.i, k: z.k, x: z.x }); mine.q.shift(); mine.stuck = 0; } catch (e) { mine.stuck = 1; if (['late', 'room', 'what', 'full', 'who', 'sid'].includes(e.code)) { mine.q.shift(); mine.lost = e.code; } else wait = 6000; } busy = false; if (H === mine) { keep(); if (H.q.length) timer = setTimeout(send, wait); }
};
addEventListener('online', () => { if (H) send(); });
const secs = () => H.s.secs || 180, markOf = (k, g = H.got[k]) => g ? CR.roomMark(H.s.ids[k], g.x, g.x.s, g.x.v ? { x: g.x.v[0], c: g.x.v[1] } : undefined) : null, next = () => { const L = H.s.ids, n = L.length; for (let i = 1; i <= n; i++) { const k = (lastK + i) % n; if (!H.got[k]) return k; } return -1; };
const play = k => {
  const id = H.s.ids[k]; lastK = k; last = null;
  const end = (x, v) => { x.s = secs(); if (v) x.v = [v.x, v.c]; const m = CR.roomMark(id, x, x.s, v), g = H.got[k]; H.got[k] = { x: !g || m.pts >= g.pts ? x : g.x, pts: Math.max(m.pts, g ? g.pts : 0), n: (g ? g.n : 0) + 1 }; if (!over()) H.q.push({ k, x }); keep(); send(); CR.dxDone(id, m.base); last = { x, m }; return m; };
  if (CR.DX[id]) CR.go('dx', { id, secs: secs(), done: res => CR.go('dxguess', { id, sure: 1, done: v => { const m = end(res.raw, v); CR.go('dxsum', { id, res: Object.assign(res, { vote: m.vote }), hw: { next: () => { const n = next(); n < 0 ? go('mine') : play(n); }, nextName: next() < 0 ? 'ครบแล้ว ดูสรุป' : 'คนต่อไป', again: () => play(k), all: () => go('list'), note: (H.s.notes || {})[id] } }, 'cut'); } }, 'cut') }, 'cut');
  else { const t0 = Date.now(), T = secs(), own = { left: () => T - (Date.now() - t0) / 1000, used: () => (Date.now() - t0) / 1000, cut: () => false, secs: T, k, n: H.s.ids.length }; CR.go('run', { list: [id], mode: 'one', room: own, done: q => { end({ S: q.log, u: Math.round(cl(own.used(), 0, T)), d: q.stars.some(v => v) ? 1 : 0 }); go('case'); } }, 'cut'); }
};
const sent = () => H.lost === 'late' ? 'ส่งไม่ทัน หมดเขตแล้ว' : H.q.length && H.stuck ? `รอเน็ต ยังไม่ได้ส่ง ${H.q.length} คน` : '', clip = (y0, y1, fn) => { const g = G.g; g.save(); g.beginPath(); g.rect(0, y0, G.W, y1 - y0); g.clip(); const h = fn(); g.restore(); most = Math.min(0, y1 - y0 - 6 - h); if (most < 0) { const v = y1 - y0, f = v - most; G.rect(G.W - 3, y0, 2, v, '#2b336c'); G.rect(G.W - 3, y0 - scroll * v / f, 2, v * v / f, C.gold); } };
const title = () => H.s.t || 'การบ้าน', cut = (t, w, b, k) => { const L = G.wrap(t, w, b, k); return L.length > 1 ? L[0].replace(/\s+$/, '') + '...' : t; };
/** the name on the button of the vote is the shortest there is */
const brief = (id, c) => { const q = (CR.dxVotes(CR.DX[id]) || []).find(d => d.id === id); return q ? q.n : c.dx || c.tag; };
const V = {
  load() { const W = G.W, M = G.H / 2; G.rect(0, 0, W, G.H, '#1b2150'); U.bar('การบ้าน', 1); G.txt(why || 'กำลังเปิดการบ้าน', W / 2, M - 6, { al: 'c', b: true, c: why ? '#ff9aa6' : '#fff' }); if (why && !/ไม่มี/.test(why)) G.btn('re', W / 2 - 40, M + 10, 80, 26, 'ลองอีกที', () => load(H.h), { main: true, skin: 'red' }); },
  door() {
    const W = G.W, H2 = G.H, n = H.s.ids.length, fh = H.s.sid ? 158 : 124, by = H2 - fh, hz = Math.round(H2 * .42); CR.front(hz); U.bar('การบ้าน', 1); const T = G.wrap(title(), W - 24, true, 1.33).slice(0, 2); let y = 52; const ph = T.length * 20 + (H.s.by ? 18 : 0) + 42; G.g.globalAlpha = .78; G.rect(0, 30, W, ph, INK); G.g.globalAlpha = 1; G.lines(T, W / 2, y, 20, { al: 'c', b: true, s: 1.33, c: C.gold, o: K }); y += T.length * 20; if (H.s.by) { G.txt('จาก ' + H.s.by, W / 2, y, { al: 'c', b: true, c: '#fff', o: K }); y += 18; } G.txt(`คนไข้ ${n} คน คนละไม่เกิน ${Math.round(secs() / 60 * 10) / 10} นาที`, W / 2, y, { al: 'c', b: true, c: '#fff', o: K, s: G.sm }); G.txt(over() ? 'หมดเขตส่งแล้ว ทำเล่นได้' : `ส่งภายใน ${CR.dayOf(H.s.due)}`, W / 2, y + 16, { al: 'c', b: true, c: '#fff', o: K, s: G.sm });
    const k = cl((by - y - 40) / 118, .5, 1.1); CR.shadow(W / 2, by - 6, 26 * k); CR.doll(G.g, CR.CAST.ann.l, { face: { eyes: 'happy', mouth: 'smile' } }, { aL: [.3, .2], aR: [2.2 + Math.sin(G.beat * Math.PI) * .2, .6], b: G.wave(4) }, W / 2, by - 96 * k - 6, k);
    U.foot(fh, y2 => { const ask = (f, label, was, max, clean) => CR.askText({ label, was, max, ok: 'ใช้ชื่อนี้', clean }, v => { if (v) { H[f] = v; sv.set(f === 'n' ? 'hn2' : 'sid', v); } }); G.btn('n', 8, y2 + 8, W - 16, 28, H.n || 'แตะใส่ชื่อ นามสกุล', () => ask('n', 'ชื่อ นามสกุล ให้อาจารย์รู้ว่าเป็นใคร', H.n, 40, s => s.replace(/[^\p{L}\p{M}\p{N} ._'-]/gu, '').replace(/\s+/g, ' ').trim()), { skin: 'white', b: !!H.n }); if (H.s.sid) { G.btn('i', 8, y2 + 42, W - 16, 28, H.i || 'แตะใส่รหัสนักศึกษา', () => CR.askSid(H.i, v => { if (v) { H.i = v; sv.set('sid', v); } }), { skin: 'white', b: !!H.i }); y2 += 34; }
      G.btn('go', 8, y2 + 45, W - 16, 30, 'เริ่มทำ', () => { if (!H.n || H.s.sid && !H.i) { S().no(); why = H.n ? 'ใส่รหัสนักศึกษาก่อน' : 'ใส่ชื่อก่อน'; return; } why = ''; keep(); play(0); }, { main: true, skin: 'red', pulse: true }); G.lines(['อาจารย์เห็นชื่อ รหัส คำตอบ และคะแนน', 'ลบเองหลังกำหนดส่ง 60 วัน'], W / 2, y2 + 92, 13, { al: 'c', s: G.sm, c: '#aab4e8' }); }); if (why) U.alarm(why);
  },
  list() {
    const W = G.W, n = H.s.ids.length, done = Object.keys(H.got).length, by = G.H - 72, nx = next(); G.rect(0, 0, W, G.H, '#1b2150'); hits = []; G.txt(cut(title(), W - 16, true, 1), 8, 41, { b: true, c: '#fff' }); G.txt(`ทำแล้ว ${done} จาก ${n} คน`, 8, 56, { b: true, s: G.sm, c: '#8ff0a8' }); G.txt(over() ? 'หมดเขตส่งแล้ว' : `ส่งภายใน ${CR.dayOf(H.s.due)}`, 8, 69, { s: G.sm, c: '#c3cde2' });
    clip(75, by, () => { let y = 77 + scroll; H.s.ids.forEach((id, k) => { const c = CR.DX[id] || CR.CASE[id], g = H.got[k], X = 46; G.rect(6, y, W - 12, 1, '#3a4680'); hits.push([y, 40, k]); G.rect(8, y + 4, 30, 33, g ? '#a9d8d6' : '#3a4a86'); G.g.save(); G.g.beginPath(); G.g.rect(8, y + 4, 30, 33); G.g.clip(); if (c.look && c.look.age === 'baby') CR.babe(23, y + 24, .8, { eyes: 'open', mouth: 'smile' }); else CR.bust(G.g, c.look, { face: g ? { eyes: 'happy', mouth: 'smile' } : (c.st || {}).face }, 8, y + 4, 30, 33, .64); G.g.restore(); const t = g ? brief(id, c) : `มาด้วย${c.cc || c.tag}`, room2 = W - X - (g ? 48 : 8), z = G.tw(t, true) > room2 ? G.sm : 1; G.txt(cut(t, room2, true, z), X, y + 17, { b: true, c: '#fff', s: z }); G.txt(`${c.name} ${c.age || ''}`, X, y + 31, { s: G.sm, c: '#9aa6d6' }); if (g) { G.txt(CR.num(g.pts), W - 9, y + 17, { al: 'r', b: true, c: g.pts >= 800 ? '#8ff0a8' : C.gold }); G.txt(`${g.n} ครั้ง`, W - 9, y + 31, { al: 'r', s: G.sm, c: '#9aa6d6' }); } y += 41; }); return y - 77 - scroll; });
    U.bar('การบ้าน', 1); U.foot(72, y2 => { if (nx >= 0) G.btn('nx', 8, y2 + 8, W - 16, 28, done ? 'ทำคนต่อไป' : 'เริ่มทำ', () => play(nx), { main: true, skin: 'red', pulse: true }); else G.btn('sum', 8, y2 + 8, W - 16, 28, 'ส่งครบแล้ว ดูสรุป', () => go('mine'), { main: true, skin: 'gold' }); const s = sent(); if (s) G.txt(s, W / 2, y2 + 56, { al: 'c', s: G.sm, c: '#ffcf4a' }); else G.btn('me', 8, y2 + 43, W - 16, 20, H.n, () => go('door'), { skin: 'dark', b: false }); });
  },
  mine() {
    const W = G.W, by = G.H - 72, L = H.s.ids.map((id, k) => ({ id, m: markOf(k) })); G.rect(0, 0, W, G.H, '#1b2150'); clip(27, by, () => CR.mineList(L, 6, 30 + scroll, W - 12)); U.bar('สรุปของเรา', 1); const k = L.findIndex(q => CR.missed(q.id, q.m).length);
    U.foot(72, y2 => { if (k >= 0) G.btn('re', 8, y2 + 8, W - 16, 28, 'ทำใหม่ให้ดีกว่าเดิม', () => play(k), { main: true, skin: 'red' }); else G.txt('ไม่พลาดเลยสักคน', W / 2, y2 + 27, { al: 'c', b: true, s: 1.33, c: '#8ff0a8' }); const s = sent(); if (s) G.txt(s, W / 2, y2 + 56, { al: 'c', s: G.sm, c: '#ffcf4a' }); else G.btn('l', 8, y2 + 43, W - 16, 20, 'รายชื่อทั้งหมด', () => go('list'), { skin: 'dark', b: false }); });
  },
  /** the answer to one of the short ones */
  case() {
    const W = G.W, by = G.H - 72, id = H.s.ids[lastK], q = CR.CASE[id], nx = next(); G.rect(0, 0, W, G.H, '#1b2150'); if (!q || !last) return go('list'); const t = q.dx || q.tag; G.rect(0, 25, W, 34, '#e8344e'); G.rect(0, 25, W, 2, '#ff8a96'); G.rect(0, 56, W, 3, '#a51f3c'); G.txt(t, W / 2, 46, { al: 'c', b: true, c: '#fff', o: K, s: G.snug(t, true, W - 20, 1.33) }); G.txt(CR.num(last.m.pts), 8, 82, { b: true, s: 1.67, c: C.gold, o: K }); G.txt('คะแนน', 10 + G.tw(CR.num(last.m.pts), true, 1.67), 82, { s: G.sm, c: '#c3cde2' }); const note = (H.s.notes || {})[id];
    clip(92, by, () => { const a = note ? U.noted(note, 6, 94 + scroll, W - 12) : 0; return a + U.quick(q, last.x, last.x.s, 8, 96 + a + scroll, W - 16); }); U.bar(`${q.name}${q.age ? ' ' + q.age : ''}`, 1); U.foot(72, y2 => { G.btn('nx', 8, y2 + 8, W - 16, 28, nx < 0 ? 'ครบแล้ว ดูสรุป' : 'คนต่อไป', () => nx < 0 ? go('mine') : play(nx), { main: true, skin: 'red' }); const half = (W - 22) / 2; G.btn('re', 8, y2 + 43, half, 20, 'ลองอีกที', () => play(lastK), { skin: 'dark', b: false }); G.btn('l', 14 + half, y2 + 43, half, 20, 'รายชื่อ', () => go('list'), { skin: 'dark', b: false }); });
  },
};
CR.scenes.hw = arg => {
  if (!arg.keep) load(arg.h); CR.A.music('story', 2);
  return { title: 'การบ้าน', draw() { (V[H && H.s ? view : 'load'] || V.load)(); }, down(x, y) { drag = { y, off: scroll }; moved = 0; }, move(x, y) { if (drag) { moved = Math.max(moved, Math.abs(y - drag.y)); scroll = cl(drag.off + y - drag.y, most, 0); } }, drop() { drag = null; },
    up(x, y) { const d = drag; drag = null; if (d && moved < 6 && view === 'list' && y > 75 && y < G.H - 72) { const h = hits.find(q => y >= q[0] && y < q[0] + q[1]); if (h) { S().tap(); play(h[2]); } } }, get state() { return { view, H, play, last, markOf }; } };
};
})();
