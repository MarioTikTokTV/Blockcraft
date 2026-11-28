// Biome & Jahreszeiten – Wüste mit Kakteen und Ruinen, Schneegebirge mit Eis, Pilzsumpf (Schlamm, Torf, Riesenpilze, Nebel),
// Kirschhain, Kristallhöhlen, große Höhlen mit Seen und Lavafällen, Melonen/Kürbisse wild, Jahreszeiten (abschaltbar).
Blockwelt.mod({ id: 'biome', name: 'Biome & Jahreszeiten', version: '1.0', author: 'Blockwelt', description: 'Neue Biome, Kristallhöhlen, große Höhlen, Jahreszeiten, Sumpfnebel' }, api => {
  const h = (x, y, s) => api.hash(x, y, s), A = 255, N = Blockwelt.natur || {}, n = (x, y, s) => .85 + h(x, y, s) * .25;
  const tex = (k, fn) => api.texture(k, fn);
  // ---------- Blöcke ----------
  const KSTAMM = 1330, KLAUB = 1331, KBRETT = 1332, KSETZ = 1333, SCHLAMM = 1334, TORF = 1335, KRISTALL = 1336, KBLOCK = 1337;
  const logS = tex('kirschstamm', (x, y) => { const v = n(x >> 1, y, 1401) * (x % 7 === 0 ? .8 : 1); return [95 * v, 45 * v, 55 * v, A]; }), logT = tex('kirschstamm_oben', (x, y) => { const r = Math.hypot(x - 15.5, y - 15.5); return r > 13 ? [95, 45, 55, A] : (Math.floor(r) % 4 < 2 ? [215, 150, 145, A] : [195, 130, 125, A]); });
  const leafT = tex('kirschlaub', (x, y) => { const k = h(x >> 1, y >> 1, 1402); if (k < .12) return [0, 0, 0, 0]; const v = n(x, y, 1403); return k > .85 ? [255, 225, 235, A] : [240 * v, 160 * v, 190 * v, A]; });
  const plankT = tex('kirschbretter', (x, y) => { const v = n(x, y >> 3, 1404) * ((y % 8 === 0) ? .78 : 1); return [225 * v, 165 * v, 160 * v, A]; });
  const sapT = tex('kirschsetzling', (x, y) => { if (Math.abs(x - 15.5) < 1.2 && y > 16) return [95, 45, 55, A]; const r = Math.hypot(x - 15.5, y - 11); return r < 8 && h(x, y, 1405) > .25 ? [240, 165, 195, A] : [0, 0, 0, 0]; });
  const mudT = tex('schlamm', (x, y) => { const v = n(x >> 1, y >> 1, 1406); return [75 * v, 60 * v, 55 * v, A]; }), peatT = tex('torf', (x, y) => { const v = n(x, y, 1407) * (h(x >> 2, y, 1408) < .2 ? .7 : 1); return [70 * v, 50 * v, 35 * v, A]; });
  const crysT = tex('kristall', (x, y) => { const c = [[11, 9, 3], [17, 4, 4], [22, 12, 3]]; for (const [cx, top, w] of c) if (y >= top && Math.abs(x - cx) <= w * (y - top) / 24 + 1) return [150 + (x * 7 % 60), 120 + (y * 5 % 60), 255, A]; return [0, 0, 0, 0]; });
  const cbT = tex('kristallblock', (x, y) => { const v = .8 + h(x >> 2, y >> 2, 1409) * .3; return (x + y) % 9 === 0 ? [230, 220, 255, A] : [150 * v, 120 * v, 230 * v, A]; });
  api.addBlock(KSTAMM, 'kirschstamm', 'Kirschstamm', { tex: [logS, logS, logT, logT, logS, logS], hard: 2, tool: 'axe', snd: 'wood', fuel: 15, price: [6, 1] });
  api.addBlock(KLAUB, 'kirschlaub', 'Kirschlaub', { tex: leafT, hard: .2, opaque: false, cullSelf: true, snd: 'grass', leaves: true, drop: () => Math.random() < .06 ? KSETZ : (Math.random() < .2 ? 430 : 0) });
  api.addBlock(KBRETT, 'kirschbretter', 'Kirschholzbretter', { tex: plankT, hard: 2, tool: 'axe', snd: 'wood', fuel: 7.5, price: [3, .5] });
  api.addBlock(KSETZ, 'kirschsetzling', 'Kirschsetzling', { tex: sapT, hard: 0, opaque: false, solid: false, shape: 'cross', snd: 'grass', plant: true, price: [10, 1], grow: (x, y, z) => cherryTree(x, y, z, setB, getB) }, isoIcon(sapT, 0, 0, true));
  api.addBlock(SCHLAMM, 'schlamm', 'Schlamm', { tex: mudT, hard: .5, tool: 'shovel', snd: 'dirt', price: [2, .5] });
  api.addBlock(TORF, 'torf', 'Torf', { tex: peatT, hard: .6, tool: 'shovel', snd: 'dirt', fuel: 10, price: [4, 1] });
  api.addBlock(KRISTALL, 'kristall', 'Kristall', { tex: crysT, hard: .5, opaque: false, solid: false, shape: 'cross', snd: 'glass', light: [.9, 9], drop: () => 431, dropN: 2 }, isoIcon(crysT, 0, 0, true));
  api.addBlock(KBLOCK, 'kristallblock', 'Kristallblock', { tex: cbT, hard: 1.5, tool: 'pick', tier: 1, snd: 'glass', light: true, price: [40, 6] });
  api.itemDef({ id: 430, key: 'kirschbluete', name: 'Kirschblüte', price: [1, .2], icon: (g, d) => { for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28; d.blob(g, 16 + Math.cos(a) * 6, 16 + Math.sin(a) * 6, 5, 5, [250, 175, 200], 430 + i); } d.blob(g, 16, 16, 3, 3, [250, 220, 120], 436); } });
  api.itemDef({ id: 431, key: 'kristallsplitter', name: 'Kristallsplitter', price: [0, 4], icon: (g, d) => { d.poly(g, [[16, 3], [22, 14], [16, 29], [10, 14]], [170, 140, 255], true, 431); } });
  api.recipe(['S'], { S: 'kirschstamm' }, 'kirschholzbretter', 4); api.recipe(['B'], { B: 'kirschbluete' }, 'rosa_farbstoff', 2);
  api.recipe(['KK', 'KK'], { K: 'kristallsplitter' }, 'kristallblock', 1);
  function cherryTree(x, y, z, set, get) { const th = 4 + Math.floor(Math.random() * 2); for (let i = 1; i <= th + 2; i++) if (get(x, y + i, z) && !BD[get(x, y + i, z)].leaves) return false; for (let i = 0; i < th; i++) set(x, y + i, z, KSTAMM);
    for (let dy = th - 2; dy <= th + 1; dy++) { const r = dy >= th ? 2 : 3; for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) { if (dx * dx + dz * dz > r * r + 1 || (Math.random() < .2 && Math.abs(dx) + Math.abs(dz) >= r)) continue; if (!get(x + dx, y + dy, z + dz)) set(x + dx, y + dy, z + dz, KLAUB); } } return true; }
  // ---------- Biome ----------
  const hum = (x, z) => fbm2(x / 300, z / 300, 2, SEED + 333);
  const biomeAt = (x, z) => { const t = biomeT(x, z), u = hum(x, z); if (t < .42) return 'wueste'; if (t > .62) return 'schnee'; if (u > .64 && t > .45) return 'sumpf'; if (u < .32 && t > .46 && t < .6) return 'kirsch'; return 'wiese'; };
  Blockwelt.biome = { at: biomeAt, name: { wueste: 'Wüste', schnee: 'Schneegebirge', sumpf: 'Pilzsumpf', kirsch: 'Kirschhain', wiese: 'Wiese & Wald' } };
  const LIGHTS = [];
  api.on('chunkGenerated', e => { if (WTYPE === 'sky' || (typeof dimIdx === 'function' && dimIdx(e.X) !== 0)) return; const { c, X, Z, I } = e, d = c.d; const at = (x, y, z) => (x < 0 || z < 0 || x > 15 || z > 15 || y < 0 || y >= WH) ? -1 : d[I(x, y, z)]; const put = (x, y, z, id) => { if (x < 0 || z < 0 || x > 15 || z > 15 || y < 1 || y >= WH) return; d[I(x, y, z)] = id; };
    // große Höhlen (Hallen mit See / Lavafall)
    const cs = 64; for (let gx = Math.floor((X - 16) / cs); gx <= Math.floor((X + 32) / cs); gx++) for (let gz = Math.floor((Z - 16) / cs); gz <= Math.floor((Z + 32) / cs); gz++) { if (h(gx, gz, SEED + 501) > .4) continue;
      const hx = gx * cs + 12 + Math.floor(h(gx, gz, SEED + 502) * 40), hz = gz * cs + 12 + Math.floor(h(gz, gx, SEED + 503) * 40), hy = 11 + Math.floor(h(gx, gz, SEED + 504) * 8), R = 7 + Math.floor(h(gz, gx, SEED + 505) * 5);
      for (let lx = 0; lx < 16; lx++) for (let lz = 0; lz < 16; lz++) { const wx = X + lx, wz = Z + lz; const dxz = ((wx - hx) / 1.4) ** 2 + ((wz - hz) / 1.4) ** 2; if (dxz > R * R) continue; const top = heightAt(wx, wz) - 5;
        for (let y = Math.max(2, hy - R); y <= Math.min(top, hy + R * .6); y++) { const dd = dxz + ((y - hy) * 1.6) ** 2; if (dd > R * R) continue; const b = d[I(lx, y, lz)]; if (b === 21 || b === 22) continue; d[I(lx, y, lz)] = y <= hy - R * .45 ? (h(gx, gz, SEED + 506) < .25 ? 83 : 22) : 0; } } }
    for (let lx = 0; lx < 16; lx++) for (let lz = 0; lz < 16; lz++) { const wx = X + lx, wz = Z + lz, b = biomeAt(wx, wz), H = heightAt(wx, wz), top = d[I(lx, H, lz)];
      // Kristallhöhlen
      for (let y = 4; y < 26; y++) { if (d[I(lx, y, lz)] !== 0 || d[I(lx, y - 1, lz)] !== 3) continue; if (vn3(wx / 60, y / 30, wz / 60, SEED + 77) < .66) continue; if (h(wx * 3 + y, wz, SEED + 510) < .07) { put(lx, y, lz, KRISTALL); LIGHTS.push([wx, y, wz, KRISTALL]); } else if (h(wx, wz * 3 + y, SEED + 511) < .04) { put(lx, y - 1, lz, KBLOCK); LIGHTS.push([wx, y - 1, wz, KBLOCK]); } }
      if (H <= SEA && b === 'schnee' && d[I(lx, SEA, lz)] === 22 && N.EIS) put(lx, SEA, lz, N.EIS);
      if (H <= SEA + 1) continue;
      if (b === 'wueste' && top === 5 && at(lx, H + 1, lz) === 0 && N.KAKTUS && h(wx, wz, SEED + 512) < .006) { const k = 1 + Math.floor(h(wz, wx, SEED + 513) * 3); for (let i = 1; i <= k; i++) put(lx, H + i, lz, N.KAKTUS); }
      if (b === 'schnee' && H > 50) { if (N.SCHNEE && top === 37) put(lx, H, lz, N.SCHNEE); if (N.PACKEIS && h(wx, wz, SEED + 514) < .15) put(lx, H - 1, lz, N.PACKEIS); }
      if (b === 'sumpf') { if (top === 1 && h(wx, wz, SEED + 515) < .4) put(lx, H, lz, SCHLAMM); for (let y = H - 3; y < H; y++) if (d[I(lx, y, lz)] === 2 && h(wx * 5 + y, wz, SEED + 516) < .5) put(lx, y, lz, TORF);
        if (at(lx, H + 1, lz) === 0 && N.ROTPILZ && h(wx, wz, SEED + 517) < .04) put(lx, H + 1, lz, h(wz, wx, SEED + 518) < .5 ? N.ROTPILZ : N.BRAUNPILZ);
        if (N.giantShroom && h(wx, wz, SEED + 519) < .004 && lx > 2 && lx < 13 && lz > 2 && lz < 13 && at(lx, H + 1, lz) === 0) N.giantShroom(lx, H + 1, lz, h(wx, wz, SEED + 520) < .5, (x, y, z, id) => put(x, y, z, id)); }
      if (b === 'kirsch') for (let y = H + 1; y < Math.min(WH, H + 10); y++) { const v = d[I(lx, y, lz)]; if (v === 7 || v === 10) d[I(lx, y, lz)] = KSTAMM; else if (v === 9 || v === 12) d[I(lx, y, lz)] = KLAUB; }
      if ((b === 'wiese' || b === 'kirsch') && top === 1 && at(lx, H + 1, lz) === 0 && N.MELONE && h(wx, wz, SEED + 521) < .0018) put(lx, H + 1, lz, h(wz, wx, SEED + 522) < .5 ? N.MELONE : N.KUERBIS);
    }
    // Wüstenruine (selten) mit Truhe
    if (h(c.cx, c.cz, SEED + 530) < .03) { const lx = 5, lz = 5, wx = X + lx, wz = Z + lz; if (biomeAt(wx, wz) === 'wueste') { const H = heightAt(wx, wz); if (H > SEA + 1) { for (let dx = 0; dx < 6; dx++) for (let dz = 0; dz < 6; dz++) { const wall = dx === 0 || dz === 0 || dx === 5 || dz === 5; for (let dy = 0; dy < 4; dy++) { if (wall && dy < 1 + Math.floor(h(dx, dz, SEED + 531 + c.cx) * 4)) put(lx + dx, H + 1 + dy, lz + dz, 31); else if (!wall && dy > 0) put(lx + dx, H + 1 + dy, lz + dz, 0); } put(lx + dx, H, lz + dz, 31); } put(lx + 2, H + 1, lz + 2, 64); const cx2 = X + lx + 2, cz2 = Z + lz + 2; setTimeout(() => desertLoot(cx2, H + 1, cz2), 0); } } }
    // Lichtquellen (Kristalle) eintragen
    for (const [x, y, z, id] of LIGHTS.splice(0)) TORCHES.set(pk(x, y, z), lightOf(id));
  });
  function desertLoot(x, y, z) { if (NET.client || !Blockwelt.truhen || getB(x, y, z) !== 64) return; ECO.loot = ECO.loot || []; const k = pk(x, y, z); if (ECO.loot.includes(k)) return; ECO.loot.push(k); for (const [key, a, b, p] of [['goldbarren', 1, 4, .7], ['kaktus', 2, 5, .8], ['knochen', 2, 6, .7], ['diamant', 1, 1, .15], ['sandstein', 8, 16, .6], ['smaragd', 1, 2, .3], ['brot', 2, 4, .5]]) { if (Math.random() > p) continue; let id = 0; try { id = api.item(key); } catch (e) { } if (id) Blockwelt.truhen.add(x, y, z, id, a + Math.floor(Math.random() * (b - a + 1))); } }
  // ---------- Sumpfnebel ----------
  let fogK = 0; api.on('tick', dt => { let want = 0; if (WTYPE !== 'sky' && (typeof dimKind !== 'function' || dimKind(player.p.x) === 'overworld')) { const b = biomeAt(Math.floor(player.p.x), Math.floor(player.p.z)); if (b === 'sumpf' && player.p.y > SEA - 4) want = 1; } fogK += (want - fogK) * Math.min(1, dt * .8); window.FOGMUL = 1 - fogK * .55; });
  // ---------- Jahreszeiten ----------
  const SEAS = [['Frühling', [1, 1.08, .95], [1, 1.05, .95], 0], ['Sommer', [1, 1, 1], [1, 1, 1], 0], ['Herbst', [1.18, .98, .62], [1.4, .78, .35], 0], ['Winter', [1, 1, 1], [1, 1, 1], .5]];
  const TILES = ['grass_top', 'grass_side', 'oak_leaves', 'birch_leaves'].filter(k => T[k] !== undefined); const ORIG = {}; let curSeason = -1;
  const tileXY = t => [(t % ATL) * TS, Math.floor(t / ATL) * TS];
  function applySeason(s) { if (s === curSeason) return; curSeason = s; const [, gm, lm, white] = SEAS[s] || SEAS[1];
    for (const k of TILES) { const [x, y] = tileXY(T[k]); if (!ORIG[k]) ORIG[k] = actx.getImageData(x, y, TS, TS); const src = ORIG[k], img = new ImageData(new Uint8ClampedArray(src.data), TS, TS), d = img.data, leaf = k.includes('leaves'), m = leaf ? lm : gm;
      for (let i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; const green = d[i + 1] > d[i] && d[i + 1] > d[i + 2]; if (!green && k === 'grass_side') continue; let r = d[i] * m[0], g = d[i + 1] * m[1], b = d[i + 2] * m[2]; if (white) { const w = leaf ? white * .6 : white; r += (235 - r) * w; g += (240 - g) * w; b += (245 - b) * w; } d[i] = r; d[i + 1] = g; d[i + 2] = b; }
      actx.putImageData(img, x, y); } if (typeof atlasTex !== 'undefined') atlasTex.needsUpdate = true; }
  const season = () => ECO.seasons === false || WTYPE === 'sky' ? 1 : Math.floor((ECO.day || 0) / 7) % 4;
  const lbl = api.ui.hud('seasonLbl', 'right:10px;bottom:34px;z-index:5;font:600 12px Arial,sans-serif;color:#fff;text-shadow:1px 1px 0 #000;opacity:.85');
  let sT = 0; api.on('tick', dt => { sT -= dt; const s = season(); if (sT <= 0) { sT = 2; applySeason(s); lbl.textContent = (ECO.seasons === false || WTYPE === 'sky' ? '' : SEAS[s][0] + ' · ') + 'Tag ' + ((ECO.day || 0) + 1); }
    if (!NET.client && (s === 0 || s === 3) && typeof SAPS !== 'undefined') for (const [k, t] of SAPS) SAPS.set(k, t + (s === 0 ? -dt * .6 : dt * .5)); });
  api.command({ name: 'jahreszeiten', aliases: ['seasons'], usage: '[an|aus]', desc: 'Jahreszeiten in dieser Welt an- oder ausschalten', cheat: false, complete: () => ['an', 'aus'], run(a, ctx) { if (NET.client) { ctx.out('Nur der Host kann das ändern', '#ff8a7a'); return; } if (a[0] === 'aus') ECO.seasons = false; else if (a[0] === 'an') ECO.seasons = true; ctx.out('Jahreszeiten: ' + (ECO.seasons === false ? 'aus' : 'an') + ' · jetzt ' + SEAS[season()][0]); } });
  api.on('worldStart', () => { curSeason = -1; });
});
