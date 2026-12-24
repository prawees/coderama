/* The cat punch. A department that gets the wrong patient stands up behind its counter, winds up, swings a big paw in a white sleeve, and
   sends them back. The arm always grows out of the shoulder of a body you can see. */
(() => {
const WM = window.WM, G = WM.G, K = WM.K, Px = WM.Px, fists = {}, stars = [];
const TAU = Math.PI * 2, STEP = 24;                       // a paw is drawn for 24 directions, so its outline is always clean
const WHITE = ['#f7f9ff', '#cdd6e8', '#e6ecf8', '#8d99b8']; // a sleeve: lit side, shaded side, cuff, seam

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
/** the arm from a shoulder at (sx,sy) towards (tx,ty), stretched out by q (0 to 1): coat sleeve, cuff, fur, paw. The sleeve starts narrow and
    round, in the cloth of the coat it belongs to, so that it runs into the shoulder without a seam. o.cloth = colours like WHITE, o.paw = another paw than the slapping one */
const arm = (coat, sx, sy, tx, ty, q, o = {}) => {
  const c = WM.COATS[coat], ang = Math.atan2(ty - sy, tx - sx), ux = Math.cos(ang), uy = Math.sin(ang), len = Math.max(6, Math.hypot(tx - sx, ty - sy) * q), sl = Math.min(len * .62, o.sleeve || 26), [lit, dim, cuff, seam] = o.cloth || WHITE, at = (r, t) => [sx + ux * r - uy * t, sy + uy * r + ux * t];
  /* a tapered band from r0 to r1, half as wide as w0 and w1 say; a..b = which part of the width, -1 is the lit side */
  const s1 = (uy * .55 + ux) >= 0 ? 1 : -1, band = (r0, r1, w0, w1, col, a = -1, b = 1) => shape([at(r0, w0 * a * s1), at(r1, w1 * a * s1), at(r1, w1 * b * s1), at(r0, w0 * b * s1)], col);
  if (o.streak && q > .3) for (const [t, l] of [[-16, .5], [0, .8], [16, .55]]) if (t) for (let r = len * (1 - l); r < len - 10; r += 2) { const [x, y] = at(r, t); G.rect(x - 1, y - 1, 2, 2, '#fff'); }
  band(2, len, 7.5, 7.5, K); band(2, len, 6.5, 6.5, c.base); band(0, len, 6.5, 6.5, c.light, -1, -.55); band(0, len, 6.5, 6.5, c.dark, .45, 1);
  if (c.pat === 'tabby') for (let r = sl + 6; r < len - 14; r += 8) band(r, r + 3, 6.5, 6.5, c.mark, -1, .1); if (c.pat === 'cow' || c.pat === 'calico') for (let r = sl + 6; r < len - 14; r += 18) band(r, r + 9, 6.5, 6.5, c.mark, -.4, 1); if (c.pat === 'point') band(Math.max(sl, len - 26), len, 6.5, 6.5, c.mark);
  if (o.bare) G.disc(Math.round(sx), Math.round(sy), 7, K); band(1, sl + 1, 7, 11, K); band(0, sl, 6, 10, lit); band(3, sl, 6.4, 10, dim, .4, 1); if (sl > 12) { band(sl - 5, sl - 4, 9.4, 9.6, seam); band(sl - 3, sl, 9.6, 10, cuff); } G.disc(Math.round(sx), Math.round(sy), 6, lit);
  const p = o.paw || fist(coat, ang); G.img(p, sx + ux * len - p.width / 2, sy + uy * len - p.height / 2);
};

/* ---------- impact ---------- */
const star = () => { if (stars.length) return stars; for (const rot of [0, .16]) { const q = new Px(60, 60); for (const [r, s, c] of [[27, 15, '#fff'], [21, 12, '#ffd24a'], [14, 8, '#fff']]) q.poly(Array.from({ length: 20 }, (_, i) => { const a = rot + i / 20 * TAU, z = i % 2 ? s : r * (i % 4 ? .84 : 1); return [30 + Math.cos(a) * z, 30 + Math.sin(a) * z]; }), c); q.outline(); stars.push(q.canvas()); } return stars; };
const WORDS = ['ป้าบ!', 'ผัวะ!', 'เพียะ!', 'ตุ้บ!'];
/** star burst and sound word at (x,y); t = seconds since the hit */
const hit = (x, y, t, n = 0, o = {}) => {
  if (t < 0 || t > .5) return; if (t < .2 && !o.word) G.img(star()[Math.floor(t * 20) % 2], x - 30, y - 30); if (o.star) return;
  const w = WORDS[n % WORDS.length], s = o.s || 2, hw = G.tw(w, 1) * s / 2 + 3, up = G.ease.out(G.cl(t / .1)) * 7; G.txt(w, G.cl(o.wx === undefined ? x : o.wx, hw, G.W - hw), (o.wy === undefined ? y - 20 : o.wy) - up, { al: 'c', b: true, s, c: C(n), o: K, sh: K });
};
const C = n => ['#ffd24a', '#ff8f9c', '#fff', '#8fe0ff'][n % 4];
/* ---------- the whole slap ----------
   HIT = the moment of contact, END = when the cat is back where it was, STAND = how far its head is above the counter when it stands up */
const HIT = .2, END = .68, STAND = 54, mix = (a, b, k) => a + (b - a) * k;
/** look  = how the cat looks, clothes and all
    cx,cy = the middle of the counter's edge. The cat is behind it, so nothing but the arm shows below cy
    T     = where the paw lands; side = the paw it uses: 1 the right one of the picture, -1 the left one
    t     = seconds into the slap, or null for a cat that waits with one paw in the air
    o     = { ready: it already stands there with its paw up and goes back to that, rest: height of the head when it sits, back: how far round it winds up } */
const slap = (look, cx, cy, T, side, t, o = {}) => {
  const { cl, ease: E } = G, g = G.g, wait = t === null, u = wait ? 0 : t, up = wait || o.ready ? 1 : u < .1 ? E.out(u / .1) : 1 - E.io(cl((u - .44) / (END - .44)));
  const lean = wait ? 0 : u < .13 ? -2 * E.out(u / .13) : u < HIT ? mix(-2, 5, E.out((u - .13) / (HIT - .13))) : 5 * (1 - E.io(cl((u - .4) / .2)));
  const x = Math.round(cx - 23 + side * lean * (o.lean === undefined ? 1 : o.lean)), y = Math.round(cy - mix(o.rest || 45, STAND, up)) - (wait && Math.sin(G.t * 7 + side) > 0 ? 1 : 0), S = [x + 22.5 + side * 9.5, y + 48.5];
  const a1 = Math.atan2(T[1] - S[1], T[0] - S[0]), L1 = Math.hypot(T[0] - S[0], T[1] - S[1]), a0 = a1 - side * (o.back || 1.15), aw = a1 - side * (o.wait || .8), rest = o.ready || wait ? [aw, 27] : [a1 - side * .4, 9];
  const [a, L, s] = wait ? [aw, 27, 0] : u < .13 ? [mix(rest[0], a0, E.out(u / .13)), mix(rest[1], 27, E.out(u / .13)), 0] : u < HIT ? [mix(a0, a1, E.out((u - .13) / (HIT - .13))), mix(27, L1, E.out((u - .13) / (HIT - .13))), 1]
    : u < .4 ? [a1, L1 * (1 + .14 * E.out((u - HIT) / .2)), u < .3] : [mix(a1, rest[0], E.io(cl((u - .4) / .26))), mix(L1 * 1.14, rest[1], E.io(cl((u - .4) / .24))), 0];
  const behind = f => { g.save(); g.beginPath(); g.rect(cx - 45, cy - 90, 90, 90); g.clip(); f(); g.restore(); }, limb = () => arm(look.coat, S[0], S[1], S[0] + Math.cos(a) * L, S[1] + Math.sin(a) * L, 1, { sleeve: Math.min(24, L * .5), cloth: look.wear === 'coat' ? WHITE : WM.cloth(look.wear), streak: s });
  const all = Object.assign({ steth: false }, look, { arms: false, tail: null, wide: 4 }), face = Object.assign({}, look, { pose: 'head' }); for (const k of ['wear', 'scrub']) delete face[k];
  behind(() => { G.img(WM.cat(Object.assign(all, { pose: 'sit' })), x, y); if (u > .5 && !o.ready) { limb(); G.img(WM.cat(face), x, y); } });
  if (!(u > .5 && !o.ready)) { limb(); behind(() => G.img(WM.cat(face), x, y)); }
};
/** the ER cat sees to a patient itself: on its feet behind the counter at cx,cy, one paw up and one paw down in turn, the patient somewhere in the dust */
const treat = (look, cx, cy, t) => {
  const g = G.g, k = Math.floor(t * 12), x = Math.round(cx - 23), y = Math.round(cy - STAND) + k % 2, face = Object.assign({}, look, { pose: 'head' }); for (const q of ['wear', 'scrub']) delete face[q];
  const behind = f => { g.save(); g.beginPath(); g.rect(cx - 45, cy - 90, 90, 90); g.clip(); f(); g.restore(); };
  behind(() => G.img(WM.cat(Object.assign({ steth: false }, look, { arms: false, tail: null, wide: 4, pose: 'sit' })), x, y));
  for (const s of k % 2 ? [1, -1] : [-1, 1]) { const S = [x + 22.5 + s * 9.5, y + 48.5], T = s === (k % 2 ? 1 : -1) ? [cx + s * 28, cy - 22] : [cx + s * 9, cy], L = Math.hypot(T[0] - S[0], T[1] - S[1]); arm(look.coat, S[0], S[1], T[0], T[1], 1, { sleeve: Math.min(24, L * .5), cloth: look.wear === 'coat' ? WHITE : WM.cloth(look.wear) }); }
  behind(() => G.img(WM.cat(face), x, y));
  const puff = (d, c) => { for (let i = 0; i < 6; i++) G.disc(Math.round(cx - 20 + i * 8 + Math.sin(k * 1.7 + i * 2.3) * 2), Math.round(cy + 10 + Math.sin(k * 2.1 + i * 1.9) * 3), 6 + (i * 3 + k) % 3 + d, c || (i % 3 ? '#fff' : '#dfe7f6')); }; puff(1, K); puff(0);
  for (let i = 0; i < 3; i++) { const a = k * 1.3 + i * 2.1, sx = Math.round(cx + Math.cos(a) * 27), sy = Math.round(cy + 6 + Math.sin(a) * 10); G.rect(sx - 2, sy, 5, 1, '#ffd24a'); G.rect(sx, sy - 2, 1, 5, '#ffd24a'); }
};
WM.punch = { fist, arm, slap, hit, treat, WORDS, HIT, END };
})();
