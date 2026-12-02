/* ---------- Schleife ---------- */
const clock=$("clock"),locl=$("locl");
let last=performance.now(),tick=-1e9;
// Bildrate halten: bei Ruckeln die Auflösung der Zeichenfläche senken, bei Luft wieder anheben
let FDT=16.67;const ek=a=>REDUCED.matches?1:1-Math.pow(1-a,FDT/16.67);let last0=performance.now(),pfE=16,pfN=0,pfUp=0,pfS=0,pfR=0;
function perfTune(dt){if(dt>250||document.hidden)return;pfE+=(dt-pfE)*.05;pfN++;if(pfN<45)return;const mx=Math.min(devicePixelRatio||1,2);
if(pfE>22&&DPR>1){DPRC=Math.max(1,DPR-.25);size();pfN=0;pfUp=0;if(pfR)pfS++;pfR=0}else if(pfE<17.5&&DPR<mx&&pfS<2){if(++pfUp>600){DPRC=Math.min(mx,DPR+.25);size();pfN=0;pfUp=0;pfR=1}}else{pfUp=0;if(pfN>300)pfR=0}}
function loop(now){advanceClock();const dtm=Math.min(100,Math.max(0,now-last));last=now;if(!$("lab").hidden){last0=now;labFrame(now,dtm);requestAnimationFrame(loop);return}if(BH3.full||!MODEL.hidden){last0=now;requestAnimationFrame(loop);return}SYSV.on=false;perfTune(now-last0);FDT=Math.min(100,Math.max(1,now-last0));last0=now;SUN.v=sunPos(st.simT);updateSkyBodies();
if(st.goto&&!(st.sel&&st.track)){let d=((st.goto[0]-st.az+540)%360)-180;st.az=(st.az+d*ek(.1)+360)%360;st.alt+=(st.goto[1]-st.alt)*ek(.1);if(Math.abs(d)<.3&&Math.abs(st.goto[1]-st.alt)<.3)st.goto=null}
if(st.sel&&st.track){setup();const[a,z]=altaz(st.sel.v);let d=((z-st.az+540)%360)-180;st.az=(st.az+d*ek(.12)+360)%360;st.alt+=(Math.max(-85,Math.min(89.5,a))-st.alt)*ek(.12)}
st.fov+=(st.tfov-st.fov)*ek(.07);if(orbitTarget!==null){KT+=(orbitTarget-KT)*ek(.13);if(Math.abs(orbitTarget-KT)<.002){KT=orbitTarget;orbitTarget=null}}const solar=st.sel===SUN&&sysMode()&&st.fov<12;const earthFlight=solar&&focus?.flight?.earth?focus.flight:null;
if(earthFlight)compactMix=REDUCED.matches?0:earthFlight.mix*(1-sceneEase((earthFlight.age-450)/670));
else compactMix+=((solar&&orbitCompact&&!focus&&!orbitInner?1:0)-compactMix)*ek(.13);if(compactMix<.001)compactMix=0;if(compactMix>.999)compactMix=1;document.body.classList.toggle("solar",solar);$("orbitControls").hidden=!solar||!!focus;syncSolarUI(solar);
if(!REDUCED.matches&&!ptr.size&&Math.abs(vel[0])+Math.abs(vel[1])>.01){pan(vel[0]*dtm,vel[1]*dtm);const fr=Math.exp(-dtm/135);vel=[vel[0]*fr,vel[1]*fr]}
if(!cvEl.hidden)drawCon(dtm);else if(!galEl.hidden)drawGal(dtm);else if(!szEl.hidden){if(szMode=="cmp")drawCmp();else drawSize(now/1000)}else if(mapEl.hidden){frame();const fallback=$("skyFallback");if(!fallback.hidden)fallback.hidden=true;sceneFlight(FDT);}else drawMap(dtm);
if(now-tick>500){tick=now;const d=new Date(st.simT);const today=new Date().toDateString()==d.toDateString();clock.innerHTML=esc((today?"":d.toLocaleDateString("de-DE",{day:"2-digit",month:"2-digit",year:"numeric"})+" ")+d.toLocaleTimeString("de-DE",{hour:"2-digit",minute:"2-digit"}))+(st.live?'<span class="live" title="Live"></span>':st.speed===0?" · Pause":" · "+esc((st.speed<0?"−":"")+(SPEED_LABELS.get(Math.abs(st.speed))||"")));
locl.textContent=locName;syncSolarTime(d);$("viewStatus").textContent=sysMode()?(st.sel.t==="bh"?"Systemansicht · Schwarzes Loch vergrößert":orbitInspection&&!focus?"Bahnneigungen · Seitenansicht der Ekliptik":"Systemansicht · Maßstab der Bahnen"):"Azimut "+nf(st.az)+"° · Höhe "+nf(st.alt)+"° · "+nf(st.fov)+"° Blickfeld · "+(st.real?"Beobachtung":"Atlas");if(!$("p-time").hidden)setTT(st.simT-Date.now());setup();nowLine()}
requestAnimationFrame(loop)}
requestAnimationFrame(loop);
SUN.v=sunPos(st.simT);st.az=180;st.alt=35;setup();
function openSolar(flyIn=false){
 select(SUN);info.hidden=true;st.fov=st.tfov=2.2;orbitInner=false;orbitCompact=true;compactMix=1;
 solarArrival=flyIn&&!REDUCED.matches?{age:0,duration:1540,from:.30}:null;
 sysZ=solarArrival?.from??1;sysZt=1;sysOff=sysOffT=[0,0];orbitTarget=null;syncOrbit();
}
function syncOrbit(){const a=$("orbitRotate"),b=$("orbitTilt");a.textContent=orbitDrag?"Drehen":"Verschieben";a.classList.toggle("on",orbitDrag);a.setAttribute("aria-pressed",String(orbitDrag));b.textContent="Bahnneigungen";b.classList.toggle("on",!!orbitInspection);b.setAttribute("aria-pressed",String(!!orbitInspection));$("orbitHint").textContent=(orbitDrag?"Ziehen: 3D drehen":"Ziehen: verschieben")+" · "+(orbitInspection?"Seitenansicht: Ekliptik und reale Neigungen":"Reale Bahnneigungen")+" · Zwei Finger: Zoom · Körper vergrößert";$("orbitInner").textContent=orbitInner?"Alle Planeten":"Innere Planeten";$("orbitInner").setAttribute("aria-pressed",String(orbitInner));const sc=$("orbitScale");sc.textContent=orbitCompact&&!orbitInner?"Kompakte Abstände":"Reale Abstände";sc.classList.toggle("on",orbitCompact&&!orbitInner);sc.setAttribute("aria-pressed",String(orbitCompact&&!orbitInner));syncOrbitMirrors()}
$("orbitRotate").onclick=()=>{orbitDrag=!orbitDrag;syncOrbit()};$("orbitTilt").onclick=()=>{
 if(orbitInspection){leaveOrbitInspection(true);return}
 camClear(false);
 orbitInspection={pitch:orbitTarget??KT,roll:ROT};
 ROT=0;orbitTarget=0;
 syncOrbit();
};
function leaveOrbitInspection(restore){
 if(!orbitInspection)return;
 const before=orbitInspection;orbitInspection=null;
 if(restore){ROT=before.roll;orbitTarget=before.pitch}
 syncOrbit();
}
$("orbitTop").onclick=()=>{leaveOrbitInspection(false);orbitTarget=KT>.9?.32:1};$("orbitInner").onclick=()=>{solarArrival=null;orbitInner=!orbitInner;sysZt=orbitInner?18:1;sysOffT=[0,0];syncOrbit()};$("orbitScale").onclick=()=>{if(orbitInner){orbitInner=false;sysZt=1;orbitCompact=true}else orbitCompact=!orbitCompact;solarArrival=null;syncOrbit()};$("orbitData").onclick=()=>{if(info.hidden){showInfo(SUN);info.classList.remove("min")}else info.hidden=true};openSolar(true);

