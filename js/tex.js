// ===================== Hilfen, Rauschen =====================
const TS = 32, ATL = 16; // Kachelgröße 32x32, Atlas 16x16 Kacheln
function hsh(x, y, z, s) { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 1440662683) + Math.imul(s | 0, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
function sm(t) { return t * t * (3 - 2 * t); }
function vn2(x, z, s) { const xi = Math.floor(x), zi = Math.floor(z), u = sm(x - xi), v = sm(z - zi); const a = hsh(xi, 0, zi, s), b = hsh(xi + 1, 0, zi, s), c = hsh(xi, 0, zi + 1, s), d = hsh(xi + 1, 0, zi + 1, s); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
function vn3(x, y, z, s) { const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), u = sm(x - xi), v = sm(y - yi), w = sm(z - zi); const L = (a, b, t) => a + (b - a) * t; const g = (i, j, k) => hsh(xi + i, yi + j, zi + k, s); return L(L(L(g(0, 0, 0), g(1, 0, 0), u), L(g(0, 1, 0), g(1, 1, 0), u), v), L(L(g(0, 0, 1), g(1, 0, 1), u), L(g(0, 1, 1), g(1, 1, 1), u), v), w); }
function fbm2(x, z, o, s) { let t = 0, a = 1, n = 0, f = 1; for (let i = 0; i < o; i++) { t += vn2(x * f, z * f, s + i * 31) * a; n += a; a *= .5; f *= 2; } return t / n; }
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

// ===================== Texturen (prozedural, 32x32) =====================
const atlas = document.createElement('canvas'); atlas.width = atlas.height = TS * ATL;
const actx = atlas.getContext('2d');
const T = {}; let tileN = 0; const tileAvg = [];
function paint(name, fn) {
  const id = tileN++; const img = actx.createImageData(TS, TS); let ar = 0, ag = 0, ab = 0, an = 0;
  for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) {
    const c = fn(x, y); const i = (y * TS + x) * 4;
    img.data[i] = clamp(c[0], 0, 255); img.data[i + 1] = clamp(c[1], 0, 255); img.data[i + 2] = clamp(c[2], 0, 255); img.data[i + 3] = c[3] === undefined ? 255 : c[3];
    if ((c[3] === undefined ? 255 : c[3]) > 100) { ar += c[0]; ag += c[1]; ab += c[2]; an++; }
  }
  actx.putImageData(img, (id % ATL) * TS, Math.floor(id / ATL) * TS);
  tileAvg[id] = an ? [ar / an / 255, ag / an / 255, ab / an / 255] : [1, 1, 1];
  T[name] = id; return id;
}
const sc = (c, k) => [c[0] * k, c[1] * k, c[2] * k, c[3]];
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
function grain(x, y, s) { return hsh(x, y, 0, s) * .55 + hsh(x >> 1, y >> 1, 0, s + 1) * .45; }
function noisy(base, amt, s) { return (x, y) => sc(base, 1 - amt / 2 + grain(x, y, s) * amt); }
// Voronoi für Bruchstein/Kies
function voro(n, s) {
  const p = []; for (let i = 0; i < n; i++) p.push([hsh(i, 1, 0, s) * TS, hsh(i, 2, 0, s) * TS]);
  return (x, y) => { let d1 = 1e9, d2 = 1e9, id = 0; for (let i = 0; i < n; i++) for (let ox = -1; ox <= 1; ox++) for (let oy = -1; oy <= 1; oy++) { const dx = x - p[i][0] - ox * TS, dy = y - p[i][1] - oy * TS, d = Math.sqrt(dx * dx + dy * dy); if (d < d1) { d2 = d1; d1 = d; id = i; } else if (d < d2) d2 = d; } return [d1, d2, id]; };
}
const DIRT = [134, 96, 67], STONE = [128, 128, 128], OAK = [168, 135, 82], BIRCH = [206, 188, 132];
const fDirt = noisy(DIRT, .45, 3);
const fStone = (x, y) => { const g = grain(x, y, 7); const st = vn2(x / 6, y / 3, 9) > .72 ? .82 : 1; return sc(STONE, (.82 + g * .3) * st); };
function planks(base, s) {
  return (x, y) => { const row = y >> 3; const seamX = (row * 13 + 5) % 32; let k = .85 + grain(x, (y >> 1) * 7, s) * .2 + Math.sin(x * .6 + row * 2) * .03; if (y % 8 === 7) k = .62; if (x === seamX) k = .66; return sc(base, k); };
}
function ore(col, s, n) {
  const pts = []; for (let i = 0; i < n; i++) pts.push([3 + hsh(i, 5, 0, s) * 26, 3 + hsh(i, 6, 0, s) * 26]);
  return (x, y) => { for (const p of pts) { const d = Math.hypot(x - p[0], y - p[1]); if (d < 2.3 + hsh(x, y, 9, s) * .8) { const hl = (x < p[0] && y < p[1]) ? 1.25 : .9; return sc(col, hl * (.9 + grain(x, y, s) * .2)); } if (d < 3.2) return sc(fStone(x, y), .7); } return fStone(x, y); };
}
function bark(base, s) { return (x, y) => { const st = hsh(x, 0, 0, s); let k = .8 + grain(x, y >> 2, s) * .25; if (st < .25) k *= .7; return sc(base, k); }; }
function logTop(ring, barkc) { return (x, y) => { if (x < 2 || y < 2 || x > 29 || y > 29) return sc(barkc, .85 + grain(x, y, 4) * .2); const d = Math.hypot(x - 15.5, y - 15.5); return sc(ring, (Math.floor(d / 2.6) % 2 ? .82 : 1) * (.92 + grain(x, y, 5) * .1)); }; }
function leaves(base, s) { return (x, y) => { const g = grain(x, y, s); if (hsh(x >> 1, y >> 1, 3, s) < .14) return [0, 0, 0, 0]; return sc(base, .7 + g * .5); }; }
function bricks(base, mort, h, w, s) { return (x, y) => { const row = Math.floor(y / h); const off = row % 2 ? w / 2 : 0; if (y % h === h - 1 || (x + off) % w === w - 1) return sc(mort, .9 + grain(x, y, s) * .15); return sc(base, .85 + grain(x, y, s) * .25); }; }
function metal(base, s) { return (x, y) => { let k = .9 + grain(x, y, s) * .12; if (x < 2 || y < 2) k = 1.25; if (x > 29 || y > 29) k = .7; if ((x + y) % 11 === 0 && x > 3 && y > 3) k += .12; return sc(base, k); }; }

