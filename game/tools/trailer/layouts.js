// Poster typography and the vertical video's frame, rendered as transparent PNGs.
const { chromium } = require('playwright');
const FONTS = '<link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@500;700;900&family=IM+Fell+English:ital@0;1&display=block" rel="stylesheet">';
const BASE = `html, body { margin: 0; background: transparent; overflow: hidden; color: #ece3ca; font-family: "IM Fell English", serif; }
.kick { font: 700 22px/1 "Cinzel", serif; letter-spacing: 0.46em; margin-right: -0.46em; color: #e9b84a; text-transform: uppercase; }
h1 { margin: 0; font: 900 104px/0.96 "Cinzel", serif; letter-spacing: 0.02em; text-transform: uppercase; display: inline-block; padding: 0 0.06em;
  background: linear-gradient(180deg, #fff3d2 0%, #ece3ca 45%, #e9b84a 100%); -webkit-background-clip: text; background-clip: text; color: transparent;
  filter: drop-shadow(0 6px 22px rgba(0,0,0,0.75)); }
.tag { font: 400 italic 40px/1.2 "IM Fell English", serif; text-shadow: 0 3px 16px rgba(0,0,0,0.9); }
.cta { display: inline-flex; align-items: center; gap: 18px; font: 700 23px/1 "Cinzel", serif; letter-spacing: 0.2em; text-transform: uppercase; color: #ffd775; text-shadow: 0 2px 12px rgba(0,0,0,0.9); }
.cta i { width: 8px; height: 8px; background: #e9b84a; transform: rotate(45deg); }
.rule { width: 300px; height: 2px; margin: 0 auto; background: linear-gradient(90deg, rgba(233,184,74,0), #e9b84a, rgba(233,184,74,0)); }
.c { text-align: center; }`;
const JOBS = [
  { out: 'poster_overlay.png', w: 1080, h: 1350, dsf: 1.5, html: `
    <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(5,7,13,0.72) 0%,rgba(5,7,13,0.25) 22%,rgba(5,7,13,0) 34%,rgba(5,7,13,0) 66%,rgba(5,7,13,0.55) 82%,rgba(5,7,13,0.85) 100%)"></div>
    <div class="c" style="position:absolute;left:0;right:0;top:70px"><div class="kick">A tale of blade and shadow</div><div style="height:26px"></div><h1>Crows of<br>Ravenmoor</h1></div>
    <div class="c" style="position:absolute;left:0;right:0;bottom:78px"><div class="tag">Steal a god’s crown. Then run.</div><div style="height:26px"></div><div class="rule"></div><div style="height:28px"></div>
      <div class="cta"><span>Free to play in your browser</span><i></i><span>Phone &amp; PC</span></div></div>` },
  { out: 'v_top.png', w: 1080, h: 1920, dsf: 1, html: `
    <div class="c" style="position:absolute;left:0;right:0;top:300px"><div class="kick" style="font-size:24px">A tale of blade and shadow</div><div style="height:28px"></div><h1 style="font-size:96px">Crows of<br>Ravenmoor</h1></div>` },
  { out: 'v_bottom.png', w: 1080, h: 1920, dsf: 1, html: `
    <div class="c" style="position:absolute;left:0;right:0;top:1380px"><div class="tag" style="font-size:44px">Sword · Bow · Shadow · Bro</div><div style="height:34px"></div><div class="rule"></div><div style="height:34px"></div>
      <div class="cta" style="font-size:26px"><span>Play free in your browser</span></div><div style="height:16px"></div><div class="cta" style="font-size:26px"><span>Phone &amp; PC</span></div></div>` },
];
(async () => {
  const b = await chromium.launch();
  for (const j of JOBS) {
    const p = await b.newPage({ viewport: { width: j.w, height: j.h }, deviceScaleFactor: j.dsf });
    await p.setContent(`<!doctype html><html><head><meta charset="utf-8">${FONTS}<style>${BASE}</style></head><body style="width:${j.w}px;height:${j.h}px">${j.html}</body></html>`, { waitUntil: 'networkidle' });
    await p.evaluate(() => Promise.all(['900 40px Cinzel', '700 40px Cinzel', 'italic 40px "IM Fell English"'].map((f) => document.fonts.load(f))));
    await p.screenshot({ path: j.out, omitBackground: true });
    await p.close();
    console.log('wrote', j.out);
  }
  await b.close();
})();
