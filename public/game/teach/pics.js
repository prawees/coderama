/* The teacher's own pictures of a patient: an EKG, a film, a photo to put on the wall when the answer is out. They stay in this browser (IndexedDB) and are never sent
   anywhere, because most of them are of real patients: no phone in the room gets them, and they do not come along to another computer. Every picture is drawn anew before
   it is kept, which makes it smaller and leaves out what a camera writes into a file (place, time, the name of the machine). */
(() => {
const CR = window.CR, T = CR.T, { el, btn } = T, MOST = 1800, MANY = 8, L = {};   // L[id] = [{key, id, cap, type, buf, url}] in the order they were added
let db = null;
/* ---------- keeping them ---------- */
const open = () => db || (db = new Promise((ok, no) => { const q = indexedDB.open('coderama-teach', 1); q.onupgradeneeded = () => q.result.createObjectStore('pics', { keyPath: 'key', autoIncrement: true }); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); q.onblocked = () => no(new Error('blocked')); }));
const ask = (mode, fn) => open().then(d => new Promise((ok, no) => { const t = d.transaction('pics', mode), r = fn(t.objectStore('pics')); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => no(t.error || r.error); }));
const urlOf = p => p.url || (p.url = URL.createObjectURL(new Blob([p.buf], { type: p.type })));
const ready = (window.indexedDB ? ask('readonly', s => s.getAll()) : Promise.resolve([])).then(A => { for (const p of A || []) (L[p.id] = L[p.id] || []).push(p); }).catch(() => {});
const load = file => new Promise((ok, no) => { const i = new Image(), u = URL.createObjectURL(file); i.onload = () => { URL.revokeObjectURL(u); ok(i); }; i.onerror = () => { URL.revokeObjectURL(u); no(new Error('read')); }; i.src = u; });
/** file as a JPEG of at most MOST pixels a side, without anything that came along in it */
const small = async file => { const i = await load(file), w = i.naturalWidth, h = i.naturalHeight, k = Math.min(1, MOST / Math.max(w, h)), c = el('canvas'); if (!w || !h) throw new Error('read'); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, c.width, c.height); const b = await new Promise(r => c.toBlob(r, 'image/jpeg', .9)); if (!b) throw new Error('read'); return b.arrayBuffer(); };
const of = id => L[id] || [];
/** keeps these files for patient id. Says what went wrong, or nothing */
const add = async (id, files) => {
  let bad = 0; const A = [...files].filter(f => /^image\//.test(f.type) || /\.(jpe?g|png|webp|gif|bmp|heic|heif)$/i.test(f.name || '')); if (!A.length) return 'ไฟล์นี้ไม่ใช่รูป';
  for (const f of A) { if (of(id).length >= MANY) return `คนละไม่เกิน ${MANY} รูป`; let buf; try { buf = await small(f); } catch (_) { bad++; continue; } const p = { id, cap: '', type: 'image/jpeg', buf, at: Date.now() }; try { p.key = await ask('readwrite', s => s.add(p)); } catch (_) { return 'เก็บรูปในเครื่องนี้ไม่ได้ ที่อาจเต็ม หรือเปิดแบบไม่เก็บประวัติอยู่'; } (L[id] = L[id] || []).push(p); }
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); return bad ? 'เปิดไฟล์นี้ไม่ได้ ลองบันทึกเป็น JPG หรือ PNG' : '';
};
const drop = p => { L[p.id] = of(p.id).filter(q => q !== p); if (p.url) URL.revokeObjectURL(p.url); return ask('readwrite', s => s.delete(p.key)).catch(() => {}); };
const keep = p => ask('readwrite', s => s.put({ key: p.key, id: p.id, cap: p.cap, type: p.type, buf: p.buf, at: p.at })).catch(() => {});

