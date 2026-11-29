// Truhen – 27 Lagerplätze pro Truhe. Rezept: 8 Bretter im Ring (wie gewohnt).
// Inhalt wird pro Welt gespeichert und fällt beim Abbauen heraus.
Blockwelt.mod({ id: 'truhen', name: 'Truhen', version: '1.0', author: 'Blockwelt', description: 'Truhen mit 27 Plätzen' }, api => {
  const W = [150, 108, 58], D = [92, 62, 30], M = [60, 40, 20];
  const wood = (x, y) => { const n = .88 + api.hash(x, y >> 2, 71) * .18; if (x < 2 || y < 2 || x > 29 || y > 29) return [D[0], D[1], D[2]]; if (y === 12 || y === 13) return [M[0], M[1], M[2]]; return [W[0] * n, W[1] * n, W[2] * n]; };
  const CH = api.block({ id: 64, key: 'truhe', name: 'Truhe', hardness: 2.5, tool: 'axe', sound: 'wood', fuel: 7.5, price: [30, 4], textures: { top: (x, y) => (x < 2 || y < 2 || x > 29 || y > 29) ? D : [W[0] * (.9 + api.hash(x, y, 72) * .15), W[1] * .97, W[2]], side: wood }, use: e => open(e) });
  const front = api.texture('truhe_front', (x, y) => (x >= 13 && x <= 18 && y >= 10 && y <= 17) ? (x === 13 || x === 18 || y === 10 || y === 17 ? [70, 70, 75] : [200, 200, 205]) : wood(x, y));
  Object.assign(api.blocks[CH], { oriented: true, front, frontOn: front, opaque: true });
  IT[CH].icon = isoIcon(api.blocks[CH].tex[3], front, api.blocks[CH].tex[1]); ICONURL[CH] = IT[CH].icon.toDataURL();
  api.recipe(['PPP', 'P P', 'PPP'], { P: ['eichenholzbretter', 'birkenholzbretter'] }, 'truhe', 1);
  // 3D-Modell mit aufklappendem Deckel
  Object.assign(api.blocks[CH], { shape: 'model', boxes: [[1 / 16, 0, 1 / 16, 15 / 16, 14 / 16, 15 / 16]], opaque: false });
  const T3 = api.THREE, P16 = 1 / 16; const tm = t => tileMat(t); const B = api.blocks[CH];
  const mats = () => [tm(B.tex[1]), tm(B.tex[0]), tm(B.tex[3]), tm(B.tex[3]), tm(front), tm(B.tex[5])];
  const metal = new T3.MeshLambertMaterial({ color: 0xc8c8cc });
  let lastOpen = null;
  api.model(CH, { live: true, speed: 4.5, state: (x, y, z, m, k) => (gui && gui.type === 'chest' && gui.key === k) ? 1 : 0,
    onMove: (md) => { if (md.t === 0) api.sound('door', { x: md.x, y: md.y, z: md.z }, .5, .6); },
    build(x, y, z, m) {
      const root = new T3.Group(); root.position.set(x + .5, y, z + .5); root.rotation.y = [0, Math.PI / 2, Math.PI, -Math.PI / 2][m & 3];
      const body = new T3.Mesh(new T3.BoxGeometry(14 * P16, 10 * P16, 14 * P16), mats()); body.position.y = 5 * P16; root.add(body);
      const lid = new T3.Group(); lid.position.set(0, 10 * P16, -7 * P16); root.add(lid);
      const lm = new T3.Mesh(new T3.BoxGeometry(14 * P16, 4 * P16, 14 * P16), mats()); lm.position.set(0, 2 * P16, 7 * P16); lid.add(lm);
      const latch = new T3.Mesh(new T3.BoxGeometry(2 * P16, 4 * P16, 1 * P16), metal); latch.position.set(0, 1 * P16, 14.5 * P16); lid.add(latch);
      return { root, anim: t => { lid.rotation.x = -1.3 * t; } };
    } });

  const st = api.storage('truhen'); let CHEST = new Map(), dirty = false, saveT = 0;
  const key = () => 'w' + api.world.seed;
  api.on('worldStart', () => { CHEST = new Map(st.get(key(), [])); dirty = false; });
  function open(e) { const k = pk(e.x, e.y, e.z); if (!CHEST.has(k)) CHEST.set(k, Array(27).fill(null)); openGui('chest', k); api.sound('door', { x: e.x, y: e.y, z: e.z }, .6, .7); if (NET.client) NET.send({ t: 'chOpen', k }); }
  // Mehrspieler: Der Host hält den echten Inhalt; Gäste holen ihn beim Öffnen und schicken jede Änderung zurück
  const okArr = a => Array.isArray(a) && a.length === 27 && a.every(s => s === null || (s && IT[s.id] && Number.isFinite(s.n) && s.n > 0 && s.n <= 64));
  const pushK = new Set(); let pushT = 0;
  function changed(k) { if (NET.client) NET.send({ t: 'chSet', k, a: CHEST.get(k) }); else if (NET.host) pushK.add(k); }
  api.on('tick', dt => { if (!NET.host || !pushK.size) return; pushT -= dt; if (pushT > 0) return; pushT = .15; for (const k of pushK) NET.broadcast({ t: 'chData', k, a: CHEST.get(k) || null }); pushK.clear(); });
  api.on('netHost', ev => { const m = ev.m; if (m.t === 'chOpen' && typeof m.k === 'string') { if (!CHEST.has(m.k) && api.world.get(...m.k.split(',').map(Number)) === CH) CHEST.set(m.k, Array(27).fill(null)); NET.sendTo(ev.from, { t: 'chData', k: m.k, a: CHEST.get(m.k) || null }); }
    if (m.t === 'chSet' && typeof m.k === 'string' && okArr(m.a) && api.world.get(...m.k.split(',').map(Number)) === CH) { CHEST.set(m.k, m.a.map(s => s && { id: s.id, n: s.n | 0, d: s.d, e: s.e })); dirty = true; NET.broadcast({ t: 'chData', k: m.k, a: CHEST.get(m.k) }, ev.from); if (gui && gui.type === 'chest' && gui.key === m.k) renderGui(); } });
  api.on('netClient', m => { if (m.t === 'chData' && typeof m.k === 'string') { if (m.a) CHEST.set(m.k, m.a); else CHEST.delete(m.k); if (gui && gui.type === 'chest' && gui.key === m.k) renderGui(); } });
  api.on('blockSet', e => { if (e.old === CH && e.id !== CH && NET.host) { const k = pk(e.x, e.y, e.z); if (CHEST.has(k)) { CHEST.delete(k); dirty = true; pushK.add(k); } } });
  const _cont = cont; cont = function (c) { return c === 'ch' ? CHEST.get(gui.key) : _cont(c); };
  const _click = slotClick; slotClick = function (c, i, btn, shift) {
    if (gui && gui.type === 'chest') { dirty = true; const k = gui.key; setTimeout(() => changed(k), 0); }
    if (gui && gui.type === 'chest' && c === 'inv' && shift && player.inv[i]) { // Inventar → Truhe
      const s = player.inv[i], arr = CHEST.get(gui.key), stk = IT[s.id].stack;
      for (let j = 0; j < 27 && s.n > 0; j++) { const t = arr[j]; if (t && t.id === s.id && t.n < stk && !IT[s.id].tool) { const k = Math.min(s.n, stk - t.n); t.n += k; s.n -= k; } }
      for (let j = 0; j < 27 && s.n > 0; j++) if (!arr[j]) { arr[j] = Object.assign({}, s); s.n = 0; }
      if (!s.n) player.inv[i] = null; renderGui(); updHotbar(); return;
    }
    return _click(c, i, btn, shift);
  };
  api.ui.gui('chest', () => { const arr = CHEST.get(gui.key) || [];
    return { html: `<div class="gp panel"><h3>Truhe</h3><div class="grid g9">${arr.map((_, i) => sl('ch', i, arr)).join('')}</div>
      <p class="hint" style="margin:8px 0">Umschalt+Klick verschiebt zwischen Truhe und Inventar.</p>
      <h3>Inventar</h3><div class="grid g9">${Array.from({ length: 27 }, (_, k) => sl('inv', k + 9, player.inv)).join('')}</div><div class="grid g9" style="margin-top:10px">${Array.from({ length: 9 }, (_, k) => sl('inv', k, player.inv)).join('')}</div></div>` }; });
  api.on('blockBroken', e => { if (e.id !== CH) return; const k = pk(e.x, e.y, e.z); const arr = CHEST.get(k); if (arr) arr.forEach(s => s && spawnDrop(s.id, s.n, e.x + .5, e.y + .5, e.z + .5, s.d, s.e)); CHEST.delete(k); dirty = true; });
  const persist = () => { if (dirty) { st.set(key(), [...CHEST]); dirty = false; } };
  api.on('tick', dt => { saveT -= dt; if (saveT < 0) { saveT = 5; persist(); } });
  addEventListener('beforeunload', persist);
  // Schnittstelle: andere Mods (z. B. automatisches Sieb) können Truhen befüllen und leeren
  Blockwelt.truhen = { changed,
    slots(x, y, z) { if (api.world.get(x, y, z) !== CH) return null; const k = pk(x, y, z); if (!CHEST.has(k)) CHEST.set(k, Array(27).fill(null)); return CHEST.get(k); },
    add(x, y, z, id, n = 1) { const a = this.slots(x, y, z); if (!a) return n; const max = (IT[id] && IT[id].stack) || 64;
      for (let i = 0; i < 27 && n > 0; i++) { const s = a[i]; if (s && s.id === id && !s.e && s.n < max) { const t = Math.min(n, max - s.n); s.n += t; n -= t; } }
      for (let i = 0; i < 27 && n > 0; i++) if (!a[i]) { const t = Math.min(n, max); a[i] = { id, n: t }; n -= t; } dirty = true; changed(pk(x, y, z)); if (gui && gui.type === 'chest') renderGui(); return n; },
    take(x, y, z, test) { const a = this.slots(x, y, z); if (!a) return 0; for (let i = 0; i < 27; i++) { const s = a[i]; if (s && test(s.id)) { const id = s.id; s.n--; if (!s.n) a[i] = null; dirty = true; changed(pk(x, y, z)); if (gui && gui.type === 'chest') renderGui(); return id; } } return 0; }
  };
});
