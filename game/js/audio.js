/* All sound is synthesised, there are no audio files. Every song runs at 110 beats a minute, the middle of the CPR range (100 to 120),
   so whoever presses along with the music presses at the right speed. */
(() => {
const CR = window.CR, SPB = 60 / CR.BPM, S16 = SPB / 4;
let ctx, out, mus, wet, noise, end, tap = null, at0 = null;                 // at0: a fixed "now", used when a soundtrack is rendered to a file
const now = () => at0 === null ? ctx.currentTime : at0;
const SEMI = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
const midi = s => { const m = /^([a-g])(#|b)?(\d)$/.exec(s); return SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (+m[3] + 1) * 12; }, hz = n => 440 * Math.pow(2, ((typeof n === 'string' ? midi(n) : n) - 69) / 12);

function wire(c, level) {                                  // the mixing desk
  ctx = c; out = c.createGain(); out.gain.value = level; const k = c.createDynamicsCompressor(); k.threshold.value = -15; k.ratio.value = 4; k.attack.value = .004; k.release.value = .18; out.connect(k); k.connect(c.destination); if (at0 === null && !A.busy) end = k;
  mus = c.createGain(); mus.gain.value = .62; mus.connect(out);
  noise = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = noise.getChannelData(0); let r = 7; for (let i = 0; i < d.length; i++) { r = r * 16807 % 2147483647; d[i] = r / 1073741823.5 - 1; }
  const n = Math.floor(c.sampleRate * 1.5), ir = c.createBuffer(2, n, c.sampleRate); for (const ch of [0, 1]) { const q = ir.getChannelData(ch); let lp = 0; for (let i = 0; i < n; i++) { r = r * 16807 % 2147483647; const t = i / n; lp += (r / 1073741823.5 - 1 - lp) * (.55 - t * .4); q[i] = lp * Math.pow(1 - t, 2.6); } }
  const v = c.createConvolver(); v.buffer = ir; wet = c.createGain(); wet.gain.value = .34; wet.connect(v); v.connect(mus);
}
const wake = () => { try { const p = ctx.resume(); if (p && p.catch) p.catch(() => {}); } catch (_) {} };
/* When a phone shows something else, its sound engine may never come back, or come back saying it runs while nothing is heard. So the first finger that
   is lifted after a break gets a new engine and the song goes on from there. After any other hiccup we look a moment later whether time still moves */
let stale = false; const fresh = () => {
  stale = false; const old = ctx, C = window.AudioContext || window.webkitAudioContext; try { const c = new C({ latencyHint: 'interactive' }); wire(c, A.on ? .6 : 0); } catch (_) { ctx = old; return; }
  if (tap) { try { tap = ctx.createMediaStreamDestination(); end.connect(tap); } catch (_) { tap = null; } } clearInterval(timer); timer = null; cur = null; heard = false; ctx.onstatechange = () => { if (ctx.state === 'interrupted') stale = true; }; try { old && old.close && old.close().catch(() => {}); } catch (_) {}
}, check = () => { const c = ctx, t = c.currentTime; setTimeout(() => { if (c === ctx && !document.hidden && (c.state !== 'running' || c.currentTime <= t)) stale = true; }, 450); };
const A = CR.A = {
  on: CR.save.get('snd', true), want: null, level: 0, tape: null,
  /** lifted = a finger just left the glass, the only moment an iPhone lets sound begin */
  unlock(lifted) { if (!(window.AudioContext || window.webkitAudioContext)) return; if (!ctx || stale && lifted) fresh(); if (!ctx) return; if (ctx.state !== 'running') { wake(); if (lifted) check(); } if (A.want && !timer) A.music(A.want); },
  /** the page was away */
  away() { if (ctx) { stale = true; try { ctx.suspend(); } catch (_) {} } },
  hush(q) { if (ctx) mus.gain.setTargetAtTime(q ? .1 : .62, ctx.currentTime, .06); },
  /** for a moment only the monitor and the room are heard */
  duck(sec, to = .12) { if (ctx) { mus.gain.cancelScheduledValues(now()); mus.gain.setTargetAtTime(.62 * to, now(), .04); mus.gain.setTargetAtTime(.62, now() + sec, .25); } },
  /** what is playing, as a stream a recorder can take down */
  stream() { if (!ctx || !ctx.createMediaStreamDestination) return null; if (!tap) { tap = ctx.createMediaStreamDestination(); end.connect(tap); } return tap.stream; },
  toggle() { A.on = !A.on; if (!A.hushed) CR.save.set('snd', A.on); if (out) out.gain.setTargetAtTime(A.on ? .6 : 0, ctx.currentTime, .02); },
  /** forty phones in one classroom: silent until you ask for sound, and what you had before comes back when you leave */
  quiet() { if (A.hushed) return; A.hushed = 1; if (A.on) A.toggle(); }, loud() { if (!A.hushed) return; A.hushed = 0; if (A.on !== CR.save.get('snd', true)) { A.on = CR.save.get('snd', true); if (out) out.gain.setTargetAtTime(A.on ? .6 : 0, ctx.currentTime, .02); } },
};
/** one tone: f = Hz, d = seconds, o = {y: wave, to: glide to, v: volume, w: wait, lp: low-pass Hz, lpTo, at: attack, det: a second voice this many cents off, bus, wet: how much echo} */
const T = (f, d, o = {}) => {
  if (!ctx) return; const t = (o.t || now()) + (o.w || 0), v = ctx.createGain(), p = o.v === undefined ? .16 : o.v, a = o.at || .005; let end = v;
  if (o.lp) { const q = ctx.createBiquadFilter(); q.type = 'lowpass'; q.frequency.setValueAtTime(o.lp, t); if (o.lpTo) q.frequency.exponentialRampToValueAtTime(o.lpTo, t + d); q.Q.value = o.q || .8; q.connect(v); end = q; }
  v.gain.setValueAtTime(.0001, t); v.gain.linearRampToValueAtTime(p, t + a); if (o.hold) v.gain.setValueAtTime(p, t + d * .7); else v.gain.setTargetAtTime(p * (o.sus === undefined ? .4 : o.sus), t + a, d * .35); v.gain.setTargetAtTime(.0001, t + d * .82, d * .06 + .008);
  for (const c of o.det ? [-o.det, o.det] : [0]) { const s = ctx.createOscillator(); s.type = o.y || 'square'; s.frequency.setValueAtTime(f, t); if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || d)); if (c) s.detune.value = c; if (o.vib) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = o.vr || 5.6; lg.gain.value = o.vib; l.connect(lg); lg.connect(s.detune); l.start(t); l.stop(t + d + .2); } s.connect(end); s.start(t); s.stop(t + d + .2); }
  v.connect(o.bus || out); if (o.wet && wet) { const w = ctx.createGain(); w.gain.value = o.wet; v.connect(w); w.connect(wet); }
};
/** a puff of noise: k = filter kind, f to `to` = where it sits */
const N = (d, o = {}) => { if (!ctx) return; const t = (o.t || now()) + (o.w || 0), s = ctx.createBufferSource(), v = ctx.createGain(), q = ctx.createBiquadFilter(); s.buffer = noise; s.loop = true; q.type = o.k || 'bandpass'; q.Q.value = o.q || 1; q.frequency.setValueAtTime(o.f || 2000, t); if (o.to) q.frequency.exponentialRampToValueAtTime(o.to, t + d); const p = o.v || .2; if (o.at) { v.gain.setValueAtTime(.0001, t); v.gain.linearRampToValueAtTime(p, t + o.at); } else v.gain.setValueAtTime(p, t); if (o.hold) v.gain.setValueAtTime(p, t + d * .75); v.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(q); q.connect(v); v.connect(o.bus || out); if (o.wet && wet) { const w = ctx.createGain(); w.gain.value = o.wet; v.connect(w); w.connect(wet); } s.start(t, (o.seed || 0) * .1 % .9); s.stop(t + d + .03); };
const run = (L, gap, d, o) => L.forEach((q, i) => T(typeof q === 'string' ? hz(q) : q, d, Object.assign({}, o, { w: i * gap + ((o && o.w) || 0) })));
A.T = T; A.N = N; A.hz = hz;

/* ---------- sound effects ---------- */
const X = {
  tap: () => { T(700, .05, { v: .09, to: 940 }); N(.02, { f: 5000, v: .05 }); }, pick: () => { T(420, .07, { y: 'triangle', to: 760, v: .16 }); }, drop: () => T(520, .08, { y: 'triangle', to: 260, v: .16 }),
  doors: () => { N(.2, { f: 500, to: 180, k: 'lowpass', v: .5 }); T(80, .2, { y: 'sine', to: 44, v: .5 }); N(.12, { f: 2600, v: .1, w: .18 }); },
  slam: () => { N(.16, { f: 900, to: 160, k: 'lowpass', v: .8 }); T(96, .26, { y: 'sine', to: 38, v: .75 }); N(.3, { f: 3600, to: 900, v: .12, w: .02, wet: .5 }); },
  siren: (n = 2, v = .1) => { for (let i = 0; i < n * 2; i++) T(i % 2 ? 660 : 880, SPB * .96, { y: 'triangle', v, w: i * SPB, det: 7, hold: 1, wet: .3, lp: 2600 }); },
  yelp: (v = .1) => { for (let i = 0; i < 3; i++) T(620, SPB * .5, { y: 'triangle', to: 1250, v, w: i * SPB * .5, det: 6, hold: 1, lp: 2800, wet: .25 }); },
  beep: (v = .07, f = 988) => T(f, .08, { y: 'sine', v: v * 1.6 }), alarm: () => { for (const w of [0, .16, .32]) T(1180, .1, { v: .07, w, y: 'square', lp: 3000 }); }, flat: (d = 1.2) => T(740, d, { y: 'sine', v: .11, hold: 1 }),
  ok: (n = 0) => { const s = Math.min(n, 10); run([72 + s, 79 + s].map(hz), .055, .13, { v: .12, y: 'triangle', wet: .3 }); T(hz(84 + s), .2, { v: .05, w: .11 }); }, good: () => run(['e5', 'a5'], .06, .14, { v: .1, y: 'triangle', wet: .3 }),
  no: () => { T(190, .16, { y: 'sawtooth', to: 120, v: .16, lp: 1200 }); T(150, .2, { y: 'sawtooth', to: 90, v: .16, lp: 1000, w: .1 }); },
  slap: () => { N(.1, { f: 1900, to: 520, v: .75 }); T(260, .13, { to: 72, v: .3 }); T(980, .2, { y: 'triangle', to: 260, v: .14, w: .07 }); }, spin: () => T(1200, .5, { y: 'triangle', to: 220, v: .08, vib: 90, vr: 22 }),
  press: (q = 1) => { T(118, .14, { y: 'sine', to: 48, v: .7 }); N(.05, { f: 420, k: 'lowpass', v: .5 }); if (q > 1) T(hz(76), .06, { y: 'triangle', v: .06 }); }, pop: () => { T(280, .09, { y: 'sine', to: 900, v: .4 }); N(.04, { f: 3000, v: .2 }); }, thwack: () => { N(.07, { f: 1100, to: 300, v: .6 }); T(170, .1, { y: 'sine', to: 70, v: .5 }); },
  charge: (d = 1.3) => { T(180, d, { y: 'sawtooth', to: 1500, v: .07, lp: 2400, hold: 1 }); T(362, d, { y: 'triangle', to: 3000, v: .06, hold: 1 }); }, ready: () => { for (const w of [0, .12, .24, .36]) T(1568, .08, { v: .08, w }); },
  shock: () => { N(.34, { f: 3600, to: 240, v: .9 }); T(88, .4, { y: 'sawtooth', to: 34, v: .6, lp: 900 }); T(1700, .1, { y: 'square', to: 200, v: .16 }); N(.9, { f: 900, to: 160, k: 'lowpass', v: .2, w: .05, wet: .8 }); },
  jab: () => { N(.06, { f: 6000, v: .3 }); T(1300, .06, { to: 500, v: .14 }); }, squirt: d => N(d || .4, { f: 4200, to: 2600, v: .14, q: 2 }), draw: () => N(.05, { f: 2600 + Math.random() * 900, v: .05, q: 3 }), glass: () => run([2637, 3520], .03, .09, { y: 'sine', v: .1 }),
  hiss: (d = 1.1) => N(d, { f: 5200, to: 1500, v: .5, q: .7, k: 'highpass' }), squeeze: (q = 1) => N(.5, { f: 480, to: 1300, v: .3 * q, at: .12 }), breath: (inn = 1) => N(.9, { f: inn ? 600 : 1500, to: inn ? 1700 : 480, v: .1, at: .25 }), wheeze: () => { T(620, .5, { y: 'triangle', to: 760, v: .035, vib: 60, vr: 9 }); N(.5, { f: 1800, v: .04, q: 6 }); },
  /** what a stethoscope hears: rales everywhere, or a whistle on the way out */
  crep: () => { N(.8, { f: 600, to: 1500, v: .06, at: .25 }); for (let i = 0; i < 26; i++) N(.012, { f: 900 + (i * 577 % 1500), v: .5, w: .1 + i * .027 + (i * 7 % 5) * .004, q: 2.5 }); }, whistle: () => { N(.5, { f: 700, to: 1500, v: .06, at: .2 }); for (const [f, w, v] of [[520, .5, .07], [780, .62, .045], [610, .8, .05]]) T(f, .8, { y: 'triangle', to: f * .86, v, w, at: .12, vib: 26, vr: 7, hold: 1, wet: .15 }); },
  water: (d = .2) => N(d, { f: 1500 + Math.random() * 900, v: .12, q: .8 }), splash: () => { N(.5, { f: 2600, to: 700, v: .4 }); T(500, .16, { y: 'sine', to: 180, v: .2 }); }, rip: () => { for (let i = 0; i < 9; i++) N(.03, { f: 2200 + i * 260, v: .24, w: i * .026, q: 2 }); }, twist: () => { N(.04, { f: 900, v: .3, q: 3 }); T(220, .04, { v: .06 }); }, click: () => { T(1900, .025, { v: .12 }); N(.02, { f: 7000, v: .12 }); }, scan: () => T(340, .1, { y: 'sine', v: .04, to: 380 }),
  /** a heart through a stethoscope, with enough middle in it for a phone's speaker */
  lub: (p = .7) => { T(150, .1, { y: 'sine', to: 58, v: .85 }); N(.05, { f: 420, k: 'lowpass', v: .55 }); T(205, .07, { y: 'sine', to: 84, v: .62, w: p * .36 }); N(.035, { f: 560, k: 'lowpass', v: .4, w: p * .36 }); },
  phone: () => { for (const w of [0, .1, .2]) T(1040, .09, { y: 'triangle', v: .1, w }); for (const w of [.05, .15, .25]) T(1300, .05, { y: 'triangle', v: .1, w }); }, camera: () => { N(.03, { f: 5000, v: .5 }); N(.05, { f: 2600, v: .4, w: .08 }); }, stamp: () => { N(.09, { f: 300, v: .7, k: 'lowpass' }); T(104, .13, { y: 'sine', to: 52, v: .6 }); }, tick: () => T(1500, .02, { v: .05 }),
  coin: () => run(['b5', 'e6'], .07, .18, { v: .09, wet: .3 }), sparkle: () => run(['c6', 'e6', 'g6', 'b6', 'e7'], .045, .2, { y: 'sine', v: .09, wet: .6 }), whoosh: () => N(.28, { f: 500, to: 3200, v: .2, at: .08 }), blip: p => T(p || 520, .028, { y: 'triangle', v: .05 }), boing: () => T(170, .24, { y: 'triangle', to: 560, v: .24 }), thud: () => { T(100, .18, { y: 'sine', to: 44, v: .7 }); N(.08, { f: 260, k: 'lowpass', v: .5 }); },
  save: (n = 0) => { const L = ['c5', 'e5', 'g5', 'c6', 'e6', 'g6']; run(L, S16 * .6, .22, { y: 'triangle', v: .13, wet: .5 }); run(L.map(q => hz(q) / 2), S16 * .6, .2, { v: .035 }); for (const q of ['c5', 'g5', 'c6', 'e6']) T(hz(q), .9, { y: 'triangle', v: .07, w: S16 * 3.7, wet: .7 }); N(.7, { f: 7000, k: 'highpass', v: .07, w: S16 * 3.7, wet: .6 }); },
  fan: () => { for (const [i, c] of [['c4', 'e4', 'g4', 'c5'], ['f4', 'a4', 'c5', 'f5'], ['g4', 'b4', 'd5', 'g5']].entries()) for (const q of c) T(hz(q), i === 2 ? .3 : .16, { y: 'sawtooth', v: .05, w: i * S16 * 2, lp: 3200, wet: .4 }); for (const q of ['c4', 'g4', 'c5', 'e5', 'g5', 'c6']) T(hz(q), 1.4, { y: 'sawtooth', v: .045, w: S16 * 8, lp: 3600, det: 6, wet: .7 }); N(1.2, { f: 6000, k: 'highpass', v: .12, w: S16 * 8, wet: .6 }); T(65, .5, { y: 'sine', to: 40, v: .6, w: S16 * 8 }); },
  sad: () => run(['e4', 'eb4', 'd4', 'c#4'], .2, .26, { y: 'sawtooth', v: .07, lp: 1400 }),
  cry: (p = 1) => { for (let i = 0; i < 3; i++) { T(520 * p, .34, { y: 'sawtooth', to: 760 * p, glide: .1, v: .16, w: i * .42, lp: 2400, vib: 40, vr: 13 }); T(1500 * p, .3, { y: 'sine', to: 1900 * p, v: .03, w: i * .42 }); } },
  meow: (p = 1, l = 1) => { if (!ctx) return; const t = now(), s = ctx.createOscillator(), f = ctx.createBiquadFilter(), v = ctx.createGain(), d = .4 * l; s.type = 'sawtooth'; s.frequency.setValueAtTime(430 * p, t); s.frequency.linearRampToValueAtTime(780 * p, t + d * .22); s.frequency.linearRampToValueAtTime(690 * p, t + d * .5); s.frequency.linearRampToValueAtTime(380 * p, t + d); f.type = 'bandpass'; f.Q.value = 2.4; f.frequency.setValueAtTime(700 * p, t); f.frequency.linearRampToValueAtTime(1500 * p, t + d * .3); f.frequency.linearRampToValueAtTime(600 * p, t + d); v.gain.setValueAtTime(.0001, t); v.gain.linearRampToValueAtTime(.42, t + .05 * l); v.gain.setValueAtTime(.36, t + d * .6); v.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(f); f.connect(v); v.connect(out); s.start(t); s.stop(t + d + .05); },
  purr: () => { for (let i = 0; i < 6; i++) T(56, .05, { y: 'sawtooth', v: .15, w: i * .06, lp: 300 }); }, bark: () => { for (const w of [0, .24]) { T(300, .1, { y: 'sawtooth', to: 170, v: .3, w, lp: 1300 }); N(.08, { f: 900, v: .3, w }); } }, bell: () => { T(1568, .6, { y: 'sine', v: .16, wet: .4 }); T(2349, .4, { y: 'sine', v: .07 }); },
  /** the crowd in the waiting room is happy */
  cheer: () => { for (let i = 0; i < 7; i++) T(330 + i * 47, .5, { y: 'sawtooth', to: 420 + i * 60, v: .018, w: i * .02, lp: 1700, vib: 30 }); N(.9, { f: 1500, v: .12, at: .15, q: .6 }); for (let i = 0; i < 14; i++) N(.02, { f: 2200 + (i * 331 % 900), v: .16, w: .1 + i * .055, q: 1.5 }); },
};
A.sfx = {}; for (const k in X) A.sfx[k] = (...a) => { if (A.tape) A.tape.push([CR.G.t, k, a]); if (ctx && !A.dry) X[k](...a); };

/* ---------- songs. Chords one per bar, lead in eighths ('-' holds, '.' rests), drums in sixteenths ---------- */
const CH = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], M7: [0, 4, 7, 11], m9: [0, 3, 7, 10, 14], M9: [0, 4, 7, 11, 14], 9: [0, 4, 10, 14], s: [0, 5, 7], 6: [0, 4, 7, 9] };
const chord = s => { const m = /^([A-G][#b]?)(\w*?)(?:\/([A-G][#b]?))?$/.exec(s), r = midi(m[1].toLowerCase() + '3') % 12; return { r, q: CH[m[2]] || CH[''], b: m[3] ? midi(m[3].toLowerCase() + '3') % 12 : r }; };
const near = (pc, lo) => lo + ((pc - lo) % 12 + 12) % 12;
const SONG = {
  title: { ch: 'Fm9 Bb9 EbM9 Cm7 Fm9 Bb9 EbM7 G7', kit: ['k...h.k.s...h...', 'k..kh...s..hh.o.'], hats: 'h.hhh.hhh.hhh.ho', comp: 'x..x..x...x..x..', bass: 'R..R.R5...R.8.5.', lead: 'c5 . eb5 . g5 - f5 eb5 f5 - . d5 bb4 . c5 . d5 - . g4 bb4 . d5 . eb5 - d5 - c5 - . . c5 . eb5 . g5 - bb5 g5 f5 - . d5 f5 . g5 . g5 - - f5 eb5 - d5 . b4 - - . d5 - . .', voice: 'flute' },
  siren: { ch: 'Am F C G Am F Dm E', kit: ['k..kk.k.k..kk.k.', 'k..kk.k.k..kk.kk'], snare: '....s.......s..s', hats: 'h.h.h.h.h.h.h.hh', comp: 'x..x..x.x..x..x.', bass: 'RR8RR8RR5R8RR8R5', arp: 1, lead: 'e5 - e5 d5 e5 - a5 - g5 - f5 e5 f5 - c5 - e5 - e5 f5 g5 - c6 - b5 - a5 g5 d5 - . . e5 - e5 d5 e5 - a5 - c6 - b5 a5 g5 - a5 - f5 - e5 d5 a5 - f5 - g#5 - - - b5 - . .', voice: 'lead' },
  boss: { ch: 'Dm Bb Gm A Dm Bb C A', kit: ['k.k.k.k.k.k.k.kk', 'k.k.k.k.k.kkk.kk'], snare: '....s..s....s.ss', hats: 'hhhhhhhhhhhhhhhh', comp: 'x.x..x.xx.x..x.x', bass: 'RRR8RRR8RR8RR8R5', arp: 1, lead: 'd5 - f5 - a5 - g5 f5 bb5 - a5 - f5 - d5 - g5 - bb5 - d6 - c6 bb5 a5 - - - c#6 - - . d6 - a5 - f5 - a5 - bb5 - a5 g5 f5 - g5 - e5 - g5 - c6 - bb5 a5 a5 - c#6 - e6 - - .', voice: 'lead' },
  calm: { ch: 'CM9 Am7 FM9 Gs', kit: ['................'], comp: 'x.......x.......', bass: 'R.......5.......', pad: 1, lead: 'e5 - - - g5 - - - c6 - - - b5 - g5 - a5 - - - g5 - e5 - d5 - - - - - . .', voice: 'bell' },
  dawn: { ch: 'C G/B Am F C G/B F Gs', kit: ['k.....k.s.....k.', 'k.....k.s...k.s.'], hats: '..h...h...h...h.', comp: 'x..x..x...x...x.', bass: 'R.....R.5.....8.', pad: 1, lead: 'e5 . g5 . c6 - b5 g5 d5 . g5 . b5 - a5 g5 c5 . e5 . a5 - g5 e5 f5 - e5 - d5 - c5 . e5 . g5 . c6 - d6 c6 b5 - g5 . d5 . g5 . a5 - g5 f5 e5 - d5 . c5 - - - . . . .', voice: 'bell' },
  story: { ch: 'C Am7 Dm7 G7 Em7 Am7 Dm7 G7', kit: ['k.......t.......', 'k.....k.t...t...'], hats: '..h...h...h...h.', comp: '..x...x...x...x.', bass: 'R.....5.R.....5.', lead: 'g4 . c5 . e5 . . . d5 . c5 . a4 . . . f4 . a4 . d5 . c5 . b4 . g4 . . . . . g4 . b4 . e5 . . . g5 . e5 . c5 . . . d5 . f5 . e5 . d5 . b4 . c5 . . . . .', voice: 'pluck' },
  /* the hospital by day and by night: the same 110, but the drums walk at half speed */
  home: { ch: 'FM9 Em7 Dm9 CM9 FM9 Em7 Am9 Gs', kit: ['k.....k...t.....', 'k..k......t...h.'], hats: 'h...h...h.h.h...', comp: 'x.....x...x.....', bass: 'R.......5...8...', soft: 1, lead: 'a4 . c5 . e5 - . . d5 . b4 . g4 - . . f4 . a4 . c5 . e5 - d5 - . . g4 - . . a4 . c5 . g5 - e5 . d5 - . . b4 . d5 . c5 - - . a4 . g4 . g4 - - . . . . .', voice: 'keys' },
  night: { ch: 'Am9 FM9 CM9 Gs Am9 FM9 Dm9 Em7', kit: ['k...............', 'k.........t.....'], hats: '....h.......h...', comp: 'x.......x.......', bass: 'R.......5.......', pad: 1, soft: 1, lead: 'e5 - - - . . c5 - a4 - - - . . . . g4 - - . b4 - . . d5 - - - - - . . e5 - - - . . g5 - e5 - - - c5 - . . f4 - a4 - c5 - . . b4 - - - - - . .', voice: 'bell' },
  /* หมอลำ: a phin that never sits down over a droning khaen */
  molam: { ch: 'Am Am G Am Am C G Am', kit: ['k.s.k.s.k.s.k.ss', 'k.s.k.s.k.sskss.'], hats: 'hhhhhhhhhhhhhhhh', comp: 'x.x.x.x.x.x.x.x.', bass: 'R.8.R.5.R.8.5.5.', drone: 1, lead: 'a5 g5 e5 d5 e5 g5 a5 . a5 c6 a5 g5 e5 d5 e5 . d5 e5 g5 e5 d5 c5 b4 d5 a4 c5 d5 e5 a5 - . . e5 g5 a5 g5 e5 d5 c5 d5 e5 e5 g5 a5 c6 a5 g5 e5 d5 e5 g5 a5 g5 e5 d5 b4 c5 d5 c5 b4 a4 - . .', voice: 'phin' },
};
for (const k in SONG) { const s = SONG[k]; s.C = s.ch.split(' ').map(chord); s.L = s.lead.split(' '); }
const VOICE = {
  flute: (f, d, t, v) => T(f, d, { t, y: 'triangle', v: .15 * v, det: 4, at: .02, sus: .8, vib: 9, bus: mus, wet: .5 }), lead: (f, d, t, v) => { T(f, d, { t, y: 'square', v: .055 * v, det: 7, lp: 4200, sus: .75, vib: 8, bus: mus, wet: .3 }); T(f / 2, d, { t, y: 'triangle', v: .07 * v, bus: mus }); },
  bell: (f, d, t, v) => { T(f, d * 1.3, { t, y: 'sine', v: .15 * v, sus: .25, bus: mus, wet: .8 }); T(f * 2.01, .18, { t, y: 'sine', v: .04 * v, bus: mus, wet: .6 }); }, pluck: (f, d, t, v) => T(f, .2, { t, y: 'triangle', v: .19 * v, sus: .08, bus: mus, wet: .45 }),
  keys: (f, d, t, v) => { T(f, d * 1.2, { t, y: 'triangle', v: .13 * v, sus: .3, lp: 2200, bus: mus, wet: .6 }); T(f * 2, .3, { t, y: 'sine', v: .035 * v, sus: .1, bus: mus, wet: .5 }); }, phin: (f, d, t, v) => { T(f, .16, { t, y: 'square', v: .07 * v, lp: 3400, lpTo: 900, sus: .2, bus: mus, wet: .2 }); T(f * 1.004, .2, { t, y: 'triangle', v: .13 * v, sus: .12, vib: 14, vr: 9, bus: mus, wet: .2 }); },
};
/** one sixteenth of a song. lv = how much of the band plays, 0 to 3 */
const DR = { k: t => { T(148, .15, { t, y: 'sine', to: 44, v: .62, glide: .09, bus: mus }); N(.012, { t, f: 3000, v: .16, bus: mus }); }, s: t => { N(.13, { t, f: 1900, v: .3, bus: mus, wet: .18 }); T(196, .09, { t, y: 'triangle', to: 130, v: .24, bus: mus }); }, h: t => N(.026, { t, f: 8600, k: 'highpass', v: .085, bus: mus }), o: t => N(.13, { t, f: 7800, k: 'highpass', v: .08, bus: mus }), t: t => { N(.03, { t, f: 2400, v: .16, bus: mus, q: 3 }); } };
A.bit = (name, i, t, lv = 2, only) => {
  const s = SONG[name], bar = Math.floor(i / 16), q = i % 16, c = s.C[bar % s.C.length], K = s.kit[bar % s.kit.length], on = p => !only || only.includes(p);
  if (on('kit') && (lv > 0 || q % 8 === 0)) { const d = K[q]; if (d !== '.' && DR[d]) DR[d](t); } if (on('snare') && s.snare && lv > 1 && s.snare[q] === 's') DR.s(t); if (on('hats') && s.hats && lv > 0 && s.hats[q] !== '.') DR[s.hats[q]](t);
  if (on('bass')) { const b = s.bass[q]; if (b !== '.') { const r = near(c.b, 33), n = b === 'R' ? r : b === '5' ? r + (c.q[2] === 7 ? 7 : 7) : r + 12; T(hz(n), S16 * (s.pad || s.soft ? 5 : 1.7), { t, y: s.soft ? 'triangle' : 'sawtooth', v: s.soft ? .14 : .17, lp: 700, lpTo: 260, bus: mus, sus: .6 }); T(hz(n), S16 * (s.soft ? 4 : 1.6), { t, y: 'sine', v: s.soft ? .15 : .2, bus: mus }); } }
  if (on('comp') && lv > 0 && s.comp[q] === 'x') { const r = near(c.r, 55); for (const n of c.q.slice(0, 4)) T(hz(near((c.r + n) % 12, 57)), S16 * (s.pad ? 6 : 1.6), { t, y: s.arp ? 'square' : 'triangle', v: s.arp ? .022 : .06, lp: s.arp ? 1900 : 2600, bus: mus, sus: .3, wet: .35 }); }
  if (on('pad') && s.pad && q === 0) for (const n of c.q) T(hz(near((c.r + n) % 12, 60)), SPB * 4, { t, y: 'sawtooth', v: .02, lp: 900, at: .4, det: 9, hold: 1, bus: mus, wet: .6 });
  if (on('pad') && s.drone && q % 8 === 0) for (const n of [57, 64, 69]) T(hz(n), SPB * 1.9, { t, y: 'sawtooth', v: .018, lp: 1500, at: .04, det: 5, hold: 1, bus: mus, wet: .25 });
  if (on('arp') && s.arp && lv > 1) { const n = c.q[[0, 1, 2, 1][q % 4] % c.q.length], o = q % 8 > 3 ? 12 : 0; T(hz(near((c.r + n) % 12, 69) + o), S16 * .8, { t, y: 'square', v: .026, lp: 5200, bus: mus, wet: .25 }); }
  if (on('lead') && lv > 2 && q % 2 === 0) { const L = s.L, j = (bar * 8 + q / 2) % L.length, n = L[j]; if (n !== '.' && n !== '-') { let l = 1; while (L[(j + l) % L.length] === '-') l++; VOICE[s.voice](hz(n), S16 * 2 * l * .94, t, 1); } }
};
/* the band leader: always a little ahead of the clock, new songs come in on the next beat, a new level on the next bar */
let timer = null, cur = null, idx = 0, next = 0, t00 = 0, lv = 0;
A.music = (name, level) => {
  A.want = name; if (level !== undefined) A.level = level; if (A.tape) A.tape.push([CR.G.t, '♪', [name, A.level]]); if (!ctx || A.dry) return; if (cur === name && timer) return; const t = ctx.currentTime + .05;
  const was = t00; if (!timer) { t00 = t; idx = 0; next = t; } else { idx = Math.ceil(idx / 4) * 4; next = t00 + idx * S16; idx -= idx % 16; t00 = next - idx * S16; } if (heard) whole += Math.round((t00 - was) / SPB); cur = name; lv = A.level; clearInterval(timer); timer = null; if (!name) return;
  timer = setInterval(() => { if (document.hidden || ctx.state !== 'running') return; if (next < ctx.currentTime - .3) { const miss = Math.ceil((ctx.currentTime - next) / S16); idx += miss; next += miss * S16; } while (next < ctx.currentTime + .18) { if (idx % 16 === 0) lv = A.level; if (cur) A.bit(cur, idx, next, lv); next += S16; idx++; } }, 40);
};
A.intensity = n => { if (A.level !== n) { A.level = n; if (A.tape) A.tape.push([CR.G.t, '♪', [A.want, n]]); } };
/** where the music is right now, in beats: what the player hears, not what has been sent to the speaker.
    The count never jumps: a new song, headphones going in, or sound that stops and starts again only shift it by whole beats */
let lat = 0, whole = 0, heard = false, count = 0;
A.beat = () => {
  const on = !!(timer && ctx && ctx.state === 'running'); if (on) { const l = Math.min(.5, ctx.outputLatency || ctx.baseLatency || 0) - lat; lat += heard ? Math.max(-.003, Math.min(.003, l)) : l; }
  const raw = on ? (ctx.currentTime - lat - t00) / SPB : CR.G.t / SPB; if (on !== heard) { whole = on ? Math.round(count - raw) : count - raw; heard = on; } return count = raw + whole;
};
document.addEventListener('visibilitychange', () => { if (document.hidden) A.away(); else if (ctx) { wake(); check(); } }); addEventListener('pageshow', e => { if (e.persisted) A.away(); });
/** render sounds to a file: fn(play) gets play(seconds, soundName, ...args) and A.bit. Used by the trailer and the listening test */
A.offline = async (secs, fn, rate = 44100) => { const live = [ctx, out, mus, wet, noise]; const c = new OfflineAudioContext(2, Math.ceil(secs * rate), rate); A.busy = true; wire(c, .8); A.busy = false; const D = c.createGain(); fn((t, k, ...a) => { at0 = t; X[k](...a); at0 = null; }, A.bit, { mus, out, ctx: c }); [ctx, out, mus, wet, noise] = live; return c.startRendering(); };
A.SPB = SPB; A.S16 = S16; A.songs = SONG;
})();
