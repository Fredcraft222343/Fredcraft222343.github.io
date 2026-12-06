/* Schematische Quasardarstellung: Das Licht gehört zum aktiven Galaxienkern,
   nicht zum Schwarzen Loch. Jet-Ausrichtungen sind nicht vermessen.
   Wirtsgalaxie gelblich (alte Sterne), Kern blau-weiß (heiße Akkretionsscheibe). */
const QUASAR_JETS=new Map([["3C 273","jet"],["3C 279","blazar"],["OJ 287","blazar"],["Markarian 421","blazar"],["S5 0014+81","blazar"]]);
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
 const host=radial(R*2.7,[[0,"rgba(255,232,200,.42)"],[.28,"rgba(225,196,168,.22)"],[.60,"rgba(190,170,160,.09)"],[1,"rgba(190,170,160,0)"]]);
 g.fillStyle=host;ellipse(R*2.7,R*2.7);
 for(let i=0;i<24;i++){
   const k=i/24,a=i*2.39996323+.015*t,r=R*(.38+1.78*k),pr=R*(.014+.037*k);
   g.save();g.translate(Math.cos(a)*r,Math.sin(a)*r);
   g.fillStyle=`rgba(255,232,200,${.04+(i%7)*.012})`;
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

/* Räumliches Quasarmodell nach dem vereinheitlichten AGN-Modell (Canvas, ohne WebGL).
   Bestandteile: Akkretionsscheibe (Doppler), Breitlinienwolken, Staubtorus,
   Ionisationskegel ([O III]), Wirtsgalaxie, bei radiolauten Quellen Jets mit
   relativistischem Beaming und Radiokeulen. Größen sind logarithmisch gestaucht:
   real liegen zwischen Scheibe (~0,01 pc) und Galaxie (~10 kpc) sechs Größenordnungen. */
// Radiolaut, Jet aber nicht im Sichtbaren auffällig. Blickwinkel sind nicht vermessen.
const QUASAR_RADIO=new Set(["3C 48","PG 1302-102","Twin Quasar","TON 618"]);
const QUASAR_AXIS={jet:[.62,-.35],blazar:[.09,.4],radio:[.52,.6],quiet:[.5,2.2]};
function quasarModel(o){
 const jet=quasarJetMode(o)||(QUASAR_RADIO.has(o.name)?"radio":null);
 return{jet,kind:jet||"quiet",binary:o.name==="OJ 287",gamma:jet==="blazar"?12:8};
}
function quasarScene(o){
 const M=quasarModel(o),random=seeded(6607+Array.from(o.name||"").reduce((r,c)=>r+c.charCodeAt(0),0));
 const tau=Math.PI*2,gauss=()=>(random()+random()+random()-1.5)*1.15;
 // Achse n (Scheibennormale = Jetrichtung) relativ zur Startkamera (yaw 0, pitch 0,30).
 const [th,ph]=QUASAR_AXIS[M.kind],cp=Math.cos(.30),sp=Math.sin(.30);
 const cam=[0,sp,cp],up=[0,cp,-sp],rt=[1,0,0];
 const n=[0,1,2].map(i=>Math.cos(th)*cam[i]+Math.sin(th)*(Math.cos(ph)*up[i]+Math.sin(ph)*rt[i]));
 const cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const nm=a=>{const l=Math.hypot(...a);return a.map(x=>x/l)};
 const u=nm(cr(n,Math.abs(n[0])<.9?[1,0,0]:[0,0,1])),v=cr(n,u);
 const at=(r,a,h)=>[0,1,2].map(i=>r*(Math.cos(a)*u[i]+Math.sin(a)*v[i])+h*n[i]);
 const stat=[],orb=[];
 // Wirtsgalaxie: alte Sternpopulation (gelblich-weiß), zum Zentrum hin dichter.
 for(let i=0;i<1500;i++){
   const r=3.5*random()**1.8,a=random()*tau,c=Math.acos(2*random()-1);
   stat.push({p:[Math.cos(a)*Math.sin(c)*r,Math.cos(c)*r*.62,Math.sin(a)*Math.sin(c)*r*.85],k:"star",s:.022+random()*.035,a:.10+.16*random()});
 }
 // Staubtorus: dunkle Klumpen; die zum Kern zeigende Innenwand ist heiß (Infrarot).
 for(let i=0;i<560;i++){
   const a=random()*tau,q=random()*tau,R=.95,rr=.30*Math.sqrt(random());
   const p=at(R+rr*Math.cos(q),a,rr*Math.sin(q)*.95);
   stat.push({p,k:"dust",s:.10+random()*.09,a:.55});
   if(Math.cos(q)<-.4&&random()<.45)stat.push({p,k:"ir",s:.05,a:.22});
 }
 // Ionisationskegel (Schmallinienregion, grünes [O III]-Licht), entlang der Achse.
 for(const side of [1,-1])for(let i=0;i<120;i++){
   const h=1.1+random()**.8*1.6,w=h*Math.tan(.5)*Math.sqrt(random());
   stat.push({p:at(w,random()*tau,side*h),k:"oiii",s:.06+random()*.07,a:.05+.07*random()});
 }
 // Akkretionsscheibe: Kepler-Rotation, Temperatur T ~ r^-3/4 (innen heiß und blau-weiß).
 for(let i=0;i<1300;i++){
   const r=.06+.42*random()**1.25;
   orb.push({r,a:random()*tau,h:gauss()*.006,w:.55*r**-1.5,v:.07/Math.sqrt(r),k:r<.16?"disk0":r<.28?"disk1":"disk2",s:.014+.018*random(),a0:.16});
 }
 // Breitlinienwolken: schnelle Gaswolken über und unter der Scheibe (rötliches Hα).
 for(let i=0;i<80;i++){
   const r=.30+.30*random();
   orb.push({r,a:random()*tau,h:gauss()*.07,w:.55*r**-1.5,v:0,k:"blr",s:.035+.03*random(),a0:.22});
 }
 const jets=[];
 if(M.jet){
   const L=M.jet==="blazar"?2.8:3.0,bend=M.jet==="jet"?.25:.12;
   for(const side of [1,-1]){
     const rows=[];
     for(let i=0;i<340;i++){
       const s=.12+(L-.12)*(i+random())/340,inner=s<1.1;
       const w=.025+.05*s+gauss()*.02,a=random()*tau;
       const knot=.55+.45*Math.cos(9*s+side)**2;
       const off=bend*(s/L)**2;
       const p=at(w,a,side*s).map((x,j)=>x+off*u[j]);
       rows.push({p,inner,s:.05+.035*random()+.02*s,a:.42*knot});
     }
     // Radiokeule am Jetende (nicht gebeamt, leuchtet in alle Richtungen).
     if(M.jet!=="blazar")for(let i=0;i<120;i++){
       const r=.42*Math.cbrt(random()),a=random()*tau,c=Math.acos(2*random()-1);
       const p=at(0,0,side*(L+.12)).map((x,j)=>x+bend*u[j]+r*[Math.cos(a)*Math.sin(c),Math.cos(c),Math.sin(a)*Math.sin(c)][j]);
       rows.push({p,lobe:true,s:.10+.08*random(),a:.12+.10*random()});
     }
     jets.push({side,rows});
   }
 }
 const ink={star:"255,236,205",dust:"0,0,0",ir:"255,128,72",oiii:"95,255,170",disk0:"225,240,255",disk1:"175,215,255",disk2:"255,226,180",blr:"255,140,180",jet:"150,140,255",lobe:"170,120,255",sec:"255,250,235"};
 const sprites={};
 for(const k in ink)sprites[k]=quasarParticle(k==="dust"?"rgba(6,5,10,1)":`rgba(${ink[k]},1)`);
 return{M,n,u,v,at,stat,orb,jets,sprites};
}
function quasarParticle(ink){
 const canvas=document.createElement("canvas");canvas.width=canvas.height=32;
 const g=canvas.getContext("2d");if(!g)return null;
 const radial=g.createRadialGradient(16,16,0,16,16,16);
 radial.addColorStop(0,ink);radial.addColorStop(.25,ink.replace(/,1\)$/,",.75)"));radial.addColorStop(1,ink.replace(/,1\)$/,",0)"));
 g.fillStyle=radial;g.fillRect(0,0,32,32);return canvas;
}
function quasarCamera(w,h,view){
 const cy=Math.cos(view.yaw),sy=Math.sin(view.yaw),cp=Math.cos(view.pitch),sp=Math.sin(view.pitch);
 const d=(w<h?11.2:10.4)/view.zoom,F=Math.min(w,h)*1.25;
 const P=(x,y,z)=>{
   const depth=d-(x*sy*cp+y*sp+z*cy*cp);
   if(depth<.14)return null;
   const scale=F/depth;
   return [(x*cy-z*sy)*scale,(x*sy*sp-y*cp+z*cy*sp)*scale,scale,depth];
 };
 P.dir=[sy*cp,sp,cy*cp];return P;
}
// Sichtbarkeit des Kerns: innerhalb ~45° zur Achse frei (Typ 1), ab ~65° vom Torus verdeckt (Typ 2).
function quasarCoreVisibility(mu){return .05+.95*Math.min(1,Math.max(0,(Math.abs(mu)-.42)/(.70-.42)))}
function drawQuasarScene(g,scene,w,h,view,t){
 const P=quasarCamera(w,h,view),ctr=P(0,0,0),R=ctr[2],{M,n,u,v,at,sprites}=scene;
 // Bausteine einzeln abschaltbar (Knöpfe der Objektansicht): view.q.scheibe/torus/kegel/jet/galaxie
 const on=k=>!view.q||view.q[k]!==false,LAYER={star:"galaxie",dust:"torus",ir:"torus",oiii:"kegel"};
 const c=P.dir,mu=n[0]*c[0]+n[1]*c[1]+n[2]*c[2],V=on("torus")?quasarCoreVisibility(mu):1;
 // Relativistisches Beaming: δ = 1/(Γ(1-βμ)), Helligkeit ~ δ^(2+α) mit α ≈ 0,7.
 const beam=(G,m)=>{const b=Math.sqrt(1-1/(G*G));return Math.pow(1/(G*(1-b*m)),2.7)};
 const flash=M.jet&&on("jet")?Math.min(1,beam(M.gamma,mu)/400):0;
 const items=[];
 const add=(p,k,s,a,mode)=>{const q=P(p[0],p[1],p[2]);if(!q||a<.004)return;
   if(Math.abs(q[0])>w*.7||Math.abs(q[1])>h*.75)return;items.push([q[3],q[0],q[1],Math.max(.5,Math.min(k==="star"?3.2:40,q[2]*s)),k,a,mode])};
 for(const o of scene.stat)if(on(LAYER[o.k]))add(o.p,o.k,o.s,o.k==="ir"?o.a*Math.max(.25,1-V*.6):o.a,o.k==="dust"?0:1);
 if(on("scheibe"))for(const o of scene.orb){
   const a=o.a+o.w*t*.35,p=at(o.r,a,o.h);
   let f=1;
   if(o.v){// Doppler der Scheibe: Sichtlinienanteil der Bahngeschwindigkeit
     const tg=[0,1,2].map(i=>-Math.sin(a)*u[i]+Math.cos(a)*v[i]),vl=o.v*(tg[0]*c[0]+tg[1]*c[1]+tg[2]*c[2]);
     f=Math.pow(Math.max(.2,1+3*vl),3);
   }
   add(p,o.k,o.s,Math.min(1,o.a0*f),1);
 }
 if(M.binary&&on("scheibe")){// OJ 287: zweites Schwarzes Loch auf geneigter Bahn, blitzt beim Durchstoßen der Scheibe auf
   const a=t*.45,r=.36,p=[0,1,2].map(i=>r*Math.cos(a)*u[i]+r*Math.sin(a)*(.8*v[i]+.6*n[i])),z=Math.abs(Math.sin(a));
   add(p,"sec",.10+.25*Math.exp(-z*z*60),.9,1);
 }
 if(on("jet"))for(const J of scene.jets){
   const m=J.side*mu,inner=beam(M.gamma,m),outer=beam(1.3,m);
   for(const o of J.rows){
     const I=o.lobe?1:o.inner?Math.min(2.2,.30*Math.pow(inner,.38)):Math.min(1.4,.55*Math.pow(outer,.4));
     add(o.p,o.lobe?"lobe":"jet",o.s*(o.inner?Math.min(1.8,.8+.25*Math.log10(1+inner)):1),o.a*I,1);
   }
 }
 if(on("scheibe")||flash>0)items.push([ctr[3],0,0,0,"core",1,1]);
 items.sort((a,b)=>b[0]-a[0]);
 g.save();g.translate(w/2,h*(h<500?.42:.43));
 const soft=(r,stops,alpha=1)=>{const a=g.createRadialGradient(0,0,0,0,0,r);for(const [p,col] of stops)a.addColorStop(p,col);
   g.globalAlpha=alpha;g.fillStyle=a;g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.fill();g.globalAlpha=1};
 // Diffuses Sternlicht der Wirtsgalaxie
 g.globalCompositeOperation="lighter";
 if(on("galaxie")){g.save();g.scale(1,.72);soft(R*3.4,[[0,"rgba(255,226,190,.20)"],[.3,"rgba(220,190,160,.08)"],[1,"rgba(200,170,150,0)"]]);g.restore()}
 for(const [,x,y,r,k,a,mode] of items){
   if(k==="core"){
     g.globalCompositeOperation="lighter";
     const s=(on("scheibe")?V:0)+1.6*flash;
     soft(R*(.2+.4*flash)*Math.sqrt(s),[[0,"#ffffff"],[.18,"rgba(235,247,255,.95)"],[.45,"rgba(140,205,255,.45)"],[1,"rgba(90,150,255,0)"]],Math.min(1,s));
     soft(R*1.0,[[0,"rgba(160,200,255,.14)"],[1,"rgba(120,160,255,0)"]],Math.min(1,s));
     continue;
   }
   const sp=sprites[k];if(!sp)continue;
   g.globalCompositeOperation=mode?"lighter":"source-over";
   g.globalAlpha=Math.min(1,a);g.drawImage(sp,x-r,y-r,r*2,r*2);
 }
 g.globalAlpha=1;g.globalCompositeOperation="lighter";
 // Beugungskreuz der Teleskopoptik: nur bei punktförmig hellem Kern, fest im Bild (nicht am Objekt).
 const k=Math.min(1.3,(on("scheibe")?V:0)+1.4*flash);
 if(k>.15){g.rotate(-.16);g.strokeStyle=`rgba(210,240,255,${.55*Math.min(1,k)})`;g.lineWidth=Math.max(.8,R*.008);
   const L=R*.75*k;g.beginPath();g.moveTo(-L,0);g.lineTo(L,0);g.moveTo(0,-L);g.lineTo(0,L);g.stroke()}
 g.restore();
}
// Beschreibung für die Objektansicht (passend zum Modell oben)
function quasarCaption(o){
 const M=quasarModel(o);
 let s="Modell nach dem vereinheitlichten AGN-Modell: blau-weiße Akkretionsscheibe (die auf uns zu drehende Seite ist heller), rosa Breitlinienwolken, dunkler Staubtorus, grüne Ionisationskegel ([O III]-Licht), gelbliche Sterne der Wirtsgalaxie. Das Schwarze Loch selbst leuchtet nicht.";
 if(M.jet==="blazar")s+=" Der Jet zeigt fast genau zu uns: Relativistisches Beaming macht ihn um Größenordnungen heller (Blazar). Zur Seite gedreht wird der innere Jet dunkel.";
 else if(M.jet==="jet")s+=" Violett: Jet und Radiokeulen. 3C 273 hat einen der wenigen auch im Sichtbaren erkennbaren Jets; der zu uns gerichtete Jet ist durch Beaming heller als der Gegenjet.";
 else if(M.jet==="radio")s+=" Violett: Jet und Radiokeulen, fast nur im Radiobereich sichtbar (radiolauter Quasar).";
 else s+=" Kein starker Jet bekannt, wie bei den meisten Quasaren (rund 85–90 % sind radioleise).";
 if(M.binary)s+=" Der kleine helle Punkt ist das mutmaßliche zweite Schwarze Loch; beim Durchstoßen der Scheibe blitzt es auf.";
 if(quasarLens(o))s+=" Knopf „Linsenbild“: So erscheint er am Himmel, weil eine Vordergrundgalaxie sein Licht ablenkt ("+quasarLens(o).note+").";
 return s+" Von der Seite verdeckt der Torus den Kern (Typ-2-Quasar).";
}

