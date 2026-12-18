// [Name, RA h, Dec °, Rotverschiebung z, mag, BH-Masse M☉, Notiz, Herkunft der Masse]
// Massen von Quasaren sind meist indirekt bestimmt und oft nur auf einen Faktor 2–3 genau.
const QSOS=[
["3C 273",12.485,2.052,.158,12.844,2.6e8,"Maarten Schmidt identifizierte 1963 die stark rotverschobenen Emissionslinien von 3C 273.","GRAVITY-Modell der räumlich aufgelösten Bewegung des Gases (2018): (2,6 ± 1,1) × 10⁸ Sonnenmassen"],
["3C 48",1.628,33.16,.367,15.929,null,"Früh bekannte Radioquelle; Greenstein und Matthews veröffentlichten 1963 die große Rotverschiebung."],
["3C 279",12.9364,-5.789,.536,15.446,8e8,"Ein Blazar: Sein Jet zeigt fast genau auf die Erde. Eine der ersten Quellen, bei denen scheinbar überlichtschnelle Bewegung nachgewiesen wurde.","Aus der Helligkeit des Zentralbereichs der Wirtsgalaxie; log₁₀(M/M☉) = 8,9 ± 0,5 (Nilsson et al. 2009)"],
["OJ 287",8.9136,20.109,.306,14.546,1.835e10,"Blazar mit wiederkehrenden Ausbrüchen. Ein Modell erklärt sie durch ein Paar Schwarzer Löcher mit rund zwölf Jahren Umlaufzeit.","Masse der größeren Komponente im aus Ausbruchszeiten abgeleiteten Bahnmodell (Dey et al. 2018)"],
["Markarian 421",11.0742,38.209,.030,13.157,1.9e8,"Einer der nächsten Blazare, berühmte Quelle hochenergetischer Gammastrahlung.","Indirekt aus der stellaren Geschwindigkeitsstreuung der Wirtsgalaxie (Barth et al. 2002, Tab. 2)"],
["PG 1302-102",13.0925,-10.555,.278,null,2.51e8,"Graham et al. fanden eine optische Periode von 1.884 ± 88 Tagen. Ein Doppel-Schwarzes-Loch ist eine mögliche Erklärung, kein Nachweis.","Viriale Gesamtschätzung aus der Pa-α-Linie: log₁₀(M/M☉) = 8,4 ± 0,1. Andere Linien ergeben andere Schätzungen (Graham et al., Abschnitt 5)."],
["Twin Quasar",10.0225,55.897,1.41,17.108,1.5e9,"Q0957+561: Ein Quasar, durch eine Vordergrundgalaxie in zwei Bilder geteilt – die erste entdeckte Gravitationslinse (1979).","Aus der Gravitationsrotverschiebung einer Emissionslinie, ±0,5·10⁹ (Fian et al. 2022)"],
["Einsteinkreuz",22.6751,3.359,1.695,17.028,null,"Q2237+030: Eine nahe Galaxie spaltet das Licht des Quasars in vier Bilder in Kreuzform. Hier ist kein ausreichend belegter Massenwert hinterlegt."],
["TON 618",12.4736,31.477,2.219,15.723,4.07e10,"Beherbergt eines der massereichsten bekannten Schwarzen Löcher – rund 40 Milliarden Sonnenmassen.","Einzelepoche: Hβ-basierte viriale Massenschätzung (Ge et al. 2019, Tabelle 2)"],
["S5 0014+81",.2857,81.586,3.366,16.309,4e10,"Einer der leuchtkräftigsten Quasare überhaupt, nahe dem Himmelsnordpol.","Schätzung aus einem Modell der dünnen Akkretionsscheibe; eine andere Scheibengeometrie kann zu einer geringeren Masse führen (Ghisellini et al. 2009)"],
["APM 08279+5255",8.5283,52.755,3.911,null,1e10,"2011 meldeten Astronomen Wasserdampf in einer geschätzten Menge von rund 140 Billionen Erdozeanen; damals ein Rekord.","Rund 10 Milliarden Sonnenmassen aus Emissionslinien-Echos (Saturni et al. 2016); weitere Schätzungen hängen vom Modell der Gravitationslinse ab"],
["SDSS J0100+2802",1.0036,28.04,6.3,18.33,1.2e10,"Ein extrem heller Quasar aus der Frühzeit des Kosmos mit einem riesigen Schwarzen Loch.","Aus Emissionslinien (Wu et al. 2015)"],
["ULAS J1342+0928",13.7023,9.477,7.54,null,7.8e8,"Lange Rekordhalter: Wir sehen ihn, wie er knapp 700 Millionen Jahre nach dem Urknall war.","Viriale Schätzung aus der Breite der Mg-II-Linie und der Kontinuumsleuchtkraft (Bañados et al. 2018)"],
["J0313-1806",3.228844444,-18.110111111,7.6423,null,1.6e9,"2021 als damaliger Rotverschiebungsrekord veröffentlicht; sein Licht stammt aus den ersten rund 700 Millionen Jahren nach dem Urknall.","Aus der Mg-II-Linie (Wang et al. 2021)"],
["EUCL J1729+6410",17.4841,64.1717,7.77,null,null,"Im Juli 2026 als damaliger Fernrekord veröffentlicht (Euclid, z ≈ 7,77). Im November 2026 meldete ESA einen Quasar mit höherer Rotverschiebung (J1504+6252, z = 8,13)."],
["J1504+6252",15.081191944,62.873441667,8.13,null,3.6e8,"Spitzname Dún Aonghasa: im November 2026 als erster bestätigter Quasar jenseits der Rotverschiebung 8 gemeldet (Euclid, Rotverschiebung mit JWST bestätigt). Wir sehen ihn, wie er rund 630 Millionen Jahre nach dem Urknall war. Die Karte verwendet die veröffentlichten J2000-Koordinaten aus Wolf et al., Tabelle 2.","Aus JWST-Spektren, rund 3,6·10⁸ (ESA, November 2026)"]];

