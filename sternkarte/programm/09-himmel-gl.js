/* ---------- Himmel: Atmosphäre nach Sonnenstand, Milchstraße als Leuchtband, Horizont-Silhouette ----------
   Eine WebGL-Zeichenfläche (#skygl) liegt unter der Sternkarte und wird im selben Bild gezeichnet. Für jeden Bildpunkt
   wird die stereografische Projektion von pj() umgekehrt: Bildpunkt → Blickrichtung (J2000) → Höhe über dem Horizont,
   Richtung zur Sonne, galaktische Länge und Breite. Daraus entstehen Tagblau mit Sonnenglanz, Dämmerungsglühen auf der
   Sonnenseite, Erdschatten und Venusgürtel gegenüber, die Lichtglocke einer Stadt und die Milchstraße mit Sternwolken,
   hellerem Zentrum im Schützen, Großem Riss, Kohlensack und den Magellanschen Wolken. Das ist ein anschauliches Modell,
   kein Strahlungstransport. Die Tagfarben bleiben bewusst gedämpft, damit Beschriftungen lesbar bleiben.
   Ohne WebGL (oder ohne hohe Rechengenauigkeit im Shader) zeichnet frame() wie bisher Verlauf und Punkte. */
const SKYGL={st:0,c:null,gl:null,u:null,on:false};
const SKYGL_FS=`precision highp float;
uniform vec2 uRes;uniform vec4 uView;uniform mat3 uN,uAt,uGt;uniform vec3 uSun;uniform vec4 uP,uQ;
float hs(vec2 i){vec2 m=mod(i,289.);float h=mod((m.x*34.+1.)*m.x,289.);h=mod(((h+m.y)*34.+1.)*(h+m.y),289.);return h/289.;}
float gd(vec2 i,vec2 f){float h=hs(i)*6.2832;return dot(vec2(cos(h),sin(h)),f);}
float n2(vec2 p,float P){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);float a=mod(i.x,P),b=mod(i.x+1.,P);
 return .5+.8*mix(mix(gd(vec2(a,i.y),f),gd(vec2(b,i.y),f-vec2(1.,0.)),u.x),mix(gd(vec2(a,i.y+1.),f-vec2(0.,1.)),gd(vec2(b,i.y+1.),f-vec2(1.,1.)),u.x),u.y);}
float fbm(vec2 p,float P){float s=0.,a=.5,t=0.;for(int i=0;i<5;i++){if(float(i)>=uQ.x)break;s+=a*n2(p,P);t+=a;p=p*2.+vec2(17.,9.7);P*=2.;a*=.5;}return s/t;}
float blob(vec3 g,vec3 c,float s){return exp(-(1.-dot(g,c))/s);}
void main(){
 vec2 css=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uView.w;
 vec3 v,col;float alt=1.,hA=1.5708;
 // Weltraum (Systemansicht): Perspektive mit deren Kamera, keine Atmosphäre, nur Milchstraße auf fast schwarzem Grund
 if(uQ.z>.5){v=normalize(uN*vec3((css-uView.xy)/uView.z,1.));col=vec3(.004,.007,.018);}
 else{
 vec2 q=vec2(css.x-uView.x,uView.y-css.y)/uView.z;
 float r2=dot(q,q),z=(4.-r2)/(4.+r2);
 v=normalize(uN*vec3(q*(1.+z)*.5,z));vec3 hz=v*uAt;
 alt=asin(clamp(hz.z,-1.,1.));hA=max(alt,0.);float up=pow(sin(hA),.45);
 float day=uP.x,sAlt=asin(clamp(uSun.z,-1.,1.))*57.29578,gp=max(dot(hz,uSun),0.);
 vec3 night=mix(vec3(.034,.052,.11),vec3(.008,.014,.04),up);
 vec3 dayc=mix(vec3(.37,.49,.65),vec3(.07,.20,.47),up)+vec3(1.,.95,.84)*(pow(gp,24.)*.5+pow(gp,5.)*.12);
 col=mix(night,dayc,day*day*(3.-2.*day));
 vec2 hd=hz.xy/max(length(hz.xy),1e-4),sd=uSun.xy/max(length(uSun.xy),1e-4);
 float ca=dot(hd,sd),toward=pow(max(ca*.5+.5,0.),2.5),away=pow(max(.5-ca*.5,0.),2.);
 float tw=smoothstep(-18.,-3.,sAlt)*(1.-smoothstep(3.,14.,sAlt))*uP.y,kd=5.5+max(0.,-sAlt)*.55;
 vec3 glow=mix(vec3(1.,.34,.09),vec3(1.,.80,.50),smoothstep(0.,.3,hA));
 col+=glow*tw*(exp(-hA*kd)*toward*.9+exp(-hA*12.)*.12);
 float sh=(1.5+max(0.,-sAlt))*.01745,vb=smoothstep(-9.,-1.,sAlt)*(1.-smoothstep(1.,5.,sAlt))*uP.y;
 col+=vec3(.80,.44,.58)*vb*exp(-pow((alt-sh-.07)/.06,2.))*away*.3;
 col=mix(col,col*vec3(.45,.52,.80),vb*(1.-smoothstep(sh-.012,sh+.012,alt))*away*.6*step(0.,alt));
 col+=vec3(.42,.27,.15)*uP.w*exp(-hA*3.2)+vec3(.05,.045,.06)*uP.w+vec3(1.,.55,.28)*uQ.y*exp(-hA*7.)*.45;
 }
 if(uP.z>.002){
  vec3 g=v*uGt;float l=atan(g.y,g.x),b=asin(clamp(g.z,-1.,1.)),lb=abs(l);
  float w=.12+.10*exp(-lb*lb/.45),band=exp(-b*b/(w*w)),bulge=exp(-l*l/.26-b*b/.03),disk=.30+.70*exp(-lb/1.3);
  float mc=blob(g,vec3(.15253,-.82576,-.543),.0016)*.75+blob(g,vec3(.3876,-.60125,-.69876),.0006)*.45;
  if(band*disk+bulge+mc>.004){ // Rauschen nur dort rechnen, wo Milchstraße oder Magellansche Wolken sichtbar sind
   float cl=fbm(vec2(l*6.3662,b*15.),40.),du=fbm(vec2(l*9.2309+3.,b*26.-2.3),58.);
   float rift=exp(-pow((b-.025)/.035,2.))*smoothstep(-.45,.08,l)*(1.-smoothstep(1.15,1.6,l));
   float I=band*disk*(.35+.9*cl)+bulge*(.7+.45*cl);
   I*=1.-.75*rift*smoothstep(.32,.66,du);
   I*=1.-.38*smoothstep(.55,.85,du)*band;
   I*=1.-.65*exp(-(pow(l+1.0297,2.)+pow(b+.0175,2.))/.0012);
   vec3 c=mix(vec3(.70,.78,1.),vec3(1.,.86,.66),clamp(bulge+.3*exp(-lb/1.4),0.,1.));
   col+=(c*I+vec3(.80,.84,1.)*mc*(.75+.5*cl))*uP.z*.2*(.35+.65*smoothstep(0.,.35,hA));
  }
 }
 if(uQ.z<.5)col*=1.-.45*smoothstep(0.,.2,-alt);
 col+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;
 gl_FragColor=vec4(col,1.);
}`;
function skyGLInit(){
 SKYGL.st=-1;
 try{
  const c=document.createElement("canvas");c.id="skygl";c.hidden=true;c.setAttribute("aria-hidden","true");
  const gl=c.getContext("webgl",{alpha:false,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:false,powerPreference:"low-power"});
  if(!gl)return;
  // Ohne hohe Genauigkeit im Fragment-Shader rauscht das Muster der Milchstraße sichtbar: dann lieber der bisherige Himmel
  const hp=gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT);if(!hp||hp.precision<16)return;
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o};
  const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,"attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}"));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,SKYGL_FS));
  gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(pr));gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const al=gl.getAttribLocation(pr,"a");gl.enableVertexAttribArray(al);gl.vertexAttribPointer(al,2,gl.FLOAT,false,0,0);
  const u={};for(const k of ["uRes","uView","uN","uAt","uGt","uSun","uP","uQ"])u[k]=gl.getUniformLocation(pr,k);
  c.addEventListener("webglcontextlost",e=>{e.preventDefault();SKYGL.st=-1;SKYGL.on=false;c.hidden=true;sceneSigPrev=""});
  cv.before(c);Object.assign(SKYGL,{c,gl,u,st:1});
 }catch(e){console.warn("Himmel ohne WebGL-Schicht:",e)}
}
const skyFlat=m=>new Float32Array([m[0][0],m[0][1],m[0][2],m[1][0],m[1][1],m[1][2],m[2][0],m[2][1],m[2][2]]);
// Stärke der Milchstraße, der Lichtglocke und des Rundum-Leuchtens bei totaler Sonnenfinsternis (auch für skyAtmoRGB)
function skyLightParams(day){
 const mw=!st.lay.mw?0:(st.real?[1,.45,.1,0][st.pollution]*Math.max(0,1-day/.3)**2:1-.5*day)*(st.hl?.35:1);
 const lp=st.real?[.1,.45,.8,1.2][st.pollution]*(1-day):0,ring=sunAlt>-1?Math.max(0,(skyEclipse.obsc-.95)/.05):0;
 return{mw,lp,ring};
}
// Zeichnet den Himmelshintergrund; false = nicht möglich, dann zeichnet frame() Verlauf und Punkte wie bisher
function skyGLFrame(day,show){
 if(!show||!(Q.skyRes>0)){if(SKYGL.c&&!SKYGL.c.hidden)SKYGL.c.hidden=true;return SKYGL.on=false}
 if(!SKYGL.st)skyGLInit();if(SKYGL.st!==1)return SKYGL.on=false;
 const {c,gl,u}=SKYGL,k=Math.min(DPR,Q.skyRes),w=Math.max(1,Math.round(W*k)),h=Math.max(1,Math.round(H*k));
 if(c.width!==w||c.height!==h){c.width=w;c.height=h}
 gl.viewport(0,0,w,h);
 gl.uniform2f(u.uRes,w,h);gl.uniform4f(u.uView,CX,CY,SC,w/W);
 gl.uniformMatrix3fv(u.uN,false,skyFlat(M));gl.uniformMatrix3fv(u.uAt,false,skyFlat(A));gl.uniformMatrix3fv(u.uGt,false,skyFlat(GT));
 const s=ap(A,SUN.v),L=skyLightParams(day);gl.uniform3f(u.uSun,s[0],s[1],s[2]);
 gl.uniform4f(u.uP,day,skyEclipse.dim,L.mw,L.lp);gl.uniform4f(u.uQ,Q.skyOct||3,L.ring,0,0);
 gl.drawArrays(gl.TRIANGLES,0,3);
 if(c.hidden)c.hidden=false;
 return SKYGL.on=true;
}
/* Weltraum-Hintergrund der Systemansicht: dieselbe Perspektive wie drawSysBg (Bildpunkt = Mitte + f·(Richtung·sx, Richtung·sy)
   bei Richtung·(−sz) = 1). Die Kamerabasis ist ekliptikal (J2000); die Spalten werden für die Milchstraße äquatorial gedreht. */
