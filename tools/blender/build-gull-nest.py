"""Build the original cartoon nest AFTER its inspected CAD plan and section.

blender -b --threads 1 --python tools/blender/build-gull-nest.py -- --sheet
The shared millimetre profile is the CAD design, not an independently sized bowl.
"""
import argparse
import hashlib
import json
import math
from pathlib import Path
import sys

import bpy
from mathutils import Vector

parser=argparse.ArgumentParser()
parser.add_argument('--sheet',action='store_true')
args=parser.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
ROOT=Path(__file__).resolve().parents[2]
ART=ROOT/'art/props/gull-nest'
SPEC=ART/'design.json'
S=json.loads(SPEC.read_text())
CAD=json.loads((ART/'cad-report.json').read_text())
design_hash=hashlib.sha256(SPEC.read_bytes()).hexdigest()
assert CAD['designSha256']==design_hash,'Rebuild and inspect CAD after changing the design.'
assert CAD['dxfAuditErrors']==0 and CAD['native']['reopenedSketchesValid']
for name,expected in CAD['files'].items():
    assert hashlib.sha256((ART/name).read_bytes()).hexdigest()==expected,'Changed CAD output: '+name

bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
scene.unit_settings.scale_length=1
N=64
profile=S['profile']

def linear(hex_value):
    values=[int(hex_value[i:i+2],16)/255 for i in (0,2,4)]
    return tuple(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4 for v in values)

def material(name,colour):
    mat=bpy.data.materials.new(name);mat.use_nodes=True
    mat.diffuse_color=(*linear(colour),1)
    shader=mat.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Roughness'].default_value=.96
    vertex=mat.node_tree.nodes.new('ShaderNodeVertexColor');vertex.layer_name='Col'
    mat.node_tree.links.new(vertex.outputs['Color'],shader.inputs['Base Color'])
    return mat

grass=material('Nest / dry coastal grass','aa8750')
twig=material('Nest / weathered twigs','725133')
weed=material('Nest / dry seaweed','727553')

def mesh(name,vertices,faces,mat,colours):
    data=bpy.data.meshes.new(name);data.from_pydata(vertices,[],faces);data.update()
    obj=bpy.data.objects.new(name,data);scene.collection.objects.link(obj);data.materials.append(mat)
    attribute=data.color_attributes.new(name='Col',type='FLOAT_COLOR',domain='CORNER')
    for polygon,colour in zip(data.polygons,colours):
        for loop in polygon.loop_indices:attribute.data[loop].color=(*linear(colour),1)
        polygon.use_smooth=True
    assert not data.validate(verbose=True),'Invalid generated nest mesh'
    return obj

def irregular(t):
    return 1-math.sin(2*t)**2*(.018*(1-math.cos(5*t))+.012*(1-math.cos(9*t)))

def z_radius(r):
    inner=S['cupOpening'][1]/S['cupOpening'][0]
    outer=S['outside'][1]/S['outside'][0]
    u=max(0,min(1,(r-S['cupOpening'][0]/2)/(S['outside'][0]/2-S['cupOpening'][0]/2)))
    u=u*u*(3-2*u)
    return r*(inner+(outer-inner)*u)

def top_height(r):
    top=profile[:-2]
    for (a,ha),(b,hb) in zip(top,top[1:]):
        if a<=r<=b:return ha+(hb-ha)*(r-a)/(b-a)
    return top[-1][1]

# The CAD silhouette is a material envelope, not a polished pottery wall. Cut
# little irregular grass channels into ONE continuous skin: no layered decals,
# duplicated faces or thin grass sheets sharing that skin's plane.
# A compact low lining supports the loose grass; the CAD outline is the outer
# material envelope, not a solid bowl filling every point of that section.
sculpt_profile=[(0,25),(50,25),(95,30),(115,42),(130,35),(160,18),(210,10),(250,5),(235,0),(0,0)]
vertices=[];rings=[];fibre_values=[]
for ring,(r,h) in enumerate(sculpt_profile):
    ids=[]
    for j in range(N if r else 1):
        t=j/N*math.tau;f=irregular(t)
        # All sculpt variation lies INSIDE the CAD envelope. Underside is exactly zero.
        phase=t*29+r*.047+1.2*math.sin(t*7)+.5*math.sin(r*.083)
        fibre=max(0,math.sin(phase))**4
        channel=(1-fibre)*(3.5+1.4*math.sin(t*17+r*.034))
        edge=min(1,max(0,(h-30)/18))*min(1,max(0,(250-r)/20))
        y=h if h==0 or r==0 else h-edge*(channel+(1+math.sin(t*11+ring*.8))*.7)
        ids.append(len(vertices));vertices.append((r*math.cos(t)*f/1000,z_radius(r)*math.sin(t)*f/1000,y/1000))
        fibre_values.append(fibre)
    rings.append(ids)
