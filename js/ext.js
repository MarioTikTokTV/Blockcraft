const $ = id => document.getElementById(id);
// ===================== Ereignisse (für Mods) =====================
const EV = { l: {}, on(n, f) { (this.l[n] = this.l[n] || []).push(f); return () => { this.l[n] = this.l[n].filter(x => x !== f); }; },
  emit(n, e) { const a = this.l[n]; if (!a) return true; for (const f of a) { try { if (f(e) === false) return false; } catch (err) { console.error('[Mod-Ereignis ' + n + ']', err); } } return true; } };

// ===================== Welt-Regeln & Zustände =====================
let CHEATS = true, DIFF = 2, FOV_OVERRIDE = null;
const RULES = { keepInventory: false, doDaylightCycle: true, doMobSpawning: true, commandBlockOutput: true, spawnLightLevel: 7 };
const CMDB = new Map(), GENS = new Map(), SAPS = new Map(), PLACED = new Set(), PAIDPOS = new Set(), PLATES = new Map();
const LOCALKEY = '@ich';
let ECO = { accounts: {}, listings: [], islands: {}, nextL: 1 };
const N6 = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
BD[27].light = true;
function myName() { try { return (localStorage.getItem('bw-name') || 'Spieler').slice(0, 16); } catch (e) { return 'Spieler'; } }
function dispName(k) { return k === LOCALKEY ? myName() : k; }

// setB erweitern: Generatoren, Setzlinge, Befehlsblöcke, Netzwerk
const _setB0 = setB;
setB = function (x, y, z, id, meta, remote) {
  const k = pk(x, y, z), old = getB(x, y, z);
  _setB0(x, y, z, id, meta);
  if (id === 41) { if (!GENS.has(k)) GENS.set(k, { t: 0 }); } else if (old === 41) GENS.delete(k);
  if (BD[id] && BD[id].plant) { if (!SAPS.has(k)) SAPS.set(k, 60 + Math.random() * 120); } else if (BD[old] && BD[old].plant) SAPS.delete(k);
  if (old === 38 && id !== 38) CMDB.delete(k);
  if (MODELDEF[id] || MODELDEF[old]) modelSync(x, y, z, id);
  if (EV.l.blockSet) EV.emit('blockSet', { x, y, z, id, old, remote: !!remote });
  if (!remote && NET.active) NET.queueBlock(x, y, z, id, META.get(k) || 0);
};

// ===================== Spielmodi =====================
const GMN = ['Überleben', 'Kreativ', 'Abenteuer', 'Zuschauer'];
const GMK = { survival: 0, s: 0, ueberleben: 0, 'überleben': 0, creative: 1, c: 1, kreativ: 1, adventure: 2, a: 2, abenteuer: 2, spectator: 3, sp: 3, zuschauer: 3, 0: 0, 1: 1, 2: 2, 3: 3 };
function setGamemode(g, quiet) {
  player.gm = g; player.flying = g === 3 || (g === 1 && player.flying); updModeHud(); heldUpdate();
  if (!quiet) sysMsg('Dein Spielmodus ist jetzt: ' + GMN[g]); EV.emit('gamemode', g);
}
function updModeHud() { const g = player.gm; $('hotbar').style.visibility = g === 3 ? 'hidden' : ''; $('stats').style.visibility = g === 1 || g === 3 ? 'hidden' : ''; hand.visible = g !== 3; $('cross').style.display = g === 3 ? 'none' : ''; updMoney(); }

// ===================== Chat =====================
const chatBox = document.createElement('div'); chatBox.id = 'chat';
chatBox.innerHTML = '<div id="clog"></div><div id="sugg"></div><input id="cin" maxlength="256" autocomplete="off" spellcheck="false" aria-label="Chat oder Befehl">';
document.body.appendChild(chatBox);
let chatOpen = false; const chatHist = []; let histI = 0;
function addChat(text, col) { const d = document.createElement('div'); d.className = 'cl'; d.textContent = text; if (col) d.style.color = col; d._t = performance.now(); const lg = $('clog'); lg.appendChild(d); while (lg.children.length > 120) lg.firstChild.remove(); lg.scrollTop = 1e9; }
const sysMsg = t => addChat(t, '#ffe27a'), errMsg = t => addChat(t, '#ff8a7a'), okMsg = t => addChat(t, '#a6f08a');
function chatFade() { const now = performance.now(); for (const d of $('clog').children) d.style.opacity = chatOpen ? 1 : clamp(1 - (now - d._t - 9000) / 1500, 0, 1); }
function openChat(pre = '') {
  if (!running || gui) return; chatOpen = true; lmb = rmb = false; for (const k in keys) keys[k] = false; chatBox.classList.add('open');
  const i = $('cin'); i.value = pre; if (document.pointerLockElement) document.exitPointerLock(); setTimeout(() => { i.focus(); i.setSelectionRange(pre.length, pre.length); updSugg(); }, 0);
}
function closeChat() { chatOpen = false; chatBox.classList.remove('open'); $('cin').blur(); $('sugg').textContent = ''; lockPointer(); }
$('cin').addEventListener('keydown', e => {
  e.stopPropagation(); const i = $('cin');
  if (e.key === 'Escape') { e.preventDefault(); closeChat(); }
  else if (e.key === 'Enter') { const t = i.value.trim(); closeChat(); if (t) submitChat(t); }
  else if (e.key === 'ArrowUp') { if (histI > 0) { histI--; i.value = chatHist[histI]; } e.preventDefault(); }
  else if (e.key === 'ArrowDown') { if (histI < chatHist.length) { histI++; i.value = chatHist[histI] || ''; } e.preventDefault(); }
  else if (e.key === 'Tab') { e.preventDefault(); completeSugg(); }
});
$('cin').addEventListener('keyup', e => e.stopPropagation());
$('cin').addEventListener('input', updSugg);
let suggList = [];
function updSugg() {
  const v = $('cin').value; const s = $('sugg'); suggList = [];
  if (v[0] === '/') {
    const parts = v.slice(1).split(' ');
    if (parts.length === 1) suggList = [...new Set(Object.values(CMDS))].filter(c => c.aliases.some(a => a.startsWith(parts[0].toLowerCase()))).map(c => '/' + c.name + ' ' + (c.usage || ''));
    else { const c = CMDS[parts[0].toLowerCase()]; const last = parts[parts.length - 1].toLowerCase(); if (c && c.complete) suggList = c.complete(parts.length - 2, last, parts.slice(1)).filter(x => x.startsWith(last)).slice(0, 12); else if (c) suggList = ['/' + c.name + ' ' + (c.usage || '')]; }
  }
  s.textContent = suggList.slice(0, 12).join('\n');
}
function completeSugg() { if (!suggList.length) return; const v = $('cin').value; const parts = v.split(' '); const first = suggList[0]; if (parts.length === 1) $('cin').value = first.split(' ')[0] + ' '; else if (!first.startsWith('/')) { parts[parts.length - 1] = first; $('cin').value = parts.join(' ') + ' '; } updSugg(); }
function submitChat(t) {
  chatHist.push(t); histI = chatHist.length;
  if (t[0] === '/') { runCommand(t.slice(1), playerCtx()); return; }
  if (!EV.emit('chat', { text: t, from: myName() })) return;
  if (NET.active) NET.chat(t); else addChat('<' + myName() + '> ' + t);
}

// ===================== Befehle =====================
const CMDS = {};
function cmd(names, o) { const c = Object.assign({ cheat: true }, o); c.name = names[0]; c.aliases = names; names.forEach(n => CMDS[n] = c); return c; }
function playerCtx() { return { src: 'player', pos: player.p.clone(), out: (t, c) => addChat(t, c || '#e6e6e6') }; }
function cheatsOK(ctx) { if (ctx.src === 'cmd') return true; if (NET.client) return NET.cheats; return CHEATS; }
function runCommand(line, ctx) {
  line = line.trim(); if (line[0] === '/') line = line.slice(1);
  const parts = line.split(/\s+/).filter(Boolean); const name = (parts.shift() || '').toLowerCase(); const c = CMDS[name];
  if (!c) { ctx.out('Unbekannter Befehl: /' + name + ' – tippe /help', '#ff8a7a'); return false; }
  if (c.cheat && !cheatsOK(ctx)) { ctx.out('Cheats sind hier deaktiviert. Erlaubt sind z. B. /money, /shop, /jobs, /is, /ah.', '#ff8a7a'); return false; }
  if (!EV.emit('command', { name: c.name, args: parts, ctx })) return false;
  try { const r = c.run(parts, ctx); return r !== false; } catch (err) { ctx.out('Fehler: ' + err.message + (c.usage ? '  (Nutzung: /' + c.name + ' ' + c.usage + ')' : ''), '#ff8a7a'); return false; }
}
function coord(s, base) { if (s === undefined) throw new Error('Koordinate fehlt'); if (s[0] === '~') return base + (s.length > 1 ? parseFloat(s.slice(1)) : 0); const v = parseFloat(s); if (isNaN(v)) throw new Error('Ungültige Koordinate: ' + s); return v; }
function coords(a, i, ctx) { return [coord(a[i], ctx.pos.x), coord(a[i + 1], ctx.pos.y), coord(a[i + 2], ctx.pos.z)]; }
function itemArg(s) {
  if (s === undefined || s === '') throw new Error('Gegenstand fehlt'); s = String(s).toLowerCase().replace(/^(minecraft|blockwelt):/, '');
  if (/^\d+$/.test(s) && IT[+s]) return +s; const k = keyOf(s); if (ITKEY[k]) return ITKEY[k];
  const m = Object.keys(ITKEY).find(x => x.startsWith(k)) || Object.keys(ITKEY).find(x => x.includes(k)); if (m) return ITKEY[m];
  throw new Error('Unbekannter Gegenstand: ' + s);
}
function blockArg(s) { if (s === 'luft' || s === 'air') return 0; const id = itemArg(s); if (!IT[id].block) throw new Error(IT[id].name + ' ist kein Block'); return IT[id].block; }
const MOBKEY = { zombie: 'zombie', skelett: 'skeleton', skeleton: 'skeleton', schwein: 'pig', pig: 'pig', kuh: 'cow', cow: 'cow', schaf: 'sheep', sheep: 'sheep', huhn: 'chicken', chicken: 'chicken' };
const itemKeys = () => Object.keys(ITKEY);
const num = (s, d) => { if (s === undefined) return d; const v = parseFloat(String(s).replace(',', '.')); if (isNaN(v)) throw new Error('Zahl erwartet: ' + s); return v; };
const fmt = v => (Math.round(v * 10) / 10).toLocaleString('de-DE');
function giveItem(id, n, d, e) { const st = IT[id].stack; while (n > 0) { const k = Math.min(n, st); const l = addItem(id, k, d, e); if (l) spawnDrop(id, l, player.p.x, player.p.y + 1, player.p.z, d, e); n -= k; } }

