/* The cat's eyes. A small neural network (about 230k weights, trained for this game) that reads a handwritten word
   letter by letter, then asks which drug on the shelf looks most like that.
   How it was trained: see tools/reader/README.md. Weights live in data/reader-weights.js. */
(() => {
const WM = window.WM, TW = 192, TH = 32, T = 48, S = 28, UNREAD = 26, BLANK = 27; let net = null;
/* ---------- weights: int8 with one scale per output channel ---------- */
const load = () => {
  if (net) return net; const M = WM.READER, bin = atob(M.data), b = new Uint8Array(bin.length); for (let i = 0; i < b.length; i++) b[i] = bin.charCodeAt(i); let p = 0; const N = {};
  for (const [name, kh, kw, ci, co] of M.layers) { const f = n => { const a = new Float32Array(b.slice(p, p + n * 4).buffer); p += n * 4; return a; }, s = f(co), bias = f(co), n = kh * kw * ci, w = new Float32Array(n * co); for (let o = 0; o < co; o++) for (let i = 0; i < n; i++) w[o * n + i] = ((b[p++] << 24) >> 24) * s[o]; N[name] = { kh, kw, ci, co, w, bias }; }
  return net = N;
};
/* tensors are flat [height][width][channels]. st = stride, ph and pw = empty rows and columns around the picture. What is below 0 becomes 0 at once */
const conv = (x, h, w, L, ph, pw, st = 1, line = false) => {
  const { kh, kw, ci, co, bias } = L, W = L.w, oh = Math.floor((h + 2 * ph - kh) / st) + 1, ow = Math.floor((w + 2 * pw - kw) / st) + 1, y = new Float32Array(oh * ow * co), row = kw * ci;
  for (let i = 0; i < oh; i++) for (let j = 0; j < ow; j++) {
    const c0 = j * st - pw, a = Math.max(0, -c0) * ci, e = Math.min(kw, w - c0) * ci, at = (i * ow + j) * co;
    for (let o = 0; o < co; o++) {
      let s = bias[o]; const q0 = o * kh * row;
      for (let r = 0; r < kh; r++) { const R = i * st - ph + r; if (R < 0 || R >= h) continue; let q = q0 + r * row + a, z = (R * w + c0) * ci + a; const end = q0 + r * row + e; for (; q < end - 3; q += 4, z += 4) s += W[q] * x[z] + W[q + 1] * x[z + 1] + W[q + 2] * x[z + 2] + W[q + 3] * x[z + 3]; for (; q < end; q++, z++) s += W[q] * x[z]; }
      y[at + o] = line || s > 0 ? s : 0;
    }
  }
  return y;
};
const depth = (x, w, L, dil) => { const { kw, co } = L, W = L.w, y = new Float32Array(w * co), pw = (kw >> 1) * dil; for (let j = 0; j < w; j++) for (let c = 0; c < kw; c++) { const t = j + c * dil - pw; if (t < 0 || t >= w) continue; for (let o = 0, a = j * co, b = t * co; o < co; o++) y[a + o] += W[o * kw + c] * x[b + o]; } return y; };
const halve = (x, h, w, c) => { const oh = h >> 1, y = new Float32Array(oh * w * c); for (let i = 0; i < oh; i++) for (let k = 0, a = i * 2 * w * c, b = a + w * c, o = i * w * c; k < w * c; k++) y[o + k] = Math.max(x[a + k], x[b + k]); return y; };
const LOOK = [1, 2, 4, 1, 2];
/** picture (32x192, 0..1) -> log-probabilities, 48 steps x 28 signs (a..z, 26 = nobody can read what follows, 27 = nothing new) */
const run = img => {
  const n = load(); let x = conv(img, TH, TW, n.c0, 2, 2, 2); x = conv(x, 16, 96, n.c1, 1, 1, 2); x = halve(conv(x, 8, T, n.c2, 1, 1), 8, T, n.c2.co); x = conv(x, 4, T, n.c3, 1, 1); x = conv(x, 4, T, n.fl, 0, 0);
  LOOK.forEach((d, k) => { const y = conv(depth(x, T, n['d' + k], d), 1, T, n['p' + k], 0, 0); for (let i = 0; i < y.length; i++) x[i] += y[i]; });
  const y = conv(x, 1, T, n.out, 0, 0, 1, true); for (let t = 0; t < T; t++) { let m = -1e9, s = 0; for (let k = 0; k < S; k++) m = Math.max(m, y[t * S + k]); for (let k = 0; k < S; k++) s += Math.exp(y[t * S + k] - m); s = m + Math.log(s); for (let k = 0; k < S; k++) y[t * S + k] -= s; } return y;
};

/* ---------- ink -> picture. tools/reader/ink.py does exactly the same: keep the two in step ---------- */
const all = s => s.flat(), at = (v, q) => { const i = q * (v.length - 1), a = Math.floor(i), b = Math.min(a + 1, v.length - 1); return v[a] + (v[b] - v[a]) * (i - a); }, sorted = (P, k) => Float64Array.from(P, p => p[k]).sort();
/** points at equal distances, so that slow strokes don't count for more */
const even = (s, step) => s.map(p => { if (p.length === 1) return [[p[0][0], p[0][1]]]; const L = [0]; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const len = L[L.length - 1], n = Math.max(2, Math.ceil(len / step) + 1), o = []; let j = 0; for (let i = 0; i < n; i++) { const u = i === n - 1 ? len : len * i / (n - 1); while (j < L.length - 2 && L[j + 1] < u) j++; const g = L[j + 1] - L[j], f = g > 0 ? Math.min(1, (u - L[j]) / g) : 1; o.push([p[j][0] + (p[j + 1][0] - p[j][0]) * f, p[j][1] + (p[j + 1][1] - p[j][1]) * f]); } return o; });
/** a word that went on underneath: put the second line behind the first. An underline goes away */
const unwrap = s => {
  for (let round = 0; round < 3 && s.length > 1; round++) {
    let best = null; for (let i = 1; i < s.length; i++) {
      const a = all(s.slice(0, i)), b = all(s.slice(i)), ax = sorted(a, 0), ay = sorted(a, 1), bx = sorted(b, 0), by = sorted(b, 1), ax0 = ax[0], ax1 = ax[ax.length - 1], wide = bx[bx.length - 1] - bx[0], a1 = at(ay, .08), b1 = at(by, .08), ha = Math.max(at(ay, .92) - a1, 1e-3), hb = at(by, .92) - b1, wa = Math.max(ax1 - ax0, 1e-3);
      if (s[i][0][0] > ax0 + wa * .55) continue; const hh = Math.max(ha, hb * .7); if (b1 < a1 + hh * .62) continue; /* the pen comes back to the left, and clearly lower */
      const flat = hb < ha * .22 && wide > wa * .4; if (!flat && (wa < ha * 1.15 || b.length < 8 || hb < ha * .3)) continue; const m = (b1 - a1) / hh; if (!best || m > best.m) best = { m, i, flat, dx: ax1 - bx[0] + ha * .22, dy: at(ay, .5) - at(by, .5) };
    }
    if (!best) return s; const { i, flat, dx, dy } = best; s = flat ? s.slice(0, i) : s.map((p, j) => j < i ? p : p.map(([x, y]) => [x + dx, y + dy]));
  }
  return s;
};
/** take out the climb of the line */
const level = s => { const A = all(s), n = A.length; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, mx = 0, my = 0; for (const [x, y] of A) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); mx += x / n; my += y / n; } if (x1 - x0 < (y1 - y0) * 1.3) return s; let v = 0, c = 0; for (const [x, y] of A) { v += (x - mx) * (x - mx) / n; c += (x - mx) * (y - my) / n; } const k = Math.max(-.6, Math.min(.6, c / Math.max(v, 1e-6))); return s.map(p => p.map(([x, y]) => [x, y - k * (x - mx)])); };
/** strokes in picture pixels: the bulk of the word fills the picture, whatever its size and shape were */
const prep = strokes => {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of all(strokes)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const s = level(unwrap(even(strokes, Math.max(x1 - x0, y1 - y0, 1e-3) / 260))), A = all(s), X = sorted(A, 0), Y = sorted(A, 1); x0 = at(X, .004); x1 = at(X, .996); y0 = at(Y, .04); y1 = at(Y, .96); let w = Math.max(x1 - x0, 1e-3); const h = Math.max(y1 - y0, w / 22, 1e-3); w = Math.max(w, h * 1.2);
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, sx = (TW - 8) / w, sy = TH * .74 / h; return s.map(p => p.map(([x, y]) => [(x - cx) * sx + TW / 2, (y - cy) * sy + TH / 2]));
};
/** lines three pixels thick, drawn by arithmetic at twice the size and then averaged. Reading a canvas back is not safe: some browsers put noise in it */
const image = strokes => {
  const W = TW * 2, H = TH * 2, big = new Float32Array(W * H), R = 2.9;
  const seg = (ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, q = dx * dx + dy * dy, x0 = Math.max(0, Math.ceil(Math.min(ax, bx) - R - 1)), x1 = Math.min(W - 1, Math.floor(Math.max(ax, bx) + R + 1)), y0 = Math.max(0, Math.ceil(Math.min(ay, by) - R - 1)), y1 = Math.min(H - 1, Math.floor(Math.max(ay, by) + R + 1)); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { let u = q ? ((x - ax) * dx + (y - ay) * dy) / q : 0; u = u < 0 ? 0 : u > 1 ? 1 : u; const v = R + .5 - Math.hypot(x - ax - dx * u, y - ay - dy * u); if (v > 0) { const i = y * W + x; if (v > big[i]) big[i] = v > 1 ? 1 : v; } } };
  for (const p of prep(strokes)) if (p.length === 1) seg(p[0][0] * 2, p[0][1] * 2, p[0][0] * 2, p[0][1] * 2); else for (let i = 1; i < p.length; i++) seg(p[i - 1][0] * 2, p[i - 1][1] * 2, p[i][0] * 2, p[i][1] * 2);
  const o = new Float32Array(TW * TH); for (let j = 0; j < TH; j++) for (let i = 0; i < TW; i++) { const a = j * 2 * W + i * 2; o[j * TW + i] = (big[a] + big[a + 1] + big[a + W] + big[a + W + 1]) / 4; } return o;
};

