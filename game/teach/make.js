/* A teacher's own patient: start from one that is close, change what is different, try it as a student would, keep it (room.php: keep) and hand it on with a link.
   What is being written stays in the browser until it is kept, so a closed tab loses nothing. What does not fit a phone is said while typing (CR.ownCheck in js/own.js).
   Somebody who has the patient in words already can let any chat assistant turn it into the sheet and paste that in.
   Pictures come from the game's own drawings. None can be sent in: a photo could show a real person. */
(() => {
const CR = window.CR, G = CR.G, T = CR.T, { app, hall, el, store, pic, said, came, btn, copyBtn, clone, face, HOST, own } = T, EX = ['ask', 'eyes', 'mouth', 'lung', 'heart', 'belly', 'skin', 'limb'], DOCS = ['ekg', 'cxr', 'ct', 'us'], LAB = Object.keys(CR.DXLABN);

/* ---------- the pictures there are ---------- */
const PICS = {
  eyes: [['ปกติ', { p: [3, 3] }], ['เล็ก', { p: [1, 1] }], ['เล็ก น้ำตาไหล', { p: [1, 1], tear: 1 }], ['โต หดช้า', { p: [6, 6], slow: 1 }], ['โต ไม่หด', { p: [6, 6], fix: 1 }], ['ขวาโต หดช้า', { p: [5, 3], slowR: 1 }], ['ซ้ายโต หดช้า', { p: [3, 5], slowL: 1 }], ['ตาลอยขึ้นบน', { p: [5, 5], up: 1 }], ['กลัวแสง', { p: [3, 3], shy: 1 }], ['ตาแดง', { p: [4, 4], red: 1, tear: 1 }], ['หนังตาตก', { p: [4, 4], lid: 1 }], ['ซีด', { p: [3, 3], pale: 1 }], ['ตาโปน', { p: [3, 3], bulge: 1 }], ['เห็นเป็นหิมะ', { p: [6, 6], slow: 1, snow: 1 }]],
  mouth: [['ปกติ', {}], ['แห้ง', { dry: 1 }], ['น้ำลายฟูม', { foam: 1 }], ['กัดลิ้น เลือดออก', { blood: 1 }], ['ฟองปนเลือด', { blood: 1, foam: 1 }], ['แผลไหม้', { burn: 1 }], ['ปากบวม', { swell: 1 }], ['เสมหะชมพู', { pink: 1 }], ['กลืนไม่ได้', { drool: 1 }], ['มุมปากซ้ายตก', { droop: 1 }], ['ริมฝีปากชมพูจัด', { pinklip: 1 }], ['ฟันผุ', { tooth: 1 }]],
  lung: [['ปกติ', { s: 'clear' }], ['crepitation ทั่ว', { s: 'crep' }], ['crepitation ล่าง', { s: 'base' }], ['crepitation ขวาล่าง', { s: 'rll' }], ['wheeze', { s: 'wheeze' }], ['ครืดคราด', { s: 'coarse' }], ['ซ้ายเงียบ', { s: 'left0' }], ['ขวาเงียบ', { s: 'right0' }], ['ขวาล่างเบา', { s: 'rdull' }], ['หอบลึก', { s: 'deep' }], ['หายใจช้า', { s: 'slow' }], ['หายใจตื้น', { s: 'shallow' }]],
  heart: [['ปกติ', {}], ['JVP โป่ง', { jvp: 1 }], ['JVP โป่ง เสียงเบา', { jvp: 1, muf: 1 }], ['JVP โป่ง หลอดลมเอียง', { jvp: 1, trach: 1 }], ['คอโต', { goit: 1 }]],
  belly: [['ปกติ', {}], ['เจ็บลิ้นปี่', { tender: 'epi' }], ['เจ็บใต้ชายโครงขวา', { tender: 'ruq' }], ['เจ็บท้องน้อย', { tender: 'low' }], ['เคาะเอวเจ็บ', { tender: 'flank' }], ['เจ็บทั่ว', { tender: 'all' }], ['อืด', { dist: 1 }], ['ตั้งครรภ์', { preg: 1 }]],
  skin: [['ปกติ', {}], ['เหงื่อแตก', { sweat: 1 }], ['ร้อน', { hot: 1 }], ['ร้อน เหงื่อ', { hot: 1, sweat: 1 }], ['เย็น เหงื่อ', { cold: 1, sweat: 1, crt: 4 }], ['เย็น CRT ช้า', { cold: 1, crt: 4 }], ['แห้ง CRT 3 วิ', { dry: 1, crt: 3 }], ['ลมพิษ', { hives: 1 }], ['จุดเลือดออก', { pete: 1 }], ['ร้อน จุดเลือดออก', { hot: 1, pete: 1 }], ['ชมพู', { pink: 1 }], ['ขาบวมกดบุ๋ม', { edema: 1 }], ['หัวโน', { bump: 1 }], ['รอยเขี้ยว', { fang: 1 }], ['แผ่นแปะ 1 แผ่น', { patch: 1 }], ['แผ่นแปะ 3 แผ่น', { patch: 3 }], ['คราบสารเคมี', { stain: '#3fa7a0' }], ['เหรียญดำ', { coin: 1 }]],
  limb: [['ปกติ', {}], ['อ่อนแรงทั้งตัว', { flop: 1 }], ['ซ้ายอ่อนแรง', { weak: 'L' }], ['ขวาอ่อนแรง', { weak: 'R' }], ['กล้ามเนื้อเต้น', { fas: 1 }], ['เกร็งกระตุก', { jerk: 'both' }], ['ซ้ายกระตุก', { jerk: 'L' }], ['ขวากระตุก', { jerk: 'R' }], ['มือสั่น', { tremor: 1 }], ['reflex ไว', { dtr: 3 }], ['คอแข็ง', { neck: 1 }], ['ขาบวม', { edema: 1 }], ['เส้นฟอกไต', { fist: 1 }]],
  ekg: [['sinus ตาม rate', {}], ['STEMI ผนังล่าง', { mi: 1 }], ['STEMI ผนังหน้า', { ant: 1 }], ['AF', { af: 1 }], ['VT', { vt: 1 }], ['Complete AV block', { chb: 1 }], ['QRS กว้าง', { wide: 1 }], ['QT ยาว', { lqt: 1 }], ['hyperkalemia', { hyper: 1 }], ['U wave', { u: 1 }], ['low voltage', { low: 1 }]],
  cxr: [['ปกติ', 'ok'], ['ปอดโป่ง', 'hyper'], ['Tension pneumothorax ซ้าย', 'tpx'], ['Pulmonary edema', 'edema'], ['ขาวสองข้าง หัวใจไม่โต', 'edema0'], ['ฝ้าชายปอดสองข้าง', 'base'], ['ฝ้ากลีบล่างขวา', 'rll'], ['น้ำในช่องปอดขวา', 'eff'], ['หัวใจโต', 'globe']],
  ct: [['ปกติ', 'ok'], ['Subdural ขวา', 'sdh'], ['Epidural ขวา', 'edh'], ['เลือดออกในสมองซ้าย', 'ich'], ['SAH', 'sah'], ['สมองขาดเลือดซ้าย', 'mca']],
  us: [['หัวใจปกติ', 'ok'], ['น้ำรอบหัวใจ', 'eff'], ['RV โต', 'rv'], ['IVC แฟบ', 'flat'], ['น้ำในท้อง', 'ff'], ['B-line', 'bline'], ['ไม่มี lung sliding', 'slide'], ['น้ำในช่องปอด', 'pleff'], ['ตับ ถุงน้ำดีปกติ', 'liver']],
};
const BY = Object.entries(CR.DXBY).map(([k, b]) => [k, b.n]), LOOK = Object.entries(CR.DXST).map(([k, v]) => [k, v[0]]), CLS = [['n', 'จำเป็น'], ['f', 'ให้ได้ ไม่เสียหาย'], ['u', 'ไม่ช่วย'], ['h', 'แย่ลง']], TURN = [['1', 'ลำดับ 1'], ['2', 'ลำดับ 2'], ['3', 'ลำดับ 3'], ['4', 'ลำดับ 4'], ['0', 'เมื่อไรก็ได้'], ['s', 'ให้ก่อนตรวจครบได้']];
const TOOLS = [...new Set(CR.DXSET.flatMap(s => s.order.map(k => s.tx[k].tool)))];

/* ---------- the sheet that is open ---------- */
/* M = {q: the sheet, id, key: once it was kept, clean: nothing changed since} */
let M = null, wait = 0;
const same = (a, b) => JSON.stringify(a || {}) === JSON.stringify(b || {}), get = p => p.split('.').reduce((o, k) => o === undefined || o === null ? undefined : o[k], M.q);
const put = (p, v) => { const K = p.split('.'), l = K.pop(); let o = M.q; for (const k of K) { if (o[k] === undefined || o[k] === null) o[k] = {}; o = o[k]; } if (v === undefined) delete o[l]; else o[l] = v; touch(); };
const touch = () => { M.clean = false; clearTimeout(wait); wait = setTimeout(check, 300); };
/** the sheet as a patient of the game. What is still missing is made up, so there is something to draw */
const body = () => CR.ownIn([Object.assign({}, M.q, { id: 'u_draft', name: M.q.name || '?' })])[0];
const check = () => {
  if (!M) return; store.set('teach.draft', { q: M.q, id: M.id, key: M.key, clean: M.clean, at: Date.now() }); const bad = CR.ownCheck(M.q); hall.querySelectorAll('.err').forEach(e => e.remove());
  for (const [f, t] of bad) { const w = hall.querySelector(`[data-f="${f}"]`); if (w) w.append(el('em.err', {}, t)); } side(bad);
};
const jump = f => { const w = hall.querySelector(`[data-f="${f}"]`); if (!w) return; w.scrollIntoView({ block: 'center', behavior: 'smooth' }); const i = w.querySelector('input,textarea,select'); if (i) i.focus({ preventScroll: true }); };
const side = bad => {
  const c = body(), box = hall.querySelector('.mkside'); if (!box) return; const seen = new Set(), L = bad.filter(([f]) => !seen.has(f) && seen.add(f)), name = f => ({ name: 'ชื่อ', cc: 'อาการที่มา', say: 'ประโยคแรก', dx: 'ชื่อโรค', tip: 'จำไว้', tx: 'รักษา', key: 'ตัวชี้', dd: 'โหวต' })[f] || (f.startsWith('tx.') ? `ปุ่มรักษาที่ ${+f.slice(3) + 1}` : CR.DXN[f.split('.')[1]] || f);
  box.replaceChildren(...[c ? pic(84, 96, 1.6, () => { G.rect(0, 0, 84, 96, '#a9d8d6'); CR.bust(G.g, c.look, { face: (c.st || {}).face, tint: (c.st || {}).tint }, 0, 0, 84, 96, 1.75); }) : '', el('h3', {}, L.length ? `ยังขาด ${L.length} จุด` : 'ครบแล้ว บันทึกได้'), L.length ? el('ul', {}, L.slice(0, 8).map(([f, t]) => el('li', {}, btn(name(f), () => jump(f)), ' ', t))) : el('p.dim', {}, 'ลองเล่นเองหนึ่งรอบก่อนใช้สอน')].filter(Boolean));
};

/* ---------- boxes ---------- */
/** a box that writes to place p of the sheet. o.rows = high, o.max = letters, o.n = a number, o.ph = what it says when empty */
const box = (p, label, o = {}) => { const v = o.v !== undefined ? o.v : get(p), val = v === undefined || v === null ? '' : String(v), e = el(o.rows ? 'textarea' : 'input', Object.assign({ 'aria-label': label, maxlength: o.max || 120, placeholder: o.ph, rows: o.rows, inputmode: o.n ? 'decimal' : undefined }, o.rows ? {} : { type: 'text', value: val }), o.rows ? val : ''); e.oninput = () => { const t = e.value.trim(); if (o.fn) return o.fn(e.value); put(p, o.n ? t === '' ? undefined : isNaN(+t.replace(',', '.')) ? t : +t.replace(',', '.') : e.value); }; return e; };
const line = (p, label, o) => el('label.f', { 'data-f': p }, el('span', {}, label), box(p, label, o)), pick = (L, now, fn, label) => { const s = el('select', { 'aria-label': label, onchange: () => fn(s.value) }, L.map(([k, n]) => el('option', { value: k, selected: k === now }, n))); return s; };
const tick = k => { const i = el('input', { type: 'checkbox', checked: M.q.key.includes(k), onchange: () => { M.q.key = M.q.key.filter(z => z !== k); if (i.checked) { if (M.q.key.length > 3) { i.checked = false; return; } M.q.key.push(k); } touch(); } }); return el('label.mark', { title: 'สิ่งที่ชี้ไปที่โรค ควรดูก่อนรักษา เลือกได้ 4 อย่าง' }, i, 'ตัวชี้'); };
/** a picture that opens a row of others to choose from. draw(value) paints one, now() is the present one, set(value) takes another */
const chooser = (L, now, set, draw, alt) => {
  const row = el('div.picks', { hidden: true }), b = el('button.thumb', { type: 'button', 'aria-label': `เลือกภาพ ${alt}`, 'aria-expanded': 'false', onclick: () => { row.hidden = !row.hidden; b.setAttribute('aria-expanded', String(!row.hidden)); if (!row.hidden && !row.firstChild) fill(); } }), show = () => b.replaceChildren(draw(now()));
  const fill = () => row.replaceChildren(...L.map(([t, v]) => el('button', { type: 'button', 'aria-pressed': String(same(v, now())), onclick: () => { set(typeof v === 'object' ? clone(v) : v); show(); fill(); row.hidden = true; b.setAttribute('aria-expanded', 'false'); } }, draw(v), el('span', {}, t)))); show(); return { b, row, show };
};
/** what somebody finds who looks at place k: a word for the label, a sentence, a picture */
const exRow = k => {
  const N = CR.DXEX[k], e = () => M.q.ex[k], set = (i, v) => { const o = e() || ['', '', clone(N[2] || {})]; o[i] = v; if (!o[0].trim() && !o[1].trim()) { delete M.q.ex[k]; if (i === 2) M.q.ex[k] = o; } else M.q.ex[k] = o; touch(); }, v = e() || ['', '', {}];
  const ch = k === 'ask' ? null : chooser(PICS[k], () => (e() || N)[2] || {}, f => { const old = (e() || [])[2] || {}; if (k === 'mouth' && old.smell) f.smell = old.smell; set(2, f); }, f => pic(66, 60, 1.25, () => CR.lens(Object.assign({}, body(), { ex: { [k]: ['', '', f] } }), k, 0, 0, 66, 60, 2.2, 0)), CR.DXN[k]);
  const who = k === 'ask' ? el('div.thumb', {}, pic(66, 60, 1.25, () => { const b = (body() || {}).by || {}; G.rect(0, 0, 66, 60, b.bg || '#fff'); CR.bust(G.g, b.l || body().look, { face: { eyes: 'open', mouth: 'o' } }, 0, 0, 66, 60, 1.1); })) : ch.b;
  return el('div.ex', { 'data-f': 'ex.' + k }, who, el('div.in2', {}, el('div.hd', {}, el('b', {}, CR.DXN[k]), box('', `${CR.DXN[k]} คำสั้นๆ`, { v: v[0], max: 16, ph: k === 'ask' ? 'คำสั้นๆ เช่น กินยาเกิน' : N[0], fn: t => set(0, t) }), tick(k)), box('', `${CR.DXN[k]} เต็มๆ`, { v: v[1], max: 130, rows: 2, ph: k === 'ask' ? 'ญาติเล่าว่าอะไร เขียนเหมือนคนพูด' : 'ปกติ: ' + N[1], fn: t => set(1, t) }),
    k === 'eyes' ? el('div.small', {}, 'pupil ขวา', box('', 'pupil ขวา', { v: ((e() || N)[2].p || [3, 3])[0], n: 1, fn: t => { const f = clone((e() || N)[2]); f.p = [+t || 3, (f.p || [3, 3])[1]]; set(2, f); ch.show(); } }), 'ซ้าย', box('', 'pupil ซ้าย', { v: ((e() || N)[2].p || [3, 3])[1], n: 1, fn: t => { const f = clone((e() || N)[2]); f.p = [(f.p || [3, 3])[0], +t || 3]; set(2, f); ch.show(); } }), 'mm') : k === 'mouth' ? el('div.small', {}, 'กลิ่น', box('', 'กลิ่น', { v: ((e() || N)[2] || {}).smell, max: 12, ph: 'ไม่มี', fn: t => { const f = clone((e() || N)[2]); if (t.trim()) f.smell = t.trim(); else delete f.smell; set(2, f); ch.show(); } })) : ''), ch ? ch.row : '');
};
/** a sheet of results, drawn large and shown small */
const small = fn => { const c = pic(180, 118, 1, fn); c.style.width = '92px'; c.style.height = 'auto'; return c; };
/** a film or a strip: what one sees, what it means, the picture */
const docRow = k => {
  const N = CR.DXLAB[k], film = k !== 'ekg', e = () => M.q.lab[k], set = o => { const n = Object.assign({}, e() || { t: '' }, o); if (!(n.t || '').trim() && !(n.r || '').trim() && o.t !== undefined) delete M.q.lab[k]; else M.q.lab[k] = n; touch(); }, FL = PICS.ekg.slice(1).map(q => Object.keys(q[1])[0]);
  const ch = chooser(PICS[k], () => film ? (e() || {}).p || 'ok' : Object.fromEntries(FL.filter(f => (e() || {})[f]).map(f => [f, 1])), v => { if (film) return set({ p: v }); const o = e() || { t: `rate ${M.q.vit.hr || 90}` }; FL.forEach(f => delete o[f]); M.q.lab.ekg = Object.assign(o, v); touch(); }, v => small(() => CR.doc(Object.assign({}, body(), { lab: { [k]: Object.assign({ t: (e() || {}).t || '' }, film ? { p: v } : v) } }), k, 0, 0, 180, 118, 9)), CR.DXN[k]);
  return el('div.ex.doc', { 'data-f': 'lab.' + k }, ch.b, el('div.in2', {}, el('div.hd', {}, el('b', {}, CR.DXN[k]), tick(k)), box('', `${CR.DXN[k]} เห็นอะไร`, { v: (e() || {}).t, max: 90, ph: film ? 'ปกติ: ' + N.t : `ที่เห็น เช่น rate ${M.q.vit.hr || 90} QRS กว้าง`, fn: t => { set({ t }); if (k === 'ekg') ch.show(); } }), box('', `${CR.DXN[k]} แปลว่าอะไร`, { v: (e() || {}).r, max: 130, ph: 'แปลผล เปิดให้ดูหลังเฉลย', fn: r => set({ r }) })), ch.row);
};
const labBox = () => {
  const L = M.q.lab.lab = Object.assign({ v: {}, x: [], r: '' }, M.q.lab.lab); while (L.x.length < 4) L.x.push(['', '']);
  return el('div.labs', {}, el('div.hd', {}, el('b', {}, 'DTX'), box('lab.dtx', 'DTX', { max: 6, n: 1, ph: '108' }), tick('dtx')), el('div.hd', {}, el('b', {}, 'Lab'), el('span.dim', {}, 'เว้นไว้คือปกติ'), tick('lab')), el('div.vals', {}, LAB.map(k => el('label', {}, el('span', {}, k), box('', k, { v: L.v[k], max: 16, ph: CR.DXLABN[k], fn: t => { if (t.trim()) L.v[k] = t.trim(); else delete L.v[k]; touch(); } })))),
    el('p.dim', {}, 'ค่าที่สั่งเพิ่มเฉพาะคนนี้'), el('div.pairs', {}, L.x.slice(0, 4).map((r, i) => el('div', {}, box('', `ชื่อ lab ${i + 1}`, { v: r[0], max: 24, ph: ['Paracetamol', 'pCO2', 'COHb', 'Troponin'][i], fn: t => { r[0] = t; touch(); } }), box('', `ค่า ${i + 1}`, { v: r[1], max: 16, ph: ['เช่น 180 mcg/mL', '', '', ''][i], fn: t => { r[1] = t; touch(); } })))), box('lab.lab.r', 'แปลผล lab', { max: 160, ph: 'แปลผล เช่น High anion gap metabolic acidosis' }));
};
/** one of the ten buttons */
const txRow = i => {
  const t = M.q.tx[i], row = el('div.tx', { 'data-f': 'tx.' + i }), ch = chooser(TOOLS.map(k => ['', k]), () => t.tool, v => { t.tool = v; touch(); }, k => pic(30, 30, 1.4, () => G.img(CR.tool(k), 0, 0)), `ปุ่มที่ ${i + 1}`), extra = el('div.more2'), vital = () => el('div.small', {}, 'vital หลังให้', [['hr', 'HR'], ['bp', 'BP'], ['rr', 'RR'], ['spo2', 'SpO2']].map(([k, n]) => el('label', {}, n, box('', `${n} หลังให้`, { v: (t.mon || {})[k], max: 7, ph: M.q.vit[k] === undefined ? '' : String(M.q.vit[k]), fn: z => { const m = t.mon = t.mon || {}; z = z.trim(); if (!z) delete m[k]; else m[k] = k === 'bp' ? z : +z || undefined; touch(); } }))));
  const draw = () => { row.className = 'tx is-' + t.cls; extra.replaceChildren(...[t.cls === 'n' ? [el('div.pair', {}, pick(TURN, t.sup ? 's' : String(t.o || 0), v => { t.sup = v === 's' ? 1 : 0; t.o = v === 's' ? 0 : +v; touch(); }, 'ให้เมื่อไร'), box(`tx.${i}.do`, 'ขนาดและวิธีให้', { max: 160, ph: 'ขนาดและวิธีให้ เช่น 50-100 mEq IV push' })), box(`tx.${i}.full`, 'ชื่อเต็ม', { max: 80, ph: 'ชื่อเต็มในเฉลย' })] : '', t.cls === 'n' || t.cls === 'h' ? vital() : ''].flat().filter(Boolean)); }; draw();
  row.append(ch.b, el('div.in2', {}, el('div.hd', {}, box(`tx.${i}.n`, `ชื่อปุ่มที่ ${i + 1}`, { max: 22, ph: 'ชื่อบนปุ่ม' }), pick(CLS, t.cls, v => { t.cls = v; if (v === 'n' && !t.o && !t.sup) t.o = Math.min(4, 1 + M.q.tx.filter(z => z !== t && z.cls === 'n').length); draw(); touch(); }, 'ผลของปุ่มนี้')), box(`tx.${i}.say`, 'พยาบาลตอบว่า', { max: 90, ph: 'กดแล้วพยาบาลบอกว่าอะไร' }), extra), ch.row); return row;
};
/** bullets: one line each, kept as sentences with full stops between them, as the game's own patients have it */
const bullets = s => String(s || '').split('. ').map(t => t.trim()).filter(Boolean).join('\n'), unbullet = s => s.split('\n').map(t => t.trim().replace(/\.$/, '')).filter(Boolean).join('. ');

/* ---------- the editor ---------- */
const close = () => { M = null; hall.hidden = true; hall.className = ''; hall.replaceChildren(); app.hidden = false; delete CR.DX.u_draft; T.browse(); scrollTo(0, 0); }, page = (...k) => { app.hidden = true; hall.hidden = false; hall.className = 'mk'; hall.replaceChildren(...k.flat(9).filter(Boolean)); scrollTo(0, 0); };
/** everything that the boxes expect to be there */
const whole = q => { q = Object.assign({ name: '', age: 45, cc: '', say: '', base: 's_op', face: 'sick', at: 'resus', by: 'daughter', dx: '', th: '', tip: '', more: '', after: '', goal: '', right: 0 }, q); q.vit = Object.assign({ hr: 90, bp: '120/80', rr: 20, spo2: 98, t: 37 }, q.vit); q.ex = q.ex || {}; q.lab = q.lab || {}; q.key = Array.isArray(q.key) ? q.key : []; q.tx = (Array.isArray(q.tx) ? q.tx : []).slice(0, 10).map(t => Object.assign({ n: '', full: '', tool: 'iv', cls: 'u', say: '' }, t)); while (q.tx.length < 10) q.tx.push({ n: '', full: '', tool: 'iv', cls: 'u', say: '' }); q.dd = (Array.isArray(q.dd) ? q.dd : []).map(String); q.asks = Array.isArray(q.asks) ? q.asks : []; q.ref = Array.isArray(q.ref) ? q.ref.map(r => Array.isArray(r) ? r : [String(r), '']) : []; for (const k of EX) if (q.ex[k] && !Array.isArray(q.ex[k])) delete q.ex[k]; else if (q.ex[k] && (!q.ex[k][2] || typeof q.ex[k][2] !== 'object')) q.ex[k][2] = clone(CR.DXEX[k][2] || {}); return q; };
/** the sheet as it goes to the server: without the empty lines */
const neat = () => { const q = clone(M.q), L = q.lab.lab || {}; q.dd = []; M.q.dd.forEach((n, i) => { if (!(n || '').trim()) return; if (i === M.q.right) q.right = q.dd.length; q.dd.push(n.trim()); }); L.x = (L.x || []).filter(r => (r[0] || '').trim() && (r[1] || '').trim()); q.asks = q.asks.filter(a => (a[0] || '').trim()); q.ref = q.ref.filter(a => (a[0] || '').trim()); q.tx.forEach(t => { if (!t.full) t.full = t.n; }); delete q.id; return q; };
const edit = (q, id, key, clean) => {
  M = { q: whole(q), id, key, clean: !!clean }; const Q = M.q; while (Q.dd.length < 10) Q.dd.push(''); while (Q.asks.length < 3) Q.asks.push(['', '']); while (Q.ref.length < 3) Q.ref.push(['', '']); const art = el('div'), msg = el('p.warn'), faces = el('div.picks.faces', { hidden: true });
  const drawArt = () => art.replaceChildren(el('button.thumb', { type: 'button', 'aria-label': 'เลือกหน้าตา', onclick: () => { faces.hidden = !faces.hidden; if (!faces.firstChild) faces.append(...CR.DXORDER.map(z => el('button', { type: 'button', onclick: () => { Q.base = z; faces.hidden = true; drawArt(); touch(); } }, pic(32, 36, 1.5, () => face(z, 32, 36))))); } }, pic(40, 45, 2, () => { G.rect(0, 0, 40, 45, '#a9d8d6'); CR.bust(G.g, CR.DX[Q.base] ? CR.DX[Q.base].look : CR.DX.s_op.look, {}, 0, 0, 40, 45, 40 / 48); }), el('span', {}, 'เปลี่ยนหน้าตา')));
  const save = async b => {
    clearTimeout(wait); check(); const bad = CR.ownCheck(Q), hard = bad.filter(z => !/ยาวไป/.test(z[1])); if (hard.length) { msg.textContent = `ยังขาด ${hard.length} จุด ดูที่ขีดแดง`; return jump(hard[0][0]); } b.disabled = true; b.textContent = 'กำลังบันทึก';
    try { const a = await CR.roomCall({ a: 'keep', c: neat(), id: M.id, key: M.key }); M.id = a.id; M.key = a.key; M.clean = true; own.put(a.id, a.key, a.c); store.set('teach.draft', null); kept(a.id); } catch (e) { b.disabled = false; b.textContent = 'บันทึก'; msg.textContent = e.code === 'what' ? 'เซิร์ฟเวอร์ไม่รับ ตรวจว่ามีชื่อ อาการ ชื่อโรค ตัวชี้ และปุ่มครบ 10 ปุ่ม' : e.code === 'often' ? 'บันทึกบ่อยไป รอสักครู่' : 'เน็ตไม่ถึง ลองอีกที ที่เขียนไว้ยังอยู่'; }
  };
  const go = el('button.go', { type: 'button', onclick: e => save(e.target) }, 'บันทึก'), dd = el('div.dds', { 'data-f': 'dd' }, Q.dd.slice(0, 10).map((n, i) => el('div', {}, el('input', { type: 'radio', name: 'right', checked: Q.right === i, 'aria-label': `ข้อ ${i + 1} คือคำตอบ`, onchange: () => { Q.right = i; touch(); } }), box(`dd.${i}`, `ชื่อโรค ${i + 1}`, { max: 26, ph: i < 4 ? 'ชื่อโรคสั้นๆ' : '' }))));
  page(el('div.tools', {}, btn('กลับ', () => { clearTimeout(wait); check(); close(); }), el('b', {}, M.id ? 'แก้เคส' : 'เคสใหม่'), btn('ลองเล่น', () => { clearTimeout(wait); M.q = Q; store.set('teach.draft', { q: neat(), id: M.id, key: M.key, clean: M.clean, at: Date.now() }); window.open('/?dx=u_draft', '_blank'); }), msg, go),
    el('div.mkcols', {}, el('div.mkmain', {},
      el('p.red', {}, 'อย่าใส่ชื่อจริง HN วันที่ หรืออะไรที่บอกตัวผู้ป่วยได้ ใครมีลิงก์ก็เปิดเคสนี้ได้'),
      el('section', {}, el('h2', {}, 'คนไข้'), el('div.pt2', {}, art, el('div', {}, el('div.row3', {}, line('name', 'ชื่อเล่น', { max: 20, ph: 'ลุงหวัง' }), line('age', 'อายุ', { n: 1, max: 8 }), line('cc', 'มาด้วย', { max: 24, ph: 'ซึม' })), faces, el('label.f', { 'data-f': 'say' }, el('span', {}, 'ประโยคแรกที่นักศึกษาได้ยิน'), box('say', 'ประโยคแรก', { max: 130, rows: 2, ph: 'ลูกชายพามาค่ะ ซึมลงตั้งแต่บ่าย เรียกแล้วลืมตานิดเดียว' })),
        el('div.row3', {}, el('label.f', {}, el('span', {}, 'ใครเล่าประวัติ'), pick(BY, Q.by, v => { Q.by = v; touch(); }, 'ใครเล่าประวัติ')), el('label.f', {}, el('span', {}, 'ท่าทาง'), pick(LOOK, CR.DXST[Q.face] ? Q.face : 'sick', v => { Q.face = v; touch(); }, 'ท่าทาง'))), el('div.row5', {}, line('vit.hr', 'HR', { n: 1, max: 4 }), line('vit.bp', 'BP', { max: 7 }), line('vit.rr', 'RR', { n: 1, max: 3 }), line('vit.spo2', 'SpO2', { n: 1, max: 3 }), line('vit.t', 'T', { n: 1, max: 4 }))))),
      el('section', {}, el('h2', {}, 'ตรวจแล้วเจอ'), el('p.dim', { 'data-f': 'key' }, 'เขียนเฉพาะที่ผิดปกติ ที่เว้นไว้ขึ้นว่าปกติเอง แตะภาพเพื่อเปลี่ยน ติ๊กตัวชี้ 1 ถึง 4 อย่าง คือสิ่งที่ควรดูก่อนลงมือรักษา'), EX.map(exRow)),
      el('section', {}, el('h2', {}, 'ผลตรวจ'), labBox(), DOCS.map(docRow)),
      el('section', {}, el('h2', {}, 'ปุ่มรักษา 10 ปุ่ม'), el('p.dim', { 'data-f': 'tx' }, 'ปุ่มที่ไม่ช่วยหรือแย่ลงทำให้ต้องคิดก่อนกด ชื่อบนปุ่มอย่าเฉลยโรค'), Q.tx.map((_, i) => txRow(i))),
      el('section', {}, el('h2', {}, 'โหวตว่าเป็นโรคอะไร'), el('p.dim', {}, 'ใส่ 4 ถึง 10 ชื่อ แตะวงกลมหน้าชื่อที่เป็นคำตอบ ชื่อยาวใส่ ~ ตรงที่ให้ตัดบรรทัด'), dd),
      el('section', {}, el('h2', {}, 'เฉลย'), line('dx', 'ชื่อโรคเต็ม', { max: 70, ph: 'Tricyclic antidepressant overdose' }), line('th', 'อธิบายหนึ่งบรรทัด', { max: 130 }), line('tip', 'จำไว้ หนึ่งประโยค', { max: 160 }), line('goal', 'จบแล้วนักศึกษาทำอะไรได้', { max: 200 }),
        el('label.f', {}, el('span', {}, 'สอนต่อ บรรทัดละข้อ'), box('more', 'สอนต่อ', { v: bullets(Q.more), rows: 4, max: 880, fn: t => put('more', unbullet(t)) })), line('after', 'หลังจากนี้ต้องทำอะไร', { max: 260 }),
        el('h3', {}, 'ถามต่อในห้อง'), Q.asks.slice(0, 3).map((_, i) => el('div.pair', {}, box(`asks.${i}.0`, `คำถาม ${i + 1}`, { max: 140, ph: 'คำถาม' }), box(`asks.${i}.1`, `คำตอบ ${i + 1}`, { max: 200, ph: 'คำตอบ' }))),
        el('h3', {}, 'อ้างอิง'), Q.ref.slice(0, 5).map((_, i) => el('div.pair', {}, box(`ref.${i}.0`, `อ้างอิง ${i + 1}`, { max: 120, ph: 'ชื่อแนวทางหรือบทความ ปี' }), box(`ref.${i}.1`, `ลิงก์ ${i + 1}`, { max: 300, ph: 'https://' }))), line('by_t', 'ชื่ออาจารย์ที่จะขึ้นในเคส', { max: 60, ph: 'เว้นไว้ก็ได้' }))), el('aside.mkside', { 'aria-label': 'สิ่งที่ยังขาด' }))); drawArt(); check();
};
/** it is kept: use it, hand it on */
const kept = id => {
  const c = CR.DX[id]; M = null; page(el('div.hwp', {}, el('div.tools', {}, btn('กลับหน้าอาจารย์', close)), el('h1', {}, `บันทึกแล้ว: ${said(c)}`), el('p', { style: 'margin-top:8px' }, 'เคสนี้อยู่ในหน้าอาจารย์ของเครื่องนี้ หัวข้อ "เคสของเรา" ใช้สอนทั้งห้อง จอเดียว หรือเป็นการบ้านได้เหมือนเคสอื่น'), el('div.acts', {}, el('button.go', { type: 'button', onclick: () => { close(); T.assign([id], 'live'); } }, 'เลือกเข้าคาบ'), btn('แก้ต่อ', () => T.make(id)), copyBtn('คัดลอกลิงก์ ส่งให้อาจารย์ท่านอื่นใช้', `${HOST}teach#set=${id}`), el('a.txt', { href: '/?dx=' + id, target: '_blank', rel: 'noopener' }, 'เล่นเอง')),
    own.get(id) && own.get(id).key ? [el('h2', {}, 'แก้จากเครื่องอื่น'), el('p', {}, 'ใครมีลิงก์นี้แก้และลบเคสนี้ได้ เก็บไว้เองหรือส่งให้คนที่เขียนด้วยกัน'), el('p', { style: 'margin-top:8px' }, copyBtn('คัดลอกลิงก์สำหรับแก้', `${HOST}teach#mine=${id}.${own.get(id).key}`)), T.lose('เก็บลิงก์สำหรับแก้ไว้ด้วย')] : '',
    el('h2', {}, 'ให้ทุกคนใช้ได้'), el('p', {}, 'ถ้าอยากให้เคสนี้อยู่ในคลังกลาง ส่งให้ผู้ทำเกมตรวจรูปแบบแล้วใส่ชื่ออาจารย์ไว้'), el('p', { style: 'margin-top:12px' }, btn('เสนอเข้าคลังกลาง', async e => { const b = e.target; b.disabled = true; try { await CR.roomCall({ a: 'note', id, by: c.by_t || store.get('teach.by') || '', t: `เสนอเข้าคลังกลาง: ${c.dx}` }); b.textContent = 'ส่งแล้ว ขอบคุณมากครับอาจารย์'; } catch (_) { b.disabled = false; b.textContent = 'ส่งไม่ไป ลองอีกที'; } }, '.do'))));
};

/* ---------- where to start ---------- */
const LIMITS = 'name<=20, cc<=18, say<=90, ex[0]<=11, ex[1]<=75, lab t<=70, tx.n<=18 (ห้ามเฉลยชื่อโรค), tx.say<=70, dd แต่ละชื่อ<=18, tip<=110 ตัวอักษร';
/** what a chat assistant needs to know to write the sheet */
const prompt2 = words => `ช่วยแปลงเคสข้างล่างเป็นใบข้อมูล JSON สำหรับเกมสอนแพทย์ Code Rama ตอบเป็น JSON ก้อนเดียว ไม่ต้องมีคำอธิบายอื่น

กติกา
- ภาษาไทยปนศัพท์แพทย์ภาษาอังกฤษแบบที่แพทย์ไทยพูดจริง ห้ามใส่ชื่อจริง HN หรือข้อมูลที่ระบุตัวผู้ป่วยได้
- ใช้เฉพาะข้อมูลในเคส อะไรที่เคสไม่ได้บอกและไม่แน่ใจ ให้เว้นไว้ อย่าเดาขนาดยาหรืออ้างอิง
- ความยาวไม่เกิน: ${LIMITS}
- ex ใส่เฉพาะที่ผิดปกติ รูปแบบ "ที่ตรวจ": ["คำสั้นๆ", "ประโยคเต็ม", ภาพ]. ask คือประวัติจากญาติ ต้องมี ภาพเลือกจากรายการนี้เท่านั้น
${Object.entries(PICS).filter(([k]) => EX.includes(k)).map(([k, L]) => `  ${k}: ${L.map(([t, f]) => `${t} ${JSON.stringify(f)}`).join(', ')}`).join('\n')}
- lab: dtx เป็นตัวเลข, lab.v เฉพาะค่าที่ผิดปกติจาก ${LAB.join(' ')}, lab.x ค่าที่สั่งเพิ่ม [["ชื่อ","ค่า"]], lab.r แปลผล. ekg cxr ct us มี t (ที่เห็น) r (แปลผล). ภาพ ekg ใส่เป็นเช่น "af":1 เลือกจาก ${PICS.ekg.slice(1).map(([t, f]) => `${t}=${Object.keys(f)[0]}`).join(', ')}. ภาพ cxr ct us ใส่ใน p: ${['cxr', 'ct', 'us'].map(k => `${k} ${PICS[k].map(([t, p]) => `${p}=${t}`).join(', ')}`).join('. ')}
- key คือสิ่งที่ชี้ไปที่โรค 1 ถึง 4 อย่าง จาก ${[...EX, 'dtx', 'lab', ...DOCS].join(' ')}
- tx ต้องมี 10 ปุ่มพอดี cls: n จำเป็น (มี o ลำดับ 1,2,3 และ do ขนาดกับวิธีให้), f ให้ได้ไม่เสียหาย, u ไม่ช่วย, h แย่ลง. say คือพยาบาลตอบหลังกด. mon คือ vital ใหม่หลังให้. tool เลือกจาก ${TOOLS.join(' ')}
- dd ชื่อโรคให้โหวต 4 ถึง 10 ชื่อ คำที่ยาวเกิน 11 ตัวอักษรใส่ ~ ตรงที่ตัดบรรทัดได้ เช่น Organo~phosphate. right คือตำแหน่งของคำตอบ เริ่มนับจาก 0
- by เลือกจาก ${BY.map(([k, n]) => `${k}=${n}`).join(', ')}. face เลือกจาก ${LOOK.map(([k, n]) => `${k}=${n}`).join(', ')}. base คือหน้าตา เลือกจาก ${CR.DXORDER.slice(0, 20).map(id => `${id}=${CR.DX[id].look.sex === 'F' ? 'ญ' : 'ช'}${CR.DX[id].age}`).join(', ')}

ตัวอย่างที่ครบ
${JSON.stringify(Object.assign(CR.ownOut('s_op'), { nl: undefined, dep: undefined, sym: undefined, bye: undefined }))}

เคสที่ให้แปลง
${words || '(วางเคสตรงนี้)'}`;
/** the sheet in what somebody pasted, whatever stands around it */
const readSheet = t => { const a = t.indexOf('{'), b = t.lastIndexOf('}'); if (a < 0 || b <= a) return null; try { const q = JSON.parse(t.slice(a, b + 1)); return q && typeof q === 'object' && !Array.isArray(q) ? q : null; } catch (_) { return null; } };
/** change a patient of one's own, or make one's own out of somebody else's */
const open = id => { const m = own.get(id), q = CR.ownOut(id); for (const t of q.tx) if (t.mon) { const v = Object.assign({}, q.vit); CR.dxShift(v, t.mon); for (const k in t.mon) t.mon[k] = v[k]; } if (m && m.key) edit(q, id, m.key, true); else edit(Object.assign(q, { by_t: store.get('teach.by') || '', bye: '' }), null, null, true); };
const begin = () => {
  const D = store.get('teach.draft'), L = own.list(), words = el('textarea', { rows: 7, 'aria-label': 'เคสของเราเป็นคำพูด', placeholder: 'เล่าเคสแบบ free text: อาการ vital สิ่งที่ตรวจเจอ lab การรักษาพร้อมขนาดยา และอยากให้ได้เรียนรู้อะไร ไม่ต้องใส่ชื่อจริงหรือ HN' }), sheet = el('textarea', { rows: 5, 'aria-label': 'คำตอบจาก AI', placeholder: 'วางคำตอบทั้งก้อนตรงนี้' }), m = el('p.warn');
  const who = id => el('button', { type: 'button', onclick: () => open(id) }, pic(32, 36, 1.5, () => face(id, 32, 36)), el('span', {}, el('b', {}, said(CR.DX[id])), came(CR.DX[id])));
  page(el('div.hwp', {}, el('div.tools', {}, btn('กลับ', close)), el('h1', {}, 'เขียนเคสของเราเอง'), el('p', { style: 'margin-top:8px' }, 'เริ่มจากคนไข้ที่ใกล้เคียง แล้วแก้เฉพาะที่ต่าง เสร็จแล้วได้ลิงก์ให้นักศึกษาหรืออาจารย์ท่านอื่นเล่นได้เลย ', btn('มีเคสเป็นตัวหนังสืออยู่แล้ว ให้ AI แปลงให้', () => hall.querySelector('#ai').scrollIntoView({ behavior: 'smooth' }))),
    D && D.q && !D.clean ? el('p', { style: 'margin-top:20px' }, btn(`ทำต่อจากที่ค้างไว้: ${D.q.dx || D.q.cc || 'เคสใหม่'}`, () => edit(D.q, D.id, D.key, false), '.do')) : '',
    L.length ? [el('h2', {}, 'เคสที่มีอยู่'), el('div.starts', {}, L.map(z => el('div', {}, who(z.id), z.key ? el('span', {}, 'เขียนเอง ', T.sure('ลบ', 'กดอีกทีเพื่อลบ', async () => { try { await CR.roomCall({ a: 'drop', id: z.id, key: z.key }); } catch (_) {} own.drop(z.id); begin(); })) : el('span.dim', {}, 'ของอาจารย์ท่านอื่น แก้เป็นของเราได้ ', btn('เอาออก', () => { own.drop(z.id); begin(); })))))] : '',
    CR.DXSET.map(s => [el('h2', {}, s.n), el('div.starts', {}, s.ids.map(who))]),
    el('h2', { id: 'ai' }, 'มีเคสเป็นตัวหนังสืออยู่แล้ว'), el('p', {}, 'ให้ AI ที่ใช้อยู่ เช่น Claude, ChatGPT หรือ Gemini แปลงให้ แล้วมาตรวจแก้ต่อที่นี่ AI อาจเขียนขนาดยาหรืออ้างอิงผิด ต้องอ่านทุกช่องก่อนใช้สอน'), el('ol.steps.ai', {}, el('li', {}, el('div', {}, el('b', {}, 'พิมพ์เคสแล้วคัดลอกคำสั่ง'), words, el('div.acts', {}, el('button.do', { type: 'button', onclick: async e => { e.target.textContent = await CR.copy(prompt2(words.value.trim())) ? 'คัดลอกแล้ว เอาไปวางใน AI' : 'คัดลอกไม่ได้'; } }, 'คัดลอกคำสั่งให้ AI')))), el('li', {}, el('div', {}, el('b', {}, 'วางคำตอบที่ได้'), sheet, m, el('div.acts', {}, btn('เปิดเป็นเคส', () => { const q = readSheet(sheet.value); if (!q) { m.textContent = 'อ่านไม่ออก ต้องวางทั้งก้อนตั้งแต่ { ถึง }'; return; } edit(q, null, null, false); }, '.do'))))))); };
T.make = id => id && CR.DX[id] ? open(id) : begin();
window.MAKE = { get M() { return M; }, readSheet, prompt: prompt2, neat };
})();
