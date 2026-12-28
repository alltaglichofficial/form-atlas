# 넘겨받은 모델을 Blender Cycles로 렌더 → <나갈 폴더>/<id>.webp
# 사용: python render.py <GLB 폴더> <나갈 폴더> [id,id] [표본 수]     (pip install bpy==4.5.18 pillow, Python 3.11)
import bpy, sys, os, json, math, time
from mathutils import Vector, Quaternion, Matrix
from PIL import Image
SRC,OUT=sys.argv[1:3]; IDS=(sys.argv[3].split(',') if len(sys.argv)>3 and sys.argv[3]!='-' else sorted(f[:-5] for f in os.listdir(SRC) if f.endswith('.json'))); N=int(sys.argv[4]) if len(sys.argv)>4 else 40
os.makedirs(OUT,exist_ok=True); lin=lambda h:[(c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4) for c in (int(h[i:i+2],16)/255 for i in(1,3,5))]
Y=Matrix(((1,0,0,0),(0,0,-1,0),(0,1,0,0),(0,0,0,1)))  # three.js(Y 위) → Blender(Z 위)
def node(m,t): return next((n for n in m.node_tree.nodes if n.type==t),None)
VMIX=[1]
def dress(m,vcol):
    """glTF로 옮겨지지 않는 성질을 재질 이름을 보고 채움"""
    k=m.name.split('|')[0]; b=node(m,'BSDF_PRINCIPLED'); T=m.node_tree; I=b.inputs if b else None
    if not b: return
    if vcol:  # 형상에 칠한 색
        a=T.nodes.new('ShaderNodeVertexColor'); a.layer_name=vcol; x=T.nodes.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type='MULTIPLY'; x.inputs[0].default_value=VMIX[0]; s=I['Base Color']
        if s.links: T.links.new(s.links[0].from_socket,x.inputs[6])
        else: x.inputs[6].default_value=s.default_value
        T.links.new(a.outputs[0],x.inputs[7]); T.links.new(x.outputs[2],s)
    if k in('skin','wax','juice','petal','fruit','crumb','dough','shroom','wetskin','garlic'): I['Subsurface Weight'].default_value=.18; I['Subsurface Radius'].default_value=(1,.45,.25); I['Subsurface Scale'].default_value=.10
    if k in('fur','sheenfur'): I['Roughness'].default_value=.62; I['Specular IOR Level'].default_value=.3
    if k in('leaf','foliage','grass','petal'): I['Transmission Weight'].default_value=max(I['Transmission Weight'].default_value,0)
    if k=='liquid': I['Transmission Weight'].default_value=1; I['Roughness'].default_value=.02; I['IOR'].default_value=1.34
    if k=='brilliant': I['Transmission Weight'].default_value=1; I['Roughness'].default_value=0; I['IOR'].default_value=2.2
    if k in('coated','mirrorlens'): I['Thin Film Thickness'].default_value=420; I['Thin Film IOR'].default_value=1.7
    if k in('looking',): I['Metallic'].default_value=1; I['Roughness'].default_value=.02
    if k in('water','sea') and k=='water': I['Roughness'].default_value=.06
    if k in('fur','sheenfur','petal','foliage','leaf'):  # 털·꽃잎·잎은 빛이 비쳐 그늘이 새까매지지 않음
        q=I['Base Color']; I['Emission Strength'].default_value=.16 if 'fur' in k else .09
        if q.links: T.links.new(q.links[0].from_socket,I['Emission Color'])
        else: I['Emission Color'].default_value=q.default_value
    if 'fur' not in k and I['Sheen Weight'].default_value>0: I['Sheen Weight'].default_value*=.22   # 웹보다 훨씬 세게 걸려 천 색이 바래는 것을 막음
    if k=='flame': return flame(m)
    if k=='fire': return fire(m)
    if k=='light':  # 색이 진한 빛은 세기를 낮춰 하얗게 바래지 않게
        c=I['Emission Color'].default_value
        if max(c[:3])>0 and min(c[:3])/max(c[:3])<.25: I['Emission Strength'].default_value=min(1.05,I['Emission Strength'].default_value)
    if k in('shell','drop','cellwing','cupglass'): return film(m,I['Base Color'].default_value)
    if I['Transmission Weight'].default_value>.5 or I['Transmission Weight'].links: thin(m,b)
