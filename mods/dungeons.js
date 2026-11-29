// Dungeons – Baukasten aus Raumteilen (aus dem Welt-Seed), Fallen, Rätsel, Spawner, Mini-Boss mit Schlüssel, Schatzraum,
// Schutz bis zum Sieg, Zurücksetzen nach 3 Tagen, Dungeonkarte, neue Gegner und Elite-Varianten.
// Moosgruft (Oberwelt, unter Wäldern) und Versunkener Turm (ragt aus Seen/Meer). Weitere Dungeons melden sich mit Blockwelt.dungeon.register(def) an.
Blockwelt.mod({ id: 'dungeons', name: 'Dungeons', version: '1.0', author: 'Blockwelt', description: 'Moosgruft, Versunkener Turm, Fallen, Rätsel, Mini-Bosse, Elite-Gegner' }, api => {
  const T3 = api.THREE, PP = 1 / 16, A = 255, h = (x, y, s) => api.hash(x, y, s), tex = (k, f) => api.texture(k, f);
  // ---------- Blöcke ----------
  const B = { GEZ: 1351, SPAWN: 1352, BRUCH: 1353, FLAMME: 1354, GIFT: 1355, RROT: 1356, RGRUEN: 1357, TUER: 1358, GITTER: 1359, BLASE: 1360, RBLAU: 1361, STACHEL: 1362, PLATTE: 1363, PFEIL: 1364 };
  const stone = (x, y, s, c) => { const v = .82 + h(x, y, s) * .25; return [c[0] * v, c[1] * v, c[2] * v, A]; };
  const gezT = tex('gezeitenstein', (x, y) => (x % 16 === 0 || y % 8 === 0) ? [40, 90, 90, A] : stone(x >> 1, y >> 1, 1501, [70, 150, 145]));
  const spT = tex('spawner', (x, y) => (x % 6 === 0 || y % 6 === 0) ? [30, 30, 40, A] : [0, 0, 0, 0]);
  const brT = tex('bruechiger_boden', (x, y) => { const cr = Math.abs((x * 3 + y * 5) % 17 - 8) < 1 || Math.abs((x * 7 - y * 2 + 64) % 23 - 11) < 1; return cr ? [45, 45, 45, A] : stone(x, y, 1502, [120, 120, 118]); });
  const flT = tex('flammenwerfer', (x, y) => { const r = Math.hypot(x - 15.5, y - 15.5); return r < 5 ? [255, 140 + r * 15, 30, A] : stone(x, y, 1503, [90, 80, 75]); });
  const giT = tex('giftschlot', (x, y) => { const r = Math.hypot(x - 15.5, y - 15.5); return r < 6 ? [90, 200, 60, A] : stone(x, y, 1504, [80, 95, 70]); });
  const rune = c => (x, y) => { const g = [[9, 8], [16, 6], [23, 8], [16, 16], [10, 24], [22, 24]]; for (const [a, b] of g) if (Math.hypot(x - a, y - b) < 2.2) return [c[0], c[1], c[2], A]; if (Math.abs(x - 16) < 1 && y > 6 && y < 24) return [c[0], c[1], c[2], A]; return stone(x, y, 1505, [70, 70, 75]); };
  const doorT = tex('dungeontuer', (x, y) => { if (Math.hypot(x - 15.5, y - 17) < 3) return [230, 200, 80, A]; return (x % 8 < 2 || y % 10 < 2) ? [60, 55, 50, A] : [105, 95, 80, A]; });
  const gitT = tex('gitter', (x, y) => (x % 8 < 2 || y % 8 < 2) ? [80, 80, 90, A] : [0, 0, 0, 0]);
  const blT = tex('luftblasenkristall', (x, y) => { const r = Math.hypot(x - 15.5, y - 15.5); return r < 12 && h(x >> 1, y >> 1, 1506) > .2 ? [170, 235, 255, 230] : [0, 0, 0, 0]; });
  const stT = tex('stacheln', (x, y) => { const k = x % 8; return y > 30 - (k < 4 ? k : 7 - k) * 7 ? [180, 180, 190, A] : [0, 0, 0, 0]; });
  const plT = tex('fallenplatte', (x, y) => stone(x, y, 1507, [115, 110, 100])), pwT = tex('pfeilwerfer', (x, y) => { const r = Math.hypot(x - 15.5, y - 15.5); return r < 4 ? [25, 25, 25, A] : stone(x, y, 1508, [110, 110, 110]); });
  const cr = t => isoIcon(t, 0, 0, true);
  api.addBlock(B.GEZ, 'gezeitenstein', 'Gezeitenstein', { tex: gezT, hard: 2, tool: 'pick', tier: 1, price: [0, 2] });
  api.addBlock(B.SPAWN, 'spawner', 'Monster-Spawner', { tex: spT, hard: 5, tool: 'pick', tier: 3, opaque: false, drop: () => 0 });
  api.addBlock(B.BRUCH, 'bruechiger_boden', 'Brüchiger Boden', { tex: brT, hard: 1, tool: 'pick', drop: () => 0 });
  api.addBlock(B.FLAMME, 'flammenwerfer', 'Flammenwerfer', { tex: flT, hard: 3, tool: 'pick', drop: () => 0 });
  api.addBlock(B.GIFT, 'giftschlot', 'Giftschlot', { tex: giT, hard: 3, tool: 'pick', drop: () => 0 });
  api.addBlock(B.RROT, 'rune_rot', 'Rote Rune', { tex: tex('rune_rot', rune([230, 60, 50])), hard: -1, use: 'mod', drop: () => 0 });
  api.addBlock(B.RGRUEN, 'rune_gruen', 'Grüne Rune', { tex: tex('rune_gruen', rune([80, 220, 90])), hard: -1, use: 'mod', drop: () => 0 });
  api.addBlock(B.RBLAU, 'rune_blau', 'Blaue Rune', { tex: tex('rune_blau', rune([70, 130, 240])), hard: -1, use: 'mod', drop: () => 0 });
  api.addBlock(B.TUER, 'dungeontuer', 'Dungeontür', { tex: doorT, hard: -1, use: 'mod', drop: () => 0 });
  api.addBlock(B.GITTER, 'dungeongitter', 'Dungeongitter', { tex: gitT, hard: -1, opaque: false, drop: () => 0 });
  api.addBlock(B.BLASE, 'luftblasenkristall', 'Luftblasen-Kristall', { tex: blT, hard: .5, opaque: false, solid: false, shape: 'cross', snd: 'glass', light: [.7, 7] }, cr(blT));
  api.addBlock(B.STACHEL, 'stacheln', 'Stacheln', { tex: stT, hard: 2, tool: 'pick', opaque: false, solid: false, shape: 'cross', drop: () => 0 }, cr(stT));
  api.addBlock(B.PLATTE, 'fallenplatte', 'Fallenplatte', { tex: plT, hard: 1, opaque: false, solid: false, shape: 'boxes', boxFn: () => [[1 / 16, 0, 1 / 16, 15 / 16, 1 / 16, 15 / 16]], drop: () => 0 });
  api.addBlock(B.PFEIL, 'pfeilwerfer', 'Pfeilwerfer', { tex: pwT, hard: 3, tool: 'pick', drop: () => 0 });
  // ---------- Gegenstände ----------
  const KARTE = api.itemDef({ id: 440, key: 'dungeonkarte', name: 'Dungeonkarte', price: [80, 10], icon: (g, d) => { d.poly(g, [[4, 6], [28, 4], [28, 26], [4, 28]], [225, 210, 165], true, 440); g.strokeStyle = '#a33'; g.lineWidth = 2; g.beginPath(); g.moveTo(10, 22); g.lineTo(18, 14); g.lineTo(22, 18); g.stroke(); g.fillStyle = '#c22'; g.fillRect(21, 10, 4, 4); } });
  const KEY = api.itemDef({ id: 441, key: 'dungeonschluessel', name: 'Dungeonschlüssel', stack: 16, icon: (g, d) => { d.blob(g, 10, 16, 6, 6, [230, 190, 60], 441); d.oline(g, 14, 16, 28, 16, 3, [230, 190, 60]); g.fillStyle = '#e6be3c'; g.fillRect(24, 16, 3, 6); } });
  const HELM = api.itemDef({ id: 442, key: 'taucherhelm', name: 'Taucherhelm', stack: 1, extra: { armor: { slot: 0, pts: 2 }, dur: 220 }, icon: (g, d) => { d.blob(g, 16, 16, 11, 11, [190, 150, 70], 442, [.25, [230, 200, 110]]); d.blob(g, 16, 16, 6, 6, [150, 220, 240], 443); } });
  if (Blockwelt.armor && Blockwelt.armor.ARM) Blockwelt.armor.ARM[HELM] = { slot: 0, pts: 2 };
  api.itemDef({ id: 443, key: 'perle', name: 'Perle', price: [0, 15], icon: (g, d) => d.blob(g, 16, 16, 8, 8, [240, 240, 250], 444, [.3, [255, 255, 255]]) });
  api.itemDef({ id: 444, key: 'ranke', name: 'Ranke', price: [0, 2], icon: (g, d) => { d.oline(g, 6, 28, 26, 4, 3, [70, 140, 50]); d.blob(g, 12, 18, 4, 3, [90, 170, 60], 445); } });
  api.itemDef({ id: 445, key: 'sporen', name: 'Sporen', price: [0, 3], icon: (g, d) => { for (let i = 0; i < 7; i++) d.blob(g, 8 + (i * 7) % 18, 8 + (i * 11) % 18, 3, 3, [170, 150, 90], 446 + i); } });
  api.itemDef({ id: 446, key: 'schuppe', name: 'Schuppe', price: [0, 4], icon: (g, d) => d.poly(g, [[16, 4], [27, 16], [16, 28], [5, 16]], [70, 170, 160], true, 447) });
  api.recipe(['PRP', 'RKR', 'PRP'], { P: 'papier', R: 'ranke', K: 'eisenbarren' }, 'dungeonkarte', 1);
  // ---------- Kreaturen ----------
  const sk = (k, c, fn) => skin(k, c, fn), M = t => new T3.MeshLambertMaterial({ map: t });
  function humanoid(key, body, face, scale = 1, extra) { return () => { const g = new T3.Group(); const s = sk(key, body), f = sk(key + 'f', body, face); const P = PP * scale;
      const legs = [-2, 2].map(x => part(g, 4 * P, 12 * P, 4 * P, M(s), x * P, 12 * P, 0, 't')); part(g, 8 * P, 12 * P, 4 * P, M(s), 0, 18 * P, 0); const arms = [-6, 6].map(x => part(g, 4 * P, 12 * P, 4 * P, M(s), x * P, 24 * P, 0, 't'));
      const head = part(g, 8 * P, 8 * P, 8 * P, mats(s, f), 0, 28 * P, 0); if (extra) extra(g, P); return { g, legs, arms, head }; }; }
  const DROPS = (k, a, b, p) => [ITKEY[k] || 0, a, b, p].filter((v, i) => i || v);
  MOBT.rankenlaeufer = { title: 'Rankenläufer', hw: .45, h: .8, hp: 18, speed: 3, hostile: true, noBurn: true, dmg: 3, reach: 1.6, snd: 'spider', xp: 6, drops: [[444, 1, 3], [ITKEY.weizensamen || 320, 0, 2]],
    build: () => { const g = new T3.Group(); const s = sk('rk', [60, 120, 45], c => { for (let i = 0; i < 6; i++) R(c, i * 5, 0, 2, 32, '#3a6a28'); }); const body = part(g, 12 * PP, 6 * PP, 14 * PP, M(s), 0, 6 * PP, 0); const head = part(g, 8 * PP, 6 * PP, 6 * PP, mats(s, sk('rkf', [60, 120, 45], c => { R(c, 6, 12, 5, 4, '#ff4'); R(c, 21, 12, 5, 4, '#ff4'); })), 0, 7 * PP, 9 * PP);
      const legs = []; for (let i = 0; i < 6; i++) { const l = part(g, 2 * PP, 2 * PP, 12 * PP, M(s), (i % 2 ? 1 : -1) * 6 * PP, 6 * PP, (Math.floor(i / 2) - 1) * 4 * PP); l.rotation.y = (i % 2 ? 1 : -1) * 1.2; legs.push(l); } return { g, head, legs, body }; },
    anim(m) { const t = performance.now() / 120; m.m.legs.forEach((l, i) => l.rotation.x = Math.sin(t + i) * .4 * (m.walking ? 1 : .2)); } };
  MOBT.sporenbov = { title: 'Sporenbov', hw: .4, h: .9, hp: 8, speed: 2.2, hostile: true, noBurn: true, dmg: 0, reach: 0, snd: 'slime', xp: 4, drops: [[445, 1, 3]],
    build: () => { const g = new T3.Group(); const cap = sk('sb', [190, 140, 90], c => { for (let i = 0; i < 8; i++) R(c, (i * 13) % 28, (i * 7) % 28, 4, 4, '#f0e8d0'); }); const st = sk('sbs', [225, 215, 190], c => { R(c, 8, 12, 5, 5, '#222'); R(c, 19, 12, 5, 5, '#222'); });
      const body = part(g, 8 * PP, 8 * PP, 8 * PP, mats(st, st), 0, 4 * PP, 0); const head = part(g, 16 * PP, 6 * PP, 16 * PP, M(cap), 0, 11 * PP, 0); return { g, head, body }; } };
  MOBT.gezeitenwacht = { title: 'Gezeitenwacht', hw: .35, h: 1.9, hp: 22, speed: 2.6, hostile: true, noBurn: true, dmg: 4, reach: 1.8, snd: 'zombie', xp: 8, swim: true, drops: [[446, 1, 3], [443, 0, 1, .15]],
    build: humanoid('gw', [60, 140, 130], c => { R(c, 5, 11, 7, 5, '#ff8'); R(c, 20, 11, 7, 5, '#ff8'); R(c, 8, 22, 16, 3, '#244'); }) };
  MOBT.wurzelfuerst = { title: 'Wurzelfürst', hw: .7, h: 2.8, hp: 90, speed: 1.9, hostile: true, noBurn: true, dmg: 8, reach: 2.4, armor: .25, noKnock: true, snd: 'zombie', xp: 60, miniboss: true, drops: [[KEY, 1, 1], [444, 3, 6]],
    build: humanoid('wf', [95, 70, 40], c => { R(c, 0, 0, 32, 8, '#4a8a2a'); R(c, 6, 12, 6, 5, '#9f6'); R(c, 20, 12, 6, 5, '#9f6'); }, 1.45) };
  MOBT.gezeitenhueter = { title: 'Gezeitenhüter', hw: .6, h: 2.6, hp: 80, speed: 2.3, hostile: true, noBurn: true, dmg: 7, reach: 2.2, armor: .2, noKnock: true, snd: 'zombie', xp: 60, miniboss: true, swim: true, drops: [[KEY, 1, 1], [443, 1, 3]],
    build: humanoid('gh', [40, 110, 120], c => { R(c, 0, 0, 32, 6, '#e8d070'); R(c, 6, 12, 6, 5, '#fff'); R(c, 20, 12, 6, 5, '#fff'); }, 1.35) };
  // besondere Fähigkeiten
  let abT = 0; api.on('tick', dt => { abT -= dt; const tick = abT <= 0; if (tick) abT = .25; const p = player; if (!p.alive) return;
    for (const m of mobs) { if (m.dead) continue; const d = m.p.distanceTo(p.p);
      if (m.type === 'rankenlaeufer' && d < 1.8) { p.v.x *= .6; p.v.z *= .6; if (tick && !m.held) { m.held = true; toast('Ranken halten dich fest!'); } } else if (m.type === 'rankenlaeufer') m.held = false;
      if (m.type === 'sporenbov' && d < 2.2 && !m.popped && !NET.client) { m.popped = true; poison(m.p.x, m.p.y + .5, m.p.z, 3, 3); m.hp = 0; m.remove(); }
      if ((m.type === 'gezeitenwacht' || m.type === 'gezeitenhueter') && inWater(m.p.x, m.p.y + .5, m.p.z)) { m.C.speed = m.type === 'gezeitenwacht' ? 4.4 : 3.6; } else if (m.type === 'gezeitenwacht') m.C.speed = 2.6; } });
  // Giftwolken
  const CLOUDS = []; function poison(x, y, z, r, secs) { CLOUDS.push({ x, y, z, r, t: secs }); sfx('splash', { x, y, z }, .6, 1.8); }
  let pT = 0; api.on('tick', dt => { pT -= dt; for (const c of CLOUDS) { c.t -= dt; if (Math.random() < dt * 20) particles(c.x + (Math.random() - .5) * c.r * 2, c.y + Math.random(), c.z + (Math.random() - .5) * c.r * 2, [.4, .8, .3], 1, .3, .4, -1); } for (let i = CLOUDS.length - 1; i >= 0; i--) if (CLOUDS[i].t <= 0) CLOUDS.splice(i, 1);
    if (pT > 0) return; pT = 1; for (const c of CLOUDS) if (Math.hypot(player.p.x - c.x, player.p.z - c.z) < c.r && Math.abs(player.p.y - c.y) < 2.5 && (player.gm === 0 || player.gm === 2)) { player.hurtT = 0; player.damage(1, null, false, 'poison'); } });
  // ---------- Elite-Varianten (5 % aller Feinde) ----------
  const ELITE = [['schnell', 'Flinke'], ['gepanzert', 'Gepanzerte'], ['explosiv', 'Explosive'], ['unsichtbar', 'Schemenhafte'], ['beschwoerer', 'Rufende']];
  api.on('tick', () => { for (const m of mobs) { if (m._ec) continue; m._ec = true; if (!m.C.hostile || m.C.boss || m.C.miniboss || Math.random() > .05 || NET.client) continue; const e = ELITE[Math.floor(Math.random() * ELITE.length)]; m.elite = e[0]; m.C = Object.assign({}, m.C, { xp: (m.C.xp || 5) * 3 });
      if (e[0] === 'schnell') m.C.speed *= 1.6; if (e[0] === 'gepanzert') { m.C.armor = Math.max(m.C.armor || 0, .5); m.hp *= 2; } m.hp *= 1.5; m.maxHp = m.hp;
      try { const tg = nameTag('★ ' + e[1] + ' ' + (m.C.title || ({ zombie: 'Zombie', skeleton: 'Skelett', spider: 'Spinne' })[m.type] || m.type)); tg.position.y = m.h + .5; tg.scale.set(1.6, .3, 1); m.g.add(tg); } catch (er) { }
      for (const mt of m.mats || []) if (mt.emissive) { mt.emissive.setRGB(.35, .25, 0); mt.userData.e0 = mt.emissive.clone(); } } });
  let eT = 0; api.on('tick', dt => { eT += dt; for (const m of mobs) { if (m.elite === 'unsichtbar') m.g.visible = (eT % 5) > 1.5; if (m.elite === 'beschwoerer' && !m.called && m.hp < (m.maxHp || 20) / 2 && !NET.client) { m.called = true; for (let i = 0; i < 2; i++) { const n = new Mob(m.type, m.p.x + (i ? 1 : -1), m.p.y, m.p.z); n._ec = true; mobs.push(n); } toast('Der Rufende holt Verstärkung!'); } } });
  api.on('mobKill', e => { const m = e.mob; if (!m) return; if (m.elite) { if (m.elite === 'explosiv') { particles(m.p.x, m.p.y + .5, m.p.z, [1, .5, .1], 20, 1, 3); sfx('thunk', m.p, 1, .5); if (m.p.distanceTo(player.p) < 3.5) { player.hurtT = 0; player.damage(6, null, false, 'explosion'); } } spawnDrop(ITKEY.smaragd || 103, 1 + Math.floor(Math.random() * 2), m.p.x, m.p.y + .5, m.p.z); if (Blockwelt.quests) Blockwelt.quests.flag('elite'); }
    if (Blockwelt.quests && MOBT[e.type] && MOBT[e.type].miniboss) Blockwelt.quests.flag('miniboss'); });
  // ---------- Baukasten ----------
  const DEFS = []; const reg = def => { DEFS.push(def); return def; };
  const cache = new Map(); function inst(def, gx, gz) { const k = def.id + ':' + gx + ',' + gz; if (cache.has(k)) return cache.get(k); const r = def.locate(gx, gz); if (r) { r.def = def; r.key = k; def.draw(r, () => { }); } cache.set(k, r); if (cache.size > 400) cache.delete(cache.keys().next().value); return r; }
  function near(x, z, rad = 1) { const L = []; for (const def of DEFS) { const gx = Math.floor(x / def.cell), gz = Math.floor(z / def.cell); for (let a = -rad; a <= rad; a++) for (let b = -rad; b <= rad; b++) { const d = inst(def, gx + a, gz + b); if (d) L.push(d); } } return L; }
  const inBox = (d, x, y, z) => x >= d.box[0] && x <= d.box[3] && y >= d.box[1] && y <= d.box[4] && z >= d.box[2] && z <= d.box[5];
  const DG = () => (ECO.dg = ECO.dg || {});
  api.on('chunkGenerated', e => { const { c, X, Z, I } = e, d = c.d;
    for (const dn of near(X + 8, Z + 8)) { if (dn.box[3] < X || dn.box[0] > X + 15 || dn.box[5] < Z || dn.box[2] > Z + 15) continue; const lights = [];
      dn.def.draw(dn, (x, y, z, id) => { const lx = x - X, lz = z - Z; if (lx < 0 || lz < 0 || lx > 15 || lz > 15 || y < 1 || y >= WH) return; d[I(lx, y, lz)] = id; if (id && BD[id] && BD[id].light) lights.push([x, y, z, id]); });
      for (const [x, y, z, id] of lights) TORCHES.set(pk(x, y, z), lightOf(id));
      setTimeout(() => { for (const [x, y, z] of dn.chests) if ((x >> 4) === c.cx && (z >> 4) === c.cz) fill(dn, x, y, z, false); for (const [x, y, z, t] of dn.spawners) if ((x >> 4) === c.cx && (z >> 4) === c.cz) SPW.set(pk(x, y, z), { t, cd: 3 }); }, 0); } });
  function fill(dn, x, y, z, force) { if (NET.client || !Blockwelt.truhen || getB(x, y, z) !== 64) return; const st = DG()[dn.key] = DG()[dn.key] || {}; st.filled = st.filled || []; const k = pk(x, y, z); if (st.filled.includes(k) && !force) return; if (!st.filled.includes(k)) st.filled.push(k);
    const sl = Blockwelt.truhen.slots(x, y, z); if (force && sl) sl.fill(null); const tr = dn.treasure && dn.treasure.some(t => t[0] === x && t[1] === y && t[2] === z); for (const [key, a, b, p, ench] of (tr ? dn.def.treasureLoot : dn.def.loot)) { if (Math.random() > p) continue; let id = 0; try { id = api.item(key); } catch (er) { } if (!id) continue; Blockwelt.truhen.add(x, y, z, id, a + Math.floor(Math.random() * (b - a + 1))); if (ench) { const sl2 = Blockwelt.truhen.slots(x, y, z); const t = sl2 && sl2.find(q => q && q.id === id && !q.e); if (t) t.e = typeof ench === 'function' ? ench() : ench; } } }
  // Spawner
  const SPW = new Map(); api.on('blockSet', e => { if (e.old === B.SPAWN) SPW.delete(pk(e.x, e.y, e.z)); });
  let sT = 0; api.on('tick', dt => { sT -= dt; if (sT > 0 || NET.client) return; sT = 1; for (const [k, s] of SPW) { const [x, y, z] = k.split(',').map(Number); if (getB(x, y, z) !== B.SPAWN) { SPW.delete(k); continue; } const d = Math.hypot(player.p.x - x, player.p.y - y, player.p.z - z); if (d > 16 || !player.alive || player.gm === 3) continue; if (Math.random() < .3) particles(x + .5, y + .5, z + .5, [.9, .3, .1], 3, .4, .5);
      s.cd -= 1; if (s.cd > 0) continue; s.cd = 6; const grp = NET.active ? Math.max(1, Object.values(NET.players).filter(q => q.p && Math.hypot(q.p[0] - x, q.p[2] - z) < 32).length) : 1; if (mobs.filter(m => m.type === s.t && m.p.distanceTo(new T3.Vector3(x, y, z)) < 9).length >= 2 + grp) continue; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { if (!getB(x + dx, y, z + dz) && !getB(x + dx, y + 1, z + dz)) { mobs.push(new Mob(s.t, x + dx + .5, y, z + dz + .5)); break; } } } });
  // Fallen
  let fT = 0; const BR = new Map(); api.on('tick', dt => { const p = player; if (!p.alive) return; const fx = Math.floor(p.p.x), fy = Math.floor(p.p.y - .05), fz = Math.floor(p.p.z), under = getB(fx, fy, fz), at = getB(fx, Math.floor(p.p.y + .05), fz);
    if (under === B.BRUCH && p.gm !== 1 && p.gm !== 3) { const k = pk(fx, fy, fz); const t = (BR.get(k) || 0) + dt; BR.set(k, t); if (t > .45) { BR.delete(k); setB(fx, fy, fz, 0); particles(fx + .5, fy + .9, fz + .5, [.5, .5, .5], 10, .5, 1); sfx('break', { x: fx, y: fy, z: fz }, 1, 1, 'stone'); } }
    if (at === B.STACHEL && (p.gm === 0 || p.gm === 2)) { p.spikeT = (p.spikeT || 0) - dt; if (p.spikeT <= 0) { p.spikeT = .5; p.hurtT = 0; p.damage(2, null, false, 'spikes'); } }
    if (at === B.PLATTE && !p.onPlate) { p.onPlate = true; sfx('thunk', p.p, 1, 1.3); for (let dx = -6; dx <= 6; dx++) for (let dz = -6; dz <= 6; dz++) for (let dy = 0; dy <= 2; dy++) { const x = fx + dx, y = Math.floor(p.p.y) + dy, z = fz + dz; if (getB(x, y, z) !== B.PFEIL) continue; const from = new T3.Vector3(x + .5, y + .5, z + .5), to = new T3.Vector3(p.p.x, p.p.y + 1.2, p.p.z); const dir = to.clone().sub(from).normalize(); arrows.push(new Arrow(from.clone().addScaledVector(dir, .8), dir.multiplyScalar(22), { p: from, trap: true })); } } else if (at !== B.PLATTE) p.onPlate = false;
    fT += dt; if (fT < .5) return; fT = 0; const now = performance.now() / 1000;
    for (let dx = -10; dx <= 10; dx++) for (let dz = -10; dz <= 10; dz++) for (let dy = -4; dy <= 4; dy++) { const x = fx + dx, y = Math.floor(p.p.y) + dy, z = fz + dz, b = getB(x, y, z); if (b !== B.FLAMME && b !== B.GIFT && b !== B.BLASE) continue;
      if (b === B.FLAMME && Math.floor(now / 1.5) % 2 === 0) { for (let k = 1; k <= 3; k++) particles(x + .5, y + k, z + .5, [1, .5 - k * .1, .1], 2, .25, 1.2, -1); if (Math.abs(p.p.x - x - .5) < .9 && Math.abs(p.p.z - z - .5) < .9 && p.p.y > y && p.p.y < y + 3.5 && (p.gm === 0 || p.gm === 2)) { p.hurtT = 0; p.damage(3, null, false, 'fire'); } }
      if (b === B.GIFT) { particles(x + .5, y + 1.2, z + .5, [.4, .8, .3], 3, .8, .6, -1); if (Math.hypot(p.p.x - x - .5, p.p.z - z - .5) < 2.5 && Math.abs(p.p.y - y) < 3 && (p.gm === 0 || p.gm === 2) && Math.random() < .5) { p.hurtT = 0; p.damage(1, null, false, 'poison'); } }
      if (b === B.BLASE && Math.hypot(p.p.x - x - .5, p.p.y - y, p.p.z - z - .5) < 3.5) { p.air = 10; if (Math.random() < .5) particles(x + .5, y + .5, z + .5, [.8, .95, 1], 2, .3, 1.5, -2); } } });
  // Taucherhelm: Atmen unter Wasser
  api.on('tick', () => { const w = Blockwelt.armor && Blockwelt.armor.worn; if (w && w.some(s => s && s.id === HELM)) player.air = 10; });
  // Rätsel: Runen in der richtigen Reihenfolge berühren
  const RUNES = [B.RROT, B.RGRUEN, B.RBLAU], RNAME = { [B.RROT]: 'Rot', [B.RGRUEN]: 'Grün', [B.RBLAU]: 'Blau' };
  api.on('interact', e => { if (RUNES.includes(e.id)) { const dn = near(e.x, e.z).find(d => inBox(d, e.x, e.y, e.z)); if (!dn) return false; const st = DG()[dn.key] = DG()[dn.key] || {}; if (st.solved) { toast('Das Rätsel ist gelöst'); return false; } st.seq = (st.seq || []).concat([e.id]); const ord = dn.order; const i = st.seq.length - 1;
      if (st.seq[i] !== ord[i]) { st.seq = []; toast('Falsch! Die Runen verlöschen …'); sfx('hurt', null, .6, .8); player.hurtT = 0; player.damage(2, null, false, 'magic'); return false; }
      particles(e.x + .5, e.y + .5, e.z + .5, [.6, .9, 1], 8, .4, 1); sfx('pop', null, .8, 1 + i * .2); if (st.seq.length === ord.length) { st.solved = true; toast('Das Gitter hebt sich!'); if (Blockwelt.quests) Blockwelt.quests.flag('raetsel_' + dn.def.id); for (const [x, y, z] of dn.gates) if (getB(x, y, z) === B.GITTER) setB(x, y, z, 0); if (Blockwelt.quests) Blockwelt.quests.flag('raetsel'); } return false; }
    if (e.id === B.TUER) { const s = held(); const dn = near(e.x, e.z).find(d => inBox(d, e.x, e.y, e.z)); if (!s || s.id !== KEY) { toast('Verschlossen – du brauchst einen Dungeonschlüssel (der Wächter trägt ihn)'); return false; } if (player.gm !== 1) consumeHeld(); if (dn) { for (const [x, y, z] of dn.doors) if (getB(x, y, z) === B.TUER) setB(x, y, z, 0); const st = DG()[dn.key] = DG()[dn.key] || {}; st.opened = true; if (Blockwelt.quests) Blockwelt.quests.flag('schatz_' + dn.def.id); } toast('Die Tür öffnet sich knarrend …'); sfx('door', null, 1, .6); return false; } });
  // Hinweis-Schilder über den Runen
  const HINT = new Map(); api.on('tick', () => { for (const dn of near(player.p.x, player.p.z)) { if (!dn.hint || HINT.has(dn.key) || player.p.distanceTo(new T3.Vector3(...dn.hint)) > 40) continue; const t = nameTag('Runen: ' + dn.order.map(r => RNAME[r]).join(' → ')); t.position.set(dn.hint[0] + .5, dn.hint[1] + .5, dn.hint[2] + .5); t.scale.set(3, .55, 1); api.scene.add(t); HINT.set(dn.key, t); } });
  api.on('worldStart', () => { for (const t of HINT.values()) api.scene.remove(t); HINT.clear(); SPW.clear(); cache.clear(); });
  // Mini-Boss erscheint, wenn man seinen Raum betritt
  let bT = 0; api.on('tick', dt => { bT -= dt; if (bT > 0 || NET.client) return; bT = 1; for (const dn of near(player.p.x, player.p.z)) { if (!dn.boss) continue; const [x, y, z, t] = dn.boss; const st = DG()[dn.key] = DG()[dn.key] || {}; if (st.bossDown || mobs.some(m => m.dk === dn.key)) continue;
      if (Math.hypot(player.p.x - x, player.p.z - z) < 7 && Math.abs(player.p.y - y) < 4 && player.alive) { const m = new Mob(t, x + .5, y, z + .5); m.dk = dn.key; mobs.push(m); toast(MOBT[t].title + ' stellt sich dir entgegen!'); sfx('zombie', m.p, 1, .6); } } });
  api.on('mobKill', e => { if (e.mob && e.mob.dk) { const st = DG()[e.mob.dk] = DG()[e.mob.dk] || {}; st.bossDown = true; st.clearDay = ECO.day || 0; toast('Der Dungeon ist bezwungen! Seine Mauern lassen sich jetzt abbauen.'); const dnk = cache.get(e.mob.dk); if (dnk && Blockwelt.quests) Blockwelt.quests.flag('boss_' + dnk.def.id); if (dnk && st.enterT) { const secs = Math.round((Date.now() - st.enterT) / 1000); ecoDo('dgstat', { id: dnk.def.id, secs }); } jobPay('kill', 'dungeon', 1); if (Blockwelt.quests) Blockwelt.quests.flag('dungeon'); } });
  // Schutz der Dungeonmauern bis zum Sieg über den Wächter
  const prot = (x, y, z, b) => { if (b === B.SPAWN || b === 64 || b === 27) return false; const dn = near(x, z).find(d => inBox(d, x, y, z)); return dn && (!dn.def.walls || dn.def.walls.has(b)) && !(DG()[dn.key] || {}).bossDown; };
  api.on('blockBreak', e => { if (player.gm === 1 && !NET.active) return; if (prot(e.x, e.y, e.z, e.id)) { toast('Magisch geschützt – besiege erst den Wächter dieses Dungeons'); return false; } });
  api.on('netBlockCheck', e => { if (e.id === 0 && prot(e.x, e.y, e.z, getB(e.x, e.y, e.z))) return false; });
  // Zurücksetzen nach 3 Tagen (Beute, Wächter, Rätsel, Tür, Fallen)
  api.on('newDay', ev => { for (const k in DG()) { const st = DG()[k]; if (!st.bossDown || ev.day - (st.clearDay || 0) < 3) continue; const dn = cache.get(k); if (!dn || Math.hypot(player.p.x - (dn.box[0] + dn.box[3]) / 2, player.p.z - (dn.box[2] + dn.box[5]) / 2) < 64) continue;
      st.bossDown = false; st.solved = false; st.opened = false; st.seq = []; st.enterT = 0; for (const [x, y, z] of dn.gates) setB(x, y, z, B.GITTER); for (const [x, y, z] of dn.doors) setB(x, y, z, B.TUER); for (const [x, y, z] of dn.floors || []) setB(x, y, z, B.BRUCH); for (const [x, y, z] of dn.chests) fill(dn, x, y, z, true); } });
  // ---------- Dungeonkarte ----------
  const marks = () => (window.MAPMARKS = window.MAPMARKS || []);
  api.on('useItem', e => { const s = held(); if (!s || s.id !== KARTE) return; const L = near(player.p.x, player.p.z, 4).filter(d => !(DG()[d.key] || {}).bossDown).map(d => ({ d, x: (d.box[0] + d.box[3]) / 2, z: (d.box[2] + d.box[5]) / 2 })).sort((a, b) => Math.hypot(a.x - player.p.x, a.z - player.p.z) - Math.hypot(b.x - player.p.x, b.z - player.p.z));
    if (!L.length) { toast('Die Karte zeigt keinen Dungeon in der Nähe'); return false; } const t = L[0]; if (!marks().some(m => m.k === t.d.key)) marks().push({ k: t.d.key, x: t.x, z: t.z, name: t.d.def.name, col: t.d.def.col }); const dist = Math.round(Math.hypot(t.x - player.p.x, t.z - player.p.z)); const dirs = ['Süden', 'Südwesten', 'Westen', 'Nordwesten', 'Norden', 'Nordosten', 'Osten', 'Südosten']; const a = Math.atan2(-(t.x - player.p.x), t.z - player.p.z);
    toast(t.d.def.name + ': ' + dist + ' m Richtung ' + dirs[((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8] + ' – auf der großen Karte (M) markiert'); if (player.gm !== 1) consumeHeld(); return false; });
  // ---------- Rankenvorhang, Lichtbrücken, Echowände ----------
  B.RANKE = 1365; B.LBA = 1366; B.LBB = 1367; B.LBOFF = 1368; B.ECHOW = 1369;
  const rkT = tex('rankenvorhang', (x, y) => { const v = Math.abs(((x * 7 + (y >> 2) * 3) % 9) - 4) < 2; return v ? [50 + h(x, y, 1520) * 40, 120 + h(x, y, 1521) * 60, 40, 235] : [0, 0, 0, 0]; });
  api.addBlock(B.RANKE, 'rankenvorhang', 'Rankenvorhang', { tex: rkT, hard: .4, tool: 'axe', opaque: false, solid: true, snd: 'grass', drop: () => ITKEY.ranke || 0 });
  const lbT = on => tex('lichtbruecke_' + on, (x, y) => { const e = x < 2 || y < 2 || x > 29 || y > 29; return on ? (e ? [220, 200, 255, 255] : [170, 140, 240, 200]) : (e ? [120, 100, 160, 90] : [0, 0, 0, 0]); });
  const lbOn = lbT(1), lbOff = lbT(0);
  api.addBlock(B.LBA, 'lichtbruecke', 'Lichtbrücke', { tex: lbOn, hard: -1, opaque: false, light: [.6, 9], drop: () => 0 });
  api.addBlock(B.LBB, 'lichtbruecke_b', 'Lichtbrücke', { tex: lbOn, hard: -1, opaque: false, light: [.6, 9], drop: () => 0 });
  api.addBlock(B.LBOFF, 'lichtbruecke_aus', 'Lichtbrücke (aus)', { tex: lbOff, hard: -1, opaque: false, solid: false, drop: () => 0 });
  delete ITKEY.lichtbruecke_b; delete ITKEY.lichtbruecke_aus;
  // Lichtbrücken schalten im Takt: Gruppe A 3 s an / 3 s aus, Gruppe B versetzt
  const LBM = new Map(); let lbT2 = 0, lbPhase = 0;
  api.on('blockSet', e => { if (e.id === B.LBA || e.id === B.LBB) LBM.set(pk(e.x, e.y, e.z), e.id); });
  api.on('tick', dt => { lbT2 -= dt; if (lbT2 > 0 || NET.client) return; lbT2 = 3; lbPhase ^= 1; const p = player.p;
    for (const [k, grp] of LBM) { const [x, y, z] = k.split(',').map(Number); if (Math.abs(x - p.x) > 80 || Math.abs(z - p.z) > 80) continue; const cur = getB(x, y, z); if (cur !== grp && cur !== B.LBOFF) { LBM.delete(k); continue; } const on = (grp === B.LBA) === !!lbPhase; setB(x, y, z, on ? grp : B.LBOFF); } });
  api.on('worldStart', () => LBM.clear());
  // Echowände: Säulen in Echolabyrinth-Gängen ordnen sich bei jedem Besuch neu an
  api.addBlock(B.ECHOW, 'echowand', 'Echowand', { tex: tex('echowand', (x, y) => { const v = .6 + h(x >> 2, y >> 2, 1522) * .3; return (x + y) % 11 === 0 ? [80, 220, 230, 255] : [30 * v, 60 * v, 70 * v, 255]; }), hard: -1, drop: () => 0 });
  delete ITKEY.echowand;
  const VISIT = new Set(); let vT = 0;
  api.on('tick', dt => { vT -= dt; if (vT > 0 || NET.client) return; vT = 1; for (const dn of near(player.p.x, player.p.z)) { const inside = inBox(dn, player.p.x, player.p.y, player.p.z); if (!inside) { VISIT.delete(dn.key); continue; } if (VISIT.has(dn.key)) continue; VISIT.add(dn.key); { const st0 = DG()[dn.key] = DG()[dn.key] || {}; if (!st0.bossDown && !st0.enterT) st0.enterT = Date.now(); }
      if (Blockwelt.quests) Blockwelt.quests.flag('dg_found_' + dn.def.id, (Blockwelt.quests.flags['dg_found_' + dn.def.id] ? 0 : 1)); if (!dn.def.shift) continue;
      // Echowände neu würfeln: in Gängen/Fallenräumen 4–6 Säulen an zufälligen Stellen
      dn.types.forEach((t, i) => { if (t === 'start' || t === 'schatz' || t === 'boss' || t === 'raetsel') return; const rx = dn.ox + dn.path[i][0] * dn.S, rz = dn.oz + dn.path[i][1] * dn.S;
        for (let x = rx + 2; x <= rx + dn.S - 2; x++) for (let z = rz + 2; z <= rz + dn.S - 2; z++) for (let y = dn.oy; y < dn.oy + 3; y++) if (getB(x, y, z) === B.ECHOW) setB(x, y, z, 0);
        for (let n = 0; n < 5; n++) { const x = rx + 3 + Math.floor(Math.random() * (dn.S - 5)), z = rz + 3 + Math.floor(Math.random() * (dn.S - 5)); if (Math.abs(x - rx - 6) < 2 || Math.abs(z - rz - 6) < 2) continue; for (let y = dn.oy; y < dn.oy + 3; y++) if (!getB(x, y, z)) setB(x, y, z, B.ECHOW); } });
      toast('Die Wände des Labyrinths haben sich verschoben …'); } });
  // ---------- Dungeon-Gegner aus der GDD ----------
  const sk2 = (k, c, fn) => skin(k, c, fn), M2 = t => new T3.MeshLambertMaterial({ map: t });
  MOBT.schlackenschmied = { title: 'Schlackenschmied', hw: .35, h: 1.9, hp: 26, speed: 2.2, hostile: true, noBurn: true, fireImmune: true, dmg: 4, reach: 1.7, snd: 'zombie', xp: 10, drops: [[447, 1, 3], [ITKEY.eisenbarren || 102, 0, 2]],
    build: humanoid('ss', [90, 60, 45], c => { R(c, 0, 0, 32, 6, '#333'); R(c, 6, 12, 6, 4, '#fa4'); R(c, 20, 12, 6, 4, '#fa4'); R(c, 6, 20, 20, 6, '#553'); }) };
  MOBT.glutgolem = { title: 'Glutgolem', hw: .6, h: 2.3, hp: 60, speed: 1.3, hostile: true, noBurn: true, fireImmune: true, dmg: 7, reach: 2, armor: .2, noKnock: true, snd: 'zombie', xp: 18, drops: [[448, 1, 3]],
    build: humanoid('gg', [70, 45, 40], c => { for (let i = 0; i < 8; i++) R(c, (i * 9) % 28, (i * 13) % 28, 3, 3, '#f80'); R(c, 6, 12, 6, 4, '#ff0'); R(c, 20, 12, 6, 4, '#ff0'); }, 1.25) };
  MOBT.spiegelschemen = { title: 'Spiegelschemen', hw: .3, h: 1.9, hp: 24, speed: 3, hostile: true, noBurn: true, dmg: 3, reach: 1.8, snd: 'enderman', xp: 12, drops: [[449, 1, 2]],
    build: humanoid('sps', [200, 210, 230], c => { R(c, 0, 0, 32, 32, 'rgba(160,190,255,.35)'); R(c, 6, 12, 6, 4, '#fff'); R(c, 20, 12, 6, 4, '#fff'); }) };
  api.itemDef({ id: 447, key: 'schlacke', name: 'Schlacke', price: [0, 2], icon: (g, d) => d.blob(g, 16, 18, 10, 8, [80, 70, 65], 447, [.3, [140, 90, 60]]) });
  api.itemDef({ id: 448, key: 'glutkern_splitter', name: 'Glutkern-Splitter', price: [0, 30], icon: (g, d) => { d.poly(g, [[16, 4], [24, 14], [18, 28], [9, 18]], [240, 120, 40], true, 448); d.blob(g, 16, 16, 3, 3, [255, 230, 120], 449); } });
  api.itemDef({ id: 449, key: 'leerensplitter', name: 'Leerensplitter', price: [0, 40], icon: (g, d) => d.poly(g, [[16, 3], [26, 16], [16, 29], [6, 16]], [120, 70, 180], true, 450) });
  // Schlackenschmied wirft Glutbrocken, Glutgolem ist nur von hinten verwundbar, Spiegelschemen kopiert deine Waffe
  api.on('tick', dt => { if (NET.client) return; for (const m of mobs) { if (m.dead) continue;
      if (m.type === 'schlackenschmied') { m.thT = (m.thT ?? 2) - dt; const d = m.p.distanceTo(player.p); if (m.thT <= 0 && d < 14 && d > 2.5 && player.alive && (player.gm === 0 || player.gm === 2)) { m.thT = 3; const from = m.p.clone(); from.y += 1.6; const to = player.p.clone(); to.y += 1.2; const v = to.sub(from).normalize().multiplyScalar(18); v.y += 3; const a = new Arrow(from, v, m); a.flame = true; arrows.push(a); sfx('fireball', m.p, .6); } }
      if (m.type === 'spiegelschemen') { const s = held(); const it = s && IT[s.id]; const want = it && it.tool && it.tool.type !== 'bow' ? Math.max(3, it.tool.dmg) : 3; if (m.copyT > 0) m.copyT -= dt; else if (m.p.distanceTo(player.p) < 10 && want > 3) { m.copyT = 10; m.C = Object.assign({}, m.C, { dmg: want }); toast('Der Spiegelschemen kopiert deine Waffe!'); } else if (m.C.dmg !== 3 && m.copyT <= 0) m.C = Object.assign({}, m.C, { dmg: 3 }); } } });
  api.on('playerAttack', e => { const m = e.mob; if (!m || m.type !== 'glutgolem') return; const f = new T3.Vector3(Math.sin(m.g.rotation.y), 0, Math.cos(m.g.rotation.y)); const d = new T3.Vector3(player.p.x - m.p.x, 0, player.p.z - m.p.z).normalize(); if (f.dot(d) > -.3) { e.dmg *= .1; if (!m._hint) { m._hint = 1; toast('Der Glutgolem ist nur von hinten verwundbar!'); } } else particles(m.p.x, m.p.y + 1.2, m.p.z, [1, .6, .2], 6, .3, 1); });
  // ---------- Raum-Dungeons (Baukasten) ----------
  // opt: id, name, col, cell, dim ('overworld'|'nether'|'end'), wall [ids], accent, light, boss, mobs [typen], loot, treasureLoot, place(cx, cz) => {oy, top} | null, entry 'shaft'|'side', bridge
  const STB = 28, MOOS = 48, FACKEL = 27, TRUHE = 64, LEITER = () => ITKEY.leiter || 0;
  function rooms(o) { return reg({ id: o.id, name: o.name, col: o.col, cell: o.cell, loot: o.loot, treasureLoot: o.treasureLoot, shift: !!o.shift, walls: new Set([...o.wall, o.accent, B.GITTER, B.TUER, B.PFEIL, B.FLAMME, B.GIFT, B.RROT, B.RGRUEN, B.RBLAU, B.BRUCH]),
    locate(gx, gz) { const S0 = SEED + o.seed; if (WTYPE === 'sky' || h(gx, gz, S0) > o.chance) return null; const cx = gx * o.cell + 40 + Math.floor(h(gx, gz, S0 + 1) * (o.cell - 90)), cz = gz * o.cell + 40 + Math.floor(h(gz, gx, S0 + 2) * (o.cell - 90));
      if (typeof dimKind === 'function' ? dimKind(cx) !== o.dim : o.dim !== 'overworld') return null; const pl = o.place(cx, cz, gx, gz); if (!pl) return null; const { oy, top } = pl; const S = 12, G = 4; const rnd = i => h(gx * 31 + i, gz * 17 - i, S0 + 3);
      let x = 0, z = 0; const path = [[0, 0]]; const seen = new Set(['0,0']); for (let i = 0; i < 40 && path.length < 9; i++) { const d = [[1, 0], [0, 1], [-1, 0], [0, -1]][Math.floor(rnd(i) * 4)]; const nx = x + d[0], nz = z + d[1]; if (nx < 0 || nz < 0 || nx >= G || nz >= G || seen.has(nx + ',' + nz)) continue; seen.add(nx + ',' + nz); path.push([nx, nz]); x = nx; z = nz; }
      if (path.length < 6) return null; const ox = cx - 6, oz = cz - 6; const room = ([a, b]) => [ox + a * S, oz + b * S];
      const types = path.map((p, i) => i === 0 ? 'start' : i === path.length - 1 ? 'schatz' : i === path.length - 2 ? 'boss' : i === path.length - 3 ? 'raetsel' : ['falle', 'spawner', 'gang', 'falle2', 'spawner', 'gift'][Math.floor(rnd(100 + i) * 6)]);
      const order = [B.RROT, B.RGRUEN, B.RBLAU].sort((a, b) => rnd(200 + a) - rnd(200 + b));
      const D = { path, types, ox, oy, oz, S, top, cx, cz, order, o, chests: [], spawners: [], gates: [], doors: [], floors: [], treasure: [] };
      let mnx = 1e9, mnz = 1e9, mxx = -1e9, mxz = -1e9; path.forEach(p => { const [rx, rz] = room(p); mnx = Math.min(mnx, rx); mnz = Math.min(mnz, rz); mxx = Math.max(mxx, rx + S); mxz = Math.max(mxz, rz + S); }); D.box = [mnx - (o.entry === 'side' ? 14 : 0), oy - 4, mnz - (o.entry === 'side' ? 14 : 0), mxx, Math.max(top, oy + 8) + 3, mxz];
      path.forEach((p, i) => { const [rx, rz] = room(p), t = types[i], mx = rx + 6, mz = rz + 6; if (t === 'raetsel') D.hint = [mx, oy + 4, mz]; if (t === 'boss') D.boss = [mx, oy + 1, mz, o.boss]; if (t === 'spawner') D.spawners.push([mx, oy + 1, mz, o.mobs[Math.floor(rnd(300 + i) * o.mobs.length)]]);
        if (t === 'schatz') { D.chests.push([mx - 2, oy + 1, mz], [mx + 2, oy + 1, mz]); D.treasure.push([mx - 2, oy + 1, mz], [mx + 2, oy + 1, mz]); } if (t === 'gang' || t === 'falle') D.chests.push([rx + 2, oy + 1, rz + 2]); });
      return D; },
    draw(D, put) { const { path, types, ox, oy, oz, S, order } = D; const H = 7; const room = ([a, b]) => [ox + a * S, oz + b * S]; const r = (i, s) => h(i, s, SEED + o.seed + 5); const W = (x, y, z) => r(x * 7 + y, z) < .35 ? o.accent : o.wall[Math.floor(r(z * 3 + y, x) * o.wall.length) % o.wall.length];
      path.forEach((p, i) => { const [rx, rz] = room(p);
        for (let x = rx; x <= rx + S; x++) for (let z = rz; z <= rz + S; z++) for (let y = oy - 1; y <= oy + H; y++) { const wall = x === rx || z === rz || x === rx + S || z === rz + S || y === oy - 1 || y === oy + H; put(x, y, z, wall ? W(x, y, z) : 0); }
        put(rx + 1, oy + 4, rz + 1, o.light); put(rx + S - 1, oy + 4, rz + S - 1, o.light); });
      for (let i = 1; i < path.length; i++) { const [a1, b1] = path[i - 1], [a2, b2] = path[i]; const [rx, rz] = room(path[i - 1]); const vert = a1 === a2; const wx = vert ? rx + 6 : (a2 > a1 ? rx + S : rx), wz = vert ? (b2 > b1 ? rz + S : rz) : rz + 6; const gate = types[i] === 'boss', door = types[i] === 'schatz';
        for (let k = -1; k <= 1; k++) for (let y = oy; y < oy + 4; y++) { const x = vert ? wx + k : wx, z = vert ? wz : wz + k; const id = door && y < oy + 3 ? B.TUER : gate && y < oy + 3 ? B.GITTER : (o.curtain && y < oy + 3 && h(i, k, SEED + 870) < .6 ? o.curtain : 0); put(x, y, z, door && y === oy + 3 ? o.wall[0] : id); if (!D._drawn && id === B.TUER) D.doors.push([x, y, z]); if (!D._drawn && id === B.GITTER) D.gates.push([x, y, z]); } }
      path.forEach((p, i) => { const [rx, rz] = room(p), mx = rx + 6, mz = rz + 6, t = types[i];
        if (t === 'start' && o.entry === 'shaft') { for (let y = oy; y <= D.top + 2; y++) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const edge = Math.abs(a) === 1 || Math.abs(b) === 1; if (y > oy + 6) put(mx + a, y, mz + b, edge ? (y > D.top ? (r(a, y) < .5 ? o.accent : 0) : o.wall[0]) : 0); } for (let y = oy; y <= D.top; y++) put(mx, y, mz - 1, LEITER() || o.wall[0]); put(mx, oy + 1, mz + 3, o.light); for (const [a, b] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) for (let y = D.top + 1; y <= D.top + 3; y++) put(mx + a, y, mz + b, o.accent); }
        if (t === 'start' && o.entry === 'side') { // Gang nach Westen bzw. Norden ins Freie (oder über eine Brücke)
          const west = !path.some(q => q[0] === p[0] - 1 && q[1] === p[1]); for (let k = 0; k <= 14; k++) for (let w = -1; w <= 1; w++) for (let y = oy - 1; y <= oy + 4; y++) { const x = west ? rx - k : mx + w, z = west ? mz + w : rz - k; const shell = Math.abs(w) === 1 || y === oy - 1 || y === oy + 4;
            put(x, y, z, shell ? (o.bridge ? (y === oy - 1 ? (o.bridge === 'licht' && k > 2 ? (k % 4 < 2 ? B.LBA : B.LBB) : o.wall[0]) : (Math.abs(w) === 1 && y === oy ? o.accent : 0)) : W(x, y, z)) : 0); } put(west ? rx - 2 : mx, oy + 2, west ? mz : rz - 2, o.light); }
        if (t === 'falle') { for (let a = -2; a <= 2; a++) for (let b = -3; b <= 3; b++) { put(mx + a, oy - 1, mz + b, B.BRUCH); if (!D._drawn) D.floors.push([mx + a, oy - 1, mz + b]); put(mx + a, oy - 2, mz + b, 0); put(mx + a, oy - 3, mz + b, B.STACHEL); put(mx + a, oy - 4, mz + b, o.wall[0]); } }
        if (t === 'falle2') { put(mx, oy, mz, B.PLATTE); put(mx - 1, oy, mz + 1, B.PLATTE); put(rx, oy + 2, mz, B.PFEIL); put(rx + S, oy + 2, mz, B.PFEIL); put(mx, oy + 2, rz, B.PFEIL); }
        if (t === 'gift') { put(mx - 2, oy - 1, mz, B.GIFT); put(mx + 2, oy - 1, mz + 2, B.GIFT); put(mx, oy - 1, mz - 3, B.FLAMME); put(mx + 3, oy - 1, mz - 1, B.FLAMME); }
        if (t === 'spawner') put(mx, oy + 1, mz, B.SPAWN);
        if (t === 'raetsel') { const used = new Set(); for (const j of [i - 1, i + 1]) { const q = path[j]; if (!q) continue; used.add(q[0] > p[0] ? 'E' : q[0] < p[0] ? 'W' : q[1] > p[1] ? 'S' : 'N'); } const side = ['N', 'S', 'W', 'E'].find(w => !used.has(w)) || 'N';
          [B.RROT, B.RGRUEN, B.RBLAU].forEach((rid, k) => { const q = 3 + k * 3; if (side === 'N') put(rx + q, oy + 2, rz, rid); else if (side === 'S') put(rx + q, oy + 2, rz + S, rid); else if (side === 'W') put(rx, oy + 2, rz + q, rid); else put(rx + S, oy + 2, rz + q, rid); }); }
        if (t === 'boss') { for (const [a, b] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) for (let y = oy; y < oy + H; y++) put(mx + a, y, mz + b, o.accent); }
        if (t === 'schatz') { put(mx - 2, oy + 1, mz, TRUHE); put(mx + 2, oy + 1, mz, TRUHE); put(mx, oy + 1, mz + 3, o.light); }
        if (t === 'gang' || t === 'falle') put(rx + 2, oy + 1, rz + 2, TRUHE); }); D._drawn = true; } }); }
  // ---------- Moosgruft ----------
  rooms({ id: 'moosgruft', name: 'Moosgruft', col: '#5f9a3a', cell: 256, seed: 801, chance: .5, dim: 'overworld', wall: [STB], accent: MOOS, light: FACKEL, boss: 'wurzelfuerst', mobs: ['rankenlaeufer', 'sporenbov'], entry: 'shaft', curtain: B.RANKE,
    place(cx, cz) { const b = Blockwelt.biome ? Blockwelt.biome.at(cx, cz) : 'wiese'; if (b === 'wueste' || b === 'sumpf') return null; const top = heightAt(cx, cz); if (top <= SEA + 2) return null; return { oy: Math.max(6, top - 30), top }; },
    loot: [['eisenbarren', 2, 6, .8], ['goldbarren', 1, 3, .5], ['weizensamen', 3, 8, .6], ['melonenkerne', 2, 4, .4], ['kuerbiskerne', 2, 4, .4], ['ranke', 2, 5, .6], ['brot', 2, 4, .6], ['dungeonkarte', 1, 1, .25], ['knochenmehl', 3, 8, .5]],
    treasureLoot: [['moossiegel', 1, 1, 1], ['verzaubertes_buch', 1, 1, .5, () => ({ lebensraub: 1 + Math.floor(Math.random() * 3) })], ['diamant', 1, 3, .6], ['smaragd', 2, 5, .8], ['eisenbarren', 6, 12, 1], ['taucherhelm', 1, 1, .15], ['gleiter', 1, 1, .2], ['dungeonkarte', 1, 1, .5], ['steinwaechter_kern', 1, 1, .35]] });
  // ---------- Versunkener Turm ----------
  reg({ id: 'turm', name: 'Versunkener Turm', col: '#3aa0a0', cell: 320, walls: new Set([B.GEZ, 28, B.TUER, B.PFEIL, B.FLAMME]),
    loot: [['perle', 1, 2, .5], ['schuppe', 2, 5, .7], ['goldbarren', 1, 4, .6], ['roher_fisch', 3, 8, .6], ['dungeonkarte', 1, 1, .3], ['eisenbarren', 2, 5, .7]],
    treasureLoot: [['taucherhelm', 1, 1, 1], ['perle', 3, 6, 1], ['dungeonkarte', 1, 2, .8], ['diamant', 1, 3, .6], ['smaragd', 2, 6, .8], ['gleiter', 1, 1, .2]],
    locate(gx, gz) { if (WTYPE === 'sky' || h(gx, gz, SEED + 811) > .7) return null; for (let i = 0; i < 6; i++) { const cx = gx * 320 + 30 + Math.floor(h(gx + i, gz, SEED + 812) * 260), cz = gz * 320 + 30 + Math.floor(h(gz, gx - i, SEED + 813) * 260); if (typeof dimKind === 'function' && dimKind(cx) !== 'overworld') return null; const bed = heightAt(cx, cz); if (bed > SEA - 4 || bed < 8) continue;
        const base = bed - 5, top = SEA + 16; const fl = []; for (let y = base + 5; y < top - 4; y += 5) fl.push(y); const up = fl.find(y => y > SEA) || top - 5; const D = { cx, cz, base, top, up, chests: [[cx + 3, base, cz + 3], [cx - 3, top - 4, cz - 3], [cx + 3, up + 1, cz - 3]], treasure: [[cx + 3, base, cz + 3]], spawners: [[cx, base + 6, cz, 'gezeitenwacht'], [cx - 2, Math.min(base + 11, top - 6), cz + 2, 'gezeitenwacht']], gates: [], doors: [], floors: [], boss: [cx, top - 4, cz, 'gezeitenhueter'] };
        D.box = [cx - 6, base - 1, cz - 6, cx + 6, top + 2, cz + 6]; return D; } return null; },
    draw(D, put) { const { cx, cz, base, top } = D; const lv = []; for (let y = base + 5; y < top - 4; y += 5) lv.push(y);
      for (let x = cx - 5; x <= cx + 5; x++) for (let z = cz - 5; z <= cz + 5; z++) for (let y = base - 1; y <= top; y++) { const wall = Math.abs(x - cx) === 5 || Math.abs(z - cz) === 5, floor = y === base - 1 || lv.includes(y) || y === top - 5; const win = wall && y % 5 === 2 && (Math.abs(x - cx) === 0 || Math.abs(z - cz) === 0);
        put(x, y, z, wall || floor ? (win ? (y <= SEA ? B.GEZ : 0) : (h(x, y * 3 + z, SEED + 815) < .2 ? STB : B.GEZ)) : (y <= SEA ? 22 : 0)); }
      for (let x = cx - 5; x <= cx + 5; x++) for (let z = cz - 5; z <= cz + 5; z++) if ((Math.abs(x - cx) === 5 || Math.abs(z - cz) === 5) && (x + z) % 2 === 0) put(x, top + 1, z, B.GEZ);
      for (let y = base; y < top - 4; y++) { put(cx + 4, y, cz + 4, y <= SEA ? 22 : 0); put(cx + 4, y, cz + 3, LEITER() || B.GEZ); } for (const y of lv.concat([top - 5])) { put(cx + 4, y, cz + 4, 0); put(cx + 4, y, cz + 3, LEITER() || 0); }
      // Schatzkammer im Keller hinter der Tür
      for (let x = cx + 1; x <= cx + 4; x++) for (let z = cz + 1; z <= cz + 4; z++) for (let y = base; y < base + 4; y++) { const wall = x === cx + 1 || z === cz + 1; put(x, y, z, wall ? B.GEZ : (y <= SEA ? 22 : 0)); } put(cx + 4, base, cz + 4, B.GEZ);
      for (let y = base; y < base + 2; y++) { put(cx + 1, y, cz + 3, B.TUER); if (!D._drawn) D.doors.push([cx + 1, y, cz + 3]); } put(cx + 3, base, cz + 3, 64); put(cx + 2, base + 1, cz + 2, B.BLASE);
      put(cx - 3, base, cz - 3, B.BLASE); put(cx + 3, base + 6, cz - 3, B.BLASE); put(cx - 3, top - 4, cz - 3, 64); put(cx + 3, D.up + 1, cz - 3, 64); for (const s of D.spawners) put(s[0], s[1], s[2], B.SPAWN);
      put(cx - 2, top - 5 + 1, cz + 2, B.PLATTE); put(cx - 5, top - 3, cz + 2, B.PFEIL); put(cx, top - 4, cz - 2, FACKEL); put(cx + 2, top - 4, cz + 2, FACKEL); put(cx, base, cz - 2, B.FLAMME); D._drawn = true; } });
  // ---------- Glutschmiede (Nether) ----------
  const GZ = 1370, GZ2 = 1371, SPL = 1372, SPK = 1373;
  api.addBlock(GZ, 'glutziegel', 'Glutziegel', { tex: tex('glutziegel', (x, y) => { const row = y >> 3, off = row % 2 ? 8 : 0; return (y % 8 === 0 || (x + off) % 16 === 0) ? [40, 12, 12, A] : stone(x, y, 1510, [120, 35, 28]); }), hard: 3, tool: 'pick', tier: 1, price: [0, 3] });
  api.addBlock(GZ2, 'glutkern', 'Glutkernstein', { tex: tex('glutkern', (x, y) => { const c = h(x >> 2, y >> 2, 1511); return c > .7 ? [255, 150, 40, A] : stone(x, y, 1512, [80, 30, 25]); }), hard: 3, tool: 'pick', tier: 1, light: [.6, 10], price: [0, 4] });
  api.addBlock(SPL, 'splitterstein', 'Splitterstein', { tex: tex('splitterstein', (x, y) => { const row = y >> 3, off = row % 2 ? 8 : 0; return (y % 8 === 0 || (x + off) % 16 === 0) ? [70, 50, 90, A] : stone(x, y, 1513, [150, 130, 175]); }), hard: 3, tool: 'pick', tier: 1, price: [0, 3] });
  api.addBlock(SPK, 'splitterkristall', 'Splitterkristall', { tex: tex('splitterkristall', (x, y) => { const c = Math.abs((x * 3 + y * 2) % 13 - 6) < 2; return c ? [230, 200, 255, A] : [170, 120, 230, A]; }), hard: 1, tool: 'pick', snd: 'glass', light: [.9, 13], price: [0, 6] });
  MOBT.schmiedeherr = { title: 'Schmiedeherr', hw: .7, h: 2.7, hp: 110, speed: 2, hostile: true, noBurn: true, fireImmune: true, dmg: 9, reach: 2.4, armor: .3, noKnock: true, snd: 'zombie', xp: 80, miniboss: true, drops: [[KEY, 1, 1], [ITKEY.glutstab || 363, 2, 4]],
    build: humanoid('sh', [70, 40, 35], c => { R(c, 0, 0, 32, 7, '#222'); R(c, 6, 12, 6, 5, '#f80'); R(c, 20, 12, 6, 5, '#f80'); R(c, 10, 22, 12, 4, '#a40'); }, 1.4) };
  MOBT.splitterabt = { title: 'Splitterabt', hw: .5, h: 2.8, hp: 120, speed: 2.4, hostile: true, noBurn: true, dmg: 8, reach: 2.3, armor: .25, noKnock: true, snd: 'zombie', xp: 90, miniboss: true, drops: [[KEY, 1, 1], [ITKEY.enderperle || 392, 1, 3]],
    build: humanoid('sa', [60, 45, 85], c => { R(c, 0, 0, 32, 5, '#e6d0ff'); R(c, 6, 12, 6, 5, '#d9f'); R(c, 20, 12, 6, 5, '#d9f'); }, 1.45) };
  // Splitterabt teleportiert sich hinter den Spieler
  api.on('tick', dt => { for (const m of mobs) if (m.type === 'splitterabt' && !m.dead && !NET.client) { m.tpT = (m.tpT ?? 4) - dt; if (m.tpT <= 0 && m.p.distanceTo(player.p) < 16) { m.tpT = 5 + Math.random() * 3; const f = new T3.Vector3(-Math.sin(player.yaw), 0, -Math.cos(player.yaw)); const tx = player.p.x - f.x * 2.5, tz = player.p.z - f.z * 2.5; if (!getB(Math.floor(tx), Math.floor(player.p.y), Math.floor(tz)) && !getB(Math.floor(tx), Math.floor(player.p.y) + 1, Math.floor(tz))) { particles(m.p.x, m.p.y + 1, m.p.z, [.7, .4, 1], 14, .5, 2); m.p.set(tx, player.p.y, tz); sfx('pop', m.p, 1, .5); } } } });
  rooms({ id: 'glutschmiede', name: 'Glutschmiede', col: '#d0502a', cell: 192, seed: 821, chance: .4, dim: 'nether', wall: [GZ, GZ, 86], accent: GZ2, light: GZ2, boss: 'schmiedeherr', mobs: ['schlackenschmied', 'glutgolem', 'aschewicht', 'magmawuerfel'].filter(t => MOBT[t]), entry: 'side',
    place(cx, cz) { return { oy: 30 + Math.floor(h(cx, cz, SEED + 824) * 10), top: 0 }; },
    loot: [['glutkern_splitter', 1, 3, .7], ['schlacke', 2, 6, .6], ['glutstab', 1, 3, .6], ['magmacreme', 1, 3, .5], ['goldbarren', 2, 6, .7], ['netherquarz', 4, 10, .6], ['glimmstaub', 3, 8, .5], ['glutstahlbarren', 1, 2, .3]],
    treasureLoot: [['glutsiegel', 1, 1, 1], ['verzaubertes_buch', 1, 1, .6, () => ({ autoschmelze: 1 })], ['glutkern_splitter', 3, 6, 1], ['glutstahlbarren', 3, 6, 1], ['diamant', 2, 4, .7], ['schmiedebuch', 1, 1, .6], ['dungeonkarte', 1, 1, .3]] });
  // ---------- Splitterabtei (End) ----------
  rooms({ id: 'splitterabtei', name: 'Splitterabtei', col: '#a070e0', cell: 224, seed: 831, chance: .6, dim: 'end', wall: [SPL, SPL, 1183], accent: 1180, light: SPK, boss: 'splitterabt', mobs: ['spiegelschemen', 'spiegelschemen', 'leerenmilbe', 'enderman'].filter(t => MOBT[t]), entry: 'side', bridge: 'licht',
    place(cx, cz) { const r = Math.hypot(cx + DIMW, cz); if (r < 200) return null; return { oy: 46 + Math.floor(h(cx, cz, SEED + 834) * 8), top: 0 }; },
    loot: [['leerensplitter', 1, 3, .7], ['enderperle', 1, 3, .6], ['leerenmetall', 1, 2, .35], ['diamant', 1, 2, .4], ['smaragd', 2, 5, .6], ['wolkenrochen_feder', 1, 1, .15]],
    treasureLoot: [['leerensiegel', 1, 1, 1], ['verzaubertes_buch', 1, 1, .6, () => ({ kettenblitz: 1 + Math.floor(Math.random() * 2) })], ['gleiter', 1, 1, .5], ['leerenmetall', 3, 6, 1], ['sternenfragment', 1, 2, .8], ['wolkenrochen_feder', 1, 1, .5], ['diamant', 2, 5, .8]] });
  Blockwelt.dungeon = { register: reg, rooms, near, inBox, DG, fill, B, KEY, humanoid, poison, SPW };
  // ---------- Kapitel je Dungeon (6–8 Quests mit Geschichte) ----------
  function dungeonChapter(id, title, o) { if (!Blockwelt.quests) return; const L = [
      { id: id + '_finden', t: 'Den Eingang finden', d: o.find, flag: ['dg_found_' + id, 1], r: [['@', 100]], icon: 'dungeonkarte' },
      { id: id + '_mobs', t: o.mobT, d: o.mobD, flag: ['kill_' + o.mob, o.mobN || 5], r: [['@', 150], ['xp', 20]] },
      { id: id + '_mobs2', t: o.mob2T, d: o.mob2D, flag: ['kill_' + o.mob2, o.mob2N || 3], r: [['@', 150]] },
      { id: id + '_beute', t: o.lootT, d: o.lootD, have: [[o.loot, o.lootN || 3]], r: [['@', 150]] },
      { id: id + '_raetsel', t: 'Die Runen', d: 'Löse das Runenrätsel. Der Hinweis hängt über den Runen.', flag: ['raetsel_' + id, 1], r: [['@', 200]] },
      { id: id + '_boss', t: o.bossT, d: o.bossD, flag: ['boss_' + id, 1], r: [['@', 500], ['smaragd', 3]], big: true },
      { id: id + '_schatz', t: 'Die Schatzkammer', d: 'Öffne mit dem Dungeonschlüssel die Schatzkammer.', flag: ['schatz_' + id, 1], r: [['@', 300]] },
      { id: id + '_altar', t: o.altarT, d: o.altarD, have: [[o.altar, 1]], r: [['xp', 50]], shape: 'diamond' }];
    Blockwelt.quests.chapter('dg_' + id, title, L, { section: 'Dungeons', world: 'normal', icon: o.icon, theme: o.theme, storyTitle: o.storyTitle, story: o.story }); }
  dungeonChapter('moosgruft', 'Moosgruft', { icon: 'ranke', theme: 'wiese', storyTitle: 'Die Wurzeln des Waldes', story: 'Unter den alten Waldhügeln liegt eine Gruft, die der Wald sich zurückgeholt hat. Ranken kriechen durch die Gänge, und tief unten wacht der Wurzelfürst über ein Siegel aus Moos – den Schlüssel zum Altar des Grollmoos.',
    find: 'Finde eine Moosgruft unter einem Waldhügel (die Dungeonkarte hilft) und steig hinab.', mob: 'rankenlaeufer', mobT: 'Rankenschneider', mobD: 'Besiege 5 Rankenläufer.', mob2: 'sporenbov', mob2T: 'Sporen in der Luft', mob2D: 'Besiege 3 Sporenbovisten – Abstand halten!', loot: 'ranke', lootT: 'Rankensammler', lootD: 'Sammle 5 Ranken.', lootN: 5,
    bossT: 'Der Wurzelfürst', bossD: 'Besiege den Wurzelfürsten in seinem Säulensaal.', altar: 'moossiegel', altarT: 'Siegel aus Moos', altarD: 'Halte das Moossiegel in Händen – damit rufst du am Altar den Grollmoos.' });
  dungeonChapter('turm', 'Versunkener Turm', { icon: 'perle', theme: 'insel', storyTitle: 'Was das Wasser verschluckte', story: 'Ein Turm, halb im See versunken. Die Gezeitenwacht schwimmt schneller als jeder Mensch, doch im Keller hinter einer Tür liegt, was die Taucher von einst zurückließen.',
    find: 'Finde einen Versunkenen Turm, der aus einem See oder dem Meer ragt.', mob: 'gezeitenwacht', mobT: 'Gegen die Strömung', mobD: 'Besiege 5 Gezeitenwachen.', mob2: 'gezeitenhueter', mob2T: 'Der Hüter', mob2D: 'Besiege den Gezeitenhüter.', mob2N: 1, loot: 'perle', lootT: 'Perlentaucher', lootD: 'Sammle 3 Perlen.',
    bossT: 'Bis zur Spitze', bossD: 'Besiege den Gezeitenhüter an der Turmspitze.', altar: 'taucherhelm', altarT: 'Tiefseetaucher', altarD: 'Finde den Taucherhelm in der Kellerkammer.' });
  dungeonChapter('glutschmiede', 'Glutschmiede', { icon: 'glutkern_splitter', theme: 'nether', storyTitle: 'Das Feuer, das nie ausgeht', story: 'Im Nether stehen Hallen, in denen noch immer geschmiedet wird. Schlackenschmiede werfen glühende Brocken, Golems aus Glut bewachen die Essen – und der Schmiedeherr hütet das Siegel der Glut.',
    find: 'Finde eine Glutschmiede im Nether.', mob: 'schlackenschmied', mobT: 'Schlacke und Funken', mobD: 'Besiege 5 Schlackenschmiede.', mob2: 'glutgolem', mob2T: 'Von hinten', mob2D: 'Besiege 3 Glutgolems – nur ihr Rücken ist verwundbar.', loot: 'glutkern_splitter', lootT: 'Splitter der Glut', lootD: 'Sammle 3 Glutkern-Splitter – Rohstoff für Glutstahl.',
    bossT: 'Der Schmiedeherr', bossD: 'Besiege den Schmiedeherrn.', altar: 'glutsiegel', altarT: 'Siegel der Glut', altarD: 'Das Glutsiegel öffnet den Altar der Vyrrha.' });
  dungeonChapter('splitterabtei', 'Splitterabtei', { icon: 'leerensplitter', theme: 'leere', storyTitle: 'Brücken aus Licht', story: 'Weit draußen im End schwebt eine Abtei, erreichbar nur über Brücken aus Licht, die im Takt erlöschen. Spiegelschemen ahmen jede Waffe nach. Der Splitterabt aber kennt den Weg zu den Sternen.',
    find: 'Finde eine Splitterabtei auf den äußeren Inseln des End.', mob: 'spiegelschemen', mobT: 'Spiegelbilder', mobD: 'Besiege 5 Spiegelschemen.', mob2: 'leerenmilbe', mob2T: 'Kleines Getier', mob2D: 'Besiege 3 Leerenmilben.', loot: 'leerensplitter', lootT: 'Splitter der Leere', lootD: 'Sammle 3 Leerensplitter – Rohstoff für Leerenmetall.',
    bossT: 'Der Splitterabt', bossD: 'Besiege den Splitterabt – er erscheint gern hinter dir.', altar: 'sternenfragment', altarT: 'Ein Stück Himmel', altarD: 'Halte ein Sternenfragment – daraus entsteht die Sternen-Ausrüstung.' });
  Blockwelt.dungeon.chapter = dungeonChapter;
  // ---------- Quests ----------
  if (Blockwelt.quests) Blockwelt.quests.chapter('dungeons', 'Dungeons', [
    { id: 'dg_karte', t: 'Schatzsucher', d: 'Besitze eine Dungeonkarte (Kartograf im Dorf oder Truhen).', have: [['dungeonkarte', 1]], r: [['@', 100]] },
    { id: 'dg_raetsel', t: 'Runenkundig', d: 'Löse ein Runenrätsel in einem Dungeon.', val: ['Rätsel gelöst', () => Blockwelt.quests.flags.raetsel || 0, 1], r: [['@', 200]] },
    { id: 'dg_boss', t: 'Dungeonbezwinger', d: 'Besiege den Wächter eines Dungeons.', val: ['Dungeons bezwungen', () => Blockwelt.quests.flags.dungeon || 0, 1], r: [['@', 400], ['smaragd', 3]] },
    { id: 'dg_elite', t: 'Elitejäger', d: 'Besiege 5 Elite-Gegner (leuchtend, mit ★).', val: ['Elite besiegt', () => Blockwelt.quests.flags.elite || 0, 5], r: [['@', 300]] },
    { id: 'dg_helm', t: 'Tiefseetaucher', d: 'Finde einen Taucherhelm im Versunkenen Turm.', have: [['taucherhelm', 1]], r: [['@', 300]] },
    { id: 'dg_drei', t: 'Kerkermeister', d: 'Bezwinge 3 Dungeons.', val: ['Dungeons bezwungen', () => Blockwelt.quests.flags.dungeon || 0, 3], r: [['@', 1000], ['diamant', 3]] } ], { section: 'Welt', world: 'normal', icon: 'dungeonkarte' });
});
