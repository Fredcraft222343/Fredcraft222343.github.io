# Quellen und Grenzen

- [NASA Science: Quasar, Glossar](https://science.nasa.gov/universe/glossary/#quasar) für die Definition. Die beobachtete Strahlung kommt aus der Umgebung des Schwarzen Lochs.
- [ESA, Euclid-Entdeckung J1504+6252](https://www.esa.int/articles/about-us/directorates/science/euclid/euclid-breaks-own-quasar-record-by-40-million-years) und [Wolf et al., A&A, z = 8,13](https://doi.org/10.1051/0004-6361/202662243). Der ältere Katalogpunkt EUCL J1729+6410 ist der historische Rekord aus der Publikation [Euclid Collaboration, z ≈ 7,77](https://doi.org/10.1051/0004-6361/202658883), nicht der aktuelle im Quellenstand dieses Pakets. Der neue Kartenpunkt verwendet die veröffentlichten J2000-Koordinaten.
- [NASA/IPAC NED](https://ned.ipac.caltech.edu/) und [SIMBAD/CDS](https://simbad.cds.unistra.fr/simbad/) verzeichnen Positionen und Referenzen. objektspezifische Suchlinks stehen in objekt-quellen.csv.
- [Wang et al., J0313−1806](https://doi.org/10.3847/2041-8213/abd8c6) als Beleg zum damaligen Rekord. [Planck 2018: kosmologische Parameter](https://doi.org/10.1051/0004-6361/201833910) als Referenz für die Größenordnung. Die Website verwendet ein festes vereinfachtes flaches ΛCDM-Modell (H₀ 67,7; Ωm 0,31) und ist keine Planck-Nachrechnung.

Alle Einzelwerte in objekte.js bleiben als gerundeter Katalogstand erhalten, sofern nicht explizit korrigiert. Variable Helligkeiten sind ohne einheitlichen Filter oder Beobachtungszeitpunkt nicht direkt vergleichbar. Die CSV-Suchlinks sollen beim Nachprüfen helfen, aber belegen nicht pauschal jede historische Aussage.

- 3C 279: [Marshall Cohen, Historie der frühen VLBI-Nachweise, NASA/IPAC NED](https://ned.ipac.caltech.edu/level5/ESSAYS/Cohen/cohen.html).
- APM 08279+5255: [NASA/JPL, Wasserdampf-Fund, 2011](https://www.jpl.nasa.gov/news/astronomers-find-largest-most-distant-reservoir-of-water/).

### Quasar-Modell (Objektansicht)
Das drehbare Modell folgt dem vereinheitlichten Modell aktiver Galaxienkerne ([Antonucci 1993, ARA&A 31, 473](https://doi.org/10.1146/annurev.aa.31.090193.002353); [Urry & Padovani 1995, PASP 107, 803](https://doi.org/10.1086/133630)): Akkretionsscheibe, Breitlinienwolken, Staubtorus, Ionisationskegel, Wirtsgalaxie und bei radiolauten Quellen Jets mit relativistischem Beaming (δ = 1/(Γ(1−β cos θ)), Helligkeit ~ δ^2,7). Größen sind logarithmisch gestaucht, Blickwinkel gewählt, Farben illustrativ; Jets sind eingefärbt, obwohl sie meist nur im Radiobereich sichtbar sind.
- Einordnung: Blazare 3C 279, OJ 287, Markarian 421, S5 0014+81; Jet auch im Sichtbaren: 3C 273 ([Hubble/NASA](https://science.nasa.gov/missions/hubble/nasas-hubble-takes-the-closest-ever-look-at-a-quasar/)); radiolaut: 3C 48, PG 1302-102, Twin Quasar, TON 618. Bei J0313-1806 und EUCL J1729+6410 ist der Radio-Status nicht geprüft; ein fehlender Jet heißt dort nur „nicht bekannt“.
- OJ 287: Die beiden Komponenten und die Umlaufzeit von rund zwölf Jahren sind Ergebnisse des [Bahnmodells von Dey et al. 2018](https://doi.org/10.3847/1538-4357/aadd95), keine direkt aufgelöste Bahn und kein exakter Ausbruchskalender.
- Linsenbild (Einsteinkreuz, Twin Quasar): berechnet mit der Linsengleichung für eine singuläre isotherme Kugel mit äußerer Scherung; Einstein-Radius des Einsteinkreuzes etwa 0,9″ ([Linsenmodelle, arXiv:astro-ph/9408084](https://arxiv.org/abs/astro-ph/9408084)), Bildabstand beim Twin Quasar etwa 6″. Die genaue Lage der Bilder ist nicht nachgerechnet. Vergleich: [Hubble-Aufnahme des Einsteinkreuzes](https://science.nasa.gov/asset/hubble/the-gravitational-lens-g2237-0305/).
- schema.png in der Astrokarte ist ein beschriftetes Bild dieses Modells.

### Massen der Schwarzen Löcher
Quasarmassen sind meist indirekt bestimmt und oft nur auf einen Faktor 2–3 genau. Die Objektkarte nennt die Methode.
- 3C 273: 2,6·10⁸ (GRAVITY Collaboration 2018, [Nature 563, 657](https://arxiv.org/abs/1811.11195)); Reverberation: 4,1·10⁸ ([10-Jahres-Reverberationskampagne, 2019](https://arxiv.org/abs/1811.03812)).
- 3C 279: 10^(8,9±0,5) aus der Wirtsgalaxie ([Nilsson et al. 2009](https://arxiv.org/abs/0908.1618)).
- Markarian 421: rund 1,9 · 10⁸ Sonnenmassen, indirekt aus der stellaren Geschwindigkeitsstreuung der Wirtsgalaxie ([Barth et al., Tabelle 2](https://arxiv.org/pdf/astro-ph/0209562#page=9), log₁₀(M/M☉) = 8,28 ± 0,11). Das ist keine direkte dynamische Messung des Schwarzen Lochs.
- PG 1302-102: Die Karte verwendet aus [Graham et al. (2015), Abschnitt 5](https://arxiv.org/pdf/1501.01375#page=16) die Pa-α-Schätzung von rund 2,51 × 10⁸ Sonnenmassen. Andere Linien und ältere Auswertungen ergeben andere Werte; die Methoden sind unten unterschieden.
- Twin Quasar: (1,5 ± 0,5)·10⁹ aus Gravitationsrotverschiebung ([Fian et al. 2022, A&A 667, A67](https://doi.org/10.1051/0004-6361/202140977)).
- Einsteinkreuz: umstritten, Schätzungen von 10⁷ bis über 10⁹; daher kein Wert eingetragen.
- TON 618: [Ge et al. 2019, Tabelle 2, Zeile 63 und Abschnitt 2.1](https://arxiv.org/pdf/1903.08830#page=13), z = 2,219 und log₁₀(M/M☉) = 10,610, entsprechend rund 4,07 · 10¹⁰ Sonnenmassen. Die Masse beruht auf einer Hβ-basierten Einzelepochen-Schätzung; der tabellierte C-IV-Geschwindigkeitsversatz ist nicht deren Eingabewert.
- S5 0014+81 (S5 0014+813): [Ghisellini et al. 2009](https://arxiv.org/abs/0906.0575), z = 3,366 und rund 4 · 10¹⁰ Sonnenmassen aus einem Modell der dünnen Scheibe; eine andere Geometrie kann zu einer geringeren Masse führen.
- OJ 287: [Dey et al. 2018, Tabelle 2](https://doi.org/10.3847/1538-4357/aadd95), rund 1,835 · 10¹⁰ Sonnenmassen für die größere Komponente im Modell.
- ULAS J1342+0928: [Bañados et al. 2018](https://arxiv.org/pdf/1712.01860#page=2), z = 7,54 und rund 7,8 · 10⁸ Sonnenmassen aus Mg-II-Linienbreite und Kontinuum. Die in der Arbeit angegebenen Helligkeiten sind bandabhängig (Extended Data Table 1); eine allgemeine Magnitude ohne Filter wird nicht mehr gezeigt.
- J0313−1806: [Wang et al. 2021](https://doi.org/10.3847/2041-8213/abd8c6) für z = 7,642 und etwa 1,6 · 10⁹ Sonnenmassen; der Kartenwert für z ist gerundet.
- APM 08279+5255: [Saturni et al. (2016)](https://arxiv.org/abs/1512.03195) finden bei z = 3,911 rund 10 Milliarden Sonnenmassen aus dem Zeitversatz von Emissionslinien. [Riechers et al. (2009), Tab. 6](https://arxiv.org/pdf/0809.0754#page=20) geben den früher angezeigten Wert von 23 Milliarden Sonnenmassen an, eine viriale Schätzung aus C IV und UV-Kontinuum bei angenommener Linsenverstärkung μ = 4. Beide Werte sind methodenabhängige Schätzungen, keine widersprüchlichen exakten Messungen. [Eine weitere Studie (2018)](https://arxiv.org/abs/1804.10038) gibt eine Schätzung an, die von der angenommenen Linsenverstärkung abhängt. Die nicht zugeordnete Helligkeitsangabe wurde entfernt.
- J1504+6252 („Dún Aonghasa“): z = 8,13, Masse rund 3,6·10⁸ aus JWST-Spektren; ESA-Meldung vom 24. November 2026 (Euclid, Bestätigung mit Keck, LBT, Hubble und JWST). [Wolf et al., Tabelle 2](https://arxiv.org/html/2611.31385v1) belegt Rektaszension 15ʰ 04ᵐ 52,291ˢ und Deklination +62° 52′ 24,39″ (J2000).
- SDSS J0100+2802: [Wu et al. 2015](https://www.nature.com/articles/nature14241), Rotverschiebung 6,30 und geschätzte Masse rund 1,2 · 10¹⁰ Sonnenmassen.

- J0313−1806: [Wang et al. (2021), Tab. 1](https://arxiv.org/pdf/2101.03179#page=5): J2000 03h 13m 43,84s, −18° 06′ 36,4″; [C II]-Rotverschiebung 7,6423 ± 0,0013, Mg-II-basierte Masse (1,6 ± 0,4) Milliarden Sonnenmassen. 20,92 mag ist ein Infrarotwert im J-Band, keine visuelle Helligkeit.

### Nachweise zu sechs weiteren Objekten
- **3C 273:** [Schmidt (1963)](https://www.nature.com/articles/1971040a0) identifizierte die Rotverschiebung. [GRAVITY Collaboration (2018), S. 5](https://arxiv.org/pdf/1811.11195#page=5): modellabhängige Masse (2,6 ± 1,1) × 10⁸ Sonnenmassen aus der räumlich aufgelösten Bewegung des Gases.
- **3C 48:** [Greenstein und Matthews (1963)](https://www.nature.com/articles/1971041a0), Originalarbeit zur Rotverschiebung.
- **3C 279:** [Nilsson et al. (2009)](https://arxiv.org/abs/0908.1618): log₁₀(M/M☉) = 8,9 ± 0,5 aus der Helligkeit des Zentralbereichs der Wirtsgalaxie; der Mittelwert entspricht rund 8 × 10⁸ Sonnenmassen.
- **PG 1302−102:** [Graham et al. (2015), Abschnitt 5](https://arxiv.org/pdf/1501.01375#page=16): Pa-α ergibt log₁₀(M/M☉) = 8,4 ± 0,1, also rund 2,51 × 10⁸ Sonnenmassen als Gesamtschätzung. Hβ und Pa-β liefern andere Werte. Die beobachtete Periodizität allein bestätigt kein Doppel-Schwarzes-Loch.
- **Twin Quasar Q0957+561:** [Fian et al.](https://arxiv.org/abs/2107.11791) schätzen (1,5 ± 0,5) × 10⁹ Sonnenmassen aus der Gravitationsrotverschiebung von Fe III.
- **Einsteinkreuz Q2237+030:** [Huchra et al. (1985)](https://ntrs.nasa.gov/citations/19850050100), Entdeckung des Linsensystems und Rotverschiebung z = 1,695 des Hintergrundquasars. Kein Massenwert aus dieser Arbeit übernommen.

- **Photometrie:** Die Quellenübersicht ersetzt die zuvor bandlosen Werte durch genau zugeordnete Messdaten. [ESA Gaia DR3](https://www.cosmos.esa.int/web/gaia/data-release-3) liefert mittlere G-Magnituden; [OGLE-III](https://ftp.astrouw.edu.pl/ogle/ogle3/huchra/) trennt die vier Bilder des Einsteinkreuzes. Zwischen Messbändern, Linsenbildern und Epochen nicht direkt vergleichen.
