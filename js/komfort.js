// ===================== Komfort & Barrierefreiheit =====================
// Grafikstufen & FPS-Limit, Kamerawackeln, Schriftgröße & -art, Farbenblind-Filter, Untertitel, Musik (generativ oder eigene Dateien),
// eigene Tondateien für Geräusche, Gamepad, Handy-Optionen (Knopfgröße, Linkshänder, Auto-Springen) und ein Tutorial.
// Alles landet im Einstellungsmenü (Taste .) im Reiter „Komfort“ und wird in localStorage („bw-opt“) gemerkt.
const BW_OPT = Object.assign({ gfx: 'normal', fps: 0, shake: 100, uiz: 100, font: 'arial', cb: 'aus', subs: false, music: true, musVol: 45, musPause: true, tSize: 100, tSens: 100, lefty: false, autoJump: TOUCH, pad: true, tut: true }, (() => { try { return JSON.parse(localStorage.getItem('bw-opt') || '{}'); } catch (e) { return {}; } })());
window.BW_OPT = BW_OPT;
function optSave() { try { localStorage.setItem('bw-opt', JSON.stringify(BW_OPT)); } catch (e) { } applyOpts(); }
// ---------- Grafik ----------
const GFX = { niedrig: { pr: .6, part: .35, rd: 3 }, normal: { pr: 1, part: 1, rd: 0 }, hoch: { pr: Math.min(window.devicePixelRatio || 1, 2), part: 1, rd: 0 } };
const _particles = particles; particles = function (x, y, z, col, n, ...r) { const m = (GFX[BW_OPT.gfx] || GFX.normal).part; if (m < 1) { n = Math.floor(n * m + Math.random()); if (n <= 0) return; } return _particles(x, y, z, col, n, ...r); };
let fpsLast = 0; const _raf = window.requestAnimationFrame.bind(window);
window.requestAnimationFrame = cb => { if (cb !== frame || !BW_OPT.fps) return _raf(cb); const wait = 1000 / BW_OPT.fps - (performance.now() - fpsLast); if (wait > 2) return setTimeout(() => _raf(t => { fpsLast = performance.now(); cb(t); }), wait - 1); return _raf(t => { fpsLast = performance.now(); cb(t); }); };
// ---------- Farbenblind-Filter (Daltonisierung als SVG-Farbmatrix) ----------
const CBSIM = { protanopie: [[.567, .433, 0], [.558, .442, 0], [0, .242, .758]], deuteranopie: [[.625, .375, 0], [.7, .3, 0], [0, .3, .7]], tritanopie: [[.95, .05, 0], [0, .433, .567], [0, .475, .525]] };
function cbMatrix(k) { const S = CBSIM[k]; const E = k === 'tritanopie' ? [[1, 0, .7], [0, 1, .7], [0, 0, 0]] : [[0, 0, 0], [.7, 1, 0], [.7, 0, 1]]; const I = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  const D = I.map((r, i) => r.map((v, j) => v - S[i][j])); const ED = E.map(r => [0, 1, 2].map(j => r.reduce((a, v, k2) => a + v * D[k2][j], 0))); const M = I.map((r, i) => r.map((v, j) => v + ED[i][j])); return M.map(r => r.join(' ') + ' 0 0').join(' ') + ' 0 0 0 1 0'; }
const cbSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); cbSvg.setAttribute('width', 0); cbSvg.setAttribute('height', 0); cbSvg.style.position = 'absolute'; cbSvg.innerHTML = '<filter id="bwcb" color-interpolation-filters="sRGB"><feColorMatrix id="bwcbm" type="matrix" values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 1 0"/></filter>'; document.body.appendChild(cbSvg);
// ---------- Schrift ----------
const optCss = document.createElement('style'); document.head.appendChild(optCss);
const FONTS = { arial: 'Arial,Helvetica,sans-serif', verdana: 'Verdana,Geneva,sans-serif', lesbar: '"Comic Sans MS","Trebuchet MS",Verdana,sans-serif', fett: 'Arial,Helvetica,sans-serif' };
function applyOpts() {
  const g = GFX[BW_OPT.gfx] || GFX.normal; renderer.setPixelRatio(TOUCH ? Math.min(g.pr, 1) : g.pr); renderer.setSize(innerWidth, innerHeight);
  if (g.rd && RD > g.rd) { RD = g.rd; try { $('sRd').value = RD; $('oRd').textContent = RD; } catch (e) { } }
  window.BW_SHAKE = BW_OPT.shake / 100;
  const z = BW_OPT.uiz / 100; const cb = BW_OPT.cb;
  if (CBSIM[cb]) document.getElementById('bwcbm').setAttribute('values', cbMatrix(cb));
  optCss.textContent = `html body *:not(.cmd):not(code){font-family:${FONTS[BW_OPT.font] || FONTS.arial}!important}${BW_OPT.font === 'fett' ? 'html body *{font-weight:700!important}' : ''}
    #hud>*:not(#cross):not(#water):not(#hurt):not(#fade),#gui .gwrap,#gui>.gp,#setm .sp,#menu .panel,#death>*{zoom:${z}}
    canvas{filter:${CBSIM[cb] ? 'url(#bwcb)' : cb === 'kontrast' ? 'contrast(1.35) saturate(1.25)' : 'none'}}
    #tui .b,#tui .stick{zoom:${BW_OPT.tSize / 100}} #tui.lefty{transform:scaleX(-1)} #tui.lefty .b,#tui.lefty .stick{transform:scaleX(-1)}
    #bwsubs{position:absolute;right:12px;bottom:170px;display:flex;flex-direction:column;align-items:flex-end;gap:2px;pointer-events:none;z-index:6}
    #bwsubs div{background:rgba(0,0,0,.65);color:#fff;padding:2px 8px;font-size:15px;min-width:180px;display:flex;justify-content:space-between;gap:10px}
    #bwtut{position:absolute;left:12px;top:70px;max-width:320px;background:rgba(10,20,30,.82);border:2px solid #ffd84a;color:#fff;padding:8px 12px;font-size:15px;pointer-events:auto;z-index:7}
    #bwtut b{color:#ffd84a} #bwtut button{margin:6px 6px 0 0;font-size:13px;padding:3px 8px;cursor:pointer} #bwpadcur{position:fixed;width:18px;height:18px;border:3px solid #ffd84a;border-radius:50%;z-index:99;pointer-events:none;display:none;transform:translate(-50%,-50%)}`;
  const tui = document.getElementById('tui'); if (tui) tui.classList.toggle('lefty', !!BW_OPT.lefty);
  if (typeof musicApply === 'function') musicApply();
}
addEventListener('resize', () => setTimeout(() => { const g = GFX[BW_OPT.gfx] || GFX.normal; renderer.setPixelRatio(TOUCH ? Math.min(g.pr, 1) : g.pr); }, 50));
// ---------- Untertitel ----------
const SUBN = { pig: 'Schwein grunzt', pigHurt: 'Schwein quiekt', cow: 'Kuh muht', cowHurt: 'Kuh verletzt', sheep: 'Schaf blökt', sheepHurt: 'Schaf verletzt', chicken: 'Huhn gackert', chickenHurt: 'Huhn verletzt', zombie: 'Zombie stöhnt', skeleton: 'Skelett klappert', spider: 'Spinne zischt', slime: 'Schleim blubbert', blaze: 'Glutgeist faucht', magma: 'Magmawürfel platscht', fireball: 'Feuerball', enderman: 'Enderman', teleport: 'Teleport', villager: 'Dorfbewohner murmelt', roar: 'Lautes Brüllen', slam: 'Schwerer Schlag', shriek: 'Kreischen', hum: 'Unheimliches Summen', crystal: 'Kristall klingt', donner: 'Donner', hurt: 'Du nimmst Schaden', hit: 'Treffer', bow: 'Schuss', thunk: 'Aufprall', door: 'Tür / Mechanismus', splash: 'Platschen', glass: 'Glas zerbricht', fire: 'Feuer knistert', die: 'Tod', note: 'Notenblock', break: 'Block bricht', burp: 'Gegessen', sleep: 'Ruhiger Klang' };
const subBox = document.createElement('div'); subBox.id = 'bwsubs'; document.getElementById('hud').appendChild(subBox); const SUBS = new Map();
function subAdd(name, pos) { const t = SUBN[name]; if (!t || !BW_OPT.subs) return; let dir = ''; if (pos) { const dx = pos.x - LST.x, dz = pos.z - LST.z, d = Math.hypot(dx, dz); if (d > 1.5) { const a = Math.atan2(dx, dz) - (LST.yaw + Math.PI); const s = Math.sin(a), c = Math.cos(a); dir = Math.abs(s) > Math.abs(c) ? (s > 0 ? '◀' : '▶') : (c > 0 ? '▼' : '▲'); dir = (s > .38 ? '◀ ' : s < -.38 ? '▶ ' : '') + (c < -.5 ? '▲' : c > .5 ? '▼' : ''); } }
  const k = t; const e = SUBS.get(k) || { el: document.createElement('div'), n: 0 }; e.n++; e.t = 3; e.el.innerHTML = '<span>' + t + (e.n > 1 ? ' ×' + e.n : '') + '</span><span>' + dir + '</span>'; if (!SUBS.has(k)) { SUBS.set(k, e); subBox.appendChild(e.el); } }
