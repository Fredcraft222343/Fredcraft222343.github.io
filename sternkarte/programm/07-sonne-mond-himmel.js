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
