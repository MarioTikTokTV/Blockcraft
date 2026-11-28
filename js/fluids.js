// ===================== Flüssigkeiten: Wasser & Lava (Regeln wie Minecraft) =====================
// Meta-Wert: Bits 0–2 = Level (0 = Quelle, 1–7 = fließend), Bit 3 = fallend.
// Wasser: Abnahme 1 pro Block (7 Blöcke weit), alle 0,25 s, sucht 4 Blöcke weit den kürzesten Weg zu einer Kante.
// Lava:   Oberwelt Abnahme 2 (3 Blöcke weit), alle 1,5 s, sucht 2 Blöcke weit; im Nether wie Wasser, alle 0,5 s.
// Mischen: Wasser neben Lava-Quelle → Obsidian · neben fließender Lava (Level ≤ 4) → Bruchstein · Lava fließt in Wasser → Stein.
// Zwei Wasserquellen nebeneinander über festem Boden erzeugen eine neue Quelle (unendliche Quelle).
const WATER = 22, LAVA = 83;
// ---------- Hilfen für Kern-Blöcke & -Gegenstände ----------
function coreBlock(id, key, name, tex, o) { blk(id, name, tex, o); IT[id] = { id, name, stack: 64, block: id, icon: o && o.flatIcon ? isoIcon(BD[id].tex[0], 0, 0, true) : isoIcon(BD[id].tex[3], BD[id].tex[5], BD[id].tex[1]) }; ICONURL[id] = IT[id].icon.toDataURL(); indexItem(id); ITKEY[key] = id; return id; }
function coreItem(id, key, name, draw, o) { IT[id] = Object.assign({ id, name, stack: 64, icon: icon(draw) }, o || {}); ICONURL[id] = IT[id].icon.toDataURL(); indexItem(id); ITKEY[key] = id; return id; }
// Animierte Texturen: stehend (schimmert) und fließend (läuft in Fließrichtung). Alle Muster sind 32-periodisch -> nahtlos.
const TAU = Math.PI * 2;
function waterPx(x, y, t, flowing) { const yy = (y - (flowing ? t * 2 : 0)) & 31, xx = flowing ? x : (x + (t >> 1)) & 31;
  const w = Math.sin(TAU * (2 * xx + yy) / 32 + (flowing ? 0 : t * .35)) * .5 + .5, w2 = Math.sin(TAU * (xx - 3 * yy) / 32) * .5 + .5; const g = grain(xx, yy, 92);
  const k = .82 + w * .09 + w2 * .05 + g * .08; const foam = flowing && w > .93 && g > .55; return foam ? [150, 185, 245] : sc([46, 92, 212], k); }
function lavaPx(x, y, t, flowing) { const yy = (y - (flowing ? t : 0)) & 31, ph = flowing ? 0 : t * .18;
  const n = .5 + .28 * Math.sin(TAU * (x + yy) / 32 + ph) * Math.cos(TAU * (x - yy) / 32 - ph * .7) + .14 * Math.sin(TAU * (2 * x - yy) / 32 + ph * 1.4); const v = n * .78 + grain(x >> 1 << 1, yy >> 1 << 1, 502) * .22;
  return v > .74 ? [255, 232, 120] : v > .57 ? [250, 152, 32] : v > .36 ? [214, 80, 16] : [158, 40, 10]; }
paint('lava', (x, y) => lavaPx(x, y, 0, false));
paint('lava_flow', (x, y) => lavaPx(x, y, 0, true));
paint('water_flow', (x, y) => waterPx(x, y, 0, true));
let animT = 0, animStep = 0; const animImg = actx.createImageData(TS, TS);
function drawTile(tile, fn) { const d = animImg.data; for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) { const c = fn(x, y), i = (y * TS + x) * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255; } actx.putImageData(animImg, (tile % ATL) * TS, Math.floor(tile / ATL) * TS); }
function fluidAnim(dt) { animT -= dt; if (animT > 0) return; animT = .11; animStep++; const t = animStep;
  drawTile(T.water, (x, y) => waterPx(x, y, t, false)); drawTile(T.water_flow, (x, y) => waterPx(x, y, t, true));
  if (t % 2 === 0) { drawTile(T.lava, (x, y) => lavaPx(x, y, t >> 1, false)); drawTile(T.lava_flow, (x, y) => lavaPx(x, y, t >> 1, true)); }
  atlasTex.needsUpdate = true; }
