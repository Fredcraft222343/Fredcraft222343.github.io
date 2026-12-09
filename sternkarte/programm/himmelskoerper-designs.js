/* Designs aus „Sonnen und Zwergplaneten.html“, in die Kartenansicht eingebettet. */
const uploadedSkyObjects=[
// name, color, size, star, axes, features
["Sonne",[1,.74,.14],.62,1],["Roter Zwerg",[.9,.26,.15],.45,1],["Orangener Zwerg",[1,.5,.13],.55,1],["Weißer Zwerg",[.82,.89,1],.28,1],["Blauer Riese",[.3,.55,1],.72,1],["Roter Überriese",[.95,.32,.1],.8,1],
["Pluto",[.8,.66,.53],.66,0,[1,1,1],1],["Eris",[.86,.86,.84],.65,0,[1,1,1],2],["Haumea",[.84,.86,.9],.62,0,[1,.52,.72],3],["Makemake",[.76,.45,.3],.55,0,[1,.95,1],2],["Ceres",[.55,.52,.5],.45,0,[1,.93,1],4]];
const uploadedSkyHelp=`vec3 h3(vec3 p){return vec3(h(p),h(p+19.1),h(p+47.7));}
float heart(vec3 u){vec3 c=normalize(vec3(0,-.08,1));vec2 p=vec2(dot(u,normalize(cross(vec3(0,1,0),c))),u.y+.08)/.5;p+=(vec2(fb(u*7.),fb(u*7.+4.))-.5)*.34;p.y+=.1;float x=abs(p.x);float y=p.y-.75*sqrt(x+.02)+.25;return invstep(.93,1.03,x*x*1.15+y*y*1.5)*step(0.,dot(u,c));}
float cr(vec3 p,float dens){vec3 i=floor(p-.5);float s=0.;for(int x=0;x<2;x++)for(int y=0;y<2;y++)for(int z=0;z<2;z++){vec3 c=i+vec3(x,y,z),r=h3(c);if(h(c+5.3)<dens){float rad=.18+.3*r.x*r.x,e=length(p-c-.25-.5*h3(c+9.))/rad;e+=(n(p*7.)-.5)*.25;s+=rad*(min(e*e-1.,0.)*.55*step(e,1.)+.28*exp(-((e-1.)*(e-1.)*25.)));}}return s;}
float hgt(vec3 u){float dn=kind==4.?.8:kind==1.?.3:.4;
float v=cr(u*3.,dn*.6)/3.+cr(u*8.+3.,dn)/8.+cr(u*21.+7.,dn)/21.;
v=v*(kind==4.?.5:.28)+fb(u*4.)*.07+fb(u*15.)*.018;
if(kind==1.){float ice=heart(u);v=mix(v,fb(u*30.)*.006+.05,ice);}return v;}
`;
const uploadedSkyFragment=`precision highp float;uniform vec2 res;uniform vec3 col,ax,Ld;uniform float R,star,kind,t,zoom;uniform mat3 M;
float invstep(float a,float b,float x){return 1.-smoothstep(a,b,x);}
float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1)),f.x),f.y),f.z);}
float fb(vec3 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p*=2.1;a*=.5;}return s;}
void main(){vec2 q=(2.*gl_FragCoord.xy-res)/min(res.x,res.y)/zoom;
vec3 ro=M*vec3(q,5.)/R/ax,rd=M*vec3(0,0,-1)/R/ax;float A=dot(rd,rd),B=dot(ro,rd),D=B*B-A*(dot(ro,ro)-1.),z=-99.;vec3 o=vec3(0);float opacity=0.;
float d=length(q)/R;
if(D>0.){opacity=1.;float s=(-B-sqrt(D))/A;z=5.-s;vec3 u=normalize(ro+s*rd);
if(star>.5){float f=fb(u*5.+fb(u*3.+t*.15)*2.),k=fb(u*22.-t*.2),mu=sqrt(max(0.,1.-d*d));
o=col*(.35+.65*mu)*(.25+1.1*f+.5*k)+(1.-col)*pow(max(0.,f*1.5-.55),2.);}
else{float H=hgt(u),E=.004;vec3 gr=(vec3(hgt(u+vec3(E,0,0)),hgt(u+vec3(0,E,0)),hgt(u+vec3(0,0,E)))-H)/E;gr-=u*dot(gr,u);
float a1=fb(u*2.5+fb(u*4.)*1.5),a2=fb(u*11.),a3=n(u*60.);vec3 b=col;
if(kind==1.){b=mix(vec3(.55,.37,.26),vec3(.87,.72,.56),smoothstep(.35,.62,a1));
b=mix(b,vec3(.23,.11,.08),invstep(-.06,.16,abs(u.y+.22+(a2-.5)*.4)-.17)*smoothstep(.3,.5,fb(u*2.+8.)));
b=mix(b,vec3(.8,.72,.66),smoothstep(.55,.8,u.y+(a2-.5)*.5));b=mix(b,vec3(.97,.93,.86)*(.9+.2*a2),heart(u));}
else if(kind==3.){b=mix(vec3(.7,.74,.8),vec3(.95,.96,.98),smoothstep(.35,.65,a1));b=mix(b,vec3(.66,.37,.3),invstep(.15,.45,length(u-normalize(vec3(.7,.2,.6)))+(a2-.5)*.3));}
else if(kind==4.){b=mix(vec3(.32,.31,.3),vec3(.58,.55,.52),smoothstep(.3,.68,a1));
vec3 s1=normalize(vec3(.5,.3,.8));float d1=length(u-s1);b=mix(b,vec3(1.,.98,.95),invstep(.01,.055,d1+(a2-.5)*.08));b+=.2*exp(-d1*14.)*a2;}
else b=col*mix(vec3(.72,.66,.62),vec3(1.12,1.12,1.1),smoothstep(.32,.68,a1));
b*=(.75+.5*a2)*(.92+.16*a3);b*=clamp(1.+(H-.065)*3.5,.7,1.3);
vec3 N=normalize(transpose_(M,u/ax)),nb=normalize(transpose_(M,normalize(u-gr*.9)/ax)),L=normalize(Ld);
float dif=max(0.,dot(nb,L))*smoothstep(-.08,.25,dot(N,L));
o=b*(.035+1.25*dif);
if(kind==1.)o+=vec3(.3,.5,.9)*pow(1.-max(0.,N.z),3.)*smoothstep(-.3,.6,dot(N,L))*.6;
o=pow(o,vec3(.95));}}
if(kind==1.&&D<=0.){float rim=exp(-max(0.,d-1.)*38.);o=vec3(.25,.45,.85)*rim*.5*smoothstep(-.5,.8,dot(normalize(q),Ld.xy/max(length(Ld.xy),1e-3)));}
if(star>.5){float an=atan(q.y,q.x);float ray=.8+.5*n(vec3(cos(an)*7.,sin(an)*7.,t*.4));if(D<=0.)o=col*.75*exp(-max(0.,d-1.)*5./ray)*invstep(1.,2.1,d);}
if(kind==3.){vec3 p0=M*vec3(q,0.),p1=M*vec3(0,0,1);if(abs(p1.y)>.001){float s=-p0.y/p1.y,r=length(p0+s*p1)/R;if(abs(r-1.45)<.035&&s>z){o=mix(o,vec3(.62,.62,.68),.7);opacity=max(opacity,.7);}}}
o=clamp(o,0.,1.);gl_FragColor=vec4(o,max(opacity,max(o.r,max(o.g,o.b))));}`.replace("void main",uploadedSkyHelp+"vec3 transpose_(mat3 m,vec3 v){return vec3(dot(m[0],v),dot(m[1],v),dot(m[2],v));}\nvoid main");
const uploadedSkyDesigns = new Map(uploadedSkyObjects.map(o=>[o[0],o]));
const uploadedSkyAliases = new Map([
 ["Orangefarbener Zwerg","Orangener Zwerg"],["Oranger Zwerg","Orangener Zwerg"],
 ["Weisser Zwerg","Weißer Zwerg"],["Roter Ueberriese","Roter Überriese"]
]);
const uploadedSkyCache=new Map();
let uploadedSkyGL;
function uploadedSkyWebGL(){
 if(uploadedSkyGL!==undefined)return uploadedSkyGL;
 uploadedSkyGL=null;
 try{
  const c=document.createElement("canvas");
  const g=c.getContext("webgl",{alpha:true,antialias:false,premultipliedAlpha:true,preserveDrawingBuffer:true});
  if(!g)return null;
  const p=g.createProgram();
  for(const [type,source] of [[g.VERTEX_SHADER,"attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}"],[g.FRAGMENT_SHADER,uploadedSkyFragment]]){
   const shader=g.createShader(type);g.shaderSource(shader,source);g.compileShader(shader);
   if(!g.getShaderParameter(shader,g.COMPILE_STATUS)){g.deleteShader(shader);g.deleteProgram(p);return null}
   g.attachShader(p,shader);g.deleteShader(shader);
  }
  g.bindAttribLocation(p,0,"a");g.linkProgram(p);
  if(!g.getProgramParameter(p,g.LINK_STATUS)){g.deleteProgram(p);return null}
  g.useProgram(p);
  const buffer=g.createBuffer();
  g.bindBuffer(g.ARRAY_BUFFER,buffer);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);
  g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
  const u=Object.fromEntries(["M","res","col","ax","Ld","R","star","kind","t","zoom"].map(k=>[k,g.getUniformLocation(p,k)]));
  c.addEventListener("webglcontextlost",e=>{e.preventDefault();uploadedSkyGL=null;uploadedSkyCache.clear()});
  c.addEventListener("webglcontextrestored",()=>{uploadedSkyGL=undefined;uploadedSkyCache.clear()});
  uploadedSkyGL={g,c,u};
 }catch(e){return null}
 return uploadedSkyGL;
}
function uploadedSkyMatrix(yaw,pitch){
 const a=Math.cos(yaw),b=Math.sin(yaw),e=Math.cos(pitch),f=Math.sin(pitch);
 return [a,0,-b,-b*f,e,-a*f,b*e,f,a*e];
}
function uploadedSkyGpu(record,ctx,o,side,pad,t,m,Ld=[-.65,.4,.65]){
 const {g,c,u}=record,axes=o[4]||[1,1,1];
 if(g.isContextLost())return false;
 if(c.width!==side||c.height!==side){c.width=side;c.height=side}
 g.viewport(0,0,side,side);
 g.uniformMatrix3fv(u.M,false,m);g.uniform2f(u.res,side,side);g.uniform3fv(u.Ld,Ld);g.uniform3fv(u.col,o[1]);g.uniform3fv(u.ax,axes);
 g.uniform1f(u.R,1/pad);g.uniform1f(u.star,o[3]);g.uniform1f(u.kind,o[5]||0);
 g.uniform1f(u.t,t);g.uniform1f(u.zoom,1);g.drawArrays(g.TRIANGLES,0,3);
 if(g.isContextLost()||g.getError()!==g.NO_ERROR)return false;
 ctx.clearRect(0,0,side,side);ctx.drawImage(c,0,0);return true;
}
const uploadedSkyCraters=[
 [.49,.30,.82,.16],[-.44,.40,.80,.24],[-.20,-.26,.94,.18],[.43,-.46,.77,.24],
 [.04,.62,.78,.12],[-.62,-.52,.59,.16],[.27,-.11,.96,.095],[-.19,.12,.97,.11],
 [.77,.16,.62,.12],[-.78,.09,.62,.094],[.59,.70,.40,.19],[.11,-.80,.59,.11],
 [-.10,.41,-.90,.17],[-.55,-.25,-.80,.22],[.36,-.37,-.86,.13]
];
const uploadedSkySmooth=(lo,hi,x)=>{const a=Math.max(0,Math.min(1,(x-lo)/(hi-lo)));return a*a*(3-2*a)};
function uploadedSkyCpu(ctx,o,side,pad,t,m,Ld=[-.655,.403,.655]){
 const frame=ctx.createImageData(side,side),pixels=frame.data,axes=o[4]||[1,1,1],kind=o[5]||0,star=o[3];
 const [ax,ay,az]=axes,[a,b,c,d,e,f,g,h,i]=m;
 const dx=-g/ax,dy=-h/ay,dz=-i/az,A=dx*dx+dy*dy+dz*dz;
 const base=o[1],edge=.9*2*pad/side;
 for(let y=0;y<side;y++)for(let x=0;x<side;x++){
  const qx=pad*(2*(x+.5)/side-1),qy=pad*(1-2*(y+.5)/side),dd=Math.hypot(qx,qy);
  const rx=(a*qx+d*qy+g*5)/ax,ry=(b*qx+e*qy+h*5)/ay,rz=(c*qx+f*qy+i*5)/az;
  const B=rx*dx+ry*dy+rz*dz,disc=B*B-A*(rx*rx+ry*ry+rz*rz-1);
  let rr=0,gg=0,bb=0,alpha=0,zz=-99;
  if(disc>=0){
   const ray=(-B-Math.sqrt(disc))/A,ux=rx+ray*dx,uy=ry+ray*dy,uz=rz+ray*dz;
   zz=5-ray;alpha=uploadedSkySmooth(0,edge*Math.sqrt(A),Math.sqrt(disc)/A);
   const granule=Math.sin(87*ux+47*uz+2*Math.sin(29*uy)+t*.7)*Math.sin(79*uy-62*uz+1.6*Math.sin(31*ux)-t*.54);
   const field=Math.sin(11*ux+4*uz+2.7*Math.sin(8*uy))*Math.cos(10*uy-7*uz+.8*Math.sin(19*ux));
   const ridge=Math.sin(25*ux+8*uy+3*Math.sin(22*uz))*Math.sin(29*uy-8*uz);
   if(star){
    const glow=(.46+.54*Math.sqrt(Math.max(0,1-dd*dd)))*(.91+.21*field+.16*ridge+.12*granule);
    rr=base[0]*glow;gg=base[1]*glow;bb=base[2]*glow;
   }else{
    const tx=ux/ax,ty=uy/ay,tz=uz/az,il=1/Math.hypot(tx,ty,tz);
    const nx=(a*tx+b*ty+c*tz)*il,ny=(d*tx+e*ty+f*tz)*il,nz=(g*tx+h*ty+i*tz)*il;
    let light=.065+1.19*Math.max(0,Ld[0]*nx+Ld[1]*ny+Ld[2]*nz);
    let tex=.9+.14*field+.10*ridge+.05*granule;
    rr=base[0];gg=base[1];bb=base[2];
    if(kind===1){
     const belt=1-uploadedSkySmooth(.10,.30,Math.abs(uy+.23+.14*field));
     rr-=.27*belt;gg-=.28*belt;bb-=.27*belt;
     const px=Math.abs(ux/.5+.11*ridge),py=(uy+.08)/.5+.1+.1*field-.75*Math.sqrt(px+.02)+.25;
     const ice=uz>0?1-uploadedSkySmooth(.93,1.03,1.15*px*px+1.5*py*py):0;
     rr+=(.97-rr)*ice;gg+=(.93-gg)*ice;bb+=(.86-bb)*ice;
    }else if(kind===3){
     const marking=1-uploadedSkySmooth(.10,.48,Math.hypot(ux-.74,uy-.21,uz-.63)+.09*ridge);
     rr-=.18*marking;gg-=.44*marking;bb-=.53*marking;
    }else if(kind===4){
     for(const [sx,sy,sz,r] of uploadedSkyCraters){
      const crater=Math.hypot(ux-sx,uy-sy,uz-sz)/r+.065*ridge;
      if(crater<1.3)tex-=.37*(1-uploadedSkySmooth(.1,1,crater))-.22*Math.max(0,1-Math.abs(crater-1)*5);
     }
     const spot=1-uploadedSkySmooth(.025,.079,Math.hypot(ux-.51,uy-.30,uz-.81)+.024*ridge);
     rr+=(1-rr)*spot;gg+=(.97-gg)*spot;bb+=(.92-bb)*spot;
    }
    const haze=kind===1?.19*(1-Math.max(0,nz))**3:0;
    rr=rr*tex*light+.30*haze;gg=gg*tex*light+.50*haze;bb=bb*tex*light+.90*haze;
   }
  }else if(star&&dd<2.1){
   const a=Math.atan2(qy,qx),ray=.9+.22*Math.sin(14*a+.4*t)+.12*Math.cos(21*a-.2*t);
   alpha=.67*Math.exp(-Math.max(0,dd-1)*5/ray)*(1-uploadedSkySmooth(1,2.1,dd));
   [rr,gg,bb]=base;
  }else if(kind===1&&dd<1.19){
   const ll=Math.hypot(Ld[0],Ld[1])||1,ray=(qx*Ld[0]+qy*Ld[1])/ll/(dd||1);
   alpha=.43*Math.exp(-Math.max(0,dd-1)*38)*uploadedSkySmooth(-.5,.8,ray);
   rr=.25;gg=.45;bb=.85;
  }
  if(kind===3&&Math.abs(h)>.001){
   const depth=-(b*qx+e*qy)/h,rd=Math.hypot(qx,qy,depth);
   const ring=.7*(1-uploadedSkySmooth(.025,.048,Math.abs(rd-1.45)));
   if(depth>zz&&ring>0){
    const gain=ring/(alpha*(1-ring)+ring);
    rr+=(.62-rr)*gain;gg+=(.62-gg)*gain;bb+=(.68-bb)*gain;alpha+=(1-alpha)*ring;
   }
  }
  if(alpha>0){const j=(y*side+x)*4;pixels[j]=rr*255;pixels[j+1]=gg*255;pixels[j+2]=bb*255;pixels[j+3]=alpha*255}
 }
 ctx.putImageData(frame,0,0);
}
// light: Richtung zur Sonne im Bild (rechts, oben, zum Betrachter); ohne Angabe fällt das Licht von links oben ein
function drawUploadedSkyDesign(ctx,name,x,y,r,t=0,yaw=0,pitch=0,light=null){
 const o=uploadedSkyDesigns.get(uploadedSkyAliases.get(name)||name);
 if(!ctx||!o||!(r>0)||![x,y,r].every(Number.isFinite))return false;
 if(o[3]&&o[0]!=="Sonne")return drawStellarDesign(ctx,o,o[0],x,y,r,t,yaw,pitch);
 const lr=light&&Math.hypot(light[0],light[1],light[2]),Ld=lr>1e-6?light.map(v=>v/lr):[-.65,.4,.65];
 const card=uploadedSkyCache.get(o[0])||{},star=o[3],kind=o[5]||0,pad=star?2.12:kind===3?1.54:kind===1?1.2:1.04;
 // Mit WebGL in voller Bildschirmauflösung (sonst wird das Bild hochskaliert und unscharf), ohne WebGL klein, weil die CPU jedes Pixel rechnet
 const gl=uploadedSkyWebGL(),want=Math.ceil(r*2*pad*Math.min(2,window.devicePixelRatio||1)/32)*32,side=gl?Math.max(64,Math.min(1024,want)):r<28?64:r<70?96:112;
 const quant=n=>Number.isFinite(n)?Math.round(n*120)/120:0;
 const a=quant(yaw),p=quant(pitch)+(kind===3?.24:0),time=star&&Number.isFinite(t)?Math.floor(t*12)/12:0;
 const key=[side,a,p,time,Boolean(gl),...Ld.map(v=>Math.round(v*60))].join("/");
 if(!card.c){card.c=document.createElement("canvas");card.ctx=card.c.getContext("2d");if(!card.ctx)return false;uploadedSkyCache.set(o[0],card)}
 if(card.key!==key){
  if(card.c.width!==side||card.c.height!==side){card.c.width=side;card.c.height=side}
  const matrix=uploadedSkyMatrix(a,p);
  let rendered=false;
  if(gl)try{rendered=uploadedSkyGpu(gl,card.ctx,o,side,pad,time,matrix,Ld)}catch(e){}
  if(!rendered)uploadedSkyCpu(card.ctx,o,side,pad,time,matrix,Ld);
  card.key=key;
 }
 ctx.drawImage(card.c,x-r*pad,y-r*pad,r*2*pad,r*2*pad);return true;
}

