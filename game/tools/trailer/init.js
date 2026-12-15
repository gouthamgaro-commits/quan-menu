(() => {
  const realRAF = window.requestAnimationFrame.bind(window);
  let cap = false, q = [], vt = 0;
  window.requestAnimationFrame = (cb) => { if (cap) { q.push(cb); return 1; } return realRAF(cb); };
  window.__capStart = () => { cap = true; vt = performance.now() + 200; };
  window.__capReady = () => q.length > 0;
  window.__step = (dt) => { vt += dt * 1000; const cbs = q; q = []; for (const cb of cbs) cb(vt); };
  try { localStorage.setItem('ravenmoor.settings', JSON.stringify({ quality: 'QUALITY' })); localStorage.setItem('ravenmoor.view', '3'); } catch (e) {}
})();
