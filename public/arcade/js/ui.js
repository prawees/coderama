/* Pieces every game shares: Nurse Ann's dialog box, the shift clock, and the share sheet. */
(() => {
const WM = window.WM, G = WM.G, C = G.C;

/** the hospital floor: pale blue tiles with a wax shine */
WM.floor = (x, y, w, h) => { G.rect(x, y, w, h, C.floor); for (let i = Math.floor(x / 20) * 20; i < x + w; i += 20) G.rect(i, y, 1, h, C.line); for (let j = Math.floor(y / 20) * 20; j < y + h; j += 20) { if (j >= y) G.rect(x, j, w, 1, C.line); for (let i = Math.floor(x / 20) * 20; i < x + w; i += 20) if (((i + j) / 20) % 3 === 0 && j >= y) { G.rect(i + 4, j + 5, 7, 1, C.shine); G.rect(i + 4, j + 7, 3, 1, C.shine); } } };

/** how tall the dialog box for this text will be */
WM.talkH = text => Math.max(54, G.wrap(text, G.W - 74).length * 17 + 24);
/** Code Rama style dialog: portrait, name tag, typed text. who: 'ann' | 'bob' | a cat canvas (46x46) */
WM.talk = (who, name, text, y, o = {}) => {
  const w = G.W - 12, L = G.wrap(text, w - 62), h = WM.talkH(text); y = Math.round(o.bottom ? y - h : y);
  G.box(6, y, w, h, '#26315f', { hi: '#5d70b8', lo: '#1b2347', drop: true }); G.box(11, y + 5, 46, h - 10, '#a9c6ee');
  const g = G.g; g.save(); g.beginPath(); g.rect(13, y + 7, 42, h - 14); g.clip();
  if (who === 'ann' || who === 'bob') { const n = o.since === undefined ? 99 : (G.t - o.since) * 45, talk = n < text.length && Math.floor(G.t * 9) % 2; G.person(who === 'ann' ? 10 + (talk ? 1 : 0) : 0, 10, y + 5 + (talk ? 1 : 0) + Math.max(0, (h - 62) / 2), { s: 2 }); } else G.img(who, 11, y + h - 51);
  g.restore(); G.txt(name, 63, y + 15, { b: true, c: '#ffd24a' });
  let left = o.since === undefined || G.calm ? 1e9 : Math.floor((G.t - o.since) * 45); G.lines(L, 63, y + 32, 17, { c: '#fff', cuts: L.map(l => { const s = left >= l.length ? l : clean(l.slice(0, Math.max(0, left))); left -= l.length; return s === l ? undefined : s ? G.tw(s) : 0; }) });
  return h;
};
/* never show half a Thai syllable while typing */
const clean = s => s.replace(/[เแโใไ]$/, '');

/** time left until the next shift */
WM.next = () => { const s = 86400 - Math.floor((WM.now() + 7 * 36e5) / 1000) % 86400, h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? `${h} ชม. ${m} นาที` : `${Math.max(1, m)} นาที`; };
/** nights in a row with at least one finished game ('any'), or with this one. A shift counts for the day it began, so finishing after midnight does not break the chain */
WM.streak = k => { const s = WM.save.get('st_' + k, { d: 0, n: 0 }), d = WM.day(); return s.d >= d - 1 ? s.n : 0; };
WM.played = (g, d = WM.day()) => { for (const k of [g, 'any']) { const s = WM.save.get('st_' + k, { d: 0, n: 0 }); if (d > s.d) WM.save.set('st_' + k, { d, n: s.d === d - 1 ? s.n + 1 : 1 }); } };
/** where the game lives. `url` is the same address in the ASCII spelling, because many chat apps do not turn Thai letters into a link */
WM.SITE = { name: 'เวรแมว.coderama.online', url: 'https://xn--y3cdlc5ji.coderama.online/' };
/** link to one game: WM.link('yon') */
WM.link = h => WM.SITE.url + (h ? '#' + h : '');
WM.say = t => { const l = document.getElementById('live'); if (l && l.textContent !== t) l.textContent = t; };
/** A result page comes in one thing after the other, so there is time to read each. at = WM.steps(since): at(d) is how far the thing that starts
    d seconds in has come, 0 to 1. WM.rise lifts it into its place. A tap shows the whole page: the scenes then set `since` far back */
WM.steps = since => (d, len = .28) => G.calm ? 1 : G.cl((G.t - since - d) / len);
WM.rise = (q, fn, up = 26) => { if (q <= 0) return; if (q >= 1) fn(); else G.shift(0, (1 - G.ease.back(q)) * up, fn); };
/** two colours side by side, with a slanted seam */
WM.halves = (a, b) => { G.rect(-9, -9, G.W + 18, G.H + 18, a); for (let y = -9; y < G.H + 9; y += 8) G.rect(G.W / 2 + Math.round((G.H / 2 - y) / 8), y, G.W, 8, b); };
/** room that a big command word needs below its line: ุ and ู hang seven pixels down, times the size of the word */
WM.hang = (word, k) => /[\u0e38\u0e39]/.test(word) ? k * 7 - 12 : 0;
/** how long it takes to find a short line and read it, in seconds. Thai readers manage about 17 letters a second, and the marks above and below them cost nothing */
WM.readTime = s => .45 + String(s).replace(/[\u0e31\u0e34-\u0e3a\u0e47-\u0e4e\s]/g, '').length / 17;
/** a name cut to w pixels at size k, with … at the end: never between a letter and its marks, never right after a vowel that belongs to the next letter */
WM.cut = (s, w, k = 1) => { if (G.tw(s, 1, k) <= w) return s; let n = s.length; while (--n > 1 && (/[\u0e30-\u0e3a\u0e45-\u0e4e]/.test(s[n]) || /[\u0e40-\u0e44\s._-]/.test(s[n - 1]) || G.tw(s.slice(0, n) + '…', 1, k) > w)); return s.slice(0, n) + '…'; };
/** a sentence that ends in the address, which gets a line of its own and is never broken in two */
WM.where = (t, y, c = '#fff') => { const n = WM.SITE.name, x = G.W / 2, L = G.wrap(t, G.W - 30, 1), o = { al: 'c', b: true, c }; G.lines(L, x, y, 18, o); G.txt(n, x, y + L.length * 18, Object.assign({ s: G.tw(n, 1) <= G.W - 20 ? 1 : G.sm }, o)); };
/** a player's name for a spot w pixels wide: [text, size]. It gets smaller before it loses letters, and a typed name is never swapped for another one.
    most: the size to try first. a and z: what stands before and after it in the same line */
WM.fitName = (p, w, most = 1, a = '', z = '') => { const ks = most > G.sm ? [most, G.sm] : [most], full = WM.nameOf(p), nick = WM.shortOf(p); for (const s of full === nick ? [full] : [full, nick]) for (const k of ks) if (G.tw(a + s + z, 1, k) <= w) return [a + s + z, k]; const k = ks.pop(); return [a + WM.cut(nick, w - G.tw(a + z, 1, k), k) + z, k]; };
/** a name in the middle of a Thai sentence, w pixels at most. Latin letters and numbers get a space on both sides */
WM.callOf = (p, w = 66) => { const s = WM.cut(WM.shortOf(p) || 'เพื่อน', w); return (/^[\u0e00-\u0e7f]/.test(s) ? '' : ' ') + s + (/[\u0e00-\u0e7f]$/.test(s) ? '' : ' '); };
/** a list that follows the finger and glides on after it. The scene hands over its touches: down, move, and up, which says whether it was a tap.
    step(dt, room, len) every frame: room = how much of it can be seen, len = how long it is */
WM.scroller = () => {
  let y0 = 0, a0 = 0, far = 0, on = false, max = 0; const s = {
    at: 0, v: 0, down: (x, y) => { on = true; y0 = y; a0 = s.at; far = 0; s.v = 0; }, move: (x, y) => { if (!on) return; far = Math.max(far, Math.abs(y - y0)); const to = a0 + y0 - y; s.at = to < 0 ? to * .35 : to > max ? max + (to - max) * .35 : to; },
    up: (x, y, vx, vy) => { if (!on) return false; on = false; if (far < 5) return true; s.v = G.cl(-vy, -900, 900); return false; }, drop: () => { on = false; }, wheel: d => { s.at = G.cl(s.at + d, 0, max); s.v = 0; },
    step: (dt, room, len) => { max = Math.max(0, len - room); if (on) return; if (s.at < 0 || s.at > max) { const to = s.at < 0 ? 0 : max; s.v = 0; s.at += (to - s.at) * Math.min(1, dt * 14); if (Math.abs(to - s.at) < .3) s.at = to; } else if (s.v) { s.at += s.v * dt; s.v *= Math.pow(.05, dt); if (Math.abs(s.v) < 6) s.v = 0; } },
    get max() { return max; }, get held() { return on && far >= 5; },
    /** the thin bar at the side, while there is more to see */
    bar: (x, y, h) => { if (max < 1) return; const k = h / (h + max), bh = Math.max(12, h * k); G.rect(x, y, 2, h, 'rgba(18,20,42,.25)'); G.rect(x, y + (h - bh) * G.cl(s.at / max), 2, bh, 'rgba(255,255,255,.75)'); },
  }; return s;
};
/** draw only inside this part of the page */
/** the first row of a drawn cat that has something in it: hats differ a lot in height */
const tops = new WeakMap(); WM.topOf = c => { if (tops.has(c)) return tops.get(c); let y = 0; try { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; while (y < c.height - 1 && !Array.from({ length: c.width }, (_, x) => d[(y * c.width + x) * 4 + 3]).some(Boolean)) y++; } catch (_) { y = 6; } tops.set(c, y); return y; };
WM.inside = (x, y, w, h, fn) => { const q = G.g; q.save(); q.beginPath(); q.rect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); q.clip(); try { fn(); } finally { q.restore(); } };
/** page dimmer behind panels */
WM.dim = a => { G.g.globalAlpha = a; G.rect(-9, -9, G.W + 18, G.H + 18, '#12142a'); G.g.globalAlpha = 1; };

/* ---------- share card: drawn as 180x320 game pixels, 6 real pixels each: a 1080x1920 PNG, the size of an Instagram story ----------
   Instagram covers the top and bottom of a story with its own buttons, and crops a post to 4:5. Both leave y=48 to 272 alone,
   so the name, the result and the address sit in there. Games draw between y=68 and y=249. The rest is decoration. */
WM.cardFrame = (name, tint, crowd) => {
  if (Array.isArray(tint)) WM.halves(...tint); else G.rect(0, 0, 180, 320, tint); for (let y = -20; y < 340; y += 24) for (let x = -20; x < 200; x += 24) paw(x + ((y / 24 & 1) ? 12 : 0), y, 'rgba(255,255,255,.07)');
  for (let i = 0; i < 9; i++) { const c = i % 2 ? '#fff' : C.red, x = i * 20; G.rect(x, 0, 20, 24, c); G.rect(x + 1, 24, 18, 2, c); G.rect(x + 3, 26, 14, 1, c); G.rect(x, 0, 20, 3, i % 2 ? '#d5dcee' : C.red2); }
  const w = G.tw(name, 1) + 22; G.box(90 - w / 2, 45, w, 21, C.gold, { hi: '#fff0b3', lo: '#d6931c', drop: true }); G.txt(name, 90, 60, { al: 'c', b: true, c: K });
  WM.floor(0, 288, 180, 32); G.rect(0, 287, 180, 1, K); crowd.slice(0, 4).forEach((c, i) => G.img(WM.cat(Object.assign({ pose: 'head' }, c)), i * 45 - 1, 278));
  G.txt(WM.SITE.name, 90, 268, { al: 'c', c: 'rgba(255,255,255,.78)', s: G.sm });   // small on purpose: the result is the point, the address is for whoever asks
};
const K = C.K;
const paw = WM.paw = (x, y, c, z = 1) => { G.rect(x + 3 * z, y + 5 * z, 6 * z, 4 * z, c); G.rect(x + 4 * z, y + 4 * z, 4 * z, z, c); for (const [a, b] of [[0, 3], [3, 0], [7, 0], [10, 3]]) G.rect(x + a * z, y + b * z, 2 * z, 3 * z, c); };

/* ---------- share page: hold the picture to save it ---------- */
const sheet = document.getElementById('sheet'), $ = q => sheet.querySelector(q), ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1), touch = ios || matchMedia('(pointer: coarse)').matches,
  inApp = /; wv\)|\bLine\/|FBA[NV]|Instagram|musical_ly|Bytedance|TikTok/i.test(navigator.userAgent);   // browsers inside chat apps ignore downloads
