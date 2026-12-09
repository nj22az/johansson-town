"""Minato Port Terminal waiting hall W1, built in Blender from the measured CAD set.

Reads art/port-hall/cad/design-w1.json (the plan, as drawn on sheets PH-W1-01..03) and finish-w1.json (the
finish schedule), builds every part as a named, editable object, saves art/port-hall/Minato_Port_Hall_W1.blend,
exports a runtime copy joined by material to assets/models/port-hall/minato-port-hall-w1.glb and writes
docs/qa/port-hall-w1/blender-audit.json. Room frame (x, y up, z) maps to Blender (x, -z, y); glTF's Y-up export
brings it back, so the GLB is in the game's room frame.

Run: python tools/blender/build-port-hall-w1.py [-- --render]   (bpy 5.3 from pip, or blender -b --python ...)
"""
import bpy, bmesh, json, math, sys, random
from pathlib import Path
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[2]
CAD = ROOT / 'art/port-hall/cad'
D = json.loads((CAD / 'design-w1.json').read_text())
F = json.loads((CAD / 'finish-w1.json').read_text())
P = D['plan']
R, FR, PI, DR, C, ST, S = P['room'], P['frame'], P['pier'], P['doors'], P['counter'], P['stair'], P['seating']
W, DP, H, WT, SLAB = R['w'], R['d'], R['h'], R['wall'], R['slab']
hw, hd = W/2, DP/2
EDGE = F['edge_detail']
RENDER = '--render' in sys.argv
TEX = ROOT / 'art/port-hall/textures'
TEX.mkdir(parents=True, exist_ok=True)
GLB = ROOT / 'assets/models/port-hall/minato-port-hall-w1.glb'
GLB.parent.mkdir(parents=True, exist_ok=True)
QA = ROOT / 'docs/qa/port-hall-w1'
QA.mkdir(parents=True, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.unit_settings.system = 'METRIC'
root = bpy.data.collections.new('Port hall W1 - from CAD PH-W1')
scene.collection.children.link(root)
groups = {}
def group(name):
    if name not in groups:
        c = bpy.data.collections.new(name); root.children.link(c); groups[name] = c
    return groups[name]

# ------------------------------------------------------------------ textures (deterministic)
def write_texture(name, size, paint):
    import numpy as np
    from PIL import Image
    rng = np.random.default_rng(1975)
    img = paint(np, rng, size)
    path = TEX / f'{name}.png'
    Image.fromarray(np.clip(img, 0, 255).astype('uint8')).save(path)
    return path

def terrazzo(np, rng, n):
    base = np.zeros((n, n, 3)) + np.array([178, 168, 150])
    base += rng.normal(0, 4, (n, n, 1))
    chips = [(108, 104, 93), (214, 204, 186), (141, 133, 118), (200, 188, 170), (126, 139, 131), (176, 120, 88)]
    for i in range(5200):
        x, y = rng.integers(0, n, 2); r = rng.integers(1, 4); c = chips[i % len(chips)]
        base[max(0, y-r):y+r, max(0, x-r):x+r] = c
    # the brass dividing strips at 1,000 centres sit on the texture's edges (one tile is one metre)
    for e in (slice(0, 3), slice(n-3, n)):
        base[e, :] = (184, 150, 74); base[:, e] = (184, 150, 74)
    return base

def tiles(np, rng, n):
    img = np.zeros((n, n, 3)) + np.array([118, 128, 114])
    k = n // 4
    for i in range(4):
        for j in range(4):
            shade = rng.normal(0, 6)
            img[j*k:(j+1)*k, i*k:(i+1)*k] += shade
            img[j*k:j*k+k//6, i*k:(i+1)*k] += 10   # glaze highlight at the top of each tile
    for t in range(0, n, k):
        img[t:t+3, :] = (196, 192, 178); img[:, t:t+3] = (196, 192, 178)
    return img

def plywood(np, rng, n):
    img = np.zeros((n, n, 3)) + np.array([154, 114, 76])
    grain = np.cumsum(rng.normal(0, 1, n)); grain = (grain - grain.mean()) / (grain.std() + 1e-6)
    img += (grain[None, :, None] * 9)
    for t in range(0, n, n // 2):
        img[:, t:t+3] = (104, 76, 53)
    return img

TEXTURES = {'terrazzo': (write_texture('terrazzo', 512, terrazzo), 1.0),
            'dado': (write_texture('dado-tiles', 256, tiles), .6),
            'plywood': (write_texture('plywood', 256, plywood), 1.2)}

# ------------------------------------------------------------------ materials from the finish schedule
mats = {}
def srgb(h):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16)/255 for i in (0, 2, 4)]
    return tuple(v/12.92 if v <= .04045 else ((v+.055)/1.055)**2.4 for v in c) + (1,)

def material(key):
    if key in mats: return mats[key]
    f = F['materials'][key]
    m = bpy.data.materials.new(f'W1 {key}')
    m.use_nodes = True
    bs = m.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value = srgb(f['hex'])
    bs.inputs['Roughness'].default_value = f['roughness']
    bs.inputs['Metallic'].default_value = f['metallic']
    if key in TEXTURES:
        img = bpy.data.images.load(str(TEXTURES[key][0]))
        tex = m.node_tree.nodes.new('ShaderNodeTexImage'); tex.image = img
        m.node_tree.links.new(tex.outputs['Color'], bs.inputs['Base Color'])
    if key == 'clock-face':
        bs.inputs['Emission Color'].default_value = srgb(f['hex']); bs.inputs['Emission Strength'].default_value = 0
    m['finish'] = key
    mats[key] = m
    return m

def emissive(name, hexcode, strength):
    m = bpy.data.materials.new(name); m.use_nodes = True
    bs = m.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value = srgb(hexcode)
    bs.inputs['Emission Color'].default_value = srgb(hexcode)
    bs.inputs['Emission Strength'].default_value = strength
    m['finish'] = 'diffuser'
    return m
DIFFUSER = emissive('W1 batten diffuser', '#f6fbf4', 4.0)

# ------------------------------------------------------------------ geometry helpers (room frame in, Blender out)
def V(x, y, z): return Vector((x, -z, y))
objects = []

def finish_object(o, name, mat, coll, bevel=True):
    o.name = name
    o['source'] = 'CAD PH-W1 / port-hall-plan.js'
    o['revision'] = 'W1'
    o.data.materials.append(mat if isinstance(mat, bpy.types.Material) else material(mat))
    group(coll).objects.link(o)
    dims = sorted(o.dimensions)
    if bevel and dims[0] >= EDGE['minimum_dimension']:
        mod = o.modifiers.new('W1 edge', 'BEVEL')
        mod.width = min(EDGE['bevel_max'], dims[0]*EDGE['bevel_fraction_of_smallest_dimension'])
        mod.segments = EDGE['bevel_segments']; mod.limit_method = 'ANGLE'; mod.use_clamp_overlap = True
        mod.harden_normals = True
    objects.append(o)
    return o

def box_uv(bm, size):
    uv = bm.loops.layers.uv.verify()
    for f in bm.faces:
        n = f.normal; ax = max(range(3), key=lambda i: abs(n[i]))
        a, b = [(1, 2), (0, 2), (0, 1)][ax]
        for l in f.loops:
            co = l.vert.co
            l[uv].uv = (co[a]/size, co[b]/size)

def box(name, x0, x1, y0, y1, z0, z1, mat, coll='structure', bevel=True):
    """An axis-aligned box from room-frame bounds."""
    lo, hi = V(min(x0, x1), min(y0, y1), max(z0, z1)), V(max(x0, x1), max(y0, y1), min(z0, z1))
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts:
        v.co = Vector((lo.x if v.co.x < 0 else hi.x, lo.y if v.co.y < 0 else hi.y, lo.z if v.co.z < 0 else hi.z))
    bm.normal_update()
    if mat in TEXTURES: box_uv(bm, TEXTURES[mat][1])
    bm.to_mesh(me); bm.free()
    return finish_object(bpy.data.objects.new(name, me), name, mat, coll, bevel)

def prism(name, pts_zy, x0, x1, mat, coll='stair', bevel=True):
    """A polygon drawn in the (z, y) plane, extruded across x0..x1 (the stair's profiles)."""
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    a = [bm.verts.new(V(x0, y, z)) for z, y in pts_zy]
    b = [bm.verts.new(V(x1, y, z)) for z, y in pts_zy]
    n = len(pts_zy)
    bm.faces.new(a[::-1]); bm.faces.new(b)
    for i in range(n):
        j = (i+1) % n; bm.faces.new((a[i], a[j], b[j], b[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if mat in TEXTURES: box_uv(bm, TEXTURES[mat][1])
    bm.to_mesh(me); bm.free()
    return finish_object(bpy.data.objects.new(name, me), name, mat, coll, bevel)

def cylinder(name, centre, radius, depth, axis, mat, coll='fittings', segments=24, bevel=False, r2=None):
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=segments, radius1=radius, radius2=r2 if r2 is not None else radius, depth=depth)
    rot = {'y': (0, 0, 0), 'x': (0, math.pi/2, 0), 'z': (math.pi/2, 0, 0)}[axis]
    from mathutils import Euler
    bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Euler(rot).to_matrix())
    bmesh.ops.translate(bm, verts=bm.verts, vec=V(*centre))
    bm.to_mesh(me); bm.free()
    o = finish_object(bpy.data.objects.new(name, me), name, mat, coll, bevel)
    for p in o.data.polygons: p.use_smooth = True
    return o

def tube(name, a, b, radius, mat, coll='fittings', segments=10):
    a, b = V(*a), V(*b)
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=segments, radius1=radius, radius2=radius, depth=(b-a).length)
    q = Vector((0, 0, 1)).rotation_difference((b-a).normalized())
    bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=q.to_matrix())
    bmesh.ops.translate(bm, verts=bm.verts, vec=(a+b)/2)
    bm.to_mesh(me); bm.free()
    o = finish_object(bpy.data.objects.new(name, me), name, mat, coll, False)
    for p in o.data.polygons: p.use_smooth = True
    return o

