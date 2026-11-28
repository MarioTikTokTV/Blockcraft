# Mods für Blockwelt schreiben

Eine Mod ist eine einzelne JavaScript-Datei im Ordner `mods/`. Der **Mod-Loader** (`js/modloader.js`) lädt beim Start zuerst alle Dateien aus `mods/mods.json`, danach startet das Spiel.

## 1. Neue Mod anlegen
1. Datei `mods/meinemod.js` erstellen
2. In `mods/mods.json` eintragen:
```json
{ "mods": ["minimap.js", "meinemod.js"] }
```
3. Seite neu laden. Im Hauptmenü unter **Mods** kannst du jede Mod an- und ausschalten.

Spieler können außerdem eigene `.js`-Mods direkt im Menü laden („Eigene Mod-Datei laden“). Diese werden im Browser gespeichert. **Nur Mods aus vertrauenswürdigen Quellen laden**, denn eine Mod kann alles tun, was das Spiel kann.

## 2. Grundgerüst
```js
Blockwelt.mod({ id: 'hallo', name: 'Hallo-Mod', version: '1.0', author: 'Du', description: 'Begrüßt dich' }, api => {
  api.on('worldStart', () => api.ui.sys('Hallo aus meiner Mod!'));
});
```

## 3. API-Übersicht (`api` = `window.Blockwelt`)

### Ereignisse – `api.on(name, fn)`
Gibt `fn` **`false`** zurück, wird die Aktion abgebrochen (wo sinnvoll).

| Ereignis | Daten | abbrechbar |
|---|---|---|
| `tick` | `dt` (Sekunden) | – |
| `worldStart` | `{ wtype, seed }` | – |
| `blockBreak` / `blockBroken` | `{ x, y, z, id, harvest }` | ja / – |
| `blockPlace` / `blockPlaced` | `{ x, y, z, id }` | ja / – |
| `interact` | `{ x, y, z, id }` (Rechtsklick auf Block) | ja |
| `mobKill` | `{ type, mob }` | – |
| `death` / `respawn` | `{ reason, pos }` / `{}` | – |
| `chat` | `{ text, from }` | ja |
| `command` | `{ name, args, ctx }` | ja |
| `key` | `{ code, key, shift, ctrl }` | ja |
| `gamemode` | Modus 0–3 | – |
| `join` / `leave` | `{ name }` (nur Host) | – |
| `button` / `plate` | `{ x, y, z }` | – |
| `useItem` | `{ id, target }` (Rechtsklick mit Gegenstand, der kein Block ist) | – |
| `interactMob` | `{ mob, stack }` (Rechtsklick auf Kreatur) | ja = behandelt |
| `playerDamage` | `{ n, from, mob, type }` – `n` darf geändert werden (Rüstung) | ja |
| `playerAttack` / `playerHit` | `{ dmg, mob, stack }` / `{ mob, stack }` | – |
| `blockDrops` | `{ x, y, z, id, m, drop, n }` – Beute ändern | – |
| `blockSet` | `{ x, y, z, id, old, remote }` (jede Blockänderung) | – |
| `chunkGenerated` | `{ c, X, Z, I }` – Welt verzieren (z. B. Erze, Pflanzen) | – |
| `furnaceTake`, `harvest`, `enchanted`, `weather` | Ofen-Ausgabe, Ernte, Verzauberung, Wetterwechsel | – |

### Welt – `api.world`
`get(x,y,z)` · `set(x,y,z,id[,meta])` · `meta(x,y,z)` · `top(x,z)` · `breakBlock(x,y,z,drops)` · `type` · `seed` · `time` (0–1, setzbar)

### Spieler & Szene
`api.player` (Position `p`, `inv`, `hp`, `food`, `gm` …) · `api.scene` · `api.camera` · `api.THREE` · `api.net` (Multiplayer-Status)

### Oberfläche – `api.ui`
`toast(text)` · `chat(text, farbe)` · `sys(text)` · `error(text)` · `hud(id, css)` liefert ein eigenes HUD-Element · `gui(typ, render, aktionen)` für eigene Fenster

