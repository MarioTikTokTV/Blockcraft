// Verzaubern – Verzauberungstisch (mit Bücherregalen bis Stufe 30), Amboss (Bücher anwenden, reparieren),
// Lapislazuli, Bücher und 14 Verzauberungen für Waffen, Werkzeuge, Bögen und Rüstung. Kostet Spielerlevel.
Blockwelt.mod({ id: 'verzaubern', name: 'Verzaubern', version: '1.0', author: 'Blockwelt', description: 'Verzauberungstisch, Amboss, 14 Verzauberungen' }, api => {
  const h = (x, y, s) => api.hash(x, y, s);
  const ROM = ['', 'I', 'II', 'III', 'IV', 'V'];
  const tt = s => { const it = IT[s.id]; return it.tool ? it.tool.type : it.armor ? 'armor' + it.armor.slot : s.id === BOOK ? 'book' : ''; };
  const ENCH = {
    schaerfe: { n: 'Schärfe', max: 5, on: ['sword', 'axe'] }, verbrennung: { n: 'Verbrennung', max: 2, on: ['sword'] }, rueckstoss: { n: 'Rückstoß', max: 2, on: ['sword'] }, pluenderung: { n: 'Plünderung', max: 3, on: ['sword'] },
    effizienz: { n: 'Effizienz', max: 5, on: ['pick', 'shovel', 'axe', 'hoe'] }, glueck: { n: 'Glück', max: 3, on: ['pick', 'shovel', 'axe'], ex: 'behutsamkeit' }, behutsamkeit: { n: 'Behutsamkeit', max: 1, on: ['pick', 'shovel', 'axe'], ex: 'glueck' },
    haltbarkeit: { n: 'Haltbarkeit', max: 3, on: ['pick', 'shovel', 'axe', 'hoe', 'sword', 'bow', 'crook', 'armor0', 'armor1', 'armor2', 'armor3'] },
    schutz: { n: 'Schutz', max: 4, on: ['armor0', 'armor1', 'armor2', 'armor3'] }, federfall: { n: 'Federfall', max: 4, on: ['armor3'] }, atmung: { n: 'Atmung', max: 3, on: ['armor0'] },
    staerke: { n: 'Stärke', max: 5, on: ['bow'] }, flamme: { n: 'Flamme', max: 1, on: ['bow'] }, unendlichkeit: { n: 'Unendlichkeit', max: 1, on: ['bow'] }
  };
  window.enchText = s => Object.entries(s.e || {}).map(([k, l]) => (ENCH[k] ? ENCH[k].n : k) + ' ' + (ROM[l] || l)).join('\n');
  const fits = (s, k) => tt(s) === 'book' || ENCH[k].on.includes(tt(s));
  const enchantable = s => s && IT[s.id] && (tt(s) === 'book' || Object.keys(ENCH).some(k => ENCH[k].on.includes(tt(s))));
  // ---------- Blöcke & Gegenstände ----------
  const BOOK = api.itemDef({ id: 327, key: 'buch', name: 'Buch', price: [12, 3], icon: (g, d) => { d.poly(g, [[6, 6], [24, 5], [26, 26], [8, 27]], [130, 60, 40], true, 60); g.fillStyle = '#f0eadc'; g.fillRect(22, 7, 3, 18); } });
  const LAPIS = api.itemDef({ id: 328, key: 'lapislazuli', name: 'Lapislazuli', price: [10, 2], icon: (g, d) => d.blob(g, 16, 16, 10, 9, [40, 80, 200], 61, [.3, [90, 140, 240]]) });
  const EBOOK = api.itemDef({ id: 335, key: 'verzaubertes_buch', name: 'Verzaubertes Buch', stack: 1, icon: (g, d) => { d.poly(g, [[6, 6], [24, 5], [26, 26], [8, 27]], [140, 50, 170], true, 62); g.fillStyle = '#f5e27a'; g.fillRect(22, 7, 3, 18); g.fillRect(12, 12, 6, 2); } });
  const wood = (x, y) => [150 * (.85 + h(x, y >> 2, 63) * .2), 110, 60];
  const SHELF = api.block({ id: 76, key: 'buecherregal', name: 'Bücherregal', hardness: 1.5, tool: 'axe', sound: 'wood', fuel: 7.5, price: [60, 6],
    textures: { top: 'oak_planks', side: (x, y) => { if (y < 2 || y > 29 || y === 15 || y === 16) return wood(x, y); const b = Math.floor(x / 3), c = h(b, y > 15 ? 1 : 0, 64); const col = c < .25 ? [150, 40, 40] : c < .5 ? [40, 70, 150] : c < .75 ? [50, 120, 60] : [170, 140, 60]; return (x % 3 === 2) ? [40, 28, 18] : [col[0] * (.85 + h(x, y, 65) * .2), col[1], col[2]]; } } });
  const TABLE = api.block({ id: 75, key: 'verzauberungstisch', name: 'Verzauberungstisch', hardness: 5, tool: 'pick', tier: 1, sound: 'stone', light: [.5, 6],
    textures: { top: (x, y) => (x < 3 || y < 3 || x > 28 || y > 28) ? [160, 40, 40] : ((x + y) % 7 === 0 ? [90, 230, 220] : [40, 20, 50]), side: (x, y) => y < 8 ? [160, 40, 40] : y < 10 ? [220, 200, 80] : [30 + h(x, y, 66) * 15, 18, 40], bottom: (x, y) => [30, 18, 40] }, use: e => openEnchant(e) });
  const LORE = api.block({ id: 77, key: 'lapislazulierz', name: 'Lapislazulierz', hardness: 3, tool: 'pick', tier: 2, drop: 'lapislazuli',
    textures: { all: (x, y) => { const s = BD[3]; const o = h(x >> 1, y >> 1, 67); return o < .12 ? [40, 80, 210] : o < .18 ? [90, 140, 240] : [128 * (.82 + h(x, y, 68) * .3), 128 * (.82 + h(x, y, 68) * .3), 128 * (.82 + h(x, y, 68) * .3)]; } } });
  api.blocks[LORE].dropN = 6;
  const ANVIL = api.block({ id: 82, key: 'amboss', name: 'Amboss', hardness: 5, tool: 'pick', tier: 1, sound: 'stone', opaque: false,
    textures: { all: (x, y) => [60 + h(x, y, 69) * 15, 60 + h(x, y, 69) * 15, 66 + h(x, y, 69) * 15] }, use: e => { openGui('anvil'); } });
  Object.assign(api.blocks[ANVIL], { shape: 'model', boxes: [[2 / 16, 0, 3 / 16, 14 / 16, 1, 13 / 16]] });
  api.model(ANVIL, { state: () => 0, build(x, y, z) { const g = new api.THREE.Group(); g.position.set(x + .5, y, z + .5); const m = tileMat(api.blocks[ANVIL].tex[0]); const add = (w, hh, d, py) => { const b = new api.THREE.Mesh(new api.THREE.BoxGeometry(w, hh, d), m); b.position.y = py; g.add(b); }; add(.75, .25, .75, .125); add(.4, .3, .35, .4); add(.95, .35, .55, .72); return { root: g, anim: () => { } }; } });
  // Lapis in normalen Welten tief im Stein
  api.on('chunkGenerated', e => { if (api.world.type === 'sky') return; const d = e.c.d; for (let i = 0; i < 4; i++) { const x = Math.floor(h(e.X, e.Z + i, 70) * 14) + 1, z = Math.floor(h(e.X + i, e.Z, 71) * 14) + 1, y = 5 + Math.floor(h(e.X + i, e.Z + i, 72) * 22); if (h(e.X, e.Z, 73 + i) > .45) continue; for (const [dx, dy, dz] of [[0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 0]]) if (d[e.I(x + dx, y + dy, z + dz)] === 3) d[e.I(x + dx, y + dy, z + dz)] = LORE; } });
  if (Blockwelt.xp) Blockwelt.xp.ores[LORE] = [2, 5];
  // Rezepte
  const P = ['eichenholzbretter', 'birkenholzbretter'];
  api.recipe(['PP', 'PL'], { P: 'papier', L: 'leder' }, 'buch');
  api.recipe(['WWW', 'BBB', 'WWW'], { W: P, B: 'buch' }, 'buecherregal');
  api.recipe([' B ', 'DOD', 'OOO'], { B: 'buch', D: 'diamant', O: IT[46] ? 'obsidian' : 'steinziegel' }, 'verzauberungstisch');
  api.recipe(['III', ' i ', 'iii'], { I: 'eisenblock', i: 'eisenbarren' }, 'amboss');
  api.recipes.push({ type: 'Verzauberungstisch', station: TABLE, in: [[1, 1], [LAPIS, 3]], out: [[EBOOK, 1]], note: 'Gegenstand + 1–3 Lapis + Spielerlevel; Bücherregale (bis 15) im Abstand 2 erhöhen die Stufe' });
  api.recipes.push({ type: 'Amboss', station: ANVIL, in: [[EBOOK, 1]], out: [[EBOOK, 1]], note: 'Verzaubertes Buch auf Werkzeug/Waffe/Rüstung übertragen, gleiche Gegenstände oder Material = Reparatur' });
  // ---------- Effekte ----------
  api.on('playerAttack', ev => { const e = ev.stack && ev.stack.e; if (e && e.schaerfe) ev.dmg += .5 + .5 * e.schaerfe; });
  api.on('playerHit', ev => { const e = ev.stack && ev.stack.e; if (!e) return; if (e.verbrennung) ev.mob.fireT = 4 * e.verbrennung; if (e.rueckstoss) { ev.mob.v.x *= 1 + .7 * e.rueckstoss; ev.mob.v.z *= 1 + .7 * e.rueckstoss; } });
  // ---------- Verzauberungstisch ----------
  const st = api.storage('verzaubern'); let seed = st.get('seed', (Math.random() * 1e9) | 0);
  const ENC = [null, null]; let tablePos = null;
  function openEnchant(e) { tablePos = e; openGui('enchant'); }
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  function shelves() { if (!tablePos) return 0; let n = 0; const { x, y, z } = tablePos; for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) { if (Math.abs(dx) < 2 && Math.abs(dz) < 2) continue; for (let dy = 0; dy <= 1; dy++) if (api.world.get(x + dx, y + dy, z + dz) === SHELF) n++; } return Math.min(15, n); }
  function roll(s, power, r) {
    const cands = Object.keys(ENCH).filter(k => fits(s, k)); if (!cands.length) return null; const out = {};
    const pick = () => { const c = cands.filter(k => !out[k] && !(ENCH[k].ex && out[ENCH[k].ex])); if (!c.length) return; const k = c[Math.floor(r() * c.length)]; out[k] = Math.max(1, Math.min(ENCH[k].max, Math.round(power / 30 * ENCH[k].max + (r() - .3)))); };
    pick(); let p = power; while (r() < (p + 1) / 50) { pick(); p /= 2; } return out;
  }
  function options() {
    const s = ENC[0]; if (!enchantable(s) || (s.e && Object.keys(s.e).length)) return []; const b = shelves(); const r = rng(seed ^ (s.id * 7919));
    const base = 1 + Math.floor(r() * 8) + Math.floor(b / 2) + Math.floor(r() * (b + 1)); const req = [Math.max(Math.floor(base / 3), 1), Math.floor(base * 2 / 3) + 1, Math.max(base, b * 2)];
    return req.map((q, i) => ({ req: q, cost: i + 1, ench: roll(s, q, rng(seed + i * 31 + s.id)) })).filter(o => o.ench);
  }
  const _cont = cont; cont = function (c) { return c === 'en' ? ENC : c === 'an' ? AN : _cont(c); };
  const _click = slotClick; slotClick = function (c, i, btn, shift) {
    if (c === 'en') { if (cursor && ((i === 0 && !enchantable(cursor)) || (i === 1 && cursor.id !== LAPIS))) return; if (i === 0 && cursor && cursor.n > 1 && !ENC[0]) { ENC[0] = Object.assign({}, cursor, { n: 1 }); cursor.n--; renderGui(); return; } }
    if (c === 'an' && i === 2) { takeAnvil(); return; }
    return _click(c, i, btn, shift);
  };
  const _close = closeGui; closeGui = function () { if (gui && gui.type === 'enchant') ENC.forEach((s, i) => { if (s) { giveItem(s.id, s.n, s.d, s.e); ENC[i] = null; } }); if (gui && gui.type === 'anvil') [0, 1].forEach(i => { const s = AN[i]; if (s) { giveItem(s.id, s.n, s.d, s.e); AN[i] = null; } }); return _close(); };
  const lvl = () => Blockwelt.xp ? Blockwelt.xp.level : 0;
  api.ui.gui('enchant', () => { const ops = options(), b = shelves(), L = lvl(), lap = ENC[1] ? ENC[1].n : 0;
    return { html: `<div class="gp panel" style="width:min(640px,96vw)"><h3>Verzauberungstisch · ${b} Bücherregale · dein Level: ${L}</h3>
      <div class="row3" style="align-items:flex-start"><div><div class="grid g2">${sl('en', 0, ENC)}${sl('en', 1, ENC)}</div><p class="hint" style="max-width:110px">links: Gegenstand<br>rechts: Lapislazuli</p></div>
      <div style="flex:1;display:grid;gap:6px">${ops.length ? ops.map((o, i) => { const ok = player.gm === 1 || (L >= o.req && lap >= o.cost); const [k, v] = Object.entries(o.ench)[0];
        return `<button class="btn${ok ? ' go' : ''}" data-act="ench" data-i="${i}" ${ok ? '' : 'disabled style="opacity:.55"'} style="text-align:left;margin:0"><b>Stufe ${o.req}</b> · ${esc(ENCH[k].n)} ${ROM[v] || v}${Object.keys(o.ench).length > 1 ? ' …' : ''}<span style="float:right">${o.cost} Lvl · ${o.cost} Lapis</span></button>`; }).join('') : '<p class="hint">Lege ein Werkzeug, eine Waffe, Rüstung, einen Bogen oder ein Buch hinein.</p>'}</div></div>
      <h3>Inventar</h3><div class="grid g9">${Array.from({ length: 27 }, (_, k) => sl('inv', k + 9, player.inv)).join('')}</div><div class="grid g9" style="margin-top:10px">${Array.from({ length: 9 }, (_, k) => sl('inv', k, player.inv)).join('')}</div></div>` }; },
    { ench: el => { const o = options()[+el.dataset.i]; if (!o) return; if (player.gm !== 1) { if (lvl() < o.req || !ENC[1] || ENC[1].n < o.cost) return; if (!Blockwelt.xp.spendLevels(o.cost)) return; ENC[1].n -= o.cost; if (!ENC[1].n) ENC[1] = null; }
      const s = ENC[0]; if (s.id === BOOK) { ENC[0] = { id: EBOOK, n: 1, e: o.ench }; } else s.e = Object.assign({}, o.ench); seed = (Math.random() * 1e9) | 0; st.set('seed', seed);
      api.sound('sleep', tablePos, .7, 1.5); if (tablePos) particles(tablePos.x + .5, tablePos.y + 1.2, tablePos.z + .5, [.7, .4, 1], 16, .6, 2); api.emit('enchanted', { stack: ENC[0] }); renderGui(); } });
  // Schwebendes Buch über dem Tisch
  const T3 = api.THREE; const bookMat = new T3.MeshLambertMaterial({ color: 0x8a3a2a }), pageMat = new T3.MeshLambertMaterial({ color: 0xf0eadc });
  api.model(TABLE, { live: true, state: () => 0, build(x, y, z) { const g = new T3.Group(); g.position.set(x + .5, y + 1.15, z + .5); const c1 = new T3.Mesh(new T3.BoxGeometry(.22, .02, .3), bookMat), c2 = c1.clone(); c1.position.x = -.11; c2.position.x = .11; const pg = new T3.Mesh(new T3.BoxGeometry(.4, .04, .26), pageMat); pg.position.y = .02; g.add(c1, c2, pg); g.userData.t = Math.random() * 6;
    const base = new T3.Mesh(new T3.BoxGeometry(1, .75, 1), [1, 0, 3, 2, 5, 4].map(f => tileMat(texOf(TABLE, f, 0)))); base.position.set(0, -1.15 + .375, 0); const root = new T3.Group(); root.add(g, base); g.position.set(0, 0, 0); root.position.set(x + .5, y, z + .5); g.position.y = 1.15;
    return { root, anim: () => { } }; } });
  Object.assign(api.blocks[TABLE], { shape: 'model', boxes: [[0, 0, 0, 1, .75, 1]], opaque: false });
  api.on('tick', dt => { for (const md of MODELS.values()) if (md.id === TABLE) { const g = md.root.children[0]; g.userData.t += dt; g.position.y = 1.15 + Math.sin(g.userData.t * 1.5) * .06; g.rotation.y += dt * .6; if (Math.random() < dt * 1.5) particles(md.x + .5 + (Math.random() - .5) * 2.5, md.y + 1.6, md.z + .5 + (Math.random() - .5) * 2.5, [.75, .5, 1], 1, .05, .2, -.5); } });
  // ---------- Amboss ----------
  const AN = [null, null];
  const MAT = { Holz: [8, 11], Stein: [4], Eisen: [102], Gold: [103], Diamant: [104], Leder: [133] };
  const matOf = s => { const n = IT[s.id].name; for (const k in MAT) if (n.startsWith(k)) return MAT[k]; return null; };
  const maxDur = s => IT[s.id].tool ? IT[s.id].tool.dur : IT[s.id].dur;
  function anvilResult() {
    const [a, b] = AN; if (!a || !b || !enchantable(a) || a.id === BOOK) return null; const out = Object.assign({}, a, { e: Object.assign({}, a.e || {}) }); let cost = 0;
    if (b.id === EBOOK || b.id === a.id) { for (const [k, v] of Object.entries(b.e || {})) { if (a.id !== EBOOK && !fits(a, k)) continue; if (ENCH[k].ex && out.e[ENCH[k].ex]) continue; const cur = out.e[k] || 0; const nv = cur === v ? Math.min(ENCH[k].max, v + 1) : Math.max(cur, v); if (nv !== cur) { out.e[k] = nv; cost += nv * 2; } }
      if (b.id === a.id && maxDur(a)) { out.d = Math.min(maxDur(a), (a.d ?? maxDur(a)) + (b.d ?? maxDur(b)) + Math.floor(maxDur(a) * .12)); cost += 2; } }
    else { const m = matOf(a); if (!m || !m.includes(b.id) || !maxDur(a)) return null; const missing = maxDur(a) - (a.d ?? maxDur(a)); if (missing <= 0) return null; const per = Math.ceil(maxDur(a) / 4); const use = Math.min(b.n, Math.ceil(missing / per)); out.d = Math.min(maxDur(a), (a.d ?? 0) + use * per); out.use = use; cost += use; }
    if (!cost) return null; cost += (a.rw || 0) + (b.rw || 0); out.rw = Math.max(a.rw || 0, b.rw || 0) + 1; // Ambosswert: jede Bearbeitung macht die nächste teurer
    if (!Object.keys(out.e).length) delete out.e; return { item: out, cost: Math.min(39, cost) };
  }
  function takeAnvil() { const r = anvilResult(); if (!r || cursor) return; if (player.gm !== 1) { if (!Blockwelt.xp || !Blockwelt.xp.spendLevels(r.cost)) { api.ui.toast('Zu wenig Level (' + r.cost + ' nötig)'); return; } } const use = r.item.use; delete r.item.use; cursor = r.item; AN[0] = null; if (use) { AN[1].n -= use; if (!AN[1].n) AN[1] = null; } else AN[1] = null; api.sound('break', null, .6, 1.4, 'stone'); renderGui(); }
  api.ui.gui('anvil', () => { const r = anvilResult(); return { html: `<div class="gp panel" style="width:min(560px,96vw)"><h3>Amboss · dein Level: ${lvl()}</h3>
    <div class="craft">${sl('an', 0, AN)}<span style="font-size:26px">+</span>${sl('an', 1, AN)}<div class="arrow">➜</div><div class="slot big" data-c="an" data-i="2">${r ? slotInner(r.item) : ''}</div><b style="color:${r && (player.gm === 1 || lvl() >= r.cost) ? '#2a7a10' : '#a02020'}">${r ? 'Kosten: ' + r.cost + ' Level' : ''}</b></div>
    <p class="hint">Gegenstand + Verzaubertes Buch = Verzauberung übertragen · zwei gleiche Gegenstände = kombinieren und reparieren · Gegenstand + Material (z. B. Eisenbarren) = reparieren</p>
    <h3>Inventar</h3><div class="grid g9">${Array.from({ length: 27 }, (_, k) => sl('inv', k + 9, player.inv)).join('')}</div><div class="grid g9" style="margin-top:10px">${Array.from({ length: 9 }, (_, k) => sl('inv', k, player.inv)).join('')}</div></div>` }; });
  Blockwelt.ench = { ENCH, roll: (s, power) => roll(s, power, Math.random), EBOOK, BOOK, LAPIS };
  api.command({ name: 'enchant', aliases: ['verzaubern'], usage: '<verzauberung> [stufe]', desc: 'Gegenstand in der Hand verzaubern', complete: () => Object.keys(ENCH), run(a, ctx) { const s = held(); if (!s) throw new Error('Nimm etwas in die Hand'); const k = keyOf(a[0] || ''); if (!ENCH[k]) throw new Error('Verzauberungen: ' + Object.keys(ENCH).join(', ')); s.e = Object.assign({}, s.e || {}, { [k]: clamp(Math.floor(num(a[1], 1)), 1, 10) }); updHotbar(); ctx.out(IT[s.id].name + ': ' + enchText(s)); } });
});
