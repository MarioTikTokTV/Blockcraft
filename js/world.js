// ===================== Blöcke =====================
const BD = [];
const FACE_TEX = (t) => typeof t === 'string' ? [t, t, t, t, t, t] : [t.s, t.s, t.b || t.t, t.t, t.s, t.s];
function blk(id, name, tex, o) { BD[id] = Object.assign({ id, name, tex: tex ? FACE_TEX(tex).map(n => T[n]) : null, front: null, shape: 'cube', opaque: true, solid: true, hard: 1, tool: null, tier: 0, drop: id, snd: 'stone', cullSelf: false }, o || {}); }
blk(0, 'Luft', null, { opaque: false, solid: false, shape: 'air', hard: Infinity });
blk(1, 'Grasblock', { t: 'grass_top', b: 'dirt', s: 'grass_side' }, { hard: .6, tool: 'shovel', snd: 'grass', drop: 2 });
blk(2, 'Erde', 'dirt', { hard: .5, tool: 'shovel', snd: 'dirt' });
blk(3, 'Stein', 'stone', { hard: 1.5, tool: 'pick', tier: 1, drop: 4 });
blk(4, 'Bruchstein', 'cobble', { hard: 2, tool: 'pick', tier: 1 });
blk(5, 'Sand', 'sand', { hard: .5, tool: 'shovel', snd: 'sand' });
blk(6, 'Kies', 'gravel', { hard: .6, tool: 'shovel', snd: 'gravel', drop: () => Math.random() < .15 ? 105 : 6 });
blk(7, 'Eichenstamm', { t: 'oak_log_top', s: 'oak_log' }, { hard: 2, tool: 'axe', snd: 'wood' });
blk(8, 'Eichenholzbretter', 'oak_planks', { hard: 2, tool: 'axe', snd: 'wood' });
blk(9, 'Eichenlaub', 'oak_leaves', { hard: .2, opaque: false, cullSelf: true, snd: 'grass', leaves: true, drop: () => Math.random() < .07 ? 143 : (Math.random() < .05 ? 100 : 0) });
blk(10, 'Birkenstamm', { t: 'birch_log_top', s: 'birch_log' }, { hard: 2, tool: 'axe', snd: 'wood' });
blk(11, 'Birkenholzbretter', 'birch_planks', { hard: 2, tool: 'axe', snd: 'wood' });
blk(12, 'Birkenlaub', 'birch_leaves', { hard: .2, opaque: false, cullSelf: true, snd: 'grass', leaves: true, drop: () => Math.random() < .05 ? 100 : 0 });
blk(13, 'Glas', 'glass', { hard: .3, opaque: false, cullSelf: true, snd: 'glass' });
blk(14, 'Glasscheibe', 'glass', { hard: .3, opaque: false, shape: 'pane', snd: 'glass' });
blk(15, 'Werkbank', { t: 'ct_top', b: 'oak_planks', s: 'ct_side' }, { hard: 2.5, tool: 'axe', snd: 'wood', use: 'table' });
blk(16, 'Ofen', { t: 'furnace_top', s: 'furnace_side' }, { hard: 3.5, tool: 'pick', tier: 1, use: 'furnace', oriented: true });
blk(17, 'Steinkohleerz', 'coal_ore', { hard: 3, tool: 'pick', tier: 1, drop: 101 });
blk(18, 'Eisenerz', 'iron_ore', { hard: 3, tool: 'pick', tier: 2 });
blk(19, 'Golderz', 'gold_ore', { hard: 3, tool: 'pick', tier: 3 });
blk(20, 'Diamanterz', 'diamond_ore', { hard: 3, tool: 'pick', tier: 3, drop: 104 });
blk(21, 'Grundgestein', 'bedrock', { hard: Infinity });
blk(22, 'Wasser', 'water', { opaque: false, solid: false, shape: 'water', hard: Infinity });
blk(23, 'Bett', { t: 'bed_top', b: 'oak_planks', s: 'bed_side' }, { hard: .2, opaque: false, shape: 'bed', snd: 'wool', use: 'bed' });
blk(24, 'Tür', 'door_bottom', { hard: 3, tool: 'axe', opaque: false, shape: 'door', snd: 'wood', use: 'door' });
blk(25, 'Tür (oben)', 'door_top', { hard: 3, tool: 'axe', opaque: false, shape: 'door', snd: 'wood', use: 'door', drop: 24 });
blk(26, 'Falltür', 'trapdoor', { hard: 3, tool: 'axe', opaque: false, shape: 'trapdoor', snd: 'wood', use: 'trapdoor' });
blk(27, 'Fackel', 'torch', { hard: 0, opaque: false, solid: false, shape: 'torch', snd: 'wood' });
blk(28, 'Steinziegel', 'stone_bricks', { hard: 1.5, tool: 'pick', tier: 1 });
blk(29, 'Ziegelsteine', 'bricks', { hard: 2, tool: 'pick', tier: 1 });
blk(30, 'Wolle', 'wool', { hard: .8, snd: 'wool' });
blk(31, 'Sandstein', { t: 'sandstone_top', s: 'sandstone_side' }, { hard: .8, tool: 'pick', tier: 1 });
blk(32, 'Schneeblock', 'snow', { hard: .2, tool: 'shovel', snd: 'snow' });
blk(33, 'Ton', 'clay', { hard: .6, tool: 'shovel', snd: 'dirt', drop: 106, dropN: 4 });
blk(34, 'Eisenblock', 'iron_block', { hard: 5, tool: 'pick', tier: 2 });
blk(35, 'Goldblock', 'gold_block', { hard: 3, tool: 'pick', tier: 3 });
blk(36, 'Diamantblock', 'diamond_block', { hard: 5, tool: 'pick', tier: 3 });
blk(37, 'Verschneites Gras', { t: 'snow', b: 'dirt', s: 'snow_side' }, { hard: .6, tool: 'shovel', snd: 'snow', drop: 2 });
blk(38, 'Befehlsblock', { t: 'cmd_front', b: 'cmd_side', s: 'cmd_side' }, { hard: Infinity, use: 'cmd', snd: 'stone', drop: 0 });
blk(39, 'Knopf', 'smooth_stone', { hard: .5, opaque: false, solid: false, shape: 'button', use: 'button' });
blk(40, 'Druckplatte', 'smooth_stone', { hard: .5, tool: 'pick', opaque: false, solid: false, shape: 'plate' });
blk(41, 'Erzgenerator', { t: 'gen_top', b: 'gen_side', s: 'gen_side' }, { hard: 3.5, tool: 'pick', tier: 1, use: 'gen' });
blk(42, 'Eichensetzling', 'sap_oak', { hard: 0, opaque: false, solid: false, shape: 'cross', snd: 'grass', plant: true });
blk(43, 'Birkensetzling', 'sap_birch', { hard: 0, opaque: false, solid: false, shape: 'cross', snd: 'grass', plant: true });
BD[9].drop = () => { const r = Math.random(); return r < .07 ? 143 : r < .19 ? 42 : r < .24 ? 100 : 0; };
BD[12].drop = () => { const r = Math.random(); return r < .12 ? 43 : r < .17 ? 100 : 0; };
BD[16].front = T.furnace_front; BD[16].frontOn = T.furnace_on;

