/* Fakten zu den Himmelsereignissen.
   Meteorströme: Maximum als Sonnenlänge (J2000), ZHR = Zenitstundenrate unter idealen Bedingungen,
   Radiant in Rektaszension/Deklination (Grad). Werte nach dem Meteorstrom-Kalender der
   International Meteor Organization (imo.net); die tatsächlichen Raten schwanken von Jahr zu Jahr. */
const METEOR_SHOWERS=[
 {id:"QUA",name:"Quadrantiden",lon:283.15,zhr:80,ra:230,dec:49,v:41,from:"Asteroid 2003 EH1",note:"Kurzes, kräftiges Maximum von nur wenigen Stunden."},
 {id:"LYR",name:"Lyriden",lon:32.32,zhr:18,ra:271,dec:34,v:49,from:"Komet C/1861 G1 (Thatcher)",note:"Einer der ältesten bekannten Meteorströme, seit über 2.500 Jahren beobachtet."},
 {id:"ETA",name:"Eta-Aquariiden",lon:45.5,zhr:50,ra:338,dec:-1,v:66,from:"Komet 1P/Halley",note:"Staub des Halleyschen Kometen; am besten von der Südhalbkugel aus, in Mitteleuropa nur kurz vor der Morgendämmerung."},
 {id:"SDA",name:"Südliche Delta-Aquariiden",lon:127,zhr:25,ra:340,dec:-16,v:41,from:"vermutlich Komet 96P/Machholz",note:"Lang anhaltender Strom, in Mitteleuropa tief im Süden."},
 {id:"PER",name:"Perseiden",lon:140,zhr:100,ra:48,dec:58,v:59,from:"Komet 109P/Swift–Tuttle",note:"Die bekanntesten Sternschnuppen des Sommers, auch „Laurentiustränen“ genannt."},
 {id:"ORI",name:"Orioniden",lon:208,zhr:20,ra:95,dec:16,v:66,from:"Komet 1P/Halley",note:"Der zweite Strom aus dem Staub des Halleyschen Kometen."},
 {id:"LEO",name:"Leoniden",lon:235.27,zhr:15,ra:152,dec:22,v:71,from:"Komet 55P/Tempel–Tuttle",note:"Meist schwach, brachte aber 1833, 1966 und 1999 echte Meteorstürme."},
 {id:"GEM",name:"Geminiden",lon:262.2,zhr:150,ra:112,dec:33,v:35,from:"Asteroid (3200) Phaethon",note:"Der reichste Strom des Jahres, schon am Abend gut zu sehen."},
 {id:"URS",name:"Ursiden",lon:270.7,zhr:10,ra:217,dec:76,v:33,from:"Komet 8P/Tuttle",note:"Radiant nahe dem Kleinen Wagen, in Mitteleuropa die ganze Nacht über dem Horizont."}
];
/* Geschichte: Zeitpunkte in UTC. ort = Beobachtungsort für den Sprung (Name, Breite, Länge);
   ohne ort bleibt der eingestellte Ort. ziel: was angezeigt wird.
   ziel.finsternis = Sonnenfinsternis, deren größte Phase am Ort gesucht wird. */
