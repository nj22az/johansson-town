"""Build the measured room (room.json) in Blender and export it as GLB for the game.

Run:  blender -b --factory-startup --python tools/room-from-photo/build_room.py -- <work_dir> [--name living-room]
      [--width 4.2] [--depth 3.6] [--height 2.4] [--soften 0.15] [--relief] [--render]
      (or `python3 build_room.py ...` with `pip install bpy`)
writes <work_dir>/<name>.glb                 the blockout: shell with openings, pieces as soft boxes, flat colours
       <work_dir>/<name>.blend               the same scene, to refine by hand
       <work_dir>/<name>-photo-relief.glb    (--relief) the photo as a coloured depth relief, for checking only
       <work_dir>/<name>-audit.json          sizes, counts, what was guessed
       <work_dir>/<name>-review.jpg          (--render) Cycles stills: from the photo's camera and from above

Conventions as the other interiors (tools/blender/build-tatami-home.py): metres, authored in Three's (x, y, z) and
exported glTF Y-up; named pieces; flat Principled colours, no photo textures in the game asset (the World is flat
cartoon, and real rooms are recorded as data, never copied: AGENTS.md, New Yokosuka). An unseen wall (behind the
photo's camera) can be given its true distance with --width/--depth; the seen wall on that axis stays where it is.
"""
import argparse, json, math, sys
from pathlib import Path
import bpy
from mathutils import Vector

ap = argparse.ArgumentParser()
ap.add_argument('work'); ap.add_argument('--name', default='room'); ap.add_argument('--width', type=float)
ap.add_argument('--depth', type=float); ap.add_argument('--height', type=float); ap.add_argument('--soften', type=float, default=0.15)
ap.add_argument('--relief', action='store_true'); ap.add_argument('--render', action='store_true')
ap.add_argument('--no-ceiling', action='store_true')
ap.add_argument('--scale', type=float, default=1.0, help='one photo cannot know true scale: e.g. 0.83 if a tatami reads 1.1 m')
a = ap.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:])
work = Path(a.work).resolve(); R = json.loads((work / 'room.json').read_text())

def _scale(r, k):
    if k == 1.0:
        return r
    r['size'] = {a_: v * k for a_, v in r['size'].items()}
    for o in r['openings']:
        for f in ('along', 'width', 'sill', 'height'):
            o[f] *= k
    for p in r['pieces']:
        p['centre'] = [v * k for v in p['centre']]; p['size'] = [v * k for v in p['size']]
    r['camera']['position'] = [v * k for v in r['camera']['position']]
    return r
R = _scale(R, a.scale)
W, D, H = R['size']['width_x'], R['size']['depth_z'], R['size']['height_y']
x0, x1, z0, z1 = -W / 2, W / 2, -D / 2, D / 2
notes = []
def resize(lo, hi, seen_lo, seen_hi, new, axis):
    if new is None:
        return lo, hi
    if not seen_hi:
        notes.append(f'{axis}: unseen max wall moved to make {new} m'); return lo, lo + new
    if not seen_lo:
        notes.append(f'{axis}: unseen min wall moved to make {new} m'); return hi - new, hi
    notes.append(f'{axis}: both walls seen; --{axis} {new} ignored (measured {hi - lo:.2f} m)'); return lo, hi
wl = R['walls']
x0, x1 = resize(x0, x1, wl['xmin']['seen'], wl['xmax']['seen'], a.width, 'width')
z0, z1 = resize(z0, z1, wl['zmin']['seen'], wl['zmax']['seen'], a.depth, 'depth')
if a.height:
    notes.append(f'height set to {a.height} m (measured {H:.2f})'); H = a.height
cx, cz = (x0 + x1) / 2, (z0 + z1) / 2           # recentre
x0, x1, z0, z1 = x0 - cx, x1 - cx, z0 - cz, z1 - cz
W, D = x1 - x0, z1 - z0

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; sc.unit_settings.system = 'METRIC'
def loc(v): return (v[0], -v[2], v[1])           # Three (x, y up, z) -> Blender (x, -z, y)

CREAM = (0.93, 0.89, 0.78)
def rgb(hexs, fallback):
    if not hexs:
        return fallback
    c = tuple(int(hexs[i:i + 2], 16) / 255 for i in (1, 3, 5))
    g = sum(c) / 3; k = a.soften                   # calmer: a little toward grey, then toward the World's cream
    return tuple((v * (1 - k) + g * k) * (1 - k / 2) + CREAM[i] * k / 2 for i, v in enumerate(c))
M = {}
def mat(name, c, rough=0.8, alpha=1.0):
    key = (name, tuple(round(v, 3) for v in c), alpha)
    if key in M:
        return M[key]
    lin = tuple(v ** 2.2 for v in c); m = bpy.data.materials.new(name); m.diffuse_color = (*lin, alpha); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*lin, 1); b.inputs['Roughness'].default_value = rough
    b.inputs['Alpha'].default_value = alpha
    if alpha < 1:
        m.surface_render_method = 'DITHERED'
    M[key] = m; return m

