// Ultimine – Taste ^ (links neben der 1) gedrückt halten und einen Block abbauen:
// alle zusammenhängenden Blöcke derselben Art werden mit abgebaut. Vorschau zeigt, welche Blöcke betroffen sind.
Blockwelt.mod({ id: 'ultimine', name: 'Ultimine', version: '1.0', author: 'Blockwelt', description: '^ halten + abbauen: alle gleichen Blöcke mit abbauen, Beute landet an einer Stelle' }, api => {
  const st = api.storage('ultimine'); let limit = st.get('limit', 64); KB.add('ultimine', 'Ultimine (halten + abbauen)', st.get('key', 'Backquote'), 'Mods');
  let down = false, busy = false, cacheKey = '', cache = [], prevT = 0;
  const T3 = api.THREE; const edge = new T3.EdgesGeometry(new T3.BoxGeometry(1.01, 1.01, 1.01)); const lmat = new T3.LineBasicMaterial({ color: 0xffe040, transparent: true, opacity: .8, depthTest: false });
  const marks = new T3.Group(); api.scene.add(marks); const pool = [];
  const info = api.ui.hud('ultimineInfo', 'left:50%;top:calc(50% + 22px);transform:translateX(-50%);font-size:15px;color:#ffe040;text-shadow:1px 1px 0 #000;display:none');
  addEventListener('keydown', e => { if (KB.is(e, 'ultimine')) { down = true; if (!e.repeat && !chatOpen && !gui) e.preventDefault(); } });
  addEventListener('keyup', e => { if (KB.is(e, 'ultimine')) down = false; });
  addEventListener('blur', () => down = false);
  function collect(x, y, z, id) {
    const out = [], seen = new Set([x + ',' + y + ',' + z]), q = [[x, y, z]];
    while (q.length && out.length < limit) {
      const [cx, cy, cz] = q.shift();
      for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) {
        const nx = cx + dx, ny = cy + dy, nz = cz + dz, k = nx + ',' + ny + ',' + nz; if (seen.has(k)) continue; seen.add(k);
        if (api.world.get(nx, ny, nz) !== id || out.length >= limit) continue; out.push([nx, ny, nz]); q.push([nx, ny, nz]);
      }
    }
    return out.sort((a, b) => Math.hypot(a[0] - x, a[1] - y, a[2] - z) - Math.hypot(b[0] - x, b[1] - y, b[2] - z));
  }
  // Vorschau
  api.on('tick', dt => {
    const pl = api.player; const active = down && !chatOpen && !gui && target && (pl.gm === 0 || pl.gm === 1);
    marks.visible = !!active; info.style.display = active ? 'block' : 'none'; if (!active) return;
    prevT -= dt; const k = target.x + ',' + target.y + ',' + target.z + ',' + target.id;
    if (k !== cacheKey || prevT < 0) { cacheKey = k; prevT = .3; cache = [[target.x, target.y, target.z]].concat(collect(target.x, target.y, target.z, target.id)).slice(0, limit); }
    for (let i = 0; i < Math.max(cache.length, pool.length); i++) { let m = pool[i]; if (!m) { m = new T3.LineSegments(edge, lmat); m.renderOrder = 25; marks.add(m); pool.push(m); } m.visible = i < cache.length; if (i < cache.length) m.position.set(cache[i][0] + .5, cache[i][1] + .5, cache[i][2] + .5); }
    info.textContent = 'Ultimine: ' + cache.length + ' × ' + api.items[target.id === 25 ? 24 : target.id].name;
  });
  // Abbauen
  api.on('blockBroken', e => {
    const pl = api.player; if (busy || !down || !(pl.gm === 0 || pl.gm === 1) || e.id === 22) return;
    busy = true; const list = collect(e.x, e.y, e.z, e.id).slice(0, limit - 1); let n = 0; const d0 = drops.length;
    for (const [x, y, z] of list) {
      if (api.world.get(x, y, z) !== e.id) continue; const s = held();
      if (pl.gm === 0) { const bt = breakTime(e.id, s); if (bt.t === Infinity) break; api.world.breakBlock(x, y, z, bt.can); if (s && api.items[s.id].tool && api.blocks[e.id].hard > 0) { useDurability(s); if (!held()) { n++; break; } } pl.exh += .025; }
      else api.world.breakBlock(x, y, z, false);
      n++;
    }
    // Alle Beute auf den zuerst abgebauten Block ziehen und gleiche Stapel zusammenfassen
    const fresh = drops.filter((d, i) => i >= d0 || d.age === 0), byId = {}; // inkl. Beute des Hauptblocks
    for (const d of fresh) { d.p.set(e.x + .5, e.y + .3, e.z + .5); d.v.set(0, 1.5, 0);
      const k = d.id + ':' + (d.dur ?? '') + ':' + (d.e ? JSON.stringify(d.e) : ''); const first = byId[k];
      if (first && !IT[d.id].tool && first.n + d.n <= IT[d.id].stack) { first.n += d.n; d.kill(); } else byId[k] = d; }
    if (fresh.length) particles(e.x + .5, e.y + .5, e.z + .5, [1, .9, .4], 8, .3, 2);
    busy = false; if (n) api.ui.toast('Ultimine: ' + (n + 1) + ' Blöcke abgebaut'); cacheKey = '';
  });
  api.command({ name: 'ultimine', usage: '[maximale Anzahl 1–256]', desc: 'Ultimine-Grenze einstellen', cheat: false, run(a, ctx) { if (a[0]) { limit = Math.max(1, Math.min(256, parseInt(a[0]) || 64)); st.set('limit', limit); } ctx.out('Ultimine baut bis zu ' + limit + ' Blöcke ab. Taste: ^ halten'); } });
});
