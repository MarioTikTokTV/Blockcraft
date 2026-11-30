// Himmel – Gleiter, Himmelsinseln (Rohstoffe), Himmelsruine mit Wächter, Wolkengeister, Gewitter mit Blitzen und Blitzableiter.
Blockwelt.mod({ id: 'himmel', name: 'Himmel', version: '1.0', author: 'Blockwelt', description: 'Gleiter, Himmelsinseln, Himmelsruine, Wolkengeister, Gewitter' }, api => {
  const T3 = api.THREE, PP = 1 / 16, A = 255, h = (x, y, s) => api.hash(x, y, s), N = Blockwelt.natur || {};
  const SKY = () => WTYPE === 'sky', OVER = x => typeof dimKind !== 'function' || dimKind(x) === 'overworld';
  // ---------- Gleiter ----------
  const GLEITER = api.itemDef({ id: 429, key: 'gleiter', name: 'Gleiter', tool: { type: 'glider', tier: 0, dur: 300 }, price: [120, 0], icon: (g, d) => { d.poly(g, [[3, 20], [16, 8], [29, 20], [16, 15]], [200, 60, 60], true, 429); d.line(g, 16, 15, 16, 27, 1, '#8a5a30'); } });
  api.recipe(['FWF', 'S S', 'F F'], { F: 'faden', W: 30, S: 'stock' }, 'gleiter', 1);
  let glide = false, glideDur = 0; const gIdx = () => player.inv.findIndex(s => s && s.id === GLEITER);
  addEventListener('keydown', e => { if (!running || gui || chatOpen || !KB.is(e, 'springen') || e.repeat) return; const p = player; if (glide) { glide = false; toast('Gleiter eingeklappt'); return; } if (!p.onGround && p.v.y < -2 && gIdx() >= 0 && p.gm !== 3 && !p.flying) { glide = true; toast('Gleiter offen – Leertaste klappt ihn ein'); sfx('swing', null, .8, .6); } });
  api.on('tick', dt => { const p = player; if (!glide) return; if (p.onGround || !p.alive || inWater(p.p.x, p.p.y + .4, p.p.z) || gIdx() < 0) { glide = false; return; }
    const f = fwd(); const sp = 7.5; p.v.x += (f.x * sp - p.v.x) * Math.min(1, dt * 2); p.v.z += (f.z * sp - p.v.z) * Math.min(1, dt * 2); p.v.y = Math.max(p.v.y, -2.2); p.fallY = null; p.voidWrap = false;
    glideDur += dt; if (glideDur >= 1) { glideDur = 0; const s = player.inv[gIdx()]; if (s) useDurability(s, gIdx()); } if (Math.random() < dt * 8) particles(p.p.x, p.p.y + 2, p.p.z, [1, 1, 1], 1, .3, -1, 0); });
  // ---------- Himmelsinseln ----------
  const CELL = 400, TYPES = [['sand', 'Sandinsel'], ['kies', 'Kiesinsel'], ['ton', 'Toninsel'], ['schnee', 'Schneeinsel'], ['pilz', 'Pilzinsel'], ['ruine', 'Himmelsruine']];
  function islandOf(gx, gz) { const s = SEED; const cx = gx * CELL + 140 + Math.floor(h(gx, gz, s + 9001) * 120), cz = gz * CELL + 140 + Math.floor(h(gz, gx, s + 9002) * 120);
    if (Math.hypot(cx, cz) < 300) return null; const sx = Math.max(0, Math.min(1120, Math.round(cx / 160) * 160)), sz = Math.max(0, Math.round(cz / 160) * 160); if (Math.hypot(cx - sx, cz - sz) < 110 && cz > -60) return null;
    const t = Math.floor(h(gx + 7, gz - 3, s + 9003) * 6); return { cx, cz, y: 48 + Math.floor(h(gx, gz, s + 9004) * 20), r: 5 + Math.floor(h(gz, gx, s + 9005) * 4), type: TYPES[t][0], name: TYPES[t][1], gx, gz }; }
  const islandsNear = (x, z, rad = 1) => { const L = [], gx = Math.floor(x / CELL), gz = Math.floor(z / CELL); for (let a = -rad; a <= rad; a++) for (let b = -rad; b <= rad; b++) { const i = islandOf(gx + a, gz + b); if (i) L.push(i); } return L; };
  const STB = 28, MOOS = 48, TRUHE = 64, STEIN = 3, ERDE = 2, KIES = 6, SAND = 5, TON = 33, SANDST = 31;
  api.on('chunkGenerated', e => { if (!SKY() || !OVER(e.X)) return; const { c, X, Z, I } = e, d = c.d;
    for (const isl of islandsNear(X + 8, Z + 8)) { if (isl.cx + 14 < X || isl.cx - 14 > X + 15 || isl.cz + 14 < Z || isl.cz - 14 > Z + 15) continue; build(isl, (x, y, z, id) => { const lx = x - X, lz = z - Z; if (lx < 0 || lz < 0 || lx > 15 || lz > 15 || y < 1 || y >= WH) return; d[I(lx, y, lz)] = id; }, (x, y, z) => { const lx = x - X, lz = z - Z; return (lx < 0 || lz < 0 || lx > 15 || lz > 15) ? -1 : d[I(lx, y, lz)]; });
      if (isl.type === 'ruine') { const ch = [[isl.cx + 1, isl.y + 1, isl.cz + 1], [isl.cx - 1, isl.y + 6, isl.cz - 1]]; for (const [x, y, z] of ch) if ((x >> 4) === c.cx && (z >> 4) === c.cz) setTimeout(() => fillLoot(x, y, z, isl), 0); } } });
  function build(isl, put, get) { const { cx, cz, y: Y, r, type } = isl, H = (x, z, s) => h(x, z, SEED + s);
    for (let x = cx - r - 2; x <= cx + r + 2; x++) for (let z = cz - r - 2; z <= cz + r + 2; z++) { const dd = Math.hypot(x - cx, z - cz) + (H(x, z, 9010) - .5) * 1.6; if (dd > r) continue; const depth = Math.floor((r - dd) * 1.1 + 1 + H(x, z, 9011) * 2);
      for (let k = 0; k <= depth; k++) { const y = Y - k; let id = STEIN;
        if (type === 'sand') id = k === 0 ? SAND : k < 3 ? SAND : SANDST; else if (type === 'kies') id = k === 0 ? KIES : (H(x * 3 + k, z, 9012) < .06 ? 18 : H(x, z * 3 + k, 9013) < .08 ? 17 : STEIN);
        else if (type === 'ton') id = k < 2 ? TON : k < 4 ? ERDE : STEIN; else if (type === 'schnee') id = k === 0 ? (N.SCHNEE || 37) : (N.PACKEIS && k < 4 ? N.PACKEIS : STEIN); else if (type === 'pilz') id = k === 0 ? (N.MYZEL || 1) : k < 3 ? ERDE : STEIN; else id = k === 0 ? (H(x, z, 9014) < .35 ? MOOS : STB) : k < 3 ? ERDE : STEIN;
        put(x, y, z, id); } }
    if (type === 'sand' && N.KAKTUS) { put(cx + 2, Y + 1, cz - 1, N.KAKTUS); put(cx + 2, Y + 2, cz - 1, N.KAKTUS); put(cx - 2, Y + 1, cz + 2, N.KAKTUS); }
    if (type === 'pilz' && N.giantShroom) { N.giantShroom(cx, Y + 1, cz, true, put); put(cx + 3, Y + 1, cz - 2, N.BRAUNPILZ); put(cx - 3, Y + 1, cz + 1, N.ROTPILZ); }
    if (type === 'schnee' && N.EIS) { put(cx + 1, Y, cz + 1, N.EIS); put(cx - 2, Y, cz, N.EIS); }
    if (type === 'ruine') { for (let dy = 1; dy <= 11; dy++) for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) { const wall = Math.abs(dx) === 2 || Math.abs(dz) === 2; const top = 11 - Math.floor(H(cx + dx, cz + dz, 9015) * 4);
          if (wall && dy <= top && !(dx === 0 && dz === -2 && dy <= 2) && !(dy === 7 && dx === 0)) put(cx + dx, Y + dy, cz + dz, H(dx, dy * 7 + dz, 9016) < .3 ? MOOS : STB); else if (!wall && (dy === 5)) put(cx + dx, Y + dy, cz + dz, (dx === 1 && dz === 1) ? 0 : STB); else if (!wall) put(cx + dx, Y + dy, cz + dz, 0); }
      for (let dy = 1; dy <= 5; dy++) put(cx + 1, Y + dy, cz + 1, dy === 1 ? TRUHE : (ITKEY.leiter || 0)); put(cx - 1, Y + 6, cz - 1, TRUHE); if (ITKEY.leiter) { for (let dy = 2; dy <= 5; dy++) put(cx + 1, Y + dy, cz + 1, 0); for (let dy = 1; dy <= 5; dy++) put(cx + 1, Y + dy, cz, ITKEY.leiter); put(cx + 1, Y + 1, cz + 1, TRUHE); } }
  }
  // Beute nur einmal pro Welt
  const LOOT = [['eisenbarren', 3, 8, 1], ['goldbarren', 2, 5, .7], ['diamant', 1, 2, .35], ['smaragd', 1, 3, .4], ['obsidian', 2, 6, .5], ['enderperle', 1, 2, .3], ['melonenkerne', 2, 4, .6], ['kuerbiskerne', 2, 4, .6], ['eichensetzling', 2, 4, .7], ['birkensetzling', 1, 3, .5], ['gleiter', 1, 1, .25], ['redstone', 4, 12, .5], ['kupferbarren', 3, 8, .5], ['brot', 3, 6, .8]];
  function fillLoot(x, y, z, isl) { if (NET.client || !Blockwelt.truhen || getB(x, y, z) !== TRUHE) return; ECO.loot = ECO.loot || []; const k = pk(x, y, z); if (ECO.loot.includes(k)) return; ECO.loot.push(k); let n = 0;
    for (const [key, a, b, ch] of LOOT) { if (Math.random() > ch || n >= 7) continue; let id = 0; try { id = api.item(key); } catch (e) { } if (!id) continue; Blockwelt.truhen.add(x, y, z, id, a + Math.floor(Math.random() * (b - a + 1))); n++; } }
  Blockwelt.himmel = { near: (x, y, z) => SKY() && islandsNear(x, z).some(i => Math.hypot(x - i.cx, z - i.cz) < 24), islandsNear, islandOf };
  // Entdecken (Entdecker-Job, Quest-Zähler) und Wächter der Ruine
  const st = api.storage('himmel'); let seen = new Set(), sT = 0;
  api.on('worldStart', () => { seen = new Set(st.get('seen_' + SEED + '_' + (window.WID || ''), [])); });
  api.on('tick', dt => { if (!SKY() || !player.alive) return; sT -= dt; if (sT > 0) return; sT = 1; for (const i of islandsNear(player.p.x, player.p.z)) { const d = Math.hypot(player.p.x - i.cx, player.p.z - i.cz); const k = i.gx + ',' + i.gz;
      if (d < 14 && Math.abs(player.p.y - i.y) < 20 && !seen.has(k)) { seen.add(k); st.set('seen_' + SEED + '_' + (window.WID || ''), [...seen]); toast('Entdeckt: ' + i.name + '!'); jobPay('kill', 'himmelsinsel', 1); if (Blockwelt.quests) Blockwelt.quests.flag('sb_himmel'); }
      if (i.type === 'ruine' && d < 12 && !NET.client) { ECO.guards = ECO.guards || []; if (!ECO.guards.includes(k) && !mobs.some(m => m.type === 'ruinenwaechter' && m.gk === k)) { const m = new Mob('ruinenwaechter', i.cx + .5, i.y + 6, i.cz + .5); m.gk = k; mobs.push(m); toast('Der Ruinenwächter erwacht!'); } } } });
  api.on('mobKill', e => { if (e.type === 'ruinenwaechter' && e.mob && e.mob.gk) { ECO.guards = ECO.guards || []; ECO.guards.push(e.mob.gk); toast('Der Ruinenwächter ist besiegt – die Ruine gehört dir.'); if (Blockwelt.quests) Blockwelt.quests.flag('sb_ruine'); } });
  // ---------- Kreaturen ----------
  const sk = (k, c, fn) => skin(k, c, fn), M = t => new T3.MeshLambertMaterial({ map: t });
  MOBT.ruinenwaechter = { title: 'Ruinenwächter', hw: .55, h: 2.4, hp: 70, speed: 2.1, hostile: true, noBurn: true, dmg: 7, reach: 2.2, armor: .3, noKnock: true, snd: 'zombie', xp: 40,
    drops: [[ITKEY.smaragd || 103, 2, 4], [ITKEY.diamant || 104, 1, 2], [GLEITER, 1, 1, .5]],
    build() { const g = new T3.Group(); const s = sk('rw', [120, 125, 120], c => { R(c, 0, 0, 32, 4, '#5a7a4a'); }), f = sk('rwf', [120, 125, 120], c => { R(c, 6, 12, 7, 4, '#8ff'); R(c, 19, 12, 7, 4, '#8ff'); });
      const legs = [-3, 3].map(x => part(g, 6 * PP, 14 * PP, 6 * PP, M(s), x * PP, 14 * PP, 0, 't')); part(g, 14 * PP, 14 * PP, 8 * PP, M(s), 0, 21 * PP, 0); const arms = [-10, 10].map(x => part(g, 5 * PP, 16 * PP, 5 * PP, M(s), x * PP, 28 * PP, 0, 't'));
      const head = part(g, 10 * PP, 10 * PP, 10 * PP, mats(s, f), 0, 33 * PP, 0); head.children[0].material.forEach(m => m.emissive = new T3.Color(.05, .15, .15)); return { g, legs, arms, head }; } };
  MOBT.wolkengeist = { title: 'Wolkengeist', hw: .4, h: 1, hp: 10, speed: 3.2, hostile: true, noBurn: true, fly: true, snd: 'skeleton', xp: 6, drops: [[421, 1, 3]],
    build() { const g = new T3.Group(); const mt = new T3.MeshLambertMaterial({ color: 0xf2f6ff, transparent: true, opacity: .5, depthWrite: false, emissive: new T3.Color(.25, .27, .32) }); const body = new T3.Mesh(new T3.BoxGeometry(12 * PP, 10 * PP, 12 * PP), mt); body.position.y = 9 * PP; g.add(body);
      const tail = new T3.Mesh(new T3.BoxGeometry(8 * PP, 6 * PP, 8 * PP), mt); tail.position.y = 2 * PP; g.add(tail); const em = new T3.MeshBasicMaterial({ color: 0x223355 }); [-3, 3].forEach(x => { const e = new T3.Mesh(new T3.BoxGeometry(2 * PP, 3 * PP, .5 * PP), em); e.position.set(x * PP, 10 * PP, 6.2 * PP); g.add(e); }); return { g, body, tail }; },
    ai(m, dt, o) { if (isDay() || m.life > 120) { m.hp = 0; particles(m.p.x, m.p.y + .5, m.p.z, [1, 1, 1], 8, .4, 1); m.remove(); return {}; } m.life = (m.life || 0) + dt;
      const lit = lightRaw(Math.floor(m.p.x), Math.floor(m.p.y), Math.floor(m.p.z)); if (lit >= 0 && (lit & 15) >= 9) { m.ty = m.p.y + 3; m.tyaw = Math.atan2(-o.dx, -o.dz); return { speed: 1.4, yaw: m.tyaw }; } // Fackeln vertreiben sie
      let roof = false; for (let k = 2; k <= 5; k++) if (getB(Math.floor(player.p.x), Math.floor(player.p.y) + k, Math.floor(player.p.z))) { roof = true; break; } if (roof) { m.ty = m.p.y + 1; m.tyaw = Math.atan2(-o.dx, -o.dz); return { speed: 1.6, yaw: m.tyaw }; } // unter einem Dach ist man sicher
      m.ty = player.p.y + 2.2; m.tyaw = Math.atan2(o.dx, o.dz); m.pcd = (m.pcd || 0) - dt; if (o.dist < 1.8) return { speed: 1.2, yaw: m.tyaw + Math.PI };
      if (o.dist < 2.6 && m.pcd <= 0 && player.alive && (player.gm === 0 || player.gm === 2)) { m.pcd = 4; const isl = ECO && ECO.islands && Object.values(ECO.islands)[0]; const cx = isl ? isl.o[0] + 2.5 : 0, cz = isl ? isl.o[1] + 2.5 : 0; let ax = player.p.x - cx, az = player.p.z - cz; const l = Math.hypot(ax, az) || 1; player.v.x += ax / l * 3.5; player.v.z += az / l * 3.5; player.v.y = Math.max(player.v.y, 2.5); player.hurtT = 0; player.damage(1, null, true); sfx('swing', m.p, 1, 1.6); }
      return { speed: o.dist > 2.4 ? 1 : 0, yaw: m.tyaw }; },
    anim(m) { const t = performance.now() / 500; m.m.tail.position.x = Math.sin(t) * .05; m.m.body.position.y = 9 * PP + Math.sin(t * 1.3) * .04; } };
  // Wolkengeister spawnen nachts über der Leere (öfter, wer 3 Tage nicht geschlafen hat)
  let gT = 3; api.on('tick', dt => { gT -= dt; if (gT > 0 || NET.client) return; gT = 4; if (!SKY() || !OVER(player.p.x) || isDay() || !player.alive || player.gm === 1 || player.gm === 3 || !RULES.doMobSpawning) return;
    const insomnia = ((ECO.day || 0) - (ECO.slept ?? (ECO.day || 0))) >= 3; if (mobs.filter(m => m.type === 'wolkengeist').length >= (insomnia ? 3 : 2) || Math.random() > (insomnia ? .45 : .2)) return;
    const a = Math.random() * 6.28, r = 10 + Math.random() * 6, x = player.p.x + Math.cos(a) * r, z = player.p.z + Math.sin(a) * r, y = player.p.y + 3; let over = true; for (let k = 0; k < 24; k++) if (getB(Math.floor(x), Math.floor(y) - k, Math.floor(z))) { over = false; break; }
    if (!over) return; const l = lightRaw(Math.floor(x), Math.floor(y), Math.floor(z)); if (l >= 0 && (l & 15) >= 9) return; mobs.push(new Mob('wolkengeist', x, y, z)); });
  if (typeof sleep === 'function') { const s0 = sleep; window.sleep = function () { ECO.slept = (ECO.day || 0) + 1; return s0.apply(this, arguments); }; }
  // ---------- Gewitter ----------
  const ROD = 1324; const rodT = api.texture('blitzableiter', (x, y) => Math.abs(x - 15.5) < 2.5 || (y < 5 && Math.abs(x - 15.5) < 4) ? [215 + h(x, y, 1301) * 30, 130, 80, A] : [0, 0, 0, 0]);
  api.addBlock(ROD, 'blitzableiter', 'Blitzableiter', { tex: rodT, hard: 3, tool: 'pick', opaque: false, solid: true, shape: 'boxes', boxFn: () => [[6 / 16, 0, 6 / 16, 10 / 16, 1, 10 / 16]], snd: 'stone', price: [60, 6] });
  try { api.recipe(['K', 'K', 'K'], { K: 'kupferbarren' }, 'blitzableiter', 1); } catch (e) { api.recipe(['K', 'K', 'K'], { K: 'eisenbarren' }, 'blitzableiter', 1); }
  const RODS = new Set(); api.on('blockSet', e => { const k = pk(e.x, e.y, e.z); if (e.id === ROD) RODS.add(k); else if (e.old === ROD) RODS.delete(k); });
  api.on('worldStart', () => { RODS.clear(); for (const [c2, m] of MODS) for (const k in m) if (m[k] === ROD) { const [cx, cz] = c2.split(',').map(Number), i = +k; RODS.add(pk(cx * 16 + i % 16, (i / 256) | 0, cz * 16 + (((i / 16) | 0) % 16))); } });
  SFX.donner = (d, t) => { noise(d, t, 2.4, .9, 'lowpass', 220, 1, 60); noise(d, t + .05, .35, .6, 'lowpass', 900, 1, 200); };
  const flash = document.createElement('div'); flash.style.cssText = 'position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none;transition:opacity .4s'; document.getElementById('hud').appendChild(flash);
  const FLAM = new Set([7, 9, 10, 12, 8, 11, 30, 47, 1, 37]); const BURN = new Map();
  function bolt(x, y, z) { const pts = []; let cx = x + .5, cz = z + .5; for (let yy = y + 40; yy > y; yy -= 3) { pts.push(new T3.Vector3(cx, yy, cz)); cx += (Math.random() - .5) * 1.4; cz += (Math.random() - .5) * 1.4; } pts.push(new T3.Vector3(x + .5, y + 1, z + .5)); const g = new T3.BufferGeometry().setFromPoints(pts); const l = new T3.Line(g, new T3.LineBasicMaterial({ color: 0xeef4ff })); api.scene.add(l); setTimeout(() => api.scene.remove(l), 260);
    flash.style.transition = 'none'; flash.style.opacity = player.p.distanceTo(new T3.Vector3(x, y, z)) < 60 ? .55 : .2; requestAnimationFrame(() => { flash.style.transition = 'opacity .5s'; flash.style.opacity = 0; }); sfx('donner', { x, y, z }, 1.4); particles(x + .5, y + 1.2, z + .5, [.8, .9, 1], 14, .8, 3); }
  function strike(x, z) { let y = WH - 1; while (y > 0 && !getB(x, y, z)) y--; if (y <= 0) return; for (const k of RODS) { const [rx, ry, rz] = k.split(',').map(Number); if (Math.hypot(rx - x, rz - z) < 32) { bolt(rx, ry, rz); if (NET.host) NET.broadcast({ t: 'blitz', x: rx, y: ry, z: rz }); return; } }
    bolt(x, y, z); if (NET.host) NET.broadcast({ t: 'blitz', x, y, z });
    for (const m of mobs) if (Math.hypot(m.p.x - x, m.p.z - z) < 3 && Math.abs(m.p.y - y) < 4) { m.damage(5); m.fireT = 4; }
    if (Math.hypot(player.p.x - x, player.p.z - z) < 3 && Math.abs(player.p.y - y) < 4 && player.gm !== 1) { player.hurtT = 0; player.damage(5, null, false, 'lightning'); }
    const b = getB(x, y, z); if (b === 1 || b === 37) setB(x, y, z, 2); else if (FLAM.has(b)) BURN.set(pk(x, y, z), 3); }
  api.on('netClient', m => { if (m.t === 'blitz') bolt(m.x, m.y, m.z); });
  let storm = false, wasRain = false, lT = 8; api.on('tick', dt => { if (NET.client) return; if (WEATHER.rain !== wasRain) { wasRain = WEATHER.rain; storm = WEATHER.rain && Math.random() < .4; if (storm) toast('Ein Gewitter zieht auf …'); }
    if (storm && WEATHER.rain && OVER(player.p.x)) { lT -= dt; if (lT <= 0) { lT = 6 + Math.random() * 14; strike(Math.floor(player.p.x + (Math.random() - .5) * 70), Math.floor(player.p.z + (Math.random() - .5) * 70)); } }
    for (const [k, t] of BURN) { const nt = t - dt; const [x, y, z] = k.split(',').map(Number); if (Math.random() < dt * 6) particles(x + .5, y + 1, z + .5, [1, .5, .1], 2, .4, 1.5, -1); if (nt > 0) { BURN.set(k, nt); continue; } BURN.delete(k); if (!FLAM.has(getB(x, y, z))) continue; setB(x, y, z, 0); if (BURN.size < 24) for (const [dx, dy, dz] of N6) if (FLAM.has(getB(x + dx, y + dy, z + dz)) && Math.random() < .35) BURN.set(pk(x + dx, y + dy, z + dz), 2 + Math.random() * 3); } });
  // ---------- Herausforderungen ----------
  if (Blockwelt.quests) Blockwelt.quests.chapter('skyhimmel', 'Himmelsforscher', [
    { id: 'sh_gleiter', t: 'Abheben', d: 'Baue einen Gleiter (Faden, Wolle, Stöcke).', have: [['gleiter', 1]], r: [['@', 100]] },
    { id: 'sh_insel', t: 'Inselspringer', d: 'Entdecke 3 Himmelsinseln.', val: ['Entdeckte Inseln', () => Blockwelt.quests.flags.sb_himmel || 0, 3], r: [['@', 300]] },
    { id: 'sh_ruine', t: 'Ruinenwächter', d: 'Besiege den Wächter einer Himmelsruine.', val: ['Wächter besiegt', () => Blockwelt.quests.flags.sb_ruine || 0, 1], r: [['@', 500], ['smaragd', 2]] },
    { id: 'sh_rod', t: 'Gewitterfest', d: 'Baue einen Blitzableiter.', have: [['blitzableiter', 1]], r: [['@', 150]] } ], { section: 'Skyblock-Herausforderungen', world: 'sky', icon: 'gleiter' });
});
