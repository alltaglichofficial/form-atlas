# 옷: 도식화처럼 펼친 앞판·뒤판을 재단해 이어 붙이고, 몸 위에 입혀 떨어뜨린 뒤 립·박음질·안감을 붙임
# 사용: python garment.py <옷 이름> <나갈 파일.bin> [--blend 파일]   좌표는 m, z=0이 밑단
import bpy, bmesh, math, sys, os, time, random
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')); from pack import pack
from mathutils import Vector, Matrix, noise
from mathutils.geometry import delaunay_2d_cdt
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree
NAME,OUT=sys.argv[1:3]; T0=time.time(); log=lambda *a:print(f'[{time.time()-T0:.0f}s]',*a,flush=True); random.seed(4)
def bez(a,b,c,d,n=14): return [tuple(a[k]*(1-t)**3+3*b[k]*t*(1-t)**2+3*c[k]*t*t*(1-t)+d[k]*t**3 for k in(0,1)) for t in [i/n for i in range(n+1)]]
def add(p,ang,l): return (p[0]+l*math.cos(ang),p[1]+l*math.sin(ang))
# ── 재단 ── half: 오른쪽 반의 외곽선 [(열림 여부, 점들)] 목 가운데 → 어깨 → 소매 → 옆선 → 밑단 가운데
def under(si,arm,a): u=math.atan2(si[1]-arm[1],si[0]-arm[0]); l=math.dist(si,arm); return bez(si,add(si,u+math.pi,l*.35),add(arm,u*.5+math.radians(-90)*.5,min(.03,l*.2)),arm,12)
def top(L=.80,chest=.27,shoulder=.226,sleeve=.27,open_=.185,ang=-38,neck=.080,drop=.082,back=.018,pit=.545,slope=.058,rise=0,pose=-53,fabric='jersey',push=0,ribs=0):
    """L 총장(밑단은 화면에서 자르므로 길게), 목은 가장 좁게. 나머지는 핏을 정함"""
    Z0=.71-L; T=.71+rise; h=(neck,T); tip=(shoulder,T-slope*(shoulder-neck)/.15); a=math.radians(ang); so=add(tip,a,sleeve); si=add(so,a-math.pi/2,open_); arm=(chest,pit-.09)
    def half(d): return [(1,bez((0,T-d),(neck*.62,T-d),(neck*.98,T-d*.62),h)),(0,bez(h,(neck+(tip[0]-neck)*.4,T-(T-tip[1])*.36),(tip[0]-.03,tip[1]+.017),tip)[:-1]+bez(tip,add(tip,a+.22,sleeve*.12),add(tip,a+.02,sleeve*.5),so,16)),(1,[so,si]),(0,under(si,arm,a)),(0,bez(arm,(chest-.003,arm[1]*.7),(chest,Z0+.2),(chest,Z0),10)),(1,[(chest,Z0),(0,Z0)])]
    armhole=bez(tip,(shoulder-.010,tip[1]-.06),(shoulder-.022,arm[1]+.05),arm,16); return dict(front=half(drop),back=half(back),seams=[armhole],pose=(ang,pose),fabric=fabric,meta=dict(neck=neck,top=T,drop=drop,back=back,bottom=Z0,tip=tip,ang=ang,pose=pose,sleeve=sleeve,open=open_,arm=arm,chest=chest,push=push,ribs=ribs,armhole=armhole))
# 천: [무게, 늘어남(클수록 잘 늘어남), 휨(클수록 부드러움), 마찰, 공기 저항]
FAB={'jersey':(.16,2e-7,3e-6,.45,1.2),'fleece':(.30,1e-7,4e-7,.5,1.6),'thin':(.12,2e-7,8e-6,.4,1.2)}
LS=dict(sleeve=.64,ang=-54,pose=-64,push=.022); RB=dict(LS,fabric='fleece',ribs=.065,L=.72,push=.045)
BIG={'jersey':(.018,4e-6),'fleece':(.036,5e-7),'thin':(.014,1.2e-5)}  # 두께감 거리, 부드러움
GARMENTS={'tee':dict(),'tee_slim':dict(chest=.238,shoulder=.208,open_=.158,pit=.552),'tee_over':dict(chest=.310,shoulder=.285,sleeve=.27,open_=.215,pit=.515,neck=.084,L=.84,ang=-42,pose=-57),
 'long':dict(LS,open_=.105),'long_slim':dict(LS,chest=.238,shoulder=.208,open_=.098,pit=.552),'long_over':dict(LS,chest=.310,shoulder=.285,sleeve=.585,open_=.118,pit=.515,neck=.084,L=.84),'sweat':dict(RB,open_=.12,chest=.288,shoulder=.240,pit=.525),'sweat_over':dict(RB,sleeve=.60,open_=.13,chest=.330,shoulder=.295,pit=.495,neck=.084)}
