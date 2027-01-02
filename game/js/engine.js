/* Engine: one canvas in game pixels, scaled by whole device pixels where they fit. Buttons, touch, Thai text, juice, saving, scenes.
   Grown from the engine of เวรแมว. */
(() => {
const CR = window.CR, K = CR.K;
const stage = document.getElementById('stage');
const cv = document.createElement('canvas'), screen = cv.getContext('2d'); let g = screen;
/* Sharp on every screen: one game pixel and one dot of small text must both cover whole screen pixels, or the browser smears them.
   screen pixels per game pixel: [canvas pixels per game pixel, size of small text]. Sizes that are missing here use the next one down */
const FIT = { 1: [1, 1], 2: [2, 1 / 2], 3: [3, 2 / 3], 4: [4, 3 / 4], 5: [5, 3 / 5], 6: [3, 2 / 3], 8: [4, 3 / 4], 9: [3, 2 / 3], 10: [5, 3 / 5], 12: [3, 2 / 3], 15: [3, 2 / 3], 18: [3, 2 / 3] };
let R = 1, Q = 1;   // canvas pixels per game pixel: on the screen, and on whatever is being drawn on right now
cv.id = 'px'; stage.append(cv);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const G = CR.G = { W: 180, H: 320, S: 1, t: 0, sm: 2 / 3, get g() { return g; }, cv, scene: null, name: '', calm };
/** run fn with every G.* drawing call redirected to another canvas (used for share cards). z = its pixels per game pixel */
G.onto = (ctx, w, h, fn, z = 6) => { const k = [g, G.W, G.H, Q, G.sm]; g = ctx; g.imageSmoothingEnabled = false; G.W = w; G.H = h; Q = z; G.sm = Math.max(1, Math.round(z * 2 / 3)) / z; try { fn(); } finally { [g, G.W, G.H, Q, G.sm] = k; } };

/* palette sampled from public/assets/er_bg.jpg and tileset.jpg */
G.C = { K, night: '#171a3a', deep: '#10122a', navy: '#232c63', blue: '#31408c', sky: '#4a63c9', red: '#e8344e', red2: '#a51f3c', rose: '#ff7d8c', gold: '#ffcf4a', gold2: '#d6931c', mint: '#4fd0a8', mint2: '#2a9a7c', green: '#4cc86a', ink: '#1a1c2c', paper: '#fff8ea', paper2: '#eadcc0', dim: '#9aa6d6', white: '#ffffff', skin: '#f8c79c', floor: '#a9d8d6', floor2: '#97cac9', line: '#86bdbd' };

/* ---------- size ---------- */
function resize() {
  const dpr = window.devicePixelRatio || 1, vw = innerWidth, vh = innerHeight, cw = Math.min(vw, vh * .66);
  /* while a clip is being filmed the canvas is exactly one Story, four pixels to a game pixel, shown as large as it fits */
  if (G.fix) { [R, G.sm] = FIT[4]; Q = R; G.W = 180; G.H = 320; G.css = Math.min(vw / 180, vh / 320); G.S = G.css * dpr; cv.width = 720; cv.height = 1280; cv.classList.add('soft'); cv.style.width = 180 * G.css + 'px'; cv.style.height = 320 * G.css + 'px'; stage.style.left = Math.round((vw - 180 * G.css) / 2) + 'px'; stage.style.top = Math.round((vh - 320 * G.css) / 2) + 'px'; screen.imageSmoothingEnabled = false; return; }
  // whole pixels wherever they fit twice. In a smaller window rounding down would halve the game, so scale freely and smooth the edges
  const f = Math.min(cw * dpr / 180, vh * dpr / 300) + 1e-6, soft = f < 2; let s = f; if (!soft) for (s = Math.floor(f); !FIT[s];) s--;
  [R, G.sm] = soft ? FIT[4] : FIT[s]; Q = R; G.S = s; G.W = Math.max(180, vw <= cw + .5 && !soft ? Math.ceil(cw * dpr / s - .001) : Math.floor(cw * dpr / s + .001)); G.H = Math.max(300, Math.floor(vh * dpr / s + .001)); G.css = s / dpr;
  cv.width = G.W * R; cv.height = G.H * R; cv.classList.toggle('soft', soft); cv.style.width = G.W * s / dpr + 'px'; cv.style.height = G.H * s / dpr + 'px';
  // centred, but never on half a screen pixel
  stage.style.left = Math.max(0, Math.floor((vw * dpr - G.W * s) / 2)) / dpr + 'px'; stage.style.top = Math.max(0, Math.floor((vh * dpr - G.H * s) / 2)) / dpr + 'px';
  screen.imageSmoothingEnabled = false; G.scene && G.scene.resize && G.scene.resize();
}
addEventListener('resize', resize); G.resize = resize;

/* ---------- input ---------- */
const P = G.ptr = { x: 0, y: 0, down: false, id: null, tr: [] };
let btns = [], hot = null;
const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / G.css, (e.clientY - r.top) / G.css]; };
const hit = (x, y) => { for (let i = btns.length - 1; i >= 0; i--) { const b = btns[i]; if (x >= b.x - 2 && x < b.x + b.w + 2 && y >= b.y - 2 && y < b.y + b.h + 2) return b; } };
/* a phone starts sound only on certain events, and iPhones want the finger lifted. touchstart is cancelled so that a stroke from the very edge is not
   taken for the back gesture */
for (const n of ['pointerup', 'touchend', 'click']) addEventListener(n, () => CR.A.unlock(true), true);
stage.addEventListener('touchstart', e => e.cancelable && e.preventDefault(), { passive: false });
/* A run waits when the phone shows something else, and when you touch the house or go back, which also happens by accident. The page that covers it
   hides the question. What a scene says about its run: timed() there is one, again() what starts it over (nothing if that would be unfair),
   kept() leaving it loses nothing, drop() lets go of whatever the finger was holding without throwing it. held: false, 1 waiting, or the time it goes on */
