// Teams & Chunks (angelehnt an FTB Teams / FTB Chunks): Teams gründen, einladen, Farbe, Einstellungen;
// große Karte mit Taste M (ziehen/zoomen), Chunks beanspruchen (Linksklick) und freigeben (Rechtsklick);
// Schutz der Chunks vor Fremden; PvP zwischen Spielern – abschaltbar für die eigenen Chunks und für das eigene Team.
// Der Host verwaltet alle Daten und schickt sie an die Mitspieler. Befehl: /team
Blockwelt.mod({ id: 'teams', name: 'Teams & Chunks', version: '1.0', author: 'Blockwelt', description: 'Teams, große Karte (M), Chunk-Claims mit Schutz und PvP-Regeln' }, api => {
  const CHK = 16; const st = api.storage('teams');
  let T = { teams: {}, claims: {}, n: 0 };            // teams: id -> {name,color,owner,members[],invites[],set{pvp,ff,protect,open}} · claims: "cx,cz" -> teamId
  const DEF = () => ({ pvp: true, ff: false, protect: true, open: false });
  const COLORS = ['#e5484d', '#3e9bff', '#46c46a', '#f5b14a', '#b06cff', '#2fc7c7', '#ff7ab8', '#9aa0a6'];
  const wkey = () => 'w' + api.world.seed;
  const me = () => myName();
  const online = () => NET.active ? NET.names() : [me()];
  const teamOf = n => { n = String(n || '').toLowerCase(); for (const id in T.teams) if (T.teams[id].members.some(m => m.toLowerCase() === n)) return id; return null; };
  const ck = (x, z) => Math.floor(x / CHK) + ',' + Math.floor(z / CHK);
  const claimAt = (x, z) => T.claims[ck(x, z)] || null;
  const limit = id => 16 + 8 * T.teams[id].members.length;
  const count = id => Object.values(T.claims).filter(v => v === id).length;
  const isHostSide = () => !NET.client;
  // ---------- Speichern (nur Host / Einzelspiel) ----------
  api.on('worldStart', () => { T = NET.client ? { teams: {}, claims: {}, n: 0 } : st.get(wkey(), { teams: {}, claims: {}, n: 0 }); mapCache.clear(); });
  const save = () => { if (isHostSide()) st.set(wkey(), T); };
  const sync = () => { save(); if (NET.host) NET.broadcast({ t: 'teams', T }); if (gui && gui.type === 'teammap') renderGui(); };
  api.on('join', () => setTimeout(() => NET.host && NET.broadcast({ t: 'teams', T }), 600));
  api.on('netClient', m => { if (m.t === 'teams' && m.T) { T = m.T; if (gui && gui.type === 'teammap') renderGui(); } else if (m.t === 'teamR') { const f = REQ[m.q]; if (f) { delete REQ[m.q]; f(m.r); } } else if (m.t === 'pdmg') takePvp(m); });
  // ---------- Team-Aktionen (laufen beim Host) ----------
  function teamOp(actor, op, a) {
    const R = (ok, msg) => ({ ok, msg }); const my = teamOf(actor), tm = my && T.teams[my]; const isOwner = tm && tm.owner.toLowerCase() === actor.toLowerCase();
    switch (op) {
      case 'create': { if (my) return R(false, 'Du bist schon im Team „' + tm.name + '“. Verlass es zuerst.'); const name = String(a.name || '').replace(/[^\wäöüÄÖÜß \-]/g, '').trim().slice(0, 20) || ('Team ' + actor);
        if (Object.values(T.teams).some(t => t.name.toLowerCase() === name.toLowerCase())) return R(false, 'Diesen Teamnamen gibt es schon.');
        const id = 't' + (++T.n); T.teams[id] = { name, color: COLORS[(T.n - 1) % COLORS.length], owner: actor, members: [actor], invites: [], set: DEF() }; sync(); return R(true, 'Team „' + name + '“ gegründet. Lade Mitspieler auf der Karte (M) oder mit /team einladen <Name> ein.'); }
      case 'invite': { if (!tm) return R(false, 'Du bist in keinem Team.'); const who = String(a.who || ''); if (!who) return R(false, 'Wen einladen?'); if (teamOf(who) === my) return R(false, who + ' ist schon in deinem Team.');
        if (!tm.invites.some(i => i.toLowerCase() === who.toLowerCase())) tm.invites.push(who); sync(); tellPlayer(who, actor + ' lädt dich ins Team „' + tm.name + '“ ein. Annehmen: Karte (M) oder /team annehmen ' + tm.name); return R(true, who + ' wurde eingeladen.'); }
      case 'accept': { const id = Object.keys(T.teams).find(k => T.teams[k].name.toLowerCase() === String(a.team || '').toLowerCase()); const t = id && T.teams[id]; if (!t) return R(false, 'Team nicht gefunden.');
        if (!t.set.open && !t.invites.some(i => i.toLowerCase() === actor.toLowerCase())) return R(false, 'Du hast keine Einladung von „' + t.name + '“.'); if (my) leave(actor);
        t.invites = t.invites.filter(i => i.toLowerCase() !== actor.toLowerCase()); t.members.push(actor); sync(); tellTeam(id, actor + ' ist dem Team beigetreten.'); return R(true, 'Willkommen im Team „' + t.name + '“!'); }
      case 'decline': { for (const id in T.teams) T.teams[id].invites = T.teams[id].invites.filter(i => i.toLowerCase() !== actor.toLowerCase()); sync(); return R(true, 'Einladungen abgelehnt.'); }
      case 'leave': { if (!tm) return R(false, 'Du bist in keinem Team.'); const nm = tm.name; leave(actor); sync(); return R(true, 'Du hast „' + nm + '“ verlassen.'); }
      case 'kick': { if (!isOwner) return R(false, 'Nur der Teamleiter kann Mitglieder entfernen.'); const who = String(a.who || ''); if (who.toLowerCase() === actor.toLowerCase()) return R(false, 'Benutze „Verlassen“.'); const before = tm.members.length; tm.members = tm.members.filter(m => m.toLowerCase() !== who.toLowerCase()); if (tm.members.length === before) return R(false, who + ' ist nicht im Team.'); sync(); tellPlayer(who, 'Du wurdest aus „' + tm.name + '“ entfernt.'); return R(true, who + ' wurde entfernt.'); }
      case 'color': { if (!isOwner) return R(false, 'Nur der Teamleiter kann die Farbe ändern.'); const c = String(a.c || ''); if (!/^#[0-9a-f]{6}$/i.test(c)) return R(false, 'Farbe als #rrggbb'); tm.color = c; sync(); return R(true, 'Teamfarbe geändert.'); }
      case 'rename': { if (!isOwner) return R(false, 'Nur der Teamleiter kann umbenennen.'); const name = String(a.name || '').replace(/[^\wäöüÄÖÜß \-]/g, '').trim().slice(0, 20); if (!name) return R(false, 'Name fehlt.'); tm.name = name; sync(); return R(true, 'Team heißt jetzt „' + name + '“.'); }
      case 'set': { if (!isOwner) return R(false, 'Nur der Teamleiter kann Einstellungen ändern.'); const k = a.k; if (!(k in tm.set)) return R(false, 'Unbekannte Einstellung.'); tm.set[k] = !!a.v; sync(); return R(true, SETNAME[k] + ': ' + (tm.set[k] ? 'an' : 'aus')); }
      case 'claim': case 'unclaim': { let id = my; if (!id && op === 'claim') { teamOp(actor, 'create', { name: 'Team ' + actor }); id = teamOf(actor); } if (!id) return R(false, 'Du bist in keinem Team.');
        let n = 0, msg = ''; for (const key of (a.l || []).slice(0, 64)) { if (!/^-?\d+,-?\d+$/.test(key)) continue; const cur = T.claims[key];
          if (op === 'claim') { if (cur && cur !== id) { msg = 'Teile gehören schon einem anderen Team.'; continue; } if (cur === id) continue; if (count(id) >= limit(id)) { msg = 'Claim-Grenze erreicht (' + limit(id) + ' Chunks – mehr Mitglieder = mehr Chunks).'; break; } T.claims[key] = id; n++; }
          else if (cur === id) { delete T.claims[key]; n++; } }
        if (n) sync(); return R(n > 0, (n ? n + ' Chunk' + (n > 1 ? 's' : '') + (op === 'claim' ? ' beansprucht' : ' freigegeben') + '. ' : '') + msg); }
    }
    return R(false, 'Unbekannte Aktion');
  }
  function leave(actor) { const id = teamOf(actor); if (!id) return; const t = T.teams[id]; t.members = t.members.filter(m => m.toLowerCase() !== actor.toLowerCase());
    if (!t.members.length) { delete T.teams[id]; for (const k in T.claims) if (T.claims[k] === id) delete T.claims[k]; } else if (t.owner.toLowerCase() === actor.toLowerCase()) t.owner = t.members[0]; }
  const SETNAME = { pvp: 'PvP in unseren Chunks', ff: 'Freundfeuer im Team', protect: 'Chunks schützen', open: 'Offenes Team' };
  function tellPlayer(name, msg) { if (name.toLowerCase() === me().toLowerCase()) { api.ui.chat(msg, '#9fe0ff'); return; } if (NET.host) { const id = NET.idByName(name); if (id) NET.sendTo(id, { t: 'chat', line: msg, col: '#9fe0ff' }); } }
  function tellTeam(id, msg) { const t = T.teams[id]; if (t) t.members.forEach(m => tellPlayer(m, msg)); }
  // Anfrage stellen (Client → Host)
  const REQ = {}; let rq = 0;
  function team(op, a = {}) { return new Promise(res => { if (!NET.client) { const r = teamOp(me(), op, a); res(r); show(r); return; } const q = ++rq; REQ[q] = r => { res(r); show(r); }; NET.send({ t: 'team', op, a, q }); setTimeout(() => { if (REQ[q]) { delete REQ[q]; res({ ok: false, msg: 'Keine Antwort vom Server' }); } }, 8000); }); }
  const show = r => { if (r && r.msg) api.ui.chat(r.msg, r.ok ? '#a6f08a' : '#ff8a7a'); };
  api.on('netHost', e => { const m = e.m, c = e.c; if (!c) return; if (m.t === 'team') { const r = teamOp(c.name, String(m.op), m.a || {}); NET.sendTo(e.from, { t: 'teamR', q: m.q, r }); } else if (m.t === 'pvp') hostPvp(c.name, m); });
  // ---------- Schutz der Chunks ----------
  function allowed(name, x, z) { const id = claimAt(x, z); if (!id) return true; const t = T.teams[id]; if (!t || !t.set.protect) return true; return teamOf(name) === id; }
  const deny = (x, z) => { const t = T.teams[claimAt(x, z)]; api.ui.toast('🔒 Dieser Chunk gehört dem Team „' + (t ? t.name : '?') + '“'); };
  api.on('blockBreak', e => { if (player.gm === 1 && !NET.active) return; if (!allowed(me(), e.x, e.z)) { deny(e.x, e.z); return false; } });
  api.on('blockPlace', e => { if (player.gm === 1 && !NET.active) return; if (!allowed(me(), e.x, e.z)) { deny(e.x, e.z); return false; } });
  api.on('interact', e => { const b = BD[e.id]; if (!b || !b.use || ['table', 'bed'].includes(b.use)) return; if (!allowed(me(), e.x, e.z)) { deny(e.x, e.z); return false; } });
  api.on('netBlockCheck', e => { if (!allowed(e.by, e.x, e.z)) return false; });
  // ---------- PvP ----------
  // Regeln: Freundfeuer im eigenen Team nur, wenn das Team es erlaubt. In beanspruchten Chunks (Angreifer ODER Opfer steht darin)
  // nur, wenn das besitzende Team „PvP in unseren Chunks“ an hat (Standard: an).
  function pvpAllowed(att, vic, ap, vp) { const AR = window.BW_ARENA_PVP; if (AR && AR.has(String(att).toLowerCase()) && AR.has(String(vic).toLowerCase())) { const ta0 = teamOf(att); if (AR.team && ta0 && ta0 === teamOf(vic)) return 'In der Arena kämpft ihr im selben Team'; return null; } const ta = teamOf(att), tv = teamOf(vic); if (ta && ta === tv && !T.teams[ta].set.ff) return 'Freundfeuer ist in eurem Team aus';
    for (const p of [ap, vp]) { const id = p && claimAt(p[0], p[2]); if (id && T.teams[id] && !T.teams[id].set.pvp) return 'In den Chunks von „' + T.teams[id].name + '“ ist PvP aus'; } return null; }
  const posOf = n => { if (n.toLowerCase() === me().toLowerCase()) return [player.p.x, player.p.y, player.p.z]; const p = NET.findPlayer(n); return p ? p.p : null; };
  function hostPvp(att, m) { const vic = String(m.to || ''); const ap = posOf(att), vp = posOf(vic); if (!ap || !vp) return; if (Math.hypot(ap[0] - vp[0], ap[1] - vp[1], ap[2] - vp[2]) > 6) return;
    const why = pvpAllowed(att, vic, ap, vp); if (why) { tellPlayer(att, '⚔ ' + why); return; } const n = clamp(+m.n || 1, 1, 20);
    if (vic.toLowerCase() === me().toLowerCase()) takePvp({ n, from: ap, by: att }); else { const id = NET.idByName(vic); if (id) NET.sendTo(id, { t: 'pdmg', n, from: ap, by: att }); } }
  function takePvp(m) { if (!player.alive) return; const f = { x: m.from[0], y: m.from[1], z: m.from[2] }; player.hurtT = 0; player.damage(m.n, f, false, 'pvp'); const dx = player.p.x - f.x, dz = player.p.z - f.z, d = Math.hypot(dx, dz) || 1; player.v.x += dx / d * 6; player.v.z += dz / d * 6; player.v.y = Math.max(player.v.y, 4);
    if (!player.alive) { const line = me() + ' wurde von ' + m.by + ' besiegt.'; if (NET.client) NET.send({ t: 'chat', text: line, raw: true }); else { addChat(line, '#ffb070'); NET.broadcast && NET.active && NET.broadcast({ t: 'chat', line, col: '#ffb070' }); } } }
  // Angriff auf andere Spieler (Avatare) – vor Kreaturen und Blöcken, wenn näher
  // Zielt das Fadenkreuz auf einen Mitspieler? (dann wird geschlagen statt abgebaut)
  window.avatarAim = () => { if (!NET.active || player.gm === 3) return false; const o = eye(), d = fwd(); let bt = 3.6; if (target && target.t < bt) bt = target.t; for (const id in avatars) { const a = avatars[id]; if (!a.g.visible) continue; const p = a.g.position; const h = rayBox(o, d, [p.x - .35, p.y, p.z - .35, p.x + .35, p.y + 1.85, p.z + .35]); if (h && h.t < bt) return true; } return false; };
  const _attack = attack;
  attack = function () {
    if (attackCd > 0 || !NET.active || player.gm === 3) return _attack();
    const o = eye(), d = fwd(); let best = null, bt = 3.6; if (target && target.t < bt) bt = target.t;
    for (const id in avatars) { const a = avatars[id]; if (!a.g.visible) continue; const p = a.g.position; const h = rayBox(o, d, [p.x - .35, p.y, p.z - .35, p.x + .35, p.y + 1.85, p.z + .35]); if (h && h.t < bt) { bt = h.t; best = a; } }
    const mh = targetMob && rayBox(o, d, [targetMob.p.x - targetMob.hw, targetMob.p.y, targetMob.p.z - targetMob.hw, targetMob.p.x + targetMob.hw, targetMob.p.y + targetMob.h, targetMob.p.z + targetMob.hw]); if (!best || (mh && mh.t < bt)) return _attack();
    const s = held(), t = s && IT[s.id].tool; let dmg = t && t.type !== 'bow' ? t.dmg : 1; const crit = !player.onGround && player.v.y < 0; dmg = Math.max(1, Math.round(dmg * (crit ? 1.5 : 1)));
    swingT = .25; attackCd = .5; sfx('hit', best.g.position, .9); player.exh += .1; particles(best.g.position.x, best.g.position.y + 1.2, best.g.position.z, [.9, .2, .2], 6, .3, 1.5);
    if (s && t) useDurability(s);
    const victim = best.n; if (NET.client) NET.send({ t: 'pvp', to: victim, n: dmg }); else hostPvp(me(), { to: victim, n: dmg });
  };
  // ---------- Karte ----------
  const mapCache = new Map(); // "cx,cz,modus" -> {cv, v}
  api.on('blockSet', e => { const k = Math.floor(e.x / 16) + ',' + Math.floor(e.z / 16); for (const m of ['o', 'n']) mapCache.delete(k + ',' + m); });
  function chunkImg(cx, cz, mode, py) { const key = cx + ',' + cz + ',' + mode; let e = mapCache.get(key); if (e) return e.cv; const c = chunks.get(cx + ',' + cz); if (!c || !c.d) return null;
    const cv = document.createElement('canvas'); cv.width = cv.height = 16; const g = cv.getContext('2d'); const img = g.createImageData(16, 16);
    for (let z = 0; z < 16; z++) for (let x = 0; x < 16; x++) { let y = mode === 'n' ? Math.min(WH - 1, py) : WH - 1, id = 0; for (; y >= 0; y--) { id = c.d[(y * 16 + z) * 16 + x]; if (id && BD[id] && !(BD[id].shape === 'cross' && y > 0)) break; }
      const i = (z * 16 + x) * 4; if (y < 0 || !id) { img.data[i + 3] = 0; continue; } const col = tileAvg[BD[id].tex[3]] || [.5, .5, .5]; let k = .55 + (y / WH) * .6; if (BD[id].fluid) k = .85;
      img.data[i] = Math.min(255, col[0] * 255 * k); img.data[i + 1] = Math.min(255, col[1] * 255 * k); img.data[i + 2] = Math.min(255, col[2] * 255 * k); img.data[i + 3] = 255; }
    g.putImageData(img, 0, 0); mapCache.set(key, { cv }); if (mapCache.size > 6000) mapCache.delete(mapCache.keys().next().value); return cv; }
  // Einstellungen der Kartenansicht
  const V = { s: 4, cx: null, cz: null, mode: 'look', drag: null, hover: null };
  const css = document.createElement('style'); css.textContent = `
  .tm{display:flex;width:min(1200px,97vw);height:min(760px,92vh);background:#14171c;border:3px solid #000;box-shadow:0 0 0 3px #3a4656,0 0 0 6px #000;border-radius:6px;overflow:hidden;color:#e8edf2;font-size:14px}
  .tm-map{flex:1;position:relative;background:#0c0e12;overflow:hidden;touch-action:none}
  .tm-map canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;cursor:grab}
  .tm-side{width:300px;flex:none;background:#1b2028;border-left:3px solid #000;overflow:auto;padding:12px 14px}
  .tm-side h3{margin:4px 0 8px;font-size:17px;color:#9fd0ff}.tm-side h4{margin:14px 0 6px;font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:#8a9bb0}
  .tm-row{display:flex;align-items:center;gap:8px;padding:5px 7px;background:rgba(255,255,255,.04);border-radius:4px;margin:3px 0}
  .tm-row .dot{width:10px;height:10px;border-radius:50%;flex:none}.tm-row .grow{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .tm-btn{background:#2c3a4e;color:#fff;border:2px solid #000;box-shadow:inset 2px 2px 0 #4a6080,inset -2px -2px 0 #1a2230;padding:4px 9px;font:inherit;font-size:13px;cursor:pointer}
  .tm-btn.on{background:#2f7a3a;box-shadow:inset 2px 2px 0 #4fbf5a,inset -2px -2px 0 #1a4220}.tm-btn.red{background:#7a2f2f}.tm-btn:disabled{opacity:.45;cursor:default}
  .tm-tools{position:absolute;left:10px;top:10px;display:flex;gap:6px;flex-wrap:wrap;z-index:2}
  .tm-info{position:absolute;left:10px;bottom:10px;z-index:2;background:rgba(0,0,0,.6);padding:5px 9px;border-radius:5px;font-size:13px;pointer-events:none;max-width:70%}
  .tm-in{background:#0c0f14;color:#fff;border:2px solid #000;padding:4px 6px;font:inherit;width:100%;box-sizing:border-box}
  .tm-bar{height:8px;background:#000;border:1px solid #3a4656;margin-top:4px}.tm-bar i{display:block;height:100%;background:#46c46a}
  body.touch .tm{zoom:.8}`;
  document.head.appendChild(css);
  const esc2 = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  api.ui.gui('teammap', () => {
    const my = teamOf(me()), tm = my && T.teams[my], owner = tm && tm.owner.toLowerCase() === me().toLowerCase();
    const inv = Object.entries(T.teams).filter(([id, t]) => t.invites.some(i => i.toLowerCase() === me().toLowerCase()));
    const others = online().filter(n => n.toLowerCase() !== me().toLowerCase() && teamOf(n) !== my);
    let side = '';
    if (tm) { const used = count(my), lim = limit(my);
      side += `<h3><span style="color:${tm.color}">■</span> ${esc2(tm.name)}</h3><div style="font-size:12px;color:#8a9bb0">Leitung: ${esc2(tm.owner)}</div>
        <h4>Chunks</h4><div>${used} / ${lim} beansprucht</div><div class="tm-bar"><i style="width:${Math.min(100, used / lim * 100)}%;background:${tm.color}"></i></div>
        <h4>Mitglieder</h4>${tm.members.map(m => `<div class="tm-row"><span class="dot" style="background:${online().some(o => o.toLowerCase() === m.toLowerCase()) ? '#46c46a' : '#555'}"></span><span class="grow">${esc2(m)}${m === tm.owner ? ' 👑' : ''}</span>${owner && m.toLowerCase() !== me().toLowerCase() ? `<button class="tm-btn red" data-act="tmkick" data-w="${esc2(m)}">✕</button>` : ''}</div>`).join('')}
        ${tm.invites.length ? `<h4>Eingeladen</h4>${tm.invites.map(i => `<div class="tm-row"><span class="grow">${esc2(i)}</span></div>`).join('')}` : ''}
        ${others.length ? `<h4>Einladen</h4>${others.map(n => `<div class="tm-row"><span class="grow">${esc2(n)}</span><button class="tm-btn" data-act="tminv" data-w="${esc2(n)}">Einladen</button></div>`).join('')}` : ''}
        <h4>Einstellungen${owner ? '' : ' (nur Leitung)'}</h4>${Object.keys(SETNAME).map(k => `<div class="tm-row"><span class="grow">${SETNAME[k]}</span><button class="tm-btn ${tm.set[k] ? 'on' : ''}" ${owner ? '' : 'disabled'} data-act="tmset" data-k="${k}">${tm.set[k] ? 'an' : 'aus'}</button></div>`).join('')}
        ${owner ? `<div class="tm-row" style="flex-wrap:wrap">${COLORS.map(c => `<button class="tm-btn" data-act="tmcol" data-c="${c}" style="background:${c};width:26px;height:22px;padding:0"></button>`).join('')}</div>` : ''}
        <div style="margin-top:12px"><button class="tm-btn red" data-act="tmleave">Team verlassen</button></div>`; }
    else side += `<h3>Kein Team</h3><p style="color:#b8c4d0">Gründe ein Team, um Chunks zu beanspruchen. Beanspruchte Chunks sind vor Fremden geschützt; dein Team entscheidet, ob dort PvP erlaubt ist.</p>
      <input class="tm-in" id="tmName" maxlength="20" placeholder="Teamname"><div style="margin-top:6px"><button class="tm-btn on" data-act="tmcreate">Team gründen</button></div>`;
    if (inv.length) side += `<h4>Einladungen an dich</h4>${inv.map(([id, t]) => `<div class="tm-row"><span class="dot" style="background:${t.color}"></span><span class="grow">${esc2(t.name)}</span><button class="tm-btn on" data-act="tmacc" data-t="${esc2(t.name)}">Annehmen</button></div>`).join('')}<button class="tm-btn" data-act="tmdec">Alle ablehnen</button>`;
    const open = Object.entries(T.teams).filter(([id, t]) => t.set.open && id !== my);
    if (open.length) side += `<h4>Offene Teams</h4>${open.map(([id, t]) => `<div class="tm-row"><span class="dot" style="background:${t.color}"></span><span class="grow">${esc2(t.name)}</span><button class="tm-btn" data-act="tmacc" data-t="${esc2(t.name)}">Beitreten</button></div>`).join('')}`;
    side += `<h4>Alle Teams</h4>${Object.values(T.teams).map(t => `<div class="tm-row"><span class="dot" style="background:${t.color}"></span><span class="grow">${esc2(t.name)}</span><small>${t.members.length} 👤</small></div>`).join('') || '<div style="color:#8a9bb0">noch keine</div>'}`;
    const modeBtn = (m, label) => `<button class="tm-btn ${V.mode === m ? 'on' : ''}" data-act="tmmode" data-m="${m}">${label}</button>`;
    const html = `<div class="tm"><div class="tm-map" id="tmMap"><canvas id="tmCv"></canvas><div class="tm-tools">${modeBtn('look', '👁 Ansehen')}${modeBtn('claim', '🚩 Beanspruchen')}${modeBtn('unclaim', '🧹 Freigeben')}<button class="tm-btn" data-act="tmzoom" data-z="1.5">＋</button><button class="tm-btn" data-act="tmzoom" data-z="0.67">－</button><button class="tm-btn" data-act="tmhome">⌖ Ich</button></div><div class="tm-info" id="tmInfo"></div></div><div class="tm-side">${side}</div></div>`;
    return { html, after: attachMap };
  }, {
    tmcreate: () => { const n = (document.getElementById('tmName') || {}).value; team('create', { name: n }); },
    tminv: el => team('invite', { who: el.dataset.w }), tmkick: el => team('kick', { who: el.dataset.w }), tmacc: el => team('accept', { team: el.dataset.t }), tmdec: () => team('decline'),
    tmleave: () => { if (confirmLeave()) team('leave'); }, tmset: el => { const t = T.teams[teamOf(me())]; team('set', { k: el.dataset.k, v: !(t && t.set[el.dataset.k]) }); }, tmcol: el => team('color', { c: el.dataset.c }),
    tmmode: el => { V.mode = el.dataset.m; renderGui(); }, tmzoom: el => { V.s = clamp(V.s * +el.dataset.z, .5, 16); drawMap(); }, tmhome: () => { V.cx = V.cz = null; drawMap(); }
  });
  let leaveT = 0; const confirmLeave = () => { if (performance.now() - leaveT < 3000) return true; leaveT = performance.now(); api.ui.toast('Nochmal klicken zum Verlassen'); return false; };
  let cvEl = null;
  function drawMap() {
    const cv = cvEl; if (!cv || !cv.isConnected) return; const W = cv.clientWidth, H = cv.clientHeight; if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = '#0c0e12'; g.fillRect(0, 0, W, H);
    const px = player.p.x, pz = player.p.z; if (V.cx === null) { V.cx = px; V.cz = pz; } const s = V.s;
    const nether = typeof dimKind === 'function' && dimKind(px) !== 'overworld' && dimKind(px) !== 'random', mode = nether ? 'n' : 'o', py = Math.floor(player.p.y) + 2;
    const toS = (x, z) => [W / 2 + (x - V.cx) * s, H / 2 + (z - V.cz) * s];
    const x0 = Math.floor((V.cx - W / 2 / s) / 16), x1 = Math.floor((V.cx + W / 2 / s) / 16), z0 = Math.floor((V.cz - H / 2 / s) / 16), z1 = Math.floor((V.cz + H / 2 / s) / 16);
    for (let cx = x0; cx <= x1; cx++) for (let cz = z0; cz <= z1; cz++) { const im = chunkImg(cx, cz, mode, py); const [sx, sy] = toS(cx * 16, cz * 16); if (im) g.drawImage(im, sx, sy, 16 * s + .5, 16 * s + .5); }
    // Claims
    for (let cx = x0; cx <= x1; cx++) for (let cz = z0; cz <= z1; cz++) { const id = T.claims[cx + ',' + cz]; if (!id || !T.teams[id]) continue; const col = T.teams[id].color; const [sx, sy] = toS(cx * 16, cz * 16), w = 16 * s;
      g.fillStyle = col + '55'; g.fillRect(sx, sy, w, w); g.strokeStyle = col; g.lineWidth = Math.max(1.5, s * .35);
      const same = (a, b) => T.claims[a + ',' + b] === id; g.beginPath(); if (!same(cx, cz - 1)) { g.moveTo(sx, sy); g.lineTo(sx + w, sy); } if (!same(cx, cz + 1)) { g.moveTo(sx, sy + w); g.lineTo(sx + w, sy + w); } if (!same(cx - 1, cz)) { g.moveTo(sx, sy); g.lineTo(sx, sy + w); } if (!same(cx + 1, cz)) { g.moveTo(sx + w, sy); g.lineTo(sx + w, sy + w); } g.stroke(); }
    // Raster
    if (s >= 2) { g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 1; g.beginPath(); for (let cx = x0; cx <= x1 + 1; cx++) { const [sx] = toS(cx * 16, 0); g.moveTo(sx, 0); g.lineTo(sx, H); } for (let cz = z0; cz <= z1 + 1; cz++) { const [, sy] = toS(0, cz * 16); g.moveTo(0, sy); g.lineTo(W, sy); } g.stroke(); }
    if (V.hover) { const [hx, hz] = V.hover; const [sx, sy] = toS(hx * 16, hz * 16); g.strokeStyle = V.mode === 'claim' ? '#7fff8a' : V.mode === 'unclaim' ? '#ff8a7a' : '#fff'; g.lineWidth = 2; g.strokeRect(sx + 1, sy + 1, 16 * s - 2, 16 * s - 2); }
    // Spieler
    const dot = (x, z, col, name, yaw) => { const [sx, sy] = toS(x, z); g.save(); g.translate(sx, sy); g.rotate(-(yaw || 0) + Math.PI); g.fillStyle = col; g.strokeStyle = '#000'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -8); g.lineTo(6, 6); g.lineTo(0, 3); g.lineTo(-6, 6); g.closePath(); g.fill(); g.stroke(); g.restore(); g.font = '600 12px Arial'; g.fillStyle = '#fff'; g.strokeStyle = '#000'; g.lineWidth = 3; g.strokeText(name, sx + 9, sy - 6); g.fillText(name, sx + 9, sy - 6); };
    if (NET.active) for (const id in NET.players) { const p = NET.players[id]; if (!p.p || p.n.toLowerCase() === me().toLowerCase()) continue; if (typeof dimIdx === 'function' && dimIdx(p.p[0]) !== dimIdx(px)) continue; const t = teamOf(p.n); dot(p.p[0], p.p[2], t ? T.teams[t].color : '#ddd', p.n, p.p[3]); }
    for (const mk of (window.MAPMARKS || [])) { if (typeof dimIdx === 'function' && dimIdx(mk.x) !== dimIdx(px)) continue; const [sx, sy] = toS(mk.x, mk.z); g.fillStyle = mk.col || '#e04040'; g.strokeStyle = '#000'; g.lineWidth = 2; g.beginPath(); g.moveTo(sx, sy - 9); g.lineTo(sx + 7, sy); g.lineTo(sx, sy + 9); g.lineTo(sx - 7, sy); g.closePath(); g.fill(); g.stroke(); g.font = 'bold 12px Arial,sans-serif'; g.fillStyle = '#fff'; g.strokeText(mk.name, sx + 10, sy + 4); g.fillText(mk.name, sx + 10, sy + 4); }
    dot(px, pz, '#ffd84a', 'Du', player.yaw);
    const info = document.getElementById('tmInfo'); if (info) { let t = (typeof dimName === 'function' ? dimName(px) + ' · ' : '') + 'Maßstab ' + (s >= 1 ? s.toFixed(1) + ' px/Block' : '1:' + (1 / s).toFixed(1)); if (V.hover) { const [hx, hz] = V.hover; const id = T.claims[hx + ',' + hz]; const rx = typeof relX === 'function' ? relX(hx * 16) : hx * 16; t = 'Chunk ' + Math.floor(rx / 16) + ', ' + hz + (id && T.teams[id] ? ' · 🚩 ' + T.teams[id].name + (T.teams[id].set.pvp ? '' : ' · PvP aus') : ' · frei') + ' — ' + t; }
      info.textContent = t + (V.mode === 'claim' ? ' · Klick/ziehen = beanspruchen' : V.mode === 'unclaim' ? ' · Klick/ziehen = freigeben' : ' · Ziehen = verschieben · Shift+Klick = beanspruchen · Rechtsklick = freigeben'); }
  }
  function attachMap() {
    cvEl = document.getElementById('tmCv'); if (!cvEl) return; drawMap(); const cv = cvEl;
    const at = (e) => { const r = cv.getBoundingClientRect(); const x = V.cx + (e.clientX - r.left - r.width / 2) / V.s, z = V.cz + (e.clientY - r.top - r.height / 2) / V.s; return [Math.floor(x / 16), Math.floor(z / 16)]; };
    let sel = null, selOp = null;
    const startSel = (op, c) => { sel = new Set([c.join(',')]); selOp = op; };
    cv.addEventListener('contextmenu', e => e.preventDefault());
    // Bedienung: Modus „Ansehen“ = ziehen verschiebt die Karte; Shift+Klick/Ziehen = beanspruchen, Rechtsklick/-ziehen = freigeben.
    // Modus „Beanspruchen“/„Freigeben“ (praktisch am Handy): Tippen/Ziehen markiert Chunks.
    cv.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (er) { } const c = at(e);
      const op = e.button === 2 ? 'unclaim' : V.mode !== 'look' ? V.mode : e.shiftKey ? 'claim' : null;
      if (op) { sel = new Set([c.join(',')]); selOp = op; } else sel = null;
      V.drag = { x: e.clientX, y: e.clientY, cx: V.cx, cz: V.cz }; drawMap(); });
    cv.addEventListener('pointermove', e => { const c = at(e); V.hover = c; if (V.drag) { if (sel) sel.add(c.join(',')); else { V.cx = V.drag.cx - (e.clientX - V.drag.x) / V.s; V.cz = V.drag.cz - (e.clientY - V.drag.y) / V.s; } } drawMap(); });
    cv.addEventListener('pointerup', () => { V.drag = null; if (sel && sel.size) team(selOp, { l: [...sel] }); sel = null; drawMap(); });
    cv.addEventListener('wheel', e => { e.preventDefault(); e.stopPropagation(); V.s = clamp(V.s * (e.deltaY < 0 ? 1.2 : 1 / 1.2), .5, 16); drawMap(); }, { passive: false });
    const loop = () => { if (!cv.isConnected) return; drawMap(); setTimeout(() => requestAnimationFrame(loop), 500); }; loop();
  }
  api.keybind('KeyM', () => { if (player.alive) { V.cx = V.cz = null; openGui('teammap'); } }, 'Große Karte & Teams');
  // ---------- Befehle ----------
  api.command({ name: 'team', aliases: ['teams'], desc: 'Teams: erstellen, einladen, annehmen, verlassen, rauswerfen, info, einstellung', cheat: false,
    complete: (i) => i === 0 ? ['erstellen', 'einladen', 'annehmen', 'ablehnen', 'verlassen', 'rauswerfen', 'info', 'liste', 'einstellung', 'karte'] : i === 1 ? online().map(n => n.toLowerCase()).concat(Object.values(T.teams).map(t => t.name.toLowerCase())) : ['pvp', 'freundfeuer', 'schutz', 'offen', 'an', 'aus'],
    run(a, ctx) { const s = (a[0] || 'info').toLowerCase();
      if (s === 'erstellen' || s === 'create') return team('create', { name: a.slice(1).join(' ') });
      if (s === 'einladen' || s === 'invite') return team('invite', { who: a[1] });
      if (s === 'annehmen' || s === 'accept' || s === 'beitreten') return team('accept', { team: a.slice(1).join(' ') });
      if (s === 'ablehnen') return team('decline');
      if (s === 'verlassen' || s === 'leave') return team('leave');
      if (s === 'rauswerfen' || s === 'kick') return team('kick', { who: a[1] });
      if (s === 'einstellung' || s === 'set') { const map = { pvp: 'pvp', freundfeuer: 'ff', schutz: 'protect', offen: 'open' }; const k = map[(a[1] || '').toLowerCase()]; if (!k) { ctx.out('Einstellungen: pvp, freundfeuer, schutz, offen (an/aus)'); return; } return team('set', { k, v: (a[2] || '').toLowerCase() !== 'aus' }); }
      if (s === 'karte' || s === 'map') { setTimeout(() => openGui('teammap'), 50); return; }
      if (s === 'liste' || s === 'list') { const l = Object.values(T.teams); ctx.out(l.length ? l.map(t => t.name + ' (' + t.members.join(', ') + ')').join(' · ') : 'Noch keine Teams.'); return; }
      const id = teamOf(me()); if (!id) { ctx.out('Du bist in keinem Team. /team erstellen <Name> oder Karte (M).'); return; } const t = T.teams[id];
      ctx.out('Team „' + t.name + '“ · Leitung ' + t.owner + ' · Mitglieder: ' + t.members.join(', ') + ' · Chunks ' + count(id) + '/' + limit(id)); ctx.out(Object.keys(SETNAME).map(k => SETNAME[k] + ': ' + (t.set[k] ? 'an' : 'aus')).join(' · ')); } });
  // Hinweis beim Betreten fremder Chunks
  let lastClaim = undefined, chkT = 0;
  api.on('tick', dt => { chkT -= dt; if (chkT > 0) return; chkT = .5; const id = claimAt(player.p.x, player.p.z); if (id !== lastClaim) { lastClaim = id; const t = id && T.teams[id]; if (t) api.ui.toast('🚩 ' + t.name + (t.set.pvp ? '' : ' · PvP aus') + (t.set.protect && teamOf(me()) !== id ? ' · geschützt' : '')); } });
  Blockwelt.teams = { get data() { return T; }, teamOf, claimAt, team, pvpAllowed };
});
