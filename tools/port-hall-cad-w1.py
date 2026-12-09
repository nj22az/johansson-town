"""Minato Port Terminal waiting hall, revision W1: the measured CAD set.

Reads art/port-hall/cad/design-w1.json (written by tools/export-port-hall-plan.mjs from
src/world/interiors/port-hall-plan.js) and draws, in millimetres:
  PH-W1-01  ground plan (cut at 1,200) and reflected ceiling plan, 1:50
  PH-W1-02  interior elevations A (pier), B (counter), C (stair, as a section), D (doors), 1:50
  PH-W1-03  counter section and seat detail, 1:20, with the finish schedule
to art/port-hall/cad/PH-W1.dxf (model space at 1:1 with native dimensions, one paper layout per sheet)
and art/port-hall/cad/PH-W1.pdf (three A2 sheets). Run: python tools/port-hall-cad-w1.py
"""
import json, math
from pathlib import Path
import ezdxf
from ezdxf.enums import TextEntityAlignment
from reportlab.pdfgen import canvas
from reportlab.lib.units import mm
from reportlab.lib.colors import HexColor

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'art/port-hall/cad'
D = json.loads((OUT / 'design-w1.json').read_text())
P = D['plan']
F = json.loads((OUT / 'finish-w1.json').read_text())
R, FR, PI, DR, C, ST = P['room'], P['frame'], P['pier'], P['doors'], P['counter'], P['stair']
W, DP, H, WT, SLAB = R['w']*1000, R['d']*1000, R['h']*1000, R['wall']*1000, R['slab']*1000
hw, hd = W/2, DP/2
m = lambda v: v*1000

doc = ezdxf.new('R2010', setup=True)
doc.units = 4
msp = doc.modelspace()
LAYERS = {'CUT': (7, 50), 'VISIBLE': (8, 25), 'OVERHEAD': (4, 18), 'GLAZING': (5, 18), 'FURNITURE': (3, 18),
          'STAIR': (6, 25), 'DIMENSIONS': (2, 13), 'TEXT': (7, 18), 'HATCH': (9, 13), 'SHEET': (7, 35)}
for name, (col, lw) in LAYERS.items():
    doc.layers.add(name, color=col, lineweight=lw)
doc.layers.get('OVERHEAD').dxf.linetype = 'DASHED'
STYLE = {'CUT': ('#1d2b2c', .5), 'VISIBLE': ('#3a4a4b', .25), 'OVERHEAD': ('#557a86', .18), 'GLAZING': ('#4f7ea0', .18),
         'FURNITURE': ('#5b6a3e', .2), 'STAIR': ('#6a4b6b', .22), 'DIMENSIONS': ('#8a6a1c', .13), 'TEXT': ('#173638', .1),
         'HATCH': ('#9aa39a', .1), 'SHEET': ('#173638', .35)}

SHEETS = [('PH-W1-01', 'Ground plan and reflected ceiling plan'), ('PH-W1-02', 'Interior elevations A-D'),
          ('PH-W1-03', 'Counter section, seat detail and finish schedule')]
pdf = canvas.Canvas(str(OUT / 'PH-W1.pdf'), pagesize=(594*mm, 420*mm))
pdf.setTitle('Minato Port Terminal waiting hall W1')