let held = false; const drop = () => { if (P.id !== null && !hot && G.scene) (G.scene.drop || G.scene.up || (() => {}))(P.x, P.y, 0, 0); P.id = null; P.down = false; hot = null; };
G.wait = () => { if (held === 1 || G.wipe || !G.scene || !G.scene.timed || !G.scene.timed()) return false; drop(); held = 1; CR.A.hush(true); return true; };
const goOn = () => { held = performance.now() + 1200; };
/* stale() = this page was left open and shows an earlier day. Whoever comes back to it gets the new shift, unless the share page is still open */
document.addEventListener('visibilitychange', () => { if (document.hidden) G.wait(); else if (G.scene && G.scene.stale && G.scene.stale() && document.getElementById('sheet').hidden) CR.go(G.name); });
stage.addEventListener('pointerdown', e => {
  if (P.id !== null) { if (!held && G.scene && G.scene.extra) G.scene.extra(...pos(e)); return; } e.preventDefault(); CR.A.unlock(); P.id = e.pointerId; try { stage.setPointerCapture(e.pointerId); } catch (_) {}
  const [x, y] = pos(e); P.x = x; P.y = y; P.down = true; P.tr = [[performance.now(), x, y]];
  if (G.wipe) return; const b = hit(x, y); if (b) { hot = b.id; CR.A.sfx.tap(); return; }
  !held && G.scene && G.scene.down && G.scene.down(x, y);
});
stage.addEventListener('pointermove', e => {
  if (e.pointerId !== P.id) return;
  for (const q of (e.getCoalescedEvents ? e.getCoalescedEvents() : []).concat(e)) { const [x, y] = pos(q); P.x = x; P.y = y; if (!hot && !held && G.scene && G.scene.move) G.scene.move(x, y); }
  P.tr.push([performance.now(), P.x, P.y]); if (P.tr.length > 12) P.tr.shift();
});
const up = e => {
  if (e.pointerId !== P.id) return; P.id = null; P.down = false; const h = hot; hot = null;
  if (h) { const b = hit(P.x, P.y); if (b && b.id === h && e.type !== 'pointercancel') { G.tapped = true; b.cb(); } return; }
  if (held) return; if (e.type === 'pointercancel' && G.scene && G.scene.drop) return G.scene.drop();   // the phone took the stroke for itself, so nobody meant to throw
  const n = performance.now(), a = P.tr.find(q => n - q[0] < 110) || P.tr[0], dt = Math.max(16, n - a[0]) / 1000;
  G.scene && G.scene.up && G.scene.up(P.x, P.y, (P.x - a[1]) / dt, (P.y - a[2]) / dt);
};
stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
/* on a computer a list also turns with the wheel, two fingers on the touchpad or the arrow keys. A page that has one says list: true (or a function), and a turn is a stroke of the finger to it */
const roll = d => { const s = G.scene; if (!s || held || G.wipe || P.id !== null || !(typeof s.list === 'function' ? s.list() : s.list)) return false; s.down(G.W / 2, G.H / 2); s.move(G.W / 2, G.H / 2 - d); if (s.drop) s.drop(); return true; }, TURN = { ArrowDown: 32, ArrowUp: -32, PageDown: 150, PageUp: -150 };
stage.addEventListener('wheel', e => { if (!e.ctrlKey && roll(e.deltaMode ? e.deltaY * 12 : e.deltaY / G.css)) e.preventDefault(); }, { passive: false });
addEventListener('keydown', e => {
  if (TURN[e.key] && !e.metaKey && !e.ctrlKey && !document.querySelector('.sheet:not([hidden])') && roll(TURN[e.key])) return e.preventDefault();
  if (e.repeat || e.metaKey || e.ctrlKey || G.wipe || document.querySelector('.sheet:not([hidden])')) return; CR.A.unlock(); if (held > 1) return; if (held && e.key === 'Escape') return goOn();
  if ((e.key === 'Enter' || e.key === ' ') && btns.some(b => b.main)) { e.preventDefault(); CR.A.sfx.tap(); btns.filter(b => b.main).pop().cb(); return; }
  if (held) return; if (e.key === 'Escape' && G.name !== 'title') { G.wait() || CR.go('title'); return; }
  if (G.scene && G.scene.key && G.scene.key(e.key, e.code)) e.preventDefault();
});

/* ---------- text: 14px grid font; Thai has no spaces, so wrap on real words ---------- */
const seg = window.Intl && Intl.Segmenter ? new Intl.Segmenter('th', { granularity: 'word' }) : null, wc = new Map(), mc = new Map();
const font = (b, s) => (b ? 'bold ' : '') + 14 * (s || 1) + "px 'Rama Pixel', monospace";
G.tw = (s, b, k = 1) => { const id = (b ? 1 : 0) + '|' + s; if (!mc.has(id)) { g.font = font(b, 1); mc.set(id, Math.round(g.measureText(s).width)); } return mc.get(id) * k; };
/** the largest scale up to `most` at which one line fits w, kept to whole screen dots so the letters stay sharp */
G.snug = (s, b, w, most = 2) => Math.max(1, Math.floor(Math.min(most, w / G.tw(s, b)) * Q + .001) / Q);
/** small text for a label w wide: bold if it fits, on two lines if it has two words or says itself where it may part (cut), else thinner or a size down.
    [lines, bold, scale] */
