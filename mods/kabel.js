// Kabel-Mod (eigenständig, unabhängig von Redstone): Strom erzeugen, speichern, leiten und Lampen mit Lichtschaltern betreiben.
// Kupfererz → Kupferbarren → Kabel. Stromquellen: Solarpanel (tagsüber unter freiem Himmel), Kohlegenerator (Brennstoff).
// Batterie speichert Strom. Lichtschalter unterbricht den Stromkreis. Lampen: Deckenlampe, Stehlampe, Leuchtpaneel.
// Feste IDs: Blöcke 1150–1162, Gegenstände 390–391. Andere Mods können Strom nutzen: Blockwelt.strom.consumer(x,y,z,bedarf) / powered(x,y,z).
Blockwelt.mod({ id: 'kabel', name: 'Strom & Kabel', version: '1.0', author: 'Blockwelt', description: 'Kupfer, Kabel, Solarpanel, Generator, Batterie, Lichtschalter und elektrische Lampen' }, api => {
  const h = (x, y, s) => api.hash(x, y, s), P = 1 / 16;
  const ORE = 1150, CABLE = 1151, SOLAR = 1152, GEN = 1153, BAT = 1154, SWITCH = 1155, CEIL = 1156, CEIL_ON = 1157, STAND = 1158, STAND_ON = 1159, PANEL = 1160, PANEL_ON = 1161;
  const D6 = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  const CU = [200, 110, 60];
  // ---------- Texturen ----------
  const sc = (c, k) => c.map(v => v * k);
  const oreT = api.texture('kupfererz', (x, y) => { const o = h(x >> 2, y >> 2, 501) < .22 && h(x, y, 502) > .25; if (o) return h(x, y, 503) > .5 ? [215, 125, 70] : [120, 170, 140]; const n = .8 + h(x, y, 504) * .25; return [125 * n, 125 * n, 125 * n]; });
  const cuT = api.texture('kupferkabel', (x, y) => { const s = (x + y) % 8 < 2; return sc(CU, s ? 1.2 : .85 + h(x, y, 505) * .15); });
  const solarTop = api.texture('solarpanel', (x, y) => { const e = x < 2 || y < 2 || x > 29 || y > 29, g = x % 8 === 0 || y % 8 === 0; return e ? [170, 170, 175] : g ? [120, 140, 170] : [30 + h(x, y, 506) * 20, 50 + h(x, y, 507) * 25, 110 + h(x, y, 508) * 40]; });
  const metal = api.texture('metallgehaeuse', (x, y) => { const e = x < 2 || y < 2 || x > 29 || y > 29, r = (x === 4 || x === 27) && (y === 4 || y === 27); return r ? [70, 70, 75] : e ? [110, 110, 118] : sc([165, 168, 175], .9 + h(x >> 1, y >> 1, 509) * .12); });
  const genFront = [0, 1].map(on => api.texture('generator_' + on, (x, y) => { const e = x < 2 || y < 2 || x > 29 || y > 29; if (e) return [110, 110, 118]; if (x > 8 && x < 23 && y > 14 && y < 27) return on ? (h(x, y, 510) > .45 ? [255, 160, 40] : [240, 90, 20]) : [30, 30, 32]; if (y > 4 && y < 10 && x > 6 && x < 25) return on ? [90, 220, 90] : [60, 80, 60]; return sc([165, 168, 175], .92); }));
  const batSide = [0, 1, 2, 3, 4].map(l => api.texture('batterie_' + l, (x, y) => { const e = x < 2 || y < 2 || x > 29 || y > 29; if (e) return [60, 60, 66]; if (x > 9 && x < 22 && y > 4 && y < 28) { const lv = 27 - (y - 5); return lv <= l * 5.5 ? [90, 230, 90] : [40, 45, 40]; } return [90 + h(x, y, 511) * 20, 90, 100]; }));
  const lampOff = api.texture('lampe_aus', (x, y) => { const n = h(x, y, 512); return [205 + n * 20, 200 + n * 20, 185 + n * 15]; });
  const lampOn = api.texture('lampe_an', (x, y) => { const n = h(x, y, 513); return [255, 245 - n * 15, 200 + n * 30]; });
  const panelT = [0, 1].map(on => api.texture('leuchtpaneel_' + on, (x, y) => { const e = x < 2 || y < 2 || x > 29 || y > 29; if (e) return [150, 150, 155]; const n = h(x >> 1, y >> 1, 514 + on); return on ? [255, 250 - n * 10, 230 + n * 20] : [190 + n * 15, 195 + n * 15, 200 + n * 15]; }));
  const switchT = [0, 1].map(on => api.texture('lichtschalter_' + on, (x, y) => { const e = x < 1 || y < 1 || x > 30 || y > 30; if (e) return [170, 170, 165]; const rocker = x > 9 && x < 22 && y > 6 && y < 25; if (rocker) return (on ? y < 16 : y >= 16) ? [225, 225, 218] : [190, 190, 184]; return [242, 242, 236]; }));
  const poleT = api.texture('lampenstange', (x, y) => sc([60, 60, 64], .9 + h(x, y, 516) * .15));
  const all = t => Array(6).fill(t);
  // ---------- Blöcke ----------
  api.addBlock(ORE, 'kupfererz', 'Kupfererz', { tex: oreT, hard: 3, tool: 'pick', tier: 1, snd: 'stone', price: [0, 2] });
  const INGOT = api.itemDef({ id: 390, key: 'kupferbarren', name: 'Kupferbarren', price: [6, 1.5], icon: (g, d) => { d.poly(g, [[4, 20], [12, 12], [28, 12], [20, 20]], CU, true, 517); d.poly(g, [[4, 20], [20, 20], [20, 25], [4, 25]], sc(CU, .75), true, 518); d.poly(g, [[20, 20], [28, 12], [28, 17], [20, 25]], sc(CU, .6), true, 519); } });
  api.smelt(ORE, INGOT); SMELT[ORE] = INGOT;
  const conducts = t => t === CABLE || t === SOLAR || t === GEN || t === BAT || t === SWITCH || LAMPS[t] !== undefined || CONS_IDS.has(t) || SUP_IDS.has(t);
  const CONS_IDS = new Set(); const SUP_IDS = new Map(); // Erzeuger-Blöcke anderer Mods: id -> fn(x,y,z) => Strom/s
  const cableBoxes = (x, y, z) => { const L = [[6 * P, 6 * P, 6 * P, 10 * P, 10 * P, 10 * P]]; if (x === undefined) return L.concat([[0, 6 * P, 6 * P, 1, 10 * P, 10 * P]]);
    D6.forEach(([dx, dy, dz], i) => { const t = getB(x + dx, y + dy, z + dz); if (!conducts(t)) return; const b = [6 * P, 6 * P, 6 * P, 10 * P, 10 * P, 10 * P]; const ax = i >> 1; if (i & 1) b[ax] = 0; else b[ax + 3] = 1; L.push(b); }); return L; };
  api.addBlock(CABLE, 'kupferkabel', 'Kupferkabel', { tex: cuT, opaque: false, solid: true, shape: 'boxes', hard: .3, snd: 'wool', price: [2, .3], boxFn: (m, x, y, z) => cableBoxes(x, y, z) },
    api.iconOf((g, d) => { d.oline(g, 4, 24, 28, 8, 4, CU); }));
  api.addBlock(SOLAR, 'solarpanel', 'Solarpanel', { tex: [metal, metal, metal, solarTop, metal, metal], opaque: false, solid: true, shape: 'boxes', hard: 1.5, tool: 'pick', snd: 'glass', price: [0, 40], boxFn: () => [[0, 0, 0, 1, 5 * P, 1]] });
  api.addBlock(GEN, 'kohlegenerator', 'Kohlegenerator', { tex: metal, hard: 3, tool: 'pick', snd: 'stone', use: 'mod', price: [0, 60], texM: m => { const t = all(metal); t[5] = t[4] = t[0] = t[1] = genFront[m & 1]; return t; } }, isoIcon(metal, genFront[0], genFront[0]));
  api.addBlock(BAT, 'batterie', 'Batterie', { tex: batSide[0], hard: 3, tool: 'pick', snd: 'stone', use: 'mod', price: [0, 80], texM: m => { const t = all(batSide[Math.min(4, m)]); t[2] = t[3] = metal; return t; } }, isoIcon(metal, batSide[3], batSide[3]));
  const SWB = [[3 * P, 0, 15 * P, 13 * P, 1, 1], [15 * P, 0, 3 * P, 1, 1, 13 * P], [3 * P, 0, 0, 13 * P, 1, P], [0, 0, 3 * P, P, 1, 13 * P]];
  api.addBlock(SWITCH, 'lichtschalter', 'Lichtschalter', { tex: switchT[0], opaque: false, solid: false, shape: 'boxes', hard: .5, snd: 'stone', use: 'mod', price: [3, .5],
    boxFn: (m, x, y, z) => { if (x !== undefined) { const arms = []; D6.forEach(([dx, dy, dz], i) => { if (getB(x + dx, y + dy, z + dz) !== CABLE) return; const b = [6 * P, 6 * P, 6 * P, 10 * P, 10 * P, 10 * P]; const ax = i >> 1; if (i & 1) b[ax] = 0; else b[ax + 3] = 1; arms.push(b); });
        if (arms.length) return [[4 * P, 4 * P, 4 * P, 12 * P, 12 * P, 12 * P]].concat(arms); } // im Kabelstrang: Schalterkasten mittig
      const b = SWB[m & 3].slice(); b[1] = 4 * P; b[4] = 12 * P; return [b]; }, texM: (m, bx) => bx && Math.abs(bx[1] - 4 * P) > .001 ? all(cuT) : all(switchT[(m & 4) ? 1 : 0]) }, isoIcon(switchT[1], 0, 0, true));
  // Lampen: [aus-ID, an-ID]
  const LAMPS = {}; const lamp = (off, on, key, name, boxes, texOff, texOn, icon) => {
    api.addBlock(off, key, name, { tex: texOff, opaque: false, solid: true, shape: boxes ? 'boxes' : 'cube', hard: .5, snd: 'glass', price: [0, 12], boxFn: boxes || undefined, texM: boxes ? (m, bx) => bx && bx[4] < .7 && bx[0] > 6 * P ? all(poleT) : texOff : undefined }, icon);
    api.addBlock(on, key + '_an', name + ' (an)', { tex: texOn, opaque: false, solid: true, shape: boxes ? 'boxes' : 'cube', hard: .5, snd: 'glass', light: [1, 14], drop: off, boxFn: boxes || undefined, texM: boxes ? (m, bx) => bx && bx[4] < .7 && bx[0] > 6 * P ? all(poleT) : texOn : undefined });
    if (!boxes) { BD[off].opaque = BD[on].opaque = true; BD[off].texM = BD[on].texM = undefined; }
    delete ITKEY[key + '_an']; LAMPS[off] = on; LAMPS[on] = off; };
  lamp(CEIL, CEIL_ON, 'deckenlampe', 'Deckenlampe', () => [[4 * P, 10 * P, 4 * P, 12 * P, 13 * P, 12 * P], [7 * P, 13 * P, 7 * P, 9 * P, 1, 9 * P]], all(lampOff), all(lampOn), isoIcon(lampOn, lampOff, lampOff));
  lamp(STAND, STAND_ON, 'stehlampe', 'Stehlampe', () => [[5 * P, 0, 5 * P, 11 * P, P, 11 * P], [7 * P, P, 7 * P, 9 * P, 11 * P, 9 * P], [4 * P, 11 * P, 4 * P, 12 * P, 1, 12 * P]], all(lampOff), all(lampOn),
    api.iconOf((g, d) => { d.poly(g, [[15, 10], [17, 10], [17, 27], [15, 27]], [60, 60, 64], true, 520); d.poly(g, [[9, 3], [23, 3], [26, 11], [6, 11]], [250, 240, 200], true, 521); d.poly(g, [[10, 27], [22, 27], [22, 29], [10, 29]], [60, 60, 64], true, 522); }));
  lamp(PANEL, PANEL_ON, 'leuchtpaneel', 'Leuchtpaneel', null, all(panelT[0]), all(panelT[1]));
  // ---------- Rezepte ----------
  api.recipe(['KKK'], { K: INGOT }, CABLE, 8);
  api.recipe(['GGG', 'IKI', 'III'], { G: 'glas', I: 'eisenbarren', K: CABLE }, SOLAR);
  api.recipe(['III', 'IOI', 'IKI'], { I: 'eisenbarren', O: 'ofen', K: CABLE }, GEN);
  api.recipe(['IKI', 'KCK', 'IKI'], { I: 'eisenbarren', K: CABLE, C: ITKEY.redstone ? 'redstone' : 'kohle' }, BAT);
  api.recipe(['S', 'K'], { S: 'stein', K: CABLE }, SWITCH, 2);
  const LIGHT = ITKEY.leuchtstein ? ['leuchtstein', 'glimmstein'] : 'glimmstein';
  api.recipe([' K ', 'GLG'], { K: CABLE, G: 'glas', L: LIGHT }, CEIL, 2);
  api.recipe([' L ', ' I ', 'IKI'], { L: LIGHT, I: 'eisenbarren', K: CABLE }, STAND);
  api.recipe(['GGG', 'GLG', 'KKK'], { G: 'glas', L: LIGHT, K: CABLE }, PANEL, 4);
  Object.assign(PR, { [INGOT]: [6, 1.5] });
  // ---------- Erz im Weltgenerator ----------
  api.on('chunkGenerated', e => { if (typeof WTYPE !== 'undefined' && WTYPE === 'sky') return; if (typeof dimIdx === 'function' && dimIdx(e.X) !== 0) return; const S = api.world.seed + 1150;
    for (let z = 0; z < 16; z++) for (let x = 0; x < 16; x++) for (let y = 8; y < 60; y++) { const i = e.I(x, y, z); if (e.c.d[i] !== 3) continue; if (vn3((e.X + x) / 4, y / 4, (e.Z + z) / 4, S) > .8 && hsh(e.X + x, y, e.Z + z, S) < .55) e.c.d[i] = ORE; } });
  // ---------- Zustand ----------
  const st = api.storage('kabel'); let ST = { bat: {}, fuel: {} }; const wkey = () => 'w' + api.world.seed;
  api.on('worldStart', () => { ST = st.get(wkey(), { bat: {}, fuel: {} }); NODES.clear(); for (const [c2, mm] of MODS) { const [cx, cz] = c2.split(',').map(Number); for (const i in mm) if (isNode(mm[i])) { const ii = +i; NODES.add(pk(cx * 16 + ii % 16, (ii / 256) | 0, cz * 16 + (((ii / 16) | 0) % 16))); } } });
  const isNode = t => conducts(t);
  const NODES = new Set(); const CONS = new Map(); // externe Verbraucher: key -> Bedarf
  api.on('blockSet', e => { const k = pk(e.x, e.y, e.z); if (isNode(e.id)) NODES.add(k); else { NODES.delete(k); delete ST.bat[k]; delete ST.fuel[k]; } });
  let POWERED = new Set();
  const BATMAX = 4000;
  const FUEL = id => { const it = IT[id]; return it && it.fuel ? it.fuel * 2 : 0; };
  // ---------- Bedienen ----------
  const bar = api.ui.hud('kabelBar', 'left:50%;top:calc(50% + 40px);transform:translateX(-50%);font-size:15px;color:#fff;text-shadow:1px 1px 0 #000;background:rgba(0,0,0,.35);padding:2px 10px;display:none'); let barT = 0;
  const say = t => { bar.textContent = t; bar.style.display = 'block'; barT = 2; };
  api.on('interact', e => { if (player.sneak) return; const k = pk(e.x, e.y, e.z);
    if (e.id === SWITCH) { const m = getM(e.x, e.y, e.z) ^ 4; setB(e.x, e.y, e.z, SWITCH, m); sfx('door', e, .6, 2.2); netT = 0; return false; }
    if (e.id === GEN) { const s = held(); const f = s ? FUEL(s.id) : 0; if (f) { ST.fuel[k] = (ST.fuel[k] || 0) + f; if (player.gm !== 1) consumeHeld(); sfx('fire', e, .6); } say('Kohlegenerator · Brennstoff: ' + Math.round(ST.fuel[k] || 0) + ' s · liefert 8 Strom/s' + (f ? '' : ' · Rechtsklick mit Kohle oder Holz')); return false; }
    if (e.id === BAT) { const net = netOf(k); say('Batterie: ' + Math.round(ST.bat[k] || 0) + ' / ' + BATMAX + ' Strom' + (net ? ' · Netz: +' + net.sup.toFixed(1) + ' / −' + net.dem.toFixed(1) + ' pro s' : '')); return false; }
  });
  api.on('blockPlaced', e => { if (e.id === SWITCH) { const n = target ? target.n : [0, 1, 0]; const d = n[0] === -1 ? 1 : n[0] === 1 ? 3 : n[2] === -1 ? 0 : n[2] === 1 ? 2 : facing(); setB(e.x, e.y, e.z, SWITCH, d); } });
  // ---------- Netz berechnen (alle 0,5 s) ----------
  let NETS = [], netT = 0;
  const netOf = k => NETS.find(n => n.keys.has(k));
  function simulate(dt) {
    const seen = new Set(); NETS = []; const np = new Set();
    for (const k0 of NODES) { if (seen.has(k0)) continue; const [x0, y0, z0] = k0.split(',').map(Number); if (Math.abs(x0 - player.p.x) > 160 || Math.abs(z0 - player.p.z) > 160) continue; const t0 = getB(x0, y0, z0); if (!isNode(t0)) { NODES.delete(k0); continue; }
      if (t0 === SWITCH && !(getM(x0, y0, z0) & 4)) { seen.add(k0); continue; }
      const net = { keys: new Set(), sup: 0, dem: 0, bats: [], lamps: [], gens: [] }; const q = [[x0, y0, z0]]; seen.add(k0);
      while (q.length) { const [x, y, z] = q.pop(); const k = pk(x, y, z), t = getB(x, y, z); net.keys.add(k);
        if (t === SOLAR) { if (typeof dimKind !== 'function' || dimKind(x) !== 'nether') { const sun = clamp((typeof sunY === 'function' ? sunY() : 1) * 2.5, 0, 1); if (sun > 0 && y + 1 > topAt(x, z) - .5) net.sup += 3 * sun * (WEATHER.rain ? .4 : 1); } }
        else if (t === GEN) { net.gens.push(k); if ((ST.fuel[k] || 0) > 0) net.sup += 8; }
        else if (t === BAT) net.bats.push(k);
        else if (LAMPS[t] !== undefined) { net.lamps.push([x, y, z, t]); net.dem += .5; }
        if (CONS.has(k)) net.dem += CONS.get(k); if (SUP_IDS.has(t)) { try { net.sup += +SUP_IDS.get(t)(x, y, z) || 0; } catch (er) { } }
        if (LAMPS[t] !== undefined) continue; // Lampen sind Endpunkte
        for (const [dx, dy, dz] of D6) { const nx = x + dx, ny = y + dy, nz = z + dz, nk = pk(nx, ny, nz); if (seen.has(nk)) continue; const nt = getB(nx, ny, nz); if (!isNode(nt)) continue; if (nt === SWITCH && !(getM(nx, ny, nz) & 4)) continue; seen.add(nk); q.push([nx, ny, nz]); } }
      // Energiebilanz
      let bal = (net.sup - net.dem) * dt;
      if (bal >= 0) { for (const b of net.bats) { const room = BATMAX - (ST.bat[b] || 0), add = Math.min(room, bal); ST.bat[b] = (ST.bat[b] || 0) + add; bal -= add; } net.on = net.dem > 0 || net.sup > 0; net.ok = true; }
      else { let need = -bal; for (const b of net.bats) { const take = Math.min(ST.bat[b] || 0, need); ST.bat[b] = (ST.bat[b] || 0) - take; need -= take; } net.ok = need <= 1e-6; }
      for (const g of net.gens) if (ST.fuel[g] > 0) ST.fuel[g] = Math.max(0, ST.fuel[g] - dt);
      NETS.push(net); if (net.ok) net.keys.forEach(k => np.add(k));
      // Lampen schalten
      for (const [x, y, z, t] of net.lamps) { const isOn = LAMPS[t] < t; if (net.ok && !isOn) setB(x, y, z, LAMPS[t], getM(x, y, z)); else if (!net.ok && isOn) setB(x, y, z, LAMPS[t], getM(x, y, z)); }
      for (const g of net.gens) { const [x, y, z] = g.split(',').map(Number); const on = ST.fuel[g] > 0 ? 1 : 0; if ((getM(x, y, z) & 1) !== on) setB(x, y, z, GEN, on); if (on && Math.random() < .3) particles(x + .5, y + 1, z + .5, [.4, .4, .4], 1, .2, 1, -1); }
      for (const b of net.bats) { const [x, y, z] = b.split(',').map(Number); const lv = Math.round((ST.bat[b] || 0) / BATMAX * 4); if (getM(x, y, z) !== lv) setB(x, y, z, BAT, lv); }
    }
    // Lampen ohne jedes Netz (einzeln) ausschalten
    for (const k of NODES) { if (seen.has(k)) continue; const [x, y, z] = k.split(',').map(Number); const t = getB(x, y, z); if (LAMPS[t] !== undefined && LAMPS[t] < t) setB(x, y, z, LAMPS[t]); }
    POWERED = np;
  }
  let saveT = 0;
  api.on('tick', dt => { barT -= dt; if (barT < 0) bar.style.display = 'none'; if (NET.client) return; netT -= dt; if (netT > 0) return; netT = .5; if (NODES.size) try { simulate(.5); } catch (err) { console.warn('Kabel', err); }
    saveT -= .5; if (saveT < 0) { saveT = 5; st.set(wkey(), ST); } });
  addEventListener('beforeunload', () => st.set(wkey(), ST));
  // ---------- Schnittstelle für andere Mods ----------
  Blockwelt.strom = {
    consumerBlock(id) { CONS_IDS.add(id); },
    supplierBlock(id, fn) { SUP_IDS.set(id, fn); },
    netAt(x, y, z) { return netOf(pk(x, y, z)); },
    consumer(x, y, z, need) { const k = pk(x, y, z); if (need > 0) CONS.set(k, need); else CONS.delete(k); NODES.add(k); },
    powered(x, y, z) { return POWERED.has(pk(x, y, z)); },
    ids: { ORE, CABLE, SOLAR, GEN, BAT, SWITCH, CEIL, STAND, PANEL, INGOT }
  };
  api.recipes.push({ type: 'Hinweis', station: CABLE, in: [[SOLAR, 1], [CABLE, 3], [SWITCH, 1]], out: [[CEIL_ON, 1]], note: 'Stromquelle (Solarpanel/Generator) → Kabel → Lichtschalter → Kabel → Lampe. Batterien speichern Strom für die Nacht.' });
});
