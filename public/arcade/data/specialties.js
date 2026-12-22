/* แมวเฉพาะทาง: the thirteen cats you can turn out to be.

   th/short  full name and the short label used in lists
   c, d      background colour and its darker partner
   cat       how it is drawn, see WM.cat() in js/art.js
   line      one deadpan truth about the specialty
   good/bad  what it is good at, and the price
   duo/foe   who to do a shift with, and who to avoid (people tag friends with these, so keep them kind)
   w         how each microgame counts towards it: + means "being good at this points here", - means "being bad at this points here" */
(() => {
WM.SPECS = {
  ortho: { th: 'ออร์โธ', short: 'ออร์โธ', c: '#ea8436', d: '#a84f14', cat: { coat: 'orange', wear: 'green', prop: 'hammer', armR: 1, eyes: 'open', mouth: 'smirk' }, line: 'แก้ได้ทุกอย่าง ถ้าค้อนใหญ่พอ', good: 'แรงดี ตัดสินใจไว', bad: 'สเต็ทหายตั้งแต่ปี 4', duo: ['ดมยา', 'เขาไม่ถามเรื่องโซเดียม'], foe: ['เมด', 'เขาถามเรื่องโซเดียม'], w: { tok: 2, ya: -.8, yeb: -.4, leng: -.3 } },
  surg: { th: 'ศัลย์', short: 'ศัลย์', c: '#2f9e86', d: '#155c4c', cat: { coat: 'suphalak', wear: 'green', hat: 'cap', face: ['mask'], prop: 'scalpel', armR: 1 }, line: 'ราวนด์เสร็จก่อนพระอาทิตย์ขึ้น', good: 'มือแม่น เดินเร็ว', bad: 'กินข้าวหมดใน 3 นาทีจนติดนิสัย', duo: ['ดมยา', 'ขาดกันไม่ได้ แต่ไม่ยอมรับ'], foe: ['จิตเวช', 'เขาถามว่าโกรธอะไรอยู่'], w: { yeb: 2, leng: .5, plob: -.8 } },
  med: { th: 'เมด', short: 'เมด', c: '#4a8fd6', d: '#1f4f8c', cat: { coat: 'korat', wear: 'coat', scrub: 'navy', face: ['glasses'], prop: 'chart', armR: 1 }, line: 'ราวนด์มาสามชั่วโมง ยังอยู่เตียงแรก', good: 'จำแล็บได้ทุกเตียง', bad: 'โซเดียม 134 ก็นอนไม่หลับ', duo: ['รังสี', 'คุยกันเรื่องเงาได้ทั้งบ่าย'], foe: ['ออร์โธ', 'เขาถามว่าโซเดียมคืออะไร'], w: { jam: 2, ya: .4, tok: -.6 } },
  ob: { th: 'สูติ', short: 'สูติ', c: '#ea7fa8', d: '#a13f6c', cat: { coat: 'calico', wear: 'pink', hat: 'cappat', prop: 'baby', arms: false }, line: 'หลับตาเมื่อไหร่ น้ำเดินเมื่อนั้น', good: 'มือไว รับได้ทุกอย่าง', bad: 'สะดุ้งทุกครั้งที่ได้ยินคำว่าเบ่ง', duo: ['เด็ก', 'ส่งไม้ต่อกันทุกคืน'], foe: ['ผิวหนัง', 'เขาได้นอน'], w: { rab: 2, chok: .3, lab: -.4 } },
  ped: { th: 'เด็ก', short: 'เด็ก', c: '#f0b22e', d: '#9a6a08', cat: { coat: 'tabby', wear: 'blue', hat: 'dino', steth: true, eyes: 'happy', mouth: 'open' }, line: 'พกสติกเกอร์ไดโนเสาร์ไว้ในกระเป๋าเสมอ', good: 'ปลอบเก่ง ต่อรองเก่งกว่า', bad: 'เป็นหวัดตลอดปีการศึกษา', duo: ['ENT', 'เขาคีบของออกจากจมูกให้'], foe: ['ศัลย์', 'เขาไม่รับสติกเกอร์'], w: { plob: 2, rab: .4, ha: -.3 } },
  er: { th: 'ฉุกเฉิน', short: 'ER', c: '#d9475a', d: '#8a1f33', cat: { coat: 'cow', wear: 'red', prop: 'coffee', armR: 1, bags: true, eyes: 'open', mouth: 'flat' }, line: 'ห้ามพูดคำว่าเงียบ แม้แต่ในใจ', good: 'จังหวะดี ไม่ตกใจง่าย', bad: 'กาแฟแก้วที่หกของวันนี้', duo: ['สูติ', 'ไม่ได้นอนเหมือนกัน'], foe: ['ทุกแผนก', 'ที่ตีเคสกลับ'], w: { chok: 2, rab: .4, ya: -.6 } },
  anes: { th: 'ดมยา', short: 'ดมยา', c: '#7f889c', d: '#3f475a', cat: { coat: 'smoke', wear: 'purple', hat: 'night', prop: 'gas', armR: 1, eyes: 'sleepy' }, line: 'วันที่ดีที่สุดคือวันที่ไม่มีอะไรเกิดขึ้น', good: 'ใจเย็น คุมได้ทุกตัวเลข', bad: 'ทำให้คนอื่นหลับ แต่ตัวเองไม่ได้นอน', duo: ['ออร์โธ', 'มีเพลงฟังทุกเคส'], foe: ['ศัลย์', 'ตอนบอกว่าอีก 5 นาทีเสร็จ'], w: { lab: 2, leng: .3, tok: -.4 } },
  radio: { th: 'รังสี', short: 'รังสี', c: '#3b3b6d', d: '#1d1d40', cat: { coat: 'konja', wear: 'navy', prop: 'film', armR: 1, eyes: 'glow' }, line: 'ห้องมืด แอร์เย็น แนะนำดูอาการประกอบ', good: 'ตาดีจนน่ากลัว', bad: 'แพ้แสงแดดเล็กน้อย', duo: ['เมด', 'เขาอ่านรายงานจนจบ'], foe: ['ER', 'ขอด่วนทุกฟิล์ม'], w: { ha: 2, jam: .3, plob: -.5 } },
  skin: { th: 'ผิวหนัง', short: 'ผิวหนัง', c: '#e0806f', d: '#8f3a2c', cat: { coat: 'wichian', wear: 'coat', scrub: 'pink', steth: false, face: ['shades'], prop: 'parasol', armR: 1, mouth: 'smirk' }, line: 'บ่ายสี่แล้ว กลับบ้านกันเถอะ', good: 'ละเอียด ทาครบทุกตารางนิ้ว', bad: 'โดนถามเรื่องสิวทุกงานแต่ง', duo: ['ตา', 'เลิกงานพร้อมกันพอดี'], foe: ['สูติ', 'เขาอิจฉาอยู่'], w: { ta: 2, ha: .3, chok: -.4 } },
  eye: { th: 'จักษุ', short: 'ตา', c: '#5866c9', d: '#2b3580', cat: { coat: 'manee', wear: 'coat', scrub: 'purple', steth: false, prop: 'drop', armR: 1, eyes: 'big' }, line: 'โลกทั้งใบกว้าง 24 มิลลิเมตร', good: 'มือนิ่งระดับไมครอน', bad: 'ลืมไปว่ามีอวัยวะอื่นด้วย', duo: ['ผิวหนัง', 'กลับบ้านทางเดียวกัน'], foe: ['ออร์โธ', 'ค้อนใหญ่กว่าลูกตามาก'], w: { leng: 2, khib: .3, tok: -.5 } },
  ent: { th: 'หู คอ จมูก', short: 'ENT', c: '#7d9c35', d: '#45590f', cat: { coat: 'silver', wear: 'coat', scrub: 'teal', steth: false, hat: 'mirror', eyes: 'open', mouth: 'w' }, line: 'อะไรเข้าไปในหูได้ เราก็คีบออกได้', good: 'ไม่ตกใจกับอะไรในจมูกเด็กอีกแล้ว', bad: 'ชอบเล่าเรื่องขี้หูตอนกินข้าว', duo: ['เด็ก', 'ลูกค้าประจำส่งมาเรื่อย ๆ'], foe: ['ดมยา', 'แย่งทางเดินหายใจกันทุกเคส'], w: { khib: 2, yeb: .3, tok: -.3 } },
  psych: { th: 'จิตเวช', short: 'จิตเวช', c: '#9a80d6', d: '#553c94', cat: { coat: 'cream', wear: 'purple', face: ['glasses'], prop: 'note', armR: 1, eyes: 'happy' }, line: 'แล้วคุณรู้สึกยังไงกับผลนี้', good: 'นิ่งกว่าปุ่มแดง', bad: 'ทุกคนขอคุยแป๊บเดียว แป๊บละสามชั่วโมง', duo: ['เมด', 'ฟังกันจนจบประโยค'], foe: ['ศัลย์', 'เขาเดินไปแล้ว'], w: { ya: 1.8, plob: .6, tok: -.6 } },
  stray: { th: 'แมวเจ้าถิ่น', short: 'เจ้าถิ่น', c: '#c98f5e', d: '#6d4327', cat: { coat: 'orange', pose: 'loaf', eyes: 'shut', mouth: 'w' }, line: 'ไม่ได้เรียนหมอ แต่ทั้งโรงพยาบาลรู้จัก', good: 'นอนเก่งที่สุดในตึก', bad: 'ไม่มีใบประกอบวิชาชีพ', duo: ['ทุกคน', 'ที่มีปลาทู'], foe: ['แม่บ้าน', 'กับเครื่องดูดฝุ่น'], w: {} },
};
/* typical score in each microgame, so results compare you with an ordinary attempt rather than with perfection.
   These, and the BIAS below, come from a simulated player. Replace them once real scores exist. */
WM.PAR = { tok: .6, yeb: .7, jam: .66, rab: .69, plob: .67, chok: .66, lab: .62, ha: .68, ta: .75, leng: .66, khib: .63, ya: .76 };
/** scores {microgame: 0..1} -> specialty id. Hopeless at everything is its own career path. */
WM.matchSpec = (p, noise = 0) => {
  const k = Object.keys(p), avg = k.reduce((s, q) => s + p[q], 0) / k.length; if (avg < .24) return 'stray'; let best = null, bs = -1e9;
  for (const id in WM.SPECS) { if (id === 'stray') continue; const w = WM.SPECS[id].w; let s = WM.BIAS[id] || 0; for (const q of k) s += (w[q] || 0) * (p[q] - WM.PAR[q]); s += noise * (Math.random() - .5); if (s > bs) { bs = s; best = id; } } return best;
};
/* evens out how often each cat comes up (about 8% each for the simulated player) */
WM.BIAS = { ortho: -.04, surg: -.02, med: -.09, ob: .06, ped: -.01, er: -.06, anes: .04, radio: -.03, skin: .08, eye: .05, ent: -.1, psych: .12 };
})();