G.tight = (s, w, cut) => { if (G.tw(s, true, G.sm) <= w) return [[s], true, G.sm]; const i = s.lastIndexOf(' '), L = cut || (i > 0 ? [s.slice(0, i), s.slice(i + 1)] : null); if (L && L.every(l => G.tw(l, true, G.sm) <= w)) return [L, true, G.sm]; return [[s], false, G.tw(s, false, G.sm) <= w ? G.sm : Math.max(1, Math.floor(w / G.tw(s, false) * Q)) / Q]; };
function words(s) {
  const raw = seg ? [...seg.segment(s)].map(q => q.segment) : s.match(/[เแโใไ]?[\u0e01-\u0e2e][\u0e31\u0e34-\u0e3a\u0e47-\u0e4e]*[ะาำ]?|\s+|[^\s\u0e00-\u0e7f]+|./g) || [], out = [];
  for (const w of raw) { if (w === 'ๆ' && out.length > 1 && /^\s+$/.test(out[out.length - 1])) { const gap = out.pop(); out[out.length - 1] += gap + w; } else if (out.length && /^[ๆฯ!?.,:;)\]”"'%…\/+\-]+$/.test(w)) out[out.length - 1] += w; else if (out.length && /[(“\/\-+]$/.test(out[out.length - 1])) out[out.length - 1] += w; else out.push(w); }
  return out;
}
/* compounds the browser's segmenter would happily cut in half */
const GLUE = 'รถพยาบาล ลูกชิ้น หมูกระทะ ห้องฉุกเฉิน หัวใจ หน้าอก กดหน้าอก ตะแคง ช้อนงัด งัดปาก น้ำตาล พาดบ่า จมน้ำ ไฟดูด คัตเอาต์ ยาสีฟัน น้ำปลา น้ำส้มสายชู แมงกะพรุน งูกัด ขันชะเนาะ ดามขา ยาหม่อง ยาหอม ปลายนิ้ว ต้นขา ด้านนอก ทางเดินหายใจ เลือดกำเดา ปีกจมูก ก้มหน้า แหงนหน้า ไซเรน เข้าเวร ออกเวร เวรดึก กู้ชีพ กู้ภัย ผู้ช่วยชีวิต ช่วยชีวิต แข็งแรง ลมแดด น้ำแข็ง ผ้าก๊อซ สายรัด กระทะ พริกเกลือ หมอน้อย น้องหมอ พี่แอน พี่บ๊อบ อาจารย์ สมชาย เฮือก หายใจ หมดสติ ชีพจร ตบไหล่ ตบหลัง รัดท้อง กระดุม เข็มขัด ทารก แรกเกิด สายสะดือ แท็กซี่ โชเฟอร์ มดลูก ตกเลือด นวดมดลูก กาแฟ คาเฟอีน ใจสั่น สายดิน ฟอกไต เกลือแร่ โพแทสเซียม เหล้าเถื่อน ยาฆ่าแมลง ผ้าห่ม นอนราบ ยกขา สะดือ พวงมาลัย ปิ้งย่าง คาราโอเกะ นิวโทรฟิล ลิมโฟไซต์ อีโอซิโนฟิล หวั่นไหว ทุกครั้งที่ แว่นขยาย ใบรับรองแพทย์ ลงมติ ตกตะกอน ทางเดินปัสสาวะ ยาดมสลบ น้ำเกลือ เยื่อบุโพรงมดลูก ตอบสนอง อายุมาก อ่อนแรง บัตรคิว ทุกอย่าง ขวาร้ายซ้ายดี ตื่นมา ผ่าเฝือก แสงแฟลช ปวดกระบอกตา ฝังชิป โทรตาม แฟนบอกเลิก ท้องมานใหม่ สองชั่วโมง ข้างนึง ข้อมือ เหรียญสิบ หลอดอาหาร มะเร็งเยื่อบุ ลายมือ เภสัช ใบสั่งยา แมวส้ม อาจจะ ทั้งเวร เวรแมว หน่อยนะ นะคะ นะครับ คำแนะนำ ตัวไหน แผนกไหน ใช่ไหม ได้ไหม ไหมคะ ไหมครับ ล่ะคะ ล่ะครับ วันนี้ คืนนี้ ปลูกถ่าย ต้นเหตุ ไม้จิ้ม เบาหวาน หนาวสั่น เกล็ดเลือด คนไทย ส่วนบน เหงือกบวม รักษาตา ไม่สนิท ต้นขา น้อยกว่า ใหญ่ขึ้น เร็วมาก ทุกปี ไม่ขยับ เพิ่งลง ในสมอง ข้ามถนน กระแทกท้อง ไม่ขึ้น กระหม่อมตึง น้ำใส ในรอบปี ประจำเดือน ไข้เลือดออก ชานม ปากแหว่ง ท้องผูก หนังตา หมูกระทะ ผลไม้ ขาหนีบ ตาแห้ง อาบน้ำ ตอนนี้ นอนไม่หลับ บ้านหมุน กรอบแกรบ กระตุ้น ขากรรไกร ถุงน้ำดี ถุงน้ำใน หน้าท้อง พวงมาลัย เมื่อวาน เมื่อคืน เมื่อเช้า เลือดกำเดา ข้างหน้า ใจเต้น นอนราบ ถั่วปากอ้า ข้างบ้าน หน้ามืด กะปริบกะปรอย ขาเข้า ขาออก มือถือ สมองพิการ ฟูมปาก เมล็ดถั่ว อ้าปาก กลางคืน ทั้งที่ ติดเตียง ข้อเข่า สะกดรอย มือเท้า จ้องจอ ปากมดลูก สติกเกอร์ สตอรี่ โปรเจค เมทัล ไหนคะ ยอมแพ้ หลอก เพียะ กาวน์ เพลย์ลิสต์ แชต น้อยลง เหมือน เช็ก อัลตราซาวด์ คลอด โดส สตรอว์เบอร์รี ไอติม น้ำตาล คีโตน สเตียรอยด์ กระดูก เลปโตสไปโรซิส จอตา ลอก แบด ยีนส์ กลับบ้าน หนึ่ง ตาขวา กระตุก คาเฟอีน เลกเชอร์ คลายกังวล กลางอก ความดัน สเตรปโตคอคคัส สโตรก วิบ นิวโร ตับอักเสบบี อักเสบ ยางมะตอย มองไม่เห็น การมองเห็น การกลอกตา แปล๊บ ก๊อซ ปีกว่า สเมียร์ ธาลัสซีเมีย คีโม คุม แคมป์ ทวาร บาส บล็อก รีเฟล็กซ์ สอง คำตอบ ตำรา ของขวัญ ซึมเศร้า รู้สึก พรุ่งนี้ เมื่อกี้ เมื่อไหร่ เท่าไหร่ นิดนึง นิดหน่อย นิดเดียว แป๊บเดียว โรงพยาบาล หอบหืด ล้มเหลว ลิ้นปี่ ขดลวด ชีพจร กระดูกสันหลัง เจ้าหน้าที่ แม้กระทั่ง สะเก็ดเงิน ซับซ้อน ลึกซึ้ง พาโนรามา ฟันธง ข้าวเกรียบ ขี้เกียจ หอยนางรม หางไหม้ เป็นไร บาดเจ็บ ลูกกลอน พักร้อน กังวล กุ้งยิง หน้าผาก ลูกหมาก ไขมัน ไข้หวัด เกลือแร่ กล้ามเนื้อ ท้องมาน เจ้าถิ่น เด็ดขาด เคล็ดลับ สายพันธุ์ เป้าหมาย แข็งแรง อุดตัน สะพานลอย ปลาทู น้ำแข็ง บ่ายโมง โหนกแก้ม เครื่องบิน โชคดี ปรบมือ หลอดไฟ โอเค สิบห้า หนังแท้ ฉี่หนู หูดับ ถั่วลิสง ไส้เลื่อน ตับอ่อน ตับแข็ง กลอก รกลอก ยุงลาย วัยทอง ผิดปกติ ริมฝีปาก ชายโครง น้ำทะเล ออกกำลังกาย คอนแทกเลนส์ เหล็กไน มูกเลือด ทางเดินอาหาร ไข้หวัดใหญ่ ปฏิชีวนะ ฝากครรภ์ ข้าวปั้น รู้สึกตัว ข้างเดียว ครั้งละ วันละ คืนละ พร้อมกัน ก่อนนอน ไม้กระดาน ถ่านกระดุม เต้านม พลิกตัว ไข้สูง ส่วนใหญ่ จังหวะ ประกอบ แหลม เหรอ รับรอง ต่อมน้ำเหลือง เครื่องมือ ลูกชิ้น ลูกเนียง ลายเซ็น อันนี้ แมวประจำบ้าน ประจำบ้าน คู่หู แพ้ทาง'.split(' ');
/* pairs that read best on one line. They may still part when nothing else fits */
const PAIR = 'มองออก เลือดคั่ง มีเจ้าของ กลับมา ติดเชื้อ จำเป็นต้อง สูบบุหรี่ สั้นลง ผอมลง หยุดไม่ได้ มีม่านดำ กลางแดด แดดเที่ยง เลือดขัง ทีละ นำมาก่อน ผื่นเล็ก ร้าวไป แรงไป เร็วไป กว้างไป เกินไป ขาวไป เพลินไป กินน่อง หัวฟาด พาดผ่าน ปลายเท้า ปลายท่อ โต๊ะทำงาน ห้องทำงาน ฆ่าแมลง ฆ่าเชื้อ ยาฆ่า ยาแก้ แก้ปวด ยาลด ข้าวบด เท้าเย็น ดิบบ่อย น้ำจืด เลือดแฝง ขาขวา แขนขา โครงขวา ก้อนแข็ง ซ้ายล่าง ขวาล่าง เลือดขอด ข้างห้อง หน้าห้อง ปวดหู ปวดท้อง ปวดหลัง ปวดขมับ ปวดน่อง ปวดขา ปวดเบ่ง อยู่ครบ เหงื่อแตก เหงื่อออก เลือดออก น้ำลายไหล กำเดาไหล ห้องฉุกเฉิน ทางหน้าท้อง วินาทีเดียว ดัดฟัน บล็อกหลัง มื้อที่สาม แก้วที่หก ตอนเช้า ตอนกลางคืน ก่อนอาหาร หลังอาหาร นิ้วเท้า ส้นเท้า สองข้าง สองแขน ล้างห้องน้ำ งานเลี้ยง นอนติด ข้างจมูก สะบัดมือ อาบน้ำให้ เป็นพัก เป็นลม เป็นหนัก เสียงคน คนวิจารณ์ รอยตาม ผ่าท้อง ตรวจจอตา วิ่งเล่น ดื่มหนัก คอโต ทีไร เป็นหมอก ด้านนอก ร้าวขา ขอบแผล ไขสันหลัง เคาะเอว ขึ้นบันได หมดประจำเดือน ปอดขวา ฟิล์มขาว รู้สึกผิด แบบนี้ ถ่ายรูป ฟอกไต กดทับ แอบกิน ห้องปิด หน้าบ้าน จับจังหวะ เท้าดำ เกี่ยวนิ้ว นอกท้อง เตะบอล แช่นม ไม่ลง ไม่ออก ไม่ได้ ไม่ดิ้น ไม่ยอม ไม่ค่อย โดนข่วน สวนปัสสาวะ รับวัคซีน กลัวเข็ม จมูกบาน รดที่นอน ไข้หนาวสั่น กลางคอ ท้องแข็ง ปอกมะม่วง กัดน่อง ถ่ายขี้เทา ฉี่เล็ด หมาเห่า ไข้ลง ปิดสวิตช์ ขีดเลือด เป็นพิษ รูปผีเสื้อ ข้าวเกรียบ ปากเบี้ยว ปากพอง แพ้เสียง แพ้แสง เคี้ยวปาก ย่นหน้าผาก ไฟช็อต เรียนแพทย์ หยุดหายใจ มือไหม้ มือสั่น น้ำแข็ง กลืนถ่าน ครึ่งซี่ ทิ่มแก้ม บวมแข็ง สักพัก สักนิด สะเก็ดดำ ไรฟัน จากจมูก อุบัติเหตุซ้ำ สอนหนังสือ หน้าบวม นิ้วบวม เข่าบวม ศอกบวม ขาบวม แก้มบวม ตัวเหลือง ตัวเย็น ตัวลาย ตัวร้อน ใจเต้น ตาดำ ตาแดง ผู้ป่วย คนป่วย อ่านยาก ลายมือหมอ แถวล่าง งดอาหาร ส่องกล้อง ส่องลำไส้ ฝีในตับ แผลเรื้อรัง ตัวนี้ ตัวเดียว เรื่องเดิม ห้องแจ้งความ เสื้อกาวน์ พลังพิเศษ เส้นประสาทหน้า พ่นยา เจาะชิ้นเนื้อ เลือดคั่ง ไหลตาย ขาหนีบ สายระบาย ตกต้น ยาคุม คุมฉุกเฉิน ต่างคนต่างเดิน เมื่อเดือนก่อน ปากแห้ง ไปหน่อย อัดตา ครีมกันแดด ผื่นลาม แดงลอก แขนตก คาอยู่ เบื่อหนู กลับมา นิ้วกลาง ทุกวัน ลงขา ลูกแบด ลูกบาส ยาเบื่อ เลี้ยงรุ่น กินข้าว สบายดี เนื้อไต คั่งได้ ดื่มน้ำ ชั่วโมงแรก ด้วยใจ เห็นภาพ ภาพซ้อน ลงมติ ทางเดิน ท้องน้อย แวบเดียว ย้อนหลัง ล่วงหน้า เอ็นร้อยหวาย ชื่นใจ ลางร้าย แต่ไหนแต่ไร ค่อยยังชั่ว น้ำส้มสายชู หลอดเลือดดำ ต่อมใต้สมอง ต่อมลูกหมาก เกิดก่อนกำหนด เครื่องดูดฝุ่น เสียงตามสาย เขียวหางไหม้ พิษสุนัขบ้า ผ้าอนามัย ยาสีฟัน ช่องคลอด ช่องท้อง ซอยเท้า กล่องเสียง กระเพาะปัสสาวะ กระเป๋าเสื้อ กระดูกพรุน โพรงจมูก โรคเรื้อน เศษเหล็ก เชื้อรา ถุงน่อง ลิ่มเลือด ธาตุเหล็ก ตัวอักษร สายสวน ส่วนสูง หน้าฝน ร้อนใน ต่างดาว ตีนตุ๊กแก ลิ้นหัวใจ แปรงฟัน ยาลูกกลอน ลาป่วย ลาพักร้อน วิตกกังวล บิดขี้เกียจ รากสาดใหญ่ แสบท้อง แสบตา เม็ดเลือดแดง หยุดพัก เดินป่า เชื่อมเหล็ก ตกปลา ที่อยู่ สายตาสั้น'.split(' ');
/* words that should not end a line, words that should not start one, and words that should not start one when they close the phrase */
const LEAN = new Set('ไม่ จะ อย่า ห้าม ที่ ใช้ ต้อง ให้ ว่า และ กับ หรือ แต่ ถ้า ของ ใน จาก โดน ยัง ก็ การ ความ ผู้ เป็น คือ ใบ ตัว ตอน ทุก ทั้ง ทั้งที่ มี เพิ่ง อยาก เริ่ม บน ใต้ ขอ ตรง เหมือน ยิ่ง เคย ถูก แค่ น่า สอง เพื่อ เพราะ หลัง'.split(' '));
const TRAIL = /^(ไหม|ไหน|แหละ|นะ|ค่ะ|คะ|ครับ|จ้ะ|เลย|ไง|กัน|เอง|อีก|นี้|นั้น|ละ|เดียว|หน่อย)+[^ก-๙]*$/, LAST = /^(แล้ว|ก่อน|ด้วย|อยู่|ได้|ขึ้น|ออก|ลง|มาก|ดี)[^ก-๙]*$/;
/* a number stays with its unit (3 วัน). With no unit after it, it is a value and belongs to the word before it (ความดัน 70/40) */
const UNIT = /^(%|x|องศา|เมตร|บาท|โดส|รอบ|ขวบ|ข้อ|คน|คืน|จาน|ชนิด|ชั่วโมง|ชม|ชิ้น|ซม|ซีซี|ตัว(?!ลาย)|ตุ่ม|ถึง|ทุ่ม|ที(?!่)|นาที|นิ้ว|น\.|ปี|ปอนด์|ป้าบ|ฟุต|มิลลิ|รอบ|ราย|วัน|วิ|สัปดาห์|เข็ม|เคส|เดือน|เม็ด|เส้น|แก้ว|แผนก|แมว|โล|ใบ|ก้าว|ครั้ง|คะแนน)/, VALUE = /^\d[\d.,\/:%]*$/;
function glued(para) {
  const cut = new Set(), at = []; let p = 0; for (const t of words(para)) { p += t.length; cut.add(p); }
  for (const q of GLUE) for (let i = para.indexOf(q); i >= 0; i = para.indexOf(q, i + 1)) at.push([i, i + q.length]);
  /* a word the segmenter cut open also hides where it really starts and ends: แสบก|ลาง|อก is แสบ|กลางอก */
  for (const [i, e] of at.filter(([i, e]) => { for (let j = i + 1; j < e; j++) if (cut.has(j)) return true; return false; })) { if (i) cut.add(i); cut.add(e); }
  para.replace(/\d[\d.,\/:-]*(?=\s(?:[\u0e00-\u0e7f%x]|cm|mm|mg|mL|mA|ms\b|mcg|mEq|g\b|J\b|kg|L\b|U\b|LPM|mmHg|AED|mmol))/g, (m, i) => { const e = i + m.length, z = para.slice(e + 1); for (let j = i + 1; j < e; j++) cut.delete(j); if (UNIT.test(z) || /^(cm|mm|mg|mL|mA|ms\b|mcg|mEq|g\b|J\b|kg|L\b|U\b|LPM|mmHg|mmol)/.test(z)) { cut.delete(e); cut.delete(e + 1); } return m; });
  for (const [i, e] of at) for (let j = i + 1; j < e; j++) cut.delete(j);
  const out = []; let a = 0; for (const c of [...cut].sort((x, y) => x - y)) { out.push(para.slice(a, c)); a = c; } return out;
}
/** names that must stay on one line. Call it before the first line is wrapped */
G.whole = l => { GLUE.push(...l); };
/** wrap to width: fewest lines, then prefer breaking at spaces (Thai phrase breaks), then even lengths.
    most = how many lines there is room for: one more line is used if that keeps phrases whole */
G.wrap = (s, w, b, k = 1, most = 0) => {
  w = Math.floor(w / k); const id = [s, w, b ? 'b' : '', most].join('|'); if (wc.has(id)) return wc.get(id); const out = [];
  for (const para of String(s).split('\n')) {
    const T = glued(para), n = T.length, line = (i, j) => T.slice(i, j).join('').trim(), sp = i => i >= n || /^\s+$/.test(T[i]) || /\s$/.test(T[i - 1]); if (!n) { out.push(''); continue; }
    /* what it costs to end a line before token j */
    const held = new Set(), thai = /[ก-๙]/, latin = /[a-z]/i; for (const q of PAIR) for (let i = para.indexOf(q); i >= 0; i = para.indexOf(q, i + 1)) for (let j = 1; j < q.length; j++) held.add(i + j);
    let at = 0; const tear = T.map((t, j) => { const here = at; at += t.length; if (!j) return 0; const a = T[j - 1].trim() || T[j - 2] || '', z = t.trim() || T[j + 1] || '';
      /* spaces: a real pause costs nothing. Thai also puts them around numbers and English words, which is no pause */
      if (sp(j)) return /^(ค่ะ|คะ|ครับ|นะ|จ้ะ)/.test(z) ? .8 : VALUE.test(z) ? .4 : /^\d/.test(z) ? LEAN.has(a) || /ละ$/.test(a) ? .7 : .2 : latin.test(a) && latin.test(z) ? .6 : latin.test(a) && thai.test(z) || thai.test(a) && latin.test(z) ? .3 : 0;
      return held.has(here) ? .9 : LEAN.has(a) || TRAIL.test(z) || LAST.test(z) && (sp(j + 1) || TRAIL.test(T[j + 1])) ? .7 : .3; }); tear.push(0);
    const more = P => { const N = []; for (let i = 0; i < n; i++) { if (!P[i]) continue; for (let j = i + 1; j <= n; j++) { const q = G.tw(line(i, j), b); if (q > w && j > i + 1) break; const c = P[i].c + Math.pow(Math.max(0, w - q) / w, 2) + tear[j]; if (!N[j] || c < N[j].c) N[j] = { c, p: i, d: P[i].d + tear[j] }; } } return N; };
    const best = [[{ c: 0, p: -1, d: 0 }]]; let L = 0; while (!best[L][n] && L < 12) best[++L] = more(best[L - 1]);
    if (L < most) { const N = more(best[L]); if (N[n] && best[L][n].d - N[n].d > .15) best[++L] = N; }
    const cut = []; for (let j = n, l = L; l > 0; l--) { const i = best[l][j].p; cut.unshift(line(i, j)); j = i; } out.push(...cut);
  }
  wc.set(id, out); return out;
};
/* A browser smooths the edges of letters, which smears a pixel font. So each string is read back once as a grid of dots,
   and from then on it is drawn as solid squares: the same crisp letters on every phone. */
const DOT = 4, PAD = 3, BASE = 19, TALL = 27, rd = document.createElement('canvas'), rx = rd.getContext('2d', { willReadFrequently: true }), dots = new Map(), done = new Map();
/* newest last; what falls out gives its memory back at once, because iPhones count every canvas */
const keep = (m, id, v, max) => { m.set(id, v); if (m.size > max) { const [k, o] = m.entries().next().value; m.delete(k); o.width = o.height = 0; } return v; };
const blank = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
/** a string as a bitmap, one pixel per font dot */
const bitmap = (s, b) => {
  const id = (b ? 1 : 0) + s, old = dots.get(id); if (old) return old; const w = G.tw(s, b) + PAD * 2, W = w * DOT; rd.width = W; rd.height = TALL * DOT; rx.font = font(b, DOT); rx.fillText(s, PAD * DOT, BASE * DOT);
  const a = rx.getImageData(0, 0, W, TALL * DOT).data, c = blank(w, TALL), x = c.getContext('2d'), im = x.createImageData(w, TALL), d = new Uint32Array(im.data.buffer);
  for (let j = 0; j < TALL; j++) for (let i = 0; i < w; i++) if (a[((j * DOT + 2) * W + i * DOT + 2) * 4 + 3] > 120) d[j * w + i] = 0xffffffff;
  x.putImageData(im, 0, 0); c.ink = Uint8Array.from(d, v => v ? 1 : 0); return keep(dots, id, c, 600);
};
/** the finished picture of a piece of text: shadow, outline and letters in one, at the size of the canvas it goes on */
const EDGE = [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]];
const picture = (s, q, o) => {
  const id = [Q, q, o.b ? 1 : 0, o.c || '#fff', o.o || '', o.sh || '', s].join('|'), old = done.get(id); if (old) { done.delete(id); done.set(id, old); return old; }
  const m = bitmap(s, o.b), e = 3 * Q, w = m.width * q + e * 2, h = TALL * q + e * 2, c = blank(w, h), x = c.getContext('2d'); rd.width = w; rd.height = h; rx.imageSmoothingEnabled = false;
  const layer = (col, at) => { rx.globalCompositeOperation = 'source-over'; rx.clearRect(0, 0, w, h); for (const [i, j] of at) rx.drawImage(m, e + i, e + j, m.width * q, TALL * q); rx.globalCompositeOperation = 'source-in'; rx.fillStyle = col; rx.fillRect(0, 0, w, h); x.drawImage(rd, 0, 0); };
  if (o.sh) layer(o.sh, o.o ? [[0, 2 * q], [-Q, 2 * Q], [Q, 2 * Q]] : [[q, q]]); if (o.o) layer(o.o, EDGE.map(([i, j]) => [i * Q, j * Q])); layer(o.c || '#fff', [[0, 0]]); return keep(done, id, c, 180);
};
/** txt('สวัสดี', x, y, {c, al:'c'|'r', b:bold, s:scale, o:outline, sh:shadow, cut:show only this much of its width}) - y is the baseline */
G.txt = (s, x, y, o = {}) => {
  s = String(s); const q = Math.max(1, Math.round((o.s || 1) * Q)), w = G.tw(s, o.b, q / Q); if (!s.trim()) return w; const p = picture(s, q, o), dx = (3 * Q + PAD * q) / Q, off = o.al === 'c' ? w / 2 : o.al === 'r' ? w : 0, n = o.cut === undefined ? p.width : Math.min(p.width, Math.round((dx + o.cut) * Q)); if (n < 1) return w;
  g.drawImage(p, 0, 0, n, p.height, (x * 2 % 1 ? snap(x) - Math.round(off) : Math.round(x - off)) - dx, snap(y) - (3 * Q + BASE * q) / Q, n / Q, p.height / Q); return w;
};
/* Thai puts marks above and below its letters, so a deep one on this line can run into a high one on the next.
   slip() finds the smallest step [sideways, down] that keeps the two lines apart. at = where line b starts, counted from where line a starts,
   spare = how many pixels down it may still use */
