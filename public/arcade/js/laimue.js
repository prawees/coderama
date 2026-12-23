/* ลายมือหมอ, the other way round: the system is down, so write five prescriptions by hand before the pharmacist snatches the pad.
   Then a cat really tries to read them (js/reader.js). The worse your handwriting, the more senior you must be. */
(() => {
const WM = window.WM, G = WM.G, C = G.C, K = C.K, E = G.ease, INK = '#1c2f86';
const TIME = [5.6, 5.2, 4.8, 4.6, 4.4], byName = n => WM.DRUGS.find(d => d.name === n), names = () => WM.DRUGS.map(d => d.name);
const RANK = [
  ['ศาสตราจารย์', 'คนเขียนเองก็อ่านไม่ออก', '#8a3fb0'], ['สตาฟ', 'อ่านออกแค่คนที่เขียน', '#b8323f'], ['เรสซิเดนท์', 'เภสัชบันทึกเบอร์คุณไว้แล้ว', '#c4611a'],
  ['อินเทิร์น', 'อ่านออกแค่ช่วงต้นเวร', '#a57a10'], ['เอ็กซ์เทิร์น', 'เริ่มเบี้ยวแล้ว มาถูกทาง', '#23754a'], ['นศพ. ปี 1', 'อ่านออกทุกคำ ยังเป็นหมอไม่ได้', '#2c639f']];
const YES = ['อ่านออกเฉยเลย', 'ชัดกว่าฉลากยาอีก', 'หมอหรือครูคัดลายมือคะ', 'อ่านออก ตกใจเหมือนกัน', 'ลายมือดีเกินไป ขอดูบัตรหน่อย'];
const CAT = { coat: 'silver', face: ['glasses'], pose: 'head' };

/* ---------- ink: smooth, at full screen resolution, thinner when the pen moves fast ---------- */
const drawInk = (c, it, x, y, k = 1, col = INK) => { c.strokeStyle = c.fillStyle = col; c.lineCap = c.lineJoin = 'round'; for (const s of it.s) { if (s.length === 1) { c.beginPath(); c.arc(x + s[0][0] * k, y + s[0][1] * k, 1.1 * k, 0, 7); c.fill(); continue; } let px = s[0][0], py = s[0][1]; for (let i = 1; i < s.length; i++) { const a = s[i - 1], b = s[i], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, last = i === s.length - 1; c.lineWidth = (b[2] || 1.6) * k; c.beginPath(); c.moveTo(x + px * k, y + py * k); c.quadraticCurveTo(x + a[0] * k, y + a[1] * k, x + (last ? b[0] : mx) * k, y + (last ? b[1] : my) * k); c.stroke(); px = mx; py = my; } } };
const box = it => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const s of it.s) for (const [x, y] of s) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return a > c ? null : { x: a, y: b, w: c - a, h: d - b }; };
/** draw ink scaled to fit inside a rectangle */
const fitInk = (c, it, x, y, w, h, col) => { const b = box(it); if (!b) return; const k = Math.min(w / Math.max(b.w, 8), h / Math.max(b.h, 8), 1.25); drawInk(c, it, x + (w - b.w * k) / 2 - b.x * k, y + (h - b.h * k) / 2 - b.y * k, k, col); };
/** run fn on the crisp overlay in game units */
const crisp = fn => { const c = G.ig; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, c.canvas.width, c.canvas.height); if (!fn || G.wipe) { G.ink.classList.remove('on'); return; } G.ink.classList.add('on'); c.setTransform(G.S, 0, 0, G.S, 0, 0); fn(c); };

/* ---------- what an unreadable scribble looks like, judged from its shape ---------- */
const looksLike = (it, seed) => {
  const b = box(it); if (!b) return ['หมอลืมเขียน', 'กระดาษเปล่า จ่ายน้ำเปล่าให้ไหมคะ']; if (b.w < 16 && b.h < 16) return ['จุดหนึ่งจุด', 'ลึกซึ้งมาก แต่จ่ายยาไม่ได้'];
  let len = 0, flip = 0, tall = 0, turn = 0; for (const s of it.s) { let dir = 0, pa = null; const ys = s.map(p => p[1]), xs = s.map(p => p[0]); if (Math.max(...ys) - Math.min(...ys) > 14 && Math.max(...xs) - Math.min(...xs) < 7) tall++; for (let i = 1; i < s.length; i++) { len += Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]); const d = s[i][1] - s[i - 1][1], a = Math.atan2(d, s[i][0] - s[i - 1][0]); if (pa !== null) turn += Math.atan2(Math.sin(a - pa), Math.cos(a - pa)); pa = a; if (Math.abs(d) > .8) { const g = Math.sign(d); if (dir && g !== dir) flip++; dir = g; } } }
  if (b.h / b.w < .12 && len < b.w * 1.4) return ['เส้น asystole', 'ตามทีม CPR ไหมคะ']; if (len / Math.sqrt(b.w * b.h + 1) > 15) return ['ไหมพรมพันกัน', 'ขอเล่นก่อนแล้วค่อยจ่ายยา']; if (Math.abs(turn) > 19) return ['สปริงเตียงคนไข้', 'เตียง 7 หาอยู่พอดีเลยค่ะ']; if (tall >= 6 && tall / it.s.length > .7) return ['บาร์โค้ด', 'สแกนแล้วได้น้ำดื่มหนึ่งขวด']; if (it.s.length <= 2 && flip >= 6) return ['กราฟ EKG', 'sinus rhythm ค่ะ แต่ไม่ใช่ชื่อยา'];
  return [['แผนที่ไปเชียงใหม่', 'เลี้ยวขวาที่ลำปางใช่ไหมคะ'], ['โลโก้วงเมทัล', 'วงนี้มีคอนเสิร์ตที่ไหนคะ'], ['ลายเซ็น ผอ.', 'อนุมัติแล้ว แต่ไม่รู้ว่าอะไร'], ['ลายแทงสมบัติ', 'ตรงกากบาทคือห้องยาใช่ไหม'], ['อักษรต่างดาว', 'ยานจอดชั้นไหนคะ']][seed % 5];
};

