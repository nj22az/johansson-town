"""Build the editable Kitano terrain from the same metres, surfaces and faces as the game."""
import bpy, json, os, sys
from mathutils import Vector

survey, path, preview = sys.argv[sys.argv.index('--')+1:]
with open(survey) as stream:
    plan = json.load(stream)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
scene = bpy.context.scene
scene.unit_settings.system = 'METRIC'
scene.unit_settings.length_unit = 'METERS'
world = scene.world
world.use_nodes = True
world.node_tree.nodes.get('Background').inputs[0].default_value = (.61,.74,.92,1)
world.node_tree.nodes.get('Background').inputs[1].default_value = .42

def triplets(values):
    return [values[i:i+3] for i in range(0,len(values),3)]

def mesh(name, verts, faces):
    data=bpy.data.meshes.new(name)
    data.from_pydata(verts,[],faces)
    data.update()
    obj=bpy.data.objects.new(name,data)
    scene.collection.objects.link(obj)
    return obj

land=mesh('Kitano-jima • playable terrain',[(x,-z,y) for x,y,z in triplets(plan['xyz'])],
          triplets(plan['triangles']))
land['description']='Exact game triangle surface in metres, with west ferry apron and carved garden courts.'
land['landmark_coordinate_format']='Island local metres (u,v); Blender uses x=u, y=-v.'
land['shoreline_uv']=json.dumps(plan['shore'])
land['landmarks_uv']=json.dumps(plan['places'])
land['trail_lines_uv']=json.dumps(plan['trails'])
colour=land.data.color_attributes.new(name='Terrain pigment',type='FLOAT_COLOR',domain='POINT')
for sample,rgb in zip(colour.data,triplets(plan['rgb'])):
    sample.color=(*rgb,1)
for face in land.data.polygons:
    face.use_smooth=True
mat=bpy.data.materials.new('Game terrain pigment')
mat.use_nodes=True
nodes=mat.node_tree.nodes
v=nodes.new('ShaderNodeVertexColor')
v.layer_name=colour.name
bsdf=nodes.get('Principled BSDF')
bsdf.inputs['Roughness'].default_value=.92
mat.node_tree.links.new(v.outputs['Color'],bsdf.inputs['Base Color'])
land.data.materials.append(mat)

# A render-only ocean plane shows the real silhouette, not the outer grid.
sea=mesh('Review waterline',[(x,y,-.012) for x,y in [(-460,-460),(460,-460),(460,460),(-460,460)]],[(0,1,2,3)])
water=bpy.data.materials.new('Waterline • guide')
water.use_nodes=True
node=water.node_tree.nodes.get('Principled BSDF')
node.inputs['Base Color'].default_value=(.042,.24,.31,1)
node.inputs['Roughness'].default_value=.77
sea.data.materials.append(water)
sea.hide_set(True)
bpy.ops.object.light_add(type='SUN', location=(-70,50,100))
light=bpy.context.object
light.name='Afternoon review light'
light.rotation_euler=(Vector((10,-30,0))-light.location).to_track_quat('-Z','Y').to_euler()
light.data.energy=2.2
light.data.angle=.14
bpy.ops.object.camera_add(location=(1,119,164))
cam=bpy.context.object
cam.name='Coastline review'
cam.rotation_euler=(Vector((7,-34,3))-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.type='ORTHO'
cam.data.ortho_scale=164
scene.camera=cam
scene.render.engine='CYCLES'
scene.cycles.samples=24
scene.cycles.use_denoising=False
scene.render.resolution_x=1120
scene.render.resolution_y=780
scene.render.resolution_percentage=100
scene.render.filepath=preview
bpy.ops.object.select_all(action='DESELECT')
land.select_set(True)
bpy.context.view_layer.objects.active=land
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(path))
bpy.ops.render.render(write_still=True)
