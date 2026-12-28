# 옷: 도식화처럼 펼친 앞판·뒤판을 재단해 이어 붙이고, 몸 위에 입혀 떨어뜨린 뒤 립·박음질·안감을 붙임
# 사용: python garment.py <옷 이름> <나갈 파일.bin> [--blend 파일]   좌표는 m, z=0이 밑단
import bpy, bmesh, math, sys, os, time, random
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from mathutils import Vector, Matrix, noise
from mathutils.geometry import delaunay_2d_cdt
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree
NAME,OUT=sys.argv[1:3]; T0=time.time(); log=lambda *a:print(f'[{time.time()-T0:.0f}s]',*a,flush=True); random.seed(4)
def bez(a,b,c,d,n=14): return [tuple(a[k]*(1-t)**3+3*b[k]*t*(1-t)**2+3*c[k]*t*t*(1-t)+d[k]*t**3 for k in(0,1)) for t in [i/n for i in range(n+1)]]
def add(p,ang,l): return (p[0]+l*math.cos(ang),p[1]+l*math.sin(ang))
# ── 재단 ── half: 오른쪽 반의 외곽선 [(열림 여부, 점들)] 목 가운데 → 어깨 → 소매 → 옆선 → 밑단 가운데
def under(si,arm,a): u=math.atan2(si[1]-arm[1],si[0]-arm[0]); l=math.dist(si,arm); return bez(si,add(si,u+math.pi,l*.35),add(arm,u*.5+math.radians(-90)*.5,min(.03,l*.2)),arm,12)
def top(L=.80,chest=.27,shoulder=.226,sleeve=.27,open_=.185,ang=-38,neck=.080,drop=.082,back=.018,pit=.545,slope=.058,rise=0,pose=-66,fabric='jersey',push=0,ribs=0,flare=0):
    """L 총장(밑단은 화면에서 자르므로 길게), 목은 가장 좁게. 나머지는 핏을 정함"""
    Z0=.71-L; T=.71+rise; h=(neck,T); tip=(shoulder,T-slope*(shoulder-neck)/.15); a=math.radians(ang); so=add(tip,a,sleeve); si=add(so,a-math.pi/2,open_); arm=(chest,pit-.09)
    def half(d): return [(1,bez((0,T-d),(neck*.62,T-d),(neck*.98,T-d*.62),h)),(0,bez(h,(neck+(tip[0]-neck)*.4,T-(T-tip[1])*.36),(tip[0]-.03,tip[1]+.017),tip)[:-1]+bez(tip,add(tip,a+.22,sleeve*.12),add(tip,a+.02,sleeve*.5),so,16)),(1,[so,si]),(0,under(si,arm,a)),(0,bez(arm,(chest-.003,arm[1]*.7),(chest,Z0+.2),(chest,Z0),10) if not flare else bez(arm,(chest-.035,arm[1]*.62),(chest-.030,arm[1]*.35),(flare,Z0+.03),40)),(1,bez((flare,Z0+.03),(flare*.6,Z0),(flare*.3,Z0),(0,Z0),20) if flare else [(chest,Z0),(0,Z0)])]
    armhole=bez(tip,(shoulder-.010,tip[1]-.06),(shoulder-.022,arm[1]+.05),arm,16); return dict(front=half(drop),back=half(back),seams=[armhole],pose=(ang,pose),fabric=fabric,meta=dict(neck=neck,top=T,drop=drop,back=back,bottom=Z0,tip=tip,ang=ang,pose=pose,sleeve=sleeve,open=open_,arm=arm,chest=chest,push=push,ribs=ribs,armhole=armhole))
