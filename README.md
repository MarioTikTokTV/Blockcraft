# Blockwelt

Ein Voxel-Sandbox-Spiel im Browser: abbauen, bauen, craften und die Nacht überleben. Dazu gibt es Skyblock mit Economy, Multiplayer per Code und ein Mod-System. Läuft komplett statisch, perfekt für **GitHub Pages**.

## Ziel
Schmiede den **Weltenstern** aus den fünf Splittern (Diamantblock, Smaragd, verzaubertes Buch, Glutstäbe, Dimensionskristalle). Danach geht das freie Spiel in unendlich vielen Dimensionen weiter.

## Funktionen
- **Über 250 Blöcke und Gegenstände** (im Ex-Nihilo-Pack fast 300) mit eigenen, per Code erzeugten 32×32-Texturen
- **Kreaturen** mit KI und synthetischen Geräuschen: Zombies (Nahkampf), Skelette (Bogen), Spinnen (klettern), Schleime (teilen sich), Glutgeister (fliegen, Feuerbälle), Magmawürfel, **Endermänner** (neutral, bis man sie anstarrt; teleportieren sich), Dorfbewohner, Schweine, Kühe, Schafe, Hühner
- **Flüssigkeiten wie bei Minecraft:** Wasser fließt 7 Blöcke weit und wird dabei flacher (schräge Oberfläche, animierte Strömung), sucht bis 4 Blöcke weit den kürzesten Weg zur nächsten Kante, unendliche Wasserquellen; Lava fließt langsamer und kürzer (im Nether schneller). Wasser + Lavaquelle = **Obsidian**, + fließende Lava = Bruchstein, Lava in Wasser = Stein. **Eimer, Wassereimer, Lavaeimer** (Eisen)
- **Dimensionen:** **Nether** (Netherrack, Lavameer, Glimmstein, Seelensand, Quarz) über ein **Netherportal** (Obsidianrahmen + Feuerzeug, 1:8-Koordinaten) und **unendlich viele Zufallsdimensionen** über **Dimensionsportale** (eigener Name, Landschaftsstil, Farben, Schwerkraft, Kreaturen). Jede Dimension hat eine **Weltgrenze** (`/weltgrenze`, `/dim`)
- **Das End:** schwebende Endstein-Inseln mit Obsidiansäulen, erreichbar über ein Obsidianportal, das mit einem **Enderauge** (Enderperle + Glimmstaub) entzündet wird
- **Vier eigene Bosse** (Beschwörungsaltar + Siegel): **Grollmoos, der Moosriese** (Oberwelt: Bodenstampfer, Felswurf, Wurzeln), **Vyrrha, die Aschekönigin** (Nether: Glutregen, Aschewirbel, Diener mit Schutzschild), **Nyxalis, der Leereweber** (End: Leerenkugeln, Sprünge, Schwebeschlag, Leerenmilben) und der **Wächter der Dimension** (Zufallswelten: Farben der Welt, Kristallfächer, Bodenspitzen, Schwerkraftsturz). Bossleiste, Trophäen, Bezwingerklinge
- **Bauen:** Treppen und Stufen aus 9 Materialien, Zäune, Zauntore, Mauern (1,5 Blöcke hoch), Leitern, 15 Farbstoffe, farbige Wolle und farbiges Glas
- **Redstone:** Staub (Signal 15 Blöcke weit), Fackeln (Inverter), Hebel, Knopf, Druckplatte, Verstärker (Verzögerung 1–4), Redstone-Block, Lampe, Kolben, klebriger Kolben, Notenblock, Tageslichtsensor; Türen und Falltüren reagieren auf Signal
- **Strom & Kabel (eigene Mod):** Kupfer, Kupferkabel, Solarpanel, Kohlegenerator, Batterie, Lichtschalter, Deckenlampe, Stehlampe, Leuchtpaneel
- **Handysteuerung:** Joystick, Wischen zum Umsehen, Tippen = setzen, Halten = abbauen, Knöpfe für Springen/Schleichen/Inventar/Quests – automatisch auf Touch-Geräten
- **Kamera-Ansichten wie in Minecraft** (F5 bzw. 👁 am Handy): Ego-Sicht, 3rd Person von hinten, 3rd Person von vorne – mit eigener Spielfigur
- **Spielzeit pro Welt** (⏱ im Bild, im Pausenmenü und mit `/spielzeit`)
- **Hunger**, Regeneration, Fallschaden, Ertrinken, Tag/Nacht, **Regen**, Biome, Höhlen, Erze
- **Echtes Licht** wie bei Minecraft (Himmels- und Blocklicht, dunkle Höhlen), Monster nur bei Lichtlevel ≤ 7, Tiere auf Gras bei Licht ≥ 9
- **Ackerbau** (Weizen, Karotten, Kartoffeln, Zuckerrohr; reife Pflanzen mit Rechtsklick ernten – sie werden automatisch neu gepflanzt), **Erfahrung & Level**, **Rüstung**, **Verzaubern** (Tisch, Bücherregale, Amboss, 14 Verzauberungen)
- **Dorfbewohner** per Spawn-Ei aus dem **Abenteuerbuch** (grafisches Questbuch: 14 Kapitel mit 168 Quests, im Ex-Nihilo-Pack 18 Kapitel mit 223 Quests, Geschichte und Endziel „Weltenstern“, Taste B): 4 Berufe, Handel mit Smaragden, Level bis Meister
- **Werkbank, Ofen, Bett, Türen, Falltüren, Glas, Fackeln (Licht), Setzlinge**
- **Spielmodi:** Überleben, Kreativ (Fliegen, alle Gegenstände), Abenteuer, Zuschauer (durch Wände fliegen)
- **Chat mit über 50 Befehlen** (`/help`), Tab-Ergänzung, Verlauf
- **Befehlsblock** mit Knopf und Druckplatte (Impuls / Wiederholen / Immer aktiv)
- **Skyblock:** eigene Insel, **Erzgenerator** mit 8 Stufen, Setzlinge, das Leere
- **Economy:** Münzen, 7 Jobs mit Leveln, Shop, Auktionshaus, Überweisungen, Rangliste
- **Multiplayer:** Server im Browser hosten, Freunde treten per **Einladungslink** bei (Link öffnen = direkt in der Welt des Hosts; alternativ 6-stelliger Code). Alle starten auf derselben Spawninsel, eine eigene Insel gibt es mit `/is neu`. Namensschilder mit Entfernung
- **Teams & Chunks (wie FTB Teams/Chunks):** große Karte mit **M**, Teams gründen/einladen, Teamfarbe, Chunks beanspruchen und schützen, Claim-Grenze wächst mit Mitgliedern; **PvP** zwischen Spielern – abschaltbar für die eigenen Chunks und als Freundfeuer im Team (`/team`)
- **Einstellungen & Tastenbelegung (Taste `.`):** jede Taste frei umlegbar – auch die der Mods; doppelt belegte Tasten werden rot markiert. Dazu Sichtweite, Lautstärke, Maus und Kamera
- **Gras breitet sich aus:** Erde neben Gras wird bei genug Licht zu Gras
- **Mod-Loader** mit 39 mitgelieferten Mods (Truhen, Rezeptbuch wie JEI, Minimap, Wegpunkte, Ultimine, Laubzerfall, Bauen, Redstone, Strom & Kabel, Kreaturen, Abenteuerbuch …)
- **Welten & Biome:** Wüste mit Oasen, Dattelpalmen und Ruinen, Schneegebirge mit Lawinen, Pilzsumpf mit Nebel, Kirschhain, Kristallhöhlen, große Höhlen; **Jahreszeiten** (Sommer mehr Tiere, Herbst Pilze, Winter Eis und mehr Monster), Gewitter mit Blitzableiter, **Dörfer** mit Glocke, Auftragsbrett, 6 Berufen und Plünderern; mehrere Welten mit Vorschaubild, Export/Import
- **Dungeons (Baukasten aus dem Welt-Seed):** Moosgruft, Versunkener Turm, Glutschmiede (Nether), Splitterabtei (End, Lichtbrücken im Takt), Echolabyrinth (unter der Oberwelt und in jeder Zufallsdimension, Wände verschieben sich). Fallen, Runenrätsel, Spawner, Wächter mit Schlüssel, Schatzkammer, Schutz bis zum Sieg, Reset nach 3 Tagen, Dungeonkarte; eigene Gegner und **Elite-Varianten**; je ein Kapitel im Abenteuerbuch mit Geschichte
- **Fortschritt:** Fähigkeitenbaum (Taste L: Bergbau, Kampf, Wildnis, Handwerk – u. a. Erzsinn, Ausweichrolle, Konter, Grüner Daumen), Glutstahl-, Leeren- und Sternen-Ausrüstung mit Setboni, Schild, Armbrust, Wurfspeer, Giftpfeile, **Alchemie** am Braustand (9 Rezepte zum Entdecken, Wurftränke), 8 neue Verzauberungen, Ambosswert
- **Begleiter:** Fuchs (kämpft, sammelt), Steinwächter, Wolkenrochen (Doppelsprung, Gleiten), Lichtfalter (Nachtsicht) – mit Lebensbalken, Befehlen (Folgen/Warten/Arbeiten) und im Multiplayer für alle sichtbar
- **Technik:** Trichter, Förderband, Sortierer, Elektro-Ofen, Zerkleinerer, Bohrer (3×3), Ernter, Akku, Windrad, Wasserrad, Lavagenerator, Lager-Terminal, Beobachter, Komparator, Kristall-Laser mit Spiegeln und Lichtsensor
- **Gemeinsam:** Gruppen-Wächter, Teambanner (Team-Spawn) und Teamtruhe, Marktstand, Handelsfenster (Münzen oder Tauschware), Weltereignisse (Blutmond, Meteore, Karawane, Sternschnuppen, Überfall), Wellen- und PvP-Arena, Bestenlisten, Ping (G), automatische Wiederverbindung, Host-Übergabe (`/host übergeben`) und automatische Übernahme, wenn der Host verschwindet
- **Komfort & Barrierefreiheit:** Grafikstufen, FPS-Limit, Schriftgröße/-art, Farbsehen-Filter, Untertitel, generative Musik, eigene Tondateien, Gamepad, Handy-Optionen, Tutorial
- **Modpack „Ex Nihilo – Aus dem Nichts“:** Sieb, schweres Sieb (verdichtete Blöcke, 7-facher Ertrag), **automatisches Sieb** (mit Strom, Truhe oben/unten), Fass (Kompost, Regenwasser, Ton, **Hexenwasser** → Seelensand), Hämmer, Hirtenstab, Erzbrocken (Eisen, Gold, **Kupfer**), Redstone aus Kies, Fadenwürmer, Samen (Gras, Kaktus, Pilzsporen), **Tiegel** (Lava aus Bruchstein, Hitze: Fackel ×1, Glimmstein ×2, Lava ×4), Holztiegel, Steinfass, Porzellan, Netherrack und Endstein sieben

