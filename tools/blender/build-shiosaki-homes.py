"""Original Shiosaki home and fish-cooperative shells.
Run: blender -b --factory-startup --python-exit-code 1 --python this.py -- plots.json output-dir
Game datum in metres. Only building shells export; plots/signs/doors and existing routes stay game-owned.
"""
from pathlib import Path
import math, json, sys, random, struct
import numpy as np
from PIL import Image,ImageFilter
import bpy
import bmesh
from mathutils import Vector

src,out=map(Path,sys.argv[sys.argv.index('--')+1:][:2]);out=out.resolve();out.mkdir(parents=True,exist_ok=True)
plots=json.loads(src.read_text())
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.name='Shiosaki · 1997 housing & fish co-operative';sc.unit_settings.system='METRIC'
rng=np.random.default_rng(3534);rr=random.Random(741)
S=256
yy,xx=np.mgrid[0:S,0:S].astype(float)/S
T=math.tau
def map_image(k,base,key):
 p=rng.normal(0,1.8,(S,S))
 waves=lambda a,b,c:np.sin(T*(xx*a+yy*b)+c)
 if k=='timber':
  bend=.007*np.sin(yy*T*2)+.004*waves(2,3,1)
  p+=6*waves(15,1,1.3)+10*np.sin((xx+bend)*T*31)+3*np.sin((xx+bend)*T*80)
 elif k=='tile':
  p+=3*waves(5,2,.8)+4*waves(12,-2,2.4)+7*np.cos(yy*T)
 elif k=='shutter':
  p+=8*np.cos(yy*T*13)+3*waves(3,5,1.1)
 elif k=='aggregate':
  p+=5*waves(11,7,.6)+6*waves(-16,9,2.1)+12*(rng.random((S,S))>.96)
 elif k in ('plaster','concrete'):
  p+=3*waves(2,1,.8)+3.6*waves(5,4,0)+2.4*waves(9,6,2.4)+1.2*waves(13,11,.2)
 else:p+=1.2*waves(4,4,.8)
 u=np.stack([np.clip(q+p,0,255) for q in base],axis=-1).astype('uint8')
 path=out/(key+'-albedo.jpg');Image.fromarray(u).save(path,quality=88,optimize=True)
 img=bpy.data.images.load(str(path));img.pack();return img
maps={}
def mat(name,pigment,k='plaster',base=(217,211,198),metal=0,rough=.86):
 m=bpy.data.materials.new(name);m.use_nodes=True;m.diffuse_color=(*pigment,1)
 n=m.node_tree.nodes;pr=n.get('Principled BSDF');pr.inputs['Base Color'].default_value=(*pigment,1)
 pr.inputs['Roughness'].default_value=rough;pr.inputs['Metallic'].default_value=metal
 if k:
  key=k+'-'+str(len(maps))
  tinted=tuple(q*(v**.36) for q,v in zip(base,pigment))
  maps[key]=map_image(k,tinted,key)
  # Each baked finish owns its packed image, so glTF exports the same
  # shader input without relying on Blender-specific mixing nodes.
  maps[key].name=key+' albedo'
  n0=n.new('ShaderNodeTexImage');n0.image=maps[key];n0.extension='REPEAT'
  m.node_tree.links.new(n0.outputs['Color'],pr.inputs['Base Color'])
 return m
