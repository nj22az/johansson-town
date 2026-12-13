"""Generate Shiosaki's original four-arm breakwater units and a proof.
blender -b --factory-startup --python-exit-code 1 --python build-shiosaki-armour.py -- OUTPUT_DIRECTORY
Coordinates are metres. Blender 4.3, numpy, Pillow.
"""
import bpy, bmesh, json, math, sys, random
import numpy as np
from pathlib import Path
from mathutils import Vector, Quaternion
from PIL import Image,ImageDraw
from math import cos,sin,pi,sqrt,tau

dest=Path(sys.argv[sys.argv.index('--')+1]).resolve()
dest.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene
S.unit_settings.system='METRIC'
bpy.context.preferences.filepaths.save_version=0

# Original periodic pebble/sand aggregate and bleached cement. 1 metre per repeat.
rng=np.random.default_rng(1284)
def band(n):
    field=rng.normal(size=(n,n))
    x=np.arange(512)*n/512
    i=x.astype(int)
    t=x-i
    t=t*t*(3-2*t)
    a=field[:,i]*(1-t)+field[:,(i+1)%n]*t
    return a[i,:]*(1-t[:,None])+a[(i+1)%n,:]*t[:,None]
sand=band(7)*6+band(17)*4+band(62)*4+band(184)*6+band(512)*7
base=np.array([184,179,164])+sand[:,:,None]
img=Image.fromarray(base.clip(0,255).astype('uint8'))
draw=ImageDraw.Draw(img,'RGBA')
for i in range(5100):
    x,y=rng.integers(0,512,2)
    a,b=rng.uniform(.25,1.05,2)*(1+1.8*(i%13==0))
    draw.ellipse((x-a,y-b,x+a,y+b),fill=(83,75,64,100) if i%3 else (251,246,225,129))
    if i%13==0:draw.line((x-a/2,y+b,x+a/2,y+b),fill=(255,248,241,123))
tile=dest/'cast-aggregate.png'
img.save(tile)
tex=bpy.data.images.load(str(tile))
tex.pack()
m=bpy.data.materials.new('Shiosaki • cast limestone aggregate')
m.use_nodes=True
m.use_backface_culling=True
bs=m.node_tree.nodes.get('Principled BSDF')
bs.inputs['Roughness'].default_value=.84
T=m.node_tree.nodes.new('ShaderNodeTexImage');T.image=tex;T.location=(-720,190)
C=m.node_tree.nodes.new('ShaderNodeVertexColor');C.layer_name='Tidal patina';C.location=(-720,-120)
M=m.node_tree.nodes.new('ShaderNodeMixRGB');M.blend_type='MULTIPLY';M.inputs[0].default_value=1;M.location=(-380,160)
for source,target in [(T.outputs[0],M.inputs[1]),(C.outputs[0],M.inputs[2]),(M.outputs[0],bs.inputs['Base Color'])]:m.node_tree.links.new(source,target)

