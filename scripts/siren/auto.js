// auto.js "ids" outprefix [w h dpr]: plays cases by stepping the clock, saves a few pictures of each, reports what went wrong
const { launch, phone, sleep } = require('./lib'); const fs = require('fs');
(async () => {
  const [,, list, pre, w = 393, h = 852, dpr = 2] = process.argv; const b = await launch(); const p = await phone(b, { w: +w, h: +h, dpr: +dpr });
  await p.addInitScript(() => { window.CR = { manual: true }; }); await p.goto('http://localhost:8770/#t=' + list); await p.waitForFunction(() => document.body.classList.contains('ready')); await p.addScriptTag({ url: '/t/bot.js' });
  const ids = list.split(','); const res = await p.evaluate(async ({ ids, wrong }) => {
    const G = CR.G, shots = [], rep = []; BOT.wrong = wrong; const snap = n => shots.push([n, G.cv.toDataURL('image/jpeg', .85)]); let last = '', t = 0, tp = 0, cur = null;
    CR.go('run', { mode: 'test', list: ids, quick: 1 }, 'cut'); CR.scenes.photo = arg => { rep.push(['R', JSON.stringify(arg.R)]); return { draw() {}, }; };
    for (let f = 0; f < ids.length * 1500 + 60; f++) { CR.step(BOT.F); if (G.name !== 'run') break; const s = G.scene.state, k = s.i + '|' + s.ph + (s.c ? s.c.k : ''); if (k !== last) { last = k; tp = 0; } tp += BOT.F; t += BOT.F; const id = s.c && s.c.C.id, near = (x) => Math.abs(tp - x) < BOT.F / 2;
      if (s.ph === 'in' && near(.45)) snap(id + '_in'); if (s.ph === 'pick' && near(.5)) snap(id + '_pick' + s.c.k); if (s.ph === 'oops' && near(.3)) snap(id + '_slap'); if (s.ph === 'act' && (near(1.0) || near(2.6))) snap(id + '_act' + s.c.k + (near(1.0) ? 'a' : 'b')); if (s.ph === 'win' && near(1.3)) { snap(id + '_win'); rep.push([id, 'stars ' + s.c.star, 'q ' + s.c.qs.map(q => q.toFixed(2)), 'took ' + s.c.took.toFixed(1)]); } if (s.ph === 'help' && near(1.2)) { snap(id + '_help'); rep.push([id, 'HELP at step ' + s.c.k, s.act && s.act.hint]); }
      BOT.think(); }
    return { shots, rep, t }; }, { ids, wrong: +(process.env.WRONG || 0) });
  for (const [n, d] of res.shots) fs.writeFileSync(`shots/${pre}_${String(res.shots.findIndex(q => q[0] === n)).padStart(2, '0')}_${n}.jpg`, Buffer.from(d.split(',')[1], 'base64'));
  console.log(res.rep.map(r => r.join(' ')).join('\n')); console.log('seconds', res.t.toFixed(0), 'errors', p.errors.filter(e => !/404|accounts/.test(e)).slice(0, 6)); await b.close();
})().catch(e => { console.error('FAIL', String(e.stack || e).slice(0, 900)); process.exit(1); });
