"""Original Shiosaki Morning Fish storefront. Blender -b --python this.py -- MAPS OUTPUT_BLEND OUTPUT_GLB."""
import bpy, json, math, sys
from pathlib import Path
from mathutils import Vector
maps, blend, export = map(Path,sys.argv[sys.argv.index('--')+1:][:3])
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
scene=bpy.context.scene
mats={}
for name,rough,metal in [('lime',.87,0),('cedar',.75,0),('enamel',.59,.05),('zinc',.66,.22),('terra',.83,0),('stone',.92,0),('dark',.88,0),('glass',.39,.06),('basin',.52,.38)]:
    mat=bpy.data.materials.new(name.title());mat.use_nodes=True
    nd=mat.node_tree.nodes; lk=mat.node_tree.links; bs=nd.get('Principled BSDF')
    bs.inputs['Roughness'].default_value=rough;bs.inputs['Metallic'].default_value=metal
    c=nd.new('ShaderNodeTexImage');c.image=bpy.data.images.load(str(maps/f'{name}-base.jpg'));c.image.pack()
    lk.new(c.outputs['Color'],bs.inputs['Base Color'])
    normal=maps/f'{name}-normal.png'
    if normal.exists():
        t=nd.new('ShaderNodeTexImage');t.image=bpy.data.images.load(str(normal));t.image.colorspace_settings.name='Non-Color';t.image.pack()
        n=nd.new('ShaderNodeNormalMap');n.inputs['Strength'].default_value=.72;lk.new(t.outputs['Color'],n.inputs['Color']);lk.new(n.outputs['Normal'],bs.inputs['Normal'])
    mats[name]=mat
def xyz(p):return (p[0],-p[2],p[1])
def uv(o,m):
    geo=o.data;uv=geo.uv_layers.active or geo.uv_layers.new(name='SurfaceUV')
    for f in geo.polygons:
        n=f.normal
        for li in f.loop_indices:
            wx,wy,wz=o.matrix_world@geo.vertices[geo.loops[li].vertex_index].co
            if abs(n.z)>.65:
                a,b=wx*.47,wy*.47
            elif abs(n.x)>=abs(n.y):
                a,b=-wy*.60,1-wz/2.95 if m in ('lime','stone') else wz*.68
            else:
                a,b=wx*.60,1-wz/2.95 if m in ('lime','stone') else wz*.68
            uv.data[li].uv=(a,b)
def finish(o,n,m,bev=0,part='Fixed'):
    o.name=n;o.data.materials.append(mats[m]);o['part']=part
    bpy.context.view_layer.objects.active=o
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    bpy.context.view_layer.update();uv(o,m)
    if bev:
        b=o.modifiers.new('Machined or hand-rounded edges','BEVEL');b.width=bev;b.segments=2
        w=o.modifiers.new('Stable highlights','WEIGHTED_NORMAL');w.keep_sharp=True
    return o
def box(n,p,d,m,bev=0,rot=0,part='Fixed'):
    bpy.ops.mesh.primitive_cube_add(size=1,location=xyz(p));o=bpy.context.object
    o.dimensions=(d[0],d[2],d[1]);o.rotation_euler.y=-rot
    return finish(o,n,m,bev,part)
def pipe(n,a,b,r,m,verts=12):
    a,b=Vector(xyz(a)),Vector(xyz(b));diff=b-a
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts,radius=r,depth=diff.length,location=(a+b)/2)
    o=bpy.context.object;o.rotation_euler=diff.to_track_quat('Z','Y').to_euler()
    return finish(o,n,m)
def skin(n,pts,faces,m):
    g=bpy.data.meshes.new(n);g.from_pydata([xyz(p) for p in pts],[],faces);g.update()
    o=bpy.data.objects.new(n,g);scene.collection.objects.link(o)
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);return finish(o,n,m)
# All coordinates are mainland-local game metres; the walls, counter nose,
# sign bracket, bay jambs and cover positions preserve the reviewed site plan.
X,Z=-12.13,11.2
e,w,s,n=-7.73,-16.53,8.0,14.4
box('Stone foundation', (X,.05,Z),(8.85,.20,6.45),'stone',.015)
box('Rear structural wall',(w+.14,1.42,Z),(.28,2.61,6.4),'lime',.014)
for edge,name in [(s,'South'),(n,'North')]:
    box(name+' lime wall',(X,1.42,edge),(8.8,2.60,.22),'lime',.018)
    box(name+' salt splash plinth',(X,.30,edge+(-.112 if edge==s else .112)),(8.81,.49,.032),'stone',.008)
box('Counter rear boarding',(-8.27,1.59,Z),(.15,1.15,3.10),'dark',.01)
for j in range(13):
    box('Service bay backing boards',(-8.18,1.59,Z+(j-6)*.231),(.06,1.12,.226),'cedar',.003)
