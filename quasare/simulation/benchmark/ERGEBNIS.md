# Benchmark der 3D-Quasar-Simulation (WebGPU)

Datum: 8. 12. 2026. Gemessen wurde `quasare/simulation/index.html` (3D-MHD auf 64³ Zellen mit Lichtwegen in der Kerr-Metrik) vor und nach der Änderung „Stufe Schwaches Gerät, Zeichnen nur bei Änderung“.

- **Vorher:** Stand von Commit 0b5c50f.
- **Nachher:** Stand nach der Änderung.

Die Rohdaten liegen in diesem Ordner, die Werkzeuge zum Wiederholen in `werkzeug/`.

## Messgerät

| | |
|---|---|
| Rechner | Laptop, Intel Core i7-8665U |
| Grafik | Intel UHD Graphics 620 (WebGPU: intel, gen-9), Hauptspeicher wird mitgenutzt |
| Browser | Chrome ohne Bildschirm (headless), echte Grafikkarte, Bildschirmtakt 60 Hz |
| Fenster | 1280 × 800, Pixeldichte 1 |

**Wichtig:** Die UHD 620 ist eine sehr schwache Grafik. Die Zahlen sind deshalb ein Richtwert für schwache Geräte, nicht für typische Rechner. Auf einer RTX 3060 dauert ein Simulationsschritt laut Quelltext etwa 1,2 ms, hier dauert er 34 ms.

## Einzelkosten pro Aufruf (Adresse `#bench`)

Diese Kosten stammen aus Programmteilen, die nicht verändert wurden. Vorher und nachher sind sie gleich; die Unterschiede liegen im Messrauschen.

| Arbeit | vorher | nachher |
|---|---|---|
| 1 Simulationsschritt (RK2, alle Kernel) | 33,6 ms | 34,1 ms |
| Felder für das Bild exportieren | 1,4 ms | 1,5 ms |
| 1 Bild, volle Auflösung (1,02 Mio. Bildpunkte) | 2208 ms | 2211 ms |
| 1 Bild, 75 % (576 000 Bildpunkte) | 829 ms | 826 ms |
| 1 Bild, 50 % (256 000 Bildpunkte) | 369 ms | 366 ms |

Ein Bild kostet also bei kleiner Auflösung etwa 1,4 µs pro Bildpunkt, bei voller Auflösung etwa 2,2 µs. Ein Simulationsschritt treibt die Zeit um dt = 0,026 r_s/c voran.

## Dauerlast je Qualitätsstufe

Gemessen wurde mit der Adresse `#noui_force3d`, ohne Oberfläche. Ohne `force3d` würde die Seite auf diesem Gerät selbst auf die Aufnahme umschalten. Jede Stufe lief 10 s; danach wurde angehalten, 8 s gewartet und 6 s lang gemessen.

Die Spalten bedeuten:
- **GPU belegt:** Anteil der Zeit, in der die Grafikkarte abgeschickte Arbeit erledigt. Gemessen von jedem `submit` bis `onSubmittedWorkDone`; Werte knapp über 100 % entstehen durch Rückstau.
- **Bilder/s:** wirklich gezeichnete Bilder pro Sekunde.
- **Zeit/s:** simulierte Zeit in r_s/c pro Sekunde.

### Vorher

| Stufe | läuft: GPU belegt | Bilder/s | Zeit/s | Auflösung | angehalten: GPU belegt | angehalten: Bilder/s |
|---|---|---|---|---|---|---|
| Hoch | 96 % | 0,7 | 0,44 | 75 % | **116 %** | 1,2 |
| Mittel | 100 % | 0,9 | 0,40 | 65 % | **100 %** | 1,2 |
| Sparsam | 106 % | 1,2 | 0,30 | 45 % | **96 %** | 3,7 |

### Nachher

| Stufe | läuft: GPU belegt | Bilder/s | Zeit/s | Auflösung | angehalten: GPU belegt | angehalten: Bilder/s |
|---|---|---|---|---|---|---|
| Hoch | 100 % | 1,2 | 0,72 | 29 % | **0 %** | 0 |
| Mittel | 102 % | 1,2 | 0,54 | 29 % | **0 %** | 0 |
| Sparsam | 97 % | 2,2 | 0,55 | 28 % | **0 %** | 0 |
| Schwaches Gerät (neu) | **78 %** | **14,8** | 0,26 | 15 % (≤ 120 000 Bildpunkte) | **0 %** | 0 |