stone=mat('Weathered shell-limestone footing',(.57,.53,.42),'aggregate',(209,201,180))
mortar=mat('Warm plaster trim',(.77,.74,.62))
stuccos=[mat('Lime render · '+str(i),c) for i,c in enumerate([(.83,.73,.58),(.73,.74,.63),(.82,.71,.55),(.78,.76,.62),(.62,.72,.69),(.64,.74,.64),(.73,.70,.61),(.80,.73,.62)])]
wood=mat('Aged chestnut joinery',(.55,.35,.21),'timber',(205,194,179))
end=mat('Dark sealed joists',(.33,.25,.17),'timber')
alu=mat('Painted marine steel',(.20,.29,.26),'steel',(200,205,199),.26,.62)
frame=mat('Teal window aluminium',(.15,.26,.23),'steel',metal=.22,rough=.61)
glaze=mat('Low-key blue glass tone',(.21,.36,.38),'glass',(210,221,227),metal=.2,rough=.35)
paper=mat('Warm rice-paper panel',(.80,.74,.58),k=None)
roofm=[mat('Fired tiles · grade '+str(i),(a,.29+i*.018,.16+i*.011),'tile',(226,190,154)) for i,a in enumerate((.59,.66,.72,.77))]
under=mat('Structural clay roof bed',(.54,.29,.19),'tile')
colorbond=mat('Rain-weathered seam sheet',(.33,.43,.40),'steel',metal=.22)
ce=mat('Textured concrete',(.68,.66,.59),'concrete',(224,217,198))
deep=mat('Recess shadow and damp backing',(.25,.25,.20),k=None)
cold=mat('Insulated sea-green shutters',(.23,.39,.36),'shutter',(207,217,213),metal=.1)
darkstone=mat('Seaward foundation tide break',(.39,.43,.37),'aggregate')
ice=mat('Co-op pale enamel',(.75,.80,.71),'plaster')
tint=mat('Safety post saffron',(.78,.51,.19),None)
all_parts=[];current=None; datum=(0,0,0)
def game(p):return (p[0],-p[2],p[1])
def at(pt):
 x,y,z=pt;u,v,a=datum;c=math.cos(a);s=math.sin(a)
 return game((u+c*x+s*z,y,v-s*x+c*z))
def collection(name):
 global current
 current=bpy.data.collections.new(name);sc.collection.children.link(current)
 return current
def mesh(name,verts,faces,m,uvscale=1.6):
 vs=[at(p) for p in verts]
 me=bpy.data.meshes.new(name);me.from_pydata(vs,[],faces);me.update()
 bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(me);bm.free()
 me.materials.append(m)
 uv=me.uv_layers.new(name='Metre-based projected UV')
 for face in me.polygons:
  N=face.normal;axis=max(range(3),key=lambda j:abs(N[j]))
  for li in face.loop_indices:
   x,y,z=me.vertices[me.loops[li].vertex_index].co
   u,v=((y,z) if axis==0 else (x,z) if axis==1 else (x,y))
   uv.data[li].uv=(u/uvscale,v/uvscale)
 ob=bpy.data.objects.new(name,me);current.objects.link(ob);all_parts.append(ob);return ob
faces=[(0,1,2,3),(4,7,6,5),(0,4,5,1),(3,2,6,7),(0,3,7,4),(1,5,6,2)]
def box(n,x,y,z,w,h,d,m):
 a,b,c=w/2,h/2,d/2
 q=[(-a,-b,-c),(a,-b,-c),(a,b,-c),(-a,b,-c),(-a,-b,c),(a,-b,c),(a,b,c),(-a,b,c)]
 return mesh(n,[(x+dx,y+dy,z+dz) for dx,dy,dz in q],faces,m)
def rod(name,a,b,width,depth,m,sides=0):
 A,B=Vector(a),Vector(b);d=(B-A).normalized();normal=Vector((0,0,1))
 if abs(d.dot(normal))>.89:normal=Vector((1,0,0))
 U=d.cross(normal).normalized();V=d.cross(U).normalized()
 pts=[]
 sides=sides or 4
 for Q in (A,B):
  for j in range(sides):
   phi=(j+.5)*T/sides
   pts.append(tuple(Q+U*(width*.5*math.cos(phi))+V*(depth*.5*math.sin(phi))))
 shell=[tuple(range(sides)),tuple(range(sides,sides*2))]
 shell.extend((i,(i+1)%sides,(i+1)%sides+sides,i+sides) for i in range(sides))
 return mesh(name,pts,shell,m)
def slab(name,poly,m,thick=.09):
 n=len(poly);p=poly+[(x,y-thick,z) for x,y,z in poly]
 return mesh(name,p,[tuple(range(n)),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)],m)
