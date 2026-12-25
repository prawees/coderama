/* มินิเกมรัว ๆ: the hospital lift. Every floor is one of the mini games from แมวเฉพาะทาง, each a little faster than the last.
   Three slips and the lift is out of order. The floor you reach is the score. */
(() => {
const WM = window.WM, G = WM.G, C = G.C, K = C.K, E = G.ease, S = WM.save, M = WM.MICRO, IDS = Object.keys(M);
const EASY = ['tok', 'ya', 'plob', 'ta', 'rab', 'dern', 'top', 'suam', 'waen', 'sen', 'jim', 'pat'];   // understood at once: one of these opens the run
const RANK = [[0, 'ติดอยู่ล็อบบี้', 'ลิฟต์ยังไม่ทันปิดเลยค่ะ'], [4, 'ชั้นห้องยา', 'มาแค่รับยา แล้วกลับ'], [8, 'ชั้นวอร์ด', 'นิ้วเริ่มติดเครื่องแล้วค่ะ'], [13, 'ชั้นห้องผ่าตัด', 'มือไวขนาดนี้ ศัลย์จองตัวแล้ว'], [19, 'ชั้นผู้บริหาร', 'ไม่เคยมีใครขึ้นมาถึงค่ะ'], [26, 'ดาดฟ้า', 'ลิฟต์ไม่มีชั้นนี้ด้วยซ้ำ']];
const rank = n => RANK.filter(r => n >= r[0]).pop(), mix = L => { const a = L.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const SHUT = .16, UPS = 6;

/** the lift doors, k = how far shut, 0 to 1 */
const doors = k => { if (k <= 0) return; const W = G.W, H = G.H, w = Math.ceil((W / 2 + 9) * k); for (const d of [0, 1]) { const x0 = d ? W + 9 - w : -9; G.rect(x0, 25, w, H - 25, '#aeb9cc'); for (let i = 8; i < w; i += 18) { const x = d ? x0 + i : x0 + w - i; G.rect(x, 25, 1, H, '#8d9ab3'); G.rect(x + 1, 25, 1, H, '#d5dcea'); } G.rect(d ? x0 : x0 + w - 1, 25, 1, H, K); G.rect(d ? x0 + 1 : x0 + w - 3, 25, 2, H, '#e9eefb'); } };
/** the sign above them */
const sign = (n, lives, up) => { const W = G.W; G.rect(-8, 0, W + 16, 24, '#1b2347'); G.rect(-8, 24, W + 16, 2, K); G.homeBtn(); G.muteBtn(); for (let j = 0; j < 3; j++) { G.g.globalAlpha = j < lives ? 1 : .28; WM.paw(29 + j * 13, 7, j < lives ? '#ff7d8e' : '#fff'); G.g.globalAlpha = 1; } G.box(W / 2 - 5, 3, 49, 18, '#12142a', { e: '#5d70b8' }); G.txt('ชั้น ' + n, W / 2 + 19 + (up ? 0 : 1), 16, { al: 'c', b: true, c: up ? '#8df0b4' : '#ff8f6b' }); };

WM.scenes.mini = arg => {
  const s = { title: 'มินิเกมรัว ๆ | เวรแมว' }, rival = arg && arg.duel ? WM.rival(arg.duel) : null; let phase = 'intro', since = G.t, t = 0, bag = [], id = '', m = null, q = null, n = 0, lives = 3, used = 0, tape = [], grade = 0, res = null, note = '', stay = 1, fresh = false, gold = 0, prize = '';
  const area = () => { const top = 28, bot = G.H - 18; return { W: G.W, H: G.H, top, bot, cx: Math.round(G.W / 2), cy: Math.round((top + bot) / 2) }; }, pace = () => Math.max(.5, 1 - .026 * n);
  const begin = () => { phase = 'cmd'; n = used = 0; lives = 3; tape = []; res = null; bag = []; id = ''; grade = -1; gold = 0; WM.A.music('micro'); next(); };
  const next = () => {
    if (!bag.length) { const was = id; bag = mix(IDS); if (!was) { const f = bag.findIndex(k => EASY.includes(k)); bag.unshift(...bag.splice(f, 1)); } else if (bag[0] === was) bag.push(bag.shift()); }
    /* once in a run, somewhere above the third floor, ปลาทูทอง may get in: catch it for a life, or a floor if you still have all three. Miss it and nothing is lost */
    if (!gold && n > 3 && Math.random() < .08) bag.unshift('thong'); id = bag.shift(); m = M[id] || WM.SECRET[id]; prize = ''; if (m.bonus) { gold = 1; fresh = true; phase = 'cmd'; t = 0; WM.A.sfx.fanfare(); WM.say(m.cmd + ' ' + m.hint); return; } const seen = S.get('seenM', {}); fresh = !seen[id]; S.set('seenM', Object.assign({}, seen, { [id]: (seen[id] || 0) + 1 }));
    phase = 'cmd'; t = 0; WM.A.rate = Math.min(1.7, 1 + n * .022); WM.A.sfx.whoosh(); WM.say(m.cmd + ' ' + m.hint);
  };
  const start = () => { q = { t: 0, left: m.dur * pace() }; q.dur = q.left; m.init(q, area()); phase = 'play'; t = 0; };
  const finish = () => {
    G.unpop(); const v = G.cl(m.score(q)); note = m.note(q); grade = v >= .8 ? 2 : v >= .45 ? 1 : 0;
    if (m.bonus) { if (grade) { S.set('gold', S.get('gold', 0) + 1); if (lives < 3) { lives++; prize = 'ได้ชีวิตคืน!'; } else { n++; prize = 'ขึ้นฟรีหนึ่งชั้น!'; tape.push([used * 10, 1]); } WM.A.sfx.fanfare(); G.burst(G.W / 2, G.H / 2, ['#fff', C.gold, '#fff3b8'], 26, 170); } else WM.A.sfx.boing(); phase = 'mark'; t = 0; stay = grade ? 1.5 : 1.1; return; }
    if (grade) { n++; WM.A.sfx.ok(Math.min(9, n)); if (grade === 2) G.burst(G.W / 2, G.H / 2, ['#fff', C.gold, '#8df0b4'], 18, 150); } else { lives--; WM.A.sfx.sad(); G.kick(5); G.buzz(60); } tape.push([used * 10, grade ? 1 : 0]);
    phase = 'mark'; t = 0; stay = grade ? .8 : 1.25; if (rival && rival.pass(n)) { G.pop('แซงแล้ว!', G.W / 2, 60, { c: C.gold, l: 1.1 }); WM.A.sfx.fanfare(); }
  };
  const over = () => {
    phase = 'end'; since = G.t; WM.A.rate = 1; WM.A.music('hub'); const best = S.get('miniBest', 0), T = Math.round(used * 10); res = { n, secs: Math.round(used), best: Math.max(best, n), isBest: n > best && n > 0, race: rival ? WM.raced(rival, n, T) : null }; S.set('miniBest', res.best); WM.net.run('mini', { n, t: T, tape: WM.tape.pack(tape) }); WM.played('mini'); (n >= 8 ? WM.A.sfx.fanfare : WM.A.sfx.sad)(); WM.say(`ขึ้นถึงชั้น ${n}`); if (gold && S.get('gold') && !S.get('goldHat')) { S.set('goldHat', 1); WM.toast('ได้หมวกปลาทูทอง ใส่ได้ที่บัตรแมว', { icon: 'fish' }); }
  };
  s.update = dt => {
    t += dt; if (phase === 'cmd' || phase === 'play' || phase === 'mark') used += dt;
    if (phase === 'cmd' && t > (fresh ? Math.max(1.3, .2 + WM.readTime(m.hint)) : Math.max(.72, 1.05 * pace()))) start();
    else if (phase === 'play') { q.t += dt; q.left -= dt; if (m.tick) m.tick(q, dt, area()); if (q.left < 1.4 && Math.floor(q.left * 4) !== Math.floor((q.left + dt) * 4)) WM.A.sfx.tick(); if (q.done || q.left <= 0) finish(); }
    else if (phase === 'mark') { if (t > SHUT && t - dt <= SHUT) WM.A.sfx.stamp(); if (t > stay) lives > 0 ? next() : over(); }
  };
  s.down = (x, y) => { if (phase === 'play' && m.down) m.down(q, x, y, area()); else if (phase === 'end') since = Math.min(since, G.t - 9); }; s.extra = (x, y) => { if (phase === 'play' && m.multi) m.down(q, x, y, area()); }; s.move = (x, y) => { if (phase === 'play' && m.move) m.move(q, x, y, area()); }; s.up = (x, y) => { if (phase === 'play' && m.up) m.up(q, x, y, area()); };
  s.key = k => { const z = area(); if (phase !== 'play') return; if ((k === ' ' || k === 'Enter') && m.keys) { m.down(q, z.cx, z.cy, z); return true; } if (id === 'dern' && (k === 'ArrowLeft' || k === 'ArrowRight')) { m.down(q, z.cx + (k === 'ArrowLeft' ? -30 : 30), z.cy, z); return true; } };

  /* ---------- the ride ---------- */
  const paws = (c, a = .08) => { G.rect(-9, -9, G.W + 18, G.H + 18, c); const d = (G.t * 9) % 24; for (let y = -24; y < G.H + 24; y += 24) for (let x = -24; x < G.W + 24; x += 24) WM.paw(x + (y / 24 & 1 ? 12 : 0) + d, y + d, `rgba(255,255,255,${a})`); };
  const chip = () => { if (rival) rival.chip(G.W / 2, 28, used, n, 'c'); };
  const cmd = () => {
    const W = G.W, H = G.H, a = G.cl((t - .06) / .18), k = Math.min(4, Math.floor((W - 16) / G.tw(m.cmd, 1))), low = WM.hang(m.cmd, k), y = Math.round(H * .4 - low / 2), up = E.back(G.cl((t - .08) / .3)); paws(m.bg, .1); G.img(WM.cat(WM.SPECS[m.spec].cat), W / 2 - 46, H - up * 112 + Math.sin(t * 7) * 1.6, { s: 2 }); G.txt(m.cmd, W / 2, y - (1 - E.back(a)) * 40, { al: 'c', b: true, s: k, c: '#fff', o: K, sh: K });
    const L = G.wrap(m.hint, W - 30, true), h = L.length * 17 + 10; G.box(12, y + 14 + low, W - 24, h, '#1a1c2c'); G.lines(L, W / 2, y + 30 + low, 17, { al: 'c', b: true, c: C.gold }); if (grade >= 0) doors(1 - E.out(G.cl(t / SHUT)));
  };
  const time = v => { const W = G.W, y = G.H - 13; G.box(8, y, W - 16, 9, '#1a1c2c'); G.bar(10, y + 2, W - 20, 5, G.cl(v), v < .3 ? '#ff8f9c' : C.gold); G.bar(10, y + 2, W - 20, 1, G.cl(v), 'rgba(255,255,255,.6)'); };
  const play = () => { paws(m.bg, .07); m.draw(q, area()); time(q.left / q.dur); };
  const mark = () => {
    const W = G.W, H = G.H, k = E.out(G.cl(t / SHUT)); play(); doors(k); if (k < 1) return; const a = E.back(G.cl((t - SHUT) / .16)), w = m.bonus ? grade ? 'จับได้!' : 'หนีไปแล้ว' : ['พัง!', 'พอได้', 'เป๊ะ!'][grade], c = m.bonus ? C.gold : ['#ff6b7f', C.gold, '#6fe39a'][grade], cy = Math.round(H * .42), quick = grade && n % UPS === 0; G.txt(w, W / 2, cy, { al: 'c', b: true, s: Math.max(1, Math.round(Math.min(4, Math.floor((W - 12) / G.tw(w, 1))) * a)), c, o: K, sh: K }); const L = G.wrap(note, W - 40), h = L.length * 17 + 10; G.box(12, cy + 14, W - 24, h, '#fffdf4', { lo: '#e5dcc0', drop: true }); G.lines(L, W / 2, cy + 30, 17, { al: 'c', c: K });
    const say = m.bonus ? prize : !grade ? (lives > 1 ? `เหลือ ${lives} ชีวิต` : lives ? 'ชีวิตสุดท้ายแล้ว' : 'ลิฟต์เสีย!') : quick ? 'เร็วขึ้นอีก!' : ''; if (say) { const z = G.snug(say, 1, W - 20, 5 / 3), y = cy + 14 + h + 34; G.txt(say, W / 2, y, { al: 'c', b: true, s: z, c: grade ? C.gold : '#fff', o: K, sh: K }); }
  };

  /* ---------- before and after ---------- */
  const show = mix(IDS); const wall = (y, n, a) => {   // the games themselves, on the lift's buttons
    const W = G.W, cols = 3, w = Math.floor((W - 16 - (cols - 1) * 5) / cols); for (let i = 0; i < n; i++) { const step = Math.floor(G.t * 1.6 + i * .37), k = M[show[(step * 5 + i * 7) % show.length]], x = 8 + (i % cols) * (w + 5), yy = y + (i / cols | 0) * (a + 5), u = (G.t * 1.6 + i * .37) % 1; G.box(x, yy, w, a, k.bg, { drop: true, hi: 'rgba(255,255,255,.4)' }); WM.inside(x + 1, yy + 1, w - 2, a - 2, () => { const q = WM.SPECS[k.spec].cat; G.img(WM.cat(Object.assign({}, q, { pose: 'head' })), x + w / 2 - 23, yy + a - 43 + (1 - E.out(G.cl(u / .15))) * 30); }); G.txt(k.cmd, x + w / 2, yy + 14, { al: 'c', b: true, c: '#fff', o: K, s: G.tw(k.cmd, 1) > w - 4 ? G.sm : 1 }); }
  };
  const intro = () => {
    const W = G.W, H = G.H, sp = G.cl((H - 300) / 110); paws('#d9762b'); G.homeBtn(); G.muteBtn(); if (!rival) WM.sign('mini'); const z = G.snug('มินิเกมรัว ๆ', 1, W - 10, 8 / 3), y0 = 30 + z * 13 + sp * 5; G.txt('มินิเกมรัว ๆ', W / 2, y0, { al: 'c', b: true, s: z, c: '#fff', o: K, sh: K }); const best = S.get('miniBest', 0), y1 = Math.round(y0 + 12 + sp * 6), said = rival ? `${rival.name}ขึ้นไปถึงชั้น ${rival.n}\nไปให้สูงกว่านั้นค่ะ` : `${best ? '' : IDS.length + ' เกม '}ยิ่งสูงยิ่งเร็ว\nพลาด 3 ที ลิฟต์เสีย`, a = Math.min(Math.round(44 + sp * 13), (H - 57 - (best ? 14 : 0) - WM.talkH(said) - y1) >> 1); wall(y1, 6, a); const y2 = y1 + a * 2 + 5 + 10 + Math.round(sp * 6);
    WM.talk('ann', 'พี่แอน', said, y2, { since });
    G.btn('go', 8, H - 36 - (best ? 14 : 0), W - 16, 29, 'ขึ้นลิฟต์', begin, { main: true, pulse: true }); if (best) G.txt(`เคยขึ้นถึงชั้น ${best}`, W / 2, H - 8, { al: 'c', b: true, c: '#fff', o: K, s: G.sm });
  };
  const text = () => ['มินิเกมรัว ๆ 🐱🛗', `ขึ้นถึงชั้น ${res.n}: ${rank(res.n)[1]}`, WM.link('mini')].join('\n');
  const card = () => { const r = rank(res.n), L = show.slice(0, 3); WM.cardFrame('มินิเกมรัว ๆ', '#c4621c', show.slice(3, 7).map(k => WM.SPECS[M[k].spec].cat)); G.txt('ขึ้นลิฟต์ถึง', 90, 84, { al: 'c', b: true, c: '#fff', o: K }); G.txt(`ชั้น ${res.n}`, 90, 122, { al: 'c', b: true, s: 3, c: '#fff', o: K, sh: K }); G.txt(r[1], 90, 146, { al: 'c', b: true, c: C.gold, o: K, s: G.snug(r[1], 1, 168, 5 / 3) }); L.forEach((k, i) => { const x = 9 + i * 55; G.box(x, 160, 52, 84, M[k].bg, { drop: true, hi: 'rgba(255,255,255,.4)' }); WM.inside(x + 1, 161, 50, 82, () => G.img(WM.cat(WM.SPECS[M[k].spec].cat), x + 3, 180)); G.txt(M[k].cmd, x + 26, 176, { al: 'c', b: true, c: '#fff', o: K, s: G.tw(M[k].cmd, 1) > 48 ? G.sm : 1 }); }); };
  const end = () => {
    const W = G.W, H = G.H, at = WM.steps(since), rise = WM.rise, r = rank(res.n), fy = H - WM.FOOT, g = G.cl((fy - 210) / 8, 0, 10); paws('#a84f14', .06); G.homeBtn(); G.muteBtn(); let y = 26 + g; G.txt('ขึ้นถึง', W / 2, 18, { al: 'c', b: true, c: '#ffe08a', o: K }); G.txt(`ชั้น ${res.n}`, W / 2, y + 52 - (1 - E.back(at(0, .35))) * 12, { al: 'c', b: true, s: 3, c: '#fff', o: K, sh: K }); y += 62 + g; const y1 = y;
    rise(at(.4), () => G.txt(r[1], W / 2, y1 + 14, { al: 'c', b: true, c: C.gold, o: K, s: G.snug(r[1], 1, W - 12, 5 / 3) }), 10); const sub = res.isBest ? 'สถิติใหม่!' : `เคยขึ้นถึงชั้น ${res.best}`; rise(at(.6), () => G.txt(sub, W / 2, y1 + 32 + g * .5, { al: 'c', b: true, c: '#fff' }), 10); y += 42 + g; const y2 = y; res.race ? WM.raceSlip(res.race, y2, at(.9)) : WM.slip('mini', y2, at(.9)); y += 28 + g; if (fy - y > 56) { const y3 = y; rise(at(1.2), () => WM.talk('ann', 'พี่แอน', r[2], y3 + (fy - y3 - WM.talkH(r[2])) * .4, { since: since + 1.4 })); }
    WM.foot('mini', at, 1.4, { share: () => WM.share({ draw: card, text: text(), file: 'mini' }), dare: `มินิเกมรัว ๆ ขึ้นถึงชั้น ${res.n}`, a: ['กระดานอันดับ', () => WM.peek('board', 'mini'), 'white'], b: ['เล่นใหม่', begin, 'red'] });
  };
  s.draw = () => { ({ intro, cmd, play, mark, end })[phase](); if (phase !== 'intro' && phase !== 'end') { sign(n, lives, phase !== 'mark' || grade || m.bonus); chip(); } };
  s.exit = () => { WM.A.rate = 1; }; s.timed = () => ['cmd', 'play', 'mark'].includes(phase); s.again = () => begin; WM.A.music('hub');
  s.dbg = { get phase() { return phase; }, get id() { return id; }, get q() { return q; }, get n() { return n; }, set n(v) { n = v; }, get lives() { return lives; }, get res() { return res; }, get tape() { return tape; }, get used() { return used; }, area, begin, force(v) { m = Object.assign({}, m, { score: () => v }); finish(); }, set(k) { bag.unshift(k); }, show(k, race) { res = { n: k, secs: 60, best: Math.max(k, 9), isBest: false, race: race || null }; phase = 'end'; since = G.t - 9; }, share: () => ({ draw: card, text: text() }) }; return s;
};
})();