// Schematische Photosphären: vorhandene Paletten, räumliche Textur statt einer Bildschirm-Schablone.
const stellarExtra=new Map([
 ["Blauweißer Stern",["Blauweißer Stern",[.69,.82,1],.6,1]],
 ["Gelbweißer Stern",["Gelbweißer Stern",[1,.87,.61],.59,1]],
 ["Orangefarbener Riese",["Orangefarbener Riese",[1,.61,.27],.72,1]],
 ["Roter Riese",["Roter Riese",[1,.44,.2],.74,1]],
 ["Stern",["Stern",[.89,.9,.98],.62,1]]
]);
const stellarMaterial={
 "Roter Zwerg":[10,.30,.34,.28], "Orangener Zwerg":[12,.28,.26,.23],
 "Weißer Zwerg":[18,.12,.02,.14], "Blauer Riese":[15,.22,.07,.29],
 "Roter Überriese":[4,.38,.53,.45], "Blauweißer Stern":[15,.21,.05,.22],
 "Gelbweißer Stern":[11,.24,.21,.22], "Orangefarbener Riese":[6,.34,.37,.31],
 "Roter Riese":[5,.36,.44,.34], "Stern":[11,.22,.15,.23]
};
const stellarHighCache=new Map();
const stellarTypes=/^([OBAFGKM])([0-9.]*)\s*(IA\+|IAB|IA|IB|III|II|IV|VII|VI|V|I)?/;
function stellarModelFor(o){
 const spectrum=String(o.sp||"").trim().toUpperCase();
 if(/^D[ABCOQXZ]/.test(spectrum))return "Weißer Zwerg";
 if(/^W[CRN] ?[0-9CNO]?/.test(spectrum))return "Blauer Riese";
 if(/^(?:C-|R\d|N\d|S\d)/.test(spectrum))return "Roter Riese";
 const type=stellarTypes.exec(spectrum);
 if(!type)return "Stern";
 const [,letter,,lum]=type;
 if((letter==="M"||letter==="K")&&/^I(?:A\+|AB|A|B)?$/.test(lum||""))return "Roter Überriese";
 if((letter==="O"||letter==="B")&&/^I(?:A\+|AB|A|B|I|II)?$/.test(lum||""))return "Blauer Riese";
 if(letter==="M")return lum==="II"||lum==="III"||lum==="IV"?"Roter Riese":"Roter Zwerg";
 if(letter==="K")return lum==="II"||lum==="III"||lum==="IV"?"Orangefarbener Riese":"Orangener Zwerg";
 if("OBA".includes(letter))return "Blauweißer Stern";
 return "Gelbweißer Stern";
}
let stellarNoiseSeed=0;
function stellarHash(x,y,z){
 let n=(Math.imul(x,73856093)^Math.imul(y,19349663)^Math.imul(z,83492791)^stellarNoiseSeed)>>>0;
 n=Math.imul(n^(n>>>16),0x45d9f3b);
 n=Math.imul(n^(n>>>16),0x45d9f3b);
 return ((n^(n>>>16))>>>0)/4294967295;
}
function stellarNoise(x,y,z){
 const a=Math.floor(x),b=Math.floor(y),c=Math.floor(z);
 let u=x-a,v=y-b,w=z-c;
 u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);
 const p=stellarHash(a,b,c),q=stellarHash(a,b+1,c),r=stellarHash(a,b,c+1),s=stellarHash(a,b+1,c+1);
 const l=p+u*(stellarHash(a+1,b,c)-p),m=q+u*(stellarHash(a+1,b+1,c)-q);
 const i=r+u*(stellarHash(a+1,b,c+1)-r),j=s+u*(stellarHash(a+1,b+1,c+1)-s);
 return (1-w)*(l+v*(m-l))+w*(i+v*(j-i));
}
function stellarFrame(ctx,o,objectName,side,pad,m){
 const image=ctx.createImageData(side,side),px=image.data;
 const [a,b,c,d,e,f,g,h,i]=m;
 const [scale,contrast,cloud,glow]=stellarMaterial[o[0]],base=o[1],delta=2*pad/side;
 stellarNoiseSeed=2166136261;
 for(const ch of objectName)stellarNoiseSeed=Math.imul(stellarNoiseSeed^ch.codePointAt(0),16777619);
 for(let iy=0;iy<side;iy++)for(let ix=0;ix<side;ix++){
  const x=(ix+.5-side*.5)*delta,y=(side*.5-iy-.5)*delta,d2=x*x+y*y,dist=Math.sqrt(d2);
  if(dist>=pad-.005)continue;
  const j=(iy*side+ix)*4;
  if(dist<=1){
   const z=Math.sqrt(1-d2),ux=a*x+d*y+g*z,uy=b*x+e*y+h*z,uz=c*x+f*y+i*z;
   const field=stellarNoise(3.2*ux+14,3.2*uy-3,3.2*uz+4);
   const patch=stellarNoise(6.7*ux+3*field,6.7*uy+3*field+11,6.7*uz-3*field);
   const cells=stellarNoise(scale*ux+2*patch,scale*uy+19,scale*uz+3*patch);
   const fine=stellarNoise(3.2*scale*ux-17,3.2*scale*uy+4,3.2*scale*uz);
   const dust=stellarNoise(47*ux+21,47*uy-3,47*uz+5);
   const granule=.64*fine+.36*dust;
   const mesh=.55*cells+.45*granule;
   const core=(.58+.46*z)*(1+contrast*.89*(2*mesh-1)+cloud*.53*(patch-.5));
   const hot=uploadedSkySmooth(.36,.88,.42*cells+.35*granule+.23*field)*(.27+.42*cloud)*(.42+.58*z);
   const limb=(1-z)*(1-z)*.12;
   px[j]=(base[0]*core+(1-base[0])*.35*hot+limb*base[0])*255;
   px[j+1]=(base[1]*core+(1-base[1])*.91*hot+limb*.62*base[1])*255;
   px[j+2]=(base[2]*core+(1-base[2])*.81*hot+limb*.35*base[2])*255;
   px[j+3]=255;
  }else{
   const theta=Math.atan2(y,x),c1=Math.cos(theta),s1=Math.sin(theta);
   const rx=a*c1+d*s1,ry=b*c1+e*s1,rz=c*c1+f*s1;
   const ray=stellarNoise(rx*8+23,ry*8,rz*8-5);
   const edge=Math.exp(-(dist-1)*25);
   const halo=Math.exp(-(dist-1)*(5.7+5*glow)/(.62+.76*ray));
   const alpha=(.27*edge+glow*halo)* (1-uploadedSkySmooth(1.34,pad-.025,dist));
   px[j]=(base[0]*.91+.06)*255;
   px[j+1]=(base[1]*.83+.08)*255;
   px[j+2]=(base[2]*.74+.12)*255;
   px[j+3]=alpha*255;
  }
 }
 ctx.putImageData(image,0,0);
}
function drawStellarDesign(ctx,o,key,x,y,r,t,yaw,pitch,quality=0){
 if(!ctx||!o||!(r>0)||![x,y,r].every(Number.isFinite))return false;
 const steady=typeof REDUCED!=="undefined"&&REDUCED.matches;
 const time=steady||!Number.isFinite(t)?0:Math.floor(t*6)/6;
 const angle=Number.isFinite(yaw)?yaw:0,tilt=Number.isFinite(pitch)?pitch:0;
 const turn=Math.round((angle+time*.078)*120)/120,up=Math.round(tilt*120)/120;
 const side=quality===2?Math.max(240,Math.min(384,Math.ceil(r*3.3/16)*16)):quality===1?184:r<28?72:r<74?112:152;
 const pad=1.56,entryKey=o[0]+":"+key;
 const stamp=side+"/"+turn+"/"+up;
 let entry=stellarHighCache.get(entryKey);
 if(!entry){
  const c=document.createElement("canvas"),g=c.getContext("2d");
  if(!g)return false;
  entry={c,g};
 }else stellarHighCache.delete(entryKey);
 stellarHighCache.set(entryKey,entry);
 if(stellarHighCache.size>12)stellarHighCache.delete(stellarHighCache.keys().next().value);
 if(entry.stamp!==stamp){
  if(entry.c.width!==side||entry.c.height!==side){entry.c.width=side;entry.c.height=side}
  stellarFrame(entry.g,o,key,side,pad,uploadedSkyMatrix(turn,up));entry.stamp=stamp;
 }
 ctx.drawImage(entry.c,x-r*pad,y-r*pad,r*2*pad,r*2*pad);
 return true;
}
function drawHighDetailStar(ctx,o,x,y,r,t=0,yaw=0,pitch=0,quality=0){
 if(!o||o.t!=="star"||o.name==="Sonne")return false;
 const model=stellarModelFor(o);
 return drawStellarDesign(ctx,uploadedSkyDesigns.get(model)||stellarExtra.get(model),o.name||model,x,y,r,t,yaw,pitch,quality);
}

