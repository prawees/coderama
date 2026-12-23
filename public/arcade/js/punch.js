/* The cat punch. A department that gets the wrong patient winds up, swings a big paw in a white sleeve, and sends them back. */
(() => {
const WM = window.WM, G = WM.G, K = WM.K, Px = WM.Px, fists = {}, stars = [];
const TAU = Math.PI * 2, STEP = 24;                       // a paw is drawn for 24 directions, so its outline is always clean

/** a big front paw, toes first, pads showing. ang = where it is going */
const fist = (coat, ang) => {
  const n = ((Math.round(ang / TAU * STEP) % STEP) + STEP) % STEP, id = coat + n; if (fists[id]) return fists[id];
  const c = WM.COATS[coat], a = n / STEP * TAU, ux = Math.cos(a), uy = Math.sin(a), f = c.pat === 'point' ? c.mark : c.belly || c.light, d = c.pat === 'point' ? '#4d3328' : c.belly ? c.dark : c.dark, pad = c.pat === 'point' ? '#d99a8c' : '#ff8fa6', q = new Px(42, 42), at = (r, t) => [20.5 + ux * r - uy * t, 20.5 + uy * r + ux * t];
  const base = new Px(42, 42), [bx, by] = at(-3, 0); base.blob(bx, by, 12.4, 12.4, f, 2.2).shade(f, d, null, 2).outline(); q.put(base);
  for (const t of [-11, 11, -4.2, 4.2]) { const o = new Px(42, 42), r = Math.abs(t) > 8 ? 6 : 11, [x, y] = at(r, t); o.blob(x, y, 5.1, 5.1, f, 2.1).shade(f, d, null, 1).outline(); q.put(o); const [px, py] = at(r + .8, t); q.blob(px, py, 2, 2, pad); }
  const [mx, my] = at(-3.5, 0); q.blob(mx, my, 5.6, 5.6, pad, 2.2); q.set(mx - 2, my - 3, '#ffd3dc').set(mx - 1, my - 3, '#ffd3dc');
  return (fists[id] = q.canvas());
};
/** fill a convex shape row by row, in whole pixels */
const shape = (P, c) => { let a = 1e9, b = -1e9; for (const p of P) { a = Math.min(a, p[1]); b = Math.max(b, p[1]); } for (let y = Math.floor(a); y <= Math.ceil(b); y++) { let l = 1e9, r = -1e9; const m = y + .5; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; if ((p[1] <= m) !== (q[1] <= m)) { const x = p[0] + (q[0] - p[0]) * (m - p[1]) / (q[1] - p[1]); l = Math.min(l, x); r = Math.max(r, x); } }); const x0 = Math.round(l), x1 = Math.round(r); if (x1 > x0) G.rect(x0, y, x1 - x0, 1, c); } };
/** the arm from a shoulder at (sx,sy) towards (tx,ty), stretched out by q (0 to 1): coat sleeve, cuff, fur, paw */
const arm = (coat, sx, sy, tx, ty, q, o = {}) => {
  const c = WM.COATS[coat], ang = Math.atan2(ty - sy, tx - sx), ux = Math.cos(ang), uy = Math.sin(ang), len = Math.max(6, Math.hypot(tx - sx, ty - sy) * q), sl = Math.min(len * .62, o.sleeve || 26), at = (r, t) => [sx + ux * r - uy * t, sy + uy * r + ux * t];
  /* a tapered band from r0 to r1, half as wide as w0 and w1 say; a..b = which part of the width, -1 is the lit side */
  const s1 = (uy * .55 + ux) >= 0 ? 1 : -1, band = (r0, r1, w0, w1, col, a = -1, b = 1) => shape([at(r0, w0 * a * s1), at(r1, w1 * a * s1), at(r1, w1 * b * s1), at(r0, w0 * b * s1)], col);
  if (o.streak && q > .3) for (const [t, l] of [[-16, .5], [0, .8], [16, .55]]) if (t) for (let r = len * (1 - l); r < len - 10; r += 2) { const [x, y] = at(r, t); G.rect(x - 1, y - 1, 2, 2, '#fff'); }
  band(0, len, 7.5, 7.5, K); band(0, len, 6.5, 6.5, c.base); band(0, len, 6.5, 6.5, c.light, -1, -.55); band(0, len, 6.5, 6.5, c.dark, .45, 1);
  if (c.pat === 'tabby') for (let r = sl + 6; r < len - 14; r += 8) band(r, r + 3, 6.5, 6.5, c.mark, -1, .1); if (c.pat === 'cow' || c.pat === 'calico') for (let r = sl + 6; r < len - 14; r += 18) band(r, r + 9, 6.5, 6.5, c.mark, -.4, 1); if (c.pat === 'point') band(Math.max(sl, len - 26), len, 6.5, 6.5, c.mark);
  band(-1, sl + 1, 9.5, 11, K); band(0, sl, 8.5, 10, '#f7f9ff'); band(0, sl, 8.5, 10, '#cdd6e8', .4, 1); if (sl > 12) { band(sl - 5, sl - 4, 9.6, 9.6, '#8d99b8'); band(sl - 3, sl, 9.8, 10, '#e6ecf8'); }
  G.img(fist(coat, ang), sx + ux * len - 21, sy + uy * len - 21);
};
/** a paw held up beside the face, ready to go. side = 1 swings right, -1 swings left */
const guard = (coat, x, y, side, back = 0) => { const ang = -Math.PI / 2 + side * (.42 - back * .9); arm(coat, x, y, x + Math.cos(ang) * 18, y + Math.sin(ang) * 18, 1, { sleeve: 9 }); };