const slips = new Map();
const slip = (a, b, bold, k, at, lh, left, spare) => {
  const A = bitmap(a, bold), B = bitmap(b, bold), on = (i, j) => i >= 0 && i < B.width && j >= 0 && B.ink[j * B.width + i];
  const cost = (s, down) => { const off = Math.round((at + s) / k), drop = Math.round((lh + down) / k); let n = 0; for (let j = drop - 1; j < TALL; j++) for (let i = 0; i < A.width; i++) if (A.ink[j * A.width + i]) { const x = i - off, y = j - drop; if (on(x, y)) n += 9; else if (on(x, y + 1) || on(x - 1, y) || on(x + 1, y)) n++; } return n; };
  let best = [0, 0], low = 1e9; for (let d = 0; d <= spare && low > d * 3; d++) for (const s of left ? [0, 1, 2, 3] : [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5]) { const n = cost(s, d), c = n * 4 + Math.abs(s) + d * 3; if (c < low) { low = c; best = [s, d]; } if (!n) break; } return best;
};
/** where each line goes, [sideways, down], once marks that would touch are moved apart */
const seat = (L, lh, o) => {
  const k = o.s || 1, id = [o.al || '', o.b ? 1 : 0, k, lh, L.join('\n')].join('|'); let S = slips.get(id); if (S) return S; S = []; let down = 0;
  L.forEach((l, j) => { const w = G.tw(l, o.b, k), at = Math.round(o.al === 'c' ? -w / 2 : o.al === 'r' ? -w : 0), [a, d] = j && l && L[j - 1] ? slip(L[j - 1], l, o.b, k, at - S[j - 1][0], lh, !o.al, (o.al ? 3 : 4) - down) : [0, 0]; down += d; S.push([at + a, down]); });
  if (o.al) for (const q of S) q[1] -= down >> 1; if (slips.size > 900) slips.clear(); slips.set(id, S); return S;
};
/** how many pixels taller than L.length * lh these lines come out (0 to 4) */
G.grow = (L, lh, o = {}) => { const S = seat(L, lh, o); return S.length ? S[S.length - 1][1] - S[0][1] : 0; };
/** lines of text, lh apart, y = baseline of the first. o as for txt; cuts = how much of each line's width to show, cs = a colour for each line */
G.lines = (L, x, y, lh, o = {}) => {
  const S = seat(L, lh, o), q = Object.assign({}, o, { al: '' }); L.forEach((l, j) => { if (o.cuts) { if (o.cuts[j] === 0) return; q.cut = o.cuts[j]; } if (o.cs) q.c = o.cs[j]; G.txt(l, Math.round(x) + S[j][0], y + j * lh + S[j][1], q); });
};
/** wrapped text; returns height used. lh = line height */
G.para = (s, x, y, w, o = {}) => { const L = G.wrap(s, w, o.b, o.s), lh = (o.lh || 18) * (o.s || 1); G.lines(L, x, y, lh, o); return L.length * lh; };

