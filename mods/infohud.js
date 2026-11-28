// Info-HUD – Koordinaten, Himmelsrichtung, Uhrzeit und FPS kompakt oben links. Taste H.
Blockwelt.mod({ id: 'infohud', name: 'Info-HUD', version: '1.0', author: 'Blockwelt', description: 'Koordinaten, Richtung, Uhrzeit, FPS (H)' }, api => {
  const st = api.storage('infohud'); let on = st.get('on', true);
  const el = api.ui.hud('infohud', 'left:10px;top:10px;font-size:15px;line-height:1.35;color:#fff;text-shadow:1px 1px 0 #000;background:rgba(0,0,0,.32);padding:5px 9px;border-radius:4px;white-space:pre');
  let frames = 0, acc = 0, fps = 0, t = 0;
  const dir = y => ['Norden', 'Nordwesten', 'Westen', 'Südwesten', 'Süden', 'Südosten', 'Osten', 'Nordosten'][((Math.round(y / (Math.PI / 4)) % 8) + 8) % 8];
  api.on('tick', dt => {
    frames++; acc += dt; if (acc >= 1) { fps = frames; frames = 0; acc = 0; } t -= dt; el.style.display = on ? 'block' : 'none'; if (!on || t > 0) return; t = .2;
    const p = api.player.p; el.textContent = `X ${(typeof relX === 'function' ? relX(p.x) : p.x).toFixed(0)}  Y ${p.y.toFixed(0)}  Z ${p.z.toFixed(0)}\n${dir(api.player.yaw)} · ${clockStr()} · ${fps} FPS`;
  });
  api.keybind('KeyH', () => { on = !on; st.set('on', on); }, 'Info-HUD an/aus');
});
