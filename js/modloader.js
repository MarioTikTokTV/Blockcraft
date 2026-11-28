// ===================== Mod-Loader & Mod-API =====================
// Lädt zuerst alle Mods aus mods/mods.json (und eigene Mods aus dem Browser), danach startet das Spiel.
(function () {
  const OFF_KEY = 'bw-mods-off', LOCAL_KEY = 'bw-localmods';
  const store = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  let nextBlock = 2000, nextItem = 400, current = null;
  const BWAPI = window.Blockwelt = {
    version: '1.1.0', mods: [], files: [],
    THREE, get scene() { return scene; }, get camera() { return camera; }, get player() { return player; }, get net() { return NET; },
    /** Mod anmelden: Blockwelt.mod({id, name, version, author, description}, api => { ... }) */
    mod(meta, init) {
      const m = Object.assign({ id: meta.id || meta.name, file: current }, meta); this.mods.push(m);
      try { init && init(this, m); console.info('[Blockwelt] Mod geladen:', m.name); } catch (e) { m.error = String(e.message || e); console.error('[Blockwelt] Mod-Fehler in ' + m.name, e); }
      return m;
    },
    on: (ev, fn) => EV.on(ev, fn),
    emit: (ev, data) => EV.emit(ev, data),
    world: { get: (x, y, z) => getB(x, y, z), set: (x, y, z, id, meta) => setB(x, y, z, id, meta), meta: (x, y, z) => getM(x, y, z), top: (x, z) => topAt(x, z), get type() { return WTYPE; }, get seed() { return SEED; }, breakBlock: (x, y, z, drops = true) => breakBlock(x, y, z, drops), get time() { return dayT; }, set time(v) { setTime(v); } },
    ui: {
      toast, chat: addChat, sys: sysMsg, error: errMsg,
      hud(id, css) { let el = document.getElementById(id); if (!el) { el = document.createElement('div'); el.id = id; el.style.cssText = 'position:absolute;pointer-events:none;' + (css || ''); document.getElementById('hud').appendChild(el); } return el; },
      openGui(type) { openGui(type); }, gui(type, render, actions) { EXTGUI[type] = render; Object.assign(EXTACT, actions || {}); }
    },
    blocks: BD, items: IT,
    item(k) { return itemArg(k); },
    give(k, n = 1) { giveItem(itemArg(k), n); },
    drop(k, n, x, y, z) { spawnDrop(itemArg(k), n, x, y, z); },
    command(def) { return cmd([def.name].concat(def.aliases || []), def); },
    run(line) { return runCommand(line, playerCtx()); },
    recipe(pattern, keys, out, n = 1) { const k = {}; for (const c in keys) k[c] = [].concat(keys[c]).map(v => itemArg(v)); RC.push({ p: pattern, k, out: itemArg(out), n }); },
    smelt(inp, out) { const i = itemArg(inp); IT[i].smelt = itemArg(out); },
    price(item, buy, sell) { PR[itemArg(item)] = [buy || 0, sell || 0]; },
    job(key, def) { JOBS[key] = def; },
    sound(name, pos, vol, pitch) { sfx(name, pos, vol, pitch); },
    storage(id) { const p = 'bw-mod-' + id + '-'; return { get: (k, d) => store(p + k, d), set: (k, v) => save(p + k, v) }; },
    /** Neue Textur (32×32) zeichnen: fn(x, y) liefert [r, g, b] oder [r, g, b, a] */
    texture(name, fn) { if (T[name] !== undefined) return T[name]; if (tileN >= ATL * ATL) throw new Error('Texturatlas voll'); const id = paint(name, fn); if (typeof atlasTex !== 'undefined') atlasTex.needsUpdate = true; return id; },
    /** Block registrieren. textures: {all} oder {top, side, bottom}; Werte = Funktion (x,y) oder Name einer vorhandenen Textur */
    block(def) {
      const id = def.id || nextBlock++; if (id > 4095) throw new Error('Keine Block-IDs mehr frei');
      const tx = def.textures || {}; const tile = (v, nm) => typeof v === 'function' ? this.texture((def.key || 'mod' + id) + '_' + nm, v) : T[v];
      const all = tx.all !== undefined ? tile(tx.all, 'all') : null; const top = tx.top !== undefined ? tile(tx.top, 'top') : all, side = tx.side !== undefined ? tile(tx.side, 'side') : all, bottom = tx.bottom !== undefined ? tile(tx.bottom, 'bottom') : top;
      blk(id, def.name, null, { hard: def.hardness ?? 1, tool: def.tool || null, tier: def.tier || 0, snd: def.sound || 'stone', opaque: def.opaque ?? true, solid: def.solid ?? true, light: def.light === true ? true : (def.light || false), cullSelf: !!def.cullSelf, drop: def.drop !== undefined ? (typeof def.drop === 'function' ? def.drop : def.drop === 0 ? 0 : itemArg(def.drop)) : id, use: def.use ? 'mod_' + id : undefined });
      BD[id].tex = [side, side, bottom, top, side, side];
      if (def.use) EV.on('interact', e => { if (e.id === id) { def.use(e); return false; } });
      IT[id] = { id, name: def.name, stack: 64, block: id, icon: isoIcon(top, side, side), fuel: def.fuel }; ICONURL[id] = IT[id].icon.toDataURL(); indexItem(id); if (def.key) ITKEY[def.key] = id;
      if (def.price) PR[id] = def.price; return id;
    },
    /** Block mit fertigen Kacheln/Eigenschaften (für Formen, Meta-Texturen usw.): tex = [6 Kachel-IDs] oder eine Kachel-ID */
    addBlock(id, key, name, props, icon) { const tex = props.tex; delete props.tex; blk(id, name, null, Object.assign({ drop: id }, props)); BD[id].tex = Array.isArray(tex) ? tex : Array(6).fill(tex);
      const t = BD[id].tex; IT[id] = { id, name, stack: props.stack || 64, block: id, icon: icon || isoIcon(t[3], t[0], t[1]), fuel: props.fuel }; ICONURL[id] = IT[id].icon.toDataURL(); indexItem(id); if (key) ITKEY[key] = id; if (props.price) PR[id] = props.price; return id; },
    /** Symbol aus einem fertigen Canvas oder einer Zeichenfunktion */
    iconOf(fn) { return icon(g => fn(g, { line, oline, poly, blob, px, rgb })); },
    /** Gegenstand registrieren. icon: Funktion (ctx2d) die auf 32×32 zeichnet */
    itemDef(def) {
      const id = def.id || nextItem++; const ic = icon(g => def.icon ? def.icon(g, { line, oline, poly, blob, px, rgb }) : (g.fillStyle = '#f0f', g.fillRect(8, 8, 16, 16)));
      IT[id] = Object.assign({ id, name: def.name, stack: def.stack || 64, icon: ic }, def.food ? { food: def.food, sat: def.saturation || def.food * .6 } : {}, def.fuel ? { fuel: def.fuel } : {}, def.tool ? { tool: def.tool, stack: 1 } : {}, def.extra || {});
      ICONURL[id] = ic.toDataURL(); indexItem(id); if (def.key) ITKEY[def.key] = id; if (def.price) PR[id] = def.price; return id;
    },
    keybind(code, fn, desc, id) { const k = id || ('mod:' + (current || '') + ':' + (desc || code)); KB.add(k, desc || code, code, 'Mods'); EV.on('key', e => { if (KB.is(e, k)) { fn(e); return false; } }); if (desc) this.keys.push([code, desc]); return k; },
    key: { add: (id, label, def, group, ctx) => KB.add(id, label, def, group, ctx), is: (e, id) => KB.is(e, id), down: id => KB.down(id), name: id => KB.name(id) },
    keys: [], recipes: [],
    /** Animiertes Blockmodell: def = { build(x,y,z,meta) => {root, anim(t)}, state(x,y,z,meta,key) => 0..1, speed, live } */
    model(id, def) { registerModel(id, def); },
    hash: (x, y, s) => hsh(x, y, 0, s)
  };
  function loadScript(src) { return new Promise(res => { const s = document.createElement('script'); s.src = (window.BW_V && /^mods\//.test(src)) ? src + '?v=' + window.BW_V : src; s.onload = () => res(true); s.onerror = () => { console.warn('[Blockwelt] Mod nicht gefunden:', src); res(false); }; document.head.appendChild(s); }); }
  function runLocal(m) { current = 'local:' + m.name; try { const url = URL.createObjectURL(new Blob([m.code], { type: 'text/javascript' })); return loadScript(url); } catch (e) { try { new Function(m.code)(); } catch (err) { console.error(err); } } }
  async function boot() {
    const off = store(OFF_KEY, []); let list = []; let cfg = {};
    try { const r = await fetch('mods/mods.json', { cache: 'no-store' }); if (r.ok) { cfg = await r.json(); list = (cfg.mods || []).slice(); } } catch (e) { }
    BWAPI.cfg = cfg; const packs = BWAPI.packs = cfg.packs || {}; let pk2 = store('bw-pack', ''); if (!packs[pk2]) pk2 = ''; BWAPI.pack = pk2 ? Object.assign({ id: pk2 }, packs[pk2]) : null; if (BWAPI.pack) list = list.concat(BWAPI.pack.mods || []);
    renderPackSel(packs, pk2);
    for (const f of list) { BWAPI.files.push({ file: f, off: off.includes(f) }); if (off.includes(f)) continue; current = f; const ok = await loadScript('mods/' + f); if (!ok) BWAPI.files[BWAPI.files.length - 1].missing = true; }
    for (const m of store(LOCAL_KEY, [])) { BWAPI.files.push({ file: 'local:' + m.name, local: true, off: off.includes('local:' + m.name) }); if (!off.includes('local:' + m.name)) await runLocal(m); }
    current = null; renderModsPanel(); BW_BOOT();
  }
  function renderPackSel(packs, cur) {
    const sel = document.getElementById('packSel'); if (!sel) return; sel.textContent = ''; const o0 = document.createElement('option'); o0.value = ''; o0.textContent = 'Kein Modpack (nur Einzel-Mods)'; sel.appendChild(o0);
    for (const k in packs) { const o = document.createElement('option'); o.value = k; o.textContent = packs[k].name; sel.appendChild(o); } sel.value = cur;
    const d = document.getElementById('packDesc'); if (d) d.textContent = cur ? packs[cur].description || '' : '';
    sel.onchange = () => { save('bw-pack', sel.value); document.getElementById('modHint').hidden = false; if (d) d.textContent = sel.value ? packs[sel.value].description || '' : ''; };
    if (cur && packs[cur].world === 'sky') { const t = document.getElementById('nwType'); if (t) { t.value = 'sky'; document.getElementById('nwCheats').checked = false; } }
    const nw = document.getElementById('nwPack'); if (nw) { nw.textContent = ''; const v0 = document.createElement('option'); v0.value = ''; v0.textContent = 'Vanilla (ohne Modpack)'; nw.appendChild(v0); for (const k in packs) { const o = document.createElement('option'); o.value = k; o.textContent = packs[k].name; nw.appendChild(o); } nw.value = cur; nw.onchange = () => { const p = packs[nw.value]; if (p && p.world === 'sky') document.getElementById('nwType').value = 'sky'; }; }
    const sub = document.querySelector('#menu .sub'); if (sub && cur) sub.textContent = 'Modpack: ' + packs[cur].name;
  }
  function renderModsPanel() {
    const el = document.getElementById('modList'); if (!el) return; el.textContent = '';
    if (!BWAPI.files.length) { el.textContent = 'Keine Mods gefunden.'; return; }
    for (const f of BWAPI.files) {
      const m = BWAPI.mods.find(x => x.file === f.file); const row = document.createElement('label'); row.className = 'modrow';
      const cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = !f.off; cb.onchange = () => { const o = store(OFF_KEY, []).filter(x => x !== f.file); if (!cb.checked) o.push(f.file); save(OFF_KEY, o); document.getElementById('modHint').hidden = false; };
      const t = document.createElement('span'); t.textContent = m ? `${m.name} ${m.version || ''} – ${m.description || ''}${m.error ? '  ⚠ Fehler: ' + m.error : ''}` : f.file + (f.off ? ' (aus)' : f.missing ? ' (Datei fehlt)' : '');
      row.append(cb, t);
      if (f.local) { const del = document.createElement('button'); del.className = 'mini'; del.textContent = 'Entfernen'; del.onclick = ev => { ev.preventDefault(); save(LOCAL_KEY, store(LOCAL_KEY, []).filter(x => 'local:' + x.name !== f.file)); row.remove(); document.getElementById('modHint').hidden = false; }; row.append(del); }
      el.appendChild(row);
    }
  }
  const fi = document.getElementById('modFile');
  if (fi) fi.onchange = async () => { for (const file of fi.files) { const code = await file.text(); const l = store(LOCAL_KEY, []).filter(x => x.name !== file.name); l.push({ name: file.name, code }); save(LOCAL_KEY, l); } document.getElementById('modHint').hidden = false; document.getElementById('modList').insertAdjacentHTML('beforeend', '<p class="hint">Neue Mod gespeichert.</p>'); };
  const rb = document.getElementById('bReload'); if (rb) rb.onclick = () => { saveGame(); location.reload(); };
  boot();
})();