setInterval(() => { for (const [k, e] of SUBS) { e.t -= .25; e.el.style.opacity = Math.min(1, e.t); if (e.t <= 0) { e.el.remove(); SUBS.delete(k); } } }, 250);
// ---------- Eigene Tondateien (IndexedDB) ----------
const CUST = {}, CUSTRAW = {}; let MUSFILES = [];
const idb = () => new Promise((res, rej) => { const r = indexedDB.open('blockwelt-sounds', 1); r.onupgradeneeded = () => r.result.createObjectStore('s'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
async function sndPut(k, buf) { const db = await idb(); await new Promise((res, rej) => { const tx = db.transaction('s', 'readwrite'); tx.objectStore('s').put(buf, k); tx.oncomplete = res; tx.onerror = () => rej(tx.error); }); }
async function sndDel(k) { const db = await idb(); await new Promise(res => { const tx = db.transaction('s', 'readwrite'); tx.objectStore('s').delete(k); tx.oncomplete = res; }); delete CUST[k]; delete CUSTRAW[k]; MUSFILES = MUSFILES.filter(m => m !== k); }
async function sndLoadAll() { try { const db = await idb(); const all = await new Promise(res => { const out = {}; const tx = db.transaction('s'); const st = tx.objectStore('s'); const c = st.openCursor(); c.onsuccess = () => { const cur = c.result; if (cur) { out[cur.key] = cur.value; cur.continue(); } else res(out); }; }); for (const k in all) CUSTRAW[k] = all[k]; MUSFILES = Object.keys(all).filter(k => k.startsWith('musik:')); decodeAll(); } catch (e) { } }
function decodeAll() { if (!AC) return; for (const k in CUSTRAW) if (!CUST[k]) { const b = CUSTRAW[k].slice(0); AC.decodeAudioData(b).then(buf => { CUST[k] = buf; }).catch(() => { }); } }
sndLoadAll(); const _ia = initAudio; initAudio = function () { const had = !!AC; _ia(); if (!had && AC) { decodeAll(); musicApply(); } };
const _sfx = sfx; sfx = function (name, pos, vol = 1, pitch = 1, mat) { subAdd(name, pos); const buf = CUST['ton:' + name];
  if (buf && AC && MG) { let v = vol, pan = 0; if (pos) { const dx = pos.x - LST.x, dy = pos.y - LST.y, dz = pos.z - LST.z, d = Math.hypot(dx, dy, dz); v *= Math.max(0, 1 - d / 26); if (v < .01) return; if (d > .5) pan = (dx * Math.cos(LST.yaw) - dz * Math.sin(LST.yaw)) / d; }
    const g = AC.createGain(); g.gain.value = v; let out = g; if (AC.createStereoPanner) { const p = AC.createStereoPanner(); p.pan.value = clamp(pan, -1, 1) * .75; g.connect(p); p.connect(MG); } else g.connect(MG); const s = AC.createBufferSource(); s.buffer = buf; s.playbackRate.value = pitch || 1; s.connect(out); s.start(); return; }
  return _sfx(name, pos, vol, pitch, mat); };
const SNDLIST = ['break', 'place', 'step', 'dig', 'hit', 'hurt', 'die', 'bow', 'eat', 'burp', 'pop', 'door', 'splash', 'glass', 'fire', 'swing', 'zombie', 'skeleton', 'spider', 'slime', 'cow', 'pig', 'sheep', 'chicken', 'villager', 'enderman', 'blaze', 'donner', 'note', 'sleep'];
// ---------- Musik ----------
let MUS = null; // { g, next, mood, state, until }
const SCALES = { tag: [0, 2, 4, 7, 9], nacht: [0, 3, 5, 7, 10], hoehle: [0, 2, 3, 7, 9], nether: [0, 1, 4, 5, 7, 8], end: [0, 2, 4, 6, 8, 10], kampf: [0, 3, 5, 6, 7, 10] };
const ROOT = { tag: 60, nacht: 57, hoehle: 50, nether: 48, end: 62, kampf: 52 };
const mtof = n => 440 * Math.pow(2, (n - 69) / 12);
function moodNow() { const p = player.p; const k = typeof dimKind === 'function' ? dimKind(p.x) : 'overworld'; if (mobs.some(m => (m.C.boss || m.C.miniboss) && !m.dead && m.p.distanceTo(p) < 24)) return 'kampf'; if (k === 'nether') return 'nether'; if (k === 'end') return 'end';
  if (p.y < topAt(Math.floor(p.x), Math.floor(p.z)) - 6) return 'hoehle'; return isDay() ? 'tag' : 'nacht'; }
function mNote(t, f, dur, vol, type, att = .02) { const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(MUS.g); o.start(t); o.stop(t + dur + .05); }
let musStep = 0, mel = 2, fileSrc = null;
function musicApply() { if (!AC) return; if (!MUS) { const g = AC.createGain(); g.connect(AC.destination); MUS = { g, next: 0, state: 'spielt', until: AC.currentTime + 120 }; } MUS.g.gain.value = BW_OPT.music ? BW_OPT.musVol / 100 * VOL * .5 : 0; if (!BW_OPT.music && fileSrc) { try { fileSrc.stop(); } catch (e) { } fileSrc = null; } }
setInterval(() => { if (!AC || !MUS || !BW_OPT.music || !running) return; const now = AC.currentTime;
  if (BW_OPT.musPause && now > MUS.until) { if (MUS.state === 'spielt') { MUS.state = 'pause'; MUS.until = now + 60 + Math.random() * 90; } else { MUS.state = 'spielt'; MUS.until = now + 100 + Math.random() * 80; } }
  const mood = moodNow(); if (mood === 'kampf' && MUS.state === 'pause') { MUS.state = 'spielt'; MUS.until = now + 60; } if (MUS.state === 'pause') return;
  // eigene Musikdateien haben Vorrang
  if (MUSFILES.length) { if (!fileSrc) { const k = MUSFILES[Math.floor(Math.random() * MUSFILES.length)]; const b = CUST[k]; if (!b) return; fileSrc = AC.createBufferSource(); fileSrc.buffer = b; fileSrc.connect(MUS.g); fileSrc.onended = () => { fileSrc = null; MUS.state = 'pause'; MUS.until = AC.currentTime + 40 + Math.random() * 60; }; fileSrc.start(); } return; }
  const bpm = mood === 'kampf' ? 132 : mood === 'nether' ? 84 : 72, beat = 60 / bpm / 2; if (MUS.next < now) MUS.next = now + .05;
  while (MUS.next < now + .5) { const t = MUS.next, sc = SCALES[mood], r = ROOT[mood]; const deg = i => r + sc[((i % sc.length) + sc.length) % sc.length] + 12 * Math.floor(i / sc.length);
    if (musStep % 16 === 0) { const ch = [0, 2, 4].map(i => deg(i + [0, 3, 4, 2][(musStep / 16 | 0) % 4])); for (const n of ch) mNote(t, mtof(n - 12), beat * 16, .05, 'triangle', 1.2); mNote(t, mtof(deg([0, 3, 4, 2][(musStep / 16 | 0) % 4]) - 24), beat * 8, .07, 'sine', .3); }
    const dens = mood === 'kampf' ? .8 : mood === 'hoehle' || mood === 'end' ? .25 : .4; if (Math.random() < dens && musStep % 2 === 0) { mel = clamp(mel + Math.floor(Math.random() * 5) - 2, -2, 9); mNote(t, mtof(deg(mel) + (mood === 'end' ? 12 : 0)), beat * (mood === 'kampf' ? 1.5 : 3), .045, mood === 'nether' ? 'sawtooth' : 'sine', .01); }
    if (mood === 'kampf' && musStep % 2 === 0) mNote(t, mtof(deg(0) - 24), beat * .9, .06, 'square', .005);
    MUS.next += beat; musStep++; } }, 200);
// ---------- Gamepad ----------
const padCur = document.createElement('div'); padCur.id = 'bwpadcur'; document.body.appendChild(padCur); let pcx = innerWidth / 2, pcy = innerHeight / 2, padPrev = [], padOn = false;
const kcode = id => KB.code(id); const setK = (id, v) => { const c = kcode(id); if (c) keys[c] = v; };
const fireK = id => { const code = kcode(id); if (!code) return; dispatchEvent(new KeyboardEvent('keydown', { code, bubbles: true })); setTimeout(() => dispatchEvent(new KeyboardEvent('keyup', { code, bubbles: true })), 40); };
const mouseAt = (type, el, x, y) => el.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0 }));
function padTick(dt) { if (!BW_OPT.pad || !navigator.getGamepads) return; const gp = [...navigator.getGamepads()].find(g => g && g.connected); if (!gp) { if (padOn) { padOn = false; padCur.style.display = 'none'; ['vor', 'zurueck', 'links', 'rechts', 'springen', 'schleichen'].forEach(k => setK(k, false)); } return; }
  if (!padOn) { padOn = true; toast('🎮 Gamepad verbunden – A springen, RT abbauen, LT benutzen, X Inventar, Start Pause'); }
  const B = gp.buttons.map(b => b.pressed || b.value > .5), ax = gp.axes, dz = v => Math.abs(v) < .18 ? 0 : v; const pr = i => B[i] && !padPrev[i];
  const inMenu = !!gui || !running || setOpen || chatOpen;
  if (inMenu) { padCur.style.display = 'block'; pcx = clamp(pcx + dz(ax[0]) * 700 * dt + dz(ax[2] || 0) * 300 * dt, 0, innerWidth); pcy = clamp(pcy + dz(ax[1]) * 700 * dt + dz(ax[3] || 0) * 300 * dt, 0, innerHeight); padCur.style.left = pcx + 'px'; padCur.style.top = pcy + 'px';
    if (pr(0)) { padCur.style.display = 'none'; const el = document.elementFromPoint(pcx, pcy); padCur.style.display = 'block'; if (el) { mouseAt('mousedown', el, pcx, pcy); mouseAt('mouseup', el, pcx, pcy); el.click && el.click(); } }
    if (pr(1)) { if (gui) closeGui(); else if (setOpen) closeSettings(); else if (chatOpen && typeof closeChat === 'function') closeChat(); }
    if (pr(9)) { if (!running && typeof play === 'function' && !gui) play(); }
    ['vor', 'zurueck', 'links', 'rechts', 'springen'].forEach(k => setK(k, false)); lmb = false; rmb = false; padPrev = B; return; }
  padCur.style.display = 'none'; const lx = dz(ax[0]), ly = dz(ax[1]), rx = dz(ax[2] || 0), ry = dz(ax[3] || 0);
  setK('vor', ly < -.3); setK('zurueck', ly > .3); setK('links', lx < -.3); setK('rechts', lx > .3); setK('springen', B[0]); setK('schleichen', B[1]); if (pr(10)) player.sprint = !player.sprint;
  const sens = 2.8 * (BW_OPT.tSens / 100); player.yaw -= rx * Math.abs(rx) * sens * dt * 1.4; player.pitch = clamp(player.pitch - ry * Math.abs(ry) * sens * dt, -1.55, 1.55);
  lmb = B[7]; rmb = B[6]; if (!B[6]) rmbHeldUse = false;
  if (pr(4)) selectSlot(player.sel - 1); if (pr(5)) selectSlot(player.sel + 1); if (pr(2)) fireK('inventar'); if (pr(3)) { if (EXTGUI.quests) openGui('quests'); }
  if (pr(9)) pause(); if (pr(8)) openChat(''); if (pr(12)) fireK('ping'); if (pr(13)) fireK('wegwerfen'); if (pr(14) && EXTGUI.skills) openGui('skills'); if (pr(15) && EXTGUI.teammap) openGui('teammap'); if (pr(11)) cycleCamera();
  padPrev = B; }
