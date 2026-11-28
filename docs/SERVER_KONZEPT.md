# Blockwelt – Server-Konzept: „Skyblock mit Economy“

Dieses Konzept beschreibt zwei Stufen:

1. **Stufe 1 – Browser-Server (fertig eingebaut):** Ein Spieler hostet im Browser, Freunde treten mit einem 6-stelligen Code bei. Kostenlos, kein eigener Rechner nötig, ideal für 2–8 Freunde.
2. **Stufe 2 – Dedizierter Server (Ausbauplan):** Ein eigenes Server-Programm (Node.js), das rund um die Uhr läuft, viele Spieler trägt und gegen Schummeln abgesichert ist.

---

## 1. Stufe 1: Server im Browser (so funktioniert es jetzt)

### Ablauf
1. Host öffnet das Spiel, erstellt eine Welt (z. B. **Skyblock**) und klickt **Multiplayer → Server hosten**.
2. Das Spiel zeigt einen Code wie `K7P2QX`.
3. Freunde öffnen dieselbe Seite (z. B. deine GitHub-Pages-Adresse), geben ihren Namen und den Code ein und klicken **Beitreten**.

### Technik
| Teil | Lösung |
|---|---|
| Verbindung | WebRTC-Datenkanal direkt zwischen den Browsern (Bibliothek **PeerJS**) |
| Vermittlung („Wer ist Code K7P2QX?“) | kostenloser öffentlicher PeerJS-Vermittlungsserver `0.peerjs.com` |
| Als Claude-Artifact | statt PeerJS der Live-Raum von claude.ai (gleiches Nachrichtenformat) |
| Wer ist „der Server“? | der Browser des Hosts – er hält Welt, Konten, Inseln und Auktionshaus |
| Speichern | im Browser des Hosts (localStorage), automatisch alle 30 s |

### Was synchronisiert wird
- Blockänderungen (gebündelt alle 50 ms), Spielerpositionen (10× pro Sekunde), Chat, private Nachrichten, Uhrzeit
- **Economy komplett auf dem Host:** Kontostände, Jobs und Level, Shop, Auktionshaus, `/pay`, Generator-Stufen, Inseln

### Bewusste Grenzen von Stufe 1
- Tiere und Monster laufen bei jedem Spieler **lokal** (nicht synchron). Gegenstände am Boden sieht nur, wer sie fallen gelassen hat.
- Truhen-/Ofeninhalte und Befehlsblöcke gelten nur beim jeweiligen Spieler.
- Der Host muss online sein. Schließt er den Tab, endet der Server.
- Schummelschutz ist einfach: Der Host vertraut den Gästen weitgehend (gedacht für Freunde).
- In seltenen Netzwerken (strenge Firmen-/Schul-Firewalls) klappt WebRTC ohne TURN-Server nicht.

---

## 2. Skyblock-Spielkonzept

### 2.1 Start
- Jeder Spieler bekommt eine eigene **L-förmige Insel** (Gras/Erde, ein Baum, ein **Erzgenerator**, etwas Sand) in einem Raster von **160 Blöcken** Abstand.
- Startpaket: 1 Setzling, 5 gebratenes Hühnchen, 4 Fackeln, 6 Erde, **100 Münzen**.
- Unter der Insel ist das **Leere**: Wer fällt, stirbt. Auf Skyblock-Welten ist `keepInventory` standardmäßig an.

### 2.2 Erzgenerator
Statt Lava + Wasser erzeugt der Generator alle paar Sekunden einen Block über sich, wenn der Platz frei ist.

| Stufe | Intervall | Upgrade-Kosten | Besonderheit |
|---|---|---|---|
| 1 | 2,9 s | 500 | Bruchstein, Stein, Kohle, etwas Eisen |
| 2 | 2,6 s | 1.000 | + Gold |
| 3 | 2,2 s | 2.000 | + Diamant |
| 4 | 1,9 s | 4.000 | + Sandstein |
| 5–8 | bis 0,6 s | 8.000 – 32.000 (Stufe 8 ist das Maximum) | bessere Erz-Chancen |

Die Chancen siehst du im Spiel per Rechtsklick auf den Generator. Weitere Generatoren kosten im Shop 1.500 Münzen oder werden gecraftet (8 Bruchstein + 1 Eisenbarren).

### 2.3 Wachstum
- Setzlinge wachsen nach 1–3 Minuten zu Bäumen; **Knochen** (von Skeletten) lassen sie sofort wachsen.
- Laub lässt Setzlinge, Stöcke und Äpfel fallen → nachhaltige Holzversorgung.
- Tiere erscheinen tagsüber auf Grasflächen der Insel, Monster nachts auf festen Flächen.

---

## 3. Economy

### 3.1 Geld verdienen
| Weg | Beschreibung |
|---|---|
| **Jobs** | bis zu 3 gleichzeitig; Bezahlung pro Aktion, +7 % pro Job-Level |
| **Shop** | Gegenstände an den Server verkaufen (`/sell hand`, `/sell all`, `/shop`) |
| **Auktionshaus** | an andere Spieler zum eigenen Preis verkaufen (`/ah sell <preis>`) |
| **Überweisung** | `/pay <spieler> <betrag>` |

### 3.2 Jobs (eingebaut)
| Job | Bezahlt für | Beispiel |
|---|---|---|
| Holzfäller | Stämme fällen | 3 Münzen/Stamm |
| Bergarbeiter | Stein & Erze | Diamanterz 20, Eisenerz 4 |
| Gräber | Erde, Sand, Kies, Ton | 0,6–1,5 |
| Jäger | Monster & Tiere | Skelett 12, Zombie 10 |
| Baumeister | Blöcke platzieren | 0,25 (jede Stelle nur einmal) |
| Koch | Ofen-Ergebnisse entnehmen | Steak 3 |
| Gärtner | Setzlinge pflanzen/wachsen lassen | 4 |

