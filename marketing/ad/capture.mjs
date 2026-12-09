// Step 2 of README.md: captures the real app, screen by screen, while ordering from the sample menu
// in English at table 5. Writes .work/shots/*.png and shots.json: where each tapped button is, and
// the colour at the top of each screen (for the phone's status bar in the ad).
import { createRequire } from "node:module";
import { writeFileSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
const { chromium } = createRequire(import.meta.url)("playwright");
const OUT = `${dirname(fileURLToPath(import.meta.url))}/.work/shots`;
mkdirSync(OUT, { recursive: true });
const BASE = "http://localhost:3100";

const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: "en-US", colorScheme: "light" })).newPage();
const shots = {};
const box = async (loc) => {
  const r = await loc.boundingBox();
  return r && { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) };
};
const top = () => p.evaluate(() => window.scrollTo(0, 0));
async function shot(name, boxes = {}) {
  await p.mouse.move(1, 1);
  await p.waitForTimeout(700);
  const file = `${OUT}/${name}.png`;
  await p.screenshot({ path: file });
  // The colour of the pixel at the top middle of the screen.
  const [r, g, bl] = execFileSync("ffmpeg", ["-loglevel", "error", "-i", file, "-vf", "crop=1:1:390:2", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"]);
  const out = {};
  for (const [k, v] of Object.entries(boxes)) out[k] = await v;
  shots[name] = { file: `${name}.png`, bar: `rgb(${r},${g},${bl})`, dark: 0.299 * r + 0.587 * g + 0.114 * bl < 140, boxes: out };
  console.log("shot", name, JSON.stringify(out));
}

await p.goto(BASE + "/m/demo?b=5");
// Photos load lazily: scroll through once so every one is in before the screenshots.
await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); } window.scrollTo(0, 0); });
await p.waitForFunction(() => [...document.images].every((i) => i.complete));
const card = (t) => p.locator(".dish", { hasText: t });
await shot("en", { say: box(card("Broken rice").locator(".say")), add: box(card("Broken rice").getByRole("button", { name: "Add one" })), lang: box(p.locator(".lang-btn")) });
await p.locator(".lang-btn").click();
await shot("lang", { ko: box(p.getByRole("button", { name: "한국어" })) });
await p.getByRole("button", { name: "한국어" }).click();
await top();
await shot("ko");
for (const [k, label] of [["zh", "中文"], ["ja", "日本語"]]) {
  await top();
  await p.locator(".lang-btn").click();
  await p.getByRole("button", { name: label }).click();
  await top();
  await shot(k);
}
await top();
await p.locator(".lang-btn").click();
await p.getByRole("button", { name: "English" }).click();
await top();
await card("Broken rice").getByRole("button", { name: "Add one" }).click();
await top();
await shot("added1", { add: box(card("Broken rice").getByRole("button", { name: "Add one" })), bar: box(p.locator(".m-foot .btn")) });
// Down to the drinks, the iced coffee in the middle of the screen.
await p.evaluate(() => {
  const el = [...document.querySelectorAll(".dish")].find((d) => d.textContent.includes("Iced coffee"));
  window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 300);
});
await shot("drinks", { add: box(card("Iced coffee").getByRole("button", { name: "Add one" })) });
await card("Iced coffee").getByRole("button", { name: "Add one" }).click();
await shot("added2", { bar: box(p.locator(".m-foot .btn")) });
await p.locator(".m-foot .btn").click();
await shot("yours", { note: box(p.locator(".yours .chip", { hasText: "Take away" })), go: box(p.locator(".yours .y-go")), card: box(p.locator(".yours-card")) });
await p.locator(".yours .chip", { hasText: "Take away" }).click();
await shot("yours2", { go: box(p.locator(".yours .y-go")) });
await p.locator(".yours .y-go").click();
await shot("order", { read: box(p.locator(".order .readout")), pay: box(p.locator(".order .paybtn")), card: box(p.locator(".order")) });
await p.locator(".order .paybtn").click();
await p.locator(".paybox img").waitFor();
await p.evaluate(() => {
  const wrap = document.querySelector(".order-wrap"), qr = document.querySelector(".paybox img");
  wrap.scrollTop += qr.getBoundingClientRect().top - 260;
});
await shot("pay", { qr: box(p.locator(".paybox img")), acct: box(p.locator(".paywho span").first()), nm: box(p.locator(".paywho span").last()), read: box(p.locator(".order .readout")) });
writeFileSync(`${OUT}/shots.json`, JSON.stringify(shots, null, 1));
await b.close();
console.log("done");