def film(m,c):
    """얇은 유리 한 겹: 굴절 없이 비치고 가장자리만 반사"""
    T=m.node_tree; o=node(m,'OUTPUT_MATERIAL'); a=T.nodes.new('ShaderNodeBsdfTransparent'); a.inputs[0].default_value=(*[.62+.36*v for v in c[:3]],1); g=T.nodes.new('ShaderNodeBsdfGlossy'); g.inputs['Roughness'].default_value=.01; f=T.nodes.new('ShaderNodeFresnel'); f.inputs[0].default_value=1.65; ge=T.nodes.new('ShaderNodeNewGeometry'); q=T.nodes.new('ShaderNodeMath'); q.operation='MULTIPLY_ADD'; q.inputs[1].default_value=-1; q.inputs[2].default_value=1; T.links.new(ge.outputs['Backfacing'],q.inputs[0]); w=T.nodes.new('ShaderNodeMath'); w.operation='MULTIPLY'; T.links.new(f.outputs[0],w.inputs[0]); T.links.new(q.outputs[0],w.inputs[1]); x=T.nodes.new('ShaderNodeMixShader'); T.links.new(w.outputs[0],x.inputs[0]); T.links.new(a.outputs[0],x.inputs[1]); T.links.new(g.outputs[0],x.inputs[2]); T.links.new(x.outputs[0],o.inputs['Surface'])
def flame(m):
    T=m.node_tree; o=node(m,'OUTPUT_MATERIAL'); w=T.nodes.new('ShaderNodeLayerWeight'); w.inputs[0].default_value=.35; e=T.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value=(1,.62,.26,1); e.inputs[1].default_value=5; t=T.nodes.new('ShaderNodeBsdfTransparent'); x=T.nodes.new('ShaderNodeMixShader'); T.links.new(w.outputs['Facing'],x.inputs[0]); T.links.new(e.outputs[0],x.inputs[1]); T.links.new(t.outputs[0],x.inputs[2]); T.links.new(x.outputs[0],o.inputs['Surface'])
def fire(m):
    """장작불: 가운데는 밝은 노랑, 가장자리와 위로 갈수록 붉어지며 결을 따라 갈라져 사라짐"""
    T=m.node_tree; N=T.nodes; L=T.links; o=node(m,'OUTPUT_MATERIAL')
    def M(op,a,b=None,c=None):
        n=N.new('ShaderNodeMath'); n.operation=op
        for i,v in enumerate((a,b,c)):
            if v is not None: L.new(v,n.inputs[i]) if hasattr(v,'is_output') else setattr(n.inputs[i],'default_value',v)
        return n.outputs[0]
    uv=N.new('ShaderNodeUVMap'); sp=N.new('ShaderNodeSeparateXYZ'); L.new(uv.outputs[0],sp.inputs[0]); y=M('SUBTRACT',1,sp.outputs[1]); w=N.new('ShaderNodeLayerWeight'); w.inputs[0].default_value=.5; f=M('SUBTRACT',1,w.outputs['Facing'])
    mp=N.new('ShaderNodeCombineXYZ'); L.new(M('MULTIPLY',sp.outputs[0],16),mp.inputs[0]); L.new(M('MULTIPLY',y,5),mp.inputs[1]); nz=N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=1; nz.inputs['Detail'].default_value=3; L.new(mp.outputs[0],nz.inputs['Vector']); t=M('SUBTRACT',nz.outputs[0],.5)
    edge=M('ADD',M('MULTIPLY_ADD',y,-.42,f),M('MULTIPLY',M('MULTIPLY',t,2.2),M('MINIMUM',M('MULTIPLY',y,2.2),1))); heat=M('ADD',M('MULTIPLY_ADD',edge,1.05,.18),M('MULTIPLY',y,-.45)); r=N.new('ShaderNodeValToRGB'); R=r.color_ramp; R.elements[0].position=.05; R.elements[0].color=(.8,.06,.004,1); R.elements[1].position=.95; R.elements[1].color=(1,.80,.42,1); q=R.elements.new(.42); q.color=(1,.27,.025,1); L.new(heat,r.inputs[0])
    e=N.new('ShaderNodeEmission'); L.new(r.outputs[0],e.inputs[0]); L.new(M('MULTIPLY_ADD',M('MAXIMUM',heat,0),.75,.72),e.inputs[1]); al=N.new('ShaderNodeMapRange'); al.interpolation_type='SMOOTHSTEP'; al.inputs[1].default_value=.10; al.inputs[2].default_value=.42; L.new(edge,al.inputs[0]); x=N.new('ShaderNodeMixShader'); L.new(al.outputs[0],x.inputs[0]); L.new(N.new('ShaderNodeBsdfTransparent').outputs[0],x.inputs[1]); L.new(e.outputs[0],x.inputs[2]); L.new(x.outputs[0],o.inputs['Surface'])
