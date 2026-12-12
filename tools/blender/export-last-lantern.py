"""Headless: blender -b <Revised Dusk.blend> --python tools/blender/export-last-lantern.py -- <output.glb>"""
import bpy
import math
import numpy as np
import re
import sys
import zlib
from collections import defaultdict
from mathutils import Vector

scene = bpy.context.scene
# Adapt the actual fit-out, not the artwork: make the slate readable and supported
# on the left rear bay, and set painted slats in front of their carcass.
for o in list(scene.objects):
    if o.name.startswith(('Cocktail board hardwood frame','Menu slate','Menu heading',
                          'First chalk listing','Second chalk listing','Third chalk listing','Menu note')):
        o.location.x-=6.27; o.location.z-=.30
    elif o.name.startswith('Worn teal cabinet beadboard'):
        o.location.y-=.083
    elif o.name.startswith('Continuous woven palm backing'):
        # Keep the weatherproof underlay below the woven strips, including the bowed eaves.
        inv=o.matrix_world.inverted()
        for v in o.data.vertices:
            p=o.matrix_world@v.co; p.x*=.985;p.y=.12+(p.y-.12)*.97;p.z-=.125
            v.co=inv@p
bar=bpy.data.collections['08 • Last Lantern — working bar interior']
for z in [1.64,2.38]:
    bpy.ops.mesh.primitive_cube_add(size=1,location=(-3.23,2.229,z))
    o=bpy.context.object;o.name='Slate mounting timber'
    o.scale=(1.03,.10,.08)
    for c in list(o.users_collection):c.objects.unlink(o)
    bar.objects.link(o)
    o.data.materials.append(bpy.data.materials['Dark stained shelf grain'])
source = list(scene.objects)
excluded = ('Entry step','Stair stringer','Winding approach plank','Recessed walkway nail','Path sleeper crossbeam',
            'Wayfinder post','Beach wayfinder','Drink sign','Salvaged pennant mast',
            'Wind-caught red pennant','Peg and hanging hook')
def keep(o):
    # The left table group occupied the only delivery aisle. The right table and both
    # right seats remain. Keep the floor open from the landing to the service aisle.
    if o.name.startswith(('Round table','Stoneware cup','Dark drink','Cup handle',
                          'Low bench seat','Bench leg','Staved rum barrel','Barrel hoop')):
        if (o.matrix_world @ Vector(sum((Vector(v) for v in o.bound_box), Vector()) / 8)).x < -2:
            return False
    return o.type in {'MESH','CURVE','FONT'} and any(c.name[:2] in {'02','03','04','05','08','09','10'}
        for c in o.users_collection) and (not any(c.name.startswith('10') for c in o.users_collection)
        or o.name.startswith(('Beach marker timber','Beach lantern','Recovered quarterdeck','Bell','Last-orders bell'))) \
        and not o.name.startswith(excluded) and not o.name.endswith('• liquid and meniscus')

# Build a single padded atlas for the original packed label art.
papers = sorted({m for o in source if keep(o) for m in o.data.materials if m and
                 any(n.type=='TEX_IMAGE' and n.image for n in m.node_tree.nodes)}, key=lambda m:m.name)
