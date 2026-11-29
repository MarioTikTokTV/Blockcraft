// Begleiter – Fuchs (kämpft mit), Steinwächter (schützt und schlägt zu), Wolkenrochen (Doppelsprung und sanftes Gleiten),
// Lichtfalter (Nachtsicht und zeigt Feinde). Gerufen und weggeschickt wird ein Begleiter, indem man sein Rufzeichen benutzt.
Blockwelt.mod({ id: 'begleiter', name: 'Begleiter', version: '1.0', author: 'Blockwelt', description: 'Fuchs, Steinwächter, Wolkenrochen, Lichtfalter' }, api => {
  const T3 = api.THREE, PP = 1 / 16, st = api.storage('begleiter'), wk = () => 'w' + api.world.seed;
  const M = t => new T3.MeshLambertMaterial({ map: t });
  const DEF = {
    fuchs: { n: 'Fuchs', item: [470 + 40, 'fuchshalsband', 'Fuchshalsband'], fly: false, speed: 6.5, dmg: 3, cd: .8, hw: .3, h: .6, hp: 20,
      icon: (g, d) => { d.blob(g, 16, 16, 11, 11, [200, 60, 40], 511, [.2, [230, 90, 60]]); d.blob(g, 16, 9, 4, 3, [240, 210, 80], 512); },
      build() { const g = new T3.Group(); const s = skin('fx', [215, 110, 45]), w = skin('fxw', [240, 235, 225]); const f = skin('fxf', [215, 110, 45], c => { R(c, 6, 12, 5, 4, '#111'); R(c, 21, 12, 5, 4, '#111'); R(c, 8, 22, 16, 10, '#f0ebe0'); });
        const body = part(g, 6 * PP, 6 * PP, 12 * PP, M(s), 0, 7 * PP, 0); const head = part(g, 8 * PP, 7 * PP, 6 * PP, mats(s, f), 0, 10 * PP, 8 * PP); part(head, 2 * PP, 3 * PP, 1 * PP, M(s), -2.5 * PP, 5 * PP, 0); part(head, 2 * PP, 3 * PP, 1 * PP, M(s), 2.5 * PP, 5 * PP, 0);
        const tail = part(g, 3 * PP, 3 * PP, 9 * PP, M(w), 0, 8 * PP, -10 * PP); tail.rotation.x = .4; const legs = [[-2, 4], [2, 4], [-2, -4], [2, -4]].map(([x, z]) => part(g, 2 * PP, 5 * PP, 2 * PP, M(s), x * PP, 5 * PP, z * PP, 't')); return { g, legs, head, tail }; } },
    steinwaechter: { n: 'Steinwächter', item: [471 + 40, 'steinwaechter_kern', 'Steinwächter-Kern'], fly: false, speed: 4, dmg: 7, cd: 1.8, hw: .45, h: 1.4, hp: 60,
      icon: (g, d) => { d.blob(g, 16, 16, 10, 10, [130, 130, 135], 513, [.25, [170, 170, 175]]); d.blob(g, 16, 16, 4, 4, [90, 220, 130], 514); },
      build() { const g = new T3.Group(); const s = skin('sw', [125, 125, 130], c => { for (let i = 0; i < 6; i++) R(c, (i * 11) % 28, (i * 7) % 28, 4, 2, '#5a8a4a'); }), f = skin('swf', [125, 125, 130], c => { R(c, 6, 11, 6, 5, '#7fe8a0'); R(c, 20, 11, 6, 5, '#7fe8a0'); });
        const body = part(g, 14 * PP, 12 * PP, 9 * PP, M(s), 0, 14 * PP, 0); const head = part(g, 8 * PP, 7 * PP, 7 * PP, mats(s, f), 0, 23 * PP, 1 * PP); const arms = [-9, 9].map(x => part(g, 4 * PP, 14 * PP, 4 * PP, M(s), x * PP, 20 * PP, 0, 't')); const legs = [-3, 3].map(x => part(g, 5 * PP, 8 * PP, 5 * PP, M(s), x * PP, 8 * PP, 0, 't')); return { g, legs, arms, head }; } },
    wolkenrochen: { n: 'Wolkenrochen', item: [472 + 40, 'wolkenrochen_feder', 'Wolkenrochen-Feder'], fly: true, speed: 9, hw: .5, h: .3, hp: 24,
      icon: (g, d) => { d.poly(g, [[16, 6], [29, 18], [16, 15], [3, 18]], [225, 235, 250], true, 515); d.oline(g, 16, 15, 16, 28, 2, [200, 210, 235]); },
      build() { const g = new T3.Group(); const s = skin('wr', [230, 238, 250], c => { R(c, 0, 0, 32, 3, '#bcd0f0'); }); const body = part(g, 10 * PP, 2 * PP, 12 * PP, M(s), 0, 0, 0); const wl = part(g, 10 * PP, 1 * PP, 9 * PP, M(s), -9 * PP, 0, 0); const wr = part(g, 10 * PP, 1 * PP, 9 * PP, M(s), 9 * PP, 0, 0); const tail = part(g, 1 * PP, 1 * PP, 12 * PP, M(s), 0, 0, -11 * PP); return { g, wl, wr, tail, body }; } },
    lichtfalter: { n: 'Lichtfalter', item: [473 + 40, 'lichtfalter_glas', 'Lichtfalter im Glas'], fly: true, speed: 8, hw: .2, h: .2, hp: 12,
      icon: (g, d) => { d.blob(g, 16, 18, 9, 10, [200, 230, 240], 516, [.3, [240, 250, 255]]); d.blob(g, 12, 17, 3, 4, [255, 220, 90], 517); d.blob(g, 20, 17, 3, 4, [255, 220, 90], 518); },
      build() { const g = new T3.Group(); const glow = new T3.MeshBasicMaterial({ color: 0xffe27a }); const body = new T3.Mesh(new T3.BoxGeometry(1.5 * PP, 1.5 * PP, 5 * PP), new T3.MeshBasicMaterial({ color: 0x5a4020 })); g.add(body);
        const wl = new T3.Mesh(new T3.BoxGeometry(5 * PP, .3 * PP, 4 * PP), glow); wl.position.x = -3 * PP; const wr = wl.clone(); wr.position.x = 3 * PP; g.add(wl, wr); return { g, wl, wr }; } } };
  const ITEM = {};
  for (const k in DEF) { const d = DEF[k]; ITEM[k] = api.itemDef({ id: d.item[0], key: d.item[1], name: d.item[2], stack: 1, price: [0, 300], icon: d.icon }); }
  api.recipe(['FLF', 'LKL', ' L '], { F: 'faden', L: 'leder', K: 'roher_fisch' }, 'fuchshalsband');
  api.recipe(['GKG', 'KPK', 'GKG'], { G: 'glas', K: 'kirschbluete', P: 'glimmstaub' }, 'lichtfalter_glas');
  api.recipe(['FPF', 'FEF', 'FPF'], { F: 'feder', P: 'enderperle', E: 'glimmstaub' }, 'wolkenrochen_feder');
  if (ITKEY.glutkern_splitter) api.recipe(['BBB', 'BGB', 'BBB'], { B: 'bruchstein', G: 'glutkern_splitter' }, 'steinwaechter_kern');
  // ---------- Rufen / Wegschicken ----------
  let cur = null; // { k, obj, p, v, atkT, onGround }
  const save = () => st.set(wk(), cur ? cur.k : null);
  function summon(k, quiet) { dismiss(true); const d = DEF[k]; const m = d.build(); m.g.scale.setScalar(k === 'steinwaechter' ? 1.25 : 1); const p = player.p.clone().add(new T3.Vector3(1, d.fly ? 1.5 : .2, 1)); api.scene.add(m.g);
    cur = { k, d, m, p, v: new T3.Vector3(), atkT: 0, hw: d.hw, h: d.h, t: 0, hp: d.hp, mode: 'folgen', home: null, tag: null, tagS: '' }; setTag(); save(); if (!quiet) { particles(p.x, p.y + .4, p.z, [1, .9, .5], 14, .5, 2); toast(d.n + ' begleitet dich'); if (Blockwelt.quests) Blockwelt.quests.flag('begleiter_' + k); } }
  const MODEN = { folgen: 'folgt dir', warten: 'wartet hier', arbeiten: { fuchs: 'sammelt hier Gegenstände', steinwaechter: 'bewacht diesen Ort', wolkenrochen: 'wartet hier', lichtfalter: 'erhellt diesen Ort' } };
  function setTag() { if (!cur) return; const t = cur.d.n + ' ❤ ' + Math.ceil(cur.hp) + '/' + cur.d.hp + (cur.mode !== 'folgen' ? ' · ' + (cur.mode === 'warten' ? 'wartet' : 'arbeitet') : ''); if (t === cur.tagS) return; cur.tagS = t; if (cur.tag) cur.m.g.remove(cur.tag); const tag = nameTag(t); tag.position.y = (cur.d.h || .5) + .6; tag.scale.set(1.6, .26, 1); cur.m.g.add(tag); cur.tag = tag; }
  const REST = {}; // Erschöpfung nach K.o.
  function dismiss(quiet) { if (!cur) return; api.scene.remove(cur.m.g); if (!quiet) { particles(cur.p.x, cur.p.y + .4, cur.p.z, [.8, .8, .9], 10, .4, 1.5); toast(cur.d.n + ' ruht sich aus'); } cur = null; save(); }
  api.on('useItem', () => { const s = held(); if (!s) return; const k = Object.keys(ITEM).find(k => ITEM[k] === s.id); if (!k) return;
    if (cur && cur.k === k && player.sneak) { cur.mode = { folgen: 'warten', warten: 'arbeiten', arbeiten: 'folgen' }[cur.mode]; cur.home = cur.mode === 'folgen' ? null : player.p.clone(); const t = MODEN[cur.mode]; toast(cur.d.n + ' ' + (typeof t === 'string' ? t : t[k]) + ' (Schleichen + Benutzen wechselt: Folgen → Warten → Arbeiten)'); setTag(); return false; }
    if (REST[k] && REST[k] > performance.now()) { toast(DEF[k].n + ' ist noch erschöpft (' + Math.ceil((REST[k] - performance.now()) / 1000) + ' s)'); return false; }
    if (cur && cur.k === k) dismiss(); else { summon(k); hintOnce(); } return false; });
  let hinted = false; const hintOnce = () => { if (hinted) return; hinted = true; setTimeout(() => toast('Tipp: Schleichen + Rufzeichen benutzen gibt Befehle (Folgen / Warten / Arbeiten)'), 2500); };
  api.on('worldStart', () => { dismiss(true); const k = st.get(wk(), null); if (k && DEF[k]) setTimeout(() => { if (player.alive) summon(k, true); }, 1500); });
  // ---------- Verhalten ----------
  const hostileNear = (p, r) => { let best = null, bd = r; for (const m of mobs) { if (m.dead || !m.C.hostile) continue; const d = m.p.distanceTo(p); if (d < bd) { bd = d; best = m; } } return best; };
  let lastJump = false, dbl = false, litT = 0;
  api.on('tick', dt => { if (!cur) return; const c = cur, d = c.d, pp = player.p; c.t += dt; const far = c.p.distanceTo(pp);
    if ((c.mode === 'folgen' && far > 24) || (typeof dimIdx === 'function' && dimIdx(c.p.x) !== dimIdx(pp.x))) { if (c.mode !== 'folgen') { c.mode = 'folgen'; c.home = null; } c.p.copy(pp).add(new T3.Vector3(1, d.fly ? 1.5 : .3, 0)); c.v.set(0, 0, 0); }
    c.fetch = false; const base = c.home || pp; let goal = c.mode === 'folgen' ? pp.clone() : c.home.clone(), tgt = null;
    if (d.dmg && c.mode !== 'warten') { tgt = hostileNear(base, c.mode === 'arbeiten' ? 12 : 10); if (tgt) goal = tgt.p.clone(); }
    if (c.k === 'fuchs' && !tgt) { let best = null, bd = 6; for (const q of drops) { const dd = q.p.distanceTo(base); if (dd < bd && q.age > .5) { bd = dd; best = q; } } if (best) { goal = best.p.clone(); c.fetch = true; if (Math.hypot(best.p.x - c.p.x, best.p.z - c.p.z) < 1.1 && Math.abs(best.p.y - c.p.y) < 1.6) { const left = addItem(best.id, best.n, best.dur, best.e); if (left) best.n = left; else best.kill(); updHotbar(); sfx('pop', c.p, .4, 1.6); } } }
    // Gegner verletzen Begleiter, Begleiter erholen sich langsam
    c.hurtT = (c.hurtT || 0) - dt; for (const m of mobs) { if (m.dead || !m.C.hostile || !m.C.dmg || m.p.distanceTo(c.p) > 1.7 || c.hurtT > 0) continue; c.hurtT = 1.2; c.hp -= m.C.dmg * .5; particles(c.p.x, c.p.y + .5, c.p.z, [1, .3, .3], 4, .3, 1); if (c.hp <= 0) { REST[c.k] = performance.now() + 60000; toast(d.n + ' ist erschöpft und ruht sich 60 s aus'); dismiss(true); return; } break; }
    c.regT = (c.regT || 0) + dt; if (c.regT > 5) { c.regT = 0; if (c.hp < d.hp) c.hp = Math.min(d.hp, c.hp + 1); } setTag();
    if (d.fly) { // schwebt über der Schulter bzw. kreist
      const a = c.t * (c.k === 'lichtfalter' ? 2.2 : .9); goal = (c.mode === 'folgen' ? pp : c.home).clone().add(new T3.Vector3(Math.cos(a) * 1.6, (c.k === 'lichtfalter' ? 2.2 : 2.6) + Math.sin(c.t * 2) * .25, Math.sin(a) * 1.6));
      c.p.lerp(goal, Math.min(1, dt * 3)); const m = c.m; if (m.wl) { const fl = Math.sin(c.t * (c.k === 'lichtfalter' ? 22 : 5)) * .5; m.wl.rotation.z = fl; m.wr.rotation.z = -fl; } m.g.rotation.y = -a + (c.k === 'lichtfalter' ? 0 : Math.PI / 2);
    } else { const dir = goal.clone().sub(c.p); dir.y = 0; const dist = dir.length(); const want = tgt ? 1.2 : c.fetch ? .3 : 2.5; if (dist > want) { dir.normalize().multiplyScalar(d.speed * (dist > 8 ? 1.4 : 1)); c.v.x += (dir.x - c.v.x) * Math.min(1, dt * 8); c.v.z += (dir.z - c.v.z) * Math.min(1, dt * 8); } else { c.v.x *= .7; c.v.z *= .7; }
      c.v.y -= 28 * dt; if (c.onGround && c.hitWall) c.v.y = 8.2; moveEnt(c, dt); if (dist > .1) c.m.g.rotation.y = Math.atan2(goal.x - c.p.x, goal.z - c.p.z);
      const sp = Math.hypot(c.v.x, c.v.z); if (c.m.legs) c.m.legs.forEach((l, i) => l.rotation.x = Math.sin(c.t * 12 + i * Math.PI) * Math.min(.8, sp * .15)); if (c.m.tail) c.m.tail.rotation.y = Math.sin(c.t * 4) * .3;
      c.atkT -= dt; if (tgt && c.atkT <= 0 && tgt.p.distanceTo(c.p) < (c.k === 'steinwaechter' ? 2.2 : 1.6) && !NET.client) { c.atkT = d.cd; tgt.byPlayer = true; tgt.damage(d.dmg * (1 + .15 * (Blockwelt.fortschritt ? Blockwelt.fortschritt.rank('jaeger') : 0)), c.p.clone()); sfx('hit', tgt.p, .8, c.k === 'fuchs' ? 1.4 : .6); if (c.m.arms) c.m.arms.forEach(a => a.rotation.x = -1.6); if (c.k === 'steinwaechter') particles(tgt.p.x, tgt.p.y + .2, tgt.p.z, [.6, .6, .6], 8, .6, 2); }
      if (c.m.arms) c.m.arms.forEach(a => a.rotation.x *= .9); }
    c.m.g.position.copy(c.p);
    // Fähigkeiten
    if (c.k === 'wolkenrochen' && c.p.distanceTo(pp) < 12) { const jd = KB.down('springen') && !gui; if (player.onGround) dbl = false; else if (jd && !lastJump && !dbl && player.gm !== 3 && !player.flying) { dbl = true; player.v.y = 8.6; player.fallY = player.p.y; particles(pp.x, pp.y, pp.z, [1, 1, 1], 10, .5, 1); sfx('pop', null, .6, 1.6); }
      if (!player.onGround && player.v.y < -3 && jd) { player.v.y = -3; player.fallY = player.p.y; } lastJump = jd; }
    if (c.k === 'lichtfalter') { litT -= dt; if (litT <= 0) { litT = 1; if (window.BW_EFFECT && c.p.distanceTo(pp) < 16) BW_EFFECT('nachtsicht', 2); for (const m of mobs) if (m.C.hostile && !m.dead && m.p.distanceTo(pp) < 24) m.glowT = 1.2; } if (Math.random() < dt * 8) particles(c.p.x, c.p.y, c.p.z, [1, .9, .4], 1, .1, .2, 1); }
  });

  // ---------- Mehrspieler: Begleiter der anderen sehen ----------
  const REM = {}; let sendT = 0, sentNone = false;
  api.on('tick', dt => { if (NET.active) { sendT -= dt; if (sendT <= 0) { sendT = .2; if (cur) { sentNone = false; const m = { t: 'bgPos', k: cur.k, p: [+cur.p.x.toFixed(2), +cur.p.y.toFixed(2), +cur.p.z.toFixed(2)], r: +cur.m.g.rotation.y.toFixed(2) }; if (NET.client) NET.send(m); else NET.broadcast(Object.assign({ n: myName() }, m)); } else if (!sentNone) { sentNone = true; if (NET.client) NET.send({ t: 'bgPos', k: null }); else NET.broadcast({ t: 'bgPos', k: null, n: myName() }); } } }
    const now = performance.now(); for (const n in REM) { const r = REM[n]; if (now - r.at > 3000) { api.scene.remove(r.m.g); delete REM[n]; continue; } r.m.g.position.lerp(r.to, Math.min(1, dt * 8)); r.m.g.rotation.y = r.r; if (r.m.wl) { const fl = Math.sin(now / 1000 * (r.k === 'lichtfalter' ? 22 : 5)) * .5; r.m.wl.rotation.z = fl; r.m.wr.rotation.z = -fl; } if (r.m.legs) r.m.legs.forEach((l, i) => l.rotation.x = Math.sin(now / 80 + i * Math.PI) * .4); } });
  function remote(n, m) { if (!n || n === myName()) return; const r = REM[n]; if (!m.k || !DEF[m.k]) { if (r) { api.scene.remove(r.m.g); delete REM[n]; } return; } if (!Array.isArray(m.p) || !m.p.every(Number.isFinite)) return;
    if (!r || r.k !== m.k) { if (r) api.scene.remove(r.m.g); const mm = DEF[m.k].build(); if (m.k === 'steinwaechter') mm.g.scale.setScalar(1.25); const tag = nameTag(DEF[m.k].n + ' (' + n + ')'); tag.position.y = (DEF[m.k].h || .5) + .6; tag.scale.set(1.6, .26, 1); mm.g.add(tag); api.scene.add(mm.g); REM[n] = { k: m.k, m: mm, to: new T3.Vector3(...m.p), r: m.r || 0, at: performance.now() }; mm.g.position.set(...m.p); return; }
    r.to.set(...m.p); r.r = m.r || 0; r.at = performance.now(); }
  api.on('netHost', ev => { if (ev.m.t !== 'bgPos') return; remote(ev.c.name, ev.m); NET.broadcast(Object.assign({}, ev.m, { n: ev.c.name }), ev.from); });
  api.on('netClient', m => { if (m.t === 'bgPos') remote(m.n, m); });
  api.on('worldStart', () => { for (const n in REM) { api.scene.remove(REM[n].m.g); delete REM[n]; } });
  api.on('playerDamage', ev => { if (cur && cur.k === 'steinwaechter' && ev.type === 'mob' && cur.p.distanceTo(player.p) < 6) ev.n *= .75; });
  api.on('death', () => dismiss(true));
  // Fundorte: Fuchshalsband beim Fischer/Bauern, Kern in Moosgrüften, Feder in der Splitterabtei und in Himmelsruinen
  if (Blockwelt.quests) { const Q = Blockwelt.quests, F = k => () => Q.flags[k] || 0; Q.chapter('begleiter', 'Begleiter', [
    { id: 'bg_fuchs', t: 'Treuer Fuchs', d: 'Stelle ein Fuchshalsband her (Faden, Leder, roher Fisch) und rufe den Fuchs.', val: ['Gerufen', F('begleiter_fuchs'), 1], r: [['@', 150]] },
    { id: 'bg_licht', t: 'Licht im Dunkeln', d: 'Fange einen Lichtfalter (Glas, Kirschblüten, Glimmstaub) und lass ihn fliegen.', val: ['Gerufen', F('begleiter_lichtfalter'), 1], r: [['@', 200]] },
    { id: 'bg_stein', t: 'Steinerner Freund', d: 'Finde einen Steinwächter-Kern in einer Moosgruft und erwecke ihn.', val: ['Gerufen', F('begleiter_steinwaechter'), 1], r: [['@', 400]] },
    { id: 'bg_rochen', t: 'Über den Wolken', d: 'Rufe den Wolkenrochen (Feder aus der Splitterabtei oder herstellen).', val: ['Gerufen', F('begleiter_wolkenrochen'), 1], r: [['@', 400]] } ], { section: 'Welt', icon: 'fuchshalsband' }); }
  Blockwelt.begleiter = { summon, dismiss, get current() { return cur && cur.k; }, DEF };
});