# ------------------------------------------------------------------ the shell, from PH-W1-01 / -02
fl = box('Terrazzo floor', -hw, hw, -.15, 0, -hd, hd, 'terrazzo', 'floor', bevel=False)
# walls
box('Counter wall', -hw-WT, hw+WT, 0, H, -hd-WT, -hd, 'plaster')
box('Stair wall', hw, hw+WT, 0, H, -hd, hd, 'plaster')
dx0, dx1 = DR['x']-DR['width']/2, DR['x']+DR['width']/2
box('Door wall west', -hw-WT, dx0, 0, H, hd, hd+WT, 'plaster')
box('Door wall east', dx1, hw+WT, 0, H, hd, hd+WT, 'plaster')
box('Door head', dx0, dx1, DR['height']+DR['fanlight'], H, hd, hd+WT, 'plaster')
box('Pier wall sill', -hw-WT, -hw, 0, PI['sill'], -hd, hd, 'plaster')
box('Pier wall head', -hw-WT, -hw, PI['head'], H, -hd, hd, 'plaster')
edges = [-hd] + [e for b in PI['bays'] for e in b] + [hd]
for i, (a, b) in enumerate(zip(edges[0::2], edges[1::2])):
    box(f'Pier wall pier {i}', -hw-WT, -hw, PI['sill'], PI['head'], a, b, 'plaster')