cmd(['help', 'hilfe', '?'], { cheat: false, usage: '[befehl]', desc: 'Zeigt alle Befehle', run(a, ctx) {
  if (a[0]) { const c = CMDS[a[0].replace('/', '').toLowerCase()]; if (!c) throw new Error('Unbekannt'); ctx.out('/' + c.name + ' ' + (c.usage || '') + ' – ' + c.desc + (c.aliases.length > 1 ? '  (auch: ' + c.aliases.slice(1).map(x => '/' + x).join(', ') + ')' : '') + (c.cheat ? '  [Cheat]' : '')); return; }
  const list = [...new Set(Object.values(CMDS))]; ctx.out('Befehle (' + list.length + '):', '#ffe27a');
  list.forEach(c => ctx.out('/' + c.name + ' ' + (c.usage || '') + ' – ' + c.desc + (c.cheat ? ' [Cheat]' : ''), c.cheat ? '#c8c8c8' : '#a6f08a'));
} });
cmd(['gamemode', 'gm', 'spielmodus'], { usage: '<survival|creative|adventure|spectator>', desc: 'Spielmodus wechseln', complete: () => ['survival', 'creative', 'adventure', 'spectator', 'ueberleben', 'kreativ', 'abenteuer', 'zuschauer'], run(a) { const g = GMK[(a[0] || '').toLowerCase()]; if (g === undefined) throw new Error('Unbekannter Spielmodus'); setGamemode(g); } });
cmd(['give', 'gib'], { usage: '<gegenstand> [anzahl]', desc: 'Gegenstände geben', complete: (i) => i === 0 ? itemKeys() : [], run(a, ctx) { if (a[0] && a[0][0] === '@') a.shift(); const id = itemArg(a[0]); const n = Math.min(64 * 36, Math.max(1, Math.floor(num(a[1], 1)))); giveItem(id, n); ctx.out(n + '× ' + IT[id].name + ' erhalten', '#a6f08a'); } });
cmd(['tp', 'teleport'], { usage: '<x y z> | <spieler> | spawn', desc: 'Teleportieren', run(a, ctx) {
  if (a[0] === 'spawn') { player.p.set(...player.spawn); player.v.set(0, 0, 0); return; }
  if (a.length === 1) { const pl = NET.findPlayer(a[0]); if (!pl) throw new Error('Spieler nicht gefunden'); player.p.set(pl.p[0], pl.p[1], pl.p[2]); return; }
  const [x, y, z] = coords(a, a[0][0] === '@' ? 1 : 0, ctx); player.p.set(x, y, z); player.v.set(0, 0, 0); player.fallY = null; ctx.out(`Teleportiert nach ${x.toFixed(1)} ${y.toFixed(1)} ${z.toFixed(1)}`);
} });
cmd(['time', 'zeit'], { usage: 'set <day|noon|night|midnight|zahl> | add <zahl> | query', desc: 'Tageszeit ändern', complete: (i) => i === 0 ? ['set', 'add', 'query'] : ['day', 'noon', 'night', 'midnight'], run(a, ctx) {
  const P = { day: 1000, tag: 1000, noon: 6000, mittag: 6000, night: 13000, nacht: 13000, midnight: 18000, mitternacht: 18000 };
  if (a[0] === 'query') { ctx.out('Zeit: ' + Math.floor(dayT * 24000) + ' (' + clockStr() + ')'); return; }
  let v = a[0] === 'add' ? dayT * 24000 + num(a[1]) : (P[(a[1] || '').toLowerCase()] ?? num(a[1]));
  setTime(((v % 24000) + 24000) % 24000 / 24000); ctx.out('Zeit gesetzt: ' + clockStr());
} });
function setTime(t) { dayT = t; if (NET.client) NET.send({ t: 'settime', v: t }); else if (NET.host) NET.broadcast({ t: 'time', v: dayT }); }
function clockStr() { const h = (dayT * 24 + 6) % 24; return String(Math.floor(h)).padStart(2, '0') + ':' + String(Math.floor((h % 1) * 60)).padStart(2, '0') + ' Uhr'; }
cmd(['day', 'tag'], { desc: 'Tag machen', run: () => setTime(1000 / 24000) });
cmd(['night', 'nacht'], { desc: 'Nacht machen', run: () => setTime(13000 / 24000) });
cmd(['summon', 'spawn_mob'], { usage: '<zombie|skelett|schwein|kuh|schaf|huhn> [x y z] [anzahl]', desc: 'Kreatur erschaffen', complete: () => Object.keys(MOBKEY), run(a, ctx) {
  const t = MOBKEY[(a[0] || '').toLowerCase()]; if (!t) throw new Error('Unbekannte Kreatur'); let x = ctx.pos.x, y = ctx.pos.y, z = ctx.pos.z, n = 1;
  if (a.length >= 4) { [x, y, z] = coords(a, 1, ctx); n = Math.floor(num(a[4], 1)); } else if (a[1]) n = Math.floor(num(a[1], 1)); else if (ctx.src === 'player') { const f = fwd(); x += f.x * 3; z += f.z * 3; }
  n = clamp(n, 1, 50); for (let i = 0; i < n; i++) mobs.push(new Mob(t, x + (Math.random() - .5) * (n > 1 ? 2 : 0), y, z + (Math.random() - .5) * (n > 1 ? 2 : 0)));
} });
cmd(['kill', 'toeten'], { usage: '[@s | @e | @e[type=zombie]]', desc: 'Töten', run(a, ctx) {
  const s = a[0] || '@s'; if (s === '@s' || s === '@p' || s === 'me') { die('Du hast dich selbst besiegt.'); return; }
  const m = s.match(/type=(\w+)/); const t = m ? MOBKEY[m[1].toLowerCase()] : null; let n = 0;
  for (const mob of [...mobs]) if (!t || mob.type === t) { mob.hp = 0; mob.dead = .001; n++; } ctx.out(n + ' Kreaturen besiegt');
} });
cmd(['heal', 'heilen'], { desc: 'Volle Gesundheit', run: (a, ctx) => { player.hp = 20; updStats(); ctx.out('Geheilt'); } });
cmd(['feed', 'essen'], { desc: 'Hunger auffüllen', run: (a, ctx) => { player.food = 20; player.sat = 10; updStats(); ctx.out('Satt'); } });
cmd(['clear', 'leeren'], { usage: '[gegenstand]', desc: 'Inventar leeren', run(a, ctx) { const id = a[0] ? itemArg(a[0]) : null; let n = 0; player.inv.forEach((s, i) => { if (s && (!id || s.id === id)) { n += s.n; player.inv[i] = null; } }); updHotbar(); heldUpdate(); ctx.out(n + ' Gegenstände entfernt'); } });
cmd(['setblock'], { usage: '<x y z> <block>', desc: 'Block setzen', complete: (i) => i === 3 ? itemKeys() : ['~'], run(a, ctx) { const [x, y, z] = coords(a, 0, ctx).map(Math.floor); const id = blockArg(a[3]); setB(x, y, z, id, BD[id].oriented ? 0 : undefined); ctx.out('Block gesetzt'); } });
cmd(['fill', 'fuellen'], { usage: '<x1 y1 z1> <x2 y2 z2> <block>', desc: 'Bereich füllen (max. 50.000)', complete: (i) => i === 6 ? itemKeys() : ['~'], run(a, ctx) {
  const [x1, y1, z1] = coords(a, 0, ctx).map(Math.floor), [x2, y2, z2] = coords(a, 3, ctx).map(Math.floor); const id = blockArg(a[6]);
  const vol = (Math.abs(x2 - x1) + 1) * (Math.abs(y2 - y1) + 1) * (Math.abs(z2 - z1) + 1); if (vol > 50000) throw new Error('Zu groß (' + vol + ' Blöcke)');
  for (let x = Math.min(x1, x2); x <= Math.max(x1, x2); x++) for (let y = Math.max(0, Math.min(y1, y2)); y <= Math.min(WH - 1, Math.max(y1, y2)); y++) for (let z = Math.min(z1, z2); z <= Math.max(z1, z2); z++) setB(x, y, z, id);
  ctx.out(vol + ' Blöcke gefüllt');
} });
cmd(['spawnpoint', 'spawnpunkt'], { usage: '[x y z]', desc: 'Spawnpunkt setzen', run(a, ctx) { player.spawn = a.length >= 3 ? coords(a, 0, ctx) : [player.p.x, player.p.y, player.p.z]; ctx.out('Spawnpunkt gesetzt'); } });
cmd(['spawn'], { cheat: false, desc: 'Zum Spawnpunkt', run: () => { player.p.set(...player.spawn); player.v.set(0, 0, 0); player.fallY = null; } });
cmd(['difficulty', 'schwierigkeit'], { usage: '<peaceful|easy|normal|hard>', desc: 'Schwierigkeit', complete: () => ['peaceful', 'easy', 'normal', 'hard'], run(a, ctx) {
  const m = { peaceful: 0, friedlich: 0, easy: 1, leicht: 1, normal: 2, hard: 3, schwer: 3, 0: 0, 1: 1, 2: 2, 3: 3 }[(a[0] || '').toLowerCase()]; if (m === undefined) throw new Error('Unbekannt');
  DIFF = m; if (m === 0) mobs.filter(x => x.C.hostile).forEach(x => x.remove()); ctx.out('Schwierigkeit: ' + ['Friedlich', 'Leicht', 'Normal', 'Schwer'][m]);
} });
cmd(['gamerule', 'spielregel'], { usage: '<regel> [true|false]', desc: 'Spielregeln', complete: (i) => i === 0 ? Object.keys(RULES) : ['true', 'false', '7'], run(a, ctx) {
  if (!a[0]) { ctx.out(Object.entries(RULES).map(([k, v]) => k + ' = ' + v).join(', ')); return; } if (!(a[0] in RULES)) throw new Error('Unbekannte Regel');
  if (a[1] === undefined) { ctx.out(a[0] + ' = ' + RULES[a[0]]); return; } RULES[a[0]] = typeof RULES[a[0]] === 'number' ? clamp(Math.round(num(a[1])), 0, 15) : (a[1] === 'true' || a[1] === 'wahr'); ctx.out(a[0] + ' = ' + RULES[a[0]]);
} });
cmd(['seed'], { cheat: false, desc: 'Welt-Seed anzeigen', run: (a, ctx) => ctx.out('Seed: ' + SEED + (WTYPE === 'sky' ? ' (Skyblock)' : '')) });
cmd(['fly', 'fliegen'], { desc: 'Fliegen an/aus', run: (a, ctx) => { player.canFly = !player.canFly; player.flying = player.canFly; ctx.out('Fliegen ' + (player.canFly ? 'an (2× Leertaste)' : 'aus')); } });
cmd(['say', 'sag'], { cheat: false, usage: '<text>', desc: 'Nachricht an alle', run: (a, ctx) => { const t = a.join(' '); if (NET.active) NET.chat('[' + (ctx.src === 'cmd' ? 'Befehlsblock' : myName()) + '] ' + t, true); else addChat('[' + (ctx.src === 'cmd' ? 'Befehlsblock' : myName()) + '] ' + t, '#f0c8ff'); } });
cmd(['me'], { cheat: false, usage: '<aktion>', desc: 'Aktion beschreiben', run: (a) => { const t = '* ' + myName() + ' ' + a.join(' '); if (NET.active) NET.chat(t, true); else addChat(t, '#f0c8ff'); } });
cmd(['msg', 'tell', 'w'], { cheat: false, usage: '<spieler> <text>', desc: 'Private Nachricht', complete: () => NET.names(), run(a) { if (!NET.active) throw new Error('Nur auf einem Server'); NET.pm(a[0], a.slice(1).join(' ')); } });
cmd(['list', 'online'], { cheat: false, desc: 'Spieler online', run: (a, ctx) => ctx.out(NET.active ? 'Online: ' + NET.names().join(', ') : 'Einzelspieler: ' + myName()) });
cmd(['name'], { cheat: false, usage: '<neuer name>', desc: 'Spielernamen ändern (Einzelspieler)', run(a, ctx) { const n = (a[0] || '').replace(/[^\wäöüÄÖÜß-]/g, '').slice(0, 16); if (!n) throw new Error('Name fehlt'); if (NET.active) throw new Error('Auf Servern nicht möglich'); try { localStorage.setItem('bw-name', n); } catch (e) { } ctx.out('Dein Name: ' + n); } });

