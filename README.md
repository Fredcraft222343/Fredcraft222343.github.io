# Sternhimmel live

## Start und GitHub Pages

- `index.html` ist der Einstieg. Im GitHub-Repository gehören die **entpackten Dateien und Ordner** direkt in den Stamm (mit `.nojekyll`).
- Für dieses Paket mit vielen Dateien ist GitHub Desktop oder Git zuverlässiger als einzeln im Browser hochzuladen. Das Repository zuerst klonen, dann den ZIP-Inhalt hinein kopieren, committen und pushen. [GitHub: Dateien hinzufügen](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository).
- Unter **Settings → Pages → Deploy from a branch** den hochgeladenen Branch und **/(root)** wählen. [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site). Vor Veröffentlichungen Berechtigungen und die Herkunft etwaiger eigener Designs prüfen.
- **Startbildschirm:** Bei jedem Aufruf wählt man zuerst die Darstellungsqualität – **Sparsam** (ältere und einfache Handys), **Ausgewogen** (die meisten Geräte) oder **Hoch** (schnelle Handys, Tablets, Computer). Erst danach lädt die Seite Kataloge, Programm und Texturen. Vorausgewählt ist beim ersten Aufruf **Ausgewogen**, danach die zuletzt gewählte Stufe; sie bleibt nur auf dem Gerät gespeichert. Ändern lässt sie sich jederzeit unter **Einstellungen & Hilfe → Bildschirm**. Die Stufe steuert Pixeldichte, Bildrate (in Ruhe deutlich niedriger), Hintergrundpunkte, 3D-Planeten und hochaufgelöste Oberflächen; die Rechnungen bleiben gleich genau. Quasar-Simulation, Erklärungsmodelle und Solar Smash übernehmen sie.
- **Einstieg:** Beim ersten Besuch fliegt die Kamera nach dem Startbildschirm in einer durchgehenden Fahrt von außerhalb der Milchstraße zur Sonne und weiter ins Sonnensystem, der Startansicht (etwa 11 Sekunden, auf Sparsam 9). Unterwegs schwenkt sie in die Blickrichtung der Systemansicht ein; ganz nah an der Sonne übernimmt diese ohne Schnitt und zoomt im selben Tempo weiter. Antippen, Esc, Eingabe- oder Leertaste überspringen. Danach startet die Seite direkt; unter **Entdecken → Geführte Reisen → Einstieg noch einmal ansehen** lässt er sich wiederholen. Bei reduzierter Bewegung (Systemeinstellung), beim Rückweg aus einer Unterseite und bei Ereignis-Links entfällt er.
- **Geführte Reisen** (**Entdecken → Geführte Reisen**): „Von der Erde bis zum Rand des Universums“ (8 Stationen in der kommenden Nacht am eigenen Ort: Mond, Sonnensystem, Saturn, Proxima Centauri, Milchstraße, Andromeda, die fernsten Quasare) und „Ein Abend unter freiem Himmel“ (Sonnenuntergang, Erdschatten und Venusgürtel, erste Sterne, Milchstraße, Lichtverschmutzung, alles für den eigenen Ort berechnet). Sie laufen von selbst weiter, jede eigene Bedienung hält an; Weiter, Zurück, Esc. Atlas/Beobachtung, Lichtverschmutzung und (bei der ersten Reise) die Zeit werden am Ende wiederhergestellt.
- **Himmel:** Eine WebGL-Schicht zeichnet die Atmosphäre nach dem Sonnenstand (Tagblau mit Sonnenglanz, Dämmerungsglühen, Erdschatten und Venusgürtel, Lichtglocke je nach Lichtverschmutzung) und die Milchstraße als Leuchtband mit Staubwolken, Kohlensack und Magellanschen Wolken. Am Horizont stehen Hügel und Baumreihen (an jedem Ort dieselben); im Beobachtungsmodus werden Sterne zum Horizont hin schwächer, helle Sterne leuchten und funkeln. Auflösung und Detail richten sich nach der Qualitätsstufe; ohne WebGL zeichnet die Seite den bisherigen Himmel.
- Lokaler Start mit `python -m http.server 8000` aus diesem Ordner, dann `http://localhost:8000` öffnen. Damit funktionieren auch PNG-Texturen und der gemeinsame Designordner. Kein Passwort, keine Backend-App und keine API-Schlüssel nötig.
- **Sternbild-Bilder** schaltest du unter **Ansicht → Sternenhimmel → Sternbilder**, die **Hintergrundmusik** unter **Einstellungen & Hilfe** (Zahnrad oben rechts). 26 Sternbilder haben ein gezeichnetes Motiv. Linienkarten gibt es für alle 88. Musik startet nur nach Klick. Hintergrundmusik und Credits sind im Musikmenü zu finden; Lautstärke und Auswahl bleiben lokal gespeichert.