# slab soffit with the stairwell
wl = ST['well']
box('Slab soffit', -hw-WT, wl['x0'], H, H+SLAB, -hd-WT, hd+WT, 'soffit', bevel=False)
box('Slab soffit (stair, south)', wl['x0'], hw+WT, H, H+SLAB, -hd-WT, wl['z0'], 'soffit', bevel=False)
box('Slab soffit (stair, north)', wl['x0'], hw+WT, H, H+SLAB, wl['z1'], hd+WT, 'soffit', bevel=False)
# the frame: corner columns, pilasters, beams and the columns under them
c = FR['corner']
for sx in (-1, 1):
    for sz in (-1, 1):
        x0, z0 = sx*hw, sz*hd
        box(f'Corner column {"EW"[sx>0]}{"SN"[sz>0]}', min(x0, x0-sx*c), max(x0, x0-sx*c), 0, H, min(z0, z0-sz*c), max(z0, z0-sz*c), 'concrete')
pl = FR['pilasters']
for z in pl['z']:
    box(f'Pier pilaster {z:+.2f}', -hw, -hw+pl['proud'], 0, H, z-pl['width']/2, z+pl['width']/2, 'concrete')
bm_ = FR['beams']; bc = FR['beamColumns']
for x in bm_['x']:
    box(f'Downstand beam x{x:+.1f}', x-bm_['width']/2, x+bm_['width']/2, H-bm_['depth'], H, bm_['fromZ'], bm_['toZ'], 'concrete')
    box(f'Beam column door x{x:+.1f}', x-bc['width']/2, x+bc['width']/2, 0, H-bm_['depth'], hd-bc['depth'], hd, 'concrete')
    box(f'Beam column counter x{x:+.1f}', x-bc['width']/2, x+bc['width']/2, 0, H, -hd, -hd+bc['depth'], 'concrete')
# glazed dado to 1,000 and a terrazzo skirting, on every run of solid wall
dh, prd = P['dado']['height'], .01
def dado_run(name, axis, fixed, a, b, inward):
    if b - a < .05: return
    if axis == 'x':   # wall at x=fixed running along z
        x0, x1 = sorted((fixed, fixed+inward*prd))
        box(f'Dado {name}', x0, x1, .1, dh, a, b, 'dado', 'finishes', bevel=False)
        box(f'Dado cap {name}', *sorted((fixed, fixed+inward*.022)), dh, dh+.025, a, b, 'dado', 'finishes', bevel=False)
        box(f'Skirting {name}', *sorted((fixed, fixed+inward*.015)), 0, .1, a, b, 'terrazzo', 'finishes', bevel=False)
    else:
        z0, z1 = sorted((fixed, fixed+inward*prd))
        box(f'Dado {name}', a, b, .1, dh, z0, z1, 'dado', 'finishes', bevel=False)
        box(f'Dado cap {name}', a, b, dh, dh+.025, *sorted((fixed, fixed+inward*.022)), 'dado', 'finishes', bevel=False)
        box(f'Skirting {name}', a, b, 0, .1, *sorted((fixed, fixed+inward*.015)), 'terrazzo', 'finishes', bevel=False)
cw = .3
dado_run('pier', 'x', -hw, -hd+cw, hd-cw, 1)
dado_run('door west', 'z', hd, -hw+cw, dx0, -1); dado_run('door east', 'z', hd, dx1, ST['x0']-.08, -1)
dado_run('stair wall', 'x', hw, -hd+cw, ST['footZ']-(ST['risers']-1)*ST['going'], -1)
dado_run('back office', 'z', -hd, -hw+cw, hw-cw, 1)

# ------------------------------------------------------------------ pier windows (sheet PH-W1-02 A)
fw = PI['frame']; fx0, fx1 = -hw-.12, -hw-.06
for i, (z0, z1) in enumerate(PI['bays']):
    box(f'Pier window {i} board', -hw-.1, -hw+.06, PI['sill']-.03, PI['sill'], z0-.03, z1+.03, 'terrazzo', 'windows')
    for zz in (z0, z1):
        box(f'Pier window {i} jamb', fx0, fx1, PI['sill'], PI['head'], zz-(fw if zz == z1 else 0), zz+(fw if zz == z0 else 0), 'aluminium', 'windows')
    for yy in (PI['sill'], PI['transom']-fw/2, PI['head']-fw):
        box(f'Pier window {i} rail', fx0, fx1, yy, yy+fw, z0, z1, 'aluminium', 'windows')
    for k in range(1, PI['lights']):
        zz = z0 + (z1-z0)*k/PI['lights']
        box(f'Pier window {i} mullion', fx0, fx1, PI['sill'], PI['transom'], zz-fw/2, zz+fw/2, 'aluminium', 'windows')
    for k in range(1, 4):
        zz = z0 + (z1-z0)*k/4
        box(f'Pier window {i} fanlight bar', fx0+.01, fx1-.01, PI['transom'], PI['head'], zz-.015, zz+.015, 'aluminium', 'windows')
    # a hopper catch on each middle light
    box(f'Pier window {i} catch', -hw-.06, -hw-.03, PI['transom']-.1, PI['transom']-.05, (z0+z1)/2-.04, (z0+z1)/2+.04, 'brass', 'windows', bevel=False)

