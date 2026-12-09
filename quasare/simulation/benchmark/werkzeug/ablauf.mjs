// Ablauf ohne force3d (wie für Besucher): Wann wechselt die Stufe, wann kommt die Aufnahme?
import {open,sleep} from './lib.mjs';import fs from 'node:fs';
const [ROOT,OUT,SEK]=process.argv.slice(2);
const B=await open(ROOT);await B.go('quasare/simulation/index.html'+(process.argv[5]||''),300);
await B.ev("try{localStorage.removeItem('quasarQualitaet')}catch(e){}");await B.go('quasare/simulation/index.html'+(process.argv[5]||''),300);
const t0=Date.now(),log=[];let lastS='';
while((Date.now()-t0)/1000<+SEK){const r=await B.ev(`JSON.stringify({mode:window.__qa&&__qa.mode,stufe:window.__qa&&__qa.qualName?__qa.qualName(__qa.qual()):'-',knopf:[...document.querySelectorAll('.q-tog button')].map(b=>b.hidden?'':b.textContent).filter(x=>/Qualität/.test(x))[0]||'-',t:window.__qa?+__qa.time().toFixed(1):0})`,8000);
 const s=((Date.now()-t0)/1000).toFixed(0);const o=JSON.parse(r);const key=o.mode+'|'+o.stufe+'|'+o.knopf;if(key!==lastS){log.push(s+' s: '+key+' (t='+o.t+')');console.log(s,key,o.t);lastS=key}await sleep(1000)}
await B.shot(OUT+'.png');fs.writeFileSync(OUT+'.json',JSON.stringify({ablauf:log,fehler:B.errs,warnungen:B.logs.slice(0,10)},null,1));console.log(B.errs,B.logs.slice(0,5));B.close();process.exit(0);