function skyGLSpace(sx,sy,sz,f,ox,oy){
 if(!(Q.skyRes>0))return false;if(!SKYGL.st)skyGLInit();if(SKYGL.st!==1)return false;
 const {c,gl,u}=SKYGL,k=Math.min(DPR,Q.skyRes),w=Math.max(1,Math.round(W*k)),h=Math.max(1,Math.round(H*k));
 if(c.width!==w||c.height!==h){c.width=w;c.height=h}
 const ce=Math.cos(EPS),se=Math.sin(EPS),eq=v=>[v[0],v[1]*ce-v[2]*se,v[1]*se+v[2]*ce],a=eq(sx),b=eq(sy),d=eq([-sz[0],-sz[1],-sz[2]]);
 gl.viewport(0,0,w,h);gl.uniform2f(u.uRes,w,h);gl.uniform4f(u.uView,ox,oy,f,w/W);
 gl.uniformMatrix3fv(u.uN,false,new Float32Array([...a,...b,...d]));gl.uniformMatrix3fv(u.uGt,false,skyFlat(GT));
 gl.uniform4f(u.uP,0,1,st.lay.mw?.6*(st.hl?.35:1):0,0);gl.uniform4f(u.uQ,Q.skyOct||3,0,1,0);
 gl.drawArrays(gl.TRIANGLES,0,3);
 if(c.hidden)c.hidden=false;
 return SKYGL.on=true;
}
// Dieselbe Atmosphäre wie im Shader, ohne Milchstraße: für Flächen, die den Himmel dahinter verdecken (dunkle Mondseite)
function skyAtmoRGB(hz,day){
 const sm=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)},mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
 const s=ap(A,SUN.v),alt=Math.asin(Math.max(-1,Math.min(1,hz[2]))),hA=Math.max(alt,0),up=Math.sin(hA)**.45;
 const sAlt=Math.asin(Math.max(-1,Math.min(1,s[2])))/D,gp=Math.max(0,hz[0]*s[0]+hz[1]*s[1]+hz[2]*s[2]);
 const aur=gp**24*.5+gp**5*.12,dayc=mix([.37,.49,.65],[.07,.2,.47],up).map((v,i)=>v+[1,.95,.84][i]*aur);
 let col=mix(mix([.034,.052,.11],[.008,.014,.04],up),dayc,day*day*(3-2*day));
 const hl=Math.hypot(hz[0],hz[1])||1e-4,sl=Math.hypot(s[0],s[1])||1e-4,ca=(hz[0]*s[0]+hz[1]*s[1])/(hl*sl);
 const toward=Math.max(ca*.5+.5,0)**2.5,away=Math.max(.5-ca*.5,0)**2,dim=skyEclipse.dim;
 const tw=sm(-18,-3,sAlt)*(1-sm(3,14,sAlt))*dim,kd=5.5+Math.max(0,-sAlt)*.55,glow=mix([1,.34,.09],[1,.8,.5],sm(0,.3,hA));
 col=col.map((v,i)=>v+glow[i]*tw*(Math.exp(-hA*kd)*toward*.9+Math.exp(-hA*12)*.12));
 const sh=(1.5+Math.max(0,-sAlt))*.01745,vb=sm(-9,-1,sAlt)*(1-sm(1,5,sAlt))*dim;
 col=col.map((v,i)=>v+[.8,.44,.58][i]*vb*Math.exp(-(((alt-sh-.07)/.06)**2))*away*.3);
 const shade=vb*(1-sm(sh-.012,sh+.012,alt))*away*.6*(alt>=0?1:0);col=col.map((v,i)=>v+(v*[.45,.52,.8][i]-v)*shade);
 const L=skyLightParams(day);col=col.map((v,i)=>v+[.42,.27,.15][i]*L.lp*Math.exp(-hA*3.2)+[.05,.045,.06][i]*L.lp+[1,.55,.28][i]*L.ring*Math.exp(-hA*7)*.45);
 const below=1-.45*sm(0,.2,-alt);return col.map(v=>Math.round(Math.max(0,Math.min(1,v*below))*255));
}
// Bildpunkt → Richtung im Horizontsystem (Umkehrung von pj)
function skyDirAt(x,y){const X=(x-CX)/SC,Y=(CY-y)/SC,r2=X*X+Y*Y,z=(4-r2)/(4+r2),k=(1+z)/2,q=[X*k,Y*k,z];
 return ap(A,[M[0][0]*q[0]+M[1][0]*q[1]+M[2][0]*q[2],M[0][1]*q[0]+M[1][1]*q[1]+M[2][1]*q[2],M[0][2]*q[0]+M[1][2]*q[1]+M[2][2]*q[2]])}

