// ===================== Renderer & Szene =====================
const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5)); renderer.setSize(innerWidth, innerHeight);
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene(); const camera = new THREE.PerspectiveCamera(72, innerWidth / innerHeight, .05, 500); scene.add(camera);
addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); });
const atlasTex = new THREE.CanvasTexture(atlas); atlasTex.magFilter = THREE.NearestFilter; atlasTex.minFilter = THREE.NearestFilter; atlasTex.generateMipmaps = false;
const UNI = { map: { value: atlasTex }, uDay: { value: 1 }, uMin: { value: .045 }, fogColor: { value: new THREE.Color(0x9cc8ff) }, fogNear: { value: 40 }, fogFar: { value: 62 }, uAlpha: { value: 1 } };
const VS = `attribute vec3 light;varying vec2 vUv;varying vec3 vL;varying float vD;void main(){vUv=uv;vL=light;vec4 mv=modelViewMatrix*vec4(position,1.);vD=length(mv.xyz);gl_Position=projectionMatrix*mv;}`;
const FS = `uniform sampler2D map;uniform float uDay,uMin,fogNear,fogFar,uAlpha;uniform vec3 fogColor;varying vec2 vUv;varying vec3 vL;varying float vD;
void main(){vec4 t=texture2D(map,vUv);if(t.a<.5)discard;float s=vL.y*uDay;float tl=vL.z*1.05;float l=max(max(s,tl),uMin);vec3 c=t.rgb*vL.x*l;if(tl>s)c*=vec3(1.12,1.,.82);
float f=smoothstep(fogNear,fogFar,vD);gl_FragColor=vec4(mix(c,fogColor,f),uAlpha);}`;
const chunkMat = new THREE.ShaderMaterial({ uniforms: UNI, vertexShader: VS, fragmentShader: FS });
const waterMat = new THREE.ShaderMaterial({ uniforms: Object.assign({}, UNI, { uAlpha: { value: .72 } }), vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false });
const blockLambert = new THREE.MeshLambertMaterial({ map: atlasTex, alphaTest: .5 });
scene.fog = new THREE.Fog(0x9cc8ff, 40, 62);
const amb = new THREE.AmbientLight(0xffffff, .6); scene.add(amb); const sunL = new THREE.DirectionalLight(0xffffff, .55); sunL.position.set(.4, 1, .3); scene.add(sunL);
// Himmel: Sonne, Mond, Sterne
function skyTex(f) { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); f(g); return canvasTex(c); }
const sunM = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshBasicMaterial({ map: skyTex(g => { g.fillStyle = '#fff6a0'; g.fillRect(4, 4, 24, 24); g.fillStyle = '#ffe060'; g.fillRect(8, 8, 16, 16); }), fog: false, transparent: true, depthWrite: false }));
const moonM = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), new THREE.MeshBasicMaterial({ map: skyTex(g => { g.fillStyle = '#dfe4ee'; g.fillRect(6, 6, 20, 20); g.fillStyle = '#b0b6c4'; g.fillRect(10, 10, 5, 5); g.fillRect(18, 17, 4, 4); g.fillRect(12, 20, 3, 3); }), fog: false, transparent: true, depthWrite: false }));
scene.add(sunM, moonM);
const starG = new THREE.BufferGeometry(); { const a = []; for (let i = 0; i < 700; i++) { const u = Math.random() * 2 - 1, t = Math.random() * 6.283, r = Math.sqrt(1 - u * u); a.push(r * Math.cos(t) * 300, Math.abs(u) * 300, r * Math.sin(t) * 300); } starG.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); }
const stars = new THREE.Points(starG, new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, fog: false, transparent: true, depthWrite: false })); scene.add(stars);
// Auswahlrahmen & Risse
const selBox = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), new THREE.LineBasicMaterial({ color: 0x000000, transparent: true, opacity: .55 })); scene.add(selBox);
const crackTex = cracks.map(t => canvasTex(tileCanvas(t)));
const crackM = new THREE.Mesh(new THREE.BoxGeometry(1.004, 1.004, 1.004), new THREE.MeshBasicMaterial({ map: crackTex[0], transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 })); crackM.visible = false; scene.add(crackM);

// ===================== Zustand =====================
const player = { p: new V3(), v: new V3(), hw: .3, h: 1.8, yaw: 0, pitch: 0, hp: 20, food: 20, sat: 5, exh: 0, alive: true, onGround: false, hitWall: false, hurtT: 0, inv: Array(36).fill(null), sel: 0, spawn: null, fallY: null, regenT: 0, starveT: 0, sprint: false, sneak: false, stepD: 0, inWaterPrev: false, gm: 0, flying: false, canFly: false,
  damage(n, from, mob, type) {
    if (!this.alive || this.hurtT > 0 || this.gm === 1 || this.gm === 3) return;
    if (mob) { if (DIFF === 0) return; n = Math.max(1, Math.round(n * [0, .5, 1, 1.5][DIFF])); }
    const dev = { n, from, mob, type: type || (mob ? 'mob' : 'other') }; if (!EV.emit('playerDamage', dev)) return; n = dev.n; if (n <= 0) { this.hurtT = .5; return; } this.hp -= n; this.hurtT = .5; this.exh += .1; sfx('hurt', null, .9); $('hurt').style.opacity = 1; setTimeout(() => $('hurt').style.opacity = 0, 180); camKick = .12;
    if (from && from.p && from.p.isVector3) from = from.p; if (from && isFinite(from.x) && isFinite(from.z)) { const dx = this.p.x - from.x, dz = this.p.z - from.z, d = Math.hypot(dx, dz) || 1; this.v.x += dx / d * 6; this.v.z += dz / d * 6; this.v.y = 5; }
    if (this.hp <= 0) die(); updStats();
  } };
let dayT = .03, DAYLEN = 600, RD = 4, SENS = .0025, camKick = 0;
const FURN = new Map(); let craft2 = Array(4).fill(null), craft3 = Array(9).fill(null);
let running = false, gui = null, cursor = null, locked = false, fallbackLook = false;
const keys = {}; let lmb = false, rmb = false;
const sunY = () => Math.sin(dayT * Math.PI * 2);
function isDay() { return sunY() > .08; }

// ===================== Speichern / Laden =====================
// Mehrere Welten: jede Welt hat einen eigenen Speicherplatz; 'w1' nutzt den alten Schlüssel weiter
let WID = (() => { try { return localStorage.getItem('bw-cur') || 'w1'; } catch (e) { return 'w1'; } })();
const skeyOf = id => id === 'w1' ? 'blockwelt-save-1' : 'blockwelt-save-' + id;
let WORLD_READY = false;
function saveGame() {
  if (NET.client || !WORLD_READY) return;
  try { const o = { seed: SEED, t: dayT, mods: [...MODS], meta: [...META], furn: [...FURN], spawn: player.spawn, p: [player.p.x, player.p.y, player.p.z, player.yaw, player.pitch], hp: player.hp, food: player.food, sat: player.sat, inv: player.inv, alive: player.alive, wtype: WTYPE, pack: curPack(), ext: extSave() };
    localStorage.setItem(skeyOf(WID), JSON.stringify(o)); if (typeof worldTouch === 'function') worldTouch(o); } catch (e) { if (typeof toast === 'function' && /quota/i.test(String(e && e.name + e.message))) toast('Speicher voll! Lösche alte Welten im Menü.'); }
}
function loadGame() { try { const s = localStorage.getItem(skeyOf(WID)); return s ? JSON.parse(s) : null; } catch (e) { return null; } }
function resetWorld(seed) {
  for (const c of chunks.values()) { if (c.mesh) { scene.remove(c.mesh); c.mesh.geometry.dispose(); } if (c.wmesh) { scene.remove(c.wmesh); c.wmesh.geometry.dispose(); } }
  chunks.clear(); MODS.clear(); META.clear(); TORCHES.clear(); FURN.clear(); lastC = null;
  while (mobs.length) mobs[0].remove(); while (drops.length) drops[0].kill(); while (arrows.length) arrows[0].kill();
  SEED = seed; extReset(); clearAvatars();
}
function findSpawn() {
  for (let r = 0; r < 400; r += 4) for (let a = 0; a < 8; a++) { const x = Math.round(Math.cos(a) * r), z = Math.round(Math.sin(a) * r); const h = heightAt(x, z); if (h > SEA + 1 && biomeT(x, z) > .44) return [x + .5, h + 1, z + .5]; }
  return [.5, 50, .5];
}
function startWorld(data, opts) {
  if (NET.active) NET.leave();
  if (data) {
    resetWorld(data.seed); WTYPE = data.wtype || 'normal'; dayT = data.t; data.mods.forEach(([k, v]) => MODS.set(k, v)); data.meta.forEach(([k, v]) => META.set(k, v)); (data.furn || []).forEach(([k, v]) => FURN.set(k, v));
    player.spawn = data.spawn; player.p.set(data.p[0], data.p[1], data.p[2]); player.yaw = data.p[3]; player.pitch = data.p[4]; player.hp = data.hp; player.food = data.food; player.sat = data.sat; player.inv = data.inv; player.alive = true;
    extLoad(data.ext);
    player.inv = player.inv.map(s => s && IT[s.id] ? s : null); for (const m of MODS.values()) for (const k in m) if (!BD[m[k]]) m[k] = 0; for (const [k, f] of FURN) f.s = f.s.map(s => s && IT[s.id] ? s : null);
    if (!data.alive) { player.p.set(...player.spawn); player.hp = 20; player.food = 20; }
  } else {
    opts = opts || {}; resetWorld((Math.random() * 1e9) | 0); WTYPE = opts.wtype || 'normal'; CHEATS = opts.cheats ?? true; DIFF = 2; RULES.keepInventory = WTYPE === 'sky';
    dayT = .03; player.spawn = WTYPE === 'sky' ? [1.5, 41, 1.5] : findSpawn(); player.p.set(...player.spawn); player.yaw = 0; player.pitch = 0; player.hp = 20; player.food = 20; player.sat = 5; player.inv = Array(36).fill(null); player.alive = true; player.gm = opts.gm || 0; player.flying = false; player.canFly = false;
  }
  prepareWorld();
  if (!data && WTYPE === 'sky') { applyEco(ecoOp(LOCALKEY, 'ishome'), true); giveStarter(); okMsg('Willkommen auf deiner Skyblock-Insel! Tippe /help, /jobs, /shop oder /is info.'); }
  updModeHud(); EV.emit('worldStart', { wtype: WTYPE, seed: SEED });
}
function prepareWorld() {
  player.v.set(0, 0, 0); player.fallY = null;
  const pcx = Math.floor(player.p.x / 16), pcz = Math.floor(player.p.z / 16);
  for (let dx = -RD - 1; dx <= RD + 1; dx++) for (let dz = -RD - 1; dz <= RD + 1; dz++) getChunk(pcx + dx, pcz + dz);
  for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) applyMesh(getChunk(pcx + dx, pcz + dz));
  let n = 0; while (aabbHit(player) && player.p.y < WH && n++ < 100) player.p.y += 1;
  modelRescan(); updHotbar(); updStats(); heldUpdate(); updMoney();
}

