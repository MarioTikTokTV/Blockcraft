// Laubzerfall & Tickrate – wie in Skyblock-Modpacks: Ohne Stamm zerfällt Laub schnell und lässt Setzlinge, Stöcke und Äpfel fallen.
// /tickrate <1–20> beschleunigt Laubzerfall und Setzling-Wachstum (Standard dieser Mod: 3).
Blockwelt.mod({ id: 'leafdecay', name: 'Laubzerfall & Tickrate', version: '1.0', author: 'Blockwelt', description: 'Laub ohne Stamm zerfällt schnell, /tickrate' }, api => {
  const st = api.storage('leafdecay'); let rate = st.get('rate', 3); Blockwelt.tickrate = rate;
  const LOGS = new Set([7, 10]); const isLeaf = id => api.blocks[id] && api.blocks[id].leaves;
  const queue = new Map(); // "x,y,z" -> Sekunden bis Prüfung
  let sndT = 0;
  function enqueueAround(x, y, z) {
    for (let dx = -4; dx <= 4; dx++) for (let dy = -4; dy <= 4; dy++) for (let dz = -4; dz <= 4; dz++) {
      if (!isLeaf(api.world.get(x + dx, y + dy, z + dz))) continue; const k = (x + dx) + ',' + (y + dy) + ',' + (z + dz);
      if (!queue.has(k) && !PLACED.has(k)) queue.set(k, .15 + Math.random() * 1.1);
    }
  }
  function supported(x, y, z) { // Breitensuche durch Laub, max. 4 Schritte bis zu einem Stamm
    const seen = new Set([x + ',' + y + ',' + z]); let front = [[x, y, z]];
    for (let d = 0; d < 4; d++) { const next = []; for (const [a, b, c] of front) for (const [dx, dy, dz] of N6) {
      const nx = a + dx, ny = b + dy, nz = c + dz, k = nx + ',' + ny + ',' + nz; if (seen.has(k)) continue; seen.add(k); const id = api.world.get(nx, ny, nz);
      if (LOGS.has(id)) return true; if (isLeaf(id)) next.push([nx, ny, nz]); } front = next; if (!front.length) break; }
    return false;
  }
  function decay(x, y, z) {
    const id = api.world.get(x, y, z); const b = api.blocks[id]; const drop = typeof b.drop === 'function' ? b.drop() : b.drop;
    api.world.set(x, y, z, 0); if (drop) spawnDrop(drop, 1, x + .5, y + .3, z + .5);
    particles(x + .5, y + .5, z + .5, tileAvg[b.tex[3]], 4, .4, 1);
    if (sndT <= 0) { sfx('break', { x, y, z }, .35, 1, 'grass'); sndT = .12; }
    enqueueAround(x, y, z); // Kettenreaktion: Nachbarlaub erneut prüfen
  }
  api.on('blockBroken', e => { if (LOGS.has(e.id) || isLeaf(e.id)) enqueueAround(e.x, e.y, e.z); });
  api.on('tick', dt => {
    sndT -= dt; if (!queue.size) return; let budget = 40;
    for (const [k, t] of queue) {
      const nt = t - dt * rate; if (nt > 0) { queue.set(k, nt); continue; }
      queue.delete(k); const [x, y, z] = k.split(',').map(Number);
      if (isLeaf(api.world.get(x, y, z)) && !PLACED.has(k) && !supported(x, y, z)) decay(x, y, z);
      if (--budget <= 0) break;
    }
  });
  // Tickrate beschleunigt auch Setzlinge (nur Einzelspieler/Host, Gäste bekommen das Wachstum vom Host)
  api.on('tick', dt => { if (rate <= 1 || api.net.client) return; for (const [k, t] of SAPS) SAPS.set(k, t - dt * (rate - 1)); });
  api.command({ name: 'tickrate', aliases: ['tickspeed'], usage: '[1–20]', desc: 'Tempo für Laubzerfall und Pflanzenwachstum', cheat: false, run(a, ctx) {
    if (a[0]) { rate = Math.max(1, Math.min(20, parseFloat(a[0].replace(',', '.')) || 3)); st.set('rate', rate); Blockwelt.tickrate = rate; }
    ctx.out('Tickrate: ' + rate + '× (Laubzerfall und Setzlinge). Normal = 1');
  } });
});
