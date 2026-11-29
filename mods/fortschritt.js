// Fortschritt – Fähigkeitenbaum (Bergbau, Kampf, Wildnis, Handwerk), Glutstahl-, Leerenmetall- und Weltenstern-Ausrüstung,
// Schild, Armbrust, Wurfspeer, Alchemie am Braustand mit Trankwirkungen, neue Verzauberungen und das Quest-Kapitel „Fortschritt“.
Blockwelt.mod({ id: 'fortschritt', name: 'Fortschritt', version: '1.0', author: 'Blockwelt', description: 'Fähigkeiten, Endgame-Ausrüstung, Schild/Armbrust/Speer, Alchemie, Verzauberungen' }, api => {
  const T3 = api.THREE, toastK = {}, hint = (k, t) => { if (toastK[k]) return; toastK[k] = 1; toast(t); };
  const st = api.storage('fortschritt'), wk = () => 'w' + api.world.seed; let EF = {}, SET = null;
  // ======================= Fähigkeitenbaum =======================
  const TREES = [
    ['bergbau', 'Bergbau', '#c9a24a', [['tempo', 'Flinke Hacke', '+12 % Abbautempo je Stufe'], ['erzader', 'Erzader', '12 % Chance je Stufe auf doppelte Erzausbeute'], ['grubenlicht', 'Grubenlicht', 'Unter Tage siehst du je Stufe heller'], ['erzsinn', 'Erzsinn', 'Spürt Erze durch die Wände: alle 30 s (−5 s je Stufe) leuchten Erze in der Nähe kurz auf']]],
    ['kampf', 'Kampf', '#d0564a', [['klinge', 'Scharfe Klinge', '+10 % Nahkampfschaden je Stufe'], ['panzer', 'Eiserne Haut', '−6 % Schaden durch Gegner je Stufe'], ['aderlass', 'Aderlass', '8 % Chance je Stufe, bei einem Treffer 1 Herz zu heilen'], ['konter', 'Konter', 'Nach einem Schildblock: nächster Schlag +30 % je Stufe. Schaltet die Ausweichrolle frei (Taste X), je Stufe öfter']]],
    ['wildnis', 'Wildnis', '#5faa4a', [['laeufer', 'Läufer', '+5 % Laufgeschwindigkeit je Stufe'], ['sanftfall', 'Katzenpfoten', '−20 % Fallschaden je Stufe'], ['jaeger', 'Jäger', '25 % Chance je Stufe auf Extrabeute von Tieren, Begleiter +15 % Schaden je Stufe'], ['gruenhand', 'Grüner Daumen', 'Pflanzen in deiner Nähe wachsen schneller']]],
    ['handwerk', 'Handwerk', '#5a8ad8', [['sparsam', 'Sorgfalt', '10 % Chance je Stufe, keine Haltbarkeit zu verbrauchen'], ['gelehrt', 'Gelehrt', '+10 % Erfahrung je Stufe'], ['feinschmecker', 'Feinschmecker', '+1 Hunger je Stufe beim Essen, 10 % weniger Hunger je Stufe'], ['schmelzglueck', 'Schmelzglück', '10 % Chance je Stufe auf doppelte Ausbeute beim Schmelzen']]]];
  const MAXR = 3; let SK = { r: {}, bonus: 0, maxLv: 0 };
  const rank = k => SK.r[k] || 0, spent = () => Object.values(SK.r).reduce((a, b) => a + b, 0);
  const total = () => Math.floor(SK.maxLv / 2) + SK.bonus, free = () => total() - spent();
  const saveSK = () => st.set(wk() + ':sk', SK);
  api.on('worldStart', () => { SK = Object.assign({ r: {}, bonus: 0, maxLv: 0 }, st.get(wk() + ':sk', null) || {}); EF = {}; });
  let lvT = 0; api.on('tick', dt => { lvT -= dt; if (lvT > 0 || !Blockwelt.xp) return; lvT = 1; const L = Blockwelt.xp.level; if (L > SK.maxLv) { const before = total(); SK.maxLv = L; saveSK(); if (total() > before) toast('Neuer Fähigkeitspunkt! Öffne den Fähigkeitenbaum mit ' + KB.name('faehigkeiten')); } });
  api.key.add('faehigkeiten', 'Fähigkeitenbaum', 'KeyL', 'Spiel'); api.on('key', e => { if (api.key.is(e, 'faehigkeiten') && !gui && !chatOpen) { openGui('skills'); return false; } });
  api.ui.gui('skills', () => ({ html: `<div class="gp panel" style="width:min(760px,96vw)"><h3>Fähigkeitenbaum</h3><p class="hint">Alle 2 Erfahrungsstufen gibt es einen Punkt (Schmiedebücher geben 2 extra) (höchste Stufe: ${SK.maxLv}). Freie Punkte: <b style="color:#ffd84a">${free()}</b> von ${total()}</p>
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px">${TREES.map(([tk, tn, col, L]) => `<div style="background:#0003;border-top:4px solid ${col};padding:8px"><b style="color:${col}">${tn}</b>${L.map(([k, n, d]) => { const r = rank(k); return `<div style="margin:8px 0;padding:6px;background:#0002"><b>${n}</b> <span style="float:right">${'●'.repeat(r)}${'○'.repeat(MAXR - r)}</span><br><span class="hint" style="font-size:12px">${d}</span><br><button class="btn" style="width:100%;margin:4px 0 0;padding:4px;font-size:14px" data-act="skup" data-k="${k}" ${r < MAXR && free() > 0 ? '' : 'disabled'}>Lernen</button></div>`; }).join('')}</div>`).join('')}</div>
    <p class="hint" style="margin-top:8px">Neu verteilen kostet 5 Smaragde. <button class="btn" style="width:auto;display:inline-block;padding:4px 12px;font-size:14px" data-act="skreset" ${spent() ? '' : 'disabled'}>Zurücksetzen</button></p></div>` }),
    { skup: el => { const k = el.dataset.k; if (free() <= 0 || rank(k) >= MAXR) return; SK.r[k] = rank(k) + 1; saveSK(); sfx('pop', null, .8, 1.2); if (Blockwelt.quests) Blockwelt.quests.flag('skill'); renderGui(); },
      skreset: () => { const em = ITKEY.smaragd; if (player.gm !== 1) { if (count(em) < 5) { toast('Du brauchst 5 Smaragde'); return; } takeItems(em, 5); } SK.r = {}; saveSK(); toast('Fähigkeiten zurückgesetzt'); renderGui(); } });
  function count(id) { let n = 0; for (const s of player.inv) if (s && s.id === id) n += s.n; return n; }
  function takeItems(id, n) { for (let i = 0; i < 36 && n > 0; i++) { const s = player.inv[i]; if (s && s.id === id) { const k = Math.min(n, s.n); s.n -= k; n -= k; if (!s.n) player.inv[i] = null; } } updHotbar(); }
  // Wirkungen der Fähigkeiten
  const _bt = breakTime; breakTime = function (bid, s) { const r = _bt(bid, s); if (r && r.t && r.t !== Infinity && rank('tempo')) r.t /= 1 + .12 * rank('tempo'); return r; };
  const isOre = id => BD[id] && /erz/i.test(BD[id].name || '');
  api.on('blockDrops', ev => { const hs = held(); if (hs && hs.e && hs.e.autoschmelze && ev.drop && SMELT[ev.drop]) { ev.drop = SMELT[ev.drop]; particles(ev.x + .5, ev.y + .5, ev.z + .5, [1, .6, .2], 6, .3, 1); }
    if (isOre(ev.id) && ev.drop && Math.random() < .12 * rank('erzader')) { ev.n *= 2; particles(ev.x + .5, ev.y + .5, ev.z + .5, [1, .9, .3], 8, .3, 1.5); } });
  const _ud = useDurability; useDurability = function (s) { if (rank('sparsam') && Math.random() < .1 * rank('sparsam')) return; if (s && s.e && s.e.reparatur && s.d !== undefined && Math.random() < .3) { s.d = Math.min(IT[s.id].tool.dur, s.d + 1); return; } return _ud(s); };
  api.on('playerAttack', e => { e.dmg *= (1 + .1 * rank('klinge')) * (EF.staerke ? 1.4 : 1) * (SET === 'stern' ? 1.2 : 1); });
  api.on('playerHit', e => { const s = e.stack; let heal = 0; if (rank('aderlass') && Math.random() < .08 * rank('aderlass')) heal += 2; if (s && s.e && s.e.lebensraub && Math.random() < .5) heal += s.e.lebensraub * .5; if (heal) { player.hp = Math.min(20, player.hp + heal); updStats(); particles(player.p.x, player.p.y + 1.2, player.p.z, [1, .3, .3], 4, .3, 1); }
    if (SET === 'glut' && e.mob) e.mob.fireT = 4; });
  api.on('mobKill', e => { const C = MOBT[e.type]; if (!C || C.hostile || !rank('jaeger') || Math.random() > .25 * rank('jaeger') || !C.drops || !C.drops[0]) return; const m = e.mob; if (m) spawnDrop(C.drops[0][0], 1, m.p.x, m.p.y + .5, m.p.z); });
  api.on('ate', e => { const r = rank('feinschmecker'); if (r && e.it && !e.it.bad) { player.food = Math.min(20, player.food + r); updStats(); } });
  if (Blockwelt.xp) { const _add = Blockwelt.xp.add.bind(Blockwelt.xp); Blockwelt.xp.add = n => { if (n > 0) { n = n * (1 + .1 * rank('gelehrt')); n = repairWithXp(n); } return _add(n); }; }
  function repairWithXp(n) { const items = [held()].concat(Blockwelt.armor ? Blockwelt.armor.worn : []); for (const s of items) { if (!s || !s.e || !s.e.reparatur || s.d === undefined) continue; const max = (IT[s.id].tool && IT[s.id].tool.dur) || IT[s.id].dur; if (!max || s.d >= max) continue; const use = Math.min(n, Math.ceil((max - s.d) / 2)); s.d = Math.min(max, s.d + use * 2); n -= use; if (n <= 0) break; } updHotbar(); return Math.max(0, n); }

  // ---------- weitere Talente ----------
  window.BW_SMELTBONUS = () => .1 * rank('schmelzglueck');
  let erzT = 5, exhLast = 0, konterT = 0, rollCd = 0, gT = 0;
  api.on('tick', dt => { const p = player; if (!p.alive) return;
    // Erzsinn
    const er = rank('erzsinn'); if (er) { erzT -= dt; if (erzT <= 0) { erzT = 30 - 5 * er; const R = 4 + 2 * er, fx = Math.floor(p.p.x), fy = Math.floor(p.p.y), fz = Math.floor(p.p.z); let n = 0;
        for (let dx = -R; dx <= R; dx++) for (let dy = -R; dy <= R; dy++) for (let dz = -R; dz <= R; dz++) { const b = getB(fx + dx, fy + dy, fz + dz); if (b && isOre(b)) { n++; for (let k = 0; k < 3; k++) setTimeout(() => particles(fx + dx + .5, fy + dy + .5, fz + dz + .5, [1, .9, .3], 3, .2, .3, 0), k * 500); } }
        if (n) toast('Erzsinn: ' + n + ' Erzblöcke in der Nähe'); } }
    // weniger Hunger (Feinschmecker): einen Teil des Verbrauchs zurückgeben
    const fr = rank('feinschmecker'); if (fr && p.exh > exhLast) p.exh -= (p.exh - exhLast) * .1 * fr; exhLast = p.exh;
    // Grüner Daumen
    const gr = rank('gruenhand'); if (gr && Blockwelt.farm && !NET.client) { gT -= dt; if (gT <= 0) { gT = 6 - gr; for (let i = 0; i < gr * 2; i++) { const x = Math.floor(p.p.x) + Math.floor(Math.random() * 11) - 5, z = Math.floor(p.p.z) + Math.floor(Math.random() * 11) - 5; for (let dy = -2; dy <= 2; dy++) { const y = Math.floor(p.p.y) + dy, b = getB(x, y, z); if (Blockwelt.farm.crops[b] || (BD[b] && BD[b].grow)) { if (BD[b] && BD[b].grow && !Blockwelt.farm.crops[b]) { if (Math.random() < .2) BD[b].grow(x, y, z); } else Blockwelt.farm.grow(x, y, z); particles(x + .5, y + .6, z + .5, [.4, 1, .4], 3, .3, .5); break; } } } } }
    konterT -= dt; rollCd -= dt; if (p.rollT > 0) p.rollT -= dt;
  });
  // Ausweichrolle (Taste X, mit dem Talent „Konter“)
  api.key.add('ausweichen', 'Ausweichrolle (Talent Konter)', 'KeyX', 'Bewegung');
  api.on('key', e => { if (gui || chatOpen || !api.key.is(e, 'ausweichen')) return; const p = player; if (!rank('konter')) { toast('Die Ausweichrolle schaltest du mit dem Talent „Konter“ frei (Fähigkeitenbaum, ' + KB.name('faehigkeiten') + ')'); return false; }
    if (rollCd > 0 || !p.onGround || p.flying || !(p.gm === 0 || p.gm === 2) || !p.alive) return false; const f = new T3.Vector3(p.v.x, 0, p.v.z); if (f.lengthSq() < .2) f.set(-Math.sin(p.yaw), 0, -Math.cos(p.yaw)); f.normalize();
    p.v.x = f.x * 11; p.v.z = f.z * 11; p.v.y = 3; p.rollT = .35; rollCd = 3 - .5 * rank('konter'); sfx('swing', null, .6, .7); return false; });
  api.on('playerDamage', ev => { if (player.rollT > 0 && ev.type === 'mob') ev.n = 0; });
  api.on('playerAttack', e => { if (konterT > 0) { e.dmg *= 1 + .3 * rank('konter'); konterT = 0; particles(player.p.x, player.p.y + 1.4, player.p.z, [1, .9, .4], 6, .3, 1); } });
  window.BW_KONTER = () => { if (rank('konter')) konterT = 2; };
  // ======================= Endgame-Ausrüstung =======================
  const ingot = c => (g, d) => { d.poly(g, [[4, 20], [12, 12], [28, 12], [20, 20]], c, true, 470); d.poly(g, [[4, 20], [20, 20], [20, 26], [4, 26]], c.map(v => v * .75), true, 471); d.poly(g, [[20, 20], [28, 12], [28, 18], [20, 26]], c.map(v => v * .6), true, 472); };
  api.itemDef({ id: 450, key: 'glutstahlbarren', name: 'Glutstahlbarren', price: [0, 60], icon: ingot([235, 110, 50]) });
  api.itemDef({ id: 451, key: 'leerenmetall', name: 'Leerenmetall', price: [0, 150], icon: ingot([120, 80, 170]) });
  api.itemDef({ id: 452, key: 'sternenfragment', name: 'Sternenfragment', price: [0, 400], icon: (g, d) => { d.poly(g, [[16, 3], [20, 12], [29, 13], [22, 19], [24, 28], [16, 23], [8, 28], [10, 19], [3, 13], [12, 12]], [255, 235, 140], true, 473); d.blob(g, 16, 16, 4, 4, [255, 255, 230], 474); } });
  api.recipe(['EGE', 'EME', 'EGE'], { E: 'eisenbarren', G: 'glutstab', M: 'magmacreme' }, 'glutstahlbarren', 4);
  api.recipe(['PGP', 'GDG', 'PGP'], { P: 'enderperle', G: 'glutstahlbarren', D: 'diamant' }, 'leerenmetall', 2);
  api.recipe(['W'], { W: 'weltenstern' }, 'sternenfragment', 9);
  if (ITKEY.glutkern_splitter) api.recipe(['SES', 'EGE', 'SES'], { S: 'glutkern_splitter', E: 'eisenbarren', G: 'glutstab' }, 'glutstahlbarren', 6);
  if (ITKEY.leerensplitter) api.recipe(['LGL', 'GPG', 'LGL'], { L: 'leerensplitter', G: 'glutstahlbarren', P: 'enderperle' }, 'leerenmetall', 3);
  const GEAR = [['glut', 'Glutstahl', 'glutstahlbarren', [235, 110, 50], 5, 10, 2400, 10, [3, 8, 6, 3], 60],
    ['leere', 'Leeren', 'leerenmetall', [130, 85, 185], 6, 13, 3600, 12, [4, 9, 7, 4], 90],
    ['stern', 'Sternen', 'sternenfragment', [255, 225, 120], 7, 17, 6000, 15, [5, 10, 8, 5], 150]];
  const TPAT = { pick: ['XXX', ' S ', ' S '], sword: ['X', 'X', 'S'], axe: ['XX', 'XS', ' S'], shovel: ['X', 'S', 'S'] }, TN = { pick: 'spitzhacke', sword: 'schwert', axe: 'axt', shovel: 'schaufel' };
  const ASH = [[[6, 6], [26, 6], [26, 18], [22, 18], [22, 11], [10, 11], [10, 18], [6, 18]], [[4, 6], [11, 6], [13, 9], [19, 9], [21, 6], [28, 6], [28, 14], [24, 14], [24, 28], [8, 28], [8, 14], [4, 14]], [[7, 5], [25, 5], [25, 28], [19, 28], [17, 13], [15, 13], [13, 28], [7, 28]], [[6, 12], [13, 12], [13, 22], [15, 26], [15, 28], [4, 28], [4, 24], [6, 22]], [[19, 12], [26, 12], [26, 22], [28, 24], [28, 28], [17, 28], [17, 26], [19, 22]]];
  const APAT = [['XXX', 'X X'], ['X X', 'XXX', 'XXX'], ['XXX', 'X X', 'X X'], ['X X', 'X X']], ANM = ['helm', 'brustpanzer', 'hose', 'stiefel'];
  const SETS = {}; let nid = 460;
  for (const [mk, mn, mat, col, tier, speed, dur, sdmg, pts, price] of GEAR) {
    for (const type of ['pick', 'sword', 'axe', 'shovel']) { const nm = mn + TN[type]; const id = api.itemDef({ id: nid++, key: keyOf(nm), name: nm, stack: 1, price: [0, price * 2], tool: { type, tier, speed, dur, dmg: type === 'sword' ? sdmg : type === 'axe' ? sdmg - 2 : Math.round(sdmg / 2) }, icon: g => tools[type](g, col) }); api.recipe(TPAT[type], { X: mat, S: 'stock' }, id); }
    SETS[mk] = []; ANM.forEach((an, si) => { const nm = mn + an; const id = api.itemDef({ id: nid++, key: keyOf(nm), name: nm, stack: 1, price: [0, price * 3], extra: { armor: { slot: si, pts: pts[si] }, dur: [11, 16, 15, 13][si] * (dur / 60) }, icon: (g, d) => { if (si === 3) { d.poly(g, ASH[3], col, true, 480 + si); d.poly(g, ASH[4], col, true, 481 + si); } else d.poly(g, ASH[si], col, true, 480 + si); } });
      if (Blockwelt.armor) Blockwelt.armor.ARM[id] = { slot: si, pts: pts[si] }; SETS[mk].push(id); api.recipe(APAT[si], { X: mat }, id); }); }
  const SETNAME = { glut: 'Glutstahl: Feuer- und Lavaschutz, Angreifer brennen', leere: 'Leeren: kein Fallschaden, 20 % Ausweichen', stern: 'Sternen: Regeneration und +20 % Schaden' };
  let setT = 0, regT = 0; api.on('tick', dt => { setT -= dt; if (setT <= 0) { setT = .5; const w = Blockwelt.armor ? Blockwelt.armor.worn : []; const ns = Object.keys(SETS).find(k => SETS[k].every((id, i) => w[i] && w[i].id === id)) || null; if (ns !== SET) { SET = ns; if (ns) { toast('Setbonus – ' + SETNAME[ns]); if (Blockwelt.quests) Blockwelt.quests.flag('set_' + ns); } } }
    if (SET === 'stern' && player.alive && player.hp < 20) { regT += dt; if (regT > 3) { regT = 0; player.hp = Math.min(20, player.hp + 1); updStats(); } } });
  // ======================= Schild, Armbrust, Wurfspeer =======================
  const PL = ITKEY.eichenholzbretter || ITKEY.eichenbretter || ITKEY.bretter || 5;
  const SHIELD = api.itemDef({ id: 453, key: 'schild', name: 'Schild', stack: 1, price: [40, 8], tool: { type: 'shield', tier: 0, speed: 1, dur: 336, dmg: 1 }, icon: (g, d) => { d.poly(g, [[6, 5], [26, 5], [26, 17], [16, 29], [6, 17]], [150, 105, 60], true, 490); d.poly(g, [[14, 5], [18, 5], [18, 26], [16, 29], [14, 26]], [200, 200, 205], true, 491); } });
  api.recipe(['PEP', 'PPP', ' P '], { P: PL, E: 'eisenbarren' }, SHIELD);
  const CROSS = api.itemDef({ id: 454, key: 'armbrust', name: 'Armbrust', stack: 1, price: [60, 10], tool: { type: 'crossbow', tier: 0, speed: 1, dur: 465, dmg: 1 }, icon: (g, d) => { d.oline(g, 8, 26, 24, 8, 3, [120, 80, 45]); d.oline(g, 6, 10, 22, 26, 2, [90, 90, 95]); g.strokeStyle = '#ddd'; g.lineWidth = 1; g.beginPath(); g.moveTo(6, 10); g.lineTo(15, 17); g.lineTo(22, 26); g.stroke(); } });
  api.recipe(['SES', 'FHF', ' S '], { S: 'stock', E: 'eisenbarren', F: 'faden', H: PL }, CROSS);
  const SPEAR = api.itemDef({ id: 455, key: 'wurfspeer', name: 'Wurfspeer', stack: 1, price: [30, 6], tool: { type: 'spear', tier: 0, speed: 1, dur: 250, dmg: 7 }, icon: (g, d) => { d.oline(g, 5, 28, 23, 10, 2, [140, 100, 60]); d.poly(g, [[22, 6], [28, 4], [26, 10], [22, 11]], [210, 210, 220], true, 492); } });
  api.recipe(['  F', ' S ', 'S  '], { F: 'feuerstein', S: 'stock' }, SPEAR);
  const shieldSlot = () => { for (let i = 0; i < 9; i++) { const s = player.inv[i]; if (s && s.id === SHIELD) return s; } return null; };
  api.on('playerDamage', ev => { if (ev.n <= 0) return;
    const shBlock = player.sneak || (rmb && held() && held().id === SHIELD); if (ev.type === 'mob' && shBlock) { const sh = shieldSlot(); if (sh) { let front = true; if (ev.from) { const f = new T3.Vector3(-Math.sin(player.yaw), 0, -Math.cos(player.yaw)); const d = new T3.Vector3(ev.from.x - player.p.x, 0, ev.from.z - player.p.z).normalize(); front = f.dot(d) > .2; } if (front) { ev.n *= .2; useDurability(sh); updHotbar(); sfx('thunk', null, 1, .7); if (window.BW_KONTER) BW_KONTER(); if (Blockwelt.quests) Blockwelt.quests.flag('block'); } } }
    if (ev.type === 'mob') ev.n *= 1 - .06 * rank('panzer');
    if (ev.type === 'fall') { ev.n *= Math.max(0, 1 - .2 * rank('sanftfall')); if (SET === 'leere') ev.n = 0; }
    if ((ev.type === 'fire' || ev.type === 'lava') && (EF.feuerschutz || SET === 'glut')) ev.n = 0;
    if (ev.type === 'drown' && EF.wasseratmung) ev.n = 0;
    if (SET === 'leere' && ev.type === 'mob' && Math.random() < .2) { ev.n = 0; particles(player.p.x, player.p.y + 1, player.p.z, [.6, .4, .9], 8, .4, 1.5); }
    ev.n = Math.round(ev.n * 10) / 10; });
  api.on('tick', () => { const s = held(); if (s && s.id === SHIELD) hint('schild', 'Schild: Rechte Maustaste halten oder schleichen blockt Angriffe von vorn (beim Schleichen wirkt er aus jedem Schnellleisten-Platz)'); });
  // Armbrust: erster Rechtsklick lädt (1,2 s), der nächste schießt
  let loadT = 0, loadSlot = -1; const spears = [];
  api.on('useItem', e => { const s = held(); if (!s) return;
    if (s.id === CROSS) { if (s.loaded) { s.loaded = false; const multi = s.e && s.e.mehrfachschuss; for (const off of multi ? [-.12, 0, .12] : [0]) { const d = fwd(); d.applyAxisAngle(new T3.Vector3(0, 1, 0), off); const a = new Arrow(eye().addScaledVector(d, .4), d.multiplyScalar(46), player); a.power = 1.5; if (off) a.noPickup = true; arrows.push(a); } sfx('bow', null, 1, .7); useDurability(s); updHotbar(); return false; }
      if (loadT > 0) return false; const arrowId = ITKEY.pfeil || 127; if (player.gm !== 1 && count(arrowId) < 1) { toast('Keine Pfeile zum Laden'); return false; } loadT = 1.2; loadSlot = player.sel; sfx('dig', null, .6, .7, 'wood'); return false; }
    if (s.id === SPEAR) { const d = fwd(); const a = new Arrow(eye().addScaledVector(d, .5), d.multiplyScalar(30), player); a.power = 1.35; a.noPickup = true; arrows.push(a); const ret = s.e && s.e.rueckkehr; spears.push({ a, s: { id: s.id, n: 1, d: s.d, e: s.e }, slot: player.sel, ret, last: a.p.clone() }); useDurability(s); player.inv[player.sel] = null; updHotbar(); heldUpdate(); sfx('bow', null, .8, .6); return false; } });
  api.on('tick', dt => { if (loadT > 0) { if (player.sel !== loadSlot || !held() || held().id !== CROSS) loadT = 0; else { loadT -= dt; if (loadT <= 0) { const s = held(); if (player.gm !== 1) takeItems(ITKEY.pfeil || 127, 1); s.loaded = true; sfx('thunk', null, .8, 1.4); toast('Armbrust geladen'); } } }
    for (let i = spears.length - 1; i >= 0; i--) { const sp = spears[i], alive = arrows.includes(sp.a); if (alive && !sp.a.stuck) { sp.last.copy(sp.a.p); continue; } if (alive) sp.a.kill();
      if (sp.s.d !== undefined && sp.s.d <= 0) { spears.splice(i, 1); continue; } if (sp.ret) { if (!player.inv[sp.slot]) player.inv[sp.slot] = sp.s; else if (!addItem(sp.s.id, 1, sp.s.d, sp.s.e)) spawnDrop(sp.s.id, 1, player.p.x, player.p.y + 1, player.p.z, sp.s.d, sp.s.e); updHotbar(); heldUpdate(); sfx('pop', null, .6, 1.4); } else spawnDrop(sp.s.id, 1, sp.last.x, sp.last.y + .3, sp.last.z, sp.s.d, sp.s.e); spears.splice(i, 1); } });
  // ======================= Alchemie =======================
  const potIcon = c => (g, d) => { d.blob(g, 16, 21, 9, 8, c, 493, [.25, c.map(v => Math.min(255, v + 60))]); g.fillStyle = '#cfe6f0'; g.fillRect(13, 6, 6, 8); g.fillStyle = '#8a5a30'; g.fillRect(13, 4, 6, 3); };
  const FLASK = api.itemDef({ id: 456, key: 'glasflasche', name: 'Glasflasche', price: [2, 0], icon: potIcon([200, 225, 235]) });
  const WATER = api.itemDef({ id: 457, key: 'wasserflasche', name: 'Wasserflasche', stack: 16, price: [3, 1], icon: potIcon([60, 110, 230]) });
  api.recipe(['G G', ' G '], { G: 'glas' }, FLASK, 3);
  const POTS = [ // key, name, farbe, wirkung, sekunden, zutaten
    ['heiltrank', 'Heiltrank', [230, 50, 70], 'heilung', 0, [['melonenscheibe', 1], ['goldbarren', 1]]],
    ['regenerationstrank', 'Regenerationstrank', [240, 120, 190], 'regeneration', 45, [['kirschbluete', 2], ['glimmstaub', 1]]],
    ['staerketrank', 'Stärketrank', [150, 40, 40], 'staerke', 180, [['glutstab', 1]]],
    ['schnelligkeitstrank', 'Schnelligkeitstrank', [130, 200, 240], 'schnelligkeit', 180, [['feder', 2], ['glimmstaub', 1]]],
    ['sprungtrank', 'Sprungtrank', [120, 230, 90], 'sprung', 180, [['schleimball', 1]]],
    ['nachtsichttrank', 'Nachtsichttrank', [40, 40, 170], 'nachtsicht', 240, [['karotte', 1], ['goldbarren', 1]]],
    ['feuerschutztrank', 'Feuerschutztrank', [240, 150, 50], 'feuerschutz', 240, [['magmacreme', 1]]],
    ['wasseratmungstrank', 'Wasseratmungstrank', [50, 160, 170], 'wasseratmung', 240, [['roher_fisch', 1], ['schuppe', 1]]]];
  const POTS_EXTRA = [];
  const POT = {}; POTS.forEach(([k, n, c, w, sec, ing], i) => { const id = api.itemDef({ id: 500 + i, key: k, name: n, stack: 1, price: [0, 25 + i * 5], icon: potIcon(c) }); POT[id] = { w, sec, n, c, ing, k }; });
  const EFN = { regeneration: 'Regeneration', staerke: 'Stärke', schnelligkeit: 'Schnelligkeit', sprung: 'Sprungkraft', nachtsicht: 'Nachtsicht', feuerschutz: 'Feuerschutz', wasseratmung: 'Wasseratmung' };
  window.BW_EFFECT = (w, sec) => { EF[w] = Math.max(EF[w] || 0, sec); };
  // Wasserflasche: mit Glasflasche auf Wasser schauen und benutzen
  api.on('useItem', () => { const s = held(); if (!s) return;
    if (s.id === FLASK) { const d = fwd(), e0 = eye(); for (let t = .5; t < 4.5; t += .25) { const p = e0.clone().addScaledVector(d, t); const b = getB(Math.floor(p.x), Math.floor(p.y), Math.floor(p.z)); if (b && b !== 22 && BD[b].solid) break; if (inWater(p.x, p.y, p.z)) { consumeHeld(); giveItem(WATER, 1); sfx('splash', null, .5, 1.5); return false; } } toast('Schau auf Wasser, um die Flasche zu füllen'); return false; }
    const P = POT[s.id]; if (!P) return; if (P.w === 'heilung') { player.hp = Math.min(20, player.hp + 8); updStats(); } else EF[P.w] = Math.max(EF[P.w] || 0, P.sec);
    sfx('burp', null, .6, 1.3); particles(player.p.x, player.p.y + 1.2, player.p.z, P.c.map(v => v / 255), 12, .4, 1.5); if (player.gm !== 1) { player.inv[player.sel] = { id: FLASK, n: 1 }; updHotbar(); heldUpdate(); } toast(P.n + ' getrunken'); if (Blockwelt.quests) Blockwelt.quests.flag('trank'); return false; });

  // ---------- Gift: Wurftrank und Giftpfeile ----------
  const GIFTW = api.itemDef({ id: 508, key: 'gift_wurftrank', name: 'Gift-Wurftrank', stack: 8, price: [0, 30], icon: (g, d) => { potIcon([90, 160, 40])(g, d); g.fillStyle = '#ddd'; g.fillRect(9, 12, 3, 3); } });
  const GIFTP = api.itemDef({ id: 509, key: 'giftpfeil', name: 'Giftpfeil', stack: 64, price: [0, 2], icon: (g, d) => { d.oline(g, 6, 26, 24, 8, 2, [140, 110, 70]); d.poly(g, [[22, 5], [28, 4], [27, 10], [23, 10]], [110, 200, 60], true, 509); } });
  if (ITKEY.pfeil) api.recipe(['PPP', 'PGP', 'PPP'], { P: 'pfeil', G: 'gift_wurftrank' }, 'giftpfeil', 8);
  POTS_EXTRA.push(['gift_wurftrank', [['sporen', 2], ['spinnenauge', 1]], 'Gift-Wurftrank', [90, 160, 40]]);
  const throws = []; api.on('useItem', () => { const s = held(); if (!s || s.id !== GIFTW) return; const d = fwd(); const a = new Arrow(eye().addScaledVector(d, .5), d.multiplyScalar(18), player); a.power = .1; a.noPickup = true; arrows.push(a); throws.push({ a, last: a.p.clone() }); consumeHeld(); sfx('bow', null, .5, 1.3); return false; });
  function cloud(x, y, z) { particles(x, y + .5, z, [.4, .8, .3], 30, 1.5, 1.5); sfx('glass', { x, y, z }, .8); for (const m of mobs) if (!m.dead && m.p.distanceTo(new T3.Vector3(x, y, z)) < 3.5) m.poisonT = 6; if (NET.active) { } }
  let poT = 0; api.on('tick', dt => { for (let i = throws.length - 1; i >= 0; i--) { const t = throws[i], alive = arrows.includes(t.a); if (alive && !t.a.stuck) { t.last.copy(t.a.p); continue; } if (alive) t.a.kill(); cloud(t.last.x, t.last.y, t.last.z); throws.splice(i, 1); }
    poT -= dt; if (poT > 0 || NET.client) return; poT = 1; for (const m of mobs) if (m.poisonT > 0 && !m.dead) { m.poisonT -= 1; if (m.hp > 1) { m.byPlayer = true; m.damage(1, null); } particles(m.p.x, m.p.y + 1, m.p.z, [.4, .8, .3], 4, .3, .6); } });
  // Braustand
  const BREW = ITKEY.braustand; if (BREW && BD[BREW]) BD[BREW].use = 'mod';
  api.on('interact', e => { if (e.id === BREW) { openGui('brauen'); return false; } });
  // Rezepte: alle Tränke plus Wurftränke. Unbekannte Rezepte entdeckt man durch Ausprobieren; bekannte stehen im Rezeptbuch (J).
  const BREWS = Object.entries(POT).map(([id, P]) => ({ id: +id, n: P.n, ing: P.ing, sec: P.sec, k: P.k })).concat(POTS_EXTRA.map(([k, ing, n]) => ({ id: ITKEY[k], n, ing, k })));
  let KNOWN = new Set(); try { KNOWN = new Set(JSON.parse(localStorage.getItem('bw-brau') || '[]')); } catch (e) { }
  const jeiAdd = b => { if (b._jei || !api.recipes || !BREW) return; b._jei = 1; api.recipes.push({ type: 'Braustand', station: BREW, in: [[WATER, 1]].concat(b.ing.filter(([k]) => ITKEY[k]).map(([k, n]) => [ITKEY[k], n])), out: [[b.id, 1]], note: 'am Braustand entdeckt' }); };
  BREWS.forEach(b => { if (KNOWN.has(b.k)) jeiAdd(b); });
  const discover = b => { if (KNOWN.has(b.k)) return; KNOWN.add(b.k); try { localStorage.setItem('bw-brau', JSON.stringify([...KNOWN])); } catch (e) { } jeiAdd(b); toast('Neues Rezept entdeckt: ' + b.n + ' – steht jetzt im Rezeptbuch'); };
  const hasIng = b => b.ing.every(([k, n]) => ITKEY[k] && count(ITKEY[k]) >= n);
  function brew(b) { if (player.gm !== 1) { if (count(WATER) < 1 || !hasIng(b)) return false; takeItems(WATER, 1); for (const [k, n] of b.ing) takeItems(ITKEY[k], n); } giveItem(b.id, 1); sfx('splash', null, .6, 1.8); discover(b); if (Blockwelt.quests) Blockwelt.quests.flag('gebraut'); return true; }
  api.ui.gui('brauen', () => ({ html: `<div class="gp panel" style="width:min(600px,96vw)"><h3>Braustand</h3><p class="hint">Wasserflasche + Zutaten = Trank. Unbekannte Rezepte findest du durch <b>Ausprobieren</b>: Der Braustand versucht es mit den Zutaten in deinem Rucksack. Wasserflaschen: mit einer Glasflasche auf Wasser schauen (Glasflaschen: 3 Glas in V-Form). Du hast ${count(WATER)} Wasserflasche(n) · ${KNOWN.size} von ${BREWS.length} Rezepten bekannt.</p>
    <button class="btn go" style="margin:4px 0 8px" data-act="tryb">🧪 Ausprobieren</button>
    ${BREWS.map(b => { const known = KNOWN.has(b.k); const ok = (count(WATER) >= 1 && hasIng(b)) || player.gm === 1; return `<div style="display:flex;align-items:center;gap:10px;margin:5px 0;padding:5px;background:#0002"><img src="${ICONURL[b.id]}" width="32" height="32" alt="" style="${known ? '' : 'filter:brightness(.2)'}"><div style="flex:1"><b>${known ? esc(b.n) : '???'}</b><br><span class="hint" style="font-size:12px">${known ? 'Wasserflasche + ' + b.ing.map(([k, n]) => n + '× ' + (ITKEY[k] ? esc(IT[ITKEY[k]].name) : k)).join(' + ') + (b.sec ? ' · ' + Math.round(b.sec / 60 * 10) / 10 + ' min' : '') : 'noch unbekannt'}</span></div>${known ? `<button class="btn" style="width:auto;flex:none;padding:6px 14px;font-size:15px" data-act="brew" data-k="${b.k}" ${ok ? '' : 'disabled'}>Brauen</button>` : ''}</div>`; }).join('')}</div>` }),
    { brew: el => { const b = BREWS.find(q => q.k === el.dataset.k); if (b && brew(b)) toast(b.n + ' gebraut'); renderGui(); },
      tryb: () => { if (count(WATER) < 1 && player.gm !== 1) { toast('Du brauchst eine Wasserflasche'); return; } const b = BREWS.find(q => !KNOWN.has(q.k) && hasIng(q)) || BREWS.find(q => hasIng(q)); if (!b) { toast('Es blubbert nur – mit diesen Zutaten passiert nichts. Sammle Zutaten aus Dungeons, Biomen und vom Nether.'); sfx('splash', null, .4, .7); return; } brew(b); toast(b.n + ' ist entstanden!'); renderGui(); } });
  // Wirkungen
  const efBox = document.createElement('div'); efBox.style.cssText = 'position:absolute;right:10px;bottom:120px;display:flex;flex-direction:column;gap:3px;pointer-events:none;font-size:13px;text-align:right;color:#fff;text-shadow:1px 1px 0 #000'; document.getElementById('hud').appendChild(efBox);
  let efT = 0, rgT = 0; api.on('tick', dt => { for (const k in EF) { EF[k] -= dt; if (EF[k] <= 0) { delete EF[k]; toast(EFN[k] + ' lässt nach'); } }
    const boots = Blockwelt.armor && Blockwelt.armor.worn[3]; const bs = boots && boots.e && boots.e.schnelligkeit || 0;
    player.spMul = (1 + .05 * rank('laeufer')) * (EF.schnelligkeit ? 1.3 : 1) * (1 + .08 * bs); player.jumpMul = EF.sprung ? 1.3 : 1;
    if (EF.wasseratmung) player.air = 10; if (EF.regeneration && player.alive && player.hp < 20) { rgT += dt; if (rgT > 2.5) { rgT = 0; player.hp = Math.min(20, player.hp + 1); updStats(); } }
    efT -= dt; if (efT > 0) return; efT = .5; efBox.innerHTML = Object.entries(EF).map(([k, t]) => `<div style="background:#0006;padding:2px 6px">${EFN[k]} · ${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}</div>`).join('') + (SET ? `<div style="background:#0006;padding:2px 6px;color:#ffd84a">Setbonus ${SETNAME[SET].split(':')[0]}</div>` : ''); });
  const _sky = updateSky; updateSky = function () { _sky.apply(this, arguments); let m = UNI.uMin.value; if (EF.nachtsicht) m = Math.max(m, .75); const g = rank('grubenlicht'); if (g && player.p.y < 45 && (typeof dimKind !== 'function' || dimKind(player.p.x) === 'overworld')) m = Math.max(m, .045 + .09 * g); UNI.uMin.value = m; };
  api.on('death', () => { EF = {}; });
  // ======================= Neue Verzauberungen =======================
  const E = Blockwelt.ench && Blockwelt.ench.ENCH; if (E) { Object.assign(E, {
      lebensraub: { n: 'Lebensraub', max: 3, on: ['sword', 'axe', 'spear'] }, mehrfachschuss: { n: 'Mehrfachschuss', max: 1, on: ['crossbow'] }, rueckkehr: { n: 'Rückkehr', max: 1, on: ['spear'] },
      schnelligkeit: { n: 'Schnelligkeit', max: 3, on: ['armor3'] }, reparatur: { n: 'Reparatur', max: 1, on: ['pick', 'shovel', 'axe', 'hoe', 'sword', 'bow', 'crossbow', 'spear', 'shield', 'armor0', 'armor1', 'armor2', 'armor3'] },
      autoschmelze: { n: 'Autoschmelze', max: 1, on: ['pick'], ex: 'behutsamkeit' }, kettenblitz: { n: 'Kettenblitz', max: 2, on: ['sword', 'axe', 'spear'] }, magnet: { n: 'Magnet', max: 1, on: ['pick', 'axe', 'shovel', 'sword', 'hoe'] } });
    for (const t of ['crossbow', 'spear', 'shield']) if (!E.haltbarkeit.on.includes(t)) E.haltbarkeit.on.push(t); if (!E.schaerfe.on.includes('spear')) E.schaerfe.on.push('spear'); }

  // Kettenblitz springt auf nahe Gegner über, Magnet zieht Beute heran
  api.on('playerHit', e => { const s = e.stack, m = e.mob; const L = s && s.e && s.e.kettenblitz; if (!L || !m || Math.random() > .25 * L) return; let n = 0; for (const o of mobs) { if (o === m || o.dead || !o.C.hostile || o.p.distanceTo(m.p) > 5 || n >= 2) continue; n++; o.byPlayer = true; o.damage(3 * L, m.p.clone()); const a = m.p.clone(), b = o.p.clone(); for (let t = 0; t <= 1; t += .1) particles(a.x + (b.x - a.x) * t, a.y + 1 + (b.y - a.y) * t + (Math.random() - .5) * .3, a.z + (b.z - a.z) * t, [.7, .85, 1], 1, .05, .2, 0); } if (n) sfx('donner', m.p, .25, 2); });
  api.on('tick', dt => { const s = held(); if (!s || !s.e || !s.e.magnet || !player.alive) return; for (const d of drops) { const dist = d.p.distanceTo(player.p); if (dist < 8 && dist > 1 && d.age > .4) { const v = player.p.clone().sub(d.p).normalize().multiplyScalar(dt * 8); d.p.add(v); } } });
  // Schmiedebuch (Glutschmiede): 2 Fähigkeitspunkte
  const SBUCH = api.itemDef({ id: 458, key: 'schmiedebuch', name: 'Schmiedebuch', stack: 1, price: [0, 120], icon: (g, d) => { d.poly(g, [[6, 6], [24, 5], [26, 26], [8, 27]], [160, 60, 30], true, 494); g.fillStyle = '#ffb040'; g.fillRect(22, 7, 3, 18); g.fillRect(11, 12, 8, 3); } });
  api.on('useItem', () => { const s = held(); if (!s || s.id !== SBUCH) return; SK.bonus += 2; saveSK(); consumeHeld(); toast('Das Wissen der Schmiede: +2 Fähigkeitspunkte'); sfx('sleep', null, .5, 1.4); return false; });
  // ======================= Befehl & Quests =======================
  api.command({ name: 'wirkung', aliases: ['effect'], usage: '<wirkung> [sekunden]', desc: 'Trankwirkung geben (Cheat)', cheat: true, complete: () => Object.keys(EFN), run(a, ctx) { const k = (a[0] || '').toLowerCase(); if (!EFN[k]) throw new Error('Wirkungen: ' + Object.keys(EFN).join(', ')); EF[k] = num(a[1], 60); ctx.out(EFN[k] + ' für ' + EF[k] + ' s'); } });
  api.command({ name: 'faehigkeiten', aliases: ['skills'], usage: '[punkte <n>]', desc: 'Fähigkeitenbaum öffnen / Punkte geben (Cheat)', run(a, ctx) { if (a[0] === 'punkte') { if (typeof cheatsOK === 'function' && !cheatsOK(ctx)) throw new Error('Braucht Cheats'); SK.bonus += Math.floor(num(a[1], 1)); saveSK(); ctx.out('Freie Punkte: ' + free()); return; } openGui('skills'); } });
  Blockwelt.fortschritt = { rank, free, total, BREWS, discover, get EF() { return EF; }, SETS, get set() { return SET; }, POT };
  if (Blockwelt.quests) { const Q = Blockwelt.quests, F = k => () => Q.flags[k] || 0; Q.chapter('fortschritt', 'Fortschritt', [
    { id: 'fs_skill', t: 'Erste Lektion', d: 'Lerne eine Fähigkeit im Fähigkeitenbaum (Taste L, änderbar in den Einstellungen).', val: ['Fähigkeiten gelernt', () => spent(), 1], r: [['@', 100]] },
    { id: 'fs_skill9', t: 'Vielseitig', d: 'Verteile 9 Fähigkeitspunkte.', val: ['Fähigkeiten gelernt', () => spent(), 9], r: [['@', 500]], deps: ['fs_skill'] },
    { id: 'fs_schild', t: 'Deckung!', d: 'Blocke einen Angriff mit dem Schild (Schleichen).', val: ['Geblockt', F('block'), 1], r: [['@', 100]] },
    { id: 'fs_armbrust', t: 'Bolzenschütze', d: 'Stelle eine Armbrust her.', have: [['armbrust', 1]], r: [['@', 120]] },
    { id: 'fs_speer', t: 'Speerwerfer', d: 'Stelle einen Wurfspeer her.', have: [['wurfspeer', 1]], r: [['@', 80]] },
    { id: 'fs_brau', t: 'Alchemist', d: 'Braue einen Trank am Braustand.', val: ['Gebraut', F('gebraut'), 1], r: [['@', 150]] },
    { id: 'fs_trank', t: 'Zum Wohl', d: 'Trinke einen Trank.', val: ['Getrunken', F('trank'), 1], r: [['@', 80]], deps: ['fs_brau'] },
    { id: 'fs_glut', t: 'Glutstahl', d: 'Stelle Glutstahlbarren her (Eisen, Glutstäbe, Magmacreme).', have: [['glutstahlbarren', 1]], r: [['@', 200]] },
    { id: 'fs_glutset', t: 'Feuerfest', d: 'Trage die komplette Glutstahl-Rüstung.', val: ['Set', F('set_glut'), 1], r: [['@', 500]], deps: ['fs_glut'] },
    { id: 'fs_schmiede', t: 'Glutschmiede', d: 'Bezwinge den Schmiedeherrn in einer Glutschmiede im Nether.', have: [['glutsiegel', 1]], r: [['@', 600], ['schmiedebuch', 1]] },
    { id: 'fs_leere', t: 'Leerenmetall', d: 'Besorge Leerenmetall aus der Splitterabtei oder stelle es her.', have: [['leerenmetall', 1]], r: [['@', 400]] },
    { id: 'fs_abtei', t: 'Splitterabtei', d: 'Bezwinge den Splitterabt im End.', have: [['sternenfragment', 1]], r: [['@', 800]] },
    { id: 'fs_stern', t: 'Sternenglanz', d: 'Trage die komplette Sternen-Rüstung.', val: ['Set', F('set_stern'), 1], r: [['@', 2000], ['diamant', 5]], deps: ['fs_abtei'] } ], { section: 'Welt', world: 'normal', icon: 'glutstahlschwert' }); }
});