/* Gravitationslinse (Einsteinkreuz, Twin Quasar): Für jeden Bildpunkt θ wird über die Linsengleichung
   β = θ − α(θ) der Ort β in der Quellebene bestimmt und dort die Helligkeit des Quasars abgelesen
   (Flächenhelligkeit bleibt erhalten, daher entstehen Verstärkung und Bögen von selbst).
   Linse: singuläre isotherme Kugel (α = θ_E·θ/|θ|) plus äußere Scherung γ. Einheiten: Einstein-Radius θ_E. */
const QUASAR_LENS={
 "Einsteinkreuz":{thE:.9,gam:.18,phi:.35,src:[.02,.012],lensCol:[1,.78,.5],lensR:.5,lensI:1.1,note:"Linsengalaxie in z = 0,04, Einstein-Radius ≈ 0,9″"},
 "Twin Quasar":{thE:3,gam:.16,phi:-.2,src:[.42,.12],lensCol:[1,.72,.45],lensR:.35,lensI:.6,note:"Linsengalaxie in z = 0,36 mit Galaxienhaufen, Bildabstand ≈ 6″"}};
const quasarLens=o=>QUASAR_LENS[o.name]||null;
function drawQuasarLens(g,o,w,h,view,cache){
 const L=quasarLens(o);if(!L)return;
 const sc=Math.min(w,h)/(5.2/view.zoom),W=Math.ceil(w/3),H=Math.ceil(h/3);
 if(!cache.c||cache.c.width!==W||cache.c.height!==H){cache.c=document.createElement("canvas");cache.c.width=W;cache.c.height=H;cache.x=cache.c.getContext("2d");cache.img=cache.x.createImageData(W,H)}
 // Quelle per Ziehen verschieben (Drehung der Kamera = Lage des Quasars hinter der Linse)
 const bx=L.src[0]+.55*Math.sin(view.yaw),by=L.src[1]+.55*(view.pitch-.30);
 const c2=Math.cos(2*L.phi)*L.gam,s2=Math.sin(2*L.phi)*L.gam,d=cache.img.data,px=3/sc;
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
   const tx=(i+.5-W/2)*px,ty=(H/2-j-.5)*px,r=Math.hypot(tx,ty)||1e-6;
   const ux=tx-tx/r-(c2*tx+s2*ty)-bx,uy=ty-ty/r-(s2*tx-c2*ty)-by;
   const q=ux*ux+uy*uy;
   const core=4*Math.exp(-q/(2*.018*.018)),host=.035*Math.exp(-q/(2*.16*.16));
   const lens=L.lensI*Math.exp(-Math.pow(r/L.lensR,.6)*2.2);
   const R=core*.85+host*.55+lens*L.lensCol[0],G=core*.95+host*.62+lens*L.lensCol[1],B=core*1.05+host*1.0+lens*L.lensCol[2];
   const k=(j*W+i)*4;d[k]=255*(1-Math.exp(-R*1.4));d[k+1]=255*(1-Math.exp(-G*1.4));d[k+2]=255*(1-Math.exp(-B*1.4));d[k+3]=255;
 }
 cache.x.putImageData(cache.img,0,0);
 g.save();g.imageSmoothingEnabled=true;g.globalCompositeOperation="lighter";
 g.drawImage(cache.c,0,0,w,h);
 // Maßstab in Bogensekunden
 const one=sc/L.thE,bar=one*(L.thE>2?2:.5),lab=L.thE>2?"2″":"0,5″";
 g.globalCompositeOperation="source-over";g.strokeStyle="rgba(220,230,255,.8)";g.lineWidth=1.5;g.beginPath();g.moveTo(24,h-150);g.lineTo(24+bar,h-150);g.stroke();
 g.fillStyle="rgba(220,230,255,.85)";g.font="13px system-ui,sans-serif";g.fillText(lab,24,h-158);
 g.restore();
}