/* ---------- shapes ---------- */
/** Where a sprite or a word lands. Layout only ever gives whole and half numbers, and those stay on the game's own grid. Anything else is on its way
    somewhere, so it may stop on any dot of the screen: a slow cat glides instead of hopping from pixel to pixel */
const snap = v => v * 2 % 1 ? Math.round(v * Q) / Q : Math.round(v);
/** draw a whole panel off its place, for example while it slides in: everything in it moves as one piece */
G.shift = (x, y, fn) => { g.save(); g.translate(Math.round(x * Q) / Q, Math.round(y * Q) / Q); try { fn(); } finally { g.restore(); } };
G.rect = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
/** a bar that is k full. Its end moves in screen dots, so a slow clock runs instead of ticking */
G.bar = (x, y, w, h, k, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w * k * Q) / Q, Math.round(h)); };
/** pixel-rounded box with the Code Rama bevel */
G.box = (x, y, w, h, c, o = {}) => {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); const e = o.e === undefined ? K : o.e;
  if (o.drop) { g.fillStyle = 'rgba(20,18,31,.28)'; g.fillRect(x + 1, y + 2, w, h); }
  if (e) { g.fillStyle = e; g.fillRect(x + 2, y, w - 4, h); g.fillRect(x, y + 2, w, h - 4); g.fillRect(x + 1, y + 1, w - 2, h - 2); }
  g.fillStyle = c; g.fillRect(x + 2, y + 1, w - 4, h - 2); g.fillRect(x + 1, y + 2, w - 2, h - 4);
  if (o.hi) { g.fillStyle = o.hi; g.fillRect(x + 2, y + 1, w - 4, 1); g.fillRect(x + 1, y + 2, 1, h - 5); }
  if (o.lo) { g.fillStyle = o.lo; g.fillRect(x + 2, y + h - 3, w - 4, 2); g.fillRect(x + w - 2, y + 3, 1, h - 5); }
};
const SK = { gold: ['#ffcf4a', '#fff0b3', '#d6931c', K], red: ['#e4536a', '#ff96a4', '#a83248', '#fff'], blue: ['#4a8fd6', '#8cc0f0', '#2f63a3', '#fff'], green: ['#2c8f55', '#7fd3a2', '#1c6a3b', '#fff'], white: ['#ffffff', '#ffffff', '#c3cde2', K], dark: ['#3a4a86', '#6477bd', '#232d57', '#fff'], line: ['#24c265', '#86efad', '#128744', '#fff'] };
/** button: draws itself and registers its hit area for this frame. main:true also answers Enter/Space */
G.btn = (id, x, y, w, h, label, cb, o = {}) => {
  x = Math.round(x); y = Math.round(y); const d = hot === id && hit(P.x, P.y) && hit(P.x, P.y).id === id ? 2 : 0, [c, hi, lo, tc] = SK[o.skin || 'gold'];
  G.rect(x + 2, y + 3, w - 4, h, K); G.rect(x, y + 5, w, h - 4, K);
  const bob = o.pulse && !calm ? Math.round(Math.abs(Math.sin(G.t * 3.2)) * -1.2) : 0; G.box(x, y + d + bob, w, h, c, { hi, lo });
  if (o.icon) o.icon(x, y + d + bob); if (label) G.txt(label, x + w / 2 + (o.dx || 0), y + d + bob + h / 2 + 4 + (o.dy || 0), { al: 'c', b: o.b !== false, c: tc, s: o.s });
  btns.push({ id, x, y, w, h: h + 3, cb, main: o.main });
};
/** invisible hit area */
G.zone = (id, x, y, w, h, cb) => btns.push({ id, x, y, w, h, cb });
G.held = id => hot === id;
G.btnAt = id => btns.find(b => b.id === id);
const tmp = document.createElement('canvas'), tx = tmp.getContext('2d');
G.img = (c, x, y, o = {}) => {
  const k = o.s || 1, w = c.width * k, h = c.height * k, sx = o.sx || 1, sy = o.sy || 1;
  if (!o.r && !o.flip && !o.a && sx === 1 && sy === 1 && k % 1 === 0) { g.drawImage(c, snap(x), snap(y), w, h); return; }
  // turned, squashed and flipped sprites are first drawn at game size, so their pixels stay as chunky as everyone else's
  const n = Math.ceil(Math.hypot(w, h) * Math.max(1, sx, sy)) + 6, m = n >> 1, b = Math.round(m + h / 2); if (tmp.width < n) tmp.width = tmp.height = n; else tx.clearRect(0, 0, tmp.width, tmp.height);
  tx.imageSmoothingEnabled = false; tx.save(); tx.translate(m, b); tx.scale((o.flip ? -1 : 1) * sx, sy); if (o.r) { tx.translate(0, -h * .5); tx.rotate(o.r); tx.translate(0, h * .5); } tx.drawImage(c, -Math.floor(w / 2), -h, w, h); tx.restore();
  const a = g.globalAlpha; if (o.a !== undefined) g.globalAlpha = a * o.a; g.drawImage(tmp, 0, 0, n, n, snap(x + w / 2) - m, snap(y + h) - b, n, n); g.globalAlpha = a;
};
/** a filled circle made of whole pixels */
G.disc = (x, y, r, c) => { for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt(r * r - j * j)); if (w) G.rect(x - w, y + j, w * 2, 1, c); } };
/** speech bubble with a tail; returns its height. (x,y) = top-left, tail points at tx on the bottom (or 'up') */
G.bubble = (s, x, y, w, o = {}) => { const k = o.s || 1, L = G.wrap(s, w - (k < 1 ? 10 : 14), o.b, k), lh = o.lh || Math.round(17 * k) + (k < 1 ? 1 : 0), h = L.length * lh + (k < 1 ? 7 : 9), y1 = k < 1 ? 11 : 16; G.box(x, y, w, h, o.bg || '#fff', { lo: o.lo || '#d6def0', drop: true }); G.lines(L, o.al === 'l' ? x + 7 : x + w / 2, y + y1, lh, { c: o.c || K, al: o.al === 'l' ? '' : 'c', b: o.b, s: k }); if (o.tx !== undefined) { const t = Math.round(o.tx), up = o.up, by = Math.round(up ? y : y + h); for (let i = 0; i < 5; i++) { const yy = up ? by - i : by - 1 + i; G.rect(t - 4 + i, yy, 9 - 2 * i, 1, K); if (i < 4) G.rect(t - 3 + i, yy, 7 - 2 * i, 1, up ? (o.bg || '#fff') : (i ? o.bg || '#fff' : o.lo || '#d6def0')); } } return h; };

