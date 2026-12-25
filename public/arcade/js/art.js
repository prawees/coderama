/* Pixel-drawing kit + the cats.
   Same idea as lib/spriteData.ts (sprites are code, recoloured by palette), but shape-based so one cat can wear
   any coat, mood and uniform. Everything returns a small <canvas>, drawn 1 sprite pixel = 1 game pixel. */
(() => {
const K = '#14121f';                                   // outline, same near-black as the Code Rama sprites
/* colour names to the numbers a canvas stores */
const rgb = new Map(), num = c => { let v = rgb.get(c); if (v === undefined) { let h = c.slice(1); if (h.length === 3) h = h.replace(/./g, '$&$&'); if (c[0] !== '#' || h.length !== 6) throw new Error('colour ' + c); const n = parseInt(h, 16); v = (255 << 24 | (n & 255) << 16 | (n >> 8 & 255) << 8 | n >> 16) >>> 0; rgb.set(c, v); } return v; };
class Px {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Array(w * h).fill(''); }
  get(x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? '' : this.d[y * this.w + x]; }
  set(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c; return this; }
  each(f) { const d = this.d; for (let y = 0, i = 0; y < this.h; y++) for (let x = 0; x < this.w; x++, i++) { const r = f(x, y, d[i]); if (r !== undefined) d[i] = r; } return this; }
  /** colour the pixels of a small area that pass the test, instead of asking all of them */
  some(x0, y0, x1, y1, c, test) { x0 = Math.max(0, Math.floor(x0) - 1); x1 = Math.min(this.w - 1, Math.ceil(x1) + 1); y1 = Math.min(this.h - 1, Math.ceil(y1) + 1); for (let y = Math.max(0, Math.floor(y0) - 1); y <= y1; y++) for (let x = x0; x <= x1; x++) if (test(x, y)) this.d[y * this.w + x] = c; return this; }
  blob(cx, cy, rx, ry, c, n = 2) { return this.some(cx - rx, cy - ry, cx + rx, cy + ry, c, (x, y) => Math.pow(Math.abs(x - cx) / rx, n) + Math.pow(Math.abs(y - cy) / ry, n) <= 1); }
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c); return this; }
  poly(p, c) { const X = p.map(q => q[0]), Y = p.map(q => q[1]); return this.some(Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y), c, (x, y) => { let k = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = X[i], b = Y[i], e = Y[j]; if ((b > y) !== (e > y) && x < (X[j] - a) * (y - b) / (e - b) + a) k = !k; } return k; }); }
  line(x0, y0, x1, y1, c, t = 1) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1) * 2; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; if (t === 1) this.set(x, y, c); else for (let a = 0; a < t; a++) for (let b = 0; b < t; b++) this.set(x + a - (t - 1) / 2, y + b - (t - 1) / 2, c); } return this; }
  /** 1px outline around whatever is drawn */
  outline(c = K) { const s = this.d.slice(), w = this.w, d = this.d; for (let i = 0; i < s.length; i++) if (!s[i]) { const x = i % w; if (x && s[i - 1] || x < w - 1 && s[i + 1] || s[i - w] || s[i + w]) d[i] = c; } return this; }
  /** light from the top-left: pixels of `base` near the lower-right edge go dark, near the upper-left go light */
  shade(base, dark, light, t = 2) { const s = this.d.slice(), g = (x, y) => x < 0 || y < 0 || x >= this.w || y >= this.h ? '' : s[y * this.w + x];
    return this.each((x, y, v) => { if (v !== base) return; for (let i = 1; i <= t; i++) if (!g(x, y + i) || (i < t && !g(x + i, y))) return dark; if (light && (!g(x, y - 1) || !g(x - 1, y - 1))) return light; }); }
  put(o, dx = 0, dy = 0, flip = false) { o.each((x, y, c) => { if (c) this.set((flip ? o.w - 1 - x : x) + dx, y + dy, c); }); return this; }
  /** ASCII art: rows of characters looked up in `pal`; '.' and ' ' are transparent */
  art(rows, x, y, pal, flip) { rows.forEach((r, j) => [...r].forEach((ch, i) => { const c = pal[ch]; if (c) this.set(x + (flip ? r.length - 1 - i : i), y + j, c); })); return this; }
  canvas() { const c = document.createElement('canvas'); c.width = this.w; c.height = this.h; const x = c.getContext('2d'), im = x.createImageData(this.w, this.h), o = new Uint32Array(im.data.buffer); this.d.forEach((v, i) => { if (v) o[i] = num(v); }); x.putImageData(im, 0, 0); return c; }
}

/* ---------- coats: the five national Thai breeds, plus the street cats who actually live at the hospital ---------- */
const COATS = {
  orange:  { th: 'แมวส้ม',       base: '#f79a3e', dark: '#d8701f', light: '#ffc27c', mark: '#c9581a', eye: '#8fd14f', belly: '#ffe6c4', pat: 'tabby' },
  korat:   { th: 'โคราช',        base: '#8e9ab2', dark: '#69748f', light: '#b9c4d6', eye: '#b4dd52' },
  wichian: { th: 'วิเชียรมาศ',    base: '#f6e8cf', dark: '#dcc29c', light: '#fffaf0', mark: '#6b4a3a', eye: '#5cb8f7', pat: 'point' },
  manee:   { th: 'ขาวมณี',       base: '#f6f7fc', dark: '#c9d1e6', light: '#ffffff', eye: '#4fb3f6', eye2: '#f4c430' },
  suphalak:{ th: 'ศุภลักษณ์',     base: '#9c5b3b', dark: '#733f27', light: '#c58259', eye: '#ffd24a' },
  konja:   { th: 'โกญจา',        base: '#3b3b57', dark: '#28283e', light: '#5d5e86', eye: '#ffe14a' },
  calico:  { th: 'สามสี',         base: '#fbf7f0', dark: '#d9d0c6', light: '#ffffff', mark: '#f0913a', mark2: '#40384a', eye: '#8fd14f', pat: 'calico' },
  cow:     { th: 'แมววัว',        base: '#f8f8fb', dark: '#cdd3e2', light: '#ffffff', mark: '#33324a', eye: '#f2c94c', pat: 'cow' },
  tabby:   { th: 'ลายสลิด',       base: '#b59a78', dark: '#8d7354', light: '#d8c2a2', mark: '#64503b', eye: '#d6df58', belly: '#ede0cb', pat: 'tabby' },
  silver:  { th: 'ลายเงิน',       base: '#c3cad8', dark: '#97a1b6', light: '#e6ebf3', mark: '#5c6479', eye: '#7fd3a0', belly: '#f4f6fa', pat: 'tabby' },
  cream:   { th: 'ครีม',          base: '#f7d9a4', dark: '#dcb273', light: '#ffeecb', eye: '#7bbf5a', belly: '#fff5e0', pat: 'bi' },
  smoke:   { th: 'เทาขาว',       base: '#7f889c', dark: '#5d667b', light: '#a6afc1', eye: '#ffd24a', belly: '#f4f6fa', pat: 'bi' },
};
const STREET = ['orange', 'calico', 'cow', 'tabby', 'silver', 'cream', 'smoke', 'korat', 'wichian', 'manee', 'suphalak', 'konja'];