// ===================== Chunks verwalten =====================
let lastC = null;
getB = function (x, y, z) { if (y < 0) return 0; if (y >= WH) return 0; const cx = x >> 4, cz = z >> 4; let c = lastC; if (!c || c.cx !== cx || c.cz !== cz) { c = chunks.get(cx + ',' + cz); if (!c) return 0; lastC = c; } return c.d[(y * CH + (z & 15)) * CH + (x & 15)]; };
function applyMesh(c) {
  const [g, w] = buildChunk(c);
  if (c.mesh) { scene.remove(c.mesh); c.mesh.geometry.dispose(); c.mesh = null; } if (c.wmesh) { scene.remove(c.wmesh); c.wmesh.geometry.dispose(); c.wmesh = null; }
  if (g) { c.mesh = new THREE.Mesh(g, chunkMat); c.mesh.position.set(c.cx * CH, 0, c.cz * CH); c.mesh.updateMatrix(); c.mesh.matrixAutoUpdate = false; scene.add(c.mesh); }
  if (w) { c.wmesh = new THREE.Mesh(w, waterMat); c.wmesh.position.set(c.cx * CH, 0, c.cz * CH); c.wmesh.updateMatrix(); c.wmesh.matrixAutoUpdate = false; c.wmesh.renderOrder = 1; scene.add(c.wmesh); }
  c.dirty = false;
  if (!c.spawned) { c.spawned = true; spawnAnimals(c); }
}
function updateChunks() {
  const pcx = Math.floor(player.p.x / 16), pcz = Math.floor(player.p.z / 16); let gen = 0;
  for (let r = 0; r <= RD + 1 && gen < 3; r++) for (let dx = -r; dx <= r && gen < 3; dx++) for (let dz = -r; dz <= r && gen < 3; dz++) { if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue; if (!chunks.has(ck(pcx + dx, pcz + dz))) { genChunk(pcx + dx, pcz + dz); gen++; } }
  const todo = [];
  for (let dx = -RD; dx <= RD; dx++) for (let dz = -RD; dz <= RD; dz++) {
    const c = chunks.get(ck(pcx + dx, pcz + dz)); if (!c || !c.dirty) continue;
    let ok = true; for (let a = -1; a <= 1 && ok; a++) for (let b = -1; b <= 1; b++) if (!chunks.has(ck(c.cx + a, c.cz + b))) { ok = false; break; }
    if (ok) todo.push([dx * dx + dz * dz, c]);
  }
  todo.sort((a, b) => a[0] - b[0]); const tb = performance.now(); for (let i = 0; i < todo.length; i++) { applyMesh(todo[i][1]); if (performance.now() - tb > (todo[0][0] <= 2 ? 30 : 10)) break; }
  for (const c of chunks.values()) { if ((c.mesh || c.wmesh) && (Math.abs(c.cx - pcx) > RD + 1 || Math.abs(c.cz - pcz) > RD + 1)) { if (c.mesh) { scene.remove(c.mesh); c.mesh.geometry.dispose(); c.mesh = null; } if (c.wmesh) { scene.remove(c.wmesh); c.wmesh.geometry.dispose(); c.wmesh = null; } c.dirty = true; } }
}
// Lichtlevel 0–15 wie bei Minecraft: Himmelslicht (abhängig von Tageszeit) oder Blocklicht (Fackeln, Öfen …)
function lightRaw(x, y, z) { if (y >= WH) return 0xF0; if (y < 0) return 0; const c = chunks.get(ck(x >> 4, z >> 4)); if (!c || !c.light) return -1; return c.light[(y * CH + (z & 15)) * CH + (x & 15)]; }
const dayF = () => clamp(sunY() * 3 + .45, .1, 1) * (1 - .3 * WEATHER.k);
function blockLight(x, y, z) { const r = lightRaw(x, y, z); if (r >= 0) return r & 15; let best = 0; for (const [k, s] of TORCHES.near(x - 16, z - 16, 32)) { const i = k.indexOf(','), j = k.lastIndexOf(','); const d = Math.abs(+k.slice(0, i) - x) + Math.abs(+k.slice(i + 1, j) - y) + Math.abs(+k.slice(j + 1) - z); if (d < s[1]) best = Math.max(best, s[0] * (1 - d / s[1])); } return Math.round(best * 15); }
function skyLight(x, y, z) { const r = lightRaw(x, y, z); return Math.round((r >= 0 ? r >> 4 : skyL(x, y, z) * 15) * dayF()); }
function lightAt(x, y, z) { return Math.max(blockLight(x, y, z), skyLight(x, y, z)); }
function groundOK(x, y, z) { const b = getB(x, y - 1, z); if (!((b === 1 || b === 37) && !BD[getB(x, y, z)].solid && !BD[getB(x, y + 1, z)].solid && getB(x, y, z) !== 22)) return false;
  if (WTYPE === 'sky') { let g = 0; for (let dx = -4; dx <= 4; dx++) for (let dz = -4; dz <= 4; dz++) { const t = getB(x + dx, y - 1, z + dz); if (t === 1 || t === 37) g++; } if (g < 81) return false; } /* Skyblock: Tiere nur auf einer Wiese ab 9×9 Gras */ return true; }
function spawnAnimals(c) {
  if (Math.random() > .38 || mobs.filter(m => m.C.passive).length > 60) return; const ty = ['pig', 'cow', 'sheep', 'chicken'][Math.floor(Math.random() * 4)]; const n = 2 + Math.floor(Math.random() * 3); let placed = 0;
  for (let i = 0; i < n * 4 && placed < n; i++) { const x = c.cx * 16 + Math.floor(Math.random() * 16), z = c.cz * 16 + Math.floor(Math.random() * 16); const y = topAt(x, z) + 1; if (groundOK(x, y, z)) { mobs.push(new Mob(ty, x + .5, y, z + .5)); placed++; } }
}
let hostileT = 3, passiveT = 20;
function spawnLoop(dt) {
  hostileT -= dt; passiveT -= dt;
  if (hostileT < 0) {
    hostileT = 3 + Math.random() * 3; const host = mobs.filter(m => m.C.hostile).length;
    if (host < 10 && RULES.doMobSpawning && DIFF > 0) {
      const night = sunY() < -.1;
      for (let tries = 0; tries < 6; tries++) {
        const a = Math.random() * 6.283, d = WTYPE === 'sky' ? 10 + Math.random() * 16 : 18 + Math.random() * 22; const x = Math.floor(player.p.x + Math.cos(a) * d), z = Math.floor(player.p.z + Math.sin(a) * d);
        if (!chunks.has(ck(x >> 4, z >> 4))) continue;
        let y = typeof pickSpawnY === 'function' ? pickSpawnY(x, z, night) : null; if (y != null) { } else if (Math.random() < (night ? .7 : .4)) y = topAt(x, z) + 1; else y = Math.floor(Math.random() * Math.max(4, topAt(x, z) - 6)) + 4; // auch tagsüber, wenn es dunkel genug ist
        const below = BD[getB(x, y - 1, z)]; if (!below.opaque || BD[getB(x, y, z)].solid || BD[getB(x, y + 1, z)].solid || BD[getB(x, y, z)].fluid || getB(x, y - 1, z) === 83 || getB(x, y - 1, z) === 9 || getB(x, y - 1, z) === 12) continue;
        if (lightAt(x, y, z) > (typeof dimKind === 'function' && dimKind(x) === 'nether' ? 11 : RULES.spawnLightLevel)) continue; // zu hell: kein Monster
        const typ = typeof pickHostile === 'function' ? pickHostile(x, y, z) : (Math.random() < .55 ? 'zombie' : 'skeleton'); const mb = new Mob(typ, x + .5, MOBT[typ].fly ? y + 3 : y, z + .5); mobs.push(mb); break;
      }
    }
  }
  if (passiveT < 0) {
    passiveT = WTYPE === 'sky' ? 45 : 25; const pas = mobs.filter(m => m.C.passive && m.p.distanceTo(player.p) < 64).length;
    if (pas < (WTYPE === 'sky' ? 4 : 10) && RULES.doMobSpawning && (typeof dimKind !== 'function' || dimKind(player.p.x) === 'overworld' || (dimKind(player.p.x) === 'random' && dimParams(dimIdx(player.p.x)).animals))) { const a = Math.random() * 6.283, d = WTYPE === 'sky' ? 2 + Math.random() * 12 : 26 + Math.random() * 20; const x = Math.floor(player.p.x + Math.cos(a) * d), z = Math.floor(player.p.z + Math.sin(a) * d); const y = topAt(x, z) + 1; if (chunks.has(ck(x >> 4, z >> 4)) && groundOK(x, y, z) && lightAt(x, y, z) >= 9) { const ty = ['pig', 'cow', 'sheep', 'chicken'][Math.floor(Math.random() * 4)]; for (let i = 0; i < (WTYPE === 'sky' ? 1 : 3); i++) mobs.push(new Mob(ty, x + .5 + i * .3, y, z + .5)); } }
  }
}

// ===================== Inventar =====================
const stackOf = id => IT[id].stack;
function addItem(id, n, d, e) {
  const inv = player.inv; const it = IT[id];
  if (it.stack > 1) for (let i = 0; i < 36 && n > 0; i++) { const s = inv[i]; if (s && s.id === id && s.n < it.stack && !s.e && !e) { const k = Math.min(n, it.stack - s.n); s.n += k; n -= k; } }
  for (let i = 0; i < 36 && n > 0; i++) if (!inv[i]) { const k = Math.min(n, it.stack); inv[i] = { id, n: k }; const md = it.tool ? it.tool.dur : it.dur; if (md) inv[i].d = d !== undefined ? d : md; if (e) inv[i].e = e; n -= k; }
  updHotbar(); if (gui) renderGui(); return n;
}
function held() { return player.inv[player.sel]; }
function useDurability(s) { if (!s || !IT[s.id].tool || player.gm === 1) return; if (s.e && s.e.haltbarkeit && Math.random() > 1 / (s.e.haltbarkeit + 1)) return; s.d = (s.d === undefined ? IT[s.id].tool.dur : s.d) - 1; if (s.d <= 0) { const ix = player.inv.indexOf(s); if (ix >= 0) player.inv[ix] = null; sfx('break', null, .8, 1, 'wood'); toast(IT[s.id].name + ' ist zerbrochen!'); heldUpdate(); } updHotbar(); }
function consumeHeld(n = 1) { const s = held(); if (!s) return; s.n -= n; if (s.n <= 0) player.inv[player.sel] = null; updHotbar(); heldUpdate(); }
function slotInner(s) {
  if (!s) return ''; const it = IT[s.id]; let h = `<img src="${ICONURL[s.id]}" alt=""${s.e ? ' class="ench"' : ''}>`; if (s.n > 1) h += `<b>${s.n}</b>`;
  const md = it.tool ? it.tool.dur : it.dur; if (md && s.d !== undefined && s.d < md) { const f = s.d / md; h += `<i style="width:${Math.max(2, f * 36)}px;background:hsl(${f * 120},85%,45%)"></i>`; } return h;
}
const hotEls = []; for (let i = 0; i < 9; i++) { const d = document.createElement('div'); d.className = 'slot'; $('hotbar').appendChild(d); hotEls.push(d); }
function updHotbar() { for (let i = 0; i < 9; i++) { hotEls[i].innerHTML = slotInner(player.inv[i]); hotEls[i].classList.toggle('sel', i === player.sel); } }
const heartEls = [], foodEls = []; for (let i = 0; i < 10; i++) { const a = document.createElement('img'); $('hearts').appendChild(a); heartEls.push(a); const b = document.createElement('img'); $('food').appendChild(b); foodEls.push(b); }
const HURL = { h: HUDI.h.map(c => c.toDataURL()), f: HUDI.f.map(c => c.toDataURL()) };
function updStats() { for (let i = 0; i < 10; i++) { const h = clamp(Math.ceil(player.hp) - i * 2, 0, 2), f = clamp(Math.ceil(player.food) - i * 2, 0, 2); const hs = HURL.h[h], fs = HURL.f[f]; if (heartEls[i].src !== hs) heartEls[i].src = hs; if (foodEls[i].src !== fs) foodEls[i].src = fs; } }
let toastT = 0, nameT = 0;
function toast(t) { $('toast').textContent = t; $('toast').style.opacity = 1; toastT = 2.5; }
function selectSlot(i) { player.sel = (i + 9) % 9; updHotbar(); heldUpdate(); const s = held(); $('iname').textContent = s ? IT[s.id].name : ''; $('iname').style.opacity = 1; nameT = 1.6; eatT = 0; bowT = 0; }

