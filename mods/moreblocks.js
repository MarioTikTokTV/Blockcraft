// Mehr Blöcke – Beispiel-Mod: neue Blöcke mit eigenen Texturen, Rezepten und Shop-Preisen.
Blockwelt.mod({ id: 'moreblocks', name: 'Mehr Blöcke', version: '1.0', author: 'Blockwelt', description: 'Marmor, Leuchtstein, Obsidian, Kistenholz, Moosstein' }, api => {
  const h = (x, y, s) => api.hash(x, y, s);
  const marble = api.block({ id: 44, key: 'marmor', name: 'Marmor', hardness: 1.5, tool: 'pick', tier: 1, price: [0, 3],
    textures: { all: (x, y) => { const v = Math.sin((x + y * .6) * .35 + Math.sin(y * .3) * 2) > .92 ? .78 : 1; const n = .92 + h(x, y, 1) * .08; return [236 * v * n, 234 * v * n, 228 * v * n]; } } });
  const glow = api.block({ id: 45, key: 'leuchtstein', name: 'Leuchtstein', hardness: .3, light: true, sound: 'glass', price: [30, 8],
    textures: { all: (x, y) => { const c = h(x >> 2, y >> 2, 2); const n = h(x, y, 3); return c > .6 ? [255, 236, 150 + n * 60] : c > .3 ? [240, 190, 90] : [200 + n * 30, 150, 60]; } } });
  const obs = api.block({ id: 46, key: 'obsidian', name: 'Obsidian', hardness: 25, tool: 'pick', tier: 4, price: [0, 20],
    textures: { all: (x, y) => { const n = h(x, y, 4), c = h(x >> 1, y >> 1, 5); return c > .85 ? [90, 60, 130] : [20 + n * 20, 14 + n * 14, 34 + n * 28]; } } });
  const crate = api.block({ id: 47, key: 'kistenholz', name: 'Kistenholz', hardness: 2, tool: 'axe', sound: 'wood', fuel: 7.5,
    textures: { all: (x, y) => { if (x < 2 || y < 2 || x > 29 || y > 29 || Math.abs(x - y) < 2 || Math.abs(x + y - 31) < 2) return [120, 88, 50]; return [170 + h(x, y >> 2, 6) * 20, 130, 80]; } } });
  const moss = api.block({ id: 48, key: 'moosstein', name: 'Moosiger Bruchstein', hardness: 2, tool: 'pick', tier: 1, price: [0, 2],
    textures: { all: (x, y) => { const m = h(x >> 1, y >> 1, 7) < .35; const n = .8 + h(x, y, 8) * .3; return m ? [80 * n, 130 * n, 60 * n] : [128 * n, 128 * n, 128 * n]; } } });
  api.recipe(['SS', 'SS'], { S: 'sandstein' }, 'marmor', 4);
  api.recipe([' G ', 'GCG', ' G '], { G: 'glas', C: 'kohle' }, 'leuchtstein', 2);
  api.recipe(['DD', 'DD'], { D: 'diamant' }, 'obsidian', 1);
  api.recipe(['P|P', '|P|', 'P|P'], { P: 'eichenholzbretter', '|': 'stock' }, 'kistenholz', 4);
  api.recipe(['CL'], { C: 'bruchstein', L: 'eichenlaub' }, 'moosiger_bruchstein', 1);
});
