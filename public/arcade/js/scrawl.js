/* A doctor's handwriting, made the way it happens: print the letters properly without lifting the pen much, then run the pen path
   through a low-pass filter, because a fast hand cannot turn corners. Small letters melt into waves, tall and hanging ones survive,
   and the first letter stays clear. That is why a real scribble can still be read, and why these can be solved. */
(() => {
const WM = window.WM, G = WM.G;
const memo = {}, glyph = (set, ch) => { const k = set + ch; if (memo[k]) return memo[k]; const t = WM.PEN[set][ch]; if (!t) return null; const [w, s] = t.split('|'); return memo[k] = { w: +w, s: s.split('/').map(q => q.split(' ').map(p => p.split(',').map(Number))) }; };
/** even spacing along the path. Each point keeps how messy the hand is at that moment */
const even = (p, step) => { const o = [p[0]]; let left = step; for (let i = 1; i < p.length; i++) { let [x, y] = p[i - 1]; const [X, Y, m] = p[i]; let d = Math.hypot(X - x, Y - y); while (d >= left && d > 0) { const u = left / d; x += (X - x) * u; y += (Y - y) * u; o.push([x, y, m]); d -= left; left = step; } left -= d; } const z = p[p.length - 1], a = o[o.length - 1]; if (Math.hypot(z[0] - a[0], z[1] - a[1]) > step * .3) o.push(z); return o; };
/** gaussian along the path, wider where the hand is faster. Ends stay where they are */
const blur = (p, step) => p.map((q, i) => { const s = q[2] / step; if (s < .35) return [q[0], q[1], q[2]]; const r = Math.min(Math.ceil(s * 2.4), i + 0, p.length - 1 - i) || 0; if (!r) return q; let a = 0, b = 0, w = 0; for (let j = -r; j <= r; j++) { const k = Math.exp(-j * j / (2 * s * s)); a += p[i + j][0] * k; b += p[i + j][1] * k; w += k; } return [a / w, b / w, q[2]]; });

/** text -> { s: strokes of [x, y, pen width], w, h, len }. mess 0 (neat) to 2 (05:40 in the morning).
    hand: { slant, wide, climb, tail } */
WM.scrawl = (text, seed, mess, hand = {}) => {
  const r = WM.rng(seed), M = mess, H = Object.assign({ slant: .04 + r() * .3, wide: .95 + r() * .2, climb: (r() - .6) * .08 }, hand), STEP = .8, out = [];
  let x = 0;
  text.split(' ').forEach(word => {
    const n = word.length; let chain = [], late = [];
    const lift = () => { if (chain.length > 1) out.push(chain); chain = []; };
    [...word].forEach((ch, i) => {
      const big = ch >= 'A' && ch <= 'Z', small = ch >= 'a' && ch <= 'z' && !(ch === 'x' && /\d/.test(word[i - 1] || '') && /\d/.test(word[i + 1] || '')), g = glyph(small ? 'low' : big ? 'cap' : 'dig', ch); if (!g) return;
      /* neat hands leave a gap between letters, fast ones do not bother */
      const k = big ? 1 + r() * .14 : 1 + (r() - .5) * .16, gap = small ? 3.4 - Math.min(1.6, M * 1.5) : big ? 3 : 4.4 - M * .8, wd = small ? H.wide * (1 + (r() - .5) * .1) : 1, jy = (r() - .5) * (1 + 2.4 * M), sig = !small ? .5 + M * 1.6 : (.45 + M * 5.6) * Math.min(1, .36 + i * .2);
      const S = g.s.map(q => q.map(([a, b]) => { let y = 22 + (b - 22) * k; if (small) { if (y < 13) y = 13 + (y - 13) * (1 + M * .34); if (y > 23) y = 23 + (y - 23) * (1 + M * .3); } return [x + a * wd, y + jy, sig]; }));
      x += g.w * wd + gap; if (!small) { lift(); S.forEach(s => out.push(s)); const z = S[S.length - 1], e = z[z.length - 1]; /* drag on from a capital only where it ends low on its right: from the middle of a P that would make an R */ if (big && n > 2 && e[1] > 17 && e[0] > x - gap - g.w * .6 && r() < .2 + M * .4) chain = [[e[0], e[1], sig]]; return; }
      const dot = 'ij'.includes(ch) ? S.pop() : null, bar = 'ftx'.includes(ch) ? S.pop() : null; if (chain.length && r() < ('bhkl'.includes(ch) ? 1.15 - M * .8 : .75 - M * .85)) lift(); /* a tall letter is worth lifting the pen for */ S.forEach(s => { chain = chain.concat(s); });
      if (dot) { const dx = M * (1 + r() * 8), dy = -r() * 3, [a, b] = dot[0]; late.push([[a + dx, b + dy, 0], [a + dx + .8 + M * 4 * r(), b + dy + 1.2 - r() * M * 2.6, 0]]); }
      if (bar) { const dx = M * r() * 6, ln = 1 + Math.min(1.1, M * (.2 + r() * .6)), c = (bar[0][0] + bar[bar.length - 1][0]) / 2; late.push(bar.map(([a, b]) => [c + (a - c) * ln + dx, b - (ch === 'x' ? 0 : r() * 1.5), M * 1.4])); }
    });
    /* past three in the morning the last letters are just momentum */
    if (chain.length && M > .9 && n > 4) { const z = chain[chain.length - 1], L = Math.min(34, (M - .8) * 26 * (.6 + r())) * (hand.tail || 1); chain.push([z[0] + L * .5, z[1] + 1 + r() * 2, 6], [z[0] + L, z[1] + (r() - .7) * 7, 6]); x += L; }
    lift(); out.push(...late); x += 9;
  });
  /* the whole hand: lean, climb, and a slow wobble */
  const p1 = r() * 7, p2 = r() * 7, wob = .25 + M * 1.1;
  const S = out.map(s => { const e = even(s, STEP), b = blur(e, STEP); return b.map(([a, y], i) => { const v = i ? Math.hypot(a - b[i - 1][0], y - b[i - 1][1]) / STEP : 0; return [a + (22 - y) * H.slant, y - a * H.climb + Math.sin(a / 23 + p1) * wob + Math.sin(a / 9 + p2) * wob * .3, v]; }); }).filter(s => s.length);
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, len = 0; for (const s of S) s.forEach(([a, b], i) => { x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); if (i) len += Math.hypot(a - s[i - 1][0], b - s[i - 1][1]); });
  /* fast pen, thin line */
  for (const s of S) { let w = 2.1; s.forEach((p, i) => { const t = 2.5 - Math.min(1.25, p[2]) * .85; w += (t - w) * .16; p[0] -= x0; p[1] -= y0; p[2] = w * (i < 3 ? .75 + i * .08 : 1); }); }
  return { s: S, w: x1 - x0, h: y1 - y0, len, base: 22 - y0 };
};

/* ---------- ink on screen: smooth, at full resolution, on the overlay above the pixels ---------- */
const crisp = fn => { const c = G.ig; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, c.canvas.width, c.canvas.height); if (!fn || G.wipe) { G.ink.classList.remove('on'); return; } G.ink.classList.add('on'); c.setTransform(G.S, 0, 0, G.S, 0, 0); fn(c); };
/** draw a scrawl at x, y (its top left), k game pixels per unit, up to `upto` units of pen travel. Returns where the nib is */
const pen = (c, it, x, y, k, col = '#1c2f86', upto = 1e9) => {
  c.strokeStyle = c.fillStyle = col; c.lineCap = c.lineJoin = 'round'; let run = 0, tip = null;
  for (const s of it.s) {
    if (run >= upto) break; let w = 0; tip = s[0];
    for (let i = 2; i < s.length + 1; i += 2) { const j = Math.min(i, s.length - 1), a = s[j - 2] || s[0], m = s[j - 1], b = s[j]; run += Math.hypot(b[0] - a[0], b[1] - a[1]); const lw = Math.round(b[2] * k * 5) / 5; if (lw !== w) { if (w) c.stroke(); w = lw; c.lineWidth = Math.max(.7, lw * .82); c.beginPath(); c.moveTo(x + a[0] * k, y + a[1] * k); } c.quadraticCurveTo(x + m[0] * k, y + m[1] * k, x + b[0] * k, y + b[1] * k); tip = b; if (run >= upto || j === s.length - 1) break; }
    if (w) c.stroke();
  }
  return tip && [x + tip[0] * k, y + tip[1] * k];
};
/** the same, scaled to fit a box and sitting in its middle (al 'l': against the left edge) */
const fit = (c, it, x, y, w, h, o = {}) => { const k = Math.min(w / it.w, h / it.h, o.max || 1), xx = x + (o.al === 'l' ? 0 : o.al === 'r' ? w - it.w * k : (w - it.w * k) / 2); return pen(c, it, xx, y + (h - it.h * k) / 2, k, o.col, o.upto); };
WM.ink = { crisp, pen, fit };
})();