/* Extinktion: Sterne werden zum Horizont hin schwächer (0,25 mag je Luftmasse, Luftmasse nach Kasten und Young 1989).
   Nur im realistischen Modus; als Tabelle über sin(Höhe), damit die Sternschleife billig bleibt. */
const EXT=(()=>{const t=new Float32Array(257);for(let i=0;i<=256;i++){const h=Math.asin(i/256)/D,X=1/(i/256+.50572*(h+6.07995)**-1.6364);t[i]=10**(-.1*(X-1))}return t})();
const extAt=z=>z<=0?EXT[0]:EXT[Math.min(256,Math.round(z*256))];

/* Leuchten heller Sterne: vorgerechnete Lichthöfe je Sternfarbe, weißer Kern, weicher Hof und schwacher breiter Saum */
const GLOW=new Map();
function glowSprite(c){
 let s=GLOW.get(c);if(s)return s;
 s=document.createElement("canvas");s.width=s.height=96;const g=s.getContext("2d"),im=g.createImageData(96,96);
 const rgb=[1,3,5].map(i=>parseInt(c.length===4?c[(i+1)/2].repeat(2):c.slice(i,i+2),16));
 for(let y=0;y<96;y++)for(let x=0;x<96;x++){const d=Math.hypot(x-47.5,y-47.5)/48,o=(y*96+x)*4,wh=Math.exp(-d*d*60);
  for(let i=0;i<3;i++)im.data[o+i]=rgb[i]+(255-rgb[i])*wh;
  im.data[o+3]=d>=1?0:Math.round((.62*Math.exp(-d*d*22)+.26*Math.exp(-d*5.2))*(1-d*d)*255)}
 g.putImageData(im,0,0);GLOW.set(c,s);return s;
}

