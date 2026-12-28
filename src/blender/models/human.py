# 마네킹: MakeHuman 기본 인체와 체형 변형 자료(CC0 1.0, github.com/makehumancommunity/makehuman)를 섞어 성인 남녀 몸을 만들고
# 키·가슴·허리·엉덩이 둘레가 목표 치수가 될 때까지 맞춘 뒤, 팔을 내려 옷 입히기 자세로 바꿈. 단위 m, Z 위, 앞 -Y, 발바닥 0
import json, os, numpy as np
D=os.environ.get('MHDATA','mh/data')
# 사이즈: 키, 가슴, 허리, 엉덩이(cm). 체형: 둘레에 더하는 값, 근육, 체중
SIZES={'m':{'S':(170,90,73,91),'M':(175,95,78,95),'L':(180,101,84,99),'XL':(185,108,92,104)},'f':{'S':(160,82,63,89),'M':(165,87,68,93),'L':(169,93,75,98),'XL':(172,101,84,105)}}
BUILDS={'reg':(0,0,0,.62,.42),'slim':(-5,-6,-5,.42,.20),'full':(7,14,10,.45,.86),'fit':(8,0,2,1.,.52)}
FPR=float(os.environ.get('FPR','.75')); POSE=24; PR=.25; LEG={'m':.9,'f':float(os.environ.get('LF','.05'))}   # LEG: 다리를 줄이는 양
#  # PR: 1 이상적인 비율(다리가 긺) ~ -1
def load():
    V=[];F=[];g=None
    for l in open(D+'/3dobjs/base.obj'):
        if l[:2]=='v ': V.append([float(x) for x in l.split()[1:4]])
        elif l[:2]=='g ': g=l.split()[1]
        elif l[:2]=='f ' and (g=='body' or g in('helper-l-eye','helper-r-eye')): F.append(([int(x.split('/')[0])-1 for x in l.split()[1:]],g!='body'))
    return np.array(V),F
V0,F0=load(); cache={}
def tg(p):
    if p not in cache:
        A=[l.split() for l in open(f'{D}/targets/{p}.target') if l.strip() and l[0]!='#']; T=np.zeros_like(V0)
        if A: T[[int(a[0]) for a in A]]=[[float(x) for x in a[1:4]] for a in A]
        cache[p]=T
    return cache[p]
W=json.load(open(D+'/rigs/default_weights.mhw'))['weights']; SK=json.load(open(D+'/rigs/default.mhskel')); J=SK['joints']; BN=SK['bones']
def kids(n): return [n]+[c for k,b in BN.items() if b['parent']==n for c in kids(k)]
def weight(n):
    w=np.zeros(len(V0)); [np.add.at(w,[i for i,_ in W[k]],[x for _,x in W[k]]) for k in kids(n) if k in W]; return np.minimum(1,w)
WA={s:weight('upperarm01.'+s) for s in 'LR'}; WS={s:weight('shoulder01.'+s) for s in 'LR'}; WT=WA['L']+WA['R']
joint=lambda V,n:V[J[n]].mean(0)
def blend(v): return {'min':max(0,1-2*v),'average':1-abs(2*v-1),'max':max(0,2*v-1)}
def macro(sex,mu,we,he,pr):
    s={'m':'male','f':'female'}[sex]; V=V0.copy()
    for r in('caucasian','asian','african'): V+=tg(f'macrodetails/{r}-{s}-young')*{'caucasian':.45,'asian':.40,'african':.15}[r]
    for a,x in blend(mu).items():
        for b,y in blend(we).items():
            if x*y<1e-6: continue
            k=f'{a}muscle-{b}weight'; V+=tg(f'macrodetails/universal-{s}-young-{k}')*x*y
            if he: V+=tg(f"macrodetails/height/{s}-young-{k}-{'max' if he>0 else 'min'}height")*x*y*abs(he)
            if pr: V+=tg(f"macrodetails/proportions/{s}-young-{k}-{'ideal' if pr>0 else 'uncommon'}proportions")*x*y*abs(pr)
    return V
