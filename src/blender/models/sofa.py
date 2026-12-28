# 안락의자와 긴 소파: 파이핑을 틀에 고정하고 그 사이 천을 당겨 부풀림
# 사용: python sofa.py <칸 수 1|3> <나갈 파일.bin>
import bpy, bmesh, math, sys, os, time
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')); from pack import pack; SEATS=int(sys.argv[1])
from mathutils import Vector, Matrix, noise
from math import pi, sin, cos
T0=time.time(); bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; S.render.fps=24
W,D=(.82,.82) if SEATS==1 else (2.20,.86); ARM=.11; Y0=.15
def log(*a): print(f'[{time.time()-T0:.0f}s]',*a,flush=True)
def box(name,sx,sy,sz,st,r,crown=(0,0)):
    """상자 겉면을 격자로. 모서리 네 귀는 r 만큼 둥글게. 윗면·아랫면 재단선(파이핑 자리) 정점을 돌려줌"""
    nx,ny,nz=[max(3,round(q/st)) for q in (sx,sy,sz)]; bm=bmesh.new(); V={}; U=bm.loops.layers.uv.new('u')
    def face(vs,uv):
        f=bm.faces.new(vs)
        for l,t in zip(f.loops,uv): l[U].uv=t
    def v(i,j,k):
        if (i,j,k) in V: return V[i,j,k]
        x,y,z=(i/nx-.5)*sx,(j/ny-.5)*sy,(k/nz-.5)*sz; ax,ay=abs(x)-(sx/2-r),abs(y)-(sy/2-r)
        if ax>0 and ay>0:
            m=max(ax,ay); h=math.hypot(ax,ay); x=math.copysign(sx/2-r+ax*m/h,x); y=math.copysign(sy/2-r+ay*m/h,y)
        if k in(0,nz):
            c=crown[1 if k else 0]; u,w=1-(2*x/sx)**2,1-(2*y/sy)**2; z+=math.copysign(c*(max(0,u)*max(0,w))**.45,z)
        V[i,j,k]=bm.verts.new((x,y,z)); return V[i,j,k]
    for k in(0,nz):
        for i in range(nx):
            for j in range(ny):
                q=[v(i,j,k),v(i+1,j,k),v(i+1,j+1,k),v(i,j+1,k)]; t=[(a*sx/nx,b*sy/ny) for a,b in((i,j),(i+1,j),(i+1,j+1),(i,j+1))]; face(q if k else q[::-1],t if k else t[::-1])
    ring=[(i,0) for i in range(nx)]+[(nx,j) for j in range(ny)]+[(i,ny) for i in range(nx,0,-1)]+[(0,j) for j in range(ny,0,-1)]
    for a in range(len(ring)):
        p,q=ring[a],ring[(a+1)%len(ring)]
        s0=sx/nx; z0=sz/nz
        for k in range(nz): face([v(*p,k),v(*q,k),v(*q,k+1),v(*p,k+1)],[(a*s0,k*z0),((a+1)*s0,k*z0),((a+1)*s0,(k+1)*z0),(a*s0,(k+1)*z0)])
    bm.verts.index_update(); E=[[V[(*p,k)].index for p in ring] for k in(0,nz)]
    me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new(name,me); S.collection.objects.link(o); return o,E
def cloth(o,frames,press,extra,pin=None,pinw=1,mass=.35,tens=22,bend=.35,grav=0,collide=False,qual=8,rand=1,edge=None):
    from mathutils.kdtree import KDTree
    kd=None
    if edge:
        kd=KDTree(len(edge)); [kd.insert(o.data.vertices[i].co,i) for i in edge]; kd.balance()
    g=o.vertex_groups.new(name='shr')
    # 옷감 여유분을 자리마다 다르게 주어 주름이 고르게 나지 않게 함
    for v in o.data.vertices: n=noise.noise(Vector(v.co)*7+Vector((rand*3.1,0,0)))*.5+.5; n=n*.55+.75*math.exp(-kd.find(v.co)[2]/.045)*(.35+n) if kd else n; g.add([v.index],min(1,max(0,n)),'REPLACE')
    m=o.modifiers.new('c','CLOTH'); s=m.settings; s.quality=qual; s.mass=mass; s.tension_stiffness=s.compression_stiffness=tens; s.shear_stiffness=tens*.35; s.bending_stiffness=bend; s.air_damping=2; s.tension_damping=s.compression_damping=12; s.shear_damping=8; s.bending_damping=1
    s.use_pressure=press>0; s.uniform_pressure_force=press; s.vertex_group_shrink='shr'; s.shrink_min=-extra*.25; s.shrink_max=-extra; s.effector_weights.gravity=grav
    if pin: p=o.vertex_groups.new(name='pin'); p.add(pin,pinw,'REPLACE'); s.vertex_group_mass='pin'
    m.collision_settings.use_collision=collide; m.collision_settings.use_self_collision=False; m.collision_settings.distance_min=.004
    m.point_cache.frame_start=1; m.point_cache.frame_end=frames
    S.frame_start=1; S.frame_end=frames
    for f in range(1,frames+1): S.frame_set(f)
    dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data=me
