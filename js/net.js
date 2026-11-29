// ===================== Multiplayer: Server im Browser, Beitritt per Code =====================
// Zwei Wege, gleiche Nachrichten:
//  • GitHub Pages / eigener Webspace: PeerJS (WebRTC, kostenloser Vermittlungsserver 0.peerjs.com)
//  • Als Claude-Artifact: der Live-Raum (room) von claude.ai
const NET_VER = 2;
const NET = {
  active: false, host: false, client: false, code: '', cheats: false, guestCheats: false, acct: { money: 0, jobs: {}, gen: 1 },
  tr: null, clients: {}, players: {}, bq: [], bqT: 0, posT: 0, plT: 0, timeT: 0, reqs: {}, rq: 1, hostName: '',
  // ---------- Transport ----------
  async transport() {
    const own = !(/(^|\.)(claude\.ai|claudeusercontent\.com|anthropic\.com)$/i.test(location.hostname) || location.origin === 'null');
    if ((!own || window.BW_TEST_ROOM) && window.claude && window.claude.use) { try { const room = await Promise.race([window.claude.use('room'), new Promise(r => setTimeout(() => r(null), 6000))]); if (room) return new RoomTransport(room); } catch (e) { } }
    return new PeerTransport();
  },
  async startHost(guestCheats, fixed) {
    const code = fixed || Array.from({ length: 6 }, () => 'ACDEFHJKLMNPQRTUVWXY3479'[Math.floor(Math.random() * 24)]).join('');
    this.tr = await this.transport(); this.tr.onmsg = (from, m) => this.onHostMsg(from, m); this.tr.onleave = id => this.dropClient(id);
    await this.tr.host(code); this.code = code; this.active = this.host = true; this.client = false; this.guestCheats = !!guestCheats; this.clients = {}; this.players = {}; this.hostName = myName();
    sysMsg('Server gestartet! Code: ' + code + '  – Freunde geben ihn unter „Multiplayer → Beitreten“ ein.'); showNetBadge(); return code;
  },
  async join(code, name) {
    code = code.trim().toUpperCase(); if (!/^[A-Z0-9]{6}$/.test(code)) throw new Error('Der Code hat 6 Zeichen'); this._noLost = false;
    this.tr = await this.transport(); this.tr.onmsg = (from, m) => this.onClientMsg(m); this.tr.onleave = id => { if (id === 'host' && !this._noLost) this.lost(); };
    await this.tr.join(code); this.code = code; this.client = this.active = true; this.host = false;
    return new Promise((res, rej) => { this._welcome = res; this.send({ t: 'hello', name, ver: NET_VER }); setTimeout(() => rej(new Error('Der Server antwortet nicht')), 15000); });
  },
  leave() { try { this.tr && this.tr.close(); } catch (e) { } this.active = this.host = this.client = false; this.players = {}; this.clients = {}; clearAvatars(); showNetBadge(); },
  lost() { if (!this.client) return; const code = this.code; this._keep = this._keep || keepState(); this.leave(); if (!code) { this._keep = null; errMsg('Verbindung zum Server verloren.'); setTimeout(() => { const s = loadGame(); startWorld(s); pause(); }, 300); return; }
    sysMsg(this._newHost ? 'Der Server zieht um zu ' + this._newHost + ' – verbinde neu …' : 'Verbindung verloren – versuche neu zu verbinden …'); this.rejoin(code); },
  rejoin(code, tries = 18) { let n = 0; const go = async () => { if (this.active) return; n++; try { await this.join(code, myName()); this._newHost = null; okMsg('Wieder verbunden!'); } catch (e) { this.leave(); if (this._backup && this._backup.code === code && n >= 2 && !this._newHost) { const b = this._backup; this._backup = null; sysMsg('Der Host ist weg – du übernimmst die Welt automatisch.'); this.takeover(Object.assign({}, b, { from: b.from })); return; } if (n < tries) { if (n % 3 === 0) sysMsg('Neuer Verbindungsversuch (' + n + '/' + tries + ') …'); setTimeout(go, 4000); } else { this._keep = null; errMsg('Server nicht mehr erreichbar.'); const s = loadGame(); startWorld(s); pause(); } } }; setTimeout(go, 1500); },
  takeover(m) { sysMsg('Du übernimmst den Server von ' + m.from + '. Die Welt wird geladen …'); try { const d = m.pack; const o = JSON.parse(d.save); const eco = o.ext && o.ext.eco; const meK = myName(), oldK = m.from;
          if (eco) { for (const map of ['accounts', 'islands']) { const M = eco[map]; if (!M) continue; const a = M['@ich'], b = M[meK]; if (a) M[oldK] = a; else delete M[oldK]; if (b) M['@ich'] = b; else delete M['@ich']; delete M[meK]; }
            eco.pinv = eco.pinv || {}; eco.pinv[oldK.toLowerCase()] = { inv: o.inv, hp: o.hp, food: o.food, p: o.p }; delete eco.pinv[meK.toLowerCase()]; }
          const k = keepState(); o.inv = k.inv; o.hp = k.hp; o.food = k.food; o.p = [k.p[0], k.p[1], k.p[2], player.yaw || 0, player.pitch || 0]; o.alive = true; d.save = JSON.stringify(o);
          const id = worldUnpack(d, (d.name || 'Welt') + ' (von ' + oldK + ')'); localStorage.setItem('bw-cur', id); localStorage.setItem('bw-hostcode', JSON.stringify({ code: m.code, cheats: !!m.cheats })); } catch (e) { errMsg('Übernahme fehlgeschlagen: ' + e.message); return; }
    this._noLost = true; WORLD_READY = false; this.leave(); setTimeout(() => location.reload(), 600); },
  // Host-Übergabe: die Welt geht an einen Mitspieler, der unter demselben Code weiter hostet; alle verbinden sich neu
  handover(name) { if (!this.host) throw new Error('Nur der Host kann den Server übergeben'); const id = this.idByName(name); if (!id) throw new Error('Spieler nicht online'); const target = this.clients[id].name; saveGame(); const pack = worldPack(WID); if (!pack) throw new Error('Kein Spielstand');
    this.sendTo(id, { t: 'handover', pack, code: this.code, from: myName(), cheats: this.guestCheats }); this.broadcast({ t: 'newhost', name: target }, id); sysMsg('Server wird an ' + target + ' übergeben …'); const code = this.code;
    setTimeout(() => { this._keep = keepState(); this.leave(); this._newHost = target; sysMsg('Du bist jetzt Gast bei ' + target + '.'); this.rejoin(code); }, 3000); },
  send(m) { if (this.tr) this.tr.send(this.host ? '*' : 'host', m); },
  sendTo(id, m) { if (this.tr) this.tr.send(id, m); },
  broadcast(m, except) { if (this.tr) this.tr.send('*', m, except); },
  // ---------- gemeinsame Funktionen ----------
  queueBlock(x, y, z, id, m) { this.bq.push([x, y, z, id, m]); },
  chat(text, raw) { if (this.client) this.send({ t: 'chat', text, raw: !!raw }); else { const line = raw ? text : '<' + (window.CHATTAG ? CHATTAG(LOCALKEY) : '') + myName() + '> ' + text; addChat(line); this.broadcast({ t: 'chat', line }); } },
  pm(to, text) { if (this.client) this.send({ t: 'pm', to, text }); else { const id = this.idByName(to); if (!id) { errMsg('Spieler nicht online'); return; } this.sendTo(id, { t: 'chat', line: '[' + myName() + ' → dir] ' + text, col: '#f0c8ff' }); addChat('[du → ' + to + '] ' + text, '#f0c8ff'); } },
  notify(to, msg) { if (to === LOCALKEY) { okMsg(msg); updMoney(); return; } const id = this.idByName(to); if (id) { this.sendTo(id, { t: 'chat', line: msg, col: '#a6f08a' }); this.sendTo(id, { t: 'acct', acct: pubAcct(acctOf(to)) }); } },
  eco(op, a) { return new Promise(res => { const q = this.rq++; this.reqs[q] = res; this.send({ t: 'eco', op, a, q }); setTimeout(() => { if (this.reqs[q]) { delete this.reqs[q]; res({ ok: false, msg: 'Keine Antwort vom Server' }); } }, 8000); }); },
  names() { return this.active ? Object.values(this.players).map(p => p.n) : [myName()]; },
  findPlayer(n) { return Object.values(this.players).find(p => p.n.toLowerCase() === String(n).toLowerCase()); },
  idByName(n) { return Object.keys(this.clients).find(id => this.clients[id].name.toLowerCase() === String(n).toLowerCase()); },
  // ---------- Host ----------
  onHostMsg(from, m) {
    const c = this.clients[from];
    if (m.t === 'hello') {
      let name = String(m.name || 'Gast').replace(/[^\wäöüÄÖÜß-]/g, '').slice(0, 16) || 'Gast'; const taken = n => n.toLowerCase() === myName().toLowerCase() || Object.values(this.clients).some(x => x.name.toLowerCase() === n.toLowerCase());
      let base = name, i = 2; while (taken(name)) name = base + i++;
      this.clients[from] = { name, p: [player.spawn[0], player.spawn[1], player.spawn[2], 0, 0], gm: 0 };
      ECO.pinv = ECO.pinv || {}; const saved = ECO.pinv[name.toLowerCase()] || null;
      this.sendTo(from, { t: 'welcome', saved, name, seed: SEED, wtype: WTYPE, pack: curPack(), mods: [...MODS], meta: [...META], dayT, rules: RULES, diff: DIFF, cheats: this.guestCheats, host: myName(), spawn: player.spawn, acct: pubAcct(acctOf(name)), ver: NET_VER });
      sysMsg(name + ' ist dem Server beigetreten.'); this.broadcast({ t: 'chat', line: name + ' ist dem Server beigetreten.', col: '#ffe27a' }, from); EV.emit('join', { name }); return;
    }
    if (!c) return;
    switch (m.t) {
      case 'pos': if (Array.isArray(m.p) && m.p.length === 5 && m.p.every(Number.isFinite)) { c.p = m.p; c.gm = m.gm | 0; c.h = IT[m.h] ? m.h : 0; c.s = m.s | 0; } break;
      case 'b': if (Array.isArray(m.l)) { const ok = [], back = []; for (const b of m.l.slice(0, 5000)) { if (Array.isArray(b) && b.length >= 5 && !EV.emit('netBlockCheck', { x: b[0], y: b[1], z: b[2], id: b[3], by: c.name })) { back.push([b[0], b[1], b[2], getB(b[0], b[1], b[2]), getM(b[0], b[1], b[2]) || 0]); continue; } this.applyBlock(b, c.name); ok.push(b); } if (ok.length) this.broadcast({ t: 'b', l: ok }, from); if (back.length) this.sendTo(from, { t: 'b', l: back }); } break;
      case 'chat': { const text = String(m.text || '').slice(0, 256); if (!EV.emit('chat', { text, from: c.name })) break; const line = m.raw ? text : '<' + (window.CHATTAG ? CHATTAG(c.name) : '') + c.name + '> ' + text; addChat(line); this.broadcast({ t: 'chat', line }); break; }
      case 'pm': { const text = String(m.text || '').slice(0, 256); if (String(m.to).toLowerCase() === myName().toLowerCase()) { addChat('[' + c.name + ' → dir] ' + text, '#f0c8ff'); break; } const id = this.idByName(m.to); if (id) this.sendTo(id, { t: 'chat', line: '[' + c.name + ' → dir] ' + text, col: '#f0c8ff' }); else this.sendTo(from, { t: 'chat', line: 'Spieler nicht online', col: '#ff8a7a' }); break; }
      case 'eco': { const r = ecoOp(c.name, String(m.op), m.a || {}); if (r.notify) r.notify.forEach(n => this.notify(n.to, n.msg)); delete r.notify; this.sendTo(from, { t: 'ecoR', q: m.q, r }); break; }
      case 'keep': if (m.k && Array.isArray(m.k.inv) && m.k.inv.length === 36) { ECO.pinv = ECO.pinv || {}; ECO.pinv[c.name.toLowerCase()] = m.k; } break;
      case 'setweather': if (this.guestCheats) setWeather(!!m.rain); break;
      case 'settime': if (this.guestCheats && Number.isFinite(m.v)) { dayT = ((m.v % 1) + 1) % 1; this.broadcast({ t: 'time', v: dayT }); } break;
      default: EV.emit('netHost', { from, c, m });
    }
  },
  applyBlock(b, owner) { if (!Array.isArray(b) || b.length < 5 || !b.every(Number.isFinite)) return; const [x, y, z, id, m] = b; if (y < 0 || y >= WH || !BD[id]) return; setB(x, y, z, id, m || undefined, true); if (m) META.set(pk(x, y, z), m); if (id === 41 && owner) { const g = GENS.get(pk(x, y, z)); if (g) g.o = owner; } },
  dropClient(id) { const c = this.clients[id]; if (!c) return; delete this.clients[id]; sysMsg(c.name + ' hat den Server verlassen.'); this.broadcast({ t: 'chat', line: c.name + ' hat den Server verlassen.', col: '#ffe27a' }); EV.emit('leave', { name: c.name }); },
  // ---------- Client ----------
  onClientMsg(m) {
    switch (m.t) {
      case 'welcome': {
        if (m.ver !== NET_VER) { errMsg('Andere Spielversion als der Server'); }
        if (typeof m.pack === 'string' && m.pack !== curPack()) { const pn = m.pack ? ((Blockwelt.packs[m.pack] || {}).name || m.pack) : 'Vanilla'; sysMsg('Der Server spielt mit „' + pn + '“ – dein Spiel wechselt das Modpack und verbindet sich neu …'); try { localStorage.setItem('bw-pack', JSON.stringify(m.pack)); localStorage.setItem('bw-autojoin', this.code || ''); } catch (e) { } this.leave(); setTimeout(() => location.reload(), 900); return; }
        NET.cheats = !!m.cheats; NET.acct = m.acct; NET.hostName = m.host;
        try { localStorage.setItem('bw-name', m.name); } catch (e) { }
        resetWorld(m.seed); WTYPE = m.wtype; extReset(); m.mods.forEach(([k, v]) => MODS.set(k, v)); m.meta.forEach(([k, v]) => META.set(k, v)); dayT = m.dayT; Object.assign(RULES, m.rules || {}); DIFF = m.diff ?? 2;
        player.spawn = m.spawn; player.p.set(...m.spawn); player.inv = Array(36).fill(null); player.hp = 20; player.food = 20; player.alive = true; player.gm = 0;
        prepareWorld(); updModeHud(); sysMsg('Verbunden mit dem Server von ' + m.host + '. Viel Spaß!'); showNetBadge();
        const keep = this._keep || m.saved; this._keep = null; if (keep) restoreState(keep); else
        if (WTYPE === 'sky') ecoDo('ishome').then(() => { giveStarter('guest'); addChat('Du bist auf der gemeinsamen Spawninsel. Eine eigene Insel bekommst du mit /is neu – Teams und Chunk-Claims auf der Karte (M).', '#ffe27a'); }); else giveStarter();
        if (this._welcome) this._welcome(); break;
      }
      case 'b': for (const b of m.l || []) this.applyBlock(b); break;
      case 'newhost': this._newHost = m.name; sysMsg('Der Host übergibt den Server an ' + m.name + '. Gleich wird neu verbunden.'); break;
      case 'handover': this.takeover(m); break;
      case 'backup': if (m.pack && m.code) { this._backup = m; } break;
      case 'succ': this._succ = m.name; break;
      case 'chat': addChat(String(m.line || ''), m.col); break;
      case 'pl': this.players = m.l || {}; break;
      case 'time': if (Number.isFinite(m.v)) dayT = m.v; if (typeof m.rain === 'boolean') WEATHER.rain = m.rain; break;
      case 'weather': WEATHER.rain = !!m.rain; WEATHER.t = m.secs || 120; break;
      case 'acct': this.acct = m.acct; updMoney(); break;
      case 'ecoR': { const f = this.reqs[m.q]; if (f) { delete this.reqs[m.q]; f(m.r); } break; }
      default: EV.emit('netClient', m);
    }
  },
  tick(dt) {
    if (!this.active) return;
    this.bqT -= dt; if (this.bq.length && this.bqT <= 0) { this.bqT = .05; const l = this.bq.splice(0, 2000); if (this.host) this.broadcast({ t: 'b', l }); else this.send({ t: 'b', l }); }
    if (this.host) { this.bkT = (this.bkT ?? 30) - dt; if (this.bkT <= 0) { this.bkT = 90; const ids = Object.keys(this.clients); if (ids.length) { try { saveGame(); const pack = worldPack(WID); if (pack) { this.sendTo(ids[0], { t: 'backup', pack, code: this.code, from: myName(), cheats: this.guestCheats }); this.broadcast({ t: 'succ', name: this.clients[ids[0]].name }); } } catch (e) { } } } }
    this.keepT = (this.keepT || 0) - dt; if (this.client && this.keepT <= 0) { this.keepT = 15; this.send({ t: 'keep', k: keepState() }); }
    this.posT -= dt; if (this.posT <= 0 && this.client) { this.posT = .1; this.send({ t: 'pos', p: [+player.p.x.toFixed(2), +player.p.y.toFixed(2), +player.p.z.toFixed(2), +player.yaw.toFixed(2), +player.pitch.toFixed(2)], gm: player.gm, h: held() ? held().id : 0, s: SWINGN }); }
    if (this.host) {
      this.plT -= dt; if (this.plT <= 0) { this.plT = .1; const l = { host: { n: myName(), p: [+player.p.x.toFixed(2), +player.p.y.toFixed(2), +player.p.z.toFixed(2), +player.yaw.toFixed(2), +player.pitch.toFixed(2)], gm: player.gm, h: held() ? held().id : 0, s: SWINGN } }; for (const id in this.clients) l[id] = { n: this.clients[id].name, p: this.clients[id].p, gm: this.clients[id].gm, h: this.clients[id].h || 0, s: this.clients[id].s || 0 }; this.players = l; this.broadcast({ t: 'pl', l }); }
      this.timeT -= dt; if (this.timeT <= 0) { this.timeT = 3; this.broadcast({ t: 'time', v: dayT, rain: WEATHER.rain }); }
    }
    updAvatars(dt);
  }
};