// ===================== GUI: Inventar, Werkbank, Ofen =====================
function cont(c, key) {
  if (c === 'inv') return player.inv; if (c === 'c2') return craft2; if (c === 'c3') return craft3;
  if (c === 'f') return FURN.get(gui.key).s; return null;
}
function newFurn() { return { s: [null, null, null], burn: 0, burnMax: 0, cook: 0 }; }
function craftGrid() { return gui.type === 'table' ? [craft3, 3] : [craft2, 2]; }
function returnGrid() { for (const g of [craft2, craft3]) for (let i = 0; i < g.length; i++) if (g[i]) { const l = addItem(g[i].id, g[i].n, g[i].d, g[i].e); if (l) spawnDrop(g[i].id, l, player.p.x, player.p.y + 1.2, player.p.z, g[i].d, g[i].e); g[i] = null; } }
function openGui(type, key) { if (!player.alive) return; gui = { type, key }; lmb = rmb = false; if (document.pointerLockElement) document.exitPointerLock(); $('gui').style.display = 'flex'; renderGui(); }
function closeGui() {
  if (!gui) return; returnGrid(); if (cursor) { const l = addItem(cursor.id, cursor.n, cursor.d, cursor.e); if (l) spawnDrop(cursor.id, l, player.p.x, player.p.y + 1.2, player.p.z, cursor.d, cursor.e); cursor = null; }
  gui = null; $('gui').style.display = 'none'; $('tip').style.display = 'none'; $('cur').innerHTML = ''; updHotbar(); heldUpdate(); lockPointer();
}
function sl(c, i, arr, big) { return `<div class="slot${big ? ' big' : ''}" data-c="${c}" data-i="${i}">${slotInner(arr ? arr[i] : null)}</div>`; }
function renderGui() {
  if (!gui) return;
  if (EXTGUI[gui.type]) { const r = EXTGUI[gui.type](); $('gui').innerHTML = '<div class="gwrap">' + r.html + '</div>'; if (r.after) r.after(); drawCursor(); return; }
  let h = '<div class="gwrap"><div class="gp panel">';
  if (gui.type === 'furnace') {
    const f = FURN.get(gui.key); const fs = f.s;
    h += `<h3>Ofen</h3><div class="craft" style="justify-content:center"><div><div class="slot" data-c="f" data-i="0">${slotInner(fs[0])}</div><div class="flame"><div id="fl" style="height:${f.burnMax ? f.burn / f.burnMax * 100 : 0}%"></div></div><div class="slot" data-c="f" data-i="1">${slotInner(fs[1])}</div></div>
      <div class="arrow">➜<div class="prog" id="fp" style="width:${f.cook / 5 * 100}%">➜</div></div><div class="slot big" data-c="f" data-i="2">${slotInner(fs[2])}</div></div>
      <p style="margin:-6px 0 10px;font-size:14px">Oben: Erz, Sand, Fleisch … · Unten: Brennstoff (Kohle, Holz, Stöcke)</p>`;
  } else {
    const [g, w] = craftGrid(); const r = matchRecipe(g, w);
    h += `<h3>${gui.type === 'table' ? 'Werkbank' : 'Inventar – Handwerk (2×2)'}</h3><div class="craft"><div class="grid g${w}">${g.map((_, i) => sl(w === 3 ? 'c3' : 'c2', i, g)).join('')}</div><div class="arrow">➜</div>
      <div class="slot big" data-c="out" data-i="0">${r ? slotInner({ id: r.out, n: r.n }) : ''}</div></div>`;
  }
  h += `<h3>Inventar</h3><div class="grid g9">${Array.from({ length: 27 }, (_, k) => sl('inv', k + 9, player.inv)).join('')}</div><div class="grid g9" style="margin-top:10px">${Array.from({ length: 9 }, (_, k) => sl('inv', k, player.inv)).join('')}</div></div>`;
  if (gui.type === 'inv' && player.gm === 1) h += creativePanel();
  else if (gui.type !== 'furnace') {
    const w = gui.type === 'table' ? 3 : 2; const seen = new Set();
    h += `<div class="gp panel"><h3>Rezepte</h3><div id="rlist">${RC.map((r, i) => { const fits = r.p.length <= w && r.p[0].length <= w; const k = r.out + '|' + r.p.join('/'); if (seen.has(k)) return ''; seen.add(k); return `<div class="rc${fits && canMake(r) ? ' ok' : ''}" data-r="${i}"><img src="${ICONURL[r.out]}" alt=""></div>`; }).join('')}</div><p style="font-size:13px;margin:8px 0 0;max-width:236px">Grün = herstellbar. Klick legt die Zutaten ins Raster. 3×3-Rezepte brauchen eine Werkbank.</p></div>`;
  }
  h += '</div>'; $('gui').innerHTML = h; drawCursor();
}
function countInv(ids) { let n = 0; for (const s of player.inv) if (s && ids.includes(s.id)) n += s.n; return n; }
function canMake(r) { const need = {}; for (const row of r.p) for (const ch of row) if (ch !== ' ') need[ch] = (need[ch] || 0) + 1; for (const ch in need) if (countInv(r.k[ch]) + countGrid(r.k[ch]) < need[ch]) return false; return true; }
function countGrid(ids) { let n = 0; for (const g of [craft2, craft3]) for (const s of g) if (s && ids.includes(s.id)) n += s.n; return n; }
function recipeText(r) { const names = {}; for (const ch in r.k) names[ch] = IT[r.k[ch][0]].name + (r.k[ch].length > 1 ? ' (beliebig)' : ''); const grid = r.p.map(row => [...row].map(c => c === ' ' ? '·' : c).join(' ')).join('\n'); return `${IT[r.out].name}${r.n > 1 ? ' ×' + r.n : ''}\n${grid}\n` + Object.entries(names).map(([c, n]) => `${c} = ${n}`).join('\n'); }
function fillRecipe(r) {
  const [g, w] = craftGrid(); if (r.p.length > w || r.p[0].length > w) { toast('Dafür brauchst du eine Werkbank'); return; }
  returnGrid(); if (!canMake(r)) { toast('Dir fehlen Zutaten'); renderGui(); return; }
  for (let y = 0; y < r.p.length; y++) for (let x = 0; x < r.p[0].length; x++) { const ch = r.p[y][x]; if (ch === ' ') continue; for (let i = 0; i < 36; i++) { const s = player.inv[i]; if (s && r.k[ch].includes(s.id)) { g[y * w + x] = { id: s.id, n: 1 }; s.n--; if (!s.n) player.inv[i] = null; break; } } }
  updHotbar(); renderGui();
}
function doCraft(shift) {
  const [g, w] = craftGrid(); let made = 0;
  do { const r = matchRecipe(g, w); if (!r) break; const it = IT[r.out];
    if (shift) { const free = player.inv.reduce((a, s) => a + (!s ? it.stack : (s.id === r.out ? it.stack - s.n : 0)), 0); if (free < r.n) break; addItem(r.out, r.n); }
    else { if (cursor && (cursor.id !== r.out || cursor.n + r.n > it.stack)) break; if (cursor) cursor.n += r.n; else { cursor = { id: r.out, n: r.n }; if (it.tool) cursor.d = it.tool.dur; } }
    for (let i = 0; i < g.length; i++) if (g[i]) { g[i].n--; if (!g[i].n) g[i] = null; } made++; sfx('pop', null, .4);
  } while (shift && made < 64);
  renderGui(); updHotbar();
}
function slotClick(c, i, btn, shift) {
  if (c === 'out') { doCraft(shift); return; }
  const arr = cont(c); if (!arr) return; let s = arr[i];
  if (c === 'f' && i === 2) { if (!s) return; jobPay('smelt', s.id, s.n); EV.emit('furnaceTake', { id: s.id, n: s.n }); if (shift) { const l = addItem(s.id, s.n); arr[2] = l ? { id: s.id, n: l } : null; } else if (!cursor) { cursor = s; arr[2] = null; } else if (cursor.id === s.id && cursor.n + s.n <= stackOf(s.id)) { cursor.n += s.n; arr[2] = null; } renderGui(); return; }
  if (shift && s) {
    arr[i] = null; let left = s.n;
    if (c === 'inv' && gui.type === 'furnace') { const F = FURN.get(gui.key).s; const slot = IT[s.id].smelt ? 0 : IT[s.id].fuel ? 1 : -1; if (slot >= 0) { if (!F[slot]) { F[slot] = s; left = 0; } else if (F[slot].id === s.id) { const k = Math.min(left, stackOf(s.id) - F[slot].n); F[slot].n += k; left -= k; } } }
    if (left && c === 'inv') { const range = i < 9 ? [9, 36] : [0, 9]; for (let j = range[0]; j < range[1] && left; j++) { const t = arr[j]; if (t && t.id === s.id && t.n < stackOf(s.id) && !IT[s.id].tool) { const k = Math.min(left, stackOf(s.id) - t.n); t.n += k; left -= k; } } for (let j = range[0]; j < range[1] && left; j++) if (!arr[j]) { arr[j] = Object.assign({}, s, { n: left }); left = 0; } }
    else if (left) left = addItem(s.id, left, s.d, s.e);
    if (left) arr[i] = Object.assign({}, s, { n: left });
  } else if (btn === 0) {
    if (!cursor) { cursor = s; arr[i] = null; }
    else if (!s) { arr[i] = cursor; cursor = null; }
    else if (s.id === cursor.id && !IT[s.id].tool) { const k = Math.min(cursor.n, stackOf(s.id) - s.n); s.n += k; cursor.n -= k; if (!cursor.n) cursor = null; }
    else { arr[i] = cursor; cursor = s; }
  } else {
    if (!cursor && s) { const k = Math.ceil(s.n / 2); cursor = Object.assign({}, s, { n: k }); s.n -= k; if (!s.n) arr[i] = null; }
    else if (cursor && !s) { arr[i] = Object.assign({}, cursor, { n: 1 }); cursor.n--; if (!cursor.n) cursor = null; }
    else if (cursor && s && s.id === cursor.id && s.n < stackOf(s.id)) { s.n++; cursor.n--; if (!cursor.n) cursor = null; }
  }
  renderGui(); updHotbar();
}
let mouseX = 0, mouseY = 0;
function drawCursor() { $('cur').innerHTML = cursor ? `<img src="${ICONURL[cursor.id]}" alt="">${cursor.n > 1 ? `<b>${cursor.n}</b>` : ''}` : ''; $('cur').style.left = mouseX + 'px'; $('cur').style.top = mouseY + 'px'; }
$('gui').addEventListener('input', e => { if (e.target.id === 'crs') { creaFilter = e.target.value; const tmp = document.createElement('div'); tmp.innerHTML = creativePanel(); $('clist').innerHTML = tmp.querySelector('#clist').innerHTML; } });
$('gui').addEventListener('mousedown', e => {
  const act = e.target.closest('[data-act]'); if (act && EXTACT[act.dataset.act]) { EXTACT[act.dataset.act](act, e); if (act.tagName !== 'INPUT') e.preventDefault(); return; }
  const el = e.target.closest('.slot'); const rc = e.target.closest('.rc');
  if (rc) { fillRecipe(RC[+rc.dataset.r]); return; }
  if (el && el.dataset.c) { slotClick(el.dataset.c, +el.dataset.i, e.button, e.shiftKey); e.preventDefault(); }
  else if (e.target.id === 'gui') { if (cursor) { const f = fwd(); spawnDrop(cursor.id, cursor.n, player.p.x + f.x, player.p.y + 1.4, player.p.z + f.z, cursor.d, cursor.e); cursor = null; drawCursor(); } else closeGui(); }
});
$('gui').addEventListener('contextmenu', e => e.preventDefault());
addEventListener('mousemove', e => {
  mouseX = e.clientX; mouseY = e.clientY; if (gui) { $('cur').style.left = mouseX + 'px'; $('cur').style.top = mouseY + 'px';
    const el = e.target.closest && e.target.closest('.slot,.rc'); const tip = $('tip'); let t = '';
    if (el && el.dataset.c) { const arr = el.dataset.c === 'out' ? null : cont(el.dataset.c); const s = arr ? arr[+el.dataset.i] : null; if (s) { t = IT[s.id].name; const it = IT[s.id]; if (s.e && window.enchText) t += '\n' + enchText(s); if (it.food) t += `\nNahrung: +${it.food}`; if (it.tool && it.tool.type !== 'bow') t += `\nSchaden: ${it.tool.dmg}`; if (it.tool) t += `\nHaltbarkeit: ${s.d ?? it.tool.dur}/${it.tool.dur}`; } else if (el.dataset.c === 'out') { const [g, w] = craftGrid(); const r = matchRecipe(g, w); if (r) t = IT[r.out].name; } }
    else if (el && el.dataset.r) t = recipeText(RC[+el.dataset.r]);
    tip.style.display = t ? 'block' : 'none'; tip.textContent = t; tip.style.left = Math.min(innerWidth - 240, mouseX + 16) + 'px'; tip.style.top = (mouseY + 12) + 'px'; return; }
  if (!running || !player.alive) return;
  if (locked || fallbackLook) { const k = SENS; player.yaw -= e.movementX * k; player.pitch = clamp(player.pitch - e.movementY * k, -1.55, 1.55); }
});
function furnaceTick(dt) {
  for (const [k, f] of FURN) {
    const [i, fu, o] = f.s; const res = i && IT[i.id].smelt; const can = res && (!o || (o.id === res && o.n < stackOf(res)));
    if (f.burn > 0) f.burn -= dt;
    if (f.burn <= 0 && can && fu && IT[fu.id].fuel) { f.burn = f.burnMax = IT[fu.id].fuel; fu.n--; if (!fu.n) f.s[1] = null; }
    if (f.burn > 0 && can) { f.cook += dt; if (f.cook >= 5) { f.cook = 0; i.n--; if (!i.n) f.s[0] = null; if (o) o.n++; else f.s[2] = { id: res, n: 1 }; if (window.BW_SMELTBONUS && Math.random() < BW_SMELTBONUS() && f.s[2] && f.s[2].n < stackOf(res)) f.s[2].n++; if (gui && gui.key === k) renderGui(); } } else f.cook = Math.max(0, f.cook - dt * 2);
    if (f.burn < 0) f.burn = 0;
    const [x, y, z] = k.split(',').map(Number); const m = getM(x, y, z); const lit = f.burn > 0 ? 8 : 0;
    if ((m & 8) !== lit || TORCHES.has(k) !== !!lit) { META.set(k, (m & 7) | lit); if (lit) TORCHES.set(k, [.72, 7]); else TORCHES.delete(k); for (let dx = -16; dx <= 16; dx += 16) for (let dz = -16; dz <= 16; dz += 16) markDirty(x + dx, z + dz); }
    if (lit && Math.abs(x - player.p.x) < 24 && Math.abs(z - player.p.z) < 24 && Math.random() < dt * 4) { const fd = [[0, 1], [1, 0], [0, -1], [-1, 0]][m & 3]; const fx = x + .5 + fd[0] * .52, fz = z + .5 + fd[1] * .52;
      particles(fx + (Math.random() - .5) * .4 * Math.abs(fd[1]), y + .3, fz + (Math.random() - .5) * .4 * Math.abs(fd[0]), Math.random() < .5 ? [1, .6, .15] : [1, .85, .3], 1, .02, .25, -.6);
      if (Math.random() < .4) particles(x + .5 + (Math.random() - .5) * .5, y + 1.05, z + .5 + (Math.random() - .5) * .5, [.45, .45, .45], 1, .02, .8, -2); }
    if (gui && gui.key === k) { const fl = $('fl'), fp = $('fp'); if (fl) fl.style.height = (f.burnMax ? f.burn / f.burnMax * 100 : 0) + '%'; if (fp) fp.style.width = (f.cook / 5 * 100) + '%'; }
    if (lit && Math.random() < dt * .6) sfx('fire', { x: x + .5, y, z: z + .5 }, .5);
  }
}

