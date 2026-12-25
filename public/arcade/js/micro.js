/* แมวเฉพาะทาง: the microgames. Each one lasts about five seconds and is understood from a single word. There are more in js/micro2.js.
   What a good score says about you is in data/asks.js (WM.PLAYS).

   cmd    the one-word order                 hint  what to do with your finger
   dur    seconds                            bg    background colour
   init(s, z)   z = {W, H, cx, cy, top, bot} the play area
   tick(s, dt, z)   down/move/up(s, x, y, z)   draw(s, z)
   score(s) -> 0..1                          note(s) -> the line the committee reads out about you
   keys   a space bar tap counts as down()   multi  a second thumb counts too
   Set s.done = true to finish early. s.t counts up, s.left counts down. */
(() => {
const WM = window.WM, G = WM.G, C = G.C, K = C.K, cat = WM.cat, S = WM.A.sfx, cl = G.cl, E = G.ease;
const M = WM.MICRO = {}, canv = {}, mk = (k, w, h, f) => canv[k] || (canv[k] = (() => { const p = new WM.Px(w, h); f(p); return p.canvas(); })());
const label = (s, x, y, c = '#fff') => G.txt(s, x, y, { al: 'c', b: true, c, o: K });
/** a big spectator head, its ears dy below the middle of the play area */
const fan = (o, z, dy) => G.img(cat(Object.assign({ pose: 'head' }, o)), z.cx - 46, z.cy + dy - 26, { s: 2 });
/** an arm reaching in from the right side of the screen, its paw closed around a handle at (x,y) */
const grip = (coat, wear, x, y, z) => WM.punch.arm(coat, z.W + 18, y + 24, x, y, 1, { sleeve: 99, cloth: WM.cloth(wear), paw: mk('grip' + coat, 26, 26, p => {
  const c = WM.COATS[coat], f = c.belly || c.light; p.blob(14, 13, 9.4, 9, f, 2.2).shade(f, c.dark, null, 2).outline(); for (const [x, y] of [[8, 6.6], [6.4, 13], [8, 19.4]]) p.put(new WM.Px(26, 26).blob(x, y, 4.6, 3.5, f, 2.1).shade(f, c.dark, null, 1).outline()); }) });

/* ortho: hammer the nail */
M.tok = { cmd: 'ตอก!', hint: 'แตะรัว ๆ เลย', dur: 4, bg: '#ea8436', spec: 'ortho',
  init(s) { s.n = 0; s.h = 0; }, down(s, x, y, z) { s.n++; s.h = .08; S.hammer(); G.kick(2.5); G.buzz(10); G.burst(z.cx + 8, z.cy + 14 + (s.n % 9) * 3, ['#fff', C.gold], 4, 90); if (s.n % 9 === 0) { S.stamp(); G.pop('จม!', z.cx - 44, z.cy, { c: C.gold }); } }, tick(s, dt) { s.h -= dt; },
  draw(s, z) {
    const bone = mk('bone', 134, 46, p => { const c = '#fbf6ea'; p.rect(18, 14, 98, 18, c).blob(16, 13, 12, 12, c).blob(16, 33, 12, 12, c).blob(118, 13, 12, 12, c).blob(118, 33, 12, 12, c).shade(c, '#d8cbb0', '#ffffff', 3).outline(); }), by = z.cy + 44; G.img(bone, z.cx - 67, by);
    const d = (s.n % 9) * 3, ny = by - 28 + d; G.rect(z.cx + 5, ny, 7, by - ny + 16, K); G.rect(z.cx + 6, ny, 5, by - ny + 15, '#c3cad8'); G.rect(z.cx + 6, ny, 2, by - ny + 15, '#eef3fb'); G.rect(z.cx, ny - 5, 17, 6, K); G.rect(z.cx + 1, ny - 4, 15, 4, '#dfe6f2');
    const ham = mk('hammer', 58, 40, p => { p.line(22, 18, 54, 34, '#b8773f', 5).shade('#b8773f', '#8a5429', '#d99a5c', 2); const q = new WM.Px(58, 40); q.rect(4, 6, 22, 20, '#9aa6bd').shade('#9aa6bd', '#68748c', '#d5dcea', 3).rect(3, 22, 24, 5, '#7c879d').outline(); p.outline().put(q); }); const dn = s.h > 0; G.img(ham, z.cx - 8 + (dn ? 0 : 6), ny - 31 - (dn ? 0 : 26), { r: dn ? .0001 : .5 }); grip('orange', 'green', z.cx + (dn ? 42 : 40), ny + (dn ? 0 : -17), z);
    G.img(cat({ coat: 'cow', eyes: s.h > 0 ? 'wow' : 'cry', mouth: s.h > 0 ? 'o' : 'frown', cast: true }), z.cx - 86, by - 34); G.txt(s.n, z.cx, z.top + 42, { al: 'c', b: true, s: 3, c: '#fff', o: K, sh: K });
  }, score: s => cl((s.n - 7) / 25), note: s => s.n ? `ตอกตะปูไป ${s.n} ทีใน 4 วินาที` : 'ถือค้อนไว้เฉย ๆ ไม่ได้ตอก' };

/* surgery: run the thread through the dots */
const DOTS = 11;
M.yeb = { cmd: 'เย็บ!', hint: 'ลากนิ้วผ่านจุดให้ครบ', dur: 4.2, bg: '#2f9e86', spec: 'surg',
  init(s, z) { s.k = 0; const f = Math.random() < .5 ? 1 : -1; s.p = Array.from({ length: DOTS }, (_, i) => [z.cx - 70 + i * 14, z.cy + 6 + (i % 2 ? f : -f) * (15 + Math.random() * 13)]); }, go(s, x, y) { while (s.k < DOTS && Math.hypot(x - s.p[s.k][0], y - s.p[s.k][1]) < 11) { s.k++; S.tock(); G.buzz(8); G.burst(s.p[s.k - 1][0], s.p[s.k - 1][1], ['#fff', '#7fd8ff'], 5, 60); if (s.k === DOTS) { s.done = true; s.fast = s.left; S.ok(4); } } s.x = x; s.y = y; },
  down(s, x, y) { this.go(s, x, y); }, move(s, x, y) { if (G.ptr.down) this.go(s, x, y); },
  draw(s, z) {
    G.box(z.cx - 84, z.cy - 40, 168, 94, '#fbd3bd', { lo: '#e0a98f', hi: '#ffe7da' }); for (let i = 0; i < 16; i++) { const x = z.cx - 70 + i * 9, y = z.cy + 6 + Math.sin(i * .48) * 7, shut = i * 9 < (s.k - 1) * 14; G.rect(x, y - (shut ? 1 : 4), 10, shut ? 2 : 8, '#a83248'); if (!shut) G.rect(x, y - 2, 10, 4, '#e8687a'); }
    const line = (a, b, c, w) => { const n = Math.max(2, Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.5 | 0); for (let i = 0; i <= n; i++) G.rect(a[0] + (b[0] - a[0]) * i / n - w / 2, a[1] + (b[1] - a[1]) * i / n - w / 2, w, w, c); }; for (let i = 1; i < s.k; i++) line(s.p[i - 1], s.p[i], '#1c2f86', 2); if (s.k && s.k < DOTS && G.ptr.down) line(s.p[s.k - 1], [s.x, s.y], '#1c2f86', 1);
    s.p.forEach(([x, y], i) => { const on = i === s.k, r = on ? 5 + (Math.floor(G.t * 8) % 2) : 3; G.rect(x - r - 1, y - r - 1, r * 2 + 2, r * 2 + 2, K); G.rect(x - r, y - r, r * 2, r * 2, i < s.k ? '#1c2f86' : on ? C.gold : '#fff'); }); fan({ coat: 'suphalak', hat: 'cap', face: ['mask'], eyes: s.done ? 'happy' : 'open' }, z, 66);
  }, score: s => s.k < DOTS ? s.k / DOTS * .55 : .62 + .38 * cl(s.fast / 2), note: s => s.k < DOTS ? `เย็บแผลได้ ${s.k} จาก ${DOTS} เข็ม` : `เย็บแผลครบ ${DOTS} เข็ม สวยด้วย` };

/* medicine: remember the labs */
const LABS = [['Na', ['118', '127', '141', '158']], ['K', ['2.4', '4.1', '5.8', '7.2']], ['Hb', ['5.1', '7.9', '11.6', '14.2']], ['Cr', ['0.8', '2.3', '5.7', '9.4']], ['Glu', ['41', '96', '288', '520']]];
M.jam = { cmd: 'จำ!', hint: 'จำแล็บไว้ เดี๋ยวหาย', dur: 5.6, bg: '#4a8fd6', spec: 'med',
  init(s) { const r = WM.rng((Math.random() * 1e9) | 0); s.c = r.mix(LABS).slice(0, 4).map(([n, v]) => ({ n, v: r.pick(v), all: v })); s.q = (r() * 4) | 0; s.o = r.mix([s.c[s.q].v].concat(r.mix(s.c[s.q].all.filter(v => v !== s.c[s.q].v)).slice(0, 2))); s.a = null; },
  draw(s, z) {
    const hid = s.t > 2.1; s.c.forEach((c, i) => { const x = z.cx - 84 + (i % 2) * 86, y = z.cy - 74 + (i >> 1) * 41, q = i === s.q, back = hid && !(s.a && q); G.box(x, y, 82, 37, back ? '#26498c' : '#fffdf4', { lo: back ? '#1b3569' : '#e5dcc0', drop: true }); if (back) { WM.paw(x + 35, y + 11, '#6f97dc'); if (q && Math.floor(G.t * 5) % 2) { G.rect(x, y, 82, 2, C.gold); G.rect(x, y + 35, 82, 2, C.gold); G.rect(x, y, 2, 37, C.gold); G.rect(x + 80, y, 2, 37, C.gold); } if (q) label(c.n, x + 17, y + 23, C.gold); } else { G.txt(c.n, x + 5, y + 12, { c: '#5d6785' }); G.txt(c.v, x + 78, y + 32, { al: 'r', b: true, s: 2, c: K }); } });
    if (hid) { label(`ค่า ${s.c[s.q].n} เท่าไหร่`, z.cx, z.cy + 23); s.o.forEach((v, i) => G.btn('lab' + i, z.cx - 84 + i * 57, z.cy + 32, 54, 34, v, () => { if (s.a) return; s.a = v; s.ok = v === s.c[s.q].v; s.fast = s.left; s.done = true; s.ok ? S.ok(3) : S.bad(); }, { skin: s.a === null ? 'white' : v === s.c[s.q].v ? 'green' : v === s.a ? 'red' : 'white' })); } else label('จำให้ได้ทั้งสี่ตัว', z.cx, z.cy + 25); fan({ coat: 'korat', face: ['glasses'], eyes: s.a ? (s.ok ? 'happy' : 'dizzy') : hid ? 'side' : 'big' }, z, hid ? 76 : 42);
  }, score: s => !s.a ? .12 : s.ok ? .64 + .36 * cl(s.fast / 2.2) : .1, note: s => !s.a ? 'จำแล็บได้ แต่ตอบไม่ทัน' : s.ok ? `เห็นแล็บแวบเดียว ก็จำค่า ${s.c[s.q].n} ได้` : `เห็นค่า ${s.c[s.q].n} แล้วลืมในสองวินาที` };

/* ob: catch the kittens. The ones you miss land on their feet, because cats. */
M.rab = { cmd: 'รับ!', hint: 'ลากผ้าไปรับลูกแมว', dur: 5, bg: '#ea7fa8', spec: 'ob',
  init(s, z) { const r = WM.rng((Math.random() * 1e9) | 0); s.x = z.cx; s.got = 0; let px = z.cx; s.k = Array.from({ length: 8 }, (_, i) => { px = cl(px + (r() < .5 ? -1 : 1) * (34 + r() * 50), 24, z.W - 24); return { x: px, at: .05 + i * .46, y: z.top + 4, coat: r.pick(WM.STREET), st: 0, v: 116 + r() * 34 }; }); },
  move(s, x, y, z) { s.tx = cl(x, 29, z.W - 29); }, down(s, x, y, z) { s.tx = cl(x, 29, z.W - 29); },
  tick(s, dt, z) { if (s.tx) s.x += (s.tx - s.x) * Math.min(1, dt * 26); const by = z.bot - 58; for (const k of s.k) { if (s.t < k.at) continue; if (!k.st) { k.y += k.v * dt * (1 + s.t * .08); if (k.y > by - 8 && k.y < by + 12 && Math.abs(k.x - s.x) < 25) { k.st = 1; k.at2 = s.t; s.got++; S.meow(1.5 + Math.random() * .4, .45); G.burst(k.x, by, ['#fff', '#ffd3e0', C.gold], 7, 80); G.buzz(10); } else if (k.y > z.bot - 20) { k.st = 2; k.at2 = s.t; S.boing(); G.pop('ลงพื้นเองได้', cl(k.x, 38, z.W - 38), z.bot - 40, { l: .6, at: 'land' }); } } } if (s.k.every(k => k.st)) s.done = true; },
  draw(s, z) { const by = z.bot - 58; for (const k of s.k) { if (s.t < k.at) continue; const im = cat({ coat: k.coat, pose: 'ball' }), q = s.t - k.at2; if (!k.st) G.img(im, k.x - 13, k.y - 22, { r: s.t * 5 + k.at * 7 }); else if (k.st === 2) G.img(im, k.x - 13, z.bot - 27 - Math.abs(Math.sin(cl(q / .4) * 6.28)) * 9 * (1 - cl(q / .4))); } G.img(cat({ coat: 'calico', hat: 'cappat', wear: 'pink', armL: 1, armR: 1, eyes: 'wow', mouth: 'o' }), s.x - 23, z.bot - 62); const x = s.x - 29; G.rect(x, by - 5, 58, 13, K); G.rect(x + 1, by - 4, 56, 11, '#fbe3ec'); for (let i = 0; i < 7; i++) G.rect(x + 3 + i * 8, by - 4, 4, 11, '#f7a9c4'); const n = Math.min(3, s.got); for (let i = 0; i < n; i++) { const k = s.k.filter(q => q.st === 1)[s.got - 1 - i]; G.g.drawImage(cat({ coat: k.coat, pose: 'ball' }), 0, 0, 26, 21, Math.round(s.x - 13 + (i - (n - 1) / 2) * 17), by - 25, 26, 21); } G.txt(s.got, z.cx, z.top + 34, { al: 'c', b: true, s: 2, c: '#fff', o: K, sh: K }); },
  score: s => Math.pow(s.got / 8, 1.25), note: s => s.got ? `รับลูกแมวทัน ${s.got} จาก 8 ตัว` : 'รับไม่ทันสักตัว แต่ลูกแมวลงพื้นเองได้' };

/* pediatrics: stroke slowly */
M.plob = { cmd: 'ปลอบ!', hint: 'ลูบหัวน้องช้า ๆ', dur: 4.6, bg: '#f0b22e', spec: 'ped',
  init(s) { s.c = 0; s.v = 0; s.bad = 0; }, move(s, x, y) { if (!G.ptr.down) return; const d = s.lx === undefined ? 0 : Math.hypot(x - s.lx, y - s.ly); s.acc = (s.acc || 0) + d; s.lx = x; s.ly = y; }, down(s, x, y) { s.lx = x; s.ly = y; }, up(s) { s.lx = undefined; },
  tick(s, dt) { const v = (s.acc || 0) / Math.max(dt, .004); s.acc = 0; s.v += (v - s.v) * Math.min(1, dt * 9); if (s.v > 22 && s.v < 165) { s.c += dt * 33; if (Math.floor(s.c / 14) !== Math.floor((s.c - dt * 33) / 14)) { S.purr(); G.pop('♥', G.ptr.x, G.ptr.y - 14, { c: '#ff8fae', l: .6 }); } } else if (s.v > 235) { s.c = Math.max(0, s.c - dt * 40); s.bad += dt; if (Math.floor(s.t * 3) !== Math.floor((s.t - dt) * 3)) S.meow(1.7, .4); } if (s.c >= 100) { s.done = true; s.fast = s.left; S.ok(3); } },
  draw(s, z) { const hot = s.v > 235, k = s.c, y = z.cy - 40; G.img(cat({ coat: 'cream', pose: 'head', eyes: hot ? 'angry' : k > 85 ? 'happy' : k > 45 ? 'sleepy' : 'cry', mouth: hot ? 'fang' : k > 60 ? 'w' : k > 30 ? 'flat' : 'open' }), z.cx - 69 + (hot ? (Math.floor(G.t * 24) % 2) * 2 - 1 : 0), y - 34, { s: 3 }); const w = 120, x = z.cx - 60, by = z.cy + 74; G.box(x, by, w, 13, '#fff'); G.rect(x + 2, by + 2, (w - 4) * k / 100, 9, k > 60 ? '#46b574' : '#f7a1b8'); label(hot ? 'แรงไป เบา ๆ' : k > 85 ? 'หลับแล้ว' : k < 5 ? 'ลูบหัวน้อง' : '', z.cx, by + 28); if (G.ptr.down) { G.rect(G.ptr.x - 9, G.ptr.y - 9, 18, 18, K); WM.paw(G.ptr.x - 6, G.ptr.y - 5, '#fff'); } },
  score: s => s.c >= 100 ? .62 + .38 * cl(s.fast / 1.3) : s.c / 100 * .55, note: s => s.c >= 100 ? 'ลูบหัวแป๊บเดียว น้องหลับเลย' : s.bad > .5 ? 'ลูบแรงไปหน่อย จนน้องขู่ใส่' : 'ปลอบแล้ว แต่น้องยังไม่หยุดร้อง' };

/* emergency: synchronised cardioversion, so the timing really does matter */
M.chok = { cmd: 'ช็อก!', hint: 'แตะตอนเข็มเข้าช่องเขียว', dur: 4.2, bg: '#d9475a', spec: 'er',
  init(s) { s.z = .3 + Math.random() * .45; s.ph = Math.random() * 6; s.hit = null; }, pos: s => .5 - .5 * Math.cos(s.t * 4.1 + s.ph), down(s) { if (s.hit !== null) return; s.p = this.pos(s); s.hit = Math.abs(s.p - s.z); s.at = s.t; S.zap(); G.flash('#fff', .2); G.kick(s.hit < .1 ? 6 : 3); G.buzz([60, 20, 30]); setTimeout(() => s.hit < .1 ? S.ok(4) : S.bad(), 260); }, tick(s) { if (s.hit !== null && s.t - s.at > .75) s.done = true; },
  draw(s, z) {
    const w = Math.min(190, z.W - 24), x = z.cx - w / 2, y = z.top + 8, h = 64, my = y + 40, ok = s.hit !== null && s.hit < .1; G.box(x, y, w, h, '#0d1d18', { hi: '#2b4b40' }); let py = null; for (let i = 0; i < w - 8; i += 2) { const q = i * .13 + s.t * 11, v = ok ? (((i + s.t * 60) % 46) < 6 ? -16 + ((i + s.t * 60) % 6) * 6 : 0) : Math.sin(q * 1.35) * 15 + Math.sin(q * 2.7) * 3, yy = my + v; G.rect(x + 4 + i, Math.min(yy, py === null ? yy : py), 2, Math.max(2, Math.abs(yy - (py === null ? yy : py))), ok ? '#6dff9d' : '#ffd24a'); py = yy; }
    G.txt(s.hit === null ? 'VT  sync' : ok ? 'sinus!' : 'VT  เหมือนเดิม', x + 6, y + 14, { c: '#8fdab4' }); const zap = s.hit !== null && s.t - s.at < .3; G.img(cat({ coat: 'cow', eyes: zap ? 'wow' : ok ? 'happy' : 'dizzy', mouth: zap ? 'fang' : ok ? 'w' : 'o', pose: zap ? 'fly' : 'loaf' }), z.cx - 46, z.cy - 48 - (zap ? 14 : 0), { s: 2 }); if (zap) for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28 + G.t * 9; G.rect(z.cx + Math.cos(a) * 52, z.cy + 10 + Math.sin(a) * 40, 5, 5, C.gold); }
    const bw = w, by = z.cy + 82, bx = x; G.box(bx, by, bw, 18, '#2a2f4a'); G.rect(bx + 2 + (bw - 4) * (s.z - .1), by + 2, (bw - 4) * .2, 14, '#46b574'); G.rect(bx + 2 + (bw - 4) * (s.z - .035), by + 2, (bw - 4) * .07, 14, '#8df0b4'); const m = s.hit === null ? this.pos(s) : s.p; G.rect(bx + 1 + (bw - 5) * m, by - 4, 5, 26, K); G.rect(bx + 2 + (bw - 5) * m, by - 3, 3, 24, '#fff');
  }, score: s => s.hit === null ? .08 : cl(1.02 - s.hit / .24), note: s => s.hit === null ? 'รอจังหวะช็อกนานไป จนหมดเวลา' : s.hit < .035 ? 'ช็อกตรงจังหวะเป๊ะ' : s.hit < .1 ? 'ช็อกทันจังหวะพอดี' : 'ช็อกผิดจังหวะ สะดุ้งกันทั้งห้อง' };

/* anaesthesia: hold to keep the gas in the green */
M.lab = { cmd: 'หลับ!', hint: 'กดค้างให้อยู่ในช่องเขียว', dur: 5, bg: '#7f889c', spec: 'anes',
  init(s) { s.v = .25; s.dv = 0; s.in = 0; s.ph = Math.random() * 6; s.tot = 0; }, zone: s => .52 + .22 * Math.sin(s.t * 1.5 + s.ph), tick(s, dt) { s.dv += ((G.ptr.down ? 1.05 : -.95) - s.dv) * Math.min(1, dt * 7); s.v = cl(s.v + s.dv * dt * .85); s.ok = Math.abs(s.v - this.zone(s)) < .14; if (s.t > .5) { s.tot += dt; if (s.ok) s.in += dt; } if (s.ok && Math.floor(s.t * 2.2) !== Math.floor((s.t - dt) * 2.2)) S.beep(); },
  draw(s, z) { const x = z.cx + 46, y = z.cy - 70, h = 150, q = this.zone(s), low = s.v < q; G.box(x, y, 30, h, '#2a2f4a'); G.rect(x + 2, y + 2 + (h - 4) * (1 - q - .14), 26, (h - 4) * .28, '#46b574'); G.rect(x + 2, y + 2 + (h - 4) * (1 - q - .05), 26, (h - 4) * .1, '#8df0b4'); const vy = y + 2 + (h - 4) * (1 - s.v); G.rect(x - 7, vy - 4, 44, 9, K); G.rect(x - 6, vy - 3, 42, 7, s.ok ? '#fff' : C.gold); G.img(cat({ coat: 'smoke', pose: 'head', hat: 'night', eyes: s.ok ? 'shut' : low ? 'wow' : 'dizzy', mouth: s.ok ? 'w' : low ? 'o' : 'flat' }), z.cx - 78, z.cy - 44, { s: 2 }); if (s.ok) for (let i = 0; i < 3; i++) { const f = (G.t * .7 + i * .33) % 1; G.txt('z', z.cx - 4 + f * 16, z.cy - 34 - f * 26, { b: true, c: '#fff', o: K }); } label(s.ok ? 'หลับสบาย' : low ? 'ตื่นกลางคัน!' : 'ลึกไป!', z.cx - 32, z.cy + 72); },
  score: s => cl(s.in / Math.max(s.tot, .5) / .82), note: s => `คุมแก๊สให้อยู่ในช่องเขียวได้ ${Math.round(s.in / Math.max(s.tot, .5) * 100)}%` };

/* radiology: find what does not belong in the film */
const ICON = { bone: ['.WW.......WW.', 'WWWWWWWWWWWWW', '.WW.......WW.', '.............'], fish: ['..W.W.W....W.', 'WW.W.W.W.WWW.', 'W.WWWWWWWWW..', 'WW.W.W.W.WWW.', '..W.W.W....W.'], key: ['.WWW.........', 'W...WWWWWWWWW', 'W...W....W.W.', '.WWW.........'], ring: ['....W.W......', '.....W.......', '...WWWWW.....', '..W.....W....', '..W.....W....', '...WWWWW.....'], pill: ['..WWWWWWWW...', '.W...WWWWWW..', '.W...WWWWWW..', '..WWWWWWWW...'], coin: ['...WWWWW.....', '..WWW.WWW....', '..WW.WWWW....', '..WWW.WWW....', '...WWWWW.....'], mouse: ['..WW..WW.....', '..WWWWWWWWW..', '.WW.WWWWWWWW.', 'W.WWWWWWWWW.W', '..W.W...W.W.W'] };
M.ha = { cmd: 'หา!', hint: 'แตะอันที่ไม่เข้าพวก', dur: 5, bg: '#3b3b6d', spec: 'radio',
  init(s) { s.n = 0; this.deal(s); }, deal(s) { s.ic = Array.from({ length: 20 }, () => Math.random() < .5 ? 'fish' : 'bone'); s.odd = ['key', 'ring', 'pill', 'coin', 'mouse'][(Math.random() * 5) | 0]; s.at = (Math.random() * 20) | 0; s.fl = Array.from({ length: 20 }, () => Math.random() < .5); s.deal = s.t || 0; }, cell: (z, i) => [z.cx - 80 + (i % 4) * 40, z.cy - 72 + Math.floor(i / 4) * 27],
  down(s, x, y, z) { for (let i = 0; i < 20; i++) { const [a, b] = this.cell(z, i); if (x >= a && x < a + 40 && y >= b && y < b + 27) { if (i === s.at) { s.n++; S.ok(s.n); G.burst(a + 20, b + 13, ['#fff', '#8fdcff', C.gold], 10, 90); G.buzz(12); if (s.n >= 3) { s.done = true; s.fast = s.left; } else this.deal(s); } else { s.miss = (s.miss || 0) + 1; S.bad(); G.kick(3); s.left -= .35; } return; } } },
  draw(s, z) { G.box(z.cx - 86, z.cy - 82, 172, 152, '#cfe3f5', { lo: '#93b3cf' }); G.rect(z.cx - 81, z.cy - 77, 162, 142, '#10203a'); G.rect(z.cx - 81, z.cy - 77, 162, 3, '#1d3760'); for (let i = 0; i < 20; i++) { const [a, b] = this.cell(z, i), k = i === s.at ? s.odd : s.ic[i], im = mk('ic' + k, 26, 12, p => { ICON[k].forEach((r, j) => [...r].forEach((ch, q) => { if (ch === 'W') p.rect(q * 2, j * 2, 2, 2, '#cfeaff'); })); }); G.img(im, a + 7, b + 8, { flip: s.fl[i], r: .0001 }); } fan({ coat: 'konja', eyes: 'glow' }, z, 74); for (let i = 0; i < 3; i++) { G.box(z.cx - 25 + i * 18, z.top + 5, 14, 14, i < s.n ? '#46b574' : '#2a2f5a'); } },
  score: s => s.n >= 3 ? .62 + .38 * cl(s.fast / 2.6) : s.n / 3 * .55, note: s => s.n >= 3 ? 'หาของแปลกในฟิล์มเจอครบ 3 ชิ้น' : `หาของแปลกในฟิล์มเจอ ${s.n} จาก 3 ชิ้น` };

/* dermatology: sunscreen on every square inch */
M.ta = { cmd: 'ทา!', hint: 'ถูครีมกันแดดให้ทั่ว', dur: 4, bg: '#e0806f', spec: 'skin',
  init(s) { s.src = cat({ coat: 'wichian', pose: 'head', face: ['shades'] }); s.m = document.createElement('canvas'); s.m.width = s.m.height = 46; s.x = s.m.getContext('2d'); s.fur = document.createElement('canvas'); s.fur.width = s.fur.height = 46; const fx = s.fur.getContext('2d'); fx.drawImage(s.src, 0, 0); const im = fx.getImageData(0, 0, 46, 46), d = im.data; for (let i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] < 150) d[i + 3] = 0; fx.putImageData(im, 0, 0); s.need = []; for (let y = 1; y < 46; y += 3) for (let x = 1; x < 46; x += 3) if (d[(y * 46 + x) * 4 + 3] > 0) s.need.push([x, y, 0]); s.cov = 0; },
  rub(s, x, y, z) { const a = (x - (z.cx - 69)) / 3, b = (y - (z.cy - 84)) / 3; s.x.globalCompositeOperation = 'source-over'; s.x.fillStyle = '#fffdf8'; s.x.beginPath(); s.x.arc(a, b, 5, 0, 7); s.x.fill(); s.x.globalCompositeOperation = 'destination-in'; s.x.drawImage(s.fur, 0, 0); let n = 0; for (const p of s.need) { if (!p[2] && Math.hypot(p[0] - a, p[1] - b) < 6) p[2] = 1; n += p[2]; } const o = s.cov; s.cov = n / s.need.length; if (Math.floor(s.cov * 14) !== Math.floor(o * 14)) S.scratch(); if (s.cov >= .985) { s.done = true; s.fast = s.left; S.ok(4); } },
  down(s, x, y, z) { this.rub(s, x, y, z); s.px = x; s.py = y; }, move(s, x, y, z) { if (!G.ptr.down) return; const d = Math.hypot(x - s.px, y - s.py), n = Math.ceil(d / 9) || 1; for (let i = 1; i <= n; i++) this.rub(s, s.px + (x - s.px) * i / n, s.py + (y - s.py) * i / n, z); s.px = x; s.py = y; },
  draw(s, z) { const a = G.t * .5; for (let i = 0; i < 10; i++) { const q = a + i * .628; for (let r = 24; r < 40; r += 4) G.rect(z.W - 26 + Math.cos(q) * r - 2, z.top + 22 + Math.sin(q) * r - 2, 4, 4, '#ffe07a'); } G.rect(z.W - 44, z.top + 8, 36, 28, '#ffd24a'); G.rect(z.W - 40, z.top + 4, 28, 36, '#ffd24a'); const x = z.cx - 69, y = z.cy - 84; G.img(s.src, x, y, { s: 3 }); G.g.globalAlpha = .84; G.img(s.m, x, y, { s: 3 }); G.g.globalAlpha = 1; label(s.cov > .97 ? 'SPF 50 ทุกขน' : `ทาแล้ว ${Math.round(s.cov * 100)}%`, z.cx, z.cy + 74); },
  score: s => s.done && s.cov >= .985 ? .8 + .2 * cl(s.fast / 1.2) : cl((s.cov - .25) / .92), note: s => `ทากันแดดให้แมวได้ทั่ว ${Math.round(s.cov * 100)}%` };

