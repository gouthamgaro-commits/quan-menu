// Step 4 of README.md: renders the video ad.
//   node render.mjs full <vi|en> <916|45>             every frame, then .work/out/quan-ad-<lang>-<9x16|4x5>.mp4
//   node render.mjs preview <vi|en> <916|45> [times]  a few stills in .work/preview/ (see sheet.mjs)
import { createRequire } from "node:module";
import { mkdirSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { writeData } from "./data.mjs";
const { chromium } = createRequire(import.meta.url)("playwright");
const A = dirname(fileURLToPath(import.meta.url)), W = `${A}/.work`;
const [mode = "preview", lang = "vi", fmt = "916", times] = process.argv.slice(2);
const FPS = 30;
const H = fmt === "45" ? 1350 : 1920;

await writeData();
const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
const p = await (await b.newContext({ viewport: { width: 1080, height: H }, deviceScaleFactor: 1 })).newPage();
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
await p.goto(`file://${A}/stage.html?lang=${lang}&fmt=${fmt}`);
// Draw every scene once so all fonts load, then wait for fonts and pictures.
for (const t of [0.5, 2, 5, 8, 9.5, 11.5, 17, 20.5, 24, 28]) await p.evaluate((t) => window.render(t), t);
await p.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode().catch(() => {}))); });
await p.waitForTimeout(300);
if (errors.length) { console.log("page errors:", errors); process.exit(1); }
const duration = await p.evaluate(() => window.DURATION);

if (mode === "preview") {
  rmSync(`${W}/preview`, { recursive: true, force: true });
  mkdirSync(`${W}/preview`, { recursive: true });
  const ts = (times || "1.2,2.7,4.6,7.3,8.2,11.6,13.75,17.0,19.6,21.0,24.0,28.5").split(",").map(Number);
  for (const t of ts) {
    await p.evaluate((t) => window.render(t), t);
    await p.screenshot({ path: `${W}/preview/t${t.toFixed(2)}.png` });
  }
  console.log("preview", lang, fmt, ts.join(" "));
} else {
  const dir = `${W}/frames-${lang}-${fmt}`;
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  mkdirSync(`${W}/out`, { recursive: true });
  const n = Math.round(duration * FPS);
  const t0 = Date.now();
  for (let f = 0; f < n; f++) {
    await p.evaluate((t) => window.render(t), f / FPS);
    await p.screenshot({ path: `${dir}/f${String(f).padStart(4, "0")}.jpg`, type: "jpeg", quality: 93 });
    if (f % 300 === 0) console.log(`${lang}-${fmt} frame ${f}/${n} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  const out = `${W}/out/quan-ad-${lang}-${fmt === "45" ? "4x5" : "9x16"}.mp4`;
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", String(FPS), "-i", `${dir}/f%04d.jpg`,
    "-c:v", "libx264", "-profile:v", "high", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p", "-movflags", "+faststart", out]);
  rmSync(dir, { recursive: true, force: true });
  console.log("encoded", out);
}
await b.close();
