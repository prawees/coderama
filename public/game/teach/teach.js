/* The teacher's page, first half: look through the patients and put a room together. The class itself is in class.js.
   The room is room.php, the students' side is game/js/room.js. All pictures come from the game's own drawing code. */
(() => {
const CR = window.CR, G = CR.G, K = CR.K, cl = G.cl, { dep, sym, of } = CR.TEACH, app = document.getElementById('app'), hall = document.getElementById('hall');
const dpr = Math.max(1, Math.min(3, window.devicePixelRatio || 1)), HOST = /^(localhost|127\.)/.test(location.hostname) ? location.origin + '/' : 'https://coderama.online/', SITE = HOST.replace(/^https?:\/\/|\/$/g, '');
G.name = 'title';   // the game's keyboard shortcuts leave this page alone

/* ---------- small things ---------- */
/** el('button.txt', {onclick}, 'text', child ...) */
const el = (tag, o, ...kids) => { const [t, ...cls] = tag.split('.'), e = document.createElement(t); if (cls.length) e.className = cls.join(' '); for (const k in o || {}) { const v = o[k]; if (v === undefined || v === null) continue; if (k.startsWith('on')) e[k] = v; else if (k in e && typeof v === 'boolean') e[k] = v; else e.setAttribute(k, v); } e.append(...kids.flat(9).filter(q => q !== null && q !== undefined && q !== false && q !== '')); return e; };
const store = { get: k => { try { return JSON.parse(localStorage.getItem('coderama.' + k)); } catch (_) { return null; } }, set: (k, v) => { try { v === null ? localStorage.removeItem('coderama.' + k) : localStorage.setItem('coderama.' + k, JSON.stringify(v)); } catch (_) {} } };
/** a picture of w x h game pixels, about css screen pixels each, and always a whole number of real ones */
const pic = (w, h, css, draw) => { const z = Math.max(1, Math.round(css * dpr)), c = CR.paint(w, h, z, draw); c.style.width = w * z / dpr + 'px'; c.style.height = h * z / dpr + 'px'; return c; };
const clone = o => JSON.parse(JSON.stringify(o || {})), any = id => CR.DX[id] || CR.CASE[id], isDx = id => !!CR.DX[id], came = c => c.cc || c.tag, said = c => c.dx || c.tag, num = n => CR.num(n), pct = (n, of2) => of2 ? Math.round(n / of2 * 100) : 0, X = () => CR.A.sfx;
const face = (id, w, h) => { const c = any(id); G.rect(0, 0, w, h, '#a9d8d6'); if (c.look && c.look.age === 'baby') CR.babe(w / 2, h * .56, w / 38, { eyes: 'open', mouth: 'smile' }); else CR.bust(G.g, c.look, { face: (c.st || {}).face, tint: (c.st || {}).tint, q: (c.st || {}).q, sweat: (c.st || {}).sweat }, 0, 0, w, h, w / 48); };
/** pictures are drawn when they come into view: 81 patients at once would stall a phone */
const later = 'IntersectionObserver' in window ? new IntersectionObserver(L => L.forEach(q => { if (q.isIntersecting) { later.unobserve(q.target); q.target.fill(); } }), { rootMargin: '400px' }) : null;
const lazy = (tag, fn) => { const e = el(tag); e.fill = () => { if (!e.firstChild) e.append(fn()); }; if (later) later.observe(e); else e.fill(); return e; };

/* ---------- the patients ---------- */
const GROUPS = CR.DXSET.map(s => ({ n: s.n, sub: s.sub, ids: s.ids })).concat([
  { n: 'เคสสั้น', sub: 'เลือกจาก 3 การ์ดแล้วลงมือทำ คนละครึ่งนาที', ids: CR.ORDER.filter(id => CR.CASE[id].kind === 'm') },
  { n: 'ปฐมพยาบาล', sub: 'เคสสั้นที่ไม่ต้องใช้ยา เหมาะกับปีต้นๆ หรือสอนประชาชน', ids: CR.ORDER.filter(id => CR.CASE[id].kind !== 'm') }]);
const ALL = GROUPS.flatMap(g => g.ids), words = {}; for (const id of ALL) { const c = any(id), s = isDx(id) ? CR.dxSet(c) : null; words[id] = [c.name, came(c), said(c), c.th, c.tip, c.say, ...of[id][0].map(d => dep[d]), ...of[id][1].map(d => sym[d]), ...(s ? CR.dxNeed(c).map(n => s.tx[n.k].full) : c.steps.map(q => q.ok[1])), typeof c.ref === 'string' ? c.ref : ''].join(' ').toLowerCase(); }
let q = '', byDep = '', bySym = '', hide = false, openId = '', pick = (store.get('teach.pick') || []).filter(id => ALL.includes(id)), secs = store.get('teach.secs') || 120, adding = null, rows = {}, heads = [], side = null, ui = {};
const hit = id => (!byDep || of[id][0].includes(byDep)) && (!bySym || of[id][1].includes(bySym)) && q.toLowerCase().split(/\s+/).every(w => words[id].includes(w));
const toggle = id => { const i = pick.indexOf(id); if (i < 0) { if (pick.length >= 20) return; pick.push(id); } else pick.splice(i, 1); store.set('teach.pick', pick); marks(); };
const marks = () => { for (const id of ALL) { const i = pick.indexOf(id), b = rows[id].tick; b.setAttribute('aria-pressed', i >= 0); b.textContent = i >= 0 ? i + 1 : ''; b.setAttribute('aria-label', (i >= 0 ? 'เอาออกจากห้อง ' : 'เลือกเข้าห้อง ') + any(id).name); } heads.forEach(h => { h.all.textContent = h.ids.every(id => pick.includes(id)) ? 'เอาออกทั้งชุด' : 'เลือกทั้งชุด'; }); drawSide(); };
const sift = () => { let n = 0; for (const h of heads) { let m = 0; for (const id of h.ids) { const on = hit(id); rows[id].row.hidden = !on; if (rows[id].more) rows[id].more.hidden = !on; m += on; } h.head.hidden = !m; n += m; } ui.none.hidden = n > 0; for (const b of ui.chips) b.setAttribute('aria-pressed', b.is()); app.classList.toggle('spoil', !hide); for (const id of ALL) rows[id].what.hidden = hide; };
const row = id => {
  const c = any(id), r = rows[id] = {}; r.tick = el('button.tick', { type: 'button', onclick: () => toggle(id) }); r.what = el('div.what', {}, el('b', {}, said(c)), el('span', {}, of[id][0].map(d => dep[d]).join(', ')));
  r.see = el('button.see', { type: 'button', 'aria-label': `ดูเฉลย ${c.name} ${came(c)}`, 'aria-expanded': 'false', onclick: () => show(id) });
  r.row = el('div.row', { id: id }, r.see, lazy('div.pic', () => pic(32, 36, 2, () => face(id, 32, 36))), el('div.who', {}, el('div.m', {}, came(c)), el('span.dim', {}, `${c.name}${c.age ? ' ' + (typeof c.age === 'number' ? c.age + ' ปี' : c.age) : ''}`)), r.what, r.tick); return r.row;
};
/** open or close the answer under a patient's line */
const show = (id, jump) => {
  if (openId && rows[openId].more) { rows[openId].more.remove(); rows[openId].more = null; rows[openId].row.classList.remove('open'); rows[openId].see.setAttribute('aria-expanded', 'false'); if (openId === id && !jump) { openId = ''; history.replaceState(null, '', location.pathname); return; } }
  openId = id; const r = rows[id]; r.more = answer(id); r.row.after(r.more); r.row.classList.add('open'); r.see.setAttribute('aria-expanded', 'true'); history.replaceState(null, '', '#' + id); if (jump) r.row.scrollIntoView();
};
const VIT = v => el('p.vit', {}, ...[['HR', v.hr], ['BP', v.bp], ['RR', v.rr], ['SpO2', v.spo2 && v.spo2 + '%'], ['T', v.t]].filter(q2 => q2[1]).map(([a, b]) => el('b', {}, el('span', {}, a + ' '), String(b))));
const lens = (c, id) => pic(66, 60, 2, () => CR.lens(c, id, 0, 0, 66, 60, 2.2, 0)), doc = (c, id) => pic(180, 118, 2, () => CR.doc(c, id, 0, 0, 180, 118, 9, 1));
/** everything there is to know about one patient */
const answer = id => {
  const c = any(id), url = `${HOST}?${isDx(id) ? 'dx' : 'c'}=${id}`, box = el('div.more', {}), acts = el('div.acts', {}, el('a.txt', { href: (isDx(id) ? '/?dx=' : '/?c=') + id, target: '_blank', rel: 'noopener' }, 'ลองเล่นเอง'), el('button.txt', { type: 'button', onclick: async e => { const b = e.target; b.textContent = await CR.copy(HOST + 'teach#' + id) ? 'คัดลอกลิงก์แล้ว' : 'คัดลอกไม่ได้'; setTimeout(() => { b.textContent = 'คัดลอกลิงก์เฉลยนี้'; }, 1800); } }, 'คัดลอกลิงก์เฉลยนี้'), el('button.txt', { type: 'button', onclick: e => { const n = box.querySelector('.note'); if (n) n.remove(); else acts.after(note(id)); } }, 'แจ้งแก้')); void url;
  box.append(el('p', {}, c.th || '', c.ok ? el('span.dim', {}, ` ตรวจแล้วโดย ${c.ok}`) : el('span.warn', {}, `${c.th ? ' ' : ''}ยังไม่มีอาจารย์ตรวจเคสนี้`)), acts);
  if (!isDx(id)) {
    box.append(el('h3', {}, 'นักศึกษาเห็นแค่นี้'), el('p', {}, c.say), c.vit ? VIT(c.vit) : '', el('h3', {}, 'ทำตามลำดับ'), el('ol.steps', {}, c.steps.map(s => el('li', {}, el('div', {}, el('b', {}, s.ok[1]), el('div.wrong', {}, s.no.map(n => el('div', {}, el('span', {}, n[1]), el('span.dim', {}, n[2])))))))), el('h3', {}, 'จำไว้'), el('p', {}, c.tip), el('p.dim', {}, 'อ้างอิง: ' + c.ref)); return box;
  }
  const S = CR.dxSet(c), T = S.tx, keys = c.key.map(k => k.split('>')[0]), found = CR.DXKEYS.filter(k => c.ex[k] || keys.includes(k)), normal = CR.DXKEYS.filter(k => !found.includes(k)), tests = ['ekg', 'cxr', 'ct', 'us'].filter(k => c.lab && c.lab[k]), need = CR.dxNeed(c), L = CR.dxLab(c, 'lab'), key = k => keys.includes(k) ? el('b.red', {}, ' ตัวชี้') : '';
  box.append(el('h3', {}, 'นักศึกษาเห็นแค่นี้'), el('p', {}, c.say), VIT(c.vit));
  box.append(el('h3', {}, 'ตรวจแล้วเจอ'), el('div.finds', {}, found.map(k => el('figure', {}, k === 'ask' ? pic(66, 60, 2, () => { G.rect(0, 0, 66, 60, c.by && c.by.bg || '#fff'); CR.bust(G.g, (c.by && c.by.l) || c.look, { face: { eyes: 'open', mouth: 'o' } }, 0, 0, 66, 60, 1.1); }) : lens(c, k), el('figcaption', {}, el('b', {}, CR.DXN[k], key(k)), CR.dxEx(c, k)[1])))), normal.length ? el('p.dim', { style: 'margin-top:14px' }, 'ที่เหลือปกติ: ' + normal.map(k => CR.DXN[k]).join(', ')) : '');
  box.append(el('h3', {}, 'ผลตรวจ'), el('p', {}, el('b', {}, `DTX ${CR.dxLab(c, 'dtx').t}`, key('dtx')), L.v || L.x ? `  Lab: ${[...(L.x || []).map(x => x.join(' ')), ...Object.entries(L.v || {}).map(x => x.join(' '))].join(', ')}` : '  Lab ปกติ', key('lab')), L.r ? el('p.dim', {}, L.r) : '', el('div.finds', { style: 'margin-top:16px' }, tests.map(k => { const r = CR.dxLab(c, k); return el('figure.test', {}, doc(c, k), el('figcaption', {}, el('b', {}, CR.DXN[k], key(k)), r.t, r.r ? el('span.dim', {}, ' ' + r.r) : '')); })));
  box.append(el('h3', {}, 'ลำดับรักษา'), el('ol.steps', {}, need.map(n => el('li', {}, el('div', {}, el('b', {}, T[n.k].full), n.sup ? el('span.dim', {}, 'ให้ก่อนตรวจครบได้') : '', el('span', {}, n.do))))));
  const rest = S.order.map(k => CR.dxTx(c, k)).filter(t => t.cls !== 'n'), bad = rest.filter(t => t.cls === 'h'), idle = rest.filter(t => t.cls !== 'h'); if (bad.length) box.append(el('h3.red', {}, 'ให้แล้วแย่ลง'), el('div.wrong', {}, bad.map(t => el('div', {}, el('b', {}, T[t.k].full), el('span', {}, t.say)))));
  box.append(el('h3', {}, 'ให้แล้วไม่ช่วย'), el('div.wrong', {}, idle.map(t => el('div', {}, el('span', {}, T[t.k].full), el('span.dim', {}, t.say)))));
  box.append(el('h3', {}, 'สอนต่อ'), el('ul', {}, el('li', {}, el('b', {}, c.tip)), c.more.split('. ').map(s => el('li', {}, s)), el('li', {}, c.after)), el('h3', {}, 'อ้างอิง'), el('ul', {}, c.ref.map(([n, u]) => el('li', {}, u ? el('a', { href: u, target: '_blank', rel: 'noopener' }, n) : n)))); return box;
};
const note = id => { const t = el('textarea', { placeholder: 'ตรงไหนผิด ควรเป็นอะไร', maxlength: 2000, 'aria-label': 'สิ่งที่ควรแก้' }), by = el('input', { placeholder: 'ชื่ออาจารย์ เว้นไว้ก็ได้', maxlength: 60, value: store.get('teach.by') || '', 'aria-label': 'ชื่ออาจารย์' }), b = el('button.go', { type: 'button', onclick: async () => { if (!t.value.trim()) return t.focus(); b.disabled = true; try { await CR.roomCall({ a: 'note', id, t: t.value, by: by.value }); store.set('teach.by', by.value); box.replaceChildren(el('p', {}, 'ได้รับแล้ว ขอบคุณมากครับอาจารย์')); } catch (_) { b.disabled = false; b.textContent = 'ส่งไม่ไป ลองอีกที'; } } }, 'ส่ง'), box = el('div.note', {}, t, by, b); setTimeout(() => t.focus(), 30); return box; };

/* ---------- the room that is being put together ---------- */
/** what happens in class, for whoever has never seen it */
const HOW = () => el('details.how', {}, el('summary', {}, 'ใช้ในคาบยังไง'), el('ol.steps', {}, [
  ['เลือกคนไข้ ตั้งเวลา เปิดห้อง', 'คาบ 50 นาที ใช้ราว 5 คน ไม่ต้องสมัคร ไม่ต้องลงแอป'], ['นักศึกษาสแกน ใส่ชื่อเล่น', 'ระหว่างรอมีคนไข้ให้ซ้อมมือ มือถือไม่ครบก็ใช้กลุ่มละเครื่อง'], ['กดเริ่ม ทุกคนตรวจ ส่ง lab รักษาเอง', 'เสร็จแล้วโหวตว่าเป็นโรคอะไร มั่นใจแค่ไหน'],
  ['จอโชว์ว่าทั้งห้องทำอะไร', 'ชื่อโรคยังปิดอยู่ ถ้าเสียงแตก ให้คุยกับเพื่อน 1 นาทีแล้วโหวตใหม่'], ['กดเฉลย แล้วไปคนต่อไป', 'เห็นว่ากี่คนยังงง มีคำถามอะไรส่งมา ทุกอย่างใช้ปุ่มเดียว จะกด space bar หรือ clicker ก็ได้']].map(([a, b]) => el('li', {}, el('div', {}, el('b', {}, a), el('span', {}, b))))));
const SECS = [60, 90, 120, 180], mins = n => { const s = n * (secs + 90); return s < 90 ? 'ราว 1 นาที' : `ราว ${Math.round(s / 60)} นาที`; };
/** a button that copies an address and says so */
const copyBtn = (t, url) => { const b = el('button.txt', { type: 'button', onclick: async () => { b.textContent = await CR.copy(url) ? 'คัดลอกแล้ว' : 'คัดลอกไม่ได้'; setTimeout(() => { b.textContent = t; }, 1800); } }, t); return b; };
/** an address that opens this page with these patients ticked, for another teacher, and one that lets a student do them alone */
const setLink = ids => { const s = CR.DXSET.find(q2 => q2.ids.join() === ids.join()); return `${HOST}teach#set=${s ? s.id : ids.join()}`; }, homeLink = ids => `${HOST}?dx=${ids.filter(isDx).join()}`;
const drawSide = () => {
  const go = el('button.go', { type: 'button', disabled: !pick.length, onclick: () => open() }, adding ? `ส่งเข้าห้อง ${adding.r}` : 'เปิดห้อง'), time = el('div.secs', { role: 'group', 'aria-label': 'เวลาต่อคนไข้หนึ่งคน' }, SECS.map(s => el('button', { type: 'button', 'aria-pressed': String(s === secs), onclick: () => { secs = s; store.set('teach.secs', s); drawSide(); } }, `${s} วิ`)));
  side.replaceChildren(el('h2', {}, pick.length ? `เลือกแล้ว ${pick.length} คน` : 'ยังไม่ได้เลือกคนไข้'), ...(pick.length ? [el('ol', {}, pick.map((id, i) => { const c = any(id); return el('li', {}, el('b', {}, String(i + 1)), lazy('div.pic', () => pic(22, 25, 2, () => face(id, 22, 25))), el('div', {}, came(c), el('span', {}, c.name)), el('button.txt', { type: 'button', onclick: () => toggle(id) }, 'เอาออก')); })), el('p.wide', {}, 'เวลาต่อคน')] : [el('div.ready', {}, el('p.dim', {}, 'ติ๊กจากรายการ หรือเริ่มจากชุดนี้'), READY.map(([n, s, ids]) => el('button', { type: 'button', onclick: () => { pick = ids(); store.set('teach.pick', pick); marks(); } }, n, el('span', {}, s))))]), pick.length ? time : '', go,
    adding ? '' : el('button.txt.alone', { type: 'button', onclick: () => open(true) }, 'ลองคนเดียวก่อน มีนักศึกษาจำลองให้'), el('p.dim.foot', {}, pick.length ? `${mins(pick.length)} รวมเฉลย ห้องเกิน 100 คน ให้ส่วนหนึ่งใช้เน็ตมือถือ` : 'นักศึกษาใช้แค่มือถือ ไม่ต้องลงแอป'), pick.length && !adding ? el('div.links', {}, copyBtn('คัดลอกลิงก์ชุดนี้ ส่งให้อาจารย์ท่านอื่น', setLink(pick)), pick.some(isDx) ? copyBtn('คัดลอกลิงก์ ให้นักศึกษาทำเองที่บ้าน', homeLink(pick)) : '') : '');
};
const setOf = id => CR.DXSET.find(s => s.id === id).ids.slice(), READY = [['ซึม 5 คน', 'ห้าสาเหตุ หน้าตาคล้ายกัน', () => setOf('drowsy')], ['พิษ 5 คน', 'พารา paraquat H2S methanol เห็ด', () => setOf('poison')], ['ชัก 5 คน', 'ยาไม่เหมือนกันสักคน', () => setOf('seizing')], ['สุ่ม 5 คน', 'จากเคสที่ต้องตรวจเอง', () => CR.rng(Date.now()).mix(CR.DXORDER).slice(0, 5)]];
/** alone = with pretend students. Whoever has not ticked anybody yet gets two patients to see how it goes */
const open = async alone => {
  const ids = pick.length ? pick : alone ? ['s_fen', 's_hypo'] : []; if (!ids.length) return; const b = side.querySelector(alone ? '.alone' : '.go'); b.disabled = true; b.textContent = 'กำลังเปิดห้อง'; CR.A.unlock(true);
  try { if (adding) { const r = adding; adding = null; await CR.roomCall({ a: 'plus', r: r.r, key: r.key, ids }); T.enter(r); } else { const a = await CR.roomCall({ a: 'new', ids, secs: pick.length ? secs : 90 }), r = { r: a.r, key: a.key, at: Date.now() }; store.set('teach.room', r); T.enter(r, { alone }); } if (!alone) { pick = []; store.set('teach.pick', pick); marks(); } }
  catch (e) { b.disabled = false; b.textContent = e.code === 'often' ? 'เปิดบ่อยไป รอสักครู่' : 'เปิดไม่ได้ ลองอีกที'; }
};
const browse = () => {
  const old = store.get('teach.room'), live = old && Date.now() - old.at < 864e5; ui.chips = []; heads = [];
  const chip = (t, n, is, on) => { const b = el('button', { type: 'button', onclick: () => { on(); sift(); } }, t, n !== '' ? el('span', {}, ' ' + n) : ''); b.is = is; ui.chips.push(b); return b; }, count = (i, k) => ALL.filter(id => of[id][i].includes(k)).length;
  const inp = el('input', { type: 'search', placeholder: 'ค้นหาอาการ โรค หรือยา', 'aria-label': 'ค้นหาคนไข้', oninput: e => { q = e.target.value.trim(); sift(); } }); ui.none = el('p.none.m', { hidden: true }, 'ไม่มีคนไข้แบบนี้ ลองคำอื่น');
  side = el('aside.side', { 'aria-label': 'ห้องของอาจารย์' });
  app.replaceChildren(
    live && !adding ? el('div.back', {}, el('span', {}, `ห้อง ${old.r} ยังเปิดอยู่`), el('button.txt', { type: 'button', onclick: () => T.enter(old) }, 'กลับเข้าห้อง'), el('button.txt', { type: 'button', onclick: e => { store.set('teach.room', null); e.target.closest('.back').remove(); } }, 'ไม่ใช้แล้ว')) : adding ? el('div.back', {}, el('span', {}, `เลือกคนไข้เพิ่มให้ห้อง ${adding.r} นักศึกษาไม่ต้องสแกนใหม่`), el('button.txt', { type: 'button', onclick: () => { const r = adding; adding = null; T.enter(r); } }, 'กลับไปที่ห้อง')) : '',
    el('header.intro', {}, el('a', { href: '/', 'aria-label': 'Code Rama หน้าแรก' }, pic(156, 88, 1, () => CR.logo(76, 2, { still: 1 }))), el('div', {}, el('h1', {}, 'ให้ทั้งห้องรักษาคนไข้คนเดียวกัน'), el('p', {}, 'เลือกคนไข้ เปิดห้อง ให้นักศึกษาสแกน QR ทุกคนได้คนไข้คนเดียวกันพร้อมกัน ตรวจเอง ส่ง lab เอง รักษาเอง ไม่มีใครบอกว่าเป็นอะไร จบแล้วจอนี้โชว์ว่าทั้งห้องเลือกอะไร'), el('button.txt.phone', { type: 'button', onclick: () => T.pair() }, 'ใช้มือถือนี้เป็นรีโมตของห้อง'), HOW()), el('p.rule.dim', {}, 'คะแนนเต็ม 1,000: รักษาถูกตามลำดับ 600 ตรวจเจอสิ่งที่ชี้ก่อนรักษา 250 เวลา 150 ทำให้แย่ลงหักครั้งละ 150 ทายโรคถูกได้เพิ่มอีก มั่นใจแต่ผิดโดนหัก')),
    el('main.list', {}, el('p.warn', { style: 'margin-bottom:24px' }, 'ยังไม่มีอาจารย์ตรวจเนื้อหาหน้านี้ ทุกเคสเขียนตามแนวทางที่อ้างอิงไว้ อ่านเฉลยก่อนใช้สอน เจอตรงไหนผิด กดแจ้งแก้ในเคสนั้นได้เลย'), el('div.find', {}, inp),
      el('div.chips', { role: 'group', 'aria-label': 'แผนก' }, chip('ทุกแผนก', '', () => !byDep, () => { byDep = ''; }), Object.keys(dep).map(k => chip(dep[k], count(0, k), () => byDep === k, () => { byDep = byDep === k ? '' : k; }))), el('div.chips', { role: 'group', 'aria-label': 'อาการ' }, chip('ทุกอาการ', '', () => !bySym, () => { bySym = ''; }), Object.keys(sym).map(k => chip(sym[k], count(1, k), () => bySym === k, () => { bySym = bySym === k ? '' : k; }))),
      el('div.chips', {}, el('label', {}, el('input', { type: 'checkbox', checked: hide, onchange: e => { hide = e.target.checked; sift(); } }), 'ซ่อนชื่อโรค เผื่อหน้านี้ขึ้นจออยู่')), el('div.chips.quick', {}, el('span', {}, 'เริ่มเร็ว'), READY.map(([n, , ids]) => el('button', { type: 'button', onclick: () => { pick = ids(); store.set('teach.pick', pick); marks(); } }, n))), ui.none,
      GROUPS.map(g => { const all = el('button.txt', { type: 'button', onclick: () => { const on = g.ids.every(id => pick.includes(id)); pick = on ? pick.filter(id => !g.ids.includes(id)) : pick.concat(g.ids.filter(id => !pick.includes(id))).slice(0, 20); store.set('teach.pick', pick); marks(); } }), head = el('div.set', {}, el('h2.l', {}, g.n), el('p', {}, g.sub), g.ids.length <= 10 ? all : ''); heads.push({ head, all, ids: g.ids }); return [head, g.ids.map(row)]; })), side);
  sift(); marks(); const h = decodeURIComponent(location.hash.slice(1)); openId = ''; if (rows[h]) show(h, 1);
};
/** /teach#set=poison or #set=t_para,t_pq: somebody sent a set along */
const fromLink = () => { const m = /^#set=([a-z0-9_,]+)$/.exec(decodeURIComponent(location.hash)); if (!m) return false; const s = CR.DXSET.find(q2 => q2.id === m[1]), ids = (s ? s.ids : m[1].split(',')).filter((id, i, L) => ALL.includes(id) && L.indexOf(id) === i).slice(0, 20); if (!ids.length) return false; pick = ids.slice(); store.set('teach.pick', pick); history.replaceState(null, '', location.pathname); return true; };
/** back from the end of a class to put more patients into the same room */
const more = r => { adding = r; pick = []; history.replaceState(null, '', location.pathname); browse(); scrollTo(0, 0); };
addEventListener('hashchange', () => { if (!app.hidden && fromLink()) return browse(); const h = location.hash.slice(1); if (!app.hidden && rows[h]) show(h, 1); });
const T = CR.T = { app, hall, dpr, HOST, SITE, el, store, pic, clone, any, isDx, came, said, num, pct, X, face, lazy, VIT, lens, doc, answer, browse, more, fromLink, copyBtn };
})();
