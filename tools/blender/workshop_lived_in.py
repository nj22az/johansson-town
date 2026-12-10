"""Lived-in details for Chin & Tetsuo's electrical workshop in Johansson World, built in Blender.

  /path/to/venv/bin/python tools/blender/workshop_lived_in.py   (PyPI bpy 5.3, headless)

Writes assets/models/workshop/workshop-lived-in.glb: the retro console repair bench (invented brands only:
Tanuki 16, Hoshizora SX, Gekko 8, Minato Pocket, Ume Vision), the cork board, calendar, clock, coat hooks,
whiteboard, the kitchenette on the window sill, safety poster, exit sign and the cable trunking. Every object is one mesh with
at most two materials: 'paint' (vertex colours) and 'print' (one Pillow atlas, workshop_print_atlas.py).
Geometry is authored in the game's room coordinates (metres, Y up, the street wall at +Z) and turned to
Blender's Z-up only when the mesh is made, so the glTF export lands back in room space unchanged.
"""
import math, os, sys, json, hashlib
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import bpy
import workshop_print_atlas as atlas_mod

ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
OUT = os.path.join(ROOT, 'assets', 'models', 'workshop', 'workshop-lived-in.glb')
ATLAS_PNG = '/tmp/workshop-print-atlas.png'

def rgb(h):
    return ((h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255)

def srgb_to_linear(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

class Obj:
    """A mesh under construction, in room coordinates."""
    def __init__(self, name):
        self.name, self.v, self.f, self.col, self.uv, self.mat, self.smooth = name, [], [], [], [], [], []

    def _face(self, idx, colour, uvs=None, mat=0, smooth=False):
        self.f.append(idx); self.col.append(colour); self.mat.append(mat); self.smooth.append(smooth)
        self.uv.append(uvs or [(0, 0)] * len(idx))

    def box(self, c, s, colour, rot_y=0):
        cx, cy, cz = c; hx, hy, hz = s[0] / 2, s[1] / 2, s[2] / 2
        ca, sa = math.cos(rot_y), math.sin(rot_y)
        def P(x, y, z):
            return (cx + x * ca + z * sa, cy + y, cz - x * sa + z * ca)
        b = len(self.v)
        for x, y, z in [(-hx, -hy, -hz), (hx, -hy, -hz), (hx, hy, -hz), (-hx, hy, -hz),
                        (-hx, -hy, hz), (hx, -hy, hz), (hx, hy, hz), (-hx, hy, hz)]:
            self.v.append(P(x, y, z))
        col = rgb(colour)
        for q in [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (3, 7, 6, 2), (0, 4, 7, 3), (1, 2, 6, 5)]:
            self._face([b + i for i in q], col)

    def cyl(self, c, r, h, colour, axis='y', n=16, r2=None, cap_colour=None):
        r2 = r if r2 is None else r2
        def P(a, t, rr):
            u, w = rr * math.cos(a), rr * math.sin(a)
            if axis == 'y': return (c[0] + u, c[1] + t, c[2] + w)
            if axis == 'x': return (c[0] + t, c[1] + u, c[2] + w)
            return (c[0] + u, c[1] + w, c[2] + t)
        b = len(self.v)
        for i in range(n):
            a = 2 * math.pi * i / n
            self.v.append(P(a, -h / 2, r)); self.v.append(P(a, h / 2, r2))
        col, cc = rgb(colour), rgb(cap_colour if cap_colour is not None else colour)
        for i in range(n):
            j = (i + 1) % n
            self._face([b + 2 * i, b + 2 * j, b + 2 * j + 1, b + 2 * i + 1][::-1 if axis == 'x' else 1], col, smooth=True)
        bot = [b + 2 * i for i in range(n)]; top = [b + 2 * i + 1 for i in range(n)]
        if axis == 'x':
            self._face(top, cc); self._face(bot[::-1], cc)
        else:
            self._face(bot, cc); self._face(top[::-1], cc)

    def plane(self, c, w, h, facing, key, A, angle=0):
        """A printed card: atlas region `key` on a w x h rectangle facing +x/-x/+y/+z/-z."""
        U, V = {'+z': ((1, 0, 0), (0, 1, 0)), '-z': ((-1, 0, 0), (0, 1, 0)), '+x': ((0, 0, -1), (0, 1, 0)),
                '-x': ((0, 0, 1), (0, 1, 0)), '+y': ((1, 0, 0), (0, 0, -1))}[facing]
        ca, sa = math.cos(angle), math.sin(angle)
        u = tuple(U[i] * ca + V[i] * sa for i in range(3)); v = tuple(V[i] * ca - U[i] * sa for i in range(3))
        b = len(self.v)
        for du, dv in [(-1, -1), (1, -1), (1, 1), (-1, 1)]:
            self.v.append(tuple(c[i] + u[i] * w / 2 * du + v[i] * h / 2 * dv for i in range(3)))
        u0, v0, u1, v1 = A.uv(key)
        self._face([b, b + 1, b + 2, b + 3], (1, 1, 1), [(u0, v0), (u1, v0), (u1, v1), (u0, v1)], mat=1)

    def disc(self, c, r, facing, key, A, n=32):
        U, V = {'+x': ((0, 0, -1), (0, 1, 0)), '-x': ((0, 0, 1), (0, 1, 0)), '+z': ((1, 0, 0), (0, 1, 0))}[facing]
        u0, v0, u1, v1 = A.uv(key); cu, cv, ru, rv = (u0 + u1) / 2, (v0 + v1) / 2, (u1 - u0) / 2 * .97, (v1 - v0) / 2 * .97
        b = len(self.v); self.v.append(c); uvs = [(cu, cv)]
        for i in range(n):
            a = 2 * math.pi * i / n
            self.v.append(tuple(c[k] + (U[k] * math.cos(a) + V[k] * math.sin(a)) * r for k in range(3)))
            uvs.append((cu + ru * math.cos(a), cv + rv * math.sin(a)))
        for i in range(n):
            j = i % n + 1; k = (i + 1) % n + 1
            self._face([b, b + j, b + k], (1, 1, 1), [uvs[0], uvs[j], uvs[k]], mat=1)

    def to_blender(self, paint, printm):
        me = bpy.data.meshes.new(self.name)
        verts = [(x, -z, y) for x, y, z in self.v]  # room (Y up, +Z street) -> Blender (Z up)
        me.from_pydata(verts, [], self.f)
        me.materials.append(paint); me.materials.append(printm)
        ca = me.color_attributes.new('Color', 'BYTE_COLOR', 'CORNER')
        uvl = me.uv_layers.new(name='UVMap')
        li = 0
        for p, colour, uvs, m, sm in zip(me.polygons, self.col, self.uv, self.mat, self.smooth):
            p.material_index = m; p.use_smooth = sm
            for k, loop in enumerate(p.loop_indices):
                ca.data[loop].color = (*[srgb_to_linear(x) for x in colour], 1)
                uvl.data[loop].uv = uvs[k]
        me.update()
        ob = bpy.data.objects.new(self.name, me)
        bpy.context.scene.collection.objects.link(ob)
        return ob

# ---------------------------------------------------------------------------------------- palette
BEECH = [0xc9a06a, 0xbd925c, 0xd2ab77, 0xc39963, 0xcca46f]
STEEL, DARK, WHITE, CREAM = 0x6d7780, 0x2c2c30, 0xe9e7e0, 0xd8cdb4
TANUKI, TANUKI_LID, ORANGE = 0x2c2c30, 0x3b3b41, 0xf0902a
HOSHI, HOSHI_BLUE, GEKKO, GEKKO_DARK, POCKET = 0xe3dcc8, 0x2f4f9a, 0x6a7258, 0x3f4436, 0x1f8080
PCB, CHIP, CAP, CAP_NEW = 0x2f6b3c, 0x1c1c1e, 0x3a3f6a, 0x7a4a22
CORK, FRAME, ALU, NAVY, HIVIS, GREY = 0xb08a5c, 0x6b4f33, 0xb7bcc0, 0x283a5a, 0xc8e03a, 0x8b8f92

def build(A):
    objs = []
    def new(name):
        o = Obj(name); objs.append(o); return o

    # ===== retro console repair bench (back wall, between the trolley and the HV bench) =====
    x0, x1, zb = -0.30, 1.35, -3.50
    cx, w, d, top = (x0 + x1) / 2, x1 - x0, 0.62, 0.90
    zc = zb + d / 2
    b = new('LW-console-bench')
    for i in range(5):  # butcher-block top, five beech staves
        b.box((cx, top - 0.02, zb + 0.062 + i * 0.124), (w, 0.04, 0.122), BEECH[i])
    for lx in (x0 + 0.04, x1 - 0.04):
        for lz in (zb + 0.05, zb + d - 0.05):
            b.box((lx, (top - 0.04) / 2, lz), (0.045, top - 0.04, 0.045), STEEL)
        b.box((lx, 0.2, zc), (0.035, 0.035, d - 0.1), STEEL)
    b.box((cx, top - 0.07, zb + d - 0.05), (w - 0.08, 0.05, 0.025), STEEL)
    b.box((cx, 0.21, zc), (w - 0.06, 0.025, d - 0.08), 0x8a6a48)  # under-shelf
    b.box((cx - 0.4, 0.33, zc - 0.05), (0.42, 0.22, 0.34), 0xb8956a)  # spare-parts carton
    b.box((cx - 0.4, 0.35, zc + 0.122), (0.14, 0.05, 0.002), 0xe8e2cf)
    b.box((cx + 0.15, 0.29, zc), (0.36, 0.14, 0.40), 0x3d6fae)  # parts crate
    # ESD mat
    b.box((cx - 0.1, top + 0.003, zc + 0.02), (1.05, 0.006, 0.50), 0x6f8fa0)
    # pegboard and shelf
    b.box((cx - 0.025, 1.30, zb + 0.012), (1.55, 0.64, 0.018), 0x9a7650)
    b.plane((cx - 0.025, 1.30, zb + 0.0225), 1.53, 0.62, '+z', 'pegboard', A)
    b.box((cx - 0.025, 1.68, zb + 0.14), (1.6, 0.025, 0.28), BEECH[3])
    for bx in (x0 + 0.1, x1 - 0.15):
        b.box((bx, 1.62, zb + 0.10), (0.025, 0.10, 0.18), STEEL)
    # tools on the pegboard
    for i, (hx, col) in enumerate([(0.0, 0xc0392b), (0.12, 0x2f6fae), (0.24, 0xe0a020)]):
        b.box((hx, 1.42, zb + 0.035), (0.022, 0.12, 0.018), col)                  # screwdriver handles
        b.box((hx, 1.31, zb + 0.032), (0.006, 0.12, 0.006), 0xcfd3d6)
    for i, hx in enumerate((0.45, 0.58)):
        b.box((hx - 0.012, 1.36, zb + 0.035), (0.016, 0.13, 0.014), 0xd04a30, rot_y=0)  # pliers
        b.box((hx + 0.012, 1.36, zb + 0.035), (0.016, 0.13, 0.014), 0xd04a30)
        b.box((hx, 1.45, zb + 0.035), (0.03, 0.05, 0.012), 0x8a9096)
    b.cyl((0.82, 1.38, zb + 0.045), 0.07, 0.03, 0xb04020, axis='z', n=18, cap_colour=0x8a3018)  # wire reel
    b.cyl((0.82, 1.38, zb + 0.062), 0.025, 0.006, 0xd8d8d0, axis='z', n=12)
    b.box((1.05, 1.36, zb + 0.03), (0.16, 0.10, 0.012), 0x2c2c30)  # spudger pouch
    # CRT test monitor (Ume Vision)
    tvx, tvz = 1.08, zb + 0.30
    b.box((tvx, top + 0.18, tvz + 0.02), (0.42, 0.36, 0.30), CREAM)
    b.box((tvx, top + 0.17, tvz - 0.17), (0.30, 0.26, 0.10), 0xc9bea4)
    b.box((tvx, top + 0.20, tvz + 0.172), (0.34, 0.26, 0.004), 0x1a1c22)
    b.plane((tvx, top + 0.205, tvz + 0.1745), 0.30, 0.225, '+z', 'crt', A)
    b.plane((tvx - 0.08, top + 0.035, tvz + 0.171), 0.12, 0.026, '+z', 'lbl_ume', A)
    for k in range(3):
        b.cyl((tvx + 0.08 + k * 0.04, top + 0.035, tvz + 0.175), 0.009, 0.012, 0x4a4a4a, axis='z', n=10)
    # Tanuki 16, open on the mat, video fixed
    tx, tz = 0.40, zc + 0.04
    b.box((tx, top + 0.025, tz), (0.30, 0.035, 0.22), TANUKI)
    b.box((tx, top + 0.047, tz), (0.27, 0.008, 0.19), PCB)
    for k, (dx, dz, sx, sz) in enumerate([(-0.07, -0.03, 0.06, 0.06), (0.03, -0.04, 0.08, 0.035), (0.08, 0.04, 0.035, 0.035), (-0.03, 0.05, 0.05, 0.025)]):
        b.box((tx + dx, top + 0.056, tz + dz), (sx, 0.01, sz), CHIP)
    for k in range(5):
        b.cyl((tx - 0.11 + k * 0.022, top + 0.064, tz + 0.07), 0.006, 0.026, CAP_NEW if k == 2 else CAP, n=10)
    b.box((tx, top + 0.058, tz - 0.085), (0.12, 0.012, 0.016), 0x1a1a1a)  # cartridge edge connector
    b.box((tx, top + 0.03, tz + 0.112), (0.30, 0.012, 0.006), ORANGE)
    lx, lz = tx - 0.36, tz + 0.03  # its lid, set aside
    b.box((lx, top + 0.022, lz), (0.30, 0.032, 0.22), TANUKI_LID)
    b.box((lx, top + 0.039, lz - 0.065), (0.12, 0.004, 0.022), 0x18181a)
    b.box((lx, top + 0.024, lz + 0.112), (0.30, 0.012, 0.006), ORANGE)
    b.plane((lx + 0.04, top + 0.0395, lz + 0.03), 0.15, 0.04, '+y', 'lbl_tanuki', A)
    b.plane((tx + 0.21, top + 0.008, tz + 0.06), 0.045, 0.07, '+y', 'tag0', A, angle=0.25)
    # controller and its cord
    px, pz = 0.70, zc + 0.17
    b.box((px, top + 0.016, pz), (0.13, 0.022, 0.055), TANUKI)
    b.box((px - 0.035, top + 0.029, pz), (0.032, 0.005, 0.010), 0x111111)
    b.box((px - 0.035, top + 0.029, pz), (0.010, 0.005, 0.032), 0x111111)
    for k in range(2):
        b.cyl((px + 0.025 + k * 0.022, top + 0.03, pz - 0.006 + k * 0.01), 0.008, 0.006, ORANGE, n=10)
    prev = (px - 0.065, pz - 0.01)
    for k, (qx, qz) in enumerate([(0.58, zc + 0.12), (0.55, zc + 0.06), (0.56, tz + 0.02)]):
        mx, mz = (prev[0] + qx) / 2, (prev[1] + qz) / 2
        ln = math.hypot(qx - prev[0], qz - prev[1])
        b.box((mx, top + 0.009, mz), (ln, 0.006, 0.006), 0x1a1a1a, rot_y=-math.atan2(qz - prev[1], qx - prev[0]))
        prev = (qx, qz)
    # cartridges, upright in a little rack
    for k in range(3):
        kx = -0.17 + k * 0.105
        b.box((kx, top + 0.066, zb + 0.12), (0.10, 0.12, 0.022), 0x3a3a40)
        b.plane((kx, top + 0.07, zb + 0.1325), 0.088, 0.07, '+z', 'cart%d' % k, A)
    b.box((-0.065, top + 0.012, zb + 0.12), (0.34, 0.024, 0.05), 0x5b4330)
    b.box((0.02, top + 0.015, zc + 0.16), (0.10, 0.018, 0.12), 0x3a3a40)  # one lying flat
    b.plane((0.02, top + 0.0245, zc + 0.165), 0.088, 0.07, '+y', 'cart3', A)
    # Minato Pocket, back off
    hx_, hz_ = 0.86, zc + 0.10
    b.box((hx_, top + 0.014, hz_), (0.16, 0.022, 0.085), POCKET)
    b.box((hx_ + 0.03, top + 0.026, hz_), (0.07, 0.004, 0.05), 0x204a2c)
    b.plane((hx_ - 0.045, top + 0.0255, hz_ + 0.02), 0.06, 0.014, '+y', 'lbl_pocket', A)
    b.box((hx_ + 0.12, top + 0.008, hz_ + 0.02), (0.07, 0.01, 0.055), POCKET)
    b.plane((hx_ - 0.02, top + 0.006, hz_ + 0.11), 0.045, 0.07, '+y', 'tag2', A, angle=-0.4)
    # parts tray with old capacitors
    b.box((0.20, top + 0.012, zc + 0.20), (0.15, 0.02, 0.09), WHITE)
    for k in range(4):
        b.cyl((0.16 + k * 0.025, top + 0.026, zc + 0.20), 0.006, 0.022, CAP, axis='x', n=8)
    b.plane((0.20, top + 0.012, zc + 0.2455), 0.10, 0.02, '+z', 'lbl_parts', A)
    # task lamp
    b.cyl((-0.22, top + 0.012, zb + 0.08), 0.06, 0.024, DARK, n=16)
    b.box((-0.22, top + 0.20, zb + 0.08), (0.016, 0.36, 0.016), DARK)
    b.box((-0.11, top + 0.37, zb + 0.14), (0.24, 0.016, 0.016), DARK, rot_y=-0.45)
    b.cyl((0.0, top + 0.33, zb + 0.20), 0.025, 0.08, 0x2f6fae, n=16, r2=0.06, cap_colour=0xfff4d0)
    # coffee
    b.cyl((-0.20, top + 0.05, zc + 0.20), 0.04, 0.095, 0xd8a52a, n=16, cap_colour=0x3a2414)
    b.box((-0.155, top + 0.05, zc + 0.20), (0.016, 0.06, 0.012), 0xd8a52a)
    # consoles waiting on the shelf, each with its repair tag
    sy = 1.6925
    b.box((-0.06, sy + 0.03, zb + 0.15), (0.30, 0.05, 0.22), TANUKI)                    # Chin's own Tanuki 16
    b.box((-0.06, sy + 0.057, zb + 0.15), (0.12, 0.004, 0.02), 0x18181a)
    b.plane((-0.06, sy + 0.04, zb + 0.2605), 0.15, 0.04, '+z', 'lbl_tanuki', A)
    b.plane((0.04, sy - 0.045, zb + 0.282), 0.045, 0.07, '+z', 'tag4', A, angle=0.1)
    b.box((0.36, sy + 0.04, zb + 0.14), (0.24, 0.07, 0.22), HOSHI)                      # Hoshizora SX
    b.box((0.36, sy + 0.077, zb + 0.13), (0.15, 0.006, 0.15), 0xd4ccb6)
    b.cyl((0.27, sy + 0.08, zb + 0.22), 0.016, 0.01, HOSHI_BLUE, n=14)
    b.plane((0.36, sy + 0.03, zb + 0.2505), 0.15, 0.04, '+z', 'lbl_hoshi', A)
    b.plane((0.42, sy - 0.045, zb + 0.282), 0.045, 0.07, '+z', 'tag3', A, angle=-0.12)
    b.box((0.78, sy + 0.045, zb + 0.15), (0.32, 0.08, 0.20), GEKKO)                      # Gekko 8, with keyboard
    b.box((0.78, sy + 0.09, zb + 0.19), (0.28, 0.01, 0.09), GEKKO_DARK)
    for k in range(6):
        b.box((0.66 + k * 0.045, sy + 0.097, zb + 0.19), (0.035, 0.006, 0.07), 0xd8d4c0)
    b.plane((0.78, sy + 0.025, zb + 0.2505), 0.15, 0.04, '+z', 'lbl_gekko', A)
    b.plane((0.88, sy - 0.045, zb + 0.282), 0.045, 0.07, '+z', 'tag1', A, angle=0.18)
    b.box((1.10, sy + 0.012, zb + 0.14), (0.14, 0.022, 0.06), GEKKO_DARK)                 # its dead pad 2
    # wall socket on a trunking drop beside the bench, the CRT plugged in
    t = new('LW-socket-drop')
    t.box((1.42, 1.99, zb + 0.022), (0.06, 0.52, 0.04), WHITE)
    t.box((1.42, 1.68, zb + 0.03), (0.09, 0.16, 0.06), WHITE)
    for k in range(2):
        t.cyl((1.42, 1.64 + k * 0.08, zb + 0.061), 0.02, 0.004, 0xd5d3cc, axis='z', n=12)
    t.box((1.42, 1.64, zb + 0.075), (0.03, 0.04, 0.03), 0x1a1a1a)

    # ===== cable trunking along the top of three walls, and the drop into the distribution board =====
    # The converter's cable tray (electrical-workshop.js) runs the back and east walls at 2.25 m; the west wall gets
    # white trunking just under the ceiling, and drops come down from the tray to the board and the console bench socket.
    t = new('LW-trunking')
    yT = 2.25
    yW = 2.55  # above the extract fan and the clock
    t.box((-4.178, yW, 0), (0.044, 0.06, 7.0), WHITE)
    for z in (-2.5, -0.5, 1.5):
        t.box((-4.17, yW, z), (0.05, 0.07, 0.012), 0xd5d3cc)
    t = new('LW-board-drop')  # its own mesh, so each piece of trunking has a box of its own in the DW-2 clash check
    t.box((4.178, (yT + 1.73) / 2, 2.35), (0.044, yT - 1.73, 0.06), WHITE)
    # ===== west wall: cork board, calendar, clock, coat hooks =====
    W = -4.20
    c = new('LW-corkboard')
    c.box((W + 0.012, 1.60, 0.20), (0.024, 0.82, 1.62), FRAME)
    c.box((W + 0.026, 1.60, 0.20), (0.006, 0.76, 1.56), CORK)
    xf = W + 0.0305
    pins = []
    for key, (z, y, w_, h_, ang) in {
        'schematic': (-0.30, 1.75, 0.30, 0.214, 0.02), 'photo': (0.12, 1.80, 0.15, 0.115, -0.06),
        'postcard': (0.40, 1.82, 0.15, 0.10, 0.05), 'menu': (0.78, 1.66, 0.11, 0.16, -0.03),
        'note0': (-0.48, 1.42, 0.075, 0.075, 0.08), 'note1': (-0.30, 1.40, 0.075, 0.075, -0.05),
        'note2': (-0.10, 1.44, 0.075, 0.075, 0.03), 'note3': (0.12, 1.56, 0.075, 0.075, -0.1),
        'note4': (0.34, 1.52, 0.075, 0.075, 0.06), 'note5': (0.56, 1.40, 0.075, 0.075, -0.02),
    }.items():
        c.plane((xf, y, z), w_, h_, '+x', key, A, angle=ang)
        pins.append((z, y + h_ / 2 - 0.012))
    for k, (z, y) in enumerate(pins):
        c.cyl((xf + 0.004, y, z), 0.006, 0.008, [0xd03030, 0x2f6fae, 0xe0b020, 0x30a050][k % 4], axis='x', n=8)
    c.plane((W + 0.004, 1.52, 1.30), 0.30, 0.435, '+x', 'calendar', A)
    c.cyl((W + 0.01, 1.745, 1.30), 0.004, 0.02, 0x8a8a8a, axis='x', n=6)
    k_ = new('LW-clock')
    k_.cyl((W + 0.025, 2.20, 0.20), 0.155, 0.045, 0x1e1e1e, axis='x', n=32)
    k_.disc((W + 0.0485, 2.20, 0.20), 0.14, '+x', 'clock', A)
    k_.box((W + 0.052, 2.20 + 0.04, 0.20 - 0.03), (0.004, 0.10, 0.012), 0x111111)  # ten to two
    k_.box((W + 0.054, 2.20 + 0.025, 0.20 + 0.045), (0.004, 0.012, 0.11), 0x111111)
    k_.box((W + 0.056, 2.20, 0.20), (0.006, 0.02, 0.02), 0xc03020)
    h = new('LW-coat-hooks')
    h.box((W + 0.012, 1.74, 2.10), (0.022, 0.07, 0.56), FRAME)
    for z in (1.90, 2.10, 2.30):
        h.box((W + 0.045, 1.72, z), (0.05, 0.015, 0.015), 0x3a3a3a)
    h.box((W + 0.07, 1.40, 1.92), (0.11, 0.56, 0.36), NAVY)                 # work jacket
    h.box((W + 0.07, 1.66, 1.92), (0.08, 0.06, 0.16), 0x1e2c46)
    for dz in (-0.2, 0.2):
        h.box((W + 0.08, 1.34, 1.92 + dz), (0.09, 0.50, 0.08), 0x22324e)
    h.box((W + 0.127, 1.40, 1.92), (0.004, 0.50, 0.012), 0xb0b0b0)
    h.box((W + 0.06, 1.38, 2.27), (0.07, 0.52, 0.30), HIVIS)              # hi-vis vest
    for y in (1.26, 1.36):
        h.box((W + 0.097, y, 2.27), (0.004, 0.03, 0.30), 0xcfd3d6)
    h.cyl((W + 0.07, 1.72, 2.10), 0.08, 0.07, 0x2f5f9a, axis='y', n=16, r2=0.075)  # cap
    h.box((W + 0.14, 1.69, 2.10), (0.09, 0.01, 0.15), 0x2f5f9a)

    # ===== east wall: the jobs whiteboard =====
    E = 4.20
    wb = new('LW-whiteboard')
    wb.box((E - 0.012, 1.375, 1.42), (0.022, 0.59, 1.09), ALU)
    wb.plane((E - 0.0235, 1.375, 1.42), 1.05, 0.55, '-x', 'whiteboard', A)
    wb.box((E - 0.045, 1.08, 1.42), (0.05, 0.018, 0.9), ALU)
    for k, col in enumerate((0x1f3fa0, 0xc02020, 0x202020, 0x20a040)):
        wb.box((E - 0.045, 1.097, 1.10 + k * 0.13), (0.018, 0.018, 0.11), col)
    wb.box((E - 0.045, 1.10, 1.70), (0.05, 0.03, 0.12), 0x3060a0)  # eraser
    for z, y, col in ((1.86, 1.60, 0xd03030), (0.96, 1.18, 0x2f6fae)):
        wb.cyl((E - 0.03, y, z), 0.014, 0.012, col, axis='x', n=10)

    # ===== street wall: the window sill over the sink, the safety poster, exit sign =====
    # DW-2 (src/workshop/dock-workshop-plan.js): the window W1 is over the sink, so the kitchenette shelf that hung there
    # is gone and its kettle, tins, mugs and pothos stand on the window's deep sill instead (sill top 1.28 m, front edge
    # 0.14 m into the room), all under the 22 cm the clear zone allows; the paper towel stays on the wall beside it.
    S = 3.50
    k = new('LW-kitchenette')
    ky = 1.28
    kz = S - 0.07
    k.cyl((0.88, ky + 0.09, kz), 0.065, 0.18, WHITE, n=18, r2=0.055, cap_colour=0xd8d8d2)  # kettle
    k.box((0.80, ky + 0.12, kz), (0.06, 0.025, 0.025), WHITE, rot_y=0)
    k.box((0.95, ky + 0.10, kz), (0.02, 0.12, 0.03), 0x2a2a2a)
    k.cyl((0.88, ky + 0.01, kz), 0.07, 0.02, 0x2a2a2a, n=18)
    k.cyl((1.05, ky + 0.07, kz), 0.05, 0.14, 0x2f4f3c, n=16, cap_colour=0xc8c8c0)
    k.plane((1.05, ky + 0.07, kz - 0.052), 0.085, 0.034, '-z', 'lbl_kaffe', A)
    k.box((1.17, ky + 0.06, kz), (0.09, 0.12, 0.07), 0xc8e6c8)
    k.plane((1.17, ky + 0.07, kz - 0.0355), 0.085, 0.034, '-z', 'lbl_tea', A)
    for i, col in enumerate((0xd8a52a, 0xffffff, 0xb03a2e)):
        mx = 1.29 + i * 0.09
        k.cyl((mx, ky + 0.048, kz), 0.036, 0.095, col, n=14, cap_colour=0x2a2a2a if i == 1 else col)
        k.box((mx + 0.041, ky + 0.05, kz), (0.014, 0.055, 0.012), col)
    k.cyl((1.55, ky + 0.05, kz), 0.05, 0.10, 0xb5643c, n=14, r2=0.06, cap_colour=0x4a3020)  # pothos
    for i, (dx, dy, dz, r) in enumerate([(0, .12, 0, .045), (-.05, .10, .02, .04), (.05, .10, -.01, .04), (-.06, .05, .03, .035),
                                         (.06, .04, .02, .035), (-.08, -.03, .04, .03), (.08, -.07, .03, .03), (-.07, -.12, .05, .025)]):
        k.cyl((1.55 + dx, ky + 0.05 + dy, kz + dz - 0.02), r, r * 1.4, [0x3f8f3a, 0x55a548, 0x2f7a30][i % 3], n=10)  # trailing pothos
    k.cyl((1.86, 1.30, S - 0.08), 0.055, 0.24, WHITE, axis='x', n=16, cap_colour=0xe0ddd5)  # paper towel
    k.box((1.86, 1.36, S - 0.02), (0.28, 0.02, 0.04), STEEL)
    p = new('LW-poster')
    # Over the Star Port cabinet (x -1.06, 1.48 m tall), not behind it; the light switch is built with the shell.
    p.plane((-1.06, 1.97, S - 0.004), 0.36, 0.52, '-z', 'poster', A)
    x = new('LW-exit-sign')
    # Hung over the door, beyond the reach of its leaf (DW-2 keeps 0.95 m in front of the door clear).
    ex, ey, ez = 0.0, 2.47, 2.45
    x.box((ex, ey, ez), (0.46, 0.17, 0.05), WHITE)
    x.plane((ex, ey, ez - 0.0255), 0.42, 0.15, '-z', 'exit', A)
    x.plane((ex, ey, ez + 0.0255), 0.42, 0.15, '+z', 'exit', A)
    for dx in (-0.18, 0.18):
        x.box((ex + dx, (ey + 2.75) / 2 + .04, ez), (0.008, 2.75 - ey - .08, 0.008), 0x8a8a8a)
    return objs


def materials(atlas_png):
    paint = bpy.data.materials.new('paint'); paint.use_nodes = True
    nt = paint.node_tree; bsdf = nt.nodes['Principled BSDF']
    ca = nt.nodes.new('ShaderNodeVertexColor'); ca.layer_name = 'Color'
    nt.links.new(ca.outputs['Color'], bsdf.inputs['Base Color'])
    bsdf.inputs['Roughness'].default_value = 0.7
    printm = bpy.data.materials.new('print'); printm.use_nodes = True
    nt = printm.node_tree; bsdf = nt.nodes['Principled BSDF']
    tex = nt.nodes.new('ShaderNodeTexImage'); tex.image = bpy.data.images.load(atlas_png)
    tex.interpolation = 'Linear'
    nt.links.new(tex.outputs['Color'], bsdf.inputs['Base Color'])
    bsdf.inputs['Roughness'].default_value = 0.6
    return paint, printm


def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    A = atlas_mod.build(ATLAS_PNG)
    paint, printm = materials(ATLAS_PNG)
    objs = build(A)
    tris = 0
    for o in objs:
        o.to_blender(paint, printm)
        tris += sum(len(f) - 2 for f in o.f)
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_image_format='WEBP',
                              export_image_quality=88, export_vertex_color='ACTIVE', export_all_vertex_colors=False,
                              export_normals=True, export_texcoords=True, export_materials='EXPORT',
                              export_apply=True, export_yup=True)
    size = os.path.getsize(OUT)
    sha = hashlib.sha256(open(OUT, 'rb').read()).hexdigest()
    src = hashlib.sha256((open(__file__, 'rb').read() + open(atlas_mod.__file__, 'rb').read())).hexdigest()
    prov = {'file': 'workshop-lived-in.glb', 'sha256': sha, 'bytes': size, 'triangles': tris, 'objects': [o.name for o in objs],
            'builder': 'tools/blender/workshop_lived_in.py + workshop_print_atlas.py (Blender %s, headless bpy)' % bpy.app.version_string,
            'sourceSha256': src, 'brands': 'Tanuki 16, Hoshizora SX, Gekko 8, Minato Pocket, Ume Vision: invented for Johansson World'}
    with open(OUT.replace('.glb', '-provenance.json'), 'w') as fh:
        json.dump(prov, fh, indent=1); fh.write('\n')
    print(json.dumps({k: prov[k] for k in ('bytes', 'triangles', 'objects')}))


if __name__ == '__main__':
    main()