paint('grass_top', (x, y) => sc([96, 160, 56], .78 + grain(x, y, 11) * .38));
paint('grass_side', (x, y) => { const lim = 5 + Math.floor(hsh(x, 0, 0, 12) * 4); if (y < lim) return sc([96, 160, 56], .72 + grain(x, y, 11) * .34); return fDirt(x, y); });
paint('dirt', fDirt);
paint('stone', fStone);
const vC = voro(11, 21);
paint('cobble', (x, y) => { const [d1, d2, id] = vC(x, y); const e = d2 - d1; let k = .72 + hsh(id, 0, 0, 22) * .35 + grain(x, y, 23) * .15; if (e < 1.6) k = .42; else if (e < 2.6) k *= .78; return sc(STONE, k); });
paint('sand', noisy([220, 208, 162], .22, 31));
const vG = voro(26, 41);
paint('gravel', (x, y) => { const [d1, d2, id] = vG(x, y); const t = hsh(id, 0, 0, 42); const c = t < .3 ? [150, 140, 135] : t < .6 ? [120, 115, 112] : t < .8 ? [160, 150, 140] : [100, 92, 88]; return sc(c, (d2 - d1 < 1.2 ? .6 : 1) * (.85 + grain(x, y, 43) * .25)); });
paint('oak_log', bark([104, 82, 52], 51));
paint('oak_log_top', logTop([176, 142, 88], [104, 82, 52]));
paint('oak_planks', planks(OAK, 52));
paint('oak_leaves', leaves([62, 128, 42], 53));
paint('birch_log', (x, y) => { const g = grain(x, y >> 1, 61); if (hsh(x >> 2, y >> 1, 0, 62) < .13) return sc([40, 38, 34], .9 + g * .2); return sc([220, 218, 206], .88 + g * .14); });
paint('birch_log_top', logTop([214, 196, 140], [220, 218, 206]));
paint('birch_planks', planks(BIRCH, 63));
paint('birch_leaves', leaves([110, 156, 64], 64));
paint('glass', (x, y) => { if (x === 0 || y === 0 || x === 31 || y === 31) return [210, 236, 244, 255]; if (x === 1 || y === 1) return [170, 210, 225, 255]; const dg = x + y; if ((dg > 8 && dg < 11) || (dg > 13 && dg < 15) || (x - y > 14 && x - y < 17 && x > 20)) return [240, 250, 255, 255]; return [0, 0, 0, 0]; });
const pl = planks(OAK, 52);
paint('ct_top', (x, y) => { if (x < 2 || y < 2 || x > 29 || y > 29) return sc(OAK, .55); if (x === 15 || x === 16 || y === 15 || y === 16) return sc(OAK, .6); return pl(x, y); });
paint('ct_side', (x, y) => { if (y < 5) return sc(OAK, .55 + grain(x, y, 2) * .1); if ((x > 4 && x < 8 && y > 8 && y < 26) || (x > 2 && x < 11 && y > 8 && y < 12)) return [150, 150, 150]; if (x > 18 && x < 28 && y > 10 && y < 14) return [140, 140, 145]; if (x > 21 && x < 25 && y > 13 && y < 27) return sc(OAK, .5); return pl(x, y); });
const cob = (x, y) => { const [d1, d2, id] = vC(x, y); let k = .72 + hsh(id, 0, 0, 22) * .35; if (d2 - d1 < 1.6) k = .45; return sc(STONE, k); };
paint('furnace_side', (x, y) => (x < 2 || y < 2 || x > 29 || y > 29) ? sc(STONE, .55) : cob(x, y));
paint('furnace_top', (x, y) => (x < 2 || y < 2 || x > 29 || y > 29) ? sc(STONE, .55) : sc(STONE, .85 + grain(x, y, 71) * .2));
paint('furnace_front', (x, y) => { if (x > 7 && x < 24 && y > 15 && y < 27) return (y > 22) ? [40, 30, 25] : [20, 20, 20]; if (x > 6 && x < 25 && y > 14 && y < 28) return sc(STONE, .4); return (x < 2 || y < 2 || x > 29 || y > 29) ? sc(STONE, .55) : cob(x, y); });
paint('furnace_on', (x, y) => { if (x > 7 && x < 24 && y > 15 && y < 27) { const f = hsh(x, y, 0, 72); return y > 21 ? [255, 120 + f * 100, 20] : f > .5 ? [255, 200, 60] : [200, 70, 10]; } if (x > 6 && x < 25 && y > 14 && y < 28) return sc(STONE, .4); return (x < 2 || y < 2 || x > 29 || y > 29) ? sc(STONE, .55) : cob(x, y); });
paint('coal_ore', ore([38, 38, 38], 81, 6));
paint('iron_ore', ore([216, 176, 146], 82, 5));
paint('gold_ore', ore([250, 214, 60], 83, 5));
paint('diamond_ore', ore([90, 236, 226], 84, 4));
paint('bedrock', (x, y) => sc([90, 90, 90], .3 + grain(x, y, 91) * 1.0));
paint('water', (x, y) => { const w = Math.sin((x + y * .5) * .5) * .5 + .5; return sc([48, 92, 210], .8 + w * .15 + grain(x, y, 92) * .1); });
paint('bed_top', (x, y) => { if (y < 11) return (x < 3 || x > 28) ? [200, 200, 200] : sc([240, 240, 240], .92 + grain(x, y, 93) * .08); return sc([180, 30, 34], .82 + grain(x, y, 94) * .18 - (x % 8 === 0 ? .1 : 0)); });
paint('bed_side', (x, y) => { if (y < 14) return [0, 0, 0, 0]; if (y < 22) return x < 10 ? [235, 235, 235] : sc([170, 28, 32], .9 + grain(x, y, 95) * .1); if ((x < 5 || x > 26)) return sc(OAK, .7); return [0, 0, 0, 0]; });
paint('door_top', (x, y) => { if (x < 2 || x > 29 || y < 2) return sc(OAK, .6); if (x > 4 && x < 27 && y > 4 && y < 28 && !(x === 15 || x === 16 || y === 15 || y === 16)) return [180, 220, 240, 255]; return planks(OAK, 52)(y, x); });
paint('door_bottom', (x, y) => { if (x < 2 || x > 29 || y > 29) return sc(OAK, .6); if (x > 24 && x < 28 && y > 1 && y < 5) return [120, 120, 120]; if (x > 4 && x < 27 && (y === 8 || y === 22)) return sc(OAK, .6); return planks(OAK, 52)(y, x); });
paint('trapdoor', (x, y) => { if (x < 2 || x > 29 || y < 2 || y > 29) return sc(OAK, .6); const hx = (x > 5 && x < 14) || (x > 17 && x < 26), hy = (y > 5 && y < 14) || (y > 17 && y < 26); if (hx && hy) return [0, 0, 0, 0]; return pl(x, y); });
paint('torch', (x, y) => { if (x >= 14 && x <= 17) { if (y >= 12 && y <= 15) { const f = hsh(x, y, 0, 96); return y < 14 ? [255, 240, 140] : f > .5 ? [255, 170, 40] : [255, 210, 80]; } if (y > 15) return sc([120, 90, 50], (x === 14 ? .8 : 1)); } return [0, 0, 0, 0]; });
paint('stone_bricks', bricks([125, 125, 125], [80, 80, 80], 16, 32, 101));
paint('bricks', bricks([150, 72, 58], [190, 180, 170], 8, 16, 102));
paint('wool', (x, y) => sc([238, 238, 238], .84 + grain(x, y, 103) * .14 + (hsh(x >> 2, y >> 2, 0, 104) - .5) * .06));
paint('sandstone_top', noisy([218, 205, 158], .15, 105));
paint('sandstone_side', (x, y) => { const b = y < 4 ? .92 : y > 26 ? .82 : (y % 8 === 0 ? .88 : 1); return sc([218, 205, 158], b * (.92 + grain(x, y, 106) * .12)); });
paint('snow', (x, y) => sc([245, 250, 255], .9 + grain(x, y, 107) * .1));
paint('snow_side', (x, y) => { const lim = 6 + Math.floor(hsh(x, 0, 0, 108) * 3); return y < lim ? sc([245, 250, 255], .9 + grain(x, y, 107) * .1) : fDirt(x, y); });
paint('clay', noisy([160, 166, 180], .14, 109));
paint('iron_block', metal([216, 216, 216], 110));
paint('gold_block', metal([250, 210, 60], 111));
paint('diamond_block', metal([100, 225, 218], 112));
// Risse beim Abbauen
const cracks = []; {
  const segs = []; for (let k = 0; k < 6; k++) { let x = 16, y = 16, a = k * 1.05 + hsh(k, 0, 0, 120); for (let s = 0; s < 14; s++) { a += (hsh(k, s, 0, 121) - .5) * 1.2; x += Math.cos(a) * 1.3; y += Math.sin(a) * 1.3; segs.push([Math.round(x), Math.round(y), s]); } }
  for (let st = 0; st < 6; st++) { const set = new Set(segs.filter(p => p[2] <= st * 2.5 + 1).map(p => p[0] + ',' + p[1])); cracks.push(paint('crack' + st, (x, y) => set.has(x + ',' + y) ? [20, 20, 20, 220] : [0, 0, 0, 0])); }
}