# 여성 몸과 얼굴에 더하는 모양(이름은 targets 안의 경로, l-은 좌우 모두)
FEM={'measure/measure-shoulder-dist-decr':.55,'torso/torso-vshape-decr':.25,'torso/torso-muscle-dorsi-decr':.6,'torso/torso-muscle-pectoral-decr':.4,'measure/measure-underbust-circ-decr':.35,'breast/breast-trans-up':.45,'breast/breast-point-decr':.8,
 'measure/measure-neck-circ-decr':1.0,'measure/measure-neck-height-incr':.30,'measure/measure-thigh-circ-decr':.55,'measure/measure-knee-circ-decr':.35,'measure/measure-ankle-circ-decr':.5,
 'armslegs/l-hand-scale-decr':.35,'armslegs/l-hand-fingers-diameter-decr':.5,'armslegs/l-hand-fingers-length-incr':.2,'armslegs/l-foot-scale-decr':.3,'measure/measure-upperarm-circ-decr':.45,'measure/measure-wrist-circ-decr':.4,
 'head/head-oval':.45,'head/head-scale-horiz-decr':.55,'head/head-scale-vert-decr':.45,'head/head-scale-depth-decr':.45,'chin/chin-width-decr':.6,'chin/chin-bones-decr':.75,'chin/chin-triangle':.35,'chin/chin-height-decr':.2,
 'cheek/l-cheek-bones-incr':.2,'cheek/l-cheek-volume-incr':.4,'cheek/l-cheek-inner-incr':.25,'eyebrows/eyebrows-trans-up':.3,'eyebrows/eyebrows-trans-backward':.7,
 'eyes/l-eye-corner2-up':.35,'eyes/l-eye-scale-incr':.28,'nose/nose-scale-horiz-decr':.5,'nose/nose-width2-decr':.35,'nose/nose-point-width-decr':.45,'nose/nose-flaring-decr':.4,'nose/nose-point-up':.25,'nose/nose-scale-vert-decr':.2,'nose/nose-curve-concave':.2,
 'mouth/mouth-upperlip-volume-incr':.45,'mouth/mouth-lowerlip-volume-incr':.45,'mouth/mouth-angles-up':.2,'mouth/mouth-cupidsbow-incr':.4}
FEM.update(eval(os.environ.get('FEMX','{}')))
def fem():
    T=np.zeros_like(V0)
    for k,x in FEM.items():
        for q in((k,k.replace('/l-','/r-')) if '/l-' in k else (k,)): T+=tg(q)*x
    return T
BODYV=np.unique([i for f,e in F0 if not e for i in f])
def hull(P):
    P=P[np.lexsort((P[:,1],P[:,0]))]; out=[]
    for Q in(P,P[::-1]):
        H=[]
        for p in Q:
            while len(H)>1 and (H[-1][0]-H[-2][0])*(p[1]-H[-2][1])-(H[-1][1]-H[-2][1])*(p[0]-H[-2][0])<=0: H.pop()
            H.append(p)
        out+=H[:-1]
    H=np.array(out+[out[0]]); return np.linalg.norm(np.diff(H,axis=0),axis=1).sum()
ED=np.unique(np.sort(np.array([(f[i],f[(i+1)%len(f)]) for f,e in F0 if not e for i in range(len(f))]),1),axis=0); ED=ED[(WT[ED]<.35).all(1)]
def girth(V,y):
    a,b=V[ED[:,0]],V[ED[:,1]]; m=(a[:,1]-y)*(b[:,1]-y)<0; a,b=a[m],b[m]; t=(y-a[:,1])/(b[:,1]-a[:,1]); P=a+(b-a)*t[:,None]; return hull(P[:,[0,2]])
