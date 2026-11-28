// Bosse – für jede Dimension ein eigener Endgegner, beschworen am Beschwörungsaltar mit dem passenden Siegel.
//  Oberwelt:   Grollmoos, der Moosriese      – Bodenstampfer, Felswurf, Wurzelgriff (ab 50 %)
//  Nether:     Vyrrha, die Aschekönigin      – Glutregen, Aschewirbel, Aschewichte + Schutzschild
//  End:        Nyxalis, der Leereweber       – Leerenkugeln (ziehen & blenden), Sprung, Schwebeschlag, Leerenmilben
//  Zufallswelt: der Wächter der Dimension    – Splitterfächer, Bodenspitzen, Schwerkraftsturz; Farben passen sich der Welt an
// Feste IDs: Altar 1200, Gegenstände 395–403.
Blockwelt.mod({ id: 'bosse', name: 'Bosse der Welten', version: '1.0', author: 'Blockwelt', description: 'Vier eigene Bosse (Oberwelt, Nether, End, Zufallsdimensionen) mit Altar, Siegeln, Trophäen und Bossleiste' }, api => {
  const T3 = api.THREE, PP = 1 / 16, h = (x, y, s) => api.hash(x, y, s);
  const kind = x => (typeof dimKind === 'function' ? dimKind(x) : 'overworld');
  const sk = (k, c, fn) => skin(k, c, fn), M = t => new T3.MeshLambertMaterial({ map: t }), glow = c => new T3.MeshBasicMaterial({ color: c });
  const box = (par, w, h2, d, m, x, y, z) => { const me = new T3.Mesh(new T3.BoxGeometry(w, h2, d), m); me.position.set(x, y, z); par.add(me); return me; };
  // ---------- Geräusche ----------
  Object.assign(SFX, {
    roar: (d, t, p) => { osc(d, 'sawtooth', 90 * p, 45 * p, t, 1.2, .5, { vib: [5, 12], f: ['lowpass', 600] }); noise(d, t, 1, .35, 'lowpass', 400 * p); },
    slam: (d, t, p) => { osc(d, 'sine', 80 * p, 30 * p, t, .6, .8); noise(d, t, .5, .6, 'lowpass', 250 * p); },
    shriek: (d, t, p) => { osc(d, 'triangle', 700 * p, 1300 * p, t, .5, .35, { vib: [14, 40] }); noise(d, t, .4, .2, 'highpass', 2500 * p); },
    hum: (d, t, p) => { osc(d, 'sine', 140 * p, 120 * p, t, .9, .4, { vib: [3, 6] }); osc(d, 'sine', 211 * p, 190 * p, t, .9, .25); },
    crystal: (d, t, p) => { for (let i = 0; i < 3; i++) osc(d, 'triangle', (1200 + i * 350) * p, (900 + i * 300) * p, t + i * .05, .35, .2); },
  });
  // ---------- Gegenstände ----------
  const T = {
    herz: api.itemDef({ id: 395, key: 'herz_des_waldes', name: 'Herz des Waldes', stack: 16, price: [0, 800], icon: (g, d) => { d.blob(g, 16, 17, 11, 10, [70, 150, 60], 395, [.3, [150, 220, 90]]); g.fillStyle = '#e8ff9a'; g.fillRect(14, 13, 4, 6); } }),
    krone: api.itemDef({ id: 396, key: 'aschekrone', name: 'Aschekrone', stack: 16, price: [0, 1000], icon: (g, d) => { d.poly(g, [[4, 24], [4, 10], [10, 16], [16, 6], [22, 16], [28, 10], [28, 24]], [60, 50, 50], true, 396); for (const x of [6, 15, 25]) { g.fillStyle = '#ff9020'; g.fillRect(x, 18, 3, 3); } } }),
    leere: api.itemDef({ id: 397, key: 'leerenherz', name: 'Leerenherz', stack: 16, price: [0, 1200], icon: (g, d) => { d.blob(g, 16, 16, 11, 11, [40, 20, 70], 397, [.25, [120, 60, 200]]); g.fillStyle = '#7ff0ff'; g.fillRect(13, 13, 6, 6); } }),
    kern: api.itemDef({ id: 398, key: 'dimensionskern', name: 'Dimensionskern', stack: 16, price: [0, 1000], icon: (g, d) => { d.poly(g, [[16, 2], [29, 16], [16, 30], [3, 16]], [230, 230, 255], true, 398); d.poly(g, [[16, 9], [23, 16], [16, 23], [9, 16]], [120, 255, 220], false, 399); } }),
  };
  const SIG = {
    moos: api.itemDef({ id: 399, key: 'moossiegel', name: 'Moossiegel', stack: 1, price: [0, 150], icon: (g, d) => { d.blob(g, 16, 16, 12, 12, [95, 120, 80], 401, [.3, [70, 140, 50]]); d.poly(g, [[16, 8], [20, 16], [16, 24], [12, 16]], [180, 255, 120], false, 402); } }),
    glut: api.itemDef({ id: 400, key: 'glutsiegel', name: 'Glutsiegel', stack: 1, price: [0, 250], icon: (g, d) => { d.blob(g, 16, 16, 12, 12, [70, 40, 35], 403, [.3, [240, 110, 30]]); d.poly(g, [[16, 7], [21, 17], [16, 25], [11, 17]], [255, 200, 60], false, 404); } }),
    leere: api.itemDef({ id: 401, key: 'leerensiegel', name: 'Leerensiegel', stack: 1, price: [0, 300], icon: (g, d) => { d.blob(g, 16, 16, 12, 12, [30, 20, 50], 405, [.3, [110, 60, 180]]); g.fillStyle = '#80f0ff'; g.fillRect(13, 13, 6, 6); } }),
    dim: api.itemDef({ id: 402, key: 'dimensionssiegel', name: 'Dimensionssiegel', stack: 1, price: [0, 300], icon: (g, d) => { d.blob(g, 16, 16, 12, 12, [40, 35, 70], 406, [.3, [90, 240, 230]]); d.poly(g, [[16, 6], [24, 16], [16, 26], [8, 16]], [200, 120, 255], false, 407); } }),
  };
  const SWORD = api.itemDef({ id: 403, key: 'bezwingerklinge', name: 'Bezwingerklinge', stack: 1, price: [0, 6000], icon: (g, d) => { d.oline(g, 6, 26, 24, 8, 3, [200, 240, 255]); d.oline(g, 9, 21, 13, 25, 3, [255, 210, 80]); d.oline(g, 4, 28, 7, 25, 2, [90, 60, 40]); g.fillStyle = '#7ff0ff'; g.fillRect(14, 16, 3, 3); } });
  { const ds = IT[ITKEY.diamantschwert]; IT[SWORD].tool = Object.assign({}, ds ? ds.tool : { type: 'sword', tier: 4, speed: 1 }, { dmg: (ds && ds.tool.dmg || 7) + 5, dur: 3000 }); IT[SWORD].stack = 1; }
  const K = k => (ITKEY[k] ? k : null);
  api.recipe(['MSM', 'SDS', 'MSM'], { M: K('moosbruchstein') || K('moosstein') || 'bruchstein', S: 'eichensetzling', D: 'diamant' }, SIG.moos);
  api.recipe(['GMG', 'MQM', 'GMG'], { G: 'glutstab', M: 'magmacreme', Q: 'netherquarz' }, SIG.glut);
  api.recipe(['EBE', 'BOB', 'EBE'], { E: 'enderauge', B: 'endsteinziegel', O: 'obsidian' }, SIG.leere);
  api.recipe(['SKS', 'KDK', 'SKS'], { S: 'dimensionsstein', K: 'dimensionskristall', D: 'diamant' }, SIG.dim);
  api.recipe(['HK', 'LZ'], { H: T.herz, K: T.krone, L: T.leere, Z: T.kern }, SWORD);
  // ---------- Altar ----------
  const altarT = api.texture('altar_seite', (x, y) => { const rune = (y > 10 && y < 22) && ((x + y * 3) % 9 === 0); const n = h(x, y, 410); return rune ? [240, 200, 80] : [30 + n * 18, 22 + n * 12, 44 + n * 22]; });
  const altarTop = api.texture('altar_oben', (x, y) => { const r = Math.hypot(x - 15.5, y - 15.5); if (r < 3) return [160, 255, 230]; if (Math.abs(r - 9) < 1.2) return [230, 190, 70]; const n = h(x, y, 411); return [40 + n * 15, 30 + n * 10, 60 + n * 18]; });
  const ALTAR = api.addBlock(1200, 'beschwoerungsaltar', 'Beschwörungsaltar', { tex: [altarT, altarT, altarT, altarTop, altarT, altarT], opaque: false, solid: true, shape: 'boxes', hard: 30, tool: 'pick', tier: 4, snd: 'stone', use: 'mod', light: [.4, 6], price: [0, 500],
    boxFn: () => [[0, 0, 0, 1, 4 * PP, 1], [3 * PP, 4 * PP, 3 * PP, 13 * PP, 12 * PP, 13 * PP], [PP, 12 * PP, PP, 15 * PP, 1, 15 * PP]] });
  api.recipe(['GDG', 'OOO'], { G: 'goldbarren', D: 'diamant', O: 'obsidian' }, ALTAR);
  // ---------- Projektile ----------
  const PROJ = [];
  class Shot { constructor(o) { Object.assign(this, { life: 6, grav: 0, r: .5, dmg: 4, homing: 0 }, o); this.mesh.position.copy(this.p); scene.add(this.mesh); PROJ.push(this); }
    kill() { scene.remove(this.mesh); PROJ.splice(PROJ.indexOf(this), 1); }
    update(dt) { this.life -= dt; if (this.homing && player.alive) { const t = new T3.Vector3(player.p.x, player.p.y + 1, player.p.z).sub(this.p).normalize().multiplyScalar(this.v.length()); this.v.lerp(t, Math.min(1, dt * this.homing)); }
      this.v.y -= this.grav * dt; this.p.addScaledVector(this.v, dt); this.mesh.position.copy(this.p); this.mesh.rotation.x += dt * 4; this.mesh.rotation.y += dt * 3; if (this.trail && Math.random() < .6) particles(this.p.x, this.p.y, this.p.z, this.trail, 1, .1, 0, -1);
      const hitB = BD[getB(Math.floor(this.p.x), Math.floor(this.p.y), Math.floor(this.p.z))].solid; const hitP = player.alive && (player.gm === 0 || player.gm === 2) && hitEnt(player, this.p.x, this.p.y, this.p.z, this.r);
      if (hitP || hitB || this.life < 0) { if (this.onEnd) this.onEnd(this, hitP); else if (hitP) { player.hurtT = 0; player.damage(this.dmg, this.p, true); } if (this.burst) particles(this.p.x, this.p.y, this.p.z, this.burst, 14, .6, 2); this.kill(); } } }
  // Hilfen für Spielertreffer
  const hitPlayer = (n, from, type, knock) => { if (!player.alive || player.gm === 1 || player.gm === 3) return; player.hurtT = 0; player.damage(n, from, !!knock, type); if (knock) { const dx = player.p.x - from.x, dz = player.p.z - from.z, d = Math.hypot(dx, dz) || 1; player.v.x += dx / d * knock; player.v.z += dz / d * knock; player.v.y = Math.max(player.v.y, knock * .6); } };
  const near = (m, r) => player.alive && player.p.distanceTo(m.p) < r;
  const ring = (x, y, z, r, col, n = 24) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283; particles(x + Math.cos(a) * r, y + .2, z + Math.sin(a) * r, col, 1, .05, 1.2, 2); } };
  // Gemeinsame Boss-Eigenschaften: Rüstung, kein Rückstoß, kein Verschwinden
  const BOSS = { hostile: true, boss: true, noBurn: true, noKnock: true };
  const faceTo = (o) => Math.atan2(o.dx, o.dz);
  // ======================= 1) Grollmoos, der Moosriese (Oberwelt) =======================
  MOBT.grollmoos = Object.assign({}, BOSS, { title: 'Grollmoos, der Moosriese', hw: .95, h: 3.6, hp: 400, armor: .3, speed: 2.1, snd: 'roar', xp: 250, color: '#7fd65a',
    drops: [[T.herz, 1, 1], [ITKEY.smaragd || 104, 4, 8], [ITKEY.diamant, 1, 3]],
    build() { const g = new T3.Group(); const stone = sk('gmB', [110, 115, 105], c => { for (let i = 0; i < 14; i++) R(c, (i * 7) % 28, (i * 11) % 28, 6, 4, i % 3 ? '#4f8a3a' : '#5d6158'); }), moss = sk('gmM', [70, 130, 50], c => { for (let i = 0; i < 20; i++) R(c, (i * 5) % 30, (i * 9) % 30, 2, 2, '#9ad06a'); });
      const body = part(g, 26 * PP, 22 * PP, 16 * PP, M(stone), 0, 36 * PP, 0); box(g, 28 * PP, 6 * PP, 18 * PP, M(moss), 0, 48 * PP, 0);
      const head = part(g, 14 * PP, 12 * PP, 12 * PP, mats(sk('gmH', [100, 108, 96]), sk('gmF', [100, 108, 96], c => { R(c, 4, 11, 7, 5, '#c8ff70'); R(c, 21, 11, 7, 5, '#c8ff70'); R(c, 8, 22, 16, 3, '#2a2e26'); })), 0, 52 * PP, 2 * PP);
      head.children[0].material.forEach((mm, i) => { if (i === 4) mm.emissive = new T3.Color(.2, .35, .05); });
      for (let i = 0; i < 5; i++) box(g, 2 * PP, (4 + i % 3 * 3) * PP, 2 * PP, glow(i % 2 ? 0xf0e060 : 0xe07aa0), (-10 + i * 5) * PP, 52 * PP, -6 * PP);
      const arms = []; for (const s of [-1, 1]) { const A = new T3.Group(); A.position.set(s * 17 * PP, 46 * PP, 0); box(A, 9 * PP, 30 * PP, 9 * PP, M(stone), 0, -15 * PP, 0); box(A, 10 * PP, 3 * PP, 10 * PP, M(moss), 0, -2 * PP, 0); g.add(A); arms.push(A); }
      const legs = []; for (const s of [-1, 1]) { const L = new T3.Group(); L.position.set(s * 7 * PP, 25 * PP, 0); box(L, 10 * PP, 25 * PP, 10 * PP, M(stone), 0, -12.5 * PP, 0); g.add(L); legs.push(L); }
      return { g, head, legs, arms }; },
    ai(m, dt, o) { m.t1 = (m.t1 ?? 3) - dt; m.t2 = (m.t2 ?? 5) - dt; m.t3 = (m.t3 ?? 8) - dt; const rage = m.hp < m.C.hp / 2; if (rage && !m.raged) { m.raged = true; sfx('roar', m.p, 1, .7); api.ui.toast('Grollmoos tobt – Wurzeln brechen aus dem Boden!'); }
      if (m.wind > 0) { m.wind -= dt; m.m.arms.forEach(a => a.rotation.x = -2.6); if (m.wind <= 0) { sfx('slam', m.p, 1, .8); ring(m.p.x, m.p.y, m.p.z, 2, [.45, .4, .3]); ring(m.p.x, m.p.y, m.p.z, 4, [.45, .4, .3]); ring(m.p.x, m.p.y, m.p.z, 6, [.45, .4, .3]); if (near(m, 6.5) && player.onGround) hitPlayer(rage ? 9 : 7, m.p, 'slam', 9); m.m.arms.forEach(a => a.rotation.x = 0); } return { speed: 0, yaw: faceTo(o) }; }
      if (m.t1 < 0 && o.dist < 7) { m.t1 = rage ? 4 : 6; m.wind = .9; particles(m.p.x, m.p.y + 4, m.p.z, [.5, .8, .3], 10, .8, 1); return { speed: 0, yaw: faceTo(o) }; }
      if (m.t2 < 0 && o.dist > 5 && o.dist < 30) { m.t2 = rage ? 2.5 : 4; const s = new T3.Vector3(m.p.x, m.p.y + 3.4, m.p.z), t = new T3.Vector3(player.p.x, player.p.y + .5, player.p.z), d = t.clone().sub(s), flat = Math.hypot(d.x, d.z), tt = flat / 14;
        new Shot({ p: s, v: new T3.Vector3(d.x / tt, (d.y + 12 * tt * tt / 2) / tt, d.z / tt), grav: 12, r: .8, dmg: 6, mesh: new T3.Mesh(blockGeo(4, 1.1), blockLambert), burst: [.5, .5, .5],
          onEnd: (sh, hp) => { sfx('slam', sh.p, .8, 1.3); if (sh.p.distanceTo(player.p) < 2.2) hitPlayer(6, sh.p, 'rock', 5); } }); sfx('dig', m.p, 1, .5, 'stone'); m.m.arms[1].rotation.x = -2; setTimeout(() => m.m.arms && (m.m.arms[1].rotation.x = 0), 300); }
      if (rage && m.t3 < 0 && o.dist < 20) { m.t3 = 7; const px = player.p.x, pz = player.p.z, py = player.p.y; ring(px, py, pz, 1.2, [.35, .25, .1], 12); setTimeout(() => { particles(px, py + .3, pz, [.4, .3, .15], 16, .6, 3); if (Math.hypot(player.p.x - px, player.p.z - pz) < 1.8) { hitPlayer(3, null, 'roots'); m.rootT = 3; api.ui.toast('Wurzeln halten dich fest!'); } }, 900); }
      if (m.rootT > 0) { m.rootT -= dt; player.v.x *= .2; player.v.z *= .2; }
      return { speed: o.dist > 2.5 ? m.C.speed * (rage ? 1.35 : 1) : 0, yaw: faceTo(o) }; },
    anim(m, dt, sw) { if (!(m.wind > 0) && m.m.arms) { m.m.arms[0].rotation.x = -sw * .6; m.m.arms[1].rotation.x = m.m.arms[1].rotation.x || sw * .6; } } });
  // ======================= 2) Vyrrha, die Aschekönigin (Nether) =======================
  MOBT.aschewicht = { hw: .3, h: .9, hp: 10, speed: 4.2, hostile: true, noBurn: true, fireImmune: true, dmg: 3, snd: 'blaze', xp: 3, drops: [[ITKEY.kohle || 101, 0, 1]],
    build() { const g = new T3.Group(); const ash = sk('awB', [55, 50, 50], c => { for (let i = 0; i < 6; i++) R(c, i * 5, (i * 7) % 26, 2, 3, '#ff7a20'); }); part(g, 6 * PP, 7 * PP, 4 * PP, M(ash), 0, 7 * PP, 0); const head = part(g, 6 * PP, 6 * PP, 6 * PP, mats(sk('awH', [50, 45, 45]), sk('awF', [50, 45, 45], c => { R(c, 6, 12, 6, 4, '#ffb030'); R(c, 20, 12, 6, 4, '#ffb030'); })), 0, 13 * PP, 0); const legs = []; for (const s of [-1, 1]) { const L = new T3.Group(); L.position.set(s * 1.5 * PP, 4 * PP, 0); box(L, 2 * PP, 4 * PP, 2 * PP, M(ash), 0, -2 * PP, 0); g.add(L); legs.push(L); } return { g, head, legs }; } };
  MOBT.vyrrha = Object.assign({}, BOSS, { title: 'Vyrrha, die Aschekönigin', hw: .6, h: 3.2, hp: 500, armor: .25, speed: 2.6, fly: true, fireImmune: true, snd: 'shriek', xp: 350, color: '#ff8a30',
    drops: [[T.krone, 1, 1], [ITKEY.glutstab, 4, 8], [ITKEY.netherquarz, 6, 12]],
    build() { const g = new T3.Group(); const robe = sk('vyR', [40, 34, 34], c => { for (let i = 0; i < 10; i++) R(c, (i * 9) % 30, (i * 5) % 30, 1, 6, '#ff6a10'); });
      const body = box(g, 12 * PP, 28 * PP, 10 * PP, M(robe), 0, 18 * PP, 0); body.material.emissive = new T3.Color(.15, .05, 0); box(g, 18 * PP, 8 * PP, 14 * PP, M(robe), 0, 6 * PP, 0);
      const head = part(g, 8 * PP, 9 * PP, 8 * PP, mats(sk('vyH', [70, 60, 58]), sk('vyF', [70, 60, 58], c => { R(c, 5, 13, 7, 3, '#ffd060'); R(c, 20, 13, 7, 3, '#ffd060'); R(c, 12, 22, 8, 2, '#a02010'); })), 0, 37 * PP, 0);
      head.children[0].material.forEach(mm => mm.emissive = new T3.Color(.12, .06, .02));
      const crown = new T3.Group(); crown.position.y = 43 * PP; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; box(crown, 2 * PP, (3 + (i % 2) * 2) * PP, 2 * PP, glow(i % 2 ? 0xffc040 : 0xff6020), Math.cos(a) * 4 * PP, 1.5 * PP, Math.sin(a) * 4 * PP); } g.add(crown);
      const orbit = new T3.Group(); orbit.position.y = 22 * PP; for (let i = 0; i < 3; i++) { const a = i / 3 * 6.283; box(orbit, 4 * PP, 4 * PP, 4 * PP, glow(0xff8a20), Math.cos(a) * 16 * PP, 0, Math.sin(a) * 16 * PP); } g.add(orbit);
      const arms = []; for (const s of [-1, 1]) { const A = new T3.Group(); A.position.set(s * 8 * PP, 31 * PP, 0); box(A, 3 * PP, 16 * PP, 3 * PP, M(robe), 0, -8 * PP, 0); g.add(A); arms.push(A); }
      const shield = new T3.Mesh(new T3.SphereGeometry(1.8, 16, 12), new T3.MeshBasicMaterial({ color: 0xff9a40, transparent: true, opacity: .28, depthWrite: false })); shield.position.y = 1.6; shield.visible = false; g.add(shield);
      return { g, head, crown, orbit, arms, shield }; },
    ai(m, dt, o) { m.ty = player.p.y + 3.5 + Math.sin(performance.now() / 700) * .6; m.t1 = (m.t1 ?? 4) - dt; m.t2 = (m.t2 ?? 2) - dt;
      // Beschwörung bei 66 % und 33 % – solange Aschewichte leben, schützt sie ein Schild
      for (const [lim, key] of [[.66, 's1'], [.33, 's2']]) if (m.hp < m.C.hp * lim && !m[key]) { m[key] = true; m.minions = []; for (let i = 0; i < 3; i++) { const a = i / 3 * 6.283, x = m.p.x + Math.cos(a) * 3, z = m.p.z + Math.sin(a) * 3; let y = Math.floor(m.p.y); while (y > 2 && !BD[getB(Math.floor(x), y - 1, Math.floor(z))].solid) y--; const w = new Mob('aschewicht', x, y, z); w.aggro = true; mobs.push(w); m.minions.push(w); particles(x, y + .5, z, [1, .5, .1], 10, .4, 2); } sfx('shriek', m.p, 1, .7); api.ui.toast('Vyrrha ruft Aschewichte – ihr Schild hält, bis alle besiegt sind!'); }
      m.shielded = !!(m.minions && m.minions.some(w => !w.dead && mobs.includes(w))); m.m.shield.visible = m.shielded;
      if (m.t1 < 0) { m.t1 = m.hp < m.C.hp / 2 ? 3.2 : 4.5; const spots = []; for (let i = 0; i < 5; i++) { const x = player.p.x + (i ? (Math.random() - .5) * 8 : 0), z = player.p.z + (i ? (Math.random() - .5) * 8 : 0); spots.push([x, z]); ring(x, player.p.y, z, .9, [1, .4, .1], 10); }
        sfx('fire', player.p, .7, .6); setTimeout(() => spots.forEach(([x, z]) => new Shot({ p: new T3.Vector3(x, player.p.y + 14, z), v: new T3.Vector3(0, -16, 0), r: .7, dmg: 5, mesh: new T3.Mesh(new T3.BoxGeometry(.5, .5, .5), glow(0xff7a20)), trail: [1, .5, .1], burst: [1, .4, .05],
          onEnd: (sh, hp) => { sfx('fire', sh.p, .5); if (sh.p.distanceTo(player.p) < 1.6 || hp) { hitPlayer(5, sh.p, 'fire', 3); player.fireT = 3; } } })), 1000); }
      if (m.t2 < 0 && o.dist < 5 && Math.abs(o.dy) < 5) { m.t2 = 3; for (let i = 0; i < 30; i++) particles(m.p.x, m.p.y + 1.5, m.p.z, [.3, .3, .3], 1, 1.5, 2, 0); hitPlayer(4, m.p, 'ash', 11); sfx('fire', m.p, 1, .4); }
      return { speed: o.dist > 7 ? m.C.speed : o.dist < 4 ? -1.5 : 0, yaw: faceTo(o) }; },
    anim(m, dt) { const t = performance.now() / 1000; m.m.orbit.rotation.y = t * 1.8; m.m.crown.rotation.y = -t; m.m.arms[0].rotation.z = .4 + Math.sin(t * 2) * .2; m.m.arms[1].rotation.z = -.4 - Math.sin(t * 2) * .2; if (Math.random() < dt * 10) particles(m.p.x + (Math.random() - .5), m.p.y + Math.random() * .6, m.p.z + (Math.random() - .5), [.25, .22, .22], 1, .2, -.5, -1); } });
  // ======================= 3) Nyxalis, der Leereweber (End) =======================
  MOBT.leerenmilbe = { hw: .3, h: .4, hp: 6, speed: 4.5, hostile: true, noBurn: true, dmg: 2, snd: 'spider', xp: 2, drops: [[ITKEY.enderperle, 0, 1, .15]],
    build() { const g = new T3.Group(); const c = sk('lmB', [40, 25, 60], cc => { R(cc, 4, 4, 4, 4, '#80f0ff'); }); part(g, 8 * PP, 4 * PP, 10 * PP, M(c), 0, 3 * PP, 0); const head = part(g, 5 * PP, 4 * PP, 4 * PP, mats(c, sk('lmF', [40, 25, 60], cc => { R(cc, 6, 12, 6, 6, '#80f0ff'); R(cc, 20, 12, 6, 6, '#80f0ff'); })), 0, 3 * PP, 6 * PP); const legs = []; for (let i = 0; i < 4; i++) { const L = new T3.Group(); L.position.set((i % 2 ? 1 : -1) * 4 * PP, 2 * PP, (i < 2 ? 2 : -2) * PP); box(L, 5 * PP, PP, PP, M(c), (i % 2 ? 1 : -1) * 2.5 * PP, 0, 0); g.add(L); legs.push(L); } return { g, head, legs }; } };
  let blindT = 0; const blindOv = document.createElement('div'); blindOv.style.cssText = 'position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle,transparent 15%,rgba(8,0,20,.96) 60%);opacity:0;transition:opacity .3s'; document.getElementById('hud').appendChild(blindOv);
  MOBT.nyxalis = Object.assign({}, BOSS, { title: 'Nyxalis, der Leereweber', hw: 1.1, h: 2.6, hp: 600, armor: .35, speed: 2.4, fly: true, snd: 'hum', xp: 450, color: '#a070ff',
    drops: [[T.leere, 1, 1], [ITKEY.enderperle, 6, 12], [ITKEY.diamant, 2, 4]],
    build() { const g = new T3.Group(); const domeM = new T3.MeshLambertMaterial({ color: 0x3a1a60, transparent: true, opacity: .82, emissive: 0x140628 });
      const dome = new T3.Mesh(new T3.SphereGeometry(1.25, 14, 10, 0, 6.283, 0, 1.75), domeM); dome.position.y = 1.9; g.add(dome);
      const rim = new T3.Mesh(new T3.TorusGeometry(1.15, .08, 6, 20), glow(0x80f0ff)); rim.rotation.x = Math.PI / 2; rim.position.y = 1.6; g.add(rim);
      const head = new T3.Group(); head.position.y = 2.1; const eye = new T3.Mesh(new T3.SphereGeometry(.32, 10, 8), glow(0x7ff0ff)); eye.position.z = .95; head.add(eye); const pupil = new T3.Mesh(new T3.BoxGeometry(.12, .3, .05), glow(0x05020c)); pupil.position.z = 1.25; head.add(pupil); g.add(head);
      const tent = []; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, T0 = new T3.Group(); T0.position.set(Math.cos(a) * .85, 1.6, Math.sin(a) * .85); let par = T0; for (let s = 0; s < 4; s++) { const seg = new T3.Group(); seg.position.y = s ? -.38 : 0; box(seg, .12, .4, .12, s === 3 ? glow(0x80f0ff) : new T3.MeshLambertMaterial({ color: 0x2a1048 }), 0, -.2, 0); par.add(seg); par = seg; } g.add(T0); tent.push(T0); }
      return { g, head, tent, rim }; },
    ai(m, dt, o) { m.ty = player.p.y + 4 + Math.sin(performance.now() / 900) * 1; m.t1 = (m.t1 ?? 3) - dt; m.t2 = (m.t2 ?? 7) - dt; m.t3 = (m.t3 ?? 3) - dt; const rage = m.hp < m.C.hp / 2;
      if (rage && !m.mites) { m.mites = true; for (let i = 0; i < 4; i++) { const a = i / 4 * 6.283, x = player.p.x + Math.cos(a) * 4, z = player.p.z + Math.sin(a) * 4; let y = Math.floor(player.p.y) + 3; while (y > 2 && !BD[getB(Math.floor(x), y - 1, Math.floor(z))].solid) y--; const w = new Mob('leerenmilbe', x, y, z); w.aggro = true; mobs.push(w); } sfx('hum', m.p, 1, .6); api.ui.toast('Leerenmilben kriechen aus dem Nichts!'); }
      if (m.t1 < 0) { m.t1 = rage ? 2.2 : 3.2; for (let i = 0; i < (rage ? 2 : 1); i++) { const s = new T3.Vector3(m.p.x, m.p.y + 1.6, m.p.z); const d = new T3.Vector3(player.p.x - s.x, player.p.y + 1 - s.y, player.p.z - s.z).normalize().multiplyScalar(6); d.x += (Math.random() - .5) * 3 * i;
          new Shot({ p: s, v: d, homing: 1.2, life: 5, r: .5, dmg: 5, mesh: new T3.Mesh(new T3.SphereGeometry(.28, 8, 6), glow(0x9a60ff)), trail: [.6, .3, 1], burst: [.5, .2, .9],
            onEnd: (sh, hp) => { if (hp) { hitPlayer(5, sh.p, 'void'); const dx = m.p.x - player.p.x, dz = m.p.z - player.p.z, dd = Math.hypot(dx, dz) || 1; player.v.x += dx / dd * 8; player.v.z += dz / dd * 8; player.v.y = 5; blindT = 2.2; } } }); } sfx('hum', m.p, .8, 1.4); }
      if (m.t2 < 0) { m.t2 = rage ? 5 : 8; const a = Math.random() * 6.283, r = 8 + Math.random() * 4; particles(m.p.x, m.p.y + 1.5, m.p.z, [.5, .2, .8], 20, .8, 1.5, 0); m.p.set(player.p.x + Math.cos(a) * r, player.p.y + 4, player.p.z + Math.sin(a) * r); particles(m.p.x, m.p.y + 1.5, m.p.z, [.5, .2, .8], 20, .8, 1.5, 0); sfx('teleport', m.p, 1, .6); }
      if (m.t3 < 0 && o.dist < 4 && Math.abs(o.dy) < 6) { m.t3 = 3; hitPlayer(3, m.p, 'void'); player.v.y = 13; ring(player.p.x, player.p.y, player.p.z, 1.5, [.5, .9, 1]); api.ui.toast('Nyxalis schleudert dich in die Höhe!'); }
      return { speed: o.dist > 9 ? m.C.speed : o.dist < 5 ? -1 : .4, yaw: faceTo(o) + (o.dist < 9 ? 1.2 : 0) }; },
    anim(m, dt) { const t = performance.now() / 1000; m.m.tent.forEach((T0, i) => { let k = 0; T0.rotation.x = Math.sin(t * 2 + i) * .35; T0.rotation.z = Math.cos(t * 1.7 + i) * .35; T0.traverse(c => { if (c.isGroup && c !== T0) c.rotation.x = Math.sin(t * 3 + i + k++) * .3; }); }); m.m.rim.rotation.z = t; if (Math.random() < dt * 6) particles(m.p.x + (Math.random() - .5) * 2, m.p.y + Math.random() * 1.5, m.p.z + (Math.random() - .5) * 2, [.5, .3, .9], 1, .1, -.3, -.5); } });
  // ======================= 4) Der Wächter der Dimension (Zufallswelten) =======================
  const dimCol = x => { if (typeof dimParams !== 'function' || kind(x) !== 'random') return [[.6, .9, 1], [.8, .5, 1]]; const p = dimParams(dimIdx(x)); const a = tileAvg[BD[p.top] ? BD[p.top].tex[3] : 0] || [.6, .9, 1]; return [a, p.sky.map(v => v / 255)]; };
  MOBT.waechter = Object.assign({}, BOSS, { title: 'Wächter der Dimension', hw: .9, h: 3, hp: 450, armor: .3, speed: 2.3, fly: true, snd: 'crystal', xp: 300, color: '#7ff0e0',
    drops: [[T.kern, 1, 1], [ITKEY.dimensionskristall, 2, 3], [ITKEY.diamant, 2, 4]],
    build() { const g = new T3.Group(); const [c1, c2] = dimCol(camera.position.x); const col = new T3.Color(c1[0], c1[1], c1[2]), col2 = new T3.Color(c2[0], c2[1], c2[2]);
      const core = new T3.Mesh(new T3.OctahedronGeometry(.6), new T3.MeshBasicMaterial({ color: col2.clone().lerp(new T3.Color(1, 1, 1), .4) })); core.position.y = 1.6; g.add(core);
      const head = new T3.Group(); head.position.y = 1.6; g.add(head);
      const plates = new T3.Group(); plates.position.y = 1.6; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; const pm = new T3.Mesh(new T3.BoxGeometry(.25, 1.1, .7), new T3.MeshLambertMaterial({ color: i % 2 ? col : col2, emissive: (i % 2 ? col : col2).clone().multiplyScalar(.25) })); pm.position.set(Math.cos(a) * 1.15, 0, Math.sin(a) * 1.15); pm.rotation.y = -a; plates.add(pm); } g.add(plates);
      const ring2 = new T3.Mesh(new T3.TorusGeometry(1.5, .05, 6, 24), glow(col2.getHex())); ring2.position.y = 1.6; g.add(ring2);
      return { g, head, plates, core, ring2 }; },
    ai(m, dt, o) { if (!m.named && typeof dimName === 'function') { m.named = true; m.title = 'Wächter von ' + dimName(m.p.x).replace(/ \(.*\)$/, ''); }
      m.ty = player.p.y + 2.5; m.t1 = (m.t1 ?? 2.5) - dt; m.t2 = (m.t2 ?? 5) - dt; m.t3 = (m.t3 ?? 10) - dt; const rage = m.hp < m.C.hp / 2; const [c1] = dimCol(m.p.x);
      if (m.t1 < 0 && o.dist < 28) { m.t1 = rage ? 1.8 : 2.8; const s = new T3.Vector3(m.p.x, m.p.y + 1.6, m.p.z), base = Math.atan2(player.p.x - s.x, player.p.z - s.z), dy = (player.p.y + 1 - s.y) / Math.max(1, o.dist);
        for (let i = -2; i <= 2; i++) { const a = base + i * .22; new Shot({ p: s.clone(), v: new T3.Vector3(Math.sin(a) * 13, dy * 13, Math.cos(a) * 13), r: .4, dmg: 4, life: 3, mesh: new T3.Mesh(new T3.OctahedronGeometry(.18), glow(new T3.Color(c1[0], c1[1], c1[2]).getHex())), trail: c1, burst: c1 }); } sfx('crystal', m.p, .8, 1); }
      if (m.t2 < 0 && o.dist < 24) { m.t2 = rage ? 3.5 : 5; const px = player.p.x, pz = player.p.z, py = Math.floor(player.p.y); ring(px, py, pz, 1, c1, 14);
        setTimeout(() => { for (let i = 0; i < 18; i++) particles(px + (Math.random() - .5) * 1.4, py + i * .12, pz + (Math.random() - .5) * 1.4, c1, 1, .05, 3, 6); sfx('crystal', { x: px, y: py, z: pz }, 1, .6); if (Math.hypot(player.p.x - px, player.p.z - pz) < 1.6 && Math.abs(player.p.y - py) < 2) { hitPlayer(6, null, 'spike'); player.v.y = 10; } }, 800); }
      if (rage && m.t3 < 0 && o.dist < 20) { m.t3 = 9; m.gravT = 1.6; api.ui.toast('Die Schwerkraft kippt!'); sfx('hum', m.p, 1, .5); }
      if (m.gravT > 0) { m.gravT -= dt; if (player.gm === 0 || player.gm === 2) player.v.y = Math.max(player.v.y, 6); }
      return { speed: o.dist > 8 ? m.C.speed : o.dist < 4 ? -1.2 : 0, yaw: faceTo(o) }; },
    anim(m, dt) { const t = performance.now() / 1000, rage = m.hp < m.C.hp / 2; m.m.plates.rotation.y = t * (rage ? 2.4 : 1.2); m.m.core.rotation.y = -t * 2; m.m.core.rotation.x = t; m.m.ring2.rotation.x = Math.PI / 2 + Math.sin(t) * .5; m.m.plates.children.forEach((p, i) => { const r = 1.15 + Math.sin(t * 3 + i) * (rage ? .35 : .12); const a = i / 6 * 6.283; p.position.x = Math.cos(a) * r; p.position.z = Math.sin(a) * r; }); } });
  // ---------- Beschwörung ----------
  const BOSSOF = { [SIG.moos]: ['grollmoos', 'overworld'], [SIG.glut]: ['vyrrha', 'nether'], [SIG.leere]: ['nyxalis', 'end'], [SIG.dim]: ['waechter', 'random'] };
  const WHERE = { overworld: 'in der Oberwelt', nether: 'im Nether', end: 'im End', random: 'in einer Zufallsdimension' };
  const alive = () => mobs.filter(x => x.C.boss && !x.dead);
  api.on('interact', e => { if (e.id !== ALTAR || player.sneak) return; const s = held(); const b = s && BOSSOF[s.id];
    if (!b) { api.ui.toast('Beschwörungsaltar: Rechtsklick mit einem Siegel (Moos-, Glut-, Leeren- oder Dimensionssiegel)'); return false; }
    if (kind(e.x) !== b[1]) { api.ui.toast('Dieses Siegel wirkt nur ' + WHERE[b[1]]); return false; }
    if (alive().length) { api.ui.toast('Es ist schon ein Boss erwacht!'); return false; }
    if (player.gm === 2) { api.ui.toast('Im Abenteuermodus nicht möglich'); return false; }
    if (player.gm !== 1) consumeHeld(); sfx('roar', e, .6, 1.4); let n = 0;
    const tick = setInterval(() => { n++; ring(e.x + .5, e.y + 1, e.z + .5, 2.5 - n * .4, [1, .85, .4], 20); particles(e.x + .5, e.y + 1.2, e.z + .5, [1, .9, .5], 6, .3, 2.5); if (n >= 5) { clearInterval(tick); const m = new Mob(b[0], e.x + .5, e.y + 1.1, e.z + .5); m.aggro = true; m.boss = true; mobs.push(m); sfx(MOBT[b[0]].snd, m.p, 1, .7); api.ui.toast('⚔ ' + (MOBT[b[0]].title) + ' ist erwacht!'); api.emit('bossSpawn', { type: b[0] }); } }, 600);
    return false; });
  // ---------- Bossleiste ----------
  const css = document.createElement('style'); css.textContent = '#bossbar{position:absolute;top:14px;left:50%;transform:translateX(-50%);width:min(520px,70vw);text-align:center;color:#fff;font:600 14px Arial,sans-serif;text-shadow:1px 1px 0 #000;display:none;z-index:6}#bossbar .bb{height:12px;margin-top:4px;background:#1a0f0f;border:2px solid #000;box-shadow:0 0 0 1px #6b4a2a}#bossbar .bb i{display:block;height:100%;transition:width .2s}#bossbar small{display:block;font-size:11px;opacity:.85}body.touch #bossbar{top:48px}';
  document.head.appendChild(css); const bar = document.createElement('div'); bar.id = 'bossbar'; bar.innerHTML = '<span></span><div class="bb"><i></i></div><small></small>'; document.getElementById('hud').appendChild(bar);
  let lastBoss = null;
  api.on('tick', dt => {
    for (const p of [...PROJ]) p.update(dt);
    blindT -= dt; blindOv.style.opacity = blindT > 0 ? Math.min(1, blindT) : 0;
    const bs = alive().filter(m => m.p.distanceTo(player.p) < 80); const b = bs[0];
    if (b) { const t = b.title || b.C.title; bar.style.display = 'block'; bar.children[0].textContent = t; const f = Math.max(0, b.hp / b.C.hp); bar.querySelector('i').style.width = f * 100 + '%'; bar.querySelector('i').style.background = b.shielded ? 'linear-gradient(90deg,#ffd27a,#fff2c0)' : `linear-gradient(90deg,${b.C.color},#fff)`; bar.children[2].textContent = b.shielded ? '🛡 Schild aktiv – besiege die Diener!' : Math.ceil(b.hp) + ' / ' + b.C.hp; lastBoss = b; }
    else bar.style.display = 'none';
  });
  api.on('mobKill', e => { if (!MOBT[e.type] || !MOBT[e.type].boss) return; const m = e.mob; for (let i = 0; i < 5; i++) setTimeout(() => particles(m.p.x, m.p.y + 2, m.p.z, [1, .9, .5], 30, 1.5, 6, 3), i * 250);
    if (Blockwelt.xp) Blockwelt.xp.add(MOBT[e.type].xp || 200); api.ui.chat('★ ' + (m.title || MOBT[e.type].title) + ' wurde bezwungen!', '#ffd27a'); api.emit('bossKill', { type: e.type }); });
  api.on('worldStart', () => { for (const p of [...PROJ]) p.kill(); blindT = 0; });
  // Bosse verschwinden nicht durch Schlafen
  const _sleep = sleep; sleep = function () { if (alive().length) { api.ui.toast('Du kannst nicht schlafen, solange ein Boss lebt!'); return; } _sleep(); };
  api.recipes.push({ type: 'Hinweis', station: ALTAR, in: [[SIG.moos, 1], [SIG.glut, 1], [SIG.leere, 1], [SIG.dim, 1]], out: [[T.herz, 1], [T.krone, 1], [T.leere, 1], [T.kern, 1]], note: 'Siegel auf den Beschwörungsaltar in der passenden Dimension: Moos (Oberwelt), Glut (Nether), Leere (End), Dimension (Zufallswelt)' });
  // ---------- Questbuch-Kapitel ----------
  const Q = Blockwelt.quests;
  if (Q) { api.on('bossKill', e => Q.flag('boss_' + e.type)); api.on('bossSpawn', e => Q.flag('bossSpawn'));
    Q.chapter('bosse', 'Bosse der Welten', [
      { id: 'bo_altar', t: 'Der Altar', d: 'Baue einen Beschwörungsaltar (Goldbarren, Diamant, Obsidian). Auf ihn legst du die Siegel der Bosse.', x: 1, y: 4, shape: 'circle', big: true, have: [['beschwoerungsaltar', 1]], r: [['xp', 50]] },
      { id: 'bo_moos_s', t: 'Moossiegel', d: 'Stelle ein Moossiegel her (Moosbruchstein, Eichensetzlinge, Diamant).', x: 3, y: 1, deps: ['bo_altar'], have: [['moossiegel', 1]], r: [['brot', 8]] },
      { id: 'bo_moos', t: 'Grollmoos', d: 'Beschwöre in der Oberwelt Grollmoos, den Moosriesen, und besiege ihn. Weich seinem Stampfer aus – ab der Hälfte greifen Wurzeln nach dir.', x: 5, y: 1, deps: ['bo_moos_s'], shape: 'hex', big: true, icon: 'herz_des_waldes', flag: ['boss_grollmoos', 1], fl: 'Grollmoos besiegt', r: [['@', 2000], ['xp', 200]] },
      { id: 'bo_glut_s', t: 'Glutsiegel', d: 'Stelle ein Glutsiegel her (Glutstäbe, Magmacreme, Netherquarz).', x: 3, y: 3, deps: ['bo_altar'], have: [['glutsiegel', 1]], r: [['gebratenes_schweinefleisch', 8]] },
      { id: 'bo_glut', t: 'Vyrrha', d: 'Beschwöre im Nether Vyrrha, die Aschekönigin. Ruft sie Aschewichte, hält ihr Schild, bis alle besiegt sind. Achte auf die glühenden Kreise am Boden!', x: 5, y: 3, deps: ['bo_glut_s'], shape: 'hex', big: true, icon: 'aschekrone', flag: ['boss_vyrrha', 1], fl: 'Vyrrha besiegt', r: [['@', 2500], ['xp', 250]] },
      { id: 'bo_leere_s', t: 'Leerensiegel', d: 'Stelle ein Leerensiegel her (Enderaugen, Endsteinziegel, Obsidian).', x: 3, y: 5, deps: ['bo_altar'], have: [['leerensiegel', 1]], r: [['enderperle', 4]] },
      { id: 'bo_leere', t: 'Nyxalis', d: 'Beschwöre im End Nyxalis, den Leereweber. Seine Kugeln ziehen dich heran und blenden dich – und er schleudert dich in die Höhe. Kämpfe nicht am Inselrand!', x: 5, y: 5, deps: ['bo_leere_s'], shape: 'hex', big: true, icon: 'leerenherz', flag: ['boss_nyxalis', 1], fl: 'Nyxalis besiegt', r: [['@', 3000], ['xp', 300]] },
      { id: 'bo_dim_s', t: 'Dimensionssiegel', d: 'Stelle ein Dimensionssiegel her (Dimensionsstein, Dimensionskristalle, Diamant).', x: 3, y: 7, deps: ['bo_altar'], have: [['dimensionssiegel', 1]], r: [['dimensionskristall', 1]] },
      { id: 'bo_dim', t: 'Der Wächter', d: 'Beschwöre in einer Zufallsdimension ihren Wächter. Er trägt die Farben seiner Welt, feuert Kristallfächer und lässt Spitzen aus dem Boden brechen.', x: 5, y: 7, deps: ['bo_dim_s'], shape: 'hex', big: true, icon: 'dimensionskern', flag: ['boss_waechter', 1], fl: 'Wächter besiegt', r: [['@', 2500], ['xp', 250]] },
      { id: 'bo_klinge', t: 'Bezwingerklinge', d: 'Schmiede aus den vier Trophäen die Bezwingerklinge – die stärkste Waffe der Blockwelt.', x: 8, y: 4, deps: ['bo_moos', 'bo_glut', 'bo_leere', 'bo_dim'], shape: 'diamond', big: true, have: [['bezwingerklinge', 1]], r: [['xp', 500], ['@', 5000]] },
      { id: 'bo_alle', t: 'Bezwinger der Welten', d: 'Besiege jeden Boss ein zweites Mal.', x: 10, y: 4, deps: ['bo_klinge'], shape: 'circle', big: true, icon: 'bezwingerklinge', val: ['Bosse doppelt besiegt', () => ['grollmoos', 'vyrrha', 'nyxalis', 'waechter'].filter(t => (Q.flags['boss_' + t] || 0) >= 2).length, 4], r: [['diamantblock', 4], ['xp', 800]] }
    ], { section: 'Bosse', icon: 'beschwoerungsaltar', theme: 'jagd', storyTitle: 'Die Wächter der Splitter', story: 'Jede Welt hat einen Hüter, der nicht von selbst erwacht. Leg das passende Siegel auf einen Beschwörungsaltar – in der richtigen Welt – und mach dich bereit. Wer alle vier bezwingt, schmiedet die Bezwingerklinge.',
      frames: [{ x: 3, y: 1, w: 3, h: 7, t: 'Siegel & Bosse' }] }); }
  Blockwelt.bosse = { SIG, T, ALTAR, SWORD };
});