/* ---------- juice ---------- */
let parts = [], shake = 0, stop = 0, flash = null;
G.burst = (x, y, cols, n = 14, sp = 90) => { if (calm) n = Math.min(n, 5); for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = sp * (.35 + Math.random() * .8); parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - sp * .5, l: .45 + Math.random() * .4, c: cols[i % cols.length], z: 1 + (Math.random() * 2 | 0), gr: 260 }); } };
/** a word that floats up and fades. o.at names its place: a new one there takes the old one's place, so fast players never see two on top of each other */
G.pop = (s, x, y, o = {}) => { if (o.at) parts = parts.filter(p => p.at !== o.at); parts.push(Object.assign({ x, y, vx: 0, vy: -26, l: .85, txt: s, gr: 0 }, o)); };
G.puff = (x, y, n = 6) => { for (let i = 0; i < n; i++) parts.push({ x: x + (Math.random() - .5) * 18, y, vx: (Math.random() - .5) * 50, vy: -Math.random() * 18, l: .3 + Math.random() * .25, c: '#fff', z: 2 + (Math.random() * 2 | 0), gr: -20 }); };
G.kick = m => { shake = Math.max(shake, calm ? 0 : m); };
G.freeze = s => { stop = calm ? 0 : s; };
G.flash = (c, l = .12) => { if (!calm) flash = { c, l, m: l }; };
let later = [];
/** do something after so many seconds of game time. A pause stops this clock too */
G.after = (t, fn) => later.push({ t, fn });
G.clear = () => { later = []; parts = []; shake = 0; stop = 0; flash = null; };
G.buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (_) {} };
G.ease = { out: t => 1 - Math.pow(1 - t, 3), in: t => t * t * t, back: t => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2), io: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, bounce: t => { const n = 7.5625, d = 2.75; return t < 1 / d ? n * t * t : t < 2 / d ? n * (t -= 1.5 / d) * t + .75 : t < 2.5 / d ? n * (t -= 2.25 / d) * t + .9375 : n * (t -= 2.625 / d) * t + .984375; } };
G.cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;

