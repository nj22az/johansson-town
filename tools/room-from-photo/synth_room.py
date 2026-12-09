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
a.add_argument('--res', default='480x360'); a.add_argument('--scene', default='simple', choices=('simple', 'cluttered')); a.add_argument('--fov', type=float, default=70)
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

if args.scene == 'simple':
    ROOM = dict(W=4.2, D=3.6, H=2.45); WIN = dict(wall='back', along=0.6, width=1.2, sill=0.9, height=1.0)
    TRUTH = [('table', (1.4, 0.74, 0.8), (-0.4, 0.37, -0.3), (120, 80, 45)),
             ('cabinet', (0.9, 1.8, 0.45), (-1.6, 0.9, -1.5), (90, 60, 40)),
             ('sofa', (1.8, 0.8, 0.85), (1.0, 0.4, 0.9), (80, 110, 95))]
    CLUTTER = []; cam_pos = (0.3, 1.45, 1.6)
else:
    # a lived-in room: furniture against the walls touching each other, things on top, a sofa whose side looks like a
    # low wall, a pendant lamp, and the camera's left wall out of frame
    ROOM = dict(W=3.8, D=4.6, H=2.4); WIN = dict(wall='right', along=-0.6, width=1.4, sill=0.8, height=1.1)
    TRUTH = [('low shelf', (1.6, 0.5, 0.42), (-0.2, 0.25, -2.09), (110, 75, 45)),
             ('bookcase', (0.8, 1.9, 0.35), (1.0, 0.95, -2.125), (95, 65, 40)),
             ('table', (1.0, 0.7, 0.7), (0.1, 0.35, -0.5), (130, 90, 55)),
             ('sofa', (0.9, 0.85, 2.0), (-1.4, 0.425, 0.2), (85, 105, 130))]
    CLUTTER = [('tv', (0.9, 0.55, 0.08), (-0.2, 0.775, -2.15), (30, 30, 30)),
               ('books', (0.6, 0.25, 0.25), (0.3, 0.625, -2.1), (160, 60, 50)),
               ('pendant', (0.35, 0.25, 0.35), (0.1, 1.85, -0.5), (240, 220, 160)),
               ('cord', (0.02, 0.3, 0.02), (0.1, 2.15, -0.5), (40, 40, 40))]
    cam_pos = (0.2, 1.5, 2.0)
W, D, H = ROOM['W'], ROOM['D'], ROOM['H']; t = 0.1
box('floor', (W + 2 * t, t, D + 2 * t), (0, -t / 2, 0), (150, 110, 70))
box('ceiling', (W + 2 * t, t, D + 2 * t), (0, H + t / 2, 0), (235, 232, 222))
wx, ww, ws, wh = WIN['along'], WIN['width'], WIN['sill'], WIN['height']
def wall_with_hole(name, axis_x, pos, L, rgb):
    # axis_x: the wall runs along x at z = pos; else along z at x = pos
    def b(n, u0, u1, v0, v1):
        if u1 - u0 > 0.001 and v1 - v0 > 0.001:
            cu, cv = (u0 + u1) / 2, (v0 + v1) / 2
            box(n, (u1 - u0, v1 - v0, t) if axis_x else (t, v1 - v0, u1 - u0), (cu, cv, pos) if axis_x else (pos, cv, cu), rgb)
    b(name + '-0', -L / 2, wx - ww / 2, 0, H); b(name + '-1', wx + ww / 2, L / 2, 0, H)
    b(name + '-below', wx - ww / 2, wx + ww / 2, 0, ws); b(name + '-above', wx - ww / 2, wx + ww / 2, ws + wh, H)
plain = {'back': ((W, H, t), (0, H / 2, -D / 2 - t / 2)), 'front': ((W, H, t), (0, H / 2, D / 2 + t / 2)),
         'left': ((t, H, D), (-W / 2 - t / 2, H / 2, 0)), 'right': ((t, H, D), (W / 2 + t / 2, H / 2, 0))}
for k, (sz, c) in plain.items():
    rgb = (210, 200, 175) if k in ('back', 'front') else (200, 192, 170)
    if k == WIN['wall']:
        axis_x = k in ('back', 'front'); wall_with_hole('wall-' + k, axis_x, c[2] if axis_x else c[0], W if axis_x else D, rgb)
    else:
        box('wall-' + k, sz, c, rgb)
if WIN['wall'] == 'back':
    box('outside', (30, 8, 0.2), (0, 2, -D / 2 - 3), (120, 160, 200))
else:
    box('outside', (0.2, 8, 30), (W / 2 + 3, 2, 0), (120, 160, 200))
for n, s_, c, rgb in TRUTH + CLUTTER:
    box(n, s_, c, rgb)

cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam)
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
(work / 'truth.json').write_text(json.dumps({'room': ROOM, 'window': WIN,
                                             'pieces': [dict(name=n, size=s, centre=c) for n, s, c, _ in TRUTH]}, indent=1))
print('wrote', work / 'read.npz', f'{mask.sum()} points')
