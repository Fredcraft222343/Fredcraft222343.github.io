/* ---------- Schleife ---------- */
const clock=$("clock"),locl=$("locl");
let last=performance.now(),tick=-1e9;
// Bildrate halten: bei Ruckeln die Auflösung der Zeichenfläche senken, bei Luft wieder anheben
let FDT=16.67;const ek=a=>REDUCED.matches?1:1-Math.pow(1-a,FDT/16.67);let last0=performance.now(),pfE=16,pfN=0,pfUp=0,pfS=0,pfR=0;
function perfTune(dt){if(dt>250||document.hidden)return;pfE+=(dt-pfE)*.05;pfN++;if(pfN<45)return;const mx=Math.min(devicePixelRatio||1,Q.dpr);
if(pfE>22&&DPR>1){DPRC=Math.max(1,DPR-.25);size();pfN=0;pfUp=0;if(pfR)pfS++;pfR=0}else if(pfE<17.5&&DPR<mx&&pfS<2){if(++pfUp>600){DPRC=Math.min(mx,DPR+.25);size();pfN=0;pfUp=0;pfR=1}}else{pfUp=0;if(pfN>300)pfR=0}}
/* Bildrate nach Qualitätsstufe: Bewegt sich etwas (Eingabe, Kamerafahrt, Zeitraffer, Sternschnuppen), zeichnet die Karte
   mit Q.fps, in Ruhe nur mit Q.idleFps. „Bewegt“ heißt: Die Kamera hat sich seit dem letzten Bild verändert (sceneSig),
   damit jede weiche Überblendung von selbst als Bewegung zählt. Auf der Stufe „Hoch“ zeichnet sie wie bisher jedes Bild. */