def joinery(name,x,y,z,w,h,m=glaze,side=1,pillars=2):
 # Pane solid is recessed behind the moulding. No paint decal atop a wall.
 cavity=box(name+' · glazing',x,y,z,w-.10,h-.10,.025,m)
 for u in [-w/2+.028,w/2-.028]:
  box(name+' · jamb',x+u,y,z+side*.038,.061,h,.068,frame)
 for v in [-h/2+.033,h/2-.033]:
  box(name+' · head and sill rail',x,y+v,z+side*.041,w-.135,.067,.062,frame)
 for j in range(1,pillars+1):
  u=w*(j/(pillars+1)-.5)
  box(name+' · separate mullion',x+u,y,z+side*.045,.042,h-.144,.047,alu)
def hip(W,D,H,tile=True,over=.55,rise=1.28):
 W+=over;D+=over;R=W*.52
 apex=H+rise
 for s in (-1,1):
  a=[(-W,H,s*D),(W,H,s*D),(R,apex,0),(-R,apex,0)]
  slab('Hip roof · continuous roof deck',a,under if tile else colorbond,.106)
  e0=(-W+.109,H-.077,s*D);e1=(W-.109,H-.077,s*D);rod('Seat for eave tails',e0,e1,.15,.13,wood)
  if tile:
   # Taper the width of every course into the hip and place a rolled joint
   # at each course, leaving the cut edges owned by the continuous shell.
   for r in range(9):
    t=(r+.46)/9;x0=-W+(W-R)*t;zz=s*D*(1-t);Y=H+rise*t+.049
    rod('Terracotta course lip', (x0+.055,Y,zz),(-x0-.055,Y,zz),.083,.076,roofm[(r+int(s+1))%len(roofm)],8)
    span=max(.4,-2*x0)
    count=int(span/.42)
    for k in range(1,count+1):
     xx=x0+k*(span/(count+1))
     rod('Tile interlock', (xx,Y-.014,zz+s*.11), (xx*.989,Y+.053,zz-s*.09),.041,.035,roofm[(r+k)%4],6)
  else:
   for j in range(-10,11):
    t=j/11;x=(R-.16)*t
    rod('Standing-seam roof rib',(x,H+.061,s*D-.084*s),(x,apex+.047,0.065*s),.024,.029,colorbond)
 for s in (-1,1):
  a=[(s*W,H,-D),(s*W,H,D),(s*R,apex,0)]
  slab('Hip end · roof skin',a,roofm[1] if tile else colorbond,.101)
  for t in range(1,8):
   h=t/9;X=s*(W+(R-W)*h);Y=H+rise*h+.065;d=D*(1-h)
   if tile:rod('Hip-end course lip',(X,Y,-d+.060),(X,Y,d-.060),.068,.060,roofm[(t+1)%4],7)
  for z in (-D,D):rod('Lime-pointed diagonal ridge',(s*W,H+.082,z),(s*R,apex+.096,0),.108,.096,mortar,8)
 rod('Capped ridge',(-R,apex+.097,0),(R,apex+.097,0),.130,.116,roofm[2] if tile else colorbond,10)
 for ux in (-1,1):
  for j in range(5):
   z=(j-2.)*(D/3);x=ux*(W-.218)
   rod('Roof nailer drawn at soffit',(x-ux*.32,H-.054,z),(x,H-.055,z),.074,.095,wood)