/* ---------- head: 34x31, face centre at x=16.5 ---------- */
const mir = x => 33 - x;
function head(o) {
  const c = COATS[o.coat], p = new Px(34, 31);
  const ear = new Px(34, 31);
  for (const m of [0, 1]) { const X = x => m ? mir(x) : x;
    ear.poly([[X(3.2), 14], [X(4), 1.5], [X(5.6), 0.8], [X(14), 8], [X(12), 15]], c.base); }
  ear.shade(c.base, c.dark, c.light, 1);
  for (const m of [0, 1]) { const X = x => m ? mir(x) : x; ear.poly([[X(5.4), 10], [X(6), 4.4], [X(11), 9]], '#f6a5b4'); }
  p.put(ear);
  p.blob(16.5, 18, 14.4, 10.8, c.base, 2.35);
  p.shade(c.base, c.dark, c.light, 2);
  // markings
  const on = (x, y) => { const v = p.get(x, y); return v && v !== '#f6a5b4'; };
  const mk = (x, y, col) => on(x, y) && p.set(x, y, col);
  if (c.pat === 'tabby') {
    for (const [x, y, h] of [[12, 8, 3], [16, 7, 5], [17, 7, 5], [21, 8, 3]]) for (let i = 0; i < h; i++) mk(x, y + i, c.mark);
    for (const [x, y, w] of [[2, 17, 4], [2, 21, 4], [28, 17, 4], [28, 21, 4]]) for (let i = 0; i < w; i++) mk(x + i, y, c.mark);
  }
  if (c.belly) p.each((x, y, v) => v && v !== '#f6a5b4' && Math.pow((x - 16.5) / 7.4, 2) + Math.pow((y - 24.5) / 5.2, 2) <= 1 ? c.belly : undefined);
  if (c.pat === 'bi') p.each((x, y, v) => v && y > 6 && Math.abs(x - 16.5) < 1.2 + (y - 8) * .16 && y < 22 ? c.belly : undefined);
  if (c.pat === 'point') { p.each((x, y, v) => { if (!v) return; const e = y < 9 - Math.abs(Math.abs(x - 16.5) - 11) * .2 && Math.abs(x - 16.5) > 4 && v !== '#f6a5b4'; const m = Math.pow((x - 16.5) / 6.8, 2) + Math.pow((y - 21.5) / 5.6, 2) <= 1; return e || m ? c.mark : v === '#f6a5b4' ? '#8d6252' : undefined; }); }
  if (c.pat === 'calico') p.each((x, y, v) => { if (!v || v === '#f6a5b4') return; if (x < 15 - (y - 8) * .45 && y < 21) return y > 18 ? '#d97a26' : c.mark; if (x > 21 + (y - 6) * .5 && y < 17) return c.mark2; });
  if (c.pat === 'cow') p.each((x, y, v) => { if (!v || v === '#f6a5b4') return; if (Math.abs(x - 16.5) > 1 + (y - 8) * .62 && y < 21.5) return x > 27 || y > 19 ? '#25243a' : c.mark; });
  p.outline();
  face(p, o, c);
  if (o.hat && HATS[o.hat]) { const h = new Px(46, 46).put(p, 6, 13); HATS[o.hat](h, 6, 13, c); return h; }
  return new Px(46, 46).put(p, 6, 13);
}
/* ---------- faces ---------- */
function face(p, o, c) {
  const W = '#ffffff', P = '#f08aa0', dk = o.coat === 'konja' ? '#9a9cd0' : c.pat === 'point' ? '#1d1110' : K, e = o.eyes || 'open';
  const eye = (x, f) => {              // x = left column of a 5-wide eye, f = mirrored
    const I = f && c.eye2 ? c.eye2 : c.eye, pal = { K, W, I, D: K, w: '#dfe6f2', B: '#7fd0ff' };
    const A = {
      open:  ['.KKK.', 'KWWDK', 'KWDDK', 'KDDIK', 'KIIIK', '.KKK.'],
      big:   ['.KKK.', 'KWWDK', 'KWDDK', 'KDDDK', 'KDDWK', '.KKK.'],
      happy: ['.....', '.KKK.', 'K...K', '.....', '.....'],
      shut:  ['.....', '.....', 'K...K', '.KKK.', '.....'],
      sleepy:['.....', 'KKKKK', 'KDDIK', 'KIDIK', '.KKK.'],
      angry: ['K....', '.KK..', 'KWDKK', 'KIDIK', '.KKK.'],
      wow:   ['.KKK.', 'KWWWK', 'KWDWK', 'KWWWK', '.KKK.'],
      dizzy: ['K...K', '.K.K.', '..K..', '.K.K.', 'K...K'],
      cry:   ['.....', 'KKKKK', '.BBB.', '.BWB.', '.BBB.', '.BBB.', '..B..'],
      side:  ['.....', 'KKKKK', 'KWWDK', 'KWWDK', '.KKK.'],
      glow:  ['.III.', 'IWWII', 'IWDII', 'IIDII', '.III.'],
    }[e];
    p.art(A, x, 15, pal, f && e !== 'side' && e !== 'big' && e !== 'open' && e !== 'glow');
  };
  eye(7, 0); eye(22, 1);
  p.set(16, 21, P).set(17, 21, P);
  const m = o.mouth || 'w';
  if (m === 'w') for (const x of [14, 16, 17, 19]) p.set(x, 22, x === 16 || x === 17 ? dk : dk); 
  if (m === 'w') { p.set(14, 22, '').set(19, 22, ''); fix(p, 14, 22, c); fix(p, 19, 22, c); for (const [x, y] of [[13, 23], [14, 24], [15, 24], [16, 23], [17, 23], [18, 24], [19, 24], [20, 23]]) p.set(x, y, dk); p.set(16, 22, dk).set(17, 22, dk); }
  if (m === 'open') p.art(['KKKKKK', 'KRRRRK', 'KRPPRK', '.KKKK.'], 14, 23, { K: dk, R: '#8f2438', P });
  if (m === 'o') p.art(['.KK.', 'KRRK', 'KRRK', '.KK.'], 15, 23, { K: dk, R: '#8f2438' });
  if (m === 'flat') p.rect(14, 24, 6, 1, dk);
  if (m === 'frown') for (const [x, y] of [[13, 25], [14, 24], [15, 24], [16, 24], [17, 24], [18, 24], [19, 24], [20, 25]]) p.set(x, y, dk);
  if (m === 'smirk') for (const [x, y] of [[14, 24], [15, 24], [16, 24], [17, 24], [18, 23], [19, 22]]) p.set(x, y, dk);
  if (m === 'fang') { for (let x = 13; x < 21; x++) p.set(x, 23, dk); p.set(14, 24, W).set(19, 24, W); }
  if (o.blush !== false && !['dizzy', 'glow'].includes(e)) for (const x of [6, 7, 8, 25, 26, 27]) p.set(x, 22, '#f7a1a8');
  if (o.bags) for (const x of [7, 8, 9, 10, 11, 22, 23, 24, 25, 26]) p.set(x, 21, '#8a7fb5');
}
const fix = (p, x, y, c) => p.set(x, y, c.belly || (c.pat === 'point' ? c.mark : c.base));