let padLast = performance.now(); setInterval(() => { const n = performance.now(); padTick(Math.min(.05, (n - padLast) / 1000)); padLast = n; }, 16);
// ---------- Handy: Auto-Springen & Empfindlichkeit ----------
let ajT = 0; setInterval(() => { if (!BW_OPT.autoJump || !running || gui || !player.alive || player.flying) return; ajT -= .05; const moving = KB.down('vor') || KB.down('links') || KB.down('rechts') || KB.down('zurueck');
  if (moving && player.onGround && player.hitWall && ajT <= 0) { const f = new THREE.Vector3(player.v.x, 0, player.v.z); if (f.lengthSq() < .01) f.set(-Math.sin(player.yaw), 0, -Math.cos(player.yaw)); f.normalize(); const x = Math.floor(player.p.x + f.x * .6), z = Math.floor(player.p.z + f.z * .6), y = Math.floor(player.p.y);
    if (getB(x, y, z) && BD[getB(x, y, z)].solid && !getB(x, y + 1, z) && !getB(x, y + 2, z)) { player.v.y = 8.6; ajT = .4; } } }, 50);
// ---------- Tutorial ----------
const TUT = [
  ['Laufen', 'Lauf ein paar Schritte mit ' + '<b>{vor}{links}{zurueck}{rechts}</b>.', s => s.moved > 6],
  ['Umsehen', 'Bewege die Maus (oder wische rechts), um dich umzusehen.', s => s.looked > 2],
  ['Springen', 'Spring mit <b>{springen}</b>.', s => s.jumped],
  ['Holz sammeln', 'Halte die linke Maustaste auf einem Baumstamm, bis er zerbricht, und sammle das Holz auf.', () => tHas([7, 10, ITKEY.kirschstamm, 8, 11])],
  ['Bretter', 'Öffne das Inventar (<b>{inventar}</b>) und leg einen Stamm ins Handwerksfeld – das ergibt Bretter.', () => tHas([8, 11, ITKEY.kirschbretter])],
  ['Werkbank', 'Vier Bretter im Quadrat ergeben eine Werkbank. Stell sie mit Rechtsklick auf.', () => tHas([15]) || tNear(15)],
  ['Spitzhacke', 'Rechtsklick auf die Werkbank: 3 Bretter oben, 2 Stöcke in der Mitte = Holzspitzhacke. Stöcke: 2 Bretter übereinander.', () => tHas([110, 111, 112, 113])],
  ['Stein', 'Grab mit der Spitzhacke Stein ab – du bekommst Bruchstein.', () => tHas([4])],
  ['Licht', 'Kohle findest du im Stein. Kohle über einem Stock ergibt Fackeln – Monster meiden Licht.', () => tHas([27])],
  ['Erste Nacht', 'Die Nacht bringt Monster. Bau dir einen Unterschlupf mit Fackeln oder schlafe in einem Bett – überlebe bis zum Morgen.', s => s.day0 !== undefined && (ECO.day || 0) > s.day0],
  ['Questbuch', 'Öffne das Questbuch (<b>{questbuch}</b>) – es führt dich durch alles Weitere. Rezepte zeigt <b>{rezepte}</b>.', s => s.quests],
];
const tHas = ids => player.inv.some(s => s && ids.includes(s.id)); const tNear = id => { const p = player.p; for (let dx = -4; dx <= 4; dx++) for (let dz = -4; dz <= 4; dz++) for (let dy = -2; dy <= 2; dy++) if (getB(Math.floor(p.x) + dx, Math.floor(p.y) + dy, Math.floor(p.z) + dz) === id) return true; return false; };
let TUTS = null; try { TUTS = JSON.parse(localStorage.getItem('bw-tut') || 'null'); } catch (e) { } TUTS = TUTS || { i: 0, done: false };
const tutBox = document.createElement('div'); tutBox.id = 'bwtut'; tutBox.style.display = 'none'; document.getElementById('hud').appendChild(tutBox); const TSV = { moved: 0, looked: 0, jumped: false, quests: false, lp: null, ly: 0, day0: undefined };
const kn = id => { const want = { questbuch: 'abenteuer', rezepte: 'rezept' }[id]; const d = KB.byId[id] || (want && KB.defs.find(x => (x.label || '').toLowerCase().includes(want))); return d ? esc(KB.name(d.id)) : id; };
function tutRender() { const show = BW_OPT.tut && !TUTS.done && running && WORLD_READY && !NET.client; tutBox.style.display = show ? 'block' : 'none'; if (!show) return; const [t, d] = TUT[TUTS.i] || TUT[0];
  tutBox.innerHTML = `<div style="font-size:12px;opacity:.75">Tutorial · Schritt ${TUTS.i + 1} von ${TUT.length}</div><b>${t}</b><div>${d.replace(/\{(\w+)\}/g, (_, k) => kn(k))}</div><button data-tut="skip">Schritt überspringen</button><button data-tut="off">Tutorial beenden</button>`; }
