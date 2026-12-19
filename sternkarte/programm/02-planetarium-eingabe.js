function sourceHint(label,href){return `<p class="hint"><a href="${esc(href)}">${esc(label)}</a></p>`}
function objectSourceHint(o){
 if(o.t==="bh"&&BH_MEASUREMENTS[o.name]){
  const m=BH_MEASUREMENTS[o.name];
  return sourceHint("Masse: "+m.mass.text,m.mass.url)+sourceHint("Entfernung: "+m.distance.text,m.distance.url)+sourceHint("Weitere Quellen und Modellgrenzen","./quellen.html#schwarze-loecher");
 }
 if(o.t==="qso"&&QSO_PHOTOMETRY[o.name]){
  const refs=QSO_PHOTOMETRY[o.name].map(m=>sourceHint("Helligkeit: "+m.band,m.url)).join("");
  return refs+sourceHint("Weitere Quasar-Quellen","./quellen.html#quasare");
 }
 const section=o.t==="bh"?"schwarze-loecher":o.t==="qso"?"quasare":"sonnensystem";
 const label=o.t==="star" && o.rad!=null&&!o.facts?.verifiedRadius?"Quellen und offene Einzelwerte":"Daten- und Modellquellen";
 return sourceHint(label,"./quellen.html#"+section);
}
function bodySourceHint(S,b){
 if(b[6]==="p"&&EXOPLANET_QUELLEN[b[0]])return sourceHint("Einzelquellen zu Bahn, Radius und Masse","./quellen.html#"+exoAnchor(b[0]));
 if(b[6]==="c")return sourceHint("Kandidatenstatus und offene Belege","./quellen.html#offen");
 return sourceHint("Daten- und Modellquellen","./quellen.html#sonnensystem");
}
function exoOrbitLabel(S,b,k,display){
 if(b[6]==="c"&&S!==SYS.Sonne)return "Modellwert: "+display;
 if(S===SYS.Sonne||b[6]!=="p")return display;
 return exoField(b,k)?display:"Im Archiv nicht angegeben";
}
function showInfo(o){const wasOpen=!info.hidden;info.dataset.objectKind=o.t;let kind,sub,dl=[],txt="",cmp="";const c=col(o);
if(o.t==="skybody"){const moon=o.name==="Mond";kind=moon?"Mond · am Himmel":"Planet · am Himmel";sub=moon?"Vom Beobachtungsort aus":"Geozentrische Näherung";dl=[[moon?"Entfernung":"Entfernung zur Erde",fkm(o.au*AU_KM)],["Beleuchteter Anteil",nf(o.phase*100)+" %"]];txt=moon?"Mondort nach der Mondtheorie ELP-2000/82 (gekürzt nach J. Meeus) mit Parallaxe für deinen Ort – genau auf wenige Bogensekunden. Hineinzoomen zeigt Phase und echte Größe; Finsternisse erscheinen am Himmel.":"Position aus den Bahnelementen des JPL (gültig 1800–2050), auf Bogenminuten genau. Weit herausgezoomt sind die Planetensymbole vergrößert; vor der Sonne erscheinen Merkur und Venus als dunkle Scheibe.";}
else if(o.t=="star"&&o.rad==null){kind="Fixstern";sub=o.con?"Sternbild "+o.con:"";dl=[...(o.dist?[["Entfernung",fly(o.dist)],["Licht unterwegs",nf(o.dist,o.dist<10?1:0)+" Jahre"]]:[["Entfernung","nicht genau bekannt"]]),["Spektraltyp",o.sp],["Helligkeit",nf(o.mag,2)+" mag"],...(o.alias&&o.alias.length?[["Bezeichnung",o.alias.join(", ")]]:[])];txt="Ein Stern aus dem HYG-Sternkatalog. Seine Größe ist hier nicht hinterlegt."}
else if(o.t=="star"){kind="Fixstern";sub="Sternbild "+o.con;const km=o.rad*696000;
const oblate=o.facts?.radEq&&o.facts?.radPol;
const radiusLabel=o.facts?.radiusModel?"Radius (Modellschätzung)":o.facts?.verifiedRadius?"Radius":"Radius (Einzelbeleg offen)";
dl=[["Entfernung",(o.facts?.distApprox?"ca. ":"")+fly(o.dist)],["Licht unterwegs",nf(o.dist,o.dist<10?1:0)+" Jahre"],...(oblate?[
 ["Äquatorradius",nf(o.facts.radEq,3)+" × Sonnenradius"],["Polradius",nf(o.facts.radPol,3)+" × Sonnenradius"],
 [o.facts?.equivalentRadius?"Gleichvolumiger Vergleichsradius":"Mittlerer Radius",nf(o.rad,3)+" × Sonnenradius"]
]:[[radiusLabel,nf(o.rad,o.facts?.radiusDecimals??(o.rad<10?2:0))+" × Sonne"],["Aus Radius berechneter Durchmesser",fkm(km*2)]]),["Spektraltyp",o.sp],["Helligkeit",nf(o.mag,2)+" mag"]];
const orb=[["Merkurbahn",83],["Venusbahn",155],["Erdbahn",215],["Marsbahn",328],["Jupiterbahn",1118]].filter(x=>o.rad>=x[1]).pop();
txt=oblate?"Der Stern rotiert schnell. Dadurch ist er am Äquator breiter und an den Polen abgeflacht.":orb?`An die Stelle der Sonne gesetzt, würde ${o.name} über die ${orb[0]} hinausreichen.`:o.rad>=1?`In ${o.name} hätten rund ${nf(o.rad**3)} Sonnen Platz.`:`${o.name} ist kleiner als die Sonne: ihr Durchmesser beträgt ${nf(o.rad*100)} % des Sonnendurchmessers.`;
if(o.facts?.radiusNote)txt+=" "+o.facts.radiusNote;
cmp=bars([["Sonne",1],[o.name,o.rad,c]])}
else if(o.t=="bh"){kind=o.mass>1e5?"Supermassereiches Schwarzes Loch":"Stellares Schwarzes Loch";sub=o.where;const d=2*RS_KM*o.mass;
dl=[["Entfernung",fly(o.dist)],["Masse",fmass(o.mass)],["Ereignishorizont-Ø (ohne Rotation)",fkm(d)],["Schwarzschildradius",fkm(d/2)]];
const ref=[["Berlin",40],["die Erde",12742],["die Sonne",1.39e6],["die Erdbahn",2*AU_KM],["die Neptunbahn",60*AU_KM]].filter(x=>d>=x[1]).pop();
txt=o.note+" "+(ref?`Sein Ereignishorizont ist größer als ${ref[0]}.`:"Sein Ereignishorizont würde in eine Kleinstadt passen.");
cmp=bars([["Erde",12742],["Sonne",1.39e6],[o.name,d,c]])}
else if(o.t=="qso"){kind=["Markarian 421","3C 279","OJ 287"].includes(o.name)?"Blazar (aktiver Galaxienkern)":"Quasar";sub="Rotverschiebung z = "+nf(o.z,3);const d=2*RS_KM*o.mass;
dl=[["Lichtlaufdistanz",fly(o.lt)],["Heutige Entfernung",fly(o.dist)],["Licht ausgesandt vor",nf(o.lt/1e9,2)+" Mrd. Jahren"],...(o.mass?[["Zentrales Schwarzes Loch",fmass(o.mass)],...(o.msrc?[["Wie die Masse bestimmt wurde",o.msrc]]:[]),["Ereignishorizont-Ø (ohne Rotation)",fkm(d)]]:[["Zentrales Schwarzes Loch","Masse hier nicht hinterlegt"]]),...((QSO_PHOTOMETRY[o.name]||[]).map(m=>["Helligkeit · "+m.band,nf(m.value,3)+(m.error!=null?" ± "+nf(m.error,3):"")+" mag"]))];
txt=o.note+` Das Licht, das heute ankommt, startete, als das Universum ${nf((13.8e9-o.lt)/1e9,2)} Mrd. Jahre alt war.`;
cmp=o.mass?bars([["Sonnensystem",60*AU_KM],[o.name,d,c]]):""}
else{kind="Stern";sub="Unser Heimatstern";dl=[["Entfernung","8,3 Lichtminuten"],["In km","149,6 Mio. km"],["Radius","696.000 km"],["Spektraltyp","G2V"],["Helligkeit","−26,7 mag"]];txt="Unser nächster Stern. Andere Sterne sind tagsüber in der Regel nicht mit bloßem Auge sichtbar; die Atlasansicht zeigt sie dennoch."}
info.innerHTML=`<button class="x" id="ix" aria-label="Schließen">×</button><button type="button" class="chip infoMore" id="infoMore" aria-expanded="false"><span>Details</span><svg class="ic" aria-hidden="true"><use href="#i-down"/></svg></button><div class="head" id="ih"><button type="button" class="tog" id="infoToggle" aria-label="Details ein- oder ausklappen" aria-expanded="false"></button><div class="kind" style="color:${c}">${esc(kind)}</div><h2>${esc(o.name)}</h2><div class="sub">${esc(sub+(dl[0]?" · "+dl[0][1]:""))}</div>${o.t==="bh"?'<div class="bhPosition" id="bhPosition"></div>':""}${o.t==="bh"||o.t==="qso"?`<button class="b3btn" id="b3b">${o.t==="qso"?"Quasar-Modell":"◉ 3D-Ansicht"}</button>${o.t==="qso"?'<button class="b3btn" id="qsimB" title="Wie ein Quasar entsteht, live gerechnet">Simulation</button><button type="button" class="b3btn" id="q3dB" title="Wie ein Quasar entsteht, in 6 Phasen erklärt">Erklärungsmodell</button>':""}`:isStellarDetail(o)?'<button type="button" class="b3btn" id="stellarDetailButton">Stern im Detail</button>':o.t==="sun"?'<button type="button" class="b3btn" id="sun3dB" title="Die Sonne in 3D: Oberfläche, Sonnenflecken, Eruptionen und Aufbau">Erklärungsmodell</button>':""}</div><div class="sd" id="sd"></div><div id="infoPrimary" class="factCols"><dl>${dl.map(r=>`<dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd>`).join("")}<dt>Jetzt am Himmel</dt><dd id="now"></dd></dl><div class="factText"><p>${esc(txt)}</p>${o.facts?.source?`<p class="hint">Quelle: <a href="${esc(o.facts.source)}" target="_blank" rel="noopener noreferrer">${esc(o.facts.sourceName)}</a></p>`:""}${o.facts?.extraSource?sourceHint(o.facts.extraSourceName,o.facts.extraSource):""}${objectSourceHint(o)}${cmp}</div></div>${o.t==="skybody"?'<button class="chip" id="bodyOrbit" style="margin-top:14px">Im Sonnensystem ansehen</button>':sysHtml(o)}`;
if(o.t==="skybody"){const vals=info.querySelectorAll("dl dd");vals[0].id="skyDist";vals[1].id="skyPhase";document.getElementById("bodyOrbit").onclick=()=>{select(SUN);selBody(o.i)}}delete info.dataset.h2;delete info.dataset.kd;info.dataset.sub=sub+(dl[0]?" · "+dl[0][1]:"");info.hidden=false;info.classList.add("min");info.scrollTop=0;infoSwap(wasOpen);document.getElementById("ix").onclick=()=>{info.hidden=true};{const b=document.getElementById("b3b");if(b){b.onclick=()=>bh3Open(o)}const qs=document.getElementById("qsimB");if(qs)qs.onclick=()=>openQsim(false,o);const star=document.getElementById("stellarDetailButton");if(star)star.onclick=()=>stellarDetailOpen(o);const q3=document.getElementById("q3dB");if(q3)q3.onclick=()=>openModel3d("quasar");const s3=document.getElementById("sun3dB");if(s3)s3.onclick=()=>openModel3d("sonne")}nowLine()}
// Neuer Inhalt in einer schon offenen Karte gleitet herein (CSS #info.swap); beim ersten Öffnen übernimmt das Einblenden der Karte.
function infoSwap(wasOpen){info.classList.remove("swap");if(!wasOpen||REDUCED.matches)return;void info.offsetWidth;info.classList.add("swap")}
// Auf- und Zuklappen ändert die Höhe weich (FLIP: Höhe vorher und nachher messen, dazwischen animieren)
// Knopf „Details“/„Weniger“ und der Griff zeigen denselben Zustand
function syncInfoMore(){const min=info.classList.contains("min"),b=document.getElementById("infoMore");document.getElementById("infoToggle")?.setAttribute("aria-expanded",String(!min));
 if(b){b.setAttribute("aria-expanded",String(!min));b.firstChild.textContent=min?"Details":"Weniger";b.title=min?"Alle Angaben zeigen (oder die Karte hochziehen)":"Karte verkleinern (oder herunterziehen)"}}
function compactInfo(min){
 const was=info.classList.contains("min"),h0=info.hidden?0:info.offsetHeight;
 info.classList.toggle("min",min);syncInfoMore();
 if(was===min||!h0||REDUCED.matches||!info.animate)return;
 const h1=info.offsetHeight;if(Math.abs(h1-h0)<4)return;
 info.animate([{height:h0+"px",overflow:"hidden"},{height:h1+"px",overflow:"hidden"}],{duration:380,easing:"cubic-bezier(.16,1,.3,1)"});
}
/* Karte als Blatt (Handy): Am Kopf gezogen wächst oder schrumpft sie mit dem Finger zwischen kompakt und ganz offen;
   beim Loslassen rastet sie je nach Weg und Wischtempo ein. Kompakt weit nach unten gezogen schließt sie.
   Kurzes Antippen von Kopf oder Griff klappt um; dazu der Knopf „Details“/„Weniger“. */
let infoPress=null;
const infoSheet=()=>matchMedia("(max-width:820px)").matches;
// Höhe im anderen Zustand messen (kurz umschalten, ohne dass ein Bild dazwischen gezeichnet wird)
function infoHeightOf(min){const was=info.classList.contains("min");info.classList.toggle("min",min);const h=info.offsetHeight;info.classList.toggle("min",was);return h}
info.addEventListener("pointerdown",e=>{infoPress=null;if(e.isPrimary&&e.button===0&&e.target.closest("#ih")&&!e.target.closest("button:not(#infoToggle)")){infoPress={id:e.pointerId,x:e.clientX,y:e.clientY,drag:false,t:performance.now(),v:0,ly:e.clientY,lt:performance.now()};if(infoSheet())try{info.setPointerCapture(e.pointerId)}catch(_){}}});
info.addEventListener("pointermove",e=>{
 const a=infoPress;if(!a||a.id!==e.pointerId||!infoSheet())return;
 const dy=e.clientY-a.y,now=performance.now();if(now>a.lt){a.v=a.v*.6+((e.clientY-a.ly)/(now-a.lt))*.4;a.ly=e.clientY;a.lt=now}
 if(!a.drag){if(Math.abs(dy)<6||Math.abs(e.clientX-a.x)>Math.abs(dy))return;
  a.drag=true;a.min=info.classList.contains("min");a.hMin=a.min?info.offsetHeight:infoHeightOf(true);a.hFull=a.min?infoHeightOf(false):info.offsetHeight;
  info.classList.add("dragging");info.classList.remove("min");info.style.overflow="hidden";info.scrollTop=0}
 // nach oben wächst die Karte (über „ganz offen“ hinaus nur gedämpft), nach unten schrumpft sie bis kompakt und rutscht dann weg
 let h=(a.min?a.hMin:a.hFull)-dy;if(h>a.hFull)h=a.hFull+(h-a.hFull)*.25;
 if(h<a.hMin){info.style.height=a.hMin+"px";info.style.translate="0 "+(a.hMin-h).toFixed(1)+"px"}else{info.style.height=h.toFixed(1)+"px";info.style.translate=""}
});
function infoRelease(e,cancel){
 const a=infoPress;infoPress=null;if(!a||a.id!==e.pointerId)return;
 const dy=e.clientY-a.y;
 if(!a.drag){info.classList.remove("dragging");if(!cancel&&infoSheet()&&Math.abs(dy)<8&&Math.abs(e.clientX-a.x)<14)compactInfo(!info.classList.contains("min"));return}
 const h=info.offsetHeight,down=a.min?dy:dy-(a.hFull-a.hMin);
 // weit über „kompakt“ hinaus nach unten: schließen
 if(!cancel&&down>110&&h<=a.hMin+1){info.classList.remove("dragging");info.classList.add("min");syncInfoMore();info.style.height="";info.style.overflow="";info.style.translate="0 "+(down+30)+"px";info.hidden=true;setTimeout(()=>{if(info.hidden)info.style.translate=""},320);return}
 // Einrasten: Wischtempo zählt mehr als der Weg (aber nicht, wenn der Finger vor dem Loslassen stillstand)
 const v=performance.now()-a.lt>120?0:a.v,frac=(h-a.hMin)/Math.max(1,a.hFull-a.hMin),open=cancel?!a.min:v<-.4?true:v>.4?false:frac>.5;
 const to=open?a.hFull:a.hMin;info.classList.remove("dragging");info.style.translate="";
 const done=()=>{info.style.height="";info.style.overflow="";info.classList.toggle("min",!open);syncInfoMore()};
 if(REDUCED.matches||!info.animate||Math.abs(to-h)<2){done();return}
 info.style.height=to+"px";
 info.animate([{height:h+"px"},{height:to+"px"}],{duration:Math.min(320,160+Math.abs(to-h)*.6),easing:"cubic-bezier(.2,.8,.2,1)"}).onfinish=done;
}
info.addEventListener("pointerup",e=>infoRelease(e,false));
info.addEventListener("pointercancel",e=>infoRelease(e,true));
// Knopf „Details“; der Griff per Tastatur (Antippen und Ziehen erledigt pointerup)
info.addEventListener("click",e=>{if(e.target.closest("#infoMore")||e.target.closest("#infoToggle")&&e.detail===0)compactInfo(!info.classList.contains("min"))});
// Höhe der Objektkarte als CSS-Variable: Auf schmalen Bildschirmen schweben die Zoom-Knöpfe über dem Blatt statt auf dem Text.
if(typeof ResizeObserver!=="undefined")new ResizeObserver(()=>document.documentElement.style.setProperty("--info-h",info.offsetHeight+"px")).observe(info);
function nowLine(){const n=document.getElementById("now");if(!n||!st.sel)return;if(st.sel.t==="skybody"){const o=st.sel,d=document.getElementById("skyDist"),p=document.getElementById("skyPhase");if(d)d.textContent=fkm(o.au*AU_KM);if(p)p.textContent=nf(o.phase*100)+" %";const sb=info.querySelector(".sub");if(sb)sb.textContent=(o.name==="Mond"?"Vom Beobachtungsort aus · ":"Geozentrische Näherung · ")+fkm(o.au*AU_KM)}const[a,z]=altaz(st.sel.v),bhPos=document.getElementById("bhPosition");if(bhPos){bhPos.textContent=a<0?"Unter dem Horizont · Atlasmarkierung":"";bhPos.hidden=a>=0}n.textContent=`${a>=0?"über":"unter"} dem Horizont · Höhe ${nf(a,1)}°, Azimut ${nf(z)}°`}
function select(o,showStar=true){const fromSky=!!camFlight||!(st.sel===SUN&&sysMode());camFlight=null;solarArrival=null;evFollow=null;if(o.t==="bh"||o.t==="qso"){if(st.real)setReal(false);syncLayer(o.t,true)}vel=[0,0];st.goto=null;KT=SOLAR_CAM0.KT;ROT=SOLAR_CAM0.ROT;ORBY=SOLAR_CAM0.ORBY;orbitTarget=null;rollTarget=null;orbitInner=false;if(orbitInspection){orbitInspection=null;syncOrbit()}sysZ=sysZt=1;sysOff=[0,0];sysOffT=[0,0];focus=null;sysSel=null;sysBack.hidden=true;st.sel=o;st.track=true;st.tfov=o.t=="skybody"?24:o.t=="star"&&o.rad>100?3:2.2;showInfo(o);closePanels();
 // Am Himmel angetippt oder gesucht: anfliegen (08-kamerafahrten.js); Schwarze Löcher und Quasare öffnen ihre 3D-Ansicht bei der Ankunft.
 // Ohne Anflug (Sonne, Ereignisse, Planetensysteme, reduzierte Bewegung) wie bisher sofort. Die 3D-Nahansicht eines Sterns öffnet der Knopf „Stern im Detail“.
 if(showStar&&o!==SUN&&fromSky&&!REDUCED.matches&&mainCameraActive()){camFlyFocus(o,st.tfov,o.t==="bh"||o.t==="qso"?()=>bh3Open(o):null);return}
 focusHide();if(o.t==="bh"||o.t==="qso")bh3Open(o)}
function deselect(){camFlight=null;focusHide();delete info.dataset.pending;solarArrival=null;evFollow=null;st.track=false;st.goto=null;vel=[0,0];st.sel=null;focus=null;sysSel=null;sysBack.hidden=true;sysZ=sysZt=1;sysOff=[0,0];sysOffT=[0,0];st.tfov=Math.max(60,st.tfov);info.hidden=true}