const uiRail=$("sysbar"),uiRow=$("sysRow"),uiZoom=$("zoomCtl"),uiSolarSteps=SIM_STEPS;
const uiOrbitOption=$("orbitMore"),uiOrbitPop=$("orbitPop");
const uiDateFormat=new Intl.DateTimeFormat("de-DE",{dateStyle:"medium",timeStyle:"short"});
let uiSolarMode=null,uiFocusIndex=null,uiInfoOpen=null,uiRailHeight=-1;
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
function setOrbitOptions(open){
 uiOrbitPop.hidden=!open;uiOrbitOption.setAttribute("aria-expanded",String(open));uiOrbitOption.classList.toggle("on",open);
}
uiOrbitOption.onclick=()=>setOrbitOptions(uiOrbitPop.hidden);
document.addEventListener("pointerdown",e=>{if(!uiOrbitPop.hidden&&!e.target.closest?.("#orbitControls"))setOrbitOptions(false)});
addEventListener("keydown",e=>{
 if(e.key==="Escape"&&!uiOrbitPop.hidden){e.preventDefault();e.stopImmediatePropagation();setOrbitOptions(false);uiOrbitOption.focus()}
},true);
function syncSolarUI(solar){
 if(solar!==uiSolarMode){
  uiSolarMode=solar;
  uiRail.hidden=!solar;
  $("home").setAttribute("aria-current",String(solar));
  $("skyBack").setAttribute("aria-current",String(!solar));
  if(!solar)setOrbitOptions(false);else syncSolarTime(new Date(st.simT));
 }
 if(!solar){if(uiRailHeight!==0){uiRailHeight=0;document.documentElement.style.setProperty("--solar-ui-h","0px")}return}
 const index=focus?.i??-1,showInfo=!info.hidden;
 if(uiInfoOpen!==showInfo){uiInfoOpen=showInfo;document.body.classList.toggle("ui-info-open",showInfo)}
 if(uiFocusIndex!==index){uiFocusIndex=index;for(const b of uiRow.children)b.setAttribute("aria-pressed",String(+b.dataset.body===index))}
 if(uiRailHeight!==uiRail.offsetHeight){uiRailHeight=uiRail.offsetHeight;document.documentElement.style.setProperty("--solar-ui-h",uiRailHeight+7+"px")}
}
function syncSolarTime(d){
 if(uiRail.hidden)return;
 $("tDate").textContent=uiDateFormat.format(d);
 $("tSpeed").textContent=st.live?"Live":formatSimSpeed(st.speed);
 $("tNow").hidden=st.live;
 $("tPlay").setAttribute("aria-label",st.live||st.speed===0?"Planeten bewegen":"Zeitraffer pausieren");
 $("tPlay").querySelector("use").setAttribute("href",st.live||st.speed===0?"#i-playb":"#i-pause");
 $("tBack").disabled=!st.live&&st.speed<=uiSolarSteps[0];
 $("tFwd").disabled=!st.live&&st.speed>=uiSolarSteps[uiSolarSteps.length-1];
 uiRailArrows();
}
function uiSetSpeed(speed,live=false){
 setSim(live?Date.now():st.simT,speed,live);
 syncSpeeds();syncDt();setTT(st.simT-Date.now());syncSolarTime(new Date(st.simT));
}
$("tPlay").onclick=()=>uiSetSpeed(st.live||st.speed===0?3600:0);
$("tBack").onclick=()=>{const v=[...uiSolarSteps].reverse().find(x=>x<(st.live?0:st.speed));if(v!=null)uiSetSpeed(v)};
$("tFwd").onclick=()=>{const v=uiSolarSteps.find(x=>x>(st.live?0:st.speed));if(v!=null)uiSetSpeed(v)};
$("tNow").onclick=$("liveBtn").onclick=()=>uiSetSpeed(1,true);
addEventListener("resize",uiRailArrows);
