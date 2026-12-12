"""Blender diagnostic renders of the authored model, separate from gameplay captures."""
import bpy, math, sys
from pathlib import Path
from mathutils import Vector
out=Path(sys.argv[sys.argv.index('--')+1]);out.mkdir(parents=True,exist_ok=True)
scene=bpy.context.scene
scene.render.engine='CYCLES';scene.cycles.samples=36;scene.cycles.use_denoising=False
scene.render.resolution_x=1200;scene.render.resolution_y=795;scene.render.resolution_percentage=100
def coord(x,y,z):return (x,-z,y)
def aim(o,p):o.rotation_euler=(Vector(coord(*p))-o.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add(location=coord(1.48,2.25,8.52));camera=bpy.context.object;scene.camera=camera
camera.data.lens=34;aim(camera,(9.06,1.62,13.07))
bpy.ops.mesh.primitive_plane_add(size=220,location=coord(8,.0,13))
ground=bpy.context.object;mat=bpy.data.materials.new('Neutral road for the isolated turnaround');mat.use_nodes=True
mat.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=(.165,.154,.133,1)
ground.data.materials.append(mat)
bpy.ops.object.light_add(type='SUN');sun=bpy.context.object
sun.rotation_euler=(math.radians(42),math.radians(-43),math.radians(-18))
sun.data.energy=2.3;sun.data.color=(1,.86,.73);sun.data.angle=math.radians(5)
scene.world.use_nodes=True;no=scene.world.node_tree.nodes
no.get('Background').inputs[0].default_value=(.52,.62,.75,1);no.get('Background').inputs[1].default_value=.67

scene.render.filepath=str(out/'Shiosaki-Net-Loft-Blender.png');bpy.ops.render.render(write_still=True)
camera.location=coord(4.2,1.88,12.41);camera.data.lens=35;aim(camera,(7.65,1.38,12.39))
scene.render.filepath=str(out/'Shiosaki-Net-Loft-Close.png');bpy.ops.render.render(write_still=True)
