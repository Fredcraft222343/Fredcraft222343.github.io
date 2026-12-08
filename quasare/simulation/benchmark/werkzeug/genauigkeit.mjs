// Genauigkeit: Abweichung der Felder (Dichte, Impuls, Energie, Magnetfeld) zwischen Läufen mit gleicher Schrittzahl.
// Rauschgrenze: zwei identische Läufe derselben Fassung. Verglichen: alte Fassung, neue Fassung (Block), neue Fassung live in „Schwaches Gerät“.
import {open,sleep} from './lib.mjs';import fs from 'node:fs';
const [VOR,NACH,OUT]=process.argv.slice(2);
const warte=async B=>{for(let i=0;i<90;i++){const r=await B.ev("window.__qa&&__qa.mode==='3d'&&window.__q3?'ok':'-'",5000);if(r==='ok')return;await sleep(1000)}throw 'kein 3D'};
const RUN=N=>`(async()=>{window.__hold=true;await new Promise(r=>setTimeout(r,800));await __q3.dev.queue.onSubmittedWorkDone();const s=__q3.sim;s.reset();s.par.feed=1;s.writeU();for(let i=0;i<${N};i+=8){s.step(Math.min(8,${N}-i));await s.d.queue.onSubmittedWorkDone()}return s.time})()`;
const GRAB=name=>`(async()=>{const s=__q3.sim;window.__st=window.__st||{};window.__st['${name}']={UA:await s.read(s.bUA),UB:await s.read(s.bUB),t:s.time};return 'ok'})()`;
const B64=name=>`(()=>{const a=window.__st['${name}'];const u=new Uint8Array(a.UA.buffer.byteLength+a.UB.buffer.byteLength);u.set(new Uint8Array(a.UA.buffer),0);u.set(new Uint8Array(a.UB.buffer),a.UA.buffer.byteLength);let b='';for(let i=0;i<u.length;i+=8192)b+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(b)})()`;
const res={};
// neue Fassung: live in „Schwaches Gerät“
let B=await open(NACH);await B.go('quasare/simulation/index.html#noui_force3d_schwach',500);await warte(B);
for(let i=0;i<180;i++){const t=+await B.ev('__qa.time()');if(t>=2.5)break;await sleep(1000)}
await B.ev('window.__hold=true');await sleep(2000);await B.ev(GRAB('live'));
const t=+await B.ev("__st.live.t"),dt=+await B.ev('__q3.sim.dt');const N=Math.round(t/dt);res.schritte=N;res.t=t;res.stufe_live=await B.ev('__qa.qualName(__qa.qual())');
await B.ev(RUN(N),600000);await B.ev(GRAB('neu1'));await B.ev(RUN(N),600000);await B.ev(GRAB('neu2'));
const data={live:await B.ev(B64('live'),120000),neu1:await B.ev(B64('neu1'),120000),neu2:await B.ev(B64('neu2'),120000)};B.close();await sleep(1500);
B=await open(VOR);await B.go('quasare/simulation/index.html#noui_force3d',500);await warte(B);
await B.ev(RUN(N),600000);await B.ev(GRAB('alt1'));await B.ev(RUN(N),600000);await B.ev(GRAB('alt2'));
data.alt1=await B.ev(B64('alt1'),120000);data.alt2=await B.ev(B64('alt2'),120000);B.close();
const F=k=>{const b=Buffer.from(data[k],'base64');return new Float32Array(b.buffer,b.byteOffset,b.length/4)};
const A={};for(const k in data)A[k]=F(k);
const n=64,m=n+1,nf=m**3;
// Komponenten: UA = (rho, rho v), UB = (E, B); nur echte Zellen
const cmp=(a,b)=>{const out={};const names=['Dichte','Impuls x','Impuls y','Impuls z','Energie','B x','B y','B z'];
 for(let c=0;c<8;c++){let d2=0,r2=0,mx=0,ref=0;const base=c<4?0:nf*4,o=c%4;
  for(let k=0;k<n;k++)for(let j=0;j<n;j++)for(let i=0;i<n;i++){const q=base+4*(i+m*(j+m*k))+o,x=a[q],y=b[q];d2+=(x-y)**2;r2+=y*y;mx=Math.max(mx,Math.abs(x-y));ref=Math.max(ref,Math.abs(y))}
  out[names[c]]={relL2:+(Math.sqrt(d2/r2)).toExponential(2),maxRel:+(mx/ref).toExponential(2)}}return out};
res.rauschen_alt_vs_alt=cmp(A.alt2,A.alt1);
res.rauschen_neu_vs_neu=cmp(A.neu2,A.neu1);
res.neu_vs_alt=cmp(A.neu1,A.alt1);
res.schwach_live_vs_alt=cmp(A.live,A.alt1);
console.log(JSON.stringify(res,null,1));fs.writeFileSync(OUT,JSON.stringify(res,null,1));process.exit(0);
