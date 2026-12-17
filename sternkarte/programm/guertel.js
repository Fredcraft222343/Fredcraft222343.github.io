/* Schematic populations, deliberately not an asteroid catalogue. */
const KIRKWOOD=[
 {a:5.203/(3**(2/3)),half:.027},
 {a:5.203/((5/2)**(2/3)),half:.021}
];
const BELTS=[
 {id:"main",name:"Asteroidengürtel",range:[2.2,3.2],count:680,color:"#ffd095",on:true},
 {id:"kuiper",name:"Kuipergürtel",range:[30,50],count:340,color:"#89cfff",on:false},
 {id:"trojan",name:"Jupiters Trojaner",range:[4.8,5.6],count:220,color:"#b4e59b",on:false}
];
for(const [i,B] of BELTS.entries()){
 try{const q=localStorage.getItem("atlas-belt-"+B.id);if(q!==null)B.on=q==="1"}catch(e){}
 const rand=seeded(281+232*i);
 B.points=Array.from({length:B.count},(_,index)=>{
  let a;
  do{a=B.range[0]+(B.range[1]-B.range[0])*rand()}
  while(B.id==="main"&&KIRKWOOD.some(g=>Math.abs(g.a-a)<g.half));
  const angle=B.id==="trojan"?(index%2?1:-1)*Math.PI/3+(rand()+rand()-1)*.39:rand()*2*Math.PI;
  const tilt=(rand()+rand()-1)*(i?.16:.105),phase=rand()*2*Math.PI;
  return {a,angle,tilt,phase,weight:Math.floor(rand()*3)}
 })
}
// Zeichnet die Punkte der Gürtel; ihre Namen kommen als Vorschläge zurück (labels) und werden zusammen mit den
// Planetennamen zuletzt gesetzt, damit kein Planet sie übermalt und sie einander ausweichen.
function drawAsteroidBelts(x,y,ppa,labels=[]){
 if(focus||ppa<=0)return labels;
 const d=simDays(),scale=a=>a+compactMix*(compactR(a)-a),rMax=2*Math.hypot(W,H);
 for(const B of BELTS){
  const trojan=B.id==="trojan";
  if(!B.on||orbitInner&&B.id!=="main"||scale(B.range[0])*ppa>rMax||scale(B.range[1])*ppa<14)continue;
  const groups=[[],[],[]];
  let jupiterAngle=0;
  if(trojan){const j=SYS.Sonne.b.findIndex(b=>b[0]==="Jupiter");if(j<0)continue;const q=body3(SYS.Sonne,j);jupiterAngle=Math.atan2(q[1],q[0])}
  for(let pi=0,step=Q.belts<1?Math.round(1/Q.belts):1;pi<B.points.length;pi+=step){
   const p=B.points[pi],ang=p.angle+(trojan?jupiterAngle+.022*Math.sin(d/600+p.phase):((d/(365.256*Math.pow(p.a,1.5)))%1)*Math.PI*2);
   // P3 itself applies the same compact distance transform as the planets.
   const v=P3([p.a*Math.cos(ang),p.a*Math.sin(ang),p.a*p.tilt*Math.sin(ang+p.phase)]);
   const X=x+v[0]*ppa,Y=y+v[1]*ppa;
   if(X>=0&&X<=W&&Y>=0&&Y<=H)groups[p.weight].push([X,Y]);
  }
  cx.save();
  for(let i=0;i<groups.length;i++){
   const k=[.72,1.02,1.4][i];cx.fillStyle=B.color+["48","8c","c2"][i];
   for(const p of groups[i])cx.fillRect(p[0]-k/2,p[1]-k/2,k,k);
  }
  const a=(B.range[0]+B.range[1])/2;
  const marks=trojan?[[[jupiterAngle+Math.PI/3],"Trojaner L4"],[[jupiterAngle-Math.PI/3],"Trojaner L5"]]:[[[-.58,.75,2.25,-2.05,3.05],B.name]];
  for(const [angles,name] of marks)labels.push({t:name,color:B.color,belt:true,cands:angles.map(t=>{const u=P3([a*Math.cos(t),a*Math.sin(t),0]);return[x+u[0]*ppa+6,y+u[1]*ppa-9]})});
  cx.restore();
 }
 return labels;
}
function syncBeltButtons(){
 for(const el of document.querySelectorAll("[data-belt]")){const b=BELTS.find(o=>o.id===el.dataset.belt);if(b){el.classList.toggle("on",b.on);el.setAttribute("aria-pressed",String(b.on))}}
}
function beltSwitch(id){
 const b=BELTS.find(x=>x.id===id);if(!b)return;
 b.on=!b.on;try{localStorage.setItem("atlas-belt-"+b.id,b.on?"1":"0")}catch(e){}
 syncBeltButtons();
}
document.addEventListener("click",e=>{const el=e.target.closest("[data-belt]");if(el)beltSwitch(el.dataset.belt)});
syncBeltButtons();
