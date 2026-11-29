// ===================== Geräusche (WebAudio-Synthese) =====================
let AC = null, MG = null, NOISE = null, VOL = .7;
const LST = { x: 0, y: 0, z: 0, yaw: 0 };
function initAudio() {
  if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
  try { AC = new (window.AudioContext || window.webkitAudioContext)(); MG = AC.createGain(); MG.gain.value = VOL; MG.connect(AC.destination);
    const b = AC.createBuffer(1, AC.sampleRate, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; NOISE = b; } catch (e) { AC = null; }
}
function env(p, t0, dur, vol, a) { p.setValueAtTime(0.0001, t0); p.linearRampToValueAtTime(vol, t0 + a); p.setValueAtTime(vol, t0 + Math.max(a, dur * .55)); p.exponentialRampToValueAtTime(0.0001, t0 + dur); }
function osc(dst, type, f0, f1, t0, dur, vol, o = {}) {
  const os = AC.createOscillator(); os.type = type; os.frequency.setValueAtTime(f0, t0); os.frequency.exponentialRampToValueAtTime(Math.max(f1, 1), t0 + dur);
  const g = AC.createGain(); env(g.gain, t0, dur, vol, o.a || .01);
  if (o.vib) { const l = AC.createOscillator(), lg = AC.createGain(); l.frequency.value = o.vib[0]; lg.gain.value = o.vib[1]; l.connect(lg); lg.connect(os.frequency); l.start(t0); l.stop(t0 + dur + .05); }
  let last = os;
  if (o.f) { const fl = AC.createBiquadFilter(); fl.type = o.f[0]; fl.frequency.value = o.f[1]; fl.Q.value = o.f[2] || 1; os.connect(fl); last = fl; }
  if (o.trem) { const tg = AC.createGain(); tg.gain.value = 1 - o.trem[1]; const l = AC.createOscillator(), lg = AC.createGain(); l.frequency.value = o.trem[0]; lg.gain.value = o.trem[1]; l.connect(lg); lg.connect(tg.gain); l.start(t0); l.stop(t0 + dur + .05); last.connect(tg); last = tg; }
  last.connect(g); g.connect(dst); os.start(t0); os.stop(t0 + dur + .05);
}
function noise(dst, t0, dur, vol, ft, fq, q, f1) {
  const s = AC.createBufferSource(); s.buffer = NOISE; s.loop = true; const fl = AC.createBiquadFilter(); fl.type = ft; fl.frequency.setValueAtTime(fq, t0); if (f1) fl.frequency.exponentialRampToValueAtTime(f1, t0 + dur); fl.Q.value = q || 1;
  const g = AC.createGain(); env(g.gain, t0, dur, vol, .004); s.connect(fl); fl.connect(g); g.connect(dst); s.start(t0, Math.random() * .5); s.stop(t0 + dur + .05);
}
const MATS = { stone: ['bandpass', 1500, 1.2], wood: ['bandpass', 650, 2], dirt: ['lowpass', 520, 1], grass: ['lowpass', 800, 1], sand: ['highpass', 1800, .7], gravel: ['bandpass', 1000, .8], glass: ['highpass', 3000, 1], wool: ['lowpass', 320, 1], snow: ['lowpass', 1400, .5] };
function matSnd(d, t, mat, vol, dur) { const m = MATS[mat] || MATS.stone; noise(d, t, dur, vol, m[0], m[1] * (.85 + Math.random() * .3), m[2]); if (mat === 'wood') osc(d, 'triangle', 180 + Math.random() * 60, 120, t, dur * .8, vol * .4); if (mat === 'stone') noise(d, t, dur * .5, vol * .5, 'bandpass', 3000, 3); }
// ---------- Stimm-Synthese für Tiere: Stimmbänder (Glottis) → Mund-/Nasenraum (Formanten) + Atem ----------
let GLOT = null;
function glottis() { if (GLOT && GLOT.ctx === AC) return GLOT.w; const n = 48, re = new Float32Array(n), im = new Float32Array(n); for (let k = 1; k < n; k++) im[k] = (k % 2 ? 1 : .85) / Math.pow(k, 1.15); GLOT = { ctx: AC, w: AC.createPeriodicWave(re, im) }; return GLOT.w; }
function curve(pts, n = 64) { const a = new Float32Array(n); if (pts.length < 2) { a.fill(pts[0]); return a; } for (let i = 0; i < n; i++) { const x = i / (n - 1) * (pts.length - 1), j = Math.min(pts.length - 2, Math.floor(x)), f = x - j; a[i] = pts[j] + (pts[j + 1] - pts[j]) * (f * f * (3 - 2 * f)); } return a; }
const rnd = (a, b) => a + Math.random() * (b - a);
// o: dur, f0[], amp[], F: [[f…],[f…],…] Formantverläufe, G: Formant-Lautstärken, Q, breath, jit (Tonhöhen-Zittern), vib/trem [Hz, Tiefe], nasal
function voice(d, t, o) {
  const dur = o.dur, out = AC.createGain(); out.gain.value = 0; out.gain.setValueCurveAtTime(curve(o.amp.map(v => Math.max(v * (o.v || 1), .0001))), t, dur);
  const src = AC.createGain(); src.gain.value = 1;
  const os = AC.createOscillator(); os.setPeriodicWave(glottis()); os.frequency.setValueCurveAtTime(curve(o.f0), t, dur); os.connect(src);
  const lfos = []; const lfo = (hz, depth, target) => { const l = AC.createOscillator(), g = AC.createGain(); l.frequency.value = hz; g.gain.value = depth; l.connect(g); g.connect(target); lfos.push(l); };
  if (o.vib) lfo(o.vib[0], o.vib[1], os.frequency);
  if (o.jit) { const j = AC.createBufferSource(); j.buffer = NOISE; j.loop = true; const jf = AC.createBiquadFilter(); jf.type = 'lowpass'; jf.frequency.value = 30; const jg = AC.createGain(); jg.gain.value = o.jit; j.connect(jf); jf.connect(jg); jg.connect(os.frequency); j.start(t, Math.random() * .5); j.stop(t + dur + .05); }
  if (o.breath) { const b = AC.createBufferSource(); b.buffer = NOISE; b.loop = true; const bf = AC.createBiquadFilter(); bf.type = 'highpass'; bf.frequency.value = o.breathHp || 400; const bg = AC.createGain(); bg.gain.value = o.breath; b.connect(bf); bf.connect(bg); bg.connect(src); b.start(t, Math.random() * .5); b.stop(t + dur + .05); }
  let tr = src; if (o.trem) { tr = AC.createGain(); tr.gain.value = 1 - o.trem[1] / 2; lfo(o.trem[0], o.trem[1] / 2, tr.gain); src.connect(tr); }
  const G = o.G || [1, .7, .35, .15];
  o.F.forEach((fs, i) => { const f = AC.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueCurveAtTime(curve(fs), t, dur); f.Q.value = (o.Q && o.Q[i]) || [5, 7, 9, 10][i] || 8; const g = AC.createGain(); g.gain.value = G[i] * ((o.Q && o.Q[i]) || [5, 7, 9, 10][i] || 8) * .35; tr.connect(f); f.connect(g); g.connect(out); });
  if (o.nasal) { const f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 330; f.Q.value = 6; const g = AC.createGain(); g.gain.setValueCurveAtTime(curve(o.nasal.map(v => Math.max(v, .0001)), 32), t, dur); tr.connect(f); f.connect(g); g.connect(out); }
  out.connect(d); os.start(t); os.stop(t + dur + .05); for (const l of lfos) { l.start(t); l.stop(t + dur + .05); }
}
const ANIMAL = {
  // Kuh: tiefes, langes „Muuuh“ – beginnt nasal (m), öffnet sich zu „uh/oh“, fällt am Ende ab
  cow(d, t, p) { const L = rnd(1.1, 1.8), b = rnd(88, 112) * p, k = rnd(.95, 1.08); voice(d, t, { v: 1, dur: L, f0: [b * .85, b * 1.08, b * 1.18, b * 1.12, b * 1.0, b * .8], amp: [0, .25, .85, 1, 1, .85, .45, 0], nasal: [1, .9, .3, .15, .15, .2, .4, .5], F: [[260 * k, 330 * k, 430 * k, 470 * k, 420 * k, 330 * k], [900 * k, 820 * k, 880 * k, 920 * k, 840 * k, 760 * k], [2300, 2350, 2450, 2400], [3300, 3300]], G: [1, .5, .1, .03], breath: .06, breathHp: 250, jit: b * .02, vib: [rnd(4, 6), b * .015] }); },
  cowHurt(d, t, p) { const b = rnd(130, 150) * p; voice(d, t, { v: 0.9, dur: .55, f0: [b, b * 1.3, b * 1.1, b * .8], amp: [0, 1, .9, .5, 0], nasal: [.6, .2, .2, .3], F: [[400, 600, 560, 420], [1000, 1100, 1000], [2500], [3400]], breath: .2, jit: b * .04 }); },
  // Schaf: zitterndes „Määäh“ – offenes ä, schnelles Meckern (Tremolo + Vibrato)
  sheep(d, t, p) { const L = rnd(.6, 1.0), b = rnd(230, 290) * p, r = rnd(20, 27); voice(d, t, { v: 0.9, dur: L, f0: [b * .9, b * 1.08, b * 1.05, b, b * .92], amp: [0, .7, 1, .95, .8, .45, 0], nasal: [.9, .2, .1, .1, .2], F: [[450, 700, 760, 720, 600], [1500, 1750, 1800, 1700, 1600], [2600, 2700], [3600]], G: [1, .8, .35, .12], trem: [r, .75], vib: [r, b * .06], breath: .22, breathHp: 1200, jit: b * .03 }); },
  sheepHurt(d, t, p) { const b = rnd(330, 380) * p; voice(d, t, { v: 0.85, dur: .4, f0: [b, b * 1.2, b * .95], amp: [0, 1, .7, 0], F: [[700, 800, 650], [1800, 1900, 1700], [2800], [3700]], trem: [28, .6], breath: .3, jit: b * .05 }); },
  // Schwein: 2–4 kurze, nasale Grunzer mit viel „Schnauben“
  pig(d, t, p) { const n = 2 + Math.floor(Math.random() * 3); let s = t; for (let i = 0; i < n; i++) { const L = rnd(.1, .2), b = rnd(85, 125) * p; voice(d, s, { v: 0.55, dur: L, f0: [b * 1.2, b * 1.35, b], amp: [0, 1, .8, 0], nasal: [.8, .6, .7, .5], F: [[350, 450, 380], [1050, 1200, 1000], [2300], [3200]], G: [1, .6, .25, .1], breath: .55, breathHp: 250, jit: b * .12 }); noise(d, s, L * .8, .12, 'lowpass', 700); s += L + rnd(.05, .14); } },
  // Schwein verletzt: schrilles Quieken
  pigHurt(d, t, p) { const b = rnd(700, 850) * p; voice(d, t, { v: 0.42, dur: rnd(.35, .5), f0: [b * .8, b * 1.25, b * 1.15, b * .9], amp: [0, 1, 1, .6, 0], F: [[900, 1100, 1000], [2100, 2400, 2200], [3300], [4200]], G: [1, .9, .5, .2], breath: .35, breathHp: 1500, jit: b * .04, vib: [9, b * .03] }); },
  // Huhn: „bok bok … bagaak“ – kurze Gackerlaute, manchmal ein längeres ansteigendes Gackern
  chicken(d, t, p) { const n = 2 + Math.floor(Math.random() * 4); let s = t; for (let i = 0; i < n; i++) { const L = rnd(.05, .085), b = rnd(380, 480) * p; voice(d, s, { v: 0.6, dur: L, f0: [b * 1.15, b, b * .85], amp: [0, 1, .5, 0], F: [[650, 750, 600], [1700, 1900, 1600], [2900], [3800]], G: [1, .8, .4, .15], breath: .25, breathHp: 1500, jit: b * .05 }); s += L + rnd(.06, .13); }
    if (Math.random() < .45) { const b = rnd(420, 520) * p; voice(d, s + .05, { v: .6, dur: rnd(.28, .4), f0: [b, b * 1.45, b * 1.6, b * 1.3], amp: [0, .8, 1, .7, 0], F: [[700, 900, 950, 800], [1800, 2100, 2200, 1900], [3000], [3900]], G: [1, .85, .4, .15], breath: .3, breathHp: 1800, jit: b * .04 }); } },
  chickenHurt(d, t, p) { const b = rnd(800, 950) * p; voice(d, t, { v: 0.5, dur: .28, f0: [b, b * 1.2, b * .8], amp: [0, 1, .6, 0], F: [[900, 1000, 800], [2200, 2400, 2000], [3200], [4100]], breath: .55, breathHp: 1500, jit: b * .08 }); }
};
const SFX = {
  pig: (d, t, p) => ANIMAL.pig(d, t, p), pigHurt: (d, t, p) => ANIMAL.pigHurt(d, t, p),
  cow: (d, t, p) => ANIMAL.cow(d, t, p), cowHurt: (d, t, p) => ANIMAL.cowHurt(d, t, p),
  sheep: (d, t, p) => ANIMAL.sheep(d, t, p), sheepHurt: (d, t, p) => ANIMAL.sheepHurt(d, t, p),
  chicken: (d, t, p) => ANIMAL.chicken(d, t, p), chickenHurt: (d, t, p) => ANIMAL.chickenHurt(d, t, p),
  zombie: (d, t, p) => { osc(d, 'sawtooth', 95 * p, 68 * p, t, 1.3, .45, { a: .25, vib: [3, 7], f: ['lowpass', 420, 6] }); osc(d, 'sawtooth', 99 * p, 71 * p, t, 1.3, .3, { a: .25, f: ['lowpass', 300] }); noise(d, t, 1.2, .1, 'lowpass', 500); },
  skeleton: (d, t, p) => { for (let i = 0; i < 7; i++) noise(d, t + i * .05 + Math.random() * .03, .025, .45, 'bandpass', 2600 * p, 4); },
  hurt: (d, t, p) => osc(d, 'square', 270 * p, 130 * p, t, .2, .35, { f: ['lowpass', 1200] }),
  hit: (d, t) => noise(d, t, .12, .55, 'lowpass', 900),
  swing: (d, t) => noise(d, t, .14, .12, 'bandpass', 500, 1, 2600),
  bow: (d, t) => { osc(d, 'triangle', 540, 170, t, .28, .4); noise(d, t, .12, .2, 'highpass', 2200); },
  thunk: (d, t) => noise(d, t, .08, .45, 'lowpass', 650),
  pop: (d, t) => osc(d, 'sine', 650 + Math.random() * 200, 1400, t, .07, .25),
  eat: (d, t) => { for (let i = 0; i < 2; i++) noise(d, t + i * .06, .05, .4, 'bandpass', 800 + Math.random() * 1000, 2); },
  burp: (d, t) => osc(d, 'sawtooth', 140, 75, t, .38, .3, { f: ['lowpass', 520], vib: [25, 15] }),
  door: (d, t, p) => { osc(d, 'sawtooth', 330 * p, 240 * p, t, .32, .14, { vib: [30, 25], f: ['bandpass', 900, 3] }); noise(d, t + .26, .08, .4, 'lowpass', 380); },
  splash: (d, t) => noise(d, t, .45, .35, 'lowpass', 1500, 1, 260),
  glass: (d, t) => { for (let i = 0; i < 7; i++) osc(d, 'sine', 2200 + Math.random() * 2600, 1800, t + Math.random() * .12, .12, .12); noise(d, t, .2, .3, 'highpass', 3500); },
  fire: (d, t) => { for (let i = 0; i < 4; i++) noise(d, t + Math.random() * .3, .02, .15, 'highpass', 2500); },
  die: (d, t) => { osc(d, 'square', 300, 60, t, .8, .35, { f: ['lowpass', 900] }); },
  sleep: (d, t) => { [523, 659, 784].forEach((f, i) => osc(d, 'sine', f, f, t + i * .18, .6, .18)); }
};
function sfx(name, pos, vol = 1, pitch = 1, mat) {
  if (!AC || !MG) return; let v = vol, pan = 0;
  if (pos) { const dx = pos.x - LST.x, dy = pos.y - LST.y, dz = pos.z - LST.z, d = Math.hypot(dx, dy, dz); v *= Math.max(0, 1 - d / 26); if (v < .01) return; if (d > .5) pan = (dx * Math.cos(LST.yaw) - dz * Math.sin(LST.yaw)) / d; }
  const g = AC.createGain(); g.gain.value = v; if (AC.createStereoPanner) { const p = AC.createStereoPanner(); p.pan.value = clamp(pan, -1, 1) * .75; g.connect(p); p.connect(MG); } else g.connect(MG);
  const t = AC.currentTime + .01;
  if (name === 'break') { if (mat === 'glass') SFX.glass(g, t); else matSnd(g, t, mat, .7, .22); }
  else if (name === 'dig') matSnd(g, t, mat, .3, .08);
  else if (name === 'step') matSnd(g, t, mat, .12, .07);
  else if (name === 'place') matSnd(g, t, mat, .55, .12);
  else SFX[name] && SFX[name](g, t, pitch);
}

// ===================== Mob-Modelle =====================
const V3 = THREE.Vector3;
const texCache = {};
function canvasTex(c) { const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; return t; }
function skin(key, base, fn) {
  if (texCache[key]) return texCache[key];
  const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d');
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { g.fillStyle = rgb(base, .88 + grain(x, y, key.length * 7) * .22); g.fillRect(x, y, 1, 1); }
  if (fn) fn(g); return texCache[key] = canvasTex(c);
}
const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
function eyes(g, y, w, c1 = '#fff', c2 = '#111') { R(g, 5, y, w, 4, c1); R(g, 27 - w, y, w, 4, c1); R(g, 5 + w - 2, y, 2, 4, c2); R(g, 27 - w, y, 2, 4, c2); }
function mat(t) { return new THREE.MeshLambertMaterial({ map: t }); }
function mats(side, front) { return [mat(side), mat(side), mat(side), mat(side), mat(front), mat(side)]; }
function part(par, w, h, d, m, x, y, z, anchor) { const piv = new THREE.Group(); piv.position.set(x, y, z); const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); if (anchor === 't') me.position.y = -h / 2; piv.add(me); par.add(piv); return piv; }
const P = 1 / 16;
const PINK = [240, 160, 160], COWB = [90, 62, 40], WOOLC = [236, 236, 230], SHEEPF = [210, 190, 165], ZGREEN = [90, 140, 80], BONE = [200, 200, 196];
const MOBT = {
  pig: { hw: .45, h: .9, hp: 10, speed: 1.2, passive: true, snd: 'pig', sndHurt: 'pigHurt', drops: [[135, 1, 3]],
    build() { const g = new THREE.Group(); const s = skin('pig', PINK); const body = part(g, 10 * P, 8 * P, 16 * P, mat(s), 0, 10 * P, 0);
      const head = part(g, 8 * P, 8 * P, 8 * P, mats(s, skin('pigF', PINK, c => eyes(c, 10, 5))), 0, 12 * P, 11 * P);
      part(head, 4 * P, 3 * P, 1.2 * P, mats(skin('pigS', [250, 175, 175]), skin('pigN', [250, 175, 175], c => { R(c, 6, 10, 6, 10, '#8a4a4a'); R(c, 20, 10, 6, 10, '#8a4a4a'); })), 0, -1 * P, 4.5 * P);
      const legs = [[-3, -5], [3, -5], [-3, 5], [3, 5]].map(([x, z]) => part(g, 4 * P, 6 * P, 4 * P, mat(skin('pigL', [215, 140, 140])), x * P, 6 * P, z * P, 't'));
      return { g, head, legs }; } },
  cow: { hw: .45, h: 1.4, hp: 10, speed: 1.1, passive: true, snd: 'cow', sndHurt: 'cowHurt', drops: [[137, 1, 3], [133, 0, 2]],
    build() { const g = new THREE.Group(); const s = skin('cow', [235, 235, 230], c => { for (let i = 0; i < 5; i++) { c.fillStyle = rgb(COWB); const x = hsh(i, 1, 0, 300) * 26, y = hsh(i, 2, 0, 300) * 26; c.fillRect(x, y, 6 + hsh(i, 3, 0, 300) * 8, 5 + hsh(i, 4, 0, 300) * 6); } });
      part(g, 12 * P, 10 * P, 18 * P, mat(s), 0, 17 * P, 0);
      const head = part(g, 8 * P, 8 * P, 6 * P, mats(skin('cowH', COWB), skin('cowF', COWB, c => { R(c, 8, 0, 16, 14, '#e8e8e4'); eyes(c, 8, 5); })), 0, 20 * P, 12 * P);
      part(head, 6 * P, 3 * P, 1 * P, mats(skin('cowM', [200, 160, 150]), skin('cowN', [200, 160, 150], c => { R(c, 5, 12, 6, 8, '#5a3030'); R(c, 21, 12, 6, 8, '#5a3030'); })), 0, -2.5 * P, 3.5 * P);
      for (const x of [-5, 5]) part(head, 1.2 * P, 3 * P, 1.2 * P, mat(skin('horn', [230, 225, 205])), x * P, 5 * P, -1 * P);
      const legs = [[-4, -7], [4, -7], [-4, 7], [4, 7]].map(([x, z]) => part(g, 4 * P, 12 * P, 4 * P, mat(skin('cowL', [225, 225, 220], c => R(c, 0, 26, 32, 6, '#3a3a3a'))), x * P, 12 * P, z * P, 't'));
      return { g, head, legs }; } },
  sheep: { hw: .45, h: 1.3, hp: 8, speed: 1.1, passive: true, snd: 'sheep', sndHurt: 'sheepHurt', drops: [[30, 1, 1], [139, 1, 2]],
    build() { const g = new THREE.Group(); const w = skin('wool', WOOLC); part(g, 11 * P, 9 * P, 17 * P, mat(w), 0, 16.5 * P, 0);
      const head = part(g, 6 * P, 6 * P, 8 * P, mats(w, skin('sheepF', WOOLC, c => { R(c, 5, 6, 22, 26, rgb(SHEEPF)); eyes(c, 10, 5, '#fff', '#222'); R(c, 13, 22, 6, 3, '#9a7a6a'); })), 0, 19 * P, 11 * P);
      const legs = [[-3, -6], [3, -6], [-3, 6], [3, 6]].map(([x, z]) => part(g, 4 * P, 12 * P, 4 * P, mat(skin('sheepL', SHEEPF, c => R(c, 0, 0, 32, 12, rgb(WOOLC)))), x * P, 12 * P, z * P, 't'));
      return { g, head, legs }; } },
  chicken: { hw: .2, h: .7, hp: 4, speed: 1.0, passive: true, snd: 'chicken', sndHurt: 'chickenHurt', drops: [[141, 1, 1], [132, 0, 2]],
    build() { const g = new THREE.Group(); const w = skin('chick', [245, 245, 245]); part(g, 6 * P, 6 * P, 8 * P, mat(w), 0, 8 * P, 0);
      const head = part(g, 4 * P, 6 * P, 3 * P, mats(w, skin('chickF', [245, 245, 245], c => { R(c, 2, 8, 6, 6, '#111'); R(c, 24, 8, 6, 6, '#111'); })), 0, 13 * P, 5 * P);
      part(head, 4 * P, 2 * P, 2 * P, mat(skin('beak', [240, 180, 40])), 0, 0, 2.5 * P); part(head, 2 * P, 2 * P, 1.5 * P, mat(skin('watt', [210, 30, 30])), 0, -2 * P, 2 * P);
      const legs = [-1.5, 1.5].map(x => part(g, 1 * P, 5 * P, 1 * P, mat(skin('cleg', [240, 180, 40])), x * P, 5 * P, 0, 't'));
      const wings = [-3.5, 3.5].map(x => part(g, 1 * P, 4 * P, 6 * P, mat(w), x * P, 11 * P, 0, 't'));
      return { g, head, legs, wings }; } },
  zombie: { hw: .3, h: 1.95, hp: 20, speed: 2.4, hostile: true, snd: 'zombie', drops: [[134, 0, 2], [102, 1, 1, .05]],
    build() { const g = new THREE.Group(); const sk = skin('zsk', ZGREEN);
      const legs = [-2, 2].map(x => part(g, 4 * P, 12 * P, 4 * P, mat(skin('zpant', [60, 60, 140])), x * P, 12 * P, 0, 't'));
      part(g, 8 * P, 12 * P, 4 * P, mat(skin('zshirt', [40, 160, 160], c => R(c, 0, 0, 32, 4, rgb(ZGREEN)))), 0, 18 * P, 0);
      const arms = [-6, 6].map(x => { const a = part(g, 4 * P, 12 * P, 4 * P, mat(skin('zarm', ZGREEN, c => R(c, 0, 0, 32, 10, '#28a0a0'))), x * P, 22 * P, 0, 't'); a.rotation.x = -Math.PI / 2; return a; });
      const head = part(g, 8 * P, 8 * P, 8 * P, mats(sk, skin('zface', ZGREEN, c => { R(c, 6, 12, 6, 4, '#101810'); R(c, 20, 12, 6, 4, '#101810'); R(c, 10, 22, 12, 3, '#2a4a2a'); R(c, 0, 0, 32, 5, '#3a5a30'); })), 0, 28 * P, 0);
      return { g, head, legs, arms }; } },
  skeleton: { hw: .3, h: 1.99, hp: 20, speed: 2.2, hostile: true, archer: true, snd: 'skeleton', drops: [[130, 0, 2], [127, 0, 2], [131, 0, 2], [126, 1, 1, .08]],
    build() { const g = new THREE.Group(); const b = skin('bone', BONE);
      const legs = [-2, 2].map(x => part(g, 2 * P, 12 * P, 2 * P, mat(b), x * P, 12 * P, 0, 't'));
      part(g, 8 * P, 12 * P, 4 * P, mat(skin('ribs', [70, 70, 70], c => { for (let y = 2; y < 24; y += 5) R(c, 4, y, 24, 2, rgb(BONE)); R(c, 15, 0, 2, 32, rgb(BONE)); })), 0, 18 * P, 0);
      const arms = [-5, 5].map(x => part(g, 2 * P, 12 * P, 2 * P, mat(b), x * P, 22 * P, 0, 't'));
      const bow = new THREE.Group(); const bm = mat(skin('bowwood', [120, 90, 50]));
      [[0, 0, 0], [0, 3, -1.2], [0, -3, -1.2], [0, 5.5, -2.6], [0, -5.5, -2.6]].forEach(([x, y, z], i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(1 * P, 3 * P, 1 * P), bm); m.position.set(0, y * P, z * P); m.rotation.x = i === 0 ? 0 : (y > 0 ? -.5 : .5); bow.add(m); });
      const str = new THREE.Mesh(new THREE.BoxGeometry(.3 * P, 13 * P, .3 * P), mat(skin('str', [230, 230, 230]))); str.position.z = -3 * P; bow.add(str);
      bow.position.set(0, -11 * P, 0); bow.rotation.x = Math.PI / 2; bow.rotation.z = Math.PI / 2; arms[0].add(bow);
      const head = part(g, 8 * P, 8 * P, 8 * P, mats(b, skin('skull', BONE, c => { R(c, 5, 11, 7, 6, '#151515'); R(c, 20, 11, 7, 6, '#151515'); R(c, 14, 18, 4, 3, '#303030'); R(c, 8, 25, 16, 2, '#404040'); for (let x = 9; x < 24; x += 3) R(c, x, 24, 1, 4, '#404040'); })), 0, 28 * P, 0);
      return { g, head, legs, arms }; } }
};