// ===================== Items =====================
const IT = {};
function itm(id, name, ic, o) { IT[id] = Object.assign({ id, name, icon: ic, stack: 64 }, o || {}); }
for (const b of BD) {
  if (!b || b.id === 0 || b.id === 22 || b.id === 25) continue;
  const t = b.tex; let ic;
  if (['pane', 'torch', 'trapdoor', 'cross', 'button', 'plate'].includes(b.shape)) ic = isoIcon(t[0], 0, 0, true);
  else if (b.shape === 'door') ic = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(tileCanvas(T.door_top), 0, 0, 32, 32, 16, 2, 30, 30); g.drawImage(tileCanvas(T.door_bottom), 0, 0, 32, 32, 16, 32, 30, 30); return c; })();
  else ic = isoIcon(t[3], b.id === 16 ? b.front : t[5], t[1]);
  itm(b.id, b.name, ic, { block: b.id });
}
itm(100, 'Stock', ICON.stick, { fuel: 2.5 }); itm(101, 'Kohle', ICON.coal, { fuel: 40 });
itm(102, 'Eisenbarren', ICON.ingot([228, 228, 228])); itm(103, 'Goldbarren', ICON.ingot([250, 212, 60])); itm(104, 'Diamant', ICON.gem);
itm(105, 'Feuerstein', ICON.flint); itm(106, 'Tonklumpen', ICON.clayball); itm(107, 'Ziegel', ICON.brick);
const TIERS = [['Holz', 'wood', 1, 2, 59, 0], ['Stein', 'stone', 2, 4, 131, 1], ['Eisen', 'iron', 3, 6, 250, 2], ['Diamant', 'diamond', 4, 8, 1561, 3]];
const TOOLDEF = [['spitzhacke', 'pick', 110, 1], ['schwert', 'sword', 114, 3], ['axt', 'axe', 118, 2.5], ['schaufel', 'shovel', 122, 1.5]];
for (const [suf, type, base, dmgB] of TOOLDEF) TIERS.forEach(([nm, mat, tier, speed, dur, i]) => {
  const ic = icon(g => tools[type](g, MAT[mat]));
  itm(base + i, nm + suf, ic, { stack: 1, tool: { type, tier, speed, dur, dmg: Math.round(dmgB + tier + (type === 'sword' ? 1 : 0)) }, fuel: mat === 'wood' ? 5 : 0 });
});
itm(126, 'Bogen', ICON.bow, { stack: 1, bow: true, tool: { type: 'bow', tier: 0, speed: 1, dur: 384, dmg: 1 } }); itm(127, 'Pfeil', ICON.arrow);
itm(130, 'Knochen', ICON.bone); itm(131, 'Faden', ICON.string); itm(132, 'Feder', ICON.feather); itm(133, 'Leder', ICON.leather);
itm(134, 'Verrottetes Fleisch', ICON.flesh, { food: 4, sat: .8, bad: true });
itm(135, 'Rohes Schweinefleisch', ICON.pork, { food: 3, sat: 1.8 }); itm(136, 'Gebratenes Schweinefleisch', ICON.porkC, { food: 8, sat: 12.8 });
itm(137, 'Rohes Rindfleisch', ICON.beef, { food: 3, sat: 1.8 }); itm(138, 'Steak', ICON.steak, { food: 8, sat: 12.8 });
itm(139, 'Rohes Hammelfleisch', ICON.mutton, { food: 2, sat: 1.2 }); itm(140, 'Gebratenes Hammelfleisch', ICON.muttonC, { food: 6, sat: 9.6 });
itm(141, 'Rohes Hühnchen', ICON.chicken, { food: 2, sat: 1.2 }); itm(142, 'Gebratenes Hühnchen', ICON.chickenC, { food: 6, sat: 7.2 });
itm(143, 'Apfel', ICON.apple, { food: 4, sat: 2.4 });
[7, 10].forEach(i => IT[i].fuel = 7.5); [8, 11, 15, 26, 24].forEach(i => IT[i].fuel = 7.5);
const SMELT = { 4: 3, 5: 13, 18: 102, 19: 103, 106: 107, 7: 101, 10: 101, 135: 136, 137: 138, 139: 140, 141: 142, 33: 107 };
for (const k in SMELT) IT[k].smelt = SMELT[k];
const ICONURL = {}; for (const k in IT) ICONURL[k] = IT[k].icon.toDataURL();
// Schlüsselwörter für Befehle (/give eichenstamm 5)
const ITKEY = {};
function keyOf(n) { return n.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[()]/g, '').trim().replace(/[\s-]+/g, '_'); }
function indexItem(id) { IT[id].key = keyOf(IT[id].name); ITKEY[IT[id].key] = +id; }
for (const k in IT) indexItem(k);
Object.entries({ grass: 1, dirt: 2, stone: 3, cobblestone: 4, sand: 5, gravel: 6, oak_log: 7, log: 7, oak_planks: 8, planks: 8, wood: 8, leaves: 9, glass: 13, glass_pane: 14, crafting_table: 15, furnace: 16, coal_ore: 17, iron_ore: 18, gold_ore: 19, diamond_ore: 20, bedrock: 21, bed: 23, door: 24, trapdoor: 26, torch: 27, stone_bricks: 28, bricks: 29, wool: 30, sandstone: 31, snow: 32, clay: 33, iron_block: 34, gold_block: 35, diamond_block: 36, command_block: 38, button: 39, pressure_plate: 40, ore_generator: 41, generator: 41, oak_sapling: 42, sapling: 42, birch_sapling: 43, stick: 100, coal: 101, iron_ingot: 102, iron: 102, gold_ingot: 103, gold: 103, diamond: 104, flint: 105, bow: 126, arrow: 127, bone: 130, string: 131, feather: 132, leather: 133, steak: 138, apple: 143, diamond_sword: 117, diamond_pickaxe: 113, iron_sword: 116, iron_pickaxe: 112 }).forEach(([k, v]) => ITKEY[k] = v);

