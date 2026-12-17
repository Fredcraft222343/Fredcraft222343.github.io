/* ---------- Eigene Planetenoberflächen ---------- */
const DESIGN_NAMES={sonne:"Sonne",merkur:"Merkur",venus:"Venus",erde:"Erde",mars:"Mars",jupiter:"Jupiter",saturn:"Saturn",uranus:"Uranus",neptun:"Neptun",mond:"Mond"};
const DESIGN_ID=Object.fromEntries(Object.entries(DESIGN_NAMES).map(([k,v])=>[v,k]));
const DESIGN={list:[],active:new Map(),local:new Map(),intent:new Map(),gpu:new Map(),pending:new Map(),seq:0};
const DESIGN_MAX=10*1024*1024;
function designSkin(nm){return DESIGN.active.get(DESIGN_ID[nm])?.skin||null}
function designFree(nm){
 planetCache.delete(nm);delete GLP.cache[nm];
 const item=DESIGN.gpu.get(nm);if(item){if(item.gl&&item.tex)item.gl.deleteTexture(item.tex);DESIGN.gpu.delete(nm)}
}
function designGL(nm,skin,gl){
 const old=DESIGN.gpu.get(nm);if(old&&old.id===skin.id&&old.gl===gl)return old.tex;
 designFree(nm);let tx=null;
 try{
  tx=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tx);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,skin.c);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.generateMipmap(gl.TEXTURE_2D);
  if(gl.getError()!==gl.NO_ERROR){gl.deleteTexture(tx);tx=null}
 }catch(e){if(tx)gl.deleteTexture(tx);tx=null}
 DESIGN.gpu.set(nm,{gl,tex:tx,id:skin.id});return tx;
}
function designApply(body,key,skin){
 designFree(DESIGN_NAMES[body]);
 if(skin)DESIGN.active.set(body,{key,skin});else DESIGN.active.delete(body);
}
function designManifest(j){
 if(!j||j.version!==1||!Array.isArray(j.designs))return [];
 const items=[],seen=new Set(),defaults=new Set();
 for(const x of j.designs.slice(0,100)){
  if(!x||!Object.prototype.hasOwnProperty.call(DESIGN_NAMES,x.body)||typeof x.id!=="string"||!/^[a-z0-9][a-z0-9-]{0,39}$/.test(x.id)||
     typeof x.title!=="string"||!x.title.trim()||typeof x.image!=="string"||!/^[a-z0-9][a-z0-9_-]{0,70}\.(?:jpg|jpeg|png|webp)$/i.test(x.image))continue;
  const key=x.body+":"+x.id;if(seen.has(key))continue;seen.add(key);
  const initial=x.default===true&&!defaults.has(x.body);if(initial)defaults.add(x.body);
  items.push({key,body:x.body,title:x.title.trim().slice(0,60),image:x.image,initial});
 }
 return items;
}
async function designDecode(blob){
 if(!blob||blob.size<12||blob.size>DESIGN_MAX)throw new Error("Es sind Bilddateien bis 10 MB möglich.");
 const b=new Uint8Array(await blob.slice(0,12).arrayBuffer());
 const png=[137,80,78,71,13,10,26,10].every((v,i)=>b[i]===v),jpg=b[0]===255&&b[1]===216&&b[2]===255,
 webp=b[0]===82&&b[1]===73&&b[2]===70&&b[3]===70&&b[8]===87&&b[9]===69&&b[10]===66&&b[11]===80;
 if(!png&&!jpg&&!webp)throw new Error("Bitte ein PNG-, JPG- oder WebP-Bild auswählen.");
 const url=URL.createObjectURL(blob);
 try{
  const im=await new Promise((ok,no)=>{const a=new Image();a.onload=()=>ok(a);a.onerror=()=>no(new Error("Das Bild konnte nicht geöffnet werden."));a.src=url});
  const iw=im.naturalWidth,ih=im.naturalHeight;
  if(iw<16||ih<16||iw>8192||ih>8192||iw*ih>33554432)throw new Error("Bitte ein Bild mit 16 bis 8192 Pixeln je Kante und höchstens 32 Megapixeln wählen.");
  const w=1024,h=512,c=document.createElement("canvas");c.width=w;c.height=h;
  const g=c.getContext("2d",{willReadFrequently:true});g.fillStyle="#151822";g.fillRect(0,0,w,h);
  const cw=Math.min(iw,2*ih),ch=cw/2;g.drawImage(im,(iw-cw)/2,(ih-ch)/2,cw,ch,0,0,w,h);
  const p=g.getImageData(0,0,w,h).data,d=new Uint8ClampedArray(w*h*3);
  for(let i=0;i<w*h;i++){d[i*3]=p[i*4];d[i*3+1]=p[i*4+1];d[i*3+2]=p[i*4+2]}
  return {id:++DESIGN.seq,d,w,h,c,cld:null,preview:c.toDataURL("image/jpeg",.72),crop:Math.abs(iw/ih-2)>.03};
 }finally{URL.revokeObjectURL(url)}
}
const designBody=$("designBody"),designPreset=$("designPreset"),designFile=$("designFile"),designPreview=$("designPreview"),designStatus=$("designStatus");
for(const [id,n] of Object.entries(DESIGN_NAMES))designBody.add(new Option(n,id));
designBody.value="mars";
function designUI(message=""){
 const body=designBody.value,a=DESIGN.active.get(body);
 designPreset.replaceChildren(new Option("Standard","standard"),...DESIGN.list.filter(x=>x.body===body).map(x=>new Option(x.title,x.key)));
 if(DESIGN.local.has(body))designPreset.add(new Option("Eigenes Bild (nur hier)","local"));
 designPreset.value=DESIGN.pending.get(body)||a?.key||"standard";
 designPreview.hidden=!a;if(a)designPreview.src=a.skin.preview;else designPreview.removeAttribute("src");
 designStatus.textContent=message||(a?.skin.crop?"Bild aktiv, mittig auf 2:1 zugeschnitten.":a?"Design aktiv.":"Standardoberfläche aktiv.");
}
async function designChoose(body,key,manual=true){
 const token={};DESIGN.intent.set(body,token);DESIGN.pending.delete(body);
 const show=m=>{if(designBody.value===body)designUI(m)};
 if(key==="standard"){designApply(body,key,null);show("");return}
 if(key==="local"){const skin=DESIGN.local.get(body);if(skin)designApply(body,key,skin);show("");return}
 const found=DESIGN.list.find(x=>x.body===body&&x.key===key);if(!found){show("Dieses Design ist nicht eingetragen.");return}
 DESIGN.pending.set(body,key);if(manual)show("Design wird geladen …");
 try{
  const r=await fetch("./Designs/"+found.image,{redirect:"error"});if(!r.ok)throw new Error("Bilddatei fehlt.");
  const n=Number(r.headers.get("content-length"));if(n>DESIGN_MAX)throw new Error("Bilddatei ist zu groß.");
  const skin=await designDecode(await r.blob());if(DESIGN.intent.get(body)!==token)return;
  DESIGN.pending.delete(body);designApply(body,key,skin);show("");
 }catch(e){if(DESIGN.intent.get(body)===token){DESIGN.pending.delete(body);show(manual?"Design nicht geladen. Die bisherige Oberfläche bleibt aktiv.":"")}}
}
designBody.onchange=()=>{designFile.value="";designUI()};
designPreset.onchange=()=>designChoose(designBody.value,designPreset.value);
designFile.onchange=async()=>{
 const body=designBody.value,file=designFile.files[0];designFile.value="";if(!file)return;
 const token={};DESIGN.intent.set(body,token);DESIGN.pending.delete(body);designUI("Bild wird geladen …");
 try{
  const skin=await designDecode(file);if(DESIGN.intent.get(body)!==token)return;
  DESIGN.local.set(body,skin);designApply(body,"local",skin);if(designBody.value===body)designUI();
 }catch(e){if(DESIGN.intent.get(body)===token&&designBody.value===body)designUI(e.message)}
};
$("designView").onclick=()=>{const nm=DESIGN_NAMES[designBody.value];closePanels();openSolar();if(nm!=="Sonne"){const i=SYS.Sonne.b.findIndex(b=>b[0]===nm);if(i>=0)selBody(i)}};
designUI();
async function designBoot(){
 if(!/^https?:$/.test(location.protocol))return;
 try{
  const r=await fetch("./Designs/designs.json",{redirect:"error"});if(!r.ok)return;
  const n=Number(r.headers.get("content-length"));if(n>64000)return;
  const raw=await r.text();if(raw.length>64000)return;
  DESIGN.list=designManifest(JSON.parse(raw));designUI();
  for(const p of DESIGN.list)if(p.initial&&!DESIGN.intent.has(p.body))designChoose(p.body,p.key,false);
 }catch(e){} // Auch ohne Repo-Ordner vollständig mit Standardtexturen nutzbar.
}
designBoot();