def house(p,i):
 global datum
 datum=(p['x'],p['z'],math.pi if p['side']<0 else 0)
 collection('Fukugi %02d · %s'%(i+1,['hipped veranda','post-war flat roof','seam roof','hipped veranda','flat roof','hipped veranda','seam roof','hipped veranda'][i]))
 W,D=p['w']/2,p['d']/2;kind=i in (1,4);tile=i not in (2,6)
 floor=.45 if not kind else .40;H=2.85 if i in (0,3,5) else 2.92
 wall=stuccos[i];face=D-.86 if not kind else D-.65
 # Foundation rim under a load-bearing wall; separate wear course owns the top edge.
 box('Continuous stone foundation',0,.198,0,W*2-.019,.397,D*2-.022,stone)
 box('Seaward splash course',0,.102,0,W*2+.054,.171,D*2+.052,darkstone)
 box('Front load-bearing veranda platform',0,floor-.029,face+.345,W*2+.008,.075,D-face+.117,wood if not kind else ce)
 for j in range(8):
  x=-W+(j+.5)*2*W/8
  box('End grain at deck nosing',x,floor-.038,D+.060,W*.22,.074,.054,end)
 bodyY=(H+floor)/2-.039
 box('Rear rendered wall',0,bodyY,-D+.07,2*W-.129,H-floor-.078,.14,wall)
 for s in (-1,1):
  box('Side rendered wall',s*(W-.083),bodyY,(face-D+.17)/2,.165,H-floor-.082,face+D-.17,wall)
  # Side openings are expressed as frames on deeply inset lintel boxes.
  x=s*(W+.026);z=-D*.24
  box('Side window shade slab',x,2.133,z,.125,.090,1.29,ce if kind else end)
  box('Side window routed frame',x,1.61,z,.076,.78,1.07,frame)
  box('Deep insect screen',x+s*.052,1.61,z,.021,.64,.915,glaze)
  for t in [-.27,.0,.27]:box('Side sash separated bays',x+s*.076,1.61,z+t,.039,.612,.029,alu)
 # Skirting, shutter pockets and glazed pairs. A real inset wood field gives
 # depth beyond the posts; sliding door spacing is measured at each plot.
 box('Deep front header',0,H-.20,face,W*2-.109,.36,.176,end if not kind else ce)
 bays=6 if not kind else 4;span=(2*W-.16)/bays
 for j in range(bays):
  x=-W+.08+(j+.5)*span
  if kind and j in [0,bays-1]:
   box('Front pier steel reinforced',x,1.54,face,span-.078,2.17,.169,wall)
   continue
  box('Raised door sill strip',x,floor+.13,face,span-.121,.227,.112,wood)
  box('Sliding door lower panel',x,.94,face-.027,span-.071,.66,.067,paper if kind else wood)
  joinery('Front sliding lights',x,1.77,face-.010,span-.035,1.08,paper if i in (0,3,7) else glaze,pillars=1)
 for j in range(5 if not kind else 3):
  x=-W+.145+j*(2*W-.29)/(4 if not kind else 2)
  box('Post shoe in coral stone',x,floor+.075,D-.115,.219,.151,.22,stone)
  box('Veranda column',x,(floor+H+.035)/2,D-.115,.142,H-floor-.112,.141,wood if not kind else ce)
  rod('Veranda knee brace',(x,H-.64,D-.114),(x,H-.09,D-.64),.106,.102,end)
 box('Veranda front bearing beam',0,H-.035,D-.113,W*2+.052,.195,.214,end)
 for j in range(6):
  x=-W+.11+j*(2*W-.22)/5
  rod('Visible overhang joist',(x,H-.059,D-.67),(x,H-.040,D+.47),.090,.112,wood)
 # Both moved homes keep the traditional eaves line so the retained rear
 # downpipes, house nameplates, story objects and old approach still fit.
 if kind:
  box('Cyclone-rated cast roof',0,H+.071,0,2*W+.78,.231,2*D+.85,ce)
  box('Roof zinc coping plane',0,H+.210,0,2*W+.91,.049,2*D+.96,colorbond)
  bx,bz=W+.21,D+.23
  for s in (-1,1):
   box('Parapet along roof edge',0,H+.374,s*bz,2*bx-.042,.31,.149,ce)
   box('Parapet on side return',s*bx,H+.378,0,.139,.31,2*bz-.18,ce)
  for j in range(6):
   x=-W+.31+(j+.5)*2*W/7
   box('Concrete shadow block screen',x,2.64,D-.19,.17,.252,.148,frame)
  tx=W*.51;tz=-D*.43
  box('Tank frame bearer',tx,H+.327,tz,.77,.145,.71,ce)
  rod('Stormwater reserve tank',(tx,H+.39,tz),(tx,H+.96,tz),.66,.66,alu,14)
  rod('Tank feed down west wall',(tx,H+.49,tz),(W+.43,H+.46,tz),.039,.039,alu,8)
  rod('Galvanised down feed',(W+.43,H+.46,tz),(W+.43,floor+.12,tz),.039,.039,alu,8)
 else:hip(W,D,H,tile,rise=1.16+(i%3)*.10)
 if i in (0,3):
  # Game owns the downspout, steps and nameplate. The light bracket is anchored
  # to the soffit, with a conduit run under the veranda bearing.
  x=-W+.54
  box('Enclosed porch light body',x,H-.153,D-.16,.193,.092,.146,alu)
  box('Porch light shade',x,H-.218,D-.159,.164,.052,.128,ice)
  rod('Porch lighting conduit',(x,H-.127,D-.24),(W-.19,H-.127,D-.24),.029,.025,alu,8)
 return