class Human:
    def __init__(h,sex='m',size='L',build='reg'):
        h.id=f'{sex}_{size}_{build}'; h.sex=sex; H,ch,wa,hi=SIZES[sex][size]; dc,dw,dh,mu,we=BUILDS[build]; h.want=np.array([ch+dc,wa+dw,hi+dh],float); h.H=H; mk=lambda w:macro(sex,mu if sex=='m' else mu*.45,w,.25 if sex=='m' else .15,PR if sex=='m' else FPR)+(fem() if sex=='f' else 0); c=np.zeros(3)
        def make(c,M0=None):
            V=(h.M0 if M0 is None else M0).copy()
            for v,n in ((c[0],'bust'),(c[2],'hips')): V+=tg(f"measure/measure-{n}-circ-{'incr' if v>0 else 'decr'}")*abs(v)
            for n in('upperleg-height','lowerleg-height'): V+=tg(f'measure/measure-{n}-decr')*LEG[sex]
            # 허리: 배만 나오지 않게 둘레 전체를 고르게. 팔은 그대로
            y0,y1=V[BODYV,1].min(),V[BODYV,1].max(); w=np.exp(-((V[:,1]-y0-.615*(y1-y0))/1.75)**2)*(1-WT); f=1+.12*c[1]*w; V[:,0]*=f; V[:,2]=(V[:,2]+.05)*(1+(f-1)*1.05)-.05
            if sex=='f':   # 앞에서 본 허리는 잘록하게, 옆은 그만큼 도톰하게. 둘레는 그대로
                w=np.exp(-((V[:,1]-y0-.625*(y1-y0))/1.35)**2)*(1-WT); V[:,0]*=1-.075*w; V[:,2]=(V[:,2]+.05)*(1+.07*w)-.05
            y=V[BODYV,1]; k=H/10/(y.max()-y.min()); V=(V-[0,y.min(),0])*k; return V
        def meas(V):   # 가장 굵은 가슴·엉덩이, 가장 가는 허리
            T=V[BODYV,1].max(); g=lambda a,b,f:f(girth(V,y) for y in np.linspace(a*T,b*T,13))*10; return np.array([g(.69,.76,max),g(.58,.67,min),g(.47,.55,max)])
        aim=h.want.copy()
        for turn in range(1 if sex=='m' else 3):   # 여성은 자세를 잡고 다듬은 뒤의 둘레가 목표와 맞을 때까지
            lo,hi_=.05,.90 if build=='full' else .72
            for _ in range(7): w=(lo+hi_)/2; lo,hi_=(w,hi_) if (meas(make(c,mk(w)))-aim)[1]<0 else (lo,w)
            h.we=w; h.M0=mk(w); V=make(c); g=meas(V)
            for _ in range(9):
                Q=[]
                for i in range(3): d=c.copy(); d[i]+=.15; Q.append((meas(make(d))-g)/.15)
                step=np.linalg.solve(np.array(Q).T+np.eye(3)*1e-3,aim-g); c=np.clip(c+np.clip(step,-.6,.6),-3.2,3.2); V=make(c); g=meas(V)
                if np.abs(g-aim).max()<.25: break
            h.aim=aim; V=h.pose(V); h.got=meas(V-[0,V[BODYV,1].min(),0]); aim=aim+h.want-h.got
            if np.abs(h.got-h.want).max()<.6: break
        h.c=c; h.V=V/10; h.V=np.stack([h.V[:,0],-h.V[:,2],h.V[:,1]],1); h.V[:,2]-=h.V[BODYV,2].min()
        L=h.V[J['upperarm01.L____head']].mean(0); h.joint=np.abs(L[0]),L[1],L[2]
    def pose(h,V):
        """팔꿈치를 펴고 팔을 POSE 각도로 내리고, 다리를 모음. 관절 둘레는 무게만큼 나눠 돌려 매끈하게"""
        V=smooth(V.copy(),h.sex); V=dome(V,h.H/10,h.aim[0]) if h.sex=='f' else V; un=lambda v:v/np.linalg.norm(v); jt=lambda n:joint(V,n)
        def turn(w,p,a,b,k=1):   # 방향 a가 b가 되게
            nonlocal V
            ax=np.cross(a,b); n=np.linalg.norm(ax); V=spin(V,w,p,ax/(n+1e-12),np.arctan2(n,a@b)*k)
        for s,g in(('L',1),('R',-1)):
            A=np.radians(POSE); up=un(np.array([np.sin(A)*g,-np.cos(A),.0])); fo=un(np.array([np.sin(A*.92)*g,-np.cos(A),.20])); sh='upperarm01.%s____head'%s; e='lowerarm01.%s____head'%s; wr='wrist.%s____head'%s; m='finger3-1.%s____head'%s; f1='finger2-1.%s____head'%s; f4='finger5-1.%s____head'%s
            d=un(jt(e)-jt(sh)); turn(WS[s],jt('shoulder01.%s____head'%s),d,up,.10); d=un(jt(e)-jt(sh)); turn(WA[s],jt(sh),d,up)
            turn(WE[s],jt(e),un(jt(wr)-jt(e)),fo); turn(WH[s],jt(wr),un(jt(m)-jt(wr)),un(fo+np.array([-.10*g,0,.02])))
            # 손바닥이 허벅지를 보게 아래팔을 비틂: 새끼 → 검지 방향이 앞을 향함
            c=jt(f1)-jt(f4); c=un(c-fo*(c@fo)); t=un(np.array([-.25*g,0,1.])); t=un(t-fo*(t@fo)); r=np.arctan2(np.cross(c,t)@fo,c@t); L=np.linalg.norm(jt(wr)-jt(e)); w=np.clip(((V-jt(e))@fo)/L,0,1)*WE[s]; V=spin(V,w,jt(e),fo,r)
            b='finger1-1.%s'%s; d=un(jt('finger1-3.%s____tail'%s)-jt(b+'____head')); turn(FG[b],jt(b+'____head'),d,un(un(jt(m)-jt(wr))+np.array([-.30*g,0,.34])),.8)
            for q in range(1,5):   # 손가락은 모으고 살짝 굽힘
                b='finger%d-1.%s'%(q+1,s); d=un(jt(b.replace('-1.','-3.')+'____tail')-jt(b+'____head')); turn(FG[b],jt(b+'____head'),d,un(un(jt(m)-jt(wr))+np.array([-.20*g,0,.035*(2-q)])),.85)
            hp='upperleg01.%s____head'%s; an='foot.%s____head'%s; d=un(jt(an)-jt(hp)); turn(WL[s],jt(hp),d,un(np.array([(.012 if h.sex=='m' else -.014)*g,-1,d[2]/-d[1]*.6]))); d2=un(jt(an)-jt(hp)); turn(WF[s],jt(an),d2,d,1)
        return V