class View:
    """One drawing: model-space origin (mx,my) in mm, sheet origin (sx,sy) in mm on A2, scale 1:k."""
    def __init__(self, name, mx, my, sx, sy, k):
        self.name, self.mx, self.my, self.sx, self.sy, self.k = name, mx, my, sx, sy, k
        self.ops = []
    def s(self, p):
        return ((self.sx + p[0]/self.k)*mm, (self.sy + p[1]/self.k)*mm)
    def d(self, p):
        return (self.mx + p[0], self.my + p[1])
    def line(self, a, b, layer='VISIBLE'):
        msp.add_line(self.d(a), self.d(b), dxfattribs={'layer': layer})
        self.ops.append(('line', a, b, layer))
    def poly(self, pts, layer='VISIBLE', close=True):
        msp.add_lwpolyline([self.d(p) for p in pts], close=close, dxfattribs={'layer': layer})
        self.ops.append(('poly', pts, close, layer))
    def rect(self, x0, y0, x1, y1, layer='VISIBLE', fill=None):
        self.poly([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], layer)
        if fill:
            h = msp.add_hatch(color=9, dxfattribs={'layer': 'HATCH'})
            h.paths.add_polyline_path([self.d(p) for p in [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]], is_closed=True)
            self.ops.append(('fill', (x0, y0, x1, y1), fill))
    def circle(self, c, r, layer='VISIBLE'):
        msp.add_circle(self.d(c), r, dxfattribs={'layer': layer})
        self.ops.append(('circle', c, r, layer))
    def arc(self, c, r, a0, a1, layer='VISIBLE'):
        msp.add_arc(self.d(c), r, a0, a1, dxfattribs={'layer': layer})
        self.ops.append(('arc', c, r, a0, a1, layer))
    def text(self, p, s, size=2.5, layer='TEXT', bold=False):
        t = msp.add_text(s, height=size*self.k, dxfattribs={'layer': layer})
        t.set_placement(self.d(p), align=TextEntityAlignment.LEFT)
        self.ops.append(('text', p, s, size, bold))
    def dim(self, a, b, off, label=None, vertical=False):
        base = (self.d(a)[0] + (off if vertical else 0), self.d(a)[1] + (0 if vertical else off))
        dm = msp.add_linear_dim(base=base, p1=self.d(a), p2=self.d(b), angle=90 if vertical else 0,
                                text=label or '<>', dxfattribs={'layer': 'DIMENSIONS'},
                                override={'dimtxt': 2.2*self.k, 'dimasz': 1.6*self.k, 'dimexo': .8*self.k, 'dimdec': 0})
        dm.render()
        self.ops.append(('dim', a, b, off, label, vertical))
    def draw(self):
        for op in self.ops:
            kind = op[0]
            if kind in ('line', 'poly', 'circle', 'arc'):
                col, lw = STYLE[op[-1]]
                pdf.setStrokeColor(HexColor(col)); pdf.setLineWidth(lw*mm)
                pdf.setDash(1.2*mm, .8*mm) if op[-1] == 'OVERHEAD' else pdf.setDash()
            if kind == 'line':
                pdf.line(*self.s(op[1]), *self.s(op[2]))
            elif kind == 'poly':
                pts = [self.s(p) for p in op[1]]
                path = pdf.beginPath(); path.moveTo(*pts[0])
                for p in pts[1:]: path.lineTo(*p)
                if op[2]: path.close()
                pdf.drawPath(path, stroke=1, fill=0)
            elif kind == 'fill':
                x0, y0, x1, y1 = op[1]
                pdf.setFillColor(HexColor(op[2])); pdf.setStrokeColor(HexColor(op[2])); pdf.setLineWidth(.05*mm)
                a, b = self.s((x0, y0)), self.s((x1, y1))
                pdf.rect(a[0], a[1], b[0]-a[0], b[1]-a[1], stroke=0, fill=1)
            elif kind == 'circle':
                pdf.circle(*self.s(op[1]), op[2]/self.k*mm, stroke=1, fill=0)
            elif kind == 'arc':
                c, r = self.s(op[1]), op[2]/self.k*mm
                pdf.arc(c[0]-r, c[1]-r, c[0]+r, c[1]+r, op[3], op[4]-op[3])
            elif kind == 'text':
                pdf.setDash(); pdf.setFillColor(HexColor(STYLE['TEXT'][0]))
                pdf.setFont('Helvetica-Bold' if op[4] else 'Helvetica', op[3]*mm)
                pdf.drawString(*self.s(op[1]), op[2])
            elif kind == 'dim':
                _, a, b, off, label, vert = op
                pdf.setDash(); pdf.setStrokeColor(HexColor(STYLE['DIMENSIONS'][0])); pdf.setLineWidth(.13*mm)
                if vert:
                    x = a[0] + off; pa, pb = (x, a[1]), (x, b[1])
                else:
                    y = a[1] + off; pa, pb = (a[0], y), (b[0], y)
                pdf.line(*self.s(a), *self.s(pa)); pdf.line(*self.s(b), *self.s(pb)); pdf.line(*self.s(pa), *self.s(pb))
                for q in (pa, pb):
                    sx, sy = self.s(q); pdf.line(sx-1.1*mm, sy-1.1*mm, sx+1.1*mm, sy+1.1*mm)
                val = label or f'{abs((b[1]-a[1]) if vert else (b[0]-a[0])):.0f}'
                pdf.setFillColor(HexColor(STYLE['DIMENSIONS'][0])); pdf.setFont('Helvetica', 2.2*mm)
                mx, my = self.s(((pa[0]+pb[0])/2, (pa[1]+pb[1])/2))
                if vert:
                    pdf.saveState(); pdf.translate(mx-1*mm, my); pdf.rotate(90); pdf.drawCentredString(0, 0, val); pdf.restoreState()
                else:
                    pdf.drawCentredString(mx, my+1*mm, val)
        pdf.setDash()


views = {}
def view(name, mx, my, sx, sy, k=50):
    v = View(name, mx, my, sx, sy, k); views[name] = v; return v

