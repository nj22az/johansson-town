"""Generate survey.json via harbour-survey.mjs. blender -b -t 4 -P tools/blender/harbour-review.py -- path/to/survey.json"""
import bpy as b,bmesh,sys,json,math
from pathlib import Path
from mathutils import Vector
from math import sin,cos,pi
f=Path(sys.argv[sys.argv.index('--')+1]).resolve(); d=json.loads(f.read_text());out=f.parent
b.ops.wm.read_factory_settings(use_empty=True)
sc=b.context.scene; sc.unit_settings.system='METRIC'; sc.render.engine='CYCLES';sc.cycles.samples=18;sc.cycles.use_denoising=False
sc.render.resolution_x=1152;sc.render.resolution_y=720;sc.render.resolution_percentage=100
sc.world=b.data.worlds.new('Maritime daylight');sc.world.use_nodes=True;sc.world.node_tree.nodes.get('Background').inputs[0].default_value=(.63,.8,1,1)
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
sc.frame_end=4
def coll(name):
 global col
 col=b.data.collections.new(name);sc.collection.children.link(col)
def obj(name,data,p=(0,0,0)):
 o=b.data.objects.new(name,data);col.objects.link(o);o.location=p;return o
colors={}
def mat(c):
 if isinstance(c,int):c=tuple(((c>>s&255)/255)**2.2 for s in [16,8,0])
 key=tuple(round(k,4) for k in c)
 if key not in colors:
  m=b.data.materials.new('Finish '+str(key));m.diffuse_color=(*key,1);colors[key]=m
 return colors[key]
def bevel(o,a):
 m=o.modifiers.new('Arris','BEVEL');m.width=a;m.segments=2;m.harden_normals=True
def box(name,p,dim,c,r=.005):
 me=b.data.meshes.new(name);bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);bmesh.ops.scale(bm,vec=dim,verts=list(bm.verts));bm.to_mesh(me);bm.free()
 o=obj(name,me,p);me.materials.append(mat(c))
 if r:bevel(o,r)
 return o
def curve(name,path,c,r):
 data=b.data.curves.new(name,'CURVE');data.dimensions='3D';data.bevel_depth=r;data.bevel_resolution=2
 sp=data.splines.new('POLY');sp.points.add(len(path)-1)
 for q,p in zip(sp.points,path):q.co=(*p,1)
 data.materials.append(mat(c));return obj(name,data)
def key(o,prop,a,bval):
 for fr,v in [(1,a),(2,bval)]:
  setattr(o,prop,v);o.keyframe_insert(data_path=prop,frame=fr)
def pieces(data):
 groups={}
 for name,v,c in data:
  vertices,faces,cols=groups.setdefault(name,([],[],[]))
  for i in range(0,len(v),9):
   j=len(vertices);vertices.extend((v[k],-v[k+2],v[k+1]) for k in range(i,i+9,3));faces.append((j,j+1,j+2));cols.append(tuple(c[i:i+3] if len(c)>3 else c))
 for name,(verts,faces,cs) in groups.items():
  me=b.data.meshes.new(name);me.from_pydata(verts,[],faces);ids={}
  for face,c in zip(me.polygons,cs):
   if c not in ids:ids[c]=len(ids);me.materials.append(mat(c))
   face.material_index=ids[c]
  bm=bmesh.new();bm.from_mesh(me);bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=.0001);bm.to_mesh(me);bm.free();me.update()
  yield obj(name,me)
def brow(c,off):
 a,e=c['brow'];dx=e['x']-a['x'];dy=e['y']-a['y'];l=math.hypot(dx,dy)
 o=obj('Brow • hinged at centreline',None,(a['x']-off[0],off[2]-a['z'],a['y']));o.rotation_euler.y=-math.atan2(dy,dx)
 def piece(name,p,s,c):
  q=box(name,p,s,c);q.parent=o
 piece('Aluminium plate',(l/2,0,-.045),(l,1,.09),0x889f9b)
 for y in [-.46,.46]:
  piece('Handrail',(l/2,y,.70),(l,.046,.05),0xe4ddc6)
  for t in [.1,.9]:piece('Stanchion',(l*t,y,.35),(.035*l,.044,.70),0xe4ddc6)
 return o