let stellarDetail=null;
function isStellarDetail(o){return o?.t==="star"&&o.name!=="Sonne"}
function stellarDetailOpen(o){
 if(!isStellarDetail(o))return false;
 const knownType=String(o.sp||"").trim();
 const typeText=/^[OBAFGKM]\b|^[OBAFGKM]\d|^D[ABCOQXZ]|^W[CRN]|^(?:C-|R\d|N\d|S\d)/i.test(knownType)?knownType:"nicht hinterlegt";
 return openObjectDetail(o,{
  heading:"Stern · 3D-Nahansicht",stats:`Spektraltyp: ${typeText}${o.dist>0?" · "+fly(o.dist):""}`,
  label:"Drehbares, schematisches Sternmodell",note:o.facts?.radEq?`Äquatorradius: ${nf(o.facts.radEq,3)} × Sonnenradius · Polradius: ${nf(o.facts.radPol,3)} × Sonnenradius. Das Modell ist schematisch; es bildet die Abplattung nicht nach.`:"Farben, Oberflächenmuster und Größe sind illustrativ. Keine Teleskopaufnahme.",
  animate:false,stellar:true,backLabel:Object.hasOwn(SYS,o.name)?"Zum System":"Zum Himmel",
  onBack:()=>document.getElementById("stellarDetailButton"),draw:(g,x,y,r,t,yaw,pitch,q)=>drawHighDetailStar(g,o,x,y,r,t,yaw,pitch,q)
 });
}
function openObjectDetail(o,view){
 if(!stellarDetail)stellarDetail=stellarDetailCreate();
 const v=stellarDetail;
 v.view=view;v.yaw=.12;v.pitch=.2;v.zoom=1;v.last="";
 v.title.textContent=o.name;v.kind.textContent=view.heading;v.stats.textContent=view.stats;
 v.canvas.setAttribute("aria-label",view.label);v.note.textContent=" "+view.note;v.back.textContent=view.backLabel;
 if(!v.el.open){
  try{v.el.showModal()}catch{v.view=null;return false}
 }
 v.paint(0);
 if(view.animate&&!v.raf&&!REDUCED.matches)v.raf=requestAnimationFrame(v.tick);
 v.back.focus({preventScroll:true});
 return true;
}
function stellarDetailCreate(){
 const el=document.createElement("dialog");el.id="starDetail";el.setAttribute("aria-labelledby","starDetailTitle");el.setAttribute("aria-describedby","starDetailHint");
 el.innerHTML='<header><div class="star-detail-kind"></div><h2 id="starDetailTitle"></h2><p id="starDetailStats"></p></header><canvas class="star-detail-viewport" role="img" aria-label="Drehbares, schematisches Sternmodell"></canvas><footer><div><p id="starDetailHint"><strong>Schematisch, nicht maßstäblich.</strong><span id="starDetailNote"></span></p><p class="star-detail-help">Ziehen zum Drehen, zwei Finger oder Mausrad zum Zoomen.</p><button id="starDetailBack" class="chip" type="button">Zum System</button></div><div class="star-detail-keys" role="group" aria-label="Objektkamera"><button type="button" class="chip" data-star-cam="left" aria-label="Nach links drehen">←</button><button type="button" class="chip" data-star-cam="up" aria-label="Blickwinkel anheben">↑</button><button type="button" class="chip" data-star-cam="in" aria-label="Hineinzoomen">+</button><button type="button" class="chip" data-star-cam="right" aria-label="Nach rechts drehen">→</button><button type="button" class="chip" data-star-cam="down" aria-label="Blickwinkel absenken">↓</button><button type="button" class="chip" data-star-cam="out" aria-label="Herauszoomen">−</button><button type="button" class="chip" data-star-cam="reset">Kamera zurücksetzen</button></div></footer>';
 document.body.append(el);
 const canvas=el.querySelector("canvas"),g=canvas.getContext("2d");
 const v={el,canvas,kind:el.querySelector(".star-detail-kind"),note:el.querySelector("#starDetailNote"),title:el.querySelector("h2"),stats:el.querySelector("#starDetailStats"),back:el.querySelector("#starDetailBack"),view:null,yaw:0,pitch:0,zoom:1,raf:0,frame:0,settle:0,wheel:false,last:"",ptr:new Map()};
 if(!g)canvas.insertAdjacentHTML("afterend",'<p class="star-detail-unavailable">Die Vorschau benötigt Canvas-Unterstützung. Die übrigen Sterninformationen bleiben verfügbar.</p>');
 const clamp=(val,min,max)=>Math.max(min,Math.min(max,val));
 const dist=()=>{const [a,b]=v.ptr.values();return a&&b?Math.hypot(a[0]-b[0],a[1]-b[1]):0};
 v.paint=now=>{
  if(!el.open||!g||!v.view)return;
  const w=canvas.clientWidth,h=canvas.clientHeight,dp=Math.min(devicePixelRatio||1,2);
  if(w<1||h<1)return;
  const time=!v.view.animate||REDUCED.matches?0:Math.floor(now/160)*.16;
  const quality=v.view.stellar?(v.ptr.size||v.wheel?1:2):0;
  const key=[w,h,dp,v.yaw,v.pitch,v.zoom,time,quality].join("/");
  if(key===v.last)return;
  v.last=key;
  const pw=Math.round(w*dp),ph=Math.round(h*dp);
  if(canvas.width!==pw||canvas.height!==ph){canvas.width=pw;canvas.height=ph}
  g.setTransform(dp,0,0,dp,0,0);g.clearRect(0,0,w,h);
  v.view.draw(g,w*.5,h*.5,Math.min(w,h)*.265*v.zoom,time,v.yaw,v.pitch,quality);
 };
 v.tick=now=>{
  v.raf=0;if(!el.open)return;v.paint(now);if(v.view?.animate&&!REDUCED.matches)v.raf=requestAnimationFrame(v.tick);
 };
 const update=()=>{if(!v.frame)v.frame=requestAnimationFrame(now=>{v.frame=0;v.paint(now)});};
 const rotate=(dx,dy)=>{v.yaw+=dx;v.pitch=clamp(v.pitch+dy,-1.45,1.45);update()};
 const zoom=mul=>{v.zoom=clamp(v.zoom*mul,.56,1.82);update()};
 const action=k=>{
  if(k==="left")rotate(-.22,0);else if(k==="right")rotate(.22,0);
  else if(k==="up")rotate(0,.15);else if(k==="down")rotate(0,-.15);
  else if(k==="in")zoom(1.2);else if(k==="out")zoom(1/1.2);
  else if(k==="reset"){v.yaw=.12;v.pitch=.2;v.zoom=1;update()}
 };
 const returnToAtlas=()=>{if(!el.open)return;const onBack=v.view?.onBack;el.close();onBack?.()?.focus({preventScroll:true})};
 el.addEventListener("close",()=>{cancelAnimationFrame(v.raf);cancelAnimationFrame(v.frame);clearTimeout(v.settle);v.raf=v.frame=v.settle=0;v.wheel=false;v.ptr.clear();v.view=null;v.last=""});
 el.addEventListener("cancel",e=>{e.preventDefault();returnToAtlas()});
 v.back.onclick=returnToAtlas;
 el.querySelectorAll("[data-star-cam]").forEach(b=>b.onclick=()=>action(b.dataset.starCam));
 el.addEventListener("keydown",e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  if(e.key==="Escape"){e.preventDefault();e.stopPropagation();returnToAtlas();return}
  const move={ArrowLeft:"left",ArrowRight:"right",ArrowUp:"up",ArrowDown:"down", "+":"in","=":"in","-":"out",Home:"reset"}[e.key];
  if(move){e.preventDefault();e.stopPropagation();action(move)}
 });
 canvas.addEventListener("pointerdown",e=>{
  if(e.button!==0||v.ptr.size>=2)return;canvas.setPointerCapture(e.pointerId);v.ptr.set(e.pointerId,[e.clientX,e.clientY]);
 });
 canvas.addEventListener("pointermove",e=>{
  const before=v.ptr.get(e.pointerId);if(!before)return;
  const old=dist();v.ptr.set(e.pointerId,[e.clientX,e.clientY]);
  if(v.ptr.size===2){const next=dist();if(old>10&&next>10)zoom(clamp(next/old,.8,1.25));return}
  const speed=4.2/Math.max(240,Math.min(canvas.clientWidth,canvas.clientHeight));
  rotate((before[0]-e.clientX)*speed,(e.clientY-before[1])*speed);
 });
 for(const type of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(type,e=>{if(v.ptr.delete(e.pointerId)&&!v.ptr.size)update()});
 canvas.addEventListener("wheel",e=>{if(!e.deltaY||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;e.preventDefault();v.wheel=true;clearTimeout(v.settle);v.settle=setTimeout(()=>{v.wheel=false;update()},130);zoom(Math.exp(clamp(-e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?canvas.clientHeight:1),-120,120)*.002))},{passive:false});
 addEventListener("resize",update);
 addEventListener("blur",()=>{v.ptr.clear();update()});
 REDUCED.addEventListener?.("change",()=>{if(el.open){update();if(v.view?.animate&&!REDUCED.matches&&!v.raf)v.raf=requestAnimationFrame(v.tick)}});
 return v;
}

