// Dörfer – entstehen in Wiesen und Kirschhainen: Brunnen, Glocke, Häuser mit Arbeitsblöcken, Felder, Auftragsbrett.
// Bewohner bekommen ihren Beruf vom Arbeitsblock (Dorfbewohner-Mod). Tägliche Aufträge gegen Münzen, nachts Plünderer.
Blockwelt.mod({ id: 'dorf', name: 'Dörfer', version: '1.0', author: 'Blockwelt', description: 'Dörfer mit Berufen, Tagesaufträgen und Plünderern' }, api => {
  const T3 = api.THREE, PP = 1 / 16, A = 255, h = (x, y, s) => api.hash(x, y, s);
  const GLOCKE = 1340, BRETT = 1341;
  const bellT = api.texture('glocke', (x, y) => { const w = 4 + y * .35; if (y < 4) return Math.abs(x - 15.5) < 3 ? [90, 70, 40, A] : [0, 0, 0, 0]; if (Math.abs(x - 15.5) < w && y < 28) return [230 - y * 2, 185 - y * 2, 60, A]; return [0, 0, 0, 0]; });
  api.addBlock(GLOCKE, 'glocke', 'Glocke', { tex: bellT, hard: 3, tool: 'pick', opaque: false, shape: 'boxes', boxFn: () => [[4 / 16, 0, 4 / 16, 12 / 16, 14 / 16, 12 / 16]], snd: 'stone', use: 'mod', price: [80, 10] });
  const boardT = api.texture('auftragsbrett', (x, y) => (x < 2 || y < 2 || x > 29 || y > 29) ? [100, 70, 40, A] : ((x > 5 && x < 14 && y > 6 && y < 15) || (x > 17 && x < 27 && y > 10 && y < 20) || (x > 8 && x < 18 && y > 19 && y < 27) ? [235, 225, 195, A] : [150, 110, 65, A]));
  api.addBlock(BRETT, 'auftragsbrett', 'Auftragsbrett', { tex: boardT, hard: 2, tool: 'axe', snd: 'wood', use: 'mod', price: [40, 5] });
  // ---------- Generierung ----------
  const CELL = 320; const P = { stein: 4, brett: 8, stamm: 7, glas: ITKEY.glas || 13, kies: 6, acker: ITKEY.ackerboden || 70, weizen: ITKEY.weizenpflanze || 71, wasser: 22, fackel: 27, zaun: ITKEY.eichenholzzaun || 0 };
  const WSK = () => Blockwelt.dorf ? Object.values(Blockwelt.dorf.PROF).map(p => p.ws) : [];
  function villageOf(gx, gz) { if (WTYPE === 'sky') return null; if (h(gx, gz, SEED + 701) > .55) return null; const x = gx * CELL + 60 + Math.floor(h(gx, gz, SEED + 702) * 200), z = gz * CELL + 60 + Math.floor(h(gz, gx, SEED + 703) * 200);
    const b = Blockwelt.biome ? Blockwelt.biome.at(x, z) : 'wiese'; if (b !== 'wiese' && b !== 'kirsch') return null; const y = heightAt(x, z); if (y <= SEA + 1 || y > 60) return null;
    let mn = 99, mx = 0; for (let a = -16; a <= 16; a += 8) for (let c = -16; c <= 16; c += 8) { const yy = heightAt(x + a, z + c); mn = Math.min(mn, yy); mx = Math.max(mx, yy); } if (mx - mn > 7 || mn <= SEA) return null; return { x, z, y, gx, gz, key: gx + ',' + gz }; }
  const HOUSES = [[-14, -12], [9, -13], [-15, 7], [10, 9], [-3, 15], [-4, -20]];
  function plan(v, put) { const { x, z, y } = v; const ground = (a, c) => heightAt(a, c);
    const flat = (x0, z0, w, d, yy) => { for (let a = x0; a < x0 + w; a++) for (let c = z0; c < z0 + d; c++) { const g = ground(a, c); for (let k = Math.min(g, yy) - 3; k < yy; k++) if (k > 0) put(a, k, c, k === yy - 1 ? 2 : 3); put(a, yy, c, 1); for (let k = yy + 1; k <= Math.max(g, yy) + 11; k++) put(a, k, c, 0); } };
    // Platz, Brunnen, Glocke, Brett, Wege
    flat(x - 4, z - 4, 9, 9, y); for (let a = -4; a <= 4; a++) for (let c = -4; c <= 4; c++) put(x + a, y, z + c, P.kies);
    for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) { put(x + a, y, z + c, P.stein); put(x + a, y + 1, z + c, (a || c) ? P.stein : P.wasser); put(x + a, y - 1, z + c, P.stein); } put(x, y, z, P.wasser);
    for (const [a, c] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { put(x + a, y + 2, z + c, P.zaun || P.stamm); put(x + a, y + 3, z + c, P.zaun || P.stamm); } for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) put(x + a, y + 4, z + c, P.brett);
    put(x + 3, y + 1, z, GLOCKE); put(x - 3, y + 1, z, BRETT); put(x + 3, y + 1, z + 3, P.fackel); put(x - 3, y + 1, z - 3, P.fackel);
    const ws = WSK(); HOUSES.forEach(([ox, oz], i) => { const hx = x + ox, hz = z + oz, hy = ground(hx + 3, hz + 3); if (Math.abs(hy - y) > 5) return; flat(hx - 3, hz - 3, 13, 12, hy);
      // Weg zum Platz
      const sx = Math.sign(-ox), sz = Math.sign(-oz); for (let t = 0; t < 14; t++) { const px = hx + 3 + sx * t, pz = hz + 3 + sz * Math.floor(t * Math.abs(oz) / Math.max(1, Math.abs(ox))); if (Math.abs(px - x) < 5 && Math.abs(pz - z) < 5) break; put(px, ground(px, pz), pz, P.kies); }
      for (let a = 0; a < 7; a++) for (let c = 0; c < 6; c++) { const wall = a === 0 || c === 0 || a === 6 || c === 5, corner = (a === 0 || a === 6) && (c === 0 || c === 5); put(hx + a, hy, hz + c, P.stein); for (let k = 1; k <= 4; k++) put(hx + a, hy + k, hz + c, wall ? (corner ? P.stamm : (k === 2 && (a === 3 || c === 2) && !(a === 3 && c === 0) ? P.glas : P.brett)) : 0); put(hx + a, hy + 5, hz + c, P.brett); }
      put(hx + 3, hy + 1, hz, 0); put(hx + 3, hy + 2, hz, 0); put(hx + 1, hy + 3, hz + 1, P.fackel); if (ws.length) put(hx + 5, hy + 1, hz + 4, ws[i % ws.length]); if (i === 0) put(hx + 1, hy + 1, hz + 4, 64); });
    // Felder
    for (const [fx, fz] of [[14, -4], [-22, -3]]) { const ax = x + fx, az = z + fz, fy = ground(ax + 3, az + 3); if (Math.abs(fy - y) > 4) continue; flat(ax - 1, az - 1, 9, 9, fy); for (let a = 0; a < 7; a++) for (let c = 0; c < 7; c++) { if (a === 3) { put(ax + a, fy, az + c, P.wasser); continue; } put(ax + a, fy, az + c, P.acker); put(ax + a, fy + 1, az + c, P.weizen); } }
  }
  const villagesNear = (x, z) => { const L = [], gx = Math.floor(x / CELL), gz = Math.floor(z / CELL); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const v = villageOf(gx + a, gz + b); if (v) L.push(v); } return L; };
  api.on('chunkGenerated', e => { if (WTYPE === 'sky' || (typeof dimIdx === 'function' && dimIdx(e.X) !== 0)) return; const { c, X, Z, I } = e, d = c.d;
    for (const v of villagesNear(X + 8, Z + 8)) { if (v.x + 40 < X || v.x - 40 > X + 15 || v.z + 40 < Z || v.z - 40 > Z + 15) continue;
      plan(v, (x, y, z, id) => { const lx = x - X, lz = z - Z; if (lx < 0 || lz < 0 || lx > 15 || lz > 15 || y < 1 || y >= WH) return; d[I(lx, y, lz)] = id; if (id === P.fackel) TORCHES.set(pk(x, y, z), lightOf(id)); if (id === P.weizen) META.set(pk(x, y, z), 7); });
      if ((v.x >> 4) === c.cx && (v.z >> 4) === c.cz) setTimeout(() => populate(v), 200); } });
  function populate(v) { if (NET.client || !Blockwelt.dorf) return; ECO.villages = ECO.villages || {}; if (ECO.villages[v.key]) return; ECO.villages[v.key] = { x: v.x, y: v.y, z: v.z }; for (let i = 0; i < 5; i++) Blockwelt.dorf.spawn(v.x + (i % 3) * 2 - 2, v.y + 1.1, v.z + 5 + Math.floor(i / 3) * 2); }
  Blockwelt.dorfwelt = { villagesNear, villageOf };
  // ---------- Tagesaufträge ----------
  const JOBS = [['weizen', 16, 60], ['brot', 8, 70], ['kartoffel', 20, 60], ['karotte', 20, 60], ['eichenstamm', 24, 50], ['bruchstein', 64, 50], ['kohle', 16, 70], ['eisenbarren', 6, 120], ['rohes_rindfleisch', 6, 70], ['wolle', 8, 60], ['melonenscheibe', 24, 60], ['kuerbis', 6, 80], ['kaktus', 12, 60], ['fackel', 32, 50], ['zuckerrohr', 20, 50], ['roher_fisch', 8, 80]];
  const tasksFor = (vk, day) => { const out = []; const used = new Set(); for (let i = 0; out.length < 3 && i < 30; i++) { const j = JOBS[Math.floor(h(day * 7 + i, vk.length * 13 + (vk.charCodeAt(0) || 0), SEED + 710) * JOBS.length)]; if (used.has(j[0])) continue; let id = 0; try { id = api.item(j[0]); } catch (e) { } if (!id) continue; used.add(j[0]); out.push({ id, n: j[1], pay: j[2], k: vk + ':' + day + ':' + j[0] }); } return out; };
  const done = () => (ECO.vtasks = ECO.vtasks || {});
  let boardV = null; const count = id => player.inv.reduce((a, s) => a + (s && s.id === id && !s.e ? s.n : 0), 0);
  api.on('interact', e => { if (e.id === BRETT) { const v = villagesNear(e.x, e.z).sort((a, b) => Math.hypot(a.x - e.x, a.z - e.z) - Math.hypot(b.x - e.x, b.z - e.z))[0]; boardV = v ? v.key : (e.x + ',' + e.z); openGui('auftraege'); return false; }
    if (e.id === GLOCKE) { sfx('glass', { x: e.x + .5, y: e.y + .5, z: e.z + .5 }, 1, .5); let n = 0; for (const m of mobs) if (m.C.hostile && m.p.distanceTo(player.p) < 40) { m.glowT = 12; n++; } toast(n ? 'Alarm! ' + n + ' Feinde leuchten auf' : 'Die Glocke läutet – keine Feinde in der Nähe'); return false; } });
  api.on('tick', dt => { for (const m of mobs) if (m.glowT > 0) { m.glowT -= dt; for (const mt of m.mats || []) if (mt.emissive) mt.emissive.setRGB(m.glowT > 0 ? .6 : (mt.userData.e0 ? mt.userData.e0.r : 0), m.glowT > 0 ? .6 : (mt.userData.e0 ? mt.userData.e0.g : 0), m.glowT > 0 ? .2 : (mt.userData.e0 ? mt.userData.e0.b : 0)); } });
  api.ui.gui('auftraege', () => { const day = ECO.day || 0; const L = tasksFor(boardV || '0', day); const D = done();
    return { html: `<div class="gp panel" style="width:min(520px,94vw)"><h3>Auftragsbrett – Tag ${day + 1}</h3><p class="hint">Jeden Tag neue Aufträge. Gegenstände abgeben und Münzen kassieren.</p>${L.map((t, i) => { const ok = D[t.k], have = count(t.id); return `<div style="display:flex;align-items:center;gap:10px;margin:6px 0;padding:6px;background:#0002"><img src="${ICONURL[t.id]}" width="32" height="32" alt=""><div style="flex:1"><b>${t.n}× ${esc(IT[t.id].name)}</b><br><span class="hint">Lohn: ${t.pay} Münzen + 1 Smaragd · du hast ${have}</span></div>${ok ? '<b style="color:#8f8">erledigt</b>' : `<button class="btn" style="width:auto;flex:none;padding:6px 14px;font-size:15px" data-act="vtask" data-i="${i}" ${have >= t.n ? '' : 'disabled'}>Abgeben</button>`}</div>`; }).join('')}</div>` }; },
    { vtask: el => { const day = ECO.day || 0; const t = tasksFor(boardV || '0', day)[+el.dataset.i]; if (!t || done()[t.k] || count(t.id) < t.n) return; let n = t.n; for (let i = 0; i < 36 && n > 0; i++) { const s = player.inv[i]; if (s && s.id === t.id && !s.e) { const k = Math.min(n, s.n); s.n -= k; n -= k; if (!s.n) player.inv[i] = null; } } updHotbar(); done()[t.k] = 1; ecoDo('earn', { amt: t.pay }); if (ITKEY.smaragd) giveItem(ITKEY.smaragd, 1); toast('Auftrag erledigt! +' + t.pay + ' Münzen'); if (Blockwelt.quests) Blockwelt.quests.flag('dorf_auftrag'); renderGui(); } });
  // ---------- Plünderer ----------
  const sk = (k, c, fn) => skin(k, c, fn), M = t => new T3.MeshLambertMaterial({ map: t });
  MOBT.pluenderer = { title: 'Plünderer', hw: .3, h: 1.95, hp: 24, speed: 2.5, hostile: true, noBurn: true, dmg: 5, reach: 1.7, snd: 'zombie', xp: 8, drops: [[ITKEY.smaragd || 103, 0, 2], [ITKEY.eisenbarren || 102, 0, 1]],
    build() { const g = new T3.Group(); const robe = sk('plr', [70, 70, 80], c => { R(c, 0, 20, 32, 4, '#5a2020'); }), face = sk('plrf', [150, 150, 140], c => { R(c, 6, 12, 6, 3, '#222'); R(c, 20, 12, 6, 3, '#222'); R(c, 13, 16, 6, 8, '#888'); R(c, 0, 0, 32, 6, '#333'); });
      const legs = [-2, 2].map(x => part(g, 4 * PP, 12 * PP, 4 * PP, M(robe), x * PP, 12 * PP, 0, 't')); part(g, 8 * PP, 12 * PP, 4 * PP, M(robe), 0, 18 * PP, 0); const arms = [-6, 6].map(x => part(g, 4 * PP, 12 * PP, 4 * PP, M(robe), x * PP, 24 * PP, 0, 't'));
      const axe = new T3.Mesh(new T3.BoxGeometry(1 * PP, 12 * PP, 4 * PP), new T3.MeshLambertMaterial({ color: 0x8a8a90 })); axe.position.set(0, -10 * PP, 2 * PP); arms[1].add(axe);
      const head = part(g, 8 * PP, 8 * PP, 8 * PP, mats(robe, face), 0, 28 * PP, 0); return { g, legs, arms, head }; } };
  let rT = 10; api.on('tick', dt => { rT -= dt; if (rT > 0 || NET.client) return; rT = 15; if (WTYPE === 'sky' || isDay() || !player.alive || player.gm === 1 || player.gm === 3 || !RULES.doMobSpawning) return;
    const v = villagesNear(player.p.x, player.p.z).find(v => Math.hypot(v.x - player.p.x, v.z - player.p.z) < 48); if (!v || mobs.filter(m => m.type === 'pluenderer').length >= 4 || Math.random() > .3) return;
    const n = 2 + Math.floor(Math.random() * 2); for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, x = v.x + Math.cos(a) * 30, z = v.z + Math.sin(a) * 30, y = heightAt(Math.floor(x), Math.floor(z)) + 1.1; mobs.push(new Mob('pluenderer', x, y, z)); } toast('Plünderer greifen das Dorf an! Läute die Glocke.'); });
  if (Blockwelt.quests) Blockwelt.quests.chapter('dorf', 'Dorfleben', [
    { id: 'df_brett', t: 'Fleißige Hände', d: 'Erledige 3 Aufträge an einem Auftragsbrett.', val: ['Aufträge', () => Blockwelt.quests.flags.dorf_auftrag || 0, 3], r: [['@', 200], ['smaragd', 2]] },
    { id: 'df_pl', t: 'Dorfwache', d: 'Besiege 5 Plünderer.', val: ['Plünderer', () => Blockwelt.quests.flags.kill_pluenderer || 0, 5], r: [['@', 300]] } ], { section: 'Welt', world: 'normal', icon: 'auftragsbrett' });
  api.on('mobKill', e => { if (e.type === 'pluenderer' && Blockwelt.quests) Blockwelt.quests.flag('kill_pluenderer'); });
});
