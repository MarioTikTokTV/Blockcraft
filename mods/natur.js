// Natur – neue Pflanzen und Blöcke: Kaktus, Melone, Kürbis (mit Kernen), Eis, Packeis, Schnee, Pilze, Myzel, Riesenpilze.
// Wird von Skyblock (Starttruhe, Inselvorlagen) und den neuen Biomen genutzt.
Blockwelt.mod({ id: 'natur', name: 'Natur', version: '1.0', author: 'Blockwelt', description: 'Kaktus, Melone, Kürbis, Eis, Schnee, Pilze, Myzel' }, api => {
  const h = (x, y, s) => api.hash(x, y, s), n = (x, y, s) => .85 + h(x, y, s) * .25, A = 255;
  const tex = (k, fn) => api.texture(k, fn);
  // ---------- Texturen ----------
  const cacSide = tex('kaktus_seite', (x, y) => { const rib = x % 8 === 3 || x % 8 === 4; if ((x % 8 === 0) && y % 6 === 2) return [230, 230, 190, A]; const v = rib ? 1.15 : n(x >> 1, y, 1100); return [45 * v, 120 * v, 45 * v, A]; });
  const cacTop = tex('kaktus_oben', (x, y) => { const r = Math.hypot(x - 15.5, y - 15.5); return r > 14 ? [40, 105, 40, A] : r < 3 ? [235, 210, 90, A] : [70 * n(x, y, 1101), 150, 65, A]; });
  const melSide = tex('melone_seite', (x, y) => { const st = (x >> 2) % 2 === 0; const v = n(x, y >> 2, 1102); return st ? [70 * v, 140 * v, 40 * v, A] : [130 * v, 185 * v, 60 * v, A]; });
  const melTop = tex('melone_oben', (x, y) => { const r = Math.hypot(x - 15.5, y - 15.5); const v = n(x, y, 1103); return r < 3 ? [95, 120, 45, A] : (Math.floor(r) % 6 < 3 ? [90 * v, 150 * v, 45 * v, A] : [130 * v, 180 * v, 60 * v, A]); });
  const pumSide = tex('kuerbis_seite', (x, y) => { const v = n(x >> 1, y, 1104) * ((x % 8 === 0) ? .75 : 1); return [215 * v, 125 * v, 25 * v, A]; });
  const pumTop = tex('kuerbis_oben', (x, y) => { const r = Math.hypot(x - 15.5, y - 15.5); if (r < 2.5) return [95, 75, 35, A]; const v = n(x, y, 1105) * (Math.floor(Math.atan2(y - 15.5, x - 15.5) * 2.5) % 2 ? .85 : 1); return [205 * v, 120 * v, 25 * v, A]; });
  const stem = (c) => (x, y) => { const sx = 15 + Math.round(Math.sin(y * .5) * 2); if (Math.abs(x - sx) <= 1 && y > 6) return [c[0] * n(x, y, 1106), c[1], c[2], A]; if (y > 8 && y < 22 && (Math.abs(x - sx - 4) < 4 && Math.abs(y - 14) < 3)) return [c[0] * .9, c[1] * 1.05, c[2], A]; return [0, 0, 0, 0]; };
  const melStemT = tex('melonenstiel', stem([95, 165, 55])), pumStemT = tex('kuerbisstiel', stem([120, 160, 50]));
  const ice = tex('eis', (x, y) => { const cr = (x * 3 + y * 7) % 23 === 0 || (x - y + 40) % 29 === 0; return cr ? [235, 248, 255, 230] : [150 * n(x >> 2, y >> 2, 1107), 195, 245, 200]; });
  const pack = tex('packeis', (x, y) => { const v = n(x >> 1, y >> 1, 1108); return [140 * v, 180 * v, 235 * v, A]; });
  const snow = tex('schneeblock', (x, y) => { const v = .93 + h(x, y, 1109) * .07; return [245 * v, 248 * v, 252 * v, A]; });
  const shroom = (cap, dots) => (x, y) => { const dx = x - 15.5; if (y >= 18 && Math.abs(dx) < 2.5) return [225, 215, 190, A]; if (y >= 8 && y < 19 && Math.abs(dx) < 11 - (y - 8) * .15 * (y < 12 ? -4 : 1) && (y > 10 || Math.abs(dx) < 4 + (y - 8) * 3)) { const d = dots && h(x >> 1, y >> 1, 1110) < .2; return d ? [245, 240, 230, A] : [cap[0] * n(x, y, 1111), cap[1], cap[2], A]; } return [0, 0, 0, 0]; };
  const redT = tex('roter_pilz', shroom([200, 40, 35], true)), brownT = tex('brauner_pilz', shroom([150, 105, 70], false));
  const myTop = tex('myzel_oben', (x, y) => { const v = n(x, y, 1112); return h(x, y, 1113) < .12 ? [190, 170, 190, A] : [120 * v, 100 * v, 125 * v, A]; });
  const mySide = tex('myzel_seite', (x, y) => { if (y < 4 + h(x, 0, 1114) * 3) { const v = n(x, y, 1112); return [120 * v, 100 * v, 125 * v, A]; } const v = n(x, y, 1115); return [125 * v, 88 * v, 60 * v, A]; });
  const stemT = tex('pilzstiel', (x, y) => { const v = .9 + h(x >> 1, y, 1116) * .12; return [215 * v, 205 * v, 185 * v, A]; });
  const capR = tex('pilzhut_rot', (x, y) => h(x >> 2, y >> 2, 1117) < .22 ? [240, 235, 225, A] : [185 * n(x, y, 1118), 35, 30, A]);
  const capB = tex('pilzhut_braun', (x, y) => { const v = n(x, y, 1119); return [145 * v, 100 * v, 70 * v, A]; });
  const icon2 = t => isoIcon(t, 0, 0, true);
  // ---------- Blöcke ----------
  const KAKTUS = 1300, MELONE = 1301, KUERBIS = 1302, MSTIEL = 1303, KSTIEL = 1304, EIS = 1305, PACKEIS = 1306, SCHNEE = 1307, ROTPILZ = 1309, BRAUNPILZ = 1310, MYZEL = 1311, PSTIEL = 1312, HUTROT = 1313, HUTBRAUN = 1314;
  const SAND = 5, GRAS = 1, ERDE = 2, ACKER = (ITKEY.ackerboden || ITKEY.ackerland || 0);
  api.addBlock(KAKTUS, 'kaktus', 'Kaktus', { tex: [cacSide, cacSide, cacTop, cacTop, cacSide, cacSide], hard: .4, snd: 'wool', opaque: false, shape: 'boxes', boxFn: () => [[1 / 16, 0, 1 / 16, 15 / 16, 1, 15 / 16]], plant: true, growRetry: 60, price: [8, 1],
    grow: (x, y, z) => { let hgt = 1; while (getB(x, y - hgt, z) === KAKTUS) hgt++; if (hgt >= 3 || getB(x, y + 1, z) !== 0) return true; setB(x, y + 1, z, KAKTUS); return true; } });
  api.addBlock(MELONE, 'melone', 'Melone', { tex: [melSide, melSide, melTop, melTop, melSide, melSide], hard: 1, tool: 'axe', snd: 'wood', drop: () => 0, price: [12, 3] });
  api.addBlock(KUERBIS, 'kuerbis', 'Kürbis', { tex: [pumSide, pumSide, pumTop, pumTop, pumSide, pumSide], hard: 1, tool: 'axe', snd: 'wood', price: [12, 3] });
  const fruitGrow = fruit => (x, y, z) => { if (Math.random() < .5) return false; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (getB(x + dx, y, z + dz) === fruit) return false;
    const opts = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dz]) => getB(x + dx, y, z + dz) === 0 && [GRAS, ERDE, SAND, MYZEL, ACKER].includes(getB(x + dx, y - 1, z + dz))); if (!opts.length) return false; const [dx, dz] = opts[Math.floor(Math.random() * opts.length)]; setB(x + dx, y, z + dz, fruit); return false; };
  api.addBlock(MSTIEL, 'melonenstiel', 'Melonenstiel', { tex: melStemT, hard: 0, opaque: false, solid: false, shape: 'cross', snd: 'grass', drop: () => 0, plant: true, growRetry: 45, grow: fruitGrow(MELONE) }, icon2(melStemT));
  api.addBlock(KSTIEL, 'kuerbisstiel', 'Kürbisstiel', { tex: pumStemT, hard: 0, opaque: false, solid: false, shape: 'cross', snd: 'grass', drop: () => 0, plant: true, growRetry: 45, grow: fruitGrow(KUERBIS) }, icon2(pumStemT));
  api.addBlock(EIS, 'eis', 'Eis', { tex: ice, hard: .5, tool: 'pick', snd: 'glass', opaque: false, cullSelf: true, drop: () => 0, price: [10, 2] });
  api.addBlock(PACKEIS, 'packeis', 'Packeis', { tex: pack, hard: .5, tool: 'pick', snd: 'glass', price: [20, 4] });
  api.addBlock(SCHNEE, 'schneeblock', 'Schneeblock', { tex: snow, hard: .2, tool: 'shovel', snd: 'snow', drop: () => 421, dropN: 4, price: [4, 1] });
  api.addBlock(ROTPILZ, 'roter_pilz', 'Roter Pilz', { tex: redT, hard: 0, opaque: false, solid: false, shape: 'cross', snd: 'grass', plant: true, growRetry: 90, price: [6, 1],
    grow: (x, y, z) => spread(x, y, z, ROTPILZ) }, icon2(redT));
  api.addBlock(BRAUNPILZ, 'brauner_pilz', 'Brauner Pilz', { tex: brownT, hard: 0, opaque: false, solid: false, shape: 'cross', snd: 'grass', plant: true, growRetry: 90, light: [.25, 3], price: [6, 1],
    grow: (x, y, z) => spread(x, y, z, BRAUNPILZ) }, icon2(brownT));
  function spread(x, y, z, id) { if (Math.random() < .6) return false; let c = 0; for (let dx = -4; dx <= 4; dx++) for (let dz = -4; dz <= 4; dz++) for (let dy = -1; dy <= 1; dy++) if (getB(x + dx, y + dy, z + dz) === id) c++; if (c >= 5) return false;
    const tx = x + Math.floor(Math.random() * 3) - 1, tz = z + Math.floor(Math.random() * 3) - 1; if (getB(tx, y, tz) === 0 && [GRAS, ERDE, MYZEL, 3].includes(getB(tx, y - 1, tz))) setB(tx, y, tz, id); return false; }
  api.addBlock(MYZEL, 'myzel', 'Myzel', { tex: [mySide, mySide, 2 in BD ? BD[2].tex[2] : mySide, myTop, mySide, mySide], hard: .6, tool: 'shovel', snd: 'grass', drop: 2, price: [10, 2] });
  api.addBlock(PSTIEL, 'pilzstiel', 'Pilzstiel', { tex: stemT, hard: .2, tool: 'axe', snd: 'wood' });
  api.addBlock(HUTROT, 'roter_pilzhut', 'Roter Pilzhut', { tex: capR, hard: .2, tool: 'axe', snd: 'wood', drop: () => Math.random() < .3 ? ROTPILZ : 0 });
  api.addBlock(HUTBRAUN, 'brauner_pilzhut', 'Brauner Pilzhut', { tex: capB, hard: .2, tool: 'axe', snd: 'wood', drop: () => Math.random() < .3 ? BRAUNPILZ : 0 });
  // Riesenpilz (für Inselvorlage und Pilzsumpf)
  Blockwelt.natur = { KAKTUS, MELONE, KUERBIS, EIS, PACKEIS, SCHNEE, ROTPILZ, BRAUNPILZ, MYZEL, PSTIEL, HUTROT, HUTBRAUN,
    giantShroom(x, y, z, red, set = setB) { const hgt = 4 + Math.floor(Math.random() * 2); for (let i = 0; i < hgt; i++) set(x, y + i, z, PSTIEL); const cap = red ? HUTROT : HUTBRAUN;
      if (red) { for (let dy = hgt - 2; dy <= hgt; dy++) { const r = dy === hgt ? 1 : 2; for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) { if (dy < hgt && Math.abs(dx) < r && Math.abs(dz) < r) continue; set(x + dx, y + dy, z + dz, cap); } } }
      else for (let dx = -3; dx <= 3; dx++) for (let dz = -3; dz <= 3; dz++) if (!(Math.abs(dx) === 3 && Math.abs(dz) === 3)) set(x + dx, y + hgt, z + dz, cap); } };
  // ---------- Gegenstände ----------
  const SCHEIBE = api.itemDef({ id: 420, key: 'melonenscheibe', name: 'Melonenscheibe', food: 2, saturation: 1.2, price: [2, .5], icon: (g, d) => { d.poly(g, [[4, 12], [28, 12], [16, 28]], [220, 60, 60], true, 420); g.fillStyle = '#5a9a3a'; g.fillRect(4, 10, 24, 3); g.fillStyle = '#222'; [[12, 16], [18, 16], [15, 21]].forEach(([a, b]) => g.fillRect(a, b, 2, 2)); } });
  api.itemDef({ id: 421, key: 'schneeball', name: 'Schneeball', stack: 16, price: [1, .2], icon: (g, d) => d.blob(g, 16, 16, 9, 9, [240, 246, 252], 421, [.2, [255, 255, 255]]) });
  const MKERN = api.itemDef({ id: 422, key: 'melonenkerne', name: 'Melonenkerne', price: [6, 1], icon: (g) => { g.fillStyle = '#222'; [[9, 10], [17, 8], [13, 17], [21, 15], [16, 23]].forEach(([a, b]) => g.fillRect(a, b, 4, 5)); } });
  const KKERN = api.itemDef({ id: 423, key: 'kuerbiskerne', name: 'Kürbiskerne', price: [6, 1], icon: (g) => { g.fillStyle = '#e8dcae'; [[9, 10], [17, 8], [13, 17], [21, 15], [16, 23]].forEach(([a, b]) => g.fillRect(a, b, 4, 5)); } });
  IT[MKERN].block = MSTIEL; IT[KKERN].block = KSTIEL;
  api.itemDef({ id: 424, key: 'pilzsuppe', name: 'Pilzsuppe', food: 6, saturation: 7, stack: 1, price: [0, 4], icon: (g, d) => { d.blob(g, 16, 20, 11, 7, [150, 100, 60], 424, [.2, [190, 140, 90]]); g.fillStyle = '#c8a070'; g.fillRect(6, 15, 20, 3); } });
  api.itemDef({ id: 425, key: 'kuerbiskuchen', name: 'Kürbiskuchen', food: 8, saturation: 5, price: [0, 6], icon: (g, d) => { d.blob(g, 16, 19, 12, 8, [220, 140, 50], 425, [.25, [240, 190, 90]]); } });
  BD[MELONE].drop = SCHEIBE; BD[MELONE].dropN = 5;
  // Pflanzregeln: Kaktus nur auf Sand/Kaktus, Stiele nur auf Erde/Gras/Acker, Pilze nicht in hellem Licht auf Gras
  api.on('blockPlace', e => { const below = getB(e.x, e.y - 1, e.z);
    if (e.id === KAKTUS && below !== SAND && below !== KAKTUS) { api.ui.toast('Kaktus wächst nur auf Sand'); return false; }
    if ((e.id === MSTIEL || e.id === KSTIEL) && ![GRAS, ERDE, ACKER, MYZEL].includes(below)) { api.ui.toast('Kerne brauchen Erde oder Ackerboden'); return false; }
    if ((e.id === ROTPILZ || e.id === BRAUNPILZ) && !(BD[below] && BD[below].opaque)) return false; });
  // Eis wird beim Abbauen zu Wasser (wenn darunter etwas ist)
  api.on('blockBroken', e => { if (e.id === EIS && player.gm !== 1 && getB(e.x, e.y - 1, e.z) !== 0) setB(e.x, e.y, e.z, 22); });
  // Kaktus sticht
  let stingT = 0; api.on('tick', dt => { stingT -= dt; const p = player; if (stingT > 0 || !p.alive || p.gm === 1 || p.gm === 3) return;
    for (const [dx, dz] of [[.35, 0], [-.35, 0], [0, .35], [0, -.35], [0, 0]]) for (const dy of [0, 1]) if (getB(Math.floor(p.p.x + dx), Math.floor(p.p.y + dy + .1), Math.floor(p.p.z + dz)) === KAKTUS || (dy === 0 && getB(Math.floor(p.p.x), Math.floor(p.p.y - .05), Math.floor(p.p.z)) === KAKTUS)) { stingT = .5; p.hurtT = 0; p.damage(1, null, false, 'cactus'); return; } });
  // ---------- Rezepte ----------
  api.recipe(['MMM', 'MMM', 'MMM'], { M: 'melonenscheibe' }, 'melone', 1);
  api.recipe(['M'], { M: 'melonenscheibe' }, 'melonenkerne', 1);
  api.recipe(['K'], { K: 'kuerbis' }, 'kuerbiskerne', 4);
  api.recipe(['RB'], { R: 'roter_pilz', B: 'brauner_pilz' }, 'pilzsuppe', 1);
  api.recipe(['KW'], { K: 'kuerbis', W: 'weizen' }, 'kuerbiskuchen', 1);
  api.recipe(['SS', 'SS'], { S: 'schneeball' }, 'schneeblock', 1);
  api.recipe(['EEE', 'EEE', 'EEE'], { E: 'eis' }, 'packeis', 1);
  try { api.smelt('kaktus', 'gruen_farbstoff'); } catch (e) { }
});