function externalBodySpec(host,b){
 if(!host||host.name==="Sonne"||!["star","bh"].includes(host.t)||!b?.[0])return null;
 const code=b[6], kind={p:"Exoplanet",c:"Planetenkandidat · im Katalog nicht bestätigt",s:"Begleitstern",w:"Weißer Zwerg"}[code];
 if(typeof kind!=="string")return null;
 return {code,name:b[0],host:host.name,kind,planet:code==="p"||code==="c"};
}
function drawExternalPlanet(ctx,x,y,r,yaw,pitch,candidate){
 const edge=r*.025;
 ctx.save();ctx.translate(x,y);
 const shade=ctx.createRadialGradient(-r*.36,-r*.32,r*.10,0,0,r);
 shade.addColorStop(0,"#aeb4bb");shade.addColorStop(.58,"#616b77");shade.addColorStop(1,"#303a47");
 ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fillStyle=shade;ctx.fill();ctx.clip();
 const [a,b,c,d,e,f,g,h,i]=uploadedSkyMatrix(yaw,pitch);
 const drawCurve=points=>{
  let prev=null;ctx.beginPath();
  for(const [u,v,w] of points){
   const depth=g*u+h*v+i*w,px=(a*u+b*v+c*w)*r,py=-(d*u+e*v+f*w)*r;
   if(depth<0){prev=null;continue}
   if(prev)ctx.lineTo(px,py);else ctx.moveTo(px,py);
   prev=[px,py];
  }
  ctx.stroke();
 };
 ctx.strokeStyle=candidate?"rgba(255,215,150,.52)":"rgba(206,223,246,.55)";
 ctx.lineWidth=Math.max(.65,r*.0035);
 const ang=step=>step*Math.PI/180;
 for(let lat=-60;lat<=60;lat+=30){
  const ph=ang(lat),cph=Math.cos(ph),sph=Math.sin(ph),pts=[];
  for(let lon=0;lon<=360;lon+=4){const th=ang(lon);pts.push([cph*Math.cos(th),sph,cph*Math.sin(th)])}
  drawCurve(pts);
 }
 for(let lon=0;lon<360;lon+=30){
  const th=ang(lon),cth=Math.cos(th),sth=Math.sin(th),pts=[];
  for(let lat=-90;lat<=90;lat+=3){const ph=ang(lat),cph=Math.cos(ph);pts.push([cph*cth,Math.sin(ph),cph*sth])}
  drawCurve(pts);
 }
 ctx.restore();ctx.save();
 ctx.strokeStyle=candidate?"#e8c283":"#b9c9de";ctx.lineWidth=Math.max(1,edge*.46);
 if(candidate)ctx.setLineDash([6,5]);
 ctx.beginPath();ctx.arc(x,y,r+edge*.2,0,Math.PI*2);ctx.stroke();ctx.restore();
}
function externalBodyOpen(host,b){
 const item=externalBodySpec(host,b);
 if(!item||BH3.full)return false;
 const subject={name:item.name};
 const label=item.planet?"Drehbares schematisches Kugelmodell":"Drehbares schematisches Modell eines Sternbegleiters";
 const note=item.planet?"Die neutrale Kugel ist ein Platzhalter. Sie macht keine Aussage über Form, Farbe, Oberfläche oder Atmosphäre.":"Farbe, Oberflächenmuster und Größe sind illustrativ. Keine Teleskopaufnahme.";
 const material=item.code==="w"?uploadedSkyDesigns.get("Weißer Zwerg"):stellarExtra.get("Stern");
 return openObjectDetail(subject,{
  heading:item.kind+" · 3D-Nahansicht", stats:"System: "+item.host, label, note, animate:false,stellar:!item.planet,
  backLabel:"Zum System", onBack:()=>{
    if(st.sel!==host)return null;
    const target=info.querySelector(".sys button.on");
    unfocus(true);
    return target||document.getElementById("stellarDetailButton");
  }, draw:(g,x,y,r,t,yaw,pitch,q)=>{
    if(item.planet)drawExternalPlanet(g,x,y,r,yaw,pitch,item.code==="c");
    else drawStellarDesign(g,material,item.name,x,y,r,t,yaw,pitch,q);
  }
 });
}
