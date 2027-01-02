/* Patients nobody has worked out yet. You examine, send tests and treat; the diagnosis is only told at the end (js/dx.js plays them, /teach lists them).
   They come in sets: one complaint, five causes, and the same ten treatments for all five, so the buttons give nothing away.

   ex   what the hands, eyes and ears find: [short, for the tag] [whole, for the voice box] {picture}. What is missing is normal (EX below)
   lab  dtx a number, ekg/lab/cxr/ct/us {t: what it says raw, r: how a doctor reads it (told at the end), p: picture}
   key  what gives it away. 'lab>ins' = has to be looked at before ins is given; without > before the first treatment that is not marked sup
   tx   k: {n, say, do, mon, st} needed. n = its place in the order, 0 = any time. sup = keeps the patient alive, so it may come before the examination
        k: ['f', text, mon] does no harm, k: ['u', text, mon] does nothing, k: ['h', text, mon] makes it worse. Not mentioned: what the pool says
   say = what you see happen, never "wrong". do = dose or detail. after = the next days. tip = the one thing to remember. more = for the teacher.
   Doses are for adults. No clinician has read this file yet: ok: 'name' on a patient once one has. */
(() => {
const CR = window.CR, D = CR.DX = {}, look = CR.look, SET = CR.DXSET = [];
/* what a healthy person would show */
CR.DXEX = { ask: ['ไม่รู้', 'ไม่มีใครรู้ประวัติเลยค่ะ'], eyes: ['3 mm', 'pupil 3 mm เท่ากันสองข้าง หดดี', { p: [3, 3] }], mouth: ['ปกติ', 'ปากชุ่มชื้น ไม่มีแผล ไม่มีกลิ่นแปลก', {}], lung: ['โล่ง', 'ปอดใสทั้งสองข้าง ลมเข้าเท่ากัน', { s: 'clear' }], heart: ['ปกติ', 'S1 S2 ชัด ไม่มี murmur JVP ไม่โป่ง', {}], belly: ['นุ่ม', 'ท้องนุ่ม กดไม่เจ็บ', {}], skin: ['อุ่น แห้ง', 'ผิวอุ่น แห้ง ไม่มีผื่น CRT 2 วินาที', {}], limb: ['แรงดี', 'แรงดีเท่ากันสองข้าง tone ปกติ', {}] };
CR.DXLAB = { dtx: 108, ekg: { t: 'sinus rhythm', r: 'ปกติ' }, lab: {}, cxr: { t: 'ปอดใส หัวใจไม่โต', p: 'ok' }, ct: { t: 'ไม่มีเลือดออก ไม่มี midline shift', p: 'ok' }, us: { t: 'ไม่มีน้ำรอบหัวใจ ไม่มีน้ำในท้อง', p: 'ok' } };
CR.DXN = { ask: 'ถามประวัติ', eyes: 'ตา', mouth: 'ปาก กลิ่น', lung: 'ปอด', heart: 'หัวใจ', belly: 'ท้อง', skin: 'ผิว', limb: 'แขนขา', dtx: 'DTX', ekg: 'EKG', lab: 'Lab', cxr: 'CXR', ct: 'CT brain', us: 'Ultrasound' };
/* the slip from the lab: these unless the patient says otherwise */
CR.DXLABN = { pH: '7.38', HCO3: '24', Lactate: '1.4', Na: '139', K: '4.0', Cl: '104', BUN: '14', Cr: '0.9', AST: '24', ALT: '22', Hb: '13.2', WBC: '7,800', Plt: '248,000' };

/* poses and faces */
const OUT = { eyes: 'shut', mouth: 'sleep' }, SICK = { eyes: 'half', mouth: 'wavy', brow: 'sad' }, PANT = { eyes: 'wide', mouth: 'gasp', brow: 'worry' }, HURT = { eyes: 'pain', mouth: 'grit', brow: 'worry' }, FIT = { eyes: 'roll', mouth: 'grit', foam: 1 };
/* who came along */
const BY = {
  son: { n: 'ลูกชาย', bg: '#9fd6cb', l: look('2 short black', 'polo #4a8fd6', 'jeans #3d5690', 'flip') }, daughter: { n: 'ลูกสาว', bg: '#ffd0a8', l: look('1 pony black F', 'tee #ff9a3d', 'jeans #3d5690', 'flip') },
  wife: { n: 'ภรรยา', bg: '#ffc2d6', l: look('1 bob dark F', 'floral #e8596a flower #ffe2c4', 'pants #4b4a63', 'flip') }, husband: { n: 'สามี', bg: '#b8c4e0', l: look('2 part black', 'tee #4fd0a8', 'jeans #3d5690', 'flip') },
  friend: { n: 'เพื่อน', bg: '#ffe3a8', l: look('1 messy brown', 'tee #a06bd6 num #fff', 'jeans #3d5690', '#ffffff') }, mate: { n: 'รูมเมท', bg: '#d9b8f0', l: look('0 long brown F', 'tee #ffcf4a heart #e8344e', 'shorts #4b5a8f', '#ffffff') },
  beau: { n: 'แฟน', bg: '#f7c9c0', l: look('2 messy black', 'tee #5b7fd6', 'jeans #3d5690', '#ffffff') },
  dad: { n: 'พ่อ', bg: '#b8e0c8', l: look('2 part black', 'polo #2a9a7c', 'jeans #3d5690', 'flip') }, gran: { n: 'ยาย', bg: '#e8d5f5', l: look('1 perm white F', 'floral #d98ad0 flower #fff', 'sarong #4b5a8f', 'flip', { age: 'old' }) },
  mum: { n: 'แม่', bg: '#ffd0a8', l: look('1 perm dark F', 'floral #4fa0d6 flower #fff', 'pants #4b4a63', 'flip', { fat: .4 }) }, grand: { n: 'หลาน', bg: '#c4efe5', l: look('1 twin black F', 'school #ffffff', 'skirt #2f3f7a', '#2b2b40') },
  crew: { n: 'เพื่อนร่วมงาน', bg: '#ffc27c', l: look('3 short black', 'jacket #ff9a3d', 'pants #4b4a63', '#2b2b40', { hat: 'helmet', hatc: '#ffcf4a' }) }, self: { n: 'คนไข้' },
};

CR.DXBY = BY;
/** whoever treats somebody poisoned may ask at any hour. The number stands on rama.mahidol.ac.th/poisoncenter, read on 2 January 2027 */
const TOX = /^(t_\w+|s_op|s_fen|s_co|a_dat|a_meth|a_ser|a_nms|w_krait|w_bot|w_ttx|op|opioid|meth|co|viper|snake|jelly)$/; CR.toxLine = id => TOX.test(id) ? 'ปรึกษาเคสพิษ: ศูนย์พิษวิทยารามาธิบดี โทร 1367 ตลอด 24 ชั่วโมง' : '';
/** how an ill person looks, for patients that a teacher wrote (js/own.js): [name, st] */
CR.DXST = { out: ['หลับ ปลุกไม่ตื่น', { face: OUT, tint: 'pale', q: .4 }], sick: ['เพลีย เวียนหัว', { face: SICK, sweat: 1 }], pant: ['หอบ', { face: PANT, rr: 32, sweat: 1 }], blue: ['เขียว หายใจไม่พอ', { face: { eyes: 'half', mouth: 'gasp' }, tint: 'blue', q: .6 }], hurt: ['ปวดมาก', { face: HURT, sweat: 1 }], fit: ['ชักอยู่', { face: FIT, shake: 1.1, tint: 'blue', q: .25 }], pale: ['ซีด ช็อก', { face: { eyes: 'half', mouth: 'gasp' }, tint: 'pale', q: .8, sweat: 1 }], hot: ['ไข้ ตัวแดง', { face: { eyes: 'half', mouth: 'wavy' }, tint: 'red', q: .45, sweat: 1 }], ok: ['ดูปกติ', { face: { eyes: 'open', mouth: 'flat' } }] };

const pool = L => Object.fromEntries(L.map(([k, n, tool, c, say, mon, full]) => [k, { k, n, tool, c, say, mon, full: full || n }]));
const set = (id, n, sub, by, tx, more) => { SET.push(Object.assign({ id, n, sub, by, tx: pool(tx), order: tx.map(q => q[0]), ids: [] }, more)); };
const add = (s, id, o) => { const S = SET.find(q => q.id === s); S.ids.push(id); D[id] = Object.assign({ id, set: s, at: 'resus', who: 'ann', kg: 60 }, o, { by: BY[o.by] || o.by }); };

/* ================= ซึม ================= */
set('drowsy', 'ซึม', 'ซึมมา 5 คน สาเหตุไม่ซ้ำกัน', ['tox', 'neuro', 'med', 'er'], [
  ['bvm', 'ช่วยหายใจ BVM', 'bvm', 'u', 'หายใจเองได้อยู่ค่ะ บีบแล้วสู้กับถุง'],
  ['o2', 'O2 100%', 'mask', 'f', 'ให้ได้ค่ะ ไม่เสียหาย แต่ยังซึมเท่าเดิม', null, 'O2 100% ทาง mask with bag'],
  ['wash', 'ถอดเสื้อ ล้างตัว', 'tap', 'u', 'ตัวสะอาดดีค่ะ แต่ยังซึมเท่าเดิม'],
  ['d50', '50% glucose IV', 'd50', 'u', 'DTX ไม่ได้ต่ำค่ะ ให้แล้วยังซึมเท่าเดิม'],
  ['atr', 'Atropine IV', 'atr', 'u', 'HR เร็วขึ้น ปากแห้ง แต่ยังซึมเท่าเดิมค่ะ', { hr: 24 }],
  ['nalox', 'Naloxone IV', 'nalox', 'u', 'รอดูแล้วค่ะ ยังซึมเท่าเดิม RR ไม่เปลี่ยน'],
  ['abx', 'ATB + steroid', 'cef', 'u', 'ให้แล้วค่ะ แต่ยังไม่มีอะไรชี้ว่าติดเชื้อ', null, 'Ceftriaxone IV + dexamethasone'],
  ['flu', 'Flumazenil IV', 'flu', 'h', 'กระตุกทั้งตัวเลยค่ะ! เกือบชัก', { hr: 18 }],
  ['iv', 'NSS IV', 'iv', 'f', 'เปิดเส้นไว้ก็ดีค่ะ แต่ยังซึมเท่าเดิม'],
  ['hd', 'ฟอกเลือด (HD)', 'hd', 'u', 'nephro ถามกลับมาว่าฟอกอะไรออกคะ']]);
add('drowsy', 's_op', {
  name: 'ลุงหวัง', age: 54, at: 'korat', who: 'jai', by: 'son', cc: 'ซึม', say: 'ลูกชายพามาค่ะ ซึมลงตั้งแต่บ่าย เรียกแล้วลืมตานิดเดียว',
  look: look('3 short grey', 'indigo #3d5690', 'pants #6b5a4a', 'bare', { age: 'old', mus: 1 }), vit: { hr: 52, spo2: 84, bp: '104/62', rr: 30, t: 36.8 }, st: { tint: 'blue', q: .4, sweat: 1, rr: 30, face: { eyes: 'half', mouth: 'gasp', foam: 1 } },
  dx: 'Organophosphate poisoning', th: 'พิษยาฆ่าแมลงกลุ่ม organophosphate',
  ex: { ask: ['พ่นยาสวน', 'พ่อไปพ่นยาในสวนลำไยตั้งแต่เช้า ไม่ได้ใส่หน้ากากครับ'], eyes: ['1 mm', 'pupil 1 mm สองข้าง น้ำตาไหลตลอด', { p: [1, 1], tear: 1 }], mouth: ['น้ำลายฟูม', 'น้ำลายฟูมปาก กลิ่นฉุนคล้ายกระเทียม', { foam: 1, smell: 'กระเทียม' }], lung: ['crep ทั่ว', 'crepitation กับ wheeze ทั่วสองข้าง เสมหะเยอะมาก', { s: 'crep' }], heart: ['ช้า', 'HR 52 สม่ำเสมอ ไม่มี murmur', {}], belly: ['ลำไส้ดัง', 'bowel sound ดังถี่ ถ่ายเหลวเลอะกางเกง', {}], skin: ['เหงื่อท่วม', 'เหงื่อท่วมตัว เสื้อเปียกมีกลิ่นยา', { sweat: 1 }], limb: ['เต้นยิบๆ', 'กล้ามเนื้อเต้นยิบๆ ทั้งตัว แรงเหลือ grade 3', { fas: 1 }] },
  lab: { dtx: 142, ekg: { t: 'rate 52', r: 'sinus bradycardia' }, lab: { v: { pH: '7.24', HCO3: '19', Lactate: '3.8', K: '3.4' }, x: [['Cholinesterase', 'รอผลพรุ่งนี้']], r: 'กรดจาก lactate และหายใจไม่พอ อย่ารอผล cholinesterase' }, cxr: { t: 'ฝ้าขาวทั่วสองข้าง หัวใจไม่โต', p: 'edema0', r: 'ปอดเต็มไปด้วยเสมหะ' } },
  key: ['eyes', 'lung'],
  tx: { atr: { n: 1, do: '1.8-3 mg IV ถ้าปอดยังไม่แห้ง เพิ่มเท่าตัวทุก 5 นาที', say: 'ปอดเริ่มแห้งแล้วค่ะ HR 88 SpO2 ขึ้น', mon: { hr: 88, spo2: 94 }, st: { face: { eyes: 'half', mouth: 'flat' }, sweat: 0 } }, wash: { n: 0, sup: 1, do: 'น้ำกับสบู่ทั้งตัว คนช่วยใส่ถุงมือและชุดกัน', say: 'ถอดเสื้อ ล้างสบู่ทั้งตัวแล้วค่ะ กลิ่นยาหายไป', st: { open: 1 } },
    o2: ['f', 'SpO2 ขึ้นนิดเดียวค่ะ ในปอดยังแฉะอยู่', { spo2: 87 }], bvm: ['f', 'บีบแล้วต้านมากค่ะ เสมหะเต็มปอด ต้องทำให้แห้งก่อน', { spo2: 87 }], nalox: ['u', 'pupil เล็กก็จริง แต่ให้แล้วไม่ตื่นค่ะ'] },
  bye: 'ลำไยปีนี้ ลุงไม่พ่นแล้วก็ได้', after: 'Atropine drip ต่อ เฝ้าแรงหายใจอีก 1-4 วัน เพราะกล้ามเนื้ออาจอ่อนแรงตามมาทีหลัง',
  tip: 'pupil เล็ก น้ำลายฟูม ปอดแฉะ ให้ atropine จนปอดแห้ง', more: 'เป้าหมายของ atropine คือปอดแห้ง ไม่มี wheeze HR เกิน 80 และ SBP เกิน 80 ดูจากปอด ไม่ดูจาก pupil. Pralidoxime ขึ้นกับชนิดของยาและเวลา ปรึกษา 1367. น้ำลายฟูมแยก opioid ที่ pupil เล็กเหมือนกันออกได้ทันที',
  ref: [['ศูนย์พิษวิทยารามาธิบดี: Organophosphorus and carbamate', 'https://www.rama.mahidol.ac.th/poisoncenter/sites/default/files/public/Protocol/40_Organophosphorus%20and%20carbamate.pdf'], ['Eddleston 2004, Critical Care', 'https://doi.org/10.1186/cc2953']] });
add('drowsy', 's_fen', {
  name: 'ยายบัว', age: 79, by: 'grand', cc: 'ซึม', say: 'หลานพามาค่ะ ยายซึมตั้งแต่เช้า ปลุกไม่ค่อยตื่น', kg: 42,
  look: look('1 bun white F', 'floral #8fc9a0 flower #fff', 'sarong #7a4a8a', 'bare', { age: 'old' }), vit: { hr: 56, spo2: 78, bp: '100/58', rr: 5, t: 36.4 }, st: { tint: 'blue', q: .7, rr: 5, face: OUT },
  dx: 'Opioid toxicity (fentanyl patch)', th: 'ได้ opioid เกินขนาดจากแผ่นแปะ fentanyl',
  ex: { ask: ['แปะยาเพิ่ม', 'ยายเป็นมะเร็ง เมื่อคืนปวดหลัง เลยแปะแผ่นแก้ปวดเพิ่มเองค่ะ'], eyes: ['1 mm', 'pupil 1 mm สองข้าง ตาแห้ง ไม่มีน้ำตา', { p: [1, 1] }], mouth: ['แห้ง', 'ปากแห้ง ไม่มีน้ำลายฟูม ไม่มีกลิ่น', { dry: 1 }], lung: ['RR 5', 'หายใจ 5 ครั้งต่อนาที ตื้นมาก ปอดใส', { s: 'slow' }], belly: ['เงียบ', 'bowel sound เบามาก ท้องผูกมาหลายวัน', {}], skin: ['แผ่นแปะ 3', 'มีแผ่นแปะที่หลัง 3 แผ่น มีกระเป๋าน้ำร้อนทับอยู่', { patch: 3 }], limb: ['ตัวอ่อน', 'แขนขาอ่อนปวกเปียกเท่ากัน กล้ามเนื้อไม่เต้น', { flop: 1 }] },
  lab: { dtx: 104, ekg: { t: 'rate 56', r: 'sinus bradycardia' }, lab: { v: { pH: '7.18', HCO3: '28', Cr: '1.1' }, x: [['pCO2', '78']], r: 'Acute respiratory acidosis หายใจน้อยจน CO2 คั่ง' } },
  key: ['eyes', 'skin', 'lung>nalox'],
  tx: { bvm: { n: 1, sup: 1, do: '10-12 ครั้งต่อนาที ให้อกขยับพอดี', say: 'อกขยับดี SpO2 98 ค่ะ', mon: { spo2: 98 }, st: { tint: '', q: 0 } }, nalox: { n: 2, do: '0.04-0.1 mg IV ทีละน้อย จนหายใจเองพอ', say: 'RR 14 ลืมตาแล้วค่ะ บ่นปวดหลังนิดหน่อย', mon: { hr: 76, rr: 14, spo2: 96 }, st: { rr: 14, face: { eyes: 'half', mouth: 'flat' } } }, wash: { n: 0, sup: 1, do: 'ลอกแผ่นแปะออกให้หมด แล้วเช็ดผิวด้วยน้ำเปล่า', say: 'ลอกออกครบ 3 แผ่น เช็ดผิวแล้วค่ะ' },
    o2: ['f', 'SpO2 ขึ้นเป็น 96 แต่ RR ยัง 5 ซึมเท่าเดิม CO2 ยิ่งคั่งค่ะ', { spo2: 96 }], atr: ['u', 'HR เร็วขึ้น แต่ RR ยัง 5 ค่ะ', { hr: 24 }] },
  bye: 'ยายฝันว่าไปเที่ยวทะเลมา', after: 'เฝ้าอย่างน้อย 24 ชั่วโมง ผิวยังปล่อยยาต่อหลังลอกแผ่น อาจต้อง drip naloxone แล้วปรับแผนคุมปวดใหม่',
  tip: 'RR ช้า pupil เล็ก: ช่วยหายใจก่อน แล้ว naloxone ทีละน้อย', more: 'ถอดเสื้อดูผิวทุกคนที่ซึม แผ่นแปะมักอยู่หลังหรือสะบัก. ความร้อนทำให้ fentanyl ซึมเร็วขึ้น. คนที่ใช้ opioid ประจำให้ naloxone โดสเล็ก ไม่งั้นปวดกำเริบและถอนยา. O2 อย่างเดียวทำให้ SpO2 ดูดี ทั้งที่ CO2 ยังคั่ง. เทียบกับ organophosphate: pupil เล็กเหมือนกัน แต่ปากและปอดแห้ง',
  ref: [['AHA 2025, Part 10: opioid emergencies', 'https://doi.org/10.1161/CIR.0000000000001380'], ['Fentanyl transdermal system, FDA label', '']] });
add('drowsy', 's_co', {
  name: 'มายด์', age: 26, by: 'beau', cc: 'ซึม', say: 'แฟนเจอล้มในห้องน้ำรีสอร์ตบนดอยค่ะ ซึม ถามตอบช้า',
  look: look('0 long brown F', 'gown #dff2ff', 'pants #7fb7e8', 'bare'), vit: { hr: 118, spo2: 99, bp: '112/68', rr: 24, t: 36.6 }, st: { tint: 'red', q: .25, rr: 24, face: { eyes: 'dizzy', mouth: 'wavy' } },
  dx: 'Carbon monoxide poisoning', th: 'พิษแก๊ส CO จากเครื่องทำน้ำอุ่นแบบแก๊ส',
  ex: { ask: ['น้ำอุ่นแก๊ส', 'อาบน้ำอุ่นแบบแก๊ส ปิดห้องน้ำสนิท ผมก็ปวดหัวเหมือนกันครับ'], eyes: ['4 mm', 'pupil 4 mm เท่ากันสองข้าง หดดี', { p: [4, 4] }], mouth: ['ชมพู', 'ริมฝีปากชมพูดี ไม่มีกลิ่น', { pinklip: 1 }], heart: ['เร็ว', 'HR 118 สม่ำเสมอ ไม่มี murmur', {}], skin: ['ชมพู อุ่น', 'ผิวชมพู อุ่น ไม่เขียว ไม่มีแผลไหม้', { pink: 1 }], limb: ['ช้า แรงดี', 'ทำตามสั่งได้ช้าๆ แรงเท่ากันสองข้าง', {}] },
  lab: { dtx: 106, ekg: { t: 'rate 118', r: 'sinus tachycardia' }, lab: { v: { pH: '7.31', HCO3: '17', Lactate: '4.2' }, x: [['COHb', '34 %']], r: 'COHb 34% คนไม่สูบบุหรี่ไม่ควรเกิน 3%' } },
  key: ['ask', 'lab'],
  tx: { o2: { n: 1, do: '100% ทาง mask with bag 10-15 LPM เริ่มเลยไม่ต้องรอผล', say: 'ครึ่งชั่วโมงผ่านไป พูดรู้เรื่องแล้ว ปวดหัวน้อยลงค่ะ', mon: { hr: 92 }, st: { face: { eyes: 'half', mouth: 'smile' }, rr: 18 } }, bvm: ['u', 'หายใจเองดีอยู่ค่ะ ที่ขาดคือ O2 เข้มข้น'] },
  bye: 'คราวหน้าอาบน้ำเย็นก็ได้ค่ะ', after: 'ให้ O2 ต่อจนหายปวดหัวและ COHb ลงปกติ ตรวจแฟนด้วยอีกคน เคสหมดสติปรึกษาเรื่อง hyperbaric',
  tip: 'SpO2 99 เชื่อไม่ได้ เครื่องแยก CO ไม่ออก ให้ O2 100% เลย', more: 'ถามเสมอว่าคนในห้องเดียวกันเป็นเหมือนกันไหม. ผิวแดงเชอร์รี่พบน้อยและมาช้า อย่าใช้ตัดออก. หมดสติ ตั้งครรภ์ หรือ COHb สูงมาก ปรึกษา hyperbaric oxygen. ก่อนกลับบ้านต้องแก้เครื่องทำน้ำอุ่นและช่องลมก่อน',
  ref: [['ACEP Clinical Policy 2025: carbon monoxide poisoning', 'https://doi.org/10.1016/j.annemergmed.2024.12.005'], ['CDC: carbon monoxide, clinical guidance', '']] });
add('drowsy', 's_hypo', {
  name: 'ป้าสมพร', age: 71, by: 'daughter', cc: 'ซึม', say: 'ลูกสาวพามาค่ะ ซึม แขนซ้ายไม่ขยับ กลัวเป็น stroke',
  look: look('2 perm grey F', 'floral #d9b8f0 flower #fff', 'pants #4b4a63', 'flip', { age: 'old', fat: .5, glasses: 1 }), vit: { hr: 112, spo2: 97, bp: '164/88', rr: 20, t: 36.0 }, st: { tint: 'pale', q: .6, sweat: 1, face: { eyes: 'half', mouth: 'droop' } },
  dx: 'Hypoglycemia', th: 'น้ำตาลต่ำจากยา sulfonylurea หน้าตาเหมือน stroke',
  ex: { ask: ['ยาเบาหวาน', 'แม่กินยาเบาหวานทุกวัน แต่ท้องเสียสองวัน ข้าวแทบไม่ได้กินค่ะ'], mouth: ['แห้ง', 'ปากแห้งนิดหน่อย ไม่มีกลิ่น', { dry: 1 }], heart: ['เร็ว', 'HR 112 สม่ำเสมอ ไม่มี murmur', {}], skin: ['เย็น เหงื่อ', 'ตัวเย็น เหงื่อแตกเป็นเม็ด', { sweat: 1, cold: 1 }], limb: ['ซ้ายอ่อน', 'แขนขาซ้าย grade 3 ข้างขวา grade 5', { weak: 'L' }] },
  lab: { dtx: 31, ekg: { t: 'rate 112', r: 'sinus tachycardia' }, lab: { v: { BUN: '48', Cr: '2.6', K: '4.9' }, x: [['Glucose', '29']], r: 'น้ำตาล 29 ไตไม่ดี ยาเลยค้าง' }, ct: { t: 'ไม่มีเลือดออก ไม่มี midline shift', p: 'ok', r: 'ปกติ เสียเวลาไปโดยไม่จำเป็น' } },
  key: ['dtx', 'ask'],
  tx: { d50: { n: 1, do: '50 mL IV ช้าๆ แล้วต่อด้วย 10% dextrose', say: 'DTX 186 ตื่นแล้วค่ะ แขนซ้ายยกได้ปกติเลย!', mon: { hr: 88 }, st: { tint: '', sweat: 0, face: { eyes: 'open', mouth: 'smile' } } } },
  bye: 'เมื่อกี้ป้านึกว่าแขนหายไปแล้ว', after: 'ต้อง admit เจาะ DTX ถี่ๆ อย่างน้อย 24 ชั่วโมง ยากลุ่มนี้อยู่นาน น้ำตาลตกซ้ำได้',
  tip: 'อ่อนแรงข้างเดียว เจาะ DTX ก่อนคิดว่าเป็น stroke', more: 'น้ำตาลต่ำเลียนแบบ stroke ได้ทุกอย่าง. Sulfonylurea โดยเฉพาะ glibenclamide ค้างนานในคนไตไม่ดี ตกซ้ำๆ พิจารณา octreotide. DTX รู้ผลใน 5 วินาที เร็วกว่าเดินไป CT',
  ref: [['ADA Standards of Care 2026, section 6', 'https://doi.org/10.2337/dc26-S006']] });
add('drowsy', 's_suis', {
  name: 'พี่เสริม', age: 48, by: 'wife', cc: 'ซึม', say: 'เมียพามาค่ะ ปวดหัว สับสนตั้งแต่เมื่อคืน เช้านี้ซึมลง',
  look: look('3 short black', 'tee #8d9cbc', 'pants #4b4a63', 'flip', { mus: 1 }), vit: { hr: 124, spo2: 96, bp: '106/64', rr: 26, t: 39.4 }, st: { tint: 'red', q: .45, sweat: 1, rr: 26, face: { eyes: 'pain', mouth: 'wavy' } },
  dx: 'Bacterial meningitis (Streptococcus suis)', th: 'เยื่อหุ้มสมองอักเสบจากเชื้อหูดับ',
  ex: { ask: ['ลาบหมูดิบ', 'งานบวชเมื่อ 3 วันก่อนกินลาบหมูดิบ เช้านี้บอกว่าหูไม่ได้ยินค่ะ'], eyes: ['กลัวแสง', 'pupil 3 mm เท่ากัน ส่องไฟแล้วหลับตาหนี', { p: [3, 3], shy: 1 }], mouth: ['แห้ง', 'ปากแห้ง ไม่มีกลิ่นแปลก', { dry: 1 }], heart: ['เร็ว', 'HR 124 ไม่มี murmur', {}], skin: ['ร้อน จ้ำแดง', 'ตัวร้อน มีจ้ำแดงที่ขา กดแล้วไม่จาง', { hot: 1, pete: 1 }], limb: ['คอแข็ง', 'ก้มคอแล้วคอแข็ง ร้องเจ็บ เข่างอตามขึ้นมา', { neck: 1 }] },
  lab: { dtx: 138, ekg: { t: 'rate 124', r: 'sinus tachycardia' }, lab: { v: { WBC: '21,400', Plt: '96,000', Lactate: '3.4', HCO3: '19' }, x: [['Neutrophil', '92 %']], r: 'WBC สูง neutrophil เด่น เกล็ดเลือดเริ่มต่ำ' } },
  key: ['limb', 'ask'],
  tx: { abx: { n: 1, do: 'Ceftriaxone 2 g IV กับ dexamethasone เจาะ H/C ก่อน ไม่ต้องรอ CT หรือ LP', say: 'ได้ยาใน 15 นาทีแล้วค่ะ เดี๋ยวค่อยทำ LP', mon: { hr: 108 }, st: { face: { eyes: 'half', mouth: 'flat' } } }, iv: ['f', 'BP 112/70 ค่ะ แต่ยังซึมอยู่', { bp: '112/70' }] },
  bye: 'หมอพูดดังๆ หน่อย หูข้างนี้ยังอื้อ', after: 'ATB ต่ออย่างน้อย 14 วัน ตรวจการได้ยินตั้งแต่สัปดาห์แรก แจ้งโรคตามระบบ',
  tip: 'ไข้ ซึม คอแข็ง: ให้ ATB ใน 1 ชั่วโมง ไม่ต้องรอ CT', more: 'กินหมูดิบหรือชำแหละหมูแล้วหูดับ นึกถึง Streptococcus suis. Dexamethasone ให้ก่อนหรือพร้อม ATB โดสแรก งานวิจัยในเวียดนามพบหูหนวกน้อยลง. ยังไม่รู้เชื้อให้เพิ่ม vancomycin ตามแนวทางของโรงพยาบาล อายุเกิน 50 หรือภูมิคุ้มกันต่ำเพิ่มยาคลุม Listeria. CT ก่อน LP เฉพาะรายที่มี focal sign ซึมมาก หรือสงสัยความดันในสมองสูง',
  ref: [['ESCMID Guideline 2016: bacterial meningitis', 'https://doi.org/10.1016/j.cmi.2016.01.007'], ['Mai 2008, Clin Infect Dis: S. suis in Vietnam', 'https://doi.org/10.1086/527385'], ['Rayanakorn 2019: S. suis in northern Thailand', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6941973']] });

/* ================= ชัก ================= */
set('seizing', 'ชัก', 'ชักมา 5 คน ยาไม่เหมือนกันสักคน', ['neuro', 'er', 'med'], [
  ['o2', 'ตะแคง + O2', 'mask', 'f', 'SpO2 ดีขึ้นนิดหน่อยค่ะ'],
  ['dzp', 'Diazepam IV', 'dzp', 'u', 'ตอนนี้ไม่ได้ชักค่ะ ให้แล้วซึมลงไปอีก', { rr: -4 }, 'Diazepam 10 mg IV'],
  ['aed', 'ยากันชัก loading', 'lev', 'u', 'หยดหมดแล้วค่ะ ไม่มีอะไรเปลี่ยน', null, 'ยากันชัก loading IV (levetiracetam, valproate หรือ fosphenytoin)'],
  ['d50', '50% glucose IV', 'd50', 'u', 'DTX ไม่ได้ต่ำค่ะ ให้แล้วไม่มีอะไรเปลี่ยน'],
  ['mg', 'MgSO4 IV', 'mg', 'u', 'reflex ลดลง แต่เรื่องชักเหมือนเดิมค่ะ'],
  ['bp', 'Labetalol IV', 'labet', 'u', 'BP ลงนิดหน่อยค่ะ ที่เหลือเหมือนเดิม'],
  ['thi', 'Thiamine IV', 'thi', 'f', 'ให้ได้ค่ะ ไม่เสียหาย'],
  ['abx', 'Ceftriaxone IV', 'cef', 'u', 'ให้แล้วค่ะ แต่ยังไม่มีอะไรชี้ว่าติดเชื้อ'],
  ['tube', 'ใส่ท่อช่วยหายใจ', 'tube', 'u', 'ยังมี gag ดี หายใจเองพอค่ะ ยังไม่ต้องใส่'],
  ['nsx', 'ตาม Neurosurg', 'scalpel', 'u', 'Neurosurg ถามกลับมาว่าเห็นอะไรใน CT คะ']]);
add('seizing', 'z_miss', {
  name: 'ต้น', age: 19, by: 'friend', cc: 'ชัก', say: 'เพื่อนพามาค่ะ เกร็งกระตุกมา 9 นาทีแล้ว ยังไม่หยุด', who: 'pim',
  look: look('1 messy black', 'tee #4cc86a', 'shorts #4b5a8f', '#ffffff'), vit: { hr: 138, spo2: 86, bp: '148/90', rr: 26, t: 37.2 }, st: { shake: 1.1, tint: 'blue', q: .35, face: FIT },
  dx: 'Status epilepticus (ขาดยากันชัก)', th: 'ชักต่อเนื่องในคนที่เป็นลมชักอยู่แล้วและขาดยา',
  ex: { ask: ['ขาดยา', 'เป็นลมชักอยู่แล้ว มาค่าย 3 วัน ลืมเอายามาด้วยครับ'], eyes: ['5 mm', 'pupil 5 mm เท่ากัน ตาเหลือกขึ้นบน', { p: [5, 5], up: 1 }], mouth: ['กัดลิ้น', 'กัดลิ้นด้านข้าง เลือดปนน้ำลาย', { blood: 1, foam: 1 }], heart: ['เร็ว', 'HR 138 สม่ำเสมอ ไม่มี murmur', {}], belly: ['ฉี่ราด', 'ท้องนุ่ม ปัสสาวะราดกางเกง', {}], skin: ['ไม่มีแผล', 'ไม่มีไข้ ไม่มีรอยกระแทกที่หัว', {}], limb: ['สองข้าง', 'เกร็งกระตุกเท่ากันทั้งสองข้าง คอไม่แข็ง', { jerk: 'both' }] },
  lab: { dtx: 104, ekg: { t: 'rate 138', r: 'sinus tachycardia' }, lab: { v: { pH: '7.21', HCO3: '15', Lactate: '6.8' }, r: 'Lactate สูงจากการชัก หยุดชักแล้วลงเอง' } }, hold: { ct: ['aed', 'ยังกระตุกอยู่ค่ะ นอนนิ่งใน CT ไม่ได้'] },
  key: ['dtx', 'ask'],
  tx: { o2: { n: 0, sup: 1, do: 'ตะแคง เปิดทางเดินหายใจ O2 เจาะ DTX เปิดเส้น', say: 'ตะแคงแล้ว SpO2 ขึ้นเป็น 94 ค่ะ', mon: { spo2: 94 }, st: { tint: '', q: 0 } }, dzp: { n: 1, do: '10 mg IV ช้าๆ 2 นาที ให้ซ้ำได้อีกครั้ง', say: 'ครบ 5 นาทีแล้วค่ะ ยังกระตุกอยู่!', mon: { hr: 130 }, st: { shake: .7 } }, aed: { n: 2, do: 'เลือกหนึ่งตัว: levetiracetam, valproate หรือ fosphenytoin ให้เต็มขนาดตามน้ำหนัก', say: 'หยุดชักแล้วค่ะ เริ่มขยับตัว', mon: { hr: 98, spo2: 97, rr: 18 }, st: { shake: 0, face: { eyes: 'half', mouth: 'flat' } } },
    tube: ['f', 'SpO2 ยังขึ้นได้ค่ะ ลองยาตัวที่สองก่อน เตรียมท่อไว้'], bp: ['u', 'BP สูงเพราะชักค่ะ หยุดชักแล้วลงเอง'] },
  bye: 'คราวหน้าจะยัดยาไว้ในกระเป๋าเลยครับ', after: 'ตื่นช้าหรือไม่ตื่นให้นึกถึง nonconvulsive status ส่ง EEG กลับไปกินยาเดิมและหาเหตุที่ขาดยา',
  tip: 'ชักเกิน 5 นาที ให้ benzo เต็มขนาด ไม่หยุดให้ยากันชักต่อทันที', more: 'ให้ benzodiazepine น้อยเกินไปเป็นเหตุที่พบบ่อยที่สุดที่ชักไม่หยุด. ESETT พบว่า levetiracetam, fosphenytoin และ valproate หยุดชักได้ใกล้เคียงกัน ราวครึ่งหนึ่งของคนไข้. ถึง 40 นาทียังไม่หยุด ใช้ยาสลบและเข้า ICU',
  ref: [['AES Guideline 2016', 'https://doi.org/10.5698/1535-7597-16.1.48'], ['ESETT 2019, NEJM', 'https://doi.org/10.1056/NEJMoa1905795']] });
add('seizing', 'z_sdh', {
  name: 'ย่าทองดี', age: 72, by: 'grand', cc: 'ชัก', say: 'หลานพามาค่ะ ซึม แล้วกระตุกมาตลอดทาง', who: 'pim', kg: 48,
  look: look('1 perm white F', 'floral #ffb0c9 flower #fff', 'sarong #4b5a8f', 'bare', { age: 'old' }), vit: { hr: 104, spo2: 93, bp: '158/86', rr: 14, t: 37.0 }, st: { shake: .7, face: { eyes: 'half', eyeR: 'roll', mouth: 'droop' } },
  dx: 'Acute subdural hematoma + status epilepticus', th: 'เลือดออกใต้เยื่อหุ้มสมองข้างขวา ชักซีกซ้าย',
  ex: { ask: ['ตีนบันได', 'หนูเห็นย่านอนอยู่ตีนบันได ไม่มีใครเห็นตอนล้มค่ะ'], eyes: ['ไม่เท่ากัน', 'pupil ขวา 5 mm หดช้า ซ้าย 3 mm หดดี', { p: [5, 3], slowR: 1 }], mouth: ['เบี้ยวซ้าย', 'มุมปากซ้ายตก ครางเป็นเสียง', { droop: 1 }], lung: ['ครืดคราด', 'เสียงครืดในคอ ปอดสองข้างเท่ากัน', { s: 'coarse' }], skin: ['หัวโนขวา', 'หัวด้านขวาโนนิ่มๆ ขนาดลูกมะนาว', { bump: 1 }], limb: ['ซ้ายกระตุก', 'ซีกซ้ายกระตุก แรงซ้าย grade 1 ขวา grade 3 BBK ซ้าย', { weak: 'L', jerk: 'L' }] },
  lab: { dtx: 126, ekg: { t: 'rate 104', r: 'sinus tachycardia' }, ct: { t: 'เลือดรูปเสี้ยวข้างขวา ดันสมองข้ามเส้นกลาง', p: 'sdh', r: 'Acute SDH ข้างขวา midline shift' } }, hold: { ct: ['dzp', 'ยังกระตุกอยู่ค่ะ ได้แต่ภาพเบลอ ให้ยาก่อน'] },
  key: ['limb', 'ct>nsx', 'eyes'],
  tx: { o2: { n: 0, sup: 1, do: 'ดูดเสมหะ O2 ยกหัวเตียง 30 องศา ระวังคอ', say: 'SpO2 98 แล้วค่ะ ใส่ collar ไว้ด้วย', mon: { spo2: 98 } }, dzp: { n: 1, sup: 1, do: '10 mg IV ช้าๆ', say: 'กระตุกเบาลง แต่ยังไม่หยุดค่ะ', st: { shake: .4 } }, aed: { n: 2, sup: 1, do: 'Levetiracetam หรือ fosphenytoin เต็มขนาดตามน้ำหนัก', say: 'หยุดกระตุกแล้วค่ะ แต่ GCS เหลือ E2V2M4', st: { shake: 0, face: { eyes: 'shut', mouth: 'droop' } } }, tube: { n: 0, sup: 1, do: 'GCS 8 ลงมาใส่ท่อ อย่าให้ BP ตกตอน induction', say: 'ใส่ท่อเรียบร้อย EtCO2 36 ค่ะ', mon: { spo2: 99 } }, nsx: { n: 3, do: 'ผ่าตัดระบายเลือดให้เร็วที่สุด', say: 'Neurosurg ดู CT แล้ว "เข้า OR เดี๋ยวนี้!"' },
    bp: ['h', 'BP เหลือ 92/50 ค่ะ! เลือดไปเลี้ยงสมองไม่พอ', { bp: '92/50' }], d50: ['u', 'DTX 126 ค่ะ น้ำตาลสูงยิ่งไม่ดีกับสมองที่บาดเจ็บ'] },
  bye: 'ย่าบอกแล้วว่าบันไดมันลื่น', after: 'หลังผ่าตัดเข้า ICU คุม SBP ไม่ให้ต่ำกว่า 110 เฝ้าชักซ้ำ ทบทวนยาละลายลิ่มเลือดที่กินอยู่',
  tip: 'ชักข้างเดียวในคนแก่ที่ล้ม: หยุดชัก ดูแล airway แล้วรีบ CT', more: 'Focal seizure กับอ่อนแรงซีกเดียวชี้ว่ามีอะไรอยู่ในสมองอีกฝั่ง. BP ตกหรือ SpO2 ตกแม้ครั้งเดียวทำให้ผลลัพธ์แย่ลงมาก. ถามเรื่อง warfarin, DOAC และ aspirin เสมอเพราะต้องแก้ฤทธิ์ก่อนผ่า',
  ref: [['Brain Trauma Foundation 2016', 'https://doi.org/10.1227/NEU.0000000000001432'], ['AES Guideline 2016', 'https://doi.org/10.5698/1535-7597-16.1.48']] });
add('seizing', 'z_sugar', {
  name: 'ลุงเกษม', age: 66, by: 'wife', cc: 'ชัก', say: 'เมียพามาค่ะ ชักที่บ้านหนึ่งครั้ง มาถึงเมื่อกี้ชักอีก', who: 'pim',
  look: look('2 recede grey', 'polo #ffcf4a', 'pants #4b4a63', 'flip', { age: 'old', fat: .7 }), vit: { hr: 112, spo2: 94, bp: '128/80', rr: 22, t: 38.4 }, st: { shake: .9, tint: 'pale', q: .5, sweat: 1, face: { eyes: 'roll', mouth: 'grit' } },
  dx: 'Hypoglycemic seizure จาก UTI', th: 'ชักจากน้ำตาลต่ำ ต้นเหตุคือติดเชื้อทางเดินปัสสาวะและกินไม่ได้',
  ex: { ask: ['กินไม่ลง', 'ไข้ ปัสสาวะแสบ 3 วัน กินไม่ลง แต่ยังฉีด insulin ครบค่ะ'], heart: ['เร็ว', 'HR 112 สม่ำเสมอ ไม่มี murmur', {}], belly: ['เคาะเอวเจ็บ', 'ท้องนุ่ม เคาะเอวซ้ายแล้วสะดุ้ง', { tender: 'flank' }], skin: ['ร้อน เหงื่อ', 'ตัวร้อน เหงื่อแตกเป็นเม็ด', { sweat: 1, hot: 1 }], limb: ['สองข้าง', 'เกร็งกระตุกเท่ากันสองข้าง คอไม่แข็ง', { jerk: 'both' }] },
  lab: { dtx: 28, ekg: { t: 'rate 112', r: 'sinus tachycardia' }, lab: { v: { WBC: '16,800', Na: '133', K: '3.4' }, x: [['UA WBC', '50-100'], ['Nitrite', 'positive']], r: 'ติดเชื้อทางเดินปัสสาวะ' } }, hold: { ct: ['d50', 'ยังกระตุกอยู่ค่ะ นอนนิ่งใน CT ไม่ได้'] },
  key: ['dtx', 'ask', 'belly>abx'],
  tx: { d50: { n: 1, do: '50 mL IV แล้วต่อด้วย 10% dextrose', say: 'หยุดชักแล้วค่ะ DTX 142 เริ่มลืมตา', mon: { hr: 98, spo2: 97 }, st: { shake: 0, tint: '', sweat: 0, face: { eyes: 'half', mouth: 'flat' } } }, abx: { n: 2, do: 'Ceftriaxone 2 g IV เก็บ UA, U/C, H/C ก่อน', say: 'เก็บ culture แล้วให้ ceftriaxone เรียบร้อยค่ะ' },
    dzp: ['f', 'กระตุกเบาลงค่ะ แต่ไม่ตื่นเลย', { rr: -4 }], aed: ['u', 'หยดหมดแล้วยังชักอยู่ค่ะ น้ำตาลยังต่ำ'], mg: ['u', 'ไม่ช่วยค่ะ ยังชักอยู่'], bp: ['u', 'BP ไม่ได้สูงค่ะ'] },
  bye: 'ลุงนึกว่าฉีดครบแล้วจะดี', after: 'หยุดยาเบาหวานไว้ก่อน เจาะ DTX ที่ 15 นาที แล้วทุกชั่วโมงจนนิ่ง สอนกฎวันป่วยก่อนกลับบ้าน',
  tip: 'ชักทุกคนเจาะ DTX แก้น้ำตาลแล้วต้องหาต่อว่าตกเพราะอะไร', more: 'ชักจากน้ำตาลต่ำไม่ต้องให้ยากันชักต่อ แก้ต้นเหตุก็พอ. กินไม่ได้แต่ยังใช้ insulin กับ sulfonylurea คือสูตรของน้ำตาลตก. ไม่มี focal sign และตื่นดีหลังได้น้ำตาล ยังไม่จำเป็นต้อง CT',
  ref: [['ADA Standards of Care 2026, section 6', 'https://doi.org/10.2337/dc26-S006'], ['AES Guideline 2016', 'https://doi.org/10.5698/1535-7597-16.1.48']] });
add('seizing', 'z_preg', {
  name: 'คุณพลอย', age: 29, by: 'husband', cc: 'ชัก', at: 'labor', who: 'jai', say: 'สามีพามาค่ะ ท้อง 38 สัปดาห์ ชักที่บ้าน 3 รอบ',
  look: look('0 pony brown F', 'gown #ffd6e6', 'sarong #ffd6e6', 'bare', { fat: 1 }), vit: { hr: 96, spo2: 95, bp: '172/114', rr: 20, t: 37.0 }, st: { tint: 'pale', q: .3, face: SICK },
  dx: 'Eclampsia', th: 'ครรภ์เป็นพิษระยะชัก',
  ex: { ask: ['ตาพร่า', 'เมื่อคืนปวดหัวมาก ตาพร่า จุกลิ้นปี่ ไม่เคยชักมาก่อนครับ'], eyes: ['3 mm', 'pupil 3 mm เท่ากัน บอกว่ายังเห็นเบลอ', { p: [3, 3] }], belly: ['มดลูกโต', 'มดลูกโตถึงลิ้นปี่ แข็งทุก 3 นาที FHR 130', { preg: 1 }], skin: ['บวม', 'หน้าและมือบวม ไม่เหลือง', { edema: 1 }], limb: ['reflex 3+', 'ขาบวม 2+ reflex ไว 3+ แรงเท่ากันสองข้าง', { dtr: 3 }] },
  lab: { dtx: 98, ekg: { t: 'rate 96', r: 'ปกติ' }, lab: { v: { Plt: '142,000', AST: '44', ALT: '38', Cr: '1.1', Hb: '13.6' }, x: [['UA protein', '3+'], ['Uric acid', '7.2']], r: 'โปรตีนรั่ว เกล็ดเลือดยังไม่ถึงเกณฑ์ HELLP' } },
  key: ['ask', 'limb'],
  tx: { mg: { n: 1, do: '4-6 g IV ใน 20 นาที แล้ว 1-2 g/hr', say: 'loading ครบแล้ว ไม่ชักซ้ำค่ะ reflex 2+' }, bp: { n: 0, do: 'Labetalol หรือ hydralazine IV ให้ต่ำกว่า 160/110 ใน 30-60 นาที', say: 'BP 148/96 ค่ะ สูติเตรียม OR แล้ว', mon: { bp: '148/96' }, st: { face: { eyes: 'open', mouth: 'flat' } } },
    o2: ['f', 'ตะแคงซ้ายแล้วค่ะ SpO2 98 FHR ยังดี', { spo2: 98 }], dzp: ['u', 'ไม่ได้ชักแล้วค่ะ ให้แล้วแม่ซึม ลูกก็ซึม', { rr: -4 }], aed: ['u', 'ให้แล้วค่ะ แต่ครรภ์เป็นพิษกันชักได้ไม่ดีเท่า MgSO4'], tube: ['u', 'รู้ตัวดี หายใจเองพอค่ะ'] },
  bye: 'ลูกยังดิ้นอยู่ใช่ไหมคะ', after: 'พอแม่ stable แล้วคลอด ให้ MgSO4 ต่อถึง 24 ชั่วโมงหลังคลอดหรือหลังชักครั้งสุดท้าย',
  tip: 'ท้องเกิน 20 สัปดาห์แล้วชัก: MgSO4 ลด BP แล้วคลอด', more: 'ก่อนให้โดสต่อเช็ก patellar reflex, RR เกิน 12 และปัสสาวะ เตรียม calcium gluconate ไว้แก้. ในการทดลองขนาดใหญ่ปี 1995 MgSO4 ลดชักซ้ำได้ดีกว่าทั้ง diazepam และ phenytoin. ชักหลังคลอดภายใน 6 สัปดาห์ก็ยังเป็น eclampsia ได้',
  ref: [['ACOG Practice Bulletin 222', 'https://doi.org/10.1097/AOG.0000000000003891'], ['Collaborative Eclampsia Trial 1995, Lancet', 'https://pubmed.ncbi.nlm.nih.gov/7769899/']] });
add('seizing', 'z_alc', {
  name: 'พี่โก้', age: 43, by: 'friend', cc: 'ชัก', who: 'pim', say: 'เพื่อนบ้านพามาค่ะ ชัก 3 นาทีแล้วหยุดเอง ตอนนี้กระสับกระส่าย',
  look: look('3 messy black', 'tank #c9d1e8', 'pants #4b4a63', 'flip', { beard: 1 }), vit: { hr: 122, spo2: 98, bp: '164/102', rr: 22, t: 37.4 }, st: { shake: .3, sweat: 1, tint: 'red', q: .3, face: { eyes: 'wide', mouth: 'wavy', brow: 'worry' } },
  dx: 'Alcohol withdrawal seizure', th: 'ชักจากการหยุดเหล้ากะทันหัน',
  ex: { ask: ['หักดิบเหล้า', 'กินเหล้าทุกวันมาสิบปี เมื่อวานเย็นประกาศหักดิบครับ'], eyes: ['5 mm', 'pupil 5 mm เท่ากันสองข้าง หดดี', { p: [5, 5] }], mouth: ['กัดลิ้น', 'กัดลิ้นด้านซ้าย ไม่มีกลิ่นเหล้าเลย', { blood: 1 }], heart: ['เร็ว', 'HR 122 สม่ำเสมอ ไม่มี murmur', {}], belly: ['นุ่ม', 'ท้องนุ่ม ตับไม่โต ไม่มีน้ำในท้อง', {}], skin: ['เหงื่อแตก', 'เหงื่อท่วม หน้าแดง หัวไม่มีรอยกระแทก', { sweat: 1 }], limb: ['มือสั่น', 'ยื่นแขนแล้วมือสั่นมาก แรงเท่ากันสองข้าง', { tremor: 1 }] },
  lab: { dtx: 102, ekg: { t: 'rate 122', r: 'sinus tachycardia' }, lab: { v: { Na: '135', K: '3.4', AST: '112', ALT: '54', Lactate: '3.0' }, x: [['Mg', '1.6']], r: 'AST เกินสองเท่าของ ALT เข้ากับดื่มหนัก Mg ต่ำเล็กน้อย' }, ct: { t: 'ไม่มีเลือดออก ไม่มี midline shift', p: 'ok', r: 'ปกติ ควรทำในคนชักครั้งแรก' } },
  key: ['ask', 'limb', 'dtx'],
  tx: { dzp: { n: 1, do: '10 mg IV ซ้ำได้ทุก 10-15 นาทีจนนิ่ง', say: 'มือสั่นน้อยลง HR 96 คุยรู้เรื่องแล้วค่ะ', mon: { hr: 96, bp: '142/88' }, st: { shake: 0, sweat: 0, face: { eyes: 'half', mouth: 'flat' } } }, thi: { n: 0, do: '100 mg IV ขึ้นไป ให้ก่อนหรือพร้อม glucose', say: 'ได้ thiamine แล้วค่ะ กัน Wernicke ไว้ก่อน' },
    mg: ['f', 'Mg 1.6 เติมได้ค่ะ แต่ยังสั่นเหมือนเดิม'], aed: ['u', 'หยดหมดแล้ว ยังสั่นเหมือนเดิมค่ะ'], d50: ['u', 'DTX 102 ค่ะ ให้น้ำตาลก่อน thiamine เสี่ยง Wernicke'], bp: ['u', 'BP ลงนิดเดียว ยังสั่น ยังเหงื่อแตกค่ะ', { bp: '156/96' }] },
  bye: 'หักดิบครั้งหน้า ขอหมออยู่ด้วยนะ', after: 'ประเมินซ้ำทุก 1-2 ชั่วโมงใน 6-24 ชั่วโมงแรก เฝ้า delirium tremens ช่วงวันที่ 2-4 แล้วชวนคุยเรื่องเลิกเหล้า',
  tip: 'ชักหลังหยุดเหล้า 6-48 ชั่วโมง ยาหลักคือ benzodiazepine', more: 'Phenytoin ไม่ช่วยป้องกันชักจากถอนเหล้า. ชักครั้งแรกหรือผิดไปจากเดิม ยังต้องหาเลือดออกในสมอง น้ำตาลต่ำ และติดเชื้อ. ชักจากถอนเหล้าราวหนึ่งในสามจะตามด้วย delirium tremens ถ้าไม่ได้รักษา',
  ref: [['ASAM Alcohol Withdrawal Guideline 2020', 'https://www.asam.org/docs/default-source/quality-science/the_asam_clinical_practice_guideline_on_alcohol-1.pdf']] });

/* ================= พิษ ================= */
set('poison', 'พิษ', 'โดนพิษมา 5 คน พิษคนละแบบ', ['tox', 'er', 'med'], [
  ['char', 'Charcoal', 'char', 'u', 'กินหมดแล้วค่ะ ปากดำ แต่อาการเท่าเดิม', null, 'Activated charcoal'],
  ['nac', 'NAC IV', 'nac', 'u', 'หยดหมดขวดแรกแล้วค่ะ อาการเท่าเดิม', null, 'N-acetylcysteine (NAC) IV'],
  ['etoh', 'Ethanol', 'etoh', 'h', 'เมาเพิ่มค่ะ ซึมกว่าเดิมอีก', { rr: -4 }],
  ['hd', 'ฟอกเลือด (HD)', 'hd', 'u', 'nephro ถามกลับมาว่าฟอกอะไรออกคะ'],
  ['o2', 'O2 100%', 'mask', 'f', 'SpO2 ดีอยู่แล้วค่ะ ไม่มีอะไรเปลี่ยน', null, 'O2 100% ทาง mask with bag'],
  ['wash', 'ถอดเสื้อ ล้างตัว', 'tap', 'u', 'ตัวสะอาดดีค่ะ แต่อาการเท่าเดิม'],
  ['iv', 'NSS IV', 'iv', 'f', 'เปิดเส้นให้น้ำแล้วค่ะ'],
  ['atr', 'Atropine IV', 'atr', 'u', 'HR เร็วขึ้น ปากแห้ง ที่เหลือเหมือนเดิมค่ะ', { hr: 24 }],
  ['emet', 'ล้วงคอให้อาเจียน', 'finger', 'h', 'สำลักลงปอดค่ะ! SpO2 ตก', { spo2: -9 }],
  ['home', 'ดีขึ้นแล้ว กลับบ้าน', 'shoe', 'h', 'เดินถึงประตูแล้วทรุดค่ะ ต้องเข็นกลับมา', { hr: 14 }]]);
add('poison', 't_para', {
  name: 'กิ๊ฟ', age: 33, by: 'self', cc: 'อาเจียน', who: 'nam', at: 'lovely', say: 'เดินมาเองค่ะ คลื่นไส้ อาเจียน จุกชายโครงขวาสองวัน',
  look: look('0 bob brown F', 'polo #ffffff stripe #7fb7e8', 'pants #33406f', '#2b2b40'), vit: { hr: 104, spo2: 99, bp: '110/70', rr: 18, t: 37.1 }, st: { tint: 'pale', q: .5, face: SICK },
  dx: 'Paracetamol overdose (กินเกินขนาดซ้ำหลายวัน)', th: 'ตับอักเสบจากพาราเซตามอล กินเกินโดยไม่ตั้งใจ',
  ex: { ask: ['กินพารา', 'ปวดฟัน กินพาราทุก 3 ชั่วโมงมา 4 วัน ยาแก้หวัดสูตรผสมด้วยค่ะ'], eyes: ['3 mm', 'pupil 3 mm เท่ากัน ตาขาวยังไม่เหลือง', { p: [3, 3] }], mouth: ['ฟันผุ', 'ฟันกรามล่างผุ เหงือกบวม', { tooth: 1 }], belly: ['เจ็บ RUQ', 'กดเจ็บชายโครงขวา ไม่มี guarding', { tender: 'ruq' }], limb: ['แรงดี', 'แรงดี ไม่มี asterixis', {}] },
  lab: { dtx: 92, ekg: { t: 'rate 104', r: 'sinus tachycardia' }, lab: { v: { AST: '2,140', ALT: '2,380', HCO3: '21' }, x: [['INR', '1.7'], ['Paracetamol', '24 mcg/mL']], r: 'ตับอักเสบหนัก และยังมียาเหลือในเลือด' }, us: { t: 'ตับปกติ ไม่มีนิ่วในถุงน้ำดี', p: 'liver' } },
  key: ['ask', 'lab'],
  tx: { nac: { n: 1, do: 'อย่างน้อย 300 mg/kg IV ใน 20-24 ชั่วโมงแรก', say: 'เริ่ม drip แล้วค่ะ อาเจียนน้อยลง', st: { tint: '', q: 0, face: { eyes: 'half', mouth: 'flat' } } }, char: ['u', 'กินมา 4 วันแล้วค่ะ ไม่มียาค้างในท้องให้จับ'], hd: ['u', 'nephro ว่ายังไม่ถึงเกณฑ์ค่ะ มี NAC ก็ให้ NAC'], etoh: ['h', 'ตับแย่อยู่แล้วค่ะ! ยิ่งซึม', { rr: -4 }] },
  bye: 'จบเรื่องนี้หนูไปหาหมอฟันแน่นอนค่ะ', after: 'NAC ต่อจนระดับยาต่ำกว่า 10, INR ต่ำกว่า 2 และ AST/ALT ลงชัด INR แย่ลงให้คุยศูนย์ปลูกถ่ายตับ',
  tip: 'บวกพาราจากทุกยาที่กิน AST ขึ้นแล้วก็ยังต้องให้ NAC', more: 'กินเกินขนาดซ้ำหลายวันใช้ Rumack-Matthew nomogram ไม่ได้ ตัดสินจากระดับยากับ AST/ALT. ยาแก้หวัดสูตรผสมและยาคลายกล้ามเนื้อหลายยี่ห้อมีพาราอยู่ในนั้น. ถามวิธีกินจริงเป็นเม็ดต่อวัน อย่าถามแค่ว่ากินพาราไหม',
  ref: [['Dart 2023, JAMA Network Open', 'https://pubmed.ncbi.nlm.nih.gov/37552484/']] });
add('poison', 't_pq', {
  name: 'ลุงจ่อย', age: 58, by: 'son', cc: 'อาเจียน แสบปาก', at: 'korat', who: 'jai', say: 'ลูกพามาค่ะ แสบปาก อาเจียนออกมาสีเขียวอมฟ้า',
  look: look('4 short grey', 'indigo #3d5690', 'pants #6b5a4a', 'bare', { hat: 'straw', age: 'old' }), vit: { hr: 110, spo2: 97, bp: '118/74', rr: 22, t: 36.9 }, st: { tint: 'pale', q: .4, face: HURT },
  dx: 'Paraquat ingestion', th: 'กลืนยาฆ่าหญ้า paraquat เพราะเก็บไว้ในขวดน้ำอัดลม',
  ex: { ask: ['หยิบผิดขวด', 'หยิบขวดน้ำอัดลมในโรงเก็บของมาดื่ม กลืนไปอึกนึง ชั่วโมงก่อนครับ'], mouth: ['แผลไหม้', 'ลิ้นและกระพุ้งแก้มไหม้ มีคราบสีเขียวฟ้า', { burn: 1, stain: '#3fa7a0' }], heart: ['เร็ว', 'HR 110 สม่ำเสมอ ไม่มี murmur', {}], belly: ['เจ็บลิ้นปี่', 'กดเจ็บลิ้นปี่ ไม่มี guarding', { tender: 'epi' }], skin: ['คราบเขียว', 'คราบสีเขียวฟ้าเปื้อนเสื้อกับแขน', { stain: '#3fa7a0' }] },
  lab: { dtx: 116, ekg: { t: 'rate 110', r: 'sinus tachycardia' }, lab: { v: { K: '3.5', Cr: '1.0' }, x: [['Urine dithionite', 'น้ำเงิน']], r: 'ปัสสาวะเปลี่ยนเป็นสีน้ำเงิน ยาเข้ากระแสเลือดแล้ว' } },
  key: ['mouth', 'ask'],
  tx: { char: { n: 1, do: 'Charcoal 100 g หรือ Fuller earth 150 g ให้เร็วที่สุด อาเจียนก็ให้ซ้ำ', say: 'กลืนลงหมดแล้วค่ะ ให้ยาแก้อาเจียนไปด้วย' }, wash: { n: 0, sup: 1, do: 'บ้วนปาก ถอดเสื้อ ล้างผิวด้วยน้ำกับสบู่', say: 'ถอดเสื้อ ล้างตัว บ้วนปากแล้วค่ะ', st: { open: 1 } },
    o2: ['h', 'หยุดก่อนค่ะ! SpO2 97 อยู่แล้ว O2 ทำให้ปอดพังเร็วขึ้น'], hd: ['f', 'ศูนย์พิษว่า hemoperfusion ได้ถ้าเริ่มใน 4 ชั่วโมงค่ะ จัดให้ต่อ'], nac: ['f', 'ศูนย์พิษให้เสริมได้ในบางรายค่ะ'], iv: ['f', 'ดีค่ะ ให้ปัสสาวะออกดีไว้ ไตคือทางขับพิษ'], emet: ['h', 'แผลไหม้ซ้ำอีกรอบค่ะ! อาเจียนเป็นเลือด', { hr: 16 }], home: ['h', 'ยังไม่ได้ค่ะ! ปอดกับไตจะแย่ทีหลังอีกหลายวัน'] },
  bye: 'ขวดน้ำอัดลมในสวน พรุ่งนี้ลุงทิ้งหมดเลย', after: 'ต้องเฝ้าไตและปอดอีกหลายวัน พยากรณ์ขึ้นกับปริมาณและเวลา คุยกับครอบครัวตรงๆ ตั้งแต่วันแรก', stamp: 'ทันเวลา!',
  tip: 'Paraquat: ตัวดูดซับให้เร็วที่สุด ไม่ให้ O2 ถ้า SpO2 ยังเกิน 90', more: 'ทุกนาทีที่ช้า ยาดูดซึมเพิ่ม. ไทยห้ามใช้ paraquat ตั้งแต่มิถุนายน 2563 แต่ของเก่ายังค้างตามบ้าน. ปัสสาวะสีน้ำเงินเข้มบอกพยากรณ์ไม่ดี. ศูนย์พิษรามาฯ มีสูตร cyclophosphamide กับ dexamethasone โทร 1367 ทุกราย',
  ref: [['ศูนย์พิษวิทยารามาธิบดี: Paraquat, adult treatment', 'https://www.rama.mahidol.ac.th/poisoncenter/sites/default/files/public/Protocol/41_Paraquat_Adult%20treatment.pdf'], ['LITFL: Paraquat toxicity', 'https://litfl.com/paraquat-toxicity/']] });
add('poison', 't_h2s', {
  name: 'น้องบาส', age: 24, by: 'crew', cc: 'หมดสติ', who: 'ek', at: 'korat', say: 'กู้ภัยยกขึ้นมาจากบ่อบำบัดน้ำเสียค่ะ เรียกไม่ตื่น',
  look: look('2 short black', 'jacket #ff9a3d', 'pants #4b4a63', '#2b2b40'), vit: { hr: 126, spo2: 91, bp: '92/54', rr: 28, t: 36.5 }, st: { tint: 'grey', q: .5, rr: 28, face: OUT },
  dx: 'Hydrogen sulfide poisoning', th: 'พิษแก๊สไข่เน่าในที่อับอากาศ',
  ex: { ask: ['ลงบ่อ ฟุบ', 'ลงไปล้างบ่อแป๊บเดียวก็ฟุบ คนลงไปช่วยก็เกือบล้มตามครับ'], eyes: ['ตาแดง', 'pupil 4 mm เท่ากัน ตาแดง น้ำตาไหล', { p: [4, 4], red: 1, tear: 1 }], mouth: ['กลิ่นไข่เน่า', 'เสื้อผ้ากับลมหายใจกลิ่นเหมือนไข่เน่า', { smell: 'ไข่เน่า' }], lung: ['crep ล่าง', 'crepitation ชายปอดสองข้างเล็กน้อย', { s: 'base' }], heart: ['เร็ว', 'HR 126 สม่ำเสมอ ไม่มี murmur', {}], skin: ['เหรียญดำ', 'ตัวเปียกน้ำเสีย เหรียญในกระเป๋ากลายเป็นสีดำ', { coin: 1 }], limb: ['E2V2M5', 'ขยับได้เองสองข้างเท่ากัน GCS E2V2M5', { flop: 1 }] },
  lab: { dtx: 156, ekg: { t: 'rate 126', r: 'sinus tachycardia' }, lab: { v: { pH: '7.12', HCO3: '11', Lactate: '11.4' }, x: [['COHb', '1.2 %']], r: 'Lactic acidosis หนัก เซลล์ใช้ O2 ไม่ได้ COHb ปกติ' }, cxr: { t: 'ฝ้าจางๆ ชายปอดสองข้าง', p: 'base', r: 'ปอดเริ่มบวมน้ำจากแก๊สระคายเคือง' } },
  key: ['mouth', 'ask'],
  tx: { o2: { n: 1, sup: 1, do: '100% ทันที ซึมมากหรือหายใจไม่พอให้ใส่ท่อ', say: 'SpO2 98 แล้วค่ะ เริ่มขยับแขนขา', mon: { spo2: 98, hr: 108 }, st: { tint: '', q: 0, face: { eyes: 'half', mouth: 'wavy' } } }, wash: { n: 0, sup: 1, do: 'ทำในที่ลมถ่ายเท ใส่ PPE เสื้อผ้าใส่ถุงมัดปาก', say: 'ถอดเสื้อผ้าเปียกใส่ถุง ล้างตัวแล้วค่ะ', st: { open: 1 } },
    iv: ['f', 'BP 104/62 ค่ะ', { bp: '104/62' }], char: ['u', 'เป็นแก๊สค่ะ ไม่ได้กินเข้าไป'], home: ['h', 'ยังเรียกไม่ค่อยตื่นเลยค่ะ!'] },
  bye: 'ผมลงไปแค่แป๊บเดียวเองนะ', after: 'เฝ้าปอดบวมน้ำอย่างน้อย 24 ชั่วโมง ตรวจตา ตามประเมินความจำและสมาธิหลังกลับบ้าน',
  tip: 'กลิ่นไข่เน่าหายไปเพราะจมูกดับ แก๊สยังอยู่ คนช่วยห้ามลงไปมือเปล่า', more: 'ยังไม่มี antidote ที่พิสูจน์แล้ว หลักคือ O2 100% พยุงการหายใจและ BP. Sodium nitrite มีในบางแนวทางถ้าให้ได้เร็วมาก ปรึกษา 1367. ก่อนลงที่อับอากาศต้องวัดแก๊สและมีคนเฝ้าข้างบน คนที่ตายจำนวนมากคือคนที่ลงไปช่วย',
  ref: [['ATSDR: Medical Management Guidelines, Hydrogen Sulfide', 'https://wwwn.cdc.gov/TSP/MMG/MMGDetails.aspx?mmgid=385&toxid=67']] });
add('poison', 't_meth', {
  name: 'ช่างเอก', age: 39, by: 'crew', cc: 'อาเจียน หอบ', who: 'nam', at: 'lovely', say: 'เพื่อนร่วมงานพามาค่ะ อาเจียน ปวดหัว หายใจแรง',
  look: look('3 buzz black', 'polo #8d9cbc', 'jeans #3d5690 #6b4129', '#8a5f38', { beard: 1 }), vit: { hr: 114, spo2: 99, bp: '124/78', rr: 34, t: 36.7 }, st: { rr: 34, deep: 1.5, tint: 'pale', q: .4, face: { eyes: 'dizzy', mouth: 'gasp' } },
  dx: 'Methanol poisoning', th: 'พิษ methanol จากยาดองที่ผสมแอลกอฮอล์ปลอม',
  ex: { ask: ['ยาดอง', 'เมื่อคืนกินยาดองหน้าไซต์งาน ในวงมีอีกคนตาพร่าเหมือนกันครับ'], eyes: ['6 mm ช้า', 'pupil 6 mm หดช้ามาก บอกว่าเห็นเหมือนหิมะตก', { p: [6, 6], slow: 1, snow: 1 }], mouth: ['แห้ง', 'ปากแห้ง แทบไม่ได้กลิ่นเหล้าแล้ว', { dry: 1 }], lung: ['หอบลึก', 'หายใจลึกและเร็ว ปอดใสทั้งสองข้าง', { s: 'deep' }], heart: ['เร็ว', 'HR 114 สม่ำเสมอ ไม่มี murmur', {}], belly: ['เจ็บลิ้นปี่', 'กดเจ็บลิ้นปี่เล็กน้อย', { tender: 'epi' }] },
  lab: { dtx: 118, ekg: { t: 'rate 114', r: 'sinus tachycardia' }, lab: { v: { pH: '7.04', HCO3: '6', Na: '140', K: '5.2', Cl: '102', Lactate: '3.2' }, x: [['Serum osm', '352'], ['Ketone', 'negative']], r: 'Anion gap 32 osmolar gap 60 ไม่มี ketone' } },
  key: ['eyes', 'lab'],
  tx: { etoh: { n: 1, do: '10% ethanol 800 mg/kg IV ใน 1 ชั่วโมง หรือ fomepizole ถ้ามี', say: 'เริ่ม ethanol แล้วค่ะ เอนไซม์ไม่ว่างไปทำพิษเพิ่ม' }, hd: { n: 2, do: 'ตามัว หรือ pH ต่ำกว่า 7.25 ให้ฟอก และให้ folinic acid ด้วย', say: 'nephro เปิดเครื่องแล้วค่ะ pH เริ่มขึ้น', mon: { rr: 22, hr: 96 }, st: { rr: 22, deep: 1, face: { eyes: 'half', mouth: 'flat' } } },
    char: ['u', 'Charcoal จับแอลกอฮอล์ไม่ได้ค่ะ'], atr: ['u', 'pupil โตอยู่แล้วค่ะ ยิ่งโตไปอีก', { hr: 24 }], iv: ['f', 'ให้น้ำกับ NaHCO3 ไปด้วยค่ะ'] },
  bye: 'ผมโทรตามเพื่อนในวงให้มาด้วยนะ', after: 'ตรวจจอตาและลานสายตาซ้ำ ตามทุกคนในวงเดียวกันมาตรวจ แม้ยังไม่มีอาการ',
  tip: 'เลือดเป็นกรด anion gap กว้าง ตามัว: ethanol ทันที แล้วฟอกเลือด', more: 'Ethanol แย่งเอนไซม์ alcohol dehydrogenase ไม่ให้ methanol กลายเป็น formic acid ที่ทำลายจอตา. แรกๆ osmolar gap กว้าง ต่อมา anion gap กว้างแทน. ช่วงแรกอาจดูแค่เมาแล้วหลับ อาการมาหลัง 12-24 ชั่วโมง โดยเฉพาะถ้าดื่มเหล้าจริงปนไปด้วย',
  ref: [['ศูนย์พิษวิทยารามาธิบดี: Methanol algorithm', 'https://www.rama.mahidol.ac.th/poisoncenter/sites/default/files/public/Protocol/35_Methanol%20Algorithm.pdf'], ['AACT 2002: Methanol poisoning', 'https://pubmed.ncbi.nlm.nih.gov/12216995/']] });
add('poison', 't_mush', {
  name: 'แม่ใหญ่คำ', age: 56, by: 'daughter', cc: 'อาเจียน ถ่ายเหลว', at: 'korat', who: 'jai', say: 'ลูกพามาค่ะ อาเจียน ถ่ายเหลวตั้งแต่ตีห้า ตอนนี้ว่าดีขึ้นแล้ว',
  look: look('3 bun grey F', 'indigo #4a5b9a', 'sarong #a0475a', 'flip', { age: 'old' }), vit: { hr: 108, spo2: 98, bp: '98/62', rr: 18, t: 37.0 }, st: { tint: 'pale', q: .5, face: { eyes: 'half', mouth: 'smile' } },
  dx: 'Amatoxin mushroom poisoning', th: 'พิษเห็ดระโงกหิน พิษต่อตับที่มาช้า',
  ex: { ask: ['แกงเห็ดป่า', 'หกโมงเย็นวานกินแกงเห็ดระโงก ตีห้าอาเจียนกันทั้งบ้านค่ะ'], eyes: ['ตาลึก', 'ตาลึกโหล pupil 3 mm ตาขาวยังไม่เหลือง', { p: [3, 3] }], mouth: ['แห้ง', 'ปากแห้งมาก ลิ้นเป็นฝ้า', { dry: 1 }], heart: ['เร็ว', 'HR 108 สม่ำเสมอ ไม่มี murmur', {}], belly: ['ลำไส้ดัง', 'กดเจ็บนิดๆ ทั่วท้อง bowel sound ดัง ตับไม่โต', { tender: 'all' }], skin: ['แห้ง', 'ผิวแห้ง จับตั้งช้า CRT 3 วินาที', { dry: 1, crt: 3 }] },
  lab: { dtx: 88, ekg: { t: 'rate 108', r: 'sinus tachycardia' }, lab: { v: { AST: '88', ALT: '74', HCO3: '17', K: '3.1', BUN: '32', Cr: '1.3' }, x: [['INR', '1.1']], r: 'ขาดน้ำ ตับเพิ่งเริ่มขึ้น วันแรกตัวเลขยังหลอก' } },
  key: ['ask', 'lab'],
  tx: { iv: { n: 0, sup: 1, do: 'Crystalloid ให้ปัสสาวะออกดี แก้ K ไปด้วย', say: 'BP 112/70 ปัสสาวะเริ่มออกค่ะ', mon: { bp: '112/70', hr: 92 }, st: { tint: '', q: 0 } }, char: { n: 0, do: '50 g แล้ว 25 g ทุก 6 ชั่วโมง พิษวนกลับทางน้ำดี', say: 'เริ่ม charcoal แบบให้ซ้ำแล้วค่ะ' }, nac: { n: 0, do: '150 mg/kg ใน 1 ชั่วโมง แล้ว 50 mg/kg ใน 4 ชั่วโมง แล้วต่อเนื่อง', say: 'เริ่ม NAC drip แล้วค่ะ' },
    home: ['h', 'อย่าเพิ่งค่ะ! ดีขึ้นวันแรก แล้วตับวายวันที่ 2-3'], hd: ['u', 'nephro ว่ายังไม่มีข้อบ่งชี้ค่ะ'] },
  bye: 'เห็ดที่เหลือในหม้อ แม่เทถิ้มแล้วเด้อ', after: 'ตรวจ AST/ALT, INR, Cr ทุกวันอย่างน้อย 3 วัน ตามทุกคนที่กินหม้อเดียวกันมานอนโรงพยาบาลด้วย',
  tip: 'อาเจียนหลังกินเห็ดเกิน 6 ชั่วโมง ถือว่าเป็นเห็ดพิษต่อตับไว้ก่อน', more: 'Amatoxin เดินเป็นสามช่วง: ท้องเสีย ดูเหมือนดีขึ้น แล้วตับวาย. ศูนย์พิษรามาฯ แนะนำ charcoal ให้ซ้ำกับ NAC ส่วน penicillin G และ silymarin เป็นตัวเสริม. เห็ดที่ทำให้อาเจียนเร็วใน 1-3 ชั่วโมงมักไม่อันตรายเท่า แต่กินหลายชนิดปนกันก็เชื่อเวลาไม่ได้',
  ref: [['ศูนย์พิษวิทยารามาธิบดี: Adult mushroom ingestion', 'https://www.rama.mahidol.ac.th/poisoncenter/sites/default/files/public/Adult%20Mushroom%20ingestion.pdf'], ['Trakulsrichai 2017, Int J Gen Med', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5679676']] });

/* ================= หอบ ================= */
set('breath', 'หอบ', 'หอบมา 5 คน ปอดเสียงไม่เหมือนกัน', ['med', 'er'], [
  ['neb', 'พ่นขยายหลอดลม', 'neb', 'u', 'พ่นแล้วมือสั่น ใจสั่น แต่ยังหอบเท่าเดิมค่ะ', { hr: 12 }, 'พ่น salbutamol + ipratropium'],
  ['adr', 'Adrenaline IM', 'adrs', 'u', 'ใจสั่นมากค่ะ ยังหอบเท่าเดิม', { hr: 20 }, 'Adrenaline 0.5 mg IM'],
  ['needle', 'เจาะระบายลม', 'needle14', 'h', 'ไม่มีลมออกมาค่ะ ได้แผลที่อกแทน', { spo2: -5 }],
  ['iv', 'NSS IV', 'iv', 'f', 'เปิดเส้นให้น้ำแล้วค่ะ ยังหอบอยู่'],
  ['ins', 'Insulin IV drip', 'ins', 'h', 'DTX เหลือ 48 ค่ะ! ต้องรีบให้น้ำตาล', { hr: 16 }],
  ['ntg', 'NTG IV', 'ntg', 'u', 'BP ลงนิดหน่อย ปวดหัว ยังหอบเท่าเดิมค่ะ'],
  ['niv', 'NIV (BiPAP)', 'niv', 'u', 'ใส่แล้วอึดอัด ดึงหน้ากากออกค่ะ ยังหอบอยู่'],
  ['lasix', 'Furosemide IV', 'lasix', 'u', 'ปัสสาวะออกเยอะ แต่ยังหอบเท่าเดิมค่ะ', { hr: 8 }],
  ['ster', 'Steroid IV', 'dex', 'f', 'ให้แล้วค่ะ กว่าจะออกฤทธิ์ก็หลายชั่วโมง'],
  ['abx', 'ATB IV', 'cef', 'u', 'ให้แล้วค่ะ แต่ไม่มีไข้ ไม่มีเสมหะ']]);
add('breath', 'd_asth', {
  name: 'โบว์', age: 23, by: 'mate', cc: 'หอบ', say: 'รูมเมทพามาค่ะ หอบตั้งแต่เที่ยงคืน พูดได้ทีละคำ',
  look: look('0 pony brown F', 'tee #7fe0d0', 'shorts #4b5a8f', '#ffffff'), vit: { hr: 132, spo2: 88, bp: '128/82', rr: 36, t: 36.9 }, st: { tint: 'blue', q: .3, sweat: 1, rr: 36, face: PANT },
  dx: 'Severe asthma exacerbation', th: 'หอบหืดกำเริบรุนแรง',
  ex: { ask: ['บ้านมีแมว', 'ไปนอนบ้านเพื่อนที่มีแมว ยาพ่นหมดมาเป็นเดือนแล้วค่ะ'], mouth: ['ปกติ', 'ปากไม่บวม ไม่มี stridor พูดได้ทีละคำ', {}], lung: ['wheeze', 'wheeze สองข้าง หายใจออกยาว ลมเข้าน้อย', { s: 'wheeze' }], heart: ['เร็ว', 'HR 132 JVP ไม่โป่ง ไม่มี murmur', {}], skin: ['เหงื่อ', 'เหงื่อออก ไม่มีผื่น ไม่บวม', { sweat: 1 }], limb: ['ไม่บวม', 'น่องไม่บวม ไม่เจ็บ ใช้กล้ามเนื้อคอช่วยหายใจ', {}] },
  lab: { dtx: 124, ekg: { t: 'rate 132', r: 'sinus tachycardia' }, lab: { v: { pH: '7.37', HCO3: '24', K: '3.6' }, x: [['pCO2', '42']], r: 'หอบ 36 ครั้งแต่ pCO2 ปกติ แปลว่าเริ่มล้า' }, cxr: { t: 'ปอดพองดำสองข้าง กะบังลมแบน', p: 'hyper', r: 'Hyperinflation' } },
  key: ['lung', 'ask'],
  tx: { neb: { n: 1, do: 'Salbutamol กับ ipratropium 3 โดสในชั่วโมงแรก ใช้ O2 พ่น', say: 'ลมเข้าดีขึ้น พูดได้เป็นประโยคแล้วค่ะ', mon: { spo2: 95, rr: 24, hr: 124 }, st: { tint: '', q: 0, rr: 24, face: { eyes: 'half', mouth: 'flat' } } }, ster: { n: 0, do: 'Prednisolone 40-50 mg กิน หรือ IV ถ้ากลืนไม่ได้ ภายในชั่วโมงแรก', say: 'ได้ steroid แล้วค่ะ กันกลับมาหอบซ้ำ' },
    adr: ['f', 'ดีขึ้นนิดหน่อย แต่ใจสั่นมากค่ะ', { hr: 20, spo2: 2 }], lasix: ['u', 'ปอดไม่ได้มีน้ำค่ะ ปากแห้งกว่าเดิม', { hr: 8 }] },
  bye: 'แมวน่ารัก แต่หนูคงต้องวิดีโอคอลแทน', after: 'ดูอาการอย่างน้อย 3-4 ชั่วโมงหลังดีขึ้น กลับบ้านพร้อม ICS-formoterol และแผนรับมือตอนกำเริบ',
  tip: 'หอบหืดกำเริบ: ยาขยายหลอดลมกับ steroid ในชั่วโมงแรก', more: 'หอบมากควรมี pCO2 ต่ำ ถ้าปกติหรือสูงแปลว่ากำลังจะหมดแรง. พ่น 3 รอบแล้วไม่ดี ให้ MgSO4 2 g IV ใน 20 นาที. ปอดเงียบ ซึม หรือ SpO2 ไม่ขึ้น เตรียมใส่ท่อ. ใช้แต่ยาพ่นฉุกเฉินโดยไม่มี ICS เพิ่มความเสี่ยงตาย',
  ref: [['GINA 2026', 'https://ginasthma.org']] });
add('breath', 'd_ana', {
  name: 'นิว', age: 21, by: 'friend', cc: 'หอบ', at: 'korat', who: 'ek', say: 'เพื่อนในค่ายพามาค่ะ หอบ แน่นหน้าอก เวียนหัวจะล้ม',
  look: look('2 short black', 'tee #4a8fd6', 'pants #6b5a4a', '#8a5f38'), vit: { hr: 136, spo2: 90, bp: '76/42', rr: 32, t: 36.8 }, st: { rash: 1, tint: 'red', q: .4, sweat: 1, rr: 32, face: { eyes: 'pain', mouth: 'gasp', brow: 'worry' } },
  dx: 'Anaphylaxis', th: 'แพ้รุนแรงจากต่อต่อย',
  ex: { ask: ['ต่อต่อย', 'โดนต่อต่อยที่คอ สักสิบนาทีก็เริ่มหอบครับ'], mouth: ['ปากบวม', 'ริมฝีปากกับลิ้นบวม เสียงแหบ', { swell: 1 }], lung: ['wheeze', 'wheeze ทั้งสองข้าง ลมเข้าเท่ากัน', { s: 'wheeze' }], heart: ['เร็ว', 'HR 136 ชีพจรเบา JVP ไม่โป่ง', {}], belly: ['ปวดบิด', 'ปวดบิด อยากอาเจียน กดไม่มี guarding', { tender: 'all' }], skin: ['ลมพิษ', 'ลมพิษขึ้นทั้งตัว คัน มือเท้าอุ่น', { hives: 1 }] },
  lab: { dtx: 132, ekg: { t: 'rate 136', r: 'sinus tachycardia' }, lab: { v: { Lactate: '3.9', HCO3: '19' }, r: 'ช็อกเริ่มทำให้ lactate ขึ้น ไม่ต้องรอผลก่อนรักษา' }, cxr: { t: 'ปอดพองเล็กน้อย หัวใจไม่โต', p: 'hyper' } },
  key: ['skin', 'ask'],
  tx: { adr: { n: 1, do: '0.5 mg IM กลางต้นขาด้านนอก ซ้ำได้ทุก 5-15 นาที', say: 'BP 96/58 เสียง wheeze เบาลงค่ะ', mon: { bp: '96/58', spo2: 95, hr: 124 }, st: { tint: '', q: 0, face: { eyes: 'half', mouth: 'flat' } } }, iv: { n: 2, do: 'นอนราบ ยกขา crystalloid 1-2 ลิตรเร็วๆ', say: 'BP 112/68 หน้ามืดหายแล้วค่ะ', mon: { bp: '112/68', hr: 106, rr: 22 }, st: { rash: 0, sweat: 0 } },
    neb: ['f', 'wheeze เบาลงนิดนึง แต่ BP ยัง 76 ค่ะ', { spo2: 1 }], ster: ['f', 'กว่าจะออกฤทธิ์ก็หลายชั่วโมงค่ะ BP ยัง 76'], ntg: ['h', 'BP เหลือ 54/28 ค่ะ!!', { bp: '54/28' }], lasix: ['h', 'BP เหลือ 62/34 ค่ะ! น้ำยิ่งหาย', { bp: '62/34' }], niv: ['h', 'ใส่แล้ว BP ตกอีกค่ะ!', { bp: '64/36' }] },
  bye: 'ต่อตัวเดียวเองนะพี่', after: 'เฝ้าอย่างน้อย 6-12 ชั่วโมงเพราะกลับมาเป็นซ้ำได้ สอนใช้ adrenaline และส่งตรวจภูมิแพ้',
  tip: 'หอบ BP ตก มีลมพิษ: adrenaline IM มาก่อนยาทุกตัว', more: 'CPM กับ steroid ไม่ช่วยชีวิตในนาทีแรก อย่าให้แทน adrenaline. ไม่มีผื่นก็เป็น anaphylaxis ได้ ราว 1 ใน 10. นอนราบ อย่าให้ลุกพรวด. ไม่ขึ้นหลัง IM 2 ครั้งให้ adrenaline drip. กินยา beta-blocker อยู่และไม่ตอบสนอง ให้ glucagon',
  ref: [['WAO Anaphylaxis Guidance 2020', 'https://doi.org/10.1016/j.waojou.2020.100472']] });
add('breath', 'd_ptx', {
  name: 'เติร์ก', age: 22, by: 'self', cc: 'หอบ', say: 'เดินมาเองค่ะ เจ็บอกแปล๊บเดียว แล้วหอบขึ้นเรื่อยๆ',
  look: look('1 part black', 'tee #2b2b40', 'jeans #3d5690', '#ffffff'), vit: { hr: 138, spo2: 82, bp: '78/50', rr: 38, t: 36.7 }, st: { tint: 'blue', q: .5, sweat: 1, rr: 38, face: PANT },
  dx: 'Tension pneumothorax', th: 'ลมรั่วในช่องเยื่อหุ้มปอดซ้าย กดหัวใจ',
  ex: { ask: ['เจ็บแปล๊บ', 'ยกกล่องอยู่ เจ็บแปล๊บที่อกซ้าย หายใจ... ไม่เข้าครับ'], lung: ['ซ้ายเงียบ', 'ข้างซ้ายไม่มีเสียงลม เคาะโปร่ง ขวาปกติ', { s: 'left0' }], heart: ['JVP โป่ง', 'JVP โป่ง trachea เบี้ยวไปทางขวา', { jvp: 1, trach: 1 }], skin: ['เย็น เหงื่อ', 'ตัวเย็น เหงื่อแตก ไม่มีผื่น', { sweat: 1, cold: 1 }], limb: ['สูงผอม', 'ตัวสูงผอม นิ้วเหลืองจากบุหรี่ ขาไม่บวม', {}] },
  lab: { dtx: 118, ekg: { t: 'rate 138', r: 'sinus tachycardia' }, lab: { v: { pH: '7.29', Lactate: '4.8' }, x: [['pCO2', '50']], r: 'หายใจไม่พอและเริ่มช็อก' }, cxr: { t: 'อกซ้ายดำสนิท ไม่มีลายปอด หัวใจถูกดันไปขวา', p: 'tpx', r: 'Tension pneumothorax ฟิล์มที่ไม่ควรได้เห็น' }, us: { t: 'ข้างซ้ายไม่มี lung sliding', p: 'slide', r: 'Pneumothorax ข้างซ้าย' } }, slow: { cxr: ['ไปห้อง X-ray แล้ว BP ลงเหลือ 62/38 ค่ะ!', { bp: '62/38', spo2: 74 }] },
  key: ['lung', 'heart'],
  tx: { needle: { n: 1, do: 'ช่องซี่โครงที่ 4-5 หน้าต่อ midaxillary line แล้วใส่ ICD ต่อ', say: 'ลมพุ่งออกมาเลยค่ะ! BP 110/70', mon: { bp: '110/70', spo2: 95, hr: 110, rr: 22 }, st: { tint: '', q: 0, sweat: 0, rr: 22, face: { eyes: 'happy', mouth: 'laugh' } } },
    niv: ['h', 'ดันลมเข้าไปอีก BP เหลือ 56/30 ค่ะ!!', { bp: '56/30' }], iv: ['f', 'BP 84/52 ค่ะ ขึ้นนิดเดียว หัวใจยังถูกกดอยู่', { bp: '84/52' }], ntg: ['h', 'BP เหลือ 52/30 ค่ะ!!', { bp: '52/30' }], lasix: ['h', 'BP เหลือ 60/34 ค่ะ!', { bp: '60/34' }] },
  bye: 'บุหรี่ซองนี้ ฝากหมอทิ้งด้วยครับ', after: 'ใส่ ICD แล้วค่อยถ่ายฟิล์มยืนยัน ชวนเลิกบุหรี่ คุยเรื่องโอกาสเป็นซ้ำและการดำน้ำ',
  tip: 'ปอดข้างเดียวเงียบ BP ตก JVP โป่ง: เจาะเลย ไม่รอ X-ray', more: 'วินิจฉัยจากคนไข้ ไม่ต้องมีฟิล์ม. ATLS แนะนำผู้ใหญ่ให้เจาะที่ช่องซี่โครงที่ 4 หรือ 5 หน้าต่อ midaxillary line เพราะผนังอกบางกว่า. คนไข้บนเครื่องช่วยหายใจที่ BP ตกกะทันหัน ต้องนึกถึงทุกครั้ง. JVP อาจไม่โป่งถ้าเสียเลือดด้วย',
  ref: [['ATLS 11', ''], ['BTS Guideline for Pleural Disease 2023', 'https://doi.org/10.1136/thorax-2022-219784']] });
add('breath', 'd_dka', {
  name: 'แพรว', age: 20, by: 'mum', cc: 'หอบ', say: 'แม่พามาค่ะ หอบมาสองวัน ไม่ไอ ไม่มีไข้',
  look: look('0 long black F', 'tee #ff9dbb heart #fff', 'shorts #4b5a8f', '#ffffff'), vit: { hr: 122, spo2: 99, bp: '98/60', rr: 34, t: 36.8 }, st: { rr: 34, deep: 1.6, tint: 'pale', q: .5, face: SICK },
  dx: 'Diabetic ketoacidosis', th: 'เลือดเป็นกรดจากเบาหวานที่เพิ่งเป็น',
  ex: { ask: ['ฉี่บ่อย', 'เดือนนี้หิวน้ำ ฉี่บ่อย ผอมลง 6 กิโล เมื่อวานอาเจียนทั้งวันค่ะ'], mouth: ['กลิ่นผลไม้', 'ปากแห้งผาก ลมหายใจกลิ่นเหมือนผลไม้สุก', { dry: 1, smell: 'ผลไม้สุก' }], lung: ['หอบลึก', 'หายใจลึกและเร็ว ปอดใสทั้งสองข้าง', { s: 'deep' }], heart: ['เร็ว', 'HR 122 ชีพจรเบา JVP แฟบ', {}], belly: ['ปวดทั่วๆ', 'ปวดท้องทั่วๆ กดไม่มี guarding', { tender: 'all' }], skin: ['แห้ง', 'ผิวแห้ง จับตั้งช้า CRT 3 วินาที', { dry: 1, crt: 3 }] },
  lab: { dtx: 512, ekg: { t: 'rate 122', r: 'sinus tachycardia T ไม่แหลม' }, lab: { v: { pH: '7.06', HCO3: '6', Na: '131', K: '4.8', Cl: '95', Cr: '1.2' }, x: [['Ketone', '5.8 mmol/L']], r: 'Anion gap 30 ketone สูง K 4.8 เริ่ม insulin ได้' } },
  key: ['dtx', 'lung', 'lab>ins'],
  tx: { iv: { n: 1, sup: 1, do: 'Crystalloid 500-1,000 mL/hr ใน 2-4 ชั่วโมงแรก', say: 'BP 112/68 HR เริ่มลงแล้วค่ะ', mon: { bp: '112/68', hr: 106 }, st: { q: .2 } }, ins: { n: 2, do: '0.1 unit/kg/hr เริ่มเมื่อ K 3.5 ขึ้นไป และเติม K ไปพร้อมกัน', say: 'DTX 430 ลงช้าๆ หอบน้อยลงค่ะ', mon: { rr: 24, hr: 98 }, st: { rr: 24, deep: 1.2, tint: '', face: { eyes: 'half', mouth: 'flat' } } },
    neb: ['u', 'ปอดใสอยู่แล้วค่ะ ใจสั่นเปล่าๆ', { hr: 12 }], niv: ['u', 'ปอดไม่ได้ผิดปกติค่ะ เขาหอบเพื่อไล่กรด'], lasix: ['h', 'น้ำยิ่งแห้ง BP 82/48 ค่ะ!', { bp: '82/48' }], ntg: ['h', 'BP เหลือ 70/40 ค่ะ!!', { bp: '70/40' }], ster: ['u', 'DTX วิ่งขึ้นเป็น HI เลยค่ะ'] },
  bye: 'หนูนึกว่าผอมเพราะวิ่งตอนเช้า', after: 'เจาะ DTX ทุกชั่วโมง K ทุก 2-4 ชั่วโมง น้ำตาลต่ำกว่า 250 เติม dextrose อย่าหยุด insulin จนกว่ากรดจะหาย',
  tip: 'หอบลึกแต่ปอดใส ให้คิดถึงเลือดเป็นกรด เจาะ DTX', more: 'น้ำมาก่อน แล้วดู K ก่อนเริ่ม insulin: ต่ำกว่า 3.5 เติม K ก่อน, 3.5-5.0 เติมไปพร้อมกัน. หาเหตุกระตุ้นทุกราย เช่น ติดเชื้อ ขาดยา หรือเบาหวานที่เพิ่งเป็น. ใช้ยา SGLT2 อยู่น้ำตาลอาจไม่สูงแต่เป็น DKA ได้',
  ref: [['ADA/EASD Consensus 2024', 'https://doi.org/10.2337/dci24-0032']] });
add('breath', 'd_ape', {
  name: 'ลุงประเสริฐ', age: 68, by: 'wife', cc: 'หอบ', say: 'เมียพามาค่ะ นอนราบไม่ได้ หอบหนักตอนตีสอง',
  look: look('2 back grey', 'polo #c9d1e8', 'pants #4b4a63', 'flip', { age: 'old', fat: .9, glasses: 1 }), vit: { hr: 128, spo2: 80, bp: '218/124', rr: 38, t: 36.6 }, st: { tint: 'blue', q: .4, sweat: 1, rr: 38, face: PANT },
  dx: 'Hypertensive acute pulmonary edema', th: 'น้ำท่วมปอดเฉียบพลันจากความดันสูง',
  ex: { ask: ['ขาดยา BP', 'ยาความดันหมดสองอาทิตย์ เมื่อวานกินปลาเค็มทั้งตัวค่ะ'], mouth: ['เสมหะชมพู', 'เสมหะเป็นฟองสีชมพู พูดได้ทีละคำ', { pink: 1 }], lung: ['crep ทั่ว', 'crepitation สองข้างถึงยอดปอด', { s: 'crep' }], heart: ['JVP โป่ง', 'JVP โป่ง มี S3 gallop', { jvp: 1 }], skin: ['เหงื่อ เย็น', 'เหงื่อท่วม มือเท้าเย็น', { sweat: 1, cold: 1 }], limb: ['ขาบวม', 'ขาบวมกดบุ๋มสองข้าง น่องไม่เจ็บ', { edema: 1 }] },
  lab: { dtx: 164, ekg: { t: 'rate 128', r: 'LVH ไม่มี ST ยก' }, lab: { v: { pH: '7.26', Lactate: '3.1', Cr: '1.4' }, x: [['pCO2', '52'], ['NT-proBNP', '6,800']], r: 'หัวใจล้มเหลว และเริ่มหมดแรงหายใจ' }, cxr: { t: 'ฝ้าขาวรอบขั้วปอดสองข้าง หัวใจโต', p: 'edema', r: 'Pulmonary edema' }, us: { t: 'เส้นขาวตั้งลงมาเต็มปอดสองข้าง', p: 'bline', r: 'B-line ทั่วสองข้าง' } },
  key: ['lung', 'heart'],
  tx: { niv: { n: 1, do: 'CPAP หรือ BiPAP ท่านั่ง ใส่ได้ถ้ารู้ตัวและ BP ไม่ตก', say: 'SpO2 93 หอบน้อยลงค่ะ', mon: { spo2: 93, rr: 28 }, st: { tint: '', q: 0, rr: 28 } }, ntg: { n: 1, do: 'IV ปรับขึ้นเร็วตาม BP ลดแรงต้านก่อน', say: 'BP 168/94 ค่ะ นั่งสบายขึ้นเยอะ', mon: { bp: '168/94', hr: 106 }, st: { sweat: 0, face: { eyes: 'half', mouth: 'flat' } } }, lasix: { n: 2, do: '40 mg IV หรือตามขนาดที่กินอยู่ ถ้ามีน้ำเกิน', say: 'ปัสสาวะเริ่มออก ปอดเสียงดีขึ้นค่ะ' },
    iv: ['h', 'น้ำท่วมกว่าเดิมค่ะ! SpO2 72', { spo2: 72 }], neb: ['u', 'wheeze จากน้ำค่ะ พ่นแล้วใจสั่น ยังหอบ', { hr: 10 }], adr: ['h', 'BP 240/138 ค่ะ!! เจ็บหน้าอกด้วย', { bp: '240/138', hr: 20 }] },
  bye: 'ปลาเค็มจานนั้น ลุงขอโทษ', after: 'หาเหตุกระตุ้น: ขาดยา เค็ม MI หรือ AF ทำ echo ปรับยาหัวใจล้มเหลว นัดเร็วใน 1-2 สัปดาห์',
  tip: 'หอบ BP สูงปรี๊ด ปอดแฉะ: NIV กับ NTG ก่อน แล้วค่อย furosemide', more: 'ปัญหาหลักคือแรงต้านสูงจนน้ำย้ายเข้าปอด หลายคนไม่ได้มีน้ำเกินทั้งตัว ขับน้ำอย่างเดียวจึงช้า. ไม่ใช้ morphine เป็นประจำ. SBP ต่ำกว่า 110 เปลี่ยนแผน อย่าให้ NTG',
  ref: [['ESC Heart Failure Guideline 2021', 'https://doi.org/10.1093/eurheartj/ehab368']] });

/* ================= ช็อก ================= */
set('shock', 'ช็อก', 'BP ตกมา 5 คน แก้คนละทาง', ['med', 'er', 'ob', 'surg'], [
  ['iv', 'Crystalloid IV', 'iv', 'f', 'BP ขึ้นนิดเดียวแล้วลงอีกค่ะ', null, 'Crystalloid bolus'],
  ['blood', 'เลือด group O', 'blood', 'u', 'ให้แล้วค่ะ BP ไม่ค่อยขยับ'],
  ['abx', 'H/C + ATB IV', 'cef', 'u', 'ให้แล้วค่ะ แต่ยังไม่มีอะไรชี้ว่าติดเชื้อ'],
  ['ne', 'Norepinephrine', 'ne', 'f', 'BP ขึ้นนิดหน่อยค่ะ ต้นเหตุยังอยู่'],
  ['peri', 'เจาะน้ำรอบหัวใจ', 'needle14', 'h', 'ไม่มีน้ำให้เจาะค่ะ! ได้เลือดแดงจากหัวใจ', { hr: 18 }],
  ['cath', 'ASA + cath lab', 'cath', 'u', 'cardio ดู EKG แล้วบอกว่าไม่ใช่ STEMI ค่ะ'],
  ['cut', 'เข้า OR', 'or', 'u', 'ศัลย์ถามกลับมาว่าจะให้ผ่าอะไรคะ', null, 'ตามสูติหรือศัลย์ เข้า OR'],
  ['ntg', 'อม NTG', 'ntg', 'h', 'BP เหลือ 52/28 ค่ะ!!', { bp: '52/28' }],
  ['lasix', 'Furosemide IV', 'lasix', 'h', 'BP เหลือ 60/32 ค่ะ! น้ำยิ่งไม่มี', { bp: '60/32' }],
  ['nsaid', 'Ibuprofen', 'ibu', 'u', 'BP ไม่ขึ้นค่ะ ไตยิ่งแย่']]);
add('shock', 'k_sep', {
  name: 'ตาชด', age: 76, by: 'son', cc: 'หน้ามืด ซึม', who: 'pim', say: 'ลูกพามาค่ะ หนาวสั่นเมื่อคืน เช้านี้ซึมลง ฉี่ไม่ออก',
  look: look('2 bald white', 'gown #bfe0f2', 'sarong #4b5a8f', 'bare', { age: 'old', mus: 1 }), vit: { hr: 122, spo2: 91, bp: '82/44', rr: 28, t: 39.2 }, st: { tint: 'red', q: .5, sweat: 1, rr: 28, face: SICK },
  dx: 'Septic shock จากปอดอักเสบ', th: 'ติดเชื้อในกระแสเลือดจนช็อก',
  ex: { ask: ['ไอ สำลัก', 'ไอมีเสมหะเขียว 3 วัน สำลักข้าวบ่อย เมื่อคืนหนาวสั่นครับ'], mouth: ['แห้ง', 'ปากแห้ง เสมหะเขียวติดมุมปาก', { dry: 1 }], lung: ['crep ขวา', 'crepitation ขวาล่าง เสียงลมก้อง', { s: 'rll' }], heart: ['เร็ว', 'HR 122 JVP แฟบ ไม่มี murmur', {}], skin: ['ร้อน แดง', 'ตัวร้อน มือเท้าอุ่นแดง CRT 2 วินาที', { hot: 1 }] },
  lab: { dtx: 148, ekg: { t: 'rate 122', r: 'sinus tachycardia' }, lab: { v: { WBC: '19,800', Lactate: '5.2', Cr: '1.8', Plt: '118,000', pH: '7.28', HCO3: '16' }, r: 'Lactate 5.2 ไตเริ่มแย่ เกล็ดเลือดเริ่มลง' }, cxr: { t: 'ฝ้าขาวปอดขวาล่าง', p: 'rll', r: 'Pneumonia ขวาล่าง' }, us: { t: 'IVC แฟบ หัวใจบีบแรง ไม่มีน้ำรอบหัวใจ', p: 'flat', r: 'ขาดน้ำในหลอดเลือด' } },
  key: ['lung', 'skin'],
  tx: { abx: { n: 0, do: 'ภายใน 1 ชั่วโมง เก็บ H/C ก่อนถ้าไม่ทำให้ช้า', say: 'เก็บ H/C แล้วได้ ATB เรียบร้อยค่ะ' }, iv: { n: 1, sup: 1, do: 'Balanced crystalloid 30 mL/kg ใน 3 ชั่วโมงแรก', say: 'BP 88/50 ยังต่ำอยู่ค่ะ', mon: { bp: '88/50', hr: 112 } }, ne: { n: 2, do: 'อายุเกิน 65 เป้า MAP 60-65 เริ่มทางเส้น peripheral ได้เลย', say: 'MAP 64 แล้วค่ะ ปัสสาวะเริ่มออก', mon: { bp: '92/50', hr: 102, spo2: 95 }, st: { sweat: 0, face: { eyes: 'half', mouth: 'flat' } } }, nsaid: ['h', 'ไข้ลง แต่ไตวายเพิ่ม BP ไม่ขึ้นค่ะ'] },
  bye: 'ตาขอข้าวต้มเละๆ นะ', after: 'วัด lactate ซ้ำใน 2-4 ชั่วโมง ปรับ ATB ตามผลเพาะเชื้อ ประเมินการกลืนก่อนให้กินทางปาก',
  tip: 'ติดเชื้อแล้ว BP ตก: ATB ใน 1 ชั่วโมง น้ำ 30 mL/kg แล้ว norepinephrine', more: 'Warm shock มือเท้าอุ่นแดง อย่าวางใจ. ไม่ขึ้นระหว่างให้น้ำก็เริ่ม norepinephrine ได้เลย ไม่ต้องรอน้ำครบหรือรอ central line. ปอดอักเสบในคนแก่ที่สำลักบ่อย ต้องแก้เรื่องกลืนด้วย ไม่งั้นกลับมาอีก',
  ref: [['Surviving Sepsis Campaign 2026', 'https://doi.org/10.1097/CCM.0000000000007075']] });
add('shock', 'k_deng', {
  name: 'เจมส์', age: 18, by: 'mum', cc: 'เพลีย หน้ามืด', say: 'แม่พามาค่ะ ไข้เพิ่งลงเมื่อเช้า แต่ดูเพลียกว่าเดิม',
  look: look('2 bowl black', 'jersey #e8344e num #fff', 'shorts #ffffff', '#4a8fd6'), vit: { hr: 128, spo2: 97, bp: '88/74', rr: 24, t: 36.9 }, st: { tint: 'pale', q: .7, sweat: 1, face: SICK },
  dx: 'Dengue shock syndrome', th: 'ไข้เลือดออกระยะช็อก',
  ex: { ask: ['ไข้สูง 4 วัน', 'ไข้สูง 4 วัน ปวดกระบอกตา ไข้ลงวันนี้ อาเจียน ฉี่น้อยค่ะ'], lung: ['ขวาล่างเบา', 'เสียงลมขวาล่างเบาลง เคาะทึบ', { s: 'rdull' }], heart: ['เร็ว', 'HR 128 ชีพจรเบา JVP แฟบ', {}], belly: ['ตับโต เจ็บ', 'กดเจ็บชายโครงขวา ตับโต 3 cm', { tender: 'ruq' }], skin: ['เย็น จุดแดง', 'มือเท้าเย็น CRT 4 วินาที มีจุดเลือดออกที่แขน', { cold: 1, pete: 1, crt: 4 }] },
  lab: { dtx: 94, ekg: { t: 'rate 128', r: 'sinus tachycardia' }, lab: { v: { Hb: '17.4', WBC: '2,600', Plt: '19,000', AST: '312', ALT: '180', Lactate: '3.6' }, x: [['Hct', '52 %'], ['NS1 Ag', 'positive']], r: 'เลือดข้น เกล็ดเลือดต่ำ พลาสมารั่ว' }, cxr: { t: 'มุมปอดขวาทึบ หัวใจเล็ก', p: 'eff', r: 'น้ำในช่องเยื่อหุ้มปอดขวา' }, us: { t: 'น้ำสีดำเหนือกะบังลมขวา ถุงน้ำดีหนา', p: 'pleff', r: 'พลาสมารั่ว' } },
  key: ['skin', 'lab'],
  tx: { iv: { n: 1, do: '10 mL/kg ใน 1 ชั่วโมง แล้วประเมินใหม่ทุกชั่วโมง', say: 'BP 104/70 มือเท้าอุ่นขึ้นแล้วค่ะ', mon: { bp: '104/70', hr: 106 }, st: { tint: '', q: 0, sweat: 0, face: { eyes: 'half', mouth: 'flat' } } },
    blood: ['u', 'Hct 52 อยู่แล้วค่ะ เลือดยิ่งข้น ยังไม่มีเลือดออก'], nsaid: ['h', 'เกล็ดเลือด 19,000 ค่ะ! อาเจียนเป็นเลือดแล้ว', { hr: 14 }], ne: ['u', 'มือเท้าเย็นกว่าเดิมค่ะ น้ำในหลอดเลือดยังไม่พอ'], cut: ['h', 'ศัลย์ไม่รับค่ะ! เกล็ดเลือด 19,000 ผ่าแล้วเลือดไม่หยุด'] },
  bye: 'ยุงตัวนั้นอยู่ในห้องผมแน่ๆ', after: 'ระยะวิกฤตราว 24-48 ชั่วโมง ตาม Hct กับปัสสาวะ พอเข้าระยะฟื้นต้องลดน้ำเร็ว ไม่งั้นน้ำท่วมปอด',
  tip: 'ไข้ลงแล้วมือเท้าเย็น pulse pressure แคบ: ให้ crystalloid ทันที', more: 'BP 88/74 ห่างกันแค่ 14 นี่คือช็อก แม้ตัวบนยังไม่ต่ำมาก. Hct ลดลงโดยที่ BP ไม่ดีขึ้น ให้หาเลือดออกและให้เลือด. ไม่ให้ platelet เพื่อป้องกันอย่างเดียว. ห้าม NSAID และ aspirin ทั้งบ้านที่มีไข้หน้าฝน',
  ref: [['WHO: Dengue guidelines 2009', 'https://www.who.int/publications/i/item/9789241547871'], ['CDC: Dengue clinical care', '']] });
add('shock', 'k_ect', {
  name: 'คุณแนน', age: 29, by: 'husband', cc: 'ปวดท้อง หน้ามืด', at: 'lovely', who: 'nam', say: 'สามีพามาค่ะ ปวดท้องน้อย ลุกแล้วหน้ามืดล้ม',
  look: look('0 long black F', 'dress #7fc8f5', 'skirt #7fc8f5', '#ffffff'), vit: { hr: 130, spo2: 98, bp: '76/44', rr: 26, t: 36.6 }, st: { tint: 'pale', q: .9, sweat: 1, face: HURT },
  dx: 'Ruptured ectopic pregnancy', th: 'ท้องนอกมดลูกแตก เสียเลือดในช่องท้อง',
  ex: { ask: ['เมนส์ขาด', 'ประจำเดือนขาด 7 สัปดาห์ เมื่อวานเลือดออกกะปริบกะปรอยครับ'], eyes: ['ซีด', 'เยื่อบุตาซีดมาก pupil 3 mm เท่ากัน', { p: [3, 3], pale: 1 }], heart: ['เร็ว', 'HR 130 ชีพจรเบา JVP แฟบ', {}], belly: ['แข็งเกร็ง', 'ท้องน้อยกดเจ็บมาก guarding ปวดร้าวไปไหล่', { tender: 'low' }], skin: ['ซีด เย็น', 'ซีด ตัวเย็น เหงื่อออก CRT 4 วินาที', { cold: 1, sweat: 1, crt: 4 }] },
  lab: { dtx: 136, ekg: { t: 'rate 130', r: 'sinus tachycardia' }, lab: { v: { Hb: '7.4', Lactate: '4.4', HCO3: '18' }, x: [['Hct', '22 %'], ['UPT', 'positive']], r: 'ซีดมาก และตั้งครรภ์' }, us: { t: 'น้ำสีดำรอบตับและในอุ้งเชิงกราน มดลูกว่าง', p: 'ff', r: 'เลือดในช่องท้อง ไม่เห็นถุงการตั้งครรภ์ในมดลูก' } },
  key: ['lab>cut', 'us>cut'],
  tx: { cut: { n: 1, do: 'ตามสูติทันที ไม่ต้องรอตัวเลข beta-hCG', say: 'สูติว่า "OR พร้อมใน 10 นาที" ค่ะ' }, blood: { n: 0, sup: 1, do: 'Group O ไปก่อน จอง crossmatch เปิดเส้นใหญ่สองเส้น', say: 'BP 94/58 ค่ะ หน้าเริ่มมีสี', mon: { bp: '94/58', hr: 114 }, st: { q: .5 } },
    iv: ['f', 'BP 82/48 แล้วก็ลงอีกค่ะ เติมข้างบน รั่วข้างล่าง', { bp: '82/48' }], nsaid: ['h', 'ปวดน้อยลง แต่เลือดออกมากขึ้นค่ะ!', { hr: 12 }], ne: ['u', 'มือซีดกว่าเดิมค่ะ เลือดหมดตัวอยู่ ต้องเติมเลือด'] },
  bye: 'ขอบคุณที่ไม่บอกว่าปวดเมนส์นะคะ', after: 'ผ่าตัดหยุดเลือด Rh negative ให้ anti-D คุยเรื่องความรู้สึกและแผนมีลูกหลังพักฟื้น',
  tip: 'หญิงวัยเจริญพันธุ์ ปวดท้อง BP ตก: UPT กับ ultrasound แล้วเข้า OR', more: 'คนอายุน้อยชดเชยเก่ง พอ BP ตกแปลว่าเสียเลือดไปมากแล้ว. ปวดร้าวไหล่มาจากเลือดระคายกะบังลม. UPT บวกแต่มดลูกว่างและมีน้ำในท้อง คือ ectopic แตกจนกว่าจะพิสูจน์ได้ว่าไม่ใช่. ถามเพศสัมพันธ์และประจำเดือนแบบส่วนตัว',
  ref: [['ACOG Practice Bulletin 193', 'https://doi.org/10.1097/AOG.0000000000002560']] });
add('shock', 'k_tamp', {
  name: 'คุณวิทย์', age: 57, by: 'wife', cc: 'เหนื่อย จะเป็นลม', who: 'pim', say: 'เมียพามาค่ะ เหนื่อยขึ้นมา 3 วัน วันนี้จะเป็นลม',
  look: look('1 bald black', 'gown #bfe0f2', 'pants #4b4a63', 'bare', { glasses: 1 }), vit: { hr: 126, spo2: 94, bp: '78/62', rr: 28, t: 36.7 }, st: { tint: 'grey', q: .6, sweat: 1, rr: 28, face: PANT },
  dx: 'Cardiac tamponade', th: 'น้ำในเยื่อหุ้มหัวใจกดหัวใจ',
  ex: { ask: ['มะเร็งปอด', 'เป็นมะเร็งปอด ให้คีโมอยู่ นอนราบแล้วแน่นหน้าอกค่ะ'], heart: ['เสียงเบา', 'เสียงหัวใจเบามาก JVP โป่ง', { jvp: 1, muf: 1 }], skin: ['เย็น', 'มือเท้าเย็น ชีพจรเบาลงทุกครั้งที่หายใจเข้า', { cold: 1, crt: 4 }], belly: ['นุ่ม', 'ท้องนุ่ม ตับโตเล็กน้อย', {}], limb: ['บวมนิดๆ', 'ขาบวมเล็กน้อยสองข้าง น่องไม่เจ็บ', { edema: 1 }] },
  lab: { dtx: 122, ekg: { t: 'rate 126 คลื่นเตี้ย', r: 'Low voltage และ electrical alternans', low: 1 }, lab: { v: { Lactate: '4.0', Cr: '1.5', Hb: '10.8' }, r: 'เลือดไปเลี้ยงไม่พอ' }, cxr: { t: 'เงาหัวใจโตเหมือนถุงน้ำ ปอดใส', p: 'globe', r: 'น้ำในเยื่อหุ้มหัวใจจำนวนมาก' }, us: { t: 'น้ำสีดำล้อมหัวใจ ห้องขวาแฟบ', p: 'eff', r: 'Pericardial effusion กับ RV collapse' } },
  key: ['heart', 'us'],
  tx: { peri: { n: 1, do: 'ทำใต้ ultrasound ดูดออกแค่ 50-100 mL ก็ช่วยได้', say: 'ดูดได้ 80 mL BP 112/70 ค่ะ!', mon: { bp: '112/70', hr: 98, rr: 20 }, st: { tint: '', q: 0, sweat: 0, rr: 20, face: { eyes: 'happy', mouth: 'smile' } } },
    iv: ['f', 'BP 86/64 ค่ะ พยุงไว้ได้แป๊บเดียว', { bp: '86/64' }], cath: ['u', 'cardio ว่า ST ไม่ยกค่ะ ขอ echo ก่อน'], blood: ['u', 'Hb 10.8 ค่ะ BP ไม่ขยับ'] },
  bye: 'หายใจโล่ง เหมือนมีคนลุกจากอก', after: 'คาสายระบายไว้ ส่งน้ำตรวจเซลล์ ปรึกษา cardio และหมอมะเร็งเรื่องป้องกันน้ำกลับมา',
  tip: 'BP ตก JVP โป่ง ปอดใส: เอา ultrasound มาดูหัวใจ', more: 'หัวใจต้องการ preload ห้ามขับน้ำหรือขยายหลอดเลือด. เลี่ยงใส่ท่อถ้าทำได้ แรงดันบวกทำให้ BP ตกหนัก. BP ตกกับ JVP โป่งยังมี tension pneumothorax, PE และ RV infarct ปอดกับ EKG ช่วยแยก',
  ref: [['ESC 2025: myocarditis and pericarditis', 'https://doi.org/10.1093/eurheartj/ehaf192']] });
add('shock', 'k_rv', {
  name: 'เฮียชัย', age: 61, by: 'self', cc: 'แน่นท้อง หน้ามืด', say: 'เดินมาเองค่ะ แน่นท้อง คลื่นไส้ หน้ามืด ชั่วโมงนึงแล้ว',
  look: look('1 part grey', 'polo #a51f3c', 'pants #4b4a63 #6b4129', '#6b4129', { age: 'old', fat: .7 }), vit: { hr: 48, spo2: 96, bp: '80/50', rr: 20, t: 36.5 }, st: { tint: 'pale', q: .8, sweat: 1, face: SICK },
  dx: 'Inferior STEMI + RV infarction', th: 'หลอดเลือดหัวใจขวาตัน หัวใจห้องล่างขวาบีบไม่ออก',
  ex: { ask: ['ร้าวไปกราม', 'แน่นลิ้นปี่ร้าวไปกราม เหงื่อแตก บุหรี่วันละซองครับ'], heart: ['JVP โป่ง', 'JVP โป่ง S1 S2 ชัด ไม่มี murmur', { jvp: 1 }], lung: ['โล่ง', 'ปอดใสทั้งสองข้าง', { s: 'clear' }], belly: ['นุ่ม', 'ท้องนุ่ม กดไม่เจ็บเลย', {}], skin: ['ซีด เย็น', 'ซีด เย็น เหงื่อแตกเป็นเม็ด', { cold: 1, sweat: 1, crt: 4 }] },
  lab: { dtx: 152, ekg: { t: 'rate 48', r: 'ST ยกใน II, III, aVF และ V4R ลงใน aVL', mi: 1 }, lab: { v: { Lactate: '3.2', K: '4.2' }, x: [['Troponin T', '64 ng/L']], r: 'Troponin เพิ่งเริ่มขึ้น ไม่ต้องรอ' }, us: { t: 'หัวใจห้องขวาโต บีบแทบไม่ออก ไม่มีน้ำล้อม', p: 'rv', r: 'RV infarction' } },
  key: ['ekg', 'lung'],
  tx: { cath: { n: 1, do: 'ASA 300 mg เคี้ยว แล้วเปิดหลอดเลือดภายใน 90 นาที', say: 'cardio ว่า "เปิดห้อง cath เดี๋ยวนี้!"' }, iv: { n: 0, sup: 1, do: '250-500 mL แล้วประเมินใหม่ ไม่ขึ้นใช้ norepinephrine', say: 'BP 96/58 ค่ะ', mon: { bp: '96/58' }, st: { q: .4 } },
    ntg: ['h', 'BP เหลือ 50/28 ค่ะ!! หัวใจขวาไม่มีเลือดเข้า', { bp: '50/28' }], ne: ['f', 'BP 94/56 ค่ะ พยุงไว้ระหว่างไป cath', { bp: '94/56' }], abx: ['u', 'ไม่มีไข้ค่ะ ให้แล้วไม่มีอะไรเปลี่ยน'] },
  bye: 'นึกว่าอาหารไม่ย่อยซะอีก', after: 'เฝ้าหัวใจเต้นช้าและ heart block ใน 48 ชั่วโมงแรก เลิกบุหรี่ เริ่ม statin และทำกายภาพหัวใจ',
  tip: 'Inferior STEMI แล้ว BP ตก ปอดใส: ทำ V4R และห้าม NTG', more: 'RV infarct พึ่ง preload ให้น้ำทีละน้อย ให้มากไปห้องขวายิ่งโป่งเบียดห้องซ้าย. HR ช้าและ BP ตกให้ atropine หรือ pacing. คนแก่ ผู้หญิง และเบาหวานมักมาด้วยแน่นท้อง คลื่นไส้ ทำ EKG ใน 10 นาทีทุกราย',
  ref: [['ACC/AHA ACS Guideline 2025', 'https://pubmed.ncbi.nlm.nih.gov/40014670/']] });

/* ================= อ่อนแรง ================= */
set('weak', 'อ่อนแรง', 'อ่อนแรงมา 5 คน พิษก็มี เกลือแร่ก็มี', ['neuro', 'tox', 'med', 'er'], [
  ['tube', 'ใส่ท่อ ช่วยหายใจ', 'tube', 'u', 'แรงหายใจยังดีอยู่ค่ะ ยังไม่ต้องใส่'],
  ['av', 'เซรุ่มงูพิษประสาท', 'av', 'h', 'ผื่นขึ้นทั้งตัวค่ะ! แพ้เซรุ่ม', { hr: 18 }],
  ['bat', 'เซรุ่ม botulinum', 'bat', 'h', 'ผื่นขึ้น หายใจ wheeze ค่ะ! แพ้เซรุ่ม', { hr: 18 }, 'Botulinum antitoxin'],
  ['kcl', 'KCl IV ช้าๆ', 'kcl', 'h', 'K พุ่งค่ะ! EKG เริ่ม T แหลม'],
  ['ca', 'Calcium IV', 'ca', 'u', 'ให้หมดแล้วค่ะ แรงเท่าเดิม', null, 'Calcium gluconate IV'],
  ['ins', 'Insulin+glucose', 'ins', 'h', 'K ตกลงไปอีกค่ะ! อ่อนแรงกว่าเดิม', { hr: 10 }, 'Insulin + glucose IV'],
  ['prop', 'Propranolol', 'prop', 'u', 'HR ช้าลงค่ะ แต่แรงเท่าเดิม', { hr: -14 }],
  ['tpa', 'rt-PA IV', 'rtpa', 'h', 'เลือดออกไม่หยุดตามรอยเข็มค่ะ!'],
  ['hd', 'ฟอกเลือด (HD)', 'hd', 'u', 'nephro ถามกลับมาว่าฟอกอะไรออกคะ'],
  ['o2', 'O2 100%', 'mask', 'f', 'ให้ได้ค่ะ ไม่เสียหาย แต่แรงเท่าเดิม', null, 'O2 100% ทาง mask with bag']]);
add('weak', 'w_krait', {
  name: 'พี่ตาล', age: 34, by: 'wife', cc: 'อ่อนแรง', at: 'korat', who: 'ek', say: 'เมียพามาค่ะ ตื่นมาลืมตาไม่ขึ้น แขนขาไม่มีแรง',
  look: look('3 short black', 'tee #e8b44e', 'shorts #4b4a63', 'bare'), vit: { hr: 104, spo2: 88, bp: '138/86', rr: 30, t: 36.8 }, st: { tint: 'blue', q: .4, rr: 30, deep: .4, face: { eyes: 'half', mouth: 'sleep' } },
  dx: 'Neurotoxic snakebite (งูสามเหลี่ยม หรืองูทับสมิงคลา)', th: 'พิษงูต่อระบบประสาท กัดตอนนอนหลับ',
  ex: { ask: ['นอนพื้น', 'นอนเสื่อบนพื้นกระท่อมกลางนา ตีสี่ตื่นมาก็เป็นแบบนี้เลยค่ะ'], eyes: ['หนังตาตก', 'หนังตาตกสองข้าง กลอกตาไม่ได้ pupil 5 mm', { p: [5, 5], lid: 1, slow: 1 }], mouth: ['กลืนไม่ได้', 'น้ำลายไหลย้อย กลืนไม่ได้ พูดอู้อี้', { drool: 1 }], lung: ['ตื้น', 'หายใจตื้นและเร็ว ท้องบุ๋มตอนหายใจเข้า ปอดใส', { s: 'shallow' }], belly: ['ปวดบิด', 'บ่นปวดท้องมาตั้งแต่ตีสี่ กดแล้วนุ่ม', {}], skin: ['จุด 2 จุด', 'มีรอยจุดเล็กๆ สองจุดที่นิ้วเท้า ไม่บวม ไม่แดง', { fang: 1 }], limb: ['grade 2', 'แขนขา grade 2 เท่ากัน reflex ลดลง รู้ตัวดี', { flop: 1 }] },
  lab: { dtx: 112, ekg: { t: 'rate 104', r: 'sinus tachycardia' }, lab: { v: { pH: '7.24', Na: '128', K: '3.1' }, x: [['pCO2', '68']], r: 'หายใจไม่พอ Na ต่ำพบได้ในพิษงูกลุ่มนี้' } },
  key: ['eyes', 'skin', 'ask'],
  tx: { tube: { n: 1, sup: 1, do: 'กลืนไม่ได้หรือหายใจตื้น ใส่เลย อย่ารอจนเขียว', say: 'ใส่ท่อแล้ว SpO2 98 ค่ะ', mon: { spo2: 98, rr: 14 }, st: { tint: '', q: 0, rr: 14, deep: 1 } }, av: { n: 2, do: 'เซรุ่มเฉพาะชนิดหรือแบบรวมระบบประสาท 10 ขวด IV ใน 1 ชั่วโมง', say: 'เริ่ม drip แล้วค่ะ เฝ้าแพ้ใกล้ๆ ยังไม่มีผื่น' },
    o2: ['f', 'SpO2 91 แล้วค้างค่ะ แรงหายใจไม่พอ', { spo2: 91 }], kcl: ['f', 'K 3.1 เติมได้ค่ะ แต่แรงไม่กลับมา'] },
  bye: 'ได้ยินทุกคำเลยหมอ แค่ลืมตาไม่ได้', after: 'อาจต้องใช้เครื่องช่วยหายใจหลายวันแม้ได้เซรุ่มแล้ว ตาม Na และเฝ้า serum sickness ใน 1-2 สัปดาห์',
  tip: 'นอนพื้นแล้วตื่นมาหนังตาตก หายใจไม่ไหว: คิดถึงงู แม้แผลแทบมองไม่เห็น', more: 'งูกลุ่มนี้กัดตอนหลับ แผลไม่บวม ไม่ค่อยเจ็บ จึงถูกมองข้าม. คนไข้รู้ตัวตลอดแม้ขยับไม่ได้ พูดกับเขาและให้ยานอนหลับ. งูเห่ากับงูจงอางแผลจะบวมและเนื้อตาย. ปรึกษา 1367 เรื่องเลือกชนิดเซรุ่ม',
  ref: [['ศูนย์พิษวิทยารามาธิบดี: Neurotoxic snakebites', 'https://www.rama.mahidol.ac.th/poisoncenter/sites/default/files/public/Neurotoxic%20snakebites2.pdf']] });
add('weak', 'w_bot', {
  name: 'ป้าจันทร์ดี', age: 52, by: 'daughter', cc: 'อ่อนแรง', at: 'korat', who: 'jai', say: 'ลูกพามาค่ะ เห็นภาพซ้อน กลืนลำบาก แขนเริ่มไม่มีแรง',
  look: look('1 bun dark F', 'indigo #3d5690', 'sarong #7a4a8a', 'flip'), vit: { hr: 96, spo2: 92, bp: '118/72', rr: 26, t: 36.6 }, st: { tint: 'pale', q: .3, rr: 26, deep: .5, face: { eyes: 'half', mouth: 'flat' } },
  dx: 'Foodborne botulism', th: 'พิษ botulinum จากหน่อไม้ปี๊บ',
  ex: { ask: ['หน่อไม้ปี๊บ', 'วานซืนกินหน่อไม้ปี๊บงานบุญ ที่บ้านเป็นเหมือนกัน 3 คนค่ะ'], eyes: ['ไม่หด', 'หนังตาตก pupil 6 mm ส่องไฟแล้วไม่หด', { p: [6, 6], lid: 1, fix: 1 }], mouth: ['แห้งผาก', 'ปากแห้งผาก เสียงขึ้นจมูก ไม่มี gag', { dry: 1 }], lung: ['ตื้น', 'หายใจตื้น ไอไม่มีแรง ปอดใส', { s: 'shallow' }], belly: ['อืด เงียบ', 'ท้องอืด แทบไม่มี bowel sound ไม่ถ่าย 2 วัน', { dist: 1 }], skin: ['แห้ง', 'ผิวแห้ง ไม่มีเหงื่อ ไม่มีรอยกัด', { dry: 1 }], limb: ['แขน 3/5', 'แขน grade 3 ขา grade 4 ไม่ชา รู้ตัวดี', { flop: 1 }] },
  lab: { dtx: 102, ekg: { t: 'rate 96', r: 'ปกติ' }, lab: { v: { pH: '7.31' }, x: [['pCO2', '56']], r: 'เริ่มหายใจไม่พอ เกลือแร่ปกติ' } },
  key: ['eyes', 'ask', 'limb'],
  tx: { tube: { n: 1, sup: 1, do: 'กลืนไม่ได้ หรือ vital capacity ลดลงเร็ว ใส่ก่อนหยุดหายใจ', say: 'ใส่ท่อเรียบร้อย SpO2 98 ค่ะ', mon: { spo2: 98, rr: 14 }, st: { tint: '', q: 0, rr: 14, deep: 1 } }, bat: { n: 2, do: 'ให้เร็วที่สุด ไม่รอผล lab เบิกผ่านศูนย์พิษ 1367', say: 'antitoxin มาถึงแล้วค่ะ เริ่ม drip เฝ้าแพ้ใกล้ๆ' },
    o2: ['f', 'SpO2 95 ค่ะ แต่ยังไอไม่ออก', { spo2: 95 }], kcl: ['h', 'K ปกติอยู่แล้วค่ะ! EKG เริ่ม T แหลม'] },
  bye: 'งานบุญปีหน้า ป้าทำแกงจืดแทน', after: 'แรงกลับมาช้าเป็นสัปดาห์ถึงเดือน ต้องกายภาพและดูแลการหายใจ แจ้งกรมควบคุมโรคทันที',
  tip: 'อ่อนแรงไล่จากหน้าลงล่าง ปากแห้ง pupil โตไม่หด: botulism', more: 'Antitoxin หยุดไม่ให้แย่ลง แต่ไม่แก้ส่วนที่เป็นไปแล้ว ยิ่งให้เร็วยิ่งดี. ตามหาทุกคนที่กินด้วยกัน. น่าน ปี 2549 มีผู้ป่วย 163 คนจากหน่อไม้ปี๊บในงานบุญเดียว. ต้มให้เดือดนาน 10 นาทีก่อนกินทำลายพิษได้',
  ref: [['CDC MMWR 2006: Nan province outbreak', 'https://www.cdc.gov/mmwr/preview/mmwrhtml/mm5514a1.htm'], ['ศิริราช: ภาวะโบทูลิสมจากอาหาร', 'https://www.si.mahidol.ac.th/sidoctor/sirirajonline2021/Article_files/432_1.pdf']] });
add('weak', 'w_ttx', {
  name: 'แชมป์', age: 27, by: 'friend', cc: 'อ่อนแรง', who: 'ek', say: 'เพื่อนพามาจากหาดค่ะ แขนขาค่อยๆ หมดแรงในชั่วโมงเดียว',
  look: look('2 curly black', 'floral #4fd0a8 flower #fff', 'swim #e8344e', 'bare'), vit: { hr: 62, spo2: 84, bp: '96/58', rr: 8, t: 36.4 }, st: { tint: 'blue', q: .6, rr: 8, deep: .4, face: { eyes: 'half', mouth: 'sleep' } },
  dx: 'Tetrodotoxin poisoning', th: 'พิษจากไข่แมงดาถ้วย',
  ex: { ask: ['ยำไข่แมงดา', 'กินยำไข่แมงดามาสองชั่วโมง ผมกินคำเดียวยังชาปากครับ'], eyes: ['5 mm', 'หนังตาปกติ pupil 5 mm หดช้า', { p: [5, 5], slow: 1 }], mouth: ['ชารอบปาก', 'ชาลิ้นกับรอบปาก น้ำลายไหล', { drool: 1 }], lung: ['RR 8', 'อกแทบไม่ขยับ หายใจ 8 ครั้ง ปอดใส', { s: 'slow' }], heart: ['ช้านิดๆ', 'HR 62 สม่ำเสมอ ไม่มี murmur', {}], skin: ['ไม่มีรอยกัด', 'ผิวเย็นนิดๆ ไม่มีรอยกัด ไม่มีผื่น', { cold: 1 }], limb: ['grade 1', 'แขนขา grade 1 ชาปลายมือปลายเท้า reflex หาย', { flop: 1 }] },
  lab: { dtx: 110, ekg: { t: 'rate 62', r: 'ปกติ' }, lab: { v: { pH: '7.20' }, x: [['pCO2', '74']], r: 'หายใจไม่พอ เกลือแร่ปกติ' } },
  key: ['ask', 'mouth'],
  tx: { tube: { n: 1, sup: 1, do: 'ช่วยหายใจจนพิษหมด ส่วนใหญ่ 24-48 ชั่วโมง', say: 'ใส่ท่อแล้ว SpO2 99 สีหน้าดีขึ้นค่ะ', mon: { spo2: 99, rr: 14 }, st: { tint: '', q: 0, rr: 14, deep: 1 } },
    o2: ['f', 'SpO2 87 แล้วค้างค่ะ อกไม่ขยับ', { spo2: 87 }], prop: ['h', 'HR เหลือ 38 BP 70/40 ค่ะ!', { hr: -24, bp: '70/40' }], kcl: ['h', 'K ปกติอยู่แล้วค่ะ! EKG เริ่ม T แหลม'] },
  bye: 'ยำจานนั้น 120 แพงที่สุดในชีวิต', after: 'พ้น 24 ชั่วโมงแรกไปได้ส่วนใหญ่หายสนิท รู้ตัวตลอด ต้องพูดกับเขาและให้ยานอนหลับ',
  tip: 'ชาปากแล้วหมดแรงหลังกินแมงดาหรือปักเป้า: ช่วยหายใจ ไม่มี antidote', more: 'Tetrodotoxin ทนความร้อน ปรุงสุกก็ไม่หาย. ตัวที่มีพิษคือแมงดาถ้วย หางกลม ส่วนแมงดาจานหางเหลี่ยม แยกยากเมื่ออยู่ในจาน. อาการเริ่มใน 1-3 ชั่วโมง. ต่างจาก botulism ตรงที่ชา มาเร็ว และ pupil ยังพอหด',
  ref: [['Kanchanapongkul 2008: พิษไข่แมงดาทะเล ชลบุรี', 'https://pubmed.ncbi.nlm.nih.gov/18564717/']] });
add('weak', 'w_tpp', {
  name: 'เอ็ม', age: 28, by: 'friend', cc: 'อ่อนแรง', say: 'เพื่อนหามมาค่ะ ตื่นมาลุกจากเตียงไม่ได้ ขาไม่มีแรง',
  look: look('1 spiky black', 'jersey #4cc86a num #fff', 'shorts #2b2b40', '#ffffff'), vit: { hr: 124, spo2: 98, bp: '142/70', rr: 18, t: 37.2 }, st: { sweat: 1, face: { eyes: 'wide', mouth: 'frown', brow: 'worry' } },
  dx: 'Thyrotoxic periodic paralysis', th: 'โพแทสเซียมต่ำจากไทรอยด์เป็นพิษ',
  ex: { ask: ['บุฟเฟต์', 'เตะบอลแล้วไปบุฟเฟต์ ช่วงนี้มันใจสั่น ผอมลงด้วยครับ'], eyes: ['ตาโปนนิดๆ', 'ตาโปนนิดๆ มี lid lag pupil 3 mm', { p: [3, 3], bulge: 1 }], heart: ['เร็ว คอโต', 'HR 124 สม่ำเสมอ ต่อมไทรอยด์โตสองข้าง', { goit: 1 }], skin: ['อุ่น ชื้น', 'มืออุ่นและชื้น ไม่มีผื่น', { sweat: 1 }], limb: ['ขา 2/5', 'ขา grade 2 แขน grade 4 ไม่ชา reflex ลดลง มือสั่น', { flop: 1, tremor: 1 }] },
  lab: { dtx: 118, ekg: { t: 'rate 124', r: 'T แบน มี U wave', u: 1 }, lab: { v: { K: '1.9', Cr: '0.7' }, x: [['Mg', '1.9'], ['PO4', '1.8'], ['TSH', 'รอผล']], r: 'K 1.9 โดยที่กรดด่างปกติ K ย้ายเข้าเซลล์' } },
  key: ['lab', 'heart'],
  tx: { kcl: { n: 1, do: 'ทีละน้อย ไม่เกิน 10 mEq/hr เจาะ K ซ้ำ ไม่ผสมใน dextrose', say: 'K 2.7 แล้วค่ะ เริ่มงอเข่าได้' }, prop: { n: 0, do: 'กันไม่ให้ K ย้ายเข้าเซลล์เพิ่ม ถามเรื่องหอบหืดก่อน', say: 'HR 98 ค่ะ แรงเริ่มกลับมา', mon: { hr: 98 }, st: { sweat: 0, face: { eyes: 'open', mouth: 'smile' } } },
    ins: ['h', 'K เหลือ 1.5 ค่ะ!! หัวใจเต้นแทรกแล้ว', { hr: 14 }], tpa: ['h', 'อ่อนแรงสองข้างเท่ากันค่ะ! ได้แต่เลือดออก'] },
  bye: 'บุฟเฟต์ครั้งหน้า ผมไม่ตักข้าวแล้ว', after: 'รักษาไทรอยด์ให้ปกติแล้วจะไม่เป็นอีก ระหว่างนี้เลี่ยงมื้อแป้งหนัก เหล้า และออกกำลังหนัก',
  tip: 'หนุ่มตื่นมาขาไม่มีแรง ใจสั่น: ดู K แล้วดูไทรอยด์', more: 'K ไม่ได้หายจากร่างกาย แค่ย้ายเข้าเซลล์ ให้ KCl มากไปจะเจอ rebound hyperkalemia. พบมากในผู้ชายเอเชียอายุ 20-40 มักหลังมื้อแป้งหนักหรือออกกำลังกาย. แยกจาก Guillain-Barre ที่ชาและเป็นวันๆ',
  ref: [['Ahmed 2010, West J Emerg Med', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2850855'], ['Rebound hyperkalemia in TPP, Cureus 2025', 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12235673/']] });
add('weak', 'w_hyk', {
  name: 'ลุงสำราญ', age: 64, by: 'son', cc: 'อ่อนแรง', say: 'ลูกพามาค่ะ ขาไม่มีแรง ล้มในห้องน้ำเมื่อเช้า',
  look: look('4 recede grey', 'tank #ffffff', 'pants #6b5a4a', 'flip', { age: 'old', fat: .5 }), vit: { hr: 42, spo2: 95, bp: '98/58', rr: 22, t: 36.5, ecg: 'hyper', o: { q: .62 } }, st: { tint: 'pale', q: .5, face: SICK },
  dx: 'Severe hyperkalemia (ไตวายเรื้อรัง)', th: 'โพแทสเซียมสูงจนหัวใจเต้นช้าและอ่อนแรง',
  ex: { ask: ['ขาดฟอกไต', 'ขาดฟอกไตไป 2 รอบ เมื่อวานกินทุเรียนครึ่งลูกครับ'], heart: ['ช้ามาก', 'HR 42 เสียงหัวใจห่างๆ JVP โป่งเล็กน้อย', { jvp: 1 }], lung: ['crep ล่าง', 'crepitation ชายปอดสองข้าง', { s: 'base' }], skin: ['ซีด บวม', 'ผิวซีดเหลือง บวมกดบุ๋ม', { edema: 1 }], limb: ['เส้นฟอก', 'ขา grade 3 แขนซ้ายมีเส้นฟอกไต คลำ thrill ได้', { fist: 1 }] },
  lab: { dtx: 128, ekg: { t: 'rate 42', r: 'T สูงแหลม QRS กว้าง ไม่เห็น P', hyper: 1 }, lab: { v: { K: '8.1', HCO3: '12', BUN: '142', Cr: '14.6', pH: '7.18', Hb: '8.9' }, r: 'K 8.1 กับเลือดเป็นกรดจากไตวาย' } },
  key: ['ekg', 'ask'],
  tx: { ca: { n: 1, do: '10% calcium gluconate 30 mL IV ใน 10 นาที ดู EKG ไปด้วย', say: 'QRS แคบลงแล้วค่ะ HR 66', mon: { hr: 66, ecg: 'nsr', o: { t: .35 } }, st: { q: .2 } }, ins: { n: 2, do: 'Insulin 10 unit กับ glucose 25 g เจาะ DTX ทุก 30 นาที', say: 'K 6.9 แล้วค่ะ' }, hd: { n: 3, do: 'เอา K ออกจากตัวจริงๆ', say: 'nephro ว่า "ต่อเครื่องเลย" ค่ะ', st: { tint: '', q: 0, face: { eyes: 'half', mouth: 'smile' } } },
    kcl: ['h', 'EKG กลายเป็นลูกคลื่นแล้วค่ะ!!', { hr: -10 }], prop: ['h', 'HR เหลือ 26 ค่ะ!!', { hr: -16 }], tube: ['u', 'แรงหายใจยังพอค่ะ ระวัง K ขึ้นตอนใส่ท่อด้วย'] },
  bye: 'ทุเรียนอีกครึ่งลูก ยกให้หมอเลย', after: 'ฟอกจน K ปกติ ทบทวนอาหารและยา หาเหตุที่ขาดนัด เช่น ค่ารถหรือไม่มีคนมาส่ง',
  tip: 'โรคไต อ่อนแรง HR ช้า: ทำ EKG แล้วให้ calcium ก่อนผล lab', more: 'Calcium ไม่ลด K แต่ป้องกันหัวใจได้ราว 30-60 นาที EKG ไม่ดีขึ้นให้ซ้ำ. Insulin และ salbutamol แค่ย้าย K เข้าเซลล์. Hypokalemia กับ hyperkalemia อ่อนแรงเหมือนกัน EKG แยกได้ในนาทีเดียว',
  ref: [['UK Kidney Association: Hyperkalaemia 2023', 'https://www.renal.org/sites/renal.org/files/FINAL%20VERSION%20-%20UKKA%20CLINICAL%20PRACTICE%20GUIDELINE%20-%20MANAGEMENT%20OF%20HYPERKALAEMIA%20IN%20ADULTS%20-%20191223.pdf']] });

/* What a class can vote for after a round: the five of the set, and five that look like them but are none of them. 'id name' or '- name', with ~ where a long word may part. In the order of
   the alphabet, so the place on the list tells nothing. The place is what a phone sends, so new ones go in only between two terms */
const votes = o => { for (const [id, t] of Object.entries(o)) SET.find(q => q.id === id).dd = t.split('|').map(q => { const i = q.indexOf(' '), n = q.slice(i + 1); return { id: q[0] === '-' ? '' : q.slice(0, i), n: n.replace('~', ''), cut: n.includes('~') ? n.replace('~', '-~').split('~') : undefined }; }).sort((a, b) => a.n < b.n ? -1 : 1); };
votes({
  drowsy: 's_op Organo~phosphate|s_fen Opioid|s_co CO|s_hypo Hypoglycemia|s_suis Meningitis|- Stroke|- Benzo~diazepine|- DKA|- Hepatic enceph.|- Uremia',
  seizing: 'z_miss ขาดยากันชัก|z_sdh Subdural|z_sugar Hypoglycemia|z_preg Eclampsia|z_alc Alcohol withdrawal|- Meningitis|- Stroke|- Hyponatremia|- Brain tumor|- PNES',
  poison: 't_para Paracetamol|t_pq Paraquat|t_h2s H2S|t_meth Methanol|t_mush เห็ดพิษ amatoxin|- Organo~phosphate|- Cyanide|- Salicylate|- Viral hepatitis|- Gastroenteritis',
  breath: 'd_asth Asthma|d_ana Anaphylaxis|d_ptx Tension PTX|d_dka DKA|d_ape Pulmonary edema|- Pneumonia|- Pulm. embolism|- COPD|- Panic attack|- สำลักของ',
  shock: 'k_sep Septic shock|k_deng Dengue shock|k_ect Ectopic แตก|k_tamp Tamponade|k_rv RV infarct|- UGIB|- Anaphylaxis|- Adrenal crisis|- Pulm. embolism|- Tension PTX',
  weak: 'w_krait งูพิษประสาท|w_bot Botulism|w_ttx Tetrodotoxin|w_tpp TPP|w_hyk Hyperkalemia|- Stroke|- Myasthenia gravis|- GBS|- Organo~phosphate|- Cord compression',
});

/* Somebody to practise on while the class comes in: no points, no disease, and on no list. It shows the labels, the tests, that harm shows, and that order counts */
CR.DXWARM = { id: 'warm', n: 'ซ้อม', sub: 'ซ้อมมือก่อนเจอคนไข้จริง', by: [], ids: ['warm_bob'], tx: pool([
  ['quilt', 'ห่มผ้าให้', 'towel', 'f', 'อุ่นแล้วค่ะ'], ['rice', 'กะเพราไข่ดาว', 'rice', 'f', 'อิ่มแล้วค่ะ'], ['fan', 'เปิดพัดลม', 'fan', 'f', 'เย็นสบายค่ะ หลับลึกกว่าเดิมอีก'], ['rub', 'นวดไหล่', 'massage', 'f', 'พี่ยิ้มทั้งที่หลับอยู่ค่ะ'], ['cof', 'กาแฟแก้วที่ 5', 'glass', 'h', 'ใจสั่นแล้วค่ะ แต่ตายังปิดอยู่', { hr: 34 }],
  ['call', 'โทรแจ้งเคสใหม่', 'phone', 'h', 'สะดุ้งตอบครับๆ แล้วหลับลึกกว่าเดิมค่ะ', { hr: 24 }], ['cpr', 'CPR', 'cpr', 'h', 'พี่ร้องโอ๊ยเลยค่ะ! ยังหายใจอยู่ ไม่ต้องปั๊ม', { hr: 30 }], ['adr', 'Adrenaline IV', 'adr', 'h', 'ไม่นะคะ! พี่แค่หลับ', { hr: 40 }], ['wet', 'สาดน้ำ', 'bucket', 'u', 'เปียกทั้งเตียงค่ะ พี่ยังไม่ตื่น'], ['pic', 'ถ่ายรูปลงกลุ่ม', 'phone', 'u', 'ได้ 47 ใจค่ะ แต่พี่ยังไม่ตื่น']]) };
CR.DXWARM.order = ['cof', 'call', 'rub', 'quilt', 'cpr', 'pic', 'rice', 'adr', 'wet', 'fan'];
D.warm_bob = { id: 'warm_bob', set: 'warm', at: 'resus', who: 'ann', kg: 60, name: 'พี่บ๊อบ', age: 27, look: (CR.CAST.bob || {}).l, by: { n: 'พี่แอน', bg: '#ff9dbb', l: (CR.CAST.ann || {}).l },
  cc: 'ไม่ตอบไลน์', say: 'เจอพี่บ๊อบนอนนิ่งอยู่เตียง 4 ค่ะ ไลน์ไปก็ไม่ตอบ', st: { face: OUT, zz: 1, rr: 10 }, vit: { hr: 56, bp: '112/70', rr: 10, spo2: 98, t: 36.6 },
  ex: { ask: ['เวร 30 ชม.', 'อยู่เวรมา 30 ชั่วโมงแล้วค่ะ เมื่อคืนรับไป 11 เคส'], eyes: ['ขอบตาดำ', 'pupil 3 mm หดดี ขอบตาดำถึงแก้ม', { p: [3, 3], lid: 1 }], mouth: ['กาแฟ', 'กลิ่นกาแฟ 4 แก้ว น้ำลายยืดนิดนึง', { smell: 'กาแฟ', drool: 1 }], lung: ['กรน', 'กรนสม่ำเสมอ ปอดใส', { s: 'clear' }], belly: ['ร้องจ๊อก', 'ท้องร้องจ๊อกๆ ยังไม่ได้กินข้าวเย็นค่ะ', {}], skin: ['รอยปากกา', 'มีรอยปากกาบนแก้ม น่าจะนอนทับ order', {}], limb: ['กำมือถือ', 'มือกำมือถือแน่น แรงดีทุกข้าง', {}] },
  lab: { dtx: 84, ekg: { t: 'rate 56', r: 'หัวใจของคนหลับ' }, cxr: { t: 'ปอดใส มีปากกา 3 ด้ามในกระเป๋าเสื้อ', p: 'ok' }, ct: { t: 'สมองปกติดี แค่ปิดเครื่องอยู่', p: 'ok' }, us: { t: 'กระเพาะว่างเปล่า', p: 'ok' } },
  key: ['ask', 'belly'], tx: { quilt: { n: 1, do: 'ให้นอนก่อน 20 นาที', say: 'กรนดังกว่าเดิม แต่หน้าดูมีความสุขค่ะ' }, rice: { n: 2, do: 'ไข่ดาวไม่สุก เผ็ดน้อย', say: 'ได้กลิ่นกะเพรา ลืมตาแล้วค่ะ!', st: { zz: 0, face: { eyes: 'half', mouth: 'smile' } } } },
  stamp: 'ตื่นแล้ว!', bye: 'พี่ไม่ได้หลับนะ แค่พักสายตา', dx: 'อดนอน + หิวข้าว', th: 'เวร 30 ชั่วโมง กาแฟ 4 แก้ว ข้าว 0 มื้อ', tip: 'ตรวจก่อนรักษาเสมอ ถึงคนไข้จะกรนอยู่ก็ตาม', after: 'กินหมดจานแล้วเดินไปดูเคสที่ 12', more: 'ซ้อมมือเฉยๆ ไม่มีคะแนน', ref: [['พี่บ๊อบขอไม่เปิดเผย']] };

/** the sets go on in data/dx2.js, which is made with the same tools */
CR.dxMake = { set, add, votes, BY, face: { OUT, SICK, PANT, HURT, FIT }, done() { CR.DXORDER = SET.flatMap(s => s.ids); } }; CR.dxMake.done();
/** what the examination `id` finds on patient c, and what test `id` says */
CR.dxEx = (c, id) => (c.ex && c.ex[id]) || CR.DXEX[id];
CR.dxLab = (c, id) => { const q = c.lab && c.lab[id], d = CR.DXLAB[id]; return id === 'dtx' ? { t: q || d } : Object.assign({}, d, id === 'ekg' ? { t: 'rate ' + c.vit.hr } : null, q); };
})();
