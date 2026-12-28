# 후드: 옆판 두 장을 정수리·뒤통수 선에서 잇고, 맨투맨 목선에 꿰맨 뒤 등 쪽으로 넘겨 떨어뜨림
# 사용: python hood.py <몸 천.cloth> <나갈 파일> [--blend 파일]
import bpy, sys, os, math, time, random, json, gzip, struct, numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from mathutils import Vector, noise; from mathutils.geometry import delaunay_2d_cdt; from mathutils.kdtree import KDTree
from drape import run, edges; from figure import BODY, AR, table, save
BASE,OUT=sys.argv[1:3]; T0=time.time(); log=lambda *a:print(f'[{time.time()-T0:.0f}s]',*a,flush=True); random.seed(4); H=float(os.environ.get('GRID','.0075')); NW,ND=.092,.090; WD=float(os.environ.get('WD','.105')); RA=math.radians(float(os.environ.get('ANG','140')))
def read(f):
    u=gzip.decompress(open(f,'rb').read()); h=struct.unpack('<I',u[:4])[0]; J=json.loads(u[4:4+h]); n,m=J['n'],J['m']; o=4+h
    P=np.frombuffer(u,np.int16,n*3,o).reshape(3,n).astype(np.int64).cumsum(1); o+=n*6; Q=np.frombuffer(u,np.int16,n*2,o).reshape(2,n).astype(np.int64).cumsum(1); o+=n*4+n
    b=np.frombuffer(u,np.uint8,m*4,o).reshape(4,m).astype(np.int64); d=(b[0]|b[1]<<8|b[2]<<16|b[3]<<24).astype(np.uint32).astype(np.int32); w=lambda A:((A+32768)%65536-32768)/20000
    P=w(P).T; return J,np.stack([P[:,0],-P[:,2],P[:,1]],1),w(Q).T,np.cumsum(d).reshape(-1,3)
J,Pb,Qb,Tb=read(BASE); M=J['meta']; T=M['top']; tx,ty=M['tip']; nk=M['neck']
bez=lambda a,b,c,d,t:tuple(a[k]*(1-t)**3+3*b[k]*t*(1-t)**2+3*c[k]*t*t*(1-t)+d[k]*t**3 for k in(0,1)); sh=[bez((nk,T),(nk+(tx-nk)*.4,T-(T-ty)*.36),(tx-.03,ty+.017),(tx,ty),i/400) for i in range(401)]; yw=float(np.interp(NW,[p[0] for p in sh],[p[1] for p in sh]))
# ── 목선: 앞 가운데 → 어깨 → 뒤 가운데 (사이트의 라운드 목선과 같은 식) ──
f=lambda u:(1-u**2.3)**.62; U=np.sin(np.linspace(0,1,80)*np.pi/2); fr=[(NW*u,yw-ND*f(min(1,u))) for u in U]; bk=[(NW*u,yw-(M['back']+.005+(NW-nk)*.12)*f(min(1,u))) for u in U][::-1]
def lift(side,x,y):
    tr=Tb[:J['front']//3] if side==0 else Tb[J['front']//3:]; a,b,c=Qb[tr[:,0]],Qb[tr[:,1]],Qb[tr[:,2]]; v0,v1=b-a,c-a; D=v0[:,0]*v1[:,1]-v0[:,1]*v1[:,0]+1e-15; px,py=x-a[:,0],y-a[:,1]; s=(px*v1[:,1]-py*v1[:,0])/D; t=(v0[:,0]*py-v0[:,1]*px)/D; e=np.maximum(np.maximum(-s,-t),s+t-1); i=int(np.argmin(e)); return Pb[tr[i,0]]*(1-s[i]-t[i])+Pb[tr[i,1]]*s[i]+Pb[tr[i,2]]*t[i]
def curve(m): L=np.array([lift(0,m*x,y) for x,y in fr]+[lift(1,m*x,y) for x,y in bk[1:]]); return L
C={m:curve(m) for m in(1,-1)}; arc=lambda L:np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(L,axis=0),axis=1))]); half=(arc(C[1])[-1]+arc(C[-1])[-1])/2; log('목선 반 둘레 %.1fcm'%(half*100))
# ── 옆판 재단 (u 얼굴 쪽 0 → 뒤, v 위) ──
def rs(p,h): p=np.array(p); L=arc(p); n=max(1,round(L[-1]/h)); q=np.linspace(0,L[-1],n+1); return [(float(np.interp(a,L,p[:,0])),float(np.interp(a,L,p[:,1]))) for a in q]
w=half*.985; HT=.345; bz=lambda *p:[bez(*p,i/30) for i in range(31)]
bottom=rs(bz((0,0),(w*.33,-.012),(w*.66,-.012),(w,0)),H); seam=rs(bz((w,0),(w+.030,.075),(w+.045,.16),(w+.030,.235))[:-1]+bz((w+.030,.235),(w+.005,.325),(w*.62,HT+.012),(0,HT)),H); face=rs([(0,HT),(0,0)],H)
loop=bottom[:-1]+seam[:-1]+face[:-1]; nb,ns=len(bottom)-1,len(seam)-1; n=len(loop); pts=[Vector(p) for p in loop]; kd=KDTree(n); [kd.insert((p.x,p.y,0),i) for i,p in enumerate(pts)]; kd.balance(); y=-.03; row=0
while y<HT+.03:
    x=-.02+(row%2)*H/2
    while x<w+.08:
        if kd.find((x,y,0))[2]>H*.62: pts.append(Vector((x+random.uniform(-.08,.08)*H,y+random.uniform(-.08,.08)*H)))
        x+=H
    y+=H*.866; row+=1
