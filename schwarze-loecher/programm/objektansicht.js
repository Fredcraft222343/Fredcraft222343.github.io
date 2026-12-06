/* ---------- Schwarzes Loch in 3D: Lichtwege der Schwarzschild-Metrik (three.js) ---------- */
const BH3LIB=()=>{
const QUALITY = { low: 90, medium: 140, high: 210 };

const VERT = /* glsl */ `
varying vec3 vLocal;
void main() {
  vLocal = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const FRAG = /* glsl */ `
uniform samplerCube uEnv;
uniform vec3  uCam;       // Kamera im System des Lochs, Einheit Rs
uniform mat3  uToWorld;   // Drehung Loch -> Welt
uniform float uR;         // Radius der Linsenkugel in Rs
uniform float uTime;
uniform float uDisk;
uniform float uDoppler;
uniform float uIn;
uniform float uOut;
uniform float uTemp;
uniform float uBright;
uniform float uSpeed;
uniform float uGlow;
uniform float uToLinear;
varying vec3 vLocal;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

// Wertrauschen, im Winkel periodisch (per Zellen pro Umlauf)
float pnoise(vec2 p, float per) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float x0 = mod(i.x, per);
  float x1 = mod(i.x + 1.0, per);
  return mix(mix(hash12(vec2(x0, i.y)),       hash12(vec2(x1, i.y)),       u.x),
             mix(hash12(vec2(x0, i.y + 1.0)), hash12(vec2(x1, i.y + 1.0)), u.x), u.y);
}

float fbm(vec2 p, float per) {
  float s = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    s += a * pnoise(p, per);
    p *= 2.0;
    per *= 2.0;
    a *= 0.5;
  }
  return s * 1.0667;
}

// Farbe eines Schwarzen Strahlers (Näherung nach T. Helland), sRGB 0..1
vec3 blackbody(float T) {
  float t = clamp(T, 1000.0, 40000.0) / 100.0;
  vec3 c = vec3(1.0);
  if (t <= 66.0) {
    c.g = 0.3900816 * log(t) - 0.6318414;
    c.b = t <= 19.0 ? 0.0 : 0.5432068 * log(t - 10.0) - 1.1962541;
  } else {
    c.r = 1.2929362 * pow(t - 60.0, -0.1332048);
    c.g = 1.1298909 * pow(t - 60.0, -0.0755148);
  }
  return clamp(c, 0.0, 1.0);
}

vec3 toWork(vec3 c) { return mix(c, pow(c, vec3(2.2)), uToLinear); }

// Dünne Scheibe am Durchstoßpunkt p, Strahlrichtung d -> Farbe (vormultipliziert), Deckkraft
vec4 disk(vec3 p, vec3 d) {
  float r = length(p.xz);
  if (r < uIn || r > uOut) return vec4(0.0);
  float x = r / uIn;
  // Temperaturprofil nach Shakura–Sunyaev, Maximum auf 1 normiert
  float prof = pow(x, -0.75) * pow(max(1.0 - inversesqrt(x), 0.0), 0.25) * 2.0496;
  // Bahngeschwindigkeit für einen statischen Beobachter: v = sqrt(M / (r - 2M)), M = 0.5
  float beta = min(sqrt(0.5 / max(r - 1.0, 0.05)), 0.98);
  vec3 vdir = vec3(p.z, 0.0, -p.x) / r;
  float gam = inversesqrt(1.0 - beta * beta);
  float dop = 1.0 / (gam * (1.0 + beta * dot(vdir, d)));
  float g = mix(1.0, dop * sqrt(max(1.0 - 1.0 / r, 0.0)), uDoppler);
  float T = uTemp * prof * g;
  float I = pow(prof * g, 4.0);
  // Gasstruktur, läuft mit der Kepler-Winkelgeschwindigkeit um
  float omega = 0.70710678 * pow(r, -1.5);
  float ang = atan(p.z, p.x) + omega * uTime * uSpeed * 3.0;
  float lr = log(r);
  float n1 = fbm(vec2(ang * 1.9098593, lr * 6.0), 12.0);
  float n2 = fbm(vec2(ang * 3.8197186 + 5.0, lr * 16.0), 24.0);
  float dens = (0.4 + 0.8 * n1) * (0.82 + 0.36 * n2);
  float edge = smoothstep(uIn, uIn * 1.06, r) * (1.0 - smoothstep(uOut * 0.6, uOut, r));
  vec3 c = blackbody(T) * I * dens * uBright * 2.2;
  // Tonemapping: Farbton bleibt erhalten, nur die hellsten Stellen bleichen leicht aus
  float lum = max(max(c.r, c.g), c.b);
  c = mix(c * (1.0 - exp(-lum)) / max(lum, 1e-4), 1.0 - exp(-c), 0.3);
  c = toWork(c);
  float a = clamp(edge * (0.5 + 0.6 * n1), 0.0, 1.0);
  return vec4(c * a, a);
}