// ===================== Economy =====================
// [Kaufpreis, Verkaufspreis] in Münzen; Kaufpreis 0 = nicht im Shop
const PR = { 2: [8, 1], 1: [15, 2], 3: [0, 2], 4: [0, 1], 5: [10, 2], 6: [6, 1], 7: [0, 4], 10: [0, 4], 8: [0, 1], 11: [0, 1], 9: [0, .2], 12: [0, .2], 13: [15, 4], 17: [0, 3], 18: [0, 8], 19: [0, 15], 20: [0, 40], 101: [12, 4], 102: [60, 14], 103: [90, 24], 104: [400, 90], 105: [0, 3], 106: [0, 2], 107: [0, 2], 100: [0, .5],
  130: [10, 3], 131: [10, 3], 132: [8, 2], 133: [20, 5], 134: [0, 1], 135: [0, 4], 137: [0, 4], 139: [0, 3], 141: [0, 3], 136: [24, 8], 138: [25, 8], 140: [20, 6], 142: [18, 6], 143: [15, 5], 42: [40, 6], 43: [40, 6], 27: [6, 1], 30: [25, 6], 33: [20, 4],
  34: [0, 126], 35: [0, 216], 36: [0, 810], 127: [4, 1], 126: [60, 10], 31: [0, 2], 28: [0, 2], 29: [0, 6], 32: [12, 1], 41: [1500, 0], 15: [20, 2], 16: [40, 4], 23: [80, 10] };
