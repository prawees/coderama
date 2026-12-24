/* แมวเฉพาะทาง: what every round says about you. First the quick questions between microgames. Three answers each, none of them wrong.
   One answer per line:  what you pick | what the committee mutters | traits it shows | specialties that perk up | the reason on the result page
   Traits are the ones in data/specialties.js, 1 to 3 points. Keep an answer under about 26 letters: people have six seconds.
   The reason is read later, without the question next to it, so it has to be a whole sentence about what you did. */
(() => {
const W = s => Object.fromEntries((s || '').trim().split(' ').filter(Boolean).map(q => [q.slice(0, -1), +q.slice(-1)]));
const RAW = `
ตีสาม โทรศัพท์เวรดัง
รับก่อนดังครั้งที่สอง|มือตื่นแล้ว สติยังไม่ตื่น|acute3 pace3|er1 ob2|โทรศัพท์เวรดังตอนตีสาม รับทันที
สั่งแล็บก่อนลืมตา|ตายังปิด แต่สมองเปิดแล้ว|cognitive3 diagnostic1 chronic1|med2|สั่งแล็บตอนตีสามได้ ทั้งที่ยังไม่ลืมตา
ฝันว่ารับไปแล้ว|ฝันดีนะ|control2 behindScenes2|skin2 radio1|โทรศัพท์เวรดัง แต่ฝันว่ารับไปแล้ว

พัดลมที่หอพัง
แกะซ่อมเองทั้งตัว|ซ่อมเสร็จ เหลือน็อตสองตัว|technical3 procedural2|eye1 uro1 nsx1|พัดลมพัง ก็แกะซ่อมเองทั้งตัว
อ่านคู่มือจนจบเล่ม|คนแรกของโลกที่อ่านจบ|depth3 cognitive2 research1|neuro2 nephro1|พัดลมพัง ก็นั่งอ่านคู่มือจนจบเล่ม
ตบหนึ่งที|ติดเลย|action3 pace1|ortho3|พัดลมพัง ตบทีเดียวติดเลย

ว่างสิบนาที ทำอะไรดี
งีบ|หลับไปก่อนตอบเสร็จอีก|control3|anes3|ว่างสิบนาทีเมื่อไหร่ งีบเมื่อนั้น
กินข้าวเช้ากับเที่ยงรวบเลย|สิบนาทีสองมื้อ ไวมาก|pace3 action2 acute1|surg3|กินข้าวเช้ากับข้าวเที่ยง จบในสิบนาที
ไปคุยกับยายเตียงห้า|ได้มะม่วงมาสองลูก|relationship3 empathy2 holistic2|fammed2|มีเวลาว่างก็ไปนั่งคุยกับยายเตียงห้า

เลือกพลังพิเศษหนึ่งอย่าง
มองทะลุได้ทุกอย่าง|แบบนี้เครื่องเอกซเรย์ตกงาน|imaging3 diagnostic2|radio3|อยากมีพลังมองทะลุได้ทุกอย่าง
หยุดเวลาได้|จะเอาไว้นอนใช่ไหม|control3 crisis2|anes1 cvt3|อยากมีพลังหยุดเวลา
รู้ว่าใครไม่โอเค|ต่อให้เขาบอกว่าไม่เป็นไร|empathy3 counseling3|psych3|อยากรู้ว่าใครไม่โอเค แม้เขาจะไม่บอก

สามเตียงหนักพร้อมกัน
วิ่งไปเตียงที่เงียบที่สุด|ใช่เลย เตียงเงียบน่าห่วงสุด|crisis3 acute3 diagnostic1|er3|สามเตียงหนัก วิ่งไปเตียงที่เงียบก่อน
แบ่งงานแล้วสั่งทีละคน|เสียงดังฟังชัด|control2 strategy3 teamwork3|prevent1 anes1 cvt1|สามเตียงหนัก แต่แบ่งงานให้ทีมได้ครบ
โทรหาเพื่อนทุกแผนก|เพื่อนเยอะได้เปรียบ|breadth3 relationship2 teamwork1|fammed1 med2|สามเตียงหนัก แต่มีเพื่อนให้โทรหาทุกแผนก

เจอคนไข้เก่าที่ตลาด
ได้ผักกลับบ้านสองถุง|ตู้เย็นเต็มตลอดปี|relationship3 holistic2 breadth1|fammed3|เจอคนไข้เก่าทีไร ได้ผักกลับบ้านทุกที
จำหน้าไม่ได้ แต่จำฟิล์มได้|ปอดขวาสวยมาก ลืมไม่ลง|imaging3 behindScenes2 diagnostic1|radio2|จำหน้าคนไข้ไม่ได้ แต่จำฟิล์มได้
ขอดูแผลหน่อย|แผลสวยจนแม่ค้าปรบมือ|procedural3 action2|plastic3 surg1|เจอคนไข้เก่าที่ตลาด ขอดูแผลก่อนเลย

อยากได้ห้องทำงานแบบไหน
ห้องมืด แอร์เย็น|ใครเปิดไฟ ปิดเดี๋ยวนี้|imaging2 behindScenes3|radio2 eye2|ชอบห้องทำงานมืด ๆ แอร์เย็น ๆ
ห้องผ่าตัด เปิดเพลงได้|หมอดมยาขอเปลี่ยนเพลง|procedural3 technical2|ortho1 surg1 nsx1|ชอบทำงานในห้องที่เปิดเพลงได้
ห้องที่มีของเล่นเต็มพื้น|เหยียบตัวต่อทุกวัน ชินแล้ว|empathy2 relationship2 prevention2|ped3|ชอบห้องทำงานที่มีของเล่นเต็มพื้น

อ่านหนังสือสอบแบบไหน
อ่านคืนเดียวจบ|หนังสือจบ หรือคนอ่านจบก่อน|pace3 crisis2|er1 ob2|อ่านหนังสือสอบทั้งเล่ม จบในคืนเดียว
อ่านถึงเชิงอรรถ|เจอคำผิดที่หน้า 412 ด้วย|depth3 research3|patho2 neuro1 ped1|อ่านหนังสือละเอียดถึงเชิงอรรถ
ติวให้เพื่อนทั้งห้อง|เพื่อนผ่านหมด ตัวเองเสียงแหบ|teamwork3 population2 relationship1|prevent2 rehab1|ก่อนสอบ นั่งติวให้เพื่อนทั้งห้อง

เจอแมวจรหน้าตึก
อุ้มเลย ไม่ถามก่อน|โดนข่วน ไปฉีดวัคซีนด้วยนะ|action3 acute1|ortho1 surg1|เจอแมวจร อุ้มเลยไม่ถามก่อน
นั่งคุยด้วยสิบนาที|แมวเล่าให้ฟังหมดเลย|counseling3 empathy2 relationship1|psych3|นั่งคุยกับแมวจรได้เป็นสิบนาที
พาแมวทั้งซอยไปฉีดวัคซีน|ซอยนี้ปลอดภัยแล้ว|prevention3 population3 strategy1|prevent3|พาแมวทั้งซอยไปฉีดวัคซีน

เสียงไหนฟังแล้วสบายใจ
ติ๊ด... ติ๊ด... ติ๊ด...|ขอให้ดังแบบนี้ไปเรื่อย ๆ|control3 crisis2|anes2 cardio2|ได้ยินเสียงติ๊ด ๆ สม่ำเสมอแล้วสบายใจ
เสียงเลื่อย|ไปเปิดร้านเฟอร์นิเจอร์ได้เลย|procedural3 technical2 action2|ortho3|ได้ยินเสียงเลื่อยแล้วสบายใจ
เสียงพลิกหน้าหนังสือ|อีกหน้าเดียว แล้วจะนอนจริง ๆ|cognitive3 depth2|med1 neuro2|ได้ยินเสียงพลิกหน้าหนังสือแล้วสบายใจ

ในกระเป๋าเสื้อกาวน์มีอะไร
สติกเกอร์กับเครื่องคิดเลข|แปะให้หนึ่งดวง แล้วคิดยาต่อ|relationship2 empathy2 control2|ped3|พกสติกเกอร์กับเครื่องคิดเลขไว้ในเสื้อกาวน์
ไฟฉายสามกระบอก|เปิดติดอยู่กระบอกเดียว|diagnostic3 technical1|neuro1 ent3 eye1|พกไฟฉายสามกระบอก เผื่อไม่ติด
ขนมปังเมื่อวาน|ยังนุ่มอยู่ แปลกมาก|pace2 crisis2 breadth1|er2 ob1|พกขนมปังของเมื่อวานไว้ในเสื้อกาวน์

พี่บอกว่า “เคสนี้แป๊บเดียว”
พกหนังสือไปด้วยหนึ่งเล่ม|อ่านจบไปสองบท|depth2 cognitive2 chronic2|nephro2 med1|พี่บอกว่าแป๊บเดียว แต่พกหนังสือไปอ่านรอ
ใส่ถุงมือรอแล้ว|ยังไม่มีใครเรียกเลย|action3 procedural2 pace1|uro2 gi1 surg1|ใส่ถุงมือรอ ทั้งที่ยังไม่มีใครเรียก
ดูนาฬิกาแล้วจดไว้|สรุปว่าแป๊บเดียวคือ 94 นาที|control2 research2 behindScenes1|patho1 prevent1 skin1|คอยจับเวลาว่า “แป๊บเดียว” นานกี่นาที

โต๊ะทำงานเป็นแบบไหน
เรียงปากกาตามสี|ใครหยิบไปหนึ่งแท่ง รู้นะ|control3 technical2|eye3 plastic1|เรียงปากกาบนโต๊ะตามสี
รก แต่รู้ว่าอะไรอยู่ไหน|ห้ามใครมาเก็บให้เด็ดขาด|breadth3 cognitive1|med2 fammed1|โต๊ะรก แต่รู้ว่าอะไรอยู่ตรงไหน
มีโต๊ะด้วยเหรอ|ไม่ได้นั่งมาสองวันแล้ว|action2 acute2 crisis1 pace1|er1 surg2|ยุ่งจนลืมไปแล้วว่ามีโต๊ะทำงาน

เพื่อนบ่นว่าปวดท้อง
กดท้องเลย เจ็บไหม|เจ็บเพราะโดนกดนี่แหละ|action2 acute2 procedural2|surg3|เพื่อนปวดท้อง ก็กดท้องให้เลย
ถามย้อนไปถึงมื้อวันศุกร์|เจอตัวการแล้ว บุฟเฟต์ชานม|diagnostic3 cognitive2|gi3 med1|เพื่อนปวดท้อง ถามย้อนไปถึงมื้อวันศุกร์
ถามว่าพรุ่งนี้สอบอะไร|นั่นไง มีสอบจริงด้วย|counseling2 holistic3 empathy1|psych1 fammed2|เพื่อนปวดท้อง เดาได้เลยว่ามีสอบ

ซื้อของขวัญให้ตัวเอง
กล้องตัวใหม่|กล้องถ่ายรูปหรือกล้องส่องท้อง|technical2 diagnostic2 procedural1|gi3 uro1|ของขวัญให้ตัวเองคือกล้องตัวใหม่
รองเท้าวิ่ง|สุดท้ายก็ใส่วิ่งไปวอร์ด|holistic2 prevention2 support1|rehab3 cardio1|ของขวัญให้ตัวเองคือรองเท้าวิ่ง
หมอนใบใหญ่|หลับไปก่อนแกะห่ออีก|control2 chronic1|anes2 nsx1|ของขวัญให้ตัวเองคือหมอนใบใหญ่

งานแบบไหนชื่นใจที่สุด
ทำแล้วเห็นผลวันนั้นเลย|อย่าลืมถ่ายรูปก่อนกับหลังนะ|procedural3 action2|plastic2 eye1 ortho1|ชอบงานที่ทำแล้วเห็นผลวันนั้นเลย
ดูแลกันไปยาว ๆ|งั้นนัดอีกทีสามเดือนหน้า|chronic3 relationship3|nephro3 rehab1|ชอบดูแลคนไข้กันไปยาว ๆ
อยู่เบื้องหลัง แต่ขาดไม่ได้|ลาวันเดียว ทั้งตึกโทรหา|behindScenes3 support3|patho3 anes1|ชอบงานเบื้องหลังที่ใครก็ขาดไม่ได้

ทำงานกลุ่ม ได้หน้าที่อะไร
หัวหน้ากลุ่มแบบไม่ตั้งใจ|แค่ถามว่าใครทำอะไร ก็โดนเลย|strategy3 teamwork2 control1|prevent2 cvt1|ทำงานกลุ่มทีไร ได้เป็นหัวหน้าทุกที
หาข้อมูลจนเกินที่ต้องใช้|อ้างอิง 84 รายการ อาจารย์ขอ 5|research3 depth2|patho1 neuro1 nephro1|หาข้อมูลมาเยอะเกินที่ต้องใช้เสมอ
คนปลอบหัวหน้ากลุ่ม|ตำแหน่งนี้สำคัญกว่าที่คิด|support3 empathy2 counseling2|psych2 rehab2|ทำงานกลุ่ม เป็นคนคอยปลอบหัวหน้า

รถติดไฟแดงมาสิบนาที
นับจังหวะไฟจนรู้รอบ|อีก 14 วิ ไฟเขียวแน่|diagnostic2 cognitive2|cardio3|รถติดไฟแดง ก็นับจังหวะไฟจนรู้รอบ
ลงเดินเลย|ถึงก่อนรถอีก|holistic2 action1 support1|rehab3|รถติดนัก ลงเดินเองก็ได้
ภาวนาว่าอย่าเพิ่งปวดฉี่|พูดขึ้นมาก็ปวดเลย|control1 acute1 chronic1|uro3 nephro1|รถติดทีไร กลัวปวดฉี่ทุกที

สั่งก๋วยเตี๋ยวแบบไหน
ไม่ใส่น้ำปลา ไม่ปรุงเพิ่ม|ไตฝากมาขอบคุณ|prevention2 chronic2|nephro3 cardio1|กินก๋วยเตี๋ยวไม่ใส่น้ำปลาเลย
พิเศษ ใส่ทุกอย่าง เอาเร็ว|กินหมดก่อนเก้าอี้ร้อน|breadth2 pace2 action1|surg1 er1 gi2|สั่งก๋วยเตี๋ยวพิเศษ ใส่ทุกอย่าง เอาเร็ว
แยกน้ำ แยกเส้น แยกผัก|จัดเรียงสวยจนไม่กล้ากิน|control2 technical1 depth1|patho2 skin2|กินก๋วยเตี๋ยวแบบแยกน้ำ แยกเส้น แยกผัก

ถ่ายรูปหมู่ ยืนตรงไหน
เป็นคนจัดแถว|คนซ้ายขยับมาอีกครึ่งก้าว|control2 technical1 strategy1|plastic3|ถ่ายรูปหมู่ทีไร เป็นคนจัดแถวทุกที
หลังสุด เห็นแค่หน้าผาก|หน้าผากสวยมาก|behindScenes3|patho2 radio1|ถ่ายรูปหมู่ ยืนหลังสุดจนเห็นแค่หน้าผาก
ตรงกลาง กอดทุกคน|ทุกคนยิ้มกว้างขึ้นทันที|relationship3 empathy2 teamwork1|ob3 ped1|ถ่ายรูปหมู่ ยืนตรงกลางแล้วกอดทุกคน

เพื่อนมีจุดแดงที่แขน
ขอดูขอบใกล้ ๆ ก่อน|ขอบชัด ไม่นูน น่าสนใจมาก|diagnostic2 control1 chronic1|skin3|เห็นจุดแดงที่แขนเพื่อน ต้องขอดูใกล้ ๆ
ไปคว่ำแจกันที่บ้านเพื่อน|เจอลูกน้ำสามตัว|prevention3 population2|prevent3|เพื่อนโดนยุงกัด ไปคว่ำแจกันให้ถึงบ้าน
เอาสติกเกอร์แปะทับ|หายทันที (ไม่จริงนะ)|empathy2 relationship2|ped2|เพื่อนมีจุดแดง ก็แปะสติกเกอร์ให้

ถ้าต้องยืนนาน ๆ
ยืนได้ ถ้ามีเพลง|เปิดเพลย์ลิสต์เก้าชั่วโมงเลย|technical2 depth2 crisis1|nsx3 cvt3|ยืนได้ทั้งวัน ขอแค่มีเพลง
ขอเก้าอี้มีล้อ|ไถไปถึงวอร์ดข้าง ๆ แล้ว|technical1 control1 procedural1|ent3 eye1|ยืนนานไม่ไหว ขอเก้าอี้มีล้อ
เดินไปเดินมาแทน|ครบหมื่นก้าวแล้ว|pace2 breadth1 holistic1|rehab1 ob1 uro1|ให้ยืนเฉย ๆ ไม่ได้ ต้องเดินไปเดินมา

เจอเพื่อนนั่งร้องไห้หลังตึก
นั่งข้าง ๆ ไม่ต้องพูดอะไร|บางทีแค่นี้ก็พอแล้ว|empathy3 support2 counseling1|psych2 fammed1|เพื่อนร้องไห้ ก็นั่งอยู่ข้าง ๆ เงียบ ๆ
พาไปกินข้าวก่อน|อิ่มแล้ว เรื่องเล็กลงครึ่งหนึ่ง|holistic3 relationship1|gi2 ped1|เพื่อนร้องไห้ พาไปกินข้าวก่อนเลย
ถามว่าเริ่มเมื่อไหร่ ตรงไหน|ซักประวัติครบเชียว|diagnostic3 cognitive1|cardio2 neuro1|เพื่อนร้องไห้ ยังซักประวัติได้ครบ

ชงกาแฟให้เพื่อน
ตวงเป๊ะถึงซีซี|ขาดไปหนึ่งหยด เติมให้แล้ว|control3 depth2|ped3 anes1|ชงกาแฟให้เพื่อน ยังตวงเป๊ะถึงซีซี
กะเอาด้วยใจ|แก้วนี้หวาน แก้วหน้าลุ้นเอา|action2 pace2|er1 surg1 ortho1|ชงกาแฟไม่เคยตวง กะเอาด้วยใจ
ถามก่อนว่าได้นอนบ้างไหม|เลยเปลี่ยนเป็นน้ำเปล่าให้|holistic3 prevention1 empathy1|fammed2 psych1|เพื่อนขอกาแฟ แต่ถามก่อนว่าเมื่อคืนได้นอนไหม
`;
WM.ASK = RAW.trim().split('\n\n').map(b => { const [q, ...o] = b.split('\n'); return { q, o: o.map(l => { const [a, r, t, s, n] = l.split('|'); return { a, r, t: W(t), s: W(s), n }; }) }; });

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