def spin(V,w,p,ax,an):
    q=an*w[:,None]; X=V-p; c,s=np.cos(q),np.sin(q); return p+X*c+np.cross(np.broadcast_to(ax,X.shape),X)*s+ax*(X@ax)[:,None]*(1-c)
WE={s:weight('lowerarm01.'+s) for s in 'LR'}; WH={s:weight('wrist.'+s) for s in 'LR'}; WL={s:weight('upperleg01.'+s) for s in 'LR'}; WF={s:weight('foot.'+s) for s in 'LR'}; FG={f'finger{q}-1.{s}':weight(f'finger{q}-1.{s}') for q in range(1,6) for s in 'LR'}
_E=np.unique(np.sort(np.array([(f[i],f[(i+1)%len(f)]) for f,e in F0 for i in range(len(f))]),1),axis=0); _N=np.maximum(1,np.bincount(_E.ravel(),minlength=len(V0)))[:,None]
def dome(V,H,want):
    """여성 가슴: 둘레 살에서 이어지는 매끈한 면 위에 완만한 볼륨만. 높이는 가슴둘레가 맞을 때까지"""
    from scipy.interpolate import RBFInterpolator as RB
    c=[V[J['breast.%s____tail'%s]].mean(0) for s in 'LR']; X=abs(c[0][0]); y=c[0][1]; N=.95; front=(V[:,2]>c[0][2]-1.1)&np.isin(np.arange(len(V)),BODYV); lim=lambda x:x*x*(3-2*x); K=lim(np.clip(1-WT/.30,0,1))*lim(np.clip((1.42*X+.12-np.abs(V[:,0]))/.55,0,1));   # 겨드랑이 쪽은 원래 살 그대로 이어지게
    Z=V[:,2].copy()
    q=np.minimum(np.hypot(V[:,0]-X,V[:,1]-y),np.hypot(V[:,0]+X,V[:,1]-y)); ring=front&(WT<.05)&(q>N)&(q<N+.75); inn=front&(q<N+.25)
    f=RB(V[ring][:,:2],V[ring][:,2],smoothing=.02,neighbors=None,kernel='thin_plate_spline'); t=np.clip((N+.25-q[inn])/.45,0,1); t=lim(t)*K[inn]; Z[inn]=V[inn,2]*(1-t)+f(V[inn][:,:2])*t
    def put(a):
        U=V.copy(); U[:,2]=Z; g=sum(np.exp(-(((V[:,0]-k*X*.90)/.70)**2+((V[:,1]-y+.10)/np.where(V[:,1]>y-.10,.95,.62))**2)**1.35) for k in(1,-1)); U[front,2]+=a*(g*K)[front]; return U
    m=lambda U:max(girth(U,h) for h in np.linspace(.69*H,.76*H,13))*10; lo,hi=0,.75
    for _ in range(12): a=(lo+hi)/2; lo,hi=(a,hi) if m(put(a))<want else (lo,a)
    return put(a)
