"""Recreates the original geometry, browser mesh and textured glTF 2.0 models."""
from pathlib import Path
import math as m, json, struct
from collections import defaultdict
R=Path(__file__).resolve().parent
def box(x,y,z,dx,dy,dz,mat):
 v=[(x+i*dx/2,y+j*dy/2,z+k*dz/2) for i,j,k in [(-1,-1,-1),(1,-1,-1),(1,1,-1),(-1,1,-1),(-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)]]
 qs=[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]
 return [(mat,[v[i] for i in tri]) for a,b,c,d in qs for tri in ((a,b,c),(a,c,d))]
def cylinder(a,b,r,body,cap,n=32):
 ax=[b[i]-a[i] for i in range(3)];norm=m.sqrt(sum(x*x for x in ax));ax=[x/norm for x in ax]
 def cross(x,y):return [x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]]
 u=cross(ax,[0,1,0] if abs(ax[1])<.9 else [1,0,0]);l=m.sqrt(sum(x*x for x in u));u=[x/l for x in u];v=cross(ax,u)
 def p(o,i):return [o[j]+r*(u[j]*m.cos(i*2*m.pi/n)+v[j]*m.sin(i*2*m.pi/n)) for j in range(3)]
 out=[]
 for i in range(n):
  A,B,C,D=p(a,i),p(a,i+1),p(b,i+1),p(b,i)
  out.extend([(body,[A,B,C]),(body,[A,C,D]),(cap,[a,B,A]),(cap,[b,D,C])])
 return out
sat=cylinder([0,0,-1.16],[0,0,1.16],.48,0,1,48)
sat+=cylinder([-3.03,0,0],[3.03,0,0],.065,1,0,20)
for s in [-1,1]:
 for k,x in enumerate([1.13,2.38]):
  sat+=box(s*x,-.018,0,.94,.045,2.35,1)
  for j in range(6):
   z=(j-2.5)*.381
   sat+=box(s*x,.011,z,.90,.048,.360,2+j%2)
   sat+=box(s*x,.039,z,.022,.009,.358,4)
  sat+=box(s*x,-.052,0,.081,.038,2.34,0)
sat+=cylinder([0,0,1.159],[0,0,1.198],.42,1,5,32)
sat+=cylinder([0,0,-1.16],[0,0,-1.24],.27,0,1,28)
sat_colors=[(.065,.085,.12),(.45,.52,.62),(.042,.23,.47),(.07,.31,.60),(.22,.47,.70),(.26,.30,.34)]
sun_colors=[(1,1,1),(1,.34,.03),(1,.56,.05)]
sun=[]
# z is the reference-facing hemisphere. Texture coordinates preserve the circular portrait without a baked background.
def sphere(th,az):return [m.sin(th)*m.cos(az),m.sin(th)*m.sin(az),m.cos(th)]
for y in range(48):
 t0=m.pi*y/48;t1=m.pi*(y+1)/48
 for x in range(96):
  a0=2*m.pi*x/96;a1=2*m.pi*(x+1)/96
  A,B,C,D=sphere(t0,a0),sphere(t1,a0),sphere(t1,a1),sphere(t0,a1)
  mat=0 if y<24 else 1
  if y<47:sun.append((mat,[A,B,C]))
  if y>0:sun.append((mat,[A,C,D]))
# Emissive modelled prominence arches outside the sphere, not part of the photograph.
for angle,spread,height,depth in [(0.96,.28,.27,.12),(.04,.22,.11,.08),(2.62,.31,.14,-.07),(-.58,.22,.16,.13),(-2.44,.19,.085,.12)]:
 rings=[]
 for i in range(31):
  t=i/30;b=angle+(t-.5)*spread*2;r=.978+height*m.sin(t*m.pi)**1.25
  x,y,z=r*m.cos(b),r*m.sin(b),depth+m.sin(m.pi*t)*.1
  tr=.006+.015*m.sin(t*m.pi)
  rings.append([(x+m.cos(b)*tr*m.cos(j*m.pi/4),y+m.sin(b)*tr*m.cos(j*m.pi/4),z+tr*m.sin(j*m.pi/4))for j in range(8)])
 for i in range(30):
  for j in range(8):
   a,b=rings[i][j],rings[i][(j+1)%8];c,d=rings[i+1][(j+1)%8],rings[i+1][j]
   sun.extend([(2,[a,b,c]),(2,[a,c,d])])
