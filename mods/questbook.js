// Abenteuerbuch (Questbuch) – Taste B oder /quests.
// Links: Abschnitte mit Kapiteln. Rechts: Questkarte zum Ziehen und Zoomen, Knoten mit Verbindungslinien, Detailfenster.
// Andere Mods fügen Kapitel hinzu: Blockwelt.quests.chapter(id, titel, [aufgaben], { section, icon, theme, frames })
// Aufgabe: { id, t, d, x, y, deps:[ids], shape:'square'|'diamond'|'circle'|'hex', big:true, icon:'gegenstand',
//            have:[[gegenstand,n]], flag:[name,n], level:n, take:true, repeat:true, r:[[gegenstand,n] | ['@',münzen] | ['xp',n]] }
// Ohne x/y werden Aufgaben automatisch als Pfad angeordnet und hängen jeweils von der vorherigen ab.
Blockwelt.mod({ id: 'questbook', name: 'Abenteuerbuch', version: '2.0', author: 'Blockwelt', description: 'Grafisches Questbuch mit Kapiteln, Questkarte und Belohnungen (B)' }, api => {
  const st = api.storage('quests'); let done = {}, flags = {}; const CH = []; let cur = null, sel = null; const VIEW = {};
  const key = () => 'w' + api.world.seed; const persist = () => st.set(key(), { done, flags });
  api.on('worldStart', () => { const d = st.get(key(), {}); done = d.done || {}; flags = d.flags || {}; notified = {}; sel = null; });
  const sid = k => { if (typeof k === 'number') return IT[k] ? k : 0; try { return api.item(k); } catch (e) { return 0; } }; const nm = k => IT[sid(k)] ? IT[sid(k)].name : k;
  const cnt = id => player.inv.reduce((a, s) => a + (s && s.id === id && !s.e ? s.n : 0), 0) + (Blockwelt.armor && Blockwelt.armor.slots ? Blockwelt.armor.slots.reduce((a, s) => a + (s && s.id === id ? s.n : 0), 0) : 0);
  const SECTIONS = ['Das Ziel', 'Abenteuer', 'Bosse', 'Leben', 'Bauen', 'Technik', 'Magie', 'Wirtschaft', 'Ex Nihilo', 'Weitere'];
  const byId = id => { for (const c of CH) { const q = c.list.find(x => x.id === id); if (q) return q; } return null; };
  function reqOK(q) {
    if (q.have && !q.have.every(([k, n]) => sid(k) && cnt(sid(k)) >= n)) return false;
    if (q.flag && (flags[q.flag[0]] || 0) < (q.flag[1] || 1)) return false;
    if (q.level && !(Blockwelt.xp && Blockwelt.xp.level >= q.level)) return false;
    if (q.check && !q.check()) return false;
    if (q.val) { let v = 0; try { v = q.val[1](); } catch (e) { } if (v < q.val[2]) return false; } return true;
  }
  const isDone = q => !!done[q.id];
  const unlocked = q => (q.deps || []).every(id => { const d = byId(id); return !d || isDone(d); });
  const ok = q => unlocked(q) && reqOK(q);
  const state = q => { const u = unlocked(q); if (isDone(q) && !q.repeat) return 'done'; if (!u) return 'locked'; let r = false; try { r = reqOK(q); } catch (e) { } return r ? 'claim' : (isDone(q) ? 'done' : 'open'); };
  function layout(c) { // automatische Anordnung als Schlangenpfad
    let prev = null; c.list.forEach((q, i) => { if (q.x === undefined) { const row = Math.floor(i / 6), col = i % 6; q.x = 1 + (row % 2 ? 5 - col : col) * 2; q.y = 1 + row * 2; } if (!q.deps && prev && c.auto) q.deps = [prev.id]; prev = q; });
  }
  const Q = Blockwelt.quests = {
    chapter(id, title, list, opt = {}) { let c = CH.find(x => x.id === id); const auto = list.every(q => q.x === undefined);
      if (c) { c.list = c.list.concat(list); Object.assign(c, opt); } else { c = Object.assign({ id, title, list, section: 'Weitere', theme: 'wiese', auto }, opt); CH.push(c); }
      layout(c); if (!cur) cur = id; return c; },
    flag(name, n = 1) { flags[name] = (flags[name] || 0) + n; fdirty = true; },
    get flags() { return flags; }, get chapters() { return CH; }, select(id) { if (CH.find(x => x.id === id)) { cur = id; sel = null; } }
  };
  function claim(q) {
    if ((isDone(q) && !q.repeat) || !ok(q)) return;
    if (q.take && q.have) q.have.forEach(([k, n]) => { let left = n; const id = sid(k); for (let i = 0; i < 36 && left > 0; i++) { const s = player.inv[i]; if (s && s.id === id && !s.e) { const t = Math.min(left, s.n); s.n -= t; left -= t; if (!s.n) player.inv[i] = null; } } });
    done[q.id] = (done[q.id] || 0) + 1; persist();
    for (const [k, n] of q.r || []) { if (k === '@') { let l = n; while (l > 0) { const a = Math.min(500, l); ecoDo('earn', { amt: a }); l -= a; } } else if (k === 'xp') { if (Blockwelt.xp) Blockwelt.xp.add(n); } else if (sid(k)) api.give(k, n); }
    if (q.onClaim) try { q.onClaim(q); } catch (e) { console.warn(e); }
    updHotbar(); api.ui.chat('★ Belohnung erhalten: ' + q.t, '#a6f08a'); api.sound('sleep', null, .5, 1.4); notified[q.id] = 0; burst = q.id; renderGui();
  }
  let notified = {}, chk = 0, burst = null, fdirty = false, fsave = 0;
  api.on('tick', dt => { fsave -= dt; if (fdirty && fsave < 0) { fsave = 3; fdirty = false; persist(); } chk -= dt; if (chk > 0) return; chk = 1.5; for (const c of CH) for (const q of c.list) { try { if ((!isDone(q) || q.repeat) && !notified[q.id] && ok(q) && !(q.repeat && isDone(q))) { notified[q.id] = 1; api.ui.toast('Quest bereit: ' + q.t + ' – Taste B'); } } catch (e) { } } });
  // ---------- Zeichnungen: Hintergründe und Kapitel-Symbole ----------
  const BG = {};
  function bgURL(theme) {
    if (BG[theme]) return BG[theme]; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const r = (x, y, s) => api.hash(x, y, s);
    const fill = (col) => { g.fillStyle = col; g.fillRect(0, 0, 128, 128); };
    const px = (x, y, col, w = 4) => { g.fillStyle = col; g.fillRect(x, y, w, w); };
    if (theme === 'wiese') { fill('#2f5a2a'); for (let y = 0; y < 128; y += 4) for (let x = 0; x < 128; x += 4) { const v = r(x, y, 11); px(x, y, v > .8 ? '#3b6e33' : v < .15 ? '#284d24' : '#2f5a2a'); } for (let i = 0; i < 6; i++) { const x = r(i, 1, 12) * 120 | 0, y = r(i, 2, 12) * 120 | 0; px(x, y, ['#e8d04a', '#e06a8a', '#f0f0f0'][i % 3]); } }
    else if (theme === 'nether') { fill('#3a1412'); for (let y = 0; y < 128; y += 4) for (let x = 0; x < 128; x += 4) { const v = r(x, y, 21); px(x, y, v > .85 ? '#5a1e1a' : v < .1 ? '#2a0d0c' : '#3a1412'); } g.strokeStyle = 'rgba(255,120,40,.35)'; g.lineWidth = 2; for (let i = 0; i < 4; i++) { g.beginPath(); let x = r(i, 3, 22) * 128, y = 0; g.moveTo(x, y); while (y < 128) { x += (r(i, y, 23) - .5) * 24; y += 12; g.lineTo(x, y); } g.stroke(); } }
    else if (theme === 'leere') { fill('#120f22'); for (let i = 0; i < 40; i++) { const x = r(i, 5, 31) * 128 | 0, y = r(i, 6, 31) * 128 | 0, s = r(i, 7, 31) > .85 ? 3 : 2; px(x, y, r(i, 8, 31) > .7 ? '#b9a8ff' : '#e8e6ff', s); } g.fillStyle = 'rgba(120,80,220,.08)'; g.beginPath(); g.arc(90, 40, 30, 0, 7); g.fill(); }
    else if (theme === 'feld') { fill('#5a4426'); for (let y = 0; y < 128; y += 4) for (let x = 0; x < 128; x += 4) { const row = (y >> 4) % 2; px(x, y, row ? (r(x, y, 41) > .5 ? '#6b5230' : '#5f482a') : (r(x, y, 42) > .4 ? '#c9a83a' : '#a88a2a')); } }
    else if (theme === 'magie') { fill('#16203e'); for (let y = 0; y < 128; y += 4) for (let x = 0; x < 128; x += 4) { const v = r(x, y, 51); px(x, y, v > .9 ? '#22305a' : '#16203e'); } g.strokeStyle = 'rgba(140,190,255,.25)'; g.lineWidth = 2; for (let i = 0; i < 3; i++) { const x = 20 + i * 40, y = 30 + (i % 2) * 60; g.beginPath(); g.arc(x, y, 10, 0, 7); g.moveTo(x - 14, y); g.lineTo(x + 14, y); g.moveTo(x, y - 14); g.lineTo(x, y + 14); g.stroke(); } }
    else if (theme === 'insel') { fill('#4f88b8'); for (let y = 0; y < 128; y += 4) for (let x = 0; x < 128; x += 4) { const v = r(x, y, 61); if (v > .992) px(x, y, '#e9f2fa'); else if (v > .9) px(x, y, '#5a93c2'); } g.fillStyle = 'rgba(255,255,255,.6)'; for (const [x, y] of [[20, 30], [80, 90]]) { g.fillRect(x, y, 28, 6); g.fillRect(x + 6, y - 4, 14, 4); } }
    else if (theme === 'jagd') { fill('#2a2a24'); for (let y = 0; y < 128; y += 4) for (let x = 0; x < 128; x += 4) { const v = r(x, y, 71); px(x, y, v > .85 ? '#36362e' : v < .1 ? '#202019' : '#2a2a24'); } for (let i = 0; i < 3; i++) { const x = r(i, 1, 72) * 110 | 0, y = r(i, 2, 72) * 110 | 0; g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x, y, 6, 4); g.fillRect(x + 8, y + 6, 6, 4); } }
    else fill('#3a3a3a');
    return BG[theme] = c.toDataURL();
  }
  const iconOf = q => { const k = q.icon || (q.have && q.have[0] && q.have[0][0]) || (q.r && q.r.find(x => x[0] !== '@' && x[0] !== 'xp') || [])[0]; const id = sid(k); return id && ICONURL[id] ? ICONURL[id] : null; };
  // ---------- Stil ----------
  const css = document.createElement('style'); css.textContent = `
  .qb{display:flex;width:min(1180px,96vw);height:min(720px,88vh);background:#1b1712;border:3px solid #000;box-shadow:0 0 0 3px #6b4a2a,0 0 0 6px #000,0 18px 60px rgba(0,0,0,.7);border-radius:6px;overflow:hidden;color:#eee;font-size:14px}
  .qb-side{width:250px;flex:none;background:linear-gradient(#2b231a,#1e1913);border-right:3px solid #000;display:flex;flex-direction:column}
  .qb-head{padding:12px 14px;border-bottom:2px solid #3e3022}
  .qb-head b{font-size:19px;letter-spacing:.5px;color:#f4d68a;display:block}
  .qb-bar{height:7px;background:#000;border:1px solid #4a3a28;margin-top:6px;border-radius:3px;overflow:hidden}.qb-bar i{display:block;height:100%;background:linear-gradient(90deg,#4fbf4a,#a6f08a)}
  .qb-list{overflow:auto;flex:1;padding:6px 0}
  .qb-sec{font-size:11px;text-transform:uppercase;letter-spacing:2px;color:#b39466;padding:10px 14px 4px;display:flex;align-items:center;gap:8px}.qb-sec:after{content:'';flex:1;height:1px;background:#4a3a28}
  .qb-ch{display:flex;align-items:center;gap:10px;padding:7px 12px 7px 14px;cursor:pointer;position:relative;border-left:3px solid transparent}
  .qb-ch:hover{background:rgba(255,255,255,.05)}.qb-ch.on{background:rgba(244,214,138,.12);border-left-color:#f4d68a}
  .qb-ch img{width:28px;height:28px;image-rendering:pixelated;flex:none;filter:drop-shadow(1px 1px 0 #000)}
  .qb-ch .t{flex:1;min-width:0}.qb-ch .t span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.qb-ch small{color:#9a8a70;font-size:11px}
  .qb-ch .mini{height:3px;background:#000;margin-top:3px}.qb-ch .mini i{display:block;height:100%;background:#6fcf5a}
  .qb-ch .bang{position:absolute;right:10px;top:50%;transform:translateY(-50%);background:#d83a2a;color:#fff;font-weight:700;width:18px;height:18px;border-radius:50%;text-align:center;line-height:18px;font-size:12px;box-shadow:0 0 0 2px #000}
  .qb-map{flex:1;position:relative;overflow:hidden;cursor:grab;image-rendering:pixelated}
  .qb-map.drag{cursor:grabbing}
  .qb-title{position:absolute;left:14px;top:10px;z-index:3;font-size:22px;color:#fff;text-shadow:2px 2px 0 #000;pointer-events:none}
  .qb-title small{display:block;font-size:12px;color:#ddd}
  .qb-tools{position:absolute;right:10px;top:10px;z-index:3;display:flex;gap:6px}
  .qb-tools button,.qb-claim{background:#5b4630;color:#fff;border:2px solid #000;box-shadow:inset 2px 2px 0 #8a6a46,inset -2px -2px 0 #3a2a1a;padding:4px 10px;font:inherit;cursor:pointer}
  .qb-tools button:hover{filter:brightness(1.15)}
  .qb-layer{position:absolute;left:0;top:0;transform-origin:0 0}
  .qb-layer svg{position:absolute;left:0;top:0;overflow:visible;pointer-events:none}
  .qb-frame{position:absolute;border:3px dashed rgba(255,255,255,.28);border-radius:14px;background:rgba(0,0,0,.18);pointer-events:none}
  .qb-frame span{position:absolute;left:12px;top:-12px;background:#1b1712;border:2px solid rgba(255,255,255,.35);padding:1px 8px;border-radius:8px;font-size:12px;color:#f4d68a}
  .qb-node{position:absolute;width:48px;height:48px;margin:-24px 0 0 -24px;cursor:pointer;display:flex;align-items:center;justify-content:center}
  .qb-node.big{width:68px;height:68px;margin:-34px 0 0 -34px}
  .qb-node .bg{position:absolute;inset:0;background:#6d6d6d;box-shadow:inset 3px 3px 0 rgba(255,255,255,.35),inset -3px -3px 0 rgba(0,0,0,.4),0 0 0 3px #000;border-radius:6px}
  .qb-node.diamond .bg{transform:rotate(45deg) scale(.78)}
  .qb-node.circle .bg{border-radius:50%}
  .qb-node.hex .bg{clip-path:polygon(25% 3%,75% 3%,100% 50%,75% 97%,25% 97%,0 50%);border-radius:0;box-shadow:inset 0 0 0 4px rgba(0,0,0,.5)}
  .qb-node img{position:relative;width:60%;height:60%;image-rendering:pixelated;filter:drop-shadow(2px 2px 0 rgba(0,0,0,.6))}
  .qb-node.open .bg{background:#8a7350}
  .qb-node.claim .bg{background:#3e8f3a;animation:qbpulse 1.1s infinite}
  .qb-node.done .bg{background:#2f6b2c}
  .qb-node.locked{opacity:.45}.qb-node.locked img{filter:grayscale(1) brightness(.7)}
  .qb-node.sel .bg{box-shadow:inset 3px 3px 0 rgba(255,255,255,.35),inset -3px -3px 0 rgba(0,0,0,.4),0 0 0 3px #000,0 0 0 6px #f4d68a}
  .qb-node .badge{position:absolute;right:-6px;top:-6px;width:18px;height:18px;border-radius:50%;font-size:12px;font-weight:700;text-align:center;line-height:18px;box-shadow:0 0 0 2px #000;z-index:2}
  .qb-node .badge.ex{background:#d83a2a;color:#fff}.qb-node .badge.ok{background:#4fbf4a;color:#fff}.qb-node .badge.lk{background:#444;color:#ccc;font-size:10px}.qb-node .badge.rp{background:#3a7ad8;color:#fff}
  .qb-node .lbl{position:absolute;top:100%;margin-top:6px;white-space:nowrap;font-size:12px;color:#fff;text-shadow:1px 1px 0 #000,-1px -1px 0 #000;pointer-events:none;opacity:.9}
  @keyframes qbpulse{0%,100%{filter:brightness(1)}50%{filter:brightness(1.35)}}
  @keyframes qbburst{0%{transform:scale(1)}40%{transform:scale(1.35)}100%{transform:scale(1)}}.qb-node.burst{animation:qbburst .6s}
  .qb-det{position:absolute;right:12px;bottom:12px;width:330px;max-height:calc(100% - 64px);overflow:auto;z-index:4;background:rgba(28,22,16,.96);border:3px solid #000;box-shadow:0 0 0 2px #6b4a2a;border-radius:6px;padding:12px 14px;cursor:default}
  .qb-det h4{margin:0 0 4px;font-size:18px;color:#f4d68a}.qb-det p{margin:4px 0 10px;color:#d8cfbf;line-height:1.35}
  .qb-det .row{display:flex;align-items:center;gap:8px;padding:4px 6px;background:rgba(255,255,255,.05);margin:3px 0;border-radius:4px}
  .qb-det .row img{width:22px;height:22px;image-rendering:pixelated}.qb-det .row .n{margin-left:auto;font-variant-numeric:tabular-nums}.qb-det .row.ok .n{color:#8fe07a}
  .qb-det .cap{font-size:11px;text-transform:uppercase;letter-spacing:1.5px;color:#b39466;margin-top:10px}
  .qb-det .x{position:absolute;right:8px;top:6px;cursor:pointer;color:#aaa;font-size:18px}
  .qb-claim{width:100%;margin-top:12px;padding:8px;font-size:16px;background:#3e8f3a;box-shadow:inset 2px 2px 0 #6fcf5a,inset -2px -2px 0 #24541f}
  .qb-claim[disabled]{background:#555;box-shadow:none;cursor:default;color:#aaa}
  .qb-story{position:absolute;right:12px;bottom:12px;width:330px;z-index:3;background:rgba(20,16,12,.88);border:2px solid #000;box-shadow:0 0 0 2px #6b4a2a;border-radius:6px;padding:10px 12px;font-size:13px;line-height:1.4;color:#e6dccb;font-style:italic;pointer-events:none}.qb-story b{display:block;font-style:normal;color:#f4d68a;margin-bottom:4px;font-size:14px}
  .qb-hint{position:absolute;left:14px;bottom:10px;z-index:3;font-size:12px;color:rgba(255,255,255,.65);text-shadow:1px 1px 0 #000;pointer-events:none}`;
  document.head.appendChild(css);
  const G = 64; // Rastergröße in Pixeln
  const coinIcon = (() => { const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d'); g.fillStyle = '#000'; g.beginPath(); g.arc(8, 8, 7, 0, 7); g.fill(); g.fillStyle = '#f2c230'; g.beginPath(); g.arc(8, 8, 6, 0, 7); g.fill(); g.fillStyle = '#b88a10'; g.fillRect(7, 4, 2, 8); return c.toDataURL(); })();
  const xpIcon = (() => { const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d'); g.fillStyle = '#000'; g.beginPath(); g.arc(8, 8, 6, 0, 7); g.fill(); g.fillStyle = '#9df03a'; g.beginPath(); g.arc(8, 8, 5, 0, 7); g.fill(); g.fillStyle = '#e8ff9a'; g.fillRect(5, 5, 3, 3); return c.toDataURL(); })();
  const flagName = { dim_end: 'End betreten', end_back: 'aus dem End zurückkehren', end_portal: 'Endportal entzünden', dim_nether: 'Nether betreten', nether_back: 'aus dem Nether zurückkehren', nether_portal: 'Netherportal entzünden', dim_portal: 'Dimensionsportal entzünden', dim_random: 'fremde Dimension besuchen', border: 'Weltgrenze erreichen', lava_made: 'Lava aus dem Tiegel abfüllen', obsidian: 'Obsidian erzeugen' };
  const chProg = c => { const tot = c.list.filter(q => !q.repeat).length || 1; return [c.list.filter(q => !q.repeat && isDone(q)).length, tot]; };
  function renderMap(c) {
    const qs = c.list; const maxX = Math.max(...qs.map(q => q.x)) + 2, maxY = Math.max(...qs.map(q => q.y)) + 2;
    let lines = ''; for (const q of qs) for (const d of q.deps || []) { const p = qs.find(x => x.id === d); if (!p) continue; const dn = isDone(p); const s = state(q);
      lines += `<line x1="${p.x * G}" y1="${p.y * G}" x2="${q.x * G}" y2="${q.y * G}" stroke="#000" stroke-width="9" stroke-linecap="round"/><line x1="${p.x * G}" y1="${p.y * G}" x2="${q.x * G}" y2="${q.y * G}" stroke="${s === 'done' ? '#5fcf4a' : dn ? '#e8c060' : '#7a7a7a'}" stroke-width="5" stroke-linecap="round" ${dn ? '' : 'stroke-dasharray="2 10"'}/>`; }
    const frames = (c.frames || []).map(f => `<div class="qb-frame" style="left:${f.x * G - G / 2}px;top:${f.y * G - G / 2}px;width:${f.w * G}px;height:${f.h * G}px"><span>${esc(f.t)}</span></div>`).join('');
    const nodes = qs.map(q => { const s = state(q), ic = iconOf(q); const badge = s === 'claim' ? '<span class="badge ex">!</span>' : s === 'done' ? '<span class="badge ok">✓</span>' : s === 'locked' ? '<span class="badge lk">🔒</span>' : q.repeat ? '<span class="badge rp">↻</span>' : '';
      return `<div class="qb-node ${q.shape || 'square'} ${s}${q.big ? ' big' : ''}${sel === q.id ? ' sel' : ''}${burst === q.id ? ' burst' : ''}" data-q="${q.id}" style="left:${q.x * G}px;top:${q.y * G}px"><div class="bg"></div>${ic ? `<img src="${ic}">` : '<b style="position:relative">?</b>'}${badge}<div class="lbl">${esc(q.t)}</div></div>`; }).join('');
    return `<div class="qb-layer" id="qbLayer" style="width:${maxX * G}px;height:${maxY * G}px">${frames}<svg width="${maxX * G}" height="${maxY * G}">${lines}</svg>${nodes}</div>`;
  }
  function renderDetail(q) {
    if (!q) return ''; const s = state(q); const rows = [];
    for (const [k, n] of q.have || []) { const id = sid(k), have = id ? cnt(id) : 0; rows.push(`<div class="row${have >= n ? ' ok' : ''}">${id ? `<img src="${ICONURL[id]}">` : ''}<span>${esc(nm(k))}</span><span class="n">${Math.min(have, n)} / ${n}</span></div>`); }
    if (q.flag) { const v = flags[q.flag[0]] || 0, n = q.flag[1] || 1; rows.push(`<div class="row${v >= n ? ' ok' : ''}"><span>${esc(q.fl || flagName[q.flag[0]] || 'Fortschritt')}</span><span class="n">${Math.min(v, n).toLocaleString('de-DE')} / ${n.toLocaleString('de-DE')}</span></div>`); }
    if (q.val) { let v = 0; try { v = q.val[1](); } catch (e) { } const n = q.val[2]; rows.push(`<div class="row${v >= n ? ' ok' : ''}"><span>${esc(q.val[0])}</span><span class="n">${n === 1 ? (v >= 1 ? '✓' : '–') : Math.min(Math.floor(v), n).toLocaleString('de-DE') + ' / ' + n.toLocaleString('de-DE')}</span></div>`); }
    if (q.level) { const v = Blockwelt.xp ? Blockwelt.xp.level : 0; rows.push(`<div class="row${v >= q.level ? ' ok' : ''}"><img src="${xpIcon}"><span>Spielerlevel</span><span class="n">${Math.min(v, q.level)} / ${q.level}</span></div>`); }
    const rw = (q.r || []).map(([k, n]) => k === '@' ? `<div class="row"><img src="${coinIcon}"><span>Münzen</span><span class="n">${n.toLocaleString('de-DE')}</span></div>` : k === 'xp' ? `<div class="row"><img src="${xpIcon}"><span>Erfahrung</span><span class="n">${n} XP</span></div>` : sid(k) ? `<div class="row"><img src="${ICONURL[sid(k)]}"><span>${esc(nm(k))}</span><span class="n">×${n}</span></div>` : '').join('');
    const deps = (q.deps || []).map(byId).filter(Boolean).filter(d => !isDone(d));
    const btn = s === 'claim' ? `<button class="qb-claim" data-act="qclaim" data-q="${q.id}">Belohnung abholen</button>` : `<button class="qb-claim" disabled>${s === 'done' ? (q.repeat ? 'Erledigt' : '✓ Erledigt') : s === 'locked' ? '🔒 Gesperrt' : 'Noch nicht erfüllt'}</button>`;
    return `<div class="qb-det" id="qbDet"><span class="x" data-act="qsel" data-q="">✕</span><h4>${esc(q.t)}</h4><p>${esc(q.d)}</p>
      ${deps.length ? `<div class="cap">Voraussetzung</div>${deps.map(d => `<div class="row"><span>🔒 ${esc(d.t)}</span></div>`).join('')}` : ''}
      ${rows.length ? `<div class="cap">Aufgaben${q.take ? ' · werden abgegeben' : ''}</div>${rows.join('')}` : ''}
      <div class="cap">Belohnung${q.repeat ? ' · wiederholbar' + (done[q.id] ? ' (' + done[q.id] + '× erledigt)' : '') : ''}</div>${rw}${btn}</div>`;
  }
  api.ui.gui('quests', () => {
    const c = CH.find(x => x.id === cur) || CH[0]; if (!c) return { html: '<div class="gp panel">Keine Quests.</div>' };
    let tot = 0, dn = 0; CH.filter(x => !x.world || x.world === WTYPE).forEach(x => { const [a, b] = chProg(x); dn += a; tot += b; });
    const SEC = WTYPE === 'sky' ? ['Das Ziel', 'Ex Nihilo'].concat(SECTIONS.filter(x => x !== 'Das Ziel' && x !== 'Ex Nihilo')) : SECTIONS; const secs = SEC.concat([...new Set(CH.map(x => x.section))].filter(s => !SEC.includes(s)));
    const side = secs.map(sn => { const list = CH.filter(x => x.section === sn && (!x.world || x.world === WTYPE)); if (!list.length) return ''; return `<div class="qb-sec">${esc(sn)}</div>` + list.map(x => { const [a, b] = chProg(x); const bang = x.list.some(q => state(q) === 'claim'); const ic = x.icon && sid(x.icon) ? ICONURL[sid(x.icon)] : iconOf(x.list[0]);
      return `<div class="qb-ch${x.id === c.id ? ' on' : ''}" data-act="qtab" data-c="${x.id}">${ic ? `<img src="${ic}">` : ''}<div class="t"><span>${esc(x.title)}</span><small>${a} / ${b}</small><div class="mini"><i style="width:${a / b * 100}%"></i></div></div>${bang ? '<span class="bang">!</span>' : ''}</div>`; }).join(''); }).join('');
    const [a, b] = chProg(c); const q = sel && c.list.find(x => x.id === sel);
    const html = `<div class="qb"><div class="qb-side"><div class="qb-head"><b>Abenteuerbuch</b><span style="font-size:12px;color:#b9a98a">${dn} von ${tot} Quests erledigt</span><div class="qb-bar"><i style="width:${dn / (tot || 1) * 100}%"></i></div></div><div class="qb-list">${side}</div></div>
      <div class="qb-map" id="qbMap" style="background-image:url(${bgURL(c.theme)});background-size:128px"><div class="qb-title">${esc(c.title)}<small>${a} / ${b} erledigt</small></div>${c.story && !q ? `<div class="qb-story"><b>${esc(c.storyTitle || 'Geschichte')}</b>${esc(c.story)}</div>` : ''}
      <div class="qb-tools"><button data-act="qzoom" data-z="1.2">＋</button><button data-act="qzoom" data-z="0.83">－</button><button data-act="qcenter">Zentrieren</button></div>
      ${renderMap(c)}${renderDetail(q)}<div class="qb-hint">Ziehen = verschieben · Mausrad = zoomen · Klick auf eine Quest = Details</div></div></div>`;
    return { html, after: () => attach(c) };
  }, {
    qclaim: el => { const q = byId(el.dataset.q); if (q) claim(q); },
    qtab: el => { cur = el.dataset.c; sel = null; renderGui(); },
    qsel: el => { sel = el.dataset.q || null; renderGui(); },
    qzoom: el => { const v = VIEW[cur]; if (v) { const m = $('qbMap').getBoundingClientRect(); zoomAt(v, +el.dataset.z, m.width / 2, m.height / 2); apply(v); } },
    qcenter: () => { delete VIEW[cur]; renderGui(); }
  });
  function fit(c, m) { const qs = c.list; const minX = Math.min(...qs.map(q => q.x)) - 1, maxX = Math.max(...qs.map(q => q.x)) + 1, minY = Math.min(...qs.map(q => q.y)) - 1, maxY = Math.max(...qs.map(q => q.y)) + 1.5;
    const w = (maxX - minX) * G, h = (maxY - minY) * G; const s = clamp(Math.min(m.width / w, (m.height - 30) / h), .45, 1.25); return { s, x: (m.width - w * s) / 2 - minX * G * s, y: 30 + (m.height - 30 - h * s) / 2 - minY * G * s }; }
  function apply(v) { const L = $('qbLayer'); if (L) L.style.transform = `translate(${v.x}px,${v.y}px) scale(${v.s})`; const M = $('qbMap'); if (M) M.style.backgroundPosition = `${v.x}px ${v.y}px`; }
  function zoomAt(v, f, px, py) { const ns = clamp(v.s * f, .35, 2.2); v.x = px - (px - v.x) * ns / v.s; v.y = py - (py - v.y) * ns / v.s; v.s = ns; }
  function attach(c) {
    const M = $('qbMap'); if (!M) return; const r = M.getBoundingClientRect(); const v = VIEW[c.id] || (VIEW[c.id] = fit(c, r)); apply(v); burst = null;
    let drag = null, moved = 0;
    M.addEventListener('mousedown', e => { if (e.target.closest('.qb-det') || e.target.closest('.qb-tools')) return; drag = { x: e.clientX, y: e.clientY, vx: v.x, vy: v.y }; moved = 0; M.classList.add('drag'); e.stopPropagation(); e.preventDefault(); });
    const mm = e => { if (!drag) return; moved = Math.max(moved, Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y)); v.x = drag.vx + e.clientX - drag.x; v.y = drag.vy + e.clientY - drag.y; apply(v); };
    const mu = e => { if (!drag) return; M.classList.remove('drag'); const n = moved < 5 && e.target.closest && e.target.closest('.qb-node'); drag = null; removeEventListener('mousemove', mm); removeEventListener('mouseup', mu);
      if (n) { sel = n.dataset.q; api.sound('pop', null, .3, 1.5); renderGui(); } };
    M.addEventListener('mousedown', () => { addEventListener('mousemove', mm); addEventListener('mouseup', mu); });
    M.addEventListener('wheel', e => { if (e.target.closest('.qb-det')) return; e.preventDefault(); e.stopPropagation(); const b = M.getBoundingClientRect(); zoomAt(v, e.deltaY < 0 ? 1.12 : 1 / 1.12, e.clientX - b.left, e.clientY - b.top); apply(v); }, { passive: false });
    // Touch: ein Finger verschiebt
    let t0 = null; M.addEventListener('touchstart', e => { if (e.target.closest('.qb-det')) return; const t = e.touches[0]; t0 = { x: t.clientX, y: t.clientY, vx: v.x, vy: v.y, m: 0 }; }, { passive: true });
    M.addEventListener('touchmove', e => { if (!t0) return; const t = e.touches[0]; t0.m = Math.max(t0.m, Math.abs(t.clientX - t0.x) + Math.abs(t.clientY - t0.y)); v.x = t0.vx + t.clientX - t0.x; v.y = t0.vy + t.clientY - t0.y; apply(v); e.preventDefault(); }, { passive: false });
    M.addEventListener('touchend', e => { if (t0 && t0.m < 8) { const n = e.target.closest && e.target.closest('.qb-node'); if (n) { sel = n.dataset.q; renderGui(); } } t0 = null; });
  }
  api.keybind('KeyB', () => { if (player.alive) openGui('quests'); }, 'Abenteuerbuch');
  api.command({ name: 'quests', aliases: ['questbuch', 'quest', 'abenteuerbuch'], desc: 'Abenteuerbuch öffnen', cheat: false, run: () => setTimeout(() => openGui('quests'), 50) });
  // Zähler aus anderen Mods und dem Spiel
  api.on('harvest', e => Q.flag('harvest_' + e.kind)); api.on('enchanted', () => Q.flag('enchanted'));
  api.on('mobKill', e => { Q.flag('kill_' + e.type); Q.flag('kills'); }); api.on('obsidian', () => Q.flag('obsidian'));
  const ORE = { 17: 'coal', 18: 'iron', 19: 'gold', 20: 'diamond', 77: 'lapis', 89: 'quartz' };
  api.on('blockBroken', e => { if (player.gm !== 0) return; Q.flag('mined'); if (ORE[e.id]) Q.flag('mine_' + ORE[e.id]); if (BD[e.id] && (e.id === 7 || e.id === 10)) Q.flag('logs'); });
  api.on('blockPlaced', e => { if (player.gm === 0) Q.flag('placed'); });
  const COOKED = () => [136, 138, 140, 142, ITKEY.ofenkartoffel, ITKEY.brot];
  api.on('furnaceTake', e => { Q.flag('smelted', e.n); if (COOKED().includes(e.id)) Q.flag('cooked', e.n); });
  api.on('death', () => Q.flag('deaths')); api.on('interact', e => { if (e.id === 23) Q.flag('bed'); });
  api.on('dimension', e => Q.flag('dimvisit_' + e.k));

  // Die Kapitel liegen in mods/abenteuer.js (Grundspiel) und mods/exnihilo/quests.js (Modpack).
});
