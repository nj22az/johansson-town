"""Original Shiosaki Net Loft kit. Blender -b --python this.py -- MAPS OUTPUT_BLEND OUTPUT_GLB."""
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
                a,b=-wy*.60,wz/2.95 if m in ('lime','stone') else wz*.68
            else:
                a,b=wx*.60,wz/2.95 if m in ('lime','stone') else wz*.68
            if m=='cedar' and abs(n.z)<.65 and o.dimensions.z>1.3*max(o.dimensions.x,o.dimensions.y):
                a,b=wz*.66,(wy if abs(n.x)>=abs(n.y) else wx)*1.14
            uv.data[li].uv=(a,b)
def finish(o,n,m,bev=0,part='NetLoft'):
    o.name=n;o.data.materials.append(mats[m]);o['part']=part
    bpy.context.view_layer.objects.active=o
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    bpy.context.view_layer.update();uv(o,m)
    if bev:
        b=o.modifiers.new('Machined or hand-rounded edges','BEVEL');b.width=bev;b.segments=2
        w=o.modifiers.new('Stable highlights','WEIGHTED_NORMAL');w.keep_sharp=True
    return o
def box(n,p,d,m,bev=0,rot=0,part='NetLoft'):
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
def material(n,srgb,rough=.8):
    def linear(c):return c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4
    m=bpy.data.materials.new(n);m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=tuple(map(linear,srgb))+(1,)
    p.inputs['Roughness'].default_value=rough
    mats[n]=m
material('hemp',(.65,.56,.37))
material('cork',(.75,.49,.25))
# Game metres. Keep the existing private loft envelope and the public 5 m lane.
X,Z,west,east,south,north=12.15,13,7.85,16.45,10.10,15.90
box('Raised limestone foundation',(X,.032,Z),(8.70,.156,5.88),'stone',.026)
for x,name in [(west,'Street'),(east,'Yard')]:
    box(name+' limewashed wall',(x+(.09 if x==west else -.09),1.39,Z),(.18,2.64,5.80),'lime',.024)
    box(name+' splash skirting',(x,.229,Z),(.066,.295,5.83),'stone',.013)
    skin(name+' plaster gable',[(x,2.700,south),(x,3.54,Z),(x,2.700,north)],[(2,1,0) if x==west else (0,1,2)],'lime')
for z,s in [(south,-1),(north,1)]:
    box('Limewashed return wall',(X,1.39,z-s*.09),(8.60,2.64,.18),'lime',.021)
    box('Splash skirting at return wall',(X,.23,z),(8.65,.30,.066),'stone',.01)
    box('Cedar eave fascia',(X,2.65,z+s*.34),(9.46,.18,.11),'cedar',.014)
    for j in range(7):
        a,b=j/7,(j+1)/7+.026
        skin('Lapped clay tile bed',[(7.40,3.57-.87*a,Z+s*3.23*a),(16.90,3.57-.87*a,Z+s*3.23*a),(16.90,3.57-.87*b,Z+s*3.23*b),(7.40,3.57-.87*b,Z+s*3.23*b)],[(3,2,1,0) if s==1 else (0,1,2,3)],'terra')
    for j in range(36):
        xx=7.49+j*.266;offset=.008*math.sin(j*1.6)
        o=pipe('Rounded clay channel tile',(xx,3.583+offset,Z),(xx,2.726+offset,z+s*.34),.043,'terra',8)
        for f in o.data.polygons:f.use_smooth=len(f.vertices)==4
    for j in range(11):
        box('Rafter heel under tile bed',(7.88+j*.854,2.65,z+s*.25),(.087,.132,.36),'cedar',.007)
pipe('Clay ridge roll',(7.37,3.627,Z),(16.93,3.627,Z),.085,'terra',14)
# Recess reads as depth: glazing sits behind a separate sill, rails and storm louvers.
for z in [11.77,14.58]:
    box('Timber window box',(7.807,1.57,z),(.096,.94,1.34),'dark',.013)
    box('Glazing behind sash',(7.748,1.58,z),(.022,.78,1.15),'glass')
    for zz in [-.617,0,.617]:box('Painted sash stile',(7.678,1.59,z+zz),(.075,.90,.048),'enamel',.006)
    for y in [1.15,1.58,2.02]:box('Painted sash rail',(7.675,y,z),(.08,.048,1.29),'enamel',.006)
    box('Sloped stone sill',(7.72,1.105,z),(.20,.08,1.41),'stone',.012)
    for zz in [z-.82,z+.82]:
        box('Storm shutter back',(7.781,1.56,zz),(.10,.87,.24),'cedar',.01)
        for i in range(8):box('Fixed louver blade',(7.708,1.22+i*.099,zz),(.068,.040,.224),'cedar',.005)