/* ophthalmology: keep the light on the pupil */
M.leng = { cmd: 'เล็ง!', hint: 'กดค้างแล้วลากตามตาดำ', dur: 4.8, bg: '#5866c9', spec: 'eye',
  init(s) { s.on = 0; s.tot = 0; s.a = Math.random() * 6; s.b = Math.random() * 6; }, at(s, z) { const q = s.t * 1.16; return [z.cx + Math.sin(q * 1.9 + s.a) * 30 + Math.sin(q * 3.1 + s.b) * 11, z.cy - 4 + Math.cos(q * 1.5 + s.b) * 17 + Math.sin(q * 2.7 + s.a) * 8]; },
  tick(s, dt, z) { const [x, y] = this.at(s, z); s.ok = G.ptr.down && Math.hypot(G.ptr.x - x, G.ptr.y - y) < 15; if (s.t > .5) { s.tot += dt; if (s.ok) s.on += dt; } if (s.ok && Math.floor(s.t * 6) !== Math.floor((s.t - dt) * 6)) S.tick(); },
  draw(s, z) { const ball = mk('eyeball', 164, 112, p => { p.blob(82, 56, 79.6, 52.6, '#f8fbff', 2.1).shade('#f8fbff', '#c4d2ea', '#ffffff', 5); for (const [a, b, c, d] of [[8, 50, 26, 44], [12, 66, 30, 70], [156, 48, 140, 42], [150, 70, 136, 74], [26, 80, 40, 84]]) p.line(a, b, c, d, '#f3a9b4'); p.outline(); }), iris = mk('iris', 62, 62, p => { p.blob(31, 31, 29.6, 29.6, '#4fb3f6').shade('#4fb3f6', '#2b7fc0', '#9adcff', 4); for (let i = 0; i < 20; i++) { const q = i / 20 * 6.28; p.line(31 + Math.cos(q) * 16, 31 + Math.sin(q) * 16, 31 + Math.cos(q) * 26, 31 + Math.sin(q) * 26, '#3b98db'); } p.blob(31, 31, 9.6, 19.6, '#0d0f1c', 1.7).outline(); p.rect(21, 14, 7, 7, '#fff'); }), [x, y] = this.at(s, z); G.img(ball, z.cx - 82, z.cy - 60); /* the iris stays inside the eye */ G.g.save(); G.g.beginPath(); G.g.ellipse(z.cx, z.cy - 4, 79.6, 52.6, 0, 0, 7); G.g.clip(); G.img(iris, x - 31, y - 31); G.g.restore(); if (G.ptr.down) { const c = s.ok ? '#8df0b4' : '#ff8f9c', px = G.ptr.x, py = G.ptr.y; for (const [a, b, w, h] of [[-17, -1, 9, 3], [9, -1, 9, 3], [-1, -17, 3, 9], [-1, 9, 3, 9]]) { G.rect(px + a - 1, py + b - 1, w + 2, h + 2, K); G.rect(px + a, py + b, w, h, c); } } else label('แตะค้างที่ตาดำ', z.cx, z.cy + 74); if (G.ptr.down) label(s.ok ? 'ตรงแล้ว' : 'หลุด!', z.cx, z.cy + 74); },
  score: s => cl(s.on / Math.max(s.tot, .5) / .86), note: s => `เล็งไฟตรงตาดำได้ ${Math.round(s.on / Math.max(s.tot, .5) * 100)}%` };

