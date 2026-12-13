"""Blender 4.3: blender -b -t 2 -P tools/blender/build-shiosaki-campus.py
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

# 14.16 x 12.12 m ventilated tiled over-roof above the existing concrete diaphragm.
# Four planes meet on a 2.04 m ridge. The half-round cover tiles terminate on hips,
# not through the next pitch. The front drip line falls inside the zinc gutter.
model('Shiosaki school',-14)
clay='b55b40'
stone='e8d5ae'
beam='72513a'
a,b=7.08,6.06
eave=2.979; high=5.025
def tiled(p,q,r,s,side):
    roof=[p,q,r] if r==s else [p,q,r,s]
    loft('Fired clay roof pans',clay,roof,[(x,y-.087,z) for x,y,z in roof])
    n=round(math.dist(p,q)/.235)
    for k in range(n):
        u=(k+.5)/n
        origin=Vector(p).lerp(Vector(q),u)
        run=min(b,math.dist(p,q)*min(u,1-u))
        end=origin+Vector((side[0]*run,(high-eave)*run/b,side[1]*run))
        along('Half round cover tile',('cb7350','c46a4b','bd6346','c96e50')[k%4],origin,end,.057)
    along('Eaves blocking',beam,(p[0],2.855,p[2]),(q[0],2.855,q[2]),.058,.083)
for d in (-1,1):
    p,q=(-a,eave,d*b),(a,eave,d*b)
    r,s=(a-b,high,0),(b-a,high,0)
    tiled(p,q,r,s,(0,-d))
    tiled((d*a,eave,-b),(d*a,eave,b),(d*(a-b),high,0),(d*(a-b),high,0),(-d,0))
    for corner,top in [(p,s),(q,r)]:
        along('Lime bed at hip',stone,corner,top,.122)
        along('Hip cap','ac5339',Vector(corner)+Vector((0,.091,0)),Vector(top)+Vector((0,.091,0)),.091)
along('Ridge bedding',stone,(-1.105,5.057,0),(1.105,5.057,0),.148)
along('Barrel cap','a44b32',(-1.16,5.18,0),(1.16,5.18,0),.114)
# External soffit, bird stop, and shaded structural frame above the steps.
prism('Cedar eave lining','c99967',-7.03,7.03,2.788,2.911,-6.02,6.02)
prism('Veranda tie beam','4d7464',-6.872,6.872,2.537,2.812,-5.735,-5.465)
for x in [-6.35,-1.45,6.36]:
    prism('Column capital','d6ceae',x-.26,x+.26,2.414,2.566,-5.79,-5.41)
    prism('Veranda cross member',beam,x-.078,x+.078,2.579,2.829,-5.98,-3.104)
for k in range(21):
    x=(k-10)*.665
    if min(abs(x-t) for t in [-6.35,-1.45,6.36,0,-4.74,4.95])<.17:continue
    prism('Veranda joist','986946',x-.043,x+.043,2.695,2.806,-5.45,-3.133)
for d in [-1,1]:
    # Sloped blades shade high rear glazing, never pupil eye level.
    for i in range(3):
        y=2.31+i*.144
        edge=[(y,5.31),(y-.078,5.795),(y-.12,5.795),(y-.041,5.31)]
        loft('Classroom sunshade','47766a',*([ (x,h,z) for h,z in edge] for x in [d*.02,d*6.563]))
    for x in [d*.263,d*3.24,d*6.275]:
        prism('Shade outriggers',beam,x-.041,x+.041,2.177,2.793,5.265,5.63)
school=emit()

# Regional terminal: a lower pair of wing vaults flanks a raised central daylit
# hall. Roof vaults follow the four existing columns, with a rear bearing wall.
model('Shiosaki airfield',14)
steel='375859'
zinc='548480'
lining='dbbb8d'
def span(name,c,left,right,y0,y1,bottom0,bottom1,start,stop):
    def section(x,h,low):return [(x,h,start),(x,h,stop),(x,low,stop),(x,low,start)]
    loft(name,c,section(left,y0,bottom0),section(right,y1,bottom1))
def vault(center,half,base,rise,front,rear,count):
    def arch(x):return base+rise*(1-(x/half)**2)
    for i in range(count):
        u,v=(-1+2*i/count)*half,(-1+2*(i+1)/count)*half
        h,j=arch(u),arch(v)
        l,r=u+center,v+center
        span('Standing seam roof',zinc,l,r,h,j,h-.131,j-.131,front,rear)
        span('Laminated roof lining',lining,l,r,h-.131,j-.131,h-.212,j-.212,front+.14,rear-.16)
        for pos in [front+.035,-2.28,1.355,5.21]:
            span('Bent roof rib',steel,l,r,h-.198,j-.198,h-.408,j-.408,pos-.081,pos+.081)
        if i:
            prism('Folded zinc seam','80aaa1',l-.019,l+.019,h-.019,h+.043,front+.03,rear-.03)
    for x in [center-half,center+half]:
        prism('Box gutter','284447',x-.066,x+.067,base-.335,base-.088,front-.058,rear+.047)
vault(0,7.2,4.28,1.42,-4.49,6.11,18)
for d in [-1,1]:
    vault(10.98*d,3.78,3.511,.576,-3.49,6.147,10)
    # Dropped verge carries high roof and links overhangs to the bearing line.
    x=d*7.2
    prism('Spine girder',steel,x-.124,x+.124,3.061,4.082,-3.565,5.67)
    for u,top in [(x,3.27),(d*13,3.746)]:
        for zz in [-2.28,5.2]:
            prism('Portal shoe','627c71',u-.206,u+.206,2.899,3.152,zz-.183,zz+.183)
            prism('Portal crown',steel,u-.101,u+.101,3.119,top,zz-.098,zz+.098)
            for direction in [-1,1]:
                reach=1.06 if direction*d>0 else 1.21
                along('Knee brace','a66444',(u,2.825,zz),(u+direction*reach,top-.026,zz),.064,.077)
    for u in [d*2.83,d*4.7,d*10.2]:
        if abs(u)==2.83:
            prism('Fascia hanger',steel,u-.047,u+.047,3.341,5.198,-2.296,-2.247)
        else:
            top=5.7-1.42*(u/7.2)**2 if abs(u)<7.2 else 4.02
            prism('Porch pendant housing',steel,u-.039,u+.039,2.919,top-.153,.397,.484)
            prism('Pendant backing tray','526963',u-.399,u+.399,2.911,2.968,.322,.558)
    # Sun fins protect the glazed ends and keep slab edges in shadow.
    for i in range(11):
        z=-.619+i*.548
        prism('Deep sun fin','ad7750',14.15*d,14.465*d,.966,2.926,z-.039,z+.039)
    for y in [1.052,2.837]:
        prism('End screen rail',steel,14.073*d,14.234*d,y-.052,y+.052,-.745,5.195)
airport=emit()
out=ROOT/'output';out.mkdir(exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'shiosaki-campus.blend'),compress=True)
dest=ROOT/'src/world/shiosaki-campus-mesh.js'
dest.write_text('// Generated by tools/blender/build-shiosaki-campus.py. Local mm positions, then triangle indices.\n'+
    ''.join('export const '+key+'='+json.dumps(data,separators=(',',':'))+';\n' for key,data in [('schoolRoof',school),('terminalRoof',airport)]))
