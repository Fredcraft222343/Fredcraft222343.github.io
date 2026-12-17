const CFACT={Ori:["Ein Jäger aus der griechischen Sage – im Winter das auffälligste Sternbild.","Beteigeuze ist ein Roter Überriese, der irgendwann als Supernova explodieren wird.","Im »Schwert« liegt der Orionnebel (M42), eine Sternentstehungsregion – mit bloßem Auge als Fleck sichtbar."],
UMa:["Der »Große Wagen« ist nur ein Teil des Großen Bären.","Die zwei hinteren Wagensterne Merak und Dubhe weisen zum Polarstern.","Mizar und das schwache Alcor galten früher als Augentest."],
UMi:["Enthält den Polarstern, der fast genau über dem Nordpol der Erde steht.","Sieben Sterne bilden die Figur des »Kleinen Wagens«; das offizielle Sternbild ist eine größere Himmelsfläche."],
Cas:["Gut erkennbar an ihrer W-Form.","Von Mitteleuropa aus geht sie nie unter (zirkumpolar).","1572 beobachtete Tycho Brahe hier eine Supernova."],
Cyg:["Wird wegen seiner Form auch »Kreuz des Nordens« genannt.","Deneb bildet mit Wega und Atair das Sommerdreieck.","Hier liegt Cygnus X-1, das erste allgemein anerkannte Schwarze Loch."],
Lyr:["Klein, aber mit Wega, einem der hellsten Sterne des Nordhimmels.","Wega war um 12.000 v. Chr. der Polarstern (vor rund 14.000 Jahren) – und wird es um das Jahr 13.700 wieder, also in rund 11.700 Jahren.","Hier liegt der Ringnebel M57, die Gashülle eines sterbenden Sterns."],
Aql:["Atair gehört zum Sommerdreieck.","Atair dreht sich in nur knapp 8 Stunden einmal um sich selbst und ist dadurch stark abgeplattet: Am Äquator ist er rund 20 % breiter als von Pol zu Pol."],
Leo:["Eines der wenigen Sternbilder, das seinem Namen ähnelt.","Im November kommen aus seiner Richtung die Sternschnuppen der Leoniden."],
Sco:["Antares heißt »Gegen-Mars«, weil er ähnlich rot leuchtet.","Von Mitteleuropa aus steht der Skorpion nur tief über dem Südhorizont."],
Sgr:["In seiner Richtung liegt das Zentrum der Milchstraße mit Sagittarius A*.","Seine hellsten Sterne bilden eine »Teekanne«."],
Tau:["Enthält die Plejaden (Siebengestirn) und die Hyaden.","Aldebaran ist das rote »Auge« des Stiers.","Der Krebsnebel M1 ist der Rest einer Supernova, die im Jahr 1054 beobachtet wurde."],
Gem:["Castor und Pollux sind die Köpfe der Zwillinge.","Im Dezember bringen die Geminiden einen der reichsten Sternschnuppenschauer."],
CMa:["Enthält Sirius, den hellsten Stern am Nachthimmel.","Die »Hundstage« im Hochsommer sind nach Sirius benannt."],
CMi:["Besteht im Wesentlichen aus zwei Sternen: Prokyon und Gomeisa.","Prokyon gehört zum Wintersechseck."],
Cru:["Das kleinste der 88 Sternbilder.","Es ist auf den Flaggen von Australien, Neuseeland und Brasilien zu sehen.","Von typischen Standorten in Mitteleuropa wie Berlin sind seine Hauptsterne nicht sichtbar."],
And:["Hier liegt die Andromedagalaxie – mit 2,5 Mio. Lichtjahren eines der fernsten Objekte, die man mit bloßem Auge sehen kann. Unter sehr dunklem Himmel ist auch die weiter entfernte Dreiecksgalaxie M33 sichtbar.","In der Sage ist Andromeda eine Königstochter, die von Perseus gerettet wird."],
Per:["Algol wird alle 2,87 Tage dunkler – früher nannte man ihn den »Dämonenstern«.","Aus seiner Richtung kommen im August die Perseiden-Sternschnuppen."],
Peg:["Vier helle Sterne bilden das »Herbstviereck«.","Bei 51 Pegasi wurde 1995 der erste Planet um einen sonnenähnlichen Stern entdeckt."],
Boo:["Arktur ist der hellste Stern des Nordhimmels.","Der Name bedeutet »Bärenhüter« – er folgt dem Großen Bären über den Himmel."],
Vir:["Das flächengrößte Sternbild entlang der Ekliptik.","In seiner Richtung liegt der Virgo-Galaxienhaufen mit M87 und dem ersten fotografierten Schwarzen Loch."],
Aur:["Kapella ist einer der hellsten Sterne des Winterhimmels. Von Berlin und anderen Orten nördlich von etwa 44° N geht Kapella nie unter."],
Dra:["Ein langes, gewundenes Sternbild um den Kleinen Bären.","Sein Stern Thuban war zur Zeit des Pyramidenbaus der Polarstern."],
Cen:["Alpha Centauri ist das nächste Sternsystem zur Sonne.","Dazu gehört Proxima Centauri, der nächste Stern überhaupt, mit mindestens zwei Planeten."],
Car:["Canopus ist der zweithellste Stern am Nachthimmel.","Eta Carinae ist einer der massereichsten bekannten Sterne und brach im 19. Jahrhundert spektakulär aus."],
Her:["Enthält den Kugelsternhaufen M13 mit Hunderttausenden Sternen.","1974 wurde von der Erde aus eine Funkbotschaft in Richtung M13 geschickt."],
PsA:["Fomalhaut ist der einzige helle Stern in seiner Gegend – er heißt auch »einsamer Stern des Herbstes«."]};