// ===================== Halten & Ansicht der Hand =====================
const hand = new THREE.Group(); hand.position.set(.42, -.42, -.7); camera.add(hand); let swingT = 0, SWINGN = 0, prevSwing = 0;
const armMat = new THREE.MeshLambertMaterial({ color: 0xd6a27c, depthTest: false });
function heldUpdate() {
  while (hand.children.length) hand.remove(hand.children[0]); const s = held();
  let m; if (!s) { m = new THREE.Group(); const a = new THREE.Mesh(new THREE.BoxGeometry(.15, .15, .62), armMat); a.position.set(0, 0, -.31); m.add(a); m.rotation.set(.2, .24, 0); }
  else { m = itemMesh(s.id, .34); const it = IT[s.id]; if (it.block && (BD[it.block].shape === 'cube' || it.block === 23)) { m.rotation.set(.15, .75, 0); m.position.set(0, .02, 0); } else { m.rotation.set(0, -.6, .15); m.position.set(.02, .08, 0); } }
  m.traverse(o => { if (o.material) { o.material = o.material.clone(); o.material.depthTest = false; } }); m.renderOrder = 10; hand.add(m);
}

// ===================== Zielen / Abbauen / Bauen =====================
const fwd = () => new V3(-Math.sin(player.yaw) * Math.cos(player.pitch), Math.sin(player.pitch), -Math.cos(player.yaw) * Math.cos(player.pitch));
function rayBox(o, d, b) { let tmin = -1e9, tmax = 1e9, n = null; for (let a = 0; a < 3; a++) { const k = 'xyz'[a]; if (Math.abs(d[k]) < 1e-9) { if (o[k] < b[a] || o[k] > b[a + 3]) return null; continue; } let t1 = (b[a] - o[k]) / d[k], t2 = (b[a + 3] - o[k]) / d[k]; let na = -Math.sign(d[k]); if (t1 > t2) { [t1, t2] = [t2, t1]; } if (t1 > tmin) { tmin = t1; n = [0, 0, 0]; n[a] = na; } tmax = Math.min(tmax, t2); if (tmin > tmax) return null; } return tmin >= 0 ? { t: tmin, n } : null; }
function raycast(o, d, max) {
  let x = Math.floor(o.x), y = Math.floor(o.y), z = Math.floor(o.z); const sx = Math.sign(d.x), sy = Math.sign(d.y), sz = Math.sign(d.z);
  const tdx = Math.abs(1 / d.x), tdy = Math.abs(1 / d.y), tdz = Math.abs(1 / d.z);
  let tx = (sx > 0 ? x + 1 - o.x : o.x - x) * tdx, ty = (sy > 0 ? y + 1 - o.y : o.y - y) * tdy, tz = (sz > 0 ? z + 1 - o.z : o.z - z) * tdz; let n = [0, 0, 0], t = 0;
  for (let i = 0; i < 64 && t <= max; i++) {
    const id = getB(x, y, z);
    if (id && !BD[id].fluid) { const b = BD[id]; if (b.shape === 'cube') return { x, y, z, id, n, t }; const bs = shapeBoxes(id, getM(x, y, z), x, y, z); if (bs) for (const bb of bs) { const h = rayBox(o, d, [x + bb[0], y + bb[1], z + bb[2], x + bb[3], y + bb[4], z + bb[5]]); if (h && h.t <= max) return { x, y, z, id, n: h.n, t: h.t, box: bb }; } }
    if (tx < ty && tx < tz) { x += sx; t = tx; tx += tdx; n = [-sx, 0, 0]; } else if (ty < tz) { y += sy; t = ty; ty += tdy; n = [0, -sy, 0]; } else { z += sz; t = tz; tz += tdz; n = [0, 0, -sz]; }
  }
  return null;
}
function eye() { return new V3(player.p.x, player.p.y + (player.sneak ? 1.5 : 1.62), player.p.z); }
let target = null, targetMob = null, mine = null, attackCd = 0, useCd = 0, eatT = 0, bowT = 0;
function updTarget() {
  const o = eye(), d = fwd(); target = raycast(o, d, 5); targetMob = null; let best = target ? target.t : 4;
  for (const m of mobs) { if (m.dead) continue; const h = rayBox(o, d, [m.p.x - m.hw, m.p.y, m.p.z - m.hw, m.p.x + m.hw, m.p.y + m.h, m.p.z + m.hw]); if (h && h.t < Math.min(best, 4)) { best = h.t; targetMob = m; } }
  if (targetMob) target = null;
  if (target) { const bb = target.box || [0, 0, 0, 1, 1, 1]; selBox.visible = true; selBox.position.set(target.x + (bb[0] + bb[3]) / 2, target.y + (bb[1] + bb[4]) / 2, target.z + (bb[2] + bb[5]) / 2); selBox.scale.set(bb[3] - bb[0] + .004, bb[4] - bb[1] + .004, bb[5] - bb[2] + .004); } else selBox.visible = false;
}
function breakTime(bid, s) { const d = BD[bid]; if (d.hard === Infinity) return Infinity; const t = s && IT[s.id].tool; const right = t && d.tool === t.type; const ef = right && s.e && s.e.effizienz ? s.e.effizienz * s.e.effizienz + 1 : 0; const speed = right ? t.speed + ef : (t && t.type === 'sword' && d.leaves ? 1.5 : 1); const can = !d.tier || (right && t.tier >= d.tier); return { t: Math.max(.05, d.hard * (can ? 1.5 : 5) / speed), can }; }
function breakBlock(x, y, z, harvest) {
  const id = getB(x, y, z); const d = BD[id]; const m = getM(x, y, z);
  if (!id || !EV.emit('blockBreak', { x, y, z, id, harvest })) return;
  if (player.gm === 0) { const k = pk(x, y, z); if (!PLACED.has(k)) jobPay('brk', id); } PLACED.delete(pk(x, y, z));
  sfx('break', { x: x + .5, y: y + .5, z: z + .5 }, 1, 1, d.snd); particles(x + .5, y + .5, z + .5, tileAvg[texOf(id, 3, m)], 12, .35, 3);
  setB(x, y, z, 0);
  if (harvest) { let drop = typeof d.drop === 'function' ? d.drop() : d.drop, dn = d.dropN || 1; const hs = held(), en = hs && hs.e;
    if (en && en.behutsamkeit && IT[id] && id !== 25) { drop = id; dn = 1; } else if (en && en.glueck && drop && IT[drop] && !IT[drop].block) dn *= 1 + Math.floor(Math.random() * (en.glueck + 1));
    const dev = { x, y, z, id, drop, n: dn, m }; EV.emit('blockDrops', dev); if (dev.drop) spawnDrop(dev.drop, dev.n, x + .5, y + .3, z + .5); }
  if (id === 24 && getB(x, y + 1, z) === 25) setB(x, y + 1, z, 0); if (id === 25 && getB(x, y - 1, z) === 24) setB(x, y - 1, z, 0);
  if (id === 16) { const f = FURN.get(pk(x, y, z)); if (f) f.s.forEach(s => s && spawnDrop(s.id, s.n, x + .5, y + .5, z + .5)); FURN.delete(pk(x, y, z)); }
  const up = getB(x, y + 1, z); if (up === 24 || (up && up !== 22 && !BD[up].solid)) { const ud = BD[up]; setB(x, y + 1, z, 0); if (up === 24) setB(x, y + 2, z, 0); if (player.gm !== 1 && typeof ud.drop === 'number' && ud.drop) spawnDrop(ud.drop, 1, x + .5, y + 1.3, z + .5); }
  EV.emit('blockBroken', { x, y, z, id, harvest });
}
function facing() { const f = fwd(); return Math.abs(f.x) > Math.abs(f.z) ? (f.x > 0 ? 1 : 3) : (f.z > 0 ? 0 : 2); }
function entBlocks(x, y, z, id, m) { const bs = shapeBoxes(id, m); if (!bs || !BD[id].solid) return false; for (const e of [player, ...mobs]) { if (e.dead) continue; for (const b of bs) if (e.p.x - e.hw < x + b[3] && e.p.x + e.hw > x + b[0] && e.p.y < y + b[4] && e.p.y + e.h > y + b[1] && e.p.z - e.hw < z + b[5] && e.p.z + e.hw > z + b[2]) return true; } return false; }
const replaceable = id => id === 0 || id === 22;
function interact() {
  if (!target || player.gm === 3) return false; const { x, y, z, id } = target; const hs = held();
  if (hs && hs.id === 130 && BD[id].plant && player.gm !== 2) { if (growTree(x, y, z, id === 43)) { jobPay('plant'); particles(x + .5, y + .5, z + .5, [.4, .9, .3], 10, .4, 2); if (player.gm !== 1) consumeHeld(); } else toast('Zu wenig Platz für einen Baum'); return true; }
  if (player.sneak) return false; const u = BD[id].use; if (!u) return false;
  if (!EV.emit('interact', { x, y, z, id })) return true;
  if (u === 'cmd') { if (player.gm !== 1) { toast('Befehlsblöcke kann man nur im Kreativmodus bearbeiten'); return true; } openGui('cmd', pk(x, y, z)); return true; }
  if (u === 'button') { pressButton(x, y, z); return true; }
  if (u === 'gen') { openGui('gen', pk(x, y, z)); return true; }
  if (u === 'table') { openGui('table'); return true; }
  if (u === 'furnace') { const k = pk(x, y, z); if (!FURN.has(k)) FURN.set(k, newFurn()); openGui('furnace', k); return true; }
  if (u === 'door') { const by = id === 25 ? y - 1 : y; const m = getM(x, by, z) ^ 4; setB(x, by, z, 24, m); if (getB(x, by + 1, z) === 25) setB(x, by + 1, z, 25, m); sfx('door', { x, y, z }, 1, m & 4 ? 1 : .8); return true; }
  if (u === 'trapdoor') { const m = getM(x, y, z) ^ 4; setB(x, y, z, 26, m); sfx('door', { x, y, z }, 1, 1.2); return true; }
  if (u === 'bed') { player.spawn = [x + .5, y + 1, z + .5]; if (sunY() < -.02) { if (mobs.some(m => m.C.hostile && !m.dead && m.p.distanceTo(player.p) < 8)) { toast('Du kannst jetzt nicht schlafen, Monster sind in der Nähe'); return true; } sleep(); } else toast('Spawnpunkt gesetzt. Schlafen geht nur nachts.'); return true; }
  return false;
}
function sleep() { $('fade').style.opacity = 1; sfx('sleep', null, .8); setTimeout(() => { if (dayT > .2 && !NET.client) { ECO.day = (ECO.day || 0) + 1; EV.emit('newDay', { day: ECO.day }); } dayT = 0.01; mobs.filter(m => m.C.hostile && !m.C.boss).forEach(m => m.remove()); saveGame(); toast('Guten Morgen!'); $('fade').style.opacity = 0; }, 1300); }
function place() {
  if (player.gm === 2 || player.gm === 3) return false;
  const s = held(); if (!s || !target) return false; const it = IT[s.id]; if (!it.block) return false; const bid = it.block;
  let x = target.x + target.n[0], y = target.y + target.n[1], z = target.z + target.n[2];
  if (replaceable(target.id)) { x = target.x; y = target.y; z = target.z; }
  if (y < 0) { toast('Unter Höhe 0 kann man nicht bauen – dort ist nur die Leere'); return true; }
  if (y >= WH) { toast('Höher als ' + (WH - 1) + ' kann man nicht bauen'); return true; }
  if (!replaceable(getB(x, y, z))) return false;
  const f = facing(); let m = 0;
  if (bid === 16 || BD[bid].oriented) m = (f + 2) % 4; else if (bid === 14) m = f & 1; else if (bid === 24 || bid === 26) m = f; else if (bid === 23) m = f;
  if (entBlocks(x, y, z, bid, m)) return false;
  if ((bid === 27 || bid === 39 || bid === 40) && !BD[getB(x, y - 1, z)].opaque) { toast('Das braucht festen Boden darunter'); return false; }
  if (BD[bid].plant && ![1, 2, 37].includes(getB(x, y - 1, z))) { toast('Setzlinge brauchen Erde oder Gras'); return false; }
  if (!EV.emit('blockPlace', { x, y, z, id: bid })) return false;
  if (bid === 24) { if (!replaceable(getB(x, y + 1, z)) || !BD[getB(x, y - 1, z)].solid || entBlocks(x, y + 1, z, 25, m)) return false; setB(x, y, z, 24, m); setB(x, y + 1, z, 25, m); }
  else setB(x, y, z, bid, BD[bid].oriented || bid === 14 || bid === 26 || bid === 23 ? m : undefined);
  if (bid === 16) FURN.set(pk(x, y, z), newFurn());
  const pkey = pk(x, y, z); PLACED.add(pkey); if (bid === 38) CMDB.set(pkey, { cmd: '', mode: 0, always: false }); if (bid === 41 && GENS.get(pkey)) GENS.get(pkey).o = LOCALKEY;
  if (player.gm === 0) { if (!PAIDPOS.has(pkey)) { PAIDPOS.add(pkey); jobPay('place'); } if (BD[bid].plant) jobPay('plant'); }
  sfx('place', { x: x + .5, y: y + .5, z: z + .5 }, 1, 1, BD[bid].snd); if (player.gm !== 1) consumeHeld(); swingT = .25; EV.emit('blockPlaced', { x, y, z, id: bid }); return true;
}
function attack() {
  if (attackCd > 0) return; const s = held(); const t = s && IT[s.id].tool; const dmg = t && t.type !== 'bow' ? t.dmg : 1;
  swingT = .25; attackCd = .38; sfx('swing', null, .5); player.exh += .1;
  if (targetMob) { targetMob.byPlayer = true; const crit = !player.onGround && player.v.y < 0; const aev = { dmg: dmg * (crit ? 1.5 : 1), mob: targetMob, stack: s }; EV.emit('playerAttack', aev); const tm = targetMob; tm.damage(Math.max(1, aev.dmg | 0), player.p); EV.emit('playerHit', { mob: tm, stack: s }); sfx('hit', targetMob.p, .9); if (crit) particles(targetMob.p.x, targetMob.p.y + 1, targetMob.p.z, [1, 1, .6], 6, .3, 2); if (t) useDurability(s); }
}
function shootBow() {
  const s = held(); const pow = Math.min(1, bowT / 1); bowT = 0; if (pow < .15) return;
  const GP = typeof ITKEY !== 'undefined' && ITKEY.giftpfeil; let ai = GP ? player.inv.findIndex(q => q && q.id === GP) : -1; const poison = ai >= 0; if (ai < 0) ai = player.inv.findIndex(q => q && q.id === 127); if (ai < 0) { toast('Keine Pfeile'); return; }
  const en = (s && s.e) || {}; if (!en.unendlichkeit || player.gm === 1) { player.inv[ai].n--; if (!player.inv[ai].n) player.inv[ai] = null; }
  const d = fwd(); const a = new Arrow(eye().addScaledVector(d, .4), d.multiplyScalar(32 * pow), player); a.power = pow * (1 + .25 * (en.staerke || 0)); if (en.flamme) a.flame = true; if (en.unendlichkeit) a.noPickup = true; if (poison) { a.poison = true; a.noPickup = true; } arrows.push(a); sfx('bow', null, .8); useDurability(s); updHotbar();
}
function dropHeld(all) { const s = held(); if (!s) return; const n = all ? s.n : 1; const d = fwd(); const dr = new Drop(s.id, n, player.p.x + d.x * .6, player.p.y + 1.4, player.p.z + d.z * .6, s.d, s.e); dr.v.set(d.x * 5, 3, d.z * 5); dr.age = -1; drops.push(dr); consumeHeld(n); }