/* ent: get the bean out without touching the walls. The bean moves as far as your finger does, so press anywhere and your thumb never covers it */
const TUBE = 13, SLACK = 7;   // half the width of the canal, and how far the bean may stray from the middle of it
M.khib = { cmd: 'คีบ!', hint: 'ลากถั่วออก อย่าโดนขอบ', dur: 6.2, bg: '#7d9c35', spec: 'ent',
  init(s, z) {
    s.u = 0; s.hit = 0; s.daze = 0; s.f = Math.random() < .5 ? 1 : -1; const g = Math.random() < .5 ? 1 : -1; s.P = Array.from({ length: 121 }, (_, i) => { const u = i / 120; return [z.cx + s.f * (66 - u * 134), z.cy + 4 + g * Math.cos(u * Math.PI * 3) * 36]; }); s.p = s.P[0].slice();
    const ox = z.cx - 86, oy = z.cy - 58, near = s.P.filter((_, i) => i % 2 === 0), p = new WM.Px(172, 124); p.each((x, y) => { let d = 1e9; for (const [a, b] of near) { const q = (a - ox - x) * (a - ox - x) + (b - oy - y) * (b - oy - y); if (q < d) d = q; } return d < TUBE * TUBE ? '#7a3341' : d < (TUBE + 2) * (TUBE + 2) ? '#5b2430' : d < (TUBE + 4) * (TUBE + 4) ? '#d98f7d' : undefined; }); s.map = p.canvas();
  },
  near(s, x, y) { let b = 0, d = 1e9; const c = Math.round(s.u * 120); for (let i = Math.max(0, c - 12); i <= Math.min(120, c + 12); i++) { const q = Math.hypot(x - s.P[i][0], y - s.P[i][1]); if (q < d) { d = q; b = i; } } return [b / 120, d]; },
  down(s, x, y) { s.hold = true; s.fx = x; s.fy = y; }, up(s) { s.hold = false; }, tick(s, dt) { s.daze -= dt; },
  move(s, x, y) {
    if (!s.hold || s.done) return; const dx = x - s.fx, dy = y - s.fy, n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 3)); s.fx = x; s.fy = y; if (s.daze > 0) return;
    for (let j = 0; j < n; j++) {
      s.p[0] += dx / n; s.p[1] += dy / n; const [u, d] = this.near(s, s.p[0], s.p[1]);
      if (d > SLACK) { s.hit++; s.u = Math.max(0, u - .08); const [a, b] = s.p; s.p = s.P[Math.round(s.u * 120)].slice(); s.daze = .3; S.meow(1.2, .5); G.kick(4); G.buzz(40); G.pop('เมี้ยว!', cl(a, 24, G.W - 24), b - 12, { c: '#fff', at: 'ouch' }); return; }
      s.u = u; if (u >= .985) { s.done = true; s.fast = s.left; S.ok(4); return; }
    }
  },
  draw(s, z) {
    G.box(z.cx - 86, z.cy - 58, 172, 124, '#f6b9a8', { lo: '#d98f7d', hi: '#ffd9cd' }); G.g.drawImage(s.map, z.cx - 86, z.cy - 58); const [bx, by] = s.p, ex = s.P[120], bean = mk('bean', 20, 20, p => { p.blob(9, 11, 7, 6, '#7ed06a').shade('#7ed06a', '#4d9a40', '#c0f0b0', 2).line(11, 6, 15, 2, '#4d9a40', 2).outline(); });
    label('ออก', ex[0] + s.f * 4, ex[1] + (ex[1] < z.cy ? 27 : -20), Math.floor(G.t * 4) % 2 ? '#fff' : C.gold); G.img(bean, bx - 10, by - 11, { r: s.daze > 0 ? Math.sin(s.daze * 50) * .5 + .001 : .001 }); if (!s.hold && !s.done && Math.floor(G.t * 5) % 2) for (const [a, b, w, h] of [[-12, -12, 24, 1], [-12, 11, 24, 1], [-12, -12, 1, 24], [11, -12, 1, 24]]) G.rect(bx + a, by + b, w, h, '#fff');
    fan({ coat: 'silver', hat: 'mirror', eyes: s.done ? 'happy' : s.daze > 0 ? 'wow' : 'side', mouth: s.daze > 0 ? 'o' : 'w' }, z, 76);
  },
  score: s => cl((s.done && s.fast !== undefined ? .7 + .3 * cl(s.fast / 2.4) : s.u * .5) - s.hit * .1), note: s => s.fast !== undefined ? (s.hit ? `คีบถั่วออกจากหูได้ แต่โดนขอบ ${s.hit} ที` : 'คีบถั่วออกจากหูได้ ไม่โดนขอบเลย') : 'คีบไม่ทัน ถั่วยังอยู่ในหู' };

