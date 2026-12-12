"""Static concourse contact shadows; run from repo root in headless Blender."""
from pathlib import Path
import bpy

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
sc.cycles.samples = 32
# Three local (+x, +y height, +z depth) to Blender (+x, -z, +y).
def box(x,y,z,w,h,d):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x,-z,y))
    bpy.context.object.scale = (w,d,h)

# Station column bases, wall edges and gates. Only static architecture goes in
# the atlas: trains, people and changes in sunlight are live in the game.
for i in range(4):
    z=26.98+i*3.48
    for x in [-2.7,2.7]:
        box(x,.16,z,.59,.32,.59)
        box(x,2.35,z,.31,4.6,.33)
for x in [-14.45,-9.6,-4.66,4.66,9.6,14.45]:
    box(x,.16,27.37,.42,.32,.42)
    box(x,2,27.37,.245,3.8,.245)
for x in [-8.6,8.6]:
    box(x,.53,28.17,11.3,1.06,.25)
    box(x,1.9,37.85,11.3,3.8,.22)
for x,z,d in [(-2.95,30.07,3.52),(-2.95,36.03,3.52),(2.95,33,9.7)]:
    box(x,1.9,z,.22,3.8,d)
for x in [-14.23,14.23]: box(x,1.9,33,.22,3.8,9.7)
# Contact under the station's forward roof posts. No directional shadow is
# baked; this stays valid at dusk and under rain.
verts=[(-16,-44.91,.026),(16,-44.91,.026),(16,-26,.026),(-16,-26,.026)]
mesh=bpy.data.meshes.new('Station apron')
mesh.from_pydata(verts,[],[(0,1,2,3)])
obj=bpy.data.objects.new('Station apron',mesh)
sc.collection.objects.link(obj)
uv=mesh.uv_layers.new(name='Apron Atlas')
for loop,coords in zip(uv.data,[(0,0),(1,0),(1,1),(0,1)]): loop.uv=coords
img=bpy.data.images.new('Shiosaki Apron AO',width=1024,height=608,alpha=False)
img.colorspace_settings.name='Non-Color'
mat=bpy.data.materials.new('AO only')
mat.use_nodes=True
mat.node_tree.nodes.clear()
nodes=mat.node_tree.nodes
links=mat.node_tree.links
oc=nodes.new('ShaderNodeAmbientOcclusion')
oc.inputs['Distance'].default_value=1.35
oc.samples=24
em=nodes.new('ShaderNodeEmission')
out=nodes.new('ShaderNodeOutputMaterial')
links.new(oc.outputs['AO'],em.inputs[0])
links.new(em.outputs[0],out.inputs[0])
target=nodes.new('ShaderNodeTexImage')
target.image=img
nodes.active=target
obj.data.materials.append(mat)
bpy.ops.object.select_all(action='DESELECT')
obj.select_set(True)
bpy.context.view_layer.objects.active=obj
bpy.ops.object.bake(type='EMIT',margin=0)
img.filepath_raw=str(Path('assets/textures/shiosaki/apron-contact.png').resolve())
img.file_format='PNG'
img.save()