def smooth(o,n,f=.5):
    bm=bmesh.new(); bm.from_mesh(o.data)
    for _ in range(n): bmesh.ops.smooth_vert(bm,verts=bm.verts,factor=f,use_axis_x=True,use_axis_y=True,use_axis_z=True)
    bm.to_mesh(o.data); bm.free()
def place(o,loc,rot=(0,0,0)): o.data.transform(Matrix.Translation(loc)@__import__('mathutils').Euler(rot).to_matrix().to_4x4()); o.data.update()
def pipe(o,E,r,name='pipe'):
    for k,L in enumerate(E):
        me=o.data; P=[me.vertices[i].co.copy() for i in L]; N=[me.vertices[i].normal.copy() for i in L]
        for _ in range(3): P=[(P[i-1]+P[i]*2+P[(i+1)%len(P)])/4 for i in range(len(P))]
        c=bpy.data.curves.new(name,'CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=1; c.resolution_u=1; s=c.splines.new('NURBS'); s.use_cyclic_u=True; s.points.add(len(P)-1); s.order_u=4
        for i,p in enumerate(P): s.points[i].co=(*(p+N[i]*r*.45),1)
        q=bpy.data.objects.new(name,c); S.collection.objects.link(q); q['of']=o.name
def solid(o,hit=.004):
    m=o.modifiers.new('hit','COLLISION'); o.collision.thickness_outer=hit; o.collision.cloth_friction=25; o.collision.damping=.6
Q=.010 if SEATS==1 else .0125
# 몸통: 파이핑 선은 틀에 고정, 그 사이 천만 당겨짐
b,E=box('base',W-.02,D-.03,.11,Q,.02); cloth(b,26,1.0,.035,[i for L in E for i in L],rand=2,bend=.12,edge=[i for L in E for i in L]); smooth(b,1); place(b,(0,0,Y0+.055)); pipe(b,E[:1],.0038)
for s in(-1,1):
    # 팔걸이는 옆으로 눕힌 상자(파이핑이 앞·뒤 테두리가 되게)
    a,E=box(f'arm{s}',ARM,.45,D,Q,.022); cloth(a,30,2.3,.022,[i for L in E for i in L],rand=4+s,bend=.12,edge=[i for L in E for i in L]); smooth(a,1); place(a,(s*(W/2-ARM/2),0,Y0+.01+.225),(pi/2,0,0)); pipe(a,E,.004)
log('frame')
IW=W-ARM*2
r,E=box('rear',IW+.012,.60,.12,Q,.02); cloth(r,26,1.2,.035,[i for L in E for i in L],rand=9,bend=.12,edge=[i for L in E for i in L]); smooth(r,1); place(r,(0,D/2-.075,Y0+.31),(pi/2-.10,0,0)); pipe(r,E,.004)
# 방석과 등받이: 솜이 든 주머니. 앉은 자국을 남김
CW=IW/SEATS; SE=[]; BK=[]
for q in range(SEATS):
    X=(q-(SEATS-1)/2)*CW; w=CW-.008; c,E=box('seat',w,D-.165,.135,Q,.035,(.004,.016)); I=[i for L in E for i in L]; cloth(c,50,2.6,.12,I,.5,rand=11+q*5,tens=13,bend=.05,qual=9,edge=I)
    for v in c.data.vertices:
        if v.co.z>0: d=((v.co.x-.02*(q-1))/.21)**2+((v.co.y+.01)/.20)**2; v.co.z-=(.013,.017,.010)[q]*math.exp(-d*1.3)
    smooth(c,1); place(c,(X,-.078,Y0+.11+.075)); pipe(c,E,.0042); SE.append(c)
    k,E=box('back',w-.006,.42,.13,Q,.04,(.008,.03)); I=[i for L in E for i in L]; cloth(k,52,2.4,.13,I,.4,rand=17+q*7,tens=13,bend=.05,qual=9,edge=I)
    for v in k.data.vertices: t=(v.co.y+.21)/.42; v.co.z+=.018*math.exp(-((t-.30)/.24)**2)*max(0,1-(v.co.x/.28)**2)*(1 if v.co.z>0 else 0); v.co.y-=.012*max(0,1-(v.co.x/.30)**2)*max(0,t)**2
    smooth(k,1); place(k,(X,D/2-.215,Y0+.445),(pi/2-.24,0,0)); pipe(k,E,.0042); BK.append(k); log('cushion',q)
c,k=SE[0],BK[0]
# 던져 둔 쿠션: 두 장을 꿰매 부풀리고, 방석과 등받이에 닿을 때까지 떨어뜨림
def pillow(sz,st):
    n=round(sz/st); bm=bmesh.new(); V={}; U=bm.loops.layers.uv.new('u')
    def v(i,j,k):
        e=i in(0,n) or j in(0,n); q=(i,j,0 if e else k)
        if q not in V:
            x,y=i/n*2-1,j/n*2-1; pin=1-.055*(1-abs(x)**3)*abs(y)**4; pi2=1-.055*(1-abs(y)**3)*abs(x)**4
            V[q]=bm.verts.new((x*sz/2*pi2,y*sz/2*pin,0 if e else (k*2-1)*.012*((1-x**2)*(1-y**2))**.3))
        return V[q]
    for k in(0,1):
        for i in range(n):
            for j in range(n):
                q=[v(i,j,k),v(i+1,j,k),v(i+1,j+1,k),v(i,j+1,k)]; f=bm.faces.new(q if k else q[::-1]); t=[(a*st,b*st) for a,b in((i,j),(i+1,j),(i+1,j+1),(i,j+1))]
                for l,x in zip(f.loops,t if k else t[::-1]): l[U].uv=x
    bm.verts.index_update(); ring=[(i,0) for i in range(n)]+[(n,j) for j in range(n)]+[(i,n) for i in range(n,0,-1)]+[(0,j) for j in range(n,0,-1)]
    E=[[V[(*p,0)].index for p in ring]]; me=bpy.data.meshes.new('pillow'); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new('pillow',me); S.collection.objects.link(o); return o,E
p,E=pillow(.44,.0105); I=E[0]; cloth(p,44,3.4,.08,rand=23,tens=12,bend=.05,mass=.3,qual=8,edge=I); smooth(p,1)
place(p,(-IW/2+.215,-.035-(.82-D)/2,Y0+.50),(pi/2-.42,.10,.34)); solid(c); solid(k); solid(bpy.data.objects['arm-1'])
cloth(p,30,.9,.0,rand=29,tens=24,bend=.6,mass=.3,grav=.05,collide=True,qual=8); 
for q in(c,k,bpy.data.objects['arm-1']): q.modifiers.clear()
smooth(p,1); pipe(p,E,.0030,'ppipe'); log('pillow', [round(q,3) for q in p.bound_box[0]])
# 다리: 가늘어지는 나무 다리와 황동 발
def lathe(name,P,n=40):
    bm=bmesh.new(); R=[[bm.verts.new((r*cos(a/n*2*pi),r*sin(a/n*2*pi),z)) for a in range(n)] for r,z in P]
    for A,B in zip(R,R[1:]):
        for i in range(n): bm.faces.new([A[i],A[(i+1)%n],B[(i+1)%n],B[i]])
    bm.faces.new(R[0][::-1]); bm.faces.new(R[-1]); me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); return me
leg=lathe('leg',[(.0140,.026),(.0146,.0265),(.0235,Y0+.004)]); br=lathe('brass',[(.0115,0),(.0130,.0008),(.0136,.0025),(.0147,.0262),(.0143,.0268)])
for a in(-1,1):
    for q in(-1,1):
        for me,nm in((leg,'leg'),(br,'brass')):
            o=bpy.data.objects.new(nm,me.copy()); S.collection.objects.link(o); o.data.transform(Matrix.Translation((a*(W/2-.075),q*(D/2-.08),0))@Matrix.Translation((0,0,Y0))@__import__('mathutils').Euler((q*.10,-a*.10,0)).to_matrix().to_4x4()@Matrix.Translation((0,0,-Y0)))
SLOT={'pipe':'pipe','ppipe':'pillow','pillow':'pillow','leg':'leg','brass':'brass','seat':'seat','back':'back'}; pack([(SLOT.get(o.name.split('.')[0],'body'),o) for o in S.objects if o.type in('MESH','CURVE')],sys.argv[2])