V,_,F,OV,_,_=delaunay_2d_cdt(pts,[(i,(i+1)%n) for i in range(n)],[],1,1e-6); role={i:s for i,src in enumerate(OV) for s in src if s<n}; used=sorted({i for f_ in F for i in f_})
X=[];FL=[];FACES=[];SIDE=[];sd=[];FIX=[]; ks=KDTree(len(seam)); [ks.insert((a,b,0),i) for i,(a,b) in enumerate(seam)]; ks.balance(); bl=arc(np.array(bottom)); idx={}
order=[i for i in used if role.get(i,n)<=nb]+[i for i in used if role.get(i,n)>nb]   # 꿰맨 점이 맨 앞
def place(m,i):
    u,v=V[i]; s=role.get(i,n); on=nb<=s<=nb+ns; d=ks.find((u,v,0))[2]; x=m*(0 if on else .004+WD*min(1,d/.07)**.6); yy=-.095+u*.86; a=RA*min(1,max(0,v)/.10); 
    # 목 뒤를 축으로 뒤로 넘긴 상태에서 시작
    r=min(max(v,0),.10); k=RA/.10; yy+=(1-math.cos(k*r))/k+max(0,v-.10)*math.sin(a); z=.675+math.sin(k*r)/k+max(0,v-.10)*math.cos(a); return on,(x,yy,z)
for pas in(0,1):
    for m in(1,-1):
        for i in order:
            s=role.get(i,n); pin=s<=nb
            if pin!=(pas==0): continue
            on,p=place(m,i)
            if on and i in idx.get('mid',{}): idx[(m,i)]=idx['mid'][i]; continue
            j=len(X); X.append(p); FL.append(tuple(V[i])); sd.append(0 if on else m); idx[(m,i)]=j
            if on: idx.setdefault('mid',{})[i]=j
            if pin: L=C[m]; A=arc(L); t=bl[s]/bl[-1]*A[-1]; FIX.append([np.interp(t,A,L[:,c]) for c in range(3)])
for m in(1,-1):
    for f_ in F: q=[idx[(m,i)] for i in f_]; FACES.append(q[::-1] if m>0 else q); SIDE.append(0 if m>0 else 1)
