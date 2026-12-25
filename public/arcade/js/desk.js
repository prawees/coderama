/* The front desk: small things every page uses to say how you stand. Icons, notes that drop in from the top, tonight's stamps, the strip with your rank
   under a result, the sign with the leader on every start page, and links for friends. */
(() => {
const WM = window.WM, G = WM.G, K = G.C.K, S = WM.save, N = WM.net, E = G.ease;

/* ---------- icons, drawn by hand like everything else ---------- */
const PAL = { K, W: '#ffffff', G: '#ffd24a', g: '#d6931c', L: '#fff0b3', S: '#dbe6f8', s: '#9fb4d8', B: '#4a7fc8', b: '#2c4f8f', Y: '#ffe27a', R: '#ff6b7f', r: '#c9304c', O: '#ff9a3d', o: '#d86a1a', D: '#5d6785', T: '#8a5a34', t: '#c58a4e', E: '#46b574', e: '#23754a', P: '#f29bb0' };
const ROWS = {
  cup: ['..KKKKKKK..', 'KKKLGGGgKKK', 'KgKLGGGgKgK', 'KgKLGGGgKgK', '.KKLGGGgKK.', '...KGGgK...', '....KgK....', '....KgK....', '...KGGgK...', '...KKKKK...'],
  fish: ['.....KKKKKK.....K', '...KKBBBBBBKK..KB', '..KBbBBbBBbBBKKBK', '.KWWBYYYYYYYBBBK.', 'KWKWSSSSSSSSSBBK.', '.KWWSSSSSSSSKKBBK', '..KKSSSSSSKK..KBK', '....KKKKKK.....K.'],
  fire: ['....R....', '...RR....', '...RRR.R.', '..ROORRR.', '.RROOORRR', '.ROOYOORR', '.ROYYYORR', '.RROYYOR.', '..RRRRR..'],
  loop: ['...WWWW..W', '..W....W.W', '.W......WW', 'W.....WWWW', 'W.........', '.........W', 'WWWW.....W', 'WW......W.', 'W.W....W..', 'W..WWWW...'],
  heart: ['.RR.RR.', 'RWRRRRR', 'RRRRRRR', '.RRRRR.', '..RRR..', '...R...'],
  lock: ['..KKK..', '.K...K.', '.K...K.', 'KKKKKKK', 'KGGGGgK', 'KGGKGgK', 'KGGKGgK', 'KKKKKKK'],
  flag: ['.K.......', '.KRRR.RR.', '.KRRRRRRr', '.KRRRRRRr', '.KRr.RRr.', '.K.......', '.K.......', 'KKK......'],
  gang: ['..KK...KK..', '.KGGK.KGGK.', '.KGGK.KGGK.', '..KK...KK..', '.KGGKKKGGK.', 'KGGGGKGGGGK', 'KGGGGKGGGGK', 'KKKKKKKKKKK'],
  gear: ['....KKK....', '.KK.KKK.KK.', '.KKKKKKKKK.', '..KKKKKKK..', 'KKKK...KKKK', 'KKKK...KKKK', 'KKKK...KKKK', '..KKKKKKK..', '.KKKKKKKKK.', '.KK.KKK.KK.', '....KKK....'],
  pen: ['......KKK.', '.....KPPPK', '....KSKPPK', '...KGGSKPK', '..KGGGGSK.', '.KGGGGGK..', 'KtGGGGK...', 'KttGGK....', 'KKtTK.....', 'KKKK......'],
  dice: ['..KKKKKKKKK..', '.KWWWWWWWWWK.', 'KWWWWWWWWWWWK', 'KWWKKWWWKKWWK', 'KWWKKWWWKKWWK', 'KWWWWWWWWWWWK', 'KWWWWWKWWWWWK', 'KWWWWWWWWWWWK', 'KWWKKWWWKKWWK', 'KWWKKWWWKKWWK', 'KWWWWWWWWWWWK', '.KSSSSSSSSSK.', '..KKKKKKKKK..'],
  /* what goes on the stamps: white shapes, 9x9 */
  yon: ['.WW...WW.', '.WW.W.WW.', '...WWW...', 'WW.WWW.WW', 'WW.....WW', '..WWWWW..', '.WWWWWWW.', '.WWWWWWW.', '..WW.WW..'],
  hard: ['....W....', '...WW....', '...WWW.W.', '..WWWW.WW', '.WWWWWWWW', '.WWW.WWWW', '.WW...WWW', '..WW..WW.', '...WWWW..'],
  rd: ['.....WWW.', '....W..WW', '...W....W', '..WW...W.', '.WWWW.W..', 'WWWWWW...', 'WWWWW....', 'WWWW.....', '.WW......'],
  khian: ['......WW.', '.....WWWW', '....W.WWW', '...WWW.W.', '..WWWWW..', '.WWWWW...', '.WWWW....', 'W.WW.....', 'WW.......'],
  mini: ['....WWW..', '...WWW...', '..WWW....', '.WWWWWW..', '....WWW..', '...WWW...', '..WWW....', '.WWW.....', '.W.......'],
  chapo: ['W.......W', 'WW.....WW', 'WWWWWWWWW', 'W.WWWWW.W', 'WWWWWWWWW', 'WWW.W.WWW', '.WWWWWWW.', '..WWWWW..', '.........'],
};
const made = {};
/** a small picture by name, as a canvas. c recolours the white ones */
WM.icon = (n, c) => { const k = n + (c || ''); if (made[k]) return made[k]; const R = ROWS[n], q = new WM.Px(Math.max(...R.map(r => r.length)), R.length); return made[k] = q.art(R, 0, 0, c ? Object.assign({}, PAL, { W: c }) : PAL).canvas(); };
/** draw one with its middle at (x, y) */
const icon = (n, x, y, c) => { const q = WM.icon(n, c); G.img(q, Math.round(x - q.width / 2), Math.round(y - q.height / 2)); };
WM.drawIcon = icon;
/** a player's head at half size, hat and all: the middle of the face at cx, the chin at y */
WM.headS = (look, cx, y, o) => G.img(WM.headOf(look, o), cx - 11.5, y - 22, { s: .5 });

/* ---------- the six things to do in a night ---------- */
/** k = the stamp, g = the boards that count for it, go = the page */
WM.MODES = [{ k: 'yon', th: 'โยนเคส', go: 'yon', c: '#cf3d51' }, { k: 'rd', th: 'ลายมือหมอ', go: 'laimue', c: '#3572b6' }, { k: 'chapo', th: 'แมวเฉพาะทาง', go: 'chapo', c: '#7a5ec2' }, { k: 'mini', th: 'มินิเกมรัวๆ', go: 'mini', c: '#d9762b' }, { k: 'hard', th: 'โหมดยากสุดสุด', go: 'hard', c: '#8a2440' }, { k: 'khian', th: 'ลายมือแมว', go: 'khian', c: '#2b8a7f' }];
const STAMP = { long: 'hard' };
/** a mode was finished tonight. Kept on the phone, so the stamps work without an office too */
WM.stamp = g => { const d = WM.day(), t = S.get('tonight') || {}, L = t.d === d ? t.L : [], k = STAMP[g] || g; if (!L.includes(k)) S.set('tonight', { d, L: L.concat(k) }); };
WM.stamps = () => { const d = WM.day(), t = S.get('tonight') || {}; return [...new Set([...(t.d === d ? t.L : []), ...(N.hi && N.hi.night === d && N.hi.stamps || [])])]; };
/** one round stamp, r = 8 or so. on: inked, off: an empty ring */
WM.drawStamp = (k, x, y, on, r = 8) => {
  const m = WM.MODES.find(q => q.k === k); if (!on) { G.disc(x, y, r, 'rgba(255,255,255,.88)'); for (let j = 0; j < 24; j++) if (j % 3) { const a = j / 24 * 6.283; G.rect(x + Math.cos(a) * r, y + Math.sin(a) * r, 1, 1, 'rgba(120,130,170,.75)'); } G.g.globalAlpha = .6; icon(k, x, y, '#7d8bb0'); G.g.globalAlpha = 1; return; }
  G.disc(x, y, r + 1, K); G.disc(x, y, r, m.c); for (let j = 0; j < 20; j++) { const a = j / 20 * 6.283; if (j % 2) G.rect(x + Math.cos(a) * (r - 1.6), y + Math.sin(a) * (r - 1.6), 1, 1, 'rgba(255,255,255,.6)'); } icon(k, x, y);
};
/** a tiny one, for lists: a dot in the colour of the game */
WM.drawStampS = (k, x, y, on) => { const m = WM.MODES.find(q => q.k === k); if (on) { G.disc(x, y, 5, K); G.disc(x, y, 4, m.c); G.rect(x - 2, y - 2, 2, 1, 'rgba(255,255,255,.75)'); } else { G.disc(x, y, 4, '#d5dcea'); G.disc(x, y, 3, '#eef1f7'); } };
/** what to play next: the first mode without a stamp tonight, other than the one just played. After reading, writing. null = all six are done */
WM.upNext = now => { const have = WM.stamps(); if (now === 'rd' && !have.includes('khian')) return WM.MODES.find(m => m.k === 'khian'); return WM.MODES.find(m => !have.includes(m.k) && m.k !== (STAMP[now] || now)) || null; };
/** the button at the foot of every result page: on to the next stamp */
WM.nextBtn = (now, x, y, w, h) => {
  const m = WM.upNext(now), n = WM.stamps().length; if (!m) return G.btn('next', x, y, w, h, 'ครบ 6 ตราแล้ว ไปดูบัตร', () => WM.go('me'), { skin: 'green', s: G.tw('ครบ 6 ตราแล้ว ไปดูบัตร', 1) > w - 12 ? G.sm : 1 });
  const t = 'ต่อ: ' + m.th, c = `${n}/6`, cw = G.tw(c, 1, G.sm) + 21, fit = G.tw(t, 1) <= w - cw - 14 ? 1 : G.sm;
  G.btn('next', x, y, w, h, '', () => WM.go(m.go), { skin: 'dark', icon: (X, Y) => { const mid = Y + Math.round(h / 2); G.txt(t, X + (w - cw) / 2 + 2, mid + (fit === 1 ? 4 : 3), { al: 'c', b: true, c: '#fff', s: fit }); G.rect(X + w - cw - 2, Y + 4, cw - 2, h - 8, '#1b2347'); WM.drawStamp(m.k, X + w - cw + 6, mid, true, 5); G.txt(c, X + w - 7, mid + 3, { al: 'r', b: true, c: '#ffe08a', s: G.sm }); } });
};

/** the foot of every result page: show it off or dare a friend, two small buttons of the game's own, and the way to the next stamp.
    at = WM.steps(since), d = when it comes in, dare = what to tell the friend. share and dare can also be [label, what it does]. a and b = [label, what it does, colour],
    next = [label, what it does] in place of the next stamp */
WM.FOOT = 92; let foot = null;   // when a result page was last on screen, and whether all of it has been
WM.foot = (g, at, d, { share, dare, a, b, next }) => {
  foot = { t: G.t, all: at(d + 1.3) >= 1 };
  const W = G.W, y = G.H - WM.FOOT + 3, half = (W - 22) / 2, small = (id, q, x) => G.btn(id, x, y + 35, half, 21, q[0], q[1], { skin: q[2] || 'white', b: q[2] === 'red', s: G.tw(q[0], q[2] === 'red') > half - 8 ? G.sm : 1 });
  WM.rise(at(d), () => { const q = Array.isArray(share) ? share : ['อวดผล', share], own = Array.isArray(dare); G.btn('share', 8, y, half, 28, q[0], q[1], { main: true, s: G.tw(q[0], 1) > half - 8 ? G.sm : 1 }); G.btn('dare', 14 + half, y, half, 28, own ? dare[0] : 'ท้าเพื่อน', own ? dare[1] : () => WM.dare(g, dare), { skin: 'red' }); }); WM.rise(at(d + .15), () => { small('fa', a, 8); small('fb', b, 14 + half); }); WM.rise(at(d + .3), () => next ? G.btn('next', 8, y + 62, W - 16, 23, next[0], next[1], { skin: 'gold', pulse: true, s: G.tw(next[0], 1) > W - 28 ? G.sm : 1 }) : WM.nextBtn(STAMP[g] || g, 8, y + 62, W - 16, 23));
};

/* ---------- notes that drop in from the top. They wait while a run is on, and on a result page until the result has been seen ---------- */
let line = [], now = null;
/** WM.toast('เลื่อนขั้นแล้ว', {icon: 'cup', head: a canvas, sfx}) */
WM.toast = (text, o = {}) => { if (line.length < 6 && !line.some(q => q.text === text)) line.push(Object.assign({ text, l: 1 + WM.readTime(text) * 1.15, t: 0 }, o)); };
G.top = dt => {
  const end = foot && G.t - foot.t < .1; if (!now && line.length && !G.wipe && !(end && !foot.all && !line[0].soon) && !(G.scene.timed && G.scene.timed()) && document.getElementById('sheet').hidden) { now = line.shift(); (now.sfx || WM.A.sfx.bell)(); } if (!now) return; now.t += dt || .016; const u = now.t, k = E.out(G.cl(u / .22)) * (1 - E.in(G.cl((u - now.l) / .22))); if (u > now.l + .25) { now = null; return; }
  const W = G.W, w = W - 16, pic = now.head || now.icon, tw = w - (pic ? 40 : 16), L = G.wrap(now.text, tw, 1), h = Math.max(pic ? 30 : 0, L.length * 16 + 10), y = Math.round(-h - 6 + (h + (end ? 8 : 34)) * k); G.box(8, y, w, h, now.bg || '#fffdf4', { lo: '#e5dcc0', drop: true });
  if (now.head) { const q = G.g; q.save(); q.beginPath(); q.rect(11, y + 3, 32, h - 6); q.clip(); G.img(now.head, 4, y + h - 47); q.restore(); } else if (now.icon) icon(now.icon, 27, y + h / 2);
  G.lines(L, pic ? 46 + tw / 2 - 3 : W / 2, y + Math.round((h - L.length * 16) / 2) + 12, 16, { al: 'c', b: true, c: K });
};
/* what the office has to tell */
N.won = (was, all) => { const a = WM.rankOf(was), b = WM.rankOf(all); if (b <= a) return; const n = Object.values(WM.CLOSET).flat().filter(q => q[2] > a && q[2] <= b).length; WM.toast('เลื่อนขั้นเป็น ' + WM.RANKS[b][1] + (n ? `\nได้ชุดใหม่ ${n} ชิ้น` : ''), { icon: 'cup', sfx: WM.A.sfx.fanfare }); };
N.gift = n => WM.toast(`ดวลจบ ได้ปลาทู ${n} ตัว`, { icon: 'fish', sfx: WM.A.sfx.coin });
/** somebody made a card through my link. The first one brings the hat */
N.friend = (n, first) => WM.toast(first ? 'เพื่อนมาจากลิงก์คุณ ได้ปลาทู 30 ตัว กับหมวกเข่งปลาทู' : `เพื่อนมาจากลิงก์คุณอีก ${n} ตัว ได้ปลาทูเพิ่ม`, { head: WM.headOf(N.me().look, { hat: 'pla', eyes: 'happy', mouth: 'open' }), sfx: WM.A.sfx.fanfare });
N.news = L => L.slice(0, 3).forEach(r => { const g = WM.boardOf(r.g).th; WM.toast(r.won < 0 ? `${WM.nameOf(r)} ชนะคุณใน${g}` : r.won > 0 ? `${WM.nameOf(r)} รับคำท้า${g} แต่คุณยังนำ` : `${WM.nameOf(r)} เสมอคุณใน${g}`, { head: WM.headOf(r.look), sfx: r.won < 0 ? WM.A.sfx.sad : WM.A.sfx.coin }); });

/* ---------- boards by name ---------- */
WM.BOARDS = [{ g: 'yon', th: 'โยนเคส', go: 'yon', c: '#cf3d51' }, { g: 'long', th: 'เวรยาว', go: 'yon', c: '#4a5fae' }, { g: 'hard', th: 'ยากสุดสุด', sh: 'ยากสุด', go: 'hard', c: '#8a2440' }, { g: 'chapo', th: 'สมุดแมว', go: 'chapo', c: '#7a5ec2' }, { g: 'rd', th: 'ลายมือหมอ', go: 'laimue', c: '#3572b6' }, { g: 'khian', th: 'ลายมือแมว', go: 'khian', c: '#2b8a7f' }, { g: 'mini', th: 'มินิเกม', sh: 'มินิ', go: 'mini', c: '#d9762b' }, { g: 'orgs', th: 'แข่งคณะ', sh: 'คณะ', go: 'me', c: '#3f6fb5' }];
WM.boardOf = g => WM.BOARDS.find(b => b.g === g) || WM.BOARDS[0];
/** a result in as few letters as possible: 10/12, 14 ตัว, 80 แต้ม */
WM.tally = (g, r) => g === 'yon' || g === 'khian' ? `${r.a}/${r.b || (g === 'yon' ? 12 : 5)}` : g === 'rd' ? `${r.a} แต้ม` : g === 'mini' ? `ชั้น ${r.a}` : `${r.a} ตัว`;
WM.secs = t => (t / 10).toFixed(t < 1000 ? 1 : 0) + ' วิ';

/** the strip under a result: where this run stands tonight, or what to do to get there. at = 0..1 while it comes in. Returns its height */
WM.slip = (g, y, at = 1) => {
  const h = 24, W = G.W, x = 8, w = W - 16, a = N.stand(g), me = N.me(); if (at <= 0) return h; let skin = '#1b2347', edge = '#5d70b8', go, body; const txt = (s, X, o) => G.txt(s, X, y + 15, Object.assign({ b: true, c: '#fff' }, o)), fit = (s, room) => G.tw(s, 1) <= room ? 1 : G.sm, arrow = c => { for (let i = 0; i < 4; i++) for (const j of [-i, i]) G.rect(x + w - 8 - i, y + 11 + j, 1, 1, c); };
  const say = (s, c = '#fff') => { const k = fit(s, w - 50), cup = G.tw(s, 1, k) <= w - 42; if (cup) icon('cup', x + 15, y + 11); G.txt(s, x + w / 2 + (cup ? 6 : 0), y + (k === 1 ? 16 : 15), { al: 'c', b: true, c, s: k }); };
  if (!N.on) { body = () => { say(['กระดานเปิดที่ ', 'เปิดที่ ', ''].map(t => t + WM.SITE.name).find(t => G.tw(t, 1, G.sm) <= w - 8) || WM.SITE.name, '#dfe6ff'); }; go = () => WM.peek('board', g); }
  else if (!me) { skin = '#ffcf4a'; edge = '#fff0b3'; body = () => { say('ทำบัตรแมว ขึ้นกระดานอันดับ', K); arrow(K); }; go = () => WM.peek('me', 'new.' + g); }
  else if (!a && N.hi && !N.busy && !N.due(g)) { body = () => { say('ดูกระดานอันดับคืนนี้', '#ffe08a'); arrow('#ffd24a'); }; go = () => WM.peek('board', g); }
  else if (!a) { const off = !N.busy && N.ok === false; body = () => { say(off ? 'เน็ตหลุด เดี๋ยวส่งผลให้เอง' : 'กำลังส่งผลขึ้นกระดาน' + '.'.repeat(1 + Math.floor(G.t * 3) % 3), '#dfe6ff'); }; go = () => { off ? N.sync(true) : WM.peek('board', g); }; }
  else {
    const u = G.cl((Date.now() - a.at) / 700), n = Math.max(a.rank, Math.round(a.of - (a.of - a.rank) * E.out(u))), t1 = `อันดับ ${n}`, t2 = `จาก ${a.of} ตัว`, got = a.got; edge = '#ffd24a';
    body = () => { icon('cup', x + 15, y + 11); let X = x + 25; txt(t1, X, { c: '#ffd24a' }); X += G.tw(t1, 1) + 5; if (X + G.tw(t2, 1, G.sm) < x + w - (got ? 62 : 16)) G.txt(t2, X, y + 14, { b: true, c: '#dfe6ff', s: G.sm }); if (got) { G.txt('+' + got, x + w - 35, y + 15, { al: 'r', b: true, c: '#8df0b4' }); icon('fish', x + w - 25, y + 11); } arrow('#ffd24a'); }; go = () => WM.peek('board', g);
  }
  WM.rise(at, () => { const d = G.held('slip') ? 1 : 0; G.rect(x + 1, y + 3, w - 2, h - 3, K); G.g.save(); G.g.translate(0, d); G.box(x, y, w, h - 2, skin, { hi: edge }); body(); G.g.restore(); G.zone('slip', x, y - 1, w, h + 1, go); }, 30); return h;
};

/** a small trophy beside the sound button, for a page without room for a strip */
WM.cupBtn = g => G.btn('board', G.W - 48, 4, 20, 18, '', () => WM.peek('board', g), { skin: 'gold', icon: (x, y) => icon('cup', x + 10, y + 9) });

/** the sign in the top bar of a start page: who leads tonight, or how you did. A tap opens the board */
WM.sign = g => {
  const W = G.W, hi = N.hi && N.hi.night === WM.day() ? N.hi : null, my = hi && hi.mine && hi.mine[g] && hi.mine[g].n, top = hi && hi.tops && hi.tops[g], one = top && top.first, room = W - 60; let s = 'กระดานอันดับ', c = '#ffe08a';
  if (my) s = `คืนนี้อันดับ ${my.rank} จาก ${my.of}`; else if (one) s = WM.fitName(one, room - 26, G.sm, 'ที่ 1 ', ' ' + WM.tally(g, one))[0]; else if (hi) s = 'คืนนี้ที่ 1 ยังว่าง';
  const w = Math.min(room, Math.ceil(G.tw(s, 1, G.sm)) + 26), x = Math.round((W - w) / 2), d = G.held('sign') ? 1 : 0; G.rect(x + 1, 7, w - 2, 16, K); G.box(x, 4 + d, w, 16, '#1b2347', { hi: '#ffd24a' }); icon('cup', x + 11, 12 + d); G.txt(s, x + 20, 15 + d, { b: true, c, s: G.sm }); G.zone('sign', x - 2, 0, w + 4, 25, () => WM.peek('board', g));
};

/* ---------- links for friends ---------- */
const finger = matchMedia('(pointer: coarse)').matches;
/** hand a link to the phone's own share menu, or copy it where there is none. Says so either way */
WM.invite = async (text, hash) => {
  const t = text + '\n' + WM.link(hash); if (finger && navigator.share && !window.claude) { try { await navigator.share({ text: t }); return true; } catch (e) { if (e && e.name === 'AbortError') return false; } }
  const ok = await WM.copy(t); WM.toast(ok ? 'คัดลอกแล้ว เอาไปแปะในแชตได้เลย' : 'เครื่องนี้คัดลอกไม่ได้', { soon: 1, icon: 'heart', sfx: ok ? WM.A.sfx.coin : WM.A.sfx.bad }); return ok;
};
/** dare a friend to beat this run. It has to be on the board first, because the link points there */
WM.dare = (g, what) => {
  const me = N.me(), a = N.stand(g); if (!N.on) return WM.toast('ท้าเพื่อนได้ที่เว็บเวรแมว', { soon: 1, icon: 'flag' }); if (!me) { WM.peek('me', 'new.' + g); WM.toast('ทำบัตรก่อน เพื่อนจะได้รู้ว่าใครท้า', { icon: 'flag' }); return; } if (!me.id || !a) { N.sync(true); return WM.toast(N.ok === false ? 'เน็ตหลุด ลองอีกทีนะ' : 'แป๊บนึง กำลังส่งผลขึ้นกระดาน', { soon: 1, icon: 'flag' }); }
  return WM.invite(`${WM.nameOf(me)} ท้าคุณ! ${what}`, `duel-${g}.${a.night}.${me.id}`);
};

/* ---------- a run as a string, so that a friend can race it later ---------- */
const AB = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
/** [[tenths of a second since the start, how it went 0-7], ...] <-> two letters each: how long this one took (up to 51 s) and how it went */
WM.tape = {
  pack: L => { let last = 0; return L.slice(0, 300).map(([t, m]) => { const v = G.cl(Math.round(t) - last, 0, 511) << 3 | m; last = Math.round(t); return AB[v >> 6] + AB[v & 63]; }).join(''); },
  read: s => { const L = []; let t = 0; for (let i = 0; i + 1 < (s || '').length; i += 2) { const v = AB.indexOf(s[i]) << 6 | AB.indexOf(s[i + 1]); t += v >> 3; L.push([t, v & 7]); } return L; },
};
})();