// ===================== Physik =====================
function aabbHit(e) { // liefert true, wenn e mit Welt kollidiert
  const x0 = Math.floor(e.p.x - e.hw), x1 = Math.floor(e.p.x + e.hw), y0 = Math.floor(e.p.y - .5), y1 = Math.floor(e.p.y + e.h), z0 = Math.floor(e.p.z - e.hw), z1 = Math.floor(e.p.z + e.hw);
  for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) { const bs = collBoxes(x, y, z); if (!bs) continue; for (const b of bs) if (e.p.x - e.hw < x + b[3] && e.p.x + e.hw > x + b[0] && e.p.y < y + b[4] && e.p.y + e.h > y + b[1] && e.p.z - e.hw < z + b[5] && e.p.z + e.hw > z + b[2]) return [x + b[0], y + b[1], z + b[2], x + b[3], y + b[4], z + b[5]]; }
  return null;
}
function axisMove(e, ax, d) {
  if (!d) return; e.p[ax] += d; let hit, n = 0;
  while ((hit = aabbHit(e)) && n++ < 6) {
    const i = ax === 'x' ? 0 : ax === 'y' ? 1 : 2;
    if (ax === 'y') { if (d > 0) e.p.y = hit[1] - e.h - 1e-4; else { e.p.y = hit[4] + 1e-4; e.onGround = true; } }
    else { if (d > 0) e.p[ax] = hit[i] - e.hw - 1e-4; else e.p[ax] = hit[i + 3] + e.hw + 1e-4; e.hitWall = true; }
    e.v[ax] = 0;
  }
}
function moveEnt(e, dt) {
  e.onGround = false; e.hitWall = false;
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(e.v.x), Math.abs(e.v.y), Math.abs(e.v.z)) * dt / .3));
  for (let s = 0; s < steps; s++) { axisMove(e, 'y', e.v.y * dt / steps); axisMove(e, 'x', e.v.x * dt / steps); axisMove(e, 'z', e.v.z * dt / steps); }
  if (e.p.y < -30) e.voided = true;
}
const inWater = (x, y, z) => { const b = getB(Math.floor(x), Math.floor(y), Math.floor(z)); return b === 22 || b === 83; };
const isSolidAt = (x, y, z) => BD[getB(Math.floor(x), Math.floor(y), Math.floor(z))].solid;

