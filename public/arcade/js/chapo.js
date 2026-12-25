/* แมวเฉพาะทาง: ten quick rounds, six microgames and four questions, while the specialties fight over you. Then an envelope, and then คู่เวร:
   put your cat on a night shift with a friend's and see how long the two of you get to sleep.
   Microgames are in js/micro.js and js/micro2.js, questions and what each round says about you in data/asks.js, cats and the match in data/specialties.js, the pairs in data/duty.js. */
(() => {
const WM = window.WM, G = WM.G, C = G.C, K = C.K, E = G.ease, M = WM.MICRO, SP = WM.SPECS, IDS = Object.keys(SP), ALL = IDS.length;
const PLAN = 'MQMMQMQMQM', N = PLAN.length;
const FIRST = ['tok', 'ya', 'plob', 'ta', 'rab', 'dern', 'top', 'suam', 'waen', 'sen', 'jim', 'pat'];   // understood instantly, so one of these always opens a run
const full = id => WM.cat(SP[id].cat), head = (id, x) => WM.cat(Object.assign({ coat: SP[id].cat.coat, hat: SP[id].cat.hat, face: SP[id].cat.face, eyes: SP[id].cat.eyes, mouth: SP[id].cat.mouth, pose: 'head' }, x));
const sil = {}, dark = id => sil[id] || (sil[id] = (() => { const a = head(id), c = document.createElement('canvas'); c.width = a.width; c.height = a.height; const x = c.getContext('2d'); x.drawImage(a, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#1b2347'; x.fillRect(0, 0, c.width, c.height); return c; })());
const paws = (c, a = .1) => { G.rect(-9, -9, G.W + 18, G.H + 18, c); const d = (G.t * 9) % 24; for (let y = -24; y < G.H + 24; y += 24) for (let x = -24; x < G.W + 24; x += 24) WM.paw(x + (y / 24 & 1 ? 12 : 0) + d, y + d, `rgba(255,255,255,${a})`); };
const rays = (c, d) => { const g = G.g, cx = G.W / 2, cy = G.H * .36, r = G.H; G.rect(-9, -9, G.W + 18, G.H + 18, d); g.fillStyle = c; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832 + G.t * .14, b = a + .27; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); g.lineTo(cx + Math.cos(b) * r, cy + Math.sin(b) * r); g.fill(); } };
/** แมวศัลย์, แมวเมด, แมว CVT: what a person says after ฉันเป็น */
const name = id => (/^แมว/.test(SP[id].th) ? '' : /^[A-Z]/.test(SP[id].th) ? 'แมว ' : 'แมว') + SP[id].th;
G.whole(IDS.map(name));
/** the heading over the reasons, shortened when a long name would not fit */
const WHY = (nm, W) => { const a = 'ทำไมถึงเป็น' + nm; return G.tw(a, 1) <= W - 28 ? a : 'ทำไมถึงเป็นแผนกนี้'; };
const Q_BG = ['#4a5fae', '#8a5aa8', '#3f8f8a', '#a8644a'];

/** #chapo opens the game. #chapo-ortho is a friend's link: they are an ortho cat, and want to know who you are */
WM.scenes.chapo = arg => {
  const s = { title: 'แมวเฉพาะทาง | เวรแมว' }, mate = IDS.includes(arg) ? arg : null, cats = () => WM.save.get('cats', {}), found = () => Object.keys(cats()).filter(k => SP[k]).length;
  let phase = 'intro', t = 0, since = G.t, flip = 0, set = [], i = 0, m = null, q = null, log = [], notes = [], lead = [], res = null, grade = 0, why = false, looked = null, mark = 1, pr = null;
  const area = () => { const top = 28, bot = G.H - 18; return { W: G.W, H: G.H, top, bot, cx: Math.round(G.W / 2), cy: Math.round((top + bot) / 2) }; }, isM = () => PLAN[i] === 'M', ask = () => WM.ASK[set[i]];

  /** the cat this player is: from this run, or from the last one on this phone */
  const mine = () => { const k = res ? res.id : (WM.save.get('chapo') || {}).id; return SP[k] ? k : null; };

  /* ---------- flow ---------- */
  /* deal the ones this phone has seen least, so the second run is a different game */
  const deal = (key, ids, n, r) => { const seen = WM.save.get(key, {}), l = r.mix(ids).sort((a, b) => (seen[a] || 0) - (seen[b] || 0)).slice(0, n); for (const k of l) seen[k] = (seen[k] || 0) + 1; WM.save.set(key, seen); return r.mix(l); };
  const begin = () => {
    const r = WM.rng((Math.random() * 1e9) | 0), ms = deal('seenM', Object.keys(M), 6, r), as = deal('seenQ', WM.ASK.map((_, j) => j), 4, r), f = ms.findIndex(k => FIRST.includes(k)); if (f > 0) ms.unshift(...ms.splice(f, 1));
    set = [...PLAN].map(c => c === 'M' ? ms.shift() : as.shift()); i = 0; log = []; notes = []; lead = []; res = null; why = false; WM.A.music('micro'); cue();
  };
  const cue = () => {
    t = 0; q = null; if (i >= N) { phase = 'seal'; since = G.t; WM.A.music(null); WM.A.rate = 1; WM.A.sfx.bell(); WM.say('กรรมการตัดสินแล้ว'); return; }
    WM.A.rate = 1 + i * .035; WM.A.sfx.whoosh(); if (isM()) { m = M[set[i]]; phase = 'cmd'; WM.say(m.cmd + ' ' + m.hint); } else { phase = 'ask'; q = { t: 0, dur: 7.6 - i * .2, pick: null }; q.left = q.dur; WM.say(ask().q + ' ' + ask().o.map((o, j) => `${j + 1} ${o.a}`).join(' ')); }
  };
  /* every round is a little shorter than the last */
  const start = () => { q = { t: 0, left: m.dur * (1 - i * .025) }; q.dur = q.left; m.init(q, area()); phase = 'play'; t = 0; };
  const score = (rec, note) => { log.push(rec); notes.push(note); const old = lead.map(l => l.id); lead = WM.matchCats(log, N).slice(0, 3).map(l => Object.assign(l, { fresh: !old.includes(l.id), at: G.t })); phase = 'mark'; t = 0; };
  /* what is written stays up for as long as it takes to read */
  const stay = (line, least) => G.cl(.15 + WM.readTime(line), least, 2.1);
  const finish = () => { G.unpop(); const v = G.cl(m.score(q)), note = m.note(q); grade = v >= .8 ? 2 : v >= .45 ? 1 : 0; mark = stay(note, 1.15); score(WM.playLog(set[i], v), note); if (grade === 2) { WM.A.sfx.ok(4); G.burst(G.W / 2, G.H / 2, ['#fff', C.gold, '#8df0b4'], 22, 150); } else if (grade) WM.A.sfx.ok(1); else WM.A.sfx.sad(); };
  const answer = j => {
    if (phase !== 'ask' || q.pick !== null) return; const a = ask(); q.pick = j;
    if (j < 0) { q.say = 'หมดเวลา งั้นจดว่า “สุขุม” แล้วกัน'; mark = stay(q.say, 1.35); WM.A.sfx.tock(); score({ t: { control: 1 }, s: {}, v: 0, q: 1 }, 'เจอคำถามแล้วคิดนาน จนหมดเวลา'); return; }
    const o = a.o[j], fast = q.t < 2.1; q.say = o.r; mark = stay(o.r, 1.4); WM.A.sfx.ok(j + 1); G.buzz(12); score({ t: fast ? Object.assign({}, o.t, { pace: (o.t.pace || 0) + 1 }) : o.t, s: o.s, v: 1, q: 1 }, o.n); WM.say(o.r);
  };
  const decide = () => {
    const rank = WM.matchCats(log, N), id = WM.isStray(log) ? 'stray' : rank[0].id, w = SP[id].w, have = cats(), sum = Object.values(w).reduce((a, b) => a + b, 0) || 1;
    const best = log.map((r, j) => [j, id === 'stray' ? -r.v : Object.keys(r.t).reduce((a, k) => a + (w[k] || 0) * r.t[k], 0) / sum + (r.s[id] || 0) * .8]).sort((a, b) => b[1] - a[1]).slice(0, 3);
    res = { id, fresh: !have[id], top: rank.slice(0, 3), why: id === 'stray' ? ['ผ่านมาสิบด่าน ไม่ได้ทำอะไรเลย', 'แต่ท่าทางมั่นใจมาก'] : best.filter(b => b[1] > 0).map(b => notes[b[0]]) }; WM.save.set('cats', Object.assign({}, have, { [id]: (have[id] || 0) + 1 })); WM.save.set('chapo', { id, day: WM.day() }); WM.played('chapo'); WM.net.run('chapo', { n: found(), t: 0, spec: id });
  };
  const open = () => { if (phase !== 'seal') return; decide(); phase = 'open'; t = 0; WM.A.sfx.roll(); G.buzz([10, 40, 10, 40, 10, 40, 30]); };
  const reveal = () => { phase = 'result'; since = G.t; why = false; flip = 0; WM.A.music('hub'); WM.A.sfx.fanfare(); G.flash('#fff', .3); G.kick(4); for (let j = 0; j < 3; j++) G.burst(G.W * (.2 + j * .3), G.H * .3, [SP[res.id].c, '#fff', C.gold, C.red], 16, 170); WM.say('ฉันเป็น' + name(res.id) + ' ' + SP[res.id].line); };

  /** put the two of you on one shift */
  const pair = b => { const a = mine(); pr = { a, b, r: WM.duty(a, b) }; phase = 'pair'; since = G.t; WM.A.sfx.whoosh(); WM.say(`${name(a)} กับ ${name(b)} ได้นอน ${slept(pr.r.mins)} ${pr.r.title} ${pr.r.say}`); };
  const pick = () => { roll = WM.scroller(); phase = 'pick'; since = G.t; };

  s.update = dt => {
    t += dt; if (onWall()) roll.step(dt, room, len); const beat = () => { if (q.left < 1.6 && Math.floor(q.left * 4) !== Math.floor((q.left + dt) * 4)) WM.A.sfx.tick(); };
    if (phase === 'cmd' && t > Math.max(i < 2 ? 1.45 : 1.15, .16 + WM.readTime(m.hint))) start();
    else if (phase === 'play') { q.t += dt; q.left -= dt; if (m.tick) m.tick(q, dt, area()); beat(); if (q.done || q.left <= 0) finish(); }
    else if (phase === 'ask') { q.t += dt; q.left -= dt; beat(); if (q.left <= 0) answer(-1); }
    else if (phase === 'mark' && t > mark) { i++; cue(); } else if (phase === 'open' && t > 1.25) reveal();
    else if (phase === 'pair') { const a = G.t - since, on = q => a >= q && a < q + dt; if (on(BUMP)) { WM.A.sfx.boing(); WM.A.sfx.meow(1.1, .7); G.kick(3); G.buzz(20); G.burst(G.W / 2, G.H * .5, ['#fff', C.gold, SP[pr.a].c, SP[pr.b].c], 16, 130); } if (a > ROLL && a < ROLL + 1 && Math.floor(a * 14) !== Math.floor((a - dt) * 14)) WM.A.sfx.tick(); if (on(ROLL + 1)) { (pr.r.mins < 60 ? WM.A.sfx.sad : pr.r.mins < 240 ? WM.A.sfx.coin : WM.A.sfx.fanfare)(); G.buzz(30); } if (on(ROLL + 1.25)) WM.A.sfx.stamp(); }
  };
  s.down = (x, y) => { if (onWall()) roll.down(x, y); else if (phase === 'play' && m.down) m.down(q, x, y, area()); else if (phase === 'result' || phase === 'pair') since = Math.min(since, G.t - 9); else if (phase === 'mark' && !isM() && t > .7) t = 9; };
  s.extra = (x, y) => { if (phase === 'play' && m.multi) m.down(q, x, y, area()); };   // second thumb
  s.move = (x, y) => { if (onWall()) roll.move(x, y); else if (phase === 'play' && m.move) m.move(q, x, y, area()); };
  s.up = (x, y, vx = 0, vy = 0) => { if (onWall()) { if (!roll.up(x, y, vx, vy) || y < wallTop || y > wallTop + room) return; const c = cells.find(c => x >= c.x && x < c.x + c.w && y >= c.y && y < c.y + c.h); if (c) { WM.A.sfx.tap(); tapped(c.id, G.cl(c.x + c.w / 2, 50, G.W - 50), c.y + 24); } } else if (phase === 'play' && m.up) m.up(q, x, y, area()); };
  s.drop = () => { roll.drop(); if (phase === 'play' && m.up) m.up(q, G.ptr.x, G.ptr.y, area()); }; s.wheel = d => { if (onWall()) roll.wheel(d); };
  /* questions answer to 1 2 3, and the one-button games to the space bar */
  s.key = k => { const z = area(); if (phase === 'ask' && '123'.includes(k)) { answer(+k - 1); return true; } if (phase !== 'play') return; if ((k === ' ' || k === 'Enter') && m.keys) { m.down(q, z.cx, z.cy, z); return true; } if (set[i] === 'dern' && (k === 'ArrowLeft' || k === 'ArrowRight')) { m.down(q, z.cx + (k === 'ArrowLeft' ? -30 : 30), z.cy, z); return true; } };

  /* ---------- the run ---------- */
  const pips = () => { const w = 10, x0 = Math.round(G.W / 2 - N * w / 2); for (let j = 0; j < N; j++) { const r = log[j], c = !r ? (j === i ? '#fff' : 'rgba(26,28,44,.45)') : PLAN[j] === 'Q' ? '#8fdcff' : r.v >= .8 ? '#6fe39a' : r.v >= .45 ? C.gold : '#ff8f9c', y = PLAN[j] === 'Q' ? 1 : 0; G.rect(x0 + j * w, 8 + y, 9, 9 - y * 2, K); G.rect(x0 + j * w + 1, 9 + y, 7, 7 - y * 2, c); } };
  const bar = v => { const W = G.W, y = G.H - 13; G.box(8, y, W - 16, 9, '#1a1c2c'); G.bar(10, y + 2, W - 20, 5, G.cl(v), v < .3 ? '#ff8f9c' : C.gold); G.bar(10, y + 2, W - 20, 1, G.cl(v), 'rgba(255,255,255,.6)'); };
  const cmd = () => {
    const W = G.W, H = G.H, a = G.cl(t / .22), k = Math.min(4, Math.floor((W - 16) / G.tw(m.cmd, 1))), low = WM.hang(m.cmd, k), y = Math.round(H * .4 - low / 2), up = E.back(G.cl((t - .1) / .35)); paws(m.bg); pips(); G.img(full(m.spec), W / 2 - 46, H - up * 112 + Math.sin(t * 7) * 1.6, { s: 2 });
    G.txt(m.cmd, W / 2, y - (1 - E.back(a)) * 60, { al: 'c', b: true, s: k, c: '#fff', o: K, sh: K }); if (t > .16) { const L = G.wrap(m.hint, W - 30, true), h = L.length * 17 + 10; G.box(12, y + 14 + low, W - 24, h, '#1a1c2c'); G.lines(L, W / 2, y + 30 + low, 17, { al: 'c', b: true, c: C.gold }); }
  };
  const play = () => { paws(m.bg, .07); m.draw(q, area()); if (phase === 'play') pips(); bar(q.left / q.dur); G.homeBtn(); G.muteBtn(); };
  /* the committee: whoever wants you most right now sits in the middle */
  const desk = () => {
    const W = G.W, y = G.H - 36, st = Math.min(62, (W - 8) / 3), hot = phase === 'mark'; if (!lead.length) { const im = WM.cat({ coat: 'korat', face: ['glasses'], eyes: 'side', pose: 'head' }); G.img(im, W / 2 - 23, y - 40); }
    const g = G.g; g.save(); g.beginPath(); g.rect(-9, -9, W + 18, y + 14); g.clip(); [1, 2, 0].forEach(k => { const l = lead[k]; if (!l) return; const x = W / 2 + (k ? (k === 1 ? -st : st) : 0), e = l.fresh && hot ? E.back(G.cl((G.t - l.at - .12 * k) / .28)) : 1, hop = hot ? Math.abs(Math.sin((G.t - l.at) * 9 + k)) * (k ? 2 : 5) : 0; G.img(head(l.id, hot && !k ? { eyes: 'happy', mouth: 'open' } : hot ? { eyes: 'big' } : { eyes: 'side' }), x - 23, y - (k ? 37 : 43) - hop + (1 - e) * 46); }); g.restore();
    G.box(-4, y - 2, W + 8, 20, '#a9713c', { hi: '#d9a066', lo: '#7a4d24' }); if (hot && lead[0]) for (const d of [-1, 1]) { const c = WM.COATS[SP[lead[0].id].cat.coat], x = Math.round(W / 2 + d * 15); G.rect(x - 5, y - 7, 10, 7, K); G.rect(x - 4, y - 8, 8, 9, K); G.rect(x - 4, y - 7, 8, 6, c.pat === 'point' ? c.mark : c.belly || c.light); G.rect(x - 2, y - 4, 1, 3, K); G.rect(x + 1, y - 4, 1, 3, K); } if (!lead.length) G.txt('กรรมการกำลังดูอยู่', W / 2, y + 11, { al: 'c', c: '#fff', o: K, s: G.sm }); lead.forEach((l, k) => { const S = SP[l.id], x = W / 2 + (k ? (k === 1 ? -st : st) : 0); G.box(x - st / 2 + 2, y, st - 4, 15, S.c, { hi: 'rgba(255,255,255,.35)' }); G.txt(S.short, x, y + 11, { al: 'c', b: true, c: '#fff', o: K, s: G.tw(S.short, 1) > st - 8 ? G.sm : 1 }); });
  };
  const stamp = () => {
    const a = E.back(G.cl(t / .16)), w = ['พัง!', 'พอได้', 'เป๊ะ!'][grade], c = [C.red, '#b8740a', '#2c8f55'][grade], W = G.W, L = G.wrap(notes[i], W - 28), h = 40 + L.length * 17, y = Math.round((G.H - 100) / 2 - h / 2 + 34); WM.dim(.5 * G.cl(t / .2)); pips(); G.box(8, y - 32 + (1 - a) * 40, W - 16, h, '#fffdf4', { lo: '#e5dcc0', drop: true }); G.txt(w, W / 2, y - 3 + (1 - a) * 40, { al: 'c', b: true, s: 2, c }); G.lines(L, W / 2, Math.round(y + 17 + (1 - a) * 40), 17, { al: 'c', c: K });
    G.rect(-9, G.H - 108, W + 18, 120, '#1d2350'); G.rect(-9, G.H - 108, W + 18, 1, '#4a5aa0'); G.txt(i > 7 ? 'แย่งกันใหญ่แล้ว' : 'แผนกไหนอยากได้ตัวบ้าง', W / 2, G.H - 91, { al: 'c', b: true, c: '#ffe08a', o: K }); desk();
  };
  const quiz = () => {
    const W = G.W, H = G.H, a = ask(), done = q.pick !== null, L = G.wrap(a.q, W - 34, true), qh = L.length * 17 + 12, slide = E.out(G.cl(q.t / .22)); paws(Q_BG[i % 4], .07); pips(); G.homeBtn(); G.muteBtn();
    G.box(8, 30 - (1 - slide) * 80, W - 16, qh, '#fffdf4', { lo: '#e5dcc0', drop: true }); G.lines(L, W / 2, Math.round(47 - (1 - slide) * 80), 17, { al: 'c', b: true, c: K });
    const y0 = 30 + qh + 8, y1 = H - 118, rows = a.o.map(o => G.wrap(o.a, W - 44)), need = rows.map(r => Math.max(26, r.length * 16 + 10)), tot = need.reduce((x, y) => x + y, 0), gap = Math.max(5, Math.min(12, (y1 - y0 - tot) / 3)), add = Math.max(0, Math.min(8, (y1 - y0 - tot - gap * 2) / 3)); let y = y0; const top = done ? H - 88 - G.wrap(q.say, W - 44, true).length * 17 - 9 : 1e9, late = done && y0 + rows.slice(0, q.pick + 1).reduce((s, r, j) => s + need[j] + add + gap, 0) > top;
    a.o.forEach((o, j) => { const h = Math.round(need[j] + add), x = 8 + Math.round((1 - E.out(G.cl((q.t - .06 * j) / .25))) * (j % 2 ? 1 : -1) * W), mine = q.pick === j; if (late && mine) y = top - h - 7; if (done && !mine && (late ? y + h > top - need[q.pick] - add - 8 : y + h > top - 2)) { y += h + gap; return; } if (!done || mine) { G.btn('a' + j, x, y, W - 16, h, '', () => answer(j), { skin: mine ? 'green' : 'white' }); const d = G.held('a' + j) ? 2 : 0, r = rows[j]; if (!mine || Math.max(...r.map(l => G.tw(l, 1))) < W - 50) G.txt(String(j + 1), x + 13, y + h / 2 + 5 + d, { al: 'c', b: true, c: mine ? '#fff' : '#5d6b90' }); G.lines(r, x + (W - 16) / 2 + 6, y + h / 2 + 5 + d - (r.length - 1) * 8, 16, { al: 'c', b: mine, c: mine ? '#fff' : K }); } else { G.box(x, y + 2, W - 16, h, 'rgba(20,22,44,.35)', { e: 'rgba(20,18,31,.25)' }); G.lines(rows[j], x + (W - 16) / 2 + 6, y + h / 2 + 7 - (rows[j].length - 1) * 8, 16, { al: 'c', c: 'rgba(255,255,255,.65)' }); } y += h + gap; });
    desk(); if (done) G.bubble(q.say, 12, top + (1 - E.back(G.cl(t / .18))) * 14, W - 24, { b: true, c: '#1c2f86', tx: W / 2 }); bar(q.left / q.dur);
  };

  /* ---------- the envelope ---------- */
  const envelope = () => {
    const W = G.W, H = G.H, o = phase === 'open' ? t : 0, sh = o ? Math.round((Math.random() - .5) * Math.min(6, o * 6)) : 0, w = 132, h = 84, x = Math.round(W / 2 - w / 2) + sh, y = Math.round(Math.max(H * .3, 90)), fold = E.io(G.cl((o - .4) / .18)), lift = E.out(G.cl((o - .56) / .45)) * 58, drift = o ? lift * .7 : Math.sin(G.t * 2.4) * 2, tip = y + 54 - fold * 86; G.rect(-9, -9, W + 18, H + 18, '#7d2f3d'); for (let j = 0; j < H; j += 16) G.rect(-9, j, W + 18, 1, '#6b2532'); G.homeBtn(); G.muteBtn();
    G.txt('ผลการคัดเลือก', W / 2, 52, { al: 'c', b: true, s: G.tw('ผลการคัดเลือก', 1) * 2 <= W - 12 ? 2 : 1, c: C.gold, o: K }); G.txt('แมวประจำบ้าน', W / 2, 72, { al: 'c', b: true, c: '#ffd9df' });
    const g = G.g, tri = (pts, c) => { g.fillStyle = c; g.beginPath(); pts.forEach(([a, b], j) => g[j ? 'lineTo' : 'moveTo'](a, b)); g.fill(); };
    G.shift(0, drift, () => { G.rect(x + 4, y + 8, w, h, 'rgba(20,18,31,.35)'); if (tip < y) { tri([[x, y + 2], [x + w, y + 2], [x + w / 2, tip - 1]], K); tri([[x + 2, y + 2], [x + w - 2, y + 2], [x + w / 2, tip + 1]], '#c2904a'); } G.box(x, y, w, h, '#b98a4a'); if (lift) { G.box(x + 12, y + 8 - lift, w - 24, h - 14, '#fffdf4', { lo: '#e5dcc0' }); G.txt('ลับมาก', W / 2 + sh, y + 28 - lift, { al: 'c', b: true, c: C.red }); }
    G.box(x, y + 20, w, h - 20, '#e8b96c', { lo: '#c2904a' }); tri([[x + 2, y + 21], [x + w / 2, y + 62], [x + w - 2, y + 21], [x + w - 2, y + 24], [x + w / 2, y + 66], [x + 2, y + 24]], '#c2904a'); if (tip > y) { tri([[x + 1, y + 1], [x + w - 1, y + 1], [x + w / 2, tip]], '#f3cd8b'); tri([[x + 1, y + 1], [x + w / 2, tip], [x + w - 1, y + 1], [x + w - 4, y + 1], [x + w / 2, Math.max(y + 1, tip - 4)], [x + 4, y + 1]], '#a87838'); } G.box(W / 2 - 13 + sh, y + 40, 26, 24, C.red, { hi: '#ff96a4', lo: C.red2 }); WM.paw(W / 2 - 6 + sh, y + 47, '#ffd3da'); });
    if (phase === 'seal') { const top = y + h + 18, b = WM.talk('bob', 'อ.บ๊อบ', WM.isStray(log) ? 'กรรมการงงมากครับ แต่ก็ตัดสินแล้ว' : 'กรรมการแย่งตัวกันนิดหน่อย แต่ตกลงกันได้แล้วครับ', top, { since }); G.zone('env', x, y, w, h, open); G.btn('open', W / 2 - 60, Math.min(H - 38, top + b + 12), 120, 30, 'เปิดซอง', open, { main: true, pulse: true }); }
  };

  /* ---------- who you are ---------- */
  const result = () => {
    const W = G.W, H = G.H, id = looked || res.id, S = SP[id], tall = H > 344, nm = name(id), L = G.wrap(S.line, W - 26, true), row = (a, d) => ({ a, d, y: G.tw(a) + 6 + G.tw(d[0], 1) > W - 30 }), P = [row('คู่หู', S.duo), row('แพ้ทาง', S.foe)];
    /* the file: [label, colour, wrapped lines]. Drop reasons, last first, until it fits under the name */
    const part = (a, c, q) => { const l = G.wrap(q, W - 34 - G.tw(a)); return { a, c, l, h: l.length * 16 + G.grow(l, 16) }; }, file = !why ? [] : [...(looked ? [] : res.why).map(n => part('•', K, n)), part('ข้อดี', '#23754a', S.good), part('ข้อเสีย', C.red2, S.bad)], tallF = () => 14 + (looked ? 0 : 21) + file.reduce((x, f) => x + f.h + gap, 0), room = H - (/[ุู]/.test(nm) ? 132 : 126); let gap = 2;
    if (why) { while (tallF() > room && file.filter(f => f.a === '•').length > 1) file.splice(file.filter(f => f.a === '•').length - 1, 1); for (const d of [S.duo, S.foe]) { file.push(part(d === S.duo ? 'คู่หู' : 'แพ้ทาง', '#41508c', `${d[0]}: ${d[1]}`)); if (tallF() > room) file.pop(); } gap = 5; while (gap > 2 && tallF() > room) gap--; }
    const at = looked ? () => 1 : WM.steps(since), rise = WM.rise; rays(S.c, S.d); const k = G.snug(nm, true, W - 10), ny = 53, low = H < 318, by = looked || low ? H - 60 : H - WM.FOOT + 3, tag = !why && !looked && id !== 'stray' ? 7 : 0, ph = why ? tallF() : L.length * 17 + 16 + tag + P.reduce((a, r) => a + (r.y ? 35 : 19), 0), py = by - ph - 6, z = !tag && py - ny >= 200 && W >= 176 ? 3 : 2, cy = Math.max(ny - 9 * z, Math.min(py - 61 * z, ny + 2 + Math.max(0, (py - ny - 64 * z) / 2))), a = E.back(G.cl((G.t - since) / .4)), late = 1 - E.out(G.cl((G.t - flip) / .22));
    /* second and third place, on their own little podiums */
    if (tag) res.top.slice(1).forEach((r, j) => { const R = SP[r.id], w = 45, x = j ? W - w - 3 : 3, y = py - (j ? 39 : 43), e = E.back(at(1.5 + j * .18, .3)); if (e <= 0) return; G.g.save(); G.g.beginPath(); G.g.rect(-9, -9, W + 18, py + 9); G.g.clip(); G.img(head(r.id, { eyes: 'side', mouth: 'flat' }), x + w / 2 - 23, y - 41 + (1 - e) * 60); G.box(x, y + (1 - e) * 60, w, 44, R.c, { hi: 'rgba(255,255,255,.4)', lo: R.d }); const nm = R.wall && G.tw(R.short, 1, G.sm) > w - 4 ? R.wall : R.short; G.txt(nm, x + w / 2, y + 12 + (1 - e) * 60, { al: 'c', b: true, c: '#fff', o: K, s: G.tw(nm, 1) > w - 6 ? G.sm : 1 }); G.txt(r.pct + '%', x + w / 2, y + 25 + (1 - e) * 60, { al: 'c', b: true, c: '#fff', o: K, s: G.sm }); G.g.restore(); });
    if (!why) G.img(full(id), W / 2 - 23 * z, cy + Math.max(1 - a, late) * 60 + Math.sin(G.t * 2.6) * 1.5, { s: z }); G.homeBtn(); G.muteBtn(); WM.cupBtn('chapo'); G.txt(looked ? 'แมวหมายเลข ' + (IDS.indexOf(id) + 1) : 'ฉันเป็น...', W / 2, 18, { al: 'c', b: true, c: '#fff', o: K }); rise(at(.45), () => G.txt(nm, W / 2, ny, { al: 'c', b: true, s: k, c: '#fff', o: K, sh: K }), -30);
    rise(at(.9), () => G.shift(0, late * 40, () => { G.box(6, py, W - 12, ph, '#fffdf4', { lo: '#e5dcc0', drop: true }); if (tag) rise(at(1.4), () => { const x = Math.round(W / 2 - 39 - at(2.7, .2) * 20); G.box(x, py - 13, 78, 21, C.gold, { hi: '#fff0b3', lo: '#d6931c' }); G.txt(`เข้ากัน ${res.top[0].pct}%`, x + 39, py + 3, { al: 'c', b: true, c: K }); }, 12);
    if (!looked && !why) rise(at(2.75), () => { const w = 38, x = tag ? Math.round(W / 2 + 21) : W - 9 - w, d = G.held('why') ? 1 : 0; G.box(x, py - 13 + d, w, 21, '#fff', { lo: '#d6def0' }); G.txt('ทำไม?', x + w / 2, py + 3 + d, { al: 'c', b: true, c: S.d, s: G.tw('ทำไม?', 1) > w - 5 ? G.sm : 1 }); G.zone('why', x - 2, py - 17, w + 8, 29, turn); }, 12);
    if (!why) { G.lines(L, W / 2, py + 18 + tag, 17, { al: 'c', b: true, c: S.d }); let y = py + L.length * 17 + 10 + tag; for (let x = 14; x < W - 14; x += 4) G.rect(x, y, 2, 1, '#d8cfb4'); y += 15; P.forEach((r, j) => { const y0 = y; rise(at(1.95 + j * .3), () => { const n = G.txt(r.a, 15, y0, { c: j ? C.red2 : '#23754a' }); G.txt(r.d[0], r.y ? 21 : 15 + n + 6, r.y ? y0 + 16 : y0, { b: true, c: K }); }, 10); y += r.y ? 35 : 19; }); }
    else { let y = py + 17; if (!looked) { G.txt(WHY(nm, W), 14, y, { b: true, c: S.d }); y += 19; } for (const f of file) { const x = 14 + G.txt(f.a, 14, y, { b: true, c: f.c }) + 5; G.lines(f.l, x, y, 16, { c: f.a === '•' ? K : f.c }); y += f.h + gap; } } }), 40);
    if (looked) { G.btn('bk', 8, by, W - 16, 26, 'กลับไปที่สมุดแมว', () => { looked = null; why = false; phase = 'book'; since = G.t; }, { main: true }); G.btn('why', 8, by + 33, W - 16, 21, why ? 'ดูแมว' : 'ดูข้อดีข้อเสีย', turn, { skin: 'white', b: false }); return; }
    /* the way on: this cat onto a staff card, or the next stamp. Short screens have three rows less */
    const show = () => WM.share({ draw: card, text: text(), file: 'chapo-' + id, hash: 'chapo-' + id }), friend = why ? ['ดูแมว', turn] : [mate ? 'ดูคู่เวร' : 'หาคู่เวร', mate ? () => pair(mate) : pick], album = () => { showBook(res.fresh ? res.id : null); res.fresh = false; }, join = WM.net.on && !WM.net.me() && ['ติดแผนกนี้ลงบัตรแมว', () => WM.peek('me', 'new.chapo')], half = (W - 22) / 2;
    if (!low) WM.foot('chapo', at, 2.6, { share: ['อวดแมว', show], dare: friend, a: ['เล่นใหม่', begin, 'dark'], b: ['สมุดแมว', album], next: join });
    else { rise(at(2.6), () => { G.btn('share', 8, by, half, 26, 'อวดแมว', show, { main: true }); G.btn('dare', 14 + half, by, half, 26, friend[0], friend[1], { skin: 'red' }); }); rise(at(2.75), () => { const w = (W - 26) / 3; G.btn('again', 8, by + 33, w, 21, 'เล่นใหม่', begin, { skin: 'dark', b: false, s: G.tw('เล่นใหม่') > w - 6 ? G.sm : 1 }); G.btn('book', 13 + w, by + 33, w, 21, 'สมุดแมว', album, { skin: 'white', b: false, s: G.tw('สมุดแมว') > w - 6 ? G.sm : 1 }); const m = WM.upNext('chapo'), q = join ? 'ทำบัตร' : m ? 'เกมต่อไป' : 'ดูบัตร'; G.btn('next', 18 + 2 * w, by + 33, w, 21, q, join ? join[1] : () => WM.go(m ? m.go : 'me'), { skin: 'gold', s: G.tw(q, 1) > w - 6 ? G.sm : 1 }); }); }
    if (res.fresh && !why && at(2.9) >= 1) { const w = G.tw('ใหม่!', 1, G.sm) + 7, x = low ? Math.round(13 + 2 * (W - 26) / 3 - w + 4) : W - 5 - w, y = by + (low ? 26 : 29); G.rect(x, y, w, 13, K); G.rect(x + 1, y + 1, w - 2, 11, C.red2); G.txt('ใหม่!', x + w / 2, y + 10, { al: 'c', b: true, c: '#fff', s: G.sm }); }
  };

  /* ---------- คู่เวร: the two of you on one shift ---------- */
  const BUMP = .82, ROLL = 1.5, slept = m => m < 60 ? `${m} นาที` : `${Math.floor(m / 60)} ชม.` + (m % 60 ? ` ${m % 60} นาที` : '');
  /* nobody yet: the shape of a cat with a question mark on it */
  let shade = null; const nobody = () => shade || (shade = (() => { const a = WM.cat({ coat: 'korat', wear: 'coat', arms: true }), c = document.createElement('canvas'); c.width = a.width; c.height = a.height; const x = c.getContext('2d'); x.drawImage(a, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#141a3c'; x.fillRect(0, 0, c.width, c.height); return c; })());
  const deep = id => id ? SP[id].d : '#2b3a7a', half2 = (a, b) => [deep(a), a === b ? '#2b3a7a' : deep(b)];
  /** two cats side by side with a sign each. p = {cat, sign}: where their heads and their signs go. what = [[name, what they are], ..] */
  const couple = (a, b, face, what, p, at) => {
    const W = G.W, cx = W / 2, w = Math.floor(cx) - 7, off = Math.min(49, W * .25);
    [a, b].forEach((id, j) => {
      const q = at(.05 + j * .45, .34), dir = j ? 1 : -1, x = Math.round(cx + dir * off - 46); if (q <= 0) return; const g = G.g; g.save(); g.beginPath(); g.rect(-9, -9, W + 18, p.sign + 14); g.clip();
      G.img(id ? WM.cat(Object.assign({}, SP[id].cat, { eyes: face[j][0], mouth: face[j][1] })) : nobody(), x + (1 - E.out(q)) * dir * (cx + 40), p.cat - (q < 1 ? 0 : Math.abs(Math.sin(G.t * 2.6 + j * 1.7)) * 2), { s: 2, flip: j === 1 }); if (!id) G.txt('?', x + 46 + (1 - E.out(q)) * dir * (cx + 40), p.cat + 66, { al: 'c', b: true, s: 3, c: '#fff' }); g.restore();
      WM.rise(at(.95 + j * .25), () => { const c = id ? SP[id].c : '#5d6684', x0 = j ? cx + 3 : 4, fit = q => q.find(s => G.tw(s, 1) <= w - 6) || q[q.length - 1]; G.box(x0, p.sign, w, 36, '#fffdf4', { lo: '#e5dcc0' }); G.rect(x0 + 1, p.sign + 1, w - 2, 16, c); G.rect(x0 + 1, p.sign + 1, w - 2, 1, 'rgba(255,255,255,.4)'); G.txt(fit(what[j][0]), x0 + w / 2, p.sign + 11, { al: 'c', b: true, c: '#fff', o: K, s: 1 }); G.txt(what[j][1], x0 + w / 2, p.sign + 31, { al: 'c', b: true, c: K, s: G.tw(what[j][1], 1) > w - 3 ? G.sm : 1 }); }, 20);
    });
  };
  const names = id => [name(id), SP[id].th, SP[id].short], signs = () => [0, 1].map(j => [names(j ? pr.b : pr.a), pr.r.is[j]]);
  /** how long they slept, and how it went */
  const big = most => G.snug(pr.r.mins < 60 ? '59 นาที' : '5 ชม. 59 นาที', true, G.W - 12, most), night = (y, k, at) => {
    const W = G.W, n = at(ROLL, 1); if (n > 0) { G.txt('อยู่เวรด้วยกัน ได้นอน', W / 2, y, { al: 'c', b: true, c: '#ffe08a', o: K }); G.txt(slept(n < 1 ? Math.round(pr.r.mins * E.out(n)) : pr.r.mins), W / 2, y + 4 + k * 14, { al: 'c', b: true, s: k, c: '#fff', o: K, sh: K }); }
    WM.rise(at(ROLL + 1.6), () => G.txt(pr.r.say, W / 2, y + 24 + k * 14, { al: 'c', b: true, c: '#fff', o: K }), 10);
  };
  const duty = () => {
    const W = G.W, H = G.H, at = WM.steps(since), by = H - 60, r = pr.r, s = big(H >= 316 ? 3 : 2), room = by - 114 - s * 14, tall = G.cl(room, 84, 116), gap = Math.max(0, room - tall), top = 40 + Math.round(gap * .3), cat = Math.round(by - 42 - tall - gap * .34), sign = cat + tall; WM.halves(...half2(pr.a, pr.b)); for (let y = -12; y < H + 24; y += 24) for (let x = -12; x < W + 24; x += 24) WM.paw(x + (y / 24 & 1 ? 12 : 0), y, 'rgba(255,255,255,.06)');
    couple(pr.a, pr.b, r.face, signs(), { cat, sign }, at); night(top, s, at); G.homeBtn(); G.muteBtn();
    const done = at(ROLL + 1.25), w = G.tw(r.title, 1) + 20; if (done <= 0) G.txt('คู่เวรคืนนี้', W / 2, 18, { al: 'c', b: true, c: '#fff', o: K }); else WM.rise(done, () => { G.box(W / 2 - w / 2, 3, w, 20, C.gold, { hi: '#fff0b3', lo: '#d6931c' }); G.txt(r.title, W / 2, 18, { al: 'c', b: true, c: K }); }, -14);
    const h2 = (W - 22) / 2; WM.rise(at(ROLL + 2.4), () => G.btn('share', 8, by, W - 16, 26, 'อวดคู่นี้', () => WM.share({ draw: pairCard, text: pairText(), file: 'kuwen', hash: 'chapo-' + pr.a }), { main: true })); WM.rise(at(ROLL + 2.55), () => { G.btn('swap', 8, by + 33, h2, 21, 'เปลี่ยนคู่', pick, { skin: 'white', b: false }); G.btn('bk', 14 + h2, by + 33, h2, 21, res ? 'กลับไปดูผล' : 'เล่นใหม่', () => { if (res) { phase = 'result'; since = G.t - 9; } else begin(); }, { skin: 'dark', b: false }); });
  };
  /* how many rows of a cat's picture are empty above its hat or ears */
  const crowns = {}, crown = id => { if (crowns[id] === undefined) { const c = full(id), d = c.getContext('2d').getImageData(0, 0, c.width, 16).data; let y = 0; while (y < 16 && !d.subarray(y * c.width * 4, (y + 1) * c.width * 4).some(v => v)) y++; crowns[id] = y; } return crowns[id]; };
  const pairText = () => ['คู่เวรคืนนี้ 🐱🐱', `${name(pr.a)} (${pr.r.is[0]}) + ${name(pr.b)} (${pr.r.is[1]})`, `อยู่เวรด้วยกัน ได้นอน ${slept(pr.r.mins)}`, `“${pr.r.say}”`, WM.link('chapo-' + pr.a)].join('\n');
  const asleep = no => IDS.filter(k => k !== 'stray' && !no.includes(k)).slice(0, 4).map(k => Object.assign({}, SP[k].cat, { eyes: 'shut' }));
  const pairCard = () => { WM.cardFrame(pr.r.title, half2(pr.a, pr.b), asleep([pr.a, pr.b])); const now = () => 1, k = big(2.5); couple(pr.a, pr.b, pr.r.face, signs(), { cat: 142 - Math.min(10, 2 * Math.min(crown(pr.a), crown(pr.b))), sign: 217 }, now); night(Math.round(99 - k * 7), k, now); };
  /* no friend at hand: put up a notice */
  const wanted = () => { const a = mine(); WM.cardFrame('รับสมัครคู่เวร', half2(a, null), asleep([a])); couple(a, null, [['happy', 'open']], [[names(a), 'คนนี้เราเอง'], [['แมว ?'], 'รอเธออยู่']], { cat: 122, sign: 217 }, () => 1); G.txt('ว่าง 1 ที่', 90, 113, { al: 'c', b: true, s: 3, c: '#fff', o: K, sh: K }); };
  const wantedText = () => ['รับสมัครคู่เวร 1 ที่ 🐱', `เราเป็น${name(mine())} คุณเป็นแมวแผนกไหน`, 'มาดูกันว่าคืนนี้จะได้นอนกี่นาที', WM.link('chapo-' + mine())].join('\n');
  const turn = () => { why = !why; flip = G.t; };
  const runners = () => res.id === 'stray' ? '' : 'รองลงมา ' + res.top.slice(1).map(r => `${SP[r.id].short} ${r.pct}%`).join(' ');
  const text = () => { const S = SP[res.id]; return ['แมวเฉพาะทาง 🐱🩺', `ฉันเป็น${name(res.id)}` + (res.id === 'stray' ? '' : ` ${res.top[0].pct}%`), runners(), `“${S.line}”`, `คู่หู: ${S.duo[0]}`, `แพ้ทาง: ${S.foe[0]}`, WM.link('chapo-' + res.id)].filter(Boolean).join('\n'); };
  const card = () => {
    const S = SP[res.id], ids = res.id === 'stray' ? ['surg', 'med', 'ped', 'ob'] : [...res.top.slice(1).map(r => r.id), ...IDS.filter(k => k !== 'stray' && !res.top.some(r => r.id === k))].slice(0, 4), foe = G.wrap(S.foe[0], 74, true, G.sm), nm = name(res.id), k = G.snug(nm, true, 172);
    WM.cardFrame('แมวเฉพาะทาง', S.d, ids.map(k => SP[k].cat)); G.txt('ฉันเป็น...', 90, 82, { al: 'c', b: true, c: '#ffe08a', o: K }); G.g.globalAlpha = .55; G.disc(48, 190, 48, S.c); G.g.globalAlpha = 1; G.txt(nm, 90, 113, { al: 'c', b: true, s: k, c: '#fff', o: K, sh: K }); G.img(full(res.id), 2, 117, { s: 2 });
    let y = 122 + G.bubble(S.line, 97, 122, 77, { b: true, c: S.d, s: G.sm }); y += 13; const L = (a, b) => { G.txt(a, 135, y, { al: 'c', b: true, c: '#fff', o: K, s: G.sm }); y += 14; for (const l of b) { G.txt(l, 135, y, { al: 'c', b: true, c: '#ffe08a', o: K, s: b === foe ? G.sm : 1 }); y += 12; } y += 4; }; L('คู่หู', [S.duo[0]]); L('แพ้ทาง', foe);
    if (res.id !== 'stray') { G.box(3, 238, 66, 17, C.gold, { hi: '#fff0b3', lo: '#d6931c' }); const p = res.top[0].pct + '%', w = G.tw('เข้ากัน', 1, G.sm) + 3 + G.tw(p, 1), x = 36 - w / 2; G.txt('เข้ากัน', x, 250, { b: true, c: K, s: G.sm }); G.txt(p, x + w, 250, { al: 'r', b: true, c: K }); res.top.slice(1).forEach((r, j) => { const x = 71 + j * 54, R = SP[r.id]; G.box(x, 238, 53, 17, R.c, { hi: 'rgba(255,255,255,.35)' }); const both = `${R.short} ${r.pct}%`, nm = R.wall && G.tw(R.short, 1, G.sm) > 51 ? R.wall : R.short; G.txt(G.tw(both, 1, G.sm) > 51 ? nm : both, x + 26.5, 250, { al: 'c', b: true, c: '#fff', o: K, s: G.sm }); }); }
  };

  /* ---------- the collection ---------- */
  let star = null, roll = WM.scroller(), cells = [], tapped = () => {}, room = 0, len = 0, wallTop = 0, bring = false;
  /** every cat on a wall that scrolls, five in a row. The ones you have come first, then the shadows. has(id): in colour. tap(id, x, y) */
  const wall = (top, has, tap, hot, foot = 34) => {
    const W = G.W, cw = Math.floor((W - 6) / 5), x0 = Math.round((W - cw * 5) / 2), rh = 56, L = IDS.filter(has).concat(IDS.filter(id => !has(id))); wallTop = top; room = G.H - foot - top; len = Math.ceil(L.length / 5) * rh + 2; tapped = tap; cells = [];
    if (bring) { bring = false; const r = Math.floor(L.indexOf(hot) / 5); if (r > 0) roll.at = G.cl(r * rh - room / 2 + rh / 2, 0, Math.max(0, len - room)); }
    WM.inside(0, top, W, room, () => L.forEach((id, j) => {
      const x = x0 + (j % 5) * cw, y = Math.round((top + 2 + Math.floor(j / 5) * rh - roll.at) * 2) / 2, S = SP[id], ok = has(id); cells.push({ id, x, y, w: cw, h: rh }); if (y < top - rh || y > top + room) return; G.box(x + 1, y, cw - 2, rh - 3, ok ? S.c : '#6176c4', { lo: ok ? S.d : '#3f4f94' });
      WM.inside(x + 2, Math.max(top, y + 1), cw - 4, Math.min(rh - 6, top + room - y - 1, y + rh - 5 - top), () => G.img(ok ? head(id) : dark(id), x + cw / 2 - 23, y - (id === hot ? Math.abs(Math.sin(G.t * 5)) * 3 : 0), {})); if (id === hot) for (const [a, b, c, d] of [[0, -1, cw, 2], [0, rh - 4, cw, 2], [0, -1, 2, rh - 1], [cw - 2, -1, 2, rh - 1]]) G.rect(x + a, y + b, c, d, G.t * 3 % 1 < .7 ? C.gold : '#fff');
      const nm = ok ? S.wall || S.short : '?'; G.txt(nm, x + cw / 2, y + rh - 7, { al: 'c', b: true, c: '#fff', o: K, s: G.tw(nm, 1) > cw - 3 || G.tw(nm, 1) > 30 ? G.sm : 1 });
    })); roll.bar(W - 3, top + 2, room - 4);
  };
  const onWall = () => phase === 'book' || phase === 'pick', showBook = id => { star = id || null; bring = !!id; roll = WM.scroller(); phase = 'book'; since = G.t; };
  const book = () => {
    const W = G.W, H = G.H, have = cats(), n = found(), sub = n >= ALL ? 'ครบทุกตัวแล้ว ไปอ่านหนังสือได้' : `เจอแล้ว ${n} จาก ${ALL} ตัว`; paws('#29366f', .05); G.homeBtn(); G.muteBtn(); G.txt('สมุดแมว', W / 2, 18, { al: 'c', b: true, c: C.gold, o: K }); if (H < 350) G.txt(sub, W / 2, 36, { al: 'c', b: G.tw(sub, 1) <= W - 6, c: '#fff' }); else { G.txt(sub, W / 2, 38, { al: 'c', b: G.tw(sub, 1) <= W - 6, c: '#fff' }); WM.slip('chapo', H - 58); }
    wall(44, id => have[id], (id, x, y) => { if (have[id]) { looked = id; phase = 'result'; why = false; since = G.t; WM.A.sfx.meow(1.1, .7); } else { WM.A.sfx.tock(); G.pop(id === 'stray' ? 'ตัวนี้ต้องไม่ทำอะไรเลย' : 'ยังไม่เจอตัวนี้', x, y, { l: 1.3 }); } }, star, H < 350 ? 34 : 62);
    G.btn('go', 8, H - 28, W - 16, 24, res ? 'กลับไปดูผล' : 'เริ่มเลย', () => { if (res) { phase = 'result'; since = G.t - 9; } else begin(); }, { main: true });
  };
  const picker = () => {
    const W = G.W, H = G.H; paws('#5a2f56', .05); G.homeBtn(); G.muteBtn(); G.txt('เพื่อนเป็นแมวอะไร', W / 2, 18, { al: 'c', b: true, c: '#fff', o: K }); wall(28, () => true, id => { WM.A.sfx.meow(1.1, .7); pair(id); });
    const bw = G.tw('กลับ') + 18; G.btn('bk', 8, H - 28, bw, 24, 'กลับ', () => { phase = res ? 'result' : 'intro'; since = G.t - 9; }, { skin: 'dark', b: false }); G.btn('want', 13 + bw, H - 28, W - 21 - bw, 24, 'ประกาศหาคู่เวร', () => WM.share({ draw: wanted, text: wantedText(), file: 'kuwen', hash: 'chapo-' + mine() }), { main: true });
  };
  /* a friend's cat stands there with its whole body, so on a short screen the professor says less */
  const hello = () => { if (!mate) return 'เปิดรับสมัครแมวประจำบ้านแล้วครับ มาดูกันว่าคุณเหมาะกับแผนกไหน'; const all = `เพื่อนคุณเป็น${name(mate)}ครับ แล้วคุณล่ะ อยู่เวรด้วยกันจะได้นอนไหม`; return G.H - 158 - WM.talkH(all) >= 112 ? all : `เพื่อนเป็น${name(mate)}\nแล้วคุณล่ะครับ`; };
  const show = WM.rng(WM.day()).mix(IDS.filter(k => k !== 'stray'));
  const intro = () => {
    const W = G.W, H = G.H, n = found(); paws('#7a63c4'); G.homeBtn(); G.muteBtn(); WM.sign('chapo'); const k = G.tw('แมวเฉพาะทาง', 1) * 2 <= W - 6 ? 2 : 1; G.txt('แมวเฉพาะทาง', W / 2, 54, { al: 'c', b: true, s: k, c: '#fff', o: K, sh: K }); G.txt(`${N} ด่าน จบในนาทีเดียว`, W / 2, 74, { al: 'c', b: true, c: C.gold, o: K });
    const HELLO = hello(), talkH = WM.talkH(HELLO), room = H - 84 - talkH - 74, more = !mate && room >= 94 ? 28 : 0, free = room - more, z = free > 142 ? 2 : 1, y = 84 + Math.max(0, (free - 66 * z) / 2), step = 50 * z, off = (G.t * 22 * z) % (show.length * step); if (!mate || free < 96) G.rect(-9, y + 58 * z, W + 18, 8 * z, '#5b46a3'); if (mate) { const c = W / 2, big = free >= 96 ? 2 : 1, y0 = big > 1 ? H - 74 - talkH - Math.min(free, 118) : y - 4, off = big > 1 ? Math.min(47, W * .25) : 25, up = i => Math.abs(Math.sin(G.t * 3 + i)) * 1.6 * big; G.img(full(mate), c - 23 * big - off, y0 + 2 - up(0), { s: big }); G.img(nobody(), c - 23 * big + off, y0 + 2 - up(1.6), { s: big, flip: true }); G.txt('?', c + off, y0 + 35 * big - up(1.6), { al: 'c', b: true, s: big + 1, c: '#fff' }); } else show.concat(show).forEach((id, j) => { const x = j * step - off; if (x > -step && x < W) G.img(full(id), x, y - 4 * z - Math.abs(Math.sin(G.t * 7 + j)) * 2.2 * z, { s: z }); });
    WM.talk('bob', 'อ.บ๊อบ', HELLO, H - 68 - talkH - more, { since }); G.btn('go', 8, H - 60 - more, W - 16, 28, 'เข้าห้องสัมภาษณ์', begin, { main: true, pulse: true }); const me = mine(), count = `สมุดแมว ${n}/${ALL}`, aw = Math.min(100, G.tw(count) + 14), album = (x, w) => G.btn('book', x, H - 26, w, 20, G.tw(count) > w - 8 ? 'สมุดแมว' : count, () => showBook(), { skin: 'dark', b: false }); /* somebody who already knows their cat can go straight to the pair */
    if (me && mate) { const S = [`ดูคู่เวรกับ${name(mate)}เลย`, `ดูคู่เวรกับ${name(mate)}`, 'ดูคู่เวรเลย']; G.btn('duty', 8, H - 26, W - 16, 20, S.find(q => G.tw(q, 1) <= W - 26) || S[2], () => pair(mate), { skin: 'red' }); } else {
      const marathon = (x, y, w, h, q) => G.btn('mini', x, y, w, h, q, () => WM.go('mini'), { skin: 'orange', s: G.tw(q, 1) > w - 8 ? G.sm : 1 }), w3 = (W - 26) / 3; if (more) marathon(8, H - 54, W - 16, 22, `มินิเกมรัวๆ ${Object.keys(M).length} เกม`);
      if (me && more) { album(8, aw); G.btn('duty', 14 + aw, H - 26, W - 22 - aw, 20, 'หาคู่เวร', pick, { skin: 'red' }); } else if (me) { G.btn('book', 8, H - 26, w3, 20, 'สมุดแมว', () => showBook(), { skin: 'dark', b: false, s: G.tw('สมุดแมว') > w3 - 6 ? G.sm : 1 }); G.btn('duty', 13 + w3, H - 26, w3, 20, 'หาคู่เวร', pick, { skin: 'red', s: G.tw('หาคู่เวร', 1) > w3 - 6 ? G.sm : 1 }); marathon(18 + 2 * w3, H - 26, w3, 20, 'มินิเกม'); } else if (more) album(W / 2 - 50, 100); else { album(8, (W - 22) / 2); marathon(14 + (W - 22) / 2, H - 26, (W - 22) / 2, 20, 'มินิเกมรัวๆ'); }
    }
  };
  s.draw = () => { ({ intro, cmd, play, ask: quiz, mark: () => { if (isM()) { play(); stamp(); } else quiz(); }, seal: envelope, open: envelope, result, book, pick: picker, pair: duty })[phase](); };
  WM.A.music('hub'); s.timed = () => ['cmd', 'play', 'ask', 'mark'].includes(phase); s.again = () => begin; s.dbg = { get phase() { return phase; }, book: showBook, get roll() { return roll; }, get id() { return set[i]; }, get i() { return i; }, get kind() { return PLAN[i]; }, get q() { return q; }, get log() { return log; }, get lead() { return lead; }, get set() { return set; }, get res() { return res; }, get pr() { return pr; }, pick, pair(a, b, late) { res = null; WM.save.set('chapo', { id: a, day: 1 }); pair(b); if (late) since = G.t - 9; }, replay() { since = G.t; }, pairShare: () => ({ draw: pairCard, text: pairText() }), wanted(a) { res = null; WM.save.set('chapo', { id: a, day: 1 }); return { draw: wanted, text: wantedText() }; }, area, begin, open, answer, quiz(j) { set = ['ya', j]; i = 1; if (!log.length) score(WM.playLog('ya', .8), ''); cue(); },
    jump(ids) { set = ids; i = 0; log = []; notes = []; lead = []; WM.A.music('micro'); cue(); }, show(id, fresh = true, top) { res = { id, fresh, top: top || [{ id, pct: 92 }, { id: IDS[(IDS.indexOf(id) + 5) % (ALL - 1)], pct: 84 }, { id: IDS[(IDS.indexOf(id) + 11) % (ALL - 1)], pct: 79 }], why: ['ตอกตะปูไป 31 ทีใน 4 วินาที', 'พัดลมพัง ตบทีเดียวติดเลย', 'ได้ยินเสียงเลื่อยแล้วสบายใจ'] }; phase = 'result'; since = G.t - 9; why = false; looked = null; }, share: () => ({ draw: card, text: text() }) };
  return s;
};
})();