WM.ios = ios; WM.inApp = inApp;
let back = null;
const close = () => { sheet.hidden = true; sheet.classList.remove('full'); $('img').removeAttribute('src'); if (back) back.focus && back.focus(); };
sheet.addEventListener('click', e => { if (e.target === sheet) close(); }); addEventListener('keydown', e => { if (e.key === 'Escape' && !sheet.hidden) { e.stopImmediatePropagation(); if (!sheet.classList.contains('full')) return close(); sheet.classList.remove('full'); } }, true);
WM.unshare = () => { if (sheet.hidden) return false; close(); return true; };   // for the phone's back button
sheet.tabIndex = -1; $('.x').onclick = close; $('img').onclick = () => sheet.classList.toggle('full');   // the picture alone, for a clean screenshot
/* inside a claude.ai artifact files are saved through the host page, which may take its time to answer or never do */
const host = window.claude && window.claude.use ? Promise.resolve(window.claude.use('downloads')).catch(() => null) : null; let turn = 0;
/** copy a text, also in browsers inside other apps, where the usual way may be blocked. Says whether it worked */
WM.copy = async t => { try { await navigator.clipboard.writeText(t); return true; } catch (_) {} const q = document.createElement('textarea'); q.value = t; q.readOnly = true; q.style.cssText = 'position:fixed;top:0;opacity:0;font-size:16px'; document.body.append(q); q.select(); q.setSelectionRange(0, t.length); let ok = false; try { ok = document.execCommand('copy'); } catch (_) {} q.remove(); return ok; };
/** run a drawing function on a new canvas, k real pixels per game pixel */
WM.paint = (w, h, k, draw, ink) => { const c = document.createElement('canvas'); c.width = w * k; c.height = h * k; const x = c.getContext('2d'); x.setTransform(k, 0, 0, k, 0, 0); G.onto(x, w, h, draw, k); if (ink) G.onto(x, w, h, () => ink(x), k); return c; };
/** WM.share({draw, text, file, ink, hash}): draw() paints a 180x320 card, ink(ctx) adds smooth lines at full size, text is what คัดลอกผล copies,
    hash is what the copied link opens (this game, unless told otherwise) */
