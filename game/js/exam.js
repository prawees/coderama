/* Practising for the licence exam: the emergencies of the Medical Council's list (data/nl.js), which of them went well and which are still to do. /#nl
   The big button mixes patients from headings that have not gone well yet and does not say which ones. A tap on a heading brings the next patient of that heading.
   A mixed round is played like homework that nobody collects (js/hw.js, CR.go('hw', {set})). */
(() => {
const { K } = CR, G = CR.G, C = G.C, cl = G.cl, sv = CR.save, S = () => CR.A.sfx, U = CR.roomUi;
/** 2 = went well (800 of 1,000, or three stars for a short one, in a class too), 1 = tried, 0 = never met */
CR.nlDone = id => { if (CR.DX[id]) { const p = sv.get('dxb', {})[id], r = sv.get('dxr', {})[id]; return p >= 800 || r && r[0] > 0 ? 2 : p >= 0 || r ? 1 : 0; } const b = sv.get('book', {})[id]; return b >= 3 ? 2 : b >= 0 ? 1 : 0; };
/** a heading went well when one of its patients did */
CR.nlMark = t => t.ids.reduce((m, id) => Math.max(m, CR.nlDone(id)), 0);
CR.nlCount = () => CR.NL.open.filter(t => CR.nlMark(t) === 2).length;
const mix = L => { const A = L.slice(); for (let i = A.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [A[i], A[j]] = [A[j], A[i]]; } return A; };
/** the next patient of a heading: never met, then not well yet, then whoever was met longest ago. The ones to work out come first in the list */
const nextOf = t => { const L = t.ids; return L.find(id => CR.nlDone(id) === 0) || L.find(id => CR.nlDone(id) === 1) || L[((sv.get('nlt', {})[t.no] || 0)) % L.length]; };
/** n patients from n headings, those that went badly or never came up first */
CR.nlMix = n => { const ids = [], take = t => { const L = mix(t.ids.filter(id => CR.DX[id] && !ids.includes(id))).sort((a, b) => CR.nlDone(a) - CR.nlDone(b)), id = L[0] || t.ids.find(q => !ids.includes(q) && !['mci', 'bob'].includes(q)); if (id && ids.length < n) ids.push(id); }; const O = CR.NL.open; for (const m of [0, 1, 2]) mix(O.filter(t => CR.nlMark(t) === m)).forEach(take); return mix(ids); };
const round = n => CR.go('hw', { set: { t: 'ซ้อมสอบ', ids: CR.nlMix(n), secs: 120 } });
const one = id => CR.DX[id] ? CR.go('dx', { id, from: 'nl' }) : CR.go('run', { mode: 'one', list: [id], again: () => () => CR.go('nl') });
/** somebody from a heading that has not gone well yet */
CR.nlNext = () => one(CR.nlMix(1)[0]);
let keep = 0;
CR.scenes.nl = () => {
  let off = keep, most = 0, drag = null, moved = 0, hits = []; CR.A.music('story', 2);
  const play = t => { const id = nextOf(t), n = sv.get('nlt', {}); n[t.no] = (n[t.no] || 0) + 1; sv.set('nlt', n); S().tap(); keep = off; one(id); };
  return {
    title: 'ซ้อมสอบ', list: true, down(x, y) { drag = { y, off }; moved = 0; }, move(x, y) { if (drag) { moved = Math.max(moved, Math.abs(y - drag.y)); off = cl(drag.off + y - drag.y, most, 0); } }, drop() { drag = null; }, get state() { return { hits, play, round }; },
    up(x, y) { const d = drag; drag = null; if (d && moved < 6 && y > 62 && y < G.H - 62) { const h = hits.find(q => y >= q[0] && y < q[0] + q[1]); if (h) play(h[2]); } },
    draw() {
      const W = G.W, H = G.H, N = CR.NL, n = CR.nlCount(), all = N.open.length, y0 = 62, by = H - 62; G.rect(0, 0, W, H, '#1b2150'); hits = [];
      G.txt(`ผ่านแล้ว ${n} จาก ${all} หัวข้อ`, 8, 42, { b: true, c: '#fff' }); G.rect(8, 49, W - 16, 6, '#0d1030'); G.bar(8, 49, W - 16, 6, cl(n / all), '#4cc86a');
      const g = G.g; g.save(); g.beginPath(); g.rect(0, y0 - 2, W, by - y0 + 2); g.clip(); let y = y0 + off;
      for (const q of N.group) { const L = q.L.filter(t => t.ids.length); if (!L.length) continue; G.txt(q.n, 8, y + 13, { b: true, s: G.sm, c: C.gold }); y += 17; for (const t of L) { const m = CR.nlMark(t), h = 23; if (y > y0 - h && y < by) { hits.push([y, h, t]); G.rect(6, y, W - 12, 1, '#2b336c'); G.disc(13, y + 12, 4, m === 2 ? '#4cc86a' : m ? '#ffcf4a' : '#3a4680'); G.txt(t.s, 23, y + 15, { b: true, c: m === 2 ? '#9fb0dc' : '#fff', s: G.sm }); if (m) G.txt(m === 2 ? 'ผ่าน' : 'อีกนิด', W - 9, y + 15, { al: 'r', s: G.sm, c: m === 2 ? '#8ff0a8' : '#ffcf4a' }); } y += h; } y += 5; }
      const end = [...(N.left.length ? [`ยังไม่มีคนไข้: ${N.left.map(t => t.n).join(', ')}`] : []), 'อีกสองหัวข้อ คือทำร้ายตัวเองกับความรุนแรงทางเพศ ไม่ควรเรียนจากเกม อ่านจากแนวทางและถามอาจารย์', `รายการตาม${N.from} ข้อสอบตั้งแต่ปี 2570 หมวดนี้ 50 จาก 250 ข้อ`]; for (const t of end) { const L = G.wrap(t, W - 18, false, G.sm); G.lines(L, 9, y + 10, 12, { s: G.sm, c: '#8f9ad8' }); y += L.length * 12 + 6; }
      most = Math.min(0, by - (y - off) - 4); g.restore(); if (most < 0) { const v = by - y0, f = v - most; G.rect(W - 3, y0, 2, v, '#2b336c'); G.rect(W - 3, y0 - off * v / f, 2, v * v / f, C.gold); }
      U.bar('ซ้อมสอบ', 1); U.foot(62, y2 => { const w = W - 16; G.btn('five', 8, y2 + 8, w * .6 - 3, 30, 'สุ่ม 5 คน', () => { keep = off; round(5); }, { main: true, skin: 'red', pulse: true }); G.btn('ten', 8 + w * .6 + 3, y2 + 8, w * .4 - 3, 30, '10 คน', () => { keep = off; round(10); }, { skin: 'white' }); G.txt('ไม่บอกหัวข้อ มาจากเรื่องที่ยังไม่ผ่านก่อน', W / 2, y2 + 53, { al: 'c', s: G.sm, c: '#aab4e8' }); });
    },
  };
};
void K;
})();
