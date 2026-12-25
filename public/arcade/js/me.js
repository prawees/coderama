/* The staff card: a random cat with a made-up name, in the colours of the place you come from. The department on it stays ??? until แมวเฉพาะทาง
   has told you which cat you are. The name can be typed instead (WM.askName); everything else is picked from data/crew.js. */
(() => {
const WM = window.WM, G = WM.G, C = G.C, K = C.K, E = G.ease, S = WM.save, N = WM.net, cat = WM.cat;

/* ---------- the card itself ---------- */
/** two straps that come from above and meet at the clip */
const strap = (cx, top, y, c, c2, spread = 34) => {
  const h = y - top; for (const s of [-1, 1]) for (let j = 0; j < h; j++) { const x = cx + s * (spread * (1 - j / h) + 3) - 5; G.rect(x - 1, top + j, 12, 1, K); } for (const s of [-1, 1]) for (let j = 0; j < h; j++) { const x = cx + s * (spread * (1 - j / h) + 3) - 5; G.rect(x, top + j, 10, 1, c); if ((j + 60) % 14 < 5) G.rect(x + 3, top + j, 4, 1, c2); else G.rect(x + 1, top + j, 1, 1, 'rgba(255,255,255,.35)'); }
  G.box(cx - 7, y - 6, 14, 9, '#c9d2e6', { hi: '#fff', lo: '#8c98b0' }); G.rect(cx - 2, y + 2, 4, 5, K); G.rect(cx - 1, y + 2, 2, 4, '#eef3fb');
};
/* the same bars for the same cat, every time */
const bars = (x, y, w, h, seed) => { const r = WM.rng(seed); let i = 0; while (i < w - 2) { const a = 1 + (r() * 2 | 0), b = 1 + (r() * 2 | 0); G.rect(x + i, y, Math.min(a, w - i), h, K); i += a + b; } };
const hash = s => [...String(s)].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7);
/** WM.badge(x, y, w, ph, me): the card, ph = height of the photo. Returns its height. o.slim = no bar code, o.lift = the cat hops by so much, o.zones = parts can be touched */
WM.badgeH = (ph, slim) => ph + (slim ? 121 : 136);
WM.badge = (x, y, w, ph, m, o = {}) => {
  const org = WM.org(m.org), yr = WM.yearOf(m.org, m.yr), l = WM.unlook(m.look), h = WM.badgeH(ph, o.slim), cx = x + w / 2, sp = m.spec && WM.SPECS[m.spec], rk = WM.rankOf(m.fish || 0), night = l.bg === '5';
  G.rect(x + 2, y + 4, w, h, 'rgba(18,20,42,.35)'); G.box(x, y, w, h, '#fffdf4', { lo: '#d9cfae' }); G.box(cx - 13, y + 4, 26, 5, '#26315f', { e: 0 });
  /* whose card */
  G.rect(x + 1, y + 12, w - 2, 19, org.c); G.rect(x + 1, y + 12, w - 2, 1, 'rgba(255,255,255,.4)'); G.rect(x + 1, y + 31, w - 2, 3, org.c2); G.rect(x + 1, y + 34, w - 2, 1, K); WM.paw(x + 7, y + 15, 'rgba(255,255,255,.85)'); WM.paw(x + w - 19, y + 15, 'rgba(255,255,255,.85)'); G.txt('โรงพยาบาลแมว', cx, y + 26, { al: 'c', b: true, c: '#fff', o: K });
  /* the photo */
  const pw = Math.min(104, w - 48), px = Math.round(cx - pw / 2), py = y + 39, bg = WM.BGS[+l.bg] || WM.BGS[0]; G.box(px - 2, py - 2, pw + 4, ph + 4, '#fff'); WM.inside(px, py, pw, ph, () => {
    G.rect(px, py, pw, ph, bg); if (night) { for (let j = 0; j < 14; j++) G.rect(px + (j * 37 + 9) % pw, py + (j * 23 + 5) % Math.max(20, ph - 30), j % 3 ? 1 : 2, j % 3 ? 1 : 2, '#ffe9a8'); } else for (let j = -1; j < ph / 24 + 1; j++) for (let i = -1; i < pw / 24 + 1; i++) WM.paw(px + i * 24 + (j & 1 ? 12 : 0) + 4, py + j * 24 + 4, 'rgba(255,255,255,.28)');
    G.img(cat(WM.dress(l, o.face)), px + pw / 2 - 46, py + Math.round(ph - 90 - G.cl((ph - 70) * .42, 0, 14)) - (o.lift || 0), { s: 2 });
  });
  if (o.shine !== undefined && o.shine >= 0 && o.shine < 1) WM.inside(px, py, pw, ph, () => { const u = px - 30 + (pw + 60) * o.shine; for (let j = 0; j < ph; j++) G.rect(u - j * .4, py + j, 9, 1, 'rgba(255,255,255,.4)'); });
  let yy = py + ph + 5; const pen = o.zones ? 11 : 0, [nm, k0] = WM.fitName(m, w - 14 - pen * 2), k = k0 < 1 ? k0 : G.snug(nm, 1, w - 14 - pen * 2, 4 / 3); G.txt(nm, cx, yy + 15, { al: 'c', b: true, c: K, s: k }); if (pen) WM.drawIcon('pen', cx + G.tw(nm, 1, k) / 2 + pen, yy + 10); yy += 22;
  /* where from */
  const from = org.th + (yr ? ' ' + yr : ''), f = G.tw(from, 1) <= w - 16 ? 1 : G.sm; G.rect(x + 6, yy, w - 12, 17, K); G.rect(x + 7, yy + 1, w - 14, 15, org.c); G.txt(from, cx, yy + (f === 1 ? 13 : 12), { al: 'c', b: true, c: '#fff', o: K, s: f }); yy += 21;
  /* department and rank */
  const bw = (w - 16) / 2; for (const [i, t] of ['แผนก', 'ยศ'].entries()) { const bx = x + 6 + i * (bw + 4), v = i ? WM.RANKS[rk][1] : sp ? sp.th : '???', vs = G.tw(v, 1) <= bw - 6 ? 1 : G.sm; G.box(bx, yy, bw, 29, i || sp ? '#fff' : '#ffe9a8', { lo: i || sp ? '#d6def0' : '#f0c24b' }); G.txt(t, bx + bw / 2, yy + 10, { al: 'c', c: '#5d6785', s: G.sm, b: true }); G.txt(v, bx + bw / 2, yy + (vs === 1 ? 24 : 22), { al: 'c', b: true, c: i ? '#214f86' : sp ? WM.inkOf(sp.c) : '#a83248', s: vs }); }
  if (!sp && !o.still && Math.sin(G.t * 4) > .3) G.rect(x + 7, yy + 1, bw - 2, 1, '#fff');
  if (o.zones) { G.zone('b_cat', px, py, pw, ph, o.zones.cat); G.zone('b_name', x + 6, py + ph + 3, w - 12, 21, o.zones.name); G.zone('b_org', x + 6, py + ph + 26, w - 12, 18, o.zones.org); G.zone('b_spec', x + 6, yy, bw, 29, o.zones.spec); G.zone('b_rank', x + 10 + bw, yy, bw, 29, o.zones.rank); }
  if (o.slim) return h; yy += 33; const id = m.id ? 'WM-' + m.id : 'WM-0000000', iw = G.tw(id, 0, G.sm); bars(x + 7, yy, w - 84, 11, hash(m.id || nm)); G.txt(id, x + w - 7, yy + 9, { al: 'r', c: '#5d6785', s: G.sm }); return h;
};
/** a colour that can be read on white */
WM.inkOf = c => { const n = parseInt(c.slice(1), 16), r = n >> 16, g = n >> 8 & 255, b = n & 255, l = (r * .3 + g * .59 + b * .11) / 255; if (l < .46) return c; const k = .44 / l; return '#' + [r, g, b].map(v => Math.round(v * k).toString(16).padStart(2, '0')).join(''); };

/* ---------- a typed name ---------- */
const WHY = { sign: 'ใช้ได้แค่ไทย อังกฤษ กับตัวเลข', bare: 'ขอตัวอักษรสักตัวนะ', long: 'ยาวไปนิดนึง ลองสั้นลงหน่อย', link: 'ไม่ใส่ลิงก์หรือเบอร์โทรนะ', word: 'ชื่อนี้ขอไม่ใช้นะ ลองชื่ออื่น' };
/** WM.askName(m, done): a small form over the game, because a canvas cannot take text. m = the card as it is, done({name, nick, tail}): name is '' for a
    made-up one. Nothing happens on ×. It sits at the top, clear of the keyboard, and the cat on it makes a face at what is being typed. Why a name
    will not do is said once the fingers rest, because the first half of a good word can look like a bad one */
WM.askName = (m, done) => {
  if (document.querySelector('.ask')) return; const d = document.createElement('div'), back = document.activeElement, vv = window.visualViewport; d.className = 'sheet ask'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'ตั้งชื่อแมว');
  d.innerHTML = '<form><div class="row top"><canvas width="46" height="44"></canvas><b class="how">ตั้งชื่อแมว</b><button type="button" class="x" aria-label="ยกเลิก">×</button></div><input type="text" maxlength="40" autocomplete="off" autocorrect="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" aria-label="ชื่อแมว"><p aria-live="polite"></p><div class="row"><button type="button" class="alt dice">สุ่มชื่อ</button><button type="submit">ตกลง</button></div></form>';
  const box = d.querySelector('input'), why = d.querySelector('p'), pic = d.querySelector('canvas').getContext('2d'); let pair = { nick: m.nick, tail: m.tail }, bell = 0; const made = () => WM.nameOf(pair);
  const read = () => { const s = box.value.trim(); if (!s || s === made()) return { name: '', no: '' }; const r = WM.readName(s); return !r.no && G.tw(r.name, 1) > 140 ? { name: '', no: 'long' } : r; };
  const face = no => { pic.clearRect(0, 0, 46, 44); pic.drawImage(WM.headOf(m.look, no ? { eyes: no === 'long' ? 'dizzy' : no === 'word' ? 'angry' : 'side', mouth: 'flat' } : box.value.trim() ? { eyes: 'happy', mouth: 'open' } : null), 0, 0); }, tell = no => { why.textContent = WHY[no] || ''; face(no); };
  const follow = () => { d.style.paddingTop = Math.max(0, vv.offsetTop) + 10 + 'px'; }, close = () => { clearTimeout(bell); if (vv) for (const n of ['resize', 'scroll']) vv.removeEventListener(n, follow); box.blur(); d.remove(); scrollTo(0, 0); if (back && back.focus) back.focus(); };
  box.addEventListener('input', () => { clearTimeout(bell); tell(''); bell = setTimeout(() => { const { no } = read(); if (no !== 'bare') tell(no); }, 650); });
  d.firstChild.addEventListener('submit', e => { e.preventDefault(); const r = read(); if (r.no) { clearTimeout(bell); tell(r.no); WM.A.sfx.bad(); box.focus(); return; } close(); done(Object.assign({}, pair, { name: r.name })); });
  d.querySelector('.dice').onclick = () => { const r = WM.newCat(); pair = { nick: r.nick, tail: r.tail }; box.value = made(); clearTimeout(bell); tell(''); WM.A.sfx.tick(); }; d.querySelector('.x').onclick = close;
  d.addEventListener('click', e => { if (e.target !== d) return; if (box.value.trim() === (m.name || '')) close(); else box.blur(); }); d.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } });
  box.value = m.name || ''; box.placeholder = made(); document.body.append(d); face(''); if (vv) for (const n of ['resize', 'scroll']) vv.addEventListener(n, follow); box.focus(); box.setSelectionRange(box.value.length, box.value.length);   // at once: an iPhone only brings up the keyboard inside the tap itself
};