def vessel(p,off):
 o=obj('Launch • surveyed pose',None,(p['x']-off[0],off[2]-p['z'],d['boatY']));o.rotation_euler.z=p['yaw']
 for q in pieces(d['vessel']):q.parent=o
 return o
def camera(idx,name,focus,direction,width):
 cam=b.data.cameras.new(name);cam.type='ORTHO';cam.ortho_scale=width;cam.clip_end=350
 o=obj(name,cam,Vector(focus)+Vector(direction));o.rotation_euler=(-Vector(direction)).to_track_quat('-Z','Y').to_euler()
 sc.timeline_markers.new(name,frame=idx).camera=o;return o
coll('00 • Review lighting and water datum')
light=b.data.lights.new('Sun','SUN');light.energy=3;light.angle=.16;obj('Sun',light).rotation_euler=(.5,-.4,-.3)
sea=box('Water datum',(0,64,d['level']-.2),(260,300,.4),0x147889,0)
m=sea.data.materials[0];m.use_nodes=True;ns=m.node_tree.nodes;lk=m.node_tree.links
shader=ns.get('Principled BSDF');shader.inputs['Base Color'].default_value=(.009,.19,.23,1);shader.inputs['Roughness'].default_value=.32
noise=ns.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=1.5
lk.new(ns.new('ShaderNodeTexCoord').outputs['Object'],noise.inputs['Vector']);bump=ns.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.2;bump.inputs['Distance'].default_value=.07
lk.new(noise.outputs['Fac'],bump.inputs['Height']);lk.new(bump.outputs['Normal'],shader.inputs['Normal'])
coll('01 • Shiosaki | pier, waiting room and working waterfront')
box('Quay ground datum',(0,0,-.46),(48,24,.915),0xd6c6ab)
for q in pieces(d['pieces']):
 if 'timber' in q.name or 'iron' in q.name:bevel(q,.006)
for x,y,z,label,size,rot in [(-7.9,3.335,2.33,'PASSENGER LANDING',.255,0),(-7.9,7.757,1.75,'WAITING SHELTER',.21,pi),(-3.52,7.154,1.55,'STATION   /   SHELTER',.135,pi),(-3.52,7.046,1.55,'MINATO   /   PIER',.145,0),(10.1,8.845,2.73,'FISH LANDING',.26,pi)]:
 t=b.data.curves.new(label,'FONT');t.body=label;t.align_x=t.align_y='CENTER';t.size=size;t.materials.append(mat(0xffedc1));obj(label,t,(x,y,z)).rotation_euler=(pi/2,0,rot)
coll('02 • Shiosaki | gates • 01 arrival / 02 departure')
for i,z in enumerate(d['gates']):
 root=obj(['Arrival gate','Departure gate'][i],None)
 key(root,'location',(2.65,-z+1.65*(i==0),0),(2.65,-z+1.65*(i==1),0))
 for h in [.48,.93]:box('Sliding rail',(0,0,h),(.056,1.66,.06),0xe4ac4b).parent=root
 for t in [-.8,-.4,0,.4,.8]:box('Gate picket',(0,t,.705),(.048,.048,.45),0xe4ac4b).parent=root
