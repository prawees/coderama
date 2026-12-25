/* โหมดยากสุดสุด: two patients at a time, three slaps and you are out, one minute on the clock (every right call buys a little more),
   and instead of เมด and ศัลย์ the services you would really have to phone. Every few patients some of the stalls change hands.
   Link: #hard. The departments and their cases are in data/wards.js. */
(() => {
const WM = window.WM, G = WM.G, C = G.C, K = C.K, E = G.ease, D = WM.DEPTS, PU = WM.punch, { headOf, nameOf, onFeet, refuse, missPage, missed, hater, sorted, unseen } = WM.toss;
const START = 60, SWAP = 6, SIDE = ['L0', 'R0', 'L1', 'R1', 'L2', 'R2', 'L3', 'R3', 'L4', 'R4'], BIG = ['ortho', 'ob', 'ped', 'surg', 'eye', 'ent', 'psy', 'skin'], SMALL = Object.keys(D).filter(d => !BIG.includes(d) && !['med', 'er', 'home'].includes(d));
/* there is no general เมด here, so its cases go to the service that would take them */
const POOL = {}; for (const d in WM.CASES) for (const c of WM.CASES[d]) { const to = c.sub || (d === 'med' ? c.ok[0] : d); (POOL[to] = POOL[to] || []).push(Object.assign({}, c, { to, hard: 1, ok: [...(c.ok || []), c.sub ? d : 0].filter(k => k && k !== 'med' && k !== to) })); }
const RANK = [[45, 'พี่เปลในตำนาน', 'รู้ทุกแผนก รู้ทุกทางลัด ลิฟต์ยังเปิดรอ'], [30, 'สมุดเบอร์เดินได้', 'จำได้ทุกแผนกขนาดนี้ เลิกเปิดสมุดเบอร์ได้แล้วค่ะ'], [18, 'รู้จักแทบทุกตึก', 'เก่งมากค่ะ แผนกไหนอยู่ตรงไหนรู้เกือบหมดแล้ว'], [8, 'เริ่มจำทางได้แล้ว', 'ดีขึ้นมากค่ะ ถามทางแค่สองรอบเอง'], [0, 'หลงอยู่ชั้นใต้ดิน', 'ขึ้นมาก่อนค่ะ แล้วค่อยเริ่มใหม่']], rank = n => RANK.find(r => n >= r[0]);
/** the biggest of two sizes that fits a card w wide with room px of height */
const fitIn = (t, b, w, room) => { const L = G.wrap(t, w - 7, b, 1, Math.floor(room / 15)), lh = L.length > 3 ? 15 : 16; if (L.length * lh <= room && L.every(l => G.tw(l, b) <= w - 4)) return { L, lh, up: 12, s: 1, b }; const sl = Math.round(16.5 * G.sm), M = G.wrap(t, w - 7, b, G.sm, Math.floor(room / sl)); if (b && M.some(l => G.tw(l, b, G.sm) > w - 4)) b = false; return { L: M, lh: sl, up: 11 * G.sm, s: G.sm, b }; };
/** layout of a card that says no: the refusal on top, the right department and the diagnosis in a coloured strip below */
const toldFit = (dx, n, w, h) => { const M = fitIn(dx, true, w, 17), two = M.L.length > 1, nh = two ? Math.round(16.5 * G.sm) + 3 : 19, bh = nh + M.L.length * M.lh + 1; return { M, nh, ns: !two && G.tw(n, 1) <= w - 6 ? 1 : G.sm, bh, top: h - bh - 2 }; };
const R = n => (Math.random() * n) | 0, mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

WM.scenes.hard = arg => {
  const duel = arg && arg.duel || null, foe = duel && WM.rival(duel); let rival = null, tape = [];
  let phase = 'intro', since = G.t, slots = {}, shut = {}, swap = {}, pts = [null, null], sel = 0, lives = 3, clock = START, used = 0, score = 0, combo = 0, hate = {}, miss = [], log = [], recent = [], selfs = [], mood = {}, quip = 0, drag = null, hot = null, banner = null, over = null, res = null, page = 0, teach = 0;
  const s = { title: 'โหมดยากสุดสุด | เวรแมว' };

  /* ---------- layout ---------- */
  const geo = () => {
    const W = G.W, H = G.H, ch = 66 + Math.round(G.cl((H - 300) * .25, 0, 12)), y0 = 34 + ch, sw = Math.max(54, Math.min(68, Math.floor(W * .3))), rh = Math.floor((H - y0 - 1) / 5), at = {}, mid = W - 2 * sw - 6, cx = W / 2, cw = Math.floor((W - 10) / 2);
    for (const k of SIDE) at[k] = { x: k[0] === 'L' ? 1 : W - sw - 1, y: y0 + k[1] * rh, w: sw, h: Math.min(56, rh - 2), dir: k[0] === 'L' ? 1 : -1 };
    const lw = Math.min(78, mid - 2), py = y0 + 35, ey = Math.round((py + 34 + H - 36) / 2 - 24); at.UP = { x: cx - lw / 2, y: ey, w: lw, h: 48, dir: 0 }; at.DN = { x: cx - lw / 2, y: H - 33, w: lw, h: 33, dir: 0 };
    for (const k in at) { const a = at[k], e = a.dir > 0 ? a.x + a.w : a.x; a.cx = a.x + a.w / 2; a.cy = a.y + a.h / 2; const lh = a.h > 41 ? 18 : 15; Object.assign(a, a.dir ? { C: [a.cx, a.y + a.h - lh - 1], P: [e + a.dir * 24, a.y + a.h - 22], T: [e + a.dir * 28, a.y + a.h - 18], O: { rest: Math.max(37, Math.min(44, a.h - lh + 3)) - 1 } } : k === 'UP' ? { C: [cx - 16, a.y + a.h - 20], P: [cx + 20, a.y - 14], T: [cx + 21, a.y - 10], O: { rest: 41 } } : { C: [cx - 16, a.y + 9], P: [cx + 20, a.y - 24], T: [cx + 22, a.y - 22], O: { rest: 41 } }); }
    const g = Math.min(20, Math.max(15, Math.floor(mid / 4))); return { at, sw, y0, cx, py, px: [cx - g, cx + g], card: [{ x: 4, y: 28, w: cw, h: ch }, { x: W - 4 - cw, y: 28, w: cw, h: ch }] };
  };
  const board = () => SIDE.map(k => swap[k] ? swap[k].d : slots[k]), slotOf = d => Object.keys(slots).find(k => slots[k] === d), right = p => [p.c.to, ...p.c.ok], busy = j => !pts[j] || !['wait', 'enter'].includes(pts[j].st);
  const inside = (a, x, y, m = 0) => x >= a.x - m && x < a.x + a.w + m && y >= a.y - m && y < a.y + a.h + m;

  /* ---------- flow ---------- */
  const begin = () => {
    phase = 'play'; since = G.t; rival = duel && WM.rival(duel); tape = []; lives = 3; clock = START; used = score = combo = 0; hate = {}; miss = []; log = []; recent = []; selfs = []; mood = {}; swap = {}; banner = over = res = drag = hot = null; page = 0; sel = 0; teach = WM.save.get('hardSeen') ? 0 : 2;
    const ds = mix([...mix(BIG).slice(0, 4), ...mix(SMALL).slice(0, 6)]); slots = { UP: 'er', DN: 'home' }; SIDE.forEach((k, i) => { slots[k] = ds[i]; shut[k] = -i * .05; }); pts = [null, null]; deal(0, .25); deal(1, .6); WM.A.music('rush'); WM.A.rate = 1.05; WM.A.sfx.open();
  };
  const deal = (j, wait = 0) => {
    const o = pts[1 - j], no = o ? o.c.to : '', L = []; for (const d of board()) if (d !== no) L.push(d, d, d, d); for (let i = 0; i < 6; i++) no !== 'er' && L.push('er'); for (let i = 0; i < 5; i++) no !== 'home' && L.push('home');
    let P, n = 0; do P = POOL[L[R(L.length)]]; while (P.every(q => recent.includes(q.q)) && n++ < 20); const c = unseen(P, recent); recent.push(c.q); if (recent.length > 90) recent.shift(); const g = geo(), full = Math.max(9, 18 - score * .22);
    pts[j] = { c, coat: WM.STREET[R(WM.STREET.length)], st: 'enter', t: -wait, left: full, full, x: g.px[j], y: g.py, r: 0, k: 1 }; if (busy(sel)) sel = j; if (!wait) WM.say(c.q);
  };
  const send = (j, k) => {
    const p = pts[j]; if (phase !== 'play' || over || busy(j) || p.t < 0 && p.st === 'enter' || (shut[k] !== undefined && shut[k] < .5)) return false;
    p.st = 'fly'; p.t = 0; p.x0 = p.x; p.y0 = p.y; p.to = k; p.no = !right(p).includes(slots[k]); drag = hot = null; WM.A.sfx.whoosh(); if (!busy(1 - j)) sel = 1 - j; if (teach && --teach === 0) WM.save.set('hardSeen', 1); return true;
  };
  const land = (p, j) => {
    const k = p.to, d = slots[k], a = geo().at[k];
    log.push(Object.assign({}, p.c, { m: p.no ? 0 : 1 }));
    tape.push([used * 10, p.no ? 0 : 1]); if (p.no) { lives--; combo = 0; hate[d] = (hate[d] || 0) + 1; miss.push(Object.assign({}, p.c, { sent: d })); mood[d] = { k: 'no', t: G.t }; p.st = 'smack'; p.t = 0; p.arm = { d, k, t: 0, n: miss.length }; WM.A.sfx.boing(); return; }
    score++; combo++; if (rival && rival.pass(score)) { banner = { s: `แซง${rival.name}แล้ว!`, t: G.t }; WM.A.sfx.fanfare(); } const plus = score <= 15 ? 2 : score <= 30 ? 1.5 : 1; clock = Math.min(START + 15, clock + plus); mood[d] = { k: 'yes', t: G.t }; G.pop('+' + plus, G.W / 2 + (rival ? 0 : 21), rival ? 40 : 20, { at: 'clock', c: '#8de0ab', l: .6, s: G.sm, vy: -10 });
    const hw = G.tw(p.c.dx, 1, G.sm) / 2 + 4; G.pop(p.c.dx, G.cl(a.cx, hw, G.W - hw), a.dir ? a.y + a.h * .45 : a.y - (d === 'er' ? 8 : 2), { at: k, c: '#fff', l: .8, s: G.sm, vy: -14 }); WM.A.sfx.ok(combo); G.buzz(12);
    if (d === 'er') { selfs.push({ t: 0, coat: p.coat, look: p.c.look }); WM.A.sfx.swat(); G.pop('เราจัดการเอง!', G.cl(a.cx, 40, G.W - 40), a.y - 20, { at: 'self', c: C.gold, l: .8, s: G.sm, vy: -14 }); } else { G.burst(a.cx, a.cy, [D[d].c, '#fff', C.gold], 10, 90); WM.A.sfx.stamp(); }
    p.st = 'gone'; p.t = 0; WM.A.rate = Math.min(1.4, 1.05 + score * .008); if (score % SWAP === 0) change();
  };
  /* some stalls change hands, but never the ones the patients on the floor are waiting for */
  const change = () => {
    const keep = pts.filter(p => p && p.st !== 'gone').flatMap(p => [p.c.to, ...p.c.ok]), now = board(), free = mix(SIDE.filter(k => !keep.includes(slots[k]))).slice(0, 4); if (!free.length) return; const big = now.filter(d => BIG.includes(d)).length, fresh = [...mix(SMALL.filter(d => !now.includes(d))), ...(big < 5 ? mix(BIG.filter(d => !now.includes(d))).slice(0, 2) : [])]; mix(fresh).slice(0, free.length).forEach((d, i) => { swap[free[i]] = { d, t: 0 }; });
    banner = { s: 'แผนกเปลี่ยนแล้ว!', t: G.t }; WM.A.sfx.curtain();
  };
  const gaveUp = p => { tape.push([used * 10, 2]); lives--; combo = 0; miss.push(Object.assign({}, p.c, { sent: null })); log.push(Object.assign({}, p.c, { m: 2 })); p.st = 'told'; p.t = 0; p.late = 1; p.said = 'รอไม่ไหวแล้ว'; WM.A.sfx.sad(); G.buzz(60); };
  const stopAll = why => { over = { t: 0, s: why }; drag = hot = null; WM.A.rate = 1; WM.A.sfx.bell(); };
  const finish = () => {
    phase = 'end'; since = G.t; over = null; const worst = Object.keys(hate).sort((a, b) => hate[b] - hate[a])[0] || null, best = WM.save.get('hardBest', 0); res = { ok: score, secs: Math.round(used), worst, n: worst ? hate[worst] : 0, miss, best: Math.max(best, score), isBest: score > best && score > 0 }; WM.save.set('hardBest', res.best); const T = Math.max(score * 4, Math.round(used * 10)); if (rival) res.race = WM.raced(rival, score, T); WM.net.run('hard', { n: score, t: T, tape: WM.tape.pack(tape) }); WM.played('hard'); WM.A.music('hub');
    WM.say(`consult ถูก ${score} ตัว`); (score >= 8 ? WM.A.sfx.fanfare : WM.A.sfx.sad)(); if (score >= 8) for (let q = 0; q < 3; q++) setTimeout(() => G.name === 'hard' && G.burst(G.W * (.25 + q * .25), 70, [C.gold, C.red, '#4a8fd6', '#46b574'], 18, 140), q * 160);
  };

  s.exit = () => { WM.A.rate = 1; }; s.drop = () => { drag = hot = null; }; s.again = () => begin;
  s.update = dt => {
    for (const k of SIDE) { const w = swap[k]; if (w) { w.t += dt; if (w.t < .2) shut[k] = 1 - w.t / .2; else { if (slots[k] !== w.d) slots[k] = w.d; shut[k] = G.cl((w.t - .25) / .25); if (w.t > .5) { shut[k] = 1; delete swap[k]; } } } else if (phase !== 'intro') shut[k] = Math.min(1, (shut[k] === undefined ? 1 : shut[k]) + dt * 3.4); }
    selfs = selfs.filter(q => (q.t += dt) < .8); if (phase === 'end' && !page && res.worst) { const a = G.t - since - .9; if (a >= 0 && a < dt) WM.A.sfx.meow(.75, 1); } if (phase !== 'play') return;
    if (over) { over.t += dt; if (over.t > 1.1) finish(); } else { const was = clock; clock -= dt; used += dt; if (clock < 10 && Math.ceil(clock) !== Math.ceil(was)) WM.A.sfx.tick(); if (clock <= 0) { clock = 0; stopAll('หมดเวลา!'); } }
    const g = geo();
    pts.forEach((p, j) => {
      if (!p) return; p.t += dt; const hx = g.px[j], hy = g.py, a = p.to && g.at[p.to], arc = (x0, y0, x1, y1, q, h) => { p.x = x0 + (x1 - x0) * q; p.y = y0 + (y1 - y0) * q - Math.sin(q * 3.1416) * h; };
      if (p.st === 'enter') { if (p.t > .22) { p.st = 'wait'; p.t = 0; if (busy(sel)) sel = j; } }
      if (p.st === 'wait') {
        if (!over) { p.left -= dt * (teach === 2 ? .35 : 1); if (p.left < 2.5 && Math.floor(p.left * 3) !== Math.floor((p.left + dt) * 3)) WM.A.sfx.tick(); if (p.left <= 0) return gaveUp(p); }
        if (drag && drag.j === j && drag.on) { p.x += (G.ptr.x - p.x) * Math.min(1, dt * 24); p.y += (G.ptr.y - p.y) * Math.min(1, dt * 24); hot = near(G.ptr.x, G.ptr.y); } else { p.x += (hx - p.x) * Math.min(1, dt * 16); p.y += (hy - p.y) * Math.min(1, dt * 16); }
      } else if (p.st === 'fly') { const q = Math.min(1, p.t / .16), [tx, ty] = p.no ? a.P : [a.cx, a.cy - 4]; arc(p.x0, p.y0, tx, ty, q, 10); p.r = (tx < p.x0 ? -1 : 1) * q * 6.283; p.k = p.no ? 1 : 1 - q * .4; if (q >= 1) land(p, j); }
      else if (p.st === 'smack') { p.arm.t += dt; p.r = Math.sin(G.t * 30) * .05; if (p.arm.t >= PU.HIT) { p.arm.hit = [p.x - a.dir * 8, p.y]; p.said = refuse(p.arm.d, p.c, quip++); p.st = 'back'; p.t = 0; p.x0 = p.x; p.y0 = p.y; G.kick(4); WM.A.sfx.swat(); G.buzz([30, 30, 40]); G.burst(p.arm.hit[0], p.arm.hit[1], ['#fff', C.gold], 10, 120); if (lives <= 0 && !over) stopAll('โดนตบครบ 3 ที!'); } }
      else if (p.st === 'back') { p.arm.t += dt; const q = Math.min(1, p.t / .36); arc(p.x0, p.y0, hx, hy, q, 26); p.r = (a.dir || 1) * (1 - q) * 9; if (q >= 1) { p.st = 'told'; p.t = 0; p.r = 0; G.puff(hx, hy + 26); } }
      else if (p.st === 'told') { if (p.arm) p.arm.t += dt; p.r = Math.sin(G.t * 9) * .12; if (lives <= 0 && !over) stopAll('โดนตบครบ 3 ที!'); if (p.t > (over ? 9 : 1.7)) { p.st = 'auto'; p.t = 0; p.r = 0; p.x0 = p.x; p.y0 = p.y; p.to = slotOf(p.c.to); if (p.to) mood[p.c.to] = { k: 'yes', t: G.t + .2 }; } }
      else if (p.st === 'auto') { const b = a || g.at.DN, q = Math.min(1, p.t / .3); arc(p.x0, p.y0, b.cx, b.cy, q, 24); p.k = 1 - q * .4; if (q >= 1) { p.st = 'gone'; p.t = 0; WM.A.sfx.stamp(); } }
      else if (p.st === 'gone' && p.t > .16 && !over) deal(j);
    });
    if (busy(sel) && !busy(1 - sel)) sel = 1 - sel;
  };

  /* ---------- touch: tap a patient or a card to pick it, tap a stall to send it. Dragging works too ---------- */
  const near = (x, y) => { const g = geo(); let best = null, bd = 30; for (const k in slots) { const a = g.at[k], dx = Math.max(a.x - x, 0, x - a.x - a.w), dy = Math.max(a.y - y, 0, y - a.y - a.h), d = Math.hypot(dx, dy); if (d < bd) { bd = d; best = k; } } return best; };
  const press = (x, y) => {
    if (phase !== 'play' || over) return null; const g = geo(); for (const k in slots) if (inside(g.at[k], x, y, 1)) { if (!busy(sel)) send(sel, k); return null; }
    let j = g.card.findIndex(a => inside(a, x, y, 2)); if (j < 0 && Math.abs(y - g.py) < 36 && Math.abs(x - g.cx) < 44) j = x < g.cx ? 0 : 1; if (j < 0 || !pts[j]) return null; if (pts[j].st === 'told' && pts[j].t > .35) { pts[j].t = 9; return null; } if (busy(j)) return null; if (sel !== j) WM.A.sfx.tap(); sel = j; return j;
  };
  s.down = (x, y) => { if (phase === 'end' && !page) since = Math.min(since, G.t - 9); const j = press(x, y); if (j !== null) drag = { j, x, y, on: false }; };
  s.extra = (x, y) => { press(x, y); };
  s.move = (x, y) => { if (drag && !drag.on && Math.hypot(x - drag.x, y - drag.y) > 9 && !busy(drag.j)) { drag.on = true; } };
  s.up = (x, y, vx, vy) => { const d = drag; drag = null; hot = null; if (!d || !d.on || busy(d.j)) return; const v = Math.hypot(vx, vy), k = near(x + (v > 160 ? vx * .1 : 0), y + (v > 160 ? vy * .1 : 0)); if (k) send(d.j, k); };
  s.key = (k, code) => { if (phase !== 'play') return false; if (['Tab', 'Space', 'ArrowLeft', 'ArrowRight'].includes(code)) { const j = code === 'ArrowLeft' ? 0 : code === 'ArrowRight' ? 1 : 1 - sel; if (!busy(j)) { sel = j; WM.A.sfx.tap(); } return true; } };

  /* ---------- drawing ---------- */
  const face = d => { const m = mood[d], q = m ? G.t - m.t : 9; return m && q > -.05 && q < (m.k === 'yes' ? .7 : 1.4) ? m.k === 'yes' ? { eyes: 'happy', mouth: 'open' } : { eyes: 'angry', mouth: 'fang' } : Math.sin(G.t * .9 + d.length * 5 + d.charCodeAt(0)) > .985 ? { eyes: 'shut' } : {}; };
  const glow = (a, m = 1) => { const c = Math.floor(G.t * 12) % 2 ? '#fff' : C.gold; G.rect(a.x - m, a.y - m, a.w + 2 * m, 2, c); G.rect(a.x - m, a.y + a.h + m - 2, a.w + 2 * m, 2, c); G.rect(a.x - m, a.y, 2, a.h, c); G.rect(a.x + a.w + m - 2, a.y, 2, a.h, c); };
  const striking = d => pts.some(p => p && p.arm && p.arm.d === d && p.arm.t < PU.END);
  /** a low stall: the cat peeps over a counter with the name on it */
  const stall = k => {
    const a = geo().at[k], d = slots[k], q = D[d], op = G.cl(shut[k] === undefined ? 1 : shut[k]), { x, y, w, h } = a, lh = h > 41 ? 18 : 15, by = y + h - lh, n = nameOf(d, 1), big = lh > 15 && G.tw(n, 1) <= w - 5; G.rect(x + 1, y + 2, w, h, 'rgba(29,63,99,.25)'); G.box(x, y, w, h, '#1f2850'); G.rect(x + 2, y + 1, w - 4, 3, q.c);
    if (op > .3 && !striking(d)) { const m = mood[d], hop = m && m.k === 'yes' && G.t - m.t < .3 && G.t > m.t ? 2 : 0, up = Math.min(44, by - y + 3); G.g.save(); G.g.beginPath(); G.g.rect(x - 2, y - 3, w + 4, by - y + 3); G.g.clip(); G.img(headOf(d, face(d)), x + (w - 46) / 2 + (hot === k ? a.dir * 2 : 0), by - Math.max(37, up) - hop + (Math.sin(G.t * 2 + x + y) > .5 ? 1 : 0)); G.g.restore(); }
    if (op < 1) { const hh = Math.round((by - y - 1) * (1 - E.out(op))); G.rect(x + 1, y + 1, w - 2, hh, '#a9b4cc'); for (let j = 0; j < hh; j += 4) G.rect(x + 1, y + 1 + j, w - 2, 1, '#7f8ba8'); }
    G.rect(x - 1, by - 1, w + 2, 1, K); G.rect(x + 1, by, w - 2, lh - 1, op > .3 ? q.d : '#525d7a'); if (op > .3) G.txt(n, x + w / 2, by + (big ? 14 : lh > 15 ? 12 : 11), { al: 'c', b: true, c: '#fff', o: K, s: big ? 1 : G.sm }); if (hot === k) glow(a);
  };
  const erDesk = () => {
    const a = geo().at.UP, { x, y, w, h } = a, by = y + h - 19, m = mood.er, q = m ? G.t - m.t : 9, no = m && m.k === 'no' && q < 1.4, work = selfs.length; G.rect(x + 1, y + 3, w, h, 'rgba(29,63,99,.25)'); G.box(x, y, w, h, '#ffe9ec'); G.rect(x + 2, y + 2, w - 4, by - y - 2, '#ffd3d9'); for (const xx of [x + 4, x + w - 13]) { G.rect(xx + 3, y + 4, 3, 9, C.red); G.rect(xx, y + 7, 9, 3, C.red); }
    const on = selfs.find(u => u.t < .5); if (!striking('er') && !on) { G.g.save(); G.g.beginPath(); G.g.rect(x, y - 14, w, by - y + 14); G.g.clip(); G.img(headOf('er', work ? { eyes: 'angry', mouth: 'smirk' } : no ? { eyes: 'angry', mouth: 'fang' } : { eyes: 'sleepy' }), x + w / 2 - 23, by - 42 + (Math.sin(G.t * 2.4) > .4 ? 1 : 0)); G.g.restore(); }
    G.rect(x - 1, by - 1, w + 2, 21, K); G.rect(x, by, w, 18, D.er.c); G.rect(x, by, w, 1, '#ff96a4'); G.rect(x, by + 16, w, 2, D.er.d); G.txt('ER เราเอง', x + w / 2, by + 13, { al: 'c', b: true, c: '#fff', o: D.er.d, s: G.tw('ER เราเอง', 1) > w - 3 ? G.sm : 1 }); if (hot === 'UP') glow(a);
    if (on) PU.treat(onFeet('er', { mouth: 'smirk' }), a.cx, a.C[1], on.t); for (const u of selfs) if (u.t >= .5) { const f = (u.t - .5) / .3; G.img(WM.cat(Object.assign({}, u.look, { coat: u.coat, eyes: 'happy', mouth: 'open', hat: 'bandage', pose: 'fly' })), a.cx - 23 + f * 60, a.y - 20 - Math.sin(f * 3.1) * 18, { r: f * 3 }); }
  };
  const door = () => { const a = geo().at.DN, { x, y, w } = a, m = mood.home, q = m ? G.t - m.t : 9; if (q > 0 && q < 1.4 && !striking('home')) G.img(headOf('home', face('home')), x + w / 2 - 23 - (m.k === 'no' ? 16 : 0), y - 32); G.box(x, y + 9, w, 23, D.home.c, { hi: '#86dda6', lo: D.home.d }); G.txt('กลับบ้าน', x + w / 2, y + 25, { al: 'c', b: true, sh: D.home.d, s: G.tw('กลับบ้าน', 1) > w - 6 ? G.sm : 1 }); if (hot === 'DN') glow(a); };
  const card = j => {
    const g = geo(), { x, y, w, h } = g.card[j], p = pts[j], on = sel === j && !busy(j) && !over, told = p && (p.st === 'back' || p.st === 'told'), gone = !p || p.st === 'gone' || p.st === 'enter' && p.t < 0, tx = G.cl(g.px[j], x + 8, x + w - 8), edge = on ? C.gold : K;
    if (on) { G.rect(x - 2, y, w + 4, h, K); G.rect(x, y - 2, w, h + 4, K); G.rect(x - 1, y - 1, w + 2, h + 2, K); } G.box(x, y, w, h, gone ? '#b9c6de' : told ? '#ffe3df' : on ? '#fffef8' : '#eee8d6', { e: edge }); if (on) { G.rect(x + 1, y + 1, w - 2, 1, C.gold); G.rect(x + 1, y + h - 2, w - 2, 1, C.gold); G.rect(x + 1, y + 2, 1, h - 4, C.gold); G.rect(x + w - 2, y + 2, 1, h - 4, C.gold); }
    if (!gone) for (let i = 0; i < 5; i++) { G.rect(tx - 5 + i, y + h + i - (on ? 1 : 0), 11 - 2 * i, 1, K); if (i < 4) G.rect(tx - 4 + i, y + h + i - (on ? 2 : 1), 9 - 2 * i, 1, told ? '#ffe3df' : on ? C.gold : '#eee8d6'); } if (gone) return; const fit = (t, b, room) => fitIn(t, b, w, room), put = (f, y0, room, o) => G.lines(f.L, x + w / 2, Math.round(y0 + f.up + (room - f.L.length * f.lh) / 2), f.lh, Object.assign({ al: 'c', s: f.s, b: f.b }, o));
    if (told) { const d = p.c.to, n = '→ ' + nameOf(d, 1), { M, nh, ns, bh, top } = toldFit(p.c.dx, n, w, h); put(fit(p.said, true, top - 1), y + 1, top, { c: C.red2 }); G.rect(x + 1, y + top, w - 2, 1, K); G.rect(x + 1, y + top + 1, w - 2, bh, D[d].d); if (ns === 1 && M.s === 1 && M.b) { G.lines([n, M.L[0]], x + w / 2, y + top + 15, 16, { al: 'c', b: true, cs: ['#fff', '#ffe08a'], o: K }); return; } G.txt(n, x + w / 2, y + top + (nh > 17 ? 15 : 12), { al: 'c', b: true, c: '#fff', o: K, s: ns }); put(M, y + top + nh, M.L.length * M.lh, { c: '#ffe08a', o: K }); return; }
    const k = G.cl(p.left / p.full), bw = w - 8; put(fit(p.c.q, false, h - 9), y + 1, h - 8, { c: K }); G.rect(x + 4, y + h - 7, bw, 3, '#cfc5a6'); G.bar(x + 4, y + h - 7, bw, 3, k, k > .5 ? '#46b574' : k > .25 ? '#f0a02e' : C.red);
  };
  const patient = j => {
    const p = pts[j]; if (!p || p.st === 'gone' || p.st === 'enter' && p.t < 0) return; const air = ['fly', 'smack', 'back'].includes(p.st), low = p.st === 'wait' && p.left / p.full < .3, on = sel === j && p.st === 'wait' && !over, held = drag && drag.on && drag.j === j; let ex = {}, oy = 0, jx = 0;
    if (p.st === 'smack') ex = { eyes: 'wow', mouth: 'o' }; else if (p.st === 'back' || p.st === 'told') ex = p.late ? { eyes: 'cry', mouth: 'frown' } : { eyes: 'dizzy', mouth: 'o' }; else if (p.st === 'auto') ex = { eyes: 'happy', mouth: 'open' }; else if (low) { ex = { eyes: 'angry', mouth: 'frown' }; jx = Math.floor(G.t * 22) % 2 * 2 - 1; } if (p.st === 'enter') oy = (1 - E.back(Math.min(1, p.t / .22))) * 40; else if (on && !held) oy = -Math.abs(Math.sin(G.t * 6)) * 3;
    if (!air) { G.g.globalAlpha = .25; G.rect(p.x - 12, geo().py + 28, 24, 4, '#1d3f63'); G.g.globalAlpha = 1; } G.img(WM.cat(Object.assign({ coat: p.coat, eyes: 'open', mouth: 'flat' }, p.c.look, ex, { pose: air || held ? 'fly' : 'sit' })), p.x - 23 * p.k + jx, p.y - 32 * p.k + oy, { s: p.k, r: p.r || .0001 });
    if (p.st === 'told') for (let i = 0; i < 3; i++) { const a = G.t * 6 + i * 2.1; G.rect(p.x + Math.cos(a) * 15, p.y - 26 + Math.sin(a) * 4, 3, 3, C.gold); }
  };
  const slaps = word => pts.forEach(p => { const a = p && p.arm; if (!a || a.t > .75) return; const q = geo().at[a.k]; if (!word) { if (a.hit && a.t - PU.HIT < .2) PU.hit(a.hit[0], a.hit[1], a.t - PU.HIT, a.n, { star: 1 }); if (a.t < PU.END) PU.slap(onFeet(a.d), q.C[0], q.C[1], q.T, q.dir || 1, a.t, q.O); } else if (a.hit) { const c = geo().card[0]; PU.hit(a.hit[0], a.hit[1], a.t - PU.HIT, a.n, { word: 1, s: 4 / 3, wy: Math.max(a.hit[1] - 20, c.y + c.h + 32) }); } });
  const hud = () => {
    G.rect(-8, 0, G.W + 16, 24, '#5a2140'); G.rect(-8, 24, G.W + 16, 2, K); G.homeBtn(); G.muteBtn(); const W = G.W, t = Math.max(0, Math.ceil(clock)), low = clock < 10; for (let j = 0; j < 3; j++) { G.g.globalAlpha = j < lives ? 1 : .28; WM.paw(29 + j * 13, 7, j < lives ? '#ff7d8e' : '#fff'); G.g.globalAlpha = 1; }
    G.txt(String(t), W / 2, 18, { al: 'c', b: true, c: low ? (Math.floor(G.t * 6) % 2 ? '#fff' : '#ff8f9c') : C.gold, o: K, s: low ? 4 / 3 : 1 }); const cw = rival ? rival.chip(W - 27, 3, used, score, 'r') + 4 : 0; G.txt(rival ? String(score) : `${score} ตัว`, W - 29 - cw, 17, { al: 'r', b: true, c: '#fff', o: K, s: rival ? 1 : G.sm }); const k = G.cl(clock / START); G.rect(0, 23, W, 3, K); G.bar(0, 23, W, 2, k, low ? C.red : C.gold);
  };
  s.draw = () => {
    if (phase === 'intro') return intro(); const g = geo(), W = G.W; WM.floor(-8, 0, W + 16, G.H + 8); G.rect(-8, 24, W + 16, 70, '#8a3a5c'); G.rect(-8, 93, W + 16, 1, K); SIDE.forEach(stall); door(); erDesk(); [1 - sel, sel].forEach(patient); slaps(0); slaps(1); if (phase === 'end') return end(); card(1 - sel); card(sel); hud();
    if (teach && !over && pts[sel] && pts[sel].st === 'wait') { const y = g.at.UP.y + g.at.UP.h + 18; const w = G.tw('จะ consult', 1); G.lines(['แตะแผนกที่', 'จะ consult'], g.cx, y, 16, { al: 'c', b: true, c: '#fff', o: '#29366f', s: w < g.at.R0.x - g.at.L0.x - g.sw ? 1 : G.sm }); }
    const strip = (t, c, q, len) => { const k = q < .12 ? q / .12 : q > len - .12 ? (len - q) / .12 : 1, y = g.at.UP.y + 2; if (k <= 0) return; G.rect(-8, y - 14 * k, W + 16, 28 * k, K); G.rect(-8, y - 12 * k, W + 16, 24 * k, c); if (k > .8) G.txt(t, W / 2, y + 6, { al: 'c', b: true, c: '#fff', o: K, s: 4 / 3 }); };
    if (over) strip(over.s, '#b8323f', over.t, 1.2); else if (banner && G.t - banner.t < 1.25) strip(banner.s, '#29366f', G.t - banner.t, 1.25);
  };

  /* ---------- before and after ---------- */
  const intro = () => {
    const W = G.W, H = G.H, room = Math.max(0, H - 300), tight = H < 318, top = tight ? 18 : 27 + Math.round(room * .1); G.rect(-9, -9, W + 18, H + 18, '#5a2140'); for (let j = 0; j < 12; j++) G.rect(-9, j * 32 + (G.t * 14) % 32 - 32, W + 18, 15, '#662849'); G.homeBtn(); G.muteBtn(); if (!foe) WM.sign('hard'); if (!tight) G.txt('โยนเคส', W / 2, top + 6, { al: 'c', b: true, c: '#ffd9e1' }); const k = G.tw('ยากสุดสุด', 1) * 3 < W - 10 ? 3 : 2; G.txt('ยากสุดสุด', W / 2, top + (k === 3 ? 50 : 40), { al: 'c', b: true, s: k, c: C.gold, o: K, sh: '#b8323f' });
    const y = top + (k === 3 ? 62 : 52), L = SMALL, step = 47, off = (G.t * 26) % (L.length * step); G.rect(-9, y, W + 18, 52, '#29366f'); G.rect(-9, y, W + 18, 1, K); for (let i = 0; i < L.length; i++) { const x = ((i * step - off) % (L.length * step) + L.length * step) % (L.length * step) - step; if (x > -step && x < W) G.img(headOf(L[i]), x, y + 5 + (Math.sin(G.t * 5 + i) > 0 ? 1 : 0)); } G.rect(-9, y + 50, W + 18, 3, K);
    let yy = y + (tight ? 57 : 60) + Math.round(room * .08); const F = [['3', 'ชีวิต'], ['60', 'วินาที'], ['2', 'ตัวพร้อมกัน']], ws = F.map(q => G.tw(q[1], 0, G.sm)), pad = (W - 24 - ws[0] - ws[1] - ws[2]) / 3; let fx = 8; F.forEach(([a, b], i) => { const x = Math.round(fx), fw = Math.round(ws[i] + pad); fx += ws[i] + pad + 4; G.box(x, yy, fw, 37, '#fffdf4', { lo: '#e5dcc0' }); G.txt(a, x + fw / 2, yy + 19, { al: 'c', b: true, s: 4 / 3, c: C.red2 }); G.txt(b, x + fw / 2, yy + 32, { al: 'c', c: K, s: G.sm }); }); yy += tight ? 50 : 52; G.txt('consult ถูก ได้เวลาเพิ่ม', W / 2, yy, { al: 'c', b: true, c: '#fff' }); yy += (tight ? 7 : 8) + Math.round(room * .08);
    WM.talk('ann', 'พี่แอน', foe ? `${foe.name}ทำไว้ ${foe.n} ตัว\nใน ${WM.secs(foe.t)}` : `มี ${BIG.length + SMALL.length} แผนกนะคะ\nอย่า consult แต่เมด`, yy, { since }); G.btn('go', 8, H - 36, W - 16, 28, foe ? 'เริ่มดวล' : 'รับคนไข้', begin, { main: true, pulse: true, skin: 'gold' });
  };
  const text = () => [`โยนเคส โหมดยากสุดสุด 🐱`, `consult ถูก ${res.ok} ตัว ก่อนหมดแรง`, `ตำแหน่ง: ${rank(res.ok)[1]}`, res.worst ? `แผนกที่ไม่อยากเห็นหน้าเรา: ${nameOf(res.worst, 1)}` : 'ไม่โดนตบเลยสักที', WM.link('hard')].join('\n');
  const drawShare = () => {
    const d = res.worst, cast = SMALL.filter(k => k !== d), at = res.ok % cast.length; WM.cardFrame('โยนเคส ยากสุดสุด', '#7a2748', [0, 1, 2, 3].map(i => D[cast[(at + i * 5) % cast.length]].cat)); G.txt(`${res.ok} ตัว`, 90, 108, { al: 'c', b: true, s: 3, c: '#fff', o: K, sh: K }); const r = rank(res.ok)[1]; G.txt(r, 90, 137, { al: 'c', b: true, c: C.gold, o: K, s: G.tw(r, 1) * 4 / 3 < 160 ? 4 / 3 : 1 }); hater(d, 1);
  };
  const end = () => {
    WM.dim(.88); G.homeBtn(); G.muteBtn(); if (page) return missPage(sorted(log), page, n => { page = n; if (!n) since = G.t - 9; }); const W = G.W, H = G.H, cx = W / 2, rk = rank(res.ok), fy = H - WM.FOOT, gap = G.cl(Math.floor((fy - 186) / 6), 0, 11), low = gap < 5, at = WM.steps(since), rise = WM.rise; let y = 5 + gap; G.txt('โหมดยากสุดสุด', cx, 17, { al: 'c', b: true, c: '#ff9fb0' });
    y += 14 + gap * .6; G.txt(`${res.ok} ตัว`, cx, Math.round(y + 40 - (1 - E.back(at(0, .35))) * 12), { al: 'c', b: true, s: 3, c: '#fff', o: K, sh: K }); y = Math.round(y + 46 + gap * .5); const y1 = y, y2 = y + 20 + gap, sub = res.isBest ? 'สถิติใหม่!' : `สถิติของคุณ ${res.best} ตัว`; rise(at(.4), () => G.txt(rk[1], cx, y1 + 13, { al: 'c', b: true, c: C.gold, s: !low && G.tw(rk[1], 1) * 4 / 3 < W - 12 ? 4 / 3 : 1 }), 10); rise(at(.65), () => G.txt(sub, cx, y2 + 7, { al: 'c', b: G.tw(sub, 1) <= W - 6, c: '#fff', s: low ? G.sm : 1 }), 10); y = y2 + 13 + gap;
    const y3 = y, y0 = y + 26 + gap; res.race ? WM.raceSlip(res.race, y3, at(.8)) : WM.slip('hard', y3, at(.8));
    if (res.worst) { const d = res.worst, n = nameOf(d, 1), x = Math.min(60, W - 15 - G.tw('ไม่อยากเห็นหน้าคุณ')); rise(at(1), () => { G.box(6, y0, W - 12, 60, '#fffdf4', { lo: '#e5dcc0', drop: true }); G.img(headOf(d, { eyes: 'angry', mouth: 'fang' }), 9, y0 + 9); G.txt(n, x, y0 + 17, { b: true, c: D[d].d }); G.txt('ไม่อยากเห็นหน้าคุณ', x, y0 + 35, { c: K }); G.txt(`ตบกลับไป ${res.n} ที`, x, y0 + 52, { c: '#5d6684' }); }, 60); } else rise(at(1), () => WM.talk('ann', 'พี่แอน', rk[2], y0, { since: since + 1.2 }));
    WM.foot('hard', at, 1.5, { share: () => WM.share({ draw: drawShare, text: text(), file: 'yon-hard' }), dare: `โหมดยากสุดสุด consult ถูก ${res.ok} ตัว`, a: [missed(res.miss.length, (W - 22) / 2), () => { if (log.length) page = 1; }], b: ['เล่นใหม่', begin, 'red'] });
  };
  WM.A.music('hub');
  s.timed = () => phase === 'play'; s.dbg = { get log() { return log; }, set log(v) { log = v; }, get phase() { return phase; }, get pts() { return pts; }, get slots() { return slots; }, get sel() { return sel; }, get score() { return score; }, get lives() { return lives; }, get clock() { return clock; }, set clock(v) { clock = v; }, set score(v) { score = v; }, get res() { return res; }, get miss() { return miss; }, geo, send, begin, change, slotOf, right, fitIn, toldFit, POOL, SMALL, BIG, put(j, d, q) { const c = POOL[d].find(c => !q || c.q.includes(q)); pts[j].c = c; pts[j].left = pts[j].full; }, show(o) { res = o; phase = 'end'; since = G.t - 9; }, share: () => ({ draw: drawShare, text: text() }) };
  return s;
};
})();