/* ---------- on the wall ---------- */
/** pictures of patient id over everything, from number i on. A touch makes one larger where it was touched, the arrows turn, space or Esc puts it away */
let view = null; const shut = () => { if (!view) return; removeEventListener('keydown', view.key, true); view.box.remove(); view = null; };
const wall = (id, i = 0) => {
  const A = of(id); if (!A.length) return; shut(); let n = i, big = false; const im = el('img', { alt: '', draggable: 'false' }), cap = el('p'), no = el('span.num'), at = e => { const r = pane.getBoundingClientRect(); im.style.transformOrigin = `${((e.clientX - r.left) / r.width * 100).toFixed(1)}% ${((e.clientY - r.top) / r.height * 100).toFixed(1)}%`; }, pane = el('div.pane', { onclick: e => { big = !big; if (big) at(e); pane.classList.toggle('big', big); } }, im);
  const show = k => { n = (k + A.length) % A.length; big = false; pane.classList.remove('big'); im.src = urlOf(A[n]); im.alt = A[n].cap || 'รูปของอาจารย์'; cap.textContent = A[n].cap || ''; no.textContent = A.length > 1 ? `${n + 1} จาก ${A.length}` : ''; }; pane.onpointermove = e => { if (big) at(e); };
  const box = el('div.picview', { role: 'dialog', 'aria-label': 'รูปของอาจารย์' }, pane, el('div.pbar', {}, cap, no, A.length > 1 ? [btn('ก่อนหน้า', () => show(n - 1)), btn('ต่อไป', () => show(n + 1))] : '', btn('ปิดรูป', shut, '.go')));
  const key = e => { if (e.metaKey || e.ctrlKey || e.altKey) return; const k = e.key; if (['Escape', ' ', 'Enter'].includes(k)) shut(); else if (['ArrowRight', 'PageDown'].includes(k)) n + 1 < A.length ? show(n + 1) : shut(); else if (['ArrowLeft', 'PageUp'].includes(k)) show(n - 1); else return; e.preventDefault(); e.stopImmediatePropagation(); };
  view = { box, key }; addEventListener('keydown', key, true); show(n); document.body.append(box);
};
/** a button for the line at the bottom of a page, if there is something to show */
const button = id => of(id).length ? btn(`รูปของอาจารย์ ${of(id).length}`, () => wall(id)) : '';

/* ---------- under an answer, outside a class ---------- */
const boxes = new Map(), box = id => {
  const pics = el('div.mypics'), say = el('p.red', { hidden: true }), tell = t => { say.textContent = t; say.hidden = !t; };
  const file = el('input', { type: 'file', accept: 'image/*', multiple: true, 'aria-label': 'เพิ่มรูป', onchange: async () => { const F = [...file.files]; file.value = ''; if (F.length) put(F); } }), put = async F => { tell('กำลังเก็บรูป'); tell(await add(id, F)); draw(); };
  const draw = () => pics.replaceChildren(...of(id).map((p, i) => el('figure', {}, el('button', { type: 'button', 'aria-label': 'ดูรูปใหญ่', onclick: () => wall(id, i) }, el('img', { src: urlOf(p), alt: p.cap || 'รูปของอาจารย์' })), el('input', { type: 'text', maxlength: 120, value: p.cap, placeholder: 'คำใต้รูป', 'aria-label': 'คำใต้รูป', onchange: e => { p.cap = e.target.value.trim(); keep(p); } }), T.sure('ลบ', 'กดอีกทีเพื่อลบ', () => { drop(p).then(draw); draw(); }))));
  boxes.clear(); boxes.set(id, put); draw(); ready.then(draw);
  return [el('h3', {}, 'รูปของอาจารย์'), el('div.own-pics', {}, pics, el('label.txt', {}, 'เพิ่มรูป', file), say, el('p.dim', {}, 'EKG ฟิล์ม หรือรูปจริง ไว้ขึ้นจอตอนสอน วางด้วย Ctrl+V ได้. เก็บในเครื่องนี้เท่านั้น ไม่ส่งไปไหน นักศึกษาไม่ได้ไฟล์. อย่าใช้รูปที่เห็นหน้า ชื่อ หรือ HN ของคนไข้'), T.lose('เก็บไฟล์รูปไว้ในเครื่องด้วย'))];
};
/* a picture copied from a slide, pasted while an answer is open */
addEventListener('paste', e => { const F = [...((e.clipboardData || {}).files || [])].filter(f => /^image\//.test(f.type)), q = [...boxes][0]; if (!F.length || !q || !document.querySelector('.own-pics') || T.inClass) return; e.preventDefault(); q[1](F); });
T.pics = { of, add, wall, shut, button, box, ready, get open() { return !!view; } };
})();
