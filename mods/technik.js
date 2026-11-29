// Technik – Trichter, Förderband, Elektro-Ofen, Zerkleinerer, Bohrer, Ernter, Sortierer, Akku, Windrad, Wasserrad,
// Lavagenerator und Lager-Terminal. Strom kommt aus dem Kabel-Netz (Blockwelt.strom), Gegenstände wandern über
// Trichter, Förderbänder und Sortierer zwischen Truhen und Maschinen. Feste IDs: Blöcke 1380–1391.
Blockwelt.mod({ id: 'technik', name: 'Technik', version: '1.0', author: 'Blockwelt', description: 'Maschinen, Generatoren, Förderbänder und Lager-Terminal' }, api => {
  const h = (x, y, s) => api.hash(x, y, s), P = 1 / 16, A = 255, S = Blockwelt.strom;
  const ID = { TRICHTER: 1380, BAND: 1381, EOFEN: 1382, ZERK: 1383, BOHRER: 1384, ERNTER: 1385, SORT: 1386, AKKU: 1387, WIND: 1388, WASSER: 1389, LAVA: 1390, TERM: 1391 };
  const D4 = [[0, 0, 1], [1, 0, 0], [0, 0, -1], [-1, 0, 0]];
  // ---------- Texturen ----------
  const frame = (x, y, base, s) => { const e = x < 2 || y < 2 || x > 29 || y > 29, r = (x === 4 || x === 27) && (y === 4 || y === 27); return r ? [60, 60, 65, A] : e ? [95, 95, 102, A] : [base[0] * (.9 + h(x >> 1, y >> 1, s) * .12), base[1] * (.9 + h(x >> 1, y >> 1, s) * .12), base[2] * (.9 + h(x >> 1, y >> 1, s) * .12), A]; };
  const T = (k, f) => api.texture(k, f), MET = [160, 163, 170];
  const side = T('technik_seite', (x, y) => frame(x, y, MET, 600));
  const face = (k, s, draw) => T(k, (x, y) => { const c = draw(x, y); return c || frame(x, y, MET, s); });
  const tex = {
    trichterO: T('trichter_oben', (x, y) => { const r = Math.max(Math.abs(x - 15.5), Math.abs(y - 15.5)); return r < 9 ? [40, 40, 45, A] : r < 12 ? [80, 80, 86, A] : [70 + h(x, y, 601) * 15, 70, 76, A]; }),
    trichterS: T('trichter_seite', (x, y) => (y > 18 && Math.abs(x - 15.5) > 6 + (y - 18)) ? [0, 0, 0, 0] : [75 + h(x, y, 602) * 15, 75, 80, A]),
    band: [0, 1, 2, 3].map(r => T('foerderband_' + r, (x, y) => { let u = x, v = y; for (let i = 0; i < r; i++) { const t = u; u = 31 - v; v = t; } const chev = Math.abs((v + Math.abs(u - 15.5)) % 8 - 4) < 1.2; return u < 2 || u > 29 ? [120, 120, 125, A] : chev ? [230, 190, 50, A] : [45 + h(u, v, 603) * 10, 45, 48, A]; })),
    eofen: face('eofen_vorne', 604, (x, y) => (x > 7 && x < 24 && y > 12 && y < 26) ? [40, 30, 30, A] : (y > 5 && y < 9 && x > 9 && x < 22) ? [255, 110, 40, A] : null),
    eofenAn: face('eofen_an', 605, (x, y) => (x > 7 && x < 24 && y > 12 && y < 26) ? (h(x, y, 606) > .4 ? [255, 150, 40, A] : [230, 70, 20, A]) : (y > 5 && y < 9 && x > 9 && x < 22) ? [255, 210, 80, A] : null),
    zerk: face('zerkleinerer_oben', 607, (x, y) => { const a = Math.atan2(y - 15.5, x - 15.5), r = Math.hypot(x - 15.5, y - 15.5); return r < 11 ? ((Math.floor((a + Math.PI) / (Math.PI / 4)) % 2) ? [190, 190, 195, A] : [90, 90, 95, A]) : null; }),
    bohrer: face('bohrer_unten', 608, (x, y) => { const r = Math.hypot(x - 15.5, y - 15.5); return r < 8 ? (Math.floor(Math.atan2(y - 15.5, x - 15.5) * 3 + r) % 2 ? [220, 200, 120, A] : [140, 120, 60, A]) : null; }),
    ernter: face('ernter_vorne', 609, (x, y) => (y > 18 && y < 26 && x > 4 && x < 28) ? ((x % 4 < 2) ? [210, 210, 215, A] : [60, 140, 50, A]) : null),
    sort: face('sortierer_vorne', 610, (x, y) => { const tri = y > 8 && y < 24 && Math.abs(x - 15.5) < (y - 8) / 2; return tri ? [90, 170, 230, A] : null; }),
    akku: [0, 1, 2, 3, 4].map(l => face('akku_' + l, 611, (x, y) => (x > 8 && x < 23 && y > 4 && y < 28) ? ((27 - y) <= l * 5.5 ? [80, 220, 255, A] : [30, 40, 50, A]) : null)),
    wind: face('windrad_vorne', 612, (x, y) => { const dx = x - 15.5, dy = y - 15.5; const r = Math.hypot(dx, dy); if (r < 2.5) return [60, 60, 60, A]; const blade = r < 14 && (Math.abs(dx) < 2 || Math.abs(dy) < 2); return blade ? [235, 235, 240, A] : null; }),
    wasser: face('wasserrad_seite', 613, (x, y) => { const r = Math.hypot(x - 15.5, y - 15.5); if (r < 3) return [90, 60, 30, A]; if (r < 14 && r > 11) return [120, 80, 40, A]; const spoke = r < 13 && (Math.abs(x - 15.5) < 1.5 || Math.abs(y - 15.5) < 1.5); return spoke ? [140, 95, 50, A] : null; }),
    lava: face('lavagenerator', 614, (x, y) => (x > 6 && x < 25 && y > 6 && y < 25) ? (h(x >> 1, y >> 1, 615) > .5 ? [255, 120, 30, A] : [200, 60, 20, A]) : null),
    term: face('terminal', 616, (x, y) => (x > 4 && x < 27 && y > 4 && y < 22) ? ((y % 4 === 0 || x % 6 === 0) ? [30, 80, 60, A] : [60, 200, 140, A]) : (y > 24 && y < 28 && x > 8 && x < 24) ? [200, 200, 205, A] : null) };
  // Seitenreihenfolge der Texturen: 0 −x, 1 +x, 2 unten, 3 oben, 4 −z, 5 +z
  const sides = (f, top = side, bottom = side, m = 2) => { const t = Array(6).fill(side); t[3] = top; t[2] = bottom; t[[5, 1, 4, 0][m & 3]] = f; return t; };
  const add = (id, key, name, def, icon) => api.addBlock(id, key, name, Object.assign({ hard: 3, tool: 'pick', snd: 'stone', price: [0, 30] }, def), icon);
  add(ID.TRICHTER, 'trichter', 'Trichter', { tex: [tex.trichterS, tex.trichterS, side, tex.trichterO, tex.trichterS, tex.trichterS], opaque: false, use: 'mod' }, isoIcon(tex.trichterO, tex.trichterS, tex.trichterS));
  add(ID.BAND, 'foerderband', 'Förderband', { tex: sides(side, tex.band[0]), opaque: false, solid: true, shape: 'boxes', boxFn: () => [[0, 0, 0, 1, 6 * P, 1]], texM: m => sides(side, tex.band[m & 3]), hard: 1.5, price: [0, 8] }, isoIcon(tex.band[0], side, side));
  const machine = (id, key, name, f, fOn, icon) => add(id, key, name, { tex: sides(f), texM: m => sides((m & 4) && fOn ? fOn : f, side, side, m), use: 'mod' }, isoIcon(side, f, side));
  machine(ID.EOFEN, 'elektroofen', 'Elektro-Ofen', tex.eofen, tex.eofenAn);
  add(ID.ZERK, 'zerkleinerer', 'Zerkleinerer', { tex: sides(side, tex.zerk), use: 'mod' }, isoIcon(tex.zerk, side, side));
  add(ID.BOHRER, 'bohrer', 'Bohrer', { tex: sides(side, side, tex.bohrer), use: 'mod' }, isoIcon(side, side, side));
  machine(ID.ERNTER, 'ernter', 'Ernter', tex.ernter);
  machine(ID.SORT, 'sortierer', 'Sortierer', tex.sort);
  add(ID.AKKU, 'akku', 'Akku', { tex: sides(tex.akku[0]), texM: m => sides(tex.akku[m & 7]), use: 'mod' }, isoIcon(side, tex.akku[4], side));
  add(ID.WIND, 'windrad', 'Windrad', { tex: sides(tex.wind), use: 'mod' }, isoIcon(side, tex.wind, side));
  add(ID.WASSER, 'wasserrad', 'Wasserrad', { tex: [tex.wasser, tex.wasser, side, side, tex.wasser, tex.wasser], use: 'mod', tool: 'axe', snd: 'wood' }, isoIcon(side, tex.wasser, tex.wasser));
  add(ID.LAVA, 'lavagenerator', 'Lavagenerator', { tex: sides(tex.lava, tex.lava), use: 'mod', light: [.4, 7] }, isoIcon(tex.lava, tex.lava, side));
  machine(ID.TERM, 'lagerterminal', 'Lager-Terminal', tex.term);
  // ---------- Rezepte ----------
  const E = 'eisenbarren', K = S ? S.ids.CABLE : 'kupferkabel', CU = 'kupferbarren';
  api.recipe(['E E', 'ETE', ' E '], { E, T: 'truhe' }, ID.TRICHTER);
  api.recipe(['WWW', 'ERE'], { W: 'wolle', E, R: 'redstone' }, ID.BAND, 6);
  api.recipe(['EEE', 'KOK', 'ECE'], { E, K, O: 'ofen', C: CU }, ID.EOFEN);
  api.recipe(['EFE', 'KDK', 'ECE'], { E, F: 'feuerstein', K, D: 'diamant', C: CU }, ID.ZERK);
  api.recipe(['EKE', 'EDE', ' D '], { E, K, D: 'diamantspitzhacke' }, ID.BOHRER);
  api.recipe(['EKE', 'HSH', 'ECE'], { E, K, H: 'eisenhacke', S: 'eisenschwert', C: CU }, ID.ERNTER);
  api.recipe(['ERE', 'TQT', 'EEE'], { E, R: 'redstone', T: ID.TRICHTER, Q: 'netherquarz' }, ID.SORT);
  api.recipe(['CBC', 'BDB', 'CBC'], { C: CU, B: S ? S.ids.BAT : 'batterie', D: 'diamant' }, ID.AKKU);
  api.recipe([' W ', 'WKW', ' S '], { W: 'wolle', K, S: E }, ID.WIND);
  api.recipe(['PPP', 'PKP', 'PPP'], { P: ['eichenholzbretter', 'birkenholzbretter'], K }, ID.WASSER);
  api.recipe(['ONO', 'KMK', 'ONO'], { O: 'obsidian', N: 'netherrack', K, M: 'magmacreme' }, ID.LAVA);
  api.recipe(['GGG', 'RTR', 'EKE'], { G: 'glas', R: 'redstone', T: 'truhe', E, K }, ID.TERM);
  // ---------- Maschinen-Inventare ----------
  const SIZE = { [ID.TRICHTER]: 5, [ID.EOFEN]: 2, [ID.ZERK]: 2, [ID.BOHRER]: 9, [ID.ERNTER]: 9, [ID.SORT]: 5 };
  const INPUT1 = new Set([ID.EOFEN, ID.ZERK]); // Slot 0 = Eingang, Slot 1 = Ausgang
  const st = api.storage('technik'), wk = () => 'w' + api.world.seed; let M = {}, AK = {};
  api.on('worldStart', () => { const d = st.get(wk(), null) || {}; M = d.M || {}; AK = d.AK || {}; });
  const save = () => st.set(wk(), { M, AK }); let svT = 5; addEventListener('beforeunload', save);
  const mOf = (x, y, z) => { const id = getB(x, y, z); if (!SIZE[id]) return null; const k = pk(x, y, z); if (!M[k] || M[k].s.length !== SIZE[id]) M[k] = { s: Array(SIZE[id]).fill(null), p: 0, f: (M[k] && M[k].f) || [], d: (M[k] && M[k].d) || 0 }; return M[k]; };
  window.BW_CONTAINER = (x, y, z) => { const m = mOf(x, y, z); return m ? m.s : null; };
  const maxOf = id => (IT[id] && IT[id].stack) || 64;
  function putIn(arr, it, from = 0, to = arr.length) { for (let i = from; i < to; i++) { const s = arr[i]; if (s && s.id === it.id && !s.e && !it.e && s.d === undefined && it.d === undefined && s.n < maxOf(s.id)) { s.n++; return true; } } for (let i = from; i < to; i++) if (!arr[i]) { arr[i] = { id: it.id, n: 1, d: it.d, e: it.e }; return true; } return false; }
  const canSmelt = id => !!SMELT[id], canCrush = id => !!crushOut(id);
  function crushOut(id) { const n = (BD[id] && BD[id].name) || ''; if (/erz/i.test(n) && SMELT[id]) return [SMELT[id], 2]; if (id === 4) return [6, 1]; if (id === 6) return [5, 1]; if (id === 3) return [4, 1]; if (id === 89) return [ITKEY.netherquarz, 2]; if (id === 88) return [ITKEY.glimmstaub, 4]; if (ITKEY.knochen && id === ITKEY.knochen && ITKEY.knochenmehl) return [ITKEY.knochenmehl, 3]; return null; }
  // Einen Gegenstand in einen Behälter an (x,y,z) legen / einen herausnehmen
  function insert(x, y, z, it) { const b = getB(x, y, z); if (b === 64 && Blockwelt.truhen) return Blockwelt.truhen.add(x, y, z, it.id, 1) === 0;
    const m = mOf(x, y, z); if (!m) return false; if (INPUT1.has(b)) { if (b === ID.EOFEN ? !canSmelt(it.id) : !canCrush(it.id)) return false; return putIn(m.s, it, 0, 1); } return putIn(m.s, it); }
  function extract(x, y, z) { const b = getB(x, y, z); if (b === 64 && Blockwelt.truhen) { const id = Blockwelt.truhen.take(x, y, z, () => true); return id ? { id, n: 1 } : null; }
    const m = mOf(x, y, z); if (!m || b === ID.TRICHTER || b === ID.SORT) return null; const from = INPUT1.has(b) ? 1 : 0; for (let i = m.s.length - 1; i >= from; i--) { const s = m.s[i]; if (s) { s.n--; if (!s.n) m.s[i] = null; return { id: s.id, n: 1, d: s.d, e: s.e }; } } return null; }
  function suck(m, cx, cy, cz, r, ry = 1) { for (let i = drops.length - 1; i >= 0; i--) { const d = drops[i]; if (d.age < .3 || Math.abs(d.p.x - cx) > r || Math.abs(d.p.z - cz) > r || d.p.y < cy - .2 || d.p.y > cy + ry) continue; while (d.n > 0 && putIn(m.s, { id: d.id, d: d.dur, e: d.e })) d.n--; if (d.n <= 0) d.kill(); } }
  api.on('blockSet', e => { if (!SIZE[e.old] || SIZE[e.id]) return; const k = pk(e.x, e.y, e.z), m = M[k]; if (m) { for (const s of m.s) if (s) spawnDrop(s.id, s.n, e.x + .5, e.y + .5, e.z + .5, s.d, s.e); delete M[k]; } if (e.old === ID.AKKU) delete AK[k]; });
  api.on('blockPlaced', e => { if ([ID.EOFEN, ID.ERNTER, ID.SORT, ID.TERM, ID.BAND].includes(e.id)) setB(e.x, e.y, e.z, e.id, (facing() + (e.id === ID.BAND ? 0 : 2)) & 3); });
  // ---------- Strom ----------
  const isSky = (x, y, z) => y + 1 > topAt(x, z) - .5;
  const near = (x, y, z, id) => { let n = 0; for (const [dx, dy, dz] of [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, -1, 0], [0, 1, 0]]) if (getB(x + dx, y + dy, z + dz) === id) n++; return n; };
  if (S) {
    S.supplierBlock(ID.WIND, (x, y, z) => isSky(x, y, z) ? (1.5 + clamp((y - SEA) / 25, 0, 2.5)) * (WEATHER.rain ? 1.5 : 1) : 0);
    S.supplierBlock(ID.WASSER, (x, y, z) => Math.min(6, near(x, y, z, 22) * 2));
    S.supplierBlock(ID.LAVA, (x, y, z) => near(x, y, z, 83) ? 6 + 2 * Math.min(2, near(x, y, z, 83) - 1) : 0);
    S.supplierBlock(ID.AKKU, (x, y, z) => (AK[pk(x, y, z)] || {}).sup || 0);
    for (const id of [ID.EOFEN, ID.ZERK, ID.BOHRER, ID.ERNTER, ID.TERM]) S.consumerBlock(id);
  }
  const NEED = { [ID.EOFEN]: 4, [ID.ZERK]: 4, [ID.BOHRER]: 6, [ID.ERNTER]: 2, [ID.TERM]: 1 };
  const powered = (x, y, z) => !S || S.powered(x, y, z) || player.gm === 1 && false;
  const AKMAX = 20000;
  // ---------- Simulation (Host bzw. Einzelspiel) ----------
  let tT = 0, aT = 0;
  api.on('tick', dt => { if (NET.client) return;
    // Förderband: Gegenstände und Spieler mitnehmen
    const pf = player.p; const bx = Math.floor(pf.x), by = Math.floor(pf.y - .05), bz = Math.floor(pf.z); if (player.onGround && getB(bx, by, bz) === ID.BAND && !player.sneak) { const [dx, , dz] = D4[getM(bx, by, bz) & 3]; pf.x += dx * 2.2 * dt; pf.z += dz * 2.2 * dt; }
    for (const d of drops) { const x = Math.floor(d.p.x), y = Math.floor(d.p.y - .05), z = Math.floor(d.p.z); if (getB(x, y, z) !== ID.BAND) continue; const [dx, , dz] = D4[getM(x, y, z) & 3]; d.p.x += dx * 2.2 * dt; d.p.z += dz * 2.2 * dt; if (dx) d.p.z += (z + .5 - d.p.z) * dt * 4; else d.p.x += (x + .5 - d.p.x) * dt * 4; d.age = Math.max(d.age, .3); }
    tT -= dt; if (tT > 0) return; tT = .4; const step = .4;
    svT -= step; if (svT < 0) { svT = 5; save(); }
    for (const k in M) { const [x, y, z] = k.split(',').map(Number); if (Math.abs(x - pf.x) > 128 || Math.abs(z - pf.z) > 128) continue; const b = getB(x, y, z); const m = M[k]; if (!SIZE[b]) { delete M[k]; continue; } tickMachine(b, x, y, z, m, step); }
    // Akkus: laden bei Überschuss, liefern bei Mangel
    aT -= step; if (aT <= 0 && S) { aT = .5; for (const k in AK) { const [x, y, z] = k.split(',').map(Number); if (getB(x, y, z) !== ID.AKKU) { delete AK[k]; continue; } const a = AK[k]; const net = S.netAt(x, y, z); a.sup = a.sup || 0; a.dem = a.dem || 0;
        if (net) { const base = (net.sup - a.sup) - (net.dem - a.dem); a.e = clamp((a.e || 0) + (net.ok ? a.dem : 0) * .5 - a.sup * .5, 0, AKMAX); if (base > .01 && a.e < AKMAX) { a.dem = Math.min(base, 25); a.sup = 0; } else if (base < -.01 && a.e > 0) { a.sup = Math.min(-base, 25, a.e / .5); a.dem = 0; } else { a.sup = 0; a.dem = 0; } }
        S.consumer(x, y, z, a.dem); const lv = Math.round(a.e / AKMAX * 4); if ((getM(x, y, z) & 7) !== lv) setB(x, y, z, ID.AKKU, lv); } }
  });
  api.on('blockPlaced', e => { if (e.id === ID.AKKU) AK[pk(e.x, e.y, e.z)] = { e: 0, sup: 0, dem: 0 }; if (SIZE[e.id]) mOf(e.x, e.y, e.z); if (NEED[e.id] && S) S.consumer(e.x, e.y, e.z, 0); });
  function setOn(x, y, z, b, on) { const m = getM(x, y, z); if (!!(m & 4) !== on) setB(x, y, z, b, on ? m | 4 : m & ~4); }
  function tickMachine(b, x, y, z, m, dt) {
    if (b === ID.TRICHTER || b === ID.SORT) { const it = extract(x, y + 1, z); if (it && !putIn(m.s, it)) insert(x, y + 1, z, it); suck(m, x + .5, y + 1, z + .5, .6, 1);
      for (let i = 0; i < m.s.length; i++) { const s = m.s[i]; if (!s) continue; let tx = x, ty = y - 1, tz = z; if (b === ID.SORT && m.f.includes(s.id)) { const [dx, , dz] = D4[getM(x, y, z) & 3]; tx = x - dx; ty = y; tz = z - dz; }
        if (getB(tx, ty, tz) === ID.BAND) { spawnDrop(s.id, 1, tx + .5, ty + .5, tz + .5, s.d, s.e); s.n--; } else if (insert(tx, ty, tz, s)) s.n--; else continue; if (!s.n) m.s[i] = null; break; } return; }
    if (b === ID.EOFEN || b === ID.ZERK) { const inp = m.s[0]; const res = inp && (b === ID.EOFEN ? (SMELT[inp.id] ? [SMELT[inp.id], 1] : null) : crushOut(inp.id)); const out = m.s[1];
      const fits = res && (!out || (out.id === res[0] && out.n + res[1] <= maxOf(out.id))); if (S) S.consumer(x, y, z, fits ? NEED[b] : 0);
      if (!fits || !powered(x, y, z)) { m.p = 0; if (b === ID.EOFEN) setOn(x, y, z, b, false); return; } if (b === ID.EOFEN) setOn(x, y, z, b, true); m.p += dt; if (Math.random() < .3) particles(x + .5, y + 1, z + .5, b === ID.EOFEN ? [.5, .5, .5] : [.7, .7, .7], 1, .3, 1, -1);
      if (m.p >= (b === ID.EOFEN ? 2 : 3)) { m.p = 0; inp.n--; if (!inp.n) m.s[0] = null; if (out) out.n += res[1]; else m.s[1] = { id: res[0], n: res[1] }; if (b === ID.ZERK) sfx('break', { x, y, z }, .5, .8, 'stone'); } return; }
    if (b === ID.BOHRER) { const full = m.s.every(s => s && s.n >= maxOf(s.id)); if (S) S.consumer(x, y, z, full ? 0 : NEED[b]); if (full || !powered(x, y, z)) return; m.p += dt; if (m.p < 1.5) return; m.p = 0;
      let ty = y - 1 - (m.d || 0); while (ty > 0 && (!getB(x, ty, z) || BD[getB(x, ty, z)].fluid || getB(x, ty, z) === ID.BOHRER)) { ty--; } const t = getB(x, ty, z); if (ty <= 0 || !t || BD[t].hard === Infinity || BD[t].hard < 0) { m.d = y - ty; return; }
      breakBlock(x, ty, z, true); m.d = y - 1 - ty; particles(x + .5, ty + .5, z + .5, [.6, .5, .4], 6, .4, 1); setTimeout(() => suck(m, x + .5, ty, z + .5, 1.2, 1.5), 50); return; }
    if (b === ID.ERNTER) { if (S) S.consumer(x, y, z, NEED[b]); if (!powered(x, y, z)) return; m.p += dt; if (m.p < 3) return; m.p = 0; const F = Blockwelt.farm, R = 4;
      for (let dx = -R; dx <= R; dx++) for (let dz = -R; dz <= R; dz++) for (const dy of [0, -1, 1]) { const ax = x + dx, ay = y + dy, az = z + dz, t = getB(ax, ay, az); if (F && F.crops[t] && (getM(ax, ay, az) & 7) >= 7) EV.emit('interact', { id: t, x: ax, y: ay, z: az, mod: 'ernter' }); else if (t === ITKEY.melone || t === ITKEY.kuerbis) breakBlock(ax, ay, az, true); }
      setTimeout(() => suck(m, x + .5, y - 1, z + .5, R + .6, 3), 100); return; } }
  // ---------- Bedienen ----------
  let cur = null; // [x,y,z]
  api.on('interact', e => { if (player.sneak) return; const b = e.id;
    if (b === ID.SORT && held()) { const m = mOf(e.x, e.y, e.z), id = held().id; const i = m.f.indexOf(id); if (i >= 0) m.f.splice(i, 1); else m.f.push(id); toast('Sortierer-Filter: ' + (m.f.length ? m.f.map(i => IT[i].name).join(', ') : 'leer') + ' – gefilterte Dinge gehen nach vorn, der Rest nach unten'); return false; }
    if (SIZE[b] || b === ID.TERM) { cur = [e.x, e.y, e.z, b]; openGui(b === ID.TERM ? 'lager' : 'maschine'); return false; }
    if (b === ID.AKKU) { const a = AK[pk(e.x, e.y, e.z)] || {}; toast('Akku: ' + Math.round(a.e || 0) + ' / ' + AKMAX + ' Strom' + (a.sup ? ' · liefert ' + a.sup.toFixed(1) + '/s' : a.dem ? ' · lädt ' + a.dem.toFixed(1) + '/s' : '')); return false; }
    if (b === ID.WIND || b === ID.WASSER || b === ID.LAVA) { const net = S && S.netAt(e.x, e.y, e.z); const f = { [ID.WIND]: 'Windrad – liefert mehr, je höher es steht (freier Himmel nötig)', [ID.WASSER]: 'Wasserrad – braucht Wasser an den Seiten', [ID.LAVA]: 'Lavagenerator – braucht Lava daneben' }[b]; toast(f + (net ? ' · Netz +' + net.sup.toFixed(1) + ' / −' + net.dem.toFixed(1) + ' pro s' : ' · nicht mit Kabel verbunden')); return false; } });
  const slotHtml = (s, i, act) => `<div class="slot" data-act="${act}" data-i="${i}" title="${s ? esc(IT[s.id].name) : ''}">${s ? slotInner(s) : ''}</div>`;
  const NAMES = { [ID.TRICHTER]: 'Trichter', [ID.EOFEN]: 'Elektro-Ofen', [ID.ZERK]: 'Zerkleinerer', [ID.BOHRER]: 'Bohrer', [ID.ERNTER]: 'Ernter', [ID.SORT]: 'Sortierer' };
  const HELP = { [ID.TRICHTER]: 'Zieht Gegenstände von oben (Truhen, Maschinen, liegende Dinge) und gibt sie nach unten weiter.', [ID.EOFEN]: 'Schmilzt wie ein Ofen, braucht aber 4 Strom/s statt Kohle.', [ID.ZERK]: 'Erz → doppelte Ausbeute, Bruchstein → Kies → Sand, Glimmstein → Glimmstaub. 4 Strom/s.', [ID.BOHRER]: 'Gräbt senkrecht nach unten und sammelt alles ein. 6 Strom/s.', [ID.ERNTER]: 'Erntet reife Pflanzen im Umkreis von 4 Blöcken und pflanzt neu. 2 Strom/s.', [ID.SORT]: 'Rechtsklick mit einem Gegenstand setzt den Filter. Gefilterte Dinge gehen nach vorn, der Rest nach unten.' };
  api.ui.gui('maschine', () => { if (!cur) return { html: '' }; const [x, y, z, b] = cur; const m = mOf(x, y, z); if (!m) { return { html: '<div class="gp panel"><p>Maschine fehlt</p></div>' }; } const pw = NEED[b] ? (powered(x, y, z) ? '<b style="color:#8f8">Strom: ja</b>' : '<b style="color:#f88">Kein Strom</b>') : '';
    const extra = b === ID.BOHRER ? ' · Tiefe: ' + (m.d || 0) : b === ID.SORT ? ' · Filter: ' + (m.f.length ? m.f.map(i => esc(IT[i].name)).join(', ') : 'leer') : '';
    return { html: `<div class="gp panel" style="width:min(460px,94vw)"><h3>${NAMES[b]}</h3><p class="hint">${HELP[b]}</p><p>${pw}${extra}</p><div class="grid" style="grid-template-columns:repeat(${Math.min(9, m.s.length)},46px);gap:4px;justify-content:center">${m.s.map((s, i) => slotHtml(s, i, 'mslot')).join('')}</div>${INPUT1.has(b) ? '<p class="hint" style="text-align:center">links: Eingang · rechts: Ergebnis</p>' : ''}<p class="hint">Klick auf ein Feld: mit Gegenstand in der Hand hineinlegen, mit leerer Hand herausnehmen.</p></div>` }; },
    { mslot: el => { if (!cur) return; const [x, y, z, b] = cur; const m = mOf(x, y, z); const i = +el.dataset.i; const hs = held(); if (hs && !m.s[i]) { if (INPUT1.has(b) && i !== 0) return; if (INPUT1.has(b) && !(b === ID.EOFEN ? canSmelt(hs.id) : canCrush(hs.id))) { toast('Das kann diese Maschine nicht verarbeiten'); return; } m.s[i] = { id: hs.id, n: hs.n, d: hs.d, e: hs.e }; player.inv[player.sel] = null; }
      else if (m.s[i]) { const s = m.s[i]; const left = addItem(s.id, s.n, s.d, s.e); if (left) s.n = left; else m.s[i] = null; } updHotbar(); heldUpdate(); renderGui(); } });
  // ---------- Lager-Terminal ----------
  function storages(x, y, z) { const L = []; for (let dx = -12; dx <= 12; dx++) for (let dz = -12; dz <= 12; dz++) for (let dy = -6; dy <= 6; dy++) { const ax = x + dx, ay = y + dy, az = z + dz, b = getB(ax, ay, az); if (b === 64 && Blockwelt.truhen) L.push(Blockwelt.truhen.slots(ax, ay, az)); else if (SIZE[b] && b !== ID.TRICHTER) { const m = mOf(ax, ay, az); if (m) L.push(m.s); } } return L; }
  let tFilter = '';
  api.ui.gui('lager', () => { if (!cur) return { html: '' }; const [x, y, z] = cur; if (!powered(x, y, z) && player.gm !== 1) return { html: '<div class="gp panel"><h3>Lager-Terminal</h3><p>Kein Strom – das Terminal braucht 1 Strom/s über ein Kupferkabel.</p></div>' };
    const L = storages(x, y, z); const tot = {}; for (const a of L) for (const s of a) if (s && !s.e && s.d === undefined) tot[s.id] = (tot[s.id] || 0) + s.n; const ids = Object.keys(tot).map(Number).filter(id => !tFilter || IT[id].name.toLowerCase().includes(tFilter)).sort((a, b) => IT[a].name.localeCompare(IT[b].name));
    return { html: `<div class="gp panel" style="width:min(620px,96vw)"><h3>Lager-Terminal · ${L.length} Speicher in der Nähe</h3><input id="tfilt" placeholder="Suchen …" value="${esc(tFilter)}" style="width:100%;margin-bottom:6px" data-act="tfilt"><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:4px;max-height:50vh;overflow:auto">${ids.map(id => `<button class="btn" style="margin:0;padding:4px;text-align:left;font-size:13px;display:flex;align-items:center;gap:6px" data-act="ttake" data-id="${id}"><img src="${ICONURL[id]}" width="24" height="24" alt="">${esc(IT[id].name)} <b style="margin-left:auto">${tot[id]}</b></button>`).join('') || '<p class="hint">Keine Gegenstände in Truhen in der Nähe (12 Blöcke).</p>'}</div>
      <p class="hint">Klick: einen Stapel nehmen. <button class="btn" style="width:auto;display:inline-block;padding:4px 12px;font-size:14px" data-act="tstore">Rucksack einlagern</button> (alles außer der Schnellleiste)</p></div>` }; },
    { ttake: el => { const id = +el.dataset.id; const [x, y, z] = cur; let need = maxOf(id), got = 0; for (const a of storages(x, y, z)) for (let i = 0; i < a.length && need > 0; i++) { const s = a[i]; if (s && s.id === id && !s.e && s.d === undefined) { const t = Math.min(need, s.n); s.n -= t; need -= t; got += t; if (!s.n) a[i] = null; } } const left = addItem(id, got); if (left) spawnDrop(id, left, player.p.x, player.p.y + 1, player.p.z); updHotbar(); renderGui(); },
      tstore: () => { const [x, y, z] = cur; const L = storages(x, y, z); let moved = 0; for (let i = 9; i < 36; i++) { const s = player.inv[i]; if (!s) continue; for (const a of L) { while (s.n > 0 && putIn(a, s)) { s.n--; moved++; } if (!s.n) break; } if (!s.n) player.inv[i] = null; } updHotbar(); toast(moved + ' Gegenstände eingelagert'); renderGui(); },
      tfilt: el => { el.oninput = () => { tFilter = el.value.toLowerCase(); const pos = el.selectionStart; renderGui(); const n = document.getElementById('tfilt'); if (n) { n.focus(); n.setSelectionRange(pos, pos); } }; } });
  Blockwelt.technik = { ID, insert, extract, mOf, crushOut, get M() { return M; } };
  if (Blockwelt.quests) { const Q = Blockwelt.quests; Q.chapter('technik', 'Technik', [
    { id: 'tk_wind', t: 'Rückenwind', d: 'Baue ein Windrad oder ein Wasserrad.', have: [['windrad', 1]], r: [['@', 150]] },
    { id: 'tk_ofen', t: 'Strom statt Kohle', d: 'Stelle einen Elektro-Ofen her.', have: [['elektroofen', 1]], r: [['@', 200]] },
    { id: 'tk_band', t: 'Fließband', d: 'Stelle 6 Förderbänder und einen Trichter her.', have: [['foerderband', 6], ['trichter', 1]], r: [['@', 200]] },
    { id: 'tk_zerk', t: 'Doppelte Ausbeute', d: 'Stelle einen Zerkleinerer her – Erz gibt doppelt so viele Barren.', have: [['zerkleinerer', 1]], r: [['@', 300]] },
    { id: 'tk_bohr', t: 'Ab in die Tiefe', d: 'Stelle einen Bohrer her.', have: [['bohrer', 1]], r: [['@', 400]] },
    { id: 'tk_lager', t: 'Ordnung muss sein', d: 'Stelle ein Lager-Terminal und einen Sortierer her.', have: [['lagerterminal', 1], ['sortierer', 1]], r: [['@', 500]] },
    { id: 'tk_akku', t: 'Volle Ladung', d: 'Stelle einen Akku her – speichert 20.000 Strom.', have: [['akku', 1]], r: [['@', 400]] } ], { section: 'Welt', icon: 'elektroofen' }); }
});
