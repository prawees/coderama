/* What every case shares: the monitor with its rhythms, the patient who breathes, shakes and sweats, the voice at the top of the screen. */
(() => {
const { K } = CR, G = CR.G, C = G.C, cl = G.cl;
/* ---------- rhythms. t in seconds, answer -1..1 (up is positive) ---------- */
const hump = (p, c, w, a) => a * Math.exp(-(((p - c) / w) ** 2));
const fr = v => v - Math.floor(v);
/** atrial fibrillation: how far into which beat, in beats of ordinary length. The gaps are never the same twice in a row and average one */
const GAP = [.78, 1.34, .92, 1.16, .7, 1.22, .88], beatOf = (t, hr) => { let u = (fr(t * hr / 60 / 7)) * 7, i = 0; while (i < 6 && u > GAP[i]) u -= GAP[i++]; return u; }, fib = t => Math.sin(t * 38) * .03 + Math.sin(t * 51 + 1) * .028 + Math.sin(t * 29 + 2) * .024; CR.beatOf = beatOf; CR.fib = fib;
const ECG = {
  af: (t, hr) => { const p = beatOf(t, hr), s = Math.min(1.6, hr / 75); return fib(t) + hump(p, .12, .009 * s, -.1) + hump(p, .145, .012 * s, 1) + hump(p, .172, .012 * s, -.26) + hump(p, .38, .055 * s, .22); },
  nsr: (t, hr, o) => { const p = fr(t * hr / 60), s = Math.min(1.6, hr / 75); return hump(p, .18, .032 * s, .16) + hump(p, .3, .009 * s, -.14) + hump(p, .325, .012 * s, 1) + hump(p, .352, .012 * s, -.26) + hump(p, .56, .055 * s, .26 + (o.t || 0)) + (o.st ? hump(p, .44, .07 * s, .42 * o.st) : 0); },
  svt: (t, hr) => { const p = fr(t * hr / 60); return hump(p, .4, .035, .95) + hump(p, .49, .035, -.3) + hump(p, .8, .1, .2); },
  vf: t => Math.sin(t * 27 + Math.sin(t * 5.1) * 2) * .42 + Math.sin(t * 41 + 1.3) * .27 * Math.sin(t * 2.3) + Math.sin(t * 17.3) * .3,
  vt: (t, hr) => { const p = fr(t * hr / 60); return Math.sin(p * Math.PI * 2) * .82 + Math.sin(p * Math.PI * 4 + .6) * .2; },
  flat: t => Math.sin(t * 2) * .03, chb: (t, hr) => { const p = fr(t * hr / 60), q = fr(t * 78 / 60); return hump(q, .3, .035, .15) + hump(p, .3, .02, .85) + hump(p, .345, .022, -.35) + hump(p, .55, .07, .24); },
  /** potassium: q = 1 is a sine wave, q = .5 tall tented T, q = 0 normal */
  hyper: (t, hr, o) => { const q = o.q === undefined ? 1 : o.q, p = fr(t * hr / 60), n = ECG.nsr(t, hr, {}), tent = hump(p, .325, .02 + q * .05, .8) + hump(p, .38 + q * .05, .02 + q * .05, -.4) + hump(p, .62, .05, .95 * Math.min(1, q * 1.8)), sine = Math.sin(p * Math.PI * 2) * .8; return q > .6 ? tent * (1 - (q - .6) / .4) + sine * (q - .6) / .4 : n * (1 - q / .6) + tent * q / .6; },
  /** pacing: spikes always, a beat after each one only when the current is high enough */
  pace: (t, hr, o) => { const p = fr(t * 70 / 60), s = p > .1 && p < .125 ? 1 : 0; return o.cap ? s + hump(p, .2, .045, .85) + hump(p, .3, .05, -.6) + hump(p, .52, .08, .35) : s + ECG.chb(t, hr) * .8; },
  /** compressions leave a hump on the trace */
  cpr: (t, hr, o) => { let v = Math.sin(t * 23) * .06; for (const q of o.hits || []) { const d = t - q; if (d > 0 && d < .36) v += Math.sin(d / .36 * Math.PI) * .75; } return v; },
};
CR.ECG = ECG;
/** a monitor remembers what it has drawn, so a change of rhythm runs in from the side */
CR.mon = v => { const m = Object.assign({ hr: 80, spo2: 98, bp: '120/80', ecg: 'nsr', o: {} }, v); m.seg = [{ t: -99, k: m.ecg, hr: m.hr, o: m.o }]; m.to = (k, hr, o = {}) => { m.seg.push({ t: G.t, k, hr: hr || 80, o }); if (m.seg.length > 6) m.seg.shift(); m.ecg = k; m.o = o; if (hr !== undefined) m.hr = hr; }; m.show = Object.assign({}, m); return m; };
const TR = 34;                                             // trace pixels per second
CR.drawMon = (m, x, y, w, h, o = {}) => {
  G.box(x, y, w, h, '#10142b', { hi: '#3b4680', lo: '#070914' }); const nw = o.nums === false ? 0 : 50, tw = w - nw - 8, x0 = x + 4, my = y + h * .56, amp = h * .4, col = m.col || (m.ecg === 'vf' || m.ecg === 'vt' || m.ecg === 'flat' ? '#ff6b7a' : '#5cf08c');
  const g = G.g; g.save(); g.beginPath(); g.rect(x0, y + 2, tw, h - 4); g.clip(); for (let i = 0; i < tw; i += 10) G.rect(x0 + i, y + 2, 1, h - 4, '#1a2145'); for (let j = 6; j < h - 2; j += 10) G.rect(x0, y + j, tw, 1, '#1a2145');
  const head = (G.t * TR) % tw; let py = null; g.fillStyle = col;
  for (let i = 0; i < tw; i++) { let back = head - i; if (back < 0) back += tw; if (back > tw - 7) { py = null; continue; } const t = G.t - back / TR; let s = m.seg[0]; for (const q of m.seg) if (q.t <= t) s = q; const v = ECG[s.k](t, s.hr, s.o), yy = Math.round(my - v * amp); if (py === null) py = yy; const a = Math.min(py, yy), b = Math.max(py, yy); g.globalAlpha = back < 3 ? 1 : .95 - back / tw * .45; g.fillRect(x0 + i, a, 1, Math.max(1, b - a)); py = yy; }
  g.globalAlpha = 1; G.rect(x0 + Math.floor(head), Math.round(py || my) - 1, 2, 3, '#fff'); g.restore();
  if (nw) { const X = x + w - nw - 1; G.rect(X - 1, y + 3, 1, h - 6, '#2a3266'); const blink = (G.beat % 1) < .5, bad = m.hr === 0 || m.hr > 140 || m.hr < 45; G.txt(m.hr === 0 ? '---' : String(Math.round(m.hr)), X + nw - 5, y + 14, { al: 'r', b: true, c: bad && blink ? '#ff6b7a' : '#5cf08c' }); G.txt('HR', X + 3, y + 13, { c: '#7f8ad0', s: G.sm });
    G.txt('O2', X + 3, y + h * .5 + 10, { c: '#7f8ad0', s: G.sm }); G.txt(m.spo2 ? String(Math.round(m.spo2)) : '--', X + nw - 5, y + h * .5 + 11, { al: 'r', b: true, c: m.spo2 && m.spo2 >= 94 ? '#6fd8ff' : blink ? '#ff6b7a' : '#ffb0b8' }); if (h > 44) { G.txt(m.bp || '', X + nw - 5, y + h - 5, { al: 'r', c: '#ffe27a', s: G.sm }); } }
};

/* ---------- the patient ---------- */
/** size and place of everything for this screen */
CR.lay = mon => { const W = G.W, H = G.H, th = H > 380 ? 90 : 78, top = mon ? 114 : 80, bot = H - th, room = bot - top - 6, k = Math.round(cl(room / 134, .9, 1.62) * 20) / 20; return { W, H, k, top, bot, th, cx: Math.round(W / 2), hz: Math.round(top + (room - 130 * k) / 2 + 26 * k), neck: Math.round(top + (room - 130 * k) / 2 + 42 * k) }; };
/** idle life: breathing by rate, shivering, a sway for people on their feet */
CR.idle = (s, t) => {
  const p = Object.assign({ aL: [.24, .16], aR: [.24, .16], lL: [.05, 0], lR: [.05, 0], hx: 0, hy: 0, hr: 0 }, s.pose), rr = s.rr === undefined ? 16 : s.rr; if (rr) p.b = (p.b || 0) + (.5 - .5 * Math.cos(t * rr / 60 * Math.PI * 2)) * (s.deep || 1);
  if (s.shake) { const q = s.shake, n = f => Math.sin(t * f) * q; p.hx += n(39) * 1.5; p.hy += n(47) * 1.2; p.hr += n(35) * .07; p.aL = [p.aL[0] + n(43) * .2, p.aL[1] + n(37) * .34]; p.aR = [p.aR[0] - n(41) * .2, p.aR[1] - n(36) * .34]; p.lL = [p.lL[0] + n(38) * .07, p.lL[1] + n(44) * .12]; p.lR = [p.lR[0] - n(42) * .07, p.lR[1] - n(39) * .12]; p.jx = n(46) * 1.1; }
  if (s.legs) { p.lu = s.legs; p.lL = [.05, 0]; p.lR = [.05, 0]; }
  if (s.dance) { const b = G.beat * Math.PI; p.hr += Math.sin(b) * .07; p.hy -= Math.abs(Math.sin(b)) * 1.4; }
  return p;
};
/** draws the patient of a case with what they lie on. Returns the landmarks */
CR.patient = (L, c, s, t, dx = 0, dy = 0) => {
  const x = L.cx + dx, y = L.neck + dy, lie = s.lie || CR.placeOf(c.at).lie, k = L.k * (c.look.age === 'kid' ? .94 : 1); if (lie === 'bed') CR.bed(x, y, L.k, c.bed); else if (lie === 'floor') CR.mat(s.mat || '', x, y, L.k); else if (lie === 'stand') CR.shadow(x, y + 88 * k, 26 * k);
  const p = CR.idle(s, t), side = s.side || 0, g = G.g; p.mid = s.mid; if (side) { p.hx += side * 5; p.hr += side * .16; p.aR = [.5, -.9]; p.aL = [.1, -1.1]; p.lR = [.24, .5]; p.lL = [.02, .2]; p.up = 1; }
  if (s.legs) { G.box(x - 20 * k, y + (92 - s.legs * 26) * k, 40 * k, 26 * k * s.legs, '#4a8fd6', { hi: '#8cc0f0', lo: '#2f63a3' }); } if (s.under) s.under(x, y, k); if (side) { g.save(); g.translate(x, 0); g.scale(1 - Math.abs(side) * .16, 1); g.translate(-x, 0); } const A = CR.doll(g, c.look, { face: Object.assign({ tint: s.tint, q: s.q, rash: s.rash, soot: s.soot }, s.face), tint: s.tint, q: s.q, open: s.open, rash: s.rash, soot: s.soot }, p, x + (p.jx || 0), y, k); if (side) g.restore();
  if (s.sweat) for (let i = 0; i < 3; i++) { const q = fr(t * .7 + i / 3), X = A.head[0] + [-18, 17, 9][i] * k * .9, Y = A.head[1] - 9 * k + q * 13 * k; if (q < .85) { G.rect(X, Y, 2, 3, '#bfe8ff'); G.rect(X, Y + 2, 2, 2, '#7fc8f5'); } }
  if (s.zz) for (let i = 0; i < 2; i++) { const q = fr(t * .4 + i / 2); G.g.globalAlpha = 1 - q; G.txt('z', A.head[0] + 22 * k + q * 8, A.head[1] - 12 * k - q * 16, { b: true, c: '#fff', o: K }); G.g.globalAlpha = 1; }
  if (s.stars) for (let i = 0; i < 4; i++) { const a = t * 3 + i * 1.57; G.rect(A.head[0] + Math.cos(a) * 24 * k - 1, A.head[1] - 20 * k + Math.sin(a) * 5 * k - 1, 3, 3, '#ffcf4a'); }
  if (s.pads) { const e = p.sq || 0; G.img(CR.pad(0), A.chest[0] - 9.5 * k - 14, A.chest[1] - 7 * k - 13 + e); G.img(CR.pad(1), A.chest[0] + 13 * k - 14, A.chest[1] + 10 * k - 13 + e); } if (s.on) s.on(A, k, t, s); return A;
};

/* ---------- the voice at the top: who talks and what they say ---------- */
CR.CAST = {
  ann: { n: 'พี่แอน', v: 620, bg: '#ff9dbb', l: { skin: 1, hair: 'long', sex: 'F', hat: 'nurse', top: { k: 'nurse', c: '#ffb7d2' } } }, bob: { n: 'พี่บ๊อบ', v: 330, bg: '#7fb7e8', l: { skin: 1, hair: 'messy', hc: 'brown', beard: 0, top: { k: 'coat', c: '#f7f9ff', c2: '#4a8fd6' } } },
  suk: { n: 'ลุงสุข', v: 280, bg: '#8fc9a0', l: { skin: 3, hair: 'short', hc: 'grey', mus: 1, age: 'old', hat: 'cap', hatc: '#e8344e', top: { k: 'polo', c: '#d9c38e' } } }, somchai: { n: 'อ.สมชาย', v: 250, bg: '#a9b4d6', l: { skin: 1, hair: 'recede', hc: 'grey', mus: 1, glasses: 1, age: 'old', top: { k: 'coat', c: '#f7f9ff', c2: '#7a2f3a' } } },
  jai: { n: 'พี่ใจ', v: 520, bg: '#c9b79c', l: { skin: 2, hair: 'bun', hc: 'dark', sex: 'F', hat: 'nurse', top: { k: 'nurse', c: '#eef2fb' } } }, ek: { n: 'พี่เอก', v: 300, bg: '#a8c98f', l: { skin: 3, hair: 'short', beard: 1, top: { k: 'scrubs', c: '#7f9a6a' } } },
  nam: { n: 'พี่น้ำ', v: 600, bg: '#d9b8f0', l: { skin: 0, hair: 'pony', hc: 'brown', sex: 'F', top: { k: 'coat', c: '#f7f9ff', c2: '#c98ad1' } } }, pim: { n: 'พี่พิม', v: 560, bg: '#9fd6cb', l: { skin: 1, hair: 'long', sex: 'F', glasses: 1, top: { k: 'coat', c: '#f7f9ff', c2: '#5f9e8e' } } },
  kit: { n: 'อ.กิต', v: 260, bg: '#b8c4e0', l: { skin: 1, hair: 'part', hc: 'white', glasses: 1, age: 'old', top: { k: 'coat', c: '#f7f9ff', c2: '#3f4a6b' } } }, wan: { n: 'น้องวัน', v: 640, bg: '#f2d9a0', l: { skin: 2, hair: 'curly', top: { k: 'tee', c: '#f6e3b0' } } }, mali: { n: 'มะลิ', v: 660, bg: '#ffe3a8', l: { skin: 0, hair: 'bob', hc: 'brown', sex: 'F', top: { k: 'jacket', c: '#c9924a' } } }, beam: { n: 'บีม', v: 380, bg: '#9fb7e8', l: { skin: 2, hair: 'part', top: { k: 'scrubs', c: '#5b7fbf' } } },
};
/** a small framed face */
CR.mug = (who, x, y, w, h, f, k) => { const q = CR.CAST[who] || who; G.box(x, y, w, h, q.bg || '#7fb7e8', { hi: 'rgba(255,255,255,.4)', lo: 'rgba(0,0,0,.18)' }); CR.bust(G.g, q.l || q, { face: f || {} }, Math.round(x) + 2, Math.round(y) + 1, w - 4, h - 3, k || Math.round(w / 48 * 20) / 20); };
/** the message box. o.since types it out, o.face sets the look, o.c its colour. Returns its height */
CR.says = (who, text, y, o = {}) => {
  const W = G.W, w = W - 10, tw = w - 48; let L = G.wrap(text, tw, true), z = 1; if (L.length > 2) { z = G.sm; L = G.wrap(text, tw, true, z).slice(0, 3); } const lh = z < 1 ? 13 : 17, h = 46, q = CR.CAST[who]; G.box(5, y, w, h, o.c || '#232c63', { hi: o.hi || '#5468c4', lo: o.lo || '#151b42', drop: true }); let left = o.since === undefined || G.calm ? 1e9 : Math.floor((G.t - o.since) * 46); const talk = left < text.length;
  if (talk && o.since !== undefined && left !== o.last && left % 3 === 0) CR.A.sfx.blip((q && q.v || 480) * (1 + (left * 7 % 5) * .03)); o.last = left; CR.mug(who, 9, y + (h - 38) / 2, 36, 38, Object.assign({ mouth: talk && Math.floor(G.t * 10) % 2 ? 'o' : 'flat' }, o.face), .8);
  const y1 = Math.round(y + 23 - (L.length - 1) * lh / 2 + (z < 1 ? 3 : 4)); G.lines(L, 51, y1, lh, { s: z, c: o.tc || '#fff', b: true, cuts: L.map(l => { const s = left >= l.length ? l : l.slice(0, Math.max(0, left)).replace(/[เแโใไ]$/, ''); left -= l.length; return s === l ? undefined : s ? G.tw(s, true, z) : 0; }) }); return h;
};
/** small label with a coloured back */
CR.tag = (s, x, y, o = {}) => { const k = o.s || 1, w = G.tw(s, o.b !== false, k) + 10 * k, h = Math.round(16 * k) + 1; const X = Math.round(o.al === 'c' ? x - w / 2 : o.al === 'r' ? x - w : x); G.box(X, y, w, h, o.bg || C.gold, { hi: o.hi, lo: o.lo }); G.txt(s, X + w / 2, y + h / 2 + 4.5 * k, { al: 'c', b: o.b !== false, c: o.c || K, s: k }); return w; };
/** the five colours of a Thai triage desk */
CR.TRI = { 1: ['#e8344e', '#ff8a96', '#a51f3c', '#fff', 'กู้ชีพทันที'], 2: ['#ff7fa8', '#ffc2d6', '#c9527c', '#fff', 'ฉุกเฉินมาก'], 3: ['#ffcf4a', '#fff0b3', '#d6931c', K, 'ฉุกเฉิน'], 4: ['#4cc86a', '#a5f0b8', '#2b8a47', K, 'พอรอได้'], 5: ['#ffffff', '#ffffff', '#c3cde2', K, 'ไม่รีบ'] };

/* ---------- babies ---------- */
/** a newborn, middle of the face at (x,y). o: eyes, mouth, tint, body: wrapped up or not, cap */
CR.babe = (x, y, k, o = {}) => {
  const key = ['babe', k, o.eyes, o.mouth, o.tint, o.body, o.cap, o.c].join('|'), S0 = o.tint === 'blue' ? '#bfb0d8' : o.tint === 'pale' ? '#f4d6c6' : o.tint === 'red' ? '#ffb3a0' : '#ffd2b8', R = Math.ceil(34 * k), c = CR.spr(key, R * 2, R * 2.4, p => {
    const X = R, Y = Math.round(18 * k), D = CR.mix(S0, '#b04a5a', .32), w = o.c || '#fff'; if (o.body) { const q = new CR.Px(p.w, p.h); q.blob(X, Y + 26 * k, 17 * k, 21 * k, w, 2.4).shade(w, CR.mix(w, '#5a78b8', .3), null, 2 * k).outline(); for (let i = -2; i < 3; i++) q.line(X - 13 * k, Y + (18 + i * 5) * k, X + 13 * k, Y + (24 + i * 5) * k, CR.mix(w, '#7fb7e8', .4)); p.put(q); }
    const h = new CR.Px(p.w, p.h); h.blob(X, Y, 14.5 * k, 13 * k, S0, 2.2); for (const m of [-1, 1]) h.blob(X + m * 14.4 * k, Y + 2 * k, 2.6 * k, 3 * k, S0); h.shade(S0, D, '#fff0e6', 1.6 * k).outline(); for (const m of [-1, 1]) h.blob(X + m * 9 * k, Y + 5 * k, 2.6 * k, 1.5 * k, CR.mix(S0, '#f4607a', .5));
    for (const m of [-1, 1]) { const e = X + m * 5.4 * k; if (o.eyes === 'pain') h.line(e + m * 2.4 * k, Y - 1 * k, e - m * 1.6 * k, Y + .8 * k, '#2b2036', Math.max(1, k * .9)).line(e - m * 1.6 * k, Y + .8 * k, e + m * 2.4 * k, Y + 2.6 * k, '#2b2036', Math.max(1, k * .9)); else if (o.eyes === 'open') h.blob(e, Y + k, 1.8 * k, 2.4 * k, '#2b2036').rect(e - k, Y - k, Math.max(1, k), Math.max(1, k), '#fff'); else for (let i = -2.4; i <= 2.4; i += .4) h.rect(e + i * k, Y + (1 + (1 - (i / 2.4) ** 2) * 1.2) * k, Math.max(1, k * .6), Math.max(1, k * .7), '#2b2036'); }
    if (o.mouth === 'baby') h.blob(X, Y + 7.4 * k, 4.4 * k, 3.4 * k, '#8f2438').blob(X, Y + 9 * k, 2.4 * k, 1.4 * k, '#f0788c'); else if (o.mouth === 'smile') for (let i = -2.4; i <= 2.4; i += .4) h.rect(X + i * k, Y + (6 + (1 - (i / 2.4) ** 2) * 1.4) * k, Math.max(1, k * .6), Math.max(1, k * .7), '#2b2036'); else h.rect(X - 1.4 * k, Y + 6.4 * k, 2.8 * k, Math.max(1, k * .8), D);
    if (o.cap) h.blob(X, Y - 7 * k, 14 * k, 9 * k, '#ff9dbb', 2.3).each((a, b, v) => v === '#ff9dbb' && b > Y - 5 * k ? S0 : undefined).rect(X - 14 * k, Y - 6 * k, 28 * k, 3 * k, '#ffd6e6'); else h.line(X, Y - 13 * k, X + 3 * k, Y - 17 * k, '#4a3340', Math.max(1, k)); p.put(h); });
  G.img(c, x - R, y - Math.round(18 * k)); return c;
};
/** the birth happens under a sheet: this is the sheet, behind and in front of the baby */
CR.drape = (c, k) => { const L = c.L, y = L.neck + 2 * k; G.rect(0, L.top - 6, L.W, L.bot - L.top + 6, '#7a2f4f'); for (let x = 0; x < L.W; x += 20) G.rect(x, L.top - 6, 2, L.bot, '#632541'); G.rect(L.cx - 44 * k, y - 6 * k, 88 * k, L.bot - y, '#fff'); G.rect(L.cx - 44 * k, y - 6 * k, 88 * k, 1, K); for (let i = 0; i < 6; i++) G.rect(L.cx + (-36 + i * 14) * k, y, 2, L.bot - y, '#dbe5f5'); };
CR.drapeTop = (c, k) => { const L = c.L, s = CR.spr('drape' + Math.round(k * 20) + L.W, L.W, Math.ceil(64 * k), p => { p.blob(L.cx, 8 * k, 62 * k, 40 * k, '#8fd3c4', 2.4); p.each((x, y, v) => v && Math.hypot((x - L.cx) / 19, (y - 60 * k) / 17) < k ? '' : undefined).shade('#8fd3c4', '#5fa898', '#c4efe5', 2).outline(); for (const x of [-34, -18, 18, 34]) p.line(L.cx + x * k, 4, L.cx + x * .7 * k, 36 * k, '#6fbcac'); }); G.g.drawImage(s, 0, Math.round(L.top - 6)); };
CR.clock = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return p(d.getHours()) + ':' + p(d.getMinutes()); };

/* ---------- ขนม, the cat of this hospital: orange, unimpressed ---------- */
CR.cat = (x, y, o = {}) => {
  const s = o.s || 1, nap = o.nap ? 1 : 0, w = o.wow ? 1 : 0, key = 'cat' + nap + w + (o.sit ? 's' : '') + (o.fly ? 'f' : ''), c = CR.spr(key, 40, 34, p => {
    const B = '#f79a3e', D = '#d8701f', L = '#ffc27c', M = '#c9581a', q = new CR.Px(40, 34); if (o.fly) { for (const [a, b] of [[6, 20], [12, 30], [28, 30], [34, 20]]) q.line(20, 22, a, b, B, 5); q.blob(20, 21, 10, 8, B); } else if (o.sit) { q.blob(20, 25, 9, 8, B, 2.4).line(29, 30, 36, 26, B, 4).line(36, 26, 35, 20, M, 4); } else q.blob(20, 25, 16, 8, B, 2.8).line(34, 29, 25, 32, B, 4); q.shade(B, D, L, 2).outline(); p.put(q);
    const h = new CR.Px(40, 34); for (const m of [0, 1]) { const X = a => m ? 39 - a : a; h.poly([[X(9), 14], [X(9), 3], [X(11), 2], [X(18), 8]], B); } h.blob(19.5, 13, 11.4, 8.8, B, 2.3).shade(B, D, L, 2); for (const m of [0, 1]) { const X = a => m ? 39 - a : a; h.poly([[X(10.6), 9], [X(10.8), 5.4], [X(14.6), 8.4]], '#f6a5b4'); } for (const [a, b, n] of [[16, 5, 2], [19, 4, 4], [20, 4, 4], [23, 5, 2]]) h.rect(a, b, 1, n, M); h.rect(9, 13, 2, 1, M).rect(29, 13, 2, 1, M).blob(19.5, 17.6, 5, 3, '#ffe6c4').outline();
    for (const a of [14, 24]) { if (nap) h.rect(a - 1, 13, 4, 1, K).rect(a - 2, 12, 1, 1, K).rect(a + 3, 12, 1, 1, K); else if (w) h.blob(a + .5, 12.5, 2.6, 2.8, K).blob(a + .5, 12.5, 1.8, 2, '#fff').rect(a, 12, 1, 1, K); else h.rect(a, 11, 2, 4, K).rect(a, 11, 1, 1, '#fff'); } h.rect(19, 16, 2, 1, '#e8788c').rect(18, 17, 1, 1, K).rect(21, 17, 1, 1, K).rect(19, 18, 2, 1, K); p.put(h); });
  const bob = nap ? Math.round(Math.sin(G.t * 1.6) * .8) : 0; G.img(c, x - 20 * s, y - 32 * s + bob, { s, flip: o.flip, r: o.r }); if (nap) for (let i = 0; i < 2; i++) { const q = fr(G.t * .35 + i / 2); G.g.globalAlpha = 1 - q; G.txt('z', x + 18 * s + q * 10, y - 26 * s - q * 18, { b: true, c: '#fff', o: K }); G.g.globalAlpha = 1; }
};
})();