const JOBS = {
  holzfaeller: { n: 'Holzfäller', d: 'Baumstämme fällen', brk: { 7: 3, 10: 3, 9: .1, 12: .1 } },
  bergarbeiter: { n: 'Bergarbeiter', d: 'Stein und Erze abbauen', brk: { 3: .5, 4: .5, 17: 2.5, 18: 4, 19: 8, 20: 20, 31: .5, 28: .5 } },
  graeber: { n: 'Gräber', d: 'Erde, Sand, Kies, Ton, Schnee', brk: { 1: .8, 2: .6, 5: .7, 6: .7, 33: 1.5, 32: .4, 37: .8 } },
  jaeger: { n: 'Jäger', d: 'Monster und Tiere jagen', kill: { zombie: 10, skeleton: 12, pig: 3, cow: 3, sheep: 3, chicken: 2 } },
  baumeister: { n: 'Baumeister', d: 'Blöcke platzieren (je Stelle einmal)', place: .25 },
  koch: { n: 'Koch', d: 'Im Ofen braten und schmelzen', smelt: { 136: 3, 138: 3, 140: 2.5, 142: 2.5, 102: 2, 103: 3, 13: .6, 3: .3, 107: .4, 101: .5 } },
  gaertner: { n: 'Gärtner', d: 'Setzlinge pflanzen und wachsen lassen', plant: 4 }
};
const MAXJOBS = 3, GENMAX = 10;
const needXP = l => Math.round(60 * Math.pow(l, 1.6));
const genCost = l => 500 * Math.pow(2, l - 1);
function acctOf(k) { return ECO.accounts[k] || (ECO.accounts[k] = { money: WTYPE === 'sky' ? 100 : 0, jobs: {}, gen: 1 }); }
function myAcct() { return NET.client ? NET.acct : acctOf(LOCALKEY); }
function resolveAcct(n) { if (!n) return null; const l = n.toLowerCase(); if (l === myName().toLowerCase() && !NET.client) return LOCALKEY; return Object.keys(ECO.accounts).find(k => dispName(k).toLowerCase() === l) || null; }
function pubAcct(a) { return { money: a.money, jobs: a.jobs, gen: a.gen }; }
// Läuft beim Einzelspieler/Host. name = Kontoschlüssel. Ergebnis: {ok,msg,give,acct,data,tp,notify}
function newIsland(name, tpl) { const idx = Object.keys(ECO.islands).length; const used = new Set(Object.values(ECO.islands).map(v => v.o + '').concat(ECO.usedO || [])); let k = idx, ox, oz; do { ox = (k % 8) * 160; oz = Math.floor(k / 8) * 160; k++; } while (used.has(ox + ',' + oz)); return ECO.islands[name] = { o: [ox, oz], spawn: (ECO.usedO = (ECO.usedO || []).concat([ox + ',' + oz]), placeIsland(ox, oz, name, tpl)), own: name !== LOCALKEY }; }
function ecoOp(name, op, a = {}) {
  const ac = acctOf(name); const R = (ok, msg, x) => Object.assign({ ok, msg, acct: pubAcct(ac) }, x || {});
  switch (op) {
    case 'bal': return R(true, 'Kontostand: ' + fmt(ac.money) + ' Münzen');
    case 'earn': { const amt = clamp(+a.amt || 0, 0, 500); ac.money += amt; const j = ac.jobs[a.job]; let msg = null; if (j) { j.xp += amt; if (j.xp >= needXP(j.lvl)) { j.xp -= needXP(j.lvl); j.lvl++; msg = '★ ' + JOBS[a.job].n + ' ist jetzt Level ' + j.lvl + '!'; } } return R(true, msg); }
    case 'sell': { let sum = 0; for (const s of a.items || []) { const p = PR[s.id] ? PR[s.id][1] : 0; sum += (window.SELLPRICE ? SELLPRICE(s.id, s.n, p) : p * s.n); } ac.money += sum; return R(true, 'Verkauft für ' + fmt(sum) + ' Münzen'); }
    case 'buy': { if (window.SHOPLOCK) { const lk = SHOPLOCK(name, a.id); if (lk) return R(false, lk); } const p = PR[a.id] && PR[a.id][0]; const n = clamp(Math.floor(a.n || 1), 1, 640); if (!p) return R(false, 'Nicht im Shop'); const cost = p * n; if (ac.money < cost) return R(false, 'Zu wenig Geld (' + fmt(cost) + ' nötig)'); ac.money -= cost; return R(true, 'Gekauft: ' + n + '× ' + IT[a.id].name + ' für ' + fmt(cost), { give: [{ id: a.id, n }] }); }
    case 'pay': { const to = resolveAcct(a.to); const amt = Math.floor(+a.amt); if (!to || to === name) return R(false, 'Unbekannter Spieler'); if (!(amt > 0)) return R(false, 'Ungültiger Betrag'); if (ac.money < amt) return R(false, 'Zu wenig Geld'); ac.money -= amt; acctOf(to).money += amt; return R(true, fmt(amt) + ' Münzen an ' + dispName(to) + ' gezahlt', { notify: [{ to, msg: dispName(name) + ' hat dir ' + fmt(amt) + ' Münzen gezahlt.' }] }); }
    case 'top': return R(true, null, { data: Object.entries(ECO.accounts).map(([k, v]) => [dispName(k), v.money]).sort((x, y) => y[1] - x[1]).slice(0, 10) });
    case 'job': { const key = a.key; if (!JOBS[key]) return R(false, 'Unbekannter Job'); if (a.leave) { delete ac.jobs[key]; return R(true, 'Job verlassen: ' + JOBS[key].n); } if (ac.jobs[key]) return R(false, 'Du hast diesen Job schon'); if (Object.keys(ac.jobs).length >= MAXJOBS) return R(false, 'Maximal ' + MAXJOBS + ' Jobs'); ac.jobs[key] = { lvl: 1, xp: 0 }; return R(true, 'Neuer Job: ' + JOBS[key].n); }
    case 'genup': { if (ac.gen >= GENMAX) return R(false, 'Maximale Stufe erreicht'); const c = genCost(ac.gen); if (ac.money < c) return R(false, 'Upgrade kostet ' + fmt(c) + ' Münzen'); ac.money -= c; ac.gen++; return R(true, 'Erzgenerator auf Stufe ' + ac.gen + ' verbessert!'); }
    case 'ahlist': return R(true, null, { data: ECO.listings.map(l => Object.assign({}, l, { sellerName: dispName(l.seller), mine: l.seller === name })) });
    case 'ahsell': { const it = a.item; const price = Math.floor(+a.price); if (!it || !IT[it.id] || !(price > 0) || price > 1e7) return R(false, 'Ungültiges Angebot', { give: it ? [it] : null }); if (ECO.listings.filter(l => l.seller === name).length >= 10) return R(false, 'Maximal 10 Angebote', { give: [it] }); ECO.listings.push({ lid: ECO.nextL++, item: { id: it.id, n: it.n, d: it.d }, price, seller: name, ts: Date.now(), day: ECO.day || 0 }); return R(true, 'Angebot eingestellt: ' + it.n + '× ' + IT[it.id].name + ' für ' + fmt(price)); }
    case 'ahbuy': { const i = ECO.listings.findIndex(l => l.lid === a.lid); if (i < 0) return R(false, 'Angebot nicht mehr da'); const l = ECO.listings[i]; if (l.seller === name) return R(false, 'Das ist dein eigenes Angebot'); if (ac.money < l.price) return R(false, 'Zu wenig Geld'); ac.money -= l.price; acctOf(l.seller).money += Math.floor(l.price * .95); ECO.listings.splice(i, 1); /* 5 % Gebühr */ return R(true, 'Gekauft: ' + l.item.n + '× ' + IT[l.item.id].name, { give: [l.item], notify: [{ to: l.seller, msg: dispName(name) + ' hat dein Angebot (' + l.item.n + '× ' + IT[l.item.id].name + ') für ' + fmt(l.price) + ' gekauft – du erhältst ' + fmt(Math.floor(l.price * .95)) + ' (5 % Gebühr).' }] }); }
    case 'ahcancel': { const i = ECO.listings.findIndex(l => l.lid === a.lid && l.seller === name); if (i < 0) return R(false, 'Nicht gefunden'); const l = ECO.listings.splice(i, 1)[0]; return R(true, 'Angebot zurückgezogen', { give: [l.item] }); }
    case 'ishome': { if (WTYPE !== 'sky') return R(false, 'Das ist keine Skyblock-Welt'); let isl = ECO.islands[name];
      // Mitspieler erscheinen auf derselben Spawninsel wie der Host (eigene Insel nur mit /is neu)
      if (name !== LOCALKEY && (!isl || (!isl.own && !isl.shared))) { let h = ECO.islands[LOCALKEY]; if (!h) h = ECO.islands[LOCALKEY] = { o: [0, 0], spawn: player.spawn.slice() }; isl = ECO.islands[name] = { o: h.o, spawn: h.spawn, shared: myName() }; }
      if (!isl) isl = newIsland(name); return R(true, null, { tp: isl.spawn }); }
    case 'isvisit': case 'isjoin': { if (WTYPE !== 'sky') return R(false, 'Das ist keine Skyblock-Welt'); const t = String(a.to || '').toLowerCase(); if (!t) return R(false, 'Wessen Insel? Beispiel: /is besuchen Max');
      const key = t === myName().toLowerCase() ? LOCALKEY : Object.keys(ECO.islands).find(k => k.toLowerCase() === t); const isl = key && ECO.islands[key];
      if (!isl) return R(false, 'Keine Insel von „' + a.to + '“ gefunden');
      if (key === name || (ECO.islands[name] && ECO.islands[name].o + '' === isl.o + '')) return R(false, 'Das ist schon deine Insel');
      if (op === 'isjoin') { if (!isl.warp && !(isl.invites || []).includes(name)) return R(false, 'Du brauchst eine Einladung (/is einladen ' + dispName(name) + ' beim Besitzer) oder die Insel muss öffentlich sein'); isl.invites = (isl.invites || []).filter(k => k !== name); ECO.islands[name] = { o: isl.o, spawn: isl.spawn, shared: dispName(key) }; return R(true, 'Du wohnst jetzt mit ' + dispName(key) + ' auf einer gemeinsamen Insel. /is bringt dich immer hierher.', { tp: isl.spawn, notify: [{ to: key, msg: dispName(name) + ' ist jetzt auf deiner Insel zu Hause.' }] }); }
      return R(true, 'Willkommen auf der Insel von ' + dispName(key) + '! Mit /is kommst du zurück nach Hause.', { tp: isl.spawn, visit: true }); }
    case 'isnew': { if (WTYPE !== 'sky') return R(false, 'Das ist keine Skyblock-Welt'); delete ECO.islands[name]; const isl = newIsland(name, a.tpl); return R(true, null, { tp: isl.spawn }); }
    case 'isinfo': { const isl = ECO.islands[name]; if (!isl) return R(false, 'Du hast noch keine Insel'); return R(true, 'Insel bei ' + isl.o.join(', ') + ' · Inselwert: ' + fmt(islandValue(isl.o)) + ' · Generator-Stufe ' + ac.gen); }
  }
  { const out = { res: null }; EV.emit('ecoOp', { name, op, a, ac, R, out }); if (out.res) return out.res; }
  return R(false, 'Unbekannte Aktion');
}
function islandValue(o) { let v = 0; for (const [ck2, m] of MODS) { const [cx, cz] = ck2.split(',').map(Number); if (Math.abs(cx * 16 - o[0]) > 64 || Math.abs(cz * 16 - o[1]) > 64) continue; for (const k in m) { const id = m[k]; if (!id) continue; v += PR[id] ? Math.max(1, PR[id][1]) : 1; } } return v; }
function ecoDo(op, a) { if (NET.client) return NET.eco(op, a || {}).then(applyEco); return Promise.resolve(applyEco(ecoOp(LOCALKEY, op, a || {}), true)); }
function applyEco(r, local) {
  if (!r) return r; if (r.acct && NET.client) NET.acct = r.acct;
  if (r.msg) addChat(r.msg, r.ok ? '#a6f08a' : '#ff8a7a');
  if (r.give) r.give.forEach(s => s && giveItem(s.id, s.n, s.d, s.e));
  if (r.tp) { player.p.set(...r.tp); if (!r.visit) player.spawn = r.tp.slice(); player.v.set(0, 0, 0); player.fallY = null; }
  if (r.notify && local) r.notify.forEach(n => NET.notify(n.to, n.msg));
  updMoney(); if (gui && EXTGUI[gui.type]) renderGui(); return r;
}
// Job-Einnahmen sammeln und gebündelt auszahlen
const pend = {}; let pendT = 0, abarT = 0;
function jobPay(kind, key, mult = 1, pos) {
  const ac = myAcct(); for (const j in ac.jobs) { const J = JOBS[j]; let v = 0;
    if (kind === 'brk' && J.brk) v = J.brk[key] || 0; else if (kind === 'kill' && J.kill) v = J.kill[key] || 0; else if (kind === 'smelt' && J.smelt) v = J.smelt[key] || 0; else if (kind === 'place' && J.place) v = J.place; else if (kind === 'plant' && J.plant) v = J.plant; else if (J[kind] !== undefined && !['brk', 'kill', 'smelt', 'place', 'plant'].includes(kind)) v = typeof J[kind] === 'number' ? J[kind] : (J[kind][key] || 0);
    if (!v) continue; const amt = v * mult * (1 + (ac.jobs[j].lvl - 1) * .07); pend[j] = (pend[j] || 0) + amt; }
}
function flushPay(dt) {
  pendT -= dt; abarT -= dt; if (abarT < 0) $('abar').style.opacity = 0; if (pendT > 0) return; pendT = 1;
  const parts = []; for (const j in pend) { if (pend[j] < .05) continue; ecoDo('earn', { amt: pend[j], job: j }); parts.push('+' + fmt(pend[j]) + ' ⛁ ' + JOBS[j].n); delete pend[j]; }
  if (parts.length) { $('abar').textContent = parts.join('   '); $('abar').style.opacity = 1; abarT = 2.5; }
}
const moneyEl = document.createElement('div'); moneyEl.id = 'money'; document.getElementById('hud').appendChild(moneyEl);
const abarEl = document.createElement('div'); abarEl.id = 'abar'; document.getElementById('hud').appendChild(abarEl);
function updMoney() { const a = myAcct(); const show = WTYPE === 'sky' || a.money > 0 || NET.active || Object.keys(a.jobs).length; moneyEl.style.display = show && player.gm !== 3 ? 'block' : 'none'; moneyEl.textContent = '⛁ ' + fmt(a.money) + ' Münzen'; }

