// Render trailer shots frame by frame: virtual time, one logic+render step per frame, read the WebGL canvas.
// usage: node trailer.js <outdir> <shot,shot,...> [--preview] [--size=WxH] [--dsf=N] [--quality=low|medium|high]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const INIT = fs.readFileSync(__dirname + '/init.js', 'utf8'), SHOTS = fs.readFileSync(__dirname + '/shots.page.js', 'utf8');
(async () => {
  const [out, list] = process.argv.slice(2), preview = process.argv.includes('--preview');
  const size = (process.argv.find((a) => a.startsWith('--size=')) || '').slice(7), dsf = +((process.argv.find((a) => a.startsWith('--dsf=')) || '').slice(6)) || 1;
  const qual = (process.argv.find((a) => a.startsWith('--quality=')) || '').slice(10) || (preview ? 'low' : 'medium');
  const W = size ? +size.split('x')[0] : preview ? 448 : 1280, H = size ? +size.split('x')[1] : Math.round(W * 9 / 16), every = preview ? 6 : 1;
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const name of list.split(',')) {
    const dir = path.join(out, name); fs.mkdirSync(dir, { recursive: true });
    const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: dsf });
    p.on('pageerror', e => console.log(name, 'PAGEERROR', e.message));
    p.on('console', m => { if (m.type() === 'error' || m.text().startsWith('[shot]')) console.log(name, m.text()); });
    await p.addInitScript(INIT.replace('QUALITY', qual));
    await p.addInitScript(SHOTS);
    await p.goto('http://localhost:8765/index.html');
    await p.waitForFunction(() => window.__game && !document.getElementById('menu').classList.contains('hidden'), null, { timeout: 180000 });
    const frames = await p.evaluate((name) => {
      const g = window.__game, s = window.SHOTS[name];
      g.startGame();
      s.setup(g);
      window.__shotT = 0;
      window.__cine = (cam, Gt, dt) => { if (s.hide) g.pRig.root.visible = false; if (s.cam) s.cam(cam, window.__shotT, g); };
      window.__capStart();
      return s.frames;
    }, name);
    await p.waitForFunction(() => window.__capReady());
    // warm-up frames so first-frame shader compiles and the dt clamp don't land in the shot
    for (let k = 0; k < 6; k++) await p.evaluate(() => window.__step(1 / 30));
    const t0 = Date.now();
    for (let i = 0; i < frames; i++) {
      const shoot = i % every === 0;
      const url = await p.evaluate(({ name, i, shoot }) => {
        const g = window.__game, s = window.SHOTS[name], t = i / 30, dt = s.dt ? s.dt(t) : 1 / 30;
        window.__shotT = t;
        if (s.each) s.each(g, i, t);
        // previews skip the render on frames they don't keep and only run the game logic
        if (!shoot) { g.G.t += dt; g.logic(dt); return null; }
        window.__step(dt);
        return document.getElementById('c').toDataURL('image/jpeg', 0.95);
      }, { name, i, shoot });
      if (url) fs.writeFileSync(path.join(dir, `f${String(i).padStart(4, '0')}.jpg`), Buffer.from(url.split(',')[1], 'base64'));
      if (i % 30 === 29) console.log(name, i + 1, '/', frames, ((Date.now() - t0) / (i + 1) / 1000).toFixed(2), 's/frame');
    }
    await p.close();
  }
  await b.close();
})();