## Spielen
Einfach `index.html` über einen Webserver öffnen (nicht per Doppelklick, weil Browser `file://` beim Laden der Mods blockieren):
```bash
python3 -m http.server 8000
# dann http://localhost:8000 öffnen
```

## Auf GitHub Pages veröffentlichen
1. Neues Repository anlegen, z. B. `blockwelt`
2. Alle Dateien dieses Ordners hochladen (oder `git push`)
3. **Settings → Pages → Branch: `main` / Ordner `/ (root)`** → Speichern
4. Nach 1–2 Minuten läuft das Spiel unter `https://<dein-name>.github.io/blockwelt/`

## Multiplayer
- **Hosten:** Hauptmenü → Multiplayer → *Server hosten*. Du bekommst einen Code, z. B. `K7P2QX`.
- **Beitreten:** Name eingeben, Code eintippen, *Beitreten*.
- Der Browser des Hosts ist der Server und speichert Welt, Konten und Inseln. In Skyblock bekommt jeder Gast automatisch seine eigene Insel.
- Details und Ausbauplan: [docs/SERVER_KONZEPT.md](docs/SERVER_KONZEPT.md)

## Mods
Mods liegen in `mods/` und werden über `mods/mods.json` geladen. Anleitung und API: [docs/MODS.md](docs/MODS.md)