// ===================== Partikel =====================
const parts = []; const pGeo = new THREE.BoxGeometry(.08, .08, .08); const pMat = {};
function particles(x, y, z, col, n, spread = .4, up = 3, grav = 15) {
  const key = col.map(v => Math.round(v * 16)).join(); const m = pMat[key] || (pMat[key] = new THREE.MeshBasicMaterial({ color: new THREE.Color(col[0], col[1], col[2]) }));
  for (let i = 0; i < n; i++) { const me = new THREE.Mesh(pGeo, m); me.position.set(x + (Math.random() - .5) * spread * 2, y + (Math.random() - .5) * spread * 2, z + (Math.random() - .5) * spread * 2); scene.add(me); parts.push({ m: me, g: grav, v: new V3((Math.random() - .5) * (grav < 0 ? .4 : 3), Math.random() * up, (Math.random() - .5) * (grav < 0 ? .4 : 3)), t: (.5 + Math.random() * .4) * (grav < -1 ? 2.5 : grav < 0 ? .7 : 1) }); }
}
function updParticles(dt) { for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.t -= dt; p.v.y -= p.g * dt; if (p.g < 0) p.v.y = Math.min(p.v.y, 1.2); p.m.position.addScaledVector(p.v, dt); if (isSolidAt(p.m.position.x, p.m.position.y, p.m.position.z)) { p.v.set(0, 0, 0); } if (p.t <= 0) { scene.remove(p.m); parts.splice(i, 1); } } }