WM.share = async ({ draw, text, file, ink, hash }) => {
  const b = WM.paint(180, 320, 6, draw, ink);
  const blob = await new Promise(r => b.toBlob(r, 'image/png')); if (!blob) return;
  /* a data: address, not blob:, so that browsers inside chat apps can save the picture too */
  const im = $('img'); im.src = await new Promise(r => { const q = new FileReader(); q.onload = () => r(q.result); q.readAsDataURL(blob); }); im.alt = text;
  const msg = $('p'), send = $('.send'), save = $('.save'), f = new File([blob], (file || 'wenmaew') + '.png', { type: 'image/png' }), mine = ++turn, link = WM.link(hash || (G.name === 'hub' ? '' : G.name));
  const copy = (q, t, ok) => { $(q).onclick = async () => { const did = await WM.copy(t); msg.textContent = did ? ok : 'เครื่องนี้คัดลอกไม่ได้'; if (did) WM.A.sfx.coin(); }; };
  msg.textContent = 'ขนาดพอดีสตอรี่ IG'; copy('.copy', text, 'คัดลอกแล้ว เอาไปแปะในแชตได้เลย'); copy('.url', link, 'คัดลอกลิงก์แล้ว');
  let can = false; try { can = !window.claude && !!navigator.canShare && navigator.canShare({ files: [f] }); } catch (_) {}
  /* on an iPhone only the phone's own menu can put a picture in the photo album, and Instagram is in the same menu. Only the picture goes in: with text
     beside it some apps drop out of the menu. Elsewhere a download does it */
  const menu = can && (ios || inApp), shot = inApp && !ios && !menu; $('.how').textContent = shot ? 'แตะรูป แล้วแคปจอ' : touch ? 'กดค้างที่รูปเพื่อเซฟ' : 'เอาไปอวดได้เลย';
  if (menu) msg.textContent = 'กดเซฟรูป แล้วเลือกบันทึกภาพหรือ IG ในเมนู'; if (shot) msg.textContent = 'รูปจะขึ้นเต็มจอ ขนาดพอดีสตอรี่ IG';   // browsers inside Android apps have no menu and no downloads
  send.hidden = !menu; send.onclick = async () => { try { await navigator.share({ files: [f] }); } catch (e) { if (e.name !== 'AbortError') msg.textContent = 'เปิดเมนูไม่ได้ กดค้างที่รูปแทนนะ'; } };
  if (host) { save.hidden = true; host.then(d => { if (d && mine === turn) { save.hidden = false; save.onclick = () => d.save({ filename: f.name, data: blob }).then(() => { msg.textContent = 'เซฟรูปแล้ว'; }, () => { msg.textContent = 'ยังไม่ได้เซฟ กดค้างที่รูปแทนก็ได้'; }); } }); }
  else { save.hidden = ios || inApp; save.onclick = () => { const l = document.createElement('a'), u = URL.createObjectURL(blob); l.href = u; l.download = f.name; l.click(); setTimeout(() => URL.revokeObjectURL(u), 9000); msg.textContent = touch ? 'เซฟแล้ว ดูในแกลเลอรีหรือโฟลเดอร์ดาวน์โหลด' : 'เซฟรูปแล้ว'; }; }
  try { await im.decode(); } catch (_) {} back = document.activeElement; sheet.hidden = false; sheet.scrollTop = 0; sheet.focus({ preventScroll: true });
};
})();
