// ===================== Dimensionen: Oberwelt, Nether, Zufallsdimensionen =====================
// Jede Dimension liegt in einem eigenen Bereich der X-Achse (1.000.000 Blöcke Abstand). So bleiben Blöcke, Truhen,
// Siebe usw. automatisch getrennt. Angezeigt werden immer Koordinaten relativ zur Dimensionsmitte.
const DIMW = 1000000;
const dimIdx = x => Math.round(x / DIMW);
const dimBase = x => dimIdx(x) * DIMW;
const relX = x => x - dimBase(x);
function dimKind(x) { const k = dimIdx(x); return k === 0 ? 'overworld' : k === 1 ? 'nether' : k < 0 ? 'end' : 'random'; }
const DIMSAVE = { border: { 0: 100000, 1: 50000 }, links: {}, made: [], visited: [] };
// ---------- neue Blöcke & Gegenstände ----------
paint('netherrack', (x, y) => { const g = grain(x, y, 601), c = hsh(x >> 1, y >> 2, 0, 602); return [110 + g * 40 - c * 25, 35 + g * 15, 35 + g * 10]; });
paint('soulsand', (x, y) => { const g = grain(x, y, 603); const face = (x % 11 > 3 && x % 11 < 7 && y % 9 > 2 && y % 9 < 5); return face ? [50, 38, 30] : [90 + g * 25, 70 + g * 18, 55 + g * 12]; });
paint('glowstone', (x, y) => { const c = hsh(x >> 2, y >> 2, 0, 604), n = grain(x, y, 605); return c > .55 ? [255, 235, 150 + n * 60] : c > .25 ? [235, 175, 80] : [170 + n * 30, 120, 55]; });
paint('quartz_ore', (x, y) => { const o = hsh(x >> 1, y >> 1, 0, 606); if (o < .12) return [240, 235, 225]; const g = grain(x, y, 601); return [110 + g * 40, 35 + g * 15, 35 + g * 10]; });
paint('dimstone', (x, y) => { const g = grain(x, y, 607); const edge = x < 2 || y < 2 || x > 29 || y > 29; const rune = ((x * 3 + y * 5) % 17 === 0) && !edge; return rune ? [90, 240, 230] : edge ? [30, 25, 50] : [45 + g * 25, 35 + g * 20, 75 + g * 30]; });
coreBlock(86, 'netherrack', 'Netherrack', 'netherrack', { hard: .4, tool: 'pick', tier: 1 });
coreBlock(87, 'seelensand', 'Seelensand', 'soulsand', { hard: .5, tool: 'shovel', snd: 'sand' });
coreBlock(88, 'glimmstein', 'Glimmstein', 'glowstone', { hard: .3, snd: 'glass', light: [1, 15] });
coreBlock(89, 'netherquarzerz', 'Netherquarzerz', 'quartz_ore', { hard: 3, tool: 'pick', tier: 1 });
coreBlock(90, 'dimensionsstein', 'Dimensionsstein', 'dimstone', { hard: 8, tool: 'pick', tier: 3 });
const QUARTZ = coreItem(357, 'netherquarz', 'Netherquarz', g => { poly(g, [[8, 10], [20, 5], [26, 14], [18, 27], [7, 22]], [240, 235, 225], true, 610); line(g, 12, 12, 20, 9, 1, '#fff'); });
const GDUST = coreItem(358, 'glimmstaub', 'Glimmstaub', g => blob(g, 16, 17, 10, 8, [250, 210, 110], 611, [.3, [255, 245, 190]]));
const FLINTSTEEL = coreItem(356, 'feuerzeug', 'Feuerzeug', g => { oline(g, 8, 24, 18, 14, 3, [200, 200, 205]); poly(g, [[17, 8], [25, 6], [27, 14], [20, 16]], [70, 70, 75], true, 612); }, { stack: 1, tool: { type: 'flint', tier: 0, speed: 1, dur: 64, dmg: 1 } });
const DCRYSTAL = coreItem(359, 'dimensionskristall', 'Dimensionskristall', g => { poly(g, [[16, 3], [26, 14], [16, 29], [6, 14]], [90, 240, 230], true, 613); poly(g, [[16, 8], [21, 14], [16, 22], [11, 14]], [200, 120, 255], false, 614); });
BD[87].slow = true; BD[88].drop = () => GDUST; BD[88].dropN = 3; BD[89].drop = QUARTZ;
rec(['I ', ' F'], { I: [102], F: [105] }, FLINTSTEEL);
rec(['gg', 'gg'], { g: [GDUST] }, 88);
rec(['OQO', 'QDQ', 'OQO'], { O: [46], Q: [QUARTZ], D: [104] }, 90, 4);
rec(['GLG', 'LDL', 'GLG'], { G: [GDUST], L: [ITKEY.lapislazuli || QUARTZ], D: [104] }, DCRYSTAL);
SMELT[89] = QUARTZ; IT[89].smelt = QUARTZ;
Object.assign(PR, { 86: [0, .3], 87: [0, 1], 88: [0, 12], [QUARTZ]: [0, 6], [GDUST]: [0, 3], 46: [0, 15] });
// ---------- Portalblöcke (animierte Modelle) ----------
blk(84, 'Netherportal', null, { opaque: false, solid: false, shape: 'model', hard: Infinity, light: [.75, 11], drop: 0 });
blk(85, 'Dimensionsportal', null, { opaque: false, solid: false, shape: 'model', hard: Infinity, light: [.75, 11], drop: 0 });
BD[84].tex = BD[85].tex = Array(6).fill(T.glass);
function portalTex(c1, c2) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const v = Math.sin(x * .25 + Math.sin(y * .2) * 2) * .5 + .5, w = hsh(x >> 1, y >> 1, 0, 615); const k = v * .7 + w * .3; g.fillStyle = `rgba(${c1[0] + (c2[0] - c1[0]) * k | 0},${c1[1] + (c2[1] - c1[1]) * k | 0},${c1[2] + (c2[2] - c1[2]) * k | 0},${.55 + k * .3})`; g.fillRect(x, y, 1, 1); } const t = canvasTex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
const PMAT = { 84: new THREE.MeshBasicMaterial({ map: portalTex([90, 20, 160], [200, 110, 255]), transparent: true, depthWrite: false, side: THREE.DoubleSide }), 85: new THREE.MeshBasicMaterial({ map: portalTex([10, 90, 110], [120, 255, 230]), transparent: true, depthWrite: false, side: THREE.DoubleSide }) };
for (const id of [84, 85]) { BD[id].boxes = null; registerModel(id, { state: () => 0, build(x, y, z, m) { const ax = m & 1; const g = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), PMAT[id]); g.position.set(x + .5, y + .5, z + .5); if (ax) g.rotation.y = Math.PI / 2; g.renderOrder = 5; return { root: g, anim: () => { } }; } }); }
const _sb = shapeBoxes; shapeBoxes = function (id, m, x, y, z) { if (id === 84 || id === 85 || id === 1182) return (m & 1) ? [[.375, 0, 0, .625, 1, 1]] : [[0, 0, .375, 1, 1, .625]]; return _sb(id, m, x, y, z); };
atlasTex.needsUpdate = true;