G=top(**GARMENTS[NAME]); H=float(os.environ.get('GRID','.0075'))
def resample(pts,h):
    L=[0]; [L.append(L[-1]+math.dist(a,b)) for a,b in zip(pts,pts[1:])]; n=max(1,round(L[-1]/h)); out=[]
    for i in range(n+1):
        d=L[-1]*i/n; k=next((k for k in range(1,len(L)) if L[k]>=d-1e-9),len(L)-1); t=(d-L[k-1])/max(1e-9,L[k]-L[k-1]); out.append(tuple(pts[k-1][j]+(pts[k][j]-pts[k-1][j])*t for j in(0,1)))
    return out
def inset(pts,d): # 한쪽 끝에서 안쪽으로 d만큼 옮긴 선 (외곽선은 시계 방향이라 오른쪽이 안쪽)
    o=[]
    for i,p in enumerate(pts): a,b=pts[max(0,i-1)],pts[min(len(pts)-1,i+1)]; t=Vector((b[0]-a[0],b[1]-a[1])).normalized(); o.append((p[0]+t.y*d,p[1]-t.x*d))
    return o
mir=lambda pts:[(-x,y) for x,y in reversed(pts)]
def panel(side):
    half=G[side]; loop=[]; tags=[]
    for op,p in half+[(op,mir(p)) for op,p in reversed(half)]:
        r=resample(p,H)[:-1]; loop+=r; tags+=[op]*len(r)
    n=len(loop); segs=[resample(s,H) for s in G['seams']]; segs+=[mir(s) for s in segs]
    pts=[Vector(p) for p in loop]; edges=[(i,(i+1)%n) for i in range(n)]
    for s in segs: b=len(pts); pts+=[Vector(p) for p in s]; edges+=[(b+i,b+i+1) for i in range(len(s)-1)]
    kd=KDTree(len(pts)); [kd.insert((p.x,p.y,0),i) for i,p in enumerate(pts)]; kd.balance(); y=G['meta']['bottom']; row=0
    while y<.8:
        x=-.8+(row%2)*H/2
        while x<.8:
            if kd.find((x,y,0))[2]>H*.62: pts.append(Vector((x+random.uniform(-.08,.08)*H,y+random.uniform(-.08,.08)*H)))
            x+=H
        y+=H*.866; row+=1
    V,_,F,OV,_,_=delaunay_2d_cdt(pts,edges,[],1,1e-6); role={}
    for i,src in enumerate(OV):
        for s in src:
            if s<n: role[i]=s
    used={i for f in F for i in f}; ren={i:k for k,i in enumerate(sorted(used))}
    return [V[i] for i in sorted(used)],[[ren[i] for i in f] for f in F],{ren[i]:s for i,s in role.items() if i in ren},tags,n
# ── 앞판과 뒤판을 옆선·어깨·소매에서 꿰맴 ──
X=[];FL=[];UV=[];FACES=[];SIDE=[];key={}
for si,side in enumerate(('front','back')):
    V,F,role,tags,n=panel(side); idx=[]; sg=-1 if si==0 else 1
    ring=KDTree(n); inv={s:i for i,s in role.items()}; [ring.insert((V[inv[s]].x,V[inv[s]].y,0),s) for s in range(n)]; ring.balance()
    for i,v in enumerate(V):
        k=None
        if i in role: s=role[i]; k=not(tags[s] and tags[s-1]) and (round(v.x,5),round(v.y,5))
        if k and k in key: idx.append(key[k]); continue
        d=ring.find((v.x,v.y,0))[2]; FL.append((v.x,v.y)); X.append(Vector((v.x,0 if k else sg*(.004+.026*min(1,d/.05)**.7),v.y))); idx.append(len(X)-1)
        if k: key[k]=len(X)-1
    for f in F: FACES.append([idx[a] for a in (f if si==0 else reversed(f))]); SIDE.append(si)
log('재단','점',len(X),'면',len(FACES))
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene
me=bpy.data.meshes.new('cloth'); me.from_pydata(X,[],FACES); o=bpy.data.objects.new('cloth',me); S.collection.objects.link(o)
# ── 몸 ── 처음에는 납작했다가 부풀고, 팔이 내려옴
BODY=[(-.45,.13,.085),(-.20,.158,.102),(-.04,.172,.113),(.05,.172,.113),(.16,.163,.107),(.28,.155,.103),(.38,.158,.107),(.47,.167,.115),(.54,.172,.114),(.59,.170,.105),(.625,.164,.093),(.648,.150,.083),(.668,.128,.075),(.688,.098,.069),(.706,.072,.064),(.726,.060,.060),(.76,.054,.056),(.84,.053,.056),(.86,.03,.03)]
def fine(L,n=60):
    out=[]
    for i in range(n+1):
        t=i/n*(len(L)-1); k=min(len(L)-2,int(t)); u=t-k; P=[L[max(0,min(len(L)-1,k+j))] for j in(-1,0,1,2)]; out.append(tuple(.5*(2*P[1][c]+(P[2][c]-P[0][c])*u+(2*P[0][c]-5*P[1][c]+4*P[2][c]-P[3][c])*u*u+(3*P[1][c]-P[0][c]-3*P[2][c]+P[3][c])*u**3) for c in range(len(P[0]))))
    return out
