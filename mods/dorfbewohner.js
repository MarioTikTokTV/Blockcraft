// Dorfbewohner – spawnen NICHT natürlich, nur per Spawn-Ei (Belohnung aus dem Questbuch).
// Mit einem Arbeitsblock in der Nähe (8 Blöcke) nehmen sie einen Beruf an, handeln mit Smaragden und steigen bis Meister auf.
//   Komposter → Bauer · Räucherofen → Fleischer · Schmiedetisch → Schmied · Lesepult → Bibliothekar
Blockwelt.mod({ id: 'dorfbewohner', name: 'Dorfbewohner', version: '1.0', author: 'Blockwelt', description: 'Spawn-Ei, Berufe, Handel mit Smaragden, Level' }, api => {
  const h = (x, y, s) => api.hash(x, y, s), T3 = api.THREE;
  const EMERALD = api.itemDef({ id: 329, key: 'smaragd', name: 'Smaragd', price: [40, 8], icon: (g, d) => { d.poly(g, [[16, 3], [25, 10], [25, 22], [16, 29], [7, 22], [7, 10]], [40, 200, 90], true, 80); d.line(g, 12, 10, 12, 20, 1, '#c8ffd8'); } });
  const EGG = api.itemDef({ id: 330, key: 'dorfbewohner_spawn_ei', name: 'Dorfbewohner-Spawn-Ei', icon: (g, d) => d.blob(g, 16, 17, 9, 12, [120, 85, 55], 81, [.28, [60, 170, 80]]) });
  const pl = (x, y) => [150 * (.85 + h(x, y >> 2, 82) * .2), 110, 60];
  const ws = (id, key, name, tex, recipe, keys) => { const b = api.block({ id, key, name, hardness: 2.5, tool: 'axe', sound: 'wood', price: [50, 5], textures: tex }); api.recipe(recipe, keys, key); return b; };
  const PL = ['eichenholzbretter', 'birkenholzbretter'];
  const COMPOSTER = ws(78, 'komposter', 'Komposter', { top: (x, y) => (x < 3 || y < 3 || x > 28 || y > 28) ? pl(x, y) : [80 + h(x, y, 83) * 30, 60 + h(x, y, 84) * 40, 30], side: (x, y) => (x % 8 < 2 || y < 3 || y > 28) ? [110, 80, 45] : pl(x, y) }, ['| |', '| |', 'PPP'], { '|': 'stock', P: PL });
  const SMOKER = ws(79, 'raeucherofen', 'Räucherofen', { top: 'oak_log_top', side: (x, y) => { const k = .5 + h(x >> 2, y >> 2, 85) * .3; if (x > 9 && x < 22 && y > 14 && y < 26) return [40 + h(x, y, 86) * 30, 30, 25]; return [90 * k, 90 * k, 95 * k]; } }, [' L ', 'LOL', ' L '], { L: ['eichenstamm', 'birkenstamm'], O: 'ofen' });
  const SMITH = ws(80, 'schmiedetisch', 'Schmiedetisch', { top: (x, y) => [55 + h(x, y, 87) * 20, 55 + h(x, y, 87) * 20, 60], side: (x, y) => y < 8 ? [50, 50, 55] : ((x > 6 && x < 12 && y > 10 && y < 24) || (x > 4 && x < 14 && y > 10 && y < 13) ? [170, 170, 175] : pl(x, y)) }, ['II', 'PP', 'PP'], { I: 'eisenbarren', P: PL });
  const LECTERN = ws(81, 'lesepult', 'Lesepult', { top: (x, y) => (x === 15 || x === 16) ? [120, 60, 40] : (x < 3 || x > 28 || y < 4 || y > 27) ? [130, 60, 40] : [240, 234, 220], side: pl }, ['PPP', ' S ', ' P '], { P: PL, S: IT[76] ? 'buecherregal' : 'buch' });
  const PROF = {
    bauer: { n: 'Bauer', ws: COMPOSTER, col: [205, 175, 70], hat: [215, 190, 90] },
    fleischer: { n: 'Fleischer', ws: SMOKER, col: [235, 235, 235], hat: null },
    schmied: { n: 'Schmied', ws: SMITH, col: [45, 45, 50], hat: null },
    bibliothekar: { n: 'Bibliothekar', ws: LECTERN, col: [175, 40, 40], hat: [175, 40, 40] }
  };
  // Neue Berufe: Kartograf (Kartentisch) und Alchemist (Braustand)
  const MAPT = ws(1342, 'kartentisch', 'Kartentisch', { top: (x, y) => (x < 3 || y < 3 || x > 28 || y > 28) ? pl(x, y) : [225 - h(x, y, 91) * 30, 215 - h(x, y, 92) * 30, 180], side: (x, y) => pl(x, y) }, ['PP', 'BB'], { P: 'papier', B: PL });
  const BREW = ws(1343, 'braustand', 'Braustand', { top: (x, y) => { const r = Math.hypot(x - 15.5, y - 15.5); return r < 4 ? [200, 170, 60] : [110 + h(x, y, 93) * 20, 110, 110]; }, side: (x, y) => (y > 24) ? [110, 110, 110] : (Math.abs(x - 15.5) < 2 ? [230, 190, 70] : [95 + h(x, y, 94) * 15, 95, 100]) }, [' G ', 'SSS'], { G: ['glutstab', 'eisenbarren'], S: 'bruchstein' });
  PROF.kartograf = { n: 'Kartograf', ws: MAPT, col: [235, 230, 205], hat: [180, 150, 90] }; PROF.alchemist = { n: 'Alchemist', ws: BREW, col: [120, 60, 150], hat: [90, 40, 120] };
  const WS = {}; for (const k in PROF) WS[PROF[k].ws] = k;
  const LV = ['Neuling', 'Lehrling', 'Geselle', 'Experte', 'Meister'], XPL = [0, 10, 70, 150, 250], TXP = [2, 5, 10, 15, 20];
  const S = 'smaragd';
  const book = p => () => ({ id: Blockwelt.ench ? Blockwelt.ench.EBOOK : 327, n: 1, e: Blockwelt.ench ? Blockwelt.ench.roll({ id: Blockwelt.ench.BOOK }, p) : undefined });
  const ench = (k, e) => () => ({ id: api.item(k), n: 1, e });
  const T = {
    bauer: [[[['weizen', 20]], [S, 1]], [[['karotte', 22]], [S, 1]], [[[S, 1]], ['brot', 6]]],
    bauer2: [[[['kartoffel', 26]], [S, 1]], [[['zuckerrohr', 24]], [S, 1]], [[[S, 1]], ['ofenkartoffel', 6]]],
    bauer3: [[[[S, 2]], ['weizensamen', 32]], [[[S, 1]], ['apfel', 4]]], bauer4: [[[[S, 4]], ['gebratenes_huehnchen', 8]], [[[S, 5]], ['eichensetzling', 8]]], bauer5: [[[[S, 8]], ['steak', 16]]],
    fleischer: [[[['rohes_huehnchen', 14]], [S, 1]], [[['rohes_schweinefleisch', 7]], [S, 1]], [[[S, 1]], ['gebratenes_schweinefleisch', 5]]],
    fleischer2: [[[['rohes_rindfleisch', 10]], [S, 1]], [[['kohle', 15]], [S, 1]], [[[S, 1]], ['steak', 4]]], fleischer3: [[[['rohes_hammelfleisch', 7]], [S, 1]], [[[S, 1]], ['gebratenes_hammelfleisch', 5]]],
    fleischer4: [[[['leder', 6]], [S, 1]], [[[S, 3]], ['lederbrustpanzer', 1]]], fleischer5: [[[[S, 5]], ['gebratenes_huehnchen', 16]]],
    schmied: [[[['kohle', 15]], [S, 1]], [[[S, 5]], ['eisenspitzhacke', 1]], [[[S, 3]], ['eisenhelm', 1]]],
    schmied2: [[[['eisenbarren', 4]], [S, 1]], [[[S, 7]], ['eisenbrustpanzer', 1]], [[[S, 6]], ['eisenschwert', 1]]], schmied3: [[[['diamant', 1]], [S, 2]], [[[S, 4]], ['eisenhose', 1]], [[[S, 4]], ['eisenstiefel', 1]]],
    schmied4: [[[[S, 14]], ench('diamantschwert', { schaerfe: 2 })], [[[S, 13]], ench('diamanthelm', { schutz: 2 })]], schmied5: [[[[S, 20]], ench('diamantspitzhacke', { effizienz: 3, haltbarkeit: 2 })], [[[S, 24]], ench('diamantbrustpanzer', { schutz: 3 })]],
    bibliothekar: [[[['papier', 24]], [S, 1]], [[[S, 9]], book(10)], [[[S, 6]], ['buecherregal', 1]]],
    bibliothekar2: [[[['buch', 4]], [S, 1]], [[[S, 1]], ['lapislazuli', 3]], [[[S, 12]], book(15)]], bibliothekar3: [[[[S, 1]], ['glas', 4]], [[[S, 18]], book(20)]],
    kartograf: [[[['papier', 24]], [S, 1]], [[[S, 6]], ['dungeonkarte', 1]], [[[S, 2]], ['glas', 4]]], kartograf2: [[[['kompass', 1]], [S, 2]], [[[S, 10]], ['dungeonkarte', 1]]], kartograf3: [[[[S, 12]], ['anzeigetafel', 1]]], kartograf4: [[[[S, 15]], ['dungeonkarte', 2]]], kartograf5: [[[[S, 20]], ['gleiter', 1]]],
    alchemist: [[[['kristallsplitter', 4]], [S, 1]], [[[S, 3]], ['heiltrank', 1]], [[[S, 2]], ['wasserflasche', 3]]], alchemist2: [[[['spinnenauge', 4]], [S, 1]], [[[S, 4]], ['nachtsichttrank', 1]]], alchemist3: [[[['glutstab', 2]], [S, 2]], [[[S, 5]], ['feuerschutztrank', 1]]], alchemist4: [[[[S, 6]], ['schnelligkeitstrank', 1]]], alchemist5: [[[[S, 8]], ['sprungtrank', 2]]],
    bibliothekar4: [[[[S, 25]], book(25)]], bibliothekar5: [[[[S, 30]], book(30)], [[[S, 20]], ['verzauberungstisch', 1]]]
  };
  function tradesFor(prof, lvl) { const L = T[prof + (lvl > 1 ? lvl : '')] || []; return L.map(([cost, out]) => { try { return { in: cost.map(([k, n]) => [api.item(k), n]), out: typeof out === 'function' ? out() : { id: api.item(out[0]), n: out[1] }, uses: 0, max: 12, xp: TXP[lvl - 1], lv: lvl }; } catch (e) { return null; } }).filter(Boolean); }
  // ---------- Modell ----------
  SFX.villager = (d, t, p) => osc(d, 'sawtooth', 210 * p, 160 * p, t, .38, .32, { f: ['bandpass', 650, 4], vib: [9, 12] });
  const SK = [200, 150, 115], ROBE = [120, 85, 55];
  MOBT.villager = { hw: .3, h: 1.95, hp: 20, speed: .9, passive: true, snd: 'villager', drops: [], xp: 0,
    build() { const g = new T3.Group(); const robe = skin('vrobe', ROBE, c => { for (let y = 0; y < 32; y += 6) R(c, 0, y, 32, 1, rgb(ROBE, .8)); });
      const legs = [-2, 2].map(x => part(g, 4 * P, 10 * P, 4 * P, mat(skin('vleg', [90, 65, 45])), x * P, 10 * P, 0, 't'));
      part(g, 8 * P, 14 * P, 6 * P, mat(robe), 0, 17 * P, 0);
      part(g, 9 * P, 4 * P, 4 * P, mat(skin('varm', SK)), 0, 19 * P, 4 * P);
      const apronMat = mat(skin('vrobe', ROBE)); const apron = part(g, 8.4 * P, 12 * P, .6 * P, apronMat, 0, 16 * P, 3.3 * P); apron.visible = false;
      const head = part(g, 8 * P, 10 * P, 8 * P, mats(skin('vskin', SK), skin('vface', SK, c => { R(c, 4, 9, 9, 2, '#4a3020'); R(c, 19, 9, 9, 2, '#4a3020'); R(c, 6, 12, 4, 3, '#fff'); R(c, 22, 12, 4, 3, '#fff'); R(c, 8, 12, 2, 3, '#2a7a3a'); R(c, 22, 12, 2, 3, '#2a7a3a'); R(c, 11, 24, 10, 2, '#7a4a3a'); })), 0, 29 * P, 0);
      part(head, 2 * P, 4 * P, 2 * P, mat(skin('vnose', [190, 140, 105])), 0, -2 * P, 5 * P);
      const hatMat = mat(skin('vrobe', ROBE)); const hat = new T3.Group(); head.add(hat); hat.visible = false;
      const brim = new T3.Mesh(new T3.BoxGeometry(12 * P, 1 * P, 12 * P), hatMat); brim.position.y = 5.5 * P; const top = new T3.Mesh(new T3.BoxGeometry(8.2 * P, 2.5 * P, 8.2 * P), hatMat); top.position.y = 6.5 * P; hat.add(brim, top);
      return { g, head, legs, apron, apronMat, hat, hatMat }; },
    update(m, dt) { villagerTick(m, dt); } };
  MOBKEY.dorfbewohner = MOBKEY.villager = 'villager';
  function dress(m) { const p = m.vd.prof && PROF[m.vd.prof]; m.m.apron.visible = !!p; m.m.hat.visible = !!(p && p.hat); if (p) { m.m.apronMat.map = skin('vapron' + m.vd.prof, p.col); m.m.apronMat.needsUpdate = true; if (p.hat) { m.m.hatMat.map = skin('vhat' + m.vd.prof, p.hat); m.m.hatMat.needsUpdate = true; } } }
  // ---------- Verhalten: Arbeit suchen, in der Nähe bleiben ----------
  const claimed = () => new Set(mobs.filter(x => x.type === 'villager' && x.vd && x.vd.ws).map(x => x.vd.ws));
  function villagerTick(m, dt) {
    if (!m.vd) { m.vd = { prof: null, lvl: 1, xp: 0, trades: [], ws: null, home: [m.p.x, m.p.y, m.p.z], rest: 120 }; }
    const v = m.vd; v.scan = (v.scan || 0) - dt;
    if (v.scan <= 0) { v.scan = 3;
      if (v.ws) { const [x, y, z] = v.ws.split(',').map(Number); if (chunks.has(ck(x >> 4, z >> 4)) && !WS[api.world.get(x, y, z)]) { if (v.xp === 0) { v.prof = null; v.trades = []; dress(m); } v.ws = null; } }
      if (!v.ws) { const taken = claimed(); const bx = Math.floor(m.p.x), by = Math.floor(m.p.y), bz = Math.floor(m.p.z);
        outer: for (let dy = -2; dy <= 2; dy++) for (let dx = -8; dx <= 8; dx++) for (let dz = -8; dz <= 8; dz++) { const id = api.world.get(bx + dx, by + dy, bz + dz); const pr = WS[id]; if (!pr) continue; const k = pk(bx + dx, by + dy, bz + dz); if (taken.has(k)) continue; if (v.prof && v.prof !== pr) continue;
          v.ws = k; v.home = [bx + dx + .5, by + dy, bz + dz + .5]; if (!v.prof) { v.prof = pr; v.lvl = 1; v.xp = 0; v.trades = tradesFor(pr, 1); dress(m); particles(m.p.x, m.p.y + 2, m.p.z, [.3, 1, .4], 12, .4, 2); api.sound('villager', m.p, 1, 1.3); if (Blockwelt.quests) Blockwelt.quests.flag('villagerJob'); } break outer; } }
      v.rest -= 3; if (v.rest <= 0) { v.rest = 120; v.trades.forEach(t => t.uses = 0); }
    }
    const hd = Math.hypot(m.p.x - v.home[0], m.p.z - v.home[2]); if (hd > 10 && m.panic <= 0) { m.tyaw = Math.atan2(v.home[0] - m.p.x, v.home[2] - m.p.z); m.walking = true; m.timer = 1.5; }
    if (gui && gui.type === 'trade' && gui.key === m) { m.walking = false; m.timer = 1; m.tyaw = Math.atan2(player.p.x - m.p.x, player.p.z - m.p.z); }
  }
  // ---------- Spawn-Ei ----------
  Blockwelt.dorf = { PROF, WS, spawn: (x, y, z, d) => spawnVillager(x, y, z, d) };
  function spawnVillager(x, y, z, data) { const m = new Mob('villager', x, y, z); m.vd = data || null; mobs.push(m); if (m.vd) dress(m); return m; }
  api.on('useItem', e => { const s = held(); if (!s || s.id !== EGG || !e.target || player.gm === 3) return; const t = e.target; const x = t.x + t.n[0] + .5, y = t.y + t.n[1], z = t.z + t.n[2] + .5; spawnVillager(x, y, z); if (player.gm !== 1) consumeHeld(); api.sound('villager', { x, y, z }, 1, 1); particles(x, y + 1, z, [.9, .9, .9], 12, .4, 2); save(); });
  // ---------- Handel ----------
  api.on('interactMob', e => { if (e.mob.type !== 'villager' || player.gm === 3) return; if (!e.mob.vd) villagerTick(e.mob, 0); openGui('trade', e.mob); api.sound('villager', e.mob.p, 1, 1.1); return false; });
  const count = id => player.inv.reduce((a, s) => a + (s && s.id === id && !s.e ? s.n : 0), 0);
  const take = (id, n) => { for (let i = 0; i < 36 && n > 0; i++) { const s = player.inv[i]; if (s && s.id === id && !s.e) { const k = Math.min(n, s.n); s.n -= k; n -= k; if (!s.n) player.inv[i] = null; } } };
  const canDo = t => t.uses < t.max && t.in.every(([id, n]) => count(id) >= n);
  function trade(m, i, many) {
    const v = m.vd, t = v.trades[i]; if (!t) return; let n = 0;
    while (canDo(t) && (n === 0 || many) && n < 64) { t.in.forEach(([id, k]) => take(id, k)); const o = t.out; giveItem(o.id, o.n, undefined, o.e ? Object.assign({}, o.e) : undefined); t.uses++; v.xp += t.xp; n++; if (Blockwelt.xp) Blockwelt.xp.orbs(m.p.x, m.p.y + 1.5, m.p.z, 3 + Math.floor(Math.random() * 4)); }
    if (!n) { api.sound('villager', m.p, .8, .7); return; }
    api.sound('villager', m.p, 1, 1.25); if (Blockwelt.quests) Blockwelt.quests.flag('trade', n);
    while (v.lvl < 5 && v.xp >= XPL[v.lvl]) { v.lvl++; v.trades = v.trades.concat(tradesFor(v.prof, v.lvl)); particles(m.p.x, m.p.y + 2, m.p.z, [.3, 1, .4], 20, .5, 3); api.ui.toast(PROF[v.prof].n + ' ist jetzt ' + LV[v.lvl - 1] + '!'); if (v.lvl === 5 && Blockwelt.quests) Blockwelt.quests.flag('villagerMaster'); }
    updHotbar(); save(); renderGui();
  }
  const ic = (id, n, e) => `<span class="slot" style="width:40px;height:40px" title="${esc(IT[id].name)}${e ? '\n' + esc(enchText({ e })) : ''}"><img src="${ICONURL[id]}" alt=""${e ? ' class="ench"' : ''} style="width:30px;height:30px">${n > 1 ? `<b>${n}</b>` : ''}</span>`;
  api.ui.gui('trade', () => { const m = gui.key, v = m.vd || {}; const p = v.prof && PROF[v.prof];
    if (!p) return { html: `<div class="gp panel" style="width:min(520px,94vw)"><h3>Dorfbewohner (arbeitslos)</h3><p>Ich suche Arbeit! Stell einen Arbeitsblock in meine Nähe (8 Blöcke):</p><div class="jobs">${Object.values(PROF).map(q => `<div class="job"><img src="${ICONURL[q.ws]}" style="width:32px;image-rendering:pixelated"><div><b>${esc(IT[q.ws].name)}</b> → ${esc(q.n)}</div></div>`).join('')}</div></div>` };
    const nx = v.lvl < 5 ? XPL[v.lvl] : 0, px = v.lvl < 5 ? (v.xp - XPL[v.lvl - 1]) / (nx - XPL[v.lvl - 1]) * 100 : 100;
    return { html: `<div class="gp panel" style="width:min(640px,96vw)"><h3>${esc(p.n)} · ${LV[v.lvl - 1]}</h3><div class="xp" style="height:8px;margin-bottom:10px"><i style="width:${px}%"></i></div>
      <div class="jobs">${v.trades.map((t, i) => { const ok = canDo(t); return `<div class="job${ok ? ' on' : ''}" style="${t.uses >= t.max ? 'opacity:.5' : ''}"><div style="display:flex;align-items:center;gap:6px">${t.in.map(([id, n]) => ic(id, n)).join('')}<span style="font-size:22px">➜</span>${ic(t.out.id, t.out.n, t.out.e)}<span class="hint" style="margin-left:8px">${t.uses >= t.max ? 'ausverkauft – kommt bald wieder' : (t.max - t.uses) + '× verfügbar'}</span></div><button class="btn${ok ? ' go' : ''}" data-act="vtrade" data-i="${i}">Tauschen</button></div>`; }).join('')}</div>
      <p class="hint">Umschalt+Klick: so oft wie möglich tauschen. Mit jedem Handel lernt der Dorfbewohner dazu und bietet neue Waren an.</p></div>` }; }, { vtrade: (el, e) => trade(gui.key, +el.dataset.i, e.shiftKey) });
  // ---------- Speichern ----------
  const st = api.storage('dorf'); const key = () => 'w' + api.world.seed; let sT = 0;
  function save() { st.set(key(), mobs.filter(m => m.type === 'villager' && !m.dead).map(m => ({ p: [m.p.x, m.p.y, m.p.z], vd: m.vd }))); }
  api.on('worldStart', () => { for (const d of st.get(key(), [])) spawnVillager(d.p[0], d.p[1] + .05, d.p[2], d.vd); });
  api.on('tick', dt => { sT -= dt; if (sT < 0) { sT = 5; if (mobs.some(m => m.type === 'villager')) save(); } });
  addEventListener('beforeunload', save);
  api.on('mobKill', e => { if (e.type === 'villager') setTimeout(save, 100); });
  api.recipes.push({ type: 'Questbuch', station: EGG, in: [[api.item('karotte'), 64], [api.item('kartoffel'), 64], [api.item('weizen'), 64], [api.item('zuckerrohr'), 64]], out: [[EGG, 1]], note: 'Quest „Dorfgründung“ (Taste B), wiederholbar' });
  for (const k in PROF) api.recipes.push({ type: 'Arbeitsblock → ' + PROF[k].n, station: PROF[k].ws, in: [[EGG, 1], [PROF[k].ws, 1]], out: tradesFor(k, 1).map(t => [t.out.id, t.out.n]), note: 'Dorfbewohner in 8 Blöcken Nähe nimmt den Beruf an' });
});
