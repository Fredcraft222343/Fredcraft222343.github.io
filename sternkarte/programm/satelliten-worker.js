"use strict";
importScripts("./satellite-v6.0.1.min.js");
const source="https://celestrak.org/NORAD/elements/gp.php?GROUP=active&FORMAT=csv";
const cacheName="sternhimmel-satelliten-v1", cacheData=new URL("sat-gp-cache",self.location.href).href, cacheAttempt=new URL("sat-gp-attempt",self.location.href).href;
const interval=7200000, radius=6378.137;
const keys=["NORAD_CAT_ID","EPOCH","MEAN_MOTION","ECCENTRICITY","INCLINATION","RA_OF_ASC_NODE","ARG_OF_PERICENTER","MEAN_ANOMALY","BSTAR","MEAN_MOTION_DOT","MEAN_MOTION_DDOT"];
let rows=[],generation=0,halted=false;
async function snapshot(){
 if(rows.length||generation)return Boolean(rows.length);
 try{
  const path="../fakten/satelliten/active-20261202-";
  const parts=await Promise.all(Array.from({length:6},async(_,i)=>{
   const response=await fetch(path+(i+1)+".b64");
   if(!response.ok)throw Error("Katalogdatei fehlt");
   return response.text();
  }));
  const bin=Uint8Array.from(atob(parts.join("")),c=>c.charCodeAt(0));
  const text=await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream("gzip"))).text();
  if(!rows.length&&!generation)setRows(text,Date.parse("2026-12-02T21:04:11Z"),"snapshot");
  return Boolean(rows.length);
 }catch{return false}
}
function csvLine(line){
 const cols=[]; let value="",quoted=false;
 for(let i=0;i<line.length;i++){
  const c=line[i];
  if(c==='"'){if(quoted&&line[i+1]==='"'){value+='"';i++}else quoted=!quoted}
  else if(c===","&&!quoted){cols.push(value);value=""}else value+=c;
 }
 if(quoted)return [];
 cols.push(value);return cols;
}
function parseGP(text){
 const [first,...lines]=text.replace(/^\uFEFF/,"").trim().split(/\r?\n/), columns=csvLine(first).map(s=>s.trim());
 if(!keys.every(k=>columns.includes(k))||!columns.includes("OBJECT_NAME"))throw Error("Ungültiges GP-Datenformat");
 const found=new Map();
 for(const line of lines){
  const values=csvLine(line);if(values.length!==columns.length)continue;
  const o=Object.fromEntries(columns.map((c,i)=>[c,values[i].trim()]));
  const id=Number(o.NORAD_CAT_ID), epoch=Date.parse(o.EPOCH+(/Z$|[+-]\d\d:\d\d$/.test(o.EPOCH)?"":"Z"));
  if(!Number.isSafeInteger(id)||id<1||!Number.isFinite(epoch)||!keys.slice(2).every(k=>o[k]!==""&&Number.isFinite(+o[k]))||+o.MEAN_MOTION<=0||+o.ECCENTRICITY<0||+o.ECCENTRICITY>=1)continue;
  if(found.get(id)?.epoch>=epoch)continue;
  const sat=satellite.json2satrec({...o,EPOCH:new Date(epoch).toISOString()});
  if(!sat||sat.error||!Number.isFinite(sat.no))continue;
  const period=1440/+o.MEAN_MOTION, a=6378.137*sat.a, perigee=a*(1-o.ECCENTRICITY)-radius,apogee=a*(1+Number(o.ECCENTRICITY))-radius;
  found.set(id,{sat,id,name:o.OBJECT_NAME||"NORAD "+id,epoch,period,incl:+o.INCLINATION,band:period<225?0:Math.abs(period-1436)<120&&+o.ECCENTRICITY<.12?2:1,perigee,apogee});
 }
 if(!found.size)throw Error("Keine lesbaren Bahnelemente");
 return Array.from(found.values());
}
async function loadGP(){
 if(generation||halted)return;
 let cache=null;try{cache=await caches.open(cacheName)}catch{}
 const cached=cache?await cache.match(cacheData):null;
 if(cached){
  const timestamp=+cached.headers.get("x-gp-loaded");
  try{setRows(await cached.text(),timestamp,"cache");if(Date.now()-timestamp<interval)return;}catch{}
 }
 const attempt=cache?await cache.match(cacheAttempt):null;
 if(attempt&&Date.now()-Number(await attempt.text())<interval){
  if(!rows.length&&!await snapshot())postMessage({type:"error",message:"Kein Katalog verfügbar; die Datenquelle wird nicht erneut abgefragt."});
  return;
 }
 if(cache)await cache.put(cacheAttempt,new Response(String(Date.now())));
 try{
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),30000);
  let live,text;
  try{
   live=await fetch(source,{signal:controller.signal,credentials:"omit",redirect:"error",referrerPolicy:"no-referrer"});
   if(live.status!==200)throw Error("HTTP "+live.status);
   text=await live.text();
  }finally{clearTimeout(timer)}
  const timestamp=Date.now();if(generation===0)setRows(text,timestamp,"active");
  if(cache)try{await cache.put(cacheData,new Response(text,{headers:{"x-gp-loaded":String(timestamp)}}))}catch{}
 }catch(e){halted=true;if(!await snapshot())postMessage({type:"error",message:"CelesTrak ist derzeit nicht erreichbar. Es werden keine Live-Punkte angezeigt."})}
}
function setRows(text,timestamp,kind){
 rows=parseGP(text);
 const publicRows=rows.map(({sat,...info})=>info);
 postMessage({type:"catalog",rows:publicRows,timestamp,kind});
}
function xyz(o,time,g){
 const result=satellite.propagate(o.sat,new Date(time)),p=result?.position;
 if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.y)||!Number.isFinite(p.z))return null;
 const q=satellite.eciToEcf(p,g);
 return [q.y,q.z,q.x]; // +y ist der Nordpol; +z liegt auf dem Nullmeridian.
}
function frame(time,selected){
 const future=time+1050,g=satellite.gstime(new Date(time)),gf=satellite.gstime(new Date(future)),positions=new Float32Array(rows.length*3),next=new Float32Array(rows.length*3);let visible=0;
 for(let i=0;i<rows.length;i++){
  const p=xyz(rows[i],time,g);
  if(!p||Math.hypot(...p)<radius-25){positions[i*3]=NaN;next[i*3]=NaN;continue;}
  positions.set(p,i*3);next.set(xyz(rows[i],future,gf)??p,i*3);visible++;
 }
 const chosen=selected!=null?rows.find(o=>o.id===selected):null;
 const track=chosen?Array.from({length:97},(_,i)=>xyz(chosen,time+chosen.period*60000*i/96,g)):null;
 postMessage({type:"frame",time,future,positions,next,track,visible,selected},[positions.buffer,next.buffer]);
}
onmessage=async({data:d})=>{
 if(d?.type==="load")try{
  if(self.navigator.locks)await self.navigator.locks.request(cacheName,loadGP);else await loadGP();
 }catch{postMessage({type:"error",message:"Der Bahnkatalog konnte nicht geöffnet werden."})}
 else if(d?.type==="import")try{setRows(d.text,0,"import");generation++}catch{postMessage({type:"error",message:"Diese Datei enthält keine lesbaren CelesTrak-GP-Bahndaten."})}
 else if(d?.type==="frame"&&Number.isFinite(d.time))frame(d.time,d.selected);
};