w,h=1024,1024
atlas=np.ones((h,w,4),dtype=np.float32)
atlas[:,:,:3]=.8
cells={}
for i,m in enumerate(papers):
    original=next(n.image for n in m.node_tree.nodes if n.type=='TEX_IMAGE' and n.image)
    im=original.copy()
    im.scale(148,132)
    pixels=np.empty(148*132*4,dtype=np.float32)
    im.pixels.foreach_get(pixels)
    tile=np.pad(pixels.reshape(132,148,4), ((8,8),(8,8),(0,0)),mode='edge')
    x,y=(i%6)*164,(i//6)*148
    atlas[y:y+148,x:x+164]=tile
    cells[m.name]=(x+8,y+8)
    bpy.data.images.remove(im)
def image(name, pixels):
    hh,ww,_=pixels.shape
    im=bpy.data.images.new(name,ww,hh,alpha=True)
    im.pixels.foreach_set(np.ascontiguousarray(pixels,dtype=np.float32).reshape(-1))
    im.update()
    im.pack()
    return im

label_image=image('Original printed stock labels',atlas)
# Broad, painted growth bands, not photographic noise. Seamless along both axes.
u,v=np.meshgrid(np.arange(128)/128,np.arange(128)/128)
p=np.ones((128,128,4),dtype=np.float32)
p[:,:,:3]=(.88+.045*np.sin(2*math.pi*(8*v+.15*np.sin(2*math.pi*u)))+
           .032*np.sin(2*math.pi*(16*v+u))+.03*np.cos(2*math.pi*(3*v-2*u)))[:,:,None]
grain_image=image('Painted salt-worn wood grain',p)
mat={}
def make_material(category, texture=None):
    m=bpy.data.materials.new(category)
    m.use_nodes=True
    bs=m.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value=(1,1,1,1)
    bs.inputs['Roughness'].default_value=.79 if category!='Bottle' else .34
    m.use_backface_culling=category!='Thatch'
    if texture:
        tex=m.node_tree.nodes.new('ShaderNodeTexImage');tex.image=texture
        m.node_tree.links.new(tex.outputs['Color'],bs.inputs['Base Color'])
    if category=='Lantern glow':
        bs.inputs['Emission Color'].default_value=(1,.38,.085,1)
        bs.inputs['Emission Strength'].default_value=.5
    return m

for category, texture in [('Paint',None),('Wood',grain_image),('Thatch',grain_image),
                          ('Label',label_image),('Bottle',None),('Lantern glow',None)]:
    mat[category]=make_material(category,texture)
for o in source:
    if not keep(o):continue
    for m in list(o.modifiers):
        if m.type=='BEVEL':
            if o.name.startswith(('Hand-laid palm strip','Ridge cap reed')) or o.name.endswith('• printed bottle label'):
                o.modifiers.remove(m)
            else:m.segments=1
    if o.type=='MESH' and o.name.endswith(('• sculpted bottle','• printed bottle label')):
        m=o.modifiers.new('Game mesh simplification','DECIMATE');m.ratio=.52
    if o.type=='MESH' and o.name.startswith(('Hand-laid palm strip','Ridge cap reed')):
        m=o.modifiers.new('Game thatch simplification','DECIMATE');m.decimate_type='DISSOLVE';m.angle_limit=.055
    if o.type in {'CURVE','FONT'}:
        o.data.resolution_u=min(o.data.resolution_u,6)
        o.data.bevel_resolution=min(o.data.bevel_resolution,1)
    # Keep the existing slate, but give Kitano's actual shop items and prices.
    new={'Menu heading':'CORAL BAY','First chalk listing':'UMINEKO  ¥300',
         'Second chalk listing':'SHIKUWASA  ¥150','Third chalk listing':'',
         'Menu note':'COLD FROM THE ICEBOX'}
    if o.type=='FONT' and o.name=='Menu note':o.data.size*=.85
    if o.type=='FONT' and o.name in new:
        o.data.body=new[o.name]
bpy.context.view_layer.update()
dg=bpy.context.evaluated_depsgraph_get()
batches=defaultdict(lambda:[[],[],[],[],{}])
roof_idx=0
for o in source:
    if not keep(o):continue
    e=o.evaluated_get(dg);mesh=e.to_mesh()
    if not mesh:continue
    mesh.calc_loop_triangles()
    uv=mesh.uv_layers.active
    c=o.users_collection[0].name[:2]
    base=re.sub(r'\.\d{3,}$','',o.name)
    axis=sorted(range(3),key=lambda j:max(v[j] for v in o.bound_box)-min(v[j] for v in o.bound_box),reverse=True)
    seed=zlib.crc32(o.name.encode())/2**32
    for t in mesh.loop_triangles:
        m=mesh.materials[t.material_index] if len(mesh.materials)>t.material_index else None
        n=m.name.lower() if m else ''
        if m and m.name in cells: category='Label'
        elif o.name.endswith('• sculpted bottle'):category='Bottle'
        elif 'lantern amber' in n:category='Lantern glow'
        elif c=='03':category='Thatch'
        elif any(k in n for k in ('timber','wood','teak','grain','cedar','oak','beadboard')):category='Wood'
        else:category='Paint'
        if category=='Label':family='Printed stock labels'
        elif category=='Bottle':family=base
        elif category=='Lantern glow':family='Stair lantern glow' if base.startswith('Beach') else 'Eave and counter lantern glow'
        elif c=='03':family='Layered thatch'
        elif c=='09':family='Bottle closures'
        elif base in {'Marquee lettering','Menu heading','First chalk listing','Second chalk listing','Third chalk listing','Menu note'}:family='Painted lettering'
        else:family=base
        rgb=np.array(m.diffuse_color[:3] if m else (.45,.34,.23))
        if category in {'Wood','Thatch'}:rgb=np.clip(rgb*(.91+.18*seed)+.015,0,1)
        if category=='Bottle':rgb=np.clip(rgb*.84+.035,0,1)
        if category=='Label':rgb=np.ones(3)
        vv,ff,cc,tt,keys=batches[(family,category)]
        face=[]
        for li in t.loops:
            vert=mesh.vertices[mesh.loops[li].vertex_index]
            pos=e.matrix_world@vert.co
            p=tuple(round(k,5) for k in pos)
            tex=(0.,0.)
            if category=='Label' and uv:
                x,y=cells[m.name]
                u0,v0=uv.data[li].uv
                tex=((x+.5+147*min(1,max(0,u0)))/w,(y+.5+131*min(1,max(0,v0)))/h)
            elif category in {'Wood','Thatch'}:
                # The long axis is in the direction of the grain.
                loc=vert.co
                if o.type=='CURVE':loc=o.matrix_world.inverted()@pos
                tex=(loc[axis[0]]*.92+seed, loc[axis[1]]*2.8+loc[axis[2]]*2.8+seed)
            tex=tuple(round(k,5) for k in tex)
            # Duplicate at UV/colour seams and retain hard edges elsewhere via flat polygons.
            key=(o.name,mesh.loops[li].vertex_index,tex,m.name if m else '')
            j=keys.get(key)
            if j is None:
                j=len(vv);keys[key]=j;vv.append(p);cc.append((*rgb,1));tt.append(tex)
            face.append(j)
        if len(set(face))==3:ff.append((tuple(face),mesh.polygons[t.polygon_index].use_smooth))
    e.to_mesh_clear()
for o in source:bpy.data.objects.remove(o,do_unlink=True)
triangles=0
for (family,category),(vertices,faces,colors,uvs,_) in sorted(batches.items()):
    m=bpy.data.meshes.new(family);m.from_pydata(vertices,[],[f for f,_ in faces]);m.update()
    col=m.color_attributes.new(name='Paint',type='BYTE_COLOR',domain='POINT')
    col.data.foreach_set('color',np.asarray(colors,dtype=np.float32).reshape(-1))
    m.color_attributes.active_color=col
    o=bpy.data.objects.new(family,m);scene.collection.objects.link(o);m.materials.append(mat[category])
    for poly,(_,smooth) in zip(m.polygons,faces):poly.use_smooth=smooth
    if category in {'Wood','Thatch','Label'}:
        layer=m.uv_layers.new(name='UVMap')
        for loop in m.loops:layer.data[loop.index].uv=uvs[loop.vertex_index]
    if family=='Printed stock labels' or family=='Painted lettering':
        o['plate']='text'
    triangles+=len(faces)
print('GAME MODEL',len(batches),'meshes',triangles,'triangles',len(cells),'original label textures')
out=sys.argv[sys.argv.index('--')+1]
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_vertex_color='ACTIVE',export_extras=True,
                          export_materials='EXPORT',export_yup=True,export_animations=False)
