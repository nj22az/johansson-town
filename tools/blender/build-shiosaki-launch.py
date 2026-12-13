"""From the repository root:
blender -b -t 2 -noaudio -P tools/blender/build-shiosaki-launch.py

Each collection of parts starts on the same station lines as the synchronous
web loft. Weld the panels into an editable hull in Blender, soften machined
edges, then bake three identity-space batches with per-corner linear paint.
"""
import bpy, bmesh, json, subprocess
from pathlib import Path
from math import radians
root = Path(__file__).resolve().parents[2]
src = root / 'art/shiosaki-launch/launch.blend'
dst = root / 'assets/models/shiosaki/launch.glb'
parts = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', """
import {buildShiosakiLaunch} from './src/world/shiosaki-launch.js';
const pieces=[];
buildShiosakiLaunch((...args)=>pieces.push(args));
console.log(JSON.stringify(pieces));
"""], cwd=root))
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.unit_settings.system='METRIC'
sc.render.fps=30
sc.name='Shiosaki | Passenger launch'
sc['origin']='Stem -Y, port +X, deck .805 m above datum; sea -.105 m'
finishes={}
for name in ['paint','glass','lamps']:
    mat=bpy.data.materials.new(name)
    mat.use_nodes=True
    nodes=mat.node_tree.nodes
    colour=nodes.new('ShaderNodeVertexColor')
    colour.layer_name='Pigment'
    colour.location=(-540,320)
    shader=nodes.get('Principled BSDF')
    mat.node_tree.links.new(colour.outputs['Color'],shader.inputs['Base Color'])
    shader.inputs['Roughness'].default_value=.19 if name=='glass' else .72
    if name=='glass':
        shader.inputs['Alpha'].default_value=.46
        mat.diffuse_color=(.25,.55,.68,.46)
    finishes[name]=mat

batches={finish:[] for finish in finishes}
def make(label,finish,records,radius):
    points=[];faces=[];colours=[]
    for rgb,xyz in records:
        offset=len(points)
        points.extend((x,-z,y) for x,y,z in zip(*[iter(xyz)]*3))
        for i in range(offset,len(points),3):
            faces.append((i,i+1,i+2));colours.extend([*rgb,1]*3)
    mesh=bpy.data.meshes.new(label)
    mesh.from_pydata(points,[],faces)
    attr=mesh.color_attributes.new(name='Pigment',type='FLOAT_COLOR',domain='CORNER')
    attr.data.foreach_set('color',colours)
    mesh.color_attributes.active_color=attr
    bm=bmesh.new();bm.from_mesh(mesh)
    bmesh.ops.remove_doubles(bm,verts=bm.verts[:],dist=.00001)
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
    bm.to_mesh(mesh);bm.free();mesh.update()
    obj=bpy.data.objects.new(label,mesh)
    sc.collection.objects.link(obj)
    mesh.materials.append(finishes[finish])
    batches[finish].append(obj)
    if radius:
        mod=obj.modifiers.new('Soft edge | painted stock','BEVEL')
        mod.width=radius;mod.segments=2;mod.angle_limit=radians(55)
        mod.harden_normals=True
    return obj

sections={}
for label,finish,rgb,xyz in parts:
    sections.setdefault((label,finish),[]).append((rgb,xyz))
for (label,finish),records in sections.items():
    # Keep hull plating and window lights continuous. Machine the woodwork
    # and helm as individual stock so their round-overs stay independent.
    if label in ['Lofted hull','Life ring','Wheelhouse'] or finish!='paint':
        make(label+' | '+finish,finish,records,0)
    else:
        for record in records:
            radius={'Roof':.012,'Helm':.015,'Passenger benches':.007,'Sliding door':.005}.get(label,0)
            make(label,finish,[record],radius if len(record[1])==108 else 0)

for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            area.spaces.active.shading.color_type='VERTEX'
            area.spaces.active.region_3d.view_distance=11
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(src),compress=True)
for finish,objects in batches.items():
    bpy.ops.object.select_all(action='DESELECT')
    for o in objects:o.select_set(True)
    bpy.context.view_layer.objects.active=objects[0]
    bpy.ops.object.convert(target='MESH')
    if len(objects)>1:bpy.ops.object.join()
    bpy.context.active_object.name='Shiosaki_'+finish
bpy.ops.export_scene.gltf(filepath=str(dst),export_format='GLB',export_materials='NONE',
                          export_vertex_color='ACTIVE',export_yup=True,export_texcoords=False)
