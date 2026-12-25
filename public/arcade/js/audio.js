/* A tiny chiptune synth: sound effects, a meow, and four short loops. No audio files. */
(() => {
let ctx, out, mus, timer = null, cur = null;
const N = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
const hz = s => { const m = /^([a-g])(#?)(\d)$/.exec(s); return m ? 440 * Math.pow(2, (N[m[1]] + (m[2] ? 1 : 0) + (m[3] - 4) * 12 - 9) / 12) : 0; };
let noiseBuf;
/* iPhones also have a state of their own, 'interrupted', after a call */
const wake = () => { try { const p = ctx.resume(); if (p && p.catch) p.catch(() => {}); } catch (_) {} };
const A = WM.A = {
  on: WM.save ? WM.save.get('snd', true) : true, want: null,
  unlock() { if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; try { ctx = new C(); } catch (_) { return; } out = ctx.createGain(); out.gain.value = A.on ? .55 : 0; const k = ctx.createDynamicsCompressor(); out.connect(k); k.connect(ctx.destination); mus = ctx.createGain(); mus.gain.value = .5; mus.connect(out); noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } if (ctx.state !== 'running') wake(); if (A.want && !timer) A.music(A.want); },
  /** the tune steps back while a run waits */
  hush(q) { if (ctx) mus.gain.setTargetAtTime(q ? .1 : .5, ctx.currentTime, .06); },
  toggle() { A.on = !A.on; WM.save.set('snd', A.on); if (out) out.gain.setTargetAtTime(A.on ? .55 : 0, ctx.currentTime, .02); },
  tone(f, d, o = {}) { if (!ctx) return; const t = (o.at || ctx.currentTime) + (o.w || 0), s = ctx.createOscillator(), v = ctx.createGain(), p = o.v === undefined ? .16 : o.v; s.type = o.y || 'square'; s.frequency.setValueAtTime(f, t); if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + d); v.gain.setValueAtTime(.0001, t); v.gain.linearRampToValueAtTime(p, t + .006); v.gain.setValueAtTime(p, t + d * .5); v.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(v); v.connect(o.bus || out); s.start(t); s.stop(t + d + .02); },
  hiss(d, o = {}) { if (!ctx) return; const t = (o.at || ctx.currentTime) + (o.w || 0), s = ctx.createBufferSource(), v = ctx.createGain(), f = ctx.createBiquadFilter(); s.buffer = noiseBuf; s.loop = true; f.type = o.k || 'bandpass'; f.Q.value = o.q || 1; f.frequency.setValueAtTime(o.f || 2000, t); if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + d); v.gain.setValueAtTime(o.v || .2, t); v.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(f); f.connect(v); v.connect(o.bus || out); s.start(t, Math.random() * .5); s.stop(t + d + .02); },
};
const T = A.tone, H = A.hiss, seq = (n, gap, d, o) => n.forEach((q, i) => T(typeof q === 'string' ? hz(q) : q, d, Object.assign({}, o, { w: i * gap + ((o && o.w) || 0) })));
/** a cat sings one note, by its name: 'e5' */
A.sing = n => { const f = hz(n); T(f, .24, { y: 'triangle', v: .2 }); A.sfx.meow(f / 720, .55); };
A.sfx = {
  tap: () => T(620, .05, { v: .1, to: 880 }),
  curtain: () => H(.42, { f: 900, to: 4200, v: .16, q: .8 }),
  whoosh: () => { T(320, .3, { y: 'sine', to: 1500, v: .14 }); H(.28, { f: 700, to: 3500, v: .1 }); },
  fall: () => T(1300, .34, { y: 'sine', to: 240, v: .16 }),
  ok: (n = 0) => { const s = Math.min(n, 9); seq([523 * Math.pow(1.0595, s), 784 * Math.pow(1.0595, s)], .06, .11, { v: .13 }); },
  stamp: () => { H(.09, { f: 300, v: .5, k: 'lowpass' }); T(110, .1, { y: 'triangle', to: 60, v: .4 }); },
  swat: () => { H(.11, { f: 1800, to: 500, v: .55 }); T(240, .12, { to: 70, v: .25 }); T(900, .16, { y: 'triangle', to: 300, v: .14, w: .07 }); },
  bad: () => seq([233, 175], .11, .16, { y: 'sawtooth', v: .1 }),
  tick: () => T(1700, .025, { v: .05 }), tock: () => T(1250, .03, { v: .06 }),
  bell: () => { T(1568, .5, { y: 'sine', v: .2 }); T(2349, .35, { y: 'sine', v: .08 }); },
  open: () => seq(['g4', 'c5', 'e5'], .05, .09, { v: .1 }),
  tear: () => H(.24, { f: 2600, to: 6000, v: .3, q: .7 }),
  scratch: () => H(.035, { f: 3200 + Math.random() * 1800, v: .035, q: 2 }),
  hammer: () => { T(1400, .07, { to: 700, v: .2 }); H(.05, { f: 4000, v: .25 }); },
  zap: () => { H(.3, { f: 3000, to: 300, v: .5 }); T(90, .28, { y: 'sawtooth', to: 40, v: .35 }); },
  beep: () => T(988, .09, { v: .08 }), flat: () => T(494, .7, { v: .08 }),
  purr: () => { for (let i = 0; i < 5; i++) T(58, .045, { y: 'sawtooth', v: .13, w: i * .055 }); },
  boing: () => T(180, .22, { y: 'triangle', to: 520, v: .2 }),
  coin: () => seq(['b5', 'e6'], .07, .16, { v: .1 }),
  roll: () => { for (let i = 0; i < 22; i++) H(.04, { f: 1200, v: .07 + i * .008, w: i * .05 }); },
  fanfare: () => { seq(['c5', 'e5', 'g5', 'c6'], .1, .16, { v: .13 }); seq(['e5', 'g5', 'c6', 'e6'], .1, .16, { v: .07, w: .02 }); T(hz('c6'), .5, { v: .12, w: .42 }); T(hz('g5'), .5, { v: .08, w: .42 }); },
  sad: () => seq(['e4', 'd#4', 'd4', 'c#4'], .2, .24, { y: 'sawtooth', v: .08 }),
  meow(p = 1, l = 1) { if (!ctx) return; const t = ctx.currentTime, s = ctx.createOscillator(), f = ctx.createBiquadFilter(), f2 = ctx.createBiquadFilter(), v = ctx.createGain(), d = .38 * l; s.type = 'sawtooth'; for (const [k, q] of [[0, 430], [.2, 780], [.5, 690], [1, 380]]) k ? s.frequency.linearRampToValueAtTime(q * p, t + d * k) : s.frequency.setValueAtTime(q * p, t); f.type = f2.type = 'bandpass'; f.Q.value = 3; f2.Q.value = 6; for (const [k, a, b] of [[0, 600, 2200], [.25, 1300, 2700], [.6, 1100, 2400], [1, 500, 1500]]) { k ? f.frequency.linearRampToValueAtTime(a * p, t + d * k) : f.frequency.setValueAtTime(a * p, t); k ? f2.frequency.linearRampToValueAtTime(b * p, t + d * k) : f2.frequency.setValueAtTime(b * p, t); } v.gain.setValueAtTime(.0001, t); v.gain.linearRampToValueAtTime(.5, t + .05 * l); v.gain.setValueAtTime(.42, t + d * .6); v.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(f); s.connect(f2); f.connect(v); f2.connect(v); v.connect(out); s.start(t); s.stop(t + d + .05); },
};
/* loops: one token per 8th note. '-' holds, '.' rests */
const TR = {
  hub: { bpm: 104, lead: 'e5 . g5 . a5 - g5 . e5 . d5 e5 c5 - . . d5 . e5 . g5 - e5 . d5 c5 a4 . c5 - . . e5 . g5 . a5 - c6 . a5 . g5 e5 g5 - . . e5 d5 c5 . d5 . a4 . c5 - - . . . . .', bass: 'c3 . g3 . c3 . g3 . a2 . e3 . a2 . e3 . f2 . c3 . f2 . c3 . g2 . d3 . g2 . d3 .', drum: 'k.h.s.h.k.hks.h.', y: 'triangle' },
  rush: { bpm: 158, lead: 'a4 c5 e5 a5 . a5 g5 e5 g5 . e5 d5 c5 d5 e5 . f5 . f5 e5 d5 c5 d5 . e5 e5 d5 c5 b4 c5 a4 . a4 c5 e5 a5 . a5 b5 c6 b5 . g5 e5 d5 e5 g5 . a5 g5 f5 e5 f5 e5 d5 c5 d5 . e5 . a5 - . .', bass: 'a2 a3 a2 a3 a2 a3 a2 a3 c3 c4 c3 c4 c3 c4 c3 c4 f2 f3 f2 f3 f2 f3 f2 f3 e2 e3 e2 e3 e2 e3 e2 e3', drum: 'k.hsk.hsk.hsk.ss' },
  write: { bpm: 126, lead: 'e4 . . g4 . . b4 . a4 . g4 . e4 . . . e4 . . g4 . . b4 . d5 . b4 . a4 . . . c5 . . b4 . . a4 . g4 . a4 . b4 . . . e5 . d5 . b4 . g4 . e4 . . . . . . .', bass: 'e2 . . . b2 . . . e2 . . . b2 . . . c3 . . . g2 . . . b2 . . . b2 . a2 .', drum: 't...o...t...o...', y: 'square' },
  micro: { bpm: 172, lead: 'c5 . e5 g5 . e5 c5 . d5 . f5 a5 . f5 d5 . e5 . g5 b5 . g5 e5 . f5 e5 d5 c5 b4 . g4 .', bass: 'c3 . c3 . g2 . g2 . d3 . d3 . a2 . a2 . e3 . e3 . b2 . b2 . f3 . f3 . g2 . g2 .', drum: 'k.h.s.h.k.h.s.hh' },
};
for (const k in TR) { const t = TR[k]; t.L = t.lead.split(' '); t.B = t.bass.split(' '); }
A.music = name => {
  A.want = name; if (!ctx) return; if (cur === name && timer) return; clearInterval(timer); timer = null; cur = name; if (!name) return;
  const t = TR[name], st = 60 / t.bpm / 2; let i = 0, at = ctx.currentTime + .06; A.rate = 1;
  timer = setInterval(() => { if (document.hidden) { at = ctx.currentTime + .1; return; } while (at < ctx.currentTime + .16) { const s = st / (A.rate || 1), n = t.L[i % t.L.length]; if (n !== '.' && n !== '-') { let l = 1; while (t.L[(i + l) % t.L.length] === '-') l++; T(hz(n), s * l * .92, { at, v: .085, y: t.y || 'square', bus: mus }); } const b = t.B[i % t.B.length]; if (b !== '.' && b !== '-') T(hz(b), s * .9, { at, v: .16, y: 'triangle', bus: mus }); const d = t.drum[i % t.drum.length]; if (d === 'k') T(130, .1, { at, y: 'sine', to: 42, v: .34, bus: mus }); if (d === 's') H(.09, { at, f: 1700, v: .16, bus: mus }); if (d === 'h') H(.03, { at, f: 8000, v: .07, bus: mus, k: 'highpass' }); if (d === 't') T(1700, .02, { at, v: .07, bus: mus }); if (d === 'o') T(1250, .02, { at, v: .07, bus: mus }); at += s; i++; } }, 45);
};
document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : wake(); });
})();