/* ---------- Planeten-Texturen (prozedural) ---------- */
const J2000=946728000000,simDays=()=>(st.simT-J2000)/864e5;
const SUN_EQUATOR_DAYS=25.4, VIEW_SUN_EPOCH=st.simT;
const solarSpin=()=>((st.simT-VIEW_SUN_EPOCH)/864e5/SUN_EQUATOR_DAYS%1)*2*Math.PI;
const textureSpin=nm=>nm==="Sonne"?-solarSpin():simDays()/(ROTP[nm]||1)*2*Math.PI;
const L0={Mond:218.32,Merkur:252.25,Venus:181.98,Erde:100.46,Mars:355.45,Jupiter:34.4,Saturn:49.94,Uranus:313.23,Neptun:304.88};
const ROTP={Mond:27.32,Merkur:58.65,Venus:-243,Erde:.9973,Mars:1.026,Jupiter:.4135,Saturn:.444,Uranus:-.718,Neptun:.671};
function h3(i,j,k,s){let n=Math.imul(i,374761393)+Math.imul(j,668265263)+Math.imul(k,1440662683)+Math.imul(s,2246822519);n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967296}
function n3(x,y,z,s){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),fx=x-X,fy=y-Y,fz=z-Z,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),w=fz*fz*(3-2*fz),L=(a,b,t)=>a+(b-a)*t;
return L(L(L(h3(X,Y,Z,s),h3(X+1,Y,Z,s),u),L(h3(X,Y+1,Z,s),h3(X+1,Y+1,Z,s),u),v),L(L(h3(X,Y,Z+1,s),h3(X+1,Y,Z+1,s),u),L(h3(X,Y+1,Z+1,s),h3(X+1,Y+1,Z+1,s),u),v),w)}
function fbm(x,y,z,s,o){let a=.5,f=1,t=0,n=0;for(let i=0;i<o;i++){t+=a*n3(x*f,y*f,z*f,s+i);n+=a;a*=.5;f*=2.03}return t/n}
const TW=384,TH=192,TEX={},PROC={},TEXL={};
const TEXF={Merkur:"merkur",Venus:"venus",Erde:"erde",Mars:"mars",Jupiter:"jupiter",Saturn:"saturn",Uranus:"uranus",Neptun:"neptun",Mond:"mond"};
function imgData(src,cb,fail){const im=new Image();im.onload=()=>{try{const c=document.createElement("canvas");c.width=im.width;c.height=im.height;const g=c.getContext("2d",{willReadFrequently:true});g.drawImage(im,0,0);cb(g.getImageData(0,0,c.width,c.height),c.width,c.height)}catch(e){fail&&fail()}};im.onerror=()=>fail&&fail();im.src=src}
function loadTex(nm){if(TEXL[nm]||!TEXF[nm])return;TEXL[nm]=1;imgData(INLINE.tex[TEXF[nm]+".jpg"],(id,w,h)=>{const s=id.data,d=new Uint8ClampedArray(w*h*3);for(let i=0,n=w*h;i<n;i++){d[i*3]=s[i*4];d[i*3+1]=s[i*4+1];d[i*3+2]=s[i*4+2]}const T={d,w,h,cld:null};
if(nm=="Erde")imgData(INLINE.tex["wolken.jpg"],(ci,cw,ch)=>{if(cw!==w||ch!==h)return;const a=new Uint8ClampedArray(w*h);for(let i=0;i<w*h;i++)a[i]=ci.data[i*4]*.9;T.cld=a});TEX[nm]=T})}
let RINGC=null;imgData(INLINE.tex["ring.png"],(id)=>{RINGC=id.data;RINGC.w=id.width});
// Auf „Hoch“ alle Karten vorab laden; sonst erst, wenn eine Ansicht sie braucht (loadTex wird dort aufgerufen).
if(Q.preload)setTimeout(()=>Object.keys(TEXF).forEach((n,i)=>setTimeout(()=>loadTex(n),i*90)),2500);
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],cl01=v=>v<0?0:v>1?1:v;
function genTex(nm){const d=new Uint8ClampedArray(TW*TH*3),cld=nm=="Erde"?new Uint8ClampedArray(TW*TH):null;let cr=null;
if(nm=="Merkur"||nm=="Mars"||nm=="Mond"){const R=seeded(nm=="Mars"?9:5);cr=[];for(let i=0;i<(nm=="Mars"?45:140);i++){const z=R()*2-1,a=R()*7,q=Math.sqrt(1-z*z);cr.push([q*Math.cos(a),q*Math.sin(a),z,.02+R()**3*.16])}}
for(let v=0;v<TH;v++){const lat=(.5-(v+.5)/TH)*Math.PI,cla=Math.cos(lat),sla=Math.sin(lat),al=Math.abs(lat)/D;
for(let u=0;u<TW;u++){const lon=(u+.5)/TW*2*Math.PI-Math.PI,x=cla*Math.cos(lon),y=cla*Math.sin(lon),z=sla;let c;
if(nm=="Erde"){const n=fbm(x*1.7+3,y*1.7,z*1.7,1,6),e=n-.555;
if(e<0)c=mix([8,30,90],[30,95,170],cl01((n/.555)**6));else{const dry=cl01(1-Math.abs(al-24)/14)*cl01((fbm(x*3,y*3,z*3,4,3)-.35)*3);c=mix([46,105,48],[176,152,98],dry);if(e>.1)c=mix(c,[115,105,92],cl01((e-.1)*8))}
if(al>70||(e>.18&&al>45))c=[236,242,248];
cld[v*TW+u]=255*cl01((fbm(x*2.6,y*2.6,z*4,7,5)-.5)*3.2)*.85}
else if(nm=="Mars"){const n=fbm(x*2,y*2,z*2,3,6);c=mix([150,60,30],[215,120,70],n);if(fbm(x*1.1,y*1.1,z*1.1,5,4)>.56)c=mix(c,[90,40,25],.55);if(al>78)c=[240,236,230]}
else if(nm=="Merkur"||nm=="Mond"){const n=fbm(x*3,y*3,z*3,2,6);c=mix([95,92,88],[175,170,162],n)}
else if(nm=="Venus"){const q=fbm(x*1.5,y*1.5,z*1.5,6,5),b=Math.sin(lat*7+q*5);c=mix([205,165,105],[238,210,155],b*.5+.5)}
else if(nm=="Jupiter"){const w=fbm(x*4,y*4,z*4,11,4),b=Math.sin(lat*19+w*2.4),k=Math.sin(lat*7+w);c=mix(mix([150,100,70],[238,224,195],b*.5+.5),[205,160,115],(k*.5+.5)*.45);
const gr=((lon-.6)/.3)**2+((lat+.39)/.12)**2;if(gr<1)c=mix(c,[190,85,55],cl01((1-gr)*2))}
else if(nm=="Saturn"){const w=fbm(x*3,y*3,z*3,13,4),b=Math.sin(lat*15+w*1.3);c=mix([196,170,122],[230,212,168],b*.5+.5)}
else if(nm=="Uranus"){c=mix([150,210,218],[175,228,232],Math.sin(lat*8+fbm(x*2,y*2,z*2,15,3))*.5+.5)}
else{const w=fbm(x*3,y*3,z*3,17,4);c=mix([45,80,200],[95,135,235],Math.sin(lat*10+w*2)*.5+.5);const ds=((lon+1)/.25)**2+((lat+.35)/.1)**2;if(ds<1)c=mix(c,[25,40,120],cl01((1-ds)*2));if(fbm(x*6,y*6,z*6,19,3)>.71)c=mix(c,[235,240,255],.5)}
if(cr){for(const k of cr){const dd=Math.acos(Math.max(-1,Math.min(1,x*k[0]+y*k[1]+z*k[2])));if(dd<k[3]*1.15){const f=dd/k[3];c=f<.85?mix(c,[c[0]*.7,c[1]*.7,c[2]*.7],.6*(1-f*.4)):mix(c,[Math.min(255,c[0]*1.3),Math.min(255,c[1]*1.3),Math.min(255,c[2]*1.3)],.7)}}}
const o=(v*TW+u)*3;d[o]=c[0];d[o+1]=c[1];d[o+2]=c[2]}}
return{d,cld,w:TW,h:TH}}
const oc=document.createElement("canvas"),ocx=oc.getContext("2d"),GEO={};
function geo(N){if(GEO[N])return GEO[N];const n=N*N,nx=new Float32Array(n),ny=new Float32Array(n),nz=new Float32Array(n),m=new Uint8Array(n);
for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,X=(i+.5)/N*2-1,Y=(j+.5)/N*2-1,r2=X*X+Y*Y;if(r2>1)continue;const Z=Math.sqrt(1-r2);m[k]=1;nx[k]=X;ny[k]=Y;nz[k]=Z}
return GEO[N]={nx,ny,nz,m,img:ocx.createImageData(N,N)}}
function subsolar(t){const v=sunPos(t),ra=Math.atan2(v[1],v[0])/D,dec=Math.asin(v[2])/D,g=(280.46061837+360.98564736629*(jd(t)-2451545))%360;return[dec,((ra-g)%360+540)%360-180]}
const LLC=new Map(),TXN=Q.id==="spar"?[16,24,32,48,64,96,128,160]:COARSE?[16,24,32,48,64,96,128,160,192,240]:[16,24,32,48,64,96,128,160,200,256,320,360];
// Längen/Breiten je Bildpunkt hängen nur von Auflösung und Neigung ab: einmal rechnen, dann wiederverwenden
function llGrid(N,tl){const key=N*4096+Math.round(tl*80);let L=LLC.get(key);if(L)return L;if(LLC.size>40)LLC.clear();
const G=geo(N),n=N*N,lu=new Float32Array(n),vf=new Float32Array(n),sla=new Float32Array(n),cla=new Float32Array(n),clo=new Float32Array(n),slo=new Float32Array(n),idx=[],ct=Math.cos(tl),stl=Math.sin(tl);
for(let k=0;k<n;k++){if(!G.m[k])continue;idx.push(k);const X=G.nx[k],Y=G.ny[k],Z=G.nz[k],lo=Math.atan2(X,Y*stl+Z*ct),la=Math.asin(Math.max(-1,Math.min(1,-Y*ct+Z*stl)));
lu[k]=lo/(2*Math.PI)+64;vf[k]=Math.min(.99999,Math.max(0,.5-la/Math.PI));sla[k]=Math.sin(la);cla[k]=Math.cos(la);clo[k]=Math.cos(lo);slo[k]=Math.sin(lo)}
L={lu,vf,sla,cla,clo,slo,idx:Int32Array.from(idx)};LLC.set(key,L);return L}
// Erde in echter Lage: Achse 23,4° geneigt, Drehung nach Sternzeit, Tag/Nacht nach dem Sonnenstand jetzt
function earthGrid(N){const V=SYSV,q=a=>a.map(v=>Math.round(v*80)).join(","),key="E"+N+"|"+q(V.sx)+q(V.sy);let L=LLC.get(key);if(L)return L;if(LLC.size>40)LLC.clear();
const G=geo(N),n=N*N,lu=new Float32Array(n),vf=new Float32Array(n),sla=new Float32Array(n),cla=new Float32Array(n),clo=new Float32Array(n),slo=new Float32Array(n),idx=[],ce=Math.cos(EPS),se=Math.sin(EPS),[a1,a2,a3]=V.sx,[b1,b2,b3]=V.sy,[c1,c2,c3]=V.sz;
for(let k=0;k<n;k++){if(!G.m[k])continue;idx.push(k);const X=G.nx[k],Y=G.ny[k],Z=G.nz[k],wx=X*a1+Y*b1+Z*c1,wy=X*a2+Y*b2+Z*c2,wz=X*a3+Y*b3+Z*c3,ey=wy*ce-wz*se,ez=wy*se+wz*ce,
la=Math.asin(Math.max(-1,Math.min(1,ez))),lo=Math.atan2(ey,wx);lu[k]=lo/(2*Math.PI)+64.5;vf[k]=Math.min(.99999,Math.max(0,.5-la/Math.PI));sla[k]=Math.sin(la);cla[k]=Math.cos(la);clo[k]=Math.cos(lo);slo[k]=Math.sin(lo)}
L={lu,vf,sla,cla,clo,slo,idx:Int32Array.from(idx)};LLC.set(key,L);return L}
function earthTrue(x,y,r){let T=TEX.Erde;if(!T){loadTex("Erde");T=PROC.Erde||(PROC.Erde=genTex("Erde"))}const TW=T.w,TH=T.h,N=TXN.find(v=>v>=r*2)||TXN[TXN.length-1],G=geo(N),px=G.img.data,LL=earthGrid(N);
const g=((280.46061837+360.98564736629*(jd(st.simT)-2451545))%360+360)%360*D,ss=subsolar(st.simT),sd=Math.sin(ss[0]*D),cd=Math.cos(ss[0]*D),sl=g+ss[1]*D,ca=Math.cos(sl),sa=Math.sin(sl);
const ro=(-g/(2*Math.PI))%1+1,rc=ro+((simDays()*.002)%1),d=T.d,cld=T.cld,{lu,vf,sla,cla,clo,slo,idx}=LL,nz=G.nz;if(!G.clr){G.clr=1;px.fill(0)}
for(let j=0,n=idx.length;j<n;j++){const k=idx[j],o=k*4,tu=((lu[k]+ro)*TW|0)%TW,row=(vf[k]*TH|0)*TW,ti=(row+tu)*3;let R=d[ti],Gc=d[ti+1],B=d[ti+2];
if(cld){const a=cld[row+(((lu[k]+rc)*TW|0)%TW)]/255;R+=(250-R)*a;Gc+=(252-Gc)*a;B+=(255-B)*a}
const cz=sla[k]*sd+cla[k]*cd*(clo[k]*ca+slo[k]*sa),f=Math.min(1,Math.max(0,(cz+.08)/.16)),l=.06+f*(.55+.45*Math.max(0,cz))*(.8+.2*nz[k]);
px[o]=R*l;px[o+1]=Gc*l;px[o+2]=B*l;px[o+3]=255}
if(oc.width!==N){oc.width=N;oc.height=N}ocx.putImageData(G.img,0,0);cx.imageSmoothingEnabled=true;cx.drawImage(oc,x-r,y-r,2*r,2*r)}
function texSphereRaw(nm,x,y,r,L3,tl,yaw,alpha=0){const skin=designSkin(nm);if(nm=="Erde"&&SYSV.on&&!skin)return earthTrue(x,y,r);let T=skin||TEX[nm];if(!T){loadTex(nm);T=PROC[nm]||(PROC[nm]=genTex(nm))}const TW=T.w,TH=T.h,N=TXN.find(v=>v>=r*2)||TXN[TXN.length-1],G=geo(N),px=G.img.data,LL=llGrid(N,tl);
const[Lx,Ly,Lz]=L3,ct=Math.cos(tl),stl=Math.sin(tl),isE=nm=="Erde",ss=isE?subsolar(st.simT):null,sd=isE?Math.sin(ss[0]*D):0,cd=isE?Math.cos(ss[0]*D):0;
const rot=isE?(ss[1]+180)*D-Math.atan2(Lx,Ly*stl+Lz*ct):textureSpin(nm)-yaw,crot=rot+(isE?simDays()*.3:rot*.07+.5);
const P2=2*Math.PI,fr=a=>{a/=P2;return a-Math.floor(a)},ro=fr(rot),rc=fr(crot),ca=Math.cos(rot-ss1(ss)),sa=Math.sin(rot-ss1(ss)),d=T.d,cld=T.cld,{lu,vf,sla,cla,clo,slo,idx}=LL,nx=G.nx,ny=G.ny,nz=G.nz;
if(!G.clr){G.clr=1;px.fill(0)}
for(let j=0,n=idx.length;j<n;j++){const k=idx[j],o=k*4,tu=((lu[k]+ro)*TW|0)%TW,tv=vf[k]*TH|0,row=tv*TW,ti=(row+tu)*3;
let R=d[ti],Gc=d[ti+1],B=d[ti+2];
if(cld){const a=cld[row+(((lu[k]+rc)*TW|0)%TW)]/255;R+=(250-R)*a;Gc+=(252-Gc)*a;B+=(255-B)*a}
let l,al=255;if(isE){const cz=sla[k]*sd-cla[k]*cd*(clo[k]*ca-slo[k]*sa),f=Math.min(1,Math.max(0,(cz+.08)/.16));l=.06+f*(.55+.45*Math.max(0,cz))*(.8+.2*nz[k])}else{const dif=Math.max(0,nx[k]*Lx+ny[k]*Ly+nz[k]*Lz);l=nm==="Sonne"?(.72+.28*nz[k]):.07+1.05*dif*(.75+.25*nz[k]);if(alpha){l=.5+.75*dif*(.75+.25*nz[k]);al=255*Math.min(1,alpha+(1-alpha)*Math.min(1,dif*2.4))}}
px[o]=R*l;px[o+1]=Gc*l;px[o+2]=B*l;px[o+3]=al}
if(oc.width!==N){oc.width=N;oc.height=N}ocx.putImageData(G.img,0,0);cx.imageSmoothingEnabled=true;cx.drawImage(oc,x-r,y-r,2*r,2*r)}
const planetCache=new Map();
function texSphere(nm,x,y,r,L3,tl,yaw,alpha=0){const skin=designSkin(nm);if(!skin&&!TEX[nm]&&TEXF[nm]){loadTex(nm);if(alpha)return false;starBall(cx,({Erde:"#568ce8",Mars:"#d6744c",Venus:"#c4a978",Jupiter:"#bfa184",Saturn:"#d4bc8d",Uranus:"#9ddbe3",Neptun:"#5379cb",Mond:"#b8bdc8"})[nm]||"#c7b9a3",x,y,r);return}const N=TXN.find(v=>v>=r*2)||TXN[TXN.length-1],q=v=>Math.round(v*70),earth=nm==="Erde"&&SYSV.on,rot=textureSpin(nm)/(2*Math.PI),phase=earth?Math.round(st.simT/60000):Math.round((rot-Math.floor(rot))*180),key=[N,q(tl),q(yaw),...L3.map(q),phase,skin?.id||0,TEX[nm]?.cld?1:0,earth?SYSV.sx.map(q).join(","):0,earth?SYSV.sy.map(q).join(","):0,Math.round(alpha*40)].join("|");const ck=alpha?nm+"#a":nm,old2=planetCache.get(ck);if(old2&&old2.key===key){cx.drawImage(old2.c,x-r,y-r,2*r,2*r);return true}texSphereRaw(nm,x,y,r,L3,tl,yaw,alpha);const c=old2?.c||document.createElement("canvas");if(c.width!==oc.width||c.height!==oc.height){c.width=oc.width;c.height=oc.height}const g=c.getContext("2d");g.clearRect(0,0,c.width,c.height);g.drawImage(oc,0,0);planetCache.set(ck,{key,c});return true}
const ss1=ss=>ss?ss[1]*D:0;
if(Q.preload){const pre=()=>{let i=0;const step=dl=>{while(i<TXN.length&&(!dl||dl.timeRemaining()>4)){if(TXN[i]<=128)llGrid(TXN[i],.32);i++}if(i<TXN.length)(window.requestIdleCallback||setTimeout)(step)};(window.requestIdleCallback||setTimeout)(step)};setTimeout(pre,4000)}

/* ---------- Systemansicht ---------- */
let solarArrival=null;
// Kamerafahrt am Himmel und Zeitgeber der Fokus-Einblendung (08-kamerafahrten.js)
let camFlight=null,focusTimer=0;
let sysZ=1,sysZt=1,sysOff=[0,0],sysOffT=[0,0],sysSel=null,focus=null,sysHits=[],arrowHit=null,centralInfoHit=null,sysZoomMax=8;
const sysBack=document.getElementById("sysBack");
let KT=.55,ROT=-.12,ORBY=.38,orbitInspection=null,orbitInner=false,orbitTarget=null,rollTarget=null,orbitCompact=true,compactMix=1;const AU_RE=4.26e-5,AU_RS=.00465;
function kep(M,e){M%=2*Math.PI;let E=e>.8?Math.PI:M;for(let i=0;i<12;i++)E-=(E-e*Math.sin(E)-M)/(1-e*Math.cos(E));return E}
function orbXY(a,e,w,E){const b=a*Math.sqrt(1-e*e),x=a*(Math.cos(E)-e),y=b*Math.sin(E),c=Math.cos(w),s=Math.sin(w);return[x*c-y*s,x*s+y*c,0]}
function compactR(r){return r<=0?0:30*Math.asinh(r/.15)/Math.asinh(30/.15)}
function P3(v){if(st.sel===SUN&&compactMix>.001){const r=Math.hypot(...v),f=r>1e-10?1+compactMix*(compactR(r)/r-1):1;v=[v[0]*f,v[1]*f,v[2]*f]}const ct=Math.sqrt(Math.max(0,1-KT*KT)),c=Math.cos(ORBY),s=Math.sin(ORBY),u=v[0]*c-v[1]*s,yy=v[0]*s+v[1]*c,z=v[2],w=-(yy*KT+z*ct);return[u*Math.cos(ROT)-w*Math.sin(ROT),u*Math.sin(ROT)+w*Math.cos(ROT),yy*ct-z*KT]}
/* JPL-Näherungselemente (J2000, je Jahrhundert): a, e, I, L, ϖ, Ω */
const EL={Merkur:[.38709927,.00000037,.20563593,.00001906,7.00497902,-.00594749,252.2503235,149472.67411175,77.45779628,.16047689,48.33076593,-.12534081],
Venus:[.72333566,.0000039,.00677672,-.00004107,3.39467605,-.0007889,181.9790995,58517.81538729,131.60246718,.00268329,76.67984255,-.27769418],
Erde:[1.00000261,.00000562,.01671123,-.00004392,-.00001531,-.01294668,100.46457166,35999.37244981,102.93768193,.32327364,0,0],
Mars:[1.52371034,.00001847,.0933941,.00007882,1.84969142,-.00813131,-4.55343205,19140.30268499,-23.94362959,.44441088,49.55953891,-.29257343],
Jupiter:[5.202887,-.00011607,.04838624,-.00013253,1.30439695,-.00183714,34.39644051,3034.74612775,14.72847983,.21252668,100.47390909,.20469106],
Saturn:[9.53667594,-.0012506,.05386179,-.00050991,2.48599187,.00193609,49.95424423,1222.49362201,92.59887831,-.41897216,113.66242448,-.28867794],
Uranus:[19.18916464,-.00196176,.04725744,-.00004397,.77263783,-.00242939,313.23810451,428.48202785,170.9542763,.40805281,74.01692503,.04240589],
Neptun:[30.06992276,.00026291,.00859048,.00005105,1.77004347,.00035372,-55.12002969,218.45945325,44.96476227,-.32241464,131.78422574,-.00508664]};
// Planetenpositionen aus den bereits eingebetteten JPL-Elementen, Erde als Bezugspunkt.
const SKY_BODIES=SYS.Sonne.b.map((b,i)=>({b,i})).filter(({b})=>b[0]!=="Erde"&&(b[0]==="Mond"||Object.hasOwn(EL,b[0]))).map(({b,i})=>({t:"skybody",name:b[0],color:b[7],i,v:[1,0,0],au:1,phase:1,mag:b[0]==="Mond"?-12:0}));
let skyBodiesAt=NaN,skyBodiesLoc="";
// Kamera folgt einer Richtung ohne Auswahl (Ereignisse: Radiant, Mitte zweier Planeten); wird von select/pan beendet
let evFollow=null;
// Mond vom Beobachtungsort aus (Meeus, mit Parallaxe), Planeten geozentrisch aus den JPL-Elementen; alles in J2000
function updateSkyBodies(){const loc=st.lat+","+st.lon;if(Math.abs(st.simT-skyBodiesAt)<2000&&loc===skyBodiesLoc)return;skyBodiesAt=st.simT;skyBodiesLoc=loc;const E=el3("Erde"),norm=v=>Math.hypot(...v),ce=Math.cos(23.43928*D),se=Math.sin(23.43928*D),sunJ=astSunJ2000(st.simT),sunR=astSun(st.simT).r,rs=Math.asin(AST_RS/(sunR*AST_AU_KM))/D;for(const o of SKY_BODIES){if(o.name==="Mond"){const m=astMoonTopo(st.simT,st.lat,st.lon),S=astSunEqKm(st.simT),G=astMoonEqDate(st.simT),MS=[S[0]-G[0],S[1]-G[1],S[2]-G[2]],ci=-(MS[0]*G[0]+MS[1]*G[1]+MS[2]*G[2])/(norm(MS)*norm(G));o.v=m.v;o.geo=m.geo;o.distKm=m.dist;o.au=m.dist/AST_AU_KM;o.phase=Math.max(0,Math.min(1,(1+ci)/2));continue}const P=el3(o.name),r=P.map((v,i)=>v-E[i]),d=norm(r)||1;const c=P.reduce((a,v,i)=>a+v*r[i],0)/(norm(P)*d||1);o.au=d;o.phase=Math.max(0,Math.min(1,(1+c)/2));o.v=[r[0]/d,(r[1]*ce-r[2]*se)/d,(r[1]*se+r[2]*ce)/d];o.angR=Math.asin(Math.min(1,(o.name==="Venus"?6052:o.name==="Merkur"?2440:0)/(d*AST_AU_KM)))/D;o.transit=(o.name==="Venus"||o.name==="Merkur")&&d<1&&astSep(o.v,sunJ)<rs+o.angR}}
function drawSkyBodies(day){if(!st.lay.planets)return;for(const o of SKY_BODIES){if(st.real&&(altaz(o.v)[0]<0||day>.8&&o.name!=="Mond"&&!o.transit)&&o!==st.sel)continue;const p=pj(ap(M,o.v)),pad=o.name==="Mond"&&p?Math.max(20,skyPx(p,.27)):20;if(!p||p[0]<-pad||p[0]>W+pad||p[1]<-pad||p[1]>H+pad)continue;o.p=p;o.dim=!!st.hl&&o!==st.sel;hits.push(o);cx.globalAlpha=o.dim?.28:1;if(o.name==="Mond")drawSkyMoon(o,p);else if(!drawSkyTransit(o,p)){const [x,y]=p,r=4;const g=cx.createRadialGradient(x,y,0,x,y,r*3);g.addColorStop(0,rgba(o.color,.45));g.addColorStop(1,rgba(o.color,0));cx.fillStyle=g;cx.beginPath();cx.arc(x,y,r*3,0,Math.PI*2);cx.fill();cx.fillStyle=o.color;cx.beginPath();cx.arc(x,y,r,0,Math.PI*2);cx.fill();cx.strokeStyle="rgba(255,255,255,.45)";cx.lineWidth=1;cx.stroke()}cx.globalAlpha=1}}
function rot3(a,e,I,O,w,E){const xp=a*(Math.cos(E)-e),yp=a*Math.sqrt(1-e*e)*Math.sin(E),cw=Math.cos(w),sw=Math.sin(w),cO=Math.cos(O),sO=Math.sin(O),cI=Math.cos(I),sI=Math.sin(I);
return[(cw*cO-sw*sO*cI)*xp+(-sw*cO-cw*sO*cI)*yp,(cw*sO+sw*cO*cI)*xp+(-sw*sO+cw*cO*cI)*yp,sw*sI*xp+cw*sI*yp]}
function elems(n){const d=simDays();if(n=="Mond")return{a:.0025695,e:.0549,I:5.145*D,O:(125.08-.0529538*d)*D,wb:83.35+.1114*d,L:218.316+13.176396*d};
const T=d/36525,k=EL[n];return{a:k[0]+k[1]*T,e:k[2]+k[3]*T,I:(k[4]+k[5]*T)*D,O:(k[10]+k[11]*T)*D,wb:k[8]+k[9]*T,L:k[6]+k[7]*T}}
function el3(n,Eo){const q=elems(n),M=(((q.L-q.wb)%360)+360)%360*D,w=q.wb*D-q.O;return rot3(q.a,q.e,q.I,q.O,w,Eo!=null?Eo:kep(M,q.e))}
const cR=o=>o.t=="sun"?AU_RS:o.t=="star"?(o.rad||1)*AU_RS:RS_KM*(o.mass||1)/AU_KM;
const bRAU=b=>{const k=b[6];return k=="p"||k=="d"||k=="c"||k=="m"?(b[4]||(/Jupiter/.test(b[5])?11:1.3))*AU_RE:k=="h"?RS_KM*1.5e8/AU_KM:(b[4]||1)*AU_RS};
const sysMode=()=>!!(st.sel&&SYS[st.sel.name]&&st.tfov<14);
function niceLen(t){const p=10**Math.floor(Math.log10(t)),m=t/p;return(m<2?1:m<5?2:5)*p}
function body3r(S,i,Eo){const b=S.b[i];let q;
if(S===SYS.Sonne&&b[6]==="d"&&DWARF_ORBITS[b[0]]){
 const z=DWARF_ORBITS[b[0]],mean=((z.M+z.n*(jd(st.simT)-z.epoch))%360+360)%360;
 q=rot3(z.a,z.e,z.I*D,z.O*D,z.w*D,Eo!=null?Eo:kep(mean*D,z.e));
}else if(S===SYS.Sonne&&(EL[b[0]]||b[0]=="Mond"))q=el3(b[0],Eo);else{const w=i*2.4+1,ph=L0[b[0]]!=null?L0[b[0]]*D-w:i*2.32;q=orbXY(b[1],b[3],w,Eo!=null?Eo:kep(2*Math.PI*simDays()/b[2]+ph,b[3]))}return q}
const parI=(S,b)=>b._pi!=null?b._pi:(b._pi=S.b.findIndex(z=>z[0]==b[8]));
function body3(S,i,Eo){const b=S.b[i],q=body3r(S,i,Eo);if(b[8]){const p=body3(S,parI(S,b));return[q[0]+p[0],q[1]+p[1],q[2]+p[2]]}return q}
// Bahnform (ohne Mutterkörper) zwischenspeichern: ändert sich nur über Tage
function orbPts(S,i){const b=S.b[i],k=Math.round(simDays()/3);if(b._oc&&b._oc.k===k)return b._oc.p;const p=new Float64Array(129*3);
for(let j=0;j<=128;j++){const q=body3r(S,i,j/128*2*Math.PI);p[j*3]=q[0];p[j*3+1]=q[1];p[j*3+2]=q[2]}b._oc={k,p};return p}
function bodyQ(S,i){return P3(body3(S,i))}
function seeded(n){let s=(n*7919)%233280;return()=>((s=(s*9301+49297)%233280)/233280)}
function starBall(g,c,x,y,s){const gl=g.createRadialGradient(x,y,s*.6,x,y,s*2.2);gl.addColorStop(0,rgba(c,.55));gl.addColorStop(1,rgba(c,0));g.fillStyle=gl;g.beginPath();g.arc(x,y,s*2.2,0,7);g.fill();const q=g.createRadialGradient(x-s*.25,y-s*.25,s*.05,x,y,s);q.addColorStop(0,"#fff");q.addColorStop(.6,c);q.addColorStop(1,rgba(c,.8));g.fillStyle=q;g.beginPath();g.arc(x,y,s,0,7);g.fill()}
function blobs(R,x,y,r,spin,n,cols,sz,latr){for(let j=0;j<n;j++){const lon=R()*7+spin,lat=(R()*2-1)*latr,cl=Math.cos(lon),s=r*sz*(.5+R());if(cl<-.1)continue;cx.fillStyle=cols[j%cols.length];cx.beginPath();cx.ellipse(x+Math.sin(lon)*r*Math.cos(lat*1.2),y+lat*r,s*Math.max(.15,cl),s*.7,0,0,7);cx.fill()}}
/* Licht und Ausrichtung im Raum: Die Kamera der Systemansicht als drei Richtungen in Ekliptik-Koordinaten
   (Bildschirm rechts, Bildschirm unten, zum Betrachter), genau wie P3 und der Sternhintergrund sie verwenden.
   Damit hängt die Beleuchtung eines Körpers nur von seiner Lage zur Sonne ab und nicht vom Blickwinkel,
   und Planeten, Ringe und Sonne drehen sich beim Schwenken der Ansicht genau mit den Bahnen mit.
   yaw/pitch: zusätzliches Umkreisen in der Nahansicht eines Körpers. */