def pants(L=1.04,waist=.205,hip=.248,rise=.345,hem=.225,out=.030,fabric='denim',ribs=0,push=0,elastic=1,knee=0,hook=(.5,.8,0,.12)):
    """바지: 허리 → 옆선 → 밑단 → 안솔기 → 밑위. 앞뒤가 옆선과 안솔기, 밑위 끝에서 만남"""
    T=.71; Z0=T-L; zc=T-rise; xo=hip+out; xi=xo-hem; h=(waist,T); side=bez(h,(waist+(hip-waist)*.75,T-.05),(hip,T-.13),(hip,T-.22),14)[:-1]+bez((hip,T-.22),(hip+.004,T-.34),(xo-(xo-hip)*.4+knee,Z0+.42),(xo,Z0),24)
    ins=bez((xi,Z0),(xi-.004+knee*.4,Z0+.32),(.030,zc-.16),(.022,zc-.035),20)[:-1]+bez((.022,zc-.035),(.020,zc-.012),(.011,zc),(0,zc),8)
    half=[(1,[(0,T),h]),(0,side),(1,[(xo,Z0),(xi,Z0)]),(0,ins)]; cx=(xo+xi)/2; top_=(.135,zc); a=math.degrees(math.atan2(Z0-top_[1],cx-top_[0]))
    return dict(front=half,back=half,seams=[],pose=(a,-88.2),fabric=fabric,hook=hook,joint=(.088,.455+.335-rise),reach=(.93,0.),elastic=elastic,meta=dict(kind='pants',neck=waist,top=T,drop=0,back=0,bottom=Z0,tip=(5,0),ang=-80,pose=-88.2,sleeve=1,open=0,arm=(hip,zc),chest=hip,push=push,ribs=ribs,armhole=[(hip,T)],rise=rise,hem=hem,xo=xo,xi=xi))
# 천: [무게, 늘어남(클수록 잘 늘어남), 휨(클수록 부드러움), 마찰, 공기 저항]
FAB={'denim':(.36,4e-8,7e-8,.5,1.7),'twill':(.24,8e-8,7e-7,.45,1.4),'jersey':(.16,2e-7,3e-6,.45,1.2),'fleece':(.30,1e-7,4e-7,.5,1.6),'thin':(.12,2e-7,8e-6,.4,1.2)}
LS=dict(sleeve=.64,ang=-54,pose=-66,push=.022); RB=dict(LS,fabric='fleece',ribs=.065,L=.72,push=.045)
BIG={'denim':(.044,1.8e-7),'twill':(.026,1.2e-6),'jersey':(.018,4e-6),'fleece':(.036,5e-7),'thin':(.014,1.2e-5)}  # 두께감 거리, 부드러움
GARMENTS={'tee':dict(),'dress':dict(L=1.14,chest=.236,shoulder=.184,sleeve=.20,open_=.165,pit=.552,flare=.44,fabric='thin'),'tee_slim':dict(chest=.238,shoulder=.208,open_=.158,pit=.552),'tee_over':dict(chest=.310,shoulder=.285,sleeve=.27,open_=.215,pit=.515,neck=.084,L=.84,ang=-42,pose=-66),
 'long':dict(LS,open_=.105),'long_slim':dict(LS,chest=.238,shoulder=.208,open_=.098,pit=.552),'long_over':dict(LS,chest=.310,shoulder=.285,sleeve=.585,open_=.118,pit=.515,neck=.084,L=.84),'sweat':dict(RB,sleeve=.595,open_=.12,chest=.288,shoulder=.240,pit=.525),'sweat_over':dict(RB,sleeve=.555,open_=.13,chest=.330,shoulder=.295,pit=.495,neck=.084)}