/* psychiatry: do nothing */
M.ya = { cmd: 'อย่ากด!', hint: 'ห้ามกดจริง ๆ นะ', dur: 4.4, bg: '#9a80d6', spec: 'psych',
  init(s) { s.at = null; }, down(s, x, y, z) { if (s.at !== null) return; if (Math.hypot(x - z.cx, (y - z.cy) * 1.1) < 58) { s.at = s.t; S.zap(); G.flash('#ff9aa8', .2); G.kick(8); G.buzz([80, 30, 80]); G.burst(z.cx, z.cy, [C.red, C.gold, '#fff', '#8fdcff'], 40, 190); } }, tick(s) { if (s.at !== null && s.t - s.at > .8) s.done = true; },
  draw(s, z) { const dn = s.at !== null ? 9 : 0, b = mk('redbtn', 116, 104, p => { p.blob(58, 66, 57, 35, '#7a1f30').outline(); }), top = mk('redtop', 104, 80, p => { p.blob(52, 40, 50, 34, '#e4384f').shade('#e4384f', '#a81f36', '#ff8492', 6).outline(); p.blob(36, 24, 14, 5, '#ffc2ca'); }); G.img(b, z.cx - 58, z.cy - 54); G.img(top, z.cx - 52, z.cy - 50 + dn + (s.at === null ? Math.round(Math.sin(G.t * 6) * 1.5) : 0)); const m = s.at !== null ? 'บอกแล้ว' : ['อย่ากด!', 'อย่านะ', 'จริง ๆ กดก็ได้', 'กดสิ ไม่มีใครเห็น', 'หลอกน่ะ อย่ากด'][Math.min(4, Math.floor(s.t / .9))]; G.bubble(m, z.cx - 60, z.top + 8, 120, { tx: z.cx, b: true, c: s.at !== null ? C.red2 : K }); fan({ coat: 'cream', face: ['glasses'], eyes: s.at !== null ? 'shut' : 'side', mouth: 'flat' }, z, 64); },
  score: s => s.at === null ? .86 : cl(s.at / 4.4) * .4, note: s => s.at === null ? 'โดนยุให้กดปุ่มแดง แต่ก็ไม่กด' : `โดนห้ามกดปุ่ม ก็เลยกดใน ${s.at.toFixed(1)} วินาที` };

