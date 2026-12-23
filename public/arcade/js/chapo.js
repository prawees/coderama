/* แมวเฉพาะทาง: eight four-second microgames, then a committee decides which specialty cat you are.
   The games are in js/micro.js, the cats and the matching rule in data/specialties.js. */
(() => {
const WM = window.WM, G = WM.G, C = G.C, K = C.K, E = G.ease, M = WM.MICRO, SP = WM.SPECS, IDS = Object.keys(SP), N = 8;
const FIRST = ['tok', 'ya', 'plob', 'ta', 'rab'];   // understood instantly, so one of these always opens a run
const full = id => WM.cat(SP[id].cat), head = (id, x) => WM.cat(Object.assign({ coat: SP[id].cat.coat, hat: SP[id].cat.hat, face: SP[id].cat.face, eyes: SP[id].cat.eyes, mouth: SP[id].cat.mouth, pose: 'head' }, x));
const sil = {}, dark = id => sil[id] || (sil[id] = (() => { const a = head(id), c = document.createElement('canvas'); c.width = a.width; c.height = a.height; const x = c.getContext('2d'); x.drawImage(a, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#1b2347'; x.fillRect(0, 0, c.width, c.height); return c; })());
const paws = (c, a = .1) => { G.rect(-9, -9, G.W + 18, G.H + 18, c); const d = (G.t * 9) % 24; for (let y = -24; y < G.H + 24; y += 24) for (let x = -24; x < G.W + 24; x += 24) WM.paw(x + (y / 24 & 1 ? 12 : 0) + d, y + d, `rgba(255,255,255,${a})`); };
const rays = (c, d) => { const g = G.g, cx = G.W / 2, cy = G.H * .36, r = G.H; G.rect(-9, -9, G.W + 18, G.H + 18, d); g.fillStyle = c; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832 + G.t * .14, b = a + .27; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); g.lineTo(cx + Math.cos(b) * r, cy + Math.sin(b) * r); g.fill(); } };

WM.scenes.chapo = () => {
  const s = { title: 'แมวเฉพาะทาง | เวรแมว' }, cats = () => WM.save.get('cats', {}), found = () => Object.keys(cats()).length;
  let phase = 'intro', t = 0, since = G.t, set = [], i = 0, m = null, q = null, p = {}, notes = {}, res = null, grade = 0, why = false, looked = null;
  const area = () => { const top = 28, bot = G.H - 18; return { W: G.W, H: G.H, top, bot, cx: Math.round(G.W / 2), cy: Math.round((top + bot) / 2) }; };

  /* ---------- flow ---------- */
  const begin = () => { const l = WM.rng((Math.random() * 1e9) | 0).mix(Object.keys(M)).slice(0, N); l.unshift(...l.splice(l.findIndex(k => FIRST.includes(k)), 1)); set = l; i = 0; p = {}; notes = {}; res = null; why = false; WM.A.music('micro'); cue(); };
  const cue = () => {
    t = 0; q = null; if (i >= N) { phase = 'seal'; since = G.t; WM.A.music(null); WM.A.rate = 1; WM.A.sfx.bell(); WM.say('กรรมการมีมติแล้ว'); return; }
    m = M[set[i]]; phase = 'cmd'; WM.A.rate = 1 + i * .03; WM.A.sfx.whoosh(); WM.say(m.cmd + ' ' + m.hint);
  };
  const start = () => { q = { t: 0, left: m.dur }; m.init(q, area()); phase = 'play'; t = 0; };
  const finish = () => { const v = G.cl(m.score(q)); p[set[i]] = v; notes[set[i]] = m.note(q); grade = v >= .8 ? 2 : v >= .45 ? 1 : 0; phase = 'mark'; t = 0; if (grade === 2) { WM.A.sfx.ok(4); G.burst(G.W / 2, G.H / 2, ['#fff', C.gold, '#8df0b4'], 22, 150); } else if (grade) WM.A.sfx.ok(1); else WM.A.sfx.sad(); };
  const decide = () => {
    const id = WM.matchSpec(p), w = SP[id].w, have = cats(), fresh = !have[id], best = set.map(k => [k, id === 'stray' ? -p[k] : (w[k] || 0) * (p[k] - WM.PAR[k])]).sort((a, b) => b[1] - a[1]);
    res = { id, fresh, why: best.slice(0, 3).filter((b, j) => j < 2 || b[1] > 0).map(b => notes[b[0]]) }; WM.save.set('cats', Object.assign({}, have, { [id]: (have[id] || 0) + 1 })); WM.save.set('chapo', { id, day: WM.day() }); WM.played('chapo');
  };
  const open = () => { if (phase !== 'seal') return; decide(); phase = 'open'; t = 0; WM.A.sfx.roll(); G.buzz([10, 40, 10, 40, 10, 40, 30]); };
  const reveal = () => { phase = 'result'; since = G.t; why = false; WM.A.music('hub'); WM.A.sfx.fanfare(); G.flash('#fff', .3); G.kick(4); for (let j = 0; j < 3; j++) G.burst(G.W * (.2 + j * .3), G.H * .3, [SP[res.id].c, '#fff', C.gold, C.red], 16, 170); WM.say('คุณคือแมว' + SP[res.id].th + ' ' + SP[res.id].line); };

  s.update = dt => {
    t += dt;
    if (phase === 'cmd' && t > (i < 2 ? 1.5 : 1.15)) start();
    else if (phase === 'play') { q.t += dt; q.left -= dt; if (m.tick) m.tick(q, dt, area()); if (q.left < 1.5 && Math.floor(q.left * 4) !== Math.floor((q.left + dt) * 4)) WM.A.sfx.tick(); if (q.done || q.left <= 0) finish(); }
    else if (phase === 'mark' && t > .85) { i++; cue(); } else if (phase === 'open' && t > 1.25) reveal();
  };
  s.down = (x, y) => { if (phase === 'play' && m.down) m.down(q, x, y, area()); };
  s.extra = (x, y) => { if (phase === 'play' && set[i] === 'tok') m.down(q, x, y, area()); };   // second thumb
  s.move = (x, y) => { if (phase === 'play' && m.move) m.move(q, x, y, area()); };
  s.up = (x, y) => { if (phase === 'play' && m.up) m.up(q, x, y, area()); };
  /* the button games can be played from the keyboard too */
  s.key = k => { if (phase === 'play' && (k === ' ' || k === 'Enter') && ['tok', 'chok', 'ya'].includes(set[i])) { const z = area(); m.down(q, z.cx, z.cy, z); return true; } };

  /* ---------- the run ---------- */
  const pips = () => { const w = 11, x0 = G.W / 2 - N * w / 2; for (let j = 0; j < N; j++) { const v = p[set[j]], c = v === undefined ? (j === i ? '#fff' : 'rgba(26,28,44,.45)') : v >= .8 ? '#6fe39a' : v >= .45 ? C.gold : '#ff8f9c'; G.rect(x0 + j * w, 8, 9, 9, K); G.rect(x0 + j * w + 1, 9, 7, 7, c); } };
  const bar = v => { const W = G.W, y = G.H - 13; G.box(8, y, W - 16, 9, '#1a1c2c'); G.rect(10, y + 2, (W - 20) * G.cl(v), 5, v < .3 ? '#ff8f9c' : C.gold); G.rect(10, y + 2, (W - 20) * G.cl(v), 1, 'rgba(255,255,255,.6)'); };
  const cmd = () => {
    const W = G.W, H = G.H, a = G.cl(t / .22), y = Math.round(H * .4), k = Math.min(4, Math.floor((W - 16) / G.tw(m.cmd, 1))), up = E.back(G.cl((t - .1) / .35)); paws(m.bg); pips(); const cat = full(m.spec); G.img(cat, W / 2 - 46, H - up * 112, { s: 2 });
    G.txt(m.cmd, W / 2, y - (1 - E.back(a)) * 60, { al: 'c', b: true, s: k, c: '#fff', o: K, sh: K }); if (t > .16) { const L = G.wrap(m.hint, W - 30, true), h = L.length * 17 + 10; G.box(12, y + 14, W - 24, h, '#1a1c2c'); L.forEach((l, j) => G.txt(l, W / 2, y + 30 + j * 17, { al: 'c', b: true, c: C.gold })); }
  };
  const play = () => { paws(m.bg, .07); m.draw(q, area()); pips(); bar(q.left / m.dur); G.homeBtn(); G.muteBtn(); };
  const stamp = () => { const a = E.back(G.cl(t / .16)), w = ['พัง!', 'พอได้', 'เป๊ะ!'][grade], c = [C.red, '#e0a01c', '#2f9e5c'][grade], W = G.W, y = Math.round(G.H * .47), L = G.wrap(notes[set[i]], W - 28), h = 46 + L.length * 17; WM.dim(.35 * G.cl(t / .2)); G.box(8, y - 34 + (1 - a) * 40, W - 16, h, '#fffdf4', { lo: '#e5dcc0', drop: true }); G.txt(w, W / 2, y + (1 - a) * 40, { al: 'c', b: true, s: 2, c }); L.forEach((l, j) => G.txt(l, W / 2, y + 20 + j * 17 + (1 - a) * 40, { al: 'c', c: K })); };

  /* ---------- the envelope ---------- */
  const envelope = () => {
    const W = G.W, H = G.H, o = phase === 'open' ? t : 0, sh = o ? Math.round((Math.random() - .5) * Math.min(6, o * 6)) : 0, w = 132, h = 84, x = Math.round(W / 2 - w / 2) + sh, y = Math.round(Math.max(H * .3, 90)) + (o ? 0 : Math.round(Math.sin(G.t * 2.4) * 2)), lift = E.out(G.cl((o - .55) / .5)) * 58; G.rect(-9, -9, W + 18, H + 18, '#7d2f3d'); for (let j = 0; j < H; j += 16) G.rect(-9, j, W + 18, 1, '#6b2532'); G.homeBtn(); G.muteBtn();
    G.txt('ผลการคัดเลือก', W / 2, 52, { al: 'c', b: true, s: G.tw('ผลการคัดเลือก', 1) * 2 <= W - 12 ? 2 : 1, c: C.gold, o: K }); G.txt('แพทย์เฉพาะทาง (แผนกแมว)', W / 2, 72, { al: 'c', c: '#ffd9df' });
    G.rect(x + 4, y + 8, w, h, 'rgba(20,18,31,.35)'); G.box(x, y, w, h, '#b98a4a'); if (lift) { G.box(x + 12, y + 8 - lift, w - 24, h - 14, '#fffdf4', { lo: '#e5dcc0' }); G.txt('ลับมาก', W / 2 + sh, y + 28 - lift, { al: 'c', b: true, c: C.red }); }
    const g = G.g, tri = (pts, c) => { g.fillStyle = c; g.beginPath(); pts.forEach(([a, b], j) => g[j ? 'lineTo' : 'moveTo'](a, b)); g.fill(); }; G.box(x, y + 20, w, h - 20, '#e8b96c', { lo: '#c2904a' }); tri([[x + 2, y + 21], [x + w / 2, y + 62], [x + w - 2, y + 21], [x + w - 2, y + 24], [x + w / 2, y + 66], [x + 2, y + 24]], '#c2904a'); if (!lift) { tri([[x + 1, y + 1], [x + w - 1, y + 1], [x + w / 2, y + 54]], '#f3cd8b'); tri([[x + 1, y + 1], [x + w / 2, y + 54], [x + w - 1, y + 1], [x + w - 4, y + 1], [x + w / 2, y + 50], [x + 4, y + 1]], '#a87838'); } G.box(W / 2 - 13 + sh, y + 40, 26, 24, C.red, { hi: '#ff96a4', lo: C.red2 }); WM.paw(W / 2 - 6 + sh, y + 47, '#ffd3da');
    if (phase === 'seal') { const top = y + h + 18, b = WM.talk('bob', 'อ.บ๊อบ', 'คุยกันแล้วครับ คิดอยู่สองวินาที', top, { since }); G.zone('env', x, y, w, h, open); G.btn('open', W / 2 - 60, Math.min(H - 38, top + b + 12), 120, 30, 'เปิดซอง', open, { main: true, pulse: true }); }
  };

  /* ---------- who you are ---------- */
  const pair = (S, x, y, w) => { const row = (a, d, yy, c) => { const n = G.txt(a, x, yy, { c }); G.txt(d[0], x + n + 5, yy, { b: true, c: K }); }; row('เข้าเวรกับ', S.duo, y, '#23754a'); row('อย่าจับคู่กับ', S.foe, y + 17, C.red2); };
  const result = () => {
    const W = G.W, H = G.H, id = looked || res.id, S = SP[id], L = G.wrap(S.line, W - 30, true), ev = why ? [].concat(...(looked ? [] : res.why).map(n => G.wrap('• ' + n, W - 30))) : [], gd = why ? G.wrap('เด่น: ' + S.good, W - 30) : [], bd = why ? G.wrap('แลกกับ: ' + S.bad, W - 30) : [], du = why ? G.wrap(`${S.duo[0]}: ${S.duo[1]}`, W - 30) : [], fo = why ? G.wrap(`${S.foe[0]}: ${S.foe[1]}`, W - 30) : [];
    rays(S.c, S.d); const big = H > 352 && G.tw(S.th, 1) * 3 <= W - 14, k = big ? 3 : G.tw(S.th, 1) * 2 <= W - 14 ? 2 : 1, ny = big ? 66 : 50, by = H - 60, ph = why ? 14 + (ev.length ? ev.length * 16 + 21 : 0) + (gd.length + bd.length) * 16 + (looked ? (du.length + fo.length) * 16 : 0) : L.length * 17 + 50, py = by - ph - 6, z = py - ny >= 200 && W >= 176 ? 3 : 2, cy = Math.max(ny - 9 * z, Math.min(py - 61 * z, ny + 2 + Math.max(0, (py - ny - 64 * z) / 2))), a = E.back(G.cl((G.t - since) / .4));
    G.img(full(id), W / 2 - 23 * z, cy + (1 - a) * 60 + Math.round(Math.sin(G.t * 2.6) * 1.5), { s: z }); G.homeBtn(); G.muteBtn(); G.txt(looked ? 'แมวหมายเลข ' + (IDS.indexOf(id) + 1) : res.fresh ? 'แมวตัวใหม่! คุณคือ' : 'กรรมการยืนยัน คุณคือ', W / 2, 19, { al: 'c', c: '#fff', o: K }); G.txt(S.th, W / 2, ny, { al: 'c', b: true, s: k, c: '#fff', o: K, sh: K });
    G.box(6, py, W - 12, ph, '#fffdf4', { lo: '#e5dcc0', drop: true });
    if (!why) { L.forEach((l, j) => G.txt(l, W / 2, py + 18 + j * 17, { al: 'c', b: true, c: S.d })); const y = py + L.length * 17 + 10; for (let x = 14; x < W - 14; x += 4) G.rect(x, y, 2, 1, '#d8cfb4'); pair(S, 16, y + 16, W); }
    else { let y = py + 17; if (ev.length) { G.txt('กรรมการให้เหตุผลว่า', 14, y, { b: true, c: S.d }); y += 18; for (const l of ev) { G.txt(l, 14, y, { c: K }); y += 16; } y += 3; } for (const l of gd) { G.txt(l, 14, y, { c: '#23754a' }); y += 16; } for (const l of bd) { G.txt(l, 14, y, { c: C.red2 }); y += 16; } if (looked) for (const l of du.concat(fo)) { G.txt(l, 14, y, { c: C.dim }); y += 16; } }
    if (looked) { G.btn('bk', 8, by, W - 16, 26, 'กลับไปสมุดแมว', () => { looked = null; why = false; phase = 'book'; since = G.t; }, { main: true }); G.btn('why', 8, by + 33, W - 16, 21, why ? 'ดูตัวแมว' : 'อ่านแฟ้มประวัติ', () => { why = !why; }, { skin: 'white', b: false }); return; }
    G.btn('share', 8, by, W - 16, 26, 'อวดว่าเป็นแมวอะไร', () => WM.share({ draw: card, text: text(), file: 'chapo-' + id }), { main: true }); const w = Math.floor((W - 26) / 3); G.btn('why', 8, by + 33, w, 21, why ? 'ดูแมว' : 'ทำไม', () => { why = !why; }, { skin: 'white', b: false }); G.btn('again', 13 + w, by + 33, w, 21, 'สอบใหม่', begin, { skin: 'dark', b: false }); G.btn('book', 18 + w * 2, by + 33, w, 21, `${found()}/13`, () => { phase = 'book'; since = G.t; }, { skin: 'white', b: false, dx: 7, icon: (x, y) => WM.paw(x + w / 2 - 24, y + 5, '#c4611a') });
  };
  const text = () => { const S = SP[res.id]; return [`แมวเฉพาะทาง 🐱🩺`, `กรรมการมีมติว่าเราคือแมว${S.th}`, `"${S.line}"`, `เข้าเวรกับ: ${S.duo[0]}`, `อย่าจับคู่กับ: ${S.foe[0]}`, WM.link('chapo')].filter(Boolean).join('\n'); };
  const card = () => {
    const S = SP[res.id], ids = Object.keys(SP).filter(k => k !== res.id), at = ids.length * (res.id.charCodeAt(0) % 7) / 7 | 0; WM.cardFrame('แมวเฉพาะทาง', S.d, [0, 3, 6, 9].map(i => SP[ids[(at + i) % ids.length]].cat));
    G.txt('กรรมการมีมติว่าฉันคือ', 90, 79, { al: 'c', c: '#ffe08a', s: G.sm }); G.g.globalAlpha = .55; G.disc(48, 192, 48, S.c); G.g.globalAlpha = 1; G.txt(S.th, 90, 108, { al: 'c', b: true, s: 2, c: '#fff', o: K, sh: K }); G.img(full(res.id), 2, 122, { s: 2 });
    G.bubble(S.line, 97, 122, 77, { b: true, c: S.d, s: G.sm }); [['เข้าเวรกับ', S.duo[0], '#23754a'], ['อย่าจับคู่กับ', S.foe[0], C.red2]].forEach(([a, b, c], i) => { const y = 186 + i * 32; G.txt(a, 135, y + 10, { al: 'c', c: '#fff', o: K, s: G.sm }); G.txt(b, 135, y + 24, { al: 'c', b: true, c: '#ffe08a', o: K }); });
  };

  /* ---------- the collection ---------- */
  const book = () => {
    const W = G.W, H = G.H, have = cats(), n = found(), cw = Math.floor((W - 12) / 3), top = 46, rh = Math.min(64, Math.floor((H - top - 34) / 5)); paws('#29366f', .05); G.homeBtn(); G.muteBtn(); G.txt('สมุดแมว', W / 2, 18, { al: 'c', b: true, c: C.gold, o: K }); G.txt(n >= 13 ? 'ครบทุกตัวแล้ว ไปอ่านหนังสือได้' : `เจอแล้ว ${n} จาก 13 ตัว`, W / 2, 36, { al: 'c', c: '#c9d6ff' });
    IDS.forEach((id, j) => { const last = j === 12, x = last ? W / 2 - cw / 2 : 6 + (j % 3) * cw, y = top + Math.floor(j / 3) * rh, S = SP[id], ok = have[id]; G.box(x + 1, y, cw - 3, rh - 3, ok ? S.c : '#3a4a86', { lo: ok ? S.d : '#232d57' }); const g = G.g; g.save(); g.beginPath(); g.rect(x + 3, y + 2, cw - 7, rh - 8); g.clip(); G.img(ok ? head(id) : dark(id), x + cw / 2 - 24, y + Math.min(2, rh - 58), {}); g.restore(); G.txt(ok ? S.short : '???', x + cw / 2 - .5, y + rh - 8, { al: 'c', b: true, c: '#fff', o: K }); if (ok > 1) G.txt('x' + ok, x + cw - 7, y + 13, { al: 'r', c: '#fff', o: K }); G.zone('c' + id, x, y, cw - 2, rh - 3, () => { if (ok) { looked = id; phase = 'result'; why = false; since = G.t; WM.A.sfx.meow(1.1, .7); } else { WM.A.sfx.tock(); G.pop(id === 'stray' ? 'ต้องไม่ทำอะไรเลย' : 'ยังไม่เจอตัวนี้', G.cl(x + cw / 2, 50, W - 50), y + 24, { l: .9 }); } }); });
    G.btn('go', 8, H - 28, W - 16, 24, res ? 'กลับไปดูผล' : 'สอบเลย', () => { if (res) { phase = 'result'; since = G.t; } else begin(); }, { main: true });
  };
  let talkH = 74;
  const intro = () => {
    const W = G.W, H = G.H, n = found(); paws('#7a63c4'); G.homeBtn(); G.muteBtn(); const k = G.tw('แมวเฉพาะทาง', 1) * 2 <= W - 6 ? 2 : 1; G.txt('แมวเฉพาะทาง', W / 2, 54, { al: 'c', b: true, s: k, c: '#fff', o: K, sh: K }); G.txt(`${N} ด่าน ด่านละ 4 วิ`, W / 2, 74, { al: 'c', b: true, c: C.gold, o: K });
    const show = ['ortho', 'ob', 'skin', 'er', 'surg', 'radio', 'ped', 'anes', 'eye', 'med', 'ent', 'psych'], free = H - 84 - talkH - 74, z = free > 142 ? 2 : 1, y = 84 + Math.max(0, (free - 66 * z) / 2), step = 50 * z, off = (G.t * 22 * z) % (show.length * step); G.rect(-9, y + 58 * z, W + 18, 8 * z, '#5b46a3'); show.concat(show).forEach((id, j) => { const x = j * step - off; if (x > -step && x < W) G.img(full(id), x, y - 4 * z - Math.abs(Math.round(Math.sin(G.t * 7 + j) * 2)) * z, { s: z }); });
    talkH = WM.talk('bob', 'อ.บ๊อบ', 'เลือกแผนกไม่ได้ใช่ไหมครับ ให้มือคุณเลือกให้', H - 68 - talkH, { since }); G.btn('go', 8, H - 60, W - 16, 28, 'เข้าห้องสอบ', begin, { main: true, pulse: true }); G.btn('book', W / 2 - 50, H - 26, 100, 20, `สมุดแมว ${n}/13`, () => { phase = 'book'; since = G.t; }, { skin: 'dark', b: false });
  };
  s.draw = () => { ({ intro, cmd, play, mark: () => { play(); stamp(); }, seal: envelope, open: envelope, result, book })[phase](); };
  WM.A.music('hub'); s.dbg = { get phase() { return phase; }, get id() { return set[i]; }, get q() { return q; }, get p() { return p; }, get set() { return set; }, area, begin, open, jump(ids) { set = ids; i = 0; p = {}; notes = {}; WM.A.music('micro'); cue(); }, show(id, fresh = true) { res = { id, fresh, why: ['ตอกไป 31 ทีใน 4 วิ', 'ไม่กดปุ่มที่ห้ามกด'] }; phase = 'result'; since = G.t - 9; why = false; looked = null; }, share: () => ({ draw: card, text: text() }) };
  return s;
};
})();
