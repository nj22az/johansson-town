"""Chin & Tetsuo's dock workshop, revision DW-2: the measured CAD set.

Reads art/dock-workshop/cad/design-dw2.json (written by tools/export-dock-workshop-plan.mjs from
src/workshop/dock-workshop-plan.js and every fitting in the room) and draws, in millimetres, on one A2 sheet:
  plan cut at 1,200 (walls, door D1, window W1, every fitting's footprint, the clear zones hatched),
  elevation A, the street wall seen from inside (D1, W1 and what stands against it),
  elevation C, the back wall (the name board S1 and the benches under it),
to art/dock-workshop/cad/DW-2.dxf (model space 1:1, layers) and art/dock-workshop/cad/DW-2.pdf.
Run: python tools/dock-workshop-cad-dw2.py
"""
import json
from pathlib import Path
import ezdxf
from reportlab.pdfgen import canvas
from reportlab.lib.units import mm
from reportlab.lib.colors import HexColor

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'art/dock-workshop/cad'
D = json.loads((OUT / 'design-dw2.json').read_text())
P = D['plan']
R = P['room']
W, DP, H, T = R['w'] * 1000, R['d'] * 1000, R['h'] * 1000, R['wall'] * 1000
hw, hd = W / 2, DP / 2
m = lambda v: v * 1000

doc = ezdxf.new('R2010', setup=True)
doc.units = 4
msp = doc.modelspace()
LAYERS = {'CUT': (7, '#1d2b2c', .5), 'OPENING': (5, '#4f7ea0', .25), 'FURNITURE': (3, '#5b6a3e', .18),
          'ZONE': (1, '#b04a3a', .18), 'TEXT': (7, '#173638', .1), 'SHEET': (7, '#173638', .35)}
for name, (col, _, _) in LAYERS.items():
    doc.layers.add(name, color=col)
pdf = canvas.Canvas(str(OUT / 'DW-2.pdf'), pagesize=(594 * mm, 420 * mm))
pdf.setTitle('Dock workshop DW-2: plan and elevations')


