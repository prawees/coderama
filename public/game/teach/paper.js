/* The teacher's page on paper: a plan for the class (what students should be able to do, how long it takes, every patient with its answer and questions to go on with),
   a sheet to hand out afterwards, and the table that puts patients with the same complaint side by side. All of it comes from the patients themselves.
   It is made to be printed or saved as a PDF by the browser, and to be copied into a course document as plain text. */
(() => {
const CR = window.CR, T = CR.T, { app, hall, el, store, any, isDx, came, said, pic, face, SITE } = T, GD = CR.GUIDE;

/* ---------- side by side ---------- */
const bp = v => String(v || '').split('/').map(Number);
/** vital signs that are out of order, in the order people say them */
const odd = v => { const [s, d] = bp(v.bp), L = []; if (v.hr > 100 || v.hr < 60) L.push('HR ' + v.hr); if (s < 100 || s >= 140 || s - d <= 20) L.push('BP ' + v.bp); if (v.rr > 22 || v.rr < 12) L.push('RR ' + v.rr); if (v.spo2 < 95) L.push(`SpO2 ${v.spo2}%`); if (v.t >= 38 || v.t < 36) L.push('T ' + v.t); return L; };
/** the line of the lab that says most */
const labOf = c => { const L = CR.slip(c).filter(r => r[2] && !/^รอ/.test(r[1])); return (L.some(r => r[3]) ? L.filter(r => r[3]).slice(0, 2) : L.slice(0, 2)).map(r => `${r[0]} ${r[1]}`).join(', ') || 'ปกติ'; };
/** rows that tell patients with the same complaint apart: [{n, cells: [{t, key, dull}]}]. A row stays when it gives somebody away or when at least two of them differ there */
const compare = ids => {
  const P = ids.map(id => CR.DX[id]), isKey = (c, k) => c.key.some(q => q.split('>')[0] === k), rows = [{ n: 'V/S', cells: P.map(c => ({ t: odd(c.vit).join(', ') || 'ปกติ', dull: !odd(c.vit).length })) }];
  for (const k of CR.DXKEYS) { const C = P.map(c => ({ t: c.ex[k] ? c.ex[k][0] : 'ปกติ', key: isKey(c, k), dull: !c.ex[k] })); if (C.some(q => q.key) || new Set(C.filter(q => !q.dull).map(q => q.t)).size > 2) rows.push({ n: [...new Set(P.map(c => CR.dxName(c, k)))].join(' / '), cells: C }); }
  for (const k of CR.DXTESTS) { const C = P.map(c => { const own = k === 'dtx' ? 1 : c.lab && c.lab[k], r = CR.dxLab(c, k); return { t: k === 'dtx' ? String(r.t) : k === 'lab' ? labOf(c) : own ? r.r || r.t : '', key: isKey(c, k), dull: !own || k === 'dtx' && r.t >= 70 && r.t <= 200 || k === 'lab' && labOf(c) === 'ปกติ' }; }); if (C.some(q => q.key)) rows.push({ n: [...new Set(P.map(c => CR.dxName(c, k)))].join(' / '), cells: C }); }
  const tx = (c, f) => { const S = CR.dxSet(c).tx; return f(c).map(k => S[k].n); }; rows.push({ n: 'รักษา', cells: P.map(c => ({ t: tx(c, () => CR.dxNeed(c).map(n => n.k)).join(', แล้ว').replace(/, แล้ว/g, ', ') })), cls: 'rx' }); const bad = P.map(c => tx(c, () => CR.dxSet(c).order.filter(k => CR.dxTx(c, k).cls === 'h'))); if (bad.some(L => L.length)) rows.push({ n: 'อย่าให้', cells: bad.map(L => ({ t: L.join(', '), bad: 1 })) }); return { P, rows };
};
/** the patients that have somebody to be compared with, by set */
const groups = ids => { const G = {}; for (const id of ids) if (isDx(id) && !CR.isOwn(id)) (G[CR.DX[id].set] = G[CR.DX[id].set] || []).push(id); return Object.entries(G).filter(([, L]) => L.length > 1).map(([s, L]) => ({ s: CR.DXSET.find(q => q.id === s), ids: L })); };
/** the table for one set. o.cover = names of the diagnoses are buttons that open one by one */
const grid = (ids, o = {}) => { const { P, rows } = compare(ids); return el('div.gridbox', {}, el('table.grid', {}, el('caption', {}, 'ตัวหนาคือสิ่งที่ชี้ไปที่โรคนั้น'), el('thead', {}, el('tr', {}, el('th', {}), P.map((c, i) => { const h = el('th', {}, o.cover ? '' : el('div.pic', {}, pic(30, 34, o.z || 1.4, () => face(ids[i], 30, 34)))), b = el('b', {}, c.dx); if (o.cover) { const s = el('button.shut', { type: 'button', onclick: () => s.replaceWith(b) }, 'เปิดชื่อ'); h.append(s); } else h.append(b); return h; }))), el('tbody', {}, rows.map(r => el('tr' + (r.cls ? '.' + r.cls : ''), {}, el('th', {}, r.n), r.cells.map(q => el('td' + (q.key ? '.key' : q.dull ? '.dull' : q.bad ? '.bad' : ''), {}, q.t))))))); };

/* ---------- on paper ---------- */
const numbers = ids => { const N = {}; for (const id of ids) for (const k of CR.nlOf(id)) (N[k] = N[k] || []).push(id); return Object.keys(N).sort((a, b) => (/^\d+$/.test(a) ? +a : 999) - (/^\d+$/.test(b) ? +b : 999) || (a < b ? -1 : 1)).map(k => `${CR.nlNo(k)} ${GD.list[k] || ''}`); };
/** the same for students who began in 2567 or later */
const numbers67 = ids => CR.NL.list.filter(t => ids.some(id => t.ids.includes(id))).map(t => `2.2.${t.no} ${t.n}`);
/** where it comes from. A short address is printed in full, a long one lies under the name */
const refs = c => typeof c.ref === 'string' ? [c.ref] : c.ref.map(([n, u]) => { const s = (u || '').replace(/^https?:\/\/(www\.)?/, ''), a = t => el('a', { href: u, target: '_blank', rel: 'noopener' }, t); return !u ? n : s.length < 46 ? el('span', {}, n + ' ', a(s)) : a(n); });
const reader = id => { const s = T.seenBy(id); return s ? `ตรวจแล้วโดย ${s}` : 'ยังไม่มีอาจารย์ตรวจ'; }, tell = (c, k) => CR.DXEX[k] ? CR.dxEx(c, k)[1] : k === 'dtx' ? String(CR.dxLab(c, 'dtx').t) : k === 'lab' ? `${labOf(c)}${CR.dxLab(c, 'lab').r ? ` (${CR.dxLab(c, 'lab').r})` : ''}` : CR.dxLab(c, k).r || CR.dxLab(c, k).t;
/** one patient. full = everything the teacher needs, else what a student takes home */
const sheet = (id, i, full) => {
  const c = any(id), note = (store.get('teach.notes') || {})[id], top = el('header', {}, el('div.pic', {}, pic(36, 41, 1.4, () => face(id, 36, 41))), el('div', {}, el('h2', {}, `${i + 1}. ${said(c)}`), el('p', {}, c.th || '', el('span.dim', {}, `${c.th ? ' ' : ''}${c.name}${c.age ? ' ' + c.age + (typeof c.age === 'number' ? ' ปี' : '') : ''} มาด้วย${came(c)}`))));
  if (!isDx(id)) return el('section.pt', {}, top, full ? [el('h3', {}, 'นักศึกษาเห็น'), el('p', {}, c.say)] : '', el('h3', {}, 'ทำตามลำดับ'), el('ol.steps', {}, c.steps.map(s => el('li', {}, el('div', {}, el('b', {}, s.ok[1]), full ? el('span', {}, 'ตัวลวง: ' + s.no.map(n => `${n[1]} (${n[2]})`).join(', ')) : '')))), note ? [el('h3', {}, 'โน้ตของอาจารย์'), el('p', {}, note)] : '', el('p.keep', {}, c.tip), el('p.small', {}, `อ้างอิง: ${c.ref}${full ? `. ${reader(id)}` : ''}`));
  const S = CR.dxSet(c).tx, keys = c.key.map(k => k.split('>')[0]), need = CR.dxNeed(c), bad = CR.dxSet(c).order.map(k => CR.dxTx(c, k)).filter(t => t.cls === 'h'), more = (c.more || '').split('. ').filter(Boolean), asks = CR.asksOf(id), ex = CR.DXKEYS.filter(k => c.ex[k] || keys.includes(k)), labs = ['dtx', 'lab', 'ekg', 'cxr', 'ct', 'us'].filter(k => k === 'dtx' || k === 'lab' || c.lab && c.lab[k]), nl = CR.nlOf(id);
  const order = el('ol.steps', {}, need.map(n => el('li', {}, el('div', {}, el('b', {}, S[n.k].full), el('span', {}, n.do)))));
  if (!full) return el('section.pt.half', {}, top, el('div.cols', {}, el('div', {}, el('h3', {}, 'สิ่งที่ชี้'), el('ul', {}, keys.map(k => el('li', {}, el('b', {}, CR.dxName(c, k) + ' '), tell(c, k))))), el('div', {}, el('h3', {}, 'ลำดับรักษา'), order)), note ? el('p', {}, el('b', {}, 'โน้ตของอาจารย์ '), note) : '', el('p.keep', {}, c.tip), el('ul', {}, more.concat(CR.toxLine(id) || []).map(t => el('li', {}, t))), el('p.small', {}, 'อ้างอิง: ', refs(c).flatMap((r, j) => j ? ['. ', r] : [r])));
  return el('section.pt', {}, top, CR.goalOf(id) ? el('p', {}, el('b', {}, 'เป้าหมาย '), CR.goalOf(id), nl.length ? el('span.dim', {}, ` (${nl.map(k => CR.nlNo(k)).join(', ')})`) : '') : '', el('h3', {}, 'นักศึกษาเห็น'), el('p', {}, `${c.say} `, el('span.num', {}, `HR ${c.vit.hr}, BP ${c.vit.bp}, RR ${c.vit.rr}, SpO2 ${c.vit.spo2}%, T ${c.vit.t}`)),
    el('div.cols', {}, el('div', {}, el('h3', {}, 'ตรวจแล้วเจอ'), el('ul', {}, ex.map(k => el('li', {}, el('b', {}, CR.dxName(c, k) + (keys.includes(k) ? ' (ชี้) ' : ' ')), CR.dxEx(c, k)[1]))), el('h3', {}, 'ผลตรวจ'), el('ul', {}, labs.map(k => el('li', {}, el('b', {}, CR.dxName(c, k) + (keys.includes(k) ? ' (ชี้) ' : ' ')), k === 'dtx' ? String(CR.dxLab(c, 'dtx').t) : tell(c, k))))),
      el('div', {}, el('h3', {}, 'ลำดับรักษา'), order, bad.length ? [el('h3', {}, 'ให้แล้วแย่ลง'), el('ul', {}, bad.map(t => el('li', {}, el('b', {}, S[t.k].n + ' '), t.say)))] : '', asks.length ? [el('h3', {}, 'ถามต่อในห้อง'), el('dl', {}, asks.flatMap(([q, a]) => [el('dt', {}, q), el('dd', {}, a || '')]))] : '')),
    note ? [el('h3', {}, 'โน้ตของอาจารย์'), el('p', {}, note)] : '', el('p.keep', {}, c.tip), el('ul', {}, more.concat(c.after || [], CR.toxLine(id) || []).map(t => el('li', {}, t))), el('p.small', {}, 'อ้างอิง: ', refs(c).flatMap((r, j) => j ? ['. ', r] : [r]), `. ${reader(id)}`));
};
const nameOf = ids => { const s = CR.DXSET.find(q => q.ids.join() === ids.join()); return s ? `${s.n} ${s.ids.length} คน` : ids.length === 1 ? said(any(ids[0])) : `คนไข้ ${ids.length} คน`; };
/** what happens in the room minute by minute: [from, to, what] */
const clock = (ids, secs, G) => {
  let m = 0; const one = Math.max(2, Math.round((secs + 110) / 60)), at = (n, what) => { const r = [m, m + n, what]; m += n; return r; };
  return [at(5, 'เปิดห้อง นักศึกษาสแกน QR ใส่ชื่อเล่น อธิบายกติกา ซ้อมกับพี่บ๊อบ'), ...ids.map((id, i) => at(one, `คนที่ ${i + 1} ${came(any(id))}${said(any(id)) === came(any(id)) ? '' : `: ${said(any(id))}`}`)),
    at(G.length ? 6 : 3, `${G.length ? 'ตารางเทียบ สรุปสิ่งที่แยกโรค ' : ''}ประกาศผล ให้นักศึกษาดูสรุปของตัวเองในมือถือ`)];
};
const cmpPage = G => G.map(g => el('section.cmp', {}, el('h2', {}, `เทียบกัน: ${g.s.n}`), grid(g.ids)));
const plan = (ids, secs) => {
  const G = groups(ids), goals = [...new Set(ids.map(CR.goalOf).filter(Boolean))], nl = numbers(ids), n67 = numbers67(ids);
  return [
    el('section.front', {}, el('p.small', {}, `Code Rama, ${SITE}/teach`), el('h1', {}, `แผนการสอน: ${nameOf(ids)}`), el('p', {}, 'นักศึกษาตรวจ ส่ง lab และรักษาคนไข้คนเดียวกันพร้อมกันทั้งห้อง ไม่มีใครบอกว่าเป็นโรคอะไร แล้วคุยกันจากสิ่งที่ทั้งห้องทำจริง'),
      el('h3', {}, 'จบคาบแล้วทำอะไรได้'), el('ol.goals', {}, goals.map(g => el('li', {}, g)), G.length ? el('li', {}, 'แยกโรคที่มาด้วยอาการเดียวกันได้ จากการตรวจและ lab ที่เลือกเอง') : ''),
      nl.length || n67.length ? [el('h3', {}, 'ตรงกับเกณฑ์แพทยสภา'), nl.length ? el('p', {}, el('b', {}, 'ประกาศ 12/2555 '), nl.join(', ')) : '', n67.length ? el('p', {}, el('b', {}, 'ประกาศ 4/2567 '), n67.join(', ')) : '', el('p.small', {}, 'ประกาศ 4/2567 ใช้กับผู้เข้าเรียนตั้งแต่ปีการศึกษา 2567 ก่อนหน้านั้นใช้ 12/2555. หมวด 2.2 ภาวะฉุกเฉินเป็น 50 จาก 250 ข้อของข้อสอบส่วนที่หนึ่งตั้งแต่ 1 มกราคม 2570 ราว 70% ถามการรักษา (ศรว. 2/2569)')] : '',
      el('h3', {}, 'ลำดับในคาบ'), el('p', {}, `แต่ละคน: รักษา ${secs} วินาที ${ids.some(isDx) ? 'โหวตว่าเป็นโรคอะไร ดูว่าทั้งห้องทำอะไร ถ้าเสียงแตกให้คุยกันแล้วโหวตใหม่' : 'ดูว่าทั้งห้องเลือกอะไร'} แล้วเฉลยและถามต่อ`), el('table.plain', {}, el('tbody', {}, clock(ids, secs, G).map(([m, n, what]) => el('tr', {}, el('th.num', {}, `นาทีที่ ${m}-${n}`), el('td', {}, what))))),
      el('h3', {}, 'สิ่งที่ต้องมี'), el('p', {}, 'จอหรือ projector ที่เปิดเว็บได้ อินเทอร์เน็ต มือถือคนละเครื่องหรือกลุ่มละเครื่อง ห้องเกิน 100 คนให้ส่วนหนึ่งใช้เน็ตมือถือ ถ้าไม่มีมือถือใช้แบบจอเดียวได้'),
      el('h3', {}, 'วัดผล'), el('p', {}, 'ดาวน์โหลดคะแนนรายคนและรายคนไข้ได้ เห็นสัดส่วนที่ตอบถูกก่อนและหลังคุยกัน สิ่งที่พลาดบ่อย และความเห็นท้ายคาบแบบไม่มีชื่อ เหมาะกับการประเมินระหว่างเรียน ไม่ควรใช้ตัดเกรด')),
    cmpPage(G), ids.map((id, i) => sheet(id, i, true))];
};
const give = ids => { const G = groups(ids); return [el('section.front.slim', {}, el('p.small', {}, `Code Rama, ${SITE}`), el('h1', {}, `สรุป: ${nameOf(ids)}`), ids.some(isDx) ? el('p', {}, 'ทำซ้ำเองได้ที่ ', el('a', { href: T.homeLink(ids) }, T.homeLink(ids).replace(/^https?:\/\//, ''))) : ''), cmpPage(G), ids.map((id, i) => sheet(id, i, false))]; };
/** o.kind plan or give, o.secs, o.back what the button that closes it does */
const paper = (ids, o = {}) => {
  let kind = o.kind || 'plan'; const secs = o.secs || 120, body = el('article'), tabs = el('div.secs', { role: 'group', 'aria-label': 'แบบไหน' }), close = () => { hall.hidden = true; hall.className = ''; hall.replaceChildren(); app.hidden = false; scrollTo(0, y); if (o.back) o.back(); }, y = scrollY;
  const draw = () => { tabs.replaceChildren(...[['plan', 'ของอาจารย์'], ['give', 'แจกนักศึกษา']].map(([k, n]) => el('button', { type: 'button', 'aria-pressed': String(k === kind), onclick: () => { kind = k; draw(); } }, n))); body.replaceChildren(...(kind === 'plan' ? plan(ids, secs) : give(ids)).flat(9).filter(q => q && q.nodeType)); document.title = `${kind === 'plan' ? 'แผนการสอน' : 'สรุป'} ${nameOf(ids)}`; };
  app.hidden = true; hall.hidden = false; hall.className = 'paper'; hall.replaceChildren(el('div.tools', {}, el('button.txt', { type: 'button', onclick: () => { document.title = 'Code Rama สำหรับอาจารย์'; close(); } }, 'กลับ'), tabs, el('button.go', { type: 'button', onclick: () => print() }, 'พิมพ์ หรือบันทึกเป็น PDF')), body); draw(); scrollTo(0, 0);
};
Object.assign(T, { paper, grid, compare, groups, nameOf, odd, labOf });
})();