### Inhalte
```js
// Block mit eigener 32×32-Textur
const id = api.block({
  key: 'rubinblock', name: 'Rubinblock', hardness: 3, tool: 'pick', tier: 2, light: false,
  price: [0, 50],                       // [Kaufpreis im Shop, Verkaufspreis]
  textures: { all: (x, y) => [200 + api.hash(x, y, 1) * 50, 20, 40] }   // oder { top, side, bottom }
});
// Gegenstand mit gezeichnetem Symbol
const rubin = api.itemDef({ key: 'rubin', name: 'Rubin', price: [0, 30],
  icon: (g, d) => d.poly(g, [[16, 4], [27, 13], [16, 28], [5, 13]], [220, 30, 60], true) });
api.recipe(['RRR', 'RRR', 'RRR'], { R: 'rubin' }, 'rubinblock', 1);
api.smelt('rubinerz', 'rubin');
api.command({ name: 'hallo', usage: '[name]', desc: 'Sagt Hallo', cheat: false, run: (args, ctx) => ctx.out('Hallo ' + (args[0] || 'Welt')) });
api.keybind('KeyG', () => api.ui.toast('G gedrückt!'), 'Beispieltaste');
// Animiertes Blockmodell (wie der Truhendeckel): Block wird nicht im Chunk gezeichnet, sondern als 3D-Modell
api.model(id, { speed: 5, live: false, state: (x, y, z, meta) => (meta & 4) ? 1 : 0,
  build: (x, y, z, meta) => { const root = new api.THREE.Group(); /* … */ return { root, anim: t => { /* t von 0 bis 1 */ } }; } });
// Lichtquelle mit eigener Stärke: api.block({ …, light: [0.7, 7] })   // [Helligkeit 0–1, Reichweite in Blöcken]
api.job('fischer', { n: 'Fischer', d: 'Fische fangen', brk: { 22: 1 } });
```
Weitere Hilfen: `api.item('name')` → ID, `api.give('steak', 5)`, `api.run('/time set day')`, `api.sound('pop')`, `api.storage('meineid')` (`get`/`set` im Browser), `api.hash(x, y, seed)` (Rauschen für Texturen).

## 4. Modpacks
In `mods/mods.json` können unter `packs` ganze Modpacks stehen. Im Menü wählt man eines aus; seine Mods werden zusätzlich zu den normalen geladen.
```json
"packs": { "exnihilo": { "name": "Ex Nihilo – Aus dem Nichts", "world": "sky", "mods": ["exnihilo/exnihilo.js", "exnihilo/quests.js"] } }
```
Eigene Rezeptarten fürs Rezeptbuch: `api.recipes.push({ type: 'Sieb', station: blockId, in: [[id, n]], out: [[id, n, chance]], note })`.

Wichtig: Gib neuen Blöcken und Gegenständen **feste IDs** (`id: 70`, `id: 320` …), damit Spielstände auch dann stimmen, wenn Mods an- oder ausgeschaltet werden. Freie Bereiche: Blöcke 70–99, Gegenstände 320–399.

## 5. Mitgelieferte Mods
| Datei | Funktion | Tasten/Befehle |
|---|---|---|
| `truhen.js` | Truhen mit 27 Plätzen (8 Bretter im Ring), Umschalt+Klick verschiebt | Rechtsklick |
| `jei.js` | Rezeptbuch wie JEI: Rezept und Verwendung jedes Gegenstands, Sieb-/Ofen-/Mob-Infos | R, U (im Inventar), J, `/rezept` |
| `questbook.js` | Questbuch mit Kapiteln (auch wiederholbare Lieferquests), API für Mods | B, `/quests` |
| `farming.js` | Hacken, Ackerboden, Weizen, Karotten, Kartoffeln, Zuckerrohr, Brot, Papier, Knochenmehl, Job „Bauer“ | Rechtsklick |
| `xp.js` | XP-Kugeln (Kreaturen, Erze, Ofen, Handel), Spielerlevel, Erfahrungsleiste | `/xp` |
| `ruestung.js` | 16 Rüstungsteile (Leder/Eisen/Gold/Diamant), Rüstungsplätze im Inventar, Schutz | Rechtsklick zum Anziehen |
| `verzaubern.js` | Verzauberungstisch, Bücherregal, Amboss, Lapislazuli(-erz), Bücher, 14 Verzauberungen | Rechtsklick, `/enchant` |
| `dorfbewohner.js` | Dorfbewohner (nur per Spawn-Ei), Arbeitsblöcke, Berufe, Handel, Level | Rechtsklick |
| `minimap.js` | Karte oben rechts mit Tieren, Monstern, Mitspielern | M, N |
| `infohud.js` | Koordinaten, Himmelsrichtung, Uhrzeit, FPS | H |
| `waypoints.js` | Orte speichern, schwebende Markierungen | `/wp set|del|list|tp` |
| `veinminer.js` | Schleichen + Abbauen: ganze Erzader/ganzer Baum | Umschalt |
| `ultimine.js` | ^ halten + abbauen: alle zusammenhängenden gleichen Blöcke (Vorschau, max. 64) | ^ halten, `/ultimine <max>` |
| `leafdecay.js` | Laub ohne Stamm zerfällt schnell und lässt Setzlinge, Stöcke, Äpfel fallen | `/tickrate <1–20>` |
| `zoom.js` | Fernglas-Zoom | C halten |
| `sortinv.js` | Inventar zusammenfassen & sortieren | X, `/sort` |
| `deathpoint.js` | Todesort merken, zurückteleportieren | `/back` |
| `twerk.js` | Schleichen antippen neben Setzlingen lässt sie schneller wachsen (Radius 5) | Umschalt mehrmals |
| `moreblocks.js` | Marmor, Leuchtstein (Licht!), Obsidian, Kistenholz, moosiger Bruchstein | – |

Das Modpack **Ex Nihilo** liegt in `mods/exnihilo/`, Anleitung: [EXNIHILO.md](EXNIHILO.md).

`moreblocks.js` ist zugleich das beste Beispiel für eigene Inhalts-Mods.
