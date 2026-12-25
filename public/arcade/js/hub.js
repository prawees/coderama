/* The corridor: pick a game, listen to the announcements, bother the cats. */
(() => {
const WM = window.WM, G = WM.G, C = G.C, K = C.K, cat = WM.cat;
/** #yon, #laimue, #khian, #chapo open a game; #laimue-<ink> opens someone else's handwriting; #duel-.. a challenge, #gang-.. a gang, #i-.. the menu, sent by a friend */
const parse = () => { const h = location.hash.slice(1), k = h.indexOf('-'); return k < 0 ? [h, ''] : [h.slice(0, k), h.slice(k + 1)]; };
const known = h => Object.keys(WM.scenes).includes(h);
WM.route = first => { const [h, arg] = parse(); if (h === 'i' && arg) { WM.guest(arg); WM.go('hub', '', first); try { history.replaceState(null, '', location.pathname + location.search); } catch (_) {} return; } WM.go(known(h) ? h : 'hub', arg, first); };
/* the phone's back button closes the share page first, and turns a run into a pause: strokes from the edge of the screen go back by accident */
addEventListener('hashchange', () => { const [h, arg] = parse(), to = h || 'hub'; if (h === 'i' && arg) return WM.route(); if (!known(to) || to === G.name && !arg) return; if (to === WM.below()) { if (WM.unshare()) { history.pushState(null, '', '#' + G.name); return; } WM.back(true); return; } if (to === 'hub' && (WM.unshare() || G.wait())) { history.pushState(null, '', '#' + G.name); return; } WM.go(to, arg); });

/* hospital loudspeaker. Add your own: one line each, deadpan, nobody gets hurt */
WM.NEWS = [
  'ใครลืมแมวไว้ที่ ER กรุณามารับด้วยค่ะ', 'ลิฟต์ตัวที่สองใช้ได้แล้ว ตัวที่หนึ่งเสียแทน', 'คุณหมอเจ้าของรองเท้าข้างซ้าย กรุณาติดต่อห้องผ่าตัด 3', 'กาแฟหน้าตึกหมดแล้วค่ะ ขอให้โชคดี',
  'แมวส้มไม่ใช่หมอ กรุณาอย่า consult น้องค่ะ', 'ใครหยิบหมอนไปจากห้องพักแพทย์ กล้องเห็นนะคะ', 'ใบแล็บที่คุณหมอหาอยู่ แมวนอนทับอยู่ค่ะ', 'ข้าวกล่องที่หายจากตู้เย็น เจ้าของรู้แล้วนะคะว่าใครกิน',
  'ปากกาที่ยืมไปเมื่อปี 1 คืนได้แล้วนะคะ', 'ประชุมบ่ายโมงเลื่อนเป็นบ่ายสอง แล้วก็เลื่อนเป็นพรุ่งนี้ค่ะ', 'ห้ามพูดว่า “เวรนี้เงียบจัง” ใครพูดต้องอยู่เวรแทนเพื่อน', 'น้องแมวบนเครื่องถ่ายเอกสาร ลงมาก่อนลูก', 'หยอกทุกแผนกเท่ากันนะคะ ตัวจริงใจดีกว่านี้เยอะ'];
/* and one for whoever is stuck here over the new year, Bangkok time */
const eve = new Date(Date.now() + 7 * 36e5), NEWYEAR = eve.getUTCMonth() === 11 ? eve.getUTCDate() > 19 : eve.getUTCMonth() === 0 && eve.getUTCDate() < 5;
if (NEWYEAR) WM.NEWS.push('ใครอยู่เวรปีใหม่ แมวอยู่เป็นเพื่อนนะคะ');
/* and on the night itself, six in the evening to six in the morning, fireworks over the town */
const PARTY = eve.getUTCMonth() === 11 ? eve.getUTCDate() === 31 && eve.getUTCHours() > 17 : eve.getUTCMonth() === 0 && eve.getUTCDate() === 1 && eve.getUTCHours() < 6;

/* the handwriting on the ลายมือหมอ banner: a real scrawl in whole pixels, in the order the pen goes. A few words, one after the other */
const notes = [], scribble = i => {
  const k = i % 4; if (notes[k]) return notes[k];
  const [w, seed, mess] = [['Losec', 3, .6], ['Amlodipine', 2, .5], ['Losec', 7, .6], ['Metformin', 6, .6]][k], it = WM.scrawl(w, seed, mess), z = Math.min(36 / it.w, 20 / it.h), P = [], seen = new Set();
  for (const s of it.s) for (let j = 1; j < s.length; j++) { const [a, b] = s[j - 1], [c, d] = s[j], n = Math.ceil(Math.hypot(c - a, d - b) * z * 2) || 1; for (let q = 0; q <= n; q++) { const x = Math.round((a + (c - a) * q / n) * z), y = Math.round((b + (d - b) * q / n) * z), id = x * 99 + y; if (!seen.has(id)) { seen.add(id); P.push([x, y]); } } }
  P.w = Math.round(it.w * z); P.h = Math.round(it.h * z); return notes[k] = P;
};

const GAMES = [
  { id: 'yon', g: 'yon', two: ['yon', 'hard'], th: 'โยนเคส', sub: ['consult ใครดี', 'แผนกไหนดี'], c: '#cf3d51', d: '#8f2436',
    /* two departments playing catch with the patient, who is having a lovely time */
    art: (x, y, t, w, h) => {
      const T = .95, n = Math.floor(t / T), f = t / T % 1, toR = n % 2 === 0, u = toR ? f : 1 - f, arc = 4 * f * (1 - f), rest = y + h - 20, up = Math.min(24, h - 34), give = (near, at) => Math.round(near ? (at < .12 ? 3 - at * 40 : at < .3 ? -2 : 0) : 0), L = WM.palms || (WM.palms = [WM.palm('manee', '#3fae9a', '#2b8577'), WM.palm('konja', '#f7f9ff', '#c8d1e6')]);
      const late = 1 - f, l = toR ? give(1, f) : late < .1 ? 2 : 0, r = toR ? (late < .1 ? 2 : 0) : give(1, f);
      G.img(L[0], x - 1, y + h - 15 + l); G.img(L[1], x + w - 23, y + h - 15 + r, { flip: true });
      G.img(cat({ coat: 'orange', pose: 'ball' }), x + 13 + (w - 26) * u - 13, rest - 13 - up * arc + (f < .1 || late < .1 ? 1 : 0), { r: (toR ? 1 : -1) * (f - .5) * 1.1 * arc });
    },
    stat: () => { const v = WM.save.get('yon'), r = WM.save.get('yonRun'), d = WM.day(); const t = WM.date(d), ok = v && v.day === d && `${v.marks.filter(m => m === 1).length}/12`; return ok ? [[`${t} ได้ ${ok}`, `คืนนี้ ${ok}`], 1] : r && r.day === d ? [`ค้างไว้ ${r.marks.length}/12`, 0] : [[`เวร ${t} มี 12 เคส`, `เวร ${t}`], 0]; } },
  { id: 'laimue', g: 'rd', two: ['rd', 'khian'], th: 'ลายมือหมอ', sub: ['อ่านให้ออกก่อนเช้า', 'อ่านออกไหม'], c: '#3572b6', d: '#1f4a7e',
    art: (x, y, t, w, h) => { G.box(x + 1, y + 7, 44, 47, '#fdfdf6', { lo: '#dfe0d2' }); G.rect(x + 2, y + 8, 42, 6, '#d5e6fa'); const n = Math.floor((t * 26) % 74), P = scribble(Math.max(0, Math.floor(t * 26 / 74))), oy = y + 15 + Math.round((Math.min(h, 54) - 16 - P.h) / 2), ox = x + 23 - (P.w >> 1); for (let i = 0; i < P.length * Math.min(1, n / 48); i++) G.rect(ox + P[i][0], oy + P[i][1], 1, 1, '#1c2f86'); G.img(cat({ coat: 'silver', face: ['glasses'], pose: 'head', eyes: n > 50 ? 'dizzy' : 'side', mouth: n > 50 ? 'o' : 'flat' }), x + w - 44, y + Math.min(11, h - 40)); },
    stat: () => { const v = WM.save.get('rd'), r = WM.save.get('rdRun'), d = WM.day(); return v && v.day === d ? [`คืนนี้ได้ ${v.pts}/100`, 1] : r && r.day === d ? [`ค้างไว้ ${r.got.length}/10`, 0] : ['คืนนี้มี 10 ใบ', 0]; } },
  { id: 'chapo', g: 'chapo', two: ['chapo', 'mini'], th: 'แมวเฉพาะทาง', sub: ['เราเป็นแมวแผนกไหน', 'เป็นแมวแผนกไหน', 'แมวแผนกไหน'], c: '#7a5ec2', d: '#4b368a',
    art: (x, y, t, w) => { const L = ['ortho', 'cardio', 'ped', 'uro', 'ob', 'gi', 'skin', 'prevent', 'surg', 'neuro'], n = L.length, i = Math.floor(t / 1.6) % n, f = Math.min(1, (t / 1.6 % 1) * 5), pop = id => { const c = WM.SPECS[id].cat; return cat(Object.assign({}, c)); }; G.img(pop(L[(i + 1) % n]), x + w - 49, y - 3); G.img(pop(L[i]), x - 1, y - 3 + (1 - G.ease.back(f)) * 14); },
    stat: () => { const n = Object.keys(WM.save.get('cats', {})).length, all = Object.keys(WM.SPECS).length; return n ? [`เจอแล้ว ${n}/${all} ตัว`, 1] : [`มีแมว ${all} ตัว`, 0]; } }];

WM.scenes.hub = () => {
  const s = { title: 'เวรแมว by Code Rama' }, born = G.t, order = WM.rng((Math.random() * 1e9) | 0).mix(WM.NEWS); if (NEWYEAR) order.unshift(...order.splice(order.findIndex(n => n.includes('ปีใหม่')), 1)); let credits = false, ask = false, walk = [], next = 0; const N = WM.net;
  /* cats that stroll past, now and then */
  s.update = dt => {
    N.sync(); if (G.t > next && walk.length < 3) { next = G.t + 2.6 + Math.random() * 3; const d = Math.random() < .5 ? 1 : -1, me = N.me(), L = (N.hi && N.hi.live || []).filter(p => !me || p.id !== me.id), p = L.length && Math.random() < .7 ? L[(Math.random() * L.length) | 0] : null, id = p ? 'p' + p.id : Object.keys(WM.SPECS)[(Math.random() * 12) | 0]; if (!walk.some(w => w.id === id)) walk.push({ id, d, c: p ? WM.dress(p.look) : WM.SPECS[id].cat, who: p, x: d > 0 ? -48 : G.W + 2, v: 17 + Math.random() * 16, hop: 0 }); }
    for (const w of walk) { w.x += w.d * w.v * dt; if (w.hop > 0) w.hop -= dt; } walk = walk.filter(w => w.x > -60 && w.x < G.W + 14); };
  const town = WM.rng(7), blocks = Array.from({ length: 14 }, (_, i) => ({ w: 13 + town() * 15 | 0, h: 16 + town() * 34 | 0, c: i % 3 ? '#1c2656' : '#222e66', seed: town() * 99 | 0 }));
  /* q = where the words under the logo go: no stars and no lit windows there */
  const sky = (base, y1, q) => {
    const W = G.W, dark = (x, y) => x > q[0] - 2 && x < q[2] && y > q[1] - 2 && y < q[3]; ['#0f1537', '#131b45', '#182153', '#1e2a63'].forEach((c, i) => G.rect(-9, i ? base * i / 4 : -9, W + 18, base / 4 + 10, c)); for (let i = 0; i < 34; i++) { const x = (i * 71 + 13) % W, y = (i * 37 + 5) % Math.max(20, base - 26); if (Math.sin(G.t * 1.6 + i * 2.1) > -.7 && !dark(x, y)) G.rect(x, y, 1, 1, i % 4 ? '#7f92dc' : '#fff'); }
    const mx = Math.round(W * .6), my = 13; for (const [r, c] of [[10, 'rgba(255,240,190,.12)'], [7, '#ffe9a8']]) for (let y = -r; y <= r; y++) { const h = Math.floor(Math.sqrt(r * r - y * y)); G.rect(mx - h, my + y, h * 2 + 1, 1, c); } G.rect(mx - 4, my - 3, 3, 2, '#e8cd86'); G.rect(mx + 2, my + 2, 2, 2, '#e8cd86');
    if (PARTY) for (let i = 0; i < 4; i++) {
      const c = G.t / 3.2 + i / 4, z = WM.rng(Math.floor(c) * 13 + i * 5 + 1), f = c % 1, bx = W * (i % 2 ? .52 + z() * .42 : .06 + z() * .42), by = 12 + z() * base * .4, col = ['#ffcf4a', '#ff8f9c', '#8fe3c8', '#9fc2ff'][z() * 4 | 0], dot = (x, y, n) => { if (y < base && !dark(x, y)) G.rect(x, y, n, n, col); };
      if (f < .3) { const y = base - (base - by) * G.ease.out(f / .3); dot(bx, y, 2); dot(bx, y + 4, 1); continue; }
      const u = (f - .3) / .7, r = 36 * G.ease.out(u); for (let k = 0; k < 40; k++) if (u < .6 || (k + Math.floor(G.t * 9)) % 3) { const a = k / 16 * 6.283 + (k > 15 ? .2 : 0), q = k < 16 ? 1 : k < 32 ? .7 : .35; dot(bx + Math.cos(a) * r * q, by + Math.sin(a) * r * q + u * u * 10, u < .7 ? 2 : 1); }
    }
    let x = -4; for (const b of blocks) { if (x > W) break; const y = base - b.h; G.rect(x, y, b.w, b.h + 4, b.c); if (b.seed % 3 === 0) G.rect(x + b.w / 2, y - 6, 1, 6, b.c); for (let j = 3; j < b.h; j += 5) for (let i = 3; i < b.w - 2; i += 4) if ((i * 7 + j * 5 + b.seed) % 11 < 4 && !dark(x + i, y + j)) G.rect(x + i, y + j, 2, 2, (i + j + b.seed) % 5 ? '#caa94f' : '#7fb7e8'); x += b.w + 2; }
    const px = W - 40, pc = '#10183e'; [[26, 0, 7], [20, 7, 6], [15, 13, 7], [11, 20, 7], [7, 27, 8], [5, 35, 8], [3, 43, 7], [1, 50, 8]].forEach(([w, y, h]) => G.rect(px - w / 2, base - y - h, w, h + 1, pc)); for (const d of [-19, 19]) [[7, 0, 9], [5, 9, 7], [3, 16, 6], [1, 22, 5]].forEach(([w, y, h]) => G.rect(px + d - w / 2, base - y - h, w, h + 1, pc));
    G.rect(-9, base, W + 18, y1 - base + 1, '#26336f'); for (let y = base + 10; y < y1 - 13; y += 14) G.rect(-9, y, W + 18, 1, '#223066'); G.rect(-9, base, W + 18, 2, '#3b4a8c'); G.rect(-9, y1 - 13, W + 18, 13, '#2f3d80'); G.rect(-9, y1 - 13, W + 18, 1, '#4b5cae');
  };
  /* the ways out: the full game this one was forked from, and everything else */
  const FULL = 'https://coderama.prawees.com', MORE = 'https://prawees.com';
  const leave = to => { if (window.claude) window.open(to, '_blank', 'noopener'); else location.href = to; };
  const fullDoor = (x, y, w, h) => {
    const dn = G.held('full') ? 2 : 0, q = G.g, t = G.t * 1.3 % 2; G.rect(x + 1, y + 4, w - 2, h, K); G.box(x, y + dn, w, h, '#f1f4fb', { hi: '#fff', lo: '#b9c4dd' });
    const L2 = ['จำลองทั้ง ER (อาจจะเยินหน่อยนะ :d)', '(อาจจะเยินหน่อยนะ :d)'], room = w - 51, pw = room < Math.max(G.tw('Code Rama ตัวเต็ม', 1), G.tw(L2[1], 0, G.sm)) ? 24 : 36, tx = x + pw + 9; q.save(); q.beginPath(); q.rect(x + 3, y + 3 + dn, pw, h - 7); q.clip(); G.rect(x + 3, y + 3 + dn, pw, h - 7, '#a9c6ee'); if (pw > 30) G.person(0, x - 2, y + 2 + dn + (t < .2 ? 1 : 0)); G.person(pw > 30 ? 10 : 0, x + (pw > 30 ? 14 : 3), y + 2 + dn + (t > 1 && t < 1.2 ? 1 : 0)); q.restore(); G.rect(x + pw + 3, y + 3 + dn, 1, h - 7, K);
    const ty = y + dn + Math.round(h / 2); G.txt('Code Rama ตัวเต็ม', tx, ty, { b: true, c: '#a83248' }); G.txt(L2.find(l => G.tw(l, 0, G.sm) <= x + w - 5 - tx) || L2[1], tx, ty + 11, { c: '#33406f', s: G.sm }); G.zone('full', x, y, w, h + 3, () => { ask = true; WM.A.sfx.bell(); });
  };
  /* my own card, top left: the way in for whoever has none yet */
  const chip = () => {
    const m = N.me(), u = G.held('me') ? 1 : 0; if (!m) { const t = 'ทำบัตรแมว', w = G.tw(t, 1) + 25, hop = G.calm ? 0 : Math.round(Math.abs(Math.sin(G.t * 3.2)) * -1.2); G.rect(5, 7, w - 2, 17, K); G.box(4, 4 + u + hop, w, 18, C.gold, { hi: '#fff0b3', lo: '#d6931c' }); G.box(8, 7 + u + hop, 11, 12, '#fff', { e: 0 }); G.rect(10, 9 + u + hop, 7, 2, '#c9304c'); G.rect(11, 12 + u + hop, 5, 4, '#a9c6ee'); G.txt(t, 23, 17 + u + hop, { b: true, c: K }); return G.zone('me', 0, 0, w + 10, 26, () => WM.peek('me', 'new.')); }
    const t = String(m.fish || 0), w = G.tw(t, 1) + 45; G.rect(5, 7, w - 2, 17, K); G.box(4, 4 + u, w, 18, '#fffdf4', { lo: '#d6cfb4' }); WM.headS(m.look, 16, 21 + u); G.rect(27, 5 + u, 1, 16, K); WM.drawIcon('fish', 37, 13 + u); G.txt(t, 47, 17 + u, { b: true, c: K }); G.zone('me', 0, 0, w + 10, 26, () => WM.peek('me'));
  };
  const cup = (x, y, w, h, t) => G.btn('board', x, y, w, h, '', () => WM.peek('board'), { skin: t ? 'gold' : 'white', icon: (X, Y) => { WM.drawIcon('cup', t ? X + 13 : X + w / 2, Y + h / 2); if (t) G.txt(t, X + 11 + w / 2, Y + h / 2 + 4, { al: 'c', b: true, c: K, s: G.tw(t, 1) > w - 26 ? G.sm : 1 }); } });
  /* what the loudspeaker knows from the office: who leads, which faculty is ahead, how many are up */
  const live = () => { const h = N.hi; if (!h || h.night !== WM.day()) return []; const L = []; for (const b of WM.BOARDS) { const f = h.tops && h.tops[b.g] && h.tops[b.g].first; if (f) L.push(`แมว${WM.nameOf(f)}${f.org ? ` จาก${WM.org(f.org).th}` : ''} ขึ้นที่ 1 ${b.th}คืนนี้ค่ะ`); } const p = h.piles && h.piles[0]; if (p && p.org) L.push(`สัปดาห์นี้${WM.org(p.org).th}กองปลาทูสูงที่สุด ${p.fish} ตัวแล้วค่ะ`); if (h.on > 1) L.push(`ตอนนี้มีแมวอยู่เวรด้วยกัน ${h.on} ตัวค่ะ`); return L; };
  s.draw = () => {
    const W = G.W, H = G.H, foot = 52, fh = 33, tight = H < 312, social = H >= 356 ? 28 : 0, top = tight ? 76 : 87, gap = Math.min(82, Math.max(47, Math.floor((H - top - fh - social - 80) / 3))), h = Math.min(74, gap - 5), end = top + gap * 3 + fh + social, spare = H - 18 - end, extra = Math.max(0, Math.floor((spare - 74) / 2)), y0 = top + extra, tall = spare - extra >= 66; const ty = (tight ? 21 : 24) + Math.round(extra * .5), LINE = 'อยู่เวรดึกกับแมวกันเถอะ', half = Math.ceil(G.tw(LINE, 1, G.sm) / 2) + 4; sky(y0 + 8, H - foot + 14, [W / 2 - half, ty + 38, W / 2 + half, ty + (tight ? 55 : 66)]); G.rect(-9, H - foot + 14, W + 18, 2, K); WM.floor(-9, H - foot + 16, W + 18, foot);
    /* title */
    const a = G.ease.back(G.cl((G.t - born) / .45)); const dip = Math.round((1 - a) * -50); WM.logo(W / 2, ty + dip); /* the shortest phones have one line for two texts, so they take turns */ const who = !tight || (G.t - born) % 8 < 3; if (who) G.txt('by Code Rama', W / 2, ty + (tight ? 49 : 48) + dip, { al: 'c', b: true, c: C.gold, o: '#131b45', s: G.sm }); if (!tight || !who) G.txt(LINE, W / 2, ty + (tight ? 49 : 60) + dip, { al: 'c', b: true, c: '#eef2ff', o: '#131b45', s: G.sm }); G.muteBtn(); chip(); cup(W - 48, 4, 20, 18);
    /* the three doors, each with the two stamps to be had behind it */
    const have = WM.stamps(), hi = N.hi && N.hi.night === WM.day() ? N.hi : null;
    GAMES.forEach((g, i) => {
      const p = G.ease.out(G.cl((G.t - born - .08 * i) / .35)), x = 6 + (1 - p) * (i % 2 ? 1 : -1) * W, y = y0 + i * gap, dn = G.held(g.id) ? 2 : 0, w = W - 12, aw = Math.min(82, w - 106), tx = x + aw + 8, side = 20; G.rect(x + 1, y + 4, w - 2, h, K); G.box(x, y + dn, w, h, g.c, { hi: 'rgba(255,255,255,.45)', lo: g.d });
      const q = G.g; q.save(); q.beginPath(); q.rect(x + 3, y + 3 + dn, aw, h - 7); q.clip(); G.rect(x + 3, y + 3 + dn, aw, h - 7, g.d); for (let j = 0; j < aw; j += 12) G.rect(x + 3 + j, y + 3 + dn, 6, h - 7, 'rgba(255,255,255,.06)'); g.art(x + 4, y + (h > 62 ? (h - 62) / 2 : (h - 62) * .12) + 3 + dn, G.t + i * .7, aw, h - 7 + (h > 62 ? 0 : Math.round((62 - h) * .12))); q.restore(); G.rect(x + aw + 3, y + 3 + dn, 1, h - 7, K);
      const tw = w - aw - 9 - side, lo = h < 46, yy = y + dn + (lo ? 14 : Math.round((h - 44) / 2) + 15), tk = G.tw(g.th, 1) > tw + 1 ? G.sm : 1; G.rect(x + aw + 4, yy - 14, w - aw - 7, 19, g.d); G.txt(g.th, tx, yy, { b: true, c: '#fff', sh: K, s: tk }); G.txt(g.sub.find(q => G.tw(q, 1, G.sm) <= tw) || g.sub[g.sub.length - 1], tx, yy + (lo ? 13 : 14), { b: true, c: '#fff', s: G.sm });
      /* how it stands: my rank, or who leads tonight, taking turns with what there is to do */
      let [st, on] = g.stat(), pic = 0; if (Array.isArray(st)) st = st.find(q => G.tw(q, 1, G.sm) + 8 <= tw) || st[st.length - 1]; const my = hi && hi.mine && hi.mine[g.g] && hi.mine[g.g].n, one = hi && hi.tops && hi.tops[g.g] && hi.tops[g.g].first; if (Math.floor((G.t - born) / 3.2 + i * .33) % 2 && (my || one)) { const t = my ? `อันดับ ${my.rank}` : `ที่ 1 ${WM.NICKS[one.nick]}`; if (G.tw(t, 1, G.sm) + 20 <= tw) { st = t; on = 1; pic = 11; } }
      const sy = yy + (lo ? 25 : 27); G.rect(tx - 1, sy - 9, G.tw(st, 1, G.sm) + 8 + pic, 12, on ? 'rgba(18,20,42,.62)' : C.gold); if (pic) WM.drawIcon('cup', tx + 6, sy - 3); G.txt(st, tx + 3 + pic, sy, { c: on ? '#ffe08a' : K, b: true, s: G.sm }); G.zone(g.id, x, y, w, h + 3, () => WM.go(g.id));
      g.two.forEach((k, j) => { const m = WM.MODES.find(q => q.k === k), cx = x + w - 13, cy = y + dn + Math.round(h * (j ? .73 : .27)), on = have.includes(k); WM.drawStamp(k, cx, cy, on, 8); G.zone('s' + k, cx - 11, cy - h * .23 - 2, 24, h * .46 + 3, () => WM.go(m.go)); });
    });
    const pf = G.ease.out(G.cl((G.t - born - .3) / .35)), y3 = y0 + 3 * gap, w2 = (W - 18) / 2; if (social) { const y = y3 + (1 - pf) * 90; const a = Math.round(w2 + 11), b = W - 18 - a; cup(6, y, a, 22, 'กระดานอันดับ'); G.btn('gang', 12 + a, y, b, 22, '', () => WM.peek('gang'), { skin: 'blue', icon: (X, Y) => { WM.drawIcon('gang', X + 13, Y + 11); G.txt('แก๊งเวร', X + b / 2 + 8, Y + 15, { al: 'c', b: true, c: '#fff' }); } }); } fullDoor(6, y3 + social + (1 - pf) * 90, W - 12, fh);
    /* cats on the floor, and what the loudspeaker has to say */
    const below = y3 + social + fh + 21, sink = Math.max(0, below - (H - 20 - (tall ? 54 : 34))), fy = H - 20 + sink; /* on a short screen the cats walk lower, so the sign above does not hide their eyes. On the shortest nothing but ears would be left of them */ if (sink < 15) for (const w of walk) { const up = w.hop > 0 ? Math.sin(w.hop / .45 * 3.14) * (tall ? 20 : 8) : Math.abs(Math.sin(G.t * 9 + w.v)) * 1.8, c = w.c, nm = w.who && WM.NICKS[w.who.nick]; G.img(cat(tall ? c : { coat: c.coat, hat: c.hat, face: c.face, eyes: c.eyes, mouth: c.mouth, pose: 'head' }), w.x, (tall ? fy - 61 : fy - 41) - up, { flip: w.d < 0 }); if (nm && tall) G.txt(nm, w.x + 23, fy - 57 - up, { al: 'c', b: true, c: '#fff', o: '#131b45', s: G.sm }); G.zone('w' + w.id, w.x + 6, fy - (tall ? 48 : 32), 34, tall ? 46 : 32, () => { w.hop = .45; WM.A.sfx.meow(.9 + Math.random() * .6, .7); G.pop(nm ? `${nm} ${w.who.org ? WM.org(w.who.org).short : ''}` : ['เมี้ยว', 'ว่าไง', 'ไม่ว่าง', 'ลงเวรแล้ว', 'ขอนอน'][(Math.random() * 5) | 0], G.cl(w.x + 23, 40, W - 40), fy - (tall ? 56 : 38), { l: nm ? 1.3 : .8 }); }); }
    /* everything else its maker has made, and the small print */
    const ms = 'โปรเจคอื่นๆ prawees.com', mw = G.tw(ms, 1, G.sm) + 17, mx = Math.round(W - 7 - mw), my = y3 + social + fh + 6 + (1 - pf) * 90, md = G.held('more') ? 1 : 0; G.box(mx, my + md, mw, 13, '#131b45', { hi: '#3b4a8c' }); G.txt(ms, mx + 5, my + 9 + md, { b: true, c: '#dfe6ff', s: G.sm }); for (let i = 0; i < 3; i++) for (const j of [-i, i]) G.rect(mx + mw - 6 - i, my + 6 + j + md, 1, 1, C.gold); G.zone('more', mx - 4, my - 4, mw + 8, 22, () => leave(MORE));
    const cd = G.held('cred') ? 1 : 0; G.box(7, my + cd, 15, 13, '#131b45', { hi: '#3b4a8c' }); G.rect(14, my + 3 + cd, 2, 2, '#dfe6ff'); G.rect(14, my + 6 + cd, 2, 5, '#dfe6ff'); G.zone('cred', 0, my - 5, 34, 24, () => { credits = true; });
    const k = Math.floor((G.t - born) / 7), L = live(), n = L.length && k % 2 ? L[(k >> 1) % L.length] : order[k % order.length], full = 'ประกาศ: ' + n, lw = G.tw(full), f = ((G.t - born) % 7) / 7; G.rect(-9, H - 18, W + 18, 27, '#12142a'); G.rect(-9, H - 19, W + 18, 1, K); G.txt(full, lw < W - 10 ? W / 2 - lw / 2 : W + 6 - f * (lw + W + 12), H - 5, { c: C.gold }); if (credits) about(); if (ask) warn();
  };
  const warn = () => {
    const W = G.W, H = G.H, w = W - 20, T = 'อันนี้จำลอง ER ทั้งเวรเลย คนไข้เป็นคนด้วย ไม่ใช่แมว (อาจจะเยินหน่อยนะ :d)', y = Math.round(H / 2 - 70); WM.dim(.76); G.zone('dim', 0, 0, W, H, () => { ask = false; });
    const h = WM.talk('ann', 'พี่แอน', T, y); G.btn('go', 10, y + h + 12, w, 30, 'ไปเยินกัน', () => { ask = false; leave(FULL); }, { main: true, skin: 'red' }); G.btn('stay', 10, y + h + 50, w, 24, 'ขออยู่กับแมวก่อน', () => { ask = false; WM.A.sfx.meow(1.1, .8); }, { skin: 'white', b: false });
  };
  const about = () => {
    /* a note from whoever made this, in their own words, and what everybody should know */
    const W = G.W, H = G.H, w = W - 12, k = H < 345 ? G.sm : 1, low = H < 330, lh = b => b || k === 1 ? 16 : 12, gap = low ? 4 : 7, B = [['ขอบคุณที่มาเล่นกันนะครับ', 0, 1], ['ขอให้คลายเบื่อในยามอยู่เวรได้', 0, 1], ['เกมตลก ไม่ใช่คำแนะนำทางการแพทย์', 1], ['คนไข้จริงไม่ใช่แมว ถามอาจารย์ก่อนเสมอ', 0], ['หยอกทุกแผนกเท่ากัน', 1], ['ไม่มีแมวตัวไหนเจ็บจริง ทุกตัวได้ขนมหลังถ่ายทำ', 0], ['ไม่เก็บชื่อจริง เบอร์ อีเมล', 1], ['ทำบัตรแล้ว ผลเกมกับลายมือจะขึ้นกระดาน ลบบัตรก็หายหมด', 0]].map(([t, b, me]) => [G.wrap(t, w - 12, b, b || me ? 1 : k), b, me]), h = B.reduce((q, [l, b, me]) => q + l.length * (me ? 16 : lh(b)) + (b ? gap : 0), 0) + (low ? 66 : 78), y = Math.max(3, Math.round((H - h) / 2));
    WM.dim(.72); G.zone('dim', 0, 0, W, H, () => { credits = false; }); G.box(6, y, w, h, '#fffdf4', { lo: '#e5dcc0', drop: true }); G.rect(7, y + 1, w - 2, 20, '#d5e6fa'); G.rect(7, y + 21, w - 2, 1, '#a9c6ee'); G.txt('สาสน์จากผู้จัดทำ', W / 2, y + 16, { al: 'c', b: true, c: '#c9304c' }); let yy = y + (low ? 26 : 30);
    for (const [l, b, me] of B) { if (b) yy += gap; G.lines(l, W / 2, Math.round(yy + (b || me || k === 1 ? 11 : 8)), me ? 16 : lh(b), { al: 'c', b: !!b, c: b ? '#214f86' : K, s: b || me ? 1 : k }); yy += l.length * (me ? 16 : lh(b)); }
    G.txt('- prawees -', W / 2, yy + (low ? 13 : 17), { al: 'c', b: true, c: '#c9304c' }); G.btn('ok', W / 2 - 40, y + h - 25, 80, 20, 'โอเค', () => { credits = false; }, { main: true });
  };
  s.key = k => { const g = GAMES[+k - 1]; if (g) { WM.go(g.id); return true; } if (k === 'Escape' && (credits || ask)) { credits = ask = false; return true; } };
  WM.A.music('hub'); return s;
};
})();