/* cardiology: chest compressions on a training dummy, by somebody who is really standing there. The light keeps 110 a minute, inside the real 100 to 120 */
const BEAT = 60 / 110;
M.pum = { cmd: 'ปั๊ม!', hint: 'แตะตามจังหวะไฟ', dur: 5.8, bg: '#ee6378', spec: 'cardio', keys: true, multi: true,
  init(s) { s.taps = []; s.hit = 0; s.h = 0; s.beat = -1; s.last = -1; },
  down(s, x, y, z) { const n = Math.round(s.t / BEAT), off = Math.abs(s.t - n * BEAT); s.good = off < .14 && n !== s.last; if (s.good) { s.hit++; s.last = n; G.burst(z.cx, z.cy + 6, ['#fff', '#ffd3da'], 5, 70); S.tock(); } else S.tap(); s.taps.push(s.t); s.h = .13; G.buzz(14); G.kick(1.6); },
  tick(s, dt) { s.h -= dt; const n = Math.floor(s.t / BEAT); if (n !== s.beat) { s.beat = n; S.beep(); } },
  rate: s => { const a = s.taps.slice(-7); return a.length < 4 ? 0 : Math.round(60 * (a.length - 1) / (a[a.length - 1] - a[0])); },
  draw(s, z) {
    const f = (s.t / BEAT) % 1, lit = f < .32, dn = s.h > 0 ? 9 : 0, y = z.cy + 20, r = this.rate(s), hy = z.top + 28;
    for (let i = 0; i < 3; i++) { const w = lit ? 30 - i * 2 : 24 - i * 2; if (!i) G.disc(z.cx, hy, w * .72 | 0, K); else G.disc(z.cx, hy, (w * .72 | 0), i === 1 ? (lit ? '#ffd24a' : '#7a2436') : (lit ? '#fff3b8' : '#9c3550')); }
    const chest = mk('medic', 60, 74, p => { p.blob(29.5, 22, 25, 20, '#e05a5a', 2.5).rect(9, 24, 42, 48, '#e05a5a').shade('#e05a5a', '#b33f45', '#f59087', 2); for (let i = 0; i < 7; i++) p.rect(22 + i, 2 + i, 16 - 2 * i, 1, '#f8f8fb'); p.outline(); }), up = Math.round(dn * .6); G.img(chest, z.cx - 19, y - 67 + up); G.img(cat({ coat: 'cow', bags: true, pose: 'head', eyes: s.h > 0 ? 'shut' : lit ? 'wow' : 'angry', mouth: s.h > 0 ? 'flat' : 'o' }), z.cx - 12, y - 107 + up);
    G.rect(z.cx - 88, y + 30, 176, 12, K); G.rect(z.cx - 87, y + 31, 174, 10, '#dfe7f5'); G.rect(z.cx - 87, y + 38, 174, 3, '#aebad0');
    const body = mk('dummy', 118, 40, p => p.blob(58, 24, 57, 17, '#8fc7ea', 3).shade('#8fc7ea', '#5b97c2', '#cfeaff', 3).outline().rect(52, 14, 13, 3, '#fff').rect(57, 9, 3, 13, '#fff')); G.g.drawImage(body, 0, 0, 118, 40, z.cx - 46, y - 8 + dn * .7, 118, 40 - dn * .7);
    G.img(cat({ coat: 'smoke', pose: 'head', eyes: 'shut', mouth: s.h > 0 ? 'o' : 'flat' }), z.cx - 88, y - 14); G.txt('หุ่นฝึก', z.cx + 38, y + 23, { al: 'c', b: true, c: '#fff', o: K, s: G.sm });
    const arm = mk('cpr', 60, 62, p => { for (const m of [-1, 1]) { const a = new WM.Px(60, 62); a.blob(30 + m * 18, 8, 6.4, 7, '#e05a5a', 2.2).line(30 + m * 18, 9, 30 + m * 3, 44, '#e05a5a', 11).shade('#e05a5a', '#b33f45', '#f59087', 2).outline(); p.put(a); } const q = new WM.Px(60, 62); q.blob(30, 49, 11, 9, '#fff').shade('#fff', '#cdd3e2', null, 2).outline(); p.put(q).line(26, 53, 26, 56, K).line(31, 54, 31, 57, K).line(36, 53, 36, 56, K); }); G.img(arm, z.cx - 19, y - 62 + dn);
    label(r ? r + ' ครั้งต่อนาที' : 'ตามไฟนะ', z.cx, y + 62, !r ? '#fff' : r >= 100 && r <= 120 ? '#8df0b4' : C.gold); if (r) label(r < 100 ? 'ช้าไปหน่อย' : r > 120 ? 'เร็วไปนิด' : 'กำลังดี', z.cx, y + 80);
  }, score: s => { const n = Math.max(3, Math.floor(s.t / BEAT) - 1); return cl(s.hit / Math.max(n, s.taps.length * .92)); },
  note(s) { const r = this.rate(s); return !r ? 'ยืนมองหุ่นฝึก ลืมปั๊มหัวใจ' : `ปั๊มหัวใจ ${r} ครั้งต่อนาที ` + (r < 100 ? 'ช้าไปหน่อย' : r > 120 ? 'เร็วไปนิด' : 'พอดีเกณฑ์'); } };

