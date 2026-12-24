/* ลายมือหมอ: the drugs. Add a line and both the writer and the cat's reading list pick it up, no retraining needed.

   name   what gets written on the prescription (letters a-z only)
   use    what it is for, short enough to finish the sentence "ขอ... ได้..."
   lv     which round it can appear in, 1 (short) to 5 (cruel). 0 = the cat may read it by mistake, but you never have to write it

   PAIRS are look-alike sound-alike (LASA) names that Thai hospitals really do warn about, with what happens when they swap. */
(() => {
WM.DRUGS = `
Losec|ยาลดกรด|1
Lasix|ยาขับปัสสาวะ|1
Aspirin|ยาต้านเกล็ดเลือด|1
Insulin|อินซูลิน|1
Digoxin|ยาหัวใจ|1
Quinine|ยามาลาเรีย|2
Heparin|ยากันเลือดแข็ง|2
Warfarin|ยากันเลือดแข็ง|2
Morphine|ยาแก้ปวดขั้นสุด|2
Atropine|ยาเร่งหัวใจ|2
Dopamine|ยาดันความดัน|2
Tramadol|ยาแก้ปวด|2
Celebrex|ยาแก้ปวดข้อ|2
Cerebyx|ยากันชัก|2
Diazepam|ยาคลายกังวล|2
Quinidine|ยาหัวใจเต้นผิดจังหวะ|3
Metformin|ยาเบาหวาน|3
Amiloride|ยาขับปัสสาวะ|3
Clonidine|ยาลดความดัน|3
Lorazepam|ยาคลายกังวล|3
Diltiazem|ยาหัวใจ|3
Trazodone|ยาช่วยหลับ|3
Ibuprofen|ยาแก้ปวดลดอักเสบ|3
Enalapril|ยาลดความดัน|3
Amlodipine|ยาลดความดัน|3
Dobutamine|ยาเพิ่มแรงบีบหัวใจ|3
Fluoxetine|ยาต้านเศร้า|3
Duloxetine|ยาต้านเศร้า|3
Lamivudine|ยาต้านไวรัส|3
Clonazepam|ยากันชัก|3
Omeprazole|ยาลดกรด|4
Cetirizine|ยาแก้แพ้|4
Colchicine|ยาเกาต์|4
Hydralazine|ยาลดความดัน|4
Hydroxyzine|ยาแก้คัน|4
Vincristine|ยาเคมีบำบัด|4
Vinblastine|ยาเคมีบำบัด|4
Lamotrigine|ยากันชัก|4
Ceftriaxone|ยาฆ่าเชื้อแบบฉีด|4
Ceftazidime|ยาฆ่าเชื้อแบบฉีด|4
Paracetamol|ยาลดไข้|4
Amoxicillin|ยาฆ่าเชื้อ|4
Simvastatin|ยาลดไขมัน|4
Azithromycin|ยาฆ่าเชื้อ|5
Prednisolone|สเตียรอยด์|5
Metronidazole|ยาฆ่าเชื้อที่ขมติดลิ้น|5
Chlorpromazine|ยาจิตเวช|5
Chlorpheniramine|ยาแก้แพ้|5
Prednisone|สเตียรอยด์|0
Furosemide|ยาขับปัสสาวะ|0
Bisoprolol|ยาคุมชีพจร|0
Carvedilol|ยาหัวใจ|0
Gabapentin|ยาปวดเส้นประสาท|0
Tamsulosin|ยาต่อมลูกหมาก|0
Allopurinol|ยาลดกรดยูริก|0
Loratadine|ยาแก้แพ้|0
Doxycycline|ยาฆ่าเชื้อ|0
Domperidone|ยาแก้คลื่นไส้|0
Adrenaline|ยากู้ชีพ|0
Viagra|ยาฟ้าที่ลุงชอบถามหา|0
Senokot|ยาระบาย|0
Oxytocin|ยาเร่งคลอด|0
`.trim().split('\n').map(l => { const [name, use, lv] = l.split('|'); return { name, use, lv: +lv }; });

WM.PAIRS = [
  ['Losec', 'Lasix', 'คืนนี้ไม่ได้นอน เข้าห้องน้ำแทน', 'ขายังบวม แต่ท้องสบายมาก'],
  ['Dopamine', 'Dobutamine', 'ชื่อคล้าย ฤทธิ์ไม่คล้าย ความดันงงมาก', 'หัวใจงงว่าใครสั่ง'],
  ['Hydralazine', 'Hydroxyzine', 'ความดันยังสูง แต่ไม่คันแล้ว', 'ความดันตกจนลืมคัน'],
  ['Celebrex', 'Cerebyx', 'เข่ายังปวด แต่รับรองไม่ชัก', 'กันชักด้วยยาแก้ปวดเข่า ใจกล้ามาก'],
  ['Metformin', 'Metronidazole', 'น้ำตาลเท่าเดิม แต่ขมติดลิ้น', 'เชื้อยังอยู่ แต่น้ำตาลสวยเลย'],
  ['Amiloride', 'Amlodipine', 'ขาบวมกว่าเดิมอีก', 'ฉี่บ่อยโดยไม่ทราบสาเหตุ'],
  ['Chlorpromazine', 'Chlorpheniramine', 'จมูกโล่ง แต่เรื่องอื่นเหมือนเดิม', 'แค่จาม แต่ได้หลับยาวถึงเที่ยง'],
  ['Tramadol', 'Trazodone', 'ยังปวดอยู่ แต่หลับสบาย', 'ไม่ได้ปวด และก็ยังไม่หลับ'],
  ['Ceftriaxone', 'Ceftazidime', 'ฆ่าเชื้อเหมือนกัน แต่คนละเชื้อ', 'ฆ่าเชื้อเหมือนกัน แต่คนละเชื้อ'],
  ['Quinine', 'Quinidine', 'ต่างกันสองตัวอักษร กับหนึ่งอวัยวะ', 'ต่างกันสองตัวอักษร กับหนึ่งอวัยวะ'],
  ['Vincristine', 'Vinblastine', 'คู่นี้สลับกันไม่ได้เด็ดขาด โทรถามก่อน', 'คู่นี้สลับกันไม่ได้เด็ดขาด โทรถามก่อน'],
  ['Fluoxetine', 'Duloxetine', 'หน้าที่คล้ายกัน แต่คนละกลไก', 'หน้าที่คล้ายกัน แต่คนละกลไก'],
  ['Diazepam', 'Diltiazem', 'กังวลกว่าเดิม แต่ชีพจรช้าลง', 'หัวใจเท่าเดิม แต่ไม่แคร์แล้ว'],
  ['Lamivudine', 'Lamotrigine', 'ไวรัสยังอยู่ แต่ไม่ชัก', 'กันชักด้วยยาต้านไวรัส ก้าวหน้ามาก'],
  ['Clonidine', 'Clonazepam', 'หลับสนิทพร้อมความดัน 190', 'ความดันดีมาก แต่ไม่ใช่เรื่องที่มาหา'],
  ['Prednisolone', 'Prednisone', 'ตับช่วยแปลงให้ รอดไป', 'ตับไม่ต้องแปลงให้ด้วยซ้ำ รอดไป'],
  ['Lorazepam', 'Clonazepam', 'หลับยาวกว่าที่นัดไว้', 'ตื่นไวกว่าที่นัดไว้'],
];
/** what happens when a is written and b is dispensed */
WM.mixup = (a, b) => { for (const [p, q, x, y] of WM.PAIRS) { if (p === a && q === b) return x; if (p === b && q === a) return y; } const A = WM.DRUGS.find(d => d.name === a), B = WM.DRUGS.find(d => d.name === b); return A.use === B.use ? `คนละยา แต่บังเอิญเป็น${A.use}เหมือนกัน` : `ขอ${A.use} ได้${B.use}`; };
})();