def thin(m,b):
    """유리: 그늘이 새까맣게 지지 않도록 그림자 광선은 색만 묻혀 통과"""
    T=m.node_tree; o=node(m,'OUTPUT_MATERIAL'); lp=T.nodes.new('ShaderNodeLightPath'); tr=T.nodes.new('ShaderNodeBsdfTransparent'); c=b.inputs['Base Color'].default_value; tr.inputs[0].default_value=(*[.35+.6*v for v in c[:3]],1); x=T.nodes.new('ShaderNodeMixShader'); s=o.inputs['Surface'].links[0].from_socket
    a=T.nodes.new('ShaderNodeMath'); a.operation='MAXIMUM'; T.links.new(lp.outputs['Is Shadow Ray'],a.inputs[0]); T.links.new(lp.outputs['Is Diffuse Ray'],a.inputs[1]); T.links.new(a.outputs[0],x.inputs[0]); T.links.new(s,x.inputs[1]); T.links.new(tr.outputs[0],x.inputs[2]); T.links.new(x.outputs[0],o.inputs['Surface'])
def light(S,loc,at,size,power,color=(1,1,1)):
    l=bpy.data.lights.new('L','AREA'); l.shape='RECTANGLE'; l.size,l.size_y=size; l.energy=power; l.color=color; o=bpy.data.objects.new('L',l); S.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(at)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False; return o