// ===================== Spieler-Update =====================
let lastW = 0;
function die(reason) { if (!player.alive) return; player.alive = false; player.hp = 0; sfx('die', null, 1); if (!RULES.keepInventory) for (let i = 0; i < 36; i++) { const s = player.inv[i]; if (s) spawnDrop(s.id, s.n, player.p.x, player.p.y + 1, player.p.z, s.d, s.e); player.inv[i] = null; } updHotbar(); heldUpdate(); if (gui) closeGui(); if (chatOpen) closeChat(); document.exitPointerLock && document.exitPointerLock(); $('dmsg').textContent = (reason ? reason + ' ' : '') + (RULES.keepInventory ? 'Dein Inventar bleibt erhalten.' : 'Deine Gegenstände liegen noch dort, wo du gestorben bist.'); $('death').style.display = 'flex'; if (NET.active) NET.chat(myName() + ' ist gestorben.', true); EV.emit('death', { reason, pos: player.p.clone() }); }
function respawn() { player.alive = true; player.hp = 20; player.food = 20; player.sat = 5; player.exh = 0; player.p.set(...player.spawn); player.v.set(0, 0, 0); player.fallY = null; let n = 0; while (aabbHit(player) && n++ < 40) player.p.y++; $('death').style.display = 'none'; updStats(); lockPointer(); EV.emit('respawn', {}); }
function updatePlayer(dt) {
  const pl = player; if (!pl.alive) return;
  pl.hurtT = Math.max(0, pl.hurtT - dt);
  const ctl = !gui; const f = new V3(-Math.sin(pl.yaw), 0, -Math.cos(pl.yaw)), r = new V3(Math.cos(pl.yaw), 0, -Math.sin(pl.yaw));
  let mx = 0, mz = 0; if (ctl) { if (KB.down('vor')) mz += 1; if (KB.down('zurueck')) mz -= 1; if (KB.down('rechts')) mx += 1; if (KB.down('links')) mx -= 1; if (keys.ArrowLeft) pl.yaw += dt * 2.2; if (keys.ArrowRight) pl.yaw -= dt * 2.2; if (keys.ArrowUp) pl.pitch = Math.min(1.55, pl.pitch + dt * 1.8); if (keys.ArrowDown) pl.pitch = Math.max(-1.55, pl.pitch - dt * 1.8); }
  const flying = pl.flying && (pl.gm === 1 || pl.gm === 3 || pl.canFly); if (!flying) pl.flying = false;
  pl.sneak = ctl && !flying && KB.down('schleichen');
  if (mz <= 0 || (pl.food <= 6 && pl.gm === 0) || pl.sneak) pl.sprint = false;
  const water = inWater(pl.p.x, pl.p.y + .4, pl.p.z), headW = inWater(pl.p.x, pl.p.y + 1.62, pl.p.z) && pl.gm !== 3;
  let sp = flying ? (pl.sprint ? 21 : 10.9) * (pl.gm === 3 ? 1.25 : 1) : pl.sneak ? 1.4 : pl.sprint ? 5.7 : 4.3; if (!flying) { if (eatT > 0 || bowT > 0) sp *= .35; if (water) sp *= .55; sp *= pl.spMul || 1; }
  const len = Math.hypot(mx, mz) || 1; const tvx = (f.x * mz + r.x * mx) / len * sp, tvz = (f.z * mz + r.z * mx) / len * sp;
  const acc = Math.min(1, dt * (flying ? 8 : pl.onGround ? 14 : water ? 4 : 2.5)); pl.v.x += (tvx * (mx || mz ? 1 : 0) - pl.v.x) * acc; pl.v.z += (tvz * (mx || mz ? 1 : 0) - pl.v.z) * acc;
  if (flying) { const up = ctl && KB.down('springen') ? 1 : 0, dn = ctl && KB.down('schleichen') ? 1 : 0; pl.v.y += ((up - dn) * 8.5 - pl.v.y) * Math.min(1, dt * 10); pl.fallY = null; }
  else if (water) { pl.v.y -= 9 * dt; pl.v.y *= Math.pow(.92, dt * 60); if (ctl && KB.down('springen')) pl.v.y = Math.min(pl.v.y + 26 * dt, 3.4); pl.fallY = null; }
  else { pl.v.y -= 28 * (typeof gravAt === 'function' ? gravAt(pl.p.x) : 1) * dt; if (pl.v.y < -60) pl.v.y = -60; if (ctl && KB.down('springen') && pl.onGround) { pl.v.y = 8.6 * (pl.jumpMul || 1) - 14 * (typeof gravAt === 'function' ? gravAt(pl.p.x) : 1) * Math.min(dt, .05); /* gleiche Sprunghöhe bei jeder Bildrate */ pl.exh += pl.sprint ? .2 : .05; if (pl.sprint) { pl.v.x += f.x * 1.5; pl.v.z += f.z * 1.5; } } }
  // An einer Kante aus Wasser/Lava herausklettern: Springen halten + gegen die Kante schwimmen (wie in Minecraft)
  pl.wetT = water ? 0 : (pl.wetT ?? 9) + dt; if (!flying && ctl && KB.down('springen') && pl.hitWall && pl.wetT < .3 && !headW) { pl.v.y = Math.max(pl.v.y, 6.5); pl.fallY = null; }
  if (!flying && water !== pl.inWaterPrev && water && pl.v.y < -4) sfx('splash', null, .8); pl.inWaterPrev = water;
  const ox = pl.p.x, oz = pl.p.z;
  if (pl.gm === 3) { pl.p.addScaledVector(pl.v, dt); pl.onGround = false; if (pl.p.y < -5) pl.p.y = -5; if (pl.p.y > WH + 40) pl.p.y = WH + 40; }
  else {
    const wasGround = pl.onGround; moveEnt(pl, dt); if (flying && pl.onGround && pl.gm === 1 && !KB.down('springen')) pl.flying = false;
    if (pl.sneak && wasGround && !water) { const test = (x, z) => { const sv = pl.p.clone(); pl.p.set(x, pl.p.y - .1, z); const h = aabbHit(pl); pl.p.copy(sv); return h; }; if (!test(pl.p.x, pl.p.z)) { if (test(ox, pl.p.z)) pl.p.x = ox; else if (test(pl.p.x, oz)) pl.p.z = oz; else { pl.p.x = ox; pl.p.z = oz; } pl.onGround = true; } }
    if (!pl.onGround && !water && !flying) { if (pl.fallY === null || pl.p.y > pl.fallY) pl.fallY = pl.p.y; }
    else if (pl.onGround) { if (pl.fallY !== null) { const fd = pl.fallY - pl.p.y; if (fd > 3.4) { let fdmg = Math.floor(fd - 3); if (pl.voidWrap) { if (Math.min(pl.hp, pl.wrapHp ?? pl.hp) < (pl.maxHp || 20) / 2) { pl.fallY = null; pl.voidWrap = false; die('Mit weniger als der Hälfte deiner Leben überlebt man den Sturz aus dem Himmel nicht.'); return; } fdmg = Math.min(fdmg, Math.max(0, Math.ceil(pl.hp) - 2)); } /* ab 50 % Leben bleibt nach dem Leere-Sturz immer mindestens 1 Herz */ if (fdmg > 0) { pl.hurtT = 0; pl.damage(fdmg, null, false, 'fall'); } } } pl.fallY = null; pl.voidWrap = false; }
    // Leere: unter Höhe 0 gibt es keinen Boden. Ab Höhe -8 schadet die Leere, ab -48 ist man verloren.
    // Skyblock: Wer in die Leere fällt, stürzt an derselben X/Z-Stelle von oben wieder herein
    const skyWrap = WTYPE === 'sky' && (typeof dimKind !== 'function' || dimKind(pl.p.x) === 'overworld');
    if (skyWrap && pl.p.y < -16 && pl.gm !== 3) {       pl.p.y = WH + 24; pl.v.set(pl.v.x * .3, Math.max(pl.v.y, -14), pl.v.z * .3); pl.fallY = pl.p.y; if (!pl.voidWrap) pl.wrapHp = pl.hp; pl.voidWrap = true; voidK = 0;
      particles(pl.p.x, pl.p.y + 1, pl.p.z, [.6, .5, .9], 20, 1, 1, 0); sfx('sleep', null, .5, 1.6); toast('Die Leere spuckt dich oben wieder aus …'); }
    if (pl.p.y < -8 && !skyWrap && (pl.gm === 0 || pl.gm === 2)) { voidT -= dt; if (voidT <= 0) { voidT = .5; pl.hurtT = 0; pl.damage(4, null, false, 'void'); } }
    if (pl.p.y < -48 && !skyWrap) { die('Du bist ins Leere gefallen.'); return; }
  }
  // Schritte
  const hv = Math.hypot(pl.p.x - ox, pl.p.z - oz); if (pl.onGround && !water) { pl.stepD += hv; pl.exh += hv * (pl.sprint ? .1 : .01); if (pl.stepD > 1.7) { pl.stepD = 0; const b = BD[getB(Math.floor(pl.p.x), Math.floor(pl.p.y - .2), Math.floor(pl.p.z))]; sfx('step', null, 1, 1, b.snd); } }
  // Hunger & Regeneration
  if (pl.gm === 0 || pl.gm === 2) {
  pl.exh += dt * .012; if (pl.exh >= 4) { pl.exh -= 4; if (pl.sat > 0) pl.sat = Math.max(0, pl.sat - 1); else pl.food = Math.max(0, pl.food - 1); updStats(); }
  if (pl.food >= 18 && pl.hp < 20) { pl.regenT += dt; if (pl.regenT > 3) { pl.regenT = 0; pl.hp = Math.min(20, pl.hp + 1); pl.exh += 3; updStats(); } } else pl.regenT = 0;
  if (pl.food <= 0) { pl.starveT += dt; if (pl.starveT > 4) { pl.starveT = 0; pl.hurtT = 0; pl.damage(1, null, false, 'starve'); } } else pl.starveT = 0;
  if (headW) { pl.air = (pl.air ?? 10) - dt; if (pl.air < 0) { pl.air = 1; pl.hurtT = 0; pl.damage(2, null, false, 'drown'); } } else pl.air = 10;
  }
  $('water').style.display = headW ? 'block' : 'none';
  // Aktionen
  attackCd -= dt; useCd -= dt; if (swingT > prevSwing + .001) SWINGN++; swingT = Math.max(0, swingT - dt); prevSwing = swingT;
  if (ctl && (locked || fallbackLook) && pl.gm !== 3) {
    updTarget();
    const s = held();
    if (lmb) {
      if (targetMob || (window.avatarAim && avatarAim())) { attack(); mine = null; }
      else if (target && pl.gm === 1) { if (attackCd <= 0) { attackCd = .2; swingT = .25; breakBlock(target.x, target.y, target.z, false); } mine = null; }
      else if (target && pl.gm === 0) {
        if (!mine || mine.x !== target.x || mine.y !== target.y || mine.z !== target.z) mine = { x: target.x, y: target.y, z: target.z, t: 0, snd: 0 };
        const bt = breakTime(target.id, s); mine.t += dt; mine.snd -= dt; if (mine.snd <= 0) { mine.snd = .24; sfx('dig', { x: target.x + .5, y: target.y + .5, z: target.z + .5 }, 1, 1, BD[target.id].snd); swingT = .25; }
        if (bt.t !== Infinity && mine.t >= bt.t) { breakBlock(target.x, target.y, target.z, bt.can); if (BD[target.id] && BD[target.id].hard > 0 && s && IT[s.id].tool) useDurability(s); pl.exh += .005; mine = null; }
        else if (bt.t !== Infinity) { crackM.visible = true; crackM.position.set(target.x + .5, target.y + .5, target.z + .5); crackM.material.map = crackTex[Math.min(5, Math.floor(mine.t / bt.t * 6))]; }
      } else { mine = null; if (attackCd <= 0) { swingT = .25; attackCd = .38; } }
    } else mine = null;
    if (!mine) crackM.visible = false;
    if (rmb) {
      const it = s && IT[s.id];
      if (targetMob && useCd <= 0 && !EV.emit('interactMob', { mob: targetMob, stack: s })) { useCd = .4; }
      else if (it && it.food && pl.gm !== 1 && !(target && BD[target.id].use && !pl.sneak && eatT === 0) && !(it.plantOn && target && eatT === 0 && it.plantOn(target))) {
        if (pl.food >= 20) { if (eatT === 0 && useCd <= 0) { toast('Du bist satt – deine Hungerleiste ist voll'); useCd = 1.5; } }
        else { eatT += dt; if (Math.floor(eatT / .22) !== Math.floor((eatT - dt) / .22)) { sfx('eat', null, .7); const e = eye().addScaledVector(fwd(), .5); particles(e.x, e.y - .2, e.z, tileAvgIcon(s.id), 3, .1, 1.5); }
          if (eatT >= 1.6) { eatT = 0; pl.food = Math.min(20, pl.food + it.food); pl.sat = Math.min(pl.food, pl.sat + it.sat); consumeHeld(); sfx('burp', null, .6); EV.emit('ate', { it }); updStats(); toast(it.bad ? 'Bäh, verrottet …' : 'Lecker! +' + it.food + ' Hunger'); } }
      } else if (it && it.bow) bowT += dt;
      else if (useCd <= 0) { useCd = .22; if (!interact()) { if (!place()) EV.emit('useItem', { id: s ? s.id : 0, target }); } else { useCd = .35; rmbHeldUse = true; } }
    } else { if (bowT > 0) shootBow(); eatT = 0; }
  } else { selBox.visible = false; crackM.visible = false; }
  $('eat').style.display = eatT > 0 ? 'block' : 'none'; $('eat').firstChild.style.width = (eatT / 1.6 * 100) + '%';
}
let rmbHeldUse = false;
const iconAvg = {};
function tileAvgIcon(id) { if (iconAvg[id]) return iconAvg[id]; const c = IT[id].icon, d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let r = 0, g = 0, b = 0, n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 100) { r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; } return iconAvg[id] = n ? [r / n / 255, g / n / 255, b / n / 255] : [1, 1, 1]; }