/* nephrology: pour to the line. Water can be added, never taken back */
M.term = { cmd: 'เติม!', hint: 'กดค้าง ปล่อยที่เส้นแดง', dur: 4.8, bg: '#c4583f', spec: 'nephro',
  init(s) { s.v = 0; s.f = 0; s.at = .5 + Math.random() * .36; s.end = null; s.went = false; }, ml: s => Math.round((s.v - s.at) * 250),
  tick(s, dt) { const on = G.ptr.down && s.end === null; if (on && !s.went) s.went = true; s.f += ((on ? .5 + s.v * .3 : 0) - s.f) * Math.min(1, dt * 14); s.v = Math.min(1.04, s.v + s.f * dt); if (on && Math.floor(s.t * 11) !== Math.floor((s.t - dt) * 11)) S.scratch();
    if (s.end === null && ((s.went && !G.ptr.down && s.f < .02 && s.v > s.at - .05) || s.v >= 1.04)) { s.end = s.t; const d = Math.abs(s.v - s.at); if (d < .06) { S.ok(d < .025 ? 5 : 2); G.burst(z0.cx, z0.cy, ['#fff', '#8fdcff'], 12, 110); } else S.boing(); } if (s.end !== null && s.t - s.end > .5) s.done = true; },
  draw(s, z) {
    z0 = z; const w = 74, h = 104, x = z.cx - w / 2 + 14, y = z.cy - 34, top = y + h - 6 - (h - 12) * Math.min(1, s.v), line = Math.round(y + h - 6 - (h - 12) * s.at), on = s.f > .03, d = this.ml(s);
    if (on) { G.rect(z.cx + 10, z.top + 10, 8, top - z.top - 8, '#58b7f5'); G.rect(z.cx + 11, z.top + 10, 2, top - z.top - 8, '#bfe6ff'); } G.box(z.cx - 12, z.top - 6, 52, 14, '#aeb9cc', { hi: '#e6ecf5', lo: '#7c879d' }); G.box(z.cx + 5, z.top + 6, 18, 9, '#cdd6e4', { lo: '#8c98b0' });
    G.rect(x - 2, y, w + 4, h + 2, K); G.rect(x, y, w, h, '#d9eef9'); G.rect(x + 2, top, w - 4, y + h - 3 - top, '#58b7f5'); if (s.v > .02) { G.rect(x + 2, top, w - 4, 3, '#a9ddfb'); for (let i = 0; i < 4; i++) G.rect(x + 8 + i * 17 + Math.sin(G.t * 5 + i) * 3, top + 8 + ((G.t * 24 + i * 13) % Math.max(6, y + h - top - 16)), 3, 3, '#bfe6ff'); } G.rect(x + 5, y + 6, 4, h - 16, 'rgba(255,255,255,.65)');
    for (let i = x - 10; i < x + w + 10; i += 8) G.rect(i, line - 1, 5, 3, s.end !== null && Math.abs(d) <= 12 ? '#2f9e5c' : C.red); for (const k of [-1, 1]) for (let i = 0; i < 5; i++) G.rect(k < 0 ? x - 18 + i : x + w + 17 - i, line - 4 + i, 1, 9 - i * 2, C.gold);
    G.img(cat({ coat: 'suphalak', hat: 'bean', pose: 'head', eyes: s.end !== null ? (Math.abs(d) <= 12 ? 'happy' : 'wow') : on ? 'wow' : 'big', mouth: s.end !== null && Math.abs(d) > 12 ? 'o' : 'w' }), x - 62, y + h - 44); label(s.end === null ? (s.went && !G.ptr.down ? 'ยังไม่ถึง เติมได้อีก' : 'ถึงเส้นแดงพอดี ๆ') : Math.abs(d) <= 5 ? 'เป๊ะ!' : d > 0 ? `เกินไป ${d} ซีซี` : `ขาดไป ${-d} ซีซี`, z.cx, y + h + 24);
  }, score: s => cl(1.05 - Math.abs(s.v - s.at) / .17), note(s) { const d = this.ml(s); return !s.went ? 'ยืนดูแก้ว ลืมเปิดน้ำ' : Math.abs(d) <= 5 ? 'รินน้ำตรงเส้นเป๊ะ ไม่ขาดไม่เกิน' : d > 0 ? `รินน้ำเกินไป ${d} ซีซี` : `รินน้ำขาดไป ${-d} ซีซี`; } };
let z0 = { cx: 90, cy: 150 };