// Startkamera der Systemansicht (select, Zurücksetzen); der Einstieg schwenkt genau in diese Lage ein (10-reisen.js)
const SOLAR_CAM0={KT:.55,ROT:-.12,ORBY:.38};
function sysBasis(yaw=0,pitch=0){return sysBasisFor(KT,ORBY,ROT,yaw,pitch)}
function sysBasisFor(KT,ORBY,ROT,yaw=0,pitch=0){const e=Math.asin(Math.max(-1,Math.min(1,KT)))+pitch,o=ORBY+yaw,c=Math.cos(o),s=Math.sin(o),se=Math.sin(e),ce=Math.cos(e),cr=Math.cos(ROT),sr=Math.sin(ROT),r=[c,-s,0],d=[-se*s,-se*c,-ce];
return[r.map((v,i)=>v*cr-d[i]*sr),r.map((v,i)=>v*sr+d[i]*cr),[-ce*s,-ce*c,se]]}
const viewOf=(B,v)=>B.map(a=>a[0]*v[0]+a[1]*v[1]+a[2]*v[2]);
const cross3=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
// Zusätzliche Drehung im Bild (Ziehen über der Sonne): yaw schiebt die Vorderseite nach rechts, pitch nach unten
function viewTurn(v,yaw,pitch){let[x,y,z]=v;[x,z]=[x*Math.cos(yaw)+z*Math.sin(yaw),-x*Math.sin(yaw)+z*Math.cos(yaw)];[y,z]=[y*Math.cos(pitch)+z*Math.sin(pitch),-y*Math.sin(pitch)+z*Math.cos(pitch)];return[x,y,z]}
// Drehachsen nach IAU (Nordpol in Rektaszension und Deklination, J2000), umgerechnet in Ekliptik-Koordinaten.
// Saturns Ringe liegen damit wirklich um 26,7° geneigt, Uranus liegt auf der Seite. Ohne Eintrag: senkrecht zur Bahnebene.
const POLE={};for(const[n,[a,d]]of Object.entries({Sonne:[286.13,63.87],Merkur:[281.01,61.41],Venus:[272.76,67.16],Mars:[317.68,52.89],Jupiter:[268.06,64.5],Saturn:[40.59,83.54],Uranus:[257.31,-15.18],Neptun:[299.36,43.46],Mond:[269.99,66.54]})){
 const ce=Math.cos(23.4393*D),se=Math.sin(23.4393*D),x=Math.cos(d*D)*Math.cos(a*D),y=Math.cos(d*D)*Math.sin(a*D),z=Math.sin(d*D);POLE[n]=[x,y*ce+z*se,-y*se+z*ce]}
// Achsen eines Körpers im Raum: x zeigt auf Länge 180° (linker Rand der Karte), z auf den Nordpol.
// Die Erde steht nach Sternzeit, der Mond zeigt der Erde immer dieselbe Seite, die übrigen drehen sich rechtläufig
// mit ihrer Rotationsdauer (Venus und Uranus rückläufig), die Sonne am Äquator in 25,4 Tagen.
function bodyAxes(nm){const ce=Math.cos(23.4393*D),se=Math.sin(23.4393*D);
 if(nm==="Erde"){const g=((280.46061837+360.98564736629*(jd(st.simT)-2451545))%360)*D,c=Math.cos(g),s=Math.sin(g),z=[0,se,ce],x=[-c,-s*ce,s*se];return[x,cross3(z,x),z]}
 const z=POLE[nm]||[0,0,1];let q;
 if(nm==="Mond"){const m=el3("Mond"),k=m[0]*z[0]+m[1]*z[1]+m[2]*z[2];q=[m[0]-k*z[0],m[1]-k*z[1],m[2]-k*z[2]]}
 else{const nl=Math.hypot(z[0],z[1]),Q=nl>1e-6?[-z[1]/nl,z[0]/nl,0]:[1,0,0],P=cross3(z,Q),W=nm==="Sonne"?solarSpin():textureSpin(nm),c=Math.cos(W),s=Math.sin(W);q=[Q[0]*c+P[0]*s,Q[1]*c+P[1]*s,Q[2]*c+P[2]*s]}
 const l=Math.hypot(q[0],q[1],q[2])||1,x=[q[0]/l,q[1]/l,q[2]/l];return[x,cross3(z,x),z]}
// Schatten für einfach gezeichnete Körper: Die Schattengrenze wandert mit dem Licht (voll, halb oder schmale Sichel)
function shadeDisc(x,y,r,L3){const l2=Math.hypot(L3[0],L3[1]),lx=l2>.05?L3[0]/l2:.001,ly=l2>.05?L3[1]/l2:0,tm=(1+L3[2])/2,f=v=>Math.max(0,Math.min(1,v));
const g=cx.createLinearGradient(x+lx*r,y+ly*r,x-lx*r,y-ly*r);g.addColorStop(0,"rgba(0,0,0,0)");g.addColorStop(f(tm-.16),"rgba(0,0,0,.12)");g.addColorStop(f(tm+.08),"rgba(0,0,0,.72)");g.addColorStop(1,"rgba(0,0,0,.85)");cx.fillStyle=g;cx.fillRect(x-r,y-r,2*r,2*r)}
function ringHalf(x,y,r,front,tl=.32){const f=Math.max(.04,Math.abs(Math.sin(tl)));if(tl<0)front=!front;
if(RINGC&&r>10){const n=56,W0=RINGC.w,r0=1.24,r1=2.27;for(let j=0;j<n;j++){const t=(j+.5)/n,k=(Math.min(W0-1,t*W0|0)+W0*Math.floor(RINGC.length/4/W0/2))*4,a=RINGC[k+3]/255;if(a<.04)continue;const rx=r*(r0+(r1-r0)*t);cx.strokeStyle=`rgba(${Math.min(255,RINGC[k]*1.7)|0},${Math.min(255,RINGC[k+1]*1.7)|0},${Math.min(255,RINGC[k+2]*1.7)|0},${Math.min(1,a*1.05)})`;cx.lineWidth=Math.max(1,r*(r1-r0)/n*1.2);cx.beginPath();cx.ellipse(x,y,rx,rx*f,0,front?0:Math.PI,front?Math.PI:2*Math.PI);cx.stroke()}return}
for(let j=0;j<4;j++){cx.strokeStyle=`rgba(${230-j*15},${210-j*15},${160-j*10},${.75-j*.12})`;cx.lineWidth=Math.max(1,r*.12*Math.max(.35,f/.31));const rx=r*(1.35+j*.22);cx.beginPath();cx.ellipse(x,y,rx,rx*f,0,front?0:Math.PI,front?Math.PI:2*Math.PI);cx.stroke()}}
/* ---------- Planeten in 3D (WebGL): echte Kugel je Bildpunkt, 2K-Karten, Licht, Atmosphäre, Ringe ---------- */
const GLP={st:0,tx:{},S:0,cache:{},flightCache:{},dragBudget:2};
const GLPF={Merkur:{t:"merkur",k:1,bump:1.3},Venus:{t:"venus",k:4,atm:[1,.82,.5],ah:.05},Erde:{t:"erde",k:2,atm:[.32,.58,1],ah:.035},Mars:{t:"mars",k:1,bump:.8,atm:[1,.62,.42],ah:.02},
Jupiter:{t:"jupiter",k:3,atm:[1,.9,.75],ah:.012},Saturn:{t:"saturn",k:3,ring:1,atm:[1,.92,.75],ah:.01},Uranus:{t:"uranus",k:3,atm:[.6,.92,1],ah:.03},Neptun:{t:"neptun",k:3,atm:[.45,.65,1],ah:.03},Mond:{t:"mond",k:1,bump:1.6},Sonne:{t:"sonne",k:5}};
const GLP_VS="attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
const GLP_FS=`#extension GL_OES_standard_derivatives : enable
precision highp float;
uniform vec2 uO,uS,uRes;uniform mat3 uM;uniform vec3 uL,uAtm;uniform int uK;uniform float uBump,uPx,uAh,uCrot,uRing,uTime;
uniform sampler2D tDay,tNight,tSpec,tCloud,tNorm,tRing;
const float PI=3.14159265;
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
vec4 ring(vec3 q){float rr=length(q.xy);if(rr<1.24||rr>2.27)return vec4(0.);vec4 c=texture2D(tRing,vec2((rr-1.24)/1.03,.5));c.rgb=lin(c.rgb)*1.6;return c;}
void main(){
 vec2 f=gl_FragCoord.xy/uRes;vec2 p=vec2(uO.x+f.x*uS.x,uO.y+(1.-f.y)*uS.y);
 float r2=dot(p,p),r=sqrt(r2),fw=max(fwidth(r),1e-5);
 vec3 col=vec3(0.);float a=0.;
 vec3 Lb=uM*uL;
 if(r2<1.+fw*2.){
  float rc=min(r,.99999);vec3 n=vec3(p*(rc/max(r,1e-6)),sqrt(1.-rc*rc));
  vec3 b=uM*n;float lat=asin(clamp(b.z,-1.,1.)),lon=atan(b.y,b.x);
  float u1=fract(lon/(2.*PI)),u2=fract(lon/(2.*PI)+.5)-.5;float u=fwidth(u1)<=fwidth(u2)+1e-7?u1:u2;vec2 uv=vec2(u,.5-lat/PI);
  vec3 tex=texture2D(tDay,uv).rgb,c=lin(tex);
  float mu=n.z;vec3 n2=n;
  if(uBump>0.){float h=dot(tex,vec3(.3,.59,.11));vec2 g=vec2(dFdx(h),-dFdy(h))*uBump*.0035/uPx;float gl=length(g);if(gl>.6)g*=.6/gl;n2=normalize(n-vec3(g,0.));}
  float mu0g=dot(n,uL);
  if(uK==2){
   vec3 E=vec3(-sin(lon),cos(lon),0.),N=vec3(-sin(lat)*cos(lon),-sin(lat)*sin(lon),cos(lat));
   mat3 Mt=mat3(uM[0][0],uM[1][0],uM[2][0],uM[0][1],uM[1][1],uM[2][1],uM[0][2],uM[1][2],uM[2][2]);
   vec3 nm=texture2D(tNorm,uv).xyz*2.-1.;n2=normalize(n+(Mt*E)*nm.x*.28+(Mt*N)*nm.y*.28);
   vec2 cuv=vec2(uv.x+uCrot,uv.y);float cl=texture2D(tCloud,cuv).r;cl=smoothstep(.08,.95,cl);
   float le=dot(Lb,E),ln=dot(Lb,N);float cs=texture2D(tCloud,cuv+vec2(le/max(cos(lat),.15),-ln)*.0035).r;cs=smoothstep(.08,.95,cs);
   float mu0=dot(n2,uL),day=smoothstep(-.12,.08,mu0g);
   vec3 surf=c*max(mu0,0.)*(1.-.55*cs)*1.15;
   float sp=texture2D(tSpec,uv).r;vec3 h=normalize(uL+vec3(0.,0.,1.));float sg=pow(max(dot(n,h),0.),70.)*1.1+pow(max(dot(n,h),0.),9.)*.06;surf+=vec3(1.,.95,.85)*sg*sp*(1.-cl)*step(0.,mu0g);
   col=mix(surf,vec3(.92)*max(mu0g,0.)*1.05+vec3(.004),cl);
   float nt=texture2D(tNight,uv).r;col+=vec3(1.,.72,.38)*pow(nt,2.)*1.1*(1.-smoothstep(-.18,.03,mu0g))*(1.-cl*.85);
   float fr=pow(1.-mu,2.2);col=col*(1.-fr*.35*day)+uAtm*fr*.75*smoothstep(-.25,.35,mu0g);
   col+=vec3(.9,.4,.15)*.025*fr*exp(-pow(mu0g/.05,2.));
  }else if(uK==5){
   float I=1.-.62*(1.-mu)-.12*(1.-mu)*(1.-mu);vec3 g=pow(tex,vec3(.5));col=lin(g*vec3(1.,.92,.72))*I*1.5+vec3(.06,.025,0.)*I;
  }else{
   float mu0=dot(n2,uL);float I;
   if(uK==1){I=mu0>0.?max(mu0,0.)*.55+mu0/(mu0+max(mu,.05))*.85:0.;I*=smoothstep(-.02,.06,mu0g)+.0;}
   else if(uK==3){I=pow(max(mu0,0.),.8)*(.55+.45*pow(max(mu,0.),.35))*smoothstep(-.04,.12,mu0g)*1.25;}
   else{I=pow(max(mu0,0.),.65)*(.72+.28*mu)*smoothstep(-.08,.15,mu0g)*1.15;}
   col=c*I+c*.008;
   if(uAh>0.){float fr=pow(1.-mu,3.);col+=lin(uAtm)*fr*.35*smoothstep(-.2,.4,mu0g);}
  }
  if(uRing>0.&&abs(Lb.z)>1e-4){float t=-b.z/Lb.z;if(t>0.){vec4 rg=ring(b+t*Lb);col*=1.-rg.a*.85;}}
  a=clamp((1.-r)/fw+.5,0.,1.);
 }
 if(uAh>0.&&r>1.-fw){float hr=(r-1.)/uAh;float lit=smoothstep(-.35,.55,dot(vec3(p/max(r,1e-5),0.),uL));
  float ha=exp(-max(hr,0.)*2.2)*lit*(uK==2?.85:.55)*step(r,1.+uAh*4.);vec3 hc=lin(uAtm)*ha;
  col=col+hc*(1.-a);a=max(a,min(1.,ha*1.2));}
 if(uRing>0.){
  vec3 dz=uM*vec3(0.,0.,1.),b0=uM*vec3(p,0.);
  if(abs(dz.z)>1e-4){float t=-b0.z/dz.z;vec3 q=b0+t*dz;vec4 rg=ring(q);
   if(rg.a>0.){float zs=r2<1.?sqrt(1.-r2):-1e9;
    if(t>zs){float side=sign(dz.z)*sign(Lb.z)>0.?1.:.3;
     float sh=1.;float d=dot(q,Lb);if(d<0.&&length(q-d*Lb)<1.)sh=.04;
     vec3 rc=rg.rgb*sh*(side>.5?min(1.,.35+abs(Lb.z)*4.):.22);
     float ra=rg.a*.95;col=mix(col,rc,ra);a=a+(1.-a)*ra;}}}}
 col=pow(max(col,0.),vec3(1./2.2));
 gl_FragColor=vec4(col*a,a);
}`;
function glpInit(){GLP.st=-1;try{const c=document.createElement("canvas");c.width=c.height=GLP.S=512;
const gl=c.getContext("webgl",{premultipliedAlpha:true,alpha:true,antialias:false,preserveDrawingBuffer:true});if(!gl||!gl.getExtension("OES_standard_derivatives"))return;
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(o);return o};
const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,GLP_VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,GLP_FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw gl.getProgramInfoLog(pr);gl.useProgram(pr);
const bf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);const al=gl.getAttribLocation(pr,"a");gl.enableVertexAttribArray(al);gl.vertexAttribPointer(al,2,gl.FLOAT,false,0,0);
const U={};["uO","uS","uRes","uM","uL","uAtm","uK","uBump","uPx","uAh","uCrot","uRing","uTime","tDay","tNight","tSpec","tCloud","tNorm","tRing"].forEach(k=>U[k]=gl.getUniformLocation(pr,k));
["tDay","tNight","tSpec","tCloud","tNorm","tRing"].forEach((k,i)=>gl.uniform1i(U[k],i));
const an=gl.getExtension("EXT_texture_filter_anisotropic")||gl.getExtension("WEBKIT_EXT_texture_filter_anisotropic");
Object.assign(GLP,{c,gl,U,an,anM:an?Math.min(8,gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)):0,st:1});
c.addEventListener("webglcontextlost",e=>{e.preventDefault();GLP.st=-1})}catch(e){console.warn("Planeten-WebGL aus:",e);GLP.st=-1}}
// Textur laden; liefert null, bis sie bereit ist
function glpTex(key,src,mip){const T=GLP.tx[key];if(T)return T.ok?T.t:null;if(!src)return null;const gl=GLP.gl,t=gl.createTexture(),o=GLP.tx[key]={t,ok:false},im=new Image();
im.onload=()=>{if(GLP.st!==1)return;gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
const pot=(im.width&(im.width-1))==0&&(im.height&(im.height-1))==0;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,pot?gl.REPEAT:gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
if(pot&&mip){gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);if(GLP.an)gl.texParameterf(gl.TEXTURE_2D,GLP.an.TEXTURE_MAX_ANISOTROPY_EXT,GLP.anM)}else gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);o.ok=true};im.onerror=()=>{o.bad=true};im.src=src;return null}
const T2=n=>INLINE.tex2&&INLINE.tex2[n+".jpg"];
// Zeichnet einen Körper mit WebGL in die 2D-Karte. false = nicht möglich (dann alte Zeichnung)
function glDraw(nm,x,y,r,L3,tl,yaw,B,turn){const F=GLPF[nm];if(!F||r<3)return false;if(!GLP.st)glpInit();if(GLP.st!==1)return false;const gl=GLP.gl;
// Karten mit 2048 px nur, wenn die Qualitätsstufe sie für diese Größe vorsieht; bis sie geladen sind, steht die 1024er-Karte ein.
// Die Erde braucht für Nachtlichter, Meere und Relief vier weitere Karten; bis dahin wird sie einfacher beleuchtet (kind 4).
const skin=designSkin(nm),lo=INLINE.tex[F.t+".jpg"],hd=!lo||Q.tex2===1||Q.tex2>1&&r>=Q.tex2;
const dayHd=!skin&&hd?glpTex(nm,T2(F.t),true):null,day=skin?designGL(nm,skin,gl):dayHd||(lo?glpTex(nm+"@1k",lo,true):null);let nig=null,spe=null,clo=null,nor=null,rin=null,kind=skin&&F.k===2?4:F.k;
if(kind==2){if(dayHd){nig=glpTex("Erde_n",T2("erde_nacht"),true);spe=glpTex("Erde_s",T2("erde_spec"),true);clo=glpTex("Erde_c",INLINE.tex["wolken.jpg"],true);nor=glpTex("Erde_nm",T2("erde_normal"),true)}if(!(nig&&spe&&clo&&nor)){kind=4;nig=spe=clo=nor=null}}
if(F.ring)rin=glpTex("ring",INLINE.tex["ring.png"],false);
if(!day||(F.ring&&!rin))return false;
const ext=F.ring?2.32:F.atm?1+F.ah*4.2:1.01;let vx=Math.max(0,x-r*ext),vy=Math.max(0,y-r*ext);const vx2=Math.min(W,x+r*ext),vy2=Math.min(H,y+r*ext),vw=vx2-vx,vh=vy2-vy;if(vw<=0||vh<=0)return true;
const motion=!!(solarArrival||focus?.flight||diveSt||ascSt||(!focus&&Math.abs(Math.log(sysZt/sysZ))>.009));
const raster=Q.id==="spar"?192:nm==="Erde"?384:256;
const drawX=motion?x-r*ext:vx,drawY=motion?y-r*ext:vy,drawW=motion?2*r*ext:vw,drawH=motion?2*r*ext:vh;
let w=motion?raster:Math.ceil(vw*DPR),h=motion?raster:Math.ceil(vh*DPR);const cap=Q.id==="spar"?4.5e5:COARSE?1.1e6:2.4e6,q=Math.min(1,Math.sqrt(cap/(w*h)),2048/Math.max(w,h));w=Math.max(1,Math.ceil(w*q));h=Math.max(1,Math.ceil(h*q));
const need=Math.max(w,h);if(need>GLP.S){GLP.S=Math.min(2048,Math.ceil(need/256)*256);GLP.c.width=GLP.c.height=GLP.S}const S=GLP.S;
// Blickrichtung → Körperkoordinaten (Zeilen von M). Mit B: Achsen des Körpers im Raum, so wie die Kamera sie sieht
let R;if(B){R=bodyAxes(nm).map(a=>viewOf(B,a));if(turn)R=R.map(v=>viewTurn(v,turn[0],turn[1]))}
else if(nm=="Erde"&&SYSV.on){const[sx,sy,sz]=[SYSV.sx,SYSV.sy,SYSV.sz],ce=Math.cos(EPS),se=Math.sin(EPS),g=((280.46061837+360.98564736629*(jd(st.simT)-2451545))%360)*D,an=Math.PI-g,c=Math.cos(an),s=Math.sin(an);
const wx=[sx[0],sy[0],sz[0]],wy=[sx[1],sy[1],sz[1]],wz=[sx[2],sy[2],sz[2]],ey=wy.map((v,i)=>v*ce-wz[i]*se),ez=wy.map((v,i)=>v*se+wz[i]*ce);
R=[wx.map((v,i)=>v*c-ey[i]*s),wx.map((v,i)=>v*s+ey[i]*c),ez];const ss=subsolar(st.simT),de=ss[0]*D,la=ss[1]*D+Math.PI,sb=[Math.cos(de)*Math.cos(la),Math.cos(de)*Math.sin(la),Math.sin(de)];
L3=[0,1,2].map(j=>R[0][j]*sb[0]+R[1][j]*sb[1]+R[2][j]*sb[2])}
else{const ct=Math.cos(tl),stl=Math.sin(tl);let rot=nm=="Erde"?(subsolar(st.simT)[1]+180)*D-Math.atan2(L3[0],L3[1]*stl+L3[2]*ct):textureSpin(nm)-yaw;const c=Math.cos(rot),s=Math.sin(rot);
R=[[-s,c*stl,c*ct],[c,s*stl,s*ct],[0,-ct,stl]]}
// Liegt der Körper ganz im Bild, hängt das Ergebnis nicht von der Position ab: zwischenspeichern
const whole=x-r*ext>=0&&y-r*ext>=0&&x+r*ext<=W&&y+r*ext<=H,qz=v=>Math.round(v*(motion?105:220)),cache=motion?GLP.flightCache:GLP.cache;let key=null;
// Beim Drehen der Kamera (Finger auf dem Bild oder Schwung) rechnet WebGL auf Sparsam/Ausgewogen je Bild höchstens zwei kleine
// Körper neu, jeweils die am längsten nicht erneuerten; die übrigen kommen aus dem letzten Bild. Jedes neue WebGL-Bild muss in die
// 2D-Fläche zurückkopiert werden, das bremst schwache Grafikchips. So hinkt die Beleuchtung beim Ziehen höchstens kurz hinterher.
if(Q.id!=="hoch"&&r<28&&!motion&&(ptr.size>0||Math.abs(vel[0])+Math.abs(vel[1])>.01)){const C=GLP.cache[nm];if(C&&C.whole&&C.kind===kind){if(performance.now()-C.t<150||GLP.dragBudget<=0){cx.drawImage(C.c,x-r*ext,y-r*ext,2*r*ext,2*r*ext);return true}GLP.dragBudget--}}
{key=[w,h,skin?.id||0,...R[0],...R[1],...R[2],...L3].map((v,i)=>i<2?v:qz(v)).join(",")+"|"+kind+(dayHd?"h":"l")+"|"+Math.round(simDays()*.002*900)+(whole||motion?"":"|"+[x*2,y*2,r*4].map(Math.round).join(","));const C=cache[nm];if(C&&C.key===key){cx.drawImage(C.c,drawX,drawY,drawW,drawH);return true}}
gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);const U=GLP.U;
gl.uniform2f(U.uO,(drawX-x)/r,(drawY-y)/r);gl.uniform2f(U.uS,drawW/r,drawH/r);gl.uniform2f(U.uRes,w,h);gl.uniform1f(U.uPx,drawW/r/w);
gl.uniformMatrix3fv(U.uM,false,new Float32Array([R[0][0],R[1][0],R[2][0],R[0][1],R[1][1],R[2][1],R[0][2],R[1][2],R[2][2]]));
gl.uniform3f(U.uL,L3[0],L3[1],L3[2]);const at=F.atm||[0,0,0];gl.uniform3f(U.uAtm,at[0],at[1],at[2]);gl.uniform1i(U.uK,kind);gl.uniform1f(U.uBump,skin?0:F.bump||0);gl.uniform1f(U.uAh,F.atm?F.ah:0);
gl.uniform1f(U.uCrot,(simDays()*.002)%1);gl.uniform1f(U.uRing,F.ring?1:0);
[day,nig||day,spe||day,clo||day,nor||day,rin||day].forEach((t,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t)});
gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
if(key){let C=cache[nm];if(!C)C=cache[nm]={c:document.createElement("canvas")};if(C.c.width!==w||C.c.height!==h){C.c.width=w;C.c.height=h}const g=C.c.getContext("2d");g.clearRect(0,0,w,h);g.drawImage(GLP.c,0,S-h,w,h,0,0,w,h);C.key=key;C.whole=whole||motion;C.kind=kind;C.t=performance.now();cx.drawImage(C.c,drawX,drawY,drawW,drawH)}
else cx.drawImage(GLP.c,0,S-h,w,h,vx,vy,vw,vh);return true}

