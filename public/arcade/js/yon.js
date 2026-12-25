/* โยนเคส: fling each patient cat to the right department before they give up waiting, or let the ER cat deal with it.
   Daily = 12 cases, the same for everyone. Long shift = endless, three slaps and you are out. The hardest mode lives in js/hard.js. */
(() => {
const WM = window.WM, G = WM.G, C = G.C, K = C.K, E = G.ease, D = WM.DEPTS, PU = WM.punch;
const GUEST = ['skin', 'ent', 'eye', 'psy'], HOME_SLOTS = { LT: 'ortho', RT: 'ob', RB: 'ped', LM: 'med', RM: 'surg', UP: 'er', DN: 'home' };
const KEYS = { KeyQ: 'LT', KeyA: 'LM', KeyZ: 'LB', KeyE: 'RT', KeyD: 'RM', KeyC: 'RB', KeyW: 'UP', KeyX: 'DN', KeyS: 'DN', ArrowUp: 'UP', ArrowDown: 'DN', ArrowLeft: 'LM', ArrowRight: 'RM', Numpad7: 'LT', Numpad4: 'LM', Numpad1: 'LB', Numpad9: 'RT', Numpad6: 'RM', Numpad3: 'RB', Numpad8: 'UP', Numpad2: 'DN' };
const HINT = { LT: 'Q', LM: 'A', LB: 'Z', RT: 'E', RM: 'D', RB: 'C', UP: 'W', DN: 'X' }, mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
/* ---------- shared with js/hard.js ---------- */
const headOf = (d, st) => WM.cat(Object.assign({ pose: 'head', eyes: 'open', mouth: 'flat' }, D[d].cat, st)), nameOf = (d, hard) => hard && D[d].long || D[d].th;
/** a department on its feet: the same cat in its coat (the guard in his uniform), as angry as it gets */
const onFeet = (d, st) => { const q = (WM.SPECS[d === 'psy' ? 'psych' : d] || {}).cat || {}; return Object.assign({ eyes: 'angry', mouth: 'fang' }, D[d].cat, d === 'home' ? { wear: 'navy' } : { wear: 'coat', scrub: q.wear === 'coat' ? q.scrub : q.wear || 'blue' }, st); };
/** why department d sends case c back: the n-th of its lines that is true for this patient */
const refuse = (d, c, n) => { const q = D[d], t = `${c.q} ${c.dx} ${c.why}`, L = q.no.filter(s => !s.endsWith('*') || !new RegExp(q.but).test(t)); return L[n % L.length].replace('*', ''); };
/** coloured department label followed by the diagnosis. Where even the small letters are too wide, it takes two lines, or less room around it if it is one word */
const tag = (c, x, y, ink) => { const n = nameOf(c.to, c.hard), dw = G.tw(c.dx, ink !== K), free = G.W - x - (c.m === undefined ? 26 : 46), k = dw > free - G.tw(n, 1) ? G.sm : 1, m = dw * k > free - G.tw(n, 1) ? G.sm : 1, room = free - G.tw(n, 1, m), tight = m < 1 && dw * k > room, L = tight ? G.wrap(c.dx, room / k, ink !== K) : [c.dx], air = tight && L.length < 2 ? 2 : 4, tw = Math.ceil(G.tw(n, 1, m)) + air * 2; G.rect(x, y, tw, 18, D[c.to].c); G.txt(n, x + air, y + (m < 1 ? 12 : 13), { b: true, o: K, s: m }); L.forEach((l, i) => G.txt(l, x + tw + (tight ? 3 : 5), y + (L.length > 1 ? 8 + i * 9 : 13), { c: ink, b: ink !== K, s: k })); };
/** how a case ended: m = 1 right, 0 slapped, 2 it got tired of waiting */
const tile = (x, y, m) => { G.box(x, y, 18, 18, m === 1 ? '#46b574' : m === 2 ? '#f0a02e' : C.red, { hi: '#ffffff88' }); if (m === 1) { for (let j = 0; j < 3; j++) G.rect(x + 5 + j, y + 9 + j, 2, 2, '#fff'); for (let j = 0; j < 5; j++) G.rect(x + 8 + j, y + 10 - j, 2, 2, '#fff'); } else if (m === 2) { G.rect(x + 8, y + 5, 2, 5, '#fff'); G.rect(x + 8, y + 9, 5, 2, '#fff'); } else WM.paw(x + 3, y + 4, '#fff'); };
/** every case of a run with one fact each, the ones that went wrong first */
const sorted = L => [...L.filter(c => c.m !== 1), ...L.filter(c => c.m === 1)];
/** page counts from 1, go(n) turns to the page that starts at item n - 1, go(0) leaves */
const missPage = (L, page, go) => {
  const W = G.W, H = G.H; let y = 30, k = page - 1, n = 0; G.txt(L[k].m === 1 ? 'เคสที่ถูก' : 'เคสที่พลาด', W / 2, 19, { al: 'c', b: true, c: C.gold });
  for (; k < L.length; k++) { const c = L[k], a = G.wrap(c.q, W - 28), b = G.wrap(c.why, W - 28), ga = G.grow(a, 18), h = a.length * 18 + ga + b.length * 16 + G.grow(b, 16) + 35; if (n && y + h > H - 36) break; G.box(6, y, W - 12, h, '#fffdf4', { lo: '#e5dcc0' }); G.lines(a, 14, y + 17, 18, { c: '#5d6684' }); const yy = y + a.length * 18 + ga + 6; tag(c, 13, yy, K); if (c.m !== undefined) tile(W - 27, yy, c.m); G.lines(b, 14, yy + 32, 16, { c: '#29366f' }); y += h + 5; n++; }
  const more = k < L.length; G.btn('back', 8, H - 29, more ? (W - 22) / 2 : W - 16, 22, 'กลับ', () => go(0), { skin: 'dark', b: false, main: !more }); if (more) G.btn('more', 14 + (W - 22) / 2, H - 29, (W - 22) / 2, 22, 'ต่อไป', () => go(k + 1), { main: true });
};
/** share card: the department that slapped you most */
const hater = (d, hard) => {
  G.box(8, 149, 164, 100, '#fffdf4', { lo: '#e5dcc0' }); G.g.save(); G.g.beginPath(); G.g.rect(9, 150, 162, 97); G.g.clip();
  if (d) { G.img(headOf(d, { eyes: 'angry', mouth: 'fang' }), 1, 158, { s: 2 }); G.txt('แผนกที่ไม่อยากเห็นหน้าเรา', 90, 162, { al: 'c', c: K, s: G.sm }); const n = nameOf(d, hard), low = /[ุู]/.test(n), k = Math.min(G.snug(n, true, 76), low && /[ิ-ื][่-๋]/.test(n) ? 4 / 3 : 2), by = low ? 204 : 200; G.txt(n, 131, 186 + Math.round((k - 1) * 6), { al: 'c', b: true, s: k, c: D[d].d }); G.bubble(D[d].no[0].replace('*', ''), 94, by, 74, { c: C.red2, b: true, s: G.sm }); for (let j = 0; j < 5; j++) { G.rect(89 + j, by + 12 - j, 6 - j, 1, K); G.rect(89 + j, by + 12 + j, 6 - j, 1, K); G.rect(90 + j, by + 13 - j, 6, Math.max(0, 2 * j - 1), '#fff'); } }
  else { G.img(WM.cat({ coat: 'orange', eyes: 'happy', mouth: 'open', hat: 'crown', wear: 'coat', armL: 1, armR: 1 }), 44, 160, { s: 2 }); G.txt('ไม่โดนตบเลยสักที', 90, 165, { al: 'c', b: true, c: '#23754a' }); }
  G.g.restore();
};
/** what the button to the answers says, in a button w wide */
const missed = (n, w) => { const t = `ดูที่พลาด (${n})`; return !n ? 'ดูเฉลย' : G.tw(t) <= w - 9 ? t : `ที่พลาด (${n})`; };
/** the case out of L that this phone has not shown for longest, and never one of `no`, the cases of this run: the endless modes start with
    new ones every time. Only a short fingerprint of each case is kept */
const print = s => { let h = 7; for (const c of s) h = Math.imul(h, 31) + c.charCodeAt(0) | 0; return (h >>> 0).toString(36); };
const unseen = (L, no) => {
  const S = WM.save.get('seen') || [], age = new Map(S.map((k, i) => [k, i])), P = L.filter(c => !no.includes(c.q)), M = (P.length ? P : L).map(c => [c, age.get(print(c.q))]), F = M.filter(q => q[1] === undefined), Q = F.length ? F : M.sort((a, b) => a[1] - b[1]).slice(0, Math.ceil(M.length / 3));
  const c = Q[(Math.random() * Q.length) | 0][0], k = print(c.q); WM.save.set('seen', [...S.filter(x => x !== k), k].slice(-400)); return c;
};
WM.toss = { headOf, nameOf, onFeet, refuse, tag, missPage, missed, hater, sorted, unseen };

/* ---------- picking cases ---------- */
/* the big departments also see the patients of their services (data/wards.js): in these shifts a heart case goes to เมด */
const POOL = {}, big = d => D[d].hard ? null : D[d].base || d;
for (const d in WM.CASES) { const b = big(d); if (b) (POOL[b] = POOL[b] || []).push(...WM.CASES[d].map(c => Object.assign({}, c, { to: b, ok: [...new Set((c.ok || []).map(big))].filter(k => k && k !== b) }))); }
/** the shift for a given day, the same for everyone. Replays the calendar from day 1 so each department always serves the case it has not used for longest */
const daily = WM.yonDaily = day => {
  const last = {}; let shift;
  for (let d = 1; d <= Math.max(1, day); d++) {
    const r = WM.rng(d * 7919 + 13), guest = GUEST[(d - 1) % 4], corner = r.mix(['ortho', 'ob', 'ped', guest]);
    const add = (to, easy) => { const E = POOL[to].filter(c => c.easy && last[c.q] !== d), L = easy && E.length ? E : POOL[to].filter(c => last[c.q] !== d), old = Math.min(...L.map(c => last[c.q] || 0)), c = r.pick(L.filter(c => (last[c.q] || 0) === old)); last[c.q] = d; return Object.assign({ coat: r.pick(WM.STREET) }, c); };
    const list = [...corner.slice(0, 3).map(k => add(k, true)), ...r.mix(['med', 'surg', 'home']).map(k => add(k)), add('er', true), ...r.mix(['er', 'er', corner[3], ...r.mix(['med', 'surg', 'ob', 'ped', 'ortho', guest, 'home']).slice(0, 2)]).map(k => add(k))];
    shift = { guest, list };
  }
  return shift;
};
const RANK = [[12, 'อินเทิร์นในตำนาน', 'ถูกหมดเลยค่ะ ขอเบอร์ไว้ consult บ้างนะคะ'], [10, 'พยาบาลไว้ใจ', 'ดีมากค่ะ แทบไม่ต้องโทรไปขอโทษใครเลย'], [7, 'พอฝากเวรได้', 'โอเคค่ะ มีบ่นมาแค่ไม่กี่แผนก'], [4, 'โดนโทรตามทั้งคืน', 'โทรศัพท์ดังไม่หยุดเลยนะคะคืนนี้'], [0, 'คนไข้เดินไปเองไวกว่า', 'พักก่อนนะคะ เดี๋ยวให้ป้ายบอกทางทำงานแทน']];
const rank = n => RANK.find(r => n >= r[0]);

/* arg = {duel}: a friend's shift to beat. The same twelve cases as theirs, or the long shift */
WM.scenes.yon = arg => {
  const duel = arg && arg.duel || null, race = duel && duel.g === 'long' ? 'endless' : 'daily', day = duel && race === 'daily' ? duel.night : WM.day(), old = day !== WM.day(), saved = WM.save.get('yon'), done = saved && saved.day === day && !(duel && race === 'endless') ? saved : null, today = daily(day), left12 = () => { const r = WM.save.get('yonRun'); return r && r.day === day && !old && r.marks.length ? r : null; };   // a shift that was left half way
  let mode = 'daily', phase = done && duel ? 'end' : 'intro', slots = {}, open = [], shut = {}, i = 0, marks = [], hate = {}, miss = [], used = 0, combo = 0, lives = 3, recent = [], rnd = Math.random;
  let cs = null, pt = null, left = 0, full = 1, t = 0, since = G.t, target = null, wrong = null, drag = false, aim = null, card = null, log = [], arm = null, self = null, mood = {}, page = 0, res = done && duel ? done : null, teach = false, quip = 0, banner = null, wake = -1, tape = [], rival = null; const foe = duel && WM.rival(duel, m => m === 1 ? 1 : 0);
  const look = (extra, pose) => WM.cat(Object.assign({ coat: cs.coat, eyes: 'open', mouth: 'flat' }, cs.look, extra, pose && { pose }));

  const SIGN = 1.3, HATER = { daily: 1.3, endless: .8 };   // how long a sign across the floor stays up, and when the angriest cat walks into the result page

  /* ---------- layout ---------- */
  const geo = () => {
    const W = G.W, H = G.H, y0 = 96, sw = Math.max(56, Math.min(74, Math.floor(W * .312))), rh = Math.floor((H - y0 - 2) / 3), sh = Math.min(76, rh - 4), mid = Math.round((y0 + 46 + H - 34) / 2) + 2, at = {};
    ['T', 'M', 'B'].forEach((r, j) => { at['L' + r] = { x: 2, y: y0 + j * rh, w: sw, h: sh }; at['R' + r] = { x: W - sw - 2, y: y0 + j * rh, w: sw, h: sh }; });
    const lw = Math.min(78, W - 2 * sw - 10); at.UP = { x: (W - lw) / 2, y: y0, w: lw, h: 56 }; at.DN = { x: (W - lw) / 2, y: H - 34, w: lw, h: 34 };
    for (const k in at) { const a = at[k]; a.cx = a.x + a.w / 2; a.cy = a.y + (k === 'UP' ? 30 : k === 'DN' ? 16 : a.h * .5); a.dir = k[0] === 'L' ? 1 : k[0] === 'R' ? -1 : 0; const e = a.dir > 0 ? a.x + a.w : a.x, c = a.y + a.h - 20; Object.assign(a, k === 'UP' ? { C: [a.cx - 6, a.y + a.h - 20], P: [a.cx + 6, a.y + a.h + 26], T: [a.cx + 8, a.y + a.h + 22], O: { back: 2.5, lean: 0, rest: 44 } } : k === 'DN' ? { C: [a.cx - 16, a.y + 11], P: [a.cx + 22, a.y - 24], T: [a.cx + 24, a.y - 22], O: { rest: 43 } } : { C: [a.cx, a.y + a.h - 22], P: [e + a.dir * 24, c - 13], T: [e + a.dir * 30, c - 9] }); }
    return { at, mid, cx: W / 2, y0 };
  };
  const slotOf = d => Object.keys(slots).find(k => slots[k] === d);
  const aimAt = (dx, dy) => { const g = geo(), a = Math.atan2(dy, dx); let best = null, bd = 9; for (const k of open) { const p = g.at[k], q = Math.abs(Math.atan2(Math.sin(a - Math.atan2(p.cy - g.mid, p.cx - g.cx)), Math.cos(a - Math.atan2(p.cy - g.mid, p.cx - g.cx)))); if (q < bd) { bd = q; best = k; } } return best; };

  /* ---------- flow ---------- */
  const unlock = keys => { const fresh = keys.filter(k => !open.includes(k)); fresh.forEach(k => { shut[k] = 0; }); open = keys; if (fresh.length) WM.A.sfx.open(); return fresh; };
  const begin = (m, r) => {
    mode = m; i = 0; marks = []; hate = {}; miss = []; log = []; used = 0; tape = []; rival = duel && race === m ? WM.rival(duel, k => k === 1 ? 1 : 0) : null; combo = 0; lives = 3; recent = []; open = []; shut = {}; mood = {}; res = null; card = null; arm = null; self = null; page = 0;
    slots = Object.assign({ LB: today.guest }, HOME_SLOTS); teach = m === 'daily' && !WM.save.get('yonSeen') && 'toss'; rnd = Math.random;
    if (r) { marks = r.marks.slice(); miss = r.miss.slice(); hate = Object.assign({}, r.hate); used = r.used; i = marks.length; tape = r.tape ? r.tape.slice() : marks.map((k, j) => [used * 10 * (j + 1) / marks.length, k]); }
    if (m === 'endless') reshuffle(); unlock(m === 'endless' || i > 6 ? ['LT', 'RT', 'LB', 'RB', 'LM', 'RM', 'UP', 'DN'] : i > 3 ? ['LT', 'RT', 'LB', 'RB', 'LM', 'RM', 'DN'] : ['LT', 'RT', 'LB', 'RB']);
    if (m === 'endless') banner = { s: 'โดนตบ 3 ที จบ', t: G.t }; WM.A.music('rush'); WM.A.rate = 1; next();
  };
  const reshuffle = () => { const r = WM.rng((Math.random() * 1e9) | 0), six = r.mix(['ortho', 'ob', 'ped', 'med', 'surg', ...GUEST]).slice(0, 6); slots = { UP: 'er', DN: 'home' };['LT', 'RT', 'LB', 'RB', 'LM', 'RM'].forEach((k, j) => { slots[k] = six[j]; shut[k] = 0; }); };
  const next = () => {
    if (mode === 'daily') {
      if (i >= 12) return finish(); if (i === 3) { unlock(['LT', 'RT', 'LB', 'RB', 'LM', 'RM', 'DN']); banner = { s: 'เปิดครบทุกแผนก', t: G.t }; } if (i === 6) { unlock(['LT', 'RT', 'LB', 'RB', 'LM', 'RM', 'DN', 'UP']); banner = { s: 'แมว ER ตื่นแล้ว!', t: G.t, c: '#ff8f9c' }; WM.A.sfx.meow(.8, 1.1); if (!WM.save.get('yonER')) teach = 'er'; }
      cs = today.list[i]; full = [12, 10, 10, 9, 9, 9, 10, 8, 8, 8, 8, 8][i];
    } else {
      if (lives <= 0) return finish(); if (i && i % 10 === 0) { reshuffle(); WM.A.sfx.open(); banner = { s: 'แผนกสลับที่!', t: G.t }; }
      const c = Object.assign({}, unseen(POOL[slots[open[(Math.random() * open.length) | 0]]], recent));
      recent.push(c.q); if (recent.length > 60) recent.shift(); cs = Object.assign(c, { coat: WM.STREET[(Math.random() * WM.STREET.length) | 0] }); full = Math.max(3.6, 8 - i * .11); WM.A.rate = Math.min(1.35, 1 + i * .008);
    }
    left = full; phase = 'enter'; t = 0; card = null; self = null; target = null; drag = false; aim = null; const g = geo(); pt = { x: g.cx, y: g.mid, r: 0, k: 1, sx: 1, sy: 1 }; WM.say(cs.q);
  };
  const toss = k => { if (!open.includes(k) || (phase !== 'play' && phase !== 'enter')) return; target = k; phase = 'fly'; t = 0; pt.x0 = pt.x; pt.y0 = pt.y; aim = null; drag = false; if (teach) { WM.save.set(teach === 'er' ? 'yonER' : 'yonSeen', 1); teach = false; } pt.no = !right().includes(slots[k]); WM.A.sfx.whoosh(); };
  const right = () => [cs.to].concat(cs.ok || []);
  /* one case is over: 1 right, 0 slapped, 2 waited too long. The day's shift is kept after every one of them, so it can be left and picked up again */
  const mark = m => { marks.push(m); tape.push([used * 10, m]); log.push(Object.assign({ m }, cs)); if (mode === 'daily' && !old) WM.save.set('yonRun', { day, marks, miss, hate, used, tape }); if (rival && m === 1 && rival.pass(marks.filter(k => k === 1).length)) { banner = { s: `แซง${rival.name}แล้ว!`, t: G.t }; WM.A.sfx.fanfare(); } };
  const land = () => {
    const d = slots[target], p = geo().at[target];
    if (!pt.no) {
      mark(1); combo++; mood[d] = { k: 'yes', t: G.t }; i++; t = 0; const up = target === 'UP';
      const hw = G.tw(cs.dx, 1) / 2 + 5; G.pop(cs.dx, G.cl(p.cx, hw, G.W - hw), up ? p.y + p.h + 22 : target === 'DN' ? p.y - 4 : p.cy + 2, { at: target, c: '#fff', l: up ? 1.4 : .9 }); if (combo > 2) G.pop('x' + combo, G.W / 2, geo().mid - 26, { at: 'combo', c: C.gold, s: 2, l: .6 });
      if (up) { phase = 'self'; self = { t: 0, long: mode === 'daily' || marks.length < 12 }; WM.A.sfx.swat(); WM.A.sfx.ok(combo); G.buzz([15, 30, 15, 30, 15]); WM.say('เราจัดการเอง ' + cs.dx); return; }
      G.burst(p.cx, p.cy, [D[d].c, '#fff', C.gold], 16, 110); WM.A.sfx.ok(combo); WM.A.sfx.stamp(); G.buzz(12); phase = 'gone';
    } else { combo = 0; lives--; hate[d] = (hate[d] || 0) + 1; miss.push(Object.assign({ sent: d }, cs)); mark(0); mood[d] = { k: 'no', t: G.t }; wrong = d; arm = { d, k: target, t: 0, n: marks.length }; phase = 'smack'; t = 0; WM.A.sfx.boing(); }
  };
  /* the card that says no stays up for as long as it takes to read. A tap goes on sooner */
  const told = (d, a) => ({ d, a, hold: G.cl(WM.readTime(a + D[cs.to].th + cs.dx) - .3, 1.15, 3) });
  /* the paw connects */
  const smack = () => { const d = arm.d, p = geo().at[arm.k]; arm.hit = true; arm.at = [pt.x - p.dir * 8, pt.y]; G.freeze(.09); G.kick(6); WM.A.sfx.swat(); G.buzz([30, 30, 40]); G.burst(arm.at[0], arm.at[1], ['#fff', C.gold], 12, 130); card = told(d, refuse(d, cs, quip++)); phase = 'back'; t = 0; pt.x0 = pt.x; pt.y0 = pt.y; setTimeout(() => WM.A.sfx.meow(.85 + Math.random() * .3, .9), 130); };
  const giveUp = () => { combo = 0; lives--; miss.push(Object.assign({ sent: null }, cs)); mark(2); card = told(null, 'รอไม่ไหวแล้ว เดินไปเองก็ได้'); wrong = null; phase = 'dizzy'; t = .35; WM.A.sfx.sad(); G.buzz(60); };
  const finish = () => {
    phase = 'end'; since = G.t; const ok = marks.filter(m => m === 1).length, worst = Object.keys(hate).sort((a, b) => hate[b] - hate[a])[0] || null;
    res = { day, marks, secs: Math.round(used), worst, n: worst ? hate[worst] : 0, miss, ok, mode }; WM.A.music('hub');
    const T = Math.max(ok * 5, Math.round(used * 10)), run = { n: ok, t: T, tape: WM.tape.pack(tape) };
    if (mode === 'daily') { if (!old) { WM.save.set('yon', res); WM.save.set('yonRun', null); WM.played('yon', day); WM.net.run('yon', Object.assign(run, { night: day })); } } else { const b = WM.save.get('yonBest', 0); res.best = Math.max(b, ok); res.isBest = ok > b; WM.save.set('yonBest', res.best); WM.net.run('long', run); } if (rival) res = Object.assign({}, res, { race: WM.raced(rival, ok, T) });
    WM.say(`จบเวร consult ถูก ${ok}`); (ok >= 7 ? WM.A.sfx.fanfare : WM.A.sfx.sad)(); if (ok >= 7) for (let q = 0; q < 3; q++) setTimeout(() => G.name === 'yon' && G.burst(G.W * (.25 + q * .25), 70, [C.gold, C.red, '#4a8fd6', '#46b574'], 18, 140), q * 160);
  };

  const s = { title: 'โยนเคส | เวรแมว' };
  s.exit = () => {};
  s.update = dt => {
    t += dt; for (const k of open) shut[k] = Math.min(1, (shut[k] || 0) + dt * 3.4); const g = geo();
    if (phase === 'end' && !page && res.worst) { const a = G.t - since - HATER[res.mode]; if (a >= 0 && a < dt) WM.A.sfx.meow(.75, 1); }
    if (arm) { arm.t += dt; if (arm.t > .72) arm = null; } if (self) self.t += dt;
    if (phase === 'enter' && t > .26) { phase = 'play'; t = 0; }
    if (phase === 'play' || phase === 'enter') {
      if (!(teach && !drag) && !(banner && G.t - banner.t < SIGN)) { left -= dt; used += dt; } if (left < 2.2 && left > 0 && Math.floor(left * 3) !== Math.floor((left + dt) * 3)) WM.A.sfx.tick();
      if (drag) { const dx = G.ptr.x - drag.x, dy = G.ptr.y - drag.y, d = Math.hypot(dx, dy), k = d ? Math.min(d, 46 + (d - 46) * .25) / d : 0; pt.x += (g.cx + dx * k - pt.x) * Math.min(1, dt * 26); pt.y += (g.mid + dy * k - pt.y) * Math.min(1, dt * 26); pt.r = G.cl((pt.x - g.cx) / 90, -.45, .45); const a = d > 12 ? aimAt(dx, dy) : null; if (a !== aim) { aim = a; if (a) WM.A.sfx.tick(); } }
      else { pt.x += (g.cx - pt.x) * Math.min(1, dt * 16); pt.y += (g.mid - pt.y) * Math.min(1, dt * 16); pt.r *= Math.pow(.001, dt); }
      if (left <= 0) giveUp();
    } else if (phase === 'fly') { const p = g.at[target], q = Math.min(1, t / .17), [tx, ty] = pt.no ? p.P : [p.cx, p.cy]; pt.x = pt.x0 + (tx - pt.x0) * q; pt.y = pt.y0 + (ty - pt.y0) * q - Math.sin(q * 3.14) * 10; pt.r = (p.cx < g.cx ? -1 : 1) * q * 6.283; pt.k = pt.no ? 1 : 1 - q * .35; if (q >= 1) land(); }
    else if (phase === 'smack') { pt.r = Math.sin(G.t * 30) * .05; if (arm.t >= PU.HIT) smack(); }
    else if (phase === 'self') { if (t > (self.long ? 1.05 : .55)) next(); }
    else if (phase === 'gone') { if (t > .24) next(); }
    else if (phase === 'back') { const q = Math.min(1, t / .4), dir = wrong && slotOf(wrong) ? g.at[slotOf(wrong)].dir : 0; pt.x = pt.x0 + (g.cx - pt.x0) * q + dir * Math.sin(q * 3.14) * 30; pt.y = pt.y0 + (g.mid - pt.y0) * E.io(q) - Math.sin(q * 3.14) * 30; pt.r = (dir || 1) * (1 - q) * 11; pt.k = 1; if (q >= 1) { phase = 'dizzy'; t = 0; G.puff(g.cx, g.mid + 28); } }
    else if (phase === 'dizzy') { pt.r = Math.sin(G.t * 9) * .12; if (t > card.hold) { target = slotOf(cs.to); phase = 'auto'; t = 0; pt.x0 = pt.x; pt.y0 = pt.y; mood[cs.to] = { k: 'yes', t: G.t + .15 }; WM.A.sfx.boing(); } }
    else if (phase === 'auto') { const p = g.at[target], q = Math.min(1, t / .34); pt.x = pt.x0 + (p.cx - pt.x0) * q; pt.y = pt.y0 + (p.cy - pt.y0) * q - Math.sin(q * 3.14) * 30; pt.r = 0; pt.k = 1 - q * .4; if (q >= 1) { i++; phase = 'gone'; t = .1; WM.A.sfx.stamp(); } }
  };
  s.down = (x, y) => {
    if (phase === 'end' && !page) { since = Math.min(since, G.t - 9); return; }
    if (phase === 'dizzy' && t > .3) { t = 99; return; } if (phase !== 'play' && phase !== 'enter') return;
    const g = geo(), k = open.find(q => { const a = g.at[q]; return x >= a.x - 2 && x < a.x + a.w + 2 && y >= a.y && y < a.y + a.h; }); drag = { x, y, on: k, at: performance.now() }; if (!k && Math.hypot(x - g.cx, y - g.mid) < 34) { pt.sx = 1.12; WM.A.sfx.tap(); }
  };
  s.up = (x, y, vx, vy) => {
    if (!drag || (phase !== 'play' && phase !== 'enter')) return; const dx = x - drag.x, dy = y - drag.y, d = Math.hypot(dx, dy), v = Math.hypot(vx, vy), on = drag.on, far = d > 12 || (v > 190 && d > 8); drag = false;
    if (far) toss(v > 190 ? aimAt(vx * .06 + dx, vy * .06 + dy) : aimAt(dx, dy)); else if (on && d < 12) toss(on); else if (d < 8 && Math.hypot(x - geo().cx, y - geo().mid) < 30) { WM.A.sfx.meow(1 + Math.random() * .3, .7); G.pop('เมี้ยว', pt.x, pt.y - 26, { l: .5 }); } aim = null;
  };
  s.drop = () => { drag = false; aim = null; }; s.kept = () => mode === 'daily' && WM.day() === day && !old; s.stale = () => !duel && WM.day() !== day && !page && (phase === 'intro' || phase === 'end' && res.mode === 'daily'); s.again = () => mode === 'endless' && (() => begin('endless'));
  s.key = (k, code) => { if (KEYS[code] && ['play', 'enter'].includes(phase)) { toss(KEYS[code]); return true; } };

  /* ---------- drawing ---------- */
  const lineTo = (k, off) => { const g = geo(), a = g.at[k], c = D[slots[k]].c, y = Math.round(a.y + a.h - 9), x = Math.round(g.cx + off), up = k === 'UP', dn = k === 'DN'; if (up || dn) G.rect(x - 1, up ? a.y + a.h : g.mid, 3, up ? g.mid - a.y - a.h : a.y - g.mid, c); else { const x1 = k[0] === 'L' ? a.x + a.w : a.x; G.rect(x - 1, Math.min(y, g.mid + 24), 3, Math.abs(y - g.mid - 24) + 3, c); G.rect(Math.min(x, x1), y, Math.abs(x1 - x) + 2, 3, c); } };
  const face = (d, k) => { const m = mood[d], q = m ? G.t - m.t : 9; if (m && q > -.1 && q < (m.k === 'yes' ? .7 : 1.5)) return m.k === 'yes' ? { eyes: 'happy', mouth: 'open' } : { eyes: 'angry', mouth: 'fang' }; if (aim === k) return { eyes: 'wow', mouth: 'o' }; if (Math.sin(G.t * .9 + k.charCodeAt(0) * 3 + k.charCodeAt(1)) > .985) return { eyes: 'shut' }; return {}; };
  /** one department window. o: {op: how far the shutter is up, hot, st: face, out: the cat is on its feet, so PU.slap draws it} */
  const booth = (a, d, o = {}) => {
    const q = D[d], { x, y, w, h } = a, op = o.op === undefined ? 1 : o.op, ch = 22, iy = y + 13, ih = h - ch - 13;
    G.rect(x + 1, y + 3, w, h, 'rgba(29,63,99,.25)'); G.box(x, y, w, h, '#33406f'); G.rect(x + 3, iy, w - 6, ih, '#1f2850');
    if (op > .5) { for (let j = 0; j < 3; j++) G.rect(x + 6 + j * ((w - 12) / 3), iy + 4, (w - 12) / 3 - 3, 2, '#33406f'); }
    for (let j = 0, n = Math.ceil((w - 2) / 8); j < n; j++) { const c = j % 2 ? '#fff' : q.c, ww = Math.min(8, w - 2 - j * 8); G.rect(x + 1 + j * 8, y + 1, ww, 11, c); G.rect(x + 2 + j * 8, y + 12, Math.max(0, ww - 2), 2, c); G.rect(x + 1 + j * 8, y + 1, ww, 2, j % 2 ? '#fff' : '#ffffff55'); } G.rect(x + 2, y + 10, w - 4, 1, 'rgba(20,18,31,.18)');
    if (op > .25 && !o.out) G.img(headOf(d, o.st), x + (w - 46) / 2, y + h - ch - 45 + (o.hop || 0) + (o.hot ? 1 : 0) + (Math.sin(G.t * 2 + x + y) > .5 ? 1 : 0));
    if (op < 1) { const hh = Math.round((h - ch - 13) * (1 - E.out(op))); G.rect(x + 2, iy, w - 4, hh, '#a9b4cc'); for (let j = 0; j < hh; j += 4) G.rect(x + 2, iy + j, w - 4, 1, '#7f8ba8'); if (!op) { G.box(x + 5, iy + ih / 2 - 8, w - 10, 15, '#fff'); G.txt('ยังไม่เปิด', x + w / 2, iy + ih / 2 + 3, { al: 'c', c: '#3d4869', s: G.sm, b: true }); } }
    const cy = y + h - ch; G.rect(x - 1, cy, w + 2, 4, K); G.rect(x, cy + 1, w, 2, op ? '#fff' : '#a9b4cc'); G.rect(x + 1, cy + 4, w - 2, ch - 5, op ? q.d : '#525d7a'); G.rect(x + 1, cy + 4, w - 2, 1, op ? q.c : '#6f7b99'); G.txt(q.th, x + w / 2, cy + 16, { al: 'c', b: true, c: '#fff' });
    if (o.hot) { for (const [u, v, ww, hh] of [[x - 2, y - 2, w + 4, 2], [x - 2, y + h, w + 4, 2], [x - 2, y, 2, h], [x + w, y, 2, h]]) G.rect(u, v, ww, hh, Math.floor(G.t * 12) % 2 ? '#fff' : C.gold); }
  };
  const keycap = (k, x, y) => { if (mouse && (shut[k] || 0)) { G.box(x, y, 13, 14, '#fff'); G.txt(HINT[k], x + 6.5, y + 11, { al: 'c', c: K }); } };
  const striking = d => arm && arm.d === d && arm.t < PU.END, treating = () => self && self.t >= (self.long ? .55 : 0) && self.t < (self.long ? .97 : .42);
  const stall = k => { const a = geo().at[k], d = slots[k], m = mood[d]; booth(a, d, { op: shut[k] || 0, hot: aim === k, st: face(d, k), out: striking(d), hop: m && m.k === 'yes' && G.t - m.t < .3 && G.t > m.t ? -2 : 0 }); keycap(k, a.x + (k[0] === 'L' ? a.w - 12 : 1), a.y + 1); };
  /* our own desk. The cat sleeps until case seven, then takes whatever the ER can finish by itself */
  const erDesk = () => {
    const a = geo().at.UP, op = open.includes('UP'), m = mood.er, q = m ? G.t - m.t : 9, no = m && m.k === 'no' && q > 0 && q < 1.5, { x, y, w, h } = a, hot = aim === 'UP', by = y + h - 19, held = hot || (teach === 'er' && Math.floor(G.t * 4) % 2);
    G.rect(x + 1, y + 3, w, h, 'rgba(29,63,99,.25)'); G.box(x, y, w, h, '#ffe9ec'); G.rect(x + 2, y + 2, w - 4, by - y - 2, op ? '#ffd3d9' : '#d5dcea'); for (const xx of [x + 5, x + w - 14]) { const c = op ? C.red : '#9aa5bf'; G.rect(xx + 3, y + 5, 3, 9, c); G.rect(xx, y + 8, 9, 3, c); }
    if (!striking('er') && !treating()) G.img(headOf('er', !op ? { eyes: 'shut', mouth: 'flat' } : self ? { eyes: 'angry', mouth: 'smirk' } : no ? { eyes: 'angry', mouth: 'fang' } : hot ? { eyes: 'wow', mouth: 'o' } : q > 0 && q < .9 ? { eyes: 'happy', mouth: 'open' } : { eyes: 'sleepy' }), x + w / 2 - 23, by - 44 + (Math.sin(G.t * (op ? 2.4 : 1.2)) > .4 ? 1 : 0));
    if (!op) for (let j = 0; j < 2; j++) { const f = (G.t * .5 + j / 2) % 1, zx = x + w / 2 + 17 + f * 5, zy = y + 16 - f * 11; G.rect(zx, zy, 4, 1, '#33406f'); G.rect(zx + 2, zy + 1, 1, 1, '#33406f'); G.rect(zx + 1, zy + 2, 1, 1, '#33406f'); G.rect(zx, zy + 3, 4, 1, '#33406f'); }
    G.rect(x - 1, by - 1, w + 2, 21, K); G.rect(x, by, w, 18, op ? held ? C.gold : D.er.c : '#8a94ac'); G.rect(x, by, w, 1, op ? held ? '#fff0b3' : '#ff96a4' : '#b4bdd0'); G.rect(x, by + 16, w, 2, op ? held ? '#d6931c' : D.er.d : '#66718c');
    const say = !op ? 'ER ขอนอน' : hot || teach === 'er' ? 'เราจัดการเอง!' : 'ER เราเอง', small = G.tw(say, 1) > w - 3; G.txt(say, x + w / 2, by + (small ? 12 : 13), { al: 'c', b: true, c: op && held ? K : '#fff', o: op && held ? 0 : op ? D.er.d : '#525d7a', s: small ? G.sm : 1 }); keycap('UP', x + w - 12, y - 4);
  };
  const doorDn = () => {
    const a = geo().at.DN, op = open.includes('DN'), { x, y, w, h } = a, m = mood.home, q = m ? G.t - m.t : 9; for (let j = 0; j < 3; j++) G.rect(x + 8, y + j * 4, w - 16, 2, op ? '#8fd6a8' : '#b9c6de');
    if (q > 0 && q < 1.5 && !striking('home')) G.img(headOf('home', face('home', 'DN')), x + w / 2 - 23 - (m.k === 'no' ? 16 : 0), y - 32); G.box(x, y + 11, w, 22, op ? D.home.c : '#8a94ac', { hi: op ? '#86dda6' : '#b4bdd0', lo: op ? D.home.d : '#66718c' });
    G.txt('กลับบ้าน', x + w / 2, y + 26, { al: 'c', b: true, sh: op ? D.home.d : '#525d7a' }); if (mouse && op) { G.box(x + w - 12, y + 5, 13, 14, '#fff'); G.txt('X', x + w - 5, y + 16, { al: 'c', c: K }); } if (aim === 'DN') G.rect(x - 2, y + 9, w + 4, 2, C.gold);
  };
  const drawArm = () => { if (!arm) return; const a = geo().at[arm.k]; if (arm.hit && arm.t - PU.HIT < .2) PU.hit(arm.at[0], arm.at[1], arm.t - PU.HIT, arm.n, { star: 1 }); if (striking(arm.d)) PU.slap(onFeet(arm.d), a.C[0], a.C[1], a.T, a.dir || 1, arm.t, a.O); };
  const drawWord = () => { if (arm && arm.hit) PU.hit(arm.at[0], arm.at[1], arm.t - PU.HIT, arm.n, { word: 1, wy: Math.max(arm.at[1] - 20, 132) }); };
  /* special move: the ER cat takes the case */
  const drawSelf = () => {
    if (!self) return; const a = geo().at.UP, W = G.W, L = self.long, t0 = L ? .55 : 0, u = self.t; if (treating()) PU.treat(onFeet('er', { mouth: 'smirk' }), a.cx, a.C[1], u); else if (u >= t0 + .42) { const f = G.cl((u - t0 - .42) / .3); G.img(look({ eyes: 'happy', mouth: 'open', hat: 'bandage' }, 'fly'), a.cx - 23 + f * W * .6, a.y + a.h - 50 - Math.sin(f * 3.1) * 24, { r: f * 3 }); }
    if (!L || u > .62) return; const k = E.out(G.cl(u / .1)) * (1 - E.in(G.cl((u - .52) / .1))), y = geo().mid - 14, hh = 27 * k; if (hh < 2) return; G.rect(-9, y - hh - 2, W + 18, hh * 2 + 4, K); G.rect(-9, y - hh, W + 18, hh * 2, C.red); for (let j = 0; j < 9; j++) { const xx = W - ((u * 700 + j * 47) % (W + 60)) + 20, yy = y - hh + 4 + (j * 13) % Math.max(4, hh * 2 - 8); G.rect(xx, yy, 34, 2, j % 2 ? '#ff96a4' : '#fff'); }
    if (k > .7) { G.g.save(); G.g.beginPath(); G.g.rect(0, y - hh, W, hh * 2); G.g.clip(); G.img(headOf('er', { eyes: 'angry', mouth: 'smirk' }), -10 + E.out(G.cl(u / .2)) * 6, y - 60, { s: 2 }); G.g.restore(); G.txt('เราจัดการเอง!', (W + 72) / 2, y + 6, { al: 'c', b: true, c: C.gold, o: K, sh: K, s: G.tw('เราจัดการเอง!', 1) * 4 / 3 < W - 84 ? 4 / 3 : 1 }); }
  };
  const drawCard = () => G.shift(0, phase === 'enter' ? -14 * (1 - E.out(G.cl(t / .18))) : 0, sheet), sheet = () => {
    const w = G.W - 8, x = 4, y = 26, h = 64; G.box(x, y, w, h, card ? '#fff0ee' : C.paper, { lo: card ? '#f2c3c0' : '#e5dcc0', drop: true });
    if (card) {
      const d = card.d; G.img(d ? headOf(d, { eyes: 'angry', mouth: 'fang' }) : look({ pose: 'head', eyes: 'cry', mouth: 'frown' }), x + 1 + (Math.floor(G.t * 20) % 2 && t < .3 ? 1 : 0), y + h - 63);
      const tx = x + 50, tw = w - 56, L = G.wrap(card.a, tw, true), y1 = y + (h - 22 - L.length * 17) / 2 + 14; G.lines(L, tx, Math.round(y1), 17, { b: true, c: C.red2 });
      G.rect(x + 1, y + h - 24, w - 2, 1, K); G.rect(x + 1, y + h - 23, w - 2, 20, D[cs.to].d); G.rect(x + 2, y + h - 3, w - 4, 2, D[cs.to].d); const n = `→ ${D[cs.to].th} ${cs.dx}`; G.txt(n, x + w / 2, y + h - 7, { al: 'c', b: true, sh: K, s: G.tw(n, 1) > w - 6 ? G.sm : 1 }); return;
    }
    G.rect(x + w / 2 - 14, y - 3, 28, 6, K); G.rect(x + w / 2 - 13, y - 2, 26, 4, '#aeb9cc'); G.rect(x + w / 2 - 13, y - 2, 26, 1, '#eef3fb'); const L = G.wrap(cs.q, w - 18), y1 = y + (h - 6 - L.length * 17) / 2 + 15; G.lines(L, G.W / 2, Math.round(y1), 17, { al: 'c', c: K });
    const k = G.cl(left / full), bw = w - 10; G.rect(x + 5, y + h - 8, bw, 4, '#d8ceb0'); G.bar(x + 5, y + h - 8, bw, 4, k, k > .5 ? '#46b574' : k > .25 ? '#f0a02e' : C.red); G.shift(bw * k, 0, () => WM.paw(x - 2, y + h - 11, K));
  };
  /* the friend's row of twelve runs under mine, as far as they were by now */
  const versus = () => {
    const n = rival.at(used)[0], W = G.W; if (mode === 'endless') { rival.chip(27, 3, used, marks.filter(m => m === 1).length); G.txt(String(marks.filter(m => m === 1).length), W / 2 - 2, 19, { al: 'c', b: true, c: '#fff', o: K }); for (let j = 0; j < 3; j++) { G.g.globalAlpha = j < lives ? 1 : .25; WM.paw(W - 74 + j * 15, 7, j < lives ? C.red : K); G.g.globalAlpha = 1; } return; }
    WM.raceBar(rival, 12, j => { const m = marks[j]; return m === undefined ? (j === i ? '#fff' : '#7f8fb5') : m === 1 ? '#55d088' : C.red; }, j => j >= n ? '#53649a' : rival.marks[j] === 1 ? '#8de0ab' : '#ff9fae');
  };
  const hud = () => {
    G.homeBtn(); G.muteBtn(); if (rival) return versus(); if (mode === 'daily') { const n = 12, z = Math.floor((G.W - 60) / n), x0 = (G.W - n * z) / 2; for (let j = 0; j < n; j++) { const m = marks[j]; G.rect(x0 + j * z, 9, z - 1, 8, K); G.rect(x0 + j * z + 1, 10, z - 3, 6, m === undefined ? (j === i ? '#fff' : '#7f8fb5') : m === 1 ? '#55d088' : C.red); } }
    else { G.txt(String(marks.filter(m => m === 1).length), G.W / 2 - 18, 19, { al: 'c', b: true, c: '#fff', o: K }); for (let j = 0; j < 3; j++) { G.g.globalAlpha = j < lives ? 1 : .25; WM.paw(G.W / 2 + j * 15, 7, j < lives ? C.red : K); G.g.globalAlpha = 1; } }
  };
  const ground = () => {
    const g = geo(); WM.floor(-8, 0, G.W + 16, G.H + 8); G.rect(-8, 0, G.W + 16, 24, '#38508f'); G.rect(-8, 24, G.W + 16, 2, K); const offs = { LT: -4, LM: -10, LB: -7, RT: 4, RM: 10, RB: 7, UP: 0, DN: 0 }; for (const k of open) if (slots[k]) lineTo(k, offs[k]);
    G.rect(g.cx - 25, g.mid + 24, 50, 8, '#fff'); G.rect(g.cx - 27, g.mid + 26, 54, 4, '#fff'); G.rect(g.cx - 23, g.mid + 26, 46, 4, '#dbe6f8');
  };
  const patient = () => {
    if (!pt || phase === 'gone' || phase === 'self' || phase === 'end' || phase === 'intro') return; const air = phase === 'fly' || phase === 'back' || phase === 'smack', low = left / full < .3 && phase === 'play'; let ex = {}, oy = 0, sx = 1, sy = 1;
    if (phase === 'smack') ex = { eyes: 'wow', mouth: 'o' }; else if (phase === 'back') ex = { eyes: 'dizzy', mouth: 'o' }; else if (phase === 'dizzy') ex = card && card.d ? { eyes: 'dizzy', mouth: 'o' } : { eyes: 'cry', mouth: 'frown' }; else if (phase === 'auto') ex = { eyes: 'happy', mouth: 'open' }; else if (low) ex = { eyes: 'angry', mouth: 'frown' }; else if (drag && aim) ex = { eyes: 'wow', mouth: 'o' };
    if (phase === 'enter') { const q = Math.min(1, t / .26); oy = (1 - E.back(q)) * 46; sy = q < .6 ? 1.12 : 1 - Math.sin((q - .6) / .4 * 3.14) * .14; sx = 2 - sy; } else if (phase === 'play' && !drag) oy = Math.sin(G.t * 5) > .3 ? 1 : 0; if (low) pt.jx = (Math.floor(G.t * 22) % 2) - .5; else pt.jx = 0;
    if (!air) { G.g.globalAlpha = .25; G.rect(pt.x - 14 * pt.k, geo().mid + 28, 28 * pt.k, 4, '#1d3f63'); G.g.globalAlpha = 1; } G.img(look(ex, air ? 'fly' : 'sit'), pt.x - 23 * pt.k + pt.jx * 2, pt.y - 32 * pt.k + oy, { s: pt.k, r: pt.r || .0001, sx, sy });
    if (phase === 'dizzy') for (let j = 0; j < 3; j++) { const a = G.t * 6 + j * 2.1; G.rect(pt.x + Math.cos(a) * 17, pt.y - 28 + Math.sin(a) * 4, 3, 3, C.gold); }
    if (phase === 'dizzy' && card.hold > 1.6 && t > .7 && t < card.hold) G.txt('แตะไปต่อ', geo().cx, geo().mid + 46, { al: 'c', b: true, c: '#fff', o: '#29366f' });
  };
  const ghost = () => { if (!teach || drag || phase !== 'play') return; const g = geo(), p = g.at[teach === 'er' ? 'UP' : slotOf(cs.to)], q = (G.t % 1.5) / 1.1, f = E.io(G.cl(q)); if (q > 1) return; const x = g.cx + (p.cx - g.cx) * f, y = g.mid + (p.cy - g.mid) * f; for (let j = 0; j < 5; j++) { const b = Math.max(0, f - j * .05); G.rect(g.cx + (p.cx - g.cx) * b - 1, g.mid + (p.cy - g.mid) * b - 1, 3, 3, '#fff'); } G.rect(x - 7, y - 6, 16, 14, K); WM.paw(x - 5, y - 4, '#fff'); };

  s.draw = () => {
    if (!slots.LT) slots = Object.assign({ LB: today.guest }, HOME_SLOTS); 
    ground(); erDesk(); doorDn();['LT', 'RT', 'LM', 'RM', 'LB', 'RB'].forEach(stall); patient(); drawArm(); drawWord(); drawSelf(); ghost();
    if (teach && phase === 'play' && !(banner && G.t - banner.t < SIGN)) G.lines(teach === 'er' ? ['แตะแมว ER', 'เราจัดการเอง!'] : ['ปัดแมวไป', 'แผนกที่ใช่'], G.W / 2, geo().at.UP.y + 74, 17, { al: 'c', b: true, c: '#fff', o: '#29366f' });
    if (phase === 'intro') return intro(); if (phase === 'end') return end(); drawCard(); hud();
    if (banner && G.t - banner.t < SIGN) { const q = G.t - banner.t, k = q < .15 ? q / .15 : q > SIGN - .15 ? (SIGN - q) / .15 : 1, y = geo().mid - 6; G.rect(0, y - 15 * k, G.W, 30 * k, K); G.rect(0, y - 13 * k, G.W, 26 * k, '#29366f'); if (k > .8) G.txt(banner.s, G.W / 2, y + 6, { al: 'c', b: true, c: banner.c || C.gold }); }
  };
  /* attract mode: two departments slapping the same patient back and forth, which is the whole joke */
  const rally = y => {
    const W = G.W, w = 54, h = 76, A = { x: -6, y, w, h }, B = { x: W - w + 6, y, w, h }, per = 1.1, n = Math.floor(G.t / per), f = (G.t % per) / per, toR = n % 2 === 0, base = y + h - 34, side = (a, d, dir, hits) => {
      const u = hits ? PU.HIT + f * per : PU.HIT - (1 - f) * per, T = [(dir > 0 ? a.x + w : a.x) + dir * 32, base + 4], mad = u > 0 && u < .7, st = mad ? {} : { eyes: 'side', mouth: 'flat' }; booth(a, d, { out: 1 });
      return () => PU.slap(onFeet(d, st), a.x + w / 2, y + h - 22, T, dir, u > 0 && u < PU.END ? u : null, { ready: 1 }); };
    const L = side(A, 'ortho', 1, toR), R = side(B, 'med', -1, !toR), x0 = A.x + w + 24, x1 = B.x - 24, x = toR ? x0 + (x1 - x0) * f : x1 - (x1 - x0) * f, py = base - Math.sin(f * 3.1416) * 40, hx = toR ? x0 - 4 : x1 + 4, u = f * per;
    if (n !== wake && !G.wipe) { wake = n; if (f < .3) { WM.A.sfx.swat(); G.burst(hx, base, ['#fff', C.gold], 8, 90); } }
    PU.hit(hx, base, u, n, { star: 1 }); G.img(WM.cat({ coat: 'cow', eyes: f < .4 ? 'dizzy' : 'wow', mouth: 'o', pose: 'fly' }), x - 23, py - 32, { r: (toR ? 1 : -1) * f * 6.283 }); L(); R(); PU.hit(hx, base, u, n, { word: 1, wx: W / 2, wy: y + 21 });
  };
  /* the same page when a friend is waiting to be beaten */
  const dare = y => { const T = `${foe.name}ทำไว้ ${WM.tally(duel.g, duel.who)} ใน ${WM.secs(duel.who.t)}\nconsult ผิดแผนก โดนตบนะคะ`, r = race === 'daily' ? left12() : null, h = WM.talkH(T); WM.talk('ann', 'พี่แอน', T, y, { since }); G.btn('go', 8, Math.max(y + h + 5, Math.min(G.H - 36, y + h + 22)), G.W - 16, 30, r ? r.marks.length < 12 ? `เล่นต่อ เหลือ ${12 - r.marks.length} เคส` : 'ดูผล' : 'เริ่มดวล', () => begin(race, r), { main: true, pulse: true, skin: 'gold' }); };
  /* the three ways to play, each with a line that says what it is. The shift of the day wears a calendar leaf, because it comes once a day */
  const leaf = (x, y, n) => { const [a, b] = WM.date(n).split(' '), hd = G.sm === 1 ? 13 : 11; G.box(x, y, 29, 30, '#fffdf4', { lo: '#d6cfb4' }); G.rect(x + 1, y + 1, 27, hd, C.red); for (const q of [7, 20]) G.rect(x + q, y - 2, 2, 4, K); G.txt(b, x + 15, y + hd - (G.sm === 1 ? 1 : 2), { al: 'c', b: true, c: '#fff', s: G.sm }); G.txt(a, x + 15, y + 27, { al: 'c', b: true, c: K }); };
  const LED = [[7, 5, 5, 5, 7], [7, 1, 7, 4, 7], [2, 6, 2, 2, 7], [5, 5, 7, 1, 1]];   // 02:14 on the wall
  const big = (n, c) => (x, y) => { const q = WM.icon(n, c); G.img(q, x + 15 - q.width, y + 15 - q.height, { s: 2 }); };
  const way = (id, y, h, skin, pulse, pic, name, subs, cb) => G.btn(id, 8, y, G.W - 16, h, '', cb, { skin, pulse, icon: (X, Y) => {
    const dark = skin === 'gold' || skin === 'white', tx = X + 41, room = G.W - 16 - 41 - 5, m = Y + Math.round(h / 2); pic(X + 6, m - 15); G.txt(name, tx, m - 3, { b: true, c: dark ? K : '#fff', s: G.tw(name, 1) > room ? G.sm : 1 });
    G.txt(subs.find(q => G.tw(q, 1, G.sm) <= room) || subs[subs.length - 1], tx, m + (G.sm === 1 ? 14 : 11), { b: true, c: dark ? '#5a3a00' : '#fff', s: G.sm }); } });
  const see = () => { mode = 'daily'; res = done; phase = 'end'; since = G.t - 9; page = 0; };
  const intro = () => {
    G.homeBtn(); G.muteBtn(); const W = G.W, H = G.H, sp = G.cl((H - 312) / 66), low = H < 312, y = Math.round(84 + sp * 10) - (low ? 16 : 0), top = y + 84; WM.floor(-9, y - 12, W + 18, H); G.rect(0, 26, W, y - 38, '#29366f'); G.rect(0, y - 13, W, 2, K); G.txt('โยนเคส', W / 2, low ? 52 : 66 + Math.round(sp * 5), { al: 'c', b: true, s: low ? 2 : 3, c: '#fff', o: K, sh: '#b8323f' });
    /* where and when this is: the emergency room, in the small hours */
    const my = low ? 35 : 45 + Math.round(sp * 5), side = Math.round((W - G.tw('โยนเคส', 1) * (low ? 2 : 3)) / 4) - 1; G.rect(side - 7, 26, 1, my - 26, K); G.rect(side + 6, 26, 1, my - 26, K); G.box(side - 12, my, 24, 17, C.red, { hi: '#ff96a4', lo: '#8f2436' }); G.txt('ER', side + 1, my + 13, { al: 'c', b: true, c: '#fff' }); const kx = Math.min(W - side - 13, W - 28); G.box(kx, my + 1, 25, 13, '#12142a', { hi: '#3b4a8c' }); LED.forEach((rows, j) => rows.forEach((n, i) => { for (let q = 0; q < 3; q++) if (n & 4 >> q) G.rect(kx + 3 + j * 4 + (j > 1 ? 3 : 0) + q, my + 5 + i, 1, 1, '#ff8f9c'); })); if (Math.floor(G.t) % 2) for (const q of [6, 8]) G.rect(kx + 12, my + q, 1, 1, '#ff8f9c'); rally(y);
    G.rect(-9, top, W + 18, H, '#1d2550'); G.rect(-9, top, W + 18, 2, K); const g1 = Math.round(5 + sp * 9); let yy = top + g1 + 1; if (foe) return dare(yy); WM.sign('yon');
    const say = 'คืนนี้คุณเป็นหมอเวร ER\nconsult ผิด โดนตบค่ะ', bh = WM.talkH(say), air = H - top - 6 - 3 * 36 - 10, chat = air >= bh + 8, h = Math.min(42, 36 + Math.max(0, Math.floor((air - (chat ? bh + 8 : 19)) / 5))), gap = G.cl(Math.floor((H - top - (chat ? bh : 17) - 3 * h - 4) / 4), 3, 12);
    yy = top + gap + 1; if (chat) yy += WM.talk('ann', 'พี่แอน', say, yy, { since }) + gap + 2; else { G.txt('consult ผิด โดนตบค่ะ', W / 2, yy + 12, { al: 'c', b: true, c: C.gold }); yy += 16 + Math.min(gap, 6); }
    const r = left12(), on = r && r.marks.length < 12, over = done || r && !on;
    way('go', yy, h, over ? 'white' : 'gold', !over, (a, b) => leaf(a, b, day), over ? `คืนนี้ได้ ${(done || r).marks.filter(m => m === 1).length}/12` : on ? `เล่นต่อ เหลือ ${12 - r.marks.length} เคส` : 'เวรประจำวัน', over ? [`เวรใหม่ในอีก ${WM.next()}`, `เวรใหม่อีก ${WM.next().replace(/ชม\. .*/, 'ชม.')}`] : on ? ['เวรประจำวัน'] : ['12 เคส เล่นได้วันละครั้ง', '12 เคส วันละครั้ง'], () => done ? see() : begin('daily', r)); yy += h + gap;
    way('long', yy, h, over ? 'gold' : 'dark', !!over, big('loop', over ? K : ''), 'เวรยาว', ['เล่นกี่รอบก็ได้ โดนตบครบ 3 ที จบ', 'เล่นกี่รอบก็ได้'], () => begin('endless')); yy += h + gap;
    if (WM.scenes.hard) way('hard', yy, h, 'red', false, big('fire'), 'โหมดยากสุดสุด', ['แผนกย่อย 2 เคสพร้อมกัน แข่งกับเวลา', '2 เคสพร้อมกัน แข่งกับเวลา', '2 เคสพร้อมกัน'], () => WM.go('hard'));
  };
  const text = () => { const e = m => m === 1 ? '🟩' : m === 2 ? '⏰' : '🐾', r = res, l = WM.link('yon'); if (r.mode === 'endless') return [`โยนเคส เวรยาว 🐱`, `รับคนไข้ไป ${r.ok} ตัวก่อนโดนตบครบ 3 ที`, r.worst ? `แผนกที่ไม่อยากเห็นหน้าเรา: ${D[r.worst].th}` : '', l].filter(Boolean).join('\n'); return [`โยนเคส ${WM.date(r.day)} 🐱`, r.marks.slice(0, 6).map(e).join(''), r.marks.slice(6).map(e).join(''), `consult ถูก ${r.ok}/12 ใน ${r.secs} วิ`, r.worst ? `แผนกที่ไม่อยากเห็นหน้าเรา: ${D[r.worst].th}` : 'ไม่โดนตบเลยสักที', l].filter(Boolean).join('\n'); };
  const drawShare = () => {
    const r = res, d = r.worst, end = r.mode === 'endless', cast = ['ortho', 'ob', 'med', 'surg', 'skin', 'ped'].filter(k => k !== d), at = (r.day || 0) % cast.length;
    WM.cardFrame(end ? 'โยนเคส เวรยาว' : `โยนเคส ${WM.date(r.day)}`, d ? D[d].d : '#23754a', [0, 1, 2, 3].map(i => D[cast[(at + i) % cast.length]].cat));
    G.txt(end ? `${r.ok} ตัว` : `${r.ok}/12`, 90, end ? 118 : 99, { al: 'c', b: true, s: 3, c: '#fff', o: K, sh: K }); if (!end) r.marks.forEach((m, j) => tile(28 + (j % 6) * 21, 108 + (j > 5 ? 20 : 0), m));
    hater(d);
  };
  const end = () => {
    WM.dim(.86); G.homeBtn(); G.muteBtn(); if (page) return missPage(sorted(res.mode === 'endless' ? log : today.list.map((c, j) => Object.assign({ m: res.marks[j] }, c))), page, n => { page = n; if (!n) since = G.t - 9; }); const r = res, W = G.W, H = G.H, cx = W / 2, end = r.mode === 'endless', g = end ? 'long' : 'yon', rk = rank(r.ok), fy = H - WM.FOOT, gap = G.cl(Math.floor((fy - (end ? 184 : 203)) / 7), 0, 9), at = WM.steps(since), rise = WM.rise, d = HATER[r.mode], due = !end && !duel && WM.day() !== r.day; let y = 5 + gap;   // due: the next shift began while this page was open
    const head = end ? 'หมดแรงแล้ว' : [`เวรประจำวัน ${WM.date(r.day)}`, `เวร ${WM.date(r.day)}`].find(q => G.tw(q, 1) <= W - 58) || 'จบเวร'; G.txt(head, cx, 17, { al: 'c', b: true, c: C.gold }); y += (end ? 24 : 0) + gap * .6; G.txt(end ? `${r.ok} ตัว` : `${r.ok}/12`, cx, Math.round(y + 47 - (1 - E.back(at(0, .35))) * 12), { al: 'c', b: true, s: 3, c: '#fff', o: K, sh: K }); y = Math.round(y + 52 + gap * .5);
    /* one shift a day: say so, and when the next one starts. On a short phone it takes turns with the rank */
    const n = r.miss.length, half = (W - 22) / 2, nights = WM.streak('any'), room = end || old ? 0 : fy - y - 13 - gap - 43 - gap - 26 - gap - (r.worst ? 62 : WM.talkH(rk[2]) + 3), at4 = Math.floor((G.t - since) / 3.6), when = due ? 'เวรใหม่มาแล้ว' : nights > 1 && at4 % 3 === 2 ? `อยู่เวรติดกัน ${nights} คืนแล้ว` : [`เล่นได้วันละครั้ง เวรใหม่ในอีก ${WM.next()}`, `เวรใหม่ในอีก ${WM.next()}`].find(q => G.tw(q, 1, G.sm) <= W - 12) || 'พรุ่งนี้มีเวรใหม่';
    const sub = end ? (r.isBest ? 'สถิติใหม่!' : `สถิติของคุณ ${r.best} ตัว`) : room < 14 && !old && at4 % 2 ? when : `${rk[1]} (${r.secs} วิ)`, y1 = y; rise(at(.45), () => G.txt(sub, cx, y1 + 8, { al: 'c', c: '#fff', b: G.tw(sub, 1) <= W - 6 }), 10); y += 13 + gap;
    if (!end) { r.marks.forEach((m, j) => { if (at(.6 + j * .05) > 0) tile(cx - 63 + (j % 6) * 21, y + (j > 5 ? 21 : 0), m); }); y += 43 + gap; } else y += gap;
    const y2 = y, y3 = y + 26 + gap; r.race ? WM.raceSlip(r.race, y2, at(d - .3)) : WM.slip(g, y2, at(d - .3));
    if (r.worst) { const w = r.worst, x = Math.min(60, W - 15 - G.tw('ไม่อยากเห็นหน้าคุณ')); rise(at(d), () => { G.box(6, y3, W - 12, 60, '#fffdf4', { lo: '#e5dcc0', drop: true }); G.img(headOf(w, { eyes: 'angry', mouth: 'fang' }), 9, y3 + 9); G.txt(D[w].th, x, y3 + 17, { b: true, c: D[w].d }); G.txt('ไม่อยากเห็นหน้าคุณ', x, y3 + 35, { c: K }); G.txt(`ตบกลับไป ${r.n} ที`, x, y3 + 52, { c: '#5d6684' }); }, 60); y = y3 + 62; } else { rise(at(d), () => WM.talk('ann', 'พี่แอน', rk[2], y3, { since: since + d + .2 })); y = y3 + WM.talkH(rk[2]) + 3; }
    if (!end && !old && fy - y > 13 && at(d + .4) > 0) G.txt(when, cx, Math.round((y + fy) / 2) + 5, { al: 'c', b: true, c: C.gold, s: G.sm }); const more = 'เล่นอีก: เวรยาว';
    WM.foot(g, at, d + .5, { share: () => WM.share({ draw: drawShare, text: text(), file: 'yon-case' }), dare: old && r.race ? ['ดูผลดวล', () => WM.peek('duel', r.race)] : end ? `โยนเคส เวรยาว รับไป ${r.ok} ตัว` : `โยนเคสคืนนี้ ถูก ${r.ok}/12 ใน ${r.secs} วิ`, a: [missed(n, half), () => { page = 1; }], b: due ? ['เริ่มเวรใหม่', () => WM.go('yon'), 'gold'] : [end ? 'เล่นใหม่' : G.tw(more, 0, G.sm) <= half - 6 ? more : 'เวรยาว', () => begin('endless'), 'dark'] });
  };
  if (phase !== 'intro') { slots = Object.assign({ LB: today.guest }, HOME_SLOTS); open = Object.keys(slots); since = G.t - 9; } open.forEach(k => { shut[k] = 1; });
  if (phase === 'intro') { slots = Object.assign({ LB: today.guest }, HOME_SLOTS); open = Object.keys(slots); open.forEach(k => { shut[k] = 1; }); } WM.A.music('hub');
  s.timed = () => phase !== 'intro' && phase !== 'end'; s.dbg = { get phase() { return phase; }, get slots() { return slots; }, get left() { return left; }, get case() { return cs; }, get marks() { return marks; }, slotOf, geo, begin, toss, put(c) { cs = Object.assign({ coat: cs.coat }, c); }, get res() { return res; }, get open() { return open; }, share: () => ({ draw: drawShare, text: text() }) };
  return s;
};
})();
