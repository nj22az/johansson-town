"""Generate layered metre DXF and 3 vector A3 civil sheets from the game survey."""
import argparse, json, math, os
from pathlib import Path
import ezdxf
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A3, landscape
from reportlab.lib.units import mm

p=argparse.ArgumentParser()
p.add_argument('survey',type=Path);p.add_argument('out',type=Path)
a=p.parse_args();d=json.loads(a.survey.read_text());a.out.mkdir(exist_ok=True,parents=True)
navy='#122932'; muted='#45616a'; white='#ffffff'; cyan='#dcebf0'; deep='#1d5e75'; rgray='#78929a'; land='#f2f1e7'
pal={
 'C_COAST':(4,deep,land), 'C_CONTOUR':(94,'#a5ad94',None),
 'C_ROAD':(8,'#829095','#e3e5e0'), 'C_ROAD_AXIS':(9,'#a0a9a7',None),
 'C_HARBOUR':(4,'#405e69','#a8c4cc'), 'C_SHORE_DEFENCE':(4,'#52606d',None),
 'C_BANK':(3,'#56705b','#c4d2b8'), 'C_FIELD':(8,'#73868a','#e9ede7'),
 'C_HOME':(32,'#735e51','#e7cdb5'), 'C_MARKET':(30,'#90563d','#e3bfa8'),
 'C_CIVIC':(94,'#526850','#c9d9c3'), 'C_TRANSPORT':(5,'#235667','#b8d4d7'),
 'C_UTILITY':(200,'#725481','#dfd1e4'), 'C_RUNWAY':(8,'#627276','#a5b1b2'),
 'C_RAIL':(6,'#681a4b',None), 'C_TUNNEL':(6,'#681a4b',None),
 'C_FERRY_ROUTE':(5,'#43819f',None), 'C_ACCESS':(3,'#27634b',None), 'C_LABEL':(7,navy,None),
 'C_REGION':(3,'#6e896f','#dce5d2'), 'C_SECTION':(7,navy,None)
}
T=d.get('tunnel'); civ=d.get('civic') or []
region=d.get('region') or []
if region and isinstance(region[0],(int,float)): raise SystemExit('Invalid region polygon')
def arcs(t,sign,angle=100):
    x=t['mouth'];z=t['axis'];r=t['radius']
    return [(sign*(x+r*math.sin(math.radians(v))),z+r*(1-math.cos(math.radians(v)))) for v in range(0,angle+1,2)]

D=ezdxf.new('R2013',setup=True);D.units=6
D.header['$MEASUREMENT']=1;D.header['$LUNITS']=2;D.header['$LUPREC']=2
if 'SH_DASH' not in D.linetypes: D.linetypes.new('SH_DASH',dxfattribs={'description':'Shiosaki dashed alignment','pattern':[3,1.9,-1.1]})
for name,(aci,col,fill) in pal.items():
    D.layers.new(name,dxfattribs={'color':aci,'true_color':int(col[1:],16),
                                 'linetype':'SH_DASH' if name in ['C_TUNNEL','C_FERRY_ROUTE','C_ROAD_AXIS'] else 'CONTINUOUS'})
M=D.modelspace()
def mp(layer,pts,close=False):
    return M.add_lwpolyline(pts,close=close,dxfattribs={'layer':layer})
def mt(s,x,y,size=1):
    return M.add_text(s,dxfattribs={'insert':(x,y),'height':size,'layer':'C_LABEL'})
def lines():
    make_poly('C_REGION',region,True) if region else None
    make_poly('C_COAST',d['airportCoast'],True)
    make_poly('C_COAST',d['coast'])
    for c in d['contours']:
        for seg in c['lines']: make_poly('C_CONTOUR',seg)
    for n,pts in d['fields'].items():
        layer={'Runway':'C_RUNWAY','Passenger pier':'C_HARBOUR','Platform':'C_TRANSPORT'}.get(n,'C_FIELD')
        make_poly(layer,pts,True)
    for r in d['roads']:
        make_poly('C_ROAD',r['edge'],True)
        make_poly('C_ROAD_AXIS',r['points'])
    for b in d['banks']: make_poly('C_BANK',b['outline'],True)
    for b in d['buildings']+civ: make_poly('C_'+b['kind'].upper(),b['outline'],True)
    make_poly('C_SHORE_DEFENCE',d['breakwater'])
    make_poly('C_FERRY_ROUTE',d['launch'])
    z=d['rail']['track']
    if T:
        x=T['mouth'];q=T['gauge']/2
        for dz in [-q,q]: make_poly('C_RAIL',[(-x,z+dz),(x,z+dz)])
        for k in (-1,1):
            make_poly('C_TUNNEL',arcs(T,k))
            make_poly('C_RAIL',[(x*k,T['wingMin']),(x*k,T['wingMax'])])
    else:
        for dz in [-.71,.71]: make_poly('C_RAIL',[(-48,z+dz),(48,z+dz)])