const HISTORY_EVENTS=[
 {t:"1801-01-01T19:00:00Z",title:"Ceres entdeckt",text:"Giuseppe Piazzi findet in Palermo den ersten Kleinplaneten. Heute zählt Ceres zu den Zwergplaneten.",src:"https://science.nasa.gov/dwarf-planets/ceres/",ziel:{szene:"solar",koerper:"Ceres"}},
 {t:"1846-09-23T23:00:00Z",title:"Neptun entdeckt",text:"Johann Gottfried Galle und Heinrich d’Arrest finden an der Berliner Sternwarte den Planeten Neptun – nahe der von Urbain Le Verrier berechneten Stelle.",src:"https://science.nasa.gov/neptune/",ort:["Berlin",52.5,13.4],ziel:{himmel:"Neptun",fov:12}},
 {t:"1851-07-28T14:30:00Z",title:"Erstes Foto einer totalen Sonnenfinsternis",text:"Der Daguerreotypist Johann Julius Friedrich Berkowski belichtet an der Sternwarte Königsberg 84 Sekunden lang die verfinsterte Sonne mit ihrer Korona.",src:"https://en.wikipedia.org/wiki/Solar_eclipse_of_July_28,_1851",ort:["Königsberg",54.71,20.51],ziel:{finsternis:true}},
 {t:"1919-05-29T12:00:00Z",title:"Lichtablenkung an der Sonne gemessen",text:"Expeditionen nach Sobral (Brasilien) und Príncipe fotografieren Sterne neben der verfinsterten Sonne. Ihre Verschiebung bestätigt Einsteins Allgemeine Relativitätstheorie.",src:"https://en.wikipedia.org/wiki/Eddington_experiment",ort:["Sobral (Brasilien)",-3.69,-40.35],ziel:{finsternis:true,fov:9}},
 {t:"1930-02-18T16:00:00Z",title:"Pluto entdeckt",text:"Clyde Tombaugh findet am Lowell Observatory in Flagstaff Pluto auf Fotoplatten vom Januar 1930.",src:"https://science.nasa.gov/dwarf-planets/pluto/",ziel:{szene:"solar",koerper:"Pluto"}},
 {t:"1963-03-16T12:00:00Z",title:"Der erste Quasar wird verstanden",text:"Maarten Schmidt deutet das Spektrum von 3C 273 als stark rotverschoben: Das unscheinbare Sternchen ist ein Milliarden Lichtjahre entfernter Galaxienkern.",src:"https://de.wikipedia.org/wiki/3C_273",ziel:{objekt:"3C 273"}},
 {t:"1969-07-20T20:17:00Z",title:"Mondlandung von Apollo 11",text:"Neil Armstrong und Buzz Aldrin landen mit der Mondfähre „Eagle“ im Meer der Ruhe. So stand der Mond in diesem Moment an deinem Himmel.",src:"https://www.nasa.gov/mission/apollo-11/",ziel:{himmel:"Mond",fov:8}},
 {t:"1995-10-06T12:00:00Z",title:"Erster Planet um einen sonnenähnlichen Stern",text:"Michel Mayor und Didier Queloz stellen 51 Pegasi b vor. Der heiße Gasriese umrundet seinen Stern in nur 4,2 Tagen.",src:"https://www.nobelprize.org/prizes/physics/2019/summary/",ziel:{objekt:"51 Pegasi"}},
 {t:"1999-08-11T10:34:00Z",title:"Letzte totale Sonnenfinsternis in Deutschland",text:"Der Kernschatten des Mondes zieht über Saarbrücken, Stuttgart und München. Die nächste totale Sonnenfinsternis in Deutschland folgt erst 2081.",src:"https://de.wikipedia.org/wiki/Sonnenfinsternis_vom_11._August_1999",ort:["Stuttgart",48.78,9.18],ziel:{finsternis:true}},
 {t:"2004-06-08T08:20:00Z",title:"Venustransit",text:"Zum ersten Mal seit 1882 zieht Venus sichtbar vor der Sonne vorbei – in Europa von Anfang bis Ende zu sehen.",src:"https://de.wikipedia.org/wiki/Venustransit",ort:["Berlin",52.52,13.405],ziel:{himmel:"Venus",fov:2}},
 {t:"2019-04-10T13:00:00Z",title:"Erstes Bild eines Schwarzen Lochs",text:"Das Event Horizon Telescope zeigt den Schatten von M87* im Zentrum der Galaxie M87.",src:"https://eventhorizontelescope.org/",ziel:{objekt:"M87*"}},
 {t:"2022-05-12T13:00:00Z",title:"Bild des Schwarzen Lochs der Milchstraße",text:"Das Event Horizon Telescope zeigt Sagittarius A*, das Schwarze Loch im Zentrum unserer Galaxie.",src:"https://eventhorizontelescope.org/",ziel:{objekt:"Sagittarius A*"}},
 {t:"2024-04-16T12:00:00Z",title:"Gaia BH3 entdeckt",text:"Die Raumsonde Gaia verrät durch das Taumeln eines Sterns das massereichste bekannte stellare Schwarze Loch der Milchstraße.",src:"https://www.esa.int/Science_Exploration/Space_Science/Gaia/Sleeping_giant_surprises_Gaia_scientists",ziel:{objekt:"Gaia BH3"}}
];