const CON_BRIGHTEST={"And":["Alpheratz (Sirrah)",2.07,677],"Ant":["HIP 51172",4.28,51172],"Aps":["HIP 72370",3.83,72370],"Aql":["Altair",0.76,97649],"Aqr":["Sadalsuud",2.9,106278],"Ara":["HIP 85258",2.84,85258],"Ari":["Hamal",2.01,9884],"Aur":["Capella",0.08,24608],"Boo":["Arcturus",-0.05,69673],"CMa":["Sirius",-1.44,32349],"CMi":["Procyon",0.4,37279],"CVn":["Cor Caroli",2.89,63125],"Cae":["HIP 21770",4.44,21770],"Cam":["HIP 23522",4.03,23522],"Cap":["Deneb Algedi",2.85,107556],"Car":["Canopus",-0.62,30438],"Cas":["Cih",2.15,4427],"Cen":["Rigil Kentaurus",-0.01,71683],"Cep":["Alderamin",2.45,105199],"Cet":["Diphda (Deneb Kaitos)",2.04,3419],"Cha":["HIP 40702",4.05,40702],"Cir":["HIP 71908",3.18,71908],"Cnc":["Tarf",3.53,40526],"Col":["Phact",2.65,26634],"Com":["HIP 64394",4.23,64394],"CrA":["HIP 94160",4.1,94160],"CrB":["Alphecca (Gemma)",2.22,76267],"Crt":["Delta Crateris",3.56,55282],"Cru":["Acrux",0.77,60718],"Crv":["Gienah",2.58,59803],"Cyg":["Deneb",1.25,102098],"Del":["Rotanev",3.64,101769],"Dor":["HIP 21281",3.3,21281],"Dra":["Eltanin (Etamin)",2.24,87833],"Equ":["Kitalpha",3.92,104987],"Eri":["Achernar",0.45,7588],"For":["Dalim",3.8,14879],"Gem":["Pollux",1.16,37826],"Gru":["Alnair",1.73,109268],"Her":["Kornephoros",2.78,80816],"Hor":["HIP 19747",3.85,19747],"Hya":["Alphard",1.99,46390],"Hyi":["HIP 2021",2.82,2021],"Ind":["HIP 101772",3.11,101772],"LMi":["Praecipua",3.79,53229],"Lac":["HIP 111169",3.76,111169],"Leo":["Regulus",1.36,49669],"Lep":["Arneb",2.58,25985],"Lib":["Zubeneschamali",2.61,74785],"Lup":["HIP 71860",2.3,71860],"Lyn":["HIP 45860",3.14,45860],"Lyr":["Vega",0.03,91262],"Men":["HIP 29271",5.08,29271],"Mic":["HIP 103738",4.67,103738],"Mon":["HIP 30867",3.76,30867],"Mus":["HIP 61585",2.69,61585],"Nor":["HIP 80000",4.01,80000],"Oct":["HIP 107089",3.73,107089],"Oph":["Rasalhague",2.08,86032],"Ori":["Rigel",0.18,24436],"Pav":["Peacock",1.94,100751],"Peg":["Enif",2.38,107315],"Per":["Mirfak",1.79,15863],"Phe":["Ankaa",2.4,2081],"Pic":["Alpha Pictoris",3.24,32607],"PsA":["Fomalhaut",1.17,113368],"Psc":["Alpherg",3.62,7097],"Pup":["Naos",2.21,39429],"Pyx":["HIP 42828",3.68,42828],"Ret":["HIP 19780",3.33,19780],"Scl":["HIP 4577",4.3,4577],"Sco":["Antares",1.06,80763],"Sct":["HIP 91117",3.85,91117],"Ser":["Unukalhai",2.63,77070],"Sex":["HIP 49641",4.48,49641],"Sge":["HIP 98337",3.51,98337],"Sgr":["Kaus Australis",1.79,90185],"Tau":["Aldebaran",0.87,21421],"Tel":["HIP 90422",3.49,90422],"TrA":["Atria",1.91,82273],"Tri":["HIP 10064",3.0,10064],"Tuc":["HIP 110130",2.87,110130],"UMa":["Alioth",1.76,62956],"UMi":["Polarstern (Polaris)",1.97,11767],"Vel":["HIP 39953",1.75,39953],"Vir":["Spica",0.98,65474],"Vol":["HIP 41312",3.77,41312],"Vul":["Anser",4.44,95771]};