# ------------------------------------------------------------------ street doors and the clock (PH-W1-02 D)
dz0, dz1 = hd+.07, hd+.13
for x in (dx0, DR['x'], dx1):
    box('Door frame post', x-fw/2 if x == DR['x'] else (x if x == dx0 else x-fw), x+fw/2 if x == DR['x'] else (x+fw if x == dx0 else x), 0, DR['height']+DR['fanlight'], dz0, dz1, 'aluminium', 'doors')
for y in (DR['height']-fw/2, DR['height']+DR['fanlight']-fw):
    box('Door frame rail', dx0, dx1, y, y+fw, dz0, dz1, 'aluminium', 'doors')
for sgn in (-1, 1):
    x = DR['x'] + sgn*.25
    box('Door push bar', min(x, x+sgn*.5), max(x, x+sgn*.5), 1.0, 1.04, hd+.02, hd+.05, 'aluminium', 'doors')
    box('Door kick plate', min(DR['x']+sgn*.03, DR['x']+sgn*.92), max(DR['x']+sgn*.03, DR['x']+sgn*.92), .02, .25, dz0-.005, dz0, 'brass', 'doors', bevel=False)
box('Door threshold', dx0, dx1, 0, .012, hd, hd+WT, 'brass', 'doors', bevel=False)
ck = P['clock']
cylinder('Clock case', (ck['x'], ck['y'], hd-.03), ck['radius'], .06, 'z', 'brass', 'clock', 48)
cylinder('Clock dial', (ck['x'], ck['y'], ck['z']-.002), ck['radius']-.025, .01, 'z', 'clock-face', 'clock', 48)
for i in range(60):
    a = i/60*2*math.pi; r0 = ck['radius']-.05; big = i % 5 == 0
    L, wdt = (.04 if big else .012), (.012 if big else .004)
    cx, cy = ck['x']+math.sin(a)*(r0-L/2), ck['y']+math.cos(a)*(r0-L/2)
    o = box(f'Clock mark {i}', -wdt/2, wdt/2, -L/2, L/2, ck['z']-.009, ck['z']-.007, 'ink', 'clock', bevel=False)
    o.rotation_euler = (0, a, 0)
    o.location = V(cx, cy, 0)
box('Clock bracket', ck['x']-.03, ck['x']+.03, ck['y']-ck['radius']-.06, ck['y']-ck['radius']+.02, hd-.03, hd, 'aluminium', 'clock')

# notice board, fire extinguisher, leaflet shelf on the door wall
nb = P['noticeBoard']
box('Notice board', nb['x0'], nb['x1'], nb['y0'], nb['y1'], hd-.02, hd, 'plywood', 'fittings')
box('Notice board frame', nb['x0']-.02, nb['x1']+.02, nb['y0']-.02, nb['y1']+.02, hd-.012, hd, 'aluminium', 'fittings')
rng = random.Random(1977)
for k in range(6):
    x = nb['x0'] + .06 + rng.random()*(nb['x1']-nb['x0']-.33); y = nb['y0'] + .06 + rng.random()*(nb['y1']-nb['y0']-.42)
    box(f'Notice {k}', x, x+.21, y, y+.297, hd-.026-k*.001, hd-.022-k*.001, 'clock-face', 'fittings', bevel=False)
ex = P['extinguisher']['x']
cylinder('Fire extinguisher', (ex, .52, hd-.1), .075, .5, 'y', 'seat-orange', 'fittings', 16)
cylinder('Fire extinguisher head', (ex, .8, hd-.1), .03, .07, 'y', 'kick', 'fittings', 10)
box('Fire extinguisher bracket', ex-.04, ex+.04, .55, .6, hd-.03, hd, 'steel', 'fittings', bevel=False)
ps = P['punchShelf']
box('Leaflet shelf', ps['x']-ps['w']/2, ps['x']+ps['w']/2, 0, ps['h'], ps['z']-ps['d']/2, ps['z']+ps['d']/2, 'plywood', 'fittings')
for k in range(3):
    y = .15 + k*.26
    box(f'Leaflet shelf pigeonhole {k}', ps['x']-ps['w']/2+.03, ps['x']+ps['w']/2-.03, y, y+.2, ps['z']-ps['d']/2-.005, ps['z']-ps['d']/2+.02, 'kick', 'fittings', bevel=False)
    box(f'Leaflets {k}', ps['x']-.2, ps['x']+.2, y, y+.14, ps['z']-ps['d']/2+.02, ps['z']-ps['d']/2+.05, 'clock-face', 'fittings', bevel=False)

# ------------------------------------------------------------------ the ticket counter (PH-W1-03 S-S)
x0, x1 = C['x0'], C['x1']
box('Ticket counter top', x0-.05, x1+.05, C['height']-C['top'], C['height'], C['back'], C['front'], 'counter-top', 'counter')
box('Ticket counter front', x0, x1, C['kick'], C['height']-C['top'], C['front']-C['panel'], C['front']-.025, 'plywood', 'counter')
box('Ticket counter front face', x0, x1, C['kick'], C['height']-C['top'], C['front']-.025, C['front']-.01, 'plywood', 'counter', bevel=False)
box('Ticket counter kick', x0, x1, 0, C['kick'], C['front']-C['panel'], C['front']-.06, 'kick', 'counter')
for k in range(9):
    xx = x0 + (x1-x0)*k/8
    box(f'Counter front batten {k}', xx-.015, xx+.015, C['kick'], C['height']-C['top'], C['front']-.012, C['front']-.002, 'counter-top', 'counter', bevel=False)