cmd(['money', 'bal', 'geld', 'balance'], { cheat: false, desc: 'Kontostand', run: () => ecoDo('bal') });
cmd(['pay', 'zahlen'], { cheat: false, usage: '<spieler> <betrag>', desc: 'Geld überweisen', complete: () => NET.names(), run: (a) => ecoDo('pay', { to: a[0], amt: num(a[1]) }) });
cmd(['baltop', 'reichste'], { cheat: false, desc: 'Reichste Spieler', run: (a, ctx) => ecoDo('top').then(r => { ctx.out('— Reichste Spieler —', '#ffe27a'); (r.data || []).forEach((e, i) => ctx.out((i + 1) + '. ' + e[0] + ': ' + fmt(e[1]) + ' Münzen')); }) });
cmd(['eco'], { usage: '<give|set|take> <betrag>', desc: 'Eigenes Geld ändern', run(a, ctx) { if (NET.client) throw new Error('Nur der Host kann das'); const ac = acctOf(LOCALKEY); const v = num(a[1]); if (a[0] === 'give') ac.money += v; else if (a[0] === 'set') ac.money = v; else if (a[0] === 'take') ac.money = Math.max(0, ac.money - v); else throw new Error('give, set oder take'); WORLD_CHEATED = true; updMoney(); ctx.out('Kontostand: ' + fmt(ac.money)); } });
cmd(['jobs', 'job', 'berufe'], { cheat: false, usage: '[join|leave <job>]', desc: 'Jobs verwalten', complete: (i) => i === 0 ? ['join', 'leave'] : Object.keys(JOBS), run(a) { if (a[0] === 'join' || a[0] === 'leave') { if (!JOBS[a[1]]) throw new Error('Jobs: ' + Object.keys(JOBS).join(', ')); return ecoDo('job', { key: a[1], leave: a[0] === 'leave' }); } openGui('jobs'); } });
cmd(['sell', 'verkaufen'], { cheat: false, usage: '<hand|all>', desc: 'Gegenstände verkaufen', complete: () => ['hand', 'all'], run(a) { if (a[0] === 'all' || a[0] === 'alles') sellAll(); else sellSlot(player.sel); } });
cmd(['shop', 'laden'], { cheat: false, desc: 'Shop öffnen', run: () => openGui('shop') });
cmd(['ah', 'auktion', 'markt'], { cheat: false, usage: '[sell <preis>]', desc: 'Auktionshaus (Handel mit Spielern)', run(a) { if (a[0] === 'sell' || a[0] === 'verkaufen') return ahSell(num(a[1])); openGui('ah'); } });
cmd(['is', 'insel', 'island'], { cheat: false, usage: '[home|info|neu|besuchen <Name>|beitreten <Name>]', desc: 'Skyblock-Insel', complete: (i, last, args) => i >= 1 ? (/^neu$/i.test((args && args[0]) || '') ? ['klassisch', 'wueste', 'schnee', 'pilz', 'bestaetigen'] : NET.names().filter(n => n !== myName()).map(n => n.toLowerCase())) : ['home', 'info', 'neu', 'besuchen', 'beitreten', 'wert', 'top', 'einladen', 'rauswerfen', 'warp', 'warps', 'oeffentlich'], run(a, ctx) {
  const s = (a[0] || 'home').toLowerCase();
  if (s === 'besuchen' || s === 'visit') return ecoDo('isvisit', { to: a[1] });
  if (s === 'beitreten' || s === 'join') { if (a[2] !== 'bestaetigen') { ctx.out('Du ziehst auf die Insel von ' + (a[1] || '?') + ' und teilst sie dir mit ihr/ihm. Deine alte Insel bleibt bestehen. Tippe /is beitreten ' + (a[1] || 'Name') + ' bestaetigen', '#ffb070'); return; } return ecoDo('isjoin', { to: a[1] }); }
  if (s === 'info') return ecoDo('isinfo');
  if (s === 'neu' || s === 'reset') { const TPL = ['klassisch', 'wueste', 'schnee', 'pilz']; const tpl = TPL.includes((a[1] || '').toLowerCase()) ? a[1].toLowerCase() : 'klassisch'; const ok = a.includes('bestaetigen'); if (!ok) { ctx.out('Achtung: Du bekommst eine neue Insel. Vorlagen: klassisch, wueste, schnee, pilz. Tippe z. B. /is neu ' + tpl + ' bestaetigen', '#ffb070'); return; } player.inv.fill(null); updHotbar(); return ecoDo('isnew', { tpl }).then(() => giveStarter()); }
  return ecoDo('ishome');
} });
cmd(['generator', 'gen'], { cheat: false, usage: '[upgrade]', desc: 'Erzgenerator-Stufe', run(a, ctx) { if (a[0] === 'upgrade') return ecoDo('genup'); const L = myAcct().gen; ctx.out('Erzgenerator Stufe ' + L + '/' + GENMAX + ' · alle ' + genInterval(L).toFixed(1) + ' s · Upgrade: ' + (L < GENMAX ? fmt(genCost(L)) + ' Münzen (/gen upgrade)' : 'max')); } });
cmd(['cmdblock', 'befehlsblock'], { desc: 'Befehlsblock geben', run: (a, ctx) => { giveItem(38, 1); giveItem(39, 4); giveItem(40, 4); ctx.out('Befehlsblock, Knöpfe und Druckplatten erhalten'); } });
cmd(['mods'], { cheat: false, desc: 'Geladene Mods', run: (a, ctx) => { const l = (window.Blockwelt && Blockwelt.mods) || []; ctx.out(l.length ? 'Mods: ' + l.map(m => m.name + ' ' + (m.version || '')).join(', ') : 'Keine Mods geladen'); } });
let WORLD_CHEATED = false;

function sellSlot(i) { const s = player.inv[i]; if (!s) { errMsg('Nichts in der Hand'); return; } const p = PR[s.id] && PR[s.id][1]; if (!p) { errMsg(IT[s.id].name + ' kann man nicht verkaufen'); return; } player.inv[i] = null; updHotbar(); heldUpdate(); return ecoDo('sell', { items: [{ id: s.id, n: s.n }] }); }
function sellAll() { const items = []; player.inv.forEach((s, i) => { if (s && i >= 9 && PR[s.id] && PR[s.id][1] && !IT[s.id].tool) { items.push({ id: s.id, n: s.n }); player.inv[i] = null; } }); if (!items.length) { errMsg('Nichts Verkaufbares im Inventar (Hotbar wird nicht verkauft)'); return; } updHotbar(); return ecoDo('sell', { items }); }
function ahSell(price) { const s = held(); if (!s) { errMsg('Nimm den Gegenstand in die Hand'); return; } if (!(price > 0)) { errMsg('Preis angeben: /ah sell <preis>'); return; } if (WORLD_CHEATED && !NET.client) { errMsg('In Welten mit Cheats ist das Auktionshaus gesperrt'); return; } player.inv[player.sel] = null; updHotbar(); heldUpdate(); return ecoDo('ahsell', { item: { id: s.id, n: s.n, d: s.d }, price }); }

// ===================== Erzgenerator =====================
const genInterval = L => Math.max(.6, 3.2 - L * .32);
function genWeights(L) { const w = [[4, Math.max(30, 80 - L * 6)], [3, 10], [17, 6 + L], [18, 2 + L * 1.5], [19, Math.max(0, (L - 1) * 1.2)], [20, Math.max(0, (L - 2) * .6)], [31, L >= 4 ? 3 : 0]];
  // ab Stufe 6 Kupfer und Redstone, ab Stufe 9 Smaragd (wenn die Mods geladen sind)
  if (ITKEY.kupfererz) w.push([ITKEY.kupfererz, L >= 6 ? 2 + (L - 6) * 1.2 : 0]); if (ITKEY.redstone_erz) w.push([ITKEY.redstone_erz, L >= 6 ? 1.5 + (L - 6) : 0]); if (ITKEY.smaragderz) w.push([ITKEY.smaragderz, L >= 9 ? 1 + (L - 9) * .8 : 0]); return w; }
function genPick(L) { const w = genWeights(L); let t = w.reduce((a, b) => a + b[1], 0), r = Math.random() * t; for (const [id, v] of w) { if ((r -= v) < 0) return id; } return 4; }
function genTick(dt) {
  if (NET.client) return;
  for (const [k, g] of GENS) {
    const [x, y, z] = k.split(',').map(Number); if (!chunks.has(ck(x >> 4, z >> 4))) continue;
    if (getB(x, y + 1, z) !== 0) { g.t = 0; continue; }
    const L = (g.o && ECO.accounts[g.o]) ? ECO.accounts[g.o].gen : acctOf(LOCALKEY).gen;
    g.t += dt; if (g.t >= genInterval(L)) { g.t = 0; const id = genPick(L); setB(x, y + 1, z, id); const d = player.p.distanceTo(new V3(x, y, z)); if (d < 16) { sfx('place', { x: x + .5, y: y + 1.5, z: z + .5 }, .35, 1, 'stone'); particles(x + .5, y + 1.2, z + .5, [1, .6, .2], 3, .3, 2); } }
  }
}

// ===================== Setzlinge & Bäume =====================
function growTree(x, y, z, birch) {
  const th = 4 + Math.floor(Math.random() * 3) + (birch ? 1 : 0); for (let i = 1; i <= th + 1; i++) if (y + i >= WH || (getB(x, y + i, z) && !BD[getB(x, y + i, z)].leaves)) return false;
  const log = birch ? 10 : 7, lf = birch ? 12 : 9;
  for (let dy = th - 2; dy <= th + 1; dy++) { const r = dy >= th ? 1 : 2; for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) { if (Math.abs(dx) === r && Math.abs(dz) === r && (dy === th + 1 || Math.random() < .5)) continue; if (getB(x + dx, y + dy, z + dz) === 0) setB(x + dx, y + dy, z + dz, lf); } }
  for (let i = 0; i < th; i++) setB(x, y + i, z, log); if (getB(x, y - 1, z) === 1 || getB(x, y - 1, z) === 37) setB(x, y - 1, z, 2);
  return true;
}
function sapTick(dt) {
  if (NET.client) return;
  for (const [k, t] of SAPS) { const nt = t - dt; SAPS.set(k, nt); if (nt > 0) continue; const [x, y, z] = k.split(',').map(Number); if (!chunks.has(ck(x >> 4, z >> 4))) continue; const id = getB(x, y, z); SAPS.delete(k); const gf = BD[id] && BD[id].grow; if (!(gf ? gf(x, y, z) : growTree(x, y, z, id === 43))) SAPS.set(k, gf && BD[id].growRetry || 30); }
}

