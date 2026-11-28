// Rezeptbuch (wie JEI) – im Inventar mit der Maus über einen Gegenstand fahren:
//   R = Rezept (wie stellt man es her?)   U = Verwendung (wofür braucht man es?)
// J öffnet das Rezeptbuch mit Suche. /rezept <gegenstand>
// Andere Mods können eigene Rezeptarten eintragen: Blockwelt.recipes.push({ type, station, in:[[id,n]], out:[[id,n,chance]], note })
Blockwelt.mod({ id: 'jei', name: 'Rezeptbuch (JEI)', version: '1.0', author: 'Blockwelt', description: 'R = Rezept, U = Verwendung, J = Rezeptbuch' }, api => {
  let hover = 0, view = null, search = '';
  const nm = id => IT[id] ? IT[id].name : '?';
  const showC = c => c !== undefined && (Array.isArray(c) || c < 1);
  const ic = (id, n, chance, cls) => IT[id] ? `<span class="ji${cls ? ' ' + cls : ''}" data-jid="${id}" title="${esc(nm(id))}${showC(chance) ? ' – ' + fmtP(chance) : ''}"><img src="${ICONURL[id]}" alt="">${n > 1 ? `<b>${n}</b>` : ''}${showC(chance) ? `<i>${Array.isArray(chance) ? Math.round(chance[1] * 100) + '%' : fmtP(chance)}</i>` : ''}</span>` : '';
  const fmtP = c => Array.isArray(c) ? (c[0] === c[1] ? fmtP(c[0]) : Math.round(c[0] * 1000) / 10 + '–' + Math.round(c[1] * 1000) / 10 + ' %') : (Math.round(c * 1000) / 10).toLocaleString('de-DE') + ' %';
  const css = document.createElement('style'); css.textContent = `
    .jei{display:flex;gap:14px;width:min(980px,96vw);max-height:86vh}.jei .left{width:260px;flex:none;display:flex;flex-direction:column;gap:6px}
    .jlist{display:grid;grid-template-columns:repeat(6,38px);gap:3px;overflow:auto;background:#8b8b8b;padding:5px;flex:1;min-height:200px}
    .jlist .ji{width:38px;height:38px;background:#6d6d6d}.right{flex:1;overflow:auto;min-width:0}
    .ji{position:relative;display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;background:#8b8b8b;box-shadow:inset 2px 2px 0 #373737,inset -2px -2px 0 #fff;cursor:pointer;vertical-align:middle}
    .ji:hover{outline:2px solid #fff}.ji img{width:30px;height:30px;image-rendering:pixelated;pointer-events:none}.ji b{position:absolute;right:2px;bottom:0;color:#fff;text-shadow:1px 1px 0 #333;font-size:13px;pointer-events:none}
    .ji i{position:absolute;left:1px;top:0;font-size:10px;font-style:normal;color:#ffe27a;text-shadow:1px 1px 0 #000;pointer-events:none}
    .jcard{background:#b4b4b4;padding:8px 10px;margin-bottom:8px;display:flex;align-items:center;gap:12px;flex-wrap:wrap}.jcard h4{margin:0 0 4px;font-size:14px;width:100%;display:flex;gap:6px;align-items:center}
    .jgrid{display:grid;gap:2px}.jgrid .e{width:40px;height:40px;background:#8b8b8b;box-shadow:inset 2px 2px 0 #373737,inset -2px -2px 0 #fff}
    .jarrow{font-size:26px;color:#555}.jtabs{display:flex;gap:6px;margin-bottom:8px;align-items:center}.jtabs .btn{width:auto;margin:0;padding:6px 14px;font-size:16px}.jtabs .btn.on{background:#5f9a3a}
    .jhead{display:flex;align-items:center;gap:10px;margin-bottom:8px}.jhead h3{margin:0}.jflow{display:flex;gap:4px;flex-wrap:wrap;align-items:center}`;
  document.head.appendChild(css);

  // ---- Rezeptquellen sammeln ----
  function extras() {
    const L = (api.recipes || []).slice();
    for (const k in IT) { const it = IT[k]; if (it && it.smelt) L.push({ type: 'Ofen', station: 16, in: [[+k, 1]], out: [[it.smelt, 1]], note: '5 Sekunden' }); }
    for (const b of BD) { if (!b || !b.id || b.id === 25) continue; if (typeof b.drop === 'number' && b.drop && b.drop !== b.id && IT[b.drop]) L.push({ type: 'Abbauen', station: b.id, in: [[b.id, 1]], out: [[b.drop, b.dropN || 1]], note: b.tier ? 'braucht Spitzhacke (Stufe ' + b.tier + ')' : '' }); }
    L.push({ type: 'Abbauen', station: 9, in: [[9, 1]], out: [[143, 1, .07], [42, 1, .12], [100, 1, .05]] }, { type: 'Abbauen', station: 12, in: [[12, 1]], out: [[43, 1, .12], [100, 1, .05]] }, { type: 'Abbauen', station: 6, in: [[6, 1]], out: [[105, 1, .15], [6, 1, .85]] });
    const MN = { zombie: 'Zombie', skeleton: 'Skelett', pig: 'Schwein', cow: 'Kuh', sheep: 'Schaf', chicken: 'Huhn' };
    for (const t in MOBT) L.push({ type: 'Kreatur: ' + MN[t], station: MOBT[t].drops[0][0], in: [], out: MOBT[t].drops.map(([id, a, b, ch]) => [id, b, ch !== undefined ? ch : (a > 0 ? 1 : .5)]), note: 'beim Besiegen' });
    for (const L8 of [1, GENMAX]) { const w = genWeights(L8), tot = w.reduce((a, b) => a + b[1], 0); L.push({ type: 'Erzgenerator Stufe ' + L8, station: 41, in: [], out: w.filter(x => x[1] > 0).map(([id, v]) => [id, 1, v / tot]), note: 'alle ' + genInterval(L8).toFixed(1) + ' s' }); }
    return L;
  }
  function craftCard(r) {
    const w = r.p[0].length, h = r.p.length; let cells = '';
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const ch = r.p[y][x]; if (ch === ' ') { cells += '<span class="e"></span>'; continue; } const ids = r.k[ch]; cells += ic(ids[0], 1).replace('title="', `title="${ids.length > 1 ? 'eins von: ' + ids.map(nm).join(', ') + ' · ' : ''}`); }
    return `<div class="jcard"><h4>${w > 2 || h > 2 ? 'Werkbank (3×3)' : 'Handwerk (2×2, geht auch in der Werkbank)'}</h4><div class="jgrid" style="grid-template-columns:repeat(${w},40px)">${cells}</div><span class="jarrow">➜</span>${ic(r.out, r.n)}</div>`;
  }
  function extraCard(e) { return `<div class="jcard"><h4>${e.station && IT[e.station] ? `<img src="${ICONURL[e.station]}" style="width:20px;image-rendering:pixelated" alt="">` : ''}${esc(e.type)}${e.note ? ' · <span class="hint" style="margin:0">' + esc(e.note) + '</span>' : ''}</h4><div class="jflow">${e.in.map(([id, n]) => ic(id, n)).join('')}</div>${e.in.length ? '<span class="jarrow">➜</span>' : ''}<div class="jflow">${e.out.map(([id, n, c]) => ic(id, n, c)).join('')}</div></div>`; }
  function infoCard(id) {
    const it = IT[id]; const p = [];
    if (it.food) p.push('Nahrung: +' + it.food + ' Hunger'); if (it.fuel) p.push('Brennstoff: ' + it.fuel + ' s (' + Math.round(it.fuel / 5 * 10) / 10 + ' Gegenstände)');
    if (it.tool && it.tool.type !== 'bow') p.push('Werkzeug: Schaden ' + it.tool.dmg + ', Haltbarkeit ' + it.tool.dur); if (PR[id]) p.push('Shop: ' + (PR[id][0] ? 'kaufen ' + fmt(PR[id][0]) : 'nicht kaufbar') + ' · verkaufen ' + fmt(PR[id][1]));
    if (it.block && BD[it.block]) { const b = BD[it.block]; p.push('Block · Härte ' + (b.hard === Infinity ? 'unzerstörbar' : b.hard) + (b.tool ? ' · Werkzeug: ' + { pick: 'Spitzhacke', axe: 'Axt', shovel: 'Schaufel' }[b.tool] : '')); }
    return p.length ? `<div class="jcard"><h4>Infos</h4><span>${p.map(esc).join('<br>')}</span></div>` : '';
  }
  function show(id, mode) {
    if (!IT[id]) return; const prev = gui && gui.type !== 'jei' ? gui : (view && view.prev); view = { id, mode, prev, hist: view && gui && gui.type === 'jei' ? view.hist.concat([[view.id, view.mode]]) : [] };
    if (!gui) { lmb = rmb = false; if (document.pointerLockElement) document.exitPointerLock(); $('gui').style.display = 'flex'; }
    gui = { type: 'jei', prev: view.prev }; renderGui();
  }
  function body() {
    const id = view.id, R = view.mode === 'R'; let cards = [];
    if (R) { cards = RC.filter(r => r.out === id).map(craftCard).concat(extras().filter(e => e.out.some(o => o[0] === id)).map(extraCard)); }
    else { cards = RC.filter(r => Object.values(r.k).some(a => a.includes(id))).map(craftCard).concat(extras().filter(e => e.in.some(o => o[0] === id) || (e.station === id && e.type !== 'Abbauen')).map(extraCard)); }
    return `<div class="jhead">${ic(id, 1)}<h3>${esc(nm(id))}</h3></div>
      <div class="jtabs"><button class="btn${R ? ' on' : ''}" data-act="jeiR">R · Herstellung</button><button class="btn${R ? '' : ' on'}" data-act="jeiU">U · Verwendung</button>${view.hist.length ? '<button class="btn" data-act="jeiBack">← Zurück</button>' : ''}${view.prev ? '<button class="btn" data-act="jeiClose">Schließen</button>' : ''}</div>
      ${cards.length ? cards.join('') : `<p class="hint">${R ? 'Dafür gibt es kein Rezept – man findet es in der Welt.' : 'Wird für nichts weiter verwendet.'}</p>`}${infoCard(id)}`;
  }
  api.ui.gui('jei', () => {
    const ids = Object.keys(IT).map(Number).filter(i => IT[i] && IT[i].name.toLowerCase().includes(search.toLowerCase()));
    return { html: `<div class="gp panel jei"><div class="left"><h3>Rezeptbuch</h3><input id="jeis" class="tin" placeholder="Suchen …" value="${esc(search)}"><div class="jlist">${ids.map(i => ic(i, 1)).join('')}</div><p class="hint" style="margin:0">Linksklick = Rezept · Rechtsklick = Verwendung</p></div>
      <div class="right">${view && IT[view.id] ? body() : '<p class="hint">Wähle links einen Gegenstand.</p>'}</div></div>` };
  }, {
    jeiR: () => { view.mode = 'R'; renderGui(); }, jeiU: () => { view.mode = 'U'; renderGui(); },
    jeiBack: () => { const [i, m] = view.hist.pop(); view.id = i; view.mode = m; renderGui(); },
    jeiClose: () => { const p = view.prev; view = null; if (p) { gui = p; renderGui(); } else closeGui(); }
  });
  // Klicks auf Symbole im Rezeptbuch
  $('gui').addEventListener('mousedown', e => { const j = e.target.closest('[data-jid]'); if (!j || !gui || gui.type !== 'jei') return; e.stopPropagation(); e.preventDefault(); const id = +j.dataset.jid; if (view && view.id !== id) view.hist.push([view.id, view.mode]); view = Object.assign(view || { hist: [] }, { id, mode: e.button === 2 ? 'U' : 'R' }); renderGui(); }, true);
  $('gui').addEventListener('input', e => { if (e.target.id !== 'jeis') return; search = e.target.value; const pos = e.target.selectionStart; renderGui(); const i = $('jeis'); if (i) { i.focus(); i.setSelectionRange(pos, pos); } });
  // Welcher Gegenstand ist unter der Maus?
  $('gui').addEventListener('mousemove', e => {
    const t = e.target; let id = 0, el;
    if ((el = t.closest('[data-jid]'))) id = +el.dataset.jid;
    else if ((el = t.closest('.slot[data-c]'))) { if (el.dataset.c === 'out') { const [g, w] = craftGrid(); const r = matchRecipe(g, w); id = r ? r.out : 0; } else { const a = cont(el.dataset.c); const s = a && a[+el.dataset.i]; id = s ? s.id : 0; } }
    else if ((el = t.closest('.rc[data-r]'))) id = RC[+el.dataset.r].out;
    else if ((el = t.closest('[data-id]'))) id = +el.dataset.id;
    hover = id;
  });
  KB.add('jei:buch', 'Rezeptbuch öffnen', 'KeyJ', 'Mods'); KB.add('jei:rezept', 'Rezept des Gegenstands unter der Maus', 'KeyR', 'Im Inventar', 'gui'); KB.add('jei:verwendung', 'Verwendungen des Gegenstands unter der Maus', 'KeyU', 'Im Inventar', 'gui');
  addEventListener('keydown', e => {
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if (gui && (KB.is(e, 'jei:rezept') || KB.is(e, 'jei:verwendung')) && hover) { e.preventDefault(); show(hover, KB.is(e, 'jei:rezept') ? 'R' : 'U'); }
    else if (KB.is(e, 'jei:buch') && running && !chatOpen && player.alive) { if (gui && gui.type === 'jei') { view = null; closeGui(); } else if (!gui) { view = null; search = ''; show(held() ? held().id : 1, 'R'); } }
    else if (e.code === 'Escape' && gui && gui.type === 'jei' && view && view.prev) { e.stopImmediatePropagation(); }
  });
  api.command({ name: 'rezept', aliases: ['recipe', 'jei'], usage: '<gegenstand>', desc: 'Rezept im Rezeptbuch anzeigen', cheat: false, complete: () => itemKeys(), run(a) { const id = a[0] ? itemArg(a.join('_')) : (held() ? held().id : 1); closeChatSoon(() => show(id, 'R')); } });
  function closeChatSoon(f) { setTimeout(f, 50); }
});
