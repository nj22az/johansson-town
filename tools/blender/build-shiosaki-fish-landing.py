"""Shiosaki / South co-op: replaceable front bay joinery for Johansson World.
Headless Blender 4.3+: blender -b --factory-startup --python fish-landing.py -- [output-dir]
Dependencies: numpy, Pillow; NotoSansCJK-Bold.ttc & DejaVuSans-Bold.ttf or override via env.
All coordinates below in game axes: x east, y up, z inland. No runtime scale/offset.
"""
import bpy,bmesh,numpy as np,sys,os,math,json,random
from math import sin,cos,pi
from mathutils import Vector
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
out=Path(sys.argv[sys.argv.index('--')+1] if '--' in sys.argv and sys.argv.index('--')+1<len(sys.argv) else Path(__file__).parent).resolve()
out.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.unit_settings.system='METRIC'
sc.name='Shiosaki · fish landing | seaward joinery'
rn=np.random.default_rng(8158)
r=random.Random(44)
def mat(name,pic,rough=.72,metal=0,double=False):
    m=bpy.data.materials.new(name);m.use_nodes=True;m.use_backface_culling=not double
    p=m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
    filename=out/(name+'.png');pic.save(filename)
    im=bpy.data.images.load(str(filename));im.pack()
    tex=m.node_tree.nodes.new('ShaderNodeTexImage');tex.image=im;tex.location=(-400,325)
    m.node_tree.links.new(tex.outputs['Color'],p.inputs['Base Color'])
    return m
def surface(name,base,wood=False,metal=0):
    w,h=(512,128) if wood else (128,128)
    V,U=np.mgrid[:h,:w];X=U*2*pi/w;Y=V*2*pi/h
    def noise(sx,sy):
        return np.array(Image.fromarray(rn.normal(0,1,(sy,sx)).astype('f')).resize((w,h),Image.Resampling.BICUBIC))
    # Grain at metre scale; knots distort adjacent growth rings.
    if wood:
        v=Y+.06*np.sin(X*2+Y)+.016*np.cos(X*7+Y*2)
        knots=0
        for x,y in [(1.4,2.1),(4.5,4.7)]:
            rad=((X-x)**2*2+(Y-y)**2)**.5
            v+=.6*np.exp(-rad**2*5)*(Y-y)
            knots+=np.exp(-rad**2*11)*np.cos(rad*45)*18-28*np.exp(-rad**2*75)
        grade=knots+8*np.sin(v*9)+5*np.sin(v*38)+noise(5,30)*7+noise(17,128)*4+noise(w,h)*3
    else:
        grade=6*noise(7,8)+rn.normal(0,4,(h,w))+np.where(noise(65,65)>1.95,19,0)
    pic=np.clip(np.array(base)+grade[:,:,None]*[1,.9,.72],0,255).astype('uint8')
    return mat(name,Image.fromarray(pic),.56 if metal else .8,metal)
wood=surface('Salt-cured cedar',(139,89,53),True)
dark=surface('Tarred end grain',(83,53,40),True)
blue=surface('Verdigris rainware',(61,110,110),False,.21)
iron=surface('Blackened ties',(49,58,60),False,.32)
brass=surface('Aged brass',(201,153,86),False,.42)
stone=surface('Shell aggregate',(156,148,128))
def clothmap():
    im=Image.new('RGB',(1024,320),'#1a4c5c');d=ImageDraw.Draw(im)
    jp=os.environ.get('JAPANESE_FONT','/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc')
    en=os.environ.get('LATIN_FONT','/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf')
    for off,label,sub in [(0,'水洗い','01   /   RINSE'),(512,'出荷','03   /   DISPATCH')]:
        # Resist-dyed wave hem and hand-drawn flying fish crest
        for j in range(3):
            for i in range(-1,9):
                x=off+i*68+j%2*34;y=286+j*15
                for a in range(3):
                    radius=34-8*a
                    d.arc((x-radius,y-radius,x+radius,y+radius),180,360,fill='#669198',width=3)
        ink='#f5dfb6';dx=off+114
        d.ellipse((dx-76,58,dx+76,210),outline=ink,width=5)
        d.polygon([(dx-45,112),(dx-13,135),(dx+5,118),(dx+34,114),(dx+55,130),(dx+38,143),(dx+15,151),(dx-13,143),(dx-48,161),(dx-38,136)],fill=ink)
        d.polygon([(dx-15,129),(dx-3,95),(dx+22,115)],fill=ink)
        d.ellipse((dx+29,122,dx+38,131),fill='#174858')
        d.text((off+345,103),label,anchor='mm',font=ImageFont.truetype(jp,80),fill=ink)
        d.text((off+341,188),sub,anchor='mm',font=ImageFont.truetype(en,29),fill=ink)
        d.line((off+24,24,off+486,24),fill='#b29e70',width=3)
    v,u=np.mgrid[:320,:1024]
    shade=8*np.sin(u*.053)+rn.normal(0,5,(320,1024))+4*((u+v)%2)
    return mat('Cooperative indigo linen',Image.fromarray(np.uint8(np.clip(np.array(im)+shade[:,:,None],0,255))),.94,double=True)