PANTS={'jean':dict(rise=.30,L=1.0,hook=(.30,.70,-.12,.02)),'wide':dict(hip=.255,hem=.285,out=.060,rise=.30,L=.995,fabric='twill',hook=(.3,.6,-.10,0)),'jogger':dict(hip=.258,hem=.185,out=.005,rise=.30,L=1.0,fabric='fleece',ribs=.06,push=.02,hook=(.2,.45,-.10,-.02),elastic=.80,waist=.225)}
G=pants(**PANTS[NAME]) if NAME in PANTS else top(**GARMENTS[NAME]); H=float(os.environ.get('GRID','.0075'))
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
from figure import BODY, fine, AR, table, save
if 'joint' in G: BODY=[(.388,.045,.050),(.402,.090,.066),(.42,.126,.081),(.445,.150,.095),(.48,.166,.107),(.52,.172,.112),(.57,.165,.108),(.62,.152,.102),(.67,.142,.099),(.71,.138,.097),(.76,.137,.096)]; BODY=[(z+.335-G['meta']['rise'],a,b) for z,a,b in BODY]
import numpy as np; from drape import run, edges
zz,AA,BB,CC=table(BODY)
import human; FD,fo,fh,_,JT=human.base(os.environ.get('BODY','m_L_reg'),os.environ.get('FIELD',OUT),'joint' not in G); UP=JT[3]-.02-G['meta']['arm'][1] if 'joint' in G else JT[2]-.598; log('몸 높이 맞춤 %.3f'%UP)
if 'joint' in G: AR=np.array([r for t,r in fine([(-.02,.070),(.06,.0750),(.13,.0735),(.2,.070),(.3,.063),(.42,.055),(.5,.054),(.6,.054),(.72,.049),(.85,.041),(.95,.040)],60)])
def arm(deg,flat):  # 납작할 때는 재단한 소매의 가운데를 지남
    j=G.get('joint',(JT[0]-.012,.598)); a=math.radians(deg); d=(math.cos(a),math.sin(a)); so,si=G['front'][2][1]
    if flat: M=((so[0]+si[0])/2,(so[1]+si[1])/2); l=(M[0]-j[0])*d[0]+(M[1]-j[1])*d[1]; j=(M[0]-d[0]*l,M[1]-d[1]*l)
    return np.array([j[0],j[1],d[0],d[1],*G.get('reach',(.72,-.10))])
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
T_=float(os.environ.get('SEC','3.6')); dt=1/float(os.environ.get('RATE','1500')); M=G['meta']; a_=math.radians(M['ang']); dr=np.array([math.cos(a_),math.sin(a_)]); tip=np.array(M['tip']); w_=np.stack([np.abs(flat[:,0]),flat[:,1]],1)-tip; us=M['sleeve']-w_@dr; on_s=(np.abs(flat[:,0])>M['tip'][0]+.01)&(us<.35)&(w_@np.array([dr[1],-dr[0]])<M['open']+.03); uh=flat[:,1]-M['bottom']; rb=M['ribs']
# 립(시보리): 가로로 줄어들고, 손목과 밑단은 살짝 밀려 올라가 위쪽 천이 부풂
if rb:
    e=E; ex=flat[e[:,0]]-flat[e[:,1]]; L0=np.hypot(ex[:,0],ex[:,1])+1e-9; k1=np.clip((rb+.006-uh[e].mean(1))/.006,0,1); c1=np.abs(ex[:,0]/L0); sg_=np.sign(flat[e].mean(1)[:,0]) if 0 else np.sign(flat[e[:,0],0]); c2=np.abs((ex[:,0]*sg_*-dr[1]+ex[:,1]*dr[0])/L0); k2=np.where(on_s[e].all(1),np.clip((rb+.006-us[e].mean(1))/.006,0,1),0); RR_=1-.20*k1*c1**2-.22*k2*c2**2; idx_=np.argsort(sh); RR[idx_[:len(E)]]*=RR_
