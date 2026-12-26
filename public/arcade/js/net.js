/* The line to the office (api/index.php): my card, tonight's runs, the boards, and whoever else is up.
   Nothing about a player leaves the phone before they have made a card. A run that cannot be sent waits here and goes out with the next one: the
   office still takes last night's. With no office at all (another host, no signal, claude.ai) every game works as before, only the boards stay shut. */
(() => {
const WM = window.WM, S = WM.save, API = 'api/index.php', ONCE = { yon: 1, rd: 1 };
/* on: there may be an office here. ok: the last call got through. hi: what the office said about tonight. ans: how my last run of each game did */
const N = WM.net = { on: /^https?:$/.test(location.protocol) && !window.claude, ok: null, hi: null, ans: {}, busy: false };
const bad = (no, code = 0) => Object.assign(new Error(no), { no, code });
const ask = async (query, body) => {
  if (!N.on) throw bad('shut'); const stop = new AbortController(), bell = setTimeout(() => stop.abort(), 9000), head = {}, k = S.get('key'); let r = null, j = null; if (body) { head['Content-Type'] = 'application/json'; if (k) head['X-Wen'] = k; }
  try { r = await fetch(API + (query ? '?' + query : ''), { method: body ? 'POST' : 'GET', headers: head, body: body && JSON.stringify(body), signal: stop.signal }); j = await r.json(); } catch (_) {} finally { clearTimeout(bell); }
  if (!j || typeof j !== 'object') { N.ok = false; throw bad('net', r ? r.status : 0); } N.ok = j.no !== 'busy' && j.no !== 'closed'; if (j.no) throw bad(j.no, r.status); return j;
};
N.ask = q => ask(q);
/** N.post('guess', {h, w}) -> the answer. Throws an error with .no, the office's one word for what went wrong ('net': nobody picked up) */
const post = N.post = (a, more) => ask('', Object.assign({ a }, more)).catch(e => { if (e.no === 'card') forget(); throw e; });
/** N.look('b=yon&s=n', 15): what is known about it right now, for pages that draw themselves again and again: { v: the answer, no: what went wrong, busy }.
    It asks by itself when the answer is older than that. after = a moment (ms) the answer has to be newer than. '@code' asks for a gang */
const shelf = new Map();
N.look = (q, secs = 15, after = 0) => {
  let e = shelf.get(q); const now = Date.now(); if (!e) shelf.set(q, e = { at: 0, tried: 0, v: null, no: '', busy: false });
  if (N.on && !e.busy && now - e.tried > (e.no ? 7000 : 900) && (now - e.at > secs * 1000 || e.at < after)) { e.busy = true; e.tried = now; (q[0] === '@' ? ask('', { a: 'gang', do: 'see', code: q.slice(1) }) : ask(q + (e.at && e.at < after || after > now - 9000 ? '&x=1' : ''))).then(v => { e.v = v; e.no = ''; e.at = now; }, x => { e.no = x.no; e.gone = x.code === 404; }).then(() => { e.busy = false; }); }
  return e;
};

/** put an answer on the shelf that came with something else */
N.keep = (q, v) => shelf.set(q, { at: Date.now(), tried: Date.now(), v, no: '', busy: false });

/* ---------- my card ---------- */
const CARD = m => ({ name: m.name || '', org: m.org || '', yr: m.yr || 0, look: m.look }), mine = () => S.get('me') || null;
/** who I am, or null. A card counts from the moment it has a name and a place. One from before names had to be typed, or whose name was taken down,
    goes through the form on #me again and keeps its fish. No .id yet: the card is made but the office has not seen it */
N.me = () => { const m = mine(); return m && m.name && m.org ? m : null; };
/* what the office says about me. A change that it has not heard of yet stays as it is */
const learn = m => S.set('me', Object.assign({}, mine(), m, S.get('edit') && mine() ? CARD(mine()) : {}));
/* the office does not know this card any more: it was deleted on another phone. Its looks stay, in case somebody wants to start again */
const forget = () => { const m = mine(); if (m) S.set('draft', CARD(m)); S.set('key', null); S.set('me', null); N.hi = null; };
/** a new card, or a change to it. It counts at once; the office hears of it as soon as there is a line */
N.put = c => { const c0 = S.get('chapo'); S.set('me', Object.assign({ fish: 0, streak: 0, spec: c0 ? c0.id : '' }, mine(), CARD(c))); S.set('edit', 1); S.set('draft', null); return N.sync(true); };
N.bye = async () => { const m = mine(); if (m && m.id) await post('bye'); forget(); S.set('draft', null); S.set('out', {}); N.ans = {}; };
/** a name that has no place on a board: this phone does not show it any more, and the office counts how many others think so */
N.tell = p => { S.set('hush', (S.get('hush') || []).filter(k => k !== p.id).concat(p.id).slice(-200)); if (mine() && mine().id) post('flag', { p: p.id }).catch(() => {}); };
/** the same card on this phone. Whatever was here before is replaced */
N.take = async code => { const a = await post('take', { code }); S.set('key', a.key); S.set('me', a.me); S.set('edit', 0); S.set('draft', null); N.hi = null; N.ans = {}; return N.sync(true); };

/* ---------- finished runs ---------- */
const out = () => S.get('out') || {};
/** WM.net.run('yon', {n, t, tape}): n = how many, t = tenths of a second. Kept on the phone until there is a card and a line */
N.run = (g, r) => {
  const d = WM.day(), L = Object.assign({}, out()), k = g + '.' + (r.night || d), was = L[k]; if (g === 'chapo' && mine()) S.set('me', Object.assign({}, mine(), { spec: r.spec })); if (!was || g === 'chapo' || !ONCE[g] && (r.n > was.n || r.n === was.n && r.t < was.t)) L[k] = Object.assign({ g, night: d }, r);
  for (const q in L) if (L[q].night < d - 1) delete L[q]; S.set('out', L); delete N.ans[g]; WM.stamp && WM.stamp(g); if (mine()) N.sync(true);
};
/* what was played tonight before the boards existed */
const early = () => {
  const d = WM.day(), L = Object.assign({}, out()), y = S.get('yon'), r = S.get('rd'), c = S.get('chapo'), add = (g, n, t, more) => { if (!L[g + '.' + d]) L[g + '.' + d] = Object.assign({ g, night: d, n, t }, more); };
  if (y && y.day === d && y.marks) { const n = y.marks.filter(m => m === 1).length; add('yon', n, Math.max(n * 5, y.secs * 10)); } if (r && r.day === d) add('rd', r.pts, Math.max(r.pts, r.secs * 10)); if (c && c.day === d) add('chapo', Object.keys(S.get('cats', {})).length || 1, 0, { spec: c.id }); S.set('out', L);
};
/** how I stand in a game: {rank, of, got: fish, night, at}, or null while the office has not said */
N.stand = g => { const a = N.ans[g], h = N.hi, m = h && h.night === WM.day() && h.mine && h.mine[g] && h.mine[g].n; return a ? { rank: a.rank, of: a.of, got: a.fish.got, night: a.night, at: a.at } : m ? { rank: m.rank, of: m.of, got: 0, night: h.night, at: 0 } : null; };
/** is a run of this game still waiting to be sent? */
N.due = g => Object.values(out()).some(r => r.g === g);
const flush = async () => {
  for (let i = 0; i < 20; i++) {
    const k = Object.keys(out())[0]; if (!k) return; const r = out()[k]; let a = null; try { a = await post('run', r); } catch (e) { if (!e.code || e.code >= 500 || e.no === 'slow' || e.no === 'card') throw e; }   // anything else: the office will never take this one
    const L = Object.assign({}, out()); if (L[k] && L[k].n === r.n && L[k].t === r.t) { delete L[k]; S.set('out', L); } if (!a) continue;
    const m = mine() || {}, was = m.fish || 0; N.ans[r.g] = Object.assign(a, { night: r.night, at: Date.now(), my: { n: r.n, t: r.t } }); learn({ fish: a.fish.all, streak: a.streak }); if (r.g === 'chapo') learn({ spec: r.spec }); if (N.hi) { N.hi.stamps = a.stamps; N.hi.mine = N.hi.mine || {}; if (r.night === N.hi.night && N.me()) (N.hi.mine[r.g] = N.hi.mine[r.g] || {}).n = { a: a.a, b: a.b, t: a.t, rank: a.rank, of: a.of }; } N.won && N.won(was, a.fish.all, a);
  }
};

/** fish that did not come with a run */
N.earn = n => learn({ fish: ((mine() || {}).fish || 0) + n });
/** the answer to a friend's challenge: {to, g, night, n, t}. Waits for a card like everything else */
N.reply = r => { if (!N.on) return; const L = (S.get('answers') || []).filter(q => !(q.to === r.to && q.g === r.g && q.night === r.night)); S.set('answers', L.concat(r).slice(-12)); if (mine()) N.sync(true); };
const answer = async () => { for (let i = 0; i < 12; i++) { const L = S.get('answers') || []; if (!L.length) return; let a = null; try { a = await post('reply', L[0]); } catch (e) { if (!e.code || e.code >= 500 || e.no === 'slow' || e.no === 'card') throw e; } S.set('answers', (S.get('answers') || []).slice(1)); if (a && a.fish) { N.earn(a.fish); N.gift && N.gift(a.fish); } } };

/* ---------- everything that is due, one thing after the other ---------- */
const hello = async force => {
  if (!force && N.hi && Date.now() - N.hi.at < 40000) return; const a = await post('hi'); if (!(a.now > 0)) throw bad('net'); a.at = Date.now(); const off = a.now * 1000 - Date.now(); WM.skew = Math.abs(off) > 9e4 ? off : 0;   // a phone with a wrong clock still plays the right night
  N.hi = a; const m = mine(); if (a.me && m && m.id === a.me.id) { const k = (a.me.pals || 0) - (m.pals || 0); if (k > 0 && N.friend) N.friend(k, !m.pals, m.look); if (a.me.fish > (m.fish || 0) && N.won) N.won(m.fish || 0, a.me.fish); } if (a.me) learn(a.me); else if (m && m.id) forget(); nameless(m && m.name); if (a.news && a.news.length && N.news) N.news(a.news);
};
/* a card without a name is on no board, so its cat asks for one. That it never had a name is said once a visit, and not to somebody who is at it.
   was = there was a name, and the office will not have it */
let told = false; const nameless = was => {
  const at = WM.G.name; if (!mine() || N.me() || !was && (told || at === 'me')) return; told = true;
  WM.toast((was ? 'ชื่อนั้นใช้ไม่ได้นะ' : 'ยังไม่มีชื่อเลย') + (at === 'me' ? '\nลองชื่ออื่นดู' : '\nแตะ ทำบัตรแมว'), { head: WM.headOf(mine().look, { eyes: 'side', mouth: 'flat' }), till: () => at !== 'me' && WM.G.name === 'me' });
};
let job = null, wait = 0, tries = 0;
const work = async force => {
  if (!N.on || !force && Date.now() < wait) return false; N.busy = true;
  try {
    const m = mine(); if (m && !m.id) { const a = await post('join', Object.assign(CARD(m), { spec: m.spec || '', ref: S.get('ref') || '' })); if (a.key) S.set('key', a.key); S.set('me', Object.assign({}, m, a.me)); if (a.bad) nameless(1); S.set('edit', 0); S.set('ref', ''); early(); }
    else if (m && S.get('edit')) { S.set('edit', 0); try { const a = await post('save', CARD(m)); learn(a.me); if (a.bad) nameless(1); } catch (e) { S.set('edit', 1); throw e; } }
    if (mine() && Object.keys(out()).length) { await flush(); force = true; } if (mine() && (S.get('answers') || []).length) { await answer(); force = true; } await hello(force); tries = wait = 0; return true;
  } catch (e) { tries++; wait = Date.now() + Math.min(300, 8 * 2 ** tries) * 1000; return false; } finally { N.busy = false; }
};
/** send what is waiting and ask how the night is going. Calls that come while it works share the same trip, and a run that came in meanwhile gets one of its own */
N.sync = force => { if (!job) return job = work(force).finally(() => { job = null; }); return !force ? job : job.then(() => job || (Object.keys(out()).length && mine() || (S.get('answers') || []).length && mine() || S.get('edit') || mine() && !mine().id ? N.sync(true) : true)); };
document.addEventListener('visibilitychange', () => { if (!document.hidden && N.hi && Date.now() - N.hi.at > 6e4) N.sync(); });
addEventListener('online', () => { wait = 0; N.sync(); });
})();