/* ---------- the picture for a story ---------- */
const cardShare = m => {
  const org = WM.org(m.org), draw = () => {
    G.rect(0, 0, 180, 320, WM.shadeOf(org.c, .55)); for (let y = -20; y < 340; y += 24) for (let x = -20; x < 200; x += 24) WM.paw(x + ((y / 24 & 1) ? 12 : 0), y, 'rgba(255,255,255,.08)'); strap(90, -2, 43, org.c, org.c2, 48); WM.badge(11, 45, 158, 92, m, { still: true });
    G.txt(WM.SITE.name, 90, 290, { al: 'c', c: 'rgba(255,255,255,.85)', s: G.sm });
  };
  return { draw, text: `บัตรพนักงานแมวของเรา 🐱🪪\n${WM.nameOf(m)}\n${WM.org(m.org).th} ${WM.yearOf(m.org, m.yr)}\nแผนก ${m.spec ? WM.SPECS[m.spec].th : '???'}\n${WM.link(m.id ? 'i-' + m.id : 'me')}`, file: 'wenmaew-card', hash: m.id ? 'i-' + m.id : 'me' };
};
WM.shadeOf = (c, k) => { const n = parseInt(c.slice(1), 16); return '#' + [n >> 16, n >> 8 & 255, n & 255].map((v, i) => Math.round(v * k + [18, 20, 42][i] * (1 - k)).toString(16).padStart(2, '0')).join(''); };