// L3: Richtung zur Sonne im Bild (rechts, unten, zum Betrachter), B: Kamera-Basis aus sysBasis
function drawBody(b,i,x,y,r,t,L3,B,tl=.32,yaw=0){const nm=b[0],rr=b[4],k=b[6],c=b[7];
if(k=="h"){closeup({t:"bh"},[x,y],Math.max(6,r)/.42,t);return}
if((k==="d"||k==="w")&&r>=Math.max(8,Q.glMin)&&drawUploadedSkyDesign(cx,k==="w"?"Weißer Zwerg":nm,x,y,r,t,-yaw,tl,[L3[0],-L3[1],L3[2]]))return;
if(k=="s"||k=="w"){starBall(cx,c,x,y,Math.max(k=="w"?2.5:3.5,r));return}
if(L0[nm]!=null&&r>=Q.glMin&&glDraw(nm,x,y,r,L3,tl,yaw,B))return;
if(r<7){const g=cx.createRadialGradient(x+L3[0]*r*.45,y+L3[1]*r*.45,r*.1,x,y,r);g.addColorStop(0,"#fff");g.addColorStop(.35,c);g.addColorStop(1,rgba(c,.55));cx.fillStyle=g;cx.beginPath();cx.arc(x,y,r,0,7);cx.fill();
if(r>=2.5){cx.save();cx.beginPath();cx.arc(x,y,r,0,7);cx.clip();shadeDisc(x,y,r,L3);cx.restore()}
if(nm=="Saturn"&&r>3){cx.strokeStyle="rgba(230,210,154,.8)";cx.lineWidth=Math.max(1,r*.25);cx.beginPath();cx.ellipse(x,y,r*2.1,r*.7,-.3,0,7);cx.stroke()}return}
const giant=(rr||0)>=5||/Jupiter/.test(b[5]),ice=nm=="Uranus"||nm=="Neptun";
if(L0[nm]!=null&&r>=Math.max(6,Q.glMin)&&glDraw(nm,x,y,r,L3,tl,yaw,B))return;
if(nm=="Saturn")ringHalf(x,y,r,false,tl);
if(L0[nm]!=null&&r>=8){texSphere(nm,x,y,r,L3,tl,yaw);if(nm=="Erde"||nm=="Venus"||giant||ice){cx.strokeStyle=nm=="Erde"?"rgba(120,180,255,.55)":rgba(c,.4);cx.lineWidth=Math.max(1,r*.03);cx.beginPath();cx.arc(x,y,r*1.01,0,7);cx.stroke()}if(nm=="Saturn")ringHalf(x,y,r,true,tl);return}
cx.save();cx.beginPath();cx.arc(x,y,r,0,7);cx.clip();const R=seeded(i*31+nm.length*7+3),spin=simDays()*2*Math.PI/(ROTP[nm]||1)-yaw,fill=col=>{cx.fillStyle=col;cx.fillRect(x-r,y-r,2*r,2*r)};
if(nm=="Erde"){fill("#2563c9");blobs(R,x,y,r,spin,16,["#3f8f4a","#4f9a3e","#8a7a4a"],.24,.85);blobs(R,x,y,r,spin*1.5,20,["rgba(255,255,255,.7)"],.12,.7);
cx.fillStyle="rgba(240,248,255,.92)";cx.beginPath();cx.ellipse(x,y-r*.96,r*.6,r*.15,0,0,7);cx.ellipse(x,y+r*.97,r*.65,r*.15,0,0,7);cx.fill()}
else if(/Janssen/.test(nm)){fill("#2a120a");blobs(R,x,y,r,spin,30,["rgba(255,120,40,.55)","rgba(255,190,80,.5)"],.09,.9)}
else if(giant||ice){fill(c);const n=ice?6:14;let yy=-r;for(let j=0;j<n;j++){const h=2*r/n*(.6+R()*.8);cx.fillStyle=j%2?`rgba(255,255,255,${(ice?.03:.07)+R()*.1})`:`rgba(90,50,20,${(ice?.03:.06)+R()*.14})`;cx.fillRect(x-r,y+yy,2*r,h);yy+=h}
const spot=(lat,col,w)=>{const lon=spin*1.3+1,cl=Math.cos(lon);if(cl>0){cx.fillStyle=col;cx.beginPath();cx.ellipse(x+Math.sin(lon)*r*.9,y+lat*r,r*w*cl,r*w*.6,0,0,7);cx.fill()}};
if(nm=="Jupiter")spot(.3,"rgba(190,80,50,.85)",.17);if(nm=="Neptun")spot(-.25,"rgba(20,30,90,.6)",.14)}
else if(nm=="Mars"){fill("#c1502a");blobs(R,x,y,r,spin,12,["rgba(80,30,15,.45)"],.22,.8);cx.fillStyle="rgba(250,250,255,.9)";cx.beginPath();cx.ellipse(x,y-r*.95,r*.4,r*.12,0,0,7);cx.fill()}
else if(nm=="Venus"){fill("#e8cfa0");let yy=-r;for(let j=0;j<8;j++){const h=r/4*(.6+R()*.8);cx.fillStyle=`rgba(${j%2?255:180},${j%2?240:150},${j%2?210:90},.18)`;cx.fillRect(x-r,y+yy,2*r,h);yy+=h}}
else{fill(c);blobs(R,x,y,r,spin,26,["rgba(0,0,0,.25)","rgba(255,255,255,.12)"],.1,.9)}
shadeDisc(x,y,r,L3);
cx.restore();
if(nm=="Erde"||nm=="Venus"||giant||ice){cx.strokeStyle=nm=="Erde"?"rgba(120,180,255,.6)":rgba(c,.45);cx.lineWidth=Math.max(1,r*.035);cx.beginPath();cx.arc(x,y,r*1.01,0,7);cx.stroke()}
if(nm=="Saturn")ringHalf(x,y,r,true,tl)}
/* Hintergrund der Systemansicht: der echte Sternenhimmel in Blickrichtung der Kamera (Ekliptik-Koordinaten) */
let bgSys=null,mwCv=null,sysBgCanvas=document.createElement("canvas"),sysBgKey="";const SYSV={on:false};const EPS=23.4393*D;
function bgPrep(){const n=BG.length,mwn=MW.length,X=new Float32Array(n+mwn),Y=new Float32Array(n+mwn),Z=new Float32Array(n+mwn),ce=Math.cos(EPS),se=Math.sin(EPS);
const put=(i,v)=>{X[i]=v[0];Y[i]=v[1]*ce+v[2]*se;Z[i]=-v[1]*se+v[2]*ce};BG.forEach((b,i)=>put(i,b));MW.forEach((m,i)=>put(n+i,m));return bgSys={n,X,Y,Z}}
function drawSysBg(cl){
// Dieselbe Kamerabasis wie Bahnen, Planeten und Licht (sysBasis): stimmt in jeder Lage, auch über die Pole hinweg.
const [sx,sy,sz]=sysBasis(),dx=-sz[0],dy=-sz[1],dz=-sz[2];
const f=Math.max(W,H)*.62,ox=W/2,oy=H/2,ga=cx.globalAlpha;
// Sobald die Systemansicht deckt, zeichnet die WebGL-Schicht den Weltraum mit leuchtender Milchstraße (09-himmel-gl.js);
// diese Fläche bleibt dann durchsichtig und trägt nur die Sterne. Sonst wie bisher: dunkle Fläche und Milchstraßen-Punkte.
const glSpace=cl>=.87&&skyGLSpace(sx,sy,sz,f,ox,oy);
if(glSpace)cx.clearRect(0,0,W,H);else{cx.fillStyle=`rgba(1,2,6,${Math.min(1,cl*1.15)})`;cx.fillRect(0,0,W,H)}
// Blickrichtung merken: die Erde wird damit so gezeichnet, wie sie gerade im Raum steht
SYSV.on=true;SYSV.sx=sx;SYSV.sy=sy;SYSV.sz=sz;
if(cl<.05)return;const qv=v=>v.map(c=>Math.round(c*160)).join(","),key=[W,H,qv(sx),qv(sy),st.lay.mw&&!glSpace,st.lay.star,Q.starMag,Q.mw].join("|");if(sysBgKey===key){cx.globalAlpha=cl;cx.drawImage(sysBgCanvas,0,0,W,H);cx.globalAlpha=ga;return}sysBgKey=key;if(sysBgCanvas.width!==W||sysBgCanvas.height!==H){sysBgCanvas.width=W;sysBgCanvas.height=H}const bg= sysBgCanvas.getContext("2d");bg.clearRect(0,0,W,H);const B=bgSys||bgPrep(),{n,X,Y,Z}=B;
const mw=mwCv||(mwCv=document.createElement("canvas")),mwW=Math.ceil(W/4),mwH=Math.ceil(H/4);if(mw.width!==mwW||mw.height!==mwH){mw.width=mwW;mw.height=mwH}const mx=mw.getContext("2d");mx.clearRect(0,0,mwW,mwH);mx.fillStyle="rgb(190,205,255)";const mk=Math.max(.5,f/2000);
for(let i=n,m=n+(st.lay.mw&&!glSpace?MW.length:0),mwStep=Q.mw<1?Math.round(1/Q.mw):1;i<m;i+=mwStep){const z=X[i]*dx+Y[i]*dy+Z[i]*dz;if(z<.2)continue;const px=ox+(X[i]*sx[0]+Y[i]*sx[1]+Z[i]*sx[2])/z*f,py=oy+(X[i]*sy[0]+Y[i]*sy[1]+Z[i]*sy[2])/z*f;
if(px<-5||px>W+5||py<-5||py>H+5)continue;const q=MW[i-n][3];mx.globalAlpha=.07+.09*q;const s=(1+q*2.4)*mk;mx.fillRect(px/4,py/4,s,s)}bg.globalAlpha=1;bg.imageSmoothingEnabled=true;bg.drawImage(mw,0,0,W,H);
let lc=null;for(let i=0;i<(st.lay.star?n:0);i++){if(BG[i][3]>Q.starMag)continue;const z=X[i]*dx+Y[i]*dy+Z[i]*dz;if(z<.2)continue;const px=ox+(X[i]*sx[0]+Y[i]*sx[1]+Z[i]*sx[2])/z*f,py=oy+(X[i]*sy[0]+Y[i]*sy[1]+Z[i]*sy[2])/z*f;
if(px<0||px>W||py<0||py>H)continue;const g=BG[i],c=g[5]||"225,232,255";if(c!==lc){bg.fillStyle="rgb("+c+")";lc=c}
bg.globalAlpha=Math.min(1,Math.max(.16,(7-g[3])/4.5));const s=Math.max(.8,(6.9-g[3])*.5);if(s>2.4){bg.beginPath();bg.arc(px,py,s/2,0,7);bg.fill()}else bg.fillRect(px-s/2,py-s/2,s,s)}
bg.globalAlpha=1;cx.globalAlpha=cl;cx.drawImage(sysBgCanvas,0,0,W,H);cx.globalAlpha=ga}
function solarRenderRadius(radius,ppa,base,mix,earthPx){
 const proportional=radius*ppa;
 // Die kompakte Ansicht wendet dieselbe Kompression auf Sonne und Planeten an.
 const readable=earthPx*Math.sqrt(radius/AU_RE)*(ppa/base);
 return proportional+(readable-proportional)*mix;
}
function compactSunRadius(ppa,mix,wanted){
 const [a,,e]=EL.Merkur,perihelion=a*(1-e);
 // Der dargestellte Sonnenradius bleibt deutlich unter der engsten Merkurbahn.
 const compressedLimit=compactR(perihelion)*.24*ppa;
 const limit=AU_RS*ppa+(compressedLimit-AU_RS*ppa)*mix;
 return Math.min(wanted,limit);
}
function solarOcclusion(body,x,y,r){
 if(!r||body.depth<=0)return 0;
 const d=Math.hypot(body.bx-x,body.by-y);
 return d+body.br<=r?2:d<r+body.br?1:0;
}
function mercuryMarker(pos,x,y,drawSun,drawPlanet,trueSun,truePlanet){
 const dx=pos.bx-x,dy=pos.by-y,d=Math.hypot(dx,dy);
 if(drawSun<=trueSun||d>=drawSun+drawPlanet)return null;
 if(solarOcclusion({...pos,br:truePlanet},x,y,trueSun)===2)return false;
 const ux=dx/(d||1),uy=dy/(d||1);
 const side=x>W/2?-1:1;
 return {x:x+side*(drawSun+24),y:y+Math.max(-10,Math.min(10,uy*12)),
  sx:x+ux*(drawSun+2),sy:y+uy*(drawSun+2),side};
}
function drawMercuryMarker(m,labelRects,color){
 cx.save();cx.strokeStyle=rgba(color,.58);cx.fillStyle=color;cx.lineWidth=1;
 cx.beginPath();cx.moveTo(m.sx,m.sy);cx.lineTo(m.x,m.y);cx.stroke();
 cx.beginPath();cx.arc(m.x,m.y,2.4,0,Math.PI*2);cx.fill();
 cx.font="500 12px Inter,sans-serif";const tw=cx.measureText("Merkur").width;
 const lx=m.side>0?m.x+6:m.x-6-tw,ly=m.y+4,rr=[lx,ly-12,lx+tw,ly+3];
 if(lx>6&&lx+tw<W-6&&ly>90&&ly<H-58&&!labelRects.some(q=>rr[0]<q[2]&&rr[2]>q[0]&&rr[1]<q[3]&&rr[3]>q[1])){
  labelRects.push(rr);cx.fillText("Merkur",lx,ly);
 }
 cx.restore();
}
function drawEclipticReference(x,y,ppa,outer){
 const q=P3([outer*1.3*Math.cos(ORBY),-outer*1.3*Math.sin(ORBY),0]);
 const dx=q[0]*ppa,dy=q[1]*ppa;
 if(!Number.isFinite(dx)||Math.abs(dx)<1)return null;
 cx.save();cx.strokeStyle="rgba(190,213,239,.58)";cx.lineWidth=1;cx.setLineDash([5,6]);
 cx.beginPath();cx.moveTo(x-dx,y-dy);cx.lineTo(x+dx,y+dy);cx.stroke();
 cx.font="11px Inter,sans-serif";
 const text="Ekliptik · Erdbahnebene",tw=cx.measureText(text).width,width=tw+12;
 const lx=Math.max(9,Math.min(W-width-9,x+Math.min(dx*.48,110))),lineY=y+(lx+width*.5-x)*dy/dx,ly=lineY+29;
 cx.restore();
 return ly>90&&ly<H-100?{rect:[lx,ly,lx+width,ly+19],lineY,text}:null;
}
function drawEclipticLabel(label){
 const [x,y,right,bottom]=label.rect,mid=(x+right)/2;
 cx.save();cx.strokeStyle="rgba(190,213,239,.48)";cx.lineWidth=1;
 cx.beginPath();cx.moveTo(mid,label.lineY+3);cx.lineTo(mid,y);cx.stroke();
 cx.fillStyle="rgba(8,15,32,.92)";cx.fillRect(x,y,right-x,bottom-y);
 cx.font="11px Inter,sans-serif";cx.fillStyle="#c2d5ee";cx.fillText(label.text,x+6,y+13);cx.restore();
}
function drawSys(o,p,cl,t){const S=SYS[o.name],avW=IFR.side?IFR.x1-20:W;
const outer=o===SUN?(orbitInner?31:(()=>{const far=Math.max(31,...S.b.filter(b=>!b[8]).map(b=>b[1]*(1+b[3])));return far+(Math.max(31,compactR(far))-far)*compactMix})()):Math.max(...S.b.map(b=>b[1]*(1+b[3])),...(S.r||[]).map(r=>r[1]),cR(o)*3);
const base=Math.min(avW*.46,H*.36)/outer;
sysZoomMax=sysZoomLimit(o,S,avW);if(!focus&&!solarArrival&&sysZt>sysZoomMax)sysZt=sysZoomMax;
const viewScale=base*(.25+.75*cl*cl);
const sunClose=o===SUN&&focus?.sun;
const earthClose=o===SUN&&!sunClose&&focus&&S.b[focus.i][0]==="Erde";
const flight=earthClose?focus.flight:null;
const systemFade=earthClose?(REDUCED.matches?0:flight?1-sceneEase(flight.age/450):1-sceneEase((focus.mul-.06)/.32)):1;
const earthPx=Math.max(2.6,Math.min(4.4,Math.min(avW,H)*.0085));
const sunPxPerZoom=o===SUN?compactSunRadius(viewScale,compactMix,solarRenderRadius(cR(o),viewScale,base,compactMix,earthPx)):0;
if(sunClose){
 const target=Math.min(avW,H)*.15*focus.mul, f=focus.flight;
 if(f){
  const e=REDUCED.matches?1:sceneEase(f.age/1240);
  sysZ=f.r*Math.pow(target/f.r,e)/sunPxPerZoom;
  sysOff=f.off.map(v=>v*(1-e));
  if(e>=1)focus.flight=null;else f.age+=Math.min(35,FDT);
 }else{
  sysZ*=(target/(sunPxPerZoom*sysZ))**ek(.08);
  sysOff=[0,0];
 }
}else if(focus){
 const q=bodyQ(S,focus.i,t),zt=Math.min(W,H)*.15/bRAU(S.b[focus.i])/base*focus.mul;
 if(focus.flight){
  const f=focus.flight;
  if(!f.anchor)f.anchor=[q[0]*viewScale*sysZ+sysOff[0],q[1]*viewScale*sysZ+sysOff[1]];
  const e=REDUCED.matches?1:sceneEase(f.age/1240);
  if(f.earth){
   const natural=bRAU(S.b[focus.i])*base;
   const startSize=natural+(earthPx-natural)*f.mix;
   const frameSize=natural+(earthPx-natural)*compactMix;
   const startRadius=f.z*startSize,endRadius=zt*natural;
   sysZ=startRadius*Math.pow(endRadius/startRadius,e)/frameSize;
  }else sysZ=f.z*Math.pow(zt/f.z,e);
  sysOff=[f.anchor[0]*(1-e)-q[0]*viewScale*sysZ,f.anchor[1]*(1-e)-q[1]*viewScale*sysZ];
  if(e>=1)focus.flight=null;else f.age+=Math.min(35,FDT);
 }else{
  sysZ*=(zt/sysZ)**ek(.08);
  sysOff=[-q[0]*viewScale*sysZ,-q[1]*viewScale*sysZ];
 }
}else if(solarArrival&&o===SUN){
 const f=solarArrival,e=REDUCED.matches?1:sceneEase(f.age/f.duration);
 sysZ=f.from*Math.pow(1/f.from,e);
 if(e>=1)solarArrival=null;else f.age+=Math.min(35,FDT);
}else{
 const k=ek(.12);sysZ*=(sysZt/sysZ)**k;sysOff=[sysOff[0]+(sysOffT[0]-sysOff[0])*k,sysOff[1]+(sysOffT[1]-sysOff[1])*k];
}
const ppa=viewScale*sysZ,B0=sysBasis();GLP.dragBudget=2;
// Für Zeichnungen ohne Kamerabasis (Vorlagen-Kugeln, Ersatz ohne WebGL): Drehung und Kippen der Kamera seit der Startlage
const camYaw=ORBY-SOLAR_CAM0.ORBY,camTl=.32+Math.asin(Math.max(-1,Math.min(1,KT)))-Math.asin(SOLAR_CAM0.KT);
const x=p[0]+sysOff[0],y=p[1]+sysOff[1],big=4*Math.max(W,H);
drawSysBg(cl);cx.globalAlpha=cl;
const inspect=o===SUN&&orbitInspection!==null&&!focus;
const labelQueue=[],bodyBoxes=[];
if(o===SUN&&systemFade>.002){cx.globalAlpha=cl*systemFade;for(const L of drawAsteroidBelts(x,y,ppa)){L.a=cl*systemFade;labelQueue.push(L)}cx.globalAlpha=cl}
const eclipticLabel=inspect&&Math.abs(KT)<.04?drawEclipticReference(x,y,ppa,outer):null;
for(const r of o===SUN?[]:(S.r||[])){const a1=r[0]*ppa,a2=r[1]*ppa;if(a2>big||a2<3)continue;cx.fillStyle="rgba(200,180,150,.09)";cx.beginPath();cx.ellipse(x,y,a2,a2*Math.abs(KT),ROT,0,7);cx.ellipse(x,y,a1,a1*Math.abs(KT),ROT,0,7);cx.fill("evenodd");
if(a2>40){cx.font="12px Inter,sans-serif";const lx=x+a2*Math.cos(ROT)*.72,ly=y+a2*Math.sin(ROT)*.72-a2*Math.abs(KT)*.62,tw=cx.measureText(r[2]).width;if(lx>8&&lx+tw<W-8&&ly>70&&ly<H-90){cx.fillStyle="rgba(220,205,180,.75)";cx.fillText(r[2],lx,ly)}}}

const solarMix=o===SUN?compactMix:0;
const solarSize=radius=>solarRenderRadius(radius,ppa,base,solarMix,earthPx);
const rc=o===SUN?Math.max(focus?1:2.4,compactSunRadius(ppa,solarMix,solarSize(cR(o)))):Math.max(9,cR(o)*ppa);
const bhRadius=o.t==="bh"&&!focus?Math.max(rc,bhOverviewRadius(avW,H)):rc;
if((!focus||o===SUN)&&cl>.5&&systemFade>.55)centralInfoHit=[x,y,Math.max(17,bhRadius),o,o===SUN?rc:0];
const pidx=b=>b[8]?S.b.findIndex(z=>z[0]==b[8]):-1;
const POS=S.b.map((b,i)=>{const q=bodyQ(S,i);return{bx:x+q[0]*ppa,by:y+q[1]*ppa,depth:q[2],br:Math.max(b[6]=="h"?6:b[6]=="w"?2.5:2,o===SUN?solarSize(bRAU(b)):bRAU(b)*ppa)}});
const hideBody=b=>o===SUN&&!focus&&((compactMix>.01&&b[8])||(orbitInner&&b[1]>2&&!b[8]));
const gap=b=>{const pi=pidx(b);if(hideBody(b))return -1;return pi>=0?b[1]*ppa-POS[pi].br:(b[1]+(o===SUN?compactMix*(compactR(b[1])-b[1]):0))*ppa-rc};
S.b.forEach((b,i)=>{const[nm,a,P,e]=b,w=i*2.4+1,alpha=earthClose&&b[8]!=="Erde"?systemFade:1;if(alpha<.002||gap(b)<4||a*(1-e)*ppa>big)return;cx.globalAlpha=cl*alpha;const pi=pidx(b),ox=pi>=0?POS[pi].bx:x,oy=pi>=0?POS[pi].by:y;
cx.strokeStyle=i===sysSel?"rgba(255,217,138,.85)":inspect&&Object.hasOwn(EL,nm)?rgba(b[7],.86):inspect?"rgba(150,175,230,.30)":"rgba(150,175,230,.38)";cx.lineWidth=i===sysSel||inspect&&Object.hasOwn(EL,nm)?1.6:1;cx.setLineDash(b[6]==="d"?[2,4]:b[6]==="c"?[4,4]:[]);cx.beginPath();
const op=orbPts(S,i),pp=b[8]?body3(S,parI(S,b)):[0,0,0];for(let k=0;k<=128;k++){const q=P3([op[k*3]+pp[0],op[k*3+1]+pp[1],op[k*3+2]+pp[2]]);k?cx.lineTo(x+q[0]*ppa,y+q[1]*ppa):cx.moveTo(x+q[0]*ppa,y+q[1]*ppa)}cx.stroke();cx.setLineDash([])});
cx.globalAlpha=cl*systemFade;
if(systemFade>.002&&Math.hypot(x-W/2,y-H/2)-bhRadius*2.6<Math.hypot(W,H)/2){if(o.t=="qso")closeup(o,[x,y],Math.max(14,rc),t);else if(o.t=="bh")closeup(o,[x,y],bhRadius/.42,t,.13+Math.abs(KT)*.37,ROT-.16);else{closeup(o,[x,y],rc,t);if(o===SUN){
// Die Sonne wird wie die Planeten mit WebGL in voller Bildschirmauflösung gezeichnet und steht fest im Raum (Achse nach IAU,
// Drehung in 25,4 Tagen). Sie dreht sich nur mit der Kamera, also genau mit Bahnen, Planeten und Sternhintergrund.
const y0=ORBY-.38,p0=(KT-.55)*1.12;
// Gesichtssonne: dreht von der Lage beim Freischalten aus mit der Kamera und der Eigenrotation
const face=sunClose&&focus.sunTaps>=10&&modelReferenceSun(x,y,rc,ORBY-focus.faceOrby+solarSpin()-focus.faceSpin,Math.asin(Math.max(-1,Math.min(1,KT)))-focus.faceElev);
// Ersatzzeichnungen nur, wenn WebGL fehlt: Lädt nur die Sonnenkarte noch, genügt die schon gezeichnete Scheibe (closeup).
if(!face&&rc>=Math.max(6,Q.glMin)&&!glDraw("Sonne",x,y,rc,[0,0,1],.32+p0,y0,B0)&&GLP.st!==1&&!drawUploadedSkyDesign(cx,"Sonne",x,y,rc,t,-y0-solarSpin(),p0))texSphere("Sonne",x,y,rc,[0,0,1],.32+p0,y0);}}}
const sorted=POS.map((p,i)=>i).sort((a,b)=>POS[b].depth-POS[a].depth),labelRects=o===SUN||!focus&&o.t==="bh"?[[x-bhRadius-3,y-bhRadius-3,x+bhRadius+3,y+bhRadius+3]]:[];
if(eclipticLabel)labelRects.push(eclipticLabel.rect);
sorted.forEach(i=>{const b=S.b[i],alpha=earthClose&&i!==focus.i&&b[8]!=="Erde"?systemFade:1;if(alpha<.002||(o===SUN?hideBody(b):gap(b)<4))return;cx.globalAlpha=cl*alpha;const pos=POS[i],{bx,by,br,depth}=pos;
const bodyExtent=b[0]==="Saturn"?br*2.35:b[0]==="Haumea"&&br>=8?br*1.52:br*1.12;
if(o===SUN&&solarMix<.01&&!focus&&b[0]==="Merkur"){
 const marker=mercuryMarker(pos,x,y,rc,bodyExtent,AU_RS*ppa,bRAU(b)*ppa);
 if(marker===false)return;
 if(marker&&marker.x>=8&&marker.x<=W-8&&marker.y>=8&&marker.y<=H-8){
  drawMercuryMarker(marker,labelRects,b[7]);
  if(alpha>.55)sysHits.push([marker.x,marker.y,i,8,depth]);
  return;
 }
}
const occ=o===SUN&&systemFade>.99?solarOcclusion({...pos,br:bodyExtent},x,y,rc):0;
if(occ===2||bx+bodyExtent<-40||bx-bodyExtent>W+40||by+bodyExtent<-40||by-bodyExtent>H+40)return;
if(occ===1){cx.save();cx.beginPath();cx.rect(0,0,W,H);cx.moveTo(x+rc,y);cx.arc(x,y,rc,0,Math.PI*2);cx.clip("evenodd")}
// Licht: Richtung vom Körper zum Zentralgestirn im Raum (nicht im Bild), gesehen von der einen Systemkamera
const fv=focus&&focus.i===i?focus:null,wp=body3(S,i),wl=Math.hypot(wp[0],wp[1],wp[2])||1;
drawBody(b,i,bx,by,br,t,viewOf(B0,[-wp[0]/wl,-wp[1]/wl,-wp[2]/wl]),B0,camTl,camYaw);
if(fv&&!diveSt?.earth&&br>14&&performance.now()-fv.t0>900){const hm=S.b.some(z=>z[8]==b[0]);cx.font="500 13px Inter,sans-serif";cx.textAlign="center";cx.fillStyle="rgba(200,212,240,.8)";
// Der Hinweis bleibt im freien Bereich: Ist er zu breit (Handy), steht jeder Teil in einer eigenen Zeile.
// Passt er nicht mehr zwischen Planet und Karte, entfällt er, statt über dem Planeten zu stehen.
const hint=b[0]=="Erde"&&st.sel===SUN?"Antippen: hinunter zum Sternenhimmel":fv.tip?"Nochmal tippen: Daten":`Wischen: drehen${hm?" · Herauszoomen: "+(S.b.filter(z=>z[8]==b[0]).length>1?"Monde":"Mond"):""} · Nochmal tippen: Daten`,hR=IFR.side?IFR.x1:W,hMax=Math.min(H-120,IFR.y1-12),hWant=by+br*(b[0]=="Saturn"?1.3:1)+26;
let hLines=cx.measureText(hint).width>hR-24?hint.split(" · "):[hint];if((hLines.length>1||IFR.y1<H)&&hWant+(hLines.length-1)*17>hMax)hLines=[];const hY=Math.min(hMax-(hLines.length-1)*17,hWant);
// Der Hinweis belegt seinen Platz: Mondnamen weichen ihm aus (zuletzt gesetzt, siehe unten).
// Dezenter Hintergrund, damit Bahnlinien den Hinweis nicht durchkreuzen
hLines.forEach((l,k)=>{const hw=cx.measureText(l).width/2,hx=Math.max(12+hw,Math.min(hR-12-hw,bx)),hy=hY+k*17;cx.fillStyle="rgba(3,6,14,.62)";cx.fillRect(hx-hw-6,hy-13,2*hw+12,18);cx.fillStyle="rgba(200,212,240,.85)";cx.fillText(l,hx,hy);labelRects.push([hx-hw-3,hy-14,hx+hw+3,hy+5])});cx.textAlign="left"}
if(o===SUN&&!focus&&b[0]=="Erde"&&!diveSt){cx.strokeStyle="rgba(95,224,255,.8)";cx.lineWidth=1.4;cx.beginPath();cx.arc(bx,by,br+5,0,7);cx.stroke()}
if(i===sysSel&&!focus){cx.strokeStyle="#ffd98a";cx.lineWidth=1.5;cx.beginPath();cx.arc(bx,by,br+6,0,7);cx.stroke()}
if(occ===1)cx.restore();
const ring=b[0]==="Saturn"&&br>=2.5,box=ring?[bx-br*2.3,by-br*1.15,bx+br*2.3,by+br*1.15]:[bx-br-1,by-br-1,bx+br+1,by+br+1];if(occ!==2)bodyBoxes.push(box);
if((occ===0||Math.hypot(bx-x,by-y)>=rc)&&(gap(b)>13||i===sysSel))labelQueue.push({t:b[0],bx,by,br,box,ring,a:cl*alpha,pri:i===sysSel||fv?0:b[8]?3:b[6]==="p"?1:2});
if(alpha>.55)sysHits.push([bx,by,i,bodyExtent,depth])});
/* Beschriftungen zuletzt: Kein Körper übermalt sie, und sie weichen Körpern, Ringen, Hinweisen und einander aus.
   Reihenfolge: Auswahl, Planeten, Zwergplaneten und Gürtel, Monde. Passt ein Name nirgends, entfällt er. */
labelQueue.sort((a,b)=>(a.pri??2)-(b.pri??2));
const overlaps=(r,list,skip)=>list.some(q=>q!==skip&&r[0]<q[2]&&r[2]>q[0]&&r[1]<q[3]&&r[3]>q[1]);
// Unten liegen Zeitleiste und (im Sonnensystem) die Reihe der Himmelskörper über der Karte
const labelBottom=H-(document.querySelector(".bar").offsetHeight||68)-(o===SUN&&!$("sysbar").hidden?$("sysbar").offsetHeight+7:0)-8;
cx.textBaseline="alphabetic";cx.textAlign="left";
// Im Einstieg erscheinen Namen, Maßstab und Hinweis erst, wenn das System groß genug ist
const introK=JR.intro?Math.max(0,Math.min(1,(sysZ-.3)/.45)):1;
for(const L of labelQueue){if(introK<=0)break;
 cx.font=L.belt?"600 11px system-ui,sans-serif":"500 12px Inter,sans-serif";const tw=cx.measureText(L.t).width;
 let cands;
 if(L.belt)cands=L.cands;
 else{const {bx,by}=L,sx=L.ring?L.br*2.3:L.br,sy=L.ring?L.br*1.15:L.br;cands=[[bx+sx+5,by-sy-4],[bx-tw-sx-5,by-sy-4],[bx+sx+5,by+sy+13],[bx-tw-sx-5,by+sy+13],[bx+sx+6,by+4],[bx-tw-sx-6,by+4]]}
 for(const [lx,ly] of cands){
  const rr=L.belt?[lx-4,ly-11,lx+tw+4,ly+4]:[lx-1,ly-12,lx+tw+1,ly+3];
  if(rr[0]<6||rr[2]>W-6||ly<120||rr[3]>labelBottom||overlaps(rr,labelRects)||overlaps(rr,bodyBoxes,L.box))continue;
  labelRects.push(rr);cx.globalAlpha=L.a*introK;
  if(L.belt){cx.fillStyle="#091225e0";cx.fillRect(rr[0],rr[1],rr[2]-rr[0],rr[3]-rr[1]);cx.fillStyle=L.color}else cx.fillStyle="rgba(235,240,250,.92)";
  cx.fillText(L.t,lx,ly);break;
 }
}
cx.globalAlpha=cl*introK;
if(eclipticLabel)drawEclipticLabel(eclipticLabel);
const km=110/ppa*AU_KM,useKm=km<.02*AU_KM,L=useKm?niceLen(km):niceLen(110/ppa),lp=useKm?L/AU_KM*ppa:L*ppa,sx=16,sy=H-(document.querySelector(".bar").offsetHeight||68)-(o===SUN&&!$("sysbar").hidden?$("sysbar").offsetHeight+7:0)-32;
if(o!==SUN||compactMix<.01){cx.strokeStyle="rgba(235,240,250,.8)";cx.lineWidth=1.5;cx.beginPath();cx.moveTo(sx,sy);cx.lineTo(sx+lp,sy);cx.moveTo(sx,sy-4);cx.lineTo(sx,sy+4);cx.moveTo(sx+lp,sy-4);cx.lineTo(sx+lp,sy+4);cx.stroke();
cx.fillStyle="rgba(235,240,250,.85)";cx.font="12px Inter,sans-serif";cx.fillText(useKm?nf(L)+" km":`${L<1?nf(L,4):nf(L)} AE`,sx,sy+16)}else if(systemFade>.002){cx.globalAlpha=cl*systemFade*introK;cx.font="11px Inter,sans-serif";cx.fillStyle="#aabbd5";{const full="Kompakte Übersicht · Abstände und Größen gestaucht";cx.fillText(cx.measureText(full).width>W-sx-84?"Kompakte Übersicht · gestaucht":full,sx,sy+8)}}
cx.globalAlpha=1}
const fau=a=>(a<.1?nf(a,4):a<10?nf(a,2):nf(a))+" AE",fdi=b=>b[6]=="m"?fkm(b[1]*AU_KM):fau(b[1]);
const fP=d=>d<2?nf(d*24,1)+" Std.":d<1000?nf(d,1)+" Tage":nf(d/365.25,d>36500?0:1)+" Jahre";
function sysHtml(o){const S=SYS[o.name];if(!S)return o.t=="star"?`<p class="hint">In dieser Karte sind keine Planeten oder Begleitsterne erfasst.</p>`:"";
const rings=(S.r||[]).map(r=>`${r[2]}: ${nf(r[0],1)}–${nf(r[1])} AE`).join(" · ");
return `<h3 class="sh">${S.b.length?(o===SUN?"Planeten, Zwergplaneten und Monde":hasConfirmedPlanet(o)?"Planeten und Begleiter":S.b.some(b=>b[6]==="c")?"Planetenkandidaten und Begleiter":"Begleiter"):"Umgebung"}</h3>${S.note?`<p class="hint">${esc(S.note)}</p>`:""}<div class="list sys">${(()=>{const o=[];S.b.forEach((b,i)=>{if(!b[8]){o.push(i);S.b.forEach((m,j)=>{if(m[8]===b[0])o.push(j)})}});return o})().map(i=>{const b=S.b[i];return`<button data-i="${i}"${b[8]?' class="moon"':""}><span><span class="dot" style="background:${b[7]}"></span>${esc(b[0])}</span><small>${exoOrbitLabel(S,b,"a",fdi(b))} · ${exoOrbitLabel(S,b,"p",fP(b[2]))}</small></button>`}).join("")}</div>${rings?`<p class="hint">${esc(rings)}</p>`:""}<p class="hint">Planet antippen öffnet die Nahansicht. Ein Finger dreht ${o===SUN?"das Sonnensystem":"das System"} um ${o===SUN?"die Sonne":"seine Mitte"} und kippt es bis zur Drauf- oder Untersicht (am Computer auch Pfeiltasten); zwei Finger oder das Mausrad zoomen. ${o===SUN?"Unter Ansicht schaltest du zwischen kompakter Übersicht und echten Abständen um; „Bahnneigungen“ zeigt die Bahnen von der Kante der Erdbahnebene.":"Abstände im echten Maßstab; ganz herauszoomen führt zurück zum Himmel."} Positionen und Drehung folgen der eingestellten Zeit – mit dem Zeitraffer (▶ in der Zeitleiste) siehst du sie kreisen.</p>`}
function bodyHtml(S,b){const lm=b[1]*8.317,pl=PLD[b[0]],profile=PLANET_PROFILES[b[0]],rows=[["Art",profile?.type||KL[b[6]]],["Masse",S!==SYS.Sonne&&b[6]==="c"?"Nicht gesichert (Kandidat)":b[5]]];
if(S===SYS.Sonne&&(EL[b[0]]||b[0]==="Mond"))rows.push(["Bahnneigung",nf(elems(b[0]).I/D,2)+"° zur Ekliptik"]);else if(S===SYS.Sonne&&b[6]==="d"&&DWARF_ORBITS[b[0]])rows.push(["Bahnneigung",nf(DWARF_ORBITS[b[0]].I,1)+"° zur Ekliptik"]);if(profile)rows.push(...planetInfoRows(b[0]));else if(pl)rows.push(["Durchmesser",pl[0]]);else if(b[4]&&(b[6]=="s"||b[6]=="w"))rows.push(["Durchmesser","≈ "+fkm(b[4]*2*696000)]);else if(S!==SYS.Sonne&&b[6]==="p"&&exoField(b,"r"))rows.push(["Radius",nf(exoField(b,"r")[0],3)+" Erdradien"]);
if(!profile)rows.push([b[8]?"Abstand zur "+b[8]:b[6]==="d"?"Mittlerer Bahnradius":S!==SYS.Sonne&&b[6]==="p"?"Große Halbachse":"Abstand",exoOrbitLabel(S,b,"a",fdi(b))]);rows.push(["Lichtlaufzeit",exoOrbitLabel(S,b,"a",lm<1?nf(lm*60,1)+" s":lm<60?nf(lm,1)+" Min.":lm<1440?nf(lm/60,1)+" Std.":nf(lm/1440,1)+" Tage")],["Umlaufzeit",exoOrbitLabel(S,b,"p",fP(b[2]))]);
if(b[3]>.3&&(S===SYS.Sonne||b[6]!=="p"||exoField(b,"e")))rows.push(["Bahnform",`stark elliptisch (e = ${nf(b[3],2)})`]);
if(pl){if(pl[2])rows.push(["Rotationsperiode",pl[2]]);if(!profile&&pl[1])rows.push(["Monde",pl[1]]);if(!profile&&pl[3])rows.push(["Temperatur",pl[3]])}
// Daten und Beschreibung stehen in .factCols: auf breiten Karten nebeneinander, sonst untereinander (sternhimmel.css)
const facts=`<dl>${rows.map(r=>`<dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd>`).join("")}</dl>`,text=profile?planetFactsBody(b[0]):pl?`<p>${esc(pl[4])}</p>`:"";
return `${text?`<div class="factCols">${facts}<div class="factText">${text}</div></div>`:facts}${bodySourceHint(S,b)}${b[0]==="Erde"?'<p class="hint">Tippe die Erde erneut an, um den Sternenhimmel zu öffnen.</p><div class="row"><button type="button" class="chip" id="earthSky">Sternenhimmel von hier ansehen</button><button type="button" class="chip" data-model="live">Satelliten live</button></div>':""}${S!==SYS.Sonne&&externalBodySpec(st.sel,b)?'<button type="button" class="chip" id="outsideBodyDetail" style="margin:10px 6px 0 0">3D-Nahansicht</button>':""}<button class="chip" id="sdBack" style="margin-top:10px">‹ Zurück zum System</button>`}
function showStats(){compactInfo(false);const sd=document.getElementById("sd");if(sd){sd.classList.remove("flash");void sd.offsetWidth;sd.classList.add("flash");info.scrollTop=0}if(focus)focus.tip=1}
function selBody(i){if(!st.sel||!SYS[st.sel.name]?.b[i]||diveSt)return;
const same=focus&&focus.i===i;
if(same&&st.sel===SUN&&SYS.Sonne.b[i][0]==="Erde"){dive();return}
if(info.hidden)showInfo(st.sel);if(same){showStats();return}solarArrival=null;sysSel=i;focus={i,t0:performance.now(),flight:{age:0,z:sysZ,anchor:null,earth:st.sel===SUN&&SYS.Sonne.b[i][0]==="Erde",mix:compactMix},mul:1};
const S=SYS[st.sel.name],b=S.b[i],sd=document.getElementById("sd");
if(!REDUCED.matches)focusShow(b[0],KL[b[6]]+" · "+(b[8]||(st.sel===SUN?"Sonnensystem":st.sel.name)),[exoOrbitLabel(S,b,"a",fdi(b)),"Umlauf "+exoOrbitLabel(S,b,"p",fP(b[2])),b[5]],3400);
{const sb=info.querySelector(".head .sub"),h2=info.querySelector(".head h2"),kd=info.querySelector(".head .kind");if(h2){info.dataset.h2=info.dataset.h2||h2.textContent;info.dataset.kd=info.dataset.kd||kd.textContent;h2.textContent=b[0];kd.textContent=KL[b[6]]+" · "+(b[8]||st.sel.name)}if(sb)sb.textContent=`${exoOrbitLabel(S,b,"a",fdi(b))} · Umlauf ${exoOrbitLabel(S,b,"p",fP(b[2]))} · ${b[5]}`}
info.querySelectorAll(".sys button").forEach(x=>x.classList.toggle("on",+x.dataset.i===i));info.querySelectorAll("#ih>.b3btn").forEach(x=>x.hidden=true);
if(sd){sd.innerHTML=bodyHtml(S,b);info.scrollTop=0}const primary=document.getElementById("infoPrimary");if(primary)primary.hidden=true;infoSwap(!info.hidden);sysBack.hidden=false;if(S!==SYS.Sonne)externalBodyOpen(st.sel,b)}
function tapSun(radius){
 if(!focus?.sun){
  solarArrival=null;
  sysSel=null;
  showInfo(SUN);
  focus={sun:true,sunTaps:1,mul:1,flight:{age:0,r:Math.max(1,radius),off:[...sysOff]}};
  sysBack.hidden=false;
 }else{
  if(info.hidden)showInfo(SUN);
  if(focus.sunTaps<10&&++focus.sunTaps>=6)modelAssets();
  if(focus.sunTaps===10&&focus.faceSpin==null){
   focus.faceSpin=solarSpin();focus.faceOrby=ORBY;focus.faceElev=Math.asin(Math.max(-1,Math.min(1,KT)));
  }
  // Wie bei den Planeten: Der erste Tipp fliegt hin und lässt die Karte kompakt (Platz zum Drehen), jeder weitere zeigt die Daten.
  compactInfo(false);
 }
}
function unfocus(anim){focusHide();focus=null;sysSel=null;sysBack.hidden=true;info.querySelectorAll("#ih>.b3btn").forEach(x=>x.hidden=false);info.querySelectorAll(".sys button").forEach(x=>x.classList.remove("on"));const sd=document.getElementById("sd");if(sd)sd.innerHTML="";const primary=document.getElementById("infoPrimary");if(primary)primary.hidden=false;
const sb=info.querySelector(".head .sub");if(sb&&info.dataset.sub)sb.textContent=info.dataset.sub;const h2=info.querySelector(".head h2"),kd=info.querySelector(".head .kind");if(h2&&info.dataset.h2){h2.textContent=info.dataset.h2;kd.textContent=info.dataset.kd;infoSwap(!info.hidden)}delete info.dataset.h2;delete info.dataset.kd;
if(anim){sysZt=1;sysOffT=[0,0]}else{sysZt=sysZ;sysOffT=[...sysOff]}}
function leaveSys(){unfocus(false);sysZt=sysZ;sysOffT=[...sysOff];st.track=false;st.tfov=18}
info.addEventListener("click",e=>{const b=e.target.closest(".sys button");if(b){selBody(+b.dataset.i);return}if(e.target.closest("#earthSky")){dive();return}if(e.target.closest("#outsideBodyDetail")&&focus){const host=st.sel;externalBodyOpen(host,SYS[host?.name]?.b[focus.i]);return}if(e.target.closest("#sdBack"))unfocus(true)});
sysBack.onclick=()=>unfocus(true);

