// every case: tools, acts, places and people exist, and the words fit their boxes
const { launch, phone, sleep } = require('./lib');
(async () => { const b = await launch(), p = await phone(b, {}); await p.goto((process.env.B || 'http://localhost:8770') + '/#t=none'); await p.waitForFunction(() => document.body.classList.contains('ready')).catch(() => {}); await sleep(300);
  const r = await p.evaluate(() => { const out = [], G = CR.G, W = G.W; let n = 0, steps = 0; const tools = new Set(), acts = new Set();
    for (const id in CR.CASE) { const c = CR.CASE[id]; n++; if (!CR.CAST[c.who]) out.push(id + ' who ' + c.who); try { CR.placeOf(c.at); if (!CR.placeOf(c.at)) out.push(id + ' place ' + c.at); } catch (e) { out.push(id + ' place ' + c.at + e); }
      for (const k of ['on', 'back', 'draw', 'front']) if (c[k] && !CR.extras[c[k]]) out.push(id + ' extra ' + c[k]);
      const say = (t, w) => { if (!t) return; const L = G.wrap(t, W - 58, true); if (L.length > 2) { const s = G.wrap(t, W - 58, true, G.sm); out.push(`${id} ${w}: ${L.length} lines, small ${s.length} (${t})`); } };
      say(c.say, 'say'); say(c.tip, 'tip'); if (!c.steps) return out.push(id + ' no steps');
      for (const s of c.steps) { steps++; say(s.say, 'say'); say(s.do, 'do'); for (const q of [s.ok, ...s.no]) { tools.add(q[0]); try { CR.tool(q[0]); if (!CR.toolHas(q[0])) out.push(id + ' tool ' + q[0]); } catch (e) { out.push(id + ' tool ' + q[0] + ' ' + e.message); } const L = G.wrap(q[1], (W - 8) / 3 - 8, false, G.sm); if (L.length > 2) out.push(`${id} card 3 lines: ${q[1]}`); else if (Math.max(...L.map(l => G.tw(l, false, G.sm))) > (W - 8) / 3 - 7) out.push(`${id} card wide: ${q[1]}`); if (q[2]) say(q[2], 'no'); } const a = s.act && s.act[0]; acts.add(a); if (a && !CR.acts[a]) out.push(id + ' act ' + a); } }
    return { n, steps, tools: tools.size, acts: [...acts], out }; });
  // ๆ sits right against its word, in every text of the game and the clinic
  const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '../..'), walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(f => f.name === 'node_modules' ? [] : f.isDirectory() ? walk(path.join(d, f.name)) : /\.(js|tsx?|json|html)$/.test(f.name) ? [path.join(d, f.name)] : []);
  for (const f of ['public', 'app', 'components', 'lib'].flatMap(d => walk(path.join(ROOT, d)))) for (const m of fs.readFileSync(f, 'utf8').matchAll(/.{0,20}[\s\u00a0\u200b]ๆ/g)) r.out.push(path.relative(ROOT, f) + ' ๆ apart from its word: ' + m[0]);
  console.log(JSON.stringify(r, null, 1)); console.log(p.errors.slice(0, 5)); await b.close(); })();
