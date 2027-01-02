/* Pretend students. A teacher who opens a room alone can see a whole class at work before the real one comes, and the tests use the same ones (scripts/siren/bots.js).
   Only the thinking is here: what somebody of a certain skill (0 to 1) does with a patient, votes for, and says. The walking and talking is done by whoever asks. */
(() => {
const CR = window.CR, EX = ['ask', 'eyes', 'mouth', 'lung', 'heart', 'belly', 'skin', 'limb'], LAB = ['dtx', 'ekg', 'lab', 'cxr', 'ct', 'us'], rnd = () => Math.random(), pick = L => L[Math.floor(rnd() * L.length)];
CR.pretend = {
  names: 'ส้มโอ ปลาทู น้องพี บีม แพรว จูน ต้นกล้า ไอซ์ มายด์ ฟ้าใส เจมส์ พลอย นิว ออม กันต์ แบงค์ ข้าวหอม ตาล มิว โฟกัส ปอนด์ น้ำตาล เฟิร์น ปาล์ม วิน อิง เอิร์ธ จ๋า แพน ทราย มีน กาย ภู ใบเฟิร์น นัท โอ๊ต ขวัญ เนย ปันปัน หมูกรอบ'.split(' '),
  /** seven letters that make a face, as CR.packMe writes them */
  me: () => [5, 14, 6, 8, 10, 8, 7].map(n => Math.floor(rnd() * n).toString(36)).join(''),
  /** what a phone would have sent for patient id */
  answer(id, secs, skill) {
    const c = CR.DX[id]; if (!c) { const S = []; CR.CASE[id].steps.forEach((s, i) => { if (rnd() > skill) S.push([i, 1 + Math.floor(rnd() * Math.min(2, s.no.length))]); S.push([i, 0]); }); return { S, u: Math.round(6 + rnd() * 25), d: 1 }; }
    const set = c.S || CR.DXSET.find(s => s.id === c.set), need = Object.keys(c.tx).filter(k => !Array.isArray(c.tx[k])).sort((a, b) => (c.tx[a].n || (c.tx[a].sup ? .5 : 9)) - (c.tx[b].n || (c.tx[b].sup ? .5 : 9))), keys = c.key.map(k => k.split('>')[0]), bad = set.order.filter(k => !need.includes(k)), L = []; let t = 3;
    const add = k => { if (!L.find(q => q[0] === k)) { t += 1.5 + rnd() * 5; L.push([k, Math.round(t)]); } };
    for (const k of EX) if (rnd() < .3 + skill * .55 || keys.includes(k) && rnd() < skill) add(k); for (const k of LAB) if (rnd() < (k === 'dtx' ? .8 : .25) || keys.includes(k) && rnd() < skill) add(k);
    if (rnd() > skill) add(pick(bad)); for (const k of need) { if (rnd() > skill + .15) add(pick(bad)); add(k); } if (rnd() > skill + .3) L.length = Math.max(2, Math.floor(L.length * .6)); return { L, u: Math.min(secs, Math.round(t)) };
  },
  /** [which one, how sure] among the names of the set. talked = after the discussion, when more of them are right. Whoever is wrong is mostly wrong the same way */
  vote(id, skill, talked) { const c = CR.DX[id], D = c && (c.S || CR.DXSET.find(s => s.id === c.set)).dd; if (!D) return null; const right = D.findIndex(d => d.id === id), ok = rnd() < Math.min(.95, skill * .85 + (talked ? .3 : 0)), trap = (right * 7 + 3) % D.length, x = ok ? right : rnd() < .5 && trap !== right ? trap : Math.floor(rnd() * D.length); return [x, ok ? rnd() < skill ? 2 : 1 : rnd() < .25 ? 2 : Math.floor(rnd() * 2)]; },
  asks: ['ถ้าคนไข้ท้องอยู่ ให้เหมือนกันไหม', 'ถ้า lab ยังไม่ออก ให้ก่อนได้เลยไหม', 'ให้แล้วไม่ดีขึ้น รอกี่นาทีถึงให้ซ้ำ', 'โรงพยาบาลชุมชนไม่มีตัวนี้ ใช้อะไรแทนได้', 'ต้อง admit ทุกคนไหม'],
  told: ['สนุกกว่าฟังบรรยาย', 'อยากได้เวลาเพิ่มอีกนิด', 'ชอบตอนคุยกันแล้วโหวตใหม่'],
  words: ['ดูม่านตา', 'ดูม่านตา', 'DTX ก่อน', 'DTX ก่อน', 'DTX ก่อน', 'ถามประวัติ', 'ถามประวัติ', 'ABC', 'ดมกลิ่นปาก', 'EKG', 'ตรวจก่อนรักษา', 'ลำดับสำคัญ'],
};
})();