def smooth(V,sex='m'):
    """매장 마네킹처럼 가슴과 골반을 세부 없이 매끈하게"""
    def run(m,n):
        nonlocal V
        for _ in range(n): S=np.zeros_like(V); np.add.at(S,_E[:,0],V[_E[:,1]]); np.add.at(S,_E[:,1],V[_E[:,0]]); V=V+(S/_N-V)*m[:,None]*.6
    for s in 'LR':
        c=V[J['breast.%s____tail'%s]].mean(0); d=np.linalg.norm(V-c,axis=1); R=.38 if sex=='m' else .34; w0=(d<R)*1.
        for _ in range(900 if sex=='m' else 1500): S=np.zeros_like(V); np.add.at(S,_E[:,0],V[_E[:,1]]); np.add.at(S,_E[:,1],V[_E[:,0]]); V=V+(S/_N-V)*w0[:,None]
        run(np.clip(1.9-d/(.52 if sex=='m' else .50),0,1),14)
    c=(joint(V,'upperleg01.L____head')+joint(V,'upperleg01.R____head'))/2; y0=V[BODYV][np.abs(V[BODYV,0])<.05]; y0=y0[y0[:,1]>c[1]-1.6][:,1].min(); d=np.sqrt((V[:,0]/.55)**2+((V[:,1]-y0-.35)/.85)**2+(np.minimum(0,V[:,2]-c[2]+.25)/.35)**2); run(np.clip(2.2-1.9*d,0,1),24); return V

TRI=np.array([(f[0],f[i],f[i+1]) for f,e in F0 if not e for i in(1,2) if i+1<len(f)])
from numba import njit
@njit(cache=True)
def dist(P,N,T,o,h,D,S,band):
    """삼각형마다 둘레 칸에 거리와 안팎을 적음(가까운 쪽이 남음)"""
    for t in range(len(T)):
        a,b,c=P[T[t,0]],P[T[t,1]],P[T[t,2]]; ab=b-a; ac=c-a; lo=np.zeros(3,np.int64); hi=np.zeros(3,np.int64)
        for k in range(3): lo[k]=max(0,int(np.floor((min(a[k],b[k],c[k])-band-o[k])/h))); hi[k]=min(D.shape[k]-1,int(np.ceil((max(a[k],b[k],c[k])+band-o[k])/h)))
        d00=ab@ab; d01=ab@ac; d11=ac@ac; den=d00*d11-d01*d01
        if den<1e-18: continue
        for i in range(lo[0],hi[0]+1):
            for j in range(lo[1],hi[1]+1):
                for k in range(lo[2],hi[2]+1):
                    x=o[0]+i*h-a[0]; y=o[1]+j*h-a[1]; z=o[2]+k*h-a[2]; d1=ab[0]*x+ab[1]*y+ab[2]*z; d2=ac[0]*x+ac[1]*y+ac[2]*z; v=(d11*d1-d01*d2)/den; w=(d00*d2-d01*d1)/den
                    if v<0 or w<0 or v+w>1:   # 변 위로
                        best=1e9; bv=0.; bw=0.
                        for e in range(3):
                            if e==0: q=min(1.,max(0.,d1/d00)); vv,ww=q,0.
                            elif e==1: q=min(1.,max(0.,d2/d11)); vv,ww=0.,q
                            else: L=d00-2*d01+d11; q=min(1.,max(0.,(d00-d1+d2-d01)/L)); vv,ww=1-q,q
                            ex=x-ab[0]*vv-ac[0]*ww; ey=y-ab[1]*vv-ac[1]*ww; ez=z-ab[2]*vv-ac[2]*ww; r=ex*ex+ey*ey+ez*ez
                            if r<best: best=r; bv=vv; bw=ww
                        v,w=bv,bw
                    ex=x-ab[0]*v-ac[0]*w; ey=y-ab[1]*v-ac[1]*w; ez=z-ab[2]*v-ac[2]*w; r=ex*ex+ey*ey+ez*ez
                    if r<D[i,j,k]: u=1-v-w; n=0.; n+=(N[T[t,0],0]*u+N[T[t,1],0]*v+N[T[t,2],0]*w)*ex+(N[T[t,0],1]*u+N[T[t,1],1]*v+N[T[t,2],1]*w)*ey+(N[T[t,0],2]*u+N[T[t,1],2]*v+N[T[t,2],2]*w)*ez; D[i,j,k]=r; S[i,j,k]=1. if n>=0 else -1.