/* ---------- letters -> drug ---------- */
const add = (a, b) => a < b ? (b === -Infinity ? b : b + Math.log1p(Math.exp(a - b))) : a === -Infinity ? a : a + Math.log1p(Math.exp(b - a));
/** what the cat literally sees, spelled out with no dictionary. … = it gave up there */
const spell = lp => { let s = '', last = BLANK, sum = 0; for (let t = 0; t < T; t++) { let k = 0; for (let j = 1; j < S; j++) if (lp[t * S + j] > lp[t * S + k]) k = j; sum += lp[t * S + k]; if (k !== last && k !== BLANK) s += k === UNREAD ? '…' : String.fromCharCode(97 + k); last = k; } return { s, sum }; };
/* Doctors write four letters and a wave. So a word may stop after half its letters: stopping costs CUT, and every letter that never came costs LAZY */
const LAZY = .8, CUT = 1.5;
/** log probability that the ink is somebody's idea of `word`: a CTC forward pass that also keeps every place where the writing may have ended in a wave */
const score = (lp, word) => {
  const w = word.toLowerCase(), N = w.length, n = 2 * N + 1, lab = new Int32Array(n).fill(BLANK), half = Math.max(2, Math.ceil(N / 2)); for (let i = 0; i < N; i++) lab[2 * i + 1] = w.charCodeAt(i) - 97;
  let a = new Float64Array(n).fill(-Infinity), b = new Float64Array(n); const u = new Float64Array(N + 1).fill(-Infinity), v = new Float64Array(N + 1).fill(-Infinity), end = k => add(a[2 * k], k ? a[2 * k - 1] : -Infinity); a[0] = lp[BLANK]; a[1] = lp[lab[1]]; u[0] = lp[UNREAD];
  for (let t = 1; t < T; t++) {
    const o = t * S; for (let i = 0; i < n; i++) { let z = a[i]; if (i) z = add(z, a[i - 1]); if (i > 1 && i % 2 && lab[i] !== lab[i - 2]) z = add(z, a[i - 2]); b[i] = z + lp[o + lab[i]]; }
    for (let k = half; k < N; k++) { v[k] = add(v[k], u[k]) + lp[o + BLANK]; u[k] = add(u[k], end(k)) + lp[o + UNREAD]; } [a, b] = [b, a];
  }
  let best = end(N); for (let k = half; k < N; k++) best = Math.max(best, add(u[k], v[k]) - CUT - LAZY * (N - k)); return best;
};
/** How much worse, per letter, the best drug may explain the ink than free spelling does before the cat gives up.
    Words score about 0-1, scribbles 3 and more. Raise it for a braver cat. A third of the letters must be there as well. */
WM.LEGIBLE = 2.1;
/* the office told the cat which order is due, so in doubt it reads that one */
const DUE = 2;
/** read(strokes, names, due) -> { best, p, second, raw, miss, ok }: best match on the shelf, its share of the probability, the runner-up,
    the raw spelling, the per-letter shortfall described above, and whether the cat dares to dispense */
WM.read = (strokes, names, due = '') => {
  const lp = run(image(strokes)), free = spell(lp), L = names.map(n => ({ n, s: score(lp, n) + (n === due ? DUE : 0) })).sort((a, b) => b.s - a.s), top = L[0]; let z = 0; for (const q of L) z += Math.exp(q.s - top.s);
  const miss = (free.sum - top.s) / top.n.length, seen = free.s.replace('…', '').length; return { best: top.n, p: 1 / z, second: L[1] && L[1].n, raw: free.s, miss, ok: miss < WM.LEGIBLE && seen > 1 && seen >= top.n.length / 3 };
};
WM.readerInternals = { image, run, score, spell, prep };
})();