// ===================== Skyblock-Insel =====================
function placeIsland(ox, oz, owner, tpl) {
  const Y = 40; const put = (x, y, z, id) => setB(ox + x, Y + y, oz + z, id);
  for (let x = 0; x < 6; x++) for (let z = 0; z < 6; z++) { if (x > 2 && z > 2) continue; for (let dy = -2; dy <= 0; dy++) put(x, dy, z, dy === 0 ? 1 : 2); }
  put(1, -3, 1, 21); growTree(ox + 4, Y + 1, oz + 1, false); put(0, 0, 5, 41);
  const g = GENS.get(pk(ox, Y, oz + 5)); if (g) g.o = owner;
  put(2, 0, 4, 5); put(2, 0, 5, 5);
  EV.emit('islandCreated', { ox, oz, Y, owner, tpl: tpl || 'klassisch' });
  return [ox + 1.5, Y + 1, oz + 1.5];
}
function startCfg() { const B = window.Blockwelt || {}; return (B.pack ? B.pack.start : (B.cfg && B.cfg.start)) || null; }
function startItems(list) { for (const [k, n] of list || []) { let id = 0; try { id = itemArg(k); } catch (e) { } if (id) giveItem(id, n); } }
// Startausrüstung: Skyblock je nach Modpack (mods.json → start / packs.<id>.start), sonst das kleine Standardpaket
function giveStarter(kind) { const c = WTYPE === 'sky' ? startCfg() : null; if (!c) { [[42, 1], [142, 5], [27, 4], [2, 6]].forEach(([i, n]) => giveItem(i, n)); return; } startItems(kind === 'guest' ? (c.guest || c.inv) : c.inv); }
// Start-Truhe auf jeder neuen Skyblock-Insel – nur wenn das Modpack eine vorsieht (Vanilla-Skyblock)
EV.on('islandCreated', e => { const c = startCfg(); if (!c || !c.chest || !c.chest.length || !BD[64]) return; const x = e.ox, y = e.Y + 1, z = e.oz + 3; setB(x, y, z, 64);
  setTimeout(() => { if (!window.Blockwelt || !Blockwelt.truhen || getB(x, y, z) !== 64) return; for (const [k, n] of c.chest) { let id = 0; try { id = itemArg(k); } catch (er) { } if (id) Blockwelt.truhen.add(x, y, z, id, n); } }, 0); });

// ===================== Befehlsblock, Knopf, Druckplatte =====================
function runCmdBlock(k) { const c = CMDB.get(k); if (!c || !c.cmd) return; const [x, y, z] = k.split(',').map(Number); let out = ''; const ok = runCommand(c.cmd, { src: 'cmd', pos: new V3(x + .5, y + .5, z + .5), out: t => { out = t; } }); c.out = out || (ok ? 'Ausgeführt' : 'Fehlgeschlagen'); if (RULES.commandBlockOutput && out && c.mode === 0) addChat('[Befehlsblock] ' + out, '#9a9a9a'); }
function triggerAround(x, y, z) {
  const seen = new Set(); const look = (a, b, c) => { for (const [dx, dy, dz] of N6) if (getB(a + dx, b + dy, c + dz) === 38) seen.add(pk(a + dx, b + dy, c + dz)); }; look(x, y, z); look(x, y - 1, z);
  for (const k of seen) { if (!CMDB.has(k)) continue; const c = CMDB.get(k); c.pow = performance.now() + 1100; if (c.mode === 0) runCmdBlock(k); }
}
let cbT = 0;
function cmdTick(dt) {
  cbT -= dt; if (cbT < 0) { cbT = .5; const now = performance.now(); for (const [k, c] of CMDB) if (c.mode === 1 && (c.always || c.pow > now)) { const [x, y, z] = k.split(',').map(Number); if (Math.abs(x - player.p.x) < 96 && Math.abs(z - player.p.z) < 96) runCmdBlock(k); } }
  // Druckplatten
  if (player.gm !== 3 && player.alive) { const fx = Math.floor(player.p.x), fy = Math.floor(player.p.y + .05), fz = Math.floor(player.p.z); const k = pk(fx, fy, fz);
    if (getB(fx, fy, fz) === 40) { if (!PLATES.has(k)) { setB(fx, fy, fz, 40, getM(fx, fy, fz) | 4); sfx('door', { x: fx, y: fy, z: fz }, .6, 2.2); triggerAround(fx, fy, fz); EV.emit('plate', { x: fx, y: fy, z: fz }); } PLATES.set(k, .5); } }
  for (const [k, t] of PLATES) { const [x, y, z] = k.split(',').map(Number); const on = Math.floor(player.p.x) === x && Math.floor(player.p.y + .05) === y && Math.floor(player.p.z) === z; if (on) continue; const nt = t - dt; if (nt <= 0) { PLATES.delete(k); if (getB(x, y, z) === 40) { setB(x, y, z, 40, getM(x, y, z) & ~4); sfx('door', { x, y, z }, .5, 1.8); } } else PLATES.set(k, nt); }
}
function pressButton(x, y, z) {
  const m = getM(x, y, z); if (m & 4) return; setB(x, y, z, 39, m | 4); sfx('door', { x, y, z }, .7, 2.4); triggerAround(x, y, z); EV.emit('button', { x, y, z });
  setTimeout(() => { if (getB(x, y, z) === 39) setB(x, y, z, 39, getM(x, y, z) & ~4); }, 1000);
}

// ===================== Zusätzliche Oberflächen =====================
const EXTGUI = {}, EXTACT = {};
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
EXTGUI.cmd = () => ({ html: `<div class="gp panel" style="width:min(600px,94vw)"><h3>Befehlsblock</h3>
  <label class="lab" for="cbcmd">Befehl (ohne oder mit /)</label><input id="cbcmd" class="tin" maxlength="300" placeholder="z. B. give eichenstamm 16 · tp ~ ~10 ~ · say Hallo!">
  <div class="row3"><select id="cbmode" class="tin"><option value="0">Impuls – einmal pro Auslösung</option><option value="1">Wiederholen – alle 0,5 Sekunden</option></select>
  <label class="chk"><input type="checkbox" id="cbalw"> Immer aktiv</label></div>
  <p class="hint">Auslösen mit einem <b>Knopf</b> oder einer <b>Druckplatte</b> direkt daneben oder obendrauf. <b>~</b> bedeutet relativ zum Befehlsblock.</p>
  <p class="hint">Letzte Ausgabe: <span id="cbout"></span></p>
  <div class="row3"><button class="btn" data-act="cbrun">Jetzt testen</button><button class="btn go" data-act="cbsave">Fertig</button></div></div>`,
  after() { const c = CMDB.get(gui.key) || {}; $('cbcmd').value = c.cmd || ''; $('cbmode').value = String(c.mode || 0); $('cbalw').checked = !!c.always; $('cbout').textContent = c.out || '–'; $('cbcmd').focus(); } });
function cbStore() { const prev = CMDB.get(gui.key) || {}; const c = Object.assign(prev, { cmd: $('cbcmd').value.trim(), mode: +$('cbmode').value, always: $('cbalw').checked }); CMDB.set(gui.key, c); return c; }
EXTACT.cbrun = () => { cbStore(); runCmdBlock(gui.key); $('cbout').textContent = CMDB.get(gui.key).out || '–'; };
EXTACT.cbsave = () => { const c = cbStore(); if (c.always && c.mode === 0) runCmdBlock(gui.key); closeGui(); };
EXTGUI.gen = () => { const L = myAcct().gen; const w = genWeights(L); const tot = w.reduce((a, b) => a + b[1], 0);
  return { html: `<div class="gp panel" style="width:min(460px,94vw)"><h3>Erzgenerator – Stufe ${L}/${GENMAX}</h3><p class="hint">Erzeugt alle ${genInterval(L).toFixed(1)} s einen Block obendrauf, solange der Platz frei ist.</p>
  <div class="chances">${w.filter(x => x[1] > 0).map(([id, v]) => `<div><img src="${ICONURL[id]}" alt=""><span>${esc(IT[id].name)}</span><b>${(v / tot * 100).toFixed(1)} %</b></div>`).join('')}</div>
  ${L < GENMAX ? `<button class="btn go" data-act="genup">Verbessern für ${fmt(genCost(L))} Münzen</button>` : '<p>Höchste Stufe erreicht.</p>'}<p class="hint">Dein Geld: ${fmt(myAcct().money)} Münzen</p></div>` }; };
EXTACT.genup = () => ecoDo('genup');
EXTGUI.jobs = () => { const ac = myAcct(); return { html: `<div class="gp panel" style="width:min(640px,94vw)"><h3>Jobs (max. ${MAXJOBS})</h3><div class="jobs">${Object.entries(JOBS).map(([k, J]) => { const j = ac.jobs[k];
  return `<div class="job${j ? ' on' : ''}"><div><b>${esc(J.n)}</b>${j ? ` · Level ${j.lvl}` : ''}<br><span class="hint">${esc(J.d)}</span>${j ? `<div class="xp"><i style="width:${Math.min(100, j.xp / needXP(j.lvl) * 100)}%"></i></div>` : ''}</div><button class="btn${j ? '' : ' go'}" data-act="job" data-k="${k}" data-l="${j ? 1 : 0}">${j ? 'Verlassen' : 'Beitreten'}</button></div>`; }).join('')}</div>
  <p class="hint">Je höher das Level, desto mehr verdienst du (+7 % pro Level). Geld: ${fmt(ac.money)} Münzen</p></div>` }; };
EXTACT.job = el => ecoDo('job', { key: el.dataset.k, leave: el.dataset.l === '1' });
EXTGUI.shop = () => { const ids = Object.keys(PR).map(Number).filter(i => IT[i]).sort((a, b) => (PR[b][0] > 0) - (PR[a][0] > 0) || a - b);
  return { html: `<div class="gp panel" style="width:min(760px,96vw)"><h3>Shop · ${fmt(myAcct().money)} Münzen</h3><p class="hint">Linksklick: 1 kaufen · Umschalt+Links: 16 kaufen · Rechtsklick: 1 verkaufen · Umschalt+Rechts: alle verkaufen</p>
  <div class="shop">${ids.map(i => `<div class="si" data-act="shop" data-id="${i}" title="${esc(IT[i].name)}"><img src="${ICONURL[i]}" alt=""><span>${esc(IT[i].name)}</span><em>${PR[i][0] ? 'Kauf ' + fmt(PR[i][0]) : '–'}</em><em>${PR[i][1] ? 'Verk. ' + fmt(PR[i][1]) : '–'}</em></div>`).join('')}</div>
  <button class="btn" data-act="sellall">Alles aus dem Inventar verkaufen (ohne Hotbar)</button></div>` }; };
