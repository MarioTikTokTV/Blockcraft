// ===== Modpack „Ex Nihilo – Aus dem Nichts“: Kern =====
// Sieb, Fass (Kompost, Regenwasser, Ton), Hämmer, Hirtenstab, Holzeimer, Steinchen und Erzbrocken.
// Start auf einer Skyblock-Insel OHNE Erzgenerator: Alles entsteht aus Erde, Laub und Bruchstein.
Blockwelt.mod({ id: 'exnihilo', name: 'Ex Nihilo – Kern', version: '1.0', author: 'Blockwelt', description: 'Sieb, Fass, Hämmer, Hirtenstab, Erzbrocken' }, api => {
  const h = (x, y, s) => api.hash(x, y, s), T3 = api.THREE;
  const OAK = [168, 135, 82], DARK = [96, 70, 40];
  const wd = (x, y, k = 1) => { const n = (.86 + h(x, y >> 2, 81) * .2) * k; return [OAK[0] * n, OAK[1] * n, OAK[2] * n]; };
  // ---------- Blöcke ----------
  const SIEVE = api.block({ id: 60, key: 'sieb', name: 'Sieb', hardness: 2, tool: 'axe', sound: 'wood', opaque: true, fuel: 5, price: [60, 6],
    textures: { top: (x, y) => (x < 3 || y < 3 || x > 28 || y > 28) ? wd(x, y, .8) : ((x % 3 === 0 || y % 3 === 0) ? [70, 70, 70] : [35, 30, 25]),
      side: (x, y) => y < 6 ? wd(x, y, .8) : ((x < 5 || x > 26) ? wd(x, y, .7) : (y > 26 ? wd(x, y, .6) : [0, 0, 0, 0])) }, use: e => useSieve(e) });
  api.blocks[SIEVE].opaque = false;
  const BARREL = api.block({ id: 61, key: 'fass', name: 'Fass', hardness: 2, tool: 'axe', sound: 'wood', fuel: 7.5, price: [40, 4],
    textures: { top: (x, y) => (x < 3 || y < 3 || x > 28 || y > 28) ? wd(x, y, .85) : [0, 0, 0, 0], bottom: (x, y) => wd(x, y, .8),
      side: (x, y) => (y === 5 || y === 6 || y === 25 || y === 26) ? [70, 70, 75] : (x % 6 === 0 ? wd(x, y, .7) : wd(x, y)) }, use: e => useBarrel(e) });
  api.blocks[BARREL].opaque = false;
  const DUST = api.block({ id: 62, key: 'staub', name: 'Staub', hardness: .4, tool: 'shovel', sound: 'sand', price: [0, 1],
    textures: { all: (x, y) => { const n = .9 + h(x, y, 83) * .1; return [232 * n, 226 * n, 206 * n]; } } });
  // ---------- Gegenstände ----------
  const I = {};
  I.peb = api.itemDef({ id: 300, key: 'steinchen', name: 'Steinchen', price: [0, .2], icon: (g, d) => { d.blob(g, 11, 20, 5, 4, [140, 140, 140], 1); d.blob(g, 21, 18, 4, 4, [120, 120, 125], 2); d.blob(g, 16, 11, 4, 3, [150, 150, 150], 3); } });
  I.iron = api.itemDef({ id: 301, key: 'eisenbrocken', name: 'Eisenbrocken', price: [0, 3], icon: (g, d) => d.blob(g, 16, 17, 9, 8, [130, 125, 120], 4, [.35, [220, 175, 145]]) });
  I.gold = api.itemDef({ id: 302, key: 'goldbrocken', name: 'Goldbrocken', price: [0, 6], icon: (g, d) => d.blob(g, 16, 17, 9, 8, [130, 125, 120], 5, [.35, [250, 210, 60]]) });
  const mesh = (id, key, name, col, tier, price) => { const m = api.itemDef({ id, key, name, stack: 16, price, extra: { mesh: tier }, icon: (g, d) => { g.fillStyle = d.rgb([120, 90, 50]); g.fillRect(4, 4, 24, 24); g.fillStyle = '#000'; g.fillRect(7, 7, 18, 18); g.fillStyle = d.rgb(col); for (let i = 7; i < 25; i += 3) { g.fillRect(i, 7, 1, 18); g.fillRect(7, i, 18, 1); } } }); return m; };
  I.m1 = mesh(303, 'fadennetz', 'Fadennetz', [235, 235, 235], 1, [0, 4]);
  I.m2 = mesh(304, 'feuersteinnetz', 'Feuersteinnetz', [110, 110, 120], 2, [0, 12]);
  I.m3 = mesh(305, 'eisennetz', 'Eisennetz', [215, 215, 215], 3, [0, 60]);
  I.m4 = mesh(306, 'diamantnetz', 'Diamantnetz', [90, 230, 220], 4, [0, 300]);
  const hammer = (id, key, name, col, tier, speed, dur) => api.itemDef({ id, key, name, tool: { type: 'pick', tier, speed, dur, dmg: 2 + tier }, extra: { hammer: true }, icon: (g, d) => { d.oline(g, 6, 27, 18, 15, 3, [137, 103, 59]); d.poly(g, [[12, 9], [20, 1], [30, 11], [22, 19]], col, true, 6); } });
  I.h1 = hammer(307, 'holzhammer', 'Holzhammer', [168, 135, 82], 1, 1.6, 64);
  I.h2 = hammer(308, 'steinhammer', 'Steinhammer', [138, 138, 138], 2, 3.2, 132);
  I.h3 = hammer(309, 'eisenhammer', 'Eisenhammer', [226, 226, 226], 3, 4.8, 256);
  I.h4 = hammer(310, 'diamanthammer', 'Diamanthammer', [80, 230, 220], 4, 6.4, 1600);
  I.crook = api.itemDef({ id: 311, key: 'hirtenstab', name: 'Hirtenstab', tool: { type: 'crook', tier: 0, speed: 1, dur: 64, dmg: 1 }, icon: (g, d) => { d.oline(g, 9, 28, 16, 11, 2, [150, 112, 64]); d.oline(g, 16, 11, 17, 5, 2, [150, 112, 64]); d.oline(g, 17, 5, 23, 4, 2, [150, 112, 64]); d.oline(g, 23, 4, 26, 8, 2, [150, 112, 64]); d.oline(g, 26, 8, 24, 12, 2, [150, 112, 64]); } });
  const bucket = (id, key, name, water) => api.itemDef({ id, key, name, stack: water ? 1 : 16, price: water ? [0, 0] : [15, 2], icon: (g, d) => { d.poly(g, [[7, 11], [25, 11], [22, 28], [10, 28]], [150, 112, 64], true, 7); g.fillStyle = water ? '#3a6ad8' : '#3a2a18'; g.fillRect(9, 11, 14, 3); d.line(g, 7, 11, 16, 3, 1, '#555'); d.line(g, 16, 3, 25, 11, 1, '#555'); } });
  I.b0 = bucket(312, 'holzeimer', 'Holzeimer', false); I.b1 = bucket(313, 'wassereimer', 'Wassereimer', true);
  // ---------- Rezepte ----------
  const P = ['eichenholzbretter', 'birkenholzbretter'];
  api.recipe(['P P', 'P P', '| |'], { P, '|': 'stock' }, 'sieb');
  api.recipe(['P P', 'P P', 'PPP'], { P }, 'fass');
  api.recipe(['ss', 'ss'], { s: 'steinchen' }, 'bruchstein');
  api.recipe(['ii', 'ii'], { i: 'eisenbrocken' }, 'eisenerz');
  api.recipe(['gg', 'gg'], { g: 'goldbrocken' }, 'golderz');
  api.recipe(['SSS', 'S|S', 'SSS'], { S: 'faden', '|': 'stock' }, 'fadennetz');
  api.recipe(['LLL', 'L|L', 'LLL'], { L: ['eichenlaub', 'birkenlaub'], '|': 'stock' }, 'fadennetz'); // Notlösung ohne Faden
  api.recipe(['FFF', 'FNF', 'FFF'], { F: 'feuerstein', N: 'fadennetz' }, 'feuersteinnetz');
  api.recipe(['III', 'INI', 'III'], { I: 'eisenbarren', N: 'feuersteinnetz' }, 'eisennetz');
  api.recipe(['DDD', 'DND', 'DDD'], { D: 'diamant', N: 'eisennetz' }, 'diamantnetz');
  [['holzhammer', P], ['steinhammer', 'bruchstein'], ['eisenhammer', 'eisenbarren'], ['diamanthammer', 'diamant']].forEach(([o, m]) => api.recipe([' X ', ' |X', '|  '], { X: m, '|': 'stock' }, o));
  api.recipe(['||', ' |', ' |'], { '|': 'stock' }, 'hirtenstab');
  api.recipe(['P P', ' P '], { P }, 'holzeimer');
  // ---------- Siebtabellen: [Gegenstand, Chancen ohne Netz / Faden / Feuerstein / Eisen / Diamant] ----------
  const LOOT = {
    2: [[300, [.9, 1, 1, 1, 1]], [300, [.45, .6, .7, .8, .9]], [300, [.2, .3, .4, .5, .6]], [42, [.05, .06, .07, .08, .1]], [43, [.03, .04, .05, .06, .08]], [100, [.08, .1, .12, .12, .15]]],
    37: [[300, [.9, 1, 1, 1, 1]], [300, [.4, .5, .6, .7, .8]], [42, [.04, .05, .06, .07, .08]]],
    6: [[105, [.15, .25, .3, .35, .4]], [101, [.06, .12, .15, .18, .2]], [301, [.05, .12, .18, .24, .3]], [301, [0, .05, .1, .15, .2]], [302, [0, .04, .07, .1, .14]], [104, [0, 0, .005, .015, .03]]],
    5: [[301, [.05, .1, .15, .2, .25]], [302, [.02, .05, .07, .09, .12]], [106, [.05, .08, .1, .12, .15]]],
    62: [[130, [.1, .15, .2, .2, .25]], [106, [.1, .15, .2, .25, .3]], [302, [.02, .04, .06, .08, .1]], [104, [0, 0, 0, .01, .02]]]
  };
  // Ackerbau, Lapis und Smaragde aus dem Sieb (wenn die Mods geladen sind)
  const K = k => ITKEY[k];
  if (K('weizensamen')) { LOOT[2].push([K('weizensamen'), [.06, .07, .08, .09, .1]], [K('karotte'), [.03, .035, .04, .045, .05]], [K('kartoffel'), [.03, .035, .04, .045, .05]]); LOOT[37].push([K('weizensamen'), [.06, .07, .08, .09, .1]]); LOOT[5].push([K('zuckerrohr'), [.04, .045, .05, .055, .06]]); }
  if (K('lapislazuli')) LOOT[6].push([K('lapislazuli'), [0, .04, .06, .08, .1]]);
  if (K('smaragd')) LOOT[6].push([K('smaragd'), [0, 0, .005, .01, .02]]);
  const HAMMER = { 4: 6, 3: 6, 28: 4, 6: 5, 5: DUST, 31: 5 };
  const COMPOST = { 9: .125, 12: .125, 42: .125, 43: .125, 143: .1, 134: .1, 135: .15, 137: .15, 139: .15, 141: .15, 136: .2, 138: .2, 140: .2, 142: .2, 132: .05, 2: 0 };
  delete COMPOST[2];
  // Fürs Rezeptbuch eintragen
  for (const k in LOOT) api.recipes.push({ type: 'Sieb', station: SIEVE, in: [[+k, 1]], out: LOOT[k].map(([id, c]) => [id, 1, [c[0], c[4]]]), note: 'Chance ohne Netz – mit Diamantnetz' });
  for (const k in HAMMER) api.recipes.push({ type: 'Hammer', station: I.h1, in: [[+k, 1]], out: [[HAMMER[k], 1]], note: 'mit einem Hammer abbauen' });
  api.recipes.push({ type: 'Fass: Kompost', station: BARREL, in: Object.keys(COMPOST).map(k => [+k, Math.ceil(1 / COMPOST[k])]), out: [[2, 1]], note: 'eine der Zutaten bis 100 %, dann kurz warten' });
  api.recipes.push({ type: 'Fass: Regenwasser', station: BARREL, in: [], out: [[I.b1, 1]], note: 'leeres Fass unter freiem Himmel füllt sich nur bei Regen; mit Holzeimer abholen' });
  api.recipes.push({ type: 'Fass: Wasser + Staub', station: BARREL, in: [[I.b1, 1], [DUST, 1]], out: [[33, 1]], note: 'Staub in ein volles Wasserfass' });
  api.recipes.push({ type: 'Hirtenstab', station: I.crook, in: [[9, 1]], out: [[42, 1, .35], [42, 1, .2], [143, 1, .08]], note: 'Laub mit dem Hirtenstab abbauen (zusätzlich)' });
  api.job('siebmeister', { n: 'Siebmeister', d: 'Erde, Kies, Sand und Staub sieben', sift: { 2: .3, 37: .3, 6: .6, 5: .5, 62: .6 } });

  // ---------- Zustand (pro Welt gespeichert) ----------
  const st = api.storage('exnihilo'); let S = new Map(), B = new Map(), dirty = false, saveT = 0; const vis = new Map();
  const wkey = () => 'w' + api.world.seed;
  api.on('worldStart', () => { for (const v of vis.values()) v.forEach(m => api.scene.remove(m)); vis.clear(); const d = st.get(wkey(), {}); S = new Map(d.s || []); B = new Map(d.b || []); if (Blockwelt.exn && Blockwelt.exn.INF) { Blockwelt.exn.INF.clear(); (d.inf || []).forEach(([k, v]) => Blockwelt.exn.INF.set(k, v)); } for (const k of S.keys()) visual(k); for (const k of B.keys()) visual(k); });
  const persist = () => { if (dirty) { st.set(wkey(), { s: [...S], b: [...B], inf: Blockwelt.exn && Blockwelt.exn.INF ? [...Blockwelt.exn.INF] : [] }); dirty = false; } };
  addEventListener('beforeunload', persist);
  const lam = c => new T3.MeshLambertMaterial({ color: new T3.Color(c[0] / 255, c[1] / 255, c[2] / 255) });
  const M = { compost: lam([90, 110, 50]), water: new T3.MeshLambertMaterial({ color: 0x3a6ad8, transparent: true, opacity: .8 }), witch: new T3.MeshLambertMaterial({ color: 0x4a1a6a, transparent: true, opacity: .85, emissive: 0x200830 }), liner: new T3.MeshLambertMaterial({ color: 0x5a4024, side: T3.BackSide }) };
  function visual(k) {
    (vis.get(k) || []).forEach(m => api.scene.remove(m)); const out = []; const [x, y, z] = k.split(',').map(Number);
    if (S.has(k)) { const s = S.get(k); if (s.in) { const m = new T3.Mesh(blockGeo(s.in, 1), blockLambert); const hh = .3 * (1 - s.p) + .04; m.scale.set(.84, hh, .84); m.position.set(x + .5, y + 1 + hh / 2, z + .5); out.push(m); } }
    if (B.has(k)) { const b = B.get(k); const liner = new T3.Mesh(new T3.BoxGeometry(.82, .94, .82), M.liner); liner.position.set(x + .5, y + .47, z + .5); out.push(liner);
      const lvl = b.mode === 'compost' ? b.v : b.mode === 'water' ? b.v : b.mode === 'witch' ? 1 : (b.mode === 'dirt' || b.mode === 'clay' || b.mode === 'soulsand') ? 1 : 0;
      if (lvl > 0) { const mat = b.mode === 'water' ? M.water : b.mode === 'witch' ? M.witch : b.mode === 'compost' ? M.compost : blockLambert; const g = (b.mode === 'dirt' || b.mode === 'clay' || b.mode === 'soulsand') ? blockGeo(b.mode === 'dirt' ? 2 : b.mode === 'clay' ? 33 : 87, 1) : new T3.BoxGeometry(1, 1, 1); const m = new T3.Mesh(g, mat); const hh = .86 * lvl; m.scale.set(.8, hh, .8); m.position.set(x + .5, y + .06 + hh / 2, z + .5); out.push(m); } }
    out.forEach(m => api.scene.add(m)); vis.set(k, out);
  }
  const bar = api.ui.hud('exnBar', 'left:50%;top:calc(50% + 40px);transform:translateX(-50%);font-size:15px;color:#fff;text-shadow:1px 1px 0 #000;background:rgba(0,0,0,.35);padding:2px 10px;display:none');
  let barT = 0; const say = t => { bar.textContent = t; bar.style.display = 'block'; barT = 1.6; };
  const take = () => { if (player.gm !== 1) consumeHeld(); };
  const tierOf = s => s && s.mesh ? IT[s.mesh].mesh : 0;
  // ---------- Sieb ----------
  function useSieve(e) {
    const k = pk(e.x, e.y, e.z); const s = S.get(k) || { mesh: 0, in: 0, p: 0 }; S.set(k, s); const hs = held(); const it = hs && IT[hs.id];
    if (it && it.mesh && !s.mesh && !s.in) { s.mesh = hs.id; take(); say('Netz eingesetzt: ' + it.name); api.sound('place', e, .6, 1, 'wool'); dirty = true; return; }
    if (!s.in && hs && LOOT[hs.id]) { // ein Block hinein – füllt auch benachbarte leere Siebe
      for (const [kk, ss] of near(e, true)) { if (ss.in || !held() || held().id !== hs.id) continue; ss.in = hs.id; ss.p = 0; take(); visual(kk); }
      api.sound('place', e, .5, 1, BD[hs.id].snd); dirty = true; return;
    }
    if (s.in) { // sieben – alle befüllten Siebe in der Nähe gleichzeitig
      for (const [kk, ss] of near(e, false)) { if (!ss.in) continue; ss.p += .17 + tierOf(ss) * .02; const [x, y, z] = kk.split(',').map(Number);
        particles(x + .5, y + 1.15, z + .5, tileAvg[BD[ss.in].tex[3]], 2, .3, 1.2);
        if (ss.p >= 1) { const t = tierOf(ss); for (const [id, ch] of LOOT[ss.in]) if (Math.random() < ch[t]) spawnDrop(id, 1, x + .5, y + 1.2, z + .5); if (player.gm === 0) jobPay('sift', ss.in); api.emit('exn:sift', { in: ss.in }); ss.in = 0; ss.p = 0; }
        visual(kk); }
      api.sound('dig', e, .6, 1, BD[s.in] ? BD[s.in].snd : 'gravel'); say('Sieben … ' + Math.min(100, Math.round(s.p * 100)) + ' %' + (s.mesh ? ' · ' + IT[s.mesh].name : ' · ohne Netz')); dirty = true; return;
    }
    if (!hs && s.mesh) { giveItem(s.mesh, 1); say('Netz entnommen'); s.mesh = 0; dirty = true; return; }
    say(s.mesh ? 'Leg Erde, Kies, Sand oder Staub hinein' : 'Ohne Netz geht es, mit Netz findest du mehr. Rechtsklick mit Erde, Kies, Sand oder Staub.');
  }
  function near(e, includeEmpty) { const L = []; for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) { const k = pk(e.x + dx, e.y, e.z + dz); if (api.world.get(e.x + dx, e.y, e.z + dz) !== SIEVE) continue; if (!S.has(k)) S.set(k, { mesh: 0, in: 0, p: 0 }); L.push([k, S.get(k)]); } return L.sort((a, b) => a[0] === pk(e.x, e.y, e.z) ? -1 : 0); }
  // ---------- Fass ----------
  function useBarrel(e) {
    const k = pk(e.x, e.y, e.z); const b = B.get(k) || { mode: 'empty', v: 0, t: 0 }; B.set(k, b); const hs = held(); const id = hs ? hs.id : 0;
    if (b.mode === 'dirt' || b.mode === 'clay' || b.mode === 'soulsand') { const out = b.mode === 'dirt' ? 2 : b.mode === 'clay' ? 33 : 87; giveItem(out, 1); api.emit('exn:' + b.mode, {}); b.mode = 'empty'; b.v = 0; say(b.mode === 'empty' ? IT[out].name + ' entnommen' : ''); api.sound('pop', e, .6); }
    else if ((b.mode === 'empty' || b.mode === 'compost') && COMPOST[id]) { if (b.v >= 1) { say('Kompost reift …'); return; } b.mode = 'compost'; b.v = Math.min(1, b.v + COMPOST[id]); take(); particles(e.x + .5, e.y + 1, e.z + .5, [.4, .6, .2], 3, .3, 1); api.sound('place', e, .5, 1, 'grass'); if (b.v >= 1) b.t = 6; say('Kompost: ' + Math.round(b.v * 100) + ' %'); }
    else if (b.mode === 'empty' && (id === I.b1 || id === ITKEY.wassereimer_eisen)) { b.mode = 'water'; b.v = 1; player.inv[player.sel] = { id: id === I.b1 ? I.b0 : ITKEY.eimer, n: 1 }; updHotbar(); heldUpdate(); api.sound('splash', e, .6); say('Fass mit Wasser gefüllt'); }
    else if (b.mode === 'water' && b.v >= 1 && (id === I.b0 || id === ITKEY.eimer)) { const full = id === I.b0 ? I.b1 : ITKEY.wassereimer_eisen; b.mode = 'empty'; b.v = 0; if (hs.n > 1) { hs.n--; giveItem(full, 1); } else player.inv[player.sel] = { id: full, n: 1 }; updHotbar(); heldUpdate(); api.sound('splash', e, .6); say('Wasser abgefüllt'); }
    else if (b.mode === 'water' && b.v >= 1 && id === DUST) { take(); b.mode = 'clay'; api.sound('place', e, .6, 1, 'dirt'); say('Staub + Wasser = Ton'); }
    else if (b.mode === 'water' && b.v >= 1 && id && id === ITKEY.pilzsporen) { take(); b.mode = 'witch'; api.sound('splash', e, .7, .6); particles(e.x + .5, e.y + 1, e.z + .5, [.5, .2, .7], 12, .3, 1.5); say('Die Sporen verwandeln das Wasser in Hexenwasser!'); api.emit('exn:witch', {}); }
    else if (b.mode === 'witch' && id === 5) { take(); b.mode = 'soulsand'; api.sound('place', e, .6, 1, 'sand'); say('Hexenwasser + Sand = Seelensand'); }
    else if (b.mode === 'witch' && id === ITKEY.wassereimer_eisen) { say('Hexenwasser: Wirf Sand hinein, um Seelensand zu erhalten'); }
    else say(b.mode === 'witch' ? 'Hexenwasser – Sand hineinwerfen ergibt Seelensand' : b.mode === 'water' ? 'Wasser: ' + Math.round(b.v * 100) + ' %' + (b.v >= 1 ? ' – mit Holzeimer abfüllen oder Staub hineinwerfen' : ' (füllt sich bei Regen unter freiem Himmel)') : b.mode === 'compost' ? 'Kompost: ' + Math.round(b.v * 100) + ' %' : 'Leeres Fass: Laub, Setzlinge oder Essen kompostieren · bei Regen sammelt es unter freiem Himmel Wasser');
    visual(k); dirty = true;
  }
  // Jedes Fass von Anfang an kennen (auch ohne Rechtsklick), damit es bei Regen Wasser sammelt
  api.on('blockSet', e => { if (e.id === BARREL) { const k = pk(e.x, e.y, e.z); if (!B.has(k)) { B.set(k, { mode: 'empty', v: 0, t: 0 }); visual(k); dirty = true; } } });
  api.on('worldStart', () => { for (const [c2, mm] of MODS) { const [cx, cz] = c2.split(',').map(Number); for (const i in mm) if (mm[i] === BARREL) { const ii = +i, k = pk(cx * 16 + ii % 16, (ii / 256) | 0, cz * 16 + (((ii / 16) | 0) % 16)); if (!B.has(k)) { B.set(k, { mode: 'empty', v: 0, t: 0 }); visual(k); } } } });
  // ---------- Ticks: Kompost reift, Regenwasser ----------
  let tickT = 0;
  api.on('tick', dt => {
    barT -= dt; if (barT < 0) bar.style.display = 'none'; saveT -= dt; if (saveT < 0) { saveT = 5; persist(); }
    tickT -= dt; if (tickT > 0) return; tickT = .5;
    for (const [k, b] of B) { const [x, y, z] = k.split(',').map(Number); if (Math.abs(x - player.p.x) > 80 || Math.abs(z - player.p.z) > 80) continue; let ch = false;
      if (b.mode === 'compost' && b.v >= 1) { b.t -= .5; if (b.t <= 0) { b.mode = 'dirt'; ch = true; api.sound('place', { x, y, z }, .4, 1, 'dirt'); } }
      if ((b.mode === 'empty' || (b.mode === 'water' && b.v < 1)) && WEATHER.rain && underOpenSky(x, y, z)) { b.mode = 'water'; b.v = Math.min(1, b.v + .5 / 60); ch = true; } // nur bei Regen unter freiem Himmel
      if (ch) { visual(k); dirty = true; } }
  });
  // ---------- Hammer & Hirtenstab ----------
  api.on('blockBreak', e => { const s = held(); if (!s || !IT[s.id].hammer || player.gm !== 0 || !HAMMER[e.id]) return;
    api.world.set(e.x, e.y, e.z, 0); spawnDrop(HAMMER[e.id], 1, e.x + .5, e.y + .3, e.z + .5); sfx('break', { x: e.x, y: e.y, z: e.z }, 1, .8, 'gravel'); particles(e.x + .5, e.y + .5, e.z + .5, tileAvg[BD[e.id].tex[3]], 10, .35, 3); api.emit('exn:hammer', { in: e.id }); return false; });
  api.on('blockBroken', e => {
    const s = held(); if (s && IT[s.id].tool && IT[s.id].tool.type === 'crook' && BD[e.id] && BD[e.id].leaves && player.gm === 0) { const sap = e.id === 12 ? 43 : 42; if (Math.random() < .35) spawnDrop(sap, 1, e.x + .5, e.y + .3, e.z + .5); if (Math.random() < .2) spawnDrop(sap, 1, e.x + .5, e.y + .3, e.z + .5); if (e.id === 9 && Math.random() < .08) spawnDrop(143, 1, e.x + .5, e.y + .3, e.z + .5); if (Math.random() < .03) spawnDrop(I.worm, 1, e.x + .5, e.y + .3, e.z + .5); useDurability(s); }
    const k = pk(e.x, e.y, e.z);
    if (e.id === SIEVE && S.has(k)) { const s2 = S.get(k); if (s2.mesh) spawnDrop(s2.mesh, 1, e.x + .5, e.y + .5, e.z + .5); if (s2.in) spawnDrop(s2.in, 1, e.x + .5, e.y + .5, e.z + .5); S.delete(k); }
    if (e.id === BARREL && B.has(k)) { const b = B.get(k); if (b.mode === 'dirt') spawnDrop(2, 1, e.x + .5, e.y + .5, e.z + .5); if (b.mode === 'clay') spawnDrop(33, 1, e.x + .5, e.y + .5, e.z + .5); if (b.mode === 'soulsand') spawnDrop(87, 1, e.x + .5, e.y + .5, e.z + .5); B.delete(k); }
    if (vis.has(k)) { vis.get(k).forEach(m => api.scene.remove(m)); vis.delete(k); } dirty = true;
  });
  // ---------- Holzeimer: Wasser schöpfen und ausgießen ----------
  api.on('useItem', e => {
    const s = held(); if (!s || (s.id !== I.b0 && s.id !== I.b1) || player.gm === 2) return;
    const o = eye(), d = fwd();
    if (s.id === I.b0) { for (let t = .5; t < 5; t += .25) { const x = Math.floor(o.x + d.x * t), y = Math.floor(o.y + d.y * t), z = Math.floor(o.z + d.z * t); const b = api.world.get(x, y, z); if (b === 83) { say('Lava würde den Holzeimer verbrennen'); return; } if (b === 22 && getM(x, y, z) !== 0) return; if (b === 22) { api.world.set(x, y, z, 0); if (s.n > 1) { s.n--; giveItem(I.b1, 1); } else player.inv[player.sel] = { id: I.b1, n: 1 }; updHotbar(); heldUpdate(); sfx('splash', null, .6); return; } if (b && BD[b].opaque) return; } return; }
    if (!e.target) return; const x = e.target.x + e.target.n[0], y = e.target.y + e.target.n[1], z = e.target.z + e.target.n[2];
    const cur = api.world.get(x, y, z); if (cur !== 0 && !(cur === 22 && getM(x, y, z) !== 0)) return; if (typeof dimKind === 'function' && dimKind(x) === 'nether') { particles(x + .5, y + .5, z + .5, [.7, .7, .7], 8, .4, 1); sfx('fire', { x, y, z }, .8); } else api.world.set(x, y, z, 22); if (player.gm !== 1) { player.inv[player.sel] = { id: I.b0, n: 1 }; updHotbar(); heldUpdate(); } sfx('splash', { x, y, z }, .7); api.emit('exn:water', {});
  });
  // ---------- Start-Insel ohne Erzgenerator ----------
  api.on('islandCreated', e => { if (api.world.get(e.ox, e.Y, e.oz + 5) === 41) api.world.set(e.ox, e.Y, e.oz + 5, 1); });
  // ---------- Fadenwürmer & befallenes Laub ----------
  const leafTex = st2 => (x, y) => { if (h(x >> 1, y >> 1, 95) < .14 - st2 * .03) return [0, 0, 0, 0]; const g = .7 + h(x, y, 96) * .5, w = st2 / 3; let c = [62 * g + (235 - 62 * g) * w, 128 * g + (235 - 128 * g) * w, 42 * g + (230 - 42 * g) * w]; if (st2 >= 2 && ((x + y) % 7 === 0 || (x - y + 32) % 9 === 0)) c = [250, 250, 250]; return c; };
  const INFB = api.block({ id: 63, key: 'befallenes_laub', name: 'Befallenes Laub', hardness: .2, sound: 'grass', opaque: false, cullSelf: true, drop: 0, textures: { all: leafTex(0) } });
  const ISTG = [0, 1, 2, 3].map(s => api.texture('befallenes_laub_' + s, leafTex(s))); Object.assign(api.blocks[INFB], { leaves: true, metaTex: true, tex: [ISTG[2], ISTG[2], ISTG[2], ISTG[2], ISTG[2], ISTG[2]] });
  IT[INFB].icon = isoIcon(ISTG[2], ISTG[2], ISTG[2]); ICONURL[INFB] = IT[INFB].icon.toDataURL();
  const _tx = texOf; texOf = function (id, f, m) { return id === INFB ? ISTG[m & 3] : _tx(id, f, m); };
  I.worm = api.itemDef({ id: 314, key: 'fadenwurm', name: 'Fadenwurm', price: [0, 2], icon: (g, d) => { for (let i = 0; i < 6; i++) d.blob(g, 7 + i * 3.6, 18 + Math.sin(i * 1.3) * 4, 3.2, 3.2, [235, 230, 210], 97 + i); g.fillStyle = '#222'; g.fillRect(26, 15, 2, 2); } });
  I.wormC = api.itemDef({ id: 315, key: 'gekochter_fadenwurm', name: 'Gekochter Fadenwurm', food: 2, saturation: 1.2, price: [0, 1], icon: (g, d) => { for (let i = 0; i < 6; i++) d.blob(g, 7 + i * 3.6, 18 + Math.sin(i * 1.3) * 4, 3.2, 3.2, [200, 150, 90], 98 + i); } });
  api.smelt('fadenwurm', 'gekochter_fadenwurm'); COMPOST[I.worm] = .1;
  ['weizensamen', 'karotte', 'kartoffel', 'weizen', 'zuckerrohr'].forEach(k => { if (ITKEY[k]) COMPOST[ITKEY[k]] = k === 'weizen' ? .15 : .1; });
  const INF = new Map(); // "x,y,z" -> Fortschritt 0..1
  api.on('useItem', e => { const s = held(); const t = e.target; if (!s || s.id !== I.worm || !t || !(t.id === 9 || t.id === 12) || player.gm === 2) return; api.world.set(t.x, t.y, t.z, INFB, 0); INF.set(pk(t.x, t.y, t.z), 0); if (player.gm !== 1) consumeHeld(); api.sound('eat', t, .6); particles(t.x + .5, t.y + .5, t.z + .5, [.95, .95, .9], 6, .4, 1); dirty = true; });
  api.on('blockSet', e => { if (e.id === INFB && !INF.has(pk(e.x, e.y, e.z))) INF.set(pk(e.x, e.y, e.z), ((api.world.meta(e.x, e.y, e.z) & 3) / 3) * .99); });
  const infOf = (x, y, z, m) => { const k = pk(x, y, z); return INF.has(k) ? INF.get(k) : ((m ?? api.world.meta(x, y, z)) & 3) / 3; };
  let infT = 0;
  api.on('tick', dt => {
    if (target && target.id === INFB) say('Befallen: ' + Math.floor(infOf(target.x, target.y, target.z) * 100) + ' %' + (infOf(target.x, target.y, target.z) >= 1 ? ' – mit dem Hirtenstab abbauen' : ''));
    infT -= dt; if (infT > 0 || api.net.client) return; const step = .5 - infT; infT = .5; const rate = Blockwelt.tickrate || 1;
    for (const [k, p] of INF) { const [x, y, z] = k.split(',').map(Number); if (api.world.get(x, y, z) !== INFB) { INF.delete(k); continue; } if (Math.abs(x - player.p.x) > 96 || Math.abs(z - player.p.z) > 96) continue;
      const np = Math.min(1, p + step * rate / 80); INF.set(k, np); const sNew = Math.min(3, Math.floor(np * 3.999)); if (sNew !== (api.world.meta(x, y, z) & 3)) api.world.set(x, y, z, INFB, sNew);
      if (np >= 1 && Math.random() < step * rate * .04) { const [dx, dy, dz] = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1], [1, 1, 0], [-1, 0, 1], [0, -1, -1]][Math.floor(Math.random() * 9)]; const nb = api.world.get(x + dx, y + dy, z + dz); if (nb === 9 || nb === 12) { api.world.set(x + dx, y + dy, z + dz, INFB, 0); INF.set(pk(x + dx, y + dy, z + dz), 0); } }
      dirty = true; }
  });
  api.on('blockDrops', e => { if (e.id !== INFB) return; e.drop = 0; const p = infOf(e.x, e.y, e.z, e.m); INF.delete(pk(e.x, e.y, e.z)); const s = held(); const crook = s && IT[s.id].tool && IT[s.id].tool.type === 'crook';
    if (!crook) return; const at = (id, n) => spawnDrop(id, n, e.x + .5, e.y + .3, e.z + .5);
    if (p >= 1) { at(131, 1 + (Math.random() < .5 ? 1 : 0)); if (Math.random() < .1) at(I.worm, 1); api.emit('exn:string', {}); } else if (p >= .5 && Math.random() < p * .5) at(131, 1); });
  api.recipes.push({ type: 'Hirtenstab', station: I.crook, in: [[9, 1]], out: [[I.worm, 1, .03]], note: 'Fadenwurm – seltener als ein Apfel' });
  api.recipes.push({ type: 'Fadenwurm ins Laub setzen', station: INFB, in: [[I.worm, 1], [9, 1]], out: [[INFB, 1]], note: 'Rechtsklick aufs Laub; der Befall wächst und springt auf Nachbarlaub über' });
  api.recipes.push({ type: 'Befallenes Laub (100 %) mit Hirtenstab', station: INFB, in: [[INFB, 1]], out: [[131, 2, .5], [131, 1], [I.worm, 1, .1]] });
  // Speicherung des Befalls
  const _persist = persist;
  Blockwelt.exn = { LOOT, HAMMER, COMPOST, I, SIEVE, BARREL, DUST, INF, INFB };
});
