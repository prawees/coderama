/* Patients that a teacher wrote (teach/make.js). They live on the server as plain facts (room.php cuts them to size), come along with a room or a homework link,
   and become patients like the ones in data/dx.js here. Nothing in them is ever run or put into a page as markup: everything is drawn as text.

   A fact sheet: {id, name, age, cc, say, vit, ex: {eyes: [tag, sentence, picture]}, lab: {dtx, lab: {v, x, r}, ekg/cxr/ct/us: {t, r, p}}, key: ['eyes'],
   tx: ten of {n, full, tool, cls: n f u h, o: its place, sup, do, say, mon}, dd: names to vote for, right: which of them it is, dx, th, tip, more, after, ref, goal, asks, by_t,
   base: the patient whose face and clothes it borrows, face: how ill that person looks (CR.DXST), at, by} */
(() => {
const CR = window.CR, G = CR.G, EX = ['ask', 'eyes', 'mouth', 'lung', 'heart', 'belly', 'skin', 'limb'], clone = o => JSON.parse(JSON.stringify(o || {}));
CR.isOwn = id => /^u_([0-9a-f]{8}|draft)$/.test(id);   // strict: u_g6pd and its set belong to the game (data/dx2.js)
const make = q => {
  if (!q || !CR.isOwn(q.id || '') || !q.name || !Array.isArray(q.tx) || !Array.isArray(q.key)) return null; const b = CR.DX[q.base] || CR.DX.s_op, tx = {}, pool = {}, order = [], F = (b.look || {}).sex === 'F', st = CR.DXST[q.face] ? CR.DXST[q.face][1] : b.st;
  q.tx.forEach((t, i) => { const k = 't' + i; order.push(k); pool[k] = { k, n: t.n, full: t.full || t.n, tool: CR.toolHas(t.tool) ? t.tool : 'iv', c: t.cls === 'n' ? 'u' : t.cls, say: t.say || (t.cls === 'n' ? 'ให้แล้ว ดีขึ้นค่ะ' : 'ให้แล้วค่ะ'), mon: t.mon }; if (t.cls === 'n') { tx[k] = { n: t.o || 0, do: t.do || t.full || t.n, say: pool[k].say, mon: t.mon }; if (t.sup) tx[k].sup = 1; } });
  const beat = ['hyper', 'af', 'vt', 'chb'].find(k => ((q.lab || {}).ekg || {})[k]), last = beat && Object.values(tx).sort((a, b) => (b.n || 0) - (a.n || 0))[0]; if (last) last.mon = Object.assign({}, last.mon, { ecg: 'nsr' });
  const by = q.by === 'self' ? { n: 'คนไข้', l: b.look, bg: '#ffffff' } : CR.DXBY[q.by] || (b.by && b.by.n ? b.by : CR.DXBY.daughter);
  return { id: q.id, own: q, set: q.id, S: { id: q.id, n: q.cc, sub: 'เคสของอาจารย์', by: [], tx: pool, order, ids: [q.id], dd: (q.dd || []).map((n, i) => ({ id: i === q.right ? q.id : '', n: n.replace('~', ''), cut: n.includes('~') ? n.replace('~', '-~').split('~') : undefined })) },
    at: ['resus', 'korat', 'lovely', 'labor'].includes(q.at) ? q.at : 'resus', who: 'ann', kg: 60, name: q.name, age: q.age, look: b.look, st: clone(st), by, cc: q.cc, say: q.say, vit: Object.assign({}, q.vit, beat ? { ecg: beat } : null), dx: q.dx, th: q.th || '', ex: q.ex || {}, lab: q.lab || {}, key: q.key, tx,
    bye: q.bye || (F ? 'ขอบคุณค่ะหมอ' : 'ขอบคุณครับหมอ'), after: q.after || '', tip: q.tip || '', more: q.more || '', ref: q.ref && q.ref.length ? q.ref : [[q.by_t ? 'เคสของ ' + q.by_t : 'เคสของอาจารย์ผู้สอน', '']], by_t: q.by_t || '', goal: q.goal || '', asks: q.asks && q.asks.length ? q.asks : undefined, nl: q.nl || [], dep: q.dep || [], sym: q.sym || [] };
};
/** pack = what the server sends (base64 of a list), or the list itself. Gives back the patients, and knows them from now on */
CR.ownIn = pack => { let L = pack; if (typeof pack === 'string') try { L = JSON.parse(CR.un64(pack)); } catch (_) { L = []; } return (Array.isArray(L) ? L : []).map(make).filter(c => c && (CR.DX[c.id] = c)); };
/** patients that a link asks for. u_draft is the one that is being written in this browser (teach/make.js) */
CR.ownFetch = async ids => { if (ids.includes('u_draft')) try { const d = JSON.parse(localStorage.getItem('coderama.teach.draft')); CR.ownIn([Object.assign({}, d.q, { id: 'u_draft' })]); } catch (_) {} const L = ids.filter(id => CR.isOwn(id) && id !== 'u_draft'); if (L.length) try { CR.ownIn((await CR.roomCall({ a: 'case', ids: L.join() }, 1)).own); } catch (_) {} };
/** any patient as a fact sheet, to start one's own from */
CR.ownOut = id => {
  const c = CR.DX[id]; if (c.own) return Object.assign(clone(c.own), { id: undefined }); const S = CR.dxSet(c), T = S.order.map(k => { const t = CR.dxTx(c, k), p = S.tx[k], q = { n: p.n, full: p.full, tool: p.tool, cls: t.cls, say: t.say }; if (t.mon) { q.mon = clone(t.mon); delete q.mon.ecg; delete q.mon.o; } if (t.cls === 'n') Object.assign(q, { o: t.n || 0, sup: t.sup ? 1 : 0, do: t.do }); return q; }), L = clone(c.lab);
  if (L.lab) L.lab = { v: L.lab.v || {}, x: L.lab.x || [], r: L.lab.r || '' }; const v = clone(c.vit); delete v.ecg; delete v.o; const D = S.dd.map(d => d.cut ? d.cut.join('~').replace('-~', '~') : d.n), by = Object.keys(CR.DXBY).find(k => CR.DXBY[k] === c.by) || 'daughter';
  return { name: c.name, age: c.age, cc: c.cc, say: c.say, base: c.id, face: '', at: c.at, by, vit: v, ex: clone(c.ex), lab: L, key: [...new Set(c.key.map(k => k.split('>')[0]))], tx: T, dd: D, right: S.dd.findIndex(d => d.id === c.id), dx: c.dx, th: c.th, tip: c.tip, more: c.more, after: c.after, bye: c.bye, ref: clone(c.ref), goal: CR.goalOf ? CR.goalOf(id) : '', asks: CR.asksOf ? clone(CR.asksOf(id)) : [], nl: CR.nlOf ? CR.nlOf(id).slice() : [], dep: [], sym: [] };
};
/** what does not fit the narrowest phone or is missing: [[field, words]]. The same measures as scripts/siren/dxcheck.js */
CR.ownCheck = q => {
  const out = [], sm = G.sm, add = (f, t) => out.push([f, t]), rows = (f, t, w, n) => { if (t && G.wrap(t, w, true, sm).length > n) add(f, `ยาวไป มือถือมีที่แค่ ${n} บรรทัด`); }, line = (f, t, w) => { if (t && G.tw(t, true, sm) > w) add(f, 'ยาวไปสำหรับป้ายบนมือถือ'); };
  for (const [k, n] of [['name', 'ใส่ชื่อคนไข้'], ['cc', 'ใส่อาการที่มา'], ['say', 'ใส่ประโยคแรกที่ได้ยิน'], ['dx', 'ใส่ชื่อโรค'], ['tip', 'ใส่สิ่งที่อยากให้จำ']]) if (!q[k]) add(k, n); rows('say', q.say, 136, 2); rows('tip', q.tip, 164, 3);
  for (const k of EX) { const e = (q.ex || {})[k]; if (!e || !e[1]) continue; rows('ex.' + k, e[1], 136, 2); if (!e[0]) add('ex.' + k, 'ใส่คำสั้นๆ สำหรับป้าย'); else line('ex.' + k, e[0], 47); } if (!((q.ex || {}).ask || [])[1]) add('ex.ask', 'ใส่ประวัติด้วย');
  for (const k of ['ekg', 'cxr', 'ct', 'us']) { const e = (q.lab || {})[k]; if (e && e.t) rows('lab.' + k, e.t, 162, 2); } const need = q.tx.filter(t => t.cls === 'n');
  q.tx.forEach((t, i) => { if (!t.n) add('tx.' + i, 'ต้องมีครบ 10 ปุ่ม'); line('tx.' + i, t.n, 78); rows('tx.' + i, t.say, 136, 2); if (t.cls === 'n' && !t.do) add('tx.' + i, 'ใส่ขนาดหรือวิธีให้'); }); if (!need.length) add('tx', 'เลือกอย่างน้อยหนึ่งอย่างที่จำเป็น'); if (!(q.key || []).length) add('key', 'เลือกสิ่งที่ชี้อย่างน้อยหนึ่งอย่าง');
  for (const k of q.key || []) if (EX.includes(k) ? !((q.ex || {})[k] || [])[1] : k !== 'dtx' && k !== 'lab' && !((q.lab || {})[k] || {}).t) add('key', `${CR.DXN[k]} เป็นตัวชี้ แต่ยังไม่ได้เขียนว่าเจออะไร`); const D = (q.dd || []).filter(Boolean); if (D.length < 4) add('dd', 'ใส่ชื่อโรคให้เลือกอย่างน้อย 4 ชื่อ'); if (!(q.dd || [])[q.right]) add('dd', 'เลือกว่าชื่อไหนคือคำตอบ'); D.forEach(n => { const [L, b, z] = G.tight(n.replace('~', ''), 79, n.includes('~') ? n.replace('~', '-~').split('~') : undefined); if (L.length > 2 || L.some(l => G.tw(l, b, z) > 79) || z < sm) add('dd', `${n.replace('~', '')} ยาวไปสำหรับปุ่ม${n.includes('~') ? '' : ' ใส่ ~ ตรงที่ตัดบรรทัดได้'}`); }); if (new Set(D).size !== D.length) add('dd', 'มีชื่อซ้ำกัน'); return out;
};
})();
