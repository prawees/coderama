/* Sharing: pictures the size of an IG story, texts, links that carry a friend. Plus small things several pages use. */
(() => {
const { K } = CR, G = CR.G, C = G.C;
CR.SITE = { name: 'coderama.online', url: 'https://coderama.online/' };
CR.link = q => CR.SITE.url + (q || '');
/** the page (index or teach) opens again without a net once it has been opened with one: public/sw.js. Some seconds later, so that it is in nobody's way, and not on a phone in a class.
    On a computer that develops the game only after localStorage 'coderama.sw' has been set */
CR.keepAway = name => { let dev = false; try { dev = !!localStorage.getItem('coderama.sw'); } catch (_) {} if (!('serviceWorker' in navigator) || !dev && (location.protocol !== 'https:' || /^(localhost|127\.)/.test(location.hostname))) return; setTimeout(async () => { if (CR.room && CR.room.on) return; try { await navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }); const r = await navigator.serviceWorker.ready; if (r.active) r.active.postMessage({ keep: name }); } catch (_) {} }, dev ? 300 : 5000); };
/** things that come in one after the other: at(d) is how far the thing that starts d seconds in has come, 0 to 1 */
CR.steps = since => (d, len = .28) => G.calm ? 1 : G.cl((G.t - since - d) / len);
CR.rise = (q, fn, up = 26) => { if (q <= 0) return; if (q >= 1) fn(); else G.shift(0, (1 - G.ease.back(q)) * up, fn); };
CR.dim = a => { G.g.globalAlpha = a; G.rect(-9, -9, G.W + 18, G.H + 18, '#0d0f26'); G.g.globalAlpha = 1; };
CR.untilNext = () => { const s = 86400 - Math.floor((Date.now() + 7 * 36e5) / 1000) % 86400, h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? `${h} ชม. ${m} นาที` : `${Math.max(1, m)} นาที`; };
CR.mmss = t => { t = Math.round(t); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
CR.streak = () => { const s = CR.save.get('streak', { d: 0, n: 0 }); return s.d >= CR.day() - 1 ? s.n : 0; };
CR.playedToday = d => { const s = CR.save.get('streak', { d: 0, n: 0 }); if (d > s.d) CR.save.set('streak', { d, n: s.d === d - 1 ? s.n + 1 : 1 }); };
/** a siren tape across the page */
CR.tape = (y, h = 7, c = '#e8344e', o = 1) => { G.rect(0, y, G.W, h, c); for (let x = -h * 3; x < G.W + h; x += h * 2) for (let j = 0; j < h; j++) G.rect(x + ((G.t * 14 * o) % (h * 2)) + j, y + j, h, 1, '#fff'); };
/** big words on their own coloured plate */
CR.plate = (s, x, y, o = {}) => { const k = o.s || 1, w = G.tw(s, true, k) + 16 * k, h = Math.round(18 * k) + 2; G.box(x - w / 2, y, w, h, o.bg || C.gold, { hi: o.hi || '#fff0b3', lo: o.lo || '#d6931c', drop: true }); G.txt(s, x, y + h / 2 + 5 * k, { al: 'c', b: true, s: k, c: o.c || K }); return h; };

/* ---------- a friend in a link: name.look ---------- */
const HAIRS = ['short', 'messy', 'bowl', 'part', 'back', 'spiky', 'buzz', 'curly', 'long', 'bob', 'pony', 'bun', 'twin', 'perm', 'recede', 'bald'], HC = ['black', 'dark', 'brown', 'blond', 'red', 'pink', '#6fa8e8', 'grey'], TOP = ['tee', 'polo', 'coat', 'scrubs', 'jersey', 'floral', 'school', 'tank'], TC = ['#4fd0a8', '#e8344e', '#4a8fd6', '#ffcf4a', '#ff9dbb', '#a06bd6', '#ff9a3d', '#f7f9ff', '#33406f', '#4cc86a'], ON = ['', 'glasses', 'shades', 'cap', 'scrub', 'straw', 'party', 'crown'], AT = ['moo', 'exam', 'stage', 'run', 'beach', 'market', 'home', 'resus'];
CR.WARD = { HAIRS, HC, TOP, TC, ON, AT }; CR.ATN = { moo: 'ร้านหมูกระทะ', exam: 'ห้องสอบ', stage: 'คาราโอเกะ', run: 'งานวิ่ง', beach: 'ทะเล', market: 'ตลาดนัด', home: 'บ้านเพื่อน', resus: 'ER' };
const F = new Set(['long', 'bob', 'pony', 'bun', 'twin', 'perm']);
/** a saved look {n, s, h, c, k, t, o, p} to a doll's look */
CR.lookOf = m => { const c2 = m.t === '#f7f9ff' ? '#7fb7e8' : '#ffffff', on = m.o || '', r = { skin: m.s, hair: m.h, hc: m.c, top: { k: m.k, c: m.k === 'coat' ? '#f7f9ff' : m.t, c2: m.k === 'coat' ? m.t : c2, p: { floral: 'flower', jersey: 'num', tank: 'stripe' }[m.k] }, low: { k: m.k === 'scrubs' ? 'pants' : 'jeans', c: m.k === 'scrubs' ? CR.mix(m.t, '#1a1030', .15) : '#3d5690' }, shoe: '#ffffff' }; if (F.has(m.h)) r.sex = 'F'; if (on === 'glasses') r.glasses = 1; else if (on === 'shades') r.shades = 1; else if (on) { r.hat = on; r.hatc = '#e8344e'; } return r; };
/** text that no filter on the way takes for something else. CR.b64 also carries what a phone has to say in a room */
const b64 = CR.b64 = s => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), un64 = CR.un64 = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));
/* only what a name needs: letters, marks, digits, spaces and a few signs. Everything else in a link is dropped */
CR.cleanName = s => [...String(s || '').replace(/[^\p{L}\p{M}\p{N} ._'-]/gu, '').replace(/\s+/g, ' ').trim()].slice(0, 16).join('');
CR.packMe = m => b64(CR.cleanName(m.n) || 'เพื่อน') + '.' + [m.s, HAIRS.indexOf(m.h), HC.indexOf(m.c), TOP.indexOf(m.k), TC.indexOf(m.t), ON.indexOf(m.o || ''), AT.indexOf(m.p || 'moo')].map(v => Math.max(0, v).toString(36)).join('');
CR.unpackMe = t => { try { const [a, b] = String(t).split('.'), d = [...b].map(q => parseInt(q, 36) || 0), at = (L, i) => L[i % L.length]; return { n: CR.cleanName(un64(a)) || 'เพื่อน', s: d[0] % 5, h: at(HAIRS, d[1]), c: at(HC, d[2]), k: at(TOP, d[3]), t: at(TC, d[4]), o: at(ON, d[5]), p: at(AT, d[6]) }; } catch (_) { return null; } };
CR.anyMe = rnd => { const r = rnd || CR.rng(Date.now()), p = L => L[Math.floor(r() * L.length)]; return { n: '', s: Math.floor(r() * 5), h: p(HAIRS.slice(0, 14)), c: p(HC.slice(0, 6)), k: p(TOP), t: p(TC), o: r() < .5 ? '' : p(ON), p: p(AT.slice(0, 7)) }; };

/* ---------- share page ---------- */
const sheet = document.getElementById('sheet'), $ = q => sheet.querySelector(q), ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1), touch = ios || matchMedia('(pointer: coarse)').matches,
  inApp = /; wv\)|\bLine\/|FBA[NV]|Instagram|musical_ly|Bytedance|TikTok/i.test(navigator.userAgent);   // browsers inside chat apps ignore downloads
let back = null, turn = 0; const close = () => { sheet.hidden = true; sheet.classList.remove('full'); $('img').removeAttribute('src'); $('video').pause(); $('video').removeAttribute('src'); $('video').hidden = true; $('img').hidden = false; if (back) back.focus && back.focus(); };
sheet.addEventListener('click', e => { if (e.target === sheet) close(); }); addEventListener('keydown', e => { if (e.key === 'Escape' && !sheet.hidden) { e.stopImmediatePropagation(); if (!sheet.classList.contains('full')) return close(); sheet.classList.remove('full'); } }, true);
CR.unshare = () => { if (sheet.hidden) return false; close(); return true; }; addEventListener('popstate', () => { if (CR.unshare()) return; if (G.scene && G.scene.stay && CR.room.on) return history.pushState(null, '', '#' + G.name); if (!location.hash && G.name && G.name !== 'title') CR.go('title'); });
sheet.tabIndex = -1; $('.x').onclick = close; $('img').onclick = () => sheet.classList.toggle('full');
CR.copy = async t => { try { await navigator.clipboard.writeText(t); return true; } catch (_) {} const q = document.createElement('textarea'); q.value = t; q.readOnly = true; q.style.cssText = 'position:fixed;top:0;opacity:0;font-size:16px'; document.body.append(q); q.select(); q.setSelectionRange(0, t.length); let ok = false; try { ok = document.execCommand('copy'); } catch (_) {} q.remove(); return ok; };
/** run a drawing function on a new canvas, k real pixels per game pixel */
CR.paint = (w, h, k, draw) => { const c = document.createElement('canvas'); c.width = w * k; c.height = h * k; const x = c.getContext('2d'); x.setTransform(k, 0, 0, k, 0, 0); G.onto(x, w, h, draw, k); return c; };
/** send a line and a link through the phone's own menu, or copy them */
CR.send = async (text, link) => { const t = text + '\n' + link; if (navigator.share && touch) { try { await navigator.share({ text: t }); return 'sent'; } catch (e) { if (e.name === 'AbortError') return ''; } } return await CR.copy(t) ? 'copied' : ''; };
/** CR.share({draw, text, link, file, how}): draw() paints a 180x320 card, text and link are what goes to a chat */
CR.share = async ({ draw, text, link, file, how, video, linkFirst }) => {
  const blob = video || await new Promise(r => CR.paint(180, 320, 6, draw).toBlob(r, 'image/png')); if (!blob) return; const im = $('img'), vi = $('video'); im.hidden = !!video; vi.hidden = !video; $('.chat').classList.toggle('alt', !linkFirst); for (const q of ['.send', '.save']) $(q).classList.toggle('alt', !!linkFirst);
  if (video) { vi.muted = true; vi.src = URL.createObjectURL(blob); vi.play().catch(() => {}); } else im.src = await new Promise(r => { const q = new FileReader(); q.onload = () => r(q.result); q.readAsDataURL(blob); }); im.alt = text;
  const msg = $('p'), send = $('.send'), save = $('.save'), f = video ? new File([blob], (file || 'coderama') + '.mp4', { type: 'video/mp4' }) : new File([blob], (file || 'coderama') + '.png', { type: 'image/png' }); turn++; link = link || CR.SITE.url;
  let can = false; try { can = !!navigator.canShare && navigator.canShare({ files: [f] }); } catch (_) {} const menu = can && touch, shot = inApp && !ios && !menu && !video, what = video ? 'คลิป' : 'รูป';
  send.textContent = 'แชร์' + what; save.textContent = 'เซฟ' + what; $('.how').textContent = how || (shot ? 'แตะรูป แล้วแคปจอ' : menu ? 'ลง Story ได้เลย' : touch ? 'กดค้างที่รูปเพื่อเซฟ' : 'เอาไปอวดได้เลย'); msg.textContent = shot ? 'รูปจะขึ้นเต็มจอ ขนาดพอดีสตอรี่ IG' : 'ขนาดพอดีสตอรี่ IG แปะลิงก์ทับได้';
  send.hidden = !menu; send.onclick = async () => { try { await navigator.share({ files: [f] }); } catch (e) { if (e.name !== 'AbortError') { msg.textContent = video ? 'เปิดเมนูไม่ได้ กดเซฟแทนนะ' : 'เปิดเมนูไม่ได้ กดค้างที่รูปแทนนะ'; if (video) save.hidden = false; } } };
  save.hidden = menu || (ios || inApp) && !video; save.onclick = () => { const l = document.createElement('a'), u = URL.createObjectURL(blob); l.href = u; l.download = f.name; l.click(); setTimeout(() => URL.revokeObjectURL(u), 9000); msg.textContent = `เซฟ${what}แล้ว`; };
  $('.chat').onclick = async () => { const r = await CR.send(text, link); if (r === 'copied') { msg.textContent = 'คัดลอกแล้ว เอาไปแปะในแชตได้เลย'; CR.A.sfx.coin(); } }; $('.url').onclick = async () => { msg.textContent = await CR.copy(link) ? 'คัดลอกลิงก์แล้ว แปะในสติกเกอร์ลิงก์ได้เลย' : 'เครื่องนี้คัดลอกไม่ได้'; CR.A.sfx.coin(); };
  if (!video) try { await im.decode(); } catch (_) {} back = document.activeElement; sheet.hidden = false; sheet.scrollTop = 0; sheet.focus({ preventScroll: true });
};
/** can this browser hand a film over to the person? A phone needs its share menu to take an mp4, and a computer can download one */
CR.canFilm = () => { if (!CR.clipType) return false; let can = false; try { can = !!navigator.canShare && navigator.canShare({ files: [new File([new Uint8Array(8)], 'a.mp4', { type: 'video/mp4' })] }); } catch (_) {} return can || !touch && !inApp; };
/* ---------- ask for a name with the phone's own keyboard ---------- */
const ask = document.getElementById('ask');
/** CR.askText({label, was, max, ok, long, quit, clean}, fn): one line, or a few when long. fn gets '' when nothing was written, and nothing at all after ยกเลิก */
CR.askText = (o, fn) => { const [ok, no] = ask.querySelectorAll('button'), one = ask.querySelector('input'), few = ask.querySelector('textarea'), i = o.long && few ? few : one, lb = ask.querySelector('label'); if (few) { few.hidden = i !== few; one.hidden = i !== one; } if (lb) { lb.textContent = o.label; lb.htmlFor = i.id; } i.maxLength = o.max || 16; i.value = o.was || ''; ok.textContent = o.ok; if (no) { no.hidden = !o.quit; no.onclick = () => { ask.hidden = true; i.blur(); scrollTo(0, 0); }; } ask.hidden = false; const fin = () => { ask.hidden = true; i.blur(); scrollTo(0, 0); fn(o.clean ? o.clean(i.value) : i.value.replace(/\s+/g, ' ').trim()); }; ok.onclick = fin; i.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); fin(); } if (e.key === 'Escape') { ask.hidden = true; } }; setTimeout(() => { i.focus(); i.select(); }, 30); };
CR.askName = (was, fn) => CR.askText({ label: 'เพื่อนเรียกคุณว่าอะไร', was, ok: 'ชื่อนี้แหละ', clean: CR.cleanName }, fn);
/** a student's number. room.php keeps the same signs: digits, letters, - and / */
CR.cleanSid = s => String(s || '').replace(/[^0-9A-Za-z/-]/g, '').slice(0, 20);
CR.askSid = (was, fn) => CR.askText({ label: 'รหัสนักศึกษา อาจารย์เห็นคนเดียว', was, max: 20, ok: 'รหัสนี้', clean: CR.cleanSid }, fn);

/* ---------- what the cards have in common: IG covers the top 14% and the bottom 14%, so nothing that matters goes there ---------- */
CR.cardSky = (hz, o = {}) => { CR.front(hz, { dawn: !o.night, still: 1 }); };
CR.cardFoot = (t, y = 262) => { if (t) G.txt(t, 90, y, { al: 'c', b: true, c: '#fff', o: K }); G.txt(CR.SITE.name, 90, y + 13, { al: 'c', c: '#fff', o: K, s: G.sm }); };
})();