for side in [-1,1]:
    pier=(6.4-2.98)/2
    zz=Z+side*(2.98+pier)/2
    box('Lime side pier',(e-.12,1.415,zz),(.24,2.61,pier),'lime',.015)
    box('Stone splash base',(e+.01,.30,zz),(.068,.49,pier),'stone',.009)
    box('Hatch jamb',(e+.01,1.6,Z+side*1.49),(.13,1.19,.084),'cedar',.008)
    box('Steel roller channel',(e+.088,1.594,Z+side*1.461),(.061,1.13,.033),'zinc',.004)
box('Roller shutter drum casing',(e+.046,2.232,Z),(.241,.20,3.19),'enamel',.020)
box('Stone hatch apron',(e-.105,.595,Z),(.29,.92,3.0),'lime',.012)
box('Stainless service sill',(e+.024,1.058,Z),(.372,.062,3.08),'basin',.012)
box('Eastern tie beam',(e-.066,2.52,Z),(.21,.41,6.47),'lime',.010)
for side in [-1,1]:
    edge=Z+side*3.54
    skin('Lime gable',[(e,2.70,Z-3.20),(e,3.61,Z),(e,2.70,Z+3.20),(w,2.70,Z-3.20),(w,3.61,Z),(w,2.70,Z+3.20)],
        [(0,1,2),(3,5,4)],'lime') if side==-1 else None
    y0,y1=3.63,2.70
    # Eave soffit and the overlaps of four actual clay courses.
    for j in range(6):
        t0=j/6;t1=(j+1)/6+.023
        za=Z+side*3.54*t0;zb=Z+side*3.54*t1;ya=y0+(y1-y0)*t0;yb=y0+(y1-y0)*t1
        skin('Overlapping clay tile course',[(w-.35,ya,za),(e+.36,ya,za),(e+.36,yb,zb),(w-.35,yb,zb)],
             [(3,2,1,0) if side==1 else (0,1,2,3)],'terra')
    for j in range(33):
        x=w-.25+j*.283
        pipe('Half-round tile cap',(x,3.665,Z),(x,2.745,edge),.043,'terra',8)
    box('Tiled eave fascia',(X,2.691,edge),(9.58,.15,.08),'cedar',.012)
pipe('Clay ridge cap',(w-.36,3.68,Z),(e+.37,3.68,Z),.097,'terra',14)
# Recessed door and framed, dark textured glass on the visible return wall.
box('Recessed timber staff door',(X,.995,s-.188),(.90,1.90,.068),'enamel',.009)
for xx in [X-.48,X+.48]:
    box('Door jamb',(xx,1.04,s-.136),(.090,2.00,.177),'cedar',.005)
box('Door lintel',(X,2.015,s-.138),(1.05,.10,.183),'cedar',.005)
box('Door threshold',(X,.038,s-.203),(1.10,.069,.29),'stone',.012)
pipe('Service door handle',(X+.33,1.052,s-.237),(X+.48,1.052,s-.237),.016,'basin')
for xx in [X-2.08,X+2.17]:
    box('Recessed window shutter bay',(xx,1.52,s-.116),(1.32,.89,.075),'dark',.012)
    box('Textured window glass',(xx,1.52,s-.157),(1.15,.76,.019),'glass')
    for a in [-.64,0,.64]:box('Window vertical stile',(xx+a,1.52,s-.179),(.052,.89,.067),'cedar',.004)
    for yy in [1.08,1.52,1.96]:box('Window transom',(xx,yy,s-.178),(1.32,.055,.070),'cedar',.003)
    box('Sill with drip edge',(xx,1.052,s-.195),(1.43,.063,.20),'stone',.008)
# Existing 2.50 m canopy envelope. True corrugations drain to the fixed
# gutter on the street edge; fascia screens the end grain and sign fixings.
AX=-5.28; AZ=11.15
for zz in [AZ-2.02,AZ+2.02]:
    box('Awning support bolted to paving',(AX,1.24,zz),(.135,2.45,.135),'enamel',.012)
    box('Awning shoe',(AX,.125,zz),(.162,.24,.163),'zinc',.010)
    box('Base flange',(AX,.011,zz),(.235,.097,.237),'stone',.009)
    pipe('Canopy diagonal brace',(AX,1.98,zz),(-5.91,2.397,zz),.035,'enamel')
for zz in [AZ-2.09,AZ-.72,AZ+.72,AZ+2.09]:
    pipe('Awning rafter under sheets',(-7.74,2.55,zz),(-5.04,2.365,zz),.052,'cedar',6)
P=[];F=[]
for j in range(121):
    zz=AZ-2.28+j*4.56/120
    wave=.031*(.5+.5*math.cos(j*2*math.pi/6))
    for xx,yy in [(-7.8,2.60),(-5.09,2.408)]:P.append((xx,yy+wave,zz))
    if j:F.append((2*j-2,2*j,2*j+1,2*j-1))
