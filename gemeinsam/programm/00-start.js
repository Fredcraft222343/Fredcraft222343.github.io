const REDUCED=matchMedia("(prefers-reduced-motion: reduce)");
const COARSE=matchMedia("(pointer: coarse)").matches;
const D=Math.PI/180, LY_KM=9.4607e12, AU_KM=1.496e8, RS_KM=2.953;
/* ---------- Darstellungsqualität ----------
   Gewählt auf dem Startbildschirm (index.html, vor dem Laden der Kataloge), änderbar unter Einstellungen & Hilfe.
   dpr: höchste Pixeldichte der Zeichenfläche · fps/idleFps: Bildrate bei Bewegung bzw. in Ruhe
   starMag: schwächste Hintergrundsterne (mag) · mw: Anteil der Milchstraßenpunkte · twinkle: Funkeln
   glMin: ab diesem Radius (px) zeichnet WebGL einen Planeten, darunter genügt eine Scheibe
   tex2: hochaufgelöste Planetenkarten (0 = nie, 1 = immer, sonst ab diesem Radius in px)
   belts: Anteil der Gürtelpunkte · grain: Granulation der Sonne · preload: Texturen vorab laden · meteors: höchstens gleichzeitige Leuchtspuren */
const Q_LEVELS={
 spar:{id:"spar",name:"Sparsam",dpr:1,fps:30,idleFps:2,starMag:5.6,mw:.5,twinkle:false,glMin:22,tex2:0,belts:.5,grain:false,preload:false,meteors:6,skyRes:.45,skyOct:3},
 mittel:{id:"mittel",name:"Ausgewogen",dpr:1.5,fps:60,idleFps:12,starMag:6.5,mw:1,twinkle:true,glMin:6,tex2:110,belts:1,grain:true,preload:false,meteors:12,skyRes:.7,skyOct:4},
 hoch:{id:"hoch",name:"Hoch",dpr:2,fps:60,idleFps:60,starMag:6.5,mw:1,twinkle:true,glMin:3,tex2:1,belts:1,grain:true,preload:true,meteors:14,skyRes:1,skyOct:5}
};
const Q={...Q_LEVELS[Object.hasOwn(Q_LEVELS,window.SKY_QUALITY||"")?window.SKY_QUALITY:"hoch"]};
