/* Schematische Quasardarstellung: Das Licht gehört zum aktiven Galaxienkern,
   nicht zum Schwarzen Loch. Jet-Ausrichtungen sind nicht vermessen. */
const QUASAR_JETS=new Map([["3C 273","jet"],["3C 279","blazar"],["OJ 287","blazar"],["Markarian 421","blazar"]]);
const quasarJetMode=o=>QUASAR_JETS.get(o.name)||null;

function drawQuasarMarker(g,x,y,r,color,outline=false){
 g.save();g.strokeStyle=color;g.fillStyle=color;g.lineWidth=Math.max(1.1,r*.28);
 g.beginPath();g.moveTo(x,y-r);g.lineTo(x+r,y);g.lineTo(x,y+r);g.lineTo(x-r,y);g.closePath();
 if(outline)g.stroke();else g.fill();g.restore();
}
function drawQuasarVisual(g,o,R,pitch=.29,roll=-.20,t=0,jets=true){
 if(!Number.isFinite(R)||R<=0)return;
 const jet=jets&&quasarJetMode(o),flat=.38+.46*Math.abs(Math.sin(pitch));
 const ellipse=(rx,ry)=>{g.beginPath();g.ellipse(0,0,rx,ry,0,0,Math.PI*2);g.fill()};
 const radial=(r,stops)=>{const a=g.createRadialGradient(0,0,0,0,0,r);for(const [p,c] of stops)a.addColorStop(p,c);return a};
 g.save();g.rotate(roll);
 // Weiche Galaxienkomponente; über den echten Wirt sagt dieses Modell nichts aus.
 g.save();g.scale(1,flat);
 const host=radial(R*2.7,[[0,"rgba(145,182,255,.62)"],[.28,"rgba(100,136,224,.35)"],[.60,"rgba(113,111,203,.16)"],[1,"rgba(113,111,203,0)"]]);
 g.fillStyle=host;ellipse(R*2.7,R*2.7);
 for(let i=0;i<24;i++){
   const k=i/24,a=i*2.39996323+.015*t,r=R*(.38+1.78*k),pr=R*(.014+.037*k);
   g.save();g.translate(Math.cos(a)*r,Math.sin(a)*r);
   g.fillStyle=`rgba(143,179,255,${.04+(i%7)*.014})`;
   ellipse(pr,pr);g.restore();
 }
 g.restore();
 if(jet==="jet"){
   // Explizit asymmetrisch: 3C 273 ist für seinen herausragenden sichtbaren Jet bekannt.
   for(const [length,amp] of [[-R*2.9,1],[R*1.1,.20]]){
     const glow=g.createLinearGradient(0,0,0,length);
     glow.addColorStop(0,`rgba(155,232,255,${amp*.72})`);
     glow.addColorStop(.24,`rgba(106,202,255,${amp*.76})`);
     glow.addColorStop(1,"rgba(106,202,255,0)");
     g.fillStyle=glow;g.beginPath();g.moveTo(-R*.12,0);
     g.quadraticCurveTo(-R*.30,length*.56,R*.035,length);
     g.quadraticCurveTo(R*.16,length*.48,R*.12,0);g.closePath();g.fill();
     g.strokeStyle=glow;g.lineWidth=Math.max(.65,R*.038);
     g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-R*.05,length*.54,R*.035,length);g.stroke();
   }
 }else if(jet==="blazar"){
   // Bei einem fast auf uns gerichteten Jet ist nur die Projektion angedeutet.
   g.save();g.rotate(.26);
   const proj=radial(R*1.33,[[0,"rgba(224,249,255,.92)"],[.28,"rgba(103,206,255,.70)"],[.63,"rgba(89,157,255,.25)"],[1,"rgba(89,157,255,0)"]]);
   g.save();g.scale(1,.51);g.fillStyle=proj;ellipse(R*1.33,R*1.33);g.restore();g.restore();
 }
 const core=R*(1.16+.027*Math.sin(t*1.8));
 g.fillStyle=radial(core,[[0,"#ffffff"],[.17,"#effaff"],[.32,"rgba(165,228,255,.97)"],[.58,"rgba(81,182,255,.56)"],[1,"rgba(90,158,255,0)"]]);
 ellipse(core,core);
 g.strokeStyle="rgba(219,249,255,.64)";g.lineWidth=Math.max(.6,R*.018);
 g.beginPath();g.moveTo(-R*.70,0);g.lineTo(R*.70,0);g.moveTo(0,-R*.70);g.lineTo(0,R*.70);g.stroke();
 g.restore();
}
const QUASAR_STATIC='<svg viewBox="0 0 480 320" width="100%" height="100%" role="img" aria-label="Schematische Ansicht eines Quasars"><defs><radialGradient id="quasar-static-core"><stop stop-color="#fff"/><stop offset=".23" stop-color="#c5eaff"/><stop offset="1" stop-color="#5181e1" stop-opacity="0"/></radialGradient></defs><rect width="480" height="320" fill="#060a1b"/><ellipse cx="240" cy="145" rx="124" ry="48" transform="rotate(-16 240 145)" fill="url(#quasar-static-core)"/><circle cx="240" cy="145" r="44" fill="url(#quasar-static-core)"/></svg>';

/* Räumliche Perspektive, ohne WebGL-Abhängigkeit. Das Rasterbild entsteht aus
   dreidimensionalen Teilchen, nicht durch Drehen einer festen Textur. */
