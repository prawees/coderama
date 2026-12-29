// Runs after `next build`. The front page (public/index.html) and the teacher's page (teach.html) ask for their files with ?v=dev; here "dev" becomes a fingerprint of those files,
// so a phone can keep them for a year and still gets every change at once.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const out = "out", h = createHash("sha1");
const walk = (d) => readdirSync(d).sort().flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
if (!existsSync(join(out, "game"))) { console.log("stamp-game: no out/game, nothing to do"); process.exit(0); }
for (const f of [...walk(join(out, "game")), join(out, "og.jpg")]) h.update(f).update(readFileSync(f));
const v = h.digest("hex").slice(0, 8);
for (const page of ["index.html", "teach.html"].map((f) => join(out, f)).filter(existsSync)) writeFileSync(page, readFileSync(page, "utf8").replaceAll("?v=dev", `?v=${v}`));
console.log(`stamp-game: ${v}`);