/* Horizont-Silhouette: sanfte Hügel mit Baumgruppen, fest nach Himmelsrichtung (an jedem Ort dieselbe Landschaft).
   Höhe in Grad über dem mathematischen Horizont, als Tabelle in Schritten von 0,1°. */
const SILH=(()=>{const N=3600,t=new Float32Array(N),R=seeded(4242);
 const hills=[[1,.20],[2,.18],[3,.12],[5,.08],[8,.05],[13,.035],[21,.02]].map(([k,a])=>[k,a,R()*6.283]);
 for(let i=0;i<N;i++){const a=i/N*6.283;let h=.52;for(const[k,am,ph]of hills)h+=am*Math.sin(a*k+ph);t[i]=Math.max(.06,h)}
 const ground=t.slice();
 for(let c=0;c<16;c++){const c0=R()*360,n=2+Math.floor(R()*9),spread=1+R()*7,conifer=R()<.5;
  for(let j=0;j<n;j++){const az=c0+(R()-.5)*spread*2,ht=.45+R()*1.35,wd=conifer?ht*(.26+R()*.1):ht*(.5+R()*.3);
   for(let i=Math.floor((az-wd)*10);i<=Math.ceil((az+wd)*10);i++){const k=((i%N)+N)%N,d=Math.abs(i/10-az)/wd;if(d>1)continue;
    const y=ground[k]-.04+(conifer?ht*(1-d)*(.9+.1*Math.cos(d*42)):ht*(.4+.6*Math.sqrt(Math.max(0,1-d**2.4))));if(y>t[k])t[k]=y}}}
 return t})();
