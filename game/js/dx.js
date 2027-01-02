/* A patient nobody has worked out yet. Touch a label to examine, send tests, treat. Nothing tells you the diagnosis, and nothing says "wrong":
   you see what happens. CR.go('dx', {id}) plays one alone; a room hands in {id, secs, room} and gets the result back (js/room.js).
   The patients are in data/dx.js, what they look like up close in js/look.js. */
(() => {
const { K } = CR, G = CR.G, C = G.C, cl = G.cl, sv = CR.save, S = () => CR.A.sfx;
const INK = '#171a3a', PAPER = '#fff8ea', clone = o => JSON.parse(JSON.stringify(o || {})), fit = (s, w, b = true) => G.tw(s, b) > w ? G.sm : 1;
const EXL = ['ask', 'eyes', 'lung', 'skin'], EXR = ['mouth', 'heart', 'belly', 'limb'], TESTS = ['dtx', 'ekg', 'us', 'lab', 'cxr', 'ct'], TOOL = { dtx: 'dtx', ekg: 'ekg', us: 'probe', lab: 'labs', cxr: 'xray', ct: 'ct' }, WAIT = { dtx: 1.4, ekg: 2.6, us: 3, cxr: 4.5, lab: 6.5, ct: 8 };
CR.DXKEYS = EXL.concat(EXR); CR.DXTESTS = TESTS;
CR.dxSet = c => c.S || CR.DXSET.find(s => s.id === c.set) || CR.DXWARM;
/** what an examination or a test is called for patient c: a set may have its own (data/dx2.js: a CTG instead of a chest film) */
CR.dxName = (c, id) => ((c && CR.dxSet(c).names) || {})[id] || CR.DXN[id];
/** ['eyes', 'atr'] or [['eyes', 4], ['atr', 9]] as the list that dxScore reads. No examination, test and treatment share a name */
CR.dxLog = L => L.map(q => { const id = Array.isArray(q) ? q[0] : q; return { k: EXL.includes(id) || EXR.includes(id) ? 'ex' : TESTS.includes(id) ? 'lab' : 'tx', id }; });

/* ---------- what a treatment does, and what it all amounts to ---------- */
/** treatment k on patient c: cls n needed, f harmless, u useless, h harmful */
CR.dxTx = (c, k) => { const p = CR.dxSet(c).tx[k], q = c.tx[k]; return !q ? { k, cls: p.c, say: p.say, mon: p.mon } : Array.isArray(q) ? { k, cls: q[0], say: q[1], mon: q[2] } : Object.assign({ k, cls: 'n' }, q); };
/** the needed ones in the order they are best given */
CR.dxNeed = c => Object.keys(c.tx).filter(k => !Array.isArray(c.tx[k])).map(k => CR.dxTx(c, k)).sort((a, b) => (a.n || (a.sup ? .5 : 9)) - (b.n || (b.sup ? .5 : 9)));
/** points out of 1000 for one patient. log = [{k: 'ex' | 'lab' | 'tx', id}] in the order it was done, used = seconds of secs.
    600 for the treatment, shared by its steps (60% of a step out of order), 250 for having found what gives it away before treating, 150 for time left once
    all is done. Harm takes 150, a useless order 30. So a lucky guess gets 750 at best and somebody careful gets more */
CR.dxScore = (c, log, used, secs) => {
  const need = CR.dxNeed(c), at = (k, id) => log.findIndex(q => (k === 'tx' ? q.k === 'tx' : q.k !== 'tx') && q.id === id), first = log.findIndex(q => { const t = q.k === 'tx' && need.find(n => n.k === q.id); return t && !t.sup; });
  const steps = need.map(n => { const i = at('tx', n.k), ok = i >= 0 && !(n.n && need.some(o => o.n && o.n < n.n && !(at('tx', o.k) >= 0 && at('tx', o.k) < i))); return { k: n.k, got: i >= 0, ok }; }), done = steps.every(s => s.got);
  const keys = c.key.map(q => { const [id, gate] = q.split('>'), i = at('', id), g = gate ? at('tx', gate) : first; return { id, ok: i >= 0 && (g < 0 || i < g) }; });
  const cls = q => CR.dxTx(c, q.id).cls, tx = log.filter(q => q.k === 'tx'), harm = tx.filter(q => cls(q) === 'h').map(q => q.id), waste = tx.filter(q => cls(q) === 'u').map(q => q.id).concat(log.filter(q => q.k === 'lab' && c.slow && c.slow[q.id]).map(q => q.id));
  const pt = steps.reduce((a, s) => a + (s.got ? s.ok ? 1 : .6 : 0), 0) / steps.length * 600, pk = keys.filter(k => k.ok).length / keys.length * 250, time = done ? 150 * cl((secs - used) / (secs * .75)) : 0, bad = harm.length * 150 + waste.length * 30;
  return { id: c.id, done, pts: Math.round(cl(pt + pk + time - bad, 0, 1000)), tx: Math.round(pt), key: Math.round(pk), time: Math.round(time), bad, steps, keys, harm, waste, first: tx.length ? tx[0].id : '', used: Math.round(used), secs };
};

/** what a class can vote for on patient c, and which one it is. Short cases have nothing to vote on */
CR.dxVotes = c => (c && c.ex && CR.dxSet(c).dd) || null;
/** saying what it is and how sure you are, 0 a guess, 1 probably, 2 sure. Worth it to be honest: sure pays only for whoever is right about four times out of five,
    a guess is better below one in two */
CR.SURE = [['เดา', 50, 0], ['น่าจะใช่', 80, -30], ['มั่นใจ', 100, -100]];
CR.dxVote = (c, v) => { const D = CR.dxVotes(c); if (!D || !v || !D[v.x]) return null; const ok = D[v.x].id === c.id, q = CR.SURE[v.c] || CR.SURE[0]; return { ok, n: D[v.x].n, c: v.c, pts: ok ? q[1] : q[2] }; };

/* ---------- meeting a patient again ----------
   Whoever did well meets them again after 1, 3, 7 and 21 days, whoever missed something may at once. dxr[id] = [how often it went well in a row, the day they are due] */
const GAP = [0, 1, 3, 7, 21];
CR.dxDone = (id, pts) => { if (!CR.DX[id] || CR.isOwn(id) || id === 'warm_bob') return; const r = sv.get('dxr', {}), q = r[id] || [0, 0], d = CR.day(); if (pts < 800) r[id] = [0, d]; else if (q[1] <= d) { const n = Math.min(GAP.length - 1, q[0] + 1); r[id] = [n, d + GAP[n]]; } sv.set('dxr', r); };
CR.dxDue = () => { const r = sv.get('dxr', {}), d = CR.day(); return CR.DXORDER.filter(id => r[id] && r[id][1] <= d); };

/** what a treatment does to the monitor: a small number is a step up or down, a big one the new value */
CR.dxShift = (mon, m) => { for (const k in m || {}) { const v = m[k]; if (k === 'ecg' || k === 'o') continue; if (typeof v === 'string') mon[k] = v; else mon[k] = k === 'hr' && Math.abs(v) < 35 || k === 'spo2' && Math.abs(v) < 40 || v < 0 ? mon[k] + v : v; } mon.spo2 = Math.min(100, mon.spo2); if (m && m.ecg) mon.ecg = m.ecg; return mon; };

/* ---------- playing one ---------- */
CR.scenes.dx = arg => {
  const c = CR.DX[arg.id], set = CR.dxSet(c), room = arg.room, total = () => room ? room.secs : arg.secs || 120, log = [], seen = {}, tests = {}, given = {}, drill = !!(room && room.drill);
  const mon = Object.assign({ ecg: 'nsr', o: {} }, clone(c.vit)), show = clone(mon), st = clone(c.st); mon.ecg = c.vit.ecg || 'nsr'; const wave = CR.mon({ hr: mon.hr, ecg: mon.ecg, o: mon.o || {} });
  let ph = 'in', pt = 0, left = total(), tab = 0, lens = null, doc = null, msg = null, fly = null, hurt = 0, win = false, sent = false, res = null, beep = 0, hint = drill || sv.get('dxn', 0) < 2 ? 0 : 9, L = null, A = null, note = 0, hurry = 0;
  /* in a room the clock may be cut short once nearly everybody is done, so time spent is counted from the start and not from what is left */
  const used = () => room && room.used ? cl(room.used(), 0, total()) : total() - left, did = (k, id) => log.push({ k, id, s: Math.max(0, Math.round(used())) }), say = (t, who, o = {}) => { msg = Object.assign({ t, who: who || c.who, since: G.t }, o); CR.say(t); }, need = CR.dxNeed(c), needLeft = () => need.filter(n => !given[n.k]).length;
  const lay = () => { const W = G.W, H = G.H, th = H < 325 ? 124 : H < 380 ? 138 : 150, bot = H - th, top = 61, vh = 31, sh = bot - vh - top, k = Math.round(cl((sh + 16) / 134, .72, 1.5) * 20) / 20; L = { W, H, th, bot, top, vh, sh, k, cx: Math.round(W / 2), neck: Math.round(top + 43 * k + Math.max(0, (sh - 134 * k) / 2)), hz: Math.round(top + 26 * k), tw: Math.min(58, Math.floor((W - 72) / 2) - 4) }; L.pitch = Math.min(34, Math.floor(sh / 4)); };
  lay(); CR.A.music(room ? 'boss' : 'siren', room ? 1 : 2); S().siren(1, .07);
  const setMon = m => { if (!m) return; CR.dxShift(mon, m); if (m.hr !== undefined || m.ecg) wave.to(mon.ecg, mon.hr, m.o || (m.ecg ? {} : mon.o)); };
  const hear = id => { const q = CR.dxEx(c, id)[2] || {}, X = S(); if (id === 'lung') { const s = q.s; if (s === 'crep' || s === 'base' || s === 'rll' || s === 'coarse') X.crep(); else if (s === 'wheeze' || s === 'rwheeze') X.whistle(); else { X.breath(1); G.after(.7, () => X.breath(0)); } } else if (id === 'heart') { X.lub(60 / mon.hr); G.after(Math.min(1.1, 60 / mon.hr), () => X.lub(60 / mon.hr)); } else if (id === 'eyes') X.click(); else if (id === 'belly') X.drop(); else if (id === 'limb') X.thwack(); else X.pop(); };
  const look = id => { if (ph !== 'go') return; const wt = c.wait && c.wait[id]; if (wt && !(tests[wt[0]] && tests[wt[0]].ok)) { S().no(); lens = null; return say(wt[1]); } doc = null; lens = { id, t: G.t }; hear(id); if (!seen[id]) { seen[id] = G.t; did('ex', id); } const q = CR.dxEx(c, id); say(q[1], id === 'ask' && c.by && c.by.n !== 'คนไข้' ? c.by : id === 'ask' ? { l: c.look, bg: '#ffffff' } : c.who, { still: id !== 'ask' }); };
  const order = id => {
    if (ph !== 'go') return; const q = tests[id]; if (q && q.ok) { doc = { id, t: G.t }; lens = null; S().draw(); if (!q.seen) { q.seen = 1; did('lab', id); const r = CR.dxLab(c, id); if (r.t && id !== 'lab') say(id === 'ekg' ? 'EKG ออกแล้วค่ะ ' + r.t : r.t, 'ann', { still: 1 }); } return; } if (q) return;
    const h = c.hold && c.hold[id]; if (h && !given[h[0]]) { S().no(); return say(h[1]); } tests[id] = { t: 0, d: set.times && set.times[id] || WAIT[id] }; S().click();
  };
  const ready = id => { const q = tests[id]; q.ok = 1; S().bell(); if (id === 'dtx') { q.seen = 1; did('lab', id); say(`DTX ${CR.dxLab(c, 'dtx').t} ค่ะ`, 'ann', { still: 1 }); } else if (!doc && !lens) say((set.names && set.names[id] || { ekg: 'EKG', us: 'Ultrasound', cxr: 'ฟิล์ม', ct: 'CT', lab: 'ผล lab' }[id]) + (/[a-z0-9]$/i.test(set.names && set.names[id] || '') ? ' ' : '') + 'ออกแล้วค่ะ แตะดูได้เลย', 'ann', { still: 1 }); const s = c.slow && c.slow[id]; if (s) { setMon(s[1]); hurt = .8; S().alarm(); say(s[0], 'ann'); } };
  const treat = (k, x, y) => { if (ph !== 'go' || fly || given[k]) return; doc = null; lens = null; fly = { k, t: 0, x, y }; S().whoosh(); };
  const land = () => {
    const k = fly.k, q = CR.dxTx(c, k); fly = null; given[k] = q.cls; did('tx', k); setMon(q.mon); say(q.say); const X = A ? A.chest[0] : L.cx, Y = A ? A.chest[1] : L.neck;
    if (q.cls === 'n') { S().ok(3 + Object.keys(given).length); G.burst(X, Y, ['#8ff0a8', '#fff', '#ffe27a'], 14, 110); G.buzz(20); if (q.st) Object.assign(st, clone(q.st), q.st.face ? { face: q.st.face } : null); if (!needLeft()) G.after(.9, () => stop(true)); }
    else if (q.cls === 'h') { S().alarm(); S().no(); G.flash('#e8344e', .22); G.kick(7); G.buzz([60, 40, 60]); hurt = 1.6; } else if (q.cls === 'u') { S().drop(); G.puff(X, Y, 5); } else { S().good(); G.puff(X, Y, 3); }
  };
  const stop = ok => {
    if (ph === 'end') return; ph = 'end'; pt = 0; win = ok; if (!drill) sv.set('dxn', sv.get('dxn', 0) + 1); doc = lens = fly = null; res = CR.dxScore(c, log, used(), total()); res.raw = { L: log.map(q => [q.id, q.s]), u: Math.round(used()) };
    if (ok) { Object.assign(st, { shake: 0, sweat: 0, tint: '', q: 0, zz: 0, face: { eyes: 'happy', mouth: 'smile' } }, st.rr > 20 || st.rr < 10 ? { rr: 18, deep: 1 } : null); S().save(2); CR.A.duck(.9, .2); G.flash('#fff6c8', .16); G.burst(L.cx, L.neck, ['#ff7d8c', '#ffcf4a', '#fff', '#8ff0a8', '#7fe0ff'], 34, 190); G.buzz([20, 40, 30]); say(room && !drill ? 'คนไข้ดีขึ้นแล้วค่ะ!' : c.bye, room && !drill ? 'ann' : { l: c.look, bg: '#ffffff' }); }
    else { S().slam(); say('หมดเวลา เดี๋ยวพี่รับช่วงต่อเอง คนไข้ปลอดภัยดี', 'bob', { face: { eyes: 'half' } }); Object.assign(st, { shake: 0, tint: '', q: 0, sweat: 0 }); }
    if (!room) { const b = sv.get('dxb', {}), was = b[c.id] || 0; b[c.id] = Math.max(was, res.pts); sv.set('dxb', b); CR.dxDone(c.id, res.pts); res.best = was < res.pts; res.was = was; }
  };
  const leave = () => { if (sent) return; sent = true; if (arg.done) arg.done(res); else CR.go('dxguess', { id: c.id, done: v => { res.vote = v; CR.go('dxsum', { id: c.id, res, list: arg.list, from: arg.from }, 'cut'); } }, 'cut'); };
  return {
    title: room ? 'Code Rama' : 'เคสปริศนา', stay: !!room, timed: () => !room && (ph === 'go' || ph === 'in'), again: () => () => CR.go('dx', arg), resize: lay, halt() { if (ph !== 'end') stop(false); leave(); },
    update(dt) {
      pt += dt; hurt -= dt; if (ph === 'in' && pt > (room && !drill ? .5 : 1.25)) { ph = 'go'; pt = 0; say(c.say); }
      if (ph === 'go') {
        left = room ? cl(room.left(), 0, total()) : left - dt; note += dt; if (left < 10 && Math.ceil(left) !== beep) { beep = Math.ceil(left); S().beep(.07, 1320); } if (left <= 0) stop(false); if (room && room.cut && room.cut() && !hurry && ph === 'go') { hurry = 1; S().bell(); say(`เพื่อนส่งเกือบหมดแล้ว เหลือ ${Math.ceil(left)} วินาทีค่ะ`, 'ann', { still: 1 }); }
        for (const id in tests) { const q = tests[id]; if (!q.ok && (q.t += dt) >= q.d) ready(id); } if (fly && (fly.t += dt) > .3) land();
        if (!need.some(n => given[n.k]) && note > 1) { note = 0; if (mon.spo2 > 60 && mon.spo2 < 97) mon.spo2 -= .12; if (mon.hr > 90) { mon.hr += .15; wave.hr = mon.hr; } }
        if (lens && G.t - lens.t > 6) lens = null;
        /* the first two patients come with a word from Ann if you get stuck */
        if (!hint && !log.length && pt > 5) { hint = 1; say('แตะป้ายรอบตัวเพื่อตรวจ หรือส่งตรวจข้างล่างไว้ก่อนก็ได้ค่ะ', 'ann', { still: 1 }); } if (hint < 2 && log.length > 3 && !tab && !lens && !doc && G.t - (msg ? msg.since : 0) > 5) { hint = 2; say('รู้แล้วว่าเป็นอะไร กดรักษาได้เลยค่ะ', 'ann', { still: 1 }); }
      }
      if (ph === 'end' && pt > (drill ? 2.6 : room ? 1.9 : win ? 2.9 : 3.2)) leave();
      for (const k of ['hr', 'spo2', 'rr', 't']) show[k] += (mon[k] - show[k]) * Math.min(1, dt * 5); show.bp = mon.bp;
    },
    draw() {
      if (!L) lay(); const W = L.W, H = L.H, s = Object.assign({}, st); if (hurt > 0) { s.face = { eyes: 'pain', mouth: 'grit', brow: 'worry' }; s.shake = Math.max(s.shake || 0, .3); } if (ph === 'end' && win) s.pose = { aL: [.3, .3], aR: [2.2 + Math.sin(G.beat * Math.PI) * .26, .7] };
      CR.place(c.at, L.hz, G.t, ph === 'in' ? 1 : hurt > 0 ? .8 : 0); const drop = ph === 'in' ? cl((pt - .15) / .25) : 1; A = CR.patient({ k: L.k, cx: L.cx, neck: L.neck }, { look: c.look, at: 'resus', bed: { korat: '#c98f3a', lovely: '#b98ad1', labor: '#d9708f' }[c.at] }, Object.assign({ lie: 'bed' }, s), G.t, 0, -(1 - G.ease.in(drop)) * H * .7);
      if (ph === 'go') tags(); if (fly) { const e = G.ease.out(cl(fly.t / .3)), X = fly.x + (A.chest[0] - fly.x) * e, Y = fly.y + (A.chest[1] - fly.y) * e - Math.sin(e * Math.PI) * 20; G.img(CR.tool(set.tx[fly.k].tool), X - 22, Y - 22, { s: 1.5 }); }
      if (lens) window1(); vitals(4, 25, W - 8, 34); head(); if (doc) paper(); else voice(); tray(); if (ph === 'in') splash(); if (ph === 'end') stamp();
    },
    down(x, y) { if (ph === 'in' && pt > .4 && (!room || drill)) pt = 9; else if (ph === 'end' && pt > .8 && (!room || drill)) leave(); else if (doc && y < L.bot) doc = null; else if (lens && y > L.top && y < L.bot) lens = null; },
    key(k) { if (k === 'Tab') { tab = 1 - tab; return true; } return false; },
    get state() { return { ph, left, log, given, tests, seen, look, order, treat: k => treat(k, L.cx, H()), tab: n => { tab = n; }, need, L, res, c, mon }; },
  };
  function H() { return L.bot + 60; }
  function head() {
    const W = L.W, k = cl(left / total()), hot = left < 10; G.rect(0, 0, W, 24, INK); G.rect(0, 20, W, 4, '#0d1030'); G.bar(0, 20, W, 4, k, hot ? '#e8344e' : k < .5 ? '#ffcf4a' : '#4cc86a'); G.rect(0, 24, W, 1, K);
    if (room) { G.txt(drill ? 'ซ้อม' : `${room.k + 1}/${room.n}`, 6, 14, { b: true, c: '#9aa6d6' }); } else G.btn('pause', 3, 0, 21, 16, '', () => { G.wait() || CR.go('title'); }, { skin: 'white', icon: (a, b) => G.icon(ph === 'end' ? 'home' : 'pause', a + 7, b + 4, K) });
    const t = CR.mmss(Math.max(0, Math.ceil(left))), n = `${c.name} ${c.age}`; G.txt(t, W - 27, 14, { al: 'r', b: true, c: hot && G.beat % 1 < .5 ? '#ff6b7a' : '#fff' }); G.txt(n, (W - 28) / 2 + 4, 14, { al: 'c', b: true, c: C.gold, s: fit(n, W - 116) }); G.muteBtn(W - 24, 0);
  }
  function vitals(x, y, w, h) {
    G.box(x, y, w, h, '#10142b', { hi: '#3b4680', lo: '#070914' }); const nw = 116, tw = Math.max(30, w - nw - 6), x0 = x + 3, my = y + h * .6, g = G.g, sweep = (G.t * 30) % tw; let py = null; g.save(); g.beginPath(); g.rect(x0, y + 2, tw, h - 4); g.clip(); for (let i = 0; i < tw; i += 10) G.rect(x0 + i, y + 2, 1, h - 4, '#1a2145'); for (let j = 6; j < h; j += 10) G.rect(x0, y + j, tw, 1, '#1a2145'); g.fillStyle = '#5cf08c';
    for (let i = 0; i < tw; i++) { let back = sweep - i; if (back < 0) back += tw; if (back > tw - 6) { py = null; continue; } const t = G.t - back / 30; let q = wave.seg[0]; for (const m of wave.seg) if (m.t <= t) q = m; const yy = Math.round(my - CR.ECG[q.k](t, q.hr, q.o) * h * .38); if (py === null) py = yy; g.fillRect(x0 + i, Math.min(py, yy), 1, Math.max(1, Math.abs(yy - py))); py = yy; } g.restore();
    const X = x + w - nw, num = (l, v, a, b, r, col) => { G.txt(l, X + a, y + r, { s: G.sm, c: '#7f8ad0' }); G.txt(v, X + b, y + r, { al: 'r', b: true, c: hurt > 0 && G.beat % 1 < .5 ? '#ff6b7a' : col }); }; G.rect(X - 3, y + 3, 1, h - 6, '#2a3266');
    num('HR', String(Math.round(show.hr)), 0, 38, 14, '#5cf08c'); num('O2', String(Math.round(show.spo2)), 41, 77, 14, '#6fd8ff'); num('RR', String(Math.round(show.rr)), 82, 112, 14, '#ffe27a'); num('BP', show.bp, 0, 67, 29, '#ffffff'); num('T', show.t.toFixed(1), 74, 112, 29, '#ffb45a');
  }
  function tags() {
    const w = L.tw, ph2 = L.pitch, h = ph2 - 3, y0 = L.top + Math.max(0, Math.floor((L.sh - ph2 * 4) / 2)) + 1, H0 = A.head, k = L.k, spot = { ask: null, eyes: [H0[0] - 9 * k, H0[1] + 2 * k], lung: [A.chest[0] - 9 * k, A.chest[1] - 2 * k], skin: [A.chest[0] - 21 * k, A.chest[1] + 12 * k], mouth: [H0[0] + 3 * k, H0[1] + 13 * k], heart: [A.chest[0] + 7 * k, A.chest[1] - 1 * k], belly: [A.belly[0] + 5 * k, A.belly[1]], limb: [A.chest[0] + 21 * k, A.chest[1] + 14 * k] };
    for (const [L1, side] of [[EXL, 0], [EXR, 1]]) L1.forEach((id, i) => {
      const x = side ? L.W - w - 3 : 3, y = y0 + i * ph2, p = spot[id], on = seen[id], held = G.held('x' + id) ? 1 : 0; if (p) { const ax = side ? x - 1 : x + w, ay = y + h / 2, n = Math.max(1, Math.round(Math.hypot(p[0] - ax, p[1] - ay) / 3)); for (let j = 0; j <= n; j++) { const X = ax + (p[0] - ax) * j / n, Y = ay + (p[1] - ay) * j / n; G.rect(X, Y + 1, 1, 1, '#14121f66'); G.rect(X, Y, 1, 1, on ? '#ffcf4a' : '#fff'); } if (!on) { const r = 3 + Math.round(G.pump(3, i * .25)); G.disc(p[0], p[1], r, '#14121f'); G.disc(p[0], p[1], r - 1, '#fff'); } else { G.disc(p[0], p[1], 2, K); G.disc(p[0], p[1], 1, '#ffcf4a'); } }
      const q = CR.dxEx(c, id), lab = CR.dxName(c, id), now = lens && lens.id === id; G.box(x, y + held, w, h, now ? '#ffe48a' : on ? PAPER : '#ffffff', { hi: '#fff', lo: on ? '#dccba6' : '#c3cde2', drop: true }); if (on && h > 25) { G.txt(lab, x + w / 2, y + held + 11, { al: 'c', s: G.sm, c: '#8a7a68' }); G.txt(q[0], x + w / 2, y + held + h - 6, { al: 'c', b: true, s: G.sm, c: '#a51f3c' }); }
      /* a short phone has room for one line: what was found, or the name with a tick where all is well */
      else if (on) { const well = q === CR.DXEX[id], t = well ? lab : q[0], X = x + w / 2 - (well ? 5 : 0), Y = y + held + h / 2; G.txt(t, X, Y + 4, { al: 'c', b: true, s: G.sm, c: well ? '#8a7a68' : '#a51f3c' }); if (well) { const a = X + G.tw(t, true, G.sm) / 2 + 3; for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 2], [4, 1], [5, 0], [6, -1]]) G.rect(a + i, Y + j - 1, 1, 2, '#2c8f55'); } }
      else G.txt(lab, x + w / 2, y + held + h / 2 + 4, { al: 'c', b: true, c: K, s: h < 23 ? G.sm : fit(lab, w - 6) }); G.zone('x' + id, x, y, w, h, () => look(id));
    });
  }
  function window1() { const w = Math.min(84, L.W - 2 * L.tw - 18), h = Math.min(Math.round(w * .9), L.sh - 8), t = G.t - lens.t, e = G.calm ? 1 : G.ease.back(cl(t / .16)), x = L.cx - w / 2, y = L.top + 4 + Math.max(0, (L.sh - h - 8) / 3) + (1 - e) * 18; CR.lens(c, lens.id, x, y, w, h, t); }
  function voice() {
    const y = L.bot - L.vh, x = 3, w = L.W - 6, h = L.vh - 1, m = msg; G.box(x, y, w, h, hurt > 0 ? '#a51f3c' : '#232c63', { hi: hurt > 0 ? '#ff8a96' : '#5468c4', lo: '#151b42', drop: true }); if (!m) return; let n = m.still || G.calm ? 1e9 : Math.floor((G.t - m.since) * 60); const talk = n < m.t.length; if (talk && n % 3 === 0 && n !== m.last) S().blip((CR.CAST[m.who] || { v: 480 }).v || 480); m.last = n; CR.mug(m.who, x + 3, y + 2, 26, h - 5, Object.assign({ mouth: talk && Math.floor(G.t * 10) % 2 ? 'o' : 'flat' }, m.face), .56);
    const W = G.wrap(m.t, w - 38, true, G.sm).slice(0, 2); G.lines(W, x + 34, y + (W.length > 1 ? 12 : 18), 12, { s: G.sm, b: true, c: '#fff', cuts: W.map(l => { const s = n >= l.length ? l : l.slice(0, Math.max(0, n)).replace(/[เแโใไ]$/, ''); n -= l.length; return s === l ? undefined : s ? G.tw(s, true, G.sm) : 0; }) });
  }
  function paper() {
    const y = L.top - 1, h = L.bot - y - 3, x = 5, w = L.W - 10, r = CR.dxLab(c, doc.id), T = G.wrap(doc.id === 'lab' ? 'แตะเพื่อปิด' : r.t, w - 8, true, G.sm).slice(0, 2), f = 5 + T.length * 12, hh = h - f; G.box(x - 2, y - 1, w + 4, h + 3, '#ffffff', { drop: true }); CR.doc(c, doc.id, x, y, w, hh, G.t - doc.t); G.rect(x, y + hh, w, 1, K); G.lines(T, L.cx, y + hh + 11, 12, { al: 'c', b: true, c: doc.id === 'lab' ? '#8a7a68' : K, s: G.sm });
  }
  function tray() {
    const { W, H, bot, th } = L, y = bot, tw = (W - 6) / 2; G.rect(0, y, W, th + 9, INK); G.rect(0, y, W, 1, K); if (ph === 'end') return; const fresh = Object.values(tests).some(q => q.ok && !q.seen);
    ['ส่งตรวจ', 'รักษา'].forEach((n, i) => { const x = 3 + i * tw, on = tab === i, h = on ? 19 : 17, call = i && hint === 2 && !on && G.beat % 1 < .6; G.box(x, y + 3, tw - 1, h + 3, on ? PAPER : call ? '#ffcf4a' : '#3a4a86', { hi: on ? '#fff' : '#6477bd' }); G.txt(n, x + tw / 2, y + 16, { al: 'c', b: true, c: on || call ? K : '#fff' }); if (!i && fresh && !on && G.beat % 1 < .6) { G.disc(x + tw - 9, y + 8, 4, K); G.disc(x + tw - 9, y + 8, 3, '#ffcf4a'); } G.zone('tab' + i, x, y, tw, 20, () => { tab = i; doc = null; if (i) hint = 9; }); });
    G.rect(2, y + 21, W - 4, th - 24, K); G.rect(3, y + 21, W - 6, th - 25, PAPER); const x0 = 6, y0 = y + 25, w0 = W - 12, h0 = th - 32;
    if (!tab) { const cw = (w0 - 6) / 3, ch = Math.floor((h0 - 3) / 2); TESTS.forEach((id, i) => tile(id, x0 + (i % 3) * (cw + 3), y0 + Math.floor(i / 3) * (ch + 3), cw, ch)); }
    else { const L2 = set.order, bw = (w0 - 4) / 2, gap = 3, z = G.sm, bh = Math.floor((h0 - gap * 4 - 3) / 5); L2.forEach((k, i) => { const p = set.tx[k], x = x0 + (i % 2) * (bw + 4), yy = y0 + Math.floor(i / 2) * (bh + gap), g = given[k]; if (g || fly && fly.k === k) { G.box(x, yy, bw, bh + 2, g === 'h' ? '#f3c9c9' : g === 'n' ? '#cfeccf' : '#e6dcc6', { e: '#b8ab8e' }); G.txt(p.n, x + bw / 2, yy + bh / 2 + 5, { al: 'c', b: true, s: z, c: g === 'h' ? '#a51f3c' : g === 'n' ? '#1c6a3b' : '#9a8d74' }); } else G.btn('t' + k, x, yy, bw, bh, p.n, () => treat(k, x + bw / 2, yy), { skin: 'white', s: z }); }); }
  }
  function tile(id, x, y, w, h) {
    const q = tests[id], n = CR.dxName(c, id), d = G.held('q' + id) ? 1 : 0, big = G.tw(n, true) <= w - 6, [, nb, nz] = G.tight(n, w - 3), nm = { al: 'c', b: big || nb, s: big ? 1 : nz }; if (!q) { G.box(x, y + d, w, h, '#ffffff', { hi: '#fff', lo: '#c3cde2', drop: true }); G.img(CR.tool(set.icons && set.icons[id] || TOOL[id]), x + w / 2 - 15, y + d + Math.max(0, (h - 46) / 2)); G.txt(n, x + w / 2, y + d + h - 5, Object.assign({ c: K }, nm)); }
    else if (!q.ok) { G.box(x, y, w, h, '#e6dcc6', { e: '#b8ab8e' }); G.txt(n, x + w / 2, y + h / 2 - 2, Object.assign({ c: '#6b5a4a' }, nm)); G.rect(x + 7, y + h / 2 + 6, w - 14, 5, K); G.bar(x + 8, y + h / 2 + 7, w - 16, 3, q.t / q.d, '#4cc86a'); }
    else { const hot = !q.seen && G.beat % 1 < .55; G.box(x, y + d, w, h, hot ? '#ffcf4a' : '#ffffff', { hi: '#fff', lo: '#d6b45a', drop: true }); const X = x + 4, Y = y + d + 4, hh = h - 19; if (!q.seen) G.txt('แตะดูผล', x + w / 2, Y + hh / 2 + 4, { al: 'c', b: true, c: '#a51f3c', s: fit('แตะดูผล', w - 8) }); else if (id === 'dtx') G.txt(String(CR.dxLab(c, 'dtx').t), x + w / 2, Y + hh / 2 + 7, { al: 'c', b: true, s: 1.67, c: '#a51f3c' }); else if (id === 'lab') { const R = CR.slip(c).filter(r => r[2] && !r[3]).slice(0, 3); (R.length ? R : [['ปกติ', '']]).forEach((r, i) => { G.txt(r[0], X, Y + 8 + i * 9, { s: G.sm, c: '#5a668c' }); G.txt(r[1].split(' ')[0], x + w - 4, Y + 8 + i * 9, { al: 'r', b: true, s: G.sm, c: K }); }); } else mini(id, X, Y, w - 8, hh); G.txt(n, x + w / 2, y + d + h - 4, { al: 'c', s: G.sm, c: '#6b5a4a' }); }
    G.zone('q' + id, x, y, w, h, () => order(id));
  }
  function mini(id, x, y, w, h) { const g = G.g; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); if (id === 'ekg') { G.rect(x, y, w, h, '#fff0f0'); const e = CR.DX[c.id].lab && CR.dxLab(c, 'ekg'), k = ['hyper', 'af', 'vt', 'chb'].find(n => e[n]) || 'nsr', o = e.mi ? { st: 1 } : e.hyper ? { q: .62 } : {}; let py = null; for (let i = 0; i < w; i++) { const v = CR.ECG[k](i / w * 2.4, c.vit.hr, o), yy = Math.round(y + h * .62 - v * h * .42); if (py === null) py = yy; G.rect(x + i, Math.min(py, yy), 1, Math.max(1, Math.abs(py - yy)), '#1c1830'); py = yy; } } else CR.doc(c, id, x, y, w, h); g.restore(); }
  function splash() { const a = cl(pt / .14), b = cl((pt - .95) / .25), h = 74, y = L.H * .42 - h / 2, off = (1 - G.ease.out(a)) * -L.W + G.ease.in(b) * L.W; if (room && !drill) return; G.rect(0, y - 3, L.W, h + 6, K); G.rect(off, y, L.W, h, '#e8344e'); G.rect(off, y, L.W, 3, '#ff8a96'); G.rect(off, y + h - 5, L.W, 5, '#a51f3c'); G.txt(c.cc, L.W / 2 - off * .5, y + 38, { al: 'c', b: true, s: G.snug(c.cc, true, L.W - 30, 2.33), c: '#fff', o: K }); G.txt('เพราะอะไร ยังไม่มีใครรู้', L.W / 2 + off * .5, y + 58, { al: 'c', b: true, c: '#ffd6dc' }); }
  function stamp() {
    const t = cl((pt - .1) / .16), y = L.bot; if (win && t > 0) { const s = 3.4 - G.ease.out(t) * 1.07; G.g.save(); G.g.translate(Math.round(L.W * .27), Math.round(L.bot - 50)); G.g.rotate(-.2); G.txt(c.stamp || 'รอด!', 0, 0, { al: 'c', b: true, s, c: '#4cc86a', o: '#fff', sh: K }); G.g.restore(); }
    if (!win) { const t2 = cl(pt / .25), x = L.W + 60 - G.ease.out(t2) * (60 + L.W * .24); CR.doll(G.g, CR.CAST.bob.l, { face: { eyes: 'half', mouth: 'flat' } }, { aL: [1.1 + Math.sin(G.t * 16) * .1, .5], aR: [.3, -1.9] }, x, L.neck + 10, L.k); }
    G.txt(drill ? win ? 'มือพร้อมแล้ว' : 'ไว้ซ้อมใหม่' : room ? 'ส่งแล้ว' : win ? 'คนไข้ดีขึ้นแล้ว' : 'หมดเวลา', L.cx, y + 40, { al: 'c', b: true, s: 1.67, c: win ? '#8ff0a8' : C.gold, o: K }); G.txt(drill ? 'คนต่อไปของจริง' : room ? 'เดี๋ยวบอกหน่อยว่าคิดว่าเป็นอะไร' : 'แตะ ดูเฉลย', L.cx, y + 62, { al: 'c', c: '#fff' });
  }
};