const QSO_PHOTOMETRY = {
  "3C 273": [
    {
      "value": 12.844,
      "band": "Gaia G (Vega)",
      "url": "https://gea.esac.esa.int/tap-server/tap/sync?request=doQuery&lang=ADQL&format=csv&query=SELECT+source_id%2Cphot_g_mean_mag+FROM+gaiadr3.gaia_source+WHERE+source_id%3D3700386905605055360",
      "label": "Gaia DR3 · 3700386905605055360",
      "note": "Aus dem mittleren G-Fluss der Gaia-Beobachtungen 2014–2017, keine Einzel- oder heutige Messung."
    }
  ],
  "3C 48": [
    {
      "value": 15.929,
      "band": "Gaia G (Vega)",
      "url": "https://gea.esac.esa.int/tap-server/tap/sync?request=doQuery&lang=ADQL&format=csv&query=SELECT+source_id%2Cphot_g_mean_mag+FROM+gaiadr3.gaia_source+WHERE+source_id%3D316083930556737152",
      "label": "Gaia DR3 · 316083930556737152",
      "note": "Aus dem mittleren G-Fluss der Gaia-Beobachtungen 2014–2017, keine Einzel- oder heutige Messung."
    }
  ],
  "3C 279": [
    {
      "value": 15.446,
      "band": "Gaia G (Vega)",
      "url": "https://gea.esac.esa.int/tap-server/tap/sync?request=doQuery&lang=ADQL&format=csv&query=SELECT+source_id%2Cphot_g_mean_mag+FROM+gaiadr3.gaia_source+WHERE+source_id%3D3677618218816419456",
      "label": "Gaia DR3 · 3677618218816419456",
      "note": "Aus dem mittleren G-Fluss der Gaia-Beobachtungen 2014–2017, keine Einzel- oder heutige Messung."
    }
  ],
  "OJ 287": [
    {
      "value": 14.546,
      "band": "Gaia G (Vega)",
      "url": "https://gea.esac.esa.int/tap-server/tap/sync?request=doQuery&lang=ADQL&format=csv&query=SELECT+source_id%2Cphot_g_mean_mag+FROM+gaiadr3.gaia_source+WHERE+source_id%3D660820614442429056",
      "label": "Gaia DR3 · 660820614442429056",
      "note": "Aus dem mittleren G-Fluss der Gaia-Beobachtungen 2014–2017, keine Einzel- oder heutige Messung."
    }
  ],
  "Markarian 421": [
    {
      "value": 13.157,
      "band": "Gaia G (Vega)",
      "url": "https://gea.esac.esa.int/tap-server/tap/sync?request=doQuery&lang=ADQL&format=csv&query=SELECT+source_id%2Cphot_g_mean_mag+FROM+gaiadr3.gaia_source+WHERE+source_id%3D763335402123160576",
      "label": "Gaia DR3 · 763335402123160576",
      "note": "Aus dem mittleren G-Fluss der Gaia-Beobachtungen 2014–2017, keine Einzel- oder heutige Messung."
    }
  ],
  "TON 618": [
    {
      "value": 15.723,
      "band": "Gaia G (Vega)",
      "url": "https://gea.esac.esa.int/tap-server/tap/sync?request=doQuery&lang=ADQL&format=csv&query=SELECT+source_id%2Cphot_g_mean_mag+FROM+gaiadr3.gaia_source+WHERE+source_id%3D4015522743604478848",
      "label": "Gaia DR3 · 4015522743604478848",
      "note": "Aus dem mittleren G-Fluss der Gaia-Beobachtungen 2014–2017, keine Einzel- oder heutige Messung."
    }
  ],
  "S5 0014+81": [
    {
      "value": 16.309,
      "band": "Gaia G (Vega)",
      "url": "https://gea.esac.esa.int/tap-server/tap/sync?request=doQuery&lang=ADQL&format=csv&query=SELECT+source_id%2Cphot_g_mean_mag+FROM+gaiadr3.gaia_source+WHERE+source_id%3D566773097086885888",
      "label": "Gaia DR3 · 566773097086885888",
      "note": "Aus dem mittleren G-Fluss der Gaia-Beobachtungen 2014–2017, keine Einzel- oder heutige Messung."
    }
  ],
  "SDSS J0100+2802": [
    {
      "value": 18.33,
      "error": 0.03,
      "band": "SDSS z (AB)",
      "url": "https://arxiv.org/pdf/1502.07418#page=2",
      "label": "Wu et al. (2015)",
      "note": "Rotband-Messung, nicht mit Gaia G gleichzusetzen."
    },
    {
      "value": 20.978,
      "band": "Gaia G (Vega)",
      "url": "https://gea.esac.esa.int/tap-server/tap/sync?request=doQuery&lang=ADQL&format=csv&query=SELECT+source_id%2Cphot_g_mean_mag+FROM+gaiadr3.gaia_source+WHERE+source_id%3D307891052807548928",
      "label": "Gaia DR3 · 307891052807548928",
      "note": "Aus dem mittleren G-Fluss der Gaia-Beobachtungen 2014–2017, keine Einzel- oder heutige Messung."
    }
  ],
  "Twin Quasar": [
    {
      "value": 17.108,
      "band": "Gaia G (Vega) · Bild A",
      "url": "https://gea.esac.esa.int/tap-server/tap/sync?request=doQuery&lang=ADQL&format=csv&query=SELECT+source_id%2Cphot_g_mean_mag+FROM+gaiadr3.gaia_source+WHERE+source_id%3D1045166002126206848",
      "label": "Gaia DR3 · 1045166002126206848",
      "note": "Aus dem mittleren G-Fluss der Gaia-Beobachtungen 2014–2017, keine Einzel- oder heutige Messung."
    },
    {
      "value": 16.868,
      "band": "Gaia G (Vega) · Bild B",
      "url": "https://gea.esac.esa.int/tap-server/tap/sync?request=doQuery&lang=ADQL&format=csv&query=SELECT+source_id%2Cphot_g_mean_mag+FROM+gaiadr3.gaia_source+WHERE+source_id%3D1045166002126206720",
      "label": "Gaia DR3 · 1045166002126206720",
      "note": "Aus dem mittleren G-Fluss der Gaia-Beobachtungen 2014–2017, keine Einzel- oder heutige Messung."
    }
  ],
  "Einsteinkreuz": [
    {
      "value": 17.028,
      "error": 0.007,
      "band": "OGLE V · Bild A",
      "url": "https://ftp.astrouw.edu.pl/ogle/ogle3/huchra/A.dat",
      "label": "OGLE-III · Bild A",
      "note": "Gemeinsame Epoche HJD 2452085,89230; erste Zeile der Originaldatei. Variabel durch Mikrolinseneffekte."
    },
    {
      "value": 18.588,
      "error": 0.021,
      "band": "OGLE V · Bild B",
      "url": "https://ftp.astrouw.edu.pl/ogle/ogle3/huchra/B.dat",
      "label": "OGLE-III · Bild B",
      "note": "Gemeinsame Epoche HJD 2452085,89230; erste Zeile der Originaldatei. Variabel durch Mikrolinseneffekte."
    },
    {
      "value": 18.051,
      "error": 0.014,
      "band": "OGLE V · Bild C",
      "url": "https://ftp.astrouw.edu.pl/ogle/ogle3/huchra/C.dat",
      "label": "OGLE-III · Bild C",
      "note": "Gemeinsame Epoche HJD 2452085,89230; erste Zeile der Originaldatei. Variabel durch Mikrolinseneffekte."
    },
    {
      "value": 18.747,
      "error": 0.02,
      "band": "OGLE V · Bild D",
      "url": "https://ftp.astrouw.edu.pl/ogle/ogle3/huchra/D.dat",
      "label": "OGLE-III · Bild D",
      "note": "Gemeinsame Epoche HJD 2452085,89230; erste Zeile der Originaldatei. Variabel durch Mikrolinseneffekte."
    }
  ]
};
