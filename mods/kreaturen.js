// Kreaturen-Mod: Spinne, Schleim, Glutgeist, Magmawürfel (mit Modellen, KI, Geräuschen und Beute)
Blockwelt.mod({ id: 'kreaturen', name: 'Mehr Kreaturen', version: '1.0', author: 'Blockwelt', description: 'Spinne, Schleim, Glutgeist (Nether), Magmawürfel (Nether)' }, api => {
  const T3 = api.THREE, PP = 1 / 16;
  // ---------- Gegenstände ----------
  const eye = api.itemDef({ id: 361, key: 'spinnenauge', name: 'Spinnenauge', food: 2, sat: 3, price: [0, 2], icon: (g, d) => { d.blob(g, 16, 17, 9, 8, [150, 30, 50], 361, [.25, [220, 80, 100]]); g.fillStyle = '#200'; g.fillRect(14, 14, 4, 4); } });
  const slime = api.itemDef({ id: 362, key: 'schleimball', name: 'Schleimball', price: [0, 3], icon: (g, d) => { d.blob(g, 16, 17, 10, 9, [110, 200, 90], 362, [.2, [170, 240, 140]]); } });
  const rod = api.itemDef({ id: 363, key: 'glutstab', name: 'Glutstab', fuel: 120, price: [0, 10], icon: (g, d) => { d.oline(g, 9, 25, 23, 7, 3, [250, 190, 60]); } });
  const cream = api.itemDef({ id: 364, key: 'magmacreme', name: 'Magmacreme', price: [0, 8], icon: (g, d) => { d.blob(g, 16, 17, 9, 8, [230, 110, 30], 364, [.3, [255, 220, 80]]); } });
  api.recipe(['S'], { S: 'schleimball' }, 131, 2);
  api.recipe(['RS'], { R: 'glutstab', S: 'schleimball' }, 'magmacreme', 1);
  // ---------- Geräusche ----------
  Object.assign(SFX, {
    spider: (d, t, p) => { for (let i = 0; i < 4; i++) noise(d, t + i * .07, .05, .3, 'bandpass', 1400 * p, 6); osc(d, 'sawtooth', 160 * p, 110 * p, t, .3, .25, { f: ['lowpass', 600] }); },
    slime: (d, t, p) => { osc(d, 'sine', 260 * p, 120 * p, t, .18, .5); noise(d, t, .12, .2, 'lowpass', 400 * p); },
    blaze: (d, t, p) => { noise(d, t, .9, .25, 'bandpass', 900 * p, 2); osc(d, 'sawtooth', 120 * p, 140 * p, t, .9, .2, { vib: [9, 15], f: ['lowpass', 700] }); },
    magma: (d, t, p) => { osc(d, 'sine', 180 * p, 70 * p, t, .25, .55); noise(d, t, .2, .25, 'lowpass', 300 * p); },
    fireball: (d, t, p) => { noise(d, t, .5, .5, 'lowpass', 900 * p); osc(d, 'sawtooth', 90 * p, 40 * p, t, .4, .3); },
  });
  const sk = (k, c, fn) => skin(k, c, fn), M = t => new T3.MeshLambertMaterial({ map: t });
  // ---------- Spinne: klettert Wände hoch, am Tag neutral ----------
  MOBT.spider = { hw: .65, h: .9, hp: 16, speed: 2.9, hostile: true, dayNeutral: true, noBurn: true, dmg: 2, reach: 1.6, snd: 'spider', xp: 5, drops: [[131, 0, 2], [eye, 0, 1, .33]],
    build() { const g = new T3.Group(); const body = sk('spb', [55, 45, 40], c => { for (let i = 0; i < 6; i++) R(c, i * 6, 4 + (i % 2) * 8, 3, 18, '#2a221e'); });
      part(g, 10 * PP, 8 * PP, 12 * PP, M(body), 0, 6 * PP, -7 * PP); part(g, 6 * PP, 6 * PP, 6 * PP, M(body), 0, 6 * PP, 1 * PP);
      const head = part(g, 8 * PP, 8 * PP, 8 * PP, mats(sk('sph', [55, 45, 40]), sk('spf', [55, 45, 40], c => { R(c, 4, 10, 6, 5, '#d02030'); R(c, 22, 10, 6, 5, '#d02030'); R(c, 11, 16, 4, 3, '#d02030'); R(c, 17, 16, 4, 3, '#d02030'); })), 0, 6 * PP, 7 * PP);
      const legs = []; for (let i = 0; i < 8; i++) { const s = i % 2 ? 1 : -1, row = i >> 1; const L = new T3.Group(); L.position.set(s * 3 * PP, 6 * PP, (3 - row * 2.5) * PP); const m = new T3.Mesh(new T3.BoxGeometry(14 * PP, 2 * PP, 2 * PP), M(body)); m.position.x = s * 7 * PP; L.add(m); L.rotation.z = s * -.45; g.add(L); legs.push(L); }
      return { g, head, legs }; },
    update(m, dt) { if (m.hitWall && !m.dead && (m.aggro || !isDay() || m.C.dayNeutral === false)) { m.v.y = Math.max(m.v.y, 3.2); } },
  };
  // ---------- Schleim: hüpft, teilt sich beim Tod ----------
  const slimeBuild = (sz, col, key, glow) => () => { const g = new T3.Group(); const s = sz;
    const outer = new T3.Mesh(new T3.BoxGeometry(s, s, s), new T3.MeshLambertMaterial({ map: sk(key, col, glow ? c => { for (const y of [5, 13, 21, 28]) { R(c, 0, y, 32, 2, '#3a1208'); } R(c, 6, 9, 8, 2, '#ffb030'); R(c, 18, 17, 9, 2, '#ffb030'); R(c, 3, 25, 6, 2, '#ffb030'); } : null), transparent: !glow, opacity: glow ? 1 : .72, emissive: glow ? new T3.Color(.35, .12, 0) : new T3.Color(0, 0, 0) })); outer.position.y = s / 2; g.add(outer);
    const core = new T3.Mesh(new T3.BoxGeometry(s * .6, s * .6, s * .6), M(sk(key + 'c', glow ? [60, 20, 10] : [80, 160, 70]))); core.position.y = s / 2; g.add(core);
    const ef = new T3.MeshLambertMaterial({ color: glow ? 0xffd040 : 0x103010, emissive: glow ? new T3.Color(.8, .6, .1) : new T3.Color(0, 0, 0) }); for (const x of [-.22, .22]) { const e = new T3.Mesh(new T3.BoxGeometry(s * .14, s * .14, .02), ef); e.position.set(x * s, s * .62, s / 2 + .011); g.add(e); }
    return { g, body: outer }; };
  const hopAI = (m, dt, o) => { const C = m.C; m.hop = (m.hop ?? 1) - dt; const chase = player.alive && (player.gm === 0 || player.gm === 2) && o.dist < 16 && Math.abs(o.dy) < 6;
    if (chase) m.tyaw = Math.atan2(o.dx, o.dz); else if (m.timer < 0) { m.tyaw = Math.random() * 6.28; m.timer = 3; }
    if (m.onGround && m.hop <= 0) { m.hop = .9 + Math.random() * 1.4; m.v.y = 6.5 + m.size * .6; sfx(C.snd, m.p, .5, 1.6 - m.size * .2); }
    if (chase && o.dist < .6 + m.size * .5 && Math.abs(o.dy) < 1.5 && m.cd <= 0 && m.size > 1) { m.cd = 1; player.damage(C.dmg * m.size / 2 | 0 || 1, m.p, true); }
    return { speed: m.onGround ? 0 : C.speed * (chase ? 1 : .5), yaw: m.tyaw }; };
  const slimeAnim = m => { const sq = m.onGround ? 1 : 1.12; m.m.body.scale.set(2 - sq, sq, 2 - sq); };
  function sizeMob(m, size) { m.size = size; m.hw = .25 * size; m.h = .5 * size; m.hp = size * size; m.g.scale.setScalar(size); }
  MOBT.slime = { hw: .5, h: 1, hp: 4, speed: 2.4, hostile: true, noBurn: true, dmg: 2, snd: 'slime', xp: 2, drops: [[slime, 0, 2]], build: slimeBuild(1, [110, 200, 90], 'slime'), ai: hopAI, anim: slimeAnim, split: 'slime' };
  MOBT.magmawuerfel = { hw: .5, h: 1, hp: 4, speed: 2.6, hostile: true, noBurn: true, fireImmune: true, dmg: 3, snd: 'magma', xp: 3, drops: [[cream, 0, 1, .5]], build: slimeBuild(1, [140, 40, 20], 'magma', true), ai: hopAI, anim: slimeAnim, split: 'magmawuerfel' };
  // Größe zufällig setzen und beim Tod aufteilen
  const _Mob = Mob; const spawnSized = (t, x, y, z, s) => { const m = new Mob(t, x, y, z); sizeMob(m, s); mobs.push(m); return m; };
  EV.on('tick', () => { for (const m of mobs) { if (m.C.split && m.size === undefined) sizeMob(m, [1, 2, 4][Math.floor(Math.random() * 3)]);
    if (m.C.split && m.dead && !m.splitDone && m.dead > .6) { m.splitDone = true; if (m.size > 1) { const n = 2 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) spawnSized(m.type, m.p.x + (Math.random() - .5), m.p.y + .3, m.p.z + (Math.random() - .5), m.size / 2); m.C = Object.assign({}, m.C, { drops: [] }); } } } });
  // ---------- Glutgeist: schwebt, schießt Feuerbälle ----------
  const fballs = [];
  const fbMat = new T3.MeshBasicMaterial({ color: 0xff8a20 });
  class Fireball { constructor(p, v) { this.p = p; this.v = v; this.life = 5; this.g = new T3.Mesh(new T3.BoxGeometry(.32, .32, .32), fbMat); scene.add(this.g); }
    update(dt) { this.life -= dt; this.p.addScaledVector(this.v, dt); this.g.position.copy(this.p); this.g.rotation.x += dt * 8; this.g.rotation.y += dt * 6; if (Math.random() < .5) particles(this.p.x, this.p.y, this.p.z, [1, .5, .1], 1, .1, 0, -1);
      const bx = Math.floor(this.p.x), by = Math.floor(this.p.y), bz = Math.floor(this.p.z); const hitB = BD[getB(bx, by, bz)].solid;
      const hitP = player.alive && (player.gm === 0 || player.gm === 2) && hitEnt(player, this.p.x, this.p.y, this.p.z, .2);
      if (hitP) { player.damage(5, this.p, true, 'fire'); player.fireT = 4; }
      if (hitP || hitB || this.life < 0) { if (hitB && !getB(bx, by + 1, bz) && Math.random() < .3) {} particles(this.p.x, this.p.y, this.p.z, [1, .45, .05], 12, .5, 2); sfx('fire', this.p, .8); scene.remove(this.g); fballs.splice(fballs.indexOf(this), 1); } } }
  MOBT.glutgeist = { hw: .35, h: 1.8, hp: 20, speed: 2, hostile: true, noBurn: true, fireImmune: true, fly: true, snd: 'blaze', xp: 10, drops: [[rod, 0, 1]],
    build() { const g = new T3.Group(); const gold = sk('blz', [240, 180, 40], c => { R(c, 0, 26, 32, 6, '#a05010'); }), rods = [];
      const head = part(g, 8 * PP, 8 * PP, 8 * PP, mats(gold, sk('blzf', [240, 180, 40], c => { R(c, 5, 12, 8, 3, '#402008'); R(c, 19, 12, 8, 3, '#402008'); R(c, 4, 9, 9, 2, '#fff070'); R(c, 19, 9, 9, 2, '#fff070'); })), 0, 26 * PP, 0);
      head.children[0].material.forEach(m => m.emissive = new T3.Color(.35, .2, 0));
      for (let r = 0; r < 2; r++) { const ring = new T3.Group(); ring.position.y = (14 - r * 8) * PP; g.add(ring); rods.push(ring); for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + r * .6; const m = new T3.Mesh(new T3.BoxGeometry(2 * PP, 8 * PP, 2 * PP), M(gold)); m.material.emissive = new T3.Color(.3, .15, 0); m.position.set(Math.cos(a) * 6 * PP, 0, Math.sin(a) * 6 * PP); ring.add(m); } }
      return { g, head, rods }; },
    ai(m, dt, o) { const sees = player.alive && (player.gm === 0 || player.gm === 2) && o.dist < 24 && Math.abs(o.dy) < 14 && lineOfSight(m.p.x, m.p.y + 1.5, m.p.z, player.p.x, player.p.y + 1.5, player.p.z);
      const ground = (() => { let y = Math.floor(m.p.y); while (y > 1 && !BD[getB(Math.floor(m.p.x), y, Math.floor(m.p.z))].solid && y > m.p.y - 12) y--; return y; })();
      m.ty = sees ? player.p.y + 2.5 : ground + 3 + Math.sin(performance.now() / 900 + m.p.x) * 1;
      if (sees) { m.tyaw = Math.atan2(o.dx, o.dz); m.charge = (m.charge || 0) + dt; if (m.charge > 3) { const k = Math.floor((m.charge - 3) / .3); if (k !== m.shot && k < 3) { m.shot = k; const sx = m.p.x, sy = m.p.y + 1.4, sz = m.p.z; const d = new T3.Vector3(player.p.x - sx, player.p.y + 1 - sy, player.p.z - sz).normalize(); d.x += (Math.random() - .5) * .12; d.z += (Math.random() - .5) * .12; fballs.push(new Fireball(new T3.Vector3(sx, sy, sz), d.multiplyScalar(13))); sfx('fireball', m.p, .7); } if (m.charge > 4.2) { m.charge = 0; m.shot = -1; } } return { speed: o.dist > 9 ? 1.5 : 0, yaw: m.tyaw }; }
      if (m.timer < 0) { m.tyaw = Math.random() * 6.28; m.timer = 3; } m.charge = 0; return { speed: .8, yaw: m.tyaw }; },
    anim(m, dt) { const t = performance.now() / 1000; m.m.rods.forEach((r, i) => r.rotation.y = t * (i ? -1.6 : 2.2)); if (Math.random() < dt * 6) particles(m.p.x, m.p.y + .8, m.p.z, [1, .6, .1], 1, .3, .6, -1); },
  };
  EV.on('tick', dt => { for (const f of [...fballs]) f.update(dt); });
  // ---------- Endermann: neutral, bis man ihn anstarrt oder angreift; teleportiert sich, wenn er getroffen wird ----------
  SFX.enderman = (d, t, p) => { osc(d, 'sawtooth', 70 * p, 40 * p, t, .6, .25, { vib: [6, 20], f: ['lowpass', 500] }); noise(d, t, .4, .12, 'bandpass', 300 * p, 3); };
  SFX.teleport = (d, t, p) => { osc(d, 'sine', 900 * p, 200 * p, t, .25, .3); osc(d, 'sine', 300 * p, 1200 * p, t + .05, .2, .2); };
  const blk2 = new T3.MeshLambertMaterial({ color: 0x141018 });
  function endTeleport(m, near) { for (let i = 0; i < 16; i++) { const a = Math.random() * 6.28, r = near ? 2 + Math.random() * 4 : 6 + Math.random() * 10; const x = Math.floor(m.p.x + Math.cos(a) * r), z = Math.floor(m.p.z + Math.sin(a) * r); let y = Math.floor(m.p.y) + 6;
      while (y > 1 && !BD[getB(x, y - 1, z)].solid) y--; if (y <= 1 || Math.abs(y - m.p.y) > 10) continue; if (getB(x, y, z) || getB(x, y + 1, z) || getB(x, y + 2, z)) continue; if (BD[getB(x, y - 1, z)].fluid) continue;
      particles(m.p.x, m.p.y + 1.4, m.p.z, [.6, .2, .8], 14, .5, 1.5, 0); m.p.set(x + .5, y, z + .5); m.v.set(0, 0, 0); particles(x + .5, y + 1.4, z + .5, [.6, .2, .8], 14, .5, 1.5, 0); sfx('teleport', m.p, .7); return true; } return false; }
  MOBT.enderman = { hw: .3, h: 2.9, hp: 40, speed: 3.6, hostile: true, neutral: true, noBurn: true, dmg: 6, reach: 1.7, snd: 'enderman', xp: 5, drops: [[ITKEY.enderperle, 0, 1, .7]],
    build() { const g = new T3.Group(); const sk2 = sk('endb', [22, 18, 26], c => { for (let i = 0; i < 8; i++) R(c, (i * 9) % 30, (i * 13) % 30, 2, 2, '#241c2c'); });
      part(g, 8 * PP, 12 * PP, 4 * PP, M(sk2), 0, 30 * PP, 0);
      const head = part(g, 8 * PP, 8 * PP, 8 * PP, mats(sk('endh', [20, 16, 24]), sk('endf', [20, 16, 24], c => { R(c, 3, 16, 10, 4, '#e070ff'); R(c, 19, 16, 10, 4, '#e070ff'); R(c, 6, 17, 4, 2, '#ffffff'); R(c, 22, 17, 4, 2, '#ffffff'); })), 0, 40 * PP, 0);
      head.children[0].material.forEach((mm, i) => { if (i === 4 || i === 5) mm.emissive = new T3.Color(.25, .05, .3); });
      const legs = [], arms = [];
      for (const s of [-1, 1]) { const L = new T3.Group(); L.position.set(s * 2 * PP, 24 * PP, 0); const lm = new T3.Mesh(new T3.BoxGeometry(2 * PP, 24 * PP, 2 * PP), blk2); lm.position.y = -12 * PP; L.add(lm); g.add(L); legs.push(L);
        const A = new T3.Group(); A.position.set(s * 5 * PP, 35 * PP, 0); const am = new T3.Mesh(new T3.BoxGeometry(2 * PP, 26 * PP, 2 * PP), blk2); am.position.y = -13 * PP; A.add(am); g.add(A); arms.push(A); }
      return { g, head, legs, arms }; },
    update(m, dt) { // Anstarren macht wütend
      if (!m.aggro && player.alive && (player.gm === 0 || player.gm === 2)) { const e = { x: player.p.x, y: player.p.y + 1.62, z: player.p.z }, f = fwd(); const dx = m.p.x - e.x, dy = m.p.y + 2.5 - e.y, dz = m.p.z - e.z, d = Math.hypot(dx, dy, dz);
        if (d < 24 && (dx * f.x + dy * f.y + dz * f.z) / d > .985 && lineOfSight(e.x, e.y, e.z, m.p.x, m.p.y + 2.5, m.p.z)) { m.stare = (m.stare || 0) + dt; if (m.stare > .6) { m.aggro = true; sfx('enderman', m.p, 1, .7); } } else m.stare = 0; }
      if (inWater(m.p.x, m.p.y + .5, m.p.z) || (WEATHER.rain && underOpenSky(Math.floor(m.p.x), Math.floor(m.p.y + 2), Math.floor(m.p.z)))) { m.wetT = (m.wetT || 0) - dt; if (m.wetT <= 0) { m.wetT = 1; m.hurt = 0; m.damage(1); endTeleport(m, false); } }
      if (m.aggro && Math.random() < dt * .08) endTeleport(m, true);
      if (m.m.arms) { const sw = m.aggro ? Math.sin(performance.now() / 150) * .5 : 0; m.m.arms[0].rotation.x = sw; m.m.arms[1].rotation.x = -sw; }
      if (Math.random() < dt * 2) particles(m.p.x + (Math.random() - .5) * .6, m.p.y + Math.random() * 2.8, m.p.z + (Math.random() - .5) * .6, [.6, .2, .8], 1, .05, .3, -.3); },
    onHurt(m) { if (Math.random() < .6) endTeleport(m, false); } };
  // Pfeile treffen Endermänner nicht: sie weichen aus
  EV.on('tick', () => { for (const a of (typeof arrows !== 'undefined' ? arrows : [])) { if (a.dead || !a.v) continue; for (const m of mobs) if (m.type === 'enderman' && !m.dead && a.p.distanceTo(m.p.clone().setY(m.p.y + 1.4)) < 1.4 && !a.dodged) { a.dodged = true; endTeleport(m, true); } } });

  EV.on('worldStart', () => { for (const f of fballs) scene.remove(f.g); fballs.length = 0; });
  // Glutstab und Schleim auch in Rezepten / Preisen
  // Ex Nihilo: Glutgeist und Magmawürfel geben im Nether etwas Glimmstaub
  EV.on('mobKill', e => { if ((e.type === 'glutgeist' || e.type === 'magmawuerfel') && Math.random() < .5) spawnDrop(ITKEY.glimmstaub, 1, e.mob.p.x, e.mob.p.y + .5, e.mob.p.z); });
});