/* ---------- randomness, days, saving ---------- */
CR.rng = s => { s = (s ^ 0x9e3779b9) >>> 0; const r = () => { s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; r.pick = a => a[Math.floor(r() * a.length)]; r.mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }; return r; };
/** shift number: day 1 = 25 Dec 2026, turns over at midnight Bangkok time, the same for everyone */
CR.day = () => Math.floor((Date.now() + 7 * 36e5) / 864e5) - Math.floor(Date.UTC(2026, 11, 25) / 864e5) + 1;
let mem = {}; try { mem = JSON.parse(localStorage.getItem('coderama2') || '{}') || {}; } catch (_) {}
CR.save = { get: (k, d) => k in mem ? mem[k] : d, set: (k, v) => { mem[k] = v; try { localStorage.setItem('coderama2', JSON.stringify(mem)); } catch (_) {} }, all: () => mem, merge: o => { for (const k in o) if (!(k in mem)) mem[k] = o[k]; } };

/* ---------- the beat. Everything in the game moves at 110 a minute, the middle of the CPR range ---------- */
CR.BPM = 110; const SPB = 60 / 110;
/** G.beat counts beats, G.pump(p) is 1 on the beat and falls away before the next */
G.pump = (p = 4, off = 0) => Math.pow(1 - (((G.beat + off) % 1) + 1) % 1, p);
G.wave = (n = 1, off = 0) => .5 - .5 * Math.cos((G.beat / n + off) * Math.PI * 2);