# ---------------------------------------------------------------- plan, cut at 1,200 (X = x, Y = -z)
def plan(v, ceiling=False):
    X = lambda x: m(x)
    Y = lambda z: -m(z)
    # walls, outside the interior faces; the pier wall is cut through glass (sill below the cut).
    v.rect(-hw-WT, -hd-WT, hw+WT, -hd, 'CUT', '#cfc8b8')          # door wall (z=+3.5 → Y=-3500)
    v.rect(-hw-WT, hd, hw+WT, hd+WT, 'CUT', '#cfc8b8')            # counter wall
    v.rect(hw, -hd, hw+WT, hd, 'CUT', '#cfc8b8')                  # stair wall
    # pier wall: solid between bays (cut), glazing in the bays
    edges = [-hd] + [e for b in PI['bays'] for e in (m(b[0]), m(b[1]))] + [hd]
    for a, b in zip(edges[0::2], edges[1::2]):
        v.rect(-hw-WT, -b, -hw, -a, 'CUT', '#cfc8b8')
    for b in PI['bays']:
        z0, z1 = m(b[0]), m(b[1])
        for off in (-WT*.35, -WT*.65):
            v.line((-hw+off, -z1), (-hw+off, -z0), 'GLAZING')
        for i in range(1, PI['lights']):
            zz = z0 + (z1-z0)*i/PI['lights']; v.rect(-hw-WT*.8, -zz-30, -hw-WT*.2, -zz+30, 'GLAZING')
    # door opening and leaves
    dx0, dx1 = m(DR['x']-DR['width']/2), m(DR['x']+DR['width']/2)
    v.rect(dx0, -hd-WT, dx1, -hd, 'VISIBLE', '#ffffff')
    for x0, sgn in ((dx0, 1), (dx1, -1)):
        v.line((x0, -hd), (x0, -hd-950), 'VISIBLE')
        v.arc((x0, -hd), 950, 270 if sgn > 0 else 180, 360 if sgn > 0 else 270, 'OVERHEAD')
    # corner columns and pilasters
    c = m(FR['corner'])
    for sx in (-1, 1):
        for sz in (-1, 1):
            x0 = sx*hw; y0 = sz*hd
            v.rect(min(x0, x0-sx*c), min(y0, y0-sz*c), max(x0, x0-sx*c), max(y0, y0-sz*c), 'CUT', '#b5ad9c')
    for z in FR['pilasters']['z']:
        pw, pp = m(FR['pilasters']['width']), m(FR['pilasters']['proud'])
        v.rect(-hw, -m(z)-pw/2, -hw+pp, -m(z)+pw/2, 'CUT', '#b5ad9c')
    bc = FR['beamColumns']
    for x in FR['beams']['x']:
        for zf, s in ((-R['d']/2, 1), (R['d']/2, -1)):
            v.rect(X(x)-m(bc['width'])/2, Y(zf), X(x)+m(bc['width'])/2, Y(zf)+s*-m(bc['depth']), 'CUT', '#b5ad9c')
    # overhead: beams, bulkhead, stairwell
    bw = m(FR['beams']['width'])
    for x in FR['beams']['x']:
        v.rect(X(x)-bw/2, Y(FR['beams']['toZ']), X(x)+bw/2, Y(FR['beams']['fromZ']), 'OVERHEAD')
    wl = ST['well']
    v.rect(X(wl['x0']), Y(wl['z1']), X(wl['x1']), Y(wl['z0']), 'OVERHEAD')
    v.line((X(wl['x0']), Y(wl['z1'])), (X(wl['x1']), Y(wl['z0'])), 'OVERHEAD')
    if ceiling:
        for (x, z) in P['battens']:
            v.rect(X(x)-650, Y(z)-90, X(x)+650, Y(z)+90, 'VISIBLE')
            v.line((X(x)-600, Y(z)), (X(x)+600, Y(z)), 'GLAZING')
        for (x, z) in P['fans']:
            v.circle((X(x), Y(z)), 290, 'VISIBLE'); v.circle((X(x), Y(z)), 45, 'VISIBLE')
            for k in range(3):
                a = k*2*math.pi/3; v.line((X(x)+50*math.cos(a), Y(z)+50*math.sin(a)), (X(x)+250*math.cos(a), Y(z)+250*math.sin(a)), 'VISIBLE')
        v.rect(X(C['x0'])-50, Y(C['bulkhead']['z0']), X(C['x1'])+50, Y(C['bulkhead']['z1']), 'VISIBLE', '#e0d8c6')
        v.text((X(-.6), Y(-3.3)), 'BULKHEAD u/s +2,450', 2.2)
        v.text((X(-4.3), Y(3.1)), 'EXPOSED SLAB SOFFIT +3,200 · BEAMS u/s +2,800', 2.4)
        v.text((X(3.5), Y(-1.8)), 'STAIRWELL', 2.2)
        return
    # counter, screen, partitions
    v.rect(X(C['x0']), Y(C['front']), X(C['x1']), Y(C['back']), 'CUT', '#d8c3a4')
    v.line((X(C['x0']), Y(C['front'])-m(C['panel'])), (X(C['x1']), Y(C['front'])-m(C['panel'])), 'VISIBLE')
    v.line((X(C['x0']), Y(C['screen']['z'])), (X(C['x1']), Y(C['screen']['z'])), 'GLAZING')
    for x in C['screen']['posts']:
        v.rect(X(x)-25, Y(C['screen']['z'])-25, X(x)+25, Y(C['screen']['z'])+25, 'CUT')
    for i, x in enumerate(C['windows']):
        v.text((X(x)-300, Y(C['front'])-260), f'WINDOW {i+1}', 2.0)
    for p in P['partitions']:
        if p['door']:
            v.rect(X(p['x'])-50, Y(p['z1']), X(p['x'])+50, Y(p['door'][1]), 'CUT', '#cfc8b8')
            v.rect(X(p['x'])-50, Y(p['door'][0]), X(p['x'])+50, Y(p['z0']), 'CUT', '#cfc8b8')
            dz = m(p['door'][1]-p['door'][0])
            v.line((X(p['x']), Y(p['door'][1])), (X(p['x'])-dz, Y(p['door'][1])), 'VISIBLE')
            v.arc((X(p['x']), Y(p['door'][1])), dz, 90, 180, 'OVERHEAD')
        else:
            v.rect(X(p['x'])-50, Y(p['z1']), X(p['x'])+50, Y(p['z0']), 'CUT', '#cfc8b8')
    # chair behind window 2
    v.rect(X(C['windows'][1])-220, Y(C['clerkChairZ'])-210, X(C['windows'][1])+220, Y(C['clerkChairZ'])+210, 'FURNITURE')
    # seating
    S = P['seating']
    for row in S['rows']:
        x = X(row['x'])
        v.rect(x-40, Y(row['z'])-1360, x+40, Y(row['z'])+1360, 'FURNITURE')
        for leg in S['legsAt']:
            v.rect(x-220, Y(row['z']+leg)-20, x+220, Y(row['z']+leg)+20, 'FURNITURE')
    for s in D['seats']:
        x, y = X(s['x']), Y(s['z'])
        v.poly([(x-230, y-220), (x+200, y-220), (x+240, y-180), (x+240, y+180), (x+200, y+220), (x-230, y+220)], 'FURNITURE')
    # stair: treads to the cut, break line, the rest overhead
    cut_riser = int(1200 // m(ST['rise']))
    for i in range(ST['risers']):
        z = ST['footZ'] - i*ST['going']
        v.line((X(ST['x0']), Y(z)), (X(ST['x1']), Y(z)), 'STAIR' if i <= cut_riser else 'OVERHEAD')
    zc = ST['footZ'] - cut_riser*ST['going'] - .12
    v.line((X(ST['x0'])-60, Y(zc)+120), (X(ST['x1']), Y(zc)-120), 'CUT')
    v.rect(X(ST['x0'])-m(ST['stringer']), Y(ST['footZ']), X(ST['x0']), Y(ST['footZ']-(ST['risers']-1)*ST['going']), 'STAIR')
    zx = (X(ST['x0'])+X(ST['x1']))/2
    v.line((zx, Y(ST['footZ'])+150), (zx, Y(zc)+200), 'STAIR'); v.poly([(zx-60, Y(zc)+80), (zx, Y(zc)+200), (zx+60, Y(zc)+80)], 'STAIR', False)
    v.text((zx-200, Y(ST['footZ'])+260), 'UP 20R', 2.2, bold=True)
    # fixtures
    vd = P['vending']; v.rect(X(vd['x'])-360, Y(vd['z'])-500, X(vd['x'])+360, Y(vd['z'])+500, 'FURNITURE'); v.text((X(vd['x'])-330, Y(vd['z'])), 'VENDING', 1.8)
    ps = P['punchShelf']; v.rect(X(ps['x'])-m(ps['w'])/2, Y(ps['z'])-m(ps['d'])/2, X(ps['x'])+m(ps['w'])/2, Y(ps['z'])+m(ps['d'])/2, 'FURNITURE')
    b = P['bin']; v.circle((X(b['x']), Y(b['z'])), 160, 'FURNITURE')
    t = P['telephone']; v.rect(X(t['x'])-140, Y(t['z'])-130, X(t['x'])+140, Y(t['z']), 'FURNITURE')
    # section marks
    for (a, b2, lab) in [((X(3.0), Y(-3.9)), (X(3.0), Y(3.9)), 'C'), ((X(-4.9), Y(-2.75)), (X(4.9), Y(-2.75)), 'S')]:
        v.line(a, b2, 'OVERHEAD'); v.text((b2[0]+80, b2[1]+80), lab, 3.5, bold=True)
    # dimensions
    v.dim((-hw, hd+WT), (hw, hd+WT), 700)
    v.dim((-hw, -hd-WT), (dx0, -hd-WT), -600); v.dim((dx0, -hd-WT), (dx1, -hd-WT), -600); v.dim((dx1, -hd-WT), (hw, -hd-WT), -600)
    v.dim((hw+WT, -hd), (hw+WT, hd), 700, vertical=True)
    v.dim((-hw-WT, -m(PI['bays'][2][1])), (-hw-WT, -m(PI['bays'][2][0])), -600, vertical=True)
    v.dim((-hw-WT, -m(PI['bays'][1][1])), (-hw-WT, -m(PI['bays'][1][0])), -600, vertical=True)
    v.dim((-hw-WT, -m(PI['bays'][0][1])), (-hw-WT, -m(PI['bays'][0][0])), -600, vertical=True)
    v.dim((X(C['x0']), Y(C['front'])), (X(C['x1']), Y(C['front'])), -900)
    v.dim((X(ST['x0']), Y(ST['footZ'])), (X(ST['x1']), Y(ST['footZ'])), -450)
    v.text((X(-4.3), Y(-3.2)), 'TERRAZZO, BRASS STRIPS AT 1,000', 2.2)

pv = view('PLAN', 0, 0, 130, 240); plan(pv)
rv = view('RCP', 12000, 0, 410, 240); plan(rv, ceiling=True)

# ---------------------------------------------------------------- elevations (Y = height)
def frame_ends(v, h0, h1, cuts):
    """Floor and slab lines in section, and cut walls at both ends."""
    v.rect(h0-WT, -150, h1+WT, 0, 'CUT', '#cfc8b8')
    v.rect(h0-WT, H, h1+WT, H+SLAB, 'CUT', '#cfc8b8')
    for (a, b) in cuts:
        v.rect(a, 0, b, H, 'CUT', '#cfc8b8')

def beams_section(v, xs, flip=1):
    for x in xs:
        bw = m(FR['beams']['width'])
        v.rect(flip*m(x)-bw/2, H-m(FR['beams']['depth']), flip*m(x)+bw/2, H, 'CUT', '#b5ad9c')

def dado(v, a, b):
    v.line((a, m(P['dado']['height'])), (b, m(P['dado']['height'])), 'VISIBLE')
    t = m(P['dado']['tile'])
    k = a + t
    while k < b - 1:
        v.line((k, 0), (k, m(P['dado']['height'])), 'HATCH'); k += t
    y = t
    while y < m(P['dado']['height']) - 1:
        v.line((a, y), (b, y), 'HATCH'); y += t

# A: pier wall, looking west; horizontal = -z
ea = view('ELEV-A', 0, -12000, 110, 250)
frame_ends(ea, -hd, hd, [(-hd-WT, -hd), (hd, hd+WT)])
beams_section(ea, [], 1)
edges = [-hd] + [e for b in PI['bays'] for e in (-m(b[1]), -m(b[0]))][::-1] + [hd]
ea.rect(-hd, 0, hd, m(PI['sill']), 'VISIBLE'); dado(ea, -hd, hd)
ea.rect(-hd, m(PI['head']), hd, H, 'VISIBLE')
for b in PI['bays']:
    h0, h1 = -m(b[1]), -m(b[0])
    ea.rect(h0, m(PI['sill']), h1, m(PI['head']), 'GLAZING')
    ea.line((h0, m(PI['transom'])), (h1, m(PI['transom'])), 'GLAZING')
    for i in range(1, PI['lights']):
        hh = h0 + (h1-h0)*i/PI['lights']; ea.line((hh, m(PI['sill'])), (hh, m(PI['transom'])), 'GLAZING')
    ea.text((h0+100, m(PI['sill'])+120), 'PIER WINDOW', 2)
for z in FR['pilasters']['z']:
    pw = m(FR['pilasters']['width']); ea.rect(-m(z)-pw/2, 0, -m(z)+pw/2, H, 'VISIBLE', '#e5dfd1')
for s in (-1, 1):
    ea.rect(s*hd - s*m(FR['corner']), 0, s*hd, H, 'VISIBLE', '#e5dfd1')
ea.dim((-hd, 0), (-hd, m(PI['sill'])), -600, vertical=True)
ea.dim((-hd, m(PI['sill'])), (-hd, m(PI['transom'])), -600, vertical=True)
ea.dim((-hd, m(PI['transom'])), (-hd, m(PI['head'])), -600, vertical=True)
ea.dim((-hd, m(PI['head'])), (-hd, H), -600, vertical=True)
for b in PI['bays']:
    ea.dim((-m(b[1]), H+SLAB), (-m(b[0]), H+SLAB), 400)

# B: counter wall, looking south (toward -z); horizontal = x
eb = view('ELEV-B', 12000, -12000, 390, 250)
frame_ends(eb, -hw, hw, [(-hw-WT, -hw), (hw, hw+WT)])
beams_section(eb, FR['beams']['x'])
x0, x1 = m(C['x0']), m(C['x1'])
eb.rect(x0, 0, x1, m(C['height']), 'VISIBLE', '#d8c3a4')
eb.rect(x0, 0, x1, m(C['kick']), 'VISIBLE', '#59605a')
eb.rect(x0-50, m(C['height'])-m(C['top']), x1+50, m(C['height']), 'VISIBLE')
for k in range(1, 8):
    xx = x0 + (x1-x0)*k/8; eb.line((xx, m(C['kick'])), (xx, m(C['height'])-m(C['top'])), 'HATCH')
for x in C['screen']['posts']:
    eb.rect(m(x)-25, m(C['height']), m(x)+25, m(C['screen']['top']), 'VISIBLE')
eb.line((x0, m(C['screen']['top'])), (x1, m(C['screen']['top'])), 'VISIBLE')
eb.rect(x0, m(C['signBand']['bottom']), x1, m(C['signBand']['top']), 'VISIBLE')
eb.rect(x0-50, m(C['bulkhead']['bottom']), x1+50, H, 'VISIBLE', '#ece6d8')
bd = P['departuresBoard']
eb.rect(m(bd['x']-bd['w']/2), m(bd['y']-bd['h']/2), m(bd['x']+bd['w']/2), m(bd['y']+bd['h']/2), 'VISIBLE', '#3b4c44')
eb.text((m(bd['x']-bd['w']/2)+120, m(bd['y'])-40), 'DEPARTURES BOARD (LIVE)', 2.2)
for i, x in enumerate(C['windows']):
    eb.rect(m(x)-950, m(C['signBand']['bottom'])+15, m(x)+950, m(C['signBand']['top'])-15, 'VISIBLE')
    eb.circle((m(x), 1300), 60, 'GLAZING'); eb.rect(m(x)-250, m(C['height']), m(x)+250, m(C['height'])+40, 'VISIBLE')
    eb.text((m(x)-250, 1500), f'WINDOW {i+1}', 2)
for p in P['partitions']:
    eb.rect(m(p['x'])-50, 0, m(p['x'])+50, H, 'CUT', '#cfc8b8')
vd = P['vending']; eb.rect(m(vd['x'])-360, 0, m(vd['x'])+360, 1830, 'FURNITURE'); eb.text((m(vd['x'])-300, 1000), 'VENDING', 1.8)
eb.dim((x0, 0), (x0, m(C['height'])), -500, vertical=True)
eb.dim((x0, m(C['height'])), (x0, m(C['screen']['top'])), -500, vertical=True)
eb.dim((x0, m(C['signBand']['bottom'])), (x0, m(C['signBand']['top'])), -500, vertical=True)
eb.dim((x0, m(C['bulkhead']['bottom'])), (x0, H), -500, vertical=True)
eb.dim((x0, H+SLAB), (x1, H+SLAB), 400)
eb.dim((m(-2.1)+150, H-400), (m(-2.1)+150, H), 300, vertical=True)

# C: section through the stair, looking east; horizontal = z
ec = view('ELEV-C', 0, -24000, 110, 120)
frame_ends(ec, -hd, hd, [(-hd-WT, -hd), (hd, hd+WT)])
wl = ST['well']
ec.rect(m(wl['z0']), H, m(wl['z1']), H+SLAB, 'VISIBLE', '#ffffff')
pts = [(m(ST['footZ'])+20, 0)]
for i in range(ST['risers']):
    z = ST['footZ'] - i*ST['going']
    y0, y1 = m(i*ST['rise']), m((i+1)*ST['rise'])
    pts += [(m(z), y0), (m(z), y1), (m(z-ST['going']), y1)] if i < ST['risers']-1 else [(m(z), y0), (m(z), y1)]
ec.poly(pts + [(m(ST['footZ']-(ST['risers']-1)*ST['going']), m(ST['floorToFloor'] if 'floorToFloor' in ST else R['floorToFloor'])-260), (m(ST['footZ'])+20, -0)], 'STAIR', False)
ec.line((m(ST['footZ']), m(ST['handrailY'])), (m(ST['footZ']-(ST['risers']-1)*ST['going']), m(ST['handrailY']+(ST['risers']-1)*ST['rise'])), 'STAIR')
vd = P['vending']; ec.rect(m(vd['z'])-500, 0, m(vd['z'])+500, 1830, 'FURNITURE'); ec.text((m(vd['z'])-300, 900), 'VENDING', 1.8)
po = P['poster']; ec.rect(m(po['z'])-m(po['w'])/2, m(po['y']-po['h']/2), m(po['z'])+m(po['w'])/2, m(po['y']+po['h']/2), 'VISIBLE')
dado(ec, -hd, m(ST['footZ']-(ST['risers']-1)*ST['going']) - 300)
ec.dim((m(ST['footZ']), 0), (m(ST['footZ']-ST['going']), 0), -350, label=f"GOING {m(ST['going']):.0f}")
ec.dim((m(ST['footZ'])+300, 0), (m(ST['footZ'])+300, m(R['floorToFloor'])), 400, label=f"20R × {m(ST['rise']):.0f} = {m(R['floorToFloor']):.0f}", vertical=True)
ec.dim((m(wl['z0']), H+SLAB), (m(wl['z1']), H+SLAB), 400, label='STAIRWELL')
ec.text((-hd+200, H-300), 'SECTION C-C THROUGH THE STAIR, LOOKING EAST', 2.4, bold=True)

# D: door wall, looking north (+z); horizontal = -x
ed = view('ELEV-D', 12000, -24000, 390, 120)
frame_ends(ed, -hw, hw, [(-hw-WT, -hw), (hw, hw+WT)])
beams_section(ed, FR['beams']['x'], -1)
dx0, dx1 = -m(DR['x']+DR['width']/2), -m(DR['x']-DR['width']/2)
ed.rect(dx0, 0, dx1, m(DR['height']), 'GLAZING'); ed.line(((dx0+dx1)/2, 0), ((dx0+dx1)/2, m(DR['height'])), 'GLAZING')
ed.rect(dx0, m(DR['height']), dx1, m(DR['height']+DR['fanlight']), 'GLAZING')
for xx in (dx0+150, dx1-150):
    ed.line((xx if xx < 0 else xx, 900), (xx, 1200), 'VISIBLE')
dado(ed, -hw, dx0); dado(ed, dx1, hw)
ck = P['clock']; ed.circle((-m(ck['x']), m(ck['y'])), m(ck['radius']), 'VISIBLE'); ed.circle((-m(ck['x']), m(ck['y'])), m(ck['radius'])-30, 'VISIBLE')
ed.line((-m(ck['x']), m(ck['y'])), (-m(ck['x']), m(ck['y'])+170), 'VISIBLE'); ed.line((-m(ck['x']), m(ck['y'])), (-m(ck['x'])+110, m(ck['y'])+40), 'VISIBLE')
ed.text((-m(ck['x'])+320, m(ck['y'])), 'WORKING CLOCK', 2)
sm = P['strait']; ed.rect(-m(sm['x']+sm['w']/2), m(sm['y']-sm['h']/2), -m(sm['x']-sm['w']/2), m(sm['y']+sm['h']/2), 'VISIBLE'); ed.text((-m(sm['x'])-300, m(sm['y'])), 'MAP OF THE STRAIT', 2)
nb = P['noticeBoard']; ed.rect(-m(nb['x1']), m(nb['y0']), -m(nb['x0']), m(nb['y1']), 'VISIBLE'); ed.text((-m(nb['x1'])+60, m(nb['y1'])+80), 'NOTICES', 1.8)
ed.rect(-m(P['extinguisher']['x'])-75, 270, -m(P['extinguisher']['x'])+75, 870, 'FURNITURE')
ps = P['punchShelf']; ed.rect(-m(ps['x']+ps['w']/2), 0, -m(ps['x']-ps['w']/2), m(ps['h']), 'FURNITURE')
pts = [(-m(ST['x0']), 0)]
for i in range(6):
    pts += [(-m(ST['x0']), m((i+1)*ST['rise']))]
ed.rect(-m(ST['x1']), 0, -m(ST['x0']), m(ST['rise']*7), 'STAIR')
ed.dim((dx0, 0), (dx1, 0), -400)
ed.dim((dx1+200, 0), (dx1+200, m(DR['height'])), 300, vertical=True)
ed.dim((dx1+200, m(ck['y'])-m(ck['radius'])), (dx1+200, m(ck['y'])+m(ck['radius'])), 300, vertical=True)

# ---------------------------------------------------------------- 1:20 details
dc = view('DETAIL-COUNTER', 0, -36000, 270, 130, 20)
cf, cb, ch = m(C['front']), m(C['back']), m(C['height'])
# section through the counter: public side to the right (+z → right)
dc.rect(cb, ch-m(C['top']), cf+50, ch, 'CUT', '#8a6a4a')
dc.rect(cf-m(C['panel']), m(C['kick']), cf-m(C['panel'])+25, ch-m(C['top']), 'CUT', '#b08a62')
dc.rect(cf-m(C['panel']), 0, cf-m(C['panel'])+60, m(C['kick']), 'CUT', '#59605a')
dc.rect(cb+60, 0, cb+120, ch-m(C['top']), 'VISIBLE')
dc.rect(m(C['screen']['z'])-12, ch, m(C['screen']['z'])+12, m(C['screen']['top']), 'GLAZING')
dc.rect(m(C['screen']['z'])-40, m(C['signBand']['bottom']), m(C['screen']['z'])+40, m(C['signBand']['top']), 'VISIBLE')
dc.rect(m(C['bulkhead']['z0']), m(C['bulkhead']['bottom']), m(C['bulkhead']['z1']), H, 'CUT', '#cfc8b8')
dc.rect(-hd-WT, 0, -hd, H, 'CUT', '#cfc8b8')
dc.line((-hd-WT, 0), (cf+800, 0), 'CUT')
dc.rect(m(C['screen']['z'])-250, ch+0, m(C['screen']['z'])+250, ch+30, 'VISIBLE')
dc.dim((cb, ch), (cf+50, ch), 300, label=f"TOP {m(C['front']-C['back'])+50:.0f}")
dc.dim((cf+400, 0), (cf+400, ch), 0, vertical=True)
dc.dim((cf+400, ch), (cf+400, m(C['screen']['top'])), 0, vertical=True)
dc.dim((cf+400, m(C['signBand']['bottom'])), (cf+400, H), 0, vertical=True)
dc.text((cb-300, -400), 'SECTION S-S THROUGH THE COUNTER AT WINDOW 2, 1:20', 2.6, bold=True)
dc.text((cf+80, 1400), 'TOUGHENED GLASS SCREEN 10, SPEAK GRILLE Ø120', 2)
dc.text((cf+80, 350), 'PLYWOOD FRONT ON SOFTWOOD FRAME, STEEL KICK', 2)

ds = view('DETAIL-SEAT', 12000, -36000, 42, 300, 20)
S = P['seating']
sy, sh, sb = m(S['seatY']), m(S['shell']), m(S['back'])
ds.poly([(-sh/2, sy), (sh/2-40, sy), (sh/2, sy+30), (sh/2+20, sy+60), (sh/2+60, sy+sb+60), (sh/2+20, sy+sb+80), (sh/2-30, sy+70), (-sh/2+20, sy+50), (-sh/2, sy+20)], 'CUT')
ds.rect(-40, m(S['beamY'])-40, 40, m(S['beamY'])+40, 'CUT', '#8e979a')
ds.poly([(-220, 0), (-30, m(S['beamY'])-40), (30, m(S['beamY'])-40), (220, 0)], 'VISIBLE', False)
ds.line((-400, 0), (500, 0), 'CUT')
ds.dim((-sh/2, 0), (-sh/2, m(S['surfaceY'])), -250, vertical=True)
ds.dim((-sh/2, 0), (sh/2, 0), -250)
ds.text((-400, -500), 'MOULDED GRP SEAT ON 80 × 80 STEEL BEAM, 1:20', 2.6, bold=True)
ds.text((-400, -700), f"5 SEATS AT {m(S['pitch']):.0f} CENTRES, TWO ROWS FACING THE PIER", 2.2)

# ---------------------------------------------------------------- sheets
def sheet(num, title, names, notes):
    pdf.setStrokeColor(HexColor('#173638')); pdf.setLineWidth(.35*mm); pdf.rect(10*mm, 10*mm, 574*mm, 400*mm)
    pdf.rect(10*mm, 10*mm, 574*mm, 26*mm)
    pdf.setFillColor(HexColor('#173638')); pdf.setFont('Helvetica-Bold', 7*mm); pdf.drawString(16*mm, 24*mm, 'MINATO PORT TERMINAL · WAITING HALL')
    pdf.setFont('Helvetica', 3.4*mm); pdf.drawString(16*mm, 16*mm, f'{num}  ·  {title}  ·  revision W1  ·  9 December 2026  ·  dimensions in millimetres')
    pdf.setFont('Helvetica', 2.6*mm)
    for i, n in enumerate(notes):
        pdf.drawString(330*mm, (28-i*4.2)*mm, n)
    for n in names:
        v = views[n]; v.draw()
        label = {'PLAN': 'GROUND PLAN, CUT AT +1,200 · 1:50', 'RCP': 'REFLECTED CEILING PLAN · 1:50',
                 'ELEV-A': 'A · PIER WALL, LOOKING WEST · 1:50', 'ELEV-B': 'B · COUNTER WALL, LOOKING SOUTH · 1:50',
                 'ELEV-C': 'C · STAIR WALL (SECTION C-C), LOOKING EAST · 1:50', 'ELEV-D': 'D · DOOR WALL, LOOKING NORTH · 1:50',
                 'DETAIL-COUNTER': '', 'DETAIL-SEAT': ''}[n]
        if label:
            pdf.setFillColor(HexColor('#173638')); pdf.setFont('Helvetica-Bold', 3.4*mm)
            ox = {'PLAN': -hw-WT, 'RCP': -hw-WT}.get(n, -hd-WT if n in ('ELEV-A', 'ELEV-C') else -hw-WT)
            oy = {'PLAN': -hd-WT-1500, 'RCP': -hd-WT-1500}.get(n, -1300)
            pdf.drawString(*v.s((ox, oy)), label)
    pdf.showPage()

sheet('PH-W1-01', SHEETS[0][1], ['PLAN', 'RCP'], ['Room 9,000 × 7,000 × 3,200 clear; floor to floor 3,500.', 'Doors on the +z wall; you enter facing the counter.', 'Seats, colliders and live signs are placed from the same plan.'])
sheet('PH-W1-02', SHEETS[1][1], ['ELEV-A', 'ELEV-B', 'ELEV-C', 'ELEV-D'], ['Elevations are interior faces.', 'Beams 300 × 400 downstand, spanning the 7,000 depth.', 'Clock hands are driven by the town clock in the game.'])
# schedule sheet
pdf.setFillColor(HexColor('#173638')); pdf.setFont('Helvetica-Bold', 4*mm); pdf.drawString(380*mm, 380*mm, 'FINISH SCHEDULE W1')
y = 370
for key, f in F['materials'].items():
    pdf.setFillColor(HexColor(f['hex'])); pdf.rect(380*mm, (y-1)*mm, 8*mm, 5*mm, stroke=1, fill=1)
    pdf.setFillColor(HexColor('#173638')); pdf.setFont('Helvetica-Bold', 2.8*mm); pdf.drawString(392*mm, (y+1.5)*mm, key)
    pdf.setFont('Helvetica', 2.5*mm); pdf.drawString(430*mm, (y+1.5)*mm, f['where'][:70]); y -= 8
pdf.setFont('Helvetica-Bold', 3*mm); pdf.drawString(380*mm, (y-4)*mm, 'BUDGET'); pdf.setFont('Helvetica', 2.6*mm)
for i, (k, v) in enumerate(F['budget'].items()):
    pdf.drawString(380*mm, (y-10-i*4.5)*mm, f'{k}: {v}')
sheet('PH-W1-03', SHEETS[2][1], ['DETAIL-COUNTER', 'DETAIL-SEAT'], ['Edges bevelled inside the drawn envelope (see schedule).', 'Glass in the game is the game\'s own, over the pier view.'])
pdf.save()

# paper layouts: one per sheet, viewports onto the model-space drawings
for num, title in SHEETS:
    lay = doc.layouts.new(num)
    lay.page_setup(size=(594, 420), margins=(0, 0, 0, 0), units='mm')
    lay.add_lwpolyline([(10, 10), (584, 10), (584, 410), (10, 410)], close=True, dxfattribs={'layer': 'SHEET'})
    lay.add_text(f'MINATO PORT TERMINAL WAITING HALL · {num} · {title}', height=5, dxfattribs={'layer': 'SHEET'}).set_placement((16, 18))
    names = {'PH-W1-01': ['PLAN', 'RCP'], 'PH-W1-02': ['ELEV-A', 'ELEV-B', 'ELEV-C', 'ELEV-D'], 'PH-W1-03': ['DETAIL-COUNTER', 'DETAIL-SEAT']}[num]
    for n in names:
        v = views[n]
        size = (12000/v.k*0.95, 9000/v.k*0.95)
        cx, cy = v.sx + 4500/v.k, v.sy + 1500/v.k
        lay.add_viewport(center=(cx, cy), size=size, view_center_point=(v.mx+4500 if v.k == 50 else v.mx-1500, v.my+1500), view_height=size[1]*v.k)
doc.saveas(OUT / 'PH-W1.dxf')
audit = doc.audit()
summary = {'revision': 'W1', 'units': 'mm', 'sheets': [s[0] for s in SHEETS], 'views': list(views), 'dxf_errors': len(audit.errors),
           'dxf_fixes': len(audit.fixes), 'room_mm': [W, DP, H], 'risers': ST['risers'], 'rise_mm': m(ST['rise']), 'going_mm': m(ST['going']),
           'seats': len(D['seats']), 'colliders': len(D['colliders'])}
(OUT / 'audit-w1.json').write_text(json.dumps(summary, indent=2) + '\n')
print(json.dumps(summary))