/* rehabilitation: left, right, left, right. The same side twice is a stumble */
M.dern = { cmd: 'เดิน!', hint: 'แตะซ้ายขวาสลับกัน', dur: 4.6, bg: '#46b574', spec: 'rehab', multi: true,
  init(s) { s.n = 0; s.side = 0; s.trip = 0; s.fall = 0; s.x = 0; }, tick(s, dt) { s.trip -= dt; s.x += (s.n - s.x) * Math.min(1, dt * 14); },
  down(s, x, y, z) { if (s.trip > 0) return; if ((x < z.cx ? 0 : 1) === s.side) { s.n++; s.side ^= 1; S.tock(); G.buzz(8); G.puff(z.cx + (s.side ? -10 : 10), z.cy + 50, 3); if (s.n >= 26) { s.done = true; s.fast = s.left; S.ok(4); } } else { s.trip = .42; s.fall++; S.boing(); G.kick(3); } },
  draw(s, z) {
    const y = z.cy + 46, off = s.x * 13; G.rect(-9, y, z.W + 18, 26, '#dfe9f7'); G.rect(-9, y, z.W + 18, 2, K); G.rect(-9, y + 25, z.W + 18, 2, K); for (let i = -1; i < z.W / 26 + 2; i++) { const x = i * 26 - off % 26; G.rect(x, y + 2, 1, 23, '#bccde6'); }
    for (let i = Math.floor(off / 65); i < (off + z.W) / 65 + 1; i++) { const x = i * 65 - off; G.rect(x, y - 34, 4, 34, K); G.rect(x + 1, y - 34, 2, 34, '#fff'); } G.rect(-9, y - 38, z.W + 18, 7, K); G.rect(-9, y - 37, z.W + 18, 5, '#ffd24a'); G.rect(-9, y - 37, z.W + 18, 1, '#fff0a8');
    const bad = s.trip > 0, im = cat({ coat: 'cream', hat: 'sweat', cast: true, eyes: bad ? 'dizzy' : 'happy', mouth: bad ? 'o' : 'open' }); G.img(im, z.cx - 46, y - 112 - (bad ? 0 : Math.round(Math.abs(Math.sin((s.n - s.x) * 3)) * 6)), { s: 2, r: bad ? .5 * Math.min(1, s.trip * 4) + .001 : (s.side ? .07 : -.07) });
    G.txt(s.n, z.cx, z.top + 32, { al: 'c', b: true, s: 2, c: '#fff', o: K, sh: K }); const by = Math.min(z.bot - 34, y + 34), w = Math.min(84, z.W / 2 - 10); for (const k of [0, 1]) { const x = k ? z.cx + 4 : z.cx - 4 - w, on = s.side === k && !bad; G.box(x, by + (on ? 0 : 2), w, 30, on ? C.gold : '#fff', { hi: '#fff', lo: on ? '#d6931c' : '#c3cde2', drop: true }); WM.paw(x + 8, by + 9 + (on ? 0 : 2), on ? K : '#8fa0c0'); G.txt(k ? 'ขวา' : 'ซ้าย', x + w / 2 + 8, by + 20 + (on ? 0 : 2), { al: 'c', b: true, c: on ? K : '#6d7694' }); }
  }, score: s => s.fast !== undefined ? .74 + .26 * cl(s.fast / 1.1) : cl((s.n - 2) / 24) * .8, note: s => `พาคนไข้เดินได้ ${s.n} ก้าว ` + (s.fall ? `สะดุดไป ${s.fall} ที` : s.n ? 'ไม่สะดุดเลย' : 'ยังไม่ออกจากเตียง') };

/* pathology: a small differential count. One kind of white cell, on a slide that will not keep still */
const nuc = '#6a3fa6', CELL = {
  neu: ['นิวโทรฟิล', p => p.blob(10, 10, 8.6, 8.4, '#f7dcea').shade('#f7dcea', '#dfb6d0', '#fff2f8', 1).blob(6, 8, 2.7, 2.6, nuc).blob(8.6, 13, 2.6, 2.4, nuc).blob(13.4, 12.4, 2.6, 2.5, nuc).blob(13.6, 7, 2.5, 2.4, nuc).line(6, 9, 8, 13, nuc).line(9, 13, 13, 13, nuc).line(14, 11, 14, 8, nuc)],
  lym: ['ลิมโฟไซต์', p => p.blob(10, 10, 7.4, 7.2, '#a9c6f4').shade('#a9c6f4', '#7f9fd6', '#d3e3fc', 1).blob(10.4, 10, 5.9, 5.8, '#56339a').blob(9, 8.4, 1.6, 1.4, '#7a55c0').blob(12.4, 11.6, 1.4, 1.4, '#7a55c0')],
  eos: ['อีโอซิโนฟิล', p => { p.blob(10, 10, 8.6, 8.4, '#ffb491').shade('#ffb491', '#e98a63', '#ffd3bd', 1); for (const [x, y] of [[5, 6], [8, 4], [11, 5], [14, 4], [16, 7], [17, 10], [16, 13], [14, 16], [11, 15], [8, 16], [5, 14], [3, 11], [3, 8], [10, 9], [10, 12]]) p.set(x, y, '#e2502f').set(x + 1, y, '#e2502f'); p.blob(6.8, 9.6, 3, 3.4, nuc).blob(13.4, 10.4, 3, 3.4, nuc).line(8, 10, 12, 10, nuc); }] };
const wbc = k => mk('cell' + k, 21, 21, p => { CELL[k][1](p); p.outline('#4a2a7a'); });
M.nab = { cmd: 'นับ!', hint: 'นับเฉพาะเซลล์ที่โจทย์สั่ง', dur: 7, bg: '#b06ac0', spec: 'patho',
  init(s) {
    const r = WM.rng((Math.random() * 1e9) | 0), [k, a, b] = r.mix(Object.keys(CELL)), P = [], n = 4 + ((r() * 4) | 0), L = [...Array(n).fill(k), ...Array(2 + ((r() * 3) | 0)).fill(a), ...Array(2 + ((r() * 2) | 0)).fill(b)]; while (L.length < 15) L.push('');
    let g = 0; while (P.length < L.length && g++ < 1500) { const q = r() * 6.28, d = Math.sqrt(r()) * 50, x = Math.cos(q) * d, y = Math.sin(q) * d; if (P.every(o => Math.hypot(o.x - x, o.y - y) > (g < 900 ? 18.5 : 16.5))) P.push({ x, y, k: L[P.length], p: r() * 6 }); }
    s.k = k; s.P = P; s.n = P.filter(q => q.k === k).length; s.w = (r() < .5 ? -1 : 1) * (.24 + r() * .14); const lo = Math.max(1, s.n - ((r() * 3) | 0)); s.o = [lo, lo + 1, lo + 2]; s.a = null;
  },
  draw(s, z) {
    const cy = z.cy - 27, c = Math.cos(s.t * s.w), w = Math.sin(s.t * s.w), done = s.a !== null, nm = CELL[s.k][0], hw = G.tw('นับเฉพาะ', 0) + G.tw(nm, 1) + 42, hx = Math.round(z.cx - hw / 2), hy = Math.max(z.top - 3, cy - 97); G.disc(z.cx, cy, 69, K); G.disc(z.cx, cy, 67, '#41508c'); G.disc(z.cx, cy, 63, K); G.disc(z.cx, cy, 62, '#fff1f5');
    const red = mk('rbc', 17, 17, p => p.blob(8, 8, 6.6, 6.4, '#f7a3b6').shade('#f7a3b6', '#dd7b92', '#ffd0da', 1).blob(8, 8, 2.6, 2.4, '#ffe3ea'));
    for (const q of s.P) { const x = z.cx + q.x * c - q.y * w + Math.sin(G.t * 1.7 + q.p) * 1.5, y = cy + q.x * w + q.y * c + Math.cos(G.t * 1.4 + q.p) * 1.5; if (done && q.k !== s.k) G.g.globalAlpha = .3; if (q.k) G.img(wbc(q.k), x - 10, y - 10); else G.img(red, x - 8, y - 8); G.g.globalAlpha = 1; }
    G.box(hx, hy, hw, 24, '#fffdf4', { lo: '#e5dcc0' }); const tx = hx + 7 + G.txt('นับเฉพาะ', hx + 7, hy + 16, { c: K }) + 5; G.img(wbc(s.k), tx, hy + 1); G.txt(nm, tx + 25, hy + 16, { b: true, c: '#6b3479' });
    s.o.forEach((v, i) => G.btn('nb' + i, z.cx - 84 + i * 57, z.cy + 48, 54, 34, String(v), () => { if (s.a !== null) return; s.a = v; s.ok = v === s.n; s.fast = s.left; s.done = true; s.ok ? S.ok(3) : S.bad(); }, { skin: s.a === null ? 'white' : v === s.n ? 'green' : v === s.a ? 'red' : 'white', s: 1 })); if (z.bot - z.cy > 130) fan({ coat: 'smoke', hat: 'cells', face: ['glasses'], eyes: s.a === null ? 'big' : s.ok ? 'happy' : 'dizzy' }, z, 100);
  }, score: s => s.a === null ? .12 : s.ok ? .64 + .36 * cl(s.fast / 2.4) : Math.abs(s.a - s.n) === 1 ? .3 : .12, note: s => s.a === null ? 'นับเซลล์อยู่นาน จนหมดเวลา' : s.ok ? `นับ${CELL[s.k][0]}ได้ ${s.n} ตัว ถูกเป๊ะ` : `นับ${CELL[s.k][0]}ได้ ${s.a} ตัว แต่จริง ๆ มี ${s.n}` };