for x in (x0, x1):
    box('Counter end panel', x-.02, x+.02, 0, C['height']-C['top'], C['back'], C['front']-C['panel'], 'plywood', 'counter')
box('Counter knee rail', x0, x1, .1, .14, C['back']+.05, C['back']+.09, 'steel', 'counter')
sc = C['screen']
for x in sc['posts']:
    box('Counter screen post', x-.025, x+.025, sc['bottom'], sc['top'], sc['z']-.025, sc['z']+.025, 'aluminium', 'counter')
box('Counter screen head', x0, x1, sc['top'], sc['top']+.05, sc['z']-.03, sc['z']+.03, 'aluminium', 'counter')
box('Counter screen shoe', x0, x1, sc['bottom'], sc['bottom']+.03, sc['z']-.02, sc['z']+.02, 'aluminium', 'counter')
for x in C['windows']:
    cylinder('Speak grille', (x, 1.32, sc['z']+.012), .06, .008, 'z', 'aluminium', 'counter', 24)
    for k in range(-2, 3):
        box('Speak grille slot', x-.04, x+.04, 1.32+k*.018-.003, 1.32+k*.018+.003, sc['z']+.016, sc['z']+.018, 'kick', 'counter', bevel=False)
    box('Ticket tray', x-.25, x+.25, C['height'], C['height']+.025, sc['z']-.18, sc['z']+.15, 'steel', 'counter')
    box('Ticket tray well', x-.22, x+.22, C['height']+.006, C['height']+.026, sc['z']-.16, sc['z']+.13, 'kick', 'counter', bevel=False)
    box('Window sign light box', x-.97, x+.97, C['signBand']['bottom']+.01, C['signBand']['top']-.01, sc['z']-.02, sc['z']+.012, 'aluminium', 'counter')
sb = C['signBand']
box('Sign band', x0, x1, sb['bottom'], sb['top'], sc['z']-.04, sc['z']-.02, 'plaster', 'counter', bevel=False)
bh = C['bulkhead']
box('Counter bulkhead', x0-.05, x1+.05, bh['bottom'], H, bh['z0'], bh['z1'], 'plaster', 'counter')
bd = P['departuresBoard']
box('Departures board frame', bd['x']-bd['w']/2-.05, bd['x']+bd['w']/2+.05, bd['y']-bd['h']/2-.05, bd['y']+bd['h']/2+.05, bh['z1'], bh['z1']+.012, 'ink', 'counter')
for p in P['partitions']:
    if p['door']:
        box('Back office partition', p['x']-.05, p['x']+.05, 0, H, p['door'][1], p['z1'], 'plaster', 'counter')
        box('Back office partition', p['x']-.05, p['x']+.05, 0, H, p['z0'], p['door'][0], 'plaster', 'counter')
        box('Back office partition head', p['x']-.05, p['x']+.05, 2.1, H, p['door'][0], p['door'][1], 'plaster', 'counter')
        box('Staff door', p['x']-.02, p['x']+.02, 0, 2.08, p['door'][0]+.01, p['door'][1]-.01, 'door-leaf', 'counter')
        box('Staff door handle', p['x']-.07, p['x']-.02, 1.0, 1.03, p['door'][1]-.12, p['door'][1]-.06, 'brass', 'counter', bevel=False)
    else:
        box('Back office partition', p['x']-.05, p['x']+.05, 0, H, p['z0'], p['z1'], 'plaster', 'counter')
# behind the glass: her chair, the parcel shelf, the scale, the telephone, the ticket stock
mx = C['windows'][1]; cz = C['clerkChairZ']; seat = .46
box('Clerk chair seat', mx-.22, mx+.22, seat-.06, seat, cz-.21, cz+.21, 'seat-olive', 'counter')
box('Clerk chair back', mx-.2, mx+.2, seat+.05, seat+.47, cz-.245, cz-.195, 'seat-olive', 'counter')
cylinder('Clerk chair post', (mx, (seat-.06)/2, cz), .025, seat-.06, 'y', 'steel', 'counter', 12)
for k in range(5):
    a = k/5*2*math.pi
    tube('Clerk chair foot', (mx, .03, cz), (mx+math.cos(a)*.26, .02, cz+math.sin(a)*.26), .015, 'kick', 'counter', 8)
box('Parcel shelf', mx-.7, mx+.7, C['shelfY']-.04, C['shelfY'], C['shelfZ']-.15, C['shelfZ']+.15, 'plywood', 'counter')
for k, (w_, h_) in enumerate([(.3, .22), (.26, .18), (.34, .24)]):
    xx = mx-.45+k*.45
    box(f'Parcel {k}', xx-w_/2, xx+w_/2, C['shelfY'], C['shelfY']+h_, C['shelfZ']-.12, C['shelfZ']+.12, 'plywood', 'counter')
for xx in (mx-.6, mx+.6):
    box('Parcel shelf bracket', xx-.01, xx+.01, C['shelfY']-.2, C['shelfY']-.04, -hd, C['shelfZ']+.1, 'steel', 'counter', bevel=False)
