// Ackerbau – Hacken, Ackerboden, Weizen, Karotten, Kartoffeln, Zuckerrohr, Brot, Papier.
// Pflanzen wachsen bei Licht ≥ 9, mit Wasser in der Nähe (4 Blöcke) doppelt so schnell.
// Quellen: Grasblöcke (Samen), Zombies (Karotte/Kartoffel), Zuckerrohr wächst an Wasserufern; im Ex-Nihilo-Modpack aus dem Sieb.
Blockwelt.mod({ id: 'farming', name: 'Ackerbau', version: '1.0', author: 'Blockwelt', description: 'Weizen, Karotten, Kartoffeln, Zuckerrohr, Hacken, Brot' }, api => {
  const h = (x, y, s) => api.hash(x, y, s);
  // ---------- Texturen ----------
  const soil = (wet) => (x, y) => { const n = .85 + h(x, y, 90) * .2; const f = (x % 8 === 0 || x % 8 === 7) ? .7 : 1; const b = wet ? [70, 45, 25] : [115, 80, 50]; return [b[0] * n * f, b[1] * n * f, b[2] * n * f]; };
  const stem = (x, y, top, col) => { const c = (x * 7 + 3) % 9; return (c === 0 || c === 4) && y >= top ? col : null; };
  function crop(stage, kind) { // stage 0..3
    const top = 30 - (stage + 1) * 6; return (x, y) => {
      const s = stem(x, y, top, stage === 3 && kind === 'wheat' ? [200, 170, 70] : [70, 150 - stage * 10, 40]); if (s) return s;
      if (stage === 3) { if (kind === 'wheat' && (x * 7 + 3) % 9 < 2 && y >= top - 3 && y < top + 6) return [220, 190, 80]; if (kind === 'carrot' && y > 26 && (x * 7 + 3) % 9 === 1) return [240, 130, 30]; if (kind === 'potato' && y > 26 && (x % 9 === 2 || x % 9 === 3)) return [200, 165, 90]; }
      if ((kind !== 'wheat' || stage < 3) && y < top + 5 && y >= top - 2 && (x * 7 + 3) % 9 < 3) return [60, 140 + stage * 10, 40];
      return [0, 0, 0, 0];
    };
  }
  const cane = (x, y) => (x === 6 || x === 7 || x === 15 || x === 16 || x === 24 || x === 25) ? ((y % 10 === 0) ? [120, 170, 70] : [150, 200, 100] ) : ((x === 8 || x === 17 || x === 26) && y % 10 === 3 ? [100, 160, 60] : [0, 0, 0, 0]);
  // ---------- Blöcke ----------
  const FARM = api.block({ id: 70, key: 'ackerboden', name: 'Ackerboden', hardness: .6, tool: 'shovel', sound: 'dirt', drop: 'erde', textures: { top: soil(false), side: 'dirt', bottom: 'dirt' } });
  const farmWet = api.texture('ackerboden_nass', soil(true)); api.blocks[FARM].wetTop = farmWet; api.blocks[FARM].metaTex = true;
  const crops = {};
  function cropBlock(id, key, name, kind) {
    const tx = [0, 1, 2, 3].map(s => api.texture(key + '_' + s, crop(s, kind)));
    const b = api.block({ id, key, name, hardness: 0, opaque: false, solid: false, sound: 'grass', textures: { all: key + '_0' } });
    Object.assign(api.blocks[b], { shape: 'cross', plant: false, crop: kind, use: 'mod', texFor: m => tx[Math.min(3, (m & 7) >> 1)], drop: 0 }); api.blocks[b].tex = tx.map(() => tx[3]).concat([tx[3], tx[3]]).slice(0, 6);
    IT[b].icon = isoIcon(tx[3], 0, 0, true); ICONURL[b] = IT[b].icon.toDataURL(); crops[b] = kind; return b;
  }
  const WHEAT_B = cropBlock(71, 'weizenpflanze', 'Weizenpflanze', 'wheat');
  const CARROT_B = cropBlock(72, 'karottenpflanze', 'Karottenpflanze', 'carrot');
  const POTATO_B = cropBlock(73, 'kartoffelpflanze', 'Kartoffelpflanze', 'potato');
  const CANE = api.block({ id: 74, key: 'zuckerrohr', name: 'Zuckerrohr', hardness: 0, opaque: false, solid: false, sound: 'grass', price: [8, 1], textures: { all: cane } });
  Object.assign(api.blocks[CANE], { shape: 'cross' }); IT[CANE].icon = isoIcon(api.blocks[CANE].tex[0], 0, 0, true); ICONURL[CANE] = IT[CANE].icon.toDataURL();
  // Pflanzen sind nicht direkt als Block im Inventar
  [WHEAT_B, CARROT_B, POTATO_B].forEach(b => { IT[b].hidden = true; });
  // ---------- Gegenstände ----------
  const seeds = api.itemDef({ id: 320, key: 'weizensamen', name: 'Weizensamen', price: [3, .3], icon: (g, d) => { for (let i = 0; i < 7; i++) d.blob(g, 8 + (i * 5) % 17, 9 + ((i * 11) % 15), 2.5, 3.5, [120, 160, 60], 30 + i); } });
  const wheat = api.itemDef({ id: 321, key: 'weizen', name: 'Weizen', price: [0, 1], icon: (g, d) => { for (let i = 0; i < 4; i++) d.oline(g, 9 + i * 4, 28, 13 + i * 3, 6, 2, [210, 180, 80]); d.line(g, 8, 20, 26, 20, 2, '#8a6a2a'); } });
  const bread = api.itemDef({ id: 322, key: 'brot', name: 'Brot', food: 5, saturation: 6, price: [6, 2], icon: (g, d) => d.blob(g, 16, 17, 12, 7, [190, 130, 60], 31, [.15, [220, 170, 100]]) });
  const carrot = api.itemDef({ id: 323, key: 'karotte', name: 'Karotte', food: 3, saturation: 3.6, price: [4, .8], icon: (g, d) => { d.poly(g, [[6, 26], [22, 8], [26, 12], [10, 28]], [240, 130, 30], true, 32); d.oline(g, 23, 9, 28, 3, 2, [70, 150, 40]); d.oline(g, 24, 10, 29, 7, 2, [70, 150, 40]); } });
  const potato = api.itemDef({ id: 324, key: 'kartoffel', name: 'Kartoffel', food: 1, saturation: .6, price: [4, .8], icon: (g, d) => d.blob(g, 16, 17, 10, 8, [200, 165, 90], 33, [.1, [150, 120, 60]]) });
  const baked = api.itemDef({ id: 325, key: 'ofenkartoffel', name: 'Ofenkartoffel', food: 5, saturation: 6, price: [6, 2], icon: (g, d) => d.blob(g, 16, 17, 10, 8, [215, 160, 70], 34, [.15, [170, 110, 40]]) });
  const paper = api.itemDef({ id: 326, key: 'papier', name: 'Papier', price: [0, 1], icon: (g, d) => { d.poly(g, [[6, 6], [26, 8], [24, 27], [5, 25]], [240, 240, 230], true, 35); } });
  const hoe = (id, key, name, col, tier, dur) => api.itemDef({ id, key, name, tool: { type: 'hoe', tier, speed: 1, dur, dmg: 1 }, icon: (g, d) => { d.oline(g, 7, 27, 22, 10, 3, [137, 103, 59]); d.poly(g, [[16, 6], [27, 4], [28, 9], [20, 11]], col, true, 36); } });
  const MEAL = api.itemDef({ id: 336, key: 'knochenmehl', name: 'Knochenmehl', price: [3, .5], icon: (g, d) => { d.blob(g, 16, 18, 10, 8, [245, 245, 238], 37); d.blob(g, 12, 13, 4, 3, [255, 255, 250], 38); } });
  const H = [hoe(331, 'holzhacke', 'Holzhacke', [168, 135, 82], 1, 59), hoe(332, 'steinhacke', 'Steinhacke', [138, 138, 138], 2, 131), hoe(333, 'eisenhacke', 'Eisenhacke', [226, 226, 226], 3, 250), hoe(334, 'diamanthacke', 'Diamanthacke', [80, 230, 220], 4, 1561)];
  // ---------- Rezepte ----------
  [['eichenholzbretter', 331], ['bruchstein', 332], ['eisenbarren', 333], ['diamant', 334]].forEach(([m, o]) => api.recipe(['XX', ' |', ' |'], { X: m === 'eichenholzbretter' ? ['eichenholzbretter', 'birkenholzbretter'] : m, '|': 'stock' }, o));
  api.recipe(['WWW'], { W: 'weizen' }, 'brot');
  api.recipe(['ZZZ'], { Z: 'zuckerrohr' }, 'papier', 3);
  api.recipe(['W'], { W: 'weizen' }, 'weizensamen', 2);
  api.smelt('kartoffel', 'ofenkartoffel');
  api.recipe(['K'], { K: 'knochen' }, 'knochenmehl', 3);
  api.recipes.push({ type: 'Knochenmehl', station: MEAL, in: [[MEAL, 1]], out: [[42, 1], [321, 1]], note: 'Rechtsklick auf Setzling, Feldfrucht oder Zuckerrohr: wächst sofort ein Stück' });
  // ---------- Quellen ----------
  const _g = api.blocks[1].drop; api.blocks[1].drop = () => Math.random() < .1 ? seeds : 2; // Grasblock: manchmal Samen
  MOBT.zombie.drops.push([carrot, 1, 1, .025], [potato, 1, 1, .025]);
  api.recipes.push({ type: 'Grasblock abbauen', station: 1, in: [[1, 1]], out: [[seeds, 1, .1], [2, 1, .9]] });
  api.recipes.push({ type: 'Ackerbau', station: H[0], in: [[seeds, 1]], out: [[wheat, 1], [seeds, 3, .6]], note: 'auf Ackerboden pflanzen, Licht ≥ 9, Wasser in 4 Blöcken = schneller · reif: Rechtsklick erntet und pflanzt automatisch neu' });
  api.recipes.push({ type: 'Ackerbau', station: H[0], in: [[carrot, 1]], out: [[carrot, 4, .7]], note: '1–4 Karotten pro Pflanze' });
  api.recipes.push({ type: 'Ackerbau', station: H[0], in: [[potato, 1]], out: [[potato, 4, .7]], note: '1–4 Kartoffeln pro Pflanze' });
  api.recipes.push({ type: 'Zuckerrohr', station: CANE, in: [[CANE, 1]], out: [[CANE, 2]], note: 'auf Erde/Gras/Sand direkt neben Wasser, wächst bis 3 hoch' });
  // Zuckerrohr an Ufern in normalen Welten
  api.on('chunkGenerated', e => {
    if (api.world.type === 'sky') return; const d = e.c.d;
    for (let i = 0; i < 10; i++) { const x = Math.floor(h(e.X + i, e.Z, 91) * 16), z = Math.floor(h(e.X, e.Z + i, 92) * 16);
      let y = WH - 2; while (y > 1 && !d[e.I(x, y, z)]) y--; const b = d[e.I(x, y, z)]; if (![1, 2, 5].includes(b) || d[e.I(x, y + 1, z)]) continue;
      let water = false; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, nz = z + dz; if (nx >= 0 && nz >= 0 && nx < 16 && nz < 16 && d[e.I(nx, y, nz)] === 22) water = true; }
      if (!water) continue; const hh = 1 + Math.floor(h(x, z, 93) * 3); for (let k = 1; k <= hh; k++) d[e.I(x, y + k, z)] = CANE; }
  });
  // ---------- Hacken & Pflanzen ----------
  const waterNear = (x, y, z) => { for (let dx = -4; dx <= 4; dx++) for (let dz = -4; dz <= 4; dz++) for (let dy = 0; dy <= 1; dy++) if (api.world.get(x + dx, y + dy, z + dz) === 22) return true; return false; };
  api.on('useItem', e => {
    const s = held(); const t = e.target; if (!s || !t || player.gm === 2 || player.gm === 3) return; const it = IT[s.id];
    if (it.tool && it.tool.type === 'hoe') { if ([1, 2, 37].includes(t.id) && t.n[1] === 1 && !api.world.get(t.x, t.y + 1, t.z)) { api.world.set(t.x, t.y, t.z, FARM, waterNear(t.x, t.y, t.z) ? 1 : 0); sfx('place', t, .7, 1, 'dirt'); useDurability(s); swingT = .25; } return; }
    if (s.id === MEAL) { const id = t.id; let used = false; if (Blockwelt.farm.grow(t.x, t.y, t.z)) used = true; else if (BD[id] && BD[id].plant) { used = true; if (Math.random() < .45) growTree(t.x, t.y, t.z, id === 43); } if (used) { particles(t.x + .5, t.y + .5, t.z + .5, [.5, 1, .4], 8, .4, 2); if (player.gm !== 1) consumeHeld(); swingT = .25; } return; }
    const plant = s.id === seeds ? WHEAT_B : s.id === carrot ? CARROT_B : s.id === potato ? POTATO_B : 0;
    if (plant && t.id === FARM && t.n[1] === 1 && !api.world.get(t.x, t.y + 1, t.z)) { api.world.set(t.x, t.y + 1, t.z, plant, 0); sfx('place', t, .5, 1, 'grass'); if (player.gm !== 1) consumeHeld(); jobPay('plant'); swingT = .25; }
  });
  api.on('blockPlace', e => { // Zuckerrohr nur neben Wasser
    if (e.id !== CANE) return; const below = api.world.get(e.x, e.y - 1, e.z); if (below === CANE) return;
    if (![1, 2, 5, 37].includes(below)) { api.ui.toast('Zuckerrohr braucht Erde, Gras oder Sand'); return false; }
    if (![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dz]) => api.world.get(e.x + dx, e.y - 1, e.z + dz) === 22)) { api.ui.toast('Zuckerrohr muss direkt neben Wasser stehen'); return false; }
  });
  // Ernte
  api.on('blockDrops', e => {
    if (!crops[e.id]) { if (e.id === CANE) { e.drop = CANE; e.n = 1; } return; }
    const m = (e.m ?? api.world.meta(e.x, e.y, e.z)) & 7, ripe = m >= 7, kind = crops[e.id];
    e.drop = 0; const at = (id, n) => spawnDrop(id, n, e.x + .5, e.y + .3, e.z + .5);
    if (kind === 'wheat') { if (ripe) { at(wheat, 1); at(seeds, 1 + Math.floor(Math.random() * 3)); } else at(seeds, 1); }
    else { const it = kind === 'carrot' ? carrot : potato; at(it, ripe ? 1 + Math.floor(Math.random() * 4) : 1); }
    if (ripe) { api.emit('harvest', { kind, x: e.x, y: e.y, z: e.z }); if (player.gm === 0) jobPay('harvest', kind); }
  });
  // Reife Pflanzen mit Rechtsklick ernten – die Pflanze bleibt stehen und wächst neu (ein Samen/eine Frucht wird wieder eingepflanzt)
  api.on('interact', e => { if (!crops[e.id] || player.gm === 2 || player.gm === 3) return; const m = api.world.meta(e.x, e.y, e.z) & 7; if (m < 7) return;
    const kind = crops[e.id], at = (id, n) => { if (n > 0) spawnDrop(id, n, e.x + .5, e.y + .4, e.z + .5); };
    if (kind === 'wheat') { at(wheat, 1); at(seeds, Math.floor(Math.random() * 3)); }
    else at(kind === 'carrot' ? carrot : potato, Math.floor(Math.random() * 4));
    api.world.set(e.x, e.y, e.z, e.id, 0); sfx('place', e, .6, 1.1, 'grass'); particles(e.x + .5, e.y + .5, e.z + .5, [.5, .8, .3], 6, .3, 1.5); swingT = .25;
    api.emit('harvest', { kind, x: e.x, y: e.y, z: e.z }); if (player.gm === 0) jobPay('harvest', kind); return false; });
  // Karotten und Kartoffeln: auf Ackerboden zielen = pflanzen statt essen
  const canPlant = t => t && t.id === FARM && t.n[1] === 1 && !api.world.get(t.x, t.y + 1, t.z);
  IT[carrot].plantOn = canPlant; IT[potato].plantOn = canPlant;
  // Pflanzen brechen ab, wenn der Boden fehlt; Zuckerrohr bricht nach oben weg
  api.on('blockBroken', e => { if (e.id !== CANE) return; for (let yy = e.y + 1; yy < e.y + 4; yy++) if (api.world.get(e.x, yy, e.z) === CANE) breakBlock(e.x, yy, e.z, true); });
  api.job('bauer', { n: 'Bauer', d: 'Reife Pflanzen ernten', harvest: { wheat: 1.5, carrot: 1.2, potato: 1.2 } });
  // ---------- Wachstum ----------
  const FIELD = new Set(); // bekannte Pflanzen und Ackerböden
  api.on('blockSet', e => { const k = pk(e.x, e.y, e.z); if (crops[e.id] || e.id === CANE || e.id === FARM) FIELD.add(k); else FIELD.delete(k);
    if (e.old === FARM && crops[api.world.get(e.x, e.y + 1, e.z)]) breakBlock(e.x, e.y + 1, e.z, true); });
  api.on('worldStart', () => { FIELD.clear(); for (const [c2, mm] of MODS) { const [cx, cz] = c2.split(',').map(Number); for (const i in mm) { const id = mm[i]; if (crops[id] || id === CANE || id === FARM) { const ii = +i; FIELD.add(pk(cx * 16 + ii % 16, (ii / 256) | 0, cz * 16 + (((ii / 16) | 0) % 16))); } } } });
  let acc = 0;
  api.on('tick', dt => {
    if (api.net.client) return; acc += dt; if (acc < 1) return; const step = acc; acc = 0; const rate = (Blockwelt.tickrate || 1);
    for (const k of FIELD) { const [x, y, z] = k.split(',').map(Number); if (Math.abs(x - player.p.x) > 96 || Math.abs(z - player.p.z) > 96) continue; const id = api.world.get(x, y, z);
      if (id === FARM) { const wet = waterNear(x, y, z) ? 1 : 0; if ((api.world.meta(x, y, z) & 1) !== wet) api.world.set(x, y, z, FARM, wet); continue; }
      if (crops[id]) { const m = api.world.meta(x, y, z) & 7; if (m >= 7 || lightAt(x, y + 1, z) < 9) continue; const wet = api.world.meta(x, y - 1, z) & 1;
        if (Math.random() < step * rate * (wet ? 1 / 25 : 1 / 60)) api.world.set(x, y, z, id, m + 1); continue; }
      if (id === CANE && api.world.get(x, y + 1, z) === 0) { let hgt = 1; while (api.world.get(x, y - hgt, z) === CANE) hgt++; if (hgt < 3 && Math.random() < step * rate / 45) api.world.set(x, y + 1, z, CANE); }
    }
  });
  Blockwelt.farm = { FIELD, crops, CANE, FARM, grow(x, y, z) { const id = api.world.get(x, y, z); if (crops[id]) { const m = api.world.meta(x, y, z) & 7; if (m < 7) api.world.set(x, y, z, id, Math.min(7, m + 1 + Math.floor(Math.random() * 2))); return true; } if (id === CANE) { let top = y; while (api.world.get(x, top + 1, z) === CANE) top++; let hgt = 1; while (api.world.get(x, top - hgt, z) === CANE) hgt++; if (hgt < 3 && !api.world.get(x, top + 1, z)) api.world.set(x, top + 1, z, CANE); return true; } return false; } };
  // Ackerboden mit nassem Look
  const _tex = texOf; texOf = function (id, f, m) { if (id === FARM && f === 3 && (m & 1)) return farmWet; return _tex(id, f, m); };
});