// ===================== Kamera, Himmel =====================
let bobT = 0;
function updateCamera(dt) {
  const pl = player; const e = eye(); const hv = Math.hypot(pl.v.x, pl.v.z); if (pl.onGround) bobT += hv * dt * 1.6;
  const bob = Math.min(hv / 5, 1) * .045 * (window.BW_SHAKE ?? 1); camKick = Math.max(0, camKick - dt);
  camera.position.set(e.x, e.y + Math.abs(Math.sin(bobT * Math.PI)) * bob, e.z);
  camera.rotation.set(0, 0, 0); camera.rotation.order = 'YXZ'; camera.rotation.y = pl.yaw; camera.rotation.x = pl.pitch; camera.rotation.z = camKick * (window.BW_SHAKE ?? 1) * Math.sin(performance.now() / 40) * .6 + Math.sin(bobT * Math.PI) * bob * .3;
  const tf = FOV_OVERRIDE ? FOV_OVERRIDE : pl.sprint ? 80 : bowT > 0 ? 72 - Math.min(1, bowT) * 12 : 72; camera.fov += (tf - camera.fov) * Math.min(1, dt * 8); camera.updateProjectionMatrix();
  const sw = swingT > 0 ? Math.sin((1 - swingT / .25) * Math.PI) : 0;
  if (!held() && eatT <= 0 && bowT <= 0) { /* leere Hand: Arm aus der Schulter unten rechts, Schlag schräg nach vorn zur Bildmitte */ const by = Math.abs(Math.sin(bobT * Math.PI)) * bob * 1.2; hand.rotation.set(sw * .22, sw * .28, -sw * .06); hand.position.set(.44 - sw * .09, -.43 - by + sw * .07, -.26 - sw * .14); }
  else { hand.rotation.set(-sw * .9 - (eatT > 0 ? .4 + Math.sin(eatT * 25) * .1 : 0), sw * .3 + (bowT > 0 ? .6 : 0), 0); hand.position.set(.42 - sw * .1 - (bowT > 0 ? .2 : 0), -.42 - Math.abs(Math.sin(bobT * Math.PI)) * bob * 1.2 + (eatT > 0 ? .1 : 0), -.7 - sw * .1); }
  LST.x = e.x; LST.y = e.y; LST.z = e.z; LST.yaw = pl.yaw;
  { const r = lightRaw(Math.floor(e.x), Math.floor(e.y), Math.floor(e.z)); const br = r < 0 ? 1 : Math.max(.12, LCURVE[r >> 4], LCURVE[r & 15] * 1.1); hand.traverse(o => { if (o.material && o.material.color) { const ud = o.material.userData; if (!ud.base) ud.base = o.material.color.clone(); o.material.color.copy(ud.base).multiplyScalar(Math.min(1, br)); } }); }
}
// ---------- Kamera-Ansichten wie in Minecraft (F5): Ego-Sicht → 3rd Person hinten → 3rd Person vorne ----------
let CAMMODE = 0, selfAv = null, selfHeldId = -1; const CAM_NAMES = ['Ego-Sicht', '3rd Person (hinten)', '3rd Person (vorne)'];
function cycleCamera() { CAMMODE = (CAMMODE + 1) % 3; toast('Kamera: ' + CAM_NAMES[CAMMODE]); try { localStorage.setItem('bw-cam', CAMMODE); } catch (e) { } }
try { CAMMODE = +(localStorage.getItem('bw-cam') || 0) % 3; } catch (e) { }
function camThird(dt) {
  const third = CAMMODE > 0 && player.alive && player.gm !== 3;
  hand.visible = !third; const cr = $('cross'); if (cr) cr.style.visibility = third ? 'hidden' : '';
  if (!third) { if (selfAv) selfAv.g.visible = false; return; }
  if (!selfAv) { selfAv = makeAvatar(typeof myName === 'function' ? myName() : 'Ich'); selfAv.g.children.forEach(c => { if (c.isSprite) c.visible = false; }); }
  const a = selfAv, pl = player; a.g.visible = true; a.g.position.set(pl.p.x, pl.p.y, pl.p.z); a.g.rotation.y = pl.yaw + Math.PI; a.head.rotation.x = -pl.pitch * .8;
  const sp = Math.hypot(pl.v.x, pl.v.z); a.ph += sp * dt * (pl.onGround ? 1.6 : .4); const sw = Math.sin(a.ph) * Math.min(.9, sp * .2) * (pl.sneak ? .5 : 1);
  const hit = swingT > 0 ? Math.sin((1 - swingT / .25) * Math.PI) : 0;
  a.legs[0].rotation.x = sw; a.legs[1].rotation.x = -sw; a.arms[0].rotation.x = -sw; a.arms[1].rotation.x = sw + hit * 1.6 + (bowT > 0 ? 1.4 : 0) + (eatT > 0 ? 1.2 + Math.sin(eatT * 25) * .15 : 0);
  a.g.position.y -= pl.sneak ? .15 : 0;
  // gehaltener Gegenstand in der Hand
  const hs = held(), hid = hs ? hs.id : 0; if (hid !== selfHeldId) { selfHeldId = hid; if (a.item) { a.arms[1].remove(a.item); a.item = null; } if (hid) { try { const m = itemMesh(hid, .42); m.position.set(0, -.68, -.12); m.rotation.set(-Math.PI / 2, 0, 0); a.arms[1].add(m); a.item = m; } catch (e) { } } }
  // Licht wie die Umgebung
  { const r = lightRaw(Math.floor(pl.p.x), Math.floor(pl.p.y + 1), Math.floor(pl.p.z)); const br = r < 0 ? 1 : Math.max(.12, LCURVE[r >> 4] * UNI.uDay.value + .05, LCURVE[r & 15] * 1.1); a.g.traverse(o => { if (o.material && o.material.color && !o.isSprite) { const ud = o.material.userData; if (!ud.c0) ud.c0 = o.material.color.clone(); o.material.color.copy(ud.c0).multiplyScalar(Math.min(1, br)); } }); }
  // Kamera hinter bzw. vor den Spieler setzen, ohne durch Wände zu gehen
  const e = eye(), f = fwd(), dir = CAMMODE === 1 ? -1 : 1, want = 4; let dist = want;
  for (let t = .3; t <= want; t += .1) { const x = e.x + f.x * t * dir, y = e.y + f.y * t * dir, z = e.z + f.z * t * dir; const b = BD[getB(Math.floor(x), Math.floor(y), Math.floor(z))]; if (b && b.opaque) { dist = Math.max(.3, t - .25); break; } }
  camera.position.set(e.x + f.x * dist * dir, e.y + f.y * dist * dir, e.z + f.z * dist * dir);
  if (CAMMODE === 2) { camera.rotation.y = pl.yaw + Math.PI; camera.rotation.x = -pl.pitch; camera.rotation.z = 0; }
}
const RAINC = new THREE.Color(), DAYC = new THREE.Color(0x8ec5ff), NIGHTC = new THREE.Color(0x070b1c), DUSK = new THREE.Color(0xf08a50), tmpC = new THREE.Color();
// ---------- Die Leere: je tiefer man über dem Nichts ist, desto dunkler wird es ----------
let voidT = 0, voidK = 0, voidWarned = false;
const voidOv = document.createElement('div'); voidOv.id = 'voidOv'; voidOv.style.cssText = 'position:absolute;inset:0;pointer-events:none;opacity:0;background:radial-gradient(ellipse at center,rgba(6,2,14,.35) 0%,rgba(4,0,10,.9) 70%,#000 100%);z-index:2';
document.getElementById('hud').appendChild(voidOv);
function overVoid(x, y, z) { const bx = Math.floor(x), bz = Math.floor(z); for (let yy = Math.min(WH - 1, Math.floor(y)); yy >= 0; yy--) if (getB(bx, yy, bz)) return false; return true; }
function voidFx(dt) {
  const p = player.p; let target = 0;
  if (player.alive && (p.y < 0 || (p.y < 20 && overVoid(p.x, p.y, p.z)))) target = clamp((24 - p.y) / 32, 0, 1); // von Höhe 24 bis -8 immer dunkler
  voidK += (target - voidK) * Math.min(1, dt * 8);
  voidOv.style.opacity = voidK.toFixed(3);
  if (voidK > .01) { const k = voidK; UNI.fogFar.value *= 1 - .75 * k; UNI.fogNear.value *= 1 - .9 * k; scene.fog.near = UNI.fogNear.value; scene.fog.far = UNI.fogFar.value; const c = scene.background && scene.background.isColor ? scene.background : null; if (c) { c.multiplyScalar(1 - .85 * k); UNI.fogColor.value.copy(c); scene.fog.color.copy(c); }
    if (Math.random() < dt * 25 * k) particles(p.x + (Math.random() - .5) * 8, p.y - 3 - Math.random() * 3, p.z + (Math.random() - .5) * 8, [.25, .12, .4], 1, .1, 3, -1); }
  if (p.y < 6 && target > .3 && !voidWarned) { voidWarned = true; toast('⚠ Die Leere – tiefer als Höhe 0 gibt es keinen Boden!'); sfx('hurt', null, .3, .4); }
  if (target === 0) voidWarned = false;
}
function updateSky() {
  const a = dayT * Math.PI * 2, sy = Math.sin(a), cx = Math.cos(a); const df = clamp(sy * 3 + .45, .1, 1);
  UNI.uDay.value = df * (1 - .35 * WEATHER.k); tmpC.copy(NIGHTC).lerp(DAYC, clamp(sy * 2.5 + .4, 0, 1)); const dusk = Math.max(0, 1 - Math.abs(sy) * 5) * .5; tmpC.lerp(DUSK, dusk * (1 - WEATHER.k)); tmpC.lerp(RAINC.copy(tmpC).multiplyScalar(.25).addScalar(.18 * df), WEATHER.k * .75);
  if (inWater(camera.position.x, camera.position.y, camera.position.z)) tmpC.setRGB(.08, .18, .45);
  scene.background = tmpC; UNI.fogColor.value.copy(tmpC); scene.fog.color.copy(tmpC);
  const far = RD * 16 - 2; const near = inWater(camera.position.x, camera.position.y, camera.position.z) ? 2 : far * .6; const ff = inWater(camera.position.x, camera.position.y, camera.position.z) ? 18 : far;
  const fm = window.FOGMUL || 1; UNI.fogNear.value = near * fm * fm; UNI.fogFar.value = ff * fm; scene.fog.near = near * fm * fm; scene.fog.far = ff * fm;
  amb.intensity = (.2 + .55 * df) * (1 - .3 * WEATHER.k); sunL.intensity = .55 * df * (1 - .6 * WEATHER.k); sunM.visible = moonM.visible = WEATHER.k < .7; stars.visible = WEATHER.k < .5;
  const c = camera.position; sunM.position.set(c.x + cx * 300, c.y + sy * 300, c.z + 40); sunM.lookAt(c); moonM.position.set(c.x - cx * 300, c.y - sy * 300, c.z - 40); moonM.lookAt(c);
  stars.position.copy(c); stars.material.opacity = clamp(-sy * 3, 0, 1);
}

