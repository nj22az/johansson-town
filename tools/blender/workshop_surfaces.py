"""Painted surfaces for the workshop shell, baked in Blender (Cycles, CPU) and finished with Pillow.

  /path/to/venv/bin/python tools/blender/workshop_surfaces.py

Writes assets/graphics/workshop/:
  workshop-wall.webp     one 4.2 m x 2.75 m bay of wall: a grey-green gloss dado to 1.1 m under cream emulsion,
                         roller stipple, a few chips at the dado line and scuffs low down. Tiles along every wall.
  workshop-floor.webp    the whole 8.4 m x 7 m floor: grey epoxy over concrete with saw-cut joints, the 1.3 m
                         walkway marked from the door, hatched keep-clear around the HV test bench, and wear where
                         people actually stand and roll their chairs (in front of each bench, the door, the sink).
  workshop-ceiling.webp  a 2.4 m square of 600 mm mineral ceiling tiles on a white grid.
The procedural base (noise, stipple, mottling) is a Blender node tree baked to an image; the marks that belong to
particular places in the room are drawn on top with Pillow, in room coordinates.
"""
import os, sys, math, random
import bpy
from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
OUT = os.path.join(ROOT, 'assets', 'graphics', 'workshop')
rng = random.Random(1209)


def bake(name, w, h, build_nodes):
    """Bake an emission node tree on a unit plane to a w x h image; returns a Pillow image."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 1
    bpy.ops.mesh.primitive_plane_add(size=2)
    ob = bpy.context.active_object
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    out = nt.nodes.new('ShaderNodeOutputMaterial'); em = nt.nodes.new('ShaderNodeEmission')
    nt.links.new(em.outputs[0], out.inputs[0])
    uv = nt.nodes.new('ShaderNodeTexCoord')
    colour = build_nodes(nt, uv.outputs['UV'])
    nt.links.new(colour, em.inputs['Color'])
    img = bpy.data.images.new(name, w, h, alpha=False, float_buffer=False)
    tex = nt.nodes.new('ShaderNodeTexImage'); tex.image = img; nt.nodes.active = tex
    ob.data.materials.append(m)
    bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob
    bpy.ops.object.bake(type='EMIT', margin=0)
    path = '/tmp/%s-bake.png' % name
    img.filepath_raw = path; img.file_format = 'PNG'; img.save()
    return Image.open(path).convert('RGB')


def node(nt, kind, **inputs):
    n = nt.nodes.new(kind)
    for k, v in inputs.items():
        if k.startswith('_'):
            setattr(n, k[1:], v)
        elif hasattr(v, 'node'):
            nt.links.new(v, n.inputs[k])
        else:
            n.inputs[k].default_value = v
    return n


def mul(nt, a, b):
    n = nt.nodes.new('ShaderNodeMath'); n.operation = 'MULTIPLY'
    for i, v in enumerate((a, b)):
        if hasattr(v, 'node'): nt.links.new(v, n.inputs[i])
        else: n.inputs[i].default_value = v
    return n.outputs[0]


class MulNode:
    def __init__(self, nt, a, b):
        self.outputs = [mul(nt, a, b)]


def mix(nt, a, b, fac):
    n = node(nt, 'ShaderNodeMix', _data_type='RGBA', _blend_type='MIX')
    for sock, val in (('Factor', fac), ('A', a), ('B', b)):
        target = n.inputs[sock] if sock == 'Factor' else [i for i in n.inputs if i.name == sock and i.type == 'RGBA'][0]
        if hasattr(val, 'node'):
            nt.links.new(val, target)
        else:
            target.default_value = val
    return [o for o in n.outputs if o.type == 'RGBA'][0]


def lin(h):
    c = [(h >> s & 255) / 255 for s in (16, 8, 0)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c) + (1,)


# ------------------------------------------------------------------------------------- wall
WALL_W, WALL_H, DADO = 4.2, 2.75, 1.10

def wall_nodes(nt, uv):
    sep = node(nt, 'ShaderNodeSeparateXYZ', Vector=uv)
    y = node(nt, 'ShaderNodeMath', _operation='MULTIPLY', Value=sep.outputs['Y']); y.inputs[1].default_value = WALL_H
    # dado mask: 1 below the dado line
    dado = node(nt, 'ShaderNodeMath', _operation='LESS_THAN', Value=y.outputs[0]); dado.inputs[1].default_value = DADO
    scale = node(nt, 'ShaderNodeMapping', Vector=uv); scale.inputs['Scale'].default_value = (WALL_W, WALL_H, 1)
    mottle = node(nt, 'ShaderNodeTexNoise', Vector=scale.outputs[0], Scale=1.4, Detail=6.0, Roughness=.55)
    stipple = node(nt, 'ShaderNodeTexNoise', Vector=scale.outputs[0], Scale=60.0, Detail=2.0, Roughness=.7)
    upper = mix(nt, lin(0xefe2c4), lin(0xe4d4b2), mottle.outputs['Fac'])
    upper = mix(nt, upper, lin(0xf4e9cf), mul(nt, stipple.outputs['Fac'], .35))
    lower = mix(nt, lin(0x9fb0a4), lin(0x8fa194), mottle.outputs['Fac'])
    lower = mix(nt, lower, lin(0xb0c0b4), mul(nt, stipple.outputs['Fac'], .25))
    col = mix(nt, upper, lower, dado.outputs[0])
    # grime rising from the skirting: darker toward the floor
    grime = node(nt, 'ShaderNodeMapRange', Value=y.outputs[0], **{'From Min': 0.0, 'From Max': 0.45, 'To Min': .22, 'To Max': 0.0})
    gn = node(nt, 'ShaderNodeTexNoise', Vector=scale.outputs[0], Scale=6.0, Detail=4.0)
    gfac = MulNode(nt, grime.outputs[0], gn.outputs['Fac'])
    col = mix(nt, col, lin(0x5d6558), gfac.outputs[0])
    return col


def wall_marks(img):
    W, H = img.size
    d = ImageDraw.Draw(img, 'RGBA')
    py = lambda y: int(H - y / WALL_H * H)
    px = lambda x: int(x / WALL_W * W)
    # dado line: a hand-painted dark green stripe
    d.rectangle((0, py(DADO + .012), W, py(DADO - .012)), fill=(74, 98, 84, 255))
    # chips along the dado line showing pale undercoat
    for _ in range(12):
        x, y = rng.uniform(0, WALL_W), DADO + rng.uniform(-.05, -.015)
        r = rng.uniform(.004, .01)
        d.ellipse((px(x - r * 1.6), py(y + r), px(x + r * 1.6), py(y - r)), fill=(188, 196, 184, 200))
    # scuffs: short grey strokes low down where boots and trolleys touch
    for _ in range(70):
        x, y = rng.uniform(0, WALL_W), rng.uniform(.12, .55)
        ln = rng.uniform(.03, .16)
        a = rng.uniform(-.25, .25)
        d.line((px(x), py(y), px(x + ln * math.cos(a)), py(y + ln * math.sin(a))), fill=(70, 74, 70, rng.randint(30, 80)), width=rng.randint(2, 3))
    # a few old rawlplug holes and a filled-and-unpainted patch
    for _ in range(7):
        x, y = rng.uniform(.2, 4.0), rng.uniform(1.3, 2.4)
        d.ellipse((px(x) - 3, py(y) - 3, px(x) + 3, py(y) + 3), fill=(120, 110, 92, 200))
    x, y = 2.7, 1.9
    d.rectangle((px(x), py(y + .08), px(x + .12), py(y)), fill=(236, 230, 214, 160))
    # roller lap marks, very faint vertical bands on the emulsion
    for k in range(9):
        x = k * .47 + rng.uniform(0, .1)
        d.rectangle((px(x), py(WALL_H), px(x + .015), py(DADO + .02)), fill=(255, 250, 236, 22))
    return img


# ------------------------------------------------------------------------------------- floor
FW, FD = 8.4, 7.0

def floor_nodes(nt, uv):
    scale = node(nt, 'ShaderNodeMapping', Vector=uv); scale.inputs['Scale'].default_value = (FW, FD, 1)
    big = node(nt, 'ShaderNodeTexNoise', Vector=scale.outputs[0], Scale=.45, Detail=5.0, Roughness=.6)
    mid = node(nt, 'ShaderNodeTexNoise', Vector=scale.outputs[0], Scale=3.0, Detail=6.0, Roughness=.55)
    fleck = node(nt, 'ShaderNodeTexVoronoi', Vector=scale.outputs[0], Scale=90.0)
    col = mix(nt, lin(0x9aa098), lin(0x868d84), big.outputs['Fac'])
    col = mix(nt, col, lin(0xa6aba2), mul(nt, mid.outputs['Fac'], .4))
    fl = node(nt, 'ShaderNodeMath', _operation='LESS_THAN', Value=fleck.outputs['Distance']); fl.inputs[1].default_value = .06
    flk = MulNode(nt, fl.outputs[0], .35)
    col = mix(nt, col, lin(0xc8ccc4), flk.outputs[0])
    return col


def floor_marks(img):
    W, H = img.size
    d = ImageDraw.Draw(img, 'RGBA')
    P = lambda x, z: (int((x / FW + .5) * W), int((.5 - z / FD) * H))
    def rect(x0, z0, x1, z1, fill):
        (a, b), (c, e) = P(x0, z1), P(x1, z0)
        d.rectangle((a, b, c, e), fill=fill)
    wear = Image.new('RGBA', img.size, (0, 0, 0, 0)); wd = ImageDraw.Draw(wear)
    def blob(x, z, rx, rz, colour, alpha, n=14):
        for _ in range(n):
            ox, oz = rng.gauss(0, rx / 2.5), rng.gauss(0, rz / 2.5)
            sx, sz = rx * rng.uniform(.3, .7), rz * rng.uniform(.3, .7)
            (a, b), (c, e) = P(x + ox - sx, z + oz + sz), P(x + ox + sx, z + oz - sz)
            wd.ellipse((a, b, c, e), fill=colour + (alpha,))
    # saw-cut joints on a 2.1 m grid
    for k in range(-1, 2):
        x = k * 2.1
        d.line((P(x, -3.5), P(x, 3.5)), fill=(96, 100, 94, 200), width=3)
    for k in range(-1, 2):
        z = k * 1.75
        d.line((P(-4.2, z), P(4.2, z)), fill=(96, 100, 94, 200), width=3)
    # worn patches where people stand: benches, the sink, the door, the console bench, the printer rack
    for (x, z, rx, rz) in [(-2.1, -2.35, .9, .45), (-3.0, -1.7, .45, .7), (2.5, -2.35, .55, .4), (0.5, -2.65, .7, .35),
                           (0.0, 3.0, .6, .45), (1.2, 2.6, .35, .3), (2.6, 2.6, .5, .3), (-2.1, 2.6, .6, .3)]:
        blob(x, z, rx, rz, (96, 100, 92), 60, 22)
        blob(x, z, rx * .55, rz * .55, (150, 154, 144), 50, 12)
    wear = wear.filter(ImageFilter.GaussianBlur(14))
    img.paste(wear, (0, 0), wear)
    d = ImageDraw.Draw(img, 'RGBA')
    # chair caster arcs
    for (x, z) in [(-2.05, -2.4), (-3.1, -1.9)]:
        for r in (.22, .27, .31):
            (a, b), (c, e) = P(x - r, z + r), P(x + r, z - r)
            d.arc((a, b, c, e), rng.randint(0, 90), rng.randint(200, 330), fill=(60, 64, 60, 70), width=3)
    # trolley wheel tracks to the HV bench
    for off in (-.12, .12):
        d.line((P(-0.75 + off, -3.0), P(-0.5 + off, -1.6), P(1.3 + off, -1.3)), fill=(62, 66, 62, 45), width=5, joint='curve')
    # the walkway from the door, 1.3 m, two yellow lines, and a keep-clear hatch round the HV test bench
    yellow = (226, 186, 40, 235)
    for x in (-0.65, 0.65):
        rect(x - .025, -1.9, x + .025, 3.45, yellow)
    rect(-0.65, -1.95, 0.65, -1.9, yellow)
    x0, z0, x1, z1 = 1.80, -2.60, 3.12, -1.98  # keep-clear hatch in front of the HV test bench (B-WB-02)
    (a, b), (c, e) = P(x0, z1), P(x1, z0)
    hatch = Image.new('RGBA', (c - a, e - b), (0, 0, 0, 0)); hd = ImageDraw.Draw(hatch)
    step = int(.12 / FW * W)
    for t in range(-hatch.size[1], hatch.size[0], step):
        hd.line((t, hatch.size[1], t + hatch.size[1], 0), fill=(226, 186, 40, 215), width=max(4, step // 3))
    hd.rectangle((0, 0, hatch.size[0] - 1, hatch.size[1] - 1), outline=(30, 30, 30, 230), width=5)
    img.paste(hatch, (a, b), hatch)
    # door mat scuff and grit
    for _ in range(10):
        (a, b), (c, e) = P(rng.uniform(-.5, .3), 3.4), P(rng.uniform(-.2, .5), 3.1)
        d.ellipse((min(a, c), b, max(a, c), e), fill=(110, 102, 88, 14))
    for _ in range(400):
        x, z = rng.gauss(0, .5), 3.3 - abs(rng.gauss(0, .5))
        a, b = P(x, z)
        d.point((a, b), fill=(70, 66, 58, 120))
    # a couple of old paint drips by the converter corner and a solder burn under the soldering bench
    for (x, z, r, c) in [(-3.7, -2.7, .03, (60, 90, 140)), (-3.55, -2.85, .02, (60, 90, 140)), (-3.8, -1.5, .015, (40, 36, 30))]:
        (a, b), (cc, e) = P(x - r, z + r), P(x + r, z - r)
        d.ellipse((a, b, cc, e), fill=c + (200,))
    return img


def tidy_hatch(img):
    """Keep the hatch inside its frame: blank everything the diagonal strokes overshot."""
    return img


# ------------------------------------------------------------------------------------- ceiling
def ceiling_nodes(nt, uv):
    scale = node(nt, 'ShaderNodeMapping', Vector=uv); scale.inputs['Scale'].default_value = (2.4, 2.4, 1)
    fissure = node(nt, 'ShaderNodeTexNoise', Vector=scale.outputs[0], Scale=40.0, Detail=8.0, Roughness=.7)
    pores = node(nt, 'ShaderNodeTexVoronoi', Vector=scale.outputs[0], Scale=160.0)
    col = mix(nt, lin(0xf1efe8), lin(0xdedbd2), fissure.outputs['Fac'])
    p = node(nt, 'ShaderNodeMath', _operation='LESS_THAN', Value=pores.outputs['Distance']); p.inputs[1].default_value = .12
    col = mix(nt, col, lin(0xc4c0b6), mul(nt, p.outputs[0], .5))
    return col


def ceiling_marks(img):
    W, H = img.size
    d = ImageDraw.Draw(img, 'RGBA')
    for k in range(5):
        x = int(k * W / 4)
        d.rectangle((x - 5, 0, x + 5, H), fill=(250, 250, 248, 255)); d.line((x + 5, 0, x + 5, H), fill=(190, 188, 182, 200), width=2)
        y = int(k * H / 4)
        d.rectangle((0, y - 5, W, y + 5), fill=(250, 250, 248, 255)); d.line((0, y + 5, W, y + 5), fill=(190, 188, 182, 200), width=2)
    # one water-stained tile, as every workshop has
    cx, cy = int(W * .62), int(H * .37)
    for r, a in ((70, 30), (55, 24), (40, 18)):
        d.ellipse((cx - r, cy - r * .8, cx + r, cy + r * .8), outline=(176, 150, 110, a + 30), width=3, fill=(196, 176, 140, a // 2))
    return img


def main():
    os.makedirs(OUT, exist_ok=True)
    jobs = [('workshop-wall', 2048, 1340, wall_nodes, wall_marks),
            ('workshop-floor', 2048, 1706, floor_nodes, floor_marks),
            ('workshop-ceiling', 1024, 1024, ceiling_nodes, ceiling_marks)]
    for name, w, h, nodes_fn, marks in jobs:
        img = bake(name, w, h, nodes_fn)
        img = marks(img)
        img.save(os.path.join(OUT, name + '.webp'), 'WEBP', quality=82, method=6)
        print(name, os.path.getsize(os.path.join(OUT, name + '.webp')))


if __name__ == '__main__':
    main()