const CON_NOTES_META={"Crv":[70,["Crt","Hya","Vir"]],"Crt":[53,["Crv","Hya","Leo","Sex","Vir"]],"Vir":[2,["Boo","Com","Crt","Crv","Hya","Leo","Lib","Ser"]],"UMa":[3,["Boo","CVn","Cam","Com","Dra","LMi","Leo","Lyn"]],"Dra":[8,["Boo","Cam","Cep","Cyg","Her","Lyr","UMa","UMi"]],"Leo":[12,["Cnc","Com","Crt","Hya","LMi","Sex","UMa","Vir"]],"Lib":[29,["Hya","Lup","Oph","Sco","Ser","Vir"]],"Ser":[23,["Aql","Boo","CrB","Her","Lib","Oph","Sct","Sgr","Vir"]],"CrB":[73,["Boo","Her","Ser"]],"Cep":[27,["Cam","Cas","Cyg","Dra","Lac","UMi"]],"And":[19,["Cas","Lac","Peg","Per","Psc","Tri"]],"UMi":[56,["Cam","Cep","Dra"]],"Eri":[6,["Cae","Cet","For","Hor","Hyi","Lep","Ori","Phe","Tau"]],"Cet":[4,["Aqr","Ari","Eri","For","Psc","Scl","Tau"]]};

const CON_NOTES_EXTRA={
  "Crv": [
    "Die vier markantesten Sterne bilden ein schiefes Viereck. Gamma Corvi heißt auch Gienah.",
    "Rabe, Becher und Wasserschlange stehen als Nachbarn tief am südlichen Frühlingshimmel Mitteleuropas."
  ],
  "Crt": [
    "Der Becher liegt zwischen der Wasserschlange und dem Löwen. Delta Crateris ist heller als der Stern Alpha Crateris (Alkes)."
  ],
  "Vir": [
    "Spica ist ihr hellster Stern. An den offiziellen Grenzen gemessen durchläuft die Sonne die Jungfrau ungefähr anderthalb Monate; das ist nicht mit dem astrologischen Tierkreiszeichen gleichzusetzen."
  ],
  "UMa": [
    "Sieben Sterne bilden den bekannten Großen Wagen. Das ganze Sternbild umfasst eine viel größere Himmelsfläche."
  ],
  "Dra": [
    "Der Drache ist in Berlin und ähnlichen nördlichen Breiten ganzjährig zu finden."
  ],
  "Leo": [
    "Der Radiant der Leoniden liegt im Löwen. Die Sternschnuppen selbst sind nicht auf dieses Sternbild beschränkt."
  ],
  "Lib": [
    "Beta Librae heißt Zubeneschamali. Manche Beobachter beschreiben den Stern als grünlich; das ist ein subjektiver Farbeindruck und kein eigener grüner Sterntyp."
  ],
  "Ser": [
    "Schlangenkopf und Schlangenschwanz werden durch den Schlangenträger getrennt. Zusammen bilden sie trotzdem ein einziges offizielles Sternbild."
  ],
  "CrB": [
    "Der Bogen erinnert an eine Krone; sein hellster Stern heißt Alphecca oder Gemma.",
    "T Coronae Borealis ist eine wiederkehrende Nova. Die historisch gut belegten Ausbrüche 1866 und 1946 lagen rund 80 Jahre auseinander; das ist kein fester Zeitplan."
  ],
  "Cep": [
    "Delta Cephei ist der Namensgeber der klassischen Cepheiden. Bei Sternen dieses Typs verrät die Pulsationsperiode die ungefähre absolute Helligkeit. Verglichen mit der scheinbaren Helligkeit lässt sich daraus eine Entfernung bestimmen."
  ],
  "And": [
    "Der hellste Stern Alpheratz (Sirrah) gehört zu Andromeda, markiert aber zugleich eine Ecke des Pegasusvierecks."
  ],
  "UMi": [
    "Der Polarstern ist ein Dreifachsystem: Polaris Aa, Ab und B."
  ],
  "Eri": [
    "Der Fluss zieht weit nach Süden. Sein hellster Stern Achernar bleibt von Berlin aus unter dem Horizont.",
    "In Richtung des Eridanus liegt eine riesige Region mit geringerer Galaxiendichte. Ob und wie stark sie den kosmischen Kalten Fleck erklärt, ist offen."
  ],
  "Cet": [
    "Diphda ist auch als Deneb Kaitos bekannt. Mira ist ein veränderlicher Roter Riese, dessen Helligkeit sich in einem Zyklus von rund 332 Tagen stark ändert."
  ]
};
