/* ลายมือหมอ: ten orders in one night, and the doctor's hand gets worse by the hour. Read each one from its shape and its dose, before
   the queue gives up. The patient cat knows what it came in with, but asking costs half the points. Once a night an order is truly
   unreadable: then the right move is to phone the doctor, which is always safe. Orders live in data/orders.js, the handwriting is made by js/scrawl.js. */
(() => {
const WM = window.WM, G = WM.G, C = G.C, K = C.K, E = G.ease, I = WM.ink, N = 10;
const HOUR = ['16:00', '18:20', '20:10', '22:00', '23:40', '00:50', '02:10', '03:30', '04:35', '05:40'], MESS = [.5, .75, .95, 1.1, 1.25, 1.35, 1.5, 1.6, 1.7, 1.9], LIMIT = [10, 9.5, 9, 8.5, 8, 8, 7.5, 7.5, 7, 7];
/* how an order ended: 1 read it, 5 read it after asking the patient, 2 phoned, 3 the pharmacist stopped it, 4 too slow */
const PTS = { 1: 10, 5: 5, 2: 3, 3: 0, 4: 0 };
/* afternoon, dusk, night, dawn */
const WALL = ['#ffdca8', '#f7b98c', '#b98fb0', '#7a78b4', '#565fa0', '#474f8c', '#3d457e', '#3a4379', '#5a5f9a', '#f0aebb'];
const RANK = [[100, 'ถอดรหัสได้ทุกใบ', 'ห้องยาขอเบอร์ไว้ปรึกษาแล้ว', '#6b3fa0'], [80, 'ล่ามประจำห้องยา', 'หมอยังต้องถามคุณว่าตัวเองเขียนอะไร', '#23754a'], [60, 'สายตาดีใช้ได้', 'อ่านออกแม้กระทั่งตอนตีสาม', '#2c639f'], [40, 'อ่านออกแค่ตัวแรก', 'ที่เหลือใช้ใจอ่าน', '#a5670f'], [0, 'ขอใบใหม่ได้ไหม', 'ไม่ใช่ความผิดคุณ ดูลายมือสิ', '#a83248']];
const PHARM = { coat: 'silver', face: ['glasses'], pose: 'head' }, DOCS = [{ coat: 'wichian', steth: 1 }, { coat: 'korat' }, { coat: 'cream', face: ['shades'] }, { coat: 'cow' }, { coat: 'orange' }];
const rank = n => RANK.find(r => n >= r[0]);

/* the same drug under two names: only one of them in a night */
const SAME = { Losec: 'Omeprazole', Omeprazole: 'Losec' };
/** ten orders for one seed. Nothing repeats, first letters are spread out, and one of the late ones is a blank */
const night = seed => {
  const r = WM.rng(seed), pool = r.mix(WM.ORDERS), seen = {}, L = []; for (const o of pool) { const k = o.name[0]; if ((seen[k] || 0) >= 2 || L.some(z => SAME[z.name] === o.name)) continue; seen[k] = (seen[k] || 0) + 1; L.push(o); if (L.length === N - 1) break; }
  const at = 5 + Math.floor(r() * 4), set = L.map(o => ({ o, opt: r.mix([o.name, ...r.mix(o.no).slice(0, 2)]) })); const b = r.pick(WM.BLANKS), a = r.pick(WM.ORDERS); set.splice(at, 0, { b, opt: r.mix([a.name, ...a.no.slice(0, 2)]) });
  return set.map((q, i) => { const sd = (seed * 7 + i * 977) >>> 0, m = MESS[i]; q.i = i; q.sd = sd; q.name = q.b ? WM.scrawl(q.b.sham, sd, 2.3) : WM.scrawl(q.o.name, sd, m, { tail: i === 9 ? 2.2 : 1 }); q.sig = q.b ? WM.scrawl('nwm unr', sd + 1, 2.1) : WM.scrawl(q.o.sig, sd + 1, Math.min(1.15, m * .72)); q.doc = Object.assign({ pose: 'head' }, DOCS[Math.floor(r() * DOCS.length)]); q.who = { pose: 'head', coat: r.pick(WM.STREET) }; return q; });
};

/* duel = a friend's night to beat: the same ten orders as theirs */
const reading = duel => {
  const day = duel ? duel.night : WM.day(), past = day !== WM.day(), worth = m => PTS[m] || 0, foe = duel && WM.rival(duel, worth), s = { title: 'ลายมือหมอ | เวรแมว' }; let phase = 'intro', since = G.t, t = 0, i = 0, set = [], q = null, left = 1, res = null, page = 0, daily = false, spent = 0, scr = 0, nib = null, rival = null, tape = [];
  const old = () => WM.save.get('rd') || {};
  /* a night that was left half way: what became of each order, and the seconds spent */
  const half = () => { const r = WM.save.get('rdRun'); return r && r.day === day && !past && old().day !== day && r.got.length ? r : null; };
  const begin = () => { const r = half(); daily = !past && old().day !== day; rival = duel && !res ? WM.rival(duel, worth) : null; tape = []; set = night(daily || rival ? day * 131 + 17 : (Math.random() * 1e9) | 0); i = 0; spent = 0; res = null; page = 0; if (r) { r.got.forEach(([g, p], j) => { set[j].got = g; set[j].pick = p; }); i = r.got.length; spent = r.spent; tape = r.tape ? r.tape.slice() : r.got.map(([g], j) => [spent * 10 * (j + 1) / i, g]); } WM.A.music('write'); next(); };
  const next = () => { if (i >= N) return finish(); q = set[i]; q.pick = null; q.got = null; phase = 'order'; t = 0; left = LIMIT[i]; nib = null; WM.A.rate = 1 + i * .035; WM.say(`${HOUR[i]} น. ใบที่ ${i + 1} ตัวเลือก ${q.opt.join(' ')}`); };
  const ask = () => { if (phase !== 'order' || q.hint) return; q.hint = G.t; left = Math.min(LIMIT[i], left + 3); WM.A.sfx.meow(1.05, .7); G.buzz(10); G.pop('-5', G.W - 20, geo().row + 4, { c: '#ff8f9c' }); WM.say('คนไข้บอกว่า ' + (q.b || q.o).say); };
  const settle = (got, pick) => { if (phase !== 'order') return; if (got === 1 && q.hint) got = 5; q.got = got; const good = got === 1 || got === 5; q.pick = pick; phase = 'told'; t = 0; spent += LIMIT[i] - Math.max(0, left); tape.push([spent * 10, got]); if (rival && rival.pass(tape.reduce((a, m) => a + worth(m[1]), 0))) { G.pop('แซงแล้ว!', G.W / 2, 60, { c: C.gold, l: 1.1 }); WM.A.sfx.fanfare(); } if (daily) WM.save.set('rdRun', { day, spent, tape, got: set.slice(0, i + 1).map(z => [z.got, z.pick]) }); if (PTS[got]) G.pop('+' + PTS[got], G.W - 28, 74, { c: got === 1 ? '#8df0b4' : '#ffe08a' }); if (good) { WM.A.sfx.ok(1 + set.slice(0, i + 1).filter(z => z.got === 1).length); WM.A.sfx.stamp(); G.buzz(14); G.burst(G.W / 2, 60, ['#55d088', C.gold, '#fff'], 12, 80); } else if (got === 2) { WM.A.sfx.beep(); G.buzz(20); } else { WM.A.sfx.bad(); G.kick(4); G.buzz(50); } WM.say(line()[1]); };
  const choose = n => settle(q.b ? 3 : n === q.o.name ? 1 : 3, n), phone = () => { if (phase !== 'order') return; WM.A.sfx.bell(); settle(q.b ? 1 : 2, null); };
  const line = () => q.got === 1 || q.got === 5 ? (q.b ? [q.doc, q.b.reply] : [Object.assign({}, q.who, { eyes: 'happy', mouth: 'open' }), q.o.why]) : q.got === 2 ? [q.doc, WM.CALLS[q.sd % WM.CALLS.length].replace(/\{\}/g, q.o.name)] : q.b ? [PHARM, 'ใบนี้ไม่มีใครอ่านออกจริงๆ ต้องโทรถามนะ'] : q.got === 4 ? [Object.assign({}, q.who, { eyes: 'shut', mouth: 'flat' }), 'รอนานจนหลับคาเคาน์เตอร์แล้ว'] : [PHARM, 'เบรกทัน! ' + WM.mixup(q.o.name, q.pick)];
  const finish = () => {
    phase = 'end'; since = G.t; G.clear(); const n = k => set.filter(z => z.got === k).length, pts = set.reduce((a, z) => a + PTS[z.got], 0), secs = Math.round(spent), prev = old(), best = Math.max(pts, prev.best || 0), real = set.filter(z => z.o), puzzle = real.filter(z => z.got !== 1).pop() || real[N - 2]; /* worth showing a friend: the messiest one that got away */
    res = { pts, secs, wrong: n(3) + n(4), calls: n(2), hints: n(5), marks: set.map(z => z.got), set, puzzle, daily, day }; WM.save.set('rd', daily ? { day, pts, secs, marks: res.marks, best } : Object.assign(prev, { best })); const T = Math.max(pts, Math.round(spent * 10)); if (daily) { WM.save.set('rdRun', null); WM.net.run('rd', { n: pts, t: T, tape: WM.tape.pack(tape), night: day }); } if (!past) WM.played('laimue', day); if (rival) res.race = WM.raced(rival, pts, T); WM.A.music('hub'); WM.A.rate = 1; WM.A.sfx.fanfare(); WM.say(`ได้ ${pts} จาก 100 แต้ม`);
  };
  s.exit = () => I.crisp(null);
  s.update = dt => {
    t += dt;
    if (phase === 'order') { const o = left; left -= dt; if (left < 3 && Math.floor(o * 3) !== Math.floor(left * 3)) WM.A.sfx.tick(); if (left <= 0) { left = 0; settle(4, null); } if (t < write()) { scr += dt; if (scr > .07) { scr = 0; WM.A.sfx.scratch(); } } }
    if (phase === 'told' && t > ((q.got === 1 || q.got === 5) && !q.b ? 2.6 : 5)) go();
  };
  const go = () => { if (phase !== 'told') return; i++; phase = 'none'; next(); };
  s.up = (x, y) => { if (phase === 'told' && t > .45) go(); };
  s.down = () => { if (phase === 'end' && !page) since = Math.min(since, G.t - 9); };
  s.key = k => { if (phase === 'order') { const n = +k; if (n >= 1 && n <= 3) { choose(q.opt[n - 1]); return true; } if (n === 4) { phone(); return true; } if (n === 5 || k === ' ') { ask(); return true; } } else if (phase === 'told' && (k === 'Enter' || k === ' ') && t > .3) { go(); return true; } };

  /* ---------- the window ---------- */
  const geo = () => { const H = G.H, sp = G.cl((H - 300) / 70), ph = Math.round(76 + sp * 34), row = 34 + ph + Math.round(sp * 2), oy = row + 58 + Math.round(sp * 7), bh = Math.round(24 + sp * 3), gap = Math.round(5 + sp * 2); return { x: 6, y: 29, w: G.W - 12, h: ph, row, oy, bh, gap, cy: oy + 3 * (bh + gap) }; };
  const speed = () => 420 - i * 12, write = () => (q.name.len + q.sig.len * .8) / speed();
  const wall = n => { const W = G.W, H = G.H, a = WALL[n], dark = n > 2 && n < 9; G.rect(-8, 0, W + 16, H + 8, a); for (let y = 34; y < H; y += 26) { G.rect(-8, y + 20, W + 16, 3, 'rgba(255,255,255,.55)'); G.rect(-8, y + 23, W + 16, 2, 'rgba(18,20,42,.18)'); for (let x = 1; x < W; x += 13) { const h = 7 + (x * 7 + y * 3) % 8; G.rect(x, y + 20 - h, 9, h, dark ? 'rgba(18,20,42,.2)' : 'rgba(255,255,255,.42)'); G.rect(x + 2, y + 23 - h, 5, 2, 'rgba(255,255,255,.35)'); } } G.rect(-8, 0, W + 16, 24, '#38508f'); G.rect(-8, 24, W + 16, 2, K); };
  const MARK = { 1: '#46b574', 5: '#e0a01c', 2: '#3f7fc4', 3: C.red, 4: '#6f7690' };
  const bulb = (x, y) => { G.rect(x + 1, y, 6, 1, K); G.rect(x, y + 1, 8, 6, K); G.rect(x + 1, y + 7, 6, 1, K); G.rect(x + 2, y + 8, 4, 3, K); G.rect(x + 1, y + 1, 6, 6, C.gold); G.rect(x + 2, y + 7, 4, 1, C.gold); G.rect(x + 2, y + 2, 2, 2, '#fff'); G.rect(x + 3, y + 9, 2, 1, '#c9d2e6'); };
  const pips = () => { const w = 10, g = 2, x0 = Math.round(G.W / 2 - (N * (w + g) - g) / 2); set.forEach((z, j) => G.box(x0 + j * (w + g), 7, w, 12, z.got ? MARK[z.got] : j === i ? '#fff' : '#7f8fb5')); };
  const pad = (x, y, w, h, n, head, hc) => {
    G.rect(x + 3, y + 4, w, h, 'rgba(18,20,42,.28)'); G.box(x, y, w, h, '#fdfdf6', { lo: '#dfe0d2' }); G.rect(x + 1, y + 1, w - 2, 19, hc || '#d5e6fa'); G.rect(x + 1, y + 20, w - 2, 1, hc ? K : '#8db4e0');
    if (n > 3) { const a = x + w - 30, b = y + h - 24; for (let j = 0; j < 40; j++) { const u = j / 40 * 6.283; if (j % 9) G.rect(a + Math.cos(u) * 11, b + Math.sin(u) * 11, 2, 2, '#ecdcc0'); } } if (n > 6) WM.paw(x + 14, y + h - 24, '#e6e2d3'); if (head) G.txt(head, x + 7, y + (hc ? 15 : 17), { b: true, c: hc ? '#fff' : '#2c5aa0' });
  };
  /* the doctor's paw with a pen, resting on the nib. Drawn on the ink layer, so the hand covers the words like a real one does */
  const pw = {}, paw = coat => pw[coat] || (pw[coat] = (() => {
    const P = () => new WM.Px(36, 36), k = WM.COATS[coat], f = k.pat === 'point' ? k.mark : k.belly || k.light, d = k.pat === 'point' ? '#4d3328' : k.dark, q = P();
    for (let j = 0; j < 26; j++) q.rect(2 + Math.round(j * .82), 33 - j, 4, 1, j < 3 ? '#c9d2e6' : j < 22 ? (j < 6 ? '#26315f' : '#4a6fd6') : '#26315f'); for (let j = 6; j < 21; j++) q.rect(3 + Math.round(j * .82), 33 - j, 1, 1, '#9db4f5'); q.rect(1, 34, 2, 1, '#1c2f86').outline();
    q.put(P().blob(24, 16, 8.6, 8.4, f, 2.3).shade(f, d, null, 2).outline()); for (const [x, y] of [[16.5, 9.5], [14.5, 15.5], [16.5, 21.5]]) q.put(P().blob(x, y, 4.4, 3.4, f, 2.1).shade(f, d, null, 1).outline()); return q.canvas(); })());
  const hand = (c, tip, coat, a) => {
    const d = v => Math.round(v * G.S) / G.S, x = d(tip[0] - 2 + (1 - a) * Math.max(90, G.W - tip[0] + 9)), y = d(tip[1] - 34 + (1 - a) * 20), R = (X, Y, w, h, k) => { c.fillStyle = k; c.fillRect(X, Y, w, h); }; if (x > G.W) return;
    R(x + 29, y + 5, G.W, 22, K); R(x + 30, y + 6, G.W, 20, '#f7f9ff'); R(x + 30, y + 21, G.W, 5, '#cdd6e8'); R(x + 33, y + 6, 1, 20, '#8d99b8'); c.imageSmoothingEnabled = false; c.drawImage(paw(coat), x, y);
  };
  const area = p => { const b = p.h - 21, nh = Math.round(b * .5); return { n: [p.x + 9, p.y + 23, p.w - 18, nh], s: [p.x + 26, p.y + 25 + nh, p.w - 52, b - nh - 14] }; };
  const inkAll = (c, z, p, upto = 1e9) => { const a = area(p), k = [Math.min(a.n[2] / z.name.w, a.n[3] / z.name.h, .95), Math.min(a.s[2] / z.sig.w, a.s[3] / z.sig.h, .62)]; let tip = I.pen(c, z.name, a.n[0], a.n[1] + (a.n[3] - z.name.h * k[0]) / 2, k[0], '#1c2f86', upto); if (upto > z.name.len) tip = I.pen(c, z.sig, a.s[0], a.s[1] + (a.s[3] - z.sig.h * k[1]) / 2, k[1], '#1c2f86', (upto - z.name.len) / .8) || tip; return tip; };
  const say = (y, who, text, o = {}) => { const W = G.W; G.img(WM.cat(who), 2 + (o.dx || 0), y + 4 + (o.dy || 0)); const two = G.wrap(text, W - 56 - 14).length < 4, k = two ? 1 : G.sm, L = G.wrap(text, W - 56 - (two ? 14 : 10), 0, k), lh = two ? (L => L > 2 ? 16 : 17)(G.wrap(text, W - 70).length) : 12, h = Math.max(27, L.length * lh + 9), by = y + Math.round((54 - h) / 2); G.box(50, by, W - 56, h, '#fff', { lo: '#d6def0', drop: true }); for (let j = 0; j < 5; j++) { G.rect(46 + j, y + 27 - j, 5 - j, 1, K); G.rect(46 + j, y + 27 + j, 5 - j, 1, K); } for (let j = 1; j < 6; j++) G.rect(46 + j, y + 28 - j, 5, 2 * j - 1, '#fff'); G.lines(L, 50 + (W - 56) / 2, by + (two ? 17 : 12), lh, { al: 'c', c: o.c || K, s: k }); };
  s.draw = () => {
    if (phase === 'intro') return intro(); if (phase === 'end') return page ? list() : end(); if (!q) return;
    const p = geo(), told = phase === 'told', upto = told ? 1e9 : t * speed(), W = G.W; let ox = 0; if (!told && t < .16) ox = (1 - E.out(t / .16)) * W; wall(i); G.homeBtn(); G.muteBtn(); if (rival) { const n = rival.at(spent + (told ? 0 : LIMIT[i] - left))[0]; WM.raceBar(rival, N, j => set[j].got ? MARK[set[j].got] : j === i ? '#fff' : '#7f8fb5', j => j >= n ? '#53649a' : MARK[rival.marks[j]] || '#8de0ab'); } else pips();
    const name = q.b ? 'อ่านไม่ออก' : q.o.name + ' ' + q.o.sig, col = { 1: '#23754a', 5: '#8a5f0a', 2: '#214f86', 3: C.red2, 4: '#4a5166' }[q.got]; let big = name; if (told && G.tw(name, 1) > p.w - 14) big = q.o.name; pad(p.x + ox, p.y, p.w, p.h, i, told ? big : 'ใบสั่งยา', told ? col : null); if (!told) G.txt(`${HOUR[i]} น.`, p.x + p.w - 7 + ox, p.y + 17, { al: 'r', b: true, c: i > 5 ? C.red2 : '#2c5aa0' });
    /* clock: the queue runs out */
    const f = left / LIMIT[i], bx = p.x + 6, bw = p.w - 12, by = p.y + p.h - 7; G.rect(bx + ox, by, bw, 3, '#e3e4d6'); G.bar(bx + ox, by, bw, 3, f, f > .5 ? '#46b574' : f > .25 ? '#f0a02e' : C.red);
    const done = t > write(), still = told ? 't' : done && (i === 9 || t > write() + .3) && !ox ? 'o' : ''; I.crisp(c => { const tip = inkAll(c, q, { x: p.x + ox, y: p.y, w: p.w, h: p.h }, upto); nib = tip; if (!told && tip) hand(c, tip, q.doc.coat, done ? (i === 9 ? 1 : 1 - E.in(G.cl((t - write()) / .3))) : 1); }, still ? still + i : undefined, p.y - 14, p.y + p.h + 10); if (i === 9 && !told && done) { const z = Math.floor(t * 2) % 3; if (nib) G.txt('z'.repeat(1 + z), Math.min(W - 34, nib[0] + 22), Math.max(p.y + 32, nib[1] - 36 - z), { b: true, c: '#5a6ba8' }); }
    if (told || q.hint) { const [who, text] = told ? line() : [Object.assign({}, q.who, { mouth: 'open' }), (q.b || q.o).say], u = told ? t : G.t - q.hint; say(p.row, who, text, { c: told ? col : K, dy: -Math.round(Math.max(0, 1 - u * 6) * 5) }); }
    else { const x = 50, w = W - 56, y = p.row + 14, dx = -Math.round((1 - E.out(G.cl(t / .25))) * 50); G.img(WM.cat(Object.assign({}, q.who, { eyes: f < .3 ? 'sleepy' : 'open' })), 2 + dx, p.row + 4); G.btn('hint', x, y, w, 26, 'ขอคำใบ้', ask, { skin: 'white', dx: 1, icon: (X, Y) => { bulb(X + w / 2 - 35, Y + 8); G.txt('-5', X + w - 7, Y + 17, { al: 'r', b: true, c: C.red2 }); } }); const o = G.held('hint') ? 2 : 0; for (let j = 0; j < 5; j++) { G.rect(x - 4 + j, y + 12 - j + o, 5 - j, 1, K); G.rect(x - 4 + j, y + 12 + j + o, 5 - j, 1, K); } for (let j = 1; j < 6; j++) G.rect(x - 4 + j, y + 13 - j + o, 5, 2 * j - 1, '#fff'); }
    q.opt.forEach((n, j) => { const right = q.o && n === q.o.name, sk = !told ? 'white' : right ? 'green' : n === q.pick ? 'red' : 'white'; G.btn('o' + j, 10, p.oy + j * (p.bh + p.gap), W - 20, p.bh, n, told ? go : () => choose(n), { skin: sk }); });
    if (told) G.btn('next', 10, p.cy, W - 20, p.bh, i === N - 1 ? 'ลงเวร' : 'ใบต่อไป', go, { main: true }); else G.btn('call', 10, p.cy, W - 20, p.bh, 'ไม่ชัวร์ โทรถามหมอ', phone, { skin: 'blue' });
  };

  /* ---------- results ---------- */
  const tile = (x, y, m) => { G.box(x, y, 14, 14, MARK[m], { hi: '#ffffff88' }); if (m === 1) { for (let j = 0; j < 3; j++) G.rect(x + 3 + j, y + 7 + j, 2, 2, '#fff'); for (let j = 0; j < 4; j++) G.rect(x + 6 + j, y + 8 - j, 2, 2, '#fff'); } else if (m === 5) { G.rect(x + 5, y + 2, 4, 1, '#fff'); G.rect(x + 4, y + 3, 6, 4, '#fff'); G.rect(x + 5, y + 7, 4, 1, '#fff'); G.rect(x + 5, y + 9, 4, 1, '#fff'); G.rect(x + 6, y + 10, 2, 1, '#fff'); } else if (m === 2) [[1, 2], [0, 4], [0, 3], [0, 2], [0, 3, 5, 1], [1, 6], [2, 5], [3, 3]].forEach(([a, w, b, u], j) => { G.rect(x + 3 + a, y + 3 + j, w, 1, '#fff'); if (u) G.rect(x + 3 + b, y + 3 + j, u, 1, '#fff'); }); else if (m === 3) for (let j = 0; j < 6; j++) { G.rect(x + 4 + j, y + 4 + j, 2, 1, '#fff'); G.rect(x + 9 - j, y + 4 + j, 2, 1, '#fff'); } else { G.rect(x + 6, y + 3, 2, 5, '#fff'); G.rect(x + 6, y + 7, 4, 2, '#fff'); } };
  const tally = () => [res.hints ? `ใช้คำใบ้ ${res.hints}` : 'ไม่ง้อคำใบ้', res.calls ? `โทรถาม ${res.calls}` : '', res.wrong ? `พลาด ${res.wrong}` : 'ไม่จ่ายผิดเลย'].filter(Boolean).join('  ');
  const text = () => { const e = m => ({ 1: '✅', 5: '💡', 2: '📞', 3: '❌', 4: '⏰' })[m]; return [`ลายมือหมอ${res.daily ? ' ' + WM.date(res.day) : ''} 🐱💊`, `${res.pts}/100 แต้ม ใน ${res.secs} วิ`, res.marks.map(e).join(''), rank(res.pts)[1], WM.link('laimue')].join('\n'); };
  /* the share card is a puzzle: the order that stumped you, with its three choices */
  const PZ = { x: 8, y: 129, w: 164, h: 50 };
  const card = () => {
    const r = rank(res.pts), z = res.puzzle, ask = { 1: 'ใบนี้เราอ่านออก คุณล่ะ', 5: 'ใบนี้เราต้องขอคำใบ้ คุณล่ะ', 2: 'ใบนี้เราต้องโทรถาม คุณล่ะ' }[z.got] || 'ใบนี้เราไม่รอด ใครอ่านออก'; WM.cardFrame(res.daily ? `ลายมือหมอ ${WM.date(res.day)}` : 'ลายมือหมอ', r[3], [z.doc, PHARM, z.who, { coat: 'calico', hat: 'nurse' }]); G.txt(`${res.pts}/100`, 90, 90, { al: 'c', b: true, s: 2, c: '#fff', o: K, sh: K }); res.marks.forEach((m, j) => tile(11 + j * 16, 95, m));
    G.txt(ask, 90, 125, { al: 'c', b: true, c: '#ffe08a', o: K }); G.box(PZ.x, PZ.y, PZ.w, PZ.h, '#fdfdf6', { lo: '#dfe0d2' }); G.rect(PZ.x + 1, PZ.y + 1, PZ.w - 2, 3, '#d5e6fa'); const say = 'มีคำใบ้ แต่ต้องไปขอในเกม', big = G.tw(say) <= 158; G.rect(8, 181, 164, 15, 'rgba(18,20,42,.6)'); G.txt(say, 90, big ? 193 : 192, { al: 'c', c: '#fff', s: big ? 1 : G.sm });
    z.opt.forEach((n, j) => { const y = 198 + j * 17; G.box(8, y, 164, 16, '#fff', { lo: '#d6def0' }); G.rect(9, y + 1, 17, 14, C.gold); G.txt(['ก', 'ข', 'ค'][j], 17, y + 12, { al: 'c', b: true, c: K }); G.txt(n, 98, y + 12, { al: 'c', b: true, c: K }); });
  };
  const cardInk = c => { const z = res.puzzle; I.fit(c, z.name, PZ.x + 10, PZ.y + 6, PZ.w - 20, 26, { max: .9 }); I.fit(c, z.sig, PZ.x + 40, PZ.y + 34, PZ.w - 80, 13, { max: .5 }); };
  const share = () => ({ draw: card, text: text(), file: 'laimue-mor', ink: cardInk });
  const back = c => { const W = G.W, H = G.H; G.rect(-8, 0, W + 16, H + 8, c); for (let y = 0; y < H + 20; y += 24) for (let x = -10; x < W; x += 24) WM.paw(x + (y / 24 & 1 ? 12 : 0), y, 'rgba(255,255,255,.07)'); };
  const end = () => {
    const W = G.W, H = G.H, cx = W / 2, r = rank(res.pts), sp = G.cl((H - 300) / 80), z = res.puzzle, big = `${res.pts}/100`, at = WM.steps(since), rise = WM.rise, fy = H - WM.FOOT; back(r[3]); G.homeBtn(); G.muteBtn(); G.txt(res.daily ? 'ลายมือหมอคืนนี้' : past ? `ลายมือหมอ ${WM.date(day)}` : 'ลายมือหมอ', cx, 18, { al: 'c', b: true, c: '#ffe08a' }); let y = 23 + Math.round(sp * 5); G.txt(big, cx, y + 31 - (1 - E.back(at(0, .35))) * 12, { al: 'c', b: true, s: G.tw(big, 1) * 3 <= W - 8 ? 3 : 2, c: '#fff', o: K, sh: K }); y += 38 + Math.round(sp * 5);
    const y1 = y, small = q => { const s = G.tw(q) > W - 8 ? G.sm : 1; return { al: 'c', c: '#fff', s, b: G.tw(q, 1, s) <= W - 8 }; }; rise(at(.4), () => { G.txt(r[1], cx, y1 + 11, { al: 'c', b: true, c: '#fff' }); G.txt(r[2], cx, y1 + 25, small(r[2])); }, 10); y += 30 + Math.round(sp * 5); res.marks.forEach((m, j) => { if (at(.7 + j * .04) > 0) tile(cx - 80 + j * 16, y, m); }); y += 17 + Math.round(sp * 3);
    if (fy - y > 118) { const y2 = y; rise(at(1.2), () => G.txt(tally(), cx, y2 + 12, small(tally())), 10); y += 17 + Math.round(sp * 3); } const y3 = y; res.race ? WM.raceSlip(res.race, y3, at(1.3)) : WM.slip('rd', y3, at(1.3)); y += 27 + Math.round(sp * 2);
    const ph = Math.min(78, fy - y); y += Math.max(0, Math.round((fy - y - ph) / 2)); const p = { x: 8, y, w: W - 16, h: ph }; rise(at(1.6), () => { G.box(p.x, p.y, p.w, ph, '#fdfdf6', { lo: '#dfe0d2', drop: true }); G.rect(p.x + 1, p.y + 1, p.w - 2, 17, '#d5e6fa'); G.txt(z.o.name + (G.tw(z.o.name + ' ' + z.o.sig, 1) < p.w - 12 ? ' ' + z.o.sig : ''), cx, p.y + 13, { al: 'c', b: true, c: z.got === 1 || z.got === 5 ? '#23754a' : C.red2 }); }, 60);
    const due = res.daily && WM.day() !== day; WM.foot('rd', at, 2, { share: ['ให้เพื่อนอ่าน', () => WM.share(share())], dare: past && res.race ? ['ดูผลดวล', () => WM.peek('duel', res.race)] : `ลายมือหมอคืนนี้ ได้ ${res.pts}/100 ใน ${res.secs} วิ`, a: ['เฉลยทุกใบ', () => { page = 1; }], b: due ? ['เริ่มคืนใหม่', () => WM.go('laimue'), 'gold'] : ['เล่นชุดใหม่', begin] });
    /* the ink is on a layer of its own, so it shows once the paper lies still */
    const shut = document.getElementById('sheet').hidden && at(1.6) >= 1; I.crisp(c => { if (!shut) return; const nh = Math.round((ph - 20) * .6); I.fit(c, z.name, p.x + 10, p.y + 21, p.w - 20, nh, { max: .9 }); I.fit(c, z.sig, p.x + 30, p.y + 22 + nh, p.w - 60, ph - 26 - nh, { max: .55 }); }, 'end' + shut, p.y, p.y + ph + 2);
  };
  /* every scribble next to what it said */
  const list = () => {
    const W = G.W, H = G.H, y0 = 27, rh = (H - y0 - 31) / N, sw = Math.round((W - 12) * .46); back('#26315f'); G.txt('เฉลยทุกใบ', W / 2, 18, { al: 'c', b: true, c: C.gold }); G.box(6, y0, W - 12, Math.round(rh * N) + 2, '#fdfdf6', { lo: '#dfe0d2' });
    set.forEach((z, j) => { const y = Math.round(y0 + 1 + j * rh), m = Math.round(y + rh / 2); if (j) G.rect(12, y, W - 24, 1, '#e3e4d6'); G.rect(8, y + 3, 3, Math.round(rh) - 5, MARK[z.got]); const x = 14 + sw + 4; if (z.b) { G.txt('ต้องโทรถาม', x, m + 5, { c: '#6b3fa0', b: true, s: G.tw('ต้องโทรถาม', 1) > W - x - 8 ? G.sm : 1 }); return; } const big = G.tw(z.o.name, 1) <= W - x - 8; G.txt(z.o.name, x, m - 1, { b: true, c: K, s: big ? 1 : G.sm }); G.txt(z.o.sig, x, m + 9, { c: '#5d6785', s: G.sm }); });
    G.btn('back', 8, H - 27, W - 16, 22, 'กลับ', () => { page = 0; since = G.t - 9; }, { main: true }); I.crisp(c => set.forEach((z, j) => I.fit(c, z.name, 15, y0 + 3 + j * rh, sw - 4, rh - 5, { max: .8 })), 'list');
  };

  /* ---------- the door ---------- */
  const DEMO = ['Losec', 'Metformin', 'Hydroxyzine', 'Ceftriaxone'].map((n, j) => WM.scrawl(n, 41 + j * 13, .5 + j * .45));
  const intro = () => {
    const W = G.W, H = G.H, sp = G.cl((H - 300) / 70), T = 2.1, at = Math.floor((G.t - since) / T) % DEMO.length, u = (G.t - since) % T, z = DEMO[at], v = old(), r = half(); wall([0, 2, 5, 9][at]); G.homeBtn(); G.muteBtn(); if (!foe) WM.sign('rd'); const tall = G.tw('ลายมือหมอ', 1) * 3 <= W - 8 && H > 330; G.txt('ลายมือหมอ', W / 2, 58 + Math.round(sp * 6) + (tall ? 4 : 0), { al: 'c', b: true, s: tall ? 3 : 2, c: '#fff', o: K, sh: '#2c5aa0' }); let y = 68 + Math.round(sp * 10) + (tall ? 4 : 0); const p = { x: 8, y, w: W - 16, h: Math.round(62 + sp * 12) }; pad(p.x, p.y, p.w, p.h, [0, 2, 5, 9][at], 'ใบสั่งยา'); G.txt(['16:00', '20:10', '00:50', '05:40'][at] + ' น.', p.x + p.w - 7, p.y + 17, { al: 'r', b: true, c: at > 1 ? C.red2 : '#2c5aa0' });
    const upto = u * 430, k = Math.min((p.w - 26) / z.w, (p.h - 28) / z.h, .95); I.crisp(c => { const tip = I.pen(c, z, p.x + 12, p.y + 22 + (p.h - 25 - z.h * k) / 2, k, '#1c2f86', upto); if (tip) hand(c, tip, DOCS[at].coat, upto > z.len ? 1 - E.in(G.cl((upto - z.len) / 130)) : 1); }, upto > z.len + 130 ? 'd' + at : undefined, p.y - 14, p.y + p.h + 10);
    y += p.h + 7 + Math.round(sp * 5); y += WM.talk('ann', 'พี่แอน', foe ? `${foe.name}ทำไว้ ${foe.n} แต้ม\nอ่านเองได้ 10 แต้ม\nใช้คำใบ้ได้ 5\nโทรถามหมอได้ 3` : 'อ่านเองได้ 10 แต้ม\nใช้คำใบ้ได้ 5\nโทรถามหมอได้ 3\nอย่าเดานะคะ', y, { since }) + 7 + Math.round(sp * 6); G.btn('go', 8, y, W - 16, 29, foe && !r ? 'เริ่มดวล' : v.day === day ? 'เล่นชุดใหม่' : r ? r.got.length < N ? `เล่นต่อ เหลือ ${N - r.got.length} ใบ` : 'ดูผลคืนนี้' : 'เริ่มจ่ายยา', begin, { main: true, pulse: true }); y += 35 + Math.round(sp * 4); if (!foe) G.btn('self', 8, y, W - 16, 22, 'เขียนเอง ให้แมวอ่าน', () => WM.go('khian'), { skin: 'dark', b: false }); y += 27; if (!foe && v.day === day && H - y > 14) G.txt(`คืนนี้ได้ ${v.pts}/100 ใน ${v.secs} วิ`, W / 2, Math.min(H - 4, y + 12), { al: 'c', c: '#fff', o: K });
  };
  WM.A.music('hub'); s.timed = () => phase === 'order' || phase === 'told'; s.kept = () => daily && WM.day() === day; s.stale = () => !duel && WM.day() !== day && !page && (phase === 'intro' || phase === 'end' && res.daily); s.again = () => !daily && begin; s.dbg = { get phase() { return phase; }, get q() { return q; }, get i() { return i; }, get set() { return set; }, get left() { return left; }, get res() { return res; }, begin, choose, phone, ask, go, share, night, set page(v) { page = v; } };
  return s;
};
/* #laimue is the reading game. A link that carries someone's handwriting still opens the writing game */
WM.scenes.laimue = arg => arg && !arg.duel ? WM.scenes.khian(arg) : reading(arg && arg.duel);
})();