// ===================== Rezepte =====================
const PL = [8, 11], LOG = [7, 10];
const RC = [];
function rec(p, k, out, n = 1) { RC.push({ p, k, out, n }); }
rec(['L'], { L: [7] }, 8, 4); rec(['L'], { L: [10] }, 11, 4);
rec(['P', 'P'], { P: PL }, 100, 4);
rec(['PP', 'PP'], { P: PL }, 15);
rec(['CCC', 'C C', 'CCC'], { C: [4] }, 16);
const TM = [[PL, 0], [[4], 1], [[102], 2], [[104], 3]];
for (const [m, i] of TM) {
  rec(['XXX', ' | ', ' | '], { X: m, '|': [100] }, 110 + i);
  rec(['X', 'X', '|'], { X: m, '|': [100] }, 114 + i);
  rec(['XX', 'X|', ' |'], { X: m, '|': [100] }, 118 + i);
  rec(['X', '|', '|'], { X: m, '|': [100] }, 122 + i);
}
rec(['c', '|'], { c: [101], '|': [100] }, 27, 4);
rec(['GGG', 'GGG'], { G: [13] }, 14, 16);
rec(['PP', 'PP', 'PP'], { P: PL }, 24, 3);
rec(['PPP', 'PPP'], { P: PL }, 26, 2);
rec(['WWW', 'PPP'], { W: [30], P: PL }, 23);
rec([' |S', '| S', ' |S'], { '|': [100], S: [131] }, 126);
rec(['F', '|', 'f'], { F: [105], '|': [100], f: [132] }, 127, 4);
rec(['SS', 'SS'], { S: [3] }, 28, 4);
rec(['BB', 'BB'], { B: [107] }, 29);
rec(['ss', 'ss'], { s: [131] }, 30);
rec(['ss', 'ss'], { s: [5] }, 31);
rec(['CC', 'CC'], { C: [106] }, 33);
rec(['III', 'III', 'III'], { I: [102] }, 34); rec(['I'], { I: [34] }, 102, 9);
rec(['III', 'III', 'III'], { I: [103] }, 35); rec(['I'], { I: [35] }, 103, 9);
rec(['III', 'III', 'III'], { I: [104] }, 36); rec(['I'], { I: [36] }, 104, 9);
rec(['S'], { S: [3] }, 39); rec(['SS'], { S: [3] }, 40); rec(['CCC', 'CIC', 'CCC'], { C: [4], I: [102] }, 41);
function matchRecipe(grid, w) {
  let x0 = 9, y0 = 9, x1 = -1, y1 = -1;
  for (let i = 0; i < grid.length; i++) if (grid[i]) { const x = i % w, y = (i / w) | 0; x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  if (x1 < 0) return null; const gw = x1 - x0 + 1, gh = y1 - y0 + 1;
  for (const r of RC) {
    if (r.p.length !== gh || r.p[0].length !== gw) continue;
    for (const mir of [false, true]) {
      let ok = true;
      for (let y = 0; y < gh && ok; y++) for (let x = 0; x < gw && ok; x++) {
        const ch = r.p[y][mir ? gw - 1 - x : x]; const s = grid[(y + y0) * w + x + x0];
        if (ch === ' ') { if (s) ok = false; } else if (!s || !r.k[ch].includes(s.id)) ok = false;
      }
      if (ok) return r;
    }
  }
  return null;
}

// ===================== Welt =====================
const CH = 16, WH = 80, SEA = 26;
let WTYPE = 'normal';
let SEED = 1337;
const chunks = new Map(); const META = new Map(); const MODS = new Map(); const TORCHES = new (class extends Map { // Lichtquellen mit Chunk-Index (schnell auch bei Lavaseen)
  constructor() { super(); this.idx = new Map(); }
  _c(k) { const i = k.indexOf(','), j = k.lastIndexOf(','); return ((+k.slice(0, i)) >> 4) + ',' + ((+k.slice(j + 1)) >> 4); }
  set(k, v) { if (!this.idx) return super.set(k, v); if (!super.has(k)) { const c = this._c(k); let s = this.idx.get(c); if (!s) this.idx.set(c, s = new Set()); s.add(k); } return super.set(k, v); }
  delete(k) { if (super.has(k)) { const s = this.idx.get(this._c(k)); if (s) s.delete(k); } return super.delete(k); }
  clear() { super.clear(); if (this.idx) this.idx.clear(); }
  *near(x0, z0, w) { for (let cx = x0 >> 4; cx <= (x0 + w) >> 4; cx++) for (let cz = z0 >> 4; cz <= (z0 + w) >> 4; cz++) { const s = this.idx.get(cx + ',' + cz); if (s) for (const k of s) yield [k, super.get(k)]; } }
})(); // Lichtquellen: key -> [Helligkeit, Reichweite]
function lightOf(id) { const l = BD[id] && BD[id].light; return Array.isArray(l) ? l : [1, 10]; }
const ck = (cx, cz) => cx + ',' + cz;
const pk = (x, y, z) => x + ',' + y + ',' + z;
function biomeT(x, z) { return fbm2(x / 260, z / 260, 2, SEED + 99); }
function heightAt(x, z) {
  const t = biomeT(x, z); const des = clamp((.42 - t) / .08, 0, 1);
  let h = 31 + (fbm2(x / 70, z / 70, 4, SEED) - .5) * 28 + Math.max(0, fbm2(x / 160, z / 160, 3, SEED + 7) - .55) * 80;
  h = h * (1 - des) + (31 + (h - 31) * .35) * des;
  return Math.floor(clamp(h, 6, WH - 12));
}
function genChunk(cx, cz) {
  const d = new Uint16Array(CH * CH * WH); const X = cx * CH, Z = cz * CH;
  const I = (x, y, z) => (y * CH + z) * CH + x;
  const DK = typeof dimIdx === 'function' ? dimIdx(X) : 0;
  if (DK !== 0) dimGen(d, X, Z, I, DK);
  else if (WTYPE !== 'sky') {
  for (let z = 0; z < CH; z++) for (let x = 0; x < CH; x++) {
    const wx = X + x, wz = Z + z, h = heightAt(wx, wz), t = biomeT(wx, wz);
    const bio = t < .42 ? 1 : t > .62 ? 2 : 0;
    for (let y = 0; y <= Math.max(h, SEA); y++) {
      let id = 0;
      if (y === 0 || (y < 3 && hsh(wx, y, wz, SEED) < .5)) id = 21;
      else if (y < h - 3) id = (bio === 1 && y > h - 8) ? 31 : 3;
      else if (y < h) id = bio === 1 || h <= SEA + 1 ? 5 : 2;
      else if (y === h) { if (h <= SEA + 1) id = h < SEA - 2 && hsh(wx, 1, wz, SEED + 2) < .15 ? (hsh(wx >> 2, 0, wz >> 2, SEED + 9) < .5 ? 33 : 6) : 5; else id = bio === 1 ? 5 : bio === 2 ? 37 : 1; }
      else if (y <= SEA) id = 22;
      if (id === 3) {
        const hc = (s) => hsh(wx >> 1, y >> 1, wz >> 1, SEED + s) * .6 + hsh(wx, y, wz, SEED + s + 1) * .4;
        if (y < 15 && hc(40) < .012) id = 20; else if (y < 26 && hc(30) < .016) id = 19; else if (y < 44 && hc(20) < .03) id = 18; else if (y < 56 && hc(10) < .045) id = 17;
      }
      if (id && id !== 21 && id !== 22 && y > 3 && y <= h) {
        const n1 = vn3(wx / 24, y / 13, wz / 24, SEED + 3), n2 = vn3(wx / 24, y / 13, wz / 24, SEED + 4);
        if ((Math.abs(n1 - .5) < .05 && Math.abs(n2 - .5) < .07 && (y < h - 1 || h > SEA + 3)) || (y < h - 7 && vn3(wx / 40, y / 18, wz / 40, SEED + 5) > .8)) id = 0;
      }
      d[I(x, y, z)] = id;
    }
  }
  // Bäume
  for (let tz = Z - 3; tz < Z + CH + 3; tz++) for (let tx = X - 3; tx < X + CH + 3; tx++) {
    const t = biomeT(tx, tz); if (t < .44) continue;
    const dens = .004 + Math.max(0, fbm2(tx / 50, tz / 50, 2, SEED + 21) - .45) * .12;
    if (hsh(tx, 7, tz, SEED + 20) > dens) continue;
    const h = heightAt(tx, tz); if (h <= SEA + 1 || h > WH - 10) continue;
    const birch = hsh(tx, 8, tz, SEED) < .3; const th = 4 + Math.floor(hsh(tx, 9, tz, SEED) * 3) + (birch ? 1 : 0);
    const log = birch ? 10 : 7, lf = birch ? 12 : 9;
    for (let dy = th - 2; dy <= th + 1; dy++) { const r = dy >= th ? 1 : 2; for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
      if (Math.abs(dx) === r && Math.abs(dz) === r && (dy === th + 1 || hsh(tx + dx, dy, tz + dz, SEED + 22) < .5)) continue;
      const lx = tx + dx - X, lz = tz + dz - Z, ly = h + dy; if (lx < 0 || lz < 0 || lx >= CH || lz >= CH) continue;
      if (d[I(lx, ly, lz)] === 0) d[I(lx, ly, lz)] = lf; } }
    const lx = tx - X, lz = tz - Z;
    if (lx >= 0 && lz >= 0 && lx < CH && lz < CH) { if (d[I(lx, h, lz)] !== 1 && d[I(lx, h, lz)] !== 37) continue; d[I(lx, h, lz)] = 2; for (let y = 1; y <= th; y++) d[I(lx, h + y, lz)] = log; }
  }
  }
  const c = { cx, cz, d, mesh: null, wmesh: null, dirty: true, hm: null, spawned: false };
  if (typeof EV !== 'undefined') EV.emit('chunkGenerated', { c, X, Z, I });
  if (DK !== 0) for (let i = 0; i < d.length; i++) { const id = d[i]; if (!id || !BD[id].light) continue; const y = (i / (CH * CH)) | 0; if (id === 83 && (y + 1 >= WH || d[i + CH * CH] === 83 || BD[d[i + CH * CH]].opaque)) continue; TORCHES.set(pk(X + i % CH, y, Z + (((i / CH) | 0) % CH)), lightOf(id)); }
  const m = MODS.get(ck(cx, cz)); if (m) for (const k in m) { d[+k] = m[k]; if (BD[m[k]] && BD[m[k]].light) { const i = +k, x = i % CH, z = ((i / CH) | 0) % CH, y = (i / (CH * CH)) | 0; TORCHES.set(pk(X + x, y, Z + z), lightOf(m[k])); } }
  chunks.set(ck(cx, cz), c); return c;
}
function getChunk(cx, cz) { return chunks.get(ck(cx, cz)) || genChunk(cx, cz); }
function getB(x, y, z) { if (y < 0) return 0; /* unter Höhe 0 ist nur Leere – kein unsichtbarer Boden */ if (y >= WH) return 0; const c = chunks.get(ck(x >> 4, z >> 4)); if (!c) return 0; return c.d[(y * CH + (z & 15)) * CH + (x & 15)]; }
function getM(x, y, z) { return META.get(pk(x, y, z)) || 0; }
function markDirty(x, z) { for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) { const c = chunks.get(ck((x + dx) >> 4, (z + dz) >> 4)); if (c) c.dirty = true; } }
function setB(x, y, z, id, meta) {
  if (y < 0 || y >= WH) return; const c = getChunk(x >> 4, z >> 4); const i = (y * CH + (z & 15)) * CH + (x & 15);
  const old = c.d[i]; c.d[i] = id; const k = ck(c.cx, c.cz); if (!MODS.has(k)) MODS.set(k, {}); MODS.get(k)[i] = id;
  if (meta !== undefined) META.set(pk(x, y, z), meta); else if (!id) META.delete(pk(x, y, z));
  c.hm = null;
  const lit = BD[id] && BD[id].light, olit = BD[old] && BD[old].light; if (lit) TORCHES.set(pk(x, y, z), lightOf(id)); if (olit && !lit) TORCHES.delete(pk(x, y, z));
  const oa = BD[old] ? (BD[old].opaque ? 2 : BD[old].leaves || BD[old].shape === 'water' ? 1 : 0) : 0, na = BD[id] ? (BD[id].opaque ? 2 : BD[id].leaves || BD[id].shape === 'water' ? 1 : 0) : 0;
  if (lit || olit || oa !== na) { for (let dx = -16; dx <= 16; dx += 16) for (let dz = -16; dz <= 16; dz += 16) markDirty(x + dx, z + dz); } else markDirty(x, z);
  worldDirty = true;
}
let worldDirty = false;
function topAt(x, z) {
  const c = chunks.get(ck(x >> 4, z >> 4)); if (!c) return 0;
  if (!c.hm) { c.hm = new Int8Array(256); for (let lz = 0; lz < 16; lz++) for (let lx = 0; lx < 16; lx++) { let y = WH - 1; for (; y > 0; y--) { const b = BD[c.d[(y * CH + lz) * CH + lx]]; if (b.opaque || b.id === 22) break; } c.hm[lz * 16 + lx] = y; } }
  return c.hm[(z & 15) * 16 + (x & 15)];
}
// Kollisionsboxen eines Blocks (in Blockkoordinaten 0..1)
const DOORB = [[0, 0, 13 / 16, 1, 1, 1], [13 / 16, 0, 0, 1, 1, 1], [0, 0, 0, 1, 1, 3 / 16], [0, 0, 0, 3 / 16, 1, 1]];
function shapeBoxes(id, m, x, y, z) {
  const b = BD[id];
  if (b.boxFn) return b.boxFn(m || 0, x, y, z);
  switch (b.shape) {
    case 'cube': return [[0, 0, 0, 1, 1, 1]];
    case 'bed': return [[0, 0, 0, 1, 9 / 16, 1]];
    case 'pane': return (m & 1) ? [[7 / 16, 0, 0, 9 / 16, 1, 1]] : [[0, 0, 7 / 16, 1, 1, 9 / 16]];
    case 'door': return [DOORB[((m & 3) + (m & 4 ? 1 : 0)) % 4]];
    case 'trapdoor': return (m & 4) ? [DOORB[m & 3]] : [[0, 0, 0, 1, 3 / 16, 1]];
    case 'torch': return [[6 / 16, 0, 6 / 16, 10 / 16, 10 / 16, 10 / 16]];
    case 'button': return [[5 / 16, 0, 6 / 16, 11 / 16, (m & 4 ? 1 : 2) / 16, 10 / 16]];
    case 'plate': return [[1 / 16, 0, 1 / 16, 15 / 16, (m & 4 ? .5 : 1) / 16, 15 / 16]];
    case 'cross': return [[.2, 0, .2, .8, .8, .8]];
    case 'model': return b.boxes || [[0, 0, 0, 1, 1, 1]];
  }
  return null;
}
function collBoxes(x, y, z) { const id = getB(x, y, z); if (!BD[id].solid) return null; if (BD[id].collFn) return BD[id].collFn(getM(x, y, z), x, y, z); return shapeBoxes(id, getM(x, y, z), x, y, z); }

