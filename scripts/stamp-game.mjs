// Runs after `next build` and from scripts/siren/pack.sh. The front page (public/index.html) and the teacher's page (teach.html) ask for their files with ?v=dev; here
// "dev" becomes a fingerprint of those files, so a phone can keep them for a year and still gets every change at once.
// Each page's scripts are also put into one file, and its stylesheets into another. A phone then asks for five things instead of thirty: when a whole class
// scans the code on hospital Wi-Fi they are one address to the host, and the host shuts an address out that asks too much.
// Comments and line breaks are left out of that file, names stay as they are. Beside it lies the same file as .br, packed as tight as it goes: the host's own quick compression
// makes 550 KB of the script, this makes 270, and forty phones on one Wi-Fi notice. public/.htaccess hands it to every browser that understands it.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { brotliCompressSync, constants } from "node:zlib";
const out = process.argv[2] || "out", h = createHash("sha1"), read = (f) => readFileSync(join(out, f), "utf8");
const walk = (d) => readdirSync(d).sort().flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
if (!existsSync(join(out, "game"))) { console.log("stamp-game: no out/game, nothing to do"); process.exit(0); }
for (const f of [...walk(join(out, "game")).filter((f) => !/[\\/]all-[a-z]+\.(js|css)(\.br)?$/.test(f)), join(out, "og.jpg"), ...["index.html", "teach.html", "sw.js"].map((f) => join(out, f)).filter(existsSync)]) h.update(f.slice(out.length)).update(readFileSync(f));
const v = h.digest("hex").slice(0, 8), said = [], need = {};
let thin = async (s) => s; try { const { minify } = createRequire(import.meta.url)("next/dist/compiled/terser"); thin = async (s) => (await minify(s, { compress: false, mangle: false, format: { comments: false } })).code; } catch { console.log("stamp-game: no node_modules, the scripts keep their comments"); }
for (const name of ["index", "teach"].filter((n) => existsSync(join(out, `${n}.html`)))) {
  let page = read(`${name}.html`);
  /** all tags of one kind become one tag where the first of them stood. They follow each other in the page, so nothing changes places */
  const one = (tag, file, make, join1) => {
    const all = [...page.matchAll(tag)]; if (all.length < 2) return; const files = all.map((m) => m[1]); writeFileSync(join(out, file), files.map((f) => `/* ${f} */\n${join1(f)}`).join("\n"));
    page = page.replace(all[0][0], `${make(file)}\n`); for (const m of all.slice(1)) page = page.replace(m[0], ""); said.push(`${file.slice(5)} ${files.length} files`);
  };
  one(/<script src="(\/game\/[^"?]+)\?v=dev"><\/script>\n?/g, `/game/all-${name}.js`, (f) => `<script src="${f}?v=dev"></script>`, (f) => `${read(f)}\n;`);
  one(/<link rel="stylesheet" href="(\/game\/[^"?]+)\?v=dev">\n?/g, `/game/all-${name}.css`, (f) => `<link rel="stylesheet" href="${f}?v=dev">`, (f) => read(f).replace(/url\((['"]?)(?!data:|https?:|\/)([^'")]+)\1\)/g, (_, q, u) => `url(${q}${dirname(f)}/${u}${q})`));
  for (const f of [`game/all-${name}.js`, `game/all-${name}.css`].map((f) => join(out, f)).filter(existsSync)) {
    if (f.endsWith(".js")) writeFileSync(f, await thin(readFileSync(f, "utf8"))); const b = readFileSync(f);
    writeFileSync(`${f}.br`, brotliCompressSync(b, { params: { [constants.BROTLI_PARAM_QUALITY]: 11, [constants.BROTLI_PARAM_SIZE_HINT]: b.length } }));
  }
  page = page.replace('<link rel="preload" href="/game/js/engine.js?v=dev" as="script">', `<link rel="preload" href="/game/all-${name}.js?v=dev" as="script">`);
  page = page.replaceAll("?v=dev", `?v=${v}`); writeFileSync(join(out, `${name}.html`), page);
  /* what this page needs to open without a net (public/sw.js): itself, its script and stylesheet, the letters that the stylesheet asks for, and the icons */
  const asks = [...page.matchAll(/(?:src|href)="(\/(?!\/)[^"]+\.(?:js|css|png|json)(?:\?v=[0-9a-f]+)?)"/g)].map((m) => m[1]), css = asks.filter((f) => /\.css/.test(f)).flatMap((f) => [...read(f.split("?")[0]).matchAll(/url\((['"]?)(\/[^'")]+)\1\)/g)].map((m) => m[2]));
  need[name] = [...new Set([name === "index" ? "/" : `/${name}`, ...asks, ...css])].filter((f) => f === "/" || f === `/${name}` || existsSync(join(out, f.split("?")[0])));
}
if (existsSync(join(out, "sw.js"))) writeFileSync(join(out, "sw.js"), read("sw.js").replace("const STAMP = 'dev';", `const STAMP = '${v}';`).replace("const NEED = {};", `const NEED = ${JSON.stringify(need)};`));
console.log(`stamp-game: ${v}, ${said.join(", ")}`);