// Neue Blöcke: Befehlsblock, Knopf, Druckplatte, Erzgenerator, Setzlinge
paint('cmd_side', (x, y) => { if ((x % 8 === 4) && (y % 8 === 4)) return [240, 210, 160]; let k = .85 + grain(x, y, 130) * .2; if (x % 8 === 0 || y % 8 === 0) k = .62; return sc([190, 120, 78], k); });
paint('cmd_front', (x, y) => { if (x > 7 && x < 24 && y > 7 && y < 24) { if (x > 10 && x < 21 && y > 10 && y < 21) return (x === 15 || x === 16 || y === 15 || y === 16) ? [120, 230, 220] : [35, 28, 24]; return [60, 50, 44]; } let k = .85 + grain(x, y, 130) * .2; if (x % 8 === 0 || y % 8 === 0) k = .62; return sc([190, 120, 78], k); });
paint('gen_side', (x, y) => { if (x < 2 || y < 2 || x > 29 || y > 29) return [48, 48, 54]; if (x % 10 < 2) return [72, 72, 80]; const o = hsh(x >> 1, y >> 1, 0, 140); if (o < .05) return [250, 205, 60]; if (o < .09) return [90, 232, 222]; if (o < .14) return [222, 172, 140]; if (o < .2) return [30, 30, 30]; return sc([98, 98, 106], .85 + grain(x, y, 141) * .25); });
paint('gen_top', (x, y) => { if (x < 3 || y < 3 || x > 28 || y > 28) return [48, 48, 54]; if (x % 5 < 2) return [36, 36, 40]; const f = hsh(x, y, 0, 142); return [255, 110 + f * 110, 30 + f * 40]; });
paint('smooth_stone', (x, y) => { let k = .9 + grain(x, y, 143) * .12; if (x < 1 || y < 1) k = 1.08; if (x > 30 || y > 30) k = .72; return sc([160, 160, 160], k); });
function sapling(leaf, s) { return (x, y) => { if (x >= 15 && x <= 16 && y >= 17) return sc([110, 80, 46], .9 + hsh(x, y, 0, s) * .2); const d = Math.hypot(x - 15.5, y - 12) + (hsh(x, y, 1, s) - .5) * 5; if (d < 10 && hsh(x >> 1, y >> 1, 2, s) > .22) return sc(leaf, .7 + grain(x, y, s) * .5); return [0, 0, 0, 0]; }; }
paint('sap_oak', sapling([62, 128, 42], 150)); paint('sap_birch', sapling([110, 156, 64], 151));

