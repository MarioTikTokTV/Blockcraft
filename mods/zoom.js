// Zoom – Taste C gedrückt halten, um heranzuzoomen (wie ein Fernglas).
Blockwelt.mod({ id: 'zoom', name: 'Zoom', version: '1.0', author: 'Blockwelt', description: 'C gedrückt halten zum Zoomen' }, api => {
  let held = false;
  api.on('key', e => { if (e.code === 'KeyC') { held = true; return false; } });
  addEventListener('keyup', e => { if (e.code === 'KeyC') held = false; });
  addEventListener('blur', () => held = false);
  api.on('tick', () => { FOV_OVERRIDE = held && !chatOpen ? 18 : null; });
});