cloth=clothmap()
def game(p):return Vector((p[0],-p[2],p[1]))
parts=[]
def add(name,vs,fs,m,uvs=None,grain=None,bevel=0):
    mesh=bpy.data.meshes.new(name);mesh.from_pydata([game(p) for p in vs],[],fs)
    mesh.materials.append(m)
    if uvs is None:
        bm=bmesh.new();bm.from_mesh(mesh)
        bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.normal_update()
        if bevel:
            bmesh.ops.bevel(bm,geom=list(bm.edges),offset=bevel,segments=1,affect='EDGES',clamp_overlap=True)
        bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(mesh);bm.free()
    mesh.update()
    uv=mesh.uv_layers.new(name='Metre grain')
    offx,offy=r.random(),r.random()
    for f in mesh.polygons:
        if uvs is None:
            n=f.normal
            axis=game(grain).normalized() if grain else Vector((1,0,0))
            if abs(axis.dot(n))>.98:axis=Vector((0,1,0)) if abs(n.y)<.98 else Vector((0,0,1))
            ey=n.cross(axis).normalized();ex=ey.cross(n)
        for i in f.loop_indices:
            j=mesh.loops[i].vertex_index
            if uvs is not None:uv.data[i].uv=uvs[j]
            else:
                p=mesh.vertices[j].co
                uv.data[i].uv=(offx+p.dot(ex)/(2.4 if m in [wood,dark] else .55),offy+p.dot(ey)/.60)
    ob=bpy.data.objects.new(name,mesh);sc.collection.objects.link(ob);parts.append(ob);return ob
def rod(name,p,q,w,d,m,bevel=0,n=0):
    p,q=Vector(p),Vector(q);a=(q-p).normalized()
    side=Vector((0,0,1)) if abs(a.z)<.94 else Vector((1,0,0))
    u=a.cross(side).normalized();v=a.cross(u)
    rings=[(-1,-1),(1,-1),(1,1),(-1,1)] if not n else [(cos(2*pi*i/n),sin(2*pi*i/n)) for i in range(n)]
    N=len(rings)
    vs=[origin+u*i*w/2+v*j*d/2 for origin in [p,q] for i,j in rings]
    fs=[list(range(N)),list(range(N,N*2))]+[(i,(i+1)%N,N+(i+1)%N,N+i) for i in range(N)]
    return add(name,vs,fs,m,grain=a,bevel=bevel)
def box(name,x,y,z,w,h,d,m,e=0):
    if h>w:return rod(name,(x,y-h/2,z),(x,y+h/2,z),w,d,m,e)
    return rod(name,(x-w/2,y,z),(x+w/2,y,z),h,d,m,e)
def pipe(label,p,q,diam,m=iron,n=10):return rod(label,p,q,diam,diam,m,n=n)
def nut(x,y,z,sz=.034):
    pipe('Weathered washer',(x,y,z+.004),(x,y,z-.007),sz*1.52,iron,10)
    pipe('Hex head',(x,y,z-.004),(x,y,z-.021),sz,brass,6)