make_poly=mp; lines()
for b in d['buildings']+civ: mt(b['name'],b['x']-b['w']/2,b['z'],.7)
for n in d['access']:
    pt=d['access'][n]
    if n=='ferryGates':
        for x,y in pt: M.add_circle((x,y),.16,dxfattribs={'layer':'C_ACCESS'})
    elif len(pt)==2:
        x,y=pt; M.add_circle((x,y),.2,dxfattribs={'layer':'C_ACCESS'})
        mt(n, x+.35, y+.28,.5)
for c0 in d['contours']:
    if c0['h']%4:continue
    for seg in c0['lines'][::max(1,len(c0['lines'])//3)]:
        mt(str(c0['h']),*seg[0],.48)
mt('SHIOSAKI | metre coordinates | East / Inland | local origin: world -318, -280',-70,-35,2.1)
mt('GAME DESIGN ONLY | NOT FOR CONSTRUCTION | infrastructure symbols are not engineered sizing',-70,-39,1.15)
if T:
    # Detail geometry is stored separately so plan coordinates are not polluted.
    detail = ezdxf.new('R2013',setup=True); detail.units=6
    detail.layers.new('PORTAL_LINING',dxfattribs={'color':7})
    detail.layers.new('TRACK_HEADS',dxfattribs={'color':6})
    detail.layers.new('REFERENCE',dxfattribs={'color':8})
    dm=detail.modelspace();h,r,w=T['spring'],T['clearRadius'],T['gauge']
    arch=[(-r,0),(-r,h)]+[(r*math.cos(math.radians(v)),h+r*math.sin(math.radians(v))) for v in range(175,-1,-5)]+[(r,0)]
    dm.add_lwpolyline(arch,dxfattribs={'layer':'PORTAL_LINING'})
    for x in [-w/2,w/2]:
        y=T['railY'];dm.add_lwpolyline([(x-.055,y-.08),(x+.055,y-.08),(x+.055,y),(x-.055,y)],close=True,dxfattribs={'layer':'TRACK_HEADS'})
    dm.add_line((-4,0),(4,0),dxfattribs={'layer':'REFERENCE'})
    for label,base,delta,textloc in [
      ('%.2f m clear span'%(2*r),(-r,0),(r,0),(0,-.8)),
      ('%.2f m clear crown'%(h+r),(r,0),(r,h+r),(3.75,2))]:
        dist=dm.add_linear_dim(base=textloc,p1=base,p2=delta,angle=0 if base[1]==delta[1] else 90,text=label)
        dist.render()
    dm.add_text('SH-C-03  R01   |   GAME DESIGN ONLY',dxfattribs={'insert':(-3,6.25),'height':.24})
    detail.set_modelspace_vport(9,center=(.3,2.7));detail.saveas(a.out/'Shiosaki-Rail-Portal-R01.dxf')
    assert not ezdxf.readfile(a.out/'Shiosaki-Rail-Portal-R01.dxf').audit().errors
D.set_modelspace_vport(490,center=(220,90))
D.saveas(a.out/'Shiosaki-Mainland-R01.dxf')
assert not ezdxf.readfile(a.out/'Shiosaki-Mainland-R01.dxf').audit().errors

W,H=landscape(A3); c=canvas.Canvas(str(a.out/'Shiosaki-Mainland-Civil-R01.pdf'),pagesize=(W,H))
c.setTitle('Shiosaki | Mainland civil plan R01')
def pen(col,sw=.6):
    c.setStrokeColor(HexColor(col));c.setLineWidth(sw)
def fill(col):c.setFillColor(HexColor(col))
def text(s,x,y,size=9,col=navy,b=False):
    fill(col);c.setFont('Helvetica-Bold' if b else 'Helvetica',size);c.drawString(x,y,s)
def path(pts,stroke=navy,bg=None,close=False,w=.6,dash=None):
    if not pts:return
    q=c.beginPath();q.moveTo(*pts[0])
    for pt in pts[1:]:q.lineTo(*pt)
    if close:q.close()
    pen(stroke,w);c.setDash(dash or [])
    if bg:fill(bg)
    c.drawPath(q,stroke=1,fill=bool(bg)); c.setDash([])
def line(x,y,x2,y2,col=navy,width=.55):path([(x,y),(x2,y2)],col,w=width)
def rect(x,y,w,h,stroke=navy,bg=None):
    path([(x,y),(x+w,y),(x+w,y+h),(x,y+h)],stroke,bg,True)
def title(n,kicker,heading,sub,scale):
    fill('#f8f6ee');c.rect(0,0,W,H,fill=1,stroke=0)
    fill(navy);c.rect(0,H-92,W,92,fill=1,stroke=0)
    text('JOHANSSON WORLD   /   SHIOSAKI',32,H-31,10,'#b7dbe0',True)
    text(heading,32,H-65,26,white,True)
    text(kicker,W-285,H-34,12,'#b7dbe0',True)
    text(sub,32,H-116,10,muted)
    line(32,71,W-32,71,navy,.9)
    text(f'{n}   /   R01',32,44,11,navy,True)
    text('GAME DESIGN ONLY   /   NOT FOR CONSTRUCTION',185,44,9,muted)
    text(scale,W-282,44,9,navy,True)
    text('DATUM: GAME LOCAL GRID  |  METRES',W-282,28,8,muted)
def legend(x,y,rows):
    for i,(l,s) in enumerate(rows):
        yy=y-20*i; co,bg=pal[l][1:]
        path([(x,yy),(x+18,yy),(x+18,yy+7),(x,yy+7)],co,bg,True,1,
             [3,2] if l in ['C_FERRY_ROUTE','C_TUNNEL'] else None)
        text(s,x+25,yy-1,8.4)
def arrow(x,y):
    path([(x,y+20),(x-5,y),(x,y+5),(x+5,y)],navy,navy,True,.8)
    text('N',x-3.5,y+24,8)
def scale_bar(x,y,m,unit):
    for i in range(4):rect(x+i*m*unit/4,y,m*unit/4,5,navy,navy if i%2==0 else white)
    for k in [0,.5,1]:text(f'{int(k*m)}'+(' m' if k==1 else ''),x+k*m*unit-2,y-13,8)
def note(x,y,k,lines):
    text(k,x,y,10,navy,True)
    for idx,l in enumerate(lines):text(l,x,y-16-13*idx,8.3,muted)

def map_frame(origin,den,ranges,size):
    global make_poly
    xx,yy=origin;xmin,xmax,ymin,ymax=ranges
    u=1000*mm/den
    def tr(pt):return (xx+(pt[0]-xmin)*u,yy+(pt[1]-ymin)*u)
    pw,ph=size
    rect(xx,yy,pw,ph,navy,cyan)
    c.saveState();cp=c.beginPath();cp.rect(xx,yy,pw,ph);c.clipPath(cp,stroke=0,fill=0)
    if d['coast']:
        fillpoly=d['coast']+[[62,90],[-62,90]]
        path([tr(pt) for pt in fillpoly],deep,land,True,.45)
    step=50 if den>1200 else 10
    for x in range(math.ceil(xmin/step)*step,math.floor(xmax)+1,step):
        v=tr((x,0))[0];line(v,yy,v,yy+ph,'#c7d4d4',.28)
        text(str(x),v+1,yy+4,6.2,muted)
    for y in range(math.ceil(ymin/step)*step,math.floor(ymax)+1,step):
        v=tr((0,y))[1];line(xx,v,xx+pw,v,'#c7d4d4',.28)
        text(str(y),xx+3,v+2,6.2,muted)
    def plot(k,pts,cl=False):
        co,bg=pal[k][1:]
        if k=='C_COAST' and pts==d['coast']:return
        if k in ['C_BANK','C_ROAD_AXIS'] and den>=1200:return
        if k=='C_SHORE_DEFENCE':
            path([tr(pt) for pt in pts],co,w=3.1 if den<1200 else 1.5)
            return
        dash=[3,2.2] if k in ['C_TUNNEL','C_FERRY_ROUTE'] else None
        width=.34 if k in ['C_CONTOUR','C_ROAD_AXIS'] else .61
        path([tr(pt) for pt in pts],co,bg if cl else None,cl,width,dash)
    make_poly=plot;lines();make_poly=mp
    return tr,u
def lab(tr,pt,tag,dx=6,dy=10, size=8.5):
    x,y=tr(pt);end=(x+dx,y+dy)
    line(x,y,*end,muted,.55);fill(navy);c.circle(x,y,1.35,fill=1,stroke=0)
    width=c.stringWidth(tag,'Helvetica-Bold',size)
    xp=end[0]+2 if dx>=0 else end[0]-width-2
    fill('#f8f6ee');c.rect(xp-2,end[1]-3,width+4,size+2,fill=1,stroke=0)
    text(tag,xp,end[1],size,navy,True)

title('SH-C-01','01   /   GENERAL ARRANGEMENT','A coastal town on the mainland',
      'From Shiosaki Harbour to the airport peninsula, with the northern hills continuing beyond the playable town.',
      'PRINT AT 100%   /   1:2500')
tr,u=map_frame((32,139),2500,(-95,660,-90,245),(880,520))
lab(tr,(-1,-18),'01  HARBOUR',-9,-22)
lab(tr,(0,34),'02  STATION',-12,31)
lab(tr,(96,23.5),'03  TERMINAL',20,-32)
lab(tr,(400,46),'04  RUNWAY',-22,27)
if civ:
    names={'hospital':'06  HOSPITAL','police':'07  POLICE'}
    for idx,b in enumerate(civ):
        lab(tr,(b['x'],b['z']),names.get(b.get('id'),'CIVIC'),16,48+idx*17)
lab(tr,(41,-1.7),'05  POWER',31,-15)
lab(tr,(-42,160),'INLAND RIDGES CONTINUE OFF SHEET',0,8)
c.restoreState()
for xpos,label in [(55,'BASIN / FERRY APPROACH'),(514,'AIRPORT PENINSULA')]:text(label,xpos,118,8,muted,True)
arrow(882,615);scale_bar(955,602,100,u)
legend(949,552,[('C_REGION','Inland continuation'),('C_COAST','Coastal land'),('C_CONTOUR','Terrain contours, 2 m'),('C_TRANSPORT','Passenger facilities'),('C_RUNWAY','Airside'),('C_FERRY_ROUTE','Launch alignment')])
note(949,373,'How to read this sheet',[
 'Solid geometry shows the game level.','Dashed lines show route alignments.','North is the game inland axis,','not surveyed geographic north.'])
note(949,274,'Reference datum',[
 'World origin: X -318 / Z -280.','Town grade is approximately 0.00 m.',f'Sea level datum: {d["datum"]["sea"]:.2f} m.'])
c.showPage()

title('SH-C-02','02   /   TOWN PLAN','Quay, streets and neighbourhoods',
      'Street envelopes are coordinated with facilities, harbour access, railway and visible limestone relief.',
      'PRINT AT 100%   /   1:750')
tr,u=map_frame((32,111),750,(-64,130,-29,99),(755,557))
lab(tr,(0,-19.8),'A  PASSENGER PIER',-26,-10)
lab(tr,(10.1,-5.5),'B  FISH LANDING',25,-23)
lab(tr,(-30,13.7),'C  FISH CO-OP',-26,1)
lab(tr,(-32,40.5),'D  FUKUGI HOMES',-36,15)
lab(tr,(0,32.48),'E  STATION',16,5)
lab(tr,(34.5,33.52),'F  SCHOOL',13,17)
lab(tr,(39.3,-1.7),'G  POWER STATION',14,-4)
lab(tr,(96,26),'H  TERMINAL',10,10)
lab(tr,(-8,-5.5),'I  SHELTER',-20,-8)
if T:
    lab(tr,(-T['mouth'],T['axis']),'T1  WEST PORTAL',-20,35)
    lab(tr,(T['mouth'],T['axis']),'T2  EAST PORTAL',19,37)
if civ:
    for idx,b in enumerate(civ):
        lab(tr,(b['x'],b['z']),('J  HOSPITAL' if b.get('id')=='hospital' else 'K  POLICE'),20,-22-idx*9)
c.restoreState()
arrow(757,620);scale_bar(839,619,60,u)
legend(840,571,[('C_HARBOUR','Harbour / passenger pier'),('C_SHORE_DEFENCE','Armoured breakwater'),('C_ROAD','Street and footway reservations'),('C_BANK','Landscape / retained bank'),('C_HOME','Residential footprint'),('C_MARKET','Fish trade and net loft'),('C_CIVIC','Civic / school'),('C_UTILITY','Power station and works'),('C_RAIL','Visible rail, two heads'),('C_TUNNEL','Rail beyond portal, below grade')])
note(840,332,'Design logic',[
 'Ferry foot passengers walk straight up Harbour Lane.',
 'Working quay and fish co-op separate deliveries from boarding.',
 'Road and threshold widths come from the game layout.'])
note(840,250,'Scope',[
 'Building outlines are indicative plan envelopes.',
 'No actual survey, buried pipe depths or legal boundaries.',
 'See SH-E-01 and SH-P-01 for utility status and limits.'])
c.showPage()

title('SH-C-03','03   /   RAIL CIVIL','Rail portal and running envelope',
      'The open station track enters the ridge; each bore curves inland so the train leaves the visible scene inside the tunnel.',
      'DIAGRAMMATIC SECTION   /   DIMENSIONS IN METRES')
if T:
    k=40;x=220;y=250
    h=T['spring'];r=T['clearRadius'];w=T['gauge']
    geom=[[-r,0],[-r,h]]+[[math.cos(math.radians(v))*r,h+math.sin(math.radians(v))*r] for v in range(180,-1,-5)]+[[r,0]]
    def pt(xx,yy):return x+xx*k,y+yy*k
    if True:
        path([pt(u,v) for u,v in geom],navy,'#e1e9e9',True,1.2)
        shell=[(u*1.22,v*1.19) for u,v in geom]
        path([pt(u,v) for u,v in shell],navy,w=1.2)
    for z in [-w/2,w/2]:path([pt(z-.10,0),pt(z+.10,0),pt(z+.10,.14),pt(z-.10,.14)],pal['C_RAIL'][1],pal['C_RAIL'][1],True,.75)
    for xx in [-r,r]:line(*pt(xx,-.6),*pt(xx,-.06),muted)
    line(*pt(-r,-.56),*pt(r,-.56),deep,1)
    text(f'{2*r:.2f} clear span',x-37,y-40,9,deep,True)
    line(*pt(r+1.25,0),*pt(r+1.25,h+r),deep,1)
    for yy in [0,h+r]:line(*pt(r+1.06,yy),*pt(r+1.43,yy),deep)
    text(f'{h+r:.2f} to crown',*pt(r+1.44,2.4),9,deep,True)
    text('A–A   Tunnel mouth',104,532,16,navy,True)
    text(f'Drawn rail gauge {w:.2f} m  /  railhead {T["railY"]:+.3f} m town datum',104,509,9,muted)
    xx=574;yy=282;s=4.4
    def rv(u,v):return xx+u*s,yy+(v-T['axis'])*s
    def railcurve(points,iscovered=False):
        path([rv(u,v) for u,v in points],pal['C_RAIL'][1],w=1.28,dash=[3,2] if iscovered else None)
    railcurve([(-T['mouth'],T['axis']),(T['mouth'],T['axis'])])
    for k1 in [-1,1]:
        railcurve(arcs(T,k1),True)
        m1=k1*T['mouth']
        path([rv(m1,T['wingMin']),rv(m1,T['wingMax'])],navy,w=2)
    text('B–B   Track continues into both bores',449,532,16,navy,True)
    note(464,229,'Covered alignment',[
      f'Mouths at eastings ±{T["mouth"]:.2f} m on local inland {T["axis"]:.2f} m.',
      f'Inland curve: {T["radius"]:.0f} m radius in this fictional level.',
      'The train runs behind the rock and lining before removal.'])
    note(464,146,'Drawing limits',[
      'Tunnel is non-walkable railway scenery.',
      'Lining thickness and grading are game geometry, not structural design.'])
else:
    note(75,595,'Rail portal alignment not yet surveyed',['The previous open-track geometry is shown on SH-C-02.'])
c.showPage();c.save()