pinv=np.zeros((len(P0),4)); ps=math.radians(G['pose'][1]); sgx=np.sign(flat[:,0]); m_=on_s&(us<max(.03,rb*.6)); pinv[m_]=np.stack([-math.cos(ps)*sgx[m_]*M['push'],np.zeros(m_.sum()),np.full(m_.sum(),-math.sin(ps)*M['push']),np.ones(m_.sum())],1)
if rb: m_=uh<rb*.5; pinv[m_]=(0,0,.016,1)
if 'joint' in G:
    # 밑위 곡선: 실제 바지는 가랑이 쪽으로 폭이 튀어나오고(뒤가 더 큼) 가운데 솔기가 옆선보다 긺. 펼친 자리는 그대로 두고 줄 길이로만 더함
    HK=G['hook']; md=flat[EE].mean(1); dv=np.abs(flat[EE[:,0]]-flat[EE[:,1]]); ln=np.hypot(dv[:,0],dv[:,1])+1e-9; bk=(sd[EE].sum(1)>0)+.5*(sd[EE].sum(1)==0); u_=np.abs(md[:,0]); q_=md[:,1]-M['arm'][1]
    wd=(HK[0]*(1-bk)+HK[1]*bk)*np.exp(-(u_/.10)**2)*np.exp(-(q_/np.where(q_<0,.12,.06))**2); tl=(HK[2]*(1-bk)+HK[3]*bk)*np.exp(-(u_/.07)**2)*np.exp(-((q_-.07)/.10)**2); RR*=np.hypot(dv[:,0]/ln*(1+wd),dv[:,1]/ln*(1+tl))
    up=M['top']-flat[:,1]; e=flat[E[:,0]]-flat[E[:,1]]; c1=np.abs(e[:,0])/(np.hypot(e[:,0],e[:,1])+1e-9); k1=np.clip((.045-up[E].mean(1))/.006,0,1); idx_=np.argsort(sh); RR[idx_[:len(E)]]*=1-(1-G['elastic'])*k1*c1**2; m_=up<.036; pinv[m_]=(0,0,.0006,1)
    if not rb and M['push']: m_=uh<.03; pinv[m_]=(0,0,M['push'],1)
    if rb: RR[idx_[:len(E)]]*=1-.22*np.clip((rb+.006-uh[E].mean(1))/.006,0,1)*c1**2; m_=uh<rb*.5; pinv[m_]=(0,0,M['push'],1)
Y,V=run(P0.copy(),EE,RR,AL,np.ones(len(P0)),int(T_/dt),dt,int(.9/dt),zz,AA,BB,CC,arm(G['pose'][0],1),arm(G['pose'][1],0),AR,.86,mu,.0025,9.8,drag,min(.0045,H*.8),flat,sd,pinv,np.zeros((0,3)),0.,FD,fo,fh,UP,int(.9/dt),int(1.7/dt),.0035); log('천 계산 끝 속도 %.3f m/s'%np.abs(V).mean(),'늘어남 %.3f'%(np.linalg.norm(Y[E[:,0]]-Y[E[:,1]],axis=1)/rest(E)).mean())
if 'joint' in G:   # 옆선·안솔기의 자잘한 삐침을 폄
    nb=np.zeros((len(Y),1)); np.add.at(nb,E[:,0],1); np.add.at(nb,E[:,1],1); sk=KDTree(int((sd==0).sum())); [sk.insert((x,y,0),i) for i,(x,y) in enumerate(flat[sd==0])]; sk.balance(); ds=np.array([sk.find((x,y,0))[2] for x,y in flat]); lam=(.5*np.clip(1.4-ds/.016,0,1)*np.clip((flat[:,1]-M['bottom'])/.006,0,1)*np.clip((M['top']-.01-flat[:,1])/.01,0,1))[:,None]
    for _ in range(14): S_=np.zeros_like(Y); np.add.at(S_,E[:,0],Y[E[:,1]]); np.add.at(S_,E[:,1],Y[E[:,0]]); Y=Y+(S_/nb-Y)*lam
D=[Vector(v) for v in Y]; me.vertices.foreach_set('co',Y.ravel()); me.update()
save(OUT,me,o,D,FL,FACES,SIDE,G,log)
if '--blend' in sys.argv: bpy.ops.wm.save_as_mainfile(filepath=sys.argv[sys.argv.index('--blend')+1])