for i,p in enumerate(plots):house(p,i)

# An original fish-co-op loading court. Long clear workshed opening faces
# the road; the roof overhang covers the truck apron, not the public lane.
datum=(-30.0,13.7,math.pi/2);collection('Fish co-op · refrigerated dispatch')
W=4.5;D=4.35;H=3.93
box('Co-op base slab',0,.105,0,9,.212,8.5,ce)
box('Dispatch apron concrete',0,.061,5.092,8.92,.124,1.62,ce)
box('Co-op rear masonry wall',0,2.04,-4.10,8.92,3.70,.31,ice)
for s in (-1,1):
 box('Load-bearing side block wall',s*4.29,2.03,-.1,.42,3.66,8.39,ice)
 for j in range(3):
  z=-2.46+j*2.35
  x=s*4.54
  box('Side vent throat',x,2.78,z,.087,.60,1.32,frame)
  for n in range(4):box('Storm-proof intake slat',x+s*.067,2.57+n*.131,z,.047,.048,1.172,alu)
  box('Vented equipment plinth',x,2.37,z,.182,.047,1.41,ce)
# Solid centre spans and two shutter bays, no full flat wall behind the doors.
box('Centre forklift loading portal',0,1.99,4.14,.47,3.57,.39,ice)
for s in (-1,1):
 x=2.24*s
 box('Door reveal behind shutter',x,1.82,3.954,3.75,3.18,.34,deep)
 box('Insulated sectional dock door',x,1.95,4.162,3.61,2.93,.107,cold)
 for n in range(6):
  box('Horizontal panel seam',x,.717+n*.47,4.224,3.48,.027,.039,alu)
 for u in [-1,1]:
  box('Dock guide rail',x+u*1.869,1.84,4.224,.073,3.28,.074,frame)
 box('Loading bay rubber bumper',x,.371,4.404,3.36,.135,.22,deep)
box('Front crosshead girder',0,3.718,4.147,8.95,.31,.401,alu)
for s in (-1,1):
 box('Apron cantilever ledger',s*3.86,3.59,4.71,.155,.16,2.01,frame)
 rod('Brace back to masonry',(s*3.86,2.73,4.24),(s*3.86,3.68,5.63),.129,.129,frame)
 rod('Bollard at shutter jamb',(s*4.06,.139,5.48),(s*4.06,.88,5.48),.17,.17,tint,10)
box('Canopy · continuous weather skin',0,3.624,5.16,9.12,.105,1.91,colorbond)
box('Canopy rolled drip edge',0,3.588,6.12,9.19,.114,.12,alu)
for k in range(17):
 x=(k-8)*.49
 box('Canopy seam raised return',x,3.677,5.157,.034,.052,1.85,alu)