faces=[];colours=[]
palette=['997d4d','a38a57','b29a68','baa371']
for k,(a,b) in enumerate(zip(rings,rings[1:])):
    for j in range(N):
        nxt=(j+1)%N
        face=(a[0],b[j],b[nxt]) if len(a)==1 else (a[j],b[0],a[nxt]) if len(b)==1 else (a[j],b[j],b[nxt],a[nxt])
        faces.append(face)
        # Grass colour belongs to the single sculpted skin, never a coplanar overlay.
        fibre=sum(fibre_values[i] for i in face)/len(face)
        colours.append(palette[min(3,int(fibre*4))])
body=mesh('Gathered grass nest / CAD section',vertices,faces,grass,colours)

def surface_height(r):
    # First part of the CAD profile is the top skin; the final two entries close its underside.
    return top_height(r)/1000

def branch_geometry(points,radius,vertices,faces,colours,colour,segments=6):
    ids=[]
    for i,p in enumerate(points):
        tangent=Vector(points[min(i+1,len(points)-1)])-Vector(points[max(0,i-1)])
        tangent.normalize();across=tangent.cross(Vector((0,0,1))).normalized();up=across.cross(tangent).normalized()
        ring=[]
        for j in range(segments):
            taper=.3+.7*math.sin(math.pi*i/(len(points)-1))**.5
            q=Vector(p)+radius*taper*(math.cos(j/segments*math.tau)*across+math.sin(j/segments*math.tau)*up)
            ring.append(len(vertices));vertices.append(tuple(q))
        ids.append(ring)
    faces.append(tuple(reversed(ids[0])));colours.append(colour)
    for a,b in zip(ids,ids[1:]):
        for j in range(segments):faces.append((a[j],a[(j+1)%segments],b[(j+1)%segments],b[j]));colours.append(colour)
    faces.append(tuple(ids[-1]));colours.append(colour)

# Model actual gathered fibres inside the CAD envelope. These are closed solid
# stems, not overlapping thin sheets. Their organic crossings are not coplanar;
# no smooth outer bowl or repeated woven ring is drawn beneath them.
vv=[];ff=[];cc=[]
for i in range(360):
    t=i*2.3999632297
    r=126+(i*47%111) if i<300 else 20+(i*37%100)
    extent=.3+.16*(i%5);drift=((i*17)%71)-35;points=[]
    layer=.35+.65*(.5+.5*math.sin(i*17.79))
    for j in range(6):
        u=j/5-.5;a=t+extent*u;radial=max(12,min(240,r+drift*u+3*math.sin(i+j*.8)))
        x=radial*math.cos(a)*irregular(a)/1000;z=z_radius(radial)*math.sin(a)*irregular(a)/1000
        support=next(ha+(hb-ha)*(radial-a)/(b-a) for (a,ha),(b,hb) in zip(sculpt_profile,sculpt_profile[1:]) if a<=radial<=b)
        height=support+(top_height(radial)-support)*layer
        points.append((x,z,min(S['outside'][2]-2.8,height-2.8)/1000))
    colour=['b8a372','c2ad7f','a38c60','b29b69','c6b288'][i%5]
    branch_geometry(points,.0028,vv,ff,cc,colour,segments=4)
fibres=mesh('Gathered individual grass fibres',vv,ff,grass,cc)
bpy.ops.object.select_all(action='DESELECT');body.select_set(True);fibres.select_set(True)
bpy.context.view_layer.objects.active=body;bpy.ops.object.join()