// ---------- Zufallsdimensionen: Parameter aus Seed + Nummer ----------
const SYL = ['ka', 'ra', 'el', 'dor', 'vin', 'mor', 'tha', 'lu', 'ze', 'qua', 'nor', 'sil', 'xa', 'or', 'eth', 'vel', 'um', 'bra'];
const DPAR = {};
function dimParams(k) {
  if (DPAR[k]) return DPAR[k]; const r = (i) => hsh(k, i, 7, SEED + 900);
  const pick = (arr, i) => arr[Math.floor(r(i) * arr.length)];
  const name = (pick(SYL, 1) + pick(SYL, 2) + pick(SYL, 3)).replace(/^./, c => c.toUpperCase());
  const style = pick(['huegel', 'inseln', 'plateaus', 'hoehlen', 'spitzen', 'flach'], 4);
  const has = id => BD[id] ? id : 0;
  const tops = [1, 5, 32, 37, 6, 87, 86, 33, 31, has(48) || 1, has(44) || 32, 30];
  const subs = { 1: 2, 37: 2, 5: 31, 32: 2, 6: 3, 87: 86, 86: 86, 33: 2, 31: 31, 48: 4, 44: 44, 30: 30 };
  const stones = [3, 3, 4, 31, 46, 28, 86, has(44) || 3, has(47) || 3];
  const top = pick(tops, 5), stone = pick(stones, 6);
  const sky = [r(7) * 255 | 0, r(8) * 255 | 0, r(9) * 255 | 0], fog = sky.map(v => v * .7 | 0);
  const STYLE_N = { huegel: 'Hügelland', inseln: 'Schwebende Inseln', plateaus: 'Tafelberge', hoehlen: 'Höhlenwelt', spitzen: 'Felsnadeln', flach: 'Weite Ebene' };
  const P2 = { k, name, style, styleName: STYLE_N[style], top, sub: subs[top] || 2, stone, liquid: pick([22, 22, 83, 0], 10), sea: 18 + Math.floor(r(11) * 14),
    sky, fog, ambient: .04 + r(12) * .14, trees: pick(['eiche', 'birke', 'kristall', 'keine'], 13), ore: .5 + r(14) * 2.5, grav: [.55, .8, 1, 1, 1.2][Math.floor(r(15) * 5)],
    border: [2000, 5000, 15000, 50000, 200000][Math.floor(r(16) * 5)], mobs: ['zombie', 'skeleton', 'spider', 'slime', 'magmawuerfel', 'glutgeist'].filter((_, i) => r(20 + i) < .5), animals: top === 1 || top === 37, rainy: r(17) < .5 };
  if (!P2.mobs.length) P2.mobs = ['zombie']; return DPAR[k] = P2;
}
const gravAt = x => dimKind(x) === 'random' ? dimParams(dimIdx(x)).grav : 1;
function dimName(x) { const k = dimIdx(x); return k === 0 ? 'Oberwelt' : k === 1 ? 'Nether' : k < 0 ? 'Das End' : dimParams(k).name + ' (' + dimParams(k).styleName + ')'; }
function borderOf(k) { return DIMSAVE.border[k] ?? (k >= 2 ? dimParams(k).border : 100000); }
// ---------- Generatoren ----------
function dimGen(d, X, Z, I, k) {
  const S = SEED + k * 131;
  if (k < 0) return endGen(d, X, Z, I, S);
  if (k === 1) { // Nether
    for (let z = 0; z < 16; z++) for (let x = 0; x < 16; x++) { const wx = X + x, wz = Z + z;
      for (let y = 0; y < WH; y++) {
        let id = 0; if (y === 0 || y === WH - 1 || (y < 3 && hsh(wx, y, wz, S) < .5) || (y > WH - 4 && hsh(wx, y, wz, S) < .5)) id = 21;
        else { let dn = vn3(wx / 30, y / 17, wz / 30, S + 1) * .65 + vn3(wx / 10, y / 7, wz / 10, S + 2) * .35; if (y < 14) dn += (14 - y) * .045; if (y > WH - 16) dn += (y - (WH - 16)) * .045;
          if (dn > .53) { id = 86; const o = hsh(wx, y, wz, S + 3); if (o < .012) id = 89; else if (y < 34 && vn3(wx / 12, y / 6, wz / 12, S + 4) > .74) id = 87; else if (o < .02 && y < 40) id = 6; }
          else if (y <= 24) id = LAVA; }
        d[I(x, y, z)] = id; }
      // Glimmstein unter der Decke
      if (hsh(wx, 1, wz, S + 5) < .012) for (let y = WH - 5; y > 30; y--) if (d[I(x, y, z)] === 0 && d[I(x, y + 1, z)] === 86) { for (let i = 0; i < 1 + Math.floor(hsh(wx, y, wz, S + 6) * 4); i++) if (d[I(x, y - i, z)] === 0) d[I(x, y - i, z)] = 88; break; }
    }
    return;
  }
  const p = dimParams(k);
  for (let z = 0; z < 16; z++) for (let x = 0; x < 16; x++) { const wx = X + x, wz = Z + z;
    let h = 30 + (fbm2(wx / 60, wz / 60, 4, S) - .5) * 30;
    if (p.style === 'plateaus') h = Math.floor(h / 7) * 7 + 4; if (p.style === 'flach') h = 30 + (fbm2(wx / 120, wz / 120, 2, S) - .5) * 6; if (p.style === 'spitzen' && vn2(wx / 6, wz / 6, S + 7) > .72) h += (vn2(wx / 6, wz / 6, S + 7) - .72) * 160;
    h = Math.floor(clamp(h, 4, WH - 6));
    for (let y = 0; y < WH; y++) { let id = 0;
      if (p.style === 'inseln') { const dn = vn3(wx / 26, y / 12, wz / 26, S + 8) - Math.abs(y - 40) * .028; if (dn > .42) id = (dn < .47 && vn3(wx / 26, (y + 1) / 12, wz / 26, S + 8) - Math.abs(y + 1 - 40) * .028 <= .42) ? p.top : p.stone; }
      else if (p.style === 'hoehlen') { if (y === 0 || y === WH - 1) id = 21; else { let dn = vn3(wx / 22, y / 12, wz / 22, S + 9); if (y < 8) dn += (8 - y) * .06; if (y > WH - 10) dn += (y - (WH - 10)) * .06; if (dn > .5) id = p.stone; else if (p.liquid && y <= 10) id = p.liquid; } }
      else { if (y === 0) id = 21; else if (y < h - 3) id = p.stone; else if (y < h) id = p.sub; else if (y === h) id = h <= p.sea && p.liquid ? p.sub : p.top; else if (y <= p.sea && p.liquid) id = p.liquid; }
      if (id === p.stone && id !== 46) { const o = hsh(wx, y, wz, S + 10) / p.ore; if (o < .003) id = 20; else if (o < .008) id = 19; else if (o < .02) id = 18; else if (o < .04) id = 17; }
      d[I(x, y, z)] = id; }
    // Bäume / Kristalle (nur innerhalb des Chunks)
    if (p.trees !== 'keine' && p.style !== 'inseln' && p.style !== 'hoehlen' && x > 1 && x < 14 && z > 1 && z < 14 && hsh(wx, 3, wz, S + 11) < .012 && d[I(x, h, z)] === p.top && h > p.sea) {
      const th = 4 + Math.floor(hsh(wx, 4, wz, S) * 3); const log = p.trees === 'birke' ? 10 : p.trees === 'kristall' ? 13 : 7, lf = p.trees === 'birke' ? 12 : p.trees === 'kristall' ? 88 : 9;
      for (let dy = th - 2; dy <= th + 1; dy++) { const rr = dy >= th ? 1 : 2; for (let dz = -rr; dz <= rr; dz++) for (let dx = -rr; dx <= rr; dx++) if (h + dy < WH && !d[I(x + dx, h + dy, z + dz)] && (p.trees !== 'kristall' || (Math.abs(dx) + Math.abs(dz) <= 1))) d[I(x + dx, h + dy, z + dz)] = lf; }
      for (let i = 1; i <= th; i++) d[I(x, h + i, z)] = log; }
  }
}
// ---------- Himmel, Licht, Schwerkraft je Dimension ----------
const _usky = updateSky; const tmpD = new THREE.Color();
updateSky = function () {
  _usky(); const x = camera.position.x, kind = dimKind(x);
  if (kind === 'nether') { tmpD.setRGB(.22, .05, .04); scene.background = tmpD; UNI.fogColor.value.copy(tmpD); scene.fog.color.copy(tmpD); UNI.uDay.value = 0; UNI.uMin.value = .36; amb.intensity = .7; sunL.intensity = .1; sunM.visible = moonM.visible = stars.visible = false; UNI.fogNear.value = Math.min(UNI.fogNear.value, 24); UNI.fogFar.value = Math.min(UNI.fogFar.value, 56); scene.fog.near = UNI.fogNear.value; scene.fog.far = UNI.fogFar.value; }
  else if (kind === 'random') { const p = dimParams(dimIdx(x)); const df = clamp(Math.sin(dayT * Math.PI * 2) * 3 + .45, .15, 1); tmpD.setRGB(p.sky[0] / 255 * df, p.sky[1] / 255 * df, p.sky[2] / 255 * df); scene.background = tmpD; UNI.fogColor.value.copy(tmpD); scene.fog.color.copy(tmpD); UNI.uMin.value = p.ambient; }
  else UNI.uMin.value = .045;
};
// ---------- Spawnregeln je Dimension ----------
function pickHostile(x, y, z) {
  const kind = dimKind(x), has = t => !!MOBT[t]; const R = Math.random();
  if (kind === 'nether') { const c = ['magmawuerfel', 'glutgeist', 'skeleton'].filter(has); return c[Math.floor(R * c.length)] || 'skeleton'; }
  if (kind === 'random') { const c = dimParams(dimIdx(x)).mobs.filter(has); return c[Math.floor(R * c.length)] || 'zombie'; }
  if (y < 35 && has('slime') && R < .12) return 'slime';
  if (has('spider') && R < .3) return 'spider';
  return R < .65 ? 'zombie' : 'skeleton';
}
function pickSpawnY(x, z, night) { const kind = dimKind(x); if (kind === 'nether' || (kind === 'random' && dimParams(dimIdx(x)).style === 'hoehlen')) return 4 + Math.floor(Math.random() * (WH - 10)); return null; }
// ---------- Portale bauen & zünden ----------
function findFrame(x, y, z, frame, axis) { // axis 0: entlang X, 1: entlang Z
  const dx = axis ? 0 : 1, dz = axis ? 1 : 0; const isF = (a, b, c) => getB(a, b, c) === frame; const air = (a, b, c) => { const t = getB(a, b, c); return t === 0 || t === 84 || t === 85 || t === 1182; };
  if (!air(x, y, z)) return null; let by = y; while (by > y - 22 && air(x, by - 1, z)) by--; if (!isF(x, by - 1, z)) return null;
  let lx = x, lz = z, n = 0; while (n++ < 22 && air(lx - dx, by, lz - dz)) { lx -= dx; lz -= dz; } if (!isF(lx - dx, by, lz - dz)) return null;
  let w = 1; while (w < 22 && air(lx + dx * w, by, lz + dz * w)) w++; if (!isF(lx + dx * w, by, lz + dz * w) || w < 2) return null;
  let h = 1; while (h < 22 && air(lx, by + h, lz)) h++; if (h < 3) return null;
  for (let i = 0; i < w; i++) { if (!isF(lx + dx * i, by - 1, lz + dz * i) || !isF(lx + dx * i, by + h, lz + dz * i)) return null; for (let j = 0; j < h; j++) if (!air(lx + dx * i, by + j, lz + dz * i)) return null; }
  for (let j = 0; j < h; j++) if (!isF(lx - dx, by + j, lz - dz) || !isF(lx + dx * w, by + j, lz + dz * w)) return null;
  return { x: lx, y: by, z: lz, w, h, axis, dx, dz };
}
function fillPortal(f, id) { const cells = []; for (let i = 0; i < f.w; i++) for (let j = 0; j < f.h; j++) { const x = f.x + f.dx * i, y = f.y + j, z = f.z + f.dz * i; setB(x, y, z, id, f.axis); cells.push(pk(x, y, z)); } return cells; }
function lightPortal(t, item) {
  const x = t.x + t.n[0], y = t.y + t.n[1], z = t.z + t.n[2]; const id = item === FLINTSTEEL ? 84 : item === ENDEREYE ? 1182 : 85, frame = id === 85 ? 90 : 46;
  if (id === 1182) { if (dimKind(x) !== 'overworld' && dimKind(x) !== 'end') { toast('Endportale funktionieren nur in der Oberwelt und im End'); return false; } const f2 = findFrame(x, y, z, 46, 0) || findFrame(x, y, z, 46, 1); if (!f2) { toast('Kein gültiger Obsidianrahmen (innen mind. 2×3)'); return false; } const cells = fillPortal(f2, 1182); sfx('sleep', { x, y, z }, 1, .4);
    const toEnd = dimKind(x) === 'overworld'; const dest = toEnd ? buildPortalAt(-DIMW + 0, 0, -1, 1182, 46) : { spawn: [player.spawn[0], player.spawn[1], player.spawn[2]], cells: [] };
    cells.forEach(k => DIMSAVE.links[k] = dest.spawn); dest.cells.forEach(k => DIMSAVE.links[k] = [f2.x + .5 + f2.dx, f2.y, f2.z + .5 + f2.dz]); toast(toEnd ? 'Das Tor zum End ist offen …' : 'Portal zurück zum Weltspawn geöffnet'); if (Blockwelt.quests) Blockwelt.quests.flag('end_portal'); return true; }
  if (id === 84 && dimKind(x) === 'random') { toast('Netherportale funktionieren nur in Oberwelt und Nether'); return false; }
  const f = findFrame(x, y, z, frame, 0) || findFrame(x, y, z, frame, 1); if (!f) { toast(id === 84 ? 'Kein gültiger Obsidianrahmen (innen mind. 2×3)' : 'Kein gültiger Dimensionssteinrahmen (innen mind. 2×3)'); return false; }
  const cells = fillPortal(f, id); sfx('sleep', { x, y, z }, 1, id === 84 ? .6 : 1.4);
  if (id === 85) { // neue Zufallsdimension verknüpfen (oder zurück in die Oberwelt, falls man schon in einer ist)
    const here = dimIdx(x); let target;
    if (here >= 2) target = 0; else { target = 2 + DIMSAVE.made.length; DIMSAVE.made.push(target); }
    const tx = target * DIMW + (target === 0 ? 0 : 0) + (target === 0 ? relX(x) : 0), tz = target === 0 ? z : 0;
    const dest = buildPortalAt(tx, tz, target, 85, 90);
    cells.forEach(k => DIMSAVE.links[k] = dest.spawn); dest.cells.forEach(k => DIMSAVE.links[k] = [f.x + f.dx + .5 * (1 - f.axis) + .5 * f.axis, f.y, f.z + f.dz * 1 + .5]);
    toast(target === 0 ? 'Portal zurück in die Oberwelt geöffnet' : 'Neues Portal nach ' + dimName(target * DIMW) + ' geöffnet!');
    if (Blockwelt.quests) Blockwelt.quests.flag('dim_portal');
  } else if (Blockwelt.quests) Blockwelt.quests.flag('nether_portal');
  return true;
}
function safeSpot(x, z, k) { // sucht 2 freie Blöcke über festem Boden
  const nether = k === 1; for (let r = 0; r < 24; r += 2) for (let a = 0; a < 8; a++) { const xx = Math.floor(x + Math.cos(a * .785) * r), zz = Math.floor(z + Math.sin(a * .785) * r); getChunk(xx >> 4, zz >> 4);
    if (nether) { for (let y = 30; y < WH - 8; y++) if (BD[getB(xx, y - 1, zz)].solid && getB(xx, y - 1, zz) !== 21 && !getB(xx, y, zz) && !getB(xx, y + 1, zz) && !getB(xx, y + 2, zz)) return [xx, y, zz]; }
    else { const y = topAt(xx, zz) + 1; if (y > 2 && y < WH - 8 && BD[getB(xx, y - 1, zz)].solid) return [xx, y, zz]; } }
  return null;
}
function buildPortalAt(x, z, k, id, frame) {
  const sx = Math.floor(x), sz = Math.floor(z);
  for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) getChunk((sx >> 4) + dx, (sz >> 4) + dz);
  // vorhandenes Portal in der Nähe?
  for (const key of PORTALS) { const [px, py, pz] = key.split(',').map(Number); if (getB(px, py, pz) === id && Math.abs(px - sx) < 48 && Math.abs(pz - sz) < 48 && dimIdx(px) === k) { let by = py; while (getB(px, by - 1, pz) === id) by--; return { spawn: [px + .5, by, pz + .5], cells: [] }; } }
  let s = safeSpot(sx, sz, k); if (!s) { s = [sx, k === 1 ? 40 : 45, sz]; for (let dx = -2; dx <= 3; dx++) for (let dz = -2; dz <= 2; dz++) { setB(sx + dx, s[1] - 1, sz + dz, frame === 46 ? 46 : frame); for (let dy = 0; dy < 5; dy++) setB(sx + dx, s[1] + dy, sz + dz, 0); } }
  const [bx, by, bz] = s;
  for (let i = -1; i <= 2; i++) for (let j = -1; j <= 3; j++) { const edge = i === -1 || i === 2 || j === -1 || j === 3; setB(bx + i, by + j, bz, edge ? frame : 0); }
  for (let i = -1; i <= 2; i++) for (const dz of [-1, 1]) if (!BD[getB(bx + i, by - 1, bz + dz)].solid) setB(bx + i, by - 1, bz + dz, frame === 46 ? 46 : frame);
  const cells = fillPortal({ x: bx, y: by, z: bz, w: 2, h: 3, axis: 0, dx: 1, dz: 0 }, id);
  return { spawn: [bx + 1, by, bz + .5], cells };
}
// ---------- Portale verwalten ----------
const PORTALS = new Set();
EV.on('blockSet', e => {
  const k = pk(e.x, e.y, e.z); if (e.id === 84 || e.id === 85 || e.id === 1182) PORTALS.add(k); else if (e.old === 84 || e.old === 85 || e.old === 1182) { PORTALS.delete(k); delete DIMSAVE.links[k]; }
  if ((e.old === 46 || e.old === 90 || e.old === 84 || e.old === 85 || e.old === 1182) && !NET.client) for (const [dx, dy, dz] of N6) { const t = getB(e.x + dx, e.y + dy, e.z + dz); if (t === 84 || t === 85 || t === 1182) collapse(e.x + dx, e.y + dy, e.z + dz, t); }
});
function collapse(x, y, z, id) { const q = [[x, y, z]], seen = new Set(); while (q.length && seen.size < 500) { const [a, b, c] = q.pop(); const k = pk(a, b, c); if (seen.has(k) || getB(a, b, c) !== id) continue; seen.add(k); setB(a, b, c, 0); for (const [dx, dy, dz] of N6) q.push([a + dx, b + dy, c + dz]); } }
EV.on('useItem', e => { const s = held(); if (!s || !e.target || (s.id !== FLINTSTEEL && s.id !== DCRYSTAL && s.id !== ENDEREYE) || player.gm === 3) return; if (lightPortal(e.target, s.id)) { if (s.id === FLINTSTEEL) useDurability(s); else if (player.gm !== 1) consumeHeld(); swingT = .25; } });
// ---------- Reisen ----------
let portalT = 0, portalCd = 0; const pOv = document.createElement('div'); pOv.style.cssText = 'position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .15s'; document.getElementById('hud').appendChild(pOv);
function travel(id) {
  if (!EV.emit('portalTravel', { id, from: dimKind(player.p.x) })) return;
  const p = player.p, k = dimIdx(p.x); let dest;
  if (id === 84) { const toNether = k === 0; const tk = toNether ? 1 : 0; const rx = relX(p.x) * (toNether ? 1 / 8 : 8), rz = p.z * (toNether ? 1 / 8 : 8); dest = buildPortalAt(tk * DIMW + rx, rz, tk, 84, 46).spawn; if (Blockwelt.quests) Blockwelt.quests.flag(toNether ? 'dim_nether' : 'nether_back'); }
  else { const key = pk(Math.floor(p.x), Math.floor(p.y), Math.floor(p.z)), key2 = pk(Math.floor(p.x), Math.floor(p.y + 1), Math.floor(p.z)); dest = DIMSAVE.links[key] || DIMSAVE.links[key2]; if (!dest) { toast('Dieses Portal ist mit nichts verbunden – zünde es neu an'); return; } }
  $('fade').style.opacity = 1; sfx('sleep', null, .8, id === 84 ? .5 : 1.3);
  if (id === 1182 && Blockwelt.quests) Blockwelt.quests.flag(dimKind(dest[0]) === 'end' ? 'dim_end' : 'end_back');
  setTimeout(() => { player.p.set(dest[0], dest[1] + .05, dest[2]); player.v.set(0, 0, 0); player.fallY = null; prepareWorld(); $('fade').style.opacity = 0; const k2 = dimIdx(dest[0]); if (k2 >= 2 && !DIMSAVE.visited.includes(k2)) { DIMSAVE.visited.push(k2); if (Blockwelt.quests) Blockwelt.quests.flag('dim_random'); } toast('Willkommen: ' + dimName(dest[0])); EV.emit('dimension', { k: k2 }); saveGame(); }, 600);
}
// ---------- Weltgrenze ----------
const borderTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); for (let i = -64; i < 128; i += 16) { g.strokeStyle = 'rgba(80,200,255,.55)'; g.lineWidth = 5; g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 64, 64); g.stroke(); } const t = canvasTex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
const borderMat = new THREE.MeshBasicMaterial({ map: borderTex, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false });
const borderWall = new THREE.Mesh(new THREE.PlaneGeometry(64, WH + 40), borderMat); borderWall.renderOrder = 6; borderWall.visible = false; scene.add(borderWall);
function borderTick(dt) {
  const p = player.p, k = dimIdx(p.x), c = k * DIMW, R = borderOf(k); const rx = p.x - c;
  if (rx > R) p.x = c + R; if (rx < -R) p.x = c - R; if (p.z > R) p.z = R; if (p.z < -R) p.z = -R;
  const dX = R - Math.abs(p.x - c), dZ = R - Math.abs(p.z); const near = Math.min(dX, dZ);
  borderWall.visible = near < 40; if (!borderWall.visible) return; borderMat.opacity = clamp(1 - near / 40, 0, 1) * .9; borderTex.offset.x += dt * .3;
  if (dX < dZ) { borderWall.position.set(c + Math.sign(p.x - c) * R, WH / 2, p.z); borderWall.rotation.y = Math.PI / 2; } else { borderWall.position.set(p.x, WH / 2, Math.sign(p.z) * R); borderWall.rotation.y = 0; }
  if (near < 1 && Blockwelt.quests) Blockwelt.quests.flag('border');
}
function dimTick(dt) {
  borderTick(dt); portalCd -= dt; const p = player.p; const fb = getB(Math.floor(p.x), Math.floor(p.y + .2), Math.floor(p.z)), hb = getB(Math.floor(p.x), Math.floor(p.y + 1.2), Math.floor(p.z));
  const isP = t => t === 84 || t === 85 || t === 1182; const inP = isP(fb) ? fb : isP(hb) ? hb : 0;
  if (inP && portalCd <= 0 && player.alive) { portalT += dt; pOv.style.background = inP === 84 ? 'rgba(140,40,220,.5)' : inP === 1182 ? 'rgba(10,5,25,.7)' : 'rgba(40,200,200,.45)'; pOv.style.opacity = Math.min(1, portalT / 2.5); if (portalT >= (player.gm === 1 ? .4 : 2.5)) { portalT = 0; portalCd = 5; pOv.style.opacity = 0; travel(inP); } }
  else { if (!inP) portalCd = Math.min(portalCd, 0); portalT = 0; pOv.style.opacity = 0; }
  // Seelensand bremst
  const under = getB(Math.floor(p.x), Math.floor(p.y - .1), Math.floor(p.z)); if (under === 87 && player.onGround) { p.x -= player.v.x * dt * .5; p.z -= player.v.z * dt * .5; }
  for (const k of PORTALS) if (Math.random() < dt * .4) { const [x, y, z] = k.split(',').map(Number); if (Math.abs(x - p.x) < 20 && Math.abs(z - p.z) < 20) particles(x + Math.random(), y + Math.random(), z + Math.random(), getB(x, y, z) === 84 ? [.7, .3, 1] : [.3, 1, .9], 1, .05, .3, -.5); }
  if (portalT === 0 && PMAT[84].map) { PMAT[84].map.offset.y += dt * .15; PMAT[85].map.offset.x += dt * .12; }
}
// ---------- Befehle ----------
cmd(['dim', 'dimension'], { usage: '[liste | tp <oberwelt|nether|nummer>]', desc: 'Dimensionen', cheat: false, complete: () => ['liste', 'tp'], run(a, ctx) {
  if (a[0] === 'tp') { if (!cheatsOK(ctx)) throw new Error('Braucht Cheats'); const t = (a[1] || '').toLowerCase(); const k = t === 'oberwelt' || t === 'overworld' ? 0 : t === 'nether' ? 1 : parseInt(t); if (!(k >= 0)) throw new Error('oberwelt, nether oder Nummer ≥ 2'); if (k >= 2 && !DIMSAVE.made.includes(k)) DIMSAVE.made.push(k); const s = safeSpot(k * DIMW + 8, 8, k) || [k * DIMW + 8, 60, 8]; player.p.set(s[0] + .5, s[1], s[2] + .5); player.v.set(0, 0, 0); prepareWorld(); ctx.out('Willkommen: ' + dimName(player.p.x)); return; }
  ctx.out('Du bist in: ' + dimName(player.p.x) + ' · Weltgrenze ±' + borderOf(dimIdx(player.p.x)).toLocaleString('de-DE')); ctx.out('Bekannt: Oberwelt (0), Nether (1)' + DIMSAVE.made.map(k => ', ' + dimParams(k).name + ' (' + k + ')').join(''));
} });
cmd(['worldborder', 'weltgrenze'], { usage: '[radius]', desc: 'Weltgrenze dieser Dimension', run(a, ctx) { const k = dimIdx(player.p.x); if (a[0]) DIMSAVE.border[k] = clamp(Math.floor(num(a[0])), 16, 450000); ctx.out('Weltgrenze ' + dimName(player.p.x) + ': ±' + borderOf(k).toLocaleString('de-DE') + ' Blöcke'); } });
// Koordinaten in Befehlen relativ zur Dimension
const _coords = coords; coords = function (a, i, ctx) { const r = _coords(a, i, ctx); if (a[i] && a[i][0] !== '~') r[0] += dimBase(ctx.pos.x); return r; };
// Speichern
const _es = extSave; extSave = function () { return Object.assign(_es(), { dims: DIMSAVE }); };
const _el = extLoad; extLoad = function (e) { _el(e); const d = e && e.dims; DIMSAVE.border = (d && d.border) || { 0: 100000, 1: 50000 }; DIMSAVE.links = (d && d.links) || {}; DIMSAVE.made = (d && d.made) || []; DIMSAVE.visited = (d && d.visited) || []; };
const _er = extReset; extReset = function () { _er(); PORTALS.clear(); DIMSAVE.links = {}; DIMSAVE.made = []; DIMSAVE.visited = []; DIMSAVE.border = { 0: 100000, 1: 50000 }; for (const k in DPAR) delete DPAR[k]; };
EV.on('worldStart', () => { for (const k in DPAR) delete DPAR[k]; PORTALS.clear(); for (const [c2, mm] of MODS) { const [cx, cz] = c2.split(',').map(Number); for (const i in mm) if (mm[i] === 1182 || mm[i] === 84 || mm[i] === 85) { const ii = +i; PORTALS.add(pk(cx * 16 + ii % 16, (ii / 256) | 0, cz * 16 + (((ii / 16) | 0) % 16))); } } });