import numpy as np; from drape import run, edges
B=np.array(fine(BODY,400)); zz=np.linspace(B[0,0],B[-1,0],500); order=np.argsort(B[:,0]); AA=np.interp(zz,B[order,0],B[order,1]); BB=np.interp(zz,B[order,0],B[order,2]); CC=.012*np.sin((zz-.1)*6)
AR=np.array([r for t,r in fine([(-.02,.050),(.05,.053),(.12,.049),(.21,.042),(.30,.037),(.38,.035),(.50,.027),(.60,.024),(.70,.021)],60)])
def arm(deg,flat):  # 납작할 때는 재단한 소매의 가운데를 지남
    j=(.150,.598); a=math.radians(deg); d=(math.cos(a),math.sin(a)); so,si=G['front'][2][1]
    if flat: M=((so[0]+si[0])/2,(so[1]+si[1])/2); l=(M[0]-j[0])*d[0]+(M[1]-j[1])*d[1]; j=(M[0]-d[0]*l,M[1]-d[1]*l)
    return np.array([j[0],j[1],d[0],d[1],.72,-.10])
# ── 천 계산 ──
mass,stretch,bend,mu,drag=FAB[G['fabric']]; F=np.array(FACES); E,Bn=edges(FACES); P0=np.array([v[:] for v in X]); flat=np.array(FL); sd=np.zeros(len(P0)); 
for f,q in zip(FACES,SIDE): sd[f]=1 if q else -1
sd[np.abs(P0[:,1])<1e-9]=0
def rest(e): d=flat[e[:,0]]-flat[e[:,1]]; return np.hypot(d[:,0],d[:,1])
nk=[np.array(resample(G[k][0][1],.004)) for k in('front','back')]; near=np.array([min(np.hypot(abs(x)-nk[s_][:,0],y-nk[s_][:,1]).min() for s_ in((0,) if q<0 else (1,) if q>0 else (0,1))) for (x,y),q in zip(flat,sd)])
rE=rest(E); rE*=1-.03*np.clip(1-near[E].mean(1)/.025,0,1); m2=sd[Bn[:,0]]*sd[Bn[:,1]]; hem=[]; rB=rest(Bn)
# 옆선을 건너는 휨 줄은 펼친 거리가 0에 가까우므로 두 점에서 옆선까지 거리의 합으로
cross=(m2<0)|((sd[Bn[:,0]]==0)|(sd[Bn[:,1]]==0)); rB=np.where(m2<0,rB*0+H*1.4,rB); stiff=1+14*np.clip(1.5-near[Bn].mean(1)/.02,0,1)+(12*(flat[Bn][:,:,1].mean(1)<G['meta']['bottom']+G['meta']['ribs']) if G['meta']['ribs'] else 0)
rng=np.random.default_rng(int(os.environ.get('SEED','3'))); LB,lb=BIG[G['fabric']]; kd=KDTree(len(flat)); [kd.insert((x,y,0),i) for i,(x,y) in enumerate(flat)]; kd.balance(); far=[]
for i,(x,y) in enumerate(flat):   # 두께감: 조금 떨어진 점끼리도 너무 가까이 접히지 않게
    if i%2: continue
    t=rng.uniform(0,6.28)
    for k_ in range(3): c=(x+LB*math.cos(t+k_*2.09),y+LB*math.sin(t+k_*2.09),0); _,j,d=kd.find(c); (d<H and sd[i]*sd[j]>=0 and (sd[i] or sd[j])) and far.append((i,j))
