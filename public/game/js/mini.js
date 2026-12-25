/* The small people who walk around the hospital: the same faces as everywhere else on a short body, seen from the front, the back and the side.
   CR.mini(look, dir, step, face) gives a canvas; its feet stand at (ox, oy). dir: d down, u up, r right (left is the same one flipped).
   step: 0 standing, 1 and 2 mid-stride, 's' sitting, 'c' cheering. Plus the cat, the dog and the little pictures over people's heads. */
(() => {
const { K, Px, mix } = CR, G = CR.G, { U, headU, skinOf, hairOf, tone, hat, hairBack, LINE } = CR.anat;
const Z = .42, W = 36, H = 48, OX = 18, OY = 45, M = 17.5;               // Z = the size of a head, M = the middle of the picture
const LOOSE = ['long', 'bob', 'twin', 'pony'], store = new Map();
const keep = (id, fn) => { let c = store.get(id); if (c) { store.delete(id); store.set(id, c); return c; } c = fn(); store.set(id, c); if (store.size > 900) store.delete(store.keys().next().value); return c; };

/* ---------- heads from behind and from the side ---------- */
const NAPE = { bowl: 13, bob: 19, twin: 16, long: 21, perm: 14, curly: 12, buzz: 9 };
const fromBehind = l => {
  const S = skinOf(l), C = hairOf(l), u = new U(Z, 66, 68, 33, 36), h = l.hair, s = u.same(); for (const m of [-1, 1]) s.blob(m * 20.8, 4, 3.8, 4.4, S[0]); s.blob(0, 0, 20.8, 18, S[0], 2.35).blob(0, 5.4, 19.2, 13.4, S[0], 2.4).shade(S[0], S[1], S[2], 1.7); u.put(s);
  if (h && h !== 'bald') { const q = u.same(), n = NAPE[h] || 11; q.blob(0, -1, 22, 19.4, C[0], 2.35).blob(0, -6, 21.8, 15, C[0], 2.3); if (n > 13) q.blob(0, 4, 21, n - 3, C[0], 2.7); q.each((x, y, v) => v && (y > n - Math.abs(x) * .16 || h === 'recede' && y < -4 - Math.abs(x) * .3) ? '' : undefined); q.shade(C[0], C[1], C[2], 1.6);
    if (h !== 'recede') q.each((x, y, v) => v === C[0] && Math.hypot((x + 4) / 21, (y + 2) / 18) > .5 && Math.hypot((x + 4) / 21, (y + 2) / 18) < .62 && y < -4 ? C[2] : undefined); u.put(q);
    if (h === 'perm' || h === 'curly' || h === 'spiky' || h === 'bun') { const b = u.same(); hairBack(b, l, C); u.put(b); } if (h === 'pony') { const b = u.same(); b.blob(0, 12, 5.6, 14, C[0]).shade(C[0], C[1], C[2], 1.6); u.put(b); } if (h === 'twin') { const b = u.same(); for (const m of [-1, 1]) b.blob(m * 24, 6, 5.4, 10, C[0]); b.shade(C[0], C[1], C[2], 1.6); u.put(b); } }
  if (l.hat === 'nurse') { const q = u.same(); q.poly([[-11, -14], [-12, -23], [12, -23], [11, -14]], '#ffd3e2').shade('#ffd3e2', '#eb9dba', '#fff', 1.6); q.p.outline(); u.put(q); } else if (l.hat === 'cap') { const c = l.hatc || '#4a8fd6', d = tone(c), q = u.same(); q.blob(0, -6, 21.6, 16.6, c, 2.3).each((x, y, v) => v && (y > -3 || y > -9 && Math.abs(x) < 6) ? '' : undefined).shade(c, d[1], d[2], 1.6); q.p.outline(); u.put(q); } else hat(u, l, C, S);
  return u;
};
const fromSide = (l, f) => {
  const S = skinOf(l), C = hairOf(l), u = new U(Z, 66, 68, 33, 36), D = '#2b2036', h = l.hair, s = u.same(); s.blob(0, 0, 19.6, 18, S[0], 2.35).blob(1, 5.4, 18, 13.4, S[0], 2.4).blob(19.6, 6.4, 2.6, 2.2, S[0]).shade(S[0], S[1], S[2], 1.7); u.put(s);
  u.blob(9, 9.6, 3.6, 2, mix(S[0], '#f4708a', .42)); if (l.beard) { const q = u.same(); q.blob(1, 7, 17, 12.4, C[0], 2.4).each((x, y, v) => v && (y < 9 || x > 8 && y < 15) ? '' : undefined); u.put(q); } if (l.mus) u.poly([[19, 9], [20, 11.4], [10, 12.6], [12, 9.6]], C[0]);
  const e = f.eyes || 'open'; if (e === 'shut') u.dot(9.4, 4, 5.4, 1.2, D); else if (e === 'happy') { for (let i = -3; i <= 3; i += .4) u.dot(12.4 + i, 4.4 - (1 - (i / 3) ** 2) * 2.6, .8, 1.1, D); } else if (e === 'wide') u.blob(12.4, 2.8, 3.6, 4.6, K).blob(12.4, 2.8, 2.8, 3.8, '#fff').blob(13.6, 3, 1.4, 1.8, D); else u.blob(12.4, 3, 2.4, 3.8, D).dot(12.4, .4, 1.6, 2, '#fff');
  u.line(8.6, -4.6, 16, -4.6, h === 'bald' ? '#8d8796' : mix(C[1], D, .3), .95); if (f.mouth === 'laugh' || f.mouth === 'o') u.blob(13.4, 12.4, 2.4, 2, '#7d2438'); else if (!l.mus) u.dot(12.4, 12, 4.6, .9, D);
  if (h && h !== 'bald') { const q = u.same(), low = NAPE[h] || 10; q.blob(-1, -1, 21, 19.4, C[0], 2.35).blob(-1, -7, 20.6, 14.6, C[0], 2.3); if (low > 13) q.blob(-7, 4, 14, low - 3, C[0], 2.7); const F = LINE[h] || LINE.short;
    q.each((x, y, v) => { if (!v) return; if (h === 'recede') return y < -4 && x > -12 || x > -3 && y < 20 || y > 10 ? '' : undefined; if (y > low) return ''; const edge = h === 'bob' || h === 'long' || h === 'twin' ? 1 : -3; return x > edge && y > Math.min(-4, F(4)) + (x > 12 ? (x - 12) * -.35 : 0) ? '' : undefined; });
    q.shade(C[0], C[1], null, 1.4).each((x, y, v) => { const d = Math.hypot((x + 1) / 21, (y + 1) / 18); return v && d > .72 && d < .84 && y < -7 && x > -8 && x < 6 && h !== 'recede' ? C[2] : undefined; });
    if (h === 'long') { const b = u.same(); b.blob(-10, 12, 11, 24, C[0], 2.6).shade(C[0], C[1], null, 1.4); q.put(b); } if (h === 'pony') { const b = u.same(); b.blob(-22, -8, 5, 5, C[0]).blob(-25, 2, 5, 11, C[0]).shade(C[0], C[1], C[2], 1.4); q.put(b); } if (h === 'bun') { const b = u.same(); b.blob(-13, -18, 7.4, 6.6, C[0]).shade(C[0], C[1], C[2], 1.4); q.put(b); } if (h === 'twin') { const b = u.same(); b.blob(-12, 12, 5.4, 10, C[0]).shade(C[0], C[1], C[2], 1.4); q.put(b); }
    if (h === 'perm' || h === 'curly') { const b = u.same(); for (let i = 0; i < 9; i++) { const t = Math.PI * (.72 + i / 8 * .92); b.blob(Math.cos(t) * 19, Math.sin(t) * 17 - 1, 6, 5.8, C[0]); } b.shade(C[0], C[1], C[2], 1.4); q.put(b); } if (h === 'spiky') { const b = u.same(); for (const x of [-14, -7, 0, 7]) b.poly([[x - 5, -12], [x + 3, -24 + Math.abs(x) * .2], [x + 5, -12]], C[0]); q.put(b); } u.put(q); }
  if (!['bob', 'long', 'twin', 'perm'].includes(h)) { const q = u.same(); q.blob(-2.6, 5, 3.6, 4.4, S[0]).blob(-2.2, 5.4, 1.6, 2.2, S[1]); u.put(q); }
  if (l.glasses) { const c = typeof l.glasses === 'string' ? l.glasses : '#3a3350'; for (let t = 0; t < 6.3; t += .1) u.dot(12.6 + Math.cos(t) * 4.8 - .4, 3 + Math.sin(t) * 5.6 - .4, .9, .9, c); u.dot(-2, 1.6, 10, .9, c); } if (l.shades) u.blob(12.6, 3, 5.4, 5.2, '#1f1b30', 3).dot(-2, 1.2, 12, 1.2, '#1f1b30');
  if (l.hat === 'nurse') { const q = u.same(); q.poly([[-9, -14], [-11, -24], [9, -24], [8, -14]], '#ffd3e2').shade('#ffd3e2', '#eb9dba', '#fff', 1.6).dot(1, -22, 2.4, 7, '#e0455a').dot(-1, -19.6, 7, 2.4, '#e0455a'); q.p.outline(); u.put(q); } else if (l.hat === 'cap') { const c = l.hatc || '#4a8fd6', d = tone(c), q = u.same(); q.blob(0, -8, 20.6, 15.6, c, 2.3).each((x, y, v) => v && y > -8 ? '' : undefined).shade(c, d[1], d[2], 1.6).blob(19, -8.4, 11, 2.6, d[1], 2.4); q.p.outline(); u.put(q); } else hat(u, l, C, S);
  return u;
};

/* ---------- the short body ---------- */
const LOW = { shorts: 3, pants: 9, jeans: 9, skirt: 0, sarong: 0, swim: 1, none: 0 }, SLEEVE = { coat: 9, jacket: 9, indigo: 5, tank: 0, swim: 0, none: 0, dress: 2, nurse: 3 };
const LEG = l => l.age === 'kid' ? 4 : 6, TOR = l => l.age === 'kid' ? 7 : 9;
function trunk(l, dir, f) {
  const p = new Px(W, H), S = skinOf(l), T = l.top || { k: 'tee', c: '#7fb7e8' }, C = tone(T.c || '#7fb7e8'), P = l.low || { k: 'pants', c: '#4b5a8f' }, D = tone(P.c || '#4b5a8f'), sit = f === 's', side = dir === 'r', lg = LEG(l), tr = TOR(l), by = OY - 1, hip = by - lg - (sit ? -3 : 0), ny = hip - tr, wide = Math.round((l.fat || 0) * 2) + (l.buff ? 1 : 0), hw = (side ? 4 : 5) + (l.age === 'kid' ? 0 : 1) - (l.sex === 'F' && !side ? 1 : 0) + wide, bare = T.k === 'none' || T.k === 'swim', gownlike = ['dress', 'gown', 'nurse'].includes(T.k), skirt = P.k === 'skirt' || P.k === 'sarong';
  const shoe = l.shoe && l.shoe[0] === '#' ? l.shoe : l.shoe === 'flip' ? '#3a3350' : l.shoe === 'bare' ? S[1] : T.k === 'nurse' ? '#ffffff' : '#4a4468', n = LOW[P.k] === undefined ? 9 : LOW[P.k];
  /* one leg from the hip down: x = its left edge, up = how far the foot is off the floor */
  const limb = (x, up, lean = 0, far) => { const e = by - up; for (let y = hip - 1; y <= e; y++) { const t = (y - hip) / Math.max(1, lg), X = Math.round(x + lean * t), c = y > e - 2 ? shoe : y - hip < n ? (far ? D[1] : D[0]) : far ? S[1] : S[0]; p.rect(X, y, side ? 4 : 4, 1, c); if (y > e - 2 && side) p.set(X + 4, y, shoe); } };
  if (!sit) { if (side) { const q = f === 1 ? 3 : f === 2 ? -3 : 0; limb(M - 2, q ? 0 : 0, -q, 1); limb(M - 2, q ? (q < 0 ? 1 : 0) : 0, q, 0); } else { limb(M - 5.5, f === 1 ? 2 : 0); limb(M + 1.5, f === 2 ? 2 : 0); } }
  else if (side) { p.rect(M - 1, hip - 1, 7, 4, n > 3 ? D[0] : S[0]).rect(M + 4, hip + 1, 3, 4, n > 4 ? D[1] : S[0]).rect(M + 4, hip + 5, 4, 2, shoe); } else { p.rect(M - 5.5, hip - 1, 5, 4, n > 2 ? D[0] : S[0]).rect(M + .5, hip - 1, 5, 4, n > 2 ? D[0] : S[0]).rect(M - 5.5, hip + 3, 4, 2, shoe).rect(M + 1.5, hip + 3, 4, 2, shoe); }
  if ((skirt || gownlike) && !sit) { const q = new Px(W, H), c = skirt ? D : C, long = P.k === 'sarong' ? lg - 2 : 3; for (let y = 0; y < long; y++) { const e = hw + (P.k === 'sarong' ? 0 : Math.min(2, y)) ; q.rect(M - e + .5, hip - 1 + y, e * 2, 1, c[0]); } q.shade(c[0], c[1], null, 1); p.put(q); }
  /* the shirt */
  const b = new Px(W, H), base = bare ? S : C; for (let y = 0; y < tr; y++) { const e = hw - (y === 0 ? 2 : y === 1 ? 1 : 0) + (wide && y > 3 ? 0 : 0); b.rect(M - e + .5, ny + y, e * 2, 1, base[0]); } b.shade(base[0], base[1], base[2], 1);
  if (!bare && !gownlike && !skirt) b.rect(M - hw + .5, hip - 2, hw * 2, 1, T.k === 'coat' || T.k === 'jacket' ? base[0] : D[0]).rect(M - hw + .5, hip - 1, hw * 2, 1, T.k === 'coat' ? base[0] : D[1]);
  if (dir === 'd') {
    const m = Math.floor(M), c2 = T.c2 || '#ffffff';
    if (T.k === 'coat') { b.rect(m - 1, ny, 4, tr - 1, c2).rect(m - 2, ny + 3, 1, tr - 3, C[1]).rect(m + 3, ny + 3, 1, tr - 3, C[1]).rect(m, ny, 2, 2, S[0]); } if (T.k === 'scrubs' || T.k === 'polo' || T.k === 'school') b.rect(m, ny, 2, 2, S[0]).rect(m + 3, ny + 3, 2, 2, C[1]); if (T.k === 'nurse') b.rect(m, ny + 1, 1, tr - 1, C[1]).rect(m + 3, ny + 3, 3, 1, '#e0455a').rect(m + 4, ny + 2, 1, 3, '#e0455a');
    if (T.k === 'tee' || T.k === 'jersey' || T.k === 'dress' || T.k === 'floral' || T.k === 'gown') b.rect(m, ny, 2, 1, S[0]); if (T.k === 'tank') b.rect(m - 2, ny, 6, 2, S[0]); if (T.k === 'jacket') b.rect(m, ny, 2, tr - 2, C[1]);
    if (T.p === 'heart') ['X.X', 'XXX', '.X.'].forEach((r, j) => [...r].forEach((q, i) => q === 'X' && b.set(m - 1 + i, ny + 3 + j, c2))); if (T.p === 'num' || T.p === 'fish' || T.p === 'badge') b.rect(m - 1, ny + 3, 4, 3, c2); if (T.p === 'bib') b.rect(m - 2, ny + 3, 6, 4, '#fff').rect(m, ny + 4, 2, 2, K);
  }
  if (T.p === 'stripe') b.each((x, y, v) => v === C[0] && (y - ny) % 3 === 2 ? T.c2 || '#fff' : undefined); if (T.p === 'flower') b.each((x, y, v) => v === C[0] && (x * 3 + y * 5) % 11 === 0 ? T.c2 || '#fff' : undefined); if (T.p === 'half' && dir === 'd') b.each((x, y, v) => v === C[0] && x > M ? T.c2 : undefined);
  if ((T.k === 'coat') && !sit) { b.rect(M - hw + .5, hip, hw * 2, 2, C[0]); b.rect(M - hw + .5, hip + 1, hw * 2, 1, C[1]); if (dir === 'd') b.rect(M - .5, hip - 1, 2, 3, ''); }
  if (l.low && l.low.belt && !gownlike) b.rect(M - hw + .5, hip - 2, hw * 2, 1, l.low.belt); p.put(b);
  /* the arms */
  const sl = SLEEVE[T.k] === undefined ? 4 : SLEEVE[T.k], col = (i, d) => i < sl ? d ? C[1] : C[0] : d ? S[1] : S[0], arm = (x0, y0, x1, y1, d) => { const q = new Px(W, H), n2 = tr - 1; for (let i = 0; i <= n2; i++) { const t = i / n2; q.rect(Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t), 3, 1, col(i, d)); } p.put(q); };
  if (side) { if (f === 'c') arm(M, ny + 2, M + 6, ny - 6); else { const s = f === 1 ? -4 : f === 2 ? 4 : 0; const q = new Px(W, H), n2 = tr - 2; for (let i = 0; i <= n2; i++) q.rect(Math.round(M - 1.5 + s * i / n2), ny + 1 + i - (s ? Math.round(i / n2) : 0), 3, 1, i < sl ? C[1] : S[0]); q.each((x, y, v) => v === C[1] && q.get(x + 1, y) ? C[0] : undefined); p.put(q); } }
  else if (f === 'c') { arm(M - hw - 2, ny + 2, M - 15, ny - 5); arm(M + hw, ny + 2, M + 13, ny - 5); }
  else for (const s of [-1, 1]) { const x = s < 0 ? M - hw - 2 : M + hw, up = f === 1 ? (s < 0 ? 1 : -1) : f === 2 ? (s < 0 ? -1 : 1) : 0, q = new Px(W, H), n2 = tr - 1 - (sit ? 1 : 0); for (let i = 0; i < n2; i++) q.rect(Math.round(x + .5), ny + 1 + i + (i > 2 ? up : 0), 3, 1, col(i, 0)); q.rect(Math.round(x + (s < 0 ? .5 : 2.5)), ny + 1, 1, 1, ''); q.shade(C[0], C[1], null, 1).shade(S[0], S[1], null, 1); p.put(q); }
  return { p: p.outline(), ny };
}

/* one number per look, so that nobody has to be spelled out sixty times a second */
const seen = new WeakMap(), names = new Map(); const uid = l => { let n = seen.get(l); if (!n) { const s = JSON.stringify(l); n = names.get(s); if (!n) names.set(s, n = names.size + 1); seen.set(l, n); } return n; };
/** a small person */
CR.mini = (l, dir = 'd', step = 0, face) => {
  if (dir === 'l') { const a = CR.mini(l, 'r', step, face); if (!a.flip) { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.translate(W, 0); x.scale(-1, 1); x.drawImage(a, 0, 0); c.ox = OX; c.oy = OY; a.flip = c; } return a.flip; }
  const F = face || {}, id = [uid(l), dir, step, dir === 'u' ? '' : (F.eyes || '') + (F.mouth || '') + (F.brow || '')].join('|'); return keep(id, () => {
    const p = new Px(W, H), { p: b, ny } = trunk(l, dir, step), u = dir === 'u' ? fromBehind(l) : dir === 'r' ? fromSide(l, F) : headU(l, Object.assign({ eyes: 'open', mouth: 'smile', blush: 1 }, F), Z), hy = ny - (l.age === 'kid' ? 5 : 6), dx = Math.round(M - (33 * Z - .5)), dy = Math.round(hy - (36 * Z - .5));
    if (LOOSE.includes(l.hair) && dir === 'd') { const m = new U(Z, 66, 72, 33, 32), q = new Px(W, H); hairBack(m, l, hairOf(l)); q.put(m.p, dx, Math.round(hy - (32 * Z - .5))); p.put(q.outline()); }
    p.put(b); const h = new Px(W, H); h.put(u.p, dx, dy); if (l.hat === 'nurse' && dir === 'd') h.rect(14, hy - 11, 8, 3, '#ffeaf1').rect(17, hy - 11, 2, 3, '#e0455a').rect(16, hy - 10, 4, 1, '#e0455a'); if (dir === 'u' && l.hair === 'long') { const C = hairOf(l), q = new Px(W, H); q.blob(M, hy + 6, 8, 9, C[0], 2.8).shade(C[0], C[1], C[2], 1); h.put(q); const again = fromBehind(l); h.put(again.p, dx, dy); } p.put(h.outline()); const c = p.canvas(); c.ox = OX; c.oy = OY; return c;
  });
};
/** draw a small person with the feet at (x, y). o: dir d u l r, step, face, a */
CR.stand = (l, x, y, o = {}) => { G.img(CR.mini(l, o.dir || 'd', o.step || 0, o.face), x - OX, y - OY, { a: o.a }); };
/** only the head, for somebody under a blanket. (x, y) = middle of the face */
CR.miniHead = (l, x, y, f) => { const c = keep('H|' + uid(l) + JSON.stringify(f || {}), () => { const p = new Px(W, 34), u = headU(l, Object.assign({ eyes: 'shut', mouth: 'smile' }, f), Z), dx = Math.round(M - (33 * Z - .5)); if (LOOSE.includes(l.hair)) { const m = new U(Z, 66, 72, 33, 32), q = new Px(W, 34); hairBack(m, l, hairOf(l)); m.p.each((X, Y, v) => Y > 24 ? '' : undefined); q.put(m.p, dx, 16 - Math.round(32 * Z - .5)); p.put(q.outline()); } const h = new Px(W, 34); h.put(u.p, dx, 16 - Math.round(36 * Z - .5)); p.put(h.outline()); return p.canvas(); }); G.img(c, x - OX, y - 16); };
CR.STEPS = [1, 0, 2, 0];

/* ---------- ขนม the cat, and the dog that bit the rider ---------- */
const CATC = { B: '#f79a3e', D: '#d8701f', L: '#ffc27c', M: '#c9581a', W: '#ffe6c4', P: '#f6a5b4', K, E: '#2b2036', N: '#e8788c' };
/** kind: walk0 walk1 sit nap loaf back */
const catPx = kind => { const p = new Px(28, 24), { B, D, L, M: S, W: Y, P, E, N: Q } = CATC;
  const face = (x, y, sleepy) => { const h = new Px(28, 24); h.poly([[x - 6, y - 2], [x - 6, y - 8], [x - 1, y - 4]], B).poly([[x + 6, y - 2], [x + 6, y - 8], [x + 1, y - 4]], B).blob(x, y, 6.4, 5, B, 2.3).shade(B, D, L, 1).set(x - 4, y - 4, P).set(x + 5, y - 4, P).rect(x - 1, y - 5, 1, 2, S).rect(x + 1, y - 5, 1, 2, S); if (sleepy) h.rect(x - 4, y, 3, 1, E).rect(x + 2, y, 3, 1, E); else h.rect(x - 3, y - 1, 1, 2, E).rect(x + 3, y - 1, 1, 2, E); h.rect(x - 1, y + 2, 3, 2, Y).set(x, y + 1, Q); p.put(h.outline()); };
  if (kind === 'nap') { const q = new Px(28, 24); q.blob(14, 17, 10, 5, B, 2.5).line(22, 20, 12, 22, B, 2).shade(B, D, L, 1).rect(16, 13, 1, 3, S).rect(19, 13, 1, 4, S); p.put(q.outline()); face(8, 16, 1); }
  else if (kind === 'sit') { const q = new Px(28, 24); q.blob(14, 17, 6, 5, B, 2.4).line(19, 20, 23, 17, B, 2).shade(B, D, L, 1); p.put(q.outline()); face(13.5, 10); }
  else if (kind === 'back') { const q = new Px(28, 24); q.blob(14, 17, 6, 5, B, 2.4).line(19, 20, 23, 16, B, 2).shade(B, D, L, 1).rect(12, 13, 4, 1, S).rect(12, 16, 4, 1, S); p.put(q.outline()); const h = new Px(28, 24); h.poly([[7.5, 8], [7.5, 2], [12.5, 6]], B).poly([[19.5, 8], [19.5, 2], [14.5, 6]], B).blob(13.5, 10, 6.4, 5, B, 2.3).shade(B, D, L, 1).rect(12, 6, 1, 3, S).rect(14, 6, 1, 3, S); p.put(h.outline()); }
  else { const s = kind === 'walk1', q = new Px(28, 24); q.rect(6, 12, 13, 6, B).blob(6, 15, 3, 3, B).line(4, 13, 2, s ? 7 : 8, B, 2); for (const [x, u] of [[5, s], [9, !s], [14, s], [17, !s]]) q.rect(x + (u ? 1 : 0), 18, 2, u ? 3 : 4, B); q.shade(B, D, L, 1).rect(9, 12, 1, 3, S).rect(12, 12, 1, 3, S).rect(15, 12, 1, 2, S); p.put(q.outline()); face(20, 10); }
  return p; };
const DOGC = ['#c98a4b', '#9a6230', '#e8b67c'];
const dogPx = kind => { const p = new Px(30, 26), [B, D, L] = DOGC; const face = (x, y, up) => { const h = new Px(30, 26); h.blob(x, y, 6, 5.4, B, 2.4).shade(B, D, L, 1).rect(x - 7, y - 4, 3, 6, D).rect(x + 5, y - 4, 3, 6, D).blob(x + .5, y + 2.4, 3.4, 2.6, '#fff0dc').rect(x, y + 1, 2, 1, K).rect(x - 3, y - 1, 1, 2, K).rect(x + 4, y - 1, 1, 2, K); if (up) h.rect(x, y + 4, 2, 2, '#f0788c'); p.put(h.outline()); };
  if (kind === 'sit') { const q = new Px(30, 26); q.blob(15, 18, 6, 5.6, B, 2.3).line(21, 21, 25, 17, B, 2).shade(B, D, L, 1).blob(15, 19, 2.6, 3, '#fff0dc').rect(11, 14, 9, 2, '#e8344e').rect(15, 16, 2, 2, '#ffcf4a'); p.put(q.outline()); face(15, 10, 1); }
  else { const s = kind === 'walk1', q = new Px(30, 26); q.rect(6, 12, 14, 7, B).line(6, 13, 2, s ? 7 : 9, B, 2); for (const [x, u] of [[6, s], [9, !s], [15, s], [18, !s]]) q.rect(x + (u ? 1 : 0), 19, 2, u ? 4 : 5, B); q.shade(B, D, L, 1).rect(18, 11, 2, 7, '#e8344e'); p.put(q.outline()); face(22, 10, s); }
  return p; };
/** what the cat can wear: small things over its head, drawn on the picture of the cat */
CR.CATWEAR = {
  bell: { n: 'ปลอกคอกระดิ่ง', d: (p, x, y) => p.rect(x - 4, y + 5, 9, 1, '#e8344e').rect(x, y + 6, 2, 2, '#ffcf4a') }, bow: { n: 'โบว์แดง', d: (p, x, y) => p.poly([[x + 1, y - 7], [x + 5, y - 10], [x + 5, y - 4]], '#ff5f8f').poly([[x + 1, y - 7], [x - 3, y - 10], [x - 3, y - 4]], '#ff5f8f').rect(x, y - 8, 2, 2, '#ffd0e0') },
  nurse: { n: 'หมวกพยาบาล', d: (p, x, y) => p.rect(x - 4, y - 9, 9, 4, '#ffffff').rect(x, y - 9, 1, 3, '#e8344e').rect(x - 1, y - 8, 3, 1, '#e8344e') }, shades: { n: 'แว่นดำ', d: (p, x, y) => p.rect(x - 5, y - 2, 4, 3, K).rect(x + 2, y - 2, 4, 3, K).rect(x - 1, y - 2, 3, 1, K).set(x - 4, y - 2, '#8d9cff').set(x + 3, y - 2, '#8d9cff') },
  crown: { n: 'มงกุฎ', d: (p, x, y) => p.poly([[x - 4, y - 5], [x - 5, y - 10], [x - 2, y - 7], [x + .5, y - 11], [x + 3, y - 7], [x + 6, y - 10], [x + 5, y - 5]], '#ffcf4a').set(x, y - 7, '#e8344e') }, santa: { n: 'หมวกซานต้า', d: (p, x, y) => p.poly([[x - 5, y - 5], [x + 1, y - 13], [x + 6, y - 5]], '#e8344e').rect(x - 5, y - 5, 12, 2, '#ffffff').rect(x + 1, y - 14, 3, 3, '#ffffff') },
  scarf: { n: 'ผ้าพันคอ', d: (p, x, y) => p.rect(x - 5, y + 5, 11, 2, '#4a8fd6').rect(x + 3, y + 7, 2, 3, '#4a8fd6').rect(x - 3, y + 5, 2, 2, '#fff').rect(x + 1, y + 5, 2, 2, '#fff') }, shrimp: { n: 'ที่คาดผมกุ้ง', d: (p, x, y) => p.blob(x - 4, y - 8, 2.4, 2, '#ff8a5c').blob(x + 5, y - 8, 2.4, 2, '#ff8a5c').rect(x - 4, y - 6, 10, 1, '#ff5f3c').set(x - 5, y - 9, '#ffd0b0').set(x + 4, y - 9, '#ffd0b0') },
  leaf: { n: 'ใบบัว', d: (p, x, y) => p.blob(x + .5, y - 7, 7, 2.4, '#4cb868').rect(x, y - 10, 1, 3, '#3a8a4c').rect(x - 4, y - 8, 4, 1, '#8fe0a0') }, box: { n: 'กล่องพัสดุ', d: (p, x, y) => p.rect(x - 7, y - 11, 15, 6, '#d6a66a').rect(x - 7, y - 11, 15, 1, '#f0cf9a').rect(x, y - 11, 2, 6, '#f7e6c0') },
};
const HEADAT = { walk0: [20, 10], walk1: [20, 10], sit: [13, 10], nap: [8, 16], back: [13, 10] };
CR.miniCat = (x, y, kind = 'sit', flip, wear) => { const c = keep('cat' + kind + (wear || ''), () => { const p = catPx(kind), q = CR.CATWEAR[wear]; if (q) { const o = new Px(28, 26), h = new Px(28, 26), [a, b] = HEADAT[kind]; q.d(h, a, b + 2); if (wear !== 'shades') h.outline(); o.put(p, 0, 2).put(h); return o.canvas(); } const o = new Px(28, 26); return o.put(p, 0, 2).canvas(); }); G.img(c, x - 14, y - 25, { flip }); };
CR.miniDog = (x, y, kind = 'sit', flip) => { G.img(keep('dog' + kind, () => dogPx(kind).canvas()), x - 15, y - 24, { flip }); };

/* ---------- little pictures: over heads, on buttons, in the bag ---------- */
const PAL = { K, W: '#ffffff', R: '#e8344e', r: '#a51f3c', P: '#ff9dbb', Y: '#ffcf4a', y: '#d6931c', G: '#4cc86a', g: '#2a8a4c', B: '#4a8fd6', b: '#2f63a3', C: '#8fd8ff', N: '#8a5f38', n: '#5a3a2a', O: '#ff9a3d', o: '#d8701f', S: '#c3cde2', s: '#7f8bb0', L: '#fff0b3', V: '#a06bd6', T: '#f2d9a0', M: '#8fe0a0' };
const ART = {
  heart: ['.RR..RR.', 'RPRRRRRR', 'RPRRRRRR', 'RRRRRRRr', '.RRRRRr.', '..RRRr..', '...Rr...'],
  bang: ['..RR..', '..RR..', '..RR..', '..RR..', '......', '..RR..', '..RR..'], dots: ['........', '........', '........', 'KK.KK.KK', 'KK.KK.KK'],
  note: ['...VVVVV', '...VVVVV', '...V...V', '...V...V', '.VVV.VVV', 'VVVV.VVV', '.VV...V.'], zz: ['BBBB....', '..B.....', '.B......', 'BBBB.BBB', '......B.', '.....BBB'],
  milk: ['...PP...', '..PPPP..', '..OOOO..', '.WWWWWW.', '.WWWWWW.', '.WCWWWW.', '.WCWWWW.', '.WWWWWW.'],
  water: ['...BB...', '..BCCB..', '..BCCB..', '.BCCCCB.', 'BCWCCCBB', 'BCWCCCBB', '.BCCCBB.', '..BBBB..'], rice: ['..WWWW..', '.WWWWWW.', 'WWSWWSWW', 'RRRRRRRR', 'RPRRRRRR', '.RRRRRr.', '..rrrr..'],
  blanket: ['BBBBBBBB', 'BWBBWBBW', 'BBBBBBBB', 'WWWWWWWW', 'BBBBBBBB', 'BWBBWBBW', 'bbbbbbbb'], steth: ['S......S', 'S......S', 'S......S', '.S....S.', '..SSSS..', '...ss...', '...ss.RR', '....ssRR'],
  coin: ['..YYYY..', '.YLLYYy.', 'YLYyyYYy', 'YLYyYYYy', 'YYYyyYYy', 'YYYYYYYy', '.YYYYYy.', '..yyyy..'], fish: ['........', '..OOO..O', '.OOOOOOO', 'OKOOOOOO', 'OOOOOOOO', '.OOOO.OO', '..OO...O'],
  coffee: ['..W..W..', '.W..W...', 'WWWWWWW.', 'WNNNNNWW', 'WNNNNNW.W', 'WWWWWWWW', '.WWWWW..', '.SSSSS..'], gift: ['..Y..Y..', '...YY...', 'RRRYYRRR', 'RRRYYRRR', 'YYYYYYYY', 'RRRYYRRR', 'RRRYYRRr', 'rrryyrrr'],
  leaf: ['.....GGG', '...GGGGG', '..GGMGG.', '.GGMGGG.', '.GMGGG..', 'gMGGg...', 'g.......'], can: ['....S...', '.SSSSS..', 'BBBBBB.C', 'BCBBBBBC', 'BCBBBB.C', 'BBBBBb..', '.bbbb...'], hand: ['..T.T...', '..T.T.T.', 'T.T.T.T.', 'TTTTTTT.', 'TTTTTTT.', '.TTTTT..', '.TTTTT..'],
  siren: ['...RR...', '..RPRR..', '..RPRR..', '..RRRR..', '.RRRRRR.', 'KKKKKKKK', 'SSSSSSSS'], home: ['...R....', '..RRR...', '.RRRRR..', 'RRRRRRR.', '.WWWWW..', '.WNWCW..', '.WNWWW..'], star: ['...Y....', '...Y....', '.YYYYY..', 'YYLLYYY.', '.YYYYY..', '.YY.YY..', '.Y...Y..'],
  chat: ['.WWWWWW.', 'WWWWWWWW', 'WKWKWKWW', 'WWWWWWWW', '.WWWWWW.', '..WW....', '.WW.....'], shop: ['.RWRWRWR', 'RRWRWRWR', 'NNNNNNNN', 'NTTTTTNN', 'NTTNNTNN', 'NTTNNTNN'], cam: ['..KKK...', 'KKKKKKKK', 'KSSBBSSK', 'KSBCCBSK', 'KSBCCBSK', 'KSSBBSSK', 'KKKKKKKK'], menu: ['WWWWWWWW', '........', '........', 'WWWWWWWW', '........', '........', 'WWWWWWWW'],
  thai_tea: ['...S....', '...S....', '.WWWWW..', '.OOOOO..', '.OOOOO..', '.OoOoO..', '.OOOOO..', '..OOO...'], khanom_krok: ['..WW.WW.', '.WGWWGW.', '.TWWTWW.', 'TTTTTTTT', 'NNNNNNNN', '.NNNNNN.'], mango_sticky_rice: ['.YYY....', 'YYLYY.WW', 'YYYYYWWW', '.YYYWWWW', 'GGGGGGGG', '.GGGGGG.'], garland: ['..WWWW..', '.WW..WW.', 'WW....WW', 'WW....WW', '.WW..WW.', '..WRRW..', '...RR...', '...YY...'],
  orchid: ['.VV.VV..', '.VPVPV..', '..VYV...', '.VV.VV..', '...G....', '..GG....', '.NNNNN..', '..NNN...'], energy_drink: ['...KK...', '..RRRR..', '.NNNNNN.', '.NYRRYN.', '.NYRRYN.', '.NNNNNN.', '.NNNNNN.', '..nnnn..'], handbook: ['.BBBBBBB', 'BBWWWWBB', 'BBWRRWBB', 'BBWWWWBB', 'BBBBBBBB', 'bWWWWWWW', '.bbbbbbb'], durian: ['...N....', '.G.GG.G.', 'GGMGGGGG', 'GMGGGgGG', 'GGGgGGGG', 'gGGGGGgG', '.gGgGGg.', '..g.gg..'], dried_fish: ['T......T', 'TT.TTTTT', '.TTTKTTT', '.TTTTTT.', 'TT.TTTT.', 'T...TT..'],
  banana: ['......N.', '.....YY.', '....YYL.', '...YYL..', 'YYYYL...', '.yyy....'], ball: ['..NNN...', '.NONNN..', '.NNNNN..', '..NNN...', '...T....', '....T...', '.....T..'], seed: ['........', '..NN....', '.NTNN...', '.NNNN...', '..NN.NN.', '....NTNN', '....NNNN', '.....NN.'], basil: ['..GG.G..', '.GMGGMG.', 'GGGGGGGG', '.GMGGMG.', '..GGGG..', '...VG...', '...G....'], lime: ['...g....', '..GGGG..', '.GMMGGG.', 'GMMGGGGG', 'GGGGGGGg', '.GGGGGg.', '..gggg..'], chili: ['.....gg.', '....RR..', '...RRR..', '..RPR...', '.RPR....', 'RRR.....', 'R.......'], jasmine: ['...W....', '.W.WW.W.', '.WWYYWW.', '..WYYW..', '.WWWWWW.', '.W.GG.W.', '...G....'], marigold: ['..OYYO..', '.OYYYYO.', 'OYYOOYYO', 'YYOooOYY', 'OYYOOYYO', '.OYYYYO.', '..OGGO..'],
};
/** little picture k with its top left at (x, y) */
CR.pic = (k, x, y, s = 1) => { const A = ART[k] || ART.star, c = keep('pic' + k, () => { const w = Math.max(...A.map(r => r.length)), p = new Px(w + 2, A.length + 2); p.art(A, 1, 1, PAL); if (!['menu', 'dots', 'bang', 'zz', 'note', 'cam'].includes(k)) p.outline(); return p.canvas(); }); G.img(c, x, y, { s }); return c; };
CR.picSize = k => { const A = ART[k] || ART.star; return [Math.max(...A.map(r => r.length)) + 2, A.length + 2]; };
/** a small white cloud over somebody's head with a picture in it. (x, y) = where its tail points */
CR.emote = (k, x, y, o = {}) => { const [w, h] = CR.picSize(k), W2 = w + 6, H2 = h + 5, X = Math.round(x - W2 / 2), Y = Math.round(y - H2 - 4 + (o.still ? 0 : Math.sin(G.t * 3 + x) * 1)); G.box(X, Y, W2, H2, o.bg || '#ffffff', { lo: '#d6def0' }); for (let i = 0; i < 3; i++) { G.rect(x - 2 + i, Y + H2 - 1 + i, 5 - 2 * i, 1, K); if (i < 2) G.rect(x - 1 + i, Y + H2 - 1 + i, 3 - 2 * i, 1, i ? '#fff' : '#d6def0'); } CR.pic(k, X + 3, Y + 2); };
CR.MINI = { W, H, OX, OY };
})();