tutBox.addEventListener('click', e => { const b = e.target.closest('[data-tut]'); if (!b) return; if (b.dataset.tut === 'off') { TUTS.done = true; toast('Tutorial beendet – in den Einstellungen (Komfort) kannst du es neu starten'); } else tutNext(); tutSave(); tutRender(); });
const tutSave = () => { try { localStorage.setItem('bw-tut', JSON.stringify(TUTS)); } catch (e) { } };
function tutNext() { TUTS.i++; if (TUTS.i >= TUT.length) { TUTS.done = true; toast('Tutorial geschafft! Viel Spaß in deiner Welt.'); if (Blockwelt.xp) Blockwelt.xp.add(20); } else sfx('pop', null, .6, 1.4); tutSave(); }
setInterval(() => { if (!BW_OPT.tut || TUTS.done || !running || NET.client) { tutRender(); return; } const p = player.p; if (TSV.lp) TSV.moved += Math.hypot(p.x - TSV.lp[0], p.z - TSV.lp[1]); TSV.lp = [p.x, p.z]; TSV.looked += Math.abs(player.yaw - TSV.ly); TSV.ly = player.yaw; if (player.v.y > 4 && !player.onGround) TSV.jumped = true; if (gui && /quest/.test(gui.type || '')) TSV.quests = true;
  if (TSV.day0 === undefined && WORLD_READY) TSV.day0 = ECO.day || 0; const step = TUT[TUTS.i]; if (step && step[2](TSV)) tutNext(); tutRender(); }, 400);
