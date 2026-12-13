"""Blender 4.3: blender -b -t 2 -P tools/blender/build-shiosaki-civic.py
Saves the editable drawing under output/ and exports static triangle runs in
millimetres for synchronous use. Gameplay, signs, glass and lights stay live.
"""
import base64, json, math, struct
from pathlib import Path
import bpy, bmesh
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[2]
bpy.ops.wm.read_factory_settings(use_empty=True)
mats = {}
def model(name, offset):
    global collection, root
    collection = bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(collection)
    root = bpy.data.objects.new(name, None)
    root.location.x = offset
    collection.objects.link(root)

def solid(name, colour, points, faces):
    geo = bpy.data.meshes.new(name)
    geo.from_pydata([(x,-z,y) for x,y,z in points], [], faces)
    bm=bmesh.new()
    bm.from_mesh(geo)
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    bm.to_mesh(geo)
    bm.free()
    geo.update()
    obj=bpy.data.objects.new(name,geo)
    obj.parent=root
    collection.objects.link(obj)
    if colour not in mats:
        m=bpy.data.materials.new(colour)
        m.diffuse_color=[(v/255.)**2.2 for v in bytes.fromhex(colour)]+[1.]
        mats[colour]=m
    geo.materials.append(mats[colour])

def loft(name, colour, a, b):
    n=len(a)
    solid(name,colour,a+b,[tuple(range(n)),tuple(range(n,n*2))]+
          [(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)])

def prism(name,c,x0,x1,y0,y1,z0,z1):
    ring=lambda y: [(x0,y,z0),(x1,y,z0),(x1,y,z1),(x0,y,z1)]
    loft(name,c,ring(y0),ring(y1))

def along(name,c,a,b,r,t=None):
    a,b=Vector(a),Vector(b)
    axis=(b-a).normalized()
    u=axis.cross(Vector((0,1,0))).normalized()
    v=axis.cross(u)
    if t:
        loop=[u*r+v*t,-u*r+v*t,-u*r-v*t,u*r-v*t]
    else:
        loop=[(u*math.cos(i*math.pi/4)+v*math.sin(i*math.pi/4))*r for i in range(8)]
    loft(name,c,[a+p for p in loop],[b+p for p in loop])

