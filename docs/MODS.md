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

Neue Hilfen: `api.addBlock(id, key, name, { tex, shape: 'boxes', boxFn(m,x,y,z), collFn, texM(m, box), … }, icon)` für Blöcke mit eigener Form, `api.iconOf(fn)` für Symbole, `Blockwelt.truhen.add/take/slots(x,y,z)` für Truhen.

Eigene Kreaturen: `MOBT.name = { hw, h, hp, speed, hostile|passive, build(), drops, snd }` und optional `ai(mob, dt, {dx,dz,dy,dist}) → {speed, yaw}`, `anim`, `fly`, `fireImmune`, `noBurn`, `dayNeutral`, `neutral`, `onHurt`, `dmg`, `reach`.
Neue Ereignisse: `obsidian {x,y,z}`, `dimension {k}`, `exn:crucible {type}`.

## 5. Mitgelieferte Mods
| Datei | Funktion | Tasten/Befehle |
|---|---|---|
| `truhen.js` | Truhen mit 27 Plätzen (8 Bretter im Ring), Umschalt+Klick verschiebt | Rechtsklick |
| `jei.js` | Rezeptbuch wie JEI: Rezept und Verwendung jedes Gegenstands, Sieb-/Ofen-/Mob-Infos | R, U (im Inventar), J, `/rezept` |
| `questbook.js` | Abenteuerbuch: Kapitel-Seitenleiste mit Abschnitten, Questkarte (ziehen/zoomen), Knotenformen, Abhängigkeiten, Detailfenster. API: `Blockwelt.quests.chapter(id, titel, aufgaben, { section, icon, theme, frames })`, Aufgaben mit `x, y, deps, shape, big`, `val: [text, fn, ziel]`, `onClaim`; Kapitel mit `story` | B, `/quests` |
| `bauen.js` | Treppen, Stufen (zwei = Doppelblock), Zäune, Zauntore, Mauern, Leitern, 15 Farbstoffe, farbige Wolle und farbiges Glas | Rechtsklick (Tor) |
| `redstone.js` | Redstone-Staub, -Fackel, -Block, -Erz, Hebel, Verstärker, Lampe, Kolben, klebriger Kolben, Notenblock, Tageslichtsensor; steuert Türen/Falltüren. API: `Blockwelt.redstone.powerAt(x,y,z)` | Rechtsklick (Hebel, Verzögerung, Ton) |
| `kabel.js` | Strom: Kupfererz/-barren, Kabel, Solarpanel, Kohlegenerator, Batterie, Lichtschalter, 3 Lampen. API: `Blockwelt.strom.consumer(x,y,z,bedarf)`, `.powered(x,y,z)`, `.consumerBlock(id)` | Rechtsklick |
| `bosse.js` | Vier Bosse (Grollmoos, Vyrrha, Nyxalis, Wächter der Dimension), Diener (Aschewicht, Leerenmilbe), Beschwörungsaltar, 4 Siegel, 4 Trophäen, Bezwingerklinge, Bossleiste, Kapitel „Bosse der Welten“. Ereignisse `bossSpawn`, `bossKill`. Boss-Kreaturen: `boss: true`, `armor`, `noKnock`, `shielded` | Rechtsklick auf Altar mit Siegel |
| `abenteuer.js` | Kapitel des Abenteuerbuchs mit Geschichte (Weltenstern, Erste Schritte, Unter Tage, Nether, Dimensionen, Feld & Dorf, Küche, Kreaturen, Baumeister, Verzauberung, Handel) und Endziel-Gegenstand „Weltenstern“ | B |
| `kreaturen.js` | Spinne, Schleim, Glutgeist, Magmawürfel, Endermann mit Beute (Spinnenauge, Schleimball, Glutstab, Magmacreme, Enderperle) | – |
| `farming.js` | Hacken, Ackerboden, Weizen, Karotten, Kartoffeln, Zuckerrohr, Brot, Papier, Knochenmehl, Job „Bauer“ | Rechtsklick |
| `xp.js` | XP-Kugeln (Kreaturen, Erze, Ofen, Handel), Spielerlevel, Erfahrungsleiste | `/xp` |
| `ruestung.js` | 16 Rüstungsteile (Leder/Eisen/Gold/Diamant), Rüstungsplätze im Inventar, Schutz | Rechtsklick zum Anziehen |
| `verzaubern.js` | Verzauberungstisch, Bücherregal, Amboss, Lapislazuli(-erz), Bücher, 14 Verzauberungen | Rechtsklick, `/enchant` |
| `dorfbewohner.js` | Dorfbewohner (nur per Spawn-Ei), Arbeitsblöcke, Berufe, Handel, Level | Rechtsklick |
| `teams.js` | Teams & Chunks wie FTB: Karte (M) mit Gelände, Spielern und Claims; Chunks beanspruchen (Shift+Klick/Ziehen) und freigeben (Rechtsklick); Schutz vor Fremden (auch serverseitig geprüft); PvP-Regeln (PvP in Chunks, Freundfeuer), offenes Team, Teamfarbe. API: `Blockwelt.teams.teamOf/claimAt/team(op,args)`. Netz-Ereignisse `netHost`, `netClient`, `netBlockCheck` | M, `/team` |
| `minimap.js` | Karte oben rechts mit Tieren, Monstern, Mitspielern | K, N |
| `infohud.js` | Koordinaten, Himmelsrichtung, Uhrzeit, FPS | H |
| `waypoints.js` | Orte speichern, schwebende Markierungen | `/wp set|del|list|tp` |
| `veinminer.js` | Schleichen + Abbauen: ganze Erzader/ganzer Baum | Umschalt |
| `ultimine.js` | ^ halten + abbauen: alle zusammenhängenden gleichen Blöcke (Vorschau, max. 64) | ^ halten, `/ultimine <max>` |
| `leafdecay.js` | Laub ohne Stamm zerfällt schnell und lässt Setzlinge, Stöcke, Äpfel fallen | `/tickrate <1–20>` |
| `zoom.js` | Fernglas-Zoom | C halten |
| `sortinv.js` | Inventar zusammenfassen & sortieren | X, `/sort` |
| `deathpoint.js` | Todesort merken, zurückteleportieren | `/back` |
| `twerk.js` | Schleichen antippen neben Setzlingen lässt sie schneller wachsen (Radius 5) | Umschalt mehrmals |
| `moreblocks.js` | Marmor, Leuchtstein (Licht!), Kistenholz, moosiger Bruchstein | – |
| `dungeons.js` | Moosgruft, Versunkener Turm, Glutschmiede (Nether), Splitterabtei (End): Fallen, Runenrätsel, Spawner, Wächter mit Schlüssel, Schutz bis zum Sieg, Reset nach 3 Tagen, Dungeonkarte, Elite-Gegner. Eigene Dungeons: `Blockwelt.dungeon.rooms({...})` oder `.register(def)` | Dungeonkarte benutzen |
| `redstone.js` (neu) | Beobachter (meldet Blockänderungen als Impuls) und Komparator (liest Truhen/Maschinen oder vergleicht/subtrahiert Signale). Eigene Bauteile: `Blockwelt.redstone.addComponent(id, { out, tick })` | Rechtsklick Komparator = Modus |
| `fortschritt.js` | Fähigkeitenbaum (Bergbau, Kampf, Wildnis, Handwerk), Glutstahl-/Leeren-/Sternen-Ausrüstung mit Setboni, Schild, Armbrust, Wurfspeer, Braustand & 8 Tränke, neue Verzauberungen | L, `/faehigkeiten`, `/wirkung` |
| `begleiter.js` | Fuchs, Steinwächter, Wolkenrochen, Lichtfalter – Rufzeichen benutzen zum Rufen/Wegschicken | Rechtsklick mit Rufzeichen |
| `welt.js` | Oasen mit Dattelpalmen, Sandsteinziegel, Lawinen, Kristall-Laser/Spiegel/Lichtsensor (Redstone-Bauteil), Jahreszeiten-Effekte | Rechtsklick Spiegel = drehen |
| `technik.js` | Trichter, Förderband, Elektro-Ofen, Zerkleinerer, Bohrer, Ernter, Sortierer, Akku, Windrad, Wasserrad, Lavagenerator, Lager-Terminal (Strom über `Blockwelt.strom`, neu: `supplierBlock(id, fn)`) | Rechtsklick auf Maschinen |
| `gruppe.js` | Echolabyrinth (Gruppen-Dungeon), Gruppen-Skalierung der Wächter, Teambanner, Teamtruhe, Marktstand, Handelsfenster, Weltereignisse, Wellen- und PvP-Arena, Bestenlisten, Ping, Host-Übergabe | `/handel`, `/arena [pvp|team]`, `/bestenliste`, `/ereignis`, `/host übergeben <name>`, G |

