// Veinminer & Baumfäller – beim Schleichen ganze Erzadern oder Baumstämme auf einmal abbauen.
Blockwelt.mod({ id: 'veinminer', name: 'Veinminer', version: '1.0', author: 'Blockwelt', description: 'Schleichen + Abbauen: ganze Erzader / ganzer Baum' }, api => {
  const ORES = new Set([17, 18, 19, 20]), LOGS = new Set([7, 10]); let busy = false;
  api.on('blockBroken', e => {
    const pl = api.player; if (busy || !pl.sneak || pl.gm !== 0 || !e.harvest) return;
    const s = held(); const tool = s && api.items[s.id].tool;
    const ore = ORES.has(e.id) && tool && tool.type === 'pick', log = LOGS.has(e.id) && tool && tool.type === 'axe'; if (!ore && !log) return;
    busy = true; const seen = new Set(), q = [[e.x, e.y, e.z]]; let n = 0;
    while (q.length && n < 48) { const [x, y, z] = q.shift(); for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) { const k = (x + dx) + ',' + (y + dy) + ',' + (z + dz); if (seen.has(k)) continue; seen.add(k); if (api.world.get(x + dx, y + dy, z + dz) !== e.id) continue; const bt = breakTime(e.id, held()); if (!held()) break; api.world.breakBlock(x + dx, y + dy, z + dz, bt.can); useDurability(held()); pl.exh += .02; n++; q.push([x + dx, y + dy, z + dz]); } }
    if (n) api.ui.toast((ore ? 'Erzader: ' : 'Baum: ') + (n + 1) + ' Blöcke'); busy = false;
  });
});