/* ---------- scenes. The way from one to the next is through the swing doors of the ER ---------- */
CR.scenes = {}; let over = false;
/* the address follows the scene, so the phone's back button goes back to the front page instead of leaving */
const trail = (from, name) => {
  if (name === 'title') { if (location.hash) { if (over) history.back(); else history.replaceState(null, '', location.pathname); } over = false; return; }
  if (location.hash !== '#' + name) history[from === 'title' && !over ? 'pushState' : 'replaceState'](null, '', '#' + name); if (from === 'title') over = true;
};
CR.go = (name, arg, how) => {
  const sw = () => { G.clear(); if (G.scene && G.scene.exit) G.scene.exit(); const from = G.name; G.name = name; btns = []; hot = null; held = false; CR.A.hush(false); G.scene = CR.scenes[name](arg || {}); document.title = G.scene.title || 'Code Rama'; try { trail(from, name); } catch (_) {} };
  if (how === 'cut' || calm) { sw(); return; } if (G.wipe) return; CR.A.sfx.doors(); G.wipe = { t: 0, sw, done: false };
};
/** two steel doors with round windows and a red stripe, k = how far shut */
const doors = k => {
  const w = Math.ceil(G.W / 2), n = Math.round(w * k); for (const s of [0, 1]) {
    const x = s ? G.W - n : n - w; G.rect(x, -4, w, G.H + 8, '#d7dfee'); G.rect(s ? x : x + w - 5, -4, 5, G.H + 8, '#b9c5de'); G.rect(s ? x : x + w - 1, -4, 1, G.H + 8, K); G.rect(x, G.H * .62, w, 16, '#e8344e'); G.rect(x, G.H * .62 + 13, w, 3, '#a51f3c'); G.rect(x, G.H - 40, w, 44, '#b9c5de'); G.rect(x, G.H - 41, w, 1, '#8d9abb');
    const cx = x + w / 2; G.disc(cx, G.H * .34, 26, K); G.disc(cx, G.H * .34, 24, '#9fb0d4'); G.disc(cx, G.H * .34, 21, K); G.disc(cx, G.H * .34, 20, '#26346f'); G.rect(cx - 10, G.H * .34 - 12, 5, 9, '#5f78c9'); G.rect(cx - 3, G.H * .34 - 15, 3, 12, '#4a60ad'); G.rect(s ? x + 9 : x + w - 14, G.H * .48, 5, 34, K); G.rect(s ? x + 10 : x + w - 13, G.H * .48 + 1, 3, 32, '#f4f7ff'); }
};
/** one step of the game clock. The trailer camera calls it by hand */
let last = 0;
const step = dt => {
  if (held > 1 && performance.now() > held) { held = false; CR.A.hush(false); CR.A.sfx.bell(); } if (held) dt = 0; else if (stop > 0) { stop -= dt; dt = 0; } G.dt = dt; G.t += dt; G.beat = CR.A.beat ? CR.A.beat() : G.t / SPB; G.tapped = false;
  if (dt && later.length) { const L = later; later = []; for (const q of L) (q.t -= dt) > 0 ? later.push(q) : q.fn(); }
  if (G.wipe) { G.wipe.t += Math.min(.05, dt || .016); if (G.wipe.t > .2 && !G.wipe.done) { G.wipe.done = true; G.wipe.sw(); } if (G.wipe.t > .56) G.wipe = null; }
  if (!G.scene) return; if (!held && (!G.wipe || G.wipe.done)) G.scene.update && G.scene.update(dt); btns = [];
  shake *= Math.pow(.0009, dt); if (shake < .4) shake = 0; g.setTransform(R, 0, 0, R, 0, 0); g.imageSmoothingEnabled = false;
  if (shake) g.translate(Math.round((Math.random() - .5) * shake * 2), Math.round((Math.random() - .5) * shake * 2));
  G.scene.draw(g);
  parts = parts.filter(p => (p.l -= dt) > 0); for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.gr * dt; if (p.txt) G.txt(p.txt, p.x, p.y, { al: 'c', b: true, c: p.c || '#fff', o: K, s: p.s }); else if (p.img) G.img(p.img, p.x - p.img.width / 2, p.y - p.img.height / 2, { r: p.r = (p.r || 0) + (p.vr || 0) * dt, a: Math.min(1, p.l * 4) }); else G.rect(p.x, p.y, p.z, p.z, p.c); }
  if (G.scene.over) G.scene.over(g);
  if (flash) { flash.l -= dt; if (flash.l <= 0) flash = null; else { g.globalAlpha = flash.l / flash.m * .8; G.rect(-9, -9, G.W + 18, G.H + 18, flash.c); g.globalAlpha = 1; } }
  g.setTransform(R, 0, 0, R, 0, 0); if (held && !(G.wipe && G.wipe.done)) rest(); if (G.wipe) doors(G.wipe.done ? 1 - G.ease.io(G.cl((G.wipe.t - .24) / .3)) : G.ease.out(G.cl(G.wipe.t / .19)));
};
const frame = n => { requestAnimationFrame(frame); const dt = Math.min(.05, (n - last) / 1000 || 0); last = n; step(dt); };
CR.step = step;
/** a word that flies off and spins: G.throwImg(canvas, x, y, vx, vy) */
G.throwImg = (img, x, y, vx, vy, vr = 9, l = 1.1, gr = 620) => parts.push({ img, x, y, vx, vy, vr, l, gr, r: 0 });
/** the page over a run that waits */
const rest = () => {
  const W = G.W, H = G.H, left = held > 1 ? Math.ceil((held - performance.now()) / 400) : 0, y = Math.round(H * .42); btns = []; G.rect(0, 0, W, H, G.C.night); for (let i = 0; i < 26; i++) { const a = (i * 97 + 31) % W, b = (i * 61 + 17) % Math.round(H * .8); G.rect(a, b, 1, 1, i % 3 ? '#4a558f' : '#c9d3ff'); }
  if (CR.cat) CR.cat(W / 2, y - 6, { nap: !left, s: 2 }); if (left) { G.txt(String(Math.max(1, left)), W / 2, y + 74, { al: 'c', b: true, s: 4, c: G.C.gold, o: K, sh: K }); return; }
  const again = G.scene.again && G.scene.again(); G.txt('พักก่อน', W / 2, y + 40, { al: 'c', b: true, s: 2, c: G.C.gold, o: K }); G.txt('ขนมเฝ้าเวรให้อยู่', W / 2, y + 60, { al: 'c', c: '#fff' });
  G.btn('on', 8, y + 76, W - 16, 32, 'เล่นต่อ', goOn, { main: true }); const half = (W - 22) / 2; if (again) G.btn('over', 8, y + 119, half, 24, 'เริ่มใหม่', () => { held = false; CR.A.hush(false); G.clear(); again(); }, { skin: 'white', b: false }); G.btn('out', again ? 14 + half : 8, y + 119, again ? half : W - 16, 24, 'ออก', () => CR.go('title'), { skin: 'dark', b: false }); G.muteBtn();
};
const ICON = { pause: ['.XX.XX.', '.XX.XX.', '.XX.XX.', '.XX.XX.', '.XX.XX.', '.XX.XX.', '.XX.XX.'], home: ['...X...', '..XXX..', '.XXXXX.', 'XXXXXXX', '.XX.XX.', '.XX.XX.', '.XX.XX.'], back: ['...X...', '..XX...', '.XXXXXX', 'XXXXXXX', '.XXXXXX', '..XX...', '...X...'], x: ['XX...XX', 'XXX.XXX', '.XXXXX.', '..XXX..', '.XXXXX.', 'XXX.XXX', 'XX...XX'], share: ['....XX.', '..XXXX.', '.XX.XX.', 'XX.....', '.XX.XX.', '..XXXX.', '....XX.'] };
G.icon = (k, x, y, c = K) => ICON[k].forEach((r, j) => [...r].forEach((q, i) => q === 'X' && G.rect(x + i, y + j, 1, 1, c)));
/** small round-corner icon button */
G.ibtn = (id, k, x, y, cb, skin = 'white') => G.btn(id, x, y, 21, 18, '', cb, { skin, icon: (a, b) => G.icon(k, a + 7, b + 5, skin === 'white' || skin === 'gold' ? K : '#fff') });
G.pauseBtn = () => G.ibtn('pause', G.scene.timed && G.scene.timed() ? 'pause' : 'home', 5, 5, () => { G.wait() || CR.go('title'); });
G.muteBtn = (x = G.W - 26, y = 5) => { G.btn('mute', x, y, 21, 18, '', () => CR.A.toggle(), { skin: 'white', icon: (x, y) => { G.rect(x + 4, y + 7, 3, 4, K); G.rect(x + 7, y + 6, 1, 6, K); G.rect(x + 8, y + 5, 1, 8, K); if (CR.A.on) { G.rect(x + 11, y + 7, 1, 4, K); G.rect(x + 13, y + 6, 1, 6, K); G.rect(x + 15, y + 5, 1, 8, K); } else for (let i = 0; i < 5; i++) { G.rect(x + 11 + i, y + 7 + i, 1, 1, G.C.red); G.rect(x + 15 - i, y + 7 + i, 1, 1, G.C.red); } } }); };
CR.boot = async () => { resize(); try { await Promise.all([document.fonts.load("14px 'Rama Pixel'", 'กA'), document.fonts.load("bold 14px 'Rama Pixel'", 'กA')]); } catch (_) {} mc.clear(); wc.clear(); dots.clear(); done.clear(); CR.route(true); document.body.classList.add('ready'); if (!CR.manual) requestAnimationFrame(frame); if (CR.keepAway) CR.keepAway('index'); };
})();
