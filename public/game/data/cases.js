/* The patients. One entry each. Text rules: say = what you are told (two short lines), n on a card = two words if you can,
   the third thing in `no` = why Ann slaps it out of your hand, bye = what the patient says after, tip = the one thing to remember, ref = where it comes from.
   act = [what your thumb does, settings], see js/acts.js. kind: a = anyone could do this, m = needs a doctor. ch = the chapter that introduces it.
   Doses and order of steps are for adults unless the patient is a child. A clinician should read this file before it is used for teaching. */
(() => {
const CR = window.CR, C = CR.CASE = {};
/** look('1 long brown F', 'tee #7fb7e8 stripe #fff', 'pants #4b5a8f', 'flip', {more}) */
const look = (a, top, low, shoe, o) => { const p = a.split(' '), t = top.split(' '), l = low.split(' '), r = { skin: +p[0], hair: p[1], hc: p[2] || 'black', top: { k: t[0], c: t[1], p: t[2], c2: t[3] }, low: { k: l[0], c: l[1], belt: l[2] }, shoe }; if (p[3] === 'F') r.sex = 'F'; return Object.assign(r, o); };
CR.look = look;
const add = (id, tri, ch, kind, at, who, name, age, L, o) => { C[id] = Object.assign({ id, tri, ch, kind, at, who, name, age, look: L }, o); };
const PANT = { eyes: 'wide', mouth: 'gasp', brow: 'worry' }, OUT = { eyes: 'shut', mouth: 'sleep' }, HURT = { eyes: 'pain', mouth: 'grit', brow: 'worry' }, SICK = { eyes: 'half', mouth: 'wavy', brow: 'sad' };

/* ================= บท 1: ออกรถ 1669 ================= */
add('vf', 1, 1, 'a', 'fair', 'ann', 'ลุงสมหมาย', 58, look('2 recede grey', 'polo #4fd0a8 stripe #bdf5e4', 'pants #4b4a63', 'flip', { mus: 1, age: 'old', fat: .5 }), {
  tag: 'หัวใจหยุดเต้น', st: { tint: 'blue', q: .7, rr: 0, face: OUT, mat: 'board' }, say: 'ลุงล้มหน้าเวทีหมอลำ! คลำ pulse ไม่ได้ค่ะ',
  steps: [
    { ok: ['cpr', 'กดหน้าอก'], no: [['herb', 'ยาหอม', 'ลุงไม่หายใจแล้ว ดมไม่ได้ค่ะ'], ['wait', 'รอรถมา', 'รอไม่ได้ค่ะ ยิ่งรอยิ่งรอดยาก']], do: 'กดลึก 5-6 cm ปล่อยให้อกคืนตัว', act: ['cpr', { n: 12 }] },
    { ask: 'ต่อเลย', say: 'AED มาแล้วค่ะ!', ok: ['pads', 'ติด AED'], no: [['iv', 'เปิดเส้น', 'ช็อกก่อนค่ะ เส้นค่อยตามมา'], ['glass', 'พรมน้ำ', 'ไม่ใช่ละครนะคะ']], act: ['shock', { j: 200 }] },
    { ask: 'ช็อกแล้ว ทำไงต่อ', say: 'ช็อกไปแล้วค่ะ!', ok: ['cpr', 'กดต่อทันที'], no: [['finger', 'คลำ pulse', 'อย่าเพิ่งค่ะ กดต่ออีก 2 นาทีค่อยเช็ก'], ['shoulder', 'พยุงนั่ง', 'ลุงยังไม่ฟื้นค่ะ!']], act: ['cpr', { n: 8 }] }],
  bye: 'หมอลำยังไม่จบใช่ไหม', tip: 'ช็อกช้าไป 1 นาที โอกาสรอดลด 7-10%', ref: 'AHA 2025', more: 'case_03_cardiac' });
add('choke', 1, 1, 'a', 'moo', 'bob', 'พี่โอ๊ต', 29, look('1 messy black', 'tee #ff9a3d fish #fff', 'shorts #3d5690', 'flip', { fat: .7 }), {
  tag: 'ทางเดินหายใจอุดกั้น', st: { tint: 'blue', q: .5, sweat: 1, face: PANT, pose: { aL: [.3, -2.7], aR: [.3, -2.7], up: 1 } }, say: 'ลูกชิ้นติดคอ! พูดไม่ออก ไอไม่ออก',
  steps: [{ ok: ['slap', 'ตบหลัง'], no: [['glass', 'กินน้ำตาม', 'มันตันอยู่ น้ำก็ลงไม่ได้ค่ะ'], ['finger', 'ล้วงคอ', 'มองไม่เห็นอย่าล้วงค่ะ จะดันลึกกว่าเดิม'], ['banana', 'กลืนกล้วยดัน', 'จะได้ติดสองอย่างค่ะ']], do: 'ตบแรงๆ กลางสะบัก 5 ครั้ง', act: ['thrust', {}] }],
  bye: 'ลูกชิ้น... ขอคืนได้ไหม', tip: 'ตบหลัง 5 สลับรัดท้อง 5 จนกว่าจะหลุด', ref: 'AHA 2025' });
add('seize', 1, 1, 'a', 'street', 'bob', 'เจ', 21, look('1 bowl black', 'school #ffffff', 'pants #2b2b40 #6b4129', '#2b2b40'), {
  tag: 'ชัก', st: { shake: 1, tint: 'blue', q: .3, face: { eyes: 'roll', mouth: 'grit', foam: 1 } }, say: 'ชักหน้าเซเว่น! คนจะเอาช้อนงัดปาก',
  steps: [{ ok: ['roll', 'จับตะแคง'], no: [['spoon', 'งัดปาก', 'ฟันหัก นิ้วขาด! ลิ้นไม่จุกคอหรอกค่ะ'], ['hold', 'จับกดไว้', 'ยิ่งกดยิ่งหักค่ะ กันหัวกระแทกก็พอ'], ['glass', 'กรอกน้ำ', 'ชักอยู่ สำลักแน่ค่ะ']], act: ['roll', {}] }],
  bye: 'เมื่อกี้ผมเต้นท่าไหน', tip: 'ชักเกิน 5 นาที โทร 1669 เลย', ref: 'AHA/Red Cross 2024', more: 'case_42' });
add('burn', 3, 1, 'a', 'market', 'ann', 'ป้าแต๋ว', 52, look('2 bun dark F', 'floral #a06bd6 flower #f2d9ff', 'pants #3f4a6b', 'flip', { fat: .5 }), {
  on: 'burn', tag: 'น้ำมันลวก', st: { face: HURT, sweat: 1, pose: { aR: [1.1, .5] } }, say: 'น้ำมันกล้วยทอดกระเด็นใส่แขนป้าค่ะ',
  steps: [{ ok: ['tap', 'น้ำก๊อกไหลผ่าน'], no: [['paste', 'ยาสีฟัน', 'เก็บไว้แปรงฟันค่ะ ทาแผลแล้วล้างยาก'], ['fishsauce', 'น้ำปลา', 'นี่แขนป้า ไม่ใช่ไข่ดาวค่ะ'], ['ice', 'ประคบน้ำแข็ง', 'เย็นจัดเกินไป เนื้อยิ่งพังค่ะ']], act: ['wash', { time: '20 นาที' }] }],
  bye: 'กล้วยทอดฟรีถุงนึงนะลูก', tip: 'น้ำก๊อกไหล 20 นาที แล้วค่อยไป รพ.', ref: 'AHA/Red Cross 2024', wave: 0 });
add('nose', 4, 1, 'a', 'home', 'ann', 'น้องภูมิ', 8, look('1 bowl black', 'tee #ffcf4a heart #e8344e', 'shorts #4a8fd6', 'bare', { age: 'kid' }), {
  tag: 'เลือดกำเดา', st: { lie: 'stand', face: { eyes: 'wide', mouth: 'o', blood: 1, brow: 'worry' } }, say: 'เลือดกำเดาไหล แม่บอกให้แหงนหน้าไว้',
  steps: [{ ok: ['pinch', 'ก้มหน้า บีบจมูก'], no: [['headback', 'แหงนหน้า', 'เลือดลงคอ เดี๋ยวอ้วกเป็นเลือดค่ะ'], ['tissue', 'ทิชชูยัดจมูก', 'ตอนดึงออก เลือดมาอีกรอบค่ะ'], ['legs', 'นอนราบ', 'ลงคอเหมือนกันค่ะ']], act: ['press', { at: 'nose', dy: 1, sec: 3, pinch: 1, hint: 'บีบปีกจมูกค้างไว้', time: 'ของจริง 10-15 นาที' }], then: { face: { eyes: 'open', mouth: 'smile' } } }],
  bye: 'หนูไม่ได้แคะนะ', tip: 'ก้มหน้า บีบ 10-15 นาที หายใจทางปาก', ref: 'AHA/Red Cross 2024' });
add('drown', 1, 1, 'a', 'pool', 'bob', 'น้องต้นน้ำ', 6, look('1 bowl black', 'tee #7fe0d0 stripe #fff', 'swim #e8344e', 'bare', { age: 'kid' }), {
  tag: 'จมน้ำ', st: { tint: 'blue', q: .8, rr: 0, face: OUT }, say: 'เด็กจมน้ำ ไม่หายใจ มีคนจะอุ้มพาดบ่า!',
  steps: [{ ok: ['bvm', 'วางราบ ช่วยหายใจ'], no: [['shoulder', 'อุ้มพาดบ่า', 'น้ำที่ออกมาจากท้องค่ะ ไม่ใช่ปอด เสียเวลา'], ['massage', 'กดท้องไล่น้ำ', 'เดี๋ยวสำลักซ้ำค่ะ'], ['blanket', 'ห่มผ้าก่อน', 'น้องไม่หายใจค่ะ อากาศก่อน']], do: 'จมน้ำคือขาดอากาศ เป่าลมก่อน 2 ครั้ง', act: ['bag', { n: 2 }] }, { ask: 'pulse ยังไม่มี', ok: ['cpr', 'กดหน้าอก'], no: [['wait', 'รอดู', 'รอไม่ได้ค่ะ!'], ['towel', 'เช็ดตัว', 'เดี๋ยวค่อยเช็ดค่ะ']], act: ['cpr', { n: 9, open: 0 }] }],
  bye: 'แค่กๆ หนูขอห่วงยาง', tip: 'ห้ามอุ้มพาดบ่า วางราบ ช่วยหายใจเลย', ref: 'AHA 2025, กรมควบคุมโรค', more: 'case_19' });
add('zap', 1, 1, 'a', 'home', 'bob', 'ช่างโอ๋', 41, look('3 short black', 'polo #4a8fd6', 'jeans #3d5690 #6b4129', '#8a5f38', { hat: 'cap', hatc: '#ff9a3d' }), {
  on: 'wire', tag: 'ไฟดูด', st: { shake: 1.5, face: { eyes: 'wide', mouth: 'grit' }, pose: { aL: [1.2, .2], aR: [1.2, .2] } }, say: 'ไฟดูดตอนซ่อมแอร์ มือยังกำสายไฟอยู่!',
  steps: [{ ok: ['breaker', 'สับคัตเอาต์'], no: [['pull', 'ดึงตัวออก', 'ดึงแล้วได้คนไข้เพิ่มเป็นสองคนค่ะ'], ['bucket', 'สาดน้ำ', 'น้ำนำไฟฟ้าค่ะ!'], ['cpr', 'กดหน้าอกเลย', 'ไฟยังมา อย่าเพิ่งแตะตัวค่ะ']], act: ['breaker', {}], then: { shake: 0, tint: 'blue', q: .6, rr: 0, face: OUT, pose: {} } }, { ask: 'ไม่หายใจ', say: 'ไฟดับแล้ว แต่คลำ pulse ไม่ได้!', ok: ['cpr', 'กดหน้าอก'], no: [['sand', 'ฝังทราย', '...ใครสอนมาคะ'], ['glass', 'พรมน้ำ', 'หัวใจหยุดค่ะ ไม่ใช่เป็นลม']], act: ['cpr', { n: 9 }] }],
  bye: 'แอร์เย็นหรือยังครับ', tip: 'ตัดไฟก่อนแตะตัว ทุกครั้ง', ref: 'AHA 2025', more: 'case_44' });
add('heat', 1, 1, 'a', 'run', 'bob', 'คุณวิน', 31, look('2 short black', 'tank #e8344e bib #4a8fff', 'shorts #2b2b40', '#8ff0a8', { hat: 'band', hatc: '#ffcf4a' }), {
  on: 'steam', tag: 'heat stroke', st: { tint: 'red', q: 1, rr: 34, face: { eyes: 'dizzy', mouth: 'wavy' } }, say: 'ล้มก่อนเส้นชัย 41.6 องศา พูดไม่รู้เรื่อง',
  steps: [{ ok: ['bucket', 'แช่น้ำเย็นจัด'], no: [['para', 'พาราฯ', 'นี่ไม่ใช่ไข้ค่ะ พาราไม่ช่วยเลย'], ['blanket', 'ห่มผ้า', 'จะอบให้สุกเหรอคะ'], ['pull', 'รีบส่ง รพ.', 'เย็นก่อน ค่อยส่งค่ะ สมองรอไม่ได้']], act: ['cool', {}] }],
  bye: 'ผมเข้าเส้นหรือยัง', tip: 'เย็นก่อน ค่อยส่ง ต่ำกว่า 39 ใน 30 นาที', ref: 'NATA 2015, IOC 2021', more: 'case_21' });
add('snake', 2, 1, 'a', 'farm', 'suk', 'ป้าสมศรี', 60, look('3 bun grey F', 'indigo #3d5690', 'sarong #a0475a', 'flip', { age: 'old' }), {
  on: 'fang', front: 'snakeBy', tag: 'งูกัด', st: { face: HURT, sweat: 1 }, say: 'งูเขียวหางไหม้กัดเท้า ปวดมาก เท้าเริ่มบวม',
  steps: [{ ok: ['splint', 'ดามขา อยู่นิ่งๆ'], no: [['rope', 'ขันชะเนาะ', 'เลือดไม่ไป เนื้อตายแทนค่ะ'], ['suck', 'ดูดพิษ', 'นี่ไม่ใช่หนังจีนค่ะ'], ['razor', 'กรีดแผล', 'ได้แผลเพิ่ม พิษอยู่เท่าเดิมค่ะ']], act: ['wrap', { hint: 'ลากซ้ายขวา พันไม้ดามหลวมๆ', time: 'แค่ไม่ให้ขยับ ไม่ต้องรัดแน่น' }] }],
  bye: 'งูมันตกใจป้ามากกว่า', tip: 'ห้ามกรีด ดูด ขันชะเนาะ ดามแล้วไป รพ.', ref: 'สธ., รามาธิบดี', more: 'case_16' });
add('jelly', 2, 1, 'a', 'beach', 'bob', 'มาร์ค', 25, look('0 messy blond', 'none #fff', 'swim #4a8fd6', 'bare', { buff: 1, hat: 'swim' }), {
  on: 'jelly', tag: 'แมงกะพรุนกล่อง', st: { face: HURT, sweat: 1 }, say: 'แมงกะพรุนกล่อง! เพื่อนกำลังจะฉี่ใส่',
  steps: [{ ok: ['vinegar', 'น้ำส้มสายชู'], no: [['pee', 'ฉี่ราด', 'ไม่ช่วยค่ะ แถมจะเสียเพื่อน'], ['glass', 'ล้างน้ำจืด', 'โดนน้ำจืดแล้ว เข็มพิษยิงเพิ่มค่ะ'], ['sand', 'ขัดด้วยทราย', 'ยิ่งขัด เข็มพิษยิ่งยิงค่ะ']], act: ['wash', { tool: 'vinegar', time: '30 วินาที', hint: 'ราดให้ทั่วรอยหนวด', cols: ['#fff6d8', '#f0e6b8', '#fff'], dirt: '#d9468f', sec: .8, spots: [['thighR', 2, -2], ['shinR', 0, -2], ['shinR', 2, 12]] }] }],
  bye: 'เพื่อนยังไม่ได้ฉี่ใช่ไหม', tip: 'ราดน้ำส้มสายชู 30 วิ ห้ามราดน้ำจืด', ref: 'กรมควบคุมโรค' });
add('faint', 4, 1, 'a', 'or', 'bob', 'น้องวัน', 21, look('2 curly black', 'scrubs #4fd0a8', 'pants #2a9a7c', '#ffffff', { hat: 'scrub', hatc: '#4fd0a8' }), {
  tag: 'เป็นลม', st: { lie: 'floor', tint: 'pale', q: 1, face: { eyes: 'dizzy', mouth: 'sleep' }, stars: 1 }, say: 'เข้า OR ครั้งแรก เห็นเลือดแล้วร่วงเลย',
  steps: [{ ok: ['legs', 'นอนราบ ยกขา'], no: [['sit', 'จับนั่ง', 'เลือดยิ่งไม่ขึ้นสมองค่ะ'], ['slap', 'ตบหน้าปลุก', 'ใจเย็นค่ะ น้องแค่เป็นลม'], ['cpr', 'กดหน้าอก', 'pulse ยังเต้นอยู่ค่ะ!']], act: ['lift', {}] }],
  bye: 'ขอไปเรียน Radio แทนได้ไหม', tip: 'เป็นลม นอนราบ ยกขา เดี๋ยวก็มา', ref: 'AHA/Red Cross 2024' });
add('bone', 4, 1, 'a', 'home', 'suk', 'ป้านิด', 55, look('1 perm dark F', 'floral #4fa0d6 flower #fff', 'pants #4b4a63', 'flip', { fat: .4 }), {
  tag: 'ก้างติดคอ', st: { lie: 'stand', face: { eyes: 'pain', mouth: 'gasp', brow: 'worry' }, pose: { aR: [.9, -2.3], up: 1 } }, say: 'ก้างปลาทูติดคอ กลืนข้าวไป 3 ก้อนแล้ว',
  steps: [{ ok: ['forceps', 'ส่องไฟ คีบออก'], no: [['rice', 'ข้าวปั้นก้อนที่ 4', 'ก้างยิ่งปักลึกค่ะป้า พอก่อน'], ['banana', 'กลืนกล้วย', 'จะได้ก้างเคลือบกล้วยค่ะ'], ['finger', 'ล้วงเอง', 'เดี๋ยวได้แผลเพิ่มค่ะ']], act: ['grab', {}] }],
  bye: 'เย็นนี้กินแกงจืดแล้วกัน', tip: 'ก้างติดคอ อย่ากลืนดัน ให้หมอส่องดู', ref: 'ESGE 2016' });
add('cut', 1, 1, 'a', 'farm', 'bob', 'พี่หนุ่ม', 35, look('3 short black', 'tee #6fa86a', 'shorts #4b4a63', '#3a3350', { hat: 'straw' }), {
  on: 'cut', tag: 'เลือดพุ่ง', st: { tint: 'pale', q: .5, sweat: 1, face: PANT }, say: 'เครื่องตัดหญ้าบาดน่อง เลือดพุ่งเลย!',
  steps: [{ ok: ['gauze', 'กดแผลตรงๆ'], no: [['herb', 'โรยยาเส้น', 'ยาเส้นมีแต่เชื้อค่ะ ห้ามเลือดไม่ได้'], ['tap', 'ล้างแผลก่อน', 'เลือดพุ่งอยู่ค่ะ หยุดเลือดก่อน'], ['legs', 'ยกขาสูง', 'ยกอย่างเดียวไม่หยุดค่ะ']], act: ['press', { at: 'shinR', dy: 6, sec: 2.6 }] }, { ask: 'กดแล้วยังไม่หยุด', say: 'ยังพุ่งอยู่!', ok: ['tq', 'Tourniquet'], no: [['wait', 'กดต่อไปเรื่อยๆ', 'กดไม่อยู่ ต้องรัดแล้วค่ะ'], ['ice', 'น้ำแข็ง', 'แผลขนาดนี้น้ำแข็งไม่ช่วยค่ะ']], act: ['twist', {}] }],
  bye: 'หญ้ายังตัดไม่เสร็จเลย', tip: 'รัดเหนือแผล 5-7 cm จดเวลา ห้ามคลายเอง', ref: 'ATLS 11 (xABCDE)' });
add('stroke', 1, 1, 'a', 'stage', 'ann', 'ยายทองใบ', 71, look('1 perm grey F', 'dress #e58ad6', 'skirt #e58ad6', '#ffffff', { age: 'old' }), {
  tag: 'stroke', st: { face: { eyes: 'half', eyeR: 'open', mouth: 'droop', brow: 'sad' }, pose: { aL: [.05, 0], aR: [.5, .4] } }, say: 'ร้องเพลงอยู่ ปากเบี้ยว แขนตก พูดไม่ชัด',
  steps: [{ ok: ['phone', 'โทร 1669'], no: [['prick', 'เจาะ 10 นิ้ว', 'ไลน์กลุ่มส่งมาอีกแล้วใช่ไหมคะ ไม่ช่วยค่ะ'], ['asa', 'แอสไพริน', 'ยังไม่รู้ว่าตีบหรือแตก ห้ามค่ะ'], ['massage', 'นวดแขน', 'ปัญหาอยู่ในสมองค่ะ ไม่ใช่แขน']], act: ['dial', {}] }, { ask: 'ต้องจำอะไรให้ได้', ok: ['wait', 'เวลาที่เริ่มเป็น'], no: [['talk', 'ชื่อเพลง', 'เพลงเพราะค่ะ แต่หมอถามเวลา'], ['bill', 'เลขห้อง', 'ไม่มีใครถามค่ะ']], act: ['use', { sec: .9, hint: '21:47 จดแล้ว' }] }],
  bye: 'ขออีกเพลงได้ไหมหลาน', tip: 'ยาละลายลิ่มเลือด ให้ได้ใน 4.5 ชั่วโมง', ref: 'AHA/ASA, สพฉ.', more: 'case_47' });
add('knife', 2, 1, 'a', 'kitchen', 'ann', 'เชฟแบงค์', 33, look('1 buzz black', 'coat #ffffff c #ffffff', 'pants #2b2b40', '#2b2b40', { hat: 'towel' }), {
  tag: 'ของมีคมปักคา', on: 'knife', st: { tint: 'pale', q: .35, sweat: 1, face: PANT }, say: 'มีดปอกมะม่วงปักคาต้นขาอยู่ค่ะ!',
  steps: [{ ok: ['gauze', 'พันยึดไว้ ห้ามขยับ'], no: [['pull', 'ดึงออก', 'มีดอุดเลือดอยู่ ดึงปุ๊บพุ่งปั๊บค่ะ!'], ['tap', 'ล้างแผล', 'ไว้ล้างใน OR ค่ะ'], ['balm', 'ทายาหม่อง', '...พี่ขอนั่งแป๊บนะคะ']], act: ['wrap', { a: 'thighR', b: 'thighR', hint: 'ลากซ้ายขวา พันล็อกรอบด้าม', len: 420 }] }],
  bye: 'มะม่วงสุกพอดีเลย', tip: 'ของปักคา ห้ามดึง ยึดไว้แล้วไป OR', ref: 'ATLS 11' });
add('panic', 4, 1, 'a', 'exam', 'ann', 'พลอย', 18, look('0 long black F', 'school #ffffff', 'skirt #2f3f7a', '#2b2b40'), {
  tag: 'หายใจเร็ว มือจีบ', vit: { hr: 128, spo2: 100, bp: '124/80' }, st: { rr: 40, sweat: 1, face: PANT, pose: { aL: [.5, -1.6], aR: [.5, -1.6] } }, say: 'ใกล้สอบ หายใจเร็ว มือจีบ ตรวจแล้วปกติ',
  steps: [{ ok: ['breathe', 'หายใจไปด้วยกัน'], no: [['paperbag', 'ถุงกระดาษ', 'เลิกใช้แล้วค่ะ เสี่ยงขาดออกซิเจน'], ['dzp', 'ฉีดยานอนหลับ', 'ใจเย็นค่ะ ลองหายใจก่อน'], ['ct', 'CT สมอง', 'น้องแค่ตกใจค่ะ']], sec: 16, act: ['calm', {}] }],
  bye: 'ขอบคุณค่ะ จะไปสอบแล้ว', tip: 'หมอเองก็หายใจด้วยนะคะ', ref: 'BTS 2017', hrEnd: 78 });
add('finger', 2, 1, 'a', 'market', 'suk', 'เฮียตี๋', 48, look('1 recede black', 'tank #ffffff', 'shorts #8a5f38', 'flip', { fat: .8 }), {
  on: 'finger', tag: 'นิ้วขาด', st: { tint: 'pale', q: .4, sweat: 1, face: HURT, pose: { aR: [1.2, .4] } }, say: 'เครื่องสไลซ์หมูตัดนิ้ว นิ้วยังอยู่บนเขียง',
  steps: [{ ok: ['gauze', 'กดห้ามเลือด'], no: [['tap', 'หานิ้วก่อน', 'คนก่อนค่ะ นิ้วรอได้อีกแป๊บ'], ['fishsauce', 'ราดน้ำปลา', 'ไม่ได้หมักหมูค่ะ!']], act: ['press', { at: 'handR', sec: 2.4 }] }, { ask: 'แล้วเก็บนิ้วยังไง', ok: ['baggie', 'ก๊อซชื้น ใส่ถุง'], no: [['ice', 'แช่น้ำแข็งเลย', 'โดนน้ำแข็งตรงๆ เนื้อตาย ต่อไม่ติดค่ะ'], ['liquor', 'แช่เหล้า', 'นิ้วค่ะ ไม่ใช่ยาดอง']], act: ['use', { sec: 1, hint: 'นิ้วในถุง ถุงในน้ำแข็ง' }] }],
  bye: 'ยังหารกันเจ็ดคนได้อยู่', tip: 'ก๊อซชื้นห่อ ใส่ถุง แล้ววางถุงบนน้ำแข็ง', ref: 'AHA/Red Cross 2024', more: 'case_20' });
add('dog', 3, 1, 'a', 'street', 'ann', 'เก่ง', 26, look('2 messy black', 'jacket #4cc86a badge #fff', 'jeans #3d5690', '#ffffff', { hat: 'helmet', hatc: '#4cc86a' }), {
  on: 'dogbite', front: 'dogBy', tag: 'หมากัด', st: { lie: 'stand', face: HURT }, say: 'ส่งข้าวเข้าซอย โดนหมาเจ้าถิ่นงับน่อง',
  steps: [{ ok: ['tap', 'ล้างน้ำสบู่'], no: [['shoe', 'รองเท้าตบแผล', '...ใครสอนมาคะ'], ['wait', 'รอดูอาการหมา', 'พิษสุนัขบ้าแสดงอาการแล้วไม่มียารักษาค่ะ'], ['balm', 'ยาหม่อง', 'เชื้อไม่กลัวยาหม่องค่ะ']], act: ['rub', { at: 'shinR', r: 30, len: 620, hint: 'ถูวนๆ ให้ฟองขึ้น', foam: 1, snd: 'water', c: '#8fe0f5', time: 'ของจริง 15 นาที' }] }, { ask: 'แล้วต้องไปฉีดอะไร', ok: ['vac', 'วัคซีนพิษสุนัขบ้า'], no: [['cpm', 'ยาแก้แพ้', 'ไม่ได้แพ้หมาค่ะ โดนหมากัด'], ['ins', 'Insulin', 'คนละเรื่องเลยค่ะ']], act: ['jab', { tool: 'vac', at: 'elbowR', dx: 0, dy: -10, hint: 'ฉีดที่ต้นแขน', miss: 'ต้นแขน ไม่ใช่ตรงนั้น' }] }],
  bye: 'พี่ช่วยกดรับข้าวให้ผมหน่อย', tip: 'ล้างน้ำสบู่ 15 นาที ฉีดวัคซีนวันนี้เลย', ref: 'WHO, สถานเสาวภา' });
add('infant', 1, 1, 'a', 'home', 'ann', 'น้องข้าวปุ้น', '8 เดือน', look('1 bald black', 'tee #ffd6e6', 'none #fff', 'bare', { age: 'baby' }), {
  tag: 'เด็กสำลัก', draw: 'lap', st: { tint: 'blue', q: .6, face: { eyes: 'pain', mouth: 'o' } }, say: 'สำลักองุ่น ร้องไม่ออก หน้าเริ่มเขียว',
  steps: [{ ok: ['slap', 'คว่ำ ตบหลัง'], no: [['pull', 'จับห้อยหัว', 'หลุดมือหัวกระแทกทำไงคะ! วางบนแขนค่ะ'], ['finger', 'ล้วงคอ', 'มองไม่เห็นอย่าล้วงค่ะ'], ['glass', 'ป้อนน้ำ', 'ตันอยู่ค่ะ น้ำลงไม่ได้']], do: 'คว่ำบนแขน หัวต่ำ ใช้ส้นมือ', act: ['thrust', { baby: 1 }] }],
  bye: 'แอ้!', tip: 'เด็กเล็ก ตบหลัง 5 กดหน้าอก 5 ไม่รัดท้อง', ref: 'AHA 2025', wave: 0 });

/* ================= บท 2: ER รามา ================= */
add('anaph', 1, 2, 'm', 'resus', 'ann', 'คุณแพร', 27, look('0 long brown F', 'dress #7fc8f5', 'skirt #7fc8f5', '#ffffff'), {
  tag: 'anaphylaxis', vit: { hr: 138, spo2: 88, bp: '78/40' }, st: { rash: 1, tint: 'red', q: .35, sweat: 1, rr: 34, face: { eyes: 'pain', mouth: 'gasp', brow: 'worry' } }, say: 'กินกุ้งเผาไป 10 นาที ผื่นขึ้น หายใจ wheeze',
  steps: [{ ok: ['adr', 'Adrenaline'], no: [['cpm', 'CPM', 'CPM แก้คัน ไม่แก้ช็อกค่ะ'], ['dex', 'Dexa', 'กว่าจะออกฤทธิ์ก็หลายชั่วโมงค่ะ'], ['neb', 'พ่นยาก่อน', 'BP 78 ค่ะ adrenaline มาก่อน']], act: ['draw', { to: .5, want: '0.5 mg', label: 'สั่ง 0.5 mg', note: 'ampoule 1 mg / 1 mL' }] }, { ask: 'ให้ทางไหน', ok: ['adrs', 'IM ต้นขา'], no: [['iv', 'IV push', 'IV push ตรงๆ เสี่ยง VT ค่ะ IM ก่อน'], ['balm', 'ทาตรงผื่น', '...พี่ขอนั่งแป๊บนะคะ']], act: ['jab', {}] }],
  bye: 'กุ้งตัวนั้นอร่อยมากนะคะ', tip: 'Adrenaline IM มาก่อน ผู้ใหญ่ 0.5 mg', ref: 'WAO 2020, CPG ไทย', more: 'case_07' });
add('hypo', 1, 2, 'm', 'resus', 'ann', 'ลุงชัย', 63, look('2 short grey', 'polo #d9c38e', 'pants #4b4a63', 'flip', { age: 'old', glasses: 1 }), {
  tag: 'ซึม', vit: { hr: 118, spo2: 97, bp: '142/86' }, st: { tint: 'pale', q: .7, sweat: 1, face: { eyes: 'half', mouth: 'tongue' } }, say: 'ซึม เหงื่อแตก มียาเบาหวานในกระเป๋า',
  steps: [{ ok: ['dtx', 'เจาะ DTX'], no: [['ct', 'CT สมอง', 'น้ำตาลรู้ผลใน 5 วินาที เจาะก่อนค่ะ'], ['labs', 'ส่ง lab', 'รอ lab ชั่วโมงนึง สมองไม่รอค่ะ'], ['wait', 'รอสร่าง', 'ลุงไม่ได้เมาค่ะ!']], act: ['dtx', { v: 28 }] }, { ask: 'ให้อะไร', say: 'DTX 28 ค่ะ!', ok: ['d50', '50% glucose'], no: [['ins', 'Insulin', 'DTX 28 ค่ะ ยังจะลดอีกเหรอคะ!'], ['glass', 'กรอกน้ำหวาน', 'ซึมอยู่ เดี๋ยวสำลักค่ะ'], ['nalox', 'Naloxone', 'รูม่านตาปกติ ไม่ใช่ opioid ค่ะ']], act: ['push', { c: '#fff0a8', long: 2.4, hint: 'ลากลงช้าๆ น้ำตาลมันหนืด' }] }],
  bye: 'เมื่อกี้ลุงร้องเพลงใช่ไหม', tip: 'ซึมทุกคน เจาะน้ำตาลก่อนเสมอ', ref: 'ADA 2026' });
add('status', 1, 2, 'm', 'resus', 'ann', 'นัท', 26, look('1 messy brown', 'tee #a06bd6 num #fff', 'jeans #3d5690', '#ffffff'), {
  tag: 'status epilepticus', vit: { hr: 146, spo2: 84, bp: '158/94' }, st: { shake: 1.1, tint: 'blue', q: .4, face: { eyes: 'roll', mouth: 'grit', foam: 1 } }, say: 'ชักมา 8 นาทีแล้วค่ะ ไม่ยอมหยุด',
  steps: [{ ok: ['mask', 'O2 + เจาะ DTX'], no: [['ct', 'CT head', 'ชักอยู่ จะนอนนิ่งใน CT ได้ไงคะ'], ['hold', 'จับกดไว้', 'ยิ่งกดยิ่งหักค่ะ'], ['spoon', 'งัดปาก', 'ถึง ER แล้วยังจะงัดอีกเหรอคะ']], act: ['mask', { spo2: [84, 95], sec: 2 }] }, { ask: 'ยาตัวแรก', say: 'DTX 104 ปกติค่ะ แต่ยังชักอยู่', ok: ['dzp', 'Diazepam 10 mg'], no: [['phe', 'Phenytoin', 'benzo มาก่อนค่ะ ตัวนั้นเป็นตัวที่สอง'], ['wait', 'รอดูอีกแป๊บ', 'เกิน 5 นาทีแล้ว ไม่รอค่ะ'], ['d50', '50% glucose', 'DTX 104 ค่ะ น้ำตาลปกติ']], act: ['push', { c: '#8cc0f0', long: 2.4, hint: 'IV ช้าๆ 2 นาที', fast: 'เร็วไป เดี๋ยวกดหายใจ' }] }],
  bye: 'ผมลืมกินยากันชักไปสองวัน', tip: 'เกิน 5 นาที ให้ benzo เลย', ref: 'AES 2016', more: 'case_42' });
add('svt', 2, 2, 'm', 'resus', 'ann', 'แนน', 24, look('0 bob brown F', 'tee #ffcf4a heart #e8344e', 'jeans #3d5690', '#ffffff'), {
  tag: 'SVT', vit: { hr: 208, spo2: 98, bp: '118/76', ecg: 'svt' }, st: { sweat: 1, rr: 26, face: PANT }, say: 'กาแฟแก้วที่ห้า ใจสั่น 30 นาที BP ยังดี',
  steps: [{ ok: ['legs', 'Modified Valsalva'], no: [['defib', 'ช็อกไฟฟ้า', 'BP ดี คุยรู้เรื่อง ยังไม่ต้องช็อกค่ะ'], ['amio', 'Amio', 'ยังไม่ถึงคิวค่ะ ลอง vagal ก่อน'], ['atr', 'Atropine', 'HR 208 ค่ะ ยังเร็วไม่พอเหรอคะ']], act: ['valsalva', {}] }],
  bye: 'งดกาแฟ... พรุ่งนี้นะคะ', tip: 'เป่า 15 วิ นอนราบ ยกขา หายได้ 4 ใน 10', ref: 'REVERT 2015', more: 'case_04_svt', hrEnd: 84 });
add('ade', 2, 2, 'm', 'resus', 'ann', 'คุณอ้อ', 39, look('2 pony black F', 'tee #ff7fa8 stripe #ffd6e6', 'pants #4b4a63', '#ffffff', { hat: 'band', hatc: '#4a8fd6' }), {
  tag: 'SVT', vit: { hr: 196, spo2: 97, bp: '112/70', ecg: 'svt' }, st: { sweat: 1, rr: 26, face: PANT }, say: 'ใจสั่น ทำ Valsalva 2 รอบแล้วไม่ลงค่ะ',
  steps: [{ ok: ['ade', 'Adenosine 6 mg'], no: [['wait', 'รอหายเอง', '196 มาครึ่งชั่วโมงแล้วค่ะ'], ['atr', 'Atropine', 'ตัวนั้นเร่งหัวใจค่ะ คนละทาง'], ['adr', 'Adrenaline', 'ใจเย็นค่ะ นี่ไม่ใช่ arrest']], act: ['flick', {}] }],
  bye: 'เมื่อกี้เหมือนตกตึกเลยค่ะ', tip: 'ดันเร็วที่สุด ตามด้วย NSS 20 mL ทันที', ref: 'AHA 2025', hrEnd: 84 });
add('stemi', 1, 2, 'm', 'resus', 'ann', 'เฮียเล้ง', 56, look('1 recede black', 'polo #e8344e', 'pants #4b4a63 #6b4129', '#6b4129', { fat: .9, glasses: 1 }), {
  tag: 'เจ็บหน้าอก', vit: { hr: 62, spo2: 95, bp: '92/60', o: { st: 1 } }, st: { tint: 'pale', q: .7, sweat: 1, face: HURT, pose: { aR: [.7, -1.9] } }, say: 'แน่นอกร้าวไปกราม เหงื่อท่วม 40 นาที',
  steps: [{ ok: ['ekg', '12-lead EKG'], no: [['labs', 'รอ troponin', 'หลอดเลือดตันไม่รอ troponin ค่ะ'], ['xray', 'CXR', 'EKG ใน 10 นาทีแรกค่ะ'], ['para', 'ยาแก้ปวด', 'เหงื่อท่วมขนาดนี้ ไม่ใช่ปวดธรรมดาค่ะ']], act: ['leads', { cap: 40 }], cap: 40 }, { ask: 'Inferior STEMI!', say: 'ST ยก II, III, aVF ค่ะ BP 92/60', ok: ['cath', 'ASA + cath lab'], no: [['ntg', 'อม NTG', 'inferior MI, BP 92 ห้ามค่ะ ระวัง RV'], ['wait', 'นัด OPD', 'จันทร์หน้าไม่ทันค่ะ!']], act: ['wake', { who: ' cardio', yes: '"เปิดห้อง cath เดี๋ยวนี้!"' }] }],
  bye: 'บุหรี่... เฮียเลิกแล้วก็ได้', tip: 'EKG ใน 10 นาที ทำ PCI ใน 90 นาที', ref: 'ACC/AHA 2025', more: 'case_26' });
add('asthma', 1, 2, 'm', 'resus', 'ann', 'น้องปาล์ม', 9, look('2 bowl black', 'tee #4fd0a8 stripe #fff', 'shorts #4b5a8f', '#ffffff', { age: 'kid' }), {
  tag: 'หอบหนัก', vit: { hr: 144, spo2: 85, bp: '110/70' }, st: { tint: 'blue', q: .35, sweat: 1, rr: 44, face: PANT }, say: 'หอบ พูดได้ทีละคำ เสียงปอดเริ่มเงียบ',
  steps: [{ ok: ['neb', 'พ่นยา + O2'], no: [['wait', 'เงียบแล้ว ดีขึ้น', 'เงียบคือแย่สุดค่ะ ลมไม่เข้าแล้ว!'], ['abx', 'ยาฆ่าเชื้อ', 'หลอดลมตีบค่ะ ไม่ใช่ติดเชื้อ'], ['xray', 'ส่งไป X-ray', 'ยังไปไหนไม่ได้ค่ะ']], do: 'พ่น 2 ตัวคู่กัน แล้วต่อด้วย steroid', act: ['mask', { mist: 1, tool: 'neb', c: '#d6f5ec', spo2: [85, 96], sec: 3.2 }] }],
  bye: 'หนูกลับไปเตะบอลได้ยัง', tip: 'คนหอบแล้วปอดเงียบ ไม่ใช่ดีขึ้น', ref: 'GINA 2026', more: 'case_05_asthma', hrEnd: 112 });
add('tpx', 1, 2, 'm', 'resus', 'ann', 'บอย', 24, look('3 messy black', 'jacket #3fae6a', 'jeans #3d5690', '#e4536a'), {
  tag: 'tension pneumothorax', vit: { hr: 142, spo2: 79, bp: '70/40' }, st: { tint: 'blue', q: .5, rr: 40, sweat: 1, face: PANT }, say: 'รถล้ม ปอดซ้ายเงียบ trachea เบี้ยวขวา',
  steps: [{ ok: ['needle14', 'เจาะลมออก'], no: [['xray', 'CXR ก่อน', 'รอฟิล์มไม่ทันค่ะ ดูจากคนไข้เลย'], ['tube', 'ใส่ท่อ', 'ดันลมเข้าไปอีก ยิ่งแน่นค่ะ'], ['iv', 'NSS 2 ลิตร', 'น้ำไม่ได้ขาดค่ะ ลมมันกดหัวใจ']], act: ['needle', { side: 'L' }] }],
  bye: 'โล่งงงงง', tip: 'Tension pneumo ไม่ต้องรอ X-ray', ref: 'ATLS 11', more: 'case_08', hrEnd: 104 });
add('brady', 1, 2, 'm', 'resus', 'ann', 'ป้าอุไร', 74, look('1 bun white F', 'floral #6fa8d6 flower #fff', 'sarong #7a4a8a', 'flip', { age: 'old' }), {
  tag: 'หัวใจช้า', vit: { hr: 32, spo2: 93, bp: '70/40', ecg: 'chb' }, st: { tint: 'pale', q: .8, sweat: 1, face: SICK }, say: 'หน้ามืดจะเป็นลม P กับ QRS ต่างคนต่างเดินค่ะ',
  steps: [{ ok: ['atr', 'Atropine 1 mg'], no: [['ade', 'Adenosine', 'เดี๋ยวหยุดไปเลยค่ะ'], ['wait', 'นัดใส่ pacemaker', 'BP 70 ค่ะ รอนัดไม่ได้'], ['amio', 'Amio', 'ช้ากว่านี้ก็หลับแล้วค่ะ']], act: ['give', { tool: 'atr' }], then: { mon: { hr: 34, bp: '72/40' } } }, { ask: 'ไม่ขึ้นเลย', say: 'ยัง 34 อยู่เลยค่ะ', ok: ['pacer', 'Pacing'], no: [['atr', 'Atropine อีก 10 หลอด', 'CHB ไม่ค่อยตอบสนอง atropine ค่ะ'], ['defib', 'Defib', 'ยังมี pulse ค่ะ ต้อง pace']], act: ['pace', {}] }],
  bye: 'ใครเอากลองมาตีบนอกป้า', tip: 'Atropine ไม่ขึ้น อย่ารอ ไป pacing เลย', ref: 'AHA 2025', hrEnd: 70 });
add('hyperk', 1, 2, 'm', 'resus', 'ann', 'ลุงดำ', 62, look('4 short grey', 'tank #c9d1e8', 'pants #4b4a63', 'flip', { age: 'old', mus: 1 }), {
  tag: 'โพแทสเซียมสูง', vit: { hr: 48, spo2: 95, bp: '94/56', ecg: 'hyper', o: { q: 1 } }, st: { tint: 'pale', q: .5, face: SICK, pose: { aL: [.1, 0], aR: [.1, 0] } }, say: 'ขาดฟอกไต 2 รอบ EKG เป็นลูกคลื่นเลย!',
  steps: [{ ok: ['ca', 'Calcium gluconate'], no: [['ins', 'Insulin ก่อน', 'ลด K ได้ แต่ช้าค่ะ calcium ก่อน'], ['labs', 'รอผล K', 'EKG แบบนี้ไม่ต้องรอผลค่ะ'], ['kcl', 'KCl', 'คนละขั้วเลยค่ะ!!']], act: ['push', { c: '#fff', long: 2.6, hint: 'ดันช้าๆ ดู EKG ไปด้วย', ecg: 1 }] }],
  bye: 'พรุ่งนี้ลุงไปฟอกไต สัญญา', tip: 'Calcium ไม่ลด K แต่กันหัวใจไว้ก่อน', ref: 'UKKA 2023', hrEnd: 74 });
add('dengue', 2, 2, 'm', 'resus', 'ann', 'น้องแบงก์', 21, look('2 short black', 'jersey #4a8fd6 num #fff', 'shorts #ffffff', '#ffcf4a'), {
  tag: 'ไข้เลือดออก', vit: { hr: 126, spo2: 97, bp: '90/76' }, st: { tint: 'pale', q: .8, face: SICK, sweat: 1 }, say: 'ไข้ 5 วัน วันนี้ไข้ลง มือเท้าเย็น BP 90/76',
  steps: [{ ok: ['iv', 'IV crystalloid'], no: [['para', 'ไข้ลงแล้ว กลับบ้าน', 'ไข้ลงวันนี้คือช่วงช็อกค่ะ!'], ['asa', 'Ibuprofen', 'เกล็ดเลือดต่ำอยู่ ห้ามค่ะ'], ['blood', 'Platelet', 'ยังไม่ bleed ค่ะ ต้องการน้ำก่อน']], act: ['pump', { bp: [90, 76, 108, 68], hr: [126, 96], label: '10 mL/kg แล้วประเมินใหม่', n: 11 }] }],
  bye: 'ยุงตัวนั้นตัวเมียใช่ไหมครับ', tip: 'ไข้ลงแต่ซึม มือเท้าเย็น คือช่วงช็อก', ref: 'CDC 2024, CPG ไทย', more: 'case_12' });
add('retent', 3, 2, 'm', 'resus', 'ann', 'ลุงทวี', 70, look('1 recede white', 'polo #8fc9a0', 'pants #6b5a4a', 'flip', { age: 'old', glasses: 1, fat: .5 }), {
  on: 'bladder', tag: 'ฉี่ไม่ออก', st: { tint: 'red', q: .5, sweat: 1, face: { eyes: 'pain', mouth: 'grit', brow: 'worry' }, pose: { aL: [.35, -.9], aR: [.35, -.9], lL: [-.06, .1], lR: [-.06, .1] } }, say: 'ฉี่ไม่ออกตั้งแต่เช้า ท้องน้อยตึงมากค่ะ',
  steps: [{ ok: ['foley', 'ใส่สายสวน'], no: [['glass', 'กินน้ำเยอะๆ', 'จะระเบิดอยู่แล้วค่ะ!'], ['lasix', 'Lasix', 'ไตลุงทำงานดีค่ะ ท่อมันตัน'], ['massage', 'นวดท้องน้อย', 'อย่ากดค่ะ ลุงร้องแล้ว']], act: ['drain', {}] }],
  bye: 'รักหมอที่สุดในโลก', tip: 'ใส่สายก่อน แล้วค่อยหาสาเหตุ', ref: 'EAU 2026' });

/* ================= บท 3: โคราช ================= */
add('op', 1, 3, 'm', 'farm', 'ek', 'ลุงคำ', 45, look('3 messy black', 'indigo #3d5690', 'pants #6b5a4a', 'bare'), {
  tag: 'ยาฆ่าแมลง', st: { tint: 'green', q: .6, sweat: 1, rr: 30, face: { eyes: 'half', mouth: 'gasp', foam: 1 } }, say: 'พ่นยาในไร่แล้วล้ม น้ำลายฟูม pupil เล็ก',
  steps: [{ ok: ['tap', 'ถอดเสื้อ ล้างตัว'], no: [['bvm', 'เป่าปาก', 'คนช่วยโดนพิษไปด้วยค่ะ'], ['glass', 'กรอกไข่ขาว', 'ซึมอยู่ สำลักแน่ค่ะ'], ['wait', 'ให้นอนพัก', 'ปอดกำลังจะท่วมค่ะ!']], pre: { open: 1 }, act: ['wash', { dirt: '#8fc94a', time: 'ใส่ถุงมือด้วย', hint: 'ล้างให้ทั่วตัว', spots: [['chest', -9, 0], ['chest', 10, 4], ['belly', 0, 0], ['handR', 0, -12]], r2: 7, sec: .7 }] }, { ask: 'ยาตัวแรก', say: 'ปอดมีเสียง crepitation ทั่วเลย', ok: ['atr', 'Atropine เพิ่มเท่าตัว'], no: [['lasix', 'Lasix', 'ในปอดเป็นเสมหะค่ะ ไม่ใช่น้ำเกิน'], ['nalox', 'Naloxone', 'opioid ก็ pupil เล็ก แต่ไม่ฟูมแบบนี้ค่ะ']], act: ['double', {}] }],
  bye: 'ปีหน้าลุงปลูกผักสลัดดีกว่า', tip: 'เพิ่มเท่าตัวทุก 5 นาที จนกว่าปอดจะแห้ง', ref: 'ศูนย์พิษวิทยารามาฯ 1367', more: 'case_13' });
add('viper', 2, 3, 'm', 'korat', 'jai', 'พี่เข้ม', 38, look('4 short black', 'tee #e8b44e', 'pants #4b4a63', 'bare', { buff: 1 }), {
  on: 'fang', tag: 'งูแมวเซากัด', vit: { hr: 108, spo2: 97, bp: '116/72' }, st: { face: { eyes: 'pain', mouth: 'frown', blood: 0, brow: 'worry' }, sweat: 1 }, say: 'งูแมวเซากัด เลือดออกตามไรฟันค่ะ',
  steps: [{ ok: ['tilt', '20-min WBCT'], no: [['razor', 'กรีดระบายพิษ', 'เลือดไม่แข็งตัวอยู่ ยิ่งไหลไม่หยุดค่ะ'], ['rope', 'ขันชะเนาะ', 'สองชั่วโมงแล้ว ขาจะเน่าค่ะ'], ['wait', 'กลับบ้านดูอาการ', 'ไตวายที่บ้านแน่ค่ะ']], act: ['use', { sec: 1.7, hint: '20 นาทีผ่านไป... เอียงแล้วไม่ clot!', c: '#e8344e' }] }, { ask: 'เลือดไม่แข็งตัว', ok: ['av', 'เซรุ่มงูแมวเซา'], no: [['blood', 'Platelet', 'พิษยังอยู่ เติมเท่าไหร่ก็หมดค่ะ'], ['txa', 'TXA', 'ต้องหยุดที่พิษค่ะ'], ['abx', 'ยาฆ่าเชื้อ', 'ยังไม่ใช่ตอนนี้ค่ะ']], act: ['give', { tool: 'av', hint: 'แตะเริ่มหยด เฝ้าแพ้ใกล้ๆ', c: '#8a5737' }] }],
  bye: 'ผมถ่ายรูปงูไว้ด้วย สวยดี', tip: '20 นาทีไม่ clot ให้เซรุ่ม แล้วเฝ้าไต', ref: 'ศูนย์พิษวิทยารามาฯ', more: 'case_16' });
add('birth', 1, 3, 'm', 'taxi', 'jai', 'คุณฟ้า', 29, look('1 pony black F', 'dress #ffb0c9', 'skirt #ffb0c9', 'bare'), {
  tag: 'คลอดบนแท็กซี่', draw: 'birth', st: { lie: 'cloth', sweat: 1, tint: 'red', q: .3, rr: 30, face: HURT }, say: 'ไม่ทันถึงโรงพยาบาล! หัวน้องโผล่แล้ว',
  steps: [{ ok: ['towel', 'ประคองรับน้อง'], no: [['pull', 'ดึงออกมา', 'ห้ามดึงค่ะ ไหล่น้องจะติด!'], ['legs', 'หนีบขาไว้ก่อน', 'กลั้นไม่ได้ค่ะ อันตรายด้วย'], ['scissors', 'ตัดฝีเย็บ', 'น้องจะออกอยู่แล้วค่ะ ไม่ต้องตัด']], act: ['catch', {}], then: { born: 1, sweat: 0, tint: null, face: { eyes: 'happy', mouth: 'smile' } } }, { ask: 'ร้องดังดี ทำไงต่อ', say: 'อุแว้! แข็งแรงมากค่ะ', ok: ['warm', 'เช็ดตัว แนบอกแม่'], no: [['scissors', 'ตัดสายสะดือเลย', 'ร้องดีแบบนี้ รออย่างน้อย 60 วิค่ะ'], ['tap', 'อาบน้ำ', 'ตัวเย็นหมดค่ะ!'], ['slap', 'ตบก้น', 'น้องร้องอยู่แล้วค่ะ!']], act: ['use', { sec: 1, hint: 'อุ่นที่สุดในโลก' }], then: { born: 2 } }],
  bye: 'ขอตั้งชื่อน้องว่า มิเตอร์', tip: 'ร้องดี แนบอกแม่ รอ 60 วิ ค่อยตัดสาย', ref: 'AHA/AAP 2025', wave: 0 });
add('newborn', 1, 3, 'm', 'labor', 'jai', 'ลูกคุณฝน', 'เพิ่งเกิด', look('1 bald black', 'tee #fff', 'none #fff', 'bare', { age: 'baby' }), {
  tag: 'golden minute', draw: 'cot', st: { tint: 'blue', q: .9, rr: 0, face: OUT }, say: 'น้องไม่ร้อง ตัวอ่อนปวกเปียก',
  steps: [{ ok: ['towel', 'เช็ดตัว กระตุ้น'], no: [['slap', 'ตบก้น', 'เลิกทำตั้งแต่รุ่นแม่แล้วค่ะ'], ['wait', 'ให้เวลาน้อง', 'มีแค่ 60 วินาทีค่ะ!'], ['tap', 'อาบน้ำอุ่น', 'ยิ่งเสียความร้อนค่ะ']], act: ['rub', { at: 'belly', r: 46, len: 620, hint: 'ถูให้แห้ง ถูหลัง ถูเท้า', tool: 'towel', time: 'เสียความอุ่น = เสียแรงหายใจ' }] }, { ask: 'HR 80 ยังไม่หายใจ', ok: ['bvm', 'ช่วยหายใจ'], no: [['cpr', 'กดหน้าอก', 'HR ยังเกิน 60 ค่ะ ช่วยหายใจก่อน'], ['adr', 'Adrenaline', 'ลมก่อน ยาทีหลังค่ะ']], act: ['bag', { n: 3, hint: 'บีบเบาๆ ให้อกขยับ' }] }],
  bye: 'อุแว้!!!', tip: '60 วินาทีแรก ต้องช่วยหายใจให้ได้', ref: 'AHA/AAP 2025', wave: 0 });
add('pph', 1, 3, 'm', 'labor', 'jai', 'คุณเมย์', 31, look('1 long black F', 'gown #bfe0f2', 'sarong #bfe0f2', 'bare'), {
  tag: 'ตกเลือดหลังคลอด', vit: { hr: 128, spo2: 96, bp: '84/50' }, st: { tint: 'pale', q: .9, sweat: 1, face: SICK }, say: 'เพิ่งคลอด เลือดไม่หยุด มดลูกนิ่มเลยค่ะ',
  steps: [{ ok: ['massage', 'นวดมดลูก'], no: [['wait', 'รอดูก่อน', 'BP ตกแล้วค่ะ ลงมือเลย'], ['or', 'ตัดมดลูก', 'ใจเย็นค่ะ เริ่มจากมือเราก่อน'], ['mg', 'MgSO4', 'ยิ่งคลายมดลูกค่ะ!']], act: ['rub', { at: 'belly', dy: 4, len: 820, c: '#ff7fa8', hint: 'วนนวดจนมดลูกแข็ง' }] }, { ask: 'นวดไปด้วย ให้อะไรอีก', ok: ['oxy', 'Oxytocin + TXA'], no: [['ins', 'Insulin', 'คนละเรื่องเลยค่ะ'], ['lasix', 'Lasix', 'น้ำกำลังหมดตัวค่ะ!'], ['asa', 'แอสไพริน', 'เลือดออกอยู่นะคะ!']], act: ['pump', { tool: 'blood', c: '#e8344e', bp: [84, 50, 112, 70], hr: [128, 96], n: 10, label: 'เติมน้ำ เติมเลือดไปด้วย' }] }],
  bye: 'ขอกอดลูกหน่อยค่ะ', tip: 'นวด oxytocin TXA น้ำเกลือ หาแผล', ref: 'WHO 2025', more: 'case_18' });
add('pelvis', 1, 3, 'm', 'korat', 'ek', 'ก้อง', 27, look('2 spiky black', 'jersey #e8344e half #fff', 'shorts #2b2b40', '#ffffff'), {
  tag: 'เชิงกรานแตก', vit: { hr: 134, spo2: 94, bp: '74/40' }, st: { tint: 'pale', q: .8, sweat: 1, face: HURT }, say: 'รถล้ม เชิงกรานโยก ซีดมาก BP 74/40',
  steps: [{ ok: ['binder', 'Pelvic binder'], no: [['hold', 'กดโยกดูอีกที', 'อย่าโยกซ้ำค่ะ clot จะหลุด'], ['ct', 'ส่งไป CT', 'BP 74 ยังไปไหนไม่ได้ค่ะ'], ['iv', 'NSS 4 ลิตร', 'น้ำเยอะ เลือดยิ่งไม่แข็งตัวค่ะ']], act: ['binder', {}] }, { ask: 'ต้องเติมอะไร', ok: ['blood', 'เลือด group O'], no: [['iv', 'NSS อีก 4 ลิตร', 'เสียเลือด ต้องคืนเลือดค่ะ'], ['lasix', 'Lasix', 'BP 74 นะคะ!']], act: ['pump', { tool: 'blood', c: '#e8344e', bp: [82, 48, 102, 62], hr: [128, 104], n: 11, label: 'แล้วเรียก MTP' }] }],
  bye: 'รถผมเป็นไงบ้างพี่', tip: 'รัดที่ trochanter ไม่ใช่ขอบกางเกง', ref: 'ATLS 11', more: 'case_14', hrEnd: 104, bpEnd: '102/62' });

/* ================= บท 4: เลิฟลี่ ================= */
add('meth', 1, 4, 'm', 'lovely', 'nam', 'พี่ตู่', 44, look('3 messy black', 'tee #8d9cbc', 'jeans #3d5690', 'flip', { beard: 1 }), {
  tag: 'เหล้าเถื่อน', vit: { hr: 112, spo2: 98, bp: '128/80' }, st: { rr: 34, face: { eyes: 'dizzy', mouth: 'wavy' }, tint: 'pale', q: .4 }, say: 'กินเหล้าเถื่อน ตาพร่าเหมือนหิมะตก',
  steps: [{ ok: ['etoh', 'ให้ ethanol'], no: [['glass', 'กินน้ำเยอะๆ', 'ขับออกทางนั้นไม่ทันค่ะ'], ['torch', 'หยอดตา', 'พิษอยู่ในเลือดค่ะ ไม่ใช่ลูกตา'], ['wait', 'รอสร่าง', 'ยิ่งรอ ตายิ่งบอดค่ะ']], do: 'ใช่ค่ะ แก้พิษเหล้าปลอม ด้วยเหล้าจริง', act: ['give', { tool: 'etoh', hint: 'แตะให้ ethanol', c: '#d6ecff' }] }, { ask: 'แล้วเอาพิษออกยังไง', ok: ['hd', 'ฟอกเลือด'], no: [['lasix', 'Lasix', 'ขับไม่ไหวค่ะ'], ['herb', 'ดีท็อกซ์', 'ไตเทียมของจริงดีกว่าค่ะ']], act: ['wake', { who: ' nephro', n: 9, yes: '"เตรียมเครื่อง HD รอเลย"' }] }],
  bye: 'เห็นหน้าหมอชัดแล้วครับ', tip: 'Ethanol แย่งเอนไซม์ ซื้อเวลาไปฟอกเลือด', ref: 'ศูนย์พิษวิทยารามาฯ', more: 'case_29' });
add('co', 1, 4, 'm', 'camp', 'nam', 'เอิร์ธ', 28, look('1 part brown', 'jacket #ff9a3d', 'pants #4b4a63', '#8a5f38'), {
  front: 'tentBy', tag: 'CO poisoning', st: { tint: 'red', q: .4, rr: 24, face: OUT, zz: 1 }, say: 'จุดเตาไว้ในเต็นท์ทั้งคืน เช้านี้ปลุกไม่ตื่น',
  steps: [{ ok: ['pull', 'พาออกที่โล่ง'], no: [['blanket', 'ห่มผ้าให้', 'ไม่ได้หนาวค่ะ ขาดอากาศ'], ['wait', 'ปล่อยให้นอนต่อ', 'ไม่ได้หลับค่ะ หมดสติ!'], ['fan', 'ยาดม', 'ดมควันมาทั้งคืนแล้วค่ะ']], act: ['roll', { hint: 'ปัดขวา ลากออกจากเต็นท์', yes: 'ออกมาแล้ว อากาศสะอาด' }], then: { side: 0, zz: 0 } }, { ask: 'SpO2 ขึ้น 99%', say: 'SpO2 99% แต่ยังซึมอยู่เลย', ok: ['mask', 'O2 100%'], no: [['wait', '99% ปกติแล้ว', 'เครื่องแยก CO ไม่ออกค่ะ เลขหลอก'], ['para', 'ยาแก้ปวดหัว', 'หายปวด แต่ CO ยังอยู่ค่ะ']], act: ['mask', { sec: 3 }] }],
  bye: 'กาแฟดริปยังไม่ได้กินเลย', tip: 'SpO2 99 คือเลขหลอก ให้ O2 100% เลย', ref: 'CDC, ACEP 2025' });
add('ectopic', 1, 4, 'm', 'lovely', 'nam', 'คุณมุก', 27, look('0 long black F', 'tee #f2d9a0', 'jeans #3d5690', '#ffffff'), {
  tag: 'ท้องนอกมดลูก', vit: { hr: 132, spo2: 98, bp: '78/44' }, st: { tint: 'pale', q: .9, sweat: 1, face: HURT, pose: { aR: [.5, -1.2] } }, say: 'ปวดท้องน้อย หน้ามืด ประจำเดือนขาด',
  steps: [{ ok: ['probe', 'UPT + FAST'], no: [['para', 'ยาแก้ปวดเมนส์', 'BP 78 ไม่ใช่ปวดเมนส์ค่ะ'], ['ct', 'CT ท้อง', 'BP แบบนี้ไป CT ไม่ได้ค่ะ'], ['lasix', 'ขายแพ็กเกจ', 'ไว้วันหลังค่ะ!']], act: ['scan', { dx: -11, dy: -5 }] }, { ask: 'UPT+ เลือดเต็มท้อง', ok: ['or', 'เข้า OR เลย'], no: [['wait', 'admit ดูอาการ', 'ดูไปก็ bleed ไปค่ะ'], ['iv', 'NSS อย่างเดียว', 'เติมข้างบน รั่วข้างล่างค่ะ']], act: ['wake', { who: 'สูติ', yes: '"OR พร้อมใน 10 นาที"' }] }],
  bye: 'ขอบคุณที่ไม่ให้กลับบ้านนะคะ', tip: 'หญิงวัยเจริญพันธุ์ ปวดท้อง = UPT', ref: 'ACOG', more: 'case_11' });
add('filler', 2, 4, 'm', 'lovely', 'nam', 'เจ๊แอนนี่', 34, look('0 bob blond F', 'dress #ff5f8f', 'skirt #ff5f8f', '#ffcf4a', { shades: 0 }), {
  tag: 'ฟิลเลอร์อุดเส้นเลือด', front: 'filler', st: { face: HURT, sweat: 1 }, say: 'ฉีดฟิลเลอร์ในคอนโด ผิวซีด ปวดมาก',
  steps: [{ ok: ['hya', 'ยาสลาย ฟิลเลอร์'], no: [['ice', 'ประคบเย็น', 'เส้นเลือดยิ่งหดค่ะ'], ['wait', 'เดี๋ยวก็ยุบ', 'ผิวกำลังขาดเลือดค่ะ รอไม่ได้'], ['cpm', 'ยาแก้แพ้', 'ไม่ได้แพ้ค่ะ เส้นเลือดอุด']], act: ['jab', { tool: 'hya', at: 'nose', dx: 4, dy: 0, hint: 'ฉีดรอบๆ จุดที่ซีด', miss: 'รอบจมูกตรงที่ซีด' }] }],
  bye: 'คราวหน้าไม่ฉีดในคอนโดแล้ว', tip: 'ฉีดฟิลเลอร์แล้วซีด ปวด คือเส้นเลือดอุด', ref: 'CMAC 2021' });
add('opioid', 1, 4, 'm', 'lovely', 'nam', 'ทอม', 30, look('1 part brown', 'tee #2b2b40', 'jeans #3d5690', '#ffffff'), {
  tag: 'opioid overdose', vit: { hr: 54, spo2: 71, bp: '98/60' }, st: { tint: 'blue', q: .8, rr: 4, face: OUT }, say: 'ปลุกไม่ตื่น RR 4 pupil เท่าปลายเข็ม',
  steps: [{ ok: ['bvm', 'ช่วยหายใจ'], no: [['slap', 'ตบหน้าปลุก', 'ปลุกไม่ได้หรอกค่ะ สมองขาด O2'], ['ct', 'CT สมอง', 'RR 4 ไปไม่ถึงห้อง CT ค่ะ'], ['atr', 'Atropine', 'pupil เล็ก แต่น้ำลายไม่ฟูมค่ะ']], act: ['bag', { n: 2 }] }, { ask: 'ยาแก้พิษ', say: 'SpO2 ขึ้นแล้วค่ะ', ok: ['nalox', 'Naloxone 0.4 mg'], no: [['dzp', 'Diazepam', 'จะกดหายใจหนักกว่าเดิมค่ะ'], ['d50', '50% glucose', 'DTX 98 ค่ะ ปกติ']], act: ['give', { tool: 'nalox' }] }],
  bye: 'ผมหลับไปนานแค่ไหนครับ', tip: 'ลมก่อน naloxone ให้แค่พอหายใจเอง', ref: 'AHA 2025', more: 'case_10' });
add('eclamp', 1, 4, 'm', 'lovely', 'nam', 'คุณน้ำหวาน', 22, look('1 pony brown F', 'gown #ffd6e6', 'sarong #ffd6e6', 'bare', { fat: 1 }), {
  tag: 'ครรภ์เป็นพิษ ชัก', vit: { hr: 124, spo2: 88, bp: '178/112' }, st: { shake: 1, tint: 'blue', q: .3, face: { eyes: 'roll', mouth: 'grit' } }, say: 'ชักในลิฟต์! ท้อง 34 wk BP 178/112',
  steps: [{ ok: ['roll', 'ตะแคง + O2'], no: [['spoon', 'งัดปาก', 'ทุกที่เลยนะคะ ช้อนเนี่ย'], ['hold', 'จับกดไว้', 'ระวังท้องค่ะ!'], ['or', 'ผ่าเลย', 'หยุดชักก่อนค่ะ แม่ก่อน']], act: ['roll', {}] }, { ask: 'ยากันชักตัวไหน', ok: ['mg', 'MgSO4'], no: [['phe', 'Phenytoin', 'ครรภ์เป็นพิษใช้ magnesium ค่ะ'], ['wait', 'หยุดแล้วไม่ต้องให้', 'เดี๋ยวชักซ้ำค่ะ']], act: ['push', { c: '#a9b8ff', long: 2.6, hint: 'loading 4-6 g ช้าๆ', fast: 'เร็วไป ให้ใน 20 นาทีค่ะ' }] }],
  bye: 'ลูกดิ้นแล้วค่ะ!', tip: 'เช็ก patellar reflex ทุกครั้งก่อนให้โดสต่อ', ref: 'ACOG, CPG ไทย', more: 'case_34' });
add('torsion', 2, 4, 'm', 'lovely', 'nam', 'อาร์ม', 20, look('1 spiky black', 'jersey #4cc86a num #fff', 'shorts #ffffff', '#2b2b40'), {
  tag: 'อัณฑะบิดขั้ว', st: { tint: 'pale', q: .5, sweat: 1, face: { eyes: 'pain', mouth: 'grit', brow: 'worry' }, pose: { aL: [.3, -.7], aR: [.3, -.7], lL: [-.08, .12], lR: [-.08, .12] } }, say: 'ปวดไข่ข้างเดียวทันที 2 ชั่วโมงแล้ว',
  steps: [{ ok: ['phone', 'ตาม Uro เดี๋ยวนี้'], no: [['para', 'พาราฯ กลับบ้าน', 'มีเวลาแค่ 6 ชั่วโมงนะคะ!'], ['abx', 'ยาฆ่าเชื้อ', 'ไม่มีไข้ เป็นทันที ไม่ใช่ติดเชื้อค่ะ'], ['ice', 'ประคบเย็น', 'ขั้วมันบิดอยู่ค่ะ น้ำแข็งแก้ไม่ได้']], act: ['wake', { who: ' Uro', n: 11, yes: '"6 ชั่วโมงใช่ไหม ออกรถแล้ว!"' }] }],
  bye: 'ขอบคุณครับ... ทั้งสองข้าง', tip: 'ปวดไข่เฉียบพลัน มีเวลา 6 ชั่วโมง อย่าอายหมอ', ref: 'EAU 2026' });
add('vip', 5, 4, 'm', 'lovely', 'mali', 'คุณชายพีท', 29, look('0 part brown', 'coat #f7f0ff c #d9b8f0', 'pants #f7f0ff', '#ffcf4a', { shades: 1 }), {
  tag: 'VIP เล็บฉีก', st: { lie: 'stand', face: { eyes: 'open', mouth: 'frown', brow: 'worry' }, pose: { aR: [1.6, .8] } }, say: 'เล็บฉีก ขอ MRI ทั้งตัว ห้องสวีทวิวแม่น้ำ',
  steps: [{ ok: ['plaster', 'แปะพลาสเตอร์'], no: [['ct', 'จัด MRI ให้', '38,000 บาท กับเล็บหนึ่งเล็บนะคะ'], ['or', 'เข้า OR', '...เล็บค่ะ'], ['bill', 'admit ห้องสวีท', 'เตียงเหลือเตียงเดียวค่ะ']], act: ['jab', { tool: 'plaster', at: 'handR', dx: 0, sec: .7, hint: 'แปะที่นิ้ว', miss: 'นิ้วค่ะ นิ้ว' }] }],
  bye: 'หมอมือเบาจัง ขอเบอร์ได้ไหม', tip: 'ไม่ตรวจเกินจำเป็น ก็เป็นการรักษาที่ดี', ref: 'Choosing Wisely', more: 'case_27', wave: 0 });

/* ================= บท 5: กลับบ้าน ================= */
add('tampon', 1, 5, 'm', 'resus', 'pim', 'ครูแก้ว', 49, look('1 bun black F', 'gown #bfe0f2', 'pants #4b4a63', 'bare', { glasses: 1 }), {
  tag: 'cardiac tamponade', vit: { hr: 136, spo2: 93, bp: '72/58' }, st: { tint: 'grey', q: .6, sweat: 1, rr: 32, face: PANT }, say: 'BP ตก JVP โป่ง เสียงหัวใจเบา ปอดใส',
  steps: [{ ok: ['probe', 'Echo เดี๋ยวนี้'], no: [['lasix', 'Lasix', 'หัวใจต้องการน้ำค่ะ ไม่ใช่ขับออก'], ['xray', 'CXR', 'ช้าไปค่ะ เอาหัวตรวจมาเลย'], ['tube', 'ใส่ท่อ', 'ลมในปอดกดหัวใจหนักกว่าเดิมค่ะ']], act: ['scan', { at: 'chest', dx: 4, dy: 4, hint: 'หาน้ำรอบหัวใจ', label: 'effusion' }] }, { ask: 'น้ำล้อมหัวใจ', ok: ['needle14', 'เจาะน้ำ รอบหัวใจ'], no: [['wait', 'นัดเจาะพรุ่งนี้', 'BP 72 รอถึงเช้าไม่ได้ค่ะ'], ['ntg', 'NTG', 'preload หายเกลี้ยงเลยค่ะ!']], act: ['needle', { spot: [0, 11], hint: 'ใต้ลิ้นปี่ ชี้ไปไหล่ซ้าย', miss: 'ใต้ลิ้นปี่ค่ะ', yes: 'ดูดออก 60 mL BP ขึ้นแล้ว!', cols: ['#ffb0a0', '#e8344e'] }] }],
  bye: 'พรุ่งนี้ครูยังมีสอนนะคะ', tip: 'Beck: BP ตก JVP โป่ง เสียงหัวใจเบา', ref: 'ESC 2025' });
add('vt', 1, 5, 'm', 'resus', 'pim', 'โค้ชเอก', 52, look('3 buzz grey', 'jersey #4a5b9a', 'pants #2b2b40', '#ffcf4a', { buff: 1, beard: 1 }), {
  tag: 'VT มี pulse', vit: { hr: 188, spo2: 91, bp: '76/40', ecg: 'vt' }, st: { tint: 'grey', q: .6, sweat: 1, face: SICK }, say: 'เริ่มซึม wide QRS 188 ยังคลำ pulse ได้',
  steps: [{ ok: ['sync', 'ช็อกแบบ sync'], no: [['defib', 'Defib ไม่ sync', 'มี pulse อยู่ ต้องกด sync ค่ะ'], ['amio', 'Amio ช้าๆ', 'unstable แล้ว ไฟฟ้ามาก่อนค่ะ'], ['legs', 'Valsalva', 'นี่ VT ค่ะ BP 76 ด้วย']], act: ['shock', { j: 100, sync: 1, after: 'nsr', hr: 92 }] }],
  bye: 'ใครเป่านกหวีด', tip: 'มี pulse แต่ unstable ต้อง sync', ref: 'AHA 2025', hrEnd: 92 });
add('dka', 1, 5, 'm', 'resus', 'pim', 'น้องมิ้นท์', 19, look('1 twin black F', 'tee #ff9dbb heart #fff', 'shorts #4b5a8f', '#ffffff'), {
  tag: 'DKA', vit: { hr: 124, spo2: 98, bp: '96/58' }, st: { rr: 36, deep: 1.6, tint: 'pale', q: .6, face: SICK }, say: 'DTX 486 pH 7.08 หายใจหอบลึก K 2.9',
  steps: [{ ok: ['kcl', 'KCl ก่อน'], no: [['ins', 'เริ่ม insulin', 'K จะตกอีก หัวใจหยุดได้เลยค่ะ!'], ['bic', 'NaHCO3', 'pH 7.08 ยังไม่ต้องค่ะ'], ['d50', '50% glucose', 'DTX 486 นะคะ!']], act: ['pump', { tool: 'kcl', c: '#ffd9a8', n: 11, bp: [96, 58, 108, 66], hr: [124, 104], label: 'NSS + KCl จน K ถึง 3.5' }] }, { ask: 'K 3.8 แล้ว', ok: ['ins', 'Insulin drip'], no: [['wait', 'พอแล้ว', 'ketone ยังเต็มตัวค่ะ'], ['asa', 'กลับบ้าน', 'น้องยังหอบอยู่เลยค่ะ']], act: ['give', { tool: 'ins', hint: '0.1 unit/kg/hr', c: '#ffd24a' }] }],
  bye: 'ชานมหวาน 0% ได้ไหมคะ', tip: 'K ต่ำกว่า 3.5 อย่าเพิ่งเริ่ม insulin', ref: 'ADA/EASD 2024', more: 'case_09' });
add('sepsis', 1, 5, 'm', 'resus', 'pim', 'ยายจันทร์', 78, look('2 bun white F', 'floral #d9b8f0 flower #fff', 'sarong #7a4a8a', 'bare', { age: 'old' }), {
  tag: 'septic shock', vit: { hr: 126, spo2: 92, bp: '78/42' }, st: { tint: 'red', q: .5, sweat: 1, rr: 30, face: { eyes: 'half', mouth: 'wavy' } }, say: 'ไข้หนาวสั่น ซึมลง BP 78/42 lactate 4.6',
  steps: [{ ok: ['abx', 'H/C + ATB ใน 1 ชม.'], no: [['wait', 'รอผลเพาะเชื้อ', 'อีก 3 วันค่ะ ยายรอไม่ได้'], ['para', 'พารา เช็ดตัว', 'ไข้ลง แต่ BP ไม่ขึ้นค่ะ'], ['dex', 'Steroid', 'ยังไม่ใช่ตัวแรกค่ะ']], act: ['give', { tool: 'abx', c: '#ff7fa8', hint: 'เพาะเชื้อก่อน แล้วแตะให้ยา' }] }, { ask: 'BP ยังต่ำ', ok: ['iv', 'Balanced 30 mL/kg'], no: [['ntg', 'NTG', 'BP 78 นะคะ!!'], ['lasix', 'Lasix', 'จะขับอะไรออกอีกคะ']], act: ['pump', { bp: [78, 42, 98, 60], hr: [126, 102], n: 12, label: 'ไม่ขึ้นก็ norepinephrine' }] }],
  bye: 'ยายฝันว่าได้กินข้าวต้ม', tip: 'เพาะเชื้อ ให้ยา ใน 1 ชั่วโมงแรก', ref: 'SSC 2026', hrEnd: 98, bpEnd: '102/60' });
add('mci', 1, 5, 'm', 'street', 'pim', 'รถบัสทั้งคัน', '', look('1 messy black', 'tee #7fb7e8', 'jeans #3d5690', '#ffffff'), {
  back: 'bus', tag: 'อุบัติภัยหมู่', boss: 1, st: { lie: 'stand', face: { eyes: 'wide', mouth: 'o' }, soot: 1 }, say: 'รถบัสชนรถบรรทุก เจ็บ 8 คนพร้อมกัน!',
  steps: [{ ok: ['book', 'แยกสีก่อน'], no: [['cpr', 'ช่วยคนแรกที่เจอ', 'อีก 7 คนล่ะคะ แยกสีก่อนค่ะ'], ['pull', 'พาเข้าทุกคน', 'เตียงมี 2 เตียงค่ะ!']], do: 'เดินได้คือเขียว ที่เหลือดู RPM', act: ['sort', { sec: 34, list: 'MCI' }], cap: 60 }],
  bye: 'ครบทุกคนแล้ว ขอบคุณครับ', tip: 'RPM ผ่านหมด แต่เดินไม่ได้ คือเหลือง', ref: 'START triage', more: 'case_50' });
add('bob', 1, 6, 'm', 'resus', 'ann', 'พี่บ๊อบ', 38, look('1 messy brown', 'coat #f7f9ff c #4a8fd6', 'pants #2b2b40', '#4a4a60'), {
  tag: 'พี่บ๊อบล้ม', boss: 1, song: 'boss', vit: { hr: 0, spo2: 0, bp: '0/0', ecg: 'vf' }, st: { tint: 'blue', q: .8, rr: 0, face: OUT }, say: 'พี่บ๊อบล้ม! VF ค่ะ! อยู่หน้าเครื่องกาแฟ',
  steps: [{ ok: ['cpr', 'กดหน้าอก'], no: [['talk', 'พี่! อย่าล้อเล่น', 'พี่เขาไม่ได้ล้อเล่นค่ะ'], ['wait', 'ตามอาจารย์', 'อาจารย์ก็คือน้องไงคะ']], act: ['cpr', { n: 13 }] }, { ask: 'ต่อเลย', ok: ['pads', 'ช็อก'], no: [['adr', 'Adrenaline ก่อน', 'VF ช็อกก่อนค่ะ'], ['labs', 'ส่งเลือด', 'ทีหลังค่ะ!']], act: ['shock', { j: 200 }] }, { ask: 'ช็อกแล้ว', ok: ['cpr', 'กดต่อ'], no: [['finger', 'คลำ pulse', 'กดต่อก่อนค่ะ!'], ['wait', 'ดูแป๊บนึง', 'อย่าหยุดมือค่ะ!!']], act: ['cpr', { n: 11 }] }, { ask: 'ยังเป็น VF', say: 'ช็อกรอบสองแล้วยัง VF ค่ะ', ok: ['adr', 'Adrenaline 1 mg'], no: [['atr', 'Atropine', 'VF ไม่ใช่ bradycardia ค่ะ'], ['nalox', 'Naloxone', 'พี่เขาติดแค่กาแฟค่ะ']], act: ['draw', { to: 1, want: '1 mg', max: 2, label: '1 mg IV ทุก 3-5 นาที', note: 'ampoule 1 mg / 1 mL', big: 5 }] }, { ask: 'อีกครั้ง', ok: ['defib', 'ช็อกอีกครั้ง'], no: [['wait', 'พอเถอะ', 'ยังค่ะ!! ยังไม่พอ!!'], ['ct', 'CT สมอง', 'หัวใจก่อนค่ะ!!']], act: ['shock', { j: 200, after: 'nsr', hr: 88 }] }],
  bye: 'พี่ฝันว่า... ได้นอนครบแปดชั่วโมง', tip: 'กลับมาแล้วค่ะ... กลับมาแล้ว', ref: 'AHA 2025', wave: 0 });

/* eight people from one bus: k = the right colour (START) */
CR.MCI = [
  { k: 'g', see: ['เดินมาเอง', 'แขนถลอก', 'ขอถ่ายรูปหน่อย'], why: 'เดินได้ = เขียวไว้ก่อน', look: look('0 part blond', 'floral #ff9a3d flower #fff', 'shorts #f2d9a0', 'flip'), face: { eyes: 'open', mouth: 'smile' } },
  { k: 'r', see: ['RR 38', 'หอบเหนื่อย', 'พูดไม่จบประโยค'], why: 'RR เกิน 30 = แดง', look: look('2 short black', 'polo #4a8fd6', 'pants #4b4a63', '#2b2b40'), face: { eyes: 'wide', mouth: 'gasp', brow: 'worry' }, tint: 'blue', soot: 1 },
  { k: 'y', see: ['RR 22 pulse แรง', 'ทำตามสั่งได้', 'ขาหัก เดินไม่ได้'], why: 'RPM ผ่านหมด แต่เดินไม่ได้ = เหลือง', look: look('1 pony brown F', 'tee #ff9dbb', 'jeans #3d5690', '#ffffff'), face: { eyes: 'pain', mouth: 'grit', brow: 'worry' } },
  { k: 'r', see: ['RR 26', 'คลำ radial pulse ไม่ได้', 'ตัวเย็น'], why: 'ไม่มี radial pulse = แดง', look: look('3 messy black', 'tee #8fc9a0', 'pants #2b2b40', 'flip'), face: { eyes: 'half', mouth: 'wavy' }, tint: 'pale' },
  { k: 'g', see: ['เดินได้ ร้องไห้', 'หาตุ๊กตาไม่เจอ', 'ไม่มีแผล'], why: 'น้องเดินได้ = เขียว', look: look('1 twin black F', 'dress #ffcf4a', 'skirt #ffcf4a', '#ff7fa8', { age: 'kid' }), face: { eyes: 'pain', mouth: 'baby' } },
  { k: 'r', see: ['RR 20 pulse แรง', 'เรียกแล้วไม่ทำตามสั่ง', 'หัวกระแทก'], why: 'ไม่ทำตามสั่ง = แดง', look: look('1 buzz black', 'jacket #e8344e', 'jeans #3d5690', '#ffffff', { hat: 'bandage' }), face: { eyes: 'dizzy', mouth: 'sleep' }, soot: 1 },
  { k: 'y', see: ['RR 24 pulse แรง', 'รู้เรื่องดี', 'ปวดหลัง ลุกไม่ไหว'], why: 'RPM ผ่าน แต่ลุกไม่ไหว = เหลือง', look: look('2 perm grey F', 'floral #a06bd6 flower #fff', 'pants #4b4a63', 'flip', { age: 'old', fat: .6 }), face: { eyes: 'pain', mouth: 'frown', brow: 'sad' } },
  { k: 'g', see: ['คนขับรถ', 'เดินได้ มือสั่น', 'เป็นห่วงผู้โดยสาร'], why: 'เดินได้ = เขียว แต่อย่าลืมกลับมาดู', look: look('3 recede grey', 'polo #ffffff', 'pants #2b2b40 #6b4129', '#2b2b40', { mus: 1, age: 'old' }), face: { eyes: 'half', mouth: 'frown', brow: 'worry' } },
];
CR.ORDER = Object.keys(C);
/* What a patient comes in with, and what it turns out to be, for those whose tag gives it away. The banner and the cards for friends show the first,
   the second comes once they are saved */
Object.entries({
  anaph: ['ผื่นขึ้น หายใจไม่ออก', 'Anaphylaxis'], hypo: ['ซึม', 'Hypoglycemia'], status: ['ชักไม่หยุด', 'Status epilepticus'], svt: ['ใจสั่น', 'SVT'], ade: ['ใจสั่นไม่หาย', 'SVT'], stemi: ['เจ็บหน้าอก', 'Inferior STEMI'], asthma: ['หอบ', 'Severe asthma'], tpx: ['รถล้ม หายใจไม่ออก', 'Tension pneumothorax'],
  brady: ['หน้ามืด', 'Complete heart block'], hyperk: ['ขาดฟอกไต', 'Hyperkalemia'], dengue: ['ไข้ 5 วัน', 'Dengue shock'], retent: ['ฉี่ไม่ออก', 'Urinary retention'], op: ['ล้มกลางไร่', 'Organophosphate'], viper: ['งูกัด', 'พิษงูแมวเซา'], newborn: ['เด็กไม่ร้อง', 'Birth asphyxia'], pph: ['เลือดไม่หยุด', 'Postpartum hemorrhage'],
  pelvis: ['รถล้ม ซีดมาก', 'Pelvic fracture'], meth: ['ตาพร่า', 'Methanol poisoning'], co: ['ปลุกไม่ตื่น', 'CO poisoning'], ectopic: ['ปวดท้องน้อย', 'Ruptured ectopic'], filler: ['ผิวซีด ปวดมาก', 'Vascular occlusion'], opioid: ['ปลุกไม่ตื่น', 'Opioid overdose'], eclamp: ['ชักในลิฟต์', 'Eclampsia'], torsion: ['ปวดไข่', 'Testicular torsion'],
  tampon: ['BP ตก', 'Cardiac tamponade'], vt: ['ใจเต้นเร็ว ซึม', 'VT มี pulse'], dka: ['หายใจหอบลึก', 'DKA'], sepsis: ['ไข้ ซึมลง', 'Septic shock'],
}).forEach(([id, [cc, dx]]) => { CR.CASE[id].cc = cc; CR.CASE[id].dx = dx; });
})();
