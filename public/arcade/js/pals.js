/* Friends. A challenge is a link to one row of the board: the same night's shift with that cat running along (the tape of its run), and the winner is told
   both sides. A gang is a handful of friends who see each other's stamps. Nobody has to be online at the same time. */
(() => {
const WM = window.WM, G = WM.G, C = G.C, K = C.K, E = G.ease, N = WM.net, S = WM.save, cat = WM.cat;

/* ---------- the cat that runs along ---------- */
/** WM.rival(d, worth): d = a challenge from the office {g, night, who, tape}, worth(m) = points for one mark on the tape.
    at(secs) = [things done, points] that long into their run, chip(x, y, secs, mine) draws them */
WM.rival = (d, worth = m => m) => {
  if (!d || !d.who) return null; const T = WM.tape.read(d.tape), w = d.who; let passed = false;
  const r = { d, who: w, g: d.g, night: d.night, n: w.a, t: w.t, marks: T.map(m => m[1]), name: WM.callOf(w), at: s => { if (!T.length) { const k = G.cl(s * 10 / Math.max(1, w.t)); return [Math.floor((w.b || w.a) * k), Math.floor(w.a * k)]; } let i = 0, n = 0; for (const [t, m] of T) { if (t > s * 10) break; i++; n += worth(m); } return [i, n]; },
    /** true once: the moment you are better than their whole run */
    pass: mine => !passed && mine > w.a && (passed = true), head: (x, y, k = 14) => WM.headS(w.look, x + k / 2 + 3, y + k + 1),
    chip: (x, y, s, mine, al) => { const n = r.at(s)[1], t = String(n), wd = 24 + G.tw(t, 1), X = al === 'r' ? x - wd : al === 'c' ? x - wd / 2 : x; G.box(X, y, wd, 17, mine === undefined || mine === n ? '#fffdf4' : mine > n ? '#c9f2d6' : '#ffd0d6', { drop: true }); r.head(X + 1, y + 1, 15); G.txt(t, X + wd - 4, y + 13, { al: 'r', b: true, c: K }); return wd; } };
  return r;
};
/** two rows of boxes in the top bar, one for each of the n things to do: mine above, the friend's below with their face. mine(j) and theirs(j) = the colour of box j */
WM.raceBar = (r, n, mine, theirs) => { const W = G.W, z = Math.floor((W - 76) / n), x0 = Math.round((W + 20 - n * z) / 2), row = (y, h, f) => { for (let j = 0; j < n; j++) { G.rect(x0 + j * z, y, z - 1, h, K); G.rect(x0 + j * z + 1, y + 1, z - 3, h - 2, f(j)); } }; row(4, 9, mine); row(15, 6, theirs); G.box(x0 - 22, 4, 19, 17, '#fffdf4', { e: 0 }); r.head(x0 - 21, 5, 14); };
/** the race is over: {won: 1 | 0 | -1, ...}. The other side hears of it as soon as there is a card and a line */
WM.raced = (r, n, t) => { const won = Math.sign(n - r.n) || Math.sign(r.t - t) || 0; N.reply({ to: r.who.id, g: r.g, night: r.night, n, t }); return { won, r, n, t, b: r.who.b }; };
/** the strip under a result, when it was a race */
WM.raceSlip = (q, y, at = 1) => {
  const h = 24, W = G.W, x = 8, w = W - 16; if (at <= 0) return h; const v = q.won > 0 ? 'ชนะ ' : q.won < 0 ? 'แพ้ ' : 'เสมอ ', b = `${q.n} ต่อ ${q.r.n}`, [t, k] = WM.fitName(q.r.who, w - 46 - G.tw(b, 1), 1, v);
  WM.rise(at, () => { const d = G.held('slip') ? 1 : 0, c = q.won > 0 ? '#2c8f55' : q.won < 0 ? '#a83248' : '#4a5fae'; G.rect(x + 1, y + 3, w - 2, h - 3, K); G.g.save(); G.g.translate(0, d); G.box(x, y, w, h - 2, c, { hi: 'rgba(255,255,255,.55)' }); q.r.head(x + 3, y + 2, 18); G.txt(t, x + 30, y + 15, { b: true, s: k }); G.txt(b, x + w - 14, y + 15, { al: 'r', b: true, c: '#ffe08a' }); for (let i = 0; i < 4; i++) for (const j of [-i, i]) G.rect(x + w - 6 - i, y + 11 + j, 1, 1, '#ffe08a'); G.g.restore(); G.zone('slip', x, y - 1, w, h + 1, () => WM.peek('duel', q)); }, 30); return h;
};

const night = n => n === WM.day() ? 'คืนนี้' : 'คืน ' + WM.date(n), dots = () => '.'.repeat(1 + Math.floor(G.t * 3) % 3);
/** my own finished run of that night, in the games with one try a night */
const had = (g, n) => { const q = g === 'yon' || g === 'rd' ? S.get(g) : null; if (!q || q.day !== n) return null; if (g === 'rd') return { n: q.pts, t: Math.max(q.pts, q.secs * 10) }; const k = (q.marks || []).filter(m => m === 1).length; return { n: k, t: Math.max(k * 5, q.secs * 10) }; };

/* ---------- the challenge ---------- */
/** go and race one row of a board or a friend in the gang: my own idea, so the page does not say that somebody dared me. peek = come back here afterwards */
let picked = ''; WM.duel = (key, peek) => { picked = key; (peek ? WM.peek : WM.go)('duel', key); };
WM.scenes.duel = arg => {
  const s = { title: 'คำท้า | เวรแมว' }; let q = arg && arg.r ? arg : null, since = G.t, said = false; const key = typeof arg === 'string' ? arg : '';
  const start = d => { const b = WM.boardOf(d.g); WM.go(b.go, { duel: d }); };
  const big = (p, cx, y, flip, x) => { const l = p && p.look ? WM.dress(p.look, x) : Object.assign({ coat: 'orange', wear: 'blue' }, x); G.img(cat(l), cx - 46, y, { s: 2, flip }); };
  const plate = (p, cx, y, w, you) => { const [nm, k] = p ? WM.fitName(p, w - 8) : ['คุณ', 1]; G.box(cx - w / 2, y, w, 30, '#fffdf4', { lo: '#e5dcc0' }); G.txt(nm, cx, y + (k === 1 ? 14 : 13), { al: 'c', b: true, c: K, s: k }); const o = p && p.org && WM.org(p.org), f = o ? G.tw(o.th, 1, G.sm) <= w - 6 ? o.th : o.short : you && !p ? 'ยังไม่มีบัตร' : ''; G.txt(f, cx, y + 26, { al: 'c', b: true, c: '#5d6785', s: G.sm }); };
  s.draw = () => {
    const W = G.W, H = G.H, e = key ? N.look('d=' + key, 60) : null, d = q ? q.r.d : e && e.v, me = N.me(), top = () => { WM.below() ? WM.backArrow(() => WM.back()) : G.homeBtn(); G.muteBtn(); };
    if (!d) {
      G.rect(-8, 0, W + 16, H + 8, '#26315f'); for (let y = 0; y < H + 20; y += 24) for (let x = -10; x < W; x += 24) WM.paw(x + (y / 24 & 1 ? 12 : 0), y, 'rgba(255,255,255,.05)'); top(); const gone = !N.on || !e || e.gone || !key, t = gone ? 'คำท้านี้ไม่อยู่แล้ว เจ้าของอาจลบบัตรไป' : e.no ? 'ต่อไม่ติด เดี๋ยวลองใหม่ให้เอง' : 'กำลังไปตามคู่แข่ง' + dots(); G.img(cat({ coat: 'cow', eyes: gone ? 'dizzy' : 'side', wear: 'grey' }), W / 2 - 46, H / 2 - 124, { s: 2 }); if (!N.on) WM.where('ท้าเพื่อนได้ที่', H / 2 + 30); else G.lines(G.wrap(t, W - 26, 1), W / 2, H / 2 + 30, 18, { al: 'c', b: true, c: '#fff' }); if (gone) G.btn('home2', W / 2 - 62, H - 58, 124, 29, 'ไปหน้าเกม', () => WM.go('hub'), { main: true, pulse: true }); return;
    }
    const w = d.who, own = me && me.id === w.id, b = WM.boardOf(d.g), A = WM.org(w.org).c, B = me && me.org ? WM.org(me.org).c : '#c9304c', u = G.t - since, sl = E.out(G.cl(u / .35)), done = q, half = W / 2, by = H - (done ? 62 : 38), nick = WM.callOf(w), L = (d.back || []).filter(r => !me || r.id !== me.id);
    /* cats 112, names 34, the game 25, the score. What a taller screen has to spare goes between them */
    const spare = Math.max(0, by - 4 - (24 + 112 + 34 + 25 + (done ? 38 : 22))), g1 = Math.min(12, spare * .1), cy = Math.round(24 + Math.min(26, spare * .28)); WM.halves(WM.shadeOf(A, .75), WM.shadeOf(B === A ? '#c9304c' : B, .75)); for (let j = 0; j < 9; j++) { const yy = (j * 41 + G.t * 60) % (H + 40) - 20; G.rect(-8, yy, W / 2 - 18, 1, 'rgba(255,255,255,.1)'); G.rect(W / 2 + 18, H - yy, W / 2, 1, 'rgba(255,255,255,.1)'); } top();
    if (!said && u > .3) { said = true; WM.A.sfx[done ? (q.won > 0 ? 'fanfare' : q.won < 0 ? 'sad' : 'bell') : 'zap'](); if (!done) G.kick(4); }
    const far = done && Math.abs(q.n - q.r.n) > Math.max(2, Math.max(q.n, q.r.n) * .3), head = done ? (q.won > 0 ? (far ? 'ชนะขาดลอย!' : 'ชนะแล้ว!') : q.won < 0 ? (far ? 'แพ้ราบคาบ' : 'แพ้ไปนิดเดียว') : 'เสมอกันเป๊ะ') : own ? 'คำท้าของคุณ' : picked === key ? ('แข่งกับ' + nick).trim() : 'มีคนท้าคุณ!'; G.txt(head, half, 18, { al: 'c', b: true, c: C.gold, o: K });
    const mood = x => done ? { eyes: x > 0 ? 'happy' : x < 0 ? 'cry' : 'side', mouth: x > 0 ? 'open' : x < 0 ? 'frown' : 'flat' } : { eyes: 'angry', mouth: 'smirk' }, hop = x => done && x > 0 ? Math.abs(Math.sin(G.t * 5)) * 6 : 0, off = own ? 0 : W < 200 ? 6 : 9, cx1 = (own ? half : half / 2 - off) - (1 - sl) * W, cx2 = half * 1.5 + off + (1 - sl) * W; big(w, cx1, cy - 10 - hop(-(q || {}).won), !own, mood(done ? -q.won : 0)); if (!own) big(me, cx2, cy - 10 - hop((q || {}).won), false, mood(done ? q.won : 0));
    const py = cy + 112; plate(w, own ? half : half / 2, py, own ? W - 60 : half - 10); if (!own) plate(me, half * 1.5, py, half - 10, true); const vs = G.cl((u - .3) / .18), vz = W < 200 ? 2 : 3; if (vs > 0 && !own) G.txt('VS', half, py - 42 + vz * 4, { al: 'c', b: true, s: (vz + (1 - vs) * 3) | 0, c: '#fff', o: K, sh: K });
    let y = Math.round(py + 34 + g1); const box = (t, c) => { G.box(8, y, W - 16, 21, c, { hi: 'rgba(255,255,255,.45)' }); G.txt(t, half, y + 14, { al: 'c', b: true, s: G.tw(t, 1) > W - 28 ? G.sm : 1 }); y = Math.round(y + 25 + g1); }; box(`${b.th} ${night(d.night)}`, b.c);
    if (done) { const line = (r, cx, on) => { const t = WM.tally(d.g, r); G.txt(t, cx, y + 22, { al: 'c', b: true, s: G.tw(t, 1) * 2 < half - 8 ? 2 : 1, c: on ? C.gold : '#fff', o: K }); G.txt(WM.secs(r.t), cx, y + 35, { al: 'c', b: true, c: '#fff', o: K, s: G.sm }); }; line({ a: q.r.n, b: q.b, t: q.r.t }, half / 2, q.won < 0); line({ a: q.n, b: q.b, t: q.t }, half * 1.5, q.won > 0); y += 42; }
    else { const t = `ทำไว้ ${WM.tally(d.g, w)} ใน ${WM.secs(w.t)}`; G.txt(t, half, y + 13, { al: 'c', b: true, c: '#fff', o: K, s: G.snug(t, 1, W - 12, 4 / 3) }); y += 24; }
    /* others who took it up */
    y = Math.round(y + g1); const n = Math.min(4, L.length, Math.floor((by - y - 4) / 19)); for (let i = 0; i < n; i++) { const r = L[i], v = Math.sign(r.a - w.a) || Math.sign(w.t - r.t); G.box(8, y, W - 16, 17, 'rgba(18,20,42,.55)', { e: 0 }); WM.headS(r.look, 21, y + 16); const end = `${WM.tally(d.g, r)} ${v > 0 ? 'ชนะ' : v < 0 ? 'แพ้' : 'เสมอ'}`; G.txt(WM.fitName(r, W - 54 - G.tw(end, 1, G.sm), G.sm)[0], 35, y + 12, { b: true, c: '#fff', s: G.sm }); G.txt(end, W - 13, y + 12, { al: 'r', b: true, c: v > 0 ? '#8df0b4' : v < 0 ? '#ff9fae' : '#fff', s: G.sm }); y += 19; }
    const up = L.filter(r => (Math.sign(r.a - w.a) || Math.sign(w.t - r.t)) > 0).length, fill = (a, z) => (a + WM.callOf(w, (W - 16) / G.sm - G.tw(a + z, 1) - 8) + z).trim(), more = done ? me ? fill('', 'จะเห็นผลนี้ตอนกลับมาเข้าเวร') : '' : own ? L.length ? '' : 'ยังไม่มีใครรับคำท้า' : L.length && !up ? fill(`${L.length} ตัวลองแล้ว ยังไม่มีใครล้ม`, 'ได้') : !L.length ? fill('ยังไม่มีใครล้ม', 'ได้') : ''; if (more && by - y > 17) G.txt(more, half, Math.round(y + (by - y) / 2) + 3, { al: 'c', b: true, c: '#fff', o: K, s: G.sm });
    if (own) return G.btn('call', 8, by, W - 16, 30, 'ส่งให้เพื่อนอีก', () => WM.invite(`${WM.nameOf(me)} ท้าคุณ! ${b.th} ทำไว้ ${WM.tally(d.g, w)}`, `duel-${d.g}.${d.night}.${w.id}`), { main: true });
    if (done) {
      const h2 = (W - 22) / 2, once = d.g === 'yon' || d.g === 'rd', tell = () => WM.invite(q.won > 0 ? `${b.th} เราชนะ ${WM.nameOf(w)} ${q.n} ต่อ ${q.r.n} 🐱 มาแก้มือไหม` : `${b.th} แพ้ ${WM.nameOf(w)} ${q.n} ต่อ ${q.r.n} 😿 ฝากแก้แค้นที`, me && me.id && (N.stand(d.g) || {}).night === d.night ? `duel-${d.g}.${d.night}.${me.id}` : `duel-${d.g}.${d.night}.${w.id}`), t = me || !N.on ? 'บอกเพื่อน' : `ทำบัตร ส่งผลให้${nick}`.trim();   // no card yet: the answer waits on this phone until there is one
      G.btn('back2', 8, by, W - 16, 28, t, me || !N.on ? tell : () => WM.peek('me', 'new.' + d.g), { main: true, pulse: !me, s: G.tw(t, 1) > W - 28 ? G.sm : 1 }); G.btn('ag', 8, by + 35, h2, 22, once ? 'กระดานอันดับ' : 'แก้มือ', () => once ? WM.go('board', d.g) : start(d), { skin: 'white', b: false, s: once && G.tw('กระดานอันดับ') > h2 - 8 ? G.sm : 1 }); G.btn('hm', 14 + h2, by + 35, h2, 22, 'กลับเมนู', () => WM.go('hub'), { skin: 'dark', b: false }); return;
    }
    const old = had(d.g, d.night); G.btn('go', 8, by, W - 16, 30, old ? 'คุณเล่นแล้ว ดูผลเลย' : picked === key ? 'เริ่มแข่ง' : 'รับคำท้า', () => { if (!old) return start(d); q = WM.raced(WM.rival(d), old.n, old.t); since = G.t; said = false; }, { main: true, pulse: true, skin: 'gold' });
  };
  s.dbg = { get q() { return q; }, start, had }; WM.A.music('rush'); return s;
};

/* ---------- gangs ---------- */
WM.scenes.gang = arg => {
  const s = { title: 'แก๊งเวร | เวรแมว' }, link = typeof arg === 'string' && /^\w{5}$/.test(arg) ? arg : ''; let code = link, view = link ? 'one' : 'list', roll = WM.scroller(), cells = [], top = 0, room = 0, len = 0, busy = false, sure = false, since = G.t, pal = '';
  const mine = () => N.hi && N.hi.gangs || [], go = (v, c) => { view = v; if (c) code = c; roll = WM.scroller(); since = G.t; sure = false; };
  const act = async (body, then) => { if (busy) return; busy = true; try { const a = await N.post('gang', body); if (N.hi && a.gangs) N.hi.gangs = a.gangs; if (a.code) N.keep('@' + a.code, a); then(a); } catch (e) { WM.toast({ many: 'อยู่ได้ไม่เกิน 5 แก๊งนะ', full: 'แก๊งนี้เต็มแล้ว', gone: 'แก๊งนี้ไม่อยู่แล้ว', slow: 'ใจเย็นก่อนนะ', card: 'ทำบัตรแมวก่อนนะ' }[e.no] || 'ต่อไม่ติด ลองใหม่อีกที', { icon: 'gang', sfx: WM.A.sfx.bad }); } busy = false; };
  const back = c => { const W = G.W, H = G.H; G.rect(-8, 0, W + 16, H + 8, c); for (let y = 0; y < H + 20; y += 24) for (let x = -10; x < W; x += 24) WM.paw(x + (y / 24 & 1 ? 12 : 0), y, 'rgba(255,255,255,.05)'); };
  const bar = (t, f) => { G.rect(-8, 0, G.W + 16, 24, '#1b2347'); G.rect(-8, 24, G.W + 16, 2, K); f ? WM.backArrow(f) : WM.below() ? WM.backArrow(() => WM.back()) : G.homeBtn(); G.muteBtn(); G.txt(t, G.W / 2, 17, { al: 'c', b: true, c: C.gold, s: G.tw(t, 1) > G.W - 56 ? G.sm : 1 }); };
  const mid = (t, x) => { const W = G.W, H = G.H; G.img(cat(Object.assign({ coat: 'cow', wear: 'navy', eyes: 'side' }, x)), W / 2 - 46, H / 2 - 124, { s: 2 }); G.lines(G.wrap(t, W - 26, 1), W / 2, H / 2 + 30, 18, { al: 'c', b: true, c: '#fff' }); };
  const need = () => { const m = N.me(); if (!N.on) { mid(''); WM.where('แก๊งเวรเปิดที่', G.H / 2 + 30); return true; } if (!m) { mid('ทำบัตรแมวก่อน เพื่อนจะได้รู้ว่าใคร', { eyes: 'happy' }); G.btn('card', 8, G.H - 38, G.W - 16, 30, 'ทำบัตรแมว', () => WM.peek('me', 'new.'), { main: true, pulse: true }); return true; } if (!m.id) { N.sync(); mid(N.ok === false ? 'เน็ตหลุด เดี๋ยวลองใหม่ให้เอง' : 'กำลังส่งบัตรของคุณ' + dots()); return true; } return false; };
  const invite = q => WM.invite(`แก๊ง${WM.GANGS[q.nick]} เรียกอยู่เวร 🐱 มาดูกันว่าใครขยันสุด`, 'gang-' + q.code);

  const list = () => {
    const W = G.W, H = G.H, L = mine(); back('#2f3a72'); bar('แก๊งเวร'); if (need()) return; let y = 34; if (!L.length) { mid('ตั้งแก๊งกับเพื่อน ดูได้ว่าคืนนี้ใครเล่นอะไรไปแล้ว', { eyes: 'happy', coat: 'orange' }); }
    L.forEach((q, i) => { const d = G.held('q' + i) ? 1 : 0; G.rect(9, y + 3, W - 18, 38, K); G.box(8, y + d, W - 16, 38, '#fffdf4', { lo: '#e5dcc0' }); WM.drawIcon('gang', 24, y + 19 + d); G.txt('แก๊ง' + WM.GANGS[q.nick], 40, y + 17 + d, { b: true, c: K, s: G.tw('แก๊ง' + WM.GANGS[q.nick], 1) > W - 66 ? G.sm : 1 }); G.txt(q.n + ' ตัว', 40, y + 30 + d, { b: true, c: '#5d6785', s: G.sm }); G.zone('q' + i, 8, y, W - 16, 40, () => go('one', q.code)); y += 45; });
    if (L.length < 5) G.btn('new', 8, H - 38, W - 16, 30, 'ตั้งแก๊งใหม่', () => go('new'), { main: true, pulse: !L.length });
  };
  const make = () => {
    const W = G.W, H = G.H, cols = 2, w = (W - 16) / cols, h = 27; back('#2f3a72'); bar('แก๊งชื่ออะไรดี', () => go('list')); top = 30; room = H - 34; len = Math.ceil(WM.GANGS.length / cols) * (h + 4) + 4; cells = []; WM.inside(0, top, W, room, () => WM.GANGS.forEach((t, i) => { const x = 6 + (i % cols) * (w + 3), y = top + 2 + (i / cols | 0) * (h + 4) - roll.at; cells.push({ x, y, w, h, i }); if (y > top - h && y < top + room) { G.box(x, y, w, h, '#fffdf4', { lo: '#e5dcc0', drop: true }); G.txt(t, x + w / 2, y + 18, { al: 'c', b: true, c: K, s: G.tw(t, 1) > w - 8 ? G.sm : 1 }); } })); roll.bar(W - 4, top + 2, room - 4);
  };
  const one = () => {
    const W = G.W, H = G.H, e = N.on ? N.look('@' + code, 20) : { no: 'shut' }, q = e.v; back('#2f3a72'); bar(q ? 'แก๊ง' + WM.GANGS[q.nick] : 'แก๊งเวร', link && code === link && !mine().some(g => g.code === code) ? null : () => mine().length || !link ? go('list') : WM.go('hub')); if (!N.on) return void need(); if (!q) return mid(e.gone ? 'แก๊งนี้ไม่อยู่แล้ว' : e.no ? 'ต่อไม่ติด เดี๋ยวลองใหม่ให้เอง' : 'กำลังเรียกแก๊ง' + dots());
    const m = N.me(), inn = m && q.list.some(r => r.id === m.id), L = q.list.map(r => Object.assign({}, r, { wk: r.w && r.w.fish ? r.w.fish[0] : 0, st: WM.MODES.filter(k => Object.keys(r.n || {}).some(g => (g === 'long' ? 'hard' : g) === k.k)).map(k => k.k) })).sort((a, b) => b.wk - a.wk), up = q.list.filter(r => r.on).length; const t = `${L.length} ตัว${up ? ` อยู่เวรตอนนี้ ${up}` : ''}`; G.txt(t, 8, 39, { b: true, c: '#dfe6ff', s: G.sm }); G.txt('ปลาทูสัปดาห์นี้', W - 8, 39, { al: 'r', b: true, c: '#dfe6ff', s: G.sm });
    top = 45; room = H - 72 - top; len = L.length * 37; WM.inside(0, top, W, room, () => L.forEach((r, i) => { const y = top + 1 + i * 37 - roll.at, me = m && r.id === m.id, x = 6, w = W - 14; cells.push({ x, y, w, h: 34, r }); if (y < top - 37 || y > top + room) return; G.box(x, y, w, 34, me ? '#fff3c9' : '#fffdf4', { lo: me ? '#f0c24b' : '#e5dcc0' }); G.box(x + 3, y + 3, 30, 28, WM.BGS[+WM.unlook(r.look).bg], { e: 0 }); WM.faceIn(r.look, x + 4, y + 4, 28, 26); if (r.on) { G.disc(x + 31, y + 5, 4, K); G.disc(x + 31, y + 5, 3, '#46d07f'); } const [nm, k] = WM.fitName(r, w - 84); G.txt(nm, x + 38, y + 14, { b: true, c: K, s: k }); WM.MODES.forEach((k, j) => WM.drawStampS(k.k, x + 43 + j * 13, y + 25, r.st.includes(k.k))); const c = !i && r.wk ? 5 : 0; G.txt(r.wk, x + w - 24, y + 21 - c, { al: 'r', b: true, c: '#214f86' }); WM.drawIcon('fish', x + w - 14, y + 17 - c); if (c) WM.drawIcon('cup', x + w - 14, y + 25); })); roll.bar(W - 5, top + 2, room - 4);
    const by = H - 64, half = (W - 22) / 2; G.rect(0, by - 6, W, 2, K); if (!inn) { if (!m) return G.btn('join', 8, by + 12, W - 16, 32, 'ทำบัตร แล้วเข้าแก๊งนี้', () => WM.peek('me', 'new.'), { main: true, pulse: true }); return G.btn('join', 8, by + 12, W - 16, 32, busy ? 'แป๊บนึง' : 'เข้าแก๊งนี้', () => act({ do: 'join', code }, () => { WM.A.sfx.fanfare(); G.burst(W / 2, H / 2, [C.gold, C.red, '#4a8fd6', '#46b574'], 24, 150); }), { main: true, pulse: true }); }
    G.btn('call', 8, by, W - 16, 28, 'ชวนเข้าแก๊ง', () => invite(q), { main: true, pulse: L.length < 2 }); G.btn('see', 8, by + 35, half, 21, 'กระดานอันดับ', () => WM.go('board'), { skin: 'white', b: false, s: G.tw('กระดานอันดับ') > half - 8 ? G.sm : 1 }); G.btn('out', 14 + half, by + 35, half, 21, sure ? 'แตะอีกทีเพื่อออก' : 'ออกจากแก๊ง', () => { if (!sure) { sure = true; return; } act({ do: 'leave', code }, () => go('list')); }, { skin: sure ? 'red' : 'dark', b: false, s: G.tw('แตะอีกทีเพื่อออก') > half - 8 ? G.sm : 1 });
  };
  /* one friend: what they did tonight, and a race against any of it */
  const peer = () => {
    const W = G.W, H = G.H, q = N.look('@' + code, 20).v, r = q && q.list.find(p => p.id === pal), m = N.me(); back('#2f3a72'); bar(r ? WM.fitName(r, W - 56)[0] : 'แก๊งเวร', () => go('one')); if (!r) return mid('แมวตัวนี้ออกจากแก๊งไปแล้ว'); const me = m && m.id === r.id, o = r.org && WM.org(r.org), f = o ? WM.fromOf(r) : 'ยังไม่บอกว่าอยู่ไหน', fish = r.w && r.w.fish ? r.w.fish[0] : 0, sp = WM.SPECS[r.spec];
    G.box(6, 31, W - 12, 40, '#fffdf4', { lo: '#e5dcc0', drop: true }); G.box(9, 34, 36, 34, WM.BGS[+WM.unlook(r.look).bg], { e: 0 }); WM.faceIn(r.look, 10, 35, 34, 32); G.txt(f, 51, 45, { b: true, c: K, s: G.sm }); G.txt('แผนก ' + (sp ? sp.th : '???'), 51, 56, { b: true, c: '#5d6785', s: G.sm }); WM.drawIcon('fish', 58, 64); G.txt(`${fish} สัปดาห์นี้`, 69, 67, { b: true, c: '#214f86', s: G.sm });
    const L = WM.BOARDS.filter(b => b.g !== 'orgs' && b.g !== 'chapo'), y0 = 78, h = G.cl(Math.floor((H - y0 - 4) / L.length), 32, 42);
    L.forEach((b, i) => {
      const y = y0 + i * h, v = (r.n || {})[b.g], old = !me && had(b.g, q.night); G.box(6, y, W - 12, h - 4, v ? '#fffdf4' : '#3b4a86', { hi: v ? '#ffffff' : '#5468b0', lo: v ? '#e5dcc0' : '#2b3769' }); G.rect(9, y + 3, 4, h - 10, b.c); const my = Math.round(y + (h - 4) / 2); G.txt(b.th, 18, my - 1, { b: true, c: v ? K : '#dfe6ff' }); G.txt(v ? `${WM.tally(b.g, { a: v[1], b: v[2] })} ใน ${WM.secs(v[3])}` : 'คืนนี้ยังไม่ได้เล่น', 18, my + 11, { b: true, c: v ? '#5d6785' : '#c3cdf0', s: G.sm });
      if (v) G.btn('r' + b.g, W - 60, my - 11, 48, 19, me ? 'ท้า' : old ? 'เทียบ' : 'แข่ง', () => me ? WM.invite(`${WM.nameOf(m)} ท้าคุณ! ${b.th} ทำไว้ ${WM.tally(b.g, { a: v[1], b: v[2] })}`, `duel-${b.g}.${q.night}.${r.id}`) : WM.duel(`${b.g}.${q.night}.${r.id}`, true), { skin: 'red' });
    });
  };
  s.draw = () => { cells = []; ({ list, new: make, one, cat: peer })[view](); }; s.update = dt => roll.step(dt, room, len); s.down = (x, y) => roll.down(x, y); s.move = (x, y) => roll.move(x, y); s.drop = () => roll.drop(); s.wheel = d => roll.wheel(d);
  s.up = (x, y, vx, vy) => { if (!roll.up(x, y, vx, vy) || y < top || y > top + room) return; const c = cells.find(c => x >= c.x && x < c.x + c.w && y >= c.y && y < c.y + c.h); if (c && view === 'one') { WM.A.sfx.tap(); pal = c.r.id; go('cat'); } else if (c && view === 'new') { WM.A.sfx.tap(); act({ do: 'new', nick: c.i }, a => { go('one', a.code); WM.A.sfx.fanfare(); }); } };
  s.key = k => { if (k === 'Escape' && view !== 'list') { go(view === 'cat' ? 'one' : 'list'); return true; } }; s.dbg = { get view() { return view; }, go, act, get code() { return code; } }; WM.A.music('hub'); N.sync(); return s;
};

/* ---------- came through a friend's link: #i-Ab3dE9x ---------- */
/** remember who it was. The fish arrives when the first game is over */
WM.guest = async id => { if (!/^\w{7}$/.test(id || '') || S.get('me')) return; S.set('ref', id); let who = null; try { who = (await N.ask('p=' + id)).who; } catch (_) {} WM.toast(who ? `${WM.nameOf(who)} ชวนคุณมาอยู่เวร` : 'เพื่อนชวนคุณมาอยู่เวร', who ? { head: WM.headOf(who.look, { eyes: 'happy', mouth: 'open' }) } : { icon: 'heart' }); WM.toast('ทำบัตร แล้วเล่นสักเกม ได้ปลาทูทั้งคู่', { icon: 'fish', sfx: WM.A.sfx.coin }); };
})();