/* ---------- how it went: the diagnosis, the points, what gave it away and the right order ---------- */
/** the pages under a diagnosis. o: y0, y1 = the room there is, tab = 0 points 1 answer, res, drag */
CR.dxAnswer = (c, res, x, y, w, o = {}) => {
  const y0 = y, head = (t, col = '#ffcf4a') => { y += 14; G.txt(t, x, y, { b: true, c: col }); y += 4; }, para = (t, X, W, col, b) => { const L = G.wrap(t, W, b, G.sm); G.lines(L, X, y + 9, 12, { s: G.sm, b, c: col }); y += L.length * 12 + 3 + G.grow(L, 12, { s: G.sm, b }); };
  head('สิ่งที่ชี้'); c.key.forEach((q, i) => { const id = q.split('>')[0], ok = res && res.keys[i] && res.keys[i].ok, r = CR.DXEX[id] ? CR.dxEx(c, id)[1] : id === 'dtx' ? String(CR.dxLab(c, 'dtx').t) : CR.dxLab(c, id).r || CR.dxLab(c, id).t; if (res) { G.disc(x + 4, y + 6, 4, ok ? '#4cc86a' : '#5a668c'); } para(`${CR.dxName(c, id)}: ${r}`, x + (res ? 12 : 0), w - (res ? 12 : 0), ok || !res ? '#ffffff' : '#c3cde2', false); });
  head('ลำดับรักษา'); const T = CR.dxSet(c).tx; CR.dxNeed(c).forEach((n, i) => { const s = res && res.steps.find(q => q.k === n.k); G.txt(String(i + 1), x + 4, y + 10, { al: 'c', b: true, c: s ? s.ok ? '#8ff0a8' : s.got ? '#ffcf4a' : '#ff8a96' : '#fff' }); para(T[n.k].n, x + 12, w - 12, s && !s.got ? '#ff9aa6' : '#ffffff', true); y -= 2; para(n.do, x + 12, w - 12, '#b9c4e4'); });
  if (res && res.harm.length) { head('ทำแล้วแย่ลง', '#ff8a96'); res.harm.forEach(k => { para(`${T[k].n}: ${CR.dxTx(c, k).say}`, x, w, '#ffd6dc'); }); } head('จำไว้'); para(c.tip, x, w, '#ffffff', true); if (!o.short) { para(c.after, x, w, '#b9c4e4'); const tox = CR.toxLine(c.id); if (tox) para(tox, x, w, '#ffe27a'); const nl = CR.NL && !c.own ? CR.NL.of(c.id) : []; if (nl.length) para('หัวข้อสอบ: ' + nl.map(t => t.n).join(', '), x, w, '#8ff0a8'); para('อ้างอิง: ' + c.ref.map(r => r[0]).join(', '), x, w, '#7f8ad0'); } return y - y0 + 6;
};
CR.dxBars = (res, x, y, w) => { [['รักษา', res.tx, 600, '#4cc86a'], ['ตรวจเจอ', res.key, 250, '#6fd8ff'], ['เวลา', res.time, 150, '#ffcf4a']].concat(res.bad ? [['พลาด', -res.bad, 300, '#ff6b7a']] : []).forEach(([n, v, m, c], i) => { const Y = y + i * 13; G.txt(n, x, Y + 8, { s: G.sm, c: '#c3cde2' }); G.rect(x + 44, Y + 2, w - 72, 6, '#0d1030'); G.bar(x + 44, Y + 2, w - 72, 6, cl(Math.abs(v) / m), c); G.txt(String(v), x + w, Y + 9, { al: 'r', b: true, s: G.sm, c: '#fff' }); }); };
/** the diagnosis on its band: the height it takes */
CR.dxBand = (c, y) => { const W = G.W, L = G.wrap(c.dx, W - 16, true, 1).length > 2 ? G.wrap(c.dx, W - 16, true, G.sm) : G.wrap(c.dx, W - 16, true), z = G.wrap(c.dx, W - 16, true).length > 2 ? G.sm : 1, T = G.wrap(c.th, W - 16, false, G.sm), h = L.length * 16 * (z < 1 ? .8 : 1) + T.length * 12 + 12; G.rect(0, y, W, h, '#e8344e'); G.rect(0, y, W, 2, '#ff8a96'); G.rect(0, y + h - 3, W, 3, '#a51f3c'); G.lines(L, W / 2, y + 16, 16 * (z < 1 ? .8 : 1), { al: 'c', b: true, c: '#fff', o: K, s: z }); G.lines(T, W / 2, y + h - 8 - (T.length - 1) * 12, 12, { al: 'c', c: '#ffe3e6', s: G.sm }); return h; };
/** hw = what the buttons do when this patient is homework (js/hw.js): {next, nextName, again, all, note}. from = 'nl' when the page of exam headings sent us here (js/exam.js) */
CR.scenes.dxsum = ({ id, res, list, hw, from }) => {
  if (from === 'nl') hw = { next: CR.nlNext, nextName: 'สุ่มคนต่อไป', again: () => CR.go('dx', { id, from }), all: () => CR.go('nl'), allName: 'ดูหัวข้อ' };
  const c = CR.DX[id], since = G.t, L = list || CR.dxSet(c).ids, i = L.indexOf(id), next = L.slice(i + 1).concat(L.slice(0, i)).find(q => !(sv.get('dxb', {})[q] >= 0)) || L[(i + 1) % L.length]; let off = 0, full = 0, drag = null, view = 0, said = 0; CR.A.music('dawn', 2);
  return {
    title: c.dx, list: true, down(x, y) { drag = { y, off }; }, move(x, y) { if (drag) off = cl(drag.off + y - drag.y, Math.min(0, view - full), 0); }, up() { drag = null; }, drop() { drag = null; },
    draw() {
      const W = G.W, H = G.H, e = CR.steps(since), by = H - 72, h0 = 25; G.rect(0, 0, W, H, '#1b2150'); const bh = CR.dxBand(c, h0), y1 = h0 + bh + 5; if (!said && G.t - since > .1) { said = 1; S().stamp(); G.kick(3); }
      G.box(6, y1, 46, 52, '#a9d8d6', { hi: '#d8f4f2' }); G.g.save(); G.g.beginPath(); G.g.rect(7, y1 + 1, 44, 50); G.g.clip(); CR.bust(G.g, c.look, { face: { eyes: res.done ? 'happy' : 'open', mouth: 'smile' } }, 7, y1 + 1, 44, 50, .9); G.g.restore(); const n = Math.round(res.pts * G.ease.out(cl((G.t - since) / .7))); G.txt(String(n), 60, y1 + 22, { b: true, s: 1.67, c: C.gold, o: K }); G.txt('จาก 1000', 62 + G.tw(String(n), true, 1.67), y1 + 21, { s: G.sm, c: '#c3cde2' }); if (res.best && res.was) CR.tag('ดีกว่าเดิม', W - 6, y1 + 6, { al: 'r', s: G.sm }); CR.dxBars(res, 60, y1 + 27, W - 68);
      let y2 = y1 + (res.bad ? 82 : 70); if (res.vote) { const v = res.vote, t = `${v.ok ? 'ทายถูก' : 'ทายว่า'} ${v.n}`; G.rect(0, y2, W, 17, v.ok ? '#1c6a3b' : '#6a2438'); G.txt(t, 8, y2 + 12, { b: true, s: G.sm, c: '#fff' }); y2 += 19; }
      view = by - y2 - 2; const g = G.g; g.save(); g.beginPath(); g.rect(0, y2, W, view); g.clip(); const told = hw && hw.note ? CR.roomUi.noted(hw.note, 6, y2 + 2 + off, W - 12) : 0; full = told + CR.dxAnswer(c, res, 8, y2 + told + off, W - 16); g.restore(); if (full > view + 4) { const k = view / full; G.rect(W - 4, y2, 2, view, '#2b336c'); G.rect(W - 4, y2 - off * k, 2, view * k, '#ffcf4a'); if (off === 0 && G.beat % 2 < 1) G.txt('v', W - 12, by - 6, { al: 'c', b: true, c: C.gold, o: K }); }
      G.rect(0, by, W, 80, INK); G.rect(0, by, W, 1, K); const half = (W - 22) / 2; G.btn('next', 8, by + 6, W - 16, 28, hw ? hw.nextName : 'คนต่อไป', () => hw ? hw.next() : CR.go('dx', { id: next, list }), { main: true, pulse: true, skin: 'red' }); G.btn('re', 8, by + 42, half, 22, 'ลองอีกที', () => hw ? hw.again() : CR.go('dx', { id, list }), { skin: 'white', b: false }); G.btn('all', 14 + half, by + 42, half, 22, hw && hw.allName || 'เลือกคนไข้', () => hw ? hw.all() : CR.go('dxlist'), { skin: 'white', b: false }); void e;
      G.rect(0, 0, W, 24, INK); G.rect(0, 24, W, 1, K); G.ibtn('home', 'home', 4, 3, () => CR.go('title')); G.txt(`${c.name} ${c.age}`, W / 2, 17, { al: 'c', b: true, c: '#fff' }); if (!c.own) G.ibtn('share', 'share', W - 50, 3, () => CR.dxShare(c, res)); G.muteBtn(W - 25, 3);
    },
  };
};
/** a card that asks a friend the same question, without the answer */
CR.dxShare = (c, res) => CR.share({ file: 'coderama-case', linkFirst: 1, how: 'ท้าเพื่อนให้คิด', text: `${c.name} ${c.age} มาด้วย${c.cc} ใครรู้ว่าเป็นอะไร${res ? ` เราได้ ${res.pts}` : ''}`, link: CR.link('?dx=' + c.id), draw: () => { const L = { k: 1.05, cx: 90, neck: 150 }; CR.place(c.at, 132, 0, 0); CR.patient(L, { look: c.look, at: 'resus' }, Object.assign({ lie: 'bed' }, clone(c.st)), .4); G.rect(0, 0, 180, 24, INK); CR.plate('มาด้วย' + c.cc, 90, 46, { bg: '#e8344e', hi: '#ff8a96', lo: '#a51f3c', c: '#fff' }); G.txt('เพราะอะไร', 90, 88, { al: 'c', b: true, s: 2, c: C.gold, o: K, sh: K }); G.rect(0, 226, 180, 94, INK); G.rect(0, 226, 180, 2, '#5468c4'); const v = c.vit; [['HR', v.hr], ['O2', v.spo2], ['BP', v.bp], ['RR', v.rr], ['T', v.t]].forEach(([a, b], i) => { const x = [8, 44, 78, 124, 152][i]; G.txt(a, x, 239, { s: G.sm, c: '#7f8ad0' }); G.txt(String(b), x, 252, { b: true, c: '#fff', s: 1 }); }); G.txt(CR.SITE.name, 90, 270, { al: 'c', b: true, c: '#fff' }); if (res) CR.plate(`เราได้ ${res.pts}`, 90, 196, { bg: '#fff', hi: '#fff', lo: '#c3cde2' }); } });