# Front posts and elevated knees; outer column shoes rest on side walls.
for idx,x in enumerate((4.16,8.14,12.06,16.04)):
    start=.94 if idx in [0,3] else .007
    box('Shell footing',x,start+.087,-8.67,.228,.174,.236,stone,.012)
    for low,high in [(start+.328,2.304),(2.406,2.687)]:
        box('Mortised upright',x,(low+high)/2,-8.67,.208,high-low,.206,wood,.008)
    box('Forged socket',x,start+.251,-8.67,.218,.154,.222,iron,.006)
    nut(x,start+.245,-8.781,.045)
    box('Post iron strap',x,2.355,-8.67,.22,.102,.219,iron,.004)
    nut(x,2.355,-8.7795)
    box('Cedar capital',x,2.731,-8.67,.351,.088,.241,dark,.009)
    for s in [-1,1]:
        if (idx==0 and s==-1) or (idx==3 and s==1):continue
        rod('Knee · 2.22 m clear',(x+s*.065,2.287,-8.67),(x+s*.807,2.816,-8.67),.141,.163,wood,.009)
        nut(x+s*.241,2.414,-8.7515)
        nut(x+s*.646,2.699,-8.7515)
    # Outriggers through the overhang, under the shingles.
    rod('Eave outrigger',(x,2.981,-8.727),(x,2.981,-9.376),.121,.146,dark,.006)
    rod('Outrigger strut',(x,2.506,-8.748),(x,2.962,-9.257),.079,.077,wood,.004)
box('Continuous header',10.1,2.90,-8.65,12.266,.25,.23,wood,.011)
for cx in [6.054,14.146]:
    box('Header weather bead',cx,3.015,-8.782,4.217,.046,.062,dark,.004)
    box('Header chamfered lip',cx,2.789,-8.785,4.217,.044,.069,dark,.004)
# Tally sign: the actual sign face remains dynamic and belongs to the game.
box('Rebated sign carrier',10.1,2.73,-8.784,3.82,.666,.068,dark,.009)
for y in [2.403,3.057]:
    box('Frame fillet',10.1,y,-8.846,3.888,.056,.063,wood,.006)
for x in [8.207,11.993]:
    box('Sign end cap',x,2.73,-8.841,.067,.604,.056,wood,.005)
    for y in [2.48,2.978]:nut(x,y,-8.869,.023)
# East-falling half-round gutter with rolled bead and wall-hugging outlet.
box('Seaward fascia',10.1,3.073,-9.352,13.4,.155,.13,wood,.007)
box('Salt edge',10.1,3.01,-9.415,13.425,.039,.037,dark,.004)
def gy(x):return 3.061-.0039*(x-3.398)
def trough(x):
    return [(x,gy(x)-math.sin(pi*i/8)*rr,-9.499+math.cos(pi*i/8)*rr) for rr,steps in [(.085,range(9)),(.073,range(8,-1,-1))] for i in steps]
lft,rgt=3.393,16.807
add('Rain catch · 1:256',trough(lft)+trough(rgt),[(i,(i+1)%18,(i+1)%18+18,i+18) for i in range(18)]+[(i,i+1,16-i,17-i) for i in range(8)]+[(18+i,19+i,34-i,35-i) for i in range(8)],blue)
pipe('Gutter lip',(lft,gy(lft),-9.584),(rgt,gy(rgt),-9.584),.024,blue)
for x in [lft,rgt]:
    vs=[(k,gy(x)-.087*sin(i*pi/8),-9.499+.087*cos(i*pi/8)) for k in [x-.01,x+.01] for i in range(9)]
    add('Gutter end cap',vs,[(i,(i+1)%9,(i+1)%9+9,i+9) for i in range(9)]+[tuple(range(9)),tuple(range(9,18))],blue)
for i in range(15):
    x=3.61+i*.929
    pipe('Rainware bracket',(x,gy(x)-.014,-9.388),(x,gy(x)-.098,-9.49),.021,iron,6)
    pipe('Gutter keeper',(x,gy(x)-.098,-9.49),(x,gy(x),-9.589),.023,iron,6)
# Outlet rests against the seaward face of the solid east corner.
path=[(16.043,gy(16.043)-.065,-9.499),(16.043,2.833,-9.499),(16.043,2.594,-8.948),(16.043,2.51,-8.845),(16.043,.121,-8.845),(16.043,.081,-8.94)]
for p,q in zip(path,path[1:]):pipe('Rain leader',p,q,.094,blue,12)
for i,(x,y,z) in enumerate(path[:4]):
    pipe('Socket',(x,y-.035,z),(x,y+.033,z),.12,blue)
for y in [2.208,1.219,.41]:
    pipe('Pipe stay',(16.043,y,-8.844),(16.043,y,-8.737),.04,iron)
    pipe('Pipe clip',(16.043,y-.021,-8.845),(16.043,y+.021,-8.845),.106,iron)
