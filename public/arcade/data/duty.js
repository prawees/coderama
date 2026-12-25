/* คู่เวร: two cats, one night shift.

   WM.DUTY   one joke per row: how long such a pair gets to sleep (minutes, from and to), what the one is, what the other is, how the two look,
             and lines that tell how the night went, short enough for one row on the picture. Anybody in the pair may read the line out loud,
             so it never says เรา or เขา
   WAY       how far each cat leans towards the first role (+) or the second (-), up to 2. A pair gets the joke it disagrees on most
   TITLE     what to call the two of them, by minutes slept

   Nothing in here says who is good at the job. The minutes come from the two names alone, so A with B is always the same as B with A. */
(() => {
WM.DUTY = {
  call: { min: [3, 40], is: ['ตัวเรียกเคส', 'ตัวรับกรรม'], face: [['happy', 'w'], ['wow', 'o']], say: ['นั่งลงปุ๊บ รถพยาบาลเข้าปั๊บ', 'พักแป๊บเดียว เคสมาสามราย'] },
  run: { min: [25, 110], is: ['คนวิ่ง', 'คนได้นอน'], face: [['wow', 'o'], ['shut', 'w']], say: ['คนนึงนับก้าว อีกคนนับแกะ', 'เคสเข้าฝั่งเดียวทั้งคืน'] },
  food: { min: [14, 80], is: ['คนสั่งข้าว', 'คนจ่าย'], face: [['happy', 'open'], ['side', 'flat']], say: ['ข้าวมาสี่ทุ่ม ได้กินตีสาม', 'ไรเดอร์จำหน้าได้ทั้งคู่แล้ว', 'คนสั่งกินหมด คนจ่ายได้ช้อน'] },
  wake: { min: [130, 260], is: ['คนปลุก', 'คนไม่ยอมตื่น'], face: [['angry', 'open'], ['shut', 'flat']], say: ['ปลุกไปปลุกมา หลับทั้งคู่', 'บอกว่าตื่นแล้ว แต่ตายังปิด'] },
  talk: { min: [8, 59], is: ['คนเล่า', 'คนฟัง'], face: [['happy', 'open'], ['sleepy', 'flat']], say: ['เริ่มเล่าตีหนึ่ง ตอนนี้ตีสี่', 'เรื่องสั้น ๆ จบตอนเช้าพอดี', 'เล่าจบพอดี คนฟังหลับไปแล้ว'] },
  rush: { min: [42, 148], is: ['คนใจร้อน', 'คนใจเย็น'], face: [['angry', 'o'], ['happy', 'w']], say: ['กดลิฟต์สิบที มาช้าเท่าเดิม', 'มาม่ายังไม่สุก กินหมดแล้ว'] },
  lose: { min: [9, 70], is: ['คนทำหาย', 'คนหาเจอ'], face: [['dizzy', 'o'], ['open', 'smirk']], say: ['หาปากกาทั้งคืน เหน็บอยู่ที่หู', 'แว่นหาย คาดอยู่บนหัว'] },
  moan: { min: [35, 145], is: ['คนบ่น', 'คนพยักหน้า'], face: [['angry', 'open'], ['happy', 'flat']], say: ['บ่นจบสบายใจ อีกคนปวดคอ', 'บ่นครบทุกเรื่อง แล้ววนใหม่'] },
  music: { min: [61, 210], is: ['คนเปิดเพลง', 'คนขอให้เบา'], face: [['happy', 'open'], ['side', 'flat']], say: ['เบาให้แล้ว หนึ่งขีด', 'เพลงเดิม วนมาสี่ชั่วโมงแล้ว'] },
  coffee: { min: [18, 100], is: ['คนชงกาแฟ', 'คนกินหมด'], face: [['cry', 'frown'], ['wow', 'open']], say: ['ชงสามแก้ว ไม่ได้กินสักแก้ว', 'ถามว่าแก้วใคร ตอนหมดแล้ว'] },
  quiet: { min: [3, 45], is: ['คนทักว่าเงียบ', 'คนห้ามไม่ทัน'], face: [['happy', 'open'], ['wow', 'o']], say: ['พูดจบปุ๊บ โทรศัพท์ดังปั๊บ', 'ยังพูดไม่จบ รถพยาบาลก็มา', 'เดี๋ยวนะ อย่าเพิ่งพูดคำนั้น'] },
  exact: { min: [16, 95], is: ['คนตวงเป๊ะ', 'คนกะเอา'], face: [['open', 'flat'], ['happy', 'w']], say: ['ต้มมาม่า น้ำ 350 ซีซีเป๊ะ', 'ตวงเสร็จพอดี น้ำเย็นไปแล้ว'] },
  alarm: { min: [110, 260], is: ['คนตั้งปลุก', 'คนกดเลื่อน'], face: [['open', 'flat'], ['sleepy', 'flat']], say: ['ขออีกห้านาที รอบที่เก้าแล้ว', 'ตั้งไว้สิบอัน กดทิ้งครบสิบอัน'] },
};
/* pairs with a joke of their own: each other's คู่หู on the result page, the same cat twice, and anybody with the cat who lives there */
const MATE = { min: [300, 385], is: ['คนนอนก่อน', 'คนเฝ้าให้'], face: [['shut', 'w'], ['happy', 'w']], say: ['ผลัดกันนอน ได้นอนทั้งคู่', 'คืนนี้ไม่มีใครทักว่าเงียบ'] };
const TWIN = { min: [21, 170], is: ['ตัวจริง', 'สำเนาถูกต้อง'], face: [['open', 'smirk'], ['open', 'smirk']], say: ['อาจารย์เรียกชื่อผิดทั้งคืน'] };
const STRAY = { min: [12, 95], is: ['คนให้ปลาทู', 'ตัวทับแฟ้ม'], face: [['happy', 'w'], ['shut', 'w']], say: ['แมวได้เตียง คนได้เก้าอี้', 'ปลาทูตัวเดียว ได้เพื่อนทั้งคืน'] };
const NOBODY = { min: [480, 480], is: ['ตัวนอน', 'ตัวนอนด้วย'], face: [['shut', 'w'], ['shut', 'w']], say: ['คืนนี้ไม่มีใครอยู่เวรเลย'] };

const W = s => Object.fromEntries(s.split(' ').map(q => { const m = q.match(/^([a-z]+)([+-]\d)$/); return [m[1], +m[2]]; }));
const WAY = {
  ortho: W('music+2 lose+2 exact-2 food+1 talk+1 alarm-1'), surg: W('run+2 alarm+2 coffee-2 rush+1 wake+1 exact-1'), med: W('talk+2 lose-1 moan+1 quiet-2 run-2 alarm+1 exact+1'),
  ob: W('call+2 wake+2 run+1 quiet-1 food+1'), ped: W('exact+2 lose-2 rush-2 food+1 quiet+1 talk+1'), er: W('call+2 coffee-2 run+2 quiet-2 rush-1 exact-1'),
  anes: W('rush-2 wake+2 music-1 alarm+1 talk-1'), radio: W('talk-2 music-2 lose-1 call-1 run-1'), skin: W('alarm-2 food+2 quiet+2 call-1 music+1'),
  eye: W('lose-2 rush-2 music-1 talk-1 moan-1'), ent: W('lose-2 food+1 talk+1 quiet+1 wake+1'), psych: W('talk-2 moan-2 rush-2 food-1 call-1'),
  cardio: W('rush+1 wake+1 coffee+1 music+1 moan+1 talk+1'), neuro: W('talk+2 lose-2 run-2 coffee-1 wake+1'), nsx: W('wake-2 talk-2 food-2 alarm+2 music-1'),
  gi: W('food+2 talk+1 quiet+1 coffee+1 rush-1'), nephro: W('moan+2 coffee+2 lose-1 food-1 quiet-1 exact+1'), plastic: W('music-1 moan+1 lose-1 alarm-1 food+1 rush-1'),
  uro: W('quiet+2 food-2 music+1 talk+1 wake-1'), cvt: W('alarm+2 moan-2 wake-1 talk-1 run+1'), rehab: W('run+2 wake+2 music+2 rush-1 quiet+1 exact-1'),
  fammed: W('talk+2 food-2 coffee+2 rush-2 moan-1'), patho: W('talk-2 lose-2 moan-1 call-1 run-2 coffee-1 exact+1'), prevent: W('quiet-2 moan+2 alarm+2 talk+1 run-1'),
  chest: W('talk+1 quiet-1 rush-1 wake+1 food-1'), endo: W('food+2 exact+2 rush-2 lose+1'), hemato: W('coffee+1 wake-2 talk-1 lose-1 alarm-1'), id: W('talk+2 exact+1 lose-1 food-1 quiet+1'), rheum: W('moan+1 exact+1 rush-1 run-1 alarm+1'),
  onco: W('talk-1 moan-2 coffee+2 food+1'), geri: W('talk-2 rush-2 coffee+1 alarm+1 lose+1'), icu: W('alarm+2 quiet-2 exact+2 wake+1'), neo: W('music-2 quiet-1 wake-1 exact+2 rush-1'), pedsx: W('food+1 run+1 exact+1 wake-1 quiet+1'),
  tox: W('quiet+1 talk+2 lose+1 coffee-1'), forensic: W('lose-2 talk-1 music-1 rush-1 coffee-1'), radonc: W('exact+2 rush-1 music+1 lose-1 run-1'), nuc: W('talk+1 moan-1 music+1 run-1 wake-1'), intern: W('run+2 wake-2 coffee+1 lose+2 call+1 alarm-1'),
  nurse: W('wake+2 lose-2 run+2 moan+1 exact+1'), pharm: W('exact+2 call-1 lose-2 moan+1 alarm+1'), dent: W('talk+2 music+2 food-1 exact+1'), medtech: W('exact+1 call-1 moan-1 run-2 talk-1'), pt: W('run+1 wake+1 moan-1 food+1 music+1'),
  rt: W('rush+1 music+1 call-1 exact+1 wake-1'), ems: W('rush+2 run+2 call+2 coffee-1 lose+1'), vet: W('food-1 lose+1 quiet+1 talk+1 run+1'), stray: {},
};
const TITLE = [[20, 'คู่เวรคู่กรรม'], [60, 'คู่ทุกข์คู่ยาก'], [150, 'คู่กัด'], [300, 'คู่ซี้'], [1e9, 'คู่หูตัวจริง']];
/** the same words always give the same number, 0 to 1 */
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h = Math.imul(h ^ h >>> 15, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
/** is either of them the other one's คู่หู on the result page? */
const duo = (a, b) => WM.SPECS[a].duo[0] === WM.SPECS[b].th || WM.SPECS[a].duo[0] === WM.SPECS[b].short || WM.SPECS[b].duo[0] === WM.SPECS[a].th || WM.SPECS[b].duo[0] === WM.SPECS[a].short;

/** two cats on one shift -> {mins, title, is: [role of a, role of b], face: [..], say} */
WM.duty = (a, b) => {
  const key = [a, b].sort().join('+'), u = q => hash(key + q), stray = [a, b].filter(k => k === 'stray').length; let j, flip = false;
  if (stray === 2) j = NOBODY; else if (stray) { j = STRAY; flip = a === 'stray'; } else if (a === b) j = TWIN; else if (duo(a, b)) { j = MATE; flip = (u('first') < .5) === (a < b); }
  else {
    /* what they disagree on most, with a pinch of chance so that one cat does not hear the same joke from everybody */
    let best = -1; for (const k in WM.DUTY) { const d = (WAY[a][k] || 0) - (WAY[b][k] || 0), n = Math.abs(d) + u(k) * 1.3; if (d && n > best) { best = n; j = WM.DUTY[k]; flip = d < 0; } }
  }
  const mins = j.min[0] + Math.floor(u('min') * (j.min[1] - j.min[0] + 1)), o = q => flip ? [q[1], q[0]] : q;
  return { mins, title: stray ? 'คู่บุญ' : a === b ? 'คู่แฝด' : TITLE.find(t => mins < t[0])[1], is: o(j.is), face: o(j.face), say: j.say[Math.floor(u('say') * j.say.length)] };
};
})();
