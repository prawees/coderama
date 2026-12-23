/* โยนเคส: checks the case bank after you edit it.   node tools/cats/cases.js [list]
   list = also print every case as one line, for a read-through */
const path = require('path'), A = path.join(__dirname, '../../public/arcade/data/'); global.window = global; global.WM = {};
require(A + 'cases.js'); require(A + 'wards.js');
const { CASES, DEPTS } = WM, bad = [], seen = {}; let n = 0;
for (const d in CASES) {
  if (!DEPTS[d]) bad.push('no department called ' + d);
  for (const c of CASES[d]) {
    n++; const at = `${d}: ${c.q}`; for (const k of ['q', 'dx', 'why']) if (!c[k]) bad.push(`${at} has no ${k}`);
    if (seen[c.q]) bad.push(`${at} is also in ${seen[c.q]}`); seen[c.q] = d;
    for (const o of c.ok || []) { if (!DEPTS[o]) bad.push(`${at}: unknown department ${o}`); if (o === d || o === c.sub) bad.push(`${at}: ok repeats ${o}`); } if (new Set(c.ok).size !== (c.ok || []).length) bad.push(`${at}: ok has a double`);
    if (c.sub && !DEPTS[c.sub]) bad.push(`${at}: unknown sub ${c.sub}`); if (d === 'med' && !c.sub && !(c.ok || []).length) bad.push(`${at}: nobody takes it in โหมดยากสุดสุด`);
    if (/[—–;]/.test(c.q + c.why)) bad.push(`${at}: long dash or semicolon`); if ([...c.q.replace(/[\u0e31\u0e34-\u0e3a\u0e47-\u0e4e]/g, '')].length > 52) bad.push(`${at}: long question`);
  }
}
for (const d in DEPTS) { const q = DEPTS[d]; if (!CASES[d]) bad.push('no cases for ' + d); const no = q.no || [], claim = no.filter(s => s.endsWith('*'));
  if (no.length < 3) bad.push(d + ' needs three refusals'); if (no.length === claim.length) bad.push(d + ': every refusal claims something about the patient, add one that is always true'); if (!claim.length !== !q.but) bad.push(d + ': `but` goes with the refusals that end in *'); if (q.base && !DEPTS[q.base]) bad.push(d + ' has an unknown base'); }
if (process.argv[2] === 'list') for (const d in CASES) for (const c of CASES[d]) console.log(`${DEPTS[d].th} | ${c.q} | ${c.dx} | ${c.why} | ${[c.sub, ...(c.ok || [])].filter(Boolean).join(' ')}`);
console.log(`${n} cases in ${Object.keys(CASES).length} departments: ` + Object.keys(CASES).map(d => d + ' ' + CASES[d].length).join(', ')); console.log(bad.length ? bad.join('\n') : 'no problems'); process.exitCode = bad.length ? 1 : 0;
