"""Blender diagnostic renders of the authored model, separate from gameplay captures."""
import bpy, math, sys
from pathlib import Path
from mathutils import Vector
out=Path(sys.argv[sys.argv.index('--')+1]);out.mkdir(parents=True,exist_ok=True)
scene=bpy.context.scene
scene.render.engine='CYCLES';scene.cycles.samples=32;scene.cycles.use_denoising=False
scene.render.resolution_x=1200;scene.render.resolution_y=795;scene.render.resolution_percentage=100
def coord(x,y,z):return (x,-z,y)
def aim(o,p):o.rotation_euler=(Vector(coord(*p))-o.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add(location=coord(-1.32,2.1,7.53));camera=bpy.context.object;scene.camera=camera
camera.data.lens=37;aim(camera,(-7.23,1.76,11.31))
bpy.ops.mesh.primitive_plane_add(size=220,location=coord(-6,-.031,11.2))
ground=bpy.context.object;mat=bpy.data.materials.new('Neutral road for the isolated turnaround');mat.use_nodes=True
mat.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=(.165,.154,.133,1)
ground.data.materials.append(mat)
bpy.ops.object.light_add(type='SUN');sun=bpy.context.object
sun.rotation_euler=(math.radians(42),math.radians(-38),math.radians(-18))
sun.data.energy=2.3;sun.data.color=(1,.86,.73);sun.data.angle=math.radians(5)
scene.world.use_nodes=True;no=scene.world.node_tree.nodes
no.get('Background').inputs[0].default_value=(.52,.62,.75,1);no.get('Background').inputs[1].default_value=.67
for o in scene.objects:
    if o.get('part')=='Shutter':o.hide_render=True
scene.render.filepath=str(out/'Morning-Fish-Blender-Day.png');bpy.ops.render.render(write_still=True)
sun.data.energy=1.42;sun.data.color=(1,.56,.24);sun.rotation_euler=(math.radians(71),math.radians(-23),math.radians(-14))
no.get('Background').inputs[0].default_value=(.39,.45,.68,1);no.get('Background').inputs[1].default_value=.40
for o in scene.objects:
    if o.get('part')=='Shutter':o.hide_render=False
scene.render.filepath=str(out/'Morning-Fish-Blender-Closed.png');bpy.ops.render.render(write_still=True)
