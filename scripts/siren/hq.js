// hq.js name "json save" w h dpr "steps": walk through the hospital and take pictures. steps: js|wait|name separated by ;;
const { launch, phone, sleep } = require('./lib'); const fs = require('fs');
(async () => { const [,, name, save, w, h, dpr, steps] = process.argv; const b = await launch(), p = await phone(b, { w: +w || 393, h: +h || 852, dpr: +dpr || 2 });
  await p.addInitScript(s => { if (s && !sessionStorage.x) { sessionStorage.x = 1; localStorage.setItem('coderama2', s); } window.CR = { manual: true }; }, save === '-' ? '' : save);
  await p.goto('http://localhost:8770/' + (process.env.Q || '')); await p.waitForFunction(() => document.body.classList.contains('ready'));
  const run = async (sec, fps = 30) => p.evaluate(({ sec, fps }) => { for (let i = 0; i < sec * fps; i++) CR.step(1 / fps); }, { sec, fps }); let i = 0; await run(.6);
  for (const s of (steps || 'js:0|1|a').split(';;')) { const [js, wait, nm] = s.split('|'); try { const r = await p.evaluate(js.replace(/^js:/, '')); if (r !== undefined && r !== 0 && r !== null) console.log(nm, JSON.stringify(r).slice(0, 400)); } catch (e) { console.log('ERR', nm, String(e).slice(0, 300)); } await run(+wait || .1); if (nm) { await p.screenshot({ path: `shots/${name}_${String(i++).padStart(2, '0')}_${nm}.png` }); } }
  console.log(p.errors.filter(e => !/404|accounts/.test(e)).slice(0, 5)); await b.close(); })().catch(e => { console.error('FAIL', String(e.stack || e).slice(0, 1200)); process.exit(1); });