/* ---------- things on heads. (ox,oy) = head's top-left inside the 46x46 head canvas ---------- */
/** ปลาทูทอง, 30x11 */
const GOLD = Object.assign(['.........KKKKKKK........KK....', '......KKKYYYYYYYKKK....KYK....', '....KKYYYOYYOYYYYYYKK.KYYK....', '..KKYYYYYYYYYYYYYYYYYKYYOK....', '.KYWKYYYYYYYYYYYYYYYYYYYOK....', '.KYKKYYYYYYYYYYYYYYYYYYOK.....', 'KYYYYYYYWWWWWWWWWWYYYYYOK.....', '.KKYYWWWWWWWWWWWWWWWYYYYOK....', '...KKOOWWWWWWWWWWOOOKKKYYOK...', '.....KKOOOOOOOOOOKKK...KYYOK..', '.......KKKKKKKKKK.......KKKK..'], { ink: { K, Y: '#ffd24a', O: '#d6931c', W: '#fff3b8' } });
const HATS = {
  cap(h, ox, oy) { cloth(h, ox, oy, '#3fae8f', '#2b8a70', '#6fd0b3'); },
  capblue(h, ox, oy) { cloth(h, ox, oy, '#4a8fd6', '#326fb0', '#82b8ee'); },
  cappat(h, ox, oy) { cloth(h, ox, oy, '#f2b7cf', '#d88aac', '#ffd9e6'); for (const [x, y] of [[10, 4], [16, 2], [22, 4], [13, 7], [20, 7]]) h.set(ox + x, oy + y, '#fff'); },
  nurse(h, ox, oy) { const q = new Px(46, 46); q.poly([[ox + 8, oy + 8], [ox + 7, oy - 1], [ox + 27, oy - 1], [ox + 26, oy + 8]], '#fbd0de'); q.shade('#fbd0de', '#eaa0b8', '#fff', 2); q.rect(ox + 16, oy + 1, 2, 6, '#e0455a').rect(ox + 14, oy + 3, 6, 2, '#e0455a').outline(); h.put(q); },
  mirror(h, ox, oy) { const q = new Px(46, 46); q.rect(ox + 4, oy + 9, 26, 2, '#4b4f66'); q.each((x, y, v) => v && !h.get(x, y) ? '' : undefined); h.put(q); const d = new Px(46, 46); d.blob(ox + 16.5, oy + 6, 5.2, 5.2, '#dfe8f5').shade('#dfe8f5', '#9fb0cb', '#fff', 2).blob(ox + 16.5, oy + 6, 1.2, 1.2, '#39405a').outline(); h.put(d); },
  dino(h, ox, oy) { const q = new Px(46, 46); q.blob(ox + 16.5, oy + 13, 16.6, 15, '#6cc46a', 2.3); q.shade('#6cc46a', '#489a4b', '#97df8d', 2);
    q.each((x, y, v) => v && Math.pow(Math.abs(x - ox - 16.5) / 13, 2.4) + Math.pow(Math.abs(y - oy - 19) / 9.6, 2.4) <= 1 ? '' : undefined);
    for (const x of [8, 14, 20, 26]) q.poly([[ox + x - 2.5, oy + 1], [ox + x, oy - 5 - (x > 10 && x < 24 ? 2 : 0)], [ox + x + 2.6, oy + 1]], '#ffcf4d'); q.outline();
    q.art(['KKK', 'KWK', 'KKK'], ox + 6, oy + 3, { K, W: '#fff' }).art(['KKK', 'KWK', 'KKK'], ox + 25, oy + 3, { K, W: '#fff' });
    const keep = new Px(46, 46).put(h); h.d.fill(''); const inner = (x, y) => Math.pow(Math.abs(x - ox - 16.5) / 13.6, 2.4) + Math.pow(Math.abs(y - oy - 19) / 10.2, 2.4) <= 1; keep.each((x, y, v) => { if (v && inner(x, y)) h.set(x, y, v); }); h.put(q); },
  bandage(h, ox, oy) { const q = new Px(46, 46); q.rect(ox + 2, oy + 9, 30, 5, '#fdfdff').rect(ox + 2, oy + 13, 30, 1, '#ccd4e4'); q.line(ox + 2, oy + 11, ox + 31, oy + 9, '#dfe5f0'); q.each((x, y, v) => v && !h.get(x, y) ? '' : undefined); h.put(q); h.rect(ox + 22, oy + 9, 5, 4, '#e8495b').set(ox + 22, oy + 9, '#fdfdff'); },
  ice(h, ox, oy) { const q = new Px(46, 46); q.blob(ox + 16.5, oy + 5, 8.5, 5.5, '#7fc8f5').shade('#7fc8f5', '#4d9bd4', '#c5eaff', 2).rect(ox + 14, oy - 3, 6, 3, '#e05a6b').outline(); h.put(q); },
  cone(h, ox, oy) { const q = new Px(46, 46); q.poly([[ox - 5, oy + 2], [ox + 38, oy + 2], [ox + 27, oy + 31], [ox + 6, oy + 31]], '#d9ecf7'); q.shade('#d9ecf7', '#a9c9dd', '#ffffff', 2); q.outline('#5d7f98'); const k = new Px(46, 46).put(h); h.d.fill(''); h.put(q).put(k); for (let x = 7; x < 27; x++) h.set(ox + x, oy + 29, '#a9c9dd'); },
  night(h, ox, oy) { const q = new Px(46, 46); q.poly([[ox + 5, oy + 9], [ox + 12, oy - 6], [ox + 22, oy - 9], [ox + 36, oy + 1], [ox + 33, oy + 5], [ox + 27, oy + 1], [ox + 28, oy + 9]], '#5a6fd0'); q.shade('#5a6fd0', '#3e4fa3', '#8fa0ee', 2); q.rect(ox + 4, oy + 7, 26, 4, '#f4f6ff').blob(ox + 35, oy + 5, 2.6, 2.6, '#ffe27a').outline(); for (const [x, y] of [[14, 0], [20, -3], [23, 3]]) q.set(ox + x, oy + y, '#ffe27a'); h.put(q); },
  crown(h, ox, oy) { const q = new Px(46, 46); q.art(['Y..Y..Y..Y', 'YY.YY.YY.Y', 'YYYYYYYYYY', 'YRYYBYYRYY', 'OOOOOOOOOO'], ox + 12, oy + 1, { Y: '#ffd94a', O: '#d99a1f', R: '#e8495b', B: '#4fb3f6' }); q.outline(); h.put(q); },
  guard(h, ox, oy) { const q = new Px(46, 46); q.poly([[ox + 5, oy + 5], [ox + 8, oy - 2], [ox + 26, oy - 2], [ox + 29, oy + 5], [ox + 27, oy + 10], [ox + 7, oy + 10]], '#3c4f9a'); q.shade('#3c4f9a', '#28366e', '#6d82cf', 2); q.rect(ox + 6, oy + 8, 22, 2, '#1d2750').rect(ox + 5, oy + 10, 24, 2, '#23263d').rect(ox + 15, oy + 1, 4, 5, '#ffd24a').set(ox + 16, oy + 2, '#fff3b0').outline(); h.put(q); },
  xray(h, ox, oy) { shades(h, ox, oy, '#2b2f48'); },
  /* the IPD services of the hardest mode in โยนเคส */
  hearts(h, ox, oy) { for (const [x, d] of [[9, -1], [24, 1]]) { h.line(ox + x, oy + 6, ox + x + d * 2, oy - 2, K); on(h, q => { q.art(['.RR.RR.', 'RWRRRRR', 'RRRRRRR', '.RRRRD.', '..RRD..', '...D...'], ox + x + d * 2 - 3, oy - 9, { R: '#ff5f7a', W: '#fff', D: '#c9304c' }); }); } band(h, ox, oy + 6, 3, '#ff8fa6', '#d9566f'); },
  bean(h, ox, oy) { on(h, q => { q.blob(ox + 16.5, oy + 3, 12.5, 7, '#c4583f', 2.3); q.each((x, y, v) => v && Math.pow((x - ox - 16.5) / 4, 2) + Math.pow((y - oy - 11) / 4.4, 2) <= 1 ? '' : undefined); q.shade('#c4583f', '#8f3526', '#ee8d72', 2); q.rect(ox + 15, oy + 6, 3, 3, '#ffe08a'); }); },
  roll(h, ox, oy) { on(h, q => { q.rect(ox + 9, oy - 6, 16, 13, '#fdfdff').blob(ox + 16.5, oy + 7, 8, 2.6, '#fdfdff').shade('#fdfdff', '#c9d1e6', null, 2).blob(ox + 16.5, oy - 6, 8, 3, '#eef2fb').blob(ox + 16.5, oy - 6, 3, 1.4, '#a8744a'); q.rect(ox + 20, oy + 4, 6, 9, '#ffffff').rect(ox + 20, oy + 12, 6, 1, '#c9d1e6'); }); for (let i = 0; i < 5; i += 2) h.set(ox + 10 + i, oy + 1, '#c9d1e6'); },
  brain(h, ox, oy) { on(h, q => { q.blob(ox + 16.5, oy + 5, 13, 9.5, '#f79ab5', 2.3); q.each((x, y, v) => v && y > oy + 8 ? '' : undefined); q.shade('#f79ab5', '#d9688c', '#ffc9d8', 2); for (const [x0, y0, x1, y1] of [[16, -3, 16, 8], [8, 2, 12, 2], [12, 2, 12, 5], [21, 1, 21, 4], [21, 4, 25, 4], [11, -2, 13, -1], [20, -2, 23, -1], [7, 6, 9, 6], [26, 7, 23, 7]]) q.line(ox + x0, oy + y0, ox + x1, oy + y1, '#c74f77'); }); },
  hachi(h, ox, oy) { band(h, ox, oy + 7, 5, '#fdfdff', '#cdd6e8'); on(h, q => { q.line(ox + 31, oy + 8, ox + 36, oy + 4, '#fdfdff', 3).line(ox + 31, oy + 10, ox + 37, oy + 12, '#fdfdff', 3); }); h.blob(ox + 16.5, oy + 9, 2.6, 2.4, '#e0455a'); },
  rain(h, ox, oy) { on(h, q => { q.blob(ox + 16.5, oy + 3, 10.5, 9, '#ffd24a', 2.4); q.each((x, y, v) => v && y > oy + 7 ? '' : undefined); q.shade('#ffd24a', '#e0a01c', '#fff0a8', 2); }); on(h, q => { q.blob(ox + 16.5, oy + 8, 18, 3.4, '#ffc93a').shade('#ffc93a', '#d6931c', '#fff0a8', 1); }); },
  beret(h, ox, oy) { on(h, q => { q.blob(ox + 14, oy + 3, 15, 6.6, '#ff7fa8', 2.2).shade('#ff7fa8', '#d64f7e', '#ffc2d6', 2).rect(ox + 13, oy - 6, 2, 3, '#d64f7e'); }); band(h, ox, oy + 8, 2, '#d64f7e', '#a83a62'); },
  drac(h, ox, oy) { const k = new Px(46, 46).put(h); h.d.fill(''); for (const m of [0, 1]) { const X = x => ox + (m ? 33 - x : x); on(h, q => q.poly([[X(-5), oy + 13], [X(8), oy + 24], [X(8), oy + 32], [X(-3), oy + 32]], '#c9304c').shade('#c9304c', '#7d1b30', null, 2)); } h.put(k); h.each((x, y, v) => { if (!v || v === K || v === '#f6a5b4') return; const d = Math.abs(x - ox - 16.5); return y > oy + 6 && y < oy + 10 + Math.max(0, 5 - d) && d < 13 ? (y < oy + 9 ? '#4a4a6e' : '#2b2a42') : undefined; }); },
  donut(h, ox, oy) { on(h, q => { q.blob(ox + 16.5, oy + 3, 13, 6.4, '#e6aa62', 2.2).shade('#e6aa62', '#b97a3a', null, 2).blob(ox + 16.5, oy + 1, 12, 5, '#ff8fb5', 2.2).blob(ox + 16.5, oy, 4, 1.8, '#8f4256').blob(ox + 16.5, oy + 1, 3, 1, '#c98a52'); }); for (const [x, y, c] of [[8, 1, '#fff'], [11, 4, '#ffe27a'], [22, 4, '#8fe0ff'], [25, 1, '#fff'], [20, -2, '#ffe27a'], [12, -2, '#8fe0ff'], [16, 5, '#fff']]) h.set(ox + x, oy + y, c).set(ox + x + 1, oy + y, c); },
  hood(h, ox, oy) { hooded(h, ox, oy, '#e9f1fb', '#b4c4dc', '#ffffff'); h.rect(ox + 13, oy + 1, 8, 3, '#4a8fd6').rect(ox + 13, oy + 3, 8, 1, '#2c639f'); },
  towel(h, ox, oy) { on(h, q => { q.rect(ox + 8, oy + 1, 18, 7, '#fdfdff').rect(ox + 8, oy + 5, 18, 3, '#dfe7f5').rect(ox + 11, oy + 1, 2, 7, '#7fb7e8').rect(ox + 21, oy + 1, 2, 7, '#7fb7e8'); }); for (const x of [10, 16, 22]) { h.set(ox + x, oy - 3, '#fff').set(ox + x + 1, oy - 5, '#fff').set(ox + x, oy - 7, '#fff'); } },
  sweat(h, ox, oy) { band(h, ox, oy + 7, 5, '#5ad08a', '#2f9e5c'); band(h, ox, oy + 9, 1, '#fff', '#fff'); },
  toad(h, ox, oy) { on(h, q => { q.blob(ox + 16.5, oy + 7, 17.5, 13, '#e0455a', 2.2); q.each((x, y, v) => v && y > oy + 8 ? '' : undefined); q.shade('#e0455a', '#a83248', '#ff8a96', 2); q.blob(ox + 16.5, oy + 0, 4.4, 3.4, '#fff').blob(ox + 6, oy + 4, 3, 2.8, '#fff').blob(ox + 27, oy + 4, 3, 2.8, '#fff').rect(ox + 1, oy + 9, 32, 2, '#ffeccb'); }); },
  full(h, ox, oy) { on(h, q => { q.rect(ox + 5, oy - 9, 24, 13, '#2b2030').rect(ox + 5, oy - 9, 24, 1, '#54415c').rect(ox + 11, oy + 4, 12, 3, '#8c98b0'); }); h.art(['FFF.F.F.F..F..', 'F...F.F.F..F..', 'FF..F.F.F..F..', 'F...F.F.F..F..', 'F...FFF.FF.FF.'], ox + 10, oy - 5, { F: '#ff6b5e' }); h.set(ox + 7, oy - 7, '#ffd24a').set(ox + 26, oy - 7, '#ffd24a').set(ox + 7, oy + 1, '#ffd24a').set(ox + 26, oy + 1, '#ffd24a'); },
  pom(h, ox, oy) { on(h, q => { q.blob(ox + 16.5, oy + 8, 14, 11, '#9fd0f5', 2.4); q.each((x, y, v) => v && y > oy + 7 ? '' : undefined); q.shade('#9fd0f5', '#6aa6d8', '#d3ecff', 2); for (let x = 6; x < 29; x += 4) for (let y = -1; y < 7; y++) if (q.get(ox + x, oy + y)) q.set(ox + x, oy + y, '#6aa6d8'); }); on(h, q => q.rect(ox + 3, oy + 7, 28, 4, '#fdfdff').rect(ox + 3, oy + 10, 28, 1, '#c9d1e6')); on(h, q => q.blob(ox + 16.5, oy - 6, 4.4, 4.2, '#fdfdff').shade('#fdfdff', '#c9d1e6', null, 2)); },
  propel(h, ox, oy) { on(h, q => { q.blob(ox + 16.5, oy + 8, 12.5, 10, '#fff', 2.3); q.each((x, y, v) => { if (!v) return; if (y > oy + 8) return ''; const u = x - ox - 16.5; return u < -6 ? '#e8495b' : u < 0 ? '#ffd24a' : u < 6 ? '#46b574' : '#4a8fd6'; }); q.rect(ox + 3, oy + 8, 28, 2, '#33406f').rect(ox + 16, oy - 6, 2, 4, '#33406f'); }); on(h, q => q.blob(ox + 10, oy - 7, 6.4, 1.9, '#ff8f9c').blob(ox + 23, oy - 7, 6.4, 1.9, '#ff8f9c').rect(ox + 16, oy - 8, 2, 3, '#ffd24a')); },
  tooth(h, ox, oy) { on(h, q => { q.blob(ox + 16.5, oy - 2, 9, 7.4, '#fdfdff', 2.8).poly([[ox + 8, oy], [ox + 15.5, oy], [ox + 13, oy + 9], [ox + 10, oy + 9]], '#fdfdff').poly([[ox + 18, oy], [ox + 26, oy], [ox + 23.5, oy + 9], [ox + 20.5, oy + 9]], '#fdfdff'); q.each((x, y, v) => v && y < oy - 6 && Math.abs(x - ox - 16.5) < 1.5 ? '' : undefined); q.shade('#fdfdff', '#bcd9ee', null, 2); }); h.set(ox + 11, oy - 5, '#d8f3ff').set(ox + 12, oy - 6, '#d8f3ff'); },
  /* เข่งปลาทู: a round bamboo basket with two mackerel in it, for whoever brought a friend */
  pla(h, ox, oy) {
    const F = { K, B: '#3f78b8', b: '#2c5488', Y: '#ffe27a', S: '#e6eefb', s: '#a9bcdc', W: '#fff' }, one = ['...KKKKKK....', '.KKBbBbBBKK..', 'KWKBBBBBBBBK.', 'KSSYYYYYYYYBK', '.KSSSSSSSSsK.', '..KKSSSssKK..', '....KKKKK....'];
    h.art(one, ox + 3, oy - 6, F).art(one, ox + 18, oy - 6, F, true); on(h, q => { q.blob(ox + 16.5, oy + 5, 15.5, 5.6, '#dca65a', 3).shade('#dca65a', '#a8743a', '#f7d793', 2); for (let x = 4; x < 30; x += 4) q.rect(ox + x, oy + 4, 1, 5, '#b98242'); q.rect(ox + 2, oy + 1, 29, 2, '#f3cd86').rect(ox + 2, oy + 3, 29, 1, '#a8743a'); });
  },
  /* more specialties for แมวเฉพาะทาง */
  straw(h, ox, oy) { on(h, q => { q.poly([[ox + 1, oy + 9], [ox + 11, oy - 5], [ox + 22, oy - 5], [ox + 32, oy + 9]], '#f0cf7e').shade('#f0cf7e', '#cf9f45', '#fff0bd', 2); for (const [x0, x1, y] of [[8, 25, -1], [5, 28, 3]]) q.line(ox + x0, oy + y, ox + x1, oy + y, '#d9ae57'); }); on(h, q => q.blob(ox + 16.5, oy + 9, 20, 2.8, '#e8c066').shade('#e8c066', '#c4933a', '#fff0bd', 1)); },
  cells(h, ox, oy) { on(h, q => { q.blob(ox + 16.5, oy + 6, 14, 10.5, '#ffb7d2', 2.3); q.each((x, y, v) => v && y > oy + 9 ? '' : undefined); q.shade('#ffb7d2', '#e98bb0', '#ffe0ec', 2); for (const [x, y] of [[7, 5], [11, 0], [16, 4], [20, -2], [24, 3], [28, 7], [12, 7], [20, 8]]) q.blob(ox + x + .5, oy + y + .5, 1.7, 1.5, '#7b4fb5').set(ox + x, oy + y, '#b592e0'); }); },
  brolly(h, ox, oy) { on(h, q => { q.blob(ox + 16.5, oy + 6, 20, 13, '#fff', 2.1); const C = ['#e8495b', '#ff9a3d', '#ffd24a', '#46b574', '#4a8fd6', '#9a80d6']; q.each((x, y, v) => { if (!v) return; const u = (x - ox - 16.5) / Math.max(.2, Math.sqrt(Math.max(0, 1 - Math.pow((y - oy - 6) / 13, 2)))), k = Math.floor((u + 20) / 6.67), e = Math.abs(((u + 20) % 6.67) - 3.33); return y > oy + 6 - (e > 2.2 ? 0 : 1) ? '' : C[Math.max(0, Math.min(5, k))]; }); q.rect(ox + 16, oy - 10, 2, 3, '#33406f'); }); },
  /* the rest of the hospital, so that nobody is left out */
  knit(h, ox, oy) { on(h, q => { q.blob(ox + 16.5, oy + 8, 14, 11, '#c77fd1', 2.4); q.each((x, y, v) => v && y > oy + 7 ? '' : undefined); q.shade('#c77fd1', '#93519f', '#e9bdf0', 2); for (let x = 3; x < 31; x += 4) for (const y of [-1, 3]) { q.get(ox + x, oy + y) && q.set(ox + x, oy + y, '#ffe27a'); q.get(ox + x + 2, oy + y + 1) && q.set(ox + x + 2, oy + y + 1, '#ffe27a'); } }); on(h, q => { q.rect(ox + 3, oy + 7, 28, 4, '#e9bdf0'); for (let x = 5; x < 31; x += 3) q.rect(ox + x, oy + 7, 1, 4, '#b271bd'); }); },
  holmes(h, ox, oy) { on(h, q => { q.blob(ox + 16.5, oy + 5, 13, 9.6, '#b58a52', 2.3); q.each((x, y, v) => v && y > oy + 7 ? '' : undefined); q.shade('#b58a52', '#80592c', '#dcb67e', 2); q.each((x, y, v) => v && ((x - ox) % 6 === 2 || (y - oy + 12) % 5 === 1) ? '#96703c' : undefined); }); on(h, q => q.blob(ox + 16.5, oy + 8.4, 9.5, 2.8, '#9c7440').shade('#9c7440', '#6e4a20', '#c99f66', 1)); on(h, q => q.blob(ox + 2.5, oy + 7, 3.2, 5, '#9c7440').blob(ox + 30.5, oy + 7, 3.2, 5, '#9c7440').shade('#9c7440', '#6e4a20', '#c99f66', 1)); on(h, q => q.blob(ox + 13.6, oy - 6, 3, 1.9, '#d9b27a').blob(ox + 19.6, oy - 6, 3, 1.9, '#d9b27a')); },
  flower(h, ox, oy) { on(h, q => { for (let i = 0; i < 5; i++) { const a = i * 1.2566 - 1.57; q.blob(ox + 26 + Math.cos(a) * 4.2, oy + 4 + Math.sin(a) * 4.2, 3, 3, '#fff'); } q.shade('#fff', '#e3d6ef', null, 1).blob(ox + 26, oy + 4, 2.4, 2.4, '#ffc93a'); }); on(h, q => q.blob(ox + 19, oy + 7.5, 3, 1.8, '#5fae5f')); },
  capsule(h, ox, oy) { on(h, q => { q.blob(ox + 16.5, oy + 1, 14, 6.2, '#fdfdff', 3); q.each((x, y, v) => v ? x < ox + 17 ? '#ef5d6c' : v : undefined); q.shade('#ef5d6c', '#b8323f', '#ffb0b8', 2).shade('#fdfdff', '#c9d1e6', null, 2); q.rect(ox + 6, oy - 2, 7, 2, '#ffc9cf').rect(ox + 20, oy - 2, 5, 2, '#ffffff'); }); },
  rack(h, ox, oy) { ['#a86ad0', '#58b7f5', '#e8495b', '#ffd24a'].forEach((c, i) => on(h, q => q.rect(ox + 5 + i * 6.4, oy - 7 + (i % 3 ? 1 : 0), 4, 14, '#eef6ff').rect(ox + 5 + i * 6.4, oy + 1, 4, 6, i === 1 ? '#ffe9b0' : '#c9304c').rect(ox + 5 + i * 6.4, oy - 9 + (i % 3 ? 1 : 0), 4, 4, c))); band(h, ox, oy + 7, 4, '#41508c', '#2b376a'); },
  aim(h, ox, oy) { on(h, q => q.blob(ox + 16.5, oy + 1, 8.6, 8.2, '#e8495b').blob(ox + 16.5, oy + 1, 6.4, 6, '#fff').blob(ox + 16.5, oy + 1, 4.2, 4, '#e8495b').blob(ox + 16.5, oy + 1, 1.8, 1.7, '#fff')); on(h, q => q.line(ox + 18, oy, ox + 27, oy - 8, '#ffd24a', 2).poly([[ox + 25, oy - 10], [ox + 31, oy - 12], [ox + 28, oy - 6]], '#8df0b4')); },
  atom(h, ox, oy) { on(h, q => { for (let i = 0; i < 90; i++) { const a = i / 90 * 6.283; for (const r of [.62, -.62]) { const u = Math.cos(a) * 12.5, v = Math.sin(a) * 4.2; q.set(ox + 16.5 + u * Math.cos(r) - v * Math.sin(r), oy - 1 + (u * Math.sin(r) + v * Math.cos(r)) * .8, r > 0 ? '#58d6c9' : '#c8f04a'); } } }); on(h, q => q.blob(ox + 16.5, oy - 1, 2.8, 2.8, '#ffe27a')); },
  siren(h, ox, oy) { on(h, q => { q.blob(ox + 16.5, oy + 2, 8, 8.4, '#ff4d5e', 2.6); q.each((x, y, v) => v && y > oy + 4 ? '' : undefined); q.shade('#ff4d5e', '#b8233c', '#ffa3ad', 2); q.rect(ox + 11, oy - 3, 2, 5, '#ffd9dd'); }); on(h, q => q.rect(ox + 6, oy + 5, 21, 4, '#5d6684').rect(ox + 6, oy + 5, 21, 1, '#aeb9cc')); for (const [x, y, u, v] of [[2, 0, -1, -4], [31, 0, 34, -4], [5, -6, 3, -9], [28, -6, 30, -9]]) h.line(ox + x, oy + y, ox + u, oy + v, '#ffd24a'); },
  santa(h, ox, oy) { on(h, q => q.poly([[ox + 5, oy + 8], [ox + 12, oy - 6], [ox + 21, oy - 9], [ox + 33, oy + 0], [ox + 30, oy + 3], [ox + 25, oy + 0], [ox + 28, oy + 8]], '#e8384f').shade('#e8384f', '#a81f36', '#ff7f8e', 2)); on(h, q => q.rect(ox + 3, oy + 6, 28, 5, '#fdfdff').rect(ox + 3, oy + 10, 28, 1, '#cdd6e8')); on(h, q => q.blob(ox + 33, oy + 3, 3.2, 3.2, '#fdfdff').shade('#fdfdff', '#cdd6e8', null, 1)); },
  /* ปลาทูทอง: only for whoever has caught one in the lift */
  gold(h, ox, oy) { h.art(GOLD, ox + 1, oy - 2, GOLD.ink); for (const [x, y] of [[-1, -5], [31, -4], [15, -8]]) h.set(ox + x, oy + y, '#fff3b8').set(ox + x - 1, oy + y + 1, '#fff3b8').set(ox + x + 1, oy + y + 1, '#fff3b8').set(ox + x, oy + y + 2, '#fff3b8').set(ox + x, oy + y + 1, '#fff'); },
};
/** draw one outlined piece on top of the head */
function on(h, f) { const q = new Px(46, 46); f(q); q.outline(); h.put(q); }
/** a strip of cloth that follows the shape of the head */
function band(h, ox, y, t, a, b) { for (let j = 0; j < t; j++) for (let x = 0; x < 46; x++) if (h.get(x, y + j)) h.set(x, y + j, h.get(x, y + j) === K && t > 1 && (x < ox + 3 || x > ox + 30) ? K : j === t - 1 ? b : a); for (let x = 0; x < 46; x++) { if (h.get(x, y - 1) && t > 1) h.set(x, y - 1, K); if (h.get(x, y + t) && t > 1) h.set(x, y + t, K); } }
/** hood with a hole for the face */
function hooded(h, ox, oy, a, b, l) { const q = new Px(46, 46); q.blob(ox + 16.5, oy + 14, 17, 15.5, a, 2.3); q.shade(a, b, l, 2); const face = (x, y, u, v) => Math.pow(Math.abs(x - ox - 16.5) / u, 2.4) + Math.pow(Math.abs(y - oy - 19) / v, 2.4) <= 1; q.each((x, y, v) => v && face(x, y, 12.6, 9.4) ? '' : undefined); q.outline(); const keep = new Px(46, 46).put(h); h.d.fill(''); keep.each((x, y, v) => { if (v && face(x, y, 13.2, 10)) h.set(x, y, v); }); h.put(q); }
function cloth(h, ox, oy, a, b, l) { const q = new Px(46, 46); q.blob(ox + 16.5, oy + 9, 12.5, 9, a, 2.4); q.each((x, y, v) => v && y > oy + 10 ? '' : undefined); q.shade(a, b, l, 2); q.rect(ox + 3, oy + 9, 28, 2, b); q.outline(); h.put(q); }
function shades(h, ox, oy, a) { h.rect(ox + 5, oy + 15, 24, 1, K); for (const x of [6, 20]) { const l = h.get(ox + x, oy + 20), r = h.get(ox + x + 7, oy + 20); h.rect(ox + x, oy + 15, 8, 6, K).rect(ox + x + 1, oy + 16, 6, 4, a).set(ox + x + 1, oy + 16, '#fff').set(ox + x + 2, oy + 16, '#b7c4ff'); h.set(ox + x, oy + 20, l).set(ox + x + 7, oy + 20, r); } }
const WEAR = {                                            // over the finished face
  glasses(h, ox, oy) { for (const x of [5, 20]) { for (let i = 1; i < 8; i++) h.set(ox + x + i, oy + 13, '#4a3a6a').set(ox + x + i, oy + 21, '#4a3a6a'); for (let i = 14; i < 21; i++) h.set(ox + x, oy + i, '#4a3a6a').set(ox + x + 8, oy + i, '#4a3a6a'); } h.rect(ox + 14, oy + 16, 6, 1, '#4a3a6a'); },
  shades(h, ox, oy) { shades(h, ox, oy, '#2b2f48'); },
  mask(h, ox, oy) { const q = new Px(46, 46); q.poly([[ox + 8, oy + 20], [ox + 25.5, oy + 20], [ox + 26, oy + 25], [ox + 20, oy + 29.5], [ox + 13, oy + 29.5], [ox + 7.5, oy + 25]], '#8fd3ea'); q.shade('#8fd3ea', '#5fa9c6', '#d3f1fa', 1); q.rect(ox + 10, oy + 23, 14, 1, '#5fa9c6').outline(); q.line(ox + 3, oy + 19, ox + 7, oy + 21, '#e8f6fb').line(ox + 30, oy + 19, ox + 26, oy + 21, '#e8f6fb'); h.put(q); },
  thermo(h, ox, oy) { h.line(ox + 19, oy + 24, ox + 27, oy + 19, '#fff', 2).line(ox + 19, oy + 25, ox + 27, oy + 21, K); h.set(ox + 27, oy + 19, '#e8495b').set(ox + 28, oy + 18, '#e8495b'); },
  patch(h, ox, oy) { h.rect(ox + 21, oy + 14, 8, 7, '#f4f6fa').rect(ox + 21, oy + 20, 8, 1, '#c9d1e0').line(ox + 21, oy + 14, ox + 17, oy + 9, '#e4e8f0').line(ox + 28, oy + 20, ox + 31, oy + 23, '#e4e8f0'); },
  loupes(h, ox, oy) { h.rect(ox + 3, oy + 16, 28, 1, K); for (const x of [6, 20]) { h.rect(ox + x, oy + 14, 8, 7, K).rect(ox + x + 1, oy + 15, 6, 5, '#4b4f66').rect(ox + x + 2, oy + 15, 4, 5, '#8fd8ff').set(ox + x + 2, oy + 15, '#fff').set(ox + x + 3, oy + 16, '#fff'); } h.rect(ox + 14, oy + 16, 6, 2, '#4b4f66'); },
  snorkel(h, ox, oy) { const c = '#2f8fd8', d = '#1f649c'; for (let x = 5; x < 29; x++) h.set(ox + x, oy + 13, c).set(ox + x, oy + 12, K).set(ox + x, oy + 21, d).set(ox + x, oy + 22, K); for (let y = 13; y < 22; y++) h.set(ox + 5, oy + y, c).set(ox + 4, oy + y, K).set(ox + 28, oy + y, d).set(ox + 29, oy + y, K); h.rect(ox + 15, oy + 18, 4, 4, d); const q = new Px(46, 46); q.line(ox + 31, oy + 24, ox + 34, oy + 19, '#ff9a3d', 2).line(ox + 34, oy + 19, ox + 34, oy - 6, '#ff9a3d', 3).rect(ox + 33, oy - 8, 3, 4, '#fff').outline(); h.put(q); },
  spots(h, ox, oy) { for (const [x, y] of [[4, 18], [9, 12], [24, 12], [29, 18], [12, 26], [21, 26], [6, 24], [27, 24]]) h.set(ox + x, oy + y, '#ef5d6c').set(ox + x + 1, oy + y, '#ef5d6c'); },
};

