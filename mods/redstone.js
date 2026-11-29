// Redstone: Staub (Leitung mit Signalstärke 15 → 0), Fackeln (Inverter), Hebel, Knopf, Druckplatte, Redstone-Block,
// Verstärker (Verzögerung 1–4), Lampe, Kolben, klebriger Kolben, Notenblock, Tageslichtsensor; Türen und Falltüren reagieren auf Signal.
// Feste IDs 1100–1113. Signal wird alle 0,1 s (ein Redstone-Tick) neu berechnet – nur beim Host bzw. im Einzelspiel.
Blockwelt.mod({ id: 'redstone', name: 'Redstone', version: '1.0', author: 'Blockwelt', description: 'Redstone-Schaltungen: Staub, Fackeln, Hebel, Verstärker, Lampen, Kolben, Notenblöcke' }, api => {
  const h = (x, y, s) => api.hash(x, y, s), P = 1 / 16;
  const WIRE = 1100, ORE = 1101, RBLOCK = 1102, TON = 1103, TOFF = 1104, LEVER = 1105, REP = 1106, LOFF = 1107, LON = 1108, PIST = 1109, STICKY = 1110, HEAD = 1111, NOTE = 1112, DAY = 1113;
  const BUTTON = 39, PLATE = 40;
  const D6 = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], FACE6 = [1, 0, 3, 2, 5, 4]; // Richtung → Seitenindex der Textur
  const D4 = [[0, 0, 1], [1, 0, 0], [0, 0, -1], [-1, 0, 0]]; // facing(): 0:+z 1:+x 2:-z 3:-x
  const opq = (x, y, z) => { const b = BD[getB(x, y, z)]; return !!(b && b.opaque && b.solid); };
  // ---------- Texturen ----------
  const dustT = [0, 1, 2, 3].map(k => api.texture('redstone_' + k, (x, y) => { const c = 16 - Math.abs(x - 15.5), d = 16 - Math.abs(y - 15.5); const on = (Math.abs(x - 15.5) < 4 || Math.abs(y - 15.5) < 4) && h(x, y, 401) > .18; if (!on) return [0, 0, 0, 0]; const v = [.35, .55, .78, 1][k]; return [255 * v * (.75 + h(x >> 1, y >> 1, 402) * .25), 20 * v, 10 * v]; }));
  const oreT = api.texture('redstone_erz', (x, y) => { const o = h(x >> 2, y >> 2, 403) < .2 && h(x, y, 404) > .3; if (o) return [220 + h(x, y, 405) * 35, 20, 15]; const n = .8 + h(x, y, 406) * .25; return [125 * n, 125 * n, 125 * n]; });
  const rbT = api.texture('redstoneblock', (x, y) => { const n = .75 + h(x >> 1, y >> 1, 407) * .3, e = x < 2 || y < 2 || x > 29 || y > 29; return e ? [120, 10, 5] : [200 * n, 25 * n, 15 * n]; });
  const torchBase = (() => { const t = T.torch, d = actx.getImageData((t % ATL) * TS, Math.floor(t / ATL) * TS, TS, TS).data; return (x, y) => { const i = (y * TS + x) * 4; return [d[i], d[i + 1], d[i + 2], d[i + 3]]; }; })();
  const tOnT = api.texture('rfackel_an', (x, y) => { const c = torchBase(x, y); if (!c[3]) return c; if (y < 16 && x >= 14 && x <= 17) return y < 14 ? [255, 120, 100] : [230, 30, 20]; return c; });
  const tOffT = api.texture('rfackel_aus', (x, y) => { const c = torchBase(x, y); if (!c[3]) return c; if (y < 16 && x >= 14 && x <= 17) return [90, 20, 15]; return c; });
  const lampT = [0, 1].map(on => api.texture('rlampe_' + on, (x, y) => { const e = x < 2 || y < 2 || x > 29 || y > 29 || (x % 10 === 0) || (y % 10 === 0); const n = h(x, y, 408 + on); if (e) return on ? [150, 100, 50] : [80, 55, 35]; return on ? [255, 220 + n * 30, 140 + n * 60] : [110 + n * 30, 70 + n * 20, 40]; }));
  const pSide = api.texture('kolben_seite', (x, y) => y < 8 ? [165 + h(x, y, 409) * 20, 130, 80] : [115 + h(x, y, 410) * 25, 115, 115]);
  const pFront = api.texture('kolben_vorne', (x, y) => { const e = x < 3 || y < 3 || x > 28 || y > 28; return e ? [140, 105, 60] : [175 + h(x >> 1, y >> 1, 411) * 20, 140, 85]; });
  const pSticky = api.texture('kolben_klebrig', (x, y) => { const e = x < 3 || y < 3 || x > 28 || y > 28; if (e) return [140, 105, 60]; const s = Math.hypot(x - 15.5, y - 15.5) < 10; return s ? [100 + h(x, y, 412) * 40, 190, 80] : [175, 140, 85]; });
  const pBack = api.texture('kolben_hinten', (x, y) => { const c = Math.hypot(x - 15.5, y - 15.5) < 6; return c ? [60, 60, 60] : [110 + h(x, y, 413) * 25, 110, 110]; });
  const pInner = api.texture('kolben_innen', (x, y) => { const c = Math.abs(x - 15.5) < 3 && Math.abs(y - 15.5) < 3; return c ? [170, 130, 80] : [70 + h(x, y, 414) * 20, 70, 70]; });
  const noteT = api.texture('notenblock', (x, y) => { const e = x < 2 || y < 2 || x > 29 || y > 29; if (e) return [70, 45, 30]; const note = (x > 11 && x < 15 && y > 8 && y < 22) || (Math.hypot(x - 10, y - 22) < 3.2) || (y > 8 && y < 11 && x > 11 && x < 21); return note ? [30, 20, 15] : [120 + h(x, y >> 2, 415) * 20, 80, 50]; });
  const dayT2 = api.texture('tageslicht', (x, y) => { const e = x < 2 || y < 2 || x > 29 || y > 29; if (e) return [140, 110, 70]; return (x + y) % 6 < 3 ? [230, 220, 200] : [90, 110, 150]; });
  const repT = api.texture('verstaerker', (x, y) => { const arrow = (Math.abs(x - 15.5) < 1.5 && y > 4 && y < 28) || (y < 12 && Math.abs(x - 15.5) < (12 - y) && y > 4); const n = .85 + h(x, y, 416) * .15; return arrow ? [150, 30, 20] : [160 * n, 160 * n, 160 * n]; });
  const stoneT = BD[3].tex[0], plankT = BD[8].tex[0], cobT = BD[4].tex[0];
  const all = t => Array(6).fill(t);
  const icn = fn => api.iconOf(fn);
  // ---------- Blöcke ----------
  const dustIcon = icn((g, d) => { for (let i = 0; i < 26; i++) { const x = 6 + h(i, 1, 420) * 20 | 0, y = 8 + h(i, 2, 420) * 18 | 0; g.fillStyle = i % 3 ? '#d01810' : '#ff5040'; g.fillRect(x, y, 3, 3); } });
  const wireConn = (x, y, z) => { const c = []; for (let i = 0; i < 4; i++) { const [dx, , dz] = D4[i]; const nx = x + dx, nz = z + dz; const t = getB(nx, y, nz);
    let ok = t === WIRE || isSource(t) || ((t === REP) && ((getM(nx, y, nz) & 3) % 2 === i % 2));
    if (!ok && !opq(x, y + 1, z) && getB(nx, y + 1, nz) === WIRE) ok = true; if (!ok && !opq(nx, y, nz) && getB(nx, y - 1, nz) === WIRE) ok = true; c.push(ok); } return c; };
  const isSource = t => t === TON || t === TOFF || t === LEVER || t === RBLOCK || t === BUTTON || t === PLATE || t === DAY || (EXT.has(t) && !!EXT.get(t).out);
  api.addBlock(WIRE, 'redstone', 'Redstone', { tex: dustT[0], opaque: false, solid: false, shape: 'boxes', hard: 0, snd: 'stone', price: [3, .5],
    boxFn: (m, x, y, z) => { const L = [[5 * P, 0, 5 * P, 11 * P, .02, 11 * P]]; if (x === undefined) return L; const c = wireConn(x, y, z); const n = c.filter(Boolean).length;
      const arm = i => { const [dx, , dz] = D4[i]; return dx ? [dx > 0 ? 11 * P : 0, 0, 6 * P, dx > 0 ? 1 : 5 * P, .02, 10 * P] : [6 * P, 0, dz > 0 ? 11 * P : 0, 10 * P, .02, dz > 0 ? 1 : 5 * P]; };
      c.forEach((v, i) => { if (v || (n === 1 && c[(i + 2) % 4])) L.push(arm(i)); });
      for (let i = 0; i < 4; i++) { const [dx, , dz] = D4[i]; if (!opq(x, y + 1, z) && opq(x + dx, y, z + dz) && getB(x + dx, y + 1, z + dz) === WIRE) L.push(dx ? [dx > 0 ? 1 - .02 : 0, 0, 6 * P, dx > 0 ? 1 : .02, 1, 10 * P] : [6 * P, 0, dz > 0 ? 1 - .02 : 0, 10 * P, 1, dz > 0 ? 1 : .02]); }
      return L; },
    texM: m => all(dustT[m >= 12 ? 3 : m >= 7 ? 2 : m >= 1 ? 1 : 0]) }, dustIcon);
  BD[WIRE].tex = all(dustT[0]);
  api.addBlock(ORE, 'redstoneerz', 'Redstone-Erz', { tex: oreT, hard: 3, tool: 'pick', tier: 3, snd: 'stone', drop: () => WIRE, dropN: 4, price: [0, 6] });
  api.addBlock(RBLOCK, 'redstoneblock', 'Redstone-Block', { tex: rbT, hard: 5, tool: 'pick', tier: 1, snd: 'stone', price: [0, 40] });
  api.addBlock(TON, 'redstonefackel', 'Redstone-Fackel', { tex: tOnT, opaque: false, solid: false, shape: 'torch', hard: 0, snd: 'wood', light: [.5, 7], price: [4, .6] }, isoIcon(tOnT, 0, 0, true));
  api.addBlock(TOFF, 'redstonefackel_aus', 'Redstone-Fackel (aus)', { tex: tOffT, opaque: false, solid: false, shape: 'torch', hard: 0, snd: 'wood', drop: TON }, isoIcon(tOffT, 0, 0, true));
  api.addBlock(LEVER, 'hebel', 'Hebel', { tex: cobT, opaque: false, solid: false, shape: 'boxes', hard: .5, snd: 'stone', use: 'mod', price: [3, .4],
    boxFn: m => [[5 * P, 0, 4 * P, 11 * P, 3 * P, 12 * P], (m & 4) ? [7 * P, 3 * P, 9 * P, 9 * P, 11 * P, 11 * P] : [7 * P, 3 * P, 5 * P, 9 * P, 11 * P, 7 * P]],
    texM: (m, bx) => all(bx && bx[1] > 0 ? ((m & 4) ? dustT[3] : plankT) : cobT) },
    icn((g, d) => { d.poly(g, [[8, 22], [24, 22], [24, 28], [8, 28]], [125, 125, 125], true, 9); d.oline(g, 16, 22, 21, 6, 2, [150, 112, 64]); }));
  api.addBlock(REP, 'verstaerker', 'Verstärker', { tex: [stoneT, stoneT, stoneT, repT, stoneT, stoneT], opaque: false, solid: true, shape: 'boxes', hard: 0, snd: 'stone', use: 'mod', price: [8, 1],
    boxFn: m => { const f = m & 3, dl = (m >> 2) & 3, [dx, , dz] = D4[f]; const post = (off) => { const cx = .5 + dx * off, cz = .5 + dz * off; return [cx - P, 2 * P, cz - P, cx + P, 7 * P, cz + P]; }; return [[0, 0, 0, 1, 2 * P, 1], post(5 * P), post(-1 * P - dl * 2 * P)]; },
    texM: (m, bx) => { if (!bx || bx[4] <= 2 * P + .001) { return [stoneT, stoneT, stoneT, ROT[m & 3], stoneT, stoneT]; } return all((m & 16) ? tOnT : tOffT); } },
    icn((g, d) => { d.poly(g, [[3, 18], [29, 18], [29, 26], [3, 26]], [160, 160, 160], true, 10); for (const x of [10, 21]) d.poly(g, [[x, 8], [x + 3, 8], [x + 3, 19], [x, 19]], [220, 40, 30], true, 11); }));
  // Verstärker-Oberseite in 4 Richtungen (Pfeil zeigt zum Ausgang)
  const ROT = [0, 1, 2, 3].map(r => api.texture('verstaerker_' + r, (x, y) => { let u = x, v = y; for (let i = 0; i < r; i++) { const t = u; u = 31 - v; v = t; } const arrow = (Math.abs(u - 15.5) < 1.5 && v > 4 && v < 28) || (v < 12 && Math.abs(u - 15.5) < (12 - v) && v > 4); const n = .85 + h(x, y, 416) * .15; return arrow ? [150, 30, 20] : [160 * n, 160 * n, 160 * n]; }));
  api.addBlock(LOFF, 'redstonelampe', 'Redstone-Lampe', { tex: lampT[0], hard: .3, snd: 'glass', price: [10, 2] });
  api.addBlock(LON, 'redstonelampe_an', 'Redstone-Lampe (an)', { tex: lampT[1], hard: .3, snd: 'glass', light: [1, 15], drop: LOFF });
  const pistTex = (front, m) => { const d = m & 7, ext = m & 8; const t = Array(6).fill(pSide); t[FACE6[d]] = ext ? pInner : front; t[FACE6[d ^ 1]] = pBack; return t; };
  const pistBoxes = m => { if (!(m & 8)) return [[0, 0, 0, 1, 1, 1]]; const d = m & 7, b = [0, 0, 0, 1, 1, 1]; const ax = d >> 1, pos = !(d & 1); b[ax + (pos ? 3 : 0)] = pos ? 12 * P : 4 * P; return [b]; };
  api.addBlock(PIST, 'kolben', 'Kolben', { tex: pistTex(pFront, 2), opaque: false, solid: true, shape: 'boxes', hard: 1.5, tool: 'pick', snd: 'stone', price: [0, 8], boxFn: pistBoxes, texM: m => pistTex(pFront, m) }, isoIcon(pFront, pSide, pSide));
  api.addBlock(STICKY, 'klebriger_kolben', 'Klebriger Kolben', { tex: pistTex(pSticky, 2), opaque: false, solid: true, shape: 'boxes', hard: 1.5, tool: 'pick', snd: 'stone', price: [0, 10], boxFn: pistBoxes, texM: m => pistTex(pSticky, m) }, isoIcon(pSticky, pSide, pSide));
  api.addBlock(HEAD, 'kolbenkopf', 'Kolbenkopf', { tex: pSide, opaque: false, solid: true, shape: 'boxes', hard: 1.5, snd: 'stone', drop: 0,
    boxFn: m => { const d = m & 7, ax = d >> 1, pos = !(d & 1); const plate = [0, 0, 0, 1, 1, 1]; if (pos) plate[ax] = 12 * P; else plate[ax + 3] = 4 * P; const rod = [6 * P, 6 * P, 6 * P, 10 * P, 10 * P, 10 * P]; if (pos) { rod[ax] = -4 * P; rod[ax + 3] = 12 * P; } else { rod[ax] = 4 * P; rod[ax + 3] = 1 + 4 * P; } return [plate, rod]; },
    texM: m => { const t = Array(6).fill(pSide); t[FACE6[m & 7]] = (m & 16) ? pSticky : pFront; return t; } });
  delete ITKEY.kolbenkopf;
  api.addBlock(NOTE, 'notenblock', 'Notenblock', { tex: noteT, hard: .8, tool: 'axe', snd: 'wood', use: 'mod', fuel: 5, price: [12, 2] });
  api.addBlock(DAY, 'tageslichtsensor', 'Tageslichtsensor', { tex: [plankT, plankT, plankT, dayT2, plankT, plankT], opaque: false, solid: true, shape: 'boxes', hard: .2, tool: 'axe', snd: 'wood', boxFn: () => [[0, 0, 0, 1, 6 * P, 1]], price: [0, 6] });
  // ---------- Rezepte ----------
  api.recipe(['RRR', 'RRR', 'RRR'], { R: WIRE }, RBLOCK); api.recipe(['B'], { B: RBLOCK }, WIRE, 9);
  api.recipe(['R', '|'], { R: WIRE, '|': 'stock' }, TON);
  api.recipe(['|', 'C'], { '|': 'stock', C: 'bruchstein' }, LEVER);
  api.recipe(['TRT', 'SSS'], { T: TON, R: WIRE, S: 'stein' }, REP);
  api.recipe([' R ', 'RGR', ' R '], { R: WIRE, G: ITKEY.leuchtstein ? ['leuchtstein', 'glimmstein'] : 'glimmstein' }, LOFF);
  api.recipe(['PPP', 'CIC', 'CRC'], { P: ['eichenholzbretter', 'birkenholzbretter'], C: 'bruchstein', I: 'eisenbarren', R: WIRE }, PIST);
  if (ITKEY.schleimball) api.recipe(['S', 'K'], { S: 'schleimball', K: PIST }, STICKY);
  api.recipe(['PPP', 'PRP', 'PPP'], { P: ['eichenholzbretter', 'birkenholzbretter'], R: WIRE }, NOTE);
  api.recipe(['GGG', 'QQQ', 'PPP'], { G: 'glas', Q: 'netherquarz', P: ['eichenholzbretter', 'birkenholzbretter'] }, DAY);
  SMELT[ORE] = WIRE; IT[ORE].smelt = WIRE;
  // ---------- Erz im Weltgenerator (Oberwelt, tief) ----------
  api.on('chunkGenerated', e => { if (typeof WTYPE !== 'undefined' && WTYPE === 'sky') return; if (typeof dimIdx === 'function' && dimIdx(e.X) !== 0) return; const S = api.world.seed + 1100;
    for (let z = 0; z < 16; z++) for (let x = 0; x < 16; x++) for (let y = 2; y < 18; y++) { const i = e.I(x, y, z); if (e.c.d[i] !== 3) continue; if (hsh(e.X + x, y, e.Z + z, S) < .009 || (vn3((e.X + x) / 3, y / 3, (e.Z + z) / 3, S) > .82 && y < 14)) e.c.d[i] = ORE; } });
  // ---------- Schaltungslogik ----------
  const COMP = new Set(), PEND = new Map(); let dirty = true, busy = false;
  const RS = new Set([WIRE, RBLOCK, TON, TOFF, LEVER, REP, LOFF, LON, PIST, STICKY, NOTE, DAY, BUTTON, PLATE, 24, 26]);
  const EXT = new Map(); // weitere Bauteile: id -> { out(x,y,z,m,dx,dy,dz) → 0..15, tick(x,y,z,m,k) }
  const NOTEPREV = new Map();
  api.on('blockSet', e => { const k = pk(e.x, e.y, e.z); if (RS.has(e.id)) COMP.add(k); else COMP.delete(k); if (!busy) dirty = true; });
  api.on('worldStart', () => { COMP.clear(); PEND.clear(); dirty = true; for (const [c2, mm] of MODS) { const [cx, cz] = c2.split(',').map(Number); for (const i in mm) if (RS.has(mm[i]) && mm[i] !== 24 && mm[i] !== 26) { const ii = +i; COMP.add(pk(cx * 16 + ii % 16, (ii / 256) | 0, cz * 16 + (((ii / 16) | 0) % 16))); } } });
  // Signal, das ein Bauteil an (x,y,z) in Richtung (dx,dy,dz) abgibt
  function srcOut(x, y, z, dx, dy, dz) { const t = getB(x, y, z), m = getM(x, y, z);
    if (t === RBLOCK) return 15; if (t === TON) return dy === -1 ? 0 : 15; if (t === LEVER) return (m & 4) ? 15 : 0; if (t === BUTTON || t === PLATE) return (m & 4) ? 15 : 0;
    if (t === DAY) return Math.round(15 * clamp((typeof sunY === 'function' ? sunY() : 1) * 2, 0, 1));
    if (t === REP) { if (!(m & 16)) return 0; const [fx, , fz] = D4[m & 3]; return (dx === fx && dz === fz && dy === 0) ? 15 : 0; }
    const X = EXT.get(t); if (X && X.out) return X.out(x, y, z, m, dx, dy, dz) | 0; return 0; }
  // Stark versorgter Block: Hebel/Knopf/Platte darauf, Fackel darunter, Verstärker zeigt hinein
  function strong(x, y, z) { if (!opq(x, y, z)) return 0; const up = getB(x, y + 1, z), um = getM(x, y + 1, z);
    if ((up === LEVER || up === BUTTON || up === PLATE) && (um & 4)) return 15; if (getB(x, y - 1, z) === TON) return 15;
    for (let i = 0; i < 4; i++) { const [dx, , dz] = D4[i]; const t = getB(x - dx, y, z - dz); if (t === REP) { const m = getM(x - dx, y, z - dz); if ((m & 3) === i && (m & 16)) return 15; } } return 0; }
  let WP = new Map(); // Leitungsstärke
  const wireAt = (x, y, z) => WP.get(pk(x, y, z)) || 0;
  function wirePoints(x, y, z, i) { const c = wireConn(x, y, z), n = c.filter(Boolean).length; if (!n) return true; if (c[i]) return true; return n === 1 && c[(i + 2) % 4]; }
  function weak(x, y, z) { if (!opq(x, y, z)) return 0; let p = strong(x, y, z); if (p) return p;
    if (getB(x, y + 1, z) === WIRE) p = Math.max(p, wireAt(x, y + 1, z));
    for (let i = 0; i < 4; i++) { const [dx, , dz] = D4[i]; if (getB(x - dx, y, z - dz) === WIRE && wirePoints(x - dx, y, z - dz, i)) p = Math.max(p, wireAt(x - dx, y, z - dz)); } return p; }
  // Ist ein Verbraucher an (x,y,z) versorgt?
  function powerAt(x, y, z, except) { let p = 0; for (const [dx, dy, dz] of D6) { const nx = x + dx, ny = y + dy, nz = z + dz; if (except && except[0] === dx && except[1] === dy && except[2] === dz) continue;
      p = Math.max(p, srcOut(nx, ny, nz, -dx, -dy, -dz)); const t = getB(nx, ny, nz);
      if (t === WIRE) { const wp = wireAt(nx, ny, nz); if (dy === 1) p = Math.max(p, wp); else if (dy === 0) { const i = D4.findIndex(d => d[0] === -dx && d[2] === -dz); if (wirePoints(nx, ny, nz, i)) p = Math.max(p, wp); } }
      else if (opq(nx, ny, nz) && t !== RBLOCK) p = Math.max(p, weak(nx, ny, nz)); if (p >= 15) return 15; } return p; }
  function computeWires() {
    WP = new Map(); const wires = []; for (const k of COMP) { const [x, y, z] = k.split(',').map(Number); if (getB(x, y, z) === WIRE) wires.push([x, y, z, k]); }
    const Q = [];
    for (const [x, y, z, k] of wires) { let p = 0; for (const [dx, dy, dz] of D6) { const nx = x + dx, ny = y + dy, nz = z + dz; p = Math.max(p, srcOut(nx, ny, nz, -dx, -dy, -dz)); if (opq(nx, ny, nz)) p = Math.max(p, strong(nx, ny, nz)); } if (p) { WP.set(k, p); Q.push([x, y, z, p]); } }
    Q.sort((a, b) => b[3] - a[3]);
    while (Q.length) { const [x, y, z, p] = Q.shift(); if (p <= 1) continue; const next = [];
      for (const [dx, , dz] of D4) { next.push([x + dx, y, z + dz]); if (!opq(x, y + 1, z)) next.push([x + dx, y + 1, z + dz]); if (!opq(x + dx, y, z + dz)) next.push([x + dx, y - 1, z + dz]); }
      for (const [a, b, c] of next) { if (getB(a, b, c) !== WIRE) continue; const k = pk(a, b, c); if ((WP.get(k) || 0) >= p - 1) continue; WP.set(k, p - 1); let j = 0; while (j < Q.length && Q[j][3] >= p - 1) j++; Q.splice(j, 0, [a, b, c, p - 1]); } }
    return wires;
  }
  function setQuiet(x, y, z, id, m) { busy = true; setB(x, y, z, id, m); busy = false; }
  const now = () => performance.now() / 1000;
  const IMMOVABLE = new Set([21, 46, 84, 85, 16, 38, 41, HEAD]);
  const movable = t => t && !IMMOVABLE.has(t) && !BD[t].model && !BD[t].use && BD[t].hard !== Infinity && !BD[t].fluid && !((t === PIST || t === STICKY));
  function extend(x, y, z, t, m) { const d = m & 7, [dx, dy, dz] = D6[d]; const line = []; let cx = x + dx, cy = y + dy, cz = z + dz;
    for (let i = 0; i <= 12; i++) { const b = getB(cx, cy, cz); if (!b || BD[b].fluid || (!BD[b].solid && !BD[b].model && !BD[b].use)) break; if (!movable(b) || i === 12) return false; line.push([cx, cy, cz, b, getM(cx, cy, cz)]); cx += dx; cy += dy; cz += dz; }
    if (cy < 0 || cy >= WH) return false;
    const end = getB(cx, cy, cz); if (end && !BD[end].fluid) { const dr = BD[end].drop; const di = typeof dr === 'function' ? dr() : dr; if (di && IT[di]) spawnDrop(di, 1, cx + .5, cy + .5, cz + .5); }
    busy = true; for (let i = line.length - 1; i >= 0; i--) { const [a, b, c, id, mm] = line[i]; setB(a + dx, b + dy, c + dz, id, mm); }
    setB(x + dx, y + dy, z + dz, HEAD, d | (t === STICKY ? 16 : 0)); setB(x, y, z, t, m | 8); busy = false;
    // Spieler mitschieben
    const p = player.p; for (const [a, b, c] of [[x + dx, y + dy, z + dz]].concat(line.map(l => [l[0] + dx, l[1] + dy, l[2] + dz]))) if (Math.floor(p.x) === a && Math.floor(p.z) === c && (Math.floor(p.y) === b || Math.floor(p.y + 1) === b)) { p.x += dx; p.y += dy > 0 ? 1.01 : dy; p.z += dz; }
    sfx('door', { x, y, z }, .9, .6); return true; }
  function retract(x, y, z, t, m) { const d = m & 7, [dx, dy, dz] = D6[d]; busy = true; if (getB(x + dx, y + dy, z + dz) === HEAD) setB(x + dx, y + dy, z + dz, 0);
    if (t === STICKY) { const b = getB(x + 2 * dx, y + 2 * dy, z + 2 * dz); if (b && movable(b) && BD[b].solid) { const bm = getM(x + 2 * dx, y + 2 * dy, z + 2 * dz); setB(x + 2 * dx, y + 2 * dy, z + 2 * dz, 0); setB(x + dx, y + dy, z + dz, b, bm); } }
    setB(x, y, z, t, m & 7); busy = false; sfx('door', { x, y, z }, .8, .5); }
  function rsTick() {
    const t = now();
    // fällige verzögerte Änderungen (Fackeln, Verstärker)
    for (const [k, [when, id, m]] of PEND) if (when <= t) { PEND.delete(k); const [x, y, z] = k.split(',').map(Number); const cur = getB(x, y, z); if (cur === TON || cur === TOFF || cur === REP) { setQuiet(x, y, z, id, m); dirty = true; } }
    // Tageslichtsensor und Halt (Bauteile in der Luft fallen ab)
    rsTick.n = (rsTick.n || 0) + 1; if (rsTick.n % 20 === 0) dirty = true; // alle 2 s auch ohne Änderung (Tageslicht, Platten)
    if (!dirty) return;
    dirty = false;
    const wires = computeWires();
    for (const [x, y, z, k] of wires) { if (!opq(x, y - 1, z)) { setQuiet(x, y, z, 0); spawnDrop(WIRE, 1, x + .5, y + .2, z + .5); continue; } const p = WP.get(k) || 0; if (getM(x, y, z) !== p) setQuiet(x, y, z, WIRE, p); }
    for (const k of COMP) { const [x, y, z] = k.split(',').map(Number); const id = getB(x, y, z), m = getM(x, y, z);
      if ((id === TON || id === TOFF || id === LEVER || id === REP) && !opq(x, y - 1, z)) { setQuiet(x, y, z, 0); spawnDrop(id === TOFF ? TON : id, 1, x + .5, y + .2, z + .5); continue; }
      if (id === TON || id === TOFF) { const want = weak(x, y - 1, z) ? TOFF : TON; if (want !== id && !PEND.has(k)) PEND.set(k, [t + .1, want, m]); }
      else if (id === REP) { const [fx, , fz] = D4[m & 3]; const bx = x - fx, bz = z - fz; let inp = srcOut(bx, y, bz, fx, 0, fz) || (getB(bx, y, bz) === WIRE ? wireAt(bx, y, bz) : 0) || weak(bx, y, bz); const on = !!(m & 16);
        if (!!inp !== on && !PEND.has(k)) PEND.set(k, [t + .1 * (((m >> 2) & 3) + 1), REP, inp ? (m | 16) : (m & ~16)]); }
      else if (id === LOFF || id === LON) { const p = powerAt(x, y, z); if (p && id === LOFF) setQuiet(x, y, z, LON); else if (!p && id === LON) setQuiet(x, y, z, LOFF); }
      else if (id === PIST || id === STICKY) { const d = m & 7; const p = powerAt(x, y, z, D6[d]); if (p && !(m & 8)) extend(x, y, z, id, m); else if (!p && (m & 8)) retract(x, y, z, id, m); }
      else if (id === NOTE) { const p = powerAt(x, y, z) > 0; if (p && !NOTEPREV.get(k)) playNote(x, y, z, m); NOTEPREV.set(k, p); }
      else if (id === 24) { const p = powerAt(x, y, z) || (getB(x, y + 1, z) === 25 ? powerAt(x, y + 1, z) : 0); const was = NOTEPREV.get(k); if (p && !was && !(m & 4)) { setQuiet(x, y, z, 24, m | 4); if (getB(x, y + 1, z) === 25) setQuiet(x, y + 1, z, 25, m | 4); sfx('door', { x, y, z }, .9, 1); } else if (!p && was && (m & 4)) { setQuiet(x, y, z, 24, m & ~4); if (getB(x, y + 1, z) === 25) setQuiet(x, y + 1, z, 25, m & ~4); sfx('door', { x, y, z }, .9, .8); } NOTEPREV.set(k, !!p); }
      else if (EXT.has(id) && EXT.get(id).tick) EXT.get(id).tick(x, y, z, m, k);
      else if (id === 26) { const p = powerAt(x, y, z); const was = NOTEPREV.get(k); if (p && !was && !(m & 4)) setQuiet(x, y, z, 26, m | 4); else if (!p && was && (m & 4)) setQuiet(x, y, z, 26, m & ~4); NOTEPREV.set(k, !!p); }
    }
  }
  // ---------- Notenblock ----------
  SFX.note = (d, t, p) => { osc(d, 'triangle', 440 * p, 440 * p, t, .5, .5, { a: .005 }); osc(d, 'sine', 880 * p, 880 * p, t, .3, .15, { a: .005 }); };
  const NOTES = ['Fis', 'G', 'Gis', 'A', 'B', 'H', 'C', 'Cis', 'D', 'Dis', 'E', 'F'];
  function playNote(x, y, z, m) { const n = m % 25; sfx('note', { x: x + .5, y: y + .5, z: z + .5 }, .9, Math.pow(2, (n - 12) / 12) * .75); particles(x + .5, y + 1.2, z + .5, [n / 24, 1 - n / 24, .5], 2, .1, 1.5, 0); }
  // ---------- Bedienen ----------
  api.on('interact', e => {
    if (player.sneak) return;
    if (e.id === LEVER) { const m = getM(e.x, e.y, e.z) ^ 4; setB(e.x, e.y, e.z, LEVER, m); sfx('door', e, .7, m & 4 ? 1.6 : 1.3); return false; }
    if (e.id === REP) { const m = getM(e.x, e.y, e.z); const dl = (((m >> 2) & 3) + 1) & 3; setB(e.x, e.y, e.z, REP, (m & ~12) | (dl << 2)); api.ui.toast('Verzögerung: ' + (dl + 1) + ' Tick' + (dl ? 's' : '')); return false; }
    if (e.id === NOTE) { const m = (getM(e.x, e.y, e.z) + 1) % 25; setB(e.x, e.y, e.z, NOTE, m); playNote(e.x, e.y, e.z, m); api.ui.toast('Ton: ' + NOTES[m % 12] + (m >= 12 ? '′' : '')); return false; }
  });
  api.on('blockPlace', e => { if ([WIRE, TON, LEVER, REP].includes(e.id) && !opq(e.x, e.y - 1, e.z)) { api.ui.toast('Das braucht einen festen Block darunter'); return false; } });
  api.on('blockPlaced', e => { if (e.id === REP) setB(e.x, e.y, e.z, REP, facing());
    if (e.id === PIST || e.id === STICKY) { const f = fwd(); const ax = Math.abs(f.x) > Math.abs(f.y) ? (Math.abs(f.x) > Math.abs(f.z) ? 0 : 2) : (Math.abs(f.y) > Math.abs(f.z) ? 1 : 2); const v = [f.x, f.y, f.z][ax]; const d = ax * 2 + (v > 0 ? 1 : 0); setB(e.x, e.y, e.z, e.id, d); } });
  api.on('blockSet', e => { if (e.old === HEAD && !busy) { for (const [dx, dy, dz] of D6) { const t = getB(e.x - dx, e.y - dy, e.z - dz); if ((t === PIST || t === STICKY) && (getM(e.x - dx, e.y - dy, e.z - dz) & 8) && D6[getM(e.x - dx, e.y - dy, e.z - dz) & 7].every((v, i) => v === [dx, dy, dz][i])) setQuiet(e.x - dx, e.y - dy, e.z - dz, t, getM(e.x - dx, e.y - dy, e.z - dz) & 7); } }
    if ((e.old === PIST || e.old === STICKY) && !busy) { for (const [dx, dy, dz] of D6) if (getB(e.x + dx, e.y + dy, e.z + dz) === HEAD) setQuiet(e.x + dx, e.y + dy, e.z + dz, 0); } });
  let acc = 0;
  api.on('tick', dt => { if (NET.client) return; acc += dt; if (acc < .1) return; acc = 0; if (COMP.size) try { rsTick(); } catch (err) { console.warn('Redstone', err); } });
  api.recipes.push({ type: 'Hinweis', station: WIRE, in: [[WIRE, 1]], out: [[LON, 1]], note: 'Redstone leitet ein Signal 15 Blöcke weit. Fackeln drehen das Signal um, Verstärker frischen es auf (Rechtsklick = Verzögerung).' });
  // ---------- Beobachter & Komparator ----------
  const OBS = 1114, CMP = 1115;
  const obsFace = api.texture('beobachter_vorne', (x, y) => { const e = x < 2 || y < 2 || x > 29 || y > 29; if (e) return [70, 70, 75]; const eye = (Math.abs(y - 12) < 4) && (Math.abs(x - 9) < 4 || Math.abs(x - 22) < 4); return eye ? [40, 40, 45] : [120 + h(x, y, 430) * 20, 120, 125]; });
  const obsBack = [0, 1].map(on => api.texture('beobachter_hinten_' + on, (x, y) => { const e = x < 2 || y < 2 || x > 29 || y > 29; if (e) return [70, 70, 75]; return Math.hypot(x - 15.5, y - 15.5) < 4 ? (on ? [255, 40, 30] : [90, 20, 15]) : [110 + h(x, y, 431) * 20, 110, 115]; }));
  const obsSide = api.texture('beobachter_seite', (x, y) => { const e = x < 2 || y < 2 || x > 29 || y > 29; return e ? [70, 70, 75] : (y % 8 < 2 ? [90, 90, 95] : [125 + h(x, y, 432) * 15, 125, 130]); });
  const obsTex = m => { const d = m & 7; const t = Array(6).fill(obsSide); t[FACE6[d]] = obsFace; t[FACE6[d ^ 1]] = obsBack[(m & 8) ? 1 : 0]; return t; };
  api.addBlock(OBS, 'beobachter', 'Beobachter', { tex: obsTex(2), texM: m => obsTex(m), hard: 3, tool: 'pick', snd: 'stone', price: [0, 10] }, isoIcon(obsFace, obsSide, obsSide));
  const cmpT = [0, 1, 2, 3].map(r => api.texture('komparator_' + r, (x, y) => { let u = x, v = y; for (let i = 0; i < r; i++) { const t = u; u = 31 - v; v = t; } const tri = Math.abs(u - 15.5) < 1.5 && v > 4 && v < 28 || (v > 20 && v < 26 && (Math.abs(u - 8) < 2 || Math.abs(u - 23) < 2)); const n = .85 + h(x, y, 433) * .15; return tri ? [170, 40, 30] : [150 * n, 150 * n, 155 * n]; }));
  api.addBlock(CMP, 'komparator', 'Komparator', { tex: [stoneT, stoneT, stoneT, cmpT[0], stoneT, stoneT], opaque: false, solid: true, shape: 'boxes', hard: 0, snd: 'stone', use: 'mod', price: [0, 12],
    boxFn: m => { const [dx, , dz] = D4[m & 3]; const post = (ox, oz) => [.5 + ox - P, 2 * P, .5 + oz - P, .5 + ox + P, 6 * P, .5 + oz + P]; return [[0, 0, 0, 1, 2 * P, 1], post(dx * 5 * P, dz * 5 * P), post(-dx * 4 * P + dz * 4 * P, -dz * 4 * P + dx * 4 * P), post(-dx * 4 * P - dz * 4 * P, -dz * 4 * P - dx * 4 * P)]; },
    texM: (m, bx) => { if (!bx || bx[4] <= 2 * P + .001) return [stoneT, stoneT, stoneT, cmpT[m & 3], stoneT, stoneT]; return all(((m >> 4) & 15) ? tOnT : tOffT); } },
    icn((g, d) => { d.poly(g, [[3, 18], [29, 18], [29, 26], [3, 26]], [150, 150, 155], true, 12); for (const x of [8, 16, 24]) d.poly(g, [[x - 1, 10], [x + 2, 10], [x + 2, 19], [x - 1, 19]], [220, 40, 30], true, 13); }));
  api.recipe(['CCC', 'RRQ', 'CCC'], { C: 'bruchstein', R: WIRE, Q: 'netherquarz' }, OBS);
  api.recipe([' T ', 'TQT', 'SSS'], { T: TON, Q: 'netherquarz', S: 'stein' }, CMP);
  const OBSPULSE = new Map();
  EXT.set(OBS, { out: (x, y, z, m, dx, dy, dz) => { if (!(m & 8)) return 0; const [bx, by, bz] = D6[(m & 7) ^ 1]; return (dx === bx && dy === by && dz === bz) ? 15 : 0; },
    tick: (x, y, z, m, k) => { const until = OBSPULSE.get(k); if ((m & 8) && (!until || now() >= until)) { OBSPULSE.delete(k); setQuiet(x, y, z, OBS, m & 7); dirty = true; } } });
  // Komparator: liest Behälter (Truhe, Maschinen) oder Signal von hinten; Seiteneingang höher → aus (Vergleichsmodus) bzw. Abzug (Subtraktion, Meta-Bit 4)
  const fillLevel = (x, y, z) => { const a = Blockwelt.truhen && Blockwelt.truhen.slots(x, y, z) || (window.BW_CONTAINER && BW_CONTAINER(x, y, z)); if (!a) return -1; let f = 0; for (const s of a) if (s) f += s.n / ((IT[s.id] && IT[s.id].stack) || 64); return f ? Math.min(15, 1 + Math.floor(f / a.length * 14)) : 0; };
  const sigFrom = (x, y, z, fx, fz) => srcOut(x, y, z, fx, 0, fz) || (getB(x, y, z) === WIRE ? wireAt(x, y, z) : 0) || weak(x, y, z);
  EXT.set(CMP, { out: (x, y, z, m, dx, dy, dz) => { const [fx, , fz] = D4[m & 3]; return (dx === fx && dz === fz && dy === 0) ? (m >> 4) & 15 : 0; },
    tick: (x, y, z, m, k) => { const [fx, , fz] = D4[m & 3]; const bx = x - fx, bz = z - fz; let inp = fillLevel(bx, y, bz); if (inp < 0) inp = sigFrom(bx, y, bz, fx, fz);
      const side = Math.max(sigFrom(x + fz, y, z + fx, -fz, -fx), sigFrom(x - fz, y, z - fx, fz, fx)); const sub = m & 4; const out = sub ? Math.max(0, inp - side) : (inp >= side ? inp : 0);
      if (((m >> 4) & 15) !== out) { setQuiet(x, y, z, CMP, (m & 15) | (out << 4)); dirty = true; } } });
  RS.add(OBS); RS.add(CMP);
  api.on('blockSet', e => { if (busy && e.id !== OBS) { /* eigene Änderungen ebenfalls beobachten */ }
    for (let d = 0; d < 6; d++) { const [dx, dy, dz] = D6[d]; const ox = e.x - dx, oy = e.y - dy, oz = e.z - dz; if (getB(ox, oy, oz) !== OBS) continue; const om = getM(ox, oy, oz); if ((om & 7) !== d || (om & 8)) continue; if (e.x === ox && e.y === oy && e.z === oz) continue;
      const k = pk(ox, oy, oz); OBSPULSE.set(k, now() + .2); setTimeout(() => { if (getB(ox, oy, oz) === OBS) { setQuiet(ox, oy, oz, OBS, (getM(ox, oy, oz) & 7) | 8); dirty = true; } }, 100); } });
  api.on('blockPlaced', e => { if (e.id === OBS) { const f = fwd(); const ax = Math.abs(f.x) > Math.abs(f.y) ? (Math.abs(f.x) > Math.abs(f.z) ? 0 : 2) : (Math.abs(f.y) > Math.abs(f.z) ? 1 : 2); const v = [f.x, f.y, f.z][ax]; setB(e.x, e.y, e.z, OBS, ax * 2 + (v > 0 ? 0 : 1)); } if (e.id === CMP) setB(e.x, e.y, e.z, CMP, facing()); });
  api.on('interact', e => { if (e.id === CMP && !player.sneak) { const m = getM(e.x, e.y, e.z) ^ 4; setB(e.x, e.y, e.z, CMP, m); api.ui.toast(m & 4 ? 'Komparator: Abziehen' : 'Komparator: Vergleichen'); dirty = true; return false; } });
  let cmpT2 = 0; api.on('tick', dt => { cmpT2 -= dt; if (cmpT2 > 0) return; cmpT2 = .5; for (const k of COMP) { const [x, y, z] = k.split(',').map(Number); if (getB(x, y, z) === CMP) { dirty = true; break; } } });
  Blockwelt.redstone = { powerAt, weak, strong, COMP, EXT, addComponent(id, def) { EXT.set(id, def); RS.add(id); }, ids: { WIRE, ORE, RBLOCK, TON, TOFF, LEVER, REP, LOFF, LON, PIST, STICKY, HEAD, NOTE, DAY, OBS, CMP } };
});
