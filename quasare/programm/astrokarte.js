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
function openMap(){if(mapEl.hidden)playSceneTheme("quasar-karte");closePanels();closeSize();closeGal();closeCon();mapEl.hidden=false;mv.auto=!REDUCED.matches;drawMap(0);renderMlist()}
function closeMap(){mapEl.hidden=true}
document.getElementById("openMap").onclick=openMap;document.getElementById("home").onclick=()=>{closeMap();closeSize();closeGal();closeCon();closePanels();vel=[0,0];if(diveSt||ascSt)return;if(st.sel===SUN&&st.fov<12)openSolar();else ascend()};document.getElementById("closeMap").onclick=closeMap;
function returnSky(){closeMap();closeSize();closeGal();closeCon();closePanels();if(diveSt||ascSt)return;if(st.sel)sceneBegin("sky",()=>sceneSky(false));else{sceneSky(false);camClear()}}
$("skyBack").onclick=returnSky;
addEventListener("keydown",e=>{if(e.key=="Escape"&&!BH3.full){if(!$("lab").hidden){closeLab();return}if(!tourEl.hidden)endTour();else if(!cvEl.hidden)closeCon();else if(!galEl.hidden)closeGal();else if(!szEl.hidden)closeSize();else if(!mapEl.hidden)closeMap();else if(focus)unfocus(true);else if(st.sel)deselect();else closePanels()}});

