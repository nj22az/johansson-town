"""From repository root: blender -b -t 2 -P tools/blender/shiosaki-station.py
A short hip across each wing turns the rain to external gutters rather than
over the ticket windows. Build one east wing; runtime mirrors it, including
the inboard valley edge. Blender coordinates are (east, seaward, height).
"""
import bpy, math, json, pathlib
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
out=pathlib.Path('output')
out.mkdir(exist_ok=True)
tones={'roof':0x547977,'roofSeam':0x6a908a,'rib':0x365256,'cedar':0xbc916b,'bronze':0x8e6150,'beam':0x563e31}
mats={}
for k,v in tones.items():
 m=bpy.data.materials.new(k)
 m.diffuse_color=tuple(((v>>s & 255)/255)**2.2 for s in (16,8,0))+(1,)
 mats[k]=m
def point(v):
 x,y,z=v
 return Vector((x,-z,y))
def obj(name,mat,v,f):
 mesh=bpy.data.meshes.new(name)
 mesh.from_pydata(v,[],f)
 mesh.materials.append(mats[mat])
 mesh.update()
 ob=bpy.data.objects.new(name,mesh)
 bpy.context.collection.objects.link(ob)
def strut(name,tone,a,b,w,h):
 a,b=point(a),point(b)
 axis=(b-a).normalized()
 u=axis.cross(Vector((0,0,1))).normalized()
 v=axis.cross(u)
 ring=[(i*w*u+j*h*v)*.5 for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]]
 obj(name,tone,[o+d for o in (a,b) for d in ring],[(3,2,1,0),(4,5,6,7)]+[(i,(i+1)%4,(i+1)%4+4,i+4) for i in range(4)])
# The ridge is shortened in plan: lower slopes continue to the four hips.
a,b,c,d=3.46,15.48,26.24,39.14
mid=(c+d)/2
e=4.255
r=5.96
hip=3.18
P=[(a,e,c),(b,e,c),(b,e,d),(a,e,d),(a+hip,r,mid),(b-hip,r,mid)]
v=[point(p) for p in P]
obj('Tern • double-return weather skin','roof',v,[(0,4,5,1),(1,5,2),(2,5,4,3),(3,4,0)])
obj('Tern • soffit','cedar',[p-Vector((0,0,.129)) for p in v[:4]],[(0,1,2,3)])
for i,j in [(0,4),(1,5),(2,5),(3,4),(4,5)]:
 strut('Crimped hip cap','rib',P[i],P[j],.172,.119)
for i in range(4):
 x,_,z=P[i]
 X,_,Z=P[(i+1)%4]
 for title,tone,dy,w,h in [('Drip','rib',-.04,.149,.138),('Copper skirt','bronze',-.128,.078,.029),('Apron','beam',-.208,.063,.114)]:
  strut(title,tone,(x,e+dy,z),(X,e+dy,Z),w,h)
 n=round(math.hypot(X-x,Z-z)/.51)
 for t in range(n):
  f=(t+.5)/n
  xx=x+(X-x)*f
  zz=z+(Z-z)*f
  t=min(f,1-f)*(2 if i%2 else (b-a)/hip)
  t=min(t,1)
  end=(xx if not i%2 else xx+(-1 if i==1 else 1)*hip*t,e+(r-e)*t,zz if i%2 else zz+(mid-z)*t)
  strut('Standing lock','roofSeam',(xx,e,zz),end,.032,.053)
for i in range(23):
 x=3.79+.519*i
 strut('Exposed rafter','beam',(x,4.024,c+.14),(x,4.024,28.24),.108,.215)
for x in (4.66,9.6,14.45):
 strut('Cantilever bracket','bronze',(x,3.126,27.353),(x,3.971,26.471),.115,.122)
# Bake evaluated Blender triangles directly to JS so station collision,
# silhouette, shading and signs appear in the same frame, even offline.
geo={}
for ob in sorted(bpy.context.scene.objects,key=lambda o:o.name):
 me=ob.data
 me.calc_loop_triangles()
 data=geo.setdefault(me.materials[0].name,[])
 for face in me.loop_triangles:
  for i in face.vertices:
   x,y,z=me.vertices[i].co
   data.extend(round(t,4) for t in (x,z,-y))
with open('src/world/shiosaki-eaves.js','w') as f:
 f.write('// Blender output: tools/blender/shiosaki-station.py. One wing (metres), local y up.\nexport const stationEaves={\n')
 for k,v in geo.items():
  f.write(' '+k+':'+json.dumps(v,separators=(',',':'))+',\n')
 f.write('};\n')
bpy.ops.wm.save_as_mainfile(filepath=str((out/'Tern-East-Wing.blend').resolve()),compress=True)