## Projektaufbau
```
index.html          Oberfläche, Menüs, Stile
js/tex.js           Texturen & Symbole (prozedural)
js/world.js         Blöcke, Gegenstände, Rezepte, Weltgenerator, Chunk-Meshes
js/ent.js           Geräusche, Kreaturen-Modelle & KI, Physik, Pfeile, Items
js/ext.js           Spielmodi, Chat, Befehle, Befehlsblock, Skyblock, Economy
js/net.js           Multiplayer (PeerJS / claude.ai-Raum), Mitspieler-Darstellung
js/main.js          Spieler, Steuerung, Inventar, Crafting, Ofen, Hauptschleife
js/mobile.js        Handysteuerung (Touch)
js/fluids.js        Fließendes Wasser & Lava, Mischregeln, Eimer, Lava-Schaden
js/dims.js          Nether, End, Zufallsdimensionen, Portale, Weltgrenze
js/modloader.js     Lädt Mods, dann das Spiel; Mod-API
mods/               Mitgelieferte Mods + mods.json (mit Modpacks)
mods/exnihilo/      Modpack Ex Nihilo
docs/               Server-Konzept, Mod-Anleitung
```

## Technik
- [three.js r128](https://threejs.org) (über cdnjs), [PeerJS 1.5](https://peerjs.com) für Multiplayer (wird nur beim Hosten/Beitreten geladen)
- Keine Build-Tools nötig, reines JavaScript

## Hinweis
Blockwelt ist ein eigenständiges Fanprojekt, das von Minecraft inspiriert ist. Es steht in keiner Verbindung zu Mojang oder Microsoft und verwendet keine Original-Grafiken oder -Code.
