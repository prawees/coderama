// node ig.js outdir : the first row of the Instagram profile and its round picture, drawn with the game's own pieces.
// Posts are 1080 x 1440 (3:4, what the profile grid shows). One game pixel is 6 screen pixels in all of them.
const { launch, phone } = require('./lib'); const fs = require('fs');
(async () => { const dir = process.argv[2] || 'out/ig'; fs.mkdirSync(dir, { recursive: true }); const b = await launch(), p = await phone(b, {});
  await p.addInitScript(() => { window.CR = { manual: true }; }); await p.goto('http://localhost:8770/'); await p.waitForFunction(() => document.body.classList.contains('ready'));
  const out = await p.evaluate(() => { const G = CR.G, K = CR.K, Z = 6, W = 180, H = 240, RED = '#e8344e'; for (let i = 0; i < 40; i++) CR.step(1 / 30);
    G.t = Math.ceil(G.t * .35) / .35 + .12 / .35; // both z's of the sleeping cat are in sight at this moment
    const pic = (w, h, f) => { const c = document.createElement('canvas'); c.width = w * Z; c.height = h * Z; const x = c.getContext('2d'); x.scale(Z, Z); x.imageSmoothingEnabled = false; G.onto(x, w, h, () => { G.rect(0, 0, w, h, '#ffffff'); f(); }, Z); return c.toDataURL('image/png'); };
    // The heartbeat. One pixel is 10 ms, and people who read these for a living will look: a calm beat has a P, a narrow QRS and a T
    // (PR 140, QRS 90, QT 370 ms). In the fast run the P is hidden and the T comes early.
    const BASE = 186, bump = (u, a, b, h) => u > a && u < b ? Math.sin((u - a) / (b - a) * Math.PI) * h : 0, tri = (u, a, m, b, h) => u <= a || u >= b ? 0 : (u < m ? (u - a) / (m - a) : (b - u) / (b - m)) * h;
    const qrs = u => tri(u, -4, -2.6, -1.2, -4) + tri(u, -2.4, 0, 2.2, 38) + tri(u, 1.4, 3.2, 5, -10), slow = u => bump(u, -18, -9, 5) + qrs(u) + bump(u, 14, 33, 8), fast = u => qrs(u) + bump(u, 8, 22, 7);
    // One strip runs through all three posts, 540 long: 60 a minute, and at 370 it takes off at 167 a minute
    const SLOW = [34, 134, 234, 334], FAST = [370, 406, 442, 478, 514, 550];
    const trace = n => { let was = null; for (let x = -2; x < W + 4; x++) { const X = x + n * W; let y = 0; for (const r of SLOW) y += slow(X - r); for (const r of FAST) y += fast(X - r); y = Math.round(BASE - y); const a = was === null ? y : Math.min(was, y), z = was === null ? y : Math.max(was, y); G.rect(x, a, 2, z - a + 2, RED); was = y; } };
    const word = s => G.txt(s, 90, 68, { al: 'c', b: true, s: 2, c: K });
    return {
      left: pic(W, H, () => { trace(0); word('เวรเงียบ'); CR.cat(93, BASE + 1, { nap: 1 }); }),
      middle: pic(W, H, () => { trace(1); CR.logo(91, 48, { still: 1 }); }),
      right: pic(W, H, () => { trace(2); word('เวรเยิน'); G.g.save(); G.g.translate(92, 148); G.g.rotate(-.06); CR.rig(-44, -44, 1, { still: 1, wow: 1 }); G.g.restore(); }),
      // in a circle the heart sits on top, so the letters can be as wide as the circle allows
      profile: pic(172, 172, () => { CR.logo(-900, -900, { still: 1 }); G.img(CR.spr('logo:all'), 21, 59, { s: 1 }); G.img(CR.spr('logo:heart0'), 69, 31, { s: 1 }); }) }; });
  for (const k in out) fs.writeFileSync(`${dir}/${k}.png`, Buffer.from(out[k].split(',')[1], 'base64')); console.log(Object.keys(out).join(' '), 'in', dir, p.errors.filter(e => !/404|accounts/.test(e)).slice(0, 4)); await b.close(); })().catch(e => { console.error('FAIL', String(e.stack || e).slice(0, 900)); process.exit(1); });