ORG,DIM=(-.70,-.36,-.03),(1.40,.72,1.97)
def field(V,arms=True,h=.005,band=.045):
    """천 계산에 쓰는 거리 칸. 살갗에서 band 안쪽만 정확하고 그 밖은 band로 채움"""
    T=TRI if arms else TRI[(WT[TRI]<.5).all(1)]; N=np.zeros_like(V); fn=np.cross(V[TRI[:,1]]-V[TRI[:,0]],V[TRI[:,2]]-V[TRI[:,0]]); [np.add.at(N,TRI[:,c],fn) for c in range(3)]; N/=np.linalg.norm(N,axis=1)[:,None]+1e-12
    n=[int(d/h)+1 for d in DIM]; D=np.full(n,band*band); S=np.zeros(n); dist(V,N,T,np.array(ORG),h,D,S,band); D=np.sqrt(D)
    # 비어 있는 안쪽을 채움: z줄마다 안쪽 표시를 이어 감
    s=np.zeros(S.shape[:2]); s[:]=1
    for k in range(n[2]): m=S[:,:,k]!=0; s=np.where(m,S[:,:,k],s); S[:,:,k]=np.where(m,S[:,:,k],s)
    return (D*S).astype(np.float32),np.array(ORG),h
def crotch(D,h=.005):   # 두 다리가 만나는 높이
    i,j=int(round(-ORG[0]/h)),int(round((-.01-ORG[1])/h)); c=D[i,j]; return ORG[2]+h*int(np.argmax((c<0)&(np.arange(len(c))*h>.6)))
def base(id='m_L_reg',path=None,arms=True):
    f=f"{path}_{id}_{'a' if arms else 'b'}.npz"
    if not os.path.exists(f): b=Human(*id.split('_')); D,o,h=field(b.V,arms); t=f+str(os.getpid())+'.npz'; np.savez(t,D=D,V=b.V,j=np.array([*b.joint,crotch(D)])); os.replace(t,f)
    z=np.load(f); return z['D'],np.array(ORG),.005,z['V'],z['j']