# Load from the south return, not through the hanging net. Keep the
# threshold within the old staff-only frontage and clear of the repair table.
D=9.68
box('Loft staff door frame',(D,1.094,9.971),(1.03,2.06,.146),'dark',.016)
for i in range(7):box('Loft staff door stile board',(D-.39+i*.128,1.083,9.898),(.122,1.87,.093),'enamel',.007)
for y in [.49,1.69]:box('Cross rail and strap backing',(D,y,9.837),(.93,.109,.045),'cedar',.008)
box('Loading threshold',(D,.056,9.87),(1.12,.105,.38),'stone',.019)
pipe('Wrought lever handle',(D+.29,1.07,9.81),(D+.14,1.07,9.81),.018,'zinc',10)
# Braced work canopy. Upturned eave rim catches runoff; drain outside staff path.
box('Concrete wash apron',(6.91,-.007,13.67),(2.93,.101,4.84),'stone',.02)
for z in [11.88,15.52]:
    box('Net-rack and canopy post',(6.9,1.209,z),(.137,2.37,.137),'cedar',.012)
    box('Galvanised post foot',(6.9,.127,z),(.179,.235,.179),'zinc',.012)
    box('Anchored baseplate',(6.9,.048,z),(.246,.031,.246),'zinc',.009)
    pipe('Knee brace',(6.9,1.95,z),(7.49,2.42,z),.044,'cedar',8)
for z in [11.63,12.95,14.38,15.75]:
    pipe('Wood canopy rafter',(6.70,2.389,z),(7.92,2.55,z),.045,'cedar',8)
box('Header carries the canopy',(6.9,2.348,13.72),(.168,.146,4.23),'enamel',.012)
p=[];f=[]
for j in range(101):
    z=11.57+j*.0428
    q=.023*math.cos(j*2*math.pi/5)
    p.extend([(6.655,2.46+q,z),(7.97,2.626+q,z)])
    if j:f.append((j*2,j*2+1,j*2-1,j*2-2))
skin('Corrugated painted canopy sheets',p,f,'enamel')
box('Sealed gutter',(6.629,2.426,13.71),(.113,.087,4.34),'zinc',.018)
pipe('Downpipe offset from gutter',(6.63,2.402,15.51),(6.99,2.187,15.51),.031,'zinc')
pipe('Downpipe against anchored rack post',(6.99,2.187,15.51),(6.99,.186,15.51),.031,'zinc')
pipe('Outlet onto wash channel',(6.99,.186,15.51),(6.85,.115,15.51),.031,'zinc')
for i in range(17):box('Slotted wash channel at north end',(6.70+i*.032,.049,15.70),(.015,.010,.20),'dark',.001)
# Diamond net with sag and discrete corks, plus hanging foot-rope weights.
def tube(n,poly,r,m,sides=4):
    verts=[];faces=[]
    for i,pt in enumerate(poly):
        a=Vector(xyz(pt));d=(Vector(xyz(poly[min(i+1,len(poly)-1)]))-Vector(xyz(poly[max(i-1,0)]))).normalized()
        u=d.cross(Vector((1,0,0))).normalized();v=d.cross(u)
        for j in range(sides):
            ang=j*math.tau/sides
            b=a+r*(math.cos(ang)*u+math.sin(ang)*v)
            verts.append((b.x,b.z,-b.y))
            if i:
                k=i*sides;faces.append((k-sides+j,k-sides+(j+1)%sides,k+(j+1)%sides,k+j))
    skin(n,verts,faces,m)
def net(t,v):
    return (6.90+.103*math.sin(math.pi*t)*math.sin(math.pi*v),.34+(1.77-.18*math.sin(math.pi*t))*v,12.03+3.34*t)
