/* ลายมือหมอ, reading: the orders a doctor scribbles and the patient cat who carries them to the pharmacy window.

   name | the rest of the order | what the patient says | how you could have known | three wrong choices

   Rules for a new line
   - Wrong choices start with the same letter (V for W, they look alike in this hand).
   - What the patient says is the hint. It costs points, so it has to settle the matter: one choice left, no doubt.
   - Doses are ordinary adult starting doses in Thai practice, written the way a Thai order sheet has them: strength in brackets,
     (20) 1x1 ac. ac before food, pc after food, hs at bedtime, prn when needed, 1x3 one tablet three times a day.
   - The joke is never about being ill. Keep the hint under 45 characters, the reason under 45. */
(() => {
WM.ORDERS = `
Losec|(20) 1x1 ac|แสบกลางอก ทุกครั้งที่กินหมูกระทะ|ac คือก่อนอาหาร ยาลดกรดชอบท้องว่าง|Lasix,Lorazepam,Loratadine
Lasix|(40) 1x1 pc|ขาบวม กดแล้วบุ๋ม นอนราบไม่ได้|น้ำเกินก็ต้องขับออก|Losec,Loratadine,Lorazepam
Loratadine|(10) 1x1 pc|แพ้ขนแมว ซึ่งก็คือขนตัวเอง|10 mg แก้แพ้แบบไม่ค่อยง่วง|Lorazepam,Losec,Lasix
Lorazepam|(0.5) 1xhs|พรุ่งนี้ผ่าตัด คืนนี้ตาค้างเลย|0.5 mg ก่อนนอน ช่วยคลายกังวล|Loratadine,Losec,Lasix
Metformin|(500) 1x2 pc|เจาะน้ำตาลปลายนิ้วได้ 240|เบาหวาน กินหลังอาหารจะได้ไม่มวนท้อง|Metronidazole,Methimazole,Metoprolol
Metronidazole|(400) 2x3 pc|ถ่ายเป็นมูกเลือด แล็บเจอตัวอะมีบา|อะมีบาต้องตัวนี้ และห้ามกินกับเหล้า|Metformin,Methimazole,Metoprolol
Methimazole|(5) 3x1 pc|กินเก่งแต่ผอมลง คอโต ใจสั่น|ไทรอยด์เป็นพิษ นี่คือยาต้านไทรอยด์|Metformin,Metronidazole,Metoprolol
Amlodipine|(5) 1x1 pc|ความดัน 160 มาสามนัดแล้ว|5 mg วันละครั้ง ยาความดันตัวยอดฮิต|Amoxicillin,Amitriptyline,Allopurinol
Amitriptyline|(10) 1xhs|ปวดหัวไมเกรนเดือนละสิบวัน|ขนาดน้อย ๆ ก่อนนอน ใช้กันไมเกรน|Amlodipine,Amoxicillin,Allopurinol
Amoxicillin|(500) 1x3 pc|เจ็บคอ มีหนองที่ทอนซิล ไม่ไอเลย|สงสัยสเตรปโตคอคคัส กินให้ครบ|Amlodipine,Amitriptyline,Allopurinol
Augmentin|(1 g) 1x2 pc|ไปกัดคนมา เขาฝากมาเอายาให้หน่อย|แผลแมวกัดติดเชื้อง่าย ตัวนี้คุมได้|Aspirin,Allopurinol,Atenolol
Allopurinol|(100) 1x1 pc|เกาต์หายปวดแล้ว แต่ยูริกยังสูง|ลดยูริกระยะยาว ตรวจ HLA-B*5801 ก่อน|Amlodipine,Atenolol,Amitriptyline
Aspirin|(81) 1x1 pc|เคยเป็นสโตรก หมอให้กินทุกวัน|81 mg คือกันเกล็ดเลือด ไม่ใช่แก้ปวด|Atenolol,Allopurinol,Amlodipine
Colchicine|(0.6) 1x2 pc|นิ้วโป้งเท้าบวมแดง หลังคืนกินเบียร์|เกาต์กำเริบ เลข 0.6 คือลายเซ็นยานี้|Cetirizine,Cephalexin,Clonazepam
Cetirizine|(10) 1xhs|จามเก้าครั้งติดกัน ทุกเช้า|แก้แพ้ กินก่อนนอนเพราะอาจง่วง|Colchicine,Cephalexin,Clonazepam
Clonazepam|(0.5) 1xhs|ละเมอเตะคนข้าง ๆ ทุกคืน|ฝันแล้วขยับตาม 0.5 mg ก่อนนอนช่วยได้|Colchicine,Cetirizine,Cephalexin
Carvedilol|(6.25) 1x2 pc|หัวใจบีบได้แค่ 30% เหนื่อยง่าย|หัวใจล้มเหลว ยานี้ต้องค่อย ๆ เพิ่มขนาด|Carbamazepine,Cetirizine,Cephalexin
Carbamazepine|(200) 1x2 pc|แปรงฟันทีไร เหมือนไฟช็อตหน้า|ปวดเส้นประสาทหน้า ตรวจ HLA-B*1502 ก่อน|Carvedilol,Colchicine,Cephalexin
Celebrex|(200) 1x1 pc|ปวดเข่า แต่กระเพาะไม่ค่อยดี|แก้ปวดอักเสบที่กัดกระเพาะน้อยกว่า|Cerebyx,Cetirizine,Cephalexin
Digoxin|(0.25) 1x1 pc|หัวใจเต้นมั่ว นับจังหวะไม่ถูกเลย|AF ตัวที่ใช้ 0.25 mg มีตัวนี้แหละ|Diazepam,Domperidone,Doxycycline
Domperidone|(10) 1x3 ac|คลื่นไส้ กินสองคำก็อิ่มแล้ว|ก่อนอาหารสามมื้อ ให้กระเพาะขยับก่อน|Doxycycline,Donepezil,Digoxin
Doxycycline|(100) 1x2 pc|เดินป่ามา มีไข้ เจอแผลไหม้ดำ ๆ|ไข้รากสาดใหญ่จากตัวไรอ่อน|Domperidone,Donepezil,Digoxin
Diazepam|10 mg IV stat|เพื่อนชักมาหกนาทีแล้ว ยังไม่หยุด|เกิน 5 นาที ต้องหยุดชักด้วยยา|Digoxin,Dopamine,Dobutamine
Enalapril|(5) 1x1 pc|ความดันสูง เบาหวานด้วย ไตเริ่มรั่ว|กลุ่ม ACE inhibitor ช่วยถนอมไต|Erythromycin,Ethambutol,Eltroxin
Eltroxin|(50 mcg) 1x1 ac|ง่วง หนาว อ้วนขึ้นทั้งที่กินน้อย|ไทรอยด์ต่ำ หน่วยเป็น mcg กินท้องว่าง|Enalapril,Erythromycin,Ethambutol
Fluoxetine|(20) 1x1 pc|เศร้ามาหลายสัปดาห์ หมอชวนเริ่มยา|ต้านเศร้า รอ 2-4 สัปดาห์ถึงเริ่มเห็นผล|Furosemide,Fluconazole,Ferrous
Ferrous|(200) 1x3 pc|ซีด เหนื่อยง่าย ประจำเดือนมาเยอะ|ธาตุเหล็ก อึดำไม่ต้องตกใจ|Fluoxetine,Furosemide,Fluconazole
Gabapentin|(300) 1xhs|เท้าแสบร้อน เหมือนเหยียบถ่าน|ปวดเส้นประสาทจากเบาหวาน|Glipizide,Gemfibrozil,Griseofulvin
Glipizide|(5) 1x1 ac|เบาหวาน ยาตัวเดียวเอาไม่อยู่แล้ว|กินก่อนอาหารครึ่งชั่วโมง|Gabapentin,Gemfibrozil,Griseofulvin
Hydroxyzine|(25) 1xhs|คันทั้งตัว จนไม่ได้นอน|แก้คัน กินแล้วง่วง เลยให้ก่อนนอน|Hydralazine,Haloperidol,Heparin
Hydralazine|(25) 1x3 pc|กินยาความดันสามตัวแล้วยังสูง|วันละสามครั้ง ตัวนี้ขยายหลอดเลือด|Hydroxyzine,Haloperidol,Heparin
Ibuprofen|(400) 1x3 pc|ปวดประจำเดือนจนตัวงอ|แก้ปวดเกร็ง กินหลังอาหารทันที|Insulin,Isoniazid,Itraconazole
Morphine|3 mg IV prn|ขาหัก ปวดสิบเต็มสิบ|3 mg เข้าเส้น แล้วเฝ้าการหายใจ|Metformin,Methimazole,Metoprolol
Naproxen|(250) 1x2 pc|ปวดบ่าไหล่ อ่านหนังสือทั้งคืน|แก้ปวดอักเสบ กินหลังอาหาร|Norfloxacin,Nifedipine,Nortriptyline
Omeprazole|(20) 1x1 ac|จุกลิ้นปี่ตอนหิว กินแล้วดีขึ้น|ลดกรด กินก่อนอาหารครึ่งชั่วโมง|Oseltamivir,Ofloxacin,Ondansetron
Oseltamivir|(75) 1x2 pc|ไข้สูงเมื่อวาน ตรวจไข้หวัดใหญ่ขึ้นสองขีด|ต้านไวรัส เริ่มใน 48 ชั่วโมงได้ผลดีสุด|Omeprazole,Ofloxacin,Ondansetron
Oxytocin|10 unit IM stat|เพิ่งคลอดลูกสี่ตัว เมื่อกี้เลย|ฉีดหลังคลอดทันที กันตกเลือด|Omeprazole,Ondansetron,Oseltamivir
Paracetamol|(500) 1 tab prn|ตัวร้อน ปวดหัว เพิ่งเป็นวันแรก|prn คือกินเมื่อมีอาการ|Prednisolone,Propranolol,Praziquantel
Prednisolone|(5) 2x3 pc|หอบกำเริบ พ่นยาแล้วค่อยยังชั่ว|สเตียรอยด์ระยะสั้น กินให้ครบ|Propranolol,Paracetamol,Praziquantel
Praziquantel|(600) 4 tab hs|ชอบก้อยปลาดิบ แล็บเจอไข่พยาธิ|พยาธิใบไม้ตับ กินครั้งเดียวก่อนนอน|Prednisolone,Paracetamol,Propranolol
Plavix|(75) 1x1 pc|เพิ่งใส่ขดลวดหัวใจ หมอห้ามหยุดยา|ต้านเกล็ดเลือด กันขดลวดตัน|Plasil,Prednisolone,Propranolol
Plasil|(10) 1x3 ac|คลื่นไส้ อาเจียน กินอะไรไม่ลง|ก่อนอาหารสามมื้อ จะได้กินข้าวได้|Plavix,Prednisolone,Propranolol
Salbutamol|2 puff prn|เจอฝุ่น PM ทีไร หายใจดังวี้ด|puff คือสูด ยาตัวนี้เลยต้องเป็นยาพ่น|Simvastatin,Senokot,Sertraline
Senokot|2 tab hs|ไม่ถ่ายมาห้าวันแล้ว|กินก่อนนอน เช้ามาได้เรื่อง|Simvastatin,Salbutamol,Sertraline
Simvastatin|(20) 1xhs|LDL 160 แต่ยังตัดใจจากหมูกรอบไม่ได้|ยาลดไขมันตัวนี้กินก่อนนอน|Senokot,Salbutamol,Sertraline
Tamsulosin|(0.4) 1xhs|ฉี่ไม่พุ่ง คืนนึงตื่นห้ารอบ|ต่อมลูกหมากโต เลข 0.4 คือตัวนี้|Tramadol,Trazodone,Transamin
Tramadol|(50) 1x3 prn|ปวดแผลผ่าตัด พาราเอาไม่อยู่|แก้ปวดที่แรงกว่าพารา กินเมื่อปวด|Trazodone,Tamsulosin,Transamin
Trazodone|(50) 1xhs|นอนไม่หลับมาเป็นเดือนแล้ว|ก่อนนอน ขนาดน้อย ช่วยให้หลับ|Tramadol,Tamsulosin,Transamin
Transamin|(500) 2x3 pc|ประจำเดือนมามาก จนต้องลาเรียน|ช่วยให้เลือดหยุด กินเฉพาะวันที่มามาก|Tramadol,Trazodone,Tamsulosin
Warfarin|(3) 1xhs|ใส่ลิ้นหัวใจเทียมมา ได้ยินเสียงติ๊ก ๆ|กันลิ่มเลือดเกาะลิ้น แล้วนัดเจาะ INR|Verapamil,Valproate,Voltaren
Adrenaline|0.5 mg IM stat|กินกุ้งไป หน้าบวม หายใจไม่ออก|แพ้รุนแรง ฉีดกล้ามต้นขาทันที|Atropine,Adenosine,Amiodarone
Atropine|1 mg IV stat|ชีพจร 36 หน้ามืด ลุกไม่ไหว|หัวใจช้าจนมีอาการ ตัวนี้ช่วยเร่ง|Adrenaline,Adenosine,Amiodarone
Adenosine|6 mg IV push|ใจสั่น ชีพจร 190 เท่ากันทุกจังหวะ|SVT ดันยาเร็ว ๆ แล้วไล่ด้วยน้ำเกลือ|Atropine,Adrenaline,Amiodarone
Ceftriaxone|2 g IV OD|ไข้หนาวสั่น ปวดเอว ฉี่ขุ่น|กรวยไตอักเสบ ตัวนี้ให้วันละครั้งพอ|Ceftazidime,Cefazolin,Cephalexin
Ceftazidime|2 g IV q 8 hr|ทำนา เป็นเบาหวาน ไข้ มีฝีในตับ|สงสัยเมลิออยด์ ให้ทุก 8 ชั่วโมง|Ceftriaxone,Cefazolin,Cephalexin
`.trim().split('\n').map(l => { const [name, sig, say, why, no] = l.split('|'); return { name, sig, say, why, no: no.split(',') }; });

/** once a night an order cannot be read by anyone. The right move is to phone */
WM.BLANKS = [
  { say: 'หมอยื่นให้ แล้วก็เดินไปเลย', reply: 'อ๋อ ใบนั้นลองปากกาเฉย ๆ', sham: 'wmunvrws' },
  { say: 'หมอไม่ได้บอกว่าเป็นอะไร', reply: 'อันนั้นลายเซ็นครับ ยาอยู่อีกใบ', sham: 'nuwrmvnu' },
  { say: 'ไม่รู้เหมือนกัน หมอหาวตลอดเลย', reply: 'ขอโทษค่ะ เผลอหลับ ปากกาไหลไปเอง', sham: 'mnwuvunm' },
  { say: 'เห็นหมอสะดุ้งตอนเขียนค่ะ', reply: 'แมวเดินชนมือค่ะ ไม่ได้สั่งอะไร', sham: 'vnwmuwnr' }];

/** what the doctor says on the phone. {} is the drug */
WM.CALLS = ['{} ไงคะ ก็เขียนชัดอยู่นะ', 'อืม... {} มั้ง ใช่ ๆ', '{} ครับ ขอบคุณที่โทรมาถาม', 'หมอก็อ่านไม่ออก แต่จำได้ว่า {}', '{} ค่ะ เดี๋ยวเขียนให้ใหม่เลย', '{} ครับ เมื่อกี้เขียนตอนเดินอยู่'];

/** names that only show up as wrong choices */
WM.MORE = { Methimazole: 'ยาต้านไทรอยด์', Metoprolol: 'ยาคุมชีพจร', Amitriptyline: 'ยากันไมเกรน', Augmentin: 'ยาฆ่าเชื้อ', Atenolol: 'ยาลดความดัน', Cephalexin: 'ยาฆ่าเชื้อ', Carbamazepine: 'ยาปวดเส้นประสาทหน้า', Donepezil: 'ยาช่วยความจำ', Erythromycin: 'ยาฆ่าเชื้อ', Ethambutol: 'ยาวัณโรค', Eltroxin: 'ฮอร์โมนไทรอยด์', Fluconazole: 'ยาฆ่าเชื้อรา', Ferrous: 'ธาตุเหล็ก', Glipizide: 'ยาเบาหวาน', Gemfibrozil: 'ยาลดไขมัน', Griseofulvin: 'ยาฆ่าเชื้อรา', Haloperidol: 'ยาให้ใจสงบ', Isoniazid: 'ยาวัณโรค', Itraconazole: 'ยาฆ่าเชื้อรา', Naproxen: 'ยาแก้ปวดอักเสบ', Norfloxacin: 'ยาฆ่าเชื้อ', Nifedipine: 'ยาลดความดัน', Nortriptyline: 'ยากันไมเกรน', Oseltamivir: 'ยาต้านไข้หวัดใหญ่', Ofloxacin: 'ยาฆ่าเชื้อ', Ondansetron: 'ยาแก้คลื่นไส้', Propranolol: 'ยาคุมชีพจร', Praziquantel: 'ยาถ่ายพยาธิ', Plavix: 'ยาต้านเกล็ดเลือด', Plasil: 'ยาแก้คลื่นไส้', Sertraline: 'ยาต้านเศร้า', Salbutamol: 'ยาขยายหลอดลม', Transamin: 'ยาห้ามเลือด', Verapamil: 'ยาหัวใจ', Valproate: 'ยากันชัก', Voltaren: 'ยาแก้ปวดอักเสบ', Adenosine: 'ยาหยุดใจเต้นเร็ว', Amiodarone: 'ยาคุมจังหวะหัวใจ', Cefazolin: 'ยาฆ่าเชื้อแบบฉีด' };

/** how it would have ended if the pharmacist cat had not looked twice: right name, wrong pick, both ways round */
const SWAP = `
Loratadine|Lorazepam|จมูกยังคัน แต่หลับถึงเที่ยง|ตายังค้าง แต่จมูกโล่งมาก
Losec|Lorazepam|ยังแสบอก แค่หลับไปแล้ว|ตายังค้าง แต่กระเพาะสบาย
Losec|Loratadine|แสบอกเท่าเดิม แต่ไม่จาม|ยังจาม แต่ท้องสบาย
Lasix|Lorazepam|ขาบวมเท่าเดิม แต่ฝันดี|ตื่นทั้งคืน เพราะลุกไปฉี่
Lasix|Loratadine|ขาบวมเท่าเดิม แต่ไม่จาม|ยังจาม แถมต้องวิ่งไปฉี่
Metformin|Methimazole|น้ำตาลเท่าเดิม ไทรอยด์งงเลย|คอยังโต แต่น้ำตาลสวย
Methimazole|Metronidazole|ใจยังสั่น แถมขมติดลิ้น|อะมีบายังอยู่ แต่ไทรอยด์ง่วงแล้ว
Amlodipine|Amoxicillin|ความดันเท่าเดิม แต่ไม่เจ็บคอ|ยังเจ็บคอ แต่ความดันสวย
Amlodipine|Amitriptyline|ความดันเท่าเดิม แต่หลับสนิท|หัวยังปวด แถมขาบวม
Augmentin|Aspirin|แผลยังบวม แค่ปวดน้อยลงนิดนึง|เกล็ดเลือดงง มาคุมเชื้ออะไร
Colchicine|Cetirizine|นิ้วเท้ายังบวม แต่ไม่จามแล้ว|ไม่จามแล้ว เพราะนั่งอยู่ในห้องน้ำ
Colchicine|Clonazepam|นิ้วเท้ายังบวม แต่นอนนิ่งมาก|ยังเตะอยู่ แต่เตะเบาลงเพราะท้องเสีย
Carvedilol|Carbamazepine|หัวใจยังเหนื่อย แต่หน้าไม่เสียวแล้ว|แปรงฟันยังเสียว แต่ชีพจรนิ่งมาก
Digoxin|Diazepam|ใจยังเต้นมั่ว แต่ไม่เครียดแล้ว|ยังชักอยู่ แต่ชีพจรช้าลง
Domperidone|Donepezil|ยังคลื่นไส้ และจำได้แม่นว่าคลื่นไส้|
Domperidone|Doxycycline|ยังคลื่นไส้ หนักกว่าเดิมด้วย|ไข้ไม่ลง แต่กินข้าวอร่อย
Fluoxetine|Furosemide|ใจเท่าเดิม แค่ลุกไปห้องน้ำบ่อยขึ้น|
Enalapril|Eltroxin|ความดันสูงกว่าเดิมอีก|ยังหนาวอยู่ แต่ความดันดี
Gabapentin|Glipizide|เท้ายังแสบ แถมน้ำตาลตก|น้ำตาลเท่าเดิม แต่เดินสบายเท้า
Omeprazole|Oseltamivir|ยังจุก แต่ไม่เป็นไข้หวัดใหญ่|ไข้ไม่ลง แต่ท้องสบาย
Paracetamol|Praziquantel|ไข้ไม่ลง แต่พยาธิตกใจ|พยาธิยังอยู่ แค่ไม่ปวดหัว
Prednisolone|Propranolol|ตัวนี้ทำให้หอบกว่าเดิมอีก|
Plavix|Plasil|ขดลวดเสี่ยงตัน แต่ไม่คลื่นไส้|ยังคลื่นไส้ แถมเลือดหยุดยาก
Senokot|Simvastatin|ยังไม่ถ่าย แต่ไขมันลด|ไขมันเท่าเดิม แต่ได้วิ่งไปห้องน้ำทุกเช้า
Salbutamol|Senokot|ยังวี้ดอยู่ และกำลังหาห้องน้ำ|ยังไม่ถ่าย แต่หายใจโล่ง
Tramadol|Transamin|ยังปวดแผล แต่เลือดหยุดสวยมาก|เลือดมาเท่าเดิม แค่มึนขึ้น
Tamsulosin|Trazodone|ฉี่ไม่พุ่งเหมือนเดิม แต่หลับยาว|ยังไม่หลับ แต่ฉี่พุ่งมาก
Warfarin|Voltaren|ลิ้นหัวใจยังเสี่ยง แต่ไม่ปวดหลัง|
Atropine|Adenosine|หัวใจช้าอยู่แล้ว จะให้หยุดเลยเหรอ|เร็วอยู่แล้ว จะเร่งอีกเหรอ
Adenosine|Adrenaline|190 ยังไม่พออีกเหรอ|หน้ายังบวม แถมหัวใจหยุดไปวิบนึง
Adenosine|Amiodarone|ขอตัวที่อยู่ 10 วิ เกือบได้ตัวที่อยู่ 2 เดือน|
Adrenaline|Atropine|หน้ายังบวม แถมปากแห้ง|ใจเต้นแรงกว่าที่ขอไว้เยอะเลย
Morphine|Metformin|ขายังปวด แต่น้ำตาลดี|
Oxytocin|Omeprazole|ท้องไม่แสบ แต่เรื่องหลังคลอดยังไม่จบ|
Ibuprofen|Insulin|ตัวนี้อันตรายจริง เบรกตัวโก่งเลย|
`.trim().split('\n').map(l => l.split('|'));
WM.useOf = n => { const d = WM.DRUGS.find(q => q.name === n); return d ? d.use : WM.MORE[n]; };
const base = WM.mixup;
WM.mixup = (a, b) => { for (const [p, q, x, y] of SWAP) { if (p === a && q === b && x) return x; if (p === b && q === a && y) return y; } if (WM.PAIRS.some(([p, q]) => (p === a && q === b) || (p === b && q === a))) return base(a, b); const A = WM.useOf(a), B = WM.useOf(b); return A === B ? `คนละตัว แต่เป็น${A}เหมือนกัน` : `ขอ${A} เกือบได้${B}`; };
})();
