/* A shift: one patient after another, no menus in between.
   enter (siren) -> pick the first thing to do -> do it with your thumb -> ... -> saved -> the next siren. */
(() => {
const { K } = CR, G = CR.G, C = G.C, cl = G.cl, S = () => CR.A.sfx; CR.extras = {};
const clone = o => JSON.parse(JSON.stringify(o || {}));
/** CR.go('run', {list, mode, hearts, sec, done(result)}) - list holds case ids, or whole cases.
    room: {left(), secs, k, n} = one case for a whole class (js/room.js): the clock on the wall counts, nothing pauses, and it ends when the room does */
CR.scenes.run = arg => {
  const o = Object.assign({ list: ['vf'], hearts: 0, sec: 11 }, arg), R = { stars: [], ids: [], t: 0, wrong: 0, cpr: null, hearts: o.hearts, first: [], log: [] }; let L = CR.lay(), i = -1, ph = '', pt = 0, c = null, act = null, cards = [], drag = null, limit = 0, clock = 0, note = null, slap = null, fly = null, helper = null, streak = 0, ended = false, tapLock = 0;
  const rnd = CR.rng(o.seed || (Date.now() & 0xffffff)), hard = () => o.mode === 'endless' ? Math.max(.52, 1 - i * .028) : 1;
  const say = (t, face, who) => { if (!t) return; note = { t, since: G.t, face, who: who || (c && c.C.who) || 'ann' }; CR.say(t); };
  const go = p => { ph = p; pt = 0; };
  const mood = () => { const t = c.C.tri; CR.A.music(c.C.song || (t <= 2 ? (c.C.boss ? 'boss' : 'siren') : 'story'), t <= 1 ? 3 : 2); };
  const next = () => {
    i++; if (i >= o.list.length && o.mode !== 'endless') return finish(); const id = o.mode === 'endless' ? o.pick(i, rnd) : o.list[i], q = typeof id === 'string' ? CR.CASE[id] : id; if (!q) return next();
    L = CR.lay(!!q.vit); c = { C: q, L, s: clone(q.st), k: 0, wrong: 0, qs: [], A: null, sleeve: CR.sleeveNow = CR.sleeve(), t0: G.t, say, pop: (t, col) => G.pop(t, L.cx, L.neck - 34 * L.k, { c: col || '#fff', at: 'fb' }) }; c.mon = q.vit ? CR.mon(q.vit) : null; if (q.on) c.s.on = CR.extras[q.on]; act = null; cards = []; go('in'); mood();
    if (q.tri <= 2) S().siren(q.tri === 1 ? 2 : 1, .085); else S().bell(); note = null;
  };
  const deal = () => { const st = c.C.steps[c.k], ok = { t: st.ok[0], n: st.ok[1], ok: 1 }, bad = rnd.mix(st.no).slice(0, o.mode === 'endless' && i > 9 ? 3 : 2).map(q => ({ t: q[0], n: q[1], w: q[2], x: st.no.indexOf(q) + 1 })); cards = rnd.mix([ok, ...bad]).map((q, j) => Object.assign(q, { j, y: 60 + j * 14 })); limit = o.room ? o.room.secs : (st.sec || o.sec) * hard(); clock = o.room ? o.room.left() : limit; if (st.say) say(st.say, st.face, st.who); go('pick'); };
  const choose = q => {
    if (ph !== 'pick' || q.gone) return; const st = c.C.steps[c.k]; R.log.push([c.k, q.x || 0]); fly = { q, t: 0, x: drag ? drag.x : slot(q.j)[0], y: drag ? drag.y : slot(q.j)[1] }; drag = null;
    if (q.ok) { go('hit'); S().ok(streak + c.k * 2); G.kick(1); } else { q.gone = 1; c.wrong++; R.wrong++; streak = 0; go('oops'); S().whoosh(); }
  };
  const start = () => { const st = c.C.steps[c.k], a = st.act; fly = null; cards = []; if (st.pre) Object.assign(c.s, clone(st.pre)); act = CR.acts[a ? a[0] : 'use'](c, Object.assign({}, a ? a[1] : { sec: .5 })); if (st.do) say(st.do, st.doFace); go('act'); clock = 0; };
  const after = () => { const st = c.C.steps[c.k]; c.qs.push(act.q); if (st.then) { const n = clone(st.then); if (n.mon && c.mon) { const m = n.mon; if (m.ecg) c.mon.to(m.ecg, m.hr, m.o || {}); Object.assign(c.mon, { hr: m.hr === undefined ? c.mon.hr : m.hr, spo2: m.spo2 || c.mon.spo2, bp: m.bp || c.mon.bp }); } delete n.mon; Object.assign(c.s, n); } act = null; c.k++; if (c.k < c.C.steps.length) deal(); else win(); };
  const win = () => {
    const q = c.qs.reduce((a, b) => a + b, 0) / Math.max(1, c.qs.length), st = 1 + (c.wrong ? 0 : 1) + (q > .72 ? 1 : 0); c.star = st; c.took = G.t - c.t0; streak = c.wrong ? 0 : streak + 1; if (c.cpr) R.cpr = R.cpr === null ? c.cpr : Math.round((R.cpr + c.cpr) / 2); R.stars.push(st); R.ids.push(c.C.id); R.first.push(!c.wrong); R.t += c.took; CR.keep(c.C.id, st);
    go('win'); Object.assign(c.s, { tint: null, q: 0, shake: 0, side: 0, sweat: 0, stars: 0, zz: 0, rash: c.s.rash && 0, mask: 0, rr: 16, face: { eyes: 'happy', mouth: 'laugh', brow: 'up' }, legs: 0, ok: 1, over: 1, hide: 0, pads: 0 }, clone(c.C.fin)); c.s.pose = Object.assign({}, c.s.pose, { hy: 0, hx: 0, hr: 0, sq: 0, b: 0, aL: c.s.aL || [.3, .3], aR: c.C.wave === 0 ? [.3, .3] : [2.2, .7], up: 0 }); if (c.mon) { c.mon.to('nsr', c.C.hrEnd || 88); c.mon.spo2 = 98; c.mon.bp = c.C.bpEnd || '118/72'; }
    S().save(streak); CR.A.duck(.9, .2); G.flash('#fff6c8', .16); G.burst(L.cx, L.neck, ['#ff7d8c', '#ffcf4a', '#fff', '#8ff0a8', '#7fe0ff'], 34, 190); G.buzz([20, 40, 30]); say(c.C.tip, { eyes: 'happy', mouth: 'smile' }, c.C.tipBy); c.wait = 2.1 + Math.max(CR.readTime(c.C.tip), CR.readTime(c.C.bye || '')) * (o.mode === 'endless' ? .55 : .95);
  };
  const help = () => { streak = 0; R.stars.push(0); R.ids.push(c.C.id); R.first.push(false); R.t += G.t - c.t0; helper = { who: c.C.help || (o.senior || 'bob'), t: 0 }; if (R.hearts) R.hearts--; go('help'); act = null; cards = []; S().slam(); say(CR.HELP[Math.floor(rnd() * CR.HELP.length)], { eyes: 'half' }, helper.who); };
  const finish = () => { if (ended) return; ended = true; CR.A.duck(1.2, .1); if (o.done) o.done(R); else CR.go('photo', { R, o }); };
  const slot = j => { const n = cards.length || 3, w = (L.W - 8) / n; return [4 + w * (j + .5), L.bot + 14 + (L.th - 16) / 2, w]; };
  const calm = () => c && c.C.tri > 2;
  next();
  return {
    title: 'Code Rama', stay: !!o.room, timed: () => !ended && !o.room, again: o.again, halt() { if (ph !== 'help' && ph !== 'win') help(); finish(); }, resize() { L = CR.lay(!!(c && c.mon)); if (c) c.L = L; },
    update(dt) {
      pt += dt; tapLock -= dt; if (!c) return;
      if (ph === 'in') { if (pt > (o.quick && i ? .85 : 1.25) && !c.inn) { c.inn = 1; if (!c.C.steps.length) return win(); deal(); if (!c.C.steps[0].say) say(c.C.say, c.C.face0); } else if (!c.drop && pt > .5) { c.drop = 1; S().slam(); G.kick(5); G.puff(L.cx, L.neck + 96 * L.k, 10); } }
      if (o.room && o.room.left() <= 0 && ph !== 'help' && ph !== 'win' && ph !== 'in') help();
      if (ph === 'pick') { clock = o.room ? o.room.left() : clock - dt; if (!calm() && clock < limit * .3 && Math.floor(clock * 2) !== Math.floor((clock + dt) * 2)) S().beep(.05, 1320); if (clock <= 0) help(); for (const q of cards) q.y *= Math.pow(.0009, dt); }
      if (fly) fly.t += dt;
      if (ph === 'hit' && pt > .24) start();
      if (ph === 'oops') { const st = c.C.steps[c.k]; if (!slap && pt > .18) { slap = { t: 0 }; S().slap(); S().spin(); G.kick(7); G.freeze(.05); G.buzz(40); const t = [L.cx + 8, L.neck + 4 * L.k]; G.throwImg(CR.tool(fly.q.t), t[0], t[1], -150, -260, -14, 1.2); G.pop('ป๊าบ!', t[0] - 6, t[1] - 26, { c: C.gold, s: 2 }); say(fly.q.w, { eyes: 'pain', brow: 'angry', mouth: 'frown' }, 'ann'); fly = null; } if (slap) slap.t += dt; if (pt > 1.05 + CR.readTime(cards.find(q => q.gone === 1 && !q.seen) ? cards.find(q => q.gone === 1 && !q.seen).w : '') * .75) { cards.forEach(q => { if (q.gone) q.seen = 1; }); slap = null; if (!o.room) clock = Math.max(2.5, clock - limit * .12); go('pick'); } }
      if (ph === 'act' && act) { act.update(dt); clock += dt; if (act.done && !act.end) { act.end = 1; G.after(.12, () => { if (ph === 'act' && act) after(); }); } if (clock > (c.C.steps[c.k].cap || 26) && !act.done && !act.end) help(); }
      if (ph === 'win' && pt > (o.room ? 1.9 : c.wait)) next(); if (ph === 'help') { helper.t += dt; if (pt > 1 && !helper.ok) { helper.ok = 1; S().good(); Object.assign(c.s, { tint: null, q: 0, shake: 0, face: { eyes: 'open', mouth: 'smile' }, side: 0, sweat: 0 }); if (c.mon) { c.mon.to('nsr', 86); c.mon.spo2 = 97; } } if (pt > 2.5 && !helper.tip) { helper.tip = 1; say(c.C.tip, { mouth: 'smile' }); } if (pt > (o.room ? 1.9 : 3.2 + CR.readTime(c.C.tip))) { if (o.hearts && R.hearts <= 0) finish(); else next(); } }
    },
    draw() {
      if (!c) return; const q = c.C, T = CR.TRI[q.tri], siren = q.tri === 1 ? (ph === 'win' ? 0 : ph === 'in' ? 1.5 : .8) : q.tri === 2 && ph !== 'win' ? .35 : 0; CR.place(q.at, L.hz, G.t, siren);
      let dx = 0, dy = 0; if (ph === 'in') { const p = cl((pt - .28) / .24); if ((c.s.lie || CR.placeOf(q.at).lie) === 'stand') dx = (1 - G.ease.out(p)) * L.W * (i % 2 ? 1 : -1); else dy = -(1 - G.ease.in(p)) * L.H * .8; if (pt < .28) dy = -L.H; }
      if (ph === 'win') c.s.pose.aR = q.wave === 0 ? c.s.pose.aR : [2.2 + Math.sin(G.beat * Math.PI) * .26, .7];
      if (q.back) CR.extras[q.back](c, L, dx, dy, G.t); if (q.draw) c.A = CR.extras[q.draw](c, L, dx, dy, G.t, ph); else c.A = CR.patient(L, q, c.s, G.t, dx, dy); c.A.k = L.k; if (q.front) CR.extras[q.front](c, L, dx, dy, G.t, ph);
      if (ph === 'act' && act && act.over) act.over();
      /* the top: how far into the shift, the monitor, the voice */
      if (c.mon) CR.drawMon(c.mon, 5, 78, L.W - 10, 34, {});
      G.rect(0, 0, L.W, 24, '#171a3a'); G.rect(0, 24, L.W, 1, K); const n = o.mode === 'endless' || o.room ? 0 : o.list.length; for (let j = 0; j < n; j++) { const x = L.W / 2 + (j - (n - 1) / 2) * 13, s = R.stars[j]; G.disc(x, 14, 5, K); G.disc(x, 14, 4, j < i || ph === 'win' && j === i ? (s ? '#4cc86a' : '#8d9cbc') : j === i ? (G.beat % 1 < .5 ? T[0] : '#fff') : '#3a4680'); }
      if (o.mode === 'endless') { G.txt(String(R.stars.filter(s => s).length), L.W / 2, 19, { al: 'c', b: true, s: 1.33, c: C.gold }); } if (o.hearts) for (let j = 0; j < o.hearts; j++) CR.heart(31 + j * 13, 9, j < R.hearts ? '#e8344e' : '#3a4680'); if (o.room) CR.roomClock(o.room); else G.pauseBtn(); G.muteBtn();
      if (note && ph !== 'in') CR.says(note.who, note.t, 28, note);
      /* the bottom */
      if (ph === 'act' && act) act.draw(); else if (ph === 'pick' || ph === 'hit' || ph === 'oops') tray(); else if (ph === 'win') bravo(); else { G.rect(0, L.bot, L.W, L.th + 9, '#171a3a'); G.rect(0, L.bot, L.W, 1, K); }
      if (fly) { const t = cl(fly.t / .2), e = G.ease.out(t), X = fly.x + (L.cx + 4 - fly.x) * e, Y = fly.y + (L.neck + 6 * L.k - fly.y) * e - Math.sin(t * Math.PI) * 18; G.img(CR.tool(fly.q.t), X - 22, Y - 22, { s: 1.5, r: (1 - t) * -.4 }); if (ph === 'hit') G.g.globalAlpha = 1; }
      if (slap && slap.t < .5) { const t = cl(slap.t / .5), x = L.W - 82 + (t < .25 ? (1 - t / .25) * 70 - 26 : -26 + (t - .25) / .75 * 110), y = L.neck - 14; G.img(CR.annArm(), x, y, { s: 1.34 }); }
      if (ph === 'in' && pt < 1.3) splash(T, q); if (ph === 'help') senior();
      if (drag) { G.img(CR.tool(drag.q.t), drag.x - 24, drag.y - 38, { s: 1.6 }); }
    },
    down(x, y) {
      if (ph === 'pick') { for (const q of cards) { if (q.gone) continue; const [sx, sy, w] = slot(q.j); if (Math.abs(x - sx) < w / 2 && y > L.bot + 6) { drag = { q, x, y, x0: x, y0: y, t: G.t }; S().pick(); return; } } }
      if (ph === 'act' && act && act.down) act.down(x, y); if (ph === 'win' && pt > .9 && tapLock <= 0) { tapLock = .4; next(); } if (ph === 'help' && pt > 2.6) pt = 99; if (ph === 'in' && pt > .7 && !c.inn) pt = 9;
    },
    extra(x, y) { if (ph === 'act' && act && act.extra) act.extra(x, y); }, move(x, y) { if (drag) { drag.x = x; drag.y = y; } else if (ph === 'act' && act && act.move) act.move(x, y); },
    up(x, y, vx, vy) { if (drag) { const d = drag, far = Math.hypot(x - d.x0, y - d.y0); d.x = x; d.y = y - 16; if (y < L.bot - 2 || far < 9) choose(d.q); else { S().drop(); } drag = null; } else if (ph === 'act' && act && act.up) act.up(x, y, vx, vy); }, drop() { drag = null; if (ph === 'act' && act && act.drop) act.drop(); else if (ph === 'act' && act && act.up) act.up(0, 0, 0, 0); },
    key(k) { if (ph === 'pick' && k >= '1' && k <= '3') { const q = cards[+k - 1]; if (q) choose(q); return true; } if (ph === 'win' && (k === ' ' || k === 'Enter')) { next(); return true; } return ph === 'act' && act && act.key ? act.key(k) : false; },
    exit() { ended = true; }, get state() { return { ph, i, c, act, cards, R, L, slot, choose, clock }; },
  };
  function tray() {
    const y = L.bot; G.rect(0, y, L.W, L.th + 9, '#171a3a'); G.rect(0, y, L.W, 1, K); const k = cl(clock / limit), w = L.W * k, hot = k < .3 && !calm(); G.rect(0, y + 1, L.W, 6, '#0d1030'); G.bar(0, y + 1, L.W, 6, k, hot ? '#e8344e' : k < .6 ? '#ffcf4a' : '#4cc86a'); G.bar(0, y + 1, L.W, 2, k, '#ffffff66'); G.rect(0, y + 7, L.W, 1, K); if (hot && G.beat % 1 < .5) G.rect(w - 3, y, 5, 8, '#fff');
    const ask = c.C.steps[c.k].ask || 'ทำอะไรก่อน'; if (ph === 'pick' && pt > .1) CR.tag(ask, L.cx, y - 13, { al: 'c', bg: '#ffcf4a', hi: '#fff0b3', lo: '#d6931c' });
    for (const q of cards) { const [sx, sy, sw] = slot(q.j), on = drag && drag.q === q, up = fly && fly.q === q, yy = sy + Math.round(q.y); if (q.gone) { G.box(sx - sw / 2 + 2, L.bot + 13, sw - 4, L.th - 18, '#20264f', { e: '#10142f' }); G.icon('x', sx - 3, sy - 4, '#4a558f'); continue; } G.rect(sx - sw / 2 + 4, yy - (L.th - 18) / 2 + 3, sw - 8, L.th - 16, K); G.box(sx - sw / 2 + 2, yy - (L.th - 18) / 2 - 1, sw - 4, L.th - 18, '#fff8ea', { hi: '#ffffff', lo: '#dccba6' }); if (!on && !up) G.img(CR.tool(q.t), sx - 15, yy - (L.th - 18) / 2 + (L.th < 90 ? 2 : 4) + Math.round(Math.sin(G.beat * Math.PI + q.j) * .8)); const W = G.wrap(q.n, sw - 8, false, G.sm).slice(0, 2); G.lines(W, sx, yy - (L.th - 18) / 2 + (W.length > 1 ? L.th < 90 ? 42 : 46 : L.th < 90 ? 47 : 52), L.th < 90 ? 12 : 13, { al: 'c', c: K, s: G.sm }); }
  }
  function bravo() {
    const y = L.bot; G.rect(0, y, L.W, L.th + 9, '#171a3a'); G.rect(0, y, L.W, 1, K); G.rect(0, y + 1, L.W, 2, '#4cc86a'); for (let j = 0; j < 3; j++) { const t = cl((pt - .35 - j * .16) / .2), on = j < c.star, x = L.cx + (j - 1) * 30, s = t < 1 ? 2.4 - G.ease.out(t) * 1.4 : 1; if (t <= 0) continue; if (!c['s' + j]) { c['s' + j] = 1; if (on) S().coin(); } CR.star(x, y + 24, s * 1.25, on); } G.txt(c.C.dx || c.C.name + (c.C.age ? ' ' + c.C.age : ''), L.cx, y + 54, { al: 'c', b: true, c: c.C.dx ? C.gold : '#fff' });
    if (streak > 1 && pt > .7) { const t = cl((pt - .7) / .2); if (!c.stk) { c.stk = 1; S().ok(Math.min(10, streak * 2)); } CR.tag('ไม่พลาด x' + streak, L.W - 7 + (1 - G.ease.back(t)) * 70, y + 8, { al: 'r', bg: streak > 4 ? '#e8344e' : '#ff9a3d', c: streak > 4 ? '#fff' : K, hi: '#ffd9a8', s: G.sm }); } const left = cl(1 - pt / c.wait); G.rect(L.cx - 30, y + 63, 60, 3, '#0d1030'); G.bar(L.cx - 30, y + 63, 60, 3, left, '#8ff0a8'); if (pt > .9 && !o.room) G.txt(i + 1 < o.list.length || o.mode === 'endless' ? 'แตะ ไปคนต่อไป' : o.mode === 'call' ? 'แตะ กลับโรงพยาบาล' : 'แตะ ออกเวร', L.cx, y + 80, { al: 'c', c: '#aab4e8', s: G.sm });
    const t = cl((pt - .12) / .16); if (t > 0) { if (!c.stp) { c.stp = 1; S().stamp(); G.kick(4); } const s = 3.4 - G.ease.out(t) * 1.07; G.g.save(); G.g.translate(Math.round(L.W * .24), Math.round(L.bot - 34)); G.g.rotate(-.2); G.txt(c.C.stamp || 'รอด!', 0, 0, { al: 'c', b: true, s, c: '#4cc86a', o: '#fff', sh: K }); G.g.restore(); }
    if (c.C.bye && pt > .5) { const w = Math.min(L.W - 26, 146), lines = G.wrap(c.C.bye, w - 14, true).length, h = lines * 17 + 9, by = Math.max(L.top + 2, c.A.head[1] - 23 * L.k - h - (c.mon ? -4 : 6)), ty = c.mon ? Math.max(by, L.top + 14) : by, off = c.A.head[1] - 20 * L.k < ty + h ? 1 : 0; if (off) { const x = L.W - w - 6, yy = Math.min(L.bot - h - 10, c.A.belly[1]); G.bubble(c.C.bye, x, yy, w, { b: true, tx: L.cx + 6, up: true }); } else G.bubble(c.C.bye, L.cx - w / 2, ty, w, { b: true, tx: L.cx + 4 }); }
  }
  function splash(T, q) {
    const a = cl(pt / .14), b = cl((pt - .95) / .25), h = 86, y = L.H * .4 - h / 2, off = (1 - G.ease.out(a)) * -L.W + G.ease.in(b) * L.W; if (pt < .3) { G.g.globalAlpha = (1 - pt / .3) * .5; G.rect(0, 0, L.W, L.H, T[0]); G.g.globalAlpha = 1; } G.rect(0, y - 3, L.W, h + 6, K); G.rect(off, y, L.W, h, T[0]); G.rect(off, y, L.W, 3, T[1]); G.rect(off, y + h - 5, L.W, 5, T[2]); for (let j = -2; j < 14; j++) for (let e = 0; e < 7; e++) { const X = ((j * 26 + G.t * 60) % (L.W + 60)) - 40 + off; G.rect(X + e, y + 8 + 0 * e, 1, 0, T[2]); }
    for (const Y of [y + 7, y + h - 14]) for (let j = -1; j < L.W / 16 + 1; j++) { const X = j * 16 + (G.t * 40 * (Y > y + 20 ? -1 : 1)) % 16 + off; G.rect(X, Y, 8, 4, q.tri === 5 ? '#c3cde2' : T[2]); }
    G.txt('TRIAGE ' + q.tri, L.W / 2 - off * .5, y + 42, { al: 'c', b: true, s: 2, c: T[3], o: q.tri > 2 ? null : K }); G.txt(q.cc || q.tag || T[4], L.W / 2 + off * .5, y + 65, { al: 'c', b: true, c: T[3] });
  }
  function senior() { const w = CR.CAST[helper.who], t = cl(helper.t / .25), x = L.W + 60 - G.ease.out(t) * (60 + L.W * .26), k = L.k * .95; CR.doll(G.g, w.l, { face: { eyes: helper.ok ? 'happy' : 'half', mouth: helper.ok ? 'smile' : 'flat', brow: 'calm' } }, { aL: helper.ok ? [2.2, .8] : [1.1 + Math.sin(G.t * 16) * .1, .5], aR: [.3, -1.9] }, x, L.neck + 14, k); if (helper.who === 'bob') G.img(CR.cup(), x + 4 * k, L.neck + 26 * k); G.rect(0, L.bot, L.W, L.th + 9, '#171a3a'); G.rect(0, L.bot, L.W, 1, K); G.txt(w.n + 'รับช่วงต่อ', L.cx, L.bot + 30, { al: 'c', b: true, c: C.gold }); G.txt('คนไข้ปลอดภัยดี', L.cx, L.bot + 50, { al: 'c', c: '#fff' }); }
};
CR.HELP = ['ถอยแป๊บ เดี๋ยวพี่ทำให้ดู', 'ช้าไปนิด ไม่เป็นไร พี่อยู่นี่', 'ขอพี่วางกาแฟก่อน... โอเค ถอย', 'คนไข้โอเคแล้ว น้องดูไว้นะ'];
CR.cup = () => CR.spr('cup', 18, 18, p => { p.poly([[3, 5], [14, 5], [12.6, 16], [4.4, 16]], '#fff').rect(3, 8, 11, 4, '#8a5f38').rect(2, 3, 13, 3, '#5a3a2a').shade('#fff', '#cbd6ee', null, 1).outline(); });
CR.star = (x, y, s, on) => { const c = CR.spr('star' + on, 27, 27, p => { const P = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 5.4 : 12; P.push([13 + Math.cos(a) * r, 13.4 + Math.sin(a) * r]); } const q = on ? '#ffcf4a' : '#3a4680'; p.poly(P, q).shade(q, on ? '#d6931c' : '#28315f', on ? '#fff0b3' : null, 2).outline(); }); G.img(c, x - 13.5 * s, y - 13.5 * s, { s }); };
CR.heart = (x, y, c) => { ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'].forEach((r, j) => [...r].forEach((q, i) => { if (q === 'X') G.rect(x + i, y + j, 1, 1, c); })); G.rect(x + 1, y + 1, 1, 1, '#ffffff88'); };
/** how long it takes to read a line, in seconds */
CR.readTime = s => .45 + String(s || '').replace(/[\u0e31\u0e34-\u0e3a\u0e47-\u0e4e\s]/g, '').length / 17;
/** remember who has been helped, and how well */
CR.keep = (id, st) => { const m = CR.save.get('book', {}); m[id] = Math.max(m[id] || 0, st); CR.save.set('book', m); CR.save.set('total', CR.save.get('total', 0) + 1); };
CR.say = t => { const l = document.getElementById('live'); if (l && l.textContent !== t) l.textContent = t; };
})();