/* ---------- all of them, and how far you got ---------- */
CR.scenes.dxlist = () => {
  const since = G.t, due = CR.dxDue(); let off = 0, view = 1, full = 1, drag = null, moved = 0; CR.A.music('story', 2);
  return {
    title: 'เคสปริศนา', list: true, down(x, y) { drag = { y, off }; moved = 0; }, move(x, y) { if (drag) { moved = Math.max(moved, Math.abs(y - drag.y)); off = cl(drag.off + y - drag.y, Math.min(0, view - full), 0); } }, up(x, y) { const d = drag; drag = null; if (d && moved < 6) { const h = hits.find(q => x >= q[0] && x < q[0] + q[2] && y >= q[1] && y < q[1] + q[3] && y > 58 && y < G.H - 38); if (h) { S().tap(); CR.go('dx', { id: h[4] }); } } }, drop() { drag = null; },
    draw() {
      const W = G.W, H = G.H, b = sv.get('dxb', {}), n = CR.DXORDER.filter(id => id in b).length; G.rect(0, 0, W, H, '#232c63'); hits = []; const cw = (W - 12 - 4 * 4) / 5, ch = Math.round(cw * 1.12), y0 = 62; let y = y0 + off; view = H - y0 - 36; const g = G.g; g.save(); g.beginPath(); g.rect(0, y0 - 2, W, view + 2); g.clip();
      for (const s of CR.DXSET) { G.txt(s.n, 7, y + 14, { b: true, s: 1.33, c: C.gold }); G.txt(s.sub.replace(/^.* 5 คน /, ''), 13 + G.tw(s.n, true, 1.33), y + 13, { s: G.sm, c: '#c3cde2' }); y += 20; s.ids.forEach((id, i) => { const c = CR.DX[id], x = 6 + i * (cw + 4), on = id in b; hits.push([x, y, cw, ch, id]); G.box(x, y, cw, ch, on ? '#a9d8d6' : '#3a4a86', { hi: on ? '#d8f4f2' : '#6477bd', lo: on ? '#7ab8b0' : '#232d57', drop: true }); g.save(); g.beginPath(); g.rect(x + 1, y + 1, cw - 2, ch - 2); g.clip(); CR.bust(g, c.look, { face: on ? { eyes: 'happy', mouth: 'smile' } : (c.st || {}).face, tint: on ? '' : c.st.tint, q: c.st.q }, x + 1, y + 1, cw - 2, ch - 2, Math.round(cw / 50 * 20) / 20); if (!on) { g.globalAlpha = .45; G.rect(x, y, cw, ch, '#1a1f4e'); g.globalAlpha = 1; } g.restore(); if (on) CR.tag(String(b[id]), x + cw / 2, y + ch - 9, { al: 'c', s: G.sm, bg: b[id] >= 800 ? '#8ff0a8' : '#fff' }); else G.txt('?', x + cw / 2, y + ch / 2 + 9, { al: 'c', b: true, s: 2, c: '#fff', o: K }); }); y += ch + 14; }
      full = y - y0 - off; g.restore(); G.rect(0, H - 36, W, 45, INK); G.rect(0, H - 36, W, 1, K); const dw = due.length ? (W - 22) * .56 : 0; if (dw) G.btn('due', 8, H - 31, dw, 24, `ทบทวน ${due.length} คน`, () => CR.go('dx', { id: due[0], list: due.length > 1 ? due : undefined }), { main: true, skin: 'gold' }); G.btn('nl', dw ? 14 + dw : 8, H - 31, dw ? W - 22 - dw : W - 16, 24, dw ? 'ซ้อมสอบ' : 'ซ้อมสอบตามหัวข้อแพทยสภา', () => CR.go('nl'), { skin: 'white' }); G.rect(0, 0, W, 24, INK); G.rect(0, 24, W, 1, K); G.ibtn('home', 'home', 4, 3, () => CR.go('title')); G.txt('เคสปริศนา', W / 2, 17, { al: 'c', b: true, c: C.gold }); G.muteBtn(W - 25, 3); G.rect(0, 25, W, 33, '#1b2150'); G.rect(0, 58, W, 1, K); G.txt('ไม่มีใครบอกว่าเป็นอะไร ตรวจเองทุกอย่าง', W / 2, 39, { al: 'c', b: true, c: '#fff', s: fit('ไม่มีใครบอกว่าเป็นอะไร ตรวจเองทุกอย่าง', W - 12) }); G.txt(`ไขแล้ว ${n} จาก ${CR.DXORDER.length} คน`, W / 2, 52, { al: 'c', s: G.sm, c: '#c3cde2' }); void since;
    },
  };
};
let hits = [];
})();