// ===================== Mesh-Erzeugung =====================
const FACES = [
  { d: [-1, 0, 0], c: [[0, 1, 0], [0, 0, 0], [0, 1, 1], [0, 0, 1]], sh: .8 },
  { d: [1, 0, 0], c: [[1, 1, 1], [1, 0, 1], [1, 1, 0], [1, 0, 0]], sh: .8 },
  { d: [0, -1, 0], c: [[1, 0, 1], [0, 0, 1], [1, 0, 0], [0, 0, 0]], sh: .5 },
  { d: [0, 1, 0], c: [[0, 1, 1], [1, 1, 1], [0, 1, 0], [1, 1, 0]], sh: 1 },
  { d: [0, 0, -1], c: [[1, 0, 0], [0, 0, 0], [1, 1, 0], [0, 1, 0]], sh: .65 },
  { d: [0, 0, 1], c: [[0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]], sh: .65 }];
const F_OF = [5, 1, 4, 0]; // facing -> Seitenindex
const AOL = [.45, .65, .82, 1];
function texOf(id, f, m) { const b = BD[id]; if (b.texM) return b.texM(m)[f]; if (b.oriented && f === F_OF[m & 3]) return (m & 8) ? b.frontOn : b.front; return b.tex[f]; }
function isOcc(x, y, z) { const b = BD[getB(x, y, z)]; return b.opaque || b.leaves ? 1 : 0; }
function torchLight(x, y, z, list) { let best = 0; for (const t of list) { const d = Math.abs(t[0] - x) + Math.abs(t[1] - y) + Math.abs(t[2] - z); const v = t[3] * (1 - d / t[4]); if (v > best) best = v; } return best; }
// ---------- Lichtausbreitung (wie Minecraft): Himmelslicht + Blocklicht, Stufen 0–15 ----------
// Feste Blöcke stoppen Licht komplett, Laub dämpft um 1, Wasser um 2 zusätzlich pro Block.
const LR = 48, LS = LR * LR; // Rechenbereich: Chunk + 16 Blöcke Rand in jede Richtung
const L_op = new Uint8Array(LS * 80), L_sky = new Uint8Array(LS * 80), L_blk = new Uint8Array(LS * 80), L_q = new Int32Array(LS * 80), L_att = new Uint8Array(4096);
const LCURVE = []; for (let l = 0; l <= 15; l++) LCURVE[l] = l === 0 ? 0 : Math.pow(.8, 15 - l);
function lightLevelOf(s) { return Math.max(1, Math.min(15, Math.round(s[0] * 14))); }
function computeLight(c) {
  const X0 = c.cx * CH - 16, Z0 = c.cz * CH - 16, N = LS * WH;
  for (let i = 0; i < 4096; i++) { const b = BD[i]; L_att[i] = !b ? 0 : (b.opaque ? 255 : b.leaves ? 1 : b.shape === 'water' ? 2 : 0); }
  for (let cz = -1; cz <= 1; cz++) for (let cx = -1; cx <= 1; cx++) {
    const ch = chunks.get(ck(c.cx + cx, c.cz + cz)); const ox = (cx + 1) * 16, oz = (cz + 1) * 16;
    for (let y = 0; y < WH; y++) for (let z = 0; z < 16; z++) { const ri = (y * LR + oz + z) * LR + ox, ci = (y * CH + z) * CH; for (let x = 0; x < 16; x++) L_op[ri + x] = ch ? L_att[ch.d[ci + x]] : 255; }
  }
  L_sky.fill(0, 0, N); L_blk.fill(0, 0, N);
  // Himmelslicht fällt senkrecht nach unten
  for (let z = 0; z < LR; z++) for (let x = 0; x < LR; x++) { let v = 15; for (let y = WH - 1; y >= 0; y--) { const i = (y * LR + z) * LR + x, a = L_op[i]; if (a === 255) break; v -= a; if (v <= 0) break; L_sky[i] = v; } }
  let h = 0, t = 0; const Q = L_q, QN = Q.length;
  const spread = (arr) => {
    while (h !== t) { const i = Q[h]; h = (h + 1) % QN; const v = arr[i]; if (v <= 1) continue; const y = (i / LS) | 0, r = i - y * LS, z = (r / LR) | 0, x = r - z * LR;
      const go = n => { const a = L_op[n]; if (a === 255) return; const nv = v - 1 - a; if (nv > arr[n]) { arr[n] = nv; Q[t] = n; t = (t + 1) % QN; } };
      if (x > 0) go(i - 1); if (x < LR - 1) go(i + 1); if (z > 0) go(i - LR); if (z < LR - 1) go(i + LR); if (y > 0) go(i - LS); if (y < WH - 1) go(i + LS); }
  };
  // Seitlich in Höhlen, unter Überhänge usw.
  for (let i = 0; i < N; i++) { const v = L_sky[i]; if (v < 2) continue; const y = (i / LS) | 0, r = i - y * LS, z = (r / LR) | 0, x = r - z * LR;
    if ((x > 0 && L_sky[i - 1] < v - 1 && L_op[i - 1] !== 255) || (x < LR - 1 && L_sky[i + 1] < v - 1 && L_op[i + 1] !== 255) || (z > 0 && L_sky[i - LR] < v - 1 && L_op[i - LR] !== 255) || (z < LR - 1 && L_sky[i + LR] < v - 1 && L_op[i + LR] !== 255) || (y > 0 && L_sky[i - LS] < v - 1 && L_op[i - LS] !== 255)) { Q[t] = i; t = (t + 1) % QN; } }
  spread(L_sky);
  // Blocklicht von Fackeln, Öfen usw.
  h = t = 0;
  for (const [k, s] of TORCHES.near(X0, Z0, LR)) { const p = k.split(','); const x = +p[0] - X0, y = +p[1], z = +p[2] - Z0; if (x < 0 || z < 0 || x >= LR || z >= LR || y < 0 || y >= WH) continue; const i = (y * LR + z) * LR + x, lv = lightLevelOf(s); if (lv > L_blk[i]) { L_blk[i] = lv; Q[t] = i; t = (t + 1) % QN; } }
  spread(L_blk);
  // eigenes Lichtfeld des Chunks für Spawn-Regeln speichern
  if (!c.light) c.light = new Uint8Array(CH * CH * WH);
  for (let y = 0; y < WH; y++) for (let z = 0; z < 16; z++) for (let x = 0; x < 16; x++) { const ri = (y * LR + z + 16) * LR + x + 16; c.light[(y * CH + z) * CH + x] = (L_sky[ri] << 4) | L_blk[ri]; }
  return { X0, Z0 };
}
function skyL(x, y, z) { const t = topAt(x, z); return y > t ? 1 : clamp(1 - (t - y + 1) * .14, .12, 1); }
function buildChunk(c) {
  const P = [], U = [], L = [], IX = [], wP = [], wU = [], wL = [], wI = [];
  const X = c.cx * CH, Z = c.cz * CH;
  const { X0, Z0 } = computeLight(c); const tl = [];
  const LT = (x, y, z) => { if (y >= WH) return [1, 0]; if (y < 0) return [0, 0]; const i = (y * LR + z - Z0) * LR + x - X0; return [LCURVE[L_sky[i]], LCURVE[L_blk[i]]]; };
  const uvOf = (t, f, lx, ly, lz) => { const a = FACES[f].d; let u, v; if (a[0]) { u = lz; v = ly; } else if (a[1]) { u = lx; v = lz; } else { u = lx; v = ly; } u = clamp(u, .002, .998); v = clamp(v, .002, .998); return [((t % ATL) + u) / ATL, 1 - (Math.floor(t / ATL) + 1 - v) / ATL]; };
  function quad(arrP, arrU, arrL, arrI, corners, uvs, lights, flip) {
    const n = arrP.length / 3; for (let i = 0; i < 4; i++) { arrP.push(...corners[i]); arrU.push(...uvs[i]); arrL.push(...lights[i]); }
    if (flip) arrI.push(n, n + 1, n + 3, n, n + 3, n + 2); else arrI.push(n, n + 1, n + 2, n + 2, n + 1, n + 3);
  }
  function box(x, y, z, bx, t6, sky, tor, cull) {
    for (let f = 0; f < 6; f++) {
      if (cull && cull[f]) continue; const F = FACES[f]; const cs = [], uv = [], li = [];
      for (const cp of F.c) { const lx = cp[0] ? bx[3] : bx[0], ly = cp[1] ? bx[4] : bx[1], lz = cp[2] ? bx[5] : bx[2]; cs.push([x + lx, y + ly, z + lz]); uv.push(uvOf(t6[f], f, lx, ly, lz)); li.push([F.sh, sky, tor]); }
      quad(P, U, L, IX, cs, uv, li, false);
    }
  }
  for (let y = 0; y < WH; y++) for (let lz = 0; lz < CH; lz++) for (let lx = 0; lx < CH; lx++) {
    const id = c.d[(y * CH + lz) * CH + lx]; if (!id) continue; const b = BD[id]; if (!b || b.model) continue; const x = X + lx, z = Z + lz;
    if (b.shape === 'cube') {
      const m = b.oriented || b.metaTex || b.texM ? getM(x, y, z) : 0;
      for (let f = 0; f < 6; f++) {
        const F = FACES[f], d = F.d; const nx = x + d[0], ny = y + d[1], nz = z + d[2]; const nid = getB(nx, ny, nz); const nb = BD[nid];
        if (nb.opaque || (b.cullSelf && nid === id)) continue;
        const t = texOf(id, f, m); const cs = [], uv = [], li = [], ao = [];
        const [sky, tor] = LT(nx, ny, nz);
        for (const cp of F.c) {
          const s = [0, 1, 2].filter(a => !d[a]); const o1 = [0, 0, 0], o2 = [0, 0, 0]; o1[s[0]] = cp[s[0]] ? 1 : -1; o2[s[1]] = cp[s[1]] ? 1 : -1;
          const s1 = isOcc(nx + o1[0], ny + o1[1], nz + o1[2]), s2 = isOcc(nx + o2[0], ny + o2[1], nz + o2[2]), cc = isOcc(nx + o1[0] + o2[0], ny + o1[1] + o2[1], nz + o1[2] + o2[2]);
          const a = s1 && s2 ? 0 : 3 - (s1 + s2 + cc); ao.push(a);
          cs.push([x + cp[0], y + cp[1], z + cp[2]]); uv.push(uvOf(t, f, cp[0], cp[1], cp[2])); li.push([F.sh * AOL[a], sky, tor]);
        }
        quad(P, U, L, IX, cs, uv, li, ao[0] + ao[3] > ao[1] + ao[2]);
      }
    } else if (b.shape === 'water') {
      // Flüssigkeit wie in Minecraft: Höhe je Ecke = gewichteter Mittelwert der 4 angrenzenden Blöcke -> schräge Oberfläche
      const fh = (xx, yy, zz) => { if (getB(xx, yy, zz) !== id) return -1; if (getB(xx, yy + 1, zz) === id) return 1; const mm = getM(xx, yy, zz); if (mm & 8) return .89; const lv = mm & 7; return lv === 0 ? .89 : .89 * (8 - lv) / 8; };
      const ch = (cx, cz) => { let s = 0, n = 0; for (let dz = -1; dz <= 0; dz++) for (let dx = -1; dx <= 0; dx++) { const bx = cx + dx, bz = cz + dz; if (getB(bx, y + 1, bz) === id) return 1; const t = getB(bx, y, bz);
          if (t === id) { const hh = fh(bx, y, bz); const src = !(getM(bx, y, bz) & 7) && !(getM(bx, y, bz) & 8); const wgt = src || hh >= .8 ? 10 : 1; s += hh * wgt; n += wgt; } else if (!BD[t].solid) n += 1; }
        return n ? s / n : .89; };
      const H = [ch(x, z), ch(x + 1, z), ch(x, z + 1), ch(x + 1, z + 1)]; // (0,0) (1,0) (0,1) (1,1)
      const hAt = (cx, cz) => H[cx + cz * 2];
      const isL = id !== 22; const [sky, tor0] = LT(x, y, z); const tor = isL ? 1 : tor0;
      const still = isL ? T.lava : T.water, flow = isL ? T.lava_flow : T.water_flow;
      const AP = isL ? P : wP, AU = isL ? U : wU, AL = isL ? L : wL, AI = isL ? IX : wI;
      const gx = (H[1] + H[3]) - (H[0] + H[2]), gz = (H[2] + H[3]) - (H[0] + H[1]); const sloped = Math.abs(gx) + Math.abs(gz) > .02;
      // Fließrichtung = bergab; die Textur läuft entlang dieser Richtung
      const dir = !sloped ? -1 : Math.abs(gx) > Math.abs(gz) ? (gx < 0 ? 0 : 1) : (gz < 0 ? 2 : 3);
      const topUV = (lx, lz) => { const tt = dir < 0 ? still : flow; let u, v; if (dir === 0) { u = lz; v = 1 - lx; } else if (dir === 1) { u = 1 - lz; v = lx; } else if (dir === 2) { u = lx; v = 1 - lz; } else if (dir === 3) { u = 1 - lx; v = lz; } else { u = lx; v = lz; }
        u = clamp(u, .002, .998); v = clamp(v, .002, .998); return [((tt % ATL) + u) / ATL, 1 - (Math.floor(tt / ATL) + 1 - v) / ATL]; };
      for (let f = 0; f < 6; f++) {
        const F = FACES[f], d = F.d; const nx = x + d[0], ny = y + d[1], nz = z + d[2]; const nid = getB(nx, ny, nz);
        if (f === 3) { if (nid === id) continue; const cs = [], uv = [], li = []; for (const cp of F.c) { cs.push([x + cp[0], y + hAt(cp[0], cp[2]), z + cp[2]]); uv.push(topUV(cp[0], cp[2])); li.push([F.sh, sky, tor]); } quad(AP, AU, AL, AI, cs, uv, li, false); continue; }
        if (f === 2) { if (nid === id || BD[nid].opaque) continue; const cs = [], uv = [], li = []; for (const cp of F.c) { cs.push([x + cp[0], y, z + cp[2]]); uv.push(uvOf(still, f, cp[0], 0, cp[2])); li.push([F.sh, sky, tor]); } quad(AP, AU, AL, AI, cs, uv, li, false); continue; }
        if (BD[nid].opaque) continue; let lo = 0;
        if (nid === id) { const nh = fh(nx, ny, nz); lo = nh; let hi = 0; for (const cp of F.c) if (cp[1]) hi = Math.max(hi, hAt(cp[0], cp[2])); if (nh >= hi - .01) continue; }
        const cs = [], uv = [], li = [];
        for (const cp of F.c) { const ly = cp[1] ? hAt(cp[0], cp[2]) : lo; cs.push([x + cp[0], y + ly, z + cp[2]]); uv.push(uvOf(flow, f, cp[0], ly, cp[2])); li.push([F.sh, sky, tor]); }
        quad(AP, AU, AL, AI, cs, uv, li, false);
      }
    } else {
      const m = getM(x, y, z); const [sky, tor] = LT(x, y, z);
      if (b.shape === 'cross') { const t = b.texFor ? b.texFor(m) : b.tex[0], u0 = (t % ATL) / ATL + .001, u1 = (t % ATL + 1) / ATL - .001, v0 = 1 - (Math.floor(t / ATL) + 1) / ATL + .001, v1 = 1 - Math.floor(t / ATL) / ATL - .001;
        const Lt = [1, sky, tor]; for (const [ax, az, bx2, bz2] of [[.15, .15, .85, .85], [.85, .15, .15, .85]]) { const cs = [[x + ax, y, z + az], [x + bx2, y, z + bz2], [x + ax, y + .9, z + az], [x + bx2, y + .9, z + bz2]]; const uv = [[u0, v0], [u1, v0], [u0, v1], [u1, v1]]; quad(P, U, L, IX, cs, uv, [Lt, Lt, Lt, Lt], false); quad(P, U, L, IX, [cs[1], cs[0], cs[3], cs[2]], [uv[1], uv[0], uv[3], uv[2]], [Lt, Lt, Lt, Lt], false); } }
      else if (b.shape === 'torch') box(x, y, z, [7 / 16, 0, 7 / 16, 9 / 16, 10 / 16, 9 / 16], b.tex, sky, Math.max(tor, 1));
      else for (const bx of shapeBoxes(id, m, x, y, z)) {
        let t6 = b.texM ? b.texM(m, bx) : b.tex;
        if (b.shape === 'bed') t6 = [T.bed_side, T.bed_side, T.oak_planks, T.bed_top, T.bed_side, T.bed_side];
        const cull = b.shape === 'pane' || b.shape === 'door' ? null : null;
        box(x, y, z, bx, t6, sky, tor, cull);
      }
    }
  }
  const mk = (p, u, l, i) => { if (!i.length) return null; for (let q = 0; q < p.length; q += 3) { p[q] -= X; p[q + 2] -= Z; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setAttribute('light', new THREE.Float32BufferAttribute(l, 3)); g.setIndex(i); g.computeBoundingSphere(); return g; };
  return [mk(P, U, L, IX), mk(wP, wU, wL, wI)];
}
