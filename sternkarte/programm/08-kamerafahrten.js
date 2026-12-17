/* ---------- Kamerafahrten und Fokus-Einblendung ----------
   Ein angetipptes Objekt am Himmel wird angeflogen statt angesprungen: Die Blickrichtung folgt dem Großkreis
   (Kugelinterpolation), weich beschleunigt und abgebremst. Liegt das Ziel weit entfernt, zoomt die Kamera unterwegs
   heraus, damit Start und Ziel gemeinsam im Bild sind, und erst gegen Ende wieder hinein. Während der Fahrt erscheint
   der Name groß mit Kerndaten; die Objektkarte gleitet bei der Ankunft herein. Jede Eingabe übernimmt sofort.
   Bei reduzierter Bewegung (Systemeinstellung) springt die Kamera wie bisher. */
// camFlight und focusTimer stehen in 02-planetarium-eingabe.js: select() braucht sie schon beim Start (openSolar).
const camEase=u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;
const camDir=(az,alt)=>[Math.cos(alt*D)*Math.sin(az*D),Math.cos(alt*D)*Math.cos(az*D),Math.sin(alt*D)];
const camAzAlt=v=>[(Math.atan2(v[0],v[1])/D+360)%360,Math.asin(Math.max(-1,Math.min(1,v[2])))/D];
function camTarget(o){setup();const[a,z]=altaz(o.v);return camDir(z,Math.max(-85,Math.min(89.5,a)))}
function camFlyTo(o,fov1,done){
 const v0=camDir(st.az,st.alt),v1=camTarget(o),ang=Math.acos(Math.max(-1,Math.min(1,v0[0]*v1[0]+v0[1]*v1[1]+v0[2]*v1[2])))/D,fov0=st.fov;
 const dur=Math.max(950,Math.min(2600,650+ang*10+Math.abs(Math.log(fov0/fov1))*210));
 // In der Mitte der Fahrt sollen Start und Ziel zugleich zu sehen sein: so weit heraus, wie der Winkel verlangt
 const need=Math.min(SKY_MAX_FOV*.9,ang*1.25+fov1);
 camFlight={o,t0:performance.now(),dur,az0:st.az,alt0:st.alt,fov0,fov1,bump:Math.max(0,Math.log(need/Math.max(fov0,fov1))),done};
 st.goto=null;st.track=false;st.tfov=fov1;
 return dur;
}
function camFlightStep(now){
 const f=camFlight,u=Math.min(1,(now-f.t0)/f.dur),e=camEase(u),v0=camDir(f.az0,f.alt0),v1=camTarget(f.o);
 const dot=Math.max(-1,Math.min(1,v0[0]*v1[0]+v0[1]*v1[1]+v0[2]*v1[2])),om=Math.acos(dot);let v=v1;
 if(om>1e-4){const s=Math.sin(om),k0=Math.sin((1-e)*om)/s,k1=Math.sin(e*om)/s;v=[v0[0]*k0+v1[0]*k1,v0[1]*k0+v1[1]*k1,v0[2]*k0+v1[2]*k1]}
 [st.az,st.alt]=camAzAlt(v);st.alt=Math.max(-85,Math.min(89.5,st.alt));
 // Blickfeld logarithmisch, Hineinzoomen erst nach dem ersten Fünftel der Fahrt
 const ez=camEase(Math.max(0,Math.min(1,(u-.18)/.82)));
 st.fov=Math.exp(Math.log(f.fov0)*(1-ez)+Math.log(f.fov1)*ez+f.bump*Math.sin(Math.PI*u));st.tfov=f.fov1;
 if(u>=1){camFlight=null;st.fov=st.tfov=f.fov1;st.track=true;f.done?.()}
}
// Eingaben (Ziehen, Mausrad, Tasten) beenden die Fahrt: Die Karte erscheint dann sofort
function camFlightCancel(){if(!camFlight)return;camFlight=null;st.tfov=st.fov;if(st.sel&&info.hidden&&info.dataset.pending==="1"){delete info.dataset.pending;info.hidden=false}}
/* Fokus-Einblendung: Art, Name und zwei, drei Kerndaten, groß und ruhig über dem Bild */
function focusEl(){return document.getElementById("focusTitle")}
function focusFacts(o){
 if(o.t==="star")return{kind:"Fixstern"+(o.con?" · "+o.con:""),facts:[o.dist?fly(o.dist):"",o.rad?nf(o.rad,o.rad<1?2:o.rad<10?1:0)+" × Sonnenradius":"",Number.isFinite(o.mag)?nf(o.mag,2)+" mag":""]};
 if(o.t==="bh")return{kind:o.mass>1e5?"Supermassereiches Schwarzes Loch":"Stellares Schwarzes Loch",facts:[fly(o.dist),fmass(o.mass)]};
 if(o.t==="qso")return{kind:"Quasar · aktiver Galaxienkern",facts:["z = "+nf(o.z,2),"Licht "+nf(o.lt/1e9,1)+" Mrd. Jahre unterwegs"]};
 if(o.t==="skybody")return{kind:o.name==="Mond"?"Mond · am Himmel":"Planet · am Himmel",facts:[fkm(o.au*AU_KM),nf(o.phase*100)+" % beleuchtet"]};
 return{kind:"",facts:[]};
}
function focusShow(name,kind,facts,ms=3200){
 const el=focusEl();if(!el)return;clearTimeout(focusTimer);
 el.querySelector(".ftKind").textContent=kind;el.querySelector(".ftName").textContent=name;
 el.querySelector(".ftFacts").replaceChildren(...facts.filter(Boolean).map(t=>{const s=document.createElement("span");s.textContent=t;return s}));
 el.hidden=true;void el.offsetWidth;el.hidden=false;
 focusTimer=setTimeout(()=>{el.hidden=true},ms);
}
function focusHide(){const el=focusEl();clearTimeout(focusTimer);if(el&&!el.hidden)el.hidden=true}
// Anflug am Himmel mit Einblendung; done läuft bei der Ankunft (Karte zeigen, 3D-Ansicht öffnen)
function camFlyFocus(o,fov1,done){
 const dur=camFlyTo(o,fov1,()=>{if(info.dataset.pending==="1"){delete info.dataset.pending;info.hidden=false}done?.()}),F=focusFacts(o);
 // Karte sofort verbergen (ohne Ausblenden): showInfo hat sie eben schon gefüllt und angezeigt
 info.dataset.pending="1";info.style.transition="none";info.hidden=true;void info.offsetWidth;info.style.transition="";
 clearTimeout(focusTimer);focusTimer=setTimeout(()=>focusShow(o.name,F.kind,F.facts,dur*.55+2600),Math.max(0,dur*.45));
}
