// Wegpunkte – /wp set <name>, /wp del <name>, /wp list, /wp tp <name> (Cheat). Wegpunkte schweben in der Welt.
Blockwelt.mod({ id: 'waypoints', name: 'Wegpunkte', version: '1.0', author: 'Blockwelt', description: 'Orte merken und als Markierung sehen (/wp)' }, api => {
  const st = api.storage('waypoints'); const T3 = api.THREE; let all = {}; const marks = {};
  const key = () => 'w' + api.world.seed; const list = () => (all[key()] = all[key()] || {});
  const load = () => { all = st.get('all', {}); rebuild(); }; const save = () => st.set('all', all);
  function label(n) { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d'); g.fillStyle = 'rgba(20,60,120,.75)'; g.fillRect(8, 8, 240, 48); g.fillStyle = '#fff'; g.font = '600 26px Arial,sans-serif'; g.textAlign = 'center'; g.fillText('◆ ' + n, 128, 41); const t = new T3.CanvasTexture(c); const s = new T3.Sprite(new T3.SpriteMaterial({ map: t, depthTest: false, transparent: true })); s.renderOrder = 30; return s; }
  function rebuild() { for (const n in marks) api.scene.remove(marks[n]); for (const n in list()) { const p = list()[n]; const s = label(n); s.position.set(p[0], p[1] + 2.5, p[2]); api.scene.add(s); marks[n] = s; } }
  api.on('worldStart', load);
  api.on('tick', () => { const p = api.player.p; for (const n in marks) { const m = marks[n]; const d = m.position.distanceTo(p); const k = Math.max(1, d / 12); m.scale.set(3 * k, .75 * k, 1); } });
  api.command({ name: 'wp', aliases: ['waypoint', 'wegpunkt'], usage: '<set|del|list|tp> [name]', desc: 'Wegpunkte verwalten', cheat: false, complete: i => i === 0 ? ['set', 'del', 'list', 'tp'] : Object.keys(list()),
    run(a, ctx) {
      const sub = (a[0] || 'list').toLowerCase(), n = (a[1] || '').slice(0, 20), p = api.player.p;
      if (sub === 'set') { if (!n) throw new Error('Name fehlt'); list()[n] = [Math.floor(p.x) + .5, Math.floor(p.y), Math.floor(p.z) + .5]; save(); rebuild(); ctx.out('Wegpunkt „' + n + '“ gesetzt'); }
      else if (sub === 'del') { delete list()[n]; save(); rebuild(); ctx.out('Gelöscht'); }
      else if (sub === 'tp') { if (!cheatsOK(ctx)) throw new Error('Teleport braucht Cheats'); const w = list()[n]; if (!w) throw new Error('Unbekannt'); p.set(w[0], w[1], w[2]); }
      else { const l = Object.entries(list()); ctx.out(l.length ? l.map(([k, v]) => k + ' (' + v.map(Math.round).join(' ') + ', ' + Math.round(Math.hypot(v[0] - p.x, v[2] - p.z)) + ' m)').join(' · ') : 'Keine Wegpunkte. /wp set <name>'); }
    } });
});