/* ---------- Eingabe ---------- */
const ptr=new Map();let down=null,pair0=null,vel=[0,0],lastMv=0;
const CAM_THRESHOLD={mouse:4,pen:5,touch:8};
const clampCam=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
const turnDelta=a=>Math.atan2(Math.sin(a),Math.cos(a));
const SKY_MAX_FOV=130,SOLAR_MIN_ZOOM=.45;
const ZOOM_EDGE={
 wheel:{gap:210,wait:190,force:.74,lastMin:.031},
 pinch:{gap:420,wait:150,force:.53,lastMin:.004},
 step:{gap:950,wait:0,force:.60,lastMin:.01}
};
const zoomEdge={source:null,start:0,last:0,force:0,visual:0};
function resetZoomEdge(source){
 if(source&&zoomEdge.source!==source)return;
 zoomEdge.source=null;zoomEdge.force=0;zoomEdge.last=0;zoomEdge.start=0;
}
function edgeZoom(f,source,now=performance.now()){
 const rule=ZOOM_EDGE[source];
 if(!rule)return;
 if(zoomEdge.source!==source||now-zoomEdge.last>rule.gap){
  resetZoomEdge();zoomEdge.source=source;zoomEdge.start=now;
 }
 const push=-Math.log(f);zoomEdge.last=now;
 zoomEdge.force=Math.min(rule.force,zoomEdge.force+push);
 if(now-zoomEdge.start>=rule.wait&&zoomEdge.force>=rule.force&&push>=rule.lastMin){
  resetZoomEdge();zoomEdge.visual=0;ascend();
 }
}
function zoomEdgeFrame(now,dt){
 if(zoomEdge.source&&(st.sel||st.tfov<SKY_MAX_FOV-.1||!mainCameraActive()||now-zoomEdge.last>ZOOM_EDGE[zoomEdge.source].gap))resetZoomEdge();
 const target=zoomEdge.source?Math.pow(zoomEdge.force/ZOOM_EDGE[zoomEdge.source].force,.73):0;
 if(REDUCED.matches){zoomEdge.visual=0;return 0}
 zoomEdge.visual+=(target-zoomEdge.visual)*(1-Math.exp(-dt/(target>zoomEdge.visual?57:96)));
 if(zoomEdge.visual<.001&&!target)zoomEdge.visual=0;
 return zoomEdge.visual*5;
}
function camStop(){vel=[0,0];camFlightCancel()}
function camClear(clearEdge=true){ptr.clear();down=pair0=null;camStop();if(clearEdge)resetZoomEdge()}
function readPair(){
  const [a,b]=ptr.values();if(!b)return null;
  const dx=b[0]-a[0],dy=b[1]-a[1];
  return {x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,d:Math.hypot(dx,dy),a:Math.atan2(dy,dx)};
}
function solarForegroundAt(x,y){
  for(let i=sysHits.length-1;i>=0;i--){
    const h=sysHits[i];
    if(h[4]<=0&&Math.hypot(h[0]-x,h[1]-y)<=h[3])return h[2];
  }
  return null;
}
function mainCameraActive(){return !BH3.full&&[$("lab"),$("modelView"),mapEl,galEl,szEl,cvEl,tourEl].every(el=>el.hidden)}
/* ---------- Kamera im System: ein Drehpunkt, klare Grenzen ----------
   Im Sonnensystem (und in jedem anderen Planetensystem) gibt es genau eine Kamera. Sie umkreist immer das, was gerade
   angewählt ist: in der Übersicht die Sonne bzw. den Stern, in der Nahansicht den Planeten oder die Sonne. Das Objekt bleibt
   dabei in der Bildmitte, freies Verschieben gibt es nicht. So dreht ein Wisch nie um etwas, das man gerade nicht ansieht.
   · Ein Finger (Maus, Pfeiltasten): waagrecht um die Achse senkrecht zur Bahnebene drehen, senkrecht kippen, schräg beides.
     Das Kippen endet bei Draufsicht und Untersicht; das Bild steht nie auf dem Kopf, deshalb kehrt sich keine Richtung um.
   · Die Szene folgt dem Finger wie ein Globus, den man anfasst (wie in den übrigen 3D-Ansichten).
   · Zwei Finger, Mausrad, +/−: nur zoomen, immer zum Drehpunkt. Der Zoom hat Grenzen, die aus dem Inhalt folgen:
     Übersicht von „ganzes System“ bis „innerste Bahn füllt das Bild“, Nahansicht von „Körper füllt gut 4/5 der kurzen
     Bildseite“ bis „Mondsystem passt ins Bild“; dort bleibt die Nahansicht stehen. Nur aus der Sonne geht es in die Übersicht. */