**Exploit-Schutz:** Selbst platzierte Blöcke bringen beim Abbauen kein Job-Geld; Baumeister zahlt pro Stelle nur einmal.

### 3.3 Geldsenken (gegen Inflation)
- Generator-Upgrades (exponentiell teurer)
- Shop-Käufe (Kaufpreis ≈ 3–5× Verkaufspreis)
- **Ausbau (Stufe 2):** 5 % Auktionshaus-Gebühr, Insel-Erweiterungen, kosmetische Ränge, Warp-Gebühren

### 3.4 Handel zwischen Spielern
- **Auktionshaus:** max. 10 Angebote pro Spieler; Käufer zahlt, Verkäufer bekommt das Geld sofort (auch offline – es liegt auf seinem Konto beim Host).
- **Ausbau (Stufe 2):** direktes Tauschfenster `/trade <spieler>`: beide legen Gegenstände + Geld hinein, beide bestätigen, dann wird atomar getauscht.

---

## 4. Befehle (Überblick)

**Für alle:** `/help`, `/money`, `/pay`, `/baltop`, `/jobs`, `/sell`, `/shop`, `/ah`, `/is home|info|neu`, `/gen [upgrade]`, `/spawn`, `/msg`, `/list`, `/me`, `/say`, `/wp` (Mod), `/sort` (Mod)

**Mit Cheats (Host entscheidet, ob Gäste dürfen):** `/gamemode`, `/give`, `/tp`, `/time`, `/summon`, `/kill`, `/heal`, `/feed`, `/clear`, `/setblock`, `/fill`, `/spawnpoint`, `/difficulty`, `/gamerule`, `/fly`, `/eco`, `/cmdblock`, `/back` (Mod)

**Befehlsblock:** nur im Kreativmodus bearbeitbar; Modi *Impuls* und *Wiederholen*, Option *Immer aktiv*; Auslösen mit Knopf oder Druckplatte.

---

## 5. Stufe 2: Dedizierter Server (Ausbauplan)

### 5.1 Architektur
```
Browser (Spieler) ──WebSocket──▶ Blockwelt-Server (Node.js)
                                   ├─ Welt-Simulation (Chunks, Generatoren, Mobs, Uhrzeit)
                                   ├─ Economy-Dienst (Konten, Jobs, Shop, Auktionshaus, Trades)
                                   ├─ Insel-Verwaltung (Raster, Teams, Rechte)
                                   ├─ Plugin-System (gleiche Ereignisse wie die Client-Mods)
                                   └─ Speicher: SQLite (Konten, Inseln) + Chunk-Dateien
```
- **Autoritativ:** Der Server prüft jede Aktion (Reichweite ≤ 6 Blöcke, Abbauzeit passend zum Werkzeug, Inventar stimmt). Clients senden nur Absichten („will Block X abbauen“).
- **Mobs und Items** laufen auf dem Server und werden an Spieler in der Nähe verteilt (Interest Management pro Chunk).
- Nachrichtenformat bleibt JSON wie in `js/net.js`, sodass der heutige Client fast unverändert verbinden kann (Transport: WebSocket statt WebRTC).

### 5.2 Selbst aufsetzen
| Option | Kosten | Hinweis |
|---|---|---|
| Eigener PC / Laptop | 0 € | läuft nur, solange der Rechner an ist; Portfreigabe oder Tunnel nötig |
| Raspberry Pi zu Hause | einmalig ca. 60–90 € | stromsparend, 24/7 |
| Kostenlose Cloud-Kontingente (z. B. „Always Free“-Angebote großer Anbieter) | 0 € | Bedingungen ändern sich, vorher aktuell prüfen |
| Kleiner VPS | ca. 4–6 €/Monat | zuverlässigste Variante |

Start: `npm install && node server.js` → Spieler verbinden mit `wss://deine-adresse` statt mit Code. Das Spiel bleibt auf GitHub Pages; nur der Server läuft woanders.

### 5.3 Zusätzliche Skyblock-Funktionen für Stufe 2
- **Insel-Teams:** `/is invite <spieler>`, gemeinsame Kasse, Rechte (bauen, Truhen, Generator)
- **Insel-Level & Rangliste:** Inselwert aus platzierten Blöcken (heute schon `/is info`)
- **Besuchen:** `/is visit <spieler>` mit Besucherrechten (nur schauen)
- **Herausforderungen:** „Baue 64 Glas“, „Erreiche Generator-Stufe 4“ → Belohnungen
- **Insel-Upgrades:** größerer Bauradius, zweiter Generator-Slot, Tierspawn-Bonus
- **Saisons:** Rangliste wird alle 3 Monate zurückgesetzt, Gewinner bekommen kosmetische Titel
- **Moderation:** `/kick`, `/ban`, `/mute`, Chatfilter, Logbuch aller Geldbewegungen

### 5.4 Fahrplan
1. **Jetzt:** Browser-Server mit Code (fertig)
2. **Als Nächstes:** Server-Programm mit WebSocket, gleiche Nachrichten, Speichern in SQLite
3. **Dann:** Server-seitige Mobs/Items, Anti-Cheat-Prüfungen, Teams und Besuche
4. **Später:** Trades, Herausforderungen, Saisons, Server-Plugins
