#!/usr/bin/env python3
"""Draw the nest in real-mm CAD first. No Blender model is made by this tool.

python3 tools/cad/draw-gull-nest.py
CAD outputs are generated, never hand-edited. Native FreeCAD sketches and DXF
share art/props/gull-nest/design.json with the later Blender builder.
"""
import hashlib
import json
import math
import os
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'art/props/gull-nest'
SPEC = OUT / 'design.json'
os.environ.setdefault('MPLCONFIGDIR','/tmp/johansson-nest-matplotlib')
os.environ.setdefault('XDG_CACHE_HOME','/tmp/johansson-nest-cache')


def outline(rx, ry, count=96):
    # A measured design envelope, with a quiet irregular edge inside it.
    result = []
    for i in range(count):
        t = i / count * math.tau
        irregular = 1 - math.sin(2*t)**2 * (.018 * (1 - math.cos(5*t)) + .012 * (1 - math.cos(9*t)))
        result.append((rx * math.cos(t) * irregular, ry * math.sin(t) * irregular))
    return result


def native(spec):
    # Use FreeCAD's installed Python, isolated from the plotting process.
    import FreeCAD as App
    import Part
    doc = App.newDocument('SakuraGullNestCAD')
    params = doc.addObject('App::FeaturePython', 'DesignDimensions')
    params.Label = 'Nest dimensions · mm · authored cartoon design'
    for name, value in [('OutsideWidth',spec['outside'][0]),('OutsideDepth',spec['outside'][1]),
                        ('RimHeight',spec['outside'][2]),('CupWidth',spec['cupOpening'][0]),
                        ('CupDepth',spec['cupOpening'][1]),('CupFloor',spec['cupFloor'])]:
        params.addProperty('App::PropertyLength',name,'Design');setattr(params,name,value)
    params.addProperty('App::PropertyString','Source','Design');params.Source='design.json revision '+str(spec['revision'])
    params.addProperty('App::PropertyString','Method','Design');params.Method='2D CAD plan and section first; Blender model follows this profile.'
    for name, label, points in [
        ('OutsidePlan','PLAN · irregular grass envelope',outline(spec['outside'][0]/2,spec['outside'][1]/2)),
        ('CupPlan','PLAN · shallow cup opening',outline(spec['cupOpening'][0]/2,spec['cupOpening'][1]/2)),
        ('Section','SECTION A–A · radial profile',[(r,h) for r,h in spec['profile']]+[(-r,h) for r,h in reversed(spec['profile'][1:-1])]),
    ]:
        sketch = doc.addObject('Sketcher::SketchObject',name);sketch.Label=label
        for a,b in zip(points,points[1:]+points[:1]):
            if math.dist(a,b)>1e-9:sketch.addGeometry(Part.LineSegment(App.Vector(*a,0),App.Vector(*b,0)),False)
        if name=='Section':sketch.Placement.Base=App.Vector(780,0,0)
    doc.recompute();doc.saveAs(str(OUT/'sakura-gull-nest.FCStd'))
    report={'application':'FreeCAD','version':'.'.join(App.Version()[:3]),'objects':[
        {'name':o.Name,'type':o.TypeId,'geometry':getattr(o,'GeometryCount',None)} for o in doc.Objects],
        'scope':'Editable 2D plan and cross-section sketches; no 3D model yet.'}
    (OUT/'cad-native-report.json').write_text(json.dumps(report,indent=2)+'\n')
    App.closeDocument(doc.Name)
    reopened=App.openDocument(str(OUT/'sakura-gull-nest.FCStd'))
    assert abs(reopened.DesignDimensions.OutsideWidth.Value-spec['outside'][0])<1e-8
    for name in ['OutsidePlan','CupPlan','Section']:
        sketch=reopened.getObject(name)
        assert sketch.GeometryCount>0 and sketch.Shape.isValid(),name
    report['reopenedSketchesValid']=True
    (OUT/'cad-native-report.json').write_text(json.dumps(report,indent=2)+'\n')
    App.closeDocument(reopened.Name)


