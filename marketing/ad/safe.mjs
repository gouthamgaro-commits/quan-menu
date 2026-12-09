// Step 3 of README.md: blurs the sample bank QR and account lines into the pay screen itself
// (.work/shots/pay-safe.png), so no frame of the ad shows them clearly.
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
const S = `${dirname(fileURLToPath(import.meta.url))}/.work/shots`;
const b = JSON.parse(readFileSync(`${S}/shots.json`, "utf8")).pay.boxes;
const k = 2, pad = 10;
const q = { x: (b.qr.x - pad) * k, y: (b.qr.y - pad) * k, w: (b.qr.w + 2 * pad) * k, h: (b.qr.h + 2 * pad) * k };
const x0 = Math.min(b.acct.x, b.nm.x) - 6, x1 = Math.max(b.acct.x + b.acct.w, b.nm.x + b.nm.w) + 6;
const a = { x: x0 * k, y: (b.acct.y - 4) * k, w: (x1 - x0) * k, h: (b.nm.y + b.nm.h - b.acct.y + 8) * k };
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", `${S}/pay.png`, "-filter_complex",
  `[0]crop=${q.w}:${q.h}:${q.x}:${q.y},boxblur=24:4[q];[0]crop=${a.w}:${a.h}:${a.x}:${a.y},boxblur=12:3[a];[0][q]overlay=${q.x}:${q.y}[t];[t][a]overlay=${a.x}:${a.y}`,
  `${S}/pay-safe.png`]);
console.log("pay-safe.png", JSON.stringify({ q, a }));
