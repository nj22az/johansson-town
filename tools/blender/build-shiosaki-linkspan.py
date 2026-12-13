"""blender -b -t 4 -P tools/blender/build-shiosaki-linkspan.py [-- preview]
Native editable Shiosaki berth. Game x east of berth datum, y up, z inland.
"""
import bpy, math, sys, json, struct, base64, re
from mathutils import Vector
from pathlib import Path
root=Path(__file__).resolve().parents[2]
src=root/'src/world'
out=root/'art/shiosaki-linkspan'
out.mkdir(parents=True,exist_ok=True)
plan=(src/'shiosaki-linkspan-plan.js').read_text()
def read(k):return float(re.search(r'\b'+k+r':([-0-9.]+)',plan)[1])
lip,crown,toe,end,h,W,R=[read(k) for k in ('lip','crown','toe','deckEnd','level','width','roadWidth')]
def level(z):return h*max(0,min(1,(toe-z)/(toe-crown)))
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
mats={}
def mat(c):
 if c not in mats:
  m=mats[c]=bpy.data.materials.new('Marine finish '+c)
  m.diffuse_color=[(int(c[i:i+2],16)/255)**2.2 for i in [0,2,4]]+[1]
  m.roughness=.82
 return mats[c]
con,cap,wet,sea,shade,rail,steel,iron,gold,white,rubber='aca99d','c2bfaf','525e58','2c6669','29474d','d9ded0','839d9c','364547','ecad3e','f4e3b9','252e32'
def mesh(name,c,vs,fs):
 m=bpy.data.meshes.new(name)
 m.from_pydata([(x,-z,y) for x,y,z in vs],[],fs)
 m.update()
 o=bpy.data.objects.new(name,m);sc.collection.objects.link(o)
 m.materials.append(mat(c))
 return o
def loft(name,c,rings):
 n=len(rings[0]);i=(len(rings)-1)*n
 f=[tuple(reversed(range(n))),tuple(range(i,i+n))]
 for k in range(len(rings)-1):
  for j in range(n):
   a=k*n+j;b=k*n+(j+1)%n;f.append((a,b,b+n,a+n))
 return mesh(name,c,sum(rings,[]),f)
# rings ordered counterclockwise in Blender XY
def cut(x,z,y,w,d,b):
 a=w/2;r=d/2
 return [(x+u,y,z+v) for u,v in [(a-b,r),(a,r-b),(a,-r+b),(a-b,-r),(-a+b,-r),(-a,-r+b),(-a,r-b),(-a+b,r)]]
def block(name,c,x,z,y,w,d,t,b=.025):
 loft(name,c,[cut(x,z,j,w,d,b) for j in [y,y+t]])
def rod(name,c,a,b,r,t=None,n=10):
 u,v=Vector(a),Vector(b)
 ab=(v-u).normalized();p=ab.orthogonal().normalized();q=ab.cross(p)
 loft(name,c,[[tuple(ctr+rad*(p*math.cos(j*math.tau/n)+q*math.sin(j*math.tau/n))) for j in range(n)] for ctr,rad in [(u,r),(v,t or r)]])
def pole(name,c,x,z,y,Y,r,t=None,n=12):rod(name,c,(x,y,z),(x,Y,z),r,t,n)
def panel(name,c,x1,x2,a,b,dy=0,s=0):
 mesh(name,c,[(x1,level(a)+dy,a),(x1+s,level(b)+dy,b),(x2+s,level(b)+dy,b),(x2,level(a)+dy,a)],[(0,1,2,3)])
def edge(name,c,x,X,a,b,base,top):
 loft(name,c,[[(x,level(a)+dy,a),(x,level(b)+dy,b),(X,level(b)+dy,b),(X,level(a)+dy,a)] for dy in (base,top)])
def pile(x,z,top,r):
 pole('Submerged pile',wet,x,z,-2.85,min(-.075,top-.24),r,r*.96)
 if top-.24>-.075:pole('Splash zone', '75817b',x,z,-.075,top-.24,r*.96,r*.95)
 pole('Moulded capital',con,x,z,top-.24,top,r*.95,r*1.48)