/* ---------- bodies ---------- */
const OUTFIT = { teal: ['#3fae9a', '#2b8577', '#74d3c1'], blue: ['#4a8fd6', '#336fb2', '#86bcf0'], green: ['#5fae5f', '#438644', '#93d58f'], pink: ['#f2a0bd', '#d67799', '#ffcadb'], purple: ['#8f7bd6', '#6b58ad', '#bcaef0'], navy: ['#41508c', '#2d3866', '#6c7cbd'], red: ['#e05a5a', '#b33f45', '#f59087'], grey: ['#8b93a8', '#666e84', '#b7bfd1'] };
/** the colours of a sleeve in the cloth of an outfit: lit side, shaded side, cuff, seam */
const cloth4 = w => { const [a, b, l] = OUTFIT[w] || OUTFIT.blue; return [a, b, l, b]; };
const HX = 0, HY = 0;                                    // head canvas sits at (0,0) of the full 46x64 sprite
function sit(o) {
  const c = COATS[o.coat], p = new Px(46, 64), cx = 22.5, top = 41, w = o.wide || 0;
  const tail = new Px(46, 64); const T = o.tail || 0;
  tail.line(cx + 8, 58, cx + 15, 57 - T, c.base, 3).line(cx + 15, 57 - T, cx + 17, 51 - T, c.base, 3).line(cx + 17, 51 - T, cx + 15, 47 - T, c.pat === 'tabby' || c.pat === 'point' || c.pat === 'cow' ? c.mark : c.base, 3);
  tail.shade(c.base, c.dark, null, 1).outline(); if (o.tail !== null) p.put(tail);
  const b = new Px(46, 64);
  b.blob(cx, 51, 9.3 + w, 11, c.base, 2.3); b.each((x, y, v) => v && y > 60 ? '' : undefined);
  b.shade(c.base, c.dark, c.light, 2);
  if (c.belly || c.pat === 'cow' || c.pat === 'calico') b.each((x, y, v) => v && Math.pow((x - cx) / 5.4, 2) + Math.pow((y - 51) / 9, 2) <= 1 ? (c.belly || c.base) : undefined);
  if (c.pat === 'tabby') for (const y of [48, 52, 56]) for (const i of [0, 1, 2]) { if (b.get(13 + i, y)) b.set(13 + i, y, c.mark); if (b.get(32 - i, y)) b.set(32 - i, y, c.mark); }
  if (c.pat === 'cow') b.each((x, y, v) => v && Math.abs(x - cx) > 6 ? c.mark : undefined);
  if (c.pat === 'calico') b.each((x, y, v) => v && x > cx + 3 && y > 47 && y < 56 ? c.mark : v && x < cx - 5 && y > 50 ? c.mark2 : undefined);
  const foot = c.pat === 'point' ? c.mark : c.belly || (c.pat === 'cow' ? '#f8f8fb' : c.light);
  if (o.wear) dress(b, o, cx);
  b.outline();
  for (const s of [-1, 1]) { const f = new Px(46, 64); f.blob(cx + s * (4.6 + w * .5), 59.5, 3.4, 2.2, foot).outline(); for (const t of [-1, 1]) f.set(Math.round(cx + s * (4.6 + w * .5)) + t, 60, K).set(Math.round(cx + s * (4.6 + w * .5)) + t, 61, K); b.put(f); }
  p.put(b);
  const arm = (s, up) => { const a = new Px(46, 64), sl = o.wear ? (o.wear === 'coat' ? ['#f7f9ff', '#c8d1e6'] : OUTFIT[o.wear]) : [c.base, c.dark];
    if (up) { a.line(cx + s * 9, 48, cx + s * 13.5, 42, sl[0], 4).blob(cx + s * 15, 40, 2.9, 2.9, foot); } else { a.line(cx + s * 9.5, 46, cx + s * 11, 52, sl[0], 4).blob(cx + s * 11, 54.4, 2.6, 2.3, foot); }
    a.shade(sl[0], sl[1], null, 1).outline(); return a; };
  if (o.arms !== false && o.wear) { p.put(arm(-1, o.armL)); p.put(arm(1, o.armR)); }
  if (o.belly) { const g = new Px(46, 64); g.blob(cx, 53, 11.5, 8, c.belly || c.light).shade(c.belly || c.light, c.dark, null, 2).outline(); p.put(g); p.set(cx, 55, c.dark); }
  if (o.cast) { const g = new Px(46, 64); g.rect(cx + 2, 51, 8, 10, '#fbfcff').shade('#fbfcff', '#c6cfe0', null, 2).outline(); p.put(g).line(cx + 4, 54, cx + 7, 56, '#e8495b').set(cx + 5, 58, '#4a8fd6'); }
  return p;
}
function dress(b, o, cx) {
  const own = (x, y) => b.get(x, y);
  if (o.wear === 'coat') { const s = OUTFIT[o.scrub || 'blue'];
    b.each((x, y, v) => v && y > 42 && y < 59 ? (Math.abs(x - cx) < 4.5 - (y - 43) * .16 ? s[0] : x > cx + 7 || y > 56 ? '#c8d1e6' : '#f7f9ff') : undefined);
    for (let y = 43; y < 59; y++) { const d = 5 - (y - 43) * .16; for (const k of [-1, 1]) if (own(Math.round(cx + k * d), y)) b.set(cx + k * d, y, '#9fabc6'); }
    if (o.steth !== false) { for (const k of [-1, 1]) b.line(cx + k * 5, 42, cx + k * 4, 49, '#3a3d55'); b.line(cx - 4, 49, cx - 2, 52, '#3a3d55').line(cx + 4, 49, cx + 3, 53, '#3a3d55').art(['.GG.', 'GWGG', 'GGGg', '.gg.'], cx + 1.5, 53, { G: '#cdd6e4', W: '#fff', g: '#8c98b0' }); }
    b.art(['RR', 'RR'], cx - 9, 48, { R: '#e8495b' });
  } else { const s = OUTFIT[o.wear];
    b.each((x, y, v) => v && y > 42 && y < 59 ? (x > cx + 6 || y > 56 ? s[1] : x < cx - 7 ? s[2] : s[0]) : undefined);
    for (let i = 0; i < 5; i++) for (let j = -(4 - i); j <= 4 - i; j++) if (own(Math.round(cx + j), 43 + i)) b.set(cx + j, 43 + i, COATS[o.coat].belly || COATS[o.coat].base);
    b.rect(cx + 3, 49, 4, 1, s[1]); if (o.sticker) b.art(['.YY.', 'YGYY', 'YGGY', '.YY.'], cx - 8, 48, { Y: '#ffe27a', G: '#3f9b57' });
    if (o.steth) { for (const k of [-1, 1]) b.line(cx + k * 5, 42, cx + k * 3, 50, '#3a3d55'); b.art(['.GG.', 'GWGG', 'GGGg', '.gg.'], cx + 1.5, 51, { G: '#cdd6e4', W: '#fff', g: '#8c98b0' }); }
  }
}
/* tumbling through the air: a round tummy, four stubby legs with toe beans, tail out behind */
function fly(o) {
  const c = COATS[o.coat], p = new Px(46, 64), foot = c.pat === 'point' ? c.mark : c.belly || c.light, limb = (...B) => { const l = new Px(46, 64); B.slice(0, -1).forEach(q => l.blob(...q, c.base)); l.shade(c.base, c.dark, null, 1).blob(...B[B.length - 1], foot).outline(); p.put(l); };
  const t = new Px(46, 64); t.line(30, 56, 38, 53, c.base, 4).line(38, 53, 41, 47, c.pat ? c.mark || c.base : c.base, 4).shade(c.base, c.dark, null, 1).outline(); p.put(t);
  for (const m of [0, 1]) { const X = x => m ? 45 - x : x; limb([X(14), 47, 4.4, 4], [X(10), 45, 4, 3.8], [X(8.2), 43.6, 3.5, 3.4]); limb([X(16), 57, 4.6, 4], [X(13.6), 59.4, 3.8, 3.2]); }
  const b = new Px(46, 64); b.blob(22.5, 50, 10.6, 9.6, c.base, 2.2).shade(c.base, c.dark, c.light, 2); if (c.pat === 'cow') b.each((x, y, v) => v && x > 27 && y < 52 ? c.mark : undefined); if (c.pat === 'calico') b.each((x, y, v) => v && x > 28 ? c.mark : v && x < 16 ? c.mark2 : undefined); if (c.pat === 'tabby') for (const x of [13, 14, 31, 32]) for (const y of [48, 52]) if (b.get(x, y)) b.set(x, y, c.mark); b.blob(22.5, 51, 6.6, 6.6, c.belly || c.light).outline(); p.put(b);
  for (const m of [0, 1]) { const X = x => m ? 45 - x : x; for (const [x, y] of [[7, 42], [9, 42], [8, 44], [12, 60], [14, 60]]) p.set(X(x), y, '#f29bb0'); } return p;
}
/** a kitten curled up into a ball, 26x26: small enough to be thrown about on the menu */
function ball(o) {
  const c = COATS[o.coat], p = new Px(26, 26), belly = c.belly || c.light, b = new Px(26, 26), X = (m, x) => m ? 25 - x : x;
  for (const m of [0, 1]) b.poly([[X(m, 2.8), 10], [X(m, 3), 3], [X(m, 4.2), 2], [X(m, 6.2), 2.6], [X(m, 11), 6.6], [X(m, 10), 11]], c.base); b.shade(c.base, c.dark, c.light, 1); for (const m of [0, 1]) b.poly([[X(m, 4.6), 8.4], [X(m, 5), 4], [X(m, 8.8), 7]], '#f6a5b4');
  b.blob(12.5, 14, 10.3, 9.3, c.base, 2.3).shade(c.base, c.dark, c.light, 2); if (c.mark) for (const [x, y, w, h] of [[9, 5, 1, 2], [12, 4, 2, 4], [16, 5, 1, 2], [2, 12, 3, 1], [2, 15, 3, 1], [21, 12, 3, 1], [21, 15, 3, 1]]) for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) if (b.get(x + i, y + j)) b.set(x + i, y + j, c.mark);
  p.put(b.blob(12.5, 16.6, 4.4, 2.9, belly).outline());
  const t = new Px(26, 26); for (let i = 0; i <= 24; i++) { const a = .62 + i / 24 * 1.5; t.blob(12.5 + Math.cos(a) * 9, 14.3 + Math.sin(a) * 8.1, 2.2, 1.9, i > 19 ? belly : i % 8 > 5 && c.mark ? c.mark : c.base); } p.put(t.outline()); p.put(new Px(26, 26).blob(7.8, 21.4, 2.6, 1.9, belly).outline());
  for (const m of [0, 1]) { for (const [x, y] of [[5, 14], [6, 13], [7, 12], [8, 12], [9, 13], [10, 14]]) p.set(X(m, x), y, K); p.rect(m ? 20 : 4, 16, 2, 1, '#f58ba0'); }
  p.rect(12, 15, 2, 1, '#e0637c'); for (const [x, y] of [[10, 17], [11, 18], [12, 17], [13, 17], [14, 18], [15, 17]]) p.set(x, y, K); return p;
}
/** a paw held out to catch something, toe beans up, 24x20, reaching in from the left */
const palm = (coat, sleeve, dark) => {
  const c = COATS[coat], p = new Px(24, 20), q = new Px(24, 20); p.put(new Px(24, 20).line(0, 19, 8, 13, sleeve, 8).shade(sleeve, dark, null, 2).outline());
  q.blob(14, 10.4, 7.2, 5.4, c.base, 2.3); for (const [x, y] of [[8.6, 6], [14, 4], [19.4, 6]]) q.blob(x, y, 2.7, 2.7, c.base); q.shade(c.base, c.dark, c.light, 1).outline().blob(14, 11.6, 3.6, 2.3, '#ff9fb5'); for (const [x, y] of [[8, 5], [13, 3], [18, 5]]) q.rect(x, y, 2, 2, '#ff9fb5'); return p.put(q).canvas();
};
/* loaf: head on a bread-shaped body */
function loaf(o) { const c = COATS[o.coat], p = new Px(46, 64), b = new Px(46, 64); b.blob(22.5, 52, 16, 9, c.base, 2.8).each((x, y, v) => v && y > 58 ? '' : undefined).shade(c.base, c.dark, c.light, 2); if (c.pat === 'tabby') for (const x of [9, 12, 33, 36]) for (let y = 46; y < 52; y++) if (b.get(x, y)) b.set(x, y, c.mark); if (c.pat === 'cow') b.each((x, y, v) => v && Math.abs(x - 22.5) > 9 ? c.mark : undefined); if (c.pat === 'calico') b.each((x, y, v) => v && x > 29 ? c.mark : v && x < 14 ? c.mark2 : undefined); b.outline(); return p.put(b); }

