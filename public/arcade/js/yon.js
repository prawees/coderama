/* โยนเคส: fling each patient cat to the right department before they give up waiting.
   Daily = 12 cases, the same for everyone. Long shift = endless, three swats and you are out. */
(() => {
const WM = window.WM, G = WM.G, C = G.C, K = C.K, E = G.ease, D = WM.DEPTS;
const GUEST = ['skin', 'ent', 'eye', 'psy'], HOME_SLOTS = { LT: 'ortho', RT: 'ob', RB: 'ped', LM: 'med', RM: 'surg', UP: 'er', DN: 'home' };
const KEYS = { KeyQ: 'LT', KeyA: 'LM', KeyZ: 'LB', KeyE: 'RT', KeyD: 'RM', KeyC: 'RB', KeyW: 'UP', KeyX: 'DN', KeyS: 'DN', ArrowUp: 'UP', ArrowDown: 'DN', ArrowLeft: 'LM', ArrowRight: 'RM', Numpad7: 'LT', Numpad4: 'LM', Numpad1: 'LB', Numpad9: 'RT', Numpad6: 'RM', Numpad3: 'RB', Numpad8: 'UP', Numpad2: 'DN' };
const HINT = { LT: 'Q', LM: 'A', LB: 'Z', RT: 'E', RM: 'D', RB: 'C', UP: 'W', DN: 'X' }, mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
/** a big front paw, pads facing you */
const paws = {}, pawOf = coat => paws[coat] || (paws[coat] = (() => { const c = WM.COATS[coat], p = new WM.Px(22, 22), f = c.pat === 'point' ? c.mark : c.belly || c.light; p.blob(11, 12, 8.6, 7.6, f).blob(5, 7, 3, 3, f).blob(11, 5, 3, 3, f).blob(17, 7, 3, 3, f).shade(f, c.dark, null, 2).outline(); p.blob(11, 14, 4, 3, '#f6a5b4'); for (const [x, y] of [[5, 7], [11, 5], [17, 7]]) p.rect(x - 1, y - 1, 2, 3, '#f6a5b4'); return p.canvas(); })());

/* ---------- picking cases ---------- */
/** the shift for a given day, the same for everyone. Replays the calendar from day 1 so each department always serves the case it has not used for longest */
const daily = WM.yonDaily = day => {
  const last = {}; let shift;
  for (let d = 1; d <= Math.max(1, day); d++) {
    const r = WM.rng(d * 7919 + 13), guest = GUEST[(d - 1) % 4], corner = r.mix(['ortho', 'ob', 'ped', guest]);
    const add = (to, easy) => { const L = WM.CASES[to].filter(c => (!easy || c.easy) && last[c.q] !== d), old = Math.min(...L.map(c => last[c.q] || 0)), c = r.pick(L.filter(c => (last[c.q] || 0) === old)); last[c.q] = d; return Object.assign({ to, coat: r.pick(WM.STREET) }, c); };
    const list = [...corner.slice(0, 3).map(k => add(k, true)), ...r.mix(['med', 'surg', 'home', corner[3]]).map(k => add(k)), ...r.mix(['er', 'er', ...r.mix(['med', 'surg', 'ob', 'ped', 'ortho', guest, 'home']).slice(0, 3)]).map(k => add(k))];
    shift = { guest, list };
  }
  return shift;
};
const RANK = [[12, 'อินเทิร์นในตำนาน', 'ส่งถูกหมดเลย พี่ขอเบอร์ไว้ปรึกษานะคะ'], [10, 'พยาบาลไว้ใจ', 'ดีมากค่ะ เกือบไม่ต้องโทรขอโทษใคร'], [7, 'พอฝากเวรได้', 'โอเคค่ะ ยังไม่มีใครร้องเรียน'], [4, 'โดนโทรตามทั้งคืน', 'สายไม่ว่างเลยนะคะคืนนี้'], [0, 'คนไข้เดินไปเองไวกว่า', 'พักก่อนนะคะ ปล่อยให้ป้ายบอกทางทำงาน']];
const rank = n => RANK.find(r => n >= r[0]);

WM.scenes.yon = () => {
  const day = WM.day(), saved = WM.save.get('yon'), done = saved && saved.day === day ? saved : null, today = daily(day);
  let mode = 'daily', phase = done ? 'end' : 'intro', slots = {}, open = [], shut = {}, i = 0, marks = [], hate = {}, miss = [], used = 0, combo = 0, lives = 3, recent = [], rnd = Math.random;
  let cs = null, pt = null, left = 0, full = 1, t = 0, since = G.t, target = null, wrong = null, drag = false, aim = null, card = null, arm = null, mood = {}, page = 0, res = done, teach = false, quip = 0, banner = null, wake = -1;
  const look = (extra, pose) => WM.cat(Object.assign({ coat: cs.coat, eyes: 'open', mouth: 'flat' }, cs.look, extra, pose && { pose }));

  /* ---------- layout ---------- */
  const geo = () => {
    const W = G.W, H = G.H, y0 = 96, sw = Math.max(56, Math.min(74, Math.floor(W * .312))), rh = Math.floor((H - y0 - 2) / 3), sh = Math.min(76, rh - 4), mid = Math.round((y0 + 46 + H - 34) / 2) + 2, at = {};
    ['T', 'M', 'B'].forEach((r, j) => { at['L' + r] = { x: 2, y: y0 + j * rh, w: sw, h: sh }; at['R' + r] = { x: W - sw - 2, y: y0 + j * rh, w: sw, h: sh }; });
    const lw = Math.min(78, W - 2 * sw - 10); at.UP = { x: (W - lw) / 2, y: y0, w: lw, h: 46 }; at.DN = { x: (W - lw) / 2, y: H - 34, w: lw, h: 34 };
    for (const k in at) { const a = at[k]; a.cx = a.x + a.w / 2; a.cy = a.y + (k === 'UP' ? 30 : k === 'DN' ? 16 : a.h * .5); }
    return { at, mid, cx: W / 2, y0 };
  };
  const slotOf = d => Object.keys(slots).find(k => slots[k] === d);
  const aimAt = (dx, dy) => { const g = geo(), a = Math.atan2(dy, dx); let best = null, bd = 9; for (const k of open) { const p = g.at[k], q = Math.abs(Math.atan2(Math.sin(a - Math.atan2(p.cy - g.mid, p.cx - g.cx)), Math.cos(a - Math.atan2(p.cy - g.mid, p.cx - g.cx)))); if (q < bd) { bd = q; best = k; } } return best; };

  /* ---------- flow ---------- */
  const unlock = keys => { const fresh = keys.filter(k => !open.includes(k)); fresh.forEach(k => { shut[k] = 0; }); open = keys; if (fresh.length) WM.A.sfx.open(); return fresh; };
  const begin = m => {
    mode = m; i = 0; marks = []; hate = {}; miss = []; used = 0; combo = 0; lives = 3; recent = []; open = []; shut = {}; mood = {}; res = null; card = null; arm = null; page = 0;
    slots = Object.assign({ LB: today.guest }, HOME_SLOTS); teach = m === 'daily' && !WM.save.get('yonSeen'); rnd = Math.random;
    if (m === 'endless') { reshuffle(); unlock(['LT', 'RT', 'LB', 'RB', 'LM', 'RM', 'UP', 'DN']); } else unlock(['LT', 'RT', 'LB', 'RB']);
    WM.A.music('rush'); WM.A.rate = 1; next();
  };
  const reshuffle = () => { const r = WM.rng((Math.random() * 1e9) | 0), six = r.mix(['ortho', 'ob', 'ped', 'med', 'surg', ...GUEST]).slice(0, 6); slots = { UP: 'er', DN: 'home' };['LT', 'RT', 'LB', 'RB', 'LM', 'RM'].forEach((k, j) => { slots[k] = six[j]; shut[k] = 0; }); };
  const next = () => {
    if (mode === 'daily') {
      if (i >= 12) return finish(); if (i === 3) { unlock(['LT', 'RT', 'LB', 'RB', 'LM', 'RM', 'DN']); banner = { s: 'เปิดครบทุกแผนก', t: G.t }; } if (i === 7) { unlock(['LT', 'RT', 'LB', 'RB', 'LM', 'RM', 'DN', 'UP']); banner = { s: 'เปิดห้องกู้ชีพ!', t: G.t, c: '#ff8f9c' }; }
      cs = today.list[i]; full = [12, 10, 10, 9, 9, 9, 9, 8, 8, 8, 8, 8][i];
    } else {
      if (lives <= 0) return finish(); if (i && i % 10 === 0) { reshuffle(); WM.A.sfx.open(); banner = { s: 'สลับห้องตรวจ!', t: G.t }; }
      const ds = open.map(k => slots[k]); let c, n = 0; do { const d = ds[(Math.random() * ds.length) | 0], L = WM.CASES[d]; c = Object.assign({ to: d }, L[(Math.random() * L.length) | 0]); } while (recent.includes(c.q) && n++ < 40);
      recent.push(c.q); if (recent.length > 60) recent.shift(); cs = Object.assign(c, { coat: WM.STREET[(Math.random() * WM.STREET.length) | 0] }); full = Math.max(3.6, 8 - i * .11); WM.A.rate = Math.min(1.35, 1 + i * .008);
    }
    left = full; phase = 'enter'; t = 0; card = null; target = null; drag = false; aim = null; const g = geo(); pt = { x: g.cx, y: g.mid, r: 0, k: 1, sx: 1, sy: 1 }; WM.say(cs.q);
  };
  const toss = k => { if (!open.includes(k) || (phase !== 'play' && phase !== 'enter')) return; target = k; phase = 'fly'; t = 0; pt.x0 = pt.x; pt.y0 = pt.y; aim = null; drag = false; if (teach) { teach = false; WM.save.set('yonSeen', 1); } WM.A.sfx.whoosh(); };
  const right = () => [cs.to].concat(cs.ok || []);
  const land = () => {
    const d = slots[target], p = geo().at[target];
    if (right().includes(d)) {
      marks.push(1); combo++; mood[d] = { k: 'yes', t: G.t }; G.burst(p.cx, p.cy, [D[d].c, '#fff', C.gold], 16, 110); G.pop(cs.dx, G.cl(p.cx, 10 + G.tw(cs.dx, 1) / 2, G.W - 10 - G.tw(cs.dx, 1) / 2), p.cy - 14, { c: '#fff', l: 1.1 });
      if (combo > 2) G.pop('x' + combo, G.W / 2, geo().mid - 26, { c: C.gold, s: 2, l: .6 }); WM.A.sfx.ok(combo); WM.A.sfx.stamp(); G.buzz(12); phase = 'gone'; t = 0; i++;
    } else {
      marks.push(0); combo = 0; lives--; hate[d] = (hate[d] || 0) + 1; miss.push(Object.assign({ sent: d }, cs)); mood[d] = { k: 'no', t: G.t }; wrong = d; arm = { d, k: target, t: 0 };
      G.freeze(.07); G.kick(5); WM.A.sfx.swat(); G.buzz([30, 30, 40]); G.burst(p.cx, p.cy, ['#fff', C.gold], 12, 130); card = { d, a: D[d].no[quip++ % D[d].no.length] }; phase = 'back'; t = 0; pt.x0 = p.cx; pt.y0 = p.cy; setTimeout(() => WM.A.sfx.meow(.85 + Math.random() * .3, .9), 130);
    }
  };
  const giveUp = () => { marks.push(2); combo = 0; lives--; miss.push(Object.assign({ sent: null }, cs)); card = { d: null, a: 'รอไม่ไหวแล้ว เดินไปเองก็ได้' }; wrong = null; phase = 'dizzy'; t = .35; WM.A.sfx.sad(); G.buzz(60); };
  const finish = () => {
    phase = 'end'; since = G.t; const ok = marks.filter(m => m === 1).length, worst = Object.keys(hate).sort((a, b) => hate[b] - hate[a])[0] || null;
    res = { day, marks, secs: Math.round(used), worst, n: worst ? hate[worst] : 0, miss, ok, mode }; WM.A.music('hub');
    if (mode === 'daily') { WM.save.set('yon', res); WM.played('yon'); } else { const b = WM.save.get('yonBest', 0); res.best = Math.max(b, ok); res.isBest = ok > b; WM.save.set('yonBest', res.best); }
    WM.say(`จบเวร ส่งถูก ${ok}`); (ok >= 7 ? WM.A.sfx.fanfare : WM.A.sfx.sad)(); if (ok >= 7) for (let q = 0; q < 3; q++) setTimeout(() => G.name === 'yon' && G.burst(G.W * (.25 + q * .25), 70, [C.gold, C.red, '#4a8fd6', '#46b574'], 18, 140), q * 160);
  };

  const s = { title: 'โยนเคส | เวรเหมียว' };
  s.exit = () => {};
  s.update = dt => {
    t += dt; for (const k of open) shut[k] = Math.min(1, (shut[k] || 0) + dt * 3.4); const g = geo();
    if (arm) { arm.t += dt; if (arm.t > .5) arm = null; }
    if (phase === 'enter' && t > .26) { phase = 'play'; t = 0; }
    if (phase === 'play' || phase === 'enter') {
      if (!(teach && !drag) && !(banner && G.t - banner.t < .9)) { left -= dt; used += dt; } if (left < 2.2 && left > 0 && Math.floor(left * 3) !== Math.floor((left + dt) * 3)) WM.A.sfx.tick();
      if (drag) { const dx = G.ptr.x - drag.x, dy = G.ptr.y - drag.y, d = Math.hypot(dx, dy), k = d ? Math.min(d, 46 + (d - 46) * .25) / d : 0; pt.x += (g.cx + dx * k - pt.x) * Math.min(1, dt * 26); pt.y += (g.mid + dy * k - pt.y) * Math.min(1, dt * 26); pt.r = G.cl((pt.x - g.cx) / 90, -.45, .45); const a = d > 12 ? aimAt(dx, dy) : null; if (a !== aim) { aim = a; if (a) WM.A.sfx.tick(); } }
      else { pt.x += (g.cx - pt.x) * Math.min(1, dt * 16); pt.y += (g.mid - pt.y) * Math.min(1, dt * 16); pt.r *= Math.pow(.001, dt); }
      if (left <= 0) giveUp();
    } else if (phase === 'fly') { const p = g.at[target], q = Math.min(1, t / .17); pt.x = pt.x0 + (p.cx - pt.x0) * q; pt.y = pt.y0 + (p.cy - pt.y0) * q - Math.sin(q * 3.14) * 10; pt.r = (p.cx < g.cx ? -1 : 1) * q * 6.283; pt.k = 1 - q * .35; if (q >= 1) land(); }
    else if (phase === 'gone') { if (t > .24) next(); }
    else if (phase === 'back') { const q = Math.min(1, t / .3); pt.x = pt.x0 + (g.cx - pt.x0) * E.out(q); pt.y = pt.y0 + (g.mid - pt.y0) * E.out(q) - Math.sin(q * 3.14) * 26; pt.r = (pt.x0 < g.cx ? 1 : -1) * (1 - q) * 9; pt.k = .65 + q * .35; if (q >= 1) { phase = 'dizzy'; t = 0; G.puff(g.cx, g.mid + 28); } }
    else if (phase === 'dizzy') { pt.r = Math.sin(G.t * 9) * .12; if (t > 1.15) { target = slotOf(cs.to); phase = 'auto'; t = 0; pt.x0 = pt.x; pt.y0 = pt.y; mood[cs.to] = { k: 'yes', t: G.t + .15 }; WM.A.sfx.boing(); } }
    else if (phase === 'auto') { const p = g.at[target], q = Math.min(1, t / .34); pt.x = pt.x0 + (p.cx - pt.x0) * q; pt.y = pt.y0 + (p.cy - pt.y0) * q - Math.sin(q * 3.14) * 30; pt.r = 0; pt.k = 1 - q * .4; if (q >= 1) { i++; phase = 'gone'; t = .1; WM.A.sfx.stamp(); } }
  };
  s.down = (x, y) => {
    if (phase === 'dizzy' && t > .3) { t = 1.2; return; } if (phase !== 'play' && phase !== 'enter') return;
    const g = geo(), k = open.find(q => { const a = g.at[q]; return x >= a.x - 2 && x < a.x + a.w + 2 && y >= a.y && y < a.y + a.h; }); drag = { x, y, on: k, at: performance.now() }; if (!k && Math.hypot(x - g.cx, y - g.mid) < 34) { pt.sx = 1.12; WM.A.sfx.tap(); }
  };
  s.up = (x, y, vx, vy) => {
    if (!drag || (phase !== 'play' && phase !== 'enter')) return; const dx = x - drag.x, dy = y - drag.y, d = Math.hypot(dx, dy), v = Math.hypot(vx, vy), on = drag.on, far = d > 12 || (v > 190 && d > 8); drag = false;
    if (far) toss(v > 190 ? aimAt(vx * .06 + dx, vy * .06 + dy) : aimAt(dx, dy)); else if (on && d < 12) toss(on); else if (d < 8 && Math.hypot(x - geo().cx, y - geo().mid) < 30) { WM.A.sfx.meow(1 + Math.random() * .3, .7); G.pop('เมี้ยว', pt.x, pt.y - 26, { l: .5 }); } aim = null;
  };
  s.key = (k, code) => { if (KEYS[code] && ['play', 'enter'].includes(phase)) { toss(KEYS[code]); return true; } };

  /* ---------- drawing ---------- */
  const lineTo = (k, off) => { const g = geo(), a = g.at[k], c = D[slots[k]].c, y = Math.round(a.y + a.h - 9), x = Math.round(g.cx + off), up = k === 'UP', dn = k === 'DN'; if (up || dn) G.rect(x - 1, up ? a.y + a.h : g.mid, 3, up ? g.mid - a.y - a.h : a.y - g.mid, c); else { const x1 = k[0] === 'L' ? a.x + a.w : a.x; G.rect(x - 1, Math.min(y, g.mid + 24), 3, Math.abs(y - g.mid - 24) + 3, c); G.rect(Math.min(x, x1), y, Math.abs(x1 - x) + 2, 3, c); } };
  const headOf = (d, st) => WM.cat(Object.assign({ pose: 'head', eyes: 'open', mouth: 'flat' }, D[d].cat, st));
  const face = (d, k) => { const m = mood[d], q = m ? G.t - m.t : 9; if (m && q > -.1 && q < (m.k === 'yes' ? .7 : 1.5)) return m.k === 'yes' ? { eyes: 'happy', mouth: 'open' } : { eyes: 'angry', mouth: 'fang' }; if (aim === k) return { eyes: 'wow', mouth: 'o' }; if (Math.sin(G.t * .9 + k.charCodeAt(0) * 3 + k.charCodeAt(1)) > .985) return { eyes: 'shut' }; return {}; };
  const stall = k => {
    const a = geo().at[k], d = slots[k], q = D[d], hot = aim === k, op = shut[k] || 0, m = mood[d], hop = m && m.k === 'yes' && G.t - m.t < .3 && G.t > m.t ? -2 : 0, { x, y, w, h } = a, ch = 22, iy = y + 13, ih = h - ch - 13;
    G.rect(x + 1, y + 3, w, h, 'rgba(29,63,99,.25)'); G.box(x, y, w, h, '#33406f'); G.rect(x + 3, iy, w - 6, ih, '#1f2850');
    if (op > .5) { for (let j = 0; j < 3; j++) G.rect(x + 6 + j * ((w - 12) / 3), iy + 4, (w - 12) / 3 - 3, 2, '#33406f'); }
    for (let j = 0, n = Math.ceil((w - 2) / 8); j < n; j++) { const c = j % 2 ? '#fff' : q.c, ww = Math.min(8, w - 2 - j * 8); G.rect(x + 1 + j * 8, y + 1, ww, 11, c); G.rect(x + 2 + j * 8, y + 12, Math.max(0, ww - 2), 2, c); G.rect(x + 1 + j * 8, y + 1, ww, 2, j % 2 ? '#fff' : '#ffffff55'); } G.rect(x + 2, y + 10, w - 4, 1, 'rgba(20,18,31,.18)');
    if (op > .25) G.img(headOf(d, face(d, k)), x + (w - 46) / 2, y + h - ch - 45 + hop + (hot ? 1 : 0) + (Math.sin(G.t * 2 + x + y) > .5 ? 1 : 0));
    if (op < 1) { const hh = Math.round((h - ch - 13) * (1 - E.out(op))); G.rect(x + 2, iy, w - 4, hh, '#a9b4cc'); for (let j = 0; j < hh; j += 4) G.rect(x + 2, iy + j, w - 4, 1, '#7f8ba8'); if (!op) G.txt('ยังไม่เปิด', x + w / 2, iy + ih / 2 + 5, { al: 'c', c: '#4a5578' }); }
    const cy = y + h - ch; G.rect(x - 1, cy, w + 2, 4, K); G.rect(x, cy + 1, w, 2, op ? '#fff' : '#a9b4cc'); G.rect(x + 1, cy + 4, w - 2, ch - 5, op ? q.c : '#6f7b99'); G.rect(x + 1, y + h - 3, w - 2, 2, op ? q.d : '#525d7a'); G.txt(q.th, x + w / 2, cy + 15, { al: 'c', b: true, c: '#fff', sh: op ? q.d : '#525d7a' });
    if (hot) { for (const [u, v, ww, hh] of [[x - 2, y - 2, w + 4, 2], [x - 2, y + h, w + 4, 2], [x - 2, y, 2, h], [x + w, y, 2, h]]) G.rect(u, v, ww, hh, Math.floor(G.t * 12) % 2 ? '#fff' : C.gold); }
    if (mouse && op) { G.box(x + (k[0] === 'L' ? w - 12 : 1), y + 1, 11, 13, '#fff'); G.txt(HINT[k], x + (k[0] === 'L' ? w - 6 : 7), y + 12, { al: 'c', c: K }); }
  };
  const doorUp = () => {
    const a = geo().at.UP, op = open.includes('UP'), m = mood.er, q = m ? G.t - m.t : 9, ajar = (q > -.1 && q < .5) || aim === 'UP', { x, y, w, h } = a, blink = op && Math.floor(G.t * 3) % 2, sg = 20;
    G.rect(x + 1, y + 3, w, h, 'rgba(29,63,99,.25)'); G.box(x, y, w, h, '#e8eef8'); G.rect(x + 3, y + sg, w - 6, h - sg - 1, ajar ? '#2a1420' : '#c9d5e8');
    for (const e of [0, 1]) { const dw = (w - 8) / 2, ww = ajar ? 6 : dw, xx = e ? x + w - 4 - ww : x + 4; G.rect(xx, y + sg + 1, ww, h - sg - 2, op ? '#e87583' : '#a9b4cc'); G.rect(xx, y + sg + 1, ww, 1, op ? '#ffb4bd' : '#c3ccdf'); if (!ajar) { G.rect(xx + dw / 2 - 4, y + sg + 5, 8, 8, '#33406f'); G.rect(xx + dw / 2 - 3, y + sg + 6, 3, 2, '#8fb8ea'); G.rect(e ? xx + 1 : xx + dw - 3, y + sg + 15, 2, 5, '#fff'); } }
    if (!ajar) G.rect(x + w / 2 - 1, y + sg + 1, 2, h - sg - 2, K); if (q > 0 && q < 1.5 && m.k === 'no') G.img(headOf('er', { eyes: 'angry', mouth: 'fang' }), x + w / 2 - 23, y + 2);
    G.rect(x + 1, y + 1, w - 2, sg - 1, op ? D.er.c : '#8a94ac'); G.rect(x + 1, y + sg, w - 2, 1, K); G.txt('กู้ชีพ', x + w / 2, y + 15, { al: 'c', b: true, sh: op ? D.er.d : '#525d7a' }); for (const xx of [x + 4, x + w - 8]) G.rect(xx, y + 7, 4, 6, blink ? '#ffe27a' : '#ffffff66');
    if (aim === 'UP') G.rect(x - 2, y + h, w + 4, 2, C.gold); if (mouse && op) { G.box(x + w - 12, y - 4, 13, 14, '#fff'); G.txt('W', x + w - 5, y + 7, { al: 'c', c: K }); }
  };
  const doorDn = () => {
    const a = geo().at.DN, op = open.includes('DN'), { x, y, w, h } = a, m = mood.home, q = m ? G.t - m.t : 9; for (let j = 0; j < 3; j++) G.rect(x + 8, y + j * 4, w - 16, 2, op ? '#8fd6a8' : '#b9c6de');
    if (q > 0 && q < 1.5) G.img(headOf('home', face('home', 'DN')), x + w / 2 - 23, y - 32); G.box(x, y + 11, w, 22, op ? D.home.c : '#8a94ac', { hi: op ? '#86dda6' : '#b4bdd0', lo: op ? D.home.d : '#66718c' });
    G.txt('กลับบ้าน', x + w / 2, y + 26, { al: 'c', b: true, sh: op ? D.home.d : '#525d7a' }); if (mouse && op) { G.box(x + w - 12, y + 5, 13, 14, '#fff'); G.txt('X', x + w - 5, y + 16, { al: 'c', c: K }); } if (aim === 'DN') G.rect(x - 2, y + 9, w + 4, 2, C.gold);
  };
  /* the long arm of the department */
  const reach = (k, d, q, tx, ty) => { const p = geo().at[k], co = WM.COATS[D[d].cat.coat], x0 = p.cx, y0 = k === 'UP' ? p.y + p.h - 4 : k === 'DN' ? p.y + 6 : p.y + p.h - 26, n = 18; for (const [z, c] of [[12, K], [10, co.base]]) for (let j = 0; j <= n; j++) { const f = j / n * q; G.rect(x0 + (tx - x0) * f - z / 2, y0 + (ty - y0) * f - z / 2, z, z, c); } G.img(pawOf(D[d].cat.coat), x0 + (tx - x0) * q - 11, y0 + (ty - y0) * q - 11); };
  const drawArm = () => { if (!arm) return; const p = geo().at[arm.k], g = geo(), q = arm.t < .1 ? E.out(arm.t / .1) : 1 - E.io(G.cl((arm.t - .16) / .3)); reach(arm.k, arm.d, q, p.cx + (g.cx - p.cx) * .74, p.cy + (g.mid - p.cy) * .74); };
  /** coloured department label followed by the diagnosis */
  const tag = (c, x, y, ink) => { const tw = G.tw(D[c.to].th, 1) + 8; G.rect(x, y, tw, 18, D[c.to].c); G.txt(D[c.to].th, x + 4, y + 13, { b: true }); G.txt(c.dx, x + tw + 5, y + 13, { c: ink, b: ink !== K }); };
  const drawCard = () => {
    const w = G.W - 8, x = 4, y = 26, h = 64; if (phase === 'intro' || phase === 'end') return; G.box(x, y, w, h, card ? '#fff0ee' : C.paper, { lo: card ? '#f2c3c0' : '#e5dcc0', drop: true });
    if (card) {
      const d = card.d; G.img(d ? headOf(d, { eyes: 'angry', mouth: 'fang' }) : look({ pose: 'head', eyes: 'cry', mouth: 'frown' }), x + 1 + (Math.floor(G.t * 20) % 2 && t < .3 ? 1 : 0), y + h - 63);
      const tx = x + 50, tw = w - 56, L = G.wrap(card.a, tw, true), y1 = y + (h - 20 - L.length * 17) / 2 + 14; L.forEach((l, j) => G.txt(l, tx, y1 + j * 17, { b: true, c: C.red2 }));
      G.rect(x + 1, y + h - 21, w - 2, 1, K); G.rect(x + 1, y + h - 20, w - 2, 17, D[cs.to].c); G.rect(x + 2, y + h - 3, w - 4, 2, D[cs.to].d); G.txt(`→ ${D[cs.to].th} ${cs.dx}`, x + w / 2, y + h - 7, { al: 'c', b: true, sh: D[cs.to].d }); return;
    }
    G.rect(x + w / 2 - 14, y - 3, 28, 6, K); G.rect(x + w / 2 - 13, y - 2, 26, 4, '#aeb9cc'); G.rect(x + w / 2 - 13, y - 2, 26, 1, '#eef3fb'); const L = G.wrap(cs.q, w - 18), y1 = y + (h - 6 - L.length * 17) / 2 + 15; if (phase !== 'enter' || t > .06) L.forEach((l, j) => G.txt(l, G.W / 2, y1 + j * 17, { al: 'c', c: K }));
    const k = G.cl(left / full), bw = w - 10; G.rect(x + 5, y + h - 8, bw, 4, '#d8ceb0'); G.rect(x + 5, y + h - 8, bw * k, 4, k > .5 ? '#46b574' : k > .25 ? '#f0a02e' : C.red); WM.paw(x + 5 + bw * k - 7, y + h - 11, K);
  };
  const hud = () => {
    G.homeBtn(); G.muteBtn(); if (mode === 'daily') { const n = 12, z = Math.floor((G.W - 60) / n), x0 = (G.W - n * z) / 2; for (let j = 0; j < n; j++) { const m = marks[j]; G.rect(x0 + j * z, 9, z - 1, 8, K); G.rect(x0 + j * z + 1, 10, z - 3, 6, m === undefined ? (j === i ? '#fff' : '#7f8fb5') : m === 1 ? '#55d088' : C.red); } }
    else { G.txt(String(marks.filter(m => m === 1).length), G.W / 2 - 18, 19, { al: 'c', b: true, c: '#fff', o: K }); for (let j = 0; j < 3; j++) { G.g.globalAlpha = j < lives ? 1 : .25; WM.paw(G.W / 2 + j * 15, 7, j < lives ? C.red : K); G.g.globalAlpha = 1; } }
  };
  const ground = () => {
    const g = geo(); WM.floor(-8, 0, G.W + 16, G.H + 8); G.rect(-8, 0, G.W + 16, 24, '#38508f'); G.rect(-8, 24, G.W + 16, 2, K); const offs = { LT: -4, LM: -10, LB: -7, RT: 4, RM: 10, RB: 7, UP: 0, DN: 0 }; for (const k of open) if (slots[k]) lineTo(k, offs[k]);
    G.rect(g.cx - 25, g.mid + 24, 50, 8, '#fff'); G.rect(g.cx - 27, g.mid + 26, 54, 4, '#fff'); G.rect(g.cx - 23, g.mid + 26, 46, 4, '#dbe6f8');
  };
  const patient = () => {
    if (!pt || phase === 'gone' && t >= 0 || phase === 'end' || phase === 'intro') return; const air = phase === 'fly' || phase === 'back', low = left / full < .3 && phase === 'play'; let ex = {}, oy = 0, sx = 1, sy = 1;
    if (phase === 'dizzy') ex = card && card.d ? { eyes: 'dizzy', mouth: 'o' } : { eyes: 'cry', mouth: 'frown' }; else if (phase === 'auto') ex = { eyes: 'happy', mouth: 'open' }; else if (low) ex = { eyes: 'angry', mouth: 'frown' }; else if (drag && aim) ex = { eyes: 'wow', mouth: 'o' };
    if (phase === 'enter') { const q = Math.min(1, t / .26); oy = (1 - E.back(q)) * 46; sy = q < .6 ? 1.12 : 1 - Math.sin((q - .6) / .4 * 3.14) * .14; sx = 2 - sy; } else if (phase === 'play' && !drag) oy = Math.sin(G.t * 5) > .3 ? 1 : 0; if (low) pt.jx = (Math.floor(G.t * 22) % 2) - .5; else pt.jx = 0;
    if (!air) { G.g.globalAlpha = .25; G.rect(pt.x - 14 * pt.k, geo().mid + 28, 28 * pt.k, 4, '#1d3f63'); G.g.globalAlpha = 1; } G.img(look(ex, air ? 'fly' : 'sit'), pt.x - 23 * pt.k + pt.jx * 2, pt.y - 32 * pt.k + oy, { s: pt.k, r: pt.r || .0001, sx, sy });
    if (phase === 'dizzy') for (let j = 0; j < 3; j++) { const a = G.t * 6 + j * 2.1; G.rect(pt.x + Math.cos(a) * 17, pt.y - 28 + Math.sin(a) * 4, 3, 3, C.gold); }
  };
  const ghost = () => { if (!teach || drag || phase !== 'play') return; const g = geo(), p = g.at[slotOf(cs.to)], q = (G.t % 1.5) / 1.1, f = E.io(G.cl(q)); if (q > 1) return; const x = g.cx + (p.cx - g.cx) * f, y = g.mid + (p.cy - g.mid) * f; for (let j = 0; j < 5; j++) { const b = Math.max(0, f - j * .05); G.rect(g.cx + (p.cx - g.cx) * b - 1, g.mid + (p.cy - g.mid) * b - 1, 3, 3, '#fff'); } G.rect(x - 7, y - 6, 16, 14, K); WM.paw(x - 5, y - 4, '#fff'); };

  s.draw = () => {
    if (!slots.LT) slots = Object.assign({ LB: today.guest }, HOME_SLOTS); 
    ground(); doorUp(); doorDn();['LT', 'RT', 'LM', 'RM', 'LB', 'RB'].forEach(stall); drawArm(); patient(); ghost();
    if (teach && phase === 'play') ['ปัดแมวไป', 'แผนกที่ใช่'].forEach((l, j) => G.txt(l, G.W / 2, geo().at.UP.y + 64 + j * 17, { al: 'c', b: true, c: '#fff', o: '#29366f' }));
    if (phase === 'intro') return intro(); if (phase === 'end') return end(); drawCard(); hud();
    if (banner && G.t - banner.t < .9) { const q = G.t - banner.t, k = q < .15 ? q / .15 : q > .75 ? (.9 - q) / .15 : 1, y = geo().mid - 6; G.rect(0, y - 15 * k, G.W, 30 * k, K); G.rect(0, y - 13 * k, G.W, 26 * k, '#29366f'); if (k > .8) G.txt(banner.s, G.W / 2, y + 6, { al: 'c', b: true, c: banner.c || C.gold }); }
  };
  /* attract mode: two departments batting the same patient back and forth, which is the whole joke */
  const rally = () => {
    const A = geo().at.LT, B = geo().at.RT, per = .95, n = Math.floor(G.t / per), f = (G.t % per) / per, toR = n % 2 === 0, a = toR ? A : B, b = toR ? B : A, x = a.cx + (b.cx - a.cx) * (.16 + f * .68), y = A.cy + 8 - Math.sin(f * 3.1416) * 40, k = toR ? 'LT' : 'RT', d = slots[k], q = f < .12 ? f / .12 : G.cl(1 - (f - .12) / .22);
    mood = { [d]: { k: 'no', t: G.t - (f < .5 ? .2 : 9) } }; aim = null; if (n !== wake && !G.wipe) { wake = n; if (f < .3) { WM.A.sfx.swat(); G.burst(a.cx + (b.cx - a.cx) * .2, A.cy + 4, ['#fff', C.gold], 7, 80); } }
    if (q > 0) reach(k, d, q, a.cx + (b.cx - a.cx) * .3, A.cy + 6); G.img(WM.cat({ coat: 'cow', eyes: f < .3 ? 'dizzy' : 'wow', mouth: 'o', pose: 'fly' }), x - 23, y - 32, { r: (toR ? 1 : -1) * f * 6.283 });
  };
  const intro = () => {
    G.homeBtn(); G.muteBtn(); const W = G.W, H = G.H, a = geo().at.LT, top = a.y + a.h + 3; G.rect(0, 26, W, a.y - 30, '#29366f'); G.rect(0, a.y - 4, W, 2, K); G.txt('โยนเคส', W / 2, 74, { al: 'c', b: true, s: 3, c: '#fff', o: K, sh: '#b8323f' }); rally();
    G.g.globalAlpha = .7; G.rect(-9, top, W + 18, H, '#12142a'); G.g.globalAlpha = 1; const free = H - top, bh = 58, tall = Math.min(16, Math.max(5, (free - 62 - 30 - 24 - 14) / 4)); let y = top + tall;
    y += WM.talk('ann', 'พี่แอน', 'ปัดคนไข้ไปให้ถูกแผนก ส่งผิดเขาตบกลับนะคะ', y, { since }) + tall; G.btn('go', W / 2 - 70, y, 140, 30, `เริ่มเวรที่ ${day}`, () => begin('daily'), { main: true, pulse: true }); y += 34 + tall; G.btn('long', W / 2 - 70, y, 140, 24, 'เวรยาว (ไม่จำกัด)', () => begin('endless'), { skin: 'dark', b: false });
  };
  const tile = (x, y, m) => { G.box(x, y, 18, 18, m === 1 ? '#46b574' : m === 2 ? '#f0a02e' : C.red, { hi: '#ffffff88' }); if (m === 1) { for (let j = 0; j < 3; j++) G.rect(x + 5 + j, y + 9 + j, 2, 2, '#fff'); for (let j = 0; j < 5; j++) G.rect(x + 8 + j, y + 10 - j, 2, 2, '#fff'); } else if (m === 2) { G.rect(x + 8, y + 5, 2, 5, '#fff'); G.rect(x + 8, y + 9, 5, 2, '#fff'); } else WM.paw(x + 3, y + 4, '#fff'); };
  const text = () => { const e = m => m === 1 ? '🟩' : m === 2 ? '⏰' : '🐾', r = res, l = WM.link('yon'); if (r.mode === 'endless') return [`โยนเคส เวรยาว 🐱`, `รับคนไข้ไป ${r.ok} ตัวก่อนโดนตบครบ 3 ที`, r.worst ? `แผนกที่ไม่อยากเห็นหน้าเรา: ${D[r.worst].th}` : '', l].filter(Boolean).join('\n'); return [`โยนเคส เวรที่ ${r.day} 🐱`, r.marks.slice(0, 6).map(e).join(''), r.marks.slice(6).map(e).join(''), `ส่งถูก ${r.ok}/12 ใน ${r.secs} วิ`, r.worst ? `แผนกที่ไม่อยากเห็นหน้าเรา: ${D[r.worst].th}` : 'ไม่มีใครตบกลับเลย', l].filter(Boolean).join('\n'); };
  const drawShare = () => {
    const r = res, d = r.worst, W = 180; WM.cardFrame('โยนเคส', r.mode === 'endless' ? 'เวรยาว' : `เวรที่ ${r.day}`, d ? D[d].d : '#23754a'); G.txt(r.mode === 'endless' ? `${r.ok} ตัว` : `${r.ok}/12`, 90, 104, { al: 'c', b: true, s: 3, c: '#fff', o: K, sh: K });
    if (r.mode !== 'endless') r.marks.forEach((m, j) => tile(28 + (j % 6) * 21, 114 + (j > 5 ? 21 : 0), m)); G.box(8, 162, 164, 126, '#fffdf4', { lo: '#e5dcc0' });
    if (d) { G.txt('แผนกที่ไม่อยากเห็นหน้าเรา', 90, 180, { al: 'c', c: K }); G.txt(D[d].th, 90, 208, { al: 'c', b: true, s: 2, c: D[d].d, o: '#fff' }); G.g.save(); G.g.beginPath(); G.g.rect(9, 163, 162, 117); G.g.clip(); G.img(headOf(d, { eyes: 'angry', mouth: 'fang' }), 2, 192, { s: 2 }); G.g.restore(); G.rect(9, 280, 162, 7, D[d].c); G.bubble(D[d].no[0], 92, 222, 74, { c: C.red2, b: true, lh: 16 }); for (let j = 0; j < 5; j++) { G.rect(87 + j, 246 - j, 5 - j + 1, 1, K); G.rect(87 + j, 246 + j, 5 - j + 1, 1, K); G.rect(88 + j, 246 - j + 1, 6, Math.max(0, 2 * j - 1), '#fff'); } }
    else { G.txt('ไม่มีใครตบกลับเลย', 90, 180, { al: 'c', b: true, c: '#23754a' }); G.img(WM.cat({ coat: 'orange', eyes: 'happy', mouth: 'open', hat: 'crown', wear: 'coat', armL: 1, armR: 1 }), 44, 166, { s: 2 }); G.rect(9, 284, 162, 3, '#3fae6a'); }
  };
  const end = () => {
    WM.dim(.86); G.homeBtn(); G.muteBtn(); if (page) return answers(); const r = res, W = G.W, H = G.H, cx = W / 2, end = r.mode === 'endless', rk = rank(r.ok), gap = Math.min(10, Math.max(0, Math.floor((H - 312) / 7))); let y = 24 + gap;
    G.txt(end ? 'หมดแรงแล้ว' : `จบเวรที่ ${r.day}`, cx, y + 12, { al: 'c', b: true, c: C.gold }); const q = G.cl((G.t - since) / .35); G.txt(end ? `${r.ok} ตัว` : `${r.ok}/12`, cx, y + 52 - (1 - E.back(q)) * 12, { al: 'c', b: true, s: 3, c: '#fff', o: K, sh: K }); y += 60 + gap;
    G.txt(end ? (r.isBest ? 'สถิติใหม่!' : `สถิติของคุณ ${r.best} ตัว`) : `${rk[1]} (${r.secs} วิ)`, cx, y + 8, { al: 'c', c: '#dfe6ff', b: end && r.isBest }); y += 16 + gap;
    if (!end) { r.marks.forEach((m, j) => { if (G.t - since > .25 + j * .05) tile(cx - 63 + (j % 6) * 21, y + (j > 5 ? 21 : 0), m); }); y += 44 + gap; }
    if (r.worst) { const d = r.worst; G.box(6, y, W - 12, 62, '#fffdf4', { lo: '#e5dcc0', drop: true }); G.img(headOf(d, { eyes: 'angry', mouth: 'fang' }), 9, y + 10); G.txt(D[d].th, 60, y + 18, { b: true, c: D[d].d }); G.txt('ไม่อยากเห็นหน้าคุณ', 60, y + 36, { c: K }); G.txt(`ตบกลับไป ${r.n} ที`, 60, y + 54, { c: '#6d7694' }); y += 66 + gap; } else y += WM.talk('ann', 'พี่แอน', rk[2], y, { since }) + 6 + gap;
    const by = Math.max(y, H - 76); G.btn('share', 8, by, W - 16, 28, 'อวดลงสตอรี่', () => WM.share({ draw: drawShare, text: text(), file: 'yon-case' }), { main: true }); const half = (W - 22) / 2, n = r.miss.length; G.btn('ans', 8, by + 35, half, 22, n ? `ที่พลาด (${n})` : 'ไม่พลาดเลย', () => { if (n) { page = 1; } }, { skin: 'white', b: false }); G.btn('again', 14 + half, by + 35, half, 22, end ? 'เอาใหม่' : 'เวรยาว', () => begin('endless'), { skin: 'dark', b: false });
    if (!end) G.txt(`เวรต่อไปอีก ${WM.next()}`, cx, by + 73, { al: 'c', c: '#9fb0dc' });
  };
  /* what you missed: one fact each */
  const answers = () => {
    const W = G.W, H = G.H, L = res.miss; let y = 30, k = page - 1, n = 0; G.txt('เคสที่โดนตบ', W / 2, 19, { al: 'c', b: true, c: C.gold });
    for (; k < L.length; k++) { const c = L[k], a = G.wrap(c.q, W - 28), b = G.wrap(c.why, W - 28), h = a.length * 16 + b.length * 16 + 35; if (n && y + h > H - 36) break; G.box(6, y, W - 12, h, '#fffdf4', { lo: '#e5dcc0' }); a.forEach((l, j) => G.txt(l, 14, y + 17 + j * 16, { c: '#6d7694' })); const yy = y + a.length * 16 + 6; tag(c, 13, yy, K); b.forEach((l, j) => G.txt(l, 14, yy + 32 + j * 16, { c: '#29366f' })); y += h + 5; n++; }
    const more = k < L.length; G.btn('back', 8, H - 29, more ? (W - 22) / 2 : W - 16, 22, 'กลับ', () => { page = 0; since = G.t - 9; }, { skin: 'dark', b: false, main: !more }); if (more) G.btn('more', 14 + (W - 22) / 2, H - 29, (W - 22) / 2, 22, 'ต่อไป', () => { page = k + 1; }, { main: true });
  };
  if (phase !== 'intro') { slots = Object.assign({ LB: today.guest }, HOME_SLOTS); open = Object.keys(slots); res = done; since = G.t - 9; } open.forEach(k => { shut[k] = 1; });
  if (phase === 'intro') { slots = Object.assign({ LB: today.guest }, HOME_SLOTS); open = Object.keys(slots); open.forEach(k => { shut[k] = 1; }); } WM.A.music('hub');
  s.dbg = { get phase() { return phase; }, get slots() { return slots; }, get left() { return left; }, get case() { return cs; }, get marks() { return marks; }, slotOf, geo, begin, toss, get res() { return res; }, get open() { return open; }, share: () => ({ draw: drawShare, text: text() }) };
  return s;
};
})();