/* ---------- strokes <-> link: every point on a 128x32 grid, two URL-safe characters each ---------- */
const B = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const thin = (s, e) => { if (s.length < 3) return s; const [a, z] = [s[0], s[s.length - 1]], L = Math.hypot(z[0] - a[0], z[1] - a[1]) || 1e-6; let m = 0, k = 0; for (let i = 1; i < s.length - 1; i++) { const d = L < 1 ? Math.hypot(s[i][0] - a[0], s[i][1] - a[1]) : Math.abs((z[0] - a[0]) * (a[1] - s[i][1]) - (a[0] - s[i][0]) * (z[1] - a[1])) / L; if (d > m) { m = d; k = i; } } return m > e ? thin(s.slice(0, k + 1), e).slice(0, -1).concat(thin(s.slice(k), e)) : [a, z]; };
/* a drug travels as a 3-character fingerprint of its name, so old links survive when the list grows or gets reordered */
const key = n => { let h = 7; for (const c of n) h = (Math.imul(h, 31) + c.charCodeAt(0)) & 0x3ffff; return B[h >> 12] + B[h >> 6 & 63] + B[h & 63]; };
const pack = items => items.map(it => { const b = box(it) || { x: 0, y: 0, w: 1, h: 1 }, k = Math.min(127 / Math.max(b.w, 1), 31 / Math.max(b.h, 1)), S = it.s.slice(0, 60).map(s => thin(s, 1.1 / k).slice(0, 62)); return key(it.d) + (it.got ? key(it.got) : '___') + B[S.length] + S.map(s => B[s.length] + s.map(([x, y]) => { const v = (Math.round((x - b.x) * k) << 5) | Math.round((y - b.y) * k); return B[v >> 6] + B[v & 63]; }).join('')).join(''); }).join('');
const unpack = t => { const o = []; let p = 0; const r = () => B.indexOf(t[p++]), who = () => { const k = t.slice(p, p += 3); return names().find(q => key(q) === k); }; try { while (p < t.length && o.length < 5) { const d = who(), g = who(), n = r(), s = []; if (!d || n < 0) return null; for (let i = 0; i < n; i++) { const m = r(), q = []; for (let j = 0; j < m; j++) { const v = r() << 6 | r(); if (v < 0) return null; q.push([v >> 5, v & 31, 1.5]); } if (q.length) s.push(q); } o.push({ d, got: g || null, s }); } } catch (_) { return null; } return o.length ? o : null; };
WM.laimueCode = { pack, unpack, looksLike, box };

