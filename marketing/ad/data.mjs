// Writes .work/data.js for stage.html and poster.html: the captured screens (with the blurred pay
// screen) and the QR code to the live sample menu.
import { createRequire } from "node:module";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
const A = dirname(fileURLToPath(import.meta.url));
const QR = createRequire(`${A}/../../package.json`)("qrcode");
export async function writeData() {
  const shots = JSON.parse(readFileSync(`${A}/.work/shots/shots.json`, "utf8"));
  shots.pay.file = "pay-safe.png";
  const svg = await QR.toString("https://quan-menu-indol.vercel.app/m/demo", { type: "svg", margin: 0, errorCorrectionLevel: "M" });
  writeFileSync(`${A}/.work/data.js`, `window.SHOTS = ${JSON.stringify(shots)};\nwindow.QR_SVG = ${JSON.stringify(svg)};\n`);
}
