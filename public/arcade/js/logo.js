/* The เวรแมว wordmark. Letter shapes start from Mali Bold (OFL), redrawn as cats: raised paws with toe beans, a tail on the ร,
   and the two ว are the cat who just came on duty and the cat who is off duty. One character per pixel, run-length packed. */
(() => {
const WM = window.WM, K = WM.K, PAL = {'a': '#14121f', 'b': '#d8701f', 'c': '#ffc78a', 'd': '#cdd3e2', 'e': '#ffffff', 'f': '#f79a3e', 'g': '#fbfbff', 'h': '#ff9fb0', 'i': '#fff3b8', 'j': '#eb9a2c', 'k': '#ffcf4a', 'l': '#b96f14', 'm': '#c22f45', 'n': '#ff8fa6', 'o': '#fff1dc', 'p': '#fefefe', 'q': '#f0708a'};
const ROWS = `20.a13.2a100.a13.2a
19.aba11.acba98.ada11.aeda
18.2acba9.a2cb2a96.2aeda9.a2ed2a
18.2acfba7.a2cfb2a96.2aegda7.a2egd2a
18.2achfba5.a2cfhb2a96.2aehgda5.a2eghd2a
18.a2c2hfb5a2cf2hfba96.a2e2hgd5a2eg2hgda
17.2acf3hf6cf3hfb2a10.6a53.4a13.3a5.2aeg3hg6eg3hgd2a
3.5a9.2acf4h6f4hfb2a8.2a5ij3a5.3a6.5a11.5a12.3a3ij3a9.a2ija4.2aeg4h6g4hgd2a
2.a4ija8.2ac16fb2a6.2a3i5k2ija3.ajija4.a4ija9.a4ija10.a4i3k2ija7.ailklja3.2ae16gd2a
.a2ilklkja7.2ac16fb2a5.a3i3k3j4kj3a2j2kja2.a2ilklkja7.a2ilklkja8.a2i2k3j4kja5.a2ilklkja2.2ae16gd2a
2aiklklkj2a6.2ac16fb2a4.a2i3k7j2k3ja2j2kj4aiklklkj2a5.2aiklklkj2a6.a2i2k5j4kja3.2aiklklkj2a.2ae16gd2a
2aiklklkj2a6.a2c16fb2a3.a2i3k3j3a6jki2jkjam3aiklklkj2a5.2aiklklkj2a5.2ai3kj3nj4kj2a2.2ai5kj2a.a2e16gd2a
2ai5kj2a5.2ac8fb9fba2.2ai4kj2a3m2a4j2k2jkjam3ai5kj2a5.2ai5kj2a5.2ai2kj5n4kj2a2.2ai5kj4ae8gd9gda
2ai5kj2a5.2ac5f8b5fb2a.a2i3kja7m2a8jam3ai5kj2a5.2ai5kj2a5.2ai2kj5ni4kja2.2ai5kj4ae5g8d5gd2a
2ai5kj2a5.2ac4f4ba4b5fb4ai4kj11a6jama.2ai5kj2a5.2ai5kj2a5.2ai2kj5ni4kj2a.2ai5kj4ae4g4da4d5gd2a
2ai5kj2a5.2ab4fb3ao4a5fb4ai5k9ij7a2ma.2ai5kj2a5.2ai5kj2a5.2aj3kj3n2i4kj2a.2ai5kj4ad4gd3ao4a5gd2a
2ai5kj2a5.2a5ba7oac4fb4aj15kja7ma.2ai5kj2a5.2ai5kj2a5.2a2j3k4i5kj2a.2ai5kj4a5da7oae4gd2a
2ai5kj2a5.ama4ba7oac4fb4a12j5kja5ma2.2ai5kj2a5.2ai5kj2a5.ama4j9kj2a.2ai5kj3ama4da7oae4gd2a
2ai5kj2a5.a2m4apa3oap2ac4fb3ama12j5kja3ma3.2ai5kj2a5.2ai5kj2a5.a2ma6j6kj2a.2ai5kj3a2m4a8oae4gd2a
2ai5kj2a5.a2ma2o3a3o4ac4fb3a2m11aj5kj4a4.2ai5kj2a5.2ai5kj2a5.a3m3a3j6kj2a.2ai5kj3a2ma11oae4gd2a
2ai5kj2a6.ama2o3a3o4ac4fb3a13ma6kja6.2ai5kj2a5.2ai5kj2a6.a5m3a5kjama.2ai5kj2a.ama2oa2oa2oa2oae4gd2a
2ai5kj2a7.2a3oa5o3ac4fb2a.a11m2ai5kj2a5.2ai5kj2a5.2ai5kj2a7.a2m5ai4kjama.2ai5kj2a2.2a3o2a4o3ae4gd2a
2ai5kj3a6.2a6o2q2a3c4fb2a2.a8m2a3i5kj2a5.2ai5kj3a4.2ai5kj3a7.2a6i4kjama.2ai5kj2a2.2a6o2q2a3e4gd2a
2ai6k2ija5.2a2hoa2oa4c6fb2a3.8a3i7kj2a5.2ai6k2ija3.2ai6k2ija5.a3i10kja2.2ai5kj2a2.2a2hoa2oa4e6gd2a
2ai4k2j3kja4.2a4o2a2c2f3b4fb2a9.a2ik4j4kj2a5.2ai4k2j3kja2.2ai4k2j3kja3.2ai2k4j7kj4ai5kj2a2.2a4o2a2e2g3d4gd2a
2ai3k4j3kja3.2a5oac2f4b4fb2a8.a2i2k4j4kj2a5.2ai3k4j3kja.2ai3k4j3kja2.a2i2k4j8kij2ai5kj2a2.2a5oae2g4d4gd2a
2ai3kj2nj3kj2a2.2a5oac2fb3n4fb2a7.2ai2kj4n4kj2a5.2ai3kj2nj3kj4ai3kj2nj3kj4ai2kj4n10kjai5kj2a2.2a5oae2gd3n4gd2a
2aj2kj4n3kj2a2.2a4oabcfb4nc3fb2a7.2ai2kj4ni3kj2a5.2aj2kj4n3kj4aj2kj4n3kj4ai2kj4ni5k2j3k2i5kj2a2.2a4oadegd4ne3gd2a
2aj2kj4ni2kj2a2.ama3oab3fb3nc3fb2a7.2aj2kj4ni2kjama5.2aj2kj4ni2kj4aj2kj4ni2kj4aj2kj4ni4k4j9kj2a2.ama3oad3gd3ne3gd2a
amaj2kj2n2i2kj2a2.ama4oab2fb3nc2f2b2a7.2aj3kj2n2i2kjama5.amaj2kj2n2i2kj3amaj2kj2n2i2kj4aj3k5i3k2j2a2j8kj2a2.ama4oad2gd3ne2g2d2a
ama2j2k3ik2jama2.a2ma3oa2b2f4cf2bama7.ama2j2k3ik3jama5.ama2j2k3ik2jam2ama2j2k3ik2jam2ama2j8k2ja2ma3j5kjama2.a2ma3oa2d2g4eg2dama
a2ma9jama3.a2ma3oa9ba2ma7.ama10jama6.a2ma9jam2a2ma9jam2ama11ja4ma8jama3.a2ma3oa9da2ma
.a2ma6j2a2ma3.a3m5a7ba3ma7.a2m2a6j2a2ma7.a2ma6j2a2ma.a2ma6j2a2m2a2m2a8ja6m2a5ja2ma3.a3m5a7da3ma
.a3m6a3ma5.a7m7a3ma9.a3m6a4ma7.a3m6a3ma2.a3m6a3ma2.a3m8a3m2a4m5a2ma5.a7m7a3ma
2.a11ma6.a15ma10.a12ma9.a11ma3.a11ma2.a13ma2.a10ma6.a15ma
3.a9ma8.a13ma12.a10ma11.a9ma5.a9ma4.a11ma4.a8ma8.a13ma
4.a6m2a10.5a7ma14.2a6m2a13.a6m2a7.a6m2a6.2a8ma6.2a5ma10.5a7ma
5.6a17.7a17.6a16.6a10.6a10.8a9.5a16.7a`.split('\n');
const p = new WM.Px(156, 38); ROWS.forEach((r, y) => { let x = 0; r.replace(/(\d*)([a-z.])/g, (_, n, c) => { for (let i = 0; i < (+n || 1); i++, x++) if (PAL[c]) p.set(x, y, PAL[c]); return ''; }); });
let cv; const W = p.w, H = p.h, EX = 22, EY = 18;
/** WM.logo(centre x, top y, {s: scale, z: false for a still picture without the snoring}) */
WM.logo = (cx, y, o = {}) => {
  const G = WM.G, k = o.s || 1, x = Math.round(cx - W * k / 2), at = (a, b, w, h, c) => G.rect(x + a * k, y + b * k, w * k, h * k, c); G.img(cv = cv || p.canvas(), x, y, { s: k });
  const live = o.z !== false, t = G.t % 4.6; if (live && (t < .13 || (t > .3 && t < .4))) for (const a of [EX, EX + 6]) { at(a, EY, 3, 4, '#fff1dc'); at(a, EY + 2, 3, 1, K); }
  for (let i = 0; i < (live ? 3 : 2); i++) { const q = live ? (G.t * .42 + i / 3) % 1 : .3 + i * .45, s = 2 + (i + 1) % 2, zx = W - 30 + Math.sin(q * 6) * 2 - q * 3, zy = 5 - q * 15; if (q < .08) continue; for (const [d, c] of [[1, K], [0, q < .8 ? '#fff' : '#9fb0dc']]) { at(zx + d, zy + d, s + 1, 1, c); for (let j = 1; j < s; j++) at(zx + s - j + d, zy + j + d, 1, 1, c); at(zx + d, zy + s + d, s + 1, 1, c); } }
};
WM.LOGO = { w: W, h: H };
})();
