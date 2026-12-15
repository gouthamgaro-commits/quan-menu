const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const cues = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  const b = await chromium.launch();
  const p = await b.newPage();
  p.on('pageerror', e => console.log('PAGEERROR', e.message));
  p.on('console', m => console.log('console', m.text()));
  await p.goto('http://localhost:8765/README.md');
  await p.addScriptTag({ content: fs.readFileSync(__dirname + '/score.page.js', 'utf8') });
  const r = await p.evaluate((c) => window.renderScore(c), cues);
  fs.writeFileSync(process.argv[3], Buffer.from(r.b64, 'base64'));
  console.log('wrote', process.argv[3], 'peak', r.peak.toFixed(3));
  await b.close();
})();
