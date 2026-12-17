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

