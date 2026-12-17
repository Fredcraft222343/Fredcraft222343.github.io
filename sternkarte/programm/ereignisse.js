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
