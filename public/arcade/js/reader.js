/* The cat's eyes. A small neural network (about 85k weights, trained for this game) that reads a handwritten word
   letter by letter, then asks which drug on the shelf looks most like that. It never sees the correct answer.
   How it was trained: see tools/reader/README.md. Weights live in data/reader-weights.js. */
(() => {
const WM = window.WM, TW = 160, TH = 32; let net = null;
/* ---------- weights: int8 with one scale per output channel ---------- */
const load = () => {
  if (net) return net; const M = WM.READER, bin = atob(M.data), b = new Uint8Array(bin.length); for (let i = 0; i < b.length; i++) b[i] = bin.charCodeAt(i); let p = 0; net = {};
  for (const [name, kh, kw, ci, co] of M.layers) { const f = n => { const a = new Float32Array(b.slice(p, p + n * 4).buffer); p += n * 4; return a; }, s = f(co), bias = f(co), n = kh * kw * ci, w = new Float32Array(n * co); for (let o = 0; o < co; o++) for (let i = 0; i < n; i++) w[o * n + i] = ((b[p++] << 24) >> 24) * s[o]; net[name] = { kh, kw, ci, co, w, bias }; }
  return net;
};
/* tensors are flat [height][width][channels] */
const conv = (x, h, w, L, ph, pw, dil = 1) => { const { kh, kw, ci, co, bias } = L, W = L.w, oh = h + 2 * ph - kh + 1, ow = w + 2 * pw - (kw - 1) * dil, y = new Float32Array(oh * ow * co); for (let i = 0; i < oh; i++) for (let j = 0; j < ow; j++) for (let o = 0; o < co; o++) { let s = bias[o], q = o * kh * kw * ci; for (let a = 0; a < kh; a++) { const r = i + a - ph; if (r < 0 || r >= h) { q += kw * ci; continue; } for (let c = 0; c < kw; c++) { const t = j + c * dil - pw; if (t < 0 || t >= w) { q += ci; continue; } let z = (r * w + t) * ci; for (let k = 0; k < ci; k++) s += W[q++] * x[z++]; } } y[(i * ow + j) * co + o] = s; } return y; };
const depth = (x, w, L, dil) => { const { kw, co, bias } = L, W = L.w, y = new Float32Array(w * co), pw = (kw >> 1) * dil; for (let j = 0; j < w; j++) for (let o = 0; o < co; o++) { let s = bias[o]; for (let c = 0; c < kw; c++) { const t = j + c * dil - pw; if (t >= 0 && t < w) s += W[o * kw + c] * x[t * co + o]; } y[j * co + o] = s; } return y; };
const relu = x => { for (let i = 0; i < x.length; i++) if (x[i] < 0) x[i] = 0; return x; };
const pool = (x, h, w, c, a, b) => { const oh = Math.floor(h / a), ow = Math.floor(w / b), y = new Float32Array(oh * ow * c).fill(-1e9); for (let i = 0; i < oh * a; i++) for (let j = 0; j < ow * b; j++) { const o = (Math.floor(i / a) * ow + Math.floor(j / b)) * c, z = (i * w + j) * c; for (let k = 0; k < c; k++) if (x[z + k] > y[o + k]) y[o + k] = x[z + k]; } return y; };
/** image (32x160, 0..1) -> log-probabilities, 40 steps x 27 symbols (0 = blank, 1..26 = a..z) */
const run = img => {
  const n = load(); let x = img, h = TH, w = TW; for (const [k, a, b] of [['c0', 2, 2], ['c1', 2, 2], ['c2', 2, 1], ['c3', 1, 1]]) { x = relu(conv(x, h, w, n[k], 1, 1)); if (a * b > 1) { x = pool(x, h, w, n[k].co, a, b); h = Math.floor(h / a); w = Math.floor(w / b); } }
  x = relu(conv(x, h, w, n.fl, 0, 0)); const H = n.fl.co; for (let k = 0; k < 3; k++) { const y = relu(conv(depth(x, w, n['d' + k], 1 << k), 1, w, n['p' + k], 0, 0)); for (let i = 0; i < y.length; i++) x[i] += y[i]; }
  const y = conv(x, 1, w, n.out, 0, 0); for (let t = 0; t < w; t++) { let m = -1e9, s = 0; for (let k = 0; k < 27; k++) m = Math.max(m, y[t * 27 + k]); for (let k = 0; k < 27; k++) s += Math.exp(y[t * 27 + k] - m); s = m + Math.log(s); for (let k = 0; k < 27; k++) y[t * 27 + k] -= s; } return y;
};
/* ---------- ink -> image: stretch the bounding box to 160x32 with a constant pen width, as in training ---------- */
let cv; const image = strokes => {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const s of strokes) for (const [x, y] of s) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } let w = x1 - x0, h = y1 - y0; h = Math.max(h, w / 14, 1e-3); w = Math.max(w, h * 1.1); const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, sx = (TW - 6) / w * 2, sy = (TH - 5) / h * 2;
  if (!cv) { cv = document.createElement('canvas'); cv.width = TW * 2; cv.height = TH * 2; } const c = cv.getContext('2d', { willReadFrequently: true }); c.fillStyle = '#000'; c.fillRect(0, 0, TW * 2, TH * 2); c.strokeStyle = c.fillStyle = '#fff'; c.lineWidth = 4; c.lineCap = c.lineJoin = 'round';
  for (const s of strokes) { c.beginPath(); s.forEach(([x, y], i) => { const X = (x - cx) * sx + TW, Y = (y - cy) * sy + TH; if (i) c.lineTo(X, Y); else { c.moveTo(X, Y); c.lineTo(X + .01, Y); } }); c.stroke(); }
  const d = c.getImageData(0, 0, TW * 2, TH * 2).data, o = new Float32Array(TW * TH); for (let j = 0; j < TH; j++) for (let i = 0; i < TW; i++) { const p = (j * 2 * TW * 2 + i * 2) * 4, q = p + TW * 8; o[j * TW + i] = (d[p] + d[p + 4] + d[q] + d[q + 4]) / 1020; } return o;
};
const add = (a, b) => a < b ? b + Math.log1p(Math.exp(a - b)) : a === -Infinity ? a : a + Math.log1p(Math.exp(b - a));
/** what the cat literally sees, spelled out with no dictionary: s = letters, rest[t] = log probability of the free spelling from step t on, left[t] = letters still to come */
const spell = lp => {
  const T = lp.length / 27, best = [], rest = new Float64Array(T + 1), left = new Int32Array(T + 1); let s = '';
  for (let t = 0; t < T; t++) { let k = 0; for (let j = 1; j < 27; j++) if (lp[t * 27 + j] > lp[t * 27 + k]) k = j; if (k && k !== best[t - 1]) s += String.fromCharCode(96 + k); best.push(k); }
  for (let t = T - 1; t >= 0; t--) { rest[t] = rest[t + 1] + lp[t * 27 + best[t]]; left[t] = left[t + 1] + (best[t] && best[t] !== best[t - 1] ? 1 : 0); }
  return { s, rest, left, sum: rest[0] };
};
/* Doctors write four letters and a wave. So a word may stop after half its letters: every letter that never came costs LAZY,
   and whatever scribble follows costs WAVE for each letter it could have been mistaken for. */