// ===================== Eingabe =====================
const canvas = renderer.domElement;
function lockPointer() {
  if (!running || gui || !player.alive) return;
  try { const r = canvas.requestPointerLock && canvas.requestPointerLock(); if (r && r.catch) r.catch(() => { fallbackLook = true; }); } catch (e) { fallbackLook = true; }
  setTimeout(() => { if (!document.pointerLockElement && running && !gui) fallbackLook = true; }, 400);
}
document.addEventListener('pointerlockchange', () => { locked = document.pointerLockElement === canvas; if (locked) fallbackLook = false; else if (running && !gui && !chatOpen && !setOpen && player.alive && !fallbackLook) pause(); });
canvas.addEventListener('mousedown', e => { initAudio(); if (!running || gui || chatOpen) return; if (e.button === 1 && player.gm === 1 && target) { e.preventDefault(); const id = target.id === 25 ? 24 : target.id; if (IT[id]) { const i = player.inv.findIndex((q, j) => j < 9 && q && q.id === id); if (i >= 0) selectSlot(i); else { player.inv[player.sel] = { id, n: IT[id].stack }; updHotbar(); heldUpdate(); } } return; } if (!locked && !fallbackLook) { lockPointer(); return; } if (e.button === 0) { lmb = true; if (targetMob || (window.avatarAim && avatarAim())) attack(); } if (e.button === 2) { rmb = true; useCd = 0; } });
addEventListener('mouseup', e => { if (e.button === 0) lmb = false; if (e.button === 2) { rmb = false; rmbHeldUse = false; } });
canvas.addEventListener('contextmenu', e => e.preventDefault());
addEventListener('wheel', e => { if (running && !gui) selectSlot(player.sel + (e.deltaY > 0 ? 1 : -1)); }, { passive: true });
let lastSpace = 0;
addEventListener('keydown', e => {
  if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) { if (e.code === 'Escape' && gui) closeGui(); return; }
  if (['Space', 'Tab', 'F3', 'F5', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code) || KB.is(e, 'spieler') || KB.is(e, 'debug') || KB.is(e, 'kamera')) e.preventDefault();
  if (!running) return;
  if (chatOpen) return;
  if (KB.is(e, 'inventar')) { if (gui) closeGui(); else if (player.alive && player.gm !== 3) openGui('inv'); return; }
  if (e.code === 'Escape') { if (gui) closeGui(); else if (fallbackLook) pause(); return; }
  if (gui) { EV.emit('guiKey', { code: e.code, key: e.key, shift: e.shiftKey, ctrl: e.ctrlKey, gui }); return; }
  if (!EV.emit('key', { code: e.code, key: e.key, shift: e.shiftKey, ctrl: e.ctrlKey })) return;
  if (KB.is(e, 'chat') || e.code === 'Enter') { e.preventDefault(); openChat(''); return; }
  if (e.key === '/' || KB.is(e, 'befehl')) { e.preventDefault(); openChat('/'); return; }
  if (KB.is(e, 'spieler')) { $('plist').textContent = 'Spieler online\n' + NET.names().join('\n'); $('plist').style.display = 'block'; }
  if (KB.is(e, 'springen') && !e.repeat && (player.gm === 1 || player.canFly)) { const now = performance.now(); if (now - lastSpace < 300) { player.flying = !player.flying; player.v.y = 0; } lastSpace = now; }
  if (KB.is(e, 'vor') && !e.repeat) { const now = performance.now(); if (now - lastW < 280 && player.food > 6) player.sprint = true; lastW = now; }
  if (KB.is(e, 'sprinten')) player.sprint = !player.sprint;
  for (let i = 1; i <= 9; i++) if (KB.is(e, 'slot' + i)) { selectSlot(i - 1); break; }
  if (KB.is(e, 'wegwerfen')) dropHeld(e.ctrlKey);
  if (KB.is(e, 'kamera')) { e.preventDefault(); cycleCamera(); }
  if (KB.is(e, 'debug')) { const d = $('dbg'); d.style.display = d.style.display === 'block' ? 'none' : 'block'; }
  keys[e.code] = true;
});
addEventListener('keyup', e => { keys[e.code] = false; if (KB.is(e, 'spieler')) $('plist').style.display = 'none'; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; lmb = rmb = false; });

// ===================== Menü =====================
function pause() { try { if (typeof snapThumb === 'function' && started) { snapThumb(); setTimeout(renderWorlds, 50); } } catch (e) { } running = false; lmb = rmb = false; for (const k in keys) keys[k] = false; $('bPlay').textContent = 'Weiterspielen'; try { updPlaytime(true); } catch (e) { } $('menu').style.display = 'flex'; saveGame(); }
function play() { initAudio(); $('menu').style.display = 'none'; running = true; lockPointer(); }
let started = false;
$('bPlay').onclick = () => { if (!started) { started = true; } play(); };
$('bNew').onclick = () => { $('nwPanel').hidden = !$('nwPanel').hidden; };
$('nwType').onchange = () => { $('nwCheats').checked = $('nwType').value !== 'sky'; };
$('bCreate').onclick = () => { if (NET.active) NET.leave(); if (started && player.alive) saveGame(); const nwName = ($('nwName') && $('nwName').value.trim()) || ('Welt ' + (worldList().length + 1)); const nid = 'w' + Date.now().toString(36); worldAdd(nid, nwName); WID = nid; try { localStorage.setItem('bw-cur', nid); } catch (e) { }
  const wantPack = $('nwPack') ? $('nwPack').value : curPack(); { try { localStorage.setItem('bw-pending-world', JSON.stringify({ wtype: $('nwType').value, gm: +$('nwGm').value, cheats: $('nwCheats').checked })); localStorage.setItem('bw-pack', JSON.stringify(wantPack)); } catch (e) { } $('loading').textContent = wantPack !== curPack() ? 'Modpack wird gewechselt …' : 'Neue Welt wird erzeugt …'; $('loading').style.display = 'flex'; location.reload(); return; } $('loading').style.display = 'flex'; setTimeout(() => { startWorld(null, { wtype: $('nwType').value, gm: +$('nwGm').value, cheats: $('nwCheats').checked }); saveGame(); $('loading').style.display = 'none'; $('nwPanel').hidden = true; if ($('nwName')) $('nwName').value = ''; renderWorlds(); started = true; play(); }, 30); };
