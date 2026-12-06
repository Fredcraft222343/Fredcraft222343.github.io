/* Quasar-Simulation (Jayden): Gas und Magnetfeld werden live auf der Grafikkarte gerechnet (WebGPU),
   Licht folgt gekrümmten Bahnen. Die Simulation ist eine eigene Seite unter quasare/simulation/ und wird
   erst beim Öffnen geladen, damit die Sternkarte schnell startet. Beim Schließen wird der Rahmen geleert:
   Dann gibt der Browser die Grafikkarte wieder frei. Die Sternkarte pausiert, solange die Simulation offen ist. */
const QSIM={on:false};
const qsimEl=document.getElementById("qsim"),qsimFr=document.getElementById("qsimFrame");
// video=true: vorgerechnete Aufnahme (läuft ruckelfrei auch ohne starke Grafikkarte, alle Menüs, aber feste Kamerafahrt)
// o: Quasar aus der Objektkarte. Seine Masse geht mit; die Simulation rechnet dimensionslos (Einheit r_s)
// und gibt Zeiten, Größen und Einfallraten dann für dieses Objekt an (qm = Masse, qn = Name).
function openQsim(video,o){closePanels();closeMap();info.hidden=true;QSIM.on=true;qsimEl.hidden=false;
 const obj=o&&o.t==="qso"&&o.mass?"&qm="+o.mass+"&qn="+encodeURIComponent(o.name):"";
 qsimFr.src="./quasare/simulation/#eingebettet"+(video===true?"_video":"")+obj;qsimFr.focus()}
function closeQsim(){if(!QSIM.on)return;QSIM.on=false;qsimEl.hidden=true;qsimFr.src="about:blank"}
document.getElementById("openQsim").onclick=()=>openQsim(false);
document.getElementById("openQsimV").onclick=()=>openQsim(true);
// Die Simulation meldet „Zurück“ (Knopf oder Esc) per Nachricht, weil Tasten im Rahmen nicht bei der Seite ankommen
addEventListener("message",e=>{if(e.source===qsimFr.contentWindow&&e.data&&e.data.quasarSim==="close")closeQsim()});
addEventListener("keydown",e=>{if(e.key==="Escape"&&QSIM.on){e.stopImmediatePropagation();closeQsim()}},true);