def glb(name,tri,colors,tex=False,smooth=False):
 data=bytearray();views=[];access=[];prim=[]
 def add(blob,target=None):
  while len(data)%4:data.append(0)
  v={'buffer':0,'byteOffset':len(data),'byteLength':len(blob)}
  if target:v['target']=target
  views.append(v);data.extend(blob);return len(views)-1
 def acc(rows,typ):
  flat=[float(x) for r in rows for x in r];view=add(struct.pack('<'+'f'*len(flat),*flat),34962)
  a={'bufferView':view,'componentType':5126,'count':len(rows),'type':typ}
  if typ=='VEC3':
   a['min']=[min(r[i] for r in rows) for i in range(3)]
   a['max']=[max(r[i] for r in rows) for i in range(3)]
  access.append(a);return len(access)-1
 mats=[]
 for i,c in enumerate(colors):
  q={'baseColorFactor':[*c,1],'metallicFactor':0 if tex else (.65 if i in (0,1,5) else .16),'roughnessFactor':.45 if tex else .47}
  mm={'name':f'Material {i+1}','pbrMetallicRoughness':q,'doubleSided':True}
  if tex:
   if not i:q['baseColorTexture']={'index':0};mm['emissiveTexture']={'index':0}
   mm['emissiveFactor']=[.55,.55,.55] if not i else [1,.32,.022] if i==2 else [1,.17,.018]
  mats.append(mm)
 for k in sorted({i for i,f in tri}):
  pos=[];nor=[];uv=[]
  for mat,p in tri:
   if mat!=k:continue
   a,b,c=p;u=[b[i]-a[i] for i in range(3)];v=[c[i]-a[i] for i in range(3)]
   n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];d=m.sqrt(sum(x*x for x in n)) or 1
   for x,y,z in p:
    pos.append((x,y,z));nor.append((x,y,z) if smooth and k<2 else [f/d for f in n]);uv.append((.508+.323*x,.487-.423*y))
  q={'POSITION':acc(pos,'VEC3'),'NORMAL':acc(nor,'VEC3')}
  if tex and k==0:q['TEXCOORD_0']=acc(uv,'VEC2')
  prim.append({'attributes':q,'material':k,'mode':4})
 g={'asset':{'version':'2.0','generator':'Sternhimmel mesh tools'},'scene':0,'scenes':[{'nodes':[0]}],'nodes':[{'mesh':0,'name':name}],'meshes':[{'primitives':prim}],'materials':mats,'accessors':access,'bufferViews':views}
 if tex:
  g['images']=[{'bufferView':add((R/'sonne-vorlage.jpg').read_bytes()),'mimeType':'image/jpeg'}];g['textures']=[{'source':0,'sampler':0}];g['samplers']=[{'wrapS':33071,'wrapT':33071}]
 while len(data)%4:data.append(0)
 g['buffers']=[{'byteLength':len(data)}]
 jj=json.dumps(g,separators=(',',':')).encode();jj+=b' '*(-len(jj)%4)
 blob=struct.pack('<4sII',b'glTF',2,12+8+len(jj)+8+len(data))+struct.pack('<I4s',len(jj),b'JSON')+jj+struct.pack('<I4s',len(data),b'BIN\0')+data
 (R/(name+'.glb')).write_bytes(blob)
glb('satellit',sat,sat_colors)
glb('sonne',sun,sun_colors,True,True)
tris=[[i,[[round(u,5) for u in p]for p in f]]for i,f in sat]
(R/'satellit-geometrie.js').write_text('const SKY_SAT_MESH='+json.dumps({'t':tris,'c':sat_colors},separators=(',',':'))+';\n',encoding='utf-8')
print(len(sat),'satellite triangles;',len(sun),'solar triangles')
