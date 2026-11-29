// Title-card overlays as transparent 1920x1080 PNGs, in the game's own type (Cinzel, IM Fell English) and colours.
const { chromium } = require('playwright');
const CARDS = {
  c1: `<div class="low"><div class="k">Ravenmoor</div><div class="l">A town in the shadow of a sleeping god</div></div>`,
  c2: `<div class="low"><div class="l">Where every soul lives a life of its own</div></div>`,
  c3: `<div class="low"><div class="k">Stealth</div><div class="l">Strike unseen</div></div>`,
  c4: `<div class="low"><div class="k">Steel</div><div class="l">Cross swords with the watch</div></div>`,
  c5: `<div class="low"><div class="k">Bow</div><div class="l">Loose from the dark</div></div>`,
  m1: `<div class="word">Trolls</div>`,
  m2: `<div class="word">The risen dead</div>`,
  m3: `<div class="word">Hellspawn</div>`,
  c6: `<div class="low"><div class="l">Steal a god's crown…</div></div>`,
  c7: `<div class="low"><div class="l">…and run.</div></div>`,
  title: `<div class="shade"></div><div class="title"><div class="kick">A tale of blade and shadow</div><h1>Crows of<br>Ravenmoor</h1><div class="rule"></div><div class="tags">Sword · Bow · Shadow · Bro</div></div>`,
  cta: `<div class="cta"><span>Free to play in your browser</span><i></i><span>Phone &amp; PC</span></div>`,
};
const CSS = `
html, body { margin: 0; width: 1920px; height: 1080px; background: transparent; overflow: hidden; }
body { font-family: "IM Fell English", Georgia, serif; color: #ece3ca; }
.low { position: absolute; left: 0; right: 0; bottom: 118px; text-align: center; }
.k { font: 700 24px/1 "Cinzel", serif; letter-spacing: 0.42em; margin-right: -0.42em; color: #e9b84a; text-transform: uppercase; margin-bottom: 18px; text-shadow: 0 2px 14px rgba(0,0,0,0.9); }
.l { font: 400 italic 58px/1.15 "IM Fell English", serif; text-shadow: 0 3px 22px rgba(0,0,0,0.95), 0 0 2px rgba(0,0,0,0.8); }
.word { position: absolute; left: 0; right: 0; bottom: 110px; text-align: center; font: 900 112px/1 "Cinzel", serif; letter-spacing: 0.08em; margin-right: -0.08em; text-transform: uppercase; color: #ffd775;
  text-shadow: 0 0 28px rgba(255, 120, 40, 0.55), 0 6px 30px rgba(0,0,0,0.95); }
.shade { position: absolute; inset: 0; background: linear-gradient(90deg, rgba(5,7,13,0.78) 0%, rgba(5,7,13,0.55) 34%, rgba(5,7,13,0) 62%); }
.title { position: absolute; left: 140px; top: 250px; }
.kick { font: 700 25px/1 "Cinzel", serif; letter-spacing: 0.46em; color: #e9b84a; text-transform: uppercase; margin-bottom: 30px; }
h1 { display: inline-block; padding-right: 0.1em; margin: 0; font: 900 118px/0.98 "Cinzel", serif; letter-spacing: 0.03em; text-transform: uppercase;
  background: linear-gradient(180deg, #fff3d2 0%, #ece3ca 48%, #e9b84a 100%); -webkit-background-clip: text; background-clip: text; color: transparent;
  filter: drop-shadow(0 6px 24px rgba(0,0,0,0.85)); }
.rule { width: 420px; height: 2px; margin: 38px 0 30px; background: linear-gradient(90deg, #e9b84a, rgba(233,184,74,0)); }
.tags { font: 400 italic 44px/1.2 "IM Fell English", serif; color: #ece3ca; text-shadow: 0 3px 16px rgba(0,0,0,0.9); }
.cta { position: absolute; left: 140px; bottom: 120px; display: flex; align-items: center; gap: 26px; font: 700 30px/1 "Cinzel", serif; letter-spacing: 0.2em; text-transform: uppercase; color: #ffd775; text-shadow: 0 2px 14px rgba(0,0,0,0.9); }
.cta i { width: 9px; height: 9px; background: #e9b84a; transform: rotate(45deg); }
`;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  for (const [k, html] of Object.entries(CARDS)) {
    await p.setContent(`<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@500;700;900&family=IM+Fell+English:ital@0;1&display=block" rel="stylesheet">
<style>${CSS}</style></head><body>${html}</body></html>`, { waitUntil: 'networkidle' });
    await p.evaluate(() => Promise.all(['900 40px Cinzel', '700 40px Cinzel', 'italic 40px "IM Fell English"', '40px "IM Fell English"'].map((f) => document.fonts.load(f))));
    const ok = await p.evaluate(() => document.fonts.check('900 40px Cinzel') && document.fonts.check('italic 40px "IM Fell English"'));
    await p.screenshot({ path: `cards/${k}.png`, omitBackground: true });
    console.log(k, ok ? 'fonts ok' : 'FONT MISSING');
  }
  await b.close();
})();