pipe('Rack head rail',(6.90,2.215,11.86),(6.90,2.215,15.55),.042,'cedar')
for d in [-1,1]:
    for j in range(-10,36):
        a=[net((j+d*k)/29,k/10) for k in range(11) if 0<=j+d*k<=29]
        if len(a)>1:tube('Twisted hemp diamond strand',a,.0065,'hemp',4)
for v in [0,1]:tube('Headrope' if v else 'Weighted footrope',[net(i/26,v) for i in range(27)],.017,'hemp',6)
for i in range(10):
    t=(i+.5)/10;x,y,z=net(t,1)
    pipe('Cork float bored onto headrope',(x,y,z-.065),(x,y,z+.065),.053,'cork')
    bx,by,bz=net(t,0)
    pipe('Lead weight crimp on footrope',(bx,by,bz-.031),(bx,by,bz+.031),.028,'dark',8)
for za,zb in [(11.88,12.03),(15.52,15.37)]:
    pipe('Lashing to stand',(6.9,2.19,za),(6.9,2.11,zb),.012,'hemp',8)
# Repair bench on original collider footprint, with netting shuttle and gauge.
for dx in [-.485,.485]:
    for dz in [-.205,.205]:box('Braced repair-bench leg',(6.9+dx,.44,10.75+dz),(.086,.862,.086),'cedar',.008)
for dz in [-.221,.221]:box('Bench side apron',(6.9,.755,10.75+dz),(1.24,.146,.069),'cedar',.008)
for i in range(5):box('Separate worktop board with rounded edge',(6.9,.912,10.50+i*.125),(1.365,.075,.121),'cedar',.008)
for x in [6.68,6.81]:
    tube('Hemp twine laid on bench',[(x+.047*math.cos(t*.32),.964+.0013*t,10.75+.047*math.sin(t*.32)) for t in range(95)],.008,'hemp',5)
skin('Tapered netting shuttle',[(6.91,.960,10.65),(7.19,.960,10.72),(6.94,.960,10.76)],[(0,2,1)],'cork')
box('Net mesh gauge strip',(7.025,.965,10.87),(.21,.024,.048),'enamel',.007)
# Backings for existing live game signs. The text is still rendered by the game.
for z in [12.87,14.54]:box('Bolted fascia sign fixing',(6.843,2.365,z),(.128,.25,.10),'dark',.006)
# Preserve separate named editable parts in Blender, combine by material only for web.
for k in ['Lime shell','Work canopy','Net gear','Services']:
    col=bpy.data.collections.new(k);scene.collection.children.link(col)
    for o in list(scene.objects):
        n=o.name
        role=('Net gear' if any(t in n.lower() for t in ('netting','hemp','rope','shuttle','rack head','lashing','cork','bench','gauge'))
              else 'Services' if any(t in n.lower() for t in ('gutter','downpipe','outlet','lamp','conduit','switch box','wash channel'))
              else 'Work canopy' if any(t in n.lower() for t in ('canopy','brace','apron','plate','post foot','fascia sign'))
              else 'Lime shell')
        if role==k:
            for c in list(o.users_collection):c.objects.unlink(o)
            col.objects.link(o)
scene.unit_settings.system='METRIC'
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            v=area.spaces.active.region_3d
            v.view_location=Vector(xyz((9.4,1.54,13.0)))
            v.view_rotation=Vector((7,-3,-2.5)).to_track_quat('-Z','Y')
            v.view_distance=14.0
bpy.ops.wm.save_as_mainfile(filepath=str(blend),compress=True)
root=bpy.data.objects.new('NetLoft_Authored',None);scene.collection.objects.link(root)
for m in mats.values():
    members=[o for o in scene.objects if o.type=='MESH' and o.data.materials[0]==m]
    if not members:continue
    bpy.ops.object.select_all(action='DESELECT')
    for o in members:
        bpy.context.view_layer.objects.active=o;o.select_set(True)
        for mod in list(o.modifiers):bpy.ops.object.modifier_apply(modifier=mod.name)
        o.select_set(False)
    for o in members:o.select_set(True)
    bpy.context.view_layer.objects.active=members[0]
    if len(members)>1:bpy.ops.object.join()
    o=bpy.context.object;o.name='Loft_'+m.name;wm=o.matrix_world.copy();o.parent=root;o.matrix_world=wm
bpy.ops.export_scene.gltf(filepath=str(export),export_format='GLB',export_image_format='AUTO')