function keepState() { return { inv: player.inv.map(s => s ? Object.assign({}, s) : null), hp: player.hp, food: player.food, p: [+player.p.x.toFixed(2), +player.p.y.toFixed(2), +player.p.z.toFixed(2)] }; }
function restoreState(k) { if (Array.isArray(k.inv) && k.inv.length === 36) player.inv = k.inv.map(s => s && IT[s.id] ? s : null); if (k.hp > 0) player.hp = Math.min(20, k.hp); if (k.food >= 0) player.food = k.food; if (Array.isArray(k.p) && k.p.every(Number.isFinite)) player.p.set(k.p[0], k.p[1] + .1, k.p[2]); updHotbar(); updStats(); }
class PeerTransport {
  async lib() { if (window.Peer) return; await new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js'; s.onload = res; s.onerror = () => rej(new Error('PeerJS konnte nicht geladen werden')); document.head.appendChild(s); }); }
  async host(code) { await this.lib(); this.conns = {}; await new Promise((res, rej) => { this.peer = new Peer('blockwelt-' + code); this.peer.on('open', res); this.peer.on('error', e => { if (!this.up) rej(new Error('Server-Start fehlgeschlagen: ' + e.type)); else console.warn('[PeerJS]', e.type); }); this.peer.on('open', () => this.up = true); });
    this.peer.on('disconnected', () => { setTimeout(() => { try { if (this.peer && !this.peer.destroyed) this.peer.reconnect(); } catch (e) { } }, 1000); });
    this.peer.on('connection', conn => { conn.on('open', () => { this.conns[conn.peer] = conn; }); conn.on('data', d => this.onmsg(conn.peer, d)); conn.on('close', () => { delete this.conns[conn.peer]; this.onleave(conn.peer); }); }); }
  async join(code) { await this.lib(); await new Promise((res, rej) => { const to = setTimeout(() => rej(new Error('Keine Antwort vom Server. Läuft er noch, und spielt ihr beide auf derselben Seite (beide GitHub oder beide claude.ai)?')), 20000); const ok = () => { clearTimeout(to); res(); }; this.peer = new Peer(); this.peer.on('error', e => { clearTimeout(to); rej(new Error(e.type === 'peer-unavailable' ? 'Kein Server mit diesem Code gefunden. Prüf den Code, und spielt beide auf derselben Seite (beide GitHub oder beide claude.ai).' : 'Verbindung fehlgeschlagen: ' + e.type)); });
    this.peer.on('open', () => { this.conn = this.peer.connect('blockwelt-' + code, { reliable: true }); this.conn.on('open', ok); this.conn.on('data', d => this.onmsg('host', d)); this.conn.on('close', () => this.onleave('host')); }); }); }
  send(to, m, except) { if (this.conn) { this.conn.open && this.conn.send(m); return; } if (to === '*') { for (const id in this.conns) if (id !== except && this.conns[id].open) this.conns[id].send(m); } else if (this.conns[to] && this.conns[to].open) this.conns[to].send(m); }
  close() { try { this.peer && this.peer.destroy(); } catch (e) { } }
}
class RoomTransport {
  constructor(room) { this.room = room; this.parts = {}; this.k = 0; this.q = []; }
  async open(code, isHost) {
    this.r = await this.room.join('bw-' + code.toLowerCase()); this.isHost = isHost;
    this.r.on('net', msg => this.incoming(msg)); await this.r.presence({ bw: isHost ? 'host' : 'client' });
    this.r.onPeers(ch => { for (const p of ch.left) { if (this.isHost) this.onleave(p.peer); else if (p.peer === this.hostPeer) this.onleave('host'); } this.findHost(); });
    this.pump = setInterval(() => this.flush(), 34);
  }
  findHost() { const h = this.r.peers().find(p => p.presence && p.presence.bw === 'host' && !p.sameTab); if (h) this.hostPeer = h.peer; return h; }
  me() { const m = this.r.peers().find(p => p.sameTab); return m ? m.peer : null; }
  async host(code) { await this.open(code, true); }
  async join(code) { await this.open(code, false); for (let i = 0; i < 40 && !this.findHost(); i++) await new Promise(r => setTimeout(r, 250)); if (!this.hostPeer) { this.close(); throw new Error('Kein Server mit diesem Code gefunden'); } }
  send(to, m, except) { const s = JSON.stringify(m); const id = (this.k++).toString(36); const n = Math.ceil(s.length / 3000) || 1; for (let i = 0; i < n; i++) this.q.push({ to: to === 'host' ? 'host' : to, ex: except || null, k: id, i, n, s: s.slice(i * 3000, (i + 1) * 3000) }); }
  flush() { for (let i = 0; i < 2 && this.q.length; i++) this.r.emit('net', this.q.shift()).catch(() => { }); if (this.q.length > 400) this.q.splice(0, this.q.length - 400); }
  incoming(msg) {
    if (msg.sameTab) return; const d = msg.data; if (!d || typeof d.s !== 'string') return; const me = this.me();
    if (this.isHost) { if (d.to !== 'host') return; } else { if (d.to !== '*' && d.to !== me) return; if (d.ex && d.ex === me) return; if (msg.peer !== this.hostPeer) return; }
    const key = msg.peer + ':' + d.k; let p = this.parts[key]; if (!p) p = this.parts[key] = { n: d.n, got: 0, a: [] }; if (p.a[d.i] === undefined) { p.a[d.i] = d.s; p.got++; }
    if (p.got === p.n) { delete this.parts[key]; let o; try { o = JSON.parse(p.a.join('')); } catch (e) { return; } this.onmsg(this.isHost ? msg.peer : 'host', o); }
  }
  close() { clearInterval(this.pump); try { this.r && this.r.leave(); } catch (e) { } }
}

// ---------- Andere Spieler darstellen ----------
const avatars = {};
function nameTag(n) { const c = document.createElement('canvas'); c.width = 256; c.height = 48; const g = c.getContext('2d'); g.fillStyle = 'rgba(0,0,0,.45)'; g.font = '600 28px Arial,sans-serif'; const w = g.measureText(n).width + 20; g.fillRect(128 - w / 2, 4, w, 40); g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText(n, 128, 34); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(c), depthTest: false, transparent: true })); s.scale.set(2, .375, 1); s.renderOrder = 20; return s; }
const AV_R = 0; // Index des rechten Arms im Avatar
function makeAvatar(n) {
  let h = 0; for (const ch of n) h = (h * 31 + ch.charCodeAt(0)) | 0; const hue = Math.abs(h) % 360; const shirt = new THREE.Color().setHSL(hue / 360, .55, .5);
  const sh = [shirt.r * 255, shirt.g * 255, shirt.b * 255]; const g = new THREE.Group(); const skinC = [214, 162, 124];
  const legs = [-2, 2].map(x => part(g, 4 * P, 12 * P, 4 * P, mat(skin('pants' + hue, [50, 60, 90])), x * P, 12 * P, 0, 't'));
  part(g, 8 * P, 12 * P, 4 * P, mat(skin('shirt' + hue, sh)), 0, 18 * P, 0);
  const arms = [-6, 6].map(x => part(g, 4 * P, 12 * P, 4 * P, mat(skin('arm' + hue, skinC, c => R(c, 0, 0, 32, 12, rgb(sh)))), x * P, 24 * P, 0, 't'));
  const head = part(g, 8 * P, 8 * P, 8 * P, mats(skin('hair' + hue, [70, 45, 30]), skin('face' + hue, skinC, c => { R(c, 0, 0, 32, 8, '#463020'); R(c, 6, 14, 6, 4, '#fff'); R(c, 20, 14, 6, 4, '#fff'); R(c, 9, 14, 3, 4, '#335'); R(c, 20, 14, 3, 4, '#335'); R(c, 11, 24, 10, 2, '#a06a5a'); })), 0, 28 * P, 0);
  const tag = nameTag(n); tag.position.y = 2.25; g.add(tag); scene.add(g); return { g, legs, arms, head, ph: 0, lp: null };
}
function updAvatars(dt) {
  const seen = new Set(); const myId = NET.host ? 'host' : null;
  for (const id in NET.players) {
    const pl = NET.players[id]; if (id === myId) continue; if (NET.client && pl.n === myName()) continue; seen.add(id);
    let a = avatars[id]; if (!a || a.n !== pl.n) { if (a) scene.remove(a.g); a = avatars[id] = makeAvatar(pl.n); a.n = pl.n; a.g.position.set(pl.p[0], pl.p[1], pl.p[2]); }
    const tx = pl.p[0], ty = pl.p[1], tz = pl.p[2]; const k = Math.min(1, dt * 12); const ox = a.g.position.x, oz = a.g.position.z;
    a.g.position.x += (tx - ox) * k; a.g.position.y += (ty - a.g.position.y) * k; a.g.position.z += (tz - oz) * k; a.g.rotation.y = pl.p[3] + Math.PI; a.head.rotation.x = -pl.p[4] * .6;
    const sp = Math.hypot(a.g.position.x - ox, a.g.position.z - oz) / Math.max(dt, .001); a.ph += sp * dt * 5; const sw = Math.sin(a.ph) * Math.min(.8, sp * .25);
    a.legs[0].rotation.x = sw; a.legs[1].rotation.x = -sw; a.arms[0].rotation.x = -sw; a.arms[1].rotation.x = sw; a.g.visible = pl.gm !== 3;
    // Gegenstand in der rechten Hand + Schlag-Animation
    if ((pl.h || 0) !== a.hid) { a.hid = pl.h || 0; if (a.hm) { a.arms[AV_R].remove(a.hm); a.hm = null; } if (a.hid && IT[a.hid]) { const it = IT[a.hid]; const blk = it.block && (BD[it.block].shape === 'cube' || it.block === 23); const hm = itemMesh(a.hid, blk ? .3 : .55); const w = new THREE.Group(); w.add(hm); if (blk) { w.position.set(0, -11 * P, -3 * P); hm.rotation.set(.3, .7, 0); } else { w.position.set(0, -10 * P, -2 * P); hm.rotation.set(0, Math.PI / 2, -.7); } a.arms[AV_R].add(w); a.hm = w; } }
    if ((pl.s || 0) !== a.sn) { if (a.sn !== undefined) a.swT = .3; a.sn = pl.s || 0; }
    if (a.swT > 0) { a.swT = Math.max(0, a.swT - dt); const k2 = Math.sin((1 - a.swT / .3) * Math.PI); a.arms[AV_R].rotation.x = -k2 * 1.6; a.arms[AV_R].rotation.z = k2 * .25; } else a.arms[AV_R].rotation.z = 0;
    { const d = a.g.position.distanceTo(player.p); const tag = a.g.children.find(c => c.isSprite); if (tag) { tag.material.fog = false; const k = Math.max(1, d / 14); tag.scale.set(2 * k, .375 * k, 1); tag.position.y = 2.25 + (k - 1) * .3; const dm = Math.round(d / 5) * 5; if (a.dm !== dm && d > 24) { a.dm = dm; if (!a.tagD) { a.tagD = nameTag(pl.n + ' · ' + dm + ' m'); a.tagD.material.fog = false; a.g.add(a.tagD); } else { const nt = nameTag(pl.n + ' · ' + dm + ' m'); if (a.tagD.material.map) a.tagD.material.map.dispose(); a.tagD.material.map = nt.material.map; a.tagD.material.needsUpdate = true; } } if (a.tagD) { a.tagD.visible = d > 24; tag.visible = d <= 24; a.tagD.scale.copy(tag.scale); a.tagD.position.y = tag.position.y; } } }
  }
  for (const id in avatars) if (!seen.has(id)) { scene.remove(avatars[id].g); delete avatars[id]; }
}
function clearAvatars() { for (const id in avatars) { scene.remove(avatars[id].g); delete avatars[id]; } }
function showNetBadge() { const b = document.getElementById('netb'); if (!b) return; if (NET.host) { b.textContent = 'Server-Code: ' + NET.code + ' · ' + (Object.keys(NET.clients).length + 1) + ' online'; b.style.display = 'block'; } else if (NET.client) { b.textContent = 'Online · Server von ' + NET.hostName; b.style.display = 'block'; } else b.style.display = 'none'; }