EXTACT.shop = (el, e) => { const id = +el.dataset.id; if (e.button === 2) { if (e.shiftKey) { const items = []; player.inv.forEach((s, i) => { if (s && s.id === id && PR[id][1]) { items.push({ id, n: s.n }); player.inv[i] = null; } }); if (items.length) ecoDo('sell', { items }); updHotbar(); } else { const i = player.inv.findIndex(s => s && s.id === id); if (i < 0 || !PR[id][1]) { errMsg('Nichts zum Verkaufen'); return; } player.inv[i].n--; if (!player.inv[i].n) player.inv[i] = null; updHotbar(); ecoDo('sell', { items: [{ id, n: 1 }] }); } } else ecoDo('buy', { id, n: e.shiftKey ? 16 : 1 }); };
EXTACT.sellall = () => sellAll();
let ahCache = null, ahLoading = false;
EXTGUI.ah = () => {
  if (!ahCache && !ahLoading) { ahLoading = true; (NET.client ? NET.eco('ahlist', {}) : Promise.resolve(ecoOp(LOCALKEY, 'ahlist'))).then(r => { ahCache = (r && r.data) || []; ahLoading = false; if (gui && gui.type === 'ah') renderGui(); }); }
  const L = ahCache || []; const s = held();
  return { html: `<div class="gp panel" style="width:min(720px,96vw)"><h3>Auktionshaus${NET.active ? ' – Server' : ' – Einzelspieler'}</h3>
  <p class="hint">${NET.active ? 'Hier handelst du mit allen Spielern auf diesem Server.' : 'Handel mit anderen Spielern gibt es auf einem Server (Hauptmenü → Multiplayer).'}</p>
  <div class="ah">${ahLoading && !ahCache ? '<p>Lädt …</p>' : L.length ? L.map(l => `<div class="ahr"><img src="${ICONURL[l.item.id]}" alt=""><span>${l.item.n}× ${esc(IT[l.item.id].name)}</span><span class="hint">von ${esc(l.sellerName)}</span><b>${fmt(l.price)} ⛁</b>${l.mine ? `<button class="btn" data-act="ahcancel" data-l="${l.lid}">Zurückziehen</button>` : `<button class="btn go" data-act="ahbuy" data-l="${l.lid}">Kaufen</button>`}</div>`).join('') : '<p class="hint">Noch keine Angebote.</p>'}</div>
  <h3 style="margin-top:14px">Verkaufen</h3><div class="row3">${s ? `<img src="${ICONURL[s.id]}" alt="" style="width:36px;image-rendering:pixelated"><span>${s.n}× ${esc(IT[s.id].name)}</span><input id="ahp" class="tin" type="number" min="1" placeholder="Preis" style="width:120px"><button class="btn go" data-act="ahsell">Einstellen</button>` : '<span class="hint">Nimm einen Gegenstand in die Hand (Hotbar), um ihn anzubieten.</span>'}</div>
  <button class="btn" data-act="ahref">Aktualisieren</button></div>` };
};
EXTACT.ahbuy = el => ecoDo('ahbuy', { lid: +el.dataset.l }).then(() => { ahCache = null; renderGui(); });
EXTACT.ahcancel = el => ecoDo('ahcancel', { lid: +el.dataset.l }).then(() => { ahCache = null; renderGui(); });
EXTACT.ahsell = () => { const p = num($('ahp').value || '0'); const r = ahSell(p); if (r) r.then(() => { ahCache = null; renderGui(); }); };
EXTACT.ahref = () => { ahCache = null; renderGui(); };
// Kreativ-Inventar
let creaFilter = '';
EXTGUI.crea = () => ({ html: '', after() { } });
function creativePanel() { const ids = Object.keys(IT).map(Number).filter(i => IT[i] && IT[i].name.toLowerCase().includes(creaFilter.toLowerCase()));
  return `<div class="gp panel"><h3>Kreativ – alle Gegenstände</h3><input id="crs" class="tin" placeholder="Suchen …" value="${esc(creaFilter)}"><div id="clist">${ids.map(i => `<div class="rc ok" data-act="crea" data-id="${i}" title="${esc(IT[i].name)}"><img src="${ICONURL[i]}" alt=""></div>`).join('')}</div><p class="hint" style="max-width:236px">Klick: Stapel nehmen · Umschalt: ins Inventar. Gegenstand hier ablegen = löschen.</p><div class="slot" data-act="trash" title="Mülleimer" style="background:#a55">🗑</div></div>`; }
EXTACT.crea = (el, e) => { const id = +el.dataset.id; const n = IT[id].stack; if (e.shiftKey) giveItem(id, n); else { cursor = { id, n }; if (IT[id].tool) cursor.d = IT[id].tool.dur; } renderGui(); };
EXTACT.trash = () => { cursor = null; renderGui(); };

// ===================== Tick =====================
// ===================== Spielzeit =====================
// Zählt, wie lange man auf dieser Welt gespielt hat (nur während das Spiel läuft, nicht im Menü). /spielzeit
const PLAY = { t: 0, shown: -1 };
const fmtTime = s => { s = Math.floor(s); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, sec = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(sec).padStart(2, '0'); };
const fmtLong = s => { s = Math.floor(s); const d = Math.floor(s / 86400), h = Math.floor(s / 3600) % 24, m = Math.floor(s / 60) % 60; return (d ? d + ' T ' : '') + (d || h ? h + ' h ' : '') + m + ' min'; };
const ptEl = document.createElement('div'); ptEl.id = 'playtime'; ptEl.title = 'Spielzeit auf dieser Welt';
ptEl.style.cssText = 'position:absolute;right:10px;bottom:10px;z-index:5;font:600 13px/1 Arial,sans-serif;color:#fff;text-shadow:1px 1px 0 #000;background:rgba(0,0,0,.35);padding:5px 8px;border-radius:6px;pointer-events:none';
document.getElementById('hud').appendChild(ptEl);
const ptMenu = document.createElement('p'); ptMenu.className = 'sub'; ptMenu.id = 'ptMenu'; ptMenu.style.margin = '4px 0 10px';
{ const h1 = document.querySelector('#menu h1'); if (h1 && h1.nextSibling) h1.parentNode.insertBefore(ptMenu, h1.nextSibling.nextSibling); }
function updPlaytime(force) { const s = Math.floor(PLAY.t); if (s !== PLAY.shown || force) { PLAY.shown = s; ptEl.textContent = '⏱ ' + fmtTime(s); ptMenu.textContent = s > 0 ? '⏱ Spielzeit auf dieser Welt: ' + fmtLong(s) : ''; } }
cmd(['spielzeit', 'playtime'], { usage: '', desc: 'Wie lange du schon auf dieser Welt spielst', cheat: false, run(a, ctx) { ctx.out('Spielzeit auf dieser Welt: ' + fmtLong(PLAY.t) + ' (' + fmtTime(PLAY.t) + ')'); } });
// ===================== Gras breitet sich aus =====================
// Wie in Minecraft: Erde mit Licht ≥ 9 darüber wird zu Gras, wenn in der Nähe (±1 seitlich, 3 tiefer bis 1 höher) ein Grasblock ist.
// Gras unter einem festen, lichtundurchlässigen Block wird wieder zu Erde.
let grassT = 0;
function grassTick(dt) {
  grassT -= dt; if (grassT > 0 || NET.client) return; grassT = .5; const rate = Math.max(1, (window.Blockwelt && Blockwelt.tickrate) || 1);
  const pcx = Math.floor(player.p.x / 16), pcz = Math.floor(player.p.z / 16);
  for (let cx = pcx - 4; cx <= pcx + 4; cx++) for (let cz = pcz - 4; cz <= pcz + 4; cz++) { const c = chunks.get(cx + ',' + cz); if (!c || !c.d) continue;
    for (let n = 0; n < 3 * rate; n++) { const x = cx * 16 + (Math.random() * 16 | 0), z = cz * 16 + (Math.random() * 16 | 0); let y = WH - 1; while (y > 0 && !getB(x, y, z)) y--;
      // Oberfläche oder knapp darunter prüfen (z. B. Erde unter Gras-Überhang)
      for (let yy = y; yy >= Math.max(0, y - 2); yy--) { const id = getB(x, yy, z); const above = BD[getB(x, yy + 1, z)];
        if (id === 1 && above && above.opaque && above.solid) { setB(x, yy, z, 2); break; }
        if (id !== 2 || (above && above.opaque) || BD[getB(x, yy + 1, z)].fluid) continue; if (lightAt(x, yy + 1, z) < 9) continue;
        let near = false; for (let dy = -3; dy <= 1 && !near; dy++) for (let dx = -1; dx <= 1 && !near; dx++) for (let dz = -1; dz <= 1 && !near; dz++) if ((dx || dz) && getB(x + dx, yy + dy, z + dz) === 1) near = true;
        if (near && Math.random() < .5) { setB(x, yy, z, 1); break; } } } }
}
function extTick(dt) { grassTick(dt); if (running && player.alive) PLAY.t += dt; updPlaytime(); weatherTick(dt); genTick(dt); sapTick(dt); cmdTick(dt); flushPay(dt); chatFade(); EV.emit('tick', dt); }
function extSave() { return { playtime: Math.floor(PLAY.t), cheats: CHEATS, diff: DIFF, rules: RULES, gm: player.gm, cmdb: [...CMDB], gens: [...GENS], saps: [...SAPS], placed: [...PLACED].slice(-20000), paid: [...PAIDPOS].slice(-20000), eco: ECO, cheated: WORLD_CHEATED, canFly: player.canFly, weather: [WEATHER.rain, WEATHER.t] }; }
function extReset() { PLAY.t = 0; PLAY.shown = -1; for (const md of MODELS.values()) scene.remove(md.root); MODELS.clear(); CMDB.clear(); GENS.clear(); SAPS.clear(); PLACED.clear(); PAIDPOS.clear(); PLATES.clear(); ECO = { accounts: {}, listings: [], islands: {}, nextL: 1 }; WORLD_CHEATED = false; ahCache = null; }
function extLoad(e) { PLAY.t = (e && e.playtime) || 0; PLAY.shown = -1;
  if (!e) return; CHEATS = e.cheats ?? true; DIFF = e.diff ?? 2; Object.assign(RULES, e.rules || {}); (e.cmdb || []).forEach(([k, v]) => CMDB.set(k, v)); (e.gens || []).forEach(([k, v]) => GENS.set(k, v)); (e.saps || []).forEach(([k, v]) => SAPS.set(k, v));
  (e.placed || []).forEach(k => PLACED.add(k)); (e.paid || []).forEach(k => PAIDPOS.add(k)); if (e.eco) ECO = e.eco; WORLD_CHEATED = !!e.cheated; player.canFly = !!e.canFly; player.gm = e.gm || 0; if (e.weather) { WEATHER.rain = e.weather[0]; WEATHER.t = e.weather[1]; WEATHER.k = WEATHER.rain ? 1 : 0; }
}

