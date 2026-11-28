// Bau-Mod: Treppen, Stufen, Zäune, Zauntore, Mauern, Leitern, Farbstoffe, farbige Wolle und farbiges Glas.
// Feste IDs: Treppen 1000–1008, Stufen 1010–1018, Wolle 1021–1035, Glas 1041–1055, Zäune/Tore/Mauern/Leiter 1060–1067, Farbstoffe 370–384.
Blockwelt.mod({ id: 'bauen', name: 'Baumeister-Paket', version: '1.0', author: 'Blockwelt', description: 'Treppen, Stufen, Zäune, Tore, Mauern, Leitern, 15 Farben für Wolle und Glas' }, api => {
  const h = (x, y, s) => api.hash(x, y, s), P = 1 / 16;
  const dirOf = () => { const f = -Math.sin(player.yaw), b = -Math.cos(player.yaw); return Math.abs(f) > Math.abs(b) ? (f > 0 ? 1 : 3) : (b > 0 ? 0 : 2); }; // 0:+z 1:+x 2:-z 3:-x
  // ---------- Hilfen für Symbole ----------
  const canv = () => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; };
  const stairIcon = t => { const [c, g] = canv(); const iso = isoIcon(t, t, t); g.drawImage(iso, 0, 0); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(32, 0); g.lineTo(64, 16); g.lineTo(64, 34); g.lineTo(32, 18); g.lineTo(32, 0); g.moveTo(0, 16); g.lineTo(32, 0); g.lineTo(32, 18); g.lineTo(0, 34); g.fill(); g.globalCompositeOperation = 'source-over'; return c; };
  const slabIcon = t => { const [c, g] = canv(); const iso = isoIcon(t, t, t); g.drawImage(iso, 0, 0, 64, 64, 0, 18, 64, 46); g.globalCompositeOperation = 'destination-out'; g.fillRect(0, 0, 64, 20); g.globalCompositeOperation = 'source-over'; return c; };
  const flatIcon = t => isoIcon(t, 0, 0, true);
  // ---------- Treppen & Stufen ----------
  const MATS = [['eiche', 'Eichenholz', 8, 'axe', 'wood'], ['birke', 'Birkenholz', 11, 'axe', 'wood'], ['bruchstein', 'Bruchstein', 4, 'pick', 'stone'], ['stein', 'Stein', 3, 'pick', 'stone'], ['steinziegel', 'Steinziegel', 28, 'pick', 'stone'],
    ['ziegel', 'Ziegel', 29, 'pick', 'stone'], ['sandstein', 'Sandstein', 31, 'pick', 'stone'], ['marmor', 'Marmor', 44, 'pick', 'stone'], ['moos', 'Moosbruchstein', 48, 'pick', 'stone']].filter(m => BD[m[2]]);
  const STAIR = {}, SLAB = {};
  const BACK = [[0, 0, .5, 1, 1, 1], [.5, 0, 0, 1, 1, 1], [0, 0, 0, 1, 1, .5], [0, 0, 0, .5, 1, 1]];
  MATS.forEach(([k, n, mat, tool, snd], i) => {
    const t = BD[mat].tex, hard = Math.max(1, BD[mat].hard || 2), wood = snd === 'wood';
    const sid = 1000 + i, lid = 1010 + i; STAIR[sid] = mat; SLAB[lid] = mat;
    api.addBlock(sid, k + 'treppe', n + 'treppe', { tex: t.slice(), opaque: false, solid: true, shape: 'boxes', hard, tool, tier: tool === 'pick' ? 1 : 0, snd, fuel: wood ? 7.5 : 0,
      boxFn: m => { const top = m & 4, b = BACK[m & 3].slice(); if (top) { b[1] = 0; b[4] = .5; } else { b[1] = .5; b[4] = 1; } return [top ? [0, .5, 0, 1, 1, 1] : [0, 0, 0, 1, .5, 1], b]; } }, stairIcon(t[3]));
    api.addBlock(lid, k + 'stufe', n + 'stufe', { tex: t.slice(), opaque: false, solid: true, shape: 'boxes', hard, tool, tier: tool === 'pick' ? 1 : 0, snd, fuel: wood ? 3.5 : 0,
      boxFn: m => m === 2 ? [[0, 0, 0, 1, 1, 1]] : m === 1 ? [[0, .5, 0, 1, 1, 1]] : [[0, 0, 0, 1, .5, 1]] }, slabIcon(t[3]));
    BD[lid].drop = () => lid;
    api.recipe(['M  ', 'MM ', 'MMM'], { M: mat }, sid, 4); api.recipe(['MMM'], { M: mat }, lid, 6);
    PR[sid] = [0, (PR[mat] ? PR[mat][1] : .3) * 1.5]; PR[lid] = [0, (PR[mat] ? PR[mat][1] : .3) * .5];
  });
  // Doppelstufe gibt beim Abbauen 2 Stufen
  api.on('blockDrops', e => { if (SLAB[e.id] && e.m === 2) e.n = 2; });
  // ---------- Zäune, Tore, Mauern ----------
  const FENCE = new Set([1060, 1061]), GATE = new Set([1062, 1063]), WALL = new Set([1064, 1065, 1066]);
  const joins = (id, x, y, z, self) => { const t = getB(x, y, z); if (!t) return false; if (self === 'f' && (FENCE.has(t) || GATE.has(t))) return true; if (self === 'w' && (WALL.has(t) || GATE.has(t))) return true; const b = BD[t]; return b.opaque && b.solid; };
  const N4 = [[0, 1], [1, 0], [0, -1], [-1, 0]];
  const fenceBoxes = (x, y, z) => { const L = [[6 * P, 0, 6 * P, 10 * P, 1, 10 * P]]; if (x === undefined) return L.concat([[0, 6 * P, 7 * P, 1, 9 * P, 9 * P], [0, 12 * P, 7 * P, 1, 15 * P, 9 * P]]);
    N4.forEach(([dx, dz]) => { if (!joins(0, x + dx, y, z + dz, 'f')) return; for (const [y0, y1] of [[6, 9], [12, 15]]) L.push(dx ? [dx > 0 ? 10 * P : 0, y0 * P, 7 * P, dx > 0 ? 1 : 6 * P, y1 * P, 9 * P] : [7 * P, y0 * P, dz > 0 ? 10 * P : 0, 9 * P, y1 * P, dz > 0 ? 1 : 6 * P]); }); return L; };
  const wallBoxes = (x, y, z) => { const L = [[4 * P, 0, 4 * P, 12 * P, 1, 12 * P]]; if (x === undefined) return L.concat([[0, 0, 5 * P, 1, 13 * P, 11 * P]]);
    N4.forEach(([dx, dz]) => { if (!joins(0, x + dx, y, z + dz, 'w')) return; L.push(dx ? [dx > 0 ? 12 * P : 0, 0, 5 * P, dx > 0 ? 1 : 4 * P, 13 * P, 11 * P] : [5 * P, 0, dz > 0 ? 12 * P : 0, 11 * P, 13 * P, dz > 0 ? 1 : 4 * P]); }); return L; };
  const gateBoxes = m => { const ax = m & 1, open = m & 4; const posts = ax ? [[7 * P, 5 * P, 0, 9 * P, 1, 2 * P], [7 * P, 5 * P, 14 * P, 9 * P, 1, 1]] : [[0, 5 * P, 7 * P, 2 * P, 1, 9 * P], [14 * P, 5 * P, 7 * P, 1, 1, 9 * P]];
    if (open) return posts.concat(ax ? [[9 * P, 6 * P, 0, 1, 9 * P, 2 * P], [9 * P, 12 * P, 0, 1, 15 * P, 2 * P], [9 * P, 6 * P, 14 * P, 1, 9 * P, 1], [9 * P, 12 * P, 14 * P, 1, 15 * P, 1]] : [[0, 6 * P, 9 * P, 2 * P, 9 * P, 1], [0, 12 * P, 9 * P, 2 * P, 15 * P, 1], [14 * P, 6 * P, 9 * P, 1, 9 * P, 1], [14 * P, 12 * P, 9 * P, 1, 15 * P, 1]]);
    return posts.concat(ax ? [[7 * P, 6 * P, 2 * P, 9 * P, 9 * P, 14 * P], [7 * P, 12 * P, 2 * P, 9 * P, 15 * P, 14 * P]] : [[2 * P, 6 * P, 7 * P, 14 * P, 9 * P, 9 * P], [2 * P, 12 * P, 7 * P, 14 * P, 15 * P, 9 * P]]); };
  // Zäune, Tore und Mauern sind zum Drüberspringen 1,5 Blöcke hoch (wie in Minecraft)
  const tall = L => L.map(b => [b[0], 0, b[2], b[3], 1.5, b[5]]);
  const fenceIcon = (t) => api.iconOf((g, d) => { const c = tileAvg[t].map(v => v * 255); for (const x of [7, 21]) d.poly(g, [[x, 4], [x + 4, 4], [x + 4, 29], [x, 29]], c, true, 5); for (const y of [10, 19]) d.poly(g, [[4, y], [28, y], [28, y + 3], [4, y + 3]], c, true, 6); });
  const wallIcon = (t) => api.iconOf((g, d) => { const c = tileAvg[t].map(v => v * 255); d.poly(g, [[10, 3], [22, 3], [22, 29], [10, 29]], c, true, 7); d.poly(g, [[2, 10], [30, 10], [30, 29], [2, 29]], c, true, 8); d.poly(g, [[10, 3], [22, 3], [22, 29], [10, 29]], c, true, 7); });
  [[1060, 'eichenzaun', 'Eichenzaun', 8], [1061, 'birkenzaun', 'Birkenzaun', 11]].forEach(([id, k, n, mat]) => {
    api.addBlock(id, k, n, { tex: BD[mat].tex.slice(), opaque: false, solid: true, shape: 'boxes', hard: 2, tool: 'axe', snd: 'wood', fuel: 7.5, boxFn: (m, x, y, z) => fenceBoxes(x, y, z), collFn: (m, x, y, z) => tall(fenceBoxes(x, y, z)) }, fenceIcon(BD[mat].tex[0]));
    api.recipe(['P|P', 'P|P'], { P: mat, '|': 'stock' }, id, 3); PR[id] = [0, .6]; });
  [[1062, 'eichenzauntor', 'Eichenzauntor', 8], [1063, 'birkenzauntor', 'Birkenzauntor', 11]].forEach(([id, k, n, mat]) => {
    api.addBlock(id, k, n, { tex: BD[mat].tex.slice(), opaque: false, solid: true, shape: 'boxes', hard: 2, tool: 'axe', snd: 'wood', fuel: 7.5, use: 'mod', boxFn: m => gateBoxes(m), collFn: m => (m & 4) ? null : [(m & 1) ? [7 * P, 0, 0, 9 * P, 1.5, 1] : [0, 0, 7 * P, 1, 1.5, 9 * P]] }, fenceIcon(BD[mat].tex[0]));
    api.recipe(['|P|', '|P|'], { P: mat, '|': 'stock' }, id); PR[id] = [0, 1]; });
  [[1064, 'bruchsteinmauer', 'Bruchsteinmauer', 4], [1065, 'steinziegelmauer', 'Steinziegelmauer', 28], [1066, 'moosmauer', 'Moosige Bruchsteinmauer', 48]].filter(r => BD[r[3]]).forEach(([id, k, n, mat]) => {
    api.addBlock(id, k, n, { tex: BD[mat].tex.slice(), opaque: false, solid: true, shape: 'boxes', hard: 2, tool: 'pick', tier: 1, snd: 'stone', boxFn: (m, x, y, z) => wallBoxes(x, y, z), collFn: (m, x, y, z) => tall(wallBoxes(x, y, z)) }, wallIcon(BD[mat].tex[0]));
    api.recipe(['MMM', 'MMM'], { M: mat }, id, 6); PR[id] = [0, .4]; });
  api.on('interact', e => { if (!GATE.has(e.id) || player.sneak) return; const nm = getM(e.x, e.y, e.z) ^ 4; setB(e.x, e.y, e.z, e.id, nm); sfx('door', e, .8, nm & 4 ? 1.1 : .9); return false; });
  // ---------- Leiter ----------
  const ladderT = api.texture('leiter', (x, y) => { const rail = x < 5 || x > 26, rung = (y % 8) < 3 && x >= 5 && x <= 26; if (!rail && !rung) return [0, 0, 0, 0]; const n = .82 + h(x, y, 71) * .2; return [150 * n, 112 * n, 64 * n]; });
  const LAD = [[0, 0, 15 * P, 1, 1, 1], [15 * P, 0, 0, 1, 1, 1], [0, 0, 0, 1, 1, P], [0, 0, 0, P, 1, 1]];
  api.addBlock(1067, 'leiter', 'Leiter', { tex: ladderT, opaque: false, solid: false, shape: 'boxes', hard: .5, tool: 'axe', snd: 'wood', fuel: 3, boxFn: m => [LAD[m & 3]] }, flatIcon(ladderT));
  api.recipe(['| |', '|||', '| |'], { '|': 'stock' }, 1067, 3); PR[1067] = [2, .3];
  // ---------- Platzieren: Ausrichtung ----------
  api.on('blockPlace', e => { // zwei Stufen gleicher Sorte ergeben einen Doppelblock
    const s = held(); if (!s || !SLAB[s.id] || !target) return; const t = target; if (t.id === s.id && getM(t.x, t.y, t.z) === 0 && t.n[1] === 1) { setB(t.x, t.y, t.z, s.id, 2); if (player.gm !== 1) consumeHeld(); sfx('place', t, 1, 1, BD[s.id].snd); swingT = .25; return false; }
    if (t.id === s.id && getM(t.x, t.y, t.z) === 1 && t.n[1] === -1) { setB(t.x, t.y, t.z, s.id, 2); if (player.gm !== 1) consumeHeld(); swingT = .25; return false; } });
  api.on('blockPlaced', e => { const id = e.id, n = target ? target.n : [0, 1, 0]; let m = null;
    if (STAIR[id]) m = dirOf() | (n[1] === -1 ? 4 : 0);
    else if (SLAB[id]) m = n[1] === -1 ? 1 : 0;
    else if (GATE.has(id)) m = dirOf() & 1 ? 0 : 1;
    else if (id === 1067) { const d = n[0] === -1 ? 1 : n[0] === 1 ? 3 : n[2] === -1 ? 0 : n[2] === 1 ? 2 : (dirOf()); m = d; if (n[1]) { /* auf Boden/Decke: Richtung vom Blick */ m = dirOf(); } }
    if (m !== null) setB(e.x, e.y, e.z, id, m); });
  // ---------- Leitern hochklettern ----------
  api.on('tick', dt => { const p = player; if (!p.alive || p.gm === 3) return; const x = Math.floor(p.p.x), z = Math.floor(p.p.z); const on = getB(x, Math.floor(p.p.y + .1), z) === 1067 || getB(x, Math.floor(p.p.y + 1), z) === 1067; if (!on) return;
    const move = KB.down('vor') || KB.down('zurueck') || KB.down('links') || KB.down('rechts') || KB.down('springen'); if (move) p.v.y = 2.6; else if (KB.down('schleichen')) p.v.y = 0; else p.v.y = Math.max(p.v.y, -2.2); p.fallY = null; });
  // ---------- Farbstoffe, Wolle, Glas ----------
  const COL = [['orange', 'Orange', [235, 125, 35]], ['magenta', 'Magenta', [190, 70, 190]], ['hellblau', 'Hellblau', [110, 170, 230]], ['gelb', 'Gelb', [240, 210, 50]], ['hellgruen', 'Hellgrün', [120, 200, 50]], ['rosa', 'Rosa', [240, 150, 175]], ['grau', 'Grau', [75, 75, 80]],
    ['hellgrau', 'Hellgrau', [155, 155, 150]], ['tuerkis', 'Türkis', [30, 140, 150]], ['lila', 'Lila', [120, 50, 170]], ['blau', 'Blau', [50, 60, 165]], ['braun', 'Braun', [115, 75, 45]], ['gruen', 'Grün', [85, 110, 30]], ['rot', 'Rot', [165, 40, 35]], ['schwarz', 'Schwarz', [25, 25, 30]]];
  const DYE = {};
  COL.forEach(([k, n, c], i) => {
    DYE[k] = api.itemDef({ id: 370 + i, key: k + '_farbstoff', name: n + 'er Farbstoff', price: [2, .3], icon: (g, d) => { d.blob(g, 16, 18, 9, 10, c, 370 + i, [.25, c.map(v => Math.min(255, v * 1.3))]); d.poly(g, [[13, 5], [19, 5], [19, 10], [13, 10]], [200, 200, 205], true, 9); } });
    const wt = api.texture('wolle_' + k, (x, y) => { const n2 = .84 + h(x >> 1, y, 300 + i) * .1 + h(x, y >> 1, 320 + i) * .08; return [c[0] * n2, c[1] * n2, c[2] * n2]; });
    api.addBlock(1021 + i, k + 'e_wolle', n + 'e Wolle', { tex: wt, hard: .8, snd: 'wool', fuel: 5 }); PR[1021 + i] = [3, .6];
    const gt = api.texture('glas_' + k, (x, y) => { const edge = x < 2 || y < 2 || x > 29 || y > 29; if (edge) return c.map(v => v * .7); if (((x + y) % 3 === 0 && (x * 7 + y) % 5 < 2) || (x === y + 6 && x < 12)) return c.map(v => Math.min(255, v * 1.15)); return [0, 0, 0, 0]; });
    api.addBlock(1041 + i, k + 'es_glas', n + 'es Glas', Object.assign({}, { tex: gt, opaque: false, solid: true, hard: .3, snd: 'glass', cullSelf: true, drop: 0 })); PR[1041 + i] = [0, .4];
    api.recipe(['WWW', 'WDW', 'WWW'], { W: 'wolle', D: DYE[k] }, 1021 + i, 8);
    api.recipe(['GGG', 'GDG', 'GGG'], { G: 'glas', D: DYE[k] }, 1041 + i, 8);
  });
  BD[30].name = BD[30].name || 'Wolle';
  const MEAL = ITKEY.knochenmehl || ITKEY.knochen;
  const dye = (k, ins, n = 1) => api.recipe([ins.map((_, i) => 'abcd'[i]).join('')], Object.fromEntries(ins.map((v, i) => ['abcd'[i], v])), DYE[k], n);
  dye('rot', ['apfel'], 2); dye('gelb', ['glimmstaub'], 2); dye('gruen', ['eichenlaub'], 1); dye('blau', ['lapislazuli'], 2); dye('schwarz', ['kohle'], 2); dye('braun', ['erde', 'kohle'], 2);
  dye('orange', [DYE.rot, DYE.gelb], 2); dye('lila', [DYE.rot, DYE.blau], 2); dye('tuerkis', [DYE.blau, DYE.gruen], 2); dye('hellblau', [DYE.blau, MEAL], 2); dye('grau', [DYE.schwarz, MEAL], 2);
  dye('hellgrau', [DYE.grau, MEAL], 2); dye('rosa', [DYE.rot, MEAL], 2); dye('hellgruen', [DYE.gruen, MEAL], 2); dye('magenta', [DYE.lila, DYE.rosa], 2);
  if (ITKEY.weizen) dye('gelb', ['weizen'], 1);
});