class View:
    def __init__(self, mx, my, sx, sy, k=50):
        self.mx, self.my, self.sx, self.sy, self.k = mx, my, sx, sy, k

    def s(self, p):
        return ((self.sx + p[0] / self.k) * mm, (self.sy + p[1] / self.k) * mm)

    def rect(self, x0, y0, x1, y1, layer, fill=None):
        pts = [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
        msp.add_lwpolyline([(self.mx + x, self.my + y) for x, y in pts], close=True, dxfattribs={'layer': layer})
        _, colour, lw = LAYERS[layer]
        pdf.setStrokeColor(HexColor(colour)); pdf.setLineWidth(lw * mm)
        a, b = self.s((x0, y0)), self.s((x1, y1))
        if fill:
            pdf.setFillColor(HexColor(fill), alpha=.35)
        pdf.rect(a[0], a[1], b[0] - a[0], b[1] - a[1], stroke=1, fill=1 if fill else 0)

    def text(self, x, y, t, size=2.2):
        msp.add_text(t, height=size * self.k, dxfattribs={'layer': 'TEXT', 'insert': (self.mx + x, self.my + y)})
        pdf.setFillColor(HexColor('#173638')); pdf.setFont('Helvetica', size * 2.6)
        pdf.drawString(*self.s((x, y)), t)


def title(v, x, y, t):
    pdf.setFillColor(HexColor('#173638')); pdf.setFont('Helvetica-Bold', 11)
    pdf.drawString(*v.s((x, y)), t)
    msp.add_text(t, height=150, dxfattribs={'layer': 'TEXT', 'insert': (v.mx + x, v.my + y)})


items = [i for i in D['items']]
zones = {z['id']: z for z in D['zones']}

# ---- plan, cut at 1,200: x across, the street (+z) at the bottom of the sheet ----
pl = View(0, 0, 150, 160)
fy = lambda z: -m(z)  # street at the bottom
pl.rect(-hw - T, fy(-R['d'] / 2) , hw + T, fy(-R['d'] / 2) + T, 'CUT', '#55605f')
for sx in (-1, 1):
    x0 = sx * hw if sx > 0 else -hw - T
    pl.rect(x0, fy(R['d'] / 2), x0 + T, fy(-R['d'] / 2), 'CUT', '#55605f')
for x0, x1, y0, y1 in D['streetWall']:
    if y0 <= 1.2 <= y1:  # pieces the 1,200 cut passes through
        pl.rect(m(x0), fy(R['d'] / 2) - T, m(x1), fy(R['d'] / 2), 'CUT', '#55605f')
door, win = P['door'], P['window']
pl.rect(m(win['x'] - win['w'] / 2), fy(R['d'] / 2) - T, m(win['x'] + win['w'] / 2), fy(R['d'] / 2), 'OPENING', '#9fc3d6')
for it in items:
    if it['max'][1] < .05 or it['min'][1] > 2.3:
        continue
    pl.rect(m(it['min'][0]), fy(it['max'][2]), m(it['max'][0]), fy(it['min'][2]), 'FURNITURE')
for z in zones.values():
    pl.rect(m(z['min'][0]), fy(z['max'][2]), m(z['max'][0]), fy(z['min'][2]), 'ZONE', '#e2a397')
    pl.text(m(z['min'][0]), fy(z['min'][2]) + 60, z['id'] + ' clear')
title(pl, -hw - T, fy(-R['d'] / 2) + T + 250, 'PLAN, cut at 1,200  (1:50)   street wall at the bottom')

# ---- elevation A: the street wall from inside (looking +z, so x runs east to west across the sheet) ----
ea = View(20000, 0, 360, 250)
ex = lambda x: -m(x)
ea.rect(ex(R['w'] / 2), 0, ex(-R['w'] / 2), H, 'CUT')
ea.rect(ex(door['x'] + door['w'] / 2), 0, ex(door['x'] - door['w'] / 2), m(door['head']), 'OPENING', '#9fc3d6')
ea.rect(ex(win['x'] + win['w'] / 2), m(win['sill']), ex(win['x'] - win['w'] / 2), m(win['head']), 'OPENING', '#9fc3d6')
for it in items:
    if it['max'][2] > R['d'] / 2 - .6 and it['max'][1] > .05 and it['min'][1] < 2.75:
        ea.rect(ex(it['max'][0]), m(it['min'][1]), ex(it['min'][0]), m(it['max'][1]), 'FURNITURE')
for zid in ('D1', 'W1'):
    z = zones[zid]
    ea.rect(ex(z['max'][0]), m(z['min'][1]), ex(z['min'][0]), m(z['max'][1]), 'ZONE', '#e2a397')
ea.text(ex(win['x'] + win['w'] / 2), m(win['head']) + 60, 'W1  %d x %d, sill %d' % (m(win['w']), m(win['head'] - win['sill']), m(win['sill'])))
ea.text(ex(door['x'] + door['w'] / 2), m(door['head']) + 60, 'D1  %d x %d' % (m(door['w']), m(door['head'])))
title(ea, ex(R['w'] / 2), H + 300, 'ELEVATION A, street wall from inside  (1:50)')

# ---- elevation C: the back wall (looking -z, x runs west to east) ----
ec = View(20000, -6000, 360, 110)
ec.rect(-hw, 0, hw, H, 'CUT')
for it in items:
    if it['min'][2] < -R['d'] / 2 + .9 and it['max'][1] > .05 and it['min'][1] < 2.75:
        ec.rect(m(it['min'][0]), m(it['min'][1]), m(it['max'][0]), m(it['max'][1]), 'FURNITURE')
s = P['sign']
ec.rect(m(s['x'] - s['w'] / 2), m(s['y'] - s['h'] / 2), m(s['x'] + s['w'] / 2), m(s['y'] + s['h'] / 2), 'OPENING', '#22404f')
ec.text(m(s['x'] - s['w'] / 2), m(s['y'] + s['h'] / 2) + 60, 'S1 name board %d x %d on 50 standoffs' % (m(s['w']), m(s['h'])))
title(ec, -hw, H + 300, 'ELEVATION C, back wall  (1:50)')

# ---- title block ----
pdf.setFont('Helvetica-Bold', 14); pdf.setFillColor(HexColor('#173638'))
pdf.drawString(40 * mm, 400 * mm, 'Dock Electrical & Repair Workshop  ·  DW-2  ·  plan and elevations')
pdf.setFont('Helvetica', 9)
pdf.drawString(40 * mm, 393 * mm, 'Source: src/workshop/dock-workshop-plan.js. %d fittings checked, %d clashes with the clear zones (red hatch).'
               % (len(items), len(D['clashes'])))
pdf.showPage(); pdf.save()
doc.saveas(OUT / 'DW-2.dxf')
print(json.dumps({'items': len(items), 'clashes': len(D['clashes'])}))