/* ---------- impact ---------- */
const star = () => { if (stars.length) return stars; for (const rot of [0, .16]) { const q = new Px(60, 60); for (const [r, s, c] of [[27, 15, '#fff'], [21, 12, '#ffd24a'], [14, 8, '#fff']]) q.poly(Array.from({ length: 20 }, (_, i) => { const a = rot + i / 20 * TAU, z = i % 2 ? s : r * (i % 4 ? .84 : 1); return [30 + Math.cos(a) * z, 30 + Math.sin(a) * z]; }), c); q.outline(); stars.push(q.canvas()); } return stars; };
const WORDS = ['ป้าบ!', 'ผัวะ!', 'เพียะ!', 'ตุ้บ!'];
/** star burst and sound word at (x,y); t = seconds since the hit */
const hit = (x, y, t, n = 0, o = {}) => {
  if (t < 0 || t > .5) return; if (t < .2 && !o.word) G.img(star()[Math.floor(t * 20) % 2], x - 30, y - 30); if (o.star) return;
  const w = WORDS[n % WORDS.length], s = o.s || 2, hw = G.tw(w, 1) * s / 2 + 3, up = G.ease.out(G.cl(t / .1)) * 7; G.txt(w, G.cl(o.wx === undefined ? x : o.wx, hw, G.W - hw), (o.wy === undefined ? y - 20 : o.wy) - up, { al: 'c', b: true, s, c: C(n), o: K, sh: K });
};
const C = n => ['#ffd24a', '#ff8f9c', '#fff', '#8fe0ff'][n % 4];
/** a little cloud of dust with paws sticking out: work in progress */
const scuffle = (x, y, t, coat = 'cow') => { for (let i = 0; i < 7; i++) { const a = i * .9 + Math.floor(t * 14) * 1.7, r = 9 + (i * 5 + Math.floor(t * 14) * 3) % 8; G.disc(x + Math.cos(a) * r, y + Math.sin(a) * r * .7, 9 + i % 3, K); } for (let i = 0; i < 7; i++) { const a = i * .9 + Math.floor(t * 14) * 1.7, r = 9 + (i * 5 + Math.floor(t * 14) * 3) % 8; G.disc(x + Math.cos(a) * r, y + Math.sin(a) * r * .7, 8 + i % 3, i % 3 ? '#fff' : '#dfe7f6'); } const k = Math.floor(t * 12), b = k * 2.1; G.img(fist(coat, b), x + Math.cos(b) * 17 - 21, y + Math.sin(b) * 13 - 21); for (let i = 0; i < 3; i++) { const a = k * 1.3 + i * 2.1; G.rect(x + Math.cos(a) * 24 - 2, y + Math.sin(a) * 18, 5, 1, '#ffd24a'); G.rect(x + Math.cos(a) * 24, y + Math.sin(a) * 18 - 2, 1, 5, '#ffd24a'); } };
/** one whole slap: wind up beside the face, swing, hold it there, pull back. S = shoulder, T = where it lands, side = 1 towards the right. HIT = the moment of contact */
const HIT = .2, slap = (coat, S, T, side, t, o = {}) => {
  if (t < .13) guard(coat, S[0], S[1], side || 1, G.ease.out(t / .13)); else if (t < HIT) arm(coat, S[0], S[1], T[0], T[1], .45 + .55 * G.ease.out((t - .13) / (HIT - .13)), { streak: 1 });
  else if (t < .4) { const f = 1 + .22 * G.ease.out((t - HIT) / .2); arm(coat, S[0], S[1], T[0], T[1], f, { streak: t < .3 }); } else if (t < .66) arm(coat, S[0], S[1], T[0], T[1], 1.22 - 1.0 * G.ease.io((t - .4) / .26));
};
WM.punch = { fist, arm, guard, slap, hit, scuffle, WORDS, HIT };
})();
