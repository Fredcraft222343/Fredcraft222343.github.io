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