function quasarScene(o){
 const mode=quasarJetMode(o),random=seeded(6607+Array.from(o.name||"").reduce((r,c)=>r+c.charCodeAt(0),0));
 const tau=Math.PI*2,cloud=(r=.5)=>(random()+random()+random()-1.5)*r;
 const host=[],jets=[];
 for(let i=0;i<620;i++){
   const a=random()*tau,c=Math.acos(2*random()-1),r=3.0*random()**1.05,z=Math.cos(c);
   const p=[Math.cos(a)*Math.sin(c)*r,z*r*(.30+random()*.23),Math.sin(a)*Math.sin(c)*r*.83];
   host.push([...p,1.3+random()*2.2,Math.min(3,Math.floor((1-r/3)*3.65+random()*.55))]);
 }
 if(mode){
   const axis=mode==="blazar"?"z":"y",tip=mode==="blazar"?3.10:3.72;
   for(const [side,length,illum] of [[1,tip,1],[-1,tip*.52,.24]]){
     const rows=[];
     for(let i=0;i<300;i++){
       const u=(i+random())/300,w=.025+.135*u+(Math.cos(22*u+1)*.5+.5)*.045,dx=cloud(w*2.7),dy=cloud(w*2.7);
       const knot=.30+.70*Math.cos(21*u-1)**2,rank=side*u*length;
       const p=axis==="z"?[dx+.13*u,dy+.31*u,rank]:[dx-.53*u,rank,dy+.10*u];
       rows.push([...p,1.3+random()*2.4,Math.min(3,Math.floor(illum*(1.9+knot*2.3)*(1-.18*u)))]);
     }
     jets.push(rows);
   }
 }
 return{host,jets,sprites:[["rgba(113,131,229,.13)","rgba(112,156,244,.19)","rgba(141,176,250,.27)","rgba(157,199,255,.32)"],["rgba(92,163,247,.16)","rgba(117,181,255,.32)","rgba(129,206,255,.48)","rgba(171,225,255,.65)"]].map(palette=>palette.map(quasarParticle))};
}
function quasarParticle(ink){
 const canvas=document.createElement("canvas");canvas.width=canvas.height=28;
 const g=canvas.getContext("2d");if(!g)return null;
 const radial=g.createRadialGradient(14,14,0,14,14,14);
 radial.addColorStop(0,ink);radial.addColorStop(.28,ink);radial.addColorStop(1,"rgba(125,170,255,0)");
 g.fillStyle=radial;g.fillRect(0,0,28,28);return canvas;
}
function quasarCamera(w,h,view){
 const cy=Math.cos(view.yaw),sy=Math.sin(view.yaw),cp=Math.cos(view.pitch),sp=Math.sin(view.pitch);
 const d=(w<h?11.2:10.4)/view.zoom,F=Math.min(w,h)*1.03;
 return (x,y,z)=>{
   const depth=d-(x*sy*cp+y*sp+z*cy*cp);
   if(depth<.14)return null;
   const scale=F/depth;
   return [(x*cy-z*sy)*scale,(x*sy*sp-y*cp+z*cy*sp)*scale,scale,depth];
 };
}
function drawQuasarScene(g,scene,w,h,view,t){
 const P=quasarCamera(w,h,view),ctr=P(0,0,0),R=ctr[2];
 const soft=(x,y,r,stops)=>{
   const a=g.createRadialGradient(x,y,0,x,y,r);for(const [p,c] of stops)a.addColorStop(p,c);
   g.fillStyle=a;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
 };
 g.save();g.translate(w/2,h*(h<500?.42:.43));g.globalCompositeOperation="lighter";
 g.save();g.rotate(.15*Math.sin(view.yaw));g.scale(1,.50+Math.abs(Math.sin(view.pitch))*.34);
 soft(0,0,R*3.1,[[0,"rgba(129,152,241,.31)"],[.28,"rgba(77,116,226,.24)"],[.65,"rgba(122,103,198,.10)"],[1,"rgba(115,120,190,0)"]]);
 g.restore();
 const clouds=(rows,palette,jet)=>{
   for(const [x,y,z,size,k] of rows){
      const p=P(x,y,z),sprite=palette[k];if(!p||!sprite||Math.abs(p[0])>w*.55||Math.abs(p[1])>h*.64)continue;
      const r=Math.max(.6,Math.min(11,p[2]*(jet ? .028 : .014)*size));
      g.drawImage(sprite,p[0]-r,p[1]-r,r*2,r*2);
   }
 };
 clouds(scene.host,scene.sprites[0],false);
 for(const rows of scene.jets){
   for(let i=24;i<rows.length;i+=34){
     const [x,y,z,,k]=rows[i],p=P(x,y,z);if(!p)continue;
     const r=Math.min(105,p[2]*(.19+i*.00042)),a=.022+k*.026;
     if(r>.5&&Math.abs(p[0])<w&&Math.abs(p[1])<h)soft(p[0],p[1],r,[[0,`rgba(81,168,255,${a})`],[.35,`rgba(109,172,255,${a*.78})`],[1,"rgba(105,165,255,0)"]]);
   }
   clouds(rows,scene.sprites[1],true);
 }
 soft(0,0,R*(1.46+.035*Math.sin(t*1.6)),[[0,"#ffffff"],[.13,"#fbfdff"],[.27,"rgba(177,231,255,.95)"],[.52,"rgba(63,164,255,.58)"],[1,"rgba(72,136,246,0)"]]);
 g.rotate(-.16);g.strokeStyle="rgba(210,240,255,.65)";g.lineWidth=Math.max(.8,R*.011);
 g.beginPath();g.moveTo(-R*.69,0);g.lineTo(R*.69,0);g.moveTo(0,-R*.69);g.lineTo(0,R*.69);g.stroke();
 g.restore();
}