## Bedienung: wo was liegt

Die Oberfläche hat drei feste Zonen: **oben** Ort, der Umschalter **Himmel / Sonnensystem**, Suche und Einstellungen, **unten** ein Dock mit Zeitleiste und den Werkzeugen Ereignisse, Ansicht und Entdecken, dazwischen der Himmel. Fenster öffnen sich am Computer als Karte links (der Himmel bleibt sichtbar), auf dem Handy als Blatt über dem Dock. Die Objektkarte steht rechts bzw. unten; auf dem Handy öffnet sie kompakt und wird mit **Details** oder durch Hochziehen am Kopf groß (sie folgt dabei dem Finger), Herunterziehen verkleinert und schließt sie.

| Was | Wo |
|---|---|
| Szene wechseln | Umschalter oben: **Himmel**, **Sonnensystem** (Taste H: Himmel) |
| Zeit laufen lassen, Tempo, Richtung | Zeitleiste im Dock: ▶ startet den Zeitraffer, ◀◀/▶▶ ändern Tempo und Richtung, **Jetzt** kehrt zur aktuellen Zeit zurück |
| Springen (Stunde bis Jahr), Zeitreise-Schieber, genaues Datum, Entstehung der Erde | **Zeit**: Datum und Uhrzeit in der Zeitleiste antippen (Taste Z) |
| Finsternisse, Mondphasen, Jahreszeiten, Sternschnuppen, Planetenbegegnungen, Transits, Geschichte | **Ereignisse** im Dock (Taste E): Jahr wählen, filtern, antippen – Zeit, Blickrichtung und auf Wunsch der beste Beobachtungsort werden eingestellt |
| Beobachtungsort, eigener Standort, Koordinaten, Tag-und-Nacht-Karte | **Ort** oben links (Taste O) |
| Darstellung der aktuellen Szene | **Ansicht** zeigt passend zur Szene die Einstellungen für den **Sternenhimmel** (Atlas/Beobachtung, Lichtverschmutzung, Ebenen, Hervorheben, Legende) oder das **Sonnensystem** (Kompakte Abstände, Bahnneigungen, Gürtel, Planeten-Designs) |
| Weitere Ansichten und Wissen | **Entdecken**, in drei Gruppen: *Universum erkunden* (Milchstraße von außen, Astrokarte, Größenvergleich, 3D-Modelle mit Satelliten, Sternen und Zwergplaneten, Geführte Reisen), *Verstehen und ausprobieren* (Erklärungsmodelle mit Quasar, Sonne, Kepler und Horizontsystem, Physik-Labor, Quasar-Simulation live oder vorgerechnet, Entstehung der Erde), *Beobachten und Wissen* (Heute Nacht, Planeten-Steckbriefe, Weltraumwissen, Astronomie lernen). Himmelsereignisse haben einen eigenen Knopf im Dock. |
| Credits, Musik, Anleitung, Legende, Tastenkürzel, Quellen | **Einstellungen & Hilfe** (Zahnrad oben rechts) |
| Kamera im Sonnensystem | Ein Finger (oder Pfeiltasten) dreht das System um die Sonne, in der Nahansicht um den angetippten Planeten oder die Sonne, und kippt es bis zur Draufsicht oder Untersicht, nie darüber hinaus; das Bild steht nie auf dem Kopf. Zwei Finger oder Mausrad zoomen zur Mitte, mit Grenzen: in der Übersicht bis die innerste Bahn das Bild füllt, in der Nahansicht bis der Körper gut vier Fünftel der kurzen Bildseite füllt bzw. heraus, bis alle seine Monde im Bild sind (dort bleibt die Ansicht stehen; zurück mit „‹ System“). Monde lassen sich antippen, sobald ihr Planet in der Nahansicht ist; aus der Übersicht wählt ein Tipp immer den Planeten. Verschieben gibt es nicht. Direkt auf der Karte: Draufsicht, Innere Planeten, Zurücksetzen; darüber die Reihe der Himmelskörper |

**Himmelsereignisse:** Für jedes Jahr von 1800 bis 2050 rechnet die Seite im Browser Mondphasen, Sonnen- und Mondfinsternisse (mit Sichtbarkeit am eigenen Ort), Jahreszeiten, Perihel und Aphel, die Maxima der großen Meteorströme, Oppositionen, größte Elongationen, Planetenbegegnungen, Mond-Planet-Begegnungen sowie Merkur- und Venustransits aus. Dazu kommen historische Momente wie Neptuns Entdeckung in Berlin, die erste Fotografie einer Sonnenfinsternis oder die Mondlandung. Sonne und Mond erscheinen beim Hineinzoomen in echter Größe mit Phase; Finsternisse verdunkeln den Himmel, bei Totalität erscheint die Korona.