def box(name, size, centre, m, bevel=0.0, parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc(centre)); o = bpy.context.object; o.name = name
    o.scale = (size[0], size[2], size[1]); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.data.materials.append(m)
    if bevel:
        b = o.modifiers.new('soft edges', 'BEVEL'); b.width = bevel; b.segments = 2; bpy.ops.object.modifier_apply(modifier=b.name)
    if parent:
        o.parent = parent
    return o
def empty(name):
    o = bpy.data.objects.new(name, None); sc.collection.objects.link(o); return o

T = 0.10   # wall thickness
root = empty(a.name); shell = empty('shell'); shell.parent = root; pieces = empty('pieces'); pieces.parent = root
m_floor = mat('floor', rgb(R['floor']['colour'], (0.55, 0.42, 0.28)))
box('floor', (W + 2 * T, 0.08, D + 2 * T), (0, -0.04, 0), m_floor, parent=shell)
if not a.no_ceiling:
    box('ceiling', (W + 2 * T, 0.06, D + 2 * T), (0, H + 0.03, 0), mat('ceiling', rgb(R['ceiling']['colour'], (0.93, 0.91, 0.86))), parent=shell)
m_frame = mat('frame', (0.36, 0.25, 0.14)); m_glass = mat('glass', (0.65, 0.76, 0.72), 0.12, 0.19)
seen_cols = [w['colour'] for w in wl.values() if w['colour']]
for k, w in wl.items():
    col = rgb(w['colour'] or (seen_cols[0] if seen_cols else None), (0.85, 0.82, 0.72)); m = mat('wall', col)
    along_x = k.startswith('z')                      # walls at z = const run along x
    pos = {'xmin': x0, 'xmax': x1, 'zmin': z0, 'zmax': z1}[k]; out = -1 if k.endswith('min') else 1
    c_off = pos + out * T / 2; L = (W if along_x else D) + 2 * T
    # the wall's openings, in 'along' measured in the old centre's frame -> shift
    ops = []
    for o in R['openings']:
        if o['wall'] != k:
            continue
        u = o['along'] - (cx if along_x else cz)
        ops.append((u - o['width'] / 2, u + o['width'] / 2, o['sill'], min(H, o['sill'] + o['height']), o['kind']))
    ops.sort()
    def seg(name, u0, u1, v0, v1):
        if u1 - u0 < 0.01 or v1 - v0 < 0.01:
            return
        cu, cv = (u0 + u1) / 2, (v0 + v1) / 2
        size = (u1 - u0, v1 - v0, T) if along_x else (T, v1 - v0, u1 - u0)
        centre = (cu, cv, c_off) if along_x else (c_off, cv, cu)
        box(name, size, centre, m, parent=shell)
    u = -L / 2
    for i, (u0, u1, s, top, kind) in enumerate(ops):
        seg(f'wall {k}', u, u0, 0, H); seg(f'wall {k} below {kind}', u0, u1, 0, s); seg(f'wall {k} above {kind}', u0, u1, top, H)
        fu = (u0 + u1) / 2; fw, fh = u1 - u0, top - s
        for (du, dv, sw, sh) in ((-(fw / 2), fh / 2, 0.05, fh), (fw / 2, fh / 2, 0.05, fh), (0, fh, fw + 0.1, 0.05)) + (((0, 0, fw + 0.1, 0.05),) if kind == 'window' else ()):
            ce = (fu + du, s + dv, pos) if along_x else (pos, s + dv, fu + du)
            sz = (sw, sh, T * 1.3) if along_x else (T * 1.3, sh, sw)
            box(f'{kind} frame {k}-{i + 1}', sz, ce, m_frame, parent=shell)
        if kind == 'window':
            ce = (fu, s + fh / 2, pos) if along_x else (pos, s + fh / 2, fu)
            box(f'window glass {k}-{i + 1}', (fw, fh, 0.01) if along_x else (0.01, fh, fw), ce, m_glass, parent=shell)
        u = u1
    seg(f'wall {k}', u, L / 2, 0, H)

for p in R['pieces']:
    c = list(p['centre']); c[0] -= cx; c[2] -= cz
    o = box(f"{p['name']} ({p['kind']})", p['size'], c, mat(p['name'], rgb(p['colour'], (0.5, 0.4, 0.3))),
            bevel=min(0.02, min(p['size']) / 6), parent=pieces)
    o['kind_guess'] = p['kind']

blend = work / f'{a.name}.blend'; glb = work / f'{a.name}.glb'
bpy.ops.wm.save_as_mainfile(filepath=str(blend))
bpy.ops.export_scene.gltf(filepath=str(glb), export_format='GLB', export_yup=True, export_cameras=False, export_lights=False)
tris = sum(sum(len(pg.vertices) - 2 for pg in o.data.polygons) for o in sc.objects if o.type == 'MESH')

