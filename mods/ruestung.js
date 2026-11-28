// Rüstung – Helm, Brustpanzer, Hose, Stiefel aus Leder, Eisen, Gold und Diamant.
// Rüstungsplätze im Inventar (E), Rüstungsanzeige über den Herzen, Rechtsklick mit Rüstung in der Hand zieht sie an.
Blockwelt.mod({ id: 'ruestung', name: 'Rüstung', version: '1.0', author: 'Blockwelt', description: 'Rüstung aus Leder, Eisen, Gold, Diamant' }, api => {
  const SLOTS = ['Helm', 'Brustpanzer', 'Hose', 'Stiefel'];
  const MATS = [
    ['leder', 'Leder', [150, 90, 50], [1, 3, 2, 1], 5, 'leder'],
    ['eisen', 'Eisen', [215, 215, 215], [2, 6, 5, 2], 15, 'eisenbarren'],
    ['gold', 'Gold', [250, 210, 60], [2, 5, 3, 1], 7, 'goldbarren'],
    ['diamant', 'Diamant', [90, 230, 220], [3, 8, 6, 3], 33, 'diamant']];
  const SHAPES = [ // Pixelformen auf 32×32
    [[6, 6], [26, 6], [26, 18], [22, 18], [22, 11], [10, 11], [10, 18], [6, 18]],
    [[4, 6], [11, 6], [13, 9], [19, 9], [21, 6], [28, 6], [28, 14], [24, 14], [24, 28], [8, 28], [8, 14], [4, 14]],
    [[7, 5], [25, 5], [25, 28], [19, 28], [17, 13], [15, 13], [13, 28], [7, 28]],
    [[6, 12], [13, 12], [13, 22], [15, 26], [15, 28], [4, 28], [4, 24], [6, 22], [19, 12], [26, 12], [26, 22], [28, 24], [28, 28], [17, 28], [17, 26], [19, 22]]];
  const ARM = {}; let id = 340;
  const PAT = [['XXX', 'X X'], ['X X', 'XXX', 'XXX'], ['XXX', 'X X', 'X X'], ['X X', 'X X']];
  for (const [mk, mn, col, pts, dur, mat] of MATS) SLOTS.forEach((sn, si) => {
    const nm = (mn === 'Leder' ? 'Leder' : mn) + (si === 0 ? 'helm' : si === 1 ? 'brustpanzer' : si === 2 ? 'hose' : 'stiefel');
    const shape = SHAPES[si];
    const it = api.itemDef({ id: id++, key: keyOf(nm), name: nm, stack: 1, extra: { armor: { slot: si, pts: pts[si] }, dur: [11, 16, 15, 13][si] * dur },
      icon: (g, d) => { if (si === 3) { d.poly(g, shape.slice(0, 8), col, true, 50 + si); d.poly(g, shape.slice(8), col, true, 51 + si); } else d.poly(g, shape, col, true, 50 + si); } });
    ARM[it] = { slot: si, pts: pts[si] }; api.recipe(PAT[si], { X: mat }, it);
    api.price(it, 0, Math.round(pts[si] * (mk === 'diamant' ? 40 : mk === 'gold' ? 12 : mk === 'eisen' ? 10 : 3)));
  });
  // ---------- Rüstungsplätze ----------
  const st = api.storage('ruestung'); const key = () => 'w' + api.world.seed;
  let worn = [null, null, null, null];
  api.on('worldStart', () => { worn = (st.get(key(), [null, null, null, null]) || []).map(s => s && IT[s.id] ? s : null); while (worn.length < 4) worn.push(null); hud(); });
  const persist = () => { st.set(key(), worn); hud(); };
  Blockwelt.armor = { get worn() { return worn; }, points() { return worn.reduce((a, s) => a + (s && ARM[s.id] ? ARM[s.id].pts : 0), 0); }, ARM };
  const _cont = cont; cont = function (c) { return c === 'arm' ? worn : _cont(c); };
  const _click = slotClick; slotClick = function (c, i, btn, shift) {
    if (c === 'arm') { const cur = cursor; if (cur && (!ARM[cur.id] || ARM[cur.id].slot !== i)) return; const old = worn[i]; worn[i] = cur || null; cursor = old || null; if (shift && worn[i] && !cur) { const s = worn[i]; worn[i] = null; cursor = null; if (addItem(s.id, 1, s.d, s.e)) { worn[i] = s; } } persist(); renderGui(); return; }
    if (c === 'inv' && shift && player.inv[i] && ARM[player.inv[i].id] && gui && gui.type === 'inv') { const s = player.inv[i], sl = ARM[s.id].slot; if (!worn[sl]) { worn[sl] = s; player.inv[i] = null; persist(); renderGui(); updHotbar(); return; } }
    return _click(c, i, btn, shift);
  };
  const _render = renderGui; renderGui = function () {
    _render(); if (!gui || gui.type !== 'inv') return; const p = document.querySelector('#gui .gp');
    if (!p || p.querySelector('.armcol')) return; const d = document.createElement('div'); d.className = 'armcol';
    d.innerHTML = '<h3>Rüstung · ' + Blockwelt.armor.points() + '</h3><div class="grid" style="grid-template-columns:46px;gap:4px">' + worn.map((s, i) => `<div class="slot" data-c="arm" data-i="${i}" title="${SLOTS[i]}">${s ? slotInner(s) : `<span style="opacity:.35;font-size:11px;color:#333">${SLOTS[i]}</span>`}</div>`).join('') + '</div>';
    const inner = document.createElement('div'); while (p.firstChild) inner.appendChild(p.firstChild); p.style.display = 'flex'; p.style.gap = '16px'; p.style.alignItems = 'flex-start'; p.append(d, inner);
  };
  // Rechtsklick mit Rüstung = anziehen
  api.on('useItem', () => { const s = held(); if (!s || !ARM[s.id]) return; const sl = ARM[s.id].slot; const old = worn[sl]; worn[sl] = s; player.inv[player.sel] = old; updHotbar(); heldUpdate(); persist(); api.sound('place', null, .6, 1.3, 'wool'); });
  // ---------- Schutz ----------
  api.on('playerDamage', ev => {
    if (ev.type === 'void' || ev.type === 'starve') return;
    let red = 0; if (ev.type === 'mob' || ev.type === 'other') red += Math.min(20, Blockwelt.armor.points()) * .04;
    const prot = worn.reduce((a, s) => a + ((s && s.e && s.e.schutz) || 0), 0); red += Math.min(.64, prot * .04);
    if (ev.type === 'fall') { const ff = (worn[3] && worn[3].e && worn[3].e.federfall) || 0; red += ff * .12; }
    if (ev.type === 'drown') { const at = (worn[0] && worn[0].e && worn[0].e.atmung) || 0; if (Math.random() < at / (at + 1)) { ev.n = 0; return; } }
    red = Math.min(.8, red); ev.n = Math.max(0, Math.round(ev.n * (1 - red) * 10) / 10); if (ev.n > 0 && ev.n < 1) ev.n = Math.random() < ev.n ? 1 : 0;
    if (ev.type === 'mob') { let broke = false; worn.forEach((s, i) => { if (!s) return; if (s.e && s.e.haltbarkeit && Math.random() > 1 / (s.e.haltbarkeit + 1)) return; s.d = (s.d ?? IT[s.id].dur) - 1; if (s.d <= 0) { worn[i] = null; broke = true; api.ui.toast(IT[s.id].name + ' ist zerbrochen!'); } }); persist(); if (broke) api.sound('break', null, .8, 1, 'stone'); }
  });
  // ---------- Anzeige über den Herzen ----------
  const ac = document.createElement('div'); ac.id = 'armorbar'; ac.style.cssText = 'display:flex;height:18px;align-self:flex-start;margin-bottom:-2px';
  const bottom = document.getElementById('bottom'); bottom.insertBefore(ac, bottom.firstChild);
  const icon = (fill) => { const c = document.createElement('canvas'); c.width = c.height = 9; const g = c.getContext('2d'); const p = ['XX.X.XX', 'XAAXAAX', 'XAAAAAX', '.XAAAX.', '.XAAAX.', '..XXX..']; p.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === '.') return; g.fillStyle = ch === 'X' ? '#222' : (fill === 0 || (fill === 1 && x > 3)) ? '#444' : '#ddd'; g.fillRect(x + 1, y + 1, 1, 1); })); return c.toDataURL(); };
  const IC = [icon(0), icon(1), icon(2)];
  function hud() { const p = Blockwelt.armor.points(); ac.innerHTML = p && player.gm !== 1 && player.gm !== 3 ? Array.from({ length: 10 }, (_, i) => `<img src="${IC[clamp(p - i * 2, 0, 2)]}" style="width:18px;height:18px;image-rendering:pixelated;margin-right:-2px">`).join('') : ''; }
  api.on('gamemode', hud);
  // Beim Tod fällt die Rüstung mit heraus
  api.on('death', e => { if (RULES.keepInventory) return; worn.forEach(s => s && spawnDrop(s.id, 1, e.pos.x, e.pos.y + 1, e.pos.z, s.d, s.e)); worn = [null, null, null, null]; persist(); });
});
