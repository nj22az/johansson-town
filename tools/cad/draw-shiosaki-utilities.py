"""Generate Shiosaki utilities as native editable DXF and matching vector A3 PDF.
Drawing coordinates in millimetres on paper. Requires ezdxf and ReportLab.
"""
from pathlib import Path
import math
import ezdxf
from ezdxf import colors,units
from ezdxf.enums import TextEntityAlignment as TA
from reportlab.pdfgen import canvas
from reportlab.lib.units import mm
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont
for key,font in [('R','DejaVuSans'),('B','DejaVuSans-Bold'),('M','DejaVuSansMono')]:
    fm.registerFont(TTFont(key,'/usr/share/fonts/truetype/dejavu/'+font+'.ttf'))
C={'FRAME':'#82969A','TEXT':'#122932','NOTE':'#3B545A','RULE':'#B7C7C6',
   'MODEL':'#006B62','LOGIC':'#475986','WATER':'#096D9D','EFFLUENT':'#984C20',
   'SIGNAL':'#834582','PROPOSAL':'#984C20','DUTY':'#005954'}
def begin(code,title,desc,kind):
    global doc,m,p,name
    name=code
    doc=ezdxf.new('R2010',setup=True);doc.units=units.MM
    doc.header['$MEASUREMENT']=1;doc.header['$LUNITS']=2;doc.header['$LUPREC']=2
    for key,rgb in C.items():
        doc.layers.add(key,color=7);doc.layers.get(key).rgb=colors.RGB.from_hex(rgb)
    for k,f in [('R','arial.ttf'),('B','arialbd.ttf'),('M','cour.ttf')]:doc.styles.add('JW'+k,font=f)
    m=doc.modelspace()
    p=canvas.Canvas(name+'.pdf',pagesize=(420*mm,297*mm),pageCompression=1)
    p.setTitle(title+' | '+code);p.setAuthor('Johansson World');p.scale(mm,mm)
    p.setLineCap(1);p.setLineJoin(1)
    rect(10,10,400,277,'FRAME',.36)
    line(10,41,410,41,'TEXT',.44);line(10,260,410,260,'TEXT',.44)
    line(338,10,338,41,'FRAME');line(338,260,338,287,'FRAME')
    text(17,17,'JOHANSSON WORLD    /    SHIOSAKI    /    UTILITIES',3.1,'DUTY','B')
    text(17,27,title,7.1,'TEXT','B')
    text(17,35,desc,3.55,'NOTE')
    text(345,18,kind,3.12,'DUTY','B')
    text(345,29,code,6.45,'TEXT','M')
    text(345,36,'R01   /   SCHEMATIC   /   NTS',2.93,'NOTE','M')
    text(17,268,'BASIS  /  SHIOSAKI GAME MODEL',3.12,'DUTY','B')
    text(345,268,'GAME DESIGN ONLY',3.3,'PROPOSAL','B')
    text(345,275,'NOT FOR CONSTRUCTION',3.22,'TEXT','B')
    text(345,282,'A3   /   420 x 297 mm',3.12,'NOTE','M')
    for x in (143,274):line(x,222,x,254,'RULE')
    line(10,216,410,216,'FRAME')
def attr(c,w=.28):
    return {'layer':c,'lineweight':min([13,18,20,25,30,35,40,50,53,60,70,80,100],key=lambda t:abs(w*100-t))}
def line(x,y,x1,y1,c='FRAME',w=.28):
    p.setStrokeColor(HexColor(C[c]));p.setLineWidth(w);p.line(x,297-y,x1,297-y1)
    m.add_line((x,297-y),(x1,297-y1),dxfattribs=attr(c,w))
def path(pts,c='TEXT',w=.42):
    for a,b in zip(pts,pts[1:]):line(*a,*b,c,w)
def rect(x,y,w,h,c='FRAME',lw=.28):
    path([(x,y),(x+w,y),(x+w,y+h),(x,y+h),(x,y)],c,lw)
