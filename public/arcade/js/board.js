/* The boards on the wall of the staff room: who did best tonight and this week in every game, whose handwriting nobody can read, which specialty
   everybody turns out to be, and which faculty sits on the biggest pile of ปลาทู. A touch on a row shows that cat's card. */
(() => {
const WM = window.WM, G = WM.G, C = G.C, K = C.K, E = G.ease, N = WM.net, S = WM.save;
const MEDAL = ['#ffd24a', '#dbe6f8', '#f0a86a'];

/* ---------- pieces ---------- */
/** a player's head in a box of this size */
const face = (look, x, y, w, h, o) => WM.inside(x, y, w, h, () => G.img(WM.headOf(look, o), Math.round(x + w / 2 - 23), Math.round(y + h - 45)));
WM.faceIn = face;
/** two small straps in the colours of a faculty */
const strap = (o, x, y, h) => { G.rect(x, y, 3, h, o.c); G.rect(x + 3, y, 2, h, o.c2); };
const from = p => { const y = WM.yearOf(p.org, p.yr); return p.org ? WM.org(p.org).th + (y ? ' ' + y : '') : ''; };
WM.fromOf = from;
/** place number: a medal for the first three */
const place = (n, x, y) => { if (n <= 3) { G.disc(x, y - 4, 8, K); G.disc(x, y - 4, 7, MEDAL[n - 1]); G.txt(n, x + .5, y, { al: 'c', b: true, c: K }); } else G.txt(n, x, y, { al: 'c', b: true, c: '#5d6785', s: n > 99 ? G.sm : 1 }); };
/** the small switch: [[key, label], ...] in a row, returns its width */
const toggles = (id, x, y, list, on, set) => { let X = x; for (const [k, th] of list) { const w = Math.ceil(G.tw(th, 1, G.sm)) + 9, a = k === on; G.box(X, y, w, 16, a ? C.gold : '#26315f', { hi: a ? '#fff0b3' : '#5d70b8' }); G.txt(th, X + w / 2, y + 11, { al: 'c', b: true, c: a ? K : '#dfe6ff', s: G.sm }); G.zone(id + k, X - 1, y - 3, w + 1, 22, () => set(k)); X += w + 1; } return X - x - 1; };
const wide = list => list.reduce((a, [, th]) => a + Math.ceil(G.tw(th, 1, G.sm)) + 10, -1);
/** what the filter for "people like me" is called */
const kin = m => { const k = m && WM.org(m.org).kind; return k === 'hs' ? 'มัธยม' : k === 'folk' ? 'พวกเรา' : 'คณะเรา'; };
const dots = () => '.'.repeat(1 + Math.floor(G.t * 3) % 3);

WM.scenes.board = arg => {
  const s = { title: 'กระดานอันดับ | เวรแมว' }, born = G.t; let g = WM.BOARDS.some(b => b.g === arg) ? arg : 'yon', span = 'n', who = 'all', gang = 0, since = G.t, roll = WM.scroller(), cells = [], top = 0, room = 0, len = 0, card = null, fly = 1;
  const now = N.ans[g] && Date.now() - N.ans[g].at < 9e5 ? N.ans[g].at : 0; if (now) fly = 0;   // straight from a result: the row at the bottom climbs to its place
  const me = () => N.me(), swap = k => { if (g === k) return; g = k; span = k === 'chapo' ? 'a' : 'n'; who = who === 'gang' && k === 'orgs' ? 'all' : who; roll = WM.scroller(); since = G.t; fly = 1; }; if (g === 'chapo') span = 'a';
  const gangs = () => N.hi && N.hi.gangs || [];

  /* what to show: { list, no, busy }. list = null while it is not known */
  const data = () => {
    const m = me(), o = who === 'us' && m && m.org ? '&o=' + m.org : ''; if (g === 'orgs') return N.look('b=orgs', 25);
    if (g === 'chapo' && span === 'c') return N.look('b=cats' + o, 60); if (g === 'khian' && span === 'h') return N.look('b=ink', 25);
    if (who === 'gang') { const q = gangs()[gang % Math.max(1, gangs().length)]; if (!q) return { v: { list: [] }, none: true }; const e = N.look('@' + q.code, 15, now), p = span === 'w' ? 'w' : 'n'; if (!e.v) return e; return { v: { list: e.v.list.filter(r => r[p][g]).map(r => Object.assign({}, r, { sc: r[p][g][0], a: r[p][g][1], b: r[p][g][2], t: r[p][g][3] })).sort((a, b) => b.sc - a.sc) }, busy: e.busy, no: e.no }; }
    return N.look(`b=${g}&s=${span === 'w' ? 'w' : 'n'}${o}`, 15, now);
  };

  /* ---------- rows ---------- */
  const mine = r => me() && me().id && r.id === me().id;
  const score = (r, x, y, big) => { const t = WM.tally(g, r); G.txt(t, x, y, { al: 'r', b: true, c: '#214f86', s: big || 1 }); };
  const line = (r, n, x, y, w, h) => {
    const on = mine(r), hot = on && now && G.t - since < 4 && Math.floor(G.t * 5) % 2; G.box(x, y, w, h, on ? (hot ? '#ffe27a' : '#fff3c9') : '#fffdf4', { lo: on ? '#f0c24b' : '#e5dcc0' }); place(n, x + 11, y + h / 2 + 4); const o = WM.org(r.org); G.box(x + 21, y + 2, 26, h - 4, WM.BGS[+WM.unlook(r.look).bg] || WM.BGS[0], { e: 0 }); face(r.look, x + 22, y + 3, 24, h - 6);
    const t = WM.tally(g, r), sw = Math.max(G.tw(t, 1), r.t && g !== 'chapo' ? G.tw(WM.secs(r.t), 1, G.sm) : 0) + 8, tx = x + 51, tw = w - 51 - sw, [nm, k] = WM.fitName(r, tw); G.txt(nm, tx, y + 14, { b: true, c: K, s: k }); if (r.org) { strap(o, tx, y + 18, 7); const f = from(r); G.txt(G.tw(f, 1, G.sm) <= tw - 7 ? f : o.short, tx + 7, y + 25, { b: true, c: '#5d6785', s: G.sm }); }
    if (r.t && g !== 'chapo') { G.txt(t, x + w - 5, y + 14, { al: 'r', b: true, c: '#214f86' }); G.txt(WM.secs(r.t), x + w - 5, y + 25, { al: 'r', b: true, c: '#5d6785', s: G.sm }); } else G.txt(t, x + w - 5, y + h / 2 + 5, { al: 'r', b: true, c: '#214f86' });
  };
  /* the first three on their blocks */
  const PH = 86, stage = (L, y) => {
    const W = G.W, w = Math.min(66, (W - 12) / 3), x0 = W / 2; [[1, -1, 19], [0, 0, 28], [2, 1, 14]].forEach(([i, k, up]) => {
      const r = L[i], cx = Math.round(x0 + k * w), by = y + PH - 4, q = E.out(G.cl((G.t - since - .1 - (2 - i) * .12) / .3)), h = Math.round((up + 14) * q); G.rect(cx - w / 2 + 2, by - h, w - 4, h + 2, K); G.rect(cx - w / 2 + 3, by - h + 1, w - 6, h, MEDAL[i]); G.rect(cx - w / 2 + 3, by - h + 1, w - 6, 2, 'rgba(255,255,255,.6)'); if (q < .8) return; if (!r) { G.txt('ว่าง', cx, by - h + 14, { al: 'c', b: true, c: K, s: G.sm }); return; }
      const hop = i ? 0 : Math.abs(Math.sin(G.t * 4)) * 3; G.img(WM.headOf(r.look, i ? null : { eyes: 'happy' }), cx - 23, by - h - 43 - Math.round(hop)); if (!i) G.img(crown(), cx - 7, by - h - 43 - (WM.unlook(r.look).hat ? 6 : -4) - Math.round(hop)); if (r.org) strap(WM.org(r.org), cx - w / 2 + 5, by - h + 4, h - 5);
      const t = WM.tally(g, r), mid = cx + (r.org ? 3 : 0); G.txt(t, mid, by - h + 16, { al: 'c', b: true, c: K, s: G.tw(t, 1) > w - 18 ? G.sm : 1 }); if (r.t && g !== 'chapo') G.txt(WM.secs(r.t), mid, by - h + 26, { al: 'c', b: true, c: '#3b3350', s: G.sm });
      cells.push({ x: cx - w / 2, y: by - h - 42, w, h: h + 42, r }); });
  };
  let cr = null; const crown = () => cr || (cr = new WM.Px(15, 9).art(['K.....K.....K', 'KKK..KGK..KKK', 'KGGKKGGGKKGGK', 'KGGGGGGGGGGgK', 'KGGRGGWGGRGgK', 'KGGGGGGGGGGgK', 'KKKKKKKKKKKKK'], 1, 1, { K, G: '#ffd24a', g: '#d6931c', R: '#ff6b7f', W: '#fff' }).canvas());
  const under = (L, y) => { const W = G.W, w = W / 3 - 4; L.slice(0, 3).forEach((r, i) => { const cx = W / 2 + [0, -1, 1][i] * Math.min(66, (W - 12) / 3), [nm, k] = WM.fitName({ name: WM.shortOf(r) }, w); G.txt(nm, cx, y + 13, { al: 'c', b: true, c: '#fff', s: k }); const o = r.org ? WM.org(r.org) : { short: '' }; G.txt(G.tw(o.short, 1, G.sm) > W / 3 - 2 ? o.tiny : o.short, cx, y + 24, { al: 'c', b: true, c: '#e4ecfb', s: G.sm }); }); };

  /* handwriting, on a slip of paper. The ink itself is drawn on the sharp layer above */
  let inks = []; const paper = (r, x, y, w, h) => { G.box(x, y, w, h, '#fff', { lo: '#dfe0d2' }); G.rect(x + 1, y + 1, w - 2, 2, '#d5e6fa'); inks.push({ r, x: x + 3, y: y + 4, w: w - 6, h: h - 7 }); };
  const hand = (r, n, x, y, w, h) => { const on = mine(r), pw = Math.min(84, w * .44), tw = w - pw - 55, [nm, k] = WM.fitName(r, tw); G.box(x, y, w, h, on ? '#fff3c9' : '#fffdf4', { lo: on ? '#f0c24b' : '#e5dcc0' }); place(n, x + 11, y + h / 2 + 4); face(r.look, x + 21, y + 2, 26, h - 4); G.txt(nm, x + 49, y + 14, { b: true, c: K, s: k }); const res = `${r.a}/5 · ${WM.secs(r.t)}`; G.txt(G.tw(res, 1, G.sm) <= tw + 4 ? res : `${r.a}/5`, x + 49, y + 26, { b: true, c: '#214f86', s: G.sm }); if (r.ink) paper(r, x + w - pw - 3, y + 3, pw, h - 6); };
  const bad = (r, n, x, y, w, h) => { const seen = (S.get('read') || []).includes(r.h); G.box(x, y, w, h, '#fffdf4', { lo: '#e5dcc0', drop: true }); paper(r, x + 4, y + 4, w - 8, h - 24); /* the longest pair that leaves a gap between the two */
    const n4 = `${r.got} จาก ${r.seen} คน`, a = seen ? [WM.laimueCode.word(r.word)] : ['อ่านออกไหม แตะเลย', 'อ่านออกไหม'], [t, z] = a.map(t => [t, 'อ่านออก ' + n4]).find(q => G.tw(q[0], 1, G.sm) + G.tw(q[1], 1, G.sm) <= w - 20) || [a[a.length - 1], n4];
    G.txt(t, x + 6, y + h - 7, { b: true, c: seen ? '#23754a' : C.red2, s: G.sm }); G.txt(z, x + w - 6, y + h - 7, { al: 'r', b: true, c: '#5d6785', s: G.sm }); };
  const pile = (r, n, x, y, w, h, most) => { const o = WM.org(r.org), on = me() && me().org === r.org; G.box(x, y, w, h, on ? '#fff3c9' : '#fffdf4', { lo: on ? '#f0c24b' : '#e5dcc0' }); place(n, x + 11, y + h / 2 + 4); const bw = Math.max(4, (w - 26) * r.fish / most); G.rect(x + 22, y + h - 9, bw, 6, K); G.rect(x + 23, y + h - 8, bw - 2, 4, o.c); G.rect(x + 23, y + h - 8, bw - 2, 1, o.c2); const f = String(r.fish); G.txt(f, x + w - 22, y + 13, { al: 'r', b: true, c: '#214f86' }); WM.drawIcon('fish', x + w - 12, y + 9); const tw = w - 48 - G.tw(f, 1), k = G.tw(o.th, 1) <= tw ? 1 : G.sm; G.txt(o.th, x + 22, y + 13, { b: true, c: K, s: k }); };
  const breed = (r, n, x, y, w, h, most, all) => { const q = WM.SPECS[r.spec]; if (!q) return; G.box(x, y, w, h, '#fffdf4', { lo: '#e5dcc0' }); const pic = WM.cat(Object.assign({}, q.cat, { pose: 'head' })); WM.inside(x + 2, y + 2, 28, h - 4, () => G.img(pic, x - 7, y + h - 45)); const bw = Math.max(4, (w - 38) * r.n / most); G.rect(x + 33, y + h - 9, bw, 6, K); G.rect(x + 34, y + h - 8, bw - 2, 4, q.c); G.txt(q.cat && q.th ? 'แมว' + q.short : '', x + 33, y + 13, { b: true, c: K }); G.txt(`${Math.round(r.n / all * 100)}%`, x + w - 5, y + 13, { al: 'r', b: true, c: '#214f86' }); };

  /* ---------- the row that never scrolls away: me ---------- */
  const foot = (L, y) => {
    const W = G.W, x = 6, w = W - 12, m = me(), h = 28, b = WM.boardOf(g), press = (t, f, skin = 'gold') => G.btn('foot', x, y, w, h - 2, t, f, { main: true, skin, s: G.tw(t, 1) > w - 10 ? G.sm : 1 }); if (!N.on) return press('เปิดที่ ' + WM.SITE.name, () => WM.toast('กระดานอันดับเปิดที่เว็บเวรแมว', { icon: 'cup' }), 'white');
    if (!m) return press('ทำบัตรแมว ขึ้นกระดาน', () => WM.peek('me', 'new.')); if (g === 'orgs') { const o = N.hi && N.hi.org; if (!m.org) return press('เลือกสังกัด เข้ากองคณะ', () => WM.peek('me')); if (!o) return press('คณะคุณยังไม่มีปลา ไปหากัน', () => WM.go('hub')); return pile({ org: m.org, fish: o.fish }, o.rank, x, y, w, h, Math.max(o.fish, (L && L[0] || o).fish)); }
    if (g === 'khian' && span === 'h') return press('ช่วยอ่านลายมือเพื่อน', () => WM.go('guess')); if (g === 'chapo' && span === 'c') return m.spec ? press('คุณเป็นแมว' + WM.SPECS[m.spec].short, () => WM.peek('me'), 'white') : press('ไปดูว่าคุณเป็นแมวอะไร', () => WM.go('chapo'));
    if (who === 'gang' && !gangs().length) return press('ตั้งแก๊งเวรของตัวเอง', () => WM.go('gang')); const at = L ? L.findIndex(mine) : -1, q = N.hi && N.hi.mine && N.hi.mine[g] && N.hi.mine[g][span === 'w' ? 'w' : 'n'], r = at >= 0 ? L[at] : q ? Object.assign({}, m, q) : null; if (!r) return N.due(g) ? press('กำลังส่งผลของคุณ' + dots(), () => N.sync(true), 'white') : press(b.g === 'chapo' ? 'ไปเปิดสมุดแมว' : 'คืนนี้คุณยังไม่ได้เล่น ไปเลย', () => WM.go(b.go));
    const n = at >= 0 ? at + 1 : who === 'all' ? q.rank : 0; if (!n) return press('ยังไม่ติด 50 อันดับแรก เอาอีกที', () => WM.go(b.go)); const of = who === 'all' && q ? q.of : L.length, u = fly < 1 ? Math.max(n, Math.round(of - (of - n) * E.out(fly))) : n; G.rect(x - 6, y - 4, W, 2, K); g === 'khian' ? line(Object.assign({}, r, { t: r.t }), u, x, y, w, h) : line(r, u, x, y, w, h); G.zone('foot', x, y, w, h, () => WM.peek('me'));
  };
  /* nobody there */
  const empty = (y, h, a, b, look = { coat: 'cow', eyes: 'sleepy' }) => { const W = G.W; G.img(WM.cat(Object.assign({ pose: 'loaf' }, look)), W / 2 - 23, y + h / 2 - 62); G.lines(G.wrap(a, W - 30, 1), W / 2, y + h / 2 + 22, 17, { al: 'c', b: true, c: '#fff' }); if (b) G.lines(G.wrap(b, W - 30, 1, G.sm), W / 2, y + h / 2 + 22 + G.wrap(a, W - 30, 1).length * 17, 12, { al: 'c', b: true, c: '#dfe6ff', s: G.sm }); };

  s.draw = () => {
    const W = G.W, H = G.H, m = me(), b = WM.boardOf(g); inks = []; cells = []; G.rect(-8, 0, W + 16, H + 8, WM.shadeOf(b.c, .42)); for (let y = 0; y < H + 20; y += 24) for (let x = -10; x < W; x += 24) WM.paw(x + (y / 24 & 1 ? 12 : 0), y, 'rgba(255,255,255,.05)');
    G.rect(-8, 0, W + 16, 24, '#1b2347'); G.rect(-8, 24, W + 16, 2, K); WM.below() ? WM.backArrow(() => WM.back()) : G.homeBtn(); G.muteBtn(); const tw = G.tw('กระดานอันดับ', 1); WM.drawIcon('cup', W / 2 - tw / 2 - 4, 12); G.txt('กระดานอันดับ', W / 2 + 5, 17, { al: 'c', b: true, c: C.gold });
    /* every game has one: all eight are always in sight */
    for (const r of [0, 1]) { const L = WM.BOARDS.slice(r * 4, r * 4 + 4), long = L.map(q => G.tw(q.th, 1, G.sm)), sum = a => a.reduce((p, q) => p + q, 0), tight = sum(long) + 6 + 4 * 5 > W - 12, ws = tight ? L.map(q => G.tw(q.sh || q.th, 1, G.sm)) : long, pad = (W - 12 - 6 - sum(ws)) / 4; let x = 6; L.forEach((q, i) => { const bw = ws[i] + pad, y = 30 + r * 20, on = q.g === g; G.box(x, y, bw, 18, on ? '#fffdf4' : q.c, { hi: on ? '' : 'rgba(255,255,255,.35)' }); G.txt(tight && q.sh || q.th, x + bw / 2, y + 12, { al: 'c', b: true, c: on ? K : '#fff', s: G.sm }); G.zone('g' + q.g, x - 1, y - 1, bw + 2, 20, () => swap(q.g)); x += bw + 2; }); }
    let y = 73; const both = g === 'chapo' ? [['a', 'สมุดแมว'], ['c', 'แผนกยอดฮิต']] : [['n', 'คืนนี้'], ['w', 'สัปดาห์นี้']], F0 = [['all', 'ทุกคน'], ['us', kin(m)], ['gang', 'แก๊ง']], tiny = g !== 'khian' && wide(both) + wide(F0) + 18 > W, F = tiny ? [['all', 'ทุกคน'], ['us', kin(m).replace('เรา', '')], ['gang', 'แก๊ง']] : F0, spans = g === 'khian' ? both.concat([['h', 'คนอ่านไม่ออก']]) : !tiny ? both : g === 'chapo' ? [['a', 'สมุด'], ['c', 'ยอดฮิต']] : [['n', 'คืนนี้'], ['w', 'สัปดาห์']], set = k => { if (span !== k) { span = k; roll = WM.scroller(); since = G.t; } };
    if (g === 'orgs') { const L = G.wrap('เล่นเกมไหนก็ได้ ปลาทูเข้ากองคณะ เริ่มนับใหม่ทุกวันจันทร์', W - 16, 1, G.sm); G.lines(L, W / 2, y + 8, 12, { al: 'c', b: true, c: '#dfe6ff', s: G.sm }); y += L.length * 12 + 4; }
    else { toggles('p', 6, y, spans, span, set); if (!(g === 'khian' && span === 'h')) { if (g !== 'khian') toggles('w', W - 6 - wide(F), y, F, who, k => { if (k === 'us' && !(m && m.org)) return WM.toast(m ? 'เลือกสังกัดในบัตรก่อนนะ' : 'ทำบัตรแมวก่อนนะ', { icon: 'flag' }); if (k === 'gang' && who === 'gang') gang++; who = k; roll = WM.scroller(); since = G.t; }); else if (who !== 'all') who = 'all'; } y += 20; if (who === 'gang' && gangs().length) { const q = gangs()[gang % gangs().length]; G.txt('แก๊ง' + WM.GANGS[q.nick] + (gangs().length > 1 ? ' (แตะแก๊งอีกทีเพื่อสลับ)' : ''), W / 2, y + 8, { al: 'c', b: true, c: C.gold, s: G.sm }); y += 13; } }
    const d = data(), all = d.v && d.v.list, L = all && g === 'khian' && span === 'h' ? all.filter(WM.laimueCode.one) : all, fy = H - 32, y0 = y, y1 = fy - 6; top = y0; room = y1 - y0; len = 0;
    if (!N.on) empty(y0, room, 'กระดานจริงอยู่บนเว็บ', WM.SITE.name); else if (!L) empty(y0, room, d.no ? 'ต่อกระดานไม่ติด' : 'กำลังไปดูกระดาน' + dots(), d.no ? 'เดี๋ยวลองใหม่ให้เอง' : '', d.no ? { coat: 'cow', eyes: 'dizzy' } : { coat: 'cow', eyes: 'side' });
    else if (!L.length) empty(y0, room, d.none ? 'ยังไม่มีแก๊ง' : g === 'khian' && span === 'h' ? 'ยังไม่มีลายมือที่คนยอมแพ้' : who === 'all' ? 'ที่ 1 ยังว่างอยู่' : 'พวกเรายังไม่มีใครเล่น', d.none ? 'ตั้งแก๊งแล้วส่งลิงก์ให้เพื่อน ดูกันได้ว่าใครเล่นอะไรไปแล้ว' : g === 'khian' && span === 'h' ? 'ใบไหนคนอ่านไม่ออก จะมาอยู่ตรงนี้' : who === 'all' ? 'ใครเล่นก่อน ได้ขึ้นก่อน' : 'เปิดเป็นตัวแรกเลย');
    else WM.inside(0, y0, W, room, () => {
      let yy = y0 + 2 - roll.at, n = 0; const x = 6, w = W - 14, put = (r, i, h, f) => { if (yy > y0 - h && yy < y1) f(r, i + 1, x, Math.round(yy * 2) / 2, w, h); cells.push({ x, y: yy, w, h, r }); yy += h + 3; };
      if (g === 'orgs') L.forEach((r, i) => put(r, i, 27, (...a) => pile(...a, L[0].fish))); else if (g === 'chapo' && span === 'c') { const all = L.reduce((a, r) => a + r.n, 0); L.forEach((r, i) => put(r, i, 28, (...a) => breed(...a, L[0].n, all))); } else if (g === 'khian') L.forEach((r, i) => put(r, i, span === 'h' ? 66 : 36, span === 'h' ? bad : hand));
      else { if (L.length > 2 || room > 150) { stage(L, yy); yy += PH; under(L, yy); yy += 29; n = 3; } L.slice(n).forEach((r, i) => put(r, i + n, 29, line)); } len = yy + roll.at - y0;
    });
    roll.bar(W - 5, y0 + 2, room - 4); foot(L, fy); if (d.no && L) WM.drawIcon('fire', W - 12, y0 + 6);
    const on = !card && document.getElementById('sheet').hidden && inks.length; G.crisp(on ? c => { c.save(); c.beginPath(); c.rect(0, y0, W, room); c.clip(); for (const q of inks) { const it = WM.laimueCode.one(q.r); if (it) WM.laimueCode.fit(c, it, q.x, q.y, q.w, q.h); } c.restore(); } : null, 'bd' + g + span + inks.map(q => q.r.h || q.r.id).join() + Math.round(roll.at * 4), y0, y1);
  };
  /* one player's card, above the page */
  s.over = () => {
    if (!card) return; const W = G.W, H = G.H, u = G.cl((G.t - card.t) / .18), w = Math.min(170, W - 22), slim = H < 325, ph = Math.min(100, H - 80 - (slim ? 121 : 136)), h = WM.badgeH(ph, slim), y = Math.max(8, Math.round((H - h - 68) / 2)), me1 = mine(card.r), can = race(card.r), rude = !me1 && N.on && card.r.name && WM.shortOf(card.r) === card.r.name; WM.dim(.72 * u); G.zone('shut', 0, 0, W, H, () => { card = null; }); G.shift(0, (1 - E.back(u)) * 40, () => WM.badge(Math.round((W - w) / 2), y, w, ph, card.r, { still: true, slim })); const by = y + h + 9;
    if (can) { G.btn('race', 12, by, W - 24, 28, 'แข่งกับแมวตัวนี้', () => { const r = card.r; card = null; WM.duel(`${g}.${N.hi ? N.hi.night : WM.day()}.${r.id}`, true); }, { main: true, skin: 'red', pulse: true }); } const sy = by + (can ? 35 : 0), shut = () => { card = null; };
    /* a typed name can be reported: the flag first, then the question in words */
    if (rude && card.ask) { const t = 'แจ้งชื่อไม่เหมาะสม', tw = G.tw(t, 1) + 16, x = Math.round((W - tw - 48) / 2); G.btn('tell', x, sy, tw, 21, t, () => { N.tell(card.r); card.ask = 0; WM.toast('แจ้งแล้ว ขอบคุณนะ', { icon: 'heart' }); }, { skin: 'red' }); G.btn('shut2', x + tw + 6, sy, 42, 21, 'ไม่', () => { card.ask = 0; }, { skin: 'white', b: false }); return; }
    G.btn('shut2', W / 2 - 40, sy, 80, 21, me1 ? 'ตัวคุณเอง' : 'ปิด', shut, { skin: 'white', b: false }); if (rude) G.btn('ask', W / 2 + 47, sy, 24, 21, '', () => { card.ask = 1; }, { skin: 'white', icon: (X, Y) => WM.drawIcon('flag', X + 12, Y + 10) });
  };
  /* a race against somebody's run of tonight. In the games with one try a night only as long as mine is not over */
  const race = r => { if (mine(r) || span !== 'n' || !['yon', 'rd', 'long', 'hard', 'mini', 'khian'].includes(g) || !N.on) return false; const k = g === 'yon' ? S.get('yon') : g === 'rd' ? S.get('rd') : null; return !k || k.day !== WM.day(); };
  s.update = dt => { roll.step(dt, room, len); if (fly < 1) fly = Math.min(1, fly + dt / 1.1); };
  s.down = (x, y) => roll.down(x, y); s.move = (x, y) => roll.move(x, y); s.drop = () => roll.drop(); s.wheel = d => roll.wheel(d);
  s.up = (x, y, vx, vy) => { if (!roll.up(x, y, vx, vy) || y < top || y > top + room) return; const c = cells.find(c => x >= c.x && x < c.x + c.w && y >= c.y && y < c.y + c.h); if (!c) return; WM.A.sfx.tap(); if (g === 'khian' && span === 'h') { if (c.r.id !== (me() || {}).id) WM.go('guess', [c.r]); } else if (g === 'orgs') WM.toast(`${WM.org(c.r.org).th} มี ${c.r.n} ตัว หาได้ ${c.r.fish} ปลา`, { icon: 'fish' }); else if (c.r.look) card = { r: c.r, t: G.t }; };
  s.key = k => { if (k === 'Escape' && card) { card = null; return true; } }; s.exit = () => G.crisp(null);
  s.dbg = { get g() { return g; }, set g(k) { swap(k); }, get span() { return span; }, set span(k) { span = k; since = G.t; }, get who() { return who; }, set who(k) { who = k; }, get roll() { return roll; }, get cells() { return cells; }, open: r => { card = { r, t: G.t }; }, data }; if (WM.A.want !== 'hub') WM.A.music('hub'); N.sync(); return s;
};

/* ---------- reading somebody else's handwriting: five slips, four names each ---------- */
WM.scenes.guess = arg => {
  const s = { title: 'อ่านลายมือเพื่อน | เวรแมว' }, L0 = Array.isArray(arg) ? arg : null; let list = null, k = 0, pick = null, t = 0, ok = 0, fish = 0, opt = [], no = '', phase = 'load', since = G.t, ans = null, tally = [];
  const seen = h => { const L = S.get('read') || []; if (!L.includes(h)) S.set('read', L.concat(h).slice(-200)); };
  const deal = async given => {
    phase = 'load'; since = G.t; k = ok = fish = 0; tally = []; try { let L = given || (await N.post('deal')).list; L = L.map(r => Object.assign({}, r, { it: WM.laimueCode.one(r) })).filter(r => r.it); if (!given) { const old = S.get('read') || []; L = L.filter(r => !old.includes(r.h)); } list = L; if (!L.length) { phase = 'none'; return; } next(); } catch (e) { no = e.no; phase = 'lost'; }
  };
  const next = () => { pick = null; ans = null; t = 0; phase = 'read'; opt = WM.laimueCode.options(list[k].it, k); WM.A.music('write'); };
  const choose = n => {
    if (pick !== null) return; const r = list[k]; pick = n; t = 0; const good = n === r.it.d; tally.push(good); if (good) { ok++; WM.A.sfx.ok(ok); G.burst(G.W / 2, 90, [C.gold, '#46b574', '#fff'], 14, 120); } else { WM.A.sfx.bad(); G.kick(3); } seen(r.h); ans = { seen: r.seen + 1, got: r.got + (good ? 1 : 0) };
    if (N.me() && N.me().id) N.post('guess', { h: r.h, w: WM.laimueCode.key(n) }).then(a => { if (list[k] === r) ans = a; if (a.fish) { fish += a.fish; S.set('me', Object.assign({}, N.me(), { fish: (N.me().fish || 0) + a.fish })); } }, () => {});
  };
  const on = () => { if (pick === null) return; k++; if (k < list.length) next(); else { phase = 'end'; since = G.t; (ok * 2 >= list.length ? WM.A.sfx.fanfare : WM.A.sfx.sad)(); WM.A.music('hub'); } };
  s.update = dt => { t += dt; if (phase === 'read' && pick !== null && t > 2.6) on(); };
  s.down = () => { if (phase === 'read' && pick !== null && t > .7) on(); };
  const wall = () => { const W = G.W, H = G.H; G.rect(-8, 0, W + 16, H + 8, '#d7efe6'); for (let y = 0; y < H + 20; y += 24) for (let x = -10; x < W; x += 24) WM.paw(x + (y / 24 & 1 ? 12 : 0), y, 'rgba(43,138,127,.08)'); G.rect(-8, 0, W + 16, 24, '#2b8a7f'); G.rect(-8, 24, W + 16, 2, K); WM.below() ? WM.backArrow(() => WM.back()) : G.homeBtn(); G.muteBtn(); };
  s.draw = () => {
    const W = G.W, H = G.H; wall(); if (phase !== 'read') G.crisp(null);
    if (phase === 'load') { G.txt('กำลังไปหยิบใบสั่งยา' + dots(), W / 2, H / 2, { al: 'c', b: true, c: '#1d3f63' }); return; }
    if (phase === 'none' || phase === 'lost') { G.img(WM.cat({ coat: 'silver', face: ['glasses'], wear: 'teal', eyes: phase === 'none' ? 'happy' : 'dizzy' }), W / 2 - 46, H / 2 - 128, { s: 2 }); if (!N.on) WM.where('อ่านลายมือเพื่อนได้ที่', H / 2 + 28, '#1d3f63'); else G.lines(G.wrap(phase === 'none' ? 'อ่านหมดทุกใบแล้ว รอคนเขียนใหม่ก่อนนะ' : 'ต่อห้องยาไม่ติด ลองใหม่อีกที', W - 30, 1), W / 2, H / 2 + 28, 18, { al: 'c', b: true, c: '#1d3f63' }); G.btn('own', W / 2 - 70, H - 74, 140, 29, 'เขียนให้คนอื่นอ่าน', () => WM.go('khian'), { main: true, pulse: true }); G.btn('re', W / 2 - 70, H - 38, 140, 22, phase === 'none' ? 'กลับเมนู' : 'ลองใหม่', () => phase === 'none' ? WM.go('hub') : deal(L0), { skin: 'white', b: false }); return; }
    if (phase === 'end') {
      const n = list.length, m = ok === n ? 'อ่านออกหมดเลย ห้องยาจองตัวแล้วค่ะ' : ok * 2 >= n ? 'สายตาใช้ได้ ลายมือเพื่อนใช้ไม่ได้' : 'ไม่ใช่ความผิดคุณค่ะ ลายมือเขาเอง'; G.txt('อ่านออก', W / 2, 52, { al: 'c', b: true, c: '#1d3f63' }); G.txt(`${ok}/${n}`, W / 2, 98, { al: 'c', b: true, s: 3, c: '#fff', o: K, sh: K }); if (fish) { G.txt('+' + fish, W / 2 - 4, 122, { al: 'r', b: true, c: '#23754a' }); WM.drawIcon('fish', W / 2 + 10, 118); } const h = WM.talk('ann', 'พี่แอน', m, 134, { since }), by = Math.max(134 + h + 14, H - 96);
      G.btn('more', 14, by, W - 28, 29, 'ขออีก 5 ใบ', () => deal(), { main: true, pulse: true }); G.btn('own', 14, by + 36, W - 28, 23, 'เขียนให้คนอื่นอ่านบ้าง', () => WM.go('khian'), { skin: 'white', b: false }); if (!N.me()) G.btn('card', 14, by + 64, W - 28, 23, 'ทำบัตร เก็บปลาทู', () => WM.peek('me', 'new.'), { skin: 'dark', b: false }); return;
    }
    const r = list[k], it = r.it, sh = Math.min(108, H - 214); if (list.length > 1) for (let j = 0; j < list.length; j++) G.box(W / 2 - list.length * 6.5 + j * 13, 7, 11, 11, j < tally.length ? (tally[j] ? '#46b574' : C.red) : j === k ? '#fff' : '#1d6a61'); else G.txt('อ่านออกไหม', W / 2, 17, { al: 'c', b: true });
    G.box(10, 31, W - 20, 29, '#fffdf4', { lo: '#e5dcc0' }); face(r.look, 12, 32, 28, 26); const [nm, nk] = WM.fitName(r, W - 80); G.txt(nm, 43, 45, { b: true, c: K, s: nk }); if (r.org) { strap(WM.org(r.org), 43, 49, 7); const f = from(r); G.txt(G.tw(f, 1, G.sm) <= W - 86 ? f : WM.org(r.org).short, 50, 56, { b: true, c: '#5d6785', s: G.sm }); } G.btn('flag', W - 33, 36, 20, 18, '', () => { if (!(N.me() && N.me().id)) return WM.toast('ทำบัตรก่อนถึงแจ้งได้', { icon: 'flag' }); N.post('flag', { h: r.h }).catch(() => {}); seen(r.h); WM.toast('แจ้งแล้ว ขอบคุณนะ', { icon: 'flag' }); if (pick === null) { list.splice(k, 1); if (k < list.length) next(); else if (list.length) { phase = 'end'; since = G.t; } else phase = 'none'; } }, { skin: 'white', icon: (x, y) => WM.drawIcon('flag', x + 10, y + 9) });
    const py = 63; G.rect(12, py + 3, W - 20, sh, 'rgba(29,63,99,.25)'); G.box(10, py, W - 20, sh, '#fdfdf6', { lo: '#dfe0d2' }); G.rect(11, py + 1, W - 22, 4, '#d5e6fa'); const y = py + sh + 6, rh = Math.min(36, Math.floor((H - y - 26) / 4));
    opt.forEach((n, j) => { const sk = pick === null ? 'white' : n === it.d ? 'green' : n === pick ? 'red' : 'white'; G.btn('o' + j, 14, y + j * rh, W - 28, rh - 7, n, () => choose(n), { skin: sk }); });
    if (pick !== null) { const m = `อ่านออก ${ans.got} จาก ${ans.seen} คน`; G.txt(m, W / 2, y + rh * 4 + 10, { al: 'c', b: true, c: '#1d3f63' }); } else G.txt('เขียนว่ายาอะไร', W / 2, y + rh * 4 + 10, { al: 'c', b: true, c: '#1d3f63' });
    /* it is written once more in front of you */
    const all = it.s.reduce((a, q) => a + q.length, 0), upto = pick !== null || G.calm ? all : Math.ceil(all * G.cl(t / 1.1)); let c0 = 0; const part = upto >= all ? it : { s: it.s.map(q => q.filter(() => c0++ < upto)).filter(q => q.length) }, bx = WM.laimueCode.box(it); G.crisp(c => { const kk = Math.min((W - 40) / Math.max(bx.w, 8), (sh - 22) / Math.max(bx.h, 8), 1.4); WM.laimueCode.draw(c, part, 20 + (W - 40 - bx.w * kk) / 2 - bx.x * kk, py + 12 + (sh - 22 - bx.h * kk) / 2 - bx.y * kk, kk); }, 'gs' + k + upto, py, py + sh);
  };
  s.exit = () => G.crisp(null); s.dbg = { get phase() { return phase; }, get list() { return list; }, get opt() { return opt; }, choose, on, get k() { return k; } }; WM.A.music('hub'); deal(L0); return s;
};
})();
