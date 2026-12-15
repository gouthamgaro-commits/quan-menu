// The trailer score, played on the game's own synth (js/audio.js) into an OfflineAudioContext.
// window.renderScore(cues) -> base64 16-bit stereo WAV
window.renderScore = async (C) => {
  const { Sfx } = await import('/js/audio.js');
  const SR = 44100, DUR = C.dur, off = new OfflineAudioContext(2, Math.ceil(SR * DUR), SR);
  let clock = 0;
  const ctx = new Proxy(off, { get(t, k) { if (k === 'currentTime') return clock; if (k === 'state') return 'running'; const v = Reflect.get(t, k); return typeof v === 'function' ? v.bind(t) : v; } });
  const sfx = new Sfx(); sfx.ctx = ctx;
  // the same chain as Sfx.init, minus the live timers
  const comp = off.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.25;
  sfx.out = off.createGain(); sfx.out.gain.value = 0.9; sfx.out.connect(comp); comp.connect(off.destination);
  sfx.mus = off.createGain(); sfx.mus.gain.value = 0.85; sfx.mus.connect(sfx.out);
  const nb = sfx.noiseBuf = off.createBuffer(1, SR * 2, SR); { const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  // a short plate reverb so the drums and choir sit in a hall
  const conv = off.createConvolver(); { const n = SR * 2.6, ir = off.createBuffer(2, n, SR); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2); } conv.buffer = ir; }
  const wet = off.createGain(); wet.gain.value = 0.22; sfx.out.connect(conv); conv.connect(wet); wet.connect(comp);

  const Q = [];
  const at = (t, fn) => Q.push({ t, fn });
  const realST = window.setTimeout;
  window.setTimeout = (fn, ms) => { Q.push({ t: clock + (ms || 0) / 1000, fn }); return 0; };
  const M = (fn) => () => { sfx._bus = sfx.mus; try { fn(); } finally { sfx._bus = null; } };

  // ---- beds: wind and the low drone, shaped by automation over the whole cut
  {
    const w = off.createBufferSource(); w.buffer = nb; w.loop = true;
    const wf = off.createBiquadFilter(); wf.type = 'lowpass'; wf.frequency.value = 380;
    const wg = off.createGain(); wg.gain.setValueAtTime(0, 0); wg.gain.linearRampToValueAtTime(0.09, 2.5); wg.gain.setValueAtTime(0.09, C.stealth); wg.gain.linearRampToValueAtTime(0.04, C.stealth + 2); wg.gain.linearRampToValueAtTime(0.0, DUR);
    w.connect(wf); wf.connect(wg); wg.connect(sfx.out); w.start(0);
    const df = off.createBiquadFilter(); df.type = 'lowpass'; df.frequency.setValueAtTime(240, 0); df.frequency.linearRampToValueAtTime(520, C.god + 3.5); df.frequency.linearRampToValueAtTime(900, C.title + 0.2); df.frequency.linearRampToValueAtTime(260, DUR);
    const dg = off.createGain(); dg.gain.setValueAtTime(0, 0); dg.gain.linearRampToValueAtTime(0.07, 3); dg.gain.setValueAtTime(0.07, C.god); dg.gain.linearRampToValueAtTime(0.13, C.title); dg.gain.setValueAtTime(0.13, C.title + 2.5); dg.gain.linearRampToValueAtTime(0, DUR);
    for (const f of [73.42, 110.0, 73.9, 36.71]) { const o = off.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.connect(df); o.start(0); o.stop(DUR); }
    df.connect(dg); dg.connect(sfx.mus);
  }
  const S = [146.83, 164.81, 174.61, 196.0, 220.0, 246.94, 261.63, 293.66, 329.63, 349.23, 440.0];
  const drum = (t, g = 0.36, f = 62) => at(t, M(() => { sfx.tone(f, 0.32, { type: 'sine', gain: g, f2: 36 }); sfx.noise(0.07, { type: 'lowpass', f: 900, gain: g * 0.4 }); }));
  const snare = (t, g = 0.06) => at(t, M(() => sfx.noise(0.06, { f: 2400, q: 1, gain: g })));
  const hit = (t, g = 1) => at(t, M(() => { sfx.tone(48, 1.1, { type: 'sine', gain: 0.55 * g, f2: 26 }); sfx.noise(0.5, { type: 'lowpass', f: 1600, f2: 90, gain: 0.45 * g }); sfx.tone(97, 0.5, { type: 'triangle', gain: 0.12 * g, f2: 60 }); }));
  const sweep = (t, d, g = 0.18) => at(t, () => sfx.noise(d, { type: 'bandpass', f: 250, f2: 4200, q: 1.4, gain: g, attack: d * 0.9 }));

  // ---- 1. establish: bell, crows
  at(0.25, () => { for (const [f, g] of [[220, 0.2], [440, 0.12], [554, 0.08], [659, 0.07], [1108, 0.03]]) sfx.tone(f, 3.2, { gain: g * 0.8 }); });
  at(2.2, () => { for (const [f, g] of [[220, 0.2], [440, 0.12], [554, 0.08], [659, 0.07], [1108, 0.03]]) sfx.tone(f, 2.6, { gain: g * 0.55 }); });
  for (const t of [1.1, 1.38, 1.7]) at(t, () => sfx.caw(0.9));
  at(1.05, () => sfx.flap(0.6));
  // a slow lament over the walls
  [[0.6, 7], [1.5, 6], [2.1, 4], [3.0, 3], [3.6, 4]].forEach(([t, n]) => at(t, M(() => sfx.pluck(S[n], 0.06))));

  // ---- 2. market: the bard's tune, quick and in six
  {
    const tune = [7, 9, 8, 7, 4, 5, 4, 3, 2, 3, 4, 7, 8, 9, 10, 9, 8, 7, 5, 4, 3, 4, 7, 7];
    const step = 0.145;
    tune.forEach((n, i) => { const t = C.market + 0.05 + i * step; if (t < C.stealth - 0.1) at(t, M(() => { sfx.pluck(S[n], i % 3 === 0 ? 0.11 : 0.075); if (i % 6 === 0) sfx.pluck(S[0] / 2, 0.06); })); });
    for (let t = C.market + 0.05; t < C.stealth - 0.2; t += step * 3) at(t, M(() => sfx.tone(110, 0.12, { type: 'triangle', gain: 0.05, f2: 90 })));
  }

  // ---- 3. stealth: the music drops to a heartbeat
  for (let t = C.stealth + 0.1; t < C.kill - 0.15; t += 0.78) { at(t, M(() => sfx.tone(56, 0.3, { type: 'sine', gain: 0.32, f2: 38 }))); at(t + 0.2, M(() => sfx.tone(52, 0.28, { type: 'sine', gain: 0.22, f2: 36 }))); }
  at(C.kill, () => { sfx.stab(); });
  hit(C.kill + 0.02, 0.6);
  for (const t of C.steps || []) at(t, () => sfx.step(0, 0.5));

  // ---- 4. sword: war drums
  for (let t = C.sword; t < C.release; t += 0.5) { const k = Math.round((t - C.sword) / 0.5); drum(t, k % 4 === 0 ? 0.42 : 0.3, k % 4 === 0 ? 60 : 78); snare(t + 0.25, 0.05); }
  for (const t of C.swings || []) at(t, () => sfx.swing(0.9));
  for (const t of C.clangs || []) at(t, () => sfx.clang(0.9));
  for (const t of C.hits || []) at(t, () => sfx.hit(1));
  if (C.swordDeath) at(C.swordDeath, () => sfx.grunt(1));
  if (C.swordLand) at(C.swordLand, () => sfx.land(0.7));

  // ---- 5. bow: draw, release, the long slow flight, the hit
  at(C.draw, () => sfx.bowDraw());
  at(C.release, () => sfx.bow(1.1));
  at(C.release + 0.02, () => sfx.noise(C.impact - C.release + 0.2, { f: 700, f2: 2400, q: 2.5, gain: 0.12, attack: 0.3 }));
  at(C.release + 0.05, M(() => sfx.tone(40, C.impact - C.release + 0.4, { type: 'sine', gain: 0.2, attack: 0.3 })));
  at(C.impact, () => { sfx.thunk(1.2); sfx.hit(0.8); });
  hit(C.impact + 0.03, 0.55);
  if (C.bowDeath) at(C.bowDeath, () => { sfx.grunt(0.9); sfx.land(0.6); });

  // ---- 6-8. the monsters: a hit on every cut
  hit(C.troll, 1); at(C.troll + 0.15, () => sfx.roar(1.1, 0.75));
  for (let t = C.troll + 0.5; t < C.god; t += 0.5) { const k = Math.round((t - C.troll) / 0.5); drum(t, 0.3 + (k % 2) * 0.06, 70); snare(t + 0.25, 0.06); if (k % 2) snare(t + 0.375, 0.04); }
  for (const t of C.trollSwings || []) at(t, () => sfx.swing(0.8));
  hit(C.skeletons, 1); for (const k of [0.15, 0.55, 0.95, 1.5]) at(C.skeletons + k, () => sfx.rattle(0.9)); at(C.skeletons + 0.3, () => sfx.scream(0.4, 0.8));
  hit(C.demon, 1.1); at(C.demon + 0.12, () => sfx.roar(1.2, 1.25)); at(C.demon + 0.7, () => sfx.fireball(0.8)); at(C.demon + 1.4, () => sfx.screech(0.6));

  // ---- 9. the god stands
  hit(C.god, 1.2);
  at(C.god + 0.1, () => sfx.choir());
  at(C.god + 0.9, () => { sfx.roar(1.3, 0.35); sfx.noise(3, { type: 'lowpass', f: 300, f2: 60, gain: 0.35, attack: 0.5 }); });
  for (let t = C.god + 0.5; t < C.title - 0.2; t += 0.5) drum(t, 0.25 + (t - C.god) * 0.04, 58);
  sweep(C.title - 1.8, 1.85, 0.22);

  // ---- 10. title
  hit(C.title, 1.6); at(C.title, () => sfx.boom(0.9));
  at(C.title + 0.05, () => { for (const f of [146.83, 220, 293.66, 349.23, 440]) { sfx.tone(f, 5.5, { type: 'sine', gain: 0.045, attack: 0.4 }); sfx.tone(f * 1.005, 5.5, { type: 'triangle', gain: 0.022, attack: 0.6 }); } });
  hit(C.cta, 0.7);
  at(C.cta + 0.05, M(() => { sfx.pluck(S[7], 0.1); }));
  for (const t of [C.cta + 1.4, C.cta + 1.75]) at(t, () => sfx.caw(0.7));

  // run the timeline in order (timers inside the synth push more events)
  while (Q.length) { Q.sort((a, b) => a.t - b.t); const e = Q.shift(); clock = Math.max(0, e.t); e.fn(); }
  window.setTimeout = realST;
  const buf = await off.startRendering();
  // 16-bit WAV
  const n = buf.length, ch = [buf.getChannelData(0), buf.getChannelData(1)];
  let peak = 0; for (const c of ch) for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(c[i]));
  const gain = peak > 0 ? 0.89 / peak : 1;
  const ab = new ArrayBuffer(44 + n * 4), v = new DataView(ab);
  const w4 = (o, s) => { for (let i = 0; i < 4; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  w4(0, 'RIFF'); v.setUint32(4, 36 + n * 4, true); w4(8, 'WAVE'); w4(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true);
  v.setUint32(24, SR, true); v.setUint32(28, SR * 4, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true); w4(36, 'data'); v.setUint32(40, n * 4, true);
  let o = 44; for (let i = 0; i < n; i++) for (let c = 0; c < 2; c++) { const s = Math.max(-1, Math.min(1, ch[c][i] * gain)); v.setInt16(o, s * 32767, true); o += 2; }
  let bin = ''; const u8 = new Uint8Array(ab); for (let i = 0; i < u8.length; i += 32768) bin += String.fromCharCode.apply(null, u8.subarray(i, i + 32768));
  return { b64: btoa(bin), peak };
};