def one(id):
    VMIX[0]=.3 if os.path.exists(os.path.join(os.environ.get('BLEND',os.path.join(os.path.dirname(os.path.abspath(__file__)),'../baked/blend')),id+'.bin')) else 1   # 블렌더 모델은 미리 계산한 그늘이 칠해져 있어 겹치지 않게
    t0=time.time(); J=json.load(open(f'{SRC}/{id}.json')); bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene
    bpy.ops.import_scene.gltf(filepath=f'{SRC}/{id}.glb',import_shading='NORMALS'); O=[o for o in S.objects if o.type=='MESH']; done=set(); lo=Vector((1e9,)*3); hi=-lo
    for o in O:
        ca=o.data.color_attributes; v=ca[0].name if len(ca) else None
        for c in o.bound_box:
            q=o.matrix_world@Vector(c); lo=Vector(map(min,lo,q)); hi=Vector(map(max,hi,q))
        for s in o.material_slots:
            if s.material and s.material.name not in done: done.add(s.material.name); dress(s.material,v)
    kinds={m.split('|')[0] for m in done}; glow=[o for o in O if any(s.material and (s.material.name.split('|')[0] in('flame','fire') or s.material.name.split('|')[1].split('.')[0]=='bulb') for s in o.material_slots)]
    if kinds&{'liquid'}:
        for o in O:
            if any(s.material and s.material.name.startswith('info') for s in o.material_slots): o.hide_render=True  # 병 너머로 뒷라벨이 뒤집혀 비치는 것
    c=J['cam']; M=Y@(Matrix.Translation(c['pos'])@Quaternion((c['quat'][3],*c['quat'][:3])).to_matrix().to_4x4()); cd=bpy.data.cameras.new('c'); cd.sensor_fit='VERTICAL'; cd.angle=math.radians(c['fov']); cd.clip_end=2000; co=bpy.data.objects.new('c',cd); S.collection.objects.link(co); co.matrix_world=M; S.camera=co
    z=J['floor']-.006; mid=(lo+hi)/2; R=max(hi.x-lo.x,hi.y-lo.y,hi.z-lo.z); R=max(R,2); cam=M.translation; f=Vector((mid.x-cam.x,mid.y-cam.y,0)).normalized(); r=Vector((f.y,-f.x,0)); up=Vector((0,0,1)); P=lambda a,b,h:Vector((mid.x,mid.y,z))+r*a*R+f*b*R+up*h*R
    # 뒤가 둥글게 올라가는 배경지
    prof=[(-60,0)]+[(2.4+5*math.sin(a),5*(1-math.cos(a))) for a in [i/24*math.pi/2 for i in range(25)]]+[(7.4,60)]; V=[];F=[]
    for b,h in prof: V+=[P(-80,b,h),P(80,b,h)]
    F=[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(prof)-1)]; me=bpy.data.meshes.new('bg'); me.from_pydata(V,[],F); [setattr(p,'use_smooth',True) for p in me.polygons]; bo=bpy.data.objects.new('bg',me); S.collection.objects.link(bo)
    m=bpy.data.materials.new('bg'); m.use_nodes=True; b=node(m,'BSDF_PRINCIPLED'); col=[min(.85,v*.86) for v in lin(J['bg'])]; dark=J['dark'] or max(col)<.03; col=[max(v,q) for v,q in zip(col,(.045,.04,.036))]; b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=.95; b.inputs['Specular IOR Level'].default_value=.1; b.inputs['Emission Color'].default_value=(*col,1); b.inputs['Emission Strength'].default_value=.05 if dark else .17; me.materials.append(m)
    e=R*R*(.22 if dark else 1); light(S,P(-1.9,-1.5,2.3),mid,(R*1.15,R*1.5),66*e,(1,.98,.95)); light(S,P(2.3,-.9,1.0),mid,(R*.5,R*2.0),20*e,(.98,.99,1)); light(S,P(.7,2.0,2.4),mid,(R*1.6,R*.7),26*e); light(S,P(0,-3.4,1.7),mid,(R*3,R*1.2),17*e)
    light(S,P(0,1.6,5.2),P(0,7,2.6),(R*8,R*1.5),(0 if dark else 150)*e)
    for o in glow[:2]:  # 전구·불꽃 자리에서 나오는 빛
        b0=[o.matrix_world@Vector(q) for q in o.bound_box]; l=bpy.data.lights.new('G','POINT'); l.energy=R*R*(9 if dark else 5); l.color=(1,.58,.26); l.shadow_soft_size=R*.03; q=bpy.data.objects.new('G',l); S.collection.objects.link(q); q.location=sum(b0,Vector())/8; o.visible_shadow=False
    w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; T=w.node_tree; g=T.nodes['Background']; g.inputs[1].default_value=0.14 if dark else .36; g.inputs[0].default_value=(.98,.99,1,1)
    S.render.engine='CYCLES'; y=S.cycles; y.device='CPU'; y.samples=N; y.use_adaptive_sampling=True; y.adaptive_threshold=float(os.environ.get('TH','.05')); y.adaptive_min_samples=8; S.cycles.use_light_tree=False; y.denoising_prefilter='FAST'; y.denoising_quality='HIGH'; y.use_denoising=True; y.denoiser='OPENIMAGEDENOISE'; y.max_bounces=8; y.diffuse_bounces=2; y.glossy_bounces=3; y.transmission_bounces=8; y.transparent_max_bounces=24; y.caustics_reflective=y.caustics_refractive=False; y.sample_clamp_indirect=6; y.filter_width=1.4
    S.render.resolution_x,S.render.resolution_y=1040,818; S.view_settings.view_transform='Khronos PBR Neutral'; S.view_settings.exposure=float(J.get('ev',0)); S.render.threads_mode='FIXED'; S.render.threads=int(os.environ.get('T','4')); tmp=f'{OUT}/{id}.png'; S.render.filepath=tmp; t1=time.time(); bpy.ops.render.render(write_still=True)
    Image.open(tmp).convert('RGB').save(f'{OUT}/{id}.webp',quality=88,method=6); os.remove(tmp); print(f'== {id} 불러오기 {t1-t0:.1f}s 렌더 {time.time()-t1:.1f}s {os.path.getsize(f"{OUT}/{id}.webp")//1024}KB',flush=True)
for id in IDS:
    if os.path.exists(f'{OUT}/{id}.webp') and 'FORCE' not in os.environ: continue
    try: one(id)
    except Exception as e: print('== 실패',id,repr(e)[:300],flush=True)