for z in [lip+.88,crown-.65,-9.6,toe-.65]:
 span=2.95 if z<crown else 2.03
 y=level(z)-(.51 if z<crown else .56)
 for s in [-1,1]:pile(s*span,z,y,.39)
 loft('Hammerhead pile cap',con,[cut(0,z,y-.215,span*2+.69,.72,.10),cut(0,z,y+.02,span*2+1.39,.81,.065),cut(0,z,y+.215,span*2+1.39,.81,.065)])
# Keep markings integral to the wearing surface, not coplanar decals.
block('Landing apron',con,0,(lip+crown)/2,h-.405,W,crown-lip,.356,.075)
block('Landing nosing',shade,0,(lip+crown)/2,h-.049,W,crown-lip,.049,.075)
def road(a,b,w):
 stops=[-w/2,-2.38,-2.29,-1.69,-1.13,-.39,.39,1.13,1.69,2.29,2.38,w/2]
 for j,(x,X) in enumerate(zip(stops,stops[1:])):
  panel('Inlaid edge line' if j in (1,9) else 'Trowel and tyre grain',[cap,white,'99988e','929086','9e9d92','a3a296','9e9d92','929086','99988e',white,cap][j],x,X,a,b)
# Remove top face: tiled wearing course owns it. Trim flat ends to plan.
o=list(sc.objects)[-1];o.data.clear_geometry()
vs=[(x,-z,y) for y in [h-.049,h] for x,z in [(-W/2,lip),(-W/2,crown),(W/2,crown),(W/2,lip)]]
o.data.from_pydata(vs,[],[(3,2,1,0)]+[(i,(i+1)%4,(i+1)%4+4,i+4) for i in range(4)]);o.data.update()
a=lip+.14;b=a+.26
panel('Apron steel edge',iron,-W/2,W/2,lip,a)
panel('Margin',cap,-W/2,-2.84,a,b);panel('Margin',cap,2.84,W/2,a,b)
for s in [-1,1]:
 for i in range(10):
  x,X=sorted([s*i*.266,s*(i+1)*.266])
  panel('Flush warning chevron',gold if i%2 else iron,x,X,a,b,0,s*.18)
mesh('Nose',iron,[(0,h,a),(-.18,h,b),(.18,h,b)],[(0,1,2)])
for s in [-1,1]:
 mesh('End fill',iron,[(s*2.66,h,a),(s*2.84,h,a),(s*2.84,h,b)],[(0,2,1) if s>0 else (0,1,2)])
road(b,crown-.07,W)
panel('Movement joint',iron,-W/2,W/2,crown-.07,crown)
edge('Link slab',con,-R/2,R/2,crown,toe,-.224,-.048)
edge('Surface course',iron,-R/2,R/2,crown,toe,-.048,0)
o=list(sc.objects)[-1]
import bmesh
bm=bmesh.new();bm.from_mesh(o.data);bm.faces.ensure_lookup_table();bm.faces.remove(bm.faces[1]);bm.to_mesh(o.data);bm.free()
road(crown,toe-.055,R);panel('Toe seal',iron,-R/2,R/2,toe-.055,toe)
road(toe,end,R)
for x in [-2.4,-.78,.78,2.4]:
 edge('Web',sea,x-.056,x+.056,crown+.04,toe,-.40,-.224)
 edge('Lower flange',shade,x-.124,x+.124,crown+.04,toe,-.439,-.40)