// ===================== Item-Icons (32x32) =====================
function icon(draw) { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; draw(g); return c; }
function px(g, x, y, col) { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), 1, 1); }
function rgb(c, k = 1) { return `rgb(${c[0] * k | 0},${c[1] * k | 0},${c[2] * k | 0})`; }
function line(g, x0, y0, x1, y1, w, col) { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2) + 1; g.fillStyle = col; for (let i = 0; i <= n; i++) { const t = i / n; g.fillRect(Math.round(x0 + (x1 - x0) * t - w / 2), Math.round(y0 + (y1 - y0) * t - w / 2), w, w); } }
function oline(g, x0, y0, x1, y1, w, c) { line(g, x0, y0, x1, y1, w + 2, rgb(c, .35)); line(g, x0, y0, x1, y1, w, rgb(c)); line(g, x0 - .7, y0 - .7, x1 - .7, y1 - .7, 1, rgb(c, 1.3)); }
function inPoly(x, y, p) { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { if (((p[i][1] > y) !== (p[j][1] > y)) && (x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0])) c = !c; } return c; }
function poly(g, p, col, outline, s = 1) { for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const ins = inPoly(x + .5, y + .5, p); if (!ins) continue; let edge = !inPoly(x - .5, y + .5, p) || !inPoly(x + 1.5, y + .5, p) || !inPoly(x + .5, y - .5, p) || !inPoly(x + .5, y + 1.5, p); const k = edge && outline ? .45 : (.85 + hsh(x, y, 0, s) * .25) * (x + y < 26 ? 1.12 : .95); px(g, x, y, rgb(col, k)); } }
function blob(g, cx, cy, rx, ry, col, s, spots) { for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const d = ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 + (hsh(x, y, 1, s) - .5) * .25; if (d > 1) continue; let k = d > .78 ? .5 : (.85 + hsh(x, y, 0, s) * .25) * ((x - cx + y - cy) < -3 ? 1.15 : 1); let c = col; if (spots && hsh(x >> 1, y >> 1, 2, s) < spots[0] && d < .7) c = spots[1]; px(g, x, y, rgb(c, k)); } }
const STICK = [137, 103, 59];
const MAT = { wood: [168, 135, 82], stone: [138, 138, 138], iron: [226, 226, 226], diamond: [80, 230, 220] };
const tools = {
  pick: (g, c) => { oline(g, 6, 27, 21, 12, 3, STICK); oline(g, 9, 7, 16, 5, 3, c); oline(g, 16, 5, 23, 8, 3, c); oline(g, 23, 8, 26, 15, 3, c); oline(g, 26, 15, 26, 22, 3, c); },
  sword: (g, c) => { oline(g, 4, 28, 9, 23, 3, STICK); oline(g, 6, 18, 14, 26, 3, [90, 70, 40]); oline(g, 10, 22, 27, 5, 4, c); px(g, 27, 4, rgb(c, 1.3)); },
  axe: (g, c) => { oline(g, 7, 27, 22, 9, 3, STICK); poly(g, [[15, 6], [21, 3], [28, 9], [26, 17], [20, 14]], c, true); },
  shovel: (g, c) => { oline(g, 6, 27, 18, 15, 3, STICK); poly(g, [[17, 11], [23, 5], [28, 6], [28, 11], [22, 17]], c, true); }
};
const ICON = {};
ICON.stick = icon(g => oline(g, 7, 26, 25, 7, 3, STICK));
ICON.coal = icon(g => blob(g, 16, 17, 10, 9, [45, 45, 48], 201, [.3, [25, 25, 25]]));
ICON.ingot = c => icon(g => { poly(g, [[4, 20], [10, 13], [28, 13], [24, 21]], c, true, 202); line(g, 11, 15, 25, 15, 1, rgb(c, 1.3)); });
ICON.gem = icon(g => { poly(g, [[16, 4], [27, 13], [16, 28], [5, 13]], [90, 230, 224], true, 203); line(g, 9, 13, 23, 13, 1, rgb([200, 255, 250])); line(g, 16, 6, 12, 13, 1, rgb([200, 255, 250])); });
ICON.flint = icon(g => poly(g, [[12, 4], [24, 10], [26, 22], [16, 28], [7, 20], [8, 10]], [70, 70, 75], true, 204));
ICON.clayball = icon(g => blob(g, 16, 16, 9, 8, [165, 172, 186], 205));
ICON.brick = icon(g => { poly(g, [[4, 14], [22, 9], [28, 15], [10, 21]], [175, 80, 60], true, 206); poly(g, [[10, 21], [28, 15], [28, 19], [10, 25]], [120, 52, 40], false, 207); poly(g, [[4, 14], [10, 21], [10, 25], [4, 18]], [140, 62, 46], false, 208); });
ICON.bow = icon(g => { oline(g, 6, 26, 9, 14, 2, STICK); oline(g, 9, 14, 17, 8, 2, STICK); oline(g, 17, 8, 27, 6, 2, STICK); line(g, 7, 25, 26, 6, 1, '#ddd'); });
ICON.arrow = icon(g => { line(g, 6, 26, 24, 8, 2, rgb(STICK)); poly(g, [[22, 5], [28, 4], [27, 10]], [120, 120, 125], true); line(g, 4, 24, 8, 28, 2, '#eee'); line(g, 6, 22, 10, 26, 2, '#ccc'); });
ICON.bone = icon(g => { oline(g, 9, 23, 23, 9, 3, [235, 232, 220]); blob(g, 7, 22, 3, 3, [240, 238, 228], 209); blob(g, 10, 26, 3, 3, [240, 238, 228], 210); blob(g, 22, 6, 3, 3, [240, 238, 228], 211); blob(g, 26, 10, 3, 3, [240, 238, 228], 212); });
ICON.string = icon(g => { g.fillStyle = '#e6e6e6'; for (let x = 4; x < 28; x++) { const y = 16 + Math.sin(x * .55) * 6; g.fillRect(x, Math.round(y), 1, 2); } });
ICON.feather = icon(g => { poly(g, [[8, 26], [12, 14], [20, 6], [26, 5], [24, 12], [16, 22]], [245, 245, 245], true, 213); line(g, 6, 28, 23, 8, 1, '#999'); });
ICON.leather = icon(g => blob(g, 16, 16, 11, 9, [140, 82, 45], 214, [.2, [110, 60, 30]]));
ICON.flesh = icon(g => blob(g, 16, 16, 11, 8, [140, 110, 70], 215, [.35, [100, 130, 60]]));
function meat(c, fat, s) { return icon(g => { blob(g, 15, 16, 11, 9, fat, s); blob(g, 15, 16, 9, 7, c, s + 1, [.15, fat]); }); }
function drum(c, s) { return icon(g => { oline(g, 18, 18, 26, 26, 2, [235, 230, 215]); blob(g, 13, 13, 9, 8, c, s); }); }
ICON.pork = meat([240, 150, 150], [250, 225, 220], 216); ICON.porkC = meat([200, 130, 80], [240, 200, 150], 218);
ICON.beef = meat([200, 50, 50], [240, 220, 220], 220); ICON.steak = meat([130, 70, 40], [190, 130, 80], 222);
ICON.mutton = icon(g => { blob(g, 14, 16, 10, 8, [215, 70, 70], 224, [.2, [245, 230, 230]]); oline(g, 20, 16, 28, 14, 2, [235, 230, 215]); });
ICON.muttonC = icon(g => { blob(g, 14, 16, 10, 8, [150, 80, 50], 226, [.2, [200, 150, 100]]); oline(g, 20, 16, 28, 14, 2, [235, 230, 215]); });
ICON.chicken = drum([245, 190, 175], 228); ICON.chickenC = drum([210, 150, 70], 230);
ICON.apple = icon(g => { blob(g, 16, 18, 9, 9, [220, 30, 30], 232); line(g, 16, 5, 16, 10, 2, rgb(STICK)); poly(g, [[17, 7], [22, 4], [25, 6], [20, 9]], [60, 160, 50], false); px(g, 12, 14, '#fff'); px(g, 12, 15, '#fbb'); });

