# Sternhimmel auf GitHub Pages

Den Inhalt dieses Pakets in den Stamm eines eigenen Website-Repositorys kopieren.
Unter **Settings → Pages → Deploy from a branch** den gewünschten Branch und **/(root)** wählen.
`index.html`, `.nojekyll` und der Ordner `designs/` liegen nebeneinander.
Die eingebetteten Quellen- und Lizenzhinweise bleiben erhalten. Nur Bilder veröffentlichen, die ihr verwenden dürft.

## Neue Planeten-Designs

1. PNG, JPG oder WebP als flache 360°-Oberflächenkarte (Seitenverhältnis 2:1, empfohlen 1024 × 512 oder 2048 × 1024) in `designs/` ablegen.
2. In `designs/designs.json` einen Eintrag wie den Demo-Eintrag ergänzen und den Dateinamen exakt übernehmen.
3. `default: true` setzt dieses Design beim Start automatisch. Für jeden Körper kann nur ein Design Standard beim Start sein. Andernfalls kann man es unter **Menü → Planeten-Designs** wählen.

Zulässige IDs für `body`: `sonne`, `merkur`, `venus`, `erde`, `mars`, `jupiter`, `saturn`, `uranus`, `neptun`, `mond`.
Die Form bleibt die vorhandene Kugel; Bahnen, Größen und Saturnringe ändern sich nicht. Eine Fotografie einer bereits gerenderten Planetenkugel wird als Bild auf die Kugel gewickelt, macht aber keine gute 360°-Karte. Wenn ihr ein 3D-Modell habt, exportiert idealerweise seine flache Farbtextur. GLB-, OBJ- oder FBX-Dateien werden nicht importiert.

Auch ohne Repository-Ordner funktioniert die Karte mit den eingebetteten Standardtexturen. Eigene Fotos können lokal im Menü ausprobiert werden, ohne Upload; sie bleiben nur im geöffneten Tab. Der gemeinsame Design-Ordner wird nur geöffnet, wenn die Seite über HTTP(S) läuft, nicht beim Doppelklick auf eine HTML-Datei.

`mars-demo.png` ist ein eigens für dieses Paket erzeugtes schematisches Demo-Design, keine astronomische Aufnahme.
