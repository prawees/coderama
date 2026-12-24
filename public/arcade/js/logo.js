/* The เวรแมว wordmark. Letter shapes start from Mali Bold (OFL), redrawn as cats: raised paws with toe beans, a tail on the ร,
   and each ว is a whole cat: one just came on duty, one is off duty. One character per pixel, run-length packed. */
(() => {
const WM = window.WM, K = WM.K, PAL = {'a': '#14121f', 'b': '#d8701f', 'c': '#ffc78a', 'd': '#cdd3e2', 'e': '#ffffff', 'f': '#f79a3e', 'g': '#fbfbff', 'h': '#ff9fb0', 'i': '#fff3b8', 'j': '#eb9a2c', 'k': '#ffcf4a', 'l': '#b96f14', 'm': '#fefefe', 'n': '#c22f45', 'o': '#ff8fa6', 'p': '#fff1dc', 'q': '#f0708a'};
const ROWS = `20.a13.2a100.a13.2a
19.aba11.acba98.ada11.aeda
18.2acba9.a2cb2a96.2aeda9.a2ed2a
18.2acfba7.a2cfb2a96.2aegda7.a2egd2a
18.2achfba5.a2cfhb2a96.2aehgda5.a2eghd2a
18.a2c2hfb5a2cf2hfba96.a2e2hgd5a2eg2hgda
17.2acf3hf6cf3hfb2a10.6a53.4a13.3a5.2aeg3hg6eg3hgd2a
3.5a9.2acf3hb2fb2fb4hfb2a8.2a5ij3a5.3a6.5a11.5a12.3a3ij3a9.a2ija4.2aeg4h6g4hgd2a
2.a4ija8.2ac4fb2fb2fb5fb2a6.2a3i5k2ija3.ajija4.a4ija9.a4ija10.a4i3k2ija7.ailklja3.2ae16gd2a
.a2ilklkja7.2ac4fb2fb2fb5fb2a5.a3i3k3j4kj3a2j2kja2.a2ilklkja7.a2ilklkja8.a2i2k3j4kja5.a2ilklkja2.2ae16gd2a
2aiklklkj2a6.a2cama4fb5famafba4.a2i3k7j2k3ja2j2kj4aiklklkj2a5.2aiklklkj2a6.a2i2k5j4kja3.2aiklklkj2a.a2e17gda
2aiklklkj2a5.2acf3a10f3afb2a2.a2i3k3j3a6jki2jkjan3aiklklkj2a5.2aiklklkj2a5.2ai3kj3oj4kj2a2.2ai5kj4ae18gd2a
2ai5kj2a5.2acf3a10f3afb2a.2ai4kj2a3n2a4j2k2jkjan3ai5kj2a5.2ai5kj2a5.2ai2kj5o4kj2a2.2ai5kj4aea2ga9ga2gagd2a
2ai5kj2a5.2ac2fa3f6p3fa2fb2a.a2i3kja7n2a8jan3ai5kj2a5.2ai5kj2a5.2ai2kj5oi4kja2.2ai5kj4aeg2a3g6e2g2a2gd2a
2ai5kj2a5.2ac4f4p2q4p4fb4ai4kj11a6jana.2ai5kj2a5.2ai5kj2a5.2ai2kj5oi4kj2a.2ai5kj4ae4g4e2q4e4gd2a
2ai5kj2a5.2a2h3fpa2pa2pa2p2f2hb4ai5k9ij7a2na.2ai5kj2a5.2ai5kj2a5.2aj3kj3o2i4kj2a.2ai5kj4a2h3gea2ea2ea2e2g2hd2a
2ai5kj2a5.2a2b2f3p2ap2a4p3fb4aj15kja7na.2ai5kj2a5.2ai5kj2a5.2a2j3k4i5kj2a.2ai5kj4a2d2g3e2ae2a4e3gd2a
2ai5kj2a5.ana2b2f10p4fb4a12j5kja5na2.2ai5kj2a5.2ai5kj2a5.ana4j9kj2a.2ai5kj3ana2d2g10e4gd2a
2ai5kj2a5.a2na2bf10p4fb3ana12j5kja3na3.2ai5kj2a5.2ai5kj2a5.a2na6j6kj2a.2ai5kj3a2na2dg10e4gd2a
2ai5kj2a5.a3na3b8p5fb3a2n11aj5kj4a4.2ai5kj2a5.2ai5kj2a5.a3n3a3j6kj2a.2ai5kj3a3na3d8e5gd2a
2ai5kj2a6.a3na10b5fb3a13na6kja6.2ai5kj2a5.2ai5kj2a6.a5n3a5kjana.2ai5kj2a.a3na10d5gd2a
2ai5kj2a7.a3n10a5fb2a.a11n2ai5kj2a5.2ai5kj2a5.2ai5kj2a7.a2n5ai4kjana.2ai5kj2a2.a3n10a5gd2a
2ai5kj3a7.a7n3a3c4fb2a2.a8n2a3i5kj2a5.2ai5kj3a4.2ai5kj3a7.2a6i4kjana.2ai5kj2a3.a7n3a3e4gd2a
2ai6k2ija7.a5na4c6fb2a3.8a3i7kj2a5.2ai6k2ija3.2ai6k2ija5.a3i10kja2.2ai5kj2a4.a5na4e6gd2a
2ai4k2j3kja7.a3na2c2f3b4fb2a9.a2ik4j4kj2a5.2ai4k2j3kja2.2ai4k2j3kja3.2ai2k4j7kj4ai5kj2a5.a3na2e2g3d4gd2a
2ai3k4j3kja7.4ac2f4b4fb2a8.a2i2k4j4kj2a5.2ai3k4j3kja.2ai3k4j3kja2.a2i2k4j8kij2ai5kj2a6.4ae2g4d4gd2a
2ai3kj2oj3kj2a8.2ac2fb3o4fb2a7.2ai2kj4o4kj2a5.2ai3kj2oj3kj4ai3kj2oj3kj4ai2kj4o10kjai5kj2a8.2ae2gd3o4gd2a
2aj2kj4o3kj2a8.abcfb4oc3fb2a7.2ai2kj4oi3kj2a5.2aj2kj4o3kj4aj2kj4o3kj4ai2kj4oi5k2j3k2i5kj2a8.adegd4oe3gd2a
2aj2kj4oi2kj2a7.2ab3fb3oc3fb2a7.2aj2kj4oi2kjana5.2aj2kj4oi2kj4aj2kj4oi2kj4aj2kj4oi4k4j9kj2a7.2ad3gd3oe3gd2a
anaj2kj2o2i2kj2a7.anab2fb3oc2f2b2a7.2aj3kj2o2i2kjana5.anaj2kj2o2i2kj3anaj2kj2o2i2kj4aj3k5i3k2j2a2j8kj2a7.anad2gd3oe2g2d2a
ana2j2k3ik2jana7.ana2b2f4cf2bana7.ana2j2k3ik3jana5.ana2j2k3ik2jan2ana2j2k3ik2jan2ana2j8k2ja2na3j5kjana7.ana2d2g4eg2dana
a2na9jana7.a2na9ba2na7.ana10jana6.a2na9jan2a2na9jan2ana11ja4na8jana7.a2na9da2na
.a2na6j2a2na8.a2na7ba3na7.a2n2a6j2a2na7.a2na6j2a2na.a2na6j2a2n2a2n2a8ja6n2a5ja2na8.a2na7da3na
.a3n6a3na9.a3n7a3na9.a3n6a4na7.a3n6a3na2.a3n6a3na2.a3n8a3n2a4n5a2na9.a3n7a3na
2.a11na10.a11na10.a12na9.a11na3.a11na2.a13na2.a10na10.a11na
3.a9na12.a9na12.a10na11.a9na5.a9na4.a11na4.a8na12.a9na
4.a6n2a14.a7na14.2a6n2a13.a6n2a7.a6n2a6.2a8na6.2a5na14.a7na
5.6a17.7a17.6a16.6a10.6a10.8a9.5a16.7a`.split('\n');
const p = new WM.Px(156, 38); ROWS.forEach((r, y) => { let x = 0; r.replace(/(\d*)([a-z.])/g, (_, n, c) => { for (let i = 0; i < (+n || 1); i++, x++) if (PAL[c]) p.set(x, y, PAL[c]); return ''; }); });
/* what they brought to work: a stethoscope on the one coming on duty, an ENT mirror on the one asleep, and a wristband on the raised paw of the ม */
const TOOLS = { K, T: '#2bb3a0', t: '#7fe6d6', D: '#1c7f73', S: '#eef3fb', s: '#a3b1cd', P: '#ff8fa6', B: '#4a7fc8', W: '#ffffff', w: '#d3dcee', R: '#ff6b7f' };
p.rect(27, 24, 7, 8, '#f79a3e').rect(27, 24, 2, 7, '#ffc78a').rect(27, 31, 6, 1, '#d8701f');   // the disc hangs where the toe bean was
p.art(['T................TT', 'TT...............TT', 'DTT.............TTD', '.DTTTTTTTTTTTTTTTD.', '..DtttttttTTTTTTD..', '...DDDDDDDDDtTD....', '............tTD....', '.....KKKKK..tTD....', '....KsSSSsK.tTD....', '...KsSWSSSsKtTD....', '...KSWSPPSSTTD.....', '...KSSSPPSSDD......', '...KsSSSSSsK.......', '....KsSSSsK........', '.....KKKKK.........'], 19, 16, TOOLS);
p.art(['.......KKKKKK......', '......KsSSSSsK.....', '.KKKKKsSWSSSSsKKKKK', 'KBBBBKSWSKKSSSKBBBB', '.KKKKKSSSKKSSSKKKKK', '.....KsSSSSSSsK....', '......KsSSSSsK.....', '.......KKKKKK......'], 134, 2, TOOLS);
p.art(['.KKKKKKKK.', 'KWWWWWWWwK', 'KWRRWBBBwK', 'KWRRWWWWwK', 'KWWWWBBWwK', '.KKKKKKKK.'], 122, 15, TOOLS);
let cv; const W = p.w, H = p.h, EX = 20, EY = 10;
/** WM.logo(centre x, top y, {s: scale, z: false for a still picture without the snoring}) */
WM.logo = (cx, y, o = {}) => {
  const G = WM.G, k = o.s || 1, x = Math.round(cx - W * k / 2), at = (a, b, w, h, c) => G.rect(x + a * k, y + b * k, w * k, h * k, c); G.img(cv = cv || p.canvas(), x, y, { s: k });
  const live = o.z !== false, t = G.t % 4.6; if (live && (t < .13 || (t > .3 && t < .4))) for (const a of [EX, EX + 13]) { at(a, EY, 3, 4, '#f79a3e'); at(a, EY + 2, 3, 1, K); }
  for (let i = 0; i < (live ? 3 : 2); i++) { const q = live ? (G.t * .42 + i / 3) % 1 : .3 + i * .45, s = 2 + (i + 1) % 2, zx = W - 30 + Math.sin(q * 6) * 2 - q * 3, zy = 5 - q * 15; if (q < .08) continue; for (const [d, c] of [[1, K], [0, q < .8 ? '#fff' : '#9fb0dc']]) { at(zx + d, zy + d, s + 1, 1, c); for (let j = 1; j < s; j++) at(zx + s - j + d, zy + j + d, 1, 1, c); at(zx + d, zy + s + d, s + 1, 1, c); } }
};
WM.LOGO = { w: W, h: H };
})();
