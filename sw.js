/* Code Rama without a net. A page that has been opened once opens again in the basement of a hospital: the game, and /teach with one screen.
   scripts/stamp-game.mjs writes the two lines below when the site is packed, so every new version has new ones and the browser notices.
   What a page needs is kept when the page asks for it (CR.keepAway in js/ui.js): a phone that only plays never stores the teacher's files. Pages come from the net as long as
   there is one. Rooms, homework and everything else on the server (.php) go past here untouched.
   To get rid of it: put a sw.js online that says  self.registration.unregister()  and nothing else. */
const STAMP = '5806cfac';
const NEED = {"index":["/","/favicon.png","/icon-192.png","/manifest.json","/game/all-index.js?v=5806cfac","/game/all-index.css?v=5806cfac"],"teach":["/teach","/favicon.png","/icon-192.png","/game/all-teach.css?v=5806cfac","/game/all-teach.js?v=5806cfac","/game/teach/chakra-petch-thai-400-normal.woff2","/game/teach/chakra-petch-thai-600-normal.woff2","/game/teach/chakra-petch-latin-400-normal.woff2","/game/teach/chakra-petch-latin-600-normal.woff2"]};
const BOX = 'coderama-' + STAMP, PAGE = { '/': '/', '/index.html': '/', '/teach': '/teach', '/teach.html': '/teach' }, NAME = { '/': 'index', '/teach': 'teach' }, FILES = new Set(Object.values(NEED).flat());
/** keeps a page and its files. The files are already in the browser's own store under the same address, so this asks the net for next to nothing */
const keep = async name => { const c = await caches.open(BOX); for (const f of NEED[name] || []) if (!(await c.match(f, { ignoreVary: true }))) try { await c.add(f in PAGE ? new Request(f, { cache: 'no-cache' }) : f); } catch (_) {} };
self.addEventListener('install', () => self.skipWaiting());
/* a new version: what the old one had kept is fetched anew, then the old one goes */
self.addEventListener('activate', e => e.waitUntil((async () => { const old = (await caches.keys()).filter(k => k.startsWith('coderama-') && k !== BOX); for (const k of old) for (const r of await (await caches.open(k)).keys()) { const n = NAME[new URL(r.url).pathname]; if (n) await keep(n); } await Promise.all(old.map(k => caches.delete(k))); await self.clients.claim(); })()));
self.addEventListener('message', e => { if (e.data && NEED[e.data.keep]) e.waitUntil(keep(e.data.keep)); });
/** the net first, for five seconds. 403 is shown as it is: the host may be asking whether there is a person in front of the screen */
const page = async (r, p) => { const old = await (await caches.open(BOX)).match(p, { ignoreVary: true }); if (!old) return fetch(r); let t; try { const a = await Promise.race([fetch(r), new Promise((_, no) => { t = setTimeout(no, 5000, new Error('slow')); })]); return a.status >= 500 ? old : a; } catch (_) { return old; } finally { clearTimeout(t); } };
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== self.location.origin) return;
  if (r.mode === 'navigate') { if (u.pathname in PAGE) e.respondWith(page(r, PAGE[u.pathname])); } else if (FILES.has(u.pathname + u.search)) e.respondWith(caches.match(r, { ignoreVary: true }).then(a => a || fetch(r)));
});
