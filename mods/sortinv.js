// Inventar sortieren – Taste X (oder /sort): fasst Stapel zusammen und sortiert das Rucksack-Inventar.
Blockwelt.mod({ id: 'sortinv', name: 'Inventar sortieren', version: '1.0', author: 'Blockwelt', description: 'X (im Inventar) oder /sort sortiert das Inventar' }, api => {
  function sort(withHotbar) {
    const inv = api.player.inv, from = withHotbar ? 0 : 9; const items = inv.slice(from).filter(Boolean); const merged = [];
    for (const s of items) { const it = api.items[s.id]; const m = it.stack > 1 && merged.find(x => x.id === s.id && x.n < it.stack); if (m) { const k = Math.min(s.n, it.stack - m.n); m.n += k; s.n -= k; if (s.n) merged.push(s); } else merged.push(s); }
    merged.sort((a, b) => a.id - b.id || b.n - a.n); for (let i = from; i < 36; i++) inv[i] = merged[i - from] || null; updHotbar(); heldUpdate(); if (gui) renderGui();
  }
  // X sortiert im geöffneten Inventar (im Spiel liegt auf X die Ausweichrolle)
  api.key.add('sortinv', 'Inventar sortieren', 'KeyX', 'Im Inventar', 'gui');
  api.on('guiKey', e => { if (api.key.is(e, 'sortinv')) { sort(false); api.ui.toast('Inventar sortiert'); return false; } });
  api.command({ name: 'sort', aliases: ['sortieren'], usage: '[alles]', desc: 'Inventar sortieren', cheat: false, run: (a, ctx) => { sort(a[0] === 'alles'); ctx.out('Inventar sortiert'); } });
});