# Banner rails below eave. Sun baffles shade handoff bays, leaving the lamps open.
for k,cx in enumerate([5.19,15.01]):
    for sx in [-.426,.426]:
        pipe('Baffle suspension',(cx+sx,3.031,-9.34),(cx+sx,2.816,-9.283),.022,iron,8)
    pipe('Baffle rail',(cx-.495,2.82,-9.283),(cx+.495,2.82,-9.283),.032,brass)
    vs=[];uv=[];fs=[]
    for j in range(8):
        t=j/7
        for i in range(25):
            u=i/24
            vs.append((cx+(u-.5)*.913+.016*t*t,2.826-t*(.539+.009*sin(u*8+k)), -9.283-.018*(1+t)*sin(u*6*pi+.4*k)-.041*t*t))
            uv.append(((k+.997-u*.994)/2,1-t))
            if i*j:
                a=j*25+i;fs.append((a-26,a-25,a,a-1))
    add('Shiosaki · bay marker '+str(k*2+1),vs,fs,cloth,uvs=uv)
# Surface conduit feeds lamp hoods and terminates on column-mounted junctions.
for cx,px in [(6.30,4.16),(13.90,16.04)]:
    pipe('Switch feed',(px,1.503,-8.548),(px,2.95,-8.548),.026,iron,8)
    box('Weather lid',px,1.486,-8.536,.151,.208,.079,blue,.008)
    pipe('Lighting branch',(px,2.94,-8.518),(cx,2.94,-8.518),.028,iron,8)
    pipe('Bend',(px,2.94,-8.554),(px,2.94,-8.508),.03,iron,8)
    pipe('Gland',(cx,2.95,-8.518),(cx,2.743,-8.518),.032,iron)
    pipe('Hood hanger',(cx,2.748,-8.518),(cx,2.748,-8.769),.036,iron)
    for dx in [-.115,.115]:
        box('Luminaire plate',cx+dx,2.747,-8.769,.042,.08,.074,iron,.003)
# Blender master keeps separate editable objects. GLB is one primitive per finish.
sc['AssetNote']='Original joinery only. In game, existing tile slopes, walls, deck, lamps, countertop, work bays and sign face are retained.'
sc['SignFace']='Local x 10.1 / y 2.73 / z -8.856; 3.70 x 0.58 m, sea-facing.'
bpy.context.view_layer.update()
for ob in parts:ob.select_set(True)
bpy.context.view_layer.objects.active=parts[0]
sc.render.engine='CYCLES';sc.cycles.samples=12;sc.cycles.use_denoising=False
sc.render.resolution_x=1440;sc.render.resolution_y=602;sc.render.resolution_percentage=100
sc.world=bpy.data.worlds.new('Overcast sky');sc.world.use_nodes=True
sc.world.node_tree.nodes.get('Background').inputs[0].default_value=(.51,.645,.79,1)
sc.world.node_tree.nodes.get('Background').inputs[1].default_value=.86
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
def light(n,pos0,look,watts,size):
    data=bpy.data.lights.new(n,'AREA');data.energy=watts;data.shape='DISK';data.size=size;data.color=(1,.79,.60)
    o=bpy.data.objects.new(n,data);sc.collection.objects.link(o);o.location=game(pos0)
    o.rotation_euler=(game(look)-o.location).to_track_quat('-Z','Y').to_euler()
light('Raking sun',(7,8,-14),(10,2,-8),1150,5)
cam=bpy.data.objects.new('Joinery review',bpy.data.cameras.new('Review 28 mm'));sc.collection.objects.link(cam);sc.camera=cam
cam.location=game((6,3.24,-20.3));cam.rotation_euler=(game((9.91,1.71,-8.7))-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.lens=28
bpy.ops.wm.save_as_mainfile(filepath=str(out/'fish-landing.blend'),compress=True)
bpy.ops.object.join()
bpy.ops.export_scene.gltf(filepath=str(out/'fish-landing.glb'),export_format='GLB',use_selection=True,export_yup=True,export_materials='EXPORT',export_cameras=False,export_lights=False,export_image_format='AUTO')
import struct
g=(out/'fish-landing.glb').read_bytes();j=json.loads(g[20:20+struct.unpack_from('<I',g,12)[0]])
pr=[p for m in j['meshes'] for p in m['primitives']];acc=[j['accessors'][p['attributes']['POSITION']] for p in pr]
print('FISH-METRICS',len(parts),sum(j['accessors'][p['indices']]['count']//3 for p in pr),len(pr),[min(a['min'][i] for a in acc) for i in range(3)],[max(a['max'][i] for a in acc) for i in range(3)],len(g),flush=True)
sc.render.filepath=str(out/'fish-landing-study.png')
bpy.ops.render.render(write_still=True)