g=brow(d['calls'][0],d['origin']);key(g,'location',[(g.location.x),-d['gates'][0],0],[g.location.x,-d['gates'][1],0])
coll('03 • Shiosaki | launch')
boat=vessel(d['calls'][0]['pose'],d['origin']);key(boat,'rotation_euler',(0,0,0),(0,0,pi))
coll('04 • Minato | breakwater and beacons')
w=d['wall'];p=d['pier'];wy=-w['z']
box('Wave wall',(0,wy,.18),(w['maxX']-w['minX'],w['thickness'],2.1),0x727f7e,.065)
for x in [-27,27]:
 b.ops.mesh.primitive_cylinder_add(vertices=10,radius=1,depth=7,location=(x,wy,3.5));q=b.context.object;q.name='Beacon tower';q.data.materials.append(mat(0xc2c1b2));sc.collection.objects.unlink(q);col.objects.link(q)
 box('Beacon head',(x,wy,7),(2.3,2.3,.7),0xa0493f if x<0 else 0xd1cdbb,.05)
box('Outer pier • deck envelope',(0,-p['z'],p['height']-.40),(p['width'],p['length'],.80),0x8a7559)
brow(d['calls'][2],[0]*3)
coll('05 • Minato | surveyed track • every 0.1 m')
samples=d['samples'];vessel(samples[0],[0]*3)
for side in [-1,0,1]:
 pts=[(s['x']+side*1.75*cos(s['yaw']),-s['z']+side*1.75*sin(s['yaw']),-.49) for s in samples]
 curve(['Launch centreline','Beam guide +','Beam guide -'][side],pts,0xffbd36 if not side else 0x88dada,.11 if not side else .032)
for s in samples[125::90]:
 def pt(t,a):return(s['x']+a*cos(s['yaw'])+t*sin(s['yaw']),-s['z']+a*sin(s['yaw'])-t*cos(s['yaw']),-.44)
 curve('Outbound', [pt(-.85,-.75),pt(.40,0),pt(-.85,.75)],0xffebae,.09)
def dim(a,end,label,xy):
 dx,dy=end[0]-a[0],end[1]-a[1];l=math.hypot(dx,dy);u=-dy/l*.64;v=dx/l*.64
 curve(label,[(*a,-.27),(*end,-.27)],0xfff3cf,.065)
 for x,y in [a,end]:curve('Witness',[(x-u,y-v,-.27),(x+u,y+v,-.27)],0xfff3cf,.065)
 t=b.data.curves.new(label,'FONT');t.body=label;t.size=1.8;t.align_x=t.align_y='CENTER';t.materials.append(mat(0xfff3cf));obj(label,t,(*xy,-.22))
dim((27,93),(27,104),'11 m',(22.8,98.5))
dim((34,106),(48,106),'14 m',(41,108.2))
coll('06 • Review cameras')
cams=[camera(1,'01 Arrival',(2.8,21.3,.38),(-8,8,14),9.2),camera(2,'02 Departure',(2.8,18.1,.38),(-8,-8,14),9.2),camera(3,'03 Shelter',(-6.5,5.1,1.43),(4,-17,5),13.5),camera(4,'04 Approach',(9,100,0),(0,-18,80),99)]
sc.frame_set(1);sc.camera=cams[0]
for screen in b.data.screens:
 for a in screen.areas:
  if a.type=='VIEW_3D':a.spaces.active.region_3d.view_perspective='CAMERA';a.spaces.active.shading.color_type='MATERIAL';a.spaces.active.overlay.show_overlays=False
note=b.data.texts.new('READ ME');note.write('Metres. Local frames (x, -z, y). Shiosaki world offset (-318, 0, -280) removed for inspection. Select frames 1–4 for camera cuts, not an animation. 1/2 switch single active gate, aluminium brow and launch heading. 3 shelter, English sign proofs. 4 Minato breakwater, pier envelope and measured route. Gold = outbound, cyan = beam guides ±1.75 m, not a swept hull. Dimension lines show wall to route centreline, not hull. Water and shore datum illustrative.\n')
b.ops.wm.save_as_mainfile(filepath=str(out/'Harbour-review.blend'),compress=True)
for i,cam in enumerate(cams,1):
 sc.frame_set(i);sc.camera=cam;sc.render.filepath=str(out/(str(i)+'.png'));b.ops.render.render(write_still=True)