/* ---------- the page ---------- */
WM.scenes.me = arg => {
  const s = { title: 'บัตรพนักงานแมว | เวรแมว' }, born = G.t, mine = N.me(); let then = '', since = G.t, step = mine ? 'card' : 'cat', roll = WM.scroller(), len = 0, room = 0, top = 0, cells = [], fac = '', tab = 'hat', hop = 0, msg = '', bye = false, moved = '';
  const [a0, a1] = String(arg || '').split('.'); if (a0 === 'new') then = a1 || ''; const draft = S.get('draft'), fresh = WM.newCat(); let m = mine || Object.assign(fresh, draft || {}, { id: '', spec: (S.get('chapo') || {}).id || '', fish: 0 }); let making = !mine;
  /* a link from the other phone: #me-<12 letters>. It works once, so a phone that has a card already is asked first */
  let taking = 0; const plain = () => { try { history.replaceState(null, '', '#me'); } catch (_) {} };
  const fetchCard = () => { taking = 1; moved = 'กำลังย้ายบัตร'; N.take(a0).then(() => { plain(); moved = ''; making = false; m = N.me(); go('card'); WM.toast('ย้ายบัตรมาแล้ว', { icon: 'heart' }); }, e => { taking = e.no === 'gone' ? 3 : 2; moved = taking === 3 ? 'ลิงก์นี้ใช้ไปแล้วหรือหมดอายุ' : 'ต่อไม่ติด ลองใหม่อีกที'; }); };
  if (/^[\w-]{12}$/.test(a0)) { step = 'take'; if (mine) moved = 'เครื่องนี้มีบัตรอยู่แล้ว\nเอาบัตรจากลิงก์มาแทนเลยไหม'; else fetchCard(); }
  const go = k => { step = k; since = G.t; roll = WM.scroller(); if (k === 'card' && !making) m = N.me() || m; };
  const put = x => { m = Object.assign({}, m, x); if (!making || made) N.put(m); }; let made = false;
  const finish = () => { made = true; N.put(m); go('print'); WM.A.sfx.roll(); };
  /* the wizard only goes forward: cat, where from, year, done */
  const org = (k, kind) => { put({ org: k, yr: 0 }); WM.YEARS(kind || WM.org(k).kind).length ? go('year') : done(); }, done = () => making && !made ? finish() : go('card');

  /* ---------- pages of choices: a grid that scrolls ---------- */
  const back = c => { const W = G.W, H = G.H; G.rect(-8, 0, W + 16, H + 8, c); for (let y = 0; y < H + 20; y += 24) for (let x = -10; x < W; x += 24) WM.paw(x + (y / 24 & 1 ? 12 : 0), y, 'rgba(255,255,255,.06)'); };
  const bar = (t, home) => { G.rect(-8, 0, G.W + 16, 24, '#1b2347'); G.rect(-8, 24, G.W + 16, 2, K); home ? leave() : backBtn(); G.muteBtn(); G.txt(t, G.W / 2, 17, { al: 'c', b: true, c: C.gold, s: G.tw(t, 1) > G.W - 60 ? G.sm : 1 }); };
  const leave = () => WM.below() ? backArrow(() => WM.back()) : G.homeBtn(), backBtn = () => backArrow(() => go(making && !made ? 'cat' : step === 'uni' ? 'fac' : 'card'));
  const grid = (list, cols, h, draw, pick, y0 = 30, y1 = G.H - 4) => {
    const W = G.W, w = (W - 12 - (cols - 1) * 4) / cols; top = y0; room = y1 - y0; len = Math.ceil(list.length / cols) * (h + 4); cells = []; WM.inside(0, y0, W, room, () => list.forEach((q, i) => { const x = 6 + (i % cols) * (w + 4), y = y0 + 2 + Math.floor(i / cols) * (h + 4) - roll.at; cells.push({ x, y, w, h, q }); if (y > y0 - h - 4 && y < y1) draw(q, Math.round(x), Math.round(y * 2) / 2, w, h); })); s.pick = pick; roll.bar(W - 4, y0 + 2, room - 4);
  };
  const chip = (q, x, y, w, h, o = {}) => { G.box(x, y, w, h, o.on ? '#fff3c9' : '#fff', { lo: o.on ? '#f0c24b' : '#c3cde2', drop: true }); if (q.c) { G.rect(x + 1, y + 2, 5, h - 4, q.c); G.rect(x + 1, y + 2, 5, 4, q.c2); } const room = w - (q.c ? 12 : 6), t = G.tw(q.th, 1) <= room || !q.sh ? q.th : q.sh, k = G.tw(t, 1) <= room ? 1 : G.sm; G.txt(t, x + w / 2 + (q.c ? 3 : 0), y + h / 2 + (k === 1 ? 4 : 3), { al: 'c', b: true, c: K, s: k }); };

  /* ---------- the wardrobe ---------- */
  const TABS = [['coat', 'แมว'], ['hat', 'หมวก'], ['face', 'หน้า'], ['wear', 'ชุด'], ['prop', 'ของ'], ['mood', 'อารมณ์'], ['bg', 'พื้น']];
  const stock = () => tab === 'coat' ? WM.STREET.map(k => [k, WM.COATS[k].th, 0]) : WM.CLOSET[tab], open = q => q[2] === 'pal' ? (m.pals || 0) > 0 : q[2] === 'gold' ? WM.save.get('gold', 0) > 0 : q[2] <= WM.rankOf(m.fish || 0);
  const wear = q => { if (!open(q)) { WM.A.sfx.bad(); msg = q[2] === 'pal' ? 'ชวนเพื่อนมาเล่น 1 คนก่อนนะ' : q[2] === 'gold' ? 'มันแอบอยู่ในลิฟต์' : 'ใส่ได้ตอนเป็น ' + WM.RANKS[q[2]][1]; hop = 0; return; } const l = WM.unlook(m.look); l[tab] = q[0]; put({ look: WM.pack7(l) }); hop = .3; msg = q[1]; WM.A.sfx.open(); };
  let look0 = 999; const dress = () => {
    const W = G.W, H = G.H, ph = G.cl(H - 214, 86, 128), l = WM.unlook(m.look); back('#3a4a86'); bar('ห้องแต่งตัว'); const px = 6, pw = W - 12, me = cat(WM.dress(l)), low = tab === 'wear' || tab === 'prop' ? ph - 126 : Math.max(ph - 126, Math.min(ph - 90, 3 - WM.topOf(me) * 2)); G.box(px, 30, pw, ph, WM.BGS[+l.bg] || WM.BGS[0]); look0 += (low - look0) * Math.min(1, look0 === 999 ? 1 : .22); if (look0 > 500) look0 = low; WM.inside(px + 1, 31, pw - 2, ph - 2, () => { G.rect(px, 30 + ph - 16, pw, 16, 'rgba(18,20,42,.18)'); G.img(me, W / 2 - 46, 30 + Math.round(look0) - (hop > 0 ? Math.sin(hop / .3 * 3.14) * 9 : 0), { s: 2 }); });
    if (msg) { const k = G.tw(msg, 1) <= W - 30 ? 1 : G.sm, w = G.tw(msg, 1, k) + 14; G.box(W / 2 - w / 2, 30 + ph - 21, w, 17, '#fffdf4', { drop: true }); G.txt(msg, W / 2, 30 + ph - 9, { al: 'c', b: true, c: K, s: k }); }
    const ty = 34 + ph, wide = TABS.map(q => G.tw(q[1], 1, G.sm)), pad = (W - 12 - wide.reduce((a, b) => a + b, 0)) / TABS.length; let tx = 6; TABS.forEach(([k, th], i) => { const on = tab === k, tw = wide[i] + pad, x = tx, sm = G.sm; tx += tw; G.box(x, ty + (on ? 0 : 2), tw - 1, 20, on ? '#fffdf4' : '#26315f', { hi: on ? '' : '#5d70b8' }); G.txt(th, x + tw / 2, ty + (sm === 1 ? 14 : 13) + (on ? 0 : 1), { al: 'c', b: true, c: on ? K : '#dfe6ff', s: sm }); G.zone('t' + k, x, ty - 2, tw - 1, 24, () => { if (tab !== k) { tab = k; roll = WM.scroller(); msg = ''; } }); });
    G.rect(6, ty + 19, W - 12, 1, K); G.rect(0, ty + 20, W, H, '#fffdf4'); const cols = W > 215 ? 5 : 4, L = stock();
    grid(L, cols, 40, (q, x, y, w, h) => {
      const on = l[tab] === q[0], can = open(q), t = Object.assign({}, l, { [tab]: q[0] }); G.box(x, y, w, h, tab === 'bg' ? WM.BGS[+q[0]] : on ? '#ffe9a8' : '#e4ecfb', { lo: on ? '#f0c24b' : '#b9c7e4' });
      if (tab !== 'bg') WM.inside(x + 1, y + 1, w - 2, h - 2, () => { const body = tab === 'wear' || tab === 'prop'; if (body) G.img(cat(WM.dress(Object.assign({}, t, { hat: '' }))), x + w / 2 - 23 - (tab === 'prop' ? 6 : 0), y - (tab === 'wear' ? 26 : 23)); else G.img(WM.headOf(Object.assign({}, t, tab === 'face' || tab === 'mood' || tab === 'coat' ? { hat: '' } : {})), x + w / 2 - 23, y - 4 + (tab === 'hat' ? 3 : 0)); });
      if (!can) { G.g.globalAlpha = .62; G.rect(x + 1, y + 1, w - 2, h - 2, '#26315f'); G.g.globalAlpha = 1; WM.drawIcon(q[2] === 'pal' ? 'heart' : q[2] === 'gold' ? 'fish' : 'lock', x + w / 2, y + h / 2); } if (on) WM.drawIcon('heart', x + w - 5, y + 5);
    }, wear, ty + 21, H - 2);
  };

  /* ---------- the first page: choose a cat ---------- */
  /* tap the name: type one. The dice gives a made-up one. A typed name stays when the cat changes */
  const typeName = () => WM.askName(m, v => { put(v); hop = .3; WM.A.sfx.open(); }), another = () => { const r = WM.newCat(); return { nick: r.nick, tail: r.tail, name: '' }; };
  const shuffle = () => { put(Object.assign(m.name ? {} : another(), { look: WM.newCat().look })); hop = .3; WM.A.sfx.open(); WM.A.sfx.meow(.9 + Math.random() * .5, .6); };
  const pickCat = () => {
    const W = G.W, H = G.H, l = WM.unlook(m.look), sp = G.cl((H - 300) / 100); back('#3f6fb5'); bar('สมัครงานแมว', 1); let y = 31 + Math.round(sp * 6); y += WM.talk('ann', 'พี่แอน', 'เลือกแมวค่ะ\nตั้งชื่อให้ด้วยนะ', y, { since: born }) + 7 + Math.round(sp * 8);
    const ph = G.cl(H - y - 98 - sp * 22, 84, 134), gap = G.cl((H - y - ph - 92) / 5, 0, 9); y += Math.round(gap); G.box(W / 2 - 62, y, 124, ph, WM.BGS[+l.bg] || WM.BGS[0], { drop: true }); WM.inside(W / 2 - 61, y + 1, 122, ph - 2, () => { G.rect(W / 2 - 62, y + ph - 14, 124, 14, 'rgba(18,20,42,.18)'); const c = cat(WM.dress(l)); G.img(c, W / 2 - 46, y + Math.max(ph - 125, Math.min(ph - 90, 3 - WM.topOf(c) * 2)) - (hop > 0 ? Math.sin(hop / .3 * 3.14) * 9 : 0), { s: 2 }); }); y += ph + 5 + Math.round(gap);
    /* the name is a line to write on, with a pencil in front */
    const [nm, k] = WM.fitName(m, W - 72); G.box(8, y, W - 16, 23, G.held('name') ? '#fff3c9' : '#fff', { lo: '#d6def0' }); WM.drawIcon('pen', 19, y + 11); G.rect(28, y + 18, W - 66, 1, '#b9c4dd'); G.txt(nm, W / 2 - 5, y + (k < 1 ? 14 : 15), { al: 'c', b: true, c: K, s: k }); G.box(W - 33, y + 2, 23, 18, C.gold, { hi: '#fff0b3', lo: '#d6931c' }); WM.drawIcon('dice', W - 21.5, y + 10.5); G.zone('name', 8, y, W - 44, 23, typeName); G.zone('dice', W - 34, y, 28, 23, () => { put(another()); WM.A.sfx.tick(); }); y += 28 + Math.round(gap);
    const half = (W - 22) / 2; G.btn('mix', 8, y, half, 28, 'สุ่มใหม่', shuffle, { skin: 'white' }); G.btn('ok', 14 + half, y, half, 28, 'เอาตัวนี้', () => go('kind'), { main: true, pulse: true }); y += 36 + Math.round(gap);
    G.lines(G.wrap('เปลี่ยนชื่อหรือลบบัตรได้ทุกเมื่อ', W - 16, 1, G.sm), W / 2, y + 7, 12, { al: 'c', b: true, c: '#e4ecfb', s: G.sm });
  };
  /* where from: four doors */
  const KIND = [['med', 'คณะแพทย์', 'ปี 1 ถึงสตาฟ', { coat: 'orange', wear: 'coat', scrub: 'teal' }, '#cf3d51'], ['fac', 'คณะอื่น', 'ทันตะ เภสัช พยาบาล วิศวะ...', { coat: 'calico', wear: 'pink', hat: 'nurse' }, '#7a5ec2'], ['hs', 'มัธยม', 'ว่าที่น้องแมวปีหนึ่ง', { coat: 'cream', wear: 'blue', face: ['glasses'], prop: 'note', armR: 1 }, '#3572b6'], ['folk', 'ไม่ได้เรียนแล้ว', 'หมอ ทีมวอร์ด คนทำงาน ทาสแมว', { coat: 'cow', wear: 'grey', prop: 'coffee', armR: 1, eyes: 'sleepy' }, '#2b8a7f']];
  const kinds = () => {
    const W = G.W, H = G.H, h = Math.min(66, Math.floor((H - 40) / 4) - 7); back('#3f6fb5'); bar('มาจากไหน'); KIND.forEach(([k, th, sub, c, col], i) => { const y = 34 + i * (h + 7), d = G.held('k' + k) ? 2 : 0; G.rect(7, y + 4, W - 14, h, K); G.box(6, y + d, W - 12, h, col, { hi: 'rgba(255,255,255,.4)', lo: 'rgba(18,20,42,.35)' }); WM.inside(9, y + 2 + d, 56, h - 5, () => { G.rect(9, y + d, 56, h, 'rgba(255,255,255,.2)'); G.img(cat(c), 14, y + d + Math.max(1, h - 62)); }); G.txt(th, 73, y + d + h / 2 - 2, { b: true, c: '#fff', o: K }); G.lines(G.wrap(sub, W - 88, 1, G.sm).slice(0, 2), 73, y + d + h / 2 + 12, 11, { b: true, c: '#fff', s: G.sm }); G.zone('k' + k, 6, y, W - 12, h + 3, () => k === 'hs' ? org('hs') : go(k === 'folk' ? 'folk' : k)); });
  };
  const LIST = { med: () => WM.MEDS.map(q => ({ k: 'med.' + q[0], th: q[1], sh: /^(tu|ms|wu|mf|kl|pb)$/.test(q[0]) && WM.tiny(q[1]), c: q[2], c2: q[3] })), fac: () => WM.FACS.map(q => ({ k: q[0], th: q[1] })), uni: () => WM.UNIS.map(q => ({ k: fac + '.' + q[0], th: q[1], sh: /^(tu|ms|wu|mf|kl|pb)$/.test(q[0]) && WM.tiny(q[1]), c: q[2], c2: q[3] })), folk: () => WM.FOLK.slice(1).map(q => ({ k: q[0], th: q[1], c: q[2], c2: q[3] })) };
  const HEAD = { med: 'แพทย์ที่ไหน', fac: 'คณะอะไร', uni: 'มหาลัยไหน', folk: 'ตอนนี้ทำอะไร' };
  const list = () => { const two = step === 'fac' || step === 'folk', h = step === 'folk' ? 40 : 24; back('#3f6fb5'); bar(HEAD[step]); grid(LIST[step](), two || G.W < 215 ? 2 : 3, h, (q, x, y, w, hh) => chip(q, x, y, w, hh, { on: q.k === m.org }), q => { WM.A.sfx.tap(); if (step === 'fac') { fac = q.k; go('uni'); } else org(q.k); }); };
  const years = () => { const o = WM.org(m.org), L = WM.YEARS(o.kind).map(([k, th]) => ({ k, th })), big = G.H > 340 ? 44 : 34; back(WM.shadeOf(o.c, .6)); bar(o.kind === 'hs' ? 'มัธยมปีไหน' : 'ชั้นปีไหน'); G.txt(o.th, G.W / 2, 46, { al: 'c', b: true, c: '#fff', o: K, s: G.snug(o.th, 1, G.W - 16, 4 / 3) }); grid(L, 3, big, (q, x, y, w, h) => chip(q, x, y, w, h, { on: q.k === m.yr }), q => { put({ yr: q.k }); WM.A.sfx.stamp(); done(); }, 56); };

  /* ---------- the card comes out of the printer ---------- */
  const print = () => {
    const W = G.W, H = G.H, o = WM.org(m.org), u = G.t - since, slim = H < 340, ph = Math.min(104, H - 96 - (slim ? 121 : 136)), w = Math.min(176, W - 20), h = WM.badgeH(ph, slim), k = G.cl(u / 1.5), y = 28 + Math.round(Math.max(0, H - 38 - 26 - h - 28) * .45); back(WM.shadeOf(o.c, .5)); WM.inside(0, y, W, H, () => WM.badge(Math.round((W - w) / 2), Math.round(y - h * (1 - k)) + (k < 1 && Math.floor(u * 24) % 2 ? 1 : 0), w, ph, m, { still: true, slim, shine: (u - 1.7) / .5 })); G.box(W / 2 - w / 2 - 8, y - 22, w + 16, 25, '#5d6785', { hi: '#aeb9cc', lo: '#3a4258' }); G.rect(W / 2 - w / 2 - 2, y - 2, w + 4, 3, K); G.rect(W / 2 + w / 2 - 6, y - 14, 4, 4, Math.floor(u * 6) % 2 ? '#8df0b4' : '#2c8f55'); G.txt('เครื่องทำบัตร', W / 2, y - 7, { al: 'c', b: true, c: '#fff', s: G.sm });
    if (u > 1.5) { const q = E.back(G.cl((u - 1.5) / .3)); G.txt('ยินดีต้อนรับเข้าเวร!', W / 2, Math.min(H - 42, y + h + 20), { al: 'c', b: true, c: C.gold, o: K, s: G.snug('ยินดีต้อนรับเข้าเวร!', 1, W - 12, 4 / 3) * Math.max(.6, q) }); }
    if (u > 1.9) G.btn('on', 8, H - 34, W - 16, 28, then ? 'ดูอันดับเลย' : 'ดูบัตร', () => { if (then) { const g = then; then = ''; WM.below() ? WM.back() : WM.go('board', g); } else go('card'); }, { main: true, pulse: true });
  };

  /* ---------- my card ---------- */
  const spec = () => m.spec ? go('spec') : WM.go('chapo');
  const card = () => {
    const W = G.W, H = G.H, o = WM.org(m.org), roomy = H >= 370, by = H - (roomy ? 60 : 52), most = by - 34 - (roomy ? 64 : 30), slim = most - 136 < 80, ph = G.cl(most - (slim ? 121 : 136), 58, 104), spare = Math.max(0, most - WM.badgeH(ph, slim)), w = Math.min(182, W - 16), x = Math.round((W - w) / 2), drop = E.bounce(G.cl((G.t - since) / .55)), y0 = 34 + Math.round(spare * .3), y = Math.round(y0 - (1 - drop) * 60); back(WM.shadeOf(o.c, .5)); strap(W / 2, -4, y - 2, o.c, o.c2, 40); leave(); gear(); G.muteBtn();
    const h = WM.badge(x, y, w, ph, m, { slim, lift: hop > 0 ? Math.sin(hop / .3 * 3.14) * 8 : 0, shine: (G.t - since) % 5 - .7, face: hop > 0 ? { eyes: 'happy', mouth: 'open' } : null, zones: { cat: () => go('dress'), name: typeName, org: () => go('kind'), spec, rank: () => go('how') } }); let yy = y0 + h + 6 + Math.round(spare * .3);
    /* tonight's stamps, and how far it is to the next rank */
    const L = WM.stamps(), gap = Math.min(30, (W - 24) / 6); if (roomy) { G.txt(`ตราคืนนี้ ${L.length}/6`, W / 2, yy + 9, { al: 'c', b: true, c: '#fff', s: G.sm }); yy += 13; } WM.MODES.forEach((q, i) => { const cx = W / 2 + (i - 2.5) * gap; WM.drawStamp(q.k, cx, yy + 9, L.includes(q.k), 8); G.zone('s_' + q.k, cx - gap / 2, yy - 2, gap, 22, () => { L.includes(q.k) ? WM.toast(q.th + ' ได้ตราแล้ว', { icon: 'heart' }) : WM.go(q.go); }); }); yy += 24;
    const rk = WM.rankOf(m.fish || 0), nx = WM.RANKS[rk + 1], lo = WM.RANKS[rk][0]; if (roomy || by - yy > 20) { const bw = W - 16; G.rect(8, yy, bw, 15, K); G.rect(9, yy + 1, bw - 2, 13, '#1b2347'); if (nx) G.bar(9, yy + 1, bw - 2, 13, G.cl(((m.fish || 0) - lo) / (nx[0] - lo)), '#4a7fc8'); WM.drawIcon('fish', 20, yy + 7); const t = nx ? `อีก ${nx[0] - (m.fish || 0)} ตัว เป็น${nx[1]}` : 'ยศสูงสุดแล้ว'; G.txt(String(m.fish || 0), 32, yy + 11, { b: true, c: '#ffe08a', s: G.sm }); G.txt(t, W - 12, yy + 11, { al: 'r', b: true, c: '#fff', s: G.sm }); G.zone('fish', 8, yy, bw, 15, () => go('how')); yy += 20; }
    const three = (W - 28) / 3, half = (W - 22) / 2; G.btn('show', 8, by, half, 25, 'อวดบัตร', () => WM.share(cardShare(m)), { main: true }); G.btn('call', 14 + half, by, half, 25, 'ชวนเพื่อน', invite, { skin: 'red' });
    [['dress', 'แต่งตัว', () => go('dress')], ['gang', 'แก๊งเวร', () => WM.go('gang')], ['board', 'กระดาน', () => WM.go('board')]].forEach(([k, th, f], i) => G.btn(k, 8 + i * (three + 6), by + 30, three, 20, th, f, { skin: 'white', b: false, s: G.tw(th) > three - 8 ? G.sm : 1 }));
  };
  const invite = () => { if (!N.on) return WM.toast('ชวนเพื่อนได้ที่เว็บเวรแมว', { icon: 'heart' }); if (!m.id) { N.sync(true).then(() => { m = N.me() || m; }); return WM.toast('เน็ตหลุด ลองอีกทีนะ', { icon: 'heart' }); } WM.invite('มาอยู่เวรดึกกับแมวกัน 🐱 เข้าลิงก์นี้ได้ปลาทูทั้งคู่', 'i-' + m.id); };
  const gear = () => G.btn('gear', 28, 4, 20, 18, '', () => go('set'), { skin: 'white', icon: (x, y) => { WM.drawIcon('gear', x + 10, y + 9); } });
  /* what earns fish */
  const HOW = [['จบเกมครั้งแรกของคืน', '+10'], ['ตอบถูกยิ่งเยอะยิ่งได้', '+1-18'], ['ครบ 3 ตรา', '+10'], ['ครบ 6 ตรา', '+30'], ['อยู่เวรติดกันหลายคืน', '+2-7'], ['เพื่อนมาเล่นจากลิงก์คุณ', '+30'], ['ท้าดวลกับเพื่อน', '+5'], ['อ่านลายมือคนอื่นออก', '+1']];
  const how = () => {
    const W = G.W, H = G.H; back('#26315f'); bar('ปลาทูมาจากไหน'); let y = 34; const rh = G.H > 360 ? 21 : 17; G.box(6, y, W - 12, HOW.length * rh + 6, '#fffdf4', { lo: '#e5dcc0', drop: true }); HOW.forEach(([t, n], i) => { const yy = y + 3 + i * rh; if (i) G.rect(12, yy, W - 24, 1, '#ece4cc'); const k = G.tw(t, 0) <= W - 78 ? 1 : G.sm; G.txt(t, 13, yy + rh / 2 + 5, { c: K, s: k, b: k < 1 }); G.txt(n, W - 30, yy + rh / 2 + 5, { al: 'r', b: true, c: '#23754a' }); WM.drawIcon('fish', W - 20, yy + rh / 2 + 1); }); y += HOW.length * rh + 14;
    const rk = WM.rankOf(m.fish || 0), rr = Math.min(20, Math.floor((H - y - 6) / WM.RANKS.length)), full = rr > 17; WM.RANKS.forEach(([n, th], i) => { const yy = y + i * rr, base = yy + Math.round(rr / 2) + (full ? 4 : 3); if (i === rk) G.box(6, yy - 1, W - 12, rr, C.gold, { hi: '#fff0b3' }); G.txt(th, 13, base, { b: true, c: i === rk ? K : i < rk ? '#8df0b4' : '#dfe6ff', s: full ? 1 : G.sm }); G.txt(n ? n + ' ตัว' : 'เริ่ม', W - 13, base, { al: 'r', b: true, c: i === rk ? K : '#dfe6ff', s: G.sm }); });
  };
  /* which cat it was, and the way to ask again */
  const kin = () => { const W = G.W, H = G.H, q = WM.SPECS[m.spec], y = 38; back(WM.shadeOf(q.c, .6)); bar('แผนกของคุณ'); const L = G.wrap(q.line, W - 40), bh = 150 + L.length * 17; G.box(8, y, W - 16, bh, '#fffdf4', { lo: '#e5dcc0', drop: true }); G.img(cat(q.cat), W / 2 - 46, y + 4, { s: 2 }); G.lines(L, W / 2, y + 150, 17, { al: 'c', c: K }); G.txt(q.th, W / 2, Math.min(H - 70, y + bh + 24), { al: 'c', b: true, s: G.snug(q.th, 1, W - 16, 2), c: '#fff', o: K }); G.btn('re', 8, H - 34, W - 16, 27, 'สัมภาษณ์ใหม่', () => WM.go('chapo'), { main: true }); };
  /* the small print */
  const settings = () => {
    const W = G.W, H = G.H; back('#26315f'); bar('เรื่องบัตร'); let y = 36; const para = t => { const L = G.wrap(t, W - 28); G.box(6, y, W - 12, L.length * 17 + 9, '#fffdf4', { lo: '#e5dcc0', drop: true }); G.lines(L, 14, y + 16, 17, { c: K }); y += L.length * 17 + 16; };
    para('บัตรนี้อยู่ในเครื่องนี้ ไม่มีรหัสผ่าน เบอร์ หรืออีเมล'); G.btn('move', 8, y, W - 16, 26, 'เอาบัตรไปเครื่องอื่น', async () => { if (!N.on || !m.id) return WM.toast('ต้องต่อเน็ตก่อนนะ', { icon: 'heart' }); try { const a = await N.post('move'); const ok = await WM.copy(WM.link('me-' + a.code)); moved = ok ? 'คัดลอกลิงก์แล้ว เปิดในเครื่องใหม่ภายในครึ่งชั่วโมง ใช้ได้ครั้งเดียว' : WM.link('me-' + a.code); } catch (_) { moved = 'ต่อไม่ติด ลองใหม่อีกที'; } }, { skin: 'white' }); y += 34; if (moved) para(moved);
    para('ลายมือที่แมวอ่านออกจะขึ้นกระดานให้คนอื่นลองอ่าน ลบบัตรแล้วหายหมด'); G.btn('bye', 8, y, W - 16, 24, bye ? 'แน่ใจนะ แตะอีกทีลบเลย' : 'ลบบัตรและคะแนนทั้งหมด', async () => { if (!bye) { bye = true; return; } try { await N.bye(); WM.toast('ลบหมดแล้ว ขอบคุณที่มาอยู่เวรด้วยกัน', { icon: 'heart' }); WM.go('hub'); } catch (_) { bye = false; moved = 'ต่อไม่ติด ยังไม่ได้ลบ ลองใหม่อีกที'; } }, { skin: bye ? 'red' : 'dark', b: bye });
  };
  const take = () => { const W = G.W, H = G.H; back('#3f6fb5'); bar('ย้ายบัตร', 1); G.img(cat({ coat: 'orange', prop: 'gift', wear: 'teal', armR: 1 }), W / 2 - 46, H / 2 - 120, { s: 2 }); G.lines(G.wrap(moved, W - 24, 1), W / 2, H / 2 + 34, 18, { al: 'c', b: true, c: '#fff' });
    if (!taking) { G.btn('stay', 8, H - 68, W - 16, 28, 'ไม่ต้อง ใช้บัตรเดิม', () => { plain(); moved = ''; go('card'); }, { main: true }); G.btn('swap', 8, H - 33, W - 16, 24, 'เอามาแทน', fetchCard, { skin: 'white' }); } else if (taking === 2) G.btn('swap', 8, H - 38, W - 16, 28, 'ลองใหม่', fetchCard, { main: true }); else if (taking === 3) G.btn('stay', 8, H - 38, W - 16, 28, mine ? 'กลับไปที่บัตรของเรา' : 'ทำบัตรใหม่', () => { plain(); moved = ''; go(mine ? 'card' : 'cat'); }, { main: true });
  };

  s.update = dt => { if (hop > 0) hop -= dt; roll.step(dt, room, len); if (step === 'print' && G.t - since > 1.5 && G.t - since - dt <= 1.5) { WM.A.sfx.fanfare(); G.burst(G.W / 2, G.H * .4, [C.gold, C.red, '#4a8fd6', '#46b574'], 24, 150); } if (step === 'card' && !making && N.me()) m = N.me(); if (made && N.me()) m = Object.assign({}, m, { id: N.me().id, fish: N.me().fish }); };
  s.down = (x, y) => { roll.down(x, y); }; s.move = (x, y) => roll.move(x, y); s.wheel = d => roll.wheel(d); s.drop = () => roll.drop();
  s.up = (x, y, vx, vy) => { if (!roll.up(x, y, vx, vy) || y < top || y > top + room || !['med', 'fac', 'uni', 'folk', 'year', 'dress'].includes(step)) return; const c = cells.find(c => x >= c.x && x < c.x + c.w && y >= c.y && y < c.y + c.h); if (c) s.pick(c.q); };
  s.draw = () => { cells = []; ({ card, cat: pickCat, kind: kinds, med: list, fac: list, uni: list, folk: list, year: years, dress, print, how, spec: kin, set: settings, take })[step](); };
  s.key = k => { if (k === 'Escape' && !['card', 'cat', 'print', 'take'].includes(step)) { go(making && !made ? 'cat' : 'card'); return true; } };
  s.dbg = { get step() { return step; }, go, get m() { return m; }, set m(v) { m = v; }, get roll() { return roll; }, set tab(v) { tab = v; }, share: () => cardShare(m) }; WM.A.music('hub'); if (mine) N.sync(); return s;
};
const backArrow = WM.backArrow = f => G.btn('back', 4, 4, 20, 18, '', f, { skin: 'white', icon: (x, y) => { for (let i = 0; i < 5; i++) for (const j of [-i, i]) G.rect(x + 6 + i, y + 8 + j, 2, 1, K); G.rect(x + 7, y + 8, 8, 1, K); G.rect(x + 7, y + 9, 8, 1, K); } });
})();
