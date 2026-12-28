import bpy, sys, math
from mathutils import Vector
a=sys.argv; bpy.ops.wm.open_mainfile(filepath=__file__.replace('look.py',a[1])); S=bpy.context.scene
def mat(n,c,r,m=0):
    q=bpy.data.materials.new(n); q.use_nodes=True; b=q.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*[(int(c[i:i+2],16)/255)**2.2 for i in(1,3,5)],1); b.inputs['Roughness'].default_value=r; b.inputs['Metallic'].default_value=m; return q
def weave(q,k=1.0):
    t=q.node_tree; N=t.nodes; b=N['Principled BSDF']; u=N.new('ShaderNodeUVMap'); H=[]
    for d in('X','Y'):
        w=N.new('ShaderNodeTexWave'); w.bands_direction=d; w.inputs['Scale'].default_value=130*k; w.inputs['Distortion'].default_value=1.2; w.inputs['Detail'].default_value=2; w.inputs['Detail Scale'].default_value=1.5; t.links.new(u.outputs[0],w.inputs[0]); H.append(w.outputs[1])
    m=N.new('ShaderNodeMath'); m.operation='MULTIPLY'; t.links.new(H[0],m.inputs[0]); t.links.new(H[1],m.inputs[1]); p=N.new('ShaderNodeBump'); p.inputs['Strength'].default_value=.35; p.inputs['Distance'].default_value=.0012; t.links.new(m.outputs[0],p.inputs['Height']); t.links.new(p.outputs[0],b.inputs['Normal'])
    c=tuple(b.inputs['Base Color'].default_value); r=N.new('ShaderNodeMix'); r.data_type='RGBA'; r.inputs[6].default_value=(*[v*.72 for v in c[:3]],1); r.inputs[7].default_value=(*[min(1,v*1.18) for v in c[:3]],1); t.links.new(m.outputs[0],r.inputs[0]); t.links.new(r.outputs[2],b.inputs['Base Color']); b.inputs['Sheen Weight'].default_value=.25; b.inputs['Sheen Roughness'].default_value=.5; return q
M={'body':weave(mat('b','#7b8073',.9)),'pipe':mat('p','#5f6458',.9),'pillow':weave(mat('w','#b9a98c',.9),.8),'ppipe':mat('w2','#b9a98c',.9),'leg':mat('l','#6e4326',.5),'brass':mat('g','#b8955a',.3,1)}
for o in S.objects:
    n=o.name.split('.')[0]
    if o.type in('MESH','CURVE'): o.data.materials.clear(); o.data.materials.append(M.get(n,M['body']))
bpy.ops.mesh.primitive_plane_add(size=600); bpy.context.object.data.materials.append(mat('f','#d8d3c6',1))
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.8,.85,.95,1); w.node_tree.nodes['Background'].inputs[1].default_value=.5
def area(p,s,e,t=(0,0,.4)):
    l=bpy.data.lights.new('a','AREA'); l.size=s; l.energy=e; o=bpy.data.objects.new('a',l); S.collection.objects.link(o); o.location=p; o.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler()
area((-2.2,-1.6,2.4),1.0,95); area((2.5,-2,1.2),2,14)
az,el=math.radians(float(a[3])),math.radians(float(a[4])); t=Vector((0,0,.38)); d=3.4; c=bpy.data.cameras.new('c'); c.lens=75; o=bpy.data.objects.new('c',c); S.collection.objects.link(o); o.location=t+Vector((math.sin(az)*math.cos(el),-math.cos(az)*math.cos(el),math.sin(el)))*d; o.rotation_euler=(t-o.location).to_track_quat('-Z','Y').to_euler(); S.camera=o
S.render.engine='CYCLES'; S.cycles.samples=int(a[5]); S.cycles.use_denoising=True; S.render.resolution_x,S.render.resolution_y=int(a[6]),int(a[7]); S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Medium High Contrast'; S.render.filepath=__file__.replace('look.py',a[2]); bpy.ops.render.render(write_still=True)