const sysCam=()=>sysMode()&&st.fov<12;
cv.addEventListener("pointerdown",e=>{
  if(!mainCameraActive()||e.button!==0||ptr.size>=2)return;
  closePanels();st.goto=null;camStop();lastMv=performance.now();
  cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY]);
  if(ptr.size===1){
    resetZoomEdge();
    down={x:e.clientX,y:e.clientY,limit:CAM_THRESHOLD[e.pointerType]??6,drag:false,multi:false};
  }
  else if(down){down.multi=true;down.drag=true;pair0=readPair()}
});
cv.addEventListener("pointermove",e=>{
  const old=ptr.get(e.pointerId);if(!old)return;
  let dx=e.clientX-old[0],dy=e.clientY-old[1];
  ptr.set(e.pointerId,[e.clientX,e.clientY]);
  if(ptr.size===2){
    const p=readPair(),q=pair0;pair0=p;
    if(!q||q.d<10||p.d<10)return;
    const zoom=Math.abs(p.d-q.d)>.12?clampCam(p.d/q.d,.78,1.28):1;
    // Im System zoomen zwei Finger nur, und zwar zum Drehpunkt: kein Verschieben, kein Kippen, kein Rollen nebenbei.
    if(sysCam()){if(zoom!==1)zoomBy(zoom,null,null,"pinch");return}
    const mx=p.x-q.x,my=p.y-q.y;
    if(mx||my)pan(mx,my);
    if(zoom!==1)zoomBy(zoom,p.x,p.y,"pinch");
    return;
  }
  if(!down)return;
  if(!down.drag){
    dx=e.clientX-down.x;dy=e.clientY-down.y;
    const d=Math.hypot(dx,dy);if(d<=down.limit)return;
    const keep=(d-down.limit)/d;dx*=keep;dy*=keep;down.drag=true;
  }
  // Keine Achsensperre: Jeder Wisch dreht und kippt zugleich, in jede Richtung und während derselben Geste beliebig wechselnd.
  pan(dx,dy);
  const now=performance.now(),dt=clampCam(now-lastMv,8,90);lastMv=now;
  if(e.pointerType==="touch"&&!down.multi&&!REDUCED.matches)
    vel=[vel[0]*.55+clampCam(dx/dt,-.7,.7)*.45,vel[1]*.55+clampCam(dy/dt,-.7,.7)*.45];
});
function releaseCamera(e,cancelled){
  if(!ptr.has(e.pointerId))return;
  ptr.delete(e.pointerId);pair0=null;resetZoomEdge("pinch");
  if(cancelled||!down||down.multi||performance.now()-lastMv>75||!down.drag)camStop();
  if(cancelled&&!ptr.size){camClear();return}
  if(!ptr.size){
    const tap=down&&!down.multi&&!down.drag&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<=down.limit;
    down=null;if(tap)pick(e.clientX,e.clientY);
  }
}
cv.addEventListener("pointerup",e=>releaseCamera(e,false));
cv.addEventListener("pointercancel",e=>releaseCamera(e,true));
cv.addEventListener("lostpointercapture",e=>releaseCamera(e,true));
addEventListener("blur",camClear);
document.addEventListener("visibilitychange",()=>{if(document.hidden)camClear()});
cv.addEventListener("wheel",e=>{
  if(!mainCameraActive()||!e.deltaY||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
  e.preventDefault();camStop();
  const unit=e.deltaMode===1?16:e.deltaMode===2?Math.max(1,H):1;
  zoomBy(Math.exp(clampCam(-e.deltaY*unit,-115,115)*.00165),e.clientX,e.clientY,"wheel");
},{passive:false});
/* Drehen und Kippen. Die Höhe über der Bahnebene wird als KT = sin(Höhe) gespeichert und bleibt zwischen −90° (Untersicht)
   und +90° (Draufsicht). Waagrecht dreht ORBY um die Achse senkrecht zur Bahnebene; das Rollen im Bild (ROT) ändert
   ein Wisch nie. Vorzeichen: Wisch nach rechts schiebt die vordere Seite nach rechts, Wisch nach unten schiebt sie nach unten. */
const ORBIT_RATE=.006,ORBIT_TILT=.85;
function orbitBy(dx,dy){
 if(Math.abs(dy)>.15)leaveOrbitInspection(false);if(!orbitInspection)orbitTarget=null;
 rollTarget=null;
 ORBY=turnDelta(ORBY+dx*ORBIT_RATE);
 if(dy){const e=Math.asin(clampCam(KT,-1,1))+dy*ORBIT_RATE*ORBIT_TILT;KT=Math.sin(clampCam(e,-Math.PI/2,Math.PI/2))}
}
// Größter Zoom der Übersicht: Die innerste Planetenbahn füllt dann etwa die kürzere Bildseite. Gerechnet für den
// Zielzustand von „Kompakte Abstände“ und „Innere Planeten“, damit eine laufende Überblendung die Grenze nicht verschiebt.
function sysZoomLimit(o,S,avW){
 const mix=o===SUN&&orbitCompact&&!orbitInner?1:0,cr=r=>r+mix*(compactR(r)-r),planets=S.b.filter(b=>!b[8]);
 const outer=o===SUN?(orbitInner?31:(()=>{const far=Math.max(31,...planets.map(b=>b[1]*(1+b[3])));return far+(Math.max(31,compactR(far))-far)*mix})()):Math.max(...S.b.map(b=>b[1]*(1+b[3])),...(S.r||[]).map(r=>r[1]),cR(o)*3);
 const inner=planets.filter(b=>!(o===SUN&&orbitInner&&b[1]>2)).map(b=>o===SUN?cr(b[1]):b[1]).filter(r=>r>0);
 if(!inner.length)return 8;
 return Math.max(2,.45*Math.min(avW,H)*outer/(Math.min(...inner)*Math.min(avW*.46,H*.36)));
}
// Zoombereich der Nahansicht als Vielfaches der Startgröße (dort hat der Körper 15 % der kurzen Bildseite als Radius):
// höchstens FOCUS_MAX (gut 4/5 der kurzen Seite als Durchmesser), mindestens so weit, dass alle Monde des Planeten ins Bild
// passen (äußerste Mondbahn etwa 70 % der kurzen Bildseite); bei einem Mond so weit, dass sein Planet zu sehen ist.
// An der unteren Grenze ist Schluss: Herauszoomen springt nicht zur Übersicht, man soll in Ruhe einen Mond antippen können.
// Zurück geht es mit „‹ System“ oder „Sonne“ in der Leiste. Nur die Sonne geht weiter in die Übersicht über (gleicher Drehpunkt).
const FOCUS_MAX=2.8;
// Nach dem Wechsel von der Nahansicht zur Übersicht schluckt die Kamera den Rest derselben Zoomgeste (Finger, Mausrad),
// sonst schrumpft die Übersicht im selben Zug gleich weiter. Jedes geschluckte Ereignis verlängert die Pause.
let zoomHold=0;
function focusZoomRange(){
 if(!focus||focus.sun)return[.05,FOCUS_MAX];
 const S=SYS[st.sel.name],b=S.b[focus.i],moons=S.b.filter(z=>z[8]===b[0]);
 const far=moons.length?Math.max(...moons.map(z=>z[1]*(1+z[3]))):b[8]?b[1]*(1+b[3]):0;
 return[far?Math.min(.1,2.4*bRAU(b)/far):.1,FOCUS_MAX];
}
function pan(dx,dy){if(diveSt||ascSt)return;if(solarArrival){solarArrival=null;sysZt=sysZ;}if(sysCam()){orbitBy(dx,dy);return}
if(st.sel)st.track=false;st.goto=null;evFollow=null;const k=st.fov/H;st.az=(st.az-dx*k+360)%360;st.alt=Math.max(-85,Math.min(89.5,st.alt+dy*k))}
function zoomBy(f,px,py,source="step"){if(!mapEl.hidden||diveSt||ascSt)return;
if(solarArrival){solarArrival=null;sysZt=sysZ;}
if(sysMode()){if(st.tfov>3){st.tfov=2.2;st.track=true}
const now=performance.now();if(now<zoomHold){zoomHold=now+260;return}
// Nahansicht: Grenzen statt beliebig nah oder fern. Nur aus der Sonne führt Herauszoomen in die Übersicht.
if(focus){const [lo,hi]=focusZoomRange(),m=focus.mul*f;if(focus.sun&&f<1&&m<lo){unfocus(true);zoomHold=now+260;return}focus.mul=Math.min(hi,Math.max(Math.min(lo,focus.mul),m));return}
// Übersicht: immer zur Mitte, also zum Drehpunkt; der Versatz bleibt null
const raw=sysZt*f;if(st.sel!==SUN&&raw<.45){leaveSys();return}
sysZt=Math.min(sysZoomMax,Math.max(st.sel===SUN?SOLAR_MIN_ZOOM:.45,raw));sysOffT=[0,0];return}
if(!st.sel&&st.tfov>=SKY_MAX_FOV-.01&&st.fov>=SKY_MAX_FOV-.5&&f<1){edgeZoom(f,source);return}resetZoomEdge();
const easing=f<1&&st.tfov>st.fov+.5,of=easing?st.tfov:st.fov,nv=Math.max(.8,Math.min(SKY_MAX_FOV,of/f));if(easing)st.tfov=nv;else st.fov=st.tfov=nv;
if(f>1&&st.sel&&SYS[st.sel.name]&&nv<14&&st.sel.p&&Math.hypot(st.sel.p[0]-CX,st.sel.p[1]-CY)<Math.min(W,H)*.3){st.tfov=2.2;st.track=true;sysZ=sysZt=.6;return}
const fe=of/nv;if(!easing&&px!=null&&fe!=1&&!(st.sel&&st.track))pan(-(px-CX)*(fe-1),-(py-CY)*(fe-1))}
function pick(x,y){
if(diveSt||ascSt)return;if(arrowHit&&Math.hypot(arrowHit[0]-x,arrowHit[1]-y)<36){st.track=true;return}
if(sysMode()&&st.fov<12){
 const c=centralInfoHit?.[3]===st.sel?centralInfoHit:null,cd=c?Math.hypot(x-c[0],y-c[1]):Infinity,onSun=!!(c?.[4]&&cd<=c[4]);
 // Monde sind nur wählbar, wenn ihr Planet (oder ein Nachbarmond) gerade in der Nahansicht ist. Sonst zählt der Tipp für den
 // Planeten: Aus der Ferne stehen Mond und Planet fast aufeinander, und wer die Erde meint, soll nicht beim Mond landen.
 const S=SYS[st.sel.name],fb=focus&&!focus.sun?S.b[focus.i]:null,home=fb?fb[8]||fb[0]:null;
 const target=i=>{const z=S.b[i];return z[8]&&z[8]!==home?parI(S,z):i};
 if(onSun){
  const front=solarForegroundAt(x,y);if(front!==null){selBody(target(front));return}
  tapSun(c[4]);return;
 }
 // Liegt der Tipp auf einem Körper, gewinnt der vorderste (ein Mond vor seinem Planeten); sonst der nächste Rand im Umkreis von 22 px.
 let b=null,bd=22,front=null,fd=Infinity;for(const h of sysHits){const d=Math.hypot(h[0]-x,h[1]-y)-h[3];if(d<=0&&h[4]<fd){fd=h[4];front=h[2]}if(d<bd){bd=d;b=h[2]}}
 if(front!==null){b=front;bd=Math.min(bd,0)}
 if(c&&cd<=c[2]&&(c[4]?b===null||bd>Math.max(0,cd-c[4]):info.hidden)){if(c[4])tapSun(c[4]);else showInfo(st.sel);return}
 // Ein Tipp ins Leere lässt die Nahansicht stehen (ein knapp verfehlter Mond soll nicht zur Übersicht springen).
 if(b!==null)selBody(target(b));return
}
let best=null,bd=22;for(const o of hits){if(st.real&&altaz(o.v)[0]<0)continue;const d=Math.hypot(o.p[0]-x,o.p[1]-y)-(o.t!="star"?4:0)+(o.t=="star"&&o.mag>4?6:0)+(o.dim?10:st.hl?-6:0);if(d<bd){bd=d;best=o}}if(best)select(best);else if(st.sel)deselect();else if(st.lay.lines||st.lay.cnames){const id=conAt(x,y);if(id)openCon(id)}}

/* ---------- Minikarte ---------- */
const mm=document.getElementById("mm"),mmx=mm.getContext("2d");let mmOn=true,mmShown=null;try{mmOn=localStorage.getItem("sky-mm")!=="0"}catch(e){}
let mmLast=0;function drawMM(){const show=mmOn&&!sysMode();if(show!==mmShown){mm.style.display=show?"block":"none";mmShown=show}if(!show)return;if(performance.now()-mmLast<100)return;mmLast=performance.now();
const S=mm.clientWidth,dp=Math.min(devicePixelRatio||1,2);if(mm.width!==Math.round(S*dp)){mm.width=mm.height=Math.round(S*dp)}mmx.setTransform(dp,0,0,dp,0,0);
const c=S/2,R=S/2-2,HR=R*.84,rr=a=>Math.min(R,(90-a)/90*HR),pt=(a,z)=>{const r=rr(a);return[c+r*Math.sin(z*D),c-r*Math.cos(z*D)]};
mmx.clearRect(0,0,S,S);mmx.fillStyle="rgba(8,12,28,.9)";mmx.beginPath();mmx.arc(c,c,R,0,7);mmx.fill();
mmx.fillStyle="rgba(26,20,12,.85)";mmx.beginPath();mmx.arc(c,c,R,0,7);mmx.arc(c,c,HR,0,7,true);mmx.fill();
mmx.strokeStyle="rgba(130,160,210,.22)";mmx.lineWidth=1;[30,60].forEach(a=>{mmx.beginPath();mmx.arc(c,c,rr(a),0,7);mmx.stroke()});mmx.strokeStyle="rgba(130,160,210,.6)";mmx.beginPath();mmx.arc(c,c,HR,0,7);mmx.stroke();
const hf=Math.min(170,2*Math.atan(Math.tan(st.fov*D/2)*W/H)/D),a1=Math.min(90,st.alt+st.fov/2),a2=Math.max(-12,st.alt-st.fov/2);
mmx.fillStyle="rgba(95,224,255,.2)";mmx.strokeStyle="rgba(95,224,255,.9)";mmx.beginPath();
if(a1>=90)mmx.arc(c,c,rr(a2),0,7);else{const s0=(st.az-hf/2-90)*D,s1=(st.az+hf/2-90)*D;mmx.arc(c,c,rr(a2),s0,s1);mmx.arc(c,c,rr(a1),s1,s0,true);mmx.closePath()}mmx.fill();mmx.stroke();
for(const o of OBJ){if(o.t!="star"||o.mag>1.6)continue;const[a,z]=altaz(o.v);if(a<-8)continue;const p=pt(a,z);mmx.fillStyle="rgba(230,236,255,.85)";mmx.fillRect(p[0]-.8,p[1]-.8,1.6,1.6)}
{const[a,z]=altaz(SUN.v);if(a>-12){const p=pt(a,z);mmx.fillStyle="#ffd98a";mmx.beginPath();mmx.arc(p[0],p[1],3.2,0,7);mmx.fill()}}
if(st.sel&&st.sel!==SUN){const[a,z]=altaz(st.sel.v),p=pt(Math.max(a,-12),z);mmx.strokeStyle=col(st.sel);mmx.lineWidth=1.6;mmx.beginPath();mmx.arc(p[0],p[1],4,0,7);mmx.stroke()}
const vp=pt(st.alt,st.az);mmx.fillStyle="#5fe0ff";mmx.beginPath();mmx.arc(vp[0],vp[1],2.6,0,7);mmx.fill();
mmx.font="600 10px Sora,sans-serif";mmx.textAlign="center";mmx.textBaseline="middle";[["N",0],["O",90],["S",180],["W",270]].forEach(([n,z])=>{const r=(HR+R)/2;mmx.fillStyle=n=="N"?"#ffd98a":"rgba(200,210,235,.85)";mmx.fillText(n,c+r*Math.sin(z*D),c-r*Math.cos(z*D))})}
mm.addEventListener("pointerdown",e=>{e.stopPropagation();closePanels();const r=mm.getBoundingClientRect(),c=r.width/2,HR=(c-2)*.84,x=e.clientX-r.left-c,y=e.clientY-r.top-c;
st.az=(Math.atan2(x,-y)/D+360)%360;st.alt=Math.max(-10,Math.min(89.5,90-Math.hypot(x,y)/HR*90));vel=[0,0];if(st.sel)st.track=false});

/* ---------- Panels & Menü ---------- */
const $=id=>document.getElementById(id);
const panels=[...document.querySelectorAll(".panel")];
const panelButtons=[...document.querySelectorAll("button[data-p]")];
/* Hauptfenster hängen an einem Knopf der Leisten. Unterseiten haben ein Zuhause,
   merken sich aber, aus welchem Fenster sie geöffnet wurden, damit „Zurück“ dorthin führt. */
const PANEL_ROOTS=new Set(["p-search","p-time","p-loc","p-events","p-layers","p-menu","p-settings"]);
const PANEL_HOME={"p-hl":"p-layers","p-legend":"p-layers","p-design":"p-layers","p-tonight":"p-menu","p-wissen":"p-menu","p-lernen":"p-menu","p-planeten":"p-menu","p-about":"p-settings","p-keys":"p-settings"};
const PANEL_SHORT={"p-layers":"Ansicht","p-menu":"Entdecken","p-settings":"Einstellungen","p-time":"Zeit","p-loc":"Ort","p-events":"Ereignisse","p-wissen":"Weltraumwissen","p-legend":"Legende","p-hl":"Hervorheben"};
const panelParent={...PANEL_HOME};
let lastPanelTrigger=null;
for(const panel of panels){
 const title=panel.querySelector("h2");if(!title)continue;
 if(!title.id)title.id=panel.id+"-title";
 title.tabIndex=-1;
 panel.setAttribute("role","region");
 panel.setAttribute("aria-labelledby",title.id);
 const head=document.createElement("div"),group=document.createElement("div"),close=document.createElement("button");
 head.className="ui-panel-head";group.className="ui-panel-label";close.className="ui-close";close.type="button";close.setAttribute("aria-label",title.textContent+" schließen");
 close.innerHTML='<svg class="ic" aria-hidden="true"><use href="#i-x"/></svg>';
 const back=panel.querySelector(".back");
 panel.prepend(head);head.append(group,close);
 if(back)group.append(back);
 group.append(title);
 close.onclick=()=>closePanels(true);
}
// Blätter auf dem Handy: am Kopf nach unten wischen schließt das Fenster
for(const panel of panels){const head=panel.querySelector(".ui-panel-head");if(!head)continue;let sw=null;
 head.addEventListener("pointerdown",e=>{if(panel.dataset.anchor==="top"||!matchMedia("(max-width:820px)").matches||e.target.closest("button,a,input,select"))return;sw={id:e.pointerId,y:e.clientY,dy:0};head.setPointerCapture?.(e.pointerId)});
 head.addEventListener("pointermove",e=>{if(!sw||e.pointerId!==sw.id)return;sw.dy=Math.max(0,e.clientY-sw.y);panel.style.transition="none";panel.style.transform=`translateY(${sw.dy}px)`});
 // Weit genug gezogen: aus der gezogenen Lage heraus ausblenden; sonst weich zurückfedern
 const end=e=>{if(!sw||e.pointerId!==sw.id)return;const d=sw.dy;sw=null;
  if(d>70){panel.style.transition="";panel.style.transform="translateY("+d+"px)";closePanels(true);setTimeout(()=>{if(panel.hidden)panel.style.transform=""},360);return}
  panel.style.transition="transform .32s cubic-bezier(.16,1,.3,1)";panel.style.transform="";setTimeout(()=>{if(!sw)panel.style.transition=""},340)};
 head.addEventListener("pointerup",end);head.addEventListener("pointercancel",end);
}
function panelRoot(id){const seen=new Set();while(!PANEL_ROOTS.has(id)&&panelParent[id]&&!seen.has(id)){seen.add(id);id=panelParent[id]}return id}
function syncPanelBack(id){
 const back=$(id)?.querySelector(".ui-panel-head .back"),parent=panelParent[id];
 if(!back||!parent)return;
 back.dataset.go=parent;
 back.textContent="‹ "+(PANEL_SHORT[parent]||$(parent)?.querySelector("h2")?.textContent||"Zurück");
}
function scrollPanelTo(p,el){
 if(!p||!el)return;
 const head=p.querySelector(".ui-panel-head");
 p.scrollTop+=el.getBoundingClientRect().top-p.getBoundingClientRect().top-(head?head.offsetHeight:0)-8;
 el.querySelector("h3[tabindex],h2")?.focus({preventScroll:true});
}
function closePanels(restore=false){
 if(!panels.some(p=>!p.hidden))return;
 panels.forEach(p=>p.hidden=true);document.body.classList.remove("ui-panel-open");
 for(const b of panelButtons){b.classList.remove("on");b.setAttribute("aria-expanded","false")}
 if(restore&&lastPanelTrigger&&!lastPanelTrigger.closest("[hidden]"))lastPanelTrigger.focus({preventScroll:true});
}
// Während eines animierten Szenenwechsels gilt schon dessen Ziel, damit sich Fenster passend zur neuen Szene öffnen.
function currentMenuScope(){const flight=diveSt||ascSt;if(flight?.kind)return flight.kind==="solar"?"solar":"sky";return st.sel===SUN&&sysMode()?"solar":"sky"}
function syncMenuContext(){
 const scope=currentMenuScope(),solar=scope==="solar";
 for(const el of document.querySelectorAll("#p-layers [data-view-scope]"))el.hidden=el.dataset.viewScope!==scope;
 $("viewContext").textContent=solar?"Sonnensystem: Bahnen, Kamera, Gürtel und Designs.":"Sternenhimmel: Darstellung und Einblendungen.";
 for(const label of document.querySelectorAll("[data-context-switch-title]"))label.textContent=solar?"Zum Sternenhimmel":"Zum Sonnensystem";
}
document.addEventListener("click",e=>{
 const switcher=e.target.closest("[data-context-switch]");
 if(switcher){
  const id=switcher.dataset.contextSwitch,next=currentMenuScope()==="solar"?$("skyBack"):$("home");
  next.click();openPanel(id);
  // Der animierte Flug ins Sonnensystem wählt im ersten Bild die Sonne aus und schließt dabei alle Fenster;
  // danach das gewählte Fenster für die neue Szene wieder öffnen.
  const reopen=()=>{const flight=diveSt||ascSt;if(flight&&!flight.image){requestAnimationFrame(reopen);return}if($(id).hidden)openPanel(id)};
  requestAnimationFrame(reopen);return;
 }
 const light=e.target.closest("[data-open-light]");
 if(light){openPanel("p-wissen",light);const details=$("wissenLicht");details.open=true;details.querySelector("summary").focus();return}
 const earth=e.target.closest("[data-earth-history]");
 if(earth){openEarthHistory(earth);return}
});
function openPanel(id,trigger){
 const p=$(id);if(!p)return;
 const from=trigger?.closest?.(".panel");
 if(!PANEL_ROOTS.has(id)&&!trigger?.classList.contains("back"))panelParent[id]=from&&from.id!==id?from.id:PANEL_HOME[id];
 syncPanelBack(id);
 const root=panelRoot(id);
 const wasOpen=panels.some(v=>!v.hidden);
 if(trigger&&trigger.matches("[data-p]")&&!from)lastPanelTrigger=trigger;
 else if(!wasOpen||root==="p-search")lastPanelTrigger=panelButtons.find(b=>b.dataset.p===root&&!b.closest(".panel"))||null;
 closePanels();syncMenuContext();p.hidden=false;p.scrollTop=0;document.body.classList.add("ui-panel-open");
 // Suche und Einstellungen öffnen sich unter ihren Knöpfen oben, alle anderen Fenster als Seitenleiste bzw. Bodenblatt
 p.dataset.anchor=root==="p-search"||root==="p-settings"?"top":"side";
 for(const b of panelButtons){const active=b.dataset.p===id;b.classList.toggle("on",b.dataset.p===root||active);b.setAttribute("aria-expanded",String(active))}
 if(id==="p-planeten")planetAtlas();
 if(id==="p-design")designUI();
 if(id==="p-time"){syncDt();setTT(st.simT-Date.now());evRenderMini()}
 if(id==="p-loc")drawDN();
 if(id==="p-events"){evShownYear=null;evRender()}
 if(id==="p-tonight")renderTonight();
 const section=trigger?.dataset.section?$(trigger.dataset.section):null;
 if(id==="p-search"){renderQ();if(!matchMedia("(pointer: coarse)").matches)q.focus()}
 else if(section&&p.contains(section))scrollPanelTo(p,section);
 else p.querySelector("h2")?.focus({preventScroll:true});
}
for(const b of panelButtons)b.onclick=()=>{
 const p=$(b.dataset.p);
 if(p.hidden)openPanel(b.dataset.p,b);
 else if(b.dataset.section)scrollPanelTo(p,$(b.dataset.section));
 else closePanels(true);
};
document.addEventListener("click",e=>{const g=e.target.closest("[data-go]");if(g)openPanel(g.dataset.go,g)});
addEventListener("keydown",e=>{
 if(e.key==="Escape"&&isEarthHistoryOpen()){e.preventDefault();e.stopImmediatePropagation();closeEarthHistory();return}
 if(e.key==="Escape"&&panels.some(p=>!p.hidden)){e.preventDefault();e.stopImmediatePropagation();closePanels(true)}
 else if(e.key==="/"&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!(e.target.closest?.("input,textarea,select,[contenteditable=true]"))&&mainCameraActive()){e.preventDefault();openPanel("p-search",$("searchBtn"))}
},true);
const KIND={star:"Stern",bh:"Schwarzes Loch",qso:"Quasar",sun:"Stern"};
const q=$("q"),qres=$("qres");let qcat="all";
const NORM=t=>String(t||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/ß/g,"ss").replace(/[^a-z0-9*+\- ]/g," ").replace(/\s+/g," ").trim();
const EN={Sonne:["Sun","Sol"],Merkur:["Mercury"],Erde:["Earth","Terra"],Mond:["Moon","Luna"],Neptun:["Neptune"],Saturn:[],Jupiter:[],Mars:[],Venus:[],Uranus:[]};
const catalogKey=t=>/^(?:[a-z]{1,8}[ -]*\d+|[0-9][a-z][ -]*\d+)(?:[ -]*[a-z])?\*?$/.test(t)?t.replace(/[ -]/g,""):"";
function qScore(qn,keys){const qid=catalogKey(qn);let best=0;for(const k of keys){const kn=NORM(k);if(!kn)continue;let sc=0;if(kn===qn)sc=100;else if(kn.startsWith(qn))sc=85;else if((" "+kn).includes(" "+qn))sc=70;else if(kn.includes(qn))sc=55;else if(qn.length>=3){let p=0;for(const ch of kn)if(ch===qn[p])p++;if(p===qn.length)sc=22}if(qid&&sc<94){const kid=catalogKey(kn);if(kid===qid)sc=94;else if(kid===qid+"*")sc=Math.max(sc,75)}if(sc>best)best=sc}return best}
function searchItems(){const it=[];
for(const o of OBJ)it.push({cat:o.t=="sun"?"star":o.t,name:o.name,keys:[o.name,...(o.alias||[]),...(EN[o.name]||[]),o.con||""],sub:(o.t=="sun"?"Unser Stern":KIND[o.t]+(o.con?" · "+o.con:""))+(o.dist?" · "+fly(o.dist):""),col:col(o),pri:o.t=="star"?-(o.mag??9):5,sys:hasConfirmedPlanet(o),act:()=>select(o)});
for(const sn in SYS){const own=sn=="Sonne"?SUN:byName[sn];if(!own)continue;SYS[sn].b.forEach((b,i)=>it.push({cat:b[6]==="d"?"dwarf":"planet",name:b[0],keys:[b[0],...(sn=="Sonne"?EN[b[0]]||[]:[])],sub:`${KL[b[6]]} · ${sn=="Sonne"?"Sonnensystem":sn}`,col:b[7],pri:sn=="Sonne"?6:2,act:()=>{select(own,false);setTimeout(()=>selBody(i),80)}}))}
for(const o of SKY_BODIES)it.push({cat:"planet",name:o.name+" am Himmel",keys:[o.name+" am Himmel",o.name],sub:"Aktuelle Himmelsposition",col:o.color,pri:3,act:()=>{updateSkyBodies();select(o)}});
if(CONSD){const seen=new Set();for(const c of CONSD.c){if(seen.has(c.id))continue;seen.add(c.id);it.push({cat:"con",name:c.n,keys:[c.n,c.la,c.id],sub:`Sternbild · ${c.la}`,col:"#ffd98a",pri:4,act:()=>openCon(c.id)})}}
return it}
function renderQ(){const qn=NORM(q.value);let it=searchItems().filter(x=>qcat=="all"||x.cat==qcat||(qcat=="sys"&&x.sys));let l;
if(!qn){l=qcat=="all"?it.filter(x=>x.cat=="bh"||x.cat=="qso"||(x.cat=="star"&&x.pri>-1.3)):it;l.sort((a,b)=>b.pri-a.pri)}
else{l=it.map(x=>[qScore(qn,x.keys),x]).filter(z=>z[0]>0).sort((a,b)=>b[0]-a[0]||b[1].pri-a[1].pri).map(z=>z[1])}
$("qcount").textContent=qn?(l.length?`${l.length} Treffer`:"Nichts gefunden – andere Schreibweise oder Kategorie probieren."):"";
qres.replaceChildren(...l.slice(0,50).map(x=>{const b=document.createElement("button"),n=document.createElement("span"),d=document.createElement("span"),m=document.createElement("small");
d.className="dot";d.style.background=x.col;n.append(d,x.name);m.textContent=x.sub;b.append(n,m);b.onclick=x.act;return b}))}
$("qcats").innerHTML=[["all","Alle"],["star","Sterne"],["planet","Planeten & Monde"],["dwarf","Zwergplaneten"],["con","Sternbilder"],["bh","Schwarze Löcher"],["qso","Quasare"],["sys","Mit Planeten"]].map(c=>`<button class="chip${c[0]=="all"?" on":""}" data-c="${c[0]}">${c[1]}</button>`).join("");
$("qcats").onclick=e=>{const b=e.target.closest("[data-c]");if(!b)return;qcat=b.dataset.c;document.querySelectorAll("#qcats .chip").forEach(x=>x.classList.toggle("on",x==b));renderQ()};
// Die Trefferliste entsteht erst beim Öffnen der Suche (openPanel), nicht schon beim Start
q.oninput=renderQ;q.addEventListener("keydown",e=>{if(e.key==="Enter"){const b=qres.querySelector("button");if(b){e.preventDefault();b.click()}}});
const lay=$("layers");
const viewLayerGroups={
 objects:[["star","Sterne"],["planets","Planeten & Mond"],["bh","Schwarze Löcher","Atlasmarkierungen"],["qso","Quasare","Atlasmarkierungen"],["mw","Milchstraße"]],
 constellations:[["lines","Sternbildlinien"],["cnames","Sternbildnamen"],["bounds","Sternbildgrenzen"],["edges","Linienabstände","In Lichtjahren"]],
 orientation:[["labels","Objektbeschriftungen"],["grid","Himmelsgradnetz","Rektaszension und Deklination"],["hgrid","Horizontgradnetz","Höhe und Himmelsrichtung"],["ground","Horizont & Boden"]]
};
for(const [group,entries] of Object.entries(viewLayerGroups)){
 const list=lay.querySelector('[data-layer-group="'+group+'"]');
 for(const [key,label,description] of entries){
  const button=document.createElement("button"),title=document.createElement("span"),sw=document.createElement("i");
  button.type="button";button.className="viewToggle";button.dataset.l=key;
  title.textContent=label;
  if(description){const small=document.createElement("small");small.textContent=description;title.append(small)}
  sw.className="viewSwitch";sw.setAttribute("aria-hidden","true");button.append(title,sw);list.append(button);
  syncLayer(key,st.lay[key]);
 }
}
lay.onclick=e=>{
 const b=e.target.closest("[data-l]");if(!b)return;
 const k=b.dataset.l;syncLayer(k,!st.lay[k]);
 if((k==="bh"||k==="qso")&&st.lay[k]&&st.real)setReal(false);
};
try{st.lay.art=localStorage.getItem("sky-art")==="1"?1:0}catch(e){}
$("conArtMenu").onclick=()=>{st.lay.art=st.lay.art?0:1;artSync()};artSync();
function syncLayer(k,on){
 st.lay[k]=on?1:0;const b=lay.querySelector('[data-l="'+k+'"]');
 if(b){b.classList.toggle("on",!!on);b.setAttribute("aria-pressed",String(!!on))}
}
function setReal(v){
 st.real=v;for(const [id,on] of [["realMode",v],["atlasMode",!v]]){const b=$(id);b.classList.toggle("on",on);b.setAttribute("aria-pressed",String(on))}
 $("viewPollution").hidden=!v;
 $("viewModeHelp").textContent=v?"Zeigt näherungsweise, was du von deinem Ort aus sehen kannst.":"Zeigt auch Objekte, die du mit bloßem Auge nicht sehen kannst.";
 if(v){syncLayer("ground",true);if(st.sel&&(st.sel.t==="bh"||st.sel.t==="qso"))deselect()}
}
$("realMode").onclick=()=>setReal(true);$("atlasMode").onclick=()=>setReal(false);
$("pollution").oninput=e=>{
 st.pollution=+e.target.value;
 const text=["Dunkler Landhimmel","Stadt","Helle Stadt","Innenstadt"][st.pollution];
 $("pollLabel").textContent=text;e.target.setAttribute("aria-valuetext",text);
 $("lightLimit").textContent="In einer dunklen Nacht blendet das Modell hier Sterne schwächer als etwa "+(["6,5","5","4","3"][st.pollution])+" mag aus.";
};
const mmTog=$("mmTog");const mmUpd=()=>mmTog.setAttribute("aria-checked",mmOn?"true":"false");mmUpd();
mmTog.onclick=()=>{mmOn=!mmOn;mmUpd();try{localStorage.setItem("sky-mm",mmOn?"1":"0")}catch(e){}};
/* Hervorheben-Menü */
const hlChips=$("hlChips"),hlCon=$("hlCon"),hlChip=$("hlChip");
hlChips.innerHTML=`<button class="chip" data-h="">Alle</button>`+Object.entries(HL).filter(e=>e[0]!="con").map(([k,v])=>`<button class="chip" data-h="${k}">${v[0]}</button>`).join("");
const CONS=[...new Set(OBJ.filter(o=>o.con).map(o=>o.con.replace(/ \(.*\)/,"")))].sort((a,b)=>a.localeCompare(b,"de"));
function fillCons(){const L=CONSD?[...new Set(CONSD.c.map(c=>c.n))]:CONS;L.sort((a,b)=>a.localeCompare(b,"de"));const v=hlCon.value;hlCon.innerHTML=`<option value="">Sternbild wählen …</option>`+L.map(c=>`<option>${esc(c)}</option>`).join("");hlCon.value=v}fillCons();
function setHL(k,con){st.hl=k||null;st.hlCon=con||"";hlChips.querySelectorAll(".chip").forEach(x=>x.classList.toggle("on",x.dataset.h===(st.hl&&st.hl!="con"?st.hl:"")));
if(st.hl!="con")hlCon.value="";const label=st.hl?(st.hl=="con"?"Sternbild "+st.hlCon:HL[st.hl][0]):"";hlChip.hidden=!st.hl;hlChip.textContent=label?label+"  ×":"";$("mhl").textContent=label||"Nur bestimmte Objekte zeigen";
if(st.hl&&!st.sel){st.tfov=Math.max(st.fov,95);setup();const m=OBJ.filter(o=>HL[st.hl][1](o)).map(o=>ap(A,o.v)),up=m.filter(e=>e[2]>.05),use=up.length?up:m;
let v=[0,0,0];use.forEach(e=>{v[0]+=e[0];v[1]+=e[1];v[2]+=e[2]});const n=Math.hypot(...v);if(n>1e-6){st.goto=[(Math.atan2(v[0],v[1])/D+360)%360,Math.max(up.length?5:-30,Math.min(70,Math.asin(v[2]/n)/D))]}
if(st.hl=="con"&&CONSD){const cc=CONSD.c.find(z=>z.n===st.hlCon);if(cc){const e=ap(A,cc.pv);st.goto=[(Math.atan2(e[0],e[1])/D+360)%360,Math.max(-30,Math.min(70,Math.asin(e[2])/D))];if(e[2]<.05){st.lay.ground=0;const g=document.querySelector('[data-l="ground"]');if(g)g.classList.remove("on")}}}
hlChip.textContent=st.hl=="con"?`${label}  ×`:`${label} · ${up.length}/${m.length} sichtbar  ×`;hlChip.title=`${up.length} von ${m.length} stehen gerade über dem Horizont`;if(!up.length)st.lay.ground=0,document.querySelector('[data-l="ground"]').classList.remove("on")}}
hlChips.onclick=e=>{const b=e.target.closest("[data-h]");if(b)setHL(b.dataset.h)};
hlCon.onchange=()=>{if(hlCon.value)setHL("con",hlCon.value);else setHL(null)};
hlChip.onclick=()=>setHL(null);setHL(null);
/* Zeit */
const TMIN=Date.UTC(1800,0,1),TMAX=Date.UTC(2050,11,31,23,59,59);
function setSim(t,speed=1,live=false){st.simT=Math.max(TMIN,Math.min(TMAX,t));st.speed=speed;st.live=live;timeWall=Date.now();}
let timeWall=Date.now();
function advanceClock(){const now=Date.now(),d=Math.max(0,now-timeWall);timeWall=now;if(st.live){st.simT=now;return}const t=st.simT+d*st.speed;st.simT=Math.max(TMIN,Math.min(TMAX,t));if(t!==st.simT){st.speed=0;syncSpeeds()}}
const POS_SPEEDS=[[1,"1 Sek./s"],[60,"1 Min./s"],[600,"10 Min./s"],[3600,"1 Std./s"],[86400,"1 Tag/s"],[604800,"1 Woche/s"],[2629800,"1 Monat/s"],[31557600,"1 Jahr/s"],[315576000,"10 Jahre/s"]];
const SIM_STEPS=[...POS_SPEEDS.map(([n])=>-n).reverse(),0,...POS_SPEEDS.map(([n])=>n)];
const SPEED_LABELS=new Map(POS_SPEEDS);
const formatSimSpeed=n=>n===0?"Pausiert":(n<0?"Rückwärts · ":"")+(SPEED_LABELS.get(Math.abs(n))||nf(Math.abs(n))+"×");
// Zeitraffer: Richtung und Tempo getrennt, alle Stufen vorwärts wie rückwärts erreichbar
const SPEED_CHIPS=[[0,"Pause"],[1,"1×"],...POS_SPEEDS.slice(1)];
const spd=$("speeds");let timeDir=1;
for(const [v,label] of SPEED_CHIPS){const b=document.createElement("button");b.type="button";b.className="chip";b.dataset.s=v;b.textContent=label;spd.append(b)}
function syncSpeeds(){
 if(!st.live&&st.speed)timeDir=st.speed<0?-1:1;
 for(const [id,on] of [["dirFwd",timeDir>0],["dirBack",timeDir<0]]){const b=$(id);b.classList.toggle("on",on);b.setAttribute("aria-checked",String(on))}
 spd.querySelectorAll(".chip").forEach(x=>{const v=+x.dataset.s,on=!st.live&&(v===0?st.speed===0:st.speed===v*timeDir);x.classList.toggle("on",on);x.setAttribute("aria-pressed",String(on))});
 $("liveBtn").classList.toggle("on",st.live);$("liveBtn").setAttribute("aria-pressed",String(st.live));
 const ts=$("timeState");if(ts)ts.textContent=st.live?"Live – läuft mit der Uhr":formatSimSpeed(st.speed);
 // Zeitleiste im Dock sofort mitziehen (nach dem Laden, wenn sie existiert)
 requestAnimationFrame(()=>{uiTimeKey="";syncTimeDock()});
}
function pickSimSpeed(value){
 if(value==="now")setSim(Date.now(),1,true);
 else{const v=+value;if(v===0||SIM_STEPS.includes(v))setSim(st.simT,v,false)}
 syncSpeeds();syncDt();setTT(st.simT-Date.now());
}
spd.onclick=e=>{const b=e.target.closest("[data-s]");if(b){const v=+b.dataset.s;pickSimSpeed(String(v*timeDir||0))}};
$("dirFwd").onclick=()=>{timeDir=1;if(!st.live&&st.speed<0)pickSimSpeed(String(-st.speed));else syncSpeeds()};
$("dirBack").onclick=()=>{timeDir=-1;if(st.live)pickSimSpeed("-1");else if(st.speed>0)pickSimSpeed(String(-st.speed));else syncSpeeds()};
// Springen: einen Schritt vor oder zurück, Monate und Jahre nach dem Kalender
const STEP_UNITS=[["h","Std.","Stunde"],["d","Tag","Tag"],["w","Woche","Woche"],["m","Monat","Monat"],["y","Jahr","Jahr"]];let stepUnit="d";
$("stepUnits").innerHTML=STEP_UNITS.map(([k,l,full])=>`<button type="button" role="radio" data-u="${k}" aria-checked="false" aria-label="${full}">${l}</button>`).join("");
function syncStepUnits(){for(const b of $("stepUnits").children){const on=b.dataset.u===stepUnit;b.classList.toggle("on",on);b.setAttribute("aria-checked",String(on))}const n=STEP_UNITS.find(u=>u[0]===stepUnit)[2];$("stepBack").setAttribute("aria-label","Eine"+(stepUnit==="h"||stepUnit==="w"?"":"n")+" "+n+" zurück");$("stepFwd").setAttribute("aria-label","Eine"+(stepUnit==="h"||stepUnit==="w"?"":"n")+" "+n+" vor")}
$("stepUnits").onclick=e=>{const b=e.target.closest("[data-u]");if(!b)return;stepUnit=b.dataset.u;syncStepUnits()};
function stepTime(dir){const d=new Date(st.simT);if(stepUnit==="h")d.setTime(d.getTime()+dir*36e5);else if(stepUnit==="d")d.setDate(d.getDate()+dir);else if(stepUnit==="w")d.setDate(d.getDate()+7*dir);else if(stepUnit==="m")d.setMonth(d.getMonth()+dir);else d.setFullYear(d.getFullYear()+dir);setSim(d.getTime(),st.live?0:st.speed,false);syncSpeeds();syncDt();setTT(st.simT-Date.now())}
$("stepBack").onclick=()=>stepTime(-1);$("stepFwd").onclick=()=>stepTime(1);syncStepUnits();
syncSpeeds();
const dt=$("dt");
function syncDt(){const d=new Date(st.simT-new Date(st.simT).getTimezoneOffset()*6e4);dt.value=d.toISOString().slice(0,16)}
dt.onchange=()=>{const t=new Date(dt.value).getTime();if(!isNaN(t)){setSim(t,0);syncSpeeds();syncDt();setTT(st.simT-Date.now())}};
let HALF=365.25*864e5;const tt=$("tt"),ttl=$("ttl"),offOf=v=>Math.sign(v)*(Math.abs(v)/100)**3*HALF;
const SPANS=[["Tag","1 Tag",864e5],["Jahr","1 Jahr",365.25*864e5],["25J","25 Jahre",25*365.25*864e5]];
$("spans").innerHTML=SPANS.map((x,i)=>`<button class="chip${i==1?" on":""}" data-sp="${i}">± ${x[1]}</button>`).join("");
$("spans").onclick=e=>{const b=e.target.closest("[data-sp]");if(!b)return;const x=SPANS[+b.dataset.sp];HALF=x[2];$("spL").textContent="− "+x[1];$("spR").textContent="+ "+x[1];$("spans").querySelectorAll(".chip").forEach(c=>c.classList.toggle("on",c==b));setTT(st.simT-Date.now())};
const dnc=$("dn"),dnx=dnc.getContext("2d");
function drawDN(){if($("p-loc").hidden)return;const w=dnc.clientWidth;if(!w)return;const dp=Math.min(devicePixelRatio||1,2),W2=Math.min(720,Math.round(w*dp)),H2=W2>>1;if(dnc.width!==W2){dnc.width=W2;dnc.height=H2}
const T=TEX.Erde;if(!T)loadTex("Erde");const img=dnx.createImageData(W2,H2),px=img.data,ss=subsolar(st.simT),sd=Math.sin(ss[0]*D),cd=Math.cos(ss[0]*D);
for(let y=0;y<H2;y++){const la=(.5-(y+.5)/H2)*Math.PI,sl=Math.sin(la),cl=Math.cos(la),tv=T?Math.min(T.h-1,(y/H2*T.h)|0):0;for(let x=0;x<W2;x++){const lam=(x+.5)/W2*2*Math.PI-Math.PI,cz=sl*sd+cl*cd*Math.cos(lam-ss[1]*D),f=Math.min(1,Math.max(0,(cz+.1)/.2)),o=(y*W2+x)*4;
let r=30,g=70,b=130;if(T){const ti=(tv*T.w+Math.min(T.w-1,(x/W2*T.w)|0))*3;r=T.d[ti];g=T.d[ti+1];b=T.d[ti+2]}const k=.22+.78*f;px[o]=r*k;px[o+1]=g*k;px[o+2]=b*k+(1-f)*18;px[o+3]=255}}
dnx.putImageData(img,0,0);const sx=(ss[1]+180)/360*W2,sy=(90-ss[0])/180*H2;dnx.fillStyle="#ffd98a";dnx.beginPath();dnx.arc(sx,sy,6*dp,0,7);dnx.fill();dnx.strokeStyle="rgba(255,217,138,.6)";dnx.lineWidth=2*dp;dnx.beginPath();dnx.arc(sx,sy,10*dp,0,7);dnx.stroke();
const ox=(st.lon+180)/360*W2,oy=(90-st.lat)/180*H2;dnx.fillStyle="#5fe0ff";dnx.beginPath();dnx.arc(ox,oy,4.5*dp,0,7);dnx.fill();dnx.strokeStyle="#03121a";dnx.lineWidth=1.5*dp;dnx.stroke();
dnx.font=`${12*dp}px Inter,sans-serif`;dnx.fillStyle="#fff";dnx.textBaseline="middle";dnx.textAlign=ox>W2*.75?"right":"left";dnx.fillText(locName,ox+(ox>W2*.75?-9:9)*dp,oy);dnx.textAlign="left"}
const fOff=ms=>{const a=Math.abs(ms);if(a<6e4)return"jetzt";if(a>=365.25*864e5*2)return(ms<0?"− ":"+ ")+nf(a/(365.25*864e5),a>365.25*864e5*20?0:1)+" Jahre";const d=Math.floor(a/864e5),h=Math.floor(a%864e5/36e5),m=Math.floor(a%36e5/6e4);return(ms<0?"− ":"+ ")+(d?d+(d==1?" Tag ":" Tage "):"")+(d<10&&h?h+" Std. ":"")+(!d&&m?m+" Min.":"")};
function setTT(ms){if(document.activeElement!==tt)tt.value=Math.max(-100,Math.min(100,Math.sign(ms)*Math.cbrt(Math.abs(ms)/HALF)*100));ttl.textContent=fOff(ms);const d=new Date(st.simT);$("ttd").textContent=d.toLocaleDateString("de-DE",{weekday:"short",day:"numeric",month:"long",year:"numeric"})+", "+d.toLocaleTimeString("de-DE",{hour:"2-digit",minute:"2-digit"});const ts=$("timeState");if(ts)ts.textContent=st.live?"Live – läuft mit der Uhr":formatSimSpeed(st.speed);drawDN()}
tt.oninput=()=>{const o=offOf(+tt.value);setSim(Date.now()+o,0);syncSpeeds();syncDt();setTT(st.simT-Date.now())};
/* Ort */
const la=$("lat"),lo=$("lon"),placesEl=$("places");
placesEl.innerHTML=PLACES.map((p,i)=>`<button type="button" class="chip" data-place="${i}" aria-pressed="false">${esc(p[0])}</button>`).join("");
function setLoc(a,b,name,persist=true){st.lat=a;st.lon=b;la.value=a;lo.value=b;locName=name||`${nf(a,2)}°, ${nf(b,2)}°`;$("locl").textContent=locName;$("mloc").textContent=locName+" · "+(a>=0?nf(a,2)+"° N":nf(-a,2)+"° S")+", "+(b>=0?nf(b,2)+"° O":nf(-b,2)+"° W");const placeIndex=PLACES.findIndex(p=>p[1]==a&&p[2]==b);for(const c of placesEl.children){const on=+c.dataset.place===placeIndex;c.classList.toggle("on",on);c.setAttribute("aria-pressed",String(on))}if(persist)try{localStorage.setItem("sky-loc",JSON.stringify([a,b]))}catch(e){}skyBodiesAt=NaN;drawDN();if(typeof evLocChanged==="function")evLocChanged()}
let locName="";const known=PLACES.find(p=>p[1]==st.lat&&p[2]==st.lon);setLoc(st.lat,st.lon,known?known[0]:"");
placesEl.onclick=e=>{const b=e.target.closest("[data-place]");if(!b)return;const p=PLACES[+b.dataset.place];evHomeLoc=null;setLoc(p[1],p[2],p[0])};
la.onchange=lo.onchange=()=>{if(!la.value.trim()||!lo.value.trim()){la.value=st.lat;lo.value=st.lon;return}const a=+la.value,b=+lo.value;if(a>=-90&&a<=90&&b>=-180&&b<=180){evHomeLoc=null;setLoc(a,b)}else{la.value=st.lat;lo.value=st.lon}};
// Eigener Standort: nur auf Knopfdruck, auf etwa einen Kilometer gerundet, bleibt auf dem Gerät
$("geoBtn").onclick=()=>{const s=$("geoStatus");if(!navigator.geolocation){s.textContent="Dieser Browser kann den Standort nicht bestimmen.";return}s.textContent="Standort wird bestimmt …";
 navigator.geolocation.getCurrentPosition(p=>{const a=Math.round(p.coords.latitude*100)/100,b=Math.round(p.coords.longitude*100)/100;evHomeLoc=null;setLoc(a,b,"Mein Standort");s.textContent=`Übernommen: ${nf(a,2)}°, ${nf(b,2)}° (auf etwa 1 km gerundet).`},
 err=>{s.textContent=err.code===1?"Der Zugriff auf den Standort wurde nicht erlaubt. Wähle einen Ort aus der Liste oder gib Koordinaten ein.":"Der Standort ließ sich gerade nicht bestimmen."},{enableHighAccuracy:false,timeout:12000,maximumAge:6e5})};
/* Heute Nacht */
function altAt(v,t){const th=lst(t)*D,ph=st.lat*D;return Math.asin(Math.max(-1,Math.min(1,v[2]*Math.sin(ph)+Math.cos(ph)*(Math.cos(th)*v[0]+Math.sin(th)*v[1]))))/D}
function azAt(v,t){const th=lst(t)*D,ph=st.lat*D,s=Math.sin(th),c=Math.cos(th),E=-s*v[0]+c*v[1],N=-Math.sin(ph)*c*v[0]-Math.sin(ph)*s*v[1]+Math.cos(ph)*v[2];return(Math.atan2(E,N)/D+360)%360}
const DIR=["N","NO","O","SO","S","SW","W","NW"],dirOf=z=>DIR[Math.round(z/45)%8];
const TNOTE={"M31*":"Andromedagalaxie – mit bloßem Auge als Nebelfleck","3C 273":"hellster Quasar – ab etwa 20-cm-Teleskop","Mizar":"Doppelstern, daneben Alcor","Albireo":"farbiger Doppelstern im Fernglas","Algol":"wird alle 2,87 Tage dunkler","Polarstern":"zeigt genau nach Norden","Beteigeuze":"rötlicher Überriese","Wega":"Teil des Sommerdreiecks"};
function renderTonight(){const t0=Date.now(),tnI=$("tnI"),tnL=$("tnL");let s=null,e=null;
for(let m=0;m<=1440;m+=10){const t=t0+m*6e4;if(altAt(sunPos(t),t)<-12){if(s===null)s=t;e=t}else if(s!==null)break}
if(s===null){tnI.textContent="In den nächsten 24 Stunden wird es hier nicht richtig dunkel.";tnL.replaceChildren();return}
const hm=t=>new Date(t).toLocaleTimeString("de-DE",{hour:"2-digit",minute:"2-digit"});
tnI.textContent=`${s<=t0+6e5?"Jetzt dunkel":"Dunkel ab "+hm(s)} bis ${hm(e)} · ${locName}. Tippen springt zur besten Uhrzeit.`;
const mg=o=>o.mag??(o.name=="M31*"?3.4:12.9);
const res=[];for(const o of OBJ){if(!((o.t=="star"&&o.mag<1.6)||TNOTE[o.name]))continue;let ba=-90,bt=s;for(let t=s;t<=e;t+=15*6e4){const a=altAt(o.v,t);if(a>ba){ba=a;bt=t}}if(ba>20)res.push({o,ba,bt})}
res.sort((a,b)=>mg(a.o)-mg(b.o));
tnL.replaceChildren(...res.slice(0,14).map(r=>{const b=document.createElement("button"),n=document.createElement("span"),d=document.createElement("span"),m=document.createElement("small");
d.className="dot";d.style.background=col(r.o);n.append(d,r.o.name);if(TNOTE[r.o.name]){const s2=document.createElement("small");s2.className="nt";s2.textContent=TNOTE[r.o.name];n.append(document.createElement("br"),s2)}
m.textContent=`${hm(r.bt)} · ${nf(r.ba)}° · ${dirOf(azAt(r.o.v,r.bt))}`;b.append(n,m);b.onclick=()=>{setSim(r.bt,0);syncSpeeds();setTT(r.bt-Date.now());select(r.o)};return b}))}
/* Größenvergleich */
const SIZES=[["Erde",6371,"#5fa8ff","p"],["Neptun",24622,"#5b7cff","p"],["Jupiter",69911,"#d8b48a","p"],["Proxima Centauri",107000,"#ffae72","s"],["Sonne",696000,"#fff1d6","s"],["Sirius",1.19e6,"#d4ddff","s"],["Wega",1.64e6,"#d4ddff","s"],["Sagittarius A*",12.7e6,"#000","h"],["Arktur",17.7e6,"#ffcf96","s"],["Aldebaran",31.3e6,"#ffcf96","s"],["Rigel",51.5e6,"#aec3ff","s"],["Deneb",141e6,"#d4ddff","s"],["Antares",473e6,"#ffae72","s"],["Beteigeuze",529e6,"#ffae72","s"],["VY Canis Majoris",988e6,"#ffae72","s"],["M87*",1.92e10,"#000","h"],["TON 618",1.2e11,"#000","h"]];
// Größen aus denselben Daten wie die Objektkarten: Ereignishorizont aus der Masse, Sternradius aus dem Sternkatalog
for(const row of SIZES){const o=byName[row[0]];if(row[3]==="h"&&o?.mass)row[1]=RS_KM*o.mass;else if(row[3]==="s"&&o?.rad)row[1]=o.rad*696000}
const SZN={"Erde":"Unser Planet.","Neptun":"Knapp 4× so breit wie die Erde.","Jupiter":"Größter Planet: 11× so breit wie die Erde.","Proxima Centauri":"Roter Zwerg, nur rund 1,5× so breit wie Jupiter.","Sonne":"109× so breit wie die Erde.","Sirius":"Hellster Stern am Nachthimmel.","Wega":"Rotiert so schnell, dass sie am Äquator abgeplattet ist.","Sagittarius A*":"Ereignishorizont des Schwarzen Lochs im Zentrum der Milchstraße – kleiner als die Merkurbahn.","Arktur":"Roter Riese, hellster Stern des Nordhimmels.","Aldebaran":"Das rote »Auge« des Stiers.","Rigel":"Blauer Überriese im Orion.","Deneb":"Einer der leuchtkräftigsten Sterne, die wir mit bloßem Auge sehen.","Antares":"An Stelle der Sonne reichte er bis zwischen Mars- und Jupiterbahn.","Beteigeuze":"An Stelle der Sonne reichte sie über die Marsbahn hinaus.","VY Canis Majoris":"Einer der größten bekannten Sterne – reichte bis über die Jupiterbahn.","M87*":"Ereignishorizont größer als die Neptunbahn.","TON 618":"Eines der größten bekannten Schwarzen Löcher: Ereignishorizont rund 1.600 AE breit."};
const szEl=$("size"),szc=$("szc"),szx=szc.getContext("2d"),szr=$("szr"),szt=$("szt");let szCur=0,szTgt=0,szDrag=null,szVel=0,szLast=-1;
szr.max=SIZES.length-1;
const SZX=(()=>{const xs=[0];for(let k=1;k<SIZES.length;k++)xs.push(xs[k-1]+SIZES[k-1][1]+SIZES[k][1]*1.12);return xs})();
function drawSize(t){const r=szc.getBoundingClientRect(),dp=Math.min(devicePixelRatio||1,2),w=r.width,h=r.height;if(!w)return;
if(szc.width!==Math.round(w*dp)||szc.height!==Math.round(h*dp)){szc.width=Math.round(w*dp);szc.height=Math.round(h*dp)}szx.setTransform(dp,0,0,dp,0,0);
if(!szDrag)szCur+=(szTgt-szCur)*ek(.09);
const n=SIZES.length,i0=Math.max(0,Math.min(n-1,Math.floor(szCur))),i1=Math.min(n-1,i0+1),f=Math.max(0,Math.min(1,szCur-i0));
const rad=Math.exp(Math.log(SIZES[i0][1])*(1-f)+Math.log(SIZES[i1][1])*f),camx=SZX[i0]*(1-f)+SZX[i1]*f,s=Math.min(h*.3,w*.22)/rad,base=h*.8;
szx.clearRect(0,0,w,h);szx.strokeStyle="rgba(130,160,210,.3)";szx.lineWidth=1;szx.beginPath();szx.moveTo(0,base+.5);szx.lineTo(w,base+.5);szx.stroke();
szx.textAlign="center";szx.textBaseline="top";
for(let k=0;k<n;k++){const[nm,km,c,ty]=SIZES[k],R=km*s,X=w/2+(SZX[k]-camx)*s;if(X+R<-10||X-R>w+10)continue;const Y=base-R;
if(R<.7){szx.fillStyle=c=="#000"?"#ff8a4c":c;szx.fillRect(X-.7,base-1.4,1.4,1.4);continue}
if(R>w*30){szx.fillStyle=ty=="h"?"#000":c;szx.fillRect(X-R,0,w,base);if(ty=="h"){szx.fillStyle="rgba(255,170,90,.8)";szx.fillRect(Math.max(0,X-R),0,3,base)}continue}
if(ty=="h"){const g=szx.createRadialGradient(X,Y,R*.9,X,Y,R*1.6);g.addColorStop(0,"rgba(255,150,70,.5)");g.addColorStop(1,"rgba(255,150,70,0)");szx.fillStyle=g;szx.beginPath();szx.arc(X,Y,R*1.6,0,7);szx.fill();szx.fillStyle="#000";szx.beginPath();szx.arc(X,Y,R,0,7);szx.fill();szx.strokeStyle="rgba(255,215,160,.95)";szx.lineWidth=Math.max(1,R*.04);szx.stroke()}
else if(ty=="s")starBall(szx,c,X,Y,R);
else{const g=szx.createRadialGradient(X-R*.35,Y-R*.35,R*.1,X,Y,R);g.addColorStop(0,"#fff");g.addColorStop(.4,c);g.addColorStop(1,rgba(c,.6));szx.fillStyle=g;szx.beginPath();szx.arc(X,Y,R,0,7);szx.fill()}
if((R>10||k==Math.round(szCur))&&R<w*1.2){szx.font=`${k==Math.round(szCur)?"600 14px":"500 12px"} Inter,sans-serif`;szx.fillStyle="rgba(235,240,250,.9)";szx.fillText(nm,X,base+8)}}
szx.textAlign="left";szx.textBaseline="alphabetic";
const ci=Math.max(0,Math.min(n-1,Math.round(szCur)));if(document.activeElement!==szr)szr.value=szCur;
if(ci!==szLast){szLast=ci;const[nm,km]=SIZES[ci];szt.innerHTML=`<b>${esc(nm)}</b><span>Ø ${esc(fkm(km*2))} · ${esc(nf(km/6371,km<1e5?1:0))}× Erde · ${esc(nf(km/696000,km<696000?2:0))}× Sonne</span><p>${esc(SZN[nm]||"")}</p>`}}
szc.addEventListener("pointerdown",e=>{szc.setPointerCapture(e.pointerId);szDrag={x:e.clientX,c:szCur,t:performance.now()};szVel=0});
szc.addEventListener("pointermove",e=>{if(!szDrag)return;const w=szc.clientWidth,n=performance.now(),nc=Math.max(0,Math.min(SIZES.length-1,szDrag.c-(e.clientX-szDrag.x)/(w*.35)));szVel=szVel*.6+(nc-szCur)/Math.max(1,n-szDrag.t)*.4;szDrag.t=n;szCur=nc});
szc.addEventListener("pointerup",()=>{if(!szDrag)return;const fresh=performance.now()-szDrag.t<90;szTgt=Math.max(0,Math.min(SIZES.length-1,Math.round(szCur+(fresh?szVel*300:0))));szDrag=null});
szc.addEventListener("pointercancel",()=>{szDrag=null;szTgt=Math.round(szCur)});
szr.oninput=()=>{szTgt=+szr.value};
$("szPrev").onclick=()=>{szTgt=Math.max(0,Math.round(szTgt)-1)};$("szNext").onclick=()=>{szTgt=Math.min(SIZES.length-1,Math.round(szTgt)+1)};

/* Zwei Körper vergleichen */
let szMode="lad",CMPL=null;const cmpc=$("cmpc"),cmx=cmpc.getContext("2d"),cmpA=$("cmpA"),cmpB=$("cmpB");
function cmpBuild(){const m=new Map(),add=(name,km,col,ty,note)=>{if(km>0&&!m.has(name))m.set(name,{name,km,col,ty,note})};
add("Sonne",696000,"#fff1d6","s");
for(const b of SYS.Sonne.b)if(b[4])add(b[0],b[4]*6371,b[7],"p");
for(const[nm,km,c,ty]of SIZES){const o=byName[nm];add(nm,ty==="h"&&o?.mass?RS_KM*o.mass:km,c=="#000"?"#ff8a4c":c,ty,ty=="h"?"Ereignishorizont":"")}
for(const o of OBJ){if(o.t=="star"&&o.rad)add(o.name,o.rad*696000,col(o),"s");else if((o.t=="bh"||o.t=="qso")&&o.mass)add(o.name,RS_KM*o.mass,"#ff8a4c","h",o.t==="qso"?"Ereignishorizont des zentralen Schwarzen Lochs":"Ereignishorizont")}
for(const sn in SYS)for(const b of SYS[sn].b){if(!b[4])continue;const k=b[6];add(b[0],k=="s"||k=="w"?b[4]*696000:b[4]*6371,b[7],k=="s"||k=="w"?"s":"p")}
CMPL=m;$("cmpL").innerHTML=[...m.keys()].sort((a,b)=>a.localeCompare(b,"de")).map(n=>`<option value="${esc(n)}">`).join("")}
function cmpFind(v){if(!CMPL)cmpBuild();if(CMPL.has(v))return CMPL.get(v);const n=NORM(v);for(const[k,x]of CMPL)if(NORM(k)===n)return x;for(const[k,x]of CMPL)if(NORM(k).startsWith(n)&&n)return x;return null}
function drawBodyC(g,x,y,r,o){if(o.ty=="s")starBall(g,o.col,x,y,Math.max(1,r));else if(o.ty=="h"){const gl=g.createRadialGradient(x,y,r*.9,x,y,r*1.6+2);gl.addColorStop(0,"rgba(255,150,70,.5)");gl.addColorStop(1,"rgba(255,150,70,0)");g.fillStyle=gl;g.beginPath();g.arc(x,y,r*1.6+2,0,7);g.fill();g.fillStyle="#000";g.beginPath();g.arc(x,y,Math.max(1,r),0,7);g.fill();g.strokeStyle="rgba(255,215,160,.95)";g.lineWidth=Math.max(1,r*.04);g.stroke()}
else{const gr=g.createRadialGradient(x-r*.35,y-r*.35,r*.1,x,y,Math.max(1,r));gr.addColorStop(0,"#fff");gr.addColorStop(.4,o.col);gr.addColorStop(1,rgba(o.col,.6));g.fillStyle=gr;g.beginPath();g.arc(x,y,Math.max(1,r),0,7);g.fill()}}
let cmpKey="";
function drawCmp(){const r=cmpc.getBoundingClientRect(),dp=Math.min(devicePixelRatio||1,2),w=r.width,h=r.height;if(!w)return;
if(cmpc.width!==Math.round(w*dp)||cmpc.height!==Math.round(h*dp)){cmpc.width=Math.round(w*dp);cmpc.height=Math.round(h*dp);cmpKey=""}
const A=cmpFind(cmpA.value),B=cmpFind(cmpB.value),key=(A&&A.name)+"|"+(B&&B.name)+"|"+w+"|"+h;if(key===cmpKey)return;cmpKey=key;cmx.setTransform(dp,0,0,dp,0,0);cmx.clearRect(0,0,w,h);
if(!A||!B){$("cmpT").innerHTML=`<p>Bitte zwei Körper aus der Liste wählen – Planeten, Monde, Sterne, Schwarze Löcher oder Exoplaneten.</p>`;return}
const base=h*.82,big=Math.max(A.km,B.km),s=Math.min(h*.72/(2*big),w*.86/(2*(A.km+B.km)));const ra=A.km*s,rb=B.km*s,gap=Math.max(16,w*.04),tot=2*ra+2*rb+gap,x0=(w-tot)/2,xa=x0+ra,xb=x0+2*ra+gap+rb;
cmx.strokeStyle="rgba(130,160,210,.3)";cmx.beginPath();cmx.moveTo(0,base+.5);cmx.lineTo(w,base+.5);cmx.stroke();
drawBodyC(cmx,xa,base-ra,ra,A);drawBodyC(cmx,xb,base-rb,rb,B);
cmx.font="600 14px Inter,sans-serif";cmx.textAlign="center";cmx.textBaseline="top";cmx.fillStyle="rgba(235,240,250,.92)";cmx.fillText(A.name,xa,base+8);cmx.fillText(B.name,xb,base+8);
const sm=ra<rb?[xa,base-ra,ra,A]:[xb,base-rb,rb,B];if(sm[2]<3){cmx.strokeStyle="#5fe0ff";cmx.lineWidth=1.5;cmx.beginPath();cmx.arc(sm[0],sm[1],8,0,7);cmx.stroke();cmx.font="12px Inter,sans-serif";cmx.fillStyle="#9becff";cmx.fillText("hier – winzig",sm[0],sm[1]-30)}
cmx.textAlign="left";const L=A.km>=B.km?A:B,S=A.km>=B.km?B:A,q=L.km/S.km;
$("cmpT").innerHTML=`<b>${q<1.05?"Etwa gleich groß":`${A.note?.includes("zentralen")||B.note?.includes("zentralen")?`Der größere Durchmesser ist ${esc(nf(q,q<10?1:0))}× so groß`:`${esc(L.name)} ist ${esc(nf(q,q<10?1:0))}× so breit wie ${esc(S.name)}`}`}</b><span>${esc(A.name)}: Ø ${esc(fkm(A.km*2))}${A.note?" ("+esc(A.note)+")":""} · ${esc(B.name)}: Ø ${esc(fkm(B.km*2))}${B.note?" ("+esc(B.note)+")":""}</span>${q>=1.05?`<p>Bei idealisierten Kugeln beträgt das Volumenverhältnis etwa ${esc(nf(q**3,q**3<10?1:0))}:1 (${esc(L.name)} zu ${esc(S.name)}).</p>`:""}`}
cmpA.oninput=cmpB.oninput=()=>{cmpKey=""};$("cmpSw").onclick=()=>{const t=cmpA.value;cmpA.value=cmpB.value;cmpB.value=t;cmpKey=""};
$("szTabs").onclick=e=>{const b=e.target.closest("[data-m]");if(!b)return;szMode=b.dataset.m;$("szTabs").querySelectorAll(".chip").forEach(c=>c.classList.toggle("on",c==b));$("ladBox").hidden=szMode!="lad";$("cmpBox").hidden=szMode!="cmp";if(szMode=="cmp"){cmpBuild();cmpKey=""}else szLast=-1};
// Es ist immer nur eine Vollbild-Ansicht offen (die Schleife zeichnet nur eine davon)
function openSize(){closePanels();closeMap();closeGal();closeCon();szEl.hidden=false;szLast=-1;cmpKey=""}
function closeSize(){szEl.hidden=true}
$("openSize").onclick=openSize;$("closeSize").onclick=closeSize;
/* Anleitung */
const TOUR=[["Willkommen","Du startest im Sonnensystem – mit den echten Planetenpositionen von heute. Diese kurze Tour zeigt dir in einer Minute die Bedienung.",null],
["Zur Erde fliegen","Tippe einmal auf die Erde für die Nahansicht und erneut für den Sternenhimmel über deinem Ort. Am Sternenhimmel ganz herauszoomen bringt dich zurück ins Sonnensystem. Die Astrokarte mit Quasaren und Schwarzen Löchern findest du unter Entdecken.",null],
["Umsehen und zoomen","Mit einem Finger wischen dreht am Sternenhimmel den Blick. Im Sonnensystem dreht es das ganze System um die Sonne oder um den angetippten Planeten, kippen geht bis zur Drauf- oder Untersicht; mit Schwung gleitet es weiter. Zwei Finger auseinander oder das Mausrad zoomen: am Himmel genau an die Stelle, auf die du zeigst, im Sonnensystem zur Mitte.",null],
["Objekte antippen","Tippe einen Stern, ein Schwarzes Loch (Ring) oder einen Quasar (Kreuz) an: Die Ansicht fliegt hin und unten erscheint die Infokarte. Nach oben wischen zeigt alle Details.",null],
["Sternbilder","Tippe auf die Linien oder in das Feld eines Sternbilds: Es öffnet sich räumlich, und du kannst es drehen und sehen, wie weit seine Sterne wirklich entfernt sind.",null],
["Planetensysteme","Sterne mit gestricheltem Ring haben Planeten oder Begleiter. Zoome weiter hinein, um die Bahnen zu sehen – ein Tipp auf einen Planeten zeigt ihn groß mit allen Daten.",null],
["Himmel und Sonnensystem","Mit diesem Umschalter oben wechselst du jederzeit zwischen dem Sternenhimmel über deinem Ort und dem Sonnensystem. Die Leiste unten enthält die Werkzeuge für beide.","#modeSwitch"],
["Zeitleiste","Unten läuft die Zeit: ▶ startet den Zeitraffer, ◀◀ und ▶▶ ändern Tempo und Richtung. Ein Tipp auf Datum und Uhrzeit öffnet alle Zeit-Einstellungen – Springen, Zeitreise und genaues Datum.","#timeBtn"],
["Ereignisse","Finsternisse, Mondphasen, Sternschnuppen, Planetenbegegnungen und historische Momente von 1800 bis 2050. Ein Tipp springt hin – mit passender Zeit, Blickrichtung und auf Wunsch vom besten Beobachtungsort aus.","#tabEvents"],
["Ort","Hier wählst du, von wo aus du den Himmel siehst: aus der Liste, per Koordinaten oder mit deinem eigenen Standort.","#locBtn"],
["Minikarte","Zeigt von oben, wohin du gerade schaust. Antippen dreht den Blick dorthin. Ein- und ausschalten kannst du sie unter Ansicht → Orientierung.","#mm"],
["Suche","Finde jedes Objekt per Name oder Kategorie.","#searchBtn"],
["Ansicht","Zeigt die Einstellungen für das, was du gerade siehst: am Himmel Ebenen, Hervorheben und Legende, im Sonnensystem Bahnen, Gürtel und Planeten-Designs.","#tabView"],
["Entdecken","Weitere Ansichten wie Milchstraße, Astrokarte, Größenvergleich, 3D-Modelle und geführte Reisen, dazu Erklärungsmodelle, Physik-Labor, Quasar-Simulation und die Entstehung der Erde – und Beobachtungstipps und Weltraumwissen.","#tabExplore"],
["Einstellungen & Hilfe","Hinter dem Zahnrad findest du Musik, diese Anleitung, die Legende, Tastenkürzel und die Quellen.","#settingsBtn"]];
const tourEl=$("tour"),tring=$("tring"),tcard=$("tcard");let tourI=-1;
function tourShow(){const s=TOUR[tourI];$("tst").textContent=`Schritt ${tourI+1} von ${TOUR.length}`;$("tti").textContent=s[0];$("ttx").textContent=s[1];$("tnext").textContent=tourI==TOUR.length-1?"Los geht’s":"Weiter";
const el=s[2]&&document.querySelector(s[2]),ok=el&&el.getClientRects().length&&getComputedStyle(el).display!="none";tourEl.classList.toggle("noring",!ok);
if(ok){const r=el.getBoundingClientRect(),pd=6;Object.assign(tring.style,{display:"block",left:r.left-pd+"px",top:r.top-pd+"px",width:r.width+2*pd+"px",height:r.height+2*pd+"px"});
if(r.top+r.height/2>innerHeight/2){tcard.style.top="auto";tcard.style.bottom=innerHeight-r.top+18+"px"}else{tcard.style.bottom="auto";tcard.style.top=r.bottom+18+"px"}}
else{tring.style.display="none";tcard.style.top="auto";tcard.style.bottom="calc(env(safe-area-inset-bottom) + 96px)"}$("tnext").focus()}
function startTour(){closePanels();closeMap();closeSize();closeGal();closeCon();tourI=0;tourEl.hidden=false;tourShow()}
function endTour(){tourEl.hidden=true;tourI=-1;try{localStorage.setItem("sky-tour","1")}catch(e){}}
$("tnext").onclick=()=>{tourI++;if(tourI>=TOUR.length)endTour();else tourShow()};$("tskip").onclick=endTour;$("startTour").onclick=startTour;
// The tutorial remains available in the menu; no automatic overlay at startup.

