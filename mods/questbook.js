// Questbuch – Taste B oder /quests. Kapitel mit Aufgaben und Belohnungen, auch wiederholbare Lieferaufträge.
// Andere Mods (z. B. das Modpack Ex Nihilo) fügen eigene Kapitel hinzu: Blockwelt.quests.chapter(id, titel, [aufgaben]).
// Aufgabe: { id, t, d, have:[[gegenstand,n]], flag:[name,n], level:n, take:true (Gegenstände werden abgegeben), repeat:true, r:[[gegenstand,n] | ['@',münzen] | ['xp',n]] }
Blockwelt.mod({ id: 'questbook', name: 'Questbuch', version: '1.0', author: 'Blockwelt', description: 'Aufgaben mit Belohnungen (B)' }, api => {
  const st = api.storage('quests'); let done = {}, flags = {}; const CH = []; let cur = null;
  const key = () => 'w' + api.world.seed; const persist = () => st.set(key(), { done, flags });
  api.on('worldStart', () => { const d = st.get(key(), {}); done = d.done || {}; flags = d.flags || {}; notified = {}; });
  const sid = k => { try { return api.item(k); } catch (e) { return 0; } }; const nm = k => IT[sid(k)] ? IT[sid(k)].name : k;
  const cnt = id => player.inv.reduce((a, s) => a + (s && s.id === id && !s.e ? s.n : 0), 0);
  function ok(q) {
    if (q.have && !q.have.every(([k, n]) => sid(k) && cnt(sid(k)) >= n)) return false;
    if (q.flag && (flags[q.flag[0]] || 0) < (q.flag[1] || 1)) return false;
    if (q.level && !(Blockwelt.xp && Blockwelt.xp.level >= q.level)) return false;
    if (q.check && !q.check()) return false; return true;
  }
  const isDone = q => !q.repeat && done[q.id];
  const Q = Blockwelt.quests = {
    chapter(id, title, list) { const c = CH.find(x => x.id === id); if (c) c.list = c.list.concat(list); else CH.push({ id, title, list }); if (!cur) cur = id; },
    flag(name, n = 1) { flags[name] = (flags[name] || 0) + n; persist(); },
    get flags() { return flags; }
  };
  function claim(q) {
    if (isDone(q) || !ok(q)) return;
    if (q.take && q.have) q.have.forEach(([k, n]) => { let left = n; const id = sid(k); for (let i = 0; i < 36 && left > 0; i++) { const s = player.inv[i]; if (s && s.id === id && !s.e) { const t = Math.min(left, s.n); s.n -= t; left -= t; if (!s.n) player.inv[i] = null; } } });
    done[q.id] = (done[q.id] || 0) + 1; persist();
    for (const [k, n] of q.r) { if (k === '@') { let l = n; while (l > 0) { const a = Math.min(500, l); ecoDo('earn', { amt: a }); l -= a; } } else if (k === 'xp') { if (Blockwelt.xp) Blockwelt.xp.add(n); } else api.give(k, n); }
    updHotbar(); api.ui.chat('★ Belohnung erhalten: ' + q.t, '#a6f08a'); api.sound('sleep', null, .5); notified[q.id] = 0; renderGui();
  }
  const rew = q => q.r.map(([k, n]) => k === '@' ? n.toLocaleString('de-DE') + ' Münzen' : k === 'xp' ? n + ' XP' : n + '× ' + nm(k)).join(', ');
  const prog = q => { const p = []; if (q.have) q.have.forEach(([k, n]) => p.push(Math.min(n, cnt(sid(k))) + '/' + n + ' ' + nm(k))); if (q.flag) p.push(Math.min(q.flag[1] || 1, flags[q.flag[0]] || 0) + '/' + (q.flag[1] || 1)); if (q.level) p.push('Level ' + (Blockwelt.xp ? Blockwelt.xp.level : 0) + '/' + q.level); return p.join(' · '); };
  let notified = {}, chk = 0;
  api.on('tick', dt => { chk -= dt; if (chk > 0) return; chk = 1.5; for (const c of CH) for (const q of c.list) { try { if (!isDone(q) && !notified[q.id] && ok(q)) { notified[q.id] = 1; api.ui.toast('Quest erfüllt: ' + q.t + ' – Taste B'); } } catch (e) { } } });
  api.ui.gui('quests', () => {
    const c = CH.find(x => x.id === cur) || CH[0]; if (!c) return { html: '<div class="gp panel">Keine Quests.</div>' };
    const n = c.list.filter(q => done[q.id]).length;
    return { html: `<div class="gp panel" style="width:min(760px,96vw)"><div class="jtabs" style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">${CH.map(x => `<button class="btn${x.id === c.id ? ' go' : ''}" data-act="qtab" data-c="${x.id}" style="width:auto;margin:0;padding:6px 14px;font-size:16px">${esc(x.title)}</button>`).join('')}</div>
      <h3>${esc(c.title)} · ${n}/${c.list.length}</h3><div class="xp" style="height:8px;margin-bottom:10px"><i style="width:${n / c.list.length * 100}%"></i></div>
      <div class="jobs">${c.list.map((q, i) => { let o = false; try { o = ok(q); } catch (e) { } const dn = isDone(q);
        return `<div class="job${dn ? ' on' : ''}"><div><b>${i + 1}. ${esc(q.t)}</b>${dn ? ' ✓' : ''}${q.repeat ? ' <span class="hint">(wiederholbar' + (done[q.id] ? ', ' + done[q.id] + '× erledigt' : '') + ')</span>' : ''}<br><span class="hint">${esc(q.d)}</span><br><span class="hint">${dn ? '' : esc(prog(q)) + ' · '}Belohnung: ${esc(rew(q))}${q.take ? ' · Gegenstände werden abgegeben' : ''}</span></div>${dn ? '' : `<button class="btn${o ? ' go' : ''}" data-act="qclaim" data-q="${q.id}" ${o ? '' : 'disabled style="opacity:.5"'}>${o ? 'Abholen' : 'Offen'}</button>`}</div>`; }).join('')}</div></div>` };
  }, { qclaim: el => { for (const c of CH) { const q = c.list.find(x => x.id === el.dataset.q); if (q) claim(q); } }, qtab: el => { cur = el.dataset.c; renderGui(); } });
  api.keybind('KeyB', () => { if (player.alive) openGui('quests'); }, 'Questbuch');
  api.command({ name: 'quests', aliases: ['questbuch', 'quest'], desc: 'Questbuch öffnen', cheat: false, run: () => setTimeout(() => openGui('quests'), 50) });
  // Zähler aus anderen Mods
  api.on('harvest', e => Q.flag('harvest_' + e.kind)); api.on('enchanted', () => Q.flag('enchanted'));
  // ---------- Kapitel „Dorf & Abenteuer“ (für alle Welten) ----------
  Q.chapter('dorf', 'Dorf & Abenteuer', [
    { id: 'd_hacke', t: 'Ab aufs Feld', d: 'Stelle eine Hacke her und mache Ackerboden.', have: [['holzhacke', 1]], r: [['weizensamen', 8]] },
    { id: 'd_weizen', t: 'Erste Ernte', d: 'Ernte 16 reifen Weizen.', flag: ['harvest_wheat', 16], r: [['knochen', 8], ['xp', 20]] },
    { id: 'd_brot', t: 'Bäckerei', d: 'Backe 8 Brote.', have: [['brot', 8]], r: [['@', 50]] },
    { id: 'd_zucker', t: 'Am Ufer', d: 'Sammle 16 Zuckerrohr (wächst neben Wasser).', have: [['zuckerrohr', 16]], r: [['papier', 6]] },
    { id: 'd_dorf', t: 'Dorfgründung', d: 'Liefere je 64 Karotten, Kartoffeln, Weizen und Zuckerrohr. Dafür bekommst du ein Dorfbewohner-Spawn-Ei.', have: [['karotte', 64], ['kartoffel', 64], ['weizen', 64], ['zuckerrohr', 64]], take: true, repeat: true, r: [['dorfbewohner_spawn_ei', 1], ['xp', 50]] },
    { id: 'd_beruf', t: 'Arbeit für alle', d: 'Gib einem Dorfbewohner einen Beruf (Arbeitsblock in die Nähe stellen).', flag: ['villagerJob', 1], r: [['smaragd', 5]] },
    { id: 'd_handel', t: 'Händler', d: 'Handle 20-mal mit Dorfbewohnern.', flag: ['trade', 20], r: [['@', 200], ['smaragd', 5]] },
    { id: 'd_meister', t: 'Meisterhaft', d: 'Bringe einen Dorfbewohner auf die Stufe Meister.', flag: ['villagerMaster', 1], r: [['diamant', 3], ['xp', 100]] },
    { id: 'd_level', t: 'Erfahren', d: 'Erreiche Spielerlevel 10.', level: 10, r: [['lapislazuli', 6]] },
    { id: 'd_tisch', t: 'Magie', d: 'Baue einen Verzauberungstisch.', have: [['verzauberungstisch', 1]], r: [['buch', 3]] },
    { id: 'd_ench', t: 'Verzaubert', d: 'Verzaubere einen Gegenstand.', flag: ['enchanted', 1], r: [['xp', 60]] },
    { id: 'd_ruestung', t: 'Gut geschützt', d: 'Besitze einen Diamantbrustpanzer.', have: [['diamantbrustpanzer', 1]], r: [['@', 500]] }
  ]);
});
