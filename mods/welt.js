// Welt-Ergänzungen – Oasen mit Dattelpalmen und Sandsteinziegel (Wüste), Lawinen im Schneegebirge, Kristall-Optik
// (Laser, Spiegel, Lichtsensor für Redstone) und spürbare Jahreszeiten (Sommer: mehr Tiere, Herbst: Pilze, Winter: Eis und mehr Monster).
// Feste IDs: Blöcke 1374–1379, Gegenstände 522.
Blockwelt.mod({ id: 'welt', name: 'Welt-Ergänzungen', version: '1.0', author: 'Blockwelt', description: 'Oasen, Datteln, Lawinen, Laser & Spiegel, Jahreszeiten-Effekte' }, api => {
  const T3 = api.THREE, A = 255, h = (x, y, s) => api.hash(x, y, s), tex = (k, f) => api.texture(k, f);
  const OVER = x => typeof dimKind !== 'function' || dimKind(x) === 'overworld', biome = (x, z) => Blockwelt.biome ? Blockwelt.biome.at(x, z) : 'wiese';
  // ---------- Wüste: Oasen, Dattelpalmen, Sandsteinziegel ----------
  const PALM = 1374, PLEAF = 1375, SZ = 1379;
  const palmT = tex('palmstamm', (x, y) => { const ring = (y % 6) < 1; const v = .85 + h(x >> 1, y, 1701) * .2; return ring ? [120, 90, 55, A] : [165 * v, 130 * v, 85 * v, A]; });
  const palmTop = tex('palmstamm_oben', (x, y) => { const r = Math.hypot(x - 15.5, y - 15.5); return r < 12 ? [190 - r * 3, 150 - r * 2, 100, A] : [130, 100, 60, A]; });
  const leafT = tex('palmblatt', (x, y) => { const vein = Math.abs((x + y) % 8 - 4) < 1; return h(x >> 1, y >> 1, 1702) > .22 ? (vein ? [70, 130, 40, A] : [90 + h(x, y, 1703) * 30, 160, 50, A]) : [0, 0, 0, 0]; });
  api.addBlock(PALM, 'palmstamm', 'Palmstamm', { tex: [palmT, palmT, palmTop, palmTop, palmT, palmT], hard: 2, tool: 'axe', snd: 'wood', fuel: 15, price: [0, 2] });
  const DATTEL = api.itemDef({ id: 522, key: 'datteln', name: 'Datteln', food: 3, saturation: 2.4, price: [3, 1], icon: (g, d) => { for (const [x, y] of [[10, 12], [18, 10], [14, 19], [22, 18]]) d.blob(g, x, y, 4, 6, [140, 70, 30], 522 + x, [.3, [190, 110, 50]]); } });
  api.addBlock(PLEAF, 'palmblatt', 'Palmblätter', { tex: leafT, hard: .3, opaque: false, snd: 'grass', drop: () => Math.random() < .35 ? DATTEL : (Math.random() < .15 ? PALM : 0), leaf: true });
  api.addBlock(SZ, 'sandsteinziegel', 'Sandsteinziegel', { tex: tex('sandsteinziegel', (x, y) => { const row = y >> 3, off = row % 2 ? 8 : 0; return (y % 8 === 0 || (x + off) % 16 === 0) ? [180, 155, 100, A] : [225 + h(x, y, 1704) * 15, 205, 150, A]; }), hard: 1.2, tool: 'pick', snd: 'stone', price: [0, 1] });
  api.recipe(['SS', 'SS'], { S: 'sandstein' }, SZ, 4);
  api.recipe(['P'], { P: 'palmstamm' }, 'eichenholzbretter', 4);
  const SAND = 5, GRAS = 1, WASSER = 22;
  api.on('chunkGenerated', e => { if (WTYPE === 'sky' || !OVER(e.X)) return; const { c, X, Z, I } = e, d = c.d; const C = 80;
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const gx = Math.floor(X / C) + a, gz = Math.floor(Z / C) + b; if (h(gx, gz, SEED + 1710) > .35) continue; const ox = gx * C + 20 + Math.floor(h(gx, gz, SEED + 1711) * 40), oz = gz * C + 20 + Math.floor(h(gz, gx, SEED + 1712) * 40);
      if (ox + 8 < X || ox - 8 > X + 15 || oz + 8 < Z || oz - 8 > Z + 15) continue; if (biome(ox, oz) !== 'wueste') continue; const top = heightAt(ox, oz); if (top <= SEA + 1) continue;
      const put = (x, y, z, id) => { const lx = x - X, lz = z - Z; if (lx < 0 || lz < 0 || lx > 15 || lz > 15 || y < 1 || y >= WH) return; d[I(lx, y, lz)] = id; };
      for (let x = -7; x <= 7; x++) for (let z = -7; z <= 7; z++) { const r = Math.hypot(x, z); if (r > 7) continue; for (let y = top + 1; y < top + 8; y++) if (r < 6.5) put(ox + x, y, oz + z, 0); if (r < 3.2) { put(ox + x, top, oz + z, WASSER); put(ox + x, top - 1, oz + z, WASSER); put(ox + x, top - 2, oz + z, SAND); } else put(ox + x, top, oz + z, GRAS); }
      for (let i = 0; i < 3; i++) { const an = i * 2.1 + h(gx, gz + i, SEED + 1713) * 1.5, px = ox + Math.round(Math.cos(an) * 5), pz = oz + Math.round(Math.sin(an) * 5), hh = 5 + Math.floor(h(px, pz, SEED + 1714) * 3);
        for (let y = 1; y <= hh; y++) put(px, top + y, pz, PALM); const ty = top + hh; put(px, ty + 1, pz, PLEAF); for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { put(px + dx, ty + 1, pz + dz, PLEAF); put(px + dx * 2, ty, pz + dz * 2, PLEAF); put(px + dx * 3, ty - 1, pz + dz * 3, PLEAF); } for (const [dx, dz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) put(px + dx, ty, pz + dz, PLEAF); } } });
  // ---------- Schneegebirge: Lawinen bei Lärm ----------
  const SNOW = ITKEY.schneeblock || 1307; let avT = 0, avCd = 0;
  function avalanche(px, py, pz) { if (avCd > 0 || NET.client) return; avCd = 60; const L = []; for (let dx = -6; dx <= 6; dx++) for (let dz = -6; dz <= 6; dz++) for (let dy = 2; dy <= 10; dy++) { const x = Math.floor(px) + dx, y = Math.floor(py) + dy, z = Math.floor(pz) + dz; if (getB(x, y, z) === SNOW && !getB(x, y + 1, z)) L.push([x, y, z]); }
    if (L.length < 6) return; toast('Lawine! Der Lärm hat den Schnee gelöst'); sfx('donner', { x: px, y: py + 6, z: pz }, .9, .5); const take = L.slice(0, 40); for (const [x, y, z] of take) { setB(x, y, z, 0); particles(x + .5, y + .5, z + .5, [1, 1, 1], 4, .6, 1, 3); }
    setTimeout(() => { for (const [x, , z] of take) { const tx = x + Math.round((Math.random() - .5) * 4), tz = z + Math.round((Math.random() - .5) * 4); let y = WH - 2; while (y > 1 && !getB(tx, y, tz)) y--; if (y > 1 && y < WH - 2) setB(tx, y + 1, tz, SNOW); }
      if (Math.abs(player.p.x - px) < 5 && Math.abs(player.p.z - pz) < 5 && (player.gm === 0 || player.gm === 2)) { player.hurtT = 0; player.damage(4, null, false, 'avalanche'); } particles(px, py + 1, pz, [1, 1, 1], 40, 3, 2); }, 900); }
  const loudSpot = () => OVER(player.p.x) && biome(Math.floor(player.p.x), Math.floor(player.p.z)) === 'schnee' && player.p.y > SEA + 18;
  api.on('tick', dt => { avCd -= dt; avT -= dt; if (avT > 0) return; avT = 1; if (player.sprint && player.onGround && loudSpot() && Math.random() < .02) avalanche(player.p.x, player.p.y, player.p.z); });
  api.on('blockBroken', e => { if (loudSpot() && Math.random() < .03) avalanche(e.x, e.y, e.z); });
  // ---------- Kristall-Optik: Laser, Spiegel, Lichtsensor ----------
  const LASER = 1376, MIRROR = 1377, SENSOR = 1378, D4 = [[0, 0, 1], [1, 0, 0], [0, 0, -1], [-1, 0, 0]];
  const frame = (x, y, c) => (x < 2 || y < 2 || x > 29 || y > 29) ? [70, 70, 80, A] : [c[0] * (.9 + h(x, y, 1720) * .1), c[1], c[2], A];
  const lasF = tex('laser_vorne', (x, y) => Math.hypot(x - 15.5, y - 15.5) < 5 ? [255, 80, 200, A] : frame(x, y, [120, 110, 140])), lasS = tex('laser_seite', (x, y) => frame(x, y, [120, 110, 140]));
  const mirT = [0, 1].map(o => tex('spiegel_' + o, (x, y) => { const on = o ? Math.abs(x - y) < 3 : Math.abs(x + y - 31) < 3; return on ? [210, 230, 250, A] : (x < 2 || y < 2 || x > 29 || y > 29) ? [90, 80, 70, A] : [0, 0, 0, 0]; }));
  const senT = [0, 1].map(o => tex('lichtsensor_' + o, (x, y) => { const r = Math.hypot(x - 15.5, y - 15.5); return r < 7 ? (o ? [255, 240, 140, A] : [80, 70, 50, A]) : frame(x, y, [150, 140, 120]); }));
  const lasTex = m => { const t = Array(6).fill(lasS); t[[5, 1, 4, 0][m & 3]] = lasF; return t; };
  api.addBlock(LASER, 'kristalllaser', 'Kristall-Laser', { tex: lasTex(0), texM: m => lasTex(m), hard: 2, tool: 'pick', snd: 'stone', price: [0, 20] }, isoIcon(lasS, lasF, lasS));
  api.addBlock(MIRROR, 'spiegel', 'Spiegel', { tex: Array(6).fill(mirT[0]), texM: m => [mirT[m & 1], mirT[m & 1], mirT[0], mirT[0], mirT[(m & 1) ^ 1], mirT[(m & 1) ^ 1]], hard: 1, snd: 'glass', opaque: false, use: 'mod', price: [0, 8] }, isoIcon(mirT[0], mirT[0], mirT[1]));
  api.addBlock(SENSOR, 'lichtsensor', 'Lichtsensor', { tex: Array(6).fill(senT[0]), texM: m => Array(6).fill(senT[m & 1]), hard: 1.5, tool: 'pick', snd: 'stone', price: [0, 10] }, isoIcon(senT[0], senT[0], senT[0]));
  const KS = ITKEY.kristallsplitter ? 'kristallsplitter' : 'glas';
  api.recipe(['EEE', 'RKG', 'EEE'], { E: 'eisenbarren', R: 'redstone', K: KS, G: 'glas' }, LASER);
  api.recipe(['G E', ' K ', 'E G'], { G: 'glas', E: 'eisenbarren', K: KS }, MIRROR, 2);
  api.recipe(['GGG', 'KRK', 'SSS'], { G: 'glas', K: KS, R: 'redstone', S: 'bruchstein' }, SENSOR);
  api.on('blockPlaced', e => { if (e.id === LASER) setB(e.x, e.y, e.z, LASER, (facing() + 2) & 3); if (e.id === MIRROR) setB(e.x, e.y, e.z, MIRROR, (facing() & 1)); });
  api.on('interact', e => { if (e.id === MIRROR && !player.sneak) { setB(e.x, e.y, e.z, MIRROR, (getM(e.x, e.y, e.z) & 1) ^ 1); sfx('glass', { x: e.x, y: e.y, z: e.z }, .3, 1.6); return false; } });
  const RS = Blockwelt.redstone; const LIT = new Map(); // Sensor -> bis wann beleuchtet
  if (RS && RS.addComponent) RS.addComponent(SENSOR, { out: (x, y, z, m) => (m & 1) ? 15 : 0, tick: () => { } });
  const beams = new Map(); const beamMat = new T3.LineBasicMaterial({ color: 0xff50c8 });
  function trace(x, y, z, m) { let [dx, , dz] = D4[m & 3]; let cx = x, cz = z; const pts = [new T3.Vector3(x + .5, y + .5, z + .5)]; const hits = [];
    for (let i = 0; i < 48; i++) { cx += dx; cz += dz; const b = getB(cx, y, cz); if (!b || (BD[b] && (BD[b].fluid || BD[b].opaque === false && b !== MIRROR && b !== SENSOR))) continue;
      if (b === MIRROR) { pts.push(new T3.Vector3(cx + .5, y + .5, cz + .5)); const o = getM(cx, y, cz) & 1; [dx, dz] = o ? [dz, dx] : [-dz, -dx]; continue; }
      pts.push(new T3.Vector3(cx + .5 - dx * .5, y + .5, cz + .5 - dz * .5)); if (b === SENSOR) hits.push([cx, y, cz]); return { pts, hits }; }
    pts.push(new T3.Vector3(cx + .5, y + .5, cz + .5)); return { pts, hits }; }
  let lT = 0; const LASERS = new Set(); api.on('blockSet', e => { const k = pk(e.x, e.y, e.z); if (e.id === LASER) LASERS.add(k); else if (e.old === LASER) { LASERS.delete(k); const b = beams.get(k); if (b) { api.scene.remove(b); beams.delete(k); } } });
  api.on('worldStart', () => { LASERS.clear(); for (const b of beams.values()) api.scene.remove(b); beams.clear(); for (const [c2, mm] of MODS) for (const k in mm) if (mm[k] === LASER) { const [cx, cz] = c2.split(',').map(Number), i = +k; LASERS.add(pk(cx * 16 + i % 16, (i / 256) | 0, cz * 16 + (((i / 16) | 0) % 16))); } });
  api.on('tick', dt => { lT -= dt; if (lT > 0) return; lT = .2; const now = performance.now();
    for (const k of LASERS) { const [x, y, z] = k.split(',').map(Number); if (getB(x, y, z) !== LASER) { LASERS.delete(k); continue; } const on = RS && RS.powerAt ? RS.powerAt(x, y, z) > 0 : true; let line = beams.get(k);
      if (!on || Math.abs(x - player.p.x) > 96 || Math.abs(z - player.p.z) > 96) { if (line) { api.scene.remove(line); beams.delete(k); } continue; }
      const { pts, hits } = trace(x, y, z, getM(x, y, z)); if (line) { line.geometry.dispose(); line.geometry = new T3.BufferGeometry().setFromPoints(pts); } else { line = new T3.Line(new T3.BufferGeometry().setFromPoints(pts), beamMat); api.scene.add(line); beams.set(k, line); }
      for (const [hx, hy, hz] of hits) LIT.set(pk(hx, hy, hz), now + 400); if (Math.random() < .3) { const q = pts[pts.length - 1]; particles(q.x, q.y, q.z, [1, .4, .8], 1, .1, .3, 0); } }
    for (const [k, until] of LIT) { const [x, y, z] = k.split(',').map(Number); const lit = until > now && getB(x, y, z) === SENSOR; const m = getM(x, y, z); if (getB(x, y, z) !== SENSOR) { LIT.delete(k); continue; } if (!!(m & 1) !== lit) setB(x, y, z, SENSOR, lit ? 1 : 0); if (!lit) LIT.delete(k); } });
  // ---------- Jahreszeiten-Effekte ----------
  const season = () => ECO.seasons === false || WTYPE === 'sky' ? 1 : Math.floor((ECO.day || 0) / 7) % 4;
  let sT = 0; api.on('tick', dt => { sT -= dt; if (sT > 0 || NET.client || !OVER(player.p.x) || WTYPE === 'sky' || !player.alive) return; sT = 3; const s = season(), p = player.p;
    const rnd = r => [Math.floor(p.x + (Math.random() - .5) * r * 2), Math.floor(p.z + (Math.random() - .5) * r * 2)];
    if (s === 1 && isDay() && Math.random() < .15 && mobs.filter(m => !m.C.hostile && m.p.distanceTo(p) < 40).length < 10) { const [x, z] = rnd(28); if (Math.hypot(x - p.x, z - p.z) > 16) { const y = topAt(x, z); if (getB(x, y, z) === GRAS) mobs.push(new Mob(['cow', 'pig', 'sheep', 'chicken'][Math.floor(Math.random() * 4)], x + .5, y + 1, z + .5)); } }
    if (s === 2 && Math.random() < .35) { const [x, z] = rnd(20); const y = topAt(x, z); if (getB(x, y, z) === GRAS && !getB(x, y + 1, z)) { let shade = false; for (let k = 2; k < 8; k++) if (getB(x, y + k, z)) shade = true; if (shade || Math.random() < .3) setB(x, y + 1, z, Math.random() < .5 ? (ITKEY.roter_pilz || 1309) : (ITKEY.brauner_pilz || 1310)); } }
    if (s === 3) { for (let i = 0; i < 6; i++) { const [x, z] = rnd(16); const y = topAt(x, z); if (getB(x, y, z) === WASSER && !getB(x, y + 1, z) && biome(x, z) === 'schnee') setB(x, y, z, ITKEY.eis || 1305); }
      if (!isDay() && Math.random() < .2 && mobs.filter(m => m.C.hostile && m.p.distanceTo(p) < 40).length < 14) { const [x, z] = rnd(26); if (Math.hypot(x - p.x, z - p.z) > 18) { const y = topAt(x, z); if (y > 2) mobs.push(new Mob(Math.random() < .5 ? 'zombie' : 'skeleton', x + .5, y + 1, z + .5)); } } } });
  if (Blockwelt.quests) { const Q = Blockwelt.quests; Q.chapter('welt_ext', 'Welt entdecken', [
    { id: 'we_dattel', t: 'Oase', d: 'Finde eine Oase in der Wüste und ernte Datteln von den Palmen.', have: [['datteln', 3]], r: [['@', 100]] },
    { id: 'we_ziegel', t: 'Wüstenbaumeister', d: 'Stelle 16 Sandsteinziegel her.', have: [['sandsteinziegel', 16]], r: [['@', 80]] },
    { id: 'we_laser', t: 'Gebündeltes Licht', d: 'Baue einen Kristall-Laser, zwei Spiegel und einen Lichtsensor.', have: [['kristalllaser', 1], ['spiegel', 2], ['lichtsensor', 1]], r: [['@', 250]] } ], { section: 'Welt', world: 'normal', icon: 'datteln' }); }
  // Schwerkraft: Sand, Kies & Co. fallen nach, sobald darunter Platz ist (ohne Drop)
  const FALLS = id => id === 5 || id === 6 || !!(BD[id] && BD[id].fall);
  const free = (x, y, z) => { const b = getB(x, y, z); return y >= 0 && (!b || (BD[b] && (BD[b].shape === 'water' || BD[b].replace))); };
  const FQ = new Map(); const fq = (x, y, z) => { if (FALLS(getB(x, y, z)) && free(x, y - 1, z)) { const k = x + ',' + y + ',' + z; if (!FQ.has(k)) FQ.set(k, [x, y, z, .05]); } };
  api.on('blockSet', e => { if (e.remote) return; if (!FALLS(e.id) || e.id === e.old) fq(e.x, e.y + 1, e.z); if (FALLS(e.id)) fq(e.x, e.y, e.z); });
  api.on('tick', dt => { if (!FQ.size) return; for (const [k, q] of [...FQ]) { q[3] -= dt; if (q[3] > 0) continue; FQ.delete(k); const [x, y, z] = q, id = getB(x, y, z); if (!FALLS(id) || !free(x, y - 1, z)) continue; const m = META.get(pk(x, y, z)); setB(x, y, z, 0); setB(x, y - 1, z, id, m); } });
  Blockwelt.welt = { avalanche, season };
});