def drawing(spec):
    import ezdxf
    import matplotlib
    matplotlib.use('Agg')
    import matplotlib.pyplot as plt
    from ezdxf.addons.drawing import RenderContext, Frontend, layout, config
    from ezdxf.addons.drawing.matplotlib import MatplotlibBackend
    from ezdxf.addons.drawing.svg import SVGBackend
    doc=ezdxf.new('R2013');doc.units=4;ms=doc.modelspace()
    for name,color in [('OUTLINE',7),('DETAIL',8),('DIMENSIONS',7),('CENTRE',8),('NOTES',7)]:
        doc.layers.new(name,dxfattribs={'color':color})
    def text(value,p,size=16,layer='NOTES'):
        ms.add_text(value,dxfattribs={'height':size,'insert':p,'layer':layer})
    def line(a,b,layer='DETAIL'):
        ms.add_line(a,b,dxfattribs={'layer':layer})
    def poly(points,layer='OUTLINE',close=False):
        ms.add_lwpolyline(points,close=close,dxfattribs={'layer':layer})
    def dim(a,b,base,angle=0):
        obj=ms.add_linear_dim(base=base,p1=a,p2=b,angle=angle,dimstyle='EZDXF',
            override={'dimtxt':13,'dimasz':9,'dimexo':5,'dimexe':7,'dimgap':5,'dimtad':1,'dimdec':0,'dimclrd':7,'dimclre':7,'dimclrt':7})
        obj.render()
    poly([(-330,-355),(1110,-355),(1110,695),(-330,695)],close=True)
    text('JOHANSSON WORLD  /  SAKURA ROOFTOP GULL NEST',(-285,630),24)
    text('CAD FIRST  -  PLAN + SECTION  -  ALL DIMENSIONS IN mm',(-285,591),16)
    text('N-01   |   REV 1   |   28 NOV 2026   |   ORIGINAL CARTOON PROP',(-285,559),13)
    line((-285,535),(1065,535),'OUTLINE')
    cy=195
    outer=outline(spec['outside'][0]/2,spec['outside'][1]/2)
    cup=outline(spec['cupOpening'][0]/2,spec['cupOpening'][1]/2)
    poly([(x,y+cy) for x,y in outer],close=True)
    poly([(x,y+cy) for x,y in cup],close=True)
    # Sparse strokes describe gathered material, never a woven basket.
    for i in range(43):
        t=i*2.399963229728653;r=.72+.17*math.sin(i*3.1)**2;dt=.1+.07*(i%3)
        pts=[]
        for k in range(4):
            a=t+(k-1.5)*dt;pts.append((250*r*math.cos(a),cy+215*r*math.sin(a)))
        poly(pts,'DETAIL')
    line((-275,cy),(275,cy),'CENTRE');text('A',(-299,cy-5),15);text('A',(286,cy-5),15)
    line((0,cy-235),(0,cy+235),'CENTRE')
    dim((-250,cy),(250,cy),(0,cy-279))
    dim((0,cy-215),(0,cy+215),(-291,cy),90)
    dim((-130,cy),(130,cy),(0,cy+275))
    text('PLAN  -  irregular grass / seaweed bed',(-240,-143),17)
    # Same physical radial section as the native sketch and Blender source.
    cx=780;sy=152
    profile=spec['profile'];section=[(-r,h) for r,h in reversed(profile)]+[(r,h) for r,h in profile[1:]]
    poly([(cx+r,sy+h) for r,h in section],close=True)
    line((cx-280,sy),(cx+280,sy),'OUTLINE')
    text('roof contact plane  /  model origin y = 0',(cx-225,sy-34),12)
    dim((cx-250,sy),(cx+250,sy),(cx,sy-90))
    dim((cx+180,sy),(cx+180,sy+95),(cx+302,sy),90)
    dim((cx,sy),(cx,sy+25),(cx-40,sy),90)
    text('SECTION A-A  -  low mound, shallow hollow',(cx-245,-143),17)
    line((-285,-182),(1065,-182),'OUTLINE')
    for i,value in enumerate([
        '01  Low, loose grass and seaweed mound with a few twigs; no woven wall.',
        '02  Outside 500 x 430; rim 95; shallow cup opening 260 x 220; floor 25.',
        '03  Dimensions are our cartoon design choices, not biological measurements.',
        '04  Native FreeCAD sketches + DXF govern the later Blender model. No eggs or chicks.',
        '05  Roof frame/placement: gull-home-layout.js; underside meets Sakura upper roof.'
    ]):text(value,(-280,-218-i*25),13)
    doc.saveas(OUT/'sakura-gull-nest.dxf')
    context=RenderContext(doc);cfg=config.Configuration(background_policy=config.BackgroundPolicy.WHITE,
        color_policy=config.ColorPolicy.BLACK, line_policy=config.LinePolicy.ACCURATE)
    fig=plt.figure(figsize=(15,11));ax=fig.add_axes([0,0,1,1]);ax.set_aspect('equal');ax.set_axis_off()
    Frontend(context,MatplotlibBackend(ax),config=cfg).draw_layout(ms,finalize=True)
    fig.savefig(OUT/'sakura-gull-nest-cad.png',dpi=130,facecolor='white');plt.close(fig)
    backend=SVGBackend();Frontend(context,backend,config=cfg).draw_layout(ms,finalize=True)
    svg=backend.get_string(layout.Page(420,297,layout.Units.mm,margins=layout.Margins.all(8)))
    (OUT/'sakura-gull-nest-cad.svg').write_text(svg)
    reread=ezdxf.readfile(OUT/'sakura-gull-nest.dxf');audit=reread.audit()
    assert not audit.has_errors, str(audit.errors)
    return {'units':'mm','dxfEntities':len(reread.modelspace()),'dxfAuditErrors':len(audit.errors),
        'dimensions':spec['outside'],'cupOpening':spec['cupOpening'],'cupFloor':spec['cupFloor']}


def main():
    spec=json.loads(SPEC.read_text());OUT.mkdir(parents=True,exist_ok=True)
    if '--native-only' in sys.argv:native(spec);return
    result=drawing(spec)
    # Distribution Python matches FreeCAD's native extension ABI.
    env=dict(os.environ);env['PYTHONPATH']='/usr/lib/freecad/lib'+os.pathsep+env.get('PYTHONPATH','')
    subprocess.run(['/usr/bin/python3',str(Path(__file__).resolve()),'--native-only'],env=env,check=True)
    result['native']=json.loads((OUT/'cad-native-report.json').read_text())
    result['designSha256']=hashlib.sha256(SPEC.read_bytes()).hexdigest()
    result['generatorSha256']=hashlib.sha256(Path(__file__).read_bytes()).hexdigest()
    result['files']={p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in OUT.iterdir()
        if p.suffix in ['.FCStd','.dxf','.png','.svg']}
    (OUT/'cad-report.json').write_text(json.dumps(result,indent=2)+'\n')
    print(json.dumps({'cad':str(OUT),'auditErrors':result['dxfAuditErrors'],'native':result['native']['version']}))


if __name__=='__main__':main()