def text(x,y,s,h=3.45,c='TEXT',font='R',align='L',maxw=None):
    if maxw:h=min(h,h*maxw/fm.stringWidth(s,font,h))
    width=fm.stringWidth(s,font,h)
    left=x-{'L':0,'C':width/2,'R':width}[align]
    assert left>=10 and left+width<=410,(s,left,width)
    p.setFont(font,h);p.setFillColor(HexColor(C[c]));p.drawString(left,297-y-h*.335,s)
    e=m.add_text(s,dxfattribs={**attr(c),'style':'JW'+font,'height':h*.735,'width':.97})
    e.set_placement((x,297-y),align={'L':TA.MIDDLE_LEFT,'R':TA.MIDDLE_RIGHT,'C':TA.MIDDLE_CENTER}[align])
def mid(x,y,s,h=3.45,c='TEXT',font='R',maxw=None): text(x,y,s,h,c,font,'C',maxw)
def circle(x,y,r,c='TEXT',w=.42):
    p.setStrokeColor(HexColor(C[c]));p.setLineWidth(w);p.circle(x,297-y,r,stroke=1,fill=0)
    m.add_circle((x,297-y),r,dxfattribs=attr(c,w))
def dot(x,y,c='MODEL'):
    for r in (.86,.4):circle(x,y,r,c,.52)
def arrow(x,y,c,angle=0,r=2.7):
    for off in (-.48,.48):line(x,y,x-r*math.cos(angle+off),y-r*math.sin(angle+off),c,.53)
def trace(pts,c='SIGNAL',w=.34):
    for (x,y),(a,b) in zip(pts,pts[1:]):
        n=max(1,round(math.hypot(a-x,b-y)/3.45))
        for i in range(n):
            line(x+(a-x)*i/n,y+(b-y)*i/n,x+(a-x)*(i+.68)/n,y+(b-y)*(i+.68)/n,c,w)
def block(x,y,w,h,t,s,c='MODEL'):
    rect(x,y,w,h,c,.44);mid(x+w/2,y+h/2-3.1,t,3.85,c,'B',w-4)
    mid(x+w/2,y+h/2+3.1,s,3.18,'TEXT','R',w-4)
def header(x,y,s,c='DUTY'):text(x,y,s,3.68,c,'B')
def note(x,t,rows,c='DUTY'):
    header(x,224,t,c)
    for i,r in enumerate(rows):text(x,232+i*6.25,r,3.44,'TEXT','R',maxw=122)
def finish(a,b):
    text(17,275,a,3.32,'TEXT','R',maxw=313);text(17,282,b,3.22,'NOTE','R',maxw=313)
    doc.set_modelspace_vport(height=313,center=(210,148.5))
    doc.header['$LIMMIN']=(0,0);doc.header['$LIMMAX']=(420,297)
    doc.header['$EXTMIN']=(0,0,0);doc.header['$EXTMAX']=(420,297,0)
    doc.saveas(name+'.dxf');p.showPage();p.save()
    d=ezdxf.readfile(name+'.dxf');audit=d.audit()
    assert not audit.errors and not audit.fixes
    print(name,len(d.modelspace()),'entities, clean')
teal='MODEL';violet='LOGIC';br='EFFLUENT';blue='WATER';sig='SIGNAL'
begin('SH-E-01','Power distribution  /  Shiosaki and Minato',
      'Railway lighting, island supply priority and independent coach battery. Lines show functional connections, not mapped cable runs.','ELECTRICAL SINGLE LINE')
header(17,49,'01   RAILWAY  /  CONNECTED GAME CIRCUITS')
header(228,49,'02   MINATO  /  SUPPLY LOGIC',violet)
line(219,45,219,210,'RULE')
circle(33,74,9,teal,.57);mid(33,74,'G',6,teal,'B')
text(48,68,'SHIOSAKI PLANT',4.15,teal,'B')
text(48,75,'shiosaki-plant',3.55,'TEXT','M')
text(48,82,'Local X +39.30   Z -1.70 m',3.27,'NOTE')
path([(33,83),(33,99),(64,99)],teal,.63)
arrow(59,99,teal)
block(64,90,90,18,'STATION PANEL','station-panel   /   east service wall')
text(157,95,'Buried duct',3.34,'NOTE');text(157,102,'and wall riser',3.34,'NOTE')
line(109,108,109,117,teal,.64)
line(27,117,195,117,teal,1.08);dot(109,117)
for x,t,k,n in [(42,'VAULT','vault',6),(87,'PORCH','porch',4),(132,'WAITING','waiting',2),(177,'PLATFORM','platform',4)]:
    dot(x,117);line(x,117,x,127,teal,.52);rect(x-19.8,127,39.6,15,teal,.4)
    mid(x,131.8,t,3.36,teal,'B');mid(x,137.6,k+'-junction',2.94,'TEXT','M',37)
    line(x,142,x,152,teal,.51);circle(x,157,5,teal,.45)
    for d in (-1,1):line(x-3.54,157-3.54*d,x+3.54,157+3.54*d,teal,.45)
    mid(x,169,str(n)+' lamps',3.9,'TEXT','B')
