// ===================== Tastenbelegung & Einstellungsmenü (Taste „.“) =====================
// Alle Tasten laufen über KB. Mods melden ihre Tasten mit api.keybind(...) bzw. KB.add(...) an
// und erscheinen dann automatisch im Menü – dort kann man jede Taste frei umlegen.
const KB = (() => {
  const defs = [], byId = {}; let map = {}, names = null, pend = false;
  try { map = JSON.parse(localStorage.getItem('bw-keys') || '{}') || {}; } catch (e) { map = {}; }
  const save = () => { try { localStorage.setItem('bw-keys', JSON.stringify(map)); } catch (e) { } };
  const GROUPS = ['Bewegung', 'Aktionen', 'Oberfläche', 'Schnellleiste', 'Mods', 'Im Inventar'];
  function add(id, label, def, group = 'Mods', ctx = 'game') { if (byId[id]) { byId[id].label = label; return byId[id]; } const d = { id, label, def, group, ctx }; defs.push(d); byId[id] = d; if (!pend) { pend = true; setTimeout(() => { pend = false; refresh(); }, 0); } return d; }
  const code = id => { const d = byId[id]; if (!d) return null; return id in map ? map[id] : d.def; };
  const same = (a, b) => !!a && !!b && (a === b || (/^(Shift|Control|Alt|Meta)/.test(a) && a.replace(/(Left|Right)$/, '') === b.replace(/(Left|Right)$/, '')));
  const is = (e, id) => same(code(id), e.code || e);
  const down = id => { const c = code(id); if (!c) return false; if (/^(Shift|Control|Alt|Meta)/.test(c)) { const b = c.replace(/(Left|Right)$/, ''); return !!(keys[b + 'Left'] || keys[b + 'Right']); } return !!keys[c]; };
  const set = (id, c) => { if (c === byId[id].def) delete map[id]; else map[id] = c; save(); refresh(); };
  const reset = () => { map = {}; save(); refresh(); };
  const SPECIAL = { Space: 'Leertaste', ShiftLeft: 'Umschalt', ShiftRight: 'Umschalt', ControlLeft: 'Strg', ControlRight: 'Strg', AltLeft: 'Alt', AltRight: 'Alt Gr', Tab: 'Tab', Enter: 'Enter', Escape: 'Esc', Backspace: 'Rücktaste', CapsLock: 'Feststell', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', Backquote: '^', Period: '.', Comma: ',', Minus: '-', Slash: '-', IntlBackslash: '<', NumpadDivide: 'Num /', Delete: 'Entf', Insert: 'Einfg', Home: 'Pos1', End: 'Ende', PageUp: 'Bild ↑', PageDown: 'Bild ↓' };
  try { if (navigator.keyboard && navigator.keyboard.getLayoutMap) navigator.keyboard.getLayoutMap().then(m => { names = m; refresh(); }).catch(() => { }); } catch (e) { }
  function keyName(c) { if (!c) return '—'; if (SPECIAL[c]) return SPECIAL[c]; if (names && names.get(c)) return names.get(c).toUpperCase(); if (/^Key[A-Z]$/.test(c)) return c[3]; if (/^Digit\d$/.test(c)) return c[5]; if (/^Numpad/.test(c)) return 'Num ' + c.slice(6); return c; }
  const name = id => keyName(code(id));
  function conflicts(id) { const d = byId[id], c = code(id); if (!c) return []; return defs.filter(o => o !== d && same(code(o.id), c) && (o.ctx === d.ctx || o.ctx === 'all' || d.ctx === 'all')); }
  const listeners = []; function refresh() { for (const f of listeners) try { f(); } catch (e) { } }
  return { add, code, is, down, set, reset, keyName, name, conflicts, defs, byId, GROUPS, onChange: f => listeners.push(f) };
})();
window.KB = KB;
// ---------- Standardtasten ----------
KB.add('vor', 'Vorwärts (2× = Sprinten)', 'KeyW', 'Bewegung'); KB.add('zurueck', 'Rückwärts', 'KeyS', 'Bewegung');
KB.add('links', 'Links', 'KeyA', 'Bewegung'); KB.add('rechts', 'Rechts', 'KeyD', 'Bewegung');
KB.add('springen', 'Springen / Schwimmen / 2× Fliegen', 'Space', 'Bewegung'); KB.add('schleichen', 'Schleichen / Runter fliegen', 'ShiftLeft', 'Bewegung');
KB.add('sprinten', 'Sprinten an/aus', 'KeyR', 'Bewegung');
KB.add('inventar', 'Inventar & Handwerk', 'KeyE', 'Aktionen'); KB.add('wegwerfen', 'Gegenstand fallen lassen (Strg = Stapel)', 'KeyQ', 'Aktionen');
KB.add('kamera', 'Kamera: Ego / hinten / vorne', 'F5', 'Aktionen');
KB.add('chat', 'Chat öffnen', 'KeyT', 'Oberfläche'); KB.add('befehl', 'Befehl eingeben (/)', 'NumpadDivide', 'Oberfläche');
KB.add('spieler', 'Spielerliste (halten)', 'Tab', 'Oberfläche'); KB.add('debug', 'Debug-Infos', 'F3', 'Oberfläche');
KB.add('einstellungen', 'Einstellungen & Tasten', 'Period', 'Oberfläche', 'all');
for (let i = 1; i <= 9; i++) KB.add('slot' + i, 'Platz ' + i, 'Digit' + i, 'Schnellleiste');

// ---------- Einstellungsmenü ----------
let setOpen = false, setTab = 'tasten', setWait = null;
(() => {
  const css = document.createElement('style'); css.textContent = `
  #setm{position:fixed;inset:0;z-index:40;display:none;align-items:center;justify-content:center;background:rgba(10,8,5,.55)}
  #setm .sp{background:var(--wood);border:3px solid #000;box-shadow:inset 0 0 0 3px var(--wood2),0 10px 40px rgba(0,0,0,.6);width:min(760px,96vw);max-height:92vh;display:flex;flex-direction:column;color:#fff}
  #setm .sh{display:flex;align-items:center;gap:8px;padding:12px 16px 0}
  #setm .sh h2{margin:0 auto 0 0;font-size:24px;text-shadow:2px 2px 0 #000}
  #setm .tb{background:#5b4630;color:#fff;border:2px solid #000;padding:6px 12px;font-size:15px;cursor:pointer;box-shadow:inset 2px 2px 0 #8a6a46,inset -2px -2px 0 #3a2a1a}
  #setm .tb.on{background:#5f9a3a;box-shadow:inset 2px 2px 0 #8cc463,inset -2px -2px 0 #3d6a22}
  #setm .sb{overflow:auto;padding:10px 16px 16px}
  #setm h4{margin:12px 0 4px;color:#ffe27a;font-size:15px;text-shadow:1px 1px 0 #000}
  #setm .kr{display:grid;grid-template-columns:1fr 130px;gap:8px;align-items:center;padding:3px 6px;background:rgba(0,0,0,.18);margin-bottom:2px}
  #setm .kr.bad{background:rgba(170,30,20,.45)}
  #setm .kr small{display:block;color:#ffb0a0;font-size:12px}
  #setm .kb{background:#2a1d12;color:#fff;border:2px solid #000;padding:5px 6px;font-size:15px;cursor:pointer;text-align:center}
  #setm .kb.wait{background:#c9a227;color:#000}
  #setm .srow{display:grid;grid-template-columns:200px 1fr 50px;gap:10px;align-items:center;margin:8px 0}
  #setm .note{font-size:13px;opacity:.85;margin:6px 0}
  `; document.head.appendChild(css);
  const el = document.createElement('div'); el.id = 'setm'; el.innerHTML = '<div class="sp"><div class="sh"><h2>Einstellungen</h2><button class="tb" data-t="tasten">⌨ Tastenbelegung</button><button class="tb" data-t="allg">⚙ Allgemein</button><button class="tb" id="setX">✕</button></div><div class="sb" id="setB"></div></div>';
  document.body.appendChild(el);
  el.addEventListener('mousedown', e => { if (e.target === el) closeSettings(); });
  el.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { setTab = b.dataset.t; setWait = null; renderSettings(); });
  el.querySelector('#setX').onclick = () => closeSettings();
})();
function openSettings(tab) { if (tab) setTab = tab; setOpen = true; setWait = null; lmb = rmb = false; for (const k in keys) keys[k] = false; if (document.pointerLockElement) document.exitPointerLock(); $('setm').style.display = 'flex'; renderSettings(); }
function closeSettings() { if (!setOpen) return; setOpen = false; setWait = null; $('setm').style.display = 'none'; if (running && !gui && !chatOpen) lockPointer(); }
function renderSettings() {
  document.querySelectorAll('#setm [data-t]').forEach(b => b.classList.toggle('on', b.dataset.t === setTab));
  const B = $('setB'); let h = '';
  if (setTab === 'tasten') {
    h += '<div class="note">Klick auf eine Taste und drück dann die neue. <b>Esc</b> bricht ab, <b>Entf</b> entfernt die Belegung. Doppelt belegte Tasten sind rot markiert.</div>';
    for (const g of KB.GROUPS) { const L = KB.defs.filter(d => d.group === g); if (!L.length) continue; h += '<h4>' + g + '</h4>';
      for (const d of L) { const cf = KB.conflicts(d.id); h += '<div class="kr' + (cf.length ? ' bad' : '') + '"><div>' + esc(d.label) + (cf.length ? '<small>auch belegt: ' + cf.map(o => esc(o.label)).join(', ') + '</small>' : '') + '</div><button class="kb' + (setWait === d.id ? ' wait' : '') + '" data-k="' + d.id + '">' + (setWait === d.id ? 'Taste drücken …' : esc(KB.name(d.id))) + '</button></div>'; } }
    h += '<h4>Fest</h4><div class="note">Maus: Links abbauen/angreifen · Rechts bauen/benutzen · Mitte Block wählen (Kreativ) · Mausrad Platz wählen · Pfeiltasten umsehen · Esc Pause</div>';
    h += '<div style="margin-top:12px"><button class="tb" id="kReset">Alle Tasten zurücksetzen</button></div>';
  } else {
    const v = id => $(id) ? $(id).value : '';
    h += '<div class="srow"><label>Sichtweite</label><input type="range" min="2" max="8" data-s="sRd" value="' + v('sRd') + '"><output>' + v('sRd') + '</output></div>';
    h += '<div class="srow"><label>Lautstärke</label><input type="range" min="0" max="100" data-s="sVol" value="' + v('sVol') + '"><output>' + v('sVol') + '</output></div>';
    h += '<div class="srow"><label>Mausempfindlichkeit</label><input type="range" min="1" max="20" data-s="sSens" value="' + v('sSens') + '"><output>' + v('sSens') + '</output></div>';
    h += '<div class="srow"><label>Kamera</label><button class="tb" id="sCam">' + (['Ego-Sicht', '3rd Person hinten', '3rd Person vorne'][typeof CAMMODE === 'number' ? CAMMODE : 0] || 'Ego-Sicht') + '</button><span></span></div>';
    h += '<div class="note">Die Einstellungen werden in diesem Browser gespeichert.</div>';
  }
  B.innerHTML = h;
  B.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { setWait = setWait === b.dataset.k ? null : b.dataset.k; renderSettings(); });
  const r = $('kReset'); if (r) r.onclick = () => { if (r.dataset.c) { KB.reset(); renderSettings(); } else { r.dataset.c = 1; r.textContent = 'Wirklich? Nochmal klicken'; } };
  B.querySelectorAll('[data-s]').forEach(i => i.oninput = () => { const t = $(i.dataset.s); t.value = i.value; t.dispatchEvent(new Event('input')); i.nextElementSibling.textContent = i.value; });
  const c = $('sCam'); if (c) c.onclick = () => { if (typeof cycleCamera === 'function') cycleCamera(); renderSettings(); };
}
// Tastendruck im Menü (läuft vor allen anderen Tasten-Handlern)
addEventListener('keydown', e => {
  if (!setOpen) { if (KB.is(e, 'einstellungen') && !(e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) && !chatOpen) { e.preventDefault(); e.stopImmediatePropagation(); if (gui) closeGui(); openSettings(); } return; }
  e.preventDefault(); e.stopImmediatePropagation();
  if (setWait) { if (e.code === 'Escape') setWait = null; else { KB.set(setWait, e.code === 'Delete' ? null : e.code); setWait = null; } renderSettings(); return; }
  if (e.code === 'Escape' || KB.is(e, 'einstellungen')) closeSettings();
}, true);
addEventListener('keyup', e => { if (setOpen) e.stopImmediatePropagation(); }, true);
// Hilfetabelle im Hauptmenü aus der aktuellen Belegung erzeugen
function renderKeyHelp() { const k = document.querySelector('#menu .keys'); if (!k) return; const n = id => esc(KB.name(id));
  const rows = [[n('vor') + ' ' + n('links') + ' ' + n('zurueck') + ' ' + n('rechts'), 'Laufen (2× ' + n('vor') + ' = Sprinten)'], [n('springen'), 'Springen / Schwimmen · 2× Fliegen (Kreativ)'], [n('schleichen'), 'Schleichen'], ['Linksklick', 'Abbauen / Angreifen'], ['Rechtsklick', 'Bauen, Benutzen, Essen (halten), Bogen spannen'], [n('inventar'), 'Inventar &amp; Handwerk'], ['1–9 / Mausrad', 'Gegenstand wählen'], [n('wegwerfen'), 'Gegenstand fallen lassen'], [n('chat') + ' / Enter', 'Chat · <kbd>/</kbd> Befehl (Tab ergänzt)'], ['Mittelklick', 'Block auswählen (Kreativ)'], [n('spieler'), 'Spielerliste'], [n('debug'), 'Debug-Infos'], [n('kamera'), 'Kamera: Ego / 3rd Person hinten / vorne']];
  for (const d of KB.defs) if (d.group === 'Mods') rows.push([n(d.id), esc(d.label)]);
  rows.push([n('einstellungen'), '<b>Einstellungen &amp; Tastenbelegung</b>'], ['Esc', 'Pause']);
  k.innerHTML = rows.map(r => '<kbd>' + r[0] + '</kbd><span>' + r[1] + '</span>').join(''); }
KB.onChange(renderKeyHelp);

$('bSet').onclick = () => openSettings();
renderKeyHelp();
// Lautstärke und Mausempfindlichkeit merken
for (const id of ['sVol', 'sSens']) { const i = $(id); if (!i) continue; try { const v = localStorage.getItem('bw-' + id); if (v !== null) { i.value = v; i.dispatchEvent(new Event('input')); } } catch (e) { } i.addEventListener('input', () => { try { localStorage.setItem('bw-' + id, i.value); } catch (e) { } }); }
