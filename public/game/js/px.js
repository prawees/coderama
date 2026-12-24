/* Pixel-drawing kit. Sprites are code: shapes on a small grid, shaded and outlined, then kept as a <canvas>. */
(() => {
const CR = window.CR = window.CR || {};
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
  blob(cx, cy, rx, ry, c, n = 2) { rx += .22; ry += .22; return this.some(cx - rx, cy - ry, cx + rx, cy + ry, c, (x, y) => Math.pow(Math.abs(x - cx) / rx, n) + Math.pow(Math.abs(y - cy) / ry, n) <= 1); }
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
/** mix two #rrggbb colours, k = how much of b */
const mix = (a, b, k) => { const p = c => { if (c.length === 4) c = c.replace(/[^#]/g, '$&$&'); return [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); }, A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
/** the same picture in one flat colour */
const sil = (c, col) => { const o = document.createElement('canvas'); o.width = c.width; o.height = c.height; const x = o.getContext('2d'); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, o.width, o.height); return o; };
/** a sprite from a drawing function, made once and remembered under its key */
const kept = new Map();
const spr = (key, w, h, fn) => { let c = kept.get(key); if (!c) { const p = new Px(Math.ceil(w), Math.ceil(h)); fn(p); c = p.canvas(); kept.set(key, c); if (kept.size > 700) kept.delete(kept.keys().next().value); } return c; };
Object.assign(CR, { K, Px, mix, sil, spr, num });
})();
