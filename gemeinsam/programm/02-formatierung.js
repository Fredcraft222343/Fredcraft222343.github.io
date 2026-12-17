/* ---------- Info ---------- */
// Zahlen deutsch formatieren. Ein Formatierer je Nachkommastelle wird wiederverwendet (toLocaleString legt bei jedem Aufruf
// einen neuen an und kostet in der Zeichenschleife spürbar Zeit). „-0“ nach dem Runden wird zu „0“.
const NF_CACHE=[];
const nf=(x,d=0)=>{const s=(NF_CACHE[d]||(NF_CACHE[d]=new Intl.NumberFormat("de-DE",{maximumFractionDigits:d}))).format(x);return s==="-0"?"0":s};
const fly=ly=>!Number.isFinite(ly)||ly<=0?"unbekannt":ly<1e4?nf(ly,ly<10?2:0)+" Lj":ly<1e6?nf(ly/1e3,1)+" Tsd. Lj":ly<1e9?nf(ly/1e6,1)+" Mio. Lj":nf(ly/1e9,2)+" Mrd. Lj";
// ab 100 ohne Nachkommastelle („140 Mio.“ statt „140,0 Mio.“)
const fmass=m=>{const r=x=>nf(x,x<100?1:0);return m<1e3?r(m)+" Sonnenmassen":m<1e9?r(m/1e6)+" Mio. Sonnenmassen":r(m/1e9)+" Mrd. Sonnenmassen"};
const fkm=k=>k<1e6?nf(k)+" km":k<0.1*AU_KM?nf(k/1e6,1)+" Mio. km":nf(k/AU_KM,1)+" AE";
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function bars(rows){const mn=Math.min(...rows.map(r=>r[1])),mx=Math.max(...rows.map(r=>r[1]));const scale=v=>mx===mn?100:Math.max(2,100*Math.log1p(v/mn)/Math.log1p(mx/mn));return`<div class="cmp"><small class="nt">Logarithmischer Größenvergleich</small>${rows.map(r=>`<div><span>${esc(r[0])}</span><i style="width:${scale(r[1])}%;${r[2]?"background:"+r[2]:""}"></i></div>`).join("")}</div>`}
const info=document.getElementById("info");