function silhouetteAlt(az){const f=((az%360+360)%360)*10,i=Math.floor(f),k=f-i;return SILH[i%3600]*(1-k)+SILH[(i+1)%3600]*k}
// Füllt Hügel und Bäume zwischen Horizont und Silhouette; den Füllstil setzt drawGround
function drawSilhouette(){
 const fovW=st.fov*Math.max(1,W/H),ca=Math.max(.12,Math.cos(st.alt*D)),half=fovW<120?Math.min(180,fovW*.75/ca+6):180;
 const step=Math.max(.1,Math.min(.5,st.fov/220)),a0=half>=180?0:st.az-half,a1=half>=180?360:st.az+half;
 const at=(az,h)=>{const c=Math.cos(h*D);return pj(ap(B,[Math.sin(az*D)*c,Math.cos(az*D)*c,Math.sin(h*D)]))};
 const ok=p=>p&&p[0]>-W&&p[0]<2*W&&p[1]>-H&&p[1]<2*H;
 let run=[];const flush=()=>{if(run.length>1){cx.moveTo(run[0][0][0],run[0][0][1]);for(let i=1;i<run.length;i++)cx.lineTo(run[i][0][0],run[i][0][1]);for(let i=run.length-1;i>=0;i--)cx.lineTo(run[i][1][0],run[i][1][1]);cx.closePath()}run=[]};
 cx.beginPath();
 for(let az=a0;az<=a1+1e-6;az+=step){const t=at(az,silhouetteAlt(az)),b=at(az,0);if(ok(t)&&ok(b))run.push([t,b]);else flush()}
 flush();cx.fill();
}
