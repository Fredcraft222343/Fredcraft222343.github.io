/* Erzeugt mit bauen.py. Quelldateien stehen in bauliste.json. */
const INLINE={stars:SKY_STAR_DATA,cons:SKY_CONSTELLATION_DATA,tex:SKY_IMAGES.tex,tex2:SKY_IMAGES.tex2};
{

/* Quelle: gemeinsam/programm/00-start.js */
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

/* Quelle: sternkarte/programm/00-himmelsmechanik.js */
/* ---------- Himmelsmechanik: Sonne, Mond, Präzession, Finsternisse ----------
   Grundlage: J. Meeus, „Astronomical Algorithms“ (2. Aufl. 1998), Kapitel 21, 22, 25, 27, 47.
   Alle Zeiten sind Millisekunden UTC wie st.simT. Intern wird über ΔT in Terrestrische Zeit umgerechnet.
   Sterne, Planeten und Sternbilder liegen im Äquatorsystem J2000; Sonne und Mond werden hier
   ins selbe System gedreht, damit Finsternisse, Begegnungen und Sternörter zueinander passen. */
const AST_J2000_MS=946728000000,AST_DAY=864e5,AST_AU_KM=149597870.7,AST_RE=6378.137,AST_RM=1737.4,AST_RS=696000;
const astWrap=a=>((a%360)+540)%360-180,astNorm=a=>(a%360+360)%360;
// ΔT = TT − UT in Sekunden (Polynome nach Espenak & Meeus, NASA Eclipse Web Site)
function astDeltaT(t){
 const y=2000+(t-AST_J2000_MS)/31557600000;let u;
 if(y<1860){u=y-1800;return 13.72-.332447*u+.0068612*u*u+.0041116*u**3-.00037436*u**4+.0000121272*u**5-1.699e-7*u**6+8.75e-10*u**7}
 if(y<1900){u=y-1860;return 7.62+.5737*u-.251754*u*u+.01680668*u**3-.0004473624*u**4+u**5/233174}
 if(y<1920){u=y-1900;return -2.79+1.494119*u-.0598939*u*u+.0061966*u**3-.000197*u**4}
 if(y<1941){u=y-1920;return 21.2+.84493*u-.0761*u*u+.0020936*u**3}
 if(y<1961){u=y-1950;return 29.07+.407*u-u*u/233+u**3/2547}
 if(y<1986){u=y-1975;return 45.45+1.067*u-u*u/260-u**3/718}
 if(y<2005){u=y-2000;return 63.86+.3345*u-.060374*u*u+.0017275*u**3+.000651814*u**4+.00002373599*u**5}
 if(y<2050){u=y-2000;return 62.92+.32217*u+.005589*u*u}
 return -20+32*((y-1820)/100)**2-.5628*(2150-y);
}
// Julianische Jahrhunderte (TT) seit J2000.0
const astT=t=>(t+astDeltaT(t)*1000-AST_J2000_MS)/AST_DAY/36525;
// Mittlere Schiefe der Ekliptik (Grad)
const astObl=T=>23.439291111-.0130041667*T-1.6389e-7*T*T+5.0361e-7*T*T*T;
// Sternzeit Greenwich (Grad, UT)
const astGmst=t=>astNorm(280.46061837+360.98564736629*(t/AST_DAY+2440587.5-2451545));
function astEcl2Eq(lon,lat,eps){const l=lon*D,b=lat*D,e=eps*D,cb=Math.cos(b);return[cb*Math.cos(l),cb*Math.sin(l)*Math.cos(e)-Math.sin(b)*Math.sin(e),cb*Math.sin(l)*Math.sin(e)+Math.sin(b)*Math.cos(e)]}
// Sonne, mittleres Äquinoktium des Datums, mit Aberration (Genauigkeit etwa 0,01°)
function astSun(t){
 const T=astT(t),L0=280.46646+36000.76983*T+.0003032*T*T,M=357.52911+35999.05029*T-.0001537*T*T,e=.016708634-.000042037*T-1.267e-7*T*T,m=M*D;
 const C=(1.914602-.004817*T-.000014*T*T)*Math.sin(m)+(.019993-.000101*T)*Math.sin(2*m)+.000289*Math.sin(3*m),v=(M+C)*D;
 return{lon:astNorm(L0+C-.00569),r:1.000001018*(1-e*e)/(1+e*Math.cos(v)),T};
}
/* Mond nach Meeus Kap. 47 (ELP-2000/82, gekürzt auf die Tafeln 47.A und 47.B):
   Länge etwa 10″, Breite 4″. Spalten: D, M, M′, F, Länge (1e-6 °), Entfernung (1e-3 km). */
const AST_MOON_LR=[[0,0,1,0,6288774,-20905355],[2,0,-1,0,1274027,-3699111],[2,0,0,0,658314,-2955968],[0,0,2,0,213618,-569925],[0,1,0,0,-185116,48888],[0,0,0,2,-114332,-3149],[2,0,-2,0,58793,246158],[2,-1,-1,0,57066,-152138],[2,0,1,0,53322,-170733],[2,-1,0,0,45758,-204586],[0,1,-1,0,-40923,-129620],[1,0,0,0,-34720,108743],[0,1,1,0,-30383,104755],[2,0,0,-2,15327,10321],[0,0,1,2,-12528,0],[0,0,1,-2,10980,79661],[4,0,-1,0,10675,-34782],[0,0,3,0,10034,-23210],[4,0,-2,0,8548,-21636],[2,1,-1,0,-7888,24208],[2,1,0,0,-6766,30824],[1,0,-1,0,-5163,-8379],[1,1,0,0,4987,-16675],[2,-1,1,0,4036,-12831],[2,0,2,0,3994,-10445],[4,0,0,0,3861,-11650],[2,0,-3,0,3665,14403],[0,1,-2,0,-2689,-7003],[2,0,-1,2,-2602,0],[2,-1,-2,0,2390,10056],[1,0,1,0,-2348,6322],[2,-2,0,0,2236,-9884],[0,1,2,0,-2120,5751],[0,2,0,0,-2069,0],[2,-2,-1,0,2048,-4950],[2,0,1,-2,-1773,4130],[2,0,0,2,-1595,0],[4,-1,-1,0,1215,-3958],[0,0,2,2,-1110,0],[3,0,-1,0,-892,3258],[2,1,1,0,-810,2616],[4,-1,-2,0,759,-1897],[0,2,-1,0,-713,-2117],[2,2,-1,0,-700,2354],[2,1,-2,0,691,0],[2,-1,0,-2,596,0],[4,0,1,0,549,-1423],[0,0,4,0,537,-1117],[4,-1,0,0,520,-1571],[1,0,-2,0,-487,-1739],[2,1,0,-2,-399,0],[0,0,2,-2,-381,-4421],[1,1,1,0,351,0],[3,0,-2,0,-340,0],[4,0,-3,0,330,0],[2,-1,2,0,327,0],[0,2,1,0,-323,1165],[1,1,-1,0,299,0],[2,0,3,0,294,0],[2,0,-1,-2,0,8752]];
const AST_MOON_B=[[0,0,0,1,5128122],[0,0,1,1,280602],[0,0,1,-1,277693],[2,0,0,-1,173237],[2,0,-1,1,55413],[2,0,-1,-1,46271],[2,0,0,1,32573],[0,0,2,1,17198],[2,0,1,-1,9266],[0,0,2,-1,8822],[2,-1,0,-1,8216],[2,0,-2,-1,4324],[2,0,1,1,4200],[2,1,0,-1,-3359],[2,-1,-1,1,2463],[2,-1,0,1,2211],[2,-1,-1,-1,2065],[0,1,-1,-1,-1870],[4,0,-1,-1,1828],[0,1,0,1,-1794],[0,0,0,3,-1749],[0,1,-1,1,-1565],[1,0,0,1,-1491],[0,1,1,1,-1475],[0,1,1,-1,-1410],[0,1,0,-1,-1344],[1,0,0,-1,-1335],[0,0,3,1,1107],[4,0,0,-1,1021],[4,0,-1,1,833],[0,0,1,-3,777],[4,0,-2,1,671],[2,0,0,-3,607],[2,0,2,-1,596],[2,-1,1,-1,491],[2,0,-2,1,-451],[0,0,3,-1,439],[2,0,2,1,422],[2,0,-3,-1,421],[2,1,-1,1,-366],[2,1,0,1,-351],[4,0,0,1,331],[2,-1,1,1,315],[2,-2,0,-1,302],[0,0,1,3,-283],[2,1,1,-1,-229],[1,1,0,-1,223],[1,1,0,1,223],[0,1,-2,-1,-220],[2,1,-1,-1,-220],[1,0,1,1,-185],[2,-1,-2,-1,181],[0,1,2,1,-177],[4,0,-2,-1,176],[4,-1,-1,-1,166],[1,0,1,-1,-164],[4,0,1,-1,132],[1,0,-1,-1,-119],[4,-1,0,-1,115],[2,-2,0,1,107]];
// fast: nur die größten Glieder (etwa 0,1° genau) – für die Suche nach Begegnungen, danach wird genau nachgerechnet
function astMoon(t,fast=false){
 const T=astT(t),T2=T*T,T3=T2*T,T4=T3*T;
 const Lp=astNorm(218.3164477+481267.88123421*T-.0015786*T2+T3/538841-T4/65194000),
  Dd=astNorm(297.8501921+445267.1114034*T-.0018819*T2+T3/545868-T4/113065000),
  M=astNorm(357.5291092+35999.0502909*T-.0001536*T2+T3/24490000),
  Mp=astNorm(134.9633964+477198.8675055*T+.0087414*T2+T3/69699-T4/14712000),
  F=astNorm(93.272095+483202.0175233*T-.0036539*T2-T3/3526000+T4/863310000),
  A1=119.75+131.849*T,A2=53.09+479264.29*T,A3=313.45+481266.484*T,E=1-.002516*T-.0000074*T2;
 let sl=0,sr=0,sb=0;
 const LR=fast?AST_MOON_LR_FAST:AST_MOON_LR,LB=fast?AST_MOON_B_FAST:AST_MOON_B;
 for(const[d,m,mp,f,l,r]of LR){const a=(d*Dd+m*M+mp*Mp+f*F)*D,k=m?Math.abs(m)==2?E*E:E:1;sl+=l*k*Math.sin(a);sr+=r*k*Math.cos(a)}
 for(const[d,m,mp,f,b]of LB){const k=m?Math.abs(m)==2?E*E:E:1;sb+=b*k*Math.sin((d*Dd+m*M+mp*Mp+f*F)*D)}
 sl+=3958*Math.sin(A1*D)+1962*Math.sin((Lp-F)*D)+318*Math.sin(A2*D);
 sb+=-2235*Math.sin(Lp*D)+382*Math.sin(A3*D)+175*Math.sin((A1-F)*D)+175*Math.sin((A1+F)*D)+127*Math.sin((Lp-Mp)*D)-115*Math.sin((Lp+Mp)*D);
 return{lon:astNorm(Lp+sl/1e6),lat:sb/1e6,dist:385000.56+sr/1000,T};
}
const AST_MOON_LR_FAST=AST_MOON_LR.slice(0,16),AST_MOON_B_FAST=AST_MOON_B.slice(0,10);
// Präzessionsmatrix J2000 → mittleres Äquinoktium des Datums (IAU 1976, Meeus Kap. 21)
const astPrecCache={t:NaN,m:null};
function astPrec(t){
 if(Math.abs(t-astPrecCache.t)<36e5)return astPrecCache.m;
 const T=astT(t),s=D/3600,z1=(2306.2181*T+.30188*T*T+.017998*T**3)*s,z2=(2306.2181*T+1.09468*T*T+.018203*T**3)*s,th=(2004.3109*T-.42665*T*T-.041833*T**3)*s;
 const a=Math.cos(z1),b=Math.sin(z1),c=Math.cos(z2),d=Math.sin(z2),e=Math.cos(th),f=Math.sin(th);
 // P = Rz(z) · Ry(−θ) · Rz(ζ)
 const m=[[c*e*a-d*b,-c*e*b-d*a,-c*f],[d*e*a+c*b,-d*e*b+c*a,-d*f],[f*a,-f*b,e]];
 astPrecCache.t=t;astPrecCache.m=m;return m;
}
const astMul=(m,v)=>[m[0][0]*v[0]+m[0][1]*v[1]+m[0][2]*v[2],m[1][0]*v[0]+m[1][1]*v[1]+m[1][2]*v[2],m[2][0]*v[0]+m[2][1]*v[1]+m[2][2]*v[2]];
const astMulT=(m,v)=>[m[0][0]*v[0]+m[1][0]*v[1]+m[2][0]*v[2],m[0][1]*v[0]+m[1][1]*v[1]+m[2][1]*v[2],m[0][2]*v[0]+m[1][2]*v[1]+m[2][2]*v[2]];
const astUnit=v=>{const n=Math.hypot(v[0],v[1],v[2])||1;return[v[0]/n,v[1]/n,v[2]/n]};
const astSep=(a,b)=>{const c=Math.max(-1,Math.min(1,a[0]*b[0]+a[1]*b[1]+a[2]*b[2]));return Math.acos(c)/D};
// Sonne als Einheitsvektor: Äquator des Datums bzw. J2000
function astSunEqDate(t){const s=astSun(t);return astEcl2Eq(s.lon,0,astObl(s.T))}
const astSunJ2000=t=>astMulT(astPrec(t),astSunEqDate(t));
// Beobachter als geozentrischer Vektor in Erdradien (Ellipsoid nach Meeus Kap. 11), Äquator des Datums
function astObserver(t,lat,lon){
 const u=Math.atan(.99664719*Math.tan(lat*D)),rs=.99664719*Math.sin(u),rc=Math.cos(u),th=(astGmst(t)+lon)*D;
 return[rc*Math.cos(th),rc*Math.sin(th),rs];
}
// Mond geozentrisch (km, Äquator des Datums)
function astMoonEqDate(t,fast=false){const m=astMoon(t,fast),v=astEcl2Eq(m.lon,m.lat,astObl(m.T));return[v[0]*m.dist,v[1]*m.dist,v[2]*m.dist]}
// Sonne geozentrisch (km, Äquator des Datums)
function astSunEqKm(t){const s=astSun(t),v=astEcl2Eq(s.lon,0,astObl(s.T)),r=s.r*AST_AU_KM;return[v[0]*r,v[1]*r,v[2]*r]}
// Mond vom Beobachter aus (topozentrisch): Richtung in J2000, Entfernung in km
function astMoonTopo(t,lat,lon){
 const m=astMoonEqDate(t),o=astObserver(t,lat,lon),v=[m[0]-o[0]*AST_RE,m[1]-o[1]*AST_RE,m[2]-o[2]*AST_RE],d=Math.hypot(...v);
 return{v:astMulT(astPrec(t),[v[0]/d,v[1]/d,v[2]/d]),dist:d,geo:astMulT(astPrec(t),astUnit(m)),geoDist:Math.hypot(...m)};
}
function astSunTopo(t,lat,lon){
 const s=astSunEqKm(t),o=astObserver(t,lat,lon),v=[s[0]-o[0]*AST_RE,s[1]-o[1]*AST_RE,s[2]-o[2]*AST_RE],d=Math.hypot(...v);
 return{v:astMulT(astPrec(t),[v[0]/d,v[1]/d,v[2]/d]),dist:d};
}
// Höhe über dem Horizont (Grad) für einen Vektor im Äquator des Datums
function astAltDate(v,t,lat,lon){const th=(astGmst(t)+lon)*D,p=lat*D;return Math.asin(Math.max(-1,Math.min(1,v[2]*Math.sin(p)+Math.cos(p)*(Math.cos(th)*v[0]+Math.sin(th)*v[1]))))/D}
const astAltJ2000=(v,t,lat,lon)=>astAltDate(astMul(astPrec(t),v),t,lat,lon);
// Überdeckte Fläche zweier Kreisscheiben (Radien r1 = Sonne, r2 = Mond, Mittelpunktsabstand d), Anteil an Scheibe 1
function astOverlap(r1,r2,d){
 if(d>=r1+r2)return 0;if(d<=Math.abs(r2-r1))return r2>=r1?1:(r2*r2)/(r1*r1);
 const a=Math.acos((d*d+r1*r1-r2*r2)/(2*d*r1)),b=Math.acos((d*d+r2*r2-r1*r1)/(2*d*r2));
 return(r1*r1*(a-Math.sin(2*a)/2)+r2*r2*(b-Math.sin(2*b)/2))/(Math.PI*r1*r1);
}
// Sonnenfinsternis vom Ort aus: Abstand, Radien (Grad), Größe und bedeckte Fläche
function astSolarLocal(t,lat,lon){
 const s=astSunTopo(t,lat,lon),m=astMoonTopo(t,lat,lon),rs=Math.asin(AST_RS/s.dist)/D,rm=Math.asin(AST_RM/m.dist)/D,sep=astSep(s.v,m.v);
 return{sep,rs,rm,mag:Math.max(0,(rs+rm-sep)/(2*rs)),obsc:astOverlap(rs,rm,sep),sunAlt:astAltJ2000(s.v,t,lat,lon),sun:s.v,moon:m.v};
}
/* Schattenachse Sonne → Mond (geozentrisch, Äquator des Datums, km).
   Liefert Abstand der Achse vom Erdmittelpunkt, Halbschatten- und Kernschattenradius auf der Grundebene. */
function astShadow(t){
 const S=astSunEqKm(t),M=astMoonEqDate(t),SM=[M[0]-S[0],M[1]-S[1],M[2]-S[2]],L=Math.hypot(...SM),d=[SM[0]/L,SM[1]/L,SM[2]/L];
 const s=-(M[0]*d[0]+M[1]*d[1]+M[2]*d[2]),F=[M[0]+s*d[0],M[1]+s*d[1],M[2]+s*d[2]],dist=Math.hypot(...F);
 const tf1=(AST_RS+AST_RM)/L,tf2=(AST_RS-AST_RM)/L;
 return{M,d,s,F,dist,tf1,tf2,L1:AST_RM+s*tf1,L2:AST_RM-s*tf2};
}
// Golden-Schnitt-Suche nach dem Minimum von f im Intervall [a,b] (Millisekunden)
function astMinimize(f,a,b,tol=2e3){
 const g=(Math.sqrt(5)-1)/2;let c=b-g*(b-a),d=a+g*(b-a),fc=f(c),fd=f(d);
 while(b-a>tol){if(fc<fd){b=d;d=c;fd=fc;c=b-g*(b-a);fc=f(c)}else{a=c;c=d;fc=fd;d=a+g*(b-a);fd=f(d)}}
 const t=(a+b)/2;return{t,v:f(t)};
}
// Nullstelle per Bisektion (f(a) und f(b) mit verschiedenen Vorzeichen)
function astRoot(f,a,b,tol=1e3){let fa=f(a);if(fa===0)return a;for(let i=0;i<60&&b-a>tol;i++){const m=(a+b)/2,fm=f(m);if(fm===0)return m;if((fm<0)===(fa<0)){a=m;fa=fm}else b=m}return(a+b)/2}
// Mondphasen: Elongation des Mondes von der Sonne (Grad, 0 = Neumond, 180 = Vollmond)
const astElong=t=>astNorm(astMoon(t).lon-astSun(t).lon);
// Nächster Zeitpunkt nach t0, an dem die Elongation den Wert target erreicht
function astNextPhase(t0,target){
 let t=t0+astNorm(target-astElong(t0))/12.190749*AST_DAY;
 for(let i=0;i<8;i++){const err=astWrap(astElong(t)-target);t-=err/12.190749*AST_DAY;if(Math.abs(err)<1e-5)break}
 return t<t0-6e4?astNextPhase(t0+2*AST_DAY,target):t;
}
/* Sonnenfinsternis um den Neumond tn: Typ, Gamma, Größe, Zeit und Ort der größten Finsternis.
   Typ: "total", "ringförmig", "hybrid", "partiell" oder null. */
function astSolarEclipse(tn){
 const g=astMinimize(t=>astShadow(t).dist,tn-8*36e5,tn+8*36e5,1e3),sh=astShadow(g.t),gamma=sh.dist/AST_RE;
 if(sh.dist>AST_RE+sh.L1)return null;
 const sign=sh.F[2]>=0?1:-1;let type,mag,ground;
 if(sh.dist<AST_RE){
  const sp=sh.s-Math.sqrt(AST_RE*AST_RE-sh.dist*sh.dist),l1=AST_RM+sp*sh.tf1,l2=AST_RM-sp*sh.tf2;
  type=l2>0?(sh.L2<0?"hybrid":"total"):"ringförmig";mag=l1/(l1-l2);
  ground=[sh.M[0]+sp*sh.d[0],sh.M[1]+sp*sh.d[1],sh.M[2]+sp*sh.d[2]];
 }else{
  mag=(sh.L1-(sh.dist-AST_RE))/(sh.L1-sh.L2);
  type=sh.dist<AST_RE+Math.abs(sh.L2)?(sh.L2>0?"total":"ringförmig"):"partiell";
  ground=[sh.F[0]/sh.dist*AST_RE,sh.F[1]/sh.dist*AST_RE,sh.F[2]/sh.dist*AST_RE];
 }
 // Ort der größten Finsternis (geografische Breite aus geozentrischer Breite, Ellipsoid)
 const lat=Math.atan(Math.tan(Math.asin(ground[2]/Math.hypot(...ground)))/.99330562)/D,lon=astWrap(Math.atan2(ground[1],ground[0])/D-astGmst(g.t));
 return{t:g.t,type,gamma:sign*gamma,mag,lat,lon};
}
// Örtlicher Verlauf einer Sonnenfinsternis: größte Phase mit Sonne über dem Horizont, Kontakte
function astSolarLocalCircumstances(tg,lat,lon){
 const f=t=>astSolarLocal(t,lat,lon);let best=null;
 for(let t=tg-4*36e5;t<=tg+4*36e5;t+=3*6e4){const r=f(t);if(r.mag>0&&(!best||r.mag>best.mag))best={t,...r}}
 if(!best)return null;
 const m=astMinimize(t=>f(t).sep,best.t-6*6e4,best.t+6*6e4,2e3),max={t:m.t,...f(m.t)};
 const edge=t=>{const r=f(t);return r.sep-(r.rs+r.rm)};
 const c1=astRoot(edge,max.t-4*36e5,max.t),c4=astRoot(edge,max.t,max.t+4*36e5);
 let c2=null,c3=null;if(max.sep<Math.abs(max.rm-max.rs)){const inner=t=>{const r=f(t);return r.sep-Math.abs(r.rm-r.rs)};c2=astRoot(inner,c1,max.t);c3=astRoot(inner,max.t,c4)}
 // Sichtbarkeit: größte Phase, während die Sonne über dem Horizont steht
 let vis=null;for(let t=c1;t<=c4;t+=2*6e4){const r=f(t);if(r.sunAlt>-.8&&(!vis||r.mag>vis.mag))vis={t,...r}}
 if(vis&&max.sunAlt>-.8&&max.mag>=vis.mag-1e-3)vis=max;
 return{max,c1,c2,c3,c4,visible:vis};
}
/* Mondfinsternis um den Vollmond tf (geozentrisch). Erdschatten nach der Regel von Danjon
   (Erdradius um 1/85 vergrößert). Liefert Typ, Größen, Kontakte. */
function astLunarGeom(t){
 const S=astSunEqKm(t),M=astMoonEqDate(t),sd=Math.hypot(...S),md=Math.hypot(...M),anti=[-S[0]/sd,-S[1]/sd,-S[2]/sd],mu=[M[0]/md,M[1]/md,M[2]/md];
 const pm=Math.asin(AST_RE/md)/D,ps=Math.asin(AST_RE/sd)/D,ss=Math.asin(AST_RS/sd)/D,sm=Math.asin(AST_RM/md)/D,k=1+1/85;
 return{d:astSep(anti,mu),ru:k*pm+ps-ss,rp:k*pm+ps+ss,sm,anti,mu};
}
function astLunarEclipse(tf){
 const g=astMinimize(t=>astLunarGeom(t).d,tf-8*36e5,tf+8*36e5,1e3),e=astLunarGeom(g.t);
 const pen=(e.rp+e.sm-e.d)/(2*e.sm),umb=(e.ru+e.sm-e.d)/(2*e.sm);
 if(pen<=0)return null;
 const type=umb>=1?"total":umb>0?"partiell":"halbschatten";
 const at=(r,sgn)=>{const h=t=>{const x=astLunarGeom(t);return x.d-r(x)};return sgn<0?astRoot(h,g.t-6*36e5,g.t):astRoot(h,g.t,g.t+6*36e5)};
 const p1=at(x=>x.rp+x.sm,-1),p4=at(x=>x.rp+x.sm,1);
 const u1=umb>0?at(x=>x.ru+x.sm,-1):null,u4=umb>0?at(x=>x.ru+x.sm,1):null;
 const u2=umb>=1?at(x=>x.ru-x.sm,-1):null,u3=umb>=1?at(x=>x.ru-x.sm,1):null;
 return{t:g.t,type,umb,pen,p1,p4,u1,u2,u3,u4};
}
// Jahreszeiten (Meeus Kap. 27): Index 0 = Frühlingspunkt (März), 1 = Juni, 2 = September, 3 = Dezember
const AST_SEASON_TERMS=[[485,324.96,1934.136],[203,337.23,32964.467],[199,342.08,20.186],[182,27.85,445267.112],[156,73.14,45036.886],[136,171.52,22518.443],[77,222.54,65928.934],[74,296.72,3034.906],[70,243.58,9037.513],[58,119.81,33718.147],[52,297.17,150.678],[50,21.02,2281.226],[45,247.54,29929.562],[44,325.15,31555.956],[29,60.93,4443.417],[18,155.12,67555.328],[17,288.79,4562.452],[16,198.04,62894.029],[14,199.76,31436.921],[12,95.39,14577.848],[12,287.11,31931.756],[12,320.81,34777.259],[9,227.73,1222.114],[8,15.45,16859.074]];
const AST_SEASON_POLY=[[2451623.80984,365242.37404,.05169,-.00411,-.00057],[2451716.56767,365241.62603,.00325,.00888,-.0003],[2451810.21715,365242.01767,-.11575,.00337,.00078],[2451900.05952,365242.74049,-.06223,-.00823,.00032]];
function astSeason(year,i){
 const Y=(year-2000)/1000,p=AST_SEASON_POLY[i],jde0=p[0]+p[1]*Y+p[2]*Y*Y+p[3]*Y**3+p[4]*Y**4,T=(jde0-2451545)/36525,W=(35999.373*T-2.47)*D,dl=1+.0334*Math.cos(W)+.0007*Math.cos(2*W);
 let S=0;for(const[a,b,c]of AST_SEASON_TERMS)S+=a*Math.cos((b+c*T)*D);
 const jde=jde0+.00001*S/dl,tt=(jde-2440587.5)*AST_DAY;return tt-astDeltaT(tt)*1000;
}

/* Quelle: sternkarte/fakten/01-helle-sterne.js */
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

/* Quelle: schwarze-loecher/fakten/objekte.js */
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

/* Quelle: quasare/fakten/objekte.js */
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

/* Quelle: sternkarte/fakten/exoplaneten-quellen.js */
// NASA Exoplanet Archive, TAP pscomppars, Stand 18.12.2026. Feldreferenzen über *_reflink.
const EXOPLANET_QUELLEN = {
  "Proxima d": {
    "n": "Proxima Cen d",
    "host": "Proxima Cen",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/Proxima%20Cen",
    "fields": {
      "a": [
        0.02881,
        "https://ui.adsabs.harvard.edu/abs/2025A&A...700A..11M/abstract",
        "Suárez Mascareño et al. 2025"
      ],
      "p": [
        5.12338,
        "https://ui.adsabs.harvard.edu/abs/2025A&A...700A..11M/abstract",
        "Suárez Mascareño et al. 2025"
      ],
      "e": [
        0.0,
        "https://ui.adsabs.harvard.edu/abs/2025A&A...700A..11M/abstract",
        "Suárez Mascareño et al. 2025"
      ],
      "r": [
        0.692,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ],
      "m": [
        0.26,
        "https://ui.adsabs.harvard.edu/abs/2025A&A...700A..11M/abstract",
        "Suárez Mascareño et al. 2025"
      ]
    },
    "mp": "Msini"
  },
  "Proxima b": {
    "n": "Proxima Cen b",
    "host": "Proxima Cen",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/Proxima%20Cen",
    "fields": {
      "a": [
        0.04848,
        "https://ui.adsabs.harvard.edu/abs/2025A&A...700A..11M/abstract",
        "Suárez Mascareño et al. 2025"
      ],
      "p": [
        11.18465,
        "https://ui.adsabs.harvard.edu/abs/2025A&A...700A..11M/abstract",
        "Suárez Mascareño et al. 2025"
      ],
      "e": [
        0.0,
        "https://ui.adsabs.harvard.edu/abs/2025A&A...700A..11M/abstract",
        "Suárez Mascareño et al. 2025"
      ],
      "r": [
        1.02,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ],
      "m": [
        1.055,
        "https://ui.adsabs.harvard.edu/abs/2025A&A...700A..11M/abstract",
        "Suárez Mascareño et al. 2025"
      ]
    },
    "mp": "Msini"
  },
  "Epsilon Eridani b (Ægir)": {
    "n": "eps Eri b",
    "host": "eps Eri",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/eps%20Eri",
    "fields": {
      "a": [
        3.53,
        "https://ui.adsabs.harvard.edu/abs/2025AJ....170..301T/abstract",
        "Thompson et al. 2025"
      ],
      "p": [
        2680.0,
        "https://ui.adsabs.harvard.edu/abs/2025AJ....170..301T/abstract",
        "Thompson et al. 2025"
      ],
      "e": [
        0.06,
        "https://ui.adsabs.harvard.edu/abs/2025AJ....170..301T/abstract",
        "Thompson et al. 2025"
      ],
      "r": [
        13.8,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ],
      "m": [
        317.828407,
        "https://ui.adsabs.harvard.edu/abs/2025AJ....170..301T/abstract",
        "Thompson et al. 2025"
      ]
    },
    "mp": "Mass"
  },
  "51 Pegasi b (Dimidium)": {
    "n": "51 Peg b",
    "host": "51 Peg",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/51%20Peg",
    "fields": {
      "a": [
        0.052,
        "https://ui.adsabs.harvard.edu/abs/2026A&A...710A.345C/abstract",
        "Cont et al. 2026"
      ],
      "p": [
        4.2307966,
        "https://ui.adsabs.harvard.edu/abs/2026A&A...710A.345C/abstract",
        "Cont et al. 2026"
      ],
      "e": [
        0.0063,
        "https://ui.adsabs.harvard.edu/abs/2026A&A...710A.345C/abstract",
        "Cont et al. 2026"
      ],
      "r": [
        14.1,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ],
      "m": [
        193.87532827,
        "https://ui.adsabs.harvard.edu/abs/2026A&A...710A.345C/abstract",
        "Cont et al. 2026"
      ]
    },
    "mp": "Mass"
  },
  "TRAPPIST-1 b": {
    "n": "TRAPPIST-1 b",
    "host": "TRAPPIST-1",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/TRAPPIST-1",
    "fields": {
      "a": [
        0.01154,
        "https://ui.adsabs.harvard.edu/abs/2021PSJ.....2....1A/abstract",
        "Agol et al. 2021"
      ],
      "p": [
        1.510826,
        "https://ui.adsabs.harvard.edu/abs/2021PSJ.....2....1A/abstract",
        "Agol et al. 2021"
      ],
      "e": [
        0.00622,
        "https://ui.adsabs.harvard.edu/abs/2018A&A...613A..68G/abstract",
        "Grimm et al. 2018"
      ],
      "r": [
        1.116,
        "https://ui.adsabs.harvard.edu/abs/2021PSJ.....2....1A/abstract",
        "Agol et al. 2021"
      ],
      "m": [
        1.374,
        "https://ui.adsabs.harvard.edu/abs/2021PSJ.....2....1A/abstract",
        "Agol et al. 2021"
      ]
    },
    "mp": "Mass"
  },
  "TRAPPIST-1 c": {
    "n": "TRAPPIST-1 c",
    "host": "TRAPPIST-1",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/TRAPPIST-1",
    "fields": {
      "a": [
        0.0158,
        "https://ui.adsabs.harvard.edu/abs/2021PSJ.....2....1A/abstract",
        "Agol et al. 2021"
      ],
      "p": [
        2.421937,
        "https://ui.adsabs.harvard.edu/abs/2021PSJ.....2....1A/abstract",
        "Agol et al. 2021"
      ],
      "e": [
        0.00654,
        "https://ui.adsabs.harvard.edu/abs/2018A&A...613A..68G/abstract",
        "Grimm et al. 2018"
      ],
      "r": [
        1.097,
        "https://ui.adsabs.harvard.edu/abs/2021PSJ.....2....1A/abstract",
        "Agol et al. 2021"
      ],
      "m": [
        1.308,
        "https://ui.adsabs.harvard.edu/abs/2021PSJ.....2....1A/abstract",
        "Agol et al. 2021"
      ]
    },
    "mp": "Mass"
  },
  "TRAPPIST-1 d": {
    "n": "TRAPPIST-1 d",
    "host": "TRAPPIST-1",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/TRAPPIST-1",
    "fields": {
      "a": [
        0.02227,
        "https://ui.adsabs.harvard.edu/abs/2021PSJ.....2....1A/abstract",
        "Agol et al. 2021"
      ],
      "p": [
        4.049219,
        "https://ui.adsabs.harvard.edu/abs/2021PSJ.....2....1A/abstract",
        "Agol et al. 2021"
      ],
      "e": [
        0.00837,
        "https://ui.adsabs.harvard.edu/abs/2018A&A...613A..68G/abstract",
        "Grimm et al. 2018"
      ],
      "r": [
        0.788,
        "https://ui.adsabs.harvard.edu/abs/2021PSJ.....2....1A/abstract",
        "Agol et al. 2021"
      ],
      "m": [
        0.388,
        "https://ui.adsabs.harvard.edu/abs/2021PSJ.....2....1A/abstract",
        "Agol et al. 2021"
      ]
    },
    "mp": "Mass"
  },
  "TRAPPIST-1 e": {
    "n": "TRAPPIST-1 e",
    "host": "TRAPPIST-1",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/TRAPPIST-1",
    "fields": {
      "a": [
        0.02925,
        "https://ui.adsabs.harvard.edu/abs/2021PSJ.....2....1A/abstract",
        "Agol et al. 2021"
      ],
      "p": [
        6.101013,
        "https://ui.adsabs.harvard.edu/abs/2021PSJ.....2....1A/abstract",
        "Agol et al. 2021"
      ],
      "e": [
        0.0051,
        "https://ui.adsabs.harvard.edu/abs/2018A&A...613A..68G/abstract",
        "Grimm et al. 2018"
      ],
      "r": [
        0.92,
        "https://ui.adsabs.harvard.edu/abs/2021PSJ.....2....1A/abstract",
        "Agol et al. 2021"
      ],
      "m": [
        0.692,
        "https://ui.adsabs.harvard.edu/abs/2021PSJ.....2....1A/abstract",
        "Agol et al. 2021"
      ]
    },
    "mp": "Mass"
  },
  "TRAPPIST-1 f": {
    "n": "TRAPPIST-1 f",
    "host": "TRAPPIST-1",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/TRAPPIST-1",
    "fields": {
      "a": [
        0.03849,
        "https://ui.adsabs.harvard.edu/abs/2021PSJ.....2....1A/abstract",
        "Agol et al. 2021"
      ],
      "p": [
        9.20754,
        "https://ui.adsabs.harvard.edu/abs/2021PSJ.....2....1A/abstract",
        "Agol et al. 2021"
      ],
      "e": [
        0.01007,
        "https://ui.adsabs.harvard.edu/abs/2018A&A...613A..68G/abstract",
        "Grimm et al. 2018"
      ],
      "r": [
        1.045,
        "https://ui.adsabs.harvard.edu/abs/2021PSJ.....2....1A/abstract",
        "Agol et al. 2021"
      ],
      "m": [
        1.039,
        "https://ui.adsabs.harvard.edu/abs/2021PSJ.....2....1A/abstract",
        "Agol et al. 2021"
      ]
    },
    "mp": "Mass"
  },
  "TRAPPIST-1 g": {
    "n": "TRAPPIST-1 g",
    "host": "TRAPPIST-1",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/TRAPPIST-1",
    "fields": {
      "a": [
        0.04683,
        "https://ui.adsabs.harvard.edu/abs/2021PSJ.....2....1A/abstract",
        "Agol et al. 2021"
      ],
      "p": [
        12.352446,
        "https://ui.adsabs.harvard.edu/abs/2021PSJ.....2....1A/abstract",
        "Agol et al. 2021"
      ],
      "e": [
        0.00208,
        "https://ui.adsabs.harvard.edu/abs/2018A&A...613A..68G/abstract",
        "Grimm et al. 2018"
      ],
      "r": [
        1.129,
        "https://ui.adsabs.harvard.edu/abs/2021PSJ.....2....1A/abstract",
        "Agol et al. 2021"
      ],
      "m": [
        1.321,
        "https://ui.adsabs.harvard.edu/abs/2021PSJ.....2....1A/abstract",
        "Agol et al. 2021"
      ]
    },
    "mp": "Mass"
  },
  "TRAPPIST-1 h": {
    "n": "TRAPPIST-1 h",
    "host": "TRAPPIST-1",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/TRAPPIST-1",
    "fields": {
      "a": [
        0.06189,
        "https://ui.adsabs.harvard.edu/abs/2021PSJ.....2....1A/abstract",
        "Agol et al. 2021"
      ],
      "p": [
        18.772866,
        "https://ui.adsabs.harvard.edu/abs/2021PSJ.....2....1A/abstract",
        "Agol et al. 2021"
      ],
      "e": [
        0.00567,
        "https://ui.adsabs.harvard.edu/abs/2018A&A...613A..68G/abstract",
        "Grimm et al. 2018"
      ],
      "r": [
        0.755,
        "https://ui.adsabs.harvard.edu/abs/2021PSJ.....2....1A/abstract",
        "Agol et al. 2021"
      ],
      "m": [
        0.326,
        "https://ui.adsabs.harvard.edu/abs/2021PSJ.....2....1A/abstract",
        "Agol et al. 2021"
      ]
    },
    "mp": "Mass"
  },
  "HR 8799 e": {
    "n": "HR 8799 e",
    "host": "HR 8799",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/HR%208799",
    "fields": {
      "a": [
        16.4,
        "https://ui.adsabs.harvard.edu/abs/2019A&A...623L..11G/abstract",
        "Gravity Collaboration et al. 2019"
      ],
      "p": [
        20815.6,
        "https://ui.adsabs.harvard.edu/abs/2016A&A...587A..57Z/abstract",
        "Zurlo et al. 2016"
      ],
      "e": [
        0.15,
        "https://ui.adsabs.harvard.edu/abs/2019A&A...623L..11G/abstract",
        "Gravity Collaboration et al. 2019"
      ],
      "r": [
        13.11453,
        "https://ui.adsabs.harvard.edu/abs/2019A&A...623L..11G/abstract",
        "Gravity Collaboration et al. 2019"
      ],
      "m": [
        3178.3,
        "https://ui.adsabs.harvard.edu/abs/2019A&A...623L..11G/abstract",
        "Gravity Collaboration et al. 2019"
      ]
    },
    "mp": "Mass"
  },
  "HR 8799 d": {
    "n": "HR 8799 d",
    "host": "HR 8799",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/HR%208799",
    "fields": {
      "a": [
        24.0,
        "https://ui.adsabs.harvard.edu/abs/2008Sci...322.1348M/abstract",
        "Marois et al. 2008"
      ],
      "p": [
        37000.0,
        "https://ui.adsabs.harvard.edu/abs/2008Sci...322.1348M/abstract",
        "Marois et al. 2008"
      ],
      "e": [
        0.6,
        "https://ui.adsabs.harvard.edu/abs/2016AJ....152...28K/abstract",
        "Konopacky et al. 2016"
      ],
      "r": [
        13.0,
        "https://ui.adsabs.harvard.edu/abs/2008Sci...322.1348M/abstract",
        "Marois et al. 2008"
      ],
      "m": [
        3000.0,
        "https://ui.adsabs.harvard.edu/abs/2008Sci...322.1348M/abstract",
        "Marois et al. 2008"
      ]
    },
    "mp": "Mass"
  },
  "HR 8799 c": {
    "n": "HR 8799 c",
    "host": "HR 8799",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/HR%208799",
    "fields": {
      "a": [
        38.0,
        "https://ui.adsabs.harvard.edu/abs/2008Sci...322.1348M/abstract",
        "Marois et al. 2008"
      ],
      "p": [
        69000.0,
        "https://ui.adsabs.harvard.edu/abs/2008Sci...322.1348M/abstract",
        "Marois et al. 2008"
      ],
      "e": [
        0.5,
        "https://ui.adsabs.harvard.edu/abs/2016AJ....152...28K/abstract",
        "Konopacky et al. 2016"
      ],
      "r": [
        13.0,
        "https://ui.adsabs.harvard.edu/abs/2008Sci...322.1348M/abstract",
        "Marois et al. 2008"
      ],
      "m": [
        3000.0,
        "https://ui.adsabs.harvard.edu/abs/2008Sci...322.1348M/abstract",
        "Marois et al. 2008"
      ]
    },
    "mp": "Mass"
  },
  "HR 8799 b": {
    "n": "HR 8799 b",
    "host": "HR 8799",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/HR%208799",
    "fields": {
      "a": [
        68.0,
        "https://ui.adsabs.harvard.edu/abs/2008Sci...322.1348M/abstract",
        "Marois et al. 2008"
      ],
      "p": [
        170000.0,
        "https://ui.adsabs.harvard.edu/abs/2008Sci...322.1348M/abstract",
        "Marois et al. 2008"
      ],
      "r": [
        13.0,
        "https://ui.adsabs.harvard.edu/abs/2008Sci...322.1348M/abstract",
        "Marois et al. 2008"
      ],
      "m": [
        2000.0,
        "https://ui.adsabs.harvard.edu/abs/2008Sci...322.1348M/abstract",
        "Marois et al. 2008"
      ]
    },
    "mp": "Mass"
  },
  "55 Cancri e (Janssen)": {
    "n": "55 Cnc e",
    "host": "55 Cnc",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/55%20Cnc",
    "fields": {
      "a": [
        0.01544,
        "https://ui.adsabs.harvard.edu/abs/2018A&A...619A...1B/abstract",
        "Bourrier et al. 2018"
      ],
      "p": [
        0.7365474,
        "https://ui.adsabs.harvard.edu/abs/2018A&A...619A...1B/abstract",
        "Bourrier et al. 2018"
      ],
      "e": [
        0.05,
        "https://ui.adsabs.harvard.edu/abs/2018A&A...619A...1B/abstract",
        "Bourrier et al. 2018"
      ],
      "r": [
        1.875,
        "https://ui.adsabs.harvard.edu/abs/2018A&A...619A...1B/abstract",
        "Bourrier et al. 2018"
      ],
      "m": [
        7.99,
        "https://ui.adsabs.harvard.edu/abs/2018A&A...619A...1B/abstract",
        "Bourrier et al. 2018"
      ]
    },
    "mp": "Mass"
  },
  "55 Cancri b": {
    "n": "55 Cnc b",
    "host": "55 Cnc",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/55%20Cnc",
    "fields": {
      "a": [
        0.118,
        "https://ui.adsabs.harvard.edu/abs/2026A&A...705A.190M/abstract",
        "Moutou et al. 2026"
      ],
      "p": [
        14.651552,
        "https://ui.adsabs.harvard.edu/abs/2026A&A...705A.190M/abstract",
        "Moutou et al. 2026"
      ],
      "e": [
        0.0029,
        "https://ui.adsabs.harvard.edu/abs/2026A&A...705A.190M/abstract",
        "Moutou et al. 2026"
      ],
      "r": [
        13.9,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ],
      "m": [
        263.9785,
        "https://ui.adsabs.harvard.edu/abs/2015MNRAS.446.1493B/abstract",
        "Baluev 2015"
      ]
    },
    "mp": "Mass"
  },
  "55 Cancri c": {
    "n": "55 Cnc c",
    "host": "55 Cnc",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/55%20Cnc",
    "fields": {
      "a": [
        0.247,
        "https://ui.adsabs.harvard.edu/abs/2026A&A...705A.190M/abstract",
        "Moutou et al. 2026"
      ],
      "p": [
        44.3936,
        "https://ui.adsabs.harvard.edu/abs/2026A&A...705A.190M/abstract",
        "Moutou et al. 2026"
      ],
      "e": [
        0.088,
        "https://ui.adsabs.harvard.edu/abs/2026A&A...705A.190M/abstract",
        "Moutou et al. 2026"
      ],
      "r": [
        8.51,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ],
      "m": [
        54.4738,
        "https://ui.adsabs.harvard.edu/abs/2015MNRAS.446.1493B/abstract",
        "Baluev 2015"
      ]
    },
    "mp": "Mass"
  },
  "55 Cancri f": {
    "n": "55 Cnc f",
    "host": "55 Cnc",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/55%20Cnc",
    "fields": {
      "a": [
        0.802,
        "https://ui.adsabs.harvard.edu/abs/2026A&A...705A.190M/abstract",
        "Moutou et al. 2026"
      ],
      "p": [
        260.58,
        "https://ui.adsabs.harvard.edu/abs/2026A&A...705A.190M/abstract",
        "Moutou et al. 2026"
      ],
      "e": [
        0.063,
        "https://ui.adsabs.harvard.edu/abs/2026A&A...705A.190M/abstract",
        "Moutou et al. 2026"
      ],
      "r": [
        7.59,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ],
      "m": [
        44.812,
        "https://ui.adsabs.harvard.edu/abs/2015MNRAS.446.1493B/abstract",
        "Baluev 2015"
      ]
    },
    "mp": "Mass"
  },
  "55 Cancri d": {
    "n": "55 Cnc d",
    "host": "55 Cnc",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/55%20Cnc",
    "fields": {
      "a": [
        5.6,
        "https://ui.adsabs.harvard.edu/abs/2026A&A...705A.190M/abstract",
        "Moutou et al. 2026"
      ],
      "p": [
        4799.0,
        "https://ui.adsabs.harvard.edu/abs/2026A&A...705A.190M/abstract",
        "Moutou et al. 2026"
      ],
      "e": [
        0.0913,
        "https://ui.adsabs.harvard.edu/abs/2026A&A...705A.190M/abstract",
        "Moutou et al. 2026"
      ],
      "r": [
        13.0,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ],
      "m": [
        1232.493,
        "https://ui.adsabs.harvard.edu/abs/2015MNRAS.446.1493B/abstract",
        "Baluev 2015"
      ]
    },
    "mp": "Mass"
  },
  "Beta Pictoris c": {
    "n": "bet Pic c",
    "host": "bet Pic",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/bet%20Pic",
    "fields": {
      "a": [
        2.7,
        "https://ui.adsabs.harvard.edu/abs/2026ApJ..1006L..10S/abstract",
        "Sutlieff et al. 2026"
      ],
      "p": [
        1202.0,
        "https://ui.adsabs.harvard.edu/abs/2026ApJ..1006L..10S/abstract",
        "Sutlieff et al. 2026"
      ],
      "e": [
        0.307,
        "https://ui.adsabs.harvard.edu/abs/2026ApJ..1006L..10S/abstract",
        "Sutlieff et al. 2026"
      ],
      "r": [
        12.5,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ],
      "m": [
        2765.1071409,
        "https://ui.adsabs.harvard.edu/abs/2026ApJ..1006L..10S/abstract",
        "Sutlieff et al. 2026"
      ]
    },
    "mp": "Mass"
  },
  "Beta Pictoris b": {
    "n": "bet Pic b",
    "host": "bet Pic",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/bet%20Pic",
    "fields": {
      "a": [
        10.07,
        "https://ui.adsabs.harvard.edu/abs/2026ApJ..1006L..10S/abstract",
        "Sutlieff et al. 2026"
      ],
      "p": [
        8682.0,
        "https://ui.adsabs.harvard.edu/abs/2026ApJ..1006L..10S/abstract",
        "Sutlieff et al. 2026"
      ],
      "e": [
        0.105,
        "https://ui.adsabs.harvard.edu/abs/2026ApJ..1006L..10S/abstract",
        "Sutlieff et al. 2026"
      ],
      "r": [
        18.49485,
        "https://ui.adsabs.harvard.edu/abs/2013ApJ...776...15C/abstract",
        "Currie et al. 2013"
      ],
      "m": [
        2765.1071409,
        "https://ui.adsabs.harvard.edu/abs/2026ApJ..1006L..10S/abstract",
        "Sutlieff et al. 2026"
      ]
    },
    "mp": "Mass"
  },
  "Kepler-186 b": {
    "n": "Kepler-186 b",
    "host": "Kepler-186",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/Kepler-186",
    "fields": {
      "a": [
        0.0343,
        "https://ui.adsabs.harvard.edu/abs/2014Sci...344..277Q/abstract",
        "Quintana et al. 2014"
      ],
      "p": [
        3.8867907,
        "https://ui.adsabs.harvard.edu/abs/2014Sci...344..277Q/abstract",
        "Quintana et al. 2014"
      ],
      "e": [
        0.0,
        "https://exoplanetarchive.ipac.caltech.edu/docs/Kepler_KOI_docs.html",
        "Q1-Q17 DR25 KOI Table"
      ],
      "r": [
        1.07,
        "https://ui.adsabs.harvard.edu/abs/2014Sci...344..277Q/abstract",
        "Quintana et al. 2014"
      ],
      "m": [
        1.24,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ]
    },
    "mp": "M-R relationship"
  },
  "Kepler-186 c": {
    "n": "Kepler-186 c",
    "host": "Kepler-186",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/Kepler-186",
    "fields": {
      "a": [
        0.0451,
        "https://ui.adsabs.harvard.edu/abs/2014Sci...344..277Q/abstract",
        "Quintana et al. 2014"
      ],
      "p": [
        7.267302,
        "https://ui.adsabs.harvard.edu/abs/2014Sci...344..277Q/abstract",
        "Quintana et al. 2014"
      ],
      "e": [
        0.0,
        "https://exoplanetarchive.ipac.caltech.edu/docs/Kepler_KOI_docs.html",
        "Q1-Q17 DR25 KOI Table"
      ],
      "r": [
        1.25,
        "https://ui.adsabs.harvard.edu/abs/2014Sci...344..277Q/abstract",
        "Quintana et al. 2014"
      ],
      "m": [
        2.1,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ]
    },
    "mp": "M-R relationship"
  },
  "Kepler-186 d": {
    "n": "Kepler-186 d",
    "host": "Kepler-186",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/Kepler-186",
    "fields": {
      "a": [
        0.0781,
        "https://ui.adsabs.harvard.edu/abs/2014Sci...344..277Q/abstract",
        "Quintana et al. 2014"
      ],
      "p": [
        13.342996,
        "https://ui.adsabs.harvard.edu/abs/2014Sci...344..277Q/abstract",
        "Quintana et al. 2014"
      ],
      "e": [
        0.0,
        "https://exoplanetarchive.ipac.caltech.edu/docs/Kepler_KOI_docs.html",
        "Q1-Q17 DR25 KOI Table"
      ],
      "r": [
        1.4,
        "https://ui.adsabs.harvard.edu/abs/2014Sci...344..277Q/abstract",
        "Quintana et al. 2014"
      ],
      "m": [
        2.54,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ]
    },
    "mp": "M-R relationship"
  },
  "Kepler-186 e": {
    "n": "Kepler-186 e",
    "host": "Kepler-186",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/Kepler-186",
    "fields": {
      "a": [
        0.11,
        "https://ui.adsabs.harvard.edu/abs/2014Sci...344..277Q/abstract",
        "Quintana et al. 2014"
      ],
      "p": [
        22.407704,
        "https://ui.adsabs.harvard.edu/abs/2014Sci...344..277Q/abstract",
        "Quintana et al. 2014"
      ],
      "e": [
        0.0,
        "https://exoplanetarchive.ipac.caltech.edu/docs/Kepler_KOI_docs.html",
        "Q1-Q17 DR25 KOI Table"
      ],
      "r": [
        1.27,
        "https://ui.adsabs.harvard.edu/abs/2014Sci...344..277Q/abstract",
        "Quintana et al. 2014"
      ],
      "m": [
        2.15,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ]
    },
    "mp": "M-R relationship"
  },
  "Kepler-186 f": {
    "n": "Kepler-186 f",
    "host": "Kepler-186",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/Kepler-186",
    "fields": {
      "a": [
        0.432,
        "https://ui.adsabs.harvard.edu/abs/2015ApJ...800...99T/abstract",
        "Torres et al. 2015"
      ],
      "p": [
        129.9441,
        "https://ui.adsabs.harvard.edu/abs/2015ApJ...800...99T/abstract",
        "Torres et al. 2015"
      ],
      "e": [
        0.04,
        "https://ui.adsabs.harvard.edu/abs/2015ApJ...800...99T/abstract",
        "Torres et al. 2015"
      ],
      "r": [
        1.17,
        "https://ui.adsabs.harvard.edu/abs/2015ApJ...800...99T/abstract",
        "Torres et al. 2015"
      ],
      "m": [
        1.71,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ]
    },
    "mp": "M-R relationship"
  },
  "Kepler-452 b": {
    "n": "Kepler-452 b",
    "host": "Kepler-452",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/Kepler-452",
    "fields": {
      "a": [
        1.046,
        "https://ui.adsabs.harvard.edu/abs/2015AJ....150...56J/abstract",
        "Jenkins et al. 2015"
      ],
      "p": [
        384.843,
        "https://ui.adsabs.harvard.edu/abs/2015AJ....150...56J/abstract",
        "Jenkins et al. 2015"
      ],
      "e": [
        0.0,
        "https://exoplanetarchive.ipac.caltech.edu/docs/Kepler_KOI_docs.html",
        "Q1-Q17 DR25 KOI Table"
      ],
      "r": [
        1.63,
        "https://ui.adsabs.harvard.edu/abs/2015AJ....150...56J/abstract",
        "Jenkins et al. 2015"
      ],
      "m": [
        3.29,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ]
    },
    "mp": "M-R relationship"
  },
  "Kepler-22 b": {
    "n": "Kepler-22 b",
    "host": "Kepler-22",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/Kepler-22",
    "fields": {
      "a": [
        0.812,
        "https://ui.adsabs.harvard.edu/abs/2023A&A...677A..33B/abstract",
        "Bonomo et al. 2023"
      ],
      "p": [
        289.863876,
        "https://ui.adsabs.harvard.edu/abs/2023A&A...677A..33B/abstract",
        "Bonomo et al. 2023"
      ],
      "e": [
        0.72,
        "https://ui.adsabs.harvard.edu/abs/2023A&A...677A..33B/abstract",
        "Bonomo et al. 2023"
      ],
      "r": [
        2.1,
        "https://ui.adsabs.harvard.edu/abs/2023A&A...677A..33B/abstract",
        "Bonomo et al. 2023"
      ],
      "m": [
        9.1,
        "https://ui.adsabs.harvard.edu/abs/2023A&A...677A..33B/abstract",
        "Bonomo et al. 2023"
      ]
    },
    "mp": "Mass"
  },
  "Kepler-16 (AB) b": {
    "n": "Kepler-16 b",
    "host": "Kepler-16",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/Kepler-16",
    "fields": {
      "a": [
        0.7048,
        "https://ui.adsabs.harvard.edu/abs/2011Sci...333.1602D/abstract",
        "Doyle et al. 2011"
      ],
      "p": [
        228.776,
        "https://ui.adsabs.harvard.edu/abs/2011Sci...333.1602D/abstract",
        "Doyle et al. 2011"
      ],
      "e": [
        0.0069,
        "https://ui.adsabs.harvard.edu/abs/2011Sci...333.1602D/abstract",
        "Doyle et al. 2011"
      ],
      "r": [
        8.4493,
        "https://ui.adsabs.harvard.edu/abs/2011Sci...333.1602D/abstract",
        "Doyle et al. 2011"
      ],
      "m": [
        105.833,
        "https://ui.adsabs.harvard.edu/abs/2011Sci...333.1602D/abstract",
        "Doyle et al. 2011"
      ]
    },
    "mp": "Mass"
  },
  "Kepler-90 b": {
    "n": "KOI-351 b",
    "host": "KOI-351",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/KOI-351",
    "fields": {
      "a": [
        0.074,
        "https://ui.adsabs.harvard.edu/abs/2014ApJ...781...18C/abstract",
        "Cabrera et al. 2014"
      ],
      "p": [
        7.008151,
        "https://ui.adsabs.harvard.edu/abs/2014ApJ...781...18C/abstract",
        "Cabrera et al. 2014"
      ],
      "e": [
        0.0,
        "https://ui.adsabs.harvard.edu/abs/2024ApJS..270....8W/abstract",
        "Weiss et al. 2024"
      ],
      "r": [
        1.31,
        "https://ui.adsabs.harvard.edu/abs/2014ApJ...781...18C/abstract",
        "Cabrera et al. 2014"
      ],
      "m": [
        2.27,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ]
    },
    "mp": "M-R relationship"
  },
  "Kepler-90 c": {
    "n": "KOI-351 c",
    "host": "KOI-351",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/KOI-351",
    "fields": {
      "a": [
        0.089,
        "https://ui.adsabs.harvard.edu/abs/2014ApJ...781...18C/abstract",
        "Cabrera et al. 2014"
      ],
      "p": [
        8.719375,
        "https://ui.adsabs.harvard.edu/abs/2014ApJ...781...18C/abstract",
        "Cabrera et al. 2014"
      ],
      "e": [
        0.0,
        "https://ui.adsabs.harvard.edu/abs/2024ApJS..270....8W/abstract",
        "Weiss et al. 2024"
      ],
      "r": [
        1.19,
        "https://ui.adsabs.harvard.edu/abs/2014ApJ...781...18C/abstract",
        "Cabrera et al. 2014"
      ],
      "m": [
        1.81,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ]
    },
    "mp": "M-R relationship"
  },
  "Kepler-90 i": {
    "n": "Kepler-90 i",
    "host": "KOI-351",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/KOI-351",
    "fields": {
      "a": [
        0.1201380843,
        "https://ui.adsabs.harvard.edu/abs/2024ApJS..270....8W/abstract",
        "Weiss et al. 2024"
      ],
      "p": [
        14.44912,
        "https://ui.adsabs.harvard.edu/abs/2018AJ....155...94S/abstract",
        "Shallue & Vanderburg 2018"
      ],
      "e": [
        0.0,
        "https://ui.adsabs.harvard.edu/abs/2024ApJS..270....8W/abstract",
        "Weiss et al. 2024"
      ],
      "r": [
        1.32,
        "https://ui.adsabs.harvard.edu/abs/2018AJ....155...94S/abstract",
        "Shallue & Vanderburg 2018"
      ],
      "m": [
        2.3,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ]
    },
    "mp": "M-R relationship"
  },
  "Kepler-90 d": {
    "n": "KOI-351 d",
    "host": "KOI-351",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/KOI-351",
    "fields": {
      "a": [
        0.32,
        "https://ui.adsabs.harvard.edu/abs/2014ApJ...781...18C/abstract",
        "Cabrera et al. 2014"
      ],
      "p": [
        59.73667,
        "https://ui.adsabs.harvard.edu/abs/2014ApJ...781...18C/abstract",
        "Cabrera et al. 2014"
      ],
      "e": [
        0.0,
        "https://ui.adsabs.harvard.edu/abs/2024ApJS..270....8W/abstract",
        "Weiss et al. 2024"
      ],
      "r": [
        2.87,
        "https://ui.adsabs.harvard.edu/abs/2014ApJ...781...18C/abstract",
        "Cabrera et al. 2014"
      ],
      "m": [
        8.6,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ]
    },
    "mp": "M-R relationship"
  },
  "Kepler-90 e": {
    "n": "KOI-351 e",
    "host": "KOI-351",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/KOI-351",
    "fields": {
      "a": [
        0.42,
        "https://ui.adsabs.harvard.edu/abs/2014ApJ...781...18C/abstract",
        "Cabrera et al. 2014"
      ],
      "p": [
        91.93913,
        "https://ui.adsabs.harvard.edu/abs/2014ApJ...781...18C/abstract",
        "Cabrera et al. 2014"
      ],
      "e": [
        0.0,
        "https://ui.adsabs.harvard.edu/abs/2024ApJS..270....8W/abstract",
        "Weiss et al. 2024"
      ],
      "r": [
        2.66,
        "https://ui.adsabs.harvard.edu/abs/2014ApJ...781...18C/abstract",
        "Cabrera et al. 2014"
      ],
      "m": [
        7.56,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ]
    },
    "mp": "M-R relationship"
  },
  "Kepler-90 f": {
    "n": "KOI-351 f",
    "host": "KOI-351",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/KOI-351",
    "fields": {
      "a": [
        0.48,
        "https://ui.adsabs.harvard.edu/abs/2014ApJ...781...18C/abstract",
        "Cabrera et al. 2014"
      ],
      "p": [
        124.9144,
        "https://ui.adsabs.harvard.edu/abs/2014ApJ...781...18C/abstract",
        "Cabrera et al. 2014"
      ],
      "e": [
        0.0,
        "https://ui.adsabs.harvard.edu/abs/2024ApJS..270....8W/abstract",
        "Weiss et al. 2024"
      ],
      "r": [
        2.88,
        "https://ui.adsabs.harvard.edu/abs/2014ApJ...781...18C/abstract",
        "Cabrera et al. 2014"
      ],
      "m": [
        8.65,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ]
    },
    "mp": "M-R relationship"
  },
  "Kepler-90 g": {
    "n": "KOI-351 g",
    "host": "KOI-351",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/KOI-351",
    "fields": {
      "a": [
        0.71704,
        "https://ui.adsabs.harvard.edu/abs/2018AJ....156..264F/abstract",
        "Fulton & Petigura 2018"
      ],
      "p": [
        210.73514,
        "https://ui.adsabs.harvard.edu/abs/2025AJ....170..146S/abstract",
        "Shaw et al. 2025"
      ],
      "e": [
        0.0292,
        "https://ui.adsabs.harvard.edu/abs/2025AJ....170..146S/abstract",
        "Shaw et al. 2025"
      ],
      "r": [
        7.718,
        "https://ui.adsabs.harvard.edu/abs/2024ApJS..270....8W/abstract",
        "Weiss et al. 2024"
      ],
      "m": [
        15.0,
        "https://ui.adsabs.harvard.edu/abs/2025AJ....170..146S/abstract",
        "Shaw et al. 2025"
      ]
    },
    "mp": "Mass"
  },
  "Kepler-90 h": {
    "n": "KOI-351 h",
    "host": "KOI-351",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/KOI-351",
    "fields": {
      "a": [
        0.97062,
        "https://ui.adsabs.harvard.edu/abs/2018AJ....156..264F/abstract",
        "Fulton & Petigura 2018"
      ],
      "p": [
        331.60296,
        "https://ui.adsabs.harvard.edu/abs/2025AJ....170..146S/abstract",
        "Shaw et al. 2025"
      ],
      "e": [
        0.0276,
        "https://ui.adsabs.harvard.edu/abs/2025AJ....170..146S/abstract",
        "Shaw et al. 2025"
      ],
      "r": [
        11.252,
        "https://ui.adsabs.harvard.edu/abs/2024ApJS..270....8W/abstract",
        "Weiss et al. 2024"
      ],
      "m": [
        203.0,
        "https://ui.adsabs.harvard.edu/abs/2025AJ....170..146S/abstract",
        "Shaw et al. 2025"
      ]
    },
    "mp": "Mass"
  },
  "Kepler-11 b": {
    "n": "Kepler-11 b",
    "host": "Kepler-11",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/Kepler-11",
    "fields": {
      "a": [
        0.091,
        "https://ui.adsabs.harvard.edu/abs/2013ApJ...770..131L/abstract",
        "Lissauer et al. 2013"
      ],
      "p": [
        10.3039,
        "https://ui.adsabs.harvard.edu/abs/2013ApJ...770..131L/abstract",
        "Lissauer et al. 2013"
      ],
      "e": [
        0.045,
        "https://ui.adsabs.harvard.edu/abs/2013ApJ...770..131L/abstract",
        "Lissauer et al. 2013"
      ],
      "r": [
        1.8,
        "https://ui.adsabs.harvard.edu/abs/2013ApJ...770..131L/abstract",
        "Lissauer et al. 2013"
      ],
      "m": [
        1.9,
        "https://ui.adsabs.harvard.edu/abs/2013ApJ...770..131L/abstract",
        "Lissauer et al. 2013"
      ]
    },
    "mp": "Mass"
  },
  "Kepler-11 c": {
    "n": "Kepler-11 c",
    "host": "Kepler-11",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/Kepler-11",
    "fields": {
      "a": [
        0.107,
        "https://ui.adsabs.harvard.edu/abs/2013ApJ...770..131L/abstract",
        "Lissauer et al. 2013"
      ],
      "p": [
        13.0241,
        "https://ui.adsabs.harvard.edu/abs/2013ApJ...770..131L/abstract",
        "Lissauer et al. 2013"
      ],
      "e": [
        0.026,
        "https://ui.adsabs.harvard.edu/abs/2013ApJ...770..131L/abstract",
        "Lissauer et al. 2013"
      ],
      "r": [
        2.87,
        "https://ui.adsabs.harvard.edu/abs/2013ApJ...770..131L/abstract",
        "Lissauer et al. 2013"
      ],
      "m": [
        2.9,
        "https://ui.adsabs.harvard.edu/abs/2013ApJ...770..131L/abstract",
        "Lissauer et al. 2013"
      ]
    },
    "mp": "Mass"
  },
  "Kepler-11 d": {
    "n": "Kepler-11 d",
    "host": "Kepler-11",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/Kepler-11",
    "fields": {
      "a": [
        0.155,
        "https://ui.adsabs.harvard.edu/abs/2013ApJ...770..131L/abstract",
        "Lissauer et al. 2013"
      ],
      "p": [
        22.6845,
        "https://ui.adsabs.harvard.edu/abs/2013ApJ...770..131L/abstract",
        "Lissauer et al. 2013"
      ],
      "e": [
        0.004,
        "https://ui.adsabs.harvard.edu/abs/2013ApJ...770..131L/abstract",
        "Lissauer et al. 2013"
      ],
      "r": [
        3.12,
        "https://ui.adsabs.harvard.edu/abs/2013ApJ...770..131L/abstract",
        "Lissauer et al. 2013"
      ],
      "m": [
        7.3,
        "https://ui.adsabs.harvard.edu/abs/2013ApJ...770..131L/abstract",
        "Lissauer et al. 2013"
      ]
    },
    "mp": "Mass"
  },
  "Kepler-11 e": {
    "n": "Kepler-11 e",
    "host": "Kepler-11",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/Kepler-11",
    "fields": {
      "a": [
        0.195,
        "https://ui.adsabs.harvard.edu/abs/2013ApJ...770..131L/abstract",
        "Lissauer et al. 2013"
      ],
      "p": [
        31.9996,
        "https://ui.adsabs.harvard.edu/abs/2013ApJ...770..131L/abstract",
        "Lissauer et al. 2013"
      ],
      "e": [
        0.012,
        "https://ui.adsabs.harvard.edu/abs/2013ApJ...770..131L/abstract",
        "Lissauer et al. 2013"
      ],
      "r": [
        4.19,
        "https://ui.adsabs.harvard.edu/abs/2013ApJ...770..131L/abstract",
        "Lissauer et al. 2013"
      ],
      "m": [
        8.0,
        "https://ui.adsabs.harvard.edu/abs/2013ApJ...770..131L/abstract",
        "Lissauer et al. 2013"
      ]
    },
    "mp": "Mass"
  },
  "Kepler-11 f": {
    "n": "Kepler-11 f",
    "host": "Kepler-11",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/Kepler-11",
    "fields": {
      "a": [
        0.25,
        "https://ui.adsabs.harvard.edu/abs/2013ApJ...770..131L/abstract",
        "Lissauer et al. 2013"
      ],
      "p": [
        46.6888,
        "https://ui.adsabs.harvard.edu/abs/2013ApJ...770..131L/abstract",
        "Lissauer et al. 2013"
      ],
      "e": [
        0.013,
        "https://ui.adsabs.harvard.edu/abs/2013ApJ...770..131L/abstract",
        "Lissauer et al. 2013"
      ],
      "r": [
        2.49,
        "https://ui.adsabs.harvard.edu/abs/2013ApJ...770..131L/abstract",
        "Lissauer et al. 2013"
      ],
      "m": [
        2.0,
        "https://ui.adsabs.harvard.edu/abs/2013ApJ...770..131L/abstract",
        "Lissauer et al. 2013"
      ]
    },
    "mp": "Mass"
  },
  "Kepler-11 g": {
    "n": "Kepler-11 g",
    "host": "Kepler-11",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/Kepler-11",
    "fields": {
      "a": [
        0.466,
        "https://ui.adsabs.harvard.edu/abs/2013ApJ...770..131L/abstract",
        "Lissauer et al. 2013"
      ],
      "p": [
        118.3807,
        "https://ui.adsabs.harvard.edu/abs/2013ApJ...770..131L/abstract",
        "Lissauer et al. 2013"
      ],
      "e": [
        0.15,
        "https://ui.adsabs.harvard.edu/abs/2013ApJ...770..131L/abstract",
        "Lissauer et al. 2013"
      ],
      "r": [
        3.33,
        "https://ui.adsabs.harvard.edu/abs/2013ApJ...770..131L/abstract",
        "Lissauer et al. 2013"
      ],
      "m": [
        25.0,
        "https://ui.adsabs.harvard.edu/abs/2013ApJ...770..131L/abstract",
        "Lissauer et al. 2013"
      ]
    },
    "mp": "Mass"
  },
  "Kepler-62 b": {
    "n": "Kepler-62 b",
    "host": "Kepler-62",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/Kepler-62",
    "fields": {
      "a": [
        0.0553,
        "https://ui.adsabs.harvard.edu/abs/2013Sci...340..587B/abstract",
        "Borucki et al. 2013"
      ],
      "p": [
        5.714932,
        "https://ui.adsabs.harvard.edu/abs/2013Sci...340..587B/abstract",
        "Borucki et al. 2013"
      ],
      "e": [
        0.0,
        "https://ui.adsabs.harvard.edu/abs/2024ApJS..270....8W/abstract",
        "Weiss et al. 2024"
      ],
      "r": [
        1.31,
        "https://ui.adsabs.harvard.edu/abs/2013Sci...340..587B/abstract",
        "Borucki et al. 2013"
      ],
      "m": [
        9.0,
        "https://ui.adsabs.harvard.edu/abs/2013Sci...340..587B/abstract",
        "Borucki et al. 2013"
      ]
    },
    "mp": "Mass"
  },
  "Kepler-62 c": {
    "n": "Kepler-62 c",
    "host": "Kepler-62",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/Kepler-62",
    "fields": {
      "a": [
        0.0929,
        "https://ui.adsabs.harvard.edu/abs/2013Sci...340..587B/abstract",
        "Borucki et al. 2013"
      ],
      "p": [
        12.4417,
        "https://ui.adsabs.harvard.edu/abs/2013Sci...340..587B/abstract",
        "Borucki et al. 2013"
      ],
      "e": [
        0.0,
        "https://ui.adsabs.harvard.edu/abs/2024ApJS..270....8W/abstract",
        "Weiss et al. 2024"
      ],
      "r": [
        0.54,
        "https://ui.adsabs.harvard.edu/abs/2013Sci...340..587B/abstract",
        "Borucki et al. 2013"
      ],
      "m": [
        4.0,
        "https://ui.adsabs.harvard.edu/abs/2013Sci...340..587B/abstract",
        "Borucki et al. 2013"
      ]
    },
    "mp": "Mass"
  },
  "Kepler-62 d": {
    "n": "Kepler-62 d",
    "host": "Kepler-62",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/Kepler-62",
    "fields": {
      "a": [
        0.12,
        "https://ui.adsabs.harvard.edu/abs/2013Sci...340..587B/abstract",
        "Borucki et al. 2013"
      ],
      "p": [
        18.16406,
        "https://ui.adsabs.harvard.edu/abs/2013Sci...340..587B/abstract",
        "Borucki et al. 2013"
      ],
      "e": [
        0.0,
        "https://ui.adsabs.harvard.edu/abs/2024ApJS..270....8W/abstract",
        "Weiss et al. 2024"
      ],
      "r": [
        1.95,
        "https://ui.adsabs.harvard.edu/abs/2013Sci...340..587B/abstract",
        "Borucki et al. 2013"
      ],
      "m": [
        14.0,
        "https://ui.adsabs.harvard.edu/abs/2013Sci...340..587B/abstract",
        "Borucki et al. 2013"
      ]
    },
    "mp": "Mass"
  },
  "Kepler-62 e": {
    "n": "Kepler-62 e",
    "host": "Kepler-62",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/Kepler-62",
    "fields": {
      "a": [
        0.427,
        "https://ui.adsabs.harvard.edu/abs/2013Sci...340..587B/abstract",
        "Borucki et al. 2013"
      ],
      "p": [
        122.3874,
        "https://ui.adsabs.harvard.edu/abs/2013Sci...340..587B/abstract",
        "Borucki et al. 2013"
      ],
      "e": [
        0.0,
        "https://ui.adsabs.harvard.edu/abs/2024ApJS..270....8W/abstract",
        "Weiss et al. 2024"
      ],
      "r": [
        1.61,
        "https://ui.adsabs.harvard.edu/abs/2013Sci...340..587B/abstract",
        "Borucki et al. 2013"
      ],
      "m": [
        36.0,
        "https://ui.adsabs.harvard.edu/abs/2013Sci...340..587B/abstract",
        "Borucki et al. 2013"
      ]
    },
    "mp": "Mass"
  },
  "Kepler-62 f": {
    "n": "Kepler-62 f",
    "host": "Kepler-62",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/Kepler-62",
    "fields": {
      "a": [
        0.718,
        "https://ui.adsabs.harvard.edu/abs/2013Sci...340..587B/abstract",
        "Borucki et al. 2013"
      ],
      "p": [
        267.291,
        "https://ui.adsabs.harvard.edu/abs/2013Sci...340..587B/abstract",
        "Borucki et al. 2013"
      ],
      "e": [
        0.0,
        "https://ui.adsabs.harvard.edu/abs/2024ApJS..270....8W/abstract",
        "Weiss et al. 2024"
      ],
      "r": [
        1.41,
        "https://ui.adsabs.harvard.edu/abs/2013Sci...340..587B/abstract",
        "Borucki et al. 2013"
      ],
      "m": [
        35.0,
        "https://ui.adsabs.harvard.edu/abs/2013Sci...340..587B/abstract",
        "Borucki et al. 2013"
      ]
    },
    "mp": "Mass"
  },
  "Kepler-442 b": {
    "n": "Kepler-442 b",
    "host": "Kepler-442",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/Kepler-442",
    "fields": {
      "a": [
        0.409,
        "https://ui.adsabs.harvard.edu/abs/2015ApJ...800...99T/abstract",
        "Torres et al. 2015"
      ],
      "p": [
        112.3053,
        "https://ui.adsabs.harvard.edu/abs/2015ApJ...800...99T/abstract",
        "Torres et al. 2015"
      ],
      "e": [
        0.04,
        "https://ui.adsabs.harvard.edu/abs/2015ApJ...800...99T/abstract",
        "Torres et al. 2015"
      ],
      "r": [
        1.34,
        "https://ui.adsabs.harvard.edu/abs/2015ApJ...800...99T/abstract",
        "Torres et al. 2015"
      ],
      "m": [
        2.36,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ]
    },
    "mp": "M-R relationship"
  },
  "Kepler-10 b": {
    "n": "Kepler-10 b",
    "host": "Kepler-10",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/Kepler-10",
    "fields": {
      "a": [
        0.01685,
        "https://ui.adsabs.harvard.edu/abs/2025A&A...696A.233B/abstract",
        "Bonomo et al. 2025"
      ],
      "p": [
        0.8374907,
        "https://ui.adsabs.harvard.edu/abs/2025A&A...696A.233B/abstract",
        "Bonomo et al. 2025"
      ],
      "e": [
        0.0,
        "https://ui.adsabs.harvard.edu/abs/2025A&A...696A.233B/abstract",
        "Bonomo et al. 2025"
      ],
      "r": [
        1.47,
        "https://ui.adsabs.harvard.edu/abs/2025A&A...696A.233B/abstract",
        "Bonomo et al. 2025"
      ],
      "m": [
        3.24,
        "https://ui.adsabs.harvard.edu/abs/2025A&A...696A.233B/abstract",
        "Bonomo et al. 2025"
      ]
    },
    "mp": "Mass"
  },
  "Kepler-10 c": {
    "n": "Kepler-10 c",
    "host": "Kepler-10",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/Kepler-10",
    "fields": {
      "a": [
        0.241,
        "https://ui.adsabs.harvard.edu/abs/2025A&A...696A.233B/abstract",
        "Bonomo et al. 2025"
      ],
      "p": [
        45.294301,
        "https://ui.adsabs.harvard.edu/abs/2025A&A...696A.233B/abstract",
        "Bonomo et al. 2025"
      ],
      "e": [
        0.136,
        "https://ui.adsabs.harvard.edu/abs/2025A&A...696A.233B/abstract",
        "Bonomo et al. 2025"
      ],
      "r": [
        2.355,
        "https://ui.adsabs.harvard.edu/abs/2025A&A...696A.233B/abstract",
        "Bonomo et al. 2025"
      ],
      "m": [
        11.29,
        "https://ui.adsabs.harvard.edu/abs/2025A&A...696A.233B/abstract",
        "Bonomo et al. 2025"
      ]
    },
    "mp": "Mass"
  },
  "Kepler-37 b": {
    "n": "Kepler-37 b",
    "host": "Kepler-37",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/Kepler-37",
    "fields": {
      "a": [
        0.1019,
        "https://ui.adsabs.harvard.edu/abs/2023A&A...677A..33B/abstract",
        "Bonomo et al. 2023"
      ],
      "p": [
        13.36702,
        "https://ui.adsabs.harvard.edu/abs/2023A&A...677A..33B/abstract",
        "Bonomo et al. 2023"
      ],
      "e": [
        0.098,
        "https://ui.adsabs.harvard.edu/abs/2023A&A...677A..33B/abstract",
        "Bonomo et al. 2023"
      ],
      "r": [
        0.3098,
        "https://ui.adsabs.harvard.edu/abs/2023A&A...677A..33B/abstract",
        "Bonomo et al. 2023"
      ],
      "m": [
        0.79,
        "https://ui.adsabs.harvard.edu/abs/2023A&A...677A..33B/abstract",
        "Bonomo et al. 2023"
      ]
    },
    "mp": "Mass"
  },
  "Kepler-37 c": {
    "n": "Kepler-37 c",
    "host": "Kepler-37",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/Kepler-37",
    "fields": {
      "a": [
        0.139,
        "https://ui.adsabs.harvard.edu/abs/2023A&A...677A..33B/abstract",
        "Bonomo et al. 2023"
      ],
      "p": [
        21.301848,
        "https://ui.adsabs.harvard.edu/abs/2023A&A...677A..33B/abstract",
        "Bonomo et al. 2023"
      ],
      "e": [
        0.099,
        "https://ui.adsabs.harvard.edu/abs/2023A&A...677A..33B/abstract",
        "Bonomo et al. 2023"
      ],
      "r": [
        0.755,
        "https://ui.adsabs.harvard.edu/abs/2023A&A...677A..33B/abstract",
        "Bonomo et al. 2023"
      ],
      "m": [
        1.3,
        "https://ui.adsabs.harvard.edu/abs/2023A&A...677A..33B/abstract",
        "Bonomo et al. 2023"
      ]
    },
    "mp": "Mass"
  },
  "Kepler-37 d": {
    "n": "Kepler-37 d",
    "host": "Kepler-37",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/Kepler-37",
    "fields": {
      "a": [
        0.2109,
        "https://ui.adsabs.harvard.edu/abs/2023A&A...677A..33B/abstract",
        "Bonomo et al. 2023"
      ],
      "p": [
        39.7922622,
        "https://ui.adsabs.harvard.edu/abs/2023A&A...677A..33B/abstract",
        "Bonomo et al. 2023"
      ],
      "e": [
        0.1,
        "https://ui.adsabs.harvard.edu/abs/2023A&A...677A..33B/abstract",
        "Bonomo et al. 2023"
      ],
      "r": [
        2.03,
        "https://ui.adsabs.harvard.edu/abs/2023A&A...677A..33B/abstract",
        "Bonomo et al. 2023"
      ],
      "m": [
        2.0,
        "https://ui.adsabs.harvard.edu/abs/2023A&A...677A..33B/abstract",
        "Bonomo et al. 2023"
      ]
    },
    "mp": "Mass"
  },
  "Kepler-37 e": {
    "n": "Kepler-37 e",
    "host": "Kepler-37",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/Kepler-37",
    "fields": {
      "a": [
        0.25,
        "https://ui.adsabs.harvard.edu/abs/2024ApJS..270....8W/abstract",
        "Weiss et al. 2024"
      ],
      "p": [
        51.196,
        "https://ui.adsabs.harvard.edu/abs/2014ApJ...787...80H/abstract",
        "Hadden et al. 2014"
      ],
      "e": [
        0.0,
        "https://ui.adsabs.harvard.edu/abs/2024ApJS..270....8W/abstract",
        "Weiss et al. 2024"
      ],
      "r": [
        0.37,
        "https://exoplanetarchive.ipac.caltech.edu/docs/Kepler_KOI_docs.html",
        "Q1-Q8 KOI Table"
      ],
      "m": [
        8.1,
        "https://ui.adsabs.harvard.edu/abs/2024ApJS..270....8W/abstract",
        "Weiss et al. 2024"
      ]
    },
    "mp": "Msini"
  },
  "Kepler-1649 b": {
    "n": "Kepler-1649 b",
    "host": "Kepler-1649",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/Kepler-1649",
    "fields": {
      "a": [
        0.0514,
        "https://ui.adsabs.harvard.edu/abs/2017AJ....153..162A/abstract",
        "Angelo et al. 2017"
      ],
      "p": [
        8.689099,
        "https://ui.adsabs.harvard.edu/abs/2020ApJ...893L..27V/abstract",
        "Vanderburg et al. 2020"
      ],
      "e": [
        0.0,
        "https://exoplanetarchive.ipac.caltech.edu/docs/Kepler_KOI_docs.html",
        "Q1-Q17 DR25 KOI Table"
      ],
      "r": [
        1.017,
        "https://ui.adsabs.harvard.edu/abs/2020ApJ...893L..27V/abstract",
        "Vanderburg et al. 2020"
      ],
      "m": [
        1.03,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ]
    },
    "mp": "M-R relationship"
  },
  "Kepler-1649 c": {
    "n": "Kepler-1649 c",
    "host": "Kepler-1649",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/Kepler-1649",
    "fields": {
      "a": [
        0.0649,
        "https://exoplanetarchive.ipac.caltech.edu/docs/Kepler_KOI_docs.html",
        "Q1-Q17 DR25 KOI Table"
      ],
      "p": [
        19.53527,
        "https://ui.adsabs.harvard.edu/abs/2020ApJ...893L..27V/abstract",
        "Vanderburg et al. 2020"
      ],
      "e": [
        0.0,
        "https://exoplanetarchive.ipac.caltech.edu/docs/Kepler_KOI_docs.html",
        "Q1-Q17 DR25 KOI Table"
      ],
      "r": [
        1.06,
        "https://ui.adsabs.harvard.edu/abs/2020ApJ...893L..27V/abstract",
        "Vanderburg et al. 2020"
      ],
      "m": [
        1.2,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ]
    },
    "mp": "M-R relationship"
  },
  "TOI-700 b": {
    "n": "TOI-700 b",
    "host": "TOI-700",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/TOI-700",
    "fields": {
      "a": [
        0.0678,
        "https://ui.adsabs.harvard.edu/abs/2026AJ....172..175P/abstract",
        "Pass et al. 2026"
      ],
      "p": [
        9.97722,
        "https://ui.adsabs.harvard.edu/abs/2026AJ....172..175P/abstract",
        "Pass et al. 2026"
      ],
      "e": [
        0.032,
        "https://ui.adsabs.harvard.edu/abs/2020AJ....160..116G/abstract",
        "Gilbert et al. 2020"
      ],
      "r": [
        0.963,
        "https://ui.adsabs.harvard.edu/abs/2026AJ....172..175P/abstract",
        "Pass et al. 2026"
      ],
      "m": [
        0.849,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ]
    },
    "mp": "M-R relationship"
  },
  "TOI-700 c": {
    "n": "TOI-700 c",
    "host": "TOI-700",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/TOI-700",
    "fields": {
      "a": [
        0.0931,
        "https://ui.adsabs.harvard.edu/abs/2026AJ....172..175P/abstract",
        "Pass et al. 2026"
      ],
      "p": [
        16.0511039,
        "https://ui.adsabs.harvard.edu/abs/2026AJ....172..175P/abstract",
        "Pass et al. 2026"
      ],
      "e": [
        0.033,
        "https://ui.adsabs.harvard.edu/abs/2020AJ....160..116G/abstract",
        "Gilbert et al. 2020"
      ],
      "r": [
        2.535,
        "https://ui.adsabs.harvard.edu/abs/2026AJ....172..175P/abstract",
        "Pass et al. 2026"
      ],
      "m": [
        6.96,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ]
    },
    "mp": "M-R relationship"
  },
  "TOI-700 d": {
    "n": "TOI-700 d",
    "host": "TOI-700",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/TOI-700",
    "fields": {
      "a": [
        0.1642,
        "https://ui.adsabs.harvard.edu/abs/2026AJ....172..175P/abstract",
        "Pass et al. 2026"
      ],
      "p": [
        37.423457,
        "https://ui.adsabs.harvard.edu/abs/2026AJ....172..175P/abstract",
        "Pass et al. 2026"
      ],
      "e": [
        0.042,
        "https://ui.adsabs.harvard.edu/abs/2023ApJ...944L..35G/abstract",
        "Gilbert et al. 2023"
      ],
      "r": [
        1.145,
        "https://ui.adsabs.harvard.edu/abs/2026AJ....172..175P/abstract",
        "Pass et al. 2026"
      ],
      "m": [
        1.58,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ]
    },
    "mp": "M-R relationship"
  },
  "LHS 1140 c": {
    "n": "LHS 1140 c",
    "host": "LHS 1140",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/LHS%201140",
    "fields": {
      "a": [
        0.027,
        "https://ui.adsabs.harvard.edu/abs/2024ApJ...960L...3C/abstract",
        "Cadieux et al. 2024"
      ],
      "p": [
        3.77794,
        "https://ui.adsabs.harvard.edu/abs/2024ApJ...960L...3C/abstract",
        "Cadieux et al. 2024"
      ],
      "e": [
        0.05,
        "https://ui.adsabs.harvard.edu/abs/2024ApJ...960L...3C/abstract",
        "Cadieux et al. 2024"
      ],
      "r": [
        1.272,
        "https://ui.adsabs.harvard.edu/abs/2024ApJ...960L...3C/abstract",
        "Cadieux et al. 2024"
      ],
      "m": [
        1.91,
        "https://ui.adsabs.harvard.edu/abs/2024ApJ...960L...3C/abstract",
        "Cadieux et al. 2024"
      ]
    },
    "mp": "Mass"
  },
  "LHS 1140 b": {
    "n": "LHS 1140 b",
    "host": "LHS 1140",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/LHS%201140",
    "fields": {
      "a": [
        0.0946,
        "https://ui.adsabs.harvard.edu/abs/2024ApJ...960L...3C/abstract",
        "Cadieux et al. 2024"
      ],
      "p": [
        24.73723,
        "https://ui.adsabs.harvard.edu/abs/2024ApJ...960L...3C/abstract",
        "Cadieux et al. 2024"
      ],
      "e": [
        0.043,
        "https://ui.adsabs.harvard.edu/abs/2024ApJ...960L...3C/abstract",
        "Cadieux et al. 2024"
      ],
      "r": [
        1.73,
        "https://ui.adsabs.harvard.edu/abs/2024ApJ...960L...3C/abstract",
        "Cadieux et al. 2024"
      ],
      "m": [
        5.6,
        "https://ui.adsabs.harvard.edu/abs/2024ApJ...960L...3C/abstract",
        "Cadieux et al. 2024"
      ]
    },
    "mp": "Mass"
  },
  "Gliese 581 e": {
    "n": "GJ 581 e",
    "host": "GJ 581",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/GJ%20581",
    "fields": {
      "a": [
        0.02799,
        "https://ui.adsabs.harvard.edu/abs/2024A&A...688A.112V/abstract",
        "von Stauffenberg et al. 2024"
      ],
      "p": [
        3.1481,
        "https://ui.adsabs.harvard.edu/abs/2024A&A...688A.112V/abstract",
        "von Stauffenberg et al. 2024"
      ],
      "e": [
        0.012,
        "https://ui.adsabs.harvard.edu/abs/2024A&A...688A.112V/abstract",
        "von Stauffenberg et al. 2024"
      ],
      "r": [
        1.38,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ],
      "m": [
        2.48,
        "https://ui.adsabs.harvard.edu/abs/2024A&A...688A.112V/abstract",
        "von Stauffenberg et al. 2024"
      ]
    },
    "mp": "Mass"
  },
  "Gliese 581 b": {
    "n": "GJ 581 b",
    "host": "GJ 581",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/GJ%20581",
    "fields": {
      "a": [
        0.0399,
        "https://ui.adsabs.harvard.edu/abs/2024A&A...688A.112V/abstract",
        "von Stauffenberg et al. 2024"
      ],
      "p": [
        5.3686,
        "https://ui.adsabs.harvard.edu/abs/2024A&A...688A.112V/abstract",
        "von Stauffenberg et al. 2024"
      ],
      "e": [
        0.0342,
        "https://ui.adsabs.harvard.edu/abs/2024A&A...688A.112V/abstract",
        "von Stauffenberg et al. 2024"
      ],
      "r": [
        4.79,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ],
      "m": [
        20.5,
        "https://ui.adsabs.harvard.edu/abs/2024A&A...688A.112V/abstract",
        "von Stauffenberg et al. 2024"
      ]
    },
    "mp": "Mass"
  },
  "Gliese 581 c": {
    "n": "GJ 581 c",
    "host": "GJ 581",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/GJ%20581",
    "fields": {
      "a": [
        0.0718,
        "https://ui.adsabs.harvard.edu/abs/2024A&A...688A.112V/abstract",
        "von Stauffenberg et al. 2024"
      ],
      "p": [
        12.9211,
        "https://ui.adsabs.harvard.edu/abs/2024A&A...688A.112V/abstract",
        "von Stauffenberg et al. 2024"
      ],
      "e": [
        0.032,
        "https://ui.adsabs.harvard.edu/abs/2024A&A...688A.112V/abstract",
        "von Stauffenberg et al. 2024"
      ],
      "r": [
        2.5,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ],
      "m": [
        6.81,
        "https://ui.adsabs.harvard.edu/abs/2024A&A...688A.112V/abstract",
        "von Stauffenberg et al. 2024"
      ]
    },
    "mp": "Mass"
  },
  "Gliese 667 C b": {
    "n": "GJ 667 C b",
    "host": "GJ 667 C",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/GJ%20667%20C",
    "fields": {
      "a": [
        0.050431,
        "https://ui.adsabs.harvard.edu/abs/2014ApJ...793L..24R/abstract",
        "Robertson & Mahadevan 2014"
      ],
      "p": [
        7.203,
        "https://ui.adsabs.harvard.edu/abs/2013A%26A...549A.109B/abstract",
        "Bonfils et al. 2013"
      ],
      "e": [
        0.2,
        "https://ui.adsabs.harvard.edu/abs/2013A%26A...549A.109B/abstract",
        "Bonfils et al. 2013"
      ],
      "r": [
        2.25,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ],
      "m": [
        5.68,
        "https://ui.adsabs.harvard.edu/abs/2012ApJ...751L..16A/abstract",
        "Anglada-Escudé et al. 2012"
      ]
    },
    "mp": "Msini"
  },
  "Gliese 667 C c": {
    "n": "GJ 667 C c",
    "host": "GJ 667 C",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/GJ%20667%20C",
    "fields": {
      "a": [
        0.125,
        "https://ui.adsabs.harvard.edu/abs/2013A%26A...556A.126A/abstract",
        "Anglada-Escude et al. 2013"
      ],
      "p": [
        28.14,
        "https://ui.adsabs.harvard.edu/abs/2013A%26A...556A.126A/abstract",
        "Anglada-Escude et al. 2013"
      ],
      "e": [
        0.02,
        "https://ui.adsabs.harvard.edu/abs/2013A%26A...556A.126A/abstract",
        "Anglada-Escude et al. 2013"
      ],
      "r": [
        1.77,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ],
      "m": [
        3.8,
        "https://ui.adsabs.harvard.edu/abs/2013A%26A...556A.126A/abstract",
        "Anglada-Escude et al. 2013"
      ]
    },
    "mp": "Msini"
  },
  "Gliese 876 d": {
    "n": "GJ 876 d",
    "host": "GJ 876",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/GJ%20876",
    "fields": {
      "a": [
        0.02080665,
        "https://ui.adsabs.harvard.edu/abs/2010ApJ...719..890R/abstract",
        "Rivera et al. 2010"
      ],
      "p": [
        1.93778,
        "https://ui.adsabs.harvard.edu/abs/2010ApJ...719..890R/abstract",
        "Rivera et al. 2010"
      ],
      "e": [
        0.207,
        "https://ui.adsabs.harvard.edu/abs/2010ApJ...719..890R/abstract",
        "Rivera et al. 2010"
      ],
      "r": [
        2.51,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ],
      "m": [
        6.83,
        "https://ui.adsabs.harvard.edu/abs/2010ApJ...719..890R/abstract",
        "Rivera et al. 2010"
      ]
    },
    "mp": "Mass"
  },
  "Gliese 876 c": {
    "n": "GJ 876 c",
    "host": "GJ 876",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/GJ%20876",
    "fields": {
      "a": [
        0.12959,
        "https://ui.adsabs.harvard.edu/abs/2010ApJ...719..890R/abstract",
        "Rivera et al. 2010"
      ],
      "p": [
        30.0881,
        "https://ui.adsabs.harvard.edu/abs/2010ApJ...719..890R/abstract",
        "Rivera et al. 2010"
      ],
      "e": [
        0.25591,
        "https://ui.adsabs.harvard.edu/abs/2010ApJ...719..890R/abstract",
        "Rivera et al. 2010"
      ],
      "r": [
        14.0,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ],
      "m": [
        226.9846,
        "https://ui.adsabs.harvard.edu/abs/2010ApJ...719..890R/abstract",
        "Rivera et al. 2010"
      ]
    },
    "mp": "Mass"
  },
  "Gliese 876 b": {
    "n": "GJ 876 b",
    "host": "GJ 876",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/GJ%20876",
    "fields": {
      "a": [
        0.208317,
        "https://ui.adsabs.harvard.edu/abs/2010ApJ...719..890R/abstract",
        "Rivera et al. 2010"
      ],
      "p": [
        61.1166,
        "https://ui.adsabs.harvard.edu/abs/2010ApJ...719..890R/abstract",
        "Rivera et al. 2010"
      ],
      "e": [
        0.0324,
        "https://ui.adsabs.harvard.edu/abs/2010ApJ...719..890R/abstract",
        "Rivera et al. 2010"
      ],
      "r": [
        13.3,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ],
      "m": [
        723.2235,
        "https://ui.adsabs.harvard.edu/abs/2010ApJ...719..890R/abstract",
        "Rivera et al. 2010"
      ]
    },
    "mp": "Mass"
  },
  "Gliese 876 e": {
    "n": "GJ 876 e",
    "host": "GJ 876",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/GJ%20876",
    "fields": {
      "a": [
        0.3343,
        "https://ui.adsabs.harvard.edu/abs/2010ApJ...719..890R/abstract",
        "Rivera et al. 2010"
      ],
      "p": [
        124.26,
        "https://ui.adsabs.harvard.edu/abs/2010ApJ...719..890R/abstract",
        "Rivera et al. 2010"
      ],
      "e": [
        0.055,
        "https://ui.adsabs.harvard.edu/abs/2010ApJ...719..890R/abstract",
        "Rivera et al. 2010"
      ],
      "r": [
        3.92,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ],
      "m": [
        14.6,
        "https://ui.adsabs.harvard.edu/abs/2010ApJ...719..890R/abstract",
        "Rivera et al. 2010"
      ]
    },
    "mp": "Mass"
  },
  "Ross 128 b": {
    "n": "Ross 128 b",
    "host": "Ross 128",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/Ross%20128",
    "fields": {
      "a": [
        0.0496,
        "https://ui.adsabs.harvard.edu/abs/2018A&A...613A..25B/abstract",
        "Bonfils et al. 2018"
      ],
      "p": [
        9.8658,
        "https://ui.adsabs.harvard.edu/abs/2018A&A...613A..25B/abstract",
        "Bonfils et al. 2018"
      ],
      "e": [
        0.116,
        "https://ui.adsabs.harvard.edu/abs/2018A&A...613A..25B/abstract",
        "Bonfils et al. 2018"
      ],
      "r": [
        1.11,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ],
      "m": [
        1.4,
        "https://ui.adsabs.harvard.edu/abs/2018A&A...613A..25B/abstract",
        "Bonfils et al. 2018"
      ]
    },
    "mp": "Msini"
  },
  "GAT 1370 b": {
    "n": "Teegarden's Star b",
    "host": "Teegarden's Star",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/Teegarden%27s%20Star",
    "fields": {
      "a": [
        0.0259,
        "https://ui.adsabs.harvard.edu/abs/2024A&A...684A.117D/abstract",
        "Dreizler et al. 2024"
      ],
      "p": [
        4.90634,
        "https://ui.adsabs.harvard.edu/abs/2024A&A...684A.117D/abstract",
        "Dreizler et al. 2024"
      ],
      "e": [
        0.03,
        "https://ui.adsabs.harvard.edu/abs/2024A&A...684A.117D/abstract",
        "Dreizler et al. 2024"
      ],
      "r": [
        1.05,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ],
      "m": [
        1.16,
        "https://ui.adsabs.harvard.edu/abs/2024A&A...684A.117D/abstract",
        "Dreizler et al. 2024"
      ]
    },
    "mp": "Msini"
  },
  "GAT 1370 c": {
    "n": "Teegarden's Star c",
    "host": "Teegarden's Star",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/Teegarden%27s%20Star",
    "fields": {
      "a": [
        0.0455,
        "https://ui.adsabs.harvard.edu/abs/2024A&A...684A.117D/abstract",
        "Dreizler et al. 2024"
      ],
      "p": [
        11.416,
        "https://ui.adsabs.harvard.edu/abs/2024A&A...684A.117D/abstract",
        "Dreizler et al. 2024"
      ],
      "e": [
        0.04,
        "https://ui.adsabs.harvard.edu/abs/2024A&A...684A.117D/abstract",
        "Dreizler et al. 2024"
      ],
      "r": [
        1.02,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ],
      "m": [
        1.05,
        "https://ui.adsabs.harvard.edu/abs/2024A&A...684A.117D/abstract",
        "Dreizler et al. 2024"
      ]
    },
    "mp": "Msini"
  },
  "HD 209458 b": {
    "n": "HD 209458 b",
    "host": "HD 209458",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/HD%20209458",
    "fields": {
      "a": [
        0.04707,
        "https://ui.adsabs.harvard.edu/abs/2017A&A...602A.107B/abstract",
        "Bonomo et al. 2017"
      ],
      "p": [
        3.52474859,
        "https://ui.adsabs.harvard.edu/abs/2017AJ....153..136S/abstract",
        "Stassun et al. 2017"
      ],
      "e": [
        0.0,
        "https://ui.adsabs.harvard.edu/abs/2017AJ....153..136S/abstract",
        "Stassun et al. 2017"
      ],
      "r": [
        15.58051,
        "https://ui.adsabs.harvard.edu/abs/2017AJ....153..136S/abstract",
        "Stassun et al. 2017"
      ],
      "m": [
        232.0159,
        "https://ui.adsabs.harvard.edu/abs/2017AJ....153..136S/abstract",
        "Stassun et al. 2017"
      ]
    },
    "mp": "Mass"
  },
  "HD 189733 b": {
    "n": "HD 189733 b",
    "host": "HD 189733",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/HD%20189733",
    "fields": {
      "a": [
        0.03126,
        "https://ui.adsabs.harvard.edu/abs/2021ApJS..255....8R/abstract",
        "Rosenthal et al. 2021"
      ],
      "p": [
        2.21857567,
        "https://ui.adsabs.harvard.edu/abs/2017AJ....153..136S/abstract",
        "Stassun et al. 2017"
      ],
      "e": [
        0.0,
        "https://ui.adsabs.harvard.edu/abs/2017AJ....153..136S/abstract",
        "Stassun et al. 2017"
      ],
      "r": [
        12.66617,
        "https://ui.adsabs.harvard.edu/abs/2017AJ....153..136S/abstract",
        "Stassun et al. 2017"
      ],
      "m": [
        359.1479,
        "https://ui.adsabs.harvard.edu/abs/2017AJ....153..136S/abstract",
        "Stassun et al. 2017"
      ]
    },
    "mp": "Mass"
  },
  "WASP-12 b": {
    "n": "WASP-12 b",
    "host": "WASP-12",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/WASP-12",
    "fields": {
      "a": [
        0.0234,
        "https://ui.adsabs.harvard.edu/abs/2024A&A...686A..84L/abstract",
        "Leonardi et al. 2024"
      ],
      "p": [
        1.091418901,
        "https://ui.adsabs.harvard.edu/abs/2024A&A...686A..84L/abstract",
        "Leonardi et al. 2024"
      ],
      "e": [
        0.0447,
        "https://ui.adsabs.harvard.edu/abs/2016MNRAS.459..789T/abstract",
        "Turner et al. 2016"
      ],
      "r": [
        22.02564708,
        "https://ui.adsabs.harvard.edu/abs/2024A&A...686A..84L/abstract",
        "Leonardi et al. 2024"
      ],
      "m": [
        467.2101,
        "https://ui.adsabs.harvard.edu/abs/2017AJ....153...78C/abstract",
        "Collins et al. 2017"
      ]
    },
    "mp": "Mass"
  },
  "WASP-17 b": {
    "n": "WASP-17 b",
    "host": "WASP-17",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/WASP-17",
    "fields": {
      "a": [
        0.0515,
        "https://ui.adsabs.harvard.edu/abs/2011MNRAS.416.2108A/abstract",
        "Anderson et al. 2011"
      ],
      "p": [
        3.73543,
        "https://ui.adsabs.harvard.edu/abs/2017AJ....153..136S/abstract",
        "Stassun et al. 2017"
      ],
      "e": [
        0.0,
        "https://ui.adsabs.harvard.edu/abs/2017AJ....153..136S/abstract",
        "Stassun et al. 2017"
      ],
      "r": [
        20.96083,
        "https://ui.adsabs.harvard.edu/abs/2017AJ....153..136S/abstract",
        "Stassun et al. 2017"
      ],
      "m": [
        247.9074,
        "https://ui.adsabs.harvard.edu/abs/2017AJ....153..136S/abstract",
        "Stassun et al. 2017"
      ]
    },
    "mp": "Mass"
  },
  "WASP-39 b": {
    "n": "WASP-39 b",
    "host": "WASP-39",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/WASP-39",
    "fields": {
      "a": [
        0.04828,
        "https://ui.adsabs.harvard.edu/abs/2018A&A...613A..41M/abstract",
        "Mancini et al. 2018"
      ],
      "p": [
        4.0552941,
        "https://ui.adsabs.harvard.edu/abs/2018A&A...613A..41M/abstract",
        "Mancini et al. 2018"
      ],
      "e": [
        0.0,
        "https://ui.adsabs.harvard.edu/abs/2024NatAs...8.1008C/abstract",
        "Carter et al. 2024"
      ],
      "r": [
        14.336311,
        "https://ui.adsabs.harvard.edu/abs/2018A&A...613A..41M/abstract",
        "Mancini et al. 2018"
      ],
      "m": [
        89.31023,
        "https://ui.adsabs.harvard.edu/abs/2018A&A...613A..41M/abstract",
        "Mancini et al. 2018"
      ]
    },
    "mp": "Mass"
  },
  "WASP-76 b": {
    "n": "WASP-76 b",
    "host": "WASP-76",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/WASP-76",
    "fields": {
      "a": [
        0.033,
        "https://ui.adsabs.harvard.edu/abs/2020Natur.580..597E/abstract",
        "Ehrenreich et al. 2020"
      ],
      "p": [
        1.80988198,
        "https://ui.adsabs.harvard.edu/abs/2020Natur.580..597E/abstract",
        "Ehrenreich et al. 2020"
      ],
      "e": [
        0.0,
        "https://ui.adsabs.harvard.edu/abs/2020Natur.580..597E/abstract",
        "Ehrenreich et al. 2020"
      ],
      "r": [
        20.78145022,
        "https://ui.adsabs.harvard.edu/abs/2020Natur.580..597E/abstract",
        "Ehrenreich et al. 2020"
      ],
      "m": [
        284.13859586,
        "https://ui.adsabs.harvard.edu/abs/2020Natur.580..597E/abstract",
        "Ehrenreich et al. 2020"
      ]
    },
    "mp": "Mass"
  },
  "51 Eri b": {
    "n": "51 Eri b",
    "host": "51 Eri",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/51%20Eri",
    "fields": {
      "a": [
        10.4,
        "https://ui.adsabs.harvard.edu/abs/2022MNRAS.509.4411D/abstract",
        "Dupuy et al. 2022"
      ],
      "p": [
        9100.0,
        "https://ui.adsabs.harvard.edu/abs/2022MNRAS.509.4411D/abstract",
        "Dupuy et al. 2022"
      ],
      "e": [
        0.57,
        "https://ui.adsabs.harvard.edu/abs/2022MNRAS.509.4411D/abstract",
        "Dupuy et al. 2022"
      ],
      "m": [
        3464.3296363,
        "https://ui.adsabs.harvard.edu/abs/2022MNRAS.509.4411D/abstract",
        "Dupuy et al. 2022"
      ]
    },
    "mp": "Mass"
  },
  "Ypsilon Andromedae b": {
    "n": "ups And b",
    "host": "ups And",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/ups%20And",
    "fields": {
      "a": [
        0.05922166,
        "https://ui.adsabs.harvard.edu/abs/2011A&A...525A..78C/abstract",
        "Curiel et al. 2011"
      ],
      "p": [
        4.617033,
        "https://ui.adsabs.harvard.edu/abs/2011A&A...525A..78C/abstract",
        "Curiel et al. 2011"
      ],
      "e": [
        0.0215,
        "https://ui.adsabs.harvard.edu/abs/2011A&A...525A..78C/abstract",
        "Curiel et al. 2011"
      ],
      "r": [
        14.0,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ],
      "m": [
        218.531,
        "https://ui.adsabs.harvard.edu/abs/2011A&A...525A..78C/abstract",
        "Curiel et al. 2011"
      ]
    },
    "mp": "Msini"
  },
  "Ypsilon Andromedae c": {
    "n": "ups And c",
    "host": "ups And",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/ups%20And",
    "fields": {
      "a": [
        0.827774,
        "https://ui.adsabs.harvard.edu/abs/2011A&A...525A..78C/abstract",
        "Curiel et al. 2011"
      ],
      "p": [
        241.258,
        "https://ui.adsabs.harvard.edu/abs/2011A&A...525A..78C/abstract",
        "Curiel et al. 2011"
      ],
      "e": [
        0.2596,
        "https://ui.adsabs.harvard.edu/abs/2011A&A...525A..78C/abstract",
        "Curiel et al. 2011"
      ],
      "r": [
        12.3,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ],
      "m": [
        4443.24112986,
        "https://ui.adsabs.harvard.edu/abs/2010ApJ...715.1203M/abstract",
        "McArthur et al. 2010"
      ]
    },
    "mp": "Mass"
  },
  "Ypsilon Andromedae d": {
    "n": "ups And d",
    "host": "ups And",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/ups%20And",
    "fields": {
      "a": [
        2.51329,
        "https://ui.adsabs.harvard.edu/abs/2011A&A...525A..78C/abstract",
        "Curiel et al. 2011"
      ],
      "p": [
        1276.46,
        "https://ui.adsabs.harvard.edu/abs/2011A&A...525A..78C/abstract",
        "Curiel et al. 2011"
      ],
      "e": [
        0.2987,
        "https://ui.adsabs.harvard.edu/abs/2011A&A...525A..78C/abstract",
        "Curiel et al. 2011"
      ],
      "r": [
        12.5,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ],
      "m": [
        3257.74117175,
        "https://ui.adsabs.harvard.edu/abs/2010ApJ...715.1203M/abstract",
        "McArthur et al. 2010"
      ]
    },
    "mp": "Mass"
  },
  "47 UMa b": {
    "n": "47 UMa b",
    "host": "47 UMa",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/47%20UMa",
    "fields": {
      "a": [
        2.1,
        "https://ui.adsabs.harvard.edu/abs/2010MNRAS.403..731G/abstract",
        "Gregory & Fischer 2010"
      ],
      "p": [
        1078.0,
        "https://ui.adsabs.harvard.edu/abs/2010MNRAS.403..731G/abstract",
        "Gregory & Fischer 2010"
      ],
      "e": [
        0.032,
        "https://ui.adsabs.harvard.edu/abs/2010MNRAS.403..731G/abstract",
        "Gregory & Fischer 2010"
      ],
      "r": [
        13.2,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ],
      "m": [
        804.08,
        "https://ui.adsabs.harvard.edu/abs/2010MNRAS.403..731G/abstract",
        "Gregory & Fischer 2010"
      ]
    },
    "mp": "Msini"
  },
  "47 UMa c": {
    "n": "47 UMa c",
    "host": "47 UMa",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/47%20UMa",
    "fields": {
      "a": [
        3.6,
        "https://ui.adsabs.harvard.edu/abs/2010MNRAS.403..731G/abstract",
        "Gregory & Fischer 2010"
      ],
      "p": [
        2391.0,
        "https://ui.adsabs.harvard.edu/abs/2010MNRAS.403..731G/abstract",
        "Gregory & Fischer 2010"
      ],
      "e": [
        0.098,
        "https://ui.adsabs.harvard.edu/abs/2010MNRAS.403..731G/abstract",
        "Gregory & Fischer 2010"
      ],
      "r": [
        14.2,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ],
      "m": [
        171.621,
        "https://ui.adsabs.harvard.edu/abs/2010MNRAS.403..731G/abstract",
        "Gregory & Fischer 2010"
      ]
    },
    "mp": "Msini"
  },
  "47 UMa d": {
    "n": "47 UMa d",
    "host": "47 UMa",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/47%20UMa",
    "fields": {
      "a": [
        11.6,
        "https://ui.adsabs.harvard.edu/abs/2010MNRAS.403..731G/abstract",
        "Gregory & Fischer 2010"
      ],
      "p": [
        14002.0,
        "https://ui.adsabs.harvard.edu/abs/2010MNRAS.403..731G/abstract",
        "Gregory & Fischer 2010"
      ],
      "e": [
        0.16,
        "https://ui.adsabs.harvard.edu/abs/2010MNRAS.403..731G/abstract",
        "Gregory & Fischer 2010"
      ],
      "r": [
        13.5,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ],
      "m": [
        521.22,
        "https://ui.adsabs.harvard.edu/abs/2010MNRAS.403..731G/abstract",
        "Gregory & Fischer 2010"
      ]
    },
    "mp": "Msini"
  },
  "Gliese 436 b": {
    "n": "GJ 436 b",
    "host": "GJ 436",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/GJ%20436",
    "fields": {
      "a": [
        0.0291,
        "https://ui.adsabs.harvard.edu/abs/2014AcA....64..323M/abstract",
        "Maciejewski et al. 2014"
      ],
      "p": [
        2.64388312,
        "https://ui.adsabs.harvard.edu/abs/2014AcA....64..323M/abstract",
        "Maciejewski et al. 2014"
      ],
      "e": [
        0.13827,
        "https://ui.adsabs.harvard.edu/abs/2014AcA....64..323M/abstract",
        "Maciejewski et al. 2014"
      ],
      "r": [
        4.17,
        "https://ui.adsabs.harvard.edu/abs/2014AcA....64..323M/abstract",
        "Maciejewski et al. 2014"
      ],
      "m": [
        22.1,
        "https://ui.adsabs.harvard.edu/abs/2014AcA....64..323M/abstract",
        "Maciejewski et al. 2014"
      ]
    },
    "mp": "Mass"
  },
  "Gliese 1214 b": {
    "n": "GJ 1214 b",
    "host": "GJ 1214",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/GJ%201214",
    "fields": {
      "a": [
        0.01505,
        "https://ui.adsabs.harvard.edu/abs/2024ApJ...963L..37M/abstract",
        "Mahajan et al. 2024"
      ],
      "p": [
        1.580404531,
        "https://ui.adsabs.harvard.edu/abs/2024ApJ...963L..37M/abstract",
        "Mahajan et al. 2024"
      ],
      "e": [
        0.0062,
        "https://ui.adsabs.harvard.edu/abs/2024ApJ...963L..37M/abstract",
        "Mahajan et al. 2024"
      ],
      "r": [
        2.733,
        "https://ui.adsabs.harvard.edu/abs/2024ApJ...963L..37M/abstract",
        "Mahajan et al. 2024"
      ],
      "m": [
        8.41,
        "https://ui.adsabs.harvard.edu/abs/2024ApJ...963L..37M/abstract",
        "Mahajan et al. 2024"
      ]
    },
    "mp": "Mass"
  },
  "K2-18 c": {
    "n": "K2-18 c",
    "host": "K2-18",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/K2-18",
    "fields": {
      "a": [
        0.06,
        "https://ui.adsabs.harvard.edu/abs/2017A&A...608A..35C/abstract",
        "Cloutier et al. 2017"
      ],
      "p": [
        8.962,
        "https://ui.adsabs.harvard.edu/abs/2017A&A...608A..35C/abstract",
        "Cloutier et al. 2017"
      ],
      "e": [
        0.47,
        "https://ui.adsabs.harvard.edu/abs/2017A&A...608A..35C/abstract",
        "Cloutier et al. 2017"
      ],
      "r": [
        2.65,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ],
      "m": [
        7.51,
        "https://ui.adsabs.harvard.edu/abs/2017A&A...608A..35C/abstract",
        "Cloutier et al. 2017"
      ]
    },
    "mp": "Msini"
  },
  "K2-18 b": {
    "n": "K2-18 b",
    "host": "K2-18",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/K2-18",
    "fields": {
      "a": [
        0.1429,
        "https://ui.adsabs.harvard.edu/abs/2018AJ....155..257S/abstract",
        "Sarkis et al. 2018"
      ],
      "p": [
        32.939623,
        "https://ui.adsabs.harvard.edu/abs/2018AJ....155..257S/abstract",
        "Sarkis et al. 2018"
      ],
      "e": [
        0.2,
        "https://ui.adsabs.harvard.edu/abs/2018AJ....155..257S/abstract",
        "Sarkis et al. 2018"
      ],
      "r": [
        2.37,
        "https://ui.adsabs.harvard.edu/abs/2018AJ....155..257S/abstract",
        "Sarkis et al. 2018"
      ],
      "m": [
        8.92,
        "https://ui.adsabs.harvard.edu/abs/2018AJ....155..257S/abstract",
        "Sarkis et al. 2018"
      ]
    },
    "mp": "Mass"
  },
  "PSR 1257+12 A": {
    "n": "PSR B1257+12 b",
    "host": "PSR B1257+12",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/PSR%20B1257%2B12",
    "fields": {
      "a": [
        0.19,
        "https://ui.adsabs.harvard.edu/abs/2003ApJ...591L.147K/abstract",
        "Konacki and Wolszczan 2003"
      ],
      "p": [
        25.262,
        "https://ui.adsabs.harvard.edu/abs/2003ApJ...591L.147K/abstract",
        "Konacki and Wolszczan 2003"
      ],
      "e": [
        0.0,
        "https://ui.adsabs.harvard.edu/abs/2003ApJ...591L.147K/abstract",
        "Konacki and Wolszczan 2003"
      ],
      "r": [
        0.338,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ],
      "m": [
        0.02,
        "https://ui.adsabs.harvard.edu/abs/2003ApJ...591L.147K/abstract",
        "Konacki and Wolszczan 2003"
      ]
    },
    "mp": "Mass"
  },
  "PSR 1257+12 B": {
    "n": "PSR B1257+12 c",
    "host": "PSR B1257+12",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/PSR%20B1257%2B12",
    "fields": {
      "a": [
        0.36,
        "https://ui.adsabs.harvard.edu/abs/2003ApJ...591L.147K/abstract",
        "Konacki and Wolszczan 2003"
      ],
      "p": [
        66.5419,
        "https://ui.adsabs.harvard.edu/abs/2003ApJ...591L.147K/abstract",
        "Konacki and Wolszczan 2003"
      ],
      "e": [
        0.0186,
        "https://ui.adsabs.harvard.edu/abs/2003ApJ...591L.147K/abstract",
        "Konacki and Wolszczan 2003"
      ],
      "r": [
        1.91,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ],
      "m": [
        4.3,
        "https://ui.adsabs.harvard.edu/abs/2003ApJ...591L.147K/abstract",
        "Konacki and Wolszczan 2003"
      ]
    },
    "mp": "Mass"
  },
  "PSR 1257+12 C": {
    "n": "PSR B1257+12 d",
    "host": "PSR B1257+12",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/PSR%20B1257%2B12",
    "fields": {
      "a": [
        0.46,
        "https://ui.adsabs.harvard.edu/abs/2003ApJ...591L.147K/abstract",
        "Konacki and Wolszczan 2003"
      ],
      "p": [
        98.2114,
        "https://ui.adsabs.harvard.edu/abs/2003ApJ...591L.147K/abstract",
        "Konacki and Wolszczan 2003"
      ],
      "e": [
        0.0264,
        "https://ui.adsabs.harvard.edu/abs/1994Sci...264..538W/abstract",
        "Wolszczan 1994"
      ],
      "r": [
        1.8,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ],
      "m": [
        3.9,
        "https://ui.adsabs.harvard.edu/abs/2003ApJ...591L.147K/abstract",
        "Konacki and Wolszczan 2003"
      ]
    },
    "mp": "Mass"
  },
  "HD 10180 c": {
    "n": "HD 10180 c",
    "host": "HD 10180",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/HD%2010180",
    "fields": {
      "a": [
        0.06412,
        "https://ui.adsabs.harvard.edu/abs/2014ApJ...792..111K/abstract",
        "Kane & Gelino 2014"
      ],
      "p": [
        5.75969,
        "https://ui.adsabs.harvard.edu/abs/2014ApJ...792..111K/abstract",
        "Kane & Gelino 2014"
      ],
      "e": [
        0.073,
        "https://ui.adsabs.harvard.edu/abs/2014ApJ...792..111K/abstract",
        "Kane & Gelino 2014"
      ],
      "m": [
        2741.58783878,
        "https://ui.adsabs.harvard.edu/abs/2021A&A...645A...7K/abstract",
        "Kiefer et al. 2021"
      ]
    },
    "mp": "Mass"
  },
  "HD 10180 d": {
    "n": "HD 10180 d",
    "host": "HD 10180",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/HD%2010180",
    "fields": {
      "a": [
        0.12859,
        "https://ui.adsabs.harvard.edu/abs/2014ApJ...792..111K/abstract",
        "Kane & Gelino 2014"
      ],
      "p": [
        16.357,
        "https://ui.adsabs.harvard.edu/abs/2014ApJ...792..111K/abstract",
        "Kane & Gelino 2014"
      ],
      "e": [
        0.131,
        "https://ui.adsabs.harvard.edu/abs/2014ApJ...792..111K/abstract",
        "Kane & Gelino 2014"
      ],
      "m": [
        3295.88058059,
        "https://ui.adsabs.harvard.edu/abs/2021A&A...645A...7K/abstract",
        "Kiefer et al. 2021"
      ]
    },
    "mp": "Mass"
  },
  "HD 10180 e": {
    "n": "HD 10180 e",
    "host": "HD 10180",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/HD%2010180",
    "fields": {
      "a": [
        0.2699,
        "https://ui.adsabs.harvard.edu/abs/2014ApJ...792..111K/abstract",
        "Kane & Gelino 2014"
      ],
      "p": [
        49.748,
        "https://ui.adsabs.harvard.edu/abs/2014ApJ...792..111K/abstract",
        "Kane & Gelino 2014"
      ],
      "e": [
        0.051,
        "https://ui.adsabs.harvard.edu/abs/2014ApJ...792..111K/abstract",
        "Kane & Gelino 2014"
      ],
      "r": [
        5.39,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ],
      "m": [
        25.1,
        "https://ui.adsabs.harvard.edu/abs/2011A%26A...528A.112L/abstract",
        "Lovis et al. 2011"
      ]
    },
    "mp": "Msin(i)/sin(i)"
  },
  "HD 10180 f": {
    "n": "HD 10180 f",
    "host": "HD 10180",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/HD%2010180",
    "fields": {
      "a": [
        0.4929,
        "https://ui.adsabs.harvard.edu/abs/2014ApJ...792..111K/abstract",
        "Kane & Gelino 2014"
      ],
      "p": [
        122.744,
        "https://ui.adsabs.harvard.edu/abs/2014ApJ...792..111K/abstract",
        "Kane & Gelino 2014"
      ],
      "e": [
        0.119,
        "https://ui.adsabs.harvard.edu/abs/2014ApJ...792..111K/abstract",
        "Kane & Gelino 2014"
      ],
      "r": [
        5.24,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ],
      "m": [
        23.9,
        "https://ui.adsabs.harvard.edu/abs/2011A%26A...528A.112L/abstract",
        "Lovis et al. 2011"
      ]
    },
    "mp": "Msin(i)/sin(i)"
  },
  "HD 10180 g": {
    "n": "HD 10180 g",
    "host": "HD 10180",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/HD%2010180",
    "fields": {
      "a": [
        1.427,
        "https://ui.adsabs.harvard.edu/abs/2014ApJ...792..111K/abstract",
        "Kane & Gelino 2014"
      ],
      "p": [
        604.67,
        "https://ui.adsabs.harvard.edu/abs/2014ApJ...792..111K/abstract",
        "Kane & Gelino 2014"
      ],
      "e": [
        0.263,
        "https://ui.adsabs.harvard.edu/abs/2014ApJ...792..111K/abstract",
        "Kane & Gelino 2014"
      ],
      "m": [
        3375.33768234,
        "https://ui.adsabs.harvard.edu/abs/2021A&A...645A...7K/abstract",
        "Kiefer et al. 2021"
      ]
    },
    "mp": "Mass"
  },
  "HD 10180 h": {
    "n": "HD 10180 h",
    "host": "HD 10180",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/HD%2010180",
    "fields": {
      "a": [
        3.381,
        "https://ui.adsabs.harvard.edu/abs/2014ApJ...792..111K/abstract",
        "Kane & Gelino 2014"
      ],
      "p": [
        2205.0,
        "https://ui.adsabs.harvard.edu/abs/2014ApJ...792..111K/abstract",
        "Kane & Gelino 2014"
      ],
      "e": [
        0.095,
        "https://ui.adsabs.harvard.edu/abs/2014ApJ...792..111K/abstract",
        "Kane & Gelino 2014"
      ],
      "r": [
        9.4,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ],
      "m": [
        64.4,
        "https://ui.adsabs.harvard.edu/abs/2011A%26A...528A.112L/abstract",
        "Lovis et al. 2011"
      ]
    },
    "mp": "Msin(i)/sin(i)"
  },
  "LTT 1445 A b": {
    "n": "LTT 1445 A b",
    "host": "LTT 1445 A",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/LTT%201445%20A",
    "fields": {
      "a": [
        0.0381,
        "https://ui.adsabs.harvard.edu/abs/2023AJ....166..171P/abstract",
        "Pass et al. 2023"
      ],
      "p": [
        5.3587635,
        "https://ui.adsabs.harvard.edu/abs/2023AJ....166..171P/abstract",
        "Pass et al. 2023"
      ],
      "e": [
        0.18,
        "https://ui.adsabs.harvard.edu/abs/2023A&A...673A..69L/abstract",
        "Lavie et al. 2023"
      ],
      "r": [
        1.34,
        "https://ui.adsabs.harvard.edu/abs/2023AJ....166..171P/abstract",
        "Pass et al. 2023"
      ],
      "m": [
        2.73,
        "https://ui.adsabs.harvard.edu/abs/2023AJ....166..171P/abstract",
        "Pass et al. 2023"
      ]
    },
    "mp": "Mass"
  },
  "LTT 1445 A c": {
    "n": "LTT 1445 A c",
    "host": "LTT 1445 A",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/LTT%201445%20A",
    "fields": {
      "a": [
        0.02661,
        "https://ui.adsabs.harvard.edu/abs/2022AJ....163..168W/abstract",
        "Winters et al. 2022"
      ],
      "p": [
        3.1239035,
        "https://ui.adsabs.harvard.edu/abs/2022AJ....163..168W/abstract",
        "Winters et al. 2022"
      ],
      "e": [
        0.223,
        "https://ui.adsabs.harvard.edu/abs/2022AJ....163..168W/abstract",
        "Winters et al. 2022"
      ],
      "r": [
        1.147,
        "https://ui.adsabs.harvard.edu/abs/2022AJ....163..168W/abstract",
        "Winters et al. 2022"
      ],
      "m": [
        1.54,
        "https://ui.adsabs.harvard.edu/abs/2022AJ....163..168W/abstract",
        "Winters et al. 2022"
      ]
    },
    "mp": "Mass"
  },
  "AU Mic b": {
    "n": "AU Mic b",
    "host": "AU Mic",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/AU%20Mic",
    "fields": {
      "a": [
        0.07,
        "https://ui.adsabs.harvard.edu/abs/2024A&A...689A.132M/abstract",
        "Mallorquín et al. 2024"
      ],
      "p": [
        8.463446,
        "https://ui.adsabs.harvard.edu/abs/2024A&A...689A.132M/abstract",
        "Mallorquín et al. 2024"
      ],
      "e": [
        0.07,
        "https://ui.adsabs.harvard.edu/abs/2024A&A...689A.132M/abstract",
        "Mallorquín et al. 2024"
      ],
      "r": [
        4.79,
        "https://ui.adsabs.harvard.edu/abs/2024A&A...689A.132M/abstract",
        "Mallorquín et al. 2024"
      ],
      "m": [
        8.99,
        "https://ui.adsabs.harvard.edu/abs/2024A&A...689A.132M/abstract",
        "Mallorquín et al. 2024"
      ]
    },
    "mp": "Mass"
  },
  "TOI-270 b": {
    "n": "TOI-270 b",
    "host": "TOI-270",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/TOI-270",
    "fields": {
      "a": [
        0.03197,
        "https://ui.adsabs.harvard.edu/abs/2021MNRAS.507.2154V/abstract",
        "Van Eylen et al. 2021"
      ],
      "p": [
        3.35992,
        "https://ui.adsabs.harvard.edu/abs/2022MNRAS.510.5464K/abstract",
        "Kaye et al. 2022"
      ],
      "e": [
        0.0167,
        "https://ui.adsabs.harvard.edu/abs/2022MNRAS.510.5464K/abstract",
        "Kaye et al. 2022"
      ],
      "r": [
        1.28,
        "https://ui.adsabs.harvard.edu/abs/2022MNRAS.510.5464K/abstract",
        "Kaye et al. 2022"
      ],
      "m": [
        1.48,
        "https://ui.adsabs.harvard.edu/abs/2022MNRAS.510.5464K/abstract",
        "Kaye et al. 2022"
      ]
    },
    "mp": "Mass"
  },
  "TOI-270 c": {
    "n": "TOI-270 c",
    "host": "TOI-270",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/TOI-270",
    "fields": {
      "a": [
        0.04526,
        "https://ui.adsabs.harvard.edu/abs/2021MNRAS.507.2154V/abstract",
        "Van Eylen et al. 2021"
      ],
      "p": [
        5.66051,
        "https://ui.adsabs.harvard.edu/abs/2022MNRAS.510.5464K/abstract",
        "Kaye et al. 2022"
      ],
      "e": [
        0.0044,
        "https://ui.adsabs.harvard.edu/abs/2022MNRAS.510.5464K/abstract",
        "Kaye et al. 2022"
      ],
      "r": [
        2.33,
        "https://ui.adsabs.harvard.edu/abs/2022MNRAS.510.5464K/abstract",
        "Kaye et al. 2022"
      ],
      "m": [
        6.2,
        "https://ui.adsabs.harvard.edu/abs/2022MNRAS.510.5464K/abstract",
        "Kaye et al. 2022"
      ]
    },
    "mp": "Mass"
  },
  "TOI-270 d": {
    "n": "TOI-270 d",
    "host": "TOI-270",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/TOI-270",
    "fields": {
      "a": [
        0.0721,
        "https://ui.adsabs.harvard.edu/abs/2021MNRAS.507.2154V/abstract",
        "Van Eylen et al. 2021"
      ],
      "p": [
        11.38194,
        "https://ui.adsabs.harvard.edu/abs/2022MNRAS.510.5464K/abstract",
        "Kaye et al. 2022"
      ],
      "e": [
        0.0066,
        "https://ui.adsabs.harvard.edu/abs/2022MNRAS.510.5464K/abstract",
        "Kaye et al. 2022"
      ],
      "r": [
        2.0,
        "https://ui.adsabs.harvard.edu/abs/2022MNRAS.510.5464K/abstract",
        "Kaye et al. 2022"
      ],
      "m": [
        4.2,
        "https://ui.adsabs.harvard.edu/abs/2022MNRAS.510.5464K/abstract",
        "Kaye et al. 2022"
      ]
    },
    "mp": "Mass"
  },
  "14 Her b": {
    "n": "14 Her b",
    "host": "14 Her",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/14%20Her",
    "fields": {
      "a": [
        2.839,
        "https://ui.adsabs.harvard.edu/abs/2025ApJ...988L..18B/abstract",
        "Bardalez Gagliuffi et al. 2025"
      ],
      "p": [
        1766.41,
        "https://ui.adsabs.harvard.edu/abs/2021ApJS..255....8R/abstract",
        "Rosenthal et al. 2021"
      ],
      "e": [
        0.3683,
        "https://ui.adsabs.harvard.edu/abs/2025ApJ...988L..18B/abstract",
        "Bardalez Gagliuffi et al. 2025"
      ],
      "r": [
        12.5,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ],
      "m": [
        2828.6728223,
        "https://ui.adsabs.harvard.edu/abs/2025ApJ...988L..18B/abstract",
        "Bardalez Gagliuffi et al. 2025"
      ]
    },
    "mp": "Mass"
  },
  "Wolf 1061 b": {
    "n": "Wolf 1061 b",
    "host": "Wolf 1061",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/Wolf%201061",
    "fields": {
      "a": [
        0.0375,
        "https://ui.adsabs.harvard.edu/abs/2017A&A...602A..88A/abstract",
        "Astudillo-Defru et al. 2017"
      ],
      "p": [
        4.8869,
        "https://ui.adsabs.harvard.edu/abs/2017A&A...602A..88A/abstract",
        "Astudillo-Defru et al. 2017"
      ],
      "e": [
        0.15,
        "https://ui.adsabs.harvard.edu/abs/2017A&A...602A..88A/abstract",
        "Astudillo-Defru et al. 2017"
      ],
      "r": [
        1.21,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ],
      "m": [
        1.91,
        "https://ui.adsabs.harvard.edu/abs/2017A&A...602A..88A/abstract",
        "Astudillo-Defru et al. 2017"
      ]
    },
    "mp": "Msini"
  },
  "Wolf 1061 c": {
    "n": "Wolf 1061 c",
    "host": "Wolf 1061",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/Wolf%201061",
    "fields": {
      "a": [
        0.089,
        "https://ui.adsabs.harvard.edu/abs/2017A&A...602A..88A/abstract",
        "Astudillo-Defru et al. 2017"
      ],
      "p": [
        17.8719,
        "https://ui.adsabs.harvard.edu/abs/2017A&A...602A..88A/abstract",
        "Astudillo-Defru et al. 2017"
      ],
      "e": [
        0.11,
        "https://ui.adsabs.harvard.edu/abs/2017A&A...602A..88A/abstract",
        "Astudillo-Defru et al. 2017"
      ],
      "r": [
        1.66,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ],
      "m": [
        3.41,
        "https://ui.adsabs.harvard.edu/abs/2017A&A...602A..88A/abstract",
        "Astudillo-Defru et al. 2017"
      ]
    },
    "mp": "Msini"
  },
  "Wolf 1061 d": {
    "n": "Wolf 1061 d",
    "host": "Wolf 1061",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/Wolf%201061",
    "fields": {
      "a": [
        0.47,
        "https://ui.adsabs.harvard.edu/abs/2017A&A...602A..88A/abstract",
        "Astudillo-Defru et al. 2017"
      ],
      "p": [
        217.21,
        "https://ui.adsabs.harvard.edu/abs/2017A&A...602A..88A/abstract",
        "Astudillo-Defru et al. 2017"
      ],
      "e": [
        0.55,
        "https://ui.adsabs.harvard.edu/abs/2017A&A...602A..88A/abstract",
        "Astudillo-Defru et al. 2017"
      ],
      "r": [
        2.69,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ],
      "m": [
        7.7,
        "https://ui.adsabs.harvard.edu/abs/2017A&A...602A..88A/abstract",
        "Astudillo-Defru et al. 2017"
      ]
    },
    "mp": "Msini"
  },
  "GJ 273 c": {
    "n": "GJ 273 c",
    "host": "GJ 273",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/GJ%20273",
    "fields": {
      "a": [
        0.036467,
        "https://ui.adsabs.harvard.edu/abs/2017A&A...602A..88A/abstract",
        "Astudillo-Defru et al. 2017"
      ],
      "p": [
        4.7234,
        "https://ui.adsabs.harvard.edu/abs/2017A&A...602A..88A/abstract",
        "Astudillo-Defru et al. 2017"
      ],
      "e": [
        0.17,
        "https://ui.adsabs.harvard.edu/abs/2017A&A...602A..88A/abstract",
        "Astudillo-Defru et al. 2017"
      ],
      "r": [
        1.06,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ],
      "m": [
        1.18,
        "https://ui.adsabs.harvard.edu/abs/2017A&A...602A..88A/abstract",
        "Astudillo-Defru et al. 2017"
      ]
    },
    "mp": "Msini"
  },
  "GJ 273 b": {
    "n": "GJ 273 b",
    "host": "GJ 273",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/GJ%20273",
    "fields": {
      "a": [
        0.091101,
        "https://ui.adsabs.harvard.edu/abs/2017A&A...602A..88A/abstract",
        "Astudillo-Defru et al. 2017"
      ],
      "p": [
        18.6498,
        "https://ui.adsabs.harvard.edu/abs/2017A&A...602A..88A/abstract",
        "Astudillo-Defru et al. 2017"
      ],
      "e": [
        0.1,
        "https://ui.adsabs.harvard.edu/abs/2017A&A...602A..88A/abstract",
        "Astudillo-Defru et al. 2017"
      ],
      "r": [
        1.51,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ],
      "m": [
        2.89,
        "https://ui.adsabs.harvard.edu/abs/2017A&A...602A..88A/abstract",
        "Astudillo-Defru et al. 2017"
      ]
    },
    "mp": "Msini"
  },
  "GJ 357 b": {
    "n": "GJ 357 b",
    "host": "GJ 357",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/GJ%20357",
    "fields": {
      "a": [
        0.036,
        "https://ui.adsabs.harvard.edu/abs/2023AJ....165..134O/abstract",
        "Oddo et al. 2023"
      ],
      "p": [
        3.9306,
        "https://ui.adsabs.harvard.edu/abs/2023AJ....165..134O/abstract",
        "Oddo et al. 2023"
      ],
      "r": [
        1.2,
        "https://ui.adsabs.harvard.edu/abs/2023AJ....165..134O/abstract",
        "Oddo et al. 2023"
      ],
      "m": [
        1.83,
        "https://ui.adsabs.harvard.edu/abs/2026A&A...709A.165W/abstract",
        "Weisserman et al. 2026"
      ]
    },
    "mp": "Mass"
  },
  "GJ 357 c": {
    "n": "GJ 357 c",
    "host": "GJ 357",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/GJ%20357",
    "fields": {
      "a": [
        0.061,
        "https://ui.adsabs.harvard.edu/abs/2019A&A...628A..39L/abstract",
        "Luque et al. 2019"
      ],
      "p": [
        9.1247,
        "https://ui.adsabs.harvard.edu/abs/2019A&A...628A..39L/abstract",
        "Luque et al. 2019"
      ],
      "r": [
        1.66,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ],
      "m": [
        3.4,
        "https://ui.adsabs.harvard.edu/abs/2019A&A...628A..39L/abstract",
        "Luque et al. 2019"
      ]
    },
    "mp": "Msini"
  },
  "GJ 357 d": {
    "n": "GJ 357 d",
    "host": "GJ 357",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/GJ%20357",
    "fields": {
      "a": [
        0.204,
        "https://ui.adsabs.harvard.edu/abs/2019A&A...628A..39L/abstract",
        "Luque et al. 2019"
      ],
      "p": [
        55.661,
        "https://ui.adsabs.harvard.edu/abs/2019A&A...628A..39L/abstract",
        "Luque et al. 2019"
      ],
      "r": [
        2.34,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ],
      "m": [
        6.1,
        "https://ui.adsabs.harvard.edu/abs/2019A&A...628A..39L/abstract",
        "Luque et al. 2019"
      ]
    },
    "mp": "Msini"
  },
  "HD 40307 b": {
    "n": "HD 40307 b",
    "host": "HD 40307",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/HD%2040307",
    "fields": {
      "a": [
        0.0468,
        "https://ui.adsabs.harvard.edu/abs/2013A%26A...549A..48T/abstract",
        "Tuomi et al. 2013"
      ],
      "p": [
        4.3123,
        "https://ui.adsabs.harvard.edu/abs/2013A%26A...549A..48T/abstract",
        "Tuomi et al. 2013"
      ],
      "e": [
        0.2,
        "https://ui.adsabs.harvard.edu/abs/2013A%26A...549A..48T/abstract",
        "Tuomi et al. 2013"
      ],
      "m": [
        1188.99607059,
        "https://ui.adsabs.harvard.edu/abs/2021A&A...645A...7K/abstract",
        "Kiefer et al. 2021"
      ]
    },
    "mp": "Mass"
  },
  "HD 40307 c": {
    "n": "HD 40307 c",
    "host": "HD 40307",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/HD%2040307",
    "fields": {
      "a": [
        0.0799,
        "https://ui.adsabs.harvard.edu/abs/2013A%26A...549A..48T/abstract",
        "Tuomi et al. 2013"
      ],
      "p": [
        9.6184,
        "https://ui.adsabs.harvard.edu/abs/2013A%26A...549A..48T/abstract",
        "Tuomi et al. 2013"
      ],
      "e": [
        0.06,
        "https://ui.adsabs.harvard.edu/abs/2013A%26A...549A..48T/abstract",
        "Tuomi et al. 2013"
      ],
      "m": [
        1868.51320475,
        "https://ui.adsabs.harvard.edu/abs/2021A&A...645A...7K/abstract",
        "Kiefer et al. 2021"
      ]
    },
    "mp": "Mass"
  },
  "HD 40307 d": {
    "n": "HD 40307 d",
    "host": "HD 40307",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/HD%2040307",
    "fields": {
      "a": [
        0.1321,
        "https://ui.adsabs.harvard.edu/abs/2013A%26A...549A..48T/abstract",
        "Tuomi et al. 2013"
      ],
      "p": [
        20.432,
        "https://ui.adsabs.harvard.edu/abs/2013A%26A...549A..48T/abstract",
        "Tuomi et al. 2013"
      ],
      "e": [
        0.07,
        "https://ui.adsabs.harvard.edu/abs/2013A%26A...549A..48T/abstract",
        "Tuomi et al. 2013"
      ],
      "m": [
        1775.3894815,
        "https://ui.adsabs.harvard.edu/abs/2021A&A...645A...7K/abstract",
        "Kiefer et al. 2021"
      ]
    },
    "mp": "Mass"
  },
  "HD 40307 f": {
    "n": "HD 40307 f",
    "host": "HD 40307",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/HD%2040307",
    "fields": {
      "a": [
        0.247,
        "https://ui.adsabs.harvard.edu/abs/2013A%26A...549A..48T/abstract",
        "Tuomi et al. 2013"
      ],
      "p": [
        51.76,
        "https://ui.adsabs.harvard.edu/abs/2013A%26A...549A..48T/abstract",
        "Tuomi et al. 2013"
      ],
      "e": [
        0.02,
        "https://ui.adsabs.harvard.edu/abs/2013A%26A...549A..48T/abstract",
        "Tuomi et al. 2013"
      ],
      "r": [
        2.13,
        "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html",
        "Calculated Value"
      ],
      "m": [
        5.2,
        "https://ui.adsabs.harvard.edu/abs/2013A%26A...549A..48T/abstract",
        "Tuomi et al. 2013"
      ]
    },
    "mp": "Msini"
  },
  "WASP-121 b": {
    "n": "WASP-121 b",
    "host": "WASP-121",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/WASP-121",
    "fields": {
      "a": [
        0.02571,
        "https://ui.adsabs.harvard.edu/abs/2024AJ....168..231S/abstract",
        "Sing et al. 2024"
      ],
      "p": [
        1.27492504,
        "https://ui.adsabs.harvard.edu/abs/2024AJ....168..231S/abstract",
        "Sing et al. 2024"
      ],
      "e": [
        0.0085,
        "https://ui.adsabs.harvard.edu/abs/2026A&A...706A...2P/abstract",
        "Pelletier et al. 2026"
      ],
      "r": [
        19.52604438,
        "https://ui.adsabs.harvard.edu/abs/2024AJ....168..231S/abstract",
        "Sing et al. 2024"
      ],
      "m": [
        371.85923619,
        "https://ui.adsabs.harvard.edu/abs/2024AJ....168..231S/abstract",
        "Sing et al. 2024"
      ]
    },
    "mp": "Mass"
  },
  "HIP 65426 b": {
    "n": "HIP 65426 b",
    "host": "HIP 65426",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/HIP%2065426",
    "fields": {
      "a": [
        92.0,
        "https://ui.adsabs.harvard.edu/abs/2017A&A...605L...9C/abstract",
        "Chauvin et al. 2017"
      ],
      "r": [
        16.8135,
        "https://ui.adsabs.harvard.edu/abs/2017A&A...605L...9C/abstract",
        "Chauvin et al. 2017"
      ],
      "m": [
        2860.47,
        "https://ui.adsabs.harvard.edu/abs/2017A&A...605L...9C/abstract",
        "Chauvin et al. 2017"
      ]
    },
    "mp": "Mass"
  },
  "Kepler-138 b": {
    "n": "Kepler-138 b",
    "host": "Kepler-138",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/Kepler-138",
    "fields": {
      "a": [
        0.0753,
        "https://ui.adsabs.harvard.edu/abs/2023NatAs...7..206P/abstract",
        "Piaulet et al. 2023"
      ],
      "p": [
        10.3134,
        "https://ui.adsabs.harvard.edu/abs/2023NatAs...7..206P/abstract",
        "Piaulet et al. 2023"
      ],
      "e": [
        0.02,
        "https://ui.adsabs.harvard.edu/abs/2023NatAs...7..206P/abstract",
        "Piaulet et al. 2023"
      ],
      "r": [
        0.64,
        "https://ui.adsabs.harvard.edu/abs/2023NatAs...7..206P/abstract",
        "Piaulet et al. 2023"
      ],
      "m": [
        0.07,
        "https://ui.adsabs.harvard.edu/abs/2023NatAs...7..206P/abstract",
        "Piaulet et al. 2023"
      ]
    },
    "mp": "Mass"
  },
  "KOI-314 b": {
    "n": "Kepler-138 c",
    "host": "Kepler-138",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/Kepler-138",
    "fields": {
      "a": [
        0.0913,
        "https://ui.adsabs.harvard.edu/abs/2023NatAs...7..206P/abstract",
        "Piaulet et al. 2023"
      ],
      "p": [
        13.7815,
        "https://ui.adsabs.harvard.edu/abs/2023NatAs...7..206P/abstract",
        "Piaulet et al. 2023"
      ],
      "e": [
        0.017,
        "https://ui.adsabs.harvard.edu/abs/2023NatAs...7..206P/abstract",
        "Piaulet et al. 2023"
      ],
      "r": [
        1.51,
        "https://ui.adsabs.harvard.edu/abs/2023NatAs...7..206P/abstract",
        "Piaulet et al. 2023"
      ],
      "m": [
        2.3,
        "https://ui.adsabs.harvard.edu/abs/2023NatAs...7..206P/abstract",
        "Piaulet et al. 2023"
      ]
    },
    "mp": "Mass"
  },
  "KOI-314 c": {
    "n": "Kepler-138 d",
    "host": "Kepler-138",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/Kepler-138",
    "fields": {
      "a": [
        0.1288,
        "https://ui.adsabs.harvard.edu/abs/2023NatAs...7..206P/abstract",
        "Piaulet et al. 2023"
      ],
      "p": [
        23.0923,
        "https://ui.adsabs.harvard.edu/abs/2023NatAs...7..206P/abstract",
        "Piaulet et al. 2023"
      ],
      "e": [
        0.01,
        "https://ui.adsabs.harvard.edu/abs/2023NatAs...7..206P/abstract",
        "Piaulet et al. 2023"
      ],
      "r": [
        1.51,
        "https://ui.adsabs.harvard.edu/abs/2023NatAs...7..206P/abstract",
        "Piaulet et al. 2023"
      ],
      "m": [
        2.1,
        "https://ui.adsabs.harvard.edu/abs/2023NatAs...7..206P/abstract",
        "Piaulet et al. 2023"
      ]
    },
    "mp": "Mass"
  },
  "TOI-1338 b": {
    "n": "TOI-1338 b",
    "host": "TOI-1338 A",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/TOI-1338%20A",
    "fields": {
      "a": [
        0.4607,
        "https://ui.adsabs.harvard.edu/abs/2020AJ....159..253K/abstract",
        "Kostov et al. 2020"
      ],
      "p": [
        95.4001,
        "https://ui.adsabs.harvard.edu/abs/2024AJ....168...31W/abstract",
        "Wang & Liu 2024"
      ],
      "e": [
        0.0331,
        "https://ui.adsabs.harvard.edu/abs/2024AJ....168...31W/abstract",
        "Wang & Liu 2024"
      ],
      "r": [
        7.661,
        "https://ui.adsabs.harvard.edu/abs/2024AJ....168...31W/abstract",
        "Wang & Liu 2024"
      ],
      "m": [
        11.3,
        "https://ui.adsabs.harvard.edu/abs/2024AJ....168...31W/abstract",
        "Wang & Liu 2024"
      ]
    },
    "mp": "Mass"
  },
  "GJ 486 b": {
    "n": "GJ 486 b",
    "host": "GJ 486",
    "url": "https://exoplanetarchive.ipac.caltech.edu/overview/GJ%20486",
    "fields": {
      "a": [
        0.01714,
        "https://ui.adsabs.harvard.edu/abs/2024ApJ...975L..22W/abstract",
        "Weiner Mansfield et al. 2024"
      ],
      "p": [
        1.46712127,
        "https://ui.adsabs.harvard.edu/abs/2024ApJ...975L..22W/abstract",
        "Weiner Mansfield et al. 2024"
      ],
      "e": [
        0.00086,
        "https://ui.adsabs.harvard.edu/abs/2024ApJ...975L..22W/abstract",
        "Weiner Mansfield et al. 2024"
      ],
      "r": [
        1.289,
        "https://ui.adsabs.harvard.edu/abs/2024ApJ...975L..22W/abstract",
        "Weiner Mansfield et al. 2024"
      ],
      "m": [
        2.77,
        "https://ui.adsabs.harvard.edu/abs/2024ApJ...975L..22W/abstract",
        "Weiner Mansfield et al. 2024"
      ]
    },
    "mp": "Mass"
  }
};

/* Quelle: sternkarte/fakten/02-systeme-planeten.js */
// Planetensysteme & Begleiter: [Name, große Halbachse AE, Umlauf Tage, Exzentrizität, Radius (R⊕ bei p/c, R☉ bei s/w) oder null, Masse/Text, Art, Farbe]
// Art: p Planet, d Zwergplanet, m Mond, c Kandidat, s Begleitstern, w Weißer Zwerg, h Schwarzes Loch
// Eingefrorene Bahnelemente: Epoche in JD, a in AE, Winkel in Grad, n in Grad/Tag.
const DWARF_ORBITS={
  Ceres:{epoch:2461200.5,a:2.77,e:.0797,I:10.6,O:80.2,w:73.3,M:274,n:.214},
  Pluto:{epoch:2451545,a:39.482,e:.2488,I:17.14,O:110.30,w:113.76,M:14.86,n:360/90560},
  Haumea:{epoch:2461200.5,a:43.1,e:.194,I:28.2,O:122,w:241,M:223,n:.00349},
  Makemake:{epoch:2461200.5,a:45.6,e:.159,I:29.0,O:79.3,w:297,M:170,n:.00320},
  Eris:{epoch:2461200.5,a:67.9,e:.438,I:43.9,O:36.0,w:151,M:212,n:.00176}
};
const SYS={
"Sonne":{b:[["Merkur",.387,88,.206,.383,"0,055 Erdmassen","p","#a9a39b"],["Venus",.723,224.7,.007,.949,"0,815 Erdmassen","p","#e8cfa0"],["Erde",1,365.25,.017,1,"1 Erdmasse – wir","p","#5fa8ff"],["Mars",1.524,687,.093,.532,"0,107 Erdmassen","p","#d9653b"],["Jupiter",5.203,4333,.049,11.21,"318 Erdmassen","p","#d8b48a"],["Saturn",9.537,10759,.057,9.45,"95 Erdmassen","p","#e6d29a"],["Uranus",19.19,30687,.046,4.01,"14,5 Erdmassen","p","#9fe3e8"],["Neptun",30.07,60190,.01,3.88,"17,1 Erdmassen","p","#5b7cff"],["Mond",.0025695,27.32,.055,.273,"0,0123 Erdmassen","m","#c9c9c9","Erde"],["Phobos",0.0000627,0.319,0,0.0018,"1,07·10¹⁶ kg","m","#8a7f75","Mars"],["Deimos",0.0001568,1.263,0,0.0010,"1,5·10¹⁵ kg","m","#9c9286","Mars"],["Io",0.0028189,1.769,0,0.2859,"0,015 Erdmassen","m","#e8d36a","Jupiter"],["Europa",0.0044855,3.551,0,0.2450,"0,008 Erdmassen","m","#d8cfc0","Jupiter"],["Ganymed",0.0071552,7.155,0,0.4135,"0,025 Erdmassen","m","#a89f92","Jupiter"],["Kallisto",0.0125850,16.689,0,0.3783,"0,018 Erdmassen","m","#6f665c","Jupiter"],["Mimas",0.0012402,0.942,0,0.0311,"6·10⁻⁶ Erdmassen","m","#c8c8c8","Saturn"],["Enceladus",0.0015906,1.37,0,0.0396,"1,8·10⁻⁵ Erdmassen","m","#f2f6fa","Saturn"],["Tethys",0.0019694,1.888,0,0.0834,"1,0·10⁻⁴ Erdmassen","m","#d7d7d2","Saturn"],["Dione",0.0025227,2.737,0,0.0881,"1,8·10⁻⁴ Erdmassen","m","#cfcac2","Saturn"],["Rhea",0.0035234,4.518,0,0.1199,"3,9·10⁻⁴ Erdmassen","m","#bdb8b0","Saturn"],["Titan",0.0081676,15.945,0,0.4041,"0,023 Erdmassen","m","#d9a54a","Saturn"],["Iapetus",0.0238023,79.32,0,0.1153,"3,0·10⁻⁴ Erdmassen","m","#9b8f80","Saturn"],["Miranda",0.0008649,1.413,0,0.0370,"1,1·10⁻⁵ Erdmassen","m","#bfbfbf","Uranus"],["Ariel",0.0012761,2.52,0,0.0909,"2,1·10⁻⁴ Erdmassen","m","#c9c6c0","Uranus"],["Umbriel",0.0017781,4.144,0,0.0918,"2,0·10⁻⁴ Erdmassen","m","#8c8780","Uranus"],["Titania",0.0029138,8.706,0,0.1237,"5,7·10⁻⁴ Erdmassen","m","#b8b1a8","Uranus"],["Oberon",0.0039005,13.463,0,0.1195,"5,1·10⁻⁴ Erdmassen","m","#a59d94","Uranus"],["Triton",0.0023714,5.877,0,0.2124,"0,0036 Erdmassen","m","#c9b8b0","Neptun"]],r:[[2.2,3.3,"Asteroidengürtel"],[30,50,"Kuipergürtel"]]},
"Proxima Centauri":{b:[["Proxima d",.02885,5.12,.04,null,"≥ 0,26 Erdmassen","p","#b98d6e"],["Proxima b",.04848,11.18,.02,null,"≥ 1,06 Erdmassen · in der habitablen Zone","p","#c79a72"]]},
"Alpha Centauri":{b:[["Alpha Centauri A b",2,994,.2,null,"≈ 90–150 Erdmassen · unbestätigter Kandidat (JWST)","c","#d9b98a"],["Alpha Centauri B",23.3,29133,.52,.86,"0,91 Sonnenmassen · K-Stern","s","#ffcf96"]]},
"Sirius":{b:[["Sirius B",19.8,18300,.59,.0084,"1,02 Sonnenmassen · etwa erdgroß","w","#e8f0ff"]]},
"Prokyon":{b:[["Prokyon B",15.1,14917,.40,.0123,"0,59 Sonnenmassen","w","#e8f0ff"]]},
"Pollux":{b:[["Pollux b (Thestias)",1.64,589.6,.02,null,"≥ 2,3 Jupitermassen · Existenz umstritten","c","#d9b98a"]]},
"Epsilon Eridani":{b:[["Epsilon Eridani b (Ægir)",3.52,2663,.04,11,"≈ 0,9 Jupitermassen","p","#d8b48a"]],r:[[65,75,"Staubgürtel"]]},
"51 Pegasi":{b:[["51 Pegasi b (Dimidium)",.0527,4.23,0,12,"M·sin(i) ≈ 0,47 Jupitermassen · erster bestätigter Exoplanet bei einem sonnenähnlichen Stern (1995)","p","#e0a86a"]]},
"TRAPPIST-1":{b:[["TRAPPIST-1 b",.0115,1.51,0,1.12,"1,37 Erdmassen","p","#c98a6a"],["TRAPPIST-1 c",.0158,2.42,0,1.10,"1,31 Erdmassen","p","#c9a07a"],["TRAPPIST-1 d",.0223,4.05,0,.79,"0,39 Erdmassen · innerhalb der inneren Grenze der üblichen habitablen Zone","p","#9fb8c9"],["TRAPPIST-1 e",.0293,6.10,0,.92,"0,69 Erdmassen · habitable Zone","p","#7fb0e0"],["TRAPPIST-1 f",.0385,9.21,0,1.05,"1,04 Erdmassen · habitable Zone","p","#8fc0d8"],["TRAPPIST-1 g",.0469,12.35,0,1.13,"1,32 Erdmassen · habitable Zone","p","#a8c4d8"],["TRAPPIST-1 h",.0619,18.77,0,.76,"0,33 Erdmassen","p","#b8c8d8"]]},
"HR 8799":{b:[["HR 8799 e",15.8,19128,.1,13,"≈ 11,7 Jupitermassen","p","#e09a6a"],["HR 8799 d",25.9,38242,.1,13,"≈ 9,2 Jupitermassen","p","#d8a070"],["HR 8799 c",43.4,76520,.05,13,"≈ 9 Jupitermassen","p","#c8a078"],["HR 8799 b",68.8,153040,.05,13,"≈ 4,7 Jupitermassen","p","#b89a80"]],r:[[135,360,"äußerer Staubgürtel"]]},
"55 Cancri":{b:[["55 Cancri e (Janssen)",.016,.737,.05,1.86,"7,7 Erdmassen · Lavaplanet","p","#ff8a4c"],["55 Cancri b",.117,14.65,0,10,"≥ 0,8 Jupitermassen","p","#d8b48a"],["55 Cancri c",.245,44.4,.05,6,"≥ 0,16 Jupitermassen","p","#c8b090"],["55 Cancri f",.802,260.6,.08,6,"≥ 49 Erdmassen","p","#b8b098"],["55 Cancri d",5.58,5084,.13,11,"≈ 3,2 Jupitermassen","p","#d8c09a"]]},
"Beta Pictoris":{b:[["Beta Pictoris c",2.7,1202,.31,13,"≈ 8,7 Jupitermassen","p","#e0a070"],["Beta Pictoris b",10.07,8682,.1,15,"≈ 8,7 Jupitermassen","p","#d89a78"]],r:[[50,1450,"Staubscheibe (sehr ausgedehnt)"]]},
"Fomalhaut":{b:[],r:[[133,158,"Staubgürtel"]]},
"Wega":{b:[],r:[[78,170,"äußere Staubscheibe"]]},
"Algol":{b:[["Algol B",.062,2.867,0,3.5,"0,7 Sonnenmassen · verdeckt A alle 2,87 Tage","s","#ffcf96"],["Algol C",2.69,680,.23,1.7,"1,8 Sonnenmassen","s","#fbf8ff"]]},
"Spica":{b:[["Spica B",.131,4.01,.11,3.74,"≈ 6,4 Sonnenmassen","s","#aec3ff"]]},
"Kapella":{b:[["Kapella Ab",.743,104,0,8.83,"2,5 Sonnenmassen · Riese","s","#fff4d0"]]},
"Polarstern":{b:[["Polaris Ab",18,10744,.64,1.04,"≈ 1,3 Sonnenmassen","s","#fbf8ff"]]},
"Regulus":{b:[["Regulus Ab",.35,40.1,0,.03,"≈ 0,3 Sonnenmassen · werdender Weißer Zwerg","w","#e8f0ff"]]},
"Antares":{b:[["Antares B",529,444900,0,4.8,"≈ 6,7 Sonnenmassen · B-Stern · Bahn unsicher","s","#aec3ff"]]},
"Castor":{b:[["Castor B",101,167690,.34,1.65,"selbst ein enges Sternpaar","s","#d4ddff"]]},
"Eta Carinae":{b:[["Eta Carinae B",15.4,2023,.9,20,"≈ 30–80 Sonnenmassen","s","#9db4ff"]]},
"Beteigeuze":{b:[["Siwarha (α Ori B)",8.8,2170,0,1.5,"Hochkontrastbilder stützen einen Begleiter; Masse und Bahn weiterhin unsicher","s","#fff1d6"]]},
"Sagittarius A*":{b:[["S55",890,4675,.72,6,"B-Stern","s","#aec3ff"],["S2",1035,5881,.884,6,"B-Stern, ≈ 14 Sonnenmassen · rast bis 2,5 % Lichtgeschwindigkeit","s","#aec3ff"],["S38",1166,7013,.82,4,"Stern","s","#d4ddff"]]},
"Cygnus X-1":{b:[["HDE 226868",.244,5.6,.019,22.3,"≈ 40,6 Sonnenmassen · Blauer Überriese","s","#9db4ff"]]},
"V404 Cygni":{b:[["V404 Cyg B",.145,6.47,0,6,"≈ 0,7 Sonnenmassen · K-Unterriese","s","#ffcf96"]]},
"A0620-00":{b:[["V616 Mon B",.017,.323,0,.6,"≈ 0,40 Sonnenmassen · K-Zwerg","s","#ffcf96"]]},
"Gaia BH1":{b:[["Gaia BH1 Stern",1.4,185.6,.43,.99,"≈ 0,93 Sonnenmassen · sonnenähnlich","s","#fff1d6"]]},
"Gaia BH2":{b:[["Gaia BH2 Stern",4.96,1277,.52,8.55,"≈ 1,2 Sonnenmassen · Roter Riese","s","#ffb27a"]]},
"Gaia BH3":{b:[["Gaia BH3 Stern",16.55,4226,.73,4.94,"≈ 0,76 Sonnenmassen · metallarmer Riese","s","#ffd2a1"]]},
"OJ 287":{b:[["OJ 287 B",11000,3360,.66,null,"≈ 150 Mio. Sonnenmassen · zweites Schwarzes Loch (Modell)","h","#5fe0ff"]]}};
SYS.Sonne.b.push(
  ...[
    ["Ceres",1680,469.7,"≈ 9,38·10²⁰ kg","#aaa293"],
    ["Pluto",90560,1188.3,"≈ 1,30·10²² kg","#c7a69d"],
    ["Haumea",103000,797.5,"≈ 4,01·10²¹ kg","#dee7f2"],
    ["Makemake",112000,714,"Masse geschätzt","#bb8d71"],
    ["Eris",205000,1163,"≈ 1,66·10²² kg","#dce4ec"]
  ].map(([name,period,radius,mass,color])=>{
    const {a,e}=DWARF_ORBITS[name];
    return [name,a,period,e,radius/6371,mass,"d",color];
  })
);
const PLD={"Merkur":["4.879 km","keine","58,6 Tage","−173 bis +427 °C","Der kleinste Planet. Von Sonnenaufgang bis Sonnenaufgang vergehen dort 176 Erdtage."],
"Venus":["12.104 km","keine","243 Tage (rückwärts)","≈ 464 °C","Ihre dichte CO₂-Atmosphäre macht sie zum heißesten Planeten – heißer als Merkur."],
"Erde":["12.742 km","1 (Mond)","23 h 56 min","≈ 15 °C","Unser Zuhause – der einzige bekannte Ort mit Leben."],
"Mars":["6.779 km","2 (Phobos, Deimos)","24 h 37 min","≈ −63 °C","Hier steht der höchste Vulkan des Sonnensystems, Olympus Mons, rund 22 km hoch."],
"Jupiter":["139.820 km","über 110","9 h 56 min","≈ −110 °C (Wolken)","Der Große Rote Fleck ist ein Wirbelsturm, größer als die Erde."],
"Saturn":["116.460 km","über 290","10 h 33 min","≈ −140 °C (Wolken)","Seine Hauptringe aus Eis und Gestein messen rund 280.000 km, sind aber oft nur etwa zehn Meter dick."],
"Uranus":["50.724 km","29","17 h 14 min","≈ −195 °C","Rollt auf der Seite um die Sonne: Seine Achse ist um 98° gekippt."],

"Phobos":["22,5 km (unregelmäßig)",null,null,null,"Kreist so nah um den Mars, dass er in rund 50 Millionen Jahren zerbrechen oder abstürzen wird."],
"Deimos":["12,4 km (unregelmäßig)",null,null,null,"Einer der kleinsten bekannten Monde; vom Mars aus wirkt er wie ein heller Stern."],
"Io":["3.643 km",null,null,null,"Der vulkanisch aktivste Körper im Sonnensystem – über 400 aktive Vulkane."],
"Europa":["3.122 km",null,null,null,"Unter ihrer Eiskruste liegt vermutlich ein salziger Ozean mit mehr Wasser als alle Meere der Erde."],
"Ganymed":["5.268 km",null,null,null,"Der größte Mond des Sonnensystems – größer als der Planet Merkur – und der einzige mit eigenem Magnetfeld."],
"Kallisto":["4.821 km",null,null,null,"Eine der am dichtesten mit Kratern übersäten Oberflächen im Sonnensystem."],
"Mimas":["396 km",null,null,null,"Sein riesiger Krater Herschel ist fast ein Drittel so breit wie der ganze Mond."],
"Enceladus":["504 km",null,null,null,"Aus Spalten am Südpol schießen Fontänen aus Wasserdampf und Eis ins All – ein Hinweis auf einen Ozean darunter."],
"Tethys":["1.062 km",null,null,null,"Besteht fast nur aus Wassereis."],
"Dione":["1.123 km",null,null,null,"Von hellen Eisklippen durchzogen."],
"Rhea":["1.528 km",null,null,null,"Saturns zweitgrößter Mond."],
"Titan":["5.149 km",null,null,null,"Der einzige Mond mit dichter Atmosphäre; auf seiner Oberfläche gibt es Seen aus flüssigem Methan."],
"Iapetus":["1.469 km",null,null,null,"Eine Seite ist hell wie Schnee, die andere dunkel wie Kohle."],
"Miranda":["472 km",null,null,null,"Hat bis zu 20 km hohe Steilwände – die höchsten bekannten Klippen im Sonnensystem."],
"Ariel":["1.158 km",null,null,null,"Der hellste der großen Uranusmonde."],
"Umbriel":["1.169 km",null,null,null,"Der dunkelste der großen Uranusmonde."],
"Titania":["1.577 km",null,null,null,"Der größte Uranusmond."],
"Oberon":["1.523 km",null,null,null,"Der äußerste der großen Uranusmonde, übersät mit Kratern."],
"Triton":["2.707 km",null,null,null,"Umkreist Neptun rückwärts – vermutlich ein eingefangenes Objekt aus dem Kuipergürtel. Auf ihm wurden Stickstoff-Geysire beobachtet."],
"Mond":["3.474 km",null,"27,3 Tage (immer dieselbe Seite zur Erde)","−173 bis +127 °C","Der einzige Ort außerhalb der Erde, den Menschen betreten haben (1969–1972). Er entfernt sich jedes Jahr um etwa 3,8 cm."],
"Neptun":["49.244 km","16","16 h 6 min","≈ −200 °C","Hier wehen die schnellsten Winde des Sonnensystems, über 2.000 km/h."]};
Object.assign(PLD,{
  Ceres:["≈ 939 km","keine","≈ 9,1 Stunden",null,"Der einzige von der IAU anerkannte Zwergplanet im inneren Sonnensystem. Er liegt im Asteroidengürtel zwischen Mars und Jupiter."],
  Pluto:["≈ 2.377 km","5, darunter Charon","≈ 6,4 Tage",null,"Die Raumsonde New Horizons flog 2015 an Pluto vorbei. Seit 2006 gehört Pluto zur Klasse der Zwergplaneten."],
  Haumea:["≈ 1.600 km (volumengleiche Kugel)","2","≈ 3,9 Stunden",null,"Haumea dreht sich sehr schnell, ist stark länglich und hat einen schmalen Ring. Der angegebene Durchmesser gilt für eine Kugel mit vergleichbarem Volumen; er ist nicht die Länge seiner größten Achse."],
  Makemake:["≈ 1.430 km","1 bekannter Mond","≈ 22,5 Stunden",null,"Ein eisreicher Zwergplanet im Kuipergürtel. Sein kleiner Mond wird vorläufig MK 2 genannt."],
  Eris:["≈ 2.326 km","1 (Dysnomia)",null,null,"Eris ist etwa so groß wie Pluto. Ihre stark geneigte und langgestreckte Bahn führt sie weit über den Kuipergürtel hinaus."]
});
const KL={m:"Mond",p:"Planet",d:"Zwergplanet",c:"Planetenkandidat",s:"Begleitstern",w:"Weißer Zwerg",h:"Schwarzes Loch"};
const EXO={"stars":[["Kepler-186",19.9102,43.955,14,492.5,0.472,"K","Schwan"],["Kepler-452",19.7336,44.278,14,1402.5,1.11,"G","Schwan"],["Kepler-22",19.2812,47.884,14,587.1,0.979,"G5","Schwan"],["Kepler-16",19.2717,51.758,14,195.7,0.6489,"K","Schwan"],["Kepler-90",18.9622,49.305,14,2835.9,1.2,"F","Drache"],["Kepler-11",19.8077,41.909,13.7,2000.0,1.053,"G","Schwan"],["Kepler-62",18.8808,45.35,13.8,1200.3,0.63,"K2V","Leier"],["Kepler-442",19.0244,39.28,14,1115.5,0.598,"K","Leier"],["Kepler-10",19.0453,50.241,10.96,564.2,1.065,"G","Drache"],["Kepler-37",18.9373,44.518,9.77,215.3,0.77,"G","Leier"],["Kepler-1649",19.5003,41.83,14,301.5,0.23,"M","Schwan"],["TOI-700",6.4731,-65.579,13.07,101.3,0.42,"M2V","Schwertfisch"],["LHS 1140",0.75,-15.274,14.15,48.9,0.21,"M4.5V","Walfisch"],["Gliese 581",15.3241,-7.722,10.55,20.3,0.3,"M2.5V","Waage"],["Gliese 667 C",17.3158,-34.99,10.22,22.7,0.41,"M1.5V","Skorpion"],["Gliese 876",22.888,-14.264,10.17,15.3,0.3761,"M4 V","Wassermann"],["Ross 128",11.7957,0.805,11.15,11.0,0.1967,"M4V","Jungfrau"],["Teegardens Stern",2.8836,16.881,15.08,12.5,0.107,"M7.0 V","Widder"],["Tau Ceti",1.7345,-15.937,3.5,11.9,0.793,"G8.5 V","Walfisch"],["HD 209458",22.053,18.884,7.63,153.3,1.146,"G0V","Pegasus"],["HD 189733",20.0119,22.711,7.68,62.9,0.788,"K2V","Fuchs"],["WASP-12",6.5092,29.672,11.69,815.4,1.599,"G0","Fuhrmann"],["WASP-17",15.9975,-28.062,11.6,1304.6,1.572,"F4","Skorpion"],["WASP-39",14.4884,-3.445,12.11,750.2,0.895,"G8","Jungfrau"],["WASP-76",1.7755,2.701,9.52,391.4,1.73,"F7","Fische"],["51 Eridani",4.6267,-2.474,5.22,95.9,1,"F0IV","Eridanus"],["Ypsilon Andromedae",1.6133,41.411,4.09,43.9,1.631,"F8 V","Andromeda"],["47 Ursae Majoris",10.9911,40.43,5.04,45.9,1.24,"G0V","Großer Bär"],["Gliese 436",11.7031,26.707,10.59,31.8,0.449,"M3V","Löwe"],["GJ 1214",17.2553,4.964,14.71,42.4,0.216,"M","Schlangenträger"],["K2-18",11.504,7.588,13.5,110.9,0.411,"M2.8","Löwe"],["PSR B1257+12",13.001,12.682,14,2315.7,1.4e-05,"Pulsar","Jungfrau"],["HD 10180",1.6315,-60.512,7.32,126.8,1.109,"G1V","Kleine Wasserschlange"],["LTT 1445 A",3.0308,-16.593,14,22.5,0.27,"M","Eridanus"],["AU Microscopii",20.7526,-31.341,8.81,31.9,0.75,"M1VE","Mikroskop"],["TOI-270",4.5611,-51.956,12.62,73.2,0.38,"M3.0V","Maler"],["14 Herculis",16.1734,43.818,6.67,59.0,0.708,"K0 V","Herkules"],["Wolf 1061",16.505,-12.663,10.07,14.0,0.26,"M3.5","Schlangenträger"],["Luytens Stern",7.4568,5.226,9.87,12.4,0.293,"M3.5","Kleiner Hund"],["GJ 357",9.6005,-21.661,10.92,30.8,0.34,"M2.5V","Wasserschlange"],["HD 40307",5.9012,-60.023,7.17,42.4,1,"K2.5V","Maler"],["WASP-121",7.1734,-39.097,10.51,880.6,1.458,"F6 V","Achterdeck des Schiffs"],["HIP 65426",13.41,-51.496,14,363.3,1.77,"A2V","Zentaur"],["Kepler-138",19.3588,43.293,14,372.0,0.442,"M1V","Leier"],["TOI-1338",6.1422,-59.541,11.72,1316.6,1.33,"F","Maler"],["Gliese 486",12.7991,9.751,11.4,26.3,0.328,"M3.5V","Jungfrau"]],"sys":{"Kepler-186":{"b":[["Kepler-186 b",0.0343,3.8868,0,1.09,"Masse unbekannt · entdeckt 2014","p","#c98a6a"],["Kepler-186 c",0.052,7.2673,0,1.09,"Masse unbekannt · entdeckt 2014","p","#b98d6e"],["Kepler-186 d",0.0781,13.343,0,1.43,"Masse unbekannt · entdeckt 2014","p","#a89a8a"],["Kepler-186 e",0.11,22.4077,0,1.3,"Masse unbekannt · entdeckt 2014","p","#c9a07a"],["Kepler-186 f",0.432,129.9441,0,1.17,"Masse unbekannt · entdeckt 2014","p","#c98a6a"]],"note":"Hier wurde 2014 der erste erdgroße Planet in der habitablen Zone eines anderen Sterns gefunden (Kepler-186 f). Erster Planet entdeckt 2014 (Transitmethode)."},"Kepler-452":{"b":[["Kepler-452 b",1.046,384.843,0,1.67,"Masse unbekannt · entdeckt 2015","p","#c98a6a"]],"note":"Kepler-452 b gilt als »Cousin der Erde«: etwas größer als die Erde, auf einer erdähnlichen Bahn um einen sonnenähnlichen Stern. Erster Planet entdeckt 2015 (Transitmethode)."},"Kepler-22":{"b":[["Kepler-22 b",0.849,290.0,0,2.43,"Masse unbekannt · entdeckt 2011","p","#c98a6a"]],"note":"Kepler-22 b war 2011 der erste von Kepler bestätigte Planet in einer habitablen Zone. Erster Planet entdeckt 2011 (Transitmethode)."},"Kepler-16":{"b":[["Kepler-16 (AB) b",0.7048,228.776,0.007,8.45,"0,33 Jupitermassen · entdeckt 2011","p","#d8b48a"]],"note":"Kepler-16 b umkreist zwei Sonnen zugleich. Erster Planet entdeckt 2011 (Transitmethode)."},"Kepler-90":{"b":[["Kepler-90 b",0.074,7.0082,0,1.31,"Masse unbekannt · entdeckt 2013","p","#c98a6a"],["Kepler-90 c",0.089,8.7194,0,1.19,"Masse unbekannt · entdeckt 2013","p","#b98d6e"],["Kepler-90 i",0.12338,14.4491,0,1.32,"Masse unbekannt · entdeckt 2017","p","#a89a8a"],["Kepler-90 d",0.32,59.7367,0,2.87,"Masse unbekannt · entdeckt 2013","p","#8fb6d8"],["Kepler-90 e",0.42,91.9391,0,2.66,"Masse unbekannt · entdeckt 2013","p","#9fc4e0"],["Kepler-90 f",0.48,124.9144,0,2.88,"Masse unbekannt · entdeckt 2013","p","#7fa8d0"],["Kepler-90 g",0.71,210.607,0,8.1,"Masse unbekannt · entdeckt 2013","p","#e0b080"],["Kepler-90 h",1.01,331.6006,0,11.3,"Masse unbekannt · entdeckt 2013","p","#b89a80"]],"note":"Acht bekannte Planeten – genauso viele wie in unserem Sonnensystem. Erster Planet entdeckt 2013 (Transitmethode)."},"Kepler-11":{"b":[["Kepler-11 b",0.091,10.3039,0.045,1.84,"1,9 Erdmassen · entdeckt 2011","p","#c98a6a"],["Kepler-11 c",0.107,13.0241,0.026,2.93,"2,9 Erdmassen · entdeckt 2011","p","#9fc4e0"],["Kepler-11 d",0.155,22.6845,0.004,3.18,"7,3 Erdmassen · entdeckt 2011","p","#7fa8d0"],["Kepler-11 e",0.195,31.9996,0.012,4.27,"8,0 Erdmassen · entdeckt 2011","p","#8fb6d8"],["Kepler-11 f",0.25,46.6888,0.013,2.53,"2,0 Erdmassen · entdeckt 2011","p","#9fc4e0"],["Kepler-11 g",0.466,118.3807,0,3.4,"Masse unbekannt · entdeckt 2011","p","#7fa8d0"]],"note":"Erster Planet entdeckt 2011 (Transitmethode)."},"Kepler-62":{"b":[["Kepler-62 b",0.0553,5.7149,0,1.34,"Masse unbekannt · entdeckt 2013","p","#c98a6a"],["Kepler-62 c",0.0929,12.4417,0,0.55,"Masse unbekannt · entdeckt 2013","p","#b98d6e"],["Kepler-62 d",0.12,18.1641,0,1.99,"Masse unbekannt · entdeckt 2013","p","#a89a8a"],["Kepler-62 e",0.427,122.3874,0,1.64,"Masse unbekannt · entdeckt 2013","p","#c9a07a"],["Kepler-62 f",0.718,267.291,0,1.44,"Masse unbekannt · entdeckt 2013","p","#c98a6a"]],"note":"Erster Planet entdeckt 2013 (Transitmethode)."},"Kepler-442":{"b":[["Kepler-442 b",0.409,112.3053,0,1.35,"Masse unbekannt · entdeckt 2015","p","#c98a6a"]],"note":"Erster Planet entdeckt 2015 (Transitmethode)."},"Kepler-10":{"b":[["Kepler-10 b",0.01685,0.8375,0,1.5,"3,2 Erdmassen · entdeckt 2011","p","#c98a6a"],["Kepler-10 c",0.241,45.2943,0,2.4,"7,4 Erdmassen · entdeckt 2011","p","#b98d6e"]],"note":"Kepler-10 b war 2011 der erste sicher als Gesteinsplanet erkannte Exoplanet. Erster Planet entdeckt 2011 (Transitmethode)."},"Kepler-37":{"b":[["Kepler-37 b",0.1003,13.3673,0.08,0.3,"Masse unbekannt · entdeckt 2013","p","#c98a6a"],["Kepler-37 c",0.1368,21.3019,0.09,0.74,"Masse unbekannt · entdeckt 2013","p","#b98d6e"],["Kepler-37 d",0.2076,39.7922,0.15,2.03,"Masse unbekannt · entdeckt 2013","p","#a89a8a"],["Kepler-37 e",0.2508,51.196,0,null,"Masse unbekannt · entdeckt 2014","p","#c9a07a"]],"note":"Kepler-37 b ist kaum größer als der Erdmond – einer der kleinsten bekannten Exoplaneten. Erster Planet entdeckt 2013 (Transitmethode)."},"Kepler-1649":{"b":[["Kepler-1649 b",0.04837,8.6891,0,1.02,"Masse unbekannt · entdeckt 2017","p","#c98a6a"],["Kepler-1649 c",0.0649,19.5353,0,1.06,"Masse unbekannt · entdeckt 2020","p","#b98d6e"]],"note":"Erster Planet entdeckt 2017 (Transitmethode)."},"TOI-700":{"b":[["TOI-700 b",0.0677,9.977,0.081,1.04,"Masse unbekannt · entdeckt 2020","p","#c98a6a"],["TOI-700 c",0.0929,16.0511,0.078,2.65,"Masse unbekannt · entdeckt 2020","p","#9fc4e0"],["TOI-700 d",0.1633,37.4248,0.111,1.14,"Masse unbekannt · entdeckt 2020","p","#a89a8a"]],"note":"TOI-700 d ist ein erdgroßer Planet in der habitablen Zone, entdeckt 2020 vom Satelliten TESS. Erster Planet entdeckt 2020 (Transitmethode)."},"LHS 1140":{"b":[["LHS 1140 c",0.02734,3.7779,0.274,1.17,"1,8 Erdmassen · entdeckt 2018","p","#c98a6a"],["LHS 1140 b",0.0957,24.7369,0.096,1.64,"6,4 Erdmassen · entdeckt 2017","p","#b98d6e"]],"note":"LHS 1140 b ist eine Supererde in der habitablen Zone – ein Kandidat für eine Wasserwelt. Erster Planet entdeckt 2017 (Transitmethode)."},"Gliese 581":{"b":[["Gliese 581 e",0.02815,3.149,0,1.2,"≥ 1,9 Erdmassen · entdeckt 2009","p","#c98a6a"],["Gliese 581 b",0.04061,5.3686,0,4.56,"≥ 15,8 Erdmassen · entdeckt 2005","p","#9fc4e0"],["Gliese 581 c",0.0721,12.914,0,2.55,"≥ 5,5 Erdmassen · entdeckt 2007","p","#7fa8d0"]],"note":"Eines der ersten Systeme, in dem Planeten nahe der habitablen Zone eines Roten Zwergs gefunden wurden. Erster Planet entdeckt 2005 (Radialgeschwindigkeit)."},"Gliese 667 C":{"b":[["Gliese 667 C b",0.0505,7.2004,0.13,2.58,"≥ 5,6 Erdmassen · entdeckt 2009","p","#8fb6d8"],["Gliese 667 C c",0.125,28.14,0.02,2.08,"≥ 3,8 Erdmassen · entdeckt 2009","p","#b98d6e"]],"note":"Erster Planet entdeckt 2009 (Radialgeschwindigkeit)."},"Gliese 876":{"b":[["Gliese 876 d",0.02184,1.9379,0.108,2.89,"≥ 6,9 Erdmassen · entdeckt 2005","p","#8fb6d8"],["Gliese 876 c",0.13598,30.0766,0.254,11,"≥ 0,84 Jupitermassen · entdeckt 2000","p","#c8a078"],["Gliese 876 b",0.21859,61.087,0.034,11,"≥ 2,67 Jupitermassen · entdeckt 2000","p","#e0b080"],["Gliese 876 e",0.3343,124.72,0.031,4.77,"≥ 17,2 Erdmassen · entdeckt 2010","p","#8fb6d8"]],"note":"Erster Planet entdeckt 2000 (Radialgeschwindigkeit)."},"Ross 128":{"b":[["Ross 128 b",0.0496,9.8658,0.116,1.1,"≥ 1,4 Erdmassen · entdeckt 2017","p","#c98a6a"]],"note":"Erster Planet entdeckt 2017 (Radialgeschwindigkeit)."},"Teegardens Stern":{"b":[["GAT 1370 b",0.0252,4.91,0,1.01,"≥ 1,0 Erdmassen · entdeckt 2019","p","#c98a6a"],["GAT 1370 c",0.0443,11.409,0,1.03,"≥ 1,1 Erdmassen · entdeckt 2019","p","#b98d6e"]],"note":"Ein sehr kleiner, kühler Nachbarstern mit erdähnlich schweren Planeten; gezeigt sind b und c. Ein dritter Planet (d) wurde 2024 gemeldet. Erster Planet entdeckt 2019 (Radialgeschwindigkeit)."},"Tau Ceti":{"b":[["Tau Ceti g",0.13291,20.0,0.06,1.16,"≥ 1,8 Erdmassen · entdeckt 2017","c","#c98a6a"],["Tau Ceti h",0.243,49.41,0.23,1.18,"≥ 1,8 Erdmassen · entdeckt 2017","c","#b98d6e"],["Tau Ceti e",0.538,162.87,0.18,2.13,"≥ 3,9 Erdmassen · entdeckt 2012","c","#a89a8a"],["Tau Ceti f",1.334,636.13,0.16,2.13,"≥ 3,9 Erdmassen · entdeckt 2012","c","#c9a07a"]],"note":"Einer der nächsten sonnenähnlichen Einzelsterne; seine Planeten sind noch nicht endgültig bestätigt. Erster Planet entdeckt 2012 (Radialgeschwindigkeit)."},"HD 209458":{"b":[["HD 209458 b",0.04747,3.5247,0.0,15.47,"0,71 Jupitermassen · entdeckt 1999","p","#d8b48a"]],"note":"Osiris (HD 209458 b) war 1999 der erste Exoplanet, der beim Vorbeiziehen vor seinem Stern beobachtet wurde. Erster Planet entdeckt 1999 (Transitmethode)."},"HD 189733":{"b":[["HD 189733 b",0.03142,2.2186,0.004,12.76,"1,14 Jupitermassen · entdeckt 2005","p","#d8b48a"]],"note":"HD 189733 b erscheint tiefblau – vermutlich regnet es dort bei Stürmen von Tausenden km/h Glas. Erster Planet entdeckt 2005 (Transitmethode)."},"WASP-12":{"b":[["WASP-12 b",0.02293,1.0914,0,19.46,"1,40 Jupitermassen · entdeckt 2008","p","#d8b48a"]],"note":"WASP-12 b kreist so nah um seinen Stern, dass seine Bahn langsam schrumpft – er wird allmählich verschlungen. Erster Planet entdeckt 2008 (Transitmethode)."},"WASP-17":{"b":[["WASP-17 b",0.0515,3.7354,0.028,22.32,"0,49 Jupitermassen · entdeckt 2009","p","#d8b48a"]],"note":"Erster Planet entdeckt 2009 (Transitmethode)."},"WASP-39":{"b":[["WASP-39 b",0.0486,4.0553,0,14.24,"0,28 Jupitermassen · entdeckt 2011","p","#d8b48a"]],"note":"Bei WASP-39 b wies das James-Webb-Teleskop 2022 erstmals Kohlendioxid in der Atmosphäre eines Exoplaneten nach. Erster Planet entdeckt 2011 (Transitmethode)."},"WASP-76":{"b":[["WASP-76 b",0.033,1.8099,0,20.51,"0,92 Jupitermassen · entdeckt 2013","p","#d8b48a"]],"note":"Auf der Nachtseite von WASP-76 b regnet es vermutlich flüssiges Eisen. Erster Planet entdeckt 2013 (Transitmethode)."},"51 Eridani":{"b":[["51 Eri b",14.0,15000.0,0.21,11.21,"2,00 Jupitermassen · entdeckt 2015","p","#d8b48a"]],"note":"51 Eridani b ist ein junger Gasriese, der direkt fotografiert wurde. Erster Planet entdeckt 2015 (direkte Abbildung)."},"Ypsilon Andromedae":{"b":[["Ypsilon Andromedae b",0.05941,4.6172,0.012,11,"≥ 1,78 Jupitermassen · entdeckt 1996","p","#d8b48a"],["Ypsilon Andromedae c",0.83158,241.02,0.247,11,"≥ 10,78 Jupitermassen · entdeckt 1999","p","#c8a078"],["Ypsilon Andromedae d",2.53354,1282.57,0.249,11,"≥ 8,86 Jupitermassen · entdeckt 1999","p","#e0b080"]],"note":"1999 das erste Mehrplanetensystem, das um einen normalen Stern wie die Sonne entdeckt wurde. Erster Planet entdeckt 1996 (Radialgeschwindigkeit)."},"47 Ursae Majoris":{"b":[["47 UMa b",2.1,1078.0,0.032,11,"≥ 2,53 Jupitermassen · entdeckt 1996","p","#d8b48a"],["47 UMa c",3.6,2391.0,0.098,11,"≥ 0,54 Jupitermassen · entdeckt 2001","p","#c8a078"],["47 UMa d",11.6,14002.0,0.16,11,"≥ 1,64 Jupitermassen · entdeckt 2010","p","#e0b080"]],"note":"Erster Planet entdeckt 1996 (Radialgeschwindigkeit)."},"Gliese 436":{"b":[["Gliese 436 b",0.0286,2.6439,0.162,4.05,"25,4 Erdmassen · entdeckt 2004","p","#8fb6d8"]],"note":"Erster Planet entdeckt 2004 (Transitmethode)."},"GJ 1214":{"b":[["Gliese 1214 b",0.01411,1.5804,0,2.74,"8,2 Erdmassen · entdeckt 2009","p","#8fb6d8"]],"note":"GJ 1214 b ist eine »Mini-Neptun«-Welt mit dichter, dunstiger Atmosphäre. Erster Planet entdeckt 2009 (Transitmethode)."},"K2-18":{"b":[["K2-18 c",0.06,8.962,0,3.03,"≥ 7,5 Erdmassen · entdeckt 2017","p","#8fb6d8"],["K2-18 b",0.143,32.9396,0,2.38,"8,0 Erdmassen · entdeckt 2015","p","#b98d6e"]],"note":"Bei K2-18 b fand das James-Webb-Teleskop Methan und Kohlendioxid in der Atmosphäre. Erster Planet entdeckt 2015 (Transitmethode)."},"PSR B1257+12":{"b":[["PSR 1257+12 A",0.19,25.262,0,0.35,"0,02 Erdmassen · entdeckt 1992","p","#c98a6a"],["PSR 1257+12 B",0.36,66.5419,0.019,2.23,"4,3 Erdmassen · entdeckt 1992","p","#b98d6e"],["PSR 1257+12 C",0.46,98.2114,0.025,2.12,"3,9 Erdmassen · entdeckt 1992","p","#a89a8a"]],"note":"Die ersten je entdeckten Exoplaneten (1992) – sie kreisen um einen Pulsar, den Rest einer Supernova. Erster Planet entdeckt 1992 (Pulsar-Timing)."},"HD 10180":{"b":[["HD 10180 c",0.06412,5.7597,0.073,4.14,"≥ 13,2 Erdmassen · entdeckt 2010","p","#8fb6d8"],["HD 10180 d",0.12859,16.357,0.131,3.92,"≥ 12,0 Erdmassen · entdeckt 2010","p","#9fc4e0"],["HD 10180 e",0.2699,49.748,0.051,5.95,"≥ 25,6 Erdmassen · entdeckt 2010","p","#7fa8d0"],["HD 10180 f",0.4929,122.744,0.119,5.6,"≥ 22,9 Erdmassen · entdeckt 2010","p","#8fb6d8"],["HD 10180 g",1.427,604.67,0.263,5.65,"≥ 23,3 Erdmassen · entdeckt 2010","p","#9fc4e0"],["HD 10180 h",3.381,2205.0,0.095,9.99,"≥ 0,21 Jupitermassen · entdeckt 2010","p","#c8a078"]],"note":"Eines der planetenreichsten bekannten Systeme um einen sonnenähnlichen Stern. Erster Planet entdeckt 2010 (Radialgeschwindigkeit)."},"LTT 1445 A":{"b":[["LTT 1445 A b",0.03813,5.3588,0,1.31,"2,9 Erdmassen · entdeckt 2019","p","#c98a6a"],["LTT 1445 A c",0.02661,3.1239,0,1.15,"1,5 Erdmassen · entdeckt 2022","p","#b98d6e"]],"note":"Erster Planet entdeckt 2019 (Transitmethode)."},"AU Microscopii":{"b":[["AU Mic b",0.066,8.4632,0.1,4.2,"0,18 Jupitermassen · entdeckt 2020","p","#8fb6d8"]],"note":"Ein sehr junger Stern (rund 20 Mio. Jahre) mit Staubscheibe und jungen Planeten. Erster Planet entdeckt 2020 (Transitmethode)."},"TOI-270":{"b":[["TOI-270 b",0.0306,3.3601,0,1.24,"Masse unbekannt · entdeckt 2019","p","#c98a6a"],["TOI-270 c",0.0472,5.6602,0,2.42,"Masse unbekannt · entdeckt 2019","p","#b98d6e"],["TOI-270 d",0.0733,11.3801,0,2.13,"Masse unbekannt · entdeckt 2019","p","#a89a8a"]],"note":"Erster Planet entdeckt 2019 (Transitmethode)."},"14 Herculis":{"b":[["14 Her b",2.864,1766.0,0.359,11,"≥ 4,97 Jupitermassen · entdeckt 2002","p","#d8b48a"]],"note":"Erster Planet entdeckt 2002 (Radialgeschwindigkeit)."},"Wolf 1061":{"b":[["Wolf 1061 b",0.03551,4.8876,0,1.09,"≥ 1,4 Erdmassen · entdeckt 2015","p","#c98a6a"],["Wolf 1061 c",0.08427,17.867,0.19,2.22,"≥ 4,3 Erdmassen · entdeckt 2015","p","#b98d6e"],["Wolf 1061 d",0.47,217.21,0.55,null,"≥ 7,7 Erdmassen · entdeckt 2015","p","#a89a8a"]],"note":"Erster Planet entdeckt 2015 (Radialgeschwindigkeit)."},"Luytens Stern":{"b":[["GJ 273 c",0.03647,4.7234,0.17,1.05,"≥ 1,2 Erdmassen · entdeckt 2017","p","#c98a6a"],["GJ 273 b",0.0911,18.6498,0.1,1.79,"≥ 2,9 Erdmassen · entdeckt 2017","p","#b98d6e"]],"note":"Erster Planet entdeckt 2017 (Radialgeschwindigkeit)."},"GJ 357":{"b":[["GJ 357 b",0.035,3.9307,0,1.22,"1,8 Erdmassen · entdeckt 2019","p","#c98a6a"],["GJ 357 c",0.061,9.1247,0,1.96,"≥ 3,4 Erdmassen · entdeckt 2019","p","#b98d6e"],["GJ 357 d",0.204,55.661,0,2.7,"≥ 6,1 Erdmassen · entdeckt 2019","p","#7fa8d0"]],"note":"Erster Planet entdeckt 2019 (Transitmethode)."},"HD 40307":{"b":[["HD 40307 b",0.0475,4.3115,0,2.09,"≥ 3,8 Erdmassen · entdeckt 2008","p","#c98a6a"],["HD 40307 c",0.0812,9.6207,0,2.78,"≥ 6,4 Erdmassen · entdeckt 2008","p","#9fc4e0"],["HD 40307 d",0.134,20.4185,0,3.29,"≥ 8,7 Erdmassen · entdeckt 2008","p","#7fa8d0"],["HD 40307 f",0.2485,51.56,0,2.03,"≥ 3,6 Erdmassen · entdeckt 2012","p","#c9a07a"]],"note":"Erster Planet entdeckt 2008 (Radialgeschwindigkeit)."},"WASP-121":{"b":[["WASP-121 b",0.02544,1.2749,0,20.26,"1,18 Jupitermassen · entdeckt 2015","p","#d8b48a"]],"note":"Erster Planet entdeckt 2015 (Transitmethode)."},"HIP 65426":{"b":[["HIP 65426 b",92.0,230220.4667,0,16.82,"9,00 Jupitermassen · entdeckt 2017","p","#d8b48a"]],"note":"HIP 65426 b war 2022 der erste Exoplanet, den das James-Webb-Teleskop direkt fotografierte. Erster Planet entdeckt 2017 (direkte Abbildung)."},"Kepler-138":{"b":[["Kepler-138 b",0.075,10.3126,0,0.53,"0,07 Erdmassen · entdeckt 2014","p","#c98a6a"],["KOI-314 b",0.091,13.7813,0.05,1.22,"2,0 Erdmassen · entdeckt 2014","p","#b98d6e"],["KOI-314 c",0.128,23.0881,0,1.24,"0,64 Erdmassen · entdeckt 2014","p","#a89a8a"]],"note":"Erster Planet entdeckt 2014 (Transitmethode)."},"TOI-1338":{"b":[["TOI-1338 b",0.4607,95.174,0.088,6.85,"33,0 Erdmassen · entdeckt 2020","p","#d8b48a"]],"note":"TOI-1338 b umkreist zwei Sonnen; entdeckt 2020 von einem Schüler während eines NASA-Praktikums. Erster Planet entdeckt 2020 (Transitmethode)."},"Gliese 486":{"b":[["GJ 486 b",0.01734,1.4671,0,1.31,"2,8 Erdmassen · entdeckt 2021","p","#c98a6a"]],"note":"Erster Planet entdeckt 2021 (Transitmethode)."}}};
EXO.stars.forEach(x=>STARS.push(x));Object.assign(SYS,EXO.sys);
const PLACES=[["Berlin",52.52,13.405],["Hamburg",53.55,9.99],["München",48.14,11.58],["Köln",50.94,6.96],["Wien",48.21,16.37],["Zürich",47.38,8.54],["New York",40.71,-74.01],["Sydney",-33.87,151.21],["Atacama (Chile)",-24.63,-70.4],["Tromsø",69.65,18.96]];

/* Quelle: sternkarte/fakten/03-exoplaneten-abgleich.js */
/* Quellenwerte für bestätigte Exoplaneten, getrennt von ersatzweisen Modellparametern. */
const EXO_MASS_TYP={
  "Mass":"Masse","Msini":"Mindestmasse (M × sin i)","Msin(i)/sin(i)":"Neigungskorrigierte Masse",
  "M-R relationship":"Modellmasse aus Radius"
};
const exoField=(b,k)=>EXOPLANET_QUELLEN[b[0]]?.fields[k];
const exoAnchor=name=>"exo-"+name.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
for(const sys of Object.values(SYS)){
  for(const b of sys.b||[]){
    const q=EXOPLANET_QUELLEN[b[0]];
    if(b[6]!=="p"||!q)continue;
    // Nur bezifferte Archivfelder übernehmen. Der 3D-Modus kann sonst den bisherigen schematischen Platzhalter verwenden.
    for(const [k,i] of [["a",1],["p",2],["e",3],["r",4]])if(q.fields[k])b[i]=q.fields[k][0];
    const mass=q.fields.m;
    b[5]=mass?new Intl.NumberFormat("de-DE",{maximumSignificantDigits:4}).format(mass[0])+" Erdmassen ("+
      (EXO_MASS_TYP[q.mp]||"Archivwert")+")":"Im verwendeten Datenstand nicht angegeben";
  }
}

/* Quelle: quasare/programm/kosmologie.js */
/* ---------- Kosmologie (flaches ΛCDM, H0=67,7, Ωm=0,31) ---------- */
const cosmo=z=>{const N=2000,h=z/N;let dc=0,lt=0;for(let i=0;i<=N;i++){const zz=i*h,E=Math.sqrt(.31*(1+zz)**3+.69),w=i==0||i==N?1:i%2?4:2;dc+=w/E;lt+=w/((1+zz)*E)}return{dc:dc*h/3*14.44e9,lt:lt*h/3*14.44e9}};

/* Quelle: quasare/programm/objektansicht.js */
/* Schematische Quasardarstellung: Das Licht gehört zum aktiven Galaxienkern,
   nicht zum Schwarzen Loch. Jet-Ausrichtungen sind nicht vermessen.
   Wirtsgalaxie gelblich (alte Sterne), Kern blau-weiß (heiße Akkretionsscheibe). */
const QUASAR_JETS=new Map([["3C 273","jet"],["3C 279","blazar"],["OJ 287","blazar"],["Markarian 421","blazar"],["S5 0014+81","blazar"]]);
const quasarJetMode=o=>QUASAR_JETS.get(o.name)||null;

function drawQuasarMarker(g,x,y,r,color,outline=false){
 g.save();g.strokeStyle=color;g.fillStyle=color;g.lineWidth=Math.max(1.1,r*.28);
 g.beginPath();g.moveTo(x,y-r);g.lineTo(x+r,y);g.lineTo(x,y+r);g.lineTo(x-r,y);g.closePath();
 if(outline)g.stroke();else g.fill();g.restore();
}
function drawQuasarVisual(g,o,R,pitch=.29,roll=-.20,t=0,jets=true){
 if(!Number.isFinite(R)||R<=0)return;
 const jet=jets&&quasarJetMode(o),flat=.38+.46*Math.abs(Math.sin(pitch));
 const ellipse=(rx,ry)=>{g.beginPath();g.ellipse(0,0,rx,ry,0,0,Math.PI*2);g.fill()};
 const radial=(r,stops)=>{const a=g.createRadialGradient(0,0,0,0,0,r);for(const [p,c] of stops)a.addColorStop(p,c);return a};
 g.save();g.rotate(roll);
 // Weiche Galaxienkomponente; über den echten Wirt sagt dieses Modell nichts aus.
 g.save();g.scale(1,flat);
 const host=radial(R*2.7,[[0,"rgba(255,232,200,.42)"],[.28,"rgba(225,196,168,.22)"],[.60,"rgba(190,170,160,.09)"],[1,"rgba(190,170,160,0)"]]);
 g.fillStyle=host;ellipse(R*2.7,R*2.7);
 for(let i=0;i<24;i++){
   const k=i/24,a=i*2.39996323+.015*t,r=R*(.38+1.78*k),pr=R*(.014+.037*k);
   g.save();g.translate(Math.cos(a)*r,Math.sin(a)*r);
   g.fillStyle=`rgba(255,232,200,${.04+(i%7)*.012})`;
   ellipse(pr,pr);g.restore();
 }
 g.restore();
 if(jet==="jet"){
   // Explizit asymmetrisch: 3C 273 ist für seinen herausragenden sichtbaren Jet bekannt.
   for(const [length,amp] of [[-R*2.9,1],[R*1.1,.20]]){
     const glow=g.createLinearGradient(0,0,0,length);
     glow.addColorStop(0,`rgba(155,232,255,${amp*.72})`);
     glow.addColorStop(.24,`rgba(106,202,255,${amp*.76})`);
     glow.addColorStop(1,"rgba(106,202,255,0)");
     g.fillStyle=glow;g.beginPath();g.moveTo(-R*.12,0);
     g.quadraticCurveTo(-R*.30,length*.56,R*.035,length);
     g.quadraticCurveTo(R*.16,length*.48,R*.12,0);g.closePath();g.fill();
     g.strokeStyle=glow;g.lineWidth=Math.max(.65,R*.038);
     g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-R*.05,length*.54,R*.035,length);g.stroke();
   }
 }else if(jet==="blazar"){
   // Bei einem fast auf uns gerichteten Jet ist nur die Projektion angedeutet.
   g.save();g.rotate(.26);
   const proj=radial(R*1.33,[[0,"rgba(224,249,255,.92)"],[.28,"rgba(103,206,255,.70)"],[.63,"rgba(89,157,255,.25)"],[1,"rgba(89,157,255,0)"]]);
   g.save();g.scale(1,.51);g.fillStyle=proj;ellipse(R*1.33,R*1.33);g.restore();g.restore();
 }
 const core=R*(1.16+.027*Math.sin(t*1.8));
 g.fillStyle=radial(core,[[0,"#ffffff"],[.17,"#effaff"],[.32,"rgba(165,228,255,.97)"],[.58,"rgba(81,182,255,.56)"],[1,"rgba(90,158,255,0)"]]);
 ellipse(core,core);
 g.strokeStyle="rgba(219,249,255,.64)";g.lineWidth=Math.max(.6,R*.018);
 g.beginPath();g.moveTo(-R*.70,0);g.lineTo(R*.70,0);g.moveTo(0,-R*.70);g.lineTo(0,R*.70);g.stroke();
 g.restore();
}
const QUASAR_STATIC='<svg viewBox="0 0 480 320" width="100%" height="100%" role="img" aria-label="Schematische Ansicht eines Quasars"><defs><radialGradient id="quasar-static-core"><stop stop-color="#fff"/><stop offset=".23" stop-color="#c5eaff"/><stop offset="1" stop-color="#5181e1" stop-opacity="0"/></radialGradient></defs><rect width="480" height="320" fill="#060a1b"/><ellipse cx="240" cy="145" rx="124" ry="48" transform="rotate(-16 240 145)" fill="url(#quasar-static-core)"/><circle cx="240" cy="145" r="44" fill="url(#quasar-static-core)"/></svg>';

/* Räumliches Quasarmodell nach dem vereinheitlichten AGN-Modell (Canvas, ohne WebGL).
   Bestandteile: Akkretionsscheibe (Doppler), Breitlinienwolken, Staubtorus,
   Ionisationskegel ([O III]), Wirtsgalaxie, bei radiolauten Quellen Jets mit
   relativistischem Beaming und Radiokeulen. Größen sind logarithmisch gestaucht:
   real liegen zwischen Scheibe (~0,01 pc) und Galaxie (~10 kpc) sechs Größenordnungen. */
// Radiolaut, Jet aber nicht im Sichtbaren auffällig. Blickwinkel sind nicht vermessen.
const QUASAR_RADIO=new Set(["3C 48","PG 1302-102","Twin Quasar","TON 618"]);
const QUASAR_AXIS={jet:[.62,-.35],blazar:[.09,.4],radio:[.52,.6],quiet:[.5,2.2]};
function quasarModel(o){
 const jet=quasarJetMode(o)||(QUASAR_RADIO.has(o.name)?"radio":null);
 return{jet,kind:jet||"quiet",binary:o.name==="OJ 287",gamma:jet==="blazar"?12:8};
}
function quasarScene(o){
 const M=quasarModel(o),random=seeded(6607+Array.from(o.name||"").reduce((r,c)=>r+c.charCodeAt(0),0));
 const tau=Math.PI*2,gauss=()=>(random()+random()+random()-1.5)*1.15;
 // Achse n (Scheibennormale = Jetrichtung) relativ zur Startkamera (yaw 0, pitch 0,30).
 const [th,ph]=QUASAR_AXIS[M.kind],cp=Math.cos(.30),sp=Math.sin(.30);
 const cam=[0,sp,cp],up=[0,cp,-sp],rt=[1,0,0];
 const n=[0,1,2].map(i=>Math.cos(th)*cam[i]+Math.sin(th)*(Math.cos(ph)*up[i]+Math.sin(ph)*rt[i]));
 const cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const nm=a=>{const l=Math.hypot(...a);return a.map(x=>x/l)};
 const u=nm(cr(n,Math.abs(n[0])<.9?[1,0,0]:[0,0,1])),v=cr(n,u);
 const at=(r,a,h)=>[0,1,2].map(i=>r*(Math.cos(a)*u[i]+Math.sin(a)*v[i])+h*n[i]);
 const stat=[],orb=[];
 // Wirtsgalaxie: alte Sternpopulation (gelblich-weiß), zum Zentrum hin dichter.
 for(let i=0;i<1500;i++){
   const r=3.5*random()**1.8,a=random()*tau,c=Math.acos(2*random()-1);
   stat.push({p:[Math.cos(a)*Math.sin(c)*r,Math.cos(c)*r*.62,Math.sin(a)*Math.sin(c)*r*.85],k:"star",s:.022+random()*.035,a:.10+.16*random()});
 }
 // Staubtorus: dunkle Klumpen; die zum Kern zeigende Innenwand ist heiß (Infrarot).
 for(let i=0;i<560;i++){
   const a=random()*tau,q=random()*tau,R=.95,rr=.30*Math.sqrt(random());
   const p=at(R+rr*Math.cos(q),a,rr*Math.sin(q)*.95);
   stat.push({p,k:"dust",s:.10+random()*.09,a:.55});
   if(Math.cos(q)<-.4&&random()<.45)stat.push({p,k:"ir",s:.05,a:.22});
 }
 // Ionisationskegel (Schmallinienregion, grünes [O III]-Licht), entlang der Achse.
 for(const side of [1,-1])for(let i=0;i<120;i++){
   const h=1.1+random()**.8*1.6,w=h*Math.tan(.5)*Math.sqrt(random());
   stat.push({p:at(w,random()*tau,side*h),k:"oiii",s:.06+random()*.07,a:.05+.07*random()});
 }
 // Akkretionsscheibe: Kepler-Rotation, Temperatur T ~ r^-3/4 (innen heiß und blau-weiß).
 for(let i=0;i<1300;i++){
   const r=.06+.42*random()**1.25;
   orb.push({r,a:random()*tau,h:gauss()*.006,w:.55*r**-1.5,v:.07/Math.sqrt(r),k:r<.16?"disk0":r<.28?"disk1":"disk2",s:.014+.018*random(),a0:.16});
 }
 // Breitlinienwolken: schnelle Gaswolken über und unter der Scheibe (rötliches Hα).
 for(let i=0;i<80;i++){
   const r=.30+.30*random();
   orb.push({r,a:random()*tau,h:gauss()*.07,w:.55*r**-1.5,v:0,k:"blr",s:.035+.03*random(),a0:.22});
 }
 const jets=[];
 if(M.jet){
   const L=M.jet==="blazar"?2.8:3.0,bend=M.jet==="jet"?.25:.12;
   for(const side of [1,-1]){
     const rows=[];
     for(let i=0;i<340;i++){
       const s=.12+(L-.12)*(i+random())/340,inner=s<1.1;
       const w=.025+.05*s+gauss()*.02,a=random()*tau;
       const knot=.55+.45*Math.cos(9*s+side)**2;
       const off=bend*(s/L)**2;
       const p=at(w,a,side*s).map((x,j)=>x+off*u[j]);
       rows.push({p,inner,s:.05+.035*random()+.02*s,a:.42*knot});
     }
     // Radiokeule am Jetende (nicht gebeamt, leuchtet in alle Richtungen).
     if(M.jet!=="blazar")for(let i=0;i<120;i++){
       const r=.42*Math.cbrt(random()),a=random()*tau,c=Math.acos(2*random()-1);
       const p=at(0,0,side*(L+.12)).map((x,j)=>x+bend*u[j]+r*[Math.cos(a)*Math.sin(c),Math.cos(c),Math.sin(a)*Math.sin(c)][j]);
       rows.push({p,lobe:true,s:.10+.08*random(),a:.12+.10*random()});
     }
     jets.push({side,rows});
   }
 }
 const ink={star:"255,236,205",dust:"0,0,0",ir:"255,128,72",oiii:"95,255,170",disk0:"225,240,255",disk1:"175,215,255",disk2:"255,226,180",blr:"255,140,180",jet:"150,140,255",lobe:"170,120,255",sec:"255,250,235"};
 const sprites={};
 for(const k in ink)sprites[k]=quasarParticle(k==="dust"?"rgba(6,5,10,1)":`rgba(${ink[k]},1)`);
 return{M,n,u,v,at,stat,orb,jets,sprites};
}
function quasarParticle(ink){
 const canvas=document.createElement("canvas");canvas.width=canvas.height=32;
 const g=canvas.getContext("2d");if(!g)return null;
 const radial=g.createRadialGradient(16,16,0,16,16,16);
 radial.addColorStop(0,ink);radial.addColorStop(.25,ink.replace(/,1\)$/,",.75)"));radial.addColorStop(1,ink.replace(/,1\)$/,",0)"));
 g.fillStyle=radial;g.fillRect(0,0,32,32);return canvas;
}
function quasarCamera(w,h,view){
 const cy=Math.cos(view.yaw),sy=Math.sin(view.yaw),cp=Math.cos(view.pitch),sp=Math.sin(view.pitch);
 const d=(w<h?11.2:10.4)/view.zoom,F=Math.min(w,h)*1.25;
 const P=(x,y,z)=>{
   const depth=d-(x*sy*cp+y*sp+z*cy*cp);
   if(depth<.14)return null;
   const scale=F/depth;
   return [(x*cy-z*sy)*scale,(x*sy*sp-y*cp+z*cy*sp)*scale,scale,depth];
 };
 P.dir=[sy*cp,sp,cy*cp];return P;
}
// Sichtbarkeit des Kerns: innerhalb ~45° zur Achse frei (Typ 1), ab ~65° vom Torus verdeckt (Typ 2).
function quasarCoreVisibility(mu){return .05+.95*Math.min(1,Math.max(0,(Math.abs(mu)-.42)/(.70-.42)))}
function drawQuasarScene(g,scene,w,h,view,t){
 const P=quasarCamera(w,h,view),ctr=P(0,0,0),R=ctr[2],{M,n,u,v,at,sprites}=scene;
 // Bausteine einzeln abschaltbar (Knöpfe der Objektansicht): view.q.scheibe/torus/kegel/jet/galaxie
 const on=k=>!view.q||view.q[k]!==false,LAYER={star:"galaxie",dust:"torus",ir:"torus",oiii:"kegel"};
 const c=P.dir,mu=n[0]*c[0]+n[1]*c[1]+n[2]*c[2],V=on("torus")?quasarCoreVisibility(mu):1;
 // Relativistisches Beaming: δ = 1/(Γ(1-βμ)), Helligkeit ~ δ^(2+α) mit α ≈ 0,7.
 const beam=(G,m)=>{const b=Math.sqrt(1-1/(G*G));return Math.pow(1/(G*(1-b*m)),2.7)};
 const flash=M.jet&&on("jet")?Math.min(1,beam(M.gamma,mu)/400):0;
 const items=[];
 const add=(p,k,s,a,mode)=>{const q=P(p[0],p[1],p[2]);if(!q||a<.004)return;
   if(Math.abs(q[0])>w*.7||Math.abs(q[1])>h*.75)return;items.push([q[3],q[0],q[1],Math.max(.5,Math.min(k==="star"?3.2:40,q[2]*s)),k,a,mode])};
 for(const o of scene.stat)if(on(LAYER[o.k]))add(o.p,o.k,o.s,o.k==="ir"?o.a*Math.max(.25,1-V*.6):o.a,o.k==="dust"?0:1);
 if(on("scheibe"))for(const o of scene.orb){
   const a=o.a+o.w*t*.35,p=at(o.r,a,o.h);
   let f=1;
   if(o.v){// Doppler der Scheibe: Sichtlinienanteil der Bahngeschwindigkeit
     const tg=[0,1,2].map(i=>-Math.sin(a)*u[i]+Math.cos(a)*v[i]),vl=o.v*(tg[0]*c[0]+tg[1]*c[1]+tg[2]*c[2]);
     f=Math.pow(Math.max(.2,1+3*vl),3);
   }
   add(p,o.k,o.s,Math.min(1,o.a0*f),1);
 }
 if(M.binary&&on("scheibe")){// OJ 287: zweites Schwarzes Loch auf geneigter Bahn, blitzt beim Durchstoßen der Scheibe auf
   const a=t*.45,r=.36,p=[0,1,2].map(i=>r*Math.cos(a)*u[i]+r*Math.sin(a)*(.8*v[i]+.6*n[i])),z=Math.abs(Math.sin(a));
   add(p,"sec",.10+.25*Math.exp(-z*z*60),.9,1);
 }
 if(on("jet"))for(const J of scene.jets){
   const m=J.side*mu,inner=beam(M.gamma,m),outer=beam(1.3,m);
   for(const o of J.rows){
     const I=o.lobe?1:o.inner?Math.min(2.2,.30*Math.pow(inner,.38)):Math.min(1.4,.55*Math.pow(outer,.4));
     add(o.p,o.lobe?"lobe":"jet",o.s*(o.inner?Math.min(1.8,.8+.25*Math.log10(1+inner)):1),o.a*I,1);
   }
 }
 if(on("scheibe")||flash>0)items.push([ctr[3],0,0,0,"core",1,1]);
 items.sort((a,b)=>b[0]-a[0]);
 g.save();g.translate(w/2,h*(h<500?.42:.43));
 const soft=(r,stops,alpha=1)=>{const a=g.createRadialGradient(0,0,0,0,0,r);for(const [p,col] of stops)a.addColorStop(p,col);
   g.globalAlpha=alpha;g.fillStyle=a;g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.fill();g.globalAlpha=1};
 // Diffuses Sternlicht der Wirtsgalaxie
 g.globalCompositeOperation="lighter";
 if(on("galaxie")){g.save();g.scale(1,.72);soft(R*3.4,[[0,"rgba(255,226,190,.20)"],[.3,"rgba(220,190,160,.08)"],[1,"rgba(200,170,150,0)"]]);g.restore()}
 for(const [,x,y,r,k,a,mode] of items){
   if(k==="core"){
     g.globalCompositeOperation="lighter";
     const s=(on("scheibe")?V:0)+1.6*flash;
     soft(R*(.2+.4*flash)*Math.sqrt(s),[[0,"#ffffff"],[.18,"rgba(235,247,255,.95)"],[.45,"rgba(140,205,255,.45)"],[1,"rgba(90,150,255,0)"]],Math.min(1,s));
     soft(R*1.0,[[0,"rgba(160,200,255,.14)"],[1,"rgba(120,160,255,0)"]],Math.min(1,s));
     continue;
   }
   const sp=sprites[k];if(!sp)continue;
   g.globalCompositeOperation=mode?"lighter":"source-over";
   g.globalAlpha=Math.min(1,a);g.drawImage(sp,x-r,y-r,r*2,r*2);
 }
 g.globalAlpha=1;g.globalCompositeOperation="lighter";
 // Beugungskreuz der Teleskopoptik: nur bei punktförmig hellem Kern, fest im Bild (nicht am Objekt).
 const k=Math.min(1.3,(on("scheibe")?V:0)+1.4*flash);
 if(k>.15){g.rotate(-.16);g.strokeStyle=`rgba(210,240,255,${.55*Math.min(1,k)})`;g.lineWidth=Math.max(.8,R*.008);
   const L=R*.75*k;g.beginPath();g.moveTo(-L,0);g.lineTo(L,0);g.moveTo(0,-L);g.lineTo(0,L);g.stroke()}
 g.restore();
}
// Beschreibung für die Objektansicht (passend zum Modell oben)
function quasarCaption(o){
 const M=quasarModel(o);
 let s="Modell nach dem vereinheitlichten AGN-Modell: blau-weiße Akkretionsscheibe (die auf uns zu drehende Seite ist heller), rosa Breitlinienwolken, dunkler Staubtorus, grüne Ionisationskegel ([O III]-Licht), gelbliche Sterne der Wirtsgalaxie. Das Schwarze Loch selbst leuchtet nicht.";
 if(M.jet==="blazar")s+=" Der Jet zeigt fast genau zu uns: Relativistisches Beaming macht ihn um Größenordnungen heller (Blazar). Zur Seite gedreht wird der innere Jet dunkel.";
 else if(M.jet==="jet")s+=" Violett: Jet und Radiokeulen. 3C 273 hat einen der wenigen auch im Sichtbaren erkennbaren Jets; der zu uns gerichtete Jet ist durch Beaming heller als der Gegenjet.";
 else if(M.jet==="radio")s+=" Violett: Jet und Radiokeulen, fast nur im Radiobereich sichtbar (radiolauter Quasar).";
 else s+=" Kein starker Jet bekannt, wie bei den meisten Quasaren (rund 85–90 % sind radioleise).";
 if(M.binary)s+=" Der kleine helle Punkt ist das mutmaßliche zweite Schwarze Loch; beim Durchstoßen der Scheibe blitzt es auf.";
 if(quasarLens(o))s+=" Knopf „Linsenbild“: So erscheint er am Himmel, weil eine Vordergrundgalaxie sein Licht ablenkt ("+quasarLens(o).note+").";
 return s+" Von der Seite verdeckt der Torus den Kern (Typ-2-Quasar).";
}

/* Gravitationslinse (Einsteinkreuz, Twin Quasar): Für jeden Bildpunkt θ wird über die Linsengleichung
   β = θ − α(θ) der Ort β in der Quellebene bestimmt und dort die Helligkeit des Quasars abgelesen
   (Flächenhelligkeit bleibt erhalten, daher entstehen Verstärkung und Bögen von selbst).
   Linse: singuläre isotherme Kugel (α = θ_E·θ/|θ|) plus äußere Scherung γ. Einheiten: Einstein-Radius θ_E. */
const QUASAR_LENS={
 "Einsteinkreuz":{thE:.9,gam:.18,phi:.35,src:[.02,.012],lensCol:[1,.78,.5],lensR:.5,lensI:1.1,note:"Linsengalaxie in z = 0,04, Einstein-Radius ≈ 0,9″"},
 "Twin Quasar":{thE:3,gam:.16,phi:-.2,src:[.42,.12],lensCol:[1,.72,.45],lensR:.35,lensI:.6,note:"Linsengalaxie in z = 0,36 mit Galaxienhaufen, Bildabstand ≈ 6″"}};
const quasarLens=o=>QUASAR_LENS[o.name]||null;
function drawQuasarLens(g,o,w,h,view,cache){
 const L=quasarLens(o);if(!L)return;
 const sc=Math.min(w,h)/(5.2/view.zoom),W=Math.ceil(w/3),H=Math.ceil(h/3);
 if(!cache.c||cache.c.width!==W||cache.c.height!==H){cache.c=document.createElement("canvas");cache.c.width=W;cache.c.height=H;cache.x=cache.c.getContext("2d");cache.img=cache.x.createImageData(W,H)}
 // Quelle per Ziehen verschieben (Drehung der Kamera = Lage des Quasars hinter der Linse)
 const bx=L.src[0]+.55*Math.sin(view.yaw),by=L.src[1]+.55*(view.pitch-.30);
 const c2=Math.cos(2*L.phi)*L.gam,s2=Math.sin(2*L.phi)*L.gam,d=cache.img.data,px=3/sc;
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
   const tx=(i+.5-W/2)*px,ty=(H/2-j-.5)*px,r=Math.hypot(tx,ty)||1e-6;
   const ux=tx-tx/r-(c2*tx+s2*ty)-bx,uy=ty-ty/r-(s2*tx-c2*ty)-by;
   const q=ux*ux+uy*uy;
   const core=4*Math.exp(-q/(2*.018*.018)),host=.035*Math.exp(-q/(2*.16*.16));
   const lens=L.lensI*Math.exp(-Math.pow(r/L.lensR,.6)*2.2);
   const R=core*.85+host*.55+lens*L.lensCol[0],G=core*.95+host*.62+lens*L.lensCol[1],B=core*1.05+host*1.0+lens*L.lensCol[2];
   const k=(j*W+i)*4;d[k]=255*(1-Math.exp(-R*1.4));d[k+1]=255*(1-Math.exp(-G*1.4));d[k+2]=255*(1-Math.exp(-B*1.4));d[k+3]=255;
 }
 cache.x.putImageData(cache.img,0,0);
 g.save();g.imageSmoothingEnabled=true;g.globalCompositeOperation="lighter";
 g.drawImage(cache.c,0,0,w,h);
 // Maßstab in Bogensekunden
 const one=sc/L.thE,bar=one*(L.thE>2?2:.5),lab=L.thE>2?"2″":"0,5″";
 g.globalCompositeOperation="source-over";g.strokeStyle="rgba(220,230,255,.8)";g.lineWidth=1.5;g.beginPath();g.moveTo(24,h-150);g.lineTo(24+bar,h-150);g.stroke();
 g.fillStyle="rgba(220,230,255,.85)";g.font="13px system-ui,sans-serif";g.fillText(lab,24,h-158);
 g.restore();
}

/* Quelle: sternkarte/programm/himmelskoerper-designs.js */
/* Designs aus „Sonnen und Zwergplaneten.html“, in die Kartenansicht eingebettet. */
const uploadedSkyObjects=[
// name, color, size, star, axes, features
["Sonne",[1,.74,.14],.62,1],["Roter Zwerg",[.9,.26,.15],.45,1],["Orangener Zwerg",[1,.5,.13],.55,1],["Weißer Zwerg",[.82,.89,1],.28,1],["Blauer Riese",[.3,.55,1],.72,1],["Roter Überriese",[.95,.32,.1],.8,1],
["Pluto",[.8,.66,.53],.66,0,[1,1,1],1],["Eris",[.86,.86,.84],.65,0,[1,1,1],2],["Haumea",[.84,.86,.9],.62,0,[1,.52,.72],3],["Makemake",[.76,.45,.3],.55,0,[1,.95,1],2],["Ceres",[.55,.52,.5],.45,0,[1,.93,1],4]];
const uploadedSkyHelp=`vec3 h3(vec3 p){return vec3(h(p),h(p+19.1),h(p+47.7));}
float cr(vec3 p,float dens){vec3 i=floor(p-.5);float s=0.;for(int x=0;x<2;x++)for(int y=0;y<2;y++)for(int z=0;z<2;z++){vec3 c=i+vec3(x,y,z),r=h3(c);if(h(c+5.3)<dens){float rad=.18+.3*r.x*r.x,e=length(p-c-.25-.5*h3(c+9.))/rad;e+=(n(p*7.)-.5)*.25;s+=rad*(min(e*e-1.,0.)*.55*step(e,1.)+.28*exp(-((e-1.)*(e-1.)*25.)));}}return s;}
float hgt(vec3 u){float dn=kind==4.?.8:kind==1.?.3:.4;
float v=cr(u*3.,dn*.6)/3.+cr(u*8.+3.,dn)/8.+cr(u*21.+7.,dn)/21.;
v=v*(kind==4.?.5:.28)+fb(u*4.)*.07+fb(u*15.)*.018;
return v;}
`;
const uploadedSkyFragment=`precision highp float;uniform vec2 res;uniform vec3 col,ax,Ld;uniform float R,star,kind,t,zoom;uniform mat3 M;
float invstep(float a,float b,float x){return 1.-smoothstep(a,b,x);}
float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1)),f.x),f.y),f.z);}
float fb(vec3 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p*=2.1;a*=.5;}return s;}
void main(){vec2 q=(2.*gl_FragCoord.xy-res)/min(res.x,res.y)/zoom;
vec3 ro=M*vec3(q,5.)/R/ax,rd=M*vec3(0,0,-1)/R/ax;float A=dot(rd,rd),B=dot(ro,rd),D=B*B-A*(dot(ro,ro)-1.),z=-99.;vec3 o=vec3(0);float opacity=0.;
float d=length(q)/R;
if(D>0.){opacity=1.;float s=(-B-sqrt(D))/A;z=5.-s;vec3 u=normalize(ro+s*rd);
if(star>.5){float f=fb(u*5.+fb(u*3.+t*.15)*2.),k=fb(u*22.-t*.2),mu=sqrt(max(0.,1.-d*d));
o=col*(.35+.65*mu)*(.25+1.1*f+.5*k)+(1.-col)*pow(max(0.,f*1.5-.55),2.);}
else{float H=hgt(u),E=.004;vec3 gr=(vec3(hgt(u+vec3(E,0,0)),hgt(u+vec3(0,E,0)),hgt(u+vec3(0,0,E)))-H)/E;gr-=u*dot(gr,u);
float a1=fb(u*2.5+fb(u*4.)*1.5),a2=fb(u*11.),a3=n(u*60.);vec3 b=col;
if(kind==1.){b=mix(vec3(.55,.37,.26),vec3(.87,.72,.56),smoothstep(.35,.62,a1));
b=mix(b,vec3(.23,.11,.08),invstep(-.06,.16,abs(u.y+.22+(a2-.5)*.4)-.17)*smoothstep(.3,.5,fb(u*2.+8.)));
b=mix(b,vec3(.8,.72,.66),smoothstep(.55,.8,u.y+(a2-.5)*.5));}
else if(kind==3.){b=mix(vec3(.7,.74,.8),vec3(.95,.96,.98),smoothstep(.35,.65,a1));b=mix(b,vec3(.66,.37,.3),invstep(.15,.45,length(u-normalize(vec3(.7,.2,.6)))+(a2-.5)*.3));}
else if(kind==4.){b=mix(vec3(.32,.31,.3),vec3(.58,.55,.52),smoothstep(.3,.68,a1));
vec3 s1=normalize(vec3(.5,.3,.8));float d1=length(u-s1);b=mix(b,vec3(1.,.98,.95),invstep(.01,.055,d1+(a2-.5)*.08));b+=.2*exp(-d1*14.)*a2;}
else b=col*mix(vec3(.72,.66,.62),vec3(1.12,1.12,1.1),smoothstep(.32,.68,a1));
b*=(.75+.5*a2)*(.92+.16*a3);b*=clamp(1.+(H-.065)*3.5,.7,1.3);
vec3 N=normalize(transpose_(M,u/ax)),nb=normalize(transpose_(M,normalize(u-gr*.9)/ax)),L=normalize(Ld);
float dif=max(0.,dot(nb,L))*smoothstep(-.08,.25,dot(N,L));
o=b*(.035+1.25*dif);
if(kind==1.)o+=vec3(.3,.5,.9)*pow(1.-max(0.,N.z),3.)*smoothstep(-.3,.6,dot(N,L))*.6;
o=pow(o,vec3(.95));}}
if(kind==1.&&D<=0.){float rim=exp(-max(0.,d-1.)*38.);o=vec3(.25,.45,.85)*rim*.5*smoothstep(-.5,.8,dot(normalize(q),Ld.xy/max(length(Ld.xy),1e-3)));}
if(star>.5){float an=atan(q.y,q.x);float ray=.8+.5*n(vec3(cos(an)*7.,sin(an)*7.,t*.4));if(D<=0.)o=col*.75*exp(-max(0.,d-1.)*5./ray)*invstep(1.,2.1,d);}
if(kind==3.){vec3 p0=M*vec3(q,0.),p1=M*vec3(0,0,1);if(abs(p1.y)>.001){float s=-p0.y/p1.y,r=length(p0+s*p1)/R;if(abs(r-1.45)<.035&&s>z){o=mix(o,vec3(.62,.62,.68),.7);opacity=max(opacity,.7);}}}
o=clamp(o,0.,1.);gl_FragColor=vec4(o,max(opacity,max(o.r,max(o.g,o.b))));}`.replace("void main",uploadedSkyHelp+"vec3 transpose_(mat3 m,vec3 v){return vec3(dot(m[0],v),dot(m[1],v),dot(m[2],v));}\nvoid main");
const uploadedSkyDesigns = new Map(uploadedSkyObjects.map(o=>[o[0],o]));
const uploadedSkyAliases = new Map([
 ["Orangefarbener Zwerg","Orangener Zwerg"],["Oranger Zwerg","Orangener Zwerg"],
 ["Weisser Zwerg","Weißer Zwerg"],["Roter Ueberriese","Roter Überriese"]
]);
const uploadedSkyCache=new Map();
let uploadedSkyGL;
function uploadedSkyWebGL(){
 if(uploadedSkyGL!==undefined)return uploadedSkyGL;
 uploadedSkyGL=null;
 try{
  const c=document.createElement("canvas");
  const g=c.getContext("webgl",{alpha:true,antialias:false,premultipliedAlpha:true,preserveDrawingBuffer:true});
  if(!g)return null;
  const p=g.createProgram();
  for(const [type,source] of [[g.VERTEX_SHADER,"attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}"],[g.FRAGMENT_SHADER,uploadedSkyFragment]]){
   const shader=g.createShader(type);g.shaderSource(shader,source);g.compileShader(shader);
   if(!g.getShaderParameter(shader,g.COMPILE_STATUS)){g.deleteShader(shader);g.deleteProgram(p);return null}
   g.attachShader(p,shader);g.deleteShader(shader);
  }
  g.bindAttribLocation(p,0,"a");g.linkProgram(p);
  if(!g.getProgramParameter(p,g.LINK_STATUS)){g.deleteProgram(p);return null}
  g.useProgram(p);
  const buffer=g.createBuffer();
  g.bindBuffer(g.ARRAY_BUFFER,buffer);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);
  g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
  const u=Object.fromEntries(["M","res","col","ax","Ld","R","star","kind","t","zoom"].map(k=>[k,g.getUniformLocation(p,k)]));
  c.addEventListener("webglcontextlost",e=>{e.preventDefault();uploadedSkyGL=null;uploadedSkyCache.clear()});
  c.addEventListener("webglcontextrestored",()=>{uploadedSkyGL=undefined;uploadedSkyCache.clear()});
  uploadedSkyGL={g,c,u};
 }catch(e){return null}
 return uploadedSkyGL;
}
function uploadedSkyMatrix(yaw,pitch){
 const a=Math.cos(yaw),b=Math.sin(yaw),e=Math.cos(pitch),f=Math.sin(pitch);
 return [a,0,-b,-b*f,e,-a*f,b*e,f,a*e];
}
function uploadedSkyGpu(record,ctx,o,side,pad,t,m,Ld=[-.65,.4,.65]){
 const {g,c,u}=record,axes=o[4]||[1,1,1];
 if(g.isContextLost())return false;
 if(c.width!==side||c.height!==side){c.width=side;c.height=side}
 g.viewport(0,0,side,side);
 g.uniformMatrix3fv(u.M,false,m);g.uniform2f(u.res,side,side);g.uniform3fv(u.Ld,Ld);g.uniform3fv(u.col,o[1]);g.uniform3fv(u.ax,axes);
 g.uniform1f(u.R,1/pad);g.uniform1f(u.star,o[3]);g.uniform1f(u.kind,o[5]||0);
 g.uniform1f(u.t,t);g.uniform1f(u.zoom,1);g.drawArrays(g.TRIANGLES,0,3);
 if(g.isContextLost()||g.getError()!==g.NO_ERROR)return false;
 ctx.clearRect(0,0,side,side);ctx.drawImage(c,0,0);return true;
}
const uploadedSkyCraters=[
 [.49,.30,.82,.16],[-.44,.40,.80,.24],[-.20,-.26,.94,.18],[.43,-.46,.77,.24],
 [.04,.62,.78,.12],[-.62,-.52,.59,.16],[.27,-.11,.96,.095],[-.19,.12,.97,.11],
 [.77,.16,.62,.12],[-.78,.09,.62,.094],[.59,.70,.40,.19],[.11,-.80,.59,.11],
 [-.10,.41,-.90,.17],[-.55,-.25,-.80,.22],[.36,-.37,-.86,.13]
];
const uploadedSkySmooth=(lo,hi,x)=>{const a=Math.max(0,Math.min(1,(x-lo)/(hi-lo)));return a*a*(3-2*a)};
function uploadedSkyCpu(ctx,o,side,pad,t,m,Ld=[-.655,.403,.655]){
 const frame=ctx.createImageData(side,side),pixels=frame.data,axes=o[4]||[1,1,1],kind=o[5]||0,star=o[3];
 const [ax,ay,az]=axes,[a,b,c,d,e,f,g,h,i]=m;
 const dx=-g/ax,dy=-h/ay,dz=-i/az,A=dx*dx+dy*dy+dz*dz;
 const base=o[1],edge=.9*2*pad/side;
 for(let y=0;y<side;y++)for(let x=0;x<side;x++){
  const qx=pad*(2*(x+.5)/side-1),qy=pad*(1-2*(y+.5)/side),dd=Math.hypot(qx,qy);
  const rx=(a*qx+d*qy+g*5)/ax,ry=(b*qx+e*qy+h*5)/ay,rz=(c*qx+f*qy+i*5)/az;
  const B=rx*dx+ry*dy+rz*dz,disc=B*B-A*(rx*rx+ry*ry+rz*rz-1);
  let rr=0,gg=0,bb=0,alpha=0,zz=-99;
  if(disc>=0){
   const ray=(-B-Math.sqrt(disc))/A,ux=rx+ray*dx,uy=ry+ray*dy,uz=rz+ray*dz;
   zz=5-ray;alpha=uploadedSkySmooth(0,edge*Math.sqrt(A),Math.sqrt(disc)/A);
   const granule=Math.sin(87*ux+47*uz+2*Math.sin(29*uy)+t*.7)*Math.sin(79*uy-62*uz+1.6*Math.sin(31*ux)-t*.54);
   const field=Math.sin(11*ux+4*uz+2.7*Math.sin(8*uy))*Math.cos(10*uy-7*uz+.8*Math.sin(19*ux));
   const ridge=Math.sin(25*ux+8*uy+3*Math.sin(22*uz))*Math.sin(29*uy-8*uz);
   if(star){
    const glow=(.46+.54*Math.sqrt(Math.max(0,1-dd*dd)))*(.91+.21*field+.16*ridge+.12*granule);
    rr=base[0]*glow;gg=base[1]*glow;bb=base[2]*glow;
   }else{
    const tx=ux/ax,ty=uy/ay,tz=uz/az,il=1/Math.hypot(tx,ty,tz);
    const nx=(a*tx+b*ty+c*tz)*il,ny=(d*tx+e*ty+f*tz)*il,nz=(g*tx+h*ty+i*tz)*il;
    let light=.065+1.19*Math.max(0,Ld[0]*nx+Ld[1]*ny+Ld[2]*nz);
    let tex=.9+.14*field+.10*ridge+.05*granule;
    rr=base[0];gg=base[1];bb=base[2];
    if(kind===1){
     const belt=1-uploadedSkySmooth(.10,.30,Math.abs(uy+.23+.14*field));
     rr-=.27*belt;gg-=.28*belt;bb-=.27*belt;
    }else if(kind===3){
     const marking=1-uploadedSkySmooth(.10,.48,Math.hypot(ux-.74,uy-.21,uz-.63)+.09*ridge);
     rr-=.18*marking;gg-=.44*marking;bb-=.53*marking;
    }else if(kind===4){
     for(const [sx,sy,sz,r] of uploadedSkyCraters){
      const crater=Math.hypot(ux-sx,uy-sy,uz-sz)/r+.065*ridge;
      if(crater<1.3)tex-=.37*(1-uploadedSkySmooth(.1,1,crater))-.22*Math.max(0,1-Math.abs(crater-1)*5);
     }
     const spot=1-uploadedSkySmooth(.025,.079,Math.hypot(ux-.51,uy-.30,uz-.81)+.024*ridge);
     rr+=(1-rr)*spot;gg+=(.97-gg)*spot;bb+=(.92-bb)*spot;
    }
    const haze=kind===1?.19*(1-Math.max(0,nz))**3:0;
    rr=rr*tex*light+.30*haze;gg=gg*tex*light+.50*haze;bb=bb*tex*light+.90*haze;
   }
  }else if(star&&dd<2.1){
   const a=Math.atan2(qy,qx),ray=.9+.22*Math.sin(14*a+.4*t)+.12*Math.cos(21*a-.2*t);
   alpha=.67*Math.exp(-Math.max(0,dd-1)*5/ray)*(1-uploadedSkySmooth(1,2.1,dd));
   [rr,gg,bb]=base;
  }else if(kind===1&&dd<1.19){
   const ll=Math.hypot(Ld[0],Ld[1])||1,ray=(qx*Ld[0]+qy*Ld[1])/ll/(dd||1);
   alpha=.43*Math.exp(-Math.max(0,dd-1)*38)*uploadedSkySmooth(-.5,.8,ray);
   rr=.25;gg=.45;bb=.85;
  }
  if(kind===3&&Math.abs(h)>.001){
   const depth=-(b*qx+e*qy)/h,rd=Math.hypot(qx,qy,depth);
   const ring=.7*(1-uploadedSkySmooth(.025,.048,Math.abs(rd-1.45)));
   if(depth>zz&&ring>0){
    const gain=ring/(alpha*(1-ring)+ring);
    rr+=(.62-rr)*gain;gg+=(.62-gg)*gain;bb+=(.68-bb)*gain;alpha+=(1-alpha)*ring;
   }
  }
  if(alpha>0){const j=(y*side+x)*4;pixels[j]=rr*255;pixels[j+1]=gg*255;pixels[j+2]=bb*255;pixels[j+3]=alpha*255}
 }
 ctx.putImageData(frame,0,0);
}
// light: Richtung zur Sonne im Bild (rechts, oben, zum Betrachter); ohne Angabe fällt das Licht von links oben ein
function drawUploadedSkyDesign(ctx,name,x,y,r,t=0,yaw=0,pitch=0,light=null){
 const o=uploadedSkyDesigns.get(uploadedSkyAliases.get(name)||name);
 if(!ctx||!o||!(r>0)||![x,y,r].every(Number.isFinite))return false;
 if(o[3]&&o[0]!=="Sonne")return drawStellarDesign(ctx,o,o[0],x,y,r,t,yaw,pitch);
 const lr=light&&Math.hypot(light[0],light[1],light[2]),Ld=lr>1e-6?light.map(v=>v/lr):[-.65,.4,.65];
 const card=uploadedSkyCache.get(o[0])||{},star=o[3],kind=o[5]||0,pad=star?2.12:kind===3?1.54:kind===1?1.2:1.04;
 // Mit WebGL in voller Bildschirmauflösung (sonst wird das Bild hochskaliert und unscharf), ohne WebGL klein, weil die CPU jedes Pixel rechnet
 const gl=uploadedSkyWebGL(),want=Math.ceil(r*2*pad*Math.min(2,window.devicePixelRatio||1)/32)*32,side=gl?Math.max(64,Math.min(1024,want)):r<28?64:r<70?96:112;
 const quant=n=>Number.isFinite(n)?Math.round(n*120)/120:0;
 const a=quant(yaw),p=quant(pitch)+(kind===3?.24:0),time=star&&Number.isFinite(t)?Math.floor(t*12)/12:0;
 const key=[side,a,p,time,Boolean(gl),...Ld.map(v=>Math.round(v*60))].join("/");
 if(!card.c){card.c=document.createElement("canvas");card.ctx=card.c.getContext("2d");if(!card.ctx)return false;uploadedSkyCache.set(o[0],card)}
 if(card.key!==key){
  if(card.c.width!==side||card.c.height!==side){card.c.width=side;card.c.height=side}
  const matrix=uploadedSkyMatrix(a,p);
  let rendered=false;
  if(gl)try{rendered=uploadedSkyGpu(gl,card.ctx,o,side,pad,time,matrix,Ld)}catch(e){}
  if(!rendered)uploadedSkyCpu(card.ctx,o,side,pad,time,matrix,Ld);
  card.key=key;
 }
 ctx.drawImage(card.c,x-r*pad,y-r*pad,r*2*pad,r*2*pad);return true;
}

// Schematische Photosphären: vorhandene Paletten, räumliche Textur statt einer Bildschirm-Schablone.
const stellarExtra=new Map([
 ["Blauweißer Stern",["Blauweißer Stern",[.69,.82,1],.6,1]],
 ["Gelbweißer Stern",["Gelbweißer Stern",[1,.87,.61],.59,1]],
 ["Orangefarbener Riese",["Orangefarbener Riese",[1,.61,.27],.72,1]],
 ["Roter Riese",["Roter Riese",[1,.44,.2],.74,1]],
 ["Stern",["Stern",[.89,.9,.98],.62,1]]
]);
const stellarMaterial={
 "Roter Zwerg":[10,.30,.34,.28], "Orangener Zwerg":[12,.28,.26,.23],
 "Weißer Zwerg":[18,.12,.02,.14], "Blauer Riese":[15,.22,.07,.29],
 "Roter Überriese":[4,.38,.53,.45], "Blauweißer Stern":[15,.21,.05,.22],
 "Gelbweißer Stern":[11,.24,.21,.22], "Orangefarbener Riese":[6,.34,.37,.31],
 "Roter Riese":[5,.36,.44,.34], "Stern":[11,.22,.15,.23]
};
const stellarHighCache=new Map();
const stellarTypes=/^([OBAFGKM])([0-9.]*)\s*(IA\+|IAB|IA|IB|III|II|IV|VII|VI|V|I)?/;
function stellarModelFor(o){
 const spectrum=String(o.sp||"").trim().toUpperCase();
 if(/^D[ABCOQXZ]/.test(spectrum))return "Weißer Zwerg";
 if(/^W[CRN] ?[0-9CNO]?/.test(spectrum))return "Blauer Riese";
 if(/^(?:C-|R\d|N\d|S\d)/.test(spectrum))return "Roter Riese";
 const type=stellarTypes.exec(spectrum);
 if(!type)return "Stern";
 const [,letter,,lum]=type;
 if((letter==="M"||letter==="K")&&/^I(?:A\+|AB|A|B)?$/.test(lum||""))return "Roter Überriese";
 if((letter==="O"||letter==="B")&&/^I(?:A\+|AB|A|B|I|II)?$/.test(lum||""))return "Blauer Riese";
 if(letter==="M")return lum==="II"||lum==="III"||lum==="IV"?"Roter Riese":"Roter Zwerg";
 if(letter==="K")return lum==="II"||lum==="III"||lum==="IV"?"Orangefarbener Riese":"Orangener Zwerg";
 if("OBA".includes(letter))return "Blauweißer Stern";
 return "Gelbweißer Stern";
}
let stellarNoiseSeed=0;
function stellarHash(x,y,z){
 let n=(Math.imul(x,73856093)^Math.imul(y,19349663)^Math.imul(z,83492791)^stellarNoiseSeed)>>>0;
 n=Math.imul(n^(n>>>16),0x45d9f3b);
 n=Math.imul(n^(n>>>16),0x45d9f3b);
 return ((n^(n>>>16))>>>0)/4294967295;
}
function stellarNoise(x,y,z){
 const a=Math.floor(x),b=Math.floor(y),c=Math.floor(z);
 let u=x-a,v=y-b,w=z-c;
 u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);
 const p=stellarHash(a,b,c),q=stellarHash(a,b+1,c),r=stellarHash(a,b,c+1),s=stellarHash(a,b+1,c+1);
 const l=p+u*(stellarHash(a+1,b,c)-p),m=q+u*(stellarHash(a+1,b+1,c)-q);
 const i=r+u*(stellarHash(a+1,b,c+1)-r),j=s+u*(stellarHash(a+1,b+1,c+1)-s);
 return (1-w)*(l+v*(m-l))+w*(i+v*(j-i));
}
function stellarFrame(ctx,o,objectName,side,pad,m){
 const image=ctx.createImageData(side,side),px=image.data;
 const [a,b,c,d,e,f,g,h,i]=m;
 const [scale,contrast,cloud,glow]=stellarMaterial[o[0]],base=o[1],delta=2*pad/side;
 stellarNoiseSeed=2166136261;
 for(const ch of objectName)stellarNoiseSeed=Math.imul(stellarNoiseSeed^ch.codePointAt(0),16777619);
 for(let iy=0;iy<side;iy++)for(let ix=0;ix<side;ix++){
  const x=(ix+.5-side*.5)*delta,y=(side*.5-iy-.5)*delta,d2=x*x+y*y,dist=Math.sqrt(d2);
  if(dist>=pad-.005)continue;
  const j=(iy*side+ix)*4;
  if(dist<=1){
   const z=Math.sqrt(1-d2),ux=a*x+d*y+g*z,uy=b*x+e*y+h*z,uz=c*x+f*y+i*z;
   const field=stellarNoise(3.2*ux+14,3.2*uy-3,3.2*uz+4);
   const patch=stellarNoise(6.7*ux+3*field,6.7*uy+3*field+11,6.7*uz-3*field);
   const cells=stellarNoise(scale*ux+2*patch,scale*uy+19,scale*uz+3*patch);
   const fine=stellarNoise(3.2*scale*ux-17,3.2*scale*uy+4,3.2*scale*uz);
   const dust=stellarNoise(47*ux+21,47*uy-3,47*uz+5);
   const granule=.64*fine+.36*dust;
   const mesh=.55*cells+.45*granule;
   const core=(.58+.46*z)*(1+contrast*.89*(2*mesh-1)+cloud*.53*(patch-.5));
   const hot=uploadedSkySmooth(.36,.88,.42*cells+.35*granule+.23*field)*(.27+.42*cloud)*(.42+.58*z);
   const limb=(1-z)*(1-z)*.12;
   px[j]=(base[0]*core+(1-base[0])*.35*hot+limb*base[0])*255;
   px[j+1]=(base[1]*core+(1-base[1])*.91*hot+limb*.62*base[1])*255;
   px[j+2]=(base[2]*core+(1-base[2])*.81*hot+limb*.35*base[2])*255;
   px[j+3]=255;
  }else{
   const theta=Math.atan2(y,x),c1=Math.cos(theta),s1=Math.sin(theta);
   const rx=a*c1+d*s1,ry=b*c1+e*s1,rz=c*c1+f*s1;
   const ray=stellarNoise(rx*8+23,ry*8,rz*8-5);
   const edge=Math.exp(-(dist-1)*25);
   const halo=Math.exp(-(dist-1)*(5.7+5*glow)/(.62+.76*ray));
   const alpha=(.27*edge+glow*halo)* (1-uploadedSkySmooth(1.34,pad-.025,dist));
   px[j]=(base[0]*.91+.06)*255;
   px[j+1]=(base[1]*.83+.08)*255;
   px[j+2]=(base[2]*.74+.12)*255;
   px[j+3]=alpha*255;
  }
 }
 ctx.putImageData(image,0,0);
}
function drawStellarDesign(ctx,o,key,x,y,r,t,yaw,pitch,quality=0){
 if(!ctx||!o||!(r>0)||![x,y,r].every(Number.isFinite))return false;
 const steady=typeof REDUCED!=="undefined"&&REDUCED.matches;
 const time=steady||!Number.isFinite(t)?0:Math.floor(t*6)/6;
 const angle=Number.isFinite(yaw)?yaw:0,tilt=Number.isFinite(pitch)?pitch:0;
 const turn=Math.round((angle+time*.078)*120)/120,up=Math.round(tilt*120)/120;
 const side=quality===2?Math.max(240,Math.min(384,Math.ceil(r*3.3/16)*16)):quality===1?184:r<28?72:r<74?112:152;
 const pad=1.56,entryKey=o[0]+":"+key;
 const stamp=side+"/"+turn+"/"+up;
 let entry=stellarHighCache.get(entryKey);
 if(!entry){
  const c=document.createElement("canvas"),g=c.getContext("2d");
  if(!g)return false;
  entry={c,g};
 }else stellarHighCache.delete(entryKey);
 stellarHighCache.set(entryKey,entry);
 if(stellarHighCache.size>12)stellarHighCache.delete(stellarHighCache.keys().next().value);
 if(entry.stamp!==stamp){
  if(entry.c.width!==side||entry.c.height!==side){entry.c.width=side;entry.c.height=side}
  stellarFrame(entry.g,o,key,side,pad,uploadedSkyMatrix(turn,up));entry.stamp=stamp;
 }
 ctx.drawImage(entry.c,x-r*pad,y-r*pad,r*2*pad,r*2*pad);
 return true;
}
function drawHighDetailStar(ctx,o,x,y,r,t=0,yaw=0,pitch=0,quality=0){
 if(!o||o.t!=="star"||o.name==="Sonne")return false;
 const model=stellarModelFor(o);
 return drawStellarDesign(ctx,uploadedSkyDesigns.get(model)||stellarExtra.get(model),o.name||model,x,y,r,t,yaw,pitch,quality);
}

let stellarDetail=null;
function isStellarDetail(o){return o?.t==="star"&&o.name!=="Sonne"}
function stellarDetailOpen(o){
 if(!isStellarDetail(o))return false;
 const knownType=String(o.sp||"").trim();
 const typeText=/^[OBAFGKM]\b|^[OBAFGKM]\d|^D[ABCOQXZ]|^W[CRN]|^(?:C-|R\d|N\d|S\d)/i.test(knownType)?knownType:"nicht hinterlegt";
 return openObjectDetail(o,{
  heading:"Stern · 3D-Nahansicht",stats:`Spektraltyp: ${typeText}${o.dist>0?" · "+fly(o.dist):""}`,
  label:"Drehbares, schematisches Sternmodell",note:o.facts?.radEq?`Äquatorradius: ${nf(o.facts.radEq,3)} × Sonnenradius · Polradius: ${nf(o.facts.radPol,3)} × Sonnenradius. Das Modell ist schematisch; es bildet die Abplattung nicht nach.`:"Farben, Oberflächenmuster und Größe sind illustrativ. Keine Teleskopaufnahme.",
  animate:false,stellar:true,backLabel:Object.hasOwn(SYS,o.name)?"Zum System":"Zum Himmel",
  onBack:()=>document.getElementById("stellarDetailButton"),draw:(g,x,y,r,t,yaw,pitch,q)=>drawHighDetailStar(g,o,x,y,r,t,yaw,pitch,q)
 });
}
function openObjectDetail(o,view){
 if(!stellarDetail)stellarDetail=stellarDetailCreate();
 const v=stellarDetail;
 v.view=view;v.yaw=.12;v.pitch=.2;v.zoom=1;v.last="";
 v.title.textContent=o.name;v.kind.textContent=view.heading;v.stats.textContent=view.stats;
 v.canvas.setAttribute("aria-label",view.label);v.note.textContent=" "+view.note;v.back.textContent=view.backLabel;
 if(!v.el.open){
  try{v.el.showModal()}catch{v.view=null;return false}
 }
 v.paint(0);
 if(view.animate&&!v.raf&&!REDUCED.matches)v.raf=requestAnimationFrame(v.tick);
 v.back.focus({preventScroll:true});
 return true;
}
function stellarDetailCreate(){
 const el=document.createElement("dialog");el.id="starDetail";el.setAttribute("aria-labelledby","starDetailTitle");el.setAttribute("aria-describedby","starDetailHint");
 el.innerHTML='<header><div class="star-detail-kind"></div><h2 id="starDetailTitle"></h2><p id="starDetailStats"></p></header><canvas class="star-detail-viewport" role="img" aria-label="Drehbares, schematisches Sternmodell"></canvas><footer><div><p id="starDetailHint"><strong>Schematisch, nicht maßstäblich.</strong><span id="starDetailNote"></span></p><p class="star-detail-help">Ziehen zum Drehen, zwei Finger oder Mausrad zum Zoomen.</p><button id="starDetailBack" class="chip" type="button">Zum System</button></div><div class="star-detail-keys" role="group" aria-label="Objektkamera"><button type="button" class="chip" data-star-cam="in" aria-label="Hineinzoomen">+</button><button type="button" class="chip" data-star-cam="out" aria-label="Herauszoomen">−</button><button type="button" class="chip" data-star-cam="reset">Kamera zurücksetzen</button></div></footer>';
 document.body.append(el);
 const canvas=el.querySelector("canvas"),g=canvas.getContext("2d");
 const v={el,canvas,kind:el.querySelector(".star-detail-kind"),note:el.querySelector("#starDetailNote"),title:el.querySelector("h2"),stats:el.querySelector("#starDetailStats"),back:el.querySelector("#starDetailBack"),view:null,yaw:0,pitch:0,zoom:1,raf:0,frame:0,settle:0,wheel:false,last:"",ptr:new Map()};
 if(!g)canvas.insertAdjacentHTML("afterend",'<p class="star-detail-unavailable">Die Vorschau benötigt Canvas-Unterstützung. Die übrigen Sterninformationen bleiben verfügbar.</p>');
 const clamp=(val,min,max)=>Math.max(min,Math.min(max,val));
 const dist=()=>{const [a,b]=v.ptr.values();return a&&b?Math.hypot(a[0]-b[0],a[1]-b[1]):0};
 v.paint=now=>{
  if(!el.open||!g||!v.view)return;
  const w=canvas.clientWidth,h=canvas.clientHeight,dp=Math.min(devicePixelRatio||1,2);
  if(w<1||h<1)return;
  const time=!v.view.animate||REDUCED.matches?0:Math.floor(now/160)*.16;
  const quality=v.view.stellar?(v.ptr.size||v.wheel?1:2):0;
  const key=[w,h,dp,v.yaw,v.pitch,v.zoom,time,quality].join("/");
  if(key===v.last)return;
  v.last=key;
  const pw=Math.round(w*dp),ph=Math.round(h*dp);
  if(canvas.width!==pw||canvas.height!==ph){canvas.width=pw;canvas.height=ph}
  g.setTransform(dp,0,0,dp,0,0);g.clearRect(0,0,w,h);
  v.view.draw(g,w*.5,h*.5,Math.min(w,h)*.265*v.zoom,time,v.yaw,v.pitch,quality);
 };
 v.tick=now=>{
  v.raf=0;if(!el.open)return;v.paint(now);if(v.view?.animate&&!REDUCED.matches)v.raf=requestAnimationFrame(v.tick);
 };
 const update=()=>{if(!v.frame)v.frame=requestAnimationFrame(now=>{v.frame=0;v.paint(now)});};
 const rotate=(dx,dy)=>{v.yaw+=dx;v.pitch=clamp(v.pitch+dy,-1.45,1.45);update()};
 const zoom=mul=>{v.zoom=clamp(v.zoom*mul,.56,1.82);update()};
 const action=k=>{
  if(k==="left")rotate(-.22,0);else if(k==="right")rotate(.22,0);
  else if(k==="up")rotate(0,.15);else if(k==="down")rotate(0,-.15);
  else if(k==="in")zoom(1.2);else if(k==="out")zoom(1/1.2);
  else if(k==="reset"){v.yaw=.12;v.pitch=.2;v.zoom=1;update()}
 };
 const returnToAtlas=()=>{if(!el.open)return;const onBack=v.view?.onBack;el.close();onBack?.()?.focus({preventScroll:true})};
 el.addEventListener("close",()=>{cancelAnimationFrame(v.raf);cancelAnimationFrame(v.frame);clearTimeout(v.settle);v.raf=v.frame=v.settle=0;v.wheel=false;v.ptr.clear();v.view=null;v.last=""});
 el.addEventListener("cancel",e=>{e.preventDefault();returnToAtlas()});
 v.back.onclick=returnToAtlas;
 el.querySelectorAll("[data-star-cam]").forEach(b=>b.onclick=()=>action(b.dataset.starCam));
 el.addEventListener("keydown",e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  if(e.key==="Escape"){e.preventDefault();e.stopPropagation();returnToAtlas();return}
  const move={ArrowLeft:"left",ArrowRight:"right",ArrowUp:"up",ArrowDown:"down", "+":"in","=":"in","-":"out",Home:"reset"}[e.key];
  if(move){e.preventDefault();e.stopPropagation();action(move)}
 });
 canvas.addEventListener("pointerdown",e=>{
  if(e.button!==0||v.ptr.size>=2)return;canvas.setPointerCapture(e.pointerId);v.ptr.set(e.pointerId,[e.clientX,e.clientY]);
 });
 canvas.addEventListener("pointermove",e=>{
  const before=v.ptr.get(e.pointerId);if(!before)return;
  const old=dist();v.ptr.set(e.pointerId,[e.clientX,e.clientY]);
  if(v.ptr.size===2){const next=dist();if(old>10&&next>10)zoom(clamp(next/old,.8,1.25));return}
  const speed=4.2/Math.max(240,Math.min(canvas.clientWidth,canvas.clientHeight));
  rotate((before[0]-e.clientX)*speed,(e.clientY-before[1])*speed);
 });
 for(const type of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(type,e=>{if(v.ptr.delete(e.pointerId)&&!v.ptr.size)update()});
 canvas.addEventListener("wheel",e=>{if(!e.deltaY||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;e.preventDefault();v.wheel=true;clearTimeout(v.settle);v.settle=setTimeout(()=>{v.wheel=false;update()},130);zoom(Math.exp(clamp(-e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?canvas.clientHeight:1),-120,120)*.002))},{passive:false});
 addEventListener("resize",update);
 addEventListener("blur",()=>{v.ptr.clear();update()});
 REDUCED.addEventListener?.("change",()=>{if(el.open){update();if(v.view?.animate&&!REDUCED.matches&&!v.raf)v.raf=requestAnimationFrame(v.tick)}});
 return v;
}

function externalBodySpec(host,b){
 if(!host||host.name==="Sonne"||!["star","bh"].includes(host.t)||!b?.[0])return null;
 const code=b[6], kind={p:"Exoplanet",c:"Planetenkandidat · im Katalog nicht bestätigt",s:"Begleitstern",w:"Weißer Zwerg"}[code];
 if(typeof kind!=="string")return null;
 return {code,name:b[0],host:host.name,kind,planet:code==="p"||code==="c"};
}
function drawExternalPlanet(ctx,x,y,r,yaw,pitch,candidate){
 const edge=r*.025;
 ctx.save();ctx.translate(x,y);
 const shade=ctx.createRadialGradient(-r*.36,-r*.32,r*.10,0,0,r);
 shade.addColorStop(0,"#aeb4bb");shade.addColorStop(.58,"#616b77");shade.addColorStop(1,"#303a47");
 ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fillStyle=shade;ctx.fill();ctx.clip();
 const [a,b,c,d,e,f,g,h,i]=uploadedSkyMatrix(yaw,pitch);
 const drawCurve=points=>{
  let prev=null;ctx.beginPath();
  for(const [u,v,w] of points){
   const depth=g*u+h*v+i*w,px=(a*u+b*v+c*w)*r,py=-(d*u+e*v+f*w)*r;
   if(depth<0){prev=null;continue}
   if(prev)ctx.lineTo(px,py);else ctx.moveTo(px,py);
   prev=[px,py];
  }
  ctx.stroke();
 };
 ctx.strokeStyle=candidate?"rgba(255,215,150,.52)":"rgba(206,223,246,.55)";
 ctx.lineWidth=Math.max(.65,r*.0035);
 const ang=step=>step*Math.PI/180;
 for(let lat=-60;lat<=60;lat+=30){
  const ph=ang(lat),cph=Math.cos(ph),sph=Math.sin(ph),pts=[];
  for(let lon=0;lon<=360;lon+=4){const th=ang(lon);pts.push([cph*Math.cos(th),sph,cph*Math.sin(th)])}
  drawCurve(pts);
 }
 for(let lon=0;lon<360;lon+=30){
  const th=ang(lon),cth=Math.cos(th),sth=Math.sin(th),pts=[];
  for(let lat=-90;lat<=90;lat+=3){const ph=ang(lat),cph=Math.cos(ph);pts.push([cph*cth,Math.sin(ph),cph*sth])}
  drawCurve(pts);
 }
 ctx.restore();ctx.save();
 ctx.strokeStyle=candidate?"#e8c283":"#b9c9de";ctx.lineWidth=Math.max(1,edge*.46);
 if(candidate)ctx.setLineDash([6,5]);
 ctx.beginPath();ctx.arc(x,y,r+edge*.2,0,Math.PI*2);ctx.stroke();ctx.restore();
}
function externalBodyOpen(host,b){
 const item=externalBodySpec(host,b);
 if(!item||BH3.full)return false;
 const subject={name:item.name};
 const label=item.planet?"Drehbares schematisches Kugelmodell":"Drehbares schematisches Modell eines Sternbegleiters";
 const note=item.planet?"Die neutrale Kugel ist ein Platzhalter. Sie macht keine Aussage über Form, Farbe, Oberfläche oder Atmosphäre.":"Farbe, Oberflächenmuster und Größe sind illustrativ. Keine Teleskopaufnahme.";
 const material=item.code==="w"?uploadedSkyDesigns.get("Weißer Zwerg"):stellarExtra.get("Stern");
 return openObjectDetail(subject,{
  heading:item.kind+" · 3D-Nahansicht", stats:"System: "+item.host, label, note, animate:false,stellar:!item.planet,
  backLabel:"Zum System", onBack:()=>{
    if(st.sel!==host)return null;
    const target=info.querySelector(".sys button.on");
    unfocus(true);
    return target||document.getElementById("stellarDetailButton");
  }, draw:(g,x,y,r,t,yaw,pitch,q)=>{
    if(item.planet)drawExternalPlanet(g,x,y,r,yaw,pitch,item.code==="c");
    else drawStellarDesign(g,material,item.name,x,y,r,t,yaw,pitch,q);
  }
 });
}

/* Quelle: sternkarte/programm/01-katalog-und-zeichnen.js */
/* ---------- Objekte ---------- */
const vec=(ra,dec)=>{const a=ra*15*D,d=dec*D;return[Math.cos(d)*Math.cos(a),Math.cos(d)*Math.sin(a),Math.sin(d)]};
const OBJ=[];
STARS.forEach(s=>OBJ.push({t:"star",name:s[0],ra:s[1],dec:s[2],mag:s[3],dist:s[4],rad:s[5],sp:s[6],con:s[7],facts:s[8],v:vec(s[1],s[2])}));
BHS.forEach(b=>OBJ.push({t:"bh",name:b[0],ra:b[1],dec:b[2],dist:b[3],mass:b[4],where:b[5],note:b[6],v:vec(b[1],b[2])}));
QSOS.forEach(q=>{const c=cosmo(q[3]);OBJ.push({t:"qso",name:q[0],ra:q[1],dec:q[2],z:q[3],mag:q[4],mass:q[5],note:q[6],msrc:q[7]||"",lt:c.lt,dist:c.dc,v:vec(q[1],q[2])})});
const SUN={t:"sun",name:"Sonne",v:[1,0,0],mag:-26.7};OBJ.push(SUN);
const byName=Object.fromEntries(OBJ.map(o=>[o.name,o]));

let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const gauss=()=>Math.sqrt(-2*Math.log(rnd()+1e-9))*Math.cos(2*Math.PI*rnd());
let BG=[];for(let i=0;i<1400;i++){const z=2*rnd()-1,a=2*Math.PI*rnd(),r=Math.sqrt(1-z*z);BG.push([r*Math.cos(a),r*Math.sin(a),z,3.6+rnd()*rnd()*3.2,rnd()])}
const MW=[];{const aG=192.85948*D,dG=27.12825*D,lN=122.93192*D;
for(let i=0;i<3200;i++){let l=rnd()*2*Math.PI;if(rnd()<.35)l=gauss()*.6;const b=gauss()*(rnd()<.7?.07:.16)*(1+.6*Math.cos(l));
const sd=Math.sin(dG)*Math.sin(b)+Math.cos(dG)*Math.cos(b)*Math.cos(lN-l),d=Math.asin(sd),
a=aG+Math.atan2(Math.cos(b)*Math.sin(lN-l),Math.cos(dG)*Math.sin(b)-Math.sin(dG)*Math.cos(b)*Math.cos(lN-l));
MW.push([Math.cos(d)*Math.cos(a),Math.cos(d)*Math.sin(a),sd,rnd()])}}

/* ---------- Zustand ---------- */
const st={az:180,alt:30,fov:95,tfov:95,simT:Date.now(),speed:1,live:true,real:false,pollution:1,lat:52.52,lon:13.405,sel:null,lay:{grid:0,hgrid:0,lines:1,art:0,cnames:1,bounds:0,labels:1,ground:1,mw:1,star:1,bh:1,qso:1,planets:1}};
try{const s=JSON.parse(localStorage.getItem("sky-loc")||"null");if(Array.isArray(s)&&Number.isFinite(s[0])&&Number.isFinite(s[1])&&Math.abs(s[0])<=90&&Math.abs(s[1])<=180){st.lat=s[0];st.lon=s[1]}}catch(e){}

const cv=document.getElementById("sky"),cx=cv.getContext("2d");let W=0,H=0,DPR=1;
// Freie Fläche neben bzw. über der Objektkarte. Die Karte wird gemessen statt mit festen Werten gerechnet,
// weil ihre Größe vom Bildschirm abhängt: rechts als Seitenkarte (Tablet, Computer, Handy quer), sonst als Blatt unten.
// Himmel und Planet zentrieren sich in diesem Bereich; side=true heißt Seitenkarte.
let IFR={x0:0,x1:0,y0:0,y1:0,side:false};
function infoFrame(){const f={x0:0,x1:W,y0:0,y1:H,side:false};
// Erzählkarte einer Reise: auf schmalen Bildschirmen blickt die Kamera in den freien Bereich darüber
if(JR.reise&&!jCard.hidden){const r=jCard.getBoundingClientRect();if(r.width>W*.6&&r.height){f.y0=Math.min(64,r.top);f.y1=Math.max(f.y0+H*.2,r.top)}return f}
if(info.hidden)return f;const r=info.getBoundingClientRect();if(!r.width||!r.height)return f;
if(r.left>W*.35&&r.top<H*.35){f.x1=Math.max(W*.4,r.left-8);f.side=true}else{f.y0=Math.min(64,r.top);f.y1=Math.max(f.y0+H*.2,r.top)}return f}
let DPRC=9;function size(){DPR=Math.min(devicePixelRatio||1,Q.dpr,DPRC);W=innerWidth;H=innerHeight;cv.width=W*DPR;cv.height=H*DPR;cx.setTransform(DPR,0,0,DPR,0,0)}
addEventListener("resize",()=>{size();if(!mapEl.hidden)drawMap()});size();

/* ---------- Astronomie ---------- */
const jd=t=>t/864e5+2440587.5;
const lst=t=>((280.46061837+360.98564736629*(jd(t)-2451545)+st.lon)%360+360)%360;
// Sonne im Äquatorsystem des Datums (für Sternzeit-Rechnungen); am Himmel gilt SUN.v in J2000 (astSunJ2000)
function sunPos(t){return astSunEqDate(t)}
let A=[[1,0,0],[0,1,0],[0,0,1]],B=A,M=A;
const mul=(P,Q)=>P.map(r=>[0,1,2].map(j=>r[0]*Q[0][j]+r[1]*Q[1][j]+r[2]*Q[2][j]));
const ap=(m,v)=>[m[0][0]*v[0]+m[0][1]*v[1]+m[0][2]*v[2],m[1][0]*v[0]+m[1][1]*v[1]+m[1][2]*v[2],m[2][0]*v[0]+m[2][1]*v[1]+m[2][2]*v[2]];
function setup(){const th=lst(st.simT)*D,ph=st.lat*D,s=Math.sin(th),c=Math.cos(th),sp=Math.sin(ph),cp=Math.cos(ph);
A=mul([[-s,c,0],[-sp*c,-sp*s,cp],[cp*c,cp*s,sp]],astPrec(st.simT));
const a=st.az*D,h=st.alt*D,f=[Math.cos(h)*Math.sin(a),Math.cos(h)*Math.cos(a),Math.sin(h)];
let r=[f[1],-f[0],0];const n=Math.hypot(r[0],r[1])||1;r=[r[0]/n,r[1]/n,0];
const u=[r[1]*f[2]-r[2]*f[1],r[2]*f[0]-r[0]*f[2],r[0]*f[1]-r[1]*f[0]];B=[r,u,f];M=mul(B,A)}
let SC=1;
let CX=0,CY=0;
function pj(p){if(p[2]<-.75)return null;const k=2/(1+p[2]);return[CX+p[0]*k*SC,CY-p[1]*k*SC,p[2]]}
const altaz=v=>{const e=ap(A,v);return[Math.asin(Math.max(-1,Math.min(1,e[2])))/D,(Math.atan2(e[0],e[1])/D+360)%360]};

/* ---------- Hervorheben ---------- */
const hasConfirmedPlanet=o=>SYS[o.name]?.b.some(b=>b[6]==="p")??false;
const HL={bright:["Hellste Sterne",o=>o.t=="star"&&o.mag<1.5],near:["Nahe Sterne (< 50 Lj)",o=>o.t=="sun"||(o.t=="star"&&o.dist>0&&o.dist<50)],giant:["Riesensterne (> 100 × Sonne)",o=>o.t=="star"&&o.rad>=100],sys:["Mit Planeten",hasConfirmedPlanet],bh:["Schwarze Löcher",o=>o.t=="bh"],qso:["Quasare",o=>o.t=="qso"],con:["Sternbild",o=>!!o.con&&o.con.startsWith(st.hlCon)]};
st.hl=null;st.hlCon="";
const hlM=o=>!st.hl||HL[st.hl][1](o);

/* ---------- Sternkatalog & Sternbilder (Dateien) ---------- */
const CIC=[[-.3,[155,176,255]],[0,[202,215,255]],[.6,[255,244,234]],[1,[255,210,161]],[1.5,[255,180,110]],[2,[255,160,90]]];
function ciCol(ci){ci=Math.max(-.3,Math.min(2,ci));for(let i=1;i<CIC.length;i++)if(ci<=CIC[i][0]){const[a,ca]=CIC[i-1],[b,cb]=CIC[i],t=(ci-a)/(b-a);return ca.map((v,k)=>Math.round(v+(cb[k]-v)*t)).join(",")}return"255,160,90"}
Promise.resolve(INLINE.stars).then(J=>{const a=J.s,n=[];for(let i=0;i<a.length;i+=6){const v=vec(a[i],a[i+1]);n.push([v[0],v[1],v[2],a[i+2],rnd(),ciCol(Math.round(a[i+3]*12)/12),a[i+4],a[i+5],a[i],a[i+1],a[i+3]])}n.sort((x,y)=>x[5]<y[5]?-1:x[5]>y[5]?1:0);BG=n;bgSys=null;CATCONS=J.cons;harmonizeDistances(n);addNamed(J.named)}).catch(()=>{});
/* Eine Entfernung je Stern: Die geprüften Werte aus 01-helle-sterne.js gelten auch im Katalog, also in Sternbild-3D-Ansicht
   und Linienabständen. Bei fernen Überriesen (Deneb, Alnitak, Alnilam, Beteigeuze …) weichen die Hipparcos-Parallaxen
   des Katalogs deutlich von den heute angenommenen Entfernungen ab. Zuordnung: innerhalb von 2′ und 0,6 mag. */
function harmonizeDistances(list){
 const lim=Math.cos(2/60*D);
 for(const o of OBJ){if(o.t!=="star"||o.cat||!(o.dist>0))continue;let best=null,bd=lim;
  for(const b of list){const d=o.v[0]*b[0]+o.v[1]*b[1]+o.v[2]*b[2];if(d>bd&&Math.abs(b[3]-o.mag)<.6){bd=d;best=b}}
  if(best)best[7]=o.dist}
}

let CATCONS=[];
const SPEC_OK=/^[OBAFGKM]/;
function conName(id){if(!CONSD)return id;const c=CONSD.c.find(z=>z.id===id);return c?c.n:id}
function addNamed(list){for(const[nm,ra,dec,mag,ly,ci,sp,con,bay]of list){const v=vec(ra,dec);let dup=null;for(const o of OBJ){if(o.t!="star"&&o.t!="bh")continue;if(o.v[0]*v[0]+o.v[1]*v[1]+o.v[2]*v[2]>.99998){dup=o;break}}
if(dup){if(dup.name!==nm)(dup.alias=dup.alias||[]).push(nm);if(bay)(dup.alias=dup.alias||[]).push(bay);continue}
const o={t:"star",name:nm,ra,dec,mag,dist:ly||null,rad:null,sp:SPEC_OK.test(sp)?sp:(sp||"–"),conId:con,con:"",alias:bay?[bay]:[],v,cat:1};OBJ.push(o);byName[nm]=o}
fillConNames()}
function fillConNames(){if(!CONSD)return;for(const o of OBJ)if(o.conId&&!o.con)o.con=conName(o.conId)}
let CONSD=null;
const conEndpointCache=new WeakMap(),conSegmentCache=new WeakMap();
function conCatalogStar(v,id){
 if(id==="Equ"&&v.every((x,i)=>Math.abs(x-vec(21.2413,10.007)[i])<1e-10)){
   const delta=BG.find(b=>b[8]===21.2413&&b[9]===10.007&&b[3]===4.47&&b[7]===60);
   if(delta)return delta;
 }
 if(!BG.length||BG[0][7]==null)return null;
 if(conEndpointCache.has(v))return conEndpointCache.get(v);
 // Match on the sky first, independently of whether that catalogue star has a distance.
 let first=null,best=-1,next=-1;
 for(const b of BG){const score=v[0]*b[0]+v[1]*b[1]+v[2]*b[2];if(score>best){next=best;best=score;first=b}else if(score>next)next=score}
 const angle=x=>Math.acos(Math.max(-1,Math.min(1,x)));
 if(best<Math.cos(.01*Math.PI/180)||angle(next)-angle(best)<.003*Math.PI/180)first=null;
 conEndpointCache.set(v,first);return first;
}
function conPairDistance(a,b){
 if(!a||!b||a===b||!(Number.isFinite(a[7])&&a[7]>0&&Number.isFinite(b[7])&&b[7]>0))return null;
 return Math.hypot(a[0]*a[7]-b[0]*b[7],a[1]*a[7]-b[1]*b[7],a[2]*a[7]-b[2]*b[7]);
}
function conSegments(c){
 if(!BG.length||BG[0][7]==null)return [];
 if(conSegmentCache.has(c))return conSegmentCache.get(c);
 const rows=[];
 for(const g of c.lv)for(let i=1;i<g.length;i++){
   const a=conCatalogStar(g[i-1],c.id),b=conCatalogStar(g[i],c.id);
   if(a&&a===b)continue;rows.push({u:g[i-1],v:g[i],a,b,d:conPairDistance(a,b)});
 }
 conSegmentCache.set(c,rows);return rows;
}
function conDistText(d){return d==null?"unbekannt":"≈ "+nf(d,d<10?1:0)+" Lj"}
function conDrawDistances(ctx,segments,w,h,placed=[],limit=60,pad=8,cover=0){
 ctx.save();ctx.font="600 11px system-ui,sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";
 let count=0;
 for(const {a,b,d} of segments){
   if(!a||!b||d==null)continue;
   const dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy);if(length<24)continue;
   const text=conDistText(d),hw=ctx.measureText(text).width/2+5,hh=8;
   const nx=-dy/length,ny=dx/length;
   for(const [f,o] of [[.5,12],[.5,-12],[.39,15],[.61,-15],[.5,0]]){
     const x=a[0]+dx*f+nx*o,y=a[1]+dy*f+ny*o,r=[x-hw,y-hh,x+hw,y+hh];
     if(r[0]<pad||r[2]>w-pad||r[1]<pad+cover||r[3]>h-pad||placed.some(p=>r[0]<p[2]&&r[2]>p[0]&&r[1]<p[3]&&r[3]>p[1]))continue;
     placed.push(r);ctx.fillStyle="rgba(13,20,37,.9)";ctx.fillRect(r[0],r[1],hw*2,hh*2);
     ctx.fillStyle="#ffe1a0";ctx.fillText(text,x,y+.5);count++;break;
   }
   if(count>=limit)break;
 }
 ctx.restore();return count;
}
Promise.resolve(INLINE.cons).then(d=>{d.c.forEach(c=>{c.lv=c.l.map(g=>g.map(p=>vec(p[0],p[1])));c.pv=vec(c.p[0],c.p[1])});d.bv=d.b.map(g=>g.map(p=>vec(p[0],p[1])));CONSD=d;fillConNames();if(typeof fillCons=="function")fillCons()}).catch(()=>{});
function polyl(seg){let prev=null;for(const v of seg){const p=pj(ap(M,v));if(!p||p[2]<-.3){prev=null;continue}if(prev)cx.lineTo(p[0],p[1]);else cx.moveTo(p[0],p[1]);prev=p}}
const artImages=new Map();let artCurrent=null,artOn=false;
function artSync(){
 artOn=Boolean(st.lay.art);
 try{localStorage.setItem("sky-art",artOn?"1":"0")}catch(e){}
 for(const el of document.querySelectorAll('#conArtMenu,[data-l="art"]')){el.classList.toggle("on",artOn);el.setAttribute("aria-pressed",String(artOn))}
 const panel=document.getElementById("cvArtwork"),im=document.getElementById("cvArtworkImage");
 const shown=artOn&&SKY_ART_IDS.has(artCurrent);panel.hidden=!shown;
 if(shown){const path=artPath(artCurrent);if(im.getAttribute("src")!==path)im.src=path}
}
function artPath(id){return "./sternkarte/design/sternbild-bilder/"+id.toLowerCase()+".png"}
function artImage(id){
 if(!artImages.has(id)){const im=new Image();im.src=artPath(id);artImages.set(id,im)}
 return artImages.get(id);
}
const conArtGeometry=new WeakMap();
function artGeometry(c){
 if(conArtGeometry.has(c))return conArtGeometry.get(c);
 const ra=c.p[0]*15*D,dec=c.p[1]*D;
 const north=[-Math.sin(dec)*Math.cos(ra),-Math.sin(dec)*Math.sin(ra),Math.cos(dec)];
 const right=[Math.sin(ra),-Math.cos(ra),0];
 const dot=(v,w)=>v[0]*w[0]+v[1]*w[1]+v[2]*w[2];
 let x1=Infinity,x2=-Infinity,y1=Infinity,y2=-Infinity;
 for(const g of c.lv)for(const v of g){
   const f=2/Math.max(.7,1+dot(v,c.pv)),x=dot(v,right)*f,y=dot(v,north)*f;
   x1=Math.min(x1,x);x2=Math.max(x2,x);y1=Math.min(y1,y);y2=Math.max(y2,y);
 }
 const w=x2-x1,h=y2-y1;
 const geo={north,dx:(x1+x2)/2,dy:(y1+y2)/2,diam:Math.max(w,h)*.82+Math.min(w,h)*.33};
 conArtGeometry.set(c,geo);return geo;
}
function artProjection(c,v){
 const geo=artGeometry(c),n=ap(M,geo.north),z=1+v[2];
 const x=n[0]*z-v[0]*n[2],y=v[1]*n[2]-n[1]*z;
 const len=Math.hypot(x,y),scale=2*SC/z,nx=x/len,ny=y/len;
 return {nx,ny,size:geo.diam*scale,dx:(-ny*geo.dx+nx*geo.dy)*scale,dy:(nx*geo.dx+ny*geo.dy)*scale};
}
function artLayout(candidates,fov,w,h,highlighted){
 const compact=Math.min(w,h)<600,wide=fov>100,limit=highlighted?1:wide?(compact?3:6):(compact?5:9);
 const result=[];
 candidates.sort((a,b)=>a.priority-b.priority);
 for(const x of candidates){
   if(result.length>=limit)break;
   const nearEdge=x.x<0||x.x>w||x.y<0||x.y>h;
   if(!highlighted&&nearEdge&&wide)continue;
   if(!highlighted&&result.some(y=>Math.hypot(x.x-y.x,x.y-y.y)<.41*(x.size+y.size)))continue;
   result.push(x);
 }
 return result;
}
function drawConArt(){
 if(!artOn)return;
 const hc=st.hl==="con",drawn=new Set(),candidates=[];
 for(const c of CONSD.c){
  if(drawn.has(c.id)||!SKY_ART_IDS.has(c.id)||hc&&c.n!==st.hlCon||st.real&&altaz(c.pv)[0]<0)continue;
  drawn.add(c.id);
  const v=ap(M,c.pv),p=pj(v);if(!p||p[2]<.13)continue;
  const {nx,ny,size,dx,dy}=artProjection(c,v),x=p[0]+dx,y=p[1]+dy;
  if(![x,y,nx,ny,size].every(Number.isFinite)||size<=0)continue;
  const pad=size*Math.SQRT1_2;
  if(x<-pad||x>W+pad||y<-pad||y>H+pad)continue;
  const im=artImage(c.id);if(!im.complete||!im.naturalWidth)continue;
  candidates.push({nx,ny,size,x,y,im,priority:Math.hypot((p[0]-W*.5)/W,(p[1]-H*.5)/H)+(c.r-1)*.012});
 }
 for(const {nx,ny,size,x,y,im} of artLayout(candidates,st.fov,W,H,hc)){
  const attenuation=hc?1:Math.max(.24,Math.min(1,Math.min(W,H)*1.6/size));
  cx.save();cx.globalAlpha=(hc?.53:st.fov>100?.20:.30)*attenuation;
  cx.imageSmoothingEnabled=true;
  cx.transform(-ny,nx,-nx,-ny,x,y);
  cx.drawImage(im,-size/2,-size/2,size,size);cx.restore();
 }
}
function drawCons(){const hc=st.hl=="con";drawConArt();
if(st.lay.bounds){cx.strokeStyle="rgba(130,150,210,.16)";cx.lineWidth=1;cx.setLineDash([3,5]);cx.beginPath();for(const g of CONSD.bv)polyl(g);cx.stroke();cx.setLineDash([])}
if(st.lay.lines){cx.lineWidth=1;cx.strokeStyle=hc||st.hl?"rgba(120,150,230,.1)":"rgba(120,150,230,.32)";cx.beginPath();for(const c of CONSD.c){if(hc&&c.n===st.hlCon)continue;for(const g of c.lv)polyl(g)}cx.stroke();
if(hc){cx.strokeStyle="rgba(255,217,138,.8)";cx.lineWidth=1.6;cx.beginPath();for(const c of CONSD.c)if(c.n===st.hlCon)for(const g of c.lv)polyl(g);cx.stroke()}}
if(st.lay.edges&&st.lay.lines&&st.fov<=90){
 const segments=[];
 for(const c of CONSD.c){
   if(hc&&c.n!==st.hlCon)continue;
   for(const g of c.lv){
     if(!g.some(v=>{const p=pj(ap(M,v));return p&&p[2]>0&&p[0]>-30&&p[0]<W+30&&p[1]>-30&&p[1]<H+30}))continue;
     for(const edge of conSegments(c)){
       if(edge.d==null||segments.length>=180)continue;
       const a=pj(ap(M,edge.u)),b=pj(ap(M,edge.v));if(!a||!b||a[2]<=0||b[2]<=0)continue;
       if(st.real&&(altaz(edge.u)[0]<0||altaz(edge.v)[0]<0))continue;
       segments.push({a,b,d:edge.d});
     }
     break;
   }
 }
 conDrawDistances(cx,segments,W,H-75,[],28,10,75);
}
if(st.lay.cnames){cx.font="italic 12px Inter,sans-serif";cx.textAlign="center";cx.textBaseline="middle";for(const c of CONSD.c){if(st.fov>80&&c.r>1&&!(hc&&c.n===st.hlCon))continue;const p=pj(ap(M,c.pv));if(!p||p[2]<0||p[0]<0||p[0]>W||p[1]<0||p[1]>H)continue;cx.fillStyle=hc&&c.n===st.hlCon?"rgba(255,217,138,.95)":`rgba(160,180,235,${st.hl?.2:.5})`;cx.fillText(c.n,p[0],p[1])}cx.textAlign="left"}}
/* ---------- Gradnetz ---------- */
const GRID=(()=>{const dec=[],ra=[];for(let d=-75;d<=75;d+=15){const g=[];for(let h=0;h<=24.001;h+=.25)g.push(vec(h,d));dec.push([d,g])}for(let h=0;h<24;h++){const g=[];for(let d=-88;d<=88;d+=4)g.push(vec(h,d));ra.push([h,g])}return{dec,ra}})();
const HGRID=(()=>{const alt=[],az=[],env=(a,z)=>[Math.cos(a*D)*Math.sin(z*D),Math.cos(a*D)*Math.cos(z*D),Math.sin(a*D)];for(let a=0;a<=75;a+=15){const g=[];for(let z=0;z<=360;z+=4)g.push(env(a,z));alt.push([a,g])}for(let z=0;z<360;z+=30){const g=[];for(let a=0;a<=88;a+=4)g.push(env(a,z));az.push([z,g])}return{alt,az,env}})();
function polyM(seg,m){let prev=null;for(const v of seg){const p=pj(ap(m,v));if(!p||p[2]<-.3){prev=null;continue}if(prev&&Math.hypot(p[0]-prev[0],p[1]-prev[1])<W*1.5)cx.lineTo(p[0],p[1]);else cx.moveTo(p[0],p[1]);prev=p}}
function gridLab(t,v,m,col){const p=pj(ap(m,v));if(!p||p[2]<.05||p[0]<8||p[0]>W-40||p[1]<60||p[1]>H-100)return;cx.fillStyle=col;cx.fillText(t,p[0]+3,p[1]-6)}
function drawGrid(){cx.font="11px Inter,sans-serif";cx.textBaseline="middle";cx.textAlign="left";
if(st.lay.grid){cx.lineWidth=1;cx.strokeStyle="rgba(95,200,255,.2)";cx.beginPath();for(const[d,g]of GRID.dec)if(d)polyM(g,M);for(const[h,g]of GRID.ra)polyM(g,M);cx.stroke();
cx.strokeStyle="rgba(95,200,255,.5)";cx.beginPath();polyM(GRID.dec.find(x=>x[0]==0)[1],M);cx.stroke();
for(let h=0;h<24;h+=(st.fov>60?2:1))gridLab(h+" h",vec(h,0),M,"rgba(140,215,255,.8)");
let best=0,bd=1e9;for(let h=0;h<24;h++){const p=pj(ap(M,vec(h,0)));if(p&&p[2]>0){const d=Math.abs(p[0]-W/2);if(d<bd){bd=d;best=h}}}for(const[d]of GRID.dec)if(d)gridLab((d>0?"+":"")+d+"°",vec(best,d),M,"rgba(140,215,255,.7)")}
if(st.lay.hgrid){cx.lineWidth=1;cx.strokeStyle="rgba(150,230,170,.2)";cx.beginPath();for(const[a,g]of HGRID.alt)if(a)polyM(g,B);for(const[z,g]of HGRID.az)polyM(g,B);cx.stroke();
for(const[a]of HGRID.alt)if(a)gridLab(a+"°",HGRID.env(a,st.az),B,"rgba(170,235,185,.8)");for(const[z]of HGRID.az)gridLab(z+"°",HGRID.env(2,z),B,"rgba(170,235,185,.8)")}}
/* ---------- Farben ---------- */
const SPC={O:"#9db4ff",B:"#aec3ff",A:"#d4ddff",F:"#fbf8ff",G:"#fff1d6",K:"#ffcf96",M:"#ffae72",L:"#bfe0ff"};
const col=o=>o.t=="star"?SPC[o.sp[0]]||"#fff":o.t=="bh"?"#ff8a4c":o.t=="qso"?"#5fe0ff":o.t=="skybody"?o.color:"#ffe9a8";
const rgba=(h,a)=>{let v=h.slice(1);if(v.length===3)v=[...v].map(c=>c+c).join("");const n=parseInt(v,16);return`rgba(${n>>16},${n>>8&255},${n&255},${a})`};

/* ---------- Zeichnen ---------- */
let hits=[],sunAlt=0;
function drawBlackHoleMarker(o){
 const [x,y]=o.p,under=st.lay.ground&&altaz(o.v)[0]<0,selected=o===st.sel,c=selected?"#ffd1ad":col(o);
 cx.save();cx.globalAlpha=o.dim&&!selected?.48:1;
 cx.fillStyle="#05070f";cx.strokeStyle=under?rgba(c,.80):c;cx.lineWidth=selected?2.2:1.75;
 if(under)cx.setLineDash([2.4,1.8]);
 cx.beginPath();cx.arc(x,y,selected?8:6.5,0,Math.PI*2);cx.fill();cx.stroke();cx.setLineDash([]);
 if(bhParams(o).disk){cx.strokeStyle=rgba(c,.67);cx.beginPath();cx.ellipse(x,y,11.5,3.8,-.3,0,Math.PI*2);cx.stroke()}
 cx.restore();
}
function frame(){
setup();SC=(H/2)/(2*Math.tan((st.fov+zoomEdgeFrame(performance.now(),FDT))*D/4));IFR=infoFrame();if(!CX){CX=W/2;CY=H/2}CX+=((IFR.x0+IFR.x1)/2-CX)*ek(.15);CY+=((IFR.y0+IFR.y1)/2-CY)*ek(.15);sysHits=[];centralInfoHit=null;
const zoomK=Math.min(3.2,Math.sqrt(95/st.fov));
SUN.v=astSunJ2000(st.simT);sunAlt=altaz(SUN.v)[0];updateSkyBodies();skyEclipse=skyEclipseState();const day=Math.max(0,Math.min(1,(sunAlt+12)/18))*skyEclipse.dim,limit=st.real?Math.max(-1.6,[6.5,5,4,3][st.pollution]-day*8):7;
const tw=performance.now()/1000,sysFull=st.sel&&SYS[st.sel.name]&&st.fov<=3.05,twk=Q.twinkle&&!REDUCED.matches,glSky=skyGLFrame(day,!sysFull);
// Mit WebGL-Himmel bleibt diese Fläche durchsichtig; sonst der bisherige Verlauf mit Milchstraßen-Punkten
if(glSky)cx.clearRect(0,0,W,H);else{const g=cx.createLinearGradient(0,0,0,H);g.addColorStop(0,`rgb(${3+18*day},${5+48*day},${14+105*day})`);g.addColorStop(1,`rgb(${9+80*day+(st.real?st.pollution*3:0)},${14+100*day},${32+105*day})`);cx.fillStyle=g;cx.fillRect(0,0,W,H)}
skyTone=day;hits=[];
if(!glSky&&st.lay.mw&&(!st.real||day<.2&&st.pollution<2)&&!(st.sel&&SYS[st.sel.name]&&st.fov<=3.05)){cx.fillStyle="rgb(190,205,255)";const mwStep=Q.mw<1?Math.round(1/Q.mw):1;for(let mi=0;mi<MW.length;mi+=mwStep){const m=MW[mi],p=pj(ap(M,m));if(!p||p[0]<-5||p[0]>W+5||p[1]<-5||p[1]>H+5)continue;cx.globalAlpha=(.05+.07*m[3])*(st.hl?.35:1);const s=(1+m[3]*2.4)*zoomK;cx.fillRect(p[0],p[1],s,s)}cx.globalAlpha=1}
if(!sysFull&&st.lay.star){let lc=null;const ga=cx.globalAlpha,bgLimit=Math.min(limit,Q.starMag),twinkle=twk,ex=st.real,a0=A[2][0],a1=A[2][1],a2=A[2][2];for(const b of BG){if(b[3]>bgLimit)continue;let e=1;if(ex){const z=a0*b[0]+a1*b[1]+a2*b[2];if(z<=0)continue;e=extAt(z)}const p=pj(ap(M,b));if(!p||p[0]<0||p[0]>W||p[1]<0||p[1]>H)continue;const c=b[5]||"225,232,255";if(c!==lc){cx.fillStyle="rgb("+c+")";lc=c}cx.globalAlpha=ga*e*Math.min(1,Math.max(.14,(7-b[3])/4.5))*(twinkle?.94+.06*Math.sin(tw*(.9+b[4]*1.8)+b[4]*40):1)*(st.hl?.3:1);const s=Math.max(.7,(6.9-b[3])*.42)*zoomK;if(s>2.2){cx.beginPath();cx.arc(p[0],p[1],s/2,0,7);cx.fill()}else cx.fillRect(p[0]-s/2,p[1]-s/2,s,s)}cx.globalAlpha=ga}
if(!sysFull&&(st.lay.grid||st.lay.hgrid))drawGrid();if(!sysFull&&CONSD)drawCons();
const holeMarks=[],quasarMarks=[];
for(const o of (sysFull?[]:OBJ)){
 if(st.real&&((o.t==="bh"||o.t==="qso")||o.t==="star"&&o.mag>limit||altaz(o.v)[0]<0)&&o!==st.sel)continue;if((o.t=="star"&&!st.lay.star)||(o.t=="bh"&&!st.lay.bh)||(o.t=="qso"&&!st.lay.qso))continue;
const p=pj(ap(M,o.v));if(!p||p[0]<-40||p[0]>W+40||p[1]<-40||p[1]>H+40)continue;o.p=p;hits.push(o);const c=col(o);o.dim=!!st.hl&&!hlM(o);if(o===st.sel&&st.fov<12)continue;if(o.t==="bh"){holeMarks.push(o);continue}if(o.t==="qso"){quasarMarks.push(o);continue}
if(o.dim){cx.fillStyle="rgba(120,128,145,.4)";cx.beginPath();cx.arc(p[0],p[1],o.t=="star"?Math.max(.7,(6.8-Math.min(o.mag,6.5))*.35)*zoomK:2.5,0,7);cx.fill();continue}
if(st.hl&&o!=st.sel){cx.strokeStyle="rgba(95,224,255,.55)";cx.lineWidth=1.2;cx.beginPath();cx.arc(p[0],p[1],(o.t=="star"?Math.max(.9,(6.8-Math.min(o.mag,6.5))*.62)*zoomK:6)+8,0,7);cx.stroke()}
if(o.t=="sun"){drawSkySun(o,p,c,zoomK);continue}
if(o.t=="star"){const r=Math.max(.9,(6.8-Math.min(o.mag,6.5))*.62)*zoomK,z=A[2][0]*o.v[0]+A[2][1]*o.v[1]+A[2][2]*o.v[2],e=st.real?extAt(z):1;
if(SYS[o.name]&&o.t=="star"&&o!=st.sel&&(o.mag<5||st.fov<40)){cx.strokeStyle="rgba(255,217,138,.5)";cx.setLineDash([2,3]);cx.lineWidth=1;cx.beginPath();cx.arc(p[0],p[1],r+5,0,7);cx.stroke();cx.setLineDash([])}
// Helle Sterne leuchten mit Lichthof; nahe am Horizont funkeln sie stärker (mehr Luft im Weg)
if(o.mag<2.5){const k=twk?1+(.05+.2*Math.max(0,1-z*3))*(.6*Math.sin(tw*11.3+o.v[0]*97)+.4*Math.sin(tw*17.9+o.v[1]*131)):1,R=r*(4+Math.max(0,1.5-o.mag)*1.2)*k;cx.globalAlpha=Math.min(1,.5+(2.5-o.mag)*.18)*e;cx.drawImage(glowSprite(c),p[0]-R,p[1]-R,2*R,2*R)}
cx.globalAlpha=Math.max(.15,e);cx.fillStyle=c;cx.beginPath();cx.arc(p[0],p[1],r,0,7);cx.fill();cx.globalAlpha=1}
}
if(st.sel){const q=ap(M,st.sel.v);st.sel.q=q;st.sel.p=pj(q)}
if(!sysFull){drawSkyBodies(day);drawMeteorShower(day,FDT);drawGround();holeMarks.forEach(drawBlackHoleMarker);for(const o of quasarMarks){const under=st.lay.ground&&altaz(o.v)[0]<0,r=o===st.sel?7:5;drawQuasarMarker(cx,o.p[0],o.p[1],r,o.dim?"rgba(120,128,145,.65)":col(o),under)}}
const cl=Math.max(0,Math.min(1,(12-st.fov)/9));if(st.sel&&cl>0&&(SYS[st.sel.name]||st.sel.p)){if(SYS[st.sel.name])drawSys(st.sel,st.track?[CX,CY]:(st.sel.p||[CX,CY]),cl,tw);else if(st.sel.t!=="skybody"){
  const s=cl*Math.min(W,H)*.24*Math.min(3,sysZ);
  closeup(st.sel,st.sel.p,st.sel.t==="bh"?Math.max(s,bhOverviewRadius(W,H)/.42):s,tw);
}}
if(st.lay.labels&&!sysFull){cx.font="500 12px system-ui,sans-serif";cx.textBaseline="middle";cx.textAlign="left";const lim=st.fov>60?1:1.7+Math.log2(95/st.fov)*1.4,placed=uiObstacles().slice();
const order=hits.slice().sort((a,b)=>(b===st.sel)-(a===st.sel)||(b.t==="bh")-(a.t==="bh")||(a.mag??1)-(b.mag??1));
for(const o of order){const big=o===st.sel;if(big&&st.fov<12&&o.t!=="skybody")continue;if(st.hl&&!big){if(o.dim)continue}else{if(!big&&o.t==="star"&&o.mag>lim)continue;if(!big&&(o.t==="qso"||o.t==="bh"&&st.hl!=="bh")&&st.fov>45)continue}const under=altaz(o.v)[0]<0&&st.lay.ground;if(st.real&&under&&!big)continue;
const label=o.name,twid=cx.measureText(label).width,xx=o.p[0],yy=o.p[1],opts=[[xx+10,yy-10],[xx-twid-10,yy-10],[xx+10,yy+12]];for(const [x,y] of opts){const r=[x-2,y-8,x+twid+2,y+8];if(r[0]<5||r[2]>W-5||r[1]<46||r[3]>H-72||!big&&placed.some(b=>r[0]<b[2]&&r[2]>b[0]&&r[1]<b[3]&&r[3]>b[1]))continue;placed.push(r);cx.globalAlpha=under?.4:.94;cx.fillStyle=big?"#8ceaff":o.t==="bh"?"#ffb48a":o.t==="qso"?"#9becff":"#dfe6f7";cx.fillText(label,x,y);break}}
cx.globalAlpha=1}
if(!sysFull&&st.sel&&st.sel.p&&st.fov>=12){const [x,y]=st.sel.p;if(x>0&&x<W&&y>0&&y<H){cx.strokeStyle="rgba(140,234,255,.85)";cx.lineWidth=1.4;cx.setLineDash([5,5]);cx.beginPath();cx.arc(x,y,14+(REDUCED.matches?0:2*Math.sin(tw*2)),0,Math.PI*2);cx.stroke();cx.setLineDash([])}}
arrowHit=null;if(st.sel&&st.fov>=12&&!camFlight){const pp=st.sel.p,q=st.sel.q,mob=W<=820,mT=mob?64:60,mB=IFR.side||info.hidden?100:Math.max(100,H-IFR.y1+10),xR=IFR.x1;
if(!pp||pp[0]<24||pp[0]>xR-24||pp[1]<mT||pp[1]>H-mB){let dx=q[0],dy=-q[1];if(pp&&pp[2]>-.7){dx=pp[0]-CX;dy=pp[1]-CY}const n=Math.hypot(dx,dy);if(n<1e-6){dx=0;dy=1}else{dx/=n;dy/=n}
let tt=1e9;if(dx>1e-6)tt=Math.min(tt,(xR-30-CX)/dx);if(dx<-1e-6)tt=Math.min(tt,(30-CX)/dx);if(dy>1e-6)tt=Math.min(tt,(H-mB-10-CY)/dy);if(dy<-1e-6)tt=Math.min(tt,(mT+10-CY)/dy);tt=Math.max(0,tt);
const ax=CX+dx*tt,ay=CY+dy*tt,c=col(st.sel);cx.save();cx.translate(ax,ay);cx.rotate(Math.atan2(dy,dx));cx.fillStyle=rgba(c,.95);cx.beginPath();cx.moveTo(15,0);cx.lineTo(-8,-11);cx.lineTo(-3,0);cx.lineTo(-8,11);cx.closePath();cx.fill();cx.restore();
cx.font="500 12px Inter,sans-serif";cx.fillStyle="rgba(235,240,250,.92)";cx.textBaseline="middle";cx.textAlign=ax>W/2?"right":"left";cx.fillText(st.sel.name+" – antippen",ax+(ax>W/2?-20:20),ay+(ay>H/2?-18:18));cx.textAlign="left";arrowHit=[ax,ay]}}
drawMM()}
// Beschriftungen meiden Übersichtskarte und Statuszeile oben links (Lage aus dem Layout, zweimal pro Sekunde gelesen)
let uiObs=[],uiObsT=0;
function uiObstacles(){const now=performance.now();if(now-uiObsT>500){uiObsT=now;uiObs=[];for(const id of ["mm","viewStatus"]){const r=document.getElementById(id)?.getBoundingClientRect();if(r&&r.width&&r.height)uiObs.push([r.left-4,r.top-4,r.right+4,r.bottom+4])}}return uiObs}
function drawGround(){
const h=a=>pj(ap(B,[Math.sin(a*D),Math.cos(a*D),0]));
const a=st.alt*D,sh=Math.sin(a),ch=Math.cos(a),dl=skyTone,gr=`${6+14*dl|0},${(st.real?11:9)+17*dl|0},${(st.real?18:16)+15*dl|0}`;cx.save();cx.fillStyle=st.real?`rgb(${gr})`:`rgba(${gr},.8)`;cx.strokeStyle="rgba(130,160,210,.55)";cx.lineWidth=1.2;
if(Math.abs(sh)<.0005){if(st.lay.ground){cx.fillRect(0,CY,W,H-CY);drawSilhouette()}cx.beginPath();cx.moveTo(0,CY);cx.lineTo(W,CY);cx.stroke()}
else{const cy=CY-2*SC*ch/sh,R=Math.abs(2*SC/sh);if(st.lay.ground){cx.beginPath();if(sh>0){cx.rect(0,0,W,H);cx.moveTo(CX+R,cy)}cx.arc(CX,cy,R,0,Math.PI*2);cx.fill("evenodd");drawSilhouette()}cx.beginPath();cx.arc(CX,cy,R,0,Math.PI*2);cx.stroke()}
cx.restore();
cx.font="600 14px Sora,sans-serif";cx.textAlign="center";cx.textBaseline="top";
["N","NO","O","SO","S","SW","W","NW"].forEach((n,i)=>{const p=h(i*45);if(p&&p[2]>.05&&p[0]>0&&p[0]<W){cx.fillStyle=i%2?"rgba(170,185,220,.7)":"#ffd98a";cx.fillText(n,p[0],Math.min(H-110,p[1]+6))}});
cx.textAlign="left"}
function stellarUploadedDesign(o){
 const spectrum=String(o.sp||"").replace(/\s+/g,"").toUpperCase();
 if(/^D[ABCOQXZ]/.test(spectrum))return "Weißer Zwerg";
 const match=/^([OBAFGKM])[0-9.]*(III|II|IV|I[AB]?|V)/.exec(spectrum);
 if(!match)return null;
 const [,letter,kind]=match;
 if(letter==="M"&&kind==="V")return "Roter Zwerg";
 if(letter==="K"&&kind==="V")return "Orangener Zwerg";
 if((letter==="M"||letter==="K")&&/^I[AB]?$/.test(kind))return "Roter Überriese";
 if((letter==="O"||letter==="B")&&/^I(?:I{0,2}|[AB])$/.test(kind))return "Blauer Riese";
 return null;
}
function closeup(o,p,s,t,pitch=.29,roll=-.20){const[x,y]=p;
 if(o.t==="qso"){cx.save();cx.translate(x,y);drawQuasarVisual(cx,o,s*.78,pitch,roll,REDUCED.matches?0:t);cx.restore();return}
 if(o.t==="star"&&s>=13&&drawHighDetailStar(cx,o,x,y,s,t,roll,pitch))return;
 cx.save();cx.translate(x,y);
if(o.t=="star"||o.t=="sun"){const c=col(o),sun=o.t=="sun",R=sun?2.2:1.9;const gl=cx.createRadialGradient(0,0,s*(sun?.95:.6),0,0,s*R);if(sun){gl.addColorStop(0,"rgba(255,206,120,.62)");gl.addColorStop(.18,"rgba(255,176,84,.26)");gl.addColorStop(.5,"rgba(255,150,60,.08)");gl.addColorStop(1,"rgba(255,140,50,0)")}else{gl.addColorStop(0,rgba(c,.55));gl.addColorStop(1,rgba(c,0))}cx.fillStyle=gl;cx.beginPath();cx.arc(0,0,s*R,0,7);cx.fill();
const g=cx.createRadialGradient(-s*.25,-s*.25,s*.05,0,0,s);g.addColorStop(0,"#fff");g.addColorStop(.55,c);g.addColorStop(1,rgba(c,.75));cx.fillStyle=g;cx.beginPath();cx.arc(0,0,s,0,7);cx.fill();
cx.globalCompositeOperation="multiply";const ld=cx.createRadialGradient(0,0,s*.5,0,0,s);ld.addColorStop(0,"rgba(255,255,255,1)");ld.addColorStop(1,"rgba(120,60,30,1)");cx.fillStyle=ld;cx.beginPath();cx.arc(0,0,s,0,7);cx.fill();cx.globalCompositeOperation="source-over";
let sd=11;for(let i=0,grains=Q.grain?70:28;i<grains;i++){sd=(sd*9301+49297)%233280;const a=sd/233280*7;sd=(sd*9301+49297)%233280;const r=Math.sqrt(sd/233280)*s*.9;cx.fillStyle=`rgba(255,255,255,${.06+.05*Math.sin(t*2+i)})`;cx.beginPath();cx.arc(Math.cos(a+t*.05)*r,Math.sin(a+t*.05)*r,s*.06,0,7);cx.fill()}}
else if(o.t=="bh"){drawBHVisual(cx,o,s*.42,pitch,roll,REDUCED.matches?0:t)}
cx.restore()}

/* Quelle: gemeinsam/programm/02-formatierung.js */
/* ---------- Info ---------- */
// Zahlen deutsch formatieren. Ein Formatierer je Nachkommastelle wird wiederverwendet (toLocaleString legt bei jedem Aufruf
// einen neuen an und kostet in der Zeichenschleife spürbar Zeit). „-0“ nach dem Runden wird zu „0“.
const NF_CACHE=[];
const nf=(x,d=0)=>{const s=(NF_CACHE[d]||(NF_CACHE[d]=new Intl.NumberFormat("de-DE",{maximumFractionDigits:d}))).format(x);return s==="-0"?"0":s};
const fly=ly=>!Number.isFinite(ly)||ly<=0?"unbekannt":ly<1e4?nf(ly,ly<10?2:0)+" Lj":ly<1e6?nf(ly/1e3,1)+" Tsd. Lj":ly<1e9?nf(ly/1e6,1)+" Mio. Lj":nf(ly/1e9,2)+" Mrd. Lj";
// ab 100 ohne Nachkommastelle („140 Mio.“ statt „140,0 Mio.“)
const fmass=m=>{const r=x=>nf(x,x<100?1:0);return m<1e3?r(m)+" Sonnenmassen":m<1e9?r(m/1e6)+" Mio. Sonnenmassen":r(m/1e9)+" Mrd. Sonnenmassen"};
const fkm=k=>k<1e6?nf(k)+" km":k<0.1*AU_KM?nf(k/1e6,1)+" Mio. km":nf(k/AU_KM,1)+" AE";
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function bars(rows){const mn=Math.min(...rows.map(r=>r[1])),mx=Math.max(...rows.map(r=>r[1]));const scale=v=>mx===mn?100:Math.max(2,100*Math.log1p(v/mn)/Math.log1p(mx/mn));return`<div class="cmp"><small class="nt">Logarithmischer Größenvergleich</small>${rows.map(r=>`<div><span>${esc(r[0])}</span><i style="width:${scale(r[1])}%;${r[2]?"background:"+r[2]:""}"></i></div>`).join("")}</div>`}
const info=document.getElementById("info");

/* Quelle: schwarze-loecher/programm/objektansicht.js */
/* ---------- Schwarzes Loch in 3D: Lichtwege der Schwarzschild-Metrik (three.js) ---------- */
const BH3LIB=()=>{
const QUALITY = { low: 90, medium: 140, high: 210 };

const VERT = /* glsl */ `
varying vec3 vLocal;
void main() {
  vLocal = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const FRAG = /* glsl */ `
uniform samplerCube uEnv;
uniform vec3  uCam;       // Kamera im System des Lochs, Einheit Rs
uniform mat3  uToWorld;   // Drehung Loch -> Welt
uniform float uR;         // Radius der Linsenkugel in Rs
uniform float uTime;
uniform float uDisk;
uniform float uDoppler;
uniform float uIn;
uniform float uOut;
uniform float uTemp;
uniform float uBright;
uniform float uSpeed;
uniform float uGlow;
uniform float uToLinear;
varying vec3 vLocal;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

// Wertrauschen, im Winkel periodisch (per Zellen pro Umlauf)
float pnoise(vec2 p, float per) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float x0 = mod(i.x, per);
  float x1 = mod(i.x + 1.0, per);
  return mix(mix(hash12(vec2(x0, i.y)),       hash12(vec2(x1, i.y)),       u.x),
             mix(hash12(vec2(x0, i.y + 1.0)), hash12(vec2(x1, i.y + 1.0)), u.x), u.y);
}

float fbm(vec2 p, float per) {
  float s = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    s += a * pnoise(p, per);
    p *= 2.0;
    per *= 2.0;
    a *= 0.5;
  }
  return s * 1.0667;
}

// Farbe eines Schwarzen Strahlers (Näherung nach T. Helland), sRGB 0..1
vec3 blackbody(float T) {
  float t = clamp(T, 1000.0, 40000.0) / 100.0;
  vec3 c = vec3(1.0);
  if (t <= 66.0) {
    c.g = 0.3900816 * log(t) - 0.6318414;
    c.b = t <= 19.0 ? 0.0 : 0.5432068 * log(t - 10.0) - 1.1962541;
  } else {
    c.r = 1.2929362 * pow(t - 60.0, -0.1332048);
    c.g = 1.1298909 * pow(t - 60.0, -0.0755148);
  }
  return clamp(c, 0.0, 1.0);
}

vec3 toWork(vec3 c) { return mix(c, pow(c, vec3(2.2)), uToLinear); }

// Dünne Scheibe am Durchstoßpunkt p, Strahlrichtung d -> Farbe (vormultipliziert), Deckkraft
vec4 disk(vec3 p, vec3 d) {
  float r = length(p.xz);
  if (r < uIn || r > uOut) return vec4(0.0);
  float x = r / uIn;
  // Temperaturprofil nach Shakura–Sunyaev, Maximum auf 1 normiert
  float prof = pow(x, -0.75) * pow(max(1.0 - inversesqrt(x), 0.0), 0.25) * 2.0496;
  // Bahngeschwindigkeit für einen statischen Beobachter: v = sqrt(M / (r - 2M)), M = 0.5
  float beta = min(sqrt(0.5 / max(r - 1.0, 0.05)), 0.98);
  vec3 vdir = vec3(p.z, 0.0, -p.x) / r;
  float gam = inversesqrt(1.0 - beta * beta);
  float dop = 1.0 / (gam * (1.0 + beta * dot(vdir, d)));
  float g = mix(1.0, dop * sqrt(max(1.0 - 1.0 / r, 0.0)), uDoppler);
  float T = uTemp * prof * g;
  float I = pow(prof * g, 4.0);
  // Gasstruktur, läuft mit der Kepler-Winkelgeschwindigkeit um
  float omega = 0.70710678 * pow(r, -1.5);
  float ang = atan(p.z, p.x) + omega * uTime * uSpeed * 3.0;
  float lr = log(r);
  float n1 = fbm(vec2(ang * 1.9098593, lr * 6.0), 12.0);
  float n2 = fbm(vec2(ang * 3.8197186 + 5.0, lr * 16.0), 24.0);
  float dens = (0.4 + 0.8 * n1) * (0.82 + 0.36 * n2);
  float edge = smoothstep(uIn, uIn * 1.06, r) * (1.0 - smoothstep(uOut * 0.6, uOut, r));
  vec3 c = blackbody(T) * I * dens * uBright * 2.2;
  // Tonemapping: Farbton bleibt erhalten, nur die hellsten Stellen bleichen leicht aus
  float lum = max(max(c.r, c.g), c.b);
  c = mix(c * (1.0 - exp(-lum)) / max(lum, 1e-4), 1.0 - exp(-c), 0.3);
  c = toWork(c);
  float a = clamp(edge * (0.5 + 0.6 * n1), 0.0, 1.0);
  return vec4(c * a, a);
}

void main() {
  vec3 ro = uCam;
  vec3 rd = normalize(vLocal * uR - ro);
  vec3 pos = ro;
  float c0 = dot(ro, ro) - uR * uR;
  if (c0 > 0.0) {                       // Kamera außerhalb: am Kugelrand beginnen
    float b0 = dot(ro, rd);
    pos = ro + rd * max(-b0 - sqrt(max(b0 * b0 - c0, 0.0)), 0.0);
  }
  vec3 vel = rd;
  vec3 lm = cross(pos, vel);
  float h2 = dot(lm, lm);               // Drehimpuls² (erhalten)
  float r2 = dot(pos, pos);
  vec3 acc = -1.5 * h2 * pos / (r2 * r2 * sqrt(r2));
  vec3 glowCol = toWork(blackbody(uTemp * 1.1)) * (uGlow * 0.05 * uDisk);
  vec3 col = vec3(0.0);
  float alpha = 0.0;
  float escaped = 0.0;

  for (int i = 0; i < MAX_STEPS; i++) {
    float r = sqrt(dot(pos, pos));
    if (r < 1.0) break;                                          // Ereignishorizont
    if (r > uR && dot(pos, vel) > 0.0) { escaped = 1.0; break; } // verlässt die Linsenkugel
    float dt = max(min(0.12 * r, 0.035 * r * r), 0.02);
    // Velocity-Verlet für x'' = -3/2 · h² · x / r^5  (Schwarzschild, Rs = 1)
    vec3 np = pos + vel * dt + 0.5 * acc * dt * dt;
    float nr2 = dot(np, np);
    vec3 nacc = -1.5 * h2 * np / (nr2 * nr2 * sqrt(nr2));
    vec3 nvel = vel + 0.5 * (acc + nacc) * dt;
    if (uDisk > 0.5) {
      if (pos.y * np.y < 0.0) {                                  // Scheibenebene gekreuzt
        float t = pos.y / (pos.y - np.y);
        vec4 dc = disk(mix(pos, np, t), normalize(mix(vel, nvel, t)));
        col += (1.0 - alpha) * dc.rgb;
        alpha += (1.0 - alpha) * dc.a;
        if (alpha > 0.985) break;
      }
      float rc = length(pos.xz);
      float e = exp(-pos.y * pos.y * 2.5 - max(rc - uIn, 0.0) * 0.3) * smoothstep(uIn * 0.75, uIn, rc);
      col += (1.0 - alpha) * glowCol * e * dt;
    }
    pos = np;
    vel = nvel;
    acc = nacc;
  }

  vec3 envColor = textureCube(uEnv, normalize(uToWorld * vel)).rgb;
  // With no luminous disk, lift the surrounding background slightly so the shadow is distinguishable.
  vec3 bg = max(envColor, vec3(0.018, 0.025, 0.044) * (1.0 - uDisk)) * escaped;
  gl_FragColor = vec4(col + (1.0 - alpha) * bg, 1.0);
  gl_FragColor = linearToOutputTexel(gl_FragColor);
}`;

let env = null;           // geteilte Cubemap aller Löcher
const holes = new Set();  // alle Instanzen

function isSRGBOutput(THREE, renderer) {
  if ('outputColorSpace' in renderer) return renderer.outputColorSpace === (THREE.SRGBColorSpace || 'srgb');
  return renderer.outputEncoding === (THREE.sRGBEncoding !== undefined ? THREE.sRGBEncoding : 3001);
}

function ensureEnv(THREE, size) {
  if (env && env.THREE === THREE && env.size >= size) return env;
  if (env) env.rt.dispose();
  const rt = new THREE.WebGLCubeRenderTarget(size, {
    generateMipmaps: false,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
  });
  const cam = new THREE.CubeCamera(0.1, 1e5, rt);
  env = { THREE, size, rt, cam, pos: new THREE.Vector3(), dirty: true, time: -1 };
  holes.forEach((h) => { h.uniforms.uEnv.value = rt.texture; });
  return env;
}

function renderEnv(renderer, scene, camera, camPos, now) {
  const e = env;
  e.cam.children.forEach((c) => {
    if (c.near !== camera.near || c.far !== camera.far) {
      c.near = camera.near;
      c.far = camera.far;
      c.updateProjectionMatrix();
    }
  });
  e.cam.position.copy(camPos);
  e.cam.updateMatrixWorld(true);

  const hidden = [];
  const before = new Set();
  const after = new Set();
  holes.forEach((h) => {
    if (h.object.visible) { h.object.visible = false; hidden.push(h); }
    if (h.options.onBeforeEnvRender) before.add(h.options.onBeforeEnvRender);
    if (h.options.onAfterEnvRender) after.add(h.options.onAfterEnvRender);
  });
  before.forEach((fn) => fn(e.size));
  const autoClear = renderer.autoClear;
  try { renderer.autoClear = true; e.cam.update(renderer, scene); }
  finally {
    renderer.autoClear = autoClear;
    hidden.forEach((h) => { h.object.visible = true; });
    after.forEach((fn) => fn());
  }

  e.pos.copy(camPos);
  e.dirty = false;
  e.time = now;
}

function createBlackHole(THREE, options = {}) {
  const coarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
  const steps = (q) => QUALITY[q] || (coarse ? QUALITY.medium : QUALITY.high);

  const o = {
    position: new THREE.Vector3(),
    size: 1,
    influence: 28,
    tilt: 0.3,
    heading: 0,
    disk: true,
    doppler: true,
    temperature: 3600,
    brightness: 1,
    diskInner: 3,
    diskOuter: 14,
    speed: 1,
    glow: 0.4,
    quality: 'auto',
    envSize: 1024,
    onBeforeEnvRender: null,
    onAfterEnvRender: null,
  };

  const uniforms = {
    uEnv: { value: env ? env.rt.texture : null },
    uCam: { value: new THREE.Vector3() },
    uToWorld: { value: new THREE.Matrix3() },
    uR: { value: o.influence },
    uTime: { value: 0 },
    uDisk: { value: 1 },
    uDoppler: { value: 1 },
    uIn: { value: 3 },
    uOut: { value: 14 },
    uTemp: { value: 3600 },
    uBright: { value: 1 },
    uSpeed: { value: 1 },
    uGlow: { value: 0.4 },
    uToLinear: { value: 0 },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: VERT,
    fragmentShader: FRAG,
    defines: { MAX_STEPS: steps(options.quality || o.quality) },
    side: THREE.BackSide,
  });
  material.toneMapped = false;

  const object = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 32), material);
  object.name = 'SchwarzesLoch';

  const rec = { object, uniforms, options: o };
  holes.add(rec);

  const v = new THREE.Vector3();
  const camPos = new THREE.Vector3();
  const q = new THREE.Quaternion();
  const m4 = new THREE.Matrix4();
  const buf = new THREE.Vector2();
  const frustum = new THREE.Frustum();
  const sphere = new THREE.Sphere();

  function set(p = {}) {
    Object.assign(o, p);
    if (p.position) object.position.copy(p.position);
    if ('size' in p || 'influence' in p) object.scale.setScalar(o.size * o.influence);
    if ('tilt' in p || 'heading' in p) object.rotation.set(o.tilt, o.heading, 0, 'YXZ');
    if ('quality' in p) {
      material.defines.MAX_STEPS = steps(o.quality);
      material.needsUpdate = true;
    }
    uniforms.uR.value = o.influence;
    uniforms.uDisk.value = o.disk ? 1 : 0;
    uniforms.uDoppler.value = o.doppler ? 1 : 0;
    uniforms.uIn.value = o.diskInner;
    uniforms.uOut.value = o.diskOuter;
    uniforms.uTemp.value = o.temperature;
    uniforms.uBright.value = o.brightness;
    uniforms.uSpeed.value = o.speed;
    uniforms.uGlow.value = o.glow;
    object.userData.blackHole = api;
    return api;
  }

  // Einmal pro Frame vor renderer.render() aufrufen.
  function update(renderer, scene, camera, time) {
    const now = typeof performance !== 'undefined' ? performance.now() / 1000 : 0;
    uniforms.uTime.value = (time === undefined ? now : time) % 3600;
    uniforms.uToLinear.value = isSRGBOutput(THREE, renderer) ? 1 : 0;

    object.updateWorldMatrix(true, false);
    camera.updateMatrixWorld();
    camPos.setFromMatrixPosition(camera.matrixWorld);

    m4.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    frustum.setFromProjectionMatrix(m4);
    sphere.center.setFromMatrixPosition(object.matrixWorld);
    sphere.radius = o.size * o.influence;

    if (object.visible && frustum.intersectsSphere(sphere)) {
      ensureEnv(THREE, o.envSize);
      const moved = env.pos.distanceToSquared(camPos) > 1e-12;
      // Kleine Löcher am Bildrand: Cubemap seltener aktualisieren
      let throttle = 0;
      const dist = sphere.center.distanceTo(camPos);
      if (camera.isPerspectiveCamera && dist > sphere.radius) {
        renderer.getDrawingBufferSize(buf);
        const pxR = (sphere.radius / dist) * (buf.y * 0.5) / Math.tan(camera.fov * Math.PI / 360);
        if (pxR < 48) throttle = 0.08;
      }
      if (env.dirty || (moved && now - env.time >= throttle)) renderEnv(renderer, scene, camera, camPos, now);
    }

    v.copy(camPos);
    object.worldToLocal(v);
    uniforms.uCam.value.copy(v).multiplyScalar(o.influence);
    object.getWorldQuaternion(q);
    m4.makeRotationFromQuaternion(q);
    uniforms.uToWorld.value.setFromMatrix4(m4);
  }

  function invalidateEnvironment() {
    if (env) env.dirty = true;
  }

  function dispose() {
    holes.delete(rec);
    if (object.parent) object.parent.remove(object);
    object.geometry.dispose();
    material.dispose();
    if (!holes.size && env) {
      env.rt.dispose();
      env = null;
    }
  }

  const api = {
    object,
    update,
    set,
    invalidateEnvironment,
    dispose,
    uniforms,
    get options() { return o; },
  };

  set(Object.assign({}, o, options));
  return api;
}
return createBlackHole};

const BH3={st:0,dop:true,disk:true,full:false,o:null,px:matchMedia("(pointer: coarse)").matches?384:512,src:"./schwarze-loecher/design/vendor/three-r128.min.js",wait:[],rendering:false};
function bhParams(o){const n=o.name||"";
if(/^Gaia/.test(n))return{disk:false,temperature:3600,brightness:1,glow:0,speed:1,state:"Ruhend: Es frisst gerade kein Gas, darum gibt es keine leuchtende Scheibe. Sichtbar ist nur, wie es das Licht der Sterne dahinter verbiegt."};
if(n=="Sagittarius A*")return{disk:true,temperature:4300,brightness:.75,glow:.5,speed:.6,state:"Frisst nur wenig Gas; seine Scheibe ist schwach und hier zur Anschauung hervorgehoben."};
if(n=="A0620-00")return{disk:true,temperature:3000,brightness:.6,glow:.3,speed:1,state:"Ruhige Phase: Die Scheibe aus Gas des Begleitsterns ist nur schwach."};
if(o.mass>1e5)return{disk:true,temperature:4800,brightness:1,glow:.5,speed:.6,state:"Gas umkreist das Loch in einer heißen Scheibe, bevor es hineinstürzt."};
return{disk:true,temperature:3400,brightness:1,glow:.4,speed:1,state:"Es zieht Gas von seinem Begleitstern ab – daraus besteht die leuchtende Scheibe."}}
// Schematische Ansicht: Schatten, nach vorne und hinten getrennte Scheibe und angedeutete Lichtablenkung.
// Dieselbe Darstellung wird in der Karte und in der drehbaren Nahansicht verwendet.
function bhOverviewRadius(w,h){return Math.max(22,Math.min(34,Math.min(w,h)*.068))}
function drawBHVisual(g,o,R,pitch,roll,t,disk=true,doppler=true){
 const p=bhParams(o),lit=disk&&p.disk;
 const flat=Math.max(.07,Math.min(.96,Math.abs(Math.sin(pitch))));
 const clip=(v,a,b)=>Math.max(a,Math.min(b,v));
 const strength=clip(.43+.38*p.brightness,.48,.96);
 const oval=(x,y,a,b,start=0,end=Math.PI*2)=>{g.beginPath();g.ellipse(x,y,a,b,0,start,end)};
 g.save();g.rotate(roll);
 const halo=g.createRadialGradient(0,0,R*.77,0,0,R*(lit?3.14:1.75));
 halo.addColorStop(0,lit?`rgba(255,111,43,${strength*.35})`:"rgba(126,169,244,.25)");
 halo.addColorStop(.35,lit?`rgba(234,67,24,${strength*.18})`:"rgba(88,135,222,.10)");
 halo.addColorStop(1,"rgba(0,0,0,0)");
 g.fillStyle=halo;oval(0,0,R*3.2,R*3.2);g.fill();
 const diskArc=(front)=>{
  for(let i=12;i>=0;i--){
   const q=i/12,a=R*(1.14+q*1.50),b=a*flat*.84;
   const shade=(1-q)*.74+.08,alpha=shade*strength*(front?1:.73);
   const shift=doppler?.68:1,grad=g.createLinearGradient(-a,0,a,0);
   grad.addColorStop(0,`rgba(255,190,103,${alpha})`);
   grad.addColorStop(.22,`rgba(255,${Math.round(214-q*125)},${Math.round(142-q*109)},${alpha*.86})`);
   grad.addColorStop(.68,`rgba(255,112,43,${alpha*shift*.83})`);
   grad.addColorStop(1,`rgba(255,170,82,${alpha*shift})`);
   g.strokeStyle=grad;g.lineWidth=Math.max(.7,R*(.085+q*.07));
   oval(0,0,a,b,front?0:Math.PI,front?Math.PI:Math.PI*2);g.stroke();
  }
 };
 if(lit){
  diskArc(false);
  const lens=g.createLinearGradient(-R*1.58,0,R*1.58,0);
  lens.addColorStop(0,`rgba(255,106,38,${strength*.22})`);
  lens.addColorStop(.33,`rgba(255,185,99,${strength*.88})`);
  lens.addColorStop(.58,`rgba(255,230,174,${strength})`);
  lens.addColorStop(1,`rgba(245,91,36,${strength*.32})`);
  for(let i=0;i<5;i++){
   const k=i/4;g.strokeStyle=lens;g.globalAlpha*=.78;g.lineWidth=Math.max(.8,R*(.048+k*.05));
   oval(0,-R*(.04+k*.06),R*(1.08+k*.39),R*(1.04+k*.36)*(1-flat*.32),Math.PI*1.03,Math.PI*1.97);g.stroke();
   g.globalAlpha/=.78;
  }
 }
 g.fillStyle="#020309";oval(0,0,R,R);g.fill();
 g.strokeStyle=lit?`rgba(255,189,113,${strength*.42})`:"rgba(173,205,255,.82)";
 g.lineWidth=Math.max(.9,R*.028);oval(0,0,R*1.013,R*1.013);g.stroke();
 if(lit){
  diskArc(true);
  if(R>=16){
   for(let i=0;i<34;i++){
    const a=(t*(.33+i%5*.08)*p.speed+i*2.39996)%Math.PI;
    const r=R*(1.23+(i%13)*.092),x=Math.cos(a)*r,y=Math.sin(a)*r*flat*.84;
    g.fillStyle=`rgba(255,222,155,${(.11+i%4*.07)*strength})`;
    oval(x,y,Math.max(.5,R*.015),Math.max(.38,R*.009));g.fill();
   }
  }
 }
 g.restore();
}
function loadJS(u){return new Promise((ok,no)=>{const s=document.createElement("script"),tm=setTimeout(()=>{s.remove();no(new Error("Zeitüberschreitung"))},6500);s.src=u;s.onload=()=>{clearTimeout(tm);ok()};s.onerror=()=>{clearTimeout(tm);s.remove();no(new Error("Bibliothek nicht verfügbar"))};document.head.appendChild(s)})}
function bh3Load(){if(BH3.st)return;BH3.st=1;
(window.THREE?Promise.resolve():loadJS(BH3.src)).then(bh3Init).catch(()=>{BH3.st=-1;bh3Done()})}
function bh3Done(){const w=BH3.wait;BH3.wait=[];w.forEach(f=>f())}
function bh3Init(){try{
const createBlackHole=BH3LIB();
const R=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:false,powerPreference:"default"});
R.setPixelRatio(1);R.setSize(BH3.px,BH3.px,false);R.domElement.style.touchAction="none";
const sc=new THREE.Scene();sc.background=new THREE.Color(0);
const cam=new THREE.PerspectiveCamera(56,1,.05,40000);cam.position.set(0,0,30);cam.lookAt(0,0,0);
const pxR={value:BH3.px*.94},minA={value:1/512};
// Milchstraße einmal prozedural in eine Textur rechnen
const rt=new THREE.WebGLRenderTarget(1024,512,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:false,wrapS:THREE.RepeatWrapping});
const eqW=(ra,de)=>{const a=ra*D,d=de*D;return new THREE.Vector3(Math.cos(d)*Math.cos(a),Math.sin(d),-Math.cos(d)*Math.sin(a))},gN=eqW(192.85948,27.12825),gX0=eqW(266.405,-28.936),gX=gX0.clone().addScaledVector(gN,-gX0.dot(gN)).normalize(),gY=new THREE.Vector3().crossVectors(gN,gX);
const bm=new THREE.ShaderMaterial({uniforms:{uN:{value:gN},uX:{value:gX},uY:{value:gY}},vertexShader:"varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.0,1.0); }",fragmentShader:`uniform vec3 uN;uniform vec3 uX;uniform vec3 uY;varying vec2 vUv;
float h13(vec3 p){p=fract(p*0.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p),u=f*f*(3.0-2.0*f);return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),u.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),u.x),u.y),mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),u.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),u.x),u.y),u.z);}
float fb(vec3 p){float s=0.0,a=0.5;for(int j=0;j<6;j++){s+=a*vn(p);p=p*2.02+vec3(3.1,1.7,5.3);a*=0.5;}return s;}
float sq(float x){return x*x;}
void main(){float ph=vUv.x*6.2831853,th=(1.0-vUv.y)*3.1415927;vec3 d=vec3(-cos(ph)*sin(th),cos(th),sin(ph)*sin(th));
float b=asin(clamp(dot(d,uN),-1.0,1.0));float l=atan(dot(d,uY),dot(d,uX));
float n1=fb(d*2.5),n2=fb(d*7.0+3.0),n3=fb(d*16.0+9.0);float w=0.10+0.07*n1;float band=exp(-sq(b/w));
float tw=0.22+0.78*exp(-sq(l/1.25));float bu=exp(-sq(l/0.30)-sq(b/0.17));
float lum=band*tw*(0.45+0.9*n2)*(0.75+0.5*n3)+bu*1.2;float ln=smoothstep(0.42,0.68,fb(d*5.0+11.0))*exp(-sq((b-0.01)/0.045));lum*=1.0-0.85*ln;
vec3 c=mix(vec3(0.66,0.76,1.0),vec3(1.0,0.82,0.62),clamp(bu*1.6+0.4*exp(-sq(l/0.9)),0.0,1.0))*lum*0.34+vec3(0.004,0.006,0.012);gl_FragColor=vec4(c,1.0);}`,depthTest:false,depthWrite:false});
const q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),bm);q.frustumCulled=false;const bs=new THREE.Scene();bs.add(q);
R.setRenderTarget(rt);R.render(bs,new THREE.OrthographicCamera(-1,1,1,-1,0,1));R.setRenderTarget(null);q.geometry.dispose();bm.dispose();
const sky=new THREE.Mesh(new THREE.SphereGeometry(9000,64,32),new THREE.MeshBasicMaterial({map:rt.texture,side:THREE.BackSide,depthWrite:false,depthTest:false}));
sky.renderOrder=-10;sky.frustumCulled=false;sky.visible=false;sc.add(sky);
// Hintergrundsterne (Punktgrößen als Winkel, damit Bild und Cubemap übereinstimmen)
const SB=BG.filter(b=>b[3]<7),N=SB.length,pos=new Float32Array(N*3),cl=new Float32Array(N*3),mg=new Float32Array(N);
SB.forEach((b,i)=>{pos.set([b[0]*8000,b[2]*8000,-b[1]*8000],i*3);mg[i]=Math.pow(Math.min(1,Math.max(0,(6.8-b[3])/8)),1.6);const c=(b[5]||"225,232,255").split(",").map(Number);cl.set([.35+c[0]/255*.65,.35+c[1]/255*.65,.35+c[2]/255*.65],i*3)});
const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(pos,3));g.setAttribute("aColor",new THREE.BufferAttribute(cl,3));g.setAttribute("aMag",new THREE.BufferAttribute(mg,1));
const stars=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:{uPx:pxR,uMin:minA},vertexShader:`attribute vec3 aColor;attribute float aMag;uniform float uPx;uniform float uMin;varying vec3 vC;varying float vA;
void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);gl_PointSize=uMin*(1.0+2.6*aMag)*uPx*2.0;vC=aColor;vA=0.3+0.7*aMag;}`,
fragmentShader:`varying vec3 vC;varying float vA;void main(){vec2 p=gl_PointCoord*2.0-1.0;float a=exp(-dot(p,p)*4.0)*vA;if(a<0.004)discard;gl_FragColor=vec4(vC,a);}`,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));
stars.frustumCulled=false;sc.add(stars);
const bh=createBlackHole(THREE,{size:1,influence:28,quality:matchMedia("(pointer: coarse)").matches?"low":"medium",envSize:512,diskOuter:13,
onBeforeEnvRender:s=>{pxR.value=s/2},onAfterEnvRender:()=>{pxR.value=BH3.fpx||BH3.px*.94}});
sc.add(bh.object);
Object.assign(BH3,{R,sc,cam,bh,sky,stars,st:2});
}catch(e){console.warn(e);BH3.st=-1}bh3Done()}
function bh3Orient(o,full){const v=o.v||[1,0,0],dir=new THREE.Vector3(v[0],v[2],-v[1]).normalize(),zL=dir.clone().negate(),up=Math.abs(zL.y)<.95?new THREE.Vector3(0,1,0):new THREE.Vector3(1,0,0),yL=up.addScaledVector(zL,-up.dot(zL)).normalize(),xL=new THREE.Vector3().crossVectors(yL,zL);
BH3.bh.object.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xL,yL,zL)).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),.16));
const a=full?10*D:0,d=full?34:30;BH3.cam.up.set(0,1,0);BH3.cam.position.copy(zL).multiplyScalar(Math.cos(a)*d).addScaledVector(yL,Math.sin(a)*d);BH3.cam.lookAt(0,0,0);BH3.bh.invalidateEnvironment()}
function bh3Set(o){const p=bhParams(o);BH3.o=o;BH3.bh.set({temperature:p.temperature,brightness:p.brightness,glow:p.glow,speed:p.speed,doppler:BH3.dop,disk:p.disk&&BH3.disk})}
// Vollbild: frei drehbar und zoombar
const b3El=document.createElement("div");b3El.id="bh3";b3El.hidden=true;
b3El.setAttribute("role","dialog");b3El.setAttribute("aria-modal","true");b3El.setAttribute("aria-labelledby","b3n");
b3El.innerHTML='<div class="b3h"><div class="kind" id="b3k"></div><h2 id="b3n"></h2><p id="b3d"></p></div><button type="button" class="x" id="b3x" aria-label="Schließen">×</button><div class="b3f"><div class="b3controls" role="group" aria-label="Kamera"><button type="button" data-cam="in" aria-label="Hineinzoomen">+</button><button type="button" data-cam="out" aria-label="Herauszoomen">−</button><button type="button" data-cam="reset">Kamera zurücksetzen</button></div><div class="b3copy"><p id="b3s"></p><div class="b3t"><button type="button" data-k="dop" aria-pressed="true">Doppler</button><button type="button" data-k="disk" aria-pressed="true">Scheibe</button><button type="button" id="bhRay" aria-pressed="false">3D-WebGL</button><button type="button" data-q="scheibe" aria-pressed="true">Scheibe</button><button type="button" data-q="torus" aria-pressed="true">Torus</button><button type="button" data-q="kegel" aria-pressed="true">Kegel</button><button type="button" data-q="jet" aria-pressed="true">Jet</button><button type="button" data-q="galaxie" aria-pressed="true">Galaxie</button><button type="button" id="qLens" aria-pressed="false">Linsenbild</button></div><p class="b3i" id="bhMode" role="status"></p></div></div>';
document.body.appendChild(b3El);
const bhGet=id=>document.getElementById(id);
const BF={canvas:null,raf:0},BC={yaw:0,pitch:.30,zoom:1,ptr:new Map(),pair:0,q:{},lens:false};
const bhClamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function bhReset(){BC.yaw=0;BC.pitch=.30;BC.zoom=1}
function bhMove(dx,dy){BC.yaw=(BC.yaw-dx+Math.PI*3)%(Math.PI*2)-Math.PI;BC.pitch=bhClamp(BC.pitch+dy,-1.47,1.47)}
function bhZoom(f){BC.zoom=bhClamp(BC.zoom*f,.32,3.8)}
function bhAction(k){if(k==="reset")bhReset();
else if(k==="in"||k==="out")bhZoom(k==="in"?1.24:1/1.24);
else if(k==="left")bhMove(-.20,0);else if(k==="right")bhMove(.20,0);
else if(k==="up")bhMove(0,.15);else if(k==="down")bhMove(0,-.15)}
function bhInputClear(){BC.ptr.clear();BC.pair=0}
function bhDistance(){const [a,b]=BC.ptr.values();return a&&b?Math.hypot(a[0]-b[0],a[1]-b[1]):0}
function bhInputLayer(el){
 if(el.dataset.bhInput)return;el.dataset.bhInput="1";
 el.addEventListener("pointerdown",e=>{if(e.button!==0||BC.ptr.size>=2)return;try{el.setPointerCapture(e.pointerId)}catch{}BC.ptr.set(e.pointerId,[e.clientX,e.clientY]);BC.pair=bhDistance()});
 el.addEventListener("pointermove",e=>{const a=BC.ptr.get(e.pointerId);if(!a)return;const x=e.clientX,y=e.clientY;BC.ptr.set(e.pointerId,[x,y]);
 if(BC.ptr.size===2){const n=bhDistance();if(n>10&&BC.pair>10)bhZoom(bhClamp(n/BC.pair,.8,1.25));BC.pair=n;return}
 const speed=4.2/Math.max(260,Math.min(el.clientWidth||innerWidth,el.clientHeight||innerHeight));
 bhMove(bhClamp(x-a[0],-50,50)*speed,bhClamp(y-a[1],-50,50)*speed)});
 for(const type of ["pointerup","pointercancel","lostpointercapture"])el.addEventListener(type,e=>{if(BC.ptr.delete(e.pointerId))BC.pair=bhDistance()});
 el.addEventListener("wheel",e=>{if(!e.deltaY||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;e.preventDefault();
 const sign=e.deltaMode===1?16:e.deltaMode===2?innerHeight:1;
 bhZoom(Math.exp(bhClamp(-e.deltaY*sign,-115,115)*.00165))},{passive:false});
}
addEventListener("blur",bhInputClear);
function bhSay(s){bhGet("bhMode").textContent=s}
function bhFallbackClose(){cancelAnimationFrame(BF.raf);if(BF.canvas){BF.canvas.remove();BF.canvas=null}}
function bhFallbackOpen(o){
 bhFallbackClose();const qso=o.t==="qso";
 const c=document.createElement("canvas"),g=c.getContext("2d");
 if(!g){
   const el=document.createElement("div");el.className="bh-static";
   el.innerHTML=qso?QUASAR_STATIC:'<svg viewBox="0 0 480 320" width="100%" height="100%" role="img" aria-label="Schematische Ansicht eines Schwarzen Lochs"><rect width="480" height="320" fill="#080d20"/><ellipse cx="240" cy="145" rx="116" ry="29" fill="none" stroke="#ffa167" stroke-width="9"/><circle cx="240" cy="145" r="36" fill="#02040a" stroke="#ffe0a2" stroke-width="3"/><path d="M125 146a115 28 0 0 0 230 0" fill="none" stroke="#ffab70" stroke-width="7"/></svg>';
   b3El.prepend(el);BF.canvas=el;
   bhSay("Statische Darstellung: Diese Ansicht unterstützt kein Canvas.");return;
 }
 c.className="b3fallback";if(qso)c.setAttribute("role","img");c.setAttribute("aria-label",qso?"Drehbare 3D-Darstellung eines Quasars":"Schematische, drehbare Darstellung eines Schwarzen Lochs");b3El.prepend(c);BF.canvas=c;bhInputLayer(c);
const scene=qso?quasarScene(o):null,lensCache={};
const stars=Array.from({length:260},(_,i)=>{const r=seeded(i+19);return[r(),r(),.4+r()*1.1,.15+r()*.6]});
let lastQ=-Infinity,keyQ="";
function render(now){
 if(!BH3.full||BF.canvas!==c)return;
 const w=innerWidth,h=innerHeight,dp=Math.min(devicePixelRatio||1,1.5);
 if(qso){
   const key=[w,h,dp,BC.yaw,BC.pitch,BC.zoom,JSON.stringify(BC.q),BC.lens].join(":");
   if(key===keyQ&&(REDUCED.matches||now-lastQ<32)){BF.raf=requestAnimationFrame(render);return}
   lastQ=now;keyQ=key;
 }
 if(c.width!==Math.round(w*dp)||c.height!==Math.round(h*dp)){c.width=Math.round(w*dp);c.height=Math.round(h*dp)}
 g.setTransform(dp,0,0,dp,0,0);g.fillStyle="#02040a";g.fillRect(0,0,w,h);
 for(const [x,y,r,a] of stars){g.fillStyle=`rgba(210,225,255,${a})`;g.beginPath();const sx=((x+BC.yaw*.19)%1+1)%1,sy=((y+BC.pitch*.14)%1+1)%1;g.arc(sx*w,sy*h,r,0,Math.PI*2);g.fill()}
 const t=REDUCED.matches?0:now/1000;
 if(qso&&BC.lens)drawQuasarLens(g,o,w,h,BC,lensCache);
 else if(qso)drawQuasarScene(g,scene,w,h,BC,t);
 else{g.save();g.translate(w/2,h*(h<500?.42:.43));
   drawBHVisual(g,o,Math.max(12,Math.min(w,h)*.155*BC.zoom),BC.pitch,Math.sin(BC.yaw)*.50-.18,t,BH3.disk,BH3.dop);g.restore()}
 BF.raf=requestAnimationFrame(render);
}

render(performance.now());
}
function bh3Open(o){
 if(BH3.full&&BH3.o===o)return;
 if(BH3.full)bh3Close();
 const active=document.activeElement;
 BH3.restoreFocus=active&&active!==document.body&&!active.closest("[hidden]")?active:bhGet("b3b");
 BH3.token=(BH3.token||0)+1;BH3.o=o;BH3.full=true;BH3.pending=false;
 b3El.hidden=false;BH3.disk=BH3.dop=true;bhReset();bhInputClear();
 const qso=o.t==="qso",p=qso?null:bhParams(o),jet=qso?quasarJetMode(o):null;
 bhGet("b3k").textContent=qso?jet==="blazar"?"Blazar · aktiver Galaxienkern":"Quasar · aktiver Galaxienkern":o.mass>1e5?"Supermassereiches Schwarzes Loch":"Stellares Schwarzes Loch";
 bhGet("b3k").style.color=qso?"var(--qs)":"";
 bhGet("b3n").textContent=o.name;
 bhGet("b3d").textContent=o.mass?`${qso?"Zentrales Schwarzes Loch: ":""}${fmass(o.mass)} · Ereignishorizont-Ø ${fkm(2*RS_KM*o.mass)}`:qso?"Masse des zentralen Schwarzen Lochs hier nicht hinterlegt":"Masse nicht genau bekannt";
 bhGet("b3s").textContent=qso?quasarCaption(o):p.state;
 if(qso&&o.name==="Einsteinkreuz"){
   const lens=document.createElement("a");
   lens.href="https://science.nasa.gov/asset/hubble/the-gravitational-lens-g2237-0305/";
   lens.target="_blank";lens.rel="noopener noreferrer";lens.textContent="Hubble-Aufnahme: vier Bilder desselben Quasars";
   bhGet("b3s").append(" Die Simulation zeigt den Kern selbst, nicht das vervierfachte Linsenbild. ",lens);
 }
 const ray=bhGet("bhRay");ray.setAttribute("aria-pressed","false");ray.hidden=qso;ray.disabled=qso||BH3.st===-1;
 // Quasar: Bausteine des vereinheitlichten Modells einzeln schalten; Linsenbild nur bei Gravitationslinsen
 BC.q={};BC.lens=false;
 for(const b of b3El.querySelectorAll("[data-q]")){b.hidden=!qso;b.disabled=false;b.setAttribute("aria-pressed","true")}
 {const L=bhGet("qLens");L.hidden=!(qso&&quasarLens(o));L.setAttribute("aria-pressed","false")}
 for(const b of b3El.querySelectorAll("[data-k]")){b.hidden=qso;b.disabled=qso||!p.disk;b.setAttribute("aria-pressed",String(!qso&&p.disk&&BH3[b.dataset.k]))}
 bhSay(qso?"3D-Modell, keine Aufnahme; Größen logarithmisch gestaucht, Farben und Blickwinkel illustrativ. Ziehen zum Drehen, zwei Finger oder +/− zum Zoomen.":"Schematisches Modell · Ziehen zum Drehen, zwei Finger oder +/− zum Zoomen."+(p.disk?"":" Der helle Rand markiert den Schatten, keine Gasscheibe."));
 bhFallbackOpen(o);bhGet("b3x").focus({preventScroll:true});
 if(qso)return;
 // Die 2D-Ansicht bleibt sichtbar und bedienbar, bis WebGL wirklich zeichnet.
 if(BH3.st===-1)bhSay("WebGL ist hier nicht verfügbar. Das schematische Modell bleibt aktiv.");
 else bhToggleRay();
}
function bh3Size(){const R=BH3.R;R.setPixelRatio(BH3.fdpr);R.setSize(innerWidth,innerHeight,false);BH3.cam.aspect=innerWidth/innerHeight;BH3.cam.updateProjectionMatrix();BH3.fpx=innerHeight*BH3.fdpr*.5/Math.tan(BH3.cam.fov*Math.PI/360)}
function bhApplyCamera(){
 const d=bhClamp(34/BC.zoom,8.5,120),p=BC.pitch,a=BC.yaw;
 BH3.cam.position.copy(BH3.axis).multiplyScalar(Math.cos(p)*Math.cos(a)*d)
   .addScaledVector(BH3.side,Math.cos(p)*Math.sin(a)*d).addScaledVector(BH3.up,Math.sin(p)*d);
 BH3.cam.lookAt(0,0,0);
}
function bhRender(now){
 bhApplyCamera();const s=BH3.cam.position;BH3.sky.position.copy(s);BH3.stars.position.copy(s);
 BH3.bh.update(BH3.R,BH3.sc,BH3.cam,now/1000);BH3.R.render(BH3.sc,BH3.cam);
}
function bh3Loop(now){
 if(!BH3.full||!BH3.rendering)return;
 try{bhRender(now);BH3.raf=requestAnimationFrame(bh3Loop)}catch(e){bhUse2D("3D-Darstellung abgebrochen. Schematisches Modell bleibt aktiv.",true)}
}
function bhUnplug(){
 BH3.rendering=false;BH3.pending=false;bhGet("bhRay").removeAttribute("aria-busy");cancelAnimationFrame(BH3.raf);
 if(BH3.R)BH3.R.domElement.remove();
 if(BH3.sky){BH3.sky.visible=false;BH3.sky.position.set(0,0,0);BH3.stars.position.set(0,0,0);
 BH3.cam.fov=56;BH3.cam.aspect=1;BH3.cam.updateProjectionMatrix();
 BH3.R.setPixelRatio(1);BH3.R.setSize(BH3.px,BH3.px,false);BH3.bh.invalidateEnvironment()}
}
function bhUse2D(reason,failed=false){
 const o=BH3.o;try{bhUnplug()}catch(e){}
 bhGet("bhRay").setAttribute("aria-pressed","false");
 if(failed){BH3.st=-1;bhGet("bhRay").disabled=true}
 bhInputClear();bhSay(reason);
 if(!BF.canvas&&BH3.full&&o)bhFallbackOpen(o);
}
function bhToggleRay(){
 if(BH3.rendering){bhUse2D("Schematisches Modell · Ziehen zum Drehen, zwei Finger oder +/− zum Zoomen.");return}
 if(BH3.pending||!BH3.full||BH3.o?.t==="qso")return;
 const token=BH3.token,o=BH3.o;
 BH3.pending=true;bhGet("bhRay").setAttribute("aria-busy","true");bhSay("3D wird geladen. Das schematische Modell bleibt solange bedienbar.");
 const ready=()=>{
   if(!BH3.full||BH3.token!==token)return;
   BH3.pending=false;bhGet("bhRay").removeAttribute("aria-busy");
   if(BH3.st!==2){bhUse2D("WebGL ist hier nicht verfügbar. Das schematische Modell bleibt aktiv.",true);return}
   try{
    const R=BH3.R,c=R.domElement;BH3.fdpr=Math.min(devicePixelRatio||1,matchMedia("(pointer: coarse)").matches?1.15:1.5);
    c.className="b3c";bhInputLayer(c);
    if(!c.dataset.bhLoss){c.dataset.bhLoss="1";c.addEventListener("webglcontextlost",e=>{e.preventDefault();if(BH3.full&&BH3.rendering)bhUse2D("3D-Verbindung verloren. Schematisches Modell bleibt aktiv.",true);else BH3.st=-1})}
    BH3.sky.visible=true;bh3Set(o);bh3Orient(o,true);
    const v=o.v||[1,0,0],V=THREE.Vector3;
    BH3.axis=new V(-v[0],-v[2],v[1]).normalize();BH3.up=Math.abs(BH3.axis.y)<.95?new V(0,1,0):new V(1,0,0);
    BH3.up.addScaledVector(BH3.axis,-BH3.up.dot(BH3.axis)).normalize();BH3.side=new V().crossVectors(BH3.up,BH3.axis);BH3.cam.up.copy(BH3.up);
    BH3.cam.fov=innerWidth/innerHeight<.8?62:50;bh3Size();bhRender(performance.now());
    if(R.getContext().isContextLost()||R.info.programs?.some(p=>p.diagnostics?.runnable===false))throw new Error("WebGL konnte nicht zeichnen");
    bhInputClear();bhFallbackClose();b3El.prepend(c);BH3.rendering=true;
    bhGet("bhRay").setAttribute("aria-pressed","true");bhSay("3D-WebGL · Ziehen zum Drehen, zwei Finger oder +/− zum Zoomen.");
    BH3.raf=requestAnimationFrame(bh3Loop);
   }catch(e){bhUse2D("3D ist hier nicht darstellbar. Schematisches Modell bleibt aktiv.",true)}
 };
 if(BH3.st===2||BH3.st===-1)ready();else{BH3.wait.push(ready);bh3Load()}
}
function bh3Close(){
 if(!BH3.full)return;BH3.full=false;BH3.token++;b3El.hidden=true;
 if(BH3.o?.t!=="qso")try{bhUnplug()}catch(e){BH3.st=-1}
 bhFallbackClose();bhInputClear();BH3.o=null;
 BH3.restoreFocus?.focus?.({preventScroll:true});
}
bhGet("b3x").onclick=bh3Close;bhGet("bhRay").onclick=bhToggleRay;
b3El.querySelectorAll("[data-cam]").forEach(b=>b.onclick=()=>bhAction(b.dataset.cam));
const BH_KEYS={ArrowLeft:"left",ArrowRight:"right",ArrowUp:"up",ArrowDown:"down","+":"in","=":"in","-":"out",Home:"reset","0":"reset"};
addEventListener("keydown",e=>{if(!BH3.full||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key==="Tab"){
   const buttons=[...b3El.querySelectorAll("button:not(:disabled)")],first=buttons[0],last=buttons[buttons.length-1],cur=document.activeElement;
   if(!b3El.contains(cur)||e.shiftKey&&cur===first||!e.shiftKey&&cur===last){e.preventDefault();(e.shiftKey?last:first)?.focus()}
   return;
 }
 const k=BH_KEYS[e.key];if(e.key==="Escape"){e.preventDefault();e.stopImmediatePropagation();bh3Close();return}
 if(k){e.preventDefault();e.stopImmediatePropagation();bhAction(k)}
},true);
addEventListener("resize",()=>{if(BH3.full&&BH3.rendering){try{bh3Size()}catch(e){bhUse2D("3D ist hier nicht darstellbar. Schematisches Modell bleibt aktiv.",true)}}});
b3El.querySelectorAll("[data-q]").forEach(b=>b.onclick=()=>{const k=b.dataset.q;BC.q[k]=BC.q[k]===false;b.setAttribute("aria-pressed",String(BC.q[k]))});
bhGet("qLens").onclick=()=>{BC.lens=!BC.lens;bhGet("qLens").setAttribute("aria-pressed",String(BC.lens));
 for(const b of b3El.querySelectorAll("[data-q]"))b.disabled=BC.lens;
 bhSay(BC.lens?"Linsenbild: Ziehen verschiebt den Quasar hinter der Linsengalaxie; +/− zoomt. Berechnet mit der Linsengleichung (isotherme Kugel + Scherung).":"3D-Modell, keine Aufnahme; Größen logarithmisch gestaucht, Farben und Blickwinkel illustrativ. Ziehen zum Drehen, zwei Finger oder +/− zum Zoomen.")};
b3El.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{const k=b.dataset.k;BH3[k]=!BH3[k];b.setAttribute("aria-pressed",String(BH3[k]));if(BH3.rendering&&BH3.o)bh3Set(BH3.o)});

/* Quelle: sternkarte/programm/02-planetarium-eingabe.js */
function sourceHint(label,href){return `<p class="hint"><a href="${esc(href)}">${esc(label)}</a></p>`}
function objectSourceHint(o){
 if(o.t==="bh"&&BH_MEASUREMENTS[o.name]){
  const m=BH_MEASUREMENTS[o.name];
  return sourceHint("Masse: "+m.mass.text,m.mass.url)+sourceHint("Entfernung: "+m.distance.text,m.distance.url)+sourceHint("Weitere Quellen und Modellgrenzen","./quellen.html#schwarze-loecher");
 }
 if(o.t==="qso"&&QSO_PHOTOMETRY[o.name]){
  const refs=QSO_PHOTOMETRY[o.name].map(m=>sourceHint("Helligkeit: "+m.band,m.url)).join("");
  return refs+sourceHint("Weitere Quasar-Quellen","./quellen.html#quasare");
 }
 const section=o.t==="bh"?"schwarze-loecher":o.t==="qso"?"quasare":"sonnensystem";
 const label=o.t==="star" && o.rad!=null&&!o.facts?.verifiedRadius?"Quellen und offene Einzelwerte":"Daten- und Modellquellen";
 return sourceHint(label,"./quellen.html#"+section);
}
function bodySourceHint(S,b){
 if(b[6]==="p"&&EXOPLANET_QUELLEN[b[0]])return sourceHint("Einzelquellen zu Bahn, Radius und Masse","./quellen.html#"+exoAnchor(b[0]));
 if(b[6]==="c")return sourceHint("Kandidatenstatus und offene Belege","./quellen.html#offen");
 return sourceHint("Daten- und Modellquellen","./quellen.html#sonnensystem");
}
function exoOrbitLabel(S,b,k,display){
 if(b[6]==="c"&&S!==SYS.Sonne)return "Modellwert: "+display;
 if(S===SYS.Sonne||b[6]!=="p")return display;
 return exoField(b,k)?display:"Im Archiv nicht angegeben";
}
function showInfo(o){const wasOpen=!info.hidden;info.dataset.objectKind=o.t;let kind,sub,dl=[],txt="",cmp="";const c=col(o);
if(o.t==="skybody"){const moon=o.name==="Mond";kind=moon?"Mond · am Himmel":"Planet · am Himmel";sub=moon?"Vom Beobachtungsort aus":"Geozentrische Näherung";dl=[[moon?"Entfernung":"Entfernung zur Erde",fkm(o.au*AU_KM)],["Beleuchteter Anteil",nf(o.phase*100)+" %"]];txt=moon?"Mondort nach der Mondtheorie ELP-2000/82 (gekürzt nach J. Meeus) mit Parallaxe für deinen Ort – genau auf wenige Bogensekunden. Hineinzoomen zeigt Phase und echte Größe; Finsternisse erscheinen am Himmel.":"Position aus den Bahnelementen des JPL (gültig 1800–2050), auf Bogenminuten genau. Weit herausgezoomt sind die Planetensymbole vergrößert; vor der Sonne erscheinen Merkur und Venus als dunkle Scheibe.";}
else if(o.t=="star"&&o.rad==null){kind="Fixstern";sub=o.con?"Sternbild "+o.con:"";dl=[...(o.dist?[["Entfernung",fly(o.dist)],["Licht unterwegs",nf(o.dist,o.dist<10?1:0)+" Jahre"]]:[["Entfernung","nicht genau bekannt"]]),["Spektraltyp",o.sp],["Helligkeit",nf(o.mag,2)+" mag"],...(o.alias&&o.alias.length?[["Bezeichnung",o.alias.join(", ")]]:[])];txt="Ein Stern aus dem HYG-Sternkatalog. Seine Größe ist hier nicht hinterlegt."}
else if(o.t=="star"){kind="Fixstern";sub="Sternbild "+o.con;const km=o.rad*696000;
const oblate=o.facts?.radEq&&o.facts?.radPol;
const radiusLabel=o.facts?.radiusModel?"Radius (Modellschätzung)":o.facts?.verifiedRadius?"Radius":"Radius (Einzelbeleg offen)";
dl=[["Entfernung",(o.facts?.distApprox?"ca. ":"")+fly(o.dist)],["Licht unterwegs",nf(o.dist,o.dist<10?1:0)+" Jahre"],...(oblate?[
 ["Äquatorradius",nf(o.facts.radEq,3)+" × Sonnenradius"],["Polradius",nf(o.facts.radPol,3)+" × Sonnenradius"],
 [o.facts?.equivalentRadius?"Gleichvolumiger Vergleichsradius":"Mittlerer Radius",nf(o.rad,3)+" × Sonnenradius"]
]:[[radiusLabel,nf(o.rad,o.facts?.radiusDecimals??(o.rad<10?2:0))+" × Sonne"],["Aus Radius berechneter Durchmesser",fkm(km*2)]]),["Spektraltyp",o.sp],["Helligkeit",nf(o.mag,2)+" mag"]];
const orb=[["Merkurbahn",83],["Venusbahn",155],["Erdbahn",215],["Marsbahn",328],["Jupiterbahn",1118]].filter(x=>o.rad>=x[1]).pop();
txt=oblate?"Der Stern rotiert schnell. Dadurch ist er am Äquator breiter und an den Polen abgeflacht.":orb?`An die Stelle der Sonne gesetzt, würde ${o.name} über die ${orb[0]} hinausreichen.`:o.rad>=1?`In ${o.name} hätten rund ${nf(o.rad**3)} Sonnen Platz.`:`${o.name} ist kleiner als die Sonne: ihr Durchmesser beträgt ${nf(o.rad*100)} % des Sonnendurchmessers.`;
if(o.facts?.radiusNote)txt+=" "+o.facts.radiusNote;
cmp=bars([["Sonne",1],[o.name,o.rad,c]])}
else if(o.t=="bh"){kind=o.mass>1e5?"Supermassereiches Schwarzes Loch":"Stellares Schwarzes Loch";sub=o.where;const d=2*RS_KM*o.mass;
dl=[["Entfernung",fly(o.dist)],["Masse",fmass(o.mass)],["Ereignishorizont-Ø (ohne Rotation)",fkm(d)],["Schwarzschildradius",fkm(d/2)]];
const ref=[["Berlin",40],["die Erde",12742],["die Sonne",1.39e6],["die Erdbahn",2*AU_KM],["die Neptunbahn",60*AU_KM]].filter(x=>d>=x[1]).pop();
txt=o.note+" "+(ref?`Sein Ereignishorizont ist größer als ${ref[0]}.`:"Sein Ereignishorizont würde in eine Kleinstadt passen.");
cmp=bars([["Erde",12742],["Sonne",1.39e6],[o.name,d,c]])}
else if(o.t=="qso"){kind=["Markarian 421","3C 279","OJ 287"].includes(o.name)?"Blazar (aktiver Galaxienkern)":"Quasar";sub="Rotverschiebung z = "+nf(o.z,3);const d=2*RS_KM*o.mass;
dl=[["Lichtlaufdistanz",fly(o.lt)],["Heutige Entfernung",fly(o.dist)],["Licht ausgesandt vor",nf(o.lt/1e9,2)+" Mrd. Jahren"],...(o.mass?[["Zentrales Schwarzes Loch",fmass(o.mass)],...(o.msrc?[["Wie die Masse bestimmt wurde",o.msrc]]:[]),["Ereignishorizont-Ø (ohne Rotation)",fkm(d)]]:[["Zentrales Schwarzes Loch","Masse hier nicht hinterlegt"]]),...((QSO_PHOTOMETRY[o.name]||[]).map(m=>["Helligkeit · "+m.band,nf(m.value,3)+(m.error!=null?" ± "+nf(m.error,3):"")+" mag"]))];
txt=o.note+` Das Licht, das heute ankommt, startete, als das Universum ${nf((13.8e9-o.lt)/1e9,2)} Mrd. Jahre alt war.`;
cmp=o.mass?bars([["Sonnensystem",60*AU_KM],[o.name,d,c]]):""}
else{kind="Stern";sub="Unser Heimatstern";dl=[["Entfernung","8,3 Lichtminuten"],["In km","149,6 Mio. km"],["Radius","696.000 km"],["Spektraltyp","G2V"],["Helligkeit","−26,7 mag"]];txt="Unser nächster Stern. Andere Sterne sind tagsüber in der Regel nicht mit bloßem Auge sichtbar; die Atlasansicht zeigt sie dennoch."}
info.innerHTML=`<button class="x" id="ix" aria-label="Schließen">×</button><button type="button" class="chip infoMore" id="infoMore" aria-expanded="false"><span>Details</span><svg class="ic" aria-hidden="true"><use href="#i-down"/></svg></button><div class="head" id="ih"><button type="button" class="tog" id="infoToggle" aria-label="Details ein- oder ausklappen" aria-expanded="false"></button><div class="kind" style="color:${c}">${esc(kind)}</div><h2>${esc(o.name)}</h2><div class="sub">${esc(sub+(dl[0]?" · "+dl[0][1]:""))}</div>${o.t==="bh"?'<div class="bhPosition" id="bhPosition"></div>':""}${o.t==="bh"||o.t==="qso"?`<button class="b3btn" id="b3b">${o.t==="qso"?"Quasar-Modell":"◉ 3D-Ansicht"}</button>${o.t==="qso"?'<button class="b3btn" id="qsimB" title="Wie ein Quasar entsteht, live gerechnet">Simulation</button><button type="button" class="b3btn" id="q3dB" title="Wie ein Quasar entsteht, in 6 Phasen erklärt">Erklärungsmodell</button>':""}`:isStellarDetail(o)?'<button type="button" class="b3btn" id="stellarDetailButton">Stern im Detail</button>':o.t==="sun"?'<button type="button" class="b3btn" id="sun3dB" title="Die Sonne in 3D: Oberfläche, Sonnenflecken, Eruptionen und Aufbau">Erklärungsmodell</button>':""}</div><div class="sd" id="sd"></div><div id="infoPrimary" class="factCols"><dl>${dl.map(r=>`<dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd>`).join("")}<dt>Jetzt am Himmel</dt><dd id="now"></dd></dl><div class="factText"><p>${esc(txt)}</p>${o.facts?.source?`<p class="hint">Quelle: <a href="${esc(o.facts.source)}" target="_blank" rel="noopener noreferrer">${esc(o.facts.sourceName)}</a></p>`:""}${o.facts?.extraSource?sourceHint(o.facts.extraSourceName,o.facts.extraSource):""}${objectSourceHint(o)}${cmp}</div></div>${o.t==="skybody"?'<button class="chip" id="bodyOrbit" style="margin-top:14px">Im Sonnensystem ansehen</button>':sysHtml(o)}`;
if(o.t==="skybody"){const vals=info.querySelectorAll("dl dd");vals[0].id="skyDist";vals[1].id="skyPhase";document.getElementById("bodyOrbit").onclick=()=>{select(SUN);selBody(o.i)}}delete info.dataset.h2;delete info.dataset.kd;info.dataset.sub=sub+(dl[0]?" · "+dl[0][1]:"");info.hidden=false;info.classList.add("min");info.scrollTop=0;infoSwap(wasOpen);document.getElementById("ix").onclick=()=>{info.hidden=true};{const b=document.getElementById("b3b");if(b){b.onclick=()=>bh3Open(o)}const qs=document.getElementById("qsimB");if(qs)qs.onclick=()=>openQsim(false,o);const star=document.getElementById("stellarDetailButton");if(star)star.onclick=()=>stellarDetailOpen(o);const q3=document.getElementById("q3dB");if(q3)q3.onclick=()=>openModel3d("quasar");const s3=document.getElementById("sun3dB");if(s3)s3.onclick=()=>openModel3d("sonne")}nowLine()}
// Neuer Inhalt in einer schon offenen Karte gleitet herein (CSS #info.swap); beim ersten Öffnen übernimmt das Einblenden der Karte.
function infoSwap(wasOpen){info.classList.remove("swap");if(!wasOpen||REDUCED.matches)return;void info.offsetWidth;info.classList.add("swap")}
// Auf- und Zuklappen ändert die Höhe weich (FLIP: Höhe vorher und nachher messen, dazwischen animieren)
// Knopf „Details“/„Weniger“ und der Griff zeigen denselben Zustand
function syncInfoMore(){const min=info.classList.contains("min"),b=document.getElementById("infoMore");document.getElementById("infoToggle")?.setAttribute("aria-expanded",String(!min));
 if(b){b.setAttribute("aria-expanded",String(!min));b.firstChild.textContent=min?"Details":"Weniger";b.title=min?"Alle Angaben zeigen (oder die Karte hochziehen)":"Karte verkleinern (oder herunterziehen)"}}
function compactInfo(min){
 const was=info.classList.contains("min"),h0=info.hidden?0:info.offsetHeight;
 info.classList.toggle("min",min);syncInfoMore();
 if(was===min||!h0||REDUCED.matches||!info.animate)return;
 const h1=info.offsetHeight;if(Math.abs(h1-h0)<4)return;
 info.animate([{height:h0+"px",overflow:"hidden"},{height:h1+"px",overflow:"hidden"}],{duration:380,easing:"cubic-bezier(.16,1,.3,1)"});
}
/* Karte als Blatt (Handy): Am Kopf gezogen wächst oder schrumpft sie mit dem Finger zwischen kompakt und ganz offen;
   beim Loslassen rastet sie je nach Weg und Wischtempo ein. Kompakt weit nach unten gezogen schließt sie.
   Kurzes Antippen von Kopf oder Griff klappt um; dazu der Knopf „Details“/„Weniger“. */
let infoPress=null;
const infoSheet=()=>matchMedia("(max-width:820px)").matches;
// Höhe im anderen Zustand messen (kurz umschalten, ohne dass ein Bild dazwischen gezeichnet wird)
function infoHeightOf(min){const was=info.classList.contains("min");info.classList.toggle("min",min);const h=info.offsetHeight;info.classList.toggle("min",was);return h}
info.addEventListener("pointerdown",e=>{infoPress=null;if(e.isPrimary&&e.button===0&&e.target.closest("#ih")&&!e.target.closest("button:not(#infoToggle)")){infoPress={id:e.pointerId,x:e.clientX,y:e.clientY,drag:false,t:performance.now(),v:0,ly:e.clientY,lt:performance.now()};if(infoSheet())try{info.setPointerCapture(e.pointerId)}catch(_){}}});
info.addEventListener("pointermove",e=>{
 const a=infoPress;if(!a||a.id!==e.pointerId||!infoSheet())return;
 const dy=e.clientY-a.y,now=performance.now();if(now>a.lt){a.v=a.v*.6+((e.clientY-a.ly)/(now-a.lt))*.4;a.ly=e.clientY;a.lt=now}
 if(!a.drag){if(Math.abs(dy)<6||Math.abs(e.clientX-a.x)>Math.abs(dy))return;
  a.drag=true;a.min=info.classList.contains("min");a.hMin=a.min?info.offsetHeight:infoHeightOf(true);a.hFull=a.min?infoHeightOf(false):info.offsetHeight;
  info.classList.add("dragging");info.classList.remove("min");info.style.overflow="hidden";info.scrollTop=0}
 // nach oben wächst die Karte (über „ganz offen“ hinaus nur gedämpft), nach unten schrumpft sie bis kompakt und rutscht dann weg
 let h=(a.min?a.hMin:a.hFull)-dy;if(h>a.hFull)h=a.hFull+(h-a.hFull)*.25;
 if(h<a.hMin){info.style.height=a.hMin+"px";info.style.translate="0 "+(a.hMin-h).toFixed(1)+"px"}else{info.style.height=h.toFixed(1)+"px";info.style.translate=""}
});
function infoRelease(e,cancel){
 const a=infoPress;infoPress=null;if(!a||a.id!==e.pointerId)return;
 const dy=e.clientY-a.y;
 if(!a.drag){info.classList.remove("dragging");if(!cancel&&infoSheet()&&Math.abs(dy)<8&&Math.abs(e.clientX-a.x)<14)compactInfo(!info.classList.contains("min"));return}
 const h=info.offsetHeight,down=a.min?dy:dy-(a.hFull-a.hMin);
 // weit über „kompakt“ hinaus nach unten: schließen
 if(!cancel&&down>110&&h<=a.hMin+1){info.classList.remove("dragging");info.classList.add("min");syncInfoMore();info.style.height="";info.style.overflow="";info.style.translate="0 "+(down+30)+"px";info.hidden=true;setTimeout(()=>{if(info.hidden)info.style.translate=""},320);return}
 // Einrasten: Wischtempo zählt mehr als der Weg (aber nicht, wenn der Finger vor dem Loslassen stillstand)
 const v=performance.now()-a.lt>120?0:a.v,frac=(h-a.hMin)/Math.max(1,a.hFull-a.hMin),open=cancel?!a.min:v<-.4?true:v>.4?false:frac>.5;
 const to=open?a.hFull:a.hMin;info.classList.remove("dragging");info.style.translate="";
 const done=()=>{info.style.height="";info.style.overflow="";info.classList.toggle("min",!open);syncInfoMore()};
 if(REDUCED.matches||!info.animate||Math.abs(to-h)<2){done();return}
 info.style.height=to+"px";
 info.animate([{height:h+"px"},{height:to+"px"}],{duration:Math.min(320,160+Math.abs(to-h)*.6),easing:"cubic-bezier(.2,.8,.2,1)"}).onfinish=done;
}
info.addEventListener("pointerup",e=>infoRelease(e,false));
info.addEventListener("pointercancel",e=>infoRelease(e,true));
// Knopf „Details“; der Griff per Tastatur (Antippen und Ziehen erledigt pointerup)
info.addEventListener("click",e=>{if(e.target.closest("#infoMore")||e.target.closest("#infoToggle")&&e.detail===0)compactInfo(!info.classList.contains("min"))});
// Höhe der Objektkarte als CSS-Variable: Auf schmalen Bildschirmen schweben die Zoom-Knöpfe über dem Blatt statt auf dem Text.
if(typeof ResizeObserver!=="undefined")new ResizeObserver(()=>document.documentElement.style.setProperty("--info-h",info.offsetHeight+"px")).observe(info);
function nowLine(){const n=document.getElementById("now");if(!n||!st.sel)return;if(st.sel.t==="skybody"){const o=st.sel,d=document.getElementById("skyDist"),p=document.getElementById("skyPhase");if(d)d.textContent=fkm(o.au*AU_KM);if(p)p.textContent=nf(o.phase*100)+" %";const sb=info.querySelector(".sub");if(sb)sb.textContent=(o.name==="Mond"?"Vom Beobachtungsort aus · ":"Geozentrische Näherung · ")+fkm(o.au*AU_KM)}const[a,z]=altaz(st.sel.v),bhPos=document.getElementById("bhPosition");if(bhPos){bhPos.textContent=a<0?"Unter dem Horizont · Atlasmarkierung":"";bhPos.hidden=a>=0}n.textContent=`${a>=0?"über":"unter"} dem Horizont · Höhe ${nf(a,1)}°, Azimut ${nf(z)}°`}
function select(o,showStar=true){const fromSky=!!camFlight||!(st.sel===SUN&&sysMode());camFlight=null;solarArrival=null;evFollow=null;if(o.t==="bh"||o.t==="qso"){if(st.real)setReal(false);syncLayer(o.t,true)}vel=[0,0];st.goto=null;KT=SOLAR_CAM0.KT;ROT=SOLAR_CAM0.ROT;ORBY=SOLAR_CAM0.ORBY;orbitTarget=null;rollTarget=null;orbitInner=false;if(orbitInspection){orbitInspection=null;syncOrbit()}sysZ=sysZt=1;sysOff=[0,0];sysOffT=[0,0];focus=null;sysSel=null;sysBack.hidden=true;st.sel=o;st.track=true;st.tfov=o.t=="skybody"?24:o.t=="star"&&o.rad>100?3:2.2;showInfo(o);closePanels();
 // Am Himmel angetippt oder gesucht: anfliegen (08-kamerafahrten.js); Schwarze Löcher und Quasare öffnen ihre 3D-Ansicht bei der Ankunft.
 // Ohne Anflug (Sonne, Ereignisse, Planetensysteme, reduzierte Bewegung) wie bisher sofort. Die 3D-Nahansicht eines Sterns öffnet der Knopf „Stern im Detail“.
 if(showStar&&o!==SUN&&fromSky&&!REDUCED.matches&&mainCameraActive()){camFlyFocus(o,st.tfov,o.t==="bh"||o.t==="qso"?()=>bh3Open(o):null);return}
 focusHide();if(o.t==="bh"||o.t==="qso")bh3Open(o)}
function deselect(){camFlight=null;focusHide();delete info.dataset.pending;solarArrival=null;evFollow=null;st.track=false;st.goto=null;vel=[0,0];st.sel=null;focus=null;sysSel=null;sysBack.hidden=true;sysZ=sysZt=1;sysOff=[0,0];sysOffT=[0,0];st.tfov=Math.max(60,st.tfov);info.hidden=true}


/* ---------- Planeten-Texturen (prozedural) ---------- */
const J2000=946728000000,simDays=()=>(st.simT-J2000)/864e5;
const SUN_EQUATOR_DAYS=25.4, VIEW_SUN_EPOCH=st.simT;
const solarSpin=()=>((st.simT-VIEW_SUN_EPOCH)/864e5/SUN_EQUATOR_DAYS%1)*2*Math.PI;
const textureSpin=nm=>nm==="Sonne"?-solarSpin():simDays()/(ROTP[nm]||1)*2*Math.PI;
const L0={Mond:218.32,Merkur:252.25,Venus:181.98,Erde:100.46,Mars:355.45,Jupiter:34.4,Saturn:49.94,Uranus:313.23,Neptun:304.88};
const ROTP={Mond:27.32,Merkur:58.65,Venus:-243,Erde:.9973,Mars:1.026,Jupiter:.4135,Saturn:.444,Uranus:-.718,Neptun:.671};
function h3(i,j,k,s){let n=Math.imul(i,374761393)+Math.imul(j,668265263)+Math.imul(k,1440662683)+Math.imul(s,2246822519);n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967296}
function n3(x,y,z,s){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),fx=x-X,fy=y-Y,fz=z-Z,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),w=fz*fz*(3-2*fz),L=(a,b,t)=>a+(b-a)*t;
return L(L(L(h3(X,Y,Z,s),h3(X+1,Y,Z,s),u),L(h3(X,Y+1,Z,s),h3(X+1,Y+1,Z,s),u),v),L(L(h3(X,Y,Z+1,s),h3(X+1,Y,Z+1,s),u),L(h3(X,Y+1,Z+1,s),h3(X+1,Y+1,Z+1,s),u),v),w)}
function fbm(x,y,z,s,o){let a=.5,f=1,t=0,n=0;for(let i=0;i<o;i++){t+=a*n3(x*f,y*f,z*f,s+i);n+=a;a*=.5;f*=2.03}return t/n}
const TW=384,TH=192,TEX={},PROC={},TEXL={};
const TEXF={Merkur:"merkur",Venus:"venus",Erde:"erde",Mars:"mars",Jupiter:"jupiter",Saturn:"saturn",Uranus:"uranus",Neptun:"neptun",Mond:"mond"};
function imgData(src,cb,fail){const im=new Image();im.onload=()=>{try{const c=document.createElement("canvas");c.width=im.width;c.height=im.height;const g=c.getContext("2d",{willReadFrequently:true});g.drawImage(im,0,0);cb(g.getImageData(0,0,c.width,c.height),c.width,c.height)}catch(e){fail&&fail()}};im.onerror=()=>fail&&fail();im.src=src}
function loadTex(nm){if(TEXL[nm]||!TEXF[nm])return;TEXL[nm]=1;imgData(INLINE.tex[TEXF[nm]+".jpg"],(id,w,h)=>{const s=id.data,d=new Uint8ClampedArray(w*h*3);for(let i=0,n=w*h;i<n;i++){d[i*3]=s[i*4];d[i*3+1]=s[i*4+1];d[i*3+2]=s[i*4+2]}const T={d,w,h,cld:null};
if(nm=="Erde")imgData(INLINE.tex["wolken.jpg"],(ci,cw,ch)=>{if(cw!==w||ch!==h)return;const a=new Uint8ClampedArray(w*h);for(let i=0;i<w*h;i++)a[i]=ci.data[i*4]*.9;T.cld=a});TEX[nm]=T})}
let RINGC=null;imgData(INLINE.tex["ring.png"],(id)=>{RINGC=id.data;RINGC.w=id.width});
// Auf „Hoch“ alle Karten vorab laden; sonst erst, wenn eine Ansicht sie braucht (loadTex wird dort aufgerufen).
if(Q.preload)setTimeout(()=>Object.keys(TEXF).forEach((n,i)=>setTimeout(()=>loadTex(n),i*90)),2500);
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],cl01=v=>v<0?0:v>1?1:v;
function genTex(nm){const d=new Uint8ClampedArray(TW*TH*3),cld=nm=="Erde"?new Uint8ClampedArray(TW*TH):null;let cr=null;
if(nm=="Merkur"||nm=="Mars"||nm=="Mond"){const R=seeded(nm=="Mars"?9:5);cr=[];for(let i=0;i<(nm=="Mars"?45:140);i++){const z=R()*2-1,a=R()*7,q=Math.sqrt(1-z*z);cr.push([q*Math.cos(a),q*Math.sin(a),z,.02+R()**3*.16])}}
for(let v=0;v<TH;v++){const lat=(.5-(v+.5)/TH)*Math.PI,cla=Math.cos(lat),sla=Math.sin(lat),al=Math.abs(lat)/D;
for(let u=0;u<TW;u++){const lon=(u+.5)/TW*2*Math.PI-Math.PI,x=cla*Math.cos(lon),y=cla*Math.sin(lon),z=sla;let c;
if(nm=="Erde"){const n=fbm(x*1.7+3,y*1.7,z*1.7,1,6),e=n-.555;
if(e<0)c=mix([8,30,90],[30,95,170],cl01((n/.555)**6));else{const dry=cl01(1-Math.abs(al-24)/14)*cl01((fbm(x*3,y*3,z*3,4,3)-.35)*3);c=mix([46,105,48],[176,152,98],dry);if(e>.1)c=mix(c,[115,105,92],cl01((e-.1)*8))}
if(al>70||(e>.18&&al>45))c=[236,242,248];
cld[v*TW+u]=255*cl01((fbm(x*2.6,y*2.6,z*4,7,5)-.5)*3.2)*.85}
else if(nm=="Mars"){const n=fbm(x*2,y*2,z*2,3,6);c=mix([150,60,30],[215,120,70],n);if(fbm(x*1.1,y*1.1,z*1.1,5,4)>.56)c=mix(c,[90,40,25],.55);if(al>78)c=[240,236,230]}
else if(nm=="Merkur"||nm=="Mond"){const n=fbm(x*3,y*3,z*3,2,6);c=mix([95,92,88],[175,170,162],n)}
else if(nm=="Venus"){const q=fbm(x*1.5,y*1.5,z*1.5,6,5),b=Math.sin(lat*7+q*5);c=mix([205,165,105],[238,210,155],b*.5+.5)}
else if(nm=="Jupiter"){const w=fbm(x*4,y*4,z*4,11,4),b=Math.sin(lat*19+w*2.4),k=Math.sin(lat*7+w);c=mix(mix([150,100,70],[238,224,195],b*.5+.5),[205,160,115],(k*.5+.5)*.45);
const gr=((lon-.6)/.3)**2+((lat+.39)/.12)**2;if(gr<1)c=mix(c,[190,85,55],cl01((1-gr)*2))}
else if(nm=="Saturn"){const w=fbm(x*3,y*3,z*3,13,4),b=Math.sin(lat*15+w*1.3);c=mix([196,170,122],[230,212,168],b*.5+.5)}
else if(nm=="Uranus"){c=mix([150,210,218],[175,228,232],Math.sin(lat*8+fbm(x*2,y*2,z*2,15,3))*.5+.5)}
else{const w=fbm(x*3,y*3,z*3,17,4);c=mix([45,80,200],[95,135,235],Math.sin(lat*10+w*2)*.5+.5);const ds=((lon+1)/.25)**2+((lat+.35)/.1)**2;if(ds<1)c=mix(c,[25,40,120],cl01((1-ds)*2));if(fbm(x*6,y*6,z*6,19,3)>.71)c=mix(c,[235,240,255],.5)}
if(cr){for(const k of cr){const dd=Math.acos(Math.max(-1,Math.min(1,x*k[0]+y*k[1]+z*k[2])));if(dd<k[3]*1.15){const f=dd/k[3];c=f<.85?mix(c,[c[0]*.7,c[1]*.7,c[2]*.7],.6*(1-f*.4)):mix(c,[Math.min(255,c[0]*1.3),Math.min(255,c[1]*1.3),Math.min(255,c[2]*1.3)],.7)}}}
const o=(v*TW+u)*3;d[o]=c[0];d[o+1]=c[1];d[o+2]=c[2]}}
return{d,cld,w:TW,h:TH}}
const oc=document.createElement("canvas"),ocx=oc.getContext("2d"),GEO={};
function geo(N){if(GEO[N])return GEO[N];const n=N*N,nx=new Float32Array(n),ny=new Float32Array(n),nz=new Float32Array(n),m=new Uint8Array(n);
for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,X=(i+.5)/N*2-1,Y=(j+.5)/N*2-1,r2=X*X+Y*Y;if(r2>1)continue;const Z=Math.sqrt(1-r2);m[k]=1;nx[k]=X;ny[k]=Y;nz[k]=Z}
return GEO[N]={nx,ny,nz,m,img:ocx.createImageData(N,N)}}
function subsolar(t){const v=sunPos(t),ra=Math.atan2(v[1],v[0])/D,dec=Math.asin(v[2])/D,g=(280.46061837+360.98564736629*(jd(t)-2451545))%360;return[dec,((ra-g)%360+540)%360-180]}
const LLC=new Map(),TXN=Q.id==="spar"?[16,24,32,48,64,96,128,160]:COARSE?[16,24,32,48,64,96,128,160,192,240]:[16,24,32,48,64,96,128,160,200,256,320,360];
// Längen/Breiten je Bildpunkt hängen nur von Auflösung und Neigung ab: einmal rechnen, dann wiederverwenden
function llGrid(N,tl){const key=N*4096+Math.round(tl*80);let L=LLC.get(key);if(L)return L;if(LLC.size>40)LLC.clear();
const G=geo(N),n=N*N,lu=new Float32Array(n),vf=new Float32Array(n),sla=new Float32Array(n),cla=new Float32Array(n),clo=new Float32Array(n),slo=new Float32Array(n),idx=[],ct=Math.cos(tl),stl=Math.sin(tl);
for(let k=0;k<n;k++){if(!G.m[k])continue;idx.push(k);const X=G.nx[k],Y=G.ny[k],Z=G.nz[k],lo=Math.atan2(X,Y*stl+Z*ct),la=Math.asin(Math.max(-1,Math.min(1,-Y*ct+Z*stl)));
lu[k]=lo/(2*Math.PI)+64;vf[k]=Math.min(.99999,Math.max(0,.5-la/Math.PI));sla[k]=Math.sin(la);cla[k]=Math.cos(la);clo[k]=Math.cos(lo);slo[k]=Math.sin(lo)}
L={lu,vf,sla,cla,clo,slo,idx:Int32Array.from(idx)};LLC.set(key,L);return L}
// Erde in echter Lage: Achse 23,4° geneigt, Drehung nach Sternzeit, Tag/Nacht nach dem Sonnenstand jetzt
function earthGrid(N){const V=SYSV,q=a=>a.map(v=>Math.round(v*80)).join(","),key="E"+N+"|"+q(V.sx)+q(V.sy);let L=LLC.get(key);if(L)return L;if(LLC.size>40)LLC.clear();
const G=geo(N),n=N*N,lu=new Float32Array(n),vf=new Float32Array(n),sla=new Float32Array(n),cla=new Float32Array(n),clo=new Float32Array(n),slo=new Float32Array(n),idx=[],ce=Math.cos(EPS),se=Math.sin(EPS),[a1,a2,a3]=V.sx,[b1,b2,b3]=V.sy,[c1,c2,c3]=V.sz;
for(let k=0;k<n;k++){if(!G.m[k])continue;idx.push(k);const X=G.nx[k],Y=G.ny[k],Z=G.nz[k],wx=X*a1+Y*b1+Z*c1,wy=X*a2+Y*b2+Z*c2,wz=X*a3+Y*b3+Z*c3,ey=wy*ce-wz*se,ez=wy*se+wz*ce,
la=Math.asin(Math.max(-1,Math.min(1,ez))),lo=Math.atan2(ey,wx);lu[k]=lo/(2*Math.PI)+64.5;vf[k]=Math.min(.99999,Math.max(0,.5-la/Math.PI));sla[k]=Math.sin(la);cla[k]=Math.cos(la);clo[k]=Math.cos(lo);slo[k]=Math.sin(lo)}
L={lu,vf,sla,cla,clo,slo,idx:Int32Array.from(idx)};LLC.set(key,L);return L}
function earthTrue(x,y,r){let T=TEX.Erde;if(!T){loadTex("Erde");T=PROC.Erde||(PROC.Erde=genTex("Erde"))}const TW=T.w,TH=T.h,N=TXN.find(v=>v>=r*2)||TXN[TXN.length-1],G=geo(N),px=G.img.data,LL=earthGrid(N);
const g=((280.46061837+360.98564736629*(jd(st.simT)-2451545))%360+360)%360*D,ss=subsolar(st.simT),sd=Math.sin(ss[0]*D),cd=Math.cos(ss[0]*D),sl=g+ss[1]*D,ca=Math.cos(sl),sa=Math.sin(sl);
const ro=(-g/(2*Math.PI))%1+1,rc=ro+((simDays()*.002)%1),d=T.d,cld=T.cld,{lu,vf,sla,cla,clo,slo,idx}=LL,nz=G.nz;if(!G.clr){G.clr=1;px.fill(0)}
for(let j=0,n=idx.length;j<n;j++){const k=idx[j],o=k*4,tu=((lu[k]+ro)*TW|0)%TW,row=(vf[k]*TH|0)*TW,ti=(row+tu)*3;let R=d[ti],Gc=d[ti+1],B=d[ti+2];
if(cld){const a=cld[row+(((lu[k]+rc)*TW|0)%TW)]/255;R+=(250-R)*a;Gc+=(252-Gc)*a;B+=(255-B)*a}
const cz=sla[k]*sd+cla[k]*cd*(clo[k]*ca+slo[k]*sa),f=Math.min(1,Math.max(0,(cz+.08)/.16)),l=.06+f*(.55+.45*Math.max(0,cz))*(.8+.2*nz[k]);
px[o]=R*l;px[o+1]=Gc*l;px[o+2]=B*l;px[o+3]=255}
if(oc.width!==N){oc.width=N;oc.height=N}ocx.putImageData(G.img,0,0);cx.imageSmoothingEnabled=true;cx.drawImage(oc,x-r,y-r,2*r,2*r)}
function texSphereRaw(nm,x,y,r,L3,tl,yaw,alpha=0){const skin=designSkin(nm);if(nm=="Erde"&&SYSV.on&&!skin)return earthTrue(x,y,r);let T=skin||TEX[nm];if(!T){loadTex(nm);T=PROC[nm]||(PROC[nm]=genTex(nm))}const TW=T.w,TH=T.h,N=TXN.find(v=>v>=r*2)||TXN[TXN.length-1],G=geo(N),px=G.img.data,LL=llGrid(N,tl);
const[Lx,Ly,Lz]=L3,ct=Math.cos(tl),stl=Math.sin(tl),isE=nm=="Erde",ss=isE?subsolar(st.simT):null,sd=isE?Math.sin(ss[0]*D):0,cd=isE?Math.cos(ss[0]*D):0;
const rot=isE?(ss[1]+180)*D-Math.atan2(Lx,Ly*stl+Lz*ct):textureSpin(nm)-yaw,crot=rot+(isE?simDays()*.3:rot*.07+.5);
const P2=2*Math.PI,fr=a=>{a/=P2;return a-Math.floor(a)},ro=fr(rot),rc=fr(crot),ca=Math.cos(rot-ss1(ss)),sa=Math.sin(rot-ss1(ss)),d=T.d,cld=T.cld,{lu,vf,sla,cla,clo,slo,idx}=LL,nx=G.nx,ny=G.ny,nz=G.nz;
if(!G.clr){G.clr=1;px.fill(0)}
for(let j=0,n=idx.length;j<n;j++){const k=idx[j],o=k*4,tu=((lu[k]+ro)*TW|0)%TW,tv=vf[k]*TH|0,row=tv*TW,ti=(row+tu)*3;
let R=d[ti],Gc=d[ti+1],B=d[ti+2];
if(cld){const a=cld[row+(((lu[k]+rc)*TW|0)%TW)]/255;R+=(250-R)*a;Gc+=(252-Gc)*a;B+=(255-B)*a}
let l,al=255;if(isE){const cz=sla[k]*sd-cla[k]*cd*(clo[k]*ca-slo[k]*sa),f=Math.min(1,Math.max(0,(cz+.08)/.16));l=.06+f*(.55+.45*Math.max(0,cz))*(.8+.2*nz[k])}else{const dif=Math.max(0,nx[k]*Lx+ny[k]*Ly+nz[k]*Lz);l=nm==="Sonne"?(.72+.28*nz[k]):.07+1.05*dif*(.75+.25*nz[k]);if(alpha){l=.5+.75*dif*(.75+.25*nz[k]);al=255*Math.min(1,alpha+(1-alpha)*Math.min(1,dif*2.4))}}
px[o]=R*l;px[o+1]=Gc*l;px[o+2]=B*l;px[o+3]=al}
if(oc.width!==N){oc.width=N;oc.height=N}ocx.putImageData(G.img,0,0);cx.imageSmoothingEnabled=true;cx.drawImage(oc,x-r,y-r,2*r,2*r)}
const planetCache=new Map();
function texSphere(nm,x,y,r,L3,tl,yaw,alpha=0){const skin=designSkin(nm);if(!skin&&!TEX[nm]&&TEXF[nm]){loadTex(nm);if(alpha)return false;starBall(cx,({Erde:"#568ce8",Mars:"#d6744c",Venus:"#c4a978",Jupiter:"#bfa184",Saturn:"#d4bc8d",Uranus:"#9ddbe3",Neptun:"#5379cb",Mond:"#b8bdc8"})[nm]||"#c7b9a3",x,y,r);return}const N=TXN.find(v=>v>=r*2)||TXN[TXN.length-1],q=v=>Math.round(v*70),earth=nm==="Erde"&&SYSV.on,rot=textureSpin(nm)/(2*Math.PI),phase=earth?Math.round(st.simT/60000):Math.round((rot-Math.floor(rot))*180),key=[N,q(tl),q(yaw),...L3.map(q),phase,skin?.id||0,TEX[nm]?.cld?1:0,earth?SYSV.sx.map(q).join(","):0,earth?SYSV.sy.map(q).join(","):0,Math.round(alpha*40)].join("|");const ck=alpha?nm+"#a":nm,old2=planetCache.get(ck);if(old2&&old2.key===key){cx.drawImage(old2.c,x-r,y-r,2*r,2*r);return true}texSphereRaw(nm,x,y,r,L3,tl,yaw,alpha);const c=old2?.c||document.createElement("canvas");if(c.width!==oc.width||c.height!==oc.height){c.width=oc.width;c.height=oc.height}const g=c.getContext("2d");g.clearRect(0,0,c.width,c.height);g.drawImage(oc,0,0);planetCache.set(ck,{key,c});return true}
const ss1=ss=>ss?ss[1]*D:0;
if(Q.preload){const pre=()=>{let i=0;const step=dl=>{while(i<TXN.length&&(!dl||dl.timeRemaining()>4)){if(TXN[i]<=128)llGrid(TXN[i],.32);i++}if(i<TXN.length)(window.requestIdleCallback||setTimeout)(step)};(window.requestIdleCallback||setTimeout)(step)};setTimeout(pre,4000)}

/* ---------- Systemansicht ---------- */
let solarArrival=null;
// Kamerafahrt am Himmel und Zeitgeber der Fokus-Einblendung (08-kamerafahrten.js)
let camFlight=null,focusTimer=0;
let sysZ=1,sysZt=1,sysOff=[0,0],sysOffT=[0,0],sysSel=null,focus=null,sysHits=[],arrowHit=null,centralInfoHit=null,sysZoomMax=8;
const sysBack=document.getElementById("sysBack");
let KT=.55,ROT=-.12,ORBY=.38,orbitInspection=null,orbitInner=false,orbitTarget=null,rollTarget=null,orbitCompact=true,compactMix=1;const AU_RE=4.26e-5,AU_RS=.00465;
function kep(M,e){M%=2*Math.PI;let E=e>.8?Math.PI:M;for(let i=0;i<12;i++)E-=(E-e*Math.sin(E)-M)/(1-e*Math.cos(E));return E}
function orbXY(a,e,w,E){const b=a*Math.sqrt(1-e*e),x=a*(Math.cos(E)-e),y=b*Math.sin(E),c=Math.cos(w),s=Math.sin(w);return[x*c-y*s,x*s+y*c,0]}
function compactR(r){return r<=0?0:30*Math.asinh(r/.15)/Math.asinh(30/.15)}
function P3(v){if(st.sel===SUN&&compactMix>.001){const r=Math.hypot(...v),f=r>1e-10?1+compactMix*(compactR(r)/r-1):1;v=[v[0]*f,v[1]*f,v[2]*f]}const ct=Math.sqrt(Math.max(0,1-KT*KT)),c=Math.cos(ORBY),s=Math.sin(ORBY),u=v[0]*c-v[1]*s,yy=v[0]*s+v[1]*c,z=v[2],w=-(yy*KT+z*ct);return[u*Math.cos(ROT)-w*Math.sin(ROT),u*Math.sin(ROT)+w*Math.cos(ROT),yy*ct-z*KT]}
/* JPL-Näherungselemente (J2000, je Jahrhundert): a, e, I, L, ϖ, Ω */
const EL={Merkur:[.38709927,.00000037,.20563593,.00001906,7.00497902,-.00594749,252.2503235,149472.67411175,77.45779628,.16047689,48.33076593,-.12534081],
Venus:[.72333566,.0000039,.00677672,-.00004107,3.39467605,-.0007889,181.9790995,58517.81538729,131.60246718,.00268329,76.67984255,-.27769418],
Erde:[1.00000261,.00000562,.01671123,-.00004392,-.00001531,-.01294668,100.46457166,35999.37244981,102.93768193,.32327364,0,0],
Mars:[1.52371034,.00001847,.0933941,.00007882,1.84969142,-.00813131,-4.55343205,19140.30268499,-23.94362959,.44441088,49.55953891,-.29257343],
Jupiter:[5.202887,-.00011607,.04838624,-.00013253,1.30439695,-.00183714,34.39644051,3034.74612775,14.72847983,.21252668,100.47390909,.20469106],
Saturn:[9.53667594,-.0012506,.05386179,-.00050991,2.48599187,.00193609,49.95424423,1222.49362201,92.59887831,-.41897216,113.66242448,-.28867794],
Uranus:[19.18916464,-.00196176,.04725744,-.00004397,.77263783,-.00242939,313.23810451,428.48202785,170.9542763,.40805281,74.01692503,.04240589],
Neptun:[30.06992276,.00026291,.00859048,.00005105,1.77004347,.00035372,-55.12002969,218.45945325,44.96476227,-.32241464,131.78422574,-.00508664]};
// Planetenpositionen aus den bereits eingebetteten JPL-Elementen, Erde als Bezugspunkt.
const SKY_BODIES=SYS.Sonne.b.map((b,i)=>({b,i})).filter(({b})=>b[0]!=="Erde"&&(b[0]==="Mond"||Object.hasOwn(EL,b[0]))).map(({b,i})=>({t:"skybody",name:b[0],color:b[7],i,v:[1,0,0],au:1,phase:1,mag:b[0]==="Mond"?-12:0}));
let skyBodiesAt=NaN,skyBodiesLoc="";
// Kamera folgt einer Richtung ohne Auswahl (Ereignisse: Radiant, Mitte zweier Planeten); wird von select/pan beendet
let evFollow=null;
// Mond vom Beobachtungsort aus (Meeus, mit Parallaxe), Planeten geozentrisch aus den JPL-Elementen; alles in J2000
function updateSkyBodies(){const loc=st.lat+","+st.lon;if(Math.abs(st.simT-skyBodiesAt)<2000&&loc===skyBodiesLoc)return;skyBodiesAt=st.simT;skyBodiesLoc=loc;const E=el3("Erde"),norm=v=>Math.hypot(...v),ce=Math.cos(23.43928*D),se=Math.sin(23.43928*D),sunJ=astSunJ2000(st.simT),sunR=astSun(st.simT).r,rs=Math.asin(AST_RS/(sunR*AST_AU_KM))/D;for(const o of SKY_BODIES){if(o.name==="Mond"){const m=astMoonTopo(st.simT,st.lat,st.lon),S=astSunEqKm(st.simT),G=astMoonEqDate(st.simT),MS=[S[0]-G[0],S[1]-G[1],S[2]-G[2]],ci=-(MS[0]*G[0]+MS[1]*G[1]+MS[2]*G[2])/(norm(MS)*norm(G));o.v=m.v;o.geo=m.geo;o.distKm=m.dist;o.au=m.dist/AST_AU_KM;o.phase=Math.max(0,Math.min(1,(1+ci)/2));continue}const P=el3(o.name),r=P.map((v,i)=>v-E[i]),d=norm(r)||1;const c=P.reduce((a,v,i)=>a+v*r[i],0)/(norm(P)*d||1);o.au=d;o.phase=Math.max(0,Math.min(1,(1+c)/2));o.v=[r[0]/d,(r[1]*ce-r[2]*se)/d,(r[1]*se+r[2]*ce)/d];o.angR=Math.asin(Math.min(1,(o.name==="Venus"?6052:o.name==="Merkur"?2440:0)/(d*AST_AU_KM)))/D;o.transit=(o.name==="Venus"||o.name==="Merkur")&&d<1&&astSep(o.v,sunJ)<rs+o.angR}}
function drawSkyBodies(day){if(!st.lay.planets)return;for(const o of SKY_BODIES){if(st.real&&(altaz(o.v)[0]<0||day>.8&&o.name!=="Mond"&&!o.transit)&&o!==st.sel)continue;const p=pj(ap(M,o.v)),pad=o.name==="Mond"&&p?Math.max(20,skyPx(p,.27)):20;if(!p||p[0]<-pad||p[0]>W+pad||p[1]<-pad||p[1]>H+pad)continue;o.p=p;o.dim=!!st.hl&&o!==st.sel;hits.push(o);cx.globalAlpha=o.dim?.28:1;if(o.name==="Mond")drawSkyMoon(o,p);else if(!drawSkyTransit(o,p)){const [x,y]=p,r=4;const g=cx.createRadialGradient(x,y,0,x,y,r*3);g.addColorStop(0,rgba(o.color,.45));g.addColorStop(1,rgba(o.color,0));cx.fillStyle=g;cx.beginPath();cx.arc(x,y,r*3,0,Math.PI*2);cx.fill();cx.fillStyle=o.color;cx.beginPath();cx.arc(x,y,r,0,Math.PI*2);cx.fill();cx.strokeStyle="rgba(255,255,255,.45)";cx.lineWidth=1;cx.stroke()}cx.globalAlpha=1}}
function rot3(a,e,I,O,w,E){const xp=a*(Math.cos(E)-e),yp=a*Math.sqrt(1-e*e)*Math.sin(E),cw=Math.cos(w),sw=Math.sin(w),cO=Math.cos(O),sO=Math.sin(O),cI=Math.cos(I),sI=Math.sin(I);
return[(cw*cO-sw*sO*cI)*xp+(-sw*cO-cw*sO*cI)*yp,(cw*sO+sw*cO*cI)*xp+(-sw*sO+cw*cO*cI)*yp,sw*sI*xp+cw*sI*yp]}
function elems(n){const d=simDays();if(n=="Mond")return{a:.0025695,e:.0549,I:5.145*D,O:(125.08-.0529538*d)*D,wb:83.35+.1114*d,L:218.316+13.176396*d};
const T=d/36525,k=EL[n];return{a:k[0]+k[1]*T,e:k[2]+k[3]*T,I:(k[4]+k[5]*T)*D,O:(k[10]+k[11]*T)*D,wb:k[8]+k[9]*T,L:k[6]+k[7]*T}}
function el3(n,Eo){const q=elems(n),M=(((q.L-q.wb)%360)+360)%360*D,w=q.wb*D-q.O;return rot3(q.a,q.e,q.I,q.O,w,Eo!=null?Eo:kep(M,q.e))}
const cR=o=>o.t=="sun"?AU_RS:o.t=="star"?(o.rad||1)*AU_RS:RS_KM*(o.mass||1)/AU_KM;
const bRAU=b=>{const k=b[6];return k=="p"||k=="d"||k=="c"||k=="m"?(b[4]||(/Jupiter/.test(b[5])?11:1.3))*AU_RE:k=="h"?RS_KM*1.5e8/AU_KM:(b[4]||1)*AU_RS};
const sysMode=()=>!!(st.sel&&SYS[st.sel.name]&&st.tfov<14);
function niceLen(t){const p=10**Math.floor(Math.log10(t)),m=t/p;return(m<2?1:m<5?2:5)*p}
function body3r(S,i,Eo){const b=S.b[i];let q;
if(S===SYS.Sonne&&b[6]==="d"&&DWARF_ORBITS[b[0]]){
 const z=DWARF_ORBITS[b[0]],mean=((z.M+z.n*(jd(st.simT)-z.epoch))%360+360)%360;
 q=rot3(z.a,z.e,z.I*D,z.O*D,z.w*D,Eo!=null?Eo:kep(mean*D,z.e));
}else if(S===SYS.Sonne&&(EL[b[0]]||b[0]=="Mond"))q=el3(b[0],Eo);else{const w=i*2.4+1,ph=L0[b[0]]!=null?L0[b[0]]*D-w:i*2.32;q=orbXY(b[1],b[3],w,Eo!=null?Eo:kep(2*Math.PI*simDays()/b[2]+ph,b[3]))}return q}
const parI=(S,b)=>b._pi!=null?b._pi:(b._pi=S.b.findIndex(z=>z[0]==b[8]));
function body3(S,i,Eo){const b=S.b[i],q=body3r(S,i,Eo);if(b[8]){const p=body3(S,parI(S,b));return[q[0]+p[0],q[1]+p[1],q[2]+p[2]]}return q}
// Bahnform (ohne Mutterkörper) zwischenspeichern: ändert sich nur über Tage
function orbPts(S,i){const b=S.b[i],k=Math.round(simDays()/3);if(b._oc&&b._oc.k===k)return b._oc.p;const p=new Float64Array(129*3);
for(let j=0;j<=128;j++){const q=body3r(S,i,j/128*2*Math.PI);p[j*3]=q[0];p[j*3+1]=q[1];p[j*3+2]=q[2]}b._oc={k,p};return p}
function bodyQ(S,i){return P3(body3(S,i))}
function seeded(n){let s=(n*7919)%233280;return()=>((s=(s*9301+49297)%233280)/233280)}
function starBall(g,c,x,y,s){const gl=g.createRadialGradient(x,y,s*.6,x,y,s*2.2);gl.addColorStop(0,rgba(c,.55));gl.addColorStop(1,rgba(c,0));g.fillStyle=gl;g.beginPath();g.arc(x,y,s*2.2,0,7);g.fill();const q=g.createRadialGradient(x-s*.25,y-s*.25,s*.05,x,y,s);q.addColorStop(0,"#fff");q.addColorStop(.6,c);q.addColorStop(1,rgba(c,.8));g.fillStyle=q;g.beginPath();g.arc(x,y,s,0,7);g.fill()}
function blobs(R,x,y,r,spin,n,cols,sz,latr){for(let j=0;j<n;j++){const lon=R()*7+spin,lat=(R()*2-1)*latr,cl=Math.cos(lon),s=r*sz*(.5+R());if(cl<-.1)continue;cx.fillStyle=cols[j%cols.length];cx.beginPath();cx.ellipse(x+Math.sin(lon)*r*Math.cos(lat*1.2),y+lat*r,s*Math.max(.15,cl),s*.7,0,0,7);cx.fill()}}
/* Licht und Ausrichtung im Raum: Die Kamera der Systemansicht als drei Richtungen in Ekliptik-Koordinaten
   (Bildschirm rechts, Bildschirm unten, zum Betrachter), genau wie P3 und der Sternhintergrund sie verwenden.
   Damit hängt die Beleuchtung eines Körpers nur von seiner Lage zur Sonne ab und nicht vom Blickwinkel,
   und Planeten, Ringe und Sonne drehen sich beim Schwenken der Ansicht genau mit den Bahnen mit.
   yaw/pitch: zusätzliches Umkreisen in der Nahansicht eines Körpers. */
// Startkamera der Systemansicht (select, Zurücksetzen); der Einstieg schwenkt genau in diese Lage ein (10-reisen.js)
const SOLAR_CAM0={KT:.55,ROT:-.12,ORBY:.38};
function sysBasis(yaw=0,pitch=0){return sysBasisFor(KT,ORBY,ROT,yaw,pitch)}
function sysBasisFor(KT,ORBY,ROT,yaw=0,pitch=0){const e=Math.asin(Math.max(-1,Math.min(1,KT)))+pitch,o=ORBY+yaw,c=Math.cos(o),s=Math.sin(o),se=Math.sin(e),ce=Math.cos(e),cr=Math.cos(ROT),sr=Math.sin(ROT),r=[c,-s,0],d=[-se*s,-se*c,-ce];
return[r.map((v,i)=>v*cr-d[i]*sr),r.map((v,i)=>v*sr+d[i]*cr),[-ce*s,-ce*c,se]]}
const viewOf=(B,v)=>B.map(a=>a[0]*v[0]+a[1]*v[1]+a[2]*v[2]);
const cross3=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
// Zusätzliche Drehung im Bild (Ziehen über der Sonne): yaw schiebt die Vorderseite nach rechts, pitch nach unten
function viewTurn(v,yaw,pitch){let[x,y,z]=v;[x,z]=[x*Math.cos(yaw)+z*Math.sin(yaw),-x*Math.sin(yaw)+z*Math.cos(yaw)];[y,z]=[y*Math.cos(pitch)+z*Math.sin(pitch),-y*Math.sin(pitch)+z*Math.cos(pitch)];return[x,y,z]}
// Drehachsen nach IAU (Nordpol in Rektaszension und Deklination, J2000), umgerechnet in Ekliptik-Koordinaten.
// Saturns Ringe liegen damit wirklich um 26,7° geneigt, Uranus liegt auf der Seite. Ohne Eintrag: senkrecht zur Bahnebene.
const POLE={};for(const[n,[a,d]]of Object.entries({Sonne:[286.13,63.87],Merkur:[281.01,61.41],Venus:[272.76,67.16],Mars:[317.68,52.89],Jupiter:[268.06,64.5],Saturn:[40.59,83.54],Uranus:[257.31,-15.18],Neptun:[299.36,43.46],Mond:[269.99,66.54]})){
 const ce=Math.cos(23.4393*D),se=Math.sin(23.4393*D),x=Math.cos(d*D)*Math.cos(a*D),y=Math.cos(d*D)*Math.sin(a*D),z=Math.sin(d*D);POLE[n]=[x,y*ce+z*se,-y*se+z*ce]}
// Achsen eines Körpers im Raum: x zeigt auf Länge 180° (linker Rand der Karte), z auf den Nordpol.
// Die Erde steht nach Sternzeit, der Mond zeigt der Erde immer dieselbe Seite, die übrigen drehen sich rechtläufig
// mit ihrer Rotationsdauer (Venus und Uranus rückläufig), die Sonne am Äquator in 25,4 Tagen.
function bodyAxes(nm){const ce=Math.cos(23.4393*D),se=Math.sin(23.4393*D);
 if(nm==="Erde"){const g=((280.46061837+360.98564736629*(jd(st.simT)-2451545))%360)*D,c=Math.cos(g),s=Math.sin(g),z=[0,se,ce],x=[-c,-s*ce,s*se];return[x,cross3(z,x),z]}
 const z=POLE[nm]||[0,0,1];let q;
 if(nm==="Mond"){const m=el3("Mond"),k=m[0]*z[0]+m[1]*z[1]+m[2]*z[2];q=[m[0]-k*z[0],m[1]-k*z[1],m[2]-k*z[2]]}
 else{const nl=Math.hypot(z[0],z[1]),Q=nl>1e-6?[-z[1]/nl,z[0]/nl,0]:[1,0,0],P=cross3(z,Q),W=nm==="Sonne"?solarSpin():textureSpin(nm),c=Math.cos(W),s=Math.sin(W);q=[Q[0]*c+P[0]*s,Q[1]*c+P[1]*s,Q[2]*c+P[2]*s]}
 const l=Math.hypot(q[0],q[1],q[2])||1,x=[q[0]/l,q[1]/l,q[2]/l];return[x,cross3(z,x),z]}
// Schatten für einfach gezeichnete Körper: Die Schattengrenze wandert mit dem Licht (voll, halb oder schmale Sichel)
function shadeDisc(x,y,r,L3){const l2=Math.hypot(L3[0],L3[1]),lx=l2>.05?L3[0]/l2:.001,ly=l2>.05?L3[1]/l2:0,tm=(1+L3[2])/2,f=v=>Math.max(0,Math.min(1,v));
const g=cx.createLinearGradient(x+lx*r,y+ly*r,x-lx*r,y-ly*r);g.addColorStop(0,"rgba(0,0,0,0)");g.addColorStop(f(tm-.16),"rgba(0,0,0,.12)");g.addColorStop(f(tm+.08),"rgba(0,0,0,.72)");g.addColorStop(1,"rgba(0,0,0,.85)");cx.fillStyle=g;cx.fillRect(x-r,y-r,2*r,2*r)}
function ringHalf(x,y,r,front,tl=.32){const f=Math.max(.04,Math.abs(Math.sin(tl)));if(tl<0)front=!front;
if(RINGC&&r>10){const n=56,W0=RINGC.w,r0=1.24,r1=2.27;for(let j=0;j<n;j++){const t=(j+.5)/n,k=(Math.min(W0-1,t*W0|0)+W0*Math.floor(RINGC.length/4/W0/2))*4,a=RINGC[k+3]/255;if(a<.04)continue;const rx=r*(r0+(r1-r0)*t);cx.strokeStyle=`rgba(${Math.min(255,RINGC[k]*1.7)|0},${Math.min(255,RINGC[k+1]*1.7)|0},${Math.min(255,RINGC[k+2]*1.7)|0},${Math.min(1,a*1.05)})`;cx.lineWidth=Math.max(1,r*(r1-r0)/n*1.2);cx.beginPath();cx.ellipse(x,y,rx,rx*f,0,front?0:Math.PI,front?Math.PI:2*Math.PI);cx.stroke()}return}
for(let j=0;j<4;j++){cx.strokeStyle=`rgba(${230-j*15},${210-j*15},${160-j*10},${.75-j*.12})`;cx.lineWidth=Math.max(1,r*.12*Math.max(.35,f/.31));const rx=r*(1.35+j*.22);cx.beginPath();cx.ellipse(x,y,rx,rx*f,0,front?0:Math.PI,front?Math.PI:2*Math.PI);cx.stroke()}}
/* ---------- Planeten in 3D (WebGL): echte Kugel je Bildpunkt, 2K-Karten, Licht, Atmosphäre, Ringe ---------- */
const GLP={st:0,tx:{},S:0,cache:{},flightCache:{},dragBudget:2};
const GLPF={Merkur:{t:"merkur",k:1,bump:1.3},Venus:{t:"venus",k:4,atm:[1,.82,.5],ah:.05},Erde:{t:"erde",k:2,atm:[.32,.58,1],ah:.035},Mars:{t:"mars",k:1,bump:.8,atm:[1,.62,.42],ah:.02},
Jupiter:{t:"jupiter",k:3,atm:[1,.9,.75],ah:.012},Saturn:{t:"saturn",k:3,ring:1,atm:[1,.92,.75],ah:.01},Uranus:{t:"uranus",k:3,atm:[.6,.92,1],ah:.03},Neptun:{t:"neptun",k:3,atm:[.45,.65,1],ah:.03},Mond:{t:"mond",k:1,bump:1.6},Sonne:{t:"sonne",k:5}};
const GLP_VS="attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
const GLP_FS=`#extension GL_OES_standard_derivatives : enable
precision highp float;
uniform vec2 uO,uS,uRes;uniform mat3 uM;uniform vec3 uL,uAtm;uniform int uK;uniform float uBump,uPx,uAh,uCrot,uRing,uTime;
uniform sampler2D tDay,tNight,tSpec,tCloud,tNorm,tRing;
const float PI=3.14159265;
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
vec4 ring(vec3 q){float rr=length(q.xy);if(rr<1.24||rr>2.27)return vec4(0.);vec4 c=texture2D(tRing,vec2((rr-1.24)/1.03,.5));c.rgb=lin(c.rgb)*1.6;return c;}
void main(){
 vec2 f=gl_FragCoord.xy/uRes;vec2 p=vec2(uO.x+f.x*uS.x,uO.y+(1.-f.y)*uS.y);
 float r2=dot(p,p),r=sqrt(r2),fw=max(fwidth(r),1e-5);
 vec3 col=vec3(0.);float a=0.;
 vec3 Lb=uM*uL;
 if(r2<1.+fw*2.){
  float rc=min(r,.99999);vec3 n=vec3(p*(rc/max(r,1e-6)),sqrt(1.-rc*rc));
  vec3 b=uM*n;float lat=asin(clamp(b.z,-1.,1.)),lon=atan(b.y,b.x);
  float u1=fract(lon/(2.*PI)),u2=fract(lon/(2.*PI)+.5)-.5;float u=fwidth(u1)<=fwidth(u2)+1e-7?u1:u2;vec2 uv=vec2(u,.5-lat/PI);
  vec3 tex=texture2D(tDay,uv).rgb,c=lin(tex);
  float mu=n.z;vec3 n2=n;
  if(uBump>0.){float h=dot(tex,vec3(.3,.59,.11));vec2 g=vec2(dFdx(h),-dFdy(h))*uBump*.0035/uPx;float gl=length(g);if(gl>.6)g*=.6/gl;n2=normalize(n-vec3(g,0.));}
  float mu0g=dot(n,uL);
  if(uK==2){
   vec3 E=vec3(-sin(lon),cos(lon),0.),N=vec3(-sin(lat)*cos(lon),-sin(lat)*sin(lon),cos(lat));
   mat3 Mt=mat3(uM[0][0],uM[1][0],uM[2][0],uM[0][1],uM[1][1],uM[2][1],uM[0][2],uM[1][2],uM[2][2]);
   vec3 nm=texture2D(tNorm,uv).xyz*2.-1.;n2=normalize(n+(Mt*E)*nm.x*.28+(Mt*N)*nm.y*.28);
   vec2 cuv=vec2(uv.x+uCrot,uv.y);float cl=texture2D(tCloud,cuv).r;cl=smoothstep(.08,.95,cl);
   float le=dot(Lb,E),ln=dot(Lb,N);float cs=texture2D(tCloud,cuv+vec2(le/max(cos(lat),.15),-ln)*.0035).r;cs=smoothstep(.08,.95,cs);
   float mu0=dot(n2,uL),day=smoothstep(-.12,.08,mu0g);
   vec3 surf=c*max(mu0,0.)*(1.-.55*cs)*1.15;
   float sp=texture2D(tSpec,uv).r;vec3 h=normalize(uL+vec3(0.,0.,1.));float sg=pow(max(dot(n,h),0.),70.)*1.1+pow(max(dot(n,h),0.),9.)*.06;surf+=vec3(1.,.95,.85)*sg*sp*(1.-cl)*step(0.,mu0g);
   col=mix(surf,vec3(.92)*max(mu0g,0.)*1.05+vec3(.004),cl);
   float nt=texture2D(tNight,uv).r;col+=vec3(1.,.72,.38)*pow(nt,2.)*1.1*(1.-smoothstep(-.18,.03,mu0g))*(1.-cl*.85);
   float fr=pow(1.-mu,2.2);col=col*(1.-fr*.35*day)+uAtm*fr*.75*smoothstep(-.25,.35,mu0g);
   col+=vec3(.9,.4,.15)*.025*fr*exp(-pow(mu0g/.05,2.));
  }else if(uK==5){
   float I=1.-.62*(1.-mu)-.12*(1.-mu)*(1.-mu);vec3 g=pow(tex,vec3(.5));col=lin(g*vec3(1.,.92,.72))*I*1.5+vec3(.06,.025,0.)*I;
  }else{
   float mu0=dot(n2,uL);float I;
   if(uK==1){I=mu0>0.?max(mu0,0.)*.55+mu0/(mu0+max(mu,.05))*.85:0.;I*=smoothstep(-.02,.06,mu0g)+.0;}
   else if(uK==3){I=pow(max(mu0,0.),.8)*(.55+.45*pow(max(mu,0.),.35))*smoothstep(-.04,.12,mu0g)*1.25;}
   else{I=pow(max(mu0,0.),.65)*(.72+.28*mu)*smoothstep(-.08,.15,mu0g)*1.15;}
   col=c*I+c*.008;
   if(uAh>0.){float fr=pow(1.-mu,3.);col+=lin(uAtm)*fr*.35*smoothstep(-.2,.4,mu0g);}
  }
  if(uRing>0.&&abs(Lb.z)>1e-4){float t=-b.z/Lb.z;if(t>0.){vec4 rg=ring(b+t*Lb);col*=1.-rg.a*.85;}}
  a=clamp((1.-r)/fw+.5,0.,1.);
 }
 if(uAh>0.&&r>1.-fw){float hr=(r-1.)/uAh;float lit=smoothstep(-.35,.55,dot(vec3(p/max(r,1e-5),0.),uL));
  float ha=exp(-max(hr,0.)*2.2)*lit*(uK==2?.85:.55)*step(r,1.+uAh*4.);vec3 hc=lin(uAtm)*ha;
  col=col+hc*(1.-a);a=max(a,min(1.,ha*1.2));}
 if(uRing>0.){
  vec3 dz=uM*vec3(0.,0.,1.),b0=uM*vec3(p,0.);
  if(abs(dz.z)>1e-4){float t=-b0.z/dz.z;vec3 q=b0+t*dz;vec4 rg=ring(q);
   if(rg.a>0.){float zs=r2<1.?sqrt(1.-r2):-1e9;
    if(t>zs){float side=sign(dz.z)*sign(Lb.z)>0.?1.:.3;
     float sh=1.;float d=dot(q,Lb);if(d<0.&&length(q-d*Lb)<1.)sh=.04;
     vec3 rc=rg.rgb*sh*(side>.5?min(1.,.35+abs(Lb.z)*4.):.22);
     float ra=rg.a*.95;col=mix(col,rc,ra);a=a+(1.-a)*ra;}}}}
 col=pow(max(col,0.),vec3(1./2.2));
 gl_FragColor=vec4(col*a,a);
}`;
function glpInit(){GLP.st=-1;try{const c=document.createElement("canvas");c.width=c.height=GLP.S=512;
const gl=c.getContext("webgl",{premultipliedAlpha:true,alpha:true,antialias:false,preserveDrawingBuffer:true});if(!gl||!gl.getExtension("OES_standard_derivatives"))return;
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(o);return o};
const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,GLP_VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,GLP_FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw gl.getProgramInfoLog(pr);gl.useProgram(pr);
const bf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);const al=gl.getAttribLocation(pr,"a");gl.enableVertexAttribArray(al);gl.vertexAttribPointer(al,2,gl.FLOAT,false,0,0);
const U={};["uO","uS","uRes","uM","uL","uAtm","uK","uBump","uPx","uAh","uCrot","uRing","uTime","tDay","tNight","tSpec","tCloud","tNorm","tRing"].forEach(k=>U[k]=gl.getUniformLocation(pr,k));
["tDay","tNight","tSpec","tCloud","tNorm","tRing"].forEach((k,i)=>gl.uniform1i(U[k],i));
const an=gl.getExtension("EXT_texture_filter_anisotropic")||gl.getExtension("WEBKIT_EXT_texture_filter_anisotropic");
Object.assign(GLP,{c,gl,U,an,anM:an?Math.min(8,gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)):0,st:1});
c.addEventListener("webglcontextlost",e=>{e.preventDefault();GLP.st=-1})}catch(e){console.warn("Planeten-WebGL aus:",e);GLP.st=-1}}
// Textur laden; liefert null, bis sie bereit ist
function glpTex(key,src,mip){const T=GLP.tx[key];if(T)return T.ok?T.t:null;if(!src)return null;const gl=GLP.gl,t=gl.createTexture(),o=GLP.tx[key]={t,ok:false},im=new Image();
im.onload=()=>{if(GLP.st!==1)return;gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
const pot=(im.width&(im.width-1))==0&&(im.height&(im.height-1))==0;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,pot?gl.REPEAT:gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
if(pot&&mip){gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);if(GLP.an)gl.texParameterf(gl.TEXTURE_2D,GLP.an.TEXTURE_MAX_ANISOTROPY_EXT,GLP.anM)}else gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);o.ok=true};im.onerror=()=>{o.bad=true};im.src=src;return null}
const T2=n=>INLINE.tex2&&INLINE.tex2[n+".jpg"];
// Zeichnet einen Körper mit WebGL in die 2D-Karte. false = nicht möglich (dann alte Zeichnung)
function glDraw(nm,x,y,r,L3,tl,yaw,B,turn){const F=GLPF[nm];if(!F||r<3)return false;if(!GLP.st)glpInit();if(GLP.st!==1)return false;const gl=GLP.gl;
// Karten mit 2048 px nur, wenn die Qualitätsstufe sie für diese Größe vorsieht; bis sie geladen sind, steht die 1024er-Karte ein.
// Die Erde braucht für Nachtlichter, Meere und Relief vier weitere Karten; bis dahin wird sie einfacher beleuchtet (kind 4).
const skin=designSkin(nm),lo=INLINE.tex[F.t+".jpg"],hd=!lo||Q.tex2===1||Q.tex2>1&&r>=Q.tex2;
const dayHd=!skin&&hd?glpTex(nm,T2(F.t),true):null,day=skin?designGL(nm,skin,gl):dayHd||(lo?glpTex(nm+"@1k",lo,true):null);let nig=null,spe=null,clo=null,nor=null,rin=null,kind=skin&&F.k===2?4:F.k;
if(kind==2){if(dayHd){nig=glpTex("Erde_n",T2("erde_nacht"),true);spe=glpTex("Erde_s",T2("erde_spec"),true);clo=glpTex("Erde_c",INLINE.tex["wolken.jpg"],true);nor=glpTex("Erde_nm",T2("erde_normal"),true)}if(!(nig&&spe&&clo&&nor)){kind=4;nig=spe=clo=nor=null}}
if(F.ring)rin=glpTex("ring",INLINE.tex["ring.png"],false);
if(!day||(F.ring&&!rin))return false;
const ext=F.ring?2.32:F.atm?1+F.ah*4.2:1.01;let vx=Math.max(0,x-r*ext),vy=Math.max(0,y-r*ext);const vx2=Math.min(W,x+r*ext),vy2=Math.min(H,y+r*ext),vw=vx2-vx,vh=vy2-vy;if(vw<=0||vh<=0)return true;
const motion=!!(solarArrival||focus?.flight||diveSt||ascSt||(!focus&&Math.abs(Math.log(sysZt/sysZ))>.009));
const raster=Q.id==="spar"?192:nm==="Erde"?384:256;
const drawX=motion?x-r*ext:vx,drawY=motion?y-r*ext:vy,drawW=motion?2*r*ext:vw,drawH=motion?2*r*ext:vh;
let w=motion?raster:Math.ceil(vw*DPR),h=motion?raster:Math.ceil(vh*DPR);const cap=Q.id==="spar"?4.5e5:COARSE?1.1e6:2.4e6,q=Math.min(1,Math.sqrt(cap/(w*h)),2048/Math.max(w,h));w=Math.max(1,Math.ceil(w*q));h=Math.max(1,Math.ceil(h*q));
const need=Math.max(w,h);if(need>GLP.S){GLP.S=Math.min(2048,Math.ceil(need/256)*256);GLP.c.width=GLP.c.height=GLP.S}const S=GLP.S;
// Blickrichtung → Körperkoordinaten (Zeilen von M). Mit B: Achsen des Körpers im Raum, so wie die Kamera sie sieht
let R;if(B){R=bodyAxes(nm).map(a=>viewOf(B,a));if(turn)R=R.map(v=>viewTurn(v,turn[0],turn[1]))}
else if(nm=="Erde"&&SYSV.on){const[sx,sy,sz]=[SYSV.sx,SYSV.sy,SYSV.sz],ce=Math.cos(EPS),se=Math.sin(EPS),g=((280.46061837+360.98564736629*(jd(st.simT)-2451545))%360)*D,an=Math.PI-g,c=Math.cos(an),s=Math.sin(an);
const wx=[sx[0],sy[0],sz[0]],wy=[sx[1],sy[1],sz[1]],wz=[sx[2],sy[2],sz[2]],ey=wy.map((v,i)=>v*ce-wz[i]*se),ez=wy.map((v,i)=>v*se+wz[i]*ce);
R=[wx.map((v,i)=>v*c-ey[i]*s),wx.map((v,i)=>v*s+ey[i]*c),ez];const ss=subsolar(st.simT),de=ss[0]*D,la=ss[1]*D+Math.PI,sb=[Math.cos(de)*Math.cos(la),Math.cos(de)*Math.sin(la),Math.sin(de)];
L3=[0,1,2].map(j=>R[0][j]*sb[0]+R[1][j]*sb[1]+R[2][j]*sb[2])}
else{const ct=Math.cos(tl),stl=Math.sin(tl);let rot=nm=="Erde"?(subsolar(st.simT)[1]+180)*D-Math.atan2(L3[0],L3[1]*stl+L3[2]*ct):textureSpin(nm)-yaw;const c=Math.cos(rot),s=Math.sin(rot);
R=[[-s,c*stl,c*ct],[c,s*stl,s*ct],[0,-ct,stl]]}
// Liegt der Körper ganz im Bild, hängt das Ergebnis nicht von der Position ab: zwischenspeichern
const whole=x-r*ext>=0&&y-r*ext>=0&&x+r*ext<=W&&y+r*ext<=H,qz=v=>Math.round(v*(motion?105:220)),cache=motion?GLP.flightCache:GLP.cache;let key=null;
// Beim Drehen der Kamera (Finger auf dem Bild oder Schwung) rechnet WebGL auf Sparsam/Ausgewogen je Bild höchstens zwei kleine
// Körper neu, jeweils die am längsten nicht erneuerten; die übrigen kommen aus dem letzten Bild. Jedes neue WebGL-Bild muss in die
// 2D-Fläche zurückkopiert werden, das bremst schwache Grafikchips. So hinkt die Beleuchtung beim Ziehen höchstens kurz hinterher.
if(Q.id!=="hoch"&&r<28&&!motion&&(ptr.size>0||Math.abs(vel[0])+Math.abs(vel[1])>.01)){const C=GLP.cache[nm];if(C&&C.whole&&C.kind===kind){if(performance.now()-C.t<150||GLP.dragBudget<=0){cx.drawImage(C.c,x-r*ext,y-r*ext,2*r*ext,2*r*ext);return true}GLP.dragBudget--}}
{key=[w,h,skin?.id||0,...R[0],...R[1],...R[2],...L3].map((v,i)=>i<2?v:qz(v)).join(",")+"|"+kind+(dayHd?"h":"l")+"|"+Math.round(simDays()*.002*900)+(whole||motion?"":"|"+[x*2,y*2,r*4].map(Math.round).join(","));const C=cache[nm];if(C&&C.key===key){cx.drawImage(C.c,drawX,drawY,drawW,drawH);return true}}
gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);const U=GLP.U;
gl.uniform2f(U.uO,(drawX-x)/r,(drawY-y)/r);gl.uniform2f(U.uS,drawW/r,drawH/r);gl.uniform2f(U.uRes,w,h);gl.uniform1f(U.uPx,drawW/r/w);
gl.uniformMatrix3fv(U.uM,false,new Float32Array([R[0][0],R[1][0],R[2][0],R[0][1],R[1][1],R[2][1],R[0][2],R[1][2],R[2][2]]));
gl.uniform3f(U.uL,L3[0],L3[1],L3[2]);const at=F.atm||[0,0,0];gl.uniform3f(U.uAtm,at[0],at[1],at[2]);gl.uniform1i(U.uK,kind);gl.uniform1f(U.uBump,skin?0:F.bump||0);gl.uniform1f(U.uAh,F.atm?F.ah:0);
gl.uniform1f(U.uCrot,(simDays()*.002)%1);gl.uniform1f(U.uRing,F.ring?1:0);
[day,nig||day,spe||day,clo||day,nor||day,rin||day].forEach((t,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t)});
gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
if(key){let C=cache[nm];if(!C)C=cache[nm]={c:document.createElement("canvas")};if(C.c.width!==w||C.c.height!==h){C.c.width=w;C.c.height=h}const g=C.c.getContext("2d");g.clearRect(0,0,w,h);g.drawImage(GLP.c,0,S-h,w,h,0,0,w,h);C.key=key;C.whole=whole||motion;C.kind=kind;C.t=performance.now();cx.drawImage(C.c,drawX,drawY,drawW,drawH)}
else cx.drawImage(GLP.c,0,S-h,w,h,vx,vy,vw,vh);return true}

// L3: Richtung zur Sonne im Bild (rechts, unten, zum Betrachter), B: Kamera-Basis aus sysBasis
function drawBody(b,i,x,y,r,t,L3,B,tl=.32,yaw=0){const nm=b[0],rr=b[4],k=b[6],c=b[7];
if(k=="h"){closeup({t:"bh"},[x,y],Math.max(6,r)/.42,t);return}
if((k==="d"||k==="w")&&r>=Math.max(8,Q.glMin)&&drawUploadedSkyDesign(cx,k==="w"?"Weißer Zwerg":nm,x,y,r,t,-yaw,tl,[L3[0],-L3[1],L3[2]]))return;
if(k=="s"||k=="w"){starBall(cx,c,x,y,Math.max(k=="w"?2.5:3.5,r));return}
if(L0[nm]!=null&&r>=Q.glMin&&glDraw(nm,x,y,r,L3,tl,yaw,B))return;
if(r<7){const g=cx.createRadialGradient(x+L3[0]*r*.45,y+L3[1]*r*.45,r*.1,x,y,r);g.addColorStop(0,"#fff");g.addColorStop(.35,c);g.addColorStop(1,rgba(c,.55));cx.fillStyle=g;cx.beginPath();cx.arc(x,y,r,0,7);cx.fill();
if(r>=2.5){cx.save();cx.beginPath();cx.arc(x,y,r,0,7);cx.clip();shadeDisc(x,y,r,L3);cx.restore()}
if(nm=="Saturn"&&r>3){cx.strokeStyle="rgba(230,210,154,.8)";cx.lineWidth=Math.max(1,r*.25);cx.beginPath();cx.ellipse(x,y,r*2.1,r*.7,-.3,0,7);cx.stroke()}return}
const giant=(rr||0)>=5||/Jupiter/.test(b[5]),ice=nm=="Uranus"||nm=="Neptun";
if(L0[nm]!=null&&r>=Math.max(6,Q.glMin)&&glDraw(nm,x,y,r,L3,tl,yaw,B))return;
if(nm=="Saturn")ringHalf(x,y,r,false,tl);
if(L0[nm]!=null&&r>=8){texSphere(nm,x,y,r,L3,tl,yaw);if(nm=="Erde"||nm=="Venus"||giant||ice){cx.strokeStyle=nm=="Erde"?"rgba(120,180,255,.55)":rgba(c,.4);cx.lineWidth=Math.max(1,r*.03);cx.beginPath();cx.arc(x,y,r*1.01,0,7);cx.stroke()}if(nm=="Saturn")ringHalf(x,y,r,true,tl);return}
cx.save();cx.beginPath();cx.arc(x,y,r,0,7);cx.clip();const R=seeded(i*31+nm.length*7+3),spin=simDays()*2*Math.PI/(ROTP[nm]||1)-yaw,fill=col=>{cx.fillStyle=col;cx.fillRect(x-r,y-r,2*r,2*r)};
if(nm=="Erde"){fill("#2563c9");blobs(R,x,y,r,spin,16,["#3f8f4a","#4f9a3e","#8a7a4a"],.24,.85);blobs(R,x,y,r,spin*1.5,20,["rgba(255,255,255,.7)"],.12,.7);
cx.fillStyle="rgba(240,248,255,.92)";cx.beginPath();cx.ellipse(x,y-r*.96,r*.6,r*.15,0,0,7);cx.ellipse(x,y+r*.97,r*.65,r*.15,0,0,7);cx.fill()}
else if(/Janssen/.test(nm)){fill("#2a120a");blobs(R,x,y,r,spin,30,["rgba(255,120,40,.55)","rgba(255,190,80,.5)"],.09,.9)}
else if(giant||ice){fill(c);const n=ice?6:14;let yy=-r;for(let j=0;j<n;j++){const h=2*r/n*(.6+R()*.8);cx.fillStyle=j%2?`rgba(255,255,255,${(ice?.03:.07)+R()*.1})`:`rgba(90,50,20,${(ice?.03:.06)+R()*.14})`;cx.fillRect(x-r,y+yy,2*r,h);yy+=h}
const spot=(lat,col,w)=>{const lon=spin*1.3+1,cl=Math.cos(lon);if(cl>0){cx.fillStyle=col;cx.beginPath();cx.ellipse(x+Math.sin(lon)*r*.9,y+lat*r,r*w*cl,r*w*.6,0,0,7);cx.fill()}};
if(nm=="Jupiter")spot(.3,"rgba(190,80,50,.85)",.17);if(nm=="Neptun")spot(-.25,"rgba(20,30,90,.6)",.14)}
else if(nm=="Mars"){fill("#c1502a");blobs(R,x,y,r,spin,12,["rgba(80,30,15,.45)"],.22,.8);cx.fillStyle="rgba(250,250,255,.9)";cx.beginPath();cx.ellipse(x,y-r*.95,r*.4,r*.12,0,0,7);cx.fill()}
else if(nm=="Venus"){fill("#e8cfa0");let yy=-r;for(let j=0;j<8;j++){const h=r/4*(.6+R()*.8);cx.fillStyle=`rgba(${j%2?255:180},${j%2?240:150},${j%2?210:90},.18)`;cx.fillRect(x-r,y+yy,2*r,h);yy+=h}}
else{fill(c);blobs(R,x,y,r,spin,26,["rgba(0,0,0,.25)","rgba(255,255,255,.12)"],.1,.9)}
shadeDisc(x,y,r,L3);
cx.restore();
if(nm=="Erde"||nm=="Venus"||giant||ice){cx.strokeStyle=nm=="Erde"?"rgba(120,180,255,.6)":rgba(c,.45);cx.lineWidth=Math.max(1,r*.035);cx.beginPath();cx.arc(x,y,r*1.01,0,7);cx.stroke()}
if(nm=="Saturn")ringHalf(x,y,r,true,tl)}
/* Hintergrund der Systemansicht: der echte Sternenhimmel in Blickrichtung der Kamera (Ekliptik-Koordinaten) */
let bgSys=null,mwCv=null,sysBgCanvas=document.createElement("canvas"),sysBgKey="";const SYSV={on:false};const EPS=23.4393*D;
function bgPrep(){const n=BG.length,mwn=MW.length,X=new Float32Array(n+mwn),Y=new Float32Array(n+mwn),Z=new Float32Array(n+mwn),ce=Math.cos(EPS),se=Math.sin(EPS);
const put=(i,v)=>{X[i]=v[0];Y[i]=v[1]*ce+v[2]*se;Z[i]=-v[1]*se+v[2]*ce};BG.forEach((b,i)=>put(i,b));MW.forEach((m,i)=>put(n+i,m));return bgSys={n,X,Y,Z}}
function drawSysBg(cl){
// Dieselbe Kamerabasis wie Bahnen, Planeten und Licht (sysBasis): stimmt in jeder Lage, auch über die Pole hinweg.
const [sx,sy,sz]=sysBasis(),dx=-sz[0],dy=-sz[1],dz=-sz[2];
const f=Math.max(W,H)*.62,ox=W/2,oy=H/2,ga=cx.globalAlpha;
// Sobald die Systemansicht deckt, zeichnet die WebGL-Schicht den Weltraum mit leuchtender Milchstraße (09-himmel-gl.js);
// diese Fläche bleibt dann durchsichtig und trägt nur die Sterne. Sonst wie bisher: dunkle Fläche und Milchstraßen-Punkte.
const glSpace=cl>=.87&&skyGLSpace(sx,sy,sz,f,ox,oy);
if(glSpace)cx.clearRect(0,0,W,H);else{cx.fillStyle=`rgba(1,2,6,${Math.min(1,cl*1.15)})`;cx.fillRect(0,0,W,H)}
// Blickrichtung merken: die Erde wird damit so gezeichnet, wie sie gerade im Raum steht
SYSV.on=true;SYSV.sx=sx;SYSV.sy=sy;SYSV.sz=sz;
if(cl<.05)return;const qv=v=>v.map(c=>Math.round(c*160)).join(","),key=[W,H,qv(sx),qv(sy),st.lay.mw&&!glSpace,st.lay.star,Q.starMag,Q.mw].join("|");if(sysBgKey===key){cx.globalAlpha=cl;cx.drawImage(sysBgCanvas,0,0,W,H);cx.globalAlpha=ga;return}sysBgKey=key;if(sysBgCanvas.width!==W||sysBgCanvas.height!==H){sysBgCanvas.width=W;sysBgCanvas.height=H}const bg= sysBgCanvas.getContext("2d");bg.clearRect(0,0,W,H);const B=bgSys||bgPrep(),{n,X,Y,Z}=B;
const mw=mwCv||(mwCv=document.createElement("canvas")),mwW=Math.ceil(W/4),mwH=Math.ceil(H/4);if(mw.width!==mwW||mw.height!==mwH){mw.width=mwW;mw.height=mwH}const mx=mw.getContext("2d");mx.clearRect(0,0,mwW,mwH);mx.fillStyle="rgb(190,205,255)";const mk=Math.max(.5,f/2000);
for(let i=n,m=n+(st.lay.mw&&!glSpace?MW.length:0),mwStep=Q.mw<1?Math.round(1/Q.mw):1;i<m;i+=mwStep){const z=X[i]*dx+Y[i]*dy+Z[i]*dz;if(z<.2)continue;const px=ox+(X[i]*sx[0]+Y[i]*sx[1]+Z[i]*sx[2])/z*f,py=oy+(X[i]*sy[0]+Y[i]*sy[1]+Z[i]*sy[2])/z*f;
if(px<-5||px>W+5||py<-5||py>H+5)continue;const q=MW[i-n][3];mx.globalAlpha=.07+.09*q;const s=(1+q*2.4)*mk;mx.fillRect(px/4,py/4,s,s)}bg.globalAlpha=1;bg.imageSmoothingEnabled=true;bg.drawImage(mw,0,0,W,H);
let lc=null;for(let i=0;i<(st.lay.star?n:0);i++){if(BG[i][3]>Q.starMag)continue;const z=X[i]*dx+Y[i]*dy+Z[i]*dz;if(z<.2)continue;const px=ox+(X[i]*sx[0]+Y[i]*sx[1]+Z[i]*sx[2])/z*f,py=oy+(X[i]*sy[0]+Y[i]*sy[1]+Z[i]*sy[2])/z*f;
if(px<0||px>W||py<0||py>H)continue;const g=BG[i],c=g[5]||"225,232,255";if(c!==lc){bg.fillStyle="rgb("+c+")";lc=c}
bg.globalAlpha=Math.min(1,Math.max(.16,(7-g[3])/4.5));const s=Math.max(.8,(6.9-g[3])*.5);if(s>2.4){bg.beginPath();bg.arc(px,py,s/2,0,7);bg.fill()}else bg.fillRect(px-s/2,py-s/2,s,s)}
bg.globalAlpha=1;cx.globalAlpha=cl;cx.drawImage(sysBgCanvas,0,0,W,H);cx.globalAlpha=ga}
function solarRenderRadius(radius,ppa,base,mix,earthPx){
 const proportional=radius*ppa;
 // Die kompakte Ansicht wendet dieselbe Kompression auf Sonne und Planeten an.
 const readable=earthPx*Math.sqrt(radius/AU_RE)*(ppa/base);
 return proportional+(readable-proportional)*mix;
}
function compactSunRadius(ppa,mix,wanted){
 const [a,,e]=EL.Merkur,perihelion=a*(1-e);
 // Der dargestellte Sonnenradius bleibt deutlich unter der engsten Merkurbahn.
 const compressedLimit=compactR(perihelion)*.24*ppa;
 const limit=AU_RS*ppa+(compressedLimit-AU_RS*ppa)*mix;
 return Math.min(wanted,limit);
}
function solarOcclusion(body,x,y,r){
 if(!r||body.depth<=0)return 0;
 const d=Math.hypot(body.bx-x,body.by-y);
 return d+body.br<=r?2:d<r+body.br?1:0;
}
function mercuryMarker(pos,x,y,drawSun,drawPlanet,trueSun,truePlanet){
 const dx=pos.bx-x,dy=pos.by-y,d=Math.hypot(dx,dy);
 if(drawSun<=trueSun||d>=drawSun+drawPlanet)return null;
 if(solarOcclusion({...pos,br:truePlanet},x,y,trueSun)===2)return false;
 const ux=dx/(d||1),uy=dy/(d||1);
 const side=x>W/2?-1:1;
 return {x:x+side*(drawSun+24),y:y+Math.max(-10,Math.min(10,uy*12)),
  sx:x+ux*(drawSun+2),sy:y+uy*(drawSun+2),side};
}
function drawMercuryMarker(m,labelRects,color){
 cx.save();cx.strokeStyle=rgba(color,.58);cx.fillStyle=color;cx.lineWidth=1;
 cx.beginPath();cx.moveTo(m.sx,m.sy);cx.lineTo(m.x,m.y);cx.stroke();
 cx.beginPath();cx.arc(m.x,m.y,2.4,0,Math.PI*2);cx.fill();
 cx.font="500 12px Inter,sans-serif";const tw=cx.measureText("Merkur").width;
 const lx=m.side>0?m.x+6:m.x-6-tw,ly=m.y+4,rr=[lx,ly-12,lx+tw,ly+3];
 if(lx>6&&lx+tw<W-6&&ly>90&&ly<H-58&&!labelRects.some(q=>rr[0]<q[2]&&rr[2]>q[0]&&rr[1]<q[3]&&rr[3]>q[1])){
  labelRects.push(rr);cx.fillText("Merkur",lx,ly);
 }
 cx.restore();
}
function drawEclipticReference(x,y,ppa,outer){
 const q=P3([outer*1.3*Math.cos(ORBY),-outer*1.3*Math.sin(ORBY),0]);
 const dx=q[0]*ppa,dy=q[1]*ppa;
 if(!Number.isFinite(dx)||Math.abs(dx)<1)return null;
 cx.save();cx.strokeStyle="rgba(190,213,239,.58)";cx.lineWidth=1;cx.setLineDash([5,6]);
 cx.beginPath();cx.moveTo(x-dx,y-dy);cx.lineTo(x+dx,y+dy);cx.stroke();
 cx.font="11px Inter,sans-serif";
 const text="Ekliptik · Erdbahnebene",tw=cx.measureText(text).width,width=tw+12;
 const lx=Math.max(9,Math.min(W-width-9,x+Math.min(dx*.48,110))),lineY=y+(lx+width*.5-x)*dy/dx,ly=lineY+29;
 cx.restore();
 return ly>90&&ly<H-100?{rect:[lx,ly,lx+width,ly+19],lineY,text}:null;
}
function drawEclipticLabel(label){
 const [x,y,right,bottom]=label.rect,mid=(x+right)/2;
 cx.save();cx.strokeStyle="rgba(190,213,239,.48)";cx.lineWidth=1;
 cx.beginPath();cx.moveTo(mid,label.lineY+3);cx.lineTo(mid,y);cx.stroke();
 cx.fillStyle="rgba(8,15,32,.92)";cx.fillRect(x,y,right-x,bottom-y);
 cx.font="11px Inter,sans-serif";cx.fillStyle="#c2d5ee";cx.fillText(label.text,x+6,y+13);cx.restore();
}
function drawSys(o,p,cl,t){const S=SYS[o.name],avW=IFR.side?IFR.x1-20:W;
const outer=o===SUN?(orbitInner?31:(()=>{const far=Math.max(31,...S.b.filter(b=>!b[8]).map(b=>b[1]*(1+b[3])));return far+(Math.max(31,compactR(far))-far)*compactMix})()):Math.max(...S.b.map(b=>b[1]*(1+b[3])),...(S.r||[]).map(r=>r[1]),cR(o)*3);
const base=Math.min(avW*.46,H*.36)/outer;
sysZoomMax=sysZoomLimit(o,S,avW);if(!focus&&!solarArrival&&sysZt>sysZoomMax)sysZt=sysZoomMax;
const viewScale=base*(.25+.75*cl*cl);
const sunClose=o===SUN&&focus?.sun;
const earthClose=o===SUN&&!sunClose&&focus&&S.b[focus.i][0]==="Erde";
const flight=earthClose?focus.flight:null;
const systemFade=earthClose?(REDUCED.matches?0:flight?1-sceneEase(flight.age/450):1-sceneEase((focus.mul-.06)/.32)):1;
const earthPx=Math.max(2.6,Math.min(4.4,Math.min(avW,H)*.0085));
const sunPxPerZoom=o===SUN?compactSunRadius(viewScale,compactMix,solarRenderRadius(cR(o),viewScale,base,compactMix,earthPx)):0;
if(sunClose){
 const target=Math.min(avW,H)*.15*focus.mul, f=focus.flight;
 if(f){
  const e=REDUCED.matches?1:sceneEase(f.age/1240);
  sysZ=f.r*Math.pow(target/f.r,e)/sunPxPerZoom;
  sysOff=f.off.map(v=>v*(1-e));
  if(e>=1)focus.flight=null;else f.age+=Math.min(35,FDT);
 }else{
  sysZ*=(target/(sunPxPerZoom*sysZ))**ek(.08);
  sysOff=[0,0];
 }
}else if(focus){
 const q=bodyQ(S,focus.i,t),zt=Math.min(W,H)*.15/bRAU(S.b[focus.i])/base*focus.mul;
 if(focus.flight){
  const f=focus.flight;
  if(!f.anchor)f.anchor=[q[0]*viewScale*sysZ+sysOff[0],q[1]*viewScale*sysZ+sysOff[1]];
  const e=REDUCED.matches?1:sceneEase(f.age/1240);
  if(f.earth){
   const natural=bRAU(S.b[focus.i])*base;
   const startSize=natural+(earthPx-natural)*f.mix;
   const frameSize=natural+(earthPx-natural)*compactMix;
   const startRadius=f.z*startSize,endRadius=zt*natural;
   sysZ=startRadius*Math.pow(endRadius/startRadius,e)/frameSize;
  }else sysZ=f.z*Math.pow(zt/f.z,e);
  sysOff=[f.anchor[0]*(1-e)-q[0]*viewScale*sysZ,f.anchor[1]*(1-e)-q[1]*viewScale*sysZ];
  if(e>=1)focus.flight=null;else f.age+=Math.min(35,FDT);
 }else{
  sysZ*=(zt/sysZ)**ek(.08);
  sysOff=[-q[0]*viewScale*sysZ,-q[1]*viewScale*sysZ];
 }
}else if(solarArrival&&o===SUN){
 const f=solarArrival,e=REDUCED.matches?1:sceneEase(f.age/f.duration);
 sysZ=f.from*Math.pow(1/f.from,e);
 if(e>=1)solarArrival=null;else f.age+=Math.min(35,FDT);
}else{
 const k=ek(.12);sysZ*=(sysZt/sysZ)**k;sysOff=[sysOff[0]+(sysOffT[0]-sysOff[0])*k,sysOff[1]+(sysOffT[1]-sysOff[1])*k];
}
const ppa=viewScale*sysZ,B0=sysBasis();GLP.dragBudget=2;
// Für Zeichnungen ohne Kamerabasis (Vorlagen-Kugeln, Ersatz ohne WebGL): Drehung und Kippen der Kamera seit der Startlage
const camYaw=ORBY-SOLAR_CAM0.ORBY,camTl=.32+Math.asin(Math.max(-1,Math.min(1,KT)))-Math.asin(SOLAR_CAM0.KT);
const x=p[0]+sysOff[0],y=p[1]+sysOff[1],big=4*Math.max(W,H);
drawSysBg(cl);cx.globalAlpha=cl;
const inspect=o===SUN&&orbitInspection!==null&&!focus;
const labelQueue=[],bodyBoxes=[];
if(o===SUN&&systemFade>.002){cx.globalAlpha=cl*systemFade;for(const L of drawAsteroidBelts(x,y,ppa)){L.a=cl*systemFade;labelQueue.push(L)}cx.globalAlpha=cl}
const eclipticLabel=inspect&&Math.abs(KT)<.04?drawEclipticReference(x,y,ppa,outer):null;
for(const r of o===SUN?[]:(S.r||[])){const a1=r[0]*ppa,a2=r[1]*ppa;if(a2>big||a2<3)continue;cx.fillStyle="rgba(200,180,150,.09)";cx.beginPath();cx.ellipse(x,y,a2,a2*Math.abs(KT),ROT,0,7);cx.ellipse(x,y,a1,a1*Math.abs(KT),ROT,0,7);cx.fill("evenodd");
if(a2>40){cx.font="12px Inter,sans-serif";const lx=x+a2*Math.cos(ROT)*.72,ly=y+a2*Math.sin(ROT)*.72-a2*Math.abs(KT)*.62,tw=cx.measureText(r[2]).width;if(lx>8&&lx+tw<W-8&&ly>70&&ly<H-90){cx.fillStyle="rgba(220,205,180,.75)";cx.fillText(r[2],lx,ly)}}}

const solarMix=o===SUN?compactMix:0;
const solarSize=radius=>solarRenderRadius(radius,ppa,base,solarMix,earthPx);
const rc=o===SUN?Math.max(focus?1:2.4,compactSunRadius(ppa,solarMix,solarSize(cR(o)))):Math.max(9,cR(o)*ppa);
const bhRadius=o.t==="bh"&&!focus?Math.max(rc,bhOverviewRadius(avW,H)):rc;
if((!focus||o===SUN)&&cl>.5&&systemFade>.55)centralInfoHit=[x,y,Math.max(17,bhRadius),o,o===SUN?rc:0];
const pidx=b=>b[8]?S.b.findIndex(z=>z[0]==b[8]):-1;
const POS=S.b.map((b,i)=>{const q=bodyQ(S,i);return{bx:x+q[0]*ppa,by:y+q[1]*ppa,depth:q[2],br:Math.max(b[6]=="h"?6:b[6]=="w"?2.5:2,o===SUN?solarSize(bRAU(b)):bRAU(b)*ppa)}});
const hideBody=b=>o===SUN&&!focus&&((compactMix>.01&&b[8])||(orbitInner&&b[1]>2&&!b[8]));
const gap=b=>{const pi=pidx(b);if(hideBody(b))return -1;return pi>=0?b[1]*ppa-POS[pi].br:(b[1]+(o===SUN?compactMix*(compactR(b[1])-b[1]):0))*ppa-rc};
S.b.forEach((b,i)=>{const[nm,a,P,e]=b,w=i*2.4+1,alpha=earthClose&&b[8]!=="Erde"?systemFade:1;if(alpha<.002||gap(b)<4||a*(1-e)*ppa>big)return;cx.globalAlpha=cl*alpha;const pi=pidx(b),ox=pi>=0?POS[pi].bx:x,oy=pi>=0?POS[pi].by:y;
cx.strokeStyle=i===sysSel?"rgba(255,217,138,.85)":inspect&&Object.hasOwn(EL,nm)?rgba(b[7],.86):inspect?"rgba(150,175,230,.30)":"rgba(150,175,230,.38)";cx.lineWidth=i===sysSel||inspect&&Object.hasOwn(EL,nm)?1.6:1;cx.setLineDash(b[6]==="d"?[2,4]:b[6]==="c"?[4,4]:[]);cx.beginPath();
const op=orbPts(S,i),pp=b[8]?body3(S,parI(S,b)):[0,0,0];for(let k=0;k<=128;k++){const q=P3([op[k*3]+pp[0],op[k*3+1]+pp[1],op[k*3+2]+pp[2]]);k?cx.lineTo(x+q[0]*ppa,y+q[1]*ppa):cx.moveTo(x+q[0]*ppa,y+q[1]*ppa)}cx.stroke();cx.setLineDash([])});
cx.globalAlpha=cl*systemFade;
if(systemFade>.002&&Math.hypot(x-W/2,y-H/2)-bhRadius*2.6<Math.hypot(W,H)/2){if(o.t=="qso")closeup(o,[x,y],Math.max(14,rc),t);else if(o.t=="bh")closeup(o,[x,y],bhRadius/.42,t,.13+Math.abs(KT)*.37,ROT-.16);else{closeup(o,[x,y],rc,t);if(o===SUN){
// Die Sonne wird wie die Planeten mit WebGL in voller Bildschirmauflösung gezeichnet und steht fest im Raum (Achse nach IAU,
// Drehung in 25,4 Tagen). Sie dreht sich nur mit der Kamera, also genau mit Bahnen, Planeten und Sternhintergrund.
const y0=ORBY-.38,p0=(KT-.55)*1.12;
// Gesichtssonne: dreht von der Lage beim Freischalten aus mit der Kamera und der Eigenrotation
const face=sunClose&&focus.sunTaps>=10&&modelReferenceSun(x,y,rc,ORBY-focus.faceOrby+solarSpin()-focus.faceSpin,Math.asin(Math.max(-1,Math.min(1,KT)))-focus.faceElev);
// Ersatzzeichnungen nur, wenn WebGL fehlt: Lädt nur die Sonnenkarte noch, genügt die schon gezeichnete Scheibe (closeup).
if(!face&&rc>=Math.max(6,Q.glMin)&&!glDraw("Sonne",x,y,rc,[0,0,1],.32+p0,y0,B0)&&GLP.st!==1&&!drawUploadedSkyDesign(cx,"Sonne",x,y,rc,t,-y0-solarSpin(),p0))texSphere("Sonne",x,y,rc,[0,0,1],.32+p0,y0);}}}
const sorted=POS.map((p,i)=>i).sort((a,b)=>POS[b].depth-POS[a].depth),labelRects=o===SUN||!focus&&o.t==="bh"?[[x-bhRadius-3,y-bhRadius-3,x+bhRadius+3,y+bhRadius+3]]:[];
if(eclipticLabel)labelRects.push(eclipticLabel.rect);
sorted.forEach(i=>{const b=S.b[i],alpha=earthClose&&i!==focus.i&&b[8]!=="Erde"?systemFade:1;if(alpha<.002||(o===SUN?hideBody(b):gap(b)<4))return;cx.globalAlpha=cl*alpha;const pos=POS[i],{bx,by,br,depth}=pos;
const bodyExtent=b[0]==="Saturn"?br*2.35:b[0]==="Haumea"&&br>=8?br*1.52:br*1.12;
if(o===SUN&&solarMix<.01&&!focus&&b[0]==="Merkur"){
 const marker=mercuryMarker(pos,x,y,rc,bodyExtent,AU_RS*ppa,bRAU(b)*ppa);
 if(marker===false)return;
 if(marker&&marker.x>=8&&marker.x<=W-8&&marker.y>=8&&marker.y<=H-8){
  drawMercuryMarker(marker,labelRects,b[7]);
  if(alpha>.55)sysHits.push([marker.x,marker.y,i,8,depth]);
  return;
 }
}
const occ=o===SUN&&systemFade>.99?solarOcclusion({...pos,br:bodyExtent},x,y,rc):0;
if(occ===2||bx+bodyExtent<-40||bx-bodyExtent>W+40||by+bodyExtent<-40||by-bodyExtent>H+40)return;
if(occ===1){cx.save();cx.beginPath();cx.rect(0,0,W,H);cx.moveTo(x+rc,y);cx.arc(x,y,rc,0,Math.PI*2);cx.clip("evenodd")}
// Licht: Richtung vom Körper zum Zentralgestirn im Raum (nicht im Bild), gesehen von der einen Systemkamera
const fv=focus&&focus.i===i?focus:null,wp=body3(S,i),wl=Math.hypot(wp[0],wp[1],wp[2])||1;
drawBody(b,i,bx,by,br,t,viewOf(B0,[-wp[0]/wl,-wp[1]/wl,-wp[2]/wl]),B0,camTl,camYaw);
if(fv&&!diveSt?.earth&&br>14&&performance.now()-fv.t0>900){const hm=S.b.some(z=>z[8]==b[0]);cx.font="500 13px Inter,sans-serif";cx.textAlign="center";cx.fillStyle="rgba(200,212,240,.8)";
// Der Hinweis bleibt im freien Bereich: Ist er zu breit (Handy), steht jeder Teil in einer eigenen Zeile.
// Passt er nicht mehr zwischen Planet und Karte, entfällt er, statt über dem Planeten zu stehen.
const hint=b[0]=="Erde"&&st.sel===SUN?"Antippen: hinunter zum Sternenhimmel":fv.tip?"Nochmal tippen: Daten":`Wischen: drehen${hm?" · Herauszoomen: "+(S.b.filter(z=>z[8]==b[0]).length>1?"Monde":"Mond"):""} · Nochmal tippen: Daten`,hR=IFR.side?IFR.x1:W,hMax=Math.min(H-120,IFR.y1-12),hWant=by+br*(b[0]=="Saturn"?1.3:1)+26;
let hLines=cx.measureText(hint).width>hR-24?hint.split(" · "):[hint];if((hLines.length>1||IFR.y1<H)&&hWant+(hLines.length-1)*17>hMax)hLines=[];const hY=Math.min(hMax-(hLines.length-1)*17,hWant);
// Der Hinweis belegt seinen Platz: Mondnamen weichen ihm aus (zuletzt gesetzt, siehe unten).
// Dezenter Hintergrund, damit Bahnlinien den Hinweis nicht durchkreuzen
hLines.forEach((l,k)=>{const hw=cx.measureText(l).width/2,hx=Math.max(12+hw,Math.min(hR-12-hw,bx)),hy=hY+k*17;cx.fillStyle="rgba(3,6,14,.62)";cx.fillRect(hx-hw-6,hy-13,2*hw+12,18);cx.fillStyle="rgba(200,212,240,.85)";cx.fillText(l,hx,hy);labelRects.push([hx-hw-3,hy-14,hx+hw+3,hy+5])});cx.textAlign="left"}
if(o===SUN&&!focus&&b[0]=="Erde"&&!diveSt){cx.strokeStyle="rgba(95,224,255,.8)";cx.lineWidth=1.4;cx.beginPath();cx.arc(bx,by,br+5,0,7);cx.stroke()}
if(i===sysSel&&!focus){cx.strokeStyle="#ffd98a";cx.lineWidth=1.5;cx.beginPath();cx.arc(bx,by,br+6,0,7);cx.stroke()}
if(occ===1)cx.restore();
const ring=b[0]==="Saturn"&&br>=2.5,box=ring?[bx-br*2.3,by-br*1.15,bx+br*2.3,by+br*1.15]:[bx-br-1,by-br-1,bx+br+1,by+br+1];if(occ!==2)bodyBoxes.push(box);
if((occ===0||Math.hypot(bx-x,by-y)>=rc)&&(gap(b)>13||i===sysSel))labelQueue.push({t:b[0],bx,by,br,box,ring,a:cl*alpha,pri:i===sysSel||fv?0:b[8]?3:b[6]==="p"?1:2});
if(alpha>.55)sysHits.push([bx,by,i,bodyExtent,depth])});
/* Beschriftungen zuletzt: Kein Körper übermalt sie, und sie weichen Körpern, Ringen, Hinweisen und einander aus.
   Reihenfolge: Auswahl, Planeten, Zwergplaneten und Gürtel, Monde. Passt ein Name nirgends, entfällt er. */
labelQueue.sort((a,b)=>(a.pri??2)-(b.pri??2));
const overlaps=(r,list,skip)=>list.some(q=>q!==skip&&r[0]<q[2]&&r[2]>q[0]&&r[1]<q[3]&&r[3]>q[1]);
// Unten liegen Zeitleiste und (im Sonnensystem) die Reihe der Himmelskörper über der Karte
const labelBottom=H-(document.querySelector(".bar").offsetHeight||68)-(o===SUN&&!$("sysbar").hidden?$("sysbar").offsetHeight+7:0)-8;
cx.textBaseline="alphabetic";cx.textAlign="left";
// Im Einstieg erscheinen Namen, Maßstab und Hinweis erst, wenn das System groß genug ist
const introK=JR.intro?Math.max(0,Math.min(1,(sysZ-.3)/.45)):1;
for(const L of labelQueue){if(introK<=0)break;
 cx.font=L.belt?"600 11px system-ui,sans-serif":"500 12px Inter,sans-serif";const tw=cx.measureText(L.t).width;
 let cands;
 if(L.belt)cands=L.cands;
 else{const {bx,by}=L,sx=L.ring?L.br*2.3:L.br,sy=L.ring?L.br*1.15:L.br;cands=[[bx+sx+5,by-sy-4],[bx-tw-sx-5,by-sy-4],[bx+sx+5,by+sy+13],[bx-tw-sx-5,by+sy+13],[bx+sx+6,by+4],[bx-tw-sx-6,by+4]]}
 for(const [lx,ly] of cands){
  const rr=L.belt?[lx-4,ly-11,lx+tw+4,ly+4]:[lx-1,ly-12,lx+tw+1,ly+3];
  if(rr[0]<6||rr[2]>W-6||ly<120||rr[3]>labelBottom||overlaps(rr,labelRects)||overlaps(rr,bodyBoxes,L.box))continue;
  labelRects.push(rr);cx.globalAlpha=L.a*introK;
  if(L.belt){cx.fillStyle="#091225e0";cx.fillRect(rr[0],rr[1],rr[2]-rr[0],rr[3]-rr[1]);cx.fillStyle=L.color}else cx.fillStyle="rgba(235,240,250,.92)";
  cx.fillText(L.t,lx,ly);break;
 }
}
cx.globalAlpha=cl*introK;
if(eclipticLabel)drawEclipticLabel(eclipticLabel);
const km=110/ppa*AU_KM,useKm=km<.02*AU_KM,L=useKm?niceLen(km):niceLen(110/ppa),lp=useKm?L/AU_KM*ppa:L*ppa,sx=16,sy=H-(document.querySelector(".bar").offsetHeight||68)-(o===SUN&&!$("sysbar").hidden?$("sysbar").offsetHeight+7:0)-32;
if(o!==SUN||compactMix<.01){cx.strokeStyle="rgba(235,240,250,.8)";cx.lineWidth=1.5;cx.beginPath();cx.moveTo(sx,sy);cx.lineTo(sx+lp,sy);cx.moveTo(sx,sy-4);cx.lineTo(sx,sy+4);cx.moveTo(sx+lp,sy-4);cx.lineTo(sx+lp,sy+4);cx.stroke();
cx.fillStyle="rgba(235,240,250,.85)";cx.font="12px Inter,sans-serif";cx.fillText(useKm?nf(L)+" km":`${L<1?nf(L,4):nf(L)} AE`,sx,sy+16)}else if(systemFade>.002){cx.globalAlpha=cl*systemFade*introK;cx.font="11px Inter,sans-serif";cx.fillStyle="#aabbd5";{const full="Kompakte Übersicht · Abstände und Größen gestaucht";cx.fillText(cx.measureText(full).width>W-sx-84?"Kompakte Übersicht · gestaucht":full,sx,sy+8)}}
cx.globalAlpha=1}
const fau=a=>(a<.1?nf(a,4):a<10?nf(a,2):nf(a))+" AE",fdi=b=>b[6]=="m"?fkm(b[1]*AU_KM):fau(b[1]);
const fP=d=>d<2?nf(d*24,1)+" Std.":d<1000?nf(d,1)+" Tage":nf(d/365.25,d>36500?0:1)+" Jahre";
function sysHtml(o){const S=SYS[o.name];if(!S)return o.t=="star"?`<p class="hint">In dieser Karte sind keine Planeten oder Begleitsterne erfasst.</p>`:"";
const rings=(S.r||[]).map(r=>`${r[2]}: ${nf(r[0],1)}–${nf(r[1])} AE`).join(" · ");
return `<h3 class="sh">${S.b.length?(o===SUN?"Planeten, Zwergplaneten und Monde":hasConfirmedPlanet(o)?"Planeten und Begleiter":S.b.some(b=>b[6]==="c")?"Planetenkandidaten und Begleiter":"Begleiter"):"Umgebung"}</h3>${S.note?`<p class="hint">${esc(S.note)}</p>`:""}<div class="list sys">${(()=>{const o=[];S.b.forEach((b,i)=>{if(!b[8]){o.push(i);S.b.forEach((m,j)=>{if(m[8]===b[0])o.push(j)})}});return o})().map(i=>{const b=S.b[i];return`<button data-i="${i}"${b[8]?' class="moon"':""}><span><span class="dot" style="background:${b[7]}"></span>${esc(b[0])}</span><small>${exoOrbitLabel(S,b,"a",fdi(b))} · ${exoOrbitLabel(S,b,"p",fP(b[2]))}</small></button>`}).join("")}</div>${rings?`<p class="hint">${esc(rings)}</p>`:""}<p class="hint">Planet antippen öffnet die Nahansicht. Ein Finger dreht ${o===SUN?"das Sonnensystem":"das System"} um ${o===SUN?"die Sonne":"seine Mitte"} und kippt es bis zur Drauf- oder Untersicht (am Computer auch Pfeiltasten); zwei Finger oder das Mausrad zoomen. ${o===SUN?"Unter Ansicht schaltest du zwischen kompakter Übersicht und echten Abständen um; „Bahnneigungen“ zeigt die Bahnen von der Kante der Erdbahnebene.":"Abstände im echten Maßstab; ganz herauszoomen führt zurück zum Himmel."} Positionen und Drehung folgen der eingestellten Zeit – mit dem Zeitraffer (▶ in der Zeitleiste) siehst du sie kreisen.</p>`}
function bodyHtml(S,b){const lm=b[1]*8.317,pl=PLD[b[0]],profile=PLANET_PROFILES[b[0]],rows=[["Art",profile?.type||KL[b[6]]],["Masse",S!==SYS.Sonne&&b[6]==="c"?"Nicht gesichert (Kandidat)":b[5]]];
if(S===SYS.Sonne&&(EL[b[0]]||b[0]==="Mond"))rows.push(["Bahnneigung",nf(elems(b[0]).I/D,2)+"° zur Ekliptik"]);else if(S===SYS.Sonne&&b[6]==="d"&&DWARF_ORBITS[b[0]])rows.push(["Bahnneigung",nf(DWARF_ORBITS[b[0]].I,1)+"° zur Ekliptik"]);if(profile)rows.push(...planetInfoRows(b[0]));else if(pl)rows.push(["Durchmesser",pl[0]]);else if(b[4]&&(b[6]=="s"||b[6]=="w"))rows.push(["Durchmesser","≈ "+fkm(b[4]*2*696000)]);else if(S!==SYS.Sonne&&b[6]==="p"&&exoField(b,"r"))rows.push(["Radius",nf(exoField(b,"r")[0],3)+" Erdradien"]);
if(!profile)rows.push([b[8]?"Abstand zur "+b[8]:b[6]==="d"?"Mittlerer Bahnradius":S!==SYS.Sonne&&b[6]==="p"?"Große Halbachse":"Abstand",exoOrbitLabel(S,b,"a",fdi(b))]);rows.push(["Lichtlaufzeit",exoOrbitLabel(S,b,"a",lm<1?nf(lm*60,1)+" s":lm<60?nf(lm,1)+" Min.":lm<1440?nf(lm/60,1)+" Std.":nf(lm/1440,1)+" Tage")],["Umlaufzeit",exoOrbitLabel(S,b,"p",fP(b[2]))]);
if(b[3]>.3&&(S===SYS.Sonne||b[6]!=="p"||exoField(b,"e")))rows.push(["Bahnform",`stark elliptisch (e = ${nf(b[3],2)})`]);
if(pl){if(pl[2])rows.push(["Rotationsperiode",pl[2]]);if(!profile&&pl[1])rows.push(["Monde",pl[1]]);if(!profile&&pl[3])rows.push(["Temperatur",pl[3]])}
// Daten und Beschreibung stehen in .factCols: auf breiten Karten nebeneinander, sonst untereinander (sternhimmel.css)
const facts=`<dl>${rows.map(r=>`<dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd>`).join("")}</dl>`,text=profile?planetFactsBody(b[0]):pl?`<p>${esc(pl[4])}</p>`:"";
return `${text?`<div class="factCols">${facts}<div class="factText">${text}</div></div>`:facts}${bodySourceHint(S,b)}${b[0]==="Erde"?'<p class="hint">Tippe die Erde erneut an, um den Sternenhimmel zu öffnen.</p><div class="row"><button type="button" class="chip" id="earthSky">Sternenhimmel von hier ansehen</button><button type="button" class="chip" data-model="live">Satelliten live</button></div>':""}${S!==SYS.Sonne&&externalBodySpec(st.sel,b)?'<button type="button" class="chip" id="outsideBodyDetail" style="margin:10px 6px 0 0">3D-Nahansicht</button>':""}<button class="chip" id="sdBack" style="margin-top:10px">‹ Zurück zum System</button>`}
function showStats(){compactInfo(false);const sd=document.getElementById("sd");if(sd){sd.classList.remove("flash");void sd.offsetWidth;sd.classList.add("flash");info.scrollTop=0}if(focus)focus.tip=1}
function selBody(i){if(!st.sel||!SYS[st.sel.name]?.b[i]||diveSt)return;
const same=focus&&focus.i===i;
if(same&&st.sel===SUN&&SYS.Sonne.b[i][0]==="Erde"){dive();return}
if(info.hidden)showInfo(st.sel);if(same){showStats();return}solarArrival=null;sysSel=i;focus={i,t0:performance.now(),flight:{age:0,z:sysZ,anchor:null,earth:st.sel===SUN&&SYS.Sonne.b[i][0]==="Erde",mix:compactMix},mul:1};
const S=SYS[st.sel.name],b=S.b[i],sd=document.getElementById("sd");
if(!REDUCED.matches)focusShow(b[0],KL[b[6]]+" · "+(b[8]||(st.sel===SUN?"Sonnensystem":st.sel.name)),[exoOrbitLabel(S,b,"a",fdi(b)),"Umlauf "+exoOrbitLabel(S,b,"p",fP(b[2])),b[5]],3400);
{const sb=info.querySelector(".head .sub"),h2=info.querySelector(".head h2"),kd=info.querySelector(".head .kind");if(h2){info.dataset.h2=info.dataset.h2||h2.textContent;info.dataset.kd=info.dataset.kd||kd.textContent;h2.textContent=b[0];kd.textContent=KL[b[6]]+" · "+(b[8]||st.sel.name)}if(sb)sb.textContent=`${exoOrbitLabel(S,b,"a",fdi(b))} · Umlauf ${exoOrbitLabel(S,b,"p",fP(b[2]))} · ${b[5]}`}
info.querySelectorAll(".sys button").forEach(x=>x.classList.toggle("on",+x.dataset.i===i));info.querySelectorAll("#ih>.b3btn").forEach(x=>x.hidden=true);
if(sd){sd.innerHTML=bodyHtml(S,b);info.scrollTop=0}const primary=document.getElementById("infoPrimary");if(primary)primary.hidden=true;infoSwap(!info.hidden);sysBack.hidden=false;if(S!==SYS.Sonne)externalBodyOpen(st.sel,b)}
function tapSun(radius){
 if(!focus?.sun){
  solarArrival=null;
  sysSel=null;
  showInfo(SUN);
  focus={sun:true,sunTaps:1,mul:1,flight:{age:0,r:Math.max(1,radius),off:[...sysOff]}};
  sysBack.hidden=false;
 }else{
  if(info.hidden)showInfo(SUN);
  if(focus.sunTaps<10&&++focus.sunTaps>=6)modelAssets();
  if(focus.sunTaps===10&&focus.faceSpin==null){
   focus.faceSpin=solarSpin();focus.faceOrby=ORBY;focus.faceElev=Math.asin(Math.max(-1,Math.min(1,KT)));
  }
  // Wie bei den Planeten: Der erste Tipp fliegt hin und lässt die Karte kompakt (Platz zum Drehen), jeder weitere zeigt die Daten.
  compactInfo(false);
 }
}
function unfocus(anim){focusHide();focus=null;sysSel=null;sysBack.hidden=true;info.querySelectorAll("#ih>.b3btn").forEach(x=>x.hidden=false);info.querySelectorAll(".sys button").forEach(x=>x.classList.remove("on"));const sd=document.getElementById("sd");if(sd)sd.innerHTML="";const primary=document.getElementById("infoPrimary");if(primary)primary.hidden=false;
const sb=info.querySelector(".head .sub");if(sb&&info.dataset.sub)sb.textContent=info.dataset.sub;const h2=info.querySelector(".head h2"),kd=info.querySelector(".head .kind");if(h2&&info.dataset.h2){h2.textContent=info.dataset.h2;kd.textContent=info.dataset.kd;infoSwap(!info.hidden)}delete info.dataset.h2;delete info.dataset.kd;
if(anim){sysZt=1;sysOffT=[0,0]}else{sysZt=sysZ;sysOffT=[...sysOff]}}
function leaveSys(){unfocus(false);sysZt=sysZ;sysOffT=[...sysOff];st.track=false;st.tfov=18}
info.addEventListener("click",e=>{const b=e.target.closest(".sys button");if(b){selBody(+b.dataset.i);return}if(e.target.closest("#earthSky")){dive();return}if(e.target.closest("#outsideBodyDetail")&&focus){const host=st.sel;externalBodyOpen(host,SYS[host?.name]?.b[focus.i]);return}if(e.target.closest("#sdBack"))unfocus(true)});
sysBack.onclick=()=>unfocus(true);

/* ---------- Eingabe ---------- */
const ptr=new Map();let down=null,pair0=null,vel=[0,0],lastMv=0;
const CAM_THRESHOLD={mouse:4,pen:5,touch:8};
const clampCam=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
const turnDelta=a=>Math.atan2(Math.sin(a),Math.cos(a));
const SKY_MAX_FOV=130,SOLAR_MIN_ZOOM=.45;
const ZOOM_EDGE={
 wheel:{gap:210,wait:190,force:.74,lastMin:.031},
 pinch:{gap:420,wait:150,force:.53,lastMin:.004},
 step:{gap:950,wait:0,force:.60,lastMin:.01}
};
const zoomEdge={source:null,start:0,last:0,force:0,visual:0};
function resetZoomEdge(source){
 if(source&&zoomEdge.source!==source)return;
 zoomEdge.source=null;zoomEdge.force=0;zoomEdge.last=0;zoomEdge.start=0;
}
function edgeZoom(f,source,now=performance.now()){
 const rule=ZOOM_EDGE[source];
 if(!rule)return;
 if(zoomEdge.source!==source||now-zoomEdge.last>rule.gap){
  resetZoomEdge();zoomEdge.source=source;zoomEdge.start=now;
 }
 const push=-Math.log(f);zoomEdge.last=now;
 zoomEdge.force=Math.min(rule.force,zoomEdge.force+push);
 if(now-zoomEdge.start>=rule.wait&&zoomEdge.force>=rule.force&&push>=rule.lastMin){
  resetZoomEdge();zoomEdge.visual=0;ascend();
 }
}
function zoomEdgeFrame(now,dt){
 if(zoomEdge.source&&(st.sel||st.tfov<SKY_MAX_FOV-.1||!mainCameraActive()||now-zoomEdge.last>ZOOM_EDGE[zoomEdge.source].gap))resetZoomEdge();
 const target=zoomEdge.source?Math.pow(zoomEdge.force/ZOOM_EDGE[zoomEdge.source].force,.73):0;
 if(REDUCED.matches){zoomEdge.visual=0;return 0}
 zoomEdge.visual+=(target-zoomEdge.visual)*(1-Math.exp(-dt/(target>zoomEdge.visual?57:96)));
 if(zoomEdge.visual<.001&&!target)zoomEdge.visual=0;
 return zoomEdge.visual*5;
}
function camStop(){vel=[0,0];camFlightCancel()}
function camClear(clearEdge=true){ptr.clear();down=pair0=null;camStop();if(clearEdge)resetZoomEdge()}
function readPair(){
  const [a,b]=ptr.values();if(!b)return null;
  const dx=b[0]-a[0],dy=b[1]-a[1];
  return {x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,d:Math.hypot(dx,dy),a:Math.atan2(dy,dx)};
}
function solarForegroundAt(x,y){
  for(let i=sysHits.length-1;i>=0;i--){
    const h=sysHits[i];
    if(h[4]<=0&&Math.hypot(h[0]-x,h[1]-y)<=h[3])return h[2];
  }
  return null;
}
function mainCameraActive(){return !BH3.full&&[$("lab"),$("modelView"),mapEl,galEl,szEl,cvEl,tourEl].every(el=>el.hidden)}
/* ---------- Kamera im System: ein Drehpunkt, klare Grenzen ----------
   Im Sonnensystem (und in jedem anderen Planetensystem) gibt es genau eine Kamera. Sie umkreist immer das, was gerade
   angewählt ist: in der Übersicht die Sonne bzw. den Stern, in der Nahansicht den Planeten oder die Sonne. Das Objekt bleibt
   dabei in der Bildmitte, freies Verschieben gibt es nicht. So dreht ein Wisch nie um etwas, das man gerade nicht ansieht.
   · Ein Finger (Maus, Pfeiltasten): waagrecht um die Achse senkrecht zur Bahnebene drehen, senkrecht kippen, schräg beides.
     Das Kippen endet bei Draufsicht und Untersicht; das Bild steht nie auf dem Kopf, deshalb kehrt sich keine Richtung um.
   · Die Szene folgt dem Finger wie ein Globus, den man anfasst (wie in den übrigen 3D-Ansichten).
   · Zwei Finger, Mausrad, +/−: nur zoomen, immer zum Drehpunkt. Der Zoom hat Grenzen, die aus dem Inhalt folgen:
     Übersicht von „ganzes System“ bis „innerste Bahn füllt das Bild“, Nahansicht von „Körper füllt gut 4/5 der kurzen
     Bildseite“ bis „Mondsystem passt ins Bild“; dort bleibt die Nahansicht stehen. Nur aus der Sonne geht es in die Übersicht. */
const sysCam=()=>sysMode()&&st.fov<12;
cv.addEventListener("pointerdown",e=>{
  if(!mainCameraActive()||e.button!==0||ptr.size>=2)return;
  closePanels();st.goto=null;camStop();lastMv=performance.now();
  cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY]);
  if(ptr.size===1){
    resetZoomEdge();
    down={x:e.clientX,y:e.clientY,limit:CAM_THRESHOLD[e.pointerType]??6,drag:false,multi:false};
  }
  else if(down){down.multi=true;down.drag=true;pair0=readPair()}
});
cv.addEventListener("pointermove",e=>{
  const old=ptr.get(e.pointerId);if(!old)return;
  let dx=e.clientX-old[0],dy=e.clientY-old[1];
  ptr.set(e.pointerId,[e.clientX,e.clientY]);
  if(ptr.size===2){
    const p=readPair(),q=pair0;pair0=p;
    if(!q||q.d<10||p.d<10)return;
    const zoom=Math.abs(p.d-q.d)>.12?clampCam(p.d/q.d,.78,1.28):1;
    // Im System zoomen zwei Finger nur, und zwar zum Drehpunkt: kein Verschieben, kein Kippen, kein Rollen nebenbei.
    if(sysCam()){if(zoom!==1)zoomBy(zoom,null,null,"pinch");return}
    const mx=p.x-q.x,my=p.y-q.y;
    if(mx||my)pan(mx,my);
    if(zoom!==1)zoomBy(zoom,p.x,p.y,"pinch");
    return;
  }
  if(!down)return;
  if(!down.drag){
    dx=e.clientX-down.x;dy=e.clientY-down.y;
    const d=Math.hypot(dx,dy);if(d<=down.limit)return;
    const keep=(d-down.limit)/d;dx*=keep;dy*=keep;down.drag=true;
  }
  // Keine Achsensperre: Jeder Wisch dreht und kippt zugleich, in jede Richtung und während derselben Geste beliebig wechselnd.
  pan(dx,dy);
  const now=performance.now(),dt=clampCam(now-lastMv,8,90);lastMv=now;
  if(e.pointerType==="touch"&&!down.multi&&!REDUCED.matches)
    vel=[vel[0]*.55+clampCam(dx/dt,-.7,.7)*.45,vel[1]*.55+clampCam(dy/dt,-.7,.7)*.45];
});
function releaseCamera(e,cancelled){
  if(!ptr.has(e.pointerId))return;
  ptr.delete(e.pointerId);pair0=null;resetZoomEdge("pinch");
  if(cancelled||!down||down.multi||performance.now()-lastMv>75||!down.drag)camStop();
  if(cancelled&&!ptr.size){camClear();return}
  if(!ptr.size){
    const tap=down&&!down.multi&&!down.drag&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<=down.limit;
    down=null;if(tap)pick(e.clientX,e.clientY);
  }
}
cv.addEventListener("pointerup",e=>releaseCamera(e,false));
cv.addEventListener("pointercancel",e=>releaseCamera(e,true));
cv.addEventListener("lostpointercapture",e=>releaseCamera(e,true));
addEventListener("blur",camClear);
document.addEventListener("visibilitychange",()=>{if(document.hidden)camClear()});
cv.addEventListener("wheel",e=>{
  if(!mainCameraActive()||!e.deltaY||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
  e.preventDefault();camStop();
  const unit=e.deltaMode===1?16:e.deltaMode===2?Math.max(1,H):1;
  zoomBy(Math.exp(clampCam(-e.deltaY*unit,-115,115)*.00165),e.clientX,e.clientY,"wheel");
},{passive:false});
/* Drehen und Kippen. Die Höhe über der Bahnebene wird als KT = sin(Höhe) gespeichert und bleibt zwischen −90° (Untersicht)
   und +90° (Draufsicht). Waagrecht dreht ORBY um die Achse senkrecht zur Bahnebene; das Rollen im Bild (ROT) ändert
   ein Wisch nie. Vorzeichen: Wisch nach rechts schiebt die vordere Seite nach rechts, Wisch nach unten schiebt sie nach unten. */
const ORBIT_RATE=.006,ORBIT_TILT=.85;
function orbitBy(dx,dy){
 if(Math.abs(dy)>.15)leaveOrbitInspection(false);if(!orbitInspection)orbitTarget=null;
 rollTarget=null;
 ORBY=turnDelta(ORBY+dx*ORBIT_RATE);
 if(dy){const e=Math.asin(clampCam(KT,-1,1))+dy*ORBIT_RATE*ORBIT_TILT;KT=Math.sin(clampCam(e,-Math.PI/2,Math.PI/2))}
}
// Größter Zoom der Übersicht: Die innerste Planetenbahn füllt dann etwa die kürzere Bildseite. Gerechnet für den
// Zielzustand von „Kompakte Abstände“ und „Innere Planeten“, damit eine laufende Überblendung die Grenze nicht verschiebt.
function sysZoomLimit(o,S,avW){
 const mix=o===SUN&&orbitCompact&&!orbitInner?1:0,cr=r=>r+mix*(compactR(r)-r),planets=S.b.filter(b=>!b[8]);
 const outer=o===SUN?(orbitInner?31:(()=>{const far=Math.max(31,...planets.map(b=>b[1]*(1+b[3])));return far+(Math.max(31,compactR(far))-far)*mix})()):Math.max(...S.b.map(b=>b[1]*(1+b[3])),...(S.r||[]).map(r=>r[1]),cR(o)*3);
 const inner=planets.filter(b=>!(o===SUN&&orbitInner&&b[1]>2)).map(b=>o===SUN?cr(b[1]):b[1]).filter(r=>r>0);
 if(!inner.length)return 8;
 return Math.max(2,.45*Math.min(avW,H)*outer/(Math.min(...inner)*Math.min(avW*.46,H*.36)));
}
// Zoombereich der Nahansicht als Vielfaches der Startgröße (dort hat der Körper 15 % der kurzen Bildseite als Radius):
// höchstens FOCUS_MAX (gut 4/5 der kurzen Seite als Durchmesser), mindestens so weit, dass alle Monde des Planeten ins Bild
// passen (äußerste Mondbahn etwa 70 % der kurzen Bildseite); bei einem Mond so weit, dass sein Planet zu sehen ist.
// An der unteren Grenze ist Schluss: Herauszoomen springt nicht zur Übersicht, man soll in Ruhe einen Mond antippen können.
// Zurück geht es mit „‹ System“ oder „Sonne“ in der Leiste. Nur die Sonne geht weiter in die Übersicht über (gleicher Drehpunkt).
const FOCUS_MAX=2.8;
// Nach dem Wechsel von der Nahansicht zur Übersicht schluckt die Kamera den Rest derselben Zoomgeste (Finger, Mausrad),
// sonst schrumpft die Übersicht im selben Zug gleich weiter. Jedes geschluckte Ereignis verlängert die Pause.
let zoomHold=0;
function focusZoomRange(){
 if(!focus||focus.sun)return[.05,FOCUS_MAX];
 const S=SYS[st.sel.name],b=S.b[focus.i],moons=S.b.filter(z=>z[8]===b[0]);
 const far=moons.length?Math.max(...moons.map(z=>z[1]*(1+z[3]))):b[8]?b[1]*(1+b[3]):0;
 return[far?Math.min(.1,2.4*bRAU(b)/far):.1,FOCUS_MAX];
}
function pan(dx,dy){if(diveSt||ascSt)return;if(solarArrival){solarArrival=null;sysZt=sysZ;}if(sysCam()){orbitBy(dx,dy);return}
if(st.sel)st.track=false;st.goto=null;evFollow=null;const k=st.fov/H;st.az=(st.az-dx*k+360)%360;st.alt=Math.max(-85,Math.min(89.5,st.alt+dy*k))}
function zoomBy(f,px,py,source="step"){if(!mapEl.hidden||diveSt||ascSt)return;
if(solarArrival){solarArrival=null;sysZt=sysZ;}
if(sysMode()){if(st.tfov>3){st.tfov=2.2;st.track=true}
const now=performance.now();if(now<zoomHold){zoomHold=now+260;return}
// Nahansicht: Grenzen statt beliebig nah oder fern. Nur aus der Sonne führt Herauszoomen in die Übersicht.
if(focus){const [lo,hi]=focusZoomRange(),m=focus.mul*f;if(focus.sun&&f<1&&m<lo){unfocus(true);zoomHold=now+260;return}focus.mul=Math.min(hi,Math.max(Math.min(lo,focus.mul),m));return}
// Übersicht: immer zur Mitte, also zum Drehpunkt; der Versatz bleibt null
const raw=sysZt*f;if(st.sel!==SUN&&raw<.45){leaveSys();return}
sysZt=Math.min(sysZoomMax,Math.max(st.sel===SUN?SOLAR_MIN_ZOOM:.45,raw));sysOffT=[0,0];return}
if(!st.sel&&st.tfov>=SKY_MAX_FOV-.01&&st.fov>=SKY_MAX_FOV-.5&&f<1){edgeZoom(f,source);return}resetZoomEdge();
const easing=f<1&&st.tfov>st.fov+.5,of=easing?st.tfov:st.fov,nv=Math.max(.8,Math.min(SKY_MAX_FOV,of/f));if(easing)st.tfov=nv;else st.fov=st.tfov=nv;
if(f>1&&st.sel&&SYS[st.sel.name]&&nv<14&&st.sel.p&&Math.hypot(st.sel.p[0]-CX,st.sel.p[1]-CY)<Math.min(W,H)*.3){st.tfov=2.2;st.track=true;sysZ=sysZt=.6;return}
const fe=of/nv;if(!easing&&px!=null&&fe!=1&&!(st.sel&&st.track))pan(-(px-CX)*(fe-1),-(py-CY)*(fe-1))}
function pick(x,y){
if(diveSt||ascSt)return;if(arrowHit&&Math.hypot(arrowHit[0]-x,arrowHit[1]-y)<36){st.track=true;return}
if(sysMode()&&st.fov<12){
 const c=centralInfoHit?.[3]===st.sel?centralInfoHit:null,cd=c?Math.hypot(x-c[0],y-c[1]):Infinity,onSun=!!(c?.[4]&&cd<=c[4]);
 // Monde sind nur wählbar, wenn ihr Planet (oder ein Nachbarmond) gerade in der Nahansicht ist. Sonst zählt der Tipp für den
 // Planeten: Aus der Ferne stehen Mond und Planet fast aufeinander, und wer die Erde meint, soll nicht beim Mond landen.
 const S=SYS[st.sel.name],fb=focus&&!focus.sun?S.b[focus.i]:null,home=fb?fb[8]||fb[0]:null;
 const target=i=>{const z=S.b[i];return z[8]&&z[8]!==home?parI(S,z):i};
 if(onSun){
  const front=solarForegroundAt(x,y);if(front!==null){selBody(target(front));return}
  tapSun(c[4]);return;
 }
 // Liegt der Tipp auf einem Körper, gewinnt der vorderste (ein Mond vor seinem Planeten); sonst der nächste Rand im Umkreis von 22 px.
 let b=null,bd=22,front=null,fd=Infinity;for(const h of sysHits){const d=Math.hypot(h[0]-x,h[1]-y)-h[3];if(d<=0&&h[4]<fd){fd=h[4];front=h[2]}if(d<bd){bd=d;b=h[2]}}
 if(front!==null){b=front;bd=Math.min(bd,0)}
 if(c&&cd<=c[2]&&(c[4]?b===null||bd>Math.max(0,cd-c[4]):info.hidden)){if(c[4])tapSun(c[4]);else showInfo(st.sel);return}
 // Ein Tipp ins Leere lässt die Nahansicht stehen (ein knapp verfehlter Mond soll nicht zur Übersicht springen).
 if(b!==null)selBody(target(b));return
}
let best=null,bd=22;for(const o of hits){if(st.real&&altaz(o.v)[0]<0)continue;const d=Math.hypot(o.p[0]-x,o.p[1]-y)-(o.t!="star"?4:0)+(o.t=="star"&&o.mag>4?6:0)+(o.dim?10:st.hl?-6:0);if(d<bd){bd=d;best=o}}if(best)select(best);else if(st.sel)deselect();else if(st.lay.lines||st.lay.cnames){const id=conAt(x,y);if(id)openCon(id)}}

/* ---------- Minikarte ---------- */
const mm=document.getElementById("mm"),mmx=mm.getContext("2d");let mmOn=true,mmShown=null;try{mmOn=localStorage.getItem("sky-mm")!=="0"}catch(e){}
let mmLast=0;function drawMM(){const show=mmOn&&!sysMode();if(show!==mmShown){mm.style.display=show?"block":"none";mmShown=show}if(!show)return;if(performance.now()-mmLast<100)return;mmLast=performance.now();
const S=mm.clientWidth,dp=Math.min(devicePixelRatio||1,2);if(mm.width!==Math.round(S*dp)){mm.width=mm.height=Math.round(S*dp)}mmx.setTransform(dp,0,0,dp,0,0);
const c=S/2,R=S/2-2,HR=R*.84,rr=a=>Math.min(R,(90-a)/90*HR),pt=(a,z)=>{const r=rr(a);return[c+r*Math.sin(z*D),c-r*Math.cos(z*D)]};
mmx.clearRect(0,0,S,S);mmx.fillStyle="rgba(8,12,28,.9)";mmx.beginPath();mmx.arc(c,c,R,0,7);mmx.fill();
mmx.fillStyle="rgba(26,20,12,.85)";mmx.beginPath();mmx.arc(c,c,R,0,7);mmx.arc(c,c,HR,0,7,true);mmx.fill();
mmx.strokeStyle="rgba(130,160,210,.22)";mmx.lineWidth=1;[30,60].forEach(a=>{mmx.beginPath();mmx.arc(c,c,rr(a),0,7);mmx.stroke()});mmx.strokeStyle="rgba(130,160,210,.6)";mmx.beginPath();mmx.arc(c,c,HR,0,7);mmx.stroke();
const hf=Math.min(170,2*Math.atan(Math.tan(st.fov*D/2)*W/H)/D),a1=Math.min(90,st.alt+st.fov/2),a2=Math.max(-12,st.alt-st.fov/2);
mmx.fillStyle="rgba(95,224,255,.2)";mmx.strokeStyle="rgba(95,224,255,.9)";mmx.beginPath();
if(a1>=90)mmx.arc(c,c,rr(a2),0,7);else{const s0=(st.az-hf/2-90)*D,s1=(st.az+hf/2-90)*D;mmx.arc(c,c,rr(a2),s0,s1);mmx.arc(c,c,rr(a1),s1,s0,true);mmx.closePath()}mmx.fill();mmx.stroke();
for(const o of OBJ){if(o.t!="star"||o.mag>1.6)continue;const[a,z]=altaz(o.v);if(a<-8)continue;const p=pt(a,z);mmx.fillStyle="rgba(230,236,255,.85)";mmx.fillRect(p[0]-.8,p[1]-.8,1.6,1.6)}
{const[a,z]=altaz(SUN.v);if(a>-12){const p=pt(a,z);mmx.fillStyle="#ffd98a";mmx.beginPath();mmx.arc(p[0],p[1],3.2,0,7);mmx.fill()}}
if(st.sel&&st.sel!==SUN){const[a,z]=altaz(st.sel.v),p=pt(Math.max(a,-12),z);mmx.strokeStyle=col(st.sel);mmx.lineWidth=1.6;mmx.beginPath();mmx.arc(p[0],p[1],4,0,7);mmx.stroke()}
const vp=pt(st.alt,st.az);mmx.fillStyle="#5fe0ff";mmx.beginPath();mmx.arc(vp[0],vp[1],2.6,0,7);mmx.fill();
mmx.font="600 10px Sora,sans-serif";mmx.textAlign="center";mmx.textBaseline="middle";[["N",0],["O",90],["S",180],["W",270]].forEach(([n,z])=>{const r=(HR+R)/2;mmx.fillStyle=n=="N"?"#ffd98a":"rgba(200,210,235,.85)";mmx.fillText(n,c+r*Math.sin(z*D),c-r*Math.cos(z*D))})}
mm.addEventListener("pointerdown",e=>{e.stopPropagation();closePanels();const r=mm.getBoundingClientRect(),c=r.width/2,HR=(c-2)*.84,x=e.clientX-r.left-c,y=e.clientY-r.top-c;
st.az=(Math.atan2(x,-y)/D+360)%360;st.alt=Math.max(-10,Math.min(89.5,90-Math.hypot(x,y)/HR*90));vel=[0,0];if(st.sel)st.track=false});

/* ---------- Panels & Menü ---------- */
const $=id=>document.getElementById(id);
const panels=[...document.querySelectorAll(".panel")];
const panelButtons=[...document.querySelectorAll("button[data-p]")];
/* Hauptfenster hängen an einem Knopf der Leisten. Unterseiten haben ein Zuhause,
   merken sich aber, aus welchem Fenster sie geöffnet wurden, damit „Zurück“ dorthin führt. */
const PANEL_ROOTS=new Set(["p-search","p-time","p-loc","p-events","p-layers","p-menu","p-settings"]);
const PANEL_HOME={"p-hl":"p-layers","p-legend":"p-layers","p-design":"p-layers","p-tonight":"p-menu","p-wissen":"p-menu","p-lernen":"p-menu","p-planeten":"p-menu","p-about":"p-settings","p-keys":"p-settings"};
const PANEL_SHORT={"p-layers":"Ansicht","p-menu":"Entdecken","p-settings":"Einstellungen","p-time":"Zeit","p-loc":"Ort","p-events":"Ereignisse","p-wissen":"Weltraumwissen","p-legend":"Legende","p-hl":"Hervorheben"};
const panelParent={...PANEL_HOME};
let lastPanelTrigger=null;
for(const panel of panels){
 const title=panel.querySelector("h2");if(!title)continue;
 if(!title.id)title.id=panel.id+"-title";
 title.tabIndex=-1;
 panel.setAttribute("role","region");
 panel.setAttribute("aria-labelledby",title.id);
 const head=document.createElement("div"),group=document.createElement("div"),close=document.createElement("button");
 head.className="ui-panel-head";group.className="ui-panel-label";close.className="ui-close";close.type="button";close.setAttribute("aria-label",title.textContent+" schließen");
 close.innerHTML='<svg class="ic" aria-hidden="true"><use href="#i-x"/></svg>';
 const back=panel.querySelector(".back");
 panel.prepend(head);head.append(group,close);
 if(back)group.append(back);
 group.append(title);
 close.onclick=()=>closePanels(true);
}
// Blätter auf dem Handy: am Kopf nach unten wischen schließt das Fenster
for(const panel of panels){const head=panel.querySelector(".ui-panel-head");if(!head)continue;let sw=null;
 head.addEventListener("pointerdown",e=>{if(panel.dataset.anchor==="top"||!matchMedia("(max-width:820px)").matches||e.target.closest("button,a,input,select"))return;sw={id:e.pointerId,y:e.clientY,dy:0};head.setPointerCapture?.(e.pointerId)});
 head.addEventListener("pointermove",e=>{if(!sw||e.pointerId!==sw.id)return;sw.dy=Math.max(0,e.clientY-sw.y);panel.style.transition="none";panel.style.transform=`translateY(${sw.dy}px)`});
 // Weit genug gezogen: aus der gezogenen Lage heraus ausblenden; sonst weich zurückfedern
 const end=e=>{if(!sw||e.pointerId!==sw.id)return;const d=sw.dy;sw=null;
  if(d>70){panel.style.transition="";panel.style.transform="translateY("+d+"px)";closePanels(true);setTimeout(()=>{if(panel.hidden)panel.style.transform=""},360);return}
  panel.style.transition="transform .32s cubic-bezier(.16,1,.3,1)";panel.style.transform="";setTimeout(()=>{if(!sw)panel.style.transition=""},340)};
 head.addEventListener("pointerup",end);head.addEventListener("pointercancel",end);
}
function panelRoot(id){const seen=new Set();while(!PANEL_ROOTS.has(id)&&panelParent[id]&&!seen.has(id)){seen.add(id);id=panelParent[id]}return id}
function syncPanelBack(id){
 const back=$(id)?.querySelector(".ui-panel-head .back"),parent=panelParent[id];
 if(!back||!parent)return;
 back.dataset.go=parent;
 back.textContent="‹ "+(PANEL_SHORT[parent]||$(parent)?.querySelector("h2")?.textContent||"Zurück");
}
function scrollPanelTo(p,el){
 if(!p||!el)return;
 const head=p.querySelector(".ui-panel-head");
 p.scrollTop+=el.getBoundingClientRect().top-p.getBoundingClientRect().top-(head?head.offsetHeight:0)-8;
 el.querySelector("h3[tabindex],h2")?.focus({preventScroll:true});
}
function closePanels(restore=false){
 if(!panels.some(p=>!p.hidden))return;
 panels.forEach(p=>p.hidden=true);document.body.classList.remove("ui-panel-open");
 for(const b of panelButtons){b.classList.remove("on");b.setAttribute("aria-expanded","false")}
 if(restore&&lastPanelTrigger&&!lastPanelTrigger.closest("[hidden]"))lastPanelTrigger.focus({preventScroll:true});
}
// Während eines animierten Szenenwechsels gilt schon dessen Ziel, damit sich Fenster passend zur neuen Szene öffnen.
function currentMenuScope(){const flight=diveSt||ascSt;if(flight?.kind)return flight.kind==="solar"?"solar":"sky";return st.sel===SUN&&sysMode()?"solar":"sky"}
function syncMenuContext(){
 const scope=currentMenuScope(),solar=scope==="solar";
 for(const el of document.querySelectorAll("#p-layers [data-view-scope]"))el.hidden=el.dataset.viewScope!==scope;
 $("viewContext").textContent=solar?"Sonnensystem: Bahnen, Kamera, Gürtel und Designs.":"Sternenhimmel: Darstellung und Einblendungen.";
 for(const label of document.querySelectorAll("[data-context-switch-title]"))label.textContent=solar?"Zum Sternenhimmel":"Zum Sonnensystem";
}
document.addEventListener("click",e=>{
 const switcher=e.target.closest("[data-context-switch]");
 if(switcher){
  const id=switcher.dataset.contextSwitch,next=currentMenuScope()==="solar"?$("skyBack"):$("home");
  next.click();openPanel(id);
  // Der animierte Flug ins Sonnensystem wählt im ersten Bild die Sonne aus und schließt dabei alle Fenster;
  // danach das gewählte Fenster für die neue Szene wieder öffnen.
  const reopen=()=>{const flight=diveSt||ascSt;if(flight&&!flight.image){requestAnimationFrame(reopen);return}if($(id).hidden)openPanel(id)};
  requestAnimationFrame(reopen);return;
 }
 const light=e.target.closest("[data-open-light]");
 if(light){openPanel("p-wissen",light);const details=$("wissenLicht");details.open=true;details.querySelector("summary").focus();return}
 const earth=e.target.closest("[data-earth-history]");
 if(earth){openEarthHistory(earth);return}
});
function openPanel(id,trigger){
 const p=$(id);if(!p)return;
 const from=trigger?.closest?.(".panel");
 if(!PANEL_ROOTS.has(id)&&!trigger?.classList.contains("back"))panelParent[id]=from&&from.id!==id?from.id:PANEL_HOME[id];
 syncPanelBack(id);
 const root=panelRoot(id);
 const wasOpen=panels.some(v=>!v.hidden);
 if(trigger&&trigger.matches("[data-p]")&&!from)lastPanelTrigger=trigger;
 else if(!wasOpen||root==="p-search")lastPanelTrigger=panelButtons.find(b=>b.dataset.p===root&&!b.closest(".panel"))||null;
 closePanels();syncMenuContext();p.hidden=false;p.scrollTop=0;document.body.classList.add("ui-panel-open");
 // Suche und Einstellungen öffnen sich unter ihren Knöpfen oben, alle anderen Fenster als Seitenleiste bzw. Bodenblatt
 p.dataset.anchor=root==="p-search"||root==="p-settings"?"top":"side";
 for(const b of panelButtons){const active=b.dataset.p===id;b.classList.toggle("on",b.dataset.p===root||active);b.setAttribute("aria-expanded",String(active))}
 if(id==="p-planeten")planetAtlas();
 if(id==="p-design")designUI();
 if(id==="p-time"){syncDt();setTT(st.simT-Date.now());evRenderMini()}
 if(id==="p-loc")drawDN();
 if(id==="p-events"){evShownYear=null;evRender()}
 if(id==="p-tonight")renderTonight();
 const section=trigger?.dataset.section?$(trigger.dataset.section):null;
 if(id==="p-search"){renderQ();if(!matchMedia("(pointer: coarse)").matches)q.focus()}
 else if(section&&p.contains(section))scrollPanelTo(p,section);
 else p.querySelector("h2")?.focus({preventScroll:true});
}
for(const b of panelButtons)b.onclick=()=>{
 const p=$(b.dataset.p);
 if(p.hidden)openPanel(b.dataset.p,b);
 else if(b.dataset.section)scrollPanelTo(p,$(b.dataset.section));
 else closePanels(true);
};
document.addEventListener("click",e=>{const g=e.target.closest("[data-go]");if(g)openPanel(g.dataset.go,g)});
addEventListener("keydown",e=>{
 if(e.key==="Escape"&&isEarthHistoryOpen()){e.preventDefault();e.stopImmediatePropagation();closeEarthHistory();return}
 if(e.key==="Escape"&&panels.some(p=>!p.hidden)){e.preventDefault();e.stopImmediatePropagation();closePanels(true)}
 else if(e.key==="/"&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!(e.target.closest?.("input,textarea,select,[contenteditable=true]"))&&mainCameraActive()){e.preventDefault();openPanel("p-search",$("searchBtn"))}
},true);
const KIND={star:"Stern",bh:"Schwarzes Loch",qso:"Quasar",sun:"Stern"};
const q=$("q"),qres=$("qres");let qcat="all";
const NORM=t=>String(t||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/ß/g,"ss").replace(/[^a-z0-9*+\- ]/g," ").replace(/\s+/g," ").trim();
const EN={Sonne:["Sun","Sol"],Merkur:["Mercury"],Erde:["Earth","Terra"],Mond:["Moon","Luna"],Neptun:["Neptune"],Saturn:[],Jupiter:[],Mars:[],Venus:[],Uranus:[]};
const catalogKey=t=>/^(?:[a-z]{1,8}[ -]*\d+|[0-9][a-z][ -]*\d+)(?:[ -]*[a-z])?\*?$/.test(t)?t.replace(/[ -]/g,""):"";
function qScore(qn,keys){const qid=catalogKey(qn);let best=0;for(const k of keys){const kn=NORM(k);if(!kn)continue;let sc=0;if(kn===qn)sc=100;else if(kn.startsWith(qn))sc=85;else if((" "+kn).includes(" "+qn))sc=70;else if(kn.includes(qn))sc=55;else if(qn.length>=3){let p=0;for(const ch of kn)if(ch===qn[p])p++;if(p===qn.length)sc=22}if(qid&&sc<94){const kid=catalogKey(kn);if(kid===qid)sc=94;else if(kid===qid+"*")sc=Math.max(sc,75)}if(sc>best)best=sc}return best}
function searchItems(){const it=[];
for(const o of OBJ)it.push({cat:o.t=="sun"?"star":o.t,name:o.name,keys:[o.name,...(o.alias||[]),...(EN[o.name]||[]),o.con||""],sub:(o.t=="sun"?"Unser Stern":KIND[o.t]+(o.con?" · "+o.con:""))+(o.dist?" · "+fly(o.dist):""),col:col(o),pri:o.t=="star"?-(o.mag??9):5,sys:hasConfirmedPlanet(o),act:()=>select(o)});
for(const sn in SYS){const own=sn=="Sonne"?SUN:byName[sn];if(!own)continue;SYS[sn].b.forEach((b,i)=>it.push({cat:b[6]==="d"?"dwarf":"planet",name:b[0],keys:[b[0],...(sn=="Sonne"?EN[b[0]]||[]:[])],sub:`${KL[b[6]]} · ${sn=="Sonne"?"Sonnensystem":sn}`,col:b[7],pri:sn=="Sonne"?6:2,act:()=>{select(own,false);setTimeout(()=>selBody(i),80)}}))}
for(const o of SKY_BODIES)it.push({cat:"planet",name:o.name+" am Himmel",keys:[o.name+" am Himmel",o.name],sub:"Aktuelle Himmelsposition",col:o.color,pri:3,act:()=>{updateSkyBodies();select(o)}});
if(CONSD){const seen=new Set();for(const c of CONSD.c){if(seen.has(c.id))continue;seen.add(c.id);it.push({cat:"con",name:c.n,keys:[c.n,c.la,c.id],sub:`Sternbild · ${c.la}`,col:"#ffd98a",pri:4,act:()=>openCon(c.id)})}}
return it}
function renderQ(){const qn=NORM(q.value);let it=searchItems().filter(x=>qcat=="all"||x.cat==qcat||(qcat=="sys"&&x.sys));let l;
if(!qn){l=qcat=="all"?it.filter(x=>x.cat=="bh"||x.cat=="qso"||(x.cat=="star"&&x.pri>-1.3)):it;l.sort((a,b)=>b.pri-a.pri)}
else{l=it.map(x=>[qScore(qn,x.keys),x]).filter(z=>z[0]>0).sort((a,b)=>b[0]-a[0]||b[1].pri-a[1].pri).map(z=>z[1])}
$("qcount").textContent=qn?(l.length?`${l.length} Treffer`:"Nichts gefunden – andere Schreibweise oder Kategorie probieren."):"";
qres.replaceChildren(...l.slice(0,50).map(x=>{const b=document.createElement("button"),n=document.createElement("span"),d=document.createElement("span"),m=document.createElement("small");
d.className="dot";d.style.background=x.col;n.append(d,x.name);m.textContent=x.sub;b.append(n,m);b.onclick=x.act;return b}))}
$("qcats").innerHTML=[["all","Alle"],["star","Sterne"],["planet","Planeten & Monde"],["dwarf","Zwergplaneten"],["con","Sternbilder"],["bh","Schwarze Löcher"],["qso","Quasare"],["sys","Mit Planeten"]].map(c=>`<button class="chip${c[0]=="all"?" on":""}" data-c="${c[0]}">${c[1]}</button>`).join("");
$("qcats").onclick=e=>{const b=e.target.closest("[data-c]");if(!b)return;qcat=b.dataset.c;document.querySelectorAll("#qcats .chip").forEach(x=>x.classList.toggle("on",x==b));renderQ()};
// Die Trefferliste entsteht erst beim Öffnen der Suche (openPanel), nicht schon beim Start
q.oninput=renderQ;q.addEventListener("keydown",e=>{if(e.key==="Enter"){const b=qres.querySelector("button");if(b){e.preventDefault();b.click()}}});
const lay=$("layers");
const viewLayerGroups={
 objects:[["star","Sterne"],["planets","Planeten & Mond"],["bh","Schwarze Löcher","Atlasmarkierungen"],["qso","Quasare","Atlasmarkierungen"],["mw","Milchstraße"]],
 constellations:[["lines","Sternbildlinien"],["cnames","Sternbildnamen"],["bounds","Sternbildgrenzen"],["edges","Linienabstände","In Lichtjahren"]],
 orientation:[["labels","Objektbeschriftungen"],["grid","Himmelsgradnetz","Rektaszension und Deklination"],["hgrid","Horizontgradnetz","Höhe und Himmelsrichtung"],["ground","Horizont & Boden"]]
};
for(const [group,entries] of Object.entries(viewLayerGroups)){
 const list=lay.querySelector('[data-layer-group="'+group+'"]');
 for(const [key,label,description] of entries){
  const button=document.createElement("button"),title=document.createElement("span"),sw=document.createElement("i");
  button.type="button";button.className="viewToggle";button.dataset.l=key;
  title.textContent=label;
  if(description){const small=document.createElement("small");small.textContent=description;title.append(small)}
  sw.className="viewSwitch";sw.setAttribute("aria-hidden","true");button.append(title,sw);list.append(button);
  syncLayer(key,st.lay[key]);
 }
}
lay.onclick=e=>{
 const b=e.target.closest("[data-l]");if(!b)return;
 const k=b.dataset.l;syncLayer(k,!st.lay[k]);
 if((k==="bh"||k==="qso")&&st.lay[k]&&st.real)setReal(false);
};
try{st.lay.art=localStorage.getItem("sky-art")==="1"?1:0}catch(e){}
$("conArtMenu").onclick=()=>{st.lay.art=st.lay.art?0:1;artSync()};artSync();
function syncLayer(k,on){
 st.lay[k]=on?1:0;const b=lay.querySelector('[data-l="'+k+'"]');
 if(b){b.classList.toggle("on",!!on);b.setAttribute("aria-pressed",String(!!on))}
}
function setReal(v){
 st.real=v;for(const [id,on] of [["realMode",v],["atlasMode",!v]]){const b=$(id);b.classList.toggle("on",on);b.setAttribute("aria-pressed",String(on))}
 $("viewPollution").hidden=!v;
 $("viewModeHelp").textContent=v?"Zeigt näherungsweise, was du von deinem Ort aus sehen kannst.":"Zeigt auch Objekte, die du mit bloßem Auge nicht sehen kannst.";
 if(v){syncLayer("ground",true);if(st.sel&&(st.sel.t==="bh"||st.sel.t==="qso"))deselect()}
}
$("realMode").onclick=()=>setReal(true);$("atlasMode").onclick=()=>setReal(false);
$("pollution").oninput=e=>{
 st.pollution=+e.target.value;
 const text=["Dunkler Landhimmel","Stadt","Helle Stadt","Innenstadt"][st.pollution];
 $("pollLabel").textContent=text;e.target.setAttribute("aria-valuetext",text);
 $("lightLimit").textContent="In einer dunklen Nacht blendet das Modell hier Sterne schwächer als etwa "+(["6,5","5","4","3"][st.pollution])+" mag aus.";
};
const mmTog=$("mmTog");const mmUpd=()=>mmTog.setAttribute("aria-checked",mmOn?"true":"false");mmUpd();
mmTog.onclick=()=>{mmOn=!mmOn;mmUpd();try{localStorage.setItem("sky-mm",mmOn?"1":"0")}catch(e){}};
/* Hervorheben-Menü */
const hlChips=$("hlChips"),hlCon=$("hlCon"),hlChip=$("hlChip");
hlChips.innerHTML=`<button class="chip" data-h="">Alle</button>`+Object.entries(HL).filter(e=>e[0]!="con").map(([k,v])=>`<button class="chip" data-h="${k}">${v[0]}</button>`).join("");
const CONS=[...new Set(OBJ.filter(o=>o.con).map(o=>o.con.replace(/ \(.*\)/,"")))].sort((a,b)=>a.localeCompare(b,"de"));
function fillCons(){const L=CONSD?[...new Set(CONSD.c.map(c=>c.n))]:CONS;L.sort((a,b)=>a.localeCompare(b,"de"));const v=hlCon.value;hlCon.innerHTML=`<option value="">Sternbild wählen …</option>`+L.map(c=>`<option>${esc(c)}</option>`).join("");hlCon.value=v}fillCons();
function setHL(k,con){st.hl=k||null;st.hlCon=con||"";hlChips.querySelectorAll(".chip").forEach(x=>x.classList.toggle("on",x.dataset.h===(st.hl&&st.hl!="con"?st.hl:"")));
if(st.hl!="con")hlCon.value="";const label=st.hl?(st.hl=="con"?"Sternbild "+st.hlCon:HL[st.hl][0]):"";hlChip.hidden=!st.hl;hlChip.textContent=label?label+"  ×":"";$("mhl").textContent=label||"Nur bestimmte Objekte zeigen";
if(st.hl&&!st.sel){st.tfov=Math.max(st.fov,95);setup();const m=OBJ.filter(o=>HL[st.hl][1](o)).map(o=>ap(A,o.v)),up=m.filter(e=>e[2]>.05),use=up.length?up:m;
let v=[0,0,0];use.forEach(e=>{v[0]+=e[0];v[1]+=e[1];v[2]+=e[2]});const n=Math.hypot(...v);if(n>1e-6){st.goto=[(Math.atan2(v[0],v[1])/D+360)%360,Math.max(up.length?5:-30,Math.min(70,Math.asin(v[2]/n)/D))]}
if(st.hl=="con"&&CONSD){const cc=CONSD.c.find(z=>z.n===st.hlCon);if(cc){const e=ap(A,cc.pv);st.goto=[(Math.atan2(e[0],e[1])/D+360)%360,Math.max(-30,Math.min(70,Math.asin(e[2])/D))];if(e[2]<.05){st.lay.ground=0;const g=document.querySelector('[data-l="ground"]');if(g)g.classList.remove("on")}}}
hlChip.textContent=st.hl=="con"?`${label}  ×`:`${label} · ${up.length}/${m.length} sichtbar  ×`;hlChip.title=`${up.length} von ${m.length} stehen gerade über dem Horizont`;if(!up.length)st.lay.ground=0,document.querySelector('[data-l="ground"]').classList.remove("on")}}
hlChips.onclick=e=>{const b=e.target.closest("[data-h]");if(b)setHL(b.dataset.h)};
hlCon.onchange=()=>{if(hlCon.value)setHL("con",hlCon.value);else setHL(null)};
hlChip.onclick=()=>setHL(null);setHL(null);
/* Zeit */
const TMIN=Date.UTC(1800,0,1),TMAX=Date.UTC(2050,11,31,23,59,59);
function setSim(t,speed=1,live=false){st.simT=Math.max(TMIN,Math.min(TMAX,t));st.speed=speed;st.live=live;timeWall=Date.now();}
let timeWall=Date.now();
function advanceClock(){const now=Date.now(),d=Math.max(0,now-timeWall);timeWall=now;if(st.live){st.simT=now;return}const t=st.simT+d*st.speed;st.simT=Math.max(TMIN,Math.min(TMAX,t));if(t!==st.simT){st.speed=0;syncSpeeds()}}
const POS_SPEEDS=[[1,"1 Sek./s"],[60,"1 Min./s"],[600,"10 Min./s"],[3600,"1 Std./s"],[86400,"1 Tag/s"],[604800,"1 Woche/s"],[2629800,"1 Monat/s"],[31557600,"1 Jahr/s"],[315576000,"10 Jahre/s"]];
const SIM_STEPS=[...POS_SPEEDS.map(([n])=>-n).reverse(),0,...POS_SPEEDS.map(([n])=>n)];
const SPEED_LABELS=new Map(POS_SPEEDS);
const formatSimSpeed=n=>n===0?"Pausiert":(n<0?"Rückwärts · ":"")+(SPEED_LABELS.get(Math.abs(n))||nf(Math.abs(n))+"×");
// Zeitraffer: Richtung und Tempo getrennt, alle Stufen vorwärts wie rückwärts erreichbar
const SPEED_CHIPS=[[0,"Pause"],[1,"1×"],...POS_SPEEDS.slice(1)];
const spd=$("speeds");let timeDir=1;
for(const [v,label] of SPEED_CHIPS){const b=document.createElement("button");b.type="button";b.className="chip";b.dataset.s=v;b.textContent=label;spd.append(b)}
function syncSpeeds(){
 if(!st.live&&st.speed)timeDir=st.speed<0?-1:1;
 for(const [id,on] of [["dirFwd",timeDir>0],["dirBack",timeDir<0]]){const b=$(id);b.classList.toggle("on",on);b.setAttribute("aria-checked",String(on))}
 spd.querySelectorAll(".chip").forEach(x=>{const v=+x.dataset.s,on=!st.live&&(v===0?st.speed===0:st.speed===v*timeDir);x.classList.toggle("on",on);x.setAttribute("aria-pressed",String(on))});
 $("liveBtn").classList.toggle("on",st.live);$("liveBtn").setAttribute("aria-pressed",String(st.live));
 const ts=$("timeState");if(ts)ts.textContent=st.live?"Live – läuft mit der Uhr":formatSimSpeed(st.speed);
 // Zeitleiste im Dock sofort mitziehen (nach dem Laden, wenn sie existiert)
 requestAnimationFrame(()=>{uiTimeKey="";syncTimeDock()});
}
function pickSimSpeed(value){
 if(value==="now")setSim(Date.now(),1,true);
 else{const v=+value;if(v===0||SIM_STEPS.includes(v))setSim(st.simT,v,false)}
 syncSpeeds();syncDt();setTT(st.simT-Date.now());
}
spd.onclick=e=>{const b=e.target.closest("[data-s]");if(b){const v=+b.dataset.s;pickSimSpeed(String(v*timeDir||0))}};
$("dirFwd").onclick=()=>{timeDir=1;if(!st.live&&st.speed<0)pickSimSpeed(String(-st.speed));else syncSpeeds()};
$("dirBack").onclick=()=>{timeDir=-1;if(st.live)pickSimSpeed("-1");else if(st.speed>0)pickSimSpeed(String(-st.speed));else syncSpeeds()};
// Springen: einen Schritt vor oder zurück, Monate und Jahre nach dem Kalender
const STEP_UNITS=[["h","Std.","Stunde"],["d","Tag","Tag"],["w","Woche","Woche"],["m","Monat","Monat"],["y","Jahr","Jahr"]];let stepUnit="d";
$("stepUnits").innerHTML=STEP_UNITS.map(([k,l,full])=>`<button type="button" role="radio" data-u="${k}" aria-checked="false" aria-label="${full}">${l}</button>`).join("");
function syncStepUnits(){for(const b of $("stepUnits").children){const on=b.dataset.u===stepUnit;b.classList.toggle("on",on);b.setAttribute("aria-checked",String(on))}const n=STEP_UNITS.find(u=>u[0]===stepUnit)[2];$("stepBack").setAttribute("aria-label","Eine"+(stepUnit==="h"||stepUnit==="w"?"":"n")+" "+n+" zurück");$("stepFwd").setAttribute("aria-label","Eine"+(stepUnit==="h"||stepUnit==="w"?"":"n")+" "+n+" vor")}
$("stepUnits").onclick=e=>{const b=e.target.closest("[data-u]");if(!b)return;stepUnit=b.dataset.u;syncStepUnits()};
function stepTime(dir){const d=new Date(st.simT);if(stepUnit==="h")d.setTime(d.getTime()+dir*36e5);else if(stepUnit==="d")d.setDate(d.getDate()+dir);else if(stepUnit==="w")d.setDate(d.getDate()+7*dir);else if(stepUnit==="m")d.setMonth(d.getMonth()+dir);else d.setFullYear(d.getFullYear()+dir);setSim(d.getTime(),st.live?0:st.speed,false);syncSpeeds();syncDt();setTT(st.simT-Date.now())}
$("stepBack").onclick=()=>stepTime(-1);$("stepFwd").onclick=()=>stepTime(1);syncStepUnits();
syncSpeeds();
const dt=$("dt");
function syncDt(){const d=new Date(st.simT-new Date(st.simT).getTimezoneOffset()*6e4);dt.value=d.toISOString().slice(0,16)}
dt.onchange=()=>{const t=new Date(dt.value).getTime();if(!isNaN(t)){setSim(t,0);syncSpeeds();syncDt();setTT(st.simT-Date.now())}};
let HALF=365.25*864e5;const tt=$("tt"),ttl=$("ttl"),offOf=v=>Math.sign(v)*(Math.abs(v)/100)**3*HALF;
const SPANS=[["Tag","1 Tag",864e5],["Jahr","1 Jahr",365.25*864e5],["25J","25 Jahre",25*365.25*864e5]];
$("spans").innerHTML=SPANS.map((x,i)=>`<button class="chip${i==1?" on":""}" data-sp="${i}">± ${x[1]}</button>`).join("");
$("spans").onclick=e=>{const b=e.target.closest("[data-sp]");if(!b)return;const x=SPANS[+b.dataset.sp];HALF=x[2];$("spL").textContent="− "+x[1];$("spR").textContent="+ "+x[1];$("spans").querySelectorAll(".chip").forEach(c=>c.classList.toggle("on",c==b));setTT(st.simT-Date.now())};
const dnc=$("dn"),dnx=dnc.getContext("2d");
function drawDN(){if($("p-loc").hidden)return;const w=dnc.clientWidth;if(!w)return;const dp=Math.min(devicePixelRatio||1,2),W2=Math.min(720,Math.round(w*dp)),H2=W2>>1;if(dnc.width!==W2){dnc.width=W2;dnc.height=H2}
const T=TEX.Erde;if(!T)loadTex("Erde");const img=dnx.createImageData(W2,H2),px=img.data,ss=subsolar(st.simT),sd=Math.sin(ss[0]*D),cd=Math.cos(ss[0]*D);
for(let y=0;y<H2;y++){const la=(.5-(y+.5)/H2)*Math.PI,sl=Math.sin(la),cl=Math.cos(la),tv=T?Math.min(T.h-1,(y/H2*T.h)|0):0;for(let x=0;x<W2;x++){const lam=(x+.5)/W2*2*Math.PI-Math.PI,cz=sl*sd+cl*cd*Math.cos(lam-ss[1]*D),f=Math.min(1,Math.max(0,(cz+.1)/.2)),o=(y*W2+x)*4;
let r=30,g=70,b=130;if(T){const ti=(tv*T.w+Math.min(T.w-1,(x/W2*T.w)|0))*3;r=T.d[ti];g=T.d[ti+1];b=T.d[ti+2]}const k=.22+.78*f;px[o]=r*k;px[o+1]=g*k;px[o+2]=b*k+(1-f)*18;px[o+3]=255}}
dnx.putImageData(img,0,0);const sx=(ss[1]+180)/360*W2,sy=(90-ss[0])/180*H2;dnx.fillStyle="#ffd98a";dnx.beginPath();dnx.arc(sx,sy,6*dp,0,7);dnx.fill();dnx.strokeStyle="rgba(255,217,138,.6)";dnx.lineWidth=2*dp;dnx.beginPath();dnx.arc(sx,sy,10*dp,0,7);dnx.stroke();
const ox=(st.lon+180)/360*W2,oy=(90-st.lat)/180*H2;dnx.fillStyle="#5fe0ff";dnx.beginPath();dnx.arc(ox,oy,4.5*dp,0,7);dnx.fill();dnx.strokeStyle="#03121a";dnx.lineWidth=1.5*dp;dnx.stroke();
dnx.font=`${12*dp}px Inter,sans-serif`;dnx.fillStyle="#fff";dnx.textBaseline="middle";dnx.textAlign=ox>W2*.75?"right":"left";dnx.fillText(locName,ox+(ox>W2*.75?-9:9)*dp,oy);dnx.textAlign="left"}
const fOff=ms=>{const a=Math.abs(ms);if(a<6e4)return"jetzt";if(a>=365.25*864e5*2)return(ms<0?"− ":"+ ")+nf(a/(365.25*864e5),a>365.25*864e5*20?0:1)+" Jahre";const d=Math.floor(a/864e5),h=Math.floor(a%864e5/36e5),m=Math.floor(a%36e5/6e4);return(ms<0?"− ":"+ ")+(d?d+(d==1?" Tag ":" Tage "):"")+(d<10&&h?h+" Std. ":"")+(!d&&m?m+" Min.":"")};
function setTT(ms){if(document.activeElement!==tt)tt.value=Math.max(-100,Math.min(100,Math.sign(ms)*Math.cbrt(Math.abs(ms)/HALF)*100));ttl.textContent=fOff(ms);const d=new Date(st.simT);$("ttd").textContent=d.toLocaleDateString("de-DE",{weekday:"short",day:"numeric",month:"long",year:"numeric"})+", "+d.toLocaleTimeString("de-DE",{hour:"2-digit",minute:"2-digit"});const ts=$("timeState");if(ts)ts.textContent=st.live?"Live – läuft mit der Uhr":formatSimSpeed(st.speed);drawDN()}
tt.oninput=()=>{const o=offOf(+tt.value);setSim(Date.now()+o,0);syncSpeeds();syncDt();setTT(st.simT-Date.now())};
/* Ort */
const la=$("lat"),lo=$("lon"),placesEl=$("places");
placesEl.innerHTML=PLACES.map((p,i)=>`<button type="button" class="chip" data-place="${i}" aria-pressed="false">${esc(p[0])}</button>`).join("");
function setLoc(a,b,name,persist=true){st.lat=a;st.lon=b;la.value=a;lo.value=b;locName=name||`${nf(a,2)}°, ${nf(b,2)}°`;$("locl").textContent=locName;$("mloc").textContent=locName+" · "+(a>=0?nf(a,2)+"° N":nf(-a,2)+"° S")+", "+(b>=0?nf(b,2)+"° O":nf(-b,2)+"° W");const placeIndex=PLACES.findIndex(p=>p[1]==a&&p[2]==b);for(const c of placesEl.children){const on=+c.dataset.place===placeIndex;c.classList.toggle("on",on);c.setAttribute("aria-pressed",String(on))}if(persist)try{localStorage.setItem("sky-loc",JSON.stringify([a,b]))}catch(e){}skyBodiesAt=NaN;drawDN();if(typeof evLocChanged==="function")evLocChanged()}
let locName="";const known=PLACES.find(p=>p[1]==st.lat&&p[2]==st.lon);setLoc(st.lat,st.lon,known?known[0]:"");
placesEl.onclick=e=>{const b=e.target.closest("[data-place]");if(!b)return;const p=PLACES[+b.dataset.place];evHomeLoc=null;setLoc(p[1],p[2],p[0])};
la.onchange=lo.onchange=()=>{if(!la.value.trim()||!lo.value.trim()){la.value=st.lat;lo.value=st.lon;return}const a=+la.value,b=+lo.value;if(a>=-90&&a<=90&&b>=-180&&b<=180){evHomeLoc=null;setLoc(a,b)}else{la.value=st.lat;lo.value=st.lon}};
// Eigener Standort: nur auf Knopfdruck, auf etwa einen Kilometer gerundet, bleibt auf dem Gerät
$("geoBtn").onclick=()=>{const s=$("geoStatus");if(!navigator.geolocation){s.textContent="Dieser Browser kann den Standort nicht bestimmen.";return}s.textContent="Standort wird bestimmt …";
 navigator.geolocation.getCurrentPosition(p=>{const a=Math.round(p.coords.latitude*100)/100,b=Math.round(p.coords.longitude*100)/100;evHomeLoc=null;setLoc(a,b,"Mein Standort");s.textContent=`Übernommen: ${nf(a,2)}°, ${nf(b,2)}° (auf etwa 1 km gerundet).`},
 err=>{s.textContent=err.code===1?"Der Zugriff auf den Standort wurde nicht erlaubt. Wähle einen Ort aus der Liste oder gib Koordinaten ein.":"Der Standort ließ sich gerade nicht bestimmen."},{enableHighAccuracy:false,timeout:12000,maximumAge:6e5})};
/* Heute Nacht */
function altAt(v,t){const th=lst(t)*D,ph=st.lat*D;return Math.asin(Math.max(-1,Math.min(1,v[2]*Math.sin(ph)+Math.cos(ph)*(Math.cos(th)*v[0]+Math.sin(th)*v[1]))))/D}
function azAt(v,t){const th=lst(t)*D,ph=st.lat*D,s=Math.sin(th),c=Math.cos(th),E=-s*v[0]+c*v[1],N=-Math.sin(ph)*c*v[0]-Math.sin(ph)*s*v[1]+Math.cos(ph)*v[2];return(Math.atan2(E,N)/D+360)%360}
const DIR=["N","NO","O","SO","S","SW","W","NW"],dirOf=z=>DIR[Math.round(z/45)%8];
const TNOTE={"M31*":"Andromedagalaxie – mit bloßem Auge als Nebelfleck","3C 273":"hellster Quasar – ab etwa 20-cm-Teleskop","Mizar":"Doppelstern, daneben Alcor","Albireo":"farbiger Doppelstern im Fernglas","Algol":"wird alle 2,87 Tage dunkler","Polarstern":"zeigt genau nach Norden","Beteigeuze":"rötlicher Überriese","Wega":"Teil des Sommerdreiecks"};
function renderTonight(){const t0=Date.now(),tnI=$("tnI"),tnL=$("tnL");let s=null,e=null;
for(let m=0;m<=1440;m+=10){const t=t0+m*6e4;if(altAt(sunPos(t),t)<-12){if(s===null)s=t;e=t}else if(s!==null)break}
if(s===null){tnI.textContent="In den nächsten 24 Stunden wird es hier nicht richtig dunkel.";tnL.replaceChildren();return}
const hm=t=>new Date(t).toLocaleTimeString("de-DE",{hour:"2-digit",minute:"2-digit"});
tnI.textContent=`${s<=t0+6e5?"Jetzt dunkel":"Dunkel ab "+hm(s)} bis ${hm(e)} · ${locName}. Tippen springt zur besten Uhrzeit.`;
const mg=o=>o.mag??(o.name=="M31*"?3.4:12.9);
const res=[];for(const o of OBJ){if(!((o.t=="star"&&o.mag<1.6)||TNOTE[o.name]))continue;let ba=-90,bt=s;for(let t=s;t<=e;t+=15*6e4){const a=altAt(o.v,t);if(a>ba){ba=a;bt=t}}if(ba>20)res.push({o,ba,bt})}
res.sort((a,b)=>mg(a.o)-mg(b.o));
tnL.replaceChildren(...res.slice(0,14).map(r=>{const b=document.createElement("button"),n=document.createElement("span"),d=document.createElement("span"),m=document.createElement("small");
d.className="dot";d.style.background=col(r.o);n.append(d,r.o.name);if(TNOTE[r.o.name]){const s2=document.createElement("small");s2.className="nt";s2.textContent=TNOTE[r.o.name];n.append(document.createElement("br"),s2)}
m.textContent=`${hm(r.bt)} · ${nf(r.ba)}° · ${dirOf(azAt(r.o.v,r.bt))}`;b.append(n,m);b.onclick=()=>{setSim(r.bt,0);syncSpeeds();setTT(r.bt-Date.now());select(r.o)};return b}))}
/* Größenvergleich */
const SIZES=[["Erde",6371,"#5fa8ff","p"],["Neptun",24622,"#5b7cff","p"],["Jupiter",69911,"#d8b48a","p"],["Proxima Centauri",107000,"#ffae72","s"],["Sonne",696000,"#fff1d6","s"],["Sirius",1.19e6,"#d4ddff","s"],["Wega",1.64e6,"#d4ddff","s"],["Sagittarius A*",12.7e6,"#000","h"],["Arktur",17.7e6,"#ffcf96","s"],["Aldebaran",31.3e6,"#ffcf96","s"],["Rigel",51.5e6,"#aec3ff","s"],["Deneb",141e6,"#d4ddff","s"],["Antares",473e6,"#ffae72","s"],["Beteigeuze",529e6,"#ffae72","s"],["VY Canis Majoris",988e6,"#ffae72","s"],["M87*",1.92e10,"#000","h"],["TON 618",1.2e11,"#000","h"]];
// Größen aus denselben Daten wie die Objektkarten: Ereignishorizont aus der Masse, Sternradius aus dem Sternkatalog
for(const row of SIZES){const o=byName[row[0]];if(row[3]==="h"&&o?.mass)row[1]=RS_KM*o.mass;else if(row[3]==="s"&&o?.rad)row[1]=o.rad*696000}
const SZN={"Erde":"Unser Planet.","Neptun":"Knapp 4× so breit wie die Erde.","Jupiter":"Größter Planet: 11× so breit wie die Erde.","Proxima Centauri":"Roter Zwerg, nur rund 1,5× so breit wie Jupiter.","Sonne":"109× so breit wie die Erde.","Sirius":"Hellster Stern am Nachthimmel.","Wega":"Rotiert so schnell, dass sie am Äquator abgeplattet ist.","Sagittarius A*":"Ereignishorizont des Schwarzen Lochs im Zentrum der Milchstraße – kleiner als die Merkurbahn.","Arktur":"Roter Riese, hellster Stern des Nordhimmels.","Aldebaran":"Das rote »Auge« des Stiers.","Rigel":"Blauer Überriese im Orion.","Deneb":"Einer der leuchtkräftigsten Sterne, die wir mit bloßem Auge sehen.","Antares":"An Stelle der Sonne reichte er bis zwischen Mars- und Jupiterbahn.","Beteigeuze":"An Stelle der Sonne reichte sie über die Marsbahn hinaus.","VY Canis Majoris":"Einer der größten bekannten Sterne – reichte bis über die Jupiterbahn.","M87*":"Ereignishorizont größer als die Neptunbahn.","TON 618":"Eines der größten bekannten Schwarzen Löcher: Ereignishorizont rund 1.600 AE breit."};
const szEl=$("size"),szc=$("szc"),szx=szc.getContext("2d"),szr=$("szr"),szt=$("szt");let szCur=0,szTgt=0,szDrag=null,szVel=0,szLast=-1;
szr.max=SIZES.length-1;
const SZX=(()=>{const xs=[0];for(let k=1;k<SIZES.length;k++)xs.push(xs[k-1]+SIZES[k-1][1]+SIZES[k][1]*1.12);return xs})();
function drawSize(t){const r=szc.getBoundingClientRect(),dp=Math.min(devicePixelRatio||1,2),w=r.width,h=r.height;if(!w)return;
if(szc.width!==Math.round(w*dp)||szc.height!==Math.round(h*dp)){szc.width=Math.round(w*dp);szc.height=Math.round(h*dp)}szx.setTransform(dp,0,0,dp,0,0);
if(!szDrag)szCur+=(szTgt-szCur)*ek(.09);
const n=SIZES.length,i0=Math.max(0,Math.min(n-1,Math.floor(szCur))),i1=Math.min(n-1,i0+1),f=Math.max(0,Math.min(1,szCur-i0));
const rad=Math.exp(Math.log(SIZES[i0][1])*(1-f)+Math.log(SIZES[i1][1])*f),camx=SZX[i0]*(1-f)+SZX[i1]*f,s=Math.min(h*.3,w*.22)/rad,base=h*.8;
szx.clearRect(0,0,w,h);szx.strokeStyle="rgba(130,160,210,.3)";szx.lineWidth=1;szx.beginPath();szx.moveTo(0,base+.5);szx.lineTo(w,base+.5);szx.stroke();
szx.textAlign="center";szx.textBaseline="top";
for(let k=0;k<n;k++){const[nm,km,c,ty]=SIZES[k],R=km*s,X=w/2+(SZX[k]-camx)*s;if(X+R<-10||X-R>w+10)continue;const Y=base-R;
if(R<.7){szx.fillStyle=c=="#000"?"#ff8a4c":c;szx.fillRect(X-.7,base-1.4,1.4,1.4);continue}
if(R>w*30){szx.fillStyle=ty=="h"?"#000":c;szx.fillRect(X-R,0,w,base);if(ty=="h"){szx.fillStyle="rgba(255,170,90,.8)";szx.fillRect(Math.max(0,X-R),0,3,base)}continue}
if(ty=="h"){const g=szx.createRadialGradient(X,Y,R*.9,X,Y,R*1.6);g.addColorStop(0,"rgba(255,150,70,.5)");g.addColorStop(1,"rgba(255,150,70,0)");szx.fillStyle=g;szx.beginPath();szx.arc(X,Y,R*1.6,0,7);szx.fill();szx.fillStyle="#000";szx.beginPath();szx.arc(X,Y,R,0,7);szx.fill();szx.strokeStyle="rgba(255,215,160,.95)";szx.lineWidth=Math.max(1,R*.04);szx.stroke()}
else if(ty=="s")starBall(szx,c,X,Y,R);
else{const g=szx.createRadialGradient(X-R*.35,Y-R*.35,R*.1,X,Y,R);g.addColorStop(0,"#fff");g.addColorStop(.4,c);g.addColorStop(1,rgba(c,.6));szx.fillStyle=g;szx.beginPath();szx.arc(X,Y,R,0,7);szx.fill()}
if((R>10||k==Math.round(szCur))&&R<w*1.2){szx.font=`${k==Math.round(szCur)?"600 14px":"500 12px"} Inter,sans-serif`;szx.fillStyle="rgba(235,240,250,.9)";szx.fillText(nm,X,base+8)}}
szx.textAlign="left";szx.textBaseline="alphabetic";
const ci=Math.max(0,Math.min(n-1,Math.round(szCur)));if(document.activeElement!==szr)szr.value=szCur;
if(ci!==szLast){szLast=ci;const[nm,km]=SIZES[ci];szt.innerHTML=`<b>${esc(nm)}</b><span>Ø ${esc(fkm(km*2))} · ${esc(nf(km/6371,km<1e5?1:0))}× Erde · ${esc(nf(km/696000,km<696000?2:0))}× Sonne</span><p>${esc(SZN[nm]||"")}</p>`}}
szc.addEventListener("pointerdown",e=>{szc.setPointerCapture(e.pointerId);szDrag={x:e.clientX,c:szCur,t:performance.now()};szVel=0});
szc.addEventListener("pointermove",e=>{if(!szDrag)return;const w=szc.clientWidth,n=performance.now(),nc=Math.max(0,Math.min(SIZES.length-1,szDrag.c-(e.clientX-szDrag.x)/(w*.35)));szVel=szVel*.6+(nc-szCur)/Math.max(1,n-szDrag.t)*.4;szDrag.t=n;szCur=nc});
szc.addEventListener("pointerup",()=>{if(!szDrag)return;const fresh=performance.now()-szDrag.t<90;szTgt=Math.max(0,Math.min(SIZES.length-1,Math.round(szCur+(fresh?szVel*300:0))));szDrag=null});
szc.addEventListener("pointercancel",()=>{szDrag=null;szTgt=Math.round(szCur)});
szr.oninput=()=>{szTgt=+szr.value};
$("szPrev").onclick=()=>{szTgt=Math.max(0,Math.round(szTgt)-1)};$("szNext").onclick=()=>{szTgt=Math.min(SIZES.length-1,Math.round(szTgt)+1)};

/* Zwei Körper vergleichen */
let szMode="lad",CMPL=null;const cmpc=$("cmpc"),cmx=cmpc.getContext("2d"),cmpA=$("cmpA"),cmpB=$("cmpB");
function cmpBuild(){const m=new Map(),add=(name,km,col,ty,note)=>{if(km>0&&!m.has(name))m.set(name,{name,km,col,ty,note})};
add("Sonne",696000,"#fff1d6","s");
for(const b of SYS.Sonne.b)if(b[4])add(b[0],b[4]*6371,b[7],"p");
for(const[nm,km,c,ty]of SIZES){const o=byName[nm];add(nm,ty==="h"&&o?.mass?RS_KM*o.mass:km,c=="#000"?"#ff8a4c":c,ty,ty=="h"?"Ereignishorizont":"")}
for(const o of OBJ){if(o.t=="star"&&o.rad)add(o.name,o.rad*696000,col(o),"s");else if((o.t=="bh"||o.t=="qso")&&o.mass)add(o.name,RS_KM*o.mass,"#ff8a4c","h",o.t==="qso"?"Ereignishorizont des zentralen Schwarzen Lochs":"Ereignishorizont")}
for(const sn in SYS)for(const b of SYS[sn].b){if(!b[4])continue;const k=b[6];add(b[0],k=="s"||k=="w"?b[4]*696000:b[4]*6371,b[7],k=="s"||k=="w"?"s":"p")}
CMPL=m;$("cmpL").innerHTML=[...m.keys()].sort((a,b)=>a.localeCompare(b,"de")).map(n=>`<option value="${esc(n)}">`).join("")}
function cmpFind(v){if(!CMPL)cmpBuild();if(CMPL.has(v))return CMPL.get(v);const n=NORM(v);for(const[k,x]of CMPL)if(NORM(k)===n)return x;for(const[k,x]of CMPL)if(NORM(k).startsWith(n)&&n)return x;return null}
function drawBodyC(g,x,y,r,o){if(o.ty=="s")starBall(g,o.col,x,y,Math.max(1,r));else if(o.ty=="h"){const gl=g.createRadialGradient(x,y,r*.9,x,y,r*1.6+2);gl.addColorStop(0,"rgba(255,150,70,.5)");gl.addColorStop(1,"rgba(255,150,70,0)");g.fillStyle=gl;g.beginPath();g.arc(x,y,r*1.6+2,0,7);g.fill();g.fillStyle="#000";g.beginPath();g.arc(x,y,Math.max(1,r),0,7);g.fill();g.strokeStyle="rgba(255,215,160,.95)";g.lineWidth=Math.max(1,r*.04);g.stroke()}
else{const gr=g.createRadialGradient(x-r*.35,y-r*.35,r*.1,x,y,Math.max(1,r));gr.addColorStop(0,"#fff");gr.addColorStop(.4,o.col);gr.addColorStop(1,rgba(o.col,.6));g.fillStyle=gr;g.beginPath();g.arc(x,y,Math.max(1,r),0,7);g.fill()}}
let cmpKey="";
function drawCmp(){const r=cmpc.getBoundingClientRect(),dp=Math.min(devicePixelRatio||1,2),w=r.width,h=r.height;if(!w)return;
if(cmpc.width!==Math.round(w*dp)||cmpc.height!==Math.round(h*dp)){cmpc.width=Math.round(w*dp);cmpc.height=Math.round(h*dp);cmpKey=""}
const A=cmpFind(cmpA.value),B=cmpFind(cmpB.value),key=(A&&A.name)+"|"+(B&&B.name)+"|"+w+"|"+h;if(key===cmpKey)return;cmpKey=key;cmx.setTransform(dp,0,0,dp,0,0);cmx.clearRect(0,0,w,h);
if(!A||!B){$("cmpT").innerHTML=`<p>Bitte zwei Körper aus der Liste wählen – Planeten, Monde, Sterne, Schwarze Löcher oder Exoplaneten.</p>`;return}
const base=h*.82,big=Math.max(A.km,B.km),s=Math.min(h*.72/(2*big),w*.86/(2*(A.km+B.km)));const ra=A.km*s,rb=B.km*s,gap=Math.max(16,w*.04),tot=2*ra+2*rb+gap,x0=(w-tot)/2,xa=x0+ra,xb=x0+2*ra+gap+rb;
cmx.strokeStyle="rgba(130,160,210,.3)";cmx.beginPath();cmx.moveTo(0,base+.5);cmx.lineTo(w,base+.5);cmx.stroke();
drawBodyC(cmx,xa,base-ra,ra,A);drawBodyC(cmx,xb,base-rb,rb,B);
cmx.font="600 14px Inter,sans-serif";cmx.textAlign="center";cmx.textBaseline="top";cmx.fillStyle="rgba(235,240,250,.92)";cmx.fillText(A.name,xa,base+8);cmx.fillText(B.name,xb,base+8);
const sm=ra<rb?[xa,base-ra,ra,A]:[xb,base-rb,rb,B];if(sm[2]<3){cmx.strokeStyle="#5fe0ff";cmx.lineWidth=1.5;cmx.beginPath();cmx.arc(sm[0],sm[1],8,0,7);cmx.stroke();cmx.font="12px Inter,sans-serif";cmx.fillStyle="#9becff";cmx.fillText("hier – winzig",sm[0],sm[1]-30)}
cmx.textAlign="left";const L=A.km>=B.km?A:B,S=A.km>=B.km?B:A,q=L.km/S.km;
$("cmpT").innerHTML=`<b>${q<1.05?"Etwa gleich groß":`${A.note?.includes("zentralen")||B.note?.includes("zentralen")?`Der größere Durchmesser ist ${esc(nf(q,q<10?1:0))}× so groß`:`${esc(L.name)} ist ${esc(nf(q,q<10?1:0))}× so breit wie ${esc(S.name)}`}`}</b><span>${esc(A.name)}: Ø ${esc(fkm(A.km*2))}${A.note?" ("+esc(A.note)+")":""} · ${esc(B.name)}: Ø ${esc(fkm(B.km*2))}${B.note?" ("+esc(B.note)+")":""}</span>${q>=1.05?`<p>Bei idealisierten Kugeln beträgt das Volumenverhältnis etwa ${esc(nf(q**3,q**3<10?1:0))}:1 (${esc(L.name)} zu ${esc(S.name)}).</p>`:""}`}
cmpA.oninput=cmpB.oninput=()=>{cmpKey=""};$("cmpSw").onclick=()=>{const t=cmpA.value;cmpA.value=cmpB.value;cmpB.value=t;cmpKey=""};
$("szTabs").onclick=e=>{const b=e.target.closest("[data-m]");if(!b)return;szMode=b.dataset.m;$("szTabs").querySelectorAll(".chip").forEach(c=>c.classList.toggle("on",c==b));$("ladBox").hidden=szMode!="lad";$("cmpBox").hidden=szMode!="cmp";if(szMode=="cmp"){cmpBuild();cmpKey=""}else szLast=-1};
// Es ist immer nur eine Vollbild-Ansicht offen (die Schleife zeichnet nur eine davon)
function openSize(){closePanels();closeMap();closeGal();closeCon();szEl.hidden=false;szLast=-1;cmpKey=""}
function closeSize(){szEl.hidden=true}
$("openSize").onclick=openSize;$("closeSize").onclick=closeSize;
/* Anleitung */
const TOUR=[["Willkommen","Du startest im Sonnensystem – mit den echten Planetenpositionen von heute. Diese kurze Tour zeigt dir in einer Minute die Bedienung.",null],
["Zur Erde fliegen","Tippe einmal auf die Erde für die Nahansicht und erneut für den Sternenhimmel über deinem Ort. Am Sternenhimmel ganz herauszoomen bringt dich zurück ins Sonnensystem. Die Astrokarte mit Quasaren und Schwarzen Löchern findest du unter Entdecken.",null],
["Umsehen und zoomen","Mit einem Finger wischen dreht am Sternenhimmel den Blick. Im Sonnensystem dreht es das ganze System um die Sonne oder um den angetippten Planeten, kippen geht bis zur Drauf- oder Untersicht; mit Schwung gleitet es weiter. Zwei Finger auseinander oder das Mausrad zoomen: am Himmel genau an die Stelle, auf die du zeigst, im Sonnensystem zur Mitte.",null],
["Objekte antippen","Tippe einen Stern, ein Schwarzes Loch (Ring) oder einen Quasar (Kreuz) an: Die Ansicht fliegt hin und unten erscheint die Infokarte. Nach oben wischen zeigt alle Details.",null],
["Sternbilder","Tippe auf die Linien oder in das Feld eines Sternbilds: Es öffnet sich räumlich, und du kannst es drehen und sehen, wie weit seine Sterne wirklich entfernt sind.",null],
["Planetensysteme","Sterne mit gestricheltem Ring haben Planeten oder Begleiter. Zoome weiter hinein, um die Bahnen zu sehen – ein Tipp auf einen Planeten zeigt ihn groß mit allen Daten.",null],
["Himmel und Sonnensystem","Mit diesem Umschalter oben wechselst du jederzeit zwischen dem Sternenhimmel über deinem Ort und dem Sonnensystem. Die Leiste unten enthält die Werkzeuge für beide.","#modeSwitch"],
["Zeitleiste","Unten läuft die Zeit: ▶ startet den Zeitraffer, ◀◀ und ▶▶ ändern Tempo und Richtung. Ein Tipp auf Datum und Uhrzeit öffnet alle Zeit-Einstellungen – Springen, Zeitreise und genaues Datum.","#timeBtn"],
["Ereignisse","Finsternisse, Mondphasen, Sternschnuppen, Planetenbegegnungen und historische Momente von 1800 bis 2050. Ein Tipp springt hin – mit passender Zeit, Blickrichtung und auf Wunsch vom besten Beobachtungsort aus.","#tabEvents"],
["Ort","Hier wählst du, von wo aus du den Himmel siehst: aus der Liste, per Koordinaten oder mit deinem eigenen Standort.","#locBtn"],
["Minikarte","Zeigt von oben, wohin du gerade schaust. Antippen dreht den Blick dorthin. Ein- und ausschalten kannst du sie unter Ansicht → Orientierung.","#mm"],
["Suche","Finde jedes Objekt per Name oder Kategorie.","#searchBtn"],
["Ansicht","Zeigt die Einstellungen für das, was du gerade siehst: am Himmel Ebenen, Hervorheben und Legende, im Sonnensystem Bahnen, Gürtel und Planeten-Designs.","#tabView"],
["Entdecken","Weitere Ansichten wie Milchstraße, Astrokarte, Größenvergleich, 3D-Modelle und geführte Reisen, dazu Erklärungsmodelle, Physik-Labor, Quasar-Simulation und die Entstehung der Erde – und Beobachtungstipps und Weltraumwissen.","#tabExplore"],
["Einstellungen & Hilfe","Hinter dem Zahnrad findest du Musik, diese Anleitung, die Legende, Tastenkürzel und die Quellen.","#settingsBtn"]];
const tourEl=$("tour"),tring=$("tring"),tcard=$("tcard");let tourI=-1;
function tourShow(){const s=TOUR[tourI];$("tst").textContent=`Schritt ${tourI+1} von ${TOUR.length}`;$("tti").textContent=s[0];$("ttx").textContent=s[1];$("tnext").textContent=tourI==TOUR.length-1?"Los geht’s":"Weiter";
const el=s[2]&&document.querySelector(s[2]),ok=el&&el.getClientRects().length&&getComputedStyle(el).display!="none";tourEl.classList.toggle("noring",!ok);
if(ok){const r=el.getBoundingClientRect(),pd=6;Object.assign(tring.style,{display:"block",left:r.left-pd+"px",top:r.top-pd+"px",width:r.width+2*pd+"px",height:r.height+2*pd+"px"});
if(r.top+r.height/2>innerHeight/2){tcard.style.top="auto";tcard.style.bottom=innerHeight-r.top+18+"px"}else{tcard.style.bottom="auto";tcard.style.top=r.bottom+18+"px"}}
else{tring.style.display="none";tcard.style.top="auto";tcard.style.bottom="calc(env(safe-area-inset-bottom) + 96px)"}$("tnext").focus()}
function startTour(){closePanels();closeMap();closeSize();closeGal();closeCon();tourI=0;tourEl.hidden=false;tourShow()}
function endTour(){tourEl.hidden=true;tourI=-1;try{localStorage.setItem("sky-tour","1")}catch(e){}}
$("tnext").onclick=()=>{tourI++;if(tourI>=TOUR.length)endTour();else tourShow()};$("tskip").onclick=endTour;$("startTour").onclick=startTour;
// The tutorial remains available in the menu; no automatic overlay at startup.

/* Quelle: sternkarte/programm/07-sonne-mond-himmel.js */
/* ---------- Sonne und Mond am Himmel: echte Größe, Mondphase, Finsternisse, Durchgänge ----------
   Weit herausgezoomt bleiben Sonne und Mond gut sichtbare Symbole. Sobald ihre echte Scheibe größer ist
   oder Mond und Sonne einander nahe kommen, zeichnet die Karte beide in echter Winkelgröße. */
// Pixel pro Grad an der Stelle p (stereografische Projektion, lokal winkeltreu)
const skyPx=(p,deg)=>SC*deg*D*2/(1+Math.max(-.7,p[2]));
let skyMoonBody=null;
function skyEclipseState(){
 skyMoonBody=skyMoonBody||SKY_BODIES.find(o=>o.name==="Mond");
 const m=skyMoonBody,sunR=astSun(st.simT).r,rs=Math.asin(AST_RS/(sunR*AST_AU_KM))/D,transit=SKY_BODIES.some(o=>o.transit);
 if(!m||!m.distKm)return{dim:1,obsc:0,sep:180,rs,rm:.26,transit};
 const sep=astSep(SUN.v,m.v),rm=Math.asin(AST_RM/m.distKm)/D;
 if(sep>rs+rm)return{dim:1,obsc:0,sep,rs,rm,transit};
 const obsc=astOverlap(rs,rm,sep),total=sep<=rm-rs;
 // Helligkeit des Taghimmels: deutlich dunkler erst kurz vor der Totalität
 return{dim:total?.1:Math.max(.1,Math.pow(Math.max(0,1-obsc),.35)),obsc,sep,rs,rm,total,transit};
}
let skyEclipse={dim:1,obsc:0,sep:180,rs:.267,rm:.26,transit:false},skyTone=0;
// Farbe des Himmelsverlaufs an der Bildschirmhöhe y (wie im Hintergrund von frame)
function skyColorAt(y,x){if(SKYGL.on&&x!=null)return skyAtmoRGB(skyDirAt(x,y),skyTone);const d=skyTone,f=Math.max(0,Math.min(1,y/(H||1))),top=[3+18*d,5+48*d,14+105*d],bot=[9+80*d+(st.real?st.pollution*3:0),14+100*d,32+105*d];return top.map((v,i)=>Math.round(v+(bot[i]-v)*f))}
function drawSkySun(o,p,c,zoomK){
 // Tief am Horizont färbt der lange Weg durch die Luft die Sonne orange
 if(sunAlt<10){const k=Math.min(1,(10-sunAlt)/12)*.85,f=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),a=f(c),b=f("#ff7a35");c="#"+a.map((v,i)=>Math.round(v+(b[i]-v)*k).toString(16).padStart(2,"0")).join("")}
 const e=skyEclipse,[x,y]=p,tr=skyPx(p,e.rs),near=e.sep<3||e.transit,r=near?Math.max(tr,4):Math.max(tr,9*zoomK),big=tr>=9*zoomK||near;
 const fade=1-Math.min(1,e.obsc)*.92,halo=big?r*1.9+6:r*4;
 const gl=cx.createRadialGradient(x,y,big?r*.8:0,x,y,halo);gl.addColorStop(0,rgba(c,.5*fade));gl.addColorStop(1,rgba(c,0));
 cx.fillStyle=gl;cx.beginPath();cx.arc(x,y,halo,0,7);cx.fill();
 if(e.obsc>.96){ // Korona: nur kurz vor und während der Totalität sichtbar
  const k=Math.min(1,(e.obsc-.96)/.04),R=r*3.2,co=cx.createRadialGradient(x,y,r*.95,x,y,R);
  co.addColorStop(0,`rgba(246,249,255,${.9*k})`);co.addColorStop(.12,`rgba(220,231,255,${.5*k})`);co.addColorStop(.45,`rgba(200,214,255,${.12*k})`);co.addColorStop(1,"rgba(190,205,255,0)");
  cx.fillStyle=co;cx.beginPath();cx.arc(x,y,R,0,7);cx.fill();
  // Strahlen: schmale, nach außen verblassende Keile
  for(let i=0;i<12;i++){const a=i*.5236+.21+((i*7)%5)*.06,l=r*(1.6+((i*37)%11)/9),w=r*(.22+(i%3)*.07),ca=Math.cos(a),sa=Math.sin(a),gr=cx.createLinearGradient(x+ca*r,y+sa*r,x+ca*l,y+sa*l);
   gr.addColorStop(0,`rgba(232,240,255,${.2*k})`);gr.addColorStop(1,"rgba(232,240,255,0)");cx.fillStyle=gr;cx.beginPath();cx.moveTo(x+ca*r-sa*w,y+sa*r+ca*w);cx.lineTo(x+ca*l,y+sa*l);cx.lineTo(x+ca*r+sa*w,y+sa*r-ca*w);cx.closePath();cx.fill()}
 }
 if(big){const d=cx.createRadialGradient(x,y,0,x,y,r);d.addColorStop(0,"#fffef6");d.addColorStop(.72,"#fff1cf");d.addColorStop(.94,"#ffd98f");d.addColorStop(1,"#ffbf66");cx.fillStyle=d}else cx.fillStyle=c;
 cx.beginPath();cx.arc(x,y,r,0,7);cx.fill();
}
// Lokale Lichtrichtung auf der Mondkugel: x nach rechts, y nach unten, z zum Betrachter
function skyMoonLight(o){
 const m=ap(M,o.v),s=ap(M,SUN.v),q=o.distKm/(astSun(st.simT).r*AST_AU_KM),L=astUnit([s[0]-m[0]*q,s[1]-m[1]*q,s[2]-m[2]*q]),ez=[-m[0],-m[1],-m[2]];
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],ex=astUnit([1-ez[0]*ez[0],-ez[0]*ez[1],-ez[0]*ez[2]]),dn=[0,-1,0],k1=dot(ez,dn),k2=dot(ex,dn),ey=astUnit([dn[0]-k1*ez[0]-k2*ex[0],dn[1]-k1*ez[1]-k2*ex[1],dn[2]-k1*ez[2]-k2*ex[2]]);
 return[dot(L,ex),dot(L,ey),dot(L,ez)];
}
// Kleines Mondsymbol mit Phase: helle Seite zeigt zur Sonne
function skyPhaseGlyph(x,y,r,L){
 const k=(1+L[2])/2,a=Math.atan2(L[1],L[0]),sky=skyColorAt(y,x),dark=sky.map(v=>Math.min(255,v+22+30*(1-skyTone)));
 cx.fillStyle=`rgb(${dark})`;cx.beginPath();cx.arc(x,y,r,0,7);cx.fill();
 if(k>.01){cx.save();cx.translate(x,y);cx.rotate(a);cx.fillStyle="#e4e6ee";cx.beginPath();cx.arc(0,0,r,-Math.PI/2,Math.PI/2,false);
  const w=r*Math.abs(2*k-1);cx.ellipse(0,0,Math.max(.01,w),r,0,Math.PI/2,-Math.PI/2,k<.5);cx.fill();cx.restore()}
 cx.strokeStyle="rgba(255,255,255,.35)";cx.lineWidth=1;cx.beginPath();cx.arc(x,y,r,0,7);cx.stroke();
}
function drawSkyMoon(o,p){
 const [x,y]=p,e=skyEclipse,tr=skyPx(p,Math.asin(AST_RM/o.distKm)/D),near=e.sep<3,r=near?Math.max(tr,4):Math.max(tr,6),L=skyMoonLight(o);
 o.r=r;
 if(r<10){if(!near||e.obsc<=0){const g=cx.createRadialGradient(x,y,0,x,y,r*3);g.addColorStop(0,`rgba(221,223,230,${.38*Math.max(.15,o.phase)})`);g.addColorStop(1,"rgba(221,223,230,0)");cx.fillStyle=g;cx.beginPath();cx.arc(x,y,r*3,0,7);cx.fill()}skyPhaseGlyph(x,y,r,L)}
 else{ // Die Nachtseite nimmt die Himmelsfarbe an: bei einer Finsternis „beißt“ der Mond in die Sonne
  cx.fillStyle=`rgb(${skyColorAt(y,x)})`;cx.beginPath();cx.arc(x,y,r,0,7);cx.fill();
  const yaw=simDays()/ROTP.Mond*2*Math.PI-Math.PI;// Erdlicht auf der Nachtseite nur bei dunklem Himmel; am Tag ist sie so hell wie der Himmel davor (unsichtbar)
  const amb=Math.max(.001,(near?.02:.04+.11*(1-skyTone))*(1-.97*skyTone));
  if(!texSphere("Mond",x,y,r,L,0,yaw,amb))skyPhaseGlyph(x,y,r,L)}
 // Mondfinsternis: Kern- und Halbschatten der Erde auf der Mondscheibe
 if(o.phase>.9){const g=astLunarGeom(st.simT);if(g.d<g.rp+g.sm){
  const P=astPrec(st.simT),pa=pj(ap(M,astMulT(P,g.anti))),pm=pj(ap(M,astMulT(P,g.mu)));
  if(pa&&pm){const sx=x+pa[0]-pm[0],sy=y+pa[1]-pm[1],ru=skyPx(p,g.ru),rp=skyPx(p,g.rp);
   cx.save();cx.beginPath();cx.arc(x,y,r+.5,0,7);cx.clip();
   const sh=cx.createRadialGradient(sx,sy,0,sx,sy,rp);sh.addColorStop(0,"rgba(58,14,6,.9)");sh.addColorStop(Math.max(.01,(ru-1)/rp),"rgba(92,26,10,.84)");sh.addColorStop(Math.min(.99,(ru+1)/rp),"rgba(16,18,28,.5)");sh.addColorStop(1,"rgba(16,18,28,0)");
   cx.fillStyle=sh;cx.fillRect(x-r-1,y-r-1,2*r+2,2*r+2);cx.restore()}
 }}
}
// Merkur- und Venusdurchgang: der Planet erscheint als dunkle Scheibe vor der Sonne
function drawSkyTransit(o,p){
 if(!o.transit)return false;
 const r=Math.max(2.2,skyPx(p,o.angR||.008));cx.fillStyle="#06070c";cx.beginPath();cx.arc(p[0],p[1],r,0,7);cx.fill();
 cx.strokeStyle="rgba(255,230,180,.55)";cx.lineWidth=1;cx.stroke();return true;
}
/* ---------- Sternschnuppen: Radiant und Leuchtspuren um das Maximum eines Meteorstroms ----------
   Zur Veranschaulichung: Die Spuren laufen strahlenförmig vom Radianten weg. Ihre Häufigkeit folgt
   der Zenitstundenrate, ist aber zeitlich gerafft – in der Natur fallen sie seltener. */
const SKY_METEORS=[];let skyShower=null,skyShowerAt=NaN,skyMeteorClock=0;
function skyActiveShower(){
 if(Math.abs(st.simT-skyShowerAt)<6e4)return skyShower;skyShowerAt=st.simT;
 if(typeof METEOR_SHOWERS==="undefined")return skyShower=null;
 const s=astSun(st.simT),lon=astNorm(s.lon-(1.396971*s.T+.0003086*s.T*s.T));let best=null;
 for(const m of METEOR_SHOWERS){const d=Math.abs(astWrap(lon-m.lon)),w=m.id==="QUA"?.6:m.id==="PER"||m.id==="ETA"||m.id==="SDA"?2.2:1.3,a=Math.exp(-((d/w)**2));if(a>.08&&(!best||a*m.zhr>best.a*best.m.zhr))best={m,a,v:vec(m.ra/15,m.dec)}}
 return skyShower=best;
}
function drawMeteorShower(day,dtm){
 const sh=skyActiveShower();if(!sh){SKY_METEORS.length=0;return}
 const p=pj(ap(M,sh.v)),alt=altaz(sh.v)[0];
 if(p&&p[0]>-30&&p[0]<W+30&&p[1]>-30&&p[1]<H+30&&(!st.real||alt>-2)){const [x,y]=p;cx.save();cx.strokeStyle="rgba(195,178,255,.9)";cx.lineWidth=1.4;
  for(let i=0;i<8;i++){const a=i*Math.PI/4,r1=i%2?5:4,r2=i%2?10:14;cx.beginPath();cx.moveTo(x+Math.cos(a)*r1,y+Math.sin(a)*r1);cx.lineTo(x+Math.cos(a)*r2,y+Math.sin(a)*r2);cx.stroke()}
  cx.font="500 12px Inter,sans-serif";cx.fillStyle="rgba(210,198,255,.95)";cx.textBaseline="middle";cx.fillText("Radiant der "+sh.m.name,x+18,y+1);cx.restore()}
 // Leuchtspuren nur bei dunklem Himmel, Radiant über dem Horizont und ruhiger Zeit (live, Pause oder langsamer Zeitraffer)
 const calm=st.live||Math.abs(st.speed)<=60;
 if(REDUCED.matches||day>.35||alt<-3||!calm||!st.lay.star){SKY_METEORS.length=0;return}
 skyMeteorClock+=dtm;const rate=Math.min(4,sh.m.zhr*sh.a/45);
 while(skyMeteorClock>0){skyMeteorClock-=1000/Math.max(.05,rate)*(.4+Math.random()*1.2);if(SKY_METEORS.length<Q.meteors)SKY_METEORS.push(skyNewMeteor(sh.v))}
 const now=performance.now();
 for(let i=SKY_METEORS.length-1;i>=0;i--){const m=SKY_METEORS[i],k=(now-m.t0)/m.dur;if(k>=1){SKY_METEORS.splice(i,1);continue}
  const head=m.d0+m.len*Math.min(1,k*1.15),tail=Math.max(m.d0,head-m.len*.55),A=pj(ap(M,m.at(head))),B=pj(ap(M,m.at(tail)));if(!A||!B)continue;
  const f=Math.sin(Math.PI*Math.min(1,k))*m.b,g=cx.createLinearGradient(B[0],B[1],A[0],A[1]);g.addColorStop(0,"rgba(220,230,255,0)");g.addColorStop(1,`rgba(245,248,255,${f})`);
  cx.strokeStyle=g;cx.lineWidth=1+m.b*1.4;cx.lineCap="round";cx.beginPath();cx.moveTo(B[0],B[1]);cx.lineTo(A[0],A[1]);cx.stroke()}
}
function skyNewMeteor(R){
 let P=astUnit([Math.random()-.5,Math.random()-.5,Math.random()-.5]);const d=P[0]*R[0]+P[1]*R[1]+P[2]*R[2];P=astUnit([P[0]-d*R[0],P[1]-d*R[1],P[2]-d*R[2]]);
 return{t0:performance.now(),dur:350+Math.random()*650,d0:(6+Math.random()*48)*D,len:(4+Math.random()*14)*D,b:.45+Math.random()*.55,at:a=>[R[0]*Math.cos(a)+P[0]*Math.sin(a),R[1]*Math.cos(a)+P[1]*Math.sin(a),R[2]*Math.cos(a)+P[2]*Math.sin(a)]};
}

/* Quelle: quasare/programm/astrokarte.js */
/* ---------- Astrokarte (3D, drehbar) ---------- */
const mapEl=document.getElementById("map"),mc=document.getElementById("mapc"),mx=mc.getContext("2d");let mhits=[];
const LOGMAX=Math.log10(4.65e10);
const mv={an:null,mid:null,yaw:0,pitch:1,zoom:1,vy:0,vp:0,auto:true,drag:null,ptrs:new Map(),pin:0,last:0};
const RINGS=[[10,"10 Lj"],[1e3,"1.000 Lj"],[1e5,"Milchstraße"],[2.5e6,"Andromeda"],[1e8,"100 Mio. Lj"],[1e9,"1 Mrd. Lj"],[1e10,"10 Mrd. Lj"],[4.65e10,"Rand des beobachtbaren Universums"]];
function drawMap(dt){dt=dt||0;const r=mc.getBoundingClientRect(),dp=Math.min(devicePixelRatio||1,2),w=r.width,h=r.height;if(!w)return;
if(mc.width!==Math.round(w*dp)||mc.height!==Math.round(h*dp)){mc.width=Math.round(w*dp);mc.height=Math.round(h*dp)}mx.setTransform(dp,0,0,dp,0,0);
if(mv.zt!=null&&dt){mv.zoom+=(mv.zt-mv.zoom)*Math.min(1,dt*.004);if(Math.abs(mv.zt-mv.zoom)<.01)mv.zt=null}
if(!mv.drag){if(mv.auto&&!REDUCED.matches)mv.yaw+=dt*.00008;mv.yaw+=mv.vy*dt;mv.pitch=Math.max(-1.5,Math.min(1.5,mv.pitch+mv.vp*dt));const fr=Math.exp(-dt/450);mv.vy*=fr;mv.vp*=fr}
const c=[w/2,h/2],R=(Math.min(w,h)/2-30)*mv.zoom,rr=d=>Math.max(0,Math.log10(Math.max(1,d)))/LOGMAX*R;
const cy=Math.cos(mv.yaw),sy=Math.sin(mv.yaw),cp=Math.cos(mv.pitch),sp=Math.sin(mv.pitch);
const P=(X,Y,Z)=>{const x1=X*cy-Y*sy,y1=X*sy+Y*cy;return[c[0]+x1,c[1]-(y1*sp+Z*cp),-y1*cp+Z*sp]};
const ang=ra=>Math.PI/2+ra*15*D,pl=(q,t)=>P(q*Math.cos(t),q*Math.sin(t),0);
const LB=[],OBS=[],lab=(t,x,y,col,pri,pt,ce,font)=>LB.push({t,x,y,col,pri,pt,ce,font});
mx.clearRect(0,0,w,h);
const bg=mx.createRadialGradient(c[0],c[1],0,c[0],c[1],R);bg.addColorStop(0,"#0b1430");bg.addColorStop(.75,"#070b1c");bg.addColorStop(1,"#140b22");mx.fillStyle=bg;mx.beginPath();mx.arc(c[0],c[1],R,0,7);mx.fill();
const L=lst(st.simT)/15,la=ang(L);
mx.fillStyle="rgba(255,217,138,.08)";mx.beginPath();mx.moveTo(c[0],c[1]);for(let k=0;k<=40;k++){const p=pl(R,la-Math.PI/2+k/40*Math.PI);mx.lineTo(p[0],p[1])}mx.closePath();mx.fill();
mx.font="12px Inter,sans-serif";mx.textBaseline="middle";
RINGS.forEach(([d,n],i)=>{const q=rr(d),last=i==RINGS.length-1;let top=null;mx.strokeStyle=last?"rgba(255,140,200,.5)":"rgba(120,150,230,.24)";mx.setLineDash(last?[]:[3,5]);mx.beginPath();
for(let k=0;k<=72;k++){const p=pl(q,k/72*2*Math.PI);k?mx.lineTo(p[0],p[1]):mx.moveTo(p[0],p[1]);if(!top||p[1]<top[1])top=p}mx.stroke();mx.setLineDash([]);
if(q>14)lab(n,top[0]+4,top[1]-7,last?"rgba(255,170,215,.8)":"rgba(170,185,220,.75)",last?45:38)});
const np=P(0,0,R),sp_=P(0,0,-R);mx.strokeStyle="rgba(170,185,220,.35)";mx.setLineDash([2,4]);mx.beginPath();mx.moveTo(sp_[0],sp_[1]);mx.lineTo(np[0],np[1]);mx.stroke();mx.setLineDash([]);
mx.fillStyle="rgba(200,210,235,.75)";mx.textAlign="center";lab("Himmelsnordpol",np[0],np[1]+(np[1]<c[1]?-10:10),"rgba(200,210,235,.75)",30,0,1);
for(let hh=0;hh<24;hh+=w<480?6:3){const p=pl(R+16,ang(hh));mx.fillStyle="rgba(170,185,220,.85)";mx.fillText(hh+" h",p[0],p[1]);OBS.push([p[0]-15,p[1]-8,p[0]+15,p[1]+8])}mx.textAlign="left";
const me=pl(R,la);mx.strokeStyle="#ffd98a";mx.lineWidth=1.5;mx.beginPath();mx.moveTo(c[0],c[1]);mx.lineTo(me[0],me[1]);mx.stroke();mx.lineWidth=1;
mhits=[];setup();
const objs=OBJ.filter(o=>o.t=="qso"||o.t=="bh").map(o=>{const a=ang(o.ra),d=o.dec*D,q=rr(o.dist),p=P(q*Math.cos(d)*Math.cos(a),q*Math.cos(d)*Math.sin(a),q*Math.sin(d));return{o,p}}).sort((a,b)=>a.p[2]-b.p[2]);
const earth=()=>{const eg=mx.createRadialGradient(c[0]-2,c[1]-2,1,c[0],c[1],8);eg.addColorStop(0,"#bfe3ff");eg.addColorStop(1,"#2266cc");mx.fillStyle=eg;mx.beginPath();mx.arc(c[0],c[1],7,0,7);mx.fill();mx.font="600 13px Sora,sans-serif";lab("Erde",c[0]+11,c[1]+12,"#fff",100,0,0,"600 13px Sora,sans-serif");mx.font="12px Inter,sans-serif"};
let drawn=false;
for(const{o,p}of objs){if(!drawn&&p[2]>=0){earth();drawn=true}const cc=col(o),vis=altaz(o.v)[0]>=0,k=.6+.4*Math.max(0,Math.min(1,(p[2]/R+1)/2)),s=(o.t=="qso"?(o.mass?3+Math.log10(o.mass)-8:3):2.5)*(.8+.4*k);
mx.globalAlpha=k;mx.strokeStyle=rgba(cc,.2);mx.beginPath();mx.moveTo(c[0],c[1]);mx.lineTo(p[0],p[1]);mx.stroke();
if(o.t==="qso")drawQuasarMarker(mx,p[0],p[1],Math.max(3.2,s+1.15),cc,!vis);
else{mx.beginPath();mx.arc(p[0],p[1],Math.max(2.5,s),0,7);if(vis){mx.fillStyle=cc;mx.fill()}else{mx.strokeStyle=cc;mx.lineWidth=1.5;mx.stroke();mx.lineWidth=1}}
lab(o.name,p[0],p[1],o.t=="qso"?"#bff3ff":"#ffc7a6",(o.t=="qso"?60:20)+k*10,1);OBS.push([p[0]-5,p[1]-5,p[0]+5,p[1]+5]);mx.globalAlpha=1;mhits.push([p[0],p[1],o])}
if(!drawn)earth();
const ml=pl(R*.55,la);lab("dein Meridian",ml[0]+6,ml[1],"#ffd98a",55);
OBS.push([c[0]-8,c[1]-8,c[0]+8,c[1]+8]);mx.textBaseline="middle";mx.textAlign="left";const placed=[...OBS],hit=a=>placed.some(b=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1]);
LB.sort((a,b)=>b.pri-a.pri);for(const L of LB){mx.font=L.font||"12px Inter,sans-serif";const tw=mx.measureText(L.t).width,th=14,x0=L.ce?L.x-tw/2:L.x;
const opts=L.pt?[[L.x+8,L.y],[L.x-8-tw,L.y],[L.x-tw/2,L.y-13],[L.x-tw/2,L.y+13],[L.x+6,L.y-12],[L.x+6,L.y+12],[L.x-6-tw,L.y-12],[L.x-6-tw,L.y+12]]:[[x0,L.y]];
for(const[lx,ly]of opts){const r=[lx-2,ly-th/2,lx+tw+2,ly+th/2];if(r[0]<0||r[2]>w||r[1]<0||r[3]>h)continue;if(L.pri<100&&hit(r))continue;placed.push(r);mx.fillStyle=L.col;mx.fillText(L.t,lx,ly);break}}}
mc.addEventListener("pointerdown",e=>{mc.setPointerCapture(e.pointerId);mv.ptrs.set(e.pointerId,[e.clientX,e.clientY]);mv.auto=false;mv.vy=mv.vp=0;
if(mv.ptrs.size==1)mv.drag={m:0,t:performance.now()};else{const[a,b]=[...mv.ptrs.values()];mv.pin=Math.hypot(a[0]-b[0],a[1]-b[1]);mv.g={mode:null,turn:0,lift:0,scale:0};if(mv.drag)mv.drag.m=99}});
mc.addEventListener("pointermove",e=>{if(!mv.ptrs.has(e.pointerId))return;const o=mv.ptrs.get(e.pointerId),dx=e.clientX-o[0],dy=e.clientY-o[1];mv.ptrs.set(e.pointerId,[e.clientX,e.clientY]);
/* Zwei Finger: Die Geste wird wie in Karten-Apps einmal eingeordnet, statt alles zugleich zu verstellen.
   Beide Finger gemeinsam hoch oder runter = kippen, deutlich gedreht (über 12°) = drehen und zoomen, sonst nur zoomen.
   Früher drehte und kippte schon ein gewöhnliches Zoomen die Karte mit. */
if(mv.ptrs.size>=2){const[a,b]=[...mv.ptrs.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),my=(a[1]+b[1])/2,an=Math.atan2(b[1]-a[1],b[0]-a[0]),g=mv.g||(mv.g={mode:null,turn:0,lift:0,scale:0});
 let da=0,dm=0,ds=0;if(mv.an!=null){da=an-mv.an;da=Math.atan2(Math.sin(da),Math.cos(da))}if(mv.mid!=null)dm=my-mv.mid;if(mv.pin&&d>10)ds=Math.log(d/mv.pin);
 mv.an=an;mv.mid=my;mv.pin=d;g.turn+=da;g.lift+=dm;g.scale+=ds;
 if(g.mode!=="tilt"&&g.mode!=="turn"){if(Math.abs(g.turn)>.21)g.mode="turn";else if(!g.mode&&Math.abs(g.lift)>18&&Math.abs(g.scale)<.08)g.mode="tilt";else if(!g.mode&&Math.abs(g.scale)>.08)g.mode="zoom"}
 if(g.mode==="tilt")mv.pitch=Math.max(-1.5,Math.min(1.5,mv.pitch+dm*.006));
 else if(g.mode){if(g.mode==="turn")mv.yaw-=da;if(ds)mapZoom(Math.exp(ds))}
 return}
if(!mv.drag)return;mv.drag.m+=Math.abs(dx)+Math.abs(dy);if(mv.drag.m<=5)return;const n=performance.now(),t=Math.max(1,n-mv.drag.t);mv.drag.t=n;
if(e.shiftKey||e.buttons==2){mv.pitch=Math.max(-1.5,Math.min(1.5,mv.pitch+dy*.008));return}
// Ein Finger dreht (waagrecht) und neigt (senkrecht) zugleich. Die vordere (untere) Seite der geneigten Scheibe folgt dem Finger,
// wie in den übrigen 3D-Ansichten; früher lief sie waagrecht dagegen, und senkrecht tat ein Finger nichts.
mv.yaw+=dx*.008;mv.pitch=Math.max(-1.5,Math.min(1.5,mv.pitch+dy*.008));mv.vy=mv.vy*.6+(dx*.008/t)*.4;mv.vp=mv.vp*.6+(dy*.008/t)*.4});
const mup=e=>{if(!mv.ptrs.has(e.pointerId))return;const d=mv.drag;mv.ptrs.delete(e.pointerId);if(mv.ptrs.size<2){mv.pin=0;mv.mid=null;mv.an=null;mv.g=null}
if(d&&mv.ptrs.size==0){if(performance.now()-d.t>90)mv.vy=mv.vp=0;if(d.m<=5){mv.vy=mv.vp=0;const r=mc.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let b=null,bd=20;for(const[hx,hy,o]of mhits){const q=Math.hypot(hx-x,hy-y);if(q<bd){bd=q;b=o}}if(b){closeMap();select(b)}}mv.drag=null}};
mc.addEventListener("pointerup",mup);mc.addEventListener("contextmenu",e=>e.preventDefault());mc.addEventListener("pointercancel",e=>{mv.ptrs.delete(e.pointerId);if(mv.ptrs.size<2){mv.pin=0;mv.mid=null;mv.an=null;mv.g=null}mv.drag=null});
mc.addEventListener("wheel",e=>{e.preventDefault();mv.auto=false;mapZoom(Math.exp(-e.deltaY*.0015))},{passive:false});
function mapZoom(f){mv.zt=null;if(mv.zoom>=5.99&&f>1){mv.over=(mv.over||1)*f;if(mv.over>1.5){mv.over=1;fromMap()}return}mv.over=1;mv.zoom=Math.max(.6,Math.min(6,mv.zoom*f))}
function toMap(){if(!mapEl.hidden)return;camClear();unfocus(false);sysZ=sysZt=1;sysOff=[0,0];sysOffT=[0,0];openMap();mv.zoom=6;mv.zt=1;mv.over=1}
function fromMap(){closeMap();camClear();SUN.v=astSunJ2000(st.simT);select(SUN);st.fov=st.tfov=2.2;setup();const a=altaz(SUN.v);st.alt=Math.max(-85,Math.min(89.5,a[0]));st.az=a[1];sysZ=.5;sysZt=18}
document.getElementById("mapReset").onclick=()=>{mv.yaw=0;mv.pitch=1;mv.zoom=1;mv.vy=mv.vp=0};
document.getElementById("mapTop").onclick=()=>{mv.pitch=Math.PI/2-.001;mv.vy=mv.vp=0;mv.auto=false};
function renderMlist(){setup();for(const [kind,id] of [["qso","mlist"],["bh","mbhlist"]]){const l=OBJ.filter(o=>o.t===kind).sort((a,b)=>a.dist-b.dist);document.getElementById(id).replaceChildren(...l.map(o=>{const b=document.createElement("button"),n=document.createElement("span"),m=document.createElement("small"),d=document.createElement("span"),vis=altaz(o.v)[0]>=0;
d.className="dot";d.style.background=vis?col(o):"transparent";d.style.border="1.5px solid "+col(o);n.append(d,o.name);m.textContent=kind==="qso"?`z ${nf(o.z,2)} · ${fly(o.dist)}`:`${fly(o.dist)} · ${vis?"über":"unter"} dem Horizont`;b.append(n,m);b.onclick=()=>{closeMap();select(o)};return b}))}}
function openMap(){closePanels();closeSize();closeGal();closeCon();mapEl.hidden=false;mv.auto=!REDUCED.matches;drawMap(0);renderMlist()}
function closeMap(){mapEl.hidden=true}
document.getElementById("openMap").onclick=openMap;document.getElementById("home").onclick=()=>{closeMap();closeSize();closeGal();closeCon();closePanels();vel=[0,0];if(diveSt||ascSt)return;if(st.sel===SUN&&st.fov<12)openSolar();else ascend()};document.getElementById("closeMap").onclick=closeMap;
function returnSky(){closeMap();closeSize();closeGal();closeCon();closePanels();if(diveSt||ascSt)return;if(st.sel)sceneBegin("sky",()=>sceneSky(false));else{sceneSky(false);camClear()}}
$("skyBack").onclick=returnSky;
addEventListener("keydown",e=>{if(e.key=="Escape"&&!BH3.full){if(!$("lab").hidden){closeLab();return}if(!tourEl.hidden)endTour();else if(!cvEl.hidden)closeCon();else if(!galEl.hidden)closeGal();else if(!szEl.hidden)closeSize();else if(!mapEl.hidden)closeMap();else if(focus)unfocus(true);else if(st.sel)deselect();else closePanels()}});

/* Quelle: quasare/programm/simulation.js */
/* Quasar-Simulation (Jayden): Gas und Magnetfeld werden live auf der Grafikkarte gerechnet (WebGPU),
   Licht folgt gekrümmten Bahnen. Die Simulation ist eine eigene Seite unter quasare/simulation/ und wird
   erst beim Öffnen geladen, damit die Sternkarte schnell startet. Beim Schließen wird der Rahmen geleert:
   Dann gibt der Browser die Grafikkarte wieder frei. Die Sternkarte pausiert, solange die Simulation offen ist. */
const QSIM={on:false};
const qsimEl=document.getElementById("qsim"),qsimFr=document.getElementById("qsimFrame");
// video=true: vorgerechnete Aufnahme (läuft ruckelfrei auch ohne starke Grafikkarte, alle Menüs, aber feste Kamerafahrt)
// o: Quasar aus der Objektkarte. Seine Masse geht mit; die Simulation rechnet dimensionslos (Einheit r_s)
// und gibt Zeiten, Größen und Einfallraten dann für dieses Objekt an (qm = Masse, qn = Name).
function openQsim(video,o){closePanels();closeMap();info.hidden=true;QSIM.on=true;qsimEl.hidden=false;qsimFr.title="Quasar-Simulation";
 const obj=o&&o.t==="qso"&&o.mass?"&qm="+o.mass+"&qn="+encodeURIComponent(o.name):"";
 // Die gewählte Darstellungsqualität geht mit: Die Simulation liest „schwach“/„mittel“ aus der Adresse (eigene Stufen)
 const q=Q.id==="spar"?"_schwach":Q.id==="mittel"?"_mittel":"";
 qsimFr.src="./quasare/simulation/#eingebettet"+(video===true?"_video":"")+q+obj;qsimFr.focus()}
function closeQsim(){if(!QSIM.on)return;QSIM.on=false;qsimEl.hidden=true;qsimFr.src="about:blank"}
document.getElementById("openQsim").onclick=()=>openQsim(false);
document.getElementById("openQsimV").onclick=()=>openQsim(true);
if(!("gpu" in navigator))document.getElementById("qsimLiveNote").textContent="Dieser Browser kann kein WebGPU. Nimm hier die vorgerechnete Fassung.";
// Erklärungsmodelle (erklaerungsmodelle/, WebGL 2): künstlerische 3D-Darstellung mit Erklärkarten, als Ergänzung zur
// physikalischen Simulation. which = "quasar" (6 Phasen der Entstehung, Ansicht Schwarzes Loch) oder "sonne" (Oberfläche und Aufbau).
// Sie nutzen dasselbe Vollbild-Fenster und melden „Zurück“ genauso wie die Simulation.
// Die 2D-Modelle zur Himmelsmechanik (erklaerungsmodelle/himmelsmechanik.html) öffnen sich im selben Fenster.
const HIMMELSMECHANIK=["kepler1","kepler2","kepler3","gravitation","zentripetal","erde","horizont"];
function openModel3d(which){closePanels();closeMap();info.hidden=true;QSIM.on=true;qsimEl.hidden=false;
 if(HIMMELSMECHANIK.includes(which)){qsimFr.title="Erklärungsmodelle: Himmelsmechanik und Horizontsystem";qsimFr.src="./erklaerungsmodelle/himmelsmechanik.html?eingebettet#"+which;qsimFr.focus();return}
 const sun=which==="sonne";qsimFr.title="Erklärungsmodelle: "+(sun?"Die Sonne in 3D":"Wie ein Quasar entsteht");
 qsimFr.src="./erklaerungsmodelle/?eingebettet#"+(sun?"sonne":"quasar");qsimFr.focus()}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-model3d]");if(b)openModel3d(b.dataset.model3d)});
// Die Simulation meldet „Zurück“ (Knopf oder Esc) per Nachricht, weil Tasten im Rahmen nicht bei der Seite ankommen
// Nachrichten aus dem Vollbild-Fenster: "close" schließt es; "title" meldet ein anderes Erklärungsmodell (Fenstertitel für Screenreader)
addEventListener("message",e=>{if(e.source!==qsimFr.contentWindow||!e.data)return;const d=e.data;
 if(d.quasarSim==="close")closeQsim();else if(d.quasarSim==="title"&&typeof d.title==="string"&&QSIM.on)qsimFr.title=d.title.slice(0,120)});
addEventListener("keydown",e=>{if(e.key==="Escape"&&QSIM.on){e.stopImmediatePropagation();closeQsim()}},true);

/* Quelle: sternkarte/programm/03-milchstrasse-sternbilder.js */
/* ---------- Kopfzeile der Vollbild-Ansichten ----------
   Auf dem Handy zeigt die Kopfzeile nur zwei Zeilen Erklärtext (Stil in oberflaeche.css); „Mehr“ klappt den Rest auf.
   Der Knopf erscheint nur, wenn der Text wirklich gekürzt ist. */
document.querySelectorAll("#map .mhead,#size .mhead,#galaxy .mhead,#conv .mhead").forEach(head=>{
 const p=head.querySelector("p");if(!p)return;
 const more=document.createElement("button");more.type="button";more.className="mmore";more.textContent="Mehr";more.setAttribute("aria-expanded","false");more.hidden=true;p.after(more);
 const fit=()=>{if(!head.classList.contains("open"))more.hidden=!(p.scrollHeight>p.clientHeight+2)};
 more.onclick=()=>{const open=head.classList.toggle("open");more.textContent=open?"Weniger":"Mehr";more.setAttribute("aria-expanded",String(open));if(!open)fit()};
 new ResizeObserver(fit).observe(p);new MutationObserver(fit).observe(p,{childList:true,characterData:true,subtree:true});
});
/* ---------- Milchstraße von außen ---------- */
const galEl=document.getElementById("galaxy"),gc=document.getElementById("galc"),gx=gc.getContext("2d");
const R0=27000,gv={x:0,y:-9000,z:1,drag:null,ptrs:new Map(),pin:0,mid:null,vx:0,vy:0,anim:null};let ghits=[],gPick=null;
const gSel=document.getElementById("gsel");
const GT=[[-.0548755604,-.8734370902,-.4838350155],[.4941094279,-.44482963,.7469822445],[-.867666149,-.1980763734,.4559837762]];
function galPos(o){const g=ap(GT,o.v),l=Math.atan2(g[1],g[0]),b=Math.asin(Math.max(-1,Math.min(1,g[2]))),d=o.dist*Math.cos(b);return[-Math.sin(l)*d,-R0+Math.cos(l)*d]}
// Punkte der Galaxie erst beim ersten Öffnen der Ansicht erzeugen (rund 16.000, beim Start nicht nötig)
let GP=null;const galPoints=()=>GP||(GP=(()=>{let sd=4242;const r=()=>(sd=(sd*16807)%2147483647)/2147483647,g=()=>Math.sqrt(-2*Math.log(r()+1e-9))*Math.cos(2*Math.PI*r()),P=[];
const add=(x,y,c,s)=>P.push([x,y,c,s]);
for(let i=0;i<1600;i++){const t=g()*.35,u=g()*.11;const L=15000,ang=-.47;const x=t*L,y=u*L;add(x*Math.cos(ang)-y*Math.sin(ang),x*Math.sin(ang)+y*Math.cos(ang),0,1.2)}
for(let i=0;i<1800;i++){const rr=Math.abs(g())*3500,a=r()*7;add(Math.cos(a)*rr,Math.sin(a)*rr,0,1.4)}
for(let k=0;k<4;k++)for(let i=0;i<2600;i++){const th=Math.sqrt(r())*6.4,rad=7000*Math.exp(.3*th),a=th+k*Math.PI/2+.47,sc=700+rad*.07;add(Math.cos(a)*rad+g()*sc,Math.sin(a)*rad+g()*sc,1,1)}
for(let i=0;i<700;i++){const th=r()*1.2-.6,rad=R0+g()*500+th*2500,a=-Math.PI/2+th*.35;add(Math.cos(a)*rad+g()*450,Math.sin(a)*rad+g()*450,2,.9)}
for(let i=0;i<3500;i++){const rr=-Math.log(r()+1e-9)*12000,a=r()*7;if(rr<52000)add(Math.cos(a)*rr,Math.sin(a)*rr,3,.8)}
return P})());
function drawGal(dt){const r=gc.getBoundingClientRect(),dp=Math.min(devicePixelRatio||1,2),w=r.width,h=r.height;if(!w)return;
if(gc.width!==Math.round(w*dp)||gc.height!==Math.round(h*dp)){gc.width=Math.round(w*dp);gc.height=Math.round(h*dp)}gx.setTransform(dp,0,0,dp,0,0);
if(gv.anim&&dt){const A=gv.anim,k=REDUCED.matches?1:1-Math.exp(-dt/110);gv.x+=(A.x-gv.x)*k;gv.y+=(A.y-gv.y)*k;gv.z*=Math.pow(A.z/gv.z,k);if(Math.abs(Math.log(A.z/gv.z))<.002&&Math.hypot(A.x-gv.x,A.y-gv.y)*gv.z<5){gv.x=A.x;gv.y=A.y;gv.z=A.z;gv.anim=null}}
else if(!gv.drag&&dt){gv.x+=gv.vx*dt;gv.y+=gv.vy*dt;const f=Math.exp(-dt/400);gv.vx*=f;gv.vy*=f}
const s=Math.min(w,h)/2/56000*gv.z,S=(X,Y)=>[w/2+(X-gv.x)*s,h/2-(Y-gv.y)*s];
gx.fillStyle="#03050b";gx.fillRect(0,0,w,h);
const cg=S(0,0),hal=gx.createRadialGradient(cg[0],cg[1],0,cg[0],cg[1],52000*s);hal.addColorStop(0,"rgba(255,220,160,.32)");hal.addColorStop(.12,"rgba(255,200,140,.12)");hal.addColorStop(.5,"rgba(140,160,220,.06)");hal.addColorStop(1,"rgba(140,160,220,0)");gx.fillStyle=hal;gx.beginPath();gx.arc(cg[0],cg[1],52000*s,0,7);gx.fill();
const COLS=["rgba(255,214,160,","rgba(190,210,255,","rgba(210,225,255,","rgba(170,180,215,"],A=[.4,.32,.45,.14];
const ps=Math.max(.7,Math.min(3,s*260));
for(const p of galPoints()){const q=S(p[0],p[1]);if(q[0]<-4||q[0]>w+4||q[1]<-4||q[1]>h+4)continue;gx.fillStyle=COLS[p[2]]+A[p[2]]+")";const z=ps*p[3];gx.fillRect(q[0]-z/2,q[1]-z/2,z,z)}
const LB=[],OBS=[],lab=(t,x,y,col,pri,font)=>LB.push({t,x,y,col,pri,font});
gx.font="12px Inter,sans-serif";
const sun=S(0,-R0);
gx.strokeStyle="rgba(255,217,138,.35)";gx.setLineDash([3,5]);gx.beginPath();gx.moveTo(sun[0],sun[1]);gx.lineTo(cg[0],cg[1]);gx.stroke();gx.setLineDash([]);
const mid=S(0,-R0/2);lab("27.000 Lichtjahre",mid[0]+6,mid[1],"rgba(255,217,138,.8)",50);
gx.fillStyle="#000";gx.beginPath();gx.arc(cg[0],cg[1],5,0,7);gx.fill();gx.strokeStyle="#ff8a4c";gx.lineWidth=1.5;gx.beginPath();gx.arc(cg[0],cg[1],7,0,7);gx.stroke();lab("Sagittarius A* · Zentrum",cg[0]+12,cg[1],"#ffb48a",90);OBS.push([cg[0]-9,cg[1]-9,cg[0]+9,cg[1]+9]);
ghits=[[cg[0],cg[1],byName["Sagittarius A*"]]];
const objs=OBJ.filter(o=>(o.t=="star"||o.t=="bh")&&o.dist&&o.dist<60000&&o.name!="Sagittarius A*");
for(const o of objs){const[X,Y]=galPos(o),q=S(X,Y);if(q[0]<-10||q[0]>w+10||q[1]<-10||q[1]>h+10)continue;const c=col(o);
gx.fillStyle=c;gx.beginPath();gx.arc(q[0],q[1],o.t=="bh"?3:2,0,7);gx.fill();if(o.t=="bh"){gx.strokeStyle=c;gx.beginPath();gx.arc(q[0],q[1],5,0,7);gx.stroke()}
OBS.push([q[0]-4,q[1]-4,q[0]+4,q[1]+4]);ghits.push([q[0],q[1],o]);lab(o.name,q[0],q[1],o.t=="bh"?"#ffc7a6":"#e6ecfa",(o.t=="bh"?40:20)+(o.mag!=null?Math.max(0,6-o.mag):0),null,1)}
LB.forEach(L=>{if(L.font===null)L.pt=1});
const sr=S(0,-R0);gx.fillStyle="#ffe9a8";gx.beginPath();gx.arc(sr[0],sr[1],4.5,0,7);gx.fill();gx.strokeStyle="#ffe9a8";gx.lineWidth=1.5;gx.beginPath();gx.arc(sr[0],sr[1],9,0,7);gx.stroke();
lab("Sonne – du bist hier",sr[0]+13,sr[1]+14,"#fff",100,"600 13px Sora,sans-serif");OBS.push([sr[0]-10,sr[1]-10,sr[0]+10,sr[1]+10]);ghits.push([sr[0],sr[1],SUN]);
if(gPick){const q=gPick===SUN?sr:gPick.name==="Sagittarius A*"?cg:S(...galPos(gPick));gx.strokeStyle="#5fe0ff";gx.lineWidth=2;gx.beginPath();gx.arc(q[0],q[1],12,0,7);gx.stroke()}
const oa=S(-2500,-R0-1800);if(gv.z<8)lab("Orion-Arm",oa[0],oa[1],"rgba(190,210,255,.7)",30,"italic 12px Inter,sans-serif");
const bl=S(9000,4500);lab("Balken",bl[0],bl[1],"rgba(255,214,160,.6)",25,"italic 12px Inter,sans-serif");
const e1=S(0,50000);if(gv.z<2.5)lab("Durchmesser rund 100.000 Lichtjahre",e1[0]-110,e1[1],"rgba(200,210,235,.6)",28);
gx.textBaseline="middle";const placed=[...OBS],hit=a=>placed.some(b=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1]);
LB.sort((a,b)=>b.pri-a.pri);for(const L of LB){gx.font=L.font||"12px Inter,sans-serif";const tw=gx.measureText(L.t).width,th=14;
const opts=L.pt?[[L.x+7,L.y],[L.x-7-tw,L.y],[L.x-tw/2,L.y-12],[L.x-tw/2,L.y+12]]:[[L.x,L.y]];
for(const[lx,ly]of opts){const rr=[lx-2,ly-th/2,lx+tw+2,ly+th/2];if(rr[0]<0||rr[2]>w||rr[1]<0||rr[3]>h)continue;if(L.pri<100&&hit(rr))continue;placed.push(rr);gx.fillStyle=L.col;gx.fillText(L.t,lx,ly);break}}
const ly=[1,10,100,1e3,1e4,1e5].find(v=>v*s>70)||1e5,lp=ly*s;gx.strokeStyle="rgba(235,240,250,.8)";gx.lineWidth=1.5;gx.beginPath();gx.moveTo(16,h-24);gx.lineTo(16+lp,h-24);gx.stroke();gx.fillStyle="rgba(235,240,250,.85)";gx.font="12px Inter,sans-serif";gx.fillText(`${nf(ly)} Lj`,16,h-36)}
gc.addEventListener("pointerdown",e=>{gc.setPointerCapture(e.pointerId);gv.ptrs.set(e.pointerId,[e.clientX,e.clientY]);gv.vx=gv.vy=0;gv.anim=null;if(gv.ptrs.size==1)gv.drag={m:0,t:performance.now()};else{const[a,b]=[...gv.ptrs.values()];gv.pin=Math.hypot(a[0]-b[0],a[1]-b[1]);gv.mid=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(gv.drag)gv.drag.m=99}});
function gZoom(f,px,py){const r=gc.getBoundingClientRect(),w=r.width,h=r.height,s=Math.min(w,h)/2/56000*gv.z,nz=Math.max(.6,Math.min(400,gv.z*f)),ns=s*nz/gv.z;if(px!=null){const wx=gv.x+(px-r.left-w/2)/s,wy=gv.y-(py-r.top-h/2)/s;gv.x=wx-(px-r.left-w/2)/ns;gv.y=wy+(py-r.top-h/2)/ns}gv.z=nz}
gc.addEventListener("pointermove",e=>{if(!gv.ptrs.has(e.pointerId))return;const o=gv.ptrs.get(e.pointerId),dx=e.clientX-o[0],dy=e.clientY-o[1];gv.ptrs.set(e.pointerId,[e.clientX,e.clientY]);
if(gv.ptrs.size>=2){const[a,b]=[...gv.ptrs.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2];
 if(gv.mid){const r=gc.getBoundingClientRect(),s=Math.min(r.width,r.height)/2/56000*gv.z;gv.x-=(m[0]-gv.mid[0])/s;gv.y+=(m[1]-gv.mid[1])/s}
 if(gv.pin)gZoom(d/gv.pin,m[0],m[1]);gv.pin=d;gv.mid=m;return}
if(!gv.drag)return;gv.drag.m+=Math.abs(dx)+Math.abs(dy);if(gv.drag.m<=5)return;const r=gc.getBoundingClientRect(),s=Math.min(r.width,r.height)/2/56000*gv.z,n=performance.now(),t=Math.max(1,n-gv.drag.t);gv.drag.t=n;
gv.x-=dx/s;gv.y+=dy/s;gv.vx=gv.vx*.6+(-dx/s/t)*.4;gv.vy=gv.vy*.6+(dy/s/t)*.4});
gc.addEventListener("pointerup",e=>{const d=gv.drag;gv.ptrs.delete(e.pointerId);if(gv.ptrs.size<2){gv.pin=0;gv.mid=null}if(d&&gv.ptrs.size==0){if(performance.now()-d.t>90)gv.vx=gv.vy=0;if(d.m<=5){gv.vx=gv.vy=0;const r=gc.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let b=null,bd=e.pointerType==="touch"?24:18,sunD=Infinity;for(const[hx,hy,o]of ghits){const q=Math.hypot(hx-x,hy-y);if(o===SUN)sunD=q;if(q<bd){bd=q;b=o}}
 // Aus der Ferne liegen alle nahen Sterne auf demselben Punkt wie die Sonne; dann gewinnt die markierte Sonne.
 if(b&&sunD<=bd+6)b=SUN;galPick(b)}gv.drag=null}});
gc.addEventListener("pointercancel",e=>{gv.ptrs.delete(e.pointerId);if(gv.ptrs.size<2){gv.pin=0;gv.mid=null}gv.drag=null});
/* Antippen wählt ein Objekt nur aus und zeigt Name und Entfernung. Früher verließ schon ein Tipp in die dichte
   Sonnenumgebung die Ansicht und sprang zum Himmel; jetzt geht das erst über den Knopf in der Karte. */
function galPick(o){gPick=o||null;if(!o){gSel.hidden=true;gSel.textContent="";return}
 const kind=o===SUN?"Unser Stern":o.t==="bh"?"Schwarzes Loch":"Stern",
  far=o===SUN?"27.000 Lichtjahre vom Zentrum":o.dist?`${nf(o.dist<100?Math.round(o.dist*10)/10:Math.round(o.dist),1)} Lichtjahre entfernt`:"";
 gSel.innerHTML=`<b>${esc(o.name)}</b><span>${esc(kind+(far?" · "+far:""))}</span><button type="button" class="chip" id="gGo">${o===SUN?"Sonnensystem öffnen":"Ansehen"}</button>`;
 gSel.hidden=false;document.getElementById("gGo").onclick=()=>{closeGal();select(o)}}
function gZoomStep(f){const A=gv.anim||{x:gv.x,y:gv.y,z:gv.z};gv.vx=gv.vy=0;gv.anim={x:A.x,y:A.y,z:Math.max(.6,Math.min(400,A.z*f))}}
document.getElementById("galPlus").onclick=()=>gZoomStep(2);document.getElementById("galMinus").onclick=()=>gZoomStep(.5);
gc.addEventListener("wheel",e=>{e.preventDefault();gZoom(Math.exp(-e.deltaY*.0015),e.clientX,e.clientY)},{passive:false});
function galTo(x,y,z,glide=false){gv.vx=gv.vy=0;if(glide&&!REDUCED.matches){gv.anim={x,y,z};return}gv.anim=null;gv.x=x;gv.y=y;gv.z=z}
document.getElementById("galAll").onclick=()=>galTo(0,-9000,1,true);document.getElementById("galSun").onclick=()=>galTo(0,-R0,14,true);
function openGal(){closePanels();closeMap();closeSize();closeCon();galEl.hidden=false;galPick(null);galTo(0,-9000,1)}function closeGal(){galEl.hidden=true}
document.getElementById("openGal").onclick=openGal;document.getElementById("closeGal").onclick=closeGal;
/* ---------- Flug zur Erde ---------- */
let diveSt=null,ascSt=null;
const sceneEase=x=>{x=Math.max(0,Math.min(1,x));return x*x*x*(10+x*(-15+6*x))};
function sceneSky(remember){
 deselect();KT=.5;st.track=false;st.az=180;st.alt=remember?28:35;st.fov=st.tfov=95;
 if(remember)try{localStorage.setItem("sky-start","1")}catch(e){}
}
function sceneBegin(kind,atMiddle,approach=false){
 if(diveSt||ascSt)return false;
 camClear();
 if(REDUCED.matches){atMiddle();return true}
 const state={age:0,blend:0,image:null,atMiddle,approach,fromMul:focus?.mul??1,kind};
 if(kind==="sky")diveSt=state;else ascSt=state;
 return true;
}
function dive(){
 if(diveSt||ascSt)return;
 const i=SYS.Sonne.b.findIndex(b=>b[0]==="Erde");
 if(st.sel!==SUN)select(SUN);
 if(!(focus&&focus.i===i))selBody(i);
 camClear();
 if(REDUCED.matches){sceneSky(true);return}
 diveSt={earth:true,age:0,fromMul:focus?.mul??1,landed:false};
}
function earthDescent(dt){
 const a=diveSt;
 if(REDUCED.matches){if(!a.landed)sceneSky(true);diveSt=null;return}
 a.age+=Math.min(34,dt);
 if(!a.landed&&a.age>=1600){
  a.landed=true;sceneSky(true);st.fov=18;st.tfov=95;
 }
 if(a.age>=2500){diveSt=null;return}
 if(!a.landed&&focus){
  const u=Math.max(0,Math.min(1,(a.age-580)/1020));
  const e=u*u*(3-2*u);
  focus.mul=a.fromMul*Math.pow(42,e);
 }
 const t=a.landed?1-sceneEase((a.age-1600)/900):sceneEase((a.age-970)/630);
 if(t<=0)return;
 const g=cx.createRadialGradient(W/2,H/2,0,W/2,H/2,Math.max(W,H)*.70);
 g.addColorStop(0,`rgba(34,67,112,${t*.86})`);
 g.addColorStop(1,`rgba(4,9,24,${t*.98})`);
 cx.fillStyle=g;cx.fillRect(0,0,W,H);
}
function ascend(){sceneBegin("solar",()=>openSolar(true))}
function sceneFlight(dt){
 const state=diveSt||ascSt;if(!state)return;if(state.earth){earthDescent(dt);return}
 const end=()=>{diveSt=ascSt=null};
 if(REDUCED.matches){if(!state.image)state.atMiddle();end();return}
 const time=Math.min(35,dt);
 if(!state.image){
  const approachTime=state.approach?820:0;
  if(state.age<approachTime&&focus){state.age+=time;focus.mul=state.fromMul*Math.pow(2.1,sceneEase(state.age/approachTime));return}
  const out=document.createElement("canvas"),ratio=Math.min(1,930/Math.max(W,H));
  out.width=Math.max(1,Math.round(W*ratio));out.height=Math.max(1,Math.round(H*ratio));
  out.getContext("2d").drawImage(cv,0,0,out.width,out.height);
  state.image=out;state.atMiddle();
  return;
 }
 state.blend+=time;
 const p=sceneEase(state.blend/850);
 if(p>=1){end();return}
 const k=1+p*(state.kind==="sky"?.28:.12),w=W*k,h=H*k;
 cx.save();cx.globalAlpha=1-p;
 cx.drawImage(state.image,(W-w)*.5,(H-h)*.5,w,h);cx.restore();
}
/* ---------- Sternbild-Einzelansicht (3D) ---------- */
const cvEl=document.getElementById("conv"),cvc=document.getElementById("cvc"),cvx=cvc.getContext("2d");
const CV={nodes:[],lines:[],C:[0,0,0],u0:[0,0,1],up:[0,0,1],yaw:0,pitch:0,dist:1,d0:1,F:1,vy:0,vp:0,drag:null,ptrs:new Map(),pin:0,hits:[],edgeLabels:true};
const v3={add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul:(a,k)=>[a[0]*k,a[1]*k,a[2]*k],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm:a=>{const n=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/n,a[1]/n,a[2]/n]}};
function rotAx(v,ax,a){const c=Math.cos(a),s=Math.sin(a),d=v3.dot(ax,v),cr=v3.cross(ax,v);return[v[0]*c+cr[0]*s+ax[0]*d*(1-c),v[1]*c+cr[1]*s+ax[1]*d*(1-c),v[2]*c+cr[2]*s+ax[2]*d*(1-c)]}
function conAt(x,y){if(!CONSD)return null;let best=null,bd=14;
for(const c of CONSD.c)for(const g of c.lv){let pr=null;for(const v of g){const p=pj(ap(M,v));if(!p||p[2]<0){pr=null;continue}if(pr){const dx=p[0]-pr[0],dy=p[1]-pr[1],L=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((x-pr[0])*dx+(y-pr[1])*dy)/L)),d=Math.hypot(pr[0]+t*dx-x,pr[1]+t*dy-y);if(d<bd){bd=d;best=c.id}}pr=p}}
if(best)return best;let bs=null,sd=60;for(const b of BG){if(b[6]==null||b[6]<0)continue;const p=pj(ap(M,b));if(!p||p[2]<0)continue;const d=Math.hypot(p[0]-x,p[1]-y);if(d<sd){sd=d;bs=b}}return bs?CATCONS[bs[6]]:null}
function openCon(id){if(!CONSD||!BG.length||BG[0][6]==null)return;const parts=CONSD.c.filter(c=>c.id===id);if(!parts.length)return;const ci=CATCONS.indexOf(id);
const cand=BG.filter(b=>Number.isFinite(b[7])&&b[7]>0),nodes=[],idx=new Map();
const addN=b=>{if(idx.has(b))return idx.get(b);const o=OBJ.find(z=>z.t=="star"&&v3.dot(z.v,b)>.99998);nodes.push({b,p:v3.mul([b[0],b[1],b[2]],b[7]),ly:b[7],mag:b[3],col:b[5],name:b[8]===21.2413&&b[9]===10.007&&b[3]===4.47?"Delta Equulei":o?o.name:"",o});idx.set(b,nodes.length-1);return nodes.length-1};
const lines=[],edges=[],seen=new Set();
for(const c of parts)for(const e of conSegments(c)){
 const ids=[e.u.join(","),e.v.join(",")].sort().join("|");if(seen.has(ids))continue;seen.add(ids);edges.push(e);
 if(e.d!=null)lines.push([addN(e.a),addN(e.b),e.d]);
}
cvRenderPairs(edges,idx,nodes);
for(const b of cand)if(b[6]===ci&&b[3]<4.6)addN(b);
if(!nodes.length)return;CV.nodes=nodes;CV.lines=lines;
let C=[0,0,0];nodes.forEach(n=>C=v3.add(C,n.p));C=v3.mul(C,1/nodes.length);CV.C=C;const u0=v3.norm(v3.mul(C,-1));CV.u0=u0;let up=v3.sub([0,0,1],v3.mul(u0,u0[2]));CV.up=v3.norm(Math.hypot(...up)<1e-6?[0,1,0]:up);
const cdir=v3.norm(C);let amax=.05;nodes.forEach(n=>{amax=Math.max(amax,Math.acos(Math.min(1,v3.dot(v3.norm(n.p),cdir))))});CV.amax=amax;CV.d0=Math.hypot(...C);let dex=1;nodes.forEach(n=>dex=Math.max(dex,Math.hypot(...v3.sub(n.p,C))));CV.dex=dex;CV.R0=Math.max(CV.d0,dex*2.6);CV.dist=CV.R0;CV.Ff=0;CV.zoom=1;CV.yaw=0;CV.pitch=0;CV.vy=CV.vp=0;CV.auto=false;CV.ty=null;cvAutoBtn();
document.getElementById("cvT").textContent=parts[0].n;const lys=nodes.map(n=>n.ly).filter(x=>x>0),mn=Math.min(...lys),mx=Math.max(...lys);
document.getElementById("cvP").textContent=`${parts[0].la} · ${nodes.length} räumlich dargestellte Sterne · ${fly(mn)} bis ${fly(mx)} entfernt. Von der Erde aus wirken die Sterne wie eine Figur – dreh die Ansicht, und du siehst, wie unterschiedlich weit sie wirklich weg sind.`;
document.getElementById("cvL").replaceChildren(...nodes.filter(n=>n.name||n.mag<3.5).sort((a,b)=>a.ly-b.ly).slice(0,24).map(n=>{const b=document.createElement("button"),l=document.createElement("span"),sm=document.createElement("small"),d=document.createElement("span");d.className="dot";d.style.background=`rgb(${n.col})`;l.append(d,n.name||`Stern (${nf(n.mag,1)} mag)`);sm.textContent=fly(n.ly);b.append(l,sm);b.onclick=()=>{if(n.o){closeCon();select(n.o)}};return b}));
closePanels();closeMap();closeSize();closeGal();CV.sel=[];cvSelUpd();cvFacts(parts,nodes);artCurrent=id;artSync();cvEl.hidden=false}

/* Quelle: sternkarte/fakten/03-sternbild-notizen.js */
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

/* Quelle: sternkarte/programm/04-sternbild-ansicht.js */
const MON=["Januar","Februar","März","April","Mai","Juni","Juli","August","September","Oktober","November","Dezember"];
function cvFacts(parts,nodes){const c=parts[0],ra=c.p[0],dec=c.p[1],mi=Math.round(((ra+2)/2)%12),mo=MON[(8+mi)%12],alt=90-Math.abs(st.lat-dec),circ=st.lat>=0?dec>90-st.lat:dec<-90-st.lat;
const vis=alt<=0?`von ${locName} aus nie zu sehen`:circ?`von ${locName} aus das ganze Jahr (geht nie unter)`:`von ${locName} aus bis ${nf(alt)}° hoch`;
const br=CON_BRIGHTEST[c.id],lys=nodes.map(n=>n.ly).filter(x=>x>0),meta=CON_NOTES_META[c.id];
const figureNodes=new Set(parts.flatMap(p=>p.l.flatMap(line=>line.map(point=>point.join(","))))).size;
const rows=[["Lateinisch",c.la],["Abkürzung",c.id],["Hellster Stern im Katalog",br?`${br[0]} (${nf(br[1],2)} mag)`:"–"]];
if(alt>0)rows.push(["Günstiger Abendmonat",mo+" (ungefähr)"]);
rows.push(["Sichtbarkeit der Sternbildmitte",vis],["Sterne im hier gezeichneten Linienbild",String(figureNodes)],["Entfernungen der 3D-Auswahl",`${fly(Math.min(...lys))} bis ${fly(Math.max(...lys))}`]);
if(meta)rows.push(["Flächenrang",`${meta[0]} von 88 (1 = größtes)`],["Historisch belegt","Teil der 48 Sternbilder bei Ptolemäus"],["Nachbarn mit gemeinsamer Grenze",`${meta[1].length}: ${meta[1].map(conName).join(", ")}`]);
const f=[...(CFACT[c.id]||[]),...(CON_NOTES_EXTRA[c.id]||[])];
const refs=meta||br?`<p class="nt">${br?`<a href="https://simbad.cds.unistra.fr/simbad/sim-id?Ident=HIP+${br[2]}" target="_blank" rel="noopener noreferrer">Stern im CDS/SIMBAD</a>`:""}${meta?` · <a href="https://cdsarc.cds.unistra.fr/vizier/VizieR/constellations.htx" target="_blank" rel="noopener noreferrer">Sternbildgrenzen</a> · <a href="https://assets.press.princeton.edu/chapters/i11144.pdf#page=2" target="_blank" rel="noopener noreferrer">Flächenrang</a>`:""}</p>`:"";
document.getElementById("cvF").innerHTML=`<h3>Daten & Fakten</h3><dl>${rows.map(r=>`<dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd>`).join("")}</dl>${f.length?`<ul>${f.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`:`<p class="nt" style="margin:0">Die Sterne eines Sternbilds wirken nah beieinander, sind aber oft Hunderte Lichtjahre voneinander entfernt.</p>`}${refs}`}
function cvSelUpd(){const box=document.getElementById("cvSel"),S=CV.sel||[];if(!S.length){box.hidden=true;return}box.hidden=false;
if(S.length==1){const n=S[0];box.innerHTML=`<canvas width="128" height="128"></canvas><div><b>${esc(n.name||"Stern ohne Eigennamen")}</b><div>${esc(fly(n.ly))} von der Erde · ${esc(nf(n.mag,1))} mag</div><div class="mut">Tippe einen zweiten Stern an, um den Abstand zu messen.</div><div class="act">${n.o?'<button class="chip" data-a="sky">Am Himmel zeigen</button>':""}</div></div><button class="cvx" aria-label="Auswahl schließen">×</button>`;
const g=box.querySelector("canvas").getContext("2d");starBall(g,`#${n.col.split(",").map(v=>(+v).toString(16).padStart(2,"0")).join("")}`,64,64,26)}
else{const[a,b]=S,d=Math.hypot(...v3.sub(a.p,b.p)),ra=a.o&&a.o.rad,rb=b.o&&b.o.rad;box.innerHTML=`<div><b>${esc(nf(d,d<100?1:0))} Lichtjahre</b> zwischen <b>${esc(a.name||"Stern 1")}</b> und <b>${esc(b.name||"Stern 2")}</b><div class="mut">Selbst mit Lichtgeschwindigkeit wäre man ${esc(nf(d,d<100?1:0))} Jahre unterwegs.</div><div class="act">${ra&&rb?'<button class="chip" data-a="cmp">Größe vergleichen</button>':""}</div></div><button class="cvx" aria-label="Auswahl schließen">×</button>`}}
document.getElementById("cvSel").addEventListener("click",e=>{const S=CV.sel||[];if(e.target.closest(".cvx")){CV.sel=[];cvSelUpd();return}const a=e.target.closest("[data-a]");if(!a)return;
if(a.dataset.a=="sky"&&S[0]&&S[0].o){closeCon();select(S[0].o)}if(a.dataset.a=="cmp"&&S.length==2){closeCon();openSize();$("szTabs").querySelector('[data-m=cmp]').click();cmpA.value=S[0].o.name;cmpB.value=S[1].o.name;cmpKey=""}});
function cvRenderPairs(edges,idx,nodes){
 const list=document.getElementById("cvPairList"),title=document.getElementById("cvPairsTitle");
 title.textContent=`Abstände der Verbindungslinien (${edges.length})`;
 const names=new Map();
 function label(b,v){
   if(!b)return "Stern nicht sicher zugeordnet";
   if(names.has(b))return names.get(b);
   const name=nodes[idx.get(b)]?.name||OBJ.find(o=>o.t==="star"&&v3.dot(o.v,v)>1-1e-8)?.name||`Stern (RA ${nf(b[8],2)} h, Dek. ${nf(b[9],1)}°)`;
   names.set(b,name);return name;
 }
 const rows=edges.map(e=>{const li=document.createElement("li"),name=document.createElement("span"),distance=document.createElement("b");
   name.textContent=label(e.a,e.u)+" / "+label(e.b,e.v);distance.textContent=conDistText(e.d);
   li.append(name,distance);return li});
 if(!rows.length){const li=document.createElement("li");li.textContent="Für dieses Sternbild sind keine Verbindungslinien hinterlegt.";rows.push(li)}
 const missing=edges.filter(e=>e.d==null).length;
 if(missing){const note=document.createElement("li");note.textContent=`${missing} ohne sichere räumliche Distanz: Die Linien bleiben auf der Himmelskarte sichtbar.`;rows.unshift(note)}
 list.replaceChildren(...rows);
}
document.getElementById("cvEdgeToggle").onclick=function(){CV.edgeLabels=!CV.edgeLabels;this.classList.toggle("on",CV.edgeLabels);this.setAttribute("aria-pressed",String(CV.edgeLabels))};
function closeCon(){cvBallEnd();cvStopDragging();CV.auto=false;CV.ty=null;cvAutoBtn();cvEl.hidden=true}
function drawCon(dt){const r=cvc.getBoundingClientRect(),dp=Math.min(devicePixelRatio||1,2),w=r.width,h=r.height;if(!w)return;
if(cvc.width!==Math.round(w*dp)||cvc.height!==Math.round(h*dp)){cvc.width=Math.round(w*dp);cvc.height=Math.round(h*dp)}cvx.setTransform(dp,0,0,dp,0,0);
if(CV.ty!=null&&dt){const k=Math.min(1,dt*.006);CV.yaw+=(CV.ty[0]-CV.yaw)*k;CV.pitch+=(CV.ty[1]-CV.pitch)*k;CV.zoom+=(CV.ty[2]-CV.zoom)*k;if(Math.abs(CV.ty[0]-CV.yaw)<.002&&Math.abs(CV.ty[1]-CV.pitch)<.002&&Math.abs(CV.ty[2]-CV.zoom)<.002){[CV.yaw,CV.pitch,CV.zoom]=CV.ty;CV.ty=null}}
if(CV.auto&&!CV.drag&&dt&&CV.ty==null)CV.yaw+=dt*.00035;

cvBallSync();
// Kippen: positives CV.pitch hebt die Kamera nach Norden (CV.up), wie es die Steuerkugel zeigt; Wisch nach unten hebt sie,
// die vordere Seite des Sternbilds folgt also dem Finger. „Draufsicht“ (pitch 1,4) schaut damit wirklich von oben.
let dir=rotAx(CV.u0,CV.up,CV.yaw);const rt=v3.norm(v3.cross(CV.up,dir));dir=rotAx(dir,rt,-CV.pitch);
const ang=Math.acos(Math.max(-1,Math.min(1,v3.dot(dir,CV.u0)))),bl=Math.min(1,ang/.3),bs=bl*bl*(3-2*bl);CV.dist=CV.d0+(CV.R0-CV.d0)*bs;const cam=v3.add(CV.C,v3.mul(dir,CV.dist)),f=v3.norm(v3.sub(CV.C,cam)),rr=v3.norm(v3.cross(f,rotAx(CV.up,rt,-CV.pitch))),uu=v3.cross(rr,f);
const P0=p=>{const q=v3.sub(p,cam),z=v3.dot(q,f);if(z<=1e-3*CV.d0)return null;return[v3.dot(q,rr)/z,v3.dot(q,uu)/z,z]};let ext=1e-9;for(const n of CV.nodes){const q=P0(n.p);if(q)ext=Math.max(ext,Math.abs(q[0])/(w/2),Math.abs(q[1])/(h/2))}
let earthF=Math.min(w,h)/(2*Math.tan(45*D));
const forward=v3.mul(CV.u0,-1),right=v3.norm(v3.cross(forward,CV.up)),up=v3.cross(right,forward);
const halfW=Math.max(1,w/2-12),halfH=Math.max(1,h/2-12);
for(const [a,b] of CV.lines)for(const i of [a,b]){
 const pos=CV.nodes[i].p,z=v3.dot(pos,forward);
 if(z<=0)continue;
 const x=Math.abs(v3.dot(pos,right)),y=Math.abs(v3.dot(pos,up));
 if(x>0)earthF=Math.min(earthF,halfW*z/x);
 if(y>0)earthF=Math.min(earthF,halfH*z/y);
}
const ff=.8/ext;CV.Ff=CV.Ff?CV.Ff+(ff-CV.Ff)*Math.min(1,(dt||16)*.005):ff;const F=(earthF*(CV.dist/CV.d0)*(1-bs)+CV.Ff*bs)*CV.zoom;if(document.activeElement!==cvRot)cvRot.value=(((CV.yaw/D)%360)+540)%360-180;
const P=p=>{const q=P0(p);if(!q||(bs>.04&&q[2]<CV.dist*.2*bs))return null;return[w/2+q[0]*F,h/2-q[1]*F,q[2]]};
cvx.fillStyle="#03050b";cvx.fillRect(0,0,w,h);
const pts=CV.nodes.map(n=>P(n.p));
if(CV.grid&&bs<.95){const ga=(1-bs),BIG=CV.d0*800,step=CV.amax>.3?10:5,rstep=CV.amax>.3?1:.5;cvx.lineWidth=1;cvx.font="11px Inter,sans-serif";cvx.textBaseline="middle";
const line=(arr,lab)=>{let pr=null,first=null;cvx.beginPath();for(const v of arr){const q=P0(v3.mul(v,BIG));if(!q||q[2]<=0){pr=null;continue}const x=w/2+q[0]*F,y=h/2-q[1]*F;if(pr&&Math.abs(x-pr[0])<w&&Math.abs(y-pr[1])<h)cvx.lineTo(x,y);else cvx.moveTo(x,y);if(!first&&x>4&&x<w-30&&y>12&&y<h-12)first=[x,y];pr=[x,y]}cvx.stroke();if(first&&lab){cvx.fillStyle=`rgba(140,215,255,${.85*ga})`;cvx.fillText(lab,first[0]+3,first[1]-7)}};
cvx.strokeStyle=`rgba(95,200,255,${.28*ga})`;for(let dd=-80;dd<=80;dd+=step){const a=[];for(let hh=0;hh<=24.01;hh+=.1)a.push(vec(hh,dd));line(a,(dd>0?"+":"")+dd+"°")}
for(let hh=0;hh<24;hh+=rstep){const a=[];for(let dd=-88;dd<=88;dd+=2)a.push(vec(hh,dd));line(a,(hh%1?nf(hh,1):hh)+" h")}}
const SL=CV.sel||[],pairLabels=[];if(SL.length==2){const ia=CV.nodes.indexOf(SL[0]),ib=CV.nodes.indexOf(SL[1]),pa=pts[ia],pb=pts[ib];if(pa&&pb){cvx.strokeStyle="#5fe0ff";cvx.lineWidth=2;cvx.setLineDash([6,4]);cvx.beginPath();cvx.moveTo(pa[0],pa[1]);cvx.lineTo(pb[0],pb[1]);cvx.stroke();cvx.setLineDash([]);const d=Math.hypot(...v3.sub(SL[0].p,SL[1].p)),t=`${nf(d,d<100?1:0)} Lj`;cvx.font="600 13px Inter,sans-serif";const tw=cvx.measureText(t).width,mx=(pa[0]+pb[0])/2,my=(pa[1]+pb[1])/2;cvx.fillStyle="rgba(4,18,26,.85)";cvx.fillRect(mx-tw/2-6,my-11,tw+12,22);cvx.fillStyle="#9becff";cvx.textAlign="center";cvx.textBaseline="middle";cvx.fillText(t,mx,my);pairLabels.push([mx-tw/2-6,my-11,mx+tw/2+6,my+11]);cvx.textAlign="left"}}cvx.strokeStyle="rgba(255,217,138,.55)";cvx.lineWidth=1.4;cvx.beginPath();for(const[a,b]of CV.lines){const p=pts[a],q=pts[b];if(p&&q){cvx.moveTo(p[0],p[1]);cvx.lineTo(q[0],q[1])}}cvx.stroke();
const ep=P([0,0,0]);if(ep){cvx.strokeStyle="rgba(95,224,255,.22)";cvx.setLineDash([2,6]);cvx.beginPath();CV.nodes.forEach((n,i)=>{const p=pts[i];if(p&&(n.name||n.mag<3)){cvx.moveTo(ep[0],ep[1]);cvx.lineTo(p[0],p[1])}});cvx.stroke();cvx.setLineDash([]);cvx.fillStyle="#5fa8ff";cvx.beginPath();cvx.arc(ep[0],ep[1],5,0,7);cvx.fill();cvx.font="600 13px Sora,sans-serif";cvx.fillStyle="#fff";cvx.fillText("Erde",ep[0]+8,ep[1]-8)}
CV.hits=[];const order=CV.nodes.map((n,i)=>i).filter(i=>pts[i]).sort((a,b)=>pts[b][2]-pts[a][2]);const placed=pairLabels.slice();cvx.font="12px Inter,sans-serif";cvx.textBaseline="middle";
for(const i of order){const n=CV.nodes[i],p=pts[i],s=Math.max(1.5,(5.2-Math.min(n.mag,5))*1.5);const g=cvx.createRadialGradient(p[0],p[1],0,p[0],p[1],s*3);g.addColorStop(0,`rgba(${n.col},.55)`);g.addColorStop(1,`rgba(${n.col},0)`);cvx.fillStyle=g;cvx.beginPath();cvx.arc(p[0],p[1],s*3,0,7);cvx.fill();cvx.fillStyle=`rgb(${n.col})`;cvx.beginPath();cvx.arc(p[0],p[1],s,0,7);cvx.fill();if((CV.sel||[]).includes(n)){cvx.strokeStyle="#5fe0ff";cvx.lineWidth=2;cvx.beginPath();cvx.arc(p[0],p[1],s+6,0,7);cvx.stroke()}CV.hits.push([p[0],p[1],n])}
for(const i of order.slice().reverse()){const n=CV.nodes[i],p=pts[i];if(!n.name&&n.mag>3)continue;const t=`${n.name||""}${n.name?" · ":""}${fly(n.ly)}`,tw=cvx.measureText(t).width,rc=[p[0]+8,p[1]-7,p[0]+12+tw,p[1]+7];if(rc[2]>w||placed.some(q=>rc[0]<q[2]&&rc[2]>q[0]&&rc[1]<q[3]&&rc[3]>q[1]))continue;placed.push(rc);cvx.fillStyle=n.name?"rgba(235,240,250,.92)":"rgba(170,185,220,.75)";cvx.fillText(t,p[0]+10,p[1])}
if(CV.edgeLabels){
 for(const i of order){const p=pts[i],n=CV.nodes[i],r=Math.max(4,(5.2-Math.min(n.mag,5))*1.5+3);placed.push([p[0]-r,p[1]-r,p[0]+r,p[1]+r])}
 const labels=CV.lines.filter(([i,j])=>!(SL.length===2&&SL.includes(CV.nodes[i])&&SL.includes(CV.nodes[j])))
   .map(([i,j,d])=>({a:pts[i],b:pts[j],d}));
 conDrawDistances(cvx,labels,w,h,placed,60);
}}
function cvStopDragging(){
 for(const id of CV.ptrs.keys())if(cvc.hasPointerCapture?.(id))cvc.releasePointerCapture(id);
 CV.ptrs.clear();CV.drag=null;CV.pin=0;CV.vy=CV.vp=0;
}
cvc.addEventListener("pointerdown",e=>{
 if(e.button!==0)return;
 cvc.setPointerCapture(e.pointerId);CV.auto=false;cvAutoBtn();CV.ty=null;
 CV.ptrs.set(e.pointerId,[e.clientX,e.clientY]);CV.vy=CV.vp=0;
 if(CV.ptrs.size===1)CV.drag={m:0,pinch:false};
 else{const [a,b]=CV.ptrs.values();CV.pin=Math.hypot(a[0]-b[0],a[1]-b[1]);if(CV.drag)CV.drag.pinch=true}
});
cvc.addEventListener("pointermove",e=>{
 if(!CV.ptrs.has(e.pointerId))return;
 const prev=CV.ptrs.get(e.pointerId),dx=e.clientX-prev[0],dy=e.clientY-prev[1];CV.ptrs.set(e.pointerId,[e.clientX,e.clientY]);
 if(CV.ptrs.size>=2){const [a,b]=CV.ptrs.values(),d=Math.hypot(a[0]-b[0],a[1]-b[1]);
  if(CV.pin&&d>0)CV.zoom=Math.max(.3,Math.min(12,CV.zoom*d/CV.pin));CV.pin=d;return;
 }
 if(!CV.drag||CV.drag.pinch)return;
 CV.drag.m+=Math.abs(dx)+Math.abs(dy);if(CV.drag.m<=5)return;
 CV.yaw-=dx*.008;CV.pitch=Math.max(-1.5,Math.min(1.5,CV.pitch+dy*.008));
});
function cvReleasePointer(e,pick){
 if(!CV.ptrs.has(e.pointerId))return;
 CV.ptrs.delete(e.pointerId);if(CV.ptrs.size<2)CV.pin=0;
 if(CV.ptrs.size)return;
 const d=CV.drag;CV.drag=null;CV.vy=CV.vp=0;
 if(!pick||!d||d.pinch||d.m>5)return;
 const r=cvc.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
 let b=null,bd=20;for(const [hx,hy,n] of CV.hits){const q=Math.hypot(hx-x,hy-y);if(q<bd){bd=q;b=n}}
 const sel=CV.sel||[];
 if(b){CV.sel=sel.length===1&&sel[0]!==b?[sel[0],b]:[b];cvSelUpd()}
 else if(sel.length){CV.sel=[];cvSelUpd()}
}
cvc.addEventListener("pointerup",e=>cvReleasePointer(e,true));
cvc.addEventListener("pointercancel",e=>cvReleasePointer(e,false));
cvc.addEventListener("lostpointercapture",e=>cvReleasePointer(e,false));
cvc.addEventListener("wheel",e=>{e.preventDefault();CV.auto=false;cvAutoBtn();CV.ty=null;CV.zoom=Math.max(.3,Math.min(12,CV.zoom*Math.exp(-e.deltaY*.0015)))},{passive:false});
const CVBALL=document.getElementById("cvBall");
const CVBALL_NEAR=document.getElementById("cvBallNear"),CVBALL_FAR=document.getElementById("cvBallFar"),CVBALL_EARTH=document.getElementById("cvBallEarth"),CVBALL_ANGLES=document.getElementById("cvBallAngles");
let cvBallKey="",cvBallDrag=null;
const cvBallSphere=(lng,lat)=>[Math.cos(lat)*Math.sin(lng),Math.sin(lat),Math.cos(lat)*Math.cos(lng)];
const cvBallGrid=[];
for(const phi of [-60,-30,0,30,60])cvBallGrid.push(Array.from({length:73},(_,i)=>cvBallSphere((i*5-180)*D,phi*D)));
for(const lng of [-120,-60,0,60,120,180])cvBallGrid.push(Array.from({length:37},(_,i)=>cvBallSphere(lng*D,(i*5-90)*D)));
function cvBallProject(v,yaw,pitch){
 const a=-yaw,b=-pitch,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
 const x=v[0]*ca+v[2]*sa,z=v[2]*ca-v[0]*sa,y=v[1]*cb+z*sb,depth=z*cb-v[1]*sb;
 return [46+39*x,46-39*y,depth];
}
function cvBallSync(){
 const yaw=Math.atan2(Math.sin(CV.yaw),Math.cos(CV.yaw)),pitch=CV.pitch;
 const deg=n=>Math.round(n/D),key=deg(yaw)+":"+deg(pitch);if(key===cvBallKey)return;cvBallKey=key;
 let far="",near="";const xy=p=>p[0].toFixed(1)+" "+p[1].toFixed(1);
 const part=(a,b,front)=>{const s="M"+xy(a)+"L"+xy(b);if(front)near+=s;else far+=s};
 for(const line of cvBallGrid){
   let a=cvBallProject(line[0],yaw,pitch);
   for(let i=1;i<line.length;i++){
     const b=cvBallProject(line[i],yaw,pitch),f=a[2]>=0,g=b[2]>=0;
     if(f===g)part(a,b,f);else{
       const t=a[2]/(a[2]-b[2]),m=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,0];part(a,m,f);part(m,b,g);
     }a=b;
   }
 }
 CVBALL_NEAR.setAttribute("d",near);CVBALL_FAR.setAttribute("d",far);
 const p=cvBallProject([0,0,1],yaw,pitch);CVBALL_EARTH.setAttribute("cx",p[0].toFixed(1));CVBALL_EARTH.setAttribute("cy",p[1].toFixed(1));
 CVBALL_EARTH.setAttribute("opacity",p[2]>=0?"1":".46");
 CVBALL_ANGLES.textContent=`Drehung ${deg(yaw)}° · Neigung ${deg(pitch)}°`;
}
function cvBallMove(dx,dy){
 CV.auto=false;cvAutoBtn();CV.ty=null;CV.vy=CV.vp=0;
 CV.yaw-=dx;CV.pitch=Math.max(-1.5,Math.min(1.5,CV.pitch+dy));cvBallSync();
}
function cvBallReset(){CV.auto=false;cvAutoBtn();CV.ty=null;CV.vy=CV.vp=0;CV.yaw=0;CV.pitch=0;cvBallSync()}
CVBALL.addEventListener("pointerdown",e=>{
 if(e.button!==0||cvBallDrag)return;
 CVBALL.setPointerCapture(e.pointerId);CVBALL.focus({preventScroll:true});CVBALL.classList.add("dragging");
 cvBallDrag={id:e.pointerId,x:e.clientX,y:e.clientY};cvBallMove(0,0);
});
CVBALL.addEventListener("pointermove",e=>{
 if(!cvBallDrag||cvBallDrag.id!==e.pointerId)return;
 const scale=1.8/Math.max(44,CVBALL.clientWidth),clamp=d=>Math.max(-45,Math.min(45,d));
 cvBallMove(clamp(e.clientX-cvBallDrag.x)*scale,clamp(e.clientY-cvBallDrag.y)*scale);
 cvBallDrag.x=e.clientX;cvBallDrag.y=e.clientY;
});
function cvBallEnd(e){if(!cvBallDrag||(e&&cvBallDrag.id!==e.pointerId))return;cvBallDrag=null;CVBALL.classList.remove("dragging")}
for(const t of ["pointerup","pointercancel","lostpointercapture"])CVBALL.addEventListener(t,cvBallEnd);
addEventListener("blur",()=>cvBallEnd());
CVBALL.addEventListener("keydown",e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 const step=e.shiftKey?.05:.14,k=e.key;
 if(k==="Home"||k==="0")cvBallReset();
 else if(k==="ArrowLeft")cvBallMove(-step,0);else if(k==="ArrowRight")cvBallMove(step,0);
 else if(k==="ArrowUp")cvBallMove(0,step);else if(k==="ArrowDown")cvBallMove(0,-step);else return;
 e.preventDefault();
});
document.getElementById("cvBallReset").onclick=cvBallReset;
const cvRot=document.getElementById("cvRot");cvRot.oninput=()=>{CV.auto=false;cvAutoBtn();CV.ty=null;CV.vy=0;CV.yaw=+cvRot.value*D};
function cvAutoBtn(){const b=document.getElementById("cvAuto");if(b){b.classList.toggle("on",!!CV.auto);b.setAttribute("aria-pressed",String(!!CV.auto));b.textContent=CV.auto?"Drehen stoppen":"Automatisch drehen"}}
document.getElementById("cvAuto").onclick=()=>{CV.auto=!CV.auto;CV.ty=null;cvAutoBtn()};
document.getElementById("cvL1").onclick=()=>{CV.auto=false;cvAutoBtn();CV.ty=[CV.yaw+Math.PI/6,CV.pitch,CV.zoom]};document.getElementById("cvR1").onclick=()=>{CV.auto=false;cvAutoBtn();CV.ty=[CV.yaw-Math.PI/6,CV.pitch,CV.zoom]};
document.getElementById("cvGrid").onclick=e=>{CV.grid=!CV.grid;e.currentTarget.classList.toggle("on",CV.grid);e.currentTarget.setAttribute("aria-pressed",CV.grid)};
document.getElementById("cvTop").onclick=()=>{CV.auto=false;cvAutoBtn();CV.ty=[CV.yaw,1.4,1]};
document.getElementById("cvEarth").onclick=()=>{CV.auto=false;cvAutoBtn();CV.vy=CV.vp=0;CV.ty=[Math.round(CV.yaw/(2*Math.PI))*2*Math.PI,0,1]};
document.getElementById("cvSide").onclick=()=>{CV.auto=false;cvAutoBtn();CV.vy=CV.vp=0;CV.ty=[Math.round(CV.yaw/(2*Math.PI))*2*Math.PI+Math.PI/2,0,1]};
document.getElementById("closeCon").onclick=closeCon;

/* Quelle: gemeinsam/programm/05-animationsschleife.js */
/* ---------- Schleife ---------- */
const clock=$("clock"),locl=$("locl");
let last=performance.now(),tick=-1e9;
// Bildrate halten: bei Ruckeln die Auflösung der Zeichenfläche senken, bei Luft wieder anheben
let FDT=16.67;const ek=a=>REDUCED.matches?1:1-Math.pow(1-a,FDT/16.67);let last0=performance.now(),pfE=16,pfN=0,pfUp=0,pfS=0,pfR=0;
function perfTune(dt){if(dt>250||document.hidden)return;pfE+=(dt-pfE)*.05;pfN++;if(pfN<45)return;const mx=Math.min(devicePixelRatio||1,Q.dpr);
if(pfE>22&&DPR>1){DPRC=Math.max(1,DPR-.25);size();pfN=0;pfUp=0;if(pfR)pfS++;pfR=0}else if(pfE<17.5&&DPR<mx&&pfS<2){if(++pfUp>600){DPRC=Math.min(mx,DPR+.25);size();pfN=0;pfUp=0;pfR=1}}else{pfUp=0;if(pfN>300)pfR=0}}
/* Bildrate nach Qualitätsstufe: Bewegt sich etwas (Eingabe, Kamerafahrt, Zeitraffer, Sternschnuppen), zeichnet die Karte
   mit Q.fps, in Ruhe nur mit Q.idleFps. „Bewegt“ heißt: Die Kamera hat sich seit dem letzten Bild verändert (sceneSig),
   damit jede weiche Überblendung von selbst als Bewegung zählt. Auf der Stufe „Hoch“ zeichnet sie wie bisher jedes Bild. */
let lastInput=0,sceneSigPrev="",sceneMoving=true,pacedPrev=false;
for(const type of ["pointerdown","pointermove","wheel","keydown"])addEventListener(type,()=>{lastInput=performance.now()},{capture:true,passive:true});
function sceneSig(){
 const r=v=>Math.round(v*1e3);
 return [st.az,st.alt,st.fov,KT,ORBY,ROT,sysZ,sysOff[0],sysOff[1],CX,CY,compactMix,focus?.mul??0,zoomEdge.visual,W,H,
  gv.x,gv.y,gv.z,szCur,CV.yaw,CV.pitch,CV.zoom,mv.yaw,mv.pitch,mv.zoom].map(r).join(",")+(st.sel?.name||"")+(focus?.i??"")+(cvEl.hidden?0:1)+(galEl.hidden?0:1)+(szEl.hidden?0:1)+(mapEl.hidden?0:1);
}
function sceneBusy(now){
 return sceneMoving||now-lastInput<1200||ptr.size>0||!!(diveSt||ascSt||solarArrival||focus?.flight)||(!st.live&&st.speed!==0)||SKY_METEORS.length>0;
}
function loop(now){advanceClock();
if(Q.idleFps<60&&$("lab").hidden&&!(BH3.full||!MODEL.hidden||QSIM.on)&&!document.hidden){const busy=sceneBusy(now),want=1000/(busy?Q.fps:Q.idleFps);if(now-last0<want-3){requestAnimationFrame(loop);return}pacedPrev=!busy||Q.fps<60}
const dtm=Math.min(100,Math.max(0,now-last));last=now;if(!$("lab").hidden){last0=now;labFrame(now,dtm);requestAnimationFrame(loop);return}if(BH3.full||!MODEL.hidden||QSIM.on||JR.cover){last0=now;requestAnimationFrame(loop);return}SYSV.on=false;if(!pacedPrev)perfTune(now-last0);FDT=Math.min(100,Math.max(1,now-last0));last0=now;SUN.v=astSunJ2000(st.simT);updateSkyBodies();
if(camFlight)camFlightStep(now);else{
if(st.goto&&!(st.sel&&st.track)){let d=((st.goto[0]-st.az+540)%360)-180;st.az=(st.az+d*ek(.1)+360)%360;st.alt+=(st.goto[1]-st.alt)*ek(.1);if(Math.abs(d)<.3&&Math.abs(st.goto[1]-st.alt)<.3)st.goto=null}
evFollowStep();if(st.sel&&st.track){setup();const[a,z]=altaz(st.sel.v);let d=((z-st.az+540)%360)-180;st.az=(st.az+d*ek(.12)+360)%360;st.alt+=(Math.max(-85,Math.min(89.5,a))-st.alt)*ek(.12)}
st.fov+=(st.tfov-st.fov)*ek(.07)}if(orbitTarget!==null){KT+=(orbitTarget-KT)*ek(.13);if(Math.abs(orbitTarget-KT)<.002){KT=orbitTarget;orbitTarget=null}}if(rollTarget!==null){const d=turnDelta(rollTarget-ROT);ROT+=d*ek(.13);if(Math.abs(d)<.002){ROT=rollTarget;rollTarget=null}}const solar=st.sel===SUN&&sysMode()&&st.fov<12;const earthFlight=solar&&focus?.flight?.earth?focus.flight:null;
if(earthFlight)compactMix=REDUCED.matches?0:earthFlight.mix*(1-sceneEase((earthFlight.age-450)/670));
else compactMix+=((solar&&orbitCompact&&(!focus||focus.sun)&&!orbitInner?1:0)-compactMix)*ek(.13);if(compactMix<.001)compactMix=0;if(compactMix>.999)compactMix=1;document.body.classList.toggle("solar",solar);$("orbitControls").hidden=!solar||!!focus;syncSolarUI(solar);
if(!REDUCED.matches&&!ptr.size&&Math.abs(vel[0])+Math.abs(vel[1])>.01){pan(vel[0]*dtm,vel[1]*dtm);const fr=Math.exp(-dtm/135);vel=[vel[0]*fr,vel[1]*fr]}
if(!cvEl.hidden)drawCon(dtm);else if(!galEl.hidden)drawGal(dtm);else if(!szEl.hidden){if(szMode=="cmp")drawCmp();else drawSize(now/1000)}else if(mapEl.hidden){frame();const fallback=$("skyFallback");if(!fallback.hidden)fallback.hidden=true;if(window.skyReady){if(introWanted())introStart();window.skyReady()}sceneFlight(FDT);}else drawMap(dtm);
if(now-tick>500){tick=now;const d=new Date(st.simT);syncTimeDock(d);locl.textContent=locName;$("viewStatus").textContent=sysMode()&&!camFlight?(st.sel.t==="bh"?"Systemansicht · Schwarzes Loch vergrößert":orbitInspection&&!focus?"Bahnneigungen · Seitenansicht der Ekliptik":"Systemansicht · Maßstab der Bahnen"):"Azimut "+nf(st.az)+"° · Höhe "+nf(st.alt)+"° · "+nf(st.fov)+"° Blickfeld · "+(st.real?"Beobachtung":"Atlas");if(!$("p-time").hidden)setTT(st.simT-Date.now());else if(!$("p-loc").hidden)drawDN();setup();nowLine()}
{const sig=sceneSig();sceneMoving=sig!==sceneSigPrev;sceneSigPrev=sig}
requestAnimationFrame(loop)}
requestAnimationFrame(loop);
SUN.v=astSunJ2000(st.simT);st.az=180;st.alt=35;setup();
// „Kompakte Abstände“ ist eine Einstellung unter Ansicht → Sonnensystem und bleibt beim Wiederkommen erhalten;
// „Innere Planeten“ ist eine Kamera-Voreinstellung und wird wie bisher bei jeder Auswahl zurückgesetzt.
function openSolar(flyIn=false){
 select(SUN);info.hidden=true;st.fov=st.tfov=2.2;orbitInner=false;compactMix=orbitCompact?1:0;
 solarArrival=flyIn&&!REDUCED.matches?{age:0,duration:1540,from:.30}:null;
 sysZ=solarArrival?.from??1;sysZt=1;sysOff=sysOffT=[0,0];orbitTarget=null;syncOrbit();
}
function orbitPressed(el,on){if(!el)return;el.classList.toggle("on",on);el.setAttribute("aria-pressed",String(on))}
// Die Schalter stehen in Ansicht → Sonnensystem, „Innere Planeten“ in der Kamera-Leiste; alle zeigen ihren Zustand.
function syncOrbit(){
 const inner=$("orbitInner");
 orbitPressed($("orbitTilt"),!!orbitInspection);orbitPressed($("orbitScale"),orbitCompact&&!orbitInner);orbitPressed(inner,orbitInner);
 inner.querySelector("span").textContent=orbitInner?"Alle Planeten":"Innere Planeten";
 inner.title=orbitInner?"Wieder alle Planeten zeigen":"Merkur bis Mars maßstäblich heranholen";
 $("orbitHint").textContent="Ein Finger: um die Sonne drehen und kippen · Zwei Finger: zoomen · "+(orbitInspection?"Seitenansicht: Ekliptik und reale Neigungen":"Reale Bahnneigungen")+" · Körper vergrößert";
}
/* Qualitätsstufe zur Laufzeit wechseln (Einstellungen & Hilfe). Wirkt sofort; die Zwischenspeicher der Planeten werden neu gefüllt. */
function setQuality(id){
 if(!Object.hasOwn(Q_LEVELS,id)||id===Q.id)return;
 Object.assign(Q,Q_LEVELS[id]);try{localStorage.setItem("sky-quality",id)}catch(e){}
 DPRC=9;pfS=0;size();GLP.cache={};GLP.flightCache={};sysBgKey="";planetCache.clear();sceneSigPrev="";
 if(Q.preload)Object.keys(TEXF).forEach((n,i)=>setTimeout(()=>loadTex(n),i*90));
 syncQuality();
}
const QUALITY_HELP={spar:"Für einfache Handys: ruhigeres Zeichnen, einfachere Planeten, weniger Hintergrundpunkte.",mittel:"Für die meisten Geräte: alle Sterne, Planeten in 3D, hochaufgelöste Oberflächen in der Nahansicht.",hoch:"Volle Auflösung und alle Effekte, Oberflächen vorab geladen."};
function syncQuality(){
 for(const b of $("qualitySeg").children){const on=b.dataset.q===Q.id;b.classList.toggle("on",on);b.setAttribute("aria-checked",String(on))}
 $("qualityHelp").textContent=QUALITY_HELP[Q.id];
}
$("qualitySeg").onclick=e=>{const b=e.target.closest("[data-q]");if(b)setQuality(b.dataset.q)};
syncQuality();
$("orbitTilt").onclick=()=>{
 if(orbitInspection){leaveOrbitInspection(true);return}
 camClear(false);
 orbitInspection={pitch:orbitTarget??KT,roll:ROT};
 ROT=0;orbitTarget=0;rollTarget=null;
 syncOrbit();
};
function leaveOrbitInspection(restore){
 if(!orbitInspection)return;
 const before=orbitInspection;orbitInspection=null;
 if(restore){ROT=before.roll;orbitTarget=before.pitch}
 syncOrbit();
}
// Draufsicht und zurück in die Schrägansicht
$("orbitTop").onclick=()=>{leaveOrbitInspection(false);orbitTarget=KT>.9?.32:1};$("orbitInner").onclick=()=>{solarArrival=null;orbitInner=!orbitInner;sysZt=orbitInner?18:1;sysOffT=[0,0];syncOrbit()};$("orbitScale").onclick=()=>{if(orbitInner){orbitInner=false;sysZt=1;orbitCompact=true}else orbitCompact=!orbitCompact;solarArrival=null;syncOrbit()};openSolar(true);

const uiRail=$("sysbar"),uiRow=$("sysRow"),uiZoom=$("zoomCtl");
const uiDayFormat=new Intl.DateTimeFormat("de-DE",{day:"numeric",month:"short",year:"numeric"}),uiClockFormat=new Intl.DateTimeFormat("de-DE",{hour:"2-digit",minute:"2-digit"});
let uiSolarMode=null,uiFocusIndex=null,uiInfoOpen=null,uiRailHeight=-1,uiTopView=null,uiInner=null,uiTimeKey="";
const uiPlanets=[{i:-1,name:"Sonne",color:"#ffd98a"},...SYS.Sonne.b.map((b,i)=>({i,b,name:b[0],color:b[7]})).filter(x=>x.b[6]==="p"||x.b[6]==="d"||x.name==="Mond")];
for(const {i,name,color,b} of uiPlanets){
 const button=document.createElement("button"),dot=document.createElement("i");
 button.className="pchip";button.type="button";button.dataset.body=i;if(b?.[6]==="d"){button.dataset.family="dwarf";button.title=name+" · Zwergplanet"}
 dot.style.setProperty("--c",color);dot.setAttribute("aria-hidden","true");button.append(dot,name);
 button.onclick=()=>{if(i<0){if(focus)unfocus(true);else if(!info.hidden)info.hidden=true}else selBody(i)};
 uiRow.append(button);
}
function uiRailArrows(){
 const x=uiRow.scrollLeft;
 $("pL").hidden=x<=2;$("pR").hidden=x+uiRow.clientWidth>=uiRow.scrollWidth-2;
}
uiRow.addEventListener("scroll",uiRailArrows,{passive:true});
function scrollSolarRow(direction){
 uiRow.scrollBy({left:uiRow.clientWidth*.55*direction,behavior:REDUCED.matches?"instant":"smooth"});
}
$("pL").onclick=()=>scrollSolarRow(-1);$("pR").onclick=()=>scrollSolarRow(1);
// Im Sonnensystem erscheint über der Zeitleiste die Reihe der Himmelskörper
function syncSolarUI(solar){
 if(solar!==uiSolarMode){
  uiSolarMode=solar;
  uiRail.hidden=!solar;
  $("home").setAttribute("aria-pressed",String(solar));
  $("skyBack").setAttribute("aria-pressed",String(!solar));
  if(solar)requestAnimationFrame(uiRailArrows);
 }
 if(!solar){if(uiInfoOpen){uiInfoOpen=false;document.body.classList.remove("ui-info-open")}if(uiRailHeight!==0){uiRailHeight=0;document.documentElement.style.setProperty("--solar-ui-h","0px")}return}
 const index=focus?.i??-1,showInfo=!info.hidden;
 if(uiInfoOpen!==showInfo){uiInfoOpen=showInfo;document.body.classList.toggle("ui-info-open",showInfo)}
 const topView=(orbitTarget??KT)>.9;if(uiTopView!==topView){uiTopView=topView;orbitPressed($("orbitTop"),topView)}
 if(uiInner!==orbitInner){uiInner=orbitInner;syncOrbit()}
 if(uiFocusIndex!==index){uiFocusIndex=index;for(const b of uiRow.children)b.setAttribute("aria-pressed",String(+b.dataset.body===index))}
 if(uiRailHeight!==uiRail.offsetHeight){uiRailHeight=uiRail.offsetHeight;document.documentElement.style.setProperty("--solar-ui-h",uiRailHeight+8+"px")}
}
// Zeitleiste unten: Datum, Uhrzeit, Tempo und Wiedergabe, in jeder Szene gleich
function syncTimeDock(d){
 d=d||new Date(st.simT);
 const today=new Date().toDateString()===d.toDateString(),day=today?"Heute":uiDayFormat.format(d),time=uiClockFormat.format(d),playing=!st.live&&st.speed!==0,speed=st.live?"Live":formatSimSpeed(st.speed),key=day+time+speed;
 if(key===uiTimeKey)return;uiTimeKey=key;
 clock.innerHTML=`<span class="tDay">${esc(day)},</span> <span class="tClock">${esc(time)}</span>`;
 $("tSpeed").innerHTML=(st.live?'<i class="live" aria-hidden="true"></i>':"")+esc(speed);
 $("tNow").hidden=st.live;
 const label=playing?"Zeitraffer anhalten":"Zeitraffer starten";
 $("tPlay").setAttribute("aria-label",label);$("tPlay").title=label+" (Leertaste)";
 $("tPlay").querySelector("use").setAttribute("href",playing?"#i-pause":"#i-playb");$("tPlay").classList.toggle("on",playing);
 $("tBack").disabled=!st.live&&st.speed<=SIM_STEPS[0];
 $("tFwd").disabled=!st.live&&st.speed>=SIM_STEPS[SIM_STEPS.length-1];
 $("timeBtn").setAttribute("aria-label",`Zeit einstellen. Angezeigt: ${day}, ${time} Uhr, ${speed}`);
}
function uiSetSpeed(speed,live=false){
 setSim(live?Date.now():st.simT,speed,live);
 syncSpeeds();syncDt();setTT(st.simT-Date.now());uiTimeKey="";syncTimeDock();
}
// Start: am Himmel 10 Minuten pro Sekunde, im Sonnensystem ein Tag pro Sekunde
$("tPlay").onclick=()=>uiSetSpeed(st.live||st.speed===0?(uiSolarMode?86400:600):0);
$("tBack").onclick=()=>{const cur=st.live?1:st.speed,v=[...SIM_STEPS].reverse().find(x=>x<cur);if(v!=null)uiSetSpeed(v)};
$("tFwd").onclick=()=>{const cur=st.live?1:st.speed,v=SIM_STEPS.find(x=>x>cur);if(v!=null)uiSetSpeed(v)};
// „Jetzt“ beendet auch ein geöffnetes Ereignis (samt geliehenem Beobachtungsort)
$("tNow").onclick=$("liveBtn").onclick=()=>{uiSetSpeed(1,true);if(evActive)evHideCard()};
addEventListener("resize",uiRailArrows);
syncTimeDock();

/* Quelle: sternkarte/programm/08-kamerafahrten.js */
/* ---------- Kamerafahrten und Fokus-Einblendung ----------
   Ein angetipptes Objekt am Himmel wird angeflogen statt angesprungen: Die Blickrichtung folgt dem Großkreis
   (Kugelinterpolation), weich beschleunigt und abgebremst. Liegt das Ziel weit entfernt, zoomt die Kamera unterwegs
   heraus, damit Start und Ziel gemeinsam im Bild sind, und erst gegen Ende wieder hinein. Während der Fahrt erscheint
   der Name groß mit Kerndaten; die Objektkarte gleitet bei der Ankunft herein. Jede Eingabe übernimmt sofort.
   Bei reduzierter Bewegung (Systemeinstellung) springt die Kamera wie bisher. */
// camFlight und focusTimer stehen in 02-planetarium-eingabe.js: select() braucht sie schon beim Start (openSolar).
const camEase=u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;
const camDir=(az,alt)=>[Math.cos(alt*D)*Math.sin(az*D),Math.cos(alt*D)*Math.cos(az*D),Math.sin(alt*D)];
const camAzAlt=v=>[(Math.atan2(v[0],v[1])/D+360)%360,Math.asin(Math.max(-1,Math.min(1,v[2])))/D];
function camTarget(o){setup();const[a,z]=altaz(o.v);return camDir(z,Math.max(-85,Math.min(89.5,a)))}
function camFlyTo(o,fov1,done){
 const v0=camDir(st.az,st.alt),v1=camTarget(o),ang=Math.acos(Math.max(-1,Math.min(1,v0[0]*v1[0]+v0[1]*v1[1]+v0[2]*v1[2])))/D,fov0=st.fov;
 const dur=Math.max(950,Math.min(2600,650+ang*10+Math.abs(Math.log(fov0/fov1))*210));
 // In der Mitte der Fahrt sollen Start und Ziel zugleich zu sehen sein: so weit heraus, wie der Winkel verlangt
 const need=Math.min(SKY_MAX_FOV*.9,ang*1.25+fov1);
 camFlight={o,t0:performance.now(),dur,az0:st.az,alt0:st.alt,fov0,fov1,bump:Math.max(0,Math.log(need/Math.max(fov0,fov1))),done};
 st.goto=null;st.track=false;st.tfov=fov1;
 return dur;
}
function camFlightStep(now){
 const f=camFlight,u=Math.min(1,(now-f.t0)/f.dur),e=camEase(u),v0=camDir(f.az0,f.alt0),v1=camTarget(f.o);
 const dot=Math.max(-1,Math.min(1,v0[0]*v1[0]+v0[1]*v1[1]+v0[2]*v1[2])),om=Math.acos(dot);let v=v1;
 if(om>1e-4){const s=Math.sin(om),k0=Math.sin((1-e)*om)/s,k1=Math.sin(e*om)/s;v=[v0[0]*k0+v1[0]*k1,v0[1]*k0+v1[1]*k1,v0[2]*k0+v1[2]*k1]}
 [st.az,st.alt]=camAzAlt(v);st.alt=Math.max(-85,Math.min(89.5,st.alt));
 // Blickfeld logarithmisch, Hineinzoomen erst nach dem ersten Fünftel der Fahrt
 const ez=camEase(Math.max(0,Math.min(1,(u-.18)/.82)));
 st.fov=Math.exp(Math.log(f.fov0)*(1-ez)+Math.log(f.fov1)*ez+f.bump*Math.sin(Math.PI*u));st.tfov=f.fov1;
 if(u>=1){camFlight=null;st.fov=st.tfov=f.fov1;st.track=true;f.done?.()}
}
// Eingaben (Ziehen, Mausrad, Tasten) beenden die Fahrt: Die Karte erscheint dann sofort
function camFlightCancel(){if(!camFlight)return;camFlight=null;st.tfov=st.fov;if(st.sel&&info.hidden&&info.dataset.pending==="1"){delete info.dataset.pending;info.hidden=false}}
/* Fokus-Einblendung: Art, Name und zwei, drei Kerndaten, groß und ruhig über dem Bild */
function focusEl(){return document.getElementById("focusTitle")}
function focusFacts(o){
 if(o.t==="star")return{kind:"Fixstern"+(o.con?" · "+o.con:""),facts:[o.dist?fly(o.dist):"",o.rad?nf(o.rad,o.rad<1?2:o.rad<10?1:0)+" × Sonnenradius":"",Number.isFinite(o.mag)?nf(o.mag,2)+" mag":""]};
 if(o.t==="bh")return{kind:o.mass>1e5?"Supermassereiches Schwarzes Loch":"Stellares Schwarzes Loch",facts:[fly(o.dist),fmass(o.mass)]};
 if(o.t==="qso")return{kind:"Quasar · aktiver Galaxienkern",facts:["z = "+nf(o.z,2),"Licht "+nf(o.lt/1e9,1)+" Mrd. Jahre unterwegs"]};
 if(o.t==="skybody")return{kind:o.name==="Mond"?"Mond · am Himmel":"Planet · am Himmel",facts:[fkm(o.au*AU_KM),nf(o.phase*100)+" % beleuchtet"]};
 return{kind:"",facts:[]};
}
function focusShow(name,kind,facts,ms=3200){
 const el=focusEl();if(!el)return;clearTimeout(focusTimer);
 el.querySelector(".ftKind").textContent=kind;el.querySelector(".ftName").textContent=name;
 el.querySelector(".ftFacts").replaceChildren(...facts.filter(Boolean).map(t=>{const s=document.createElement("span");s.textContent=t;return s}));
 el.hidden=true;void el.offsetWidth;el.hidden=false;
 focusTimer=setTimeout(()=>{el.hidden=true},ms);
}
function focusHide(){const el=focusEl();clearTimeout(focusTimer);if(el&&!el.hidden)el.hidden=true}
// Anflug am Himmel mit Einblendung; done läuft bei der Ankunft (Karte zeigen, 3D-Ansicht öffnen)
function camFlyFocus(o,fov1,done){
 const dur=camFlyTo(o,fov1,()=>{if(info.dataset.pending==="1"){delete info.dataset.pending;info.hidden=false}done?.()}),F=focusFacts(o);
 // Karte sofort verbergen (ohne Ausblenden): showInfo hat sie eben schon gefüllt und angezeigt
 info.dataset.pending="1";info.style.transition="none";info.hidden=true;void info.offsetWidth;info.style.transition="";
 clearTimeout(focusTimer);focusTimer=setTimeout(()=>focusShow(o.name,F.kind,F.facts,dur*.55+2600),Math.max(0,dur*.45));
}

/* Quelle: sternkarte/programm/09-himmel-gl.js */
/* ---------- Himmel: Atmosphäre nach Sonnenstand, Milchstraße als Leuchtband, Horizont-Silhouette ----------
   Eine WebGL-Zeichenfläche (#skygl) liegt unter der Sternkarte und wird im selben Bild gezeichnet. Für jeden Bildpunkt
   wird die stereografische Projektion von pj() umgekehrt: Bildpunkt → Blickrichtung (J2000) → Höhe über dem Horizont,
   Richtung zur Sonne, galaktische Länge und Breite. Daraus entstehen Tagblau mit Sonnenglanz, Dämmerungsglühen auf der
   Sonnenseite, Erdschatten und Venusgürtel gegenüber, die Lichtglocke einer Stadt und die Milchstraße mit Sternwolken,
   hellerem Zentrum im Schützen, Großem Riss, Kohlensack und den Magellanschen Wolken. Das ist ein anschauliches Modell,
   kein Strahlungstransport. Die Tagfarben bleiben bewusst gedämpft, damit Beschriftungen lesbar bleiben.
   Ohne WebGL (oder ohne hohe Rechengenauigkeit im Shader) zeichnet frame() wie bisher Verlauf und Punkte. */
const SKYGL={st:0,c:null,gl:null,u:null,on:false};
const SKYGL_FS=`precision highp float;
uniform vec2 uRes;uniform vec4 uView;uniform mat3 uN,uAt,uGt;uniform vec3 uSun;uniform vec4 uP,uQ;
float hs(vec2 i){vec2 m=mod(i,289.);float h=mod((m.x*34.+1.)*m.x,289.);h=mod(((h+m.y)*34.+1.)*(h+m.y),289.);return h/289.;}
float gd(vec2 i,vec2 f){float h=hs(i)*6.2832;return dot(vec2(cos(h),sin(h)),f);}
float n2(vec2 p,float P){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);float a=mod(i.x,P),b=mod(i.x+1.,P);
 return .5+.8*mix(mix(gd(vec2(a,i.y),f),gd(vec2(b,i.y),f-vec2(1.,0.)),u.x),mix(gd(vec2(a,i.y+1.),f-vec2(0.,1.)),gd(vec2(b,i.y+1.),f-vec2(1.,1.)),u.x),u.y);}
float fbm(vec2 p,float P){float s=0.,a=.5,t=0.;for(int i=0;i<5;i++){if(float(i)>=uQ.x)break;s+=a*n2(p,P);t+=a;p=p*2.+vec2(17.,9.7);P*=2.;a*=.5;}return s/t;}
float blob(vec3 g,vec3 c,float s){return exp(-(1.-dot(g,c))/s);}
void main(){
 vec2 css=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uView.w;
 vec3 v,col;float alt=1.,hA=1.5708;
 // Weltraum (Systemansicht): Perspektive mit deren Kamera, keine Atmosphäre, nur Milchstraße auf fast schwarzem Grund
 if(uQ.z>.5){v=normalize(uN*vec3((css-uView.xy)/uView.z,1.));col=vec3(.004,.007,.018);}
 else{
 vec2 q=vec2(css.x-uView.x,uView.y-css.y)/uView.z;
 float r2=dot(q,q),z=(4.-r2)/(4.+r2);
 v=normalize(uN*vec3(q*(1.+z)*.5,z));vec3 hz=v*uAt;
 alt=asin(clamp(hz.z,-1.,1.));hA=max(alt,0.);float up=pow(sin(hA),.45);
 float day=uP.x,sAlt=asin(clamp(uSun.z,-1.,1.))*57.29578,gp=max(dot(hz,uSun),0.);
 vec3 night=mix(vec3(.034,.052,.11),vec3(.008,.014,.04),up);
 vec3 dayc=mix(vec3(.37,.49,.65),vec3(.07,.20,.47),up)+vec3(1.,.95,.84)*(pow(gp,24.)*.5+pow(gp,5.)*.12);
 col=mix(night,dayc,day*day*(3.-2.*day));
 vec2 hd=hz.xy/max(length(hz.xy),1e-4),sd=uSun.xy/max(length(uSun.xy),1e-4);
 float ca=dot(hd,sd),toward=pow(max(ca*.5+.5,0.),2.5),away=pow(max(.5-ca*.5,0.),2.);
 float tw=smoothstep(-18.,-3.,sAlt)*(1.-smoothstep(3.,14.,sAlt))*uP.y,kd=5.5+max(0.,-sAlt)*.55;
 vec3 glow=mix(vec3(1.,.34,.09),vec3(1.,.80,.50),smoothstep(0.,.3,hA));
 col+=glow*tw*(exp(-hA*kd)*toward*.9+exp(-hA*12.)*.12);
 float sh=(1.5+max(0.,-sAlt))*.01745,vb=smoothstep(-9.,-1.,sAlt)*(1.-smoothstep(1.,5.,sAlt))*uP.y;
 col+=vec3(.80,.44,.58)*vb*exp(-pow((alt-sh-.07)/.06,2.))*away*.3;
 col=mix(col,col*vec3(.45,.52,.80),vb*(1.-smoothstep(sh-.012,sh+.012,alt))*away*.6*step(0.,alt));
 col+=vec3(.42,.27,.15)*uP.w*exp(-hA*3.2)+vec3(.05,.045,.06)*uP.w+vec3(1.,.55,.28)*uQ.y*exp(-hA*7.)*.45;
 }
 if(uP.z>.002){
  vec3 g=v*uGt;float l=atan(g.y,g.x),b=asin(clamp(g.z,-1.,1.)),lb=abs(l);
  float w=.12+.10*exp(-lb*lb/.45),band=exp(-b*b/(w*w)),bulge=exp(-l*l/.26-b*b/.03),disk=.30+.70*exp(-lb/1.3);
  float mc=blob(g,vec3(.15253,-.82576,-.543),.0016)*.75+blob(g,vec3(.3876,-.60125,-.69876),.0006)*.45;
  if(band*disk+bulge+mc>.004){ // Rauschen nur dort rechnen, wo Milchstraße oder Magellansche Wolken sichtbar sind
   float cl=fbm(vec2(l*6.3662,b*15.),40.),du=fbm(vec2(l*9.2309+3.,b*26.-2.3),58.);
   float rift=exp(-pow((b-.025)/.035,2.))*smoothstep(-.45,.08,l)*(1.-smoothstep(1.15,1.6,l));
   float I=band*disk*(.35+.9*cl)+bulge*(.7+.45*cl);
   I*=1.-.75*rift*smoothstep(.32,.66,du);
   I*=1.-.38*smoothstep(.55,.85,du)*band;
   I*=1.-.65*exp(-(pow(l+1.0297,2.)+pow(b+.0175,2.))/.0012);
   vec3 c=mix(vec3(.70,.78,1.),vec3(1.,.86,.66),clamp(bulge+.3*exp(-lb/1.4),0.,1.));
   col+=(c*I+vec3(.80,.84,1.)*mc*(.75+.5*cl))*uP.z*.2*(.35+.65*smoothstep(0.,.35,hA));
  }
 }
 if(uQ.z<.5)col*=1.-.45*smoothstep(0.,.2,-alt);
 col+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;
 gl_FragColor=vec4(col,1.);
}`;
function skyGLInit(){
 SKYGL.st=-1;
 try{
  const c=document.createElement("canvas");c.id="skygl";c.hidden=true;c.setAttribute("aria-hidden","true");
  const gl=c.getContext("webgl",{alpha:false,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:false,powerPreference:"low-power"});
  if(!gl)return;
  // Ohne hohe Genauigkeit im Fragment-Shader rauscht das Muster der Milchstraße sichtbar: dann lieber der bisherige Himmel
  const hp=gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT);if(!hp||hp.precision<16)return;
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o};
  const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,"attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}"));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,SKYGL_FS));
  gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(pr));gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const al=gl.getAttribLocation(pr,"a");gl.enableVertexAttribArray(al);gl.vertexAttribPointer(al,2,gl.FLOAT,false,0,0);
  const u={};for(const k of ["uRes","uView","uN","uAt","uGt","uSun","uP","uQ"])u[k]=gl.getUniformLocation(pr,k);
  c.addEventListener("webglcontextlost",e=>{e.preventDefault();SKYGL.st=-1;SKYGL.on=false;c.hidden=true;sceneSigPrev=""});
  cv.before(c);Object.assign(SKYGL,{c,gl,u,st:1});
 }catch(e){console.warn("Himmel ohne WebGL-Schicht:",e)}
}
const skyFlat=m=>new Float32Array([m[0][0],m[0][1],m[0][2],m[1][0],m[1][1],m[1][2],m[2][0],m[2][1],m[2][2]]);
// Stärke der Milchstraße, der Lichtglocke und des Rundum-Leuchtens bei totaler Sonnenfinsternis (auch für skyAtmoRGB)
function skyLightParams(day){
 const mw=!st.lay.mw?0:(st.real?[1,.45,.1,0][st.pollution]*Math.max(0,1-day/.3)**2:1-.5*day)*(st.hl?.35:1);
 const lp=st.real?[.1,.45,.8,1.2][st.pollution]*(1-day):0,ring=sunAlt>-1?Math.max(0,(skyEclipse.obsc-.95)/.05):0;
 return{mw,lp,ring};
}
// Zeichnet den Himmelshintergrund; false = nicht möglich, dann zeichnet frame() Verlauf und Punkte wie bisher
function skyGLFrame(day,show){
 if(!show||!(Q.skyRes>0)){if(SKYGL.c&&!SKYGL.c.hidden)SKYGL.c.hidden=true;return SKYGL.on=false}
 if(!SKYGL.st)skyGLInit();if(SKYGL.st!==1)return SKYGL.on=false;
 const {c,gl,u}=SKYGL,k=Math.min(DPR,Q.skyRes),w=Math.max(1,Math.round(W*k)),h=Math.max(1,Math.round(H*k));
 if(c.width!==w||c.height!==h){c.width=w;c.height=h}
 gl.viewport(0,0,w,h);
 gl.uniform2f(u.uRes,w,h);gl.uniform4f(u.uView,CX,CY,SC,w/W);
 gl.uniformMatrix3fv(u.uN,false,skyFlat(M));gl.uniformMatrix3fv(u.uAt,false,skyFlat(A));gl.uniformMatrix3fv(u.uGt,false,skyFlat(GT));
 const s=ap(A,SUN.v),L=skyLightParams(day);gl.uniform3f(u.uSun,s[0],s[1],s[2]);
 gl.uniform4f(u.uP,day,skyEclipse.dim,L.mw,L.lp);gl.uniform4f(u.uQ,Q.skyOct||3,L.ring,0,0);
 gl.drawArrays(gl.TRIANGLES,0,3);
 if(c.hidden)c.hidden=false;
 return SKYGL.on=true;
}
/* Weltraum-Hintergrund der Systemansicht: dieselbe Perspektive wie drawSysBg (Bildpunkt = Mitte + f·(Richtung·sx, Richtung·sy)
   bei Richtung·(−sz) = 1). Die Kamerabasis ist ekliptikal (J2000); die Spalten werden für die Milchstraße äquatorial gedreht. */
function skyGLSpace(sx,sy,sz,f,ox,oy){
 if(!(Q.skyRes>0))return false;if(!SKYGL.st)skyGLInit();if(SKYGL.st!==1)return false;
 const {c,gl,u}=SKYGL,k=Math.min(DPR,Q.skyRes),w=Math.max(1,Math.round(W*k)),h=Math.max(1,Math.round(H*k));
 if(c.width!==w||c.height!==h){c.width=w;c.height=h}
 const ce=Math.cos(EPS),se=Math.sin(EPS),eq=v=>[v[0],v[1]*ce-v[2]*se,v[1]*se+v[2]*ce],a=eq(sx),b=eq(sy),d=eq([-sz[0],-sz[1],-sz[2]]);
 gl.viewport(0,0,w,h);gl.uniform2f(u.uRes,w,h);gl.uniform4f(u.uView,ox,oy,f,w/W);
 gl.uniformMatrix3fv(u.uN,false,new Float32Array([...a,...b,...d]));gl.uniformMatrix3fv(u.uGt,false,skyFlat(GT));
 gl.uniform4f(u.uP,0,1,st.lay.mw?.6*(st.hl?.35:1):0,0);gl.uniform4f(u.uQ,Q.skyOct||3,0,1,0);
 gl.drawArrays(gl.TRIANGLES,0,3);
 if(c.hidden)c.hidden=false;
 return SKYGL.on=true;
}
// Dieselbe Atmosphäre wie im Shader, ohne Milchstraße: für Flächen, die den Himmel dahinter verdecken (dunkle Mondseite)
function skyAtmoRGB(hz,day){
 const sm=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)},mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
 const s=ap(A,SUN.v),alt=Math.asin(Math.max(-1,Math.min(1,hz[2]))),hA=Math.max(alt,0),up=Math.sin(hA)**.45;
 const sAlt=Math.asin(Math.max(-1,Math.min(1,s[2])))/D,gp=Math.max(0,hz[0]*s[0]+hz[1]*s[1]+hz[2]*s[2]);
 const aur=gp**24*.5+gp**5*.12,dayc=mix([.37,.49,.65],[.07,.2,.47],up).map((v,i)=>v+[1,.95,.84][i]*aur);
 let col=mix(mix([.034,.052,.11],[.008,.014,.04],up),dayc,day*day*(3-2*day));
 const hl=Math.hypot(hz[0],hz[1])||1e-4,sl=Math.hypot(s[0],s[1])||1e-4,ca=(hz[0]*s[0]+hz[1]*s[1])/(hl*sl);
 const toward=Math.max(ca*.5+.5,0)**2.5,away=Math.max(.5-ca*.5,0)**2,dim=skyEclipse.dim;
 const tw=sm(-18,-3,sAlt)*(1-sm(3,14,sAlt))*dim,kd=5.5+Math.max(0,-sAlt)*.55,glow=mix([1,.34,.09],[1,.8,.5],sm(0,.3,hA));
 col=col.map((v,i)=>v+glow[i]*tw*(Math.exp(-hA*kd)*toward*.9+Math.exp(-hA*12)*.12));
 const sh=(1.5+Math.max(0,-sAlt))*.01745,vb=sm(-9,-1,sAlt)*(1-sm(1,5,sAlt))*dim;
 col=col.map((v,i)=>v+[.8,.44,.58][i]*vb*Math.exp(-(((alt-sh-.07)/.06)**2))*away*.3);
 const shade=vb*(1-sm(sh-.012,sh+.012,alt))*away*.6*(alt>=0?1:0);col=col.map((v,i)=>v+(v*[.45,.52,.8][i]-v)*shade);
 const L=skyLightParams(day);col=col.map((v,i)=>v+[.42,.27,.15][i]*L.lp*Math.exp(-hA*3.2)+[.05,.045,.06][i]*L.lp+[1,.55,.28][i]*L.ring*Math.exp(-hA*7)*.45);
 const below=1-.45*sm(0,.2,-alt);return col.map(v=>Math.round(Math.max(0,Math.min(1,v*below))*255));
}
// Bildpunkt → Richtung im Horizontsystem (Umkehrung von pj)
function skyDirAt(x,y){const X=(x-CX)/SC,Y=(CY-y)/SC,r2=X*X+Y*Y,z=(4-r2)/(4+r2),k=(1+z)/2,q=[X*k,Y*k,z];
 return ap(A,[M[0][0]*q[0]+M[1][0]*q[1]+M[2][0]*q[2],M[0][1]*q[0]+M[1][1]*q[1]+M[2][1]*q[2],M[0][2]*q[0]+M[1][2]*q[1]+M[2][2]*q[2]])}

/* Extinktion: Sterne werden zum Horizont hin schwächer (0,25 mag je Luftmasse, Luftmasse nach Kasten und Young 1989).
   Nur im realistischen Modus; als Tabelle über sin(Höhe), damit die Sternschleife billig bleibt. */
const EXT=(()=>{const t=new Float32Array(257);for(let i=0;i<=256;i++){const h=Math.asin(i/256)/D,X=1/(i/256+.50572*(h+6.07995)**-1.6364);t[i]=10**(-.1*(X-1))}return t})();
const extAt=z=>z<=0?EXT[0]:EXT[Math.min(256,Math.round(z*256))];

/* Leuchten heller Sterne: vorgerechnete Lichthöfe je Sternfarbe, weißer Kern, weicher Hof und schwacher breiter Saum */
const GLOW=new Map();
function glowSprite(c){
 let s=GLOW.get(c);if(s)return s;
 s=document.createElement("canvas");s.width=s.height=96;const g=s.getContext("2d"),im=g.createImageData(96,96);
 const rgb=[1,3,5].map(i=>parseInt(c.length===4?c[(i+1)/2].repeat(2):c.slice(i,i+2),16));
 for(let y=0;y<96;y++)for(let x=0;x<96;x++){const d=Math.hypot(x-47.5,y-47.5)/48,o=(y*96+x)*4,wh=Math.exp(-d*d*60);
  for(let i=0;i<3;i++)im.data[o+i]=rgb[i]+(255-rgb[i])*wh;
  im.data[o+3]=d>=1?0:Math.round((.62*Math.exp(-d*d*22)+.26*Math.exp(-d*5.2))*(1-d*d)*255)}
 g.putImageData(im,0,0);GLOW.set(c,s);return s;
}

/* Horizont-Silhouette: sanfte Hügel mit Baumgruppen, fest nach Himmelsrichtung (an jedem Ort dieselbe Landschaft).
   Höhe in Grad über dem mathematischen Horizont, als Tabelle in Schritten von 0,1°. */
const SILH=(()=>{const N=3600,t=new Float32Array(N),R=seeded(4242);
 const hills=[[1,.20],[2,.18],[3,.12],[5,.08],[8,.05],[13,.035],[21,.02]].map(([k,a])=>[k,a,R()*6.283]);
 for(let i=0;i<N;i++){const a=i/N*6.283;let h=.52;for(const[k,am,ph]of hills)h+=am*Math.sin(a*k+ph);t[i]=Math.max(.06,h)}
 const ground=t.slice();
 for(let c=0;c<16;c++){const c0=R()*360,n=2+Math.floor(R()*9),spread=1+R()*7,conifer=R()<.5;
  for(let j=0;j<n;j++){const az=c0+(R()-.5)*spread*2,ht=.45+R()*1.35,wd=conifer?ht*(.26+R()*.1):ht*(.5+R()*.3);
   for(let i=Math.floor((az-wd)*10);i<=Math.ceil((az+wd)*10);i++){const k=((i%N)+N)%N,d=Math.abs(i/10-az)/wd;if(d>1)continue;
    const y=ground[k]-.04+(conifer?ht*(1-d)*(.9+.1*Math.cos(d*42)):ht*(.4+.6*Math.sqrt(Math.max(0,1-d**2.4))));if(y>t[k])t[k]=y}}}
 return t})();
function silhouetteAlt(az){const f=((az%360+360)%360)*10,i=Math.floor(f),k=f-i;return SILH[i%3600]*(1-k)+SILH[(i+1)%3600]*k}
// Füllt Hügel und Bäume zwischen Horizont und Silhouette; den Füllstil setzt drawGround
function drawSilhouette(){
 const fovW=st.fov*Math.max(1,W/H),ca=Math.max(.12,Math.cos(st.alt*D)),half=fovW<120?Math.min(180,fovW*.75/ca+6):180;
 const step=Math.max(.1,Math.min(.5,st.fov/220)),a0=half>=180?0:st.az-half,a1=half>=180?360:st.az+half;
 const at=(az,h)=>{const c=Math.cos(h*D);return pj(ap(B,[Math.sin(az*D)*c,Math.cos(az*D)*c,Math.sin(h*D)]))};
 const ok=p=>p&&p[0]>-W&&p[0]<2*W&&p[1]>-H&&p[1]<2*H;
 let run=[];const flush=()=>{if(run.length>1){cx.moveTo(run[0][0][0],run[0][0][1]);for(let i=1;i<run.length;i++)cx.lineTo(run[i][0][0],run[i][0][1]);for(let i=run.length-1;i>=0;i--)cx.lineTo(run[i][1][0],run[i][1][1]);cx.closePath()}run=[]};
 cx.beginPath();
 for(let az=a0;az<=a1+1e-6;az+=step){const t=at(az,silhouetteAlt(az)),b=at(az,0);if(ok(t)&&ok(b))run.push([t,b]);else flush()}
 flush();cx.fill();
}

/* Quelle: sternkarte/programm/10-reisen.js */
/* ---------- Einstieg und geführte Reisen ----------
   Einstieg: Beim ersten Besuch fliegt die Kamera nach dem Startbildschirm in einer einzigen, durchgehenden Fahrt von
   außerhalb der Milchstraße zur Sonne und weiter ins Sonnensystem, der Startansicht der Seite. Unterwegs schwenkt sie in
   die Blickrichtung dieser Ansicht ein; die Milchstraße steht dabei schon dort, wo sie danach am Hintergrund leuchtet.
   Ganz nah an der Sonne übernimmt die Systemansicht unter der ausblendenden Fläche und zoomt im selben Tempo weiter.
   Kein Schnitt, kein Blitz. Jede Berührung, Esc, Eingabe- und Leertaste überspringen. Unter „Entdecken → Geführte Reisen“ lässt er sich erneut abspielen.
   Nicht bei reduzierter Bewegung, beim Rückweg aus einer Unterseite (?weiter) und bei einem Ereignis-Link (#e=…).
   Reisen: erzählte Abfolgen aus den vorhandenen Ansichten mit einer Erzählkarte, automatisch oder Schritt für Schritt. */
const JR={intro:false,cover:false,tok:0,raf:0,reise:null,i:-1,auto:true,timer:0};
// Zustand des Einstiegs: Ziel-Quaternion, Dauer, Übergabe an die Systemansicht
const JI={qS:null,Ttot:0,handed:false,uH:0};
const jEl=$("journey"),jCv=$("jCv"),jcx=jCv.getContext("2d");
const jEase=x=>{x=Math.max(0,Math.min(1,x));return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2};
const jSm=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
// Nach Ablauf von ms, solange derselbe Einstieg bzw. dieselbe Reise läuft
const jLater=(ms,fn)=>{const t=JR.tok;return setTimeout(()=>{if(t===JR.tok)fn()},ms)};

/* Punkte der Milchstraße in 3D: die Draufsicht aus 03-milchstrasse-sternbilder.js mit Dicke, dazu Sterne der Sonnenumgebung,
   die beim Anflug vorbeiziehen. Typen: 0 Balken und Kern, 1 Spiralarme, 2 Orion-Arm, 3 Scheibe, 4 Nachbarsterne,
   5 Sternentstehungsgebiete (rötlich leuchtende Wasserstoffwolken entlang der Arme) */
let jPts=null;const jDot=new Map();
function jGalaxyPoints(){
 if(jPts)return jPts;
 const P=galPoints(),R=seeded(97),step=Q.id==="spar"?2:1,th=[1300,420,240,2400],a=[];
 for(let i=0;i<P.length;i+=step){const p=P[i],k=p[2]===1&&R()<.045?5:p[2],j=k===2?1400:0;a.push(p[0]+(R()-.5)*j,p[1]+(R()-.5)*j,(R()+R()+R()-1.5)*th[p[2]],k,p[3]*(step>1?1.2:1))}
 // Nachbarsterne: gleichmäßig in der Scheibe um die Sonne (Typ 4, ohne Häufung bei der Sonne), die allernächsten ringsum
 // (Typ 6, gleichmäßig bis 60 Lichtjahre, erst ganz zum Schluss). Sie ziehen beim Anflug vorbei, ohne vorher wie ein Sternhaufen auszusehen.
 for(let i=0,n=Q.id==="spar"?260:600;i<n;i++){const rr=3500*Math.sqrt(R()),f=R()*6.283;a.push(Math.cos(f)*rr,-R0+Math.sin(f)*rr,(R()-.5)*600,4,.7+R()*.8)}
 for(let i=0,n=Q.id==="spar"?60:130;i<n;i++){const rr=60*Math.cbrt(R()),u=R()*2-1,f=R()*6.283,s=Math.sqrt(1-u*u);a.push(s*Math.cos(f)*rr,-R0+s*Math.sin(f)*rr,u*rr,6,.7+R()*.8)}
 return jPts=new Float32Array(a);
}
// Weicher runder Punkt je Farbe für größere Sterne
function jDotSprite(c){let s=jDot.get(c);if(s)return s;s=document.createElement("canvas");s.width=s.height=32;const g=s.getContext("2d"),gr=g.createRadialGradient(16,16,0,16,16,16);
 gr.addColorStop(0,"rgba(255,255,255,1)");gr.addColorStop(.18,`rgba(${c},.95)`);gr.addColorStop(.45,`rgba(${c},.28)`);gr.addColorStop(1,`rgba(${c},0)`);g.fillStyle=gr;g.fillRect(0,0,32,32);jDot.set(c,s);return s}
/* Kamera des Einstiegs als eine durchgehende Fahrt über u = 0…1:
   L = log10(Abstand in Lichtjahren) sinkt glatt von 5 (100.000 Lj) auf −3 (rund 60 AE); erst gleitet die Kamera über der
   Galaxie, dann taucht sie ein und bremst am Ende sanft. Das Blickziel wandert vom Zentrum zur Sonne, schneller als der
   Abstand schrumpft, damit die Sonne in die Bildmitte kommt. Die Blickrichtung geht per Quaternion-Slerp von „über der
   Galaxie“ in genau die Kamera der Systemansicht über (sysBasisFor mit SOLAR_CAM0), Brennweite und Bildmitte ebenso. */
const jS5=x=>{x=Math.max(0,Math.min(1,x));return x*x*x*(10+x*(-15+6*x))};
const jL=u=>5-.35*jS5(u/.3)-7.65*jS5((u-.22)/.78);
// Drehung aus Basis (rechts, oben, hinten) als Quaternion [w,x,y,z] und zurück
function jQuat(a,b,c){const m00=a[0],m01=b[0],m02=c[0],m10=a[1],m11=b[1],m12=c[1],m20=a[2],m21=b[2],m22=c[2],tr=m00+m11+m22;let w,x,y,z,s;
 if(tr>0){s=Math.sqrt(tr+1)*2;w=.25*s;x=(m21-m12)/s;y=(m02-m20)/s;z=(m10-m01)/s}
 else if(m00>m11&&m00>m22){s=Math.sqrt(1+m00-m11-m22)*2;w=(m21-m12)/s;x=.25*s;y=(m01+m10)/s;z=(m02+m20)/s}
 else if(m11>m22){s=Math.sqrt(1+m11-m00-m22)*2;w=(m02-m20)/s;x=(m01+m10)/s;y=.25*s;z=(m12+m21)/s}
 else{s=Math.sqrt(1+m22-m00-m11)*2;w=(m10-m01)/s;x=(m02+m20)/s;y=(m12+m21)/s;z=.25*s}return[w,x,y,z]}
function jSlerp(a,b,t){let d=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3];if(d<0){b=b.map(v=>-v);d=-d}
 if(d>.9995){const r=a.map((v,i)=>v+(b[i]-v)*t),n=Math.hypot(...r);return r.map(v=>v/n)}const th=Math.acos(d),s=Math.sin(th),k0=Math.sin((1-t)*th)/s,k1=Math.sin(t*th)/s;return a.map((v,i)=>v*k0+b[i]*k1)}
function jBasis(q){const[w,x,y,z]=q;return[[1-2*(y*y+z*z),2*(x*y+w*z),2*(x*z-w*y)],[2*(x*y-w*z),1-2*(x*x+z*z),2*(y*z+w*x)],[2*(x*z+w*y),2*(y*z-w*x),1-2*(x*x+y*y)]]}
// Kamera der Systemansicht beim Start, umgerechnet ins Galaxiemodell (x = −Y, y = X, z = Z galaktisch; Sonne bei y = −R0)
function jSolarQuat(){
 const [sx,sy,sz]=sysBasisFor(SOLAR_CAM0.KT,SOLAR_CAM0.ORBY,SOLAR_CAM0.ROT),ce=Math.cos(EPS),se=Math.sin(EPS);
 const toGal=v=>{const g=ap(GT,[v[0],v[1]*ce-v[2]*se,v[1]*se+v[2]*ce]);return[-g[1],g[0],g[2]]};
 // Systemansicht: rechts = sx, unten = sy, vorn = −sz; also (rechts, oben, hinten) = (sx, −sy, sz)
 return jQuat(toGal(sx),toGal(sy.map(v=>-v)),toGal(sz));
}
function jIntroCam(t,Ttot,w,h){
 const u=Math.max(0,Math.min(1,t/Ttot)),L=jL(u),d=10**L,off=27000*Math.min(1,(d/100000)**1.2),T=[0,-R0+off,0];
 const el=(58-44*jS5(u/.56))*D,az=(212+40*jS5(u/.65))*D,back=[Math.cos(el)*Math.cos(az),Math.cos(el)*Math.sin(az),Math.sin(el)];
 const fw0=back.map(v=>-v),rt0=v3.norm(v3.cross(fw0,[0,0,1])),up0=v3.cross(rt0,fw0);
 const b=jS5((u-.48)/.17),[rt,up,bk]=jBasis(jSlerp(jQuat(rt0,up0,back),JI.qS,b)),fw=bk.map(v=>-v);
 const fG=Math.min(w,h*1.25)*.82,fS=Math.max(w,h)*.62;
 return{u,L,d,T,C:[T[0]+d*bk[0],T[1]+d*bk[1],T[2]+d*bk[2]],rt,up,fw,f:fG+(fS-fG)*b,ox:w/2,oy:h*(.56-.06*b)};
}
const J_COL=[[255,214,168],[176,200,255],[206,222,255],[156,170,212],[240,244,255],[255,122,168],[240,244,255]],J_AL=[.6,.62,.2,.16,.95,.85,1],J_NEAR=[[255,236,214],[214,226,255],[255,206,160]];
/* Die Punkte werden nicht einzeln mit Canvas-Befehlen gezeichnet (zu langsam auf schwachen Handys), sondern additiv in
   einen Pixelpuffer geschrieben; ein zweiter, sechzehnmal kleinerer Puffer wird leicht weichgezeichnet und vergrößert
   darübergelegt (Glühen). Pro Bild bleiben so nur wenige Canvas-Befehle. Nur große Nachbarsterne kommen als Bild. */
const JB={w:0,h:0,acc:null,cv:null,img:null,u32:null,sw:0,sh:0,sacc:null,scv:null,simg:null,su32:null,tmp:null};
function jBuffers(w,h){
 const k=Math.min(1,Math.sqrt((Q.id==="spar"?300000:520000)/(w*h))),bw=Math.max(8,Math.round(w*k)),bh=Math.max(8,Math.round(h*k));
 if(bw!==JB.w||bh!==JB.h){
  JB.w=bw;JB.h=bh;JB.acc=new Float32Array(bw*bh*3);JB.cv=JB.cv||document.createElement("canvas");JB.cv.width=bw;JB.cv.height=bh;JB.img=JB.cv.getContext("2d").createImageData(bw,bh);JB.u32=new Uint32Array(JB.img.data.buffer);
  const sw=Math.ceil(bw/4),sh=Math.ceil(bh/4);JB.sw=sw;JB.sh=sh;JB.sacc=new Float32Array(sw*sh*3);JB.tmp=new Float32Array(sw*sh*3);JB.scv=JB.scv||document.createElement("canvas");JB.scv.width=sw;JB.scv.height=sh;JB.simg=JB.scv.getContext("2d").createImageData(sw,sh);JB.su32=new Uint32Array(JB.simg.data.buffer);
 }
 return k;
}
// Additiv und bilinear in einen Puffer: e ist die Lichtmenge je Farbkanal (0–255-Skala, über alle Pixel zusammen)
function jSplat(acc,W,H,x,y,e,c){
 const fx=x-.5,fy=y-.5,ix=Math.floor(fx),iy=Math.floor(fy),ax=fx-ix,ay=fy-iy;
 for(let j=0;j<2;j++){const yy=iy+j;if(yy<0||yy>=H)continue;const wy=j?ay:1-ay;
  for(let i=0;i<2;i++){const xx=ix+i;if(xx<0||xx>=W)continue;const wt=(i?ax:1-ax)*wy*e,o=(yy*W+xx)*3;acc[o]+=c[0]*wt;acc[o+1]+=c[1]*wt;acc[o+2]+=c[2]*wt}}
}
function jFlush(acc,u32,n,gain){for(let i=0,o=0;i<n;i++,o+=3){let r=acc[o]*gain,g=acc[o+1]*gain,b=acc[o+2]*gain;r=r>255?255:r;g=g>255?255:g;b=b>255?255:b;u32[i]=0xff000000|(b<<16)|(g<<8)|r}}
function jDrawGalaxy(t,Ttot){
 const w=jCv.clientWidth,h=jCv.clientHeight,dp=Math.min(devicePixelRatio||1,Q.dpr);if(!w||!h)return;
 if(jCv.width!==Math.round(w*dp)||jCv.height!==Math.round(h*dp)){jCv.width=Math.round(w*dp);jCv.height=Math.round(h*dp)}
 const g=jcx;g.setTransform(dp,0,0,dp,0,0);g.globalCompositeOperation="source-over";g.globalAlpha=1;g.fillStyle="#02030a";g.fillRect(0,0,w,h);
 const cam=jIntroCam(t,Ttot,w,h),{C,d,fw,rt,up,f,ox,oy,u}=cam;
 const pr=(x,y,z)=>{const vx=x-C[0],vy=y-C[1],vz=z-C[2],q=vx*fw[0]+vy*fw[1]+vz*fw[2];if(q<=1e-7)return null;return[ox+f*(vx*rt[0]+vy*rt[1]+vz*rt[2])/q,oy-f*(vx*up[0]+vy*up[1]+vz*up[2])/q,q]};
 g.globalCompositeOperation="lighter";
 // Schein von Kern und Scheibe
 const c=pr(0,0,0);if(c){for(const[R,a,col]of [[52000,.08,"110,130,205"],[13000,.2,"255,200,145"],[3400,.36,"255,228,184"]]){const r=f*R/c[2];if(r<1)continue;const gr=g.createRadialGradient(c[0],c[1],0,c[0],c[1],r);gr.addColorStop(0,`rgba(${col},${a})`);gr.addColorStop(1,`rgba(${col},0)`);g.fillStyle=gr;g.fillRect(c[0]-r,c[1]-r,2*r,2*r)}}
 const k=jBuffers(w,h),W=JB.w,H=JB.h,acc=JB.acc,sacc=JB.sacc,SW=JB.sw,SH=JB.sh;acc.fill(0);sacc.fill(0);
 const P=jGalaxyPoints(),near=Math.max(.02,d*.004),on4=Math.min(1,Math.max(0,(9000-d)/6000)),on6=Math.min(1,Math.max(0,(150-d)/100)),big=[];
 const c0=C[0],c1=C[1],c2=C[2],f0=fw[0],f1=fw[1],f2=fw[2],r0=rt[0],r1=rt[1],r2=rt[2],u0=up[0],u1=up[1],u2=up[2];
 for(let i=0;i<P.length;i+=5){const ty=P[i+3],nb=ty===4||ty===6,on=ty===4?on4:ty===6?on6:1;if(on<=0)continue;
  const vx=P[i]-c0,vy=P[i+1]-c1,vz=P[i+2]-c2,q=vx*f0+vy*f1+vz*f2;if(q<=1e-7)continue;
  const x=ox+f*(vx*r0+vy*r1+vz*r2)/q,y=oy-f*(vx*u0+vy*u1+vz*u2)/q;if(x<-8||x>w+8||y<-8||y>h+8)continue;
  const a=J_AL[ty]*Math.min(1,q/near)*on;if(a<.01)continue;
  const col=nb?J_NEAR[(i/5)%3|0]:J_COL[ty],s=nb?Math.min(7,Math.max(.8,P[i+4]*1.8*Math.sqrt(300/q))):Math.min(2.8,Math.max(.9,P[i+4]*1.38*Math.sqrt(Math.sqrt(90000/q))));
  // Glühen nur für die Galaxie selbst; die großen Nachbarsterne leuchten als eigenes Bild
  if(!nb)jSplat(sacc,SW,SH,x*k*.25,y*k*.25,a*.6,J_COL[ty]);
  if(s>=2.2){big.push(x,y,s,a,(i/5)%3|0,ty);continue}
  const sk=s*k;jSplat(acc,W,H,x*k,y*k,a*Math.max(1,sk*sk),col)}
 jFlush(acc,JB.u32,W*H,1);JB.cv.getContext("2d").putImageData(JB.img,0,0);g.imageSmoothingEnabled=true;g.drawImage(JB.cv,0,0,w,h);
 // Glühen: der kleine Puffer, zweimal mit einem 3×3-Kasten weichgezeichnet
 for(let pass=0;pass<2;pass++){const src=pass?JB.tmp:sacc,dst=pass?sacc:JB.tmp;
  for(let y=0;y<SH;y++)for(let x=0;x<SW;x++){let r=0,gg=0,bb=0,n=0;for(let dy=-1;dy<=1;dy++){const yy=y+dy;if(yy<0||yy>=SH)continue;for(let dx=-1;dx<=1;dx++){const xx=x+dx;if(xx<0||xx>=SW)continue;const o=(yy*SW+xx)*3;r+=src[o];gg+=src[o+1];bb+=src[o+2];n++}}const o=(y*SW+x)*3;dst[o]=r/n;dst[o+1]=gg/n;dst[o+2]=bb/n}}
 jFlush(sacc,JB.su32,SW*SH,.75);JB.scv.getContext("2d").putImageData(JB.simg,0,0);g.drawImage(JB.scv,0,0,w,h);
 for(let i=0;i<big.length;i+=6){const[x,y,s,a,n,ty]=big.slice(i,i+6),col=(ty===4||ty===6?J_NEAR[n]:J_COL[ty]).join(","),r=s*1.6;g.globalAlpha=a;g.drawImage(jDotSprite(col),x-r,y-r,2*r,2*r)}
 g.globalAlpha=1;
 // Die Sonne: zuerst ein markierter Punkt („du bist hier“), beim Anflug ein heller Stern in der Bildmitte – so groß,
 // wie die Systemansicht sie bei der Übergabe zeigt (kein Blitz)
 const sp=pr(0,-R0,0);
 if(sp){const r=3+5*jS5((3.5-cam.L)/4.5),gr=g.createRadialGradient(sp[0],sp[1],0,sp[0],sp[1],r*3.2);g.globalAlpha=Math.min(1,.45+.55*jS5((4.6-cam.L)/2));
  gr.addColorStop(0,"rgba(255,250,235,1)");gr.addColorStop(.2,"rgba(255,226,160,.85)");gr.addColorStop(.5,"rgba(255,180,90,.2)");gr.addColorStop(1,"rgba(255,160,70,0)");g.fillStyle=gr;g.fillRect(sp[0]-r*3.2,sp[1]-r*3.2,r*6.4,r*6.4);
  const m=jS5((u-.08)/.06)*(1-jS5((u-.36)/.06));
  if(m>0){g.globalCompositeOperation="source-over";g.globalAlpha=m;g.strokeStyle="rgba(255,217,138,.9)";g.lineWidth=1.5;g.beginPath();g.arc(sp[0],sp[1],11,0,7);g.stroke();
   g.font="600 13px Sora,Inter,sans-serif";g.textBaseline="middle";g.fillStyle="#fff";g.shadowColor="#000";g.shadowBlur=6;
   // rechts neben die Markierung, wenn dort Platz ist, sonst links davon
   const lb="Sonne – du bist hier",right=sp[0]+18+g.measureText(lb).width<=w-8;g.textAlign=right?"left":"right";g.fillText(lb,sp[0]+(right?18:-18),sp[1]);g.textAlign="left";g.shadowBlur=0}}
 g.globalAlpha=1;g.globalCompositeOperation="source-over";
}
// Während des Einstiegs sind die (unsichtbaren) Bedienelemente auch für Tastatur und Vorlesehilfen gesperrt
function jChromeInert(on){for(const el of document.querySelectorAll(".top,.dock,#zoomCtl,#mm,#sysbar,#orbitControls,#sysBack,#hlChip,#info,#evCard"))el.inert=on}
function introWanted(){
 if(REDUCED.matches||window.SKY_RESUME||/^#e=/.test(location.hash))return false;
 try{return localStorage.getItem("sky-intro")!=="1"}catch(e){return false}
}
// Startet den Einstieg; das erste Bild steht, bevor der Startbildschirm ausblendet
function introStart(){
 JR.tok++;const tok=JR.tok,Ttot=Q.id==="spar"?9000:11000;
 if(JR.reise)reiseEnd(false);
 evLeaveViews();closePanels();if(BH3.full)bh3Close();deselect();camClear();
 JI.qS=jSolarQuat();JI.Ttot=Ttot;JI.handed=false;
 JR.intro=true;JR.cover=true;jEl.className="journey intro";jEl.hidden=false;jCv.hidden=false;jCv.style.transition="none";jCv.style.opacity="1";
 document.body.classList.add("intro");$("jCard").hidden=true;$("jSkip").hidden=false;
 const title=$("jTitle");title.hidden=true;
 // Einblendungen; „Die Sonne“ endet vor der Übergabe (bei u ≈ 0,69), weil select() die Einblendung schließt
 const cap=[[250,()=>{title.hidden=false}],[.2*Ttot,()=>{title.hidden=true}],
  [.24*Ttot,()=>focusShow("Die Milchstraße","Unsere Galaxie",["rund 100.000 Lichtjahre Durchmesser","100 bis 400 Milliarden Sterne"],.2*Ttot)],
  [.5*Ttot,()=>focusShow("Die Sonne","Unser Stern",["27.000 Lichtjahre vom Zentrum der Milchstraße"],.16*Ttot)],
  [.8*Ttot,()=>focusShow("Das Sonnensystem","Unsere Heimat im All",["acht Planeten","Positionen von heute"],3600)]];
 let ci=0;const t0=performance.now(),Lend=jL(1);
 const tick=now=>{if(tok!==JR.tok)return;const t=Math.min(now-t0,Ttot),L=jL(t/Ttot);
  while(ci<cap.length&&t>=cap[ci][0])cap[ci++][1]();
  // Übergabe bei 0,25 Lichtjahren: Systemansicht startet unter der Fläche in derselben Blickrichtung und zoomt im selben
  // logarithmischen Tempo weiter; die Fläche blendet bis 0,03 Lichtjahre aus
  if(!JI.handed&&L<=-.6){JI.handed=true;openSolar(false);info.hidden=true;JR.cover=false}
  if(JI.handed){solarArrival=null;sysZ=sysZt=Math.min(1,10**(Lend-L));const o=1-jS5((-.6-L)/.9);if(o>0)jCv.style.opacity=o.toFixed(3);else if(!jCv.hidden)jCv.hidden=true}
  // Während der Überblendung bleibt das letzte Galaxie-Bild stehen: Alles darin ist Lichtjahre entfernt und bewegt sich
  // aus Sicht der Kamera kaum noch; so muss das Gerät nicht zwei Szenen zugleich zeichnen
  else jDrawGalaxy(t,Ttot);
  if(t>=Ttot){introFinish(false);return}
  JR.raf=requestAnimationFrame(tick)};
 jDrawGalaxy(0,Ttot);JR.raf=requestAnimationFrame(tick);
 // erst nach dem Startbildschirm sperren: der gibt beim Ausblenden alles wieder frei
 requestAnimationFrame(()=>{if(JR.intro)jChromeInert(true)});
}
// Ende oder Überspringen. Vor der Übergabe: Start wie ohne Einstieg (Sonnensystem mit Anflug); danach zoomt die
// Systemansicht einfach weiter bis zur vollen Größe. Bedienelemente blenden ein.
function introFinish(skip){
 if(!JR.intro)return;const handed=JI.handed;JR.intro=false;JR.cover=false;const tk=++JR.tok;cancelAnimationFrame(JR.raf);
 try{localStorage.setItem("sky-intro","1")}catch(e){}
 if(skip){focusHide();if(handed)sysZt=1;else openSolar(true)}
 if(jEl.contains(document.activeElement))document.activeElement.blur();
 jChromeInert(false);
 // Die Fläche blendet aus (beim Überspringen mitten im Flug sichtbar), erst dann verschwindet die Ebene
 jEl.className="journey";$("jSkip").hidden=true;$("jTitle").hidden=true;jCv.style.transition="";jCv.style.opacity="0";
 setTimeout(()=>{if(tk!==JR.tok)return;if(!JR.reise)jEl.hidden=true;jCv.hidden=true;jCv.style.opacity=""},600);
 document.body.classList.remove("intro");document.body.classList.add("introEnd");setTimeout(()=>document.body.classList.remove("introEnd"),1100);
}
jEl.addEventListener("pointerdown",e=>{if(JR.intro){e.preventDefault();introFinish(true)}});
$("jSkip").onclick=()=>introFinish(true);
addEventListener("keydown",e=>{if(!JR.intro)return;if(e.key==="Escape"||e.key==="Enter"||e.key===" "){e.preventDefault();e.stopImmediatePropagation();introFinish(true)}},true);

/* ---------- Geführte Reisen ----------
   Jede Station führt eine Aktion mit den vorhandenen Ansichten aus und zeigt dazu einen kurzen Erzähltext; Zahlen kommen,
   wo es geht, aus den Daten der Seite (Entfernungen, Massen, Sonnenstand am eigenen Ort). Automatisch weiter nach der
   angegebenen Dauer; jede eigene Bedienung hält die Automatik an. Während einer Reise bleibt die Objektkarte verborgen;
   Atlas- oder Beobachtungsmodus und Lichtverschmutzung werden am Ende wiederhergestellt. */
const jCard=$("jCard");
// Wartet, bis cond() gilt (höchstens 8 s), solange dieselbe Station läuft
function jWhen(cond,fn){const t=JR.tok,t0=performance.now();const f=()=>{if(t!==JR.tok)return;if(cond()||performance.now()-t0>8000){fn();return}setTimeout(f,90)};f()}
const jInSolar=()=>st.sel===SUN&&sysMode()&&!diveSt&&!ascSt;
const jBusy=()=>!!(diveSt||ascSt);
// Am Himmel ankommen (aus Sonnensystem, Milchstraße oder Astrokarte), dann fn
function jSky(fn){closeGal();closeMap();closeSize();closeCon();if(BH3.full)bh3Close();
 if(st.sel===SUN&&sysMode()){if(!jBusy())returnSky();jWhen(()=>!jBusy()&&!(st.sel===SUN&&sysMode()),fn)}else jWhen(()=>!jBusy(),fn)}
// Ins Sonnensystem (mit dem Flug nach oben), dann fn
function jSolar(fn){closeGal();closeMap();closeSize();closeCon();if(BH3.full)bh3Close();
 if(jInSolar()){fn();return}if(!jBusy())ascend();jWhen(jInSolar,fn)}
// Am Himmel anfliegen, ohne Objektkarte und ohne 3D-Ansicht bei der Ankunft
function jFly(o,fov){if(!o)return;select(o);info.hidden=true;delete info.dataset.pending;if(camFlight){camFlight.done=()=>{};if(fov)camFlight.fov1=fov}if(fov)st.tfov=fov}
function jLook(az,alt,fov){if(st.sel)deselect();st.track=false;st.goto=[(az+360)%360,Math.max(-20,Math.min(85,alt))];st.tfov=fov}
function jTime(t,speed){st.simT=Math.max(TMIN,Math.min(TMAX,t));uiSetSpeed(speed)}
function jPollution(v){const el=$("pollution");el.value=String(v);el.dispatchEvent(new Event("input"))}
function jMode(real){if(st.real!==real)setReal(real)}
// Zeitpunkt, zu dem die Sonne von oben kommend die Höhe h (Grad) unterschreitet; null, wenn nicht im Suchfenster
function jSunDown(h,t0,hours){let prev=evSunAlt(t0);for(let t=t0+3e5;t<=t0+hours*36e5;t+=3e5){const a=evSunAlt(t);if(prev>=h&&a<h){let lo=t-3e5,hi=t;for(let k=0;k<12;k++){const m=(lo+hi)/2;if(evSunAlt(m)>=h)lo=m;else hi=m}return hi}prev=a}return null}
// Galaktische Länge und Breite (Grad) → J2000-Richtung
function jGal(l,b){const c=Math.cos(b*D),g=[c*Math.cos(l*D),c*Math.sin(l*D),Math.sin(b*D)];return[GT[0][0]*g[0]+GT[1][0]*g[1]+GT[2][0]*g[2],GT[0][1]*g[0]+GT[1][1]*g[1]+GT[2][1]*g[2],GT[0][2]*g[0]+GT[1][2]*g[1]+GT[2][2]*g[2]]}
const jBody=n=>SKY_BODIES.find(o=>o.name===n);
// Für Erzähltexte ausgeschrieben: „2,5 Millionen Lichtjahre“ statt „2,5 Mio. Lj“
const jWords=t=>t.replace(/Tsd\. /g,"Tausend ").replace(/Mio\. /g,"Millionen ").replace(/Mrd\. /g,"Milliarden ").replace(/ Lj$/," Lichtjahre");
const jPlace=()=>locName||"deinem Ort";

const REISEN=[
{id:"kosmos",title:"Von der Erde bis zum Rand des Universums",short:"Reise durchs All",sub:"8 Stationen vom eigenen Himmel bis zu den fernsten Quasaren",
 // Die Reise spielt in der kommenden Nacht: Tiefer Himmel wirkt am Tag nicht. Danach gilt wieder die vorherige Zeit.
 init(){const c=JR.ctx,now=st.live?Date.now():st.simT;c.night=evSunAlt(now)<-15?now:jSunDown(-15,now,30);if(!c.night){let best=now,ba=99;for(let t=now;t<now+24*36e5;t+=6e5){const a=evSunAlt(t);if(a<ba){ba=a;best=t}}c.night=best}c.isNow=c.night===now},
 steps:[
 {head:"Dein Himmel",dur:10000,go(c){jMode(false);if(c.isNow)uiSetSpeed(1,true);else jTime(c.night,1);jSky(()=>{if(st.sel)deselect();sceneSky(false)})},
  text:c=>`Wir starten zu Hause: der Himmel über ${jPlace()}, ${c.isNow?"genau jetzt":(new Date(c.night).toDateString()===new Date().toDateString()?"heute":"in der kommenden Nacht")+" um "+uiClockFormat.format(new Date(c.night))+" Uhr"}. Jeder Lichtpunkt ist Licht, das irgendwann aufgebrochen ist – vom Mond vor gut einer Sekunde, von den Sternen vor Jahren bis Jahrtausenden.`},
 {head:"Der Mond",dur:11000,go(){jSky(()=>jFly(jBody("Mond")))},
  text:()=>{const o=jBody("Mond");updateSkyBodies();const km=o.au*AST_AU_KM,up=altaz(o.v)[0]>0;
   return`Unser nächster Nachbar ist gerade ${nf(Math.round(km/100)*100)} Kilometer entfernt; sein Licht braucht ${nf(km/299792.458,2)} Sekunden zu dir.${up?"":" Im Moment steht er unter dem Horizont – die Karte zeigt ihn trotzdem."}`}},
 {head:"Das Sonnensystem",dur:11000,go(){jSolar(()=>{})},
  text:"Von außen gesehen: die Planeten auf ihren Bahnen um die Sonne, an den Positionen von heute. Die Erde braucht für eine Runde ein Jahr, Neptun fast 165 Jahre."},
 {head:"Saturn",dur:11000,go(){jSolar(()=>{const i=SYS.Sonne.b.findIndex(b=>b[0]==="Saturn");if(i>=0)selBody(i);info.hidden=true})},
  text:"Saturn ist im Mittel 9,6-mal so weit von der Sonne entfernt wie die Erde. Seine hellen Hauptringe reichen rund 137.000 Kilometer weit hinaus, sind aber meist nur etwa zehn Meter dick."},
 {head:"Proxima Centauri",dur:12000,go(){jSky(()=>jFly(byName["Proxima Centauri"]))},
  text:()=>{const o=byName["Proxima Centauri"],dec=Math.asin(o.v[2])/D,never=st.lat>=0?dec<-(90-st.lat):dec>90+st.lat;
   return`Der nächste Stern nach der Sonne, ${jWords(fly(o.dist))} entfernt, mit mindestens zwei Planeten. Voyager 1, eine der schnellsten Raumsonden, bräuchte bei ihrem Tempo rund 75.000 Jahre bis dorthin.${never?` Von ${jPlace()} aus geht Proxima nie auf; sie steht am Südhimmel.`:""}`}},
 {head:"Die Milchstraße",dur:12000,go(){jSky(()=>{openGal();galTo(0,-R0,14);setTimeout(()=>{if(!galEl.hidden)galTo(0,-9000,1,true)},700)})},
  text:"Die Sonne ist einer von 100 bis 400 Milliarden Sternen unserer Galaxie. Bis zum Zentrum mit dem Schwarzen Loch Sagittarius A* sind es rund 27.000 Lichtjahre, quer durch die ganze Scheibe etwa 100.000."},
 {head:"Die Andromedagalaxie",dur:12000,go(){jSky(()=>jFly(byName["M31*"]))},
  text:()=>{const o=byName["M31*"];return`Unsere große Nachbargalaxie, ${jWords(fly(o.dist))} entfernt und in dunklen Nächten mit bloßem Auge als matter Fleck zu sehen. In ihrem Zentrum sitzt ein Schwarzes Loch von etwa ${jWords(fmass(o.mass))}.`}},
 {head:"Am Rand des sichtbaren Universums",dur:0,go(){jSky(()=>openMap())},
  text:()=>{const q=OBJ.filter(o=>o.t==="qso"&&o.lt).sort((a,b)=>b.lt-a.lt)[0];
   return q?`Quasare sind die hellen Kerne ferner Galaxien, angetrieben von Schwarzen Löchern. Das Licht von ${q.name} war rund ${nf(q.lt/1e9,1)} Milliarden Jahre unterwegs: Es ist aufgebrochen, als das Universum noch keine Milliarde Jahre alt war. Die Astrokarte zeigt die Erde in diesem Netz.`:"Die Astrokarte zeigt die Erde im Netz der Quasare und Schwarzen Löcher."}}
]},
{id:"abend",title:"Ein Abend unter freiem Himmel",short:"Ein Abend",sub:"Sonnenuntergang, Dämmerung und Milchstraße an deinem Ort",keepTime:true,
 init(){const c=JR.ctx,t0=(st.live?Date.now():st.simT)-4*36e5;c.ts=jSunDown(-.833,t0,30);
  if(c.ts){c.tc=jSunDown(-6,c.ts,8)||c.ts+40*6e4;c.ta=jSunDown(-18,c.ts,12);let best=c.ts,ba=99;for(let t=c.ts;t<c.ts+14*36e5;t+=6e5){const a=evSunAlt(t);if(a<ba){ba=a;best=t}}c.dark=c.ta?c.ta+20*6e4:best;c.minAlt=ba}},
 steps:[
 {head:"Sonnenuntergang",dur:13000,go(c){jSky(()=>{if(!c.ts){jMode(true);return}jMode(true);jPollution(0);jTime(c.ts-25*6e4,60);setup();const[a,z]=altaz(SUN.v);jLook(z,Math.max(6,a+4),95)})},
  text:c=>c.ts?`Abend über ${jPlace()}. Die Sonne sinkt; ihr Licht nimmt jetzt einen langen Weg durch die Luft. Blaues Licht wird dabei aus dem Strahl herausgestreut – Gelb, Orange und Rot kommen durch.`:`Bei ${jPlace()} geht die Sonne in den nächsten Stunden nicht unter (Polartag oder Polarnacht). Wähle unter „Ort“ einen anderen Ort und starte die Reise neu.`},
 {head:"Erdschatten und Venusgürtel",dur:12000,go(c){if(!c.ts)return;jSky(()=>{jTime(c.ts+4*6e4,60);setup();const[,z]=altaz(SUN.v);jLook(z+180,9,100)})},
  text:"Dreh dich um: Gegenüber der Sonne steigt der Schatten der Erde als blaugrauer Streifen über den Horizont. Darüber leuchtet rosa der Venusgürtel – Sonnenlicht, das in dieser Höhe noch ankommt."},
 {head:"Die ersten Lichtpunkte",dur:12000,go(c){if(!c.ts)return;jSky(()=>{jTime(c.tc+8*6e4,60);setup();updateSkyBodies();
   const pl=[["Venus",-4.2],["Jupiter",-2.3],["Mars",.5],["Saturn",.7]].map(([n,m])=>[jBody(n),m]),stars=OBJ.filter(o=>o.t==="star"&&o.mag<1.5).map(o=>[o,o.mag]);
   const cand=[...pl,...stars].filter(([o])=>o&&altaz(o.v)[0]>8).sort((a,b)=>a[1]-b[1]);c.first=cand[0]?.[0]||null;if(c.first)jFly(c.first,60);else jLook(180,30,95)})},
  text:c=>c.first?`Zuerst tauchen Planeten und die hellsten Sterne auf – hier ${c.first.name}. Je dunkler der Himmel wird, desto mehr Sterne folgen.`:"Zuerst tauchen Planeten und die hellsten Sterne auf. Je dunkler der Himmel wird, desto mehr Sterne folgen."},
 {head:"Die Milchstraße",dur:13000,go(c){if(!c.ts)return;jSky(()=>{jTime(c.dark,60);jPollution(0);setup();
   let best=null,bs=-1;for(const[l,b,w]of [[0,0,1],[20,0,.9],[75,1,.85],[120,0,.6],[165,0,.45],[285,-1,.9],[305,0,.85],[330,0,.8]]){const v=jGal(l,b),a=altaz(v)[0],s=a>10?w*Math.sin(a*D):a/1000;if(s>bs){bs=s;best=v}}
   const[a,z]=altaz(best);jLook(z,Math.max(25,Math.min(70,a)),110)})},
  text:c=>`Fernab der Stadtlichter erscheint das Band der Milchstraße: das Licht von Milliarden Sternen unserer eigenen Galaxie, durchzogen von dunklen Staubwolken.${c.minAlt>-12?" Um diese Jahreszeit wird es hier nachts nicht ganz dunkel; die Milchstraße bleibt blass.":""}`},
 {head:"Lichtverschmutzung",dur:12000,go(c){if(!c.ts)return;jSky(()=>{jPollution(0);[1,2,3].forEach((v,k)=>jLater(700+k*750,()=>jPollution(v)))})},
  text:"So sähe derselbe Himmel mitten in einer Großstadt aus: Die Lichtglocke überstrahlt die Milchstraße und alle schwächeren Sterne. Nur die hellsten Sterne und die Planeten bleiben."},
 {head:"Und jetzt du",dur:0,go(c){if(!c.ts)return;jPollution(0);uiSetSpeed(0)},
  text:"Zurück am dunklen Himmel, die Zeit steht. Ziehe zum Umsehen, tippe Sterne an, und lass die Nacht mit dem Zeitregler unten weiterlaufen – oder kehre mit „Jetzt“ in die Gegenwart zurück."}
 ]}
];

function reiseStart(id){
 const r=REISEN.find(x=>x.id===id);if(!r)return;
 if(JR.intro)introFinish(true);if(JR.reise)reiseEnd(false);
 closePanels();evLeaveViews();if(BH3.full)bh3Close();if(evActive)evHideCard();camClear();
 JR.reise=r;JR.auto=true;JR.ctx={};JR.prev={real:st.real,pollution:st.pollution,live:st.live,t:st.simT,speed:st.speed};
 r.init?.();
 jEl.className="journey reise";jEl.hidden=false;jCv.hidden=true;$("jSkip").hidden=true;$("jTitle").hidden=true;
 document.body.classList.add("reise");syncAuto();reiseGo(0);
 setTimeout(()=>{if(JR.reise===r)$("jNext").focus({preventScroll:true})},80);
}
function reiseGo(i){
 const r=JR.reise;if(!r)return;i=Math.max(0,Math.min(r.steps.length-1,i));JR.i=i;JR.tok++;clearTimeout(JR.timer);
 const s=r.steps[i],last=i===r.steps.length-1;focusHide();
 try{s.go(JR.ctx)}catch(e){console.warn("Reise:",e)}
 let text="";try{text=typeof s.text==="function"?s.text(JR.ctx):s.text}catch(e){console.warn("Reise:",e)}
 $("jStep").textContent=`${r.short} · ${i+1} von ${r.steps.length}`;$("jHead").textContent=s.head;$("jText").textContent=text;
 $("jPrev").disabled=i===0;$("jNext").textContent=last?"Fertig":"Weiter";$("jAuto").hidden=last;
 jCard.hidden=false;jCard.classList.remove("swap");void jCard.offsetWidth;jCard.classList.add("swap");
 reiseTimer();
}
// Fortschrittsbalken und automatisches Weiterschalten der aktuellen Station
function reiseTimer(){
 clearTimeout(JR.timer);const r=JR.reise,bar=$("jProg");if(!r)return;const s=r.steps[JR.i],last=JR.i===r.steps.length-1;
 bar.style.transition="none";bar.style.width=last?"100%":"0";void bar.offsetWidth;
 if(!JR.auto||last||!s.dur)return;
 bar.style.transition=`width ${s.dur}ms linear`;bar.style.width="100%";
 const tok=JR.tok;JR.timer=setTimeout(()=>{if(tok===JR.tok&&JR.reise===r)reiseGo(JR.i+1)},s.dur);
}
function syncAuto(){const b=$("jAuto");b.textContent=JR.auto?"Pause":"Abspielen";b.setAttribute("aria-pressed",String(JR.auto));b.title=JR.auto?"Automatisches Weiterschalten anhalten":"Automatisch weiterschalten"}
function reisePause(){if(!JR.reise||!JR.auto)return;JR.auto=false;syncAuto();clearTimeout(JR.timer);const bar=$("jProg"),w=getComputedStyle(bar).width;bar.style.transition="none";bar.style.width=w}
function reiseEnd(restore=true){
 const r=JR.reise;if(!r)return;JR.reise=null;JR.tok++;clearTimeout(JR.timer);
 const hadFocus=jEl.contains(document.activeElement);
 jCard.hidden=true;document.body.classList.remove("reise");focusHide();
 setTimeout(()=>{if(!JR.reise&&!JR.intro)jEl.hidden=true},320);
 if(restore){const p=JR.prev;jMode(p.real);if(st.pollution!==p.pollution)jPollution(p.pollution);
  if(!r.keepTime){if(p.live)uiSetSpeed(1,true);else jTime(p.t,p.speed)}}
 if(hadFocus)$("tabExplore").focus({preventScroll:true});
}
$("jNext").onclick=()=>{const r=JR.reise;if(!r)return;if(JR.i>=r.steps.length-1)reiseEnd();else reiseGo(JR.i+1)};
$("jPrev").onclick=()=>{if(JR.reise&&JR.i>0)reiseGo(JR.i-1)};
$("jAuto").onclick=()=>{if(!JR.reise)return;if(JR.auto){reisePause();return}JR.auto=true;syncAuto();reiseGo(JR.i+1<JR.reise.steps.length?JR.i+1:JR.i)};
$("jEnd").onclick=()=>reiseEnd();
// Erzähltext einklappen (bleibt für die laufende Reise so); die Automatik läuft weiter
$("jFold").onclick=()=>{const zu=!jCard.classList.contains("zu");jCard.classList.toggle("zu",zu);const b=$("jFold");b.setAttribute("aria-expanded",String(!zu));b.setAttribute("aria-label",zu?"Erzähltext aufklappen":"Erzähltext einklappen")};
// Eigene Bedienung während einer Reise (Ziehen, Zoomen, Zeitleiste) hält die Automatik an
document.addEventListener("pointerdown",e=>{if(JR.reise&&!jCard.contains(e.target))reisePause()},true);
addEventListener("wheel",()=>{if(JR.reise)reisePause()},{capture:true,passive:true});
addEventListener("keydown",e=>{if(!JR.reise)return;if(e.key==="Escape"){e.preventDefault();e.stopImmediatePropagation();reiseEnd()}else if(!jCard.contains(e.target))reisePause()},true);
// Einträge unter Entdecken → Geführte Reisen
document.querySelectorAll("[data-reise]").forEach(b=>b.onclick=()=>reiseStart(b.dataset.reise));
$("introReplay").onclick=()=>{closePanels();introStart()};

/* Quelle: sternkarte/programm/05-physiklabor.js */
/* ---------- Physik-Labor (V3, ohne externe Bibliotheken) ---------- */
const LAB=$('lab'),LC=$('labCanvas'),LG=LC.getContext('2d');
const TAU=Math.PI*2, LCL=(x,a,b)=>Math.max(a,Math.min(b,x)), LNUM=(n,d=2)=>Number(n).toLocaleString('de-DE',{maximumFractionDigits:d});
const LMOD=[
 {name:'Pulsare',sub:'Ein rotierender Neutronenstern als kosmischer Leuchtturm',controls:[['period','Rotationsperiode',.1,2,.05,.45,' s'],['alpha','Magnetische Neigung',0,90,1,45,'°'],['obs','Beobachtungswinkel',0,90,1,50,'°'],['beam','Strahlkegel-Halbwinkel',3,35,1,15,'°'],['rate','Zeitlupe',.05,1,.05,.2,'×']],note:'Geometrisches Leuchtturmmodell mit zwei entgegengesetzten Magnetpolen. Kein Modell der Magnetosphäre oder der Radioemission; Zeitlupe verändert nur die Darstellung.'},
 {name:'Sternentwicklung',sub:'Von der Gaswolke zum kompakten Sternrest',controls:[['mass','Anfangsmasse',.5,40,.5,1,' M☉'],['stage','Entwicklungsfortschritt',0,100,.1,0,'%'],['rate','Animationsgeschwindigkeit',.25,3,.25,1,'×']],note:'Schematische Sternentwicklung für isolierte Sterne. Die Hauptreihen-Lebensdauer ist eine grobe Potenzgesetz-Näherung; Massenübergänge und Endstadien hängen u. a. von Metallizität, Massenverlust und Rotation ab. Sehr massearme Sterne haben ihre Endstadien noch nicht erreicht.'},
 {name:'Gravitationslinse',sub:'Ein kompaktes Objekt verbiegt Licht und erzeugt Mehrfachbilder',controls:[['mass','Linsenmasse',.1,100,.1,10,' M☉'],['offset','Quellenposition / Einsteinradius',-3,3,.02,.65,''],['radius','Quellenradius / Einsteinradius',.04,.5,.01,.12,'']],note:'Dünne Punktmassenlinse im schwachen Feld, D_L = 4 kpc, D_S = 8 kpc. Berechnete Bildpositionen, Einsteinradius und Punktquellen-Verstärkung. Die ausgedehnte Quelle wird durch Abtastpunkte dargestellt; keine realistische Relativitäts-Raytracing-Simulation nahe dem Horizont.'},
 {name:'Planet X',sub:'Hypothetische Gravitation im äußeren Sonnensystem',controls:[['mass','Hypothetische Masse',0,20,.5,7,' M⊕'],['axis','Große Halbachse',250,800,10,450,' AE'],['ecc','Exzentrizität',0,.5,.01,.25,''],['rate','Simulationsgeschwindigkeit',100,2000,50,600,' Jahre/s']],note:'Hypothetisches Experiment, kein Nachweis eines neunten Planeten. Newtonsche ebene Sonne–Planet-X–Testteilchen-Näherung, vorgegebene Keplerbahn, masselose Testteilchen und heliozentrischer indirekter Term. Andere Planeten, galaktische Gezeiten und Kollisionen fehlen. Bahnen sind Beispielbahnen, keine Vorhersagen realer TNOs.'},
 {name:'Universumsreise',sub:'Vom Erddurchmesser bis zum beobachtbaren Universum',controls:[['scale','Entfernungsskala (log₁₀ Meter)',7,27,.01,7,''],['rate','Reisegeschwindigkeit',.2,2,.1,.8,' Dekaden/s']],note:'Logarithmische Skalenreise mit schematischen, nicht maßstäblich verbundenen Szenen. Der sichtbare Kosmos ist keine Kugel mit der Erde als physischem Mittelpunkt; der Beobachter bildet lediglich das Zentrum seines beobachtbaren Bereichs.'},
 {name:'Relativität',sub:'Gravitative und kinematische Zeitdilatation',controls:[['mass','Masse des Schwarzen Lochs',1,50,1,10,' M☉'],['r','Abstand in Schwarzschildradien',1.05,20,.05,3,' rₛ'],['v','Lokale Geschwindigkeit',0,.99,.01,.6,' c']],note:'Schwarzschild-Metrik eines nicht rotierenden Schwarzen Lochs. Die Uhr bewegt sich lokal mit v relativ zu einem statischen Beobachter bei festem r; die Vergleichsuhr liegt im Unendlichen. Das Produkt der Zeitfaktoren gilt für diese festgelegte Situation, nicht für einen frei fallenden Beobachter. Raumzeitgitter nur symbolisch.'}
];
const LS={i:0,p:{},time:0,phase:0,pause:false,dirty:true,lastRead:0,planet:null,scale:7,drag:null};let LW=1,LH=1;
const randLab=seeded(944), LABSTARS=Array.from({length:240},()=>[randLab(),randLab(),randLab()]);
function labText(t,x,y,size=13,color='#d5e3fa',align='left'){LG.fillStyle=color;LG.font=`${size}px Inter,system-ui,sans-serif`;LG.textAlign=align;LG.textBaseline='middle';LG.fillText(t,x,y)}
function labLine(points,col='#627ea6',width=1,close=false){if(!points.length)return;LG.strokeStyle=col;LG.lineWidth=width;LG.beginPath();points.forEach((p,i)=>i?LG.lineTo(...p):LG.moveTo(...p));if(close)LG.closePath();LG.stroke()}
function labCircle(x,y,r,c,stroke=false){if(r<=0||!Number.isFinite(r))return;LG.beginPath();LG.arc(x,y,r,0,TAU);if(stroke){LG.strokeStyle=c;LG.lineWidth=1.2;LG.stroke()}else{LG.fillStyle=c;LG.fill()}}
function labGlow(x,y,r,c){if(r<=0)return;const g=LG.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,rgba(c,.65));g.addColorStop(1,rgba(c,0));labCircle(x,y,r,g)}
function labBall(x,y,r,c){labGlow(x,y,r*1.9,c);const g=LG.createRadialGradient(x-r*.3,y-r*.4,0,x,y,r);g.addColorStop(0,'#fff');g.addColorStop(.38,c);g.addColorStop(1,'#11182a');labCircle(x,y,r,g)}
function labBackdrop(){const g=LG.createRadialGradient(LW*.5,LH*.36,0,LW*.5,LH*.36,Math.max(LW,LH)*.75);g.addColorStop(0,'#121d35');g.addColorStop(1,'#03050a');LG.fillStyle=g;LG.fillRect(0,0,LW,LH);for(const [x,y,r] of LABSTARS){LG.globalAlpha=.15+r*.65;LG.fillStyle=r>.92?'#a8d5ff':'#d9e6ff';LG.fillRect(x*LW,y*LH,r>.95?1.8:.8,r>.95?1.8:.8)}LG.globalAlpha=1}
function labRead(html,explain){const n=performance.now();if(n-LS.lastRead<110)return;LS.lastRead=n;$('labRead').innerHTML=html;$('labExplain').textContent=explain}
function labSet(key,value,fromSim=false){LS.p[key]=value;if(!fromSim){LS.dirty=true;if((LS.i===1&&key==="stage")||(LS.i===4&&key==="scale")){LS.pause=true;labPauseText()}}const el=$('l_'+key);if(el){if(fromSim)el.value=value;const c=LMOD[LS.i].controls.find(v=>v[0]===key);$('lo_'+key).textContent=LNUM(value,2)+c[6]}if(!fromSim&&LS.i===3&&['mass','axis','ecc'].includes(key))labPlanetReset();if(!fromSim&&LS.i===1&&key==='stage')LS.time=value;if(!fromSim&&LS.i===4&&key==='scale')LS.scale=value;LS.lastRead=0}
function labSwitch(i){LS.i=i;LS.dirty=true;LS.p={};LS.time=0;LS.phase=0;LS.pause=REDUCED.matches;LS.lastRead=0;const m=LMOD[i];$('labTitle').textContent=m.name;$('labSub').textContent=m.sub;$('labNote').textContent=m.note;$('labRead').textContent='';$('labExplain').textContent='';$('labTabs').querySelectorAll('button').forEach((b,k)=>{b.classList.toggle('on',k===i);b.setAttribute('aria-pressed',String(k===i))});$('labControls').replaceChildren();for(const [key,label,min,max,step,def,unit] of m.controls){LS.p[key]=def;const l=document.createElement('label');l.className='labControl';l.htmlFor='l_'+key;l.textContent=label;const o=document.createElement('output');o.id='lo_'+key;o.textContent=LNUM(def)+unit;l.append(o);const r=document.createElement('input');r.type='range';r.id='l_'+key;r.min=min;r.max=max;r.step=step;r.value=def;r.addEventListener('input',()=>labSet(key,+r.value));l.append(r);$('labControls').append(l)}if(i===3)labPlanetReset();if(i===4)LS.scale=7;labPauseText();if(!LAB.hidden)labDraw()}
function labPauseText(){$('labPause').textContent=LS.pause?'Start':'Pause';$('labPause').setAttribute('aria-pressed',String(LS.pause))}
function openLab(){closePanels();closeSize();closeCon();closeMap();closeGal();vel=[0,0];LAB.hidden=false;labSwitch(LS.i);$('labClose').focus({preventScroll:true})}
function closeLab(){LAB.hidden=true;LS.drag=null;$('openLab').blur()}
LMOD.forEach((m,i)=>{const b=document.createElement('button');b.className='chip';b.textContent=m.name;b.onclick=()=>labSwitch(i);$('labTabs').append(b)});
$('openLab').onclick=openLab;$('labClose').onclick=closeLab;$('labReset').onclick=()=>labSwitch(LS.i);$('labPause').onclick=()=>{LS.pause=!LS.pause;LS.dirty=true;if(!LS.pause&&LS.i===1&&LS.time>=100){LS.time=0;labSet('stage',0,true)}if(!LS.pause&&LS.i===4&&LS.scale>=27){LS.scale=7;labSet('scale',7,true)}labPauseText()};
LC.addEventListener('pointerdown',e=>{if(LS.i!==2&&LS.i!==4)return;LC.setPointerCapture(e.pointerId);LS.drag={x:e.clientX,v:LS.i===2?LS.p.offset:LS.scale};if(LS.i===4){LS.pause=true;labPauseText()}});LC.addEventListener('pointermove',e=>{if(!LS.drag)return;const dx=e.clientX-LS.drag.x;if(LS.i===2)labSet('offset',LCL(LS.drag.v+dx/LW*6,-3,3));if(LS.i===4)labSet('scale',LCL(LS.drag.v-dx/LW*8,7,27))});LC.addEventListener('pointerup',()=>LS.drag=null);LC.addEventListener('pointercancel',()=>LS.drag=null);LC.addEventListener('wheel',e=>{if(LS.i!==4)return;e.preventDefault();LS.pause=true;labPauseText();labSet('scale',LCL(LS.scale+Math.sign(e.deltaY)*.4,7,27))},{passive:false});
function pulsarSignal(phi){const a=LS.p.alpha*D,o=LS.p.obs*D,b=LS.p.beam*D,cos=Math.cos(a)*Math.cos(o)+Math.sin(a)*Math.sin(o)*Math.cos(phi);const angle=Math.acos(LCL(Math.abs(cos),0,1));return angle<b?Math.exp(-3*(angle/b)**2):0}
function labPulsar(){const p=LS.p,phi=LS.phase,xc=LW*.48,yc=LH*.38,r=Math.min(LW,LH)*.13,axis=p.alpha*D,obs=p.obs*D;const beam=[Math.sin(axis)*Math.cos(phi),Math.sin(axis)*Math.sin(phi),Math.cos(axis)],look=[Math.sin(obs),0,Math.cos(obs)];const proj=v=>[xc+r*(v[0]*.92-v[1]*.38),yc-r*(v[2]*.92+v[0]*.2+v[1]*.2)];const O=proj([0,0,0]);labLine([proj([0,0,-2.4]),proj([0,0,2.4])],'#7993bb',1.2);labText('Rotationsachse',xc+10,yc-r*2.2,11,'#93a9c9');
const cone=(sign)=>{const B=beam.map(v=>v*sign),u=[-Math.sin(phi),Math.cos(phi),0],v=[B[1]*u[2]-B[2]*u[1],B[2]*u[0]-B[0]*u[2],B[0]*u[1]-B[1]*u[0]],len=2.85,spread=Math.tan(p.beam*D)*len*.9,base=B.map(z=>z*len),pts=[];for(let j=0;j<=32;j++){const a=j*TAU/32;pts.push(proj(base.map((z,k)=>z+spread*(Math.cos(a)*u[k]+Math.sin(a)*v[k]))))}LG.fillStyle='rgba(80,202,255,.13)';LG.beginPath();LG.moveTo(...O);pts.forEach(z=>LG.lineTo(...z));LG.closePath();LG.fill();labLine(pts,'#55d9ff88',1.3,true);labLine([O,proj(base)],'#8ceaff',1.8);for(let j=0;j<pts.length;j+=8)labLine([O,pts[j]],'#55d9ff38',1)};cone(-1);labBall(xc,yc,r,'#7fbbff');for(let j=0;j<5;j++){LG.strokeStyle='rgba(143,216,255,.3)';LG.lineWidth=1;LG.beginPath();LG.ellipse(xc,yc,r*(1.1+j*.22),r*(.32+j*.12),phi*.3,0,TAU);LG.stroke()}cone(1);const end=proj(look.map(v=>v*2.8));LG.setLineDash([4,4]);labLine([O,end],'#ffd98a',1.4);LG.setLineDash([]);labCircle(...end,4,'#ffd98a');labText('Beobachter',LCL(end[0]+7,8,LW-80),LCL(end[1]-10,14,LH-95),11,'#ffd98a');
const sig=pulsarSignal(phi),gx=16,gy=LH*.74,gw=LW-32,gh=Math.max(30,LH*.2);LG.fillStyle='#060d1be8';LG.fillRect(gx,gy,gw,gh);labLine([[gx,gy+gh],[gx+gw,gy+gh]],'#637695');let points=[];for(let i=0;i<=220;i++)points.push([gx+i/220*gw,gy+gh-4-(gh-8)*pulsarSignal(phi-TAU*2*(1-i/220))]);labLine(points,'#8ceaff',2);labText('Empfangenes Pulssignal · letzte 2 Umdrehungen',gx+5,gy-11,11);if(sig>.1)labGlow(...end,16,'#ffd98a');const angle=Math.acos(LCL(Math.abs(beam.reduce((s,v,k)=>s+v*look[k],0)),0,1))/D;labRead(`Frequenz: <b>${LNUM(1/p.period)} Hz</b><br>Winkel zum nächsten Pol: <b>${LNUM(angle,1)}°</b><br>Signal: <b>${sig>.01?'Puls':'kein Puls'}</b>`,'Wenn ein Strahlkegel beim Drehen die Sichtlinie schneidet, empfängt der Beobachter einen Puls.')}
function labEvolution(){const p=LS.p,m=p.mass,t=p.stage/100,xc=LW*.5,yc=LH*.43,R=Math.min(LW,LH)*.2,high=m>=8,bh=m>=22;let stage,c,r,age,desc,ms=10*m**-2.5;
if(t<.08){stage='Protostern';c='#ed9161';r=R*(.2+t*4);age=ms*.001*t/.08;desc='Gas und Staub kollabieren; der Kern heizt sich auf.'}else if(t<.7){stage='Hauptreihe';c=m>4?'#8baeff':m>1.4?'#f5f0d4':m<.75?'#ff8e62':'#ffcf67';r=R*LCL(.42*m**.22,.33,.78);age=ms*(t-.08)/.62;desc='Wasserstofffusion liefert Energie und stabilisiert den Stern.'}else if(t<.88){stage=high?'Roter Überriese / Riesenstadium':'Roter Riese';c='#ff7649';r=R*(.65+(.23+.6*(t-.7)/.18));age=ms*(1+.08*(t-.7)/.18);desc='Der Kern entwickelt sich weiter, die äußeren Schichten können stark expandieren.'}else if(t<.93){stage=high?'Kernkollaps / mögliche Supernova':'Planetarischer Nebel';c=high?'#ffd58e':'#8ddcff';r=R*.27;age=ms*1.08;desc=high?'Der massive Kern kollabiert; je nach Stern kann eine Supernova auftreten.':'Die Hülle wird abgestoßen und der heiße Kern bleibt zurück.'}else{stage=high?(bh?'Mögliches Schwarzes Loch':'Möglicher Neutronenstern'):'Weißer Zwerg';c='#d7e9ff';r=R*(high?.09:.14);age=ms*1.08;desc=high?(bh?'Ein kompakter Rest kann zum Schwarzen Loch kollabieren.':'Ein sehr kompakter, neutronenreicher Sternrest bleibt zurück.'):'Der kompakte Sternrest kühlt ohne anhaltende Kernfusion aus.'}
if(t<.08||t>=.88&&t<.93){const n=180,u=t<.08?1-t/.08:(t-.88)/.05;for(let i=0;i<n;i++){const q=LABSTARS[i],a=q[0]*TAU+LS.phase*.02,rad=R*(.35+q[1]*1.5)*(t<.08?.5+.7*u:.65+u*1.2);labCircle(xc+Math.cos(a)*rad,yc+Math.sin(a)*rad*.85,1+q[2]*2,rgba(c,.08+q[2]*.28))}}if(t>=.93&&high&&bh){labGlow(xc,yc,R*.55,'#ff9b58');labCircle(xc,yc,r*1.7,'#000');labCircle(xc,yc,r*1.9,'#ffd0a1',true)}else labBall(xc,yc,r,c);
labText(stage,xc,LH*.09,Math.min(21,LW/20),'#f0f5ff','center');const y=LH*.86,x=20,w=LW-40;const marks=[[0,'Entstehung'],[.08,'Hauptreihe'],[.7,'Riese'],[.88,'Endphase'],[1,'Rest']];labLine([[x,y],[x+w,y]],'#344e77',4);labLine([[x,y],[x+w*t,y]],'#8ceaff',4);marks.forEach(([f,n],i)=>{labCircle(x+f*w,y,3,'#adc6ed');labText(n,x+f*w,y+(i%2?-17:17),10,'#c2cee2',i===0?'left':i===4?'right':'center')});labCircle(x+w*t,y,6,'#8ceaff');const fmtAge=a=>a>=1?LNUM(a)+' Mrd. Jahre':LNUM(a*1000,1)+' Mio. Jahre';labRead(`Masse: <b>${LNUM(m)} M☉</b><br>Hauptreihe ≈ <b>${fmtAge(ms)}</b><br>Alter (grob): <b>${fmtAge(age)}</b><br>Phase: <b>${stage}</b>`,desc)}
function labLens(){const p=LS.p,xc=LW*.53,yc=LH*.47,R=Math.min(LW,LH)*.205,b=p.offset,rad=p.radius,theta=Math.sqrt(4*1.476625e3*p.mass*.5/(4*3.085677581e19))*206264806.247;labCircle(xc,yc,R,'#4c6a9570',true);LG.setLineDash([3,5]);labLine([[xc-R*2.5,yc],[xc+R*2.5,yc]],'#425774');LG.setLineDash([]);labGlow(xc,yc,R*.23,'#ffbd76');labCircle(xc,yc,R*.09,'#050509');labCircle(xc,yc,R*.1,'#ffc38a',true);const srcX=xc+b*R;labCircle(srcX,yc,rad*R,'#e2bbf8',true);labText('Quelle (unverzerrt)',LCL(srcX,60,LW-60),yc+rad*R+16,10,'#e2bbf8','center');for(let i=0;i<900;i++){const a=TAU*((i*.61803398875)%1),rr=rad*Math.sqrt((i+.5)/900),sx=b+rr*Math.cos(a),sy=rr*Math.sin(a),u=Math.hypot(sx,sy);if(u<1e-7)continue;const root=Math.sqrt(u*u+4);for(const k of [(u+root)/2,(u-root)/2]){const px=xc+k*sx/u*R,py=yc+k*sy/u*R;labCircle(px,py,1.1,'rgba(116,219,255,.28)')}}const u=Math.abs(b),tplus=(b+Math.sqrt(b*b+4))/2,tminus=(b-Math.sqrt(b*b+4))/2;labText('Einsteinradius',xc,yc-R-15,12,'#8ceaff','center');labText('Linsenmasse',xc,yc+R+18,11,'#ffd98a','center');labRead(`Einsteinradius: <b>${LNUM(theta,3)} mas</b><br>Bild A: <b>${LNUM(tplus*theta,3)} mas</b><br>Bild B: <b>${LNUM(tminus*theta,3)} mas</b><br>Punktquellen-Verstärkung: <b>${u<1e-5?'formal ∞':LNUM((u*u+2)/(u*Math.sqrt(u*u+4)),2)+'×'}</b>`,'Verschiebe die Quelle oder ziehe im Bild. Bei exakter Ausrichtung entsteht ein Einsteinring; eine Quelle endlicher Größe hat endliche Verstärkung.')}
const PLG=4*Math.PI*Math.PI, M_E=3.0034896e-6;
function labPlanetReset(){const p=LS.p,a=p.axis||450;LS.planet={years:0,accum:0,trailAt:-1,parts:[],ref:null};for(let i=0;i<4;i++){const A=a*[.58,.82,1.13,1.37][i],e=[.12,.21,.14,.27][i],f=[.9,2.2,3.8,5.2][i],r=A*(1-e),v=Math.sqrt(PLG*(2/r-1/A));LS.planet.parts.push({x:r*Math.cos(f),y:r*Math.sin(f),vx:-v*Math.sin(f),vy:v*Math.cos(f),trail:[],a:A,c:['#83e6ff','#ffd68c','#bc98ff','#9af0b8'][i]})}LS.planet.ref={...LS.planet.parts[1],trail:[]}}
function pxPos(t){const a=LS.p.axis,e=LS.p.ecc,n=TAU/Math.sqrt(a**3),E=kep(n*t+.35,e);return[a*(Math.cos(E)-e),a*Math.sqrt(1-e*e)*Math.sin(E)]}
function pxAcc(o,t,withX){const rr=Math.max(1,Math.hypot(o.x,o.y)),g=-PLG/(rr**3);let ax=g*o.x,ay=g*o.y;if(withX&&LS.p.mass>0){const [x,y]=pxPos(t),dx=x-o.x,dy=y-o.y,dr=(dx*dx+dy*dy+.25)**1.5,pr=Math.hypot(x,y)**3,mu=PLG*LS.p.mass*M_E;ax+=mu*(dx/dr-x/pr);ay+=mu*(dy/dr-y/pr)}return[ax,ay]}
function pxStep(dt){const pl=LS.planet,t=pl.years;for(const o of [...pl.parts,pl.ref]){let [ax,ay]=pxAcc(o,t,o!==pl.ref);o.vx+=ax*dt/2;o.vy+=ay*dt/2;o.x+=o.vx*dt;o.y+=o.vy*dt;[ax,ay]=pxAcc(o,t+dt,o!==pl.ref);o.vx+=ax*dt/2;o.vy+=ay*dt/2}pl.years+=dt;if(pl.years-pl.trailAt>30){pl.trailAt=pl.years;for(const o of [...pl.parts,pl.ref]){o.trail.push([o.x,o.y]);if(o.trail.length>800)o.trail.shift()}}}
function labPlanet(){const pl=LS.planet,p=LS.p,xc=LW*.5,yc=LH*.48,lim=Math.min(LW,LH)*.44,s=lim/(p.axis*1.85),P=(x,y)=>[xc+x*s,yc-y*s];labCircle(xc,yc,4,'#ffdd83');labGlow(xc,yc,15,'#ffcc73');labCircle(xc,yc,30.07*s,'#6f90b5',true);const op=[];for(let j=0;j<=160;j++){const a=TAU*j/160;op.push(P(p.axis*(Math.cos(a)-p.ecc),p.axis*Math.sqrt(1-p.ecc**2)*Math.sin(a)))}LG.setLineDash([5,5]);labLine(op,'#ff9e638c',1.4);LG.setLineDash([]);const [xx,xy]=pxPos(pl.years),pp=P(xx,xy);labCircle(...pp,6,'#ffab70');labText('Planet X',pp[0]+9,pp[1]-9,11,'#ffbd91');for(const o of [...pl.parts,pl.ref]){if(o.trail.length){LG.setLineDash(o===pl.ref?[3,5]:[]);labLine(o.trail.map(v=>P(...v)),o===pl.ref?'#c9d2dd60':rgba(o.c,.4),1.2);LG.setLineDash([])}const q=P(o.x,o.y);labCircle(...q,o===pl.ref?3:4,o===pl.ref?'#e0e5ed':o.c)}const t=pl.parts[1],dist=Math.hypot(t.x-pl.ref.x,t.y-pl.ref.y),r=Math.hypot(t.x,t.y),vv=t.vx*t.vx+t.vy*t.vy,ae=1/(2/r-vv/PLG);labText('Neptunbahn (Referenzkreis)',xc,LH*.09,11,'#93afce','center');labText('Weiß gestrichelt: Vergleich ohne Planet X',12,LH-18,11);labRead(`Vergangene Zeit: <b>${LNUM(pl.years,0)} Jahre</b><br>Planet-X-Umlaufzeit: <b>${LNUM(Math.sqrt(p.axis**3),0)} Jahre</b><br>Abweichung Testkörper 2: <b>${LNUM(dist,3)} AE</b><br>Momentane Halbachse: <b>${ae>0?LNUM(ae,2)+' AE':'ungebunden'}</b>`, 'Die weiße Vergleichsbahn startet mit exakt denselben Bedingungen wie der gelbe Testkörper, aber ohne Planet X. Bei Masse null bleiben beide identisch. Sehr nahe Begegnungen sind numerisch geglättet (0,5 AE).')}
const UST=[{k:7,n:'Erde',size:'12.742 km Durchmesser',d:'Unser Planet. Der Mond liegt etwa 30 Erddurchmesser entfernt.'},{k:Math.log10(3.844e8),n:'Erde und Mond',size:'384.400 km mittlerer Abstand',d:'Das Licht braucht rund 1,28 Sekunden von der Erde zum Mond.'},{k:Math.log10(4.50e12),n:'Sonnensystem',size:'Neptun: ≈ 30 AE',d:'Die Planetenbahnen sind gegenüber den Planetendurchmessern riesig.'},{k:Math.log10(4.02e16),n:'Sternnachbarschaft',size:'Proxima Centauri: ≈ 4,25 Lj.',d:'Selbst der nächste Stern ist mehrere Lichtjahre entfernt.'},{k:Math.log10(1e5*9.4607e15),n:'Milchstraße',size:'≈ 100.000 Lichtjahre Durchmesser',d:'Unser Sonnensystem befindet sich im Orion-Sporn.'},{k:23,n:'Lokale Gruppe',size:'≈ 10 Mio. Lichtjahre Ausdehnung',d:'Milchstraße und Andromedagalaxie gehören zur Lokalen Gruppe.'},{k:25,n:'Kosmisches Netz',size:'Hunderte Mio. bis Mrd. Lichtjahre',d:'Galaxien bilden Filamente, Knoten und große Leerräume.'},{k:27,n:'Beobachtbares Universum',size:'≈ 93 Mrd. Lichtjahre Durchmesser',d:'Wegen der kosmischen Expansion ist die heutige Entfernung größer als die Lichtlaufzeit mal Lichtgeschwindigkeit.'}];
function uScene(i,alpha){if(alpha<=.001)return;LG.save();LG.globalAlpha=alpha;const x=LW*.5,y=LH*.46,R=Math.min(LW,LH)*.3;switch(i){case 0:labBall(x,y,R*.65,'#487fd7');LG.strokeStyle='#8fd7ff88';LG.lineWidth=2;labCircle(x,y,R*.68,'#8fd7ff',true);for(let j=0;j<20;j++){const a=LABSTARS[j][0]*TAU,r=LABSTARS[j][1]*R*.55;labCircle(x+Math.cos(a)*r,y+Math.sin(a)*r,R*.07,'#62a57d80')}break;case 1:labBall(x-R*.58,y,R*.22,'#487fd7');labBall(x+R*.9,y+R*.15,R*.06,'#adb3be');labLine([[x-R*.58,y+R*.35],[x+R*.9,y+R*.35]],'#8399be');break;case 2:labBall(x,y,R*.09,'#ffcc74');for(let j=0;j<8;j++){const r=R*(.16+j*.11),a=j*2.31+LS.phase*.025;LG.beginPath();LG.ellipse(x,y,r,r*.54,-.2,0,TAU);LG.strokeStyle='#7795b477';LG.stroke();labCircle(x+r*Math.cos(a),y+r*.54*Math.sin(a),3+j*.4,j<4?'#dcac84':'#81bef0')}break;case 3:for(let j=0;j<12;j++){const q=LABSTARS[j],px=x+(q[0]-.5)*R*2.5,py=y+(q[1]-.5)*R*1.7;labGlow(px,py,12,'#a8d9ff');labCircle(px,py,3,'#e8f2ff')}labBall(x,y,5,'#ffd98a');break;case 4:for(let j=0;j<700;j++){const q=LABSTARS[j%240],rad=R*(.04+((j*.618)%1)),a=(j%4)*TAU/4+rad/R*5+q[0]*.5;labCircle(x+rad*Math.cos(a),y+rad*Math.sin(a)*.58,1.2,'#bbc9ef99')}labGlow(x,y,R*.38,'#ffd6a0');labCircle(x+R*.52,y+R*.09,4,'#8ceaff');break;case 5:for(let j=0;j<16;j++){const q=LABSTARS[j],px=x+(q[0]-.5)*R*2.7,py=y+(q[1]-.5)*R*1.8;LG.save();LG.translate(px,py);LG.rotate(q[2]*TAU);LG.scale(1,.43);labGlow(0,0,8+q[2]*17,'#b9bdff');labCircle(0,0,2.5,'#ffe3b9');LG.restore()}break;default:{const pts=LABSTARS.slice(0,80).map(q=>[x+(q[0]-.5)*R*2.9,y+(q[1]-.5)*R*2]);if(i===7){LG.beginPath();LG.arc(x,y,R,0,TAU);LG.clip()}for(let j=0;j<pts.length;j++){let d0=Infinity,k0=0;for(let k=0;k<pts.length;k++){if(k===j)continue;const d=Math.hypot(pts[k][0]-pts[j][0],pts[k][1]-pts[j][1]);if(d<d0){d0=d;k0=k}}if(d0<R*.5)labLine([pts[j],pts[k0]],'#7fa8ed55',2);labCircle(...pts[j],1.5,'#c2d7ff')}if(i===7)labCircle(x,y,R,'#87b9f4',true);break}}LG.restore()}
function labUniverse(){const scale=LS.scale;let i=0;while(i<UST.length-1&&scale>UST[i+1].k)i++;const j=Math.min(i+1,UST.length-1),f=i===j?0:LCL((scale-UST[i].k)/(UST[j].k-UST[i].k),0,1),q=f*f*(3-2*f);uScene(i,1-q);uScene(j,q);const stg=UST[q<.5?i:j];labText(stg.n,LW/2,LH*.1,Math.min(23,LW/19),'#f0f5ff','center');labText(stg.size,LW/2,LH*.78,12,'#c4d8f2','center');labText('Ziehen / Mausrad: Skala ändern',LW/2,LH*.92,11,'#9ab2d4','center');const meters=10**scale,dist=meters<1e10?LNUM(meters/1000,0)+' km':meters<9.4607e15?LNUM(meters/1.495978707e11,2)+' AE':LNUM(meters/9.4607e15,1)+' Lj.';labRead(`Größenordnung: <b>10<sup>${LNUM(scale,2)}</sup> m</b><br>Entfernungsskala: <b>${dist}</b><br>Ansicht: <b>${stg.n}</b>`,stg.d)}
function labClock(x,y,r,t,col,caption){labCircle(x,y,r,'#0b1426');labCircle(x,y,r,col,true);for(let j=0;j<12;j++){const a=j*TAU/12;labLine([[x+Math.sin(a)*r*.8,y-Math.cos(a)*r*.8],[x+Math.sin(a)*r*.94,y-Math.cos(a)*r*.94]],'#98abc7',1.3)}const a=t*TAU/10;labLine([[x,y],[x+Math.sin(a)*r*.71,y-Math.cos(a)*r*.71]],col,2.5);labCircle(x,y,3,col);labText(caption,x,y+r+15,12,col,'center');labText(LNUM(t,2)+' s',x,y+r+33,13,'#eaf3ff','center')}
function labRelativity(){const p=LS.p,g=Math.sqrt(1-1/p.r),k=Math.sqrt(1-p.v*p.v),f=g*k,xc=LW*.5,yc=LH*.33,R=Math.min(LW,LH)*.12,rs=2.95325*p.mass;for(let j=0;j<8;j++){const r=R*(.8+j*.38);LG.beginPath();LG.ellipse(xc,yc,r,r*.38*(.5+j*.08),0,0,TAU);LG.strokeStyle='#4e76ae70';LG.stroke()}for(let j=0;j<12;j++){const pts=[],a=j*TAU/12;for(let k=0;k<=36;k++){const r=R*(.85+k*.075);pts.push([xc+r*Math.cos(a),yc+r*.46*Math.sin(a)+R*.55/(r/R)])}labLine(pts,'#41639188')}labGlow(xc,yc,R*1.6,'#ff9864');labCircle(xc,yc,R*.64,'#000');labCircle(xc,yc,R*.67,'#ffb785',true);const oR=R*(.85+Math.log(p.r)*.8),a=LS.phase*p.v;LG.beginPath();LG.ellipse(xc,yc,oR,oR*.42,0,0,TAU);LG.strokeStyle='#78d9fc99';LG.stroke();labCircle(xc+Math.cos(a)*oR,yc+Math.sin(a)*oR*.42,5,'#8ceaff');labText('Symbolische Raumzeit',xc,LH*.07,11,'#b0c8e9','center');const cr=Math.min(LW*.13,LH*.135);labClock(LW*.25,LH*.68,cr,LS.time,'#ffd98a','Uhr im Unendlichen');labClock(LW*.75,LH*.68,cr,LS.phase,'#8ceaff','Lokale Uhr');labRead(`Schwarzschildradius: <b>${LNUM(rs,1)} km</b><br>Abstand vom Zentrum: <b>${LNUM(p.r*rs,1)} km</b><br>Gravitationsfaktor: <b>${LNUM(g,4)}</b><br>Bewegungsfaktor: <b>${LNUM(k,4)}</b><br>Eigenzeit pro 1 s fern: <b>${LNUM(f,4)} s</b><br>60 s fern entsprechen: <b>${LNUM(60*f,2)} s</b>`,'dτ/dt = √(1 − rₛ/r) · √(1 − v²/c²). Je näher am Horizont und je höher die lokale Geschwindigkeit, desto langsamer vergeht die Eigenzeit gegenüber der fernen Uhr.')}
function labDraw(){if(LAB.hidden)return;LS.dirty=false;const b=LC.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,1.5);if(b.width<1||b.height<1)return;LW=b.width;LH=b.height;const w=Math.round(LW*d),h=Math.round(LH*d);if(LC.width!==w||LC.height!==h){LC.width=w;LC.height=h}LG.setTransform(d,0,0,d,0,0);labBackdrop();[labPulsar,labEvolution,labLens,labPlanet,labUniverse,labRelativity][LS.i]()}
let labLastDraw=0,labLastUI=0;
function labFrame(now,dt){const p=LS.p,d=Math.min(.05,dt/1000);if(!LS.pause){if(LS.i===0)LS.phase=(LS.phase+d*TAU/p.period*p.rate)%TAU;else if(LS.i===1){LS.time=Math.min(100,LS.time+d*3*p.rate);p.stage=LS.time;LS.phase+=d;if(LS.time>=100){LS.pause=true;labPauseText()}}else if(LS.i===3){const pl=LS.planet;pl.accum+=d*p.rate;let n=0;while(pl.accum>=1&&n++<120){pxStep(1);pl.accum-=1}}else if(LS.i===4){LS.scale=Math.min(27,LS.scale+d*p.rate);p.scale=LS.scale;LS.phase+=d;if(LS.scale>=27){LS.pause=true;labPauseText()}}else if(LS.i===5){LS.time+=d;LS.phase+=d*Math.sqrt(1-1/p.r)*Math.sqrt(1-p.v*p.v)}}if(now-labLastUI>110){labLastUI=now;if(LS.i===1)labSet('stage',LS.time,true);if(LS.i===4)labSet('scale',LS.scale,true)}if(now-labLastDraw>22){labLastDraw=now;const b=LC.getBoundingClientRect();if(LS.dirty||b.width!==LW||b.height!==LH||(!LS.pause&&LS.i!==2))labDraw()}}

const updateBar=()=>document.documentElement.style.setProperty("--barH",(document.querySelector(".bar").offsetHeight+6)+"px");updateBar();if(typeof ResizeObserver!=="undefined")new ResizeObserver(updateBar).observe(document.querySelector(".bar"));

/* Quelle: sternkarte/programm/06-planeten-designs.js */
/* ---------- Eigene Planetenoberflächen ---------- */
const DESIGN_NAMES={sonne:"Sonne",merkur:"Merkur",venus:"Venus",erde:"Erde",mars:"Mars",jupiter:"Jupiter",saturn:"Saturn",uranus:"Uranus",neptun:"Neptun",mond:"Mond"};
const DESIGN_ID=Object.fromEntries(Object.entries(DESIGN_NAMES).map(([k,v])=>[v,k]));
const DESIGN={list:[],active:new Map(),local:new Map(),intent:new Map(),gpu:new Map(),pending:new Map(),seq:0};
const DESIGN_MAX=10*1024*1024;
function designSkin(nm){return DESIGN.active.get(DESIGN_ID[nm])?.skin||null}
function designFree(nm){
 planetCache.delete(nm);delete GLP.cache[nm];
 const item=DESIGN.gpu.get(nm);if(item){if(item.gl&&item.tex)item.gl.deleteTexture(item.tex);DESIGN.gpu.delete(nm)}
}
function designGL(nm,skin,gl){
 const old=DESIGN.gpu.get(nm);if(old&&old.id===skin.id&&old.gl===gl)return old.tex;
 designFree(nm);let tx=null;
 try{
  tx=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tx);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,skin.c);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.generateMipmap(gl.TEXTURE_2D);
  if(gl.getError()!==gl.NO_ERROR){gl.deleteTexture(tx);tx=null}
 }catch(e){if(tx)gl.deleteTexture(tx);tx=null}
 DESIGN.gpu.set(nm,{gl,tex:tx,id:skin.id});return tx;
}
function designApply(body,key,skin){
 designFree(DESIGN_NAMES[body]);
 if(skin)DESIGN.active.set(body,{key,skin});else DESIGN.active.delete(body);
}
function designManifest(j){
 if(!j||j.version!==1||!Array.isArray(j.designs))return [];
 const items=[],seen=new Set(),defaults=new Set();
 for(const x of j.designs.slice(0,100)){
  if(!x||!Object.prototype.hasOwnProperty.call(DESIGN_NAMES,x.body)||typeof x.id!=="string"||!/^[a-z0-9][a-z0-9-]{0,39}$/.test(x.id)||
     typeof x.title!=="string"||!x.title.trim()||typeof x.image!=="string"||!/^[a-z0-9][a-z0-9_-]{0,70}\.(?:jpg|jpeg|png|webp)$/i.test(x.image))continue;
  const key=x.body+":"+x.id;if(seen.has(key))continue;seen.add(key);
  const initial=x.default===true&&!defaults.has(x.body);if(initial)defaults.add(x.body);
  items.push({key,body:x.body,title:x.title.trim().slice(0,60),image:x.image,initial});
 }
 return items;
}
async function designDecode(blob){
 if(!blob||blob.size<12||blob.size>DESIGN_MAX)throw new Error("Es sind Bilddateien bis 10 MB möglich.");
 const b=new Uint8Array(await blob.slice(0,12).arrayBuffer());
 const png=[137,80,78,71,13,10,26,10].every((v,i)=>b[i]===v),jpg=b[0]===255&&b[1]===216&&b[2]===255,
 webp=b[0]===82&&b[1]===73&&b[2]===70&&b[3]===70&&b[8]===87&&b[9]===69&&b[10]===66&&b[11]===80;
 if(!png&&!jpg&&!webp)throw new Error("Bitte ein PNG-, JPG- oder WebP-Bild auswählen.");
 const url=URL.createObjectURL(blob);
 try{
  const im=await new Promise((ok,no)=>{const a=new Image();a.onload=()=>ok(a);a.onerror=()=>no(new Error("Das Bild konnte nicht geöffnet werden."));a.src=url});
  const iw=im.naturalWidth,ih=im.naturalHeight;
  if(iw<16||ih<16||iw>8192||ih>8192||iw*ih>33554432)throw new Error("Bitte ein Bild mit 16 bis 8192 Pixeln je Kante und höchstens 32 Megapixeln wählen.");
  const w=1024,h=512,c=document.createElement("canvas");c.width=w;c.height=h;
  const g=c.getContext("2d",{willReadFrequently:true});g.fillStyle="#151822";g.fillRect(0,0,w,h);
  const cw=Math.min(iw,2*ih),ch=cw/2;g.drawImage(im,(iw-cw)/2,(ih-ch)/2,cw,ch,0,0,w,h);
  const p=g.getImageData(0,0,w,h).data,d=new Uint8ClampedArray(w*h*3);
  for(let i=0;i<w*h;i++){d[i*3]=p[i*4];d[i*3+1]=p[i*4+1];d[i*3+2]=p[i*4+2]}
  return {id:++DESIGN.seq,d,w,h,c,cld:null,preview:c.toDataURL("image/jpeg",.72),crop:Math.abs(iw/ih-2)>.03};
 }finally{URL.revokeObjectURL(url)}
}
const designBody=$("designBody"),designPreset=$("designPreset"),designFile=$("designFile"),designPreview=$("designPreview"),designStatus=$("designStatus");
for(const [id,n] of Object.entries(DESIGN_NAMES))designBody.add(new Option(n,id));
designBody.value="mars";
function designUI(message=""){
 const body=designBody.value,a=DESIGN.active.get(body);
 designPreset.replaceChildren(new Option("Standard","standard"),...DESIGN.list.filter(x=>x.body===body).map(x=>new Option(x.title,x.key)));
 if(DESIGN.local.has(body))designPreset.add(new Option("Eigenes Bild (nur hier)","local"));
 designPreset.value=DESIGN.pending.get(body)||a?.key||"standard";
 designPreview.hidden=!a;if(a)designPreview.src=a.skin.preview;else designPreview.removeAttribute("src");
 designStatus.textContent=message||(a?.skin.crop?"Bild aktiv, mittig auf 2:1 zugeschnitten.":a?"Design aktiv.":"Standardoberfläche aktiv.");
}
async function designChoose(body,key,manual=true){
 const token={};DESIGN.intent.set(body,token);DESIGN.pending.delete(body);
 const show=m=>{if(designBody.value===body)designUI(m)};
 if(key==="standard"){designApply(body,key,null);show("");return}
 if(key==="local"){const skin=DESIGN.local.get(body);if(skin)designApply(body,key,skin);show("");return}
 const found=DESIGN.list.find(x=>x.body===body&&x.key===key);if(!found){show("Dieses Design ist nicht eingetragen.");return}
 DESIGN.pending.set(body,key);if(manual)show("Design wird geladen …");
 try{
  const r=await fetch("./Designs/"+found.image,{redirect:"error"});if(!r.ok)throw new Error("Bilddatei fehlt.");
  const n=Number(r.headers.get("content-length"));if(n>DESIGN_MAX)throw new Error("Bilddatei ist zu groß.");
  const skin=await designDecode(await r.blob());if(DESIGN.intent.get(body)!==token)return;
  DESIGN.pending.delete(body);designApply(body,key,skin);show("");
 }catch(e){if(DESIGN.intent.get(body)===token){DESIGN.pending.delete(body);show(manual?"Design nicht geladen. Die bisherige Oberfläche bleibt aktiv.":"")}}
}
designBody.onchange=()=>{designFile.value="";designUI()};
designPreset.onchange=()=>designChoose(designBody.value,designPreset.value);
designFile.onchange=async()=>{
 const body=designBody.value,file=designFile.files[0];designFile.value="";if(!file)return;
 const token={};DESIGN.intent.set(body,token);DESIGN.pending.delete(body);designUI("Bild wird geladen …");
 try{
  const skin=await designDecode(file);if(DESIGN.intent.get(body)!==token)return;
  DESIGN.local.set(body,skin);designApply(body,"local",skin);if(designBody.value===body)designUI();
 }catch(e){if(DESIGN.intent.get(body)===token&&designBody.value===body)designUI(e.message)}
};
$("designView").onclick=()=>{const nm=DESIGN_NAMES[designBody.value];closePanels();openSolar();if(nm!=="Sonne"){const i=SYS.Sonne.b.findIndex(b=>b[0]===nm);if(i>=0)selBody(i)}};
designUI();
async function designBoot(){
 if(!/^https?:$/.test(location.protocol))return;
 try{
  const r=await fetch("./Designs/designs.json",{redirect:"error"});if(!r.ok)return;
  const n=Number(r.headers.get("content-length"));if(n>64000)return;
  const raw=await r.text();if(raw.length>64000)return;
  DESIGN.list=designManifest(JSON.parse(raw));designUI();
  for(const p of DESIGN.list)if(p.initial&&!DESIGN.intent.has(p.body))designChoose(p.body,p.key,false);
 }catch(e){} // Auch ohne Repo-Ordner vollständig mit Standardtexturen nutzbar.
}
designBoot();

function cameraButton(f){if(!mainCameraActive())return;closePanels();camClear(false);zoomBy(f,CX,CY,"step")}
function resetOrbitCamera(){
  camClear();leaveOrbitInspection(false);KT=SOLAR_CAM0.KT;ROT=SOLAR_CAM0.ROT;ORBY=SOLAR_CAM0.ORBY;orbitTarget=null;rollTarget=null;sysZ=sysZt=orbitInner?18:1;
  sysOff=[0,0];sysOffT=[0,0];
}
$("camMinus").onclick=()=>cameraButton(.8);
$("camPlus").onclick=()=>cameraButton(1.25);
$("orbitReset").onclick=resetOrbitCamera;
addEventListener("keydown",e=>{
  if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.target.closest?.("input,select,textarea,[contenteditable=true]")||!mainCameraActive()||panels.some(p=>!p.hidden))return;
  const k=e.key;
  if(k==="+"||k==="=")cameraButton(1.25);
  else if(k==="-"||k==="−"){if(!e.repeat||st.tfov<SKY_MAX_FOV-.01||st.sel)cameraButton(.8)}
  else if(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(k)){
    camClear();const step=e.shiftKey?12:32;
    pan(k==="ArrowLeft"?step:k==="ArrowRight"?-step:0,k==="ArrowUp"?step:k==="ArrowDown"?-step:0);
  }else if(k==="Home"){if(st.sel===SUN&&sysMode()&&!focus)resetOrbitCamera();else returnSky()}
  else if(k.toLowerCase()==="h")returnSky();
  else if(k.toLowerCase()==="e")openPanel("p-events",$("tabEvents"));
  else if(k.toLowerCase()==="z")openPanel("p-time",$("timeBtn"));
  else if(k.toLowerCase()==="o")openPanel("p-loc",$("locBtn"));
  else if(k.toLowerCase()==="j"){if(!st.live)$("tNow").click()}
  else if(k===","||k===".")stepTime(k===","?-1:1);
  // Leertaste nur, wenn kein Bedienelement den Fokus hat – sonst löst sie wie gewohnt dieses Element aus.
  else if(k===" "&&(e.target===document.body||e.target===document.documentElement||e.target.id==="sky")){if(!e.repeat)$("tPlay").click()}
  else return;
  e.preventDefault();
});

/* Quelle: gemeinsam/programm/musik.js */
const musicEl=$("skyMusic"),musicToggle=$("skyMusicToggle"),musicVolume=$("skyMusicVolume"),musicNumber=$("skyMusicNumber"),musicStatus=$("skyMusicStatus"),musicChoice=$("skyMusicChoice");
const tracks={
 original:{title:"Sternenruhe",file:"sternenruhe.mp3"},
 floating:{title:"Floating Cities",file:"floating-cities.mp3"},
 clair:{title:"Clair de lune",file:"clair-de-lune.mp3"}
};
let musicRequested=false,musicToken=0,musicTrack=null;
const backgroundPositions=new Map();
try{const saved=localStorage.getItem("sky-music-volume");if(saved!==null&&Number.isFinite(+saved))musicVolume.value=String(Math.max(0,Math.min(100,+saved)))}catch(e){}
try{const saved=localStorage.getItem("sky-music-choice");if(saved&&Object.hasOwn(tracks,saved))musicChoice.value=saved}catch(e){}
function setMusicVolume(save=false){
 const v=Number(musicVolume.value);musicEl.volume=v/100;musicNumber.textContent=v+" %";
 if(save)try{localStorage.setItem("sky-music-volume",String(v))}catch(e){}
}
function updateMusic(text){
 const on=musicRequested&&!musicEl.paused;
 musicToggle.classList.toggle("on",on);musicToggle.setAttribute("aria-pressed",String(on));
 musicStatus.textContent=text||(on?"An · "+tracks[musicTrack].title:musicRequested?"Wird gestartet …":"Aus");
}
function selectTrack(key){
 if(musicTrack===key&&!musicEl.error)return;
 if(musicTrack&&Number.isFinite(musicEl.currentTime))backgroundPositions.set(musicTrack,musicEl.currentTime);
 musicTrack=key;
 musicEl.loop=true;
 const src="./gemeinsam/design/audio/"+tracks[key].file;
 musicEl.src=src;
 const resume=backgroundPositions.get(key);
 if(resume>0){
  musicEl.addEventListener("loadedmetadata",()=>{
   if(musicTrack===key&&musicEl.getAttribute("src")===src&&musicEl.currentTime<.5&&resume<musicEl.duration-1)musicEl.currentTime=resume;
  },{once:true});
 }
}
async function playMusic(key){
 key=Object.hasOwn(tracks,key)?key:"original";
 const token=++musicToken;
 musicRequested=true;
 selectTrack(key);
 updateMusic("Wird gestartet …");
 try{await musicEl.play();if(musicToken===token)updateMusic()}
 catch(e){
  if(musicToken!==token)return;
  musicRequested=false;updateMusic("Musik konnte nicht starten. Erneut tippen.");
 }
}
setMusicVolume();
musicVolume.addEventListener("input",()=>setMusicVolume(true));
musicToggle.addEventListener("click",()=>{
 if(musicRequested){++musicToken;musicRequested=false;musicEl.pause();updateMusic();return}
 void playMusic(musicChoice.value);
});
musicChoice.addEventListener("change",()=>{
 try{localStorage.setItem("sky-music-choice",musicChoice.value)}catch(e){}
 if(musicRequested)void playMusic(musicChoice.value);
});
musicEl.addEventListener("playing",()=>updateMusic());
musicEl.addEventListener("error",()=>{
 if(!musicRequested||!musicEl.error)return;
 ++musicToken;musicRequested=false;updateMusic("Audiodatei nicht erreichbar. Erneut tippen.");
});

/* Quelle: sternkarte/programm/3d-modelle.js */
/* Reference Sun, original satellite mesh and educational orbital demonstration. */
const MODEL=$("modelView"),MC=$("modelCanvas"),MG=MC.getContext("2d");
const MS={mode:"orbit",yaw:0,pitch:.42,zoom:1,paused:true,raf:0,time:0,last:0,pointers:new Map(),dirty:true,target:null,fade:null};
const rawSun=new Image(),rawSunBack=new Image(),rawEarth=new Image();
let sunTexture=null,sunFrontData=null,sunBackData=null,sunTextureRevision=0,earthData=null,modelBack=null;
const modelSunCaches=new Map();
const MCL=(v,a,b)=>Math.max(a,Math.min(b,v));
const sunCrop={x:.508,y:.487,rx:.323,ry:.423};
const modelDir="./sternkarte/design/3d-modelle/";
function readModelImage(im){
 const c=document.createElement("canvas"),scale=Math.min(1,768/im.naturalWidth);c.width=Math.round(im.naturalWidth*scale);c.height=Math.round(im.naturalHeight*scale);
 const p=c.getContext("2d",{willReadFrequently:true});p.drawImage(im,0,0,c.width,c.height);return p.getImageData(0,0,c.width,c.height);
}
// Aus der frontal aufgenommenen Vorlage entsteht eine einzige Textur in Längen-/Breitengraden.
function projectSunTexture(im,back){
 const w=768,h=384,d=new Uint8ClampedArray(w*h*3);
 for(let j=0;j<h;j++){
  const lat=(.5-(j+.5)/h)*Math.PI,C=Math.cos(lat),Y=Math.sin(lat);
  for(let i=0;i<w;i++){
   const lon=((i+.5)/w-.5)*Math.PI*2,X=C*Math.sin(lon),Z=C*Math.cos(lon),off=(j*w+i)*3;
   const f=.5+.22*Math.sin(52*X+Math.cos(29*Y)*2)*Math.cos(47*Y+Math.sin(23*Z)*2)+.18*Math.sin(13*X+19*Y-11*Z);
   let r=245+10*f,g=77+126*f,b=5+49*f;
   if(Z>0){
    const u=MCL(Math.round((sunCrop.x+X*sunCrop.rx)*(im.width-1)),0,im.width-1),v=MCL(Math.round((sunCrop.y-Y*sunCrop.ry)*(im.height-1)),0,im.height-1);
    const k=(v*im.width+u)*4,t=MCL(Z*5,0,1),blend=t*t*(3-2*t);
    r+=(im.data[k]-r)*blend;g+=(im.data[k+1]-g)*blend;b+=(im.data[k+2]-b)*blend;
   }
   // Only the rear hemisphere changes. Put the map's seam on the unchanged front.
   if(back&&Z<0){
    const u=((i+.5)/w+.5)%1,v=(j+.5)/h;
    const k=(Math.floor(v*back.height)*back.width+Math.floor(u*back.width))*4;
    const t=MCL(-Z/.28,0,1),blend=t*t*(3-2*t);
    r+=(back.data[k]-r)*blend;g+=(back.data[k+1]-g)*blend;b+=(back.data[k+2]-b)*blend;
   }
   d[off]=r;d[off+1]=g;d[off+2]=b;
  }
 }
 return {w,h,d};
}
function refreshSunTexture(){
 if(!sunFrontData)return;
 sunTexture=projectSunTexture(sunFrontData,sunBackData);
 sunTextureRevision++;
 MS.dirty=true;
}
rawSun.onload=()=>{try{sunFrontData=readModelImage(rawSun);refreshSunTexture()}catch(e){}};
rawSunBack.onload=()=>{try{sunBackData=readModelImage(rawSunBack);refreshSunTexture()}catch(e){}};
rawEarth.onload=()=>{try{earthData=readModelImage(rawEarth)}catch(e){}MS.dirty=true};
// Vorlagen und die Satellitengeometrie werden erst geladen, wenn eine 3D-Ansicht sie braucht (nicht beim Start der Karte).
let modelAssetsAsked=false;
function modelAssets(){
 if(modelAssetsAsked)return;modelAssetsAsked=true;
 rawSun.src=modelDir+"sonne-vorlage.jpg";
 rawSunBack.src=SKY_IMAGES.tex2["sonne.jpg"];
 rawEarth.src=SKY_IMAGES.tex["erde.jpg"];
 if(typeof SKY_SAT_MESH==="undefined"){const sc=document.createElement("script");sc.src=modelDir+"satellit-geometrie.js";sc.onload=()=>{MS.dirty=true};document.head.append(sc)}
}
function modelCorona(g,x,y,r){
 const d=g.createRadialGradient(x,y,r*.76,x,y,r*1.56);d.addColorStop(0,"#ffdf65");d.addColorStop(.33,"#ff9b36b0");d.addColorStop(.66,"#ff471f30");d.addColorStop(1,"#ff3a0000");g.fillStyle=d;g.beginPath();g.arc(x,y,r*1.56,0,2*Math.PI);g.fill();
}
function modelReferenceSun(x,y,r,yaw,pitch){
 if(!sunTexture)return false;
 const size=r<40?96:r<72?144:224;
 cx.save();modelCorona(cx,x,y,r);cx.drawImage(modelPixels("sun",size,yaw,pitch),x-r,y-r,2*r,2*r);cx.restore();return true;
}
function mrotate(v,a,b){const x=v[0]*Math.cos(a)+v[2]*Math.sin(a),z=v[2]*Math.cos(a)-v[0]*Math.sin(a);return [x,v[1]*Math.cos(b)-z*Math.sin(b),v[1]*Math.sin(b)+z*Math.cos(b)]}
function modelPixels(kind,size,yaw,pitch){
 const isSun=kind==="sun",im=isSun?null:earthData,texture=isSun?sunTexture:null;
 let cache;
 if(isSun){cache=modelSunCaches.get(size);if(!cache){cache={key:"",layer:null};modelSunCaches.set(size,cache)}}
 else cache=modelBack||(modelBack={key:"",layer:null});
 const key=[kind,size,Math.round(yaw*45),Math.round(pitch*45),isSun?sunTextureRevision:im?1:0].join("|");if(cache.key===key&&cache.layer)return cache.layer;
 const c=cache.layer||document.createElement("canvas");if(c.width!==size||c.height!==size){c.width=size;c.height=size}
 const g=c.getContext("2d"),buf=g.createImageData(size,size),data=buf.data;
 const ca=Math.cos(yaw),sa=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),R=size/2;
 const pick=(u,v)=>{const a=MCL(Math.round(u*(im.width-1)),0,im.width-1),b=MCL(Math.round(v*(im.height-1)),0,im.height-1);return (b*im.width+a)*4};
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
  const x=(i+.5-R)/R,y=(R-j-.5)/R,zz=1-x*x-y*y;if(zz<=0)continue;
  const z=Math.sqrt(zz),yp=y*cp+z*sp,zp=z*cp-y*sp,X=x*ca-zp*sa,Y=yp,Z=zp*ca+x*sa,off=(j*size+i)*4;
  let r,g0,b;
  if(isSun){
    if(texture){
     const u=((Math.atan2(X,Z)/(2*Math.PI)+.5)%1+1)%1,v=.5-Math.asin(MCL(Y,-1,1))/Math.PI;
     const k=(Math.min(texture.h-1,Math.floor(v*texture.h))*texture.w+Math.floor(u*texture.w))*3;
     r=texture.d[k];g0=texture.d[k+1];b=texture.d[k+2];
    }else{
     const f=.5+.22*Math.sin(52*X+Math.cos(29*Y)*2)*Math.cos(47*Y+Math.sin(23*Z)*2)+.18*Math.sin(13*X+19*Y-11*Z);
     r=245+10*f;g0=77+126*f;b=5+49*f;
    }
    const lit=.87+.13*z;r*=lit;g0*=lit;b*=lit;
  }else{
    if(im){const u=((Math.atan2(X,Z)/(2*Math.PI)+.5)%1+1)%1,v=.5-Math.asin(MCL(Y,-1,1))/Math.PI,k=pick(u,v);r=im.data[k];g0=im.data[k+1];b=im.data[k+2]}
    else {const land=Math.sin(6*X+7*Y)+Math.cos(9*Y+2*Z)>1;r=land?83:26;g0=land?135:82;b=land?80:150}
    const lit=.51+.49*Math.max(0,.34*x+.29*y+.88*z);r*=lit;g0*=lit;b*=lit;
  }
  data[off]=r;data[off+1]=g0;data[off+2]=b;data[off+3]=255;
 }
 g.putImageData(buf,0,0);cache.key=key;cache.layer=c;return c;
}
function modelSat(g,cx0,cy0,scale,yaw,pitch,small=false){
 if(small){
  g.save();g.translate(cx0,cy0);g.rotate(-yaw*.35);g.fillStyle="#a5b8ca";g.fillRect(-6,-3,12,6);g.fillStyle="#4583c1";g.fillRect(-16,-4,9,8);g.fillRect(7,-4,9,8);g.restore();return;
 }
 if(typeof SKY_SAT_MESH==="undefined"){modelAssets();return}
 const faces=[];
 const ca=Math.cos(yaw),sa=Math.sin(yaw),cb=Math.cos(pitch),sb=Math.sin(pitch);
 const R=([x,y,z])=>{const X=x*ca+z*sa,Z=z*ca-x*sa;return [X,y*cb-Z*sb,y*sb+Z*cb]};
 for(const [m,tr] of SKY_SAT_MESH.t){
  const [a,b,c]=tr.map(R),u=b.map((p,i)=>p-a[i]),v=c.map((p,i)=>p-a[i]),normal=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  if(normal[2]<0)continue;
  const l=Math.hypot(...normal)||1,lit=.45+.59*Math.max(0,(-.31*normal[0]+.5*normal[1]+.81*normal[2])/l),rgb=SKY_SAT_MESH.c[m].map(n=>Math.round(MCL(n*lit,0,1)*255));
  faces.push({z:(a[2]+b[2]+c[2])/3,rgb,p:[a,b,c].map(([x,y,z])=>{const q=8/(8-z);return [cx0+x*scale*q,cy0-y*scale*q]})});
 }
 faces.sort((a,b)=>a.z-b.z);
 for(const f of faces){g.fillStyle="rgb("+f.rgb.join(",")+")";g.beginPath();g.moveTo(...f.p[0]);g.lineTo(...f.p[1]);g.lineTo(...f.p[2]);g.closePath();g.fill()}
}
const modelStars=Array.from({length:110},(_,i)=>{const rr=seeded(7081+i*101);return [rr(),rr(),.16+.48*rr()]});
const SAT_START = Date.parse("2026-12-02T12:00:00Z");
const SAT_RATE = 90, SAT_RADIUS = 6378.137, SAT_MU = 398600.4418, SAT_TAU = 2*Math.PI;
const SAT_OMM = [
 [25544,"ISS","LEO · Raumstation","#e8f4ff","https://www.nasa.gov/reference/international-space-station/","1998-067A","2026-12-02T00:55:31.426752Z",15.49681516,0.00073802,51.6312,189.4115,86.538,273.6453],
 [20580,"Hubble","LEO · Weltraumteleskop","#ffc37a","https://science.nasa.gov/mission/hubble/overview/about-hubble/","1990-037B","2026-12-01T11:20:25.594080Z",15.32468981,0.00021072,28.475,15.7565,197.7558,162.2965],
 [60989,"Sentinel-2C","LEO · Erdbeobachtung","#65ecae","https://www.esa.int/articles/about-us/directorates/earth-observation-programmes/copernicus/sentinel-2/facts-and-figures","2024-157A","2026-12-02T00:06:46.867104Z",14.30818133,0.00010777,98.5713,48.3842,110.3616,249.7683],
 [43013,"NOAA-20","LEO · Polarer Wettersatellit","#e3a8ff","https://www.nesdis.noaa.gov/our-satellites/currently-flying/joint-polar-satellite-system","2017-073A","2026-12-02T06:00:49.784544Z",14.19552416,0.00016647,98.7372,274.2711,111.1028,249.0327],
 [43873,"GPS III SV01","MEO · Navigation","#78baff","https://www.gps.gov/space-segment","2018-109A","2026-12-01T12:56:16.192320Z",2.00567349,0.00418226,55.7972,85.5886,197.9804,162.9327],
 [60133,"GOES-19","GEO · Geostationärer Wettersatellit","#ffd861","https://www.nesdis.noaa.gov/news/noaas-goes-19-now-operational-goes-east-providing-critical-new-data-forecasters","2024-119A","2026-12-02T07:14:38.829984Z",1.00271171,0.00010935,0.0218,140.539,165.8117,158.2927]
];
const satRadians=d=>d*Math.PI/180;
const satelliteOrbits=SAT_OMM.map(([id,name,role,color,mission,cospar,epoch,n,e,i,node,peri,mean])=>{
 const seconds=86400/n,a=Math.cbrt(SAT_MU*(seconds/SAT_TAU)**2);
 const ci=Math.cos(satRadians(i)),si=Math.sin(satRadians(i));
 const co=Math.cos(satRadians(node)),so=Math.sin(satRadians(node));
 const cw=Math.cos(satRadians(peri)),sw=Math.sin(satRadians(peri));
 return {id,name,role,color,mission,cospar,epoch,a,e,n,i,ci,si,co,so,cw,sw,seconds,
  anomaly:satRadians(mean)+SAT_TAU*((SAT_START-Date.parse(epoch))/1000)/seconds};
});
const satNumber = new Intl.NumberFormat("de-DE",{maximumFractionDigits:2});
const satWhole = new Intl.NumberFormat("de-DE",{maximumFractionDigits:0});
const satDate = new Intl.DateTimeFormat("de-DE",{timeZone:"UTC",day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit"});
const satFilter=$("modelOrbitFilter"),satScaleButton=$("modelOrbitScale");
let satChoice=0,satTrueScale=false;
function satAxisPoint(o,E,exact) {
 const u=o.a*(Math.cos(E)-o.e),v=o.a*Math.sqrt(1-o.e*o.e)*Math.sin(E);
 const a=u*o.cw-v*o.sw,b=u*o.sw+v*o.cw,rad=Math.hypot(u,v);
 const size=exact?rad/SAT_RADIUS:1+.68*Math.log1p(Math.max(0,rad-SAT_RADIUS)/250),k=size/rad;
 // ECI-Ebene: X Richtung Frühlingspunkt (hier +z), Z zum Nordpol (hier +y).
 return [(a*o.so+b*o.ci*o.co)*k,b*o.si*k,(a*o.co-b*o.ci*o.so)*k];
}
function satEccentricAnomaly(mean,e) {
 const m=((mean%SAT_TAU)+SAT_TAU)%SAT_TAU;
 let E=m;
 for(let j=0;j<5;j++)E-=(E-e*Math.sin(E)-m)/(1-e*Math.cos(E));
 return E;
}
function satHeading(time) {
 const day=(time-Date.UTC(2000,0,1,12))/86400000;
 return satRadians(((280.46061837+360.98564736629*day)%360+360)%360);
}
function satInit() {
 const list=$("modelOrbitFacts");
 for(const o of satelliteOrbits) {
  const option=document.createElement("option");option.value=o.id;option.textContent=o.name;satFilter.append(option);
  const el=document.createElement("li"),name=document.createElement("strong"),data=document.createElement("p");
  name.textContent=o.name+" · "+o.role;
  const h1=satWhole.format(o.a*(1-o.e)-SAT_RADIUS),h2=satWhole.format(o.a*(1+o.e)-SAT_RADIUS);
  data.className="nt";data.textContent="NORAD "+o.id+" · "+o.cospar+" · ca. "+h1+"–"+h2+
   " km Höhe · "+satNumber.format(o.i)+"° Bahnneigung · "+satNumber.format(o.seconds/60)+" min/Umlauf · Epoche "+satDate.format(new Date(o.epoch))+" UTC. ";
  for(const [label,url] of [["Bahndaten","https://celestrak.org/NORAD/elements/gp.php?CATNR="+o.id+"&FORMAT=JSON"],["Mission",o.mission]]) {
   const a=document.createElement("a");a.textContent=label;a.href=url;a.target="_blank";a.rel="noopener noreferrer";data.append(a," ");
  }
  el.append(name,data);list.append(el);
 }
 satFilter.addEventListener("change",()=>{satChoice=+satFilter.value;MS.dirty=true});
 satScaleButton.addEventListener("click",()=>$("modelLiveScale").click());
}
satInit();
function satDraw(g,w,h,x,y,B) {
 const r=B*(satTrueScale?.065:.101)*MS.zoom;
 const orbits=satChoice?satelliteOrbits.filter(o=>o.id===satChoice):satelliteOrbits;
 const project=p=>mrotate(p,MS.yaw,MS.pitch);
 const screen=p=>[x+p[0]*r,y-p[1]*r];
 const time=MS.time/1000*SAT_RATE;
 $("modelOrbitClock").textContent=satDate.format(new Date(SAT_START+time*1000))+" UTC · Wiedergabe ×"+SAT_RATE;
 const paths=orbits.map(o=>({
  o,points:Array.from({length:121},(_,j)=>project(satAxisPoint(o,j*SAT_TAU/120,satTrueScale))),
  marker:project(satAxisPoint(o,satEccentricAnomaly(o.anomaly+time*SAT_TAU/o.seconds,o.e),satTrueScale))
 }));
 function drawTracks(near) {
  for(const {o,points,marker} of paths) {
   g.beginPath();
   for(let j=1;j<points.length;j++) {
    const a=points[j-1],b=points[j];
    if((a[2]+b[2]>=0)!==near)continue;
    g.moveTo(...screen(a));g.lineTo(...screen(b));
   }
   g.strokeStyle=o.color+(near?"be":"44");g.lineWidth=satChoice?1.8:1;g.stroke();
   if((marker[2]>=0)!==near)continue;
   const [sx,sy]=screen(marker);
   g.beginPath();g.arc(sx,sy,satChoice?5:3.5,0,SAT_TAU);g.fillStyle=o.color;g.fill();
   g.strokeStyle="#091128";g.lineWidth=1.1;g.stroke();
   if(satChoice){g.font="600 12px system-ui";g.textBaseline="bottom";g.textAlign=sx>w-110?"right":"left";g.fillText(o.name,sx+(sx>w-110?-7:7),sy-4)}
  }
 }
 drawTracks(false);
 const glow=g.createRadialGradient(x,y,r*.87,x,y,r*1.22);glow.addColorStop(0,"#3168b877");glow.addColorStop(1,"#6dc8ff00");
 g.fillStyle=glow;g.beginPath();g.arc(x,y,r*1.22,0,SAT_TAU);g.fill();
 g.drawImage(modelPixels("earth",176,MS.yaw+satHeading(SAT_START+time*1000),MS.pitch),x-r,y-r,2*r,2*r);
 drawTracks(true);
}
const LIVE={worker:null,rows:[],positions:null,next:null,future:0,freeze:0,track:null,time:0,stamp:0,kind:"",selected:null,busy:false,last:0,requestTime:0,visible:0,checkedAt:0};
const liveSearch=$("modelLiveSearch"),liveSelect=$("modelLiveSelect"),liveStatus=$("modelLiveStatus"),liveClock=$("modelLiveClock"),liveLegend=["#77caff","#ffbf75","#cba5ff"];
const liveTime=new Intl.DateTimeFormat("de-DE",{timeZone:"UTC",hour:"2-digit",minute:"2-digit",second:"2-digit"});
function liveOptions(){
 const q=liveSearch.value.trim().toLowerCase(),selected=LIVE.rows.find(r=>r.id===LIVE.selected);
 const matches=q?LIVE.rows.filter(r=>r.name.toLowerCase().includes(q)||String(r.id).includes(q)):LIVE.rows.filter(r=>[25544,20580,60989,43873,60133].includes(r.id));
 const os=[new Option("Alle Positionen", "")];
 if(selected&&!matches.slice(0,40).includes(selected))os.push(new Option(selected.name+" · "+selected.id,selected.id));
 for(const r of matches.slice(0,40))os.push(new Option(r.name+" · "+r.id,r.id));
 liveSelect.replaceChildren(...os);liveSelect.value=LIVE.selected??"";
 $("modelLiveMatches").textContent=q?(matches.length?matches.length+" Treffer"+(matches.length>40?" · erste 40 angezeigt":""):"Keine Treffer"):"Name oder NORAD-Nummer eingeben";
}
function liveDetails(){
 const r=LIVE.rows.find(r=>r.id===LIVE.selected),el=$("modelLiveSelected");
 if(!r){el.textContent="";return}
 const a=[r.perigee,r.apogee].every(Number.isFinite)?" · ca. "+satWhole.format(r.perigee)+"–"+satWhole.format(r.apogee)+" km Höhe":"";
 el.textContent=r.name+" · NORAD "+r.id+" · "+satNumber.format(r.incl)+"° · "+satNumber.format(r.period)+" min/Umlauf"+a+" · Bahnepoche "+satDate.format(r.epoch)+" UTC";
}
function liveSend(time=Date.now()){
 if(!LIVE.rows.length||!LIVE.worker||LIVE.busy)return;
 LIVE.busy=true;LIVE.last=performance.now();LIVE.requestTime=time;
 LIVE.worker.postMessage({type:"frame",time,selected:LIVE.selected});
}
function liveMaybeLoad(){
 const now=Date.now();
 if(!LIVE.worker||LIVE.kind==="import"||now-LIVE.checkedAt<7200000)return;
 LIVE.checkedAt=now;LIVE.worker.postMessage({type:"load"});
}
function liveStart(){
 if(LIVE.worker){liveMaybeLoad();return LIVE.worker;}
 liveStatus.textContent="Öffentliche Bahndaten werden geladen …";
 try{LIVE.worker=new Worker("./sternkarte/programm/satelliten-worker.js?v=sauberekamera1")}catch{liveStatus.textContent="Dieser Browser kann den Live-Modus nicht starten.";return null}
 LIVE.worker.onmessage=({data:d})=>{
  if(d.type==="catalog"){
   LIVE.rows=d.rows;LIVE.stamp=d.timestamp;LIVE.kind=d.kind;LIVE.positions=null;LIVE.next=null;LIVE.track=null;LIVE.time=0;LIVE.visible=0;LIVE.busy=false;
   if(!LIVE.rows.some(r=>r.id===LIVE.selected))LIVE.selected=null;
   const epoch=Math.max(...LIVE.rows.map(r=>r.epoch)),age=Math.max(0,Date.now()-epoch);
   liveStatus.textContent=satWhole.format(LIVE.rows.length)+" Katalogeinträge · "+(d.kind==="snapshot"?
    "Online-Abruf nicht verfügbar. Ersatzstand vom "+satDate.format(d.timestamp)+" UTC"+(Date.now()-d.timestamp>86400000?" · Vorsicht: älter als 24 h":""):
    (d.kind==="import"?"importierte Datei":d.kind==="cache"?"gespeicherte Daten":"CelesTrak geladen")+
    " · neueste Bahnepoche "+satDate.format(epoch)+" UTC"+(age>86400000?" · Daten älter als 24 h":""));
   liveOptions();liveDetails();if(!MODEL.hidden&&MS.mode==="live")liveSend();
  }else if(d.type==="frame"){
   LIVE.busy=false;LIVE.time=d.time;LIVE.future=d.future;LIVE.positions=d.positions;LIVE.next=d.next;LIVE.visible=d.visible;LIVE.track=d.selected===LIVE.selected?d.track:null;
   liveClock.textContent=liveTime.format(d.time)+" UTC · "+satWhole.format(d.visible)+" berechnete Positionen";
   MS.dirty=true;
  }else{
   LIVE.busy=false;liveStatus.textContent=d.message;
  }
 };
 LIVE.worker.onerror=()=>{LIVE.busy=false;liveStatus.textContent="Die Bahnberechnung konnte nicht gestartet werden."};
 liveMaybeLoad();return LIVE.worker;
}
liveSearch.addEventListener("input",liveOptions);
liveSelect.addEventListener("change",()=>{LIVE.selected=liveSelect.value?Number(liveSelect.value):null;LIVE.track=null;LIVE.last=0;liveDetails();if(MS.paused)liveSend(LIVE.freeze||LIVE.time||Date.now());MS.dirty=true});
$("modelLiveFile").addEventListener("change",async e=>{
 const file=e.target.files[0]; if(!file)return;
 if(file.size>10000000){liveStatus.textContent="Die CSV-Datei darf höchstens 10 MB groß sein.";e.target.value="";return}
 try{liveStart()?.postMessage({type:"import",text:await file.text()})}catch{liveStatus.textContent="Die CSV-Datei konnte nicht gelesen werden."}
 e.target.value="";
});
function liveDraw(g,w,h,x,y,B){
 const r=B*(satTrueScale?.065:.092)*MS.zoom, ca=Math.cos(MS.yaw),sa=Math.sin(MS.yaw),cb=Math.cos(MS.pitch),sb=Math.sin(MS.pitch),sphere=r*r;
 const pos=LIVE.positions,next=LIVE.next,instant=MS.paused?LIVE.freeze:Date.now();
 const tween=next&&!REDUCED.matches?MCL((instant-LIVE.time)/Math.max(1,LIVE.future-LIVE.time),0,1):0;
 const groups=[[],[],[]],details=LIVE.selected===null?-1:LIVE.rows.findIndex(o=>o.id===LIVE.selected);
 const step=1.25,cols=Math.ceil(w/step)+1,pixels=new Uint8Array(cols*(Math.ceil(h/step)+1));
 let selected=null;
 const rotate=(a,b,c)=>{
  const d=Math.hypot(a,b,c),z=c*ca-a*sa;
  const scale=(satTrueScale?1/SAT_RADIUS:(1+.68*Math.log1p(Math.max(0,d-SAT_RADIUS)/250))/d)*r;
  return [(a*ca+c*sa)*scale,(b*cb-z*sb)*scale,(b*sb+z*cb)*scale];
 };
 if(pos)for(let k=0,i=0;k<pos.length;k+=3,i++){
  if(!Number.isFinite(pos[k]))continue;
  const u=tween&&Number.isFinite(next[k])?tween:0;
  const [a,b,z]=rotate(u?pos[k]+(next[k]-pos[k])*u:pos[k],u?pos[k+1]+(next[k+1]-pos[k+1])*u:pos[k+1],u?pos[k+2]+(next[k+2]-pos[k+2])*u:pos[k+2]),px=x+a,py=y-b;
  if((z<0&&a*a+b*b<sphere)||px<0||py<0||px>w||py>h)continue;
  if(i===details){selected=[px,py];continue}
  const group=LIVE.rows[i].band;
  if(group===0){const id=Math.floor(py/step)*cols+Math.floor(px/step);if(pixels[id])continue;pixels[id]=1}
  groups[group].push(px,py);
 }
 g.drawImage(modelPixels("earth",176,MS.yaw,MS.pitch),x-r,y-r,2*r,2*r);
 if(LIVE.track&&LIVE.selected!==null){
  let active=false;g.beginPath();
  for(const p of LIVE.track){
   if(!p){active=false;continue}
   const [a,b,z]=rotate(...p);if(z<0&&a*a+b*b<sphere){active=false;continue}
   if(active)g.lineTo(x+a,y-b);else g.moveTo(x+a,y-b);active=true;
  }
  g.lineWidth=1.5;g.strokeStyle="#f8f2bfaa";g.stroke();
 }
 for(let j=0;j<groups.length;j++){
  const grp=groups[j];g.fillStyle=liveLegend[j];g.globalAlpha=j?(selected?.38:.77):(selected?.19:.45);
  for(let i=0;i<grp.length;i+=2)g.fillRect(grp[i],grp[i+1],j?1.7:1,j?1.7:1);
 }
 g.globalAlpha=1;
 if(selected){
  const [px,py]=selected;g.beginPath();g.arc(px,py,4,0,SAT_TAU);g.fillStyle="#fff6bb";g.fill();g.font="600 12px system-ui";g.textAlign=px>w*.69?"right":"left";g.fillText(LIVE.rows[details].name,px+(px>w*.69?-8:8),py-7);
 }
}

function modelDraw(){
 if(!MG)return;
 const rect=MC.getBoundingClientRect(),w=rect.width,h=rect.height,dp=Math.min(devicePixelRatio||1,1.65);
 if(!w||!h)return;
 if(MC.width!==Math.round(w*dp)||MC.height!==Math.round(h*dp)){MC.width=Math.round(w*dp);MC.height=Math.round(h*dp)}
 const g=MG;g.setTransform(dp,0,0,dp,0,0);g.fillStyle="#030611";g.fillRect(0,0,w,h);
 for(const [x,y,a] of modelStars){g.fillStyle="rgba(220,237,255,"+a+")";g.fillRect(x*w,y*h,1,1)}
 const x=w/2,y=h*.49,B=Math.min(w,h);
 // Vorlagen-Kugeln (drawUploadedSkyDesign) drehen ihre Vorderseite bei wachsendem yaw nach links, die übrigen Modelle hier nach rechts:
 // deshalb −yaw, damit die Vorderseite wie überall dem Finger folgt. Früher galt das nur für die Sonne, und bei ihr auch fürs Kippen.
 if(MS.mode==="designs"){drawUploadedSkyDesign(g,$("uploadedDesignTarget").value,x,y,B*.30*MS.zoom,0,-MS.yaw,MS.pitch);return}
 if(MS.mode==="sat"){modelSat(g,x,y,B*.127*MS.zoom,MS.yaw+.48,MS.pitch+.16);return}
 if(MS.mode==="live"){liveDraw(g,w,h,x,y,B);return}
 satDraw(g,w,h,x,y,B);
}
function modelFrame(now){
 if(MODEL.hidden)return;
 if(!MS.last)MS.last=now;
 if(MS.mode==="orbit"&&!MS.paused){MS.time+=Math.min(50,now-MS.last);if(now-(MS.lastDraw||0)>35)MS.dirty=true}
 if(MS.mode==="live"){liveMaybeLoad();if(!MS.paused){
  if(now-LIVE.last>950||!LIVE.time)liveSend();
  if(LIVE.positions&&!REDUCED.matches&&now-(MS.lastDraw||0)>=31)MS.dirty=true;
 }}
 if(MS.target){
  const k=REDUCED.matches?1:1-Math.exp(-Math.min(50,now-MS.last)/65),t=MS.target;
  const d=Math.atan2(Math.sin(t.yaw-MS.yaw),Math.cos(t.yaw-MS.yaw));
  MS.yaw+=d*k;MS.pitch+=(t.pitch-MS.pitch)*k;MS.zoom*=Math.pow(t.zoom/MS.zoom,k);
  if(k===1||Math.abs(d)+Math.abs(t.pitch-MS.pitch)+Math.abs(t.zoom-MS.zoom)<.003){MS.yaw=t.yaw;MS.pitch=t.pitch;MS.zoom=t.zoom;MS.target=null}
  MS.dirty=true;
 }
 MS.last=now;
 if(MS.dirty){MS.lastDraw=now;MS.dirty=false;modelDraw()}
 MS.raf=requestAnimationFrame(modelFrame);
}
function modelSelect(mode){
 const previous=MS.mode;
 MS.mode=mode;MS.target=null;MS.zoom=1;MS.yaw=0;MS.pitch=.42;MS.dirty=true;
 if(previous!==mode&&!REDUCED.matches&&MC.animate){
  MS.fade?.cancel();MS.fade=MC.animate([{opacity:.16},{opacity:1}],{duration:220,easing:"ease-out"});
 }
 if(mode==="orbit"||mode==="live"){MS.time=0;MS.paused=mode==="orbit";modelPauseSync()}
 if(mode==="live"){liveStart();liveSend()}
 $("modelLiveControls").hidden=mode!=="live";
 $("modelLiveDetails").hidden=mode!=="live";
 $("modelOrbitControls").hidden=mode!=="orbit";
 $("modelOrbitDetails").hidden=mode!=="orbit";
 $("uploadedDesignControls").hidden=mode!=="designs";
 for(const el of MODEL.querySelectorAll("[data-model-tab]")){const yes=el.dataset.modelTab===mode;el.classList.toggle("on",yes);el.setAttribute("aria-pressed",String(yes))}
 $("modelNote").textContent=mode==="live"?"Blau: niedrige Bahn · Orange: höhere Bahnen · Violett: etwa geosynchron. Nahe Punkte können zusammenfallen; die Erde verdeckt dahinterliegende Punkte.":mode==="orbit"?"6 reale Satelliten · Referenzbahnen aus CelesTrak-Katalogdaten vom 1.–2. Dezember 2026. Keine Live-Ortung.":mode==="designs"?"Elf drehbare Vorlagen für Sterne und Zwergplaneten. Farben, Relief und Größen in dieser Ansicht sind schematisch.":"3D-Geometrie nach eurer Vorlage: dunkler Zylinder, Metallstreben und blaue Solarzellen.";
 $("modelPause").hidden=mode!=="orbit"&&mode!=="live";
}
$("uploadedDesignTarget").onchange=()=>{MS.yaw=0;MS.pitch=.42;MS.zoom=1;MS.dirty=true};
function modelPauseSync(){$("modelPause").textContent=MS.paused?(MS.mode==="live"?"Live fortsetzen":"Wiedergabe starten"):"Pause";$("modelPause").setAttribute("aria-pressed",String(MS.paused))}
function modelOpen(mode){
 if(!MG)return;
 modelAssets();
 MS.previous=document.activeElement;closePanels();camClear();MODEL.hidden=false;MS.last=0;MS.pointers.clear();modelSelect(mode);modelPauseSync();
 if(!MS.raf)MS.raf=requestAnimationFrame(modelFrame);$("modelClose").focus({preventScroll:true});
}
function modelClose(){MODEL.hidden=true;cancelAnimationFrame(MS.raf);MS.raf=0;MS.pointers.clear();MS.previous?.focus?.({preventScroll:true})}
function modelCamera(){return MS.target??={yaw:MS.yaw,pitch:MS.pitch,zoom:MS.zoom}}
function modelTurn(dx,dy,ease=false){
 const v=ease?modelCamera():MS;if(!ease)MS.target=null;
 v.yaw=Math.atan2(Math.sin(v.yaw+dx),Math.cos(v.yaw+dx));v.pitch=MCL(v.pitch+dy,-1.47,1.47);MS.dirty=true;
}
function modelZoom(z,ease=false){
 const v=ease?modelCamera():MS;if(!ease)MS.target=null;
 v.zoom=MCL(v.zoom*z,.48,2.4);MS.dirty=true;
}
function modelKey(k){
 if(k==="reset"){MS.target={yaw:0,pitch:.42,zoom:1};return}
 if(k==="left")modelTurn(-.2,0,true);if(k==="right")modelTurn(.2,0,true);
 if(k==="up")modelTurn(0,.16,true);if(k==="down")modelTurn(0,-.16,true);
 if(k==="more")modelZoom(1.2,true);if(k==="less")modelZoom(1/1.2,true);
}
function modelPinch(){const [a,b]=MS.pointers.values();return a&&b?Math.hypot(a[0]-b[0],a[1]-b[1]):0}
MC.addEventListener("pointerdown",e=>{if(e.button!==0||MS.pointers.size>=2)return;MS.target=null;MC.setPointerCapture(e.pointerId);MS.pointers.set(e.pointerId,[e.clientX,e.clientY])});
MC.addEventListener("pointermove",e=>{
 const a=MS.pointers.get(e.pointerId);if(!a)return;const d=modelPinch();
 MS.pointers.set(e.pointerId,[e.clientX,e.clientY]);
 if(MS.pointers.size===2){const n=modelPinch();if(d>9&&n>9)modelZoom(MCL(n/d,.8,1.25));return}
 modelTurn(MCL(e.clientX-a[0],-55,55)*.009,MCL(e.clientY-a[1],-55,55)*.009);
});
for(const k of ["pointerup","pointercancel","lostpointercapture"])MC.addEventListener(k,e=>MS.pointers.delete(e.pointerId));
MC.addEventListener("wheel",e=>{if(!e.deltaY||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;e.preventDefault();modelZoom(Math.exp(MCL(-e.deltaY*(e.deltaMode===1?16:1),-110,110)*.00165),true)},{passive:false});
addEventListener("blur",()=>MS.pointers.clear());addEventListener("resize",()=>{MS.dirty=true});
addEventListener("keydown",e=>{if(MODEL.hidden||e.ctrlKey||e.altKey||e.metaKey)return;
 if(e.target.closest?.("input,select,textarea")&&e.key!=="Escape")return;
 const key={ArrowLeft:"left",ArrowRight:"right",ArrowUp:"up",ArrowDown:"down","+":"more","=":"more","-":"less",Home:"reset"}[e.key];if(e.key==="Escape"){e.preventDefault();e.stopImmediatePropagation();modelClose()}else if(key){e.preventDefault();e.stopImmediatePropagation();modelKey(key)}
},true);
$("modelClose").onclick=modelClose;
$("modelPause").onclick=()=>{MS.paused=!MS.paused;if(MS.mode==="live"){if(MS.paused)LIVE.freeze=Date.now();else liveSend();MS.dirty=true}modelPauseSync()};
$("modelLiveScale").onclick=()=>{satTrueScale=!satTrueScale;for(const b of [satScaleButton,$("modelLiveScale")]){b.setAttribute("aria-pressed",String(satTrueScale));b.textContent=satTrueScale?"Echte Abstände":"Abstände gestaucht"}MS.dirty=true};
document.addEventListener("click",e=>{const m=e.target.closest("[data-model]"),t=e.target.closest("[data-model-tab]"),k=e.target.closest("[data-model-key]");if(m)modelOpen(m.dataset.model);else if(t)modelSelect(t.dataset.modelTab);else if(k)modelKey(k.dataset.modelKey)});

/* Quelle: sternkarte/programm/guertel.js */
/* Schematic populations, deliberately not an asteroid catalogue. */
const KIRKWOOD=[
 {a:5.203/(3**(2/3)),half:.027},
 {a:5.203/((5/2)**(2/3)),half:.021}
];
const BELTS=[
 {id:"main",name:"Asteroidengürtel",range:[2.2,3.2],count:680,color:"#ffd095",on:true},
 {id:"kuiper",name:"Kuipergürtel",range:[30,50],count:340,color:"#89cfff",on:false},
 {id:"trojan",name:"Jupiters Trojaner",range:[4.8,5.6],count:220,color:"#b4e59b",on:false}
];
for(const [i,B] of BELTS.entries()){
 try{const q=localStorage.getItem("atlas-belt-"+B.id);if(q!==null)B.on=q==="1"}catch(e){}
 const rand=seeded(281+232*i);
 B.points=Array.from({length:B.count},(_,index)=>{
  let a;
  do{a=B.range[0]+(B.range[1]-B.range[0])*rand()}
  while(B.id==="main"&&KIRKWOOD.some(g=>Math.abs(g.a-a)<g.half));
  const angle=B.id==="trojan"?(index%2?1:-1)*Math.PI/3+(rand()+rand()-1)*.39:rand()*2*Math.PI;
  const tilt=(rand()+rand()-1)*(i?.16:.105),phase=rand()*2*Math.PI;
  return {a,angle,tilt,phase,weight:Math.floor(rand()*3)}
 })
}
// Zeichnet die Punkte der Gürtel; ihre Namen kommen als Vorschläge zurück (labels) und werden zusammen mit den
// Planetennamen zuletzt gesetzt, damit kein Planet sie übermalt und sie einander ausweichen.
function drawAsteroidBelts(x,y,ppa,labels=[]){
 if(focus||ppa<=0)return labels;
 const d=simDays(),scale=a=>a+compactMix*(compactR(a)-a),rMax=2*Math.hypot(W,H);
 for(const B of BELTS){
  const trojan=B.id==="trojan";
  if(!B.on||orbitInner&&B.id!=="main"||scale(B.range[0])*ppa>rMax||scale(B.range[1])*ppa<14)continue;
  const groups=[[],[],[]];
  let jupiterAngle=0;
  if(trojan){const j=SYS.Sonne.b.findIndex(b=>b[0]==="Jupiter");if(j<0)continue;const q=body3(SYS.Sonne,j);jupiterAngle=Math.atan2(q[1],q[0])}
  for(let pi=0,step=Q.belts<1?Math.round(1/Q.belts):1;pi<B.points.length;pi+=step){
   const p=B.points[pi],ang=p.angle+(trojan?jupiterAngle+.022*Math.sin(d/600+p.phase):((d/(365.256*Math.pow(p.a,1.5)))%1)*Math.PI*2);
   // P3 itself applies the same compact distance transform as the planets.
   const v=P3([p.a*Math.cos(ang),p.a*Math.sin(ang),p.a*p.tilt*Math.sin(ang+p.phase)]);
   const X=x+v[0]*ppa,Y=y+v[1]*ppa;
   if(X>=0&&X<=W&&Y>=0&&Y<=H)groups[p.weight].push([X,Y]);
  }
  cx.save();
  for(let i=0;i<groups.length;i++){
   const k=[.72,1.02,1.4][i];cx.fillStyle=B.color+["48","8c","c2"][i];
   for(const p of groups[i])cx.fillRect(p[0]-k/2,p[1]-k/2,k,k);
  }
  const a=(B.range[0]+B.range[1])/2;
  const marks=trojan?[[[jupiterAngle+Math.PI/3],"Trojaner L4"],[[jupiterAngle-Math.PI/3],"Trojaner L5"]]:[[[-.58,.75,2.25,-2.05,3.05],B.name]];
  for(const [angles,name] of marks)labels.push({t:name,color:B.color,belt:true,cands:angles.map(t=>{const u=P3([a*Math.cos(t),a*Math.sin(t),0]);return[x+u[0]*ppa+6,y+u[1]*ppa-9]})});
  cx.restore();
 }
 return labels;
}
function syncBeltButtons(){
 for(const el of document.querySelectorAll("[data-belt]")){const b=BELTS.find(o=>o.id===el.dataset.belt);if(b){el.classList.toggle("on",b.on);el.setAttribute("aria-pressed",String(b.on))}}
}
function beltSwitch(id){
 const b=BELTS.find(x=>x.id===id);if(!b)return;
 b.on=!b.on;try{localStorage.setItem("atlas-belt-"+b.id,b.on?"1":"0")}catch(e){}
 syncBeltButtons();
}
document.addEventListener("click",e=>{const el=e.target.closest("[data-belt]");if(el)beltSwitch(el.dataset.belt)});
syncBeltButtons();

/* Quelle: sternkarte/fakten/planeten-steckbriefe.js */
/* Zahlen: NASA/NSSDC Äquatordurchmesser und große Halbachsen; NASA Temperaturübersicht; JPL/IAU Monde, Abruf 01.12.2026. */
const PLANET_CORE_SOURCES=[
 ["NASA: Planetary Fact Sheet","https://nssdc.gsfc.nasa.gov/planetary/factsheet/index.html"],
 ["NASA: Definitionen der Messwerte","https://nssdc.gsfc.nasa.gov/planetary/factsheet/planetfact_notes.html"],
 ["NASA: Temperaturübersicht","https://science.nasa.gov/resource/solar-system-temperatures/"],
 ["NASA/JPL: anerkannte Monde","https://ssd.jpl.nasa.gov/sats/discovery.html"]
];
const PLANET_DATES="Mondzahlen: NASA/JPL, geprüft am 01.12.2026";
const PLANET_PROFILES={
 Merkur:{type:"Gesteinsplanet",diam:4879,distance:"57,9 Mio. km",moons:0,temp:167,
 surface:"Merkur hat einen großen Eisenkern und eine felsige, von Einschlägen geprägte Oberfläche. Statt einer dichten Atmosphäre besitzt er nur eine sehr dünne Exosphäre, unter anderem aus Sauerstoff, Natrium und Wasserstoff.",
 weather:"In der Sonne kann der Boden bis rund +430 °C heiß werden, nachts bis rund −180 °C abkühlen. Die Exosphäre verteilt kaum Wärme.",
 facts:["Der kleinste und sonnennächste Planet ist trotzdem nicht der heißeste: Das ist die Venus.","MESSENGER lieferte starke Belege für Wassereis in dauerhaft beschatteten Kratern der Merkur-Polarregion.","Von Sonnenaufgang zu Sonnenaufgang vergehen an einem festen Ort rund 176 Erdentage."],
 links:[["NASA: Merkur","https://science.nasa.gov/mercury/facts/"]]},
 Venus:{type:"Gesteinsplanet",diam:12104,distance:"108,2 Mio. km",moons:0,temp:464,
 surface:"Felsige Ebenen, Gebirge und Vulkane liegen unter einer dichten Atmosphäre, die zu rund 96,5 % aus CO₂ besteht. Wolken aus Schwefelsäuretröpfchen umhüllen die Venus. Ihr starker Treibhauseffekt macht sie zum heißesten Planeten.",
 weather:"Die Oberfläche liegt typischerweise bei etwa +464 °C; die Unterschiede zwischen Tag und Nacht sind verglichen mit Merkur gering.",
 facts:["Venus rotiert rückwärts. Eine volle Drehung relativ zu den Sternen dauert etwa 243 Erdentage und damit länger als ihr Jahr von rund 225 Tagen.","Ein Sonnentag ist etwas anderes: Von Sonnenaufgang zu Sonnenaufgang sind es rund 117 Erdentage.","Berichte über mögliche chemische Signale in den Wolken sind kein Nachweis von Leben."],
 links:[["NASA: Venus","https://science.nasa.gov/venus/venus-facts/"],["NASA: Rotationsdauer und Sonnentag","https://science.nasa.gov/earth/climate-change/nasa-climate-modeling-suggests-venus-may-have-been-habitable/"]]},
 Erde:{type:"Gesteinsplanet",diam:12756,distance:"149,6 Mio. km",moons:1,temp:15,
 surface:"Auf Kruste und Gesteinsmantel folgen ein flüssiger Außenkern und ein fester Innenkern, beide überwiegend aus Metall. Wasser bedeckt etwa 71 % der Oberfläche. Trockene Luft besteht ungefähr zu 78 % aus Stickstoff und zu 21 % aus Sauerstoff.",
 weather:"Der globale Mittelwert liegt bei etwa +15 °C. Jahreszeiten entstehen hauptsächlich durch die geneigte Erdachse, nicht durch wechselnden Abstand zur Sonne.",
 facts:["Die Erde ist bislang der einzige Planet mit nachgewiesenem Leben, auch unter sehr extremen Bedingungen.","Die Magnetosphäre lenkt einen Teil der geladenen Teilchen des Sonnenwinds ab.","Die Erde ist an den Polen etwas abgeflacht. Der natürliche Treibhauseffekt hält die Oberfläche deutlich wärmer; die Ozonschicht absorbiert einen Teil der UV-Strahlung."],
 links:[["NASA: Erde","https://science.nasa.gov/earth/facts/"],["NASA: Bewohnbare Umgebungen","https://science.nasa.gov/astrobiology/learning-resources/alp/environments-beyond-earth-habitable/"]]},
 Mars:{type:"Gesteinsplanet",diam:6792,distance:"228,0 Mio. km",moons:2,temp:-65,
 surface:"Eisenoxide färben den felsigen Boden rötlich. Mars hat Vulkane, Täler und Krater sowie eine sehr dünne CO₂-Atmosphäre. Wassereis liegt an den Polen und auch im Untergrund.",
 weather:"Im Mittel etwa −65 °C. An begünstigten Orten kann es tagsüber ungefähr +20 °C warm werden; nachts sind −100 °C und kälter möglich.",
 facts:["Olympus Mons ist der größte Vulkan des Sonnensystems und ragt etwa 22 km über das Mars-Referenzniveau; die genaue Höhenangabe hängt vom gewählten Bezug ab.","Trockene Flusstäler und andere Spuren weisen darauf hin, dass auf dem frühen Mars flüssiges Wasser floss.","Ob früher oder im Untergrund mikrobielles Leben existierte oder existiert, ist offen. Die zwei Monde heißen Phobos und Deimos."],
 links:[["NASA: Mars","https://science.nasa.gov/mars/facts/"],["NASA: Bewohnbare Umgebungen","https://science.nasa.gov/astrobiology/learning-resources/alp/environments-beyond-earth-habitable/"]]},
 Jupiter:{type:"Gasriese",diam:142984,distance:"778,5 Mio. km",moons:115,temp:-110,
 surface:"Der größte Planet besteht überwiegend aus Wasserstoff und Helium. Er hat keinen festen Boden; Wolkenbänder und Stürme prägen das sichtbare Bild. Tiefer im Planeten steigen Druck und Temperatur stark an.",
 weather:"Etwa −110 °C am Vergleichsniveau von 1 bar. Das ist keine Temperatur einer festen Oberfläche.",
 facts:["Der Große Rote Fleck ist ein langlebiger Wirbelsturm. Jupiters Volumen entspricht rund 1.300 Erdvolumina; er besitzt eine sehr große Magnetosphäre.","Unter Europas Eis spricht starke Evidenz für einen Salzwasserozean. Ob er Leben beherbergt, ist unbekannt.","Ganymed ist der größte Mond des Sonnensystems und im Durchmesser größer als Merkur."],
 links:[["NASA: Jupiter","https://science.nasa.gov/jupiter/facts/"],["NASA: Europa","https://science.nasa.gov/jupiter/jupiter-moons/europa/europa-facts/"],["NASA: Ganymed","https://science.nasa.gov/jupiter/jupiter-moons/ganymede/facts/"]]},
 Saturn:{type:"Gasriese",diam:120536,distance:"1,432 Mrd. km",moons:293,temp:-140,
 surface:"Saturn besteht vor allem aus Wasserstoff und Helium. Die Ringe enthalten überwiegend Wassereis mit Beimengungen aus Gestein und Staub. Saturn hat keine feste Oberfläche.",
 weather:"Etwa −140 °C bei 1 bar. Weiter innen wird es heißer. Saturn gibt mehr Energie ab, als er von der Sonne erhält; jede Jahreszeit dauert mehrere Erdenjahre.",
 facts:["Seine mittlere Dichte ist geringer als die von flüssigem Wasser. Das oft genannte Schwimmen ist nur ein Gedankenexperiment.","Auf Titan gibt es Seen und Flüsse aus flüssigen Kohlenwasserstoffen, etwa Methan und Ethan.","Enceladus besitzt unter dem Eis einen Ozean; Wasser­dampf und Eispartikel treten durch Spalten aus. Das ist kein Lebensnachweis."],
 links:[["NASA: Saturn","https://science.nasa.gov/saturn/facts/"],["NASA: Titan","https://science.nasa.gov/saturn/moons/titan/facts/"],["NASA: Saturnmonde und Enceladus","https://science.nasa.gov/saturn/moons/facts/"]]},
 Uranus:{type:"Eisriese",diam:51118,distance:"2,867 Mrd. km",moons:29,temp:-195,
 surface:"Die äußere Atmosphäre enthält Wasserstoff, Helium und Methan. Methan absorbiert einen Teil des roten Lichts. Im Inneren werden heiße, dichte Bestandteile wie Wasser, Ammoniak und Methan erwartet. „Eisriese“ bedeutet nicht, dass er eine feste Eisoberfläche hat.",
 weather:"Etwa −195 °C bei 1 bar nach der NASA-Vergleichstabelle. In anderen Höhen können niedrigere Temperaturen auftreten. Der kälteste Planet ist deshalb ohne Messbezug keine eindeutige Aussage.",
 facts:["Die Achse ist um rund 98° geneigt. Eine Polregion kann rund 42 Jahre im Sonnenlicht verbringen und anschließend etwa 42 Jahre im Dunkeln.","Uranus hat Ringe. Viele seiner Monde tragen Namen aus Werken von Shakespeare und Alexander Pope.","Diamantenbildung im tiefen Inneren ist eine durch Laborexperimente gestützte Hypothese, keine direkte Beobachtung."],
 links:[["NASA: Uranus","https://science.nasa.gov/uranus/facts/"],["Kraus et al.: Diamantbildung im Experiment","https://doi.org/10.1038/s41550-017-0219-9"]]},
 Neptun:{type:"Eisriese",diam:49528,distance:"4,515 Mrd. km",moons:16,temp:-200,
 surface:"Die Atmosphäre enthält hauptsächlich Wasserstoff und Helium sowie Methan. Darunter werden heiße, dichte Schichten mit Wasser, Ammoniak und anderen Stoffen angenommen. Es gibt keine feste Oberfläche wie auf der Erde.",
 weather:"Etwa −200 °C bei 1 bar. In dieser NASA-Tabelle ist Neptun damit etwas kälter als Uranus; andere Atmosphären-Niveaus sind separat zu vergleichen. Windspitzen können über 2.000 km/h erreichen.",
 facts:["Ein Neptunjahr dauert ungefähr 165 Erdenjahre. Der Planet wurde 1846 nach einer mathematischen Vorhersage beobachtet.","Triton umläuft Neptun rückläufig. Wahrscheinlich wurde er aus der Population jenseits der Neptunbahn eingefangen.","Wie bei Uranus ist Diamantenbildung eine Hypothese für tiefe Schichten, kein beobachteter Regen in den sichtbaren Wolken."],
 links:[["NASA: Neptun","https://science.nasa.gov/neptune/facts/"],["Kraus et al.: Diamantbildung im Experiment","https://doi.org/10.1038/s41550-017-0219-9"]]}
};

/* Quelle: sternkarte/programm/planeten-steckbriefe.js */
const planetFmt=new Intl.NumberFormat("de-DE");
function planetHeat(n){return (n<0?"−":n>0?"+":"")+Math.abs(n)+" °C"}
function planetRefs(list){return '<ul class="planet-refs">'+list.map(([name,url])=>'<li><a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(name)+'</a></li>').join("")+'</ul>'}
function planetFactsBody(name){
 const p=PLANET_PROFILES[name]; if(!p)return "";
 return '<div class="planet-profile"><p><b>Beschaffenheit und Atmosphäre:</b> '+esc(p.surface)+'</p><p><b>Temperaturen:</b> '+esc(p.weather)+'</p><h4>Was macht '+esc(name)+' besonders?</h4><ul>'+p.facts.map(f=>'<li>'+esc(f)+'</li>').join("")+'</ul><details><summary>Quellen und Messgrundlagen</summary>'+planetRefs([...p.links,...PLANET_CORE_SOURCES])+'<p class="nt">'+esc(PLANET_DATES)+'</p></details></div>';
}
function planetInfoRows(name){
 const p=PLANET_PROFILES[name];if(!p)return [];
 return [["Äquatordurchmesser",planetFmt.format(p.diam)+" km"],["Sonnenabstand (große Halbachse)",p.distance],["Bekannte Monde",String(p.moons)],["Mittlere Temperatur"+(p.type==="Gesteinsplanet"?"":" (bei 1 bar)"),planetHeat(p.temp)]];
}
function planetAtlas(){
 const t=$("planetProfilesBody");
 if(!t||t.dataset.ready)return;t.dataset.ready="1";
 const names=Object.keys(PLANET_PROFILES);
 const table='<div class="planet-table-wrap" tabindex="0" aria-label="Horizontal scrollbarer Planetenvergleich"><table class="planet-table"><caption>Die acht Planeten im Vergleich</caption><thead><tr><th>Planet</th><th>Äquator-Ø</th><th>Sonnenabstand</th><th>Monde</th><th>Temperatur</th></tr></thead><tbody>'+names.map(n=>'<tr><th scope="row">'+esc(n)+'</th>'+planetInfoRows(n).map(([,s])=>'<td>'+esc(s)+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>';
 const cards=names.map(n=>'<details class="know"><summary>'+esc(n)+' · '+esc(PLANET_PROFILES[n].type)+'</summary>'+planetFactsBody(n)+'</details>').join("");
 t.innerHTML=table+'<p class="nt">Der Sonnenabstand bezeichnet die große Halbachse der Bahn. Bei Gas- und Eisriesen gilt die Temperatur am Atmosphärenniveau von 1 bar, nicht am Boden. '+esc(PLANET_DATES)+'.</p>'+cards+
 '<details class="know"><summary>Was man sich merken kann</summary><ul><li>Merkur ist der kleinste Planet, Jupiter der größte und Venus der heißeste.</li><li>Alle vier Riesenplaneten haben Ringe. Saturn hat die auffälligsten Ringe und laut der hier verwendeten JPL-Zählung die meisten bekannten Monde.</li><li>Im NASA-Vergleich bei 1 bar ist Neptun am kältesten. Uranus erreicht in einer anderen Atmosphärenschicht eine niedrigere gemessene Mindesttemperatur. Neptun hat besonders schnelle Winde.</li></ul></details>'+
 '<details class="know"><summary>Wo könnte es Leben geben?</summary><div class="planet-profile"><p>Europa und Enceladus sind wegen ihrer Ozeane unter dem Eis besonders interessant. Auf Titan gibt es Seen aus flüssigen Kohlenwasserstoffen; seine Oberflächenchemie ist ein eigener Untersuchungsfall. Außerhalb der Erde wurde kein Leben nachgewiesen.</p>'+
 planetRefs([["NASA: Bewohnbare Umgebungen jenseits der Erde","https://science.nasa.gov/astrobiology/learning-resources/alp/environments-beyond-earth-habitable/"],["NASA: Titan","https://science.nasa.gov/saturn/moons/titan/facts/"]])+'</div></details>';
}

/* Quelle: sternkarte/programm/erdgeschichte.js */
const earthHistoryStages=[
  ["Vor etwa 4,54 Mrd. Jahren","Die Erde wächst","Staub und Gesteinsbrocken stießen zusammen. Über viele Millionen Jahre wuchs daraus die junge Erde. Altersschätzungen beruhen unter anderem auf der radiometrischen Datierung von Meteoriten.","USGS: Das Alter der Erde","https://pubs.usgs.gov/gip/geotime/age.html",["#fff3b1","#ee8937","#6c252d","#ffad62"],54,"dust"],
  ["Vor etwa 4,5 Mrd. Jahren","Die Entstehung des Mondes","Nach der führenden Hypothese schleuderte ein gewaltiger Einschlag Material der jungen Erde und des auftreffenden Körpers ins All. Aus Trümmern bildete sich der Mond. Die Einzelheiten werden noch erforscht.","NASA: Entstehung des Mondes","https://science.nasa.gov/moon/formation/",["#fff2a1","#ff641f","#801d23","#ff805b"],64,"collision"],
  ["Vor etwa 4,4 Mrd. Jahren","Frühe Kruste und Wasser","Die Oberfläche kühlte ab und feste Kruste entstand. Sehr alte Zirkonkristalle liefern indirekte Hinweise darauf, dass es damals bereits flüssiges Wasser gegeben haben könnte. Wie ausgedehnt die ersten Ozeane waren, ist offen.","NASA: Uralte Kristalle","https://science.nasa.gov/earth/earth-observatory/ancient-crystals-suggest-earlier-ocean/",["#c0d0aa","#52777d","#233859","#8ab1bd"],65,"crust"],
  ["Vor etwa 3,5 Mrd. Jahren","Spuren frühen Lebens","Aus dieser Zeit stammen sehr alte Spuren mikrobiellen Lebens. Fossilien zeigen, dass Leben schon existierte, aber nicht genau, wann es erstmals entstand.","USGS: Fossilien und Erdzeitalter","https://pubs.usgs.gov/gip/fossils/numeric.html",["#bfe1a2","#397b6c","#193c51","#83d8a6"],65,"life"],
  ["Vor etwa 2,4 bis 2,1 Mrd. Jahren","Sauerstoff nimmt zu","Mikroorganismen setzten bei der Photosynthese Sauerstoff frei. Während des Großen Sauerstoffereignisses reicherte er sich dauerhaft in der Atmosphäre an. Der Gehalt blieb zunächst weit unter dem heutigen.","NASA: Der Anstieg des Sauerstoffs","https://astrobiology.nasa.gov/news/whiffs-and-the-rise-of-oxygen/",["#8bdecc","#3d819a","#203454","#84bce8"],65,"oxygen"],
  ["Vor etwa 720 bis 635 Mio. Jahren","Schneeball Erde","In dieser Zeit gab es zwei extreme Vereisungen. Eis reichte bis in tiefe Breiten. Ob und wo die Meere in diesen Phasen offen blieben, ist noch Gegenstand der Forschung.","PNAS: Lebensräume unter dem Eis","https://doi.org/10.1073/pnas.1909165116",["#f2fbff","#8bbdce","#446e93","#a9dbfa"],65,"ice"],
  ["Ab etwa 540 Mio. Jahren vor heute","Vielfalt in den Meeren","Im frühen Kambrium treten viele Tiergruppen deutlich im Fossilbericht hervor. Auch vor dem Kambrium gab es schon Tiere. Die sogenannte kambrische Explosion verlief über viele Millionen Jahre.","Smithsonian: Die Geschichte der Ozeane","https://ocean.si.edu/through-time/ocean-through-time",["#7bdef1","#277b9e","#19284f","#64c6ec"],65,"cambrian"],
  ["Vor etwa 250 Mio. Jahren","Der Superkontinent Pangäa","Plattentektonik hatte große Landmassen zu Pangäa vereint. Im Erdmittelalter begann der Superkontinent wieder auseinanderzubrechen. Diese Bewegung prägt die Erde bis heute.","USGS: Das Erdmittelalter","https://www.usgs.gov/youth-and-education-in-science/mesozoic",["#79d9ee","#3585a1","#173360","#82c9fa"],65,"pangaea"],
  ["Vor etwa 66 Mio. Jahren","Ein Einschlag verändert die Erde","Ein Asteroid schlug nahe der heutigen Halbinsel Yucatán ein. Die Folgen trugen zum Massenaussterben bei. Alle Dinosaurier außer der Linie der heutigen Vögel starben aus.","USGS: Ende des Erdmittelalters","https://www.usgs.gov/youth-and-education-in-science/mesozoic",["#e2b984","#77767d","#222e45","#ed8862"],65,"impact"],
  ["Heute","Unser blauer Planet","Ozeane bedecken gut 70 Prozent der Erde. Plattentektonik, Atmosphäre und Leben verändern den Planeten weiter. Die Erde ist der einzige bisher bekannte Ort mit Leben.","NASA: Die Erde","https://science.nasa.gov/earth/facts/",["#84ddff","#266fb0","#15356a","#81c7ff"],65,"modern"]
];
let earthHistoryUI,earthHistoryOpener,earthHistoryTimer;

function drawEarthHistory(ui,stage){
  const [,title,,,,colors,r,kind]=stage;
  ui.ehPictureTitle.textContent="Schematische Illustration: "+title;
  for(const [i,key] of ["ehLight","ehMid","ehDark","ehHaloColor"].entries())ui[key].setAttribute("stop-color",colors[i]);
  ui.ehHaloFade.setAttribute("stop-color",colors[3]);
  ui.ehRim.setAttribute("stroke",colors[3]);
  for(const key of ["ehClipCirc","ehRim","ehBodyDisc","ehShadow"])ui[key].setAttribute("r",r);
  const circle=(x,y,radius,fill,opacity=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+radius+'" fill="'+fill+'" opacity="'+opacity+'"/>';
  const line=(d,stroke,w=1,o=1)=>'<path d="'+d+'" fill="none" stroke="'+stroke+'" stroke-width="'+w+'" opacity="'+o+'" stroke-linecap="round"/>';
  const land=(d,fill,o=1)=>'<path d="'+d+'" fill="'+fill+'" opacity="'+o+'"/>';
  const particles=(n,key,color,fn)=>Array.from({length:n},(_,i)=>{
    const a=2.399963*i+key,b=(((i+1)*79)%127)/127;
    return fn(a,b,(i%5)/5,color);
  }).join("");
  const scars=()=>{
    const paths=["M77 98Q119 93 118 130t31 42","M108 45q-9 24 11 34t34 11l16 21 29 4","M201 50l-15 33 11 13-21 25 6 25 34 8","M99 130l37-14 8 9 10 5 5 24","M105 75l-18 17","M156 33l-9 18 13 24","M173 113l-10 14"];
    return paths.map(d=>line(d,"#79312c",5,.83)+line(d,"#ffbe61",1.3,.77)).join("");
  };
  const ripples=()=>["M88 96Q130 84 164 93t52 3","M87 116Q120 97 169 111t49 4","M99 133q39-15 89 0","M106 149q31-12 64-2","M101 78q34-9 75 1"].map(d=>line(d,"#c1f8fb",1,.36)).join("");
  const ancient=(color)=>land("M84 61C112 82 110 58 135 54Q165 47 165 61L151 73 153 85 138 97 134 114 114 128 104 117 86 117ZM160 121Q171 103 181 100L188 91 204 91 215 109 211 137 192 147 187 154 169 147Z",color,.86);
  const moon=(x,y,rr)=>circle(x,y,rr,"#aebed0")+circle(x+rr*.21,y+rr*.12,rr*.83,"#6b7b92",.53)+circle(x-rr*.28,y-rr*.28,rr*.20,"#66798c",.62);
  let surface="",outside="";
  switch(kind){
    case "dust":
      outside='<ellipse cx="151" cy="106" rx="119" ry="36" transform="rotate(-16 151 106)" fill="none" stroke="#f3a965" stroke-opacity=".22"/>'+particles(54,0,"#ffc074",(a,b,q,c)=>{
        const distance=67+55*b;return circle(151+Math.cos(a)*distance,106+Math.sin(a)*distance*.59,1.1+q*2.7,c,.28+q*.58);
      });
      surface=scars();break;
    case "collision":
      outside=land("M190 82Q219 18 279 39Q233 45 227 97Z","#ed6f42",.32)+line("M191 82Q235 20 279 39","#ffb65c",3,.81)+particles(24,2.4,"#ffc878",(a,b,q,c)=>circle(218+Math.cos(a)*46*b,61+Math.sin(a)*28*b,1+2*q,c,.44+q*.5));
      surface=scars()+circle(196,72,17,"#ffbd77",.8)+circle(195,72,9,"#fff3ba");break;
    case "crust":
      outside=moon(250,61,17);
      surface=ancient("#947564")+ripples()+line("M104 116q16-11 38-17m20-29 17-11","#ffc37a",2,.60);break;
    case "life":
      outside=moon(251,58,14);
      surface=ripples()+particles(33,1,"#e1dd92",(a,b,q,c)=>circle(149+Math.cos(a)*60*b,106+Math.sin(a)*44*b,1.7+q*2.5,c,.28+q*.49))+land("M82 130q40-13 68 20t81 1l14 35H70Z","#69a97a",.78);break;
    case "oxygen":
      outside='<circle cx="151" cy="106" r="73" fill="none" stroke="#8ac4fa" stroke-width="2" opacity=".34"/>'+moon(254,60,13);
      surface=ancient("#a0a271")+ripples()+particles(24,.5,"#dcffe9",(a,b,q,c)=>circle(156+Math.cos(a)*58*b,105+Math.sin(a)*53*b,1.8+q*2,c,.31+q*.41));break;
    case "ice":
      outside=moon(254,60,13);
      surface=land("M70 46q48 23 71 13t80-3v40q-24-9-62 7t-88 8Zm0 87q36-29 60-7t48-6 55 6v69H69Z","#e0f6ff",.85)+line("M124 66l8 24-11 13 11 16-8 22 17 9m36-90-12 16 13 25-16 20 13 16-11 28","#417ba7",2,.59)+ripples();break;
    case "cambrian":
      outside=moon(255,60,12);
      surface=ripples()+ancient("#89775b")+land("M91 141q39-8 71 13t62 5l2 19H80Z","#47a5a4",.45)+line("M122 143q8-10 17 1-9 8-17-1m40-11q5-10 12 0-5 10-12 0m-52-43q-1-8 8-5 6 8-8 5","#d8ecb9",1.8,.9);break;
    case "pangaea":
      outside=moon(255,60,12);
      surface=land("M120 43l25 6 10 16 29-8 22 13-12 16-14 5-12 11 9 12-11 14-1 16-22 26-21-9-18-22 6-14-12-19 9-16-1-19Z","#a7ad68",.93)+land("M122 55l20 8 12 16-6 9-20 1-13-10m4 43 23-5 21 11-7 11-15 5Z","#e3c180",.60)+ripples();break;
    case "impact":
      outside=moon(255,60,12)+line("M251 84q-29 3-74 31","#ffad61",4,.82)+line("M270 89q-37 5-83 25","#f17b58",1.2,.83);
      surface=ancient("#a69d79")+circle(178,113,16,"#fd8753",.64)+circle(178,113,7,"#ffdfa4",.94)+line("M78 77q55 6 107-9t52 15M64 116q68-7 89-2t71 26","#ccb0a1",8,.37);break;
    case "modern":
      outside=moon(256,61,12);
      surface=land("M87 54Q107 44 117 56l10-3 15 9-8 10-17 1-8 14 2 14 12 10 11 2 10 11-4 18-12 17-3-18-8-7-7-16-11-8-7-14-8-20Z M155 50l21-4 25 4 22 13 6 16-12 5-12-6-12 11-14-2-2 17 10 5-4 17-13 13-11-15-6-18-14-4 4-16 16-14-8-8Z M189 136l16-9 15 5 1 11-12 8-14-4Z","#8fc988",.96)+line("M91 71q25-9 55-4m17 18q22 7 52-5m-119 53q8 11 31 16t40 1m11-28q23-7 39-2","#e9fcff",3.9,.68)+line("M107 163q32 16 79 1","#e4faff",5,.78);break;
  }
  ui.ehOutside.innerHTML=outside;
  ui.ehMarks.innerHTML=surface;
}

function updateEarthHistory(value){
  const ui=earthHistoryUI;
  const last=earthHistoryStages.length-1;
  const index=Math.max(0,Math.min(last,Math.round(Number(value)||0)));
  const stage=earthHistoryStages[index];
  const [when,title,description,source,href]=stage;
  ui.ehSlider.value=index;
  ui.ehSlider.setAttribute("aria-valuetext",(index+1)+" von "+(last+1)+": "+when+", "+title);
  ui.ehWhen.textContent=when;
  ui.ehStageTitle.textContent=title;
  ui.ehText.textContent=description;
  ui.ehSource.textContent=source;
  ui.ehSource.href=href;
  ui.ehPrev.disabled=index===0;
  ui.ehNext.disabled=index===last;
  drawEarthHistory(ui,stage);
}

function stopEarthHistoryPlayback(){
  if(earthHistoryTimer){clearInterval(earthHistoryTimer);earthHistoryTimer=undefined;}
  if(earthHistoryUI)earthHistoryUI.ehPlay.textContent="Abspielen";
}

function initEarthHistory(){
  if(earthHistoryUI)return true;
  const dialog=document.getElementById("earthHistory");
  if(!dialog)return false;
  const keys=["ehClose","ehStars","ehOutside","ehRim","ehBodyDisc","ehMarks","ehShadow","ehWhen","ehStageTitle","ehText","ehSource","ehSlider","ehPrev","ehPlay","ehNext","ehPictureTitle","ehLight","ehMid","ehDark","ehHaloColor","ehHaloFade","ehClipCirc"];
  const ui=Object.fromEntries(keys.map(key=>[key,dialog.querySelector("#"+key)]));
  ui.dialog=dialog;
  earthHistoryUI=ui;
  ui.ehStars.innerHTML=Array.from({length:57},(_,i)=>'<circle cx="'+((i*73+17)%317)+'" cy="'+((i*41+6)%210)+'" r="'+(i%8===0?1.05:.56)+'" opacity="'+(.25+(i%6)*.1)+'"/>').join("");
  ui.ehSlider.max=earthHistoryStages.length-1;
  ui.ehClose.addEventListener("click",closeEarthHistory);
  ui.ehSlider.addEventListener("input",()=>{stopEarthHistoryPlayback();updateEarthHistory(ui.ehSlider.value);});
  ui.ehPrev.addEventListener("click",()=>{stopEarthHistoryPlayback();updateEarthHistory(Number(ui.ehSlider.value)-1);});
  ui.ehNext.addEventListener("click",()=>{stopEarthHistoryPlayback();updateEarthHistory(Number(ui.ehSlider.value)+1);});
  ui.ehPlay.addEventListener("click",()=>{
    if(earthHistoryTimer){stopEarthHistoryPlayback();return;}
    const last=earthHistoryStages.length-1;
    if(Number(ui.ehSlider.value)>=last)updateEarthHistory(0);
    ui.ehPlay.textContent="Pause";
    earthHistoryTimer=setInterval(()=>{
      const index=Number(ui.ehSlider.value)+1;
      updateEarthHistory(index);
      if(index>=last)stopEarthHistoryPlayback();
    },2400);
  });
  dialog.addEventListener("cancel",e=>{e.preventDefault();closeEarthHistory();});
  dialog.addEventListener("close",()=>{if(!isEarthHistoryOpen())stopEarthHistoryPlayback();});
  updateEarthHistory(0);
  return true;
}

function isEarthHistoryOpen(){
  return Boolean(earthHistoryUI?.dialog.open);
}

function openEarthHistory(invoker){
  if(!initEarthHistory())return false;
  const {dialog,ehSlider}=earthHistoryUI;
  if(dialog.open)return true;
  earthHistoryOpener=invoker instanceof HTMLElement?invoker:document.activeElement;
  dialog.showModal();
  ehSlider.focus({preventScroll:true});
  return true;
}

function closeEarthHistory(){
  if(!isEarthHistoryOpen())return false;
  stopEarthHistoryPlayback();
  earthHistoryUI.dialog.close();
  if(earthHistoryOpener instanceof HTMLElement&&earthHistoryOpener.isConnected&&earthHistoryOpener.getClientRects().length){
    earthHistoryOpener.focus({preventScroll:true});
  }
  earthHistoryOpener=undefined;
  return true;
}

/* Quelle: sternkarte/fakten/ereignisse.js */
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

/* Quelle: sternkarte/programm/ereignisse.js */
/* ---------- Himmelsereignisse: berechnen, auflisten, hinspringen ----------
   Mondphasen, Finsternisse, Jahreszeiten, Sternschnuppen, Planetenereignisse und Geschichte.
   Alles wird für das gewählte Jahr im Browser berechnet (1800–2050, wie das Planetenmodell). */
const EV_KIND={
 finsternis:{label:"Finsternisse",short:"Finsternis",color:"#ffb36b",icon:"i-eclipse"},
 mond:{label:"Mond",short:"Mond",color:"#dfe4f2",icon:"i-moon"},
 planet:{label:"Planeten",short:"Planet",color:"#8ceaff",icon:"i-planet"},
 meteor:{label:"Sternschnuppen",short:"Sternschnuppen",color:"#c3b2ff",icon:"i-meteor"},
 jahreszeit:{label:"Jahreszeiten",short:"Jahreszeit",color:"#9fe3a8",icon:"i-season"},
 geschichte:{label:"Geschichte",short:"Geschichte",color:"#ffd98a",icon:"i-history"}
};
const EV_FILTERS=[["alle","Alle"],["finsternis","Finsternisse"],["mond","Mond"],["planet","Planeten"],["meteor","Sternschnuppen"],["jahreszeit","Jahreszeiten"],["geschichte","Geschichte"]];
const EV_MIN_YEAR=1800,EV_MAX_YEAR=2050;
const EV_CE=Math.cos(23.43928*D),EV_SE=Math.sin(23.43928*D);
// Bahnelemente (wie im Sonnensystem) für einen beliebigen Zeitpunkt
function evHelio(n,t){const T=(t-J2000)/864e5/36525,k=EL[n],a=k[0]+k[1]*T,e=k[2]+k[3]*T,I=(k[4]+k[5]*T)*D,O=(k[10]+k[11]*T)*D,wb=k[8]+k[9]*T,L=k[6]+k[7]*T,M=((((L-wb)%360)+360)%360)*D;return rot3(a,e,I,O,wb*D-O,kep(M,e))}
const evEq=(x,y,z,d)=>[x/d,(y*EV_CE-z*EV_SE)/d,(y*EV_SE+z*EV_CE)/d];
function evGeo(n,t,E){E=E||evHelio("Erde",t);const P=evHelio(n,t),x=P[0]-E[0],y=P[1]-E[1],z=P[2]-E[2],d=Math.hypot(x,y,z);return{v:evEq(x,y,z,d),d,lon:astNorm(Math.atan2(y,x)/D)}}
function evSunGeo(t,E){E=E||evHelio("Erde",t);const d=Math.hypot(...E);return{v:evEq(-E[0],-E[1],-E[2],d),d,lon:astNorm(Math.atan2(-E[1],-E[0])/D)}}
const evMoonJ2000=(t,fast=false)=>astMulT(astPrec(t),astUnit(astMoonEqDate(t,fast)));
const evSunLonJ2000=t=>{const s=astSun(t);return astNorm(s.lon-(1.396971*s.T+.0003086*s.T*s.T))};
const evMoonLit=t=>(1-Math.cos(astElong(t)*D))/2;
const EV_PNAME={Merkur:"Merkur",Venus:"Venus",Mars:"Mars",Jupiter:"Jupiter",Saturn:"Saturn",Uranus:"Uranus",Neptun:"Neptun"};
const EV_DAT={Merkur:"Merkur",Venus:"Venus",Mars:"Mars",Jupiter:"Jupiter",Saturn:"Saturn"};
/* ---------- Formatierung ---------- */
const evFmtDay=new Intl.DateTimeFormat("de-DE",{weekday:"short",day:"numeric",month:"short"});
const evFmtDate=new Intl.DateTimeFormat("de-DE",{weekday:"short",day:"numeric",month:"long",year:"numeric"});
const evFmtTime=new Intl.DateTimeFormat("de-DE",{hour:"2-digit",minute:"2-digit"});
const evFmtMonth=new Intl.DateTimeFormat("de-DE",{month:"long",year:"numeric"});
const evDeg=(v,d=1)=>nf(v,d)+"°";
const evLatLon=(lat,lon)=>`${nf(Math.abs(lat),1)}° ${lat>=0?"N":"S"}, ${nf(Math.abs(lon),1)}° ${lon>=0?"O":"W"}`;
const evDur=ms=>{const m=Math.round(ms/6e4);return m<60?m+" min":Math.floor(m/60)+" h "+String(m%60).padStart(2,"0")+" min"};
const evWhen=(t,day)=>evFmtDate.format(new Date(t))+(day?"":" · "+evFmtTime.format(new Date(t))+" Uhr");
/* ---------- Ort und Sichtbarkeit ---------- */
const evAlt=(vJ2000,t)=>astAltJ2000(vJ2000,t,st.lat,st.lon);
const evSunAlt=t=>astAltDate(astSunEqDate(t),t,st.lat,st.lon);
// Beste Beobachtungszeit nahe t: dunkler Himmel, Ziel möglichst hoch, die Nacht, die t am nächsten liegt
function evBestTime(t,dir,{span=14,minAlt=5,dark=-8,step=10}={}){
 const runs=[];let run=null;
 for(let x=t-span*36e5;x<=t+span*36e5;x+=step*6e4){const ok=evSunAlt(x)<dark&&evAlt(dir(x),x)>minAlt;if(ok){if(!run)runs.push(run=[x,x]);run[1]=x}else run=null}
 if(!runs.length)return null;
 const gap=r=>r[0]<=t&&t<=r[1]?0:Math.min(Math.abs(r[0]-t),Math.abs(r[1]-t));
 runs.sort((a,b)=>gap(a)-gap(b));
 const [a,b]=runs[0];if(a<=t&&t<=b)return t;
 let best=a,bv=-99;for(let x=a;x<=b;x+=step*6e4){const v=evAlt(dir(x),x);if(v>bv){bv=v;best=x}}return best;
}
/* ---------- Berechnung eines Jahres ---------- */
const evCache=new Map();
function evYear(y){
 if(evCache.has(y))return evCache.get(y);
 const t0=Date.UTC(y,0,1),t1=Date.UTC(y+1,0,1),L=[];
 const add=e=>{if(e.t>=t0&&e.t<t1&&e.t>=TMIN&&e.t<=TMAX)L.push(e)};
 // Mondphasen und Finsternisse
 const PH=[[0,"Neumond"],[90,"Erstes Viertel"],[180,"Vollmond"],[270,"Letztes Viertel"]];
 for(const[target,name]of PH){let t=astNextPhase(t0-2*864e5,target);while(t<t1+864e5){
  const dist=astMoon(t).dist;
  if(t>=t0&&t<t1){
   const sup=target===180&&dist<360000;
   add({kind:"mond",t,title:sup?"Vollmond in Erdnähe":name,sub:sup?`Sogenannter Supermond: nur ${nf(Math.round(dist/100)*100)} km entfernt`:target===0?"Der Mond steht zwischen Erde und Sonne und bleibt unsichtbar.":target===180?`Mond ${nf(Math.round(dist/100)*100)} km entfernt`:target===90?"Halbmond am Abendhimmel":"Halbmond am Morgenhimmel",imp:sup?2:target===180?1:0,phase:target,
    plan:()=>{const dir=x=>skyMoonVec(x),bt=target===0?null:evBestTime(t,dir,{span:target===180?13:9});return{t:bt??t,exact:t,scene:"sky",sky:"Mond",fov:target===0?14:22,note:bt&&Math.abs(bt-t)>6e5?"Gezeigt: beste Sicht um "+evFmtTime.format(new Date(bt))+" Uhr":""}}});
   if(target===0){const e=astSolarEclipse(t);if(e)add(evSolarEvent(e))}
   if(target===180){const e=astLunarEclipse(t);if(e)add(evLunarEvent(e))}
  }
  t=astNextPhase(t+20*864e5,target)}}
 // Jahreszeiten
 for(let i=0;i<4;i++){const t=astSeason(y,i);add({kind:"jahreszeit",t,season:i,title:"",sub:"",imp:1,plan:()=>({t,scene:"solar",body:"Erde",note:i%2?"Die Erdachse ist am stärksten zur Sonne hin oder von ihr weg geneigt.":"Die Tag-Nacht-Grenze verläuft durch beide Pole."})})}
 // Sternschnuppen
 for(const m of METEOR_SHOWERS){let t=Date.UTC(y,2,20)+astNorm(m.lon)/360*365.2422*864e5;
  for(let i=0;i<6;i++)t-=astWrap(evSunLonJ2000(t)-m.lon)/.98561*864e5;
  if(new Date(t).getUTCFullYear()!==y)t+=(new Date(t).getUTCFullYear()<y?1:-1)*365.2422*864e5;
  for(let i=0;i<4;i++)t-=astWrap(evSunLonJ2000(t)-m.lon)/.98561*864e5;
  const lit=evMoonLit(t),rv=vec(m.ra/15,m.dec);
  add({kind:"meteor",t,shower:m,title:m.name,sub:`Maximum mit bis zu ${m.zhr} Sternschnuppen pro Stunde · Mond ${nf(lit*100)} % beleuchtet`,imp:m.zhr>=50?2:1,
   plan:()=>{const bt=evBestTime(t,()=>rv,{span:16,minAlt:8,dark:-12});return{t:bt??t,exact:t,scene:"sky",dir:()=>rv,fov:100,alt:"radiant",note:bt?"Gezeigt: dunkle Nacht um "+evFmtTime.format(new Date(bt))+" Uhr, Blick zum Radianten. Die Leuchtspuren sind zeitlich gerafft.":"An deinem Ort wird es um das Maximum nicht dunkel genug."}}})}
 evPlanetEvents(y,t0,t1,add);
 // Geschichte
 for(const h of HISTORY_EVENTS){const t=Date.parse(h.t);if(new Date(t).getUTCFullYear()===y)add({kind:"geschichte",t,title:h.title,sub:h.text,hist:h,imp:2,plan:()=>evHistoryPlan(h,t)})}
 L.sort((a,b)=>a.t-b.t);L.forEach((e,i)=>e.id=e.kind+"-"+Math.round(e.t/6e4)+"-"+i);
 evCache.set(y,L);if(evCache.size>12)evCache.delete(evCache.keys().next().value);
 return L;
}
const skyMoonVec=t=>astMoonTopo(t,st.lat,st.lon).v;
// Planeten: Oppositionen, größte Elongationen, Begegnungen, Durchgänge vor der Sonne, Perihel/Aphel
function evPlanetEvents(y,t0,t1,add){
 const day=864e5,start=t0-3*day,end=t1+3*day,N=Math.round((end-start)/day),names=["Merkur","Venus","Mars","Jupiter","Saturn","Uranus","Neptun"],S=[];
 for(let i=0;i<=N;i++){const t=start+i*day,E=evHelio("Erde",t),row={t,sun:evSunGeo(t,E)};for(const n of names)row[n]=evGeo(n,t,E);S.push(row)}
 const geoAt=(n,t)=>evGeo(n,t),sunAt=t=>evSunGeo(t);
 // Oppositionen
 for(const n of ["Mars","Jupiter","Saturn","Uranus","Neptun"])for(let i=1;i<S.length;i++){
  const f=r=>astWrap(r[n].lon-r.sun.lon-180),a=f(S[i-1]),b=f(S[i]);
  if(a>0&&b<=0&&a-b<20){const t=astRoot(x=>astWrap(geoAt(n,x).lon-sunAt(x).lon-180),S[i-1].t,S[i].t,6e4),g=geoAt(n,t);
   add({kind:"planet",t,day:true,title:EV_PNAME[n]+" in Opposition",sub:`Steht der Sonne gegenüber und ist die ganze Nacht zu sehen · ${nf(g.d,2)} AE entfernt`,imp:n==="Mars"||n==="Jupiter"||n==="Saturn"?2:1,
    plan:()=>{const bt=evBestTime(t,x=>geoAt(n,x).v,{span:12});return{t:bt??t,exact:t,scene:"sky",sky:n,fov:30,note:bt&&Math.abs(bt-t)>6e5?"Gezeigt: beste Sicht um "+evFmtTime.format(new Date(bt))+" Uhr":""}}})}}
 // Größte Elongation von Merkur und Venus
 for(const n of ["Merkur","Venus"])for(let i=1;i<S.length-1;i++){
  const e=r=>astSep(r[n].v,r.sun.v),a=e(S[i-1]),b=e(S[i]),c=e(S[i+1]);
  if(b>a&&b>=c){const m=astMinimize(x=>-astSep(geoAt(n,x).v,sunAt(x).v),S[i-1].t,S[i+1].t,6e4),t=m.t,east=astWrap(geoAt(n,t).lon-sunAt(t).lon)>0;
   add({kind:"planet",t,day:true,title:`${EV_PNAME[n]}: größter Abstand zur Sonne`,sub:`${evDeg(-m.v)} ${east?"östlich – am Abendhimmel nach Sonnenuntergang":"westlich – am Morgenhimmel vor Sonnenaufgang"}`,imp:n==="Venus"?2:1,
    plan:()=>({t:evTwilight(t,east),exact:t,scene:"sky",sky:n,fov:40,note:east?"Gezeigt: kurz nach Sonnenuntergang":"Gezeigt: kurz vor Sonnenaufgang"})})}}
 // Merkur- und Venusdurchgang
 for(const n of ["Merkur","Venus"])for(let i=1;i<S.length-1;i++){
  const e=r=>astSep(r[n].v,r.sun.v),a=e(S[i-1]),b=e(S[i]),c=e(S[i+1]);
  if(b<a&&b<=c&&S[i][n].d<1&&b<2){const m=astMinimize(x=>astSep(geoAt(n,x).v,sunAt(x).v),S[i-1].t,S[i+1].t,3e4),rs=Math.asin(AST_RS/(sunAt(m.t).d*AST_AU_KM))/D;
   if(m.v<rs){const t=m.t;add({kind:"planet",t,title:n==="Venus"?"Venustransit":"Merkurtransit",sub:`${EV_PNAME[n]} zieht als dunkler Punkt vor der Sonnenscheibe vorbei`,imp:3,
    plan:()=>{const vis=evSunAlt(t)>0;return{t,scene:"sky",sky:n,fov:1.6,note:vis?"":"Bei dir steht die Sonne zu diesem Zeitpunkt unter dem Horizont."}}})}}}
 // Begegnungen heller Planeten untereinander
 const bright=["Merkur","Venus","Mars","Jupiter","Saturn"];
 for(let p=0;p<bright.length;p++)for(let q=p+1;q<bright.length;q++){const A=bright[p],B=bright[q];
  for(let i=1;i<S.length-1;i++){const s=r=>astSep(r[A].v,r[B].v),a=s(S[i-1]),b=s(S[i]),c=s(S[i+1]);
   if(b<a&&b<=c&&b<4){const m=astMinimize(x=>astSep(geoAt(A,x).v,geoAt(B,x).v),S[i-1].t,S[i+1].t,6e4);
    if(m.v>2.5)continue;const t=m.t,elong=astSep(geoAt(A,t).v,sunAt(t).v);if(elong<12)continue;
    const great=A==="Jupiter"&&B==="Saturn";
    add({kind:"planet",t,day:true,title:great?"Große Konjunktion von Jupiter und Saturn":`${EV_PNAME[A]} trifft ${EV_PNAME[B]}`,sub:`Nur ${evDeg(m.v,m.v<.3?2:1)} voneinander entfernt · ${evDeg(elong,0)} von der Sonne`,imp:great||m.v<.5?3:2,
     plan:()=>{const mid=x=>astUnit(geoAt(A,x).v.map((v,k)=>v+geoAt(B,x).v[k])),bt=evBestTime(t,mid,{span:12});return{t:bt??t,exact:t,scene:"sky",dir:mid,fov:Math.max(3,Math.min(20,m.v*6)),note:bt&&Math.abs(bt-t)>6e5?"Gezeigt: beste Sicht um "+evFmtTime.format(new Date(bt))+" Uhr":""}}})}}}
 // Mond bei hellen Planeten (geozentrisch unter 2°)
 const h6=6*36e5,MS=[];
 for(let t=start;t<=end;t+=h6){const mv=evMoonJ2000(t,true),E=evHelio("Erde",t),row={t};for(const n of bright)row[n]=astSep(mv,evGeo(n,t,E).v);MS.push(row)}
 for(const n of bright)for(let i=1;i<MS.length-1;i++){const a=MS[i-1][n],b=MS[i][n],c=MS[i+1][n];
  if(!(b<a&&b<=c&&b<4.2))continue;
  const m=astMinimize(x=>astSep(evMoonJ2000(x),geoAt(n,x).v),MS[i-1].t,MS[i+1].t,6e4);if(m.v>=2)continue;
  const tm=m.t,elong=astSep(geoAt(n,tm).v,sunAt(tm).v);if(elong<15)continue;
  add({kind:"planet",t:tm,title:`Mond bei ${EV_DAT[n]}`,sub:`${evDeg(m.v)} Abstand (von der Erdmitte aus gesehen)${m.v<1?" · eine Bedeckung ist möglich":""}`,imp:m.v<1?1:0,
   plan:()=>{const mid=x=>astUnit(skyMoonVec(x).map((v,k)=>v+geoAt(n,x).v[k])),bt=evBestTime(tm,mid,{span:9});return{t:bt??tm,exact:tm,scene:"sky",dir:mid,fov:8,note:bt&&Math.abs(bt-tm)>6e5?"Gezeigt: beste Sicht um "+evFmtTime.format(new Date(bt))+" Uhr":""}}})}
 // Perihel und Aphel der Erde (Erdmittelpunkt, nicht Erde-Mond-Schwerpunkt)
 const er=t=>{const E=evHelio("Erde",t),m=astMulT(astPrec(t),astMoonEqDate(t)),k=1/(82.3*AST_AU_KM),mx=m[0]*k,my=(m[1]*EV_CE+m[2]*EV_SE)*k,mz=(-m[1]*EV_SE+m[2]*EV_CE)*k;return Math.hypot(E[0]-mx,E[1]-my,E[2]-mz)};
 for(const[m,sgn,name]of [[0,1,"Perihel"],[6,-1,"Aphel"]]){const a=Date.UTC(y,m,1)-5*day,b=Date.UTC(y,m,1)+12*day;let best=a,bv=Infinity;for(let t=a;t<=b;t+=6*36e5){const v=sgn*er(t);if(v<bv){bv=v;best=t}}
  const r=astMinimize(x=>sgn*er(x),best-12*36e5,best+12*36e5,6e5),t=r.t;
  add({kind:"jahreszeit",t,day:true,title:`Erde im ${name}`,sub:`${sgn>0?"Sonnennächster":"Sonnenfernster"} Punkt der Erdbahn: ${nf(er(t)*AST_AU_KM/1e6,2)} Mio. km`,imp:0,plan:()=>({t,scene:"solar",body:"Erde",note:""})})}
}
// Dämmerung am Tag von t: Sonne 6° unter dem Horizont am Abend (east) oder Morgen
function evTwilight(t,evening){const d0=t-12*36e5;let best=t,bv=99;for(let x=d0;x<=d0+24*36e5;x+=10*6e4){const a=evSunAlt(x),rising=evSunAlt(x+6e5)>a;if(evening===!rising&&Math.abs(a+6)<bv){bv=Math.abs(a+6);best=x}}return bv<3?best:t}
/* ---------- Finsternisse ---------- */
const EV_SOLAR_NAME={total:"Totale Sonnenfinsternis","ringförmig":"Ringförmige Sonnenfinsternis",hybrid:"Hybride Sonnenfinsternis",partiell:"Partielle Sonnenfinsternis"};
const EV_LUNAR_NAME={total:"Totale Mondfinsternis",partiell:"Partielle Mondfinsternis",halbschatten:"Halbschatten-Mondfinsternis"};
function evSolarEvent(e){
 const central=e.type!=="partiell",mag=central?2*e.mag-1:e.mag;
 return{kind:"finsternis",t:e.t,ecl:e,title:EV_SOLAR_NAME[e.type],imp:3,
  sub:`${central?"Größe (Monddurchmesser/Sonnendurchmesser)":"Größte Bedeckung"} ${nf(mag,3)} · größte Finsternis bei ${evLatLon(e.lat,e.lon)}`,
  local:()=>evSolarLocal(e),
  plan:()=>{const c=evSolarLocal(e);if(c&&c.visible)return{t:c.visible.t,scene:"sky",sky:"Mond",fov:2.4,eclipse:true,note:c.text};
   return{t:e.t,scene:"sky",sky:"Mond",fov:2.4,eclipse:true,note:"Bei dir nicht sichtbar. Tippe auf „Vom besten Ort“, um die Finsternis dort zu sehen.",best:[e.lat,e.lon]}},
  bestLoc:[e.lat,e.lon]};
}
const evLocalCache=new Map();
function evSolarLocal(e){
 const key=e.t+"|"+st.lat+"|"+st.lon;if(evLocalCache.has(key))return evLocalCache.get(key);
 const c=astSolarLocalCircumstances(e.t,st.lat,st.lon);let r=null;
 if(c&&c.visible){const v=c.visible,tot=c.c2&&v.t>=c.c2&&v.t<=c.c3,ann=tot&&v.rm<v.rs,pct=Math.round(v.obsc*100);
  r={...c,text:tot?(ann?"Bei dir ringförmig sichtbar":"Bei dir total – "+evDur(c.c3-c.c2)+" Totalität"):`Bei dir partiell: ${pct} % der Sonne bedeckt um ${evFmtTime.format(new Date(v.t))} Uhr`,short:tot?(ann?"bei dir ringförmig":"bei dir total"):`bei dir ${pct} % bedeckt`}}
 else r={visible:null,text:"Bei dir nicht sichtbar",short:"bei dir nicht sichtbar"};
 if(evLocalCache.size>40)evLocalCache.clear();evLocalCache.set(key,r);return r;
}
function evLunarEvent(e){
 const dur=e.u2?"Totalität "+evDur(e.u3-e.u2):e.u1?"Teilphase "+evDur(e.u4-e.u1):"Dauer "+evDur(e.p4-e.p1);
 const M=astMoonEqDate(e.t),dist=Math.hypot(...M),sub=[Math.asin(M[2]/dist)/D,astWrap(Math.atan2(M[1],M[0])/D-astGmst(e.t))];
 return{kind:"finsternis",t:e.t,ecl:e,icon:"i-moon",title:EV_LUNAR_NAME[e.type],imp:e.type==="halbschatten"?1:3,bestLoc:sub,bestName:"Mond im Zenit",
  sub:`${e.type==="halbschatten"?"Halbschattengröße "+nf(e.pen,2):"Größe "+nf(e.umb,2)} · ${dur}`,
  local:()=>evLunarLocal(e),
  plan:()=>{const c=evLunarLocal(e);return{t:c.t,scene:"sky",sky:"Mond",fov:3.2,note:c.text}}};
}
function evLunarLocal(e){
 const key="L"+e.t+"|"+st.lat+"|"+st.lon;if(evLocalCache.has(key))return evLocalCache.get(key);
 const a=e.u1??e.p1,b=e.u4??e.p4,alt=x=>evAlt(skyMoonVec(x),x);let r;
 if(alt(e.t)>0)r={t:e.t,text:`Bei dir sichtbar: Mond ${evDeg(alt(e.t),0)} über dem Horizont`,short:"bei dir sichtbar"};
 else{let best=null;for(let x=a;x<=b;x+=5*6e4){const h=alt(x);if(h>0&&(!best||Math.abs(x-e.t)<Math.abs(best-e.t)))best=x}
  r=best?{t:best,text:"Bei dir nur teilweise sichtbar (Mond tief am Horizont)",short:"bei dir teilweise"}:{t:e.t,text:"Bei dir nicht sichtbar – der Mond steht unter dem Horizont",short:"bei dir nicht sichtbar"}}
 if(evLocalCache.size>40)evLocalCache.clear();evLocalCache.set(key,r);return r;
}
// Geschichte: Ort und Ziel des Ereignisses
function evHistoryPlan(h,t){
 const z=h.ziel||{};let plan={t,scene:"sky",note:""};
 if(h.ort)plan.loc=h.ort;
 if(z.szene==="solar")plan={...plan,scene:"solar",body:z.koerper};
 else if(z.himmel)plan={...plan,sky:z.himmel,fov:z.fov||20};
 else if(z.objekt)plan={...plan,obj:z.objekt,fov:z.fov||30};
 if(z.finsternis){const lat=h.ort?h.ort[1]:st.lat,lon=h.ort?h.ort[2]:st.lon,c=astSolarLocalCircumstances(t,lat,lon);
  if(c&&c.visible){const v=c.visible,tot=c.c2&&v.t>=c.c2&&v.t<=c.c3;plan={...plan,t:v.t,sky:"Mond",fov:z.fov||2.4,eclipse:true,note:`Gezeigt: größte Phase ${h.ort?"in "+h.ort[0]+" ":""}um ${evFmtTime.format(new Date(v.t))} Uhr – ${tot?"Totalität ("+evDur(c.c3-c.c2)+")":nf(Math.round(v.obsc*100))+" % der Sonne bedeckt"}.`}}}
 return plan;
}
/* ---------- Titel abhängig von der Halbkugel ---------- */
function evTitle(e){
 if(e.kind!=="jahreszeit"||e.season==null)return e.title;
 const north=st.lat>=0,n=[["Frühlingsanfang","Herbstanfang"],["Sommeranfang","Winteranfang"],["Herbstanfang","Frühlingsanfang"],["Winteranfang","Sommeranfang"]][e.season][north?0:1];
 return n;
}
function evSub(e){
 if(e.kind==="jahreszeit"&&e.season!=null)return["Tagundnachtgleiche im März: Tag und Nacht sind überall fast gleich lang","Sonnenwende im Juni: "+(st.lat>=0?"längster Tag des Jahres":"kürzester Tag des Jahres"),"Tagundnachtgleiche im September","Sonnenwende im Dezember: "+(st.lat>=0?"kürzester Tag des Jahres":"längster Tag des Jahres")][e.season];
 return e.sub;
}
/* ---------- Liste im Fenster „Ereignisse“ ---------- */
let evFilter="alle",evShownYear=null;
const evList=$("evList"),evYearLabel=$("evYear");
function evYearOf(t){return new Date(t).getFullYear()}
function evNextAfter(t,filter="alle",{minImp=0,count=1}={}){
 const out=[];let y=Math.max(EV_MIN_YEAR,evYearOf(t));
 while(out.length<count&&y<=EV_MAX_YEAR&&y<=evYearOf(t)+2){for(const e of evYear(y))if(e.t>t&&(filter==="alle"||e.kind===filter)&&e.imp>=minImp&&out.length<count)out.push(e);y++}
 return out;
}
function evIcon(e){const k=EV_KIND[e.kind];return`<span class="evIcon" style="--ev:${k.color}"><svg class="ic" aria-hidden="true"><use href="#${e.icon||k.icon}"/></svg></span>`}
function evRow(e,now){
 const d=new Date(e.t),loc=e.local?e.local():null,meta=[e.day?evFmtDay.format(d).split(",")[0]+"., ganzer Tag":evFmtTime.format(d)+" Uhr"];if(e.day)meta[0]=e.sub.split(" · ")[0];if(loc)meta.push(loc.short);
 return`<button type="button" class="evRow${e.t<now?" past":""}${e.imp>=3?" major":""}" data-ev="${e.id}">${evIcon(e)}<span class="evDate"><b>${d.getDate()}.</b><small>${esc(evFmtDay.format(d).split(",")[0])}</small></span><span class="evText"><b>${esc(evTitle(e))}</b><small>${esc(meta.join(" · "))}</small></span><svg class="ic evGo" aria-hidden="true"><use href="#i-next"/></svg></button>`;
}
function evRender(){
 if(!evList)return;
 const y=evShownYear??evYearOf(st.simT);evShownYear=Math.max(EV_MIN_YEAR,Math.min(EV_MAX_YEAR,y));
 evYearLabel.textContent=evShownYear;$("evPrev").disabled=evShownYear<=EV_MIN_YEAR;$("evNext").disabled=evShownYear>=EV_MAX_YEAR;
 const today=$("evToday"),ny=evYearOf(st.simT);today.hidden=ny===evShownYear;today.textContent="Zurück zu "+ny;
 for(const b of $("evFilters").querySelectorAll("[data-evf]")){const on=b.dataset.evf===evFilter;b.classList.toggle("on",on);b.setAttribute("aria-pressed",String(on))}
 const all=evYear(evShownYear),list=all.filter(e=>evFilter==="alle"?e.imp>0:e.kind===evFilter),now=st.simT;
 // Im Jahr des angezeigten Zeitpunkts stehen die vergangenen Ereignisse eingeklappt oben, danach folgt „jetzt“
 const nowMark=`<div class="evNow" id="evNowMark"><span>Angezeigter Zeitpunkt · ${esc(evFmtDay.format(new Date(now)))}, ${evFmtTime.format(new Date(now))} Uhr</span></div>`;
 const grouped=arr=>{const groups=[];for(const e of arr){const m=new Date(e.t).getMonth();let g=groups[groups.length-1];if(!g||g.m!==m)groups.push(g={m,t:e.t,html:""});g.html+=evRow(e,now)}return groups.map(g=>`<section class="evGroup"><h3 class="evMonth">${esc(evFmtMonth.format(new Date(g.t)))}</h3>${g.html}</section>`).join("")};
 let html;
 if(evYearOf(now)===evShownYear){const past=list.filter(e=>e.t<=now),next=list.filter(e=>e.t>now);
  html=(past.length?`<details class="evPast"><summary>${past.length===1?"1 früheres Ereignis":past.length+" frühere Ereignisse"} in ${evShownYear}</summary>${grouped(past)}</details>`:"")+nowMark+grouped(next)}
 else html=grouped(list);
 evList.innerHTML=html||`<p class="nt evEmpty">Keine Ereignisse in dieser Auswahl.</p>`;
 // Als Nächstes: das nächste wichtige Ereignis nach dem angezeigten Zeitpunkt
 const next=evNextAfter(now,evFilter,{minImp:evFilter==="alle"?2:0})[0],box=$("evNextBox");
 if(next){const days=Math.round((next.t-now)/864e5),loc=next.local?next.local():null;
  box.hidden=false;box.innerHTML=`<button type="button" class="evFeature" data-ev="${next.id}" data-evy="${evYearOf(next.t)}">${evIcon(next)}<span class="evText"><small>Als Nächstes · ${days<1?"heute":days===1?"morgen":"in "+nf(days)+" Tagen"}</small><b>${esc(evTitle(next))}</b><small>${esc(evWhen(next.t,next.day)+(loc?" · "+loc.short:""))}</small></span><svg class="ic evGo" aria-hidden="true"><use href="#i-next"/></svg></button>`}
 else box.hidden=true;
}
function evFind(id,y){for(const yy of y!=null?[+y]:[evShownYear,...evCache.keys()]){const e=evYear(yy).find(x=>x.id===id);if(e)return e}return null}
function evScrollToNow(){const m=$("evNowMark"),p=$("p-events");if(m&&p&&!p.hidden){const head=p.querySelector(".ui-panel-head");p.scrollTop+=m.getBoundingClientRect().top-p.getBoundingClientRect().top-(head?head.offsetHeight:0)-90}}
if(evList){
 $("evFilters").innerHTML=EV_FILTERS.map(([k,l])=>`<button type="button" class="chip" data-evf="${k}" aria-pressed="false">${esc(l)}</button>`).join("");
 $("evFilters").onclick=e=>{const b=e.target.closest("[data-evf]");if(!b)return;evFilter=b.dataset.evf;evRender()};
 $("evPrev").onclick=()=>{evShownYear--;evRender();$("p-events").scrollTop=0};
 $("evNext").onclick=()=>{evShownYear++;evRender();$("p-events").scrollTop=0};
 $("evToday").onclick=()=>{evShownYear=evYearOf(st.simT);evRender();$("p-events").scrollTop=0};
 $("p-events").addEventListener("click",e=>{const b=e.target.closest("[data-ev]");if(!b)return;const ev=evFind(b.dataset.ev,b.dataset.evy);if(ev)evJump(ev)});
}
/* ---------- Sprung zum Ereignis ---------- */
let evActive=null,evHomeLoc=null;
function evLeaveViews(){closeMap();closeSize();closeGal();closeCon();if(typeof isEarthHistoryOpen==="function"&&isEarthHistoryOpen())closeEarthHistory();if(!$("lab").hidden)$("labClose").click();if(!MODEL.hidden)$("modelClose").click();diveSt=ascSt=null}
function evJump(ev,{exact=false,keepLoc=false}={}){
 // Ein für ein Ereignis geliehener Ort gilt nur für dieses Ereignis
 if(!keepLoc&&evHomeLoc&&evActive?.ev!==ev){const h=evHomeLoc;evHomeLoc=null;setLoc(h[0],h[1],h[2])}
 let plan=ev.plan();
 const sameLoc=plan.loc&&Math.abs(plan.loc[1]-st.lat)<.05&&Math.abs(plan.loc[2]-st.lon)<.05;
 if(plan.loc&&!keepLoc&&!sameLoc){if(!evHomeLoc)evHomeLoc=[st.lat,st.lon,locName];setLoc(plan.loc[1],plan.loc[2],plan.loc[0],false);plan=ev.plan()}
 const t=exact&&plan.exact!=null?plan.exact:plan.t;
 evLeaveViews();closePanels();
 setSim(t,0,false);syncSpeeds();syncDt();setTT(st.simT-Date.now());skyBodiesAt=NaN;
 evFollow=null;
 if(plan.scene==="solar"){openSolar(false);info.hidden=true;const i=SYS.Sonne.b.findIndex(b=>b[0]===plan.body);if(i>=0)setTimeout(()=>{if(st.sel===SUN){selBody(i);info.classList.add("min")}},60)}
 else{
  sceneSky(false);updateSkyBodies();
  let target=null;
  if(plan.sky)target=SKY_BODIES.find(o=>o.name===plan.sky);
  else if(plan.obj)target=byName[plan.obj];
  if(target){if((target.t==="bh"||target.t==="qso")&&st.real)setReal(false);select(target,false);if(target.t==="bh"||target.t==="qso")bh3Close();info.hidden=true}
  else if(plan.dir){evFollow=()=>plan.dir(st.simT);setup();const[a,z]=altaz(evFollow());st.az=z;st.alt=Math.max(-30,Math.min(80,plan.alt==="radiant"?Math.max(20,a-10):a))}
  setup();
  const v=target?target.v:evFollow?evFollow():null;
  if(v){const[a,z]=altaz(v);if(target){st.az=z;st.alt=Math.max(-85,Math.min(89.5,a))}
   if(a<0&&st.lay.ground){syncLayer("ground",false);plan.groundOff=true}}
  st.fov=st.tfov=plan.fov||30;
 }
 evActive={ev,plan};evShowCard();
}
// Kamera folgt einer Richtung (z. B. Radiant oder Mitte zweier Planeten), bis man selbst zieht
function evFollowStep(){if(!evFollow||st.sel)return;setup();const[a,z]=altaz(evFollow());let d=((z-st.az+540)%360)-180;st.az=(st.az+d*ek(.12)+360)%360;st.alt+=(Math.max(-85,Math.min(89.5,evActive?.plan?.alt==="radiant"?Math.max(20,a-10):a))-st.alt)*ek(.12)}
/* ---------- Ereigniskarte ---------- */
const evCard=$("evCard");
function evShowCard(){
 if(!evCard||!evActive)return;const{ev,plan}=evActive,k=EV_KIND[ev.kind],loc=ev.local?ev.local():null;
 const lines=[];if(plan.note)lines.push(plan.note);else if(loc&&loc.text)lines.push(loc.text);
 if(plan.groundOff)lines.push("Steht unter deinem Horizont – der Boden ist ausgeblendet.");
 const acts=[];
 if(ev.kind==="finsternis"||ev.kind==="planet"&&/transit/.test(ev.title))acts.push(`<button type="button" class="chip" data-eva="run"><svg class="ic" aria-hidden="true"><use href="#i-playb"/></svg>Ablauf zeigen</button>`);
 else acts.push(`<button type="button" class="chip" data-eva="run"><svg class="ic" aria-hidden="true"><use href="#i-playb"/></svg>Zeitraffer</button>`);
 if(plan.exact!=null&&Math.abs(plan.exact-st.simT)>6e4)acts.push(`<button type="button" class="chip" data-eva="exact">Genauer Zeitpunkt</button>`);
 const atBest=ev.bestLoc&&Math.abs(st.lat-ev.bestLoc[0])<.01&&Math.abs(st.lon-ev.bestLoc[1])<.01;
 if(ev.bestLoc&&!atBest)acts.push(`<button type="button" class="chip" data-eva="best"><svg class="ic" aria-hidden="true"><use href="#i-pin"/></svg>Vom besten Ort</button>`);
 if(evHomeLoc)acts.push(`<button type="button" class="chip" data-eva="home">Zurück nach ${esc(evHomeLoc[2]||"deinem Ort")}</button>`);
 if(ev.hist?.src)acts.push(`<a class="chip" href="${esc(ev.hist.src)}" target="_blank" rel="noopener noreferrer">Mehr erfahren</a>`);
 acts.push(`<button type="button" class="chip" data-eva="share">Teilen</button>`);
 const sub=ev.kind==="geschichte"?ev.sub:evSub(ev),extra=ev.shower?`${ev.shower.note} Ursprung: ${ev.shower.from}.`:"";
 evCard.innerHTML=`<div class="evCardHead">${evIcon(ev)}<div class="evCardTitle"><small style="color:${k.color}">${esc(k.short)} · ${esc(evWhen(ev.t,ev.day))}</small><b>${esc(evTitle(ev))}</b></div><button type="button" class="evCardMore" data-eva="min" aria-expanded="true" aria-label="Details ein- oder ausklappen"><svg class="ic" aria-hidden="true"><use href="#i-down"/></svg></button><button type="button" class="ui-close" data-eva="close" aria-label="Ereignis schließen${evHomeLoc?" und zurück nach "+esc(evHomeLoc[2]||"deinem Ort"):""}" title="Schließen${evHomeLoc?" – zurück nach "+esc(evHomeLoc[2]||"deinem Ort"):""}"><svg class="ic" aria-hidden="true"><use href="#i-x"/></svg></button></div><p class="evCardSub">${esc(sub)}${extra?" "+esc(extra):""}</p>${lines.map(l=>`<p class="evCardNote">${esc(l)}</p>`).join("")}<div class="evCardActs">${acts.join("")}<button type="button" class="chip" data-eva="list">Alle Ereignisse</button></div>`;
 // Auf niedrigen Bildschirmen (Handy quer) zunächst nur die Titelzeile zeigen
 evCard.classList.toggle("min",innerHeight<560);evCard.querySelector("[data-eva=min]")?.setAttribute("aria-expanded",String(innerHeight>=560));evCard.hidden=false;document.body.classList.add("ev-open");
}
function evHideCard(){if(!evCard)return;evCard.hidden=true;evActive=null;document.body.classList.remove("ev-open");if(evHomeLoc){const h=evHomeLoc;evHomeLoc=null;setLoc(h[0],h[1],h[2])}}
if(evCard)evCard.addEventListener("click",e=>{if(!e.target.closest("button,a")&&e.target.closest(".evCardHead")){const m=evCard.classList.toggle("min");evCard.querySelector("[data-eva=min]")?.setAttribute("aria-expanded",String(!m));return}const b=e.target.closest("[data-eva]");if(!b||!evActive)return;const a=b.dataset.eva,{ev,plan}=evActive;
 if(a==="close"){evHideCard();return}
 if(a==="min"){const m=evCard.classList.toggle("min");b.setAttribute("aria-expanded",String(!m));return}
 if(a==="list"){openPanel("p-events",b);return}
 if(a==="share"){evShare(ev,b);return}
 if(a==="exact"){evJump(ev,{exact:true,keepLoc:true});return}
 if(a==="home"&&evHomeLoc){const h=evHomeLoc;evHomeLoc=null;setLoc(h[0],h[1],h[2]);evJump(ev,{keepLoc:true});return}
 if(a==="best"&&ev.bestLoc){if(!evHomeLoc)evHomeLoc=[st.lat,st.lon,locName];setLoc(ev.bestLoc[0],ev.bestLoc[1],ev.bestName||"Mitte der Finsternis",false);evJump(ev,{keepLoc:true});return}
 if(a==="run"){
  let start=st.simT,speed=600;
  if(ev.kind==="finsternis"&&ev.ecl){const c=ev.ecl.p1?ev.ecl:evSolarLocal(ev.ecl);start=(c.c1??c.p1??ev.t-2*36e5)-6e5;speed=ev.ecl.p1?600:60}
  else if(/transit/.test(ev.title)){start=ev.t-4*36e5;speed=600}
  else if(ev.kind==="meteor"){speed=60}
  else if(ev.kind==="mond"||ev.kind==="planet"){speed=3600}
  else speed=86400;
  setSim(start,speed,false);syncSpeeds();syncDt();setTT(st.simT-Date.now());return}
});
/* ---------- Vorschau im Fenster „Zeit“ und Ortswechsel ---------- */
function evRenderMini(){
 const box=$("evMini");if(!box)return;const list=evNextAfter(st.simT,"alle",{minImp:2,count:3});
 box.innerHTML=list.length?list.map(e=>{const loc=e.local?e.local():null;return`<button type="button" class="evRow" data-ev="${e.id}" data-evy="${evYearOf(e.t)}">${evIcon(e)}<span class="evText"><b>${esc(evTitle(e))}</b><small>${esc(evWhen(e.t,e.day)+(loc?" · "+loc.short:""))}</small></span><svg class="ic evGo" aria-hidden="true"><use href="#i-next"/></svg></button>`}).join(""):`<p class="nt">Keine weiteren Ereignisse bis 2050.</p>`;
}
if($("evMini"))$("evMini").addEventListener("click",e=>{const b=e.target.closest("[data-ev]");if(!b)return;const ev=evFind(b.dataset.ev,b.dataset.evy);if(ev)evJump(ev)});
function evLocChanged(){if(!$("p-events").hidden)evRender();if(!$("p-time").hidden)evRenderMini()}
// Das Jahr des angezeigten Zeitpunkts im Leerlauf vorrechnen, damit „Ereignisse“ sofort aufgeht
// Auf der Stufe „Sparsam“ erst beim Öffnen rechnen: Ein Jahr kostet auf einfachen Handys spürbar Rechenzeit am Stück.
if(Q.id!=="spar")(window.requestIdleCallback||((f)=>setTimeout(f,4000)))(()=>{try{evYear(evYearOf(st.simT))}catch(e){}},{timeout:15000});
/* ---------- Ereignisse teilen: Link mit #e=<Art>.<Minute> ---------- */
const evKey=e=>e.kind+"."+Math.round(e.t/6e4);
async function evShare(ev,btn){
 const url=location.href.split("#")[0]+"#e="+evKey(ev),title=evTitle(ev)+" – "+evWhen(ev.t,ev.day);
 try{if(navigator.share&&matchMedia("(pointer: coarse)").matches){await navigator.share({title,url});return}await navigator.clipboard.writeText(url);btn.textContent="Link kopiert"}
 catch(e){if(e?.name!=="AbortError"){history.replaceState(null,"","#e="+evKey(ev));btn.textContent="Link in der Adresszeile"}}
 setTimeout(()=>{if(btn.isConnected)btn.textContent="Teilen"},2400);
}
function evFromHash(){
 const m=/^#e=([a-z]+)\.(-?\d+)$/.exec(location.hash);if(!m)return;
 const t=+m[2]*6e4,y=new Date(t).getUTCFullYear();if(!(y>=EV_MIN_YEAR&&y<=EV_MAX_YEAR))return;
 const ev=[...evYear(y),...evYear(new Date(t).getFullYear())].find(e=>e.kind===m[1]&&Math.abs(e.t-t)<9e4);
 if(ev)evJump(ev);
}
addEventListener("hashchange",evFromHash);
// Nach dem Start (Begrüßungsflug ins Sonnensystem) einem geteilten Link folgen
setTimeout(evFromHash,1800);
// „Neu“-Hinweis an „Ereignisse“, bis das Fenster einmal geöffnet wurde
try{if(localStorage.getItem("sky-ev-seen")!=="1")$("tabEvents").classList.add("isNew")}catch(e){}
$("tabEvents").addEventListener("click",()=>{$("tabEvents").classList.remove("isNew");try{localStorage.setItem("sky-ev-seen","1")}catch(e){}});

}