// ===================== Das End =====================
// Schwebende Inseln aus Endstein über dem Nichts, Obsidiansäulen, Endermänner. Erreichbar über ein Obsidianportal, das mit einem Enderauge entzündet wird.
paint('endstone', (x, y) => { const g = grain(x, y, 621), c = hsh(x >> 1, y >> 1, 0, 622); return c > .9 ? [200, 200, 150] : [218 + g * 20, 220 + g * 18, 160 + g * 22]; });
paint('endbricks', (x, y) => { const row = y >> 3, off = row % 2 ? 8 : 0, e = (y % 8 === 0) || ((x + off) % 16 === 0); const g = grain(x, y, 623); return e ? [180, 180, 135] : [225 + g * 15, 228 + g * 12, 175 + g * 15]; });
coreBlock(1180, 'endstein', 'Endstein', 'endstone', { hard: 3, tool: 'pick', tier: 1 });
coreBlock(1183, 'endsteinziegel', 'Endsteinziegel', 'endbricks', { hard: 3, tool: 'pick', tier: 1 });
rec(['EE', 'EE'], { E: [1180] }, 1183, 4);
const PEARL = coreItem(392, 'enderperle', 'Enderperle', g => { blob(g, 16, 16, 10, 10, [20, 90, 80], 624, [.3, [60, 180, 160]]); g.fillStyle = '#0a2a26'; g.fillRect(13, 13, 6, 6); }, { stack: 16 });
const ENDEREYE = coreItem(393, 'enderauge', 'Enderauge', g => { blob(g, 16, 16, 10, 10, [60, 150, 90], 625, [.2, [150, 230, 160]]); g.fillStyle = '#081810'; g.fillRect(11, 14, 10, 4); g.fillStyle = '#e8d040'; g.fillRect(14, 13, 4, 6); });
rec(['PB'], { P: [PEARL], B: [ITKEY.glimmstaub] }, ENDEREYE);
Object.assign(PR, { 1180: [0, .5], 1183: [0, .8], [PEARL]: [0, 25], [ENDEREYE]: [0, 40] });
blk(1182, 'Endportal', null, { opaque: false, solid: false, shape: 'model', hard: Infinity, light: [.6, 10], drop: 0 }); BD[1182].tex = Array(6).fill(T.glass); BD[1182].boxes = null;
PMAT[1182] = new THREE.MeshBasicMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#05030c'; g.fillRect(0, 0, 64, 64); for (let i = 0; i < 70; i++) { const v = hsh(i, 3, 0, 626); g.fillStyle = v > .7 ? '#8fe8d8' : v > .4 ? '#5a3aa0' : '#2a5a8a'; g.fillRect(hsh(i, 1, 0, 626) * 64 | 0, hsh(i, 2, 0, 626) * 64 | 0, 2, 2); } const t = canvasTex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })(), transparent: true, opacity: .95, depthWrite: false, side: THREE.DoubleSide });
registerModel(1182, { state: () => 0, build(x, y, z, m) { const g = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), PMAT[1182]); g.position.set(x + .5, y + .5, z + .5); if (m & 1) g.rotation.y = Math.PI / 2; g.renderOrder = 5; return { root: g, anim: () => { } }; } });
function endGen(d, X, Z, I, S) {
  for (let z = 0; z < 16; z++) for (let x = 0; x < 16; x++) { const wx = X + x - (-DIMW), wz = Z + z; const r = Math.hypot(wx, wz);
    // Hauptinsel (Radius ~70) und äußere Inseln ab 260 Blöcken
    let top = -1, bot = 0;
    const edge = (fbm2(wx / 40, wz / 40, 3, S) - .5) * 22;
    if (r < 72 + edge) { const k = 1 - r / (72 + edge); top = 40 + Math.floor(k * 6 + (vn2(wx / 14, wz / 14, S + 1) - .5) * 4); bot = 40 - Math.floor(Math.sqrt(Math.max(0, k)) * 26); }
    else if (r > 260) { const n = fbm2(wx / 90, wz / 90, 3, S + 2); if (n > .62) { const k = (n - .62) / .38; top = 38 + Math.floor(k * 10 + vn2(wx / 9, wz / 9, S + 3) * 3); bot = top - Math.floor(k * 22) - 2; } }
    for (let y = 0; y < WH; y++) d[I(x, y, z)] = (top >= 0 && y <= top && y >= bot) ? 1180 : 0;
    // Obsidiansäulen im Ring um die Mitte
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, px = Math.round(Math.cos(a) * 40), pz = Math.round(Math.sin(a) * 40), pr = 2 + (i % 3), ph = 58 + (i * 7) % 18;
      if (Math.hypot(wx - px, wz - pz) <= pr) { for (let y = 30; y <= ph; y++) d[I(x, y, z)] = 46; if (Math.round(wx) === px && Math.round(wz) === pz) d[I(x, ph + 1, z)] = 88; } }
  }
}
// End: Himmel, Regen, Spawns
const _usky2 = updateSky; updateSky = function () { _usky2(); if (dimKind(camera.position.x) === 'end') { tmpD.setRGB(.08, .05, .12); scene.background = tmpD; UNI.fogColor.value.copy(tmpD); scene.fog.color.copy(tmpD); UNI.uDay.value = .15; UNI.uMin.value = .42; amb.intensity = .8; sunL.intensity = .15; sunM.visible = moonM.visible = false; stars.visible = true; } };
const _rt = rainTop; rainTop = function (x, z) { const k = dimKind(x); if (k === 'nether' || k === 'end' || (k === 'random' && !dimParams(dimIdx(x)).rainy)) return WH; return _rt(x, z); };
const _ph = pickHostile; pickHostile = function (x, y, z) { if (dimKind(x) === 'end') return MOBT.enderman ? 'enderman' : 'zombie'; const t = _ph(x, y, z); if (dimKind(x) === 'overworld' && MOBT.enderman && Math.random() < .05) return 'enderman'; return t; };