paint('obsidian', (x, y) => { const n = grain(x, y, 503), c = hsh(x >> 1, y >> 1, 0, 504); return c > .86 ? [70, 45, 110] : [18 + n * 18, 12 + n * 12, 30 + n * 26]; });
blk(LAVA, 'Lava', 'lava', { opaque: false, solid: false, shape: 'water', hard: Infinity, light: [1, 15], fluid: 'lava', snd: 'stone' });
BD[WATER].fluid = 'water';
if (!BD[46]) coreBlock(46, 'obsidian', 'Obsidian', 'obsidian', { hard: 25, tool: 'pick', tier: 4 });
// ---------- Eimer ----------
const BUCKET = 337, BUCKET_W = 338, BUCKET_L = 339;
const drawBucket = fill => g => { poly(g, [[7, 10], [25, 10], [23, 28], [9, 28]], [200, 200, 205], true, 505); if (fill) { g.fillStyle = fill; g.fillRect(9, 10, 14, 4); } else { g.fillStyle = '#555'; g.fillRect(9, 10, 14, 2); } line(g, 7, 10, 16, 3, 1, '#777'); line(g, 16, 3, 25, 10, 1, '#777'); };
coreItem(BUCKET, 'eimer', 'Eimer', drawBucket(null), { stack: 16 });
coreItem(BUCKET_W, 'wassereimer_eisen', 'Wassereimer', drawBucket('#3a6ad8'), { stack: 1 });
coreItem(BUCKET_L, 'lavaeimer', 'Lavaeimer', drawBucket('#f07a1a'), { stack: 1, fuel: 100 });
ITKEY.bucket = BUCKET; ITKEY.water_bucket = BUCKET_W; ITKEY.lava_bucket = BUCKET_L;
rec(['I I', ' I '], { I: [102] }, BUCKET);
PR[BUCKET] = [70, 12];
atlasTex.needsUpdate = true;