Prozessorzeit im Ruhezustand (angehalten, Stufe „Schwaches Gerät“, mit Oberfläche): **15 ms pro Sekunde**. Ohne den neuen Ruhezustand (Punkt 6 unten) waren es 46 ms pro Sekunde. Die alte Fassung brauchte auf diesem Gerät nur etwa 6 ms pro Sekunde, aber nur weil die voll ausgelastete Grafikkarte ihre Schleife auf etwa 1 Bild pro Sekunde bremste. Auf einer schnellen Grafikkarte zeichnete sie auch angehalten 60 Bilder pro Sekunde.

## Verhalten auf diesem Gerät ohne `force3d` (wie für Besucher)

| | vorher | nachher |
|---|---|---|
| Start | Hoch, etwa 0,7 Bilder/s | Hoch |
| nach 9 s | unverändert | wechselt selbst auf **Schwaches Gerät** |
| nach etwa 30 s | unverändert | wechselt auf die **vorgerechnete Aufnahme** (dieselbe Simulation, als Video) |
| nach 4 min | noch immer Hoch, etwa 1 Bild/s, Grafikkarte voll ausgelastet | – |

Der Grund für den Wechsel: Auch in der Stufe „Schwaches Gerät“ liefe die Zeit hier nur mit 0,26 r_s/c pro Sekunde. Die Untergrenze ist 1 r_s/c pro Sekunde; darunter bräuchte die ganze Zeitleiste (1000 r_s/c) über eine Stunde. Live-3D braucht deshalb eine Grafik, die einen Simulationsschritt in höchstens etwa 10 ms schafft, also etwa dreimal so schnell wie die UHD 620 ist.

## Genauigkeit

Geprüft wurde, ob die Simulation in jeder Stufe dasselbe Ergebnis liefert (`genauigkeit.json`):
- Der Lauf startet neu und rechnet genau 99 Schritte (t = 2,6 r_s/c).
- Verglichen werden Dichte, Impuls, Energie und Magnetfeld in allen 64³ Zellen.

Schon zwei gleiche Läufe der alten Fassung sind nicht bitgenau gleich. Grund ist ein Wettlauf im Update-Kernel, der schon vor dieser Änderung bestand: Er liest Flächenwerte der Nachbarzellen, die gleichzeitig geschrieben werden. Das ist die Rauschgrenze.

| Vergleich | Dichte (rel. L2) | Energie | Magnetfeld B_x | B_z |
|---|---|---|---|---|
| alt gegen alt (Rauschgrenze) | 8,5·10⁻⁸ | 1,3·10⁻⁷ | 2,0·10⁻⁵ | 6,7·10⁻⁷ |
| neu gegen neu | 7,3·10⁻⁸ | 1,3·10⁻⁷ | 2,0·10⁻⁵ | 6,6·10⁻⁷ |
| neu gegen alt | 6,9·10⁻⁸ | 1,3·10⁻⁷ | 2,0·10⁻⁵ | 6,6·10⁻⁷ |
| „Schwaches Gerät“ live gegen alt | 6,7·10⁻⁸ | 1,3·10⁻⁷ | 1,8·10⁻⁵ | 6,5·10⁻⁷ |

Alle Abweichungen liegen auf der Rauschgrenze. Die Genauigkeit der Simulation ist also unverändert. Gitter (64³), Zeitschritt (CFL 0,3), Rechenverfahren und die Schrittweiten der Lichtwege wurden nicht angefasst. Die Stufen ändern nur Bildgröße, Bildrate und wie schnell die Zeit abläuft.

## Was geändert wurde

1. **Neue Stufe „Schwaches Gerät“:**
   - Pixeldichte 1, höchstens 120 000 Bildpunkte, höchstens 30 Bilder pro Sekunde.
   - Bildgröße und Rechentempo richten sich nach der gemessenen Rechenzeit der Grafikkarte: höchstens 40 % der Zeit für die Simulation und 25 % für das Bild.
2. **Zeichnen nur bei Änderung:**
   - Angehalten und ohne Bedienung wird nichts neu gezeichnet. Vorher wurde jedes Bild neu berechnet, mit bis zu 600 Runge-Kutta-Schritten pro Bildpunkt.
   - Die Felder werden nur nach einem Simulationsschritt neu exportiert.
