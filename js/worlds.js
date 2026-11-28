// ===================== Mehrere Welten (Weltenliste im Hauptmenü) =====================
function worldList() { let L = null; try { L = JSON.parse(localStorage.getItem('bw-worlds') || 'null'); } catch (e) { }
  if (!Array.isArray(L)) { L = []; try { const old = localStorage.getItem('blockwelt-save-1'); if (old) { const d = JSON.parse(old); L.push({ id: 'w1', name: 'Meine Welt', created: Date.now(), last: Date.now(), wtype: d.wtype || 'normal', pack: d.pack || '' }); } } catch (e) { } worldSaveList(L); }
  return L; }
function worldSaveList(L) { try { localStorage.setItem('bw-worlds', JSON.stringify(L)); } catch (e) { } }
function worldAdd(id, name) { const L = worldList(); if (!L.some(w => w.id === id)) L.push({ id, name, created: Date.now(), last: Date.now(), wtype: '', pack: '' }); worldSaveList(L); }
function worldTouch(o) { const L = worldList(); let w = L.find(w => w.id === WID); if (!w) { w = { id: WID, name: 'Welt ' + (L.length + 1), created: Date.now() }; L.push(w); }
  const was = w.wtype; w.last = Date.now(); w.wtype = o.wtype; w.pack = o.pack || ''; w.gm = player.gm; w.play = typeof PLAY !== 'undefined' && PLAY ? (PLAY.t || PLAY.total || 0) : w.play; worldSaveList(L); if (!was) renderWorlds(); }
function worldSwitch(id) { if (id === WID) { $('bPlay').click(); return; } if (NET.active) NET.leave(); if (started) saveGame(); try { localStorage.setItem('bw-cur', id); } catch (e) { } $('loading').textContent = 'Welt wird geladen …'; $('loading').style.display = 'flex'; location.reload(); }
function worldDelete(id) { const L = worldList().filter(w => w.id !== id); worldSaveList(L); try { localStorage.removeItem(skeyOf(id)); } catch (e) { }
  if (id === WID) { const nx = L[0]; try { if (nx) localStorage.setItem('bw-cur', nx.id); else localStorage.removeItem('bw-cur'); } catch (e) { } location.reload(); return; } renderWorlds(); }
function renderWorlds() { const el = $('worldList'); if (!el) return; const L = worldList().slice().sort((a, b) => (b.last || 0) - (a.last || 0));
  if (!L.length) { el.innerHTML = '<p class="hint">Noch keine Welt gespeichert.</p>'; return; }
  const packName = p => p ? ((window.Blockwelt && Blockwelt.packs && Blockwelt.packs[p] && Blockwelt.packs[p].name) || p) : 'Vanilla';
  const when = t => { if (!t) return ''; const d = new Date(t); return d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' }) + ' ' + d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }); };
  el.innerHTML = '<h3 style="margin:10px 0 4px">Deine Welten</h3>' + L.map(w => `<div class="wrow${w.id === WID ? ' cur' : ''}" data-w="${w.id}"><div class="wn"><b>${esc(w.name)}</b>${w.id === WID ? ' <span class="wtag">aktuell</span>' : ''}<small>${w.wtype === 'sky' ? 'Skyblock' : w.wtype ? 'Normale Welt' : 'neu'} · ${esc(packName(w.pack))}${w.last ? ' · zuletzt ' + when(w.last) : ''}</small></div><button class="mini" data-a="go">${w.id === WID ? '▶ Weiter' : '▶ Laden'}</button><button class="mini" data-a="ren" title="Umbenennen">✎</button><button class="mini" data-a="del" title="Löschen">🗑</button></div>`).join('');
  el.querySelectorAll('.wrow').forEach(r => { const id = r.dataset.w;
    r.querySelector('[data-a=go]').onclick = () => worldSwitch(id);
    r.querySelector('[data-a=ren]').onclick = () => { const w = worldList().find(x => x.id === id); const n = prompt('Neuer Name für die Welt:', w ? w.name : ''); if (n && n.trim()) { const L2 = worldList(); const x = L2.find(x => x.id === id); if (x) x.name = n.trim().slice(0, 40); worldSaveList(L2); renderWorlds(); } };
    const del = r.querySelector('[data-a=del]'); del.onclick = () => { if (del.dataset.c) worldDelete(id); else { del.dataset.c = 1; del.textContent = 'Wirklich löschen?'; setTimeout(() => { if (del.isConnected) { delete del.dataset.c; del.textContent = '🗑'; } }, 4000); } }; }); }
(() => { const css = document.createElement('style'); css.textContent = `#worldList .wrow{display:grid;grid-template-columns:1fr auto auto auto;gap:6px;align-items:center;padding:5px 8px;margin:3px 0;background:rgba(0,0,0,.25);border:2px solid transparent}
  #worldList .wrow.cur{border-color:#5f9a3a}#worldList .wn small{display:block;opacity:.75;font-size:12px}#worldList .wtag{background:#5f9a3a;color:#fff;font-size:11px;padding:1px 5px}#worldList .mini{white-space:nowrap}`; document.head.appendChild(css); })();
worldList(); setTimeout(renderWorlds, 0);
