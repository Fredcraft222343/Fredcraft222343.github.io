/* ---------- Einstieg und geführte Reisen ----------
   Einstieg: Beim ersten Besuch fliegt die Kamera nach dem Startbildschirm von außerhalb der Milchstraße zur Sonne
   und landet im Sonnensystem, der Startansicht der Seite. Jede Berührung, Esc, Eingabe- und Leertaste überspringen. Unter „Entdecken → Geführte Reisen“ lässt er sich erneut abspielen.
   Nicht bei reduzierter Bewegung, beim Rückweg aus einer Unterseite (?weiter) und bei einem Ereignis-Link (#e=…).
   Reisen: erzählte Abfolgen aus den vorhandenen Ansichten mit einer Erzählkarte, automatisch oder Schritt für Schritt. */
const JR={intro:false,cover:false,tok:0,raf:0,reise:null,i:-1,auto:true,timer:0};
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
 // Nachbarsterne: in der Umgebung flach wie die Scheibe (Typ 4), die allernächsten ringsum (Typ 6, erst ganz zum Schluss),
 // damit sie beim Anflug vorbeiziehen, ohne vorher wie ein Sternhaufen auszusehen
 const sph=(r,fl,k,n)=>{for(let i=0;i<n;i++){const rr=r(),u=R()*2-1,f=R()*6.283,s=Math.sqrt(1-u*u);a.push(s*Math.cos(f)*rr,-R0+s*Math.sin(f)*rr,u*rr*fl,k,.7+R()*.8)}};
 sph(()=>20+3000*R()**1.3,.35,4,Q.id==="spar"?260:600);sph(()=>.5*10**(R()*2),1,6,Q.id==="spar"?60:130);
 return jPts=new Float32Array(a);
}
// Weicher runder Punkt je Farbe für größere Sterne
function jDotSprite(c){let s=jDot.get(c);if(s)return s;s=document.createElement("canvas");s.width=s.height=32;const g=s.getContext("2d"),gr=g.createRadialGradient(16,16,0,16,16,16);
 gr.addColorStop(0,"rgba(255,255,255,1)");gr.addColorStop(.18,`rgba(${c},.95)`);gr.addColorStop(.45,`rgba(${c},.28)`);gr.addColorStop(1,`rgba(${c},0)`);g.fillStyle=gr;g.fillRect(0,0,32,32);jDot.set(c,s);return s}
