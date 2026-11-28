// Todespunkt – merkt sich, wo du gestorben bist. /back bringt dich hin (Cheat), sonst zeigt der Chat die Koordinaten.
Blockwelt.mod({ id: 'deathpoint', name: 'Todespunkt', version: '1.0', author: 'Blockwelt', description: 'Zeigt den letzten Todesort, /back' }, api => {
  let last = null;
  api.on('death', e => { last = [e.pos.x, e.pos.y, e.pos.z]; });
  api.on('respawn', () => { if (last) api.ui.sys('Du bist bei X ' + Math.round(last[0]) + ' Y ' + Math.round(last[1]) + ' Z ' + Math.round(last[2]) + ' gestorben. ' + (cheatsOK({ src: 'player' }) ? '/back bringt dich hin.' : '')); });
  api.command({ name: 'back', aliases: ['zurueck'], desc: 'Zum letzten Todesort', run(a, ctx) { if (!last) throw new Error('Kein Todesort gespeichert'); api.player.p.set(last[0], Math.max(last[1], 2), last[2]); ctx.out('Zurück am Todesort'); } });
});
