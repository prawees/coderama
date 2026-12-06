// Writes the whole ER floor as one picture, to check a map change at a glance: npx tsx scripts/export-map.ts out.png
import { writeFileSync } from "fs";
import { deflateSync } from "zlib";
import { getMap } from "../lib/world/maps";
import { composePreview } from "../lib/world/render";
import { hexToRgb, PixelGrid } from "../lib/pixel/grid";

function crc(buf: Buffer) { let c = ~0; for (const b of buf) { c ^= b; for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1; } return ~c >>> 0; }
function chunk(type: string, data: Buffer) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type), data]);
  const sum = Buffer.alloc(4); sum.writeUInt32BE(crc(body));
  return Buffer.concat([len, body, sum]);
}
function png(g: PixelGrid, scale: number) {
  const W = g.w * scale, H = g.h * scale, raw = Buffer.alloc((W * 4 + 1) * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const px = g.get(Math.floor(x / scale), Math.floor(y / scale));
    if (!px) continue;
    const [r, gg, b] = hexToRgb(px);
    raw.set([r, gg, b, 255], y * (W * 4 + 1) + 1 + x * 4);
  }
  const head = Buffer.alloc(13); head.writeUInt32BE(W, 0); head.writeUInt32BE(H, 4); head[8] = 8; head[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", head), chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
}
writeFileSync(process.argv[2] || "er-map.png", png(composePreview(getMap("ER_MAIN", "rama"), "rama"), 3));
