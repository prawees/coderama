// tears.js: every line of the game that breaks in the middle of a phrase instead of at a space
const { launch, phone } = require('./lib');
(async () => { const b = await launch(), p = await phone(b, {}); await p.goto('http://localhost:8770/'); await p.waitForFunction(() => document.body.classList.contains('ready'));
  const r = await p.evaluate(() => { const G = CR.G, out = [], W = 180; const t = (id, k, s, w) => { if (!s) return; let z = 1, L = G.wrap(s, w, true); if (L.length > 2) { z = G.sm; L = G.wrap(s, w, true, z); } let at = 0; for (let i = 0; i < L.length - 1; i++) { at = s.indexOf(L[i], at) + L[i].length; if (s[at] !== ' ' && s[at] !== '\n') { out.push(`${id} ${k}${z < 1 ? ' small' : ''}: ${L.join(' / ')}`); break; } } };
    for (const c of Object.values(CR.CASE)) { for (const w of [196 - 58]) { t(c.id, 'say', c.say, w); t(c.id, 'tip', c.tip, w); for (const s of c.steps) { t(c.id, 'say', s.say, w); t(c.id, 'do', s.do, w); for (const n of s.no) t(c.id, 'no ' + n[1], n[2], w); } } }
    for (const ch of CR.CH) ch.L.forEach((s, i) => (s.say || []).forEach(l => t(ch.n, 'shift ' + (i + 1), l[1], 196 - 58))); return out; });
  console.log(r.length + '\n' + r.join('\n')); await b.close(); })();