let lastInput=0,sceneSigPrev="",sceneMoving=true,pacedPrev=false;
for(const type of ["pointerdown","pointermove","wheel","keydown"])addEventListener(type,()=>{lastInput=performance.now()},{capture:true,passive:true});
function sceneSig(){
 const r=v=>Math.round(v*1e3);
 return [st.az,st.alt,st.fov,KT,ORBY,ROT,sysZ,sysOff[0],sysOff[1],CX,CY,compactMix,focus?.mul??0,focus?.yaw??0,focus?.pitch??0,sunTurn.yaw,sunTurn.pitch,zoomEdge.visual,W,H,
  gv.x,gv.y,gv.z,szCur,CV.yaw,CV.pitch,CV.zoom,mv.yaw,mv.pitch,mv.zoom].map(r).join(",")+(st.sel?.name||"")+(focus?.i??"")+(cvEl.hidden?0:1)+(galEl.hidden?0:1)+(szEl.hidden?0:1)+(mapEl.hidden?0:1);
}
function sceneBusy(now){
 return sceneMoving||now-lastInput<1200||ptr.size>0||!!(diveSt||ascSt||solarArrival||focus?.flight)||(!st.live&&st.speed!==0)||SKY_METEORS.length>0;
}
function loop(now){advanceClock();
if(Q.idleFps<60&&$("lab").hidden&&!(BH3.full||!MODEL.hidden||QSIM.on)&&!document.hidden){const busy=sceneBusy(now),want=1000/(busy?Q.fps:Q.idleFps);if(now-last0<want-3){requestAnimationFrame(loop);return}pacedPrev=!busy||Q.fps<60}
const dtm=Math.min(100,Math.max(0,now-last));last=now;if(!$("lab").hidden){last0=now;labFrame(now,dtm);requestAnimationFrame(loop);return}if(BH3.full||!MODEL.hidden||QSIM.on||JR.cover){last0=now;requestAnimationFrame(loop);return}SYSV.on=false;if(!pacedPrev)perfTune(now-last0);FDT=Math.min(100,Math.max(1,now-last0));last0=now;SUN.v=astSunJ2000(st.simT);updateSkyBodies();
if(camFlight)camFlightStep(now);else{
if(st.goto&&!(st.sel&&st.track)){let d=((st.goto[0]-st.az+540)%360)-180;st.az=(st.az+d*ek(.1)+360)%360;st.alt+=(st.goto[1]-st.alt)*ek(.1);if(Math.abs(d)<.3&&Math.abs(st.goto[1]-st.alt)<.3)st.goto=null}
evFollowStep();if(st.sel&&st.track){setup();const[a,z]=altaz(st.sel.v);let d=((z-st.az+540)%360)-180;st.az=(st.az+d*ek(.12)+360)%360;st.alt+=(Math.max(-85,Math.min(89.5,a))-st.alt)*ek(.12)}
st.fov+=(st.tfov-st.fov)*ek(.07)}if(orbitTarget!==null){KT+=(orbitTarget-KT)*ek(.13);if(Math.abs(orbitTarget-KT)<.002){KT=orbitTarget;orbitTarget=null}}if(rollTarget!==null){const d=turnDelta(rollTarget-ROT);ROT+=d*ek(.13);if(Math.abs(d)<.002){ROT=rollTarget;rollTarget=null}}const solar=st.sel===SUN&&sysMode()&&st.fov<12;const earthFlight=solar&&focus?.flight?.earth?focus.flight:null;
if(earthFlight)compactMix=REDUCED.matches?0:earthFlight.mix*(1-sceneEase((earthFlight.age-450)/670));
else compactMix+=((solar&&orbitCompact&&(!focus||focus.sun)&&!orbitInner?1:0)-compactMix)*ek(.13);if(compactMix<.001)compactMix=0;if(compactMix>.999)compactMix=1;document.body.classList.toggle("solar",solar);$("orbitControls").hidden=!solar||!!focus;syncSolarUI(solar);
if(!REDUCED.matches&&!ptr.size&&Math.abs(vel[0])+Math.abs(vel[1])>.01){pan(vel[0]*dtm,vel[1]*dtm);const fr=Math.exp(-dtm/135);vel=[vel[0]*fr,vel[1]*fr]}
if(!cvEl.hidden)drawCon(dtm);else if(!galEl.hidden)drawGal(dtm);else if(!szEl.hidden){if(szMode=="cmp")drawCmp();else drawSize(now/1000)}else if(mapEl.hidden){frame();const fallback=$("skyFallback");if(!fallback.hidden)fallback.hidden=true;if(window.skyReady){if(introWanted())introStart();window.skyReady()}sceneFlight(FDT);}else drawMap(dtm);
if(now-tick>500){tick=now;const d=new Date(st.simT);syncTimeDock(d);locl.textContent=locName;$("viewStatus").textContent=sysMode()&&!camFlight?(st.sel.t==="bh"?"Systemansicht · Schwarzes Loch vergrößert":orbitInspection&&!focus?"Bahnneigungen · Seitenansicht der Ekliptik":"Systemansicht · Maßstab der Bahnen"):"Azimut "+nf(st.az)+"° · Höhe "+nf(st.alt)+"° · "+nf(st.fov)+"° Blickfeld · "+(st.real?"Beobachtung":"Atlas");if(!$("p-time").hidden)setTT(st.simT-Date.now());else if(!$("p-loc").hidden)drawDN();setup();nowLine()}
{const sig=sceneSig();sceneMoving=sig!==sceneSigPrev;sceneSigPrev=sig}
requestAnimationFrame(loop)}
requestAnimationFrame(loop);
SUN.v=astSunJ2000(st.simT);st.az=180;st.alt=35;setup();
// „Kompakte Abstände“ ist eine Einstellung unter Ansicht → Sonnensystem und bleibt beim Wiederkommen erhalten;
// „Innere Planeten“ ist eine Kamera-Voreinstellung und wird wie bisher bei jeder Auswahl zurückgesetzt.
function openSolar(flyIn=false){
 select(SUN);info.hidden=true;st.fov=st.tfov=2.2;orbitInner=false;compactMix=orbitCompact?1:0;
 solarArrival=flyIn&&!REDUCED.matches?{age:0,duration:1540,from:.30}:null;
 sysZ=solarArrival?.from??1;sysZt=1;sysOff=sysOffT=[0,0];orbitTarget=null;syncOrbit();
}
function orbitPressed(el,on){if(!el)return;el.classList.toggle("on",on);el.setAttribute("aria-pressed",String(on))}
// Die Schalter stehen in Ansicht → Sonnensystem, „Innere Planeten“ in der Kamera-Leiste; alle zeigen ihren Zustand.
function syncOrbit(){
 const inner=$("orbitInner");
 orbitPressed($("orbitRotate"),orbitDrag);orbitPressed($("orbitTilt"),!!orbitInspection);orbitPressed($("orbitScale"),orbitCompact&&!orbitInner);orbitPressed(inner,orbitInner);
 inner.querySelector("span").textContent=orbitInner?"Alle Planeten":"Innere Planeten";
 inner.title=orbitInner?"Wieder alle Planeten zeigen":"Merkur bis Mars maßstäblich heranholen";
 $("orbitHint").textContent=(orbitDrag?"Ziehen: rundum drehen und kippen":"Ziehen: verschieben (Umschalt + Ziehen dreht)")+" · Zwei Finger: zoomen und verschieben · "+(orbitInspection?"Seitenansicht: Ekliptik und reale Neigungen":"Reale Bahnneigungen")+" · Körper vergrößert";
}
/* Qualitätsstufe zur Laufzeit wechseln (Einstellungen & Hilfe). Wirkt sofort; die Zwischenspeicher der Planeten werden neu gefüllt. */
function setQuality(id){
 if(!Object.hasOwn(Q_LEVELS,id)||id===Q.id)return;
 Object.assign(Q,Q_LEVELS[id]);try{localStorage.setItem("sky-quality",id)}catch(e){}
 DPRC=9;pfS=0;size();GLP.cache={};GLP.flightCache={};sysBgKey="";planetCache.clear();sceneSigPrev="";
 if(Q.preload)Object.keys(TEXF).forEach((n,i)=>setTimeout(()=>loadTex(n),i*90));
 syncQuality();
}
const QUALITY_HELP={spar:"Für einfache Handys: ruhigeres Zeichnen, einfachere Planeten, weniger Hintergrundpunkte.",mittel:"Für die meisten Geräte: alle Sterne, Planeten in 3D, hochaufgelöste Oberflächen in der Nahansicht.",hoch:"Volle Auflösung und alle Effekte, Oberflächen vorab geladen."};
function syncQuality(){
 for(const b of $("qualitySeg").children){const on=b.dataset.q===Q.id;b.classList.toggle("on",on);b.setAttribute("aria-checked",String(on))}
 $("qualityHelp").textContent=QUALITY_HELP[Q.id];
}
$("qualitySeg").onclick=e=>{const b=e.target.closest("[data-q]");if(b)setQuality(b.dataset.q)};
syncQuality();
$("orbitRotate").onclick=()=>{orbitDrag=!orbitDrag;syncOrbit()};$("orbitTilt").onclick=()=>{
 if(orbitInspection){leaveOrbitInspection(true);return}
 camClear(false);
 orbitInspection={pitch:orbitTarget??KT,roll:ROT};
 ROT=0;orbitTarget=0;rollTarget=null;
 syncOrbit();
};
function leaveOrbitInspection(restore){
 if(!orbitInspection)return;
 const before=orbitInspection;orbitInspection=null;
 if(restore){ROT=before.roll;orbitTarget=before.pitch}
 syncOrbit();
}
// Draufsicht (und zurück) stellt ein auf dem Kopf stehendes Bild wieder aufrecht.
$("orbitTop").onclick=()=>{leaveOrbitInspection(false);orbitTarget=KT>.9?.32:1;if(Math.cos(ROT)<0)rollTarget=turnDelta(ROT+Math.PI)};$("orbitInner").onclick=()=>{solarArrival=null;orbitInner=!orbitInner;sysZt=orbitInner?18:1;sysOffT=[0,0];syncOrbit()};$("orbitScale").onclick=()=>{if(orbitInner){orbitInner=false;sysZt=1;orbitCompact=true}else orbitCompact=!orbitCompact;solarArrival=null;syncOrbit()};$("orbitData").onclick=()=>{if(info.hidden){showInfo(SUN);info.classList.remove("min")}else info.hidden=true};openSolar(true);