hip(W,D,H,False,.34,.65)
# Clearly recognisable exterior chiller behind the fenced back-of-house edge.
for x in [-2.7,-.99]:
 box('Chiller pad',x,.105,-4.82,1.21,.22,.85,ce)
 box('Condenser cabinet',x,.744,-4.82,1.12,1.05,.69,ice)
 box('Air intake grille in its opening',x,.742,-5.18,1.02,.92,.041,deep)
 for j in range(8):box('Louvers on condenser face',x,.332+j*.107,-5.212,.936,.034,.027,alu)
 rod('Insulated refrigerant return',(x+.44,.91,-4.49),(x+.44,.91,-4.205),.074,.074,alu,8)
 rod('Insulated liquid feed',(x+.44,1.01,-4.49),(x+.44,1.01,-4.202),.054,.054,alu,8)

sc['Datum']='Game Shiosaki metres, use at local offset [0,0,0]. Draw by neighborhood, not an external copy.'
sc['Ground']='Home platforms support the retained public stair and veranda markers. Cold store opening faces the existing Market Street.'
sc.render.engine='CYCLES';sc.cycles.samples=10;sc.cycles.use_denoising=False
sc.render.resolution_x=1440;sc.render.resolution_y=810;sc.render.resolution_percentage=100
sc.world=bpy.data.worlds.new('Coastal light');sc.world.use_nodes=True
sc.world.node_tree.nodes['Background'].inputs[0].default_value=(.51,.66,.79,1)
sc.world.node_tree.nodes['Background'].inputs[1].default_value=.86
def aim(obj,pt):obj.rotation_euler=(Vector(pt)-obj.location).to_track_quat('-Z','Y').to_euler()
cam=bpy.data.objects.new('Review camera · Fukugi Terrace',bpy.data.cameras.new('Review camera'))
sc.collection.objects.link(cam);cam.location=game((-46,2.68,25.2));aim(cam,game((-34.2,1.6,32.6)));cam.data.lens=30;sc.camera=cam
sun=bpy.data.objects.new('Coastal afternoon',bpy.data.lights.new('Sunlight','SUN'))
sc.collection.objects.link(sun);sun.data.energy=2.0;sun.data.angle=math.radians(9);sun.rotation_euler=(.42,-.49,-.18)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'shiosaki-homes-and-coop.blend'),compress=True)
parts_by_category={b:[ob for ob in all_parts if ob.users_collection[0].name.startswith('Fish co-op')==b] for b in (False,True)}
for category,name in [(False,'fukugi-homes'),(True,'market-coop')]:
 # Material-batch this district in one mesh; individual parts stay editable
 # in the saved Blender master. No external files required.
 bpy.ops.object.select_all(action='DESELECT')
 parts=parts_by_category[category]
 for ob in parts:ob.select_set(True)
 bpy.context.view_layer.objects.active=parts[0];bpy.ops.object.join()
 o=bpy.context.object;o.name='Coop_Dispatch' if category else 'Fukugi_Authored'
 bpy.ops.export_scene.gltf(filepath=str(out/(name+'.glb')),export_format='GLB',use_selection=True,
  export_yup=True,export_materials='EXPORT',export_cameras=False,export_lights=False,export_image_format='AUTO')
 payload=(out/(name+'.glb')).read_bytes();j=json.loads(payload[20:20+struct.unpack_from('<I',payload,12)[0]])
 pr=[p for m in j['meshes'] for p in m['primitives']]
 print('REMODEL_METRICS',name,len(payload),len(pr),sum(j['accessors'][p['indices']]['count']//3 for p in pr),flush=True)
if '--no-proof' not in sys.argv:
 # Review context is only for renders, never exported or saved in source.
 datum=(0,0,0);collection('Proof land')
 box('Ground in review',-32,-.12,28,61,.195,59,ce)
 sc.render.filepath=str(out/'fukugi-blender-proof.png');bpy.ops.render.render(write_still=True)
 cam.location=game((-19.9,3.0,4.35));aim(cam,game((-29,1.76,13.7)));cam.data.lens=35
 sc.render.filepath=str(out/'coop-blender-proof.png');bpy.ops.render.render(write_still=True)