// Kamera des Einstiegs: Blickziel T und Abstand d (Lichtjahre), Höhe el und Richtung az der Kamera über dem Ziel
function jIntroCam(t,A,B){
 let T,d,el,az;
 if(t<A){const e=jEase(t/A);T=[0,-R0*.5*e*e,0];d=120000*Math.pow(70000/120000,e);el=58-20*e;az=212+36*e}
 // Anflug: erst das Blickziel zur Sonne, dann der Abstand – logarithmisch und zum Ende hin schneller
 else{const b=Math.min(1,(t-A)/B),e=jEase(b),m=jSm(b/.45);T=[0,-R0*(.5+.5*m),0];d=Math.pow(10,4.85-5.37*Math.pow(b,1.6));el=38-30*e;az=248+22*e}
 const ce=Math.cos(el*D);return{T,C:[T[0]+d*ce*Math.cos(az*D),T[1]+d*ce*Math.sin(az*D),T[2]+d*Math.sin(el*D)],d};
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
function jDrawGalaxy(t,A,B){
 const w=jCv.clientWidth,h=jCv.clientHeight,dp=Math.min(devicePixelRatio||1,Q.dpr);if(!w||!h)return;
 if(jCv.width!==Math.round(w*dp)||jCv.height!==Math.round(h*dp)){jCv.width=Math.round(w*dp);jCv.height=Math.round(h*dp)}
 const g=jcx;g.setTransform(dp,0,0,dp,0,0);g.globalCompositeOperation="source-over";g.globalAlpha=1;g.fillStyle="#02030a";g.fillRect(0,0,w,h);
 const {T,C,d}=jIntroCam(t,A,B),fw=v3.norm(v3.sub(T,C)),rt=v3.norm(v3.cross(fw,[0,0,1])),up=v3.cross(rt,fw),f=Math.min(w,h*1.25)*.82,ox=w/2,oy=h*(.56-.06*jSm((t-A)/(B*.5)));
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
 // Die Sonne: zuerst ein markierter Punkt („du bist hier“), beim Anflug ein wachsender Stern, am Ende ein Lichtblitz
 const b=Math.max(0,(t-A)/B),sp=pr(0,-R0,0);
 if(sp){const r=4+70*jSm((b-.45)/.55)**2,gr=g.createRadialGradient(sp[0],sp[1],0,sp[0],sp[1],r*3);g.globalAlpha=Math.min(1,.4+b);
  gr.addColorStop(0,"rgba(255,250,235,1)");gr.addColorStop(.18,"rgba(255,226,160,.85)");gr.addColorStop(.5,"rgba(255,180,90,.22)");gr.addColorStop(1,"rgba(255,160,70,0)");g.fillStyle=gr;g.fillRect(sp[0]-r*3,sp[1]-r*3,r*6,r*6);
  const m=jSm((t-A*.35)/700)*(1-jSm((t-A-B*.12)/600));
  if(m>0){g.globalCompositeOperation="source-over";g.globalAlpha=m;g.strokeStyle="rgba(255,217,138,.9)";g.lineWidth=1.5;g.beginPath();g.arc(sp[0],sp[1],11,0,7);g.stroke();
   g.font="600 13px Sora,Inter,sans-serif";g.textBaseline="middle";g.fillStyle="#fff";g.shadowColor="#000";g.shadowBlur=6;
   // rechts neben die Markierung, wenn dort Platz ist, sonst links davon
   const lb="Sonne – du bist hier",right=sp[0]+18+g.measureText(lb).width<=w-8;g.textAlign=right?"left":"right";g.fillText(lb,sp[0]+(right?18:-18),sp[1]);g.textAlign="left";g.shadowBlur=0}}
 // Lichtschein der Sonne füllt zuletzt das Bild: in der Mitte weiß, außen golden; er geht in die Sonne der Systemansicht über
 const fl=jSm((b-.78)/.22);if(fl>0&&sp){g.globalCompositeOperation="lighter";g.globalAlpha=1;const R=Math.hypot(w,h)*(.3+.55*fl),gr=g.createRadialGradient(sp[0],sp[1],0,sp[0],sp[1],R);
  gr.addColorStop(0,`rgba(255,248,232,${fl})`);gr.addColorStop(.3,`rgba(255,214,150,${fl*.75})`);gr.addColorStop(.7,`rgba(255,160,80,${fl*.3})`);gr.addColorStop(1,"rgba(255,140,60,0)");g.fillStyle=gr;g.fillRect(0,0,w,h)}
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
 JR.tok++;const tok=JR.tok,spar=Q.id==="spar",A=spar?2600:3600,B=spar?2600:3400;
 if(JR.reise)reiseEnd(false);
 evLeaveViews();closePanels();if(BH3.full)bh3Close();deselect();camClear();
 JR.intro=true;JR.cover=true;jEl.className="journey intro";jEl.hidden=false;jCv.hidden=false;jCv.style.opacity="1";
 document.body.classList.add("intro");$("jCard").hidden=true;$("jSkip").hidden=false;
 const title=$("jTitle");title.hidden=true;
 const t0=performance.now(),cap=[[250,()=>{title.hidden=false}],[A-350,()=>{title.hidden=true}],
  [A+150,()=>focusShow("Die Milchstraße","Unsere Galaxie",["rund 100.000 Lichtjahre Durchmesser","100 bis 400 Milliarden Sterne"],B*.5)],
  [A+B*.62,()=>focusShow("Die Sonne","Unser Stern",["27.000 Lichtjahre vom Zentrum der Milchstraße"],B*.38+300)]];
 let ci=0;
 const tick=now=>{if(tok!==JR.tok)return;const t=now-t0;
  while(ci<cap.length&&t>=cap[ci][0])cap[ci++][1]();
  if(t<A+B){jDrawGalaxy(t,A,B);JR.raf=requestAnimationFrame(tick);return}
  jDrawGalaxy(A+B,A,B);
  // Im Lichtblitz ins Sonnensystem wechseln; die Fläche blendet aus und gibt die Planeten frei
  JR.cover=false;openSolar(true);jCv.style.opacity="0";
  setTimeout(()=>focusShow("Das Sonnensystem","Unsere Heimat im All",["acht Planeten","Positionen von heute"],3400),350);
  jLater(spar?1300:1700,()=>introFinish(false))};
 jDrawGalaxy(0,A,B);JR.raf=requestAnimationFrame(tick);
 // erst nach dem Startbildschirm sperren: der gibt beim Ausblenden alles wieder frei
 requestAnimationFrame(()=>{if(JR.intro)jChromeInert(true)});
}
// Ende oder Überspringen: Seite wie nach einem Start ohne Einstieg (Sonnensystem mit Anflug), Bedienelemente blenden ein
function introFinish(skip){
 if(!JR.intro)return;const covered=JR.cover;JR.intro=false;JR.cover=false;const tk=++JR.tok;cancelAnimationFrame(JR.raf);
 try{localStorage.setItem("sky-intro","1")}catch(e){}
 if(skip&&covered){focusHide();openSolar(true)}
 if(jEl.contains(document.activeElement))document.activeElement.blur();
 jChromeInert(false);
 // Die Fläche blendet aus (beim Überspringen mitten im Flug sichtbar), erst dann verschwindet die Ebene
 jEl.className="journey";$("jSkip").hidden=true;$("jTitle").hidden=true;jCv.style.opacity="0";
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