// ===================== Mobs =====================
const mobs = [];
class Mob {
  constructor(type, x, y, z) {
    const C = MOBT[type]; this.type = type; this.C = C; this.p = new V3(x, y, z); this.v = new V3(); this.hw = C.hw; this.h = C.h; this.hp = C.hp;
    this.yaw = Math.random() * 6.28; this.tyaw = this.yaw; this.mv = 0; this.phase = 0; this.timer = 1 + Math.random() * 3; this.walking = false; this.panic = 0; this.hurt = 0; this.dead = 0; this.cd = 1; this.burnT = 0; this.burning = false;
    this.sndT = 4 + Math.random() * 10; this.m = C.build(); this.g = this.m.g; scene.add(this.g); this.mats = []; this.g.traverse(o => { if (o.material) [].concat(o.material).forEach(m => { if (m.emissive && !this.mats.includes(m)) { m.userData.e0 = m.userData.e0 || m.emissive.clone(); this.mats.push(m); } }); });
  }
  damage(n, from) {
    if (this.dead || this.hurt > .35) return; if (this.shielded) { this.hurt = .5; particles(this.p.x, this.p.y + this.h / 2, this.p.z, [1, .85, .4], 6, .5, 1); sfx('crystal', this.p, .5, 1.5); return; }
    if (this.C.armor) n *= 1 - this.C.armor; this.hp -= n; this.hurt = .5; sfx(this.C.sndHurt || this.C.snd, this.p, .9, this.C.sndHurt ? 1 : 1.35);
    if (from && !this.C.noKnock) { const dx = this.p.x - from.x, dz = this.p.z - from.z, d = Math.hypot(dx, dz) || 1; this.v.x = dx / d * 7; this.v.z = dz / d * 7; this.v.y = 5.5; }
    if (this.C.passive) this.panic = 4; else this.aggro = true; if (this.C.onHurt) this.C.onHurt(this, from);
    if (this.hp <= 0) { this.dead = .001; sfx(this.C.sndHurt || this.C.snd, this.p, 1, this.C.sndHurt ? .82 : .7); }
  }
  remove() { scene.remove(this.g); mobs.splice(mobs.indexOf(this), 1); }
  update(dt) {
    const C = this.C, pl = player; const dx = pl.p.x - this.p.x, dz = pl.p.z - this.p.z, dy = pl.p.y - this.p.y, dist = Math.hypot(dx, dz);
    if (this.voided) { this.remove(); return; }
    if (dist > 90 && C.passive) { this.g.visible = false; return; } this.g.visible = true;
    if (C.hostile && dist > 72 && !C.boss) { this.remove(); return; }
    if (this.dead) {
      this.dead += dt; this.g.rotation.z = Math.min(Math.PI / 2, this.dead * 4);
      this.mats.forEach(m => m.emissive.setRGB(.6, 0, 0));
      if (this.dead > .7) { particles(this.p.x, this.p.y + this.h / 2, this.p.z, [.9, .9, .9], 14, .4, 2);
        for (const [id, a, b, ch] of C.drops) { if (ch && Math.random() > ch) continue; let n = a + Math.floor(Math.random() * (b - a + 1)); if (this.byPlayer) { const hs = player.inv[player.sel], lt = hs && hs.e && hs.e.pluenderung; if (lt) n += Math.floor(Math.random() * (lt + 1)); } let did = id; if (this.burning && IT[id].smelt && IT[id].food) did = IT[id].smelt; if (n > 0) spawnDrop(did, n, this.p.x, this.p.y + .5, this.p.z); }
        if (this.byPlayer) { jobPay('kill', this.type); EV.emit('mobKill', { type: this.type, mob: this }); }
        this.remove(); }
      return;
    }
    this.hurt = Math.max(0, this.hurt - dt); this.cd -= dt; this.timer -= dt; this.panic -= dt;
    let speed = 0, moveYaw = this.yaw;
    const water = inWater(this.p.x, this.p.y + .3, this.p.z);
    if (C.ai) { const r = C.ai(this, dt, { dx, dz, dy, dist }) || {}; speed = r.speed || 0; moveYaw = r.yaw ?? this.yaw; }
    else if (C.passive) {
      if (this.panic > 0) { if (this.timer < 0) { this.tyaw = Math.atan2(-dx, -dz) + (Math.random() - .5) * 1.6; this.timer = .6; } speed = C.speed * 2.2; }
      else { if (this.timer < 0) { this.walking = Math.random() < .55; this.tyaw = Math.random() * Math.PI * 2; this.timer = 2 + Math.random() * 4; } speed = this.walking ? C.speed : 0; }
      moveYaw = this.tyaw;
    } else {
      const sees = pl.alive && (pl.gm === 0 || pl.gm === 2) && (!C.dayNeutral || !isDay() || this.aggro) && (!C.neutral || this.aggro) && dist < (C.archer ? 18 : 22) && Math.abs(dy) < 10;
      if (sees) {
        this.tyaw = Math.atan2(dx, dz);
        if (C.archer) {
          const los = lineOfSight(this.p.x, this.p.y + 1.6, this.p.z, pl.p.x, pl.p.y + 1.5, pl.p.z);
          if (dist > 11 || !los) { speed = C.speed; moveYaw = this.tyaw; }
          else if (dist < 6) { speed = C.speed * .9; moveYaw = this.tyaw + Math.PI; }
          else { speed = C.speed * .5; moveYaw = this.tyaw + Math.PI / 2 * (Math.sin(performance.now() / 1400 + this.p.x) > 0 ? 1 : -1); }
          this.aim = los;
          if (los && this.cd <= 0) { this.cd = 1.8 + Math.random() * .8; this.shoot(); }
        } else {
          speed = C.speed; moveYaw = this.tyaw;
          if (dist < (C.reach || 1.3) && Math.abs(dy) < 1.7 && this.cd <= 0) { this.cd = 1; pl.damage(C.dmg || 3, this.p, true); if (C.onHit) C.onHit(this); this.swing = .3; }
        }
      } else { this.aim = false; if (this.timer < 0) { this.walking = Math.random() < .5; this.tyaw = Math.random() * 6.28; this.timer = 3 + Math.random() * 4; } speed = this.walking ? C.speed * .4 : 0; moveYaw = this.tyaw; }
      // Sonnenlicht verbrennt Untote
      if (!C.noBurn && isDay() && !WEATHER.rain && this.p.y + 1.5 > topAt(Math.floor(this.p.x), Math.floor(this.p.z)) && !water) { this.burning = true; this.burnT -= dt; if (this.burnT < 0) { this.burnT = 1; this.hp -= 1; this.hurt = .2; sfx('fire', this.p, .8); particles(this.p.x, this.p.y + 1, this.p.z, [1, .55, .1], 4, .3, 2); if (this.hp <= 0) { this.dead = .001; sfx(C.snd, this.p, 1, .7); } } } else this.burning = false;
    }
    if (this.fireT > 0 && C.fireImmune) this.fireT = 0;
    if (this.fireT > 0) { this.fireT -= dt; this.burning = true; this.fireTick = (this.fireTick || 0) - dt; if (this.fireTick <= 0) { this.fireTick = 1; this.hp -= 1; this.hurt = .2; particles(this.p.x, this.p.y + 1, this.p.z, [1, .55, .1], 4, .3, 2); if (this.hp <= 0) { this.dead = .001; sfx(C.snd, this.p, 1, .7); } } }
    if (C.update) C.update(this, dt);
    let dyaw = ((this.tyaw - this.yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI; this.yaw += dyaw * Math.min(1, dt * 6);
    // Klippen meiden
    if (speed > 0 && this.onGround) {
      const ax = this.p.x + Math.sin(moveYaw) * .9, az = this.p.z + Math.cos(moveYaw) * .9;
      const fy = Math.floor(this.p.y); let drop = 0; while (drop < 4 && !isSolidAt(ax, fy - 1 - drop, az) && !inWater(ax, fy - 1 - drop, az)) drop++;
      if (drop >= (C.hostile ? 4 : 2) || (C.passive && inWater(ax, fy - 1, az) && !water)) { if (C.passive) { this.tyaw += Math.PI; this.timer = 1; } speed = 0; }
    }
    const tvx = Math.sin(moveYaw) * speed, tvz = Math.cos(moveYaw) * speed; const k = this.hurt > .2 ? dt * 1 : Math.min(1, dt * (this.onGround ? 10 : 3));
    this.v.x += (tvx - this.v.x) * k; this.v.z += (tvz - this.v.z) * k;
    if (C.fly) { const ty = this.ty ?? this.p.y; this.v.y += ((ty - this.p.y) * 1.5 - this.v.y) * Math.min(1, dt * 2); }
    else if (water) { this.v.y = Math.min(this.v.y + 30 * dt, 2.2); this.v.x *= .9; this.v.z *= .9; } else this.v.y -= 28 * (typeof gravAt === 'function' ? gravAt(this.p.x) : 1) * dt;
    if (this.type === 'chicken' && this.v.y < -2.5) this.v.y = -2.5;
    if (this.hitWall && this.onGround && speed > 0) this.v.y = 8.2;
    const prevY = this.v.y; moveEnt(this, dt);
    // Animation
    const hs = Math.hypot(this.v.x, this.v.z); this.phase += hs * dt * 5; const sw = Math.sin(this.phase) * Math.min(.8, hs * .5);
    this.g.position.copy(this.p); this.g.rotation.y = this.yaw;
    const L = this.m.legs || []; if (L.length === 4) { L[0].rotation.x = L[3].rotation.x = sw; L[1].rotation.x = L[2].rotation.x = -sw; } else if (L.length === 2) { L[0].rotation.x = sw; L[1].rotation.x = -sw; } else L.forEach((l, i) => { l.rotation.y = ((i >> 1) % 2 ? sw : -sw) * .5 * (i % 2 ? 1 : -1); });
    if (C.anim) C.anim(this, dt, sw);
    if (this.m.wings) this.m.wings.forEach((w, i) => w.rotation.z = (i ? -1 : 1) * (this.onGround ? 0 : Math.abs(Math.sin(performance.now() / 50)) * 1.2));
    if (this.m.arms) {
      if (this.type === 'zombie') { this.swing = Math.max(0, (this.swing || 0) - dt); this.m.arms.forEach((a, i) => { a.rotation.x = -Math.PI / 2 + Math.sin(performance.now() / 300 + i) * .08 + (this.swing || 0) * 1.5; }); }
      else { this.m.arms.forEach((a, i) => { a.rotation.x = this.aim ? -Math.PI / 2 : (i ? sw : -sw); a.rotation.z = this.aim ? (i ? .4 : -.15) : 0; }); }
    }
    if (C.passive && this.m.head) this.m.head.rotation.x = (!this.walking && this.panic <= 0 && this.type !== 'chicken') ? .35 + Math.sin(performance.now() / 400) * .1 : 0;
    { const r = lightRaw(Math.floor(this.p.x), Math.floor(this.p.y + .5), Math.floor(this.p.z)); const br = r < 0 ? 1 : Math.min(1, Math.max(.1, LCURVE[r >> 4], LCURVE[r & 15] * 1.1)); if (Math.abs(br - (this.lb ?? -1)) > .02) { this.lb = br; this.mats.forEach(m => { const c0 = m.userData.c0 || (m.userData.c0 = m.color.clone()); m.color.copy(c0).multiplyScalar(br); }); } }
    const em = this.hurt > 0 ? .55 : this.burning ? .25 : 0; this.mats.forEach(m => { const e0 = m.userData.e0; m.emissive.setRGB(e0.r + em, e0.g + (this.burning && !this.hurt ? em * .5 : 0), e0.b); });
    this.sndT -= dt; if (this.sndT < 0) { this.sndT = 6 + Math.random() * 10; sfx(C.snd, this.p, .8, .9 + Math.random() * .2); }
  }
  shoot() {
    const pl = player; const sx = this.p.x, sy = this.p.y + 1.5, sz = this.p.z; const tx = pl.p.x - sx, ty = pl.p.y + 1.2 - sy, tz = pl.p.z - sz; const d = Math.hypot(tx, tz); const sp = 20;
    const t = Math.hypot(tx, ty, tz) / sp; const v = new V3(tx / t, ty / t + 10 * t, tz / t); v.x += (Math.random() - .5) * 1.5; v.z += (Math.random() - .5) * 1.5;
    arrows.push(new Arrow(new V3(sx + Math.sin(this.yaw) * .5, sy, sz + Math.cos(this.yaw) * .5), v, this)); sfx('bow', this.p, .8);
  }
}
function lineOfSight(x0, y0, z0, x1, y1, z1) { const d = Math.hypot(x1 - x0, y1 - y0, z1 - z0); const n = Math.ceil(d * 3); for (let i = 1; i < n; i++) { const t = i / n; const b = BD[getB(Math.floor(x0 + (x1 - x0) * t), Math.floor(y0 + (y1 - y0) * t), Math.floor(z0 + (z1 - z0) * t))]; if (b.opaque) return false; } return true; }
function hitEnt(e, x, y, z, pad = 0) { return x > e.p.x - e.hw - pad && x < e.p.x + e.hw + pad && y > e.p.y - pad && y < e.p.y + e.h + pad && z > e.p.z - e.hw - pad && z < e.p.z + e.hw + pad; }

// ===================== Pfeile =====================
const arrows = [];
const arrowMats = [new THREE.MeshLambertMaterial({ color: 0x8a6a3a }), new THREE.MeshLambertMaterial({ color: 0x888888 }), new THREE.MeshLambertMaterial({ color: 0xeeeeee })];
class Arrow {
  constructor(p, v, owner) {
    this.p = p; this.v = v; this.owner = owner; this.stuck = false; this.life = 40; this.g = new THREE.Group();
    const s = new THREE.Mesh(new THREE.BoxGeometry(.04, .04, .6), arrowMats[0]); this.g.add(s);
    const h = new THREE.Mesh(new THREE.BoxGeometry(.08, .08, .1), arrowMats[1]); h.position.z = .32; this.g.add(h);
    const f = new THREE.Mesh(new THREE.BoxGeometry(.14, .02, .14), arrowMats[2]); f.position.z = -.26; this.g.add(f); const f2 = f.clone(); f2.rotation.z = Math.PI / 2; this.g.add(f2);
    scene.add(this.g); this.orient();
  }
  orient() { this.g.position.copy(this.p); this.g.lookAt(this.p.x + this.v.x, this.p.y + this.v.y, this.p.z + this.v.z); }
  kill() { scene.remove(this.g); arrows.splice(arrows.indexOf(this), 1); }
  update(dt) {
    if (this.stuck) { this.life -= dt; if (this.owner === player && !this.noPickup && player.alive && this.p.distanceTo(player.p.clone().setY(player.p.y + .9)) < 1.6) { if (addItem(127, 1)) { sfx('pop', null, .6); this.kill(); return; } } if (this.life < 0) this.kill(); return; }
    const n = 4; for (let s = 0; s < n; s++) {
      this.v.y -= 20 * dt / n; if (inWater(this.p.x, this.p.y, this.p.z)) this.v.multiplyScalar(.97);
      this.p.addScaledVector(this.v, dt / n);
      const targets = this.owner === player ? mobs : (player.gm === 0 || player.gm === 2 ? [player] : []);
      for (const e of targets) { if (e.dead || e === this.owner || (e === player && !player.alive)) continue; if (hitEnt(e, this.p.x, this.p.y, this.p.z, .15)) {
        const sp = this.v.length(); const dmg = this.owner === player ? Math.round(clamp(sp * .4 * (this.power || 1), 1, 10)) : 2 + Math.floor(Math.random() * 3);
        if (this.owner === player) e.byPlayer = true; if (this.flame && e !== player) e.fireT = 5; if (this.poison && e !== player) e.poisonT = 6; e.damage(dmg, this.p.clone().addScaledVector(this.v, -.05), this.owner !== player); sfx('hit', this.p, .8); this.kill(); return; } }
      const bx = Math.floor(this.p.x), by = Math.floor(this.p.y), bz = Math.floor(this.p.z); const bs = collBoxes(bx, by, bz);
      if (bs && bs.some(b => this.p.x >= bx + b[0] && this.p.x <= bx + b[3] && this.p.y >= by + b[1] && this.p.y <= by + b[4] && this.p.z >= bz + b[2] && this.p.z <= bz + b[5])) { this.p.addScaledVector(this.v, -dt / n * .5); this.stuck = true; sfx('thunk', this.p, .7); break; }
    }
    this.orient();
  }
}

// ===================== Gegenstände am Boden =====================
const drops = []; const iconTex = {};
function itemTex(id) { return iconTex[id] || (iconTex[id] = canvasTex(IT[id].icon)); }
function blockGeo(id, size) {
  const g = new THREE.BoxGeometry(size, size, size); const uv = g.attributes.uv; const map = [1, 0, 3, 2, 5, 4]; // Box-Reihenfolge px,nx,py,ny,pz,nz -> unsere Seiten
  for (let f = 0; f < 6; f++) { const t = texOf(id, map[f], 0); const u0 = (t % ATL) / ATL, v0 = 1 - (Math.floor(t / ATL) + 1) / ATL; for (let i = 0; i < 4; i++) { const k = f * 4 + i; uv.setXY(k, u0 + uv.getX(k) / ATL, v0 + uv.getY(k) / ATL); } }
  return g;
}
const itemMat = {};
function itemMesh(id, size) {
  const it = IT[id];
  if (it.block && BD[it.block].shape === 'cube') { return new THREE.Mesh(blockGeo(it.block, size), blockLambert); }
  if (it.block === 23) { const m = new THREE.Mesh(blockGeo(23, size), blockLambert); m.scale.y = .56; return m; }
  const m = itemMat[id] || (itemMat[id] = new THREE.MeshLambertMaterial({ map: itemTex(id), transparent: true, alphaTest: .5, side: THREE.DoubleSide }));
  return new THREE.Mesh(new THREE.PlaneGeometry(size * 1.6, size * 1.6), m);
}
class Drop {
  constructor(id, n, x, y, z, dur, e) { this.id = id; this.n = n; this.dur = dur; this.e = e; this.p = new V3(x, y, z); this.v = new V3((Math.random() - .5) * 3, 4, (Math.random() - .5) * 3); this.hw = .12; this.h = .25; this.age = 0; this.g = new THREE.Group(); const m = itemMesh(id, .25); m.position.y = .15; this.g.add(m); scene.add(this.g); }
  update(dt) {
    this.age += dt; if (this.age > 300 || this.voided) { this.kill(); return; }
    const pl = player; const d = this.p.distanceTo(new V3(pl.p.x, pl.p.y + .5, pl.p.z));
    if (pl.alive && pl.gm !== 3 && this.age > .6 && d < 1.8) { const left = addItem(this.id, this.n, this.dur, this.e); if (left === 0) { sfx('pop', null, .5); this.kill(); return; } this.n = left; }
    if (inWater(this.p.x, this.p.y + .1, this.p.z)) this.v.y = Math.min(this.v.y + 25 * dt, 1.5); else this.v.y -= 22 * dt;
    if (this.onGround) { this.v.x *= .8; this.v.z *= .8; }
    moveEnt(this, dt); this.g.position.copy(this.p); this.g.position.y += Math.sin(this.age * 3) * .06; this.g.rotation.y += dt * 1.6;
  }
  kill() { scene.remove(this.g); drops.splice(drops.indexOf(this), 1); }
}
function spawnDrop(id, n, x, y, z, dur, e) { if (!id || n <= 0 || !IT[id]) return; drops.push(new Drop(id, n, x, y, z, dur, e)); }