## Quasar-Simulation

**Entdecken → Quasar-Simulation** (dort live gerechnet oder vorgerechnet) oder in der Objektkarte eines Quasars der Knopf **Simulation** öffnet die Simulation „Wie ein Quasar entsteht“ als Vollbild-Fenster. Gas und Magnetfeld werden live auf der Grafikkarte gerechnet (WebGPU, Chrome/Edge empfohlen), das Licht folgt den gekrümmten Bahnen um das Schwarze Loch. **Zurück** oder Esc schließt sie. Direkt aufrufbar unter `/quasare/simulation/`, ohne WebGPU startet automatisch eine einfachere 2D-Version. Die Datei `quasare/simulation/index.html` wird im eigenen Projekt Quasar-Simulation gebaut und hierher kopiert.

## Erklärungsmodelle: Quasar, Schwarzes Loch und Sonne in 3D

Neben der Simulation gibt es die **Erklärungsmodelle** (WebGL 2, läuft auf praktisch jedem Gerät). Sie zeigen nicht die gerechnete Physik, sondern eine künstlerische 3D-Darstellung mit Erklärkarten direkt im Bild. Geöffnet werden sie über **Entdecken → Erklärungsmodelle** oder in der Objektkarte eines Quasars oder der Sonne mit dem Knopf **Erklärungsmodell**. Oben lässt sich zwischen Quasar und Sonne wechseln:

- **Quasar**: wie ein Quasar entsteht, in 6 Phasen von der ruhenden Galaxie über Kollision, Gaseinstrom und Zündung bis zum Erlöschen. Zeitschieber, Abspielen, Ansicht **Galaxie** oder **Schwarzes Loch** aus der Nähe mit Akkretionsscheibe, Lichtablenkung und Jet.
- **Sonne**: Granulation, Sonnenflecken, Magnetbögen, Protuberanzen, Korona und Eruptionen; in der Ansicht **Aufbau** wird die Sonne aufgeschnitten (Kern, Strahlungszone, Konvektionszone).

**Zurück** oder Esc führt zur Sternkarte. Direkt aufrufbar unter `/erklaerungsmodelle/#quasar` und `/erklaerungsmodelle/#sonne`. Alles steckt in der einen Datei `erklaerungsmodelle/index.html`.

## Erklärungsmodelle: Himmelsmechanik und Horizontsystem (Sek II)

Sieben interaktive 2D-Modelle (Canvas, läuft auf jedem Gerät) mit Reglern, Messwerten, Formeln, Erklärung, Modellgrenzen und „Prüfe dich“-Aufgaben mit Lösungen. Geöffnet über **Entdecken → Erklärungsmodelle** (Gruppe Himmelsmechanik und Horizontsystem), über die Knöpfe in den Lerntexten (Astronomie lernen) oder in den 3D-Erklärungsmodellen oben mit **Himmelsmechanik**.

| Modell | Adresse | Inhalt |
|---|---|---|
| 1. Kepler: Ellipse | `#kepler1` | Brennpunkte, r₁ + r₂ = 2a, Exzentrizität, Perihel/Aphel; echte Bahnen von Merkur bis Halley |
| 2. Kepler: Flächen | `#kepler2` | gleiche Flächen in gleichen Zeiten, Geschwindigkeitspfeil, r_min·v_max = r_max·v_min, Drehimpuls |
| 3. Kepler: Perioden | `#kepler3` | Planeten im Umlauf, T² über a³ und doppelt-logarithmisch, veränderbare Zentralmasse, Kepler-Konstante |
| Gravitation | `#gravitation` | F ∝ m₁m₂/r² mit F(r)-Diagramm, actio = reactio, Ortsfaktor g(h) für Erde, Mond, Mars, Jupiter, Sonne |
| Zentripetalkraft | `#zentripetal` | Stein an der Schnur (Δv-Konstruktion, Loslassen, mitrotierendes System), Satellit mit F_G = F_Z bis zur geostationären Bahn |
| Erde | `#erde` | Sterntag und Sonnentag in der Draufsicht, Abplattung und Äquatorwulst |
| Horizontsystem | `#horizont` | Himmelskugel mit Horizont, Zenit, Nadir, Meridian, Azimut a und Höhe h (ab Nord oder ab Süd gezählt), Tageslauf für beliebige Breite und Deklination |

Direkt aufrufbar unter `/erklaerungsmodelle/himmelsmechanik.html#kepler1` usw. Alles steckt in der Datei `erklaerungsmodelle/himmelsmechanik.html`.

## Ordner und Bearbeitung