void main() {
  vec3 ro = uCam;
  vec3 rd = normalize(vLocal * uR - ro);
  vec3 pos = ro;
  float c0 = dot(ro, ro) - uR * uR;
  if (c0 > 0.0) {                       // Kamera außerhalb: am Kugelrand beginnen
    float b0 = dot(ro, rd);
    pos = ro + rd * max(-b0 - sqrt(max(b0 * b0 - c0, 0.0)), 0.0);
  }
  vec3 vel = rd;
  vec3 lm = cross(pos, vel);
  float h2 = dot(lm, lm);               // Drehimpuls² (erhalten)
  float r2 = dot(pos, pos);
  vec3 acc = -1.5 * h2 * pos / (r2 * r2 * sqrt(r2));
  vec3 glowCol = toWork(blackbody(uTemp * 1.1)) * (uGlow * 0.05 * uDisk);
  vec3 col = vec3(0.0);
  float alpha = 0.0;
  float escaped = 0.0;

  for (int i = 0; i < MAX_STEPS; i++) {
    float r = sqrt(dot(pos, pos));
    if (r < 1.0) break;                                          // Ereignishorizont
    if (r > uR && dot(pos, vel) > 0.0) { escaped = 1.0; break; } // verlässt die Linsenkugel
    float dt = max(min(0.12 * r, 0.035 * r * r), 0.02);
    // Velocity-Verlet für x'' = -3/2 · h² · x / r^5  (Schwarzschild, Rs = 1)
    vec3 np = pos + vel * dt + 0.5 * acc * dt * dt;
    float nr2 = dot(np, np);
    vec3 nacc = -1.5 * h2 * np / (nr2 * nr2 * sqrt(nr2));
    vec3 nvel = vel + 0.5 * (acc + nacc) * dt;
    if (uDisk > 0.5) {
      if (pos.y * np.y < 0.0) {                                  // Scheibenebene gekreuzt
        float t = pos.y / (pos.y - np.y);
        vec4 dc = disk(mix(pos, np, t), normalize(mix(vel, nvel, t)));
        col += (1.0 - alpha) * dc.rgb;
        alpha += (1.0 - alpha) * dc.a;
        if (alpha > 0.985) break;
      }
      float rc = length(pos.xz);
      float e = exp(-pos.y * pos.y * 2.5 - max(rc - uIn, 0.0) * 0.3) * smoothstep(uIn * 0.75, uIn, rc);
      col += (1.0 - alpha) * glowCol * e * dt;
    }
    pos = np;
    vel = nvel;
    acc = nacc;
  }

  vec3 envColor = textureCube(uEnv, normalize(uToWorld * vel)).rgb;
  // With no luminous disk, lift the surrounding background slightly so the shadow is distinguishable.
  vec3 bg = max(envColor, vec3(0.018, 0.025, 0.044) * (1.0 - uDisk)) * escaped;
  gl_FragColor = vec4(col + (1.0 - alpha) * bg, 1.0);
  gl_FragColor = linearToOutputTexel(gl_FragColor);
}`;

let env = null;           // geteilte Cubemap aller Löcher
const holes = new Set();  // alle Instanzen

function isSRGBOutput(THREE, renderer) {
  if ('outputColorSpace' in renderer) return renderer.outputColorSpace === (THREE.SRGBColorSpace || 'srgb');
  return renderer.outputEncoding === (THREE.sRGBEncoding !== undefined ? THREE.sRGBEncoding : 3001);
}

function ensureEnv(THREE, size) {
  if (env && env.THREE === THREE && env.size >= size) return env;
  if (env) env.rt.dispose();
  const rt = new THREE.WebGLCubeRenderTarget(size, {
    generateMipmaps: false,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
  });
  const cam = new THREE.CubeCamera(0.1, 1e5, rt);
  env = { THREE, size, rt, cam, pos: new THREE.Vector3(), dirty: true, time: -1 };
  holes.forEach((h) => { h.uniforms.uEnv.value = rt.texture; });
  return env;
}

function renderEnv(renderer, scene, camera, camPos, now) {
  const e = env;
  e.cam.children.forEach((c) => {
    if (c.near !== camera.near || c.far !== camera.far) {
      c.near = camera.near;
      c.far = camera.far;
      c.updateProjectionMatrix();
    }
  });
  e.cam.position.copy(camPos);
  e.cam.updateMatrixWorld(true);

  const hidden = [];
  const before = new Set();
  const after = new Set();
  holes.forEach((h) => {
    if (h.object.visible) { h.object.visible = false; hidden.push(h); }
    if (h.options.onBeforeEnvRender) before.add(h.options.onBeforeEnvRender);
    if (h.options.onAfterEnvRender) after.add(h.options.onAfterEnvRender);
  });
  before.forEach((fn) => fn(e.size));
  const autoClear = renderer.autoClear;
  try { renderer.autoClear = true; e.cam.update(renderer, scene); }
  finally {
    renderer.autoClear = autoClear;
    hidden.forEach((h) => { h.object.visible = true; });
    after.forEach((fn) => fn());
  }

  e.pos.copy(camPos);
  e.dirty = false;
  e.time = now;
}

function createBlackHole(THREE, options = {}) {
  const coarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
  const steps = (q) => QUALITY[q] || (coarse ? QUALITY.medium : QUALITY.high);

  const o = {
    position: new THREE.Vector3(),
    size: 1,
    influence: 28,
    tilt: 0.3,
    heading: 0,
    disk: true,
    doppler: true,
    temperature: 3600,
    brightness: 1,
    diskInner: 3,
    diskOuter: 14,
    speed: 1,
    glow: 0.4,
    quality: 'auto',
    envSize: 1024,
    onBeforeEnvRender: null,
    onAfterEnvRender: null,
  };

  const uniforms = {
    uEnv: { value: env ? env.rt.texture : null },
    uCam: { value: new THREE.Vector3() },
    uToWorld: { value: new THREE.Matrix3() },
    uR: { value: o.influence },
    uTime: { value: 0 },
    uDisk: { value: 1 },
    uDoppler: { value: 1 },
    uIn: { value: 3 },
    uOut: { value: 14 },
    uTemp: { value: 3600 },
    uBright: { value: 1 },
    uSpeed: { value: 1 },
    uGlow: { value: 0.4 },
    uToLinear: { value: 0 },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: VERT,
    fragmentShader: FRAG,
    defines: { MAX_STEPS: steps(options.quality || o.quality) },
    side: THREE.BackSide,
  });
  material.toneMapped = false;

  const object = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 32), material);
  object.name = 'SchwarzesLoch';

  const rec = { object, uniforms, options: o };
  holes.add(rec);

  const v = new THREE.Vector3();
  const camPos = new THREE.Vector3();
  const q = new THREE.Quaternion();
  const m4 = new THREE.Matrix4();
  const buf = new THREE.Vector2();
  const frustum = new THREE.Frustum();
  const sphere = new THREE.Sphere();

  function set(p = {}) {
    Object.assign(o, p);
    if (p.position) object.position.copy(p.position);
    if ('size' in p || 'influence' in p) object.scale.setScalar(o.size * o.influence);
    if ('tilt' in p || 'heading' in p) object.rotation.set(o.tilt, o.heading, 0, 'YXZ');
    if ('quality' in p) {
      material.defines.MAX_STEPS = steps(o.quality);
      material.needsUpdate = true;
    }
    uniforms.uR.value = o.influence;
    uniforms.uDisk.value = o.disk ? 1 : 0;
    uniforms.uDoppler.value = o.doppler ? 1 : 0;
    uniforms.uIn.value = o.diskInner;
    uniforms.uOut.value = o.diskOuter;
    uniforms.uTemp.value = o.temperature;
    uniforms.uBright.value = o.brightness;
    uniforms.uSpeed.value = o.speed;
    uniforms.uGlow.value = o.glow;
    object.userData.blackHole = api;
    return api;
  }

  // Einmal pro Frame vor renderer.render() aufrufen.
  function update(renderer, scene, camera, time) {
    const now = typeof performance !== 'undefined' ? performance.now() / 1000 : 0;
    uniforms.uTime.value = (time === undefined ? now : time) % 3600;
    uniforms.uToLinear.value = isSRGBOutput(THREE, renderer) ? 1 : 0;

    object.updateWorldMatrix(true, false);
    camera.updateMatrixWorld();
    camPos.setFromMatrixPosition(camera.matrixWorld);

    m4.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    frustum.setFromProjectionMatrix(m4);
    sphere.center.setFromMatrixPosition(object.matrixWorld);
    sphere.radius = o.size * o.influence;

    if (object.visible && frustum.intersectsSphere(sphere)) {
      ensureEnv(THREE, o.envSize);
      const moved = env.pos.distanceToSquared(camPos) > 1e-12;
      // Kleine Löcher am Bildrand: Cubemap seltener aktualisieren
      let throttle = 0;
      const dist = sphere.center.distanceTo(camPos);
      if (camera.isPerspectiveCamera && dist > sphere.radius) {
        renderer.getDrawingBufferSize(buf);
        const pxR = (sphere.radius / dist) * (buf.y * 0.5) / Math.tan(camera.fov * Math.PI / 360);
        if (pxR < 48) throttle = 0.08;
      }
      if (env.dirty || (moved && now - env.time >= throttle)) renderEnv(renderer, scene, camera, camPos, now);
    }

    v.copy(camPos);
    object.worldToLocal(v);
    uniforms.uCam.value.copy(v).multiplyScalar(o.influence);
    object.getWorldQuaternion(q);
    m4.makeRotationFromQuaternion(q);
    uniforms.uToWorld.value.setFromMatrix4(m4);
  }

  function invalidateEnvironment() {
    if (env) env.dirty = true;
  }

  function dispose() {
    holes.delete(rec);
    if (object.parent) object.parent.remove(object);
    object.geometry.dispose();
    material.dispose();
    if (!holes.size && env) {
      env.rt.dispose();
      env = null;
    }
  }

  const api = {
    object,
    update,
    set,
    invalidateEnvironment,
    dispose,
    uniforms,
    get options() { return o; },
  };

  set(Object.assign({}, o, options));
  return api;
}
return createBlackHole};

const BH3={st:0,dop:true,disk:true,full:false,o:null,px:matchMedia("(pointer: coarse)").matches?384:512,src:"./schwarze-loecher/design/vendor/three-r128.min.js",wait:[],rendering:false};
function bhParams(o){const n=o.name||"";
if(/^Gaia/.test(n))return{disk:false,temperature:3600,brightness:1,glow:0,speed:1,state:"Ruhend: Es frisst gerade kein Gas, darum gibt es keine leuchtende Scheibe. Sichtbar ist nur, wie es das Licht der Sterne dahinter verbiegt."};
if(n=="Sagittarius A*")return{disk:true,temperature:4300,brightness:.75,glow:.5,speed:.6,state:"Frisst nur wenig Gas; seine Scheibe ist schwach und hier zur Anschauung hervorgehoben."};
if(n=="A0620-00")return{disk:true,temperature:3000,brightness:.6,glow:.3,speed:1,state:"Ruhige Phase: Die Scheibe aus Gas des Begleitsterns ist nur schwach."};
if(o.mass>1e5)return{disk:true,temperature:4800,brightness:1,glow:.5,speed:.6,state:"Gas umkreist das Loch in einer heißen Scheibe, bevor es hineinstürzt."};
return{disk:true,temperature:3400,brightness:1,glow:.4,speed:1,state:"Es zieht Gas von seinem Begleitstern ab – daraus besteht die leuchtende Scheibe."}}
// Schematische Ansicht: Schatten, nach vorne und hinten getrennte Scheibe und angedeutete Lichtablenkung.
// Dieselbe Darstellung wird in der Karte und in der drehbaren Nahansicht verwendet.
function bhOverviewRadius(w,h){return Math.max(22,Math.min(34,Math.min(w,h)*.068))}
function drawBHVisual(g,o,R,pitch,roll,t,disk=true,doppler=true){
 const p=bhParams(o),lit=disk&&p.disk;
 const flat=Math.max(.07,Math.min(.96,Math.abs(Math.sin(pitch))));
 const clip=(v,a,b)=>Math.max(a,Math.min(b,v));
 const strength=clip(.43+.38*p.brightness,.48,.96);
 const oval=(x,y,a,b,start=0,end=Math.PI*2)=>{g.beginPath();g.ellipse(x,y,a,b,0,start,end)};
 g.save();g.rotate(roll);
 const halo=g.createRadialGradient(0,0,R*.77,0,0,R*(lit?3.14:1.75));
 halo.addColorStop(0,lit?`rgba(255,111,43,${strength*.35})`:"rgba(126,169,244,.25)");
 halo.addColorStop(.35,lit?`rgba(234,67,24,${strength*.18})`:"rgba(88,135,222,.10)");
 halo.addColorStop(1,"rgba(0,0,0,0)");
 g.fillStyle=halo;oval(0,0,R*3.2,R*3.2);g.fill();
 const diskArc=(front)=>{
  for(let i=12;i>=0;i--){
   const q=i/12,a=R*(1.14+q*1.50),b=a*flat*.84;
   const shade=(1-q)*.74+.08,alpha=shade*strength*(front?1:.73);
   const shift=doppler?.68:1,grad=g.createLinearGradient(-a,0,a,0);
   grad.addColorStop(0,`rgba(255,190,103,${alpha})`);
   grad.addColorStop(.22,`rgba(255,${Math.round(214-q*125)},${Math.round(142-q*109)},${alpha*.86})`);
   grad.addColorStop(.68,`rgba(255,112,43,${alpha*shift*.83})`);
   grad.addColorStop(1,`rgba(255,170,82,${alpha*shift})`);
   g.strokeStyle=grad;g.lineWidth=Math.max(.7,R*(.085+q*.07));
   oval(0,0,a,b,front?0:Math.PI,front?Math.PI:Math.PI*2);g.stroke();
  }
 };
 if(lit){
  diskArc(false);
  const lens=g.createLinearGradient(-R*1.58,0,R*1.58,0);
  lens.addColorStop(0,`rgba(255,106,38,${strength*.22})`);
  lens.addColorStop(.33,`rgba(255,185,99,${strength*.88})`);
  lens.addColorStop(.58,`rgba(255,230,174,${strength})`);
  lens.addColorStop(1,`rgba(245,91,36,${strength*.32})`);
  for(let i=0;i<5;i++){
   const k=i/4;g.strokeStyle=lens;g.globalAlpha*=.78;g.lineWidth=Math.max(.8,R*(.048+k*.05));
   oval(0,-R*(.04+k*.06),R*(1.08+k*.39),R*(1.04+k*.36)*(1-flat*.32),Math.PI*1.03,Math.PI*1.97);g.stroke();
   g.globalAlpha/=.78;
  }
 }
 g.fillStyle="#020309";oval(0,0,R,R);g.fill();
 g.strokeStyle=lit?`rgba(255,189,113,${strength*.42})`:"rgba(173,205,255,.82)";
 g.lineWidth=Math.max(.9,R*.028);oval(0,0,R*1.013,R*1.013);g.stroke();
 if(lit){
  diskArc(true);
  if(R>=16){
   for(let i=0;i<34;i++){
    const a=(t*(.33+i%5*.08)*p.speed+i*2.39996)%Math.PI;
    const r=R*(1.23+(i%13)*.092),x=Math.cos(a)*r,y=Math.sin(a)*r*flat*.84;
    g.fillStyle=`rgba(255,222,155,${(.11+i%4*.07)*strength})`;
    oval(x,y,Math.max(.5,R*.015),Math.max(.38,R*.009));g.fill();
   }
  }
 }
 g.restore();
}
function loadJS(u){return new Promise((ok,no)=>{const s=document.createElement("script"),tm=setTimeout(()=>{s.remove();no(new Error("Zeitüberschreitung"))},6500);s.src=u;s.onload=()=>{clearTimeout(tm);ok()};s.onerror=()=>{clearTimeout(tm);s.remove();no(new Error("Bibliothek nicht verfügbar"))};document.head.appendChild(s)})}
function bh3Load(){if(BH3.st)return;BH3.st=1;
(window.THREE?Promise.resolve():loadJS(BH3.src)).then(bh3Init).catch(()=>{BH3.st=-1;bh3Done()})}
function bh3Done(){const w=BH3.wait;BH3.wait=[];w.forEach(f=>f())}
function bh3Init(){try{
const createBlackHole=BH3LIB();
const R=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:false,powerPreference:"default"});
R.setPixelRatio(1);R.setSize(BH3.px,BH3.px,false);R.domElement.style.touchAction="none";
const sc=new THREE.Scene();sc.background=new THREE.Color(0);
const cam=new THREE.PerspectiveCamera(56,1,.05,40000);cam.position.set(0,0,30);cam.lookAt(0,0,0);
const pxR={value:BH3.px*.94},minA={value:1/512};
// Milchstraße einmal prozedural in eine Textur rechnen
const rt=new THREE.WebGLRenderTarget(1024,512,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:false,wrapS:THREE.RepeatWrapping});
const eqW=(ra,de)=>{const a=ra*D,d=de*D;return new THREE.Vector3(Math.cos(d)*Math.cos(a),Math.sin(d),-Math.cos(d)*Math.sin(a))},gN=eqW(192.85948,27.12825),gX0=eqW(266.405,-28.936),gX=gX0.clone().addScaledVector(gN,-gX0.dot(gN)).normalize(),gY=new THREE.Vector3().crossVectors(gN,gX);
const bm=new THREE.ShaderMaterial({uniforms:{uN:{value:gN},uX:{value:gX},uY:{value:gY}},vertexShader:"varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.0,1.0); }",fragmentShader:`uniform vec3 uN;uniform vec3 uX;uniform vec3 uY;varying vec2 vUv;
float h13(vec3 p){p=fract(p*0.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p),u=f*f*(3.0-2.0*f);return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),u.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),u.x),u.y),mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),u.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),u.x),u.y),u.z);}
float fb(vec3 p){float s=0.0,a=0.5;for(int j=0;j<6;j++){s+=a*vn(p);p=p*2.02+vec3(3.1,1.7,5.3);a*=0.5;}return s;}
float sq(float x){return x*x;}
void main(){float ph=vUv.x*6.2831853,th=(1.0-vUv.y)*3.1415927;vec3 d=vec3(-cos(ph)*sin(th),cos(th),sin(ph)*sin(th));
float b=asin(clamp(dot(d,uN),-1.0,1.0));float l=atan(dot(d,uY),dot(d,uX));
float n1=fb(d*2.5),n2=fb(d*7.0+3.0),n3=fb(d*16.0+9.0);float w=0.10+0.07*n1;float band=exp(-sq(b/w));
float tw=0.22+0.78*exp(-sq(l/1.25));float bu=exp(-sq(l/0.30)-sq(b/0.17));
float lum=band*tw*(0.45+0.9*n2)*(0.75+0.5*n3)+bu*1.2;float ln=smoothstep(0.42,0.68,fb(d*5.0+11.0))*exp(-sq((b-0.01)/0.045));lum*=1.0-0.85*ln;
vec3 c=mix(vec3(0.66,0.76,1.0),vec3(1.0,0.82,0.62),clamp(bu*1.6+0.4*exp(-sq(l/0.9)),0.0,1.0))*lum*0.34+vec3(0.004,0.006,0.012);gl_FragColor=vec4(c,1.0);}`,depthTest:false,depthWrite:false});
const q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),bm);q.frustumCulled=false;const bs=new THREE.Scene();bs.add(q);
R.setRenderTarget(rt);R.render(bs,new THREE.OrthographicCamera(-1,1,1,-1,0,1));R.setRenderTarget(null);q.geometry.dispose();bm.dispose();
const sky=new THREE.Mesh(new THREE.SphereGeometry(9000,64,32),new THREE.MeshBasicMaterial({map:rt.texture,side:THREE.BackSide,depthWrite:false,depthTest:false}));
sky.renderOrder=-10;sky.frustumCulled=false;sky.visible=false;sc.add(sky);
// Hintergrundsterne (Punktgrößen als Winkel, damit Bild und Cubemap übereinstimmen)
const SB=BG.filter(b=>b[3]<7),N=SB.length,pos=new Float32Array(N*3),cl=new Float32Array(N*3),mg=new Float32Array(N);
SB.forEach((b,i)=>{pos.set([b[0]*8000,b[2]*8000,-b[1]*8000],i*3);mg[i]=Math.pow(Math.min(1,Math.max(0,(6.8-b[3])/8)),1.6);const c=(b[5]||"225,232,255").split(",").map(Number);cl.set([.35+c[0]/255*.65,.35+c[1]/255*.65,.35+c[2]/255*.65],i*3)});
const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(pos,3));g.setAttribute("aColor",new THREE.BufferAttribute(cl,3));g.setAttribute("aMag",new THREE.BufferAttribute(mg,1));
const stars=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:{uPx:pxR,uMin:minA},vertexShader:`attribute vec3 aColor;attribute float aMag;uniform float uPx;uniform float uMin;varying vec3 vC;varying float vA;
void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);gl_PointSize=uMin*(1.0+2.6*aMag)*uPx*2.0;vC=aColor;vA=0.3+0.7*aMag;}`,
fragmentShader:`varying vec3 vC;varying float vA;void main(){vec2 p=gl_PointCoord*2.0-1.0;float a=exp(-dot(p,p)*4.0)*vA;if(a<0.004)discard;gl_FragColor=vec4(vC,a);}`,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));
stars.frustumCulled=false;sc.add(stars);
const bh=createBlackHole(THREE,{size:1,influence:28,quality:matchMedia("(pointer: coarse)").matches?"low":"medium",envSize:512,diskOuter:13,
onBeforeEnvRender:s=>{pxR.value=s/2},onAfterEnvRender:()=>{pxR.value=BH3.fpx||BH3.px*.94}});
sc.add(bh.object);
Object.assign(BH3,{R,sc,cam,bh,sky,stars,st:2});
}catch(e){console.warn(e);BH3.st=-1}bh3Done()}
function bh3Orient(o,full){const v=o.v||[1,0,0],dir=new THREE.Vector3(v[0],v[2],-v[1]).normalize(),zL=dir.clone().negate(),up=Math.abs(zL.y)<.95?new THREE.Vector3(0,1,0):new THREE.Vector3(1,0,0),yL=up.addScaledVector(zL,-up.dot(zL)).normalize(),xL=new THREE.Vector3().crossVectors(yL,zL);
BH3.bh.object.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xL,yL,zL)).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),.16));
const a=full?10*D:0,d=full?34:30;BH3.cam.up.set(0,1,0);BH3.cam.position.copy(zL).multiplyScalar(Math.cos(a)*d).addScaledVector(yL,Math.sin(a)*d);BH3.cam.lookAt(0,0,0);BH3.bh.invalidateEnvironment()}
function bh3Set(o){const p=bhParams(o);BH3.o=o;BH3.bh.set({temperature:p.temperature,brightness:p.brightness,glow:p.glow,speed:p.speed,doppler:BH3.dop,disk:p.disk&&BH3.disk})}
// Vollbild: frei drehbar und zoombar
const b3El=document.createElement("div");b3El.id="bh3";b3El.hidden=true;
b3El.setAttribute("role","dialog");b3El.setAttribute("aria-modal","true");b3El.setAttribute("aria-labelledby","b3n");
b3El.innerHTML='<div class="b3h"><div class="kind" id="b3k"></div><h2 id="b3n"></h2><p id="b3d"></p></div><button type="button" class="x" id="b3x" aria-label="Schließen">×</button><div class="b3f"><div class="b3controls" role="group" aria-label="Kamera"><button type="button" data-cam="left" aria-label="Nach links drehen">←</button><button type="button" data-cam="up" aria-label="Blickwinkel anheben">↑</button><button type="button" data-cam="in" aria-label="Hineinzoomen">+</button><button type="button" data-cam="right" aria-label="Nach rechts drehen">→</button><button type="button" data-cam="down" aria-label="Blickwinkel absenken">↓</button><button type="button" data-cam="out" aria-label="Herauszoomen">−</button><button type="button" data-cam="reset">Kamera zurücksetzen</button></div><div class="b3copy"><p id="b3s"></p><div class="b3t"><button type="button" data-k="dop" aria-pressed="true">Doppler</button><button type="button" data-k="disk" aria-pressed="true">Scheibe</button><button type="button" id="bhRay" aria-pressed="false">3D-WebGL</button><button type="button" data-q="scheibe" aria-pressed="true">Scheibe</button><button type="button" data-q="torus" aria-pressed="true">Torus</button><button type="button" data-q="kegel" aria-pressed="true">Kegel</button><button type="button" data-q="jet" aria-pressed="true">Jet</button><button type="button" data-q="galaxie" aria-pressed="true">Galaxie</button><button type="button" id="qLens" aria-pressed="false">Linsenbild</button></div><p class="b3i" id="bhMode" role="status"></p></div></div>';
document.body.appendChild(b3El);
const bhGet=id=>document.getElementById(id);
const BF={canvas:null,raf:0},BC={yaw:0,pitch:.30,zoom:1,ptr:new Map(),pair:0,q:{},lens:false};
const bhClamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function bhReset(){BC.yaw=0;BC.pitch=.30;BC.zoom=1}
function bhMove(dx,dy){BC.yaw=(BC.yaw-dx+Math.PI*3)%(Math.PI*2)-Math.PI;BC.pitch=bhClamp(BC.pitch+dy,-1.47,1.47)}
function bhZoom(f){BC.zoom=bhClamp(BC.zoom*f,.32,3.8)}
function bhAction(k){if(k==="reset")bhReset();
else if(k==="in"||k==="out")bhZoom(k==="in"?1.24:1/1.24);
else if(k==="left")bhMove(-.20,0);else if(k==="right")bhMove(.20,0);
else if(k==="up")bhMove(0,.15);else if(k==="down")bhMove(0,-.15)}
function bhInputClear(){BC.ptr.clear();BC.pair=0}
function bhDistance(){const [a,b]=BC.ptr.values();return a&&b?Math.hypot(a[0]-b[0],a[1]-b[1]):0}
function bhInputLayer(el){
 if(el.dataset.bhInput)return;el.dataset.bhInput="1";
 el.addEventListener("pointerdown",e=>{if(e.button!==0||BC.ptr.size>=2)return;try{el.setPointerCapture(e.pointerId)}catch{}BC.ptr.set(e.pointerId,[e.clientX,e.clientY]);BC.pair=bhDistance()});
 el.addEventListener("pointermove",e=>{const a=BC.ptr.get(e.pointerId);if(!a)return;const x=e.clientX,y=e.clientY;BC.ptr.set(e.pointerId,[x,y]);
 if(BC.ptr.size===2){const n=bhDistance();if(n>10&&BC.pair>10)bhZoom(bhClamp(n/BC.pair,.8,1.25));BC.pair=n;return}
 const speed=4.2/Math.max(260,Math.min(el.clientWidth||innerWidth,el.clientHeight||innerHeight));
 bhMove(bhClamp(x-a[0],-50,50)*speed,bhClamp(y-a[1],-50,50)*speed)});
 for(const type of ["pointerup","pointercancel","lostpointercapture"])el.addEventListener(type,e=>{if(BC.ptr.delete(e.pointerId))BC.pair=bhDistance()});
 el.addEventListener("wheel",e=>{if(!e.deltaY||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;e.preventDefault();
 const sign=e.deltaMode===1?16:e.deltaMode===2?innerHeight:1;
 bhZoom(Math.exp(bhClamp(-e.deltaY*sign,-115,115)*.00165))},{passive:false});
}
addEventListener("blur",bhInputClear);
function bhSay(s){bhGet("bhMode").textContent=s}
function bhFallbackClose(){cancelAnimationFrame(BF.raf);if(BF.canvas){BF.canvas.remove();BF.canvas=null}}
function bhFallbackOpen(o){
 bhFallbackClose();const qso=o.t==="qso";
 const c=document.createElement("canvas"),g=c.getContext("2d");
 if(!g){
   const el=document.createElement("div");el.className="bh-static";
   el.innerHTML=qso?QUASAR_STATIC:'<svg viewBox="0 0 480 320" width="100%" height="100%" role="img" aria-label="Schematische Ansicht eines Schwarzen Lochs"><rect width="480" height="320" fill="#080d20"/><ellipse cx="240" cy="145" rx="116" ry="29" fill="none" stroke="#ffa167" stroke-width="9"/><circle cx="240" cy="145" r="36" fill="#02040a" stroke="#ffe0a2" stroke-width="3"/><path d="M125 146a115 28 0 0 0 230 0" fill="none" stroke="#ffab70" stroke-width="7"/></svg>';
   b3El.prepend(el);BF.canvas=el;
   bhSay("Statische Darstellung: Diese Ansicht unterstützt kein Canvas.");return;
 }
 c.className="b3fallback";if(qso)c.setAttribute("role","img");c.setAttribute("aria-label",qso?"Drehbare 3D-Darstellung eines Quasars":"Schematische, drehbare Darstellung eines Schwarzen Lochs");b3El.prepend(c);BF.canvas=c;bhInputLayer(c);
const scene=qso?quasarScene(o):null,lensCache={};
const stars=Array.from({length:260},(_,i)=>{const r=seeded(i+19);return[r(),r(),.4+r()*1.1,.15+r()*.6]});
let lastQ=-Infinity,keyQ="";
function render(now){
 if(!BH3.full||BF.canvas!==c)return;
 const w=innerWidth,h=innerHeight,dp=Math.min(devicePixelRatio||1,1.5);
 if(qso){
   const key=[w,h,dp,BC.yaw,BC.pitch,BC.zoom,JSON.stringify(BC.q),BC.lens].join(":");
   if(key===keyQ&&(REDUCED.matches||now-lastQ<32)){BF.raf=requestAnimationFrame(render);return}
   lastQ=now;keyQ=key;
 }
 if(c.width!==Math.round(w*dp)||c.height!==Math.round(h*dp)){c.width=Math.round(w*dp);c.height=Math.round(h*dp)}
 g.setTransform(dp,0,0,dp,0,0);g.fillStyle="#02040a";g.fillRect(0,0,w,h);
 for(const [x,y,r,a] of stars){g.fillStyle=`rgba(210,225,255,${a})`;g.beginPath();const sx=((x+BC.yaw*.19)%1+1)%1,sy=((y+BC.pitch*.14)%1+1)%1;g.arc(sx*w,sy*h,r,0,Math.PI*2);g.fill()}
 const t=REDUCED.matches?0:now/1000;
 if(qso&&BC.lens)drawQuasarLens(g,o,w,h,BC,lensCache);
 else if(qso)drawQuasarScene(g,scene,w,h,BC,t);
 else{g.save();g.translate(w/2,h*(h<500?.42:.43));
   drawBHVisual(g,o,Math.max(12,Math.min(w,h)*.155*BC.zoom),BC.pitch,Math.sin(BC.yaw)*.50-.18,t,BH3.disk,BH3.dop);g.restore()}
 BF.raf=requestAnimationFrame(render);
}

render(performance.now());
}
function bh3Open(o){
 if(BH3.full&&BH3.o===o)return;
 if(BH3.full)bh3Close();
 const active=document.activeElement;
 BH3.restoreFocus=active&&active!==document.body&&!active.closest("[hidden]")?active:bhGet("b3b");
 BH3.token=(BH3.token||0)+1;BH3.o=o;BH3.full=true;BH3.pending=false;
 b3El.hidden=false;BH3.disk=BH3.dop=true;bhReset();bhInputClear();
 const qso=o.t==="qso",p=qso?null:bhParams(o),jet=qso?quasarJetMode(o):null;
 bhGet("b3k").textContent=qso?jet==="blazar"?"Blazar · aktiver Galaxienkern":"Quasar · aktiver Galaxienkern":o.mass>1e5?"Supermassereiches Schwarzes Loch":"Stellares Schwarzes Loch";
 bhGet("b3k").style.color=qso?"var(--qs)":"";
 bhGet("b3n").textContent=o.name;
 bhGet("b3d").textContent=o.mass?`${qso?"Zentrales Schwarzes Loch: ":""}${fmass(o.mass)} · Ereignishorizont-Ø ${fkm(2*RS_KM*o.mass)}`:qso?"Masse des zentralen Schwarzen Lochs hier nicht hinterlegt":"Masse nicht genau bekannt";
 bhGet("b3s").textContent=qso?quasarCaption(o):p.state;
 if(qso&&o.name==="Einsteinkreuz"){
   const lens=document.createElement("a");
   lens.href="https://science.nasa.gov/asset/hubble/the-gravitational-lens-g2237-0305/";
   lens.target="_blank";lens.rel="noopener noreferrer";lens.textContent="Hubble-Aufnahme: vier Bilder desselben Quasars";
   bhGet("b3s").append(" Die Simulation zeigt den Kern selbst, nicht das vervierfachte Linsenbild. ",lens);
 }
 const ray=bhGet("bhRay");ray.setAttribute("aria-pressed","false");ray.hidden=qso;ray.disabled=qso||BH3.st===-1;
 // Quasar: Bausteine des vereinheitlichten Modells einzeln schalten; Linsenbild nur bei Gravitationslinsen
 BC.q={};BC.lens=false;
 for(const b of b3El.querySelectorAll("[data-q]")){b.hidden=!qso;b.disabled=false;b.setAttribute("aria-pressed","true")}
 {const L=bhGet("qLens");L.hidden=!(qso&&quasarLens(o));L.setAttribute("aria-pressed","false")}
 for(const b of b3El.querySelectorAll("[data-k]")){b.hidden=qso;b.disabled=qso||!p.disk;b.setAttribute("aria-pressed",String(!qso&&p.disk&&BH3[b.dataset.k]))}
 bhSay(qso?"3D-Modell, keine Aufnahme; Größen logarithmisch gestaucht, Farben und Blickwinkel illustrativ. Ziehen zum Drehen, zwei Finger oder +/− zum Zoomen.":"Schematisches Modell · Ziehen zum Drehen, zwei Finger oder +/− zum Zoomen."+(p.disk?"":" Der helle Rand markiert den Schatten, keine Gasscheibe."));
 bhFallbackOpen(o);bhGet("b3x").focus({preventScroll:true});
 if(qso)return;
 // Die 2D-Ansicht bleibt sichtbar und bedienbar, bis WebGL wirklich zeichnet.
 if(BH3.st===-1)bhSay("WebGL ist hier nicht verfügbar. Das schematische Modell bleibt aktiv.");
 else bhToggleRay();
}
function bh3Size(){const R=BH3.R;R.setPixelRatio(BH3.fdpr);R.setSize(innerWidth,innerHeight,false);BH3.cam.aspect=innerWidth/innerHeight;BH3.cam.updateProjectionMatrix();BH3.fpx=innerHeight*BH3.fdpr*.5/Math.tan(BH3.cam.fov*Math.PI/360)}
function bhApplyCamera(){
 const d=bhClamp(34/BC.zoom,8.5,120),p=BC.pitch,a=BC.yaw;
 BH3.cam.position.copy(BH3.axis).multiplyScalar(Math.cos(p)*Math.cos(a)*d)
   .addScaledVector(BH3.side,Math.cos(p)*Math.sin(a)*d).addScaledVector(BH3.up,Math.sin(p)*d);
 BH3.cam.lookAt(0,0,0);
}
function bhRender(now){
 bhApplyCamera();const s=BH3.cam.position;BH3.sky.position.copy(s);BH3.stars.position.copy(s);
 BH3.bh.update(BH3.R,BH3.sc,BH3.cam,now/1000);BH3.R.render(BH3.sc,BH3.cam);
}
function bh3Loop(now){
 if(!BH3.full||!BH3.rendering)return;
 try{bhRender(now);BH3.raf=requestAnimationFrame(bh3Loop)}catch(e){bhUse2D("3D-Darstellung abgebrochen. Schematisches Modell bleibt aktiv.",true)}
}
function bhUnplug(){
 BH3.rendering=false;BH3.pending=false;bhGet("bhRay").removeAttribute("aria-busy");cancelAnimationFrame(BH3.raf);
 if(BH3.R)BH3.R.domElement.remove();
 if(BH3.sky){BH3.sky.visible=false;BH3.sky.position.set(0,0,0);BH3.stars.position.set(0,0,0);
 BH3.cam.fov=56;BH3.cam.aspect=1;BH3.cam.updateProjectionMatrix();
 BH3.R.setPixelRatio(1);BH3.R.setSize(BH3.px,BH3.px,false);BH3.bh.invalidateEnvironment()}
}
function bhUse2D(reason,failed=false){
 const o=BH3.o;try{bhUnplug()}catch(e){}
 bhGet("bhRay").setAttribute("aria-pressed","false");
 if(failed){BH3.st=-1;bhGet("bhRay").disabled=true}
 bhInputClear();bhSay(reason);
 if(!BF.canvas&&BH3.full&&o)bhFallbackOpen(o);
}
function bhToggleRay(){
 if(BH3.rendering){bhUse2D("Schematisches Modell · Ziehen zum Drehen, zwei Finger oder +/− zum Zoomen.");return}
 if(BH3.pending||!BH3.full||BH3.o?.t==="qso")return;
 const token=BH3.token,o=BH3.o;
 BH3.pending=true;bhGet("bhRay").setAttribute("aria-busy","true");bhSay("3D wird geladen. Das schematische Modell bleibt solange bedienbar.");
 const ready=()=>{
   if(!BH3.full||BH3.token!==token)return;
   BH3.pending=false;bhGet("bhRay").removeAttribute("aria-busy");
   if(BH3.st!==2){bhUse2D("WebGL ist hier nicht verfügbar. Das schematische Modell bleibt aktiv.",true);return}
   try{
    const R=BH3.R,c=R.domElement;BH3.fdpr=Math.min(devicePixelRatio||1,matchMedia("(pointer: coarse)").matches?1.15:1.5);
    c.className="b3c";bhInputLayer(c);
    if(!c.dataset.bhLoss){c.dataset.bhLoss="1";c.addEventListener("webglcontextlost",e=>{e.preventDefault();if(BH3.full&&BH3.rendering)bhUse2D("3D-Verbindung verloren. Schematisches Modell bleibt aktiv.",true);else BH3.st=-1})}
    BH3.sky.visible=true;bh3Set(o);bh3Orient(o,true);
    const v=o.v||[1,0,0],V=THREE.Vector3;
    BH3.axis=new V(-v[0],-v[2],v[1]).normalize();BH3.up=Math.abs(BH3.axis.y)<.95?new V(0,1,0):new V(1,0,0);
    BH3.up.addScaledVector(BH3.axis,-BH3.up.dot(BH3.axis)).normalize();BH3.side=new V().crossVectors(BH3.up,BH3.axis);BH3.cam.up.copy(BH3.up);
    BH3.cam.fov=innerWidth/innerHeight<.8?62:50;bh3Size();bhRender(performance.now());
    if(R.getContext().isContextLost()||R.info.programs?.some(p=>p.diagnostics?.runnable===false))throw new Error("WebGL konnte nicht zeichnen");
    bhInputClear();bhFallbackClose();b3El.prepend(c);BH3.rendering=true;
    bhGet("bhRay").setAttribute("aria-pressed","true");bhSay("3D-WebGL · Ziehen zum Drehen, zwei Finger oder +/− zum Zoomen.");
    BH3.raf=requestAnimationFrame(bh3Loop);
   }catch(e){bhUse2D("3D ist hier nicht darstellbar. Schematisches Modell bleibt aktiv.",true)}
 };
 if(BH3.st===2||BH3.st===-1)ready();else{BH3.wait.push(ready);bh3Load()}
}
function bh3Close(){
 if(!BH3.full)return;BH3.full=false;BH3.token++;b3El.hidden=true;
 if(BH3.o?.t!=="qso")try{bhUnplug()}catch(e){BH3.st=-1}
 bhFallbackClose();bhInputClear();BH3.o=null;
 BH3.restoreFocus?.focus?.({preventScroll:true});
}
bhGet("b3x").onclick=bh3Close;bhGet("bhRay").onclick=bhToggleRay;
b3El.querySelectorAll("[data-cam]").forEach(b=>b.onclick=()=>bhAction(b.dataset.cam));
const BH_KEYS={ArrowLeft:"left",ArrowRight:"right",ArrowUp:"up",ArrowDown:"down","+":"in","=":"in","-":"out",Home:"reset","0":"reset"};
addEventListener("keydown",e=>{if(!BH3.full||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key==="Tab"){
   const buttons=[...b3El.querySelectorAll("button:not(:disabled)")],first=buttons[0],last=buttons[buttons.length-1],cur=document.activeElement;
   if(!b3El.contains(cur)||e.shiftKey&&cur===first||!e.shiftKey&&cur===last){e.preventDefault();(e.shiftKey?last:first)?.focus()}
   return;
 }
 const k=BH_KEYS[e.key];if(e.key==="Escape"){e.preventDefault();e.stopImmediatePropagation();bh3Close();return}
 if(k){e.preventDefault();e.stopImmediatePropagation();bhAction(k)}
},true);
addEventListener("resize",()=>{if(BH3.full&&BH3.rendering){try{bh3Size()}catch(e){bhUse2D("3D ist hier nicht darstellbar. Schematisches Modell bleibt aktiv.",true)}}});
b3El.querySelectorAll("[data-q]").forEach(b=>b.onclick=()=>{const k=b.dataset.q;BC.q[k]=BC.q[k]===false;b.setAttribute("aria-pressed",String(BC.q[k]))});
bhGet("qLens").onclick=()=>{BC.lens=!BC.lens;bhGet("qLens").setAttribute("aria-pressed",String(BC.lens));
 for(const b of b3El.querySelectorAll("[data-q]"))b.disabled=BC.lens;
 bhSay(BC.lens?"Linsenbild: Ziehen verschiebt den Quasar hinter der Linsengalaxie; +/− zoomt. Berechnet mit der Linsengleichung (isotherme Kugel + Scherung).":"3D-Modell, keine Aufnahme; Größen logarithmisch gestaucht, Farben und Blickwinkel illustrativ. Ziehen zum Drehen, zwei Finger oder +/− zum Zoomen.")};
b3El.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{const k=b.dataset.k;BH3[k]=!BH3[k];b.setAttribute("aria-pressed",String(BH3[k]));if(BH3.rendering&&BH3.o)bh3Set(BH3.o)});