for s in [-1,1]:
 x=4.07*s
 block('Apron kerb',shade,x,(lip+crown)/2,h,.36,crown-lip-.09,.24,.055)
 for j in [.18,1.51,2.84]:
  z=lip+j
  pole('Shoe',steel,x,z,h+.24,h+.30,.101)
  pole('Apron stanchion',sea,x,z,h+.30,h+1.12,.052)
 for y in [.65,1.12]:rod('Apron pipe rail',rail,(x,h+y,lip+.12),(x,h+y,lip+2.90),.037)
 x=s*2.7
 edge('Tyre check',sea,x-.11,x+.11,crown+.12,toe-.21,0,.13)
 for z in [-14.45,-11.8,-9.2,-6.6,-4.01]:
  y=level(z)
  pole('Anchored post socket',shade,x,z,y+.13,y+.22,.084)
  pole('Stanchion',steel,x,z,y+.22,y+.74,.045)
  pole('Upper post',steel,x,z,y+.82,y+.96,.045)
  pole('Reflector',gold,x,z,y+.74,y+.82,.048)
 for y in [.52,.96]:
  a,b=crown+.22,toe-.79
  rod('Galvanised pipe',rail,(x,level(a)+y,a),(x,level(b)+y,b),.039)
 x=s*3.59;z=lip-1.10
 pile(x,z,.747,.407)
 loft('Dolphin capital',cap,[cut(x,z,.59,.79,1.10,.14),cut(x,z,.88,1,1.45,.125),cut(x,z,h-.05,1,1.45,.125),cut(x,z,h,.93,1.38,.091)])
 # D-section rubber compression face and sacrificial front rubbing plate.
 for k in [-.215,.215]:
  pole('Buffer outer',rubber,x+k,z-.722,.012,.98,.168,n=14)
  pole('Fixing washer',steel,x+k,z-.722,.98,1.005,.074)
 block('Fender shield',iron,x,z-.91,-.017,.79,.087,1.037,.028)
 for k in [-.31,.31]:
  for y in [.125,.892]:rod('Stud',steel,(x+k,y,z-.946),(x+k,y,z-.978),.034,n=6)
 # Twin bitts flank a central pivot hook. Eye lands at x,h+.32,z.
 block('Chock sole plate',shade,x,z,h,.82,.62,.066,.059)
 for k in [-.273,.273]:
  u=x+k
  pole('Bitt heel',iron,u,z+.05,h+.066,h+.125,.124,.091)
  pole('Bitt',sea,u,z+.05,h+.125,h+.377,.091,.101)
  pole('Bitt lip',gold,u,z+.05,h+.377,h+.425,.136,.127)
  for v in [-.236,.237]:pole('Anchor nut',steel,u,z+v,h+.066,h+.096,.033,n=6)
 for k in [-.089,.089]:block('Clevis',steel,x+k,z+.02,h+.066,.046,.262,.218,.019)
 rod('Hook axle',iron,(x-.139,h+.216,z+.045),(x+.139,h+.216,z+.045),.054)
 profile=[(-.104,.40),(-.136,.334),(-.092,.257),(.148,.228),(.235,.295),(.261,.254),(.179,.159),(-.129,.176),(-.207,.306),(-.189,.394)]
 loft('Release hook',gold,[[(x+i,h+y,z+v) for v,y in profile] for i in [-.054,.054]])
 rod('Bar latch',iron,(x,h+.381,z-.15),(x,h+.286,z+.149),.016)
# Mirror-free packed mm array used by mountCampusShell.
points={};ids=[];runs=[]
for o in sc.objects:
 m=o.data;m.calc_loop_triangles()
 c=m.materials[0].name.split()[-1];name=o.name.split('.')[0]
 n=len(ids)
 for f in m.loop_triangles:
  for i in f.vertices:
   x,z,y=m.vertices[i].co
   p=tuple(round(v*1000) for v in (x,y,-z));ids.append(points.setdefault(p,len(points)))
 if runs and runs[-1][:2]==[name,c]:runs[-1][2]+=len(ids)-n
 else:runs.append([name,c,len(ids)-n])
buf=b''.join(struct.pack('<hhh',*p) for p in points)+struct.pack('<%dH'%len(ids),*ids)
(src/'shiosaki-linkspan-mesh.js').write_text('// Generated from tools/blender/build-shiosaki-linkspan.py. Millimetres, relative to berth X.\nexport const berth='+json.dumps(dict(points=len(points),runs=runs,data=base64.b64encode(buf).decode()),separators=(',',':'))+';\n')
print('BATCH',len(points),len(ids)//3)
sc.render.engine='CYCLES';sc.cycles.use_denoising=False;sc.cycles.samples=6;sc.render.resolution_x=1000;sc.render.resolution_y=720;sc.render.resolution_percentage=100
sc.world=bpy.data.worlds.new('Harbour light');sc.world.color=(.42,.55,.68)
bpy.ops.object.light_add(type='SUN');sun=bpy.context.object;sun.rotation_euler=(.65,-.42,-.45);sun.data.energy=3
bpy.ops.object.camera_add(location=(10,27,9));cam=bpy.context.object;sc.camera=cam;cam.rotation_euler=(Vector((0,15,.5))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.lens=39
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(out/'shiosaki-linkspan.blend'),compress=True)
if 'preview' in sys.argv:
 sc.render.filepath=str(out/'proof.png');bpy.ops.render.render(write_still=True)