| Bereich | Design | Fakten | Programm |
|---|---|---|---|
| `sternkarte/` | PNG-Texturen, PNG-Motive, DXF-Linienkarten und -Motive | Sternkataloge, Sterne/Planeten, Notizen und Quellen | Sternkarte, 3D-Sternbilder, Sonnensystem, Physiklabor |
| `quasare/` | PNG/DXF-Schema | Objektliste, Quellen und Glossar | interaktive Astrokarte, vereinfachte Kosmologie |
| `erklaerungsmodelle/` | — | Erklärtexte in der Seite | Erklärungsmodelle Quasar, Schwarzes Loch und Sonne (WebGL 2); Himmelsmechanik und Horizontsystem (2D) |
| `schwarze-loecher/` | PNG/DXF-Schema | Objektliste, Quellen und Grundlagen | Kamera, Offline-Modell und optionales WebGL |
| `gemeinsam/` | Styles und lokale Ambient-Musik | — | HTML-Vorlage, gemeinsam genutztes Programm, Bauplan und fertiges Browser-Skript |

In jedem der neun Themen-Unterordner gibt es **UMSETZUNG.txt**. DXF-Dateien enthalten editierbare Linien; die Shader-, Canvas- und Animationslogik bleibt ausführbarer Webcode. Die statischen Zeichnungen sind keine astronomischen Fotografien oder CAD-Volumenkörper.

### Wie Änderungen in die Website kommen
- Eigenes Planetenbild: unter `Designs/` ablegen und in `Designs/designs.json` eintragen. Im Browser lässt es sich unter **Ansicht → Sonnensystem → Planeten-Designs** auswählen oder ausprobieren. Ein Eintrag in der Liste `designs` sieht so aus: `{"id": "mein-mars", "body": "mars", "title": "Mein Mars", "image": "mein-mars.png", "default": false}`. Nur Bilder mit geklärter Herkunft hochladen. Mit `"default": true` wird das Bild beim Start geladen. Vorzugsweise PNG/JPG/WebP im Format 2:1, keine 3D-Modelldatei.
- Motive und Texturen: vorhandene PNGs unter `sternkarte/design/` ersetzen oder ergänzen. Neue Bildkarten über `bildpfade.js` zuordnen. DXFs sind Designquellen, der Browser lädt PNGs.
- Vor dem Hochladen `python pruefen.py` ausführen (prüft, dass der Einstieg startet und sich überspringen lässt, wählt dann auf dem Startbildschirm „Hoch“ und prüft Skripte, Quasar-Ansichten und Simulation).
- Fakten oder Programm geändert? Aus dem Repository `python bauen.py` ausführen und die erzeugte `index.html` sowie `gemeinsam/programm/app.js` zusammen mit den Quelldateien committen. Kein zusätzlicher Download und keine Python-Abhängigkeiten für diesen Bauprozess. Die fertigen Dateien liegen schon bei.
- Bei einer öffentlichen Veröffentlichung die Quellenverzeichnisse und Lizenzhinweise nicht entfernen. Historisch übernommene Werte ohne sicher zugeordneten Einzelbeleg sind als solche gekennzeichnet.

## 3D-Modelle und Gürtel
**Entdecken → 3D-Modelle** (im Sonnensystem) oder in der Infokarte der Erde **Satelliten live** öffnet die drehbare Ansicht.
GlTF-Binärdateien liegen unter `sternkarte/design/3d-modelle/`. Die gezeichneten Erdbahnen sind Demonstrationen, keine Live-Positionen.
Der Hauptasteroidengürtel ist sichtbar; alle Gürtel lassen sich unter **Ansicht → Sonnensystem → Gürtel** getrennt umschalten.
Die Sonne öffnet wie die Planeten per Klick oder Tipp eine Nahansicht mit Informationen.

**Mehr Asteroiden:** Der Hauptgürtel enthält mehr sichtbare Modellpunkte und zwei angedeutete Kirkwood-Lücken. Unter **Ansicht → Sonnensystem → Gürtel → Jupiters Trojaner** lassen sich die beiden Schwärme zuschalten. Sie folgen der groben Richtung Jupiters, ohne echte Asteroidenpositionen vorzutäuschen.

## Zentrales Quellenverzeichnis

In der Website unter **Einstellungen & Hilfe → Über diese Seite → Quellen & Lizenzen** oder direkt über `quellen.html`. Die Fachquellen und Mediencredits werden mit `python bauen.py` aus den thematischen Dateien zusammengeführt. Neue Daten oder Medien bitte mit Quelle, betroffenem Feld, gegebenenfalls Lizenz und Bearbeitung dokumentieren; fehlende Einzelbelege ausdrücklich kennzeichnen.
