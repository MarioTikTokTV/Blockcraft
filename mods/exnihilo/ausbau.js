// ===== Ex Nihilo – Ausbau: Kupfer & Redstone aus dem Sieb, Samen, Kaktus, Pilzsporen, verdichtete Blöcke,
// schweres Sieb, automatisches Sieb (mit Strom), zerkleinerter Endstein =====
// Feste IDs: Gegenstände 316–319, Blöcke 1190–1197.
Blockwelt.mod({ id: 'exn-ausbau', name: 'Ex Nihilo – Ausbau', version: '1.0', author: 'Blockwelt', description: 'Kupfer- und Redstone-Sieben, Samen, Kaktus, Sporen, verdichtete Blöcke, schweres und automatisches Sieb, Endstein' }, api => {
  const E = Blockwelt.exn, h = (x, y, s) => api.hash(x, y, s), P = 1 / 16, T3 = api.THREE;
  const K = k => ITKEY[k] || 0; const LOOT = E.LOOT;
  // ---------- Gegenstände ----------
  const CU = api.itemDef({ id: 316, key: 'kupferbrocken', name: 'Kupferbrocken', price: [0, .8], icon: (g, d) => { for (let i = 0; i < 4; i++) d.blob(g, 9 + (i % 2) * 13, 10 + (i >> 1) * 12, 6, 5, [200, 115, 65], 316 + i, [.3, [120, 170, 140]]); } });
  const GRASS = api.itemDef({ id: 317, key: 'grassamen', name: 'Grassamen', price: [1, .3], icon: (g, d) => { for (let i = 0; i < 7; i++) d.blob(g, 8 + (i * 5) % 17, 9 + ((i * 11) % 15), 2.5, 3.5, [90, 170, 60], 317 + i); } });
  const CSEED = api.itemDef({ id: 318, key: 'kaktussamen', name: 'Kaktussamen', price: [1, .4], icon: (g, d) => { for (let i = 0; i < 6; i++) d.blob(g, 8 + (i * 6) % 17, 9 + ((i * 7) % 15), 2.5, 3, [70, 130, 50], 330 + i, [.4, [200, 190, 120]]); } });
  const SPORE = api.itemDef({ id: 319, key: 'pilzsporen', name: 'Pilzsporen', price: [2, .6], icon: (g, d) => { for (let i = 0; i < 9; i++) d.blob(g, 6 + (i * 7) % 20, 7 + ((i * 5) % 18), 2, 2, i % 2 ? [150, 90, 170] : [110, 80, 130], 340 + i); } });
  if (Blockwelt.strom) api.recipe(['CC', 'CC'], { C: CU }, Blockwelt.strom.ids.ORE);
  // ---------- Kaktus ----------
  const cacT = api.texture('kaktus_seite', (x, y) => { const rib = x % 8 === 0 || x % 8 === 7, spine = (x % 8 === 0) && (y % 6 === 2); if (spine) return [235, 230, 200]; return rib ? [40, 100, 35] : [70 + h(x, y, 350) * 25, 135 + h(x, y, 351) * 25, 55]; });
  const cacTop = api.texture('kaktus_oben', (x, y) => { const r = Math.hypot(x - 15.5, y - 15.5); return r < 3 ? [190, 210, 120] : [70 + h(x, y, 352) * 25, 140, 55]; });
  const CACTUS = api.addBlock(1190, 'kaktus', 'Kaktus', { tex: [cacT, cacT, cacTop, cacTop, cacT, cacT], opaque: false, solid: true, shape: 'boxes', hard: .4, snd: 'wool', price: [0, .6], boxFn: () => [[P, 0, P, 15 * P, 1, 15 * P]] });
  api.recipe(['C'], { C: CACTUS }, K('gruen_farbstoff') || CACTUS, 2);
  // ---------- verdichtete Blöcke ----------
  const PXC = {}; const compPx = (t, x, y) => { const d = PXC[t] || (PXC[t] = actx.getImageData((t % ATL) * TS, Math.floor(t / ATL) * TS, TS, TS).data); const i = (y * TS + x) * 4; return [d[i], d[i + 1], d[i + 2]]; };
  const compTex = (base, seed) => api.texture('verdichtet_' + seed, (x, y) => { const t = BD[base].tex[0]; const d = compPx(t, (x * 2) % 32, (y * 2) % 32); const e = (x % 11 === 0) || (y % 11 === 0); const k = e ? .7 : .95; return [d[0] * k, d[1] * k, d[2] * k]; });
  const COMP = { 1191: 6, 1192: 2, 1193: 5, 1194: 62 };
  const CNAME = { 1191: ['verdichteter_kies', 'Verdichteter Kies'], 1192: ['verdichtete_erde', 'Verdichtete Erde'], 1193: ['verdichteter_sand', 'Verdichteter Sand'], 1194: ['verdichteter_staub', 'Verdichteter Staub'] };
  for (const id in COMP) { const base = COMP[id]; if (!BD[base]) continue; api.addBlock(+id, CNAME[id][0], CNAME[id][1], { tex: compTex(base, id), hard: 1.5, tool: 'shovel', snd: BD[base].snd || 'gravel', price: [0, (PR[base] ? PR[base][1] : .2) * 9] });
    api.recipe(['BBB', 'BBB', 'BBB'], { B: base }, +id); api.recipe(['C'], { C: +id }, base, 9); }
  // ---------- zerkleinerter Endstein ----------
  if (BD[1180]) { api.addBlock(1197, 'zerkleinerter_endstein', 'Zerkleinerter Endstein', { tex: api.texture('zerkleinerter_endstein', (x, y) => { const n = h(x, y, 353), c = h(x >> 1, y >> 1, 354); return c > .82 ? [190, 190, 140] : [215 + n * 25, 215 + n * 22, 160 + n * 25]; }), hard: .5, tool: 'shovel', snd: 'gravel', price: [0, 1] });
    E.HAMMER[1180] = 1197; api.recipes.push({ type: 'Hammer', station: 307, in: [[1180, 1]], out: [[1197, 1]], note: 'Endstein mit einem Hammer abbauen' }); }
  // ---------- neue Siebergebnisse ----------
  const addLoot = (blk, id, ch) => { if (LOOT[blk] && id) LOOT[blk].push([id, ch]); };
  addLoot(6, CU, [.08, .1, .12, .15, .2]);
  addLoot(6, K('redstone'), [.04, .06, .08, .1, .13]);
  addLoot(2, GRASS, [.06, .07, .08, .09, .1]); addLoot(37, GRASS, [.06, .07, .08, .09, .1]);
  addLoot(2, SPORE, [.02, .025, .03, .035, .04]);
  addLoot(5, CSEED, [.04, .05, .06, .07, .08]);
  if (LOOT[95]) addLoot(95, K('redstone'), [.05, .08, .1, .12, .15]);
  if (BD[1197]) LOOT[1197] = [[K('enderperle'), [.02, .04, .06, .08, .1]], [K('glimmstaub'), [.05, .06, .08, .1, .12]], [CU, [.03, .04, .05, .06, .08]]].filter(r => r[0]);
  for (const k of [6, 2, 5, 1197]) if (LOOT[k]) { const i = api.recipes.findIndex(r => r.type === 'Sieb' && r.in[0][0] === k); const rec = { type: 'Sieb', station: E.SIEVE, in: [[k, 1]], out: LOOT[k].map(([id, c]) => [id, 1, [c[0], c[4]]]), note: 'Chance ohne Netz – mit Diamantnetz' }; if (i >= 0) api.recipes[i] = rec; else api.recipes.push(rec); }
  // ---------- Samen benutzen ----------
  api.on('useItem', e => { const s = held(), t = e.target; if (!s || !t || player.gm === 2 || player.gm === 3) return;
    if (s.id === GRASS && t.id === 2) { api.world.set(t.x, t.y, t.z, 1); particles(t.x + .5, t.y + 1, t.z + .5, [.4, .8, .3], 8, .4, 1.5); sfx('place', t, .6, 1, 'grass'); if (player.gm !== 1) consumeHeld(); swingT = .25; return false; }
    if (s.id === CSEED && t.id === 5 && t.n[1] === 1 && !api.world.get(t.x, t.y + 1, t.z)) { api.world.set(t.x, t.y + 1, t.z, CACTUS); sfx('place', t, .6, 1, 'wool'); if (player.gm !== 1) consumeHeld(); swingT = .25; return false; }
    if (s.id === SPORE && t.id === 2) { api.ui.toast('Sporen wirken nur in einem Fass mit Wasser (→ Hexenwasser)'); return false; } });
  api.on('blockPlace', e => { if (e.id !== CACTUS) return; const b = api.world.get(e.x, e.y - 1, e.z); if (b !== 5 && b !== CACTUS) { api.ui.toast('Kaktus wächst nur auf Sand'); return false; } });
  // Kaktus wächst (bis 3 hoch) und sticht
  const CAC = new Set(); api.on('blockSet', e => { const k = pk(e.x, e.y, e.z); if (e.id === CACTUS) CAC.add(k); else CAC.delete(k); });
  api.on('worldStart', () => { CAC.clear(); for (const [c2, mm] of MODS) { const [cx, cz] = c2.split(',').map(Number); for (const i in mm) if (mm[i] === CACTUS) { const ii = +i; CAC.add(pk(cx * 16 + ii % 16, (ii / 256) | 0, cz * 16 + (((ii / 16) | 0) % 16))); } } });
  let growT = 0, stingT = 0;
  api.on('tick', dt => { growT -= dt; stingT -= dt;
    if (growT < 0 && !NET.client) { growT = 4; const rate = Blockwelt.tickrate || 1; for (const k of [...CAC]) { const [x, y, z] = k.split(',').map(Number); if (api.world.get(x, y + 1, z) || api.world.get(x, y - 1, z) === CACTUS && api.world.get(x, y - 2, z) === CACTUS) continue; if (api.world.get(x, y - 1, z) !== 5 && api.world.get(x, y - 1, z) !== CACTUS) continue; if (Math.random() < .06 * rate) api.world.set(x, y + 1, z, CACTUS); } }
    if (stingT < 0 && player.alive && (player.gm === 0 || player.gm === 2)) { const p = player.p; for (const [dx, dz] of [[.35, 0], [-.35, 0], [0, .35], [0, -.35]]) for (const dy of [.1, 1]) if (api.world.get(Math.floor(p.x + dx), Math.floor(p.y + dy), Math.floor(p.z + dz)) === CACTUS) { stingT = .7; player.hurtT = 0; player.damage(1, null, false, 'cactus'); return; } } });
  // ---------- Schweres Sieb ----------
  const BASEOF = { 1191: 6, 1192: 2, 1193: 5, 1194: 62 };
  const steelT = api.texture('schweres_sieb', (x, y) => { const e = x < 3 || y < 3 || x > 28 || y > 28; if (e) return [85, 85, 92]; return (x % 4 === 0 || y % 4 === 0) ? [140, 140, 148] : [0, 0, 0, 0]; });
  const legT = api.texture('schweres_sieb_seite', (x, y) => (x < 4 || x > 27 || y < 5) ? [95, 95, 102] : [0, 0, 0, 0]);
  const HEAVY = api.addBlock(1195, 'schweres_sieb', 'Schweres Sieb', { tex: [legT, legT, steelT, steelT, legT, legT], opaque: false, solid: true, shape: 'boxes', hard: 4, tool: 'pick', tier: 1, snd: 'stone', use: 'mod', price: [0, 50],
    boxFn: () => [[0, 10 * P, 0, 1, 14 * P, 1], [0, 0, 0, 2 * P, 10 * P, 2 * P], [14 * P, 0, 0, 1, 10 * P, 2 * P], [0, 0, 14 * P, 2 * P, 10 * P, 1], [14 * P, 0, 14 * P, 1, 10 * P, 1]] });
  api.recipe(['I I', 'ISI', 'I I'], { I: 'eisenbarren', S: E.SIEVE }, HEAVY);
  const AUTO = api.addBlock(1196, 'automatisches_sieb', 'Automatisches Sieb', { tex: [legT, legT, steelT, steelT, legT, legT], opaque: false, solid: true, shape: 'boxes', hard: 4, tool: 'pick', tier: 1, snd: 'stone', use: 'mod', price: [0, 120],
    boxFn: () => [[0, 0, 0, 1, 3 * P, 1], [0, 10 * P, 0, 1, 14 * P, 1], [0, 3 * P, 0, 2 * P, 10 * P, 2 * P], [14 * P, 3 * P, 0, 1, 10 * P, 2 * P], [0, 3 * P, 14 * P, 2 * P, 10 * P, 1], [14 * P, 3 * P, 14 * P, 1, 10 * P, 1]],
    texM: (m, bx) => bx && bx[1] === 0 && bx[4] < .2 ? Array(6).fill(Blockwelt.strom ? BD[Blockwelt.strom.ids.CABLE].tex[0] : legT) : [legT, legT, steelT, steelT, legT, legT] });
  api.recipe(['RKR', 'ISI', 'IKI'], { R: K('redstone') ? 'redstone' : 'eisenbarren', K: Blockwelt.strom ? Blockwelt.strom.ids.CABLE : 'eisenbarren', I: 'eisenbarren', S: HEAVY }, AUTO);
  if (Blockwelt.strom) Blockwelt.strom.consumerBlock(AUTO);
  const st = api.storage('exn-ausbau'); let D = new Map(), dirty = false; const wkey = () => 'w' + api.world.seed;
  api.on('worldStart', () => { D = new Map(st.get(wkey(), [])); });
  const persist = () => { if (dirty) { st.set(wkey(), [...D]); dirty = false; } }; addEventListener('beforeunload', persist);
  const bar = api.ui.hud('exnAusBar', 'left:50%;top:calc(50% + 84px);transform:translateX(-50%);font-size:15px;color:#fff;text-shadow:1px 1px 0 #000;background:rgba(0,0,0,.35);padding:2px 10px;display:none'); let barT = 0;
  const say = t => { bar.textContent = t; bar.style.display = 'block'; barT = 2; };
  const tierOf = s => s.mesh ? IT[s.mesh].mesh : 0;
  function rollLoot(base, tier, times, out) { for (let r = 0; r < times; r++) for (const [id, ch] of LOOT[base] || []) if (Math.random() < ch[tier]) out(id); }
  api.on('interact', e => { if (e.id !== HEAVY && e.id !== AUTO) return; if (player.sneak) return; const k = pk(e.x, e.y, e.z); const s = D.get(k) || { mesh: 0, in: 0, p: 0, n: 0 }; D.set(k, s); const hs = held(), it = hs && IT[hs.id];
    const take = () => { if (player.gm !== 1) consumeHeld(); };
    if (it && it.mesh && !s.mesh) { s.mesh = hs.id; take(); say('Netz eingesetzt: ' + it.name); dirty = true; return false; }
    if (!hs && s.mesh && !s.in && !s.n) { giveItem(s.mesh, 1); s.mesh = 0; say('Netz entnommen'); dirty = true; return false; }
    if (e.id === HEAVY) {
      if (!s.in && hs && BASEOF[hs.id]) { s.in = hs.id; s.p = 0; take(); dirty = true; say('Schweres Sieb: ' + IT[s.in].name + ' eingelegt'); return false; }
      if (s.in) { s.p += .12; particles(e.x + .5, e.y + 1, e.z + .5, tileAvg[BD[s.in].tex[0]], 3, .3, 1); sfx('dig', e, .6, .8, BD[s.in].snd || 'gravel');
        if (s.p >= 1) { rollLoot(BASEOF[s.in], tierOf(s), 7, id => spawnDrop(id, 1, e.x + .5, e.y + 1.2, e.z + .5)); Blockwelt.quests && Blockwelt.quests.flag('exn_sift', 9); s.in = 0; s.p = 0; }
        say('Schweres Sieb … ' + Math.min(100, Math.round(s.p * 100)) + ' %' + (s.mesh ? ' · ' + IT[s.mesh].name : ' · ohne Netz')); dirty = true; return false; }
      say(s.mesh ? 'Leg verdichteten Kies, Erde, Sand oder Staub hinein (×7 Ertrag)' : 'Setz zuerst ein Netz ein – dann verdichtete Blöcke hineinlegen'); return false; }
    // automatisches Sieb: Blöcke von Hand oder aus einer Truhe darüber, Ergebnis in eine Truhe darunter
    if (hs && LOOT[hs.id] && s.n < 64) { const add = player.gm === 1 ? 1 : Math.min(hs.n, 64 - s.n); if (s.in && s.in !== hs.id) { say('Es liegt schon ' + IT[s.in].name + ' darin'); return false; } s.in = hs.id; s.n += add; if (player.gm !== 1) { hs.n -= add; if (!hs.n) player.inv[player.sel] = null; updHotbar(); heldUpdate(); } dirty = true; }
    const pw = Blockwelt.strom ? Blockwelt.strom.powered(e.x, e.y, e.z) : true;
    say('Automatisches Sieb · ' + (s.n ? s.n + '× ' + IT[s.in].name : 'leer') + (s.mesh ? ' · ' + IT[s.mesh].name : ' · ohne Netz') + (pw ? ' · Strom ✓' : ' · kein Strom (Kabel + Stromquelle anschließen)')); return false; });
  let autoT = 0, saveT = 0;
  api.on('tick', dt => { barT -= dt; if (barT < 0) bar.style.display = 'none'; saveT -= dt; if (saveT < 0) { saveT = 5; persist(); }
    if (NET.client) return; autoT -= dt; if (autoT > 0) return; autoT = 1.5;
    for (const [k, s] of D) { const [x, y, z] = k.split(',').map(Number); if (api.world.get(x, y, z) !== AUTO) continue; if (Math.abs(x - player.p.x) > 128 || Math.abs(z - player.p.z) > 128) continue;
      if (Blockwelt.strom) Blockwelt.strom.consumer(x, y, z, 2);
      if (!s.n && Blockwelt.truhen) { const id = Blockwelt.truhen.take(x, y + 1, z, id2 => !!LOOT[id2]); if (id) { s.in = id; s.n = 1; } }
      if (!s.n) continue; if (Blockwelt.strom && !Blockwelt.strom.powered(x, y, z)) continue;
      rollLoot(s.in, tierOf(s), 1, id => { const left = Blockwelt.truhen ? Blockwelt.truhen.add(x, y - 1, z, id, 1) : 1; if (left) spawnDrop(id, 1, x + .5, y + 1.1, z + .5); });
      particles(x + .5, y + .9, z + .5, tileAvg[BD[s.in].tex[0]], 2, .3, .8); s.n--; if (!s.n) s.in = 0; dirty = true; Blockwelt.quests && Blockwelt.quests.flag('exn_sift'); Blockwelt.quests && Blockwelt.quests.flag('auto_sift'); } });
  api.on('blockBroken', e => { const k = pk(e.x, e.y, e.z); const s = D.get(k); if (!s) return; if (s.mesh) spawnDrop(s.mesh, 1, e.x + .5, e.y + .5, e.z + .5); if (s.in) spawnDrop(s.in, s.n || 1, e.x + .5, e.y + .5, e.z + .5); D.delete(k); if (Blockwelt.strom) Blockwelt.strom.consumer(e.x, e.y, e.z, 0); dirty = true; });
  api.recipes.push({ type: 'Schweres Sieb', station: HEAVY, in: [[1191, 1]], out: [[K('eisenbrocken') || 301, 7, [.1, .9]]], note: 'verdichtete Blöcke: 7-facher Ertrag pro Durchgang' });
  api.recipes.push({ type: 'Automatisches Sieb', station: AUTO, in: [[6, 1]], out: [[CU, 1]], note: 'braucht Strom (2/s). Truhe darüber = Nachschub, Truhe darunter = Ausgabe' });
});