Das Modpack **Ex Nihilo** liegt in `mods/exnihilo/`, Anleitung: [EXNIHILO.md](EXNIHILO.md).

`moreblocks.js` ist zugleich das beste Beispiel für eigene Inhalts-Mods.


## Komfort (`js/komfort.js`)
Einstellungen → Reiter **Komfort**: Grafikstufe, FPS-Limit, Kamerawackeln, Schriftgröße/-art, Farbsehen-Filter (Protanopie, Deuteranopie, Tritanopie, Kontrast), Untertitel für Geräusche, generative Musik (je nach Tag, Nacht, Höhle, Nether, End, Bosskampf), eigene Tondateien und Musik (IndexedDB), Gamepad, Auto-Springen, Handy-Knopfgröße und Linkshänder-Modus, Tutorial. Mods lesen die Werte über `window.BW_OPT`.

## Tasten
`api.keybind(code, fn, beschreibung)` meldet eine Taste an – sie erscheint automatisch im Einstellungsmenü (Taste `.`) und kann dort umgelegt werden. Für gehaltene Tasten: `api.key.add(id, beschriftung, standardCode)` und dann `api.key.down(id)` bzw. `api.key.is(event, id)`.

## Mehrspieler-Regeln für Mods
- Der Host hält den Spielstand. Truhen, Maschinen, Teamtruhe, Marktstand und Handel laufen über den Host (`ecoDo(op, args)` bzw. `netHost`/`netClient`).
- Dungeons: eigene Raum-Dungeons mit `Blockwelt.dungeon.rooms({...})`, Quest-Kapitel mit `Blockwelt.dungeon.chapter(id, titel, opts)`.