far=np.array(far); n1=lambda q,f,o: np.array([noise.noise(Vector((x*f+o,y*f,z_*3.1+o))) for (x,y),z_ in zip(flat,sd)]); P0[:,1]+=n1(0,7,1.7)*.004*(sd!=0); wob=1+.012*n1(0,9,5.2); rE=rE*wob[E].mean(1)
EE=np.concatenate([E,Bn,far]); RR=np.concatenate([rE,rB,rest(far)*.97]); AL=np.concatenate([np.full(len(E),stretch),-bend/stiff,np.full(len(far),-lb)]); sh=rng.permutation(len(EE)); EE,RR,AL=EE[sh],RR[sh],AL[sh]
T_=float(os.environ.get('SEC','3.0')); dt=1/float(os.environ.get('RATE','1500')); M=G['meta']; a_=math.radians(M['ang']); dr=np.array([math.cos(a_),math.sin(a_)]); tip=np.array(M['tip']); w_=np.stack([np.abs(flat[:,0]),flat[:,1]],1)-tip; us=M['sleeve']-w_@dr; on_s=(np.abs(flat[:,0])>M['tip'][0]+.01)&(us<.35)&(w_@np.array([dr[1],-dr[0]])<M['open']+.03); uh=flat[:,1]-M['bottom']; rb=M['ribs']
# 립(시보리): 가로로 줄어들고, 손목과 밑단은 살짝 밀려 올라가 위쪽 천이 부풂
if rb:
    e=E; ex=flat[e[:,0]]-flat[e[:,1]]; L0=np.hypot(ex[:,0],ex[:,1])+1e-9; k1=np.clip((rb+.006-uh[e].mean(1))/.006,0,1); c1=np.abs(ex[:,0]/L0); sg_=np.sign(flat[e].mean(1)[:,0]) if 0 else np.sign(flat[e[:,0],0]); c2=np.abs((ex[:,0]*sg_*-dr[1]+ex[:,1]*dr[0])/L0); k2=np.where(on_s[e].all(1),np.clip((rb+.006-us[e].mean(1))/.006,0,1),0); RR_=1-.20*k1*c1**2-.22*k2*c2**2; idx_=np.argsort(sh); RR[idx_[:len(E)]]*=RR_
pinv=np.zeros((len(P0),4)); ps=math.radians(G['pose'][1]); sgx=np.sign(flat[:,0]); m_=on_s&(us<max(.03,rb*.6)); pinv[m_]=np.stack([-math.cos(ps)*sgx[m_]*M['push'],np.zeros(m_.sum()),np.full(m_.sum(),-math.sin(ps)*M['push']),np.ones(m_.sum())],1)
if rb: m_=uh<rb*.5; pinv[m_]=(0,0,.016,1)
Y,V=run(P0.copy(),EE,RR,AL,np.ones(len(P0)),int(T_/dt),dt,int(.9/dt),zz,AA,BB,CC,arm(G['pose'][0],1),arm(G['pose'][1],0),AR,.86,mu,.0025,9.8,drag,min(.0045,H*.8),flat,sd,pinv); log('천 계산 끝 속도 %.3f m/s'%np.abs(V).mean(),'늘어남 %.3f'%(np.linalg.norm(Y[E[:,0]]-Y[E[:,1]],axis=1)/rest(E)).mean()); D=[Vector(v) for v in Y]; me.vertices.foreach_set('co',Y.ravel()); me.update()
# ── 저장: 점마다 [입은 자리, 펼친 자리, 그늘], 면마다 앞뒤. 재단·립·박음질은 사이트의 garment3d.js가 함
import json, gzip, struct, numpy as np
me.color_attributes.new('ao','FLOAT_COLOR','POINT'); S.render.engine='CYCLES'; S.cycles.samples=64; w=bpy.data.worlds.new('w'); S.world=w; w.light_settings.distance=.10; m=bpy.data.materials.new('m'); m.use_nodes=True; me.materials.append(m); o.select_set(True); bpy.context.view_layer.objects.active=o; bpy.ops.object.bake(type='AO',target='VERTEX_COLORS'); A=np.empty(len(D)*4,np.float32); me.color_attributes['ao'].data.foreach_get('color',A); A=A.reshape(-1,4)[:,0]
idx=np.array(FACES); order=np.argsort(np.array(SIDE),kind='stable'); idx=idx[order]; nf=int(sum(1 for q in SIDE if q==0)); u,f=np.unique(idx.ravel(),return_index=True); perm=u[np.argsort(f)]; new=np.empty(len(D),int); new[perm]=np.arange(len(perm)); idx=new[idx].ravel(); P=np.array([v[:] for v in D])[perm]; P=np.stack([P[:,0],P[:,2],-P[:,1]],1); Q=np.array(FL)[perm]; A=A[perm]
d=lambda x,k:np.diff(np.round(x).astype(np.int32),axis=0,prepend=0).astype(k); blob=b''.join([d(P*20000,np.int16).T.tobytes(),d(Q*20000,np.int16).T.tobytes(),d(A*255,np.int8).tobytes(),np.diff(idx,prepend=0).astype('<i4').view(np.uint8).reshape(-1,4).T.tobytes()])
head=json.dumps(dict(n=len(P),m=len(idx),front=nf*3,meta=G['meta'],fabric=G['fabric'])).encode(); z=gzip.compress(struct.pack('<I',len(head))+head+blob,9,mtime=0); open(OUT,'wb').write(z); log('저장',len(P),'점',len(z)//1024,'KB')
if '--blend' in sys.argv: bpy.ops.wm.save_as_mainfile(filepath=sys.argv[sys.argv.index('--blend')+1])
