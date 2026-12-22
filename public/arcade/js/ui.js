/* Pieces every game shares: Nurse Ann's dialog box, the shift clock, and the share sheet. */
(() => {
const WM = window.WM, G = WM.G, C = G.C;

/** the hospital floor: pale blue tiles with a wax shine */
WM.floor = (x, y, w, h) => { G.rect(x, y, w, h, C.floor); for (let i = Math.floor(x / 20) * 20; i < x + w; i += 20) G.rect(i, y, 1, h, C.line); for (let j = Math.floor(y / 20) * 20; j < y + h; j += 20) { if (j >= y) G.rect(x, j, w, 1, C.line); for (let i = Math.floor(x / 20) * 20; i < x + w; i += 20) if (((i + j) / 20) % 3 === 0 && j >= y) { G.rect(i + 4, j + 5, 7, 1, C.shine); G.rect(i + 4, j + 7, 3, 1, C.shine); } } };

/** Code Rama style dialog: portrait, name tag, typed text. who: 'ann' | 'bob' | a cat canvas (46x46) */
WM.talk = (who, name, text, y, o = {}) => {
  const w = G.W - 12, tw = w - 62, L = G.wrap(text, tw), h = Math.max(54, L.length * 17 + 24); y = Math.round(o.bottom ? y - h : y);
  G.box(6, y, w, h, '#26315f', { hi: '#5d70b8', lo: '#1b2347', drop: true }); G.box(11, y + 5, 46, h - 10, '#a9c6ee');
  const g = G.g; g.save(); g.beginPath(); g.rect(13, y + 7, 42, h - 14); g.clip();
  if (who === 'ann' || who === 'bob') { const n = o.since === undefined ? 99 : (G.t - o.since) * 45, talk = n < text.length && Math.floor(G.t * 9) % 2; G.person(who === 'ann' ? 10 + (talk ? 1 : 0) : 0, 10, y + 5 + (talk ? 1 : 0) + Math.max(0, (h - 62) / 2), { s: 2 }); } else G.img(who, 11, y + h - 51);
  g.restore(); G.txt(name, 63, y + 15, { b: true, c: '#ffd24a' });
  let left = o.since === undefined || G.calm ? 1e9 : Math.floor((G.t - o.since) * 45); L.forEach((l, i) => { const s = left >= l.length ? l : clean(l.slice(0, Math.max(0, left))); left -= l.length; if (s) G.txt(s, 63, y + 32 + i * 17, { c: '#fff' }); });
  return h;
};
/* never show half a Thai syllable while typing */
const clean = s => s.replace(/[เแโใไ]$/, '');

/** time left until the next shift */
WM.next = () => { const s = 86400 - Math.floor((Date.now() + 7 * 36e5) / 1000) % 86400, h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? `${h} ชม. ${m} นาที` : `${Math.max(1, m)} นาที`; };
/** consecutive days played */
WM.streak = k => { const s = WM.save.get('st_' + k, { d: 0, n: 0 }), d = WM.day(); return s.d >= d - 1 ? s.n : 0; };
WM.played = k => { const d = WM.day(), s = WM.save.get('st_' + k, { d: 0, n: 0 }); if (s.d !== d) WM.save.set('st_' + k, { d, n: s.d === d - 1 ? s.n + 1 : 1 }); };
/** public address of a game, or '' when there is none worth sharing (opened from disk, or inside a preview frame) */
WM.link = h => /^https?:$/.test(location.protocol) && !window.claude && !/claude/.test(location.hostname) ? location.origin + location.pathname.replace(/index\.html$/, '') + (h ? '#' + h : '') : '';
WM.say = t => { const l = document.getElementById('live'); if (l && l.textContent !== t) l.textContent = t; };
/** page dimmer behind panels */
WM.dim = a => { G.g.globalAlpha = a; G.rect(-9, -9, G.W + 18, G.H + 18, '#12142a'); G.g.globalAlpha = 1; };

/* ---------- share card: drawn at 180x320, enlarged 6x to a 1080x1920 story ---------- */
/** the frame every card uses; games draw between y=62 and y=290 */
WM.cardFrame = (title, sub, tint) => {
  G.rect(0, 0, 180, 320, tint || '#29366f'); for (let y = -20; y < 340; y += 24) for (let x = -20; x < 200; x += 24) paw(x + ((y / 24 & 1) ? 12 : 0), y, 'rgba(255,255,255,.07)');
  G.rect(0, 0, 180, 5, '#fff'); for (let x = 0; x < 180; x += 12) G.rect(x, 0, 6, 5, C.red);
  G.txt(title, 90, 37, { al: 'c', b: true, s: 2, c: '#fff', o: K, sh: K }); if (sub) G.txt(sub, 90, 56, { al: 'c', c: '#ffe08a' });
  G.rect(0, 296, 180, 24, '#1a1c2c'); G.txt('เวรเหมียว', 8, 312, { b: true, c: '#ffd24a' }); const u = WM.link().replace(/^https?:\/\//, '').replace(/\/$/, ''); G.txt(u && G.tw(u) < 104 ? u : 'จาก Code Rama', 172, 312, { al: 'r', c: '#b9c4e4' });
};
const K = C.K;
const paw = WM.paw = (x, y, c, z = 1) => { G.rect(x + 3 * z, y + 5 * z, 6 * z, 4 * z, c); G.rect(x + 4 * z, y + 4 * z, 4 * z, z, c); for (const [a, b] of [[0, 3], [3, 0], [7, 0], [10, 3]]) G.rect(x + a * z, y + b * z, 2 * z, 3 * z, c); };

const sheet = document.getElementById('sheet'), $ = q => sheet.querySelector(q); let url = '', back = null;
const close = () => { sheet.hidden = true; if (url) URL.revokeObjectURL(url); url = ''; if (back) back.focus && back.focus(); };
sheet.addEventListener('click', e => { if (e.target === sheet) close(); }); addEventListener('keydown', e => { if (e.key === 'Escape' && !sheet.hidden) { e.stopImmediatePropagation(); close(); } }, true);
$('.x').onclick = close;
/* inside a claude.ai artifact files are saved through the host page, which may take its time to answer or never do */
const host = window.claude && window.claude.use ? Promise.resolve(window.claude.use('downloads')).catch(() => null) : null; let turn = 0;
/** WM.share({draw, text, file, ink}): draw() paints a 180x320 card, ink(ctx) adds smooth lines at full size, text is what gets copied or sent along */
WM.share = async ({ draw, text, file, ink }) => {
  const a = document.createElement('canvas'); a.width = 180; a.height = 320; G.onto(a.getContext('2d'), 180, 320, draw);
  const b = document.createElement('canvas'); b.width = 1080; b.height = 1920; const x = b.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(a, 0, 0, 1080, 1920); if (ink) { x.setTransform(6, 0, 0, 6, 0, 0); ink(x); x.setTransform(1, 0, 0, 1, 0, 0); }
  const blob = await new Promise(r => b.toBlob(r, 'image/png')); if (!blob) return; url = URL.createObjectURL(blob);
  const im = $('img'); im.src = url; im.alt = text; const msg = $('p'), send = $('.send'), copy = $('.copy'), save = $('.save'), f = new File([blob], (file || 'wenmeow') + '.png', { type: 'image/png' });
  msg.textContent = 'กดค้างที่รูปเพื่อบันทึกก็ได้'; let can = false; try { can = !window.claude && !!navigator.canShare && navigator.canShare({ files: [f] }); } catch (_) {}
  send.hidden = !can; send.onclick = async () => { try { await navigator.share({ files: [f], text }); } catch (e) { if (e.name !== 'AbortError') msg.textContent = 'เครื่องนี้ส่งรูปตรง ๆ ไม่ได้ กดค้างที่รูปแทนนะ'; } };
  copy.onclick = async () => { try { await navigator.clipboard.writeText(text); msg.textContent = 'คัดลอกแล้ว ไปวางในกรุ๊ปรุ่นได้เลย'; WM.A.sfx.coin(); } catch (_) { msg.textContent = 'คัดลอกไม่ได้ ลองกดค้างที่รูปแทน'; } };
  save.hidden = true; const mine = ++turn; if (host) host.then(d => { if (d && mine === turn) { save.hidden = false; save.onclick = () => d.save({ filename: f.name, data: blob }).then(() => { msg.textContent = 'บันทึกรูปแล้ว'; }, () => { msg.textContent = 'ยังไม่ได้บันทึก กดค้างที่รูปแทนก็ได้'; }); } });
  else if (!can) { save.hidden = false; save.onclick = () => { const l = document.createElement('a'); l.href = url; l.download = f.name; l.click(); msg.textContent = 'บันทึกรูปแล้ว'; }; }
  sheet.hidden = false; (can ? send : copy).focus({ preventScroll: true });
};
})();
