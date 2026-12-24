/* A thumb that plays the game by itself, for tests and for the trailer. The page runs with CR.manual = true and is stepped by hand.
   Every act has a small script: function*(c, o, a, t) that yields once per frame. */
(() => {
const G = CR.G, sc = () => G.scene, st = () => G.scene.state; const B = window.BOT = { finger: null, F: 1 / 30, wrong: 0, log: [] };
const down = (x, y) => { G.ptr.down = true; G.ptr.x = x; G.ptr.y = y; B.finger = [x, y, 1]; sc().down && sc().down(x, y); }, move = (x, y) => { G.ptr.x = x; G.ptr.y = y; B.finger = [x, y, 1]; sc().move && sc().move(x, y); }, up = (x, y, vx = 0, vy = 0) => { G.ptr.down = false; B.finger = [x, y, 0]; sc().up && sc().up(x, y, vx, vy); };
const wait = function* (s) { let t = s; while (t > 0) { t -= B.F; yield; } };
const tap = function* (x, y) { down(x, y); yield; yield; up(x, y); };
const drag = function* (x0, y0, x1, y1, s = .3, hold = 0) { down(x0, y0); yield; const n = Math.max(3, Math.round(s / B.F)); for (let i = 1; i <= n; i++) { const e = i / n, q = e * e * (3 - 2 * e); move(x0 + (x1 - x0) * q, y0 + (y1 - y0) * q); yield; } if (hold) yield* wait(hold); up(x1, y1, (x1 - x0) / s * .4, (y1 - y0) / s * .4); };
const beat = function* () { const b = Math.floor(G.beat); while (Math.floor(G.beat) === b) yield; };
const btn = id => { const b = G.btnAt(id); if (b) { B.finger = [b.x + b.w / 2, b.y + b.h / 2, 1]; b.cb(); return true; } return false; };
const T = {
  *cpr(c, o, a) { while (!a.done && a.f < 1) { yield* beat(); down(c.L.cx, c.L.bot + 56); yield; yield; up(c.L.cx, c.L.bot + 56); } },
  *shock(c, o, a) { const L = c.L, y0 = L.bot + L.th * .62, k = L.k, A = c.A; yield* wait(.25); yield* drag(L.W * .3, y0, A.chest[0] - 9.5 * k, A.chest[1] - 7 * k + 14, .32); yield* wait(.12); yield* drag(L.W * .7, y0, A.chest[0] + 13 * k, A.chest[1] + 10 * k + 14, .32); while (a.st !== 'clear') yield; if (!o.nocat) { yield* wait(.7); yield* drag(A.belly[0] - 10, A.belly[1], A.belly[0] + 60, A.belly[1] - 6, .16); } while (a.st !== 'ready') yield; yield* wait(.35); btn('shock'); },
  *thrust(c, o, a) { yield* wait(.3); while (a.n < 5) { yield* tap(c.L.cx, c.L.bot + 46); yield* wait(.17); } yield* wait(.5); while (a.n < 10) { if (o.baby) yield* tap(c.L.cx, c.L.bot + 46); else yield* drag(c.L.cx, c.L.bot + 60, c.L.cx, c.L.bot + 8, .1); yield* wait(.16); } },
  *roll(c, o, a) { yield* wait(.4); yield* drag(c.L.cx - 36, c.L.neck + 44, c.L.cx + 50, c.L.neck + 40, .4); },
  *wash(c, o, a) { const S = o.spots || [['handR', 0, -6], ['handR', -3, -16], ['elbowR', 0, 4]], k = c.L.k; let p = [c.L.cx, c.L.bot - 10]; down(...p); for (const q of S) { const w = c.A[q[0]], d = [w[0] + q[1] * k, w[1] + q[2] * k - 16]; for (let i = 0; i < 8; i++) { p = [p[0] + (d[0] - p[0]) * .3, p[1] + (d[1] - p[1]) * .3]; move(...p); yield; } const n = Math.round((o.sec || 1) / B.F) + 3; for (let i = 0; i < n; i++) { move(d[0] + Math.sin(i * .5) * 4, d[1] + Math.cos(i * .4) * 2); yield; } } while (!a.done) yield; up(...p); },
  *press(c, o, a) { yield* wait(.4); const at = () => { const p = c.A[o.at || 'thighR'], k = c.L.k; return [p[0] + (o.dx || 0) * k, p[1] + (o.dy || 0) * k]; }; down(...at()); while (!a.done) { move(...at()); yield; } up(...at()); },
  *bag(c, o, a) { while (!a.done) { yield* wait(.55); down(c.L.cx, c.L.bot + 40); while (a.v < .8) yield; up(c.L.cx, c.L.bot + 40); yield; if (a.n >= (o.n || 2)) break; } },
  *breaker(c, o, a) { yield* wait(.6); yield* drag(c.L.cx, c.L.bot + 30, c.L.cx, c.L.bot + 82, .16); },
  *cool(c, o, a) { yield* wait(.3); down(c.L.cx, c.L.bot + 40); while (a.T > 38.7) yield; up(c.L.cx, c.L.bot + 40); },
  *wrap(c, o, a) { yield* wait(.3); const y = c.L.bot + 46; down(c.L.cx, y); let i = 0; while (!a.done) { i++; move(c.L.cx + Math.sin(i * .55) * 44, y); yield; } up(c.L.cx, y); },
  *lift(c) { yield* wait(.6); yield* drag(c.A.footL[0], c.A.footL[1] - 6, c.A.footL[0], c.A.footL[1] - 60, .22); },
  *grab(c, o, a) { yield* wait(.5); const L = c.L, X = L.W / 2, Y = L.top + (L.bot - L.top) * .5, R = Math.min(L.W * .42, 84), b = () => [X + R * .36 + Math.sin(G.t * 2.1) * 4, Y + R * .12 + Math.cos(G.t * 1.6) * 5 + 20]; let p = [X - 30, L.bot + 30]; down(...p); for (let i = 0; i < 26; i++) { const d = b(); p = [p[0] + (d[0] - p[0]) * .22, p[1] + (d[1] - p[1]) * .22]; move(...p); yield; } move(...b()); up(...b()); },
  *twist(c, o, a) { yield* wait(.3); const L = c.L, k = L.k, y0 = L.bot + L.th * .62, p = c.A.thighR, w = c.A.shinR, S = [p[0] + (w[0] - p[0]) * .1, p[1] - 4 * k]; yield* drag(L.cx, y0, S[0], S[1] + 14, .4); yield* wait(.2); let r = 0; down(S[0] + 22, S[1]); while (a.v < 1) { r += .42; move(S[0] + Math.cos(r) * 22, S[1] + Math.sin(r) * 22); yield; } up(...S); },
  *dial(c, o, a) { for (const d of '1669') { yield* wait(.24); btn('d' + d); yield; } },
  *use() {}, *calm(c, o, a) { const cy = 4.4; let on = false; while (!a.done) { const inn = (a.t % cy) < cy / 2; if (inn !== on) { on = inn; on ? down(c.L.cx, c.L.bot + 50) : up(c.L.cx, c.L.bot + 50); } yield; } if (on) up(c.L.cx, c.L.bot + 50); },
  *rub(c, o, a) { yield* wait(.3); const p = c.A[o.at || 'belly'], k = c.L.k, q = [p[0] + (o.dx || 0) * k, p[1] + (o.dy || 0) * k]; let r = 0; down(q[0] + 14 * k, q[1]); while (!a.done) { r += .4; move(q[0] + Math.cos(r) * 15 * k, q[1] + Math.sin(r) * 10 * k); yield; } up(...q); },
  *jab(c, o, a) { yield* wait(.25); const L = c.L, k = L.k, y0 = L.bot + L.th * .62, p = c.A[o.at || 'thighR'], q = [p[0] + (o.dx === undefined ? 3.4 : o.dx) * k + 9, p[1] + (o.dy || 0) * k - 9 + 14]; yield* drag(L.cx, y0, q[0], q[1], .4); yield* wait(.2); down(q[0], q[1] - 30); while (!a.done) yield; up(q[0], q[1] - 30); },
  *draw(c, o, a) { yield* wait(.35); const L = c.L, H = Math.min(150, (L.bot - L.top) * .62), y0 = L.top + (L.bot - L.top) * .27, max = o.max || 1, v = o.to / max, x = L.cx + 6; if (B.fumble && v < .7) { yield* drag(x, y0 + 40, x, y0 + 40 + H * Math.min(.95, v + .3), .5); yield* wait(.6); yield* drag(x, y0 + 40 + H * .4, x, y0 + 40 + H * .4 - H * (Math.min(.95, v + .3) - v), .4); } else yield* drag(x, y0 + 40, x, y0 + 40 + H * v, .6); },
  *dtx(c, o, a) { yield* wait(.5); yield* tap(...c.A[o.at || 'handR']); }, *push(c, o, a) { yield* wait(.3); while (a.v < 1) { const x = c.L.W - 34; down(x, c.L.neck - 20); let y = c.L.neck - 20; for (let i = 0; i < 46 && a.v < 1; i++) { y += 78 * B.F; move(x, y); yield; } up(x, y); yield; } },
  *mask(c, o, a) { yield* wait(.25); const L = c.L, y0 = L.bot + L.th * .62, m = c.A.mouth; down(L.cx, y0); let p = [L.cx, y0]; for (let i = 0; i < 14; i++) { p = [p[0] + (m[0] - p[0]) * .3, p[1] + (m[1] + 12 - p[1]) * .3]; move(...p); yield; } while (!a.done) { const q = c.A.mouth; move(q[0], q[1] + 4); yield; } up(...p); },
  *valsalva(c, o, a) { yield* wait(.4); let on = false; while (a.v < 1) { const w = a.p < 40; if (w !== on) { on = w; on ? down(c.L.cx, c.L.bot + 50) : up(c.L.cx, c.L.bot + 50); } yield; } if (on) up(c.L.cx, c.L.bot + 50); yield* wait(.7); yield* drag(c.L.cx, c.L.bot + 60, c.L.cx, c.L.bot - 10, .2); },
  *flick(c, o, a) { yield* wait(.5); yield* drag(c.L.cx - 30, c.L.bot + 60, c.L.cx - 30, c.L.bot + 10, .12); yield* wait(.12); yield* drag(c.L.cx + 30, c.L.bot + 60, c.L.cx + 30, c.L.bot + 10, .12); },
  *leads(c, o, a) { for (const n of o.up || ['II', 'III', 'aVF']) { yield* wait(.5); btn('ld' + n); } }, *wake(c, o, a) { yield* wait(.3); for (let i = 0; i < 40 && !a.done; i++) { yield* tap(c.L.cx + (i % 2 ? 6 : -6), c.L.bot + 40); yield* wait(.09); } },
  *needle(c, o, a) { yield* wait(.25); const L = c.L, k = L.k, y0 = L.bot + L.th * .62, s = o.side === 'R' ? -1 : 1, [x, y] = c.A.chest, p = o.spot ? [x + o.spot[0] * k, y + o.spot[1] * k] : [x + s * 15.5 * k, y + 3.4 * k]; yield* drag(L.cx, y0, p[0] + 13, p[1] - 13 + 16, .6, .2); },
  *give(c) { yield* wait(.5); yield* tap(c.L.cx, c.L.bot + 50); }, *pace(c, o, a) { yield* wait(.5); let y = c.L.bot + 70; down(44, y); while (a.v < (o.thr || 62) + 4) { y -= 2.4; move(44, y); yield; } up(44, y); }, *pump(c, o, a) { yield* wait(.3); for (let i = 0; i < 60 && !a.done; i++) { yield* tap(40, c.L.neck - 6); yield* wait(.07); } },
  *drain(c, o, a) { yield* wait(.5); down(c.L.W - 26, c.L.bot - 36); while (!a.done) yield; up(c.L.W - 26, c.L.bot - 36); }, *double(c, o, a) { for (let i = 0; i < 9 && !a.done; i++) { yield* wait(.5); yield* tap(c.L.cx, c.L.bot + 50); } },
  *catch(c, o, a) { yield* wait(.3); const P = () => [c.L.cx + Math.sin(G.t * .9) * 10 * (1 - a.v), c.L.neck + (18 + a.v * 40) * c.L.k]; down(...P()); while (a.v < 1) { move(...P()); yield; } up(...P()); },
  *binder(c, o, a) { yield* wait(.3); const L = c.L, y0 = L.bot + L.th * .62, y = c.A.hip + 3 * L.k; yield* drag(L.cx, y0, L.cx, y + 14, .45); yield* wait(.2); let i = 0; down(L.cx, y); while (a.v < 1) { i++; move(L.cx + Math.sin(i * .5) * 26, y); yield; } up(L.cx, y); },
  *scan(c, o, a) { yield* wait(.3); const p = c.A[o.at || 'belly'], k = c.L.k, q = [p[0] + (o.dx === undefined ? -13 : o.dx) * k, p[1] + (o.dy === undefined ? -6 : o.dy) * k + 6]; let r = [p[0] + 34 * k, p[1] + 16 * k]; down(...r); for (let i = 0; i < 40; i++) { r = [r[0] + (q[0] - r[0]) * .09, r[1] + (q[1] - r[1]) * .09]; move(...r); yield; } while (!a.done) { move(...q); yield; } up(...q); },
  *sort(c, o, a) { const Q = CR.MCI, D = { r: [-90, 0], y: [90, 0], g: [0, 90] }; for (let i = 0; i < Q.length; i++) { yield* wait(.62); const y = c.L.top + 90, d = D[Q[i].k]; yield* drag(c.L.cx, y, c.L.cx + d[0], y + d[1], .16); yield* wait(.3); } },
};
B.T = T; B.tap = tap; B.drag = drag; B.wait = wait; B.btn = btn;
/** one frame of thinking. Returns the phase */
let gen = null, key = '', idle = 0, did = new Set();
B.reset = () => { gen = null; key = ''; did = new Set(); };
B.think = () => {
  if (G.name !== 'run') return G.name; const s = st(), k = s.i + s.ph + (s.c ? s.c.k : ''); if (k !== key) { key = k; gen = null; idle = 0; }
  idle += B.F; if (gen) { if (gen.next().done) gen = 0; return s.ph; } if (gen === 0) { return s.ph; }
  if (s.ph === 'pick' && idle > (B.pause || .55)) { const L = s.L; let j = s.cards.findIndex(q => q.ok); if (B.wrong > 0 && !did.has(s.c.C.id)) { did.add(s.c.C.id); B.wrong--; j = s.cards.findIndex(q => !q.ok); } const q = s.slot(j); gen = drag(q[0], q[1], L.cx, L.neck + 24, .28); }
  if (s.ph === 'act' && idle > .1) { const S = s.c.C.steps[s.c.k], a = S.act || ['use', {}]; gen = T[a[0]](s.c, a[1] || {}, s.act); }
  if (s.ph === 'win' && idle > (B.look || 1.9)) { gen = tap(s.L.cx, s.L.bot + 60); }
  return s.ph;
};
})();