3. **Automatische Bildgröße:**
   - Sie wird nur in Abschnitten angepasst, in denen auch gezeichnet wurde. Vorher wurde die Auflösung im Stillstand hochgeregelt.
   - Ausgewertet wird spätestens alle 1,5 s statt alle 30 Bilder; bei 0,7 Bildern pro Sekunde waren das vorher 40 s.
4. **Zu schwache Grafik:** Die Seite wechselt erst auf „Schwaches Gerät“, dann auf die Aufnahme. Vorher brauchte der Wechsel auf die Aufnahme mehr als 400 gezeichnete Bilder, hier also rund 7 Minuten.
5. **Diagnose:** Das Rücklesen des ganzen Gitters (3 × 4,4 MB alle 2,5 s) läuft nur noch, wenn die Diagnose angezeigt wird (`#debug`).
6. **Ruhezustand:**
   - Angehalten und ohne Bedienung laufen Simulationsschleife und Oberfläche nur 10-mal statt 60-mal pro Sekunde.
   - Ziehen, Rad, Tasten und Knöpfe wecken sie sofort.
   - Die Oberfläche ändert das DOM nur noch, wenn sich ein Wert ändert, und baut die Markierungen nur bei Kamera- oder Auswahländerung neu.
7. **Gespeicherte Wahl:** Die gewählte Stufe wird gespeichert (`localStorage` `quasarQualitaet`). Über die Adresse wählbar: `#schwach`, `#sparsam`, `#mittel`, `#hoch`.

## Wiederholen

Voraussetzungen: Node 22 oder neuer und Chrome. Python ist nicht nötig.

```
node quasare/simulation/benchmark/werkzeug/messen.mjs <Repository-Ordner> ergebnis.json 1280 800 1
node quasare/simulation/benchmark/werkzeug/genauigkeit.mjs <Ordner alte Fassung> <Ordner neue Fassung> genauigkeit.json
node quasare/simulation/benchmark/werkzeug/ablauf.mjs <Repository-Ordner> ablauf 90
```

Hinweise:
- Die Werkzeuge belegen die Ports 8765 (Webserver) und 9333 (Chrome-Steuerung).
- Mit `CHROME=…` lässt sich ein anderer Chrome-Pfad angeben, mit `PROFIL=…` ein anderer Profilordner.
- Für die alte Fassung den Stand von Commit 0b5c50f in einen eigenen Ordner legen, z. B. mit `git worktree add ../alt 0b5c50f`.

**Hinweis zur Quelle:** `quasare/simulation/index.html` wird im Projekt Quasar-Simulation gebaut und hierher kopiert. Diese Änderungen müssen dort übernommen werden, sonst überschreibt sie die nächste Kopie.

## Wiederholung (8. 12. 2026, Stand Commit fad915f)

Ein zweiter Lauf mit `werkzeug/messen.mjs` und neuem Chrome-Profil (`wiederholung.json`). Ein erster Versuch mit dem frischen Profil lieferte ungültige Werte (0 ms pro Schritt, keine Stufen) und wurde verworfen; vermutlich ein Kaltstart des Profils. Gleiches Gerät, gleiche Einstellungen.

| | vorher | nachher | Wiederholung |
|---|---|---|---|
| 1 Simulationsschritt | 33,6 ms | 34,1 ms | 33,6 ms |
| 1 Bild, 50 % | 369 ms | 366 ms | 369 ms |
| Hoch, läuft: GPU / Bilder/s | 96 % / 0,7 | 100 % / 1,2 | 99 % / 0,8 |
| Sparsam, läuft: GPU / Bilder/s | 106 % / 1,2 | 97 % / 2,2 | 99 % / 2,2 |
| Schwaches Gerät, läuft: GPU / Bilder/s | – | 78 % / 14,8 | 81 % / 15,0 |
| angehalten, alle Stufen: GPU | 96–116 % | 0 % | 0 % |
| angehalten: Prozessor (ohne Oberfläche) | 4–141 ms/s | 10–11 ms/s | 8–10 ms/s |

Die Wiederholung bestätigt die Messung nach der Änderung. Die Abweichungen von wenigen Prozent liegen im Messrauschen.
