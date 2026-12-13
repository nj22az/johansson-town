"""Shiosaki / Passenger belvedere and roof monitor for Johansson World.
Headless Blender 4.3+: blender -b --factory-startup --python harbour-shells.py -- [output-dir]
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
sc.name='Shiosaki · harbour roofs and pavilion'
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

red=surface('Oxide red seam roof',(166,69,44),False,.09)
lime=surface('Limewashed render',(227,207,168))
sea=surface('Coastal pine enamel',(38,78,82),False,.10)
def board(name,pts,thickness,m):
    L=len(pts)
    return add(name,pts+[(x,y-thickness,z) for x,y,z in pts],[tuple(range(L)),tuple(range(L,L*2))]+[(i,(i+1)%L,(i+1)%L+L,i+L) for i in range(L)],m)
def hip(name,x,z,y,w,d,h,cut,material):
    # Four folded planes on a concentric open rectangle. Closed ridges have no unneeded inner surfaces.
    t=y+h
    ax=w/2;az=d/2;bx=ax-cut;bz=az-cut
    for s in [-1,1]:
        board(name,[(x-ax,y,z+s*az),(x+ax,y,z+s*az),(x+bx,t,z+s*bz),(x-bx,t,z+s*bz)],.096,material)
        board(name,[(x+s*ax,y,z-az),(x+s*ax,y,z+az),(x+s*bx,t,z+bz),(x+s*bx,t,z-bz)],.096,material)
        box('Eave · drip rail',x,y-.108,z+s*(az-.045),w-.032,.142,.118,dark,.009)
        box('Eave · return',x+s*(ax-.049),y-.113,z,.114,.133,d-.221,dark,.008)
        for k in [-1,1]:
            pipe('Folded hip cap',(x+ax*s,y+.026,z+az*k),(x+bx*s,t+.026,z+bz*k),.119,sea,8)
        for j in range(2):
            edge=(az if j else ax)
            for i in range(-int(edge/.385),int(edge/.385)+1):
                u=i*.385
                shift=min(cut,edge-abs(u))
                if shift<.125:continue
                p=(x+s*ax,y+.009,z+u) if j else (x+u,y+.009,z+s*az)
                q=(x+s*(ax-shift),y+.009+h*shift/cut,z+u) if j else (x+u,y+.009+h*shift/cut,z+s*(az-shift))
                pipe('Folded standing seam',p,q,.032,sea,5)
# Waiting pavilion with a bifold clerestory. Ferry sightline through screen, wind shield at seat height.
x,z=-7.90,-5.50
hip('Passenger shelter · main hip',x,z,2.973,7.99,5.704,.94,2.15,blue)
hip('Raised vent · cap',x,z,4.608,4.40,2.133,.409,.988,blue)
box('Vent ridge',x,5.015,z,2.53,.135,.202,sea,.009)
for s in [-1,1]:
    box('Vent sill',x,3.911,z+s*.696,3.72,.133,.119,wood,.008)
    box('Vent jamb top',x,4.436,z+s*.696,3.76,.122,.129,dark,.007)
    for dx in [-1.742,-.87,0,.87,1.742]:
        box('Lantern mortise',x+dx,4.2,z+s*.696,.095,.493,.103,wood,.006)
    for j in range(3):
        y=4.028+j*.13
        box('Vent blade',x,y,z+s*.706,3.535,.074,.142,sea,.004)
        box('Vent blade return',x+s*1.737,y,z,.131,.068,1.256,sea,.004)
    for k in (-1,1):
        # Four bearing seats through the hip corners, not a floating cap.
        box('Lantern knee seat',x+s*1.748,4.569,z+k*.683,.148,.246,.159,wood,.008)
        rod('Crown rafter',(x+s*1.748,4.574,z+k*.683),(x+s*1.145,4.865,z),.096,.127,dark,.004)
    box('Vent cross beam',x+s*1.742,4.428,z,.122,.125,1.296,dark,.005)
    box('Cedar header',x,2.593,z+s*2.03,6.651,.227,.211,wood,.011)
    box('Cross rail',x+3.18*s,2.575,z,.179,.167,3.894,dark,.009)
    for k in [-1,1]:
        u=x+s*3.18;v=z+k*2.03
        box('Footing',u,.142,v,.237,.272,.236,stone,.01)
        box('Galvanised post foot',u,.363,v,.221,.17,.22,iron,.006)
        box('Cedar upright',u,1.459,v,.19,2.022,.19,wood,.008)
        box('Capital',u,2.451,v,.3,.085,.234,dark,.006)
        rod('Knee', (u,2.185,v),(u-.57*s,2.537,v),.113,.13,wood,.006)
        rod('Knee', (u,2.131,v),(u,2.531,v-.584*k),.102,.106,wood,.006)
        rod('Principal rafter',(u,2.672,v),(x+s*1.736,3.852,z+k*.696),.143,.14,dark,.007)
        box('Roof packer',u,2.922,v,.17,.475,.164,wood,.006)
    for i in range(-6,7):
        a=i*.482
        rod('Cedar tail rafter',(x+a,2.790,z+s*2.762),(x+a,2.79+.427*min(2.086,3.909-abs(a)),z+s*(2.762-min(2.086,3.909-abs(a)))),.072,.106,wood)
# Lower masonry windbreak carries three screened panels; no collision change.
box('Pavilion toe course',x,.175,z-2.067,6.16,.338,.195,stone,.012)
box('Pavilion dado',x,.748,z-2.065,6.154,.808,.138,lime,.013)
box('Sill',x,1.207,z-2.068,6.19,.11,.203,sea,.008)
for dx in [-1.574,1.574]:
    box('Back screen mullion',x+dx,1.867,z-2.064,.115,1.22,.171,dark,.006)
    for i in range(8):
        offset=1.745+i*.17
        box('Pier side ventilation',x+math.copysign(offset,dx),1.857,z-2.072,.093,1.19,.106,wood,.007)
box('Pier fare sign backing',x,1.87,z-2.064,3.043,1.211,.098,lime,.01)
for y in [1.32,2.304]:
    box('Sign track',x,y,z-2.13,3.145,.096,.073,sea,.008)
for dx in [-1.22,1.22]:
    box('Board bracket',x+dx,1.74,z-2.146,.123,.554,.123,dark)
    box('Landward ticket sign stay',x+dx,2.524,z+2.146,.124,.211,.126,iron,.005)
for bx in [x-2.10,x+.78]:
    for j in range(4):
        box('Seat · oiled cedar',bx,.462,z-1.42+.121*(j-1.5),2.33,.06,.108,wood,.008)
    for j in range(3):
        box('Bench back',bx,.615+j*.117,z-1.61-j*.018,2.3,.101,.052,wood,.008)
    for side in [-.913,.913]:
        u=bx+side
        box('Bench runner',u,.054,z-1.42,.09,.096,.434,sea,.008)
        box('Seat bearer',u,.392,z-1.42,.085,.08,.451,sea,.006)
        rod('Trestle leg',(u,.082,z-1.51),(u,.37,z-1.35),.076,.084,sea,.004)
        rod('Back support',(u,.39,z-1.611),(u,.884,z-1.699),.051,.055,iron,.003)
# Shell includes the power drop to the retained two lamp housings.
for s in [-1,1]:
    u=x+s*2.8
    pipe('Ferry light feed',(x+s*3.18,1.295,z+1.919),(x+s*3.18,2.729,z+1.919),.033,iron)
    box('Sealed cut-out',x+s*3.18,1.32,z+1.901,.125,.18,.072,sea,.004)
    pipe('Ferry elbow',(x+s*3.18,2.729,z+1.919),(u,2.729,z+1.919),.033,iron)
    pipe('Suspension',(u,2.729,z+1.919),(u,2.729,z+2.181),.037,iron)
# The trading hall uses a two-level roof: low sea-side lean-to and high, vented sawtooth behind it.
# Retain the game's complete counter, walls, ventilation slats, work lights and Blender front joinery.
for idx,(z0,y0,z1,y1) in enumerate([(-9.436,3.223,-6.221,3.94),(-6.799,5.393,-1.62,3.125)]):
    board('Standing seam · oxide red',[(3.395,y0,z0),(16.805,y0,z0),(16.805,y1,z1),(3.395,y1,z1)],.108,red)
    for j in range(31):
        u=3.55+j*.4366
        pipe('Crimped ridge',(u,y0+.018,z0),(u,y1+.018,z1),.044,dark,5)
    for xx in [3.414,16.786]:
        rod('End barge cap',(xx,y0-.045,z0),(xx,y1-.045,z1),.151,.13,sea,.006)
    for j in range(1,5):
        t=j/5
        box('Purlin',10.1,y0+(y1-y0)*t-.152,z0+(z1-z0)*t,13.21,.114,.099,dark,.006)
box('North gutter',10.1,3.037,-1.599,13.428,.155,.147,blue,.008)
box('Raised eave',10.1,5.308,-6.807,13.418,.2,.125,sea,.006)
box('Clerestory sill',10.1,3.926,-6.243,12.026,.129,.153,wood,.007)
box('Clerestory header',10.1,4.965,-6.234,12.038,.179,.178,dark,.009)
for u in [4.16,8.14,12.06,16.04]:
    rod('Principal · front span',(u,3.017,-8.664),(u,3.665,-6.24),.176,.176,wood,.007)
    rod('Principal · long span',(u,4.869,-6.226),(u,3.232,-2.373),.162,.166,wood,.007)
    # Solid blocking carries the lean-to purlins down to each half-truss.
    for j in range(1,5):
        zz=-9.436+3.215*j/5;yt=3.223+.717*j/5-.17
        yb=3.017+.648*(max(zz,-8.664)+8.664)/2.424+.045
        box('Purlin shoe',u,(yt+yb)/2,zz+.039,.13,yt-yb,.188,wood,.004)
    box('King post',u,3.917,-6.23,.154,2.017,.144,wood,.006)
    box('Bottom chord',u,2.944,-5.55,.137,.157,6.195,dark,.006)
    rod('High bay brace',(u,3,-4.31),(u,4.685,-6.22),.121,.122,sea,.006)
    rod('Low bay brace',(u,3,-7.51),(u,3.643,-6.263),.112,.117,sea,.006)
    box('Back truss seat',u,3.045,-2.494,.176,.261,.182,wood,.008)
for cx in [6.15,10.1,14.05]:
    # Rows of directional louvres admit light between blades, no transparent overdraw.
    for j in range(6):
        box('Sun blade',cx,4.044+j*.147,-6.262,3.802,.077,.212,blue,.005)
    for shift in [-.957,0,.957]:
        box('Monitor mullion',cx+shift,4.442,-6.148,.067,.902,.114,sea,.003)
# High-level returns frame the triangular openings at either end. Air flows above the wet floor.
for xx in [4.16,16.04]:
    for i in range(8):
        zz=-5.992+i*.474;top=4.813-(zz+5.992)*.417
        box('Gable vertical fin',xx,(top+3.014)/2,zz,.097,top-3.014,.078,wood,.004)
# Blender master keeps separate editable objects. GLB is one primitive per finish.
sc['AssetNote']='Pavilion plus auction roof; landed frontage, counter, signs, lamps and walls are separately owned by the game.'
sc['SignFace']='Local x 10.1 / y 2.73 / z -8.856; 3.70 x 0.58 m, sea-facing.'
bpy.context.view_layer.update()
for ob in parts:ob.select_set(True)
bpy.context.view_layer.objects.active=parts[0]
sc.render.engine='CYCLES';sc.cycles.samples=12;sc.cycles.use_denoising=False
sc.render.resolution_x=1800;sc.render.resolution_y=638;sc.render.resolution_percentage=100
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
cam.location=game((-3,6.1,-28.3));cam.rotation_euler=(game((2,2.4,-5.5))-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.lens=23
bpy.ops.wm.save_as_mainfile(filepath=str(out/'harbour-shells.blend'),compress=True)
bpy.ops.object.join()
bpy.ops.export_scene.gltf(filepath=str(out/'harbour-shells.glb'),export_format='GLB',use_selection=True,export_yup=True,export_materials='EXPORT',export_cameras=False,export_lights=False,export_image_format='AUTO')
import struct
g=(out/'harbour-shells.glb').read_bytes();j=json.loads(g[20:20+struct.unpack_from('<I',g,12)[0]])
pr=[p for m in j['meshes'] for p in m['primitives']];acc=[j['accessors'][p['attributes']['POSITION']] for p in pr]
print('SHELL-METRICS',len(parts),sum(j['accessors'][p['indices']]['count']//3 for p in pr),len(pr),[min(a['min'][i] for a in acc) for i in range(3)],[max(a['max'][i] for a in acc) for i in range(3)],len(g),flush=True)
sc.render.filepath=str(out/'harbour-shells-study.png')
bpy.ops.render.render(write_still=True)