const LAZY = 1.4, WAVE = 1.6;
/** log probability that the ink is somebody's idea of `word`: a CTC forward pass, keeping the best place to have given up writing */
const score = (lp, word, free = spell(lp)) => {
  const lab = [0]; for (const c of word.toLowerCase()) lab.push(c.charCodeAt(0) - 96, 0); const n = lab.length, N = word.length, T = lp.length / 27, half = Math.max(2, Math.ceil(N / 2)); let a = new Float64Array(n).fill(-1e9), best = -1e9; a[0] = lp[0]; a[1] = lp[lab[1]];
  for (let t = 1; t < T; t++) {
    const b = new Float64Array(n).fill(-1e9); for (let i = 0; i < n; i++) { let v = a[i]; if (i) v = add(v, a[i - 1]); if (i > 1 && lab[i] && lab[i] !== lab[i - 2]) v = add(v, a[i - 2]); b[i] = v + lp[t * 27 + lab[i]]; } a = b;
    for (let k = half; k <= N; k++) best = Math.max(best, add(a[2 * k - 1], a[2 * k]) + free.rest[t + 1] - WAVE * free.left[t + 1] - LAZY * (N - k));
  }
  return best;
};
/** How much worse, per letter, the best drug may explain the ink than free spelling does before the cat gives up.
    Rushed words score about 0-1, scribbles 1.5-4.5. Raise it for a braver cat. */
WM.LEGIBLE = 1.8;
/** read(strokes, names) -> { best, p, second, raw, miss, ok }: best match on the shelf, its share of the probability, the runner-up,
    the raw spelling, the per-letter shortfall described above, and whether the cat dares to dispense */
WM.read = (strokes, names) => {
  const lp = run(image(strokes)), free = spell(lp), S = names.map(n => ({ n, s: score(lp, n, free) })).sort((a, b) => b.s - a.s), top = S[0]; let z = 0; for (const q of S) z += Math.exp(q.s - top.s);
  const miss = (free.sum - top.s) / top.n.length; return { best: top.n, p: 1 / z, second: S[1] && S[1].n, raw: free.s, miss, ok: miss < WM.LEGIBLE && free.s.length > 1 && free.s.length >= top.n.length / 2 };
};
WM.readerInternals = { image, run, score, spell };
})();
