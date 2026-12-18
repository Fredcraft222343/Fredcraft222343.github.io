// [Name, RA h, Dec °, mag, Entfernung Lj, Radius R☉, Spektraltyp, Sternbild, optionale Zusatzdaten]
const STARS=[
["Sirius",6.752,-16.716,-1.46,8.6,1.71,"A1V","Großer Hund",{verifiedRadius:true,source:"https://arxiv.org/abs/astro-ph/0306604",sourceName:"Kervella et al. (2003) · Radius von Sirius A"}],["Canopus",6.399,-52.696,-.74,310,73.2,"A9II","Kiel des Schiffs",{"verifiedRadius":true,"radiusDecimals":1,"source":"https://arxiv.org/pdf/2109.07153#page=5","sourceName":"Domiciano de Souza et al. (2021) · interferometrischer Radius","radiusNote":"73,2 ± 3,9 Sonnenradien aus Interferometrie und Hipparcos-Entfernung."}],
["Arktur",14.261,19.182,-.05,36.7,25.4,"K1.5III","Bärenhüter",{"verifiedRadius":true,"source":"https://arxiv.org/abs/1109.4425","sourceName":"Ramírez & Allende Prieto (2011) · Radius","radiusNote":"25,4 ± 0,2 Sonnenradien."}],["Alpha Centauri",14.66,-60.834,-.27,4.37,1.2234,"G2V","Zentaur",{"verifiedRadius":true,"source":"https://arxiv.org/abs/1610.06185","sourceName":"Kervella et al. (2017) · Radien von A und B","radiusNote":"Die Radiusangabe gilt für den Hauptstern Alpha Centauri A: 1,2234 ± 0,0053 Sonnenradien. B misst 0,8632 ± 0,0037 Sonnenradien."}],
["Proxima Centauri",14.495,-62.679,11.1,4.25,.154,"M5.5Ve","Zentaur"],["Wega",18.616,38.784,.03,25,2.619,"A0V","Leier",{"verifiedRadius":true,"source":"https://chara.gsu.edu/files/papers/2012_Monnier_ApJL_761_L3.pdf#page=3","sourceName":"Monnier et al. (2012), Tabelle 2","radEq":2.726,"radPol":2.418,"radiusNote":"Das bevorzugte Modell ergibt am Äquator 2,726 ± 0,006 und am Pol 2,418 ± 0,012 Sonnenradien.","equivalentRadius":true}],
["Kapella",5.278,45.998,.08,42.9,11.98,"G3III","Fuhrmann",{"verifiedRadius":true,"source":"https://repozitorij.pmf.unizg.hr/articles/pmf%3A7730/download/0#page=7","sourceName":"Torres et al. (2015) · revidierte Systemparameter","radiusNote":"Die Tabellenwerte gelten für die einzelnen Sterne: A 11,98 ± 0,57, B 8,83 ± 0,33 Sonnenradien. Die Karte verwendet A."}],["Rigel",5.242,-8.202,.13,860,74,"B8Ia","Orion"],
["Prokyon",7.655,5.225,.34,11.5,2.05,"F5IV","Kleiner Hund",{verifiedRadius:true,source:"https://arxiv.org/abs/astro-ph/0309148",sourceName:"Kervella et al. (2004) · Radius von Prokyon A"}],["Achernar",1.629,-57.237,.46,139,7.3,"B6V","Eridanus"],
["Beteigeuze",5.919,7.407,.5,548,764,"M1Ia","Orion",{"verifiedRadius":true,"source":"https://arxiv.org/abs/2006.09837","sourceName":"Joyce et al. (2020) · Modell für Radius und Entfernung","distApprox":true,"radiusNote":"Modellschätzung: 764 Sonnenradien (+116/−62), Entfernung etwa 550 Lichtjahre (+88/−49). Eine andere Methode kommt auf etwa 724 Lichtjahre.","extraSource":"https://arxiv.org/abs/1706.06020","extraSourceName":"Harper et al. (2017) · alternative Radioastrometrie"}],["Hadar",14.064,-60.373,.61,390,8.6,"B1III","Zentaur"],
["Atair",19.846,8.868,.76,16.7,1.888,"A7V","Adler",{"verifiedRadius":true,"source":"https://arxiv.org/pdf/0706.0867#page=11","sourceName":"Monnier et al. (2007), Tabelle 1","radEq":2.029,"radPol":1.634,"radiusNote":"Im Modell mit frei angepasster Dunkelung durch Rotation: Äquator 2,029 ± 0,007, Pol 1,634 ± 0,011 Sonnenradien.","equivalentRadius":true}],["Acrux",12.443,-63.099,.76,320,7.8,"B0.5IV","Kreuz des Südens"],
["Aldebaran",4.599,16.509,.86,65.3,44.2,"K5III","Stier",{"verifiedRadius":true,"source":"https://arxiv.org/abs/astro-ph/0502181","sourceName":"Richichi & Roccatagliata (2005) · Radius","radiusNote":"Aus dem randverdunkelten Winkeldurchmesser von 20,58 ± 0,03 Millibogensekunden folgt mit der Entfernung ein Radius von 44,2 ± 0,9 Sonnenradien."}],["Antares",16.49,-26.432,.96,550,680,"M1.5Iab","Skorpion",{"verifiedRadius":true,"radiusDecimals":0,"source":"https://arxiv.org/pdf/1304.4800#page=5","sourceName":"Ohnaka et al. (2013) · photosphärischer Radius","radiusNote":"Rund 680 Sonnenradien, aus dem randverdunkelten Winkeldurchmesser und der Parallaxe abgeleitet."}],
["Spica",13.42,-11.161,.97,250,7.5,"B1III","Jungfrau"],["Pollux",7.755,28.026,1.14,33.8,9.1,"K0III","Zwillinge"],
["Fomalhaut",22.961,-29.622,1.16,25.1,1.842,"A3V","Südlicher Fisch",{"verifiedRadius":true,"source":"https://iopscience.iop.org/article/10.1088/2041-8205/754/2/L20","sourceName":"Mamajek (2012) · Radius","radiusNote":"1,842 ± 0,019 Sonnenradien aus der Analyse von Winkeldurchmesser und Entfernung."}],["Deneb",20.69,45.28,1.25,2600,203,"A2Ia","Schwan"],
["Mimosa",12.795,-59.689,1.25,280,8.4,"B0.5III","Kreuz des Südens"],["Regulus",10.14,11.967,1.35,79.3,3.788,"B8IV","Löwe",{"verifiedRadius":true,"source":"https://iopscience.iop.org/article/10.1086/430730/pdf#page=12","sourceName":"McAlister et al. (2005), Tabelle 5","radEq":4.16,"radPol":3.14,"radiusNote":"Modellwerte für den Hauptstern: Äquator 4,16 ± 0,08 und Pol 3,14 ± 0,06 Sonnenradien.","equivalentRadius":true}],
["Adhara",6.977,-28.972,1.5,430,13.9,"B2II","Großer Hund"],["Castor",7.577,31.888,1.58,49,2.4,"A1V","Zwillinge"],
["Gacrux",12.519,-57.113,1.63,88.6,73,"M3.5III","Kreuz des Südens"],["Schaula",17.56,-37.104,1.62,570,8.8,"B2IV","Skorpion"],
["Bellatrix",5.419,6.35,1.64,250,5.75,"B2III","Orion"],["Elnath",5.438,28.608,1.65,134,4.2,"B7III","Stier"],
["Miaplacidus",9.22,-69.717,1.67,113,6.8,"A1III","Kiel des Schiffs"],["Alnilam",5.603,-1.202,1.69,1200,42,"B0Ia","Orion"],
["Alnair",22.137,-46.961,1.74,101,3.4,"B6V","Kranich"],["Alnitak",5.679,-1.943,1.77,1260,20,"O9.5Ib","Orion"],
["Alioth",12.9,55.96,1.77,82.6,4.1,"A1III","Großer Bär"],["Mirfak",3.405,49.861,1.79,510,54,"F5Ib","Perseus"],
["Dubhe",11.062,61.751,1.79,123,30,"K0III","Großer Bär"],["Wezen",7.14,-26.393,1.83,1800,188,"F8Ia","Großer Hund"],
["Kaus Australis",18.403,-34.385,1.85,143,6.8,"B9.5III","Schütze"],["Avior",8.375,-59.509,1.86,600,40,"K3III","Kiel des Schiffs"],
["Alkaid",13.792,49.313,1.86,104,3.4,"B3V","Großer Bär"],["Menkalinan",5.992,44.947,1.9,81,2.8,"A1IV","Fuhrmann"],
["Atria",16.811,-69.028,1.91,391,139,"K2Ib","Südliches Dreieck"],["Pfau",20.427,-56.735,1.94,179,4.8,"B2IV","Pfau"],
["Alphard",9.46,-8.659,1.97,177,58,"K3II","Wasserschlange"],["Polarstern",2.53,89.264,1.98,447,46.27,"F7Ib","Kleiner Bär",{"verifiedRadius":true,"source":"https://arxiv.org/pdf/2407.09641#page=7","sourceName":"Evans et al. (2024), Abschnitt 3.1","distApprox":true,"radiusNote":"Mittlerer Radius der Cepheide Polaris Aa: 46,27 ± 0,42 Sonnenradien. Die Entfernung folgt der von der Studie verwendeten Gaia-Distanz von 136,90 ± 0,34 pc für den weiten Begleiter Polaris B."}],
["Mirzam",6.378,-17.956,1.98,490,9.7,"B1II","Großer Hund"],["Hamal",2.12,23.462,2,66,14.9,"K2III","Widder"],
["Diphda",.727,-17.987,2.04,96,17,"K0III","Walfisch"],["Nunki",18.921,-26.297,2.05,228,4.5,"B2.5V","Schütze"],
["Mirach",1.162,35.62,2.05,197,86,"M0III","Andromeda"],["Alpheratz",.14,29.091,2.06,97,2.7,"B8IV","Andromeda"],
["Kochab",14.845,74.156,2.08,131,42,"K4III","Kleiner Bär"],["Rasalhague",17.582,12.56,2.08,48.6,2.6,"A5III","Schlangenträger"],
["Algieba",10.333,19.842,2.08,130,31.9,"K0III","Löwe"],["Saiph",5.796,-9.67,2.09,650,22,"B0.5Ia","Orion"],
["Almach",2.065,42.33,2.1,390,99,"K3II","Andromeda"],["Algol",3.136,40.956,2.12,93,2.7,"B8V","Perseus"],
["Denebola",11.818,14.572,2.14,35.9,1.73,"A3V","Löwe"],["Sadr",20.37,40.257,2.23,1500,150,"F8Ib","Schwan"],
["Alphekka",15.578,26.715,2.23,75,3,"A1IV","Nördliche Krone"],["Eltanin",17.943,51.489,2.23,154,48,"K5III","Drache"],
["Mintaka",5.533,-.299,2.23,900,16.5,"O9.5II","Orion"],["Schedar",.675,56.537,2.24,228,42,"K0III","Kassiopeia"],
["Mizar",13.399,54.925,2.23,82.9,2.4,"A2V","Großer Bär"],["Caph",.153,59.15,2.28,54.7,3.5,"F2III","Kassiopeia"],
["Izar",14.75,27.074,2.37,202,33,"K0II","Bärenhüter"],["Merak",11.031,56.382,2.37,79.7,3,"A1IV","Großer Bär"],
["Enif",21.736,9.875,2.38,670,178,"K2Ib","Pegasus"],["Scheat",23.063,28.083,2.42,196,109,"M2III","Pegasus"],
["Phekda",11.897,53.695,2.44,83.2,3,"A0V","Großer Bär"],["Alderamin",21.31,62.586,2.45,49,2.3,"A8V","Kepheus"],
["Gamma Cassiopeiae",.945,60.717,2.47,550,10,"B0.5IV","Kassiopeia"],["Markab",23.079,15.205,2.48,133,4.7,"B9III","Pegasus"],
["Gienah",20.77,33.97,2.48,72.7,10.8,"K0III","Schwan"],["Menkar",3.038,4.09,2.54,249,89,"M1.5III","Walfisch"],
["Unukalhai",15.738,6.426,2.63,74,12,"K2III","Schlange"],["Ruchbah",1.43,60.235,2.68,99,3.8,"A5IV","Kassiopeia"],
["Delta Cygni",19.75,45.131,2.87,165,4.8,"B9.5III","Schwan"],["Algenib",.221,15.184,2.83,390,4.6,"B2IV","Pegasus"],
["Alkione",3.791,24.105,2.87,440,9.3,"B7III","Stier (Plejaden)"],["Albireo",19.512,27.96,3.05,365,59,"K3II","Schwan"],
["Megrez",12.257,57.033,3.31,80.5,2.147,"A3V","Großer Bär",{verifiedRadius:true,radEq:2.512,radPol:1.921,source:"https://openresearch-repository.anu.edu.au/bitstreams/9ecb9108-2ff7-4379-9362-a6121b482709/download#page=6",sourceName:"Jones et al. (2015), Tabelle 4"}],
["Segin",1.907,63.67,3.35,470,6,"B3V","Kassiopeia",{distApprox:true,source:"https://simbad.u-strasbg.fr/simbad/sim-basic?Ident=epsilon+Cas",sourceName:"SIMBAD · Gaia-Parallaxe (7,0037 mas)"}],
["TRAPPIST-1",23.1081,-5.0414,18.8,40.7,0.1192,"M8V","Wassermann",{"verifiedRadius":true,"radiusDecimals":4,"source":"https://arxiv.org/pdf/2010.01074#page=21","sourceName":"Agol et al. (2021), Tabelle 7 · Sternradius","radiusNote":"Der Wirtsstern misst 0,1192 ± 0,0013 Sonnenradien. Das ist kein Planetenradius."}],["51 Pegasi",22.9578,20.769,5.49,50.6,1.15,"G2IV","Pegasus"],["Epsilon Eridani",3.5488,-9.458,3.73,10.5,.742,"K2V","Eridanus"],["HR 8799",23.1246,21.134,5.96,133,1.5,"A5V","Pegasus"],["55 Cancri",8.8766,28.331,5.95,41,0.943,"K0IV","Krebs",{"verifiedRadius":true,"radiusDecimals":3,"source":"https://chara.gsu.edu/files/papers/2011_vonBraun_ApJ_740_49.pdf#page=2","sourceName":"von Braun et al. (2011), Tabelle 1 · Sternradius","radiusNote":"Aus dem interferometrischen Winkeldurchmesser und der Parallaxe folgen 0,943 ± 0,010 Sonnenradien für 55 Cancri A. Der Planetenradius von 55 Cancri e ist davon getrennt."}],["Beta Pictoris",5.788,-51.067,3.86,63.4,1.53,"A6V","Maler"],
["Eta Carinae",10.751,-59.685,4.3,7500,240,"LBV","Kiel des Schiffs"],["VY Canis Majoris",7.383,-25.768,7.9,3820,1420,"M3–M4.5I","Großer Hund",{"verifiedRadius":true,"radiusDecimals":0,"source":"https://arxiv.org/pdf/1203.5194#page=4","sourceName":"Wittkowski et al. (2012), Tabelle 2","radiusNote":"Photosphärischer Rosseland-Radius: 1.420 ± 120 Sonnenradien. Die verwendeten 1,17 ± 0,08 kpc entsprechen rund 3.820 Lichtjahren."}]];
// Prüfstatus der zuvor offenen Radien.
const STAR_RADIUS_AUDIT = {
  "Proxima Centauri": {
    "radius": 0.1542,
    "shown": "0,1542 Sonnenradien · Modellschätzung",
    "url": "https://arxiv.org/pdf/1611.03495#page=3",
    "label": "Kervella et al. (2017), Tabelle 1",
    "note": "0,1542 ± 0,0045 Sonnenradien aus einer empirischen K-Band-Kalibrierung. Die Publikation diskutiert einen davon abweichenden interferometrischen Wert von 0,141 ± 0,007.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 4,
      "source": "https://arxiv.org/pdf/1611.03495#page=3",
      "sourceName": "Kervella et al. (2017), Tabelle 1",
      "radiusNote": "0,1542 ± 0,0045 Sonnenradien aus einer empirischen K-Band-Kalibrierung. Die Publikation diskutiert einen davon abweichenden interferometrischen Wert von 0,141 ± 0,007.",
      "radiusModel": true
    }
  },
  "Rigel": {
    "radius": 78.9,
    "shown": "78,9 Sonnenradien · Fachquelle",
    "url": "https://iopscience.iop.org/article/10.1088/0004-637X/747/2/108",
    "label": "Moravveji et al. (2012), Tabelle 1",
    "note": "78,9 ± 7,4 Sonnenradien aus gemessenem Winkeldurchmesser und Hipparcos-Entfernung.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 1,
      "source": "https://iopscience.iop.org/article/10.1088/0004-637X/747/2/108",
      "sourceName": "Moravveji et al. (2012), Tabelle 1",
      "radiusNote": "78,9 ± 7,4 Sonnenradien aus gemessenem Winkeldurchmesser und Hipparcos-Entfernung.",
      "distApprox": true
    },
    "dist": 861
  },
  "Achernar": {
    "radius": 8.286,
    "shown": "8,286 Sonnenradien · Fachquelle",
    "url": "https://www.aanda.org/articles/aa/pdf/2014/09/aa24144-14.pdf#page=9",
    "label": "Domiciano de Souza et al. (2014), Tabelle 6",
    "note": "Achernar A: Äquator 9,16 ± 0,23, Pol etwa 6,78 Sonnenradien. Die Vergleichskugel hat das Volumen des angenäherten Rotationsellipsoids.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 3,
      "source": "https://www.aanda.org/articles/aa/pdf/2014/09/aa24144-14.pdf#page=9",
      "sourceName": "Domiciano de Souza et al. (2014), Tabelle 6",
      "radiusNote": "Achernar A: Äquator 9,16 ± 0,23, Pol etwa 6,78 Sonnenradien. Die Vergleichskugel hat das Volumen des angenäherten Rotationsellipsoids.",
      "radEq": 9.16,
      "radPol": 6.78,
      "equivalentRadius": true
    }
  },
  "Hadar": {
    "radius": 8.5,
    "shown": "8,5 Sonnenradien · Modellschätzung",
    "url": "https://academic.oup.com/mnras/article/356/4/1362/1012554",
    "label": "Davis et al. (2005)",
    "note": "Etwa 8,47 Sonnenradien für Aa aus 0,77 mas und 102,3 pc; der Komponentendurchmesser ist aus dem Helligkeitsverhältnis geschätzt.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 1,
      "source": "https://academic.oup.com/mnras/article/356/4/1362/1012554",
      "sourceName": "Davis et al. (2005)",
      "radiusNote": "Etwa 8,47 Sonnenradien für Aa aus 0,77 mas und 102,3 pc; der Komponentendurchmesser ist aus dem Helligkeitsverhältnis geschätzt.",
      "radiusModel": true,
      "distApprox": true
    },
    "dist": 334
  },
  "Acrux": {
    "radius": 6.8,
    "shown": "6,8 Sonnenradien · Modellschätzung",
    "url": "https://arxiv.org/html/2603.11194v1#S3.T2",
    "label": "Waisberg & Katz (2026), Tabelle 2",
    "note": "6,8 Sonnenradien für Acrux Aa aus einem Entwicklungsmodell, ohne zitierte Radiusunsicherheit. Die weiteren Komponenten haben eigene Radien.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 1,
      "source": "https://arxiv.org/html/2603.11194v1#S3.T2",
      "sourceName": "Waisberg & Katz (2026), Tabelle 2",
      "radiusNote": "6,8 Sonnenradien für Acrux Aa aus einem Entwicklungsmodell, ohne zitierte Radiusunsicherheit. Die weiteren Komponenten haben eigene Radien.",
      "radiusModel": true
    }
  },
  "Spica": {
    "radius": 7.47,
    "shown": "7,47 Sonnenradien · Fachquelle",
    "url": "https://doi.org/10.1093/mnras/stw255",
    "label": "Tkachenko et al. (2016)",
    "note": "Hauptstern 7,47 ± 0,54 Sonnenradien; zweiter Stern 3,74 ± 0,53.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 2,
      "source": "https://doi.org/10.1093/mnras/stw255",
      "sourceName": "Tkachenko et al. (2016)",
      "radiusNote": "Hauptstern 7,47 ± 0,54 Sonnenradien; zweiter Stern 3,74 ± 0,53."
    }
  },
  "Pollux": {
    "radius": 8.97,
    "shown": "8,97 Sonnenradien · Fachquelle",
    "url": "https://arxiv.org/html/2506.02912v1#S4.T7",
    "label": "Baines et al. (2025), Tabelle 7",
    "note": "8,97 ± 0,03 Sonnenradien aus NPOI-Interferometrie und Entfernung. Eine ältere Auswertung verwendet 8,85 ± 0,10 Sonnenradien.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 2,
      "source": "https://arxiv.org/html/2506.02912v1#S4.T7",
      "sourceName": "Baines et al. (2025), Tabelle 7",
      "radiusNote": "8,97 ± 0,03 Sonnenradien aus NPOI-Interferometrie und Entfernung. Eine ältere Auswertung verwendet 8,85 ± 0,10 Sonnenradien."
    }
  },
  "Deneb": {
    "radius": 203.0,
    "shown": "203,0 Sonnenradien · Fachquelle",
    "url": "https://www.aanda.org/articles/aa/pdf/2008/09/aa8590-07.pdf#page=3",
    "label": "Schiller & Przybilla (2008), Tabelle 1",
    "note": "203 ± 17 Sonnenradien; atmosphärische Modellanalyse mit eigener Entfernungsschätzung.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 0,
      "source": "https://www.aanda.org/articles/aa/pdf/2008/09/aa8590-07.pdf#page=3",
      "sourceName": "Schiller & Przybilla (2008), Tabelle 1",
      "radiusNote": "203 ± 17 Sonnenradien; atmosphärische Modellanalyse mit eigener Entfernungsschätzung."
    }
  },
  "Mimosa": {
    "radius": 8.4,
    "shown": "8,4 Sonnenradien · Fachquelle",
    "url": "https://academic.oup.com/mnras/article/386/4/1855/1456919",
    "label": "Cohen et al. (2008), Tabelle 1",
    "note": "8,4 ± 0,6 Sonnenradien aus Winkeldurchmesser und Entfernung.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 1,
      "source": "https://academic.oup.com/mnras/article/386/4/1855/1456919",
      "sourceName": "Cohen et al. (2008), Tabelle 1",
      "radiusNote": "8,4 ± 0,6 Sonnenradien aus Winkeldurchmesser und Entfernung."
    }
  },
  "Adhara": {
    "radius": 10.7,
    "shown": "10,7 Sonnenradien · Fachquelle",
    "url": "https://arxiv.org/abs/2412.06919",
    "label": "Shull, Curran & Topping · kombiniert mit Winkeldurchmesser",
    "note": "10,7 ± 0,7 Sonnenradien bei 124 ± 2 pc, rund 404 Lichtjahre.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 1,
      "source": "https://arxiv.org/abs/2412.06919",
      "sourceName": "Shull, Curran & Topping · kombiniert mit Winkeldurchmesser",
      "radiusNote": "10,7 ± 0,7 Sonnenradien bei 124 ± 2 pc, rund 404 Lichtjahre.",
      "distApprox": true
    },
    "dist": 404
  },
  "Castor": {
    "radius": 2.089,
    "shown": "2,089 Sonnenradien · Fachquelle",
    "url": "https://arxiv.org/pdf/2210.16322#page=10",
    "label": "Torres et al. (2022), Tabelle 5",
    "note": "Hauptstern Castor Aa: 2,089 ± 0,005 Sonnenradien; Castor Ba: 1,648 ± 0,011.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 3,
      "source": "https://arxiv.org/pdf/2210.16322#page=10",
      "sourceName": "Torres et al. (2022), Tabelle 5",
      "radiusNote": "Hauptstern Castor Aa: 2,089 ± 0,005 Sonnenradien; Castor Ba: 1,648 ± 0,011."
    }
  },
  "Gacrux": {
    "radius": 73.0,
    "shown": "73,0 Sonnenradien · Fachquelle",
    "url": "https://etheses.bham.ac.uk/id/eprint/736/1/Tarrant10PhD.pdf#page=159",
    "label": "Tarrant (2010), Tabelle 6.5",
    "note": "73 ± 6 Sonnenradien aus gemessenem Winkeldurchmesser und Hipparcos-Parallaxe.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 0,
      "source": "https://etheses.bham.ac.uk/id/eprint/736/1/Tarrant10PhD.pdf#page=159",
      "sourceName": "Tarrant (2010), Tabelle 6.5",
      "radiusNote": "73 ± 6 Sonnenradien aus gemessenem Winkeldurchmesser und Hipparcos-Parallaxe."
    }
  },
  "Schaula": {
    "radius": 8.8,
    "shown": "8,8 Sonnenradien · Fachquelle",
    "url": "https://www.aanda.org/articles/aa/pdf/2013/09/aa21886-13.pdf#page=5",
    "label": "Handler & Schwarzenberg-Czerny (2013)",
    "note": "8,8 ± 1,2 Sonnenradien für die Hauptkomponente; weitere Komponenten haben eigene Radien.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 1,
      "source": "https://www.aanda.org/articles/aa/pdf/2013/09/aa21886-13.pdf#page=5",
      "sourceName": "Handler & Schwarzenberg-Czerny (2013)",
      "radiusNote": "8,8 ± 1,2 Sonnenradien für die Hauptkomponente; weitere Komponenten haben eigene Radien."
    }
  },
  "Bellatrix": {
    "radius": 5.99,
    "shown": "5,99 Sonnenradien · abgeleitet",
    "url": "https://articles.adsabs.harvard.edu/pdf/1974MNRAS.167..121H#page=13",
    "label": "Winkeldurchmesser · 1974MNRAS.167..121H",
    "note": "Radius aus 0,72 ± 0,04 mas (optisch) und Parallaxe 12,92 ± 0,52 mas. Formale Unsicherheit rund 0,41 Sonnenradien, ohne zusätzliche Modellfehler.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 2,
      "source": "https://articles.adsabs.harvard.edu/pdf/1974MNRAS.167..121H#page=13",
      "sourceName": "Winkeldurchmesser · 1974MNRAS.167..121H",
      "radiusNote": "Radius aus 0,72 ± 0,04 mas (optisch) und Parallaxe 12,92 ± 0,52 mas. Formale Unsicherheit rund 0,41 Sonnenradien, ohne zusätzliche Modellfehler.",
      "extraSource": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=I%2F311%2Fhip2&HIP=25336",
      "extraSourceName": "Hipparcos-Parallaxe (I/311)"
    },
    "extra": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=I%2F311%2Fhip2&HIP=25336",
    "extraLabel": "Hipparcos-Parallaxe (I/311)"
  },
  "Elnath": {
    "radius": 4.79,
    "shown": "4,79 Sonnenradien · Fachquelle",
    "url": "https://arxiv.org/html/2506.02912v1#S4.T7",
    "label": "Baines et al. (2025), Tabelle 7",
    "note": "HD 35497: 4,79 ± 0,13 Sonnenradien aus Interferometrie und Entfernung.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 2,
      "source": "https://arxiv.org/html/2506.02912v1#S4.T7",
      "sourceName": "Baines et al. (2025), Tabelle 7",
      "radiusNote": "HD 35497: 4,79 ± 0,13 Sonnenradien aus Interferometrie und Entfernung."
    }
  },
  "Miaplacidus": {
    "radius": 5.93,
    "shown": "5,93 Sonnenradien · abgeleitet",
    "url": "https://articles.adsabs.harvard.edu/pdf/1974MNRAS.167..121H#page=13",
    "label": "Winkeldurchmesser · 1974MNRAS.167..121H",
    "note": "Radius aus 1,59 ± 0,07 mas (optisch) und Parallaxe 28,82 ± 0,11 mas. Formale Unsicherheit rund 0,26 Sonnenradien, ohne zusätzliche Modellfehler.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 2,
      "source": "https://articles.adsabs.harvard.edu/pdf/1974MNRAS.167..121H#page=13",
      "sourceName": "Winkeldurchmesser · 1974MNRAS.167..121H",
      "radiusNote": "Radius aus 1,59 ± 0,07 mas (optisch) und Parallaxe 28,82 ± 0,11 mas. Formale Unsicherheit rund 0,26 Sonnenradien, ohne zusätzliche Modellfehler.",
      "extraSource": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=I%2F311%2Fhip2&HIP=45238",
      "extraSourceName": "Hipparcos-Parallaxe (I/311)"
    },
    "extra": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=I%2F311%2Fhip2&HIP=45238",
    "extraLabel": "Hipparcos-Parallaxe (I/311)"
  },
  "Alnilam": {
    "radius": 42.0,
    "shown": "42,0 Sonnenradien · Modellschätzung",
    "url": "https://doi.org/10.1093/mnras/stv2783",
    "label": "Puebla et al. (2016), Tabelle 4",
    "note": "Atmosphärenmodelle: 42,0 Sonnenradien bei angenommener Entfernung 606 pc bzw. ca. 1977 Lj; 28,6 bei 412 pc bzw. ca. 1344 Lj.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 0,
      "source": "https://doi.org/10.1093/mnras/stv2783",
      "sourceName": "Puebla et al. (2016), Tabelle 4",
      "radiusNote": "Atmosphärenmodelle: 42,0 Sonnenradien bei angenommener Entfernung 606 pc bzw. ca. 1977 Lj; 28,6 bei 412 pc bzw. ca. 1344 Lj.",
      "radiusModel": true,
      "distApprox": true
    },
    "dist": 1977
  },
  "Alnair": {
    "radius": 3.4,
    "shown": "3,4 Sonnenradien · abgeleitet",
    "url": "https://articles.adsabs.harvard.edu/pdf/1974MNRAS.167..121H#page=13",
    "label": "Winkeldurchmesser · 1974MNRAS.167..121H",
    "note": "Radius aus 1,02 ± 0,07 mas (optisch) und Parallaxe 32,29 ± 0,21 mas. Formale Unsicherheit rund 0,23 Sonnenradien, ohne zusätzliche Modellfehler.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 2,
      "source": "https://articles.adsabs.harvard.edu/pdf/1974MNRAS.167..121H#page=13",
      "sourceName": "Winkeldurchmesser · 1974MNRAS.167..121H",
      "radiusNote": "Radius aus 1,02 ± 0,07 mas (optisch) und Parallaxe 32,29 ± 0,21 mas. Formale Unsicherheit rund 0,23 Sonnenradien, ohne zusätzliche Modellfehler.",
      "extraSource": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=I%2F311%2Fhip2&HIP=109268",
      "extraSourceName": "Hipparcos-Parallaxe (I/311)"
    },
    "extra": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=I%2F311%2Fhip2&HIP=109268",
    "extraLabel": "Hipparcos-Parallaxe (I/311)"
  },
  "Alnitak": {
    "radius": 20.0,
    "shown": "20,0 Sonnenradien · Fachquelle",
    "url": "https://lirias.kuleuven.be/retrieve/1a7298fb-aba9-4334-abe5-f1225e4ca8cd#page=3",
    "label": "Komponentenmodell, Tabelle 1",
    "note": "Alnitak Aa: 20 ± 3,2 Sonnenradien; Alnitak Ab: 7,3 ± 1,0 Sonnenradien.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 1,
      "source": "https://lirias.kuleuven.be/retrieve/1a7298fb-aba9-4334-abe5-f1225e4ca8cd#page=3",
      "sourceName": "Komponentenmodell, Tabelle 1",
      "radiusNote": "Alnitak Aa: 20 ± 3,2 Sonnenradien; Alnitak Ab: 7,3 ± 1,0 Sonnenradien."
    }
  },
  "Alioth": {
    "radius": 4.29,
    "shown": "4,29 Sonnenradien · Fachquelle",
    "url": "https://iopscience.iop.org/article/10.3847/1538-3881/ad08be/pdf#page=8",
    "label": "Baines et al., HD 112185",
    "note": "4,29 Sonnenradien (+0,19/−0,21) aus interferometrischem Durchmesser und Entfernung.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 2,
      "source": "https://iopscience.iop.org/article/10.3847/1538-3881/ad08be/pdf#page=8",
      "sourceName": "Baines et al., HD 112185",
      "radiusNote": "4,29 Sonnenradien (+0,19/−0,21) aus interferometrischem Durchmesser und Entfernung."
    }
  },
  "Mirfak": {
    "radius": 53.4,
    "shown": "53,4 Sonnenradien · Fachquelle",
    "url": "https://arxiv.org/html/2506.02912v1#S4.T7",
    "label": "Baines et al. (2025), Tabelle 7",
    "note": "HD 20902: 53,40 Sonnenradien (+1,38/−1,45).",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 2,
      "source": "https://arxiv.org/html/2506.02912v1#S4.T7",
      "sourceName": "Baines et al. (2025), Tabelle 7",
      "radiusNote": "HD 20902: 53,40 Sonnenradien (+1,38/−1,45)."
    }
  },
  "Dubhe": {
    "radius": 27.33,
    "shown": "27,33 Sonnenradien · Fachquelle",
    "url": "https://arxiv.org/html/2506.02912v1#S4.T7",
    "label": "Baines et al. (2025), Tabelle 7",
    "note": "Heller Riesenstern HD 95689: 27,33 Sonnenradien (+0,49/−0,50), nicht der Radius beider Sterne zusammen.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 2,
      "source": "https://arxiv.org/html/2506.02912v1#S4.T7",
      "sourceName": "Baines et al. (2025), Tabelle 7",
      "radiusNote": "Heller Riesenstern HD 95689: 27,33 Sonnenradien (+0,49/−0,50), nicht der Radius beider Sterne zusammen."
    }
  },
  "Wezen": {
    "radius": 191.0,
    "shown": "191,0 Sonnenradien · abgeleitet",
    "url": "https://articles.adsabs.harvard.edu/pdf/1974MNRAS.167..121H#page=13",
    "label": "Winkeldurchmesser · 1974MNRAS.167..121H",
    "note": "Radius aus 3,6 ± 0,5 mas (optisch) und Parallaxe 2,03 ± 0,38 mas. Formale Unsicherheit rund 44,44 Sonnenradien, ohne zusätzliche Modellfehler.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 0,
      "source": "https://articles.adsabs.harvard.edu/pdf/1974MNRAS.167..121H#page=13",
      "sourceName": "Winkeldurchmesser · 1974MNRAS.167..121H",
      "radiusNote": "Radius aus 3,6 ± 0,5 mas (optisch) und Parallaxe 2,03 ± 0,38 mas. Formale Unsicherheit rund 44,44 Sonnenradien, ohne zusätzliche Modellfehler.",
      "extraSource": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=I%2F311%2Fhip2&HIP=34444",
      "extraSourceName": "Hipparcos-Parallaxe (I/311)"
    },
    "extra": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=I%2F311%2Fhip2&HIP=34444",
    "extraLabel": "Hipparcos-Parallaxe (I/311)"
  },
  "Kaus Australis": {
    "radius": 7.75,
    "shown": "7,75 Sonnenradien · Fachquelle",
    "url": "https://arxiv.org/pdf/2407.11352#page=8",
    "label": "Interferometrisches Rotationsmodell, Tabelle 5",
    "note": "Modell für 80° Neigung: Äquator 8,80 (8,47–8,89) und Pol 6,01 (5,90–6,08) Sonnenradien. Die Vergleichskugel hat das Volumen des angenäherten Rotationsellipsoids.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 3,
      "source": "https://arxiv.org/pdf/2407.11352#page=8",
      "sourceName": "Interferometrisches Rotationsmodell, Tabelle 5",
      "radiusNote": "Modell für 80° Neigung: Äquator 8,80 (8,47–8,89) und Pol 6,01 (5,90–6,08) Sonnenradien. Die Vergleichskugel hat das Volumen des angenäherten Rotationsellipsoids.",
      "radEq": 8.8,
      "radPol": 6.01,
      "equivalentRadius": true
    }
  },
  "Avior": {
    "radius": 151.0,
    "shown": "151,0 Sonnenradien · Modellschätzung",
    "url": "https://arxiv.org/pdf/1910.12732#page=16",
    "label": "Charbonnel et al. (2020), Tabelle 3",
    "note": "Für Avior A aus 4460 ± 90 K und log₁₀(L/L☉) = 3,91 ± 0,07 abgeleitet: rund 151 ± 14 Sonnenradien. Kein direkt gemessener Durchmesser.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 0,
      "source": "https://arxiv.org/pdf/1910.12732#page=16",
      "sourceName": "Charbonnel et al. (2020), Tabelle 3",
      "radiusNote": "Für Avior A aus 4460 ± 90 K und log₁₀(L/L☉) = 3,91 ± 0,07 abgeleitet: rund 151 ± 14 Sonnenradien. Kein direkt gemessener Durchmesser.",
      "radiusModel": true
    }
  },
  "Alkaid": {
    "radius": 4.01,
    "shown": "4,01 Sonnenradien · Fachquelle",
    "url": "https://arxiv.org/html/2506.02912v1#S4.T7",
    "label": "Baines et al. (2025), Tabelle 7",
    "note": "HD 120315: 4,01 ± 0,04 Sonnenradien aus Interferometrie und Entfernung.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 2,
      "source": "https://arxiv.org/html/2506.02912v1#S4.T7",
      "sourceName": "Baines et al. (2025), Tabelle 7",
      "radiusNote": "HD 120315: 4,01 ± 0,04 Sonnenradien aus Interferometrie und Entfernung."
    }
  },
  "Menkalinan": {
    "radius": 2.762,
    "shown": "2,762 Sonnenradien · Fachquelle",
    "url": "https://arxiv.org/abs/astro-ph/0703634",
    "label": "Southworth, Bedeckungsdoppelstern",
    "note": "2,762 ± 0,017 Sonnenradien für A; 2,568 ± 0,017 für B.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 3,
      "source": "https://arxiv.org/abs/astro-ph/0703634",
      "sourceName": "Southworth, Bedeckungsdoppelstern",
      "radiusNote": "2,762 ± 0,017 Sonnenradien für A; 2,568 ± 0,017 für B."
    }
  },
  "Atria": {
    "radius": 139.0,
    "shown": "139,0 Sonnenradien · Modellschätzung",
    "url": "https://doi.org/10.3847/1538-4365/acb535",
    "label": "Ayres (2023), Tabelle 3",
    "note": "Berechneter Radius für HD 150798 aus log₁₀(R/R☉) = 2,142: rund 139 Sonnenradien.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 0,
      "source": "https://doi.org/10.3847/1538-4365/acb535",
      "sourceName": "Ayres (2023), Tabelle 3",
      "radiusNote": "Berechneter Radius für HD 150798 aus log₁₀(R/R☉) = 2,142: rund 139 Sonnenradien.",
      "radiusModel": true
    }
  },
  "Pfau": {
    "radius": 4.72,
    "shown": "4,72 Sonnenradien · abgeleitet",
    "url": "https://articles.adsabs.harvard.edu/pdf/1974MNRAS.167..121H#page=13",
    "label": "Winkeldurchmesser · 1974MNRAS.167..121H",
    "note": "Radius aus 0,8 ± 0,05 mas (optisch) und Parallaxe 18,24 ± 0,52 mas. Formale Unsicherheit rund 0,32 Sonnenradien, ohne zusätzliche Modellfehler.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 2,
      "source": "https://articles.adsabs.harvard.edu/pdf/1974MNRAS.167..121H#page=13",
      "sourceName": "Winkeldurchmesser · 1974MNRAS.167..121H",
      "radiusNote": "Radius aus 0,8 ± 0,05 mas (optisch) und Parallaxe 18,24 ± 0,52 mas. Formale Unsicherheit rund 0,32 Sonnenradien, ohne zusätzliche Modellfehler.",
      "extraSource": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=I%2F311%2Fhip2&HIP=100751",
      "extraSourceName": "Hipparcos-Parallaxe (I/311)"
    },
    "extra": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=I%2F311%2Fhip2&HIP=100751",
    "extraLabel": "Hipparcos-Parallaxe (I/311)"
  },
  "Alphard": {
    "radius": 57.59,
    "shown": "57,59 Sonnenradien · Fachquelle",
    "url": "https://arxiv.org/html/2506.02912v1#S4.T7",
    "label": "Baines et al. (2025), Tabelle 7",
    "note": "HD 81797: 57,59 Sonnenradien (+0,63/−0,64).",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 2,
      "source": "https://arxiv.org/html/2506.02912v1#S4.T7",
      "sourceName": "Baines et al. (2025), Tabelle 7",
      "radiusNote": "HD 81797: 57,59 Sonnenradien (+0,63/−0,64)."
    }
  },
  "Mirzam": {
    "radius": 8.4,
    "shown": "8,4 Sonnenradien · abgeleitet",
    "url": "https://articles.adsabs.harvard.edu/pdf/1974MNRAS.167..121H#page=13",
    "label": "Winkeldurchmesser · 1974MNRAS.167..121H",
    "note": "Radius aus 0,52 ± 0,03 mas (optisch) und Parallaxe 6,62 ± 0,22 mas. Formale Unsicherheit rund 0,56 Sonnenradien, ohne zusätzliche Modellfehler.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 1,
      "source": "https://articles.adsabs.harvard.edu/pdf/1974MNRAS.167..121H#page=13",
      "sourceName": "Winkeldurchmesser · 1974MNRAS.167..121H",
      "radiusNote": "Radius aus 0,52 ± 0,03 mas (optisch) und Parallaxe 6,62 ± 0,22 mas. Formale Unsicherheit rund 0,56 Sonnenradien, ohne zusätzliche Modellfehler.",
      "extraSource": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=I%2F311%2Fhip2&HIP=30324",
      "extraSourceName": "Hipparcos-Parallaxe (I/311)"
    },
    "extra": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=I%2F311%2Fhip2&HIP=30324",
    "extraLabel": "Hipparcos-Parallaxe (I/311)"
  },
  "Hamal": {
    "radius": 14.7,
    "shown": "14,7 Sonnenradien · abgeleitet",
    "url": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=II%2F345%2Fjmdc&ID1=HD12929&BibCode=2016ApJS..227....4H",
    "label": "Winkeldurchmesser · 2016ApJS..227....4H",
    "note": "Radius aus 6,792 ± 0,043 mas (700 nm) und Parallaxe 49,56 ± 0,25 mas. Formale Unsicherheit rund 0,12 Sonnenradien, ohne zusätzliche Modellfehler.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 1,
      "source": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=II%2F345%2Fjmdc&ID1=HD12929&BibCode=2016ApJS..227....4H",
      "sourceName": "Winkeldurchmesser · 2016ApJS..227....4H",
      "radiusNote": "Radius aus 6,792 ± 0,043 mas (700 nm) und Parallaxe 49,56 ± 0,25 mas. Formale Unsicherheit rund 0,12 Sonnenradien, ohne zusätzliche Modellfehler.",
      "extraSource": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=I%2F311%2Fhip2&HIP=9884",
      "extraSourceName": "Hipparcos-Parallaxe (I/311)"
    },
    "extra": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=I%2F311%2Fhip2&HIP=9884",
    "extraLabel": "Hipparcos-Parallaxe (I/311)"
  },
  "Diphda": {
    "radius": 16.8,
    "shown": "16,8 Sonnenradien · abgeleitet",
    "url": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=II%2F345%2Fjmdc&ID1=HD4128&BibCode=2011A%26A...535A..59B",
    "label": "Winkeldurchmesser · 2011A&A...535A..59B",
    "note": "Radius aus 5,288 ± 0,075 mas (R) und Parallaxe 33,86 ± 0,16 mas. Formale Unsicherheit rund 0,25 Sonnenradien, ohne zusätzliche Modellfehler.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 1,
      "source": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=II%2F345%2Fjmdc&ID1=HD4128&BibCode=2011A%26A...535A..59B",
      "sourceName": "Winkeldurchmesser · 2011A&A...535A..59B",
      "radiusNote": "Radius aus 5,288 ± 0,075 mas (R) und Parallaxe 33,86 ± 0,16 mas. Formale Unsicherheit rund 0,25 Sonnenradien, ohne zusätzliche Modellfehler.",
      "extraSource": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=I%2F311%2Fhip2&HIP=3419",
      "extraSourceName": "Hipparcos-Parallaxe (I/311)"
    },
    "extra": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=I%2F311%2Fhip2&HIP=3419",
    "extraLabel": "Hipparcos-Parallaxe (I/311)"
  },
  "Nunki": {
    "radius": 4.1,
    "shown": "4,1 Sonnenradien · Modellschätzung",
    "url": "https://iopscience.iop.org/article/10.3847/2515-5172/adc739",
    "label": "Waisberg, Klein & Katz (2025) · Komponentenmodell",
    "note": "Nunki ist ein enger Doppelstern. Modellradien: Aa 4,1 ± 0,5 und Ab 3,9 ± 0,5 Sonnenradien. Die Daten trennen die beiden Sterne interferometrisch; ihre einzelnen Durchmesser wurden nicht direkt aufgelöst. Die Karte verwendet Aa.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 1,
      "radiusModel": true,
      "source": "https://iopscience.iop.org/article/10.3847/2515-5172/adc739",
      "sourceName": "Waisberg, Klein & Katz (2025) · Komponentenmodell",
      "radiusNote": "Nunki ist ein enger Doppelstern. Modellradien: Aa 4,1 ± 0,5 und Ab 3,9 ± 0,5 Sonnenradien. Die Daten trennen die beiden Sterne interferometrisch; ihre einzelnen Durchmesser wurden nicht direkt aufgelöst. Die Karte verwendet Aa."
    }
  },
  "Mirach": {
    "radius": 89.0,
    "shown": "89,0 Sonnenradien · abgeleitet",
    "url": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=II%2F345%2Fjmdc&ID1=HD6860&BibCode=2003AJ....126.2502M",
    "label": "Winkeldurchmesser · 2003AJ....126.2502M",
    "note": "Radius aus 13,749 ± 0,137 mas (optisch, randverdunkelungskorrigiert) und Parallaxe 16,52 ± 0,56 mas. Formale Unsicherheit rund 3,16 Sonnenradien, ohne zusätzliche Modellfehler. Der abgeleitete Radius hängt bei diesen kühlen Sternen vom Band und gegebenenfalls von der Phase ab.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 0,
      "source": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=II%2F345%2Fjmdc&ID1=HD6860&BibCode=2003AJ....126.2502M",
      "sourceName": "Winkeldurchmesser · 2003AJ....126.2502M",
      "radiusNote": "Radius aus 13,749 ± 0,137 mas (optisch, randverdunkelungskorrigiert) und Parallaxe 16,52 ± 0,56 mas. Formale Unsicherheit rund 3,16 Sonnenradien, ohne zusätzliche Modellfehler. Der abgeleitete Radius hängt bei diesen kühlen Sternen vom Band und gegebenenfalls von der Phase ab.",
      "extraSource": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=I%2F311%2Fhip2&HIP=5447",
      "extraSourceName": "Hipparcos-Parallaxe (I/311)"
    },
    "extra": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=I%2F311%2Fhip2&HIP=5447",
    "extraLabel": "Hipparcos-Parallaxe (I/311)"
  },
  "Alpheratz": {
    "radius": 3.8,
    "shown": "3,8 Sonnenradien · Modellschätzung",
    "url": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=J%2FMNRAS%2F492%2F2709%2Ftable11&HD=358",
    "label": "Piccotti et al. (2020), Tabelle 11, HD 358",
    "note": "Rund 3,8 Sonnenradien für die Hauptkomponente aus der Leuchtkraft und Temperatur desselben Entwicklungsmodells (log₁₀ L/L☉ = 2,20 und log₁₀ T/K = 4,02). Die Temperatur ist dort um ±0,10 dex unsicher; keine direkte Messung.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 2,
      "source": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=J%2FMNRAS%2F492%2F2709%2Ftable11&HD=358",
      "sourceName": "Piccotti et al. (2020), Tabelle 11, HD 358",
      "radiusNote": "Rund 3,8 Sonnenradien für die Hauptkomponente aus der Leuchtkraft und Temperatur desselben Entwicklungsmodells (log₁₀ L/L☉ = 2,20 und log₁₀ T/K = 4,02). Die Temperatur ist dort um ±0,10 dex unsicher; keine direkte Messung.",
      "radiusModel": true
    }
  },
  "Kochab": {
    "radius": 44.0,
    "shown": "44,0 Sonnenradien · abgeleitet",
    "url": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=II%2F345%2Fjmdc&ID1=HD131873&BibCode=2003AJ....126.2502M",
    "label": "Winkeldurchmesser · 2003AJ....126.2502M",
    "note": "Radius aus 10,301 ± 0,103 mas (optisch, randverdunkelungskorrigiert) und Parallaxe 24,91 ± 0,12 mas. Formale Unsicherheit rund 0,49 Sonnenradien, ohne zusätzliche Modellfehler.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 0,
      "source": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=II%2F345%2Fjmdc&ID1=HD131873&BibCode=2003AJ....126.2502M",
      "sourceName": "Winkeldurchmesser · 2003AJ....126.2502M",
      "radiusNote": "Radius aus 10,301 ± 0,103 mas (optisch, randverdunkelungskorrigiert) und Parallaxe 24,91 ± 0,12 mas. Formale Unsicherheit rund 0,49 Sonnenradien, ohne zusätzliche Modellfehler.",
      "extraSource": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=I%2F311%2Fhip2&HIP=72607",
      "extraSourceName": "Hipparcos-Parallaxe (I/311)"
    },
    "extra": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=I%2F311%2Fhip2&HIP=72607",
    "extraLabel": "Hipparcos-Parallaxe (I/311)"
  },
  "Rasalhague": {
    "radius": 2.692,
    "shown": "2,692 Sonnenradien · Fachquelle",
    "url": "https://iopscience.iop.org/article/10.1088/0004-637X/725/1/1192",
    "label": "Interferometrische Studie, Rotationsmodell",
    "note": "Hauptstern: Äquator 2,858 ± 0,015, Pol 2,388 ± 0,013 Sonnenradien. Die Vergleichskugel hat das Volumen des angenäherten Rotationsellipsoids.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 3,
      "source": "https://iopscience.iop.org/article/10.1088/0004-637X/725/1/1192",
      "sourceName": "Interferometrische Studie, Rotationsmodell",
      "radiusNote": "Hauptstern: Äquator 2,858 ± 0,015, Pol 2,388 ± 0,013 Sonnenradien. Die Vergleichskugel hat das Volumen des angenäherten Rotationsellipsoids.",
      "radEq": 2.858,
      "radPol": 2.388,
      "equivalentRadius": true
    }
  },
  "Algieba": {
    "radius": 31.88,
    "shown": "31,88 Sonnenradien · Fachquelle",
    "url": "https://www.aanda.org/articles/aa/pdf/2010/01/aa12536-09.pdf#page=3",
    "label": "Han et al. (2010)",
    "note": "31,88 ± 1,61 Sonnenradien für γ¹ Leonis, nicht das gesamte Doppelsternsystem.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 2,
      "source": "https://www.aanda.org/articles/aa/pdf/2010/01/aa12536-09.pdf#page=3",
      "sourceName": "Han et al. (2010)",
      "radiusNote": "31,88 ± 1,61 Sonnenradien für γ¹ Leonis, nicht das gesamte Doppelsternsystem."
    }
  },
  "Saiph": {
    "radius": 22.2,
    "shown": "22,2 Sonnenradien · Modellschätzung",
    "url": "https://www.aanda.org/articles/aa/pdf/2006/04/aa3685-05.pdf#page=5",
    "label": "Przybilla et al. (2006) · Atmosphärenmodell",
    "note": "22,2 Sonnenradien für κ Orionis (HD 38771) im verwendeten Atmosphärenmodell.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 1,
      "source": "https://www.aanda.org/articles/aa/pdf/2006/04/aa3685-05.pdf#page=5",
      "sourceName": "Przybilla et al. (2006) · Atmosphärenmodell",
      "radiusNote": "22,2 Sonnenradien für κ Orionis (HD 38771) im verwendeten Atmosphärenmodell.",
      "radiusModel": true
    }
  },
  "Almach": {
    "radius": 101.0,
    "shown": "101,0 Sonnenradien · abgeleitet",
    "url": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=II%2F345%2Fjmdc&ID1=HD12533&BibCode=2003AJ....126.2502M",
    "label": "Winkeldurchmesser · 2003AJ....126.2502M",
    "note": "Radius aus 7,814 ± 0,078 mas (optisch, randverdunkelungskorrigiert) und Parallaxe 8,3 ± 1,04 mas. Formale Unsicherheit rund 12,72 Sonnenradien, ohne zusätzliche Modellfehler. Der Winkeldurchmesser bezeichnet die helle Hauptkomponente von γ And.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 0,
      "source": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=II%2F345%2Fjmdc&ID1=HD12533&BibCode=2003AJ....126.2502M",
      "sourceName": "Winkeldurchmesser · 2003AJ....126.2502M",
      "radiusNote": "Radius aus 7,814 ± 0,078 mas (optisch, randverdunkelungskorrigiert) und Parallaxe 8,3 ± 1,04 mas. Formale Unsicherheit rund 12,72 Sonnenradien, ohne zusätzliche Modellfehler. Der Winkeldurchmesser bezeichnet die helle Hauptkomponente von γ And.",
      "extraSource": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=I%2F311%2Fhip2&HIP=9640",
      "extraSourceName": "Hipparcos-Parallaxe (I/311)"
    },
    "extra": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=I%2F311%2Fhip2&HIP=9640",
    "extraLabel": "Hipparcos-Parallaxe (I/311)"
  },
  "Algol": {
    "radius": 2.73,
    "shown": "2,73 Sonnenradien · Fachquelle",
    "url": "https://arxiv.org/pdf/1205.0754#page=18",
    "label": "Baron et al. (2012), Tabelle 6",
    "note": "2,73 ± 0,20 Sonnenradien für Algol A aus der interferometrischen Auswertung. Eine dort verglichene Modellschätzung ergibt 2,90 ± 0,04.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 2,
      "source": "https://arxiv.org/pdf/1205.0754#page=18",
      "sourceName": "Baron et al. (2012), Tabelle 6",
      "radiusNote": "2,73 ± 0,20 Sonnenradien für Algol A aus der interferometrischen Auswertung. Eine dort verglichene Modellschätzung ergibt 2,90 ± 0,04."
    }
  },
  "Denebola": {
    "radius": 1.71,
    "shown": "1,71 Sonnenradien · abgeleitet",
    "url": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=II%2F345%2Fjmdc&ID1=HD102647&BibCode=2004A%26A...426..601D",
    "label": "Winkeldurchmesser · 2004A&A...426..601D",
    "note": "Radius aus 1,449 ± 0,027 mas (K) und Parallaxe 90,91 ± 0,52 mas. Formale Unsicherheit rund 0,03 Sonnenradien, ohne zusätzliche Modellfehler. Vergleich pro beobachteter Scheibe, kein Pol- oder Äquatorradius.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 2,
      "source": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=II%2F345%2Fjmdc&ID1=HD102647&BibCode=2004A%26A...426..601D",
      "sourceName": "Winkeldurchmesser · 2004A&A...426..601D",
      "radiusNote": "Radius aus 1,449 ± 0,027 mas (K) und Parallaxe 90,91 ± 0,52 mas. Formale Unsicherheit rund 0,03 Sonnenradien, ohne zusätzliche Modellfehler. Vergleich pro beobachteter Scheibe, kein Pol- oder Äquatorradius.",
      "extraSource": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=I%2F311%2Fhip2&HIP=57632",
      "extraSourceName": "Hipparcos-Parallaxe (I/311)"
    },
    "extra": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=I%2F311%2Fhip2&HIP=57632",
    "extraLabel": "Hipparcos-Parallaxe (I/311)"
  },
  "Sadr": {
    "radius": 169.8,
    "shown": "169,8 Sonnenradien · Modellschätzung",
    "url": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=II%2F346%2Fjsdc_v2&-c=305.550000+%2B40.257000&-c.rs=55&-out=Name%2CLDD%2Ce_LDD%2CLDDCHI%2CCalFlag%2CRAJ2000%2CDEJ2000&-out.max=8",
    "label": "JSDC v2 · * gam Cyg",
    "note": "Modellschätzung aus photometrischem Winkeldurchmesser 2,811 mas und Hipparcos-Parallaxe 1,78 mas. Formale Unsicherheit rund 31,21 Sonnenradien; keine direkte Radiusmessung der einzelnen Komponente.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 1,
      "source": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=II%2F346%2Fjsdc_v2&-c=305.550000+%2B40.257000&-c.rs=55&-out=Name%2CLDD%2Ce_LDD%2CLDDCHI%2CCalFlag%2CRAJ2000%2CDEJ2000&-out.max=8",
      "sourceName": "JSDC v2 · * gam Cyg",
      "radiusNote": "Modellschätzung aus photometrischem Winkeldurchmesser 2,811 mas und Hipparcos-Parallaxe 1,78 mas. Formale Unsicherheit rund 31,21 Sonnenradien; keine direkte Radiusmessung der einzelnen Komponente.",
      "radiusModel": true,
      "extraSource": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=I%2F311%2Fhip2&HIP=100453&-out=HIP%2CPlx%2Ce_Plx",
      "extraSourceName": "Hipparcos-Parallaxe"
    },
    "extra": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=I%2F311%2Fhip2&HIP=100453&-out=HIP%2CPlx%2Ce_Plx",
    "extraLabel": "Hipparcos-Parallaxe"
  },
  "Alphekka": {
    "radius": 3.04,
    "shown": "3,04 Sonnenradien · Modellschätzung",
    "url": "https://www.aanda.org/articles/aa/pdf/2003/19/aa3173.pdf#page=6",
    "label": "Güdel et al. (2003), Parameter zum Bedeckungsmodell",
    "note": "Für den Hauptstern α CrB A nennt die Tabelle 3,04 ± 0,30 Sonnenradien; das Vergleichsmodell verwendet 2,89. Die Werte beziehen sich nicht auf beide Sterne zusammen.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 2,
      "source": "https://www.aanda.org/articles/aa/pdf/2003/19/aa3173.pdf#page=6",
      "sourceName": "Güdel et al. (2003), Parameter zum Bedeckungsmodell",
      "radiusNote": "Für den Hauptstern α CrB A nennt die Tabelle 3,04 ± 0,30 Sonnenradien; das Vergleichsmodell verwendet 2,89. Die Werte beziehen sich nicht auf beide Sterne zusammen.",
      "radiusModel": true
    }
  },
  "Eltanin": {
    "radius": 50.0,
    "shown": "50,0 Sonnenradien · abgeleitet",
    "url": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=II%2F345%2Fjmdc&ID1=HD164058&BibCode=2003AJ....126.2502M",
    "label": "Winkeldurchmesser · 2003AJ....126.2502M",
    "note": "Radius aus 9,86 ± 0,128 mas (optisch, randverdunkelungskorrigiert) und Parallaxe 21,14 ± 0,1 mas. Formale Unsicherheit rund 0,69 Sonnenradien, ohne zusätzliche Modellfehler.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 0,
      "source": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=II%2F345%2Fjmdc&ID1=HD164058&BibCode=2003AJ....126.2502M",
      "sourceName": "Winkeldurchmesser · 2003AJ....126.2502M",
      "radiusNote": "Radius aus 9,86 ± 0,128 mas (optisch, randverdunkelungskorrigiert) und Parallaxe 21,14 ± 0,1 mas. Formale Unsicherheit rund 0,69 Sonnenradien, ohne zusätzliche Modellfehler.",
      "extraSource": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=I%2F311%2Fhip2&HIP=87833",
      "extraSourceName": "Hipparcos-Parallaxe (I/311)"
    },
    "extra": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=I%2F311%2Fhip2&HIP=87833",
    "extraLabel": "Hipparcos-Parallaxe (I/311)"
  },
  "Mintaka": {
    "radius": 16.5,
    "shown": "16,5 Sonnenradien · Fachquelle",
    "url": "https://iopscience.iop.org/article/10.1088/0004-637X/809/2/132/pdf#page=6",
    "label": "Pablo et al. (2015), Vergleich der Modelle",
    "note": "16,5 ± 1,0 Sonnenradien für Aa1 aus dem spektroskopischen Modell; eine Lichtkurvenanalyse ergibt rund 15,1.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 1,
      "source": "https://iopscience.iop.org/article/10.1088/0004-637X/809/2/132/pdf#page=6",
      "sourceName": "Pablo et al. (2015), Vergleich der Modelle",
      "radiusNote": "16,5 ± 1,0 Sonnenradien für Aa1 aus dem spektroskopischen Modell; eine Lichtkurvenanalyse ergibt rund 15,1."
    }
  },
  "Schedar": {
    "radius": 42.0,
    "shown": "42,0 Sonnenradien · abgeleitet",
    "url": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=II%2F345%2Fjmdc&ID1=HD3712&BibCode=2003AJ....126.2502M",
    "label": "Winkeldurchmesser · 2003AJ....126.2502M",
    "note": "Radius aus 5,608 ± 0,056 mas (optisch, randverdunkelungskorrigiert) und Parallaxe 14,29 ± 0,15 mas. Formale Unsicherheit rund 0,61 Sonnenradien, ohne zusätzliche Modellfehler.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 0,
      "source": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=II%2F345%2Fjmdc&ID1=HD3712&BibCode=2003AJ....126.2502M",
      "sourceName": "Winkeldurchmesser · 2003AJ....126.2502M",
      "radiusNote": "Radius aus 5,608 ± 0,056 mas (optisch, randverdunkelungskorrigiert) und Parallaxe 14,29 ± 0,15 mas. Formale Unsicherheit rund 0,61 Sonnenradien, ohne zusätzliche Modellfehler.",
      "extraSource": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=I%2F311%2Fhip2&HIP=3179",
      "extraSourceName": "Hipparcos-Parallaxe (I/311)"
    },
    "extra": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=I%2F311%2Fhip2&HIP=3179",
    "extraLabel": "Hipparcos-Parallaxe (I/311)"
  },
  "Mizar": {
    "radius": 2.4,
    "shown": "2,4 Sonnenradien · Fachquelle",
    "url": "https://iopscience.iop.org/article/10.1086/300602/pdf",
    "label": "Hummel et al. (1998) · Mizar A",
    "note": "Etwa 2,4 Sonnenradien je Stern des engen Systems Mizar Aa und Ab, nicht für das gesamte Mehrfachsystem.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 2,
      "source": "https://iopscience.iop.org/article/10.1086/300602/pdf",
      "sourceName": "Hummel et al. (1998) · Mizar A",
      "radiusNote": "Etwa 2,4 Sonnenradien je Stern des engen Systems Mizar Aa und Ab, nicht für das gesamte Mehrfachsystem."
    }
  },
  "Caph": {
    "radius": 3.529,
    "shown": "3,529 Sonnenradien · Fachquelle",
    "url": "https://arxiv.org/pdf/1105.0740#page=11",
    "label": "Rotationsmodell, Tabelle 3",
    "note": "Das beste Rotationsmodell ergibt einen Äquatorradius von 3,79 und einen Polradius von 3,06 Sonnenradien. Die Vergleichskugel hat das Volumen des angenäherten Rotationsellipsoids.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 3,
      "source": "https://arxiv.org/pdf/1105.0740#page=11",
      "sourceName": "Rotationsmodell, Tabelle 3",
      "radiusNote": "Das beste Rotationsmodell ergibt einen Äquatorradius von 3,79 und einen Polradius von 3,06 Sonnenradien. Die Vergleichskugel hat das Volumen des angenäherten Rotationsellipsoids.",
      "radEq": 3.79,
      "radPol": 3.06,
      "equivalentRadius": true
    }
  },
  "Izar": {
    "radius": 38.0,
    "shown": "38,0 Sonnenradien · Fachquelle",
    "url": "https://iopscience.iop.org/article/10.3847/1538-3881/ac2431",
    "label": "Baines et al. (2021), Tabelle 4 · HD 129989",
    "note": "37,61 Sonnenradien (+1,29/−1,38) für ε Boo A, aus interferometrischem Winkeldurchmesser und Parallaxe. Der blaue Begleiter ist nicht gemeint.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 0,
      "source": "https://iopscience.iop.org/article/10.3847/1538-3881/ac2431",
      "sourceName": "Baines et al. (2021), Tabelle 4 · HD 129989",
      "radiusNote": "37,61 Sonnenradien (+1,29/−1,38) für ε Boo A, aus interferometrischem Winkeldurchmesser und Parallaxe. Der blaue Begleiter ist nicht gemeint."
    }
  },
  "Merak": {
    "radius": 3.02,
    "shown": "3,02 Sonnenradien · abgeleitet",
    "url": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=II%2F345%2Fjmdc&ID1=HD95418&BibCode=2012ApJ...746..101B",
    "label": "Winkeldurchmesser · 2012ApJ...746..101B",
    "note": "Radius aus 1,149 ± 0,014 mas (K) und Parallaxe 40,9 ± 0,16 mas. Formale Unsicherheit rund 0,04 Sonnenradien, ohne zusätzliche Modellfehler. Vergleich pro beobachteter Scheibe, kein Pol- oder Äquatorradius.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 2,
      "source": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=II%2F345%2Fjmdc&ID1=HD95418&BibCode=2012ApJ...746..101B",
      "sourceName": "Winkeldurchmesser · 2012ApJ...746..101B",
      "radiusNote": "Radius aus 1,149 ± 0,014 mas (K) und Parallaxe 40,9 ± 0,16 mas. Formale Unsicherheit rund 0,04 Sonnenradien, ohne zusätzliche Modellfehler. Vergleich pro beobachteter Scheibe, kein Pol- oder Äquatorradius.",
      "extraSource": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=I%2F311%2Fhip2&HIP=53910",
      "extraSourceName": "Hipparcos-Parallaxe (I/311)"
    },
    "extra": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=I%2F311%2Fhip2&HIP=53910",
    "extraLabel": "Hipparcos-Parallaxe (I/311)"
  },
  "Enif": {
    "radius": 170.0,
    "shown": "170,0 Sonnenradien · abgeleitet",
    "url": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=II%2F345%2Fjmdc&ID1=HD206778&BibCode=2003AJ....126.2502M",
    "label": "Winkeldurchmesser · 2003AJ....126.2502M",
    "note": "Radius aus 7,459 ± 0,251 mas (optisch, randverdunkelungskorrigiert) und Parallaxe 4,73 ± 0,17 mas. Formale Unsicherheit rund 8,35 Sonnenradien, ohne zusätzliche Modellfehler. Der abgeleitete Radius hängt bei diesen kühlen Sternen vom Band und gegebenenfalls von der Phase ab.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 0,
      "source": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=II%2F345%2Fjmdc&ID1=HD206778&BibCode=2003AJ....126.2502M",
      "sourceName": "Winkeldurchmesser · 2003AJ....126.2502M",
      "radiusNote": "Radius aus 7,459 ± 0,251 mas (optisch, randverdunkelungskorrigiert) und Parallaxe 4,73 ± 0,17 mas. Formale Unsicherheit rund 8,35 Sonnenradien, ohne zusätzliche Modellfehler. Der abgeleitete Radius hängt bei diesen kühlen Sternen vom Band und gegebenenfalls von der Phase ab.",
      "extraSource": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=I%2F311%2Fhip2&HIP=107315",
      "extraSourceName": "Hipparcos-Parallaxe (I/311)"
    },
    "extra": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=I%2F311%2Fhip2&HIP=107315",
    "extraLabel": "Hipparcos-Parallaxe (I/311)"
  },
  "Scheat": {
    "radius": 116.0,
    "shown": "116,0 Sonnenradien · abgeleitet",
    "url": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=II%2F345%2Fjmdc&ID1=HD217906&BibCode=2003AJ....126.2502M",
    "label": "Winkeldurchmesser · 2003AJ....126.2502M",
    "note": "Radius aus 17,982 ± 0,18 mas (optisch, randverdunkelungskorrigiert) und Parallaxe 16,64 ± 0,15 mas. Formale Unsicherheit rund 1,57 Sonnenradien, ohne zusätzliche Modellfehler. Der abgeleitete Radius hängt bei diesen kühlen Sternen vom Band und gegebenenfalls von der Phase ab.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 0,
      "source": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=II%2F345%2Fjmdc&ID1=HD217906&BibCode=2003AJ....126.2502M",
      "sourceName": "Winkeldurchmesser · 2003AJ....126.2502M",
      "radiusNote": "Radius aus 17,982 ± 0,18 mas (optisch, randverdunkelungskorrigiert) und Parallaxe 16,64 ± 0,15 mas. Formale Unsicherheit rund 1,57 Sonnenradien, ohne zusätzliche Modellfehler. Der abgeleitete Radius hängt bei diesen kühlen Sternen vom Band und gegebenenfalls von der Phase ab.",
      "extraSource": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=I%2F311%2Fhip2&HIP=113881",
      "extraSourceName": "Hipparcos-Parallaxe (I/311)"
    },
    "extra": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=I%2F311%2Fhip2&HIP=113881",
    "extraLabel": "Hipparcos-Parallaxe (I/311)"
  },
  "Phekda": {
    "radius": 2.976,
    "shown": "2,976 Sonnenradien · Fachquelle",
    "url": "https://iopscience.iop.org/article/10.1088/0004-637X/813/1/58/pdf#page=12",
    "label": "Jones et al. (2015), Tabelle 4",
    "note": "Äquatorradius 3,435 und Polradius 2,233 Sonnenradien. Die Studie nennt separat ihren eigenen gemittelten Radius von 2,557 Sonnenradien. Die Vergleichskugel hat das Volumen des angenäherten Rotationsellipsoids.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 3,
      "source": "https://iopscience.iop.org/article/10.1088/0004-637X/813/1/58/pdf#page=12",
      "sourceName": "Jones et al. (2015), Tabelle 4",
      "radiusNote": "Äquatorradius 3,435 und Polradius 2,233 Sonnenradien. Die Studie nennt separat ihren eigenen gemittelten Radius von 2,557 Sonnenradien. Die Vergleichskugel hat das Volumen des angenäherten Rotationsellipsoids.",
      "radEq": 3.435,
      "radPol": 2.233,
      "equivalentRadius": true
    }
  },
  "Alderamin": {
    "radius": 2.588,
    "shown": "2,588 Sonnenradien · Fachquelle",
    "url": "https://arxiv.org/pdf/astro-ph/0509827#page=35",
    "label": "van Belle et al., Interferometrie",
    "note": "Äquatorradius 2,823 ± 0,097 und Polradius 2,175 ± 0,046 Sonnenradien. Die Vergleichskugel hat das Volumen des angenäherten Rotationsellipsoids.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 3,
      "source": "https://arxiv.org/pdf/astro-ph/0509827#page=35",
      "sourceName": "van Belle et al., Interferometrie",
      "radiusNote": "Äquatorradius 2,823 ± 0,097 und Polradius 2,175 ± 0,046 Sonnenradien. Die Vergleichskugel hat das Volumen des angenäherten Rotationsellipsoids.",
      "radEq": 2.823,
      "radPol": 2.175,
      "equivalentRadius": true
    }
  },
  "Gamma Cassiopeiae": {
    "radius": 7.6,
    "shown": "7,6 Sonnenradien · Modellschätzung",
    "url": "https://arxiv.org/abs/0706.4036",
    "label": "Jones et al. · Modell der zirkumstellaren Scheibe",
    "note": "Das Modell benötigt 6,8–8,4 Sonnenradien; 7,6 ist die Mitte dieser Modellspanne, keine direkte Radiusmessung. Der ältere 10-R☉-Wert ist ein anderer Modellansatz.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 1,
      "source": "https://arxiv.org/abs/0706.4036",
      "sourceName": "Jones et al. · Modell der zirkumstellaren Scheibe",
      "radiusNote": "Das Modell benötigt 6,8–8,4 Sonnenradien; 7,6 ist die Mitte dieser Modellspanne, keine direkte Radiusmessung. Der ältere 10-R☉-Wert ist ein anderer Modellansatz.",
      "radiusModel": true
    }
  },
  "Markab": {
    "radius": 4.62,
    "shown": "4,62 Sonnenradien · abgeleitet",
    "url": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=II%2F345%2Fjmdc&ID1=HD218045&BibCode=2019ApJ...873...91G",
    "label": "Winkeldurchmesser · 2019ApJ...873...91G",
    "note": "Radius aus 1,052 ± 0,066 mas (R) und Parallaxe 24,46 ± 0,19 mas. Formale Unsicherheit rund 0,29 Sonnenradien, ohne zusätzliche Modellfehler. Vergleich pro beobachteter Scheibe, kein Pol- oder Äquatorradius.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 2,
      "source": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=II%2F345%2Fjmdc&ID1=HD218045&BibCode=2019ApJ...873...91G",
      "sourceName": "Winkeldurchmesser · 2019ApJ...873...91G",
      "radiusNote": "Radius aus 1,052 ± 0,066 mas (R) und Parallaxe 24,46 ± 0,19 mas. Formale Unsicherheit rund 0,29 Sonnenradien, ohne zusätzliche Modellfehler. Vergleich pro beobachteter Scheibe, kein Pol- oder Äquatorradius.",
      "extraSource": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=I%2F311%2Fhip2&HIP=113963",
      "extraSourceName": "Hipparcos-Parallaxe (I/311)"
    },
    "extra": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=I%2F311%2Fhip2&HIP=113963",
    "extraLabel": "Hipparcos-Parallaxe (I/311)"
  },
  "Gienah": {
    "radius": 11.0,
    "shown": "11,0 Sonnenradien · abgeleitet",
    "url": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=II%2F345%2Fjmdc&ID1=HD197989&BibCode=2017A%26A...600L...2C",
    "label": "Winkeldurchmesser · 2017A&A...600L...2C",
    "note": "Radius aus 4,61 ± 0,02 mas (K) und Parallaxe 44,86 ± 0,12 mas. Formale Unsicherheit rund 0,06 Sonnenradien, ohne zusätzliche Modellfehler. Identifikation: ε Cygni (Aljanah), nicht γ Corvi.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 1,
      "source": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=II%2F345%2Fjmdc&ID1=HD197989&BibCode=2017A%26A...600L...2C",
      "sourceName": "Winkeldurchmesser · 2017A&A...600L...2C",
      "radiusNote": "Radius aus 4,61 ± 0,02 mas (K) und Parallaxe 44,86 ± 0,12 mas. Formale Unsicherheit rund 0,06 Sonnenradien, ohne zusätzliche Modellfehler. Identifikation: ε Cygni (Aljanah), nicht γ Corvi.",
      "extraSource": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=I%2F311%2Fhip2&HIP=102488",
      "extraSourceName": "Hipparcos-Parallaxe (I/311)"
    },
    "extra": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=I%2F311%2Fhip2&HIP=102488",
    "extraLabel": "Hipparcos-Parallaxe (I/311)"
  },
  "Menkar": {
    "radius": 109.0,
    "shown": "109,0 Sonnenradien · abgeleitet",
    "url": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=II%2F345%2Fjmdc&ID1=HD18884&BibCode=2003AJ....126.2502M",
    "label": "Winkeldurchmesser · 2003AJ....126.2502M",
    "note": "Radius aus 13,238 ± 0,256 mas (optisch, randverdunkelungskorrigiert) und Parallaxe 13,09 ± 0,44 mas. Formale Unsicherheit rund 4,22 Sonnenradien, ohne zusätzliche Modellfehler. Der abgeleitete Radius hängt bei diesen kühlen Sternen vom Band und gegebenenfalls von der Phase ab.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 0,
      "source": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=II%2F345%2Fjmdc&ID1=HD18884&BibCode=2003AJ....126.2502M",
      "sourceName": "Winkeldurchmesser · 2003AJ....126.2502M",
      "radiusNote": "Radius aus 13,238 ± 0,256 mas (optisch, randverdunkelungskorrigiert) und Parallaxe 13,09 ± 0,44 mas. Formale Unsicherheit rund 4,22 Sonnenradien, ohne zusätzliche Modellfehler. Der abgeleitete Radius hängt bei diesen kühlen Sternen vom Band und gegebenenfalls von der Phase ab.",
      "extraSource": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=I%2F311%2Fhip2&HIP=14135",
      "extraSourceName": "Hipparcos-Parallaxe (I/311)"
    },
    "extra": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=I%2F311%2Fhip2&HIP=14135",
    "extraLabel": "Hipparcos-Parallaxe (I/311)"
  },
  "Unukalhai": {
    "radius": 11.6,
    "shown": "11,6 Sonnenradien · abgeleitet",
    "url": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=II%2F345%2Fjmdc&ID1=HD140573&BibCode=2018AJ....155...30B",
    "label": "Winkeldurchmesser · 2018AJ....155...30B",
    "note": "Radius aus 4,77 ± 0,013 mas (550–850 nm) und Parallaxe 44,1 ± 0,19 mas. Formale Unsicherheit rund 0,06 Sonnenradien, ohne zusätzliche Modellfehler.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 1,
      "source": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=II%2F345%2Fjmdc&ID1=HD140573&BibCode=2018AJ....155...30B",
      "sourceName": "Winkeldurchmesser · 2018AJ....155...30B",
      "radiusNote": "Radius aus 4,77 ± 0,013 mas (550–850 nm) und Parallaxe 44,1 ± 0,19 mas. Formale Unsicherheit rund 0,06 Sonnenradien, ohne zusätzliche Modellfehler.",
      "extraSource": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=I%2F311%2Fhip2&HIP=77070",
      "extraSourceName": "Hipparcos-Parallaxe (I/311)"
    },
    "extra": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=I%2F311%2Fhip2&HIP=77070",
    "extraLabel": "Hipparcos-Parallaxe (I/311)"
  },
  "Ruchbah": {
    "radius": 3.9,
    "shown": "3,9 Sonnenradien · Modellschätzung",
    "url": "https://arxiv.org/pdf/astro-ph/0609555#page=49",
    "label": "Rhee et al., Tabelle 2, HIP 6686",
    "note": "Rund 3,90 Sonnenradien als photosphärischer Modellradius für das dominante Sternlicht. Die 88 AE in derselben Tabelle betreffen die Staubscheibe, nicht den Sternradius.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 2,
      "source": "https://arxiv.org/pdf/astro-ph/0609555#page=49",
      "sourceName": "Rhee et al., Tabelle 2, HIP 6686",
      "radiusNote": "Rund 3,90 Sonnenradien als photosphärischer Modellradius für das dominante Sternlicht. Die 88 AE in derselben Tabelle betreffen die Staubscheibe, nicht den Sternradius.",
      "radiusModel": true
    }
  },
  "Delta Cygni": {
    "radius": 4.3,
    "shown": "4,3 Sonnenradien · abgeleitet",
    "url": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=II%2F345%2Fjmdc&ID1=HD186882&BibCode=2014A%26A...570A.104C",
    "label": "Winkeldurchmesser · 2014A&A...570A.104C",
    "note": "Radius aus 0,79 ± 0,004 mas (735 nm) und Parallaxe 19,77 ± 0,48 mas. Formale Unsicherheit rund 0,11 Sonnenradien, ohne zusätzliche Modellfehler. Vergleich pro beobachteter Scheibe, kein Pol- oder Äquatorradius.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 2,
      "source": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=II%2F345%2Fjmdc&ID1=HD186882&BibCode=2014A%26A...570A.104C",
      "sourceName": "Winkeldurchmesser · 2014A&A...570A.104C",
      "radiusNote": "Radius aus 0,79 ± 0,004 mas (735 nm) und Parallaxe 19,77 ± 0,48 mas. Formale Unsicherheit rund 0,11 Sonnenradien, ohne zusätzliche Modellfehler. Vergleich pro beobachteter Scheibe, kein Pol- oder Äquatorradius.",
      "extraSource": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=I%2F311%2Fhip2&HIP=97165",
      "extraSourceName": "Hipparcos-Parallaxe (I/311)"
    },
    "extra": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=I%2F311%2Fhip2&HIP=97165",
    "extraLabel": "Hipparcos-Parallaxe (I/311)"
  },
  "Algenib": {
    "radius": 5.61,
    "shown": "5,61 Sonnenradien · abgeleitet",
    "url": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=II%2F345%2Fjmdc&ID1=HD886&BibCode=2021A%26A...652A..26S",
    "label": "Winkeldurchmesser · 2021A&A...652A..26S",
    "note": "Radius aus 0,435 ± 0,004 mas (R) und Parallaxe 8,33 ± 0,53 mas. Formale Unsicherheit rund 0,36 Sonnenradien, ohne zusätzliche Modellfehler.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 2,
      "source": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=II%2F345%2Fjmdc&ID1=HD886&BibCode=2021A%26A...652A..26S",
      "sourceName": "Winkeldurchmesser · 2021A&A...652A..26S",
      "radiusNote": "Radius aus 0,435 ± 0,004 mas (R) und Parallaxe 8,33 ± 0,53 mas. Formale Unsicherheit rund 0,36 Sonnenradien, ohne zusätzliche Modellfehler.",
      "extraSource": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=I%2F311%2Fhip2&HIP=1067",
      "extraSourceName": "Hipparcos-Parallaxe (I/311)"
    },
    "extra": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=I%2F311%2Fhip2&HIP=1067",
    "extraLabel": "Hipparcos-Parallaxe (I/311)"
  },
  "Alkione": {
    "radius": 9.3,
    "shown": "9,3 Sonnenradien · Modellschätzung",
    "url": "https://academic.oup.com/view-large/95024974",
    "label": "Stellare Modellparameter, HD 23630",
    "note": "Modellradius der Primärkomponente 9,3 ± 0,7 Sonnenradien.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 1,
      "source": "https://academic.oup.com/view-large/95024974",
      "sourceName": "Stellare Modellparameter, HD 23630",
      "radiusNote": "Modellradius der Primärkomponente 9,3 ± 0,7 Sonnenradien.",
      "radiusModel": true
    }
  },
  "Albireo": {
    "radius": 55.0,
    "shown": "55,0 Sonnenradien · Modellschätzung",
    "url": "https://hsweb.hs.uni-hamburg.de/projects/TIGRE/EN/publication/2022/Jack_AA_661_2022.pdf#page=2",
    "label": "Jack et al. (2022), Abschnitt zum Roten Riesen",
    "note": "Rund 55 Sonnenradien für Albireo Aa aus Oberflächengravitation bei angenommener Masse von 5,2 Sonnenmassen. Der nahe Stern Ac und der sichtbare Begleiter Albireo B sind nicht gemeint.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 0,
      "source": "https://hsweb.hs.uni-hamburg.de/projects/TIGRE/EN/publication/2022/Jack_AA_661_2022.pdf#page=2",
      "sourceName": "Jack et al. (2022), Abschnitt zum Roten Riesen",
      "radiusNote": "Rund 55 Sonnenradien für Albireo Aa aus Oberflächengravitation bei angenommener Masse von 5,2 Sonnenmassen. Der nahe Stern Ac und der sichtbare Begleiter Albireo B sind nicht gemeint.",
      "radiusModel": true
    }
  },
  "Segin": {
    "radius": 7.23,
    "shown": "7,23 Sonnenradien · abgeleitet",
    "url": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=II%2F345%2Fjmdc&ID1=HD11415&BibCode=2021A%26A...652A..26S",
    "label": "Winkeldurchmesser · 2021A&A...652A..26S",
    "note": "Radius aus 0,471 ± 0,007 mas (R) und Parallaxe 7,0037 ± 0,2487 mas. Formale Unsicherheit rund 0,28 Sonnenradien, ohne zusätzliche Modellfehler.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 2,
      "source": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=II%2F345%2Fjmdc&ID1=HD11415&BibCode=2021A%26A...652A..26S",
      "sourceName": "Winkeldurchmesser · 2021A&A...652A..26S",
      "radiusNote": "Radius aus 0,471 ± 0,007 mas (R) und Parallaxe 7,0037 ± 0,2487 mas. Formale Unsicherheit rund 0,28 Sonnenradien, ohne zusätzliche Modellfehler.",
      "extraSource": "https://simbad.u-strasbg.fr/simbad/sim-basic?Ident=epsilon+Cas",
      "extraSourceName": "Gaia-Parallaxe via SIMBAD"
    },
    "extra": "https://simbad.u-strasbg.fr/simbad/sim-basic?Ident=epsilon+Cas",
    "extraLabel": "Gaia-Parallaxe via SIMBAD"
  },
  "51 Pegasi": {
    "radius": 1.15,
    "shown": "1,15 Sonnenradien · abgeleitet",
    "url": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=II%2F345%2Fjmdc&ID1=HD217014&BibCode=2013ApJ...771...40B",
    "label": "Winkeldurchmesser · 2013ApJ...771...40B",
    "note": "Radius aus 0,685 ± 0,011 mas (H) und Parallaxe 64,07 ± 0,38 mas. Formale Unsicherheit rund 0,02 Sonnenradien, ohne zusätzliche Modellfehler.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 2,
      "source": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=II%2F345%2Fjmdc&ID1=HD217014&BibCode=2013ApJ...771...40B",
      "sourceName": "Winkeldurchmesser · 2013ApJ...771...40B",
      "radiusNote": "Radius aus 0,685 ± 0,011 mas (H) und Parallaxe 64,07 ± 0,38 mas. Formale Unsicherheit rund 0,02 Sonnenradien, ohne zusätzliche Modellfehler.",
      "extraSource": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=I%2F311%2Fhip2&HIP=113357",
      "extraSourceName": "Hipparcos-Parallaxe (I/311)"
    },
    "extra": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=I%2F311%2Fhip2&HIP=113357",
    "extraLabel": "Hipparcos-Parallaxe (I/311)"
  },
  "Epsilon Eridani": {
    "radius": 0.743,
    "shown": "0,743 Sonnenradien · abgeleitet",
    "url": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=II%2F345%2Fjmdc&ID1=HD22049&BibCode=2004A%26A...426..601D",
    "label": "Winkeldurchmesser · 2004A&A...426..601D",
    "note": "Radius aus 2,148 ± 0,029 mas (K) und Parallaxe 310,94 ± 0,16 mas. Formale Unsicherheit rund 0,01 Sonnenradien, ohne zusätzliche Modellfehler.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 3,
      "source": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=II%2F345%2Fjmdc&ID1=HD22049&BibCode=2004A%26A...426..601D",
      "sourceName": "Winkeldurchmesser · 2004A&A...426..601D",
      "radiusNote": "Radius aus 2,148 ± 0,029 mas (K) und Parallaxe 310,94 ± 0,16 mas. Formale Unsicherheit rund 0,01 Sonnenradien, ohne zusätzliche Modellfehler.",
      "extraSource": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=I%2F311%2Fhip2&HIP=16537",
      "extraSourceName": "Hipparcos-Parallaxe (I/311)"
    },
    "extra": "https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=I%2F311%2Fhip2&HIP=16537",
    "extraLabel": "Hipparcos-Parallaxe (I/311)"
  },
  "HR 8799": {
    "radius": 1.44,
    "shown": "1,44 Sonnenradien · Fachquelle",
    "url": "https://iopscience.iop.org/article/10.1088/0004-637X/761/1/57",
    "label": "Baines et al. (2012)",
    "note": "1,44 ± 0,06 Sonnenradien aus CHARA-Winkeldurchmesser und Parallaxe.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 2,
      "source": "https://iopscience.iop.org/article/10.1088/0004-637X/761/1/57",
      "sourceName": "Baines et al. (2012)",
      "radiusNote": "1,44 ± 0,06 Sonnenradien aus CHARA-Winkeldurchmesser und Parallaxe."
    }
  },
  "Beta Pictoris": {
    "radius": 1.53,
    "shown": "1,53 Sonnenradien · Fachquelle",
    "url": "https://escholarship.org/uc/item/156460nx",
    "label": "Wang et al. (2016), S. 12",
    "note": "1,53 Sonnenradien für den Wirtsstern, aus 0,736 mas Winkeldurchmesser abgeleitet. Nicht der Radius des Planeten β Pictoris b.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 2,
      "source": "https://escholarship.org/uc/item/156460nx",
      "sourceName": "Wang et al. (2016), S. 12",
      "radiusNote": "1,53 Sonnenradien für den Wirtsstern, aus 0,736 mas Winkeldurchmesser abgeleitet. Nicht der Radius des Planeten β Pictoris b."
    }
  },
  "Eta Carinae": {
    "radius": 240.0,
    "shown": "240,0 Sonnenradien · Modellschätzung",
    "url": "https://www.aspbooks.org/publications/388/119.pdf#page=3",
    "label": "Hillier · Atmosphärenmodelle im dichten Wind",
    "note": "Etwa 240 Sonnenradien sind eine mögliche Modellgröße, kein eindeutig gemessener Radius. Die verwendete Radiusdefinition und die Lage im dichten Wind ändern den Wert wesentlich.",
    "facts": {
      "verifiedRadius": true,
      "radiusDecimals": 0,
      "source": "https://www.aspbooks.org/publications/388/119.pdf#page=3",
      "sourceName": "Hillier · Atmosphärenmodelle im dichten Wind",
      "radiusNote": "Etwa 240 Sonnenradien sind eine mögliche Modellgröße, kein eindeutig gemessener Radius. Die verwendete Radiusdefinition und die Lage im dichten Wind ändern den Wert wesentlich.",
      "radiusModel": true
    }
  }
};
for (const star of STARS) {
 const result=STAR_RADIUS_AUDIT[star[0]];
 if(!result?.facts)continue;
 star[5]=result.radius;
 if(result.dist)star[4]=result.dist;
 star[8]={...star[8],...result.facts};
}