/* prevention: striped-leg mosquitoes, and one innocent butterfly */
M.top = { cmd: 'ตบ!', hint: 'ตบยุงให้หมด อย่าโดนผีเสื้อ', dur: 5.2, bg: '#3fa9b8', spec: 'prevent', multi: true,
  init(s, z) { s.k = 0; s.oops = 0; s.B = Array.from({ length: 9 }, (_, i) => ({ fly: i > 6, a: Math.random() * 6.28, b: Math.random() * 6.28, u: .8 + Math.random() * .7, v: .8 + Math.random() * .7, dead: 0 })); s.clap = null; },
  at(s, q, z) { const t = s.t * (q.fly ? .7 : 1) + 3; return [z.cx + Math.sin(t * q.u * 1.7 + q.a) * Math.min(84, z.W / 2 - 18) * .72 + Math.sin(t * 3.1 + q.b) * 16, z.cy - 14 + Math.cos(t * q.v * 1.5 + q.b) * 52 + Math.sin(t * 2.6 + q.a) * 14]; },
  down(s, x, y, z) { let b = null, d = 21; for (const q of s.B) { if (q.dead) continue; const [a, c] = this.at(s, q, z), h = Math.hypot(x - a, y - c) + (q.fly ? 7 : 0); if (h < d) { d = h; b = q; } } s.clap = { x, y, t: s.t }; if (!b) { S.tap(); return; } b.dead = s.t; [b.x, b.y] = this.at(s, b, z); if (b.fly) { s.oops++; S.bad(); G.kick(5); G.pop('นั่นผีเสื้อ!', cl(x, 50, z.W - 50), y - 16, { c: '#ffb3bd' }); } else { s.k++; S.swat(); G.buzz(12); G.burst(b.x, b.y, ['#fff', K, '#8fdcff'], 8, 90); G.pop('แปะ!', cl(x, 24, z.W - 24), y - 14, { c: '#fff', l: .5 }); if (s.k === 7) { s.done = true; s.fast = s.left; S.ok(4); } } },
  draw(s, z) {
    const up = mk('mos1', 27, 22, p => { p.blob(9, 6, 3, 5.5, '#e8f4fb').blob(16, 6, 3, 5.5, '#e8f4fb'); mosq(p); }), dn = mk('mos2', 27, 22, p => { p.blob(6, 9, 5.5, 2.4, '#e8f4fb').blob(19, 9, 5.5, 2.4, '#e8f4fb'); mosq(p); }), b1 = mk('bf1', 30, 26, p => wings(p, 1)), b2 = mk('bf2', 30, 26, p => wings(p, .45));
    G.box(z.cx - 34, z.bot - 40, 68, 34, '#7fb7e8', { lo: '#4f86ba', hi: '#cfe8ff' }); G.rect(z.cx - 30, z.bot - 37, 60, 8, '#bfe6ff'); for (let i = 0; i < 4; i++) { const x = z.cx - 24 + i * 15; G.rect(x, z.bot - 26 + Math.sin(G.t * 8 + i) * 2, 2, 7, K); }
    s.B.forEach((q, i) => { const f = Math.floor(G.t * (q.fly ? 7 : 22) + i) % 2; if (q.dead) { if (s.t - q.dead < .5) { G.img(q.fly ? b1 : dn, q.x - 14, q.y - 11 + (s.t - q.dead) * 90, { r: 2.6 }); } return; } const [x, y] = this.at(s, q, z); G.img(q.fly ? (f ? b1 : b2) : f ? up : dn, x - 14, y - 11); });
    if (s.clap && s.t - s.clap.t < .14) for (const k of [-1, 1]) { const o = 15 - (s.t - s.clap.t) * 90; G.rect(s.clap.x + k * o - 9, s.clap.y - 9, 18, 18, K); WM.paw(s.clap.x + k * o - 6, s.clap.y - 5, '#fff'); } G.txt(`${s.k}/7`, z.cx, z.top + 22, { al: 'c', b: true, s: 2, c: '#fff', o: K, sh: K });
  }, score: s => cl((s.k === 7 ? .64 + .36 * cl(s.fast / 1.8) : s.k / 7 * .6) - s.oops * .18), note: s => (s.k ? `ตบยุงลายได้ ${s.k} ตัว` : 'ตบไม่โดนยุงสักตัว') + (s.oops ? ` แต่โดนผีเสื้อไป ${s.oops} ตัว` : '') };
const mosq = p => { p.blob(12.5, 9.5, 3.2, 2.8, '#33324a').line(12, 12, 12, 17, '#33324a', 3).rect(11, 13, 3, 1, '#fff').rect(11, 15, 3, 1, '#fff').line(12, 6, 12, 2, '#33324a'); for (const [a, b] of [[4, 15], [6, 19], [21, 15], [19, 19]]) { p.line(12, 11, a, b, '#33324a'); p.set((12 + a) / 2, (11 + b) / 2, '#fff'); p.set(a, b, '#fff'); } p.set(11, 8, '#ff6b5e').set(14, 8, '#ff6b5e'); };
const wings = (p, k) => { for (const m of [-1, 1]) p.blob(14.5 + m * 7 * k, 8, 6.5 * k + .6, 7, '#ff9ac0').blob(14.5 + m * 6 * k, 18, 5 * k + .6, 5, '#ffd24a'); p.rect(14, 4, 2, 18, '#5b46a3').line(14, 4, 11, 0, '#5b46a3').line(15, 4, 18, 0, '#5b46a3').outline(); };

/* plastic surgery: somebody cut the ward poster in strips. Stop each strip when it lines up */
const CUT = [[44, 64], [33, 44], [21, 33], [4, 21]];
M.pe = { cmd: 'จัด!', hint: 'แตะตอนภาพต่อกันพอดี', dur: 5.6, bg: '#ff8fba', spec: 'plastic', keys: true, multi: true,
  init(s) { s.i = 1; s.off = [0, null, null, null]; s.ph = [0, Math.random() * 6, Math.random() * 6, Math.random() * 6]; s.end = null; }, at: (s, i) => s.off[i] !== null ? s.off[i] : Math.sin(s.t * (3 + i * .45) + s.ph[i]) * 30, sum: s => s.off.reduce((a, b) => a + (b === null ? 26 : Math.abs(b)), 0) / 3,
  down(s, x, y, z) { if (s.i > 3) return; const v = Math.round(this.at(s, s.i)); s.off[s.i] = v; s.i++; G.kick(2); G.buzz(12); if (Math.abs(v) <= 3) { S.ok(s.i); G.burst(z.cx, z.cy, ['#fff', C.gold], 10, 90); G.pop('ตรง!', z.cx + 62, z.cy - 30, { l: .5 }); } else S.stamp(); if (s.i > 3) s.end = s.t; }, tick(s) { if (s.end !== null && s.t - s.end > .55) s.done = true; },
  draw(s, z) {
    const im = cat({ coat: 'wichian', hat: 'beret', wear: 'pink', eyes: s.end !== null ? 'happy' : 'open', mouth: 'w' }), x = z.cx - 46, y = z.cy - 78; G.box(z.cx - 66, y - 10, 132, 140, '#c98a3a', { hi: '#ffe08a', lo: '#8a5a1c', drop: true }); G.box(z.cx - 58, y - 2, 116, 124, '#eaf3ff', { hi: '#fff', lo: '#c9d6ea' }); for (let j = y + 4; j < y + 118; j += 6) G.rect(z.cx, j, 1, 3, '#a9c0de');
    const g = G.g; g.save(); g.beginPath(); g.rect(z.cx - 57, y - 1, 114, 121); g.clip(); CUT.forEach(([a, b], i) => { g.globalAlpha = i > s.i ? .4 : 1; g.drawImage(im, 0, a, 46, b - a, x + Math.round(this.at(s, i)), y + a * 2 - 8, 92, (b - a) * 2); g.globalAlpha = 1; }); g.restore();
    if (s.i <= 3) { const [a, b] = CUT[s.i], my = y + (a + b) - 8; for (const k of [-1, 1]) for (let i = 0; i < 7; i++) { const w = 13 - i * 2, q = z.cx + k * (74 + Math.sin(G.t * 9) * 2) - k * i; G.rect(q, my - (w >> 1), 1, w, '#fff'); } }
    label(s.i <= 3 ? `แตะ! เหลืออีก ${4 - s.i} ชิ้น` : this.sum(s) <= 3 ? 'ตรงเป๊ะ' : this.sum(s) <= 9 ? 'มีสไตล์ดี' : 'ศิลปะมาก', z.cx, y + 148);
  }, score(s) { return cl(1.06 - this.sum(s) / 17); }, note(s) { const d = this.sum(s); return s.i <= 3 ? `จัดรูปได้ ${s.i - 1} จาก 3 ชิ้น` : d <= 3 ? 'จัดรูปได้ตรงเป๊ะ' : d <= 9 ? 'จัดรูปเอียงนิดเดียว มีสไตล์ดี' : 'จัดรูปจนได้งานศิลปะสมัยใหม่'; } };
Object.assign(M.tok, { keys: true, multi: true }); M.chok.keys = M.ya.keys = true; WM.KIT = { mk, label, fan, grip };
})();
