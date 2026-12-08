/* Quasar-Simulation (Jayden): Gas und Magnetfeld werden live auf der Grafikkarte gerechnet (WebGPU),
   Licht folgt gekrümmten Bahnen. Die Simulation ist eine eigene Seite unter quasare/simulation/ und wird
   erst beim Öffnen geladen, damit die Sternkarte schnell startet. Beim Schließen wird der Rahmen geleert:
   Dann gibt der Browser die Grafikkarte wieder frei. Die Sternkarte pausiert, solange die Simulation offen ist. */
const QSIM={on:false};
const qsimEl=document.getElementById("qsim"),qsimFr=document.getElementById("qsimFrame");
// video=true: vorgerechnete Aufnahme (läuft ruckelfrei auch ohne starke Grafikkarte, alle Menüs, aber feste Kamerafahrt)
// o: Quasar aus der Objektkarte. Seine Masse geht mit; die Simulation rechnet dimensionslos (Einheit r_s)
// und gibt Zeiten, Größen und Einfallraten dann für dieses Objekt an (qm = Masse, qn = Name).
function openQsim(video,o){closePanels();closeMap();info.hidden=true;QSIM.on=true;qsimEl.hidden=false;qsimFr.title="Quasar-Simulation";
 const obj=o&&o.t==="qso"&&o.mass?"&qm="+o.mass+"&qn="+encodeURIComponent(o.name):"";
 qsimFr.src="./quasare/simulation/#eingebettet"+(video===true?"_video":"")+obj;qsimFr.focus()}
function closeQsim(){if(!QSIM.on)return;QSIM.on=false;qsimEl.hidden=true;qsimFr.src="about:blank"}
document.getElementById("openQsim").onclick=()=>openQsim(false);
document.getElementById("openQsimV").onclick=()=>openQsim(true);
// Erklärungsmodelle (erklaerungsmodelle/, WebGL 2): künstlerische 3D-Darstellung mit Erklärkarten, als Ergänzung zur
// physikalischen Simulation. which = "quasar" (6 Phasen der Entstehung), "schwarzes-loch" (Quasar gleich in der Ansicht
// Schwarzes Loch) oder "sonne" (Oberfläche und Aufbau). Geöffnet werden sie aus dem Physik-Labor und aus der Objektkarte;
// das Vollbild-Fenster liegt über dem Labor, „Zurück“ führt also wieder ins Labor.
// Sie nutzen dasselbe Vollbild-Fenster und melden „Zurück“ genauso wie die Simulation.
// Die 2D-Modelle zur Himmelsmechanik (erklaerungsmodelle/himmelsmechanik.html) öffnen sich im selben Fenster.
const HIMMELSMECHANIK=["kepler1","kepler2","kepler3","gravitation","zentripetal","erde","horizont"];
function openModel3d(which){closePanels();closeMap();info.hidden=true;QSIM.on=true;qsimEl.hidden=false;
 if(HIMMELSMECHANIK.includes(which)){qsimFr.title="Erklärungsmodelle: Himmelsmechanik und Horizontsystem";qsimFr.src="./erklaerungsmodelle/himmelsmechanik.html?eingebettet#"+which;qsimFr.focus();return}
 const sun=which==="sonne",bh=which==="schwarzes-loch";qsimFr.title="Erklärungsmodelle: "+(sun?"Die Sonne in 3D":bh?"Schwarzes Loch":"Wie ein Quasar entsteht");
 qsimFr.src="./erklaerungsmodelle/?eingebettet#"+(sun?"sonne":bh?"schwarzes-loch":"quasar");qsimFr.focus()}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-model3d]");if(b)openModel3d(b.dataset.model3d)});
// Die Simulation meldet „Zurück“ (Knopf oder Esc) per Nachricht, weil Tasten im Rahmen nicht bei der Seite ankommen
// Nachrichten aus dem Vollbild-Fenster: "close" schließt es; "title" meldet ein anderes Erklärungsmodell (Fenstertitel für Screenreader)
addEventListener("message",e=>{if(e.source!==qsimFr.contentWindow||!e.data)return;const d=e.data;
 if(d.quasarSim==="close")closeQsim();else if(d.quasarSim==="title"&&typeof d.title==="string"&&QSIM.on)qsimFr.title=d.title.slice(0,120)});
addEventListener("keydown",e=>{if(e.key==="Escape"&&QSIM.on){e.stopImmediatePropagation();closeQsim()}},true);
