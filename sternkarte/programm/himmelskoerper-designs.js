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
const uploadedSkyFragment=`precision highp float;uniform vec2 res;uniform vec3 col,ax;uniform float R,star,kind,t,zoom;uniform mat3 M;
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
vec3 N=normalize(transpose_(M,u/ax)),nb=normalize(transpose_(M,normalize(u-gr*.9)/ax)),L=normalize(vec3(-.65,.4,.65));
float dif=max(0.,dot(nb,L))*smoothstep(-.08,.25,dot(N,L));
o=b*(.035+1.25*dif);
if(kind==1.)o+=vec3(.3,.5,.9)*pow(1.-max(0.,N.z),3.)*smoothstep(-.3,.6,dot(N,L))*.6;
o=pow(o,vec3(.95));}}
if(kind==1.&&D<=0.){float rim=exp(-max(0.,d-1.)*38.);o=vec3(.25,.45,.85)*rim*.5*smoothstep(-.5,.8,dot(normalize(q),vec2(-.85,.52)));}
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
  const u=Object.fromEntries(["M","res","col","ax","R","star","kind","t","zoom"].map(k=>[k,g.getUniformLocation(p,k)]));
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
function uploadedSkyGpu(record,ctx,o,side,pad,t,m){
 const {g,c,u}=record,axes=o[4]||[1,1,1];
 if(g.isContextLost())return false;
 if(c.width!==side||c.height!==side){c.width=side;c.height=side}
 g.viewport(0,0,side,side);
 g.uniformMatrix3fv(u.M,false,m);g.uniform2f(u.res,side,side);g.uniform3fv(u.col,o[1]);g.uniform3fv(u.ax,axes);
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
function uploadedSkyCpu(ctx,o,side,pad,t,m){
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
    let light=.065+1.19*Math.max(0,-.655*nx+.403*ny+.655*nz);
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
   const ray=(qx*.85+qy*.52)/(dd||1);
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
function drawUploadedSkyDesign(ctx,name,x,y,r,t=0,yaw=0,pitch=0){
 const o=uploadedSkyDesigns.get(uploadedSkyAliases.get(name)||name);
 if(!ctx||!o||!(r>0)||![x,y,r].every(Number.isFinite))return false;
 const card=uploadedSkyCache.get(o[0])||{},star=o[3],kind=o[5]||0,pad=star?2.12:kind===3?1.54:kind===1?1.2:1.04;
 const gl=uploadedSkyWebGL(),side=r<28?64:r<70?96:gl?144:112;
 const quant=n=>Number.isFinite(n)?Math.round(n*120)/120:0;
 const a=quant(yaw),p=quant(pitch)+(kind===3?.24:0),time=star&&Number.isFinite(t)?Math.floor(t*12)/12:0;
 const key=[side,a,p,time,Boolean(gl)].join("/");
 if(!card.c){card.c=document.createElement("canvas");card.ctx=card.c.getContext("2d");if(!card.ctx)return false;uploadedSkyCache.set(o[0],card)}
 if(card.key!==key){
  if(card.c.width!==side||card.c.height!==side){card.c.width=side;card.c.height=side}
  const matrix=uploadedSkyMatrix(a,p);
  let rendered=false;
  if(gl)try{rendered=uploadedSkyGpu(gl,card.ctx,o,side,pad,time,matrix)}catch(e){}
  if(!rendered)uploadedSkyCpu(card.ctx,o,side,pad,time,matrix);
  card.key=key;
 }
 ctx.drawImage(card.c,x-r*pad,y-r*pad,r*2*pad,r*2*pad);return true;
}