line(17,177,210,177,'RULE');header(17,184,'03   COACH  /  SEPARATE SOURCE')
line(27,193,27,207,teal,.54);line(30,196,30,204,teal,1.05);line(23,200,27,200,teal,.52)
line(30,200,42,200,teal,.52);text(46,197,'Auxiliary battery',3.96,teal,'B');text(46,204,'coach-auxiliary',3.33,'NOTE','M')
line(90,200,117,200,teal,.52);arrow(115,200,teal)
block(117,191,86,18,'4 END LAMPS','Two per cab  /  no station feed')
# Functional output to the island, not another rail-panel circuit.
path([(33,65),(33,57),(267,57),(267,66)],violet,.55);arrow(267,66,violet,math.pi/2)
text(149,63,'Plant supply to shore cabinet',3.33,violet,'B')
block(231,66,72,17,'SHORE CABINET','Local X +43.00   Z +5.36 m',violet)
line(267,83,267,101,violet,.53);arrow(267,99,violet,math.pi/2)
text(272,89,'Buried shore lead',3.35,violet);text(272,95,'and subsea cable',3.35,violet)
block(231,101,72,17,'LANDING CABINET','Minato  /  normal supply',violet)
circle(362,85,9,violet,.52);mid(362,85,'G',5.9,violet,'B')
mid(362,66,'MINATO STANDBY',3.73,violet,'B');mid(362,72,'Local generator',3.34,'NOTE')
path([(362,94),(362,125),(327,125),(327,132)],violet,.55)
path([(267,118),(267,125),(301,125),(301,132)],violet,.55)
for x in [301,327]:circle(x,133.5,1.5,violet,.42)
circle(314,148,1.5,violet,.42);line(313,147,302,135,violet,.7)
text(244,138,'NORMAL',3.31,violet,'B');text(342,138,'STANDBY',3.31,violet,'B')
line(314,149.5,314,157,violet,.55)
block(253,157,122,17,'MINATO  /  SELECTED SUPPLY','Normal shown. Never parallel.',violet)
mid(314,181,'The selector represents game logic, not installed switchgear.',3.43,'NOTE')
line(230,188,403,188,'RULE')
for i,(state,mode) in enumerate([('Cable available','Mainland cable'),('Cable lost, standby available','Essential loads only'),('Both unavailable','Outage')]):
    text(231,193+i*7,state,3.49);text(326,193+i*7,mode,3.49,violet,'B')
note(17,'GAME REGISTER  /  TEAL',['Sixteen fixed lamps use the station panel.','Opening its upstream feed darkens all four','groups. The moving coach retains its lights.','Group symbols show counts, not wiring detail.'])
note(150,'SOURCE PRIORITY  /  INDIGO',['The island standby is reserved for the hall,','clinic and essential harbour lights. This is a','supply rule and narrative scope, not evidence','that every island fixture has a simulated circuit.'],violet)
note(281,'NOT ESTABLISHED',['No feeder to the proposed pump on SH-P-01','is confirmed. No voltages, protection settings,','cable sizes or switch ratings are specified.','Coordinates are Shiosaki local X / Z in metres.'],'PROPOSAL')
finish('Source: src/world/shiosaki-station-services.js (nodes and loads), mainland-station.js (powered state), mainland-power.js (Minato priority and cabinet).',
       'Cross-reference: SH-C-01 general arrangement  /  SH-C-02 town plan  /  SH-P-01 proposed washdown.  G = generation source; crossed circle = lamp group.')