const cache = new Map();
/** cat({coat, eyes, mouth, hat, face:[...], pose:'sit'|'fly'|'loaf'|'head'|'ball', wear, scrub, armR, ...}) -> 46x64 canvas (46x46 for 'head', 26x26 for 'ball') */
function cat(o) {
  const k = JSON.stringify(o); if (cache.has(k)) return cache.get(k); if (o.pose === 'ball') { const cv = ball(o).canvas(); cache.set(k, cv); return cv; }
  const h = head(o); (o.face || []).forEach(f => WEAR[f](h, 6, 13));
  let p;
  if (o.pose === 'head') p = h; else { p = ({ fly, loaf }[o.pose] || sit)(o); p.put(h, 0, o.pose === 'loaf' ? 5 : 0); }
  if (o.prop && PROPS[o.prop]) PROPS[o.prop](p);
  const cv = p.canvas(); cache.set(k, cv); return cv;
}
/* ---------- things in paws (right paw, raised, sits near x=37,y=40) ---------- */
const lay = (p, f) => { const q = new Px(p.w, p.h); f(q); q.outline(); p.put(q); };
const PROPS = {
  hammer: p => lay(p, q => q.line(38, 42, 41, 27, '#b8773f', 2).rect(34, 21, 11, 6, '#aeb9cc').rect(34, 25, 11, 2, '#7c879d').rect(34, 21, 11, 1, '#e6ecf5')),
  baby: p => { lay(p, q => q.blob(22.5, 53, 9, 6.5, '#ffd3e0').shade('#ffd3e0', '#eda6bd', '#fff', 2)); lay(p, q => q.blob(19, 50, 4.6, 4, '#fbe3c4').poly([[15, 48], [15, 44], [18, 46]], '#fbe3c4').poly([[20, 46], [23, 44], [23, 48]], '#fbe3c4')); p.rect(17, 50, 2, 1, K).rect(20, 50, 2, 1, K).set(19, 52, '#f08aa0'); },
  coffee: p => { lay(p, q => q.rect(35, 36, 8, 10, '#fdfdff').rect(35, 39, 8, 4, '#b5763f').rect(34, 34, 10, 3, '#8a5a34')); p.set(37, 30, '#e8ecf5').set(38, 28, '#e8ecf5').set(37, 26, '#e8ecf5').set(40, 29, '#e8ecf5').set(41, 27, '#e8ecf5'); },
  film: p => { lay(p, q => q.rect(32, 32, 13, 16, '#1c2f4a')); p.rect(38, 34, 1, 12, '#cfe8ff'); for (const y of [36, 39, 42]) p.line(35, y, 41, y, '#8fbfe6'); },
  chart: p => { lay(p, q => q.rect(33, 32, 12, 15, '#c58a4e').rect(34, 34, 10, 12, '#fffdf4').rect(37, 31, 4, 3, '#aeb9cc')); for (const y of [37, 39, 41, 43]) p.line(36, y, 41, y, '#8fa0c0'); },
  drop: p => lay(p, q => q.rect(36, 30, 6, 11, '#fdfdff').rect(36, 34, 6, 4, '#58b7f5').rect(37, 26, 4, 4, '#4a8fd6')),
  parasol: p => { lay(p, q => q.line(39, 43, 39, 20, '#8a5a34', 1)); lay(p, q => { q.blob(37, 22, 9.4, 9, '#f7a9c4').each((x, y, v) => v && y > 21 ? '' : v && Math.floor((x - 28) / 4) % 2 ? '#fff' : undefined); }); },
  calc: p => { lay(p, q => q.rect(33, 31, 11, 15, '#41508c').rect(33, 31, 11, 1, '#6c7cbd').rect(35, 33, 7, 4, '#c9f2c4')); p.rect(37, 34, 1, 2, '#2c5b3a').rect(39, 35, 1, 1, '#2c5b3a').rect(40, 34, 1, 2, '#2c5b3a'); for (const y of [39, 41, 43]) for (const x of [35, 38, 41]) p.set(x, y, x > 40 ? '#ff8a3d' : '#f2f5fb'); },
  gas: p => { lay(p, q => q.rect(35, 32, 8, 12, '#69b56a').rect(35, 32, 2, 12, '#97db93').rect(37, 28, 4, 4, '#aeb9cc')); },
  note: p => { lay(p, q => q.rect(31, 36, 12, 9, '#fff6cf').rect(31, 36, 12, 2, '#f0c24b')); for (const y of [40, 42]) p.line(33, y, 40, y, '#b49a52'); },
  mic: p => lay(p, q => q.line(35, 41, 42, 32, '#3a3d55', 2).blob(42, 31, 3, 3, '#cdd6e4')),
  scalpel: p => lay(p, q => q.line(37, 42, 41, 28, '#aeb9cc', 2).line(41, 27, 43, 22, '#eef3fb', 2)),
  bun: p => lay(p, q => q.blob(38, 38, 5, 4, '#fff3dc').shade('#fff3dc', '#e8c998', '#fff', 1)),
  strip: p => { lay(p, q => q.rect(28, 38, 17, 10, '#fff4f4')); for (let x = 30; x < 45; x += 3) p.line(x, 38, x, 47, '#ffd0d6'); for (const y of [40, 43, 46]) p.line(28, y, 44, y, '#ffd0d6'); [[28, 44], [31, 44], [32, 43], [33, 44], [34, 45], [35, 39], [36, 47], [37, 44], [39, 43], [40, 42], [41, 44], [44, 44]].reduce((a, b) => { p.line(...a, ...b, '#c9304c'); return b; }); },
  glass: p => { lay(p, q => q.rect(35, 32, 9, 14, '#e9f7ff').rect(36, 37, 7, 8, '#58b7f5').rect(36, 37, 7, 1, '#bfe6ff')); p.set(37, 40, '#dff4ff').set(40, 42, '#dff4ff'); },
  tube: p => { lay(p, q => q.line(37, 43, 42, 36, '#3a3d55', 2).line(42, 36, 42, 28, '#3a3d55', 2).line(42, 28, 38, 23, '#3a3d55', 2).line(38, 23, 33, 25, '#3a3d55', 2).rect(30, 24, 3, 4, '#ffe27a')); p.set(28, 25, '#ffe27a').set(27, 28, '#ffe27a').set(28, 22, '#ffe27a'); },
  reflex: p => { lay(p, q => q.line(37, 43, 40, 28, '#cdd6e4', 2)); lay(p, q => q.poly([[32, 29], [46, 27], [38, 18]], '#ff8a4d').shade('#ff8a4d', '#c9581a', '#ffc39c', 2)); },
  pillow: p => { lay(p, q => { q.blob(18, 48, 5.6, 5, '#ff6b85').blob(27, 48, 5.6, 5, '#ff6b85').poly([[12.6, 50], [32.6, 50], [22.6, 60]], '#ff6b85').shade('#ff6b85', '#d63f5e', '#ffc0cb', 2); }); p.line(17, 46, 19, 45, '#fff'); lay(p, q => q.blob(12, 51, 2.8, 2.4, '#5d5e86').blob(33, 51, 2.8, 2.4, '#5d5e86')); },
  duck: p => { lay(p, q => q.blob(37, 39, 6.4, 4, '#ffd24a').poly([[30, 38], [31, 33], [35, 38]], '#ffd24a').blob(40, 33, 3.8, 3.4, '#ffd24a').shade('#ffd24a', '#dc9c1c', '#fff0a8', 1)); lay(p, q => q.rect(43, 33, 3, 2, '#ff8a3d')); p.set(41, 32, K); },
  gift: p => { lay(p, q => q.rect(31, 37, 13, 11, '#ff9ac0').shade('#ff9ac0', '#d9638f', '#ffd3e4', 2).rect(37, 37, 2, 11, '#fff').rect(31, 41, 13, 2, '#fff')); lay(p, q => q.blob(35, 34.6, 2.7, 2, '#fff').blob(41, 34.6, 2.7, 2, '#fff').rect(37, 34, 2, 3, '#ffd24a')); },
  dumbbell: p => lay(p, q => q.rect(31, 40, 14, 2, '#aeb9cc').rect(30, 36, 3, 10, '#41508c').rect(43, 36, 3, 10, '#41508c').rect(33, 38, 2, 6, '#6c7cbd').rect(41, 38, 2, 6, '#6c7cbd')),
  mango: p => { lay(p, q => { for (const [x, y] of [[16, 48], [29, 48], [22.5, 45.5]]) q.blob(x, y, 5, 4, '#ffc83d'); q.shade('#ffc83d', '#e08f1c', '#fff0a8', 1).line(22, 42, 25, 39, '#4d9a40', 2); }); lay(p, q => { q.rect(11, 50, 23, 9, '#c58a4e'); for (let y = 50; y < 59; y++) for (let x = 11; x < 34; x++) if ((x + (y >> 1) * 2) % 4 < 1) q.set(x, y, '#94622f'); q.rect(10, 49, 25, 2, '#e0ac6e'); }); },
  scope: p => { lay(p, q => q.rect(31, 46, 14, 3, '#41508c').rect(41, 34, 3, 12, '#6c7cbd').line(38, 33, 42, 34, '#6c7cbd', 2).rect(32, 42, 9, 2, '#aeb9cc')); lay(p, q => q.line(36, 28, 38, 37, '#f2f5fb', 3).line(35, 26, 36, 28, '#41508c', 3)); p.rect(34, 41, 4, 1, '#ff8fb5'); },
  megaphone: p => { lay(p, q => q.poly([[33, 36], [44, 29], [44, 47], [33, 42]], '#fdfdff').shade('#fdfdff', '#c9d1e6', null, 2).rect(43, 28, 3, 20, '#e8495b').rect(31, 36, 3, 6, '#e8495b').rect(35, 42, 3, 5, '#41508c')); },
  /* what the rest of the hospital carries about */
  pinwheel: p => { lay(p, q => q.line(38, 46, 38, 33, '#b8773f', 1)); lay(p, q => q.poly([[38, 31], [38, 21], [44, 27]], '#e8495b').poly([[38, 31], [47, 31], [42, 37]], '#ffd24a').poly([[38, 31], [38, 40], [32, 35]], '#46b574').poly([[38, 31], [29, 31], [34, 25]], '#58b7f5')); p.rect(37, 30, 2, 2, '#fff'); },
  boba: p => { lay(p, q => q.line(40, 33, 42, 23, '#ff8fb5', 2)); lay(p, q => q.poly([[33, 32], [45, 32], [43, 47], [35, 47]], '#d9a877').shade('#d9a877', '#b07c49', '#f0cda6', 1).rect(32, 31, 14, 2, '#f6f8ff')); for (const [x, y] of [[36, 44], [39, 45], [41, 43], [37, 41], [40, 40]]) p.rect(x, y, 2, 2, '#4a2a1c'); },
  blood: p => { lay(p, q => q.rect(32, 30, 12, 15, '#e0455a').shade('#e0455a', '#a82b40', '#ff8a96', 1).rect(36, 28, 4, 2, '#aeb9cc').rect(34, 34, 8, 5, '#fff')); p.rect(37, 35, 2, 3, '#e0455a').rect(36, 36, 4, 1, '#e0455a'); lay(p, q => q.line(38, 46, 38, 50, '#c9304c', 1)); },
  gel: p => { lay(p, q => q.rect(33, 34, 10, 13, '#9be0f5').shade('#9be0f5', '#5fb3d6', '#dff8ff', 1).rect(34, 38, 8, 5, '#fff').rect(36, 30, 4, 4, '#4a8fd6').rect(32, 28, 8, 3, '#4a8fd6')); p.rect(37, 39, 2, 3, '#4a8fd6').rect(36, 40, 4, 1, '#4a8fd6'); },
  tubes: p => { ['#a86ad0', '#ffd24a', '#e8495b', '#58b7f5'].forEach((c, i) => { lay(p, q => q.rect(30 + i * 4, 30, 2, 13, '#c9304c').rect(30 + i * 4, 28, 2, 3, c)); }); lay(p, q => q.rect(28, 40, 18, 4, '#fdfdff').rect(28, 43, 18, 1, '#b9c4da')); },
  drip: p => { lay(p, q => q.rect(38, 20, 2, 30, '#aeb9cc').rect(34, 20, 10, 2, '#aeb9cc')); lay(p, q => q.rect(31, 23, 7, 10, '#dff4ff').rect(31, 27, 7, 6, '#7fc8f5')); lay(p, q => q.rect(35, 38, 10, 8, '#41508c').rect(36, 39, 6, 4, '#8df0b4')); },
  balloon: p => { lay(p, q => q.line(38, 46, 37, 34, '#8a5a34', 1)); lay(p, q => q.blob(37, 26, 6.4, 7.4, '#ff6b85').shade('#ff6b85', '#d63f5e', '#ffc0cb', 2).poly([[35, 34], [39, 34], [37, 32]], '#d63f5e')); p.rect(34, 22, 2, 3, '#ffe3e8'); },
  bottle: p => { lay(p, q => q.rect(34, 33, 9, 13, '#fffdf4').rect(34, 33, 9, 3, '#dff0fb').rect(34, 30, 9, 3, '#ff9ac0').blob(38, 28.4, 2.2, 2.6, '#ffc78a')); for (const y of [38, 41, 44]) p.rect(34, y, 3, 1, '#8fa0c0'); },
  flask: p => { lay(p, q => q.rect(36, 28, 4, 8, '#e9f7ff').poly([[36, 35], [40, 35], [45, 47], [31, 47]], '#8df05a').shade('#8df05a', '#4fae35', '#cffab0', 1).rect(35, 27, 6, 2, '#aeb9cc')); p.rect(36, 41, 2, 2, '#e6ffd6').rect(40, 43, 1, 1, '#e6ffd6').set(38, 24, '#8df05a').set(40, 22, '#8df05a'); },
  yarn: p => { lay(p, q => q.line(30, 34, 42, 44, '#cdd6e4', 1).line(45, 33, 34, 45, '#cdd6e4', 1)); lay(p, q => { q.blob(37.5, 41, 6.4, 6, '#ff9a6b').shade('#ff9a6b', '#d9653a', '#ffcdb0', 2); }); for (const [a, b, c, d] of [[33, 40, 40, 36], [33, 43, 43, 38], [36, 46, 43, 42]]) p.line(a, b, c, d, '#d9653a'); },
  lens: p => { lay(p, q => q.line(35, 45, 38, 38, '#8a5a34', 3)); lay(p, q => q.blob(39.5, 31, 6.4, 6.4, '#d9a441').blob(39.5, 31, 4.6, 4.6, '#cfefff')); p.rect(37, 28, 2, 2, '#fff').set(41, 33, '#fff'); },
  cane: p => lay(p, q => q.line(37, 60, 37, 37, '#a8693a', 2).line(37, 37, 39, 34, '#a8693a', 2).line(39, 34, 43, 34, '#a8693a', 2).line(43, 34, 44, 37, '#a8693a', 2)),
  mortar: p => { lay(p, q => q.line(37, 39, 43, 28, '#e9e2d2', 3)); lay(p, q => q.poly([[30, 38], [45, 38], [42, 46], [33, 46]], '#f4efe2').shade('#f4efe2', '#c9bfa6', '#ffffff', 1).rect(29, 37, 17, 2, '#fffaf0').rect(34, 46, 7, 2, '#c9bfa6')); p.rect(35, 41, 4, 1, '#5fae5f').rect(37, 40, 1, 3, '#5fae5f'); },
  brush: p => { lay(p, q => q.line(35, 46, 41, 27, '#4fb3f6', 2)); lay(p, q => q.rect(35, 21, 5, 8, '#fdfdff')); lay(p, q => q.line(41, 28, 43, 20, '#4fb3f6', 3)); for (const y of [23, 25, 27]) p.rect(35, y, 3, 1, '#9be0f5'); },
  clip: p => { lay(p, q => q.rect(32, 31, 12, 16, '#5fb8d6').rect(33, 33, 10, 13, '#fffdf4').rect(36, 29, 5, 3, '#aeb9cc')); for (const [y, c] of [[35, '#e8495b'], [38, '#46b574'], [41, '#46b574'], [44, '#c9d1e0']]) p.rect(34, y, 2, 1, c).rect(37, y, 5, 1, '#8fa0c0'); },
  vial: p => { lay(p, q => q.rect(36, 27, 5, 20, '#eef6ff').blob(38, 46, 2.4, 2.4, '#c9304c').rect(36, 36, 5, 10, '#c9304c').rect(35, 24, 7, 5, '#a86ad0').rect(37, 31, 3, 4, '#fff')); p.rect(37, 32, 3, 1, '#8fa0c0').rect(37, 34, 2, 1, '#8fa0c0'); },
  fish: p => { const F = { K, B: '#3f78b8', b: '#2c5488', Y: '#ffe27a', S: '#e6eefb', s: '#a9bcdc', W: '#fff' }; p.art(['...KKKKKK....KK', '.KKBbBbBBKK.KBK', 'KWKBBBBBBBBKBBK', 'KSSYYYYYYYYBBK.', '.KSSSSSSSSsKSSK', '..KKSSSssKK.KSK', '....KKKKK....KK'], 30, 34, F); },
  pen: p => { lay(p, q => q.line(35, 45, 41, 31, '#7a4bb5', 3).line(41, 30, 43, 25, '#2b2f48', 2)); for (const [x, y] of [[13, 37], [16, 37], [14, 36], [14, 38], [15, 36], [15, 38], [31, 36], [31, 38], [32, 37], [30, 37]]) p.put(new Px(p.w, p.h).rect(x, y, 1, 1, '#8a4fc7')); },
  glow: p => { for (const [x, y, w, h] of [[31, 29, 14, 20], [29, 32, 18, 14]]) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if ((i + j) % 2 && !p.get(x + i, y + j)) p.set(x + i, y + j, '#e2ff9a'); lay(p, q => q.rect(34, 31, 8, 16, '#8c98b0').rect(35, 35, 6, 9, '#c8f53a').rect(33, 30, 10, 3, '#5d6684').rect(33, 45, 10, 3, '#5d6684')); p.rect(37, 38, 2, 2, '#fff'); },
  ball: p => { lay(p, q => q.blob(37, 43, 7.6, 7.4, '#ff9d6b').shade('#ff9d6b', '#d9672f', '#ffd3bb', 2)); p.line(30, 41, 44, 41, '#d9672f').line(31, 45, 43, 45, '#d9672f').rect(34, 38, 2, 2, '#fff'); },
  button: p => { lay(p, q => q.line(37, 47, 37, 53, '#3a3d55', 1).rect(34, 34, 7, 13, '#fdfdff').shade('#fdfdff', '#c9d1e6', null, 1).rect(35, 30, 5, 4, '#e8495b')); p.set(32, 28, '#ffd24a').set(37, 26, '#ffd24a').set(42, 28, '#ffd24a'); },
  walkie: p => { lay(p, q => q.rect(35, 34, 9, 13, '#2b2f48').rect(35, 34, 9, 1, '#5d6684').rect(41, 24, 2, 10, '#2b2f48')); p.rect(37, 36, 5, 4, '#8df0b4').rect(37, 42, 5, 1, '#8fa0c0').rect(37, 44, 5, 1, '#8fa0c0').set(33, 25, '#ffd24a').set(32, 28, '#ffd24a').set(45, 25, '#ffd24a').set(45, 28, '#ffd24a'); },
  phone: p => { lay(p, q => q.rect(34, 29, 10, 17, '#23263d').rect(35, 31, 8, 12, '#46b574')); p.blob(38.5, 36.5, 2.4, 2.4, '#fff').set(38, 44, '#fff'); for (const [x, y] of [[31, 30], [30, 33], [31, 36], [45, 28], [45, 47], [31, 27]]) p.set(x, y, '#ffd24a'); },
};
window.WM = Object.assign(window.WM || {}, { Px, K, COATS, STREET, OUTFIT, cat, cloth: cloth4, palm, HATS, PROPS, GOLD });
})();
