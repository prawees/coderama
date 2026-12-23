/* Balance for แมวเฉพาะทาง. Plays thousands of made-up runs against the real data files and prints the WM.NORM table for
   public/arcade/data/specialties.js: what a random player scores with each specialty, so that no cat wins just because its traits are common.

   node tools/cats/norm.js            print a new table
   node tools/cats/norm.js check      use the table in the file: how often each cat wins, and whether playing towards one gets you that one */
const path = require('path'), dir = path.join(__dirname, '../../public/arcade/data/');
global.WM = {}; require(dir + 'specialties.js'); require(dir + 'asks.js');
const PLAN = 'MQMMQMQMQM', N = PLAN.length, IDS = Object.keys(WM.SPECS).filter(k => k !== 'stray'), PLAYS = Object.keys(WM.PLAYS);
let seed = 12345; const rnd = () => { seed = seed + 0x6d2b79f5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const skill = () => Math.max(0, Math.min(1, .62 + (rnd() + rnd() + rnd() - 1.5) * .5));
/** one run. `want`: a specialty to aim for, or nothing for somebody who just plays */
const run = want => {
  const ms = mix(PLAYS).slice(0, 6), as = mix(WM.ASK).slice(0, 4), w = want && WM.SPECS[want].w;
  const like = r => Object.keys(r.t).reduce((a, k) => a + (w[k] || 0) * r.t[k], 0) + (r.s[want] || 0) * 6;
  return [...PLAN].map(c => {
    if (c === 'M') { const k = ms.shift(); if (!want) return WM.playLog(k, skill()); const fit = Object.keys(WM.PLAYS[k].t).some(t => w[t]) || WM.PLAYS[k].s[want]; return WM.playLog(k, fit ? .75 + rnd() * .25 : .3 + rnd() * .4); }
    const a = as.shift().o; if (want) return Object.assign({ v: 1, q: 1 }, a.slice().sort((x, y) => like(y) - like(x))[0]); return rnd() < .03 ? { t: { control: 1 }, s: {}, v: 0, q: 1 } : Object.assign({ v: 1, q: 1 }, a[Math.floor(rnd() * 3)]);
  });
};
if (process.argv[2] === 'check') {
  const win = {}, T = 40000; for (let i = 0; i < T; i++) { const id = WM.matchCats(run(), N)[0].id; win[id] = (win[id] || 0) + 1; }
  console.log('random play, % of runs:', IDS.map(k => k + ' ' + ((win[k] || 0) / T * 100).toFixed(1)).join('  '));
  let a1 = 0, a3 = 0; const R = 2500, row = IDS.map(k => { let f = 0, t = 0, p = 0; for (let i = 0; i < R; i++) { const o = WM.matchCats(run(k), N); if (o[0].id === k) f++; if (o.slice(0, 3).some(q => q.id === k)) t++; p += o[0].pct; } a1 += f; a3 += t; return `${k} ${(f / R * 100).toFixed(0)}/${(t / R * 100).toFixed(0)}`; });
  console.log('aiming for one, % first / % top three:', row.join('  ')); console.log('mean', (a1 / R / IDS.length * 100).toFixed(0), (a3 / R / IDS.length * 100).toFixed(0));
  const P = [[], [], []]; for (let i = 0; i < 4000; i++) WM.matchCats(run(), N).slice(0, 3).forEach((o, j) => P[j].push(o.pct)); console.log('shown %, 5th 50th 95th percentile:', P.map(p => { p.sort((a, b) => a - b); return [.05, .5, .95].map(q => p[Math.floor(p.length * q)]).join('/'); }).join('  '));
} else {
  WM.NORM = {}; const T = 20000, raw = Object.fromEntries(IDS.map(k => [k, []])); for (let i = 0; i < T; i++) for (const o of WM.matchCats(run(), N)) raw[o.id].push(o.raw);
  const st = {}; for (const k of IDS) { const a = raw[k], m = a.reduce((x, y) => x + y, 0) / T, v = Math.sqrt(a.reduce((x, y) => x + (y - m) * (y - m), 0) / T); st[k] = [m, v]; }
  /* then nudge the means until the cats come up about equally often */
  const b = Object.fromEntries(IDS.map(k => [k, 0])); for (let r = 0; r < 60; r++) { const win = Object.fromEntries(IDS.map(k => [k, 0])); for (let i = 0; i < T; i++) { let best = null, z = -1e9; for (const k of IDS) { const q = (raw[k][i] - st[k][0]) / st[k][1] - b[k]; if (q > z) { z = q; best = k; } } win[best]++; } for (const k of IDS) b[k] += (win[k] / T * IDS.length - 1) * .12; }
  console.log('WM.NORM = { ' + IDS.map(k => `${k}: [${(st[k][0] + b[k] * st[k][1]).toFixed(1)}, ${st[k][1].toFixed(1)}]`).join(', ') + ' };');
}