// ---------- Simulation ----------
const FQ = new Map();
const H4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const isFluid = id => id === WATER || id === LAVA;
const dimK = x => (typeof dimKind === 'function' ? dimKind(x) : 'overworld');
const fDecay = (id, x) => id === LAVA && dimK(x) !== 'nether' ? 2 : 1;
const fDelay = (id, x) => id === WATER ? .25 : dimK(x) === 'nether' ? .5 : 1.5;
const fSlope = (id, x) => id === LAVA && dimK(x) !== 'nether' ? 2 : 4;
const nowS = () => performance.now() / 1000;
function fSched(x, y, z) { const id = getB(x, y, z); if (!isFluid(id)) return; const k = pk(x, y, z); if (!FQ.has(k)) FQ.set(k, nowS() + fDelay(id, x)); }
function blocksFluid(x, y, z) { const t = getB(x, y, z); if (t === 0) return false; const b = BD[t]; if (!b) return true; if (b.fluid) return false; return b.solid || b.model || t === 84 || t === 85; }
function fizz(x, y, z) { sfx('fire', { x: x + .5, y: y + .5, z: z + .5 }, 1); particles(x + .5, y + 1, z + .5, [.6, .6, .6], 6, .4, .8, -2); }
function flowInto(id, x, y, z, meta) {
  const t = getB(x, y, z);
  if (id === LAVA && t === WATER) { setB(x, y, z, 3); fizz(x, y, z); return; }
  if (t === LAVA && id === WATER) return;
  if (t && !BD[t].fluid) { const b = BD[t]; if (id === WATER && typeof b.drop === 'number' && b.drop && IT[b.drop]) spawnDrop(b.drop, 1, x + .5, y + .3, z + .5); else if (id === WATER && typeof b.drop === 'function') { const d = b.drop(); if (d) spawnDrop(d, 1, x + .5, y + .3, z + .5); } }
  setB(x, y, z, id, meta);
}
function slopeDist(id, x, y, z, depth, from) {
  let best = 1000;
  for (let i = 0; i < 4; i++) { if (i === from) continue; const [dx, dz] = H4[i]; const tx = x + dx, tz = z + dz;
    if (blocksFluid(tx, y, tz)) continue; const t = getB(tx, y, tz); if (t === id && (getM(tx, y, tz) & 7) === 0 && !(getM(tx, y, tz) & 8)) continue;
    if (!blocksFluid(tx, y - 1, tz)) return depth;
    if (depth < fSlope(id, x)) { const d = slopeDist(id, tx, y, tz, depth + 1, i ^ 1); if (d < best) best = d; } }
  return best;
}
function flowDirs(id, x, y, z) {
  const cost = [1000, 1000, 1000, 1000];
  for (let i = 0; i < 4; i++) { const [dx, dz] = H4[i]; const tx = x + dx, tz = z + dz;
    if (blocksFluid(tx, y, tz)) continue; const t = getB(tx, y, tz); if (t === id && (getM(tx, y, tz) & 7) === 0 && !(getM(tx, y, tz) & 8)) continue;
    cost[i] = !blocksFluid(tx, y - 1, tz) ? 0 : slopeDist(id, tx, y, tz, 1, i ^ 1); }
  const min = Math.min(...cost); return H4.filter((_, i) => cost[i] === min && !blocksFluid(x + H4[i][0], y, z + H4[i][1]));
}
function lavaMix(x, y, z) {
  for (const [dx, dy, dz] of [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0]]) if (getB(x + dx, y + dy, z + dz) === WATER) {
    const m = getM(x, y, z); if ((m & 7) === 0 && !(m & 8)) { setB(x, y, z, 46); fizz(x, y, z); EV.emit('obsidian', { x, y, z }); return true; }
    if ((m & 7) <= 4) { setB(x, y, z, 4); fizz(x, y, z); return true; } }
  return false;
}
function fluidUpdate(x, y, z) {
  const id = getB(x, y, z); if (!isFluid(id)) return; const m = getM(x, y, z); let L = m & 7, fall = !!(m & 8);
  if (id === LAVA && lavaMix(x, y, z)) return;
  if (id === WATER && dimK(x) === 'nether') { setB(x, y, z, 0); fizz(x, y, z); return; }
  const dec = fDecay(id, x);
  if (L > 0 || fall) {
    let best = 99, src = 0;
    for (const [dx, dz] of H4) { if (getB(x + dx, y, z + dz) !== id) continue; const nm = getM(x + dx, y, z + dz); const nl = (nm & 8) ? 0 : (nm & 7); if (!(nm & 8) && (nm & 7) === 0) src++; if (nl < best) best = nl; }
    let nL = best + dec, nF = false;
    if (getB(x, y + 1, z) === id) { nL = 0; nF = true; }
    if (id === WATER && src >= 2) { const b = getB(x, y - 1, z); if (blocksFluid(x, y - 1, z) || (b === WATER && getM(x, y - 1, z) === 0)) { nL = 0; nF = false; } }
    if (!nF && nL >= 8) { setB(x, y, z, 0); return; }
    const nm = nF ? 8 : nL; if (nm !== m) setB(x, y, z, id, nm);
    L = nL; fall = nF;
  }
  if (y > 0 && !blocksFluid(x, y - 1, z) && getB(x, y - 1, z) !== id) { flowInto(id, x, y - 1, z, 8); return; }
  if (y > 0 && getB(x, y - 1, z) === id && !(L === 0 && !fall)) return; // fließt über Flüssigkeit nicht seitwärts
  const k = fall ? 1 : L + dec; if (k >= 8) return;
  for (const [dx, dz] of flowDirs(id, x, y, z)) { const tx = x + dx, tz = z + dz; if (getB(tx, y, tz) === id) continue; flowInto(id, tx, y, tz, k); }
}
function fSchedSoon(x, y, z, d) { const id = getB(x, y, z); if (!isFluid(id)) return; const k = pk(x, y, z), w = nowS() + Math.min(d, fDelay(id, x)); if (!FQ.has(k) || FQ.get(k) > w) FQ.set(k, w); }
let mixing = false;
EV.on('blockSet', e => { if (e.remote && NET.client) return;
  // Wasser trifft Lava: sofort mischen (wie in Minecraft – nicht erst beim nächsten Fließ-Tick)
  if (!mixing) { mixing = true; try { if (getB(e.x, e.y, e.z) === LAVA) lavaMix(e.x, e.y, e.z); for (const [dx, dy, dz] of N6) if (getB(e.x + dx, e.y + dy, e.z + dz) === LAVA) lavaMix(e.x + dx, e.y + dy, e.z + dz); } finally { mixing = false; } }
  // Block abgebaut (Lücke) → angrenzende Flüssigkeit fließt gleich nach, statt erst den langen Lava-Takt abzuwarten
  const soon = e.id === 0 && e.old && !isFluid(e.old);
  fSched(e.x, e.y, e.z); for (const [dx, dy, dz] of N6) { if (soon) fSchedSoon(e.x + dx, e.y + dy, e.z + dz, .25); else fSched(e.x + dx, e.y + dy, e.z + dz); } });