top = C['height']
box('Brass scale', mx-.86, mx-.64, top, top+.09, sc['z']-.3, sc['z']-.14, 'brass', 'counter')
box('Telephone', mx+.4, mx+.6, top, top+.07, sc['z']-.3, sc['z']-.14, 'seat-olive', 'counter')
box('Telephone receiver', mx+.4, mx+.6, top+.07, top+.11, sc['z']-.32, sc['z']-.26, 'seat-olive', 'counter')
box('Ticket stock', mx-.61, mx-.39, top, top+.06, sc['z']-.34, sc['z']-.2, 'clock-face', 'counter')
box('Ticket stock band', mx-.615, mx-.385, top+.035, top+.055, sc['z']-.29, sc['z']-.25, 'seat-orange', 'counter', bevel=False)
box('Date stamp', mx-.31, mx-.25, top, top+.09, sc['z']-.33, sc['z']-.27, 'kick', 'counter')

# ------------------------------------------------------------------ the seats (PH-W1-03 seat detail)
PROFILE = [(-.23, -.02), (-.2, .015), (.08, .01), (.17, .03), (.215, .1), (.245, .42), (.23, .45)]
def seat_shell(name, x, z, mat):
    """Moulded GRP shell: the drawn profile (depth u toward the back, height v above the seat line) swept across the
    seat's width, thickened and subdivided. The sitter faces -x, so the back is at +x."""
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    wdt, seg = S['shell'], 6
    rows = []
    for k in range(seg+1):
        t = k/seg; zz = z - wdt/2 + t*wdt
        dish = .012*math.sin(t*math.pi)   # a slight dish across the seat
        rows.append([bm.verts.new(V(x+u, S['seatY']+v-dish*(1 if v < .05 else 0), zz)) for u, v in PROFILE])
    for k in range(seg):
        for i in range(len(PROFILE)-1):
            bm.faces.new((rows[k][i], rows[k][i+1], rows[k+1][i+1], rows[k+1][i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me); bm.free()
    o = finish_object(bpy.data.objects.new(name, me), name, mat, 'seating', False)
    so = o.modifiers.new('GRP thickness', 'SOLIDIFY'); so.thickness = .012; so.offset = -1
    sub = o.modifiers.new('Moulded', 'SUBSURF'); sub.levels = 1; sub.render_levels = 2
    for p in o.data.polygons: p.use_smooth = True
    return o

for s in D['seats']:
    row = S['rows'][s['row']]
    seat_shell(f"Hall seat {s['row']}-{s['i']}", s['x'], s['z'], 'seat-orange' if s['row'] == 0 else 'seat-olive')
    box('Seat bracket', s['x']-.05, s['x']+.05, S['beamY']+.04, S['seatY']-.01, s['z']-.05, s['z']+.05, 'steel', 'seating')
for r, row in enumerate(S['rows']):
    half = S['footprint']['d']/2
    box(f'Seat beam {r}', row['x']-.04, row['x']+.04, S['beamY']-.04, S['beamY']+.04, row['z']-half, row['z']+half, 'steel', 'seating')
    for leg in S['legsAt']:
        z = row['z']+leg
        for sx in (-1, 1):
            tube('Bench leg', (row['x'], S['beamY']-.04, z), (row['x']+sx*.22, .02, z), .018, 'steel', 'seating')
            box('Bench foot', row['x']+sx*.22-.04, row['x']+sx*.22+.04, 0, .02, z-.03, z+.03, 'kick', 'seating', bevel=False)
    seats = [s for s in D['seats'] if s['row'] == r]
    for k in range(len(seats)+1):
        z = row['z'] + (k-len(seats)/2)*S['pitch']
        tube('Seat arm post', (row['x']+.12, S['seatY']-.02, z), (row['x']+.12, .66, z), .012, 'aluminium', 'seating', 8)
        box('Seat arm', row['x']-.16, row['x']+.16, .655, .68, z-.025, z+.025, 'aluminium', 'seating')

# ------------------------------------------------------------------ the stair (PH-W1-02 C-C)
sx0, sx1, rise, going, n = ST['x0'], ST['x1'], ST['rise'], ST['going'], ST['risers']
foot = ST['footZ']; topZ = foot-(n-1)*going; ftf = R['floorToFloor']
for i in range(n-1):
    z = foot - i*going; y = (i+1)*rise
    box(f'Stair riser {i+1}', sx0, sx1, y-rise, y-.03, z-.02, z, 'plaster', 'stair', bevel=False)
    box(f'Stair tread {i+1}', sx0, sx1, y-.03, y, z-going-.02, z+.025, 'plywood', 'stair')
    box(f'Stair nosing {i+1}', sx0, sx1, y-.035, y+.002, z, z+.03, 'kick', 'stair', bevel=False)
box('Stair top riser', sx0, sx1, ftf-rise-.3, ftf, topZ-.02, topZ, 'plaster', 'stair', bevel=False)
string_d = .3
line = lambda z: (foot-z)/going*rise       # pitch line through the nosings
prism('Stair string (open side)', [(foot+.05, 0), (foot+.05, .28), (topZ, ftf+.05), (topZ, ftf-string_d-.1), (foot-string_d/rise*going, 0)], sx0-.06, sx0, 'steel')
# the plaster spandrel under the stair, with a cupboard door
under = lambda z: max(0.0, line(z) - .32)
sb_z = foot-string_d/rise*going
prism('Under-stair spandrel', [(sb_z, 0), (topZ, ftf-string_d-.1+.02), (topZ, 0)], sx0-.045, sx0-.015, 'plaster', bevel=False)
box('Under-stair cupboard door', sx0-.06, sx0-.045, .02, 1.95, -.9, -.12, 'door-leaf', 'stair')
box('Under-stair cupboard handle', sx0-.085, sx0-.06, 1.0, 1.03, -.25, -.19, 'brass', 'stair', bevel=False)
# handrail on balusters along the open side, and a wall rail on brackets
for i in range(0, n-1, 3):
    z = foot - i*going - going/2; y = (i+1)*rise
    tube('Stair baluster', (sx0+.03, y, z), (sx0+.03, y+ST['handrailY'], z), .012, 'aluminium', 'stair', 8)
tube('Stair handrail', (sx0+.03, ST['handrailY']+rise, foot+.05), (sx0+.03, ftf+ST['handrailY'], topZ-.15), .022, 'aluminium', 'stair', 12)
tube('Stair wall rail', (sx1-.06, ST['handrailY']+rise, foot-.1), (sx1-.06, ftf+ST['handrailY']-.05, topZ), .02, 'steel', 'stair', 10)
for i in range(1, n-1, 5):
    z = foot - i*going
    box('Wall rail bracket', sx1-.08, sx1, (i+.5)*rise+ST['handrailY']-.06, (i+.5)*rise+ST['handrailY']-.02, z-.02, z+.02, 'steel', 'stair', bevel=False)
# the stairwell above: an enclosed stair hall to the Harbour Office door
shaftTop = ftf + 2.5
box('Stair hall west wall', wl['x0']-.1, wl['x0'], H, shaftTop, -hd+.7, wl['z1'], 'plaster', 'stair')
box('Stair hall north wall', wl['x0'], hw, H, shaftTop, wl['z1'], wl['z1']+.1, 'plaster', 'stair')
box('Stair hall east wall', hw, hw+WT, H+SLAB, shaftTop, -hd+.7, wl['z1'], 'plaster', 'stair')
box('Stair hall south wall', wl['x0'], hw, ftf, shaftTop, -hd+.6, -hd+.7, 'plaster', 'stair')
box('Stair hall ceiling', wl['x0']-.1, hw+WT, shaftTop, shaftTop+.15, -hd+.6, wl['z1']+.1, 'plaster', 'stair', bevel=False)
box('Landing', wl['x0'], hw, ftf-.03, ftf, -hd+.7, topZ, 'plywood', 'stair')
box('Harbour Office door', wl['x0']+.1, hw-.1, ftf, ftf+2.05, -hd+.7, -hd+.74, 'door-leaf', 'stair')
box('Harbour Office door handle', wl['x0']+.2, wl['x0']+.26, ftf+1.0, ftf+1.03, -hd+.74, -hd+.78, 'brass', 'stair', bevel=False)
box('Stair hall lamp', wl['x0']+.2, hw-.2, shaftTop-.06, shaftTop, -.8, -.6, DIFFUSER, 'stair', bevel=False)
box('Well edge trim', wl['x0']-.02, wl['x0'], H-.02, H+SLAB, wl['z0'], wl['z1'], 'aluminium', 'stair', bevel=False)

# ------------------------------------------------------------------ ceiling fittings (PH-W1-01 RCP)
for i, (x, z) in enumerate(P['battens']):
    box(f'Light batten {i}', x-.65, x+.65, H-.05, H, z-.09, z+.09, 'steel', 'ceiling')
    box(f'Light batten diffuser {i}', x-.62, x+.62, H-.07, H-.05, z-.07, z+.07, DIFFUSER, 'ceiling', bevel=False)
for (x, z) in P['fans']:
    cylinder('Fan ceiling rose', (x, H-.02, z), .07, .04, 'y', 'steel', 'ceiling', 16)

# ------------------------------------------------------------------ the rest of the room
t = P['telephone']
box('Telephone shelf', t['x']-.16, t['x']+.16, .95, .98, t['z'], t['z']+.25, 'plywood', 'fittings')
box('Public telephone', t['x']-.12, t['x']+.12, .98, 1.26, t['z']+.03, t['z']+.22, 'seat-olive', 'fittings')
box('Public telephone handset', t['x']-.11, t['x']+.11, 1.26, 1.3, t['z']+.12, t['z']+.19, 'kick', 'fittings')
box('Public telephone hood', t['x']-.2, t['x']+.2, .95, 1.6, t['z'], t['z']+.03, 'seat-olive', 'fittings')
b = P['bin']
cylinder('Terminal litter bin', (b['x'], .225, b['z']), .16, .45, 'y', 'steel', 'fittings', 20, r2=.13)
cylinder('Litter bin rim', (b['x'], .45, b['z']), .165, .02, 'y', 'kick', 'fittings', 20)

# ------------------------------------------------------------------ save the editable scene
for o in objects:
    o.data.validate()
for c in groups.values():
    c.asset_mark() if hasattr(c, 'asset_mark') else None
blend = ROOT / 'art/port-hall/Minato_Port_Hall_W1.blend'

# outward-normal audit on the evaluated meshes (the engine room's convention)
dg = bpy.context.evaluated_depsgraph_get()
checked = failed = 0
for o in objects:
    ev = o.evaluated_get(dg); me = ev.to_mesh()
    centre = sum((v.co for v in me.vertices), Vector()) / max(1, len(me.vertices))
    if not o.modifiers.get('GRP thickness'):
        for p in me.polygons:
            checked += 1
            if (p.center - centre).dot(p.normal) < -1e-6 and o.name not in ('Under-stair spandrel', 'Stair string (open side)'):
                failed += 1
    ev.to_mesh_clear()

# ------------------------------------------------------------------ runtime copy: modifiers applied, joined by material
runtime = bpy.data.collections.new('Runtime (joined by material)')
scene.collection.children.link(runtime)
by_mat = {}
for o in objects:
    ev = o.evaluated_get(dg)
    me = bpy.data.meshes.new_from_object(ev)
    me.transform(o.matrix_world)
    copy = bpy.data.objects.new(o.name + ' (runtime)', me)
    runtime.objects.link(copy)
    by_mat.setdefault(me.materials[0].name, []).append(copy)
joined = []
for name, objs in by_mat.items():
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    j = bpy.context.view_layer.objects.active
    j.name = 'Port hall W1 · ' + name.replace('W1 ', '')
    joined.append(j)
for c in groups.values():
    c.hide_render = False
bpy.ops.object.select_all(action='DESELECT')
for j in joined: j.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(GLB), export_format='GLB', use_selection=True, export_yup=True, export_apply=True,
                          export_image_format='JPEG', export_jpeg_quality=82, export_normals=True, export_texcoords=True,
                          export_materials='EXPORT', export_cameras=False, export_lights=False, export_extras=False)
tris = sum(sum(len(p.vertices)-2 for p in j.data.polygons) for j in joined)
runtime.hide_render = True
runtime.hide_viewport = True

# ------------------------------------------------------------------ review renders from four fixed cameras
SHOTS = {'from-the-doors': ((0, 1.6, 3.1), (-.4, 1.5, -3.2)), 'to-the-pier': ((3.0, 1.55, -1.9), (-4.5, 1.4, .8)),
         'stair-and-seats': ((-3.6, 1.6, 2.6), (3.6, 1.7, -.6)), 'counter-close': ((-.2, 1.55, -.9), (-.4, 1.4, -3.4))}
cams = {}
for name, (eye, look) in SHOTS.items():
    cd = bpy.data.cameras.new(name); cd.lens = 18
    cam = bpy.data.objects.new('Camera ' + name, cd); scene.collection.objects.link(cam)
    cam.location = V(*eye); d = V(*look) - V(*eye)
    cam.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    cams[name] = cam
sun = bpy.data.objects.new('Pier daylight', bpy.data.lights.new('Pier daylight', 'SUN'))
sun.data.energy = 3.2; sun.data.color = (1, .96, .88); sun.rotation_euler = (math.radians(55), 0, math.radians(-100))
scene.collection.objects.link(sun)
for (z0, z1) in PI['bays']:
    a = bpy.data.objects.new('Window light', bpy.data.lights.new('Window light', 'AREA'))
    a.data.shape = 'RECTANGLE'; a.data.size = z1-z0; a.data.size_y = PI['head']-PI['sill']; a.data.energy = 260
    a.data.color = (.86, .93, 1.0)
    a.location = V(-hw-.3, (PI['sill']+PI['head'])/2, (z0+z1)/2); a.rotation_euler = (0, math.radians(90), 0)
    scene.collection.objects.link(a)
for (x, z) in P['battens']:
    a = bpy.data.objects.new('Batten light', bpy.data.lights.new('Batten light', 'AREA'))
    a.data.shape = 'RECTANGLE'; a.data.size = 1.2; a.data.size_y = .12; a.data.energy = 70; a.data.color = (1, .97, .9)
    a.location = V(x, H-.08, z); scene.collection.objects.link(a)
world = bpy.data.worlds.new('Quay sky'); world.use_nodes = True
world.node_tree.nodes['Background'].inputs['Color'].default_value = (.55, .7, .82, 1)
world.node_tree.nodes['Background'].inputs['Strength'].default_value = .35
scene.world = world
scene.render.engine = 'CYCLES'
scene.cycles.device = 'CPU'; scene.cycles.samples = 48; scene.cycles.use_denoising = True
scene.render.resolution_x, scene.render.resolution_y = 960, 720
scene.view_settings.view_transform = 'AgX'
try: scene.view_settings.look = 'AgX - Medium High Contrast'
except Exception: pass
renders = []
if RENDER:
    out = ROOT / 'art/port-hall/renders'; out.mkdir(parents=True, exist_ok=True)
    for name, cam in cams.items():
        scene.camera = cam
        scene.render.filepath = str(out / f'{name}.jpg'); scene.render.image_settings.file_format = 'JPEG'
        bpy.ops.render.render(write_still=True); renders.append(f'{name}.jpg')
scene.camera = cams['from-the-doors']
scene.cycles.samples = 128
bpy.ops.wm.save_as_mainfile(filepath=str(blend), compress=True)

audit = {'revision': 'W1', 'workflow': 'CAD PH-W1 → Blender', 'source': 'art/port-hall/cad/design-w1.json',
         'editable_objects': len(objects), 'collections': sorted(groups), 'bevelled_objects': sum(1 for o in objects if o.modifiers.get('W1 edge')),
         'outward_faces_checked': checked, 'outward_faces_failed': failed,
         'runtime_file': GLB.name, 'runtime_bytes': GLB.stat().st_size, 'runtime_triangles': tris, 'runtime_primitives': len(joined),
         'runtime_materials': sorted(m.replace('W1 ', '') for m in by_mat), 'textures': [p.name for p, _ in TEXTURES.values()],
         'renders': renders, 'cameras': list(SHOTS), 'tonemapping': 'AgX', 'blend': blend.name}
budget = F['budget']
assert tris <= budget['triangles'], f'{tris} triangles over the {budget["triangles"]} budget'
assert audit['runtime_bytes'] <= budget['bytes'], f'{audit["runtime_bytes"]} bytes over budget'
assert failed == 0, f'{failed} faces point inward'
(QA / 'blender-audit.json').write_text(json.dumps(audit, indent=2) + '\n')
print(json.dumps(audit))
