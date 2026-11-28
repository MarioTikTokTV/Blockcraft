// ===================== Handysteuerung (Touch) =====================
// Links: Joystick zum Laufen. Rechts: Wischen zum Umsehen, kurz tippen = benutzen/setzen, lange drücken = abbauen.
// Knöpfe: Springen, Schleichen, Sprinten, Abbauen, Setzen, Inventar, Chat, Questbuch, Menü. Hotbar antippen = Slot wählen.
const TOUCH = (('ontouchstart' in window) || navigator.maxTouchPoints > 0) && matchMedia('(pointer:coarse)').matches || /[?&]touch=1/.test(location.search);
if (TOUCH) (() => {
  document.body.classList.add('touch');
  const vp = document.querySelector('meta[name=viewport]'); if (vp) vp.content = 'width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover';
  if (!localStorage.getItem('bw-rd')) { RD = 3; try { $('sRd').value = 3; $('oRd').textContent = 3; } catch (e) { } }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1));
  const css = document.createElement('style'); css.textContent = `
  body.touch{touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
  #tui{position:fixed;inset:0;z-index:30;pointer-events:none;display:none}
  #tui.on{display:block}
  #tui .look{position:absolute;right:0;top:0;width:60%;height:100%;pointer-events:auto}
  #tui .stick{position:absolute;left:calc(18px + env(safe-area-inset-left));bottom:calc(18px + env(safe-area-inset-bottom));width:132px;height:132px;border-radius:50%;background:rgba(255,255,255,.1);border:2px solid rgba(255,255,255,.35);pointer-events:auto}
  #tui .knob{position:absolute;left:41px;top:41px;width:50px;height:50px;border-radius:50%;background:rgba(255,255,255,.45);border:2px solid rgba(0,0,0,.4)}
  #tui .b{position:absolute;pointer-events:auto;width:60px;height:60px;border-radius:14px;background:rgba(20,20,20,.45);border:2px solid rgba(255,255,255,.45);color:#fff;font:600 13px/1.1 Arial,sans-serif;display:flex;align-items:center;justify-content:center;text-align:center;text-shadow:1px 1px 0 #000}
  #tui .b.act{background:rgba(255,220,120,.45)}
  #tui .b.big{width:74px;height:74px;border-radius:50%;font-size:22px}
  #tui .top{position:absolute;top:calc(6px + env(safe-area-inset-top));left:calc(8px + env(safe-area-inset-left));display:flex;gap:8px;pointer-events:auto}
  #tui .top .b{position:static;width:auto;min-width:40px;height:34px;padding:0 8px;border-radius:9px;font-size:12px}
  #tclose{position:fixed;right:12px;top:calc(10px + env(safe-area-inset-top));z-index:60;display:none;width:48px;height:48px;border-radius:50%;background:#b33;color:#fff;border:3px solid #000;font:700 22px Arial;align-items:center;justify-content:center}
  body.touch #hotbar .slot{touch-action:manipulation}
  body.touch #bottom{bottom:calc(4px + env(safe-area-inset-bottom));transform:translateX(-50%) scale(.72);transform-origin:50% 100%}
  body.touch #gui .panel{max-height:none}
  body.touch #infohud{display:none!important}
  body.touch #playtime{bottom:auto!important;right:auto!important;top:calc(46px + env(safe-area-inset-top));left:calc(8px + env(safe-area-inset-left))!important}
  body.touch #minimap{width:96px!important;height:96px!important;top:8px!important;right:8px!important}
  body.touch #minimapInfo{top:108px!important;right:8px!important;width:96px!important;font-size:10px!important;padding:2px 4px!important}
  body.touch #minimapPlayers{top:160px!important;right:8px!important;width:96px!important;font-size:10px!important}
  body.touch #gui{overflow:auto;align-items:flex-start!important;padding-top:8px}
  body.touch #gui .gwrap{zoom:.62}
  @media (min-height:600px){body.touch #gui .gwrap{zoom:.85}}
  @media (max-width:700px){#tui .b{width:52px;height:52px;font-size:12px}#tui .b.big{width:64px;height:64px}#tui .stick{width:116px;height:116px}#tui .knob{left:33px;top:33px}}`;
  document.head.appendChild(css);
  const ui = document.createElement('div'); ui.id = 'tui';
  ui.innerHTML = `<div class="look" id="tLook"></div><div class="stick" id="tStick"><div class="knob" id="tKnob"></div></div>
    <div class="b big" id="tJump" style="right:calc(18px + env(safe-area-inset-right));bottom:calc(22px + env(safe-area-inset-bottom))">⤒</div>
    <div class="b" id="tSneak" style="right:calc(104px + env(safe-area-inset-right));bottom:calc(18px + env(safe-area-inset-bottom))">Schlei-<br>chen</div>
    <div class="b" id="tMine" style="right:calc(24px + env(safe-area-inset-right));bottom:calc(112px + env(safe-area-inset-bottom))">⛏<br>Abbau</div>
    <div class="b" id="tUse" style="right:calc(104px + env(safe-area-inset-right));bottom:calc(88px + env(safe-area-inset-bottom))">✋<br>Setzen</div>
    <div class="b" id="tSprint" style="left:calc(160px + env(safe-area-inset-left));bottom:calc(24px + env(safe-area-inset-bottom))">Sprint</div>
    <div class="top"><div class="b" id="tInv">Inventar</div><div class="b" id="tQuest">Quests</div><div class="b" id="tRec">Rezepte</div><div class="b" id="tChat">Chat</div><div class="b" id="tDrop">Wegwerfen</div><div class="b" id="tMap">🗺</div><div class="b" id="tCam">👁</div><div class="b" id="tMenu">☰</div></div>`;
  document.body.appendChild(ui);
  const close = document.createElement('div'); close.id = 'tclose'; close.textContent = '✕'; document.body.appendChild(close);
  const T$ = id => document.getElementById(id);
  const K2 = { KeyW: 'vor', KeyS: 'zurueck', KeyA: 'links', KeyD: 'rechts', Space: 'springen', ShiftLeft: 'schleichen' };
  const key = (code, down) => { const c = (K2[code] && KB.code(K2[code])) || code; keys[c] = down; };
  const fireKey = code => { const e = new KeyboardEvent('keydown', { code, bubbles: true }); dispatchEvent(e); setTimeout(() => dispatchEvent(new KeyboardEvent('keyup', { code, bubbles: true })), 30); };
  // ---------- Joystick ----------
  let stickId = null, sx = 0, sy = 0; const stick = T$('tStick'), knob = T$('tKnob');
  const setMove = (dx, dy) => { const d = Math.hypot(dx, dy), dead = 14; key('KeyW', d > dead && dy < -d * .38); key('KeyS', d > dead && dy > d * .38); key('KeyA', d > dead && dx < -d * .38); key('KeyD', d > dead && dx > d * .38);
    const r = Math.min(d, 46), a = Math.atan2(dy, dx); knob.style.transform = d ? `translate(${Math.cos(a) * r}px,${Math.sin(a) * r}px)` : ''; if (d > 58 && dy < -d * .7 && player.food > 6) player.sprint = true; };
  stick.addEventListener('touchstart', e => { const t = e.changedTouches[0]; stickId = t.identifier; const b = stick.getBoundingClientRect(); sx = b.left + b.width / 2; sy = b.top + b.height / 2; setMove(t.clientX - sx, t.clientY - sy); initAudio(); e.preventDefault(); }, { passive: false });
  // ---------- Umsehen / Tippen / Halten ----------
  let lookId = null, lx = 0, ly = 0, moved = 0, holdT = null, mining = false, t0 = 0; const look = T$('tLook'); const LS = 0.0062;
  look.addEventListener('touchstart', e => { const t = e.changedTouches[0]; if (lookId !== null) return; lookId = t.identifier; lx = t.clientX; ly = t.clientY; moved = 0; t0 = performance.now(); initAudio();
    holdT = setTimeout(() => { if (moved < 14) { mining = true; lmb = true; if (navigator.vibrate) navigator.vibrate(15); } }, 330); e.preventDefault(); }, { passive: false });
  addEventListener('touchmove', e => { for (const t of e.changedTouches) {
    if (t.identifier === stickId) setMove(t.clientX - sx, t.clientY - sy);
    if (t.identifier === lookId) { const dx = t.clientX - lx, dy = t.clientY - ly; lx = t.clientX; ly = t.clientY; moved += Math.abs(dx) + Math.abs(dy);
      if (running && !gui) { player.yaw -= dx * LS; player.pitch = clamp(player.pitch - dy * LS, -1.55, 1.55); } } }
    if (running && !gui && !chatOpen) e.preventDefault(); }, { passive: false });
  const end = e => { for (const t of e.changedTouches) {
    if (t.identifier === stickId) { stickId = null; setMove(0, 0); }
    if (t.identifier === lookId) { lookId = null; clearTimeout(holdT); if (mining) { mining = false; lmb = false; } else if (moved < 14 && performance.now() - t0 < 330 && running && !gui) { rmb = true; setTimeout(() => { rmb = false; rmbHeldUse = false; }, 90); } } } };
  addEventListener('touchend', end); addEventListener('touchcancel', end);
  // ---------- Knöpfe ----------
  const hold = (id, on, off) => { const el = T$(id); el.addEventListener('touchstart', e => { e.preventDefault(); e.stopPropagation(); initAudio(); el.classList.add('act'); on(); }, { passive: false }); const up = e => { el.classList.remove('act'); off && off(); }; el.addEventListener('touchend', up); el.addEventListener('touchcancel', up); };
  hold('tJump', () => key('Space', true), () => key('Space', false));
  let sneakOn = false; hold('tSneak', () => { sneakOn = !sneakOn; key('ShiftLeft', sneakOn); T$('tSneak').style.background = sneakOn ? 'rgba(255,220,120,.45)' : ''; });
  hold('tMine', () => { lmb = true; }, () => { lmb = false; });
  hold('tUse', () => { rmb = true; }, () => { rmb = false; rmbHeldUse = false; });
  hold('tSprint', () => { player.sprint = !player.sprint; });
  hold('tInv', () => fireKey('KeyE')); hold('tChat', () => { openChat(''); }); hold('tDrop', () => fireKey('KeyQ'));
  hold('tQuest', () => { if (EXTGUI.quests) openGui('quests'); else fireKey('KeyB'); }); hold('tRec', () => fireKey('KeyJ'));
  hold('tCam', () => cycleCamera());
  hold('tMap', () => { if (EXTGUI.teammap) openGui('teammap'); });
  hold('tMenu', () => { if (gui) closeGui(); pause(); });
  close.addEventListener('click', () => { if (gui) closeGui(); else if (chatOpen && typeof closeChat === 'function') closeChat(); });
  // Hotbar antippen
  $('hotbar').addEventListener('touchstart', e => { const s = e.target.closest('.slot'); if (!s) return; const i = [...$('hotbar').children].indexOf(s); if (i >= 0) { selectSlot(i); e.preventDefault(); } }, { passive: false });
  // Sichtbarkeit: Steuerung nur im Spiel, ✕ bei offenen Fenstern
  setInterval(() => { const inGame = running && player.alive && !gui && !chatOpen; ui.classList.toggle('on', inGame); close.style.display = (gui || chatOpen) ? 'flex' : 'none';
    if (!inGame) { if (stickId === null) setMove(0, 0); } T$('tSprint').classList.toggle('act', !!player.sprint); }, 120);
  // Getippte Maus-Ersatzereignisse auf der Spielfläche ignorieren (sonst ungewolltes Abbauen)
  canvas.addEventListener('mousedown', e => { if (!e.isTrusted || e.sourceCapabilities?.firesTouchEvents || TOUCH) e.stopImmediatePropagation(); }, true);
  // Kein Pointer-Lock auf dem Handy: Umsehen läuft über Wischen
  fallbackLook = true; const _lp = lockPointer; lockPointer = function () { fallbackLook = true; };
  // Hinweis im Menü
  const hint = document.createElement('div'); hint.style.cssText = 'margin-top:10px;font-size:13px;opacity:.85;text-align:center'; hint.innerHTML = '📱 Handysteuerung aktiv: links laufen, rechts wischen = umsehen, tippen = setzen/benutzen, gedrückt halten = abbauen';
  const menuBox = document.querySelector('#menu .panel') || $('menu'); menuBox.appendChild(hint);
})();
