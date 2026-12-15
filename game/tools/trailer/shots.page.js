// Page-side shot definitions for the trailer. Each shot: frames, setup(g), each(g, i, t), cam(camera, t, g) | null, hide, dt(t).
(() => {
  const lerp = (a, b, t) => a + (b - a) * t, ease = (t) => t * t * (3 - 2 * t), cl = (v) => Math.max(0, Math.min(1, v));
  const L3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
  function look(cam, p, q, fov) {
    cam.position.set(p[0], p[1], p[2]); cam.up.set(0, 1, 0); cam.lookAt(q[0], q[1], q[2]);
    if (fov && Math.abs(cam.fov - fov) > 0.01) { cam.fov = fov; cam.updateProjectionMatrix(); }
  }
  const yawTo = (P, x, z) => Math.atan2(-(x - P.pos.x), -(z - P.pos.z));
  const hd = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const preroll = (g, n, dt = 1 / 30, each) => { for (let i = 0; i < n; i++) { if (each) each(i * dt); g.G.t += dt; g.logic(dt); } };
  const calm = (g, list = g.guards) => { for (const x of list) if (x.state !== 'alert') x.det = 0; };
  const hold = (g) => { g.P.hp = 100; g.P.st = 100; };
  // send townsfolk (and the dogs) home out of a shot, so nobody wanders between the camera and the action
  const hideFolk = (a) => { a.state = 'hidden'; a.gone = true; a.hideT = 999; a.talking = false; a.partner = null; a.rig.root.visible = false; };
  const clearArea = (g, pts, r) => {
    const near = (a) => pts.some(([x, z]) => Math.hypot(a.pos.x - x, a.pos.z - z) < r);
    for (const a of g.actors) {
      if (a.dead || !near(a)) continue;
      if (a.kind === 'villager') hideFolk(a);
      else if (a.kind === 'dog') { a.pos.set(-40, 0, 72); if (a.home) a.home.set(-40, 0, 72); }
    }
  };
  // last resort: anyone who still strays right up to the lens is sent home
  const guardLens = (g) => { const c = g.camera.position; for (const a of g.actors) if (a.kind === 'villager' && !a.gone && Math.hypot(a.pos.x - c.x, a.pos.z - c.z) < 2.4) hideFolk(a); };
  const segment = (x0, z0, x1, z1, step = 2) => { const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / step), out = []; for (let i = 0; i <= n; i++) out.push([lerp(x0, x1, i / n), lerp(z0, z1, i / n)]); return out; };
  // smoothed follow point so the camera never jitters with the actors
  const sm = {};
  const follow = (k, x, y, z, rate = 0.12) => { const s = sm[k]; if (!s) return (sm[k] = [x, y, z]); s[0] = lerp(s[0], x, rate); s[1] = lerp(s[1], y, rate); s[2] = lerp(s[2], z, rate); return s; };
  const S = {};

  // 1. Over the river to the walls, the kneeling god on the skyline
  S.establish = {
    frames: 120, hide: true,
    setup(g) { preroll(g, 60); },
    each(g) { calm(g); },
    cam(c, t) { const u = ease(cl(t / 4)); look(c, L3([46, 26, 128], [16, 12, 84], u), L3([0, 8, 40], [0, 14, -20], u), 50); },
  };

  // 2. The market: the bard plays, the dancer dances
  S.market = {
    frames: 105, hide: true,
    setup(g) { g.P.pos.set(-30, 0, 60); preroll(g, 150); },
    each(g) { calm(g); },
    cam(c, t) { const a = lerp(3.45, 2.95, ease(cl(t / 3.5))), r = 4.6; look(c, [3 + Math.sin(a) * r, 2.3, 17.3 + Math.cos(a) * r], [3, 1.2, 17.3], 46); },
  };

  // 3. Creep up behind the gate guard and put him down
  S.stealth = {
    frames: 120,
    setup(g) {
      const G0 = g.guards[0]; G0.s.yaw = 0; G0.yaw = 0;
      g.P.pos.set(G0.s.post[0] + 0.25, 0, G0.s.post[1] - 4.4); g.P.crouch = true; g.P.weapon = 0;
      preroll(g, 40, 1 / 30, () => { calm(g); g.P.yaw = yawTo(g.P, G0.pos.x, G0.pos.z); });
      window.__st = { done: false };
    },
    each(g, i, t) {
      const G0 = g.guards[0], P = g.P;
      if (!window.__st.done) calm(g);
      P.yaw = yawTo(P, G0.pos.x, G0.pos.z);
      const d = hd(P.pos, G0.pos);
      g.keys.KeyW = !window.__st.done && d > 1.3;
      if (!window.__st.done && t > 1.6 && d < 1.6 && g.stealthTarget() === G0) { g.keys.KeyW = false; g.assassinate(); window.__st.done = true; }
    },
    // from the bridge, looking back through the gate: his face, the hood behind him
    cam(c, t) { const u = ease(cl(t / 4)); look(c, L3([0.9, 1.35, 67.0], [0.1, 1.2, 65.7], u), L3([-2.5, 1.2, 59.6], [-2.6, 1.0, 60.3], u), 38); },
  };

  // 4. Steel on steel in the market
  S.sword = {
    frames: 112,
    setup(g) {
      const P = g.P, G1 = g.guards[3];
      preroll(g, 30);
      const bro = g.life.bro; bro.mode = 'wait'; bro.pos.set(-24, 0, 44);
      G1.pos.set(1.5, 0, 25); G1.path = null; P.pos.set(1.5, 0, 28.2); P.weapon = 0; P.crouch = false;
      P.yaw = yawTo(P, G1.pos.x, G1.pos.z);
      clearArea(g, [[1.5, 26.6], [5.5, 27.5]], 12);
      g.alertGuard(G1);
      preroll(g, 18, 1 / 30, () => { hold(g); P.yaw = yawTo(P, G1.pos.x, G1.pos.z); });
    },
    each(g, i, t) {
      const P = g.P, G1 = g.guards[3]; hold(g); g.life.bro.mode = 'wait'; guardLens(g);
      if (G1.dead) { g.input.fire = false; g.keys.KeyW = false; return; }
      P.yaw = yawTo(P, G1.pos.x, G1.pos.z);
      const d = hd(P.pos, G1.pos);
      g.keys.KeyW = d > 2.1;
      g.input.fire = t > 0.5 && d < 2.6 && (i % 26) < 14;
    },
    cam(c, t, g) {
      const P = g.P, G1 = g.guards[3];
      const f = follow('sw', (P.pos.x + G1.pos.x) / 2, 0, (P.pos.z + G1.pos.z) / 2, 0.06);
      const a = 1.2 + t * 0.17, r = 3.7;
      look(c, [f[0] + Math.sin(a) * r, 1.45, f[2] + Math.cos(a) * r], [f[0], 1.05, f[2]], 46);
    },
  };

  // 5. First person: draw, hold, loose; the arrow lands in slow motion
  S.bow = {
    frames: 108,
    setup(g) {
      const P = g.P, T = g.guards[8];
      g.setTouch(true); P.weapon = 1; P.crouch = false; T.hp = 1;
      P.pos.set(T.pos.x + 0.8, 0, T.pos.z + 15.5);
      clearArea(g, segment(P.pos.x, P.pos.z, T.pos.x, T.pos.z), 5);
      clearArea(g, [[P.pos.x, P.pos.z]], 9);
      preroll(g, 30, 1 / 30, () => { calm(g); P.yaw = yawTo(P, T.pos.x, T.pos.z); P.pitch = 0.02; });
      window.__bw = { arrow: null, last: null };
    },
    each(g, i, t) {
      const P = g.P, T = g.guards[8];
      if (!T.dead) calm(g);
      guardLens(g);
      P.yaw = yawTo(P, T.pos.x, T.pos.z); P.pitch = 0.03;
      g.input.fire = t > 0.2 && t < 1.3;
      const B = window.__bw;
      if (!B.arrow) B.arrow = g.shots.find((s) => s.kind === 'arrow' && !s.owner && !s.stuck) || null;
    },
    dt(t) { return t > 1.28 && t < 2.5 ? 1 / 110 : 1 / 30; },
    cam(c, t, g) {
      const P = g.P, T = g.guards[8], B = window.__bw, A = B.arrow;
      if (A && g.shots.includes(A) && !A.stuck) {
        const v = A.v, l = v.length() || 1, dx = v.x / l, dy = v.y / l, dz = v.z / l;
        B.last = [A.p.x - dx * 1.5 + dz * 0.35, A.p.y - dy * 1.5 + 0.3, A.p.z - dz * 1.5 - dx * 0.35, A.p.x + dx * 4, A.p.y + dy * 4, A.p.z + dz * 4];
      }
      if (B.last) {
        const q = B.last;
        if (A && (!g.shots.includes(A) || A.stuck)) {
          // the arrow has landed: ease back and watch him drop
          B.k = Math.min(1, (B.k || 0) + 0.05); const k = ease(B.k);
          look(c, [q[0] + (q[0] - T.pos.x) * 0.5 * k, q[1] + 0.2 * k, q[2] + (q[2] - T.pos.z) * 0.5 * k], [lerp(q[3], T.pos.x, k), lerp(q[4], T.pos.y + 0.7, k), lerp(q[5], T.pos.z, k)], 50);
        } else look(c, [q[0], q[1], q[2]], [q[3], q[4], q[5]], 50);
        return;
      }
      // over the shoulder while the bow is drawn
      const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw), rx = Math.cos(P.yaw), rz = -Math.sin(P.yaw), u = ease(cl(t / 1.3));
      const back = lerp(1.9, 1.35, u), side = lerp(1.35, 1.15, u);
      look(c, [P.pos.x - fx * back + rx * side, P.pos.y + 1.68, P.pos.z - fz * back + rz * side], [T.pos.x, T.pos.y + 1.3, T.pos.z], 44);
    },
  };

  // 6. The troll wakes under the bridge of the camp road
  S.troll = {
    frames: 66,
    setup(g) {
      const P = g.P, tr = g.actors.find((a) => a.kind === 'troll'), bro = g.life.bro;
      P.pos.set(tr.pos.x - 2.9, tr.pos.y + 1, tr.pos.z - 3.2); P.weapon = 0;
      preroll(g, 2);
      const dx = tr.pos.x - P.pos.x, dz = tr.pos.z - P.pos.z, l = Math.hypot(dx, dz);
      window.__tr = { ux: dx / l, uz: dz / l };
      // Bro on the far side of the player from the camera
      bro.pos.set(P.pos.x - dz / l * 1.7 - dx / l * 0.6, P.pos.y, P.pos.z + dx / l * 1.7 - dz / l * 0.6);
      preroll(g, 30, 1 / 30, () => { hold(g); P.yaw = yawTo(P, tr.pos.x, tr.pos.z); });
    },
    each(g, i, t) {
      const P = g.P, tr = g.actors.find((a) => a.kind === 'troll'); hold(g);
      P.yaw = yawTo(P, tr.pos.x, tr.pos.z);
      g.input.fire = t > 0.9 && hd(P.pos, tr.pos) < 3.4 && (i % 24) < 12;
    },
    // low on the troll's flank, looking up across him at the player
    cam(c, t, g) {
      const P = g.P, tr = g.actors.find((a) => a.kind === 'troll'), { ux, uz } = window.__tr;
      const q = follow('trq', tr.pos.x, tr.pos.y, tr.pos.z, 0.1), f = follow('trp', P.pos.x, P.pos.y, P.pos.z, 0.1);
      const u = ease(cl(t / 2.2)), side = lerp(3.6, 3.1, u);
      const mx = lerp(q[0], f[0], 0.35), mz = lerp(q[2], f[2], 0.35);
      look(c, [mx + uz * side - ux * 0.3, q[1] + 0.45, mz - ux * side - uz * 0.3], [mx, q[1] + 1.75, mz], 56);
    },
  };

  // 7. The graveyard: the dead claw their way out
  S.skeletons = {
    frames: 66, hide: true,
    setup(g) { const P = g.P; P.pos.set(-79, 0.4, 24); g.life.bro.pos.set(-70, 0.4, 32); preroll(g, 26, 1 / 30, () => hold(g)); },
    each(g) { hold(g); },
    cam(c, t) { const u = ease(cl(t / 2.2)); look(c, L3([-86.0, 1.15, 9.6], [-86.6, 1.0, 10.2], u), L3([-91.4, 1.15, 12.2], [-91.6, 1.0, 12.6], u), 50); },
  };

  // 8. The rift, its imps and the hellspawn that guards it
  S.demon = {
    frames: 66,
    setup(g) {
      const P = g.P, rift = g.actors.find((a) => a.kind === 'rift'), dm = g.actors.find((a) => a.kind === 'demon');
      P.pos.set(rift.pos.x + 30, 0, rift.pos.z + 18);
      preroll(g, 300, 1 / 30, () => hold(g));
      P.pos.set(rift.pos.x + 5.2, rift.pos.y, rift.pos.z + 7.2); P.weapon = 0;
      dm.pos.set(rift.pos.x + 1.8, dm.pos.y, rift.pos.z + 1.6);
      preroll(g, 12, 1 / 30, () => { hold(g); dm.target = P; dm.think = 1; P.yaw = yawTo(P, dm.pos.x, dm.pos.z); });
    },
    each(g, i, t) {
      const P = g.P, dm = g.actors.find((a) => a.kind === 'demon'); hold(g);
      dm.target = P; dm.think = 1;
      P.yaw = yawTo(P, dm.pos.x, dm.pos.z);
      g.keys.KeyS = hd(P.pos, dm.pos) < 3.6; g.input.fire = false;
    },
    cam(c, t, g) {
      const P = g.P, dm = g.actors.find((a) => a.kind === 'demon');
      const f = follow('dm', P.pos.x, P.pos.y, P.pos.z, 0.1), q = follow('dmq', dm.pos.x, dm.pos.y, dm.pos.z, 0.08);
      const dx = q[0] - f[0], dz = q[2] - f[2], l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l;
      look(c, [f[0] - ux * 2.4 - uz * 1.1, f[1] + 0.8, f[2] - uz * 2.4 + ux * 1.1], [q[0], q[1] + 2.2, q[2]], 54);
    },
  };

  // 9. Take the crown: the Ember God stands up and the sky catches fire
  const stealCrown = (g) => {
    const P = g.P; g.G.hasKey = true; g.G.doorOpen = true;
    P.pos.set(g.W.crown.x, 0, g.W.crown.z + 1.4);
    for (let i = 0; i < 4; i++) { g.G.t += 1 / 30; g.logic(1 / 30); }
    const it = g.findInteract(); if (it) it.act();
  };
  S.god = {
    frames: 120, hide: true,
    setup(g) { stealCrown(g); g.P.pos.set(-6, 0, 34); preroll(g, 30, 1 / 30, () => hold(g)); },
    each(g) { hold(g); },
    // long lens from the market: the keep's roofs below, the god rising behind them
    cam(c, t) { const u = ease(cl(t / 4)); look(c, L3([-5, 15, 44], [-5, 16.5, 40], u), L3([0, 55, -430], [0, 95, -430], u), 32); },
  };

  // 10. Title: meteors over Ravenmoor
  S.title = {
    frames: 150, hide: true,
    setup(g) { stealCrown(g); g.P.pos.set(0, 0, 12); preroll(g, 270, 1 / 30, () => hold(g)); },
    each(g) { hold(g); },
    // far out past the river on a long lens, so the god towers over the walls
    cam(c, t) { const u = ease(cl(t / 5)); look(c, L3([33.5, 9.5, 148], [30.5, 10, 141], u), L3([-62, 62, -300], [-60, 66, -300], u), 26); },
  };

  // Poster: portrait, long lens, the risen god over the walls
  S.poster = {
    frames: 1, hide: true,
    setup(g) { stealCrown(g); g.P.pos.set(0, 0, 12); preroll(g, 300, 1 / 30, () => hold(g)); },
    each(g) { hold(g); },
    cam(c) { look(c, [30.5, 10, 141], [0, 94, -430], 31); },
  };

  window.SHOTS = S;
})();