function fluidTick(dt) {
  fluidAnim(dt);
  if (NET.client || !FQ.size) return; const t = nowS(); let n = 0; const due = [];
  for (const [k, when] of FQ) { if (when <= t) due.push(k); if (due.length >= 400) break; }
  for (const k of due) { FQ.delete(k); const [x, y, z] = k.split(',').map(Number); fluidUpdate(x, y, z); n++; }
}
// ---------- Eimer benutzen ----------
function fluidRay(maxD) { const o = eye(), d = fwd(); for (let t = .4; t < maxD; t += .2) { const x = Math.floor(o.x + d.x * t), y = Math.floor(o.y + d.y * t), z = Math.floor(o.z + d.z * t); const id = getB(x, y, z); if (isFluid(id)) return { x, y, z, id, src: getM(x, y, z) === 0 }; if (id && BD[id].solid) return null; } return null; }
EV.on('useItem', e => {
  const s = held(); if (!s || player.gm === 2 || player.gm === 3) return; const swap = to => { if (player.gm === 1) return; if (s.n > 1) { s.n--; giveItem(to, 1); } else player.inv[player.sel] = { id: to, n: 1 }; updHotbar(); heldUpdate(); };
  if (s.id === BUCKET) { const f = fluidRay(5); if (!f || !f.src) return; setB(f.x, f.y, f.z, 0); swap(f.id === WATER ? BUCKET_W : BUCKET_L); sfx(f.id === WATER ? 'splash' : 'fire', f, .8); swingT = .25; return; }
  if (s.id === BUCKET_W || s.id === BUCKET_L) {
    const t = e.target; if (!t) return; let x = t.x + t.n[0], y = t.y + t.n[1], z = t.z + t.n[2]; if (isFluid(t.id)) { x = t.x; y = t.y; z = t.z; }
    const c = getB(x, y, z); if (c && !(isFluid(c) || (!BD[c].solid && !BD[c].model))) return;
    const id = s.id === BUCKET_W ? WATER : LAVA;
    if (id === WATER && dimK(x) === 'nether') { fizz(x, y, z); swap(BUCKET); return; }
    flowInto(id, x, y, z, 0); if (player.gm !== 1) { player.inv[player.sel] = { id: BUCKET, n: 1 }; updHotbar(); heldUpdate(); } sfx(id === WATER ? 'splash' : 'fire', { x, y, z }, .8); swingT = .25;
  }
});
// ---------- Lava verletzt, Feuer brennt ----------
const inLava = (x, y, z) => getB(Math.floor(x), Math.floor(y), Math.floor(z)) === LAVA;
let lavaT = 0, fireTick = 0;
const fireOv = document.createElement('div'); fireOv.style.cssText = 'position:absolute;inset:0;pointer-events:none;background:linear-gradient(transparent 55%,rgba(255,120,20,.45));opacity:0;transition:opacity .2s'; document.getElementById('hud').appendChild(fireOv);
function lavaTick(dt) {
  const p = player; if (!p.alive) return; lavaT -= dt;
  const inL = inLava(p.p.x, p.p.y + .1, p.p.z) || inLava(p.p.x, p.p.y + 1, p.p.z);
  if (inL && p.gm !== 1 && p.gm !== 3) { p.fireT = 8; if (lavaT <= 0) { lavaT = .5; p.hurtT = 0; p.damage(4, null, false, 'lava'); } }
  if (getB(Math.floor(p.p.x), Math.floor(p.p.y + .4), Math.floor(p.p.z)) === WATER || (WEATHER.rain && underOpenSky(Math.floor(p.p.x), Math.floor(p.p.y), Math.floor(p.p.z)))) p.fireT = 0;
  if (p.fireT > 0 && p.gm !== 1 && p.gm !== 3) { p.fireT -= dt; fireTick -= dt; if (fireTick <= 0) { fireTick = 1; p.hurtT = 0; p.damage(1, null, false, 'fire'); } if (Math.random() < dt * 8) particles(p.p.x, p.p.y + .5 + Math.random(), p.p.z, [1, .55, .1], 1, .3, 1, -2); }
  fireOv.style.opacity = p.fireT > 0 ? .9 : 0;
  for (const m of mobs) if (!m.dead && !m.C.fireImmune && inLava(m.p.x, m.p.y + .2, m.p.z)) { m.fireT = 6; m.lavaT = (m.lavaT || 0) - dt; if (m.lavaT <= 0) { m.lavaT = .5; m.hurt = 0; m.damage(4); } }
  for (const d of [...drops]) if (inLava(d.p.x, d.p.y + .1, d.p.z)) { fizz(Math.floor(d.p.x), Math.floor(d.p.y), Math.floor(d.p.z)); d.kill(); }
}
