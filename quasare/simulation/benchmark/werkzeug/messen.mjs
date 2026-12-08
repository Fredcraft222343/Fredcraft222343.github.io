// Benchmark der 3D-Quasar-Simulation (WebGPU): Einzelkosten (#bench) und Dauerlast je Qualitätsstufe
import {open,sleep} from './lib.mjs';import fs from 'node:fs';
const ROOT=process.argv[2],OUT=process.argv[3],W=+(process.argv[4]||1280),H=+(process.argv[5]||800),DPR=+(process.argv[6]||1);
const res={root:ROOT,viewport:`${W}x${H}@${DPR}`,datum:new Date().toISOString()};
// GPU-Belegung: Zeit von jedem submit bis onSubmittedWorkDone, Überlappungen nur einmal gezählt
const INJ=`(()=>{const Q=GPUQueue.prototype,o=Q.submit;window.__gb={busy:0,end:0,n:0};
 Q.submit=function(c){const t=performance.now();const r=o.call(this,c);const g=window.__gb;g.n++;this.onSubmittedWorkDone().then(()=>{const e=performance.now();g.busy+=Math.max(0,e-Math.max(t,g.end));g.end=Math.max(g.end,e)});return r};
 const oe=GPUCommandEncoder.prototype.beginRenderPass;window.__rp=0;GPUCommandEncoder.prototype.beginRenderPass=function(d){window.__rp++;return oe.call(this,d)};
 const oc=GPUComputePassEncoder.prototype.dispatchWorkgroups;window.__dw=0;GPUComputePassEncoder.prototype.dispatchWorkgroups=function(...a){window.__dw++;return oc.apply(this,a)}})()`;
const B=await open(ROOT,{w:W,h:H,dpr:DPR});
await B.send('Page.addScriptToEvaluateOnNewDocument',{source:INJ});
await B.send('Performance.enable');
const metr=async()=>{const r=await B.send('Performance.getMetrics');const m={};for(const x of r.result.metrics)m[x.name]=x.value;return m};
// 1) Einzelkosten
await B.go('quasare/simulation/index.html#bench_noui',1000);
let bt='';for(let i=0;i<90;i++){bt=await B.ev(`document.getElementById('dbg').textContent`,10000);if(/rhoMax/.test(bt))break;await sleep(2000)}
res.einzelkosten=bt;console.log(bt);
// 2) Dauerlast
const ADP=await B.ev(`navigator.gpu.requestAdapter({powerPreference:'high-performance'}).then(a=>{const i=a.info;return [i.vendor,i.architecture,i.description].join(' | ')})`,30000);res.gpu=ADP;
const mess=async(name,sek)=>{const a=await B.ev(`JSON.stringify({t:performance.now(),b:__gb.busy,n:__gb.n,rp:__rp,dw:__dw,st:__qa.time(),f:__q3.R.frameN||0,s:__q3.R.scale,w:__q3.R.cv.width,h:__q3.R.cv.height})`);const m0=await metr();
 await sleep(sek*1000);
 const b=await B.ev(`JSON.stringify({t:performance.now(),b:__gb.busy,n:__gb.n,rp:__rp,dw:__dw,st:__qa.time(),f:__q3.R.frameN||0,s:__q3.R.scale,w:__q3.R.cv.width,h:__q3.R.cv.height})`);const m1=await metr();
 const A=JSON.parse(a),Bq=JSON.parse(b),dt=(Bq.t-A.t)/1000;
 const r={bilderProSek:+((Bq.f-A.f)/dt).toFixed(1),gpuBelegtProzent:+((Bq.b-A.b)/(Bq.t-A.t)*100).toFixed(1),renderPaesseProSek:Math.round((Bq.rp-A.rp)/dt),computeDispatchesProSek:Math.round((Bq.dw-A.dw)/dt),
  simZeitProSek:+((Bq.st-A.st)/dt).toFixed(2),cpuSkriptMsProSek:+((m1.ScriptDuration-m0.ScriptDuration)*1000/dt).toFixed(0),cpuGesamtMsProSek:+((m1.TaskDuration-m0.TaskDuration)*1000/dt).toFixed(0),
  aufloesung:Math.round(Bq.s*100)+' % von '+Bq.w+'x'+Bq.h};
 console.log(name,JSON.stringify(r));return r};
res.dauerlast={};
const warte=async()=>{for(let i=0;i<60;i++){const r=await B.ev("window.__qa&&__qa.mode==='3d'&&window.__q3&&__q3.R.frameN>2?'ok':'-'",5000);if(r==='ok')return true;await sleep(1000)}return false};
const HASH=process.argv[7]||'#noui_force3d';
await B.go('quasare/simulation/index.html'+HASH,500);await warte();
const stufen=JSON.parse(await B.ev("JSON.stringify([0,1,2,3,4].map(k=>{try{return __qa.qualName(k)}catch(e){return null}}).filter(Boolean))"));console.log('Stufen',stufen);
for(let q=0;q<stufen.length;q++){
 await B.go('quasare/simulation/index.html'+HASH,500);await warte();
 await B.ev(`__qa.setQual(${q})`);await sleep(8000);
 const n=stufen[q];res.dauerlast[n]={laeuft:await mess(n+' läuft',10)};
 await B.ev(`__qa.setPlaying(false)`);await sleep(8000);
 res.dauerlast[n].pausiert=await mess(n+' pausiert',6);
}
res.fehler=B.errs;res.warnungen=B.logs.slice(0,10);
fs.writeFileSync(OUT,JSON.stringify(res,null,1));B.close();process.exit(0);