function cameraButton(f){if(!mainCameraActive())return;closePanels();camClear(false);zoomBy(f,CX,CY,"step")}
function resetOrbitCamera(){
  camClear();leaveOrbitInspection(false);KT=SOLAR_CAM0.KT;ROT=SOLAR_CAM0.ROT;ORBY=SOLAR_CAM0.ORBY;orbitTarget=null;rollTarget=null;sysZ=sysZt=orbitInner?18:1;
  sysOff=[0,0];sysOffT=[0,0];
}
$("camMinus").onclick=()=>cameraButton(.8);
$("camPlus").onclick=()=>cameraButton(1.25);
$("orbitReset").onclick=resetOrbitCamera;
addEventListener("keydown",e=>{
  if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.target.closest?.("input,select,textarea,[contenteditable=true]")||!mainCameraActive()||panels.some(p=>!p.hidden))return;
  const k=e.key;
  if(k==="+"||k==="=")cameraButton(1.25);
  else if(k==="-"||k==="−"){if(!e.repeat||st.tfov<SKY_MAX_FOV-.01||st.sel)cameraButton(.8)}
  else if(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(k)){
    camClear();const step=e.shiftKey?12:32;
    pan(k==="ArrowLeft"?step:k==="ArrowRight"?-step:0,k==="ArrowUp"?step:k==="ArrowDown"?-step:0);
  }else if(k==="Home"){if(st.sel===SUN&&sysMode()&&!focus)resetOrbitCamera();else returnSky()}
  else if(k.toLowerCase()==="h")returnSky();
  else if(k.toLowerCase()==="e")openPanel("p-events",$("tabEvents"));
  else if(k.toLowerCase()==="z")openPanel("p-time",$("timeBtn"));
  else if(k.toLowerCase()==="o")openPanel("p-loc",$("locBtn"));
  else if(k.toLowerCase()==="j"){if(!st.live)$("tNow").click()}
  else if(k===","||k===".")stepTime(k===","?-1:1);
  // Leertaste nur, wenn kein Bedienelement den Fokus hat – sonst löst sie wie gewohnt dieses Element aus.
  else if(k===" "&&(e.target===document.body||e.target===document.documentElement||e.target.id==="sky")){if(!e.repeat)$("tPlay").click()}
  else return;
  e.preventDefault();
});
