// [Name, RA h, Dec °, Entfernung Lj, Masse M☉, Ort, Notiz]
const BHS=[
["Sagittarius A*",17.761,-29.008,27000,4.297e+06,"Zentrum der Milchstraße","Das supermassereiche Schwarze Loch im Herzen unserer Galaxis. 2022 vom Event Horizon Telescope abgebildet."],
["M87*",12.5137,12.391,5.48e+07,6.5e+09,"Galaxie Messier 87 (Jungfrau)","Das erste je fotografierte Schwarze Loch (EHT, 2019). Der sichtbare Teil seines Jets erstreckt sich über rund 5.000 Lichtjahre."],
["Cygnus X-1",19.9727,35.2016,7240,21.2,"Schwan, Doppelsystem mit Überriesen","Die erste allgemein anerkannte Schwarzes-Loch-Entdeckung (1971), eine helle Röntgenquelle. Die Radioastrometrie von Miller-Jones et al. ergibt 2,22 kpc und 21,2 ± 2,2 Sonnenmassen."],
["V404 Cygni",20.401,33.867,7800,9,"Schwan, Röntgendoppelstern","Beim Ausbruch 2015 war V404 Cygni zeitweise in INTEGRAL-Beobachtungen im Bereich 20–40 keV die hellste Quelle am Röntgenhimmel."],
["A0620-00",6.379,-.346,3460,6.61,"Einhorn (V616 Mon)","Eines der erdnächsten bekannten Schwarzen Löcher in einem Röntgendoppelsystem."],
["Gaia BH1",17.478,-.581,1560,9.62,"Schlangenträger","2022 durch die Bahn eines sonnenähnlichen Sterns nachgewiesen. Die gemeinsame Auswertung von Radialgeschwindigkeiten und Astrometrie ergibt 9,62 ± 0,18 Sonnenmassen."],
["Gaia BH2",13.838,-59.239,3780,8.9,"Zentaur","Ruhendes Schwarzes Loch mit einem Roten Riesen als Begleiter. El-Badry et al. bestimmen 8,9 ± 0,3 Sonnenmassen und eine Umlaufzeit von 1277 Tagen."],
["Gaia BH3",19.655,14.932,1920,32.7,"Adler","Bei seiner Veröffentlichung 2024 das massereichste bekannte stellare Schwarze Loch der Milchstraße. Die Gaia-Analyse ergibt 32,70 ± 0,82 Sonnenmassen."],
["M31*",.7123,41.269,2.52e+06,1.4e+08,"Andromedagalaxie","Das zentrale Schwarze Loch unserer großen Nachbargalaxie."],
["M104*",12.666,-11.623,3.11e+07,6.6e+08,"Sombrerogalaxie (Jungfrau)","Supermassereiches Schwarzes Loch im Kern der markanten Sombrerogalaxie."]];

// Feldbelege für Objektkarten und zentrales Verzeichnis.
const BH_MEASUREMENTS = {
  "Sagittarius A*": {
    "mass": {
      "url": "https://doi.org/10.1051/0004-6361/202142465",
      "text": "(4,297 ± 0,012) Millionen Sonnenmassen; zusätzlich ca. 40.000 systematisch"
    },
    "distance": {
      "url": "https://doi.org/10.1051/0004-6361/202142465",
      "text": "8277 ± 9 pc; zusätzlich ca. 30 pc systematisch"
    }
  },
  "M87*": {
    "mass": {
      "url": "https://arxiv.org/abs/1906.11243",
      "text": "6,5 Milliarden Sonnenmassen; ±0,2 statistisch und ±0,7 systematisch"
    },
    "distance": {
      "url": "https://arxiv.org/abs/1906.11243",
      "text": "In der Analyse verwendet: 16,8 Mpc (+0,8/−0,7)"
    }
  },
  "Cygnus X-1": {
    "mass": {
      "url": "https://arxiv.org/abs/2102.09091",
      "text": "21,2 ± 2,2 Sonnenmassen"
    },
    "distance": {
      "url": "https://arxiv.org/abs/2102.09091",
      "text": "2,22 kpc (+0,18/−0,17), Radioastrometrie"
    }
  },
  "V404 Cygni": {
    "mass": {
      "url": "https://arxiv.org/abs/1004.5358",
      "text": "9,0 Sonnenmassen (+0,2/−0,6), Modell der Bahnneigung"
    },
    "distance": {
      "url": "https://arxiv.org/abs/0910.5253",
      "text": "2,39 ± 0,14 kpc aus VLBI-Parallaxe"
    }
  },
  "A0620-00": {
    "mass": {
      "url": "https://iopscience.iop.org/article/10.1088/0004-637X/710/2/1127",
      "text": "6,61 ± 0,25 Sonnenmassen"
    },
    "distance": {
      "url": "https://arxiv.org/abs/1001.0261",
      "text": "1,06 ± 0,12 kpc"
    }
  },
  "Gaia BH1": {
    "mass": {
      "url": "https://arxiv.org/abs/2209.06833",
      "text": "9,62 ± 0,18 Sonnenmassen"
    },
    "distance": {
      "url": "https://arxiv.org/abs/2209.06833",
      "text": "Etwa 480 pc"
    }
  },
  "Gaia BH2": {
    "mass": {
      "url": "https://arxiv.org/abs/2302.07880",
      "text": "8,9 ± 0,3 Sonnenmassen"
    },
    "distance": {
      "url": "https://arxiv.org/abs/2302.07880",
      "text": "1,16 kpc"
    }
  },
  "Gaia BH3": {
    "mass": {
      "url": "https://arxiv.org/abs/2404.10486",
      "text": "32,70 ± 0,82 Sonnenmassen"
    },
    "distance": {
      "url": "https://arxiv.org/abs/2404.10486",
      "text": "590 pc"
    }
  },
  "M31*": {
    "mass": {
      "url": "https://arxiv.org/abs/astro-ph/0509839",
      "text": "140 Millionen Sonnenmassen, aus der Bewegung der Sterne nahe dem Zentrum"
    },
    "distance": {
      "url": "https://arxiv.org/abs/astro-ph/0511045",
      "text": "772 ± 44 kpc für die Andromedagalaxie aus einem Bedeckungsdoppelstern"
    }
  },
  "M104*": {
    "mass": {
      "url": "https://arxiv.org/abs/1107.1238",
      "text": "660 ± 40 Millionen Sonnenmassen; Modell nutzt 9,8 Mpc"
    },
    "distance": {
      "url": "https://arxiv.org/abs/1610.03857",
      "text": "9,55 Mpc; ±0,13 statistisch und ±0,31 systematisch, Spitze des Roten Riesenasts"
    }
  }
};
