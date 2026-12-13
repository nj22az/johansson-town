"""Blender 4.3: blender -b -t 2 -P tools/blender/build-shiosaki-freight.py
Saves the editable drawing under output/ and exports static triangle runs in
millimetres for synchronous use. Sign faces and interactions stay live.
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



# All distances in metres; the office is drawn facing +Z. The counter
# projects only 0.37 m onto the apron. No pedestrian door into secured stock.
model('Market Street · shipping office',0)
root.rotation_euler.z=math.pi/2
P=prism
lime='e8d5ae';coral='b1a38b'; ash='806953';dark='413531'
wood='78503b';oak='a67649'; zinc='476963';sea='2d6466'; teal='498884'
clay='a6462c';copper='c2754c';iron='354749';glass='709599'
def post(n,c,x,z,b,t,r):
    ring=lambda y:[(x+r*math.cos(i*math.pi/6),y,z+r*math.sin(i*math.pi/6)) for i in range(12)]
    loft(n,c,ring(b),ring(t))
def face(n,c,outline,z0,z1):
    loft(n,c,*[[(x,y,z) for x,y in outline] for z in [z0,z1]])
def sloped(n,c,x0,x1,a,b,h):
    loft(n,c,*[[(x,y+v,z) for x,(z,y) in [(x0,a),(x1,a),(x1,b),(x0,b)]] for v in [0,h]])
def gutter(x0,x1,z,y,drop):
    # Open three-sided folded zinc channel with clips, bridged to the eave.
    def edge(x,t):
        return [(x,y+t+h,z+d) for d,h in [(-.096,.09),(-.065,-.028),(.059,-.028),(.087,.078),(.06,.078),(.04,0),(-.044,0),(-.07,.09)]]
    loft('Open gutter',zinc,edge(x0,drop),edge(x1,0))
    n=math.ceil((x1-x0)/.85)
    for i in range(n):
        t=(i+.5)/n;x=x0+t*(x1-x0);h=y+(1-t)*drop
        along('Gutter clip',iron,(x,h-.045,z+.059),(x,h-.002,z-.2),.016,.019)
# Partial bay open to the public; the recess behind the hatch is real.
P('Stone footing',coral,-2.475,2.475,-.067,.267,-3.872,3.862)
P('Record store',lime,-2.45,2.45,.267,3.355,-3.85,1.44)
P('Office sole',ash,-1.27,1.27,.267,.30,1.44,3.736)
for s in [-1,1]:
    def mirrored(a,b):return sorted([s*a,s*b])
    P('Hatch pier',lime,*mirrored(1.27,2.45),.267,3.355,1.44,3.85)
    P('Oak jamb',wood,*mirrored(1.184,1.305),.267,2.76,3.655,3.932)
    P('Corner post',wood,*mirrored(2.295,2.457),.267,3.403,3.725,3.942)
    # Dado and three paired timber sash windows on each side.
    P('Mortar band',coral,*mirrored(2.45,2.478),.312,.78,-3.835,3.715)
    P('Water table',ash,*mirrored(2.45,2.526),.78,.856,-3.846,3.689)
    for z in [-2.49,-.072,2.29]:
        P('Rebated frame',wood,*mirrored(2.45,2.514),1.188,2.557,z-.82,z+.82)
        for k in [-1,1]:
            a,b=sorted([z+k*.035,z+k*.746])
            P('Sash glass',glass if k==1 else '54747b',*mirrored(2.514,2.536),1.27,2.461,a,b)
            P('Sliding light',zinc,*mirrored(2.536,2.565),2.18,2.233,a,b)
        P('Stone sill',coral,*mirrored(2.45,2.632),1.08,1.188,z-.906,z+.906)
        P('Eyebrow',sea,*mirrored(2.45,2.758),2.557,2.65,z-.92,z+.92)
    for z in [-3.764,-1.29,1.12,3.588]:
        P('Side stud',wood,*mirrored(2.45,2.57),.856,3.326,z-.061,z+.061)
        along('Eave knee',ash,(s*2.50,2.754,z),(s*2.805,3.445,z),.052,.049)
    P('Verge beam',dark,*mirrored(2.38,2.58),3.207,3.435,-4.136,4.231)
    P('Eave runner',wood,*mirrored(2.719,2.855),3.289,3.409,-4.193,4.24)
    # Salt-darkened planks, separated by open shadow joints.
    for i in range(7):
        a=1.328+.136*i
        P('Boarded breast',[wood,'694130','865335'][i%3],*mirrored(a,a+.13),.291,1.021,3.85,3.902)
    P('Desk crest',oak,*mirrored(1.312,2.289),1.021,1.105,3.85,3.968)
# True opening with counter screen above the transaction gap.
P('Counter backing',dark,-1.184,1.184,.267,.974,3.61,3.921)
for i in range(14):
    a=-1.173+i*.168
    P('Painted slat',[teal,'48776d','3b736e'][i%3],a,a+.162,.302,.969,3.921,3.978)
P('Rebated ledge',wood,-1.228,1.228,.974,1.062,3.553,4.222)
P('Brass edge',copper,-1.196,1.196,1.013,1.057,4.222,4.247)
P('Manifest ledger',dark,-.68,-.076,1.062,1.097,3.87,4.17)
for x in [-.659,-.372]:
    P('Ledger page','ebe0be',x,x+.273,1.097,1.121,3.881,4.153)
    for i in range(4):P('Manifest row',ash,x+.037,x+.22,1.121,1.13,3.92+.047*i,3.938+.047*i)
for s in [-1,1]:
    a,b=sorted([s*.09,s*1.164])
    P('Transom glass',glass if s==1 else '54747b',a,b,2.11,2.436,3.718,3.761)
P('Transom post',wood,-.09,.09,2.11,2.436,3.64,3.833)
for y in [2.023,2.436]:P('Transom rail',wood,-1.184,1.184,y,y+.087,3.593,3.884)
P('Header',ash,-1.27,1.27,2.523,3.355,1.44,3.85)
P('Freight sign frame',dark,-1.946,1.946,2.822,3.606,3.85,3.999)
P('Board back',wood,-2.142,-1.412,1.216,2.054,3.85,3.944)
# Protective shutter, fixed to jamb, opposite the routing board.
P('Intake vent',iron,1.549,2.163,1.299,2.153,3.85,3.911)
for k in range(6):
    y=1.366+k*.128
    sloped('Storm louvre',zinc,1.576,2.137,(3.911,y),(4.018,y-.06),.039)
# Stockroom rack. Taped cartons change size to fit the shelves instead of
# intersecting mullions or breaking through the next shelf.
for x in [-1.125,0,1.125]:P('Rack upright',iron,x-.033,x+.033,.30,2.446,1.493,1.904)
for i in range(4):
    y=.426+i*.523
    P('Timber shelf',oak,-1.181,1.181,y,y+.054,1.483,2.01)
    for k in range(4):
        a=-1.051+k*.542;b=a+.428;h=y+.352+((i+k)%3)*.039
        P('Waybill carton',['b67e4b','bd9964','a3693c'][(k+3*i)%3],a,b,y+.054,h,1.546,1.944)
        P('Paper tape','dfc492',a+.19,a+.247,y+.098,h-.023,1.944,1.956)
        P('Routing slip',lime,a+.037,a+.165,y+.19,y+.277,1.944,1.957)
# Bowed seawater-green zinc awning; drain on the right, away from the notice.
def hood(t):return (3.85+.955*t,2.814-.304*math.sin(t*math.pi/2))
for k in range(8):
    a,b=hood(k/8),hood((k+1)/8)
    sloped('Curved zinc hood',teal,-1.4,1.4,a,b,.052)
    for x in [-1.36,-.68,0,.68,1.36]:
        along('Standing seam',sea,(x,a[1]+.057,a[0]),(x,b[1]+.057,b[0]),.015,.02)
for x in [-1.243,1.243]:
    along('Canopy console',iron,(x,2.206,3.927),(x,2.522,4.668),.039,.042)
gutter(-1.407,1.472,4.871,2.404,.031)
along('Drain bend',zinc,(1.409,2.391,4.862),(1.409,2.218,4.053),.046)
post('Drain tube',zinc,1.409,4.053,.228,2.219,.048)
for y in [.417,1.894]:P('Drain saddle',iron,1.366,1.453,y,y+.055,3.85,4.076)
along('Splash shoe',zinc,(1.409,.235,4.053),(1.409,.104,4.271),.049)
P('Drain bed',coral,1.271,1.543,-.049,.057,3.934,4.451)

# Tiled gable pitches with upturned feet, fitted clay caps and a round
# timber ventilation grille beneath the ridge. No painted-on dormer.
face('Gable',lime,[(-2.45,3.355),(-2.45,3.70),(0,5.183),(2.45,3.70),(2.45,3.355)],-3.85,3.85)
def crown(x):return 5.176-abs(x)*.586+max(0,abs(x)-2.27)**2*.38
for s in [-1,1]:
    for j in range(3):
        a,b=[0,2.27,2.62,2.912][j:j+2]
        sec=[(s*a,crown(a)),(s*b,crown(b)),(s*b,crown(b)+.114),(s*a,crown(a)+.114)]
        face('Clay bed',clay,sec,-4.24,4.353)
        for k in range(34):
            z=-4.181+k*.256
            along('Cover tile',[clay,'bb5438','a94a34','ae4c31'][k%4],(s*a,crown(a)+.107,z),(s*b,crown(b)+.107,z),.081)
        for z in [-4.16,4.219]:
            along('Carved bargeboard',wood,(s*a,crown(a)-.064,z),(s*b,crown(b)-.064,z),.091,.082)
    along('Gable truss',ash,(s*.763,3.644,3.906),(s*1.50,4.2,3.914),.063,.068)
    for i in range(13):
        z=-3.825+.621*i
        along('Rafter foot',oak,(s*2.35,3.667,z),(s*2.805,3.506,z),.06,.096)
    P('Salt board',ash,*mirrored(2.774,2.934),3.409,3.606,-4.226,4.342)
along('Ridge roll',copper,(0,5.298,-4.334),(0,5.298,4.453),.163)
for k in range(20):
    z=-4.34+k*.455
    along('Clay ridge collar',clay,(0,5.298,z),(0,5.298,z+.039),.182)
def vent(n,c,r,z1,z2):
    ring=lambda z:[(r*math.cos(i*math.tau/32),4.272+r*math.sin(i*math.tau/32),z) for i in range(32)]
    loft(n,c,ring(z1),ring(z2))
vent('Circular vent rim',wood,.549,3.85,4.012)
vent('Screened vent',iron,.467,4.012,4.031)
for k in range(-3,4):
    x=k*.115; dy=math.sqrt(.437**2-x*x)
    P('Louvre',oak,x-.024,x+.024,4.272-dy,4.272+dy,4.031,4.084)
P('Back lintel',wood,-2.36,2.36,2.631,2.782,-3.99,-3.85)
for x in [-1.22,1.22]:
    P('Records sash',dark,x-.829,x+.829,1.217,2.63,-3.932,-3.85)
    for i in [-1,1]:
        a,b=sorted([x+.068*i,x+.751*i])
        P('Frosted glass',glass,a,b,1.304,2.55,-3.964,-3.932)
    P('Stone sill',coral,x-.928,x+.928,1.096,1.217,-4.046,-3.85)
office=emit()

# Rack drawing indexed to the centre of the first front post. Existing
# hand-truck, bottle stacks, notices, yard walls, access and apron remain.
model('Sakura Trading · empties rack',-6.75)
root.location.y=3
for x in [0,2.25,4.5]:
    for z,b,t in [(0,.008,2.646),(1.691,.008,2.329)]:
        P('Bolted stanchion',sea,x-.052,x+.052,b,t,z-.052,z+.052)
        P('Galvanised shoe',iron,x-.071,x+.071,.032,.289,z-.076,z+.076)
    along('Tapered pitch rail',zinc,(x,2.683,-.19),(x,2.267,1.825),.063,.059)
    along('Front knee',iron,(x,2.121,0),(x,2.519,.402),.042,.039)
    along('Back knee',iron,(x,1.824,1.69),(x,2.348,1.163),.041,.039)
    for y in [2.019,2.203,2.384]:
        if x!=4.5:P('Front salt baffle',oak,x+.052,x+2.198,y,y+.097,-.039,.039)
for z in [-.139,.81,1.641]:
    y=2.729-.206*z
    P('Eave purlin',dark,-.236,4.736,y-.049,y+.076,z-.049,z+.049)
a,b=(-.318,2.872),(1.642,2.468)
sloped('Galvanised canopy',teal,-.297,4.797,a,b,.056)
for i in range(27):
    x=-.248+i*.192
    along('Corrugation',sea,(x,a[1]+.052,a[0]),(x,b[1]+.052,b[0]),.038)
for x in [-.28,4.78]:
    along('Rake cap',zinc,(x,a[1]+.016,a[0]),(x,b[1]+.016,b[0]),.039,.095)
# Water falls towards the existing gravel bed immediately inside the wall.
returns=emit()
out=ROOT/'output';out.mkdir(exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'shiosaki-freight.blend'),compress=True)
dest=ROOT/'src/world/shiosaki-freight-mesh.js'
dest.write_text('// Generated by tools/blender/build-shiosaki-freight.py. Local mm positions, then triangle indices.\n'+
    ''.join('export const '+key+'='+json.dumps(data,separators=(',',':'))+';\n' for key,data in [('office',office),('returnsRoof',returns)]))
