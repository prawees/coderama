/* แมวเฉพาะทาง: what every round says about you. First the quick questions between microgames. Three answers each, none of them wrong.
   One answer per line:  what you pick | what the committee mutters | traits it shows | specialties that perk up
   Traits are the ones in data/specialties.js, 1 to 3 points. Keep an answer under about 26 letters: people have six seconds. */
(() => {
const W = s => Object.fromEntries((s || '').trim().split(' ').filter(Boolean).map(q => [q.slice(0, -1), +q.slice(-1)]));
const RAW = `
ตีสาม โทรศัพท์เวรดัง
รับก่อนดังครั้งที่สอง|มือไวกว่าสติ|acute3 pace3|er1 ob2
สั่งแล็บก่อนลืมตา|ตายังปิด แต่สมองเปิดแล้ว|cognitive3 diagnostic1 chronic1|med2
ฝันว่ารับไปแล้ว|ฝันดีนะ|control2 behindScenes2|skin2 radio1

พัดลมที่หอพัง
แกะซ่อมเองทั้งตัว|ซ่อมเสร็จ เหลือน็อตสองตัว|technical3 procedural2|eye1 uro1 nsx1
อ่านคู่มือจนจบเล่ม|คนแรกของโลกที่อ่านจบ|depth3 cognitive2 research1|neuro2 nephro1
ตบหนึ่งที|ติดเลย|action3 pace1|ortho3

ว่างสิบนาที ทำอะไรดี
งีบ|หลับไปตั้งแต่พยางค์แรก|control3|anes3
กินข้าวสองมื้อรวด|มื้อเช้ากับมื้อเที่ยง จบในคำเดียว|pace3 action2 acute1|surg3
ไปคุยกับยายเตียงห้า|ได้มะม่วงมาสองลูก|relationship3 empathy2 holistic2|fammed2

เลือกพลังพิเศษหนึ่งอย่าง
มองทะลุทุกอย่าง|แนะนำให้ดูอาการประกอบ|imaging3 diagnostic2|radio3
หยุดเวลาได้|จะเอาไว้นอนใช่ไหม|control3 crisis2|anes1 cvt3
รู้ว่าใครไม่โอเค|ถึงเขาจะบอกว่าไม่เป็นไร|empathy3 counseling3|psych3

สามเตียงหนักพร้อมกัน
วิ่งไปเตียงที่เงียบที่สุด|ถูก เตียงเงียบน่าห่วงสุด|crisis3 acute3 diagnostic1|er3
แบ่งงานแล้วสั่งทีละคน|เสียงดังฟังชัด|control2 strategy3 teamwork3|prevent1 anes1 cvt1
โทรหาเพื่อนทุกแผนก|เพื่อนเยอะได้เปรียบ|breadth3 relationship2 teamwork1|fammed1 med2

เจอคนไข้เก่าที่ตลาด
ได้ผักกลับบ้านสองถุง|ตู้เย็นเต็มตลอดปี|relationship3 holistic2 breadth1|fammed3
จำหน้าไม่ได้ แต่จำฟิล์มได้|ปอดขวาสวยมาก|imaging3 behindScenes2 diagnostic1|radio2
ขอดูแผลหน่อย|แผลสวยจนแม่ค้าปรบมือ|procedural3 action2|plastic3 surg1

อยากได้ห้องทำงานแบบไหน
ห้องมืด แอร์เย็น|ใครเปิดไฟ|imaging2 behindScenes3|radio2 eye2
ห้องผ่าตัด เปิดเพลงได้|ดมยาขอเปลี่ยนเพลง|procedural3 technical2|ortho1 surg1 nsx1
ห้องที่มีของเล่นเต็มพื้น|เหยียบตัวต่อก็ไม่ร้อง|empathy2 relationship2 prevention2|ped3

อ่านหนังสือสอบแบบไหน
อ่านคืนเดียวจบ|จบหนังสือหรือจบคนอ่าน|pace3 crisis2|er1 ob2
อ่านถึงเชิงอรรถ|เจอคำผิดหน้า 412|depth3 research3|patho2 neuro1
ติวให้เพื่อนทั้งห้อง|เพื่อนผ่านหมด ตัวเองเสียงแหบ|teamwork3 population2 relationship1|prevent2 rehab1

เจอแมวจรหน้าตึก
อุ้มเลย ไม่ถามก่อน|โดนข่วน ไปฉีดวัคซีนด้วยนะ|action3 acute1|ortho1 surg1
นั่งคุยด้วยสิบนาที|แมวเล่าหมดเลย|counseling3 empathy2 relationship1|psych3
พาไปฉีดวัคซีนทั้งซอย|ซอยนี้ปลอดภัยแล้ว|prevention3 population3 strategy1|prevent3

เสียงไหนฟังแล้วสบายใจ
ติ๊ด... ติ๊ด... ติ๊ด...|ขอให้ดังแบบนี้ไปเรื่อย ๆ|control3 crisis2|anes2 cardio2
เสียงเลื่อย|ช่างไม้ก็ชอบเหมือนกัน|procedural3 technical2 action2|ortho3
เสียงพลิกหน้าหนังสือ|หน้าต่อไปสนุกกว่าเดิม|cognitive3 depth2|med1 neuro2

ในกระเป๋าเสื้อกาวน์มีอะไร
สติกเกอร์กับฟองสบู่|หมดก่อนเที่ยงทุกวัน|relationship2 empathy2 prevention1 holistic1|ped3
ไฟฉายสามกระบอก|ติดอยู่หนึ่งกระบอก|diagnostic3 technical1|neuro1 ent3 eye1
ขนมปังเมื่อวาน|ยังนุ่มอยู่ แปลกมาก|pace2 crisis2 breadth1|er2 ob1

ได้ยินคำว่า “แป๊บเดียว”
พกหนังสือไปด้วยหนึ่งเล่ม|อ่านจบไปสองบท|depth2 cognitive2 chronic2|nephro2 med1
ใส่ถุงมือรอแล้ว|ยังไม่มีใครเรียกเลย|action3 procedural2 pace1|uro2 gi1 surg1
ดูนาฬิกาแล้วจดไว้|แป๊บเดียวเท่ากับ 94 นาที|control2 research2 behindScenes1|patho1 prevent1 skin1

โต๊ะทำงานเป็นแบบไหน
เรียงปากกาตามสี|ใครยืมไปแท่งหนึ่ง รู้นะ|control3 technical2|eye3 plastic1
รก แต่รู้ว่าอะไรอยู่ไหน|ห้ามใครเก็บให้เด็ดขาด|breadth3 cognitive1|med2 fammed1
มีโต๊ะด้วยเหรอ|ไม่ได้นั่งมาสองวันแล้ว|action2 acute2 crisis1 pace1|er1 surg2

เพื่อนบ่นว่าปวดท้อง
กดท้องเลย เจ็บไหม|เจ็บเพราะโดนกดนี่แหละ|action2 acute2 procedural2|surg3
ถามย้อนไปถึงมื้อวันศุกร์|เจอแล้ว บุฟเฟต์ชานม|diagnostic3 cognitive2|gi3 med1
ถามว่าพรุ่งนี้สอบอะไร|นั่นไง ว่าแล้ว|counseling2 holistic3 empathy1|psych1 fammed2

ซื้อของขวัญให้ตัวเอง
กล้องตัวใหม่|เอาไว้ส่องอะไรนะ|technical2 diagnostic2 procedural1|gi3 uro1
รองเท้าวิ่ง|ใส่วิ่งไปวอร์ด|holistic2 prevention2 support1|rehab3 cardio1
หมอนใบใหญ่|หลับก่อนแกะห่อ|control2 chronic1|anes2 nsx1

งานแบบไหนชื่นใจที่สุด
เสร็จแล้วเห็นผลวันนั้น|ถ่ายรูปก่อนกับหลังไว้ด้วย|procedural3 action2|plastic2 eye1 ortho1
ดูแลกันไปยาว ๆ|เจอกันอีกทีสามเดือนหน้า|chronic3 relationship3|nephro3 rehab1
ไม่มีใครเห็น แต่ขาดไม่ได้|เหมือนปลั๊กไฟ|behindScenes3 support3|patho3 anes1

ทำงานกลุ่ม ได้หน้าที่อะไร
หัวหน้ากลุ่มแบบไม่ตั้งใจ|แค่ถามว่าใครทำอะไรบ้าง|strategy3 teamwork2 control1|prevent2 cvt1
หาข้อมูลจนเกินที่ต้องใช้|อ้างอิง 84 รายการ|research3 depth2|patho1 neuro1 nephro1
คนปลอบหัวหน้ากลุ่ม|สำคัญกว่าที่คิด|support3 empathy2 counseling2|psych2 rehab2

รถติดไฟแดงมาสิบนาที
นับจังหวะไฟจนรู้รอบ|อีก 14 วิเขียว|diagnostic2 cognitive2|cardio3
ลงเดิน|ถึงก่อนรถ|holistic2 action1 support1|rehab3
ภาวนาว่าอย่าเพิ่งปวดฉี่|ปวดเพราะคำนี้แหละ|control1 acute1 chronic1|uro3 nephro1

สั่งก๋วยเตี๋ยวแบบไหน
ไม่ใส่น้ำปลา ไม่ปรุง|ไตยิ้มกว้างมาก|prevention2 chronic2|nephro3 cardio1
พิเศษ ใส่ทุกอย่าง เอาเร็ว|หมดก่อนเก้าอี้ร้อน|breadth2 pace2 action1|surg1 er1 gi2
แยกน้ำ แยกเส้น แยกผัก|เรียงเป็นชั้นสวยมาก|control2 technical1 depth1|patho2 skin2

ถ่ายรูปหมู่ ยืนตรงไหน
เป็นคนจัดแถว|คนซ้ายขยับเข้ามาครึ่งก้าว|control2 technical1 strategy1|plastic3
หลังสุด เห็นแค่หน้าผาก|หน้าผากสวยมาก|behindScenes3|patho2 radio1
ตรงกลาง กอดทุกคน|ทุกคนยิ้มกว้างขึ้นสองมิล|relationship3 empathy2 teamwork1|ob3 ped1

เพื่อนมีจุดแดงที่แขน
ขอดูขอบใกล้ ๆ ก่อน|ขอบชัด ไม่นูน น่าสนใจมาก|diagnostic2 control1 chronic1|skin3
ไปคว่ำแจกันทั้งบ้าน|เจอลูกน้ำสามตัว|prevention3 population2|prevent3
เอาสติกเกอร์แปะทับ|หายทันที (ไม่จริง)|empathy2 relationship2|ped2

ถ้าต้องยืนนาน ๆ
ยืนได้ ถ้ามีเพลง|เพลย์ลิสต์ยาวเก้าชั่วโมง|technical2 depth2 crisis1|nsx3 cvt3
ขอเก้าอี้มีล้อ|ไหลไปถึงวอร์ดข้าง ๆ|technical1 control1 procedural1|ent3 eye1
เดินไปเดินมาแทน|ครบหมื่นก้าวแล้ว|pace2 breadth1 holistic1|rehab1 ob1 uro1

เจอเพื่อนนั่งร้องไห้หลังตึก
นั่งข้าง ๆ ไม่ต้องพูดอะไร|บางทีแค่นี้ก็พอแล้ว|empathy3 support2 counseling1|psych2 fammed1
พาไปกินข้าวก่อน|เรื่องใหญ่เล็กลงครึ่งหนึ่ง|holistic3 relationship1|gi2 ped1
ถามว่าเริ่มเมื่อไหร่ ตรงไหน|ซักประวัติครบมาก|diagnostic3 cognitive1|cardio2 neuro1
`;
WM.ASK = RAW.trim().split('\n\n').map(b => { const [q, ...o] = b.split('\n'); return { q, o: o.map(l => { const [a, r, t, s] = l.split('|'); return { a, r, t: W(t), s: W(s) }; }) }; });

/* the microgames in js/micro.js: traits you show by doing well, then the specialties that perk up */
WM.PLAYS = {};
`tok|action3 procedural2 technical1|ortho3
yeb|procedural3 technical2 control1|surg3 plastic1
jam|cognitive3 breadth2 depth1|med3 nephro1
rab|pace3 acute2 relationship1|ob3
plob|empathy3 relationship2 holistic2|ped3 psych1 fammed1
chok|crisis3 acute2 control1|er3 cardio1
lab|control3 technical2 crisis1|anes3
ha|imaging3 diagnostic3 behindScenes1|radio3
ta|control2 procedural1 diagnostic1 chronic1|skin3
leng|technical3 control2 depth2|eye3 nsx2
khib|procedural3 technical1 acute1|ent3 gi1 uro1
ya|counseling3 control2 depth1|psych3
pum|crisis2 acute3 teamwork1|cardio3 er1 cvt1
term|chronic3 control1 cognitive1|nephro3 uro1
dern|holistic3 support3 teamwork2|rehab3
nab|diagnostic2 behindScenes3 depth2|patho3
top|prevention3 population2 pace2|prevent3
pe|technical3 procedural2 control1|plastic3`.split('\n').forEach(l => { const [k, t, s] = l.split('|'); WM.PLAYS[k] = { t: W(t), s: W(s) }; });
/** the record a microgame leaves after going v = 0..1 well */
WM.playLog = (k, v) => { const g = Math.max(0, Math.min(1, (v - .3) / .6)), P = WM.PLAYS[k], t = {}, s = {}; for (const q in P.t) t[q] = P.t[q] * g; for (const q in P.s) s[q] = P.s[q] * (g * 1.4 - .4); return { t, s, v }; };
})();