axes=[Vector((0,0,1))]+[Vector((sqrt(8)/3*cos(a),sqrt(8)/3*sin(a),-1/3)) for a in (0,tau/3,2*tau/3)]
N=12
metrics={}
def make(name,k,length,tip,tilt,yaw):
    random.seed(2000+k)
    rot=Quaternion((0,0,1),yaw) @ Quaternion((0,1,0),tilt*pi/180)
    bm=bmesh.new()
    rings=[]
    def radial(d,j):
        a=tau*j/N
        u=d.orthogonal().normalized() if d.z>.9 else Vector((0,0,1)).cross(d).normalized()
        return u*cos(a)+d.cross(u)*sin(a)
    for d in axes:
        rings.append([bm.verts.new(d*.269+radial(d,j)*.303) for j in range(N)])
    # One continuous cast central core, with four open sockets; no internal caps.
    bmesh.ops.convex_hull(bm,input=list(bm.verts))
    for ring in rings:
        caps=[f for f in bm.faces if all(v in ring for v in f.verts)]
        assert caps
        bmesh.ops.delete(bm,geom=caps,context='FACES_ONLY')
    bmesh.ops.delete(bm,geom=[e for e in bm.edges if not e.link_faces],context='EDGES')
    uv=bm.loops.layers.uv.new()
    def project(f):
        f.normal_update()
        n=f.normal
        u=n.orthogonal().normalized()
        v=n.cross(u)
        for l in f.loops:l[uv].uv=(u.dot(l.vert.co),v.dot(l.vert.co))
    for f in bm.faces:
        f.smooth=True
        project(f)
    for a,d in enumerate(axes):
        old=rings[a]
        spall=random.randrange(N)
        # Tapered cast body, weathered shoulder and 2–3 cm two-stage cap arris.
        profile=[(.299,.298),(.337,.286),(.485,.286-(.286-tip)*.27),
                 (.7,.286-(.286-tip)*.66),(length-.036,tip+.007),
                 (length-.017,tip),(length-.003,tip-.018),(length,tip-.036)]
        z0=.269
        for ri,(z,r) in enumerate(profile):
            new=[]
            for j in range(N):
                chip=(.009+.004*k) if j==spall and ri>=5 else .0
                erode=random.random()*.003 if ri>=4 else 0
                pos=d*(z-chip*.5-erode*.26)+radial(d,j)*(r-chip-erode)
                new.append(bm.verts.new(pos))
            for j in range(N):
                j1=(j+1)%N
                f=bm.faces.new((old[j],old[j1],new[j1],new[j]))
                f.smooth=ri<6
                for l,q,w in zip(f.loops,[j,j+1,j+1,j],[z0,z0,z,z]):
                    l[uv].uv=(q/N*1.5+a*.21,w+.21*k)
            z0=z
            old=new
        project(bm.faces.new(old))
    for v in bm.verts:v.co=rot @ v.co
    floor=min(v.co.z for v in bm.verts)
    for v in bm.verts:v.co.z-=floor
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    assert all(e.is_manifold and e.is_contiguous for e in bm.edges)
    assert len(bm.verts)-len(bm.edges)+len(bm.faces)==2
    assert min(f.calc_area() for f in bm.faces)>1e-8
    vol=bm.calc_volume(signed=True)
    assert vol>0
    me=bpy.data.meshes.new(name)
    bm.to_mesh(me);bm.free()
    me.update()
    col=me.color_attributes.new(name='Tidal patina',type='BYTE_COLOR',domain='POINT')
    wet=[.215,.331,.495][k]
    for v in me.vertices:
        x,y,h=v.co
        w=h+.035*sin(x*11+y*5)+.011*sin(y*37)-wet
        t=min(1.,max(0.,w/.138+.22))
        ao=.74+.25*min(1.,max(0.,(Vector((x,y,h+floor)).length-.395)/.31))
        var=random.uniform(.955,1.)
        salt=.06*math.exp(-((w-.129)/.048)**2)
        col.data[v.index].color=(*[min(1.,var*ao*(base*(1-t)+t*dry+salt)) for base,dry in zip((.263,.328,.295),[(1,.99,.96),(.884,.92,.966),(.88,.9,.863)][k])],1.)
    me.materials.append(m)
    obj=bpy.data.objects.new(name,me)
    S.collection.objects.link(obj)
    obj.location.x=(k-1)*2.12
    me.calc_loop_triangles()
    metrics[name]=dict(width=round(obj.dimensions.x,3),height=round(obj.dimensions.z,3),depth=round(obj.dimensions.y,3),
        radius=round(max(math.hypot(*v.co.xy) for v in me.vertices),4),volume=round(vol,4),tris=len(me.loop_triangles),
        gltfFootXZ=[[round(v.co.x,3),round(-v.co.y,3)] for v in me.vertices if v.co.z<.02])
    return obj

kit=[make('Armour_Crest',0,.95,.182,0,.49),
     make('Armour_Shoulder',1,.933,.195,-5.7,1.9),
     make('Armour_Toe',2,.916,.209,-math.degrees(math.atan(sqrt(2))),.86)]
print(metrics,flush=True)
(dest/'geometry.json').write_text(json.dumps(metrics,indent=2))
for ob in kit:ob.select_set(True)
bpy.context.view_layer.objects.active=kit[0]
bpy.ops.export_scene.gltf(filepath=str(dest/'shiosaki-armour.glb'),export_format='GLB',use_selection=True,
    export_yup=True,export_materials='EXPORT',export_vertex_color='ACTIVE',export_image_format='AUTO')
bpy.ops.object.select_all(action='DESELECT')
S.world=bpy.data.worlds.new('Diffuse skylight')
S.world.use_nodes=True
S.world.node_tree.nodes['Background'].inputs[0].default_value=(.59,.77,1,1)
S.world.node_tree.nodes['Background'].inputs[1].default_value=.72
bpy.ops.object.light_add(type='AREA',location=(-3,-4,6))
light=bpy.context.object
light.rotation_euler=(-light.location).to_track_quat('-Z','Y').to_euler()
light.data.color=(1,.873,.705);light.data.energy=920;light.data.shape='DISK';light.data.size=2.2
bpy.ops.object.camera_add(location=(1,-9,4.0))
cam=bpy.context.object;cam.rotation_euler=(Vector((0,0,.65))-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.type='ORTHO';cam.data.ortho_scale=6.7;S.camera=cam
S.render.engine='CYCLES';S.cycles.samples=40;S.cycles.use_denoising=False
S.render.resolution_x=1440;S.render.resolution_y=602;S.render.resolution_percentage=100
S.render.filepath=str(dest/'proof.png')
bpy.ops.wm.save_as_mainfile(filepath=str(dest/'shiosaki-armour.blend'))
bpy.ops.mesh.primitive_plane_add(size=200)
mat=bpy.data.materials.new('Proof floor');mat.diffuse_color=(.116,.162,.17,1)
bpy.context.object.data.materials.append(mat)
bpy.ops.render.render(write_still=True)