// HUD-Symbole
function heart(st) { return icon(g => { const p = ["..XX..XX..", ".XAAXXAAX.", "XAWAAAAAAX", "XAAAAAAAAX", "XAAAAAAAAX", ".XAAAAAAX.", "..XAAAAX..", "...XAAX...", "....XX...."]; p.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === '.') return; let col = ch === 'X' ? '#200' : ch === 'W' ? '#fcc' : '#d81818'; if (ch !== 'X' && (st === 0 || (st === 1 && x >= 5))) col = '#3a1515'; g.fillStyle = col; g.fillRect(x * 3 + 1, y * 3 + 3, 3, 3); })); }); }
function drumIcon(st) { return icon(g => { const p = ["......XXX.", ".....XAAAX", "....XAAAAX", "...XAAAAX.", "..XAAAAX..", ".XBXXXX...", "XBX.......", "XX........"]; p.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === '.') return; let col = ch === 'X' ? '#210' : ch === 'B' ? '#eee' : '#b86c2a'; if (ch !== 'X' && (st === 0 || (st === 1 && x < 5))) col = '#3a2a15'; g.fillStyle = col; g.fillRect(x * 3 + 1, y * 3 + 4, 3, 3); })); }); }
const HUDI = { h: [heart(0), heart(1), heart(2)], f: [drumIcon(0), drumIcon(1), drumIcon(2)] };

// Isometrisches Block-Icon aus Atlas-Kacheln
function tileCanvas(t) { const c = document.createElement('canvas'); c.width = c.height = TS; c.getContext('2d').drawImage(atlas, (t % ATL) * TS, Math.floor(t / ATL) * TS, TS, TS, 0, 0, TS, TS); return c; }
function isoIcon(top, left, right, flat) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  if (flat) { g.drawImage(tileCanvas(top), 0, 0, 32, 32, 8, 8, 48, 48); return c; }
  const s = 32 / TS;
  g.setTransform(s * .875, s * .5, -s * .875, s * .5, 32, 4); g.drawImage(tileCanvas(top), 0, 0);
  g.setTransform(s * .875, s * .5, 0, s * .875, 4, 20); g.drawImage(tileCanvas(left), 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, 0, TS, TS); g.globalCompositeOperation = 'source-over';
  g.setTransform(s * .875, -s * .5, 0, s * .875, 32, 36); g.drawImage(tileCanvas(right), 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(0,0,0,.42)'; g.fillRect(0, 0, TS, TS); g.globalCompositeOperation = 'source-over';
  return c;
}