WM.scenes.khian = arg => {
  const day = WM.day(), s = { title: 'เขียนให้แมวอ่าน | เวรแมว' }, guest = arg && unpack(arg);
  let phase = guest ? 'guest' : 'intro', since = G.t, t = 0, i = 0, items = [], words = [], cur = null, pen = null, left = 1, full = 1, started = false, res = null, view = null, queue = 40 + (day * 7) % 50, idle = 0, fr = null, scr = 0, first = true;
  const pick = () => { const r = first && !(WM.save.get('lm') || {}).day ? WM.rng(day * 131 + 5) : first && WM.save.get('lm').day !== day ? WM.rng(day * 131 + 5) : WM.rng((Math.random() * 1e9) | 0); return [1, 2, 3, 4, 5].map(l => r.pick(WM.DRUGS.filter(d => d.lv === l)).name); };
  const geo = () => { const W = G.W, H = G.H, top = 88, bh = 34, h = Math.min(150, H - top - bh - 10), y = top + Math.max(0, Math.floor((H - top - bh - 8 - h) * .4)); return { x: 6, y, w: W - 12, h, top: y + 21, bh, by: Math.min(H - bh - 1, y + h + 9) }; };
  const begin = () => { words = pick(); items = []; i = 0; res = null; WM.A.music('write'); nextWord(); };
  const nextWord = () => { if (i >= 5) return finish(); phase = 'write'; t = 0; cur = { d: words[i], s: [] }; pen = null; started = false; full = left = TIME[i]; idle = 0; WM.A.rate = 1 + i * .06; WM.say('เขียนใบสั่งยา ' + words[i]); };
  const grab = () => { if (phase !== 'write') return; pen = null; phase = 'grab'; t = 0; WM.A.sfx.swat(); WM.A.sfx.tear(); G.buzz(30); };
  /* the reading itself: strokes in, best guess out. The target word is only compared afterwards. */
  const judge = () => {
    const it = cur, b = box(it); it.w = G.W - 12; let r = null; if (b && (b.w > 16 || b.h > 16)) { try { r = WM.read(it.s.map(q => q.map(([x, y]) => [x, y])), names()); } catch (e) { r = null; } }
    it.raw = r ? r.raw : ''; it.got = r && r.ok ? r.best : null; it.ok = it.got === it.d; it.like = it.got ? null : looksLike(it, (it.s.length + i * 3 + Math.round(b ? b.w : 0)) % 5); items.push(it); view = { it, t0: G.t }; phase = 'read'; t = 0;
  };
  const finish = () => { phase = 'end'; since = G.t; const ok = items.filter(q => q.ok).length, lasa = items.find(q => q.got && !q.ok && WM.PAIRS.some(p => p.includes(q.d) && p.includes(q.got))); res = { ok, items, lasa, bad: lasa || items.find(q => q.got && !q.ok) }; first = false; const old = WM.save.get('lm') || {}; WM.save.set('lm', { day, ok: Math.min(ok, old.ok === undefined ? 9 : old.ok), last: ok }); WM.played('khian'); WM.A.music('hub'); WM.A.rate = 1; WM.A.sfx.fanfare(); WM.say('ลายมือระดับ ' + RANK[ok][0]); };
  s.exit = () => crisp(null);

  /* ---------- update + input ---------- */
  s.update = dt => {
    t += dt; if (phase === 'write') { if (started) { const o = left; left -= dt; if (left < 2 && Math.floor(o * 4) !== Math.floor(left * 4)) WM.A.sfx.tick(); if (left <= 0) grab(); } else idle += dt; }
    if (phase === 'grab' && t > .42) judge();
    if (phase === 'read') { const v = view, a = .95; if (t > a && !v.done) { v.done = true; const it = v.it; if (it.ok) { WM.A.sfx.ok(3); WM.A.sfx.stamp(); } else if (it.got) { WM.A.sfx.stamp(); WM.A.sfx.bad(); G.kick(4); } else { WM.A.sfx.meow(.7, 1.3); G.kick(2); } G.buzz(it.ok ? 15 : 45); } else if (t < a && Math.floor(t * 7) !== Math.floor((t - dt) * 7)) WM.A.sfx.tock(); if (t > 4.4) advance(); }
    if (phase === 'friend' && fr.pick !== null && G.t - fr.t > .95) { fr.k++; fr.pick = null; if (fr.k >= fr.items.length) { phase = 'friendEnd'; since = G.t; (fr.ok > 2 ? WM.A.sfx.fanfare : WM.A.sfx.sad)(); } else options(); }
  };
  const advance = () => { i++; phase = 'none'; nextWord(); };
  const rec = (x, y) => { const p = geo(); x = G.cl(x - p.x, 1, p.w - 1); y = G.cl(y - p.y, 2, p.h - 2); const q = pen[pen.length - 1]; if (q) { const d = Math.hypot(x - q[0], y - q[1]); if (d < .45) return; const w = G.cl(2.5 - d * .16, 1.15, 2.4); pen.push([x, y, q[2] * .6 + w * .4]); scr += d; if (scr > 7) { scr = 0; WM.A.sfx.scratch(); } } else pen.push([x, y, 2]); };
  s.down = (x, y) => { if (phase === 'read' && t > 1.1) return advance(); if (phase !== 'write') return; const p = geo(); if (y < p.y || y > p.y + p.h + 4) return; started = true; pen = []; cur.s.push(pen); rec(x, y); };
  s.move = (x, y) => { if (pen && G.ptr.down && phase === 'write') rec(x, y); };
  s.up = () => { pen = null; };

  /* ---------- drawing ---------- */
  const desk = () => { const W = G.W, H = G.H; G.rect(-8, 0, W + 16, H + 8, '#b97a48'); for (let y = 24; y < H; y += 22) { G.rect(-8, y, W + 16, 1, '#8f5935'); G.rect(-8, y + 1, W + 16, 1, '#cf9560'); for (let x = (y * 7) % 60 - 20; x < W; x += 74) { G.rect(x, y + 9, 22, 1, '#a66a3d'); G.rect(x + 9, y + 13, 14, 1, '#a66a3d'); } } G.rect(-8, 0, W + 16, 24, '#38508f'); G.rect(-8, 24, W + 16, 2, K); };
  const pips = () => { const x0 = G.W / 2 - 40; for (let j = 0; j < 5; j++) { const it = items[j], c = !it ? (j === i && phase !== 'end' ? '#fff' : '#7f8fb5') : it.ok ? '#55d088' : it.got ? C.red : '#b48ae0'; G.box(x0 + j * 17, 6, 12, 14, c); G.rect(x0 + j * 17 + 3, 10, 6, 1, K); G.rect(x0 + j * 17 + 3, 13, 4, 1, K); } };
  const rx = (x, y, c) => { for (const [a, b, w, h] of [[0, 0, 2, 13], [2, 0, 5, 2], [7, 1, 2, 5], [2, 6, 5, 2], [5, 8, 2, 2], [7, 10, 2, 2], [9, 12, 2, 2], [11, 14, 2, 2], [11, 8, 2, 2], [9, 10, 2, 2], [5, 14, 2, 2], [7, 12, 2, 2]]) G.rect(x + a, y + b, w, h, c); };
  const pad = (x, y, w, h, bare) => { G.rect(x + 3, y + 5, w, h, 'rgba(60,30,12,.35)'); G.box(x, y, w, h, '#fdfdf6', { lo: '#dfe0d2' }); G.rect(x + 1, y + 1, w - 2, 19, '#d5e6fa'); G.rect(x + 1, y + 20, w - 2, 1, '#8db4e0'); rx(x + 7, y + 26, '#a9c6ea'); G.txt('ใบสั่งยา', x + 8, y + 15, { b: true, c: '#2c5aa0' }); for (let q = x + 8; q < x + w - 8; q += 4) G.rect(q, y + h - (bare ? 11 : 26), 2, 1, '#c3cede'); if (bare) return; G.txt('ลงชื่อ', x + w - 82, y + h - 7, { c: '#a8b0c0' }); G.rect(x + w - 50, y + h - 8, 42, 1, '#c3cede'); };
  const order = () => {   // Nurse Ann reads out the order
    const W = G.W, w = W - 12, n = words[i]; G.box(6, 28, w, 56, '#26315f', { hi: '#5d70b8', lo: '#1b2347', drop: true }); G.box(11, 33, 42, 46, '#a9c6ee'); const c = G.g; c.save(); c.beginPath(); c.rect(13, 35, 38, 42); c.clip(); G.person(10 + (t < .8 && Math.floor(G.t * 9) % 2), 8, 32, { s: 2 }); c.restore();
    G.txt(`คิวที่ ${queue + i} ขอยา`, 59, 46, { c: '#c9d6ff' }); const k = G.tw(n, 1) * 2 <= w - 60 ? 2 : 1, bold = k === 2 || G.tw(n, 1) <= w - 56; G.txt(n, bold ? 59 : 56, k === 2 ? 73 : 68, { b: bold, s: k, c: '#ffd24a', sh: '#101734' });
  };
  s.draw = () => {
    if (phase === 'intro') return intro(); if (phase === 'end') return end(); if (phase === 'read') return read(); if (phase === 'friend') return friend(); if (phase === 'friendEnd') return friendEnd(); if (phase === 'guest' || phase === 'pass') return hand();
    const p = geo(); let ox = 0; desk(); if (phase === 'grab') ox = E.in(G.cl((t - .12) / .3)) * (G.W + 40); if (phase === 'write' && t < .22) ox = -(1 - E.out(t / .22)) * G.W; pad(p.x + ox, p.y, p.w, p.h); G.homeBtn(); G.muteBtn(); pips(); if (cur) order();
    if (phase === 'write' && !cur.s.length) { const a = 'เขียนตรงนี้เลย'; if (idle > .5) G.txt(a, G.W / 2 + ox, p.y + p.h / 2 + 8, { al: 'c', c: Math.floor(G.t * 2) % 2 ? '#8fa6cf' : '#b7c6e2' }); }
    /* the pharmacist's paw is the clock */
    const q = phase === 'grab' ? 1 : started ? 1 - left / full : 0, reach = phase === 'grab' ? G.W * .5 + ox : G.W + 14 - q * (G.W * .5 + 14), shakey = left < 1.4 && phase === 'write' ? (Math.floor(G.t * 26) % 2) : 0; if (q > 0) { G.rect(reach, p.y + 4 + shakey, G.W + 40, 13, K); G.rect(reach, p.y + 5 + shakey, G.W + 40, 11, '#c3cad8'); for (let x = reach + 14; x < G.W + 20; x += 13) G.rect(x, p.y + 5 + shakey, 4, 5, '#5c6479'); G.rect(reach + 22, p.y + 3 + shakey, G.W, 15, K); G.rect(reach + 23, p.y + 4 + shakey, G.W, 13, '#fff'); G.rect(reach + 23, p.y + 14 + shakey, G.W, 3, '#cdd6e8'); G.img(pawImg(), reach - 11, p.y + shakey - 1); }
    if (phase === 'write') G.btn('send', G.W / 2 - 50, p.by, 100, 26, 'ส่งเลย', () => { if (cur.s.length) grab(); else { WM.A.sfx.bad(); G.pop('เขียนก่อน', G.W / 2, p.by - 6, { c: '#fff' }); } }, { main: true, skin: cur.s.length ? 'gold' : 'white' });
    crisp(c => { if (cur && cur.s.length && phase !== 'none') drawInk(c, cur, p.x + ox, p.y); });
  };
  let pw = null; const pawImg = () => pw || (pw = (() => { const p = new WM.Px(22, 22), f = '#f4f6fa'; p.blob(12, 11, 7.6, 8.6, f).blob(7, 5, 3, 3, f).blob(5, 11, 3, 3, f).blob(7, 17, 3, 3, f).shade(f, '#b4bed2', null, 2).outline(); p.blob(14, 11, 3, 4, '#f6a5b4'); for (const [x, y] of [[7, 5], [5, 11], [7, 17]]) p.rect(x - 1, y - 1, 3, 2, '#f6a5b4'); return p.canvas(); })());

  /* ---------- the pharmacy window ---------- */
  const pharmacy = (y0) => { const W = G.W, H = G.H; G.rect(-8, 0, W + 16, H + 8, '#d7efe6'); for (let y = 30; y < H; y += 30) { G.rect(-8, y + 22, W + 16, 4, '#fff'); G.rect(-8, y + 26, W + 16, 2, '#9cc9bb'); for (let x = 2; x < W; x += 15) { const h = 8 + (x * 7 + y * 3) % 9, c = ['#f2a65a', '#7fb7e8', '#f28fa8', '#fff', '#9fd58f', '#c7a6ec'][(x * 3 + y) % 6]; G.rect(x, y + 22 - h, 11, h, c); G.rect(x, y + 22 - h, 11, 2, 'rgba(255,255,255,.6)'); G.rect(x + 2, y + 22 - h + 4, 7, 3, 'rgba(255,255,255,.75)'); } } G.g.globalAlpha = .45; G.rect(-8, 26, W + 16, H, '#d7efe6'); G.g.globalAlpha = 1; G.rect(-8, 0, W + 16, 24, '#38508f'); G.rect(-8, 24, W + 16, 2, K); if (y0) { G.rect(-8, y0, W + 16, H, '#8a5b3a'); G.rect(-8, y0, W + 16, 2, K); G.rect(-8, y0 + 2, W + 16, 5, '#c98f5e'); G.rect(-8, y0 + 7, W + 16, 1, '#6d4327'); } };
  const slip = (y, h) => { const x = 10, w = G.W - 20; G.rect(x + 2, y + 3, w, h, 'rgba(29,63,99,.25)'); G.box(x, y, w, h, '#fdfdf6', { lo: '#dfe0d2' }); G.rect(x + 1, y + 1, w - 2, 4, '#d5e6fa'); return { x: x + 8, y: y + 9, w: w - 16, h: h - 16 }; };
  const read = () => {
    const W = G.W, H = G.H, v = view, it = v.it, sh = Math.min(92, Math.round(H * .25)), cy = 30 + sh + Math.max(4, Math.round((H - 312) * .1)), counter = cy + 84; pharmacy(counter); G.homeBtn(); G.muteBtn(); pips(); const r = slip(30, sh), scan = t < .95, a = G.cl(t / .85);
    const look = scan ? { eyes: Math.floor(t * 5) % 2 ? 'side' : 'open', mouth: 'flat' } : it.ok ? { eyes: 'happy', mouth: 'open' } : it.got ? { eyes: 'open', mouth: 'smirk' } : { eyes: 'dizzy', mouth: 'o' }; G.img(WM.cat(Object.assign({}, CAT, look)), W / 2 - 46, counter - 90 + (scan ? 0 : Math.round(Math.max(0, 1 - (t - .95) * 5) * 6)), { s: 2 }); G.rect(-8, counter, W + 16, 2, K); G.rect(-8, counter + 2, W + 16, 5, '#c98f5e');
    if (scan) { const x = r.x + r.w * a; G.rect(x - 9, 34, 18, sh - 9, 'rgba(255,210,74,.35)'); G.txt('อืม...', W / 2 + 44, counter - 46, { b: true, c: K, o: '#fff' }); }
    else {
      const y = counter + 13, L = it.ok ? [it.d, G.wrap(YES[(i + it.s.length) % YES.length], W - 30)] : it.got ? [it.got, G.wrap(WM.mixup(it.d, it.got), W - 30)] : [it.like[0], G.wrap(it.like[1], W - 30)], col = it.ok ? '#23754a' : it.got ? C.red2 : '#6b3fa0', two = G.tw(L[0], 1) * 2 <= W - 26, h = 30 + (two ? 16 : 0) + L[1].length * 17;
      G.box(8, y, W - 16, h, '#fff', { lo: '#d6def0', drop: true }); for (let j = 0; j < 5; j++) { G.rect(W / 2 - 1 - j, y - 5 + j, 3 + 2 * j, 1, K); if (j) G.rect(W / 2 - j, y - 5 + j, 1 + 2 * j, 1, '#fff'); } G.rect(W / 2 - 4, y, 9, 1, '#fff'); G.txt(L[0], W / 2, y + (two ? 31 : 18), { al: 'c', b: true, s: two ? 2 : 1, c: col }); L[1].forEach((l, j) => G.txt(l, W / 2, y + (two ? 52 : 35) + j * 17, { al: 'c', c: K }));
      const q = G.cl((t - .95) / .16), m = it.ok ? 'อ่านออก' : it.got ? 'อ่านเป็นยาอื่น' : 'อ่านไม่ออก', mw = G.tw(m, 1) + 14; if (q > .3) { const sx = W - 14 - mw, sy = 30 + sh - 13; G.box(sx, sy, mw, 21, col, { hi: '#ffffff66' }); G.txt(m, sx + mw / 2, sy + 15, { al: 'c', b: true }); }
      if (it.raw && y + h + 22 < H) G.txt(`แมวเห็นเป็น "${it.raw.slice(0, 18)}"`, W / 2, Math.min(H - 6, y + h + 18), { al: 'c', c: '#f3dcc4' }); if (t > 1.7 && y + h + 42 < H && Math.floor(G.t * 2) % 2) G.txt('แตะเพื่อไปต่อ', W / 2, H - 9, { al: 'c', c: '#c99b75' });
    }
    crisp(c => fitInk(c, it, r.x, r.y, r.w, r.h));
  };

  /* ---------- results ---------- */
  const mark = (x, y, it) => { G.box(x, y, 14, 14, it.ok ? '#46b574' : it.got ? C.red : '#9b6fd0'); if (it.ok) { for (let j = 0; j < 3; j++) G.rect(x + 3 + j, y + 7 + j, 2, 2, '#fff'); for (let j = 0; j < 4; j++) G.rect(x + 6 + j, y + 8 - j, 2, 2, '#fff'); } else if (it.got) for (let j = 0; j < 6; j++) { G.rect(x + 4 + j, y + 4 + j, 2, 1, '#fff'); G.rect(x + 9 - j, y + 4 + j, 2, 1, '#fff'); } else { G.rect(x + 5, y + 3, 4, 1, '#fff'); G.rect(x + 9, y + 4, 1, 2, '#fff'); G.rect(x + 7, y + 6, 2, 2, '#fff'); G.rect(x + 7, y + 10, 2, 1, '#fff'); } };
  /* one row per prescription: ink on the left, what the cat dispensed on the right. Long names go under their ink instead of over it */
  const plan = (y, w, total, list, k = 1) => { const wide = list.map(it => G.tw(it.got || it.like[0], 0, k) > w * .5), u = total / wide.reduce((q, z) => q + (z ? 1.6 : 1), 0); let yy = y; return list.map((it, j) => { const h = u * (wide[j] ? 1.6 : 1), o = { it, wide: wide[j], y: Math.round(yy), h: Math.round(h) }; yy += h; return o; }); };
  const rows = (x, y, w, total, list, k = 1) => plan(y, w, total, list, k).forEach(({ it, wide, y, h }, j) => { const c = it.ok ? '#23754a' : it.got ? C.red2 : '#6b3fa0'; if (j) G.rect(x + 6, y - 1, w - 12, 1, '#e3e4d6'); mark(x + w - 20, Math.round(y + (h - 15) / 2), it); G.txt(it.got || it.like[0], x + w - 25, wide ? y + h - 7 : y + h / 2 + (k < 1 ? 3 : 4), { al: 'r', c, s: k, b: k < 1 }); });
  const inkRows = (c, x, y, w, total, list, k = 1) => plan(y, w, total, list, k).forEach(({ it, wide, y, h }) => wide ? fitInk(c, it, x + 7, y + 3, w - 40, h - 22) : fitInk(c, it, x + 7, y + 3, w - 38 - G.tw(it.got || it.like[0], k < 1, k), h - 7));
  const text = () => { const [n] = RANK[res.ok], b = res.bad, l = WM.link('khian'); return [`ลายมือหมอ ฉบับเขียนเอง 🐱💊`, `ระดับ: ${n}`, `${items.map(q => q.ok ? '✅' : q.got ? '❌' : '❓').join('')} แมวเภสัชอ่านออก ${res.ok}/5`, b ? `เขียน ${b.d} ได้ ${b.got} (${WM.mixup(b.d, b.got)})` : '', l].filter(Boolean).join('\n'); };
  const CARD = [8, 126, 164, 121];   // where the five lines of handwriting sit on the share card
  const card = () => { const [n, d, col] = RANK[res.ok], glad = res.ok > 3, k = G.tw(n, 1) * 2 <= 164 ? 2 : 1; WM.cardFrame('ลายมือหมอ ระดับ', col, [{ coat: 'calico', hat: 'nurse', eyes: 'side' }, Object.assign({}, CAT, { eyes: glad ? 'happy' : 'dizzy', mouth: glad ? 'open' : 'o' }), { coat: 'cow', eyes: 'sleepy' }, { coat: 'orange', eyes: 'open' }]); G.txt(n, 90, 94, { al: 'c', b: true, s: k, c: '#fff', o: K, sh: K }); G.txt(d, 90, 108, { al: 'c', c: '#fff', s: G.sm, o: K }); G.box(8, 114, 164, 135, '#fdfdf6', { lo: '#dfe0d2' }); G.txt('แมวอ่านได้ว่า', 146, 125, { al: 'r', c: '#5d6785', s: G.sm }); rows(...CARD, items, G.sm); };
  const end = () => {
    const W = G.W, H = G.H, [n, d, col] = RANK[res.ok], q = G.cl((G.t - since) / .4), g = Math.min(9, Math.max(0, Math.floor((H - 312) / 6))); G.rect(-8, 0, W + 16, H + 8, col); for (let y = 0; y < H + 20; y += 24) for (let x = -10; x < W; x += 24) WM.paw(x + (y / 24 & 1 ? 12 : 0), y, 'rgba(255,255,255,.07)'); G.homeBtn(); G.muteBtn();
    G.txt('ลายมือระดับ', W / 2, 21, { al: 'c', c: '#fff' }); const k = G.tw(n, 1) * 2 <= W - 10 ? 2 : 1; G.txt(n, W / 2, 50 + g - (1 - E.back(q)) * 10, { al: 'c', b: true, s: k, c: '#fff', o: K, sh: K }); G.txt(d, W / 2, 70 + g, { al: 'c', c: '#fff' });
    const y = 78 + g * 2, rh = G.cl(Math.floor((H - 60 - y - 48) / 5), 25, 42), bh = rh * 5 + 4; G.box(6, y, W - 12, bh, '#fdfdf6', { lo: '#dfe0d2', drop: true }); rows(6, y + 2, W - 12, rh * 5, items); let yy = y + bh + 6; const by = H - 60, tip = res.lasa ? 'ยาชื่อคล้ายคู่นี้ เคยมีคนเจ็บจริง เขียนให้ชัดนะ' : res.ok > 4 ? 'รอบหน้าลองเขียนครึ่งคำแล้วลากยาว แมวก็ยังอ่านออก' : items.some(q => !q.got) ? 'เคล็ดลับหมอ: เขียนครึ่งคำ ที่เหลือลากยาว' : null, L = tip ? G.wrap(tip, W - 24) : []; if (tip && yy + L.length * 15 < by - 2) L.forEach((l, j) => G.txt(l, W / 2, yy + 9 + j * 15, { al: 'c', c: '#fff' }));
    G.btn('share', 8, by, W - 16, 26, 'อวดลายมือ', () => WM.share({ draw: card, text: text(), file: 'laimue-mor', ink: c => inkRows(c, ...CARD, items, G.sm) }), { main: true }); const h2 = (W - 22) / 2; G.btn('pass', 8, by + 33, h2, 21, 'ให้เพื่อนอ่าน', () => { phase = 'pass'; since = G.t; }, { skin: 'white', b: false }); G.btn('again', 14 + h2, by + 33, h2, 21, 'เขียนใหม่', begin, { skin: 'dark', b: false });
    crisp(c => { if (document.getElementById('sheet').hidden) inkRows(c, 6, y + 2, W - 12, rh * 5, items); });
  };

  /* ---------- a friend reads it: pass the phone, or open a link that carries the ink itself ---------- */
  const hand = () => {
    const W = G.W, H = G.H, G0 = phase === 'guest', list = G0 ? guest : items; pharmacy(0); G.homeBtn(); G.muteBtn(); G.txt(G0 ? 'มีคนส่งลายมือมา' : 'ยื่นเครื่องให้เพื่อน', W / 2, 52, { al: 'c', b: true, c: '#1d3f63', o: '#fff' }); const r = slip(66, 74), y = 152 + Math.max(0, (H - 312) * .2), bh = WM.talk('ann', 'พี่แอน', G0 ? 'ช่วยอ่านใบสั่งยาให้หน่อยค่ะ 5 ใบ ห้องยายอมแพ้แล้ว' : 'ดูซิว่าเพื่อนอ่านออกกี่ใบ จะได้รู้ว่าใครแปลก', y, { since });
    G.btn('go', W / 2 - 66, y + bh + 14, 132, 30, 'เริ่มอ่าน', () => { fr = { items: list, k: 0, ok: 0, pick: null, t: 0 }; phase = 'friend'; WM.A.music('write'); options(); }, { main: true, pulse: true }); const link = WM.link('laimue-' + (G0 ? '' : pack(items))); if (!G0) { if (link) G.btn('link', W / 2 - 66, y + bh + 54, 132, 22, 'ส่งเป็นลิงก์แทน', async () => { const m = { text: 'อ่านลายมือเราออกไหม ห้องยายอมแพ้แล้ว', url: link }; try { if (navigator.share) return await navigator.share(m); } catch (e) { if (e.name === 'AbortError') return; } try { await navigator.clipboard.writeText(m.text + '\n' + link); G.pop('คัดลอกลิงก์แล้ว', W / 2, y + bh + 48, { c: '#fff', l: 1.4 }); } catch (_) { G.pop('คัดลอกไม่ได้', W / 2, y + bh + 48, { c: '#fff', l: 1.4 }); } }, { skin: 'white', b: false }); }
    crisp(c => fitInk(c, list[Math.floor((G.t - since) / 1.4) % list.length], r.x, r.y, r.w, r.h));
  };
  const options = () => { const it = fr.items[fr.k], o = new Set([it.d]), p = WM.PAIRS.find(q => q.includes(it.d)); if (p) o.add(p[0] === it.d ? p[1] : p[0]); if (it.got) o.add(it.got); const r = WM.rng(it.d.length * 97 + fr.k * 13 + it.s.length), near = WM.DRUGS.filter(d => Math.abs(d.name.length - it.d.length) < 3).sort((a, b) => (b.name[0] === it.d[0]) - (a.name[0] === it.d[0]) || r() - .5); for (const d of near) if (o.size < 4) o.add(d.name); fr.opt = r.mix([...o].slice(0, 4)); };
  const friend = () => {
    const W = G.W, H = G.H, it = fr.items[fr.k]; if (!it) return; pharmacy(0); G.homeBtn(); G.muteBtn(); G.txt(`ใบที่ ${fr.k + 1} จาก ${fr.items.length}`, W / 2, 18, { al: 'c', b: true }); const sh = Math.min(110, H - 200), r = slip(32, sh); G.txt('เขาเขียนว่าอะไร', W / 2, 32 + sh + 21, { al: 'c', b: true, c: '#1d3f63', o: '#fff' }); const y = 32 + sh + 30, rh = Math.min(36, (H - y - 4) / 4);
    fr.opt.forEach((n, j) => { const p = fr.pick, sk = p === null ? 'white' : n === it.d ? 'green' : n === p ? 'red' : 'white'; G.btn('o' + j, 14, y + j * rh, W - 28, rh - 8, n, () => { if (fr.pick !== null) return; fr.pick = n; fr.t = G.t; if (n === it.d) { fr.ok++; WM.A.sfx.ok(fr.ok); } else { WM.A.sfx.bad(); G.kick(3); } }, { skin: sk }); }); crisp(c => fitInk(c, it, r.x, r.y, r.w, r.h));
  };
  const friendEnd = () => {
    crisp(null); const W = G.W, H = G.H, n = fr.items.length, cat = fr.items.filter(q => q.got === q.d).length, a = fr.ok, m = a > cat ? 'อ่านเก่งกว่าแมวเภสัช ห้องยารับสมัครอยู่นะ' : a === cat ? 'เก่งเท่าแมวพอดี ซึ่งก็แล้วแต่จะคิด' : 'แมวอ่านเก่งกว่า ไม่เป็นไรค่ะ แมวฝึกมา'; pharmacy(0); G.homeBtn(); G.muteBtn(); G.txt('อ่านออก', W / 2, 52, { al: 'c', b: true, c: '#1d3f63', o: '#fff' }); G.txt(`${a}/${n}`, W / 2, 98, { al: 'c', b: true, s: 3, c: '#fff', o: K, sh: K }); G.txt(`แมวเภสัชอ่านออก ${cat}/${n}`, W / 2, 122, { al: 'c', c: K, o: '#fff' }); const y = 134, h = WM.talk('ann', 'พี่แอน', m, y, { since });
    G.btn('mine', W / 2 - 66, y + h + 14, 132, 30, guest ? 'ถึงตาคุณเขียน' : 'ถึงตาเพื่อนเขียน', () => { first = false; if (guest) { try { history.replaceState(null, '', '#khian'); } catch (_) {} } begin(); }, { main: true, pulse: true }); if (res) G.btn('bk', W / 2 - 66, y + h + 54, 132, 22, 'กลับไปดูผล', () => { phase = 'end'; since = G.t - 9; }, { skin: 'dark', b: false });
  };
  const demo = [[[[4, 2], [5, 22], [6, 40], [16, 41], [24, 39]], [[33, 24], [28, 30], [31, 39], [38, 36], [39, 27], [33, 24], [40, 27]], [[52, 23], [46, 26], [51, 31], [52, 37], [44, 39]], [[57, 32], [65, 28], [61, 23], [56, 30], [60, 39], [68, 36]], [[80, 24], [72, 28], [73, 38], [84, 34], [96, 37], [112, 33], [132, 36]]]].map(q => ({ s: q.map(z => z.map(([x, y]) => [x, y, 1.9])) }))[0];
  const intro = () => {
    const W = G.W, H = G.H, a = (G.t - since) % 4.2, short = H < 345; desk(); G.homeBtn(); G.muteBtn(); G.txt('เขียนเองบ้าง', W / 2, short ? 60 : 66, { al: 'c', b: true, s: !short && G.tw('เขียนเองบ้าง', 1) * 3 <= W - 8 ? 3 : 2, c: '#fff', o: K, sh: '#2c5aa0' }); const y = short ? 72 : 80, h = short ? 62 : 74; pad(8, y, W - 16, h, true);
    const cap = lm => G.wrap(lm ? `ตำแหน่งสูงสุด: ${RANK[lm.ok][0]}` : 'แมวอ่านจากลายเส้นจริง ไม่ได้ดูเฉลย', W - 14), lm = WM.save.get('lm'), cl = cap(lm), top = y + h + 9, bh = WM.talk('ann', 'พี่แอน', 'ระบบล่มค่ะ คืนนี้เขียนใบสั่งยาเองนะคะ เภสัชเป็นแมว', top, { since }), g = Math.max(8, (H - top - bh - 34 - cl.length * 16) / 3); G.btn('go', W / 2 - 66, top + bh + g, 132, 30, 'หยิบปากกา', begin, { main: true, pulse: true }); cl.forEach((l, j) => G.txt(l, W / 2, Math.min(H - 5 - (cl.length - 1 - j) * 16, top + bh + g + 34 + g * .5 + 10 + j * 16), { al: 'c', c: '#fff', o: '#6b4022' }));
    crisp(c => { const n = a * 22; let k = 0; const z = short ? .85 : 1, part = { s: demo.s.map(q => q.filter(() => k++ < n).map(([x, y, w]) => [x, y * z, w])).filter(q => q.length) }; if (part.s.length) drawInk(c, part, W / 2 - 66, y + (short ? 21 : 23)); });
  };
  WM.A.music('hub'); s.dbg = { get phase() { return phase; }, get items() { return items; }, get word() { return words[i]; }, geo, begin, judge, pack, unpack, get res() { return res; }, set(list) { items = list; }, share: () => ({ draw: card, text: text(), ink: c => inkRows(c, ...CARD, items, G.sm) }) };
  return s;
};
})();
