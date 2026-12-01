# Sternhimmel live

## Start und GitHub Pages

- `index.html` ist der Einstieg. Im GitHub-Repository gehören die **entpackten Dateien und Ordner** direkt in den Stamm (mit `.nojekyll`).
- Für dieses Paket mit vielen Dateien ist GitHub Desktop oder Git zuverlässiger als einzeln im Browser hochzuladen. Das Repository zuerst klonen, dann den ZIP-Inhalt hinein kopieren, committen und pushen. [GitHub: Dateien hinzufügen](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository).
- Unter **Settings → Pages → Deploy from a branch** den hochgeladenen Branch und **/(root)** wählen. [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site). Vor Veröffentlichungen Berechtigungen und die Herkunft etwaiger eigener Designs prüfen.
- Lokaler Start mit `python -m http.server 8000` aus diesem Ordner, dann `http://localhost:8000` öffnen. Damit funktionieren auch PNG-Texturen und der gemeinsame Designordner. Kein Passwort, keine Backend-App und keine API-Schlüssel nötig.
- **Sternbild-Bilder** und **Hintergrundmusik** sind im Menü getrennt schaltbar. 26 Sternbilder haben ein gezeichnetes Motiv. Linienkarten gibt es für alle 88. Die Musik „Sternenruhe“ startet nur nach Klick, Lautstärke bleibt lokal gespeichert.

## Ordner und Bearbeitung

| Bereich | Design | Fakten | Programm |
|---|---|---|---|
| `sternkarte/` | PNG-Texturen, PNG-Motive, DXF-Linienkarten und -Motive | Sternkataloge, Sterne/Planeten, Notizen und Quellen | Sternkarte, 3D-Sternbilder, Sonnensystem, Physiklabor |
| `quasare/` | PNG/DXF-Schema | Objektliste, Quellen und Glossar | interaktive Astrokarte, vereinfachte Kosmologie |
| `schwarze-loecher/` | PNG/DXF-Schema | Objektliste, Quellen und Grundlagen | Kamera, Offline-Modell und optionales WebGL |
| `gemeinsam/` | Styles und lokale Ambient-Musik | — | HTML-Vorlage, gemeinsam genutztes Programm, Bauplan und fertiges Browser-Skript |

In jedem der neun Themen-Unterordner gibt es **UMSETZUNG.txt**. DXF-Dateien enthalten editierbare Linien; die Shader-, Canvas- und Animationslogik bleibt ausführbarer Webcode. Die statischen Zeichnungen sind keine astronomischen Fotografien oder CAD-Volumenkörper.

### Wie Änderungen in die Website kommen
- Eigenes Planetenbild: unter `Designs/` ablegen und in `Designs/designs.json` eintragen. Das Demo-Bild ist bereits eingetragen. Mit `"default": true` wird das Bild beim Start geladen. Vorzugsweise PNG/JPG/WebP im Format 2:1, keine 3D-Modelldatei.
- Motive und Texturen: vorhandene PNGs unter `sternkarte/design/` ersetzen oder ergänzen. Neue Bildkarten über `bildpfade.js` zuordnen. DXFs sind Designquellen, der Browser lädt PNGs.
- Fakten oder Programm geändert? Aus dem Repository `python bauen.py` ausführen und die erzeugte `index.html` sowie `gemeinsam/programm/app.js` zusammen mit den Quelldateien committen. Kein zusätzlicher Download und keine Python-Abhängigkeiten für diesen Bauprozess. Die fertigen Dateien liegen schon bei.
- Bei einer öffentlichen Veröffentlichung die Quellenverzeichnisse und Lizenzhinweise nicht entfernen. Historisch übernommene Werte ohne sicher zugeordneten Einzelbeleg sind als solche gekennzeichnet.

## 3D-Modelle und Gürtel
**Sonnensystem → Satelliten** oder im Menü **3D-Modelle: Satelliten und Sonne** öffnet die drehbare Ansicht.
GlTF-Binärdateien liegen unter `sternkarte/design/3d-modelle/`. Die gezeichneten Erdbahnen sind Demonstrationen, keine Live-Positionen.
Der Hauptasteroidengürtel ist sichtbar; beide Gürtel lassen sich unter **Menü → Ebenen** getrennt umschalten.
Die Sonne mit Gesicht lässt sich im Modellbereich auf die Standarddarstellung umschalten. Das Vorlagenbild ist Teil dieses Pakets; vor öffentlichem Hochladen die Rechte prüfen.

**Mehr Asteroiden:** Der Hauptgürtel enthält mehr sichtbare Modellpunkte und zwei angedeutete Kirkwood-Lücken. Unter **Menü → Ebenen → Jupiters Trojaner** lassen sich die beiden Schwärme zuschalten. Sie folgen der groben Richtung Jupiters, ohne echte Asteroidenpositionen vorzutäuschen.
