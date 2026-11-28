// Erfahrung – XP-Kugeln von Kreaturen, Erzen, Ofen und Handel. Spielerlevel mit Leiste über der Hotbar.
// Level braucht man zum Verzaubern (Verzauberungstisch) und am Amboss.
Blockwelt.mod({ id: 'xp', name: 'Erfahrung & Level', version: '1.0', author: 'Blockwelt', description: 'XP-Kugeln, Spielerlevel, Erfahrungsleiste' }, api => {
  const T3 = api.THREE; const st = api.storage('xp');
  const P = { total: 0 }; // gesamte XP in dieser Welt
  const need = l => l < 16 ? 2 * l + 7 : l < 31 ? 5 * l - 38 : 9 * l - 158;
  function levelOf(total) { let l = 0, t = total; while (t >= need(l)) { t -= need(l); l++; } return { level: l, into: t, next: need(l) }; }
  const key = () => 'w' + api.world.seed;
  // ---------- Anzeige ----------
  const css = document.createElement('style'); css.textContent = '#xpbar{position:relative;width:100%;height:8px;background:#1a1a1a;border:2px solid #000;margin-top:2px}#xpbar i{display:block;height:100%;background:linear-gradient(#b8ff5a,#5fc818)}#xplvl{position:absolute;left:50%;top:-16px;transform:translateX(-50%);color:#7dff3a;font-weight:700;font-size:18px;text-shadow:2px 0 0 #000,-2px 0 0 #000,0 2px 0 #000,0 -2px 0 #000}#xpbar.zero #xplvl{display:none}';
  document.head.appendChild(css);
  const bar = document.createElement('div'); bar.id = 'xpbar'; bar.innerHTML = '<i></i><span id="xplvl"></span>'; const bottom = document.getElementById('bottom'); bottom.insertBefore(bar, document.getElementById('hotbar'));
  function draw() { const l = levelOf(P.total); bar.firstChild.style.width = (l.into / l.next * 100) + '%'; document.getElementById('xplvl').textContent = l.level; bar.classList.toggle('zero', l.level === 0); bar.style.visibility = (player.gm === 1 || player.gm === 3) ? 'hidden' : ''; }
  const save = () => st.set(key(), P.total);
  api.on('worldStart', () => { P.total = st.get(key(), 0); draw(); });
  // ---------- API ----------
  const XP = Blockwelt.xp = {
    get level() { return levelOf(P.total).level; }, get total() { return P.total; },
    add(n) { const before = levelOf(P.total).level; P.total = Math.max(0, P.total + n); const after = levelOf(P.total).level; if (after > before && after % 5 === 0) api.sound('sleep', null, .5); draw(); save(); },
    spendLevels(n) { if (player.gm === 1) return true; const l = levelOf(P.total); if (l.level < n) return false; let t = 0; for (let i = 0; i < l.level - n; i++) t += need(i); P.total = t + Math.min(l.into, need(l.level - n) - 1); draw(); save(); return true; },
    orbs(x, y, z, amount) { spawnOrbs(x, y, z, amount); }
  };
  // ---------- XP-Kugeln ----------
  const orbTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d'); g.fillStyle = '#2a5a00'; g.fillRect(4, 3, 8, 10); g.fillRect(3, 4, 10, 8); g.fillStyle = '#9dff3a'; g.fillRect(5, 4, 6, 8); g.fillRect(4, 5, 8, 6); g.fillStyle = '#f0ffb0'; g.fillRect(6, 5, 2, 2); return canvasTex(c); })();
  const orbMat = new T3.SpriteMaterial({ map: orbTex, transparent: true, depthWrite: false });
  const ORBS = [];
  function spawnOrbs(x, y, z, amount) {
    amount = Math.round(amount); while (amount > 0) { const v = amount >= 17 ? 17 : amount >= 7 ? 7 : amount >= 3 ? 3 : 1; amount -= v;
      const s = new T3.Sprite(orbMat.clone()); const sz = .18 + Math.min(.2, v / 60); s.scale.set(sz, sz, 1); api.scene.add(s);
      ORBS.push({ s, v, p: new T3.Vector3(x, y, z), vel: new T3.Vector3((Math.random() - .5) * 3, 3 + Math.random() * 2, (Math.random() - .5) * 3), hw: .1, h: .2, age: 0, ph: Math.random() * 6 }); }
  }
  let dingT = 0;
  api.on('tick', dt => {
    dingT -= dt;
    for (let i = ORBS.length - 1; i >= 0; i--) {
      const o = ORBS[i]; o.age += dt; const tgt = new T3.Vector3(player.p.x, player.p.y + .8, player.p.z); const d = o.p.distanceTo(tgt);
      if (player.alive && player.gm !== 3 && d < 8 && o.age > .4) { const pull = tgt.clone().sub(o.p).normalize().multiplyScalar(Math.max(2, 10 - d)); o.vel.lerp(pull, Math.min(1, dt * 4)); o.p.addScaledVector(o.vel, dt); }
      else { o.vel.y -= 14 * dt; o.v2 = o.vel; o.onGround = false; const e = { p: o.p, v: o.vel, hw: .1, h: .2 }; moveEnt(e, dt); if (e.onGround) { o.vel.x *= .85; o.vel.z *= .85; } }
      if (player.alive && player.gm !== 3 && d < .9 && o.age > .4) { XP.add(o.v); if (dingT <= 0) { api.sound('pop', null, .35, 1.3 + Math.random() * .6); dingT = .05; } api.scene.remove(o.s); ORBS.splice(i, 1); continue; }
      if (o.age > 300 || o.p.y < -30) { api.scene.remove(o.s); ORBS.splice(i, 1); continue; }
      o.ph += dt * 6; o.s.position.set(o.p.x, o.p.y + .15 + Math.sin(o.ph) * .04, o.p.z); o.s.material.color.setHSL(.22 + Math.sin(o.ph) * .05, 1, .6);
    }
    if (Math.random() < .05) draw();
  });
  // ---------- Quellen ----------
  const MOBXP = { zombie: 5, skeleton: 5, pig: [1, 3], cow: [1, 3], sheep: [1, 3], chicken: [1, 3] };
  api.on('mobKill', e => { let v = MOBXP[e.type]; if (v === undefined) v = (e.mob && e.mob.C.xp) || 0; if (Array.isArray(v)) v = v[0] + Math.floor(Math.random() * (v[1] - v[0] + 1)); if (v) spawnOrbs(e.mob.p.x, e.mob.p.y + .5, e.mob.p.z, v); });
  const OREXP = { 17: [0, 2], 20: [3, 7] };
  Blockwelt.xp.ores = OREXP;
  api.on('blockBroken', e => { const r = OREXP[e.id]; if (!r || !e.harvest || player.gm !== 0) return; const hs = held(); if (hs && hs.e && hs.e.behutsamkeit) return; const v = r[0] + Math.floor(Math.random() * (r[1] - r[0] + 1)); if (v) spawnOrbs(e.x + .5, e.y + .5, e.z + .5, v); });
  const SMELTXP = { 102: .7, 103: 1, 104: 1, 13: .1, 3: .1, 107: .3, 101: .15, 136: .35, 138: .35, 140: .35, 142: .35, 325: .35 };
  api.on('furnaceTake', e => { let v = (SMELTXP[e.id] || 0) * e.n; let n = Math.floor(v); if (Math.random() < v - n) n++; if (n) spawnOrbs(player.p.x, player.p.y + 1, player.p.z, n); });
  // Tod: XP fallen lassen
  api.on('death', e => { if (RULES.keepInventory) return; const lv = levelOf(P.total).level; const drop = Math.min(lv * 7, 100); P.total = 0; draw(); save(); if (drop) spawnOrbs(e.pos.x, e.pos.y + 1, e.pos.z, drop); });
  api.on('gamemode', draw);
  api.command({ name: 'xp', aliases: ['experience', 'erfahrung'], usage: '[add <menge>|addlevels <n>]', desc: 'Erfahrung anzeigen/geben', cheat: false, run(a, ctx) {
    if (a[0] && !cheatsOK(ctx)) throw new Error('XP geben braucht Cheats');
    if (a[0] === 'add') XP.add(Math.floor(num(a[1])));
    else if (a[0] === 'addlevels') { const target = levelOf(P.total).level + Math.floor(num(a[1])); let t = 0; for (let i = 0; i < target; i++) t += need(i); P.total = t; draw(); save(); }
    const l = levelOf(P.total); ctx.out('Level ' + l.level + ' (' + l.into + '/' + l.next + ' XP, gesamt ' + P.total + ')');
  } });
});