def emit():
    # Coordinates are local to the footprint. A compact, human-named finish run
    # table preserves labels while the renderer batches all finishes together.
    v,tri,runs={},[],[]
    for obj in collection.objects:
        if obj.type!='MESH':continue
        g=obj.data
        indices=[]
        for vert in g.vertices:
            x,y,z=vert.co
            p=tuple(round(q*1000) for q in (x,z,-y))
            indices.append(v.setdefault(p,len(v)))
        g.calc_loop_triangles()
        label=obj.data.name.rsplit('.',1)[0]
        color=g.materials[0].name
        if not runs or runs[-1][:2]!=[label,color]:runs.append([label,color,0])
        for t in g.loop_triangles:
            tri.extend(indices[i] for i in t.vertices)
            runs[-1][2]+=3
    data=b''.join(struct.pack('<hhh',*p) for p in v)+struct.pack('<%dH'%len(tri),*tri)
    print(collection.name,len(v),'points',len(tri)//3,'triangles',len(data),'bytes')
    return dict(points=len(v),runs=runs,data=base64.b64encode(data).decode('ascii'))


# All shells face -Z. Police rotates a half-turn in the runtime and .blend.
ivory='ebdfc4'; sand='b7a88e'; shade='787b71'; dark='273e42'; sea='247572'
blue='385066'; glass='588386'; steel='b5c5b8'; terra='aa4a32'; pine='76503d'
P=prism
def circle(n,c,x,z,y,h,r,count=12):
    def ring(v):
        return [(x+math.sin(i*math.tau/count)*r,v,z+math.cos(i*math.tau/count)*r) for i in range(count)]
    loft(n,c,ring(y),ring(y+h))
def clipped(n,c,x1,x2,z1,z2,y,h,r):
    def ring(v):
        return [(x1+r,v,z1),(x2-r,v,z1),(x2,v,z1+r),(x2,v,z2-r),
                (x2-r,v,z2),(x1+r,v,z2),(x1,v,z2-r),(x1,v,z1+r)]
    loft(n,c,ring(y),ring(y+h))
def frame(x,y,z,w,h,face=-1,side=False):
    def part(n,c,l,r,b,t,d,e):
        a,bz=sorted((z+face*d,z+face*e))
        if side:P(n,c,a,bz,y+b,y+t,x+l,x+r)
        else:P(n,c,x+l,x+r,y+b,y+t,a,bz)
    k=w/2
    part('Rebated sash',dark,-k,k,0,h,-.024,.082)
    for s in [-1,1]:
        a,b=sorted((s*.034,s*(k-.07)))
        part('Sea glass',glass if s==1 else '496d76',a,b,.075,h-.094,.082,.114)
        part('Shadow under lintel','335052',a,b,h-.31,h-.094,.114,.137)
    part('Drip sill',steel,-k-.047,k+.047,-.076,0,-.013,.228)
def desk(x,c):
    P('Reception recess',shade,x-1.6,x+1.6,.04,2.95,2.14,2.32)
    P('Public hatch',dark,x-1.26,x+1.26,.94,2.34,2.01,2.14)
    for i in [-1,1]:
        a,b=sorted((x+i*.04,x+i*1.17))
        P('Frosted screen',glass,a,b,1.27,2.24,1.97,2.01)
    P('Timber counter base',pine,x-1.28,x+1.28,.04,.875,1.82,2.14)
    P('Service counter',ivory,x-1.39,x+1.39,.875,.961,1.58,2.08)
    for i in range(13):
        a=x-1.21+.19*i
        P('Fluted timber',c,a,a+.12,.14,.82,1.775,1.82)
    P('Hatch transom',c,x-1.34,x+1.34,2.34,2.74,1.94,2.14)
    P('Call box',steel,x+.69,x+.96,.961,1.128,1.67,1.94)
    circle('Service button',terra,x+.825,1.8,1.128,.065,.067)
    for s in [-1,1]:
        xx=x+s*1.54
        P('Lobby return',c,xx-.044,xx+.044,.1,2.91,.042,2.14)
        P('Handrail',steel,xx-.095,xx+.095,.81,.875,.25,1.68)
def vehicle(x,c):
    P('Roller door jamb',dark,x-2.03,x+2.03,.04,3.04,-.101,0)
    for i in range(17):
        y=.062+i*.17
        P('Sectional shutter',steel if i!=10 else c,x-1.91,x+1.91,y,y+.15,-.143,-.101)
    P('Shutter soffit hood',c,x-2.06,x+2.06,2.986,3.28,-.48,-.101)
def base(hospital):
    x=-3 if hospital else -2
    c=sea if hospital else blue
    k=-7.55 if hospital else -6.73
    back=8.08 if hospital else 6.73
    P('Street apron',shade,-8,8,.002,.04,-4.7 if hospital else -3.7,back+.55)
    for a,b in [(k,x-1.6),(x+1.6,7.53)]:
        P('Lower wing',ivory if hospital else sand,a,b,.04,3.39,0,back)
    P('Inner services',sand,x-1.6,x+1.6,.04,3.39,2.32,back)
    P('Reception ceiling',ivory,x-1.6,x+1.6,2.95,3.39,0,2.32)
    desk(x,c)
    vehicle(5,c)
    for s,z in [(-1,k),(1,7.53)]:
        for i in [1.32,3.46,5.6]:frame(i,1.1,z,1.38,1.43,s,True)
    for i in [-5,-2.5,0,2.5,5]:frame(i,1.11,back,1.85,1.36,1)
    frame(.69 if hospital else 1.18,1.04,0,2.52,1.38)
    frame(-6 if hospital else -5,1.04,0,1.66,1.38)
    for v in [x-1.94,x+1.94]:
        circle('Entrance pier',c,v,-1.62,.04,2.857,.119)
        circle('Granite shoe',dark,v,-1.62,.04,.385,.157)
    clipped('Porch shade',sand,x-2.39,x+2.39,-2.31,.04,2.897,.149,.38)
    clipped('Enamel fascia',c,x-2.44,x+2.44,-2.36,.06,3.046,.283,.41)
    P('Reception name plaque',c,x-1.83,x+1.83,2.67,3.319,-2.437,-2.36)
    # Shoulder kerbs guide traffic to the heavy rolling door.
    for v in [2.77,7.21]:
        clipped('Wheel guard',sand,v-.109,v+.109,-3.39,-.35,.04,.167,.076)
    for i in range(5):
        a=2.91+i*.819
        P('Trench cover',dark,a,a+.796,.04,.065,-.515,-.33)
    for v in [k+.245,7.31]:
        P('Conduit',shade,v-.046,v+.046,.16,3.39,-.092,0)
    # Road edge crossing strip, set within apron.
    for i in range(5):
        v=x-1.03+.46*i
        P('Entry paving key',ivory,v,v+.25,.04,.062,-4.47 if hospital else -3.53,-2.42)

model('Shiosaki General · south court',60)
root.location.y=-24
base(True)
# Stepped west wards and lower service block behind a curved stair screen.
P('Ward slab',sand,-7.72,7.73,3.39,3.61,-.39,8.35)
P('Ward wing',ivory,-7.41,2.47,3.61,9.98,.12,7.97)
P('Treatment wing',ivory,2.47,7.4,3.61,6.65,.36,7.93)
for idx in range(2):
    y=3.61+3.19*idx
    for v in [-6,-3.3,-.6]:
        frame(v,y+.74,.12,2.14,1.81)
        frame(v,y+.74,7.97,2.14,1.81,1)
    for v in [1.57,4.02,6.41]:
        frame(v,y+.81,-7.41,1.78,1.58,-1,True)
        if idx:frame(v,y+.81,2.47,1.78,1.58,1,True)
    P('Ward sunbreaker',sea,-7.7,.89,y+2.649,y+2.804,-.77,.12)
    for v in [-7.25,-4.66,-1.97,.7]:
        P('Ward fin',sand,v-.076,v+.076,y+.31,y+2.649,-.56,.12)
    for v in [-7.42,2.47] if idx else [-7.42,7.4]:
        P('Horizontal fins',sand,v-.33,v+.32,y+2.56,y+2.72,.44,7.47)
for v in [4.1,6.13]:
    frame(v,4.44,.36,1.71,1.53)
    frame(v,4.44,7.93,1.71,1.53,1)
for z in [1.66,4.14,6.51]:frame(z,4.4,7.4,1.7,1.54,1,True)
P('Service parapet',sea,2.47,7.66,6.65,6.96,.14,8.18)
P('Ward parapet',sand,-7.69,2.79,9.98,10.36,-.17,8.22)
P('Ward coping',sea,-7.78,2.88,10.36,10.46,-.22,8.28)
# Curved reinforced stair tower; windows follow the casting along the arc.
circle('Escape stair',sea,1.722,.361,3.61,7.351,1.115,24)
for i in range(6):
    circle('Stair light course',steel,1.722,.361,4.096+i*1.03,.21,1.148,24)
circle('Tower cap',ivory,1.722,.361,10.961,.28,1.24,24)
# Cistern on service wing with paired rails and plumbing.
for v in [4.19,5.81]:
    P('Tank cradle',dark,v-.093,v+.093,6.96,7.33,3.22,5.84)
circle('Header tank',steel,5,4.53,7.33,1.98,1.26,20)
for v in [7.46,8.45,9.18]:circle('Tank hoop',shade,5,4.53,v,.077,1.286,20)
circle('Inspection lid',dark,5,4.53,9.31,.119,.45)
circle('Supply riser',shade,6.36,4.53,6.96,1.61,.062)
along('Feed elbow',shade,(6.36,8.57,4.53),(6.16,8.57,4.53),.064)
for v in [2.77,7.21]:
    circle('Canopy leg',dark,v,-3.21,.207,3.25,.094)
clipped('Ambulance canopy',ivory,2.47,7.61,-3.65,-.39,3.39,.201,.259)
P('Ambulance valance',terra,2.77,7.21,3.19,3.59,-3.76,-3.65)
hospital=emit()

model('Shiosaki precinct · north court',60)
root.location.y=-10
root.rotation_euler.z=math.pi
base(False)
P('Garage eaves',blue,-6.98,7.77,3.39,3.62,-.51,7.08)
P('Records room',ivory,-6.58,2.38,3.62,6.61,.12,6.51)
for v in [-5.09,-2.16,.77]:
    frame(v,4.43,.12,2.26,1.56)
    frame(v,4.43,6.51,2.26,1.56,1)
for s,x in [(-1,-6.58),(1,2.38)]:
    for v in [1.73,4.91]:
        frame(v,4.44,x,2.13,1.52,s,True)
for x in [-6.41,-3.62,-.69,2.01]:
    for j in range(3):
        v=x+.143*j
        P('Hurricane screen',pine,v-.045,v+.045,4.08,6.279,-.287,.12)
P('Dark fascia',pine,-7.12,2.92,6.611,6.87,-.57,7.19)
# Four-way hip roof with turned terminal caps.
a=(-7.26,6.871,-.735); b=(3.06,6.871,-.735); c=(3.06,6.871,7.355); d=(-7.26,6.871,7.355)
l=(-3.87,8.48,3.31); r=(-.33,8.48,3.31)
for side in [[a,b,r,l],[b,c,r],[c,d,l,r],[d,a,l]]:
    loft('Charcoal roof pans',blue,side,[(x,y+.09,z) for x,y,z in side])
    u,v=side[:2];w,k=side[-1],side[2]
    n=round(math.dist(u,v)/.275)
    for i in range(1,n):
        t=i/n
        lo=Vector(u).lerp(Vector(v),t);hi=Vector(w).lerp(Vector(k),t)
        if len(side)==3:hi=lo.lerp(hi,.81)
        h=Vector((0,.091,0))
        along('Pan joint','516979',lo+h,hi+h,.027)
for v,w in [(a,l),(b,r),(c,r),(d,l),(l,r)]:
    up=Vector((0,.129,0))
    along('Ridge roll',dark,Vector(v)+up,Vector(w)+up,.117)
# Antenna stands on garage roof, with stepped support and feeder.
P('Radio footing',shade,4.27,5.01,3.62,3.98,4.01,4.75)
for x in [4.39,4.89]:
    along('Radio brace',steel,(x,3.98,4.38),(4.64,6.28,4.38),.044)
circle('Radio mast',steel,4.64,4.38,3.98,6.24,.056)
for i in range(3):
    y=8.84+.56*i
    along('Aerial',dark,(4.04,y,4.38),(5.24,y,4.38),.031)
P('Cable drop',dark,4.735,4.81,3.98,6.38,4.327,4.43)
P('Police beacon stem',dark,-2.071,-1.929,3.329,3.613,-2.148,-2.01)
circle('Beacon cap',dark,-2,-2.08,3.93,.077,.152)
police=emit()
out=ROOT/'output';out.mkdir(exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'shiosaki-civic.blend'),compress=True)
dest=ROOT/'src/world/shiosaki-civic-mesh.js'
dest.write_text('// Generated by tools/blender/build-shiosaki-civic.py. Local mm positions, then triangle indices.\n'+
    ''.join('export const '+key+'='+json.dumps(data,separators=(',',':'))+';\n' for key,data in [('hospital',hospital),('police',police)]))