for mat,count,radius,colour,label in [(twig,7,.006,'795837','Loose coastal twigs'),(weed,4,.006,'777858','Dry seaweed stems')]:
    vv=[];ff=[];cc=[]
    for i in range(count):
        t=i*2.3999632297+(.4 if mat==weed else 0);r=194+(i%4)*11;extent=.22+.035*(i%3);points=[]
        for j in range(6):
            a=t+extent*(j/5-.5)
            radial=r+3*math.sin(j*.9+i)
            x=radial*math.cos(a)*irregular(a)/1000;z=z_radius(radial)*math.sin(a)*irregular(a)/1000
            # A 12 mm solid stem touches the mound. Its upper face is a full diameter from the underlying skin.
            h=surface_height(radial)+radius-.0013
            points.append((x,z,h))
        branch_geometry(points,radius,vv,ff,cc,colour)
    mesh(label,vv,ff,mat,cc)

model=bpy.data.objects.new('Sakura rooftop gull nest / CAD then Blender',None);scene.collection.objects.link(model)
for obj in list(scene.objects):
    if obj.type=='MESH':obj.parent=model
model['authoringSource']='tools/blender/build-gull-nest.py'
model['cadSource']='art/props/gull-nest/sakura-gull-nest.FCStd'
model['designSha256']=design_hash
model['frame']='Metres; bottom origin; glTF +Y up; placement owned by gull-home-layout.js'
model['purpose']='A shallow original nest for the gulls at home on Sakura Konbini roof.'
meshes=[o for o in scene.objects if o.type=='MESH']
triangles=sum(sum(len(p.vertices)-2 for p in o.data.polygons) for o in meshes)
assert triangles<20000,'Keep the single static rooftop prop within its three batched draws.'
world_points=[o.matrix_world@v.co for o in meshes for v in o.data.vertices]
bounds=[[min(p[axis] for p in world_points),max(p[axis] for p in world_points)] for axis in range(3)]
assert abs(bounds[2][0])<1e-8 and bounds[2][1]<=S['outside'][2]/1000+1e-6
out=ROOT/'assets/models/gull-nest.glb';out.parent.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=str(ART/'sakura-gull-nest.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(out),export_format='GLB',export_yup=True,export_animations=False,export_extras=True,export_apply=True,export_draco_mesh_compression_enable=False)
report={'source':'Original Johansson nest; CAD first, then Blender','designSha256':design_hash,
    'cadReportSha256':hashlib.sha256((ART/'cad-report.json').read_bytes()).hexdigest(),
    'generatorSha256':hashlib.sha256(Path(__file__).read_bytes()).hexdigest(),
    'blender':bpy.app.version_string,'meshes':len(meshes),'triangles':triangles,'bytes':out.stat().st_size,
    'glbSha256':hashlib.sha256(out.read_bytes()).hexdigest(),'boundsBlenderXYZ':bounds,'units':'metres',
    'origin':'Actual flat underside at zero; GLB +Y up.','rendered':False}

if args.sheet:
    scene.render.engine='BLENDER_WORKBENCH'
    scene.render.resolution_x=900;scene.render.resolution_y=720;scene.render.resolution_percentage=100
    scene.display.shading.light='STUDIO';scene.display.shading.color_type='VERTEX'
    scene.display.shading.show_shadows=True;scene.display.shading.show_cavity=True
    scene.display.shading.cavity_type='BOTH';scene.display.shading.show_object_outline=True
    scene.display.shading.object_outline_color=(.08,.07,.05)
    scene.world=bpy.data.worlds.new('Warm review background')
    scene.display.shading.background_type='WORLD';scene.world.color=(.8,.78,.7)
    camera_data=bpy.data.cameras.new('CAD model review');camera=bpy.data.objects.new('CAD model review',camera_data)
    scene.collection.objects.link(camera);scene.camera=camera;camera_data.type='ORTHO';camera_data.ortho_scale=.64
    files=[]
    for name,at in [('three-quarter',(.65,-.8,.65)),('top',(0,-.001,1)),('side',(.65,-.8,.12))]:
        camera.location=at;camera.rotation_euler=(Vector((0,0,.04))-camera.location).to_track_quat('-Z','Y').to_euler()
        scene.render.filepath=str(ART/('blender-'+name+'.png'));bpy.ops.render.render(write_still=True)
        files.append(Path(scene.render.filepath).name)
    report['rendered']=True;report['reviewImages']=files
    report['renderLimit']='Software Blender Workbench geometry/material review; actual World shader and roof view still required.'
(ART/'blender-report.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report))