// ---------- Einstellungen: Reiter „Komfort“ ----------
(() => { const sh = document.querySelector('#setm .sh'); if (!sh) return; const b = document.createElement('button'); b.className = 'tb'; b.dataset.t = 'komfort'; b.textContent = '♿ Komfort'; sh.insertBefore(b, document.getElementById('setX')); b.onclick = () => { setTab = 'komfort'; renderSettings(); }; })();
const _rs = renderSettings; renderSettings = function () { if (setTab !== 'komfort') return _rs(); document.querySelectorAll('#setm [data-t]').forEach(b => b.classList.toggle('on', b.dataset.t === setTab)); const B = $('setB'); const o = BW_OPT;
  const sel = (k, opts) => `<select data-o="${k}">${opts.map(([v, n]) => `<option value="${v}"${String(o[k]) === String(v) ? ' selected' : ''}>${n}</option>`).join('')}</select>`;
  const rng = (k, a, b2, st = 1) => `<input type="range" min="${a}" max="${b2}" step="${st}" data-o="${k}" value="${o[k]}"><output>${o[k]}${k === 'fps' && !o[k] ? '' : ''}</output>`;
  const chk = k => `<input type="checkbox" data-o="${k}"${o[k] ? ' checked' : ''}>`;
  const row = (l, c) => `<div class="srow"><label>${l}</label>${c}</div>`;
  B.innerHTML = `<h4>Grafik</h4>${row('Grafikstufe', sel('gfx', [['niedrig', 'Niedrig (schnell)'], ['normal', 'Normal'], ['hoch', 'Hoch (scharf)']]))}${row('FPS-Limit', sel('fps', [[0, 'Unbegrenzt'], [30, '30'], [45, '45'], [60, '60']]))}${row('Kamerawackeln %', rng('shake', 0, 100, 10))}
    <h4>Lesbarkeit</h4>${row('Schriftgröße %', rng('uiz', 80, 150, 5))}${row('Schriftart', sel('font', [['arial', 'Arial (Standard)'], ['verdana', 'Verdana (breit)'], ['lesbar', 'Leicht lesbar'], ['fett', 'Fett']]))}${row('Farbsehen', sel('cb', [['aus', 'Normal'], ['protanopie', 'Rot-Schwäche (Protanopie)'], ['deuteranopie', 'Grün-Schwäche (Deuteranopie)'], ['tritanopie', 'Blau-Gelb-Schwäche (Tritanopie)'], ['kontrast', 'Hoher Kontrast']]))}${row('Untertitel für Geräusche', chk('subs'))}
    <h4>Musik & Töne</h4>${row('Musik', chk('music'))}${row('Musik-Lautstärke %', rng('musVol', 0, 100, 5))}${row('Pausen zwischen Stücken', chk('musPause'))}
    <div class="note">Eigene Tondateien (mp3/ogg/wav) ersetzen Geräusche oder werden als Musik gespielt. Sie bleiben nur in diesem Browser.</div>
    <div class="srow"><label>Geräusch ersetzen</label><select id="kSnd">${SNDLIST.map(n => `<option value="${n}">${SUBN[n] || n} (${n})</option>`).join('')}</select><label class="tb" style="cursor:pointer;white-space:nowrap">Datei wählen<input type="file" id="kSndF" accept="audio/*" hidden></label></div>
    <div class="srow"><label>Eigene Musik</label><label class="tb" style="cursor:pointer">Musikdatei hinzufügen …<input type="file" id="kMusF" accept="audio/*" multiple hidden></label><span></span></div>
    <div id="kList" class="note">${Object.keys(CUSTRAW).length ? Object.keys(CUSTRAW).map(k => `${esc(k.replace('ton:', 'Geräusch: ').replace('musik:', 'Musik: '))} <button class="tb" data-del="${esc(k)}">entfernen</button>`).join('<br>') : 'Noch keine eigenen Dateien.'}</div>
    <h4>Steuerung</h4>${row('Gamepad benutzen', chk('pad'))}${row('Auto-Springen (an Stufen)', chk('autoJump'))}${row('Umsehen-Empfindlichkeit % (Touch/Gamepad)', rng('tSens', 40, 250, 10))}${TOUCH ? row('Knopfgröße % (Handy)', rng('tSize', 70, 150, 5)) + row('Linkshänder (Steuerung spiegeln)', chk('lefty')) : ''}
    <div class="note">Gamepad: linker Stick laufen · rechter Stick umsehen · A springen · B schleichen · RT abbauen · LT benutzen · LB/RB Platz wählen · X Inventar · Y Quests · Start Pause · Steuerkreuz: ▲ Ping, ▼ wegwerfen, ◀ Fähigkeiten, ▶ Karte. In Menüs steuert der Stick einen Zeiger, A klickt, B schließt.</div>
    <h4>Tutorial</h4>${row('Tutorial-Hinweise zeigen', chk('tut'))}<div class="srow"><label>${TUTS.done ? 'abgeschlossen' : 'Schritt ' + (TUTS.i + 1) + ' von ' + TUT.length}</label><button class="tb" id="kTut">Tutorial neu starten</button><span></span></div>`;
  B.querySelectorAll('[data-o]').forEach(i => { const k = i.dataset.o; const set = () => { BW_OPT[k] = i.type === 'checkbox' ? i.checked : (i.type === 'range' || k === 'fps') ? +i.value : i.value; if (i.nextElementSibling && i.nextElementSibling.tagName === 'OUTPUT') i.nextElementSibling.textContent = i.value; optSave(); }; i.oninput = set; i.onchange = set; });
  const f1 = $('kSndF'); f1.onchange = async () => { const f = f1.files[0]; if (!f) return; const k = 'ton:' + $('kSnd').value; const buf = await f.arrayBuffer(); await sndPut(k, buf); CUSTRAW[k] = buf; delete CUST[k]; initAudio(); decodeAll(); toast('Geräusch ersetzt: ' + $('kSnd').value); renderSettings(); };
  const f2 = $('kMusF'); f2.onchange = async () => { for (const f of f2.files) { const k = 'musik:' + f.name.slice(0, 60); const buf = await f.arrayBuffer(); await sndPut(k, buf); CUSTRAW[k] = buf; if (!MUSFILES.includes(k)) MUSFILES.push(k); } initAudio(); decodeAll(); toast('Musik hinzugefügt'); renderSettings(); };
  B.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => { await sndDel(b.dataset.del); renderSettings(); });
  $('kTut').onclick = () => { TUTS = { i: 0, done: false }; BW_OPT.tut = true; tutSave(); optSave(); closeSettings(); toast('Tutorial startet neu'); };
};
// Handy: Schnellleiste per Wischen, größere Knöpfe in Menüs, Hochformat-Layout fürs Inventar
if (TOUCH) { const hb = document.getElementById('hotbar'); let sx = null, s0 = 0; if (hb) { hb.addEventListener('touchstart', e => { sx = e.touches[0].clientX; s0 = player.sel; }, { passive: true }); hb.addEventListener('touchmove', e => { if (sx === null) return; const dx = e.touches[0].clientX - sx; const step = Math.round(dx / 40); if (step) selectSlot(((s0 + step) % 9 + 9) % 9); }, { passive: true }); hb.addEventListener('touchend', () => { sx = null; }, { passive: true }); }
  const tcss = document.createElement('style'); tcss.textContent = `#gui .btn,#menu .btn,#setm .tb,#setm select{min-height:44px;font-size:17px} #gui .slot{touch-action:manipulation}
    @media (orientation:portrait){ #gui .gp.panel{width:96vw!important;max-height:86vh;overflow:auto;padding:10px} #gui .g9{grid-template-columns:repeat(9,min(9.6vw,46px))!important} #gui .slot{width:min(9.6vw,46px);height:min(9.6vw,46px)} #gui .gp .grid:not(.g9){max-width:96vw} }`; document.head.appendChild(tcss); }
// Handy: zusätzliche Knöpfe für Ping und Fähigkeiten
if (TOUCH) setTimeout(() => { const top = document.querySelector('#tui .top'); if (!top) return; for (const [t, f] of [['Ping', () => fireK('ping')], ['Fähigk.', () => EXTGUI.skills && openGui('skills')], ['Handel', () => EXTGUI.handel && openGui('handel')]]) { const b = document.createElement('div'); b.className = 'b'; b.textContent = t; b.addEventListener('touchstart', e => { e.preventDefault(); e.stopPropagation(); f(); }, { passive: false }); top.appendChild(b); } }, 1500);
applyOpts();