skin('Corrugated painted zinc awning',P,F,'enamel')
box('Awning front crossbar',(-5.128,2.262,AZ),(.15,.168,4.59),'enamel',.012)
box('Awning gutter street edge',(-5.075,2.377,AZ),(.16,.107,4.65),'zinc',.016)
for zz in [AZ-1.10,AZ+.64]:
    box('Enamel sign bracket',(-5.069,2.413,zz),(.123,.160,.064),'enamel',.006)
# Downpipe onto the apron. It stays behind the adjacent awning post and clears signage.
zz=AZ+2.02
pipe('Rainwater offset elbow',(-5.07,2.36,zz),(-5.39,2.18,zz),.032,'zinc')
pipe('Awning downpipe',(-5.39,2.18,zz),(-5.39,.22,zz),.031,'zinc')
pipe('Downpipe shoe',(-5.39,.22,zz),(-5.37,.127,zz),.033,'zinc')
for yy in [.43,1.52]:
    box('Downpipe band',(AX-.10,yy,zz),(.093,.052,.082),'enamel',.005)
# Original counter position and display height. Drain channel and raised rim
# are separate metal, with gaps at the base for the timber to dry after washing.
box('Counter frame',(-5.96,.528,AZ),(.86,.98,2.65),'cedar',.017)
for j in range(15):
    box('Replaceable counter front board',(-5.512,.546,AZ+(j-7)*.177),(.06,.753,.166),'cedar',.005)
box('Counter skirt rail',(-5.461,.157,AZ),(.074,.10,2.69),'dark',.006)
box('Counter stainless top',(-5.94,1.042,AZ),(.99,.094,2.82),'basin',.024)
box('Rounded front lip',(-5.447,1.082,AZ),(.036,.054,2.81),'basin',.012)
box('Back retaining rim',(-6.40,1.109,AZ),(.044,.075,2.77),'basin',.009)
box('Recessed display tray',(-5.88,1.095,AZ+.17),(.57,.020,1.676),'basin',.008)
box('Prep return shelf',(-6.46,.931,AZ),(.23,.067,2.35),'cedar',.010)
box('Apron original site slab',(-6.66,-.005,AZ),(3.8,.088,4.75),'stone',.018)
for i in range(16):
    zz=AZ-.99+i*.127
    box('Washdown channel grating tooth',(-5.36,.043,zz),(.161,.017,.066),'dark',.002)
box('Grating back rail',(-5.441,.036,AZ-.043),(.022,.016,2.05),'basin',.003)
box('Grating front rail',(-5.285,.036,AZ-.043),(.022,.016,2.05),'basin',.003)
# Retained independent moving parent; its origin is the roller axis.
for i in range(14):
    yy=2.151-(i+.5)*1.113/14
    box('Slatted shutter skin',(e+.127,yy,Z),(.066,1.113/14,2.922),'enamel',.006,part='Shutter')
    box('Painted slat bead',(e+.168,yy-.026,Z),(.025,.017,2.922),'enamel',.005,part='Shutter')
box('Shutter safety bottom rail',(e+.137,1.061,Z),(.072,.048,2.94),'enamel',.007,part='Shutter')
for xx in [Z-.11,Z+.11]:box('Shutter lifting grip',(e+.171,1.112,xx),(.035,.032,.144),'dark',.005,part='Shutter')
# Keep individual named pieces in the editable Blender file; batch only the
# GLB to limit draws. All materials are original, and the textures are packed.
scene.unit_settings.system='METRIC'
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            space=area.spaces.active
            space.region_3d.view_location=Vector(xyz((-8.8,1.3,11.1)))
            space.region_3d.view_rotation=Vector((-8,4,-3)).to_track_quat('-Z','Y')
            space.region_3d.view_distance=14.0
            space.shading.type='MATERIAL'
bpy.ops.wm.save_as_mainfile(filepath=str(blend),compress=True)
for part in ['Fixed','Shutter']:
    root=bpy.data.objects.new('MorningFish_'+part,None);scene.collection.objects.link(root)
    if part=='Shutter':root.location=xyz((0,2.151,0))
    bpy.context.view_layer.update()
    for m in mats.values():
        members=[o for o in scene.objects if o.type=='MESH' and o.get('part')==part and o.data.materials[0]==m]
        if not members:continue
        bpy.ops.object.select_all(action='DESELECT')
        for o in members:
            bpy.context.view_layer.objects.active=o;o.select_set(True)
            for mod in list(o.modifiers):bpy.ops.object.modifier_apply(modifier=mod.name)
            o.select_set(False)
        for o in members:o.select_set(True)
        bpy.context.view_layer.objects.active=members[0]
        if len(members)>1:bpy.ops.object.join()
        o=bpy.context.object;o.name=part+'_'+m.name
        wm=o.matrix_world.copy();o.parent=root;o.matrix_world=wm
bpy.ops.export_scene.gltf(filepath=str(export),export_format='GLB',export_image_format='AUTO',export_extras=True)
