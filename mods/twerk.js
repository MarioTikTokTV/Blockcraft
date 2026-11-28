// Wachstums-Twerk – wiederholtes Schleichen (Umschalt antippen) neben Setzlingen lässt sie schneller zu Bäumen wachsen.
Blockwelt.mod({ id: 'twerk', name: 'Wachstums-Twerk', version: '1.0', author: 'Blockwelt', description: 'Schleichen neben Setzlingen und Feldfrüchten = schneller wachsen' }, api => {
  const RADIUS = 5, BOOST_MIN = 6, BOOST_MAX = 12; // Sekunden Wachstum pro Schleich-Tipp
  let last = 0;
  addEventListener('keydown', e => {
    if ((e.code !== 'ShiftLeft' && e.code !== 'ShiftRight') || e.repeat) return;
    const pl = api.player; if (!running || gui || chatOpen || !pl.alive || pl.gm === 3) return;
    const now = performance.now(); if (now - last < 150) return; last = now;
    const px = pl.p.x, py = pl.p.y, pz = pl.p.z; let hit = 0;
    for (const [k, t] of SAPS) {
      const [x, y, z] = k.split(',').map(Number);
      if (Math.abs(x + .5 - px) > RADIUS || Math.abs(z + .5 - pz) > RADIUS || Math.abs(y - py) > 2) continue;
      const nt = t - (BOOST_MIN + Math.random() * (BOOST_MAX - BOOST_MIN)); hit++;
      particles(x + .5, y + .4, z + .5, [.45, .95, .35], 4, .35, 2.5);
      if (api.net.client && nt <= 0) { SAPS.delete(k); const id = api.world.get(x, y, z); if (!growTree(x, y, z, id === 43)) SAPS.set(k, 10); } // Gäste lassen den Baum selbst wachsen
      else SAPS.set(k, Math.max(0, nt));
    }
    if (Blockwelt.farm) for (let dx = -RADIUS; dx <= RADIUS; dx++) for (let dz = -RADIUS; dz <= RADIUS; dz++) for (let dy = -2; dy <= 2; dy++) {
      const x = Math.floor(px) + dx, y = Math.floor(py) + dy, z = Math.floor(pz) + dz, id = api.world.get(x, y, z);
      if ((Blockwelt.farm.crops[id] || id === Blockwelt.farm.CANE) && Math.random() < .3) { if (!api.net.client || true) Blockwelt.farm.grow(x, y, z); particles(x + .5, y + .4, z + .5, [.45, .95, .35], 3, .35, 2.5); hit++; }
    }
    if (hit) api.sound('pop', null, .15, 1.6);
  });
});
