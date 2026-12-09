// Step 5 of README.md: the posters, Vietnamese and English, 4:5 (feed) and 9:16 (story):
// .work/out/quan-poster-<feed|story>[-en].png
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { writeData } from "./data.mjs";
const { chromium } = createRequire(import.meta.url)("playwright");
const A = dirname(fileURLToPath(import.meta.url));
await writeData();
mkdirSync(`${A}/.work/out`, { recursive: true });
const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
for (const lang of ["vi", "en"]) for (const [p, w, h] of [["feed", 1080, 1350], ["story", 1080, 1920]]) {
  const pg = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 })).newPage();
  const errs = []; pg.on("pageerror", (e) => errs.push(e.message));
  await pg.goto(`file://${A}/poster.html?p=${p}&lang=${lang}`);
  await pg.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode().catch(() => {}))); });
  await pg.waitForTimeout(400);
  await pg.screenshot({ path: `${A}/.work/out/quan-poster-${p}${lang === "en" ? "-en" : ""}.png` });
  console.log(lang, p, errs.length ? errs : "ok");
}
await b.close();