# ---- the photo as a coloured relief, in the same frame: to check the blockout against what the photo saw
relief_tris = 0
if a.relief:
    import numpy as np
    Z = np.load(work / 'room_points.npz'); G = Z['grid']; img = Z['image']; STEP = max(1, G.shape[1] // 320)
    g = G[::STEP, ::STEP].astype(float); c = img[::STEP, ::STEP]; ok = np.isfinite(g).all(-1); gh, gw = ok.shape
    g[..., 0] -= cx; g[..., 2] -= cz
    idx = -np.ones((gh, gw), int); idx[ok] = np.arange(ok.sum())
    verts = [loc(v) for v in g[ok]]; cam = np.array(R['camera']['position']); cam[0] -= cx; cam[2] -= cz
    dist = np.linalg.norm(g - cam, axis=-1); faces = []
    for y in range(gh - 1):
        for x in range(gw - 1):
            q = (idx[y, x], idx[y, x + 1], idx[y + 1, x + 1], idx[y + 1, x])
            if min(q) < 0:
                continue
            dd = (dist[y, x], dist[y, x + 1], dist[y + 1, x + 1], dist[y + 1, x])
            if max(dd) / min(dd) < 1.06:
                faces.append(q)
    me = bpy.data.meshes.new('photo relief'); me.from_pydata(verts, [], faces); me.update()
    ca = me.color_attributes.new('Col', 'BYTE_COLOR', 'POINT'); cols = c[ok] / 255.0
    for i, v in enumerate(cols):
        ca.data[i].color = (*(float(t) ** 2.2 for t in v), 1.0)
    ob = bpy.data.objects.new('photo relief', me)
    for o in list(sc.objects):
        bpy.data.objects.remove(o, do_unlink=True)
    sc.collection.objects.link(ob)
    rm = bpy.data.materials.new('photo'); rm.use_nodes = True; nt = rm.node_tree
    vc = nt.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'Col'
    nt.links.new(vc.outputs['Color'], nt.nodes['Principled BSDF'].inputs['Base Color']); me.materials.append(rm)
    bpy.ops.export_scene.gltf(filepath=str(work / f'{a.name}-photo-relief.glb'), export_format='GLB', export_yup=True)
    relief_tris = 2 * len(faces)
    bpy.ops.wm.open_mainfile(filepath=str(blend)); sc = bpy.context.scene

audit = {'name': a.name, 'glb': glb.name, 'triangles': tris, 'materials': len(M), 'size_m': [round(W, 3), round(H, 3), round(D, 3)],
         'pieces': [{'name': p['name'], 'kind_guess': p['kind'], 'size': p['size']} for p in R['pieces']],
         'openings': R['openings'], 'unseen_walls': [k for k, w in wl.items() if not w['seen']],
         'ceiling_seen': R['ceiling']['seen'], 'notes': notes, 'scale': a.scale, 'relief_triangles': relief_tris}

if a.render:
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 24; sc.cycles.device = 'CPU'; sc.render.resolution_x, sc.render.resolution_y = 640, int(640 / R['camera']['aspect'])
    sc.view_settings.view_transform = 'Standard'
    world = bpy.data.worlds.new('w'); sc.world = world; world.use_nodes = True; world.node_tree.nodes['Background'].inputs[1].default_value = 0.35
    lamp = bpy.data.objects.new('lamp', bpy.data.lights.new('lamp', 'POINT')); lamp.data.energy = 250; lamp.location = loc((R['camera']['position'][0] - cx, H - 0.25, R['camera']['position'][2] - cz)); sc.collection.objects.link(lamp)   # over the photo's camera: never inside a piece
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
    cam.data.sensor_fit = 'VERTICAL'; cam.data.angle = math.radians(R['camera']['fov_y_deg'])
    shots = []
    cpos = list(R['camera']['position']); cpos[0] -= cx; cpos[2] -= cz
    fwd = Vector(loc(R['camera']['forward']))
    for label, pos, look in (('photo camera', cpos, None), ('from above', (W * 0.15, H + 3.2, D * 0.9 + 1.2), (0, 0.3, 0))):
        for o in sc.objects:
            if o.name == 'ceiling' or o.name.startswith('wall zmax'):
                o.hide_render = label != 'photo camera'
        cam.location = loc(pos)
        d = fwd if look is None else (Vector(loc(look)) - Vector(loc(pos)))
        cam.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
        out = work / f'.{a.name}-{len(shots)}.png'; sc.render.filepath = str(out); bpy.ops.render.render(write_still=True); shots.append(out)
    try:
        from PIL import Image
        ims = [Image.open(s).convert('RGB') for s in shots]
        photo = work / 'photo.png'
        if photo.exists():
            ims.insert(0, Image.open(photo).convert('RGB').resize(ims[0].size))
        sheet = Image.new('RGB', (sum(i.width for i in ims), ims[0].height), 'white'); x = 0
        for i in ims:
            sheet.paste(i, (x, 0)); x += i.width
        sheet.save(work / f'{a.name}-review.jpg', quality=88)
        for s in shots:
            s.unlink()
        audit['review'] = f'{a.name}-review.jpg'
    except ImportError:
        audit['review'] = [str(s) for s in shots]

(work / f'{a.name}-audit.json').write_text(json.dumps(audit, indent=1))
print(f'{glb.name}: {tris} triangles, {len(M)} materials, {W:.2f} x {D:.2f} x {H:.2f} m' + (f'; notes: {notes}' if notes else ''))
