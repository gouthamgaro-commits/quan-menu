// Puts the preview stills from `render.mjs preview` on one sheet, to check them at a glance:
// .work/preview-sheet.png
import { createRequire } from "node:module";
import { writeFileSync, readdirSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
const { chromium } = createRequire(import.meta.url)("playwright");
const W = `${dirname(fileURLToPath(import.meta.url))}/.work`;
const files = readdirSync(`${W}/preview`).filter((f) => f.endsWith(".png")).sort((a, b) => parseFloat(a.slice(1)) - parseFloat(b.slice(1)));
writeFileSync(`${W}/sheet.html`, `<body style="margin:0;background:#555;display:grid;grid-template-columns:repeat(5,270px);gap:4px;padding:4px;font:14px sans-serif;color:#fff">${files.map((f) => `<div><img src="preview/${f}" style="width:270px;display:block">${f}</div>`).join("")}</body>`);
const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
const p = await (await b.newContext({ viewport: { width: 1374, height: 900 } })).newPage();
await p.goto(`file://${W}/sheet.html`);
await p.waitForTimeout(600);
await p.screenshot({ path: `${W}/preview-sheet.png`, fullPage: true });
await b.close();
console.log(`${W}/preview-sheet.png`);
