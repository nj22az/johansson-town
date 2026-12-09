"""A test room with known sizes, read as if by the depth model: writes <work_dir>/read.npz and truth.json.

Run:  python3 tools/room-from-photo/synth_room.py <work_dir> [--yaw 18] [--pitch -8] [--noise 0.01]
(needs `bpy`, e.g. `pip install bpy`). Ray-casts the scene from a camera, so the point map is exact before noise; the
noise is a relative depth error like a monocular model's. fit_room.py must give back the room within a few centimetres.
"""
import argparse, json, math, sys
from pathlib import Path
import numpy as np
import bpy
from mathutils import Vector, Matrix

a = argparse.ArgumentParser(); a.add_argument('work'); a.add_argument('--yaw', type=float, default=18)
a.add_argument('--pitch', type=float, default=-8); a.add_argument('--noise', type=float, default=0.01)
a.add_argument('--res', default='480x360'); a.add_argument('--fov', type=float, default=70)
args = a.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:])
work = Path(args.work); work.mkdir(parents=True, exist_ok=True)
Wd, Hd = (int(v) for v in args.res.split('x'))

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
COL = {}
# Three frame (x, y up, z) -> Blender (x, -z, y)
def loc(v): return (v[0], -v[2], v[1])
def box(name, size, centre, rgb):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc(centre)); o = bpy.context.object; o.name = name
    o.scale = (size[0], size[2], size[1]); bpy.ops.object.transform_apply(scale=True); COL[name] = np.array(rgb, float); return o

ROOM = dict(W=4.2, D=3.6, H=2.45)
W, D, H = ROOM['W'], ROOM['D'], ROOM['H']; t = 0.1
box('floor', (W + 2 * t, t, D + 2 * t), (0, -t / 2, 0), (150, 110, 70))
box('ceiling', (W + 2 * t, t, D + 2 * t), (0, H + t / 2, 0), (235, 232, 222))
# back wall (z = -D/2) with a window 1.2 wide, sill 0.9, 1.0 high, centred at x = 0.6
wx, ww, ws, wh = 0.6, 1.2, 0.9, 1.0
def wall_with_hole(name, z, rgb):
    left = (-W / 2, wx - ww / 2); right = (wx + ww / 2, W / 2)
    for i, (u0, u1) in enumerate((left, right)):
        box(f'{name}-{i}', (u1 - u0, H, t), ((u0 + u1) / 2, H / 2, z), rgb)
    box(f'{name}-below', (ww, ws, t), (wx, ws / 2, z), rgb)
    box(f'{name}-above', (ww, H - ws - wh, t), (wx, ws + wh + (H - ws - wh) / 2, z), rgb)
wall_with_hole('wall-back', -D / 2 - t / 2, (210, 200, 175))
box('outside', (8, 6, 0.2), (0, 2, -D / 2 - 3), (120, 160, 200))      # what the window looks out on
box('wall-front', (W, H, t), (0, H / 2, D / 2 + t / 2), (205, 198, 172))
box('wall-left', (t, H, D), (-W / 2 - t / 2, H / 2, 0), (200, 192, 170))
box('wall-right', (t, H, D), (W / 2 + t / 2, H / 2, 0), (200, 192, 170))
TRUTH = [
    ('table', (1.4, 0.74, 0.8), (-0.4, 0.37, -0.3), (120, 80, 45)),
    ('cabinet', (0.9, 1.8, 0.45), (-1.6, 0.9, -1.5), (90, 60, 40)),
    ('sofa', (1.8, 0.8, 0.85), (1.0, 0.4, 0.9), (80, 110, 95)),
]
for n, s, c, rgb in TRUTH:
    box(n, s, c, rgb)

cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam)
cam_pos = (0.3, 1.45, 1.6)
cam.location = loc(cam_pos)
cam.rotation_euler = (math.radians(90 + args.pitch), 0, math.radians(args.yaw))
bpy.context.view_layer.update()
dg = bpy.context.evaluated_depsgraph_get()
Mw = cam.matrix_world.copy(); Mi = Mw.inverted()

fx_px = (Wd / 2) / math.tan(math.radians(args.fov) / 2)
fx, fy = fx_px / Wd, fx_px / Hd
pts = np.full((Hd, Wd, 3), np.nan, np.float32); img = np.zeros((Hd, Wd, 3), np.uint8); mask = np.zeros((Hd, Wd), bool)
light = np.array([0.3, 0.8, 0.5]); light /= np.linalg.norm(light)
rng = np.random.default_rng(1)
origin = Mw.translation
for v in range(Hd):
    for u in range(Wd):
        d_cv = np.array([((u + .5) / Wd - .5) / fx, ((v + .5) / Hd - .5) / fy, 1.0])
        d_bl = Mw.to_3x3() @ Vector((d_cv[0], -d_cv[1], -d_cv[2]))
        hit, p, n, _, obj, _ = sc.ray_cast(dg, origin, d_bl.normalized())
        if not hit:
            continue
        pl = Mi @ p; pc = np.array([pl.x, -pl.y, -pl.z])
        # a depth model's error is mostly smooth (a gentle warp) with a little per-pixel jitter
        pc *= 1 + args.noise * (0.6 * np.sin(u / 53.0 + 0.7 * np.cos(v / 41.0)) + 0.05 * rng.standard_normal())
        pts[v, u] = pc; mask[v, u] = True
        base = COL.get(obj.name, np.array([128, 128, 128.0]))
        nn = np.array([n.x, n.z, -n.y]); shade = 0.75 + 0.25 * abs(float(nn @ light))
        img[v, u] = np.clip(base * shade + rng.normal(0, 4, 3), 0, 255)
K = np.array([[fx, 0, .5], [0, fy, .5], [0, 0, 1]], np.float32)
np.savez_compressed(work / 'read.npz', points=pts, mask=mask, image=img, intrinsics=K, source=np.array('synthetic'))
try:
    from PIL import Image; Image.fromarray(img).save(work / 'photo.png')
except ImportError:
    pass
(work / 'truth.json').write_text(json.dumps({'room': ROOM, 'window': dict(along=wx, width=ww, sill=ws, height=wh),
                                             'pieces': [dict(name=n, size=s, centre=c) for n, s, c, _ in TRUTH]}, indent=1))
print('wrote', work / 'read.npz', f'{mask.sum()} points')
