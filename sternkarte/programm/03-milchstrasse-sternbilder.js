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
 playSceneTheme("erdanflug");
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