log('재단 점',len(X),'면',len(FACES),'꿰맨 점',len(FIX)); X=np.array(X); flat=np.array(FL); sd=np.array(sd,float); FIX=np.array(FIX)
rest=lambda e:np.hypot(*(flat[e[:,0]]-flat[e[:,1]]).T); E,Bn=edges(FACES); m2=sd[Bn[:,0]]*sd[Bn[:,1]]; rB=np.where(m2<0,H*1.4,rest(Bn)); stretch,bend,lb,LB=1e-7,float(os.environ.get('BEND','4e-6')),float(os.environ.get('BIGB','8e-6')),.036
rng=np.random.default_rng(int(os.environ.get('SEED','3'))); kd=KDTree(len(flat)); [kd.insert((x,y_,s),i) for i,((x,y_),s) in enumerate(zip(flat,sd))]; kd.balance(); far=[]
for i,(x,y_) in enumerate(flat):
    if i%2: continue
    t=rng.uniform(0,6.28)
    for q in range(3): _,j,d=kd.find((x+LB*math.cos(t+q*2.09),y_+LB*math.sin(t+q*2.09),sd[i])); d<H and far.append((i,j))
far=np.array(far); edge=np.exp(-(flat[Bn].mean(1)[:,0]/.022)**2)   # 얼굴 쪽 접은 단은 더 빳빳하게
EE=np.concatenate([E,Bn,far]); RR=np.concatenate([rest(E),rB,rest(far)*.97]); AL=np.concatenate([np.full(len(E),stretch),-bend/(1+14*edge),np.full(len(far),-lb)]); s=rng.permutation(len(EE)); EE,RR,AL=EE[s],RR[s],AL[s]
import human; FD,fo,fh,_,JT=human.base(os.environ.get('BODY','m_L_reg'),os.environ.get('FIELD',OUT)); NK=float(os.environ.get('NK','.75')); zz,AA,BB,CC=table([(b[0],*(max(.066,c) if b[0]>.69 else c for c in b[1:])) for b in BODY if b[0]<NK]+[(NK+.005,.04,.04)]); ps=math.radians(M['pose']); arm=np.array([JT[0]-.012,.598,math.cos(ps),math.sin(ps),.72,-.10]); dt=1/1500; ST=int(float(os.environ.get('SEC','4'))/dt)
Y,Vv=run(X.copy(),EE,RR,AL,np.ones(len(X)),ST,dt,int(.25/dt),zz,AA,BB,CC,arm,arm,AR,.86,.55,float(os.environ.get('GAP','.013')),9.8,1.6,min(.0060,H*.9),flat,sd,np.zeros((len(X),4)),FIX,float(os.environ.get('BACK','6')),FD,fo,fh,JT[2]-.598,int(.1/dt),int(.5/dt),.0035); log('천 계산 끝 속도 %.3f m/s'%np.abs(Vv).mean(),'늘어남 %.3f'%(np.linalg.norm(Y[E[:,0]]-Y[E[:,1]],axis=1)/rest(E)).mean())
FACES=[f[::-1] for f in FACES]   # 겉이 바깥을 보게
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; me=bpy.data.meshes.new('cloth'); D=[Vector(v) for v in Y]; me.from_pydata(D,[],FACES); o=bpy.data.objects.new('cloth',me); S.collection.objects.link(o)
b=bpy.data.meshes.new('body'); b.from_pydata([tuple(v) for v in Pb],[],Tb.tolist()); S.collection.objects.link(bpy.data.objects.new('body',b))
save(OUT,me,o,D,FL,FACES,SIDE,dict(meta=dict(kind='hood',neck=NW,neckD=ND,w=w,top=HT),fabric='fleece',both=1),log)
if '--blend' in sys.argv: bpy.ops.wm.save_as_mainfile(filepath=sys.argv[sys.argv.index('--blend')+1])