try { $('mpName').value = myName(); } catch (e) { }
$('mpName').onchange = () => { const n = $('mpName').value.replace(/[^\wäöüÄÖÜß-]/g, '').slice(0, 16); if (n) try { localStorage.setItem('bw-name', n); } catch (e) { } };
function mpStatus(t, bad) { $('mpStatus').textContent = t; $('mpStatus').style.color = bad ? '#ffb0a0' : '#d8f0c0'; }
// ---------- Einladungslink: Wer ihn öffnet, landet direkt in der Welt des Hosts ----------
function onClaude() { try { return /(^|\.)(claude\.ai|claudeusercontent\.com|anthropic\.com)$/i.test(location.hostname) || location.origin === 'null' || !!(window.claude && window.claude.use); } catch (e) { return true; } }
function inviteLink(code) { try { if (!/^https?:$/.test(location.protocol) || onClaude() || !(NET.tr instanceof PeerTransport)) return null; const u = new URL(location.href); u.hash = ''; u.search = ''; u.searchParams.set('join', code); return u.toString(); } catch (e) { return null; } }
function showInvite(code) { const link = inviteLink(code); const st = $('mpStatus'); st.classList.remove('err');
  st.innerHTML = link ? 'Server läuft! Schick deinen Freunden diesen Einladungslink:<br><input class="tin dark" id="mpLink" readonly style="width:100%;margin:6px 0" value="' + link + '"><button class="btn" id="bCopyLink">Link kopieren</button> ' + (navigator.share ? '<button class="btn" id="bShareLink">Teilen …</button>' : '') + '<br><small>Code zum Eintippen: ' + code + '</small>'
    : 'Server läuft! Code: <b>' + code + '</b> – gib ihn deinen Freunden. (Einladungslinks gibt es nur in der Version auf deiner eigenen Seite, z. B. GitHub Pages.)';
  const cp = $('bCopyLink'); if (cp) cp.onclick = () => { const i = $('mpLink'); i.select(); (navigator.clipboard ? navigator.clipboard.writeText(link) : Promise.reject()).then(() => cp.textContent = 'Kopiert ✓').catch(() => { document.execCommand('copy'); cp.textContent = 'Kopiert ✓'; }); };
  const sh = $('bShareLink'); if (sh) sh.onclick = () => navigator.share({ title: 'Blockwelt', text: 'Spiel mit mir Blockwelt!', url: link }).catch(() => { });
  if (link) sysMsg('Einladungslink: ' + link + ' (auch mit /einladen)'); }
cmd(['einladen', 'invite', 'link'], { cheat: false, desc: 'Einladungslink zu deinem Server', run(a, ctx) { if (!NET.host) { ctx.out(NET.client ? 'Nur der Host kann einladen.' : 'Starte zuerst im Menü unter Multiplayer einen Server.', '#ffb070'); return; } const l = inviteLink(NET.code); ctx.out(l ? 'Einladungslink: ' + l : 'Code: ' + NET.code); if (l && navigator.clipboard) navigator.clipboard.writeText(l).then(() => ctx.out('In die Zwischenablage kopiert.')).catch(() => { }); } });
$('bHost').onclick = async () => { $('mpName').onchange(); initAudio(); if (NET.active) { mpStatus('Du bist schon online.'); return; } mpStatus('Server wird gestartet …'); try { const code = await NET.startHost($('mpCheats').checked); showInvite(code); $('bLeave').hidden = false; } catch (e) { mpStatus(e.message, true); } };
$('bJoin').onclick = async () => { $('mpName').onchange(); initAudio(); if (NET.active) NET.leave(); saveGame(); mpStatus('Verbinde …'); try { await NET.join($('mpCode').value, myName()); mpStatus('Verbunden!'); $('bLeave').hidden = false; started = true; play(); } catch (e) { NET.leave(); mpStatus(e.message, true); } };
$('bLeave').onclick = () => { const wasClient = NET.client; NET.leave(); $('bLeave').hidden = true; mpStatus('Offline.'); if (wasClient) startWorld(loadGame()); };
$('bResp').onclick = () => { initAudio(); respawn(); };
const bind = (id, out, fn) => { const el = $(id); const upd = () => { $(out).textContent = el.value; fn(+el.value); }; el.oninput = upd; upd(); };
bind('sRd', 'oRd', v => { RD = v; try { localStorage.setItem('bw-rd', v); } catch (e) { } });
bind('sVol', 'oVol', v => { VOL = v / 100; if (MG) MG.gain.value = VOL; });
bind('sSens', 'oSens', v => { SENS = v * .0003; });
try { const r = localStorage.getItem('bw-rd'); if (r) { $('sRd').value = r; RD = +r; $('oRd').textContent = r; } } catch (e) { }

// ===================== Hauptschleife =====================
let lastT = performance.now(), saveT = 30, fpsN = 0, fpsT = 0, fps = 0;
function frame() {
  requestAnimationFrame(frame); const now = performance.now(); let dt = Math.min(.05, (now - lastT) / 1000); lastT = now;
  fpsN++; fpsT += dt; if (fpsT > 1) { fps = fpsN; fpsN = 0; fpsT = 0; }
  if (running) {
    if (RULES.doDaylightCycle) { const d0 = dayT; dayT = (dayT + dt / DAYLEN) % 1; if (dayT < d0 && !NET.client) { ECO.day = (ECO.day || 0) + 1; EV.emit('newDay', { day: ECO.day }); } }
    updatePlayer(dt);
    for (let i = mobs.length - 1; i >= 0; i--) if (mobs[i]) mobs[i].update(dt);
    if (!isFinite(player.p.x + player.p.y + player.p.z) || !isFinite(player.v.x + player.v.y + player.v.z)) { player.v.set(0, 0, 0); if (player.okP) player.p.copy(player.okP); else player.p.set(...player.spawn); player.fallY = null; } else (player.okP || (player.okP = player.p.clone())).copy(player.p); // Schutz vor kaputter Position
    for (let i = arrows.length - 1; i >= 0; i--) arrows[i] && arrows[i].update(dt);
    for (let i = drops.length - 1; i >= 0; i--) drops[i] && drops[i].update(dt);
    updParticles(dt); furnaceTick(dt); modelTick(dt); fluidTick(dt); lavaTick(dt); dimTick(dt); spawnLoop(dt); extTick(dt);
    toastT -= dt; if (toastT < 0) $('toast').style.opacity = 0; nameT -= dt; if (nameT < 0) $('iname').style.opacity = 0;
    saveT -= dt; if (saveT < 0) { saveT = 30; saveGame(); }
    if ($('dbg').style.display === 'block') { const p = player.p; $('dbg').textContent = `Blockwelt  ${fps} FPS  ·  ${GMN[player.gm]}${WTYPE === 'sky' ? ' · Skyblock' : ''}\n${typeof dimName === 'function' ? dimName(p.x) + '\n' : ''}XYZ: ${(typeof relX === 'function' ? relX(p.x) : p.x).toFixed(1)} / ${p.y.toFixed(1)} / ${p.z.toFixed(1)}\nChunk: ${Math.floor(p.x / 16)}, ${Math.floor(p.z / 16)}\nZeit: ${(dayT * 24 + 6) % 24 | 0} Uhr · ${WEATHER.rain ? 'Regen' : 'klar'}  Mobs: ${mobs.length}\nLicht: ${lightAt(Math.floor(player.p.x), Math.floor(player.p.y), Math.floor(player.p.z))} (Block ${blockLight(Math.floor(player.p.x), Math.floor(player.p.y), Math.floor(player.p.z))}, Himmel ${skyLight(Math.floor(player.p.x), Math.floor(player.p.y), Math.floor(player.p.z))}) · Monster ab ≤ ${RULES.spawnLightLevel}\nHunger: ${player.food}  Sättigung: ${player.sat.toFixed(1)}`; }
  }
  NET.tick(dt); updateChunks(); updateCamera(dt); camThird(dt); updateSky(); voidFx(dt); renderer.render(scene, camera);
}
addEventListener('beforeunload', saveGame); document.addEventListener('visibilitychange', () => { if (document.hidden) saveGame(); });
function curPack() { return (window.Blockwelt && Blockwelt.pack && Blockwelt.pack.id) || ''; }
function BW_BOOT() { let pend = null; try { pend = JSON.parse(localStorage.getItem('bw-pending-world') || 'null'); localStorage.removeItem('bw-pending-world'); } catch (e) { }
  if (pend) { startWorld(null, pend); WORLD_READY = true; saveGame(); $('bPlay').textContent = 'Spielen'; $('loading').style.display = 'none'; frame(); toast('Neue Welt mit ' + (curPack() ? Blockwelt.pack.name : 'Vanilla') + ' erstellt'); joinFromLink(); return; }
  { const s0 = loadGame(); if (s0 && typeof s0.pack === 'string' && s0.pack !== curPack() && Blockwelt.packs && (s0.pack === '' || Blockwelt.packs[s0.pack]) && !sessionStorage.getItem('bw-packswitch')) { try { sessionStorage.setItem('bw-packswitch', '1'); localStorage.setItem('bw-pack', JSON.stringify(s0.pack)); } catch (e) { } location.reload(); return; } try { sessionStorage.removeItem('bw-packswitch'); } catch (e) { } }
  const s = loadGame(); startWorld(s); WORLD_READY = true; if (s) $('bPlay').textContent = 'Weiterspielen'; $('loading').style.display = 'none'; frame(); joinFromLink(); hostFromHandover(); }
// Host-Übergabe: nach dem Neuladen unter demselben Code weiter hosten (der alte Host gibt den Code nach ein paar Sekunden frei)
function hostFromHandover() { let h = null; try { h = JSON.parse(localStorage.getItem('bw-hostcode') || 'null'); localStorage.removeItem('bw-hostcode'); } catch (e) { } if (!h || !h.code) return; let n = 0; mpStatus && mpStatus('Server wird übernommen …');
  const go = async () => { n++; try { await NET.startHost(h.cheats, h.code); showInvite && showInvite(h.code); $('bLeave').hidden = false; sysMsg('Du bist jetzt der Host. Deine Mitspieler verbinden sich gleich neu.'); started = true; play(); } catch (e) { NET.leave(); if (n < 15) setTimeout(go, 2000); else errMsg('Übernahme fehlgeschlagen: ' + e.message); } }; setTimeout(go, 1500); }
// Einladungslink geöffnet (…?join=CODE): direkt beitreten
window.onClaude = onClaude;
function joinFromLink() { let code = null; try { code = new URLSearchParams(location.search).get('join') || localStorage.getItem('bw-autojoin'); localStorage.removeItem('bw-autojoin'); } catch (e) { } if (!code || !/^[A-Za-z0-9]{6}$/.test(code)) return;
  try { history.replaceState(null, '', location.pathname); } catch (e) { }
  $('mpCode').value = code.toUpperCase(); const name = (() => { try { return localStorage.getItem('bw-name'); } catch (e) { return null; } })();
  const go = async () => { if (NET.active) NET.leave(); saveGame(); mpStatus('Verbinde mit der Welt deines Freundes …'); try { await NET.join(code, myName()); mpStatus('Verbunden!'); $('bLeave').hidden = false; started = true; play(); } catch (e) { NET.leave(); mpStatus(e.message + ' – prüfe, ob der Host noch online ist.', true); } };
  if (name) go(); else { mpStatus('Du wurdest eingeladen! Gib deinen Namen ein und tippe auf „Beitreten“.'); try { $('mpName').focus(); } catch (e) { } } }
