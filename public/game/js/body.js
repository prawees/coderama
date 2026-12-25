/* People. One jointed paper doll that can be anybody: a look (skin, hair, clothes, age) plus a state (face, colour, pose).
   Parts are drawn once at the size asked for and then moved, so a patient can breathe, shake, bounce under a compression and wave goodbye.
   All measures are in body units; k = game pixels per unit. The doll hangs from its neck: (0,0) is the base of the neck, y goes down. */
(() => {
const { K, Px, mix, sil } = CR;
const SKIN = [['#ffdcc0', '#eeb693', '#fff0e0'], ['#f8c79c', '#e09f70', '#ffe2c4'], ['#e3a474', '#c07d4f', '#f6c79c'], ['#b87a4e', '#935a35', '#d59b6d'], ['#8a5737', '#693d25', '#a97450']];
const TINT = { blue: ['#7487d8', .52], pale: ['#f2f0ea', .5], red: ['#f0584e', .42], green: ['#a9c98a', .42], grey: ['#9aa0ab', .5], yellow: ['#f2cf4a', .4] };
const HAIR = { black: '#33293f', brown: '#6b4129', dark: '#4a3340', grey: '#a9a6b8', white: '#e6e4ef', blond: '#e8b44e', red: '#c4553a', pink: '#f08fb8' };
const skinOf = (l, t, q) => { let s = SKIN[l.skin === undefined ? 1 : l.skin]; if (t && TINT[t] && q) { const [c, m] = TINT[t]; s = s.map(v => mix(v, c, m * q)); } return s; };
const hairOf = l => { const b = HAIR[l.hc] || l.hc || HAIR.black; return [b, mix(b, '#0e0a1c', .38), mix(b, '#ffffff', .26)]; };
const tone = c => [c, mix(c, '#1a1030', .26), mix(c, '#ffffff', .34)];

/* ---------- drawing helpers in body units ---------- */
class U {                                                  // a Px that takes units, with its own origin
  constructor(k, w, h, ox, oy) { this.k = k; this.p = new Px(Math.ceil(w * k), Math.ceil(h * k)); this.ox = ox; this.oy = oy; }
  X(x) { return (x + this.ox) * this.k - .5; } Y(y) { return (y + this.oy) * this.k - .5; }
  blob(x, y, rx, ry, c, n) { this.p.blob(this.X(x), this.Y(y), rx * this.k, ry * this.k, c, n); return this; }
  poly(a, c) { this.p.poly(a.map(q => [this.X(q[0]), this.Y(q[1])]), c); return this; }
  line(a, b, c, d, col, t = 1) { this.p.line(this.X(a), this.Y(b), this.X(c), this.Y(d), col, Math.max(1, Math.round(t * this.k))); return this; }
  dot(x, y, w, h, c) { this.p.rect(Math.round(this.X(x) + .5), Math.round(this.Y(y) + .5), Math.max(1, Math.round(w * this.k)), Math.max(1, Math.round(h * this.k)), c); return this; }
  each(f) { const k = this.k; this.p.each((x, y, v) => f((x + .5) / k - this.ox, (y + .5) / k - this.oy, v)); return this; }
  shade(b, d, l, t) { this.p.shade(b, d, l, Math.max(1, Math.round((t || 1.4) * this.k))); return this; }
  put(u) { this.p.put(u.p); return this; }
  same() { return new U(this.k, this.p.w / this.k, this.p.h / this.k, this.ox, this.oy); }
  done() { const c = this.p.canvas(); return { c, s: sil(c, K), ox: Math.round(this.ox * this.k), oy: Math.round(this.oy * this.k) }; }
}
const store = new Map(), keep = (key, fn) => { let v = store.get(key); if (!v) { v = fn(); store.set(key, v); if (store.size > 420) store.delete(store.keys().next().value); } return v; };

/* ---------- head: 62 x 62 units, (0,0) = middle of the face ---------- */
const LINE = {                                             // where the hair ends on the forehead, by style
  short: x => Math.abs(x) > 17 ? 3 : -8.5 + (x + 5) * (x < -5 ? -.22 : .14),
  messy: x => Math.abs(x) > 17 ? 3 : -7.5 + Math.abs(((x + 40) % 8) - 4) * .95 - 1.5,
  bowl: x => Math.abs(x) > 16.5 ? 7 : -4.2,
  recede: x => Math.abs(x) > 17.5 ? 3 : -14 + Math.abs(x) * .14,
  buzz: x => Math.abs(x) > 18 ? 1 : -10,
  part: x => Math.abs(x) > 16.5 ? 8 : -9 + Math.abs(x + 6) * .42,
  bob: x => Math.abs(x) > 15.5 ? 15 : -5 + Math.abs(x) * .06,
  back: x => Math.abs(x) > 17.5 ? 1 : -11 + x * x * .018,
  spiky: x => Math.abs(x) > 17 ? 2 : -8 + (((x + 40) % 7) < 3.5 ? 1.8 : -.6),
};
LINE.long = LINE.part; LINE.perm = x => Math.abs(x) > 16 ? 6 : -7; LINE.bun = LINE.pony = LINE.back; LINE.curly = LINE.messy; LINE.twin = LINE.bob;
function hairBack(u, l, H) {
  const h = l.hair, [a, b, c] = H, q = u.same();
  if (h === 'long') q.blob(0, 9, 23.6, 27, a, 2.7); if (h === 'bob' || h === 'twin') q.blob(0, 3, 23.6, 20.5, a, 2.8);
  if (h === 'perm') for (let i = 0; i < 15; i++) { const t = Math.PI * (.93 + i / 14 * 1.14); q.blob(Math.cos(t) * 20, Math.sin(t) * 18 + 1, 6.6, 6.4, a); }
  if (h === 'curly') for (let i = 0; i < 11; i++) { const t = Math.PI * (1 + i / 10); q.blob(Math.cos(t) * 18.5, Math.sin(t) * 16 - 2, 5.6, 5.4, a); }
  if (h === 'bun') q.blob(0, -21, 8, 6.6, a); if (h === 'pony') q.blob(20, -9, 6, 5, a).blob(24, -1, 5, 10, a); if (h === 'twin') for (const s of [-1, 1]) q.blob(s * 25, 5, 5.4, 9.5, a);
  if (h === 'spiky') for (const x of [-15, -8, -1, 6, 13]) q.poly([[x - 5, -12], [x + (x > 0 ? 3 : -2), -24 + Math.abs(x) * .22], [x + 5, -12]], a);
  q.shade(a, b, c, 1.6); u.put(q);
}
/** hair that hangs behind the shoulders is a part of its own, drawn before the body */
const LOOSE = ['long', 'bob', 'twin', 'pony'];
const mane = (l, k) => keep(['M', k, l.hair, l.hc].join('|'), () => { const u = new U(k, 66, 72, 33, 32); hairBack(u, l, hairOf(l)); return u.done(); });
function hairFront(u, l, H) {
  const h = l.hair; if (!h || h === 'bald') return; const [a, b, c] = H, f = LINE[h] || LINE.short, q = u.same(); q.blob(0, -1, 22, 19.4, a, 2.35); if (h !== 'buzz' && h !== 'recede') q.blob(0, -7, 21.6, 14.6, a, 2.3);
  q.each((x, y, v) => v && y > f(x) ? '' : undefined); q.shade(a, b, null, 1.2);
  if (h === 'buzz' || h === 'recede') q.each((x, y, v) => v && h === 'recede' && Math.abs(x) < 14 && y < -11 ? '' : undefined);
  else q.each((x, y, v) => { if (!v) return; const d = Math.hypot((x + 1) / 21, (y + 1) / 18); return d > .73 && d < .84 && y < -6 && (x > -15 && x < -4 || x > -2 && x < 1.4) ? c : undefined; });
  u.put(q);
}
let pupil = 2; const FACE = {
  exam(u, x, s, C) { u.blob(x, 2.8, 4.6, 5, K).blob(x, 2.8, 3.9, 4.3, '#fff').blob(x, 3, 2.7, 3, '#8a5a38').blob(x, 3, pupil, pupil * 1.08, '#17101f').dot(x - 1.6, .9, 1.4, 1.5, '#fff'); },
  /* eyes: how each one looks. s = -1 for the patient's right eye (left on screen) */
  open(u, x, s, C) { u.blob(x, 3, 2.7, 3.8, C).dot(x - 1.7, .4, 1.6, 2, '#fff').dot(x + .5, 4.4, 1, 1, '#8a7f9c'); },
  wide(u, x, s, C) { u.blob(x, 2.6, 4.5, 5, K).blob(x, 2.6, 3.8, 4.3, '#fff').blob(x, 2.8, 1.5, 1.8, C); },
  shut(u, x, s, C) { for (let i = -3.4; i <= 3.4; i += .4) u.dot(x + i, 3.4 + (1 - (i / 3.4) ** 2) * 1.8, .7, .9, C); },
  happy(u, x, s, C) { for (let i = -3.6; i <= 3.6; i += .4) u.dot(x + i, 4.4 - (1 - (i / 3.6) ** 2) * 2.8, .7, 1, C); },
  pain(u, x, s, C) { u.line(x + s * 3.2, .6, x - s * 2.4, 3.2, C, .9).line(x - s * 2.4, 3.2, x + s * 3.2, 5.8, C, .9); },
  x(u, x, s, C) { u.line(x - 2.8, .6, x + 2.8, 6, C, .9).line(x + 2.8, .6, x - 2.8, 6, C, .9); },
  half(u, x, s, C) { u.blob(x, 3.6, 2.7, 3.2, C).dot(x - 1.4, 3, 1.2, 1.4, '#fff'); u.each((X, Y, v) => Math.abs(X - x) < 4.4 && Y > -2 && Y < 2.4 && (v === C || v === '#fff') ? C : undefined).dot(x - 3.8, 1.6, 7.6, .9, C); },
  roll(u, x, s, C) { u.blob(x, 3, 4.1, 4.5, K).blob(x, 3, 3.4, 3.8, '#fff').blob(x, -.1, 1.7, 1.2, C); },
  dizzy(u, x, s, C) { for (let t = 0; t < 9; t += .22) u.dot(x + Math.cos(t * s) * (t * .42) - .3, 3 + Math.sin(t * s) * (t * .42) - .3, .7, .7, C); },
  side(u, x, s, C) { u.blob(x, 3, 4, 4.3, K).blob(x, 3, 3.3, 3.6, '#fff').blob(x + 1.5, 3.2, 1.7, 2.1, C); },
  star(u, x, s, C) { u.poly([[x, -1.6], [x + 1.3, 1.7], [x + 4.6, 2], [x + 2.1, 4.1], [x + 3, 7.4], [x, 5.5], [x - 3, 7.4], [x - 2.1, 4.1], [x - 4.6, 2], [x - 1.3, 1.7]], '#ffcf4a'); },
};
const MOUTH = {
  flat(u, C) { u.dot(-3, 12, 6, .9, C); }, smile(u, C) { for (let i = -4; i <= 4; i += .4) u.dot(i, 11 + (1 - (i / 4) ** 2) * 2.2, .7, .9, C); },
  frown(u, C) { for (let i = -3.8; i <= 3.8; i += .4) u.dot(i, 13.4 - (1 - (i / 3.8) ** 2) * 2, .7, .9, C); },
  laugh(u) { u.poly([[-6, 9.6], [6, 9.6], [4.4, 14.4], [0, 16], [-4.4, 14.4]], '#7d2438').poly([[-4.6, 9.8], [4.6, 9.8], [4.2, 11.2], [-4.2, 11.2]], '#fff').blob(0, 14.6, 2.6, 1.3, '#f0788c'); },
  gasp(u) { u.blob(0, 13, 3.3, 3.9, '#7d2438').blob(0, 14.8, 2.1, 1.6, '#d9607a'); }, o(u) { u.blob(0, 12.6, 2.1, 2.3, '#7d2438'); },
  grit(u, C) { u.dot(-5.4, 10.4, 10.8, 4.6, C).dot(-4.6, 11.2, 9.2, 3, '#fff'); for (const x of [-2.7, 0, 2.7]) u.dot(x - .3, 11.2, .7, 3, '#c3bfd0'); u.dot(-4.6, 12.4, 9.2, .6, '#c3bfd0'); },
  wavy(u, C) { for (let i = -5; i <= 5; i += .4) u.dot(i, 12.4 + Math.sin(i * 1.5) * 1.1, .7, .9, C); },
  tongue(u, C) { u.dot(-3.6, 11.4, 7.2, .9, C).blob(1.6, 13.6, 2.1, 2.5, '#f0788c').dot(1.3, 12.6, .7, 1.8, '#cc5670'); },
  droop(u, C) { u.line(-4.4, 10.8, .6, 11.6, C, .9).line(.6, 11.6, 5, 15, C, .9); }, sleep(u, C) { u.blob(0, 12.6, 1.6, 1.3, '#7d2438'); },
  baby(u) { u.poly([[-6.4, 9.4], [6.4, 9.4], [5.2, 14.8], [0, 17], [-5.2, 14.8]], '#7d2438').blob(0, 14.6, 3, 1.6, '#f0788c'); },
};
const BROW = { calm: [0, 0], up: [-1.6, 0], worry: [-.6, -2.2], angry: [.8, 2], sad: [0, -1.6] };
const head = (l, f, k) => keep(['H', k, JSON.stringify(l), JSON.stringify(f)].join('|'), () => headU(l, f, k).done());
function headU(l, f, k) {
    const S = skinOf(l, f.tint, f.q === undefined ? 1 : f.q), H = hairOf(l), u = new U(k, 66, 68, 33, 36), C = '#2b2036';
    if (f.pupil) pupil = f.pupil; if (!f.only && !LOOSE.includes(l.hair)) hairBack(u, l, H);
    const s = u.same(); for (const m of [-1, 1]) s.blob(m * 20.8, 4, 3.8, 4.4, S[0]); s.blob(0, 0, 20.8, 18, S[0], 2.35).blob(0, 5.4, 19.2, 13.4, S[0], 2.4); s.shade(S[0], S[1], S[2], 1.7); for (const m of [-1, 1]) s.blob(m * 21, 4.4, 1.6, 2.1, S[1]); if (!f.only) u.put(s);
    if (l.hair === 'bald' || l.hair === 'recede') u.blob(-7, -12, 4, 2, S[2]);
    /* the face */
    if (f.rash) for (const [x, y, r] of [[-15, 8, 2], [-11, 12, 1.6], [13, 7, 2.2], [16, 11, 1.4], [-3, -6, 1.8], [6, -4, 1.5], [10, 13, 1.5], [-17, 1, 1.4]]) u.blob(x, y, r, r * .8, '#e8596a').blob(x, y, r * .5, r * .4, '#ff9a96');
    if (!f.tint || f.tint === 'red' || f.blush) for (const m of [-1, 1]) u.blob(m * 13.6, 9, 3.6, 2, mix(S[0], '#f4708a', f.tint === 'red' ? .7 : .42));
    if (f.soot) for (const [x, y, a, b] of [[-10, 9, 5, 2.4], [9, -5, 4.6, 2.2], [13, 10, 3.6, 2.6], [-2, 15, 4, 1.8]]) u.blob(x, y, a, b, mix(S[0], '#2a2430', .62));
    u.dot(-1.2, 7, 2.6, .9, S[1]);
    if (l.age === 'old') { u.line(-15, 7, -12, 8.6, S[1], .7).line(15, 7, 12, 8.6, S[1], .7).line(-6, 8.6, -7.6, 12.4, S[1], .7).line(6, 8.6, 7.6, 12.4, S[1], .7); if (l.hair === 'bald' || l.hair === 'recede') u.line(-6, -8, 6, -8, S[1], .7); }
    const ex = l.age === 'baby' ? 8.6 : 9.2, eye = FACE[f.eyes || 'open'] || FACE.open; eye(u, -ex, -1, C); (FACE[f.eyeR || f.eyes || 'open'] || FACE.open)(u, ex, 1, C);
    if (l.sex === 'F' && !['pain', 'x', 'dizzy', 'wide', 'roll', 'star'].includes(f.eyes || 'open')) for (const m of [-1, 1]) u.dot(m * (ex + 2.9) - .4, f.eyes === 'happy' ? 2.8 : .6, 1.2, .8, C);
    const [by, bt] = BROW[f.brow || 'calm'] || BROW.calm, B = l.hair === 'bald' ? '#8d8796' : mix(H[1], C, .3); if (l.age !== 'baby') for (const m of [-1, 1]) u.line(m * (ex - 3.6), -4.6 + by + bt * .5, m * (ex + 3.4), -4.6 + by - bt * .5, B, .95);
    (MOUTH[f.mouth || 'flat'] || MOUTH.flat)(u, C);
    if (f.lips) u.each((x, y, v) => y > 9.4 && y < 16.5 && Math.abs(x) < 6 && v === C ? f.lips : undefined);
    if (f.foam) for (const [x, y, r] of [[-3, 14, 2.2], [1, 15, 2.6], [4.4, 13.6, 1.8], [-5.6, 15.6, 1.5], [2, 17.4, 1.8]]) u.blob(x, y, r, r, '#fff').blob(x + .5, y + .5, r * .5, r * .5, '#d9e8f7');
    if (f.blood) { u.poly([[-1.8, 7.4], [1.4, 7.4], [2.4, 16], [-2.6, 16]], '#d3324a').blob(-1.4, 16.6, 1.6, 1.6, '#d3324a'); }
    if (l.beard) { const q = u.same(); q.blob(0, 7, 18.4, 12.6, H[0], 2.4).each((x, y, v) => v && (y < 8 + Math.abs(x) * -.12 + 1 || (Math.abs(x) < 7 && y < 15.4 && y > 9)) ? '' : undefined); q.each((x, y, v) => v && ((x * 1.7 + y * 2.3 + 90) % 2.4) < 1 ? '' : undefined); u.put(q); }
    if (l.mus) u.poly([[0, 8.6], [6.6, 10], [7.6, 12.4], [0, 10.9], [-7.6, 12.4], [-6.6, 10]], H[0]);
    if (!f.only) hairFront(u, l, H);
    if (l.glasses) { const G = typeof l.glasses === 'string' ? l.glasses : '#3a3350'; for (const m of [-1, 1]) for (let t = 0; t < 6.3; t += .1) u.dot(m * ex + Math.cos(t) * 6 - .4, 3 + Math.sin(t) * 5.6 - .4, .8, .8, G); u.dot(-ex + 6, 2.2, ex * 2 - 12, .9, G); }
    if (l.shades) { for (const m of [-1, 1]) u.blob(m * ex, 3, 6.4, 5.2, '#1f1b30', 3).dot(m * ex - 4, .2, 2.4, 1.2, '#7f86c9'); u.dot(-4, 1.2, 8, 1.2, '#1f1b30'); }
    if (!f.only) hat(u, l, H, S); return u;
}
/* ---------- what people wear on their heads ---------- */
function hat(u, l) {
  const h = l.hat, on = fn => { const q = u.same(); fn(q); u.put(q.edge ? q : q); }; if (!h) return;
  if (h === 'nurse') on(q => { q.poly([[-12, -13], [-13.5, -25], [13.5, -25], [12, -13]], '#ffd3e2').shade('#ffd3e2', '#eb9dba', '#fff', 1.6).dot(-1.4, -23, 2.8, 8, '#e0455a').dot(-4, -20.4, 8, 2.8, '#e0455a'); q.p.outline(); });
  if (h === 'band') on(q => { const c = l.hatc || '#ff5f6d'; q.blob(0, -1, 22.3, 19.6, c, 2.35).each((x, y, v) => v && (y > -7.5 || y < -13) ? '' : undefined).shade(c, mix(c, '#1a1030', .3), null, 1); });
  if (h === 'cap') on(q => { const c = l.hatc || '#4a8fd6', d = tone(c); q.blob(0, -8, 21.6, 15.6, c, 2.3).each((x, y, v) => v && y > -8 ? '' : undefined).shade(c, d[1], d[2], 1.6).blob(0, -8.6, 20, 3.4, d[1], 2.4); q.p.outline(); });
  if (h === 'scrub') on(q => { const c = l.hatc || '#3fae9a', d = tone(c); q.blob(0, -5, 22, 18, c, 2.4).each((x, y, v) => v && y > -7 ? '' : undefined).shade(c, d[1], d[2], 1.6).dot(-21, -9, 42, 2.4, d[1]); });
  if (h === 'helmet') on(q => { const c = l.hatc || '#e4536a', d = tone(c); q.blob(0, -5, 24, 20.5, c, 2.4).each((x, y, v) => v && y > (Math.abs(x) > 17 ? 5 : -7) ? '' : undefined).shade(c, d[1], d[2], 1.8).dot(-2, -25, 4, 18, '#fff'); q.p.outline(); });
  if (h === 'straw') on(q => { q.poly([[-14, -10], [-9, -24], [9, -24], [14, -10]], '#f0cf7e').blob(0, -9.5, 29, 4.6, '#f0cf7e').shade('#f0cf7e', '#cf9f45', '#fff0bd', 1.6).dot(-13, -14, 26, 2.6, '#c4504f'); q.p.outline(); });
  if (h === 'party') on(q => { q.poly([[-9, -14], [1, -32], [9, -14]], '#ff8fb5').shade('#ff8fb5', '#d9608c', '#ffd0e0', 1.4).blob(1, -32, 2.8, 2.8, '#ffd24a'); q.dot(-4, -20, 2, 2, '#fff').dot(2, -18, 2, 2, '#7fd0ff').dot(0, -25, 2, 2, '#fff'); q.p.outline(); });
  if (h === 'swim') on(q => { const c = l.hatc || '#2f8fd8', d = tone(c); q.blob(0, -3, 22, 18.6, c, 2.3).each((x, y, v) => v && y > -6 + Math.abs(x) * -.05 ? '' : undefined).shade(c, d[1], d[2], 2); });
  if (h === 'crown') on(q => { q.poly([[-12, -14], [-14, -26], [-7, -20], [0, -28], [7, -20], [14, -26], [12, -14]], '#ffd24a').shade('#ffd24a', '#d99a1f', '#fff3b0', 1.2).blob(0, -18, 1.8, 1.8, '#e8495b'); q.p.outline(); });
  if (h === 'bandage') on(q => { q.blob(0, -1, 22.4, 19.8, '#fbfcff', 2.35).each((x, y, v) => v && (y > -5 || y < -14) ? '' : undefined).shade('#fbfcff', '#c8d2e6', null, 1); q.blob(9, -9, 3.4, 2.6, '#e8495b'); });
  if (h === 'towel') on(q => { q.blob(0, -9, 19, 8.6, '#fff').shade('#fff', '#c9d6ec', null, 1.4).dot(-14, -10, 28, 1.4, '#7fb7e8').dot(-15, -7, 30, 1.4, '#7fb7e8'); q.p.outline(); });
}

/* ---------- torso: hangs from the neck ---------- */
const shape = (l, g = 0) => { const f = (l.fat || 0) * 8, kid = l.age === 'kid' ? -2 : 0, w = l.sex === 'F' ? -1 : 0; return [[-5.5, -3], [5.5, -3], [7, 1], [17 + kid + g, 4], [19 + kid + g, 9], [16.5 + kid + w + f * .5 + g, 20], [15.5 + kid + w * 2 + f + g, 31], [17.5 + kid + f + g, 41], [16 + kid + f * .7 + g, 46], [-16 - kid - f * .7 - g, 46], [-17.5 - kid - f - g, 41], [-15.5 - kid - w * 2 - f - g, 31], [-16.5 - kid - w - f * .5 - g, 20], [-19 - kid - g, 9], [-17 - kid - g, 4], [-7, 1]]; };
function torso(l, st, k) {
  const id = ['T', k, l.skin, l.sex, l.age, l.fat, JSON.stringify(l.top), JSON.stringify(l.low), st.tint, st.q, st.open, st.rash, st.soot].join('|');
  return keep(id, () => {
    const S = skinOf(l, st.tint, st.q === undefined ? 1 : st.q), u = new U(k, 66, 62, 33, 8), T = l.top || { k: 'tee', c: '#7fb7e8' }, C = tone(T.c || '#7fb7e8'), P = tone((l.low || {}).c || '#4b5a8f'), F = shape(l);
    const s = u.same(); s.poly(F, S[0]); s.shade(S[0], S[1], S[2], 1.6);
    if (st.open || T.k === 'none') { /* a bare chest: collarbones, the breastbone line, a belly button */
      s.line(-13, 5.4, -4, 7, S[1], .8).line(13, 5.4, 4, 7, S[1], .8); if (l.sex !== 'F') { s.blob(-8.4, 15.6, 1.2, 1, S[1]).blob(8.4, 15.6, 1.2, 1, S[1]).line(-12, 19, -4, 20, S[1], .8).line(12, 19, 4, 20, S[1], .8); } s.dot(-.6, 33, 1.4, 2, S[1]); for (const y of [24, 27.6]) for (const m of [-1, 1]) s.line(m * 13.6, y, m * 8, y + 1.4, S[1], .6);
      if (l.sex === 'F') { const q = u.same(); q.poly(F, '#4b5a8f').each((x, y, v) => v && (y < 9 && Math.abs(Math.abs(x) - 10) > 1.8 || y > 21 || (y < 13 && Math.abs(x) < 8 - (y - 9) * .3 && y > 8.6)) ? '' : undefined).shade('#4b5a8f', '#333f6b', '#7887c4', 1.2); s.put(q); }
    }
    if (st.rash) for (const [x, y, r] of [[-10, 9, 2.4], [6, 12, 2.8], [-4, 19, 2.2], [11, 22, 2.4], [-12, 27, 2.2], [3, 28, 2.6], [-2, 7, 1.6]]) s.each((X, Y, v) => v && ((X - x) / r) ** 2 + ((Y - y) / (r * .8)) ** 2 <= 1 ? '#e8596a' : undefined);
    u.put(s);
    if (T.k !== 'none') { const q = u.same(); q.poly(shape(l, .6), C[0]); neck(q, T, C); pat(q, T, C); q.shade(C[0], C[1], C[2], 1.7); if (T.k === 'coat' || T.k === 'nurse' || T.k === 'scrubs' || T.k === 'polo') wear(q, T, C);
      if (st.open) q.each((x, y, v) => v && Math.abs(x) < 13.6 - Math.max(0, y - 30) * .5 && y < 44 ? '' : undefined); u.put(q); }
    const w = u.same(); w.poly(shape(l, .8), P[0]).each((x, y, v) => v && y < 37 ? '' : undefined).shade(P[0], P[1], null, 1.4); if ((l.low || {}).belt) w.dot(-19, 37, 38, 2.4, l.low.belt).dot(-2, 36.8, 4, 2.8, '#ffd24a'); if (T.k !== 'dress' && T.k !== 'nurse' && T.k !== 'gown' && T.k !== 'swim') u.put(w);
    if (st.soot) for (const [x, y, a, b] of [[-8, 10, 6, 3], [7, 22, 7, 3.4], [-6, 32, 5, 2.4]]) u.each((X, Y, v) => v && ((X - x) / a) ** 2 + ((Y - y) / b) ** 2 <= 1 ? mix(v, '#2a2430', .6) : undefined);
    return u.done();
  });
}
const neck = (q, T, C) => { const d = { tank: [8.4, 9, 11.5], swim: [9, 10, 11.5], tee: [6.4, 3.4, 99], jersey: [6.4, 5.4, 99], polo: [5.6, 5, 99], gown: [7, 5, 99], dress: [7.4, 6, 99], scrubs: [6, 8, 99], coat: [5, 26, 99], nurse: [5.6, 4, 99], school: [5.4, 5, 99], indigo: [5.4, 5, 99], jacket: [5, 6, 99], floral: [6.6, 5, 99] }[T.k] || [6, 4, 99]; q.each((x, y, v) => v && (y < d[1] && Math.abs(x) < d[0] * (1 - Math.max(0, y) / d[1]) + (y < 0 ? 9 : 0) || (y < 12 && Math.abs(x) > d[2] + (y > 6 ? (y - 6) * .7 : 0))) ? '' : undefined); };
const pat = (q, T, C) => {
  const c2 = T.c2 || '#ffffff', on = f => q.each((x, y, v) => v === C[0] ? f(x, y) : undefined);
  if (T.p === 'stripe') on((x, y) => ((y + 40) % 7) < 2.6 ? c2 : undefined); if (T.p === 'pin') on(x => ((x + 60) % 6) < 1 ? c2 : undefined); if (T.p === 'check') on((x, y) => (((x + 60) % 9) < 1.6) !== (((y + 40) % 9) < 1.6) ? c2 : undefined);
  if (T.p === 'flower') for (const [x, y] of [[-11, 11], [-2, 9], [9, 13], [-7, 20], [4, 22], [13, 25], [-12, 30], [-1, 32], [8, 33]]) { for (const [a, b] of [[-1.6, 0], [1.6, 0], [0, -1.6], [0, 1.6]]) q.each((X, Y, v) => v && (X - x - a) ** 2 + (Y - y - b) ** 2 < 1.5 ? c2 : undefined); q.each((X, Y, v) => v && (X - x) ** 2 + (Y - y) ** 2 < .9 ? '#ffd24a' : undefined); }
  if (T.p === 'bib') q.dot(-9, 13, 18, 13, '#fff').dot(-9, 13, 18, 2.6, T.c2 || '#e4536a').dot(-6.4, 18, 2.4, 5.6, K).dot(-1.4, 18, 2.4, 5.6, K).dot(3.6, 18, 2.4, 5.6, K); if (T.p === 'num') q.dot(-5, 11, 3, 11, c2).dot(1.4, 11, 5.4, 2.4, c2).dot(4.4, 11, 2.4, 11, c2); if (T.p === 'half') on(x => x > 0 ? c2 : undefined);
  if (T.p === 'heart') q.blob(-2.6, 15, 3.2, 3, c2).blob(2.6, 15, 3.2, 3, c2).poly([[-5.6, 16], [5.6, 16], [0, 22]], c2); if (T.p === 'fish') q.blob(-1, 16, 5.4, 3, c2).poly([[4, 16], [8, 13], [8, 19]], c2); if (T.p === 'badge') q.dot(5, 11, 6, 7, '#fff').dot(6, 12.4, 4, 2.6, c2);
};
const wear = (q, T, C) => {
  if (T.k === 'coat') { const i = tone(T.c2 || '#4a8fd6'); q.each((x, y, v) => !v && y > -2 && y < 46 && Math.abs(x) < 6 && y > Math.abs(x) * 1.2 - 2 ? undefined : v && Math.abs(x) < 4.6 + Math.max(0, 8 - y) * .3 ? i[0] : undefined); for (const m of [-1, 1]) q.line(m * 5.4, 3, m * 4.6, 46, C[1], .8).line(m * 5.4, 3, m * 9, 12, C[1], .8); q.dot(-14.6, 28, 7, .9, C[1]).dot(8, 28, 7, .9, C[1]); if (T.pen) q.dot(9.6, 14, 1.2, 4, '#e8495b'); }
  if (T.k === 'nurse') { q.dot(-.5, 4, 1, 40, C[1]).dot(8, 14, 5, 1.6, '#e0455a').dot(9.7, 12.2, 1.6, 5, '#e0455a').dot(-18, 36, 36, 2.4, C[1]); } if (T.k === 'scrubs') { q.dot(5.4, 13, 7, 6.4, C[1]).dot(5.4, 13, 7, .9, C[2]); } if (T.k === 'polo') q.dot(-.6, 5, 1.2, 9, C[1]);
};

/* ---------- limbs: they hang straight down from their joint, in two pieces each ---------- */
const SLEEVE = { tee: 11, polo: 11, floral: 12, jersey: 12, scrubs: 12, nurse: 9, school: 12, gown: 14, dress: 8, tank: 0, swim: 0, none: 0, coat: 60, indigo: 28, jacket: 60 };
function arm(l, st, k, piece) {
  const T = l.top || { k: 'tee', c: '#7fb7e8' }, id = ['A', piece, k, l.skin, l.fat, l.age, T.k, T.c, st.tint, st.q, st.rash, st.soot, l.glove].join('|');
  return keep(id, () => {
    const S = skinOf(l, st.tint, st.q === undefined ? 1 : st.q), C = tone(T.c || '#7fb7e8'), w = 5 + (l.fat || 0) * 1.2 + (l.buff ? 1.4 : 0) - (l.age === 'kid' ? .6 : 0), sl = SLEEVE[T.k] === undefined ? 11 : SLEEVE[T.k], u = new U(k, 26, 34, 13, 7);
    if (!piece) { u.blob(0, 0, w, w, S[0]).poly([[-w, 0], [w, 0], [w - .8, 18], [-w + .8, 18]], S[0]).blob(0, 18, w - .8, w - .8, S[0]); u.shade(S[0], S[1], null, 1.2); if (sl) u.each((x, y, v) => v && y < sl ? (x > w - 2 ? C[1] : x < -w + 1.6 ? C[2] : C[0]) : undefined); if (sl && sl < 40) u.each((x, y, v) => v && y < sl && y > sl - 1.6 ? C[1] : undefined); }
    else { const g = l.glove; u.blob(0, 0, w - .8, w - .8, S[0]).poly([[-w + .8, 0], [w - .8, 0], [w - 1.6, 14], [-w + 1.6, 14]], S[0]); if (sl > 18) u.each((x, y, v) => v && y < sl - 18 ? C[0] : undefined); u.shade(S[0], S[1], null, 1.2).shade(C[0], C[1], null, 1.2);
      const h = u.same(), c = g || S[0]; const dk = g ? mix(g, '#1a1030', .28) : S[1]; h.blob(0, 16.4, 4.9, 4.4, c, 2.3).blob(-4.9, 17, 1.7, 3, c); for (const x of [-3.3, -1.1, 1.1, 3.3]) h.blob(x, 20.6 - Math.abs(x + .6) * .3, 1.35, 2.7, c); h.shade(c, dk, g ? mix(g, '#fff', .4) : S[2], 1.1); for (const x of [-2.5, -.3, 1.9]) h.dot(x, 19, .7, 3, dk); u.put(h); if (st.rash) u.blob(0, 6, 1.8, 1.5, '#e8596a').blob(1.6, 11, 1.4, 1.2, '#e8596a'); }
    if (st.soot) u.each((x, y, v) => v && ((x * 3 + y * 5 + 200) % 13) < 4 ? mix(v, '#2a2430', .5) : undefined); return u.done();
  });
}
const LEGL = { shorts: 15, pants: 60, skirt: 18, jeans: 60, sarong: 30, swim: 8, none: 6 };
function leg(l, st, k, piece) {
  const P = l.low || { k: 'pants', c: '#4b5a8f' }, id = ['L', piece, k, l.skin, l.fat, l.age, P.k, P.c, l.shoe, st.tint, st.q, st.soot].join('|');
  return keep(id, () => {
    const S = skinOf(l, st.tint, st.q === undefined ? 1 : st.q), C = tone(P.c || '#4b5a8f'), w = 6.8 + (l.fat || 0) * 1.6 + (l.buff ? 1 : 0) - (l.age === 'kid' ? .8 : 0), n = LEGL[P.k] === undefined ? 60 : LEGL[P.k], u = new U(k, 32, 42, 16, 8);
    if (!piece) { u.blob(0, 0, w, w, S[0]).poly([[-w, 0], [w, 0], [w - 1, 21], [-w + 1, 21]], S[0]).blob(0, 21, w - 1, w - 1, S[0]).shade(S[0], S[1], null, 1.3).each((x, y, v) => v && y < n ? (x > w - 2.4 ? C[1] : C[0]) : undefined); if (n < 40) u.each((x, y, v) => v && y < n && y > n - 1.6 ? C[1] : undefined); }
    else { u.blob(0, 0, w - 1, w - 1, S[0]).poly([[-w + 1, 0], [w - 1, 0], [w - 2, 18], [-w + 2, 18]], S[0]).shade(S[0], S[1], null, 1.3).each((x, y, v) => v && y < n - 21 ? (x > w - 3.2 ? C[1] : C[0]) : undefined); const f = u.same(), h = l.shoe, c = h && h !== 'bare' && h !== 'flip' ? h : S[0]; f.blob(0, 21.4, 6, 5, c, 2.3).shade(c, h && h !== 'bare' && h !== 'flip' ? mix(h, '#1a1030', .3) : S[1], h && h[0] === '#' ? mix(h, '#fff', .4) : S[2], 1.2); if (h && h[0] === '#') f.dot(-5, 24.4, 10, 1.6, '#fff'); if (h === 'flip') f.dot(-5.6, 25, 11.2, 1.6, '#3a3350').line(0, 20, -4, 24, '#e4536a', 1.1).line(0, 20, 4, 24, '#e4536a', 1.1); if (!h || h === 'bare') for (const x of [-3.4, -1.2, 1, 3.2]) f.dot(x, 24.6, .7, 1.4, S[1]); u.put(f); }
    if (st.soot) u.each((x, y, v) => v && ((x * 3 + y * 5 + 200) % 13) < 4 ? mix(v, '#2a2430', .5) : undefined); return u.done();
  });
}

/* ---------- putting the doll together ----------
   pose: hx, hy, hr = head offset and tilt; b = breath 0..1; aL/aR = [shoulder angle, elbow angle] in radians, 0 hangs down, positive swings outward;
   lL/lR = [hip, knee]; up = 1 puts the arms in front of the head; sq = how far the chest is pressed in */
const OUT = [[-1, 0], [1, 0], [0, -1], [0, 1]];
const at = (g, p, x, y, r, sx = 1, sy = 1) => { g.save(); g.translate(Math.round(x), Math.round(y)); if (r) g.rotate(r); if (sx !== 1 || sy !== 1) g.scale(sx, sy); g.drawImage(p, 0, 0); g.restore(); };
/** pieces: [part, x, y, turn, sx, sy]. One dark line runs round the whole group, never through its joints */
function group(g, L) {
  const one = (p, c, x, y, r, sx, sy, dx, dy) => { g.save(); g.translate(Math.round(x) + dx, Math.round(y) + dy); if (r) g.rotate(r); if ((sx || 1) !== 1 || (sy || 1) !== 1) g.scale(sx || 1, sy || 1); g.drawImage(c, -p.ox, -p.oy); g.restore(); };
  for (const [dx, dy] of OUT) for (const [p, x, y, r, sx, sy] of L) one(p, p.s, x, y, r, sx, sy, dx, dy); for (const [p, x, y, r, sx, sy] of L) one(p, p.c, x, y, r, sx, sy, 0, 0);
}
const hang = (x, y, a, n) => [x - Math.sin(a) * n, y + Math.cos(a) * n];
/** draw somebody. (x,y) = base of the neck in game pixels. Returns where things are, so tools know where to land */
CR.SKIN = SKIN;
CR.doll = (g, l, st, pose, x, y, k) => {
  k = Math.round(k * 20) / 20; const P = pose || {}, S = st || {}, kid = l.age === 'kid', L = [], b = (P.b || 0) * .9 * k, n = v => v * k, sq = (P.sq || 0) * k;
  g.imageSmoothingEnabled = false; const A = { k, x, y }, limb = (side, ang, root, len, part) => { const s = side, a = -(ang ? ang[0] : .16) * s, e = a - (ang ? ang[1] : .1) * s, [X, Y] = root, [ex, ey] = hang(X, Y, a, n(len)); return { L: [[part(0), X, Y, a, s < 0 ? 1 : -1, part.sy || 1], [part(1), ex, ey, e, s < 0 ? 1 : -1, part.sy || 1], ...[]], elbow: [ex, ey], tip: hang(ex, ey, e, n(len * .98)) }; };
  const lu = P.lu || 0, hip = y + n(kid ? 38 : 41), lg = (kid ? .86 : 1) * (1 - lu * .42), pl = Object.assign(i => leg(l, S, k, i), { sy: 1 - lu * .42 }), LL = limb(-1, P.lL || [.06, 0], [x - n(8.6), hip], 21 * lg, pl), LR = limb(1, P.lR || [.06, 0], [x + n(8.6), hip], 21 * lg, pl); if (LOOSE.includes(l.hair)) group(g, [[mane(l, k), x + n(P.hx || 0), y - n(kid ? 15 : 16) + n(P.hy || 0) - (P.b || 0) * .45 * k + sq * .35, P.hr || 0]]); if (!P.noLegs) { group(g, LL.L); group(g, LR.L); }
  const pa = i => arm(l, S, k, i), sh = (kid ? 14.6 : 16.6), sy = y + n(8) - b * .6 + sq * .5, AL = limb(-1, P.aL, [x - n(sh) - b * .4, sy], 18, pa), AR = limb(1, P.aR, [x + n(sh) + b * .4, sy], 18, pa), T = torso(l, S, k), H = head(l, S.face || {}, k), hx = x + n(P.hx || 0), hy = y - n(kid ? 15 : 16) + n(P.hy || 0) - b * .5 + sq * .35;
  const arms = () => { if (P.armL !== 0) group(g, AL.L); if (P.armR !== 0) group(g, AR.L); }; if (P.under) arms();
  group(g, [[T, x, y + sq * .3, P.tr || 0, 1 + (P.b || 0) * .012 + (P.sq || 0) * .012, 1 - (P.sq || 0) * .012]]); if (P.mid) P.mid(g, A); if (!P.up && !P.under) arms(); group(g, [[H, hx, hy, P.hr || 0]]); if (P.face) P.face(g, hx, hy, k); if (P.up && !P.under) arms();
  return Object.assign(A, { head: [hx, hy], mouth: [hx, hy + n(12)], nose: [hx, hy + n(7)], chest: [x, y + n(16)], belly: [x, y + n(32)], handL: AL.tip, handR: AR.tip, elbowL: AL.elbow, elbowR: AR.elbow, thighL: [x - n(9.5), hip + n(13)], thighR: [x + n(9.5), hip + n(13)], shinL: LL.elbow, shinR: LR.elbow, footL: LL.tip, footR: LR.tip, hip });
};
/** just a face, for dialogue boxes and the group photo. Returns a canvas with its middle at (ox, oy) */
CR.face = (l, f, k) => { const h = head(l, f || {}, k); return h; };
/** head and shoulders in a frame of w x h game pixels */
CR.bust = (g, l, st, x, y, w, h, k, bg) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); if (bg) { g.fillStyle = bg; g.fillRect(x, y, w, h); } CR.doll(g, l, st || {}, { aL: [.1, 0], aR: [.1, 0], noLegs: 1 }, x + w / 2, y + h - 5 * k, k); g.restore(); };
CR.SKIN = SKIN; CR.HAIRC = HAIR; CR.tone = tone;
/** what the small people of the hospital are made from */
CR.anat = { U, headU, skinOf, hairOf, tone, hat, hairBack, LINE };
})();
