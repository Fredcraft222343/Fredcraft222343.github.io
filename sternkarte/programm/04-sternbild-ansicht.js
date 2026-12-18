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
