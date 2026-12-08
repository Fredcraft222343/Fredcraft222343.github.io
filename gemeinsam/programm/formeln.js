/* Formeln in „Astronomie lernen“ mit KaTeX (LaTeX-Satz, MIT-Lizenz, lokal unter gemeinsam/bibliotheken/katex-0.16.22/).
   Jede Formel steht im HTML als <span class="tex" data-tex="LaTeX">Ersatztext</span>; „texD“ setzt sie abgesetzt.
   KaTeX (rund 300 kB mit Schriften) wird erst geladen, wenn das Panel zum ersten Mal aufgeht. Bis dahin
   und falls das Laden scheitert, bleibt der Ersatztext stehen. */
(()=>{
 const P=document.getElementById("p-lernen");if(!P)return;
 const DIR="./gemeinsam/bibliotheken/katex-0.16.22/";let state=0;
 const render=()=>{for(const e of P.querySelectorAll(".tex[data-tex]")){if(e.dataset.texOk)continue;
  try{katex.render(e.dataset.tex,e,{displayMode:e.classList.contains("texD"),throwOnError:false,output:"htmlAndMathml"});e.dataset.texOk="1"}catch(_){}}};
 const load=()=>{if(state)return;state=1;
  const l=document.createElement("link");l.rel="stylesheet";l.href=DIR+"katex.min.css";document.head.append(l);
  const s=document.createElement("script");s.src=DIR+"katex.min.js";s.onload=render;s.onerror=()=>{state=0;s.remove()};document.head.append(s)};
 if(!P.hidden)load();
 else new MutationObserver((m,o)=>{if(!P.hidden){o.disconnect();load()}}).observe(P,{attributes:true,attributeFilter:["hidden"]});
})();
