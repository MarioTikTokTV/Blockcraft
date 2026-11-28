// Minimap – Karte von oben rechts oben. Taste K: an/aus, Taste N: Zoom.
Blockwelt.mod({ id: 'minimap', name: 'Minimap', version: '1.0', author: 'Blockwelt', description: 'Karte oben rechts mit Koordinaten, Lichtlevel und Mitspielern (M, N)' }, api => {
  const st = api.storage('minimap'); let on = st.get('on', true), zoom = st.get('zoom', 2);
  const wrap = api.ui.hud('minimap', 'right:12px;top:44px;width:164px;height:164px;border:3px solid #000;box-shadow:inset 0 0 0 2px #6b4a2b;background:#111;image-rendering:pixelated;border-radius:6px;overflow:hidden');
  const cv = document.createElement('canvas'); cv.width = cv.height = 80; cv.style.cssText = 'width:100%;height:100%;image-rendering:pixelated'; wrap.appendChild(cv);
  const g = cv.getContext('2d'); const col = {}; let t = 0;
  const info = api.ui.hud('minimapInfo', 'right:12px;top:214px;width:164px;font-size:14px;line-height:1.35;color:#fff;text-shadow:1px 1px 0 #000;background:rgba(0,0,0,.45);padding:3px 7px;border-radius:4px;white-space:pre');
  const plist = api.ui.hud('minimapPlayers', 'right:12px;top:276px;width:164px;font-size:13px;line-height:1.3;color:#fff;text-shadow:1px 1px 0 #000;white-space:pre');
  const PCOL = ['#40c0ff', '#ff7ad9', '#ffd040', '#7dff6a', '#ff8a40', '#b48cff', '#40ffe0', '#ff5050'];
  const pcol = n => { let hh = 0; for (const c of n) hh = (hh * 31 + c.charCodeAt(0)) | 0; return PCOL[Math.abs(hh) % PCOL.length]; };
  const colorOf = id => { if (col[id]) return col[id]; const b = api.blocks[id]; const c = b && b.tex ? tileAvg[b.tex[3]] : [0, 0, 0]; return col[id] = `rgb(${c[0] * 255 | 0},${c[1] * 255 | 0},${c[2] * 255 | 0})`; };
  function draw() {
    const p = api.player.p, R = 40 * zoom / 2 | 0; const cx = Math.floor(p.x), cz = Math.floor(p.z); g.fillStyle = '#0b0b10'; g.fillRect(0, 0, 80, 80); const s = 80 / (R * 2); const nether = typeof dimKind === 'function' && dimKind(p.x) !== 'overworld';
    for (let dz = -R; dz < R; dz += 1) for (let dx = -R; dx < R; dx += 1) { const x = cx + dx, z = cz + dz; let y; if (nether) { y = Math.floor(p.y) + 2; while (y > 0 && !api.world.get(x, y, z)) y--; } else y = api.world.top(x, z); if (y <= 0) continue; const id = api.world.get(x, y, z); if (!id) continue; g.fillStyle = colorOf(id); g.globalAlpha = .55 + Math.min(.45, (y - 20) / 60); g.fillRect((dx + R) * s, (dz + R) * s, s + .5, s + .5); }
    g.globalAlpha = 1;
    for (const m of mobs) { const dx = m.p.x - p.x, dz = m.p.z - p.z; if (Math.abs(dx) > R || Math.abs(dz) > R) continue; g.fillStyle = m.C.hostile ? '#ff4040' : '#ffffff'; g.fillRect((dx + R) * s - 1, (dz + R) * s - 1, 2, 2); }
    const others = []; for (const id in api.net.players) { const q = api.net.players[id]; if (q.n === myName() || q.gm === 3) continue; const dx = q.p[0] - p.x, dz = q.p[2] - p.z; others.push([q.n, Math.round(Math.hypot(dx, dz))]);
      const px = clamp((dx + R) * s, 3, 77), pz = clamp((dz + R) * s, 3, 77); const out = Math.abs(dx) > R || Math.abs(dz) > R;
      g.save(); g.translate(px, pz); g.rotate(-q.p[3]); g.fillStyle = '#000'; g.beginPath(); g.moveTo(0, -5); g.lineTo(4, 4); g.lineTo(-4, 4); g.closePath(); g.fill(); g.fillStyle = pcol(q.n); g.globalAlpha = out ? .6 : 1; g.beginPath(); g.moveTo(0, -3.8); g.lineTo(2.8, 3); g.lineTo(-2.8, 3); g.closePath(); g.fill(); g.restore(); g.globalAlpha = 1;
      g.font = 'bold 6px Arial,sans-serif'; g.fillStyle = '#000'; g.fillText(q.n.slice(0, 6), px + 4, pz - 2); g.fillStyle = pcol(q.n); g.fillText(q.n.slice(0, 6), px + 3.5, pz - 2.5); }
    plist.innerHTML = others.map(([n, d]) => `<span style="color:${pcol(n)}">▲</span> ${esc(n)} · ${d} m`).join('\n');
    g.save(); g.translate(40, 40); g.rotate(-api.player.yaw); g.fillStyle = '#ffe040'; g.beginPath(); g.moveTo(0, -5); g.lineTo(3.5, 4); g.lineTo(-3.5, 4); g.closePath(); g.fill(); g.restore();
    g.fillStyle = '#fff'; g.font = '8px Arial,sans-serif'; g.fillText('N', 37, 8);
  }
  api.on('tick', dt => { const vis = on && api.player.gm !== 3; wrap.style.display = info.style.display = plist.style.display = vis ? 'block' : 'none'; if (!on) return; t -= dt; if (t < 0) { t = .25; draw();
    const p = api.player.p, bx = Math.floor(p.x), by = Math.floor(p.y + .1), bz = Math.floor(p.z); info.textContent = (typeof dimKind === 'function' && dimKind(bx) !== 'overworld' ? dimName(bx) + '\n' : '') + `X ${typeof relX === 'function' ? relX(bx) : bx}  Y ${by}  Z ${bz}\nLicht ${lightAt(bx, by, bz)}${lightAt(bx, by, bz) <= RULES.spawnLightLevel ? ' ⚠ Monster' : ''}\nBlock ${blockLight(bx, by, bz)} · Himmel ${skyLight(bx, by, bz)}`; info.style.color = lightAt(bx, by, bz) <= RULES.spawnLightLevel ? '#ff9a8a' : '#fff'; } });
  api.keybind('KeyK', () => { on = !on; st.set('on', on); }, 'Minimap an/aus');
  api.keybind('KeyN', () => { zoom = zoom >= 4 ? 1 : zoom * 2; st.set('zoom', zoom); api.ui.toast('Minimap-Zoom ' + zoom + '×'); }, 'Minimap-Zoom');
});