def valve(x,y,tag,c,manual=True):
    path([(x-4,y-3.1),(x+4,y+3.1),(x+4,y-3.1),(x-4,y+3.1),(x-4,y-3.1)],c,.46)
    if manual:
        line(x,y,x,y-6,c,.42);line(x-2.7,y-6,x+2.7,y-6,c,.42)
    mid(x,y+8,tag,3.55,c,'M')
def bubble(x,y,t,k,tag=sig):
    circle(x,y,8.5,tag,.46)
    mid(x,y-2.4,t,3.38,tag,'B');mid(x,y+2.5,k,3.22,tag,'M')
def offpage(x,y,w,s,c):
    path([(x,y-6),(x+w-5,y-6),(x+w,y),(x+w-5,y+6),(x,y+6),(x,y-6)],c,.47)
    mid(x+w/2-2,y,s,3.45,c,'B',w-9)
begin('SH-P-01','Fish landing  /  washdown and effluent retention',
      'Proposed process and instrumentation diagram. Only the labelled landing fixtures are modelled; no connected water or sewer system is implied.',
      'PROCESS   /   P&ID')
header(17,49,'01   POTABLE WATER  /  PROPOSED',blue)
header(260,49,'02   INDEPENDENT HIGH-HIGH TRIP',sig)
offpage(17,85,32,'PW IN',blue)
line(49,85,59,85,blue,.59);valve(63,85,'HV-101',blue);line(67,85,80,85,blue,.59)
arrow(76,85,blue)
rect(80,79,24,12,blue,.46);mid(92,85,'BF-101',3.53,blue,'M')
mid(92,74,'Backflow barrier',3.25,'NOTE')
line(104,85,120,85,blue,.59);valve(124,85,'XV-101',blue,False)
line(124,85,124,77,blue,.43);rect(120.9,71,6.2,6,blue,.44);mid(124,74,'S',3.2,blue,'B')
text(129,75,'FC',3.3,blue,'B')
path([(128,85),(155,85),(155,100)],blue,.59)
arrow(144,85,blue);arrow(155,100,blue,math.pi/2)
text(19,98,'PW-101   /   supply tie-in to be confirmed',3.38,blue,'M')
# A visible air break separates the spray from the landing collection surface.
for dx in [-3.6,0,3.6]:line(155+dx*.5,102,155+dx,106,blue,.32)
path([(143,106),(143,110),(155,114),(167,110),(167,106)],teal,.68)
text(18,112,'MODELLED  /  FISH LANDING',3.62,teal,'B')
text(18,119,'Wash point and hose at X +15.28, Z -6.44 m.',3.43)
text(18,125,'Two meltwater channels at Z -7.38 and -4.58 m.',3.43)
text(18,131,'Channel centres: X +10.10 m. Outlets unknown.',3.43)
text(18,137,'Drawing tags identify proposed duties only.',3.38,'NOTE')
text(140.5,102.8,'Hose outlet',3.23,teal,'B','R')
text(140.5,110,'Landing channels',3.23,teal,'B','R')
path([(155,114),(155,128),(169,128)],br,.56);arrow(165,128,br)
rect(169,122,12,12,br,.43)
for i in [-2,1,4]:line(175+i-3,132,175+i+1,124,br,.42)
mid(175,117,'SC-101',3.4,br,'M');mid(175,139,'Lift-out screen',3.14,'NOTE')
line(181,128,198,128,br,.56);arrow(193,128,br)
text(146,148,'EW-101   /   gravity',3.34,br,'M')
# Holding vessel with vent and three logical level references.
rect(198,117,51,58,br,.65)
path([(222,117),(222,99),(228,99),(228,103)],br,.48)
text(226,94,'Vent',3.24,br)
for y,t in [(133,'HH'),(143,'H'),(163,'L')]:
    line(198,y,204,y,br,.45);text(206,y,t,3.3,br,'M')