const uiRail=$("sysbar"),uiRow=$("sysRow"),uiZoom=$("zoomCtl");
const uiDayFormat=new Intl.DateTimeFormat("de-DE",{day:"numeric",month:"short",year:"numeric"}),uiClockFormat=new Intl.DateTimeFormat("de-DE",{hour:"2-digit",minute:"2-digit"});
let uiSolarMode=null,uiFocusIndex=null,uiInfoOpen=null,uiRailHeight=-1,uiTopView=null,uiInner=null,uiTimeKey="";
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
// Im Sonnensystem erscheint über der Zeitleiste die Reihe der Himmelskörper
function syncSolarUI(solar){
 if(solar!==uiSolarMode){
  uiSolarMode=solar;
  uiRail.hidden=!solar;
  $("home").setAttribute("aria-pressed",String(solar));
  $("skyBack").setAttribute("aria-pressed",String(!solar));
  if(solar)requestAnimationFrame(uiRailArrows);
 }
 if(!solar){if(uiInfoOpen){uiInfoOpen=false;document.body.classList.remove("ui-info-open");orbitPressed($("orbitData"),false)}if(uiRailHeight!==0){uiRailHeight=0;document.documentElement.style.setProperty("--solar-ui-h","0px")}return}
 const index=focus?.i??-1,showInfo=!info.hidden;
 if(uiInfoOpen!==showInfo){uiInfoOpen=showInfo;document.body.classList.toggle("ui-info-open",showInfo);orbitPressed($("orbitData"),showInfo)}
 const topView=(orbitTarget??KT)>.9;if(uiTopView!==topView){uiTopView=topView;orbitPressed($("orbitTop"),topView)}
 if(uiInner!==orbitInner){uiInner=orbitInner;syncOrbit()}
 if(uiFocusIndex!==index){uiFocusIndex=index;for(const b of uiRow.children)b.setAttribute("aria-pressed",String(+b.dataset.body===index))}
 if(uiRailHeight!==uiRail.offsetHeight){uiRailHeight=uiRail.offsetHeight;document.documentElement.style.setProperty("--solar-ui-h",uiRailHeight+8+"px")}
}
// Zeitleiste unten: Datum, Uhrzeit, Tempo und Wiedergabe, in jeder Szene gleich
function syncTimeDock(d){
 d=d||new Date(st.simT);
 const today=new Date().toDateString()===d.toDateString(),day=today?"Heute":uiDayFormat.format(d),time=uiClockFormat.format(d),playing=!st.live&&st.speed!==0,speed=st.live?"Live":formatSimSpeed(st.speed),key=day+time+speed;
 if(key===uiTimeKey)return;uiTimeKey=key;
 clock.innerHTML=`<span class="tDay">${esc(day)},</span> <span class="tClock">${esc(time)}</span>`;
 $("tSpeed").innerHTML=(st.live?'<i class="live" aria-hidden="true"></i>':"")+esc(speed);
 $("tNow").hidden=st.live;
 const label=playing?"Zeitraffer anhalten":"Zeitraffer starten";
 $("tPlay").setAttribute("aria-label",label);$("tPlay").title=label+" (Leertaste)";
 $("tPlay").querySelector("use").setAttribute("href",playing?"#i-pause":"#i-playb");$("tPlay").classList.toggle("on",playing);
 $("tBack").disabled=!st.live&&st.speed<=SIM_STEPS[0];
 $("tFwd").disabled=!st.live&&st.speed>=SIM_STEPS[SIM_STEPS.length-1];
 $("timeBtn").setAttribute("aria-label",`Zeit einstellen. Angezeigt: ${day}, ${time} Uhr, ${speed}`);
}
function uiSetSpeed(speed,live=false){
 setSim(live?Date.now():st.simT,speed,live);
 syncSpeeds();syncDt();setTT(st.simT-Date.now());uiTimeKey="";syncTimeDock();
}
// Start: am Himmel 10 Minuten pro Sekunde, im Sonnensystem ein Tag pro Sekunde
$("tPlay").onclick=()=>uiSetSpeed(st.live||st.speed===0?(uiSolarMode?86400:600):0);
$("tBack").onclick=()=>{const cur=st.live?1:st.speed,v=[...SIM_STEPS].reverse().find(x=>x<cur);if(v!=null)uiSetSpeed(v)};
$("tFwd").onclick=()=>{const cur=st.live?1:st.speed,v=SIM_STEPS.find(x=>x>cur);if(v!=null)uiSetSpeed(v)};
// „Jetzt“ beendet auch ein geöffnetes Ereignis (samt geliehenem Beobachtungsort)
$("tNow").onclick=$("liveBtn").onclick=()=>{uiSetSpeed(1,true);if(evActive)evHideCard()};
addEventListener("resize",uiRailArrows);
syncTimeDock();