// ===================== Block-Modelle & Animationen =====================
// Blöcke mit BD[id].model werden nicht im Chunk gezeichnet, sondern als eigenes 3D-Modell, das sich bewegen kann.
const MODELS = new Map(), MODELDEF = {};
function registerModel(id, def) { MODELDEF[id] = def; BD[id].model = true; }
function modelSync(x, y, z, id) {
  const k = pk(x, y, z), cur = MODELS.get(k), def = MODELDEF[id], m = getM(x, y, z);
  if (cur && (cur.id !== id || cur.m0 !== (m & 3))) { scene.remove(cur.root); MODELS.delete(k); }
  if (!def) return; const md = MODELS.get(k);
  if (md) { md.target = def.state(x, y, z, m, k); return; }
  const o = def.build(x, y, z, m); const st = def.state(x, y, z, m, k); scene.add(o.root); o.anim(st);
  MODELS.set(k, { id, root: o.root, anim: o.anim, t: st, target: st, m0: m & 3, x, y, z, k });
}
function modelTick(dt) {
  for (const md of MODELS.values()) {
    const def = MODELDEF[md.id]; if (def.live) md.target = def.state(md.x, md.y, md.z, getM(md.x, md.y, md.z), md.k);
    if (md.t !== md.target) { const prev = md.t, sp = dt * (def.speed || 4); md.t = md.t < md.target ? Math.min(md.target, md.t + sp) : Math.max(md.target, md.t - sp); md.anim(sm(md.t)); if (def.onMove && md.t === md.target) def.onMove(md, prev); }
    md.root.visible = Math.abs(md.x - player.p.x) < RD * 16 + 8 && Math.abs(md.z - player.p.z) < RD * 16 + 8;
  }
}
function modelRescan() {
  for (const md of MODELS.values()) scene.remove(md.root); MODELS.clear();
  for (const [ck2, mm] of MODS) { const [cx, cz] = ck2.split(',').map(Number); for (const i in mm) { const id = mm[i]; if (!MODELDEF[id]) continue; const ii = +i; modelSync(cx * 16 + ii % 16, (ii / 256) | 0, cz * 16 + (((ii / 16) | 0) % 16), id); } }
}
const tileMats = {};
function tileMat(t) { return tileMats[t] || (tileMats[t] = new THREE.MeshLambertMaterial({ map: canvasTex(tileCanvas(t)), alphaTest: .5, side: THREE.DoubleSide })); }
// Türen: schwingen um die Angel
function doorModel(tile) { return { speed: 5, state: (x, y, z, m) => (m & 4) ? 1 : 0,
  build(x, y, z, m) {
    const f = m & 3, c = DOORB[f], o = DOORB[(f + 1) % 4]; const hx = (Math.max(c[0], o[0]) + Math.min(c[3], o[3])) / 2, hz = (Math.max(c[2], o[2]) + Math.min(c[5], o[5])) / 2;
    const ang = v => Math.atan2(-v[1], v[0]); const cc = [(c[0] + c[3]) / 2 - hx, (c[2] + c[5]) / 2 - hz], oc = [(o[0] + o[3]) / 2 - hx, (o[2] + o[5]) / 2 - hz]; let th = ang(oc) - ang(cc); th = Math.atan2(Math.sin(th), Math.cos(th));
    const root = new THREE.Group(); root.position.set(x + hx, y, z + hz); const mesh = new THREE.Mesh(new THREE.BoxGeometry(c[3] - c[0], 1, c[5] - c[2]), tileMat(T[tile])); mesh.position.set(cc[0], .5, cc[1]); root.add(mesh);
    return { root, anim: t => { root.rotation.y = th * t; } };
  } }; }
registerModel(24, doorModel('door_bottom')); registerModel(25, doorModel('door_top'));
// Falltür: klappt an der Kante hoch
registerModel(26, { speed: 6, state: (x, y, z, m) => (m & 4) ? 1 : 0,
  build(x, y, z, m) {
    const f = m & 3, th = 3 / 16; const P = [[.5, 1, 'x', Math.PI / 2, 0, -th], [1, .5, 'z', -Math.PI / 2, -th, 0], [.5, 0, 'x', -Math.PI / 2, 0, th], [0, .5, 'z', Math.PI / 2, th, 0]][f];
    const root = new THREE.Group(); root.position.set(x + P[0], y, z + P[1]); const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, th, 1), tileMat(T.trapdoor)); mesh.position.set(.5 - P[0], th / 2, .5 - P[1]); root.add(mesh);
    return { root, anim: t => { root.rotation[P[2]] = P[3] * t; root.position.set(x + P[0] + P[4] * t, y, z + P[1] + P[5] * t); } };
  } });

// ===================== Wetter: Regen =====================
// Wechselt zufällig zwischen klar (5–15 min) und Regen (2–5 min). Regen dunkelt den Himmel ab, löscht brennende Untote
// und füllt offene Fässer (Ex Nihilo). /weather clear|rain [sekunden]
const WEATHER = { rain: false, t: 400, k: 0 };
// Höchster Block, der Regen abhält (jeder feste Block, Glas, Laub, Wasser …) – auch durchsichtige Dächer zählen
const rainCache = new Map(); let rainCacheT = 0;
function rainTop(x, z) { const k = x + ',' + z; let v = rainCache.get(k); if (v !== undefined) return v; v = -1; for (let y = WH - 1; y >= 0; y--) { const b = BD[getB(x, y, z)]; if (b && b.id && (b.solid || b.leaves || b.shape === 'water')) { v = y; break; } } rainCache.set(k, v); return v; }
function underOpenSky(x, y, z) { return rainTop(x, z) <= y; }
let rainLines = null, rainSrc = null, rainGain = null;
function setWeather(rain, secs) { WEATHER.rain = rain; WEATHER.t = secs || (rain ? 120 + Math.random() * 180 : 300 + Math.random() * 600); if (NET.host) NET.broadcast({ t: 'weather', rain, secs: WEATHER.t }); EV.emit('weather', { rain }); }
function weatherTick(dt) {
  if (!NET.client) { WEATHER.t -= dt; if (WEATHER.t <= 0) setWeather(!WEATHER.rain); }
  WEATHER.k += ((WEATHER.rain ? 1 : 0) - WEATHER.k) * Math.min(1, dt * .4);
  rainCacheT -= dt; if (rainCacheT <= 0) { rainCacheT = .5; rainCache.clear(); }
  if (!rainLines) { const N = 700, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(N * 6), 3)); rainLines = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0x9fb8d8, transparent: true, opacity: 0, depthWrite: false })); rainLines.frustumCulled = false; rainLines.userData.d = Array.from({ length: N }, () => [Math.random() * 32 - 16, Math.random() * 24, Math.random() * 32 - 16, 14 + Math.random() * 6]); scene.add(rainLines); }
  rainLines.visible = WEATHER.k > .02; rainLines.material.opacity = .55 * WEATHER.k;
  if (rainLines.visible) { const a = rainLines.geometry.attributes.position.array, c = camera.position; let i = 0;
    for (const d of rainLines.userData.d) { d[1] -= d[3] * dt; let wx = Math.floor(c.x + d[0]), wz = Math.floor(c.z + d[2]); const top = rainTop(wx, wz) + 1; if (c.y + d[1] - 12 < top || d[1] < -12) { d[0] = Math.random() * 32 - 16; d[2] = Math.random() * 32 - 16; d[1] = 10 + Math.random() * 8; }
      const x = c.x + d[0], y = c.y + d[1] - 4, z = c.z + d[2]; const under = y < rainTop(Math.floor(x), Math.floor(z)) + 1; a[i++] = x; a[i++] = under ? -999 : y; a[i++] = z; a[i++] = x; a[i++] = under ? -999 : y - .55; a[i++] = z; }
    rainLines.geometry.attributes.position.needsUpdate = true; }
  if (AC && !rainSrc) { try { rainSrc = AC.createBufferSource(); rainSrc.buffer = NOISE; rainSrc.loop = true; const f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1400; rainGain = AC.createGain(); rainGain.gain.value = 0; rainSrc.connect(f); f.connect(rainGain); rainGain.connect(MG); rainSrc.start(); } catch (e) { } }
  if (rainGain) rainGain.gain.value = .16 * WEATHER.k * (player.p.y + 1 > rainTop(Math.floor(player.p.x), Math.floor(player.p.z)) ? 1 : .35);
}
cmd(['weather', 'wetter'], { usage: '<clear|rain> [sekunden]', desc: 'Wetter ändern', complete: () => ['clear', 'rain'], run(a, ctx) { const w = (a[0] || '').toLowerCase(); if (!['clear', 'rain', 'klar', 'regen'].includes(w)) { ctx.out('Wetter: ' + (WEATHER.rain ? 'Regen' : 'klar') + ', wechselt in ' + Math.round(WEATHER.t) + ' s'); return; } const r = w === 'rain' || w === 'regen'; if (NET.client) { NET.send({ t: 'setweather', rain: r }); return; } setWeather(r, a[1] ? num(a[1]) : 0); ctx.out('Wetter: ' + (r ? 'Regen' : 'klar')); } });
