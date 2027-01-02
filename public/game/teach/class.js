/* The teacher's page, second half: the class. One big button turns the pages: lobby, play, look (what the class did, names of the diagnoses still covered), show
   (the answer), rank, and at the last patient end. The space bar and a clicker press the same button. Everything else is optional and sits behind เครื่องมือ:
   ask the room something, call a name, questions from the class, the QR once more, the teacher's phone as a remote.
   Everything about a room is rebuilt from the server's log and from pub.json, so this page may be closed, reloaded or opened on a second screen in the middle of a class. */
(() => {
const CR = window.CR, T = CR.T, G = CR.G, K = CR.K, cl = G.cl, { app, hall, dpr, HOST, SITE, el, store, pic, clone, any, isDx, came, said, num, pct, face, VIT, answer, copyBtn } = T, R = CR.room, now = () => R.now();
let H = null, busy = false, pullT = 0, arts = [], shown = '', parts = {}, wide = {}, page = null, over = null, turned = 0;
/** a phone that is only the remote keeps quiet, the big screen makes the noise */
const HUSH = new Proxy({}, { get: () => () => {} }), X = () => H && H.remote ? HUSH : CR.A.sfx, music = (...a) => { if (!H || !H.remote) CR.A.music(...a); };
const x = () => (H && H.s && H.s.x) || {}, left = () => H && H.s && H.s.end ? (H.s.end - now()) / 1000 : 0, lastOne = () => H.s.k + 1 >= H.ids.length;
const again = () => { const q = x().re; return q && H.s.ph === 'look' && q.k === H.s.k ? q : null; }, talking = () => { const q = again(); return !!q && q.till > now(); };

/* ---------- coming in, and what has happened so far ---------- */
/** o.alone = with pretend students */
const enter = (r, o = {}) => {
  H = { r: r.r, key: r.key, remote: !!r.remote, at: 0, v: 0, s: null, ids: [], P: new Map(), A: [], S: [], V: [], V2: [], OK: [], Q: [], W: {}, open: {}, kept: {}, calls: {}, bot: new Set(), rate: [{}, {}], told: [], t0: 0, t1: 0, bad: 0, fresh: true }; T.inClass = true; shown = ''; wide = {};
  page = el('div.page'); over = el('div.overs'); app.hidden = true; hall.hidden = false; hall.className = ''; hall.replaceChildren(page, over); page.append(el('p.load', {}, 'กำลังเข้าห้อง')); history.replaceState(null, '', '#' + r.r); if (store.get('teach.mute') && CR.A.on) CR.A.toggle();
  const b = store.get('teach.bots'); if (b && b.r === r.r && !H.remote) { B.L = b.L; b.L.forEach(p => H.bot.add(p.p)); } else B.L = []; B.busy = ''; pull(); stay(); if (o.alone) B.come(12);
};
const quit = o => { clearTimeout(pullT); H = null; T.inClass = false; arts = []; shown = ''; hall.hidden = true; hall.replaceChildren(); app.hidden = false; CR.A.music(null); history.replaceState(null, '', location.pathname); if (o !== 'full' && document.fullscreenElement) document.exitFullscreen().catch(() => {}); T.browse(); scrollTo(0, 0); };
const stay = async () => { try { if (navigator.wakeLock) await navigator.wakeLock.request('screen'); } catch (_) {} }; document.addEventListener('visibilitychange', () => { if (!document.hidden && H) { stay(); pull(); } });
/** an own patient that was deleted since leaves a gap nobody can play, but the numbers of the others must stay */
const known = id => { if (!any(id)) CR.DX[id] = Object.assign({}, CR.DX.warm_bob, { id, name: 'คนไข้ที่ถูกลบ', dx: 'ไม่มีแล้ว' }); return true; };
/** read the room's log on from where we were */
const pull = async () => {
  clearTimeout(pullT); if (!H) return; const me = H;
  try { const a = await CR.roomCall({ a: 'log', r: H.r, key: H.key, at: H.at }, 1); if (H !== me) return; H.bad = 0; H.jam = false; if (a.own) CR.ownIn(a.own); H.at = a.at; H.ids = a.ids.filter(known); H.noted = a.notes || {}; for (const e of a.L) happen(e); H.fresh = false; if (a.v >= H.v) { H.v = a.v; H.s = a.s; } render(); }
  catch (e) { if (H !== me) return; if (e.code === 'room' || e.code === 'key') { store.set('teach.room', null); hall.replaceChildren(el('div', { style: 'padding:48px' }, el('p.l', {}, 'ห้องนี้ปิดไปแล้ว'), el('p', { style: 'margin:12px 0 24px' }, 'ห้องอยู่ได้ 24 ชั่วโมงหลังเปิด'), el('button.go', { type: 'button', onclick: quit }, 'กลับไปเลือกคนไข้'))); H = null; return; } H.bad++; H.jam = e.code === 'jam'; lost(); }
  pullT = setTimeout(pull, H.jam ? 8000 : H.bad ? 1500 : 1000);
};
const happen = e => {
  const p = H.P.get(e.p), t = performance.now(), at = (L, k) => L[k] = L[k] || {};
  if (e.e === 'join') { const look = CR.lookOf(CR.unpackMe('eA.' + e.me) || CR.anyMe()); if (p) { Object.assign(p, { n: e.n, look, sid: e.i || p.sid, g: e.g || p.g }); H.sum = null; } else { H.t0 = H.t0 || e.t; H.P.set(e.p, { p: e.p, n: e.n, sid: e.i || '', g: e.g || 0, look, born: H.fresh ? 0 : t, hop: 0, i: H.P.size }); if (!H.fresh && H.P.size < 120) X().pop(); } }
  else if (e.e === 'hop') { if (p && !H.fresh) p.hop = t; }
  else if (e.e === 'bye') { H.P.delete(e.p); H.bot.delete(e.p); H.sum = null; }
  else if (e.e === 'ans') { const A = at(H.A, e.k); if (!A[e.p]) { A[e.p] = { x: e.x, t: e.t, at: H.fresh ? 0 : t }; H.sum = null; } }
  else if (e.e === 'dx') { if (e.r) at(H.V2, e.k)[e.p] = e.x; else { at(H.V, e.k)[e.p] = { x: e.x, c: e.c }; H.sum = null; } }
  else if (e.e === 'ok') at(H.OK, e.k)[e.p] = e.x;
  else if (e.e === 'say') { const W = at(H.W, e.n), L = W[e.p] = (W[e.p] || []).filter(q => q !== e.x); L.push(e.x); if (L.length > 3) L.shift(); }
  else if (e.e === 'ask') { H.Q.push({ k: e.k, x: e.x, i: H.Q.length }); if (!H.fresh) X().pop(); }
  else if (e.e === 'rate') { if (H.rate[e.q]) H.rate[e.q][e.x] = (H.rate[e.q][e.x] || 0) + 1; if (!H.fresh) { clearTimeout(H.pen); H.pen = setTimeout(diary, 2500); } }
  else if (e.e === 'note') { H.told.push(e.x); if (!H.fresh) X().pop(); }
  else if (e.e === 'go' && e.ph === 'play') { H.S[e.k] = e.secs; H.sum = null; }
};
const folk = () => [...H.P.values()], real = () => folk().filter(p => !H.bot.has(p.p)), done = k => folk().filter(p => H.A[k] && H.A[k][p.p]).length;

/* ---------- counting ---------- */
/** what everybody got for patient k, the vote on the diagnosis included */
const marksOf = k => { H.sum = H.sum || {}; if (!H.sum[k]) H.sum[k] = Object.fromEntries(folk().map(p => { const a = H.A[k] && H.A[k][p.p], v = H.V[k] && H.V[k][p.p]; return [p.p, a || v ? CR.roomMark(H.ids[k], a && a.x, H.S[k] || 120, v) : null]; })); return H.sum[k]; };
/** the table after patient k: [{p, n, look, total, gain, place}] */
const table = k => { const L = folk().map(p => { let total = 0, gain = 0; for (let i = 0; i <= k; i++) { const m = marksOf(i)[p.p], v = m ? m.pts : 0; total += v; if (i === k) gain = v; } return { p: p.p, n: p.n, look: p.look, total, gain }; }).sort((a, b) => b.total - a.total || a.n.localeCompare(b.n, 'th')); L.forEach((r, i) => { r.place = i && L[i - 1].total === r.total ? L[i - 1].place : i + 1; }); if (k > 0) { const was = Object.fromEntries(table0(k - 1).map(r => [r.p, r.place])); L.forEach(r => { r.up = was[r.p] - r.place; }); } return L; };
const table0 = k => { const L = folk().map(p => { let total = 0; for (let i = 0; i <= k; i++) { const m = marksOf(i)[p.p]; total += m ? m.pts : 0; } return { p: p.p, n: p.n, total }; }).sort((a, b) => b.total - a.total); L.forEach((r, i) => { r.place = i && L[i - 1].total === r.total ? L[i - 1].place : i + 1; }); return L; };
/** what goes to the phones: [place, points, gained, of how many, points behind the one in front, places climbed, title] */
const rankRows = (k, end) => { const L = table(k), t = end ? honours(k).all : {}; return Object.fromEntries(L.map((r, i) => { const up = L.slice(0, i).reverse().find(q => q.total > r.total); return [r.p, [r.place, r.total, r.gain, L.length, up ? up.total - r.total : 0, r.up || 0].concat(t[r.p] ? [t[r.p]] : [])]; })); };
/** the teams after patient k, the best first: [{g, n, avg, gain, place}]. For every patient the average of those who sent something, so nobody who came late or whose phone died
    pulls the others down, and a team of four can beat one of six */
const teams = k => { const L = []; for (let g = 1; g <= (H.s.tm || 0); g++) { const F = folk().filter(p => p.g === g); if (!F.length) continue; let avg = 0, gain = 0; for (let i = 0; i <= k; i++) { const M = marksOf(i), A = F.map(p => M[p.p]).filter(Boolean); gain = A.length ? A.reduce((a, m) => a + m.pts, 0) / A.length : 0; avg += gain; } L.push({ g, n: F.length, avg: Math.round(avg), gain: Math.round(gain) }); } L.sort((a, b) => b.avg - a.avg || a.g - b.g).forEach((t, i) => { t.place = i && L[i - 1].avg === t.avg ? L[i - 1].place : i + 1; }); return L; };
/** how many patients got everything they needed: the class as a team */
const saved = k => Object.values(marksOf(k)).filter(m => m && m.done).length, beds = k => { let a = 0, b = 0; for (let i = 0; i <= k; i++) { a += saved(i); b += done(i); } return [a, b]; };
/** something for everybody. all[p] = [title, a, b, best of the room], top = the ones for the big screen */
const honours = k => {
  const L = table(k), last = Object.fromEntries(L.map(r => [r.p, r.place])), low = {}, ks = Array.from({ length: k + 1 }, (_, i) => i); for (const i of ks.slice(0, -1)) for (const r of table0(i)) low[r.p] = Math.max(low[r.p] || 0, r.place);
  const V = L.map(r => { const M = ks.map(i => marksOf(i)[r.p]).filter(m => m && !m.none), D = M.filter(m => isDx(m.id)), Z = ks.map(i => marksOf(i)[r.p]).filter(m => m && m.vote), add = (A, f) => A.reduce((a, m) => a + f(m), 0), keys = add(D, m => m.keys.length), got = add(D, m => m.keys.filter(q => q.ok).length), st = add(M, m => m.steps.length), ok = add(M, m => m.steps.filter(q => q.ok).length), hit = add(Z, m => m.vote.ok ? 1 : 0), gain = add(Z, m => m.vote.pts), fin = M.filter(m => m.done), up = (low[r.p] || 0) - last[r.p], look = ks.reduce((a, i) => { const q = isDx(H.ids[i]) && H.A[i] && H.A[i][r.p]; return a + (q ? CR.dxLog(q.x.L || []).filter(z => z.k !== 'tx').length : 0); }, 0);
    /* [how good, a, b]: the first number is what they are compared by */
    return { p: r.p, place: r.place, n: r.n, look: r.look, v: { eye: got ? [got / keys + got / 100, got, keys] : 0, dx: hit ? [hit / Z.length + hit / 100, hit, Z.length] : 0, order: ok ? [ok / st + ok / 100, ok, st] : 0, hand: D.length && !add(D, m => m.harm.length) && ok ? [D.length + ok / st, D.length] : 0, climb: up > 1 ? [up, up] : 0, fast: fin.length ? [add(fin, m => m.time || 0) / M.length + .01, Math.round(add(fin, m => m.used) / fin.length)] : 0, sure: gain > 0 ? [gain, gain] : 0, look: look ? [look, look] : 0 } }; });
  const all = {}, top = [], KEYS = ['eye', 'dx', 'order', 'hand', 'climb', 'sure', 'fast', 'look'];
  /* one title each for the best in every line, somebody new every time; then everybody else gets what they are relatively best at */
  for (const t of KEYS) { const Q = V.filter(q => q.v[t]).sort((a, b) => b.v[t][0] - a.v[t][0] || b.place - a.place), best = Q.length ? Q[0].v[t][0] : 0, q = Q.find(z => !all[z.p]); if (q && q.v[t][0] >= best * .85) { all[q.p] = [t, q.v[t][1], q.v[t][2] || 0, q.v[t][0] === best ? 1 : 0]; top.push({ t, p: q.p, n: q.n, look: q.look, a: q.v[t][1], b: q.v[t][2] || 0 }); } }
  for (const q of V) if (!all[q.p]) { let b = null; for (const t of KEYS) if (q.v[t] && t !== 'fast') { const share = V.filter(z => (z.v[t] ? z.v[t][0] : 0) <= q.v[t][0]).length; if (!b || share > b[0]) b = [share, t]; } all[q.p] = b ? [b[1], q.v[b[1]][1], q.v[b[1]][2] || 0, 0] : ['pal', 0, 0, 0]; } return { all, top };
};
/** what the whole class did first, for the anonymous count on the server. A class of pretend students is not counted */
const stat = () => H.bot.size ? undefined : H.ids.slice(0, H.S.length).map((id, k) => { const M = Object.values(marksOf(k)).filter(m => m && !m.none), f = {}; if (!M.length) return null; for (const m of M) if (isDx(id) && m.first) f[m.first] = (f[m.first] || 0) + 1; const v = poll(k); return { id, n: M.length, avg: Math.round(M.reduce((a, m) => a + m.base, 0) / M.length), dx: v ? pct(v.hit, v.n) : 0, f }; }).filter(Boolean);
const before = m => { const k = m.log.findIndex(q => q.k === 'tx' && !(CR.dxNeed(m.c).find(n => n.k === q.id) || {}).sup); return k < 0 ? m.log : m.log.slice(0, k); };
/** how the class went about patient k */
const tally = k => {
  const id = H.ids[k], c = any(id), M = Object.values(marksOf(k)).filter(m => m && !m.none), n = M.length; if (!isDx(id)) return { id, c, n, steps: c.steps.map((s, i) => [s.ok, ...s.no].map((o, j) => ({ n: o[1], why: o[2], ok: !j, c: M.filter(m => m.steps[i].pick === j).length }))) };
  const Tx = CR.dxSet(c).tx, first = {}, ever = {}, look = {}; for (const [p, a] of Object.entries(H.A[k] || {})) { if (!H.P.has(p)) continue; const log = CR.dxLog(a.x.L || []), tx = log.filter(q => q.k === 'tx'); if (tx[0]) first[tx[0].id] = (first[tx[0].id] || 0) + 1; for (const t of new Set(tx.map(q => q.id))) ever[t] = (ever[t] || 0) + 1; for (const t of new Set(before({ c, log }).filter(q => q.k !== 'tx').map(q => q.id))) look[t] = (look[t] || 0) + 1; }
  return { id, c, n, T: Tx, ever, look, first: Object.entries(first).sort((a, b) => b[1] - a[1]).map(([t, m]) => ({ k: t, n: Tx[t].n, c: m, t: CR.dxTx(c, t) })), idle: n - Object.values(first).reduce((a, b) => a + b, 0), keys: c.key.map((q, i) => ({ id: q.split('>')[0], c: M.filter(m => m.keys[i].ok).length })), steps: CR.dxNeed(c).map((s, i) => ({ k: s.k, do: s.do, n: Tx[s.k].full, c: M.filter(m => m.steps[i].ok).length })) };
};
/** the votes on patient k: a = the first, b = after talking */
const poll = k => { const D = CR.dxVotes(CR.DX[H.ids[k]]); if (!D) return null; const right = D.findIndex(d => d.id === H.ids[k]), a = D.map(() => 0), b = D.map(() => 0); let n = 0, m = 0, sure = 0; for (const p of folk()) { const v = (H.V[k] || {})[p.p], w = (H.V2[k] || {})[p.p]; if (v && D[v.x]) { a[v.x]++; n++; if (v.x !== right && v.c === 2) sure++; } if (D[w]) { b[w]++; m++; } } return { right, n, m, sure, hit: a[right], hit2: b[right], rows: D.map((d, i) => ({ i, n: d.n, a: a[i], b: b[i], ok: i === right })).filter(r => r.a || r.b) }; };
/** where most of the class went wrong with patient k, for the teacher's summary: [share, words] */
const worst = k => { const t = tally(k); if (!t.n) return null; if (!isDx(t.id)) return t.steps.map(S => [100 - pct(S[0].c, t.n), `${S[0].n} ไม่ถูกตั้งแต่ครั้งแรก`]).sort((a, b) => b[0] - a[0])[0]; return [...t.keys.map(q => [100 - pct(q.c, t.n), `ไม่ได้ดู ${CR.dxName(t.c, q.id)} ก่อนรักษา`]), ...t.steps.map(q => [100 - pct(q.c, t.n), `${t.T[q.k].n} ไม่ได้ให้ หรือผิดจังหวะ`]), ...Object.entries(t.ever).filter(([q]) => CR.dxTx(t.c, q).cls === 'h').map(([q, n]) => [pct(n, t.n), `ให้ ${t.T[q].n} แล้วแย่ลง`])].sort((a, b) => b[0] - a[0])[0]; };

/* ---------- turning the pages ---------- */
/** what the server says about the room now */
const took = a => { if (!H || !a.s) return; H.s = a.s; H.v = a.s.v; if (a.s.ph === 'play') H.S[a.s.k] = a.s.secs; H.sum = null; render(); };
const ask = o => CR.roomCall(Object.assign({ r: H.r, key: H.key }, o)).then(took), put = o => ask({ a: 'put', x: o }).catch(trouble), trouble = e => { if (H) { H.bad = 3; H.jam = e.code === 'jam'; lost(); } };
const go = async (ph, k, o) => { if (busy || !H) return; busy = true; const b = page.querySelector('.bar .go'); if (b) b.disabled = true; try { await ask(Object.assign({ a: 'go', ph, k, was: H.s.ph + H.s.k, x: Object.assign({ re: null, ask: null, call: null, q: null }, H.s.tm && (ph === 'rank' || ph === 'end') ? { tm: calm() ? null : teams(k).map(t => [t.g, t.avg, t.place]) } : {}) }, o)); } catch (e) { trouble(e); if (b) b.disabled = false; } busy = false; };
/** the second half of a double click must not turn the next page as well: a round would be over before it began */
const soon = () => performance.now() - turned < 700;
/** the one big button, the space bar and the clicker all do this. What lies in front is put away first */
const next = () => {
  if (!H || !H.s || soon()) return; if (H.sheet || H.cmp) { H.sheet = H.cmp = false; return render(); } if (over.firstChild) return shut(); const { ph, k } = H.s, q = x().ask;
  if (q && ph !== 'play') { turned = performance.now(); return put({ ask: q.open ? null : Object.assign({}, q, { open: 1 }) }); } if (talking()) return put({ re: { k, till: now() - 1 } });
  if (ph === 'lobby') { if (H.P.size) go('play', H.S.filter(Boolean).length); } else if (ph === 'play') go('look', k); else if (ph === 'look') go('show', k, { rank: rankRows(k) }); else if (ph === 'show') lastOne() ? finish() : calm() ? go('play', k + 1) : go('rank', k, { rank: rankRows(k) }); else if (ph === 'rank') go('play', k + 1);
};
/** a class without places: nobody hears who is first. It is kept with the room, so the remote and the phones know it too */
const calm = () => !!x().calm, calmer = on => { shut(); store.set('teach.calm', on || null); put({ calm: on ? 1 : null }); };
/** the podium, now or because everybody has been treated. Place 0 = there are no places in this class */
const finish = () => { const R = rankRows(H.s.k, true); if (calm()) for (const p in R) R[p][0] = R[p][4] = R[p][5] = 0; go('end', H.s.k, { rank: R, stat: stat() }); };
/** one line for the teacher's own history (past.js), numbers only. Written again when somebody says what they thought of the class */
const diary = () => { if (!H || H.remote || !H.s || H.s.ph !== 'end' || H.bot.size || !T.pastAdd) return; const ks = H.S.map((_, i) => i).filter(i => H.S[i]), L = ks.map(k => { const M = Object.values(marksOf(k)).filter(m => m && !m.none), v = poll(k), w = worst(k); return M.length ? { id: H.ids[k], n: M.length, done: pct(M.filter(m => m.done).length, M.length), dx: v && v.n ? pct(v.hit, v.n) : null, dx2: v && v.m ? pct(v.hit2, v.m) : null, avg: Math.round(M.reduce((a, m) => a + m.base, 0) / M.length), w: w && w[0] ? `${w[1]} ${w[0]}%` : '' } : null; }).filter(Boolean), U = H.rate[0], nu = Object.values(U).reduce((a, v) => a + v, 0); if (L.length && folk().length) T.pastAdd({ r: H.r, d: H.t0, n: folk().length, L, use: [nu ? +(Object.entries(U).reduce((a, [v, m]) => a + v * m, 0) / nu).toFixed(1) : 0, nu], hard: [1, 2, 3].map(i => H.rate[1][i] || 0) }); };
/** a minute to talk, plus what the phones need to hear of it */
const talk = () => { if (soon()) return; turned = performance.now(); put({ re: { k: H.s.k, till: Math.round(now() + 61000 + Math.max(1200, H.P.size * 22) * 1.2) } }); };
/** no net, and thirty students are looking at the screen: the class goes on with this one screen, from the patient it was at (desk.js). The room waits, the first page leads back into it */
const alone = () => { const ids = H.ids.slice(H.s ? H.s.k : 0); quit('full'); T.desk(ids); };
const lost = () => { let q = hall.querySelector('.lost'); const t = !H || H.bad <= 2 && !H.jam ? '' : H.jam ? 'เน็ตนี้แน่นเกินไป แชร์เน็ตมือถือให้เครื่องนี้แทนได้ ห้องยังอยู่' : 'เน็ตหลุด กำลังต่อใหม่ ห้องยังอยู่'; if (!t) { if (q) q.remove(); return; } if (!q) hall.append(q = el('div.lost', {}, el('span', {}, ''), H.remote || !H.s || H.s.ph === 'end' ? '' : btn('สอนต่อแบบจอเดียว ไม่ใช้เน็ต', alone))); if (q.firstChild.textContent !== t) q.firstChild.textContent = t; };

/* ---------- moving pictures ---------- */
/** a canvas that fills its box. want = about how many game pixels high */
const art = (want, draw, o = {}) => { const c = el('canvas'), box = el('div.art' + (o.cls ? '.' + o.cls : ''), {}, c); arts.push({ box, c, x: c.getContext('2d'), want, draw }); if (o.click) c.onclick = e => { const r = c.getBoundingClientRect(), a = arts.find(q => q.c === c); o.click((e.clientX - r.left) / r.width * a.W, (e.clientY - r.top) / r.height * a.H, e); }; return box; };
let last = 0; const frame = t => {
  requestAnimationFrame(frame); if (!H && !T.moving || t - last < 30) return; last = t; G.t = t / 1000; G.beat = CR.A.beat ? CR.A.beat() : G.t * CR.BPM / 60; if (H) { clock(); if (!H) return; }
  for (const a of arts) { if (!a.box.isConnected) continue; const w = a.box.clientWidth, h = a.box.clientHeight; if (!w || !h) continue; const z = Math.max(1, Math.round(h * dpr / (typeof a.want === 'function' ? a.want(a.box) : a.want))), W = Math.ceil(w * dpr / z), Hh = Math.ceil(h * dpr / z); if (a.W !== W || a.H !== Hh || a.z !== z) { Object.assign(a, { W, H: Hh, z }); a.c.width = W * z; a.c.height = Hh * z; a.c.style.width = W * z / dpr + 'px'; a.c.style.height = Hh * z / dpr + 'px'; } a.x.setTransform(z, 0, 0, z, 0, 0); a.x.imageSmoothingEnabled = false; G.onto(a.x, W, Hh, () => a.draw(W, Hh), z); }
};
const cutName = (n, w) => { let s = n; while (s.length > 1 && G.tw(s, true, G.sm) > w) s = [...s].slice(0, -1).join(''); return s.replace(/[เแโใไ]$/, ''); }, jump = p => { const t = (performance.now() - p.hop) / 520; return t < 1 ? Math.sin(t * Math.PI) * 15 : 0; };
/** everybody who has come in, in rows in front of the hospital. sky = how much of the picture is above the ground: less of it when many have come.
    A big crowd has no names under it, only over whoever has just come in or hops */
const place = (n, W, Hh, sky, names) => { const gap = names ? 40 : n > 160 ? 17 : 23, per = Math.max(3, Math.floor((W - 24) / gap)), lines = Math.ceil(n / per), y0 = Math.round(Hh * sky) + 44, step = Math.min(names ? 54 : 27, (Hh - 16 - y0) / Math.max(1, lines - 1)), left2 = (W - Math.min(n, per) * gap) / 2; return { hz: y0 - 44, gap, ok: y0 < Hh - 14 && (lines < 2 || step >= (names ? 45 : n > 160 ? 14 : 21)), at: i => { const r = Math.floor(i / per); return { x: left2 + gap / 2 + (i % per) * gap + (lines < 2 ? 0 : r % 2 ? gap * .22 : -gap * .22), y: y0 + r * step }; } }; };
/** as close as it goes with everybody in the picture, and with the names if they can still be read from the back */
let crowd = [.4, true]; const roomy = box => { const n = Math.max(1, H.P.size), w = box.clientWidth * dpr, h = box.clientHeight, z0 = Math.max(1, Math.round(h * dpr / 215)), read = innerWidth < 760 ? dpr : dpr * 1.5; for (const names of n > 60 ? [false] : [true, false]) for (let z = z0; z > 0 && (!names || z >= read); z--) for (const sky of [.4, .3, .2]) if (place(n, w / z, h * dpr / z, sky, names).ok) { crowd = [sky, names]; return h * dpr / z; } crowd = [.2, false]; return h * dpr; };
const lobbyArt = (W, Hh) => {
  const L = folk(), [sky, names] = crowd, { hz, at, gap } = place(Math.max(1, L.length), W, Hh, sky, names), t = performance.now(); CR.front(hz, { dawn: 1 }); if (!L.length) { CR.team().forEach((q, i) => CR.stand(q.look, W / 2 + (i - 1) * 30, hz + 50, { step: 0 })); G.bubble('รอนักศึกษาสแกนเข้ามา', W / 2 - 70, hz - 26, 140, { b: true, tx: W / 2 }); return; }
  /* the resident has time for them while the others come in: a word about the practice patient on their phones */
  if (!H.S.length && L.length > 2 && hz > 60) { const t2 = G.t % 11; CR.stand(CR.CAST.bob.l, W / 2, hz + 20, { step: 0, face: t2 < 5 ? { eyes: 'half', mouth: 'smile' } : undefined }); if (t2 < 5) { const say = 'ว่างอยู่ กดซ้อมมือกับพี่ได้', w = G.tw(say, true) + 20; G.bubble(say, W / 2 - w / 2, hz - 57, w, { b: true, tx: W / 2 }); } }
  L.forEach((p, i) => { const q = at(i), age = (t - p.born) / 1000, drop = p.born && age < .45 ? -(1 - G.ease.bounce(age / .45)) * 90 : 0, up = jump(p); p.x = p.W === W ? p.x + (q.x - p.x) * .2 : q.x; p.y = p.W === W ? p.y + (q.y - p.y) * .2 : q.y; p.W = W; G.g.globalAlpha = .25; G.rect(p.x - 9, p.y - 1, 18, 3, K); G.g.globalAlpha = 1; CR.stand(p.look, p.x, p.y + drop - up, { face: up > 2 ? { eyes: 'happy', mouth: 'laugh' } : undefined, step: 0 }); });
  L.forEach(p => { const hot = p.born && t - p.born < 2600 || p.hop && t - p.hop < 1200; if (names || hot) G.txt(hot ? p.n : cutName(p.n, gap + 1), p.x, p.y + 10, { al: 'c', b: true, s: G.sm, c: hot ? '#ffcf4a' : '#fff', o: K }); });
};
/** the same people while they work: whoever is done walks over to the right. ok(p) = done, id = what they are done with */
const raceArt = (ok, id, when = () => 0) => (W, Hh) => {
  const L = folk(), B2 = L.filter(p => !ok(p)), D = L.filter(ok).sort((a, b) => when(a) - when(b)), mid = Math.round(W * .52); G.rect(0, 0, W, Hh, '#a9d8d6'); for (let i = 0; i < W; i += 16) G.rect(i, 0, 1, Hh, '#97cac9'); for (let y = 0; y < Hh; y += 16) G.rect(0, y, W, 1, '#97cac9'); G.rect(mid, 0, W - mid, Hh, '#8fd3a4'); G.rect(mid - 1, 0, 2, Hh, K);
  const lay = (A, x0, w) => { const rows = Math.max(1, Math.min(3, Math.floor(Hh / 24))), per = Math.ceil(A.length / rows), gap = Math.min(26, (w - 18) / Math.max(1, per)); A.forEach((p, i) => { const r = i % rows, c = Math.floor(i / rows); p.tx = x0 + 12 + c * gap + r * 5; p.ty = 42 + r * Math.min(18, (Hh - 48) / rows) + (rows === 1 ? 4 : 0); }); }; lay(B2, 0, mid); lay(D, mid, W - mid);
  for (const p of L.slice().sort((a, b) => (a.ty || 0) - (b.ty || 0))) { if (p.rx === undefined || p.rk !== id) { p.rx = p.tx; p.ry = p.ty; p.rk = id; } const dx = p.tx - p.rx, on = Math.abs(dx) > 1.5; p.rx += on ? Math.sign(dx) * Math.min(Math.abs(dx), 3.4 + Math.abs(dx) * .04) : dx; p.ry += (p.ty - p.ry) * .2; CR.stand(p.look, p.rx, p.ry, { dir: on ? dx > 0 ? 'r' : 'l' : 'd', step: on ? CR.STEPS[Math.floor(G.t * 9) % 4] : 0, face: ok(p) ? { eyes: 'happy', mouth: 'laugh' } : undefined }); }
};
/** two and two, talking it over. Whoever has voted again gets a green mark. As close as it goes without anybody standing on somebody else's head */
const pairs = (W, Hh) => { const n = Math.max(1, Math.floor(H.P.size / 2)), w = 62, per = Math.max(1, Math.floor((W - 16) / w)), rows = Math.ceil(n / per), hz = Math.round(Hh * (rows > 3 ? .16 : .24)), step = Math.min(58, (Hh - hz - 62) / Math.max(1, rows - 1)); return { n, w, per, rows, hz, step, ok: rows < 2 || step >= 44 }; };
const near = box => { const w = box.clientWidth * dpr, h = box.clientHeight * dpr; for (let z = Math.max(1, Math.round(h / (innerWidth < 760 ? 170 : 210))); z > 0; z--) if (z === 1 || pairs(w / z, h / z).ok) return h / z; return h; };
const talkArt = (W, Hh) => {
  const L = folk(), V2 = H.V2[H.s.k] || {}, { n, w, per, rows, hz, step } = pairs(W, Hh), left2 = (W - Math.min(n, per) * w) / 2, late = []; CR.front(hz, { dawn: 1 });
  for (let i = 0; i < n; i++) {
    const r = Math.floor(i / per), cx = left2 + w / 2 + (i % per) * w, y = hz + 50 + (rows < 2 ? (Hh - hz) * .16 : r * step), beat = Math.floor(G.t * .7 + i * .37), T3 = [[L[i * 2], -14, 'r', 0], [L[i * 2 + 1], 14, 'l', 0]]; if (i === n - 1 && L.length % 2 && L.length > 1) T3.unshift([L[L.length - 1], 0, 'd', -13]);
    T3.forEach(([p, dx, dir, dy], j) => { if (!p) return; const X0 = cx + dx, Y = y + dy, me = beat % T3.length === j; G.g.globalAlpha = .25; G.rect(X0 - 9, Y - 1, 18, 3, K); G.g.globalAlpha = 1; CR.stand(p.look, X0, Y - (me ? Math.abs(Math.sin(G.t * 7 + i)) * 2 : 0), { dir, step: 0, face: me ? { eyes: 'open', mouth: 'o' } : undefined }); if (V2[p.p] !== undefined) late.push([X0 + (dir === 'l' ? 8 : -8), Y - 36]); });
    const [p, dx, , dy] = T3[beat % T3.length]; if (p && L.length > 1 && (rows < 3 || (beat + i) % 3 === 0)) { const b = cx + dx * 1.3, t = ['?', '!', '...', '?!'][(beat + i) % 4], bw = Math.max(13, G.tw(t, true) + 8); G.box(b - bw / 2, y + dy - 54, bw, 14, '#ffffff'); G.txt(t, b, y + dy - 43, { al: 'c', b: true, c: K }); }
  }
  for (const [a, b] of late) { G.disc(a, b, 5, K); G.disc(a, b, 4, '#4cc86a'); G.rect(a - 2, b, 1, 1, '#fff'); G.rect(a - 1, b + 1, 1, 1, '#fff'); G.rect(a, b, 1, 1, '#fff'); G.rect(a + 1, b - 1, 1, 1, '#fff'); G.rect(a + 2, b - 2, 1, 1, '#fff'); }
};
/** the patient, as large as fits. look = how they are now, when that has changed */
const bedArt = (id, look) => (W, Hh) => {
  const c = any(id), s = clone(look ? look() : c.st), k = Math.max(.6, Math.min(1.9, Math.round((Hh - 6) / 128 * 20) / 20)), L = { W, H: Hh, k, top: 0, bot: Hh, th: 0, cx: Math.round(W * .5), hz: Math.round(Hh / 2 - 65 * k + 26 * k), neck: Math.round(Hh / 2 - 64 * k + 44 * k) }; CR.place(c.at, L.hz, G.t, .5); if (c.on) s.on = CR.extras[c.on]; const C2 = { C: c, s, L };
  try { if (c.back) CR.extras[c.back](C2, L, 0, 0, G.t); if (c.draw) CR.extras[c.draw](C2, L, 0, 0, G.t, 'pick'); else CR.patient(L, isDx(id) ? { look: c.look, at: 'resus', bed: { korat: '#c98f3a', lovely: '#b98ad1', labor: '#d9708f' }[c.at] } : c, isDx(id) ? Object.assign({ lie: 'bed' }, s) : s, G.t); if (c.front) CR.extras[c.front](C2, L, 0, 0, G.t, 'pick'); } catch (_) { CR.patient(L, { look: c.look, at: 'resus' }, { lie: 'bed' }, G.t); }
};
/** the first three up there, and everybody else in front of them. Whoever taps the phone jumps */
const podArt = (W, Hh) => {
  const L = table(H.s.k), hz = Math.round(Hh * .5), g = Hh - 12, big = cl(Hh / 260, .5, 1.1), low = L.length < 4 ? 0 : L.length - 3 > W / 15 ? 46 : 34; CR.front(hz, { dawn: 1 }); [[1, -1, .065, '#c3cde2'], [0, 0, .15, '#ffcf4a'], [2, 1, 0, '#d98a4a']].forEach(([i, side, h2, col]) => { const r = L[i]; if (!r) return; const bw = Math.min(82, W / 3.6), X0 = W / 2 + side * (bw + 4), top = g - low - Math.round(Math.max(46, Hh * .16) + Hh * h2), wait = [1.6, .8, .1][i], e = cl((G.t - parts.t0 - wait) / .4); if (e <= 0) return; const y = Hh - (Hh - top) * G.ease.out(e); G.box(X0 - bw / 2, y, bw, Hh - y + 6, col, { hi: '#fff', lo: G.C ? '#00000033' : col }); G.txt(String(r.place), X0, y + 34, { al: 'c', b: true, s: 2, c: '#fff', o: K }); G.txt(num(r.total), X0, y + 52, { al: 'c', b: true, c: K }); const k = Math.min(big * (i ? .74 : .86), (top - 22) / 141), hop = Math.abs(Math.sin((G.beat + i * .3) * Math.PI)) * (i ? 3 : 7); CR.doll(G.g, r.look, { face: { eyes: i ? 'happy' : 'star', mouth: 'laugh', blush: 1 } }, { aL: [2.4, .5], aR: [2.4, .5] }, X0, y - 91 * k - hop, k); G.txt(cutName(r.n, bw + 6), X0, y - 141 * k - hop, { al: 'c', b: true, c: '#fff', o: K }); });
  const rest = L.slice(3).map(r => H.P.get(r.p)).filter(Boolean), rows = rest.length > W / 15 ? 2 : 1, per = Math.ceil(rest.length / rows), gap = Math.min(26, (W - 26) / Math.max(1, per - .5)); rest.forEach((p, i) => { const r = i % rows, X0 = W / 2 + (Math.floor(i / rows) - (per - 1) / 2 + (rows > 1 ? r * .5 - .25 : 0)) * gap, up = jump(p); p.px = X0; p.py = Hh + 8 - (rows - 1 - r) * 12; CR.stand(p.look, X0, p.py - up - Math.abs(Math.sin((G.beat + i * .37) * Math.PI)) * 2, { dir: 'u', step: 0 }); }); for (const p of rest) if (p.hop && performance.now() - p.hop < 1200) G.txt(p.n, p.px, p.py - 44, { al: 'c', b: true, s: G.sm, c: '#ffcf4a', o: K });
  if (parts.bits) for (const b of parts.bits) { const t = G.t - parts.t0 - 2; if (t < 0) break; const y = -10 + t * b.v - b.d * 90; if (y > Hh) continue; G.rect(b.x * W + Math.sin(t * 3 + b.d * 9) * 7, y, 3, 2 + Math.round(Math.abs(Math.sin(t * 6 + b.d * 7)) * 2), b.c); }
};

/* ---------- pieces of pages ---------- */
const btn = (t, fn, cls = '.txt') => el('button' + cls, { type: 'button', onclick: fn }, t);
const sound = () => { const b = btn(CR.A.on ? 'ปิดเสียง' : 'เปิดเสียง', () => { CR.A.unlock(true); CR.A.toggle(); store.set('teach.mute', !CR.A.on); b.textContent = CR.A.on ? 'ปิดเสียง' : 'เปิดเสียง'; }); return b; }, full = () => document.fullscreenEnabled ? btn('เต็มจอ', () => { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {}); }) : '';
/** the line at the bottom: the room's number (touch it for the QR), the tools, what belongs to this page, and the one big button */
const bar = (main, ...more) => el('div.bar', {}, H.s.ph === 'lobby' ? '' : el('button.txt.room', { type: 'button', 'aria-label': `ห้อง ${H.r} เปิด QR`, onclick: qrBox }, 'ห้อง ', el('b.num', {}, H.r)), btn('เครื่องมือ', tools), ...more, !H.remote && !H.sheet && !H.cmp && ['look', 'show', 'rank'].includes(H.s.ph) ? T.pics.button(H.ids[H.s.k]) : '', parts.fb = el('button.txt.fb', { type: 'button', hidden: true, onclick: questions }), parts.ok = el('span.ok', { hidden: true }), !main ? '' : main.nodeType ? main : btn(main, next, '.go'));
const qr = px => { const M = window.QR(`${HOST}?room=${H.r}`), z = Math.max(2, Math.floor(px * dpr / 29)), c = el('canvas', { role: 'img', 'aria-label': 'QR ของห้อง ' + H.r }); c.width = c.height = 29 * z; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#000'; M.forEach((r, i) => r.forEach((v, j) => { if (v) g.fillRect(j * z, i * z, z, z); })); c.style.width = c.style.height = 29 * z / dpr + 'px'; return c; };
/** a bar as long as `to` percent, that grows from where it was when this page was last drawn */
const track = (key, to, tag = 'i') => { const e = el(tag, { style: `width:${wide[key] || .5}%` }), w = Math.max(.5, to); if (wide[key] !== w) setTimeout(() => { e.style.width = w + '%'; }, 40); wide[key] = w; return e; };
const bars = (L, n, o = {}) => { const top = Math.max(1, ...L.map(q => q.c)); return el('div.bars', {}, L.map(q => el('div' + (q.cls ? '.' + q.cls : ''), {}, el('b', {}, q.n, q.why && o.why ? el('span', { style: 'display:block;font-weight:400;text-align:left' }, q.why) : ''), track((o.id || '') + q.n, q.c / top * 100), el('span', {}, o.pct ? pct(q.c, n) + '%' : String(q.c))))); };
/** the votes. open = names shown, mark = the right one first and in black, max = how many lines */
const ballots = (v, { open, mark, max = 6 }) => {
  const two = v.m > 0, by = r => two ? r.b : r.a, top = Math.max(1, ...v.rows.flatMap(r => [r.a, r.b])), L = v.rows.slice().sort((a, b) => (mark ? b.ok - a.ok : 0) || by(b) - by(a) || b.a - a.a || a.i - b.i); if (mark && !L.some(r => r.ok)) L.unshift({ i: v.right, n: CR.dxVotes(CR.DX[H.ids[H.s.k]])[v.right].n, a: 0, b: 0, ok: true });
  return el('div.bars' + (two ? '.after' : ''), {}, L.slice(0, max).map((r, i) => el('div' + (mark && !r.ok ? '.off' : ''), {}, open ? el('b', {}, r.n) : el('b.shut', { 'aria-label': 'ปิดชื่อไว้' }, el('span', { style: `width:${[82, 64, 74, 52, 68, 58][i % 6]}%` })), two ? el('i.two', {}, track('w' + r.i, r.a / top * 100, 'u'), track('v' + r.i, r.b / top * 100, 'u')) : track('v' + r.i, r.a / top * 100), el('span', {}, two ? `${r.a} → ${r.b}` : String(r.a)))));
};

/* ---------- the pages of a class ---------- */
/** the patients that went worst, three at most: fewer than 70% got everything, or named it */
/** three ways to go on at home after patients ks: what went wrong, somebody new with the same complaint (can they do it with a patient they have not seen), and all of
    it for whoever was not there */
const onward = (ks, bad) => {
  const ids = ks.map(k => H.ids[k]), S = [...new Set(ids.filter(id => isDx(id) && !CR.isOwn(id)).map(id => CR.dxSet(any(id))))], each = Math.max(1, Math.floor(4 / (S.length || 1))), fresh = S.flatMap(s => CR.rng(+H.r || 1).mix(s.ids.filter(id => !H.ids.includes(id))).slice(0, each)).slice(0, 5), sets = S.map(s => s.n).join(', ');
  const go = (L, name, t, sub) => el('button', { type: 'button', onclick: () => { quit(); T.assign(L, 'home', name.slice(0, 60)); } }, el('b', {}, t), el('span', {}, sub));
  return [el('h3.noprint', { style: 'margin:28px 0 6px' }, 'ให้ทำต่อเป็นการบ้าน'), el('div.onward.noprint', {}, bad.length ? go(bad.slice(), 'ทบทวน: ' + T.nameOf(bad), `${bad.length} คนที่พลาดมากสุด`, 'ทำซ้ำจนได้') : '', fresh.length ? go(fresh, 'ลองคนใหม่: ' + sets, `คนไข้ใหม่ ${fresh.length} คน อาการเดียวกัน`, 'ดูว่าใช้กับคนที่ไม่เคยเห็นได้ไหม') : '', go(ids, 'สำหรับคนที่ขาด: ' + T.nameOf(ids), 'ทั้งชุดนี้', 'ให้คนที่ขาดเรียน'))];
};
const weak = ks => ks.map(k => { const M = Object.values(marksOf(k)).filter(m => m && !m.none), v = poll(k), a = M.length ? pct(saved(k), M.length) : 100; return [v && v.n ? (a + pct(v.hit, v.n)) / 2 : a, H.ids[k]]; }).filter(q => q[0] < 70).sort((a, b) => a[0] - b[0]).slice(0, 3).map(q => q[1]);
const SUM = ['คนไข้', 'รักษาครบ', 'ทายโรคถูก', 'เฉลี่ย', 'พลาดบ่อยสุด'];
/** what gives patient c away, as a picture of z screen pixels per game pixel, and in words */
const tell = (c, k) => CR.DXEX[k] ? CR.dxEx(c, k)[1] : k === 'dtx' ? `DTX ${CR.dxLab(c, 'dtx').t}` : CR.dxLab(c, k).r || CR.dxLab(c, k).t;
const shot = (c, k, z) => k === 'ask' ? pic(66, 60, z, () => { G.rect(0, 0, 66, 60, c.by && c.by.bg || '#fff'); CR.bust(G.g, (c.by && c.by.l) || c.look, { face: { eyes: 'open', mouth: 'o' } }, 0, 0, 66, 60, 1.1); }) : CR.DXEX[k] ? pic(66, 60, z, () => CR.lens(c, k, 0, 0, 66, 60, 2.2, 0)) : k === 'dtx' ? pic(124, 118, z * 60 / 118, () => CR.doc(c, k, -28, 0, 180, 118, 9, 1)) : pic(180, 118, z * 60 / 118, () => CR.doc(c, k, 0, 0, 180, 118, 9, 1));
const PAGE = {
  lobby() {
    const px = Math.min(innerWidth * (innerWidth < 760 ? .34 : .3), innerHeight * (innerWidth < 760 ? .24 : .46 - (!H.s.tm ? 0 : H.s.tm > 8 ? .11 : H.s.tm > 4 ? .08 : .04))); parts.n = el('span', {}, ''); music('title', 2); hall.className = 'lob'; const b = el('span.bots', { hidden: !H.bot.size }, 'มีนักศึกษาจำลอง ', btn('เอาออก', () => B.leave()));
    return [el('div.body', {}, el('div.in', {}, el('p.m', {}, H.S.length ? 'ใครยังไม่เข้า สแกนได้เลย' : 'สแกนด้วยกล้องมือถือ'), qr(px), el('p', {}, `หรือเข้า ${SITE}/${H.r}`), el('p.x', {}, H.r), parts.tm = H.s.tm ? el('p.tms', {}) : ''), art(roomy, lobbyArt, { click: boot })), bar(H.S.length ? 'เริ่มต่อ' : 'เริ่ม', full(), parts.n, b)];
  },
  play() {
    const s = H.s, c = any(H.ids[s.k]); parts.clock = el('p.x', {}, ''); parts.n = el('p.m', {}, ''); parts.fill = el('i', {}); hall.className = 'ply'; music('siren', 2); X().doors(); parts.beep = 0;
    return [el('div.body', {}, el('div.in', {}, el('div', {}, el('p', {}, H.ids.length > 1 ? `คนไข้คนที่ ${s.k + 1} จาก ${H.ids.length}` : 'คนไข้ของห้องนี้'), el('p.l', {}, came(c)), el('p', {}, c.say), c.vit ? VIT(c.vit) : ''), el('div', {}, parts.clock, parts.n, el('div.prog', {}, parts.fill))), art(190, bedArt(H.ids[s.k])), art(innerWidth < 760 ? 64 : 72, raceArt(p => H.A[s.k] && H.A[s.k][p.p], 'k' + s.k, p => H.A[s.k][p.p].t), { cls: 'strip' })), bar('จบรอบนี้', btn('เพิ่ม 30 วินาที', () => { H.kept[s.k] = 1; ask({ a: 'more', secs: 30 }).catch(trouble); }))];
  },
  /* votes and answers still come in while this page is up. Only the graphs are drawn again then (parts.draw), never the buttons: one that is replaced under
     the finger does not get its click */
  look() {
    const k = H.s.k, id = H.ids[k], c = any(id), re = !!again(), most = innerHeight > 880 ? 5 : innerHeight > 600 ? 4 : 3; hall.className = 'two'; music('calm', 1); X().slam(); parts.n = el('p.m', {}, ''); const head = el('div.head', {}, el('p.l', {}, `${came(c)}: ห้องนี้ทำอะไร`), parts.n);
    if (!isDx(id)) { const live = el('div.live'); parts.draw = () => { const t = tally(k); live.replaceChildren(...t.steps.slice(0, 5).map((S, i) => el('div.col', {}, el('h3', {}, t.steps.length > 1 ? `ขั้นที่ ${i + 1} เลือกอะไรก่อน` : 'เลือกอะไรก่อน'), bars(CR.rng(i + id.length * 7).mix(S).map(q => ({ n: q.n, c: q.c })), t.n, { id: 's' + i })))); }; parts.draw(); return [el('div.body', {}, head, live), bar('เฉลย')]; }
    const cnt = el('span'), box = el('div'), note = el('p', { style: 'margin-top:12px' }), first = el('div'), seen = el('div'), show = btn('เปิดชื่อโรค', () => { H.open[k] = 1; show.hidden = true; parts.draw(); }), chat = btn('คุยกับเพื่อน 1 นาที แล้วโหวตใหม่', talk, '.do');
    /* names stay covered until the class has talked: whoever sees the graph first goes with the crowd (Perez 2010). Nothing here says which one is right */
    parts.draw = () => {
      const t = tally(k), v = poll(k), ways = v.rows.filter(r => r.a >= Math.max(1, v.n * .08)).length, best = Math.max(0, ...v.rows.map(r => r.a)), split = v.n > 2 && best < v.n * .8; cnt.textContent = re ? 'ก่อนคุย → หลังคุย' : `โหวตแล้ว ${v.n} คน`; box.replaceChildren(v.n ? ballots(v, { open: H.open[k] || re }) : el('p.dim', {}, 'กำลังรอโหวตจากมือถือ')); note.textContent = !v.n ? '' : re ? 'ใครเปลี่ยนใจ เพราะเพื่อนพูดว่าอะไร' : split ? `เสียงแตก ${ways} ทาง ลองให้คุยกันก่อนเฉลย` : 'ตอบตรงกันเกือบทั้งห้อง'; show.hidden = !v.n || re || !!H.open[k]; chat.hidden = !v.n || re;
      first.replaceChildren(bars(t.first.slice(0, most).map(q => ({ n: q.n, c: q.c })).concat(t.idle ? [{ n: 'ยังไม่ได้ให้อะไร', c: t.idle, cls: 'off' }] : []), t.n, { id: 'f' })); seen.replaceChildren(bars(CR.DXKEYS.concat(CR.DXTESTS).map(q => ({ n: CR.dxName(t.c, q), c: t.look[q] || 0 })).sort((a, b) => b.c - a.c).slice(0, most), t.n, { pct: 1, id: 'e' }));
    }; parts.draw();
    return [el('div.body', {}, head, el('div.col', {}, el('h3.ends', {}, 'คิดว่าเป็นอะไร', cnt), box, note, el('div.acts', {}, show, chat)), el('div.col', {}, el('h3', {}, 'ให้อะไรเป็นอย่างแรก'), first, el('h3', { style: 'margin-top:18px' }, 'ตรวจอะไรก่อนรักษา'), seen)), bar('เฉลย')];
  },
  talk() {
    hall.className = 'ply tlk'; X().siren(1, .1); music('story', 1); parts.clock = el('p.x', {}, ''); parts.n = el('p.m', {}, ''); parts.fill = el('i', {});
    return [el('div.body', {}, el('div.in', {}, el('div', {}, el('p.l', {}, 'คุยกับคนที่ตอบไม่เหมือนเรา'), el('p.m', { style: 'margin-top:14px' }, 'ถามเขาว่าตรวจเจออะไร ถึงคิดแบบนั้น แล้วโหวตใหม่')), el('div', {}, parts.clock, parts.n, el('div.prog', {}, parts.fill))), art(near, talkArt)), bar('พอแล้ว ดูผล')];
  },
  show() {
    const t = tally(H.s.k), c = t.c, v = poll(H.s.k); hall.className = 'two'; X().stamp(); music('calm', 1); const head = el('div.head', {}, el('p.l.red', {}, said(c)), el('p.m', {}, c.th || `${c.name} ${c.age || ''}`), el('p.said.m', {}, c.tip), H.s.note ? el('p.mynote', {}, el('b', {}, 'โน้ต '), H.s.note) : ''), more = bar(NEXT());
    if (!isDx(t.id)) return [el('div.body', {}, head, t.steps.map((S, i) => el('div.col', {}, el('h3', {}, t.steps.length > 1 ? `ขั้นที่ ${i + 1}` : 'ทำอะไรก่อน'), bars(S.map(q => ({ n: q.n, c: q.c, cls: q.ok ? '' : 'off', why: q.ok || !q.c ? '' : q.why })), t.n, { why: 1, id: 's' + i }))), el('div.col.wide', {}, el('p.dim', {}, 'อ้างอิง: ' + c.ref))), more];
    const wrong = Object.entries(t.ever).map(([k, n]) => ({ k, n, t: CR.dxTx(c, k) })).filter(q => q.t.cls === 'h').sort((a, b) => b.n - a.n).slice(0, t.steps.length > 3 ? 1 : 2), z = innerWidth > 1700 ? 3 : innerWidth > 900 ? 2 : 1.4;
    const clue = q => { const im = shot(c, q.id, z); return el('figure', { style: `--w:${im.style.width}` }, im, el('figcaption', {}, tell(c, q.id), el('b', {}, el('span.m', {}, pct(q.c, t.n) + '%'), ' ตรวจเจอ'))); };
    return [el('div.body', {}, head, el('div.col', {}, el('h3', {}, 'สิ่งที่ชี้'), el('div.clues', {}, t.keys.map(clue)), v && v.n ? [el('h3.ends', { style: 'margin-top:10px' }, 'คิดว่าเป็นอะไร', el('span', {}, v.m ? 'ก่อนคุย → หลังคุย' : v.sure ? `มั่นใจ แต่ไม่ใช่ ${v.sure} คน` : '')), ballots(v, { open: 1, mark: 1, max: innerWidth < 760 ? 5 : innerHeight > 880 ? 4 : 3 })] : [el('h3', { style: 'margin-top:10px' }, 'ให้อะไรเป็นอย่างแรก'), bars(t.first.slice(0, innerWidth < 760 ? 5 : innerHeight > 880 ? 4 : 3).map(q => ({ n: q.n, c: q.c, cls: q.t.cls === 'n' ? '' : q.t.cls === 'h' ? 'bad' : 'off' })), t.n, { id: 'f' })]),
      el('div.col', {}, el('h3.ends', {}, 'ลำดับรักษา', el('span', {}, 'ทำถูก')), el('ol.steps.pc', {}, t.steps.map(q => el('li', {}, el('div', {}, el('b', {}, t.steps.length > 3 ? t.T[q.k].n : q.n), el('span', {}, q.do)), el('b.num', {}, pct(q.c, t.n) + '%')))), wrong.map(w => el('p.red', { style: 'margin-top:8px' }, `${t.T[w.k].n} ${w.n} คน: ${w.t.say}`)))), more];
  },
  rank() {
    const k = H.s.k, L0 = table(k), old = k ? Object.fromEntries(table0(k - 1).map(r => [r.p, r.total])) : {}, top = Math.max(1, L0.length ? L0[0].total : 1), L = L0.slice(0, innerHeight < 640 ? 4 : 5), up = L0.slice(5).filter(r => r.up > 1).sort((a, b) => b.up - a.up)[0], n = done(k); hall.className = 'rnk'; music('story', 2); X().fan();
    const R2 = L.map(r => { const i = el('i', { style: `width:${(old[r.p] || 0) / top * 100}%` }); setTimeout(() => { i.style.width = r.total / top * 100 + '%'; }, 60); return el('div.r', {}, el('span.l', {}, String(r.place)), pic(36, 44, innerHeight > 950 ? 2.6 : 1.6, () => CR.stand(r.look, 18, 42, { face: { eyes: 'happy', mouth: 'laugh' } })), el('div', {}, el('b.m', {}, r.n), el('div.bar2', {}, i)), el('div.p', {}, el('b.m', {}, num(r.total)), el('div.dim', {}, `ได้ ${num(r.gain)}`))); });
    const Z = calm() ? [] : teams(k), ot = k && Z.length ? Object.fromEntries(teams(k - 1).map(t => [t.g, t.avg])) : {}, tt = Math.max(1, Z.length ? Z[0].avg : 1);
    if (Z.length) return [el('div.body.tmb', {}, el('div.top', {}, el('p.l', {}, `ห้องนี้ช่วยได้ ${saved(k)} จาก ${n} เตียง`)), el('div.teams', { style: `--n:${Z.length}` }, Z.map(t => { const i = el('i', { style: `width:${(ot[t.g] || 0) / tt * 100}%` }); setTimeout(() => { i.style.width = t.avg / tt * 100 + '%'; }, 60); return el('div', {}, el('b.num', {}, String(t.place)), el('b', {}, `ทีม ${t.g}`, el('span.dim', {}, `${t.n} คน`)), el('div.bar2', {}, i), el('b.num', {}, num(t.avg)), el('span.dim.num', {}, `ได้ ${num(t.gain)}`)); })),
      el('div.five', {}, el('h3', {}, 'รายคน'), L.map(r => el('div', {}, el('b.num', {}, String(r.place)), pic(24, 26, innerHeight > 950 ? 2 : 1.3, () => CR.stand(r.look, 12, 38, { face: { eyes: 'happy', mouth: 'laugh' } })), el('b', {}, r.n, el('span.dim', {}, `ทีม ${(H.P.get(r.p) || {}).g || ''}`)), el('b.num', {}, num(r.total)))), el('p.dim', {}, 'คะแนนทีมคือค่าเฉลี่ยของคนที่ส่ง'))), bar(`คนไข้คนที่ ${k + 2}`)];
    /* the class as a team first, then five names. Nobody is shown at the bottom: phones tell everybody their own place */
    return [el('div.body', {}, el('div.top', {}, el('p.l', {}, `ห้องนี้ช่วยได้ ${saved(k)} จาก ${n} เตียง`), up ? el('p.m', {}, `พุ่งสุด ${up.n} ขึ้น ${up.up} อันดับ`) : ''), R2), bar(`คนไข้คนที่ ${k + 2}`)];
  },
  end() {
    clearTimeout(H.pen); H.pen = setTimeout(diary, 1200); const k = H.s.k, L = table(k), [a, b] = beds(k), rest = H.ids.length - H.S.filter(Boolean).length, Z = calm() ? [] : teams(k), top = honours(k).top.slice(0, (innerHeight > 600 ? 6 : 4) - (Z.length ? 1 : 0)), tall = innerHeight > 950; hall.className = 'pod'; parts.t0 = performance.now() / 1000; music('dawn', 3); X().fan(); setTimeout(() => X().cheer && X().cheer(), 1700); const C2 = ['#e8344e', '#ffcf4a', '#ffffff', '#4cc86a', '#4a8fd6'], r = CR.rng(7); parts.bits = Array.from({ length: 90 }, () => ({ x: r(), v: 50 + r() * 50, d: r() * 3, c: r.pick(C2) }));
    return [el('div.body', {}, art(innerWidth < 760 ? 250 : 300, podArt), el('div.in', {}, el('p.l', {}, `ช่วยได้ ${a} จาก ${b} เตียง`), Z.length ? el('p.m.red.win', {}, `${Z.filter(t => t.place === 1).map(t => 'ทีม ' + t.g).join(' กับ ')} ชนะ เฉลี่ยคนละ ${num(Z[0].avg)}`) : '', el('p', {}, `${L.length} คน คนไข้ ${k + 1} คน ฉายาของทุกคนอยู่ในมือถือ`), el('ol', {}, top.map(q => el('li', {}, pic(34, 40, tall ? 2 : 1.3, () => CR.stand(q.look, 17, 39, { face: { eyes: 'happy', mouth: 'laugh' } })), el('div', {}, el('b.m', {}, CR.TITLES[q.t][0]), el('span', {}, q.n)), el('span.dim', {}, CR.TITLES[q.t][1](q.a, q.b))))))), bar(H.remote ? '' : rest ? btn(`เล่นต่อ เหลืออีก ${rest} คน`, () => { if (!soon()) go('lobby', k); }, '.go') : btn('เพิ่มคนไข้', () => { if (soon()) return; const q = store.get('teach.room') || { r: H.r, key: H.key, at: Date.now() }; clearTimeout(pullT); H = null; arts = []; hall.hidden = true; app.hidden = false; CR.A.music(null); T.more(q); }, '.go'), T.groups(H.ids.slice(0, k + 1)).length ? btn('ตารางเทียบ', () => { H.cmp = true; render(); }) : '', btn('รายงานคาบ', () => { H.sheet = true; render(); }), btn('ออกจากห้อง', () => { if (!soon()) quit(); }))];
  },
  /** the patients of this class side by side, as far as their answers are out */
  cmp() { hall.className = 'two desk2'; const G2 = T.groups(H.ids.slice(0, H.s.k + 1)); return [el('div.body.one', {}, G2.flatMap(g => [el('div.head', {}, el('p.l', {}, `${g.s.n} เหมือนกัน ต่างกันตรงไหน`)), el('div.col.wide', {}, T.grid(g.ids, { z: Math.min(2, innerHeight / 600) }))])), bar('กลับ')]; },
  /** the report: what the class got and what it did not, what it thought of it, what it asked. For the teacher, and to keep */
  sheet() {
    hall.className = 'sum'; const ks = H.S.map((_, i) => i).filter(i => H.S[i]), Q = H.Q, n = folk().length, day = new Date(H.t0 || Date.now()).toLocaleDateString('th-TH', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }), [U, D] = H.rate, sum = o => Object.values(o).reduce((a, v) => a + v, 0), nu = sum(U), nd = sum(D), bad = weak(ks);
    return [el('div.body', {}, el('p.l', {}, `รายงานคาบ: ${T.nameOf(ks.map(k => H.ids[k]))}`), el('p.dim', {}, `${day} ห้อง ${H.r} นักศึกษา ${n} คน${H.bot.size ? ` (จำลอง ${H.bot.size})` : ''}`), el('table', {}, el('thead', {}, el('tr', {}, SUM.map((t, i) => el('th' + (i && i < 4 ? '.num' : ''), {}, t)))), el('tbody', {}, ks.map(k => { const id = H.ids[k], c = any(id), M = Object.values(marksOf(k)).filter(m => m && !m.none), v = poll(k), w = worst(k); return el('tr', {}, el('td', {}, el('b', {}, said(c)), el('span', {}, `${c.name} มาด้วย${came(c)}`)), el('td.num', { 'data-t': SUM[1] }, `${saved(k)} จาก ${M.length}`), el('td.num', { 'data-t': SUM[2] }, v && v.n ? pct(v.hit, v.n) + '%' + (v.m ? ` → ${pct(v.hit2, v.m)}%` : '') : ''), el('td.num', { 'data-t': SUM[3] }, M.length ? num(M.reduce((a, m) => a + m.base, 0) / M.length) : ''), el('td', { 'data-t': SUM[4] }, w && w[0] ? `${w[1]} ${w[0]}%` : '')); }))), ks.some(k => (poll(k) || {}).m) ? el('p.dim', { style: 'margin-top:8px' }, 'ลูกศรคือก่อนและหลังคุยกัน') : '',
      H.s.tm && ks.length ? [el('h3', { style: 'margin:28px 0 6px' }, 'ทีม'), el('ol.tmlist', {}, teams(ks[ks.length - 1]).map(t => el('li', {}, el('b', {}, `ทีม ${t.g}`), el('span.dim', {}, ` ${t.n} คน `), el('b.num', {}, num(t.avg)))))] : '',
      nu || nd ? [el('h3', { style: 'margin:28px 0 6px' }, 'ความเห็นท้ายคาบ'), nu ? el('p', {}, `ช่วยให้เข้าใจขึ้น ${(Object.entries(U).reduce((a, [v, m]) => a + v * m, 0) / nu).toFixed(1)} จาก 5 (ตอบ ${nu} คน)`) : '', nd ? el('p', {}, `ความยาก: ${['ง่ายไป', 'กำลังดี', 'ยากไป'].map((t, i) => `${t} ${D[i + 1] || 0}`).join(', ')}`) : ''] : '', H.told.length ? el('ul', {}, H.told.map(t => el('li', {}, t))) : '',
      Q.length ? [el('h3', { style: 'margin:28px 0 6px' }, 'คำถามจากห้อง'), el('ul', {}, Q.map(q => el('li', {}, q.x, el('span.dim', {}, ' ' + said(any(H.ids[q.k]))))))] : '', H.s.sid && !H.remote ? T.rollBox(sids(), 'ไม่ได้เข้าห้อง', () => { shown = ''; render(); }) : '', !H.remote && ks.length ? onward(ks, bad) : ''), bar('กลับ', btn('ดาวน์โหลดคะแนน', csv), btn('พิมพ์ หรือบันทึกเป็น PDF', () => print()))];
  },
  ask() {
    const q = x().ask; hall.className = 'askp'; X().siren(1, .08); music('calm', 1); parts.n = el('p.m', {}, ''); parts.live = el('div.live'); parts.sig = '';
    const ans = H.s.id && (CR.asksOf(H.s.id) || []).find(z => z[0] === q.q), told = ans && ans[1] && q.open ? el('p.m.said', { hidden: true }, ans[1]) : '', tell2 = told ? btn('ดูคำตอบของเคสนี้', () => { told.hidden = false; tell2.hidden = true; }, '.do') : '';
    return [el('div.body', {}, el('div.in', {}, el('p.l', {}, q.q || (q.open ? 'ห้องนี้ตอบว่า' : 'ฟังคำถามจากอาจารย์')), parts.n, parts.live, tell2, told), q.open ? '' : art(innerWidth < 760 ? 64 : 72, raceArt(p => (H.W[q.n] || {})[p.p], 'q' + q.n), { cls: 'strip' })), bar(q.open ? 'กลับไปที่คนไข้' : 'เปิดผล', q.open ? '' : btn('ยกเลิก', () => put({ ask: null })))];
  },
};
/** what the room has said to question q, once the teacher opens it */
const sayings = q => {
  const W = Object.entries(H.W[q.n] || {}).filter(([p]) => H.P.has(p)); if (q.kind !== 'text') { const O = q.kind === 'yn' ? ['ใช่', 'ไม่ใช่'] : ['ก', 'ข', 'ค', 'ง'], L = O.map(o => ({ n: o, c: W.filter(([, a]) => a[a.length - 1] === o).length })); return bars(L, W.length, { id: 'q' + q.n }); }
  const N = {}; for (const [, a] of W) for (const t of a) { const id = t.toLowerCase().replace(/[\s.!?]+$/, ''); if ((H.gag = H.gag || {})[id]) continue; (N[id] = N[id] || { t, c: 0, id }).c++; } const L = Object.values(N).sort((a, b) => b.c - a.c).slice(0, 40), top = L.length ? L[0].c : 1; if (!L.length) return el('p.dim', {}, 'ยังไม่มีคำตอบ');
  return el('div.cloud', {}, L.sort((a, b) => a.id < b.id ? -1 : 1).map(w => el('button' + (w.c === top && top > 1 ? '.red' : ''), { type: 'button', title: 'แตะเพื่อเอาออกจากจอ', style: `font-size:calc(var(--m) * ${(1 + (top > 1 ? (w.c - 1) / (top - 1) : 0) * 1.9).toFixed(2)})`, onclick: () => { H.gag[w.id] = 1; parts.sig = ''; } }, w.t, w.c > 1 ? el('sup', {}, String(w.c)) : '')));
};

/* ---------- what lies in front of a page ---------- */
const shut = () => { const q = x(), k = over.dataset.x; over.replaceChildren(); delete over.dataset.x; if (k === 'call' && q.call) put({ call: null }); if (k === 'q' && q.q) put({ q: null }); };
const box = (cls, ...kids) => { const b = el('div.over.' + cls, { role: 'dialog' }, ...kids); over.replaceChildren(b); delete over.dataset.x; return b; };
const tools = () => {
  if (over.querySelector('.tools')) return shut(); const s = H.s, n = open().length, idle = s.ph !== 'play';
  const asks = s.ph === 'show' || s.ph === 'rank' ? CR.asksOf(H.ids[s.k]) : [], done2 = s.ph === 'show' || s.ph === 'rank' || s.ph === 'end' ? H.ids.slice(0, s.k + 1) : [];
  box('tools', asks.length && H.P.size ? btn('ถามต่อจากเคสนี้', () => box('askb', el('p.m', {}, 'ถามต่อจากเคสนี้'), el('p.dim', {}, 'ทุกคนพิมพ์ตอบสั้นๆ แล้วค่อยเปิดผล'), asks.map(([q]) => btn(q, start('text', q))), btn('ปิด', shut))) : '', T.groups(done2).length && !H.remote ? btn('ตารางเทียบ', () => { shut(); H.cmp = true; render(); }) : '', idle && H.P.size ? [btn('ถามห้อง', asking), btn('สุ่มเรียกชื่อ', callOne)] : '', H.Q.length ? btn(`คำถามจากห้อง ${n || ''}`, questions) : '', ['look', 'show', 'rank'].includes(s.ph) && !lastOne() ? btn('จบคาบเลย', () => { shut(); finish(); }) : '', H.remote ? '' : btn(calm() ? 'กลับมาจัดอันดับ' : 'ไม่ต้องจัดอันดับ', () => calmer(!calm())), s.ph === 'lobby' ? '' : btn('QR ให้คนมาสาย', qrBox), copyBtn('คัดลอกลิงก์เข้าห้อง', `${HOST}${H.r}`), H.remote ? '' : btn('ใช้มือถือเป็นรีโมต', lend), H.bot.size && !H.remote ? btn('เอานักศึกษาจำลองออก', () => { shut(); B.leave(); }) : !H.remote && !real().length ? btn('เพิ่มนักศึกษาจำลอง', () => { shut(); B.come(12); }) : '', s.ph === 'lobby' ? '' : full(), H.remote ? '' : sound(), btn(H.remote ? 'เลิกใช้เป็นรีโมต' : 'ออกจากห้อง', quit));
};
const qrBox = () => { if (over.querySelector('.qr')) return shut(); const b = box('qr', el('p.m', {}, 'สแกนเข้าห้องได้ตลอด'), qr(Math.min(innerHeight * .5, innerWidth * .6)), el('p', {}, `หรือเข้า ${SITE}/${H.r}`), el('p.l.num', {}, H.r)); b.onclick = shut; };
/** put something to the room. The words are optional: most of the time the teacher simply says it */
const start = (kind, q) => () => { const w = typeof q === 'function' ? q() : q; shut(); turned = performance.now(); put({ ask: { n: Math.max(0, ...Object.keys(H.W).map(Number), H.asked || 0) + 1, kind, q: w }, call: null, q: null }).then(() => { H.asked = (x().ask || {}).n || H.asked; }); };
/** beside a question on the remote: onto the phones with it */
T.askRoom = q => H && H.remote && ['show', 'rank'].includes(H.s.ph) ? btn('ถามห้อง', start('text', q)) : '';
const asking = () => {
  const t = el('input', { type: 'text', maxlength: 120, placeholder: 'พิมพ์คำถามขึ้นจอ เว้นไว้ก็ได้ ถามปากเปล่า', 'aria-label': 'คำถาม' }), say = () => t.value.trim();
  box('askb', el('p.m', {}, 'ถามห้อง'), t, el('div.kinds', {}, btn('ใช่ / ไม่ใช่', start('yn', say), '.go'), btn('ก ข ค ง', start('abcd', say), '.go'), btn('พิมพ์ตอบ', start('text', say), '.go')), btn('ถามปิดท้าย: วันนี้จำอะไรได้ 1 อย่าง', start('text', 'วันนี้จำอะไรได้ 1 อย่าง')), btn('ปิด', shut)); if (innerWidth > 760) t.focus();
};
/** a name out of the hat, somebody who has not been called yet if there is one */
const callOne = () => { const L = folk(), q = L.filter(p => !H.calls[p.p]), p = (q.length ? q : L)[Math.floor(Math.random() * (q.length || L.length))]; if (!p) return; if (!q.length) H.calls = {}; H.calls[p.p] = 1; put({ call: { p: p.p, n: (H.callN = Math.max(H.callN || 0, (x().call || {}).n || 0) + 1) } }); };
/** the questions, without names: the room's log does not say who asked */
const open = () => { const D = x().qd || []; return H.Q.filter(q => !D.includes(q.i)); }, answered = (q, o) => put(Object.assign({ qd: (x().qd || []).concat(q.i).slice(-300) }, o));
const questions = () => { const L = open().reverse(), b = box('qs', el('p.m', {}, L.length ? 'คำถามจากห้อง' : 'ยังไม่มีคำถามใหม่'), el('ul', {}, L.map(q => { const li = el('li', {}, el('span', {}, q.x), H.remote ? btn('ขึ้นจอ', () => { shut(); answered(q, { q: q.x }); }) : '', btn('ตอบแล้ว', () => { li.remove(); answered(q); })); return li; })), btn('ปิด', shut)); void b; };
/** the phone shows six digits, they are typed here, and it becomes the remote */
const lend = () => { const i = el('input', { inputmode: 'numeric', maxlength: 6, autocomplete: 'off', 'aria-label': 'เลข 6 ตัวจากมือถือ', placeholder: '000000' }), m = el('p', {}, `ในมือถืออาจารย์ เปิด ${SITE}/teach กด "ใช้มือถือนี้เป็นรีโมต" แล้วพิมพ์เลข 6 ตัวที่ขึ้นมา`); i.oninput = async () => { i.value = i.value.replace(/\D/g, ''); if (i.value.length < 6) return; try { await CR.roomCall({ a: 'lend', r: H.r, key: H.key, c: i.value }); m.textContent = 'จับคู่แล้ว ดูที่มือถือได้เลย'; i.remove(); setTimeout(() => { if (over.querySelector('.lend')) shut(); }, 2200); } catch (_) { m.textContent = 'เลขนี้ใช้ไม่ได้ ลองดูที่มือถืออีกที'; i.value = ''; } }; box('lend', el('p.m', {}, 'มือถือเป็นรีโมต'), m, i, btn('ปิด', shut)); i.focus(); };
/** the name that is called and the question that goes on the wall come from the room itself, so the remote can put them there */
const front = () => {
  const q = x(), id = q.call ? 'call' + q.call.n : q.q ? 'q' + q.q : ''; if (id === H.front) return; H.front = id; if (!id) { if (over.dataset.x) { over.replaceChildren(); delete over.dataset.x; } return; }
  if (q.call) { const p = H.P.get(q.call.p); if (!p) return; const L = folk(), nm = el('p.l', {}, p.n), pc = el('div.pic'), show = z => { nm.textContent = z.n; pc.replaceChildren(pic(44, 50, H.remote ? 1.4 : 3, () => CR.stand(z.look, 22, 47, { face: { eyes: 'happy', mouth: 'laugh' } }))); }; box('call', pc, el('div', {}, el('p', {}, 'ขอเชิญ'), nm, el('div.acts', {}, btn('คนอื่น', callOne), btn('ขอบคุณ', shut)))); over.dataset.x = 'call'; let i = 0; const spin = () => { if (H && H.front !== id) return; if (i++ < 14 && L.length > 1 && !H.remote) { show(L[Math.floor(Math.random() * L.length)]); X().click(); setTimeout(spin, 45 + i * 9); } else { show(p); X().ok(4); } }; spin(); }
  else { box('wall', el('p', {}, 'มีคนถามว่า'), el('p.l', {}, q.q), btn('ปิด', shut)); over.dataset.x = 'q'; X().pop(); }
};

/* ---------- the teacher's phone as a remote ---------- */
/** what the next press of the big button does, in the words of the big screen */
const NEXT = () => { const { ph, k } = H.s, q = x().ask; return H.sheet || H.cmp ? 'กลับ' : q && ph !== 'play' ? q.open ? 'กลับไปที่คนไข้' : 'เปิดผล' : talking() ? 'พอแล้ว ดูผล' : ph === 'lobby' ? H.S.length ? 'เริ่มต่อ' : 'เริ่ม' : ph === 'play' ? 'จบรอบนี้' : ph === 'look' ? 'เฉลย' : ph === 'show' ? lastOne() ? calm() ? 'จบคาบ' : 'ประกาศผล' : calm() ? `คนไข้คนที่ ${k + 2}` : 'ดูอันดับ' : ph === 'rank' ? `คนไข้คนที่ ${k + 2}` : ''; };
const remote = () => {
  hall.className = 'rem'; const { ph, k } = H.s, at = ph === 'lobby' ? H.S.filter(Boolean).length : ph === 'rank' ? k + 1 : k, id = H.ids[at], main = NEXT(), v = ph === 'look' || ph === 'show' ? poll(k) : null; parts.clock = el('b.num', {}, ''); parts.n = el('p', {}, ''); parts.live = null;
  const line = el('p', { hidden: true }); if (v) { parts.draw = () => { const q = poll(k), hit = pct(q.hit, q.n); line.hidden = !q.n; line.textContent = `ทายโรคถูก ${hit}%${q.m ? ` หลังคุย ${pct(q.hit2, q.m)}%` : ''}${q.sure ? ` มั่นใจแต่ไม่ใช่ ${q.sure} คน` : ''}${!again() && ph === 'look' ? hit >= 30 && hit <= 80 ? ' กำลังดีให้คุยกันก่อนเฉลย' : hit < 30 ? ' น่าจะต้องใบ้เพิ่มก่อนให้คุยกัน' : ' เฉลยได้เลย' : ''}`; }; parts.draw(); }
  return [el('div.body', {}, el('div.top', {}, el('p.m', {}, { lobby: 'รอเริ่ม', play: 'กำลังเล่น ', look: talking() ? 'กำลังคุยกัน ' : 'ดูว่าห้องทำอะไร', show: 'เฉลยอยู่', rank: 'อันดับ', end: 'จบคาบ' }[ph], parts.clock), parts.n, line, el('div.acts', {}, ph === 'play' ? btn('เพิ่ม 30 วินาที', () => { H.kept[k] = 1; ask({ a: 'more', secs: 30 }).catch(trouble); }) : '', ph === 'look' && v && !again() ? btn('ให้คุยกัน 1 นาที', talk) : '', ph !== 'play' ? btn('ถามห้อง', asking) : '', ph !== 'play' && H.P.size ? btn('สุ่มเรียกชื่อ', callOne) : '', parts.fb = el('button.txt.fb', { type: 'button', hidden: true, onclick: questions }), btn('เครื่องมือ', tools)), parts.ok = el('p.ok', { hidden: true })), id ? H.notes && H.notes.id === id && H.notes.ph === (ph === 'show') ? H.notes.e : (H.notes = { id, ph: ph === 'show', e: el('div.notes', {}, el('p.l', {}, `${at + 1}. ${said(any(id))}`), answer(id)) }).e : ''), main ? el('div.bar', {}, btn(main, next, '.go')) : ''];
};
/** (the notes under it stay the same piece of the page, so that a new vote does not throw the reader back to the top)
    on the phone: ask for six digits and wait until they have been typed on the big screen */
const pair = async () => {
  const code = el('p.x', {}, '......'), m = el('p', {}, 'ในจอใหญ่ กด เครื่องมือ แล้วกด ใช้มือถือเป็นรีโมต พิมพ์เลขนี้'), end = () => { stop = true; hall.hidden = true; hall.replaceChildren(); app.hidden = false; }; let stop = false; app.hidden = true; hall.hidden = false; hall.className = 'rem par'; hall.replaceChildren(el('div', { style: 'padding:24px 20px' }, el('p.l', {}, 'มือถือนี้เป็นรีโมต'), code, m, btn('ยกเลิก', end)));
  try { const a = await CR.roomCall({ a: 'pair' }); code.textContent = `${a.c.slice(0, 3)} ${a.c.slice(3)}`; const t0 = Date.now(); while (!stop && Date.now() - t0 < 590000) { await new Promise(r => setTimeout(r, 1500)); let q = null; try { q = await CR.roomCall({ a: 'pair', c: a.c, t: a.t }); } catch (e) { if (e.code === 'pair') break; } if (stop) return; if (q && q.key) { const r = { r: q.r, key: q.key, at: Date.now(), remote: 1 }; store.set('teach.room', r); return enter(r); } } } catch (_) {} if (!stop) { code.textContent = ''; m.textContent = 'เลขหมดอายุแล้ว กดยกเลิกแล้วลองใหม่'; }
};

/* ---------- pretend students ---------- */
/** they come in, play, vote and ask like phones do, from this page. For a teacher who wants to see a class before there is one */
const B = {
  L: [], busy: '', keep() { store.set('teach.bots', B.L.length && H ? { r: H.r, L: B.L } : null); }, tell: (p, ...m) => H && CR.roomCall({ a: 'poll', r: H.r, v: 1e9, p: p.p, t: p.t, m: CR.b64(JSON.stringify(m)) }, 1).catch(() => {}),
  async come(n) { const me = H, Z = CR.pretend, N = CR.rng(Date.now()).mix(Z.names.slice()); for (let i = 0; i < n && H === me; i++) { try { const a = await CR.roomCall({ a: 'join', r: H.r, n: N[i], me: Z.me() }); if (H !== me) return; B.L.push({ p: a.p, t: a.t, s: Math.round((.3 + Math.random() * .6) * 100) / 100 }); H.bot.add(a.p); B.keep(); } catch (_) { break; } await new Promise(r => setTimeout(r, 170)); } if (H === me) { pull(); const b = hall.querySelector('.bots'); if (b) b.hidden = false; } },
  leave() { const ps = B.L.map(p => p.p); B.L = []; store.set('teach.bots', null); H.bot.clear(); const b = hall.querySelector('.bots'); if (b) b.hidden = true; if (ps.length) ask({ a: 'out', ps }).catch(trouble); },
  /** called when a page turns: each of them does what somebody would do then, at a different moment. stay = only if the page is still the same by then */
  act(id) {
    if (!B.L.length || H.remote || B.busy === id) return; B.busy = id; const me = H, s = H.s, k = s.k, pid = H.ids[k], Z = CR.pretend, q = x().ask, one = L => L[Math.floor(Math.random() * L.length)], wait = (ms, fn, stay = true) => setTimeout(() => { if (H === me && B.L.length && (!stay || B.busy === id)) fn(); }, ms), vote = (p, r) => { const v = Z.vote(pid, p.s, r); if (v) B.tell(p, r ? ['dx', k, 1, v[0], 0] : ['dx', k, 0, ...v]); };
    if (q && s.ph !== 'play') { if (!q.open) B.L.forEach(p => wait(900 + Math.random() * 6000, () => B.tell(p, ['say', q.n, q.kind === 'text' ? one(Z.words) : q.kind === 'yn' ? Math.random() < .7 ? 'ใช่' : 'ไม่ใช่' : 'กขคง'[Math.floor(Math.random() ** 1.6 * 4)]]), false)); return; }
    if (s.ph === 'lobby') for (let i = 0; i < 6; i++) wait(4000 + i * 2600 + Math.random() * 1500, () => B.tell(one(B.L), ['hop']));
    if (s.ph === 'play') B.L.forEach(p => { if (H.A[k] && H.A[k][p.p]) return; const t = Math.max(0, s.t0 - now()) + 4000 + Math.random() * 17000; wait(t, () => CR.roomCall({ a: 'send', r: H.r, p: p.p, t: p.t, k, x: Z.answer(pid, s.secs, p.s) }).catch(() => {})); wait(t + 1200 + Math.random() * 2500, () => { if (H.s.k === k && ['play', 'look'].includes(H.s.ph)) vote(p); }, false); });
    if (s.ph === 'look') B.L.forEach(p => { if (talking()) wait(2500 + Math.random() * 14000, () => vote(p, 1)); else if (!(H.V[k] || {})[p.p]) wait(400 + Math.random() * 3500, () => vote(p)); });
    if (s.ph === 'end') B.L.forEach((p, i) => wait(2500 + Math.random() * 9000, () => B.tell(p, ['rate', 0, Math.random() < .6 ? 5 : 4], ['rate', 1, Math.random() < .75 ? 2 : 3], ...(i % 5 === 1 ? [['note', Z.told[i % Z.told.length]]] : []))));
    if (s.ph === 'show') { B.L.forEach(p => { if (Math.random() < .8) wait(1500 + Math.random() * 8000, () => B.tell(p, ['ok', k, Math.random() < .35 + p.s * .6 ? 1 : 0])); }); wait(3500, () => B.tell(B.L[k % B.L.length], ['ask', Z.asks[k % Z.asks.length]])); }
  },
};

/* ---------- what changes while a page stays ---------- */
const pageId = () => { const s = H.s, q = x().ask; return H.cmp ? 'cmp' : H.sheet ? 'sheet' : q && s.ph !== 'play' ? `ask${q.n}${q.open ? 'o' : ''}` : s.ph + s.k + (again() ? talking() ? 't' : 'r' : ''); };
/** only when it says something else: in Safari a button whose text is written anew under the finger loses the click */
const word = (e, t) => { if (e.textContent !== t) e.textContent = t; };
const clock = () => {
  if (!H || !H.s) return; const s = H.s, n = H.P.size, k = s.k, d = done(k), q = x(); if (shown !== pageId()) return render(); front();
  if (parts.ok && s.ph === 'show') { const O = Object.entries(H.OK[k] || {}).filter(([p]) => H.P.has(p)), a = O.filter(([, v]) => v).length; parts.ok.hidden = !O.length; word(parts.ok, `เข้าใจ ${a} งง ${O.length - a}`); }
  if (s.ph === 'show' && !H.sheet && !H.cmp) { const g = page.querySelector('.go'); if (g) word(g, NEXT()); }
  if (parts.fb) { const m = open().length; parts.fb.hidden = !m; word(parts.fb, `คำถาม ${m}`); }
  if (!parts.n) return;
  if (s.ph === 'lobby') { const b = H.bot.size; word(parts.n, n ? `เข้ามาแล้ว ${n} คน` : 'ยังไม่มีใครเข้ามา'); const g = page.querySelector('.go'); if (g && !busy) g.disabled = !n; if (parts.tm) word(parts.tm, Array.from({ length: s.tm }, (_, i) => `ทีม ${i + 1}: ${folk().filter(p => p.g === i + 1).length} คน`).join('   ')); void b; }
  if (q.ask && s.ph !== 'play') { const W = H.W[q.ask.n] || {}, m = Object.keys(W).filter(p => H.P.has(p)).length; word(parts.n, `ตอบแล้ว ${m} จาก ${n} คน`); if (parts.live && q.ask.open) { const sig = JSON.stringify(W); if (sig !== parts.sig) { parts.sig = sig; parts.live.replaceChildren(sayings(q.ask)); } } return; }
  const Vk = H.V[k] || {}, V2 = H.V2[k] || {}, votes = folk().filter(p => Vk[p.p]).length, second = folk().filter(p => V2[p.p] !== undefined).length;
  if (talking()) { const t = (q.re.till - now()) / 1000; word(parts.clock, CR.mmss(Math.max(0, Math.min(60, Math.ceil(t))))); word(parts.n, `โหวตใหม่แล้ว ${second} จาก ${n} คน`); if (parts.fill) parts.fill.style.width = pct(second, n) + '%'; if (!H.remote && !busy && n && second >= n && !parts.quit) { parts.quit = 1; put({ re: { k, till: now() - 1 } }); } return; }
  if (s.ph === 'look') { word(parts.n, `ส่งแล้ว ${d} จาก ${n} คน`); const sig = `${d} ${votes} ${second}`; if (parts.d !== sig) { parts.d = sig; if (parts.draw) parts.draw(); } }
  if (s.ph === 'play' && parts.clock) {
    const t = left(), wait = s.t0 - now(); word(parts.clock, wait > 0 ? String(Math.ceil(wait / 1000)) : CR.mmss(Math.max(0, Math.ceil(t)))); parts.clock.classList.toggle('hot', wait <= 0 && t < 10); word(parts.n, s.cut && t > 0 ? `อีก ${n - d} คน ปิดรอบเมื่อหมดเวลา` : `เสร็จแล้ว ${d} จาก ${n} คน`); if (parts.fill) parts.fill.style.width = pct(d, n) + '%'; if (wait <= 0 && t < 10 && t > 0 && Math.ceil(t) !== parts.beep) { parts.beep = Math.ceil(t); X().beep(.08, 1320); }
    /* four out of five are done: the rest get half a minute, unless the teacher gave more time. Pretend students do not hurry anybody */
    if (!H.remote && !busy && !s.cut && !H.kept[k] && !H.bot.size && n > 4 && d >= n * .8 && d < n && wait < 0 && t > 35) { H.kept[k] = 1; ask({ a: 'cut', secs: 30 }).catch(() => {}); }
    if (!H.remote && !busy && wait < -1500 && (t < -2.6 || n && d >= n)) go('look', k);
  }
};
const render = () => {
  lost(); if (!H || !H.s) return; const id = pageId(); if (shown === id) return; const fresh = parts.key !== id; if (fresh) { turned = performance.now(); if (parts.key && parts.key.replace(/[rto]$/, '') !== id.replace(/[rto]$/, '')) wide = {}; } shown = id; arts = []; const old = parts; parts = { key: id, t0: fresh ? 0 : old.t0 };
  const t0 = parts.t0, kids = H.remote && !H.sheet && !H.cmp ? remote() : (H.cmp ? PAGE.cmp : H.sheet ? PAGE.sheet : x().ask && H.s.ph !== 'play' ? PAGE.ask : talking() ? PAGE.talk : PAGE[H.s.ph])(); if (t0) parts.t0 = t0; page.replaceChildren(...kids.flat().filter(Boolean)); if (fresh && over.querySelector('.tools')) over.replaceChildren(); if (fresh) T.pics.shut(); front(); if (fresh) B.act(id); if (!over.contains(document.activeElement) && document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
};
/** take a name off the board: that phone is asked for another one */
const boot = (X0, y, e) => { const p = folk().map(q => [Math.hypot(q.x - X0, q.y - 16 - y), q]).sort((a, b) => a[0] - b[0])[0]; if (!p || p[0] > 26) return shut(); const b = box('out', el('b', {}, p[1].n), ' ', btn('เอาออก ให้ตั้งชื่อใหม่', async () => { b.remove(); try { await ask({ a: 'out', p: p[1].p }); H.P.delete(p[1].p); H.bot.delete(p[1].p); } catch (_) {} })); b.style.left = Math.min(innerWidth - 280, e.clientX) + 'px'; b.style.top = Math.min(innerHeight - 90, e.clientY) + 'px'; setTimeout(() => b.remove(), 6000); };
/** a file that a spreadsheet opens. Nothing in it may start a formula there */
const saveCsv = T.saveCsv = (name, rows) => { const q = v => `"${String(v === undefined || v === null ? '' : v).replace(/^([=+@\t\r-])(?!\d+(\.\d+)?$)/, "'$1").replace(/"/g, '""')}"`, a = el('a', { href: URL.createObjectURL(new Blob(['\ufeff' + rows.map(r => r.map(q).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' })), download: name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); };
const sids = () => real().map(p => p.sid).filter(Boolean);
const csv = () => {
  const L = table(H.s.k), withId = L.some(r => (H.P.get(r.p) || {}).sid), gone = H.s.sid ? T.rollGone(sids()) : [], head = ['อันดับ', ...(withId ? ['รหัส'] : []), 'ชื่อ', ...(H.s.tm ? ['ทีม'] : []), 'รวม', ...H.ids.flatMap(id => [said(any(id)) + ' คะแนน', 'วินาที', 'อย่างแรกที่ให้', 'ทายว่า', 'มั่นใจ', 'ทำอะไรไปบ้าง'])];
  const rows = L.map(r => [r.place, ...(withId ? [(H.P.get(r.p) || {}).sid] : []), T.rollName((H.P.get(r.p) || {}).sid) || r.n, ...(H.s.tm ? [(H.P.get(r.p) || {}).g || ''] : []), r.total, ...H.ids.flatMap((id, k) => { const m = marksOf(k)[r.p]; if (!m) return ['', '', '', '', '', '']; const v = (m.vote ? [m.vote.n, CR.SURE[m.vote.c][0]] : ['', '']).concat(T.trailOf(id, ((H.A[k] || {})[r.p] || {}).x)); return m.none ? [m.pts, '', '', ...v] : [m.pts, m.used, isDx(id) ? m.first ? CR.dxSet(CR.DX[id]).tx[m.first].n : '' : (m.steps[0].pick < 0 ? '' : [CR.CASE[id].steps[0].ok, ...CR.CASE[id].steps[0].no][m.steps[0].pick][1]), ...v]; })]);
  saveCsv(`coderama-${H.r}.csv`, [head, ...rows, ...gone.map(([i, n]) => ['ไม่ได้เข้า', i, n])]);
};
addEventListener('keydown', e => { if (!H || e.repeat || e.metaKey || e.ctrlKey || e.altKey || /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return; if (e.key === 'Escape' && over.firstChild) return shut(); if ([' ', 'Enter', 'PageDown', 'ArrowRight'].includes(e.key)) { const a = document.activeElement; if (a.matches && a.matches('button') && !a.matches('.bar .go') && (e.key === ' ' || e.key === 'Enter')) return; e.preventDefault(); if (H.s && (H.s.ph !== 'end' || over.firstChild || H.sheet || x().ask)) next(); } else if (e.key === 'f' || e.key === 'F') { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {}); } });
addEventListener('resize', () => { if (H && H.s && H.s.ph === 'lobby' && !H.remote) { shown = ''; render(); } });
Object.assign(T, { enter, pair, art, bedArt, shot, tell, btn, sound, full, fresh: () => { arts = []; }, moving: false }); window.TEACH = { get H() { return H; }, next, table, teams, tally, poll, honours, go, put, talk, callOne, bots: B };

/** the page starts once all its files are there (teach.html) */
T.begin = async () => {
  try { await Promise.all([document.fonts.load("14px 'Rama Pixel'", 'กA'), document.fonts.load("bold 14px 'Rama Pixel'", 'กA'), document.fonts.load("600 40px 'Chakra Petch'", 'กA')]); } catch (_) {}
  requestAnimationFrame(frame); const hw = /^#hw=([a-z0-9]{6})(?:\.([a-f0-9]{24}))?(?:\.([a-z0-9]{6})\.([a-f0-9]{24}))?$/.exec(location.hash), inbox = /^#inbox=([a-f0-9]{24})$/.exec(location.hash); T.readers();
  const way = await T.fromLink(); if (way !== 'check') T.browse(); if (/^mine/.test(way)) T.make(way.slice(5)); if (hw) T.home(hw[1], hw[2], hw[3] && { h: hw[3], key: hw[4] }); else if (inbox) T.inbox(inbox[1]); const r = store.get('teach.room'); if (r && location.hash === '#' + r.r) enter(r); document.body.classList.add('ready'); CR.keepAway('teach');
};
})();