mid(228,147,'TK-101',4.45,br,'B');mid(228,154,'Retention',3.48,'TEXT')
mid(228,160,'sump',3.48,'TEXT')
# Independent HH switch and annunciator, separate from normal level control.
line(209,117,209,94.5,sig,.43);bubble(209,86,'LSHH','101')
trace([(209,77.5),(209,60),(124,60),(124,71)]);arrow(124,71,sig,math.pi/2)
trace([(209,60),(255,60)]);dot(209,60,sig);arrow(255,60,sig)
bubble(263.5,60,'LAHH','101')
text(277,60,'Close wash inlet and latch alarm.',3.76,sig,'B')
text(277,67,'Manual reset after level and fault checks.',3.33,'NOTE')
text(155,55,'Trip output',3.29,sig,'B')
text(182,85,'HH',3.48,sig,'B')
# Normal level loop and pump.
line(240,117,240,94.5,sig,.42);bubble(240,86,'LT','101')
trace([(248.5,86),(283.5,86)]);arrow(283.5,86,sig)
bubble(292,86,'LIC','101')
trace([(292,94.5),(292,151.5)]);arrow(292,151.5,sig,math.pi/2)
text(299,106,'START AT H  /  STOP AT L',3.57,sig,'B')
text(299,113,'Run only with receiving permission.',3.32,'NOTE')
text(299,120,'Loss of permission stops transfer.',3.32,'NOTE')
text(299,127,'HH closes inlet, not the pump.',3.32,'NOTE')
# Outlet isolation and check valve. A foul boundary is a proposed interface only.
line(249,161,261,161,br,.59);valve(265,161,'HV-102',br)
line(269,161,282.5,161,br,.59);arrow(279,161,br)
circle(292,161,9.5,br,.54)
path([(287.4,154.6),(299.7,161),(287.4,167.4),(287.4,154.6)],br,.55)
mid(292,176,'P-101',3.88,br,'B')
line(301.5,161,315,161,br,.59)
path([(315,157),(322,161),(315,165),(315,157)],br,.45)
line(322,156.4,322,165.6,br,.53)
mid(318.5,169,'NRV-101',3.42,br,'M')
line(322,161,337,161,br,.59);valve(341,161,'HV-103',br)
line(345,161,362,161,br,.59);arrow(358,161,br)
offpage(362,161,40,'FOUL OUT',br)
mid(352,144,'EW-102   /   pumped transfer',3.37,br,'M')
mid(382,173,'Proposed tie-in',3.21,'NOTE')
line(17,145,131,145,'RULE')
header(17,153,'03   SEPARATE SYSTEMS')
text(17,161,'Street inlets and roof leaders are not process drains.',3.43)
text(17,168,'No connection to the harbour or rainwater is shown.',3.43)
text(17,175,'Remove screened solids separately from the liquid.',3.43)
# Line legend and abbreviations.
line(17,184,403,184,'FRAME')
for x,c,s in [(17,teal,'Modelled fixture'),(105,blue,'Proposed potable water'),(211,br,'Proposed effluent'),(305,sig,'Control / alarm signal')]:
    if c==sig:trace([(x,193),(x+14,193)])
    else:line(x,193,x+14,193,c,.6)
    if c in [blue,br]:arrow(x+14,193,c)
    text(x+18,193,s,3.4,c,'B')
text(17,203,'HV = hand valve     /     XV = shut-off valve     /     S = solenoid     /     FC = fails closed     /     NRV = check valve     /     BF = backflow prevention device',3.45)
text(17,210,'LT = level transmitter     /     LIC = indicating level controller     /     LSHH = independent high-high switch     /     LAHH = high-high level alarm',3.45)
note(17,'OPERATING INTENT',['Wash water and ice melt enter a screened sump.','High level starts transfer; low level stops it.','High-high closes the wash supply. Allow for','residual meltwater and arrange recovery.'],sig)
note(150,'MODEL BOUNDARY',['Two condenser cabinets, refrigerant stubs and','insulated loading doors appear at the separate','cold store. A complete cooling circuit, fire main','and foul receiving point are not established.'])
note(281,'HOLD POINTS  /  CONCEPT ONLY',['Confirm the receiving system and pretreatment,','backflow protection, alarms and power before','developing this concept. No capacities, setpoints,','pipe diameters or discharge approvals implied.'],'PROPOSAL')
finish('Source: mainland-port.js (fish house and wash point), mainland-streets.js (street inlets), build-shiosaki-homes.py (cold-store doors and condenser stubs).',
       'Cross-reference: SH-C-02 town plan  /  SH-E-01 electrical single line. Local coordinates in metres. Proposed P-101 supply is outside the verified game circuit register.')
