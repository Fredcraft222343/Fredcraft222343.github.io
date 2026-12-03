/* Reference Sun, original satellite mesh and educational orbital demonstration. */
const MODEL=$("modelView"),MC=$("modelCanvas"),MG=MC.getContext("2d");
const MS={mode:"orbit",yaw:0,pitch:.42,zoom:1,paused:true,raf:0,time:0,last:0,pointers:new Map(),dirty:true,sun:true,target:null,fade:null};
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
rawSun.src=modelDir+"sonne-vorlage.jpg";
rawSunBack.src=SKY_IMAGES.tex2["sonne.jpg"];
rawEarth.src=SKY_IMAGES.tex["erde.jpg"];
try{MS.sun=localStorage.getItem("model-sun-face")!=="0"}catch(e){}
function modelCorona(g,x,y,r){
 const d=g.createRadialGradient(x,y,r*.76,x,y,r*1.56);d.addColorStop(0,"#ffdf65");d.addColorStop(.33,"#ff9b36b0");d.addColorStop(.66,"#ff471f30");d.addColorStop(1,"#ff3a0000");g.fillStyle=d;g.beginPath();g.arc(x,y,r*1.56,0,2*Math.PI);g.fill();
}
function modelReferenceSun(x,y,r,yaw,pitch){
 if(!MS.sun||!sunTexture)return false;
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
  if(kind==="sun"){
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
 if(MS.mode==="designs"){drawUploadedSkyDesign(g,$("uploadedDesignTarget").value,x,y,B*.30*MS.zoom,0,MS.yaw,MS.pitch);return}
 if(MS.mode==="sat"){modelSat(g,x,y,B*.127*MS.zoom,MS.yaw+.48,MS.pitch+.16);return}
 if(MS.mode==="sun"){
  const r=B*.285*MS.zoom;modelCorona(g,x,y,r);
  g.drawImage(modelPixels("sun",224,MS.yaw,MS.pitch),x-r,y-r,2*r,2*r);
  g.lineWidth=1.6;g.strokeStyle="#ffae49aa";g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.stroke();
  for(const [a,width,h,z] of [[.96,.28,.27,.12],[.04,.22,.11,.08],[2.62,.31,.14,-.07],[-.58,.22,.16,.13],[-2.44,.19,.085,.12]]){
    g.beginPath();for(let i=0;i<=24;i++){const f=i/24,p=.978+h*Math.sin(f*Math.PI)**1.25,t=a+(f-.5)*width*2;
      const v=mrotate([p*Math.cos(t),p*Math.sin(t),z+.1*Math.sin(f*Math.PI)],MS.yaw,MS.pitch);
      if(!i)g.moveTo(x+r*v[0],y-r*v[1]);else g.lineTo(x+r*v[0],y-r*v[1])}
    g.strokeStyle="#ff611c66";g.lineWidth=5;g.stroke();g.strokeStyle="#ffb448c0";g.lineWidth=1.2;g.stroke();
  }return;
 }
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
 MS.mode=mode;MS.target=null;MS.zoom=1;MS.yaw=0;MS.pitch=mode==="sun"?0:.42;MS.dirty=true;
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
 $("modelNote").textContent=mode==="live"?"Blau: niedrige Bahn · Orange: höhere Bahnen · Violett: etwa geosynchron. Nahe Punkte können zusammenfallen; die Erde verdeckt dahinterliegende Punkte.":mode==="orbit"?"6 reale Satelliten · Referenzbahnen aus CelesTrak-Katalogdaten vom 1.–2. Dezember 2026. Keine Live-Ortung.":mode==="designs"?"Elf drehbare Vorlagen für Sterne und Zwergplaneten. Farben, Relief und Größen in dieser Ansicht sind schematisch.":mode==="sun"?"Echte Kugelgeometrie mit dem Gesicht auf der Vorderseite. Die Rückseite ist ergänzt; es ist keine astronomische Aufnahme.":"3D-Geometrie nach eurer Vorlage: dunkler Zylinder, Metallstreben und blaue Solarzellen.";
 $("modelPause").hidden=mode!=="orbit"&&mode!=="live";
}
$("uploadedDesignTarget").onchange=()=>{MS.yaw=0;MS.pitch=.42;MS.zoom=1;MS.dirty=true};
function modelPauseSync(){$("modelPause").textContent=MS.paused?(MS.mode==="live"?"Live fortsetzen":"Wiedergabe starten"):"Pause";$("modelPause").setAttribute("aria-pressed",String(MS.paused))}
function modelOpen(mode){
 if(!MG)return;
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
 if(k==="reset"){MS.target={yaw:0,pitch:MS.mode==="sun"?0:.42,zoom:1};return}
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
// Die Gesichtssonne ist im Modellbereich und unter Ansicht → Sonnensystem schaltbar; beide Schalter zeigen denselben Zustand.
const SUN_FACE_SWITCHES=["modelSunToggle","sunFaceToggle"];
function sunFaceSync(){for(const id of SUN_FACE_SWITCHES){const b=$(id);if(b){b.setAttribute("aria-pressed",String(MS.sun));b.classList.toggle("on",MS.sun)}}}
for(const id of SUN_FACE_SWITCHES)$(id).onclick=()=>{MS.sun=!MS.sun;sunFaceSync();try{localStorage.setItem("model-sun-face",MS.sun?"1":"0")}catch(e){}};
sunFaceSync();
document.addEventListener("click",e=>{const m=e.target.closest("[data-model]"),t=e.target.closest("[data-model-tab]"),k=e.target.closest("[data-model-key]");if(m)modelOpen(m.dataset.model);else if(t)modelSelect(t.dataset.modelTab);else if(k)modelKey(k.dataset.modelKey)});
