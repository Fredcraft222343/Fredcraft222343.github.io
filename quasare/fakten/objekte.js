// [Name, RA h, Dec °, Rotverschiebung z, mag, BH-Masse M☉, Notiz, Herkunft der Masse]
// Massen von Quasaren sind meist indirekt bestimmt und oft nur auf einen Faktor 2–3 genau.
const QSOS=[
["3C 273",12.485,2.052,.158,12.9,2.6e8,"Der hellste Quasar am Himmel und der erste, der 1963 als solcher erkannt wurde. Schon mit einem 20-cm-Teleskop sichtbar.","Gemessen mit GRAVITY (2018): Bahnbewegung der Gaswolken direkt aufgelöst; ältere Schätzungen 4–9·10⁸"],
["3C 48",1.628,33.16,.367,16.2,null,"Der erste entdeckte Quasar (Radioquelle, 1960); seine Natur wurde erst nach 3C 273 verstanden."],
["3C 279",12.9364,-5.789,.536,17.8,8e8,"Ein Blazar: Sein Jet zeigt fast genau auf die Erde. Eine der ersten Quellen, bei denen scheinbar überlichtschnelle Bewegung nachgewiesen wurde.","Aus der Helligkeit der Wirtsgalaxie, unsicher um etwa Faktor 3 (Nilsson et al. 2009)"],
["OJ 287",8.9136,20.109,.306,15.4,1.835e10,"Blazar mit einem mutmaßlichen Paar Schwarzer Löcher, das sich alle 12 Jahre umkreist und dabei aufblitzt.","Aus dem Bahnmodell des Doppel-Schwarzen-Lochs (Dey et al. 2018)"],
["Markarian 421",11.0742,38.209,.030,13.3,1e9,"Einer der nächsten Blazare, berühmte Quelle hochenergetischer Gammastrahlung.","Nur Größenordnung, aus der Breite der Emissionslinien (Gorham et al. 2000)"],
["PG 1302-102",13.0925,-10.555,.278,15.2,1e9,"Periodisch schwankender Quasar, Kandidat für ein enges Doppel-Schwarzes-Loch.","Größenordnung; Schätzungen bis etwa 2,5·10⁹"],
["Twin Quasar",10.0225,55.897,1.41,17,1.5e9,"Q0957+561: Ein Quasar, durch eine Vordergrundgalaxie in zwei Bilder geteilt – die erste entdeckte Gravitationslinse (1979).","Aus der Gravitationsrotverschiebung einer Emissionslinie, ±0,5·10⁹ (Fian et al. 2022)"],
["Einsteinkreuz",22.6751,3.359,1.695,16.8,null,"Q2237+030: Eine nahe Galaxie spaltet das Licht des Quasars in vier Bilder in Kreuzform. Die Masse des Schwarzen Lochs ist umstritten (Schätzungen von 10⁷ bis über 10⁹ Sonnenmassen)."],
["TON 618",12.4736,31.477,2.219,15.9,4.07e10,"Beherbergt eines der massereichsten bekannten Schwarzen Löcher – rund 40 Milliarden Sonnenmassen.","Aus der Breite der Emissionslinien (Ge et al. 2019)"],
["S5 0014+81",.2857,81.586,3.366,16.5,4e10,"Einer der leuchtkräftigsten Quasare überhaupt, nahe dem Himmelsnordpol.","Aus der Leuchtkraft der Scheibe; möglicherweise kleiner, falls der Jet die Helligkeit verstärkt (Ghisellini et al. 2009)"],
["APM 08279+5255",8.5283,52.755,3.911,15.2,2.3e10,"2011 meldeten Astronomen Wasserdampf in einer geschätzten Menge von rund 140 Billionen Erdozeanen; damals ein Rekord.","Aus Emissionslinien; durch Gravitationslinse verstärkt, daher unsicher"],
["SDSS J0100+2802",1.0036,28.04,6.3,17.6,1.2e10,"Ein extrem heller Quasar aus der Frühzeit des Kosmos mit einem riesigen Schwarzen Loch.","Aus Emissionslinien (Wu et al. 2015)"],
["ULAS J1342+0928",13.7023,9.477,7.54,20.5,7.8e8,"Lange Rekordhalter: Wir sehen ihn, wie er knapp 700 Millionen Jahre nach dem Urknall war.","Aus der Mg-II-Linie (Bañados et al. 2018)"],
["J0313-1806",3.2289,-18.11,7.64,20.9,1.6e9,"2021 als damaliger Rotverschiebungsrekord veröffentlicht; sein Licht stammt aus den ersten rund 700 Millionen Jahren nach dem Urknall.","Aus der Mg-II-Linie (Wang et al. 2021)"],
["EUCL J1729+6410",17.4841,64.1717,7.77,null,null,"Im Juli 2026 als damaliger Fernrekord veröffentlicht (Euclid, z ≈ 7,77). Im November 2026 meldete ESA einen Quasar mit höherer Rotverschiebung (J1504+6252, z = 8,13)."]];
