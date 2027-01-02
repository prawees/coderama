/* For planning a class: where a patient stands in the Medical Council's list of what a new doctor has to know, what a student should be able to do afterwards, and two
   questions to keep the talk going. Only the teacher's page loads this file.

   The list is part 2 of ประกาศแพทยสภา 12/2555 (เกณฑ์ความรู้ความสามารถในการประเมินเพื่อรับใบอนุญาต), read in the copy of Siriraj:
   https://www.si.mahidol.ac.th/th/SIITA/teaching/4.pdf. It counts for students who began before the academic year 2567; those after them have the list of announcement
   4/2567, which has the same chapters (2.2 emergencies, 2.3.1 to 2.3.19), but whose own text was not read here. So the numbers belong to 2555 and the page says so.
   The exam from 1 January 2570 on: 50 of 250 questions come from 2.2, about 70% of them on treatment (ศรว. 2/2569, table of specification for part one).

   of[id] = [numbers, goal, [question, answer], [question, answer]]. Every answer stands in the patient's own file as well (data/dx.js), with the same sources.
   Numbers: '43' is 2.2.43. Everything outside 2.2 is written out, '2.3.6.1'. */
(() => {
const CR = window.CR, one = s => s.trim().split('\n').map(l => l.trim()).filter(Boolean);
const LIST = {
  1: 'Cardiac arrest', 2: 'Pulmonary edema', 3: 'Malignant hypertension', 4: 'Shock', 6: 'Acute coronary syndrome', 7: 'Cardiac tamponade', 9: 'Respiratory failure', 10: 'Respiratory obstruction', 11: 'Acute exacerbation of asthma', 12: 'Pneumothorax',
  14: 'Hyperglycemic crisis', 15: 'Hypoglycemia', 19: 'Acute psychosis, delirium', 20: 'Hyperventilation syndrome', 23: 'Panic attack', 28: 'Acute urinary retention', 29: 'Hyperkalemia', 32: 'Severe pre-eclampsia, eclampsia', 35: 'Coma', 36: 'Syncope', 37: 'Convulsion',
  38: 'Increased intracranial pressure', 39: 'Asphyxia of the newborn', 41: 'Acute abdomen', 42: 'Serious bleeding', 43: 'Acute poisoning', 44: 'Bites & stings', 45: 'Injury, accident',
  '2.3.1.1': 'Dengue hemorrhagic fever', '2.3.1.2': 'Streptococcus suis septicemia', '2.3.4.1': 'Electrolytes, thyrotoxicosis', '2.3.6.1': 'Meningitis, periodic paralysis', '2.3.9.2': 'Cardiac arrhythmias, cerebrovascular diseases', '2.3.15.1': 'Normal delivery', '2.3.18.2': 'Heat stroke, foreign body, near-drowning',
};
const GUIDE = CR.GUIDE = { list: LIST, of: {}, from: 'เกณฑ์แพทยสภา 12/2555', url: 'https://www.si.mahidol.ac.th/th/SIITA/teaching/4.pdf', exam: 'https://cmathai.org/news/detail/972' };
/** the number as it is printed in the announcement */
CR.nlNo = k => /^\d+$/.test(k) ? '2.2.' + k : k;
/* id | numbers | goal | question ? answer | question ? answer */
for (const l of one(`
s_op|43 35 9|บอก cholinergic toxidrome จากการตรวจได้ และปรับ atropine ตามเสียงปอด|pupil เล็กเหมือนกัน แยกจาก opioid ยังไง ? สารคัดหลั่ง น้ำลายฟูม ปอดแฉะ เหงื่อท่วม ส่วน opioid ปากแห้ง ปอดใส|รู้ได้ยังไงว่า atropine พอแล้ว ? ปอดแห้ง ไม่มี wheeze HR เกิน 80 SBP เกิน 80 ไม่ดูจาก pupil
s_fen|43 35 9|บอก opioid toxidrome ได้ ช่วยหายใจก่อน แล้วให้ naloxone ทีละน้อย|SpO2 ขึ้นเป็น 96 หลังได้ O2 ทำไมยังไม่พอ ? RR ยัง 5 CO2 ยังคั่ง ต้องช่วยหายใจ|ทำไมไม่ให้ naloxone 0.4 mg รวดเดียว ? ใช้ opioid ประจำ โดสใหญ่ทำให้ปวดกำเริบและถอนยา เริ่ม 0.04-0.1 mg
s_co|43 35|สงสัย CO จากประวัติคนร่วมห้อง และไม่เชื่อ SpO2 ที่ดูปกติ|SpO2 99% แต่ซึม เชื่อได้ไหม ? ไม่ได้ เครื่องวัดแยก COHb กับ oxyhemoglobin ไม่ออก ต้องส่ง COHb|ใครอีกที่ต้องตรวจ ? ทุกคนที่อยู่ห้องเดียวกัน แฟนก็ปวดหัวเหมือนกัน
s_hypo|15 35|เจาะ DTX ก่อนในคนที่ดูเหมือน stroke และรู้ว่าน้ำตาลตกจาก sulfonylurea ต้อง admit|ได้น้ำตาลแล้วตื่นดี ทำไมยังกลับบ้านไม่ได้ ? Sulfonylurea ออกฤทธิ์นาน ยิ่งไตไม่ดีน้ำตาลยิ่งตกซ้ำได้|ถ้า DTX ปกติ จะทำอะไรต่อ ? คิดเป็น stroke ถามเวลาที่ปกติครั้งสุดท้าย แล้ว CT brain ทันที
s_suis|35 2.3.6.1 2.3.1.2|ให้ ATB กับ dexamethasone ภายใน 1 ชั่วโมงเมื่อสงสัย meningitis ไม่รอ CT หรือ LP|ใครต้อง CT ก่อน LP ? มี focal sign ซึมมาก หรือสงสัยความดันในสมองสูง ให้ ATB ก่อนไป CT|ประวัติไหนชี้ไปที่ Streptococcus suis ? กินหมูดิบหรือชำแหละหมู แล้วหูไม่ได้ยิน
z_miss|37|รักษา status epilepticus ตามเวลาได้: benzodiazepine เต็มขนาด แล้วต่อด้วยยากันชัก|ชักกี่นาทีถึงต้องเริ่มยา ? 5 นาที|ยาตัวที่สองเลือกตัวไหนดี ? Levetiracetam, fosphenytoin และ valproate หยุดชักได้ใกล้เคียงกัน ราวครึ่งหนึ่ง เลือกตามคนไข้และที่มี
z_sdh|37 38 42 45|เห็น focal seizure กับ pupil ไม่เท่ากันแล้วคิดถึงรอยโรคในสมอง และดูแล airway ก่อนส่ง CT|BP 158/86 ต้องลดไหม ? ไม่ลด BP ตกแล้วเลือดไปเลี้ยงสมองไม่พอ อายุเกิน 70 อย่าให้ SBP ต่ำกว่า 110|ก่อนผ่าตัดต้องถามเรื่องยาอะไร ? Warfarin, DOAC และ aspirin ต้องแก้ฤทธิ์ก่อนผ่า
z_sugar|15 37|เจาะ DTX ทุกคนที่ชัก แก้น้ำตาล แล้วหาต่อว่าตกเพราะอะไร|หยุดชักแล้ว ต้องให้ยากันชักต่อไหม ? ไม่ต้อง แก้น้ำตาลกับต้นเหตุก็พอ|กินไม่ได้แต่ต้องฉีด insulin จะสอนคนไข้ยังไง ? กฎวันป่วย เจาะน้ำตาลถี่ขึ้น ปรับขนาดยาตามที่กินได้ กินไม่ได้เลยให้มาโรงพยาบาล
z_preg|32 37|รักษา eclampsia ด้วย MgSO4 และลด BP พร้อมเฝ้าพิษของ MgSO4 ได้|ก่อนให้ MgSO4 โดสต่อไป ต้องตรวจอะไร ? Patellar reflex, RR เกิน 12 และปัสสาวะ เตรียม calcium gluconate ไว้|ทำไมไม่ใช้ diazepam หรือ phenytoin ? การทดลองใหญ่ปี 1995 พบว่า MgSO4 กันชักซ้ำได้ดีกว่าทั้งสองตัว
z_alc|37 19|บอก alcohol withdrawal seizure ได้ และใช้ benzodiazepine เป็นยาหลัก|วันที่ 2-4 ต้องเฝ้าอะไร ? Delirium tremens เกิดได้ราวหนึ่งในสามของคนที่ชักจากถอนเหล้าแล้วไม่ได้รักษา|ทำไมให้ thiamine ก่อนหรือพร้อม glucose ? กัน Wernicke encephalopathy
t_para|43|ถามขนาดพาราที่กินจริงได้ และให้ NAC ในคนที่กินเกินขนาดซ้ำหลายวัน|คนนี้ใช้ Rumack-Matthew nomogram ได้ไหม ? ไม่ได้ ใช้ได้เฉพาะกินครั้งเดียวที่รู้เวลา คนนี้ตัดสินจากระดับยากับ AST/ALT|พาราซ่อนอยู่ในยาอะไรบ้าง ? ยาแก้หวัดสูตรผสม และยาคลายกล้ามเนื้อหลายยี่ห้อ
t_pq|43|ให้ตัวดูดซับเร็วที่สุด และบอกได้ว่าทำไมไม่ให้ O2 ถ้า SpO2 ยังเกิน 90|ทำไม O2 ทำให้แย่ลง ? Paraquat ใช้ O2 สร้างอนุมูลอิสระในปอด ยิ่งให้ ปอดยิ่งพังเร็ว|วันแรกคนไข้ยังดูดี จะบอกครอบครัวยังไง ? บอกตรงๆ ว่าไตกับปอดอาจแย่ลงในหลายวันข้างหน้า ขึ้นกับปริมาณและเวลา
t_h2s|43 35|ดูแลที่เกิดเหตุให้คนช่วยปลอดภัยก่อน แล้วให้ O2 100%|ทำไมคนที่ลงไปช่วยถึงล้มตาม ? แก๊สทำให้จมูกดับ ไม่ได้กลิ่นแล้วนึกว่าปลอดภัย ต้องวัดแก๊สก่อนลง|Lactate 11.4 บอกอะไร ? เซลล์ใช้ O2 ไม่ได้ แม้ SpO2 จะดี
t_meth|43|คิด anion gap กับ osmolar gap ได้ และเริ่ม ethanol ก่อนฟอกเลือด|ลองคิด anion gap กับ osmolar gap ของคนนี้ ? Anion gap 140-102-6 = 32 ส่วน osmolar gap ราว 60|เมาแล้วหลับไปเฉยๆ ในคืนแรก ทำไมวางใจไม่ได้ ? อาการมาหลัง 12-24 ชั่วโมง ยิ่งดื่มเหล้าจริงปนไปยิ่งช้า ต้องตามทุกคนในวง
t_mush|43|ใช้เวลาที่เริ่มอาเจียนแยกเห็ดพิษต่อตับ และไม่ให้กลับบ้านในช่วงที่ดูเหมือนดีขึ้น|กินหกโมงเย็น อาเจียนตีห้า บอกอะไร ? ช้ากว่า 6 ชั่วโมง ให้คิดเป็น amatoxin ไว้ก่อน|ใครอีกที่ต้องมาโรงพยาบาล ? ทุกคนที่กินหม้อเดียวกัน ตาม AST/ALT, INR, Cr อย่างน้อย 3 วัน
d_asth|11 9|ประเมินความรุนแรงของ asthma และให้ยาขยายหลอดลมกับ steroid ในชั่วโมงแรก|หอบ 36 ครั้งแต่ pCO2 42 ดีหรือไม่ดี ? ไม่ดี ควรจะต่ำ ปกติแปลว่าเริ่มล้า|กลับบ้านด้วยยาอะไร ? ICS-formoterol กับแผนรับมือตอนกำเริบ ยาพ่นฉุกเฉินอย่างเดียวเสี่ยงตายมากขึ้น
d_ana|4 44|วินิจฉัย anaphylaxis จากอาการ และให้ adrenaline IM เป็นยาตัวแรก|ถ้าไม่มีผื่น ตัดออกได้ไหม ? ไม่ได้ ราว 1 ใน 10 ไม่มีผื่น|IM สองครั้งแล้ว BP ยังไม่ขึ้น ทำอะไรต่อ ? Adrenaline drip กับน้ำ ถ้ากิน beta-blocker อยู่ให้ glucagon
d_ptx|12 4 9|วินิจฉัย tension pneumothorax จากการตรวจร่างกาย และเจาะระบายก่อนถ่ายฟิล์ม|เจาะตรงไหน ? ผู้ใหญ่: ช่องซี่โครงที่ 4 หรือ 5 หน้าต่อ midaxillary line แล้วใส่ ICD|BP ตกกับ JVP โป่ง มีอะไรได้อีก ? Cardiac tamponade, PE และ RV infarct ใช้เสียงปอดกับ EKG ช่วยแยก
d_dka|14|เรียงลำดับได้: ให้น้ำ ดู K แล้วค่อย insulin|ถ้า K 3.2 จะทำยังไง ? ยังไม่เริ่ม insulin เติม K ให้ถึง 3.5 ก่อน|น้ำตาลต่ำกว่า 250 แล้ว หยุด insulin ได้ไหม ? ไม่ได้ เติม dextrose แล้วให้ต่อจนกรดหาย
d_ape|2 3 9|บอกน้ำท่วมปอดจาก BP สูงได้ และให้ NIV กับ NTG ก่อนยาขับปัสสาวะ|ทำไมขับน้ำอย่างเดียวถึงช้า ? ปัญหาหลักคือแรงต้านสูงจนน้ำย้ายเข้าปอด หลายคนไม่ได้มีน้ำเกินทั้งตัว|ถ้า BP 96/60 แผนเปลี่ยนยังไง ? งด NTG แล้วคิดถึง cardiogenic shock
k_sep|4 9|ให้ ATB น้ำ และ norepinephrine ทันเวลาใน septic shock|มือเท้าอุ่นแดง ทำไมยังเป็นช็อก ? Warm shock หลอดเลือดขยาย ดู BP, lactate และปัสสาวะ|ต้องรอ central line ก่อนเริ่ม norepinephrine ไหม ? ไม่ต้อง เริ่มทางเส้น peripheral ได้เลย
k_deng|4 2.3.1.1|บอก dengue shock จาก pulse pressure แคบ และให้ crystalloid ประเมินใหม่ทุกชั่วโมง|BP 88/74 ทำไมเรียกว่าช็อก ? Pulse pressure แค่ 14 มือเท้าเย็น CRT 4 วินาที|Hct ลดลงแต่ BP ไม่ดีขึ้น คิดถึงอะไร ? เลือดออก ให้เลือด อย่าเพิ่มแต่น้ำ
k_ect|4 41 42|คิดถึง ectopic ในหญิงวัยเจริญพันธุ์ที่ปวดท้องและ BP ตก ใช้ UPT กับ ultrasound แล้วเข้า OR|ให้น้ำเกลือแล้ว BP ขึ้นแป๊บเดียวก็ลง เพราะอะไร ? เลือดยังออกอยู่ ต้องให้เลือดและผ่าตัดหยุดเลือด|ปวดไหล่มาจากไหน ? เลือดในท้องระคายกะบังลม
k_tamp|7 4|วินิจฉัย tamponade จาก JVP โป่ง ปอดใส เสียงหัวใจเบา และเลี่ยงยาที่ลด preload|ใส่ท่อช่วยหายใจคนนี้อันตรายยังไง ? แรงดันบวกทำให้เลือดกลับหัวใจน้อยลง BP ตกหนัก|BP ตก JVP โป่ง ปอดใส ต้องแยกกับอะไร ? RV infarct และ PE ใช้ EKG กับ ultrasound
k_rv|6 4|ทำ V4R ทุกครั้งที่เจอ inferior STEMI และไม่ให้ NTG ถ้าสงสัย RV infarction|แน่นท้อง คลื่นไส้ ทำไมต้องทำ EKG ? คนแก่ ผู้หญิง และเบาหวานมักมาแบบนี้ ทำใน 10 นาที|ให้น้ำได้แค่ไหน ? 250-500 mL แล้วประเมินใหม่ มากไปห้องขวาจะเบียดห้องซ้าย
w_krait|44 9|คิดถึงพิษงูในคนที่ตื่นมาหนังตาตก และใส่ท่อก่อนจะเขียว|ทำไมแผลแทบมองไม่เห็น ? งูสามเหลี่ยมกับงูทับสมิงคลา แผลไม่บวม ไม่ค่อยเจ็บ ต่างจากงูเห่า|ขยับไม่ได้เลย เขายังรู้ตัวไหม ? รู้ตัวตลอด พูดกับเขาและให้ยานอนหลับ
w_bot|43 9|แยก botulism จากอ่อนแรงแบบอื่น และขอ antitoxin โดยไม่รอผล lab|แยกจาก Guillain-Barre ยังไง ? Botulism ไล่จากหน้าลงล่าง ไม่ชา ปากแห้ง pupil ไม่หด|Antitoxin ช่วยอะไร ไม่ช่วยอะไร ? หยุดไม่ให้แย่ลง แต่ไม่คืนแรงที่เสียไปแล้ว
w_ttx|43 9|บอกพิษ tetrodotoxin ได้จากอาหารกับอาการชา และรู้ว่าการรักษาคือช่วยหายใจ|ปรุงสุกแล้วยังมีพิษไหม ? มี พิษทนความร้อน|แยกจาก botulism ยังไง ? ชา มาเร็วใน 1-3 ชั่วโมง และ pupil ยังพอหด
w_tpp|2.3.6.1 2.3.4.1|หาไทรอยด์ในคนที่อ่อนแรงจาก K ต่ำ และเติม KCl แบบระวัง rebound|ทำไมให้ KCl เร็วหรือมากไม่ได้ ? K แค่ย้ายเข้าเซลล์ พอกลับออกมาจะสูงเกิน|อะไรกระตุ้นให้เป็น ? มื้อแป้งหนัก ออกกำลังหนัก และเหล้า
w_hyk|29|อ่าน EKG ของ hyperkalemia ได้ และให้ calcium ก่อนผล lab|Calcium ทำให้ K ลงไหม ? ไม่ลง แค่ป้องกันหัวใจราว 30-60 นาที|อะไรเอา K ออกจากตัวจริงๆ ? ฟอกเลือด ส่วน insulin กับ salbutamol แค่ย้าย K เข้าเซลล์`)) {
  const [id, no, goal, ...Q] = l.split('|'); GUIDE.of[id] = [no.split(' '), goal, ...Q.map(q => q.split(' ? '))];
}
/* the short ones: numbers only. What a student should be able to do there is to take the steps in their order */
for (const l of one(`vf 1|choke 10|seize 37|burn 45|nose 42|drown 45 1 2.3.18.2|zap 45 1|heat 35 2.3.18.2|snake 44|jelly 44|faint 36|bone 2.3.18.2|cut 42 45|stroke 2.3.9.2|knife 45|panic 20 23|finger 45 42|dog 44|infant 10|anaph 4|hypo 15|status 37|svt 2.3.9.2|ade 2.3.9.2
stemi 6|asthma 11|tpx 12 45|brady 36 2.3.9.2|hyperk 29|dengue 4 2.3.1.1|retent 28|op 43|viper 44|birth 2.3.15.1|newborn 39|pph 42|pelvis 45 4|meth 43|co 43|ectopic 41 42|filler|opioid 43|eclamp 32 37|torsion|vip|tampon 7|vt 2.3.9.2|dka 14|sepsis 4|mci 45|bob 1`)) for (const q of l.split('|')) { const [id, ...no] = q.split(' '); GUIDE.of[id] = [no, '']; }
/** what a student should be able to do after patient id. A teacher's own patient may bring its own line (goal) */
CR.goalOf = id => { const g = GUIDE.of[id], c = CR.DX[id] || CR.CASE[id]; return (c && c.goal) || (g && g[1]) || (c && c.steps ? `${c.steps.length > 1 ? 'ทำได้ถูกตามลำดับ' : 'เลือกทำก่อนได้ถูก'}: ${c.steps.map(s => s.ok[1]).join(', ')}` : ''); };
CR.nlOf = id => { const c = CR.DX[id] || {}; return (GUIDE.of[id] || [c.nl || []])[0]; };
/** [[question, answer]] to go on with once the answer is out */
CR.asksOf = id => { const c = CR.DX[id] || {}; return c.asks || (GUIDE.of[id] || []).slice(2); };
})();