# 여성 마네킹의 빗어 올린 머리. 머리 중심에서 본 방향으로 만든 그물: t는 묶은 자리를 도는 각(머릿결 하나하나), u는 이마선 0 → 묶은 자리 1
LINE=[(0,6.1),(16,6.3),(30,5.6),(42,4.2),(54,2.9),(64,1.7),(72,1.0),(80,1.2),(90,1.6),(100,1.0),(110,-1.0),(122,-3.8),(140,-6.4),(160,-7.6),(180,-7.9)]
HN=(192,40); BUN=(64,28)
def hair(V):
    """몸 하나의 머리 점과 밝기. 모든 몸이 HAIRF 면을 함께 씀"""
    import bpy; from mathutils.bvhtree import BVHTree
    from mathutils import Vector
    from scipy.ndimage import gaussian_filter
    ear=sum(np.abs(tg(f'ears/{s}-ear-scale-incr')).sum(1) for s in 'lr')>.02
    T=BVHTree.FromPolygons(V.tolist(),[f for f,e in F0 if not e and not ear[f].all()]); eye=V[np.unique([i for f,e in F0 if e for i in f])]; top=V[BODYV,2].max(); ez=eye[:,2].mean()
    m=V[BODYV]; m=m[np.abs(m[:,2]-ez-.045)<.02]; m=m[np.abs(m[:,0])<.03]; C=np.array([0,(m[:,1].min()+m[:,1].max())/2,ez+.012])
    hit=lambda d:(lambda q:q[3] if q[0] else np.nan)(T.ray_cast(Vector((C+d*.4).tolist()),Vector((-d).tolist())))
    R=lambda d:.4-hit(d); dr=lambda a,e:np.array([np.sin(a)*np.cos(e),-np.cos(a)*np.cos(e),np.sin(e)])
    k=(top-ez)/.115; L=[]
    for a,z in LINE:   # 높이로 적은 이마선 → 방향
        lo,hi=-1.2,1.3
        for _ in range(26): e=(lo+hi)/2; lo,hi=(e,hi) if R(dr(np.radians(a),e))*np.sin(e)+C[2]-ez<z*k/100 else (lo,e)
        L.append(dr(np.radians(a),e))
    B=dr(np.pi,np.radians(33)); X=np.array([1.,0,0]); Y=np.cross(B,X)   # 묶은 자리와 그 둘레 축
    th=np.array([np.arctan2(d@X,d@Y) for d in L]); ph=np.array([np.arccos(d@B) for d in L]); o=np.argsort(th); th,ph=th[o],ph[o]
    nt,nu=HN; t=np.arange(nt)/nt*2*np.pi-np.pi; P=np.interp(np.abs(t),th,ph) if th.min()>=-1e-6 else None; assert P is not None,(th,ph)
    P=gaussian_filter(P,2.6,mode='wrap')+.006*np.sin(t*31+.6)+.005*np.sin(t*53+2); u=np.linspace(0,1,nu)**1.25; r=np.zeros((nt,nu)); D=np.zeros((nt,nu,3))
    for i in range(nt):
        q=X*np.sin(t[i])+Y*np.cos(t[i])
        for j in range(nu): f=P[i]*(1-u[j])+.10*u[j]; D[i,j]=B*np.cos(f)+q*np.sin(f); r[i,j]=R(D[i,j])
    ok=np.isfinite(r)&(r>.05)&(r<.16); gg=lambda x:gaussian_filter(x,(3,3),mode=('wrap','nearest')); r=np.where(ok,r,gg(np.where(ok,r,0))/np.maximum(gg(ok*1.),1e-6)); r0=r.copy(); r=gaussian_filter(r,(2.2,1.6),mode=('wrap','nearest')); s_=P[:,None]*u[None]*.095   # 이마선에서 잰 거리(m)
    g=lambda f,p:np.sin(t*f+p); lock=(.5*g(23,.4)+.3*g(37,1.9)+.35*g(61,.7)+.2*g(89,2.6)); lock=lock[:,None]*np.ones(nu); e=np.clip(s_/.034,0,1); th_=.0066*np.sqrt(np.clip(1-(1-e)**2,0,1))
    body=np.clip(u/.35,0,1)*np.clip((1-u)/.2,0,1); r=np.maximum(r,r0-.004)+th_-.0022*(s_<1e-6)+.0011*lock*np.clip(s_/.006,0,1)+.0035*body[None]*np.clip(np.cos(t)[:,None],0,1)
    A=C+D*r[...,None]; col=np.clip(.90+.10*lock,.74,1)*(1-.10*(1-e))
    # 묶은 머리: 눌린 공에 감긴 결
    na,nb=BUN; a=np.arange(na)/na*2*np.pi; b=np.linspace(-.42*np.pi,.5*np.pi,nb); O=C+B*(R(B)+.021); w=a[:,None]+1.9*np.sin(b)[None]*1.0; w=a[:,None]*1.0+b[None]*1.5
    gr=.55*np.sin(w*7)+.3*np.sin(w*15+1.1)+.25*np.sin(w*26+.4); q=1+.030*gr*np.cos(b)[None]; h1=.0335*q*np.cos(b)[None]; h2=.0275*(1+.02*gr)*np.sin(b)[None]
    K=O+X*(h1*np.cos(a)[:,None])[...,None]+Y*(h1*np.sin(a)[:,None])[...,None]+B*h2[...,None]; kc=np.clip(.90+.09*gr,.74,1)
    return np.concatenate([A.reshape(-1,3),K.reshape(-1,3)]),np.concatenate([col.ravel(),kc.ravel()])
def _grid(n,m,o,flip): q=[(o+i*m+j,o+(i+1)%n*m+j,o+(i+1)%n*m+j+1,o+i*m+j+1) for i in range(n) for j in range(m-1)]; return [x[::-1] for x in q] if flip else q
HAIRF=_grid(*HN,0,True)+_grid(*BUN,HN[0]*HN[1],False)
