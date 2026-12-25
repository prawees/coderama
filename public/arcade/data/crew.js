/* Who works here: what a name tag can say, where people come from, the ranks, and what each rank puts in the wardrobe.
   A player can type a name instead of the made-up one. WM.readName and the office's name_() keep links, rude words and odd characters off the boards.
   The server stores only the position in NICKS, TAILS and GANGS: add new ones at the end, and never reorder or remove. */
(() => {
const WM = window.WM;
WM.NICKS = `กบ กวาง กอล์ฟ กันต์ กาย กิ๊ฟ กี้ เก่ง เกม แก้ม แก้ว ขวัญ ข้าว ไข่มุก ครีม คิม คิว เค้ก โค้ก จีน จูน เจ เจมส์ เจน แจม แจน ชมพู่ เชอร์รี่ โชกุน ซัน ซี เซน ณัฐ ดาว ดิว ดรีม เดียร์ ต้น ตาล ตูน เต้ เตย แตงโม
ทราย ทีม เทียน ท็อป ธาม นนท์ นัท นิว นุ่น นาย น้ำ น้ำหวาน เนย แนน โน้ต ไนซ์ บอส บาส บิว บีม บุ๊ค เบล เบส แบงค์ แบม โบว์ ใบเตย ปราง ปลา ปอ ปอนด์ ป่าน ปิง ปุณ เป้ แป้ง โปรด ฝน ฝ้าย แพร แพรว พลอย พิม พี พีท
พั้นช์ เพชร เพลง แพท ฟ้า ฟาง เฟิร์น เฟิร์ส ภีม ภู ภูมิ มะนาว มะปราง มายด์ มิ้นท์ มิว มุก เมย์ แม็ค โมจิ ไม้ ไมค์ ริน รุ้ง ลูกแก้ว ลูกตาล วิน เวย์ ส้ม สอง สตางค์ หมวย หมิว หยก หวาน อาย อาร์ม อิ๊ง อิม อุ้ม
เอิร์ธ เอม แอม แอน โอ๊ต โอม ออม ออย อ้อม ไอซ์ ไอติม เฮง แฮม ส้มจี๊ด ถุงเงิน ทองดี โคล่า เต้าหู้ ปลาทู ลูกชิ้น หมูปิ้ง ชาไทย กะทิ ขนมปัง ซูชิ โกโก้ คาราเมล มะขาม ถั่วแดง ข้าวโพด เฉาก๊วย สำลี นมเย็น ทองหยอด วุ้น`.split(/\s+/);
WM.TAILS = `ขี้เซา|หิวตลอด|ตัวตึง|ไม่นอน|นอนก่อน|กาแฟหมด|ขอห้านาที|ตัวแม่|ตัวพ่อ|สายกิน|สายนอน|วอร์ดแตก|มือเบา|มือหนัก|สู้ชีวิต|เดินเร็ว|ใจดี|หลงตึก|ลืมบัตร|ลืมปากกา|ถุงใต้ตา|เวรเงียบ|เฝ้าแล็บ|ตีสาม|ก่อนสอบ|อ่านไม่ทัน|ผ่านแล้ว|คาบเส้น|ขอลา|ยังไหว|ไม่ไหวแล้ว|สายชิล|สายเปย์|สายบุญ|ติดหมอน|มือใหม่|รุ่นใหญ่|รุ่นจิ๋ว|พุงกลม|ขนฟู|หางฟู|หูตั้ง|เท้านุ่ม|กรนดัง|ขอขนม|เจ้าถิ่น|หน้านิ่ง|ยิ้มสู้|พูดน้อย|คุยเก่ง|มาสาย|มาก่อนเพื่อน|นั่งหน้าห้อง|นั่งหลังห้อง|ปลาทูหมด|รอเงินเดือน|รอปิดเทอม|หมอนหาย|กดลิฟต์รัว|จดทัน`.split('|');
WM.GANGS = `ข้าวมันไก่|หมูกระทะ|ชาบูหลังเวร|กาแฟดำ|ปลาทูทอด|ไข่ดาว|มาม่าตีสอง|ลูกชิ้นปิ้ง|ส้มตำ|หมอนข้าง|ผ้าห่ม|ตีสาม|ลิฟต์ค้าง|บันไดหนีไฟ|เตียงเสริม|ตู้เย็นห้องเวร|ลาบเผ็ด|บอร์ดเกม|ก่อนสอบ|หลังสอบ|ชานมไข่มุก|ปาท่องโก๋|โจ๊กเช้า|กะเพราไข่ดาว`.split('|');

/* [key, name, colour, second colour]. The colours are only what the lanyard starts with */
WM.MEDS = [['si', 'ศิริราช', '#2f8f5b', '#f2c94c'], ['ra', 'รามา', '#2c5aa0', '#7fc8f5'], ['cu', 'จุฬา', '#f08bb0', '#ffffff'], ['cm', 'เชียงใหม่', '#7a4bb5', '#ffffff'], ['kk', 'ขอนแก่น', '#b4532f', '#ffe08a'], ['ps', 'ม.อ.', '#1f4fa8', '#ffffff'],
  ['pm', 'พระมงกุฎ', '#28408f', '#a77bd1'], ['sw', 'มศว', '#c9304c', '#a9b4cc'], ['tu', 'ธรรมศาสตร์', '#e8b52a', '#d23a3a'], ['ci', 'CICM มธ.', '#d23a3a', '#e8b52a'], ['va', 'วชิระ', '#2b9a8f', '#ffffff'], ['nu', 'นเรศวร', '#f07f2e', '#9aa5bf'], ['bu', 'บูรพา', '#9aa5bf', '#e8b52a'],
  ['ms', 'มหาสารคาม', '#f0c63a', '#8b93a8'], ['ub', 'อุบลฯ', '#f2c94c', '#4a8fd6'], ['su', 'มทส.', '#f0862e', '#ffd24a'], ['wu', 'วลัยลักษณ์', '#ef7a3a', '#7a4bb5'], ['mf', 'แม่ฟ้าหลวง', '#b8323f', '#e8b52a'], ['up', 'พะเยา', '#7a4bb5', '#e8b52a'], ['pn', 'นราธิวาส', '#3aa6b8', '#ffd24a'],
  ['cr', 'จุฬาภรณ์', '#f08a3a', '#ffffff'], ['kl', 'ลาดกระบัง', '#ee6b2f', '#ffffff'], ['pb', 'พระบรมราชชนก', '#58b7f5', '#ffffff'], ['ku', 'เกษตร', '#2f8f4a', '#b7e08a'], ['rs', 'รังสิต', '#e05a9a', '#58b7f5'], ['sm', 'สยาม', '#e8b52a', '#8a5429'], ['wt', 'เวสเทิร์น', '#3f6fc4', '#ffd24a'],
  ['bt', 'กรุงเทพธนบุรี', '#c23b72', '#ffffff'], ['vu', 'วงษ์ชวลิตกุล', '#3a5bb0', '#ffb84a'], ['cp', 'CPIRD', '#3f9b57', '#ffffff'], ['ot', 'ที่อื่น', '#7d8bb0', '#ffffff'], ['fr', 'เมืองนอก', '#3a4a86', '#ff8f9c']];
WM.UNIS = [['cu', 'จุฬา', '#f08bb0', '#ffffff'], ['mu', 'มหิดล', '#2c4f9e', '#ffd24a'], ['tu', 'ธรรมศาสตร์', '#e8b52a', '#d23a3a'], ['ku', 'เกษตร', '#2f8f4a', '#b7e08a'], ['cm', 'เชียงใหม่', '#7a4bb5', '#ffffff'], ['kk', 'ขอนแก่น', '#b4532f', '#ffe08a'], ['ps', 'ม.อ.', '#1f4fa8', '#ffffff'], ['sw', 'มศว', '#c9304c', '#a9b4cc'],
  ['sp', 'ศิลปากร', '#2b9a8f', '#ffffff'], ['nu', 'นเรศวร', '#f07f2e', '#9aa5bf'], ['bu', 'บูรพา', '#9aa5bf', '#e8b52a'], ['ms', 'มหาสารคาม', '#f0c63a', '#8b93a8'], ['ub', 'อุบลฯ', '#f2c94c', '#4a8fd6'], ['su', 'มทส.', '#f0862e', '#ffd24a'], ['wu', 'วลัยลักษณ์', '#ef7a3a', '#7a4bb5'], ['mf', 'แม่ฟ้าหลวง', '#b8323f', '#e8b52a'],
  ['up', 'พะเยา', '#7a4bb5', '#e8b52a'], ['kl', 'ลาดกระบัง', '#ee6b2f', '#ffffff'], ['kt', 'บางมด', '#ef7a3a', '#ffd24a'], ['kn', 'พระนครเหนือ', '#c23b2e', '#ffffff'], ['mj', 'แม่โจ้', '#3f9b57', '#ffe27a'], ['ts', 'ทักษิณ', '#3f7fd0', '#a9b4cc'], ['nv', 'นวมินทร์', '#2b9a8f', '#ffd24a'], ['pb', 'พระบรมราชชนก', '#58b7f5', '#ffffff'],
  ['rm', 'รามคำแหง', '#2c4f9e', '#ffd24a'], ['st', 'มสธ.', '#2f8f4a', '#ffd24a'], ['rb', 'ราชภัฏ', '#5b6fc0', '#ffffff'], ['rj', 'ราชมงคล', '#4a5fae', '#ffb84a'], ['au', 'เอแบค', '#28408f', '#ff8f9c'], ['bk', 'ม.กรุงเทพ', '#8a4fc0', '#ff9a4a'], ['rs', 'รังสิต', '#e05a9a', '#58b7f5'], ['sm', 'สยาม', '#e8b52a', '#8a5429'],
  ['hc', 'หัวเฉียว', '#c9304c', '#ffd24a'], ['uc', 'หอการค้า', '#2f6fb5', '#ffd24a'], ['dp', 'ธุรกิจบัณฑิตย์', '#7a5ec2', '#8fd8ff'], ['py', 'พายัพ', '#3f7fd0', '#ffffff'], ['ot', 'ที่อื่น', '#7d8bb0', '#ffffff'], ['fr', 'เมืองนอก', '#3a4a86', '#ff8f9c']];
WM.FACS = [['dent', 'ทันตะ'], ['phar', 'เภสัช'], ['nurs', 'พยาบาล'], ['vet', 'สัตวแพทย์'], ['mt', 'เทคนิคการแพทย์'], ['rt', 'รังสีเทคนิค'], ['pt', 'กายภาพ'], ['ph', 'สาธารณสุข'], ['ems', 'ฉุกเฉินการแพทย์'], ['sci', 'วิทยาศาสตร์'], ['eng', 'วิศวะ'], ['arch', 'สถาปัตย์'], ['art', 'อักษร มนุษย์'], ['law', 'นิติ'], ['biz', 'บัญชี บริหาร'],
  ['comm', 'นิเทศ'], ['edu', 'ครุ ศึกษา'], ['pol', 'รัฐศาสตร์'], ['econ', 'เศรษฐศาสตร์'], ['psy', 'จิตวิทยา'], ['fine', 'ศิลปกรรม'], ['agri', 'เกษตร'], ['it', 'ไอที'], ['soc', 'สังคมศาสตร์'], ['spo', 'วิทย์กีฬา'], ['tour', 'ท่องเที่ยว'], ['oth', 'คณะอื่น']];
WM.FOLK = [['hs', 'มัธยม', '#4a8fd6', '#ffd24a'], ['md', 'หมอจบแล้ว', '#23754a', '#ffffff'], ['ward', 'ทีมวอร์ด', '#3fae9a', '#ffffff'], ['work', 'คนทำงาน', '#6b7aa8', '#ffb84a'], ['cat', 'ทาสแมว', '#ff9a4a', '#ffe08a']];
/* what people say when there is no room for the name */
const TINY = { 'ธรรมศาสตร์': 'มธ.', 'CICM มธ.': 'CICM', 'มหาสารคาม': 'มมส.', 'วลัยลักษณ์': 'มวล.', 'แม่ฟ้าหลวง': 'มฟล.', 'ลาดกระบัง': 'สจล.', 'พระบรมราชชนก': 'พระบรม', 'กรุงเทพธนบุรี': 'มกธ.', 'วงษ์ชวลิตกุล': 'ม.วงษ์', 'สัตวแพทย์': 'สัตวะ', 'เทคนิคการแพทย์': 'เทคนิค', 'รังสีเทคนิค': 'รังสี', 'สาธารณสุข': 'สาสุข', 'ฉุกเฉินการแพทย์': 'ฉุกเฉิน', 'วิทยาศาสตร์': 'วิทยา', 'อักษร มนุษย์': 'อักษร', 'บัญชี บริหาร': 'บัญชี', 'เศรษฐศาสตร์': 'เศรษฐฯ', 'ศิลปกรรม': 'ศิลปะ', 'สังคมศาสตร์': 'สังคมฯ', 'หมอจบแล้ว': 'จบแล้ว' };
WM.tiny = s => TINY[s] || '';
/** where a player is from: 'med.si', 'dent.cu', 'hs', 'cat'. -> {th, short, tiny, c, c2, kind} */
const orgs = new Map();
WM.org = k => {
  if (orgs.has(k)) return orgs.get(k); const [f, u] = String(k || '').split('.'), at = (L, x) => L.find(q => q[0] === x); let o = null;
  if (f === 'med' && at(WM.MEDS, u)) { const m = at(WM.MEDS, u); o = { kind: 'med', th: 'แพทย์ ' + m[1], short: m[1], c: m[2], c2: m[3] }; }
  else if (at(WM.FACS, f) && at(WM.UNIS, u)) { const m = at(WM.UNIS, u); o = { kind: 'fac', th: `${at(WM.FACS, f)[1]} ${m[1]}`, short: at(WM.FACS, f)[1], c: m[2], c2: m[3] }; }
  else if (at(WM.FOLK, f)) { const m = at(WM.FOLK, f); o = { kind: f === 'hs' ? 'hs' : 'folk', th: m[1], short: m[1], c: m[2], c2: m[3] }; }
  o = o || { kind: '', th: 'ยังไม่บอกสังกัด', short: '-', c: '#7d8bb0', c2: '#ffffff' }; o.tiny = TINY[o.short] || o.short; orgs.set(k, o); return o;
};
/** the years that make sense there. The number is what gets stored */
WM.YEARS = kind => kind === 'hs' ? [1, 2, 3, 4, 5, 6].map(n => [n, 'ม.' + n]) : kind === 'med' ? [1, 2, 3, 4, 5, 6].map(n => [n, 'ปี ' + n]).concat([[7, 'อินเทิร์น'], [8, 'เรสซิเดนท์'], [9, 'สตาฟ']]) : kind === 'fac' ? [1, 2, 3, 4, 5, 6].map(n => [n, 'ปี ' + n]).concat([[7, 'จบแล้ว']]) : [];
WM.yearOf = (org, yr) => { const y = WM.YEARS(WM.org(org).kind).find(q => q[0] === yr); return y ? y[1] : ''; };
/* a typed name this phone has reported (WM.net.tell) is not shown on it again */
const typed = p => p.name && !(p.id && (WM.save.get('hush') || []).includes(p.id)) ? p.name : '';
WM.nameOf = p => p ? typed(p) || `${WM.NICKS[p.nick] || 'แมว'} ${WM.TAILS[p.tail] || 'ไม่มีชื่อ'}` : '';
/** the short form, for tight spots: a typed name as it is, otherwise the nickname alone */
WM.shortOf = p => p ? typed(p) || WM.NICKS[p.nick] || 'แมว' : '';
/** in a sentence: แมวน้องส้ม, แมว Siriporn, and not แมวแมวส้ม */
WM.catOf = p => { const n = WM.nameOf(p); return n.startsWith('แมว') ? n : (/^[ก-๙]/.test(n) ? 'แมว' : 'แมว ') + n; };

/* ---------- typed names ----------
   The office (api/index.php, name_()) checks the same things and has the last word */
WM.NAME_MAX = 24;
/* rude words, and names nobody needs for a cat on a public board. FINE goes out first, because it only looks like one of them.
   Not in here on purpose: พร is spelled porn in half of all Thai names. No (?<!...) either: an older iPhone cannot read this file then */
const FINE = /เหี่ยว|หีบ|แกงกะหรี่|ผงกะหรี่|กะหรี่ปั|สัสดี|ดอกทองกวาว|ดอกทองหลาง|ดอกทองอุไร|shit[aeiou]/g;
const UNSAY = /ควย|เหี้ย|หี|สัส|เย็ด|แตด|กะหรี่|กระหรี่|ร่าน|ดอกทอง|อีดอก|อีสัตว์|ไอ้สัตว์|ส้นตีน|เงี่ยน|ชักว่าว|แม่มึง|พ่อมึง|fuck|shit|cunt|bitch|nigg|pussy|pornhub|xvideo|ในหลวง|กษัตริย์|รัชกาล|พระเจ้าอยู่หัว|พระราช|เจ้าฟ้า|ล้มเจ้า|ภูมิพล|วชิราลงกรณ์|^ร(9|10|๙|๑๐)/;
/** WM.readName('  หมอ  แมว ') -> { name: 'หมอ แมว', no: '' }. no: why it cannot be used, 'sign' | 'long' | 'link' | 'word' */
WM.readName = s => {
  s = String(s || '').replace(/\s+/g, ' ').replace(/[\u0000-\u001f\u007f-\u009f\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g, '').replace(/ +/g, ' ').trim()
    .replace(/เเ/g, 'แ').replace(/([\u0e48-\u0e4b])([\u0e31\u0e34-\u0e39\u0e47])/g, '$2$1').replace(/\u0e4d([\u0e48-\u0e4b]?)\u0e32/g, '$1\u0e33').replace(/ ๆ/g, 'ๆ'); if (!s) return { name: '', no: '' };
  if (!/^[\u0e01-\u0e3a\u0e40-\u0e4e\u0e50-\u0e59A-Za-z0-9 ._'!?-]+$/.test(s) || !/[\u0e01-\u0e2eA-Za-z0-9\u0e50-\u0e59]/.test(s) || /(^|[^\u0e01-\u0e4e])[\u0e31\u0e34-\u0e3a\u0e47-\u0e4e]/.test(s) || /[\u0e31\u0e34-\u0e3a\u0e47-\u0e4e]{3}/.test(s)) return { name: '', no: 'sign' };
  if ([...s].length > WM.NAME_MAX) return { name: '', no: 'long' };
  const flat = s.toLowerCase().replace(/[\s._'!?-]+/g, ''), num = flat.match(/[0-9\u0e50-\u0e59]{8,}/); if (/https?|www\.|\.(com|net|org|co|th|me|io|ly|gg|online)\b/i.test(s) || num && !/^(.)\1*$/.test(num[0])) return { name: '', no: 'link' };
  return UNSAY.test(flat.replace(FINE, ' ')) ? { name: '', no: 'word' } : { name: s, no: '' };
};

/* ---------- ranks: how many ปลาทู so far ---------- */
WM.RANKS = [[0, 'ลูกแมวฝึกงาน'], [40, 'แมวเอ็กซ์เทิร์น'], [120, 'แมวอินเทิร์น'], [300, 'แมวเรสซิเดนท์'], [700, 'แมวสตาฟ'], [1400, 'หัวหน้าเวรแมว'], [2600, 'ผอ. โรงพยาบาลแมว']];
WM.rankOf = fish => { let i = 0; while (i < WM.RANKS.length - 1 && fish >= WM.RANKS[i + 1][0]) i++; return i; };

/* ---------- the wardrobe ----------
   [key, name, rank that unlocks it]. A specialty outfit opens up when the match says you are that cat, pal: one friend came along */
WM.CLOSET = {
  hat: [['', 'หัวโล่ง', 0], ['cap', 'หมวกผ่าตัด', 0], ['capblue', 'หมวกฟ้า', 0], ['nurse', 'หมวกพยาบาล', 0], ['bandage', 'ผ้าพันแผล', 0], ['beret', 'เบเรต์', 0], ['night', 'หมวกนอน', 0], ['straw', 'หมวกฟาง', 1], ['pom', 'ไหมพรม', 1], ['cappat', 'หมวกชมพู', 1], ['ice', 'ถุงน้ำแข็ง', 1], ['knit', 'หมวกถัก', 1], ['flower', 'ดอกไม้ทัดหู', 1], ['dino', 'ไดโนเสาร์', 2], ['donut', 'โดนัท', 2], ['mirror', 'กระจก ENT', 2],
    ['rain', 'หมวกกันฝน', 2], ['santa', 'ซานต้า', 2], ['capsule', 'แคปซูล', 2], ['toad', 'เห็ด', 3], ['propel', 'ใบพัด', 3], ['hearts', 'หัวใจดุ๊กดิ๊ก', 3], ['hood', 'ชุดหมี', 3], ['towel', 'ผ้าขนหนู', 3], ['rack', 'หลอดเลือด', 3], ['holmes', 'นักสืบ', 3], ['tooth', 'ฟัน', 4], ['hachi', 'ผ้าคาดสู้ตาย', 4], ['guard', 'รปภ.', 4], ['brain', 'สมอง', 4], ['aim', 'เป้าธนู', 4], ['siren', 'ไซเรน', 4], ['roll', 'ทิชชู', 5], ['bean', 'ไต', 5], ['drac', 'แดรกคูลา', 5], ['cone', 'กันเลีย', 5], ['full', 'เตียงเต็ม', 5], ['atom', 'อะตอม', 5], ['crown', 'มงกุฎ', 6], ['pla', 'เข่งปลาทู', 'pal'], ['gold', 'ปลาทูทอง', 'gold']],
  face: [['', 'หน้าใส', 0], ['glasses', 'แว่นเนิร์ด', 0], ['mask', 'แมสก์', 0], ['shades', 'แว่นดำ', 1], ['loupes', 'แว่นขยาย', 3], ['snorkel', 'หน้ากากดำน้ำ', 4], ['patch', 'ปิดตา', 2], ['thermo', 'อมปรอท', 2]],
  wear: [['', 'ขนล้วน', 0], ['coat', 'กาวน์', 0], ['blue', 'สครับฟ้า', 0], ['green', 'สครับเขียว', 0], ['teal', 'สครับเขียวน้ำ', 0], ['pink', 'สครับชมพู', 0], ['purple', 'สครับม่วง', 0], ['navy', 'สครับกรม', 0], ['red', 'สครับแดง', 1], ['grey', 'สครับเทา', 1]],
  prop: [['', 'มือเปล่า', 0], ['coffee', 'กาแฟ', 0], ['chart', 'ชาร์ต', 0], ['note', 'สมุดจด', 0], ['bun', 'ซาลาเปา', 1], ['glass', 'น้ำเปล่า', 1], ['calc', 'เครื่องคิดเลข', 1], ['boba', 'ชาไข่มุก', 1], ['brush', 'แปรงสีฟัน', 1], ['fish', 'ปลาทู', 1], ['pinwheel', 'กังหัน', 1], ['hammer', 'ค้อน', 2], ['reflex', 'ค้อนเคาะเข่า', 2], ['mic', 'ไมค์', 2], ['duck', 'เป็ดยาง', 2], ['balloon', 'ลูกโป่ง', 2], ['ball', 'ลูกบาส', 2], ['yarn', 'ไหมพรม', 2], ['phone', 'มือถือ', 2], ['gel', 'เจลล้างมือ', 2], ['film', 'ฟิล์ม', 3], ['tubes', 'หลอดเลือดเต็มแรค', 3], ['mortar', 'โกร่งบดยา', 3], ['lens', 'แว่นส่อง', 3], ['blood', 'ถุงเลือด', 3], ['bottle', 'ขวดนม', 3], ['drop', 'ยาหยอดตา', 3], ['gift', 'ของขวัญ', 3], ['parasol', 'ร่ม', 3], ['dumbbell', 'ดัมเบล', 4], ['megaphone', 'โทรโข่ง', 4], ['tube', 'กล้องส่อง', 4], ['walkie', 'วิทยุสื่อสาร', 4], ['flask', 'ขวดทดลอง', 4], ['drip', 'เสาน้ำเกลือ', 4], ['cane', 'ไม้เท้า', 4], ['mango', 'ตะกร้ามะม่วง', 5], ['pillow', 'หมอนหัวใจ', 5], ['baby', 'น้องแมว', 5]],
  mood: [['a', 'ปกติ', 0], ['b', 'ยิ้มแป้น', 0], ['c', 'ง่วง', 0], ['d', 'แสบ', 0], ['e', 'หน้านิ่ง', 0], ['f', 'ตาโต', 0], ['g', 'หลับ', 0], ['h', 'ดุ', 1]],
  bg: [['0', 'ฟ้า', 0], ['1', 'ชมพู', 0], ['2', 'เขียว', 0], ['3', 'เหลือง', 0], ['4', 'ม่วง', 0], ['5', 'กลางคืน', 1], ['6', 'ส้ม', 1], ['7', 'แดง', 2]],
};
WM.BGS = ['#a9c6ee', '#ffc6d9', '#b5e3c4', '#ffe39a', '#cdbdf2', '#26315f', '#ffb98a', '#f2919c'];
const MOOD = { a: ['open', 'w'], b: ['happy', 'open'], c: ['sleepy', 'flat'], d: ['open', 'smirk'], e: ['side', 'flat'], f: ['big', 'w'], g: ['shut', 'w'], h: ['angry', 'fang'] };
/** what is stored is seven short words: coat.hat.face.wear.prop.mood.bg. Anything unknown is simply left off */
WM.unlook = s => {
  const [coat, hat, face, wear, prop, mood, bg] = String(s || '').split('.'), ok = (k, v) => WM.CLOSET[k].some(q => q[0] === v) ? v : '';
  return { coat: WM.COATS[coat] ? coat : 'orange', hat: ok('hat', hat), face: ok('face', face), wear: ok('wear', wear), prop: ok('prop', prop), mood: MOOD[mood] ? mood : 'a', bg: ok('bg', bg) || '0' };
};
WM.pack7 = l => [l.coat, l.hat, l.face, l.wear, l.prop, l.mood, l.bg].join('.');
/** the options for WM.cat() */
WM.dress = (look, x) => { const l = typeof look === 'string' ? WM.unlook(look) : look, m = MOOD[l.mood], o = { coat: l.coat, eyes: m[0], mouth: m[1] }; if (l.hat) o.hat = l.hat; if (l.face) o.face = [l.face]; if (l.wear) o.wear = l.wear; if (l.wear === 'coat') o.scrub = 'teal'; if (l.prop) { o.prop = l.prop; if (['baby', 'mango', 'pillow'].includes(l.prop)) o.arms = false; else if (l.wear) o.armR = 1; } return Object.assign(o, x); };
WM.headOf = (look, x) => { const o = WM.dress(look, x); delete o.prop; delete o.wear; delete o.armR; delete o.arms; delete o.scrub; return WM.cat(Object.assign(o, { pose: 'head' })); };
/** a card for someone who has none yet */
WM.newCat = () => { const r = a => a[Math.random() * a.length | 0], free = k => r(WM.CLOSET[k].filter(q => !q[2]))[0]; return { nick: Math.random() * WM.NICKS.length | 0, tail: Math.random() * WM.TAILS.length | 0, org: '', yr: 0, look: WM.pack7({ coat: r(WM.STREET), hat: free('hat'), face: Math.random() < .5 ? '' : free('face'), wear: r(['blue', 'green', 'teal', 'pink', 'purple', 'navy', 'coat']), prop: free('prop'), mood: r(['a', 'b', 'c', 'd', 'f']), bg: r(['0', '1', '2', '3', '4']) }), fish: 0 }; };
})();
