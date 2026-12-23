/* แมวเฉพาะทาง: ten quick rounds, six microgames and four questions, while the specialties fight over you. Then an envelope.
   Microgames are in js/micro.js, questions and what each round says about you in data/asks.js, cats and the match in data/specialties.js. */
(() => {
const WM = window.WM, G = WM.G, C = G.C, K = C.K, E = G.ease, M = WM.MICRO, SP = WM.SPECS, IDS = Object.keys(SP), ALL = IDS.length;
const PLAN = 'MQMMQMQMQM', N = PLAN.length;
const FIRST = ['tok', 'ya', 'plob', 'ta', 'rab', 'dern', 'top'];   // understood instantly, so one of these always opens a run
const full = id => WM.cat(SP[id].cat), head = (id, x) => WM.cat(Object.assign({ coat: SP[id].cat.coat, hat: SP[id].cat.hat, face: SP[id].cat.face, eyes: SP[id].cat.eyes, mouth: SP[id].cat.mouth, pose: 'head' }, x));
const sil = {}, dark = id => sil[id] || (sil[id] = (() => { const a = head(id), c = document.createElement('canvas'); c.width = a.width; c.height = a.height; const x = c.getContext('2d'); x.drawImage(a, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#1b2347'; x.fillRect(0, 0, c.width, c.height); return c; })());
const paws = (c, a = .1) => { G.rect(-9, -9, G.W + 18, G.H + 18, c); const d = (G.t * 9) % 24; for (let y = -24; y < G.H + 24; y += 24) for (let x = -24; x < G.W + 24; x += 24) WM.paw(x + (y / 24 & 1 ? 12 : 0) + d, y + d, `rgba(255,255,255,${a})`); };
const rays = (c, d) => { const g = G.g, cx = G.W / 2, cy = G.H * .36, r = G.H; G.rect(-9, -9, G.W + 18, G.H + 18, d); g.fillStyle = c; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832 + G.t * .14, b = a + .27; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); g.lineTo(cx + Math.cos(b) * r, cy + Math.sin(b) * r); g.fill(); } };
/** แมวศัลย์, แมวเมด, แมว CVT: what a person says after ฉันเป็น */
const name = id => (/^แมว/.test(SP[id].th) ? '' : /^[A-Z]/.test(SP[id].th) ? 'แมว ' : 'แมว') + SP[id].th;
/** the heading over the reasons, shortened when a long name would not fit */
const WHY = (nm, W) => { const a = 'ทำไมถึงเป็น' + nm; return G.tw(a, 1) <= W - 28 ? a : 'ทำไมถึงเป็นแผนกนี้'; };
const Q_BG = ['#4a5fae', '#8a5aa8', '#3f8f8a', '#a8644a'];

WM.scenes.chapo = () => {
  const s = { title: 'แมวเฉพาะทาง | เวรแมว' }, cats = () => WM.save.get('cats', {}), found = () => Object.keys(cats()).filter(k => SP[k]).length;
  let phase = 'intro', t = 0, since = G.t, flip = 0, set = [], i = 0, m = null, q = null, log = [], notes = [], lead = [], res = null, grade = 0, why = false, looked = null, mark = 1;
  const area = () => { const top = 28, bot = G.H - 18; return { W: G.W, H: G.H, top, bot, cx: Math.round(G.W / 2), cy: Math.round((top + bot) / 2) }; }, isM = () => PLAN[i] === 'M', ask = () => WM.ASK[set[i]];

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
  const finish = () => { const v = G.cl(m.score(q)); grade = v >= .8 ? 2 : v >= .45 ? 1 : 0; mark = 1.15; score(WM.playLog(set[i], v), m.note(q)); if (grade === 2) { WM.A.sfx.ok(4); G.burst(G.W / 2, G.H / 2, ['#fff', C.gold, '#8df0b4'], 22, 150); } else if (grade) WM.A.sfx.ok(1); else WM.A.sfx.sad(); };
  const answer = j => {
    if (phase !== 'ask' || q.pick !== null) return; const a = ask(); q.pick = j;
    if (j < 0) { q.say = 'หมดเวลา งั้นจดว่า “สุขุม” แล้วกัน'; mark = 1.35; WM.A.sfx.tock(); score({ t: { control: 1 }, s: {}, v: 0, q: 1 }, 'เจอคำถามแล้วคิดนาน จนหมดเวลา'); return; }
    const o = a.o[j], fast = q.t < 2.1; q.say = o.r; mark = 1.45; WM.A.sfx.ok(j + 1); G.buzz(12); score({ t: fast ? Object.assign({}, o.t, { pace: (o.t.pace || 0) + 1 }) : o.t, s: o.s, v: 1, q: 1 }, o.n); WM.say(o.r);
  };
  const decide = () => {
    const rank = WM.matchCats(log, N), id = WM.isStray(log) ? 'stray' : rank[0].id, w = SP[id].w, have = cats(), sum = Object.values(w).reduce((a, b) => a + b, 0) || 1;
    const best = log.map((r, j) => [j, id === 'stray' ? -r.v : Object.keys(r.t).reduce((a, k) => a + (w[k] || 0) * r.t[k], 0) / sum + (r.s[id] || 0) * .8]).sort((a, b) => b[1] - a[1]).slice(0, 3);
    res = { id, fresh: !have[id], top: rank.slice(0, 3), why: id === 'stray' ? ['ผ่านมาสิบด่าน ไม่ได้ทำอะไรเลย', 'แต่ท่าทางมั่นใจมาก'] : best.filter(b => b[1] > 0).map(b => notes[b[0]]) }; WM.save.set('cats', Object.assign({}, have, { [id]: (have[id] || 0) + 1 })); WM.save.set('chapo', { id, day: WM.day() }); WM.played('chapo');
  };
  const open = () => { if (phase !== 'seal') return; decide(); phase = 'open'; t = 0; WM.A.sfx.roll(); G.buzz([10, 40, 10, 40, 10, 40, 30]); };
  const reveal = () => { phase = 'result'; since = G.t; why = false; flip = 0; WM.A.music('hub'); WM.A.sfx.fanfare(); G.flash('#fff', .3); G.kick(4); for (let j = 0; j < 3; j++) G.burst(G.W * (.2 + j * .3), G.H * .3, [SP[res.id].c, '#fff', C.gold, C.red], 16, 170); WM.say('ฉันเป็น' + name(res.id) + ' ' + SP[res.id].line); };

  s.update = dt => {
    t += dt; const beat = () => { if (q.left < 1.6 && Math.floor(q.left * 4) !== Math.floor((q.left + dt) * 4)) WM.A.sfx.tick(); };
    if (phase === 'cmd' && t > (i < 2 ? 1.45 : 1.15)) start();
    else if (phase === 'play') { q.t += dt; q.left -= dt; if (m.tick) m.tick(q, dt, area()); beat(); if (q.done || q.left <= 0) finish(); }
    else if (phase === 'ask') { q.t += dt; q.left -= dt; beat(); if (q.left <= 0) answer(-1); }
    else if (phase === 'mark' && t > mark) { i++; cue(); } else if (phase === 'open' && t > 1.25) reveal();
  };
  s.down = (x, y) => { if (phase === 'play' && m.down) m.down(q, x, y, area()); };
  s.extra = (x, y) => { if (phase === 'play' && m.multi) m.down(q, x, y, area()); };   // second thumb
  s.move = (x, y) => { if (phase === 'play' && m.move) m.move(q, x, y, area()); };
  s.up = (x, y) => { if (phase === 'play' && m.up) m.up(q, x, y, area()); };
  /* questions answer to 1 2 3, and the one-button games to the space bar */
  s.key = k => { const z = area(); if (phase === 'ask' && '123'.includes(k)) { answer(+k - 1); return true; } if (phase !== 'play') return; if ((k === ' ' || k === 'Enter') && m.keys) { m.down(q, z.cx, z.cy, z); return true; } if (set[i] === 'dern' && (k === 'ArrowLeft' || k === 'ArrowRight')) { m.down(q, z.cx + (k === 'ArrowLeft' ? -30 : 30), z.cy, z); return true; } };

  /* ---------- the run ---------- */
  const pips = () => { const w = 10, x0 = Math.round(G.W / 2 - N * w / 2); for (let j = 0; j < N; j++) { const r = log[j], c = !r ? (j === i ? '#fff' : 'rgba(26,28,44,.45)') : PLAN[j] === 'Q' ? '#8fdcff' : r.v >= .8 ? '#6fe39a' : r.v >= .45 ? C.gold : '#ff8f9c', y = PLAN[j] === 'Q' ? 1 : 0; G.rect(x0 + j * w, 8 + y, 9, 9 - y * 2, K); G.rect(x0 + j * w + 1, 9 + y, 7, 7 - y * 2, c); } };
  const bar = v => { const W = G.W, y = G.H - 13; G.box(8, y, W - 16, 9, '#1a1c2c'); G.bar(10, y + 2, W - 20, 5, G.cl(v), v < .3 ? '#ff8f9c' : C.gold); G.bar(10, y + 2, W - 20, 1, G.cl(v), 'rgba(255,255,255,.6)'); };
  const cmd = () => {
    const W = G.W, H = G.H, a = G.cl(t / .22), y = Math.round(H * .4), k = Math.min(4, Math.floor((W - 16) / G.tw(m.cmd, 1))), up = E.back(G.cl((t - .1) / .35)); paws(m.bg); pips(); G.img(full(m.spec), W / 2 - 46, H - up * 112 + Math.sin(t * 7) * 1.6, { s: 2 });
    G.txt(m.cmd, W / 2, y - (1 - E.back(a)) * 60, { al: 'c', b: true, s: k, c: '#fff', o: K, sh: K }); if (t > .16) { const L = G.wrap(m.hint, W - 30, true), h = L.length * 17 + 10; G.box(12, y + 14, W - 24, h, '#1a1c2c'); G.lines(L, W / 2, y + 30, 17, { al: 'c', b: true, c: C.gold }); }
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
    G.txt('ผลการคัดเลือก', W / 2, 52, { al: 'c', b: true, s: G.tw('ผลการคัดเลือก', 1) * 2 <= W - 12 ? 2 : 1, c: C.gold, o: K }); G.txt('แมวประจำบ้าน', W / 2, 72, { al: 'c', c: '#ffd9df' });
    const g = G.g, tri = (pts, c) => { g.fillStyle = c; g.beginPath(); pts.forEach(([a, b], j) => g[j ? 'lineTo' : 'moveTo'](a, b)); g.fill(); };
    G.shift(0, drift, () => { G.rect(x + 4, y + 8, w, h, 'rgba(20,18,31,.35)'); if (tip < y) { tri([[x, y + 2], [x + w, y + 2], [x + w / 2, tip - 1]], K); tri([[x + 2, y + 2], [x + w - 2, y + 2], [x + w / 2, tip + 1]], '#c2904a'); } G.box(x, y, w, h, '#b98a4a'); if (lift) { G.box(x + 12, y + 8 - lift, w - 24, h - 14, '#fffdf4', { lo: '#e5dcc0' }); G.txt('ลับมาก', W / 2 + sh, y + 28 - lift, { al: 'c', b: true, c: C.red }); }
    G.box(x, y + 20, w, h - 20, '#e8b96c', { lo: '#c2904a' }); tri([[x + 2, y + 21], [x + w / 2, y + 62], [x + w - 2, y + 21], [x + w - 2, y + 24], [x + w / 2, y + 66], [x + 2, y + 24]], '#c2904a'); if (tip > y) { tri([[x + 1, y + 1], [x + w - 1, y + 1], [x + w / 2, tip]], '#f3cd8b'); tri([[x + 1, y + 1], [x + w / 2, tip], [x + w - 1, y + 1], [x + w - 4, y + 1], [x + w / 2, Math.max(y + 1, tip - 4)], [x + 4, y + 1]], '#a87838'); } G.box(W / 2 - 13 + sh, y + 40, 26, 24, C.red, { hi: '#ff96a4', lo: C.red2 }); WM.paw(W / 2 - 6 + sh, y + 47, '#ffd3da'); });
    if (phase === 'seal') { const top = y + h + 18, b = WM.talk('bob', 'อ.บ๊อบ', WM.isStray(log) ? 'กรรมการงงมากครับ แต่ก็ตัดสินแล้ว' : 'กรรมการแย่งตัวกันนิดหน่อย แต่ตกลงกันได้แล้วครับ', top, { since }); G.zone('env', x, y, w, h, open); G.btn('open', W / 2 - 60, Math.min(H - 38, top + b + 12), 120, 30, 'เปิดซอง', open, { main: true, pulse: true }); }
  };

  /* ---------- who you are ---------- */
  const result = () => {
    const W = G.W, H = G.H, id = looked || res.id, S = SP[id], tall = H > 344, nm = name(id), L = G.wrap(S.line, W - 26, true), row = (a, d) => ({ a, d, y: G.tw(a) + 6 + G.tw(d[0], 1) > W - 30 }), P = [row('คู่หู', S.duo), row('แพ้ทาง', S.foe)];
    /* the file: [label, colour, wrapped lines]. Drop reasons, last first, until it fits under the name */
    const part = (a, c, q) => { const l = G.wrap(q, W - 34 - G.tw(a)); return { a, c, l, h: l.length * 16 + G.grow(l, 16) }; }, file = !why ? [] : [...(looked ? [] : res.why).map(n => part('•', K, n)), part('ข้อดี', '#23754a', S.good), part('ข้อเสีย', C.red2, S.bad)], tallF = () => 14 + (looked ? 0 : 21) + file.reduce((x, f) => x + f.h + gap, 0), room = H - 126; let gap = 2;
    if (why) { while (tallF() > room && file.filter(f => f.a === '•').length > 1) file.splice(file.filter(f => f.a === '•').length - 1, 1); for (const d of [S.duo, S.foe]) { file.push(part(d === S.duo ? 'คู่หู' : 'แพ้ทาง', C.dim, `${d[0]}: ${d[1]}`)); if (tallF() > room) file.pop(); } gap = 5; while (gap > 2 && tallF() > room) gap--; }
    rays(S.c, S.d); const k = G.snug(nm, true, W - 10), ny = 53, by = H - 60, tag = !why && !looked && id !== 'stray' ? 7 : 0, ph = why ? tallF() : L.length * 17 + 16 + tag + P.reduce((a, r) => a + (r.y ? 35 : 19), 0), py = by - ph - 6, z = !tag && py - ny >= 200 && W >= 176 ? 3 : 2, cy = Math.max(ny - 9 * z, Math.min(py - 61 * z, ny + 2 + Math.max(0, (py - ny - 64 * z) / 2))), a = E.back(G.cl((G.t - since) / .4)), late = 1 - E.out(G.cl((G.t - flip) / .22));
    /* second and third place, on their own little podiums */
    if (tag) res.top.slice(1).forEach((r, j) => { const R = SP[r.id], w = 45, x = j ? W - w - 3 : 3, y = py - (j ? 30 : 36), e = E.back(G.cl((G.t - since - .5 - j * .2) / .3)); if (e <= 0) return; G.g.save(); G.g.beginPath(); G.g.rect(-9, -9, W + 18, py + 9); G.g.clip(); G.img(head(r.id, { eyes: 'side', mouth: 'flat' }), x + w / 2 - 23, y - 41 + (1 - e) * 60); G.box(x, y + (1 - e) * 60, w, 44, R.c, { hi: 'rgba(255,255,255,.4)', lo: R.d }); G.txt(R.short, x + w / 2, y + 12 + (1 - e) * 60, { al: 'c', b: true, c: '#fff', o: K, s: G.tw(R.short, 1) > w - 6 ? G.sm : 1 }); G.txt(r.pct + '%', x + w / 2, y + 25 + (1 - e) * 60, { al: 'c', c: '#fff', o: K, s: G.sm }); G.g.restore(); });
    if (!why) G.img(full(id), W / 2 - 23 * z, cy + Math.max(1 - a, late) * 60 + Math.sin(G.t * 2.6) * 1.5, { s: z }); G.homeBtn(); G.muteBtn(); G.txt(looked ? 'แมวหมายเลข ' + (IDS.indexOf(id) + 1) : 'ฉันเป็น...', W / 2, 18, { al: 'c', b: !looked, c: '#fff', o: K }); G.txt(nm, W / 2, ny, { al: 'c', b: true, s: k, c: '#fff', o: K, sh: K });
    if (!looked && !why && res.fresh) { const e = E.back(G.cl((G.t - since - .7) / .25)), w = 34, x = W - w - 5; if (e > 0) { G.box(x, ny + 7 + (1 - e) * 8, w, 21, C.gold, { hi: '#fff0b3', lo: '#d6931c' }); G.txt('ใหม่!', x + w / 2, ny + 23 + (1 - e) * 8, { al: 'c', b: true, c: K }); } }
    G.shift(0, late * 40, () => { G.box(6, py, W - 12, ph, '#fffdf4', { lo: '#e5dcc0', drop: true }); if (tag) { const w = 78; G.box(W / 2 - w / 2, py - 13, w, 21, C.gold, { hi: '#fff0b3', lo: '#d6931c' }); G.txt(`เข้ากัน ${res.top[0].pct}%`, W / 2, py + 3, { al: 'c', b: true, c: K }); }
    if (!why) { G.lines(L, W / 2, py + 18 + tag, 17, { al: 'c', b: true, c: S.d }); let y = py + L.length * 17 + 10 + tag; for (let x = 14; x < W - 14; x += 4) G.rect(x, y, 2, 1, '#d8cfb4'); y += 15; P.forEach((r, j) => { const n = G.txt(r.a, 15, y, { c: j ? C.red2 : '#23754a' }); if (r.y) y += 16; G.txt(r.d[0], r.y ? 21 : 15 + n + 6, y, { b: true, c: K }); y += 19; }); }
    else { let y = py + 17; if (!looked) { G.txt(WHY(nm, W), 14, y, { b: true, c: S.d }); y += 19; } for (const f of file) { const x = 14 + G.txt(f.a, 14, y, { b: true, c: f.c }) + 5; G.lines(f.l, x, y, 16, { c: f.a === '•' ? K : f.c }); y += f.h + gap; } } });
    if (looked) { G.btn('bk', 8, by, W - 16, 26, 'กลับไปที่สมุดแมว', () => { looked = null; why = false; phase = 'book'; since = G.t; }, { main: true }); G.btn('why', 8, by + 33, W - 16, 21, why ? 'ดูแมว' : 'ดูข้อดีข้อเสีย', turn, { skin: 'white', b: false }); return; }
    G.btn('share', 8, by, W - 16, 26, 'อวดว่าเป็นแมวอะไร', () => WM.share({ draw: card, text: text(), file: 'chapo-' + id }), { main: true }); /* three small buttons, each as wide as its own words need */
    const T = [why ? 'ดูแมว' : 'ดูเหตุผล', 'เล่นใหม่', 'สมุดแมว'], tw = T.map(q => G.tw(q)), pad = (W - 26 - tw[0] - tw[1] - tw[2]) / 3; let x = 8; [['why', turn, 'white'], ['again', begin, 'dark'], ['book', () => { phase = 'book'; since = G.t; }, 'white']].forEach(([id, f, skin], j) => { const w = Math.round(tw[j] + pad); G.btn(id, x, by + 33, w, 21, T[j], f, { skin, b: false }); x += w + 5; });
  };
  const turn = () => { why = !why; flip = G.t; };
  const runners = () => res.id === 'stray' ? '' : 'รองลงมา ' + res.top.slice(1).map(r => `${SP[r.id].short} ${r.pct}%`).join(' ');
  const text = () => { const S = SP[res.id]; return ['แมวเฉพาะทาง 🐱🩺', `ฉันเป็น${name(res.id)}` + (res.id === 'stray' ? '' : ` ${res.top[0].pct}%`), runners(), `“${S.line}”`, `คู่หู: ${S.duo[0]}`, `แพ้ทาง: ${S.foe[0]}`, WM.link('chapo')].filter(Boolean).join('\n'); };
  const card = () => {
    const S = SP[res.id], ids = res.id === 'stray' ? ['surg', 'med', 'ped', 'ob'] : [...res.top.slice(1).map(r => r.id), ...IDS.filter(k => k !== 'stray' && !res.top.some(r => r.id === k))].slice(0, 4), foe = G.wrap(S.foe[0], 74, true, G.sm), nm = name(res.id), k = G.snug(nm, true, 172);
    WM.cardFrame('แมวเฉพาะทาง', S.d, ids.map(k => SP[k].cat)); G.txt('ฉันเป็น...', 90, 82, { al: 'c', b: true, c: '#ffe08a', o: K }); G.g.globalAlpha = .55; G.disc(48, 190, 48, S.c); G.g.globalAlpha = 1; G.txt(nm, 90, 113, { al: 'c', b: true, s: k, c: '#fff', o: K, sh: K }); G.img(full(res.id), 2, 117, { s: 2 });
    let y = 122 + G.bubble(S.line, 97, 122, 77, { b: true, c: S.d, s: G.sm }); y += 13; const L = (a, b) => { G.txt(a, 135, y, { al: 'c', c: '#fff', o: K, s: G.sm }); y += 14; for (const l of b) { G.txt(l, 135, y, { al: 'c', b: true, c: '#ffe08a', o: K, s: b === foe ? G.sm : 1 }); y += 12; } y += 4; }; L('คู่หู', [S.duo[0]]); L('แพ้ทาง', foe);
    if (res.id !== 'stray') { G.box(3, 238, 66, 17, C.gold, { hi: '#fff0b3', lo: '#d6931c' }); const p = res.top[0].pct + '%', w = G.tw('เข้ากัน', 1, G.sm) + 3 + G.tw(p, 1), x = 36 - w / 2; G.txt('เข้ากัน', x, 250, { b: true, c: K, s: G.sm }); G.txt(p, x + w, 250, { al: 'r', b: true, c: K }); res.top.slice(1).forEach((r, j) => { const x = 71 + j * 54, R = SP[r.id]; G.box(x, 238, 53, 17, R.c, { hi: 'rgba(255,255,255,.35)' }); const both = `${R.short} ${r.pct}%`; G.txt(G.tw(both, 0, G.sm) > 51 ? R.short : both, x + 26.5, 250, { al: 'c', c: '#fff', o: K, s: G.sm }); }); }
  };

  /* ---------- the collection ---------- */
  const book = () => {
    const W = G.W, H = G.H, have = cats(), n = found(), cw = Math.floor((W - 6) / 5), x0 = Math.round((W - cw * 5) / 2), top = 44, rh = Math.min(64, Math.floor((H - top - 34) / 5)); paws('#29366f', .05); G.homeBtn(); G.muteBtn(); G.txt('สมุดแมว', W / 2, 18, { al: 'c', b: true, c: C.gold, o: K }); G.txt(n >= ALL ? 'ครบทุกตัวแล้ว ไปอ่านหนังสือได้' : `เจอแล้ว ${n} จาก ${ALL} ตัว`, W / 2, 36, { al: 'c', c: '#c9d6ff' });
    IDS.forEach((id, j) => { const x = x0 + (j % 5) * cw, y = top + Math.floor(j / 5) * rh, S = SP[id], ok = have[id], g = G.g; G.box(x + 1, y, cw - 2, rh - 3, ok ? S.c : '#6176c4', { lo: ok ? S.d : '#3f4f94' }); g.save(); g.beginPath(); g.rect(x + 2, y + 1, cw - 4, rh - 6); g.clip(); G.img(ok ? head(id) : dark(id), x + cw / 2 - 23, y + Math.min(3, rh - 56), {}); g.restore(); const nm = ok ? S.short : '?'; G.txt(nm, x + cw / 2, y + rh - 7, { al: 'c', b: true, c: '#fff', o: K, s: G.tw(nm, 1) > cw - 3 || G.tw(nm, 1) > 30 ? G.sm : 1 }); G.zone('c' + id, x, y, cw - 1, rh - 2, () => { if (ok) { looked = id; phase = 'result'; why = false; since = G.t; WM.A.sfx.meow(1.1, .7); } else { WM.A.sfx.tock(); G.pop(id === 'stray' ? 'ตัวนี้ต้องไม่ทำอะไรเลย' : 'ยังไม่เจอตัวนี้', G.cl(x + cw / 2, 50, W - 50), y + 24, { l: .9 }); } }); });
    G.btn('go', 8, H - 28, W - 16, 24, res ? 'กลับไปดูผล' : 'เริ่มเลย', () => { if (res) { phase = 'result'; since = G.t; } else begin(); }, { main: true });
  };
  let talkH = 74; const show = WM.rng(WM.day()).mix(IDS.filter(k => k !== 'stray'));
  const intro = () => {
    const W = G.W, H = G.H, n = found(); paws('#7a63c4'); G.homeBtn(); G.muteBtn(); const k = G.tw('แมวเฉพาะทาง', 1) * 2 <= W - 6 ? 2 : 1; G.txt('แมวเฉพาะทาง', W / 2, 54, { al: 'c', b: true, s: k, c: '#fff', o: K, sh: K }); G.txt(`${N} ด่าน จบในนาทีเดียว`, W / 2, 74, { al: 'c', b: true, c: C.gold, o: K });
    const free = H - 84 - talkH - 74, z = free > 142 ? 2 : 1, y = 84 + Math.max(0, (free - 66 * z) / 2), step = 50 * z, off = (G.t * 22 * z) % (show.length * step); G.rect(-9, y + 58 * z, W + 18, 8 * z, '#5b46a3'); show.concat(show).forEach((id, j) => { const x = j * step - off; if (x > -step && x < W) G.img(full(id), x, y - 4 * z - Math.abs(Math.sin(G.t * 7 + j)) * 2.2 * z, { s: z }); });
    talkH = WM.talk('bob', 'อ.บ๊อบ', 'เปิดรับสมัครแมวประจำบ้านแล้วครับ มาดูกันว่าคุณเหมาะกับแผนกไหน', H - 68 - talkH, { since }); G.btn('go', 8, H - 60, W - 16, 28, 'เข้าห้องสัมภาษณ์', begin, { main: true, pulse: true }); G.btn('book', W / 2 - 50, H - 26, 100, 20, `สมุดแมว ${n}/${ALL}`, () => { phase = 'book'; since = G.t; }, { skin: 'dark', b: false });
  };
  s.draw = () => { ({ intro, cmd, play, ask: quiz, mark: () => { if (isM()) { play(); stamp(); } else quiz(); }, seal: envelope, open: envelope, result, book })[phase](); };
  WM.A.music('hub'); s.timed = () => ['cmd', 'play', 'ask'].includes(phase); s.dbg = { get phase() { return phase; }, get id() { return set[i]; }, get i() { return i; }, get kind() { return PLAN[i]; }, get q() { return q; }, get log() { return log; }, get lead() { return lead; }, get set() { return set; }, get res() { return res; }, area, begin, open, answer, quiz(j) { set = ['ya', j]; i = 1; if (!log.length) score(WM.playLog('ya', .8), ''); cue(); },
    jump(ids) { set = ids; i = 0; log = []; notes = []; lead = []; WM.A.music('micro'); cue(); }, show(id, fresh = true, top) { res = { id, fresh, top: top || [{ id, pct: 92 }, { id: IDS[(IDS.indexOf(id) + 5) % 24], pct: 84 }, { id: IDS[(IDS.indexOf(id) + 11) % 24], pct: 79 }], why: ['ตอกตะปูไป 31 ทีใน 4 วินาที', 'พัดลมพัง ตบทีเดียวติดเลย', 'ได้ยินเสียงเลื่อยแล้วสบายใจ'] }; phase = 'result'; since = G.t - 9; why = false; looked = null; }, share: () => ({ draw: card, text: text() }) };
  return s;
};
})();
