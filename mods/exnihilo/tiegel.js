// ===== Ex Nihilo: Tiegel, Holztiegel, Steinfass, Porzellanton, zerkleinerter Netherrack =====
// Tiegel schmilzt Bruchstein, Stein, Kies und Netherrack zu Lava. Die Hitzequelle darunter bestimmt das Tempo:
//   Fackel ×1 · Leuchtstein/Glimmstein ×2 · brennender Ofen ×2 · fließende Lava ×3 · Lavaquelle ×4.
// Holztiegel macht ohne Hitze aus Laub und Setzlingen Wasser. Steinfass hält Lava: + Wassereimer → Obsidian, + Kohle → Netherrack.
Blockwelt.mod({ id: 'exn-tiegel', name: 'Ex Nihilo – Tiegel & Lava', version: '1.0', author: 'Blockwelt', description: 'Tiegel mit Hitzequellen, Holztiegel, Steinfass, Porzellan, Netherrack sieben' }, api => {
  const h = (x, y, s) => api.hash(x, y, s), T3 = api.THREE, E = Blockwelt.exn;
  const POR = [222, 214, 200], OAK = [168, 135, 82];
  const shade = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
  const crucTex = (base, seed) => ({
    top: (x, y) => (x < 3 || y < 3 || x > 28 || y > 28) ? shade(base, .9 + h(x, y, seed) * .1) : (x < 5 || y < 5 || x > 26 || y > 26) ? shade(base, .55) : [0, 0, 0, 0],
    side: (x, y) => { if (y > 27 && (x < 6 || x > 25)) return shade(base, .7); if (y > 27) return [0, 0, 0, 0]; const k = .82 + h(x, y >> 1, seed) * .18; return shade(base, y < 3 ? 1.05 : k); },
    bottom: (x, y) => shade(base, .75) });
  // ---------- Blöcke ----------
  const CRUC = api.block({ id: 91, key: 'tiegel', name: 'Tiegel', hardness: 2, tool: 'pick', sound: 'stone', price: [0, 20], textures: crucTex(POR, 901), use: e => useCruc(e) });
  const WCRUC = api.block({ id: 92, key: 'holztiegel', name: 'Holztiegel', hardness: 2, tool: 'axe', sound: 'wood', fuel: 5, price: [30, 3], textures: crucTex(OAK, 902), use: e => useCruc(e) });
  const RAW = api.block({ id: 93, key: 'ungebrannter_tiegel', name: 'Ungebrannter Tiegel', hardness: 1, tool: 'shovel', sound: 'dirt', price: [0, 6], textures: crucTex([190, 185, 175], 903) });
  const SBARREL = api.block({ id: 94, key: 'steinfass', name: 'Steinfass', hardness: 3, tool: 'pick', tier: 1, sound: 'stone', price: [0, 12],
    textures: { top: (x, y) => (x < 3 || y < 3 || x > 28 || y > 28) ? shade([130, 130, 130], .9 + h(x, y, 904) * .15) : [0, 0, 0, 0], bottom: (x, y) => shade([120, 120, 120], .8 + h(x, y, 905) * .2),
      side: (x, y) => (y === 5 || y === 6 || y === 25 || y === 26) ? [80, 80, 85] : shade([135, 135, 135], (x % 8 === 0 ? .75 : .9) + h(x >> 1, y >> 1, 906) * .15) }, use: e => useStoneBarrel(e) });
  const CNETH = api.block({ id: 95, key: 'zerkleinerter_netherrack', name: 'Zerkleinerter Netherrack', hardness: .4, tool: 'shovel', sound: 'gravel', price: [0, 1],
    textures: { all: (x, y) => { const n = h(x, y, 907), c = h(x >> 1, y >> 1, 908); return c > .8 ? [150, 60, 55] : [100 + n * 40, 30 + n * 15, 30 + n * 12]; } } });
  for (const id of [CRUC, WCRUC, RAW, SBARREL]) api.blocks[id].opaque = false;
  const PORC = api.itemDef({ id: 360, key: 'porzellanton', name: 'Porzellanton', price: [0, 1], icon: (g, d) => d.blob(g, 16, 17, 10, 8, POR, 909, [.2, [250, 248, 240]]) });
  // ---------- Rezepte ----------
  api.recipe(['CM'], { C: 'tonklumpen', M: ITKEY.knochenmehl ? 'knochenmehl' : 'knochen' }, PORC, 1);
  api.recipe(['P P', 'P P', 'PPP'], { P: PORC }, RAW);
  api.smelt(RAW, CRUC);
  api.recipe(['L L', 'L L', 'S S'], { L: ['eichenstamm', 'birkenstamm'], S: ['eichenholzbretter', 'birkenholzbretter'] }, WCRUC);
  api.recipe(['S S', 'S S', 'SSS'], { S: 'stein' }, SBARREL);
  // Netherrack: Hammer zerkleinert, Sieb gibt Glimmstaub, Quarz, Gold
  E.HAMMER[86] = CNETH;
  E.LOOT[CNETH] = [[ITKEY.glimmstaub, [.1, .12, .15, .2, .25]], [ITKEY.netherquarz, [.08, .12, .15, .2, .25]], [302, [.05, .1, .15, .2, .25]], [301, [.03, .05, .08, .1, .12]], [ITKEY.glutstab || ITKEY.glimmstaub, [0, 0, .01, .02, .04]]].filter(r => r[0]);
  api.recipes.push({ type: 'Hammer', station: 307, in: [[86, 1]], out: [[CNETH, 1]], note: 'Netherrack mit einem Hammer abbauen' });
  E.LOOT[87] = [[ITKEY.netherquarz, [.1, .15, .2, .25, .3]], [ITKEY.glimmstaub, [.05, .08, .1, .12, .15]], [130, [.1, .12, .15, .18, .2]]].filter(r => r[0]);
  for (const k of [CNETH, 87]) if (E.LOOT[k]) api.recipes.push({ type: 'Sieb', station: 60, in: [[k, 1]], out: E.LOOT[k].map(([id, c]) => [id, 1, [c[0], c[4]]]), note: 'Chance ohne Netz – mit Diamantnetz' });
  // ---------- Tabellen ----------
  const MELT = { 4: 250, 3: 250, 6: 200, 86: 1000, 95: 1000, 28: 250, 17: 250 }; // in Millieimern (mB)
  const WMELT = { 9: 250, 12: 250, 42: 100, 43: 100, 143: 100, 74: 100 };
  const HEAT = () => ({ 27: 1, 45: 2, 88: 2 });
  function heatAt(x, y, z) { const id = api.world.get(x, y - 1, z); if (id === 83) return getM(x, y - 1, z) === 0 ? 4 : 3; if (id === 16 && typeof FURN !== 'undefined') { const f = FURN.get(pk(x, y - 1, z)); if (f && f.burn > 0) return 2; } return HEAT()[id] || 0; }
  api.recipes.push({ type: 'Tiegel', station: CRUC, in: Object.keys(MELT).map(k => [+k, Math.ceil(1000 / MELT[k])]), out: [[ITKEY.lavaeimer, 1]], note: 'Hitze darunter: Fackel ×1, Leuchtstein/Glimmstein/Ofen ×2, Lava ×4 · mit Eimer abfüllen' });
  api.recipes.push({ type: 'Holztiegel', station: WCRUC, in: Object.keys(WMELT).map(k => [+k, Math.ceil(1000 / WMELT[k])]), out: [[ITKEY.wassereimer_eisen, 1]], note: 'schmilzt ohne Hitze · mit Holz- oder Eisen-Eimer abfüllen' });
  api.recipes.push({ type: 'Steinfass', station: SBARREL, in: [[ITKEY.lavaeimer, 1], [ITKEY.wassereimer_eisen, 1]], out: [[46, 1]], note: 'Lava im Steinfass + Wassereimer = Obsidian' });
  api.recipes.push({ type: 'Steinfass', station: SBARREL, in: [[ITKEY.lavaeimer, 1], [101, 1]], out: [[86, 1]], note: 'Lava im Steinfass + Kohle = Netherrack' });
  api.recipes.push({ type: 'Steinfass', station: SBARREL, in: [[ITKEY.wassereimer_eisen, 1], [ITKEY.lavaeimer, 1]], out: [[4, 1]], note: 'Wasser im Steinfass + Lavaeimer = Bruchstein' });
  // ---------- Zustand ----------
  const st = api.storage('exn-tiegel'); let C = new Map(), dirty = false, saveT = 0; const vis = new Map(); const wkey = () => 'w' + api.world.seed;
  api.on('worldStart', () => { for (const v of vis.values()) v.forEach(m => api.scene.remove(m)); vis.clear(); C = new Map(st.get(wkey(), [])); for (const k of C.keys()) visual(k); });
  const persist = () => { if (dirty) { st.set(wkey(), [...C]); dirty = false; } }; addEventListener('beforeunload', persist);
  const lavaMat = new T3.MeshBasicMaterial({ color: 0xff7a1a }), waterMat = new T3.MeshLambertMaterial({ color: 0x3a6ad8, transparent: true, opacity: .85 });
  function visual(k) {
    (vis.get(k) || []).forEach(m => api.scene.remove(m)); const out = []; const c = C.get(k); if (!c) return; const [x, y, z] = k.split(',').map(Number);
    if (c.liq > 0) { const hh = .86 * Math.min(1, c.liq / 1000); const m = new T3.Mesh(new T3.BoxGeometry(.8, hh, .8), c.type === 'lava' ? lavaMat : waterMat); m.position.set(x + .5, y + .06 + hh / 2, z + .5); out.push(m); }
    if (c.solid > 0 && c.item) { const hh = Math.min(.8, .86 * c.solid / 1000); const top = .06 + .86 * Math.min(1, c.liq / 1000); const m = new T3.Mesh(blockGeo(api.blocks[c.item] && api.blocks[c.item].shape === 'cube' ? c.item : 4, 1), blockLambert); m.scale.set(.78, hh, .78); m.position.set(x + .5, y + Math.max(.06 + hh / 2, top - hh / 2 + .02), z + .5); out.push(m); }
    out.forEach(m => api.scene.add(m)); vis.set(k, out);
  }
  const bar = api.ui.hud('exnTgBar', 'left:50%;top:calc(50% + 62px);transform:translateX(-50%);font-size:15px;color:#fff;text-shadow:1px 1px 0 #000;background:rgba(0,0,0,.35);padding:2px 10px;display:none');
  let barT = 0; const say = t => { bar.textContent = t; bar.style.display = 'block'; barT = 2; };
  const take = () => { if (player.gm !== 1) consumeHeld(); };
  const swapHeld = to => { const hs = held(); if (player.gm === 1) return; if (hs.n > 1) { hs.n--; giveItem(to, 1); } else player.inv[player.sel] = { id: to, n: 1 }; updHotbar(); heldUpdate(); };
  const isEmptyBucket = id => id === ITKEY.eimer || id === 312, isWaterBucket = id => id === ITKEY.wassereimer_eisen || id === 313;
  // ---------- Tiegel benutzen ----------
  function useCruc(e) {
    const k = pk(e.x, e.y, e.z), wood = api.world.get(e.x, e.y, e.z) === WCRUC; const c = C.get(k) || { solid: 0, item: 0, liq: 0, type: wood ? 'water' : 'lava' }; C.set(k, c);
    const hs = held(), id = hs ? hs.id : 0, table = wood ? WMELT : MELT;
    if (table[id] && c.solid + table[id] <= 1000) { // auch benachbarte Tiegel befüllen (Schleichen = nur einen)
      c.solid += table[id]; c.item = id; take(); api.sound('place', e, .5, 1, BD[id] ? BD[id].snd : 'stone'); }
    else if (isEmptyBucket(id) && c.liq >= 1000) { if (!wood && id === 312) { say('Lava verbrennt den Holzeimer – nimm einen Eisen-Eimer'); return; }
      c.liq -= 1000; swapHeld(c.type === 'lava' ? ITKEY.lavaeimer : (id === 312 ? 313 : ITKEY.wassereimer_eisen)); api.sound(c.type === 'lava' ? 'fire' : 'splash', e, .7); api.emit('exn:crucible', { type: c.type }); if (c.type === 'lava' && Blockwelt.quests) Blockwelt.quests.flag('lava_made'); }
    else if (isEmptyBucket(id)) say('Noch nicht genug: ' + Math.floor(c.liq) + ' / 1000 mB');
    const heat = wood ? 1 : heatAt(e.x, e.y, e.z);
    say((wood ? 'Holztiegel' : 'Tiegel') + ' · Feststoff ' + Math.round(c.solid) + ' mB · ' + (c.type === 'lava' ? 'Lava ' : 'Wasser ') + Math.floor(c.liq) + ' / 1000 mB' + (wood ? '' : heat ? ' · Hitze ×' + heat : ' · keine Hitzequelle darunter!'));
    visual(k); dirty = true;
  }
  // ---------- Steinfass ----------
  function useStoneBarrel(e) {
    const k = pk(e.x, e.y, e.z); const c = C.get(k) || { sb: true, mode: 'empty' }; c.sb = true; C.set(k, c); const hs = held(), id = hs ? hs.id : 0;
    const content = () => { c.liq = c.mode === 'lava' || c.mode === 'water' ? 1000 : 0; c.type = c.mode; c.solid = c.mode === 'obsidian' || c.mode === 'netherrack' || c.mode === 'cobble' ? 1000 : 0; c.item = { obsidian: 46, netherrack: 86, cobble: 4 }[c.mode] || 0; };
    if (['obsidian', 'netherrack', 'cobble'].includes(c.mode)) { giveItem(c.item, 1); say(IT[c.item].name + ' entnommen'); c.mode = 'empty'; }
    else if (c.mode === 'empty' && id === ITKEY.lavaeimer) { c.mode = 'lava'; swapHeld(ITKEY.eimer); api.sound('fire', e, .6); say('Steinfass mit Lava gefüllt'); }
    else if (c.mode === 'empty' && isWaterBucket(id)) { c.mode = 'water'; swapHeld(id === 313 ? 312 : ITKEY.eimer); api.sound('splash', e, .6); say('Steinfass mit Wasser gefüllt'); }
    else if (c.mode === 'lava' && isWaterBucket(id)) { c.mode = 'obsidian'; swapHeld(id === 313 ? 312 : ITKEY.eimer); particles(e.x + .5, e.y + 1, e.z + .5, [.6, .6, .6], 10, .4, 1.5, -2); api.sound('fire', e, .9); say('Lava + Wasser = Obsidian'); if (Blockwelt.quests) Blockwelt.quests.flag('obsidian'); }
    else if (c.mode === 'lava' && id === 101) { c.mode = 'netherrack'; take(); api.sound('fire', e, .7); say('Lava + Kohle = Netherrack'); }
    else if (c.mode === 'water' && id === ITKEY.lavaeimer) { c.mode = 'cobble'; swapHeld(ITKEY.eimer); api.sound('fire', e, .7); say('Wasser + Lava = Bruchstein'); }
    else if (c.mode === 'lava' && id === ITKEY.eimer) { c.mode = 'empty'; swapHeld(ITKEY.lavaeimer); }
    else if (c.mode === 'water' && isEmptyBucket(id)) { c.mode = 'empty'; swapHeld(id === 312 ? 313 : ITKEY.wassereimer_eisen); }
    else say(c.mode === 'lava' ? 'Lava · Wassereimer → Obsidian · Kohle → Netherrack' : c.mode === 'water' ? 'Wasser · Lavaeimer → Bruchstein' : 'Leeres Steinfass: hält Wasser und Lava');
    content(); visual(k); dirty = true;
  }
  // ---------- Schmelzen ----------
  let tickT = 0;
  api.on('tick', dt => {
    barT -= dt; if (barT < 0) bar.style.display = 'none'; saveT -= dt; if (saveT < 0) { saveT = 5; persist(); }
    tickT -= dt; if (tickT > 0) return; const step = .5; tickT = step;
    for (const [k, c] of C) { if (c.sb) continue; const [x, y, z] = k.split(',').map(Number); if (Math.abs(x - player.p.x) > 96 || Math.abs(z - player.p.z) > 96) continue;
      const wood = api.world.get(x, y, z) === WCRUC; const heat = wood ? 1 : heatAt(x, y, z); if (!heat || c.solid <= 0 || c.liq >= 1000) continue;
      const amt = Math.min(c.solid, 1000 - c.liq, (wood ? 12 : 10) * heat * step); c.solid -= amt; c.liq += amt; if (c.solid <= 0) { c.solid = 0; c.item = 0; }
      if (!wood && Math.random() < .4) particles(x + .5, y + 1, z + .5, [1, .5, .1], 1, .2, .6, -1);
      visual(k); dirty = true; }
  });
  api.on('blockBroken', e => { const k = pk(e.x, e.y, e.z); if (!C.has(k)) return; C.delete(k); if (vis.has(k)) { vis.get(k).forEach(m => api.scene.remove(m)); vis.delete(k); } dirty = true; });
  Blockwelt.exn.CRUC = { get C() { return C; }, MELT, WMELT, heatAt };
});
