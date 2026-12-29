# 사람: MakeHuman 기본 인체(CC0)에 뼈대 무게를 달고, 머리카락 다발·눈·눈썹을 만들고, 재단한 옷(src/extra에서 뽑은 것)에 무게를 옮김
# python people.py <옷 폴더> <나갈 폴더>. 단위 cm, Y 위, Z 앞, 발바닥 0
# 여성 긴바지 기장은 body3d.js의 legLen 값으로 뽑을 것. 더 길면 바닥에 접혀 종아리에서 뭉침(people.bin은 천이 늘어나던 때 계산으로 82·76cm에 뽑은 것이라 겉길이는 같음)
import sys, os, json, numpy as np
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'models')); import human as U
import bpy
from mathutils.bvhtree import BVHTree
from mathutils import Vector
from scipy.spatial import cKDTree
import scipy.sparse as sp, scipy.sparse.csgraph
FING=['f%d%s'%(i,k) for i in range(1,6) for k in 'abc']   # 손가락 다섯 개의 마디
BONES=['pelvis','spine','chest','neck','head']+[b+s for s in 'LR' for b in['clav','uarm','farm','hand','thigh','shin','foot','toe']+FING]
PAR={'pelvis':-1,'spine':'pelvis','chest':'spine','neck':'chest','head':'neck'}
for s in 'LR': PAR.update({k+s:(v+s if v not in('chest','pelvis') else v) for k,v in dict(clav='chest',uarm='clav',farm='uarm',hand='farm',**{k:'hand' if k[2]=='a' else k[:2]+chr(ord(k[2])-1) for k in FING},thigh='pelvis',shin='thigh',foot='shin',toe='foot').items()})
HEAD={'pelvis':'root','spine':'spine04','chest':'spine02','neck':'neck01','head':'head'}
for s in 'LR': HEAD.update({'clav'+s:'clavicle.'+s,'uarm'+s:'upperarm01.'+s,'farm'+s:'lowerarm01.'+s,'hand'+s:'wrist.'+s,**{k+s:'finger%s-%d.%s'%(k[1],'abc'.index(k[2])+1,s) for k in FING},'thigh'+s:'upperleg01.'+s,'shin'+s:'lowerleg01.'+s,'foot'+s:'foot.'+s,'toe'+s:'toe1-1.'+s})
def group(n):
    s=n[-1] if n[-2:] in('.L','.R') else ''; b=n[:-2] if s else n
    if b.startswith('finger'): return 'f'+b[6]+'abc'[int(b[-1])-1]+s
    for k,g in(('metacarpal','hand'),('wrist','hand'),('lowerarm','farm'),('upperarm','uarm'),('clavicle','clav'),('shoulder','clav'),('upperleg','thigh'),('lowerleg','shin'),('foot','foot'),('toe1','toe'),('toe2','toe'),('toe3','toe'),('toe4','toe'),('toe5','toe')):
        if b.startswith(k): return g+s
    if b in('root','pelvis','spine05'): return 'pelvis'
    if b in('spine04','spine03'): return 'spine'
    if b in('spine02','spine01','breast'): return 'chest'
    if b.startswith('neck'): return 'neck'
    return 'head'
n0=len(U.V0); W0=np.zeros((n0,len(BONES)))
for k,l in U.W.items():
    if l: a=np.array(l,float); np.add.at(W0[:,BONES.index(group(k))],a[:,0].astype(int),a[:,1])
W0/=np.maximum(W0.sum(1),1e-9)[:,None]
def groups():
    g=None; R={}
    for l in open(U.D+'/3dobjs/base.obj'):
        if l[:2]=='g ': g=l.split()[1]
        elif l[:2]=='f ': R.setdefault(g,[]).append([int(x.split('/')[0])-1 for x in l.split()[1:]])
    return R
GR=groups(); BF=np.array(GR['body']); wrap=lambda a:(a+np.pi)%(2*np.pi)-np.pi; un=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
def tris(F): F=np.asarray(F); return np.concatenate([F[:,[0,1,2]],F[:,[0,2,3]]]) if F.shape[1]==4 else F
def fine(V,F,A):
    """한 번 잘게 나눔(Catmull-Clark). A: 점마다 딸린 값"""
    n,f=len(V),len(F); E=np.stack([F,np.roll(F,-1,1)],2).reshape(-1,2); Es=np.sort(E,1); ue,inv,ct=np.unique(Es,axis=0,return_inverse=True,return_counts=True); inv=inv.ravel(); X=np.c_[V,A]; fp=X[F].mean(1); em=X[ue].mean(1); fs=np.zeros_like(em); np.add.at(fs,inv,np.repeat(fp,4,0)); op=ct<2; ep=np.where(op[:,None],em,(em*2+fs)/4)
    val=np.bincount(F.ravel(),minlength=n); Q=np.zeros_like(X); np.add.at(Q,F.ravel(),np.repeat(fp,4,0)); R=np.zeros_like(X); m=np.bincount(ue.ravel(),minlength=n); np.add.at(R,ue[:,0],em); np.add.at(R,ue[:,1],em); k=np.maximum(val,1)[:,None]; P=(Q/k+2*R/np.maximum(m,1)[:,None]+(k-3)*X)/k; bd=np.unique(ue[op]); P[bd]=X[bd]; P[val==0]=X[val==0]
    i=np.repeat(np.arange(f),4); a=F.ravel(); e=n+f+inv; pe=e.reshape(-1,4)[:,[3,0,1,2]].ravel(); return np.concatenate([P,fp,ep]),np.stack([a,e,n+i,pe],1)
def nrm(V,T): N=np.zeros_like(V); c=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]); [np.add.at(N,T[:,k],c) for k in range(3)]; return un(N)
class Head:
    """두피 위의 자리 찾기: 방향 → 두피까지 거리"""
    def __init__(h,V,sex):
        h.V=V; ear=sum(np.abs(U.tg(f'ears/{s}-ear-scale-incr')).sum(1) for s in 'lr')>.02; hd=W0[:,BONES.index('head')]>.5; nk=W0[:,[BONES.index('head'),BONES.index('neck')]].sum(1)>.55; F=[f for f in BF if not ear[f].all() and nk[f].all()]; h.T=BVHTree.FromPolygons(V.tolist(),[list(map(int,f)) for f in F])
        ey=[V[np.unique(np.array(GR[f'helper-{s}-eye']))] for s in 'lr']; h.eye=[(e.max(0)+e.min(0))/2 for e in ey]; h.er=[np.ptp(e[:,0])/2 for e in ey]; h.ey=(h.eye[0][1]+h.eye[1][1])/2; h.top=V[np.unique(BF)][:,1].max(); m=V[np.unique(BF)]; m=m[(abs(m[:,1]-h.ey-4.5)<2)&(abs(m[:,0])<3)]; h.C=np.array([0,h.ey+1.2,(m[:,2].min()+m[:,2].max())/2]); h.k=(h.top-h.ey)/11.5
        q=V[np.unique(BF)]; q=q[ear[np.unique(BF)]]; q=q[q[:,0]>q[:,0].max()-(1.5 if sex=='m' else 1.35)]; az=np.degrees(np.arctan2(q[:,0]-h.C[0],q[:,2]-h.C[2])); el=np.degrees(np.arcsin((q[:,1]-h.C[1])/np.linalg.norm(q-h.C,axis=1))); a0,a1=az.min(),az.max(); et=q[:,1].max()-h.ey; eb=q[:,1].min()-h.ey; print('귀',sex,round(a0),round(a1),round(et,1),round(eb,1),'각',round(el.min()),round(el.max()))
        # 귀를 뺀 두피 반지름: 좁게 튀어나온 곳을 깎아 냄
        from scipy.ndimage import gaussian_filter
        na,ne=180,90; G=np.array([[h.R(h.dir((i+.5)/na*2*np.pi-np.pi,(j+.5)/ne*np.pi-np.pi/2)) or 0. for j in range(ne)] for i in range(na)]); A=abs((np.arange(na)+.5)/na*360-180)[:,None]; E_=((np.arange(ne)+.5)/ne*180-90)[None]; M=G<1; O=G.copy(); O[M]=8
        for _ in range(3000): O=np.where(M,(np.roll(O,1,0)+np.roll(O,-1,0)+np.roll(O,1,1)+np.roll(O,-1,1))/4,G)
        h.G=gaussian_filter(O,(1.2,.8),mode=('wrap','nearest'))
        # 이마선: 앞(0°)에서 뒤(180°)까지 가장 낮은 높이(눈에서 cm)
        # 귀 자리(방위각과 윗높이)를 재어 그 둘레를 따라 머리선을 냄
        et/=h.k; eb/=h.k; A0=a0+(a1-a0)*.12
        line=[(0,7.4),(18,7.2),(34,6.3),(44,4.6),(51,3.2),(A0-20,2.4),(A0-14,1.5),(A0-10,-1.0),(A0-5,-1.5),(A0-1,.2),(A0+4,et+.0),((a0+a1)/2,et+.35),(a1-4,et-.1),(a1+3,et-1.6),(a1+7,eb+1.6),(a1+13,eb-.6),(150,-6.0),(180,-6.8)] if sex=='m' else [(0,7.0),(20,6.7),(36,5.6),(46,4.0),(55,2.8),(A0-14,1.7),(A0-7,.2),(A0-1,.3),(A0+6,et+.1),((a0+a1)/2,et+.4),(a1-3,et-.1),(a1+4,et-1.8),(a1+10,eb+.4),(150,-6.0),(180,-6.8)]
        h.la=[]; h.le=[]
        for a,z in line:
            lo,hi=-1.3,1.35
            for _ in range(24):
                e=(lo+hi)/2; r=h.rs(h.dir(np.radians(a),e)); lo,hi=(e,hi) if r*np.sin(e)+h.C[1]-h.ey<z*h.k else (lo,e)
            h.la.append(np.radians(a)); h.le.append(e)
        h.crown=h.dir(np.pi,np.radians(62))
    dir=staticmethod(lambda a,e:np.array([np.sin(a)*np.cos(e),np.sin(e),np.cos(a)*np.cos(e)]))
    def R(h,d):
        q=h.T.ray_cast(Vector((h.C+d*40).tolist()),Vector((-d).tolist())); return 40-q[3] if q[0] and q[3]<37 else None
    def ae(h,d): d=un(d); return np.arctan2(d[0],d[2]),np.arcsin(np.clip(d[1],-1,1))
    def low(h,a): return np.interp(abs(a),h.la,h.le)
    def rs(h,d):
        a,e=h.ae(d); x=(a+np.pi)/(2*np.pi)*180-.5; y=np.clip((e+np.pi/2)/np.pi*90-.5,0,88.999); i=int(np.floor(x)); j=int(y); u,v=x-i,y-j; g=h.G; return (g[i%180,j]*(1-v)+g[i%180,j+1]*v)*(1-u)+(g[(i+1)%180,j]*(1-v)+g[(i+1)%180,j+1]*v)*u
    def on(h,d,off): return h.C+d*(h.rs(d)+off)
def ribbon(P,Nn,w,th,col,out,tip=.12):
    """길을 따라 가는 머리 다발. 단면은 위가 볼록한 지붕 꼴"""
    P=np.array(P); Nn=np.array(Nn)
    if len(P)>1 and np.linalg.norm(np.diff(P,axis=0),axis=1).max()>2.6: return
    if len(P)>11: i=np.linspace(0,len(P)-1,11); k=np.arange(len(P)); P=np.stack([np.interp(i,k,P[:,c]) for c in range(3)],1); Nn=un(np.stack([np.interp(i,k,Nn[:,c]) for c in range(3)],1))
    m=len(P); t=np.linspace(0,1,m); T=un(np.gradient(P,axis=0)); N=un(Nn-T*(Nn*T).sum(1,keepdims=True)); B=np.cross(T,N); ww=w*np.interp(t,[0,.12,.6,1],[.55,1,.86,tip])[:,None]; hh=th*np.interp(t,[0,.15,.7,1],[.4,1,.8,tip])[:,None]
    o=sum(len(x) for x in out[0]); out[0].append(np.stack([P-B*ww/2,P+N*hh,P+B*ww/2],1).reshape(-1,3)); c=col*np.interp(t,[0,.2,.8,1],[.66,.9,1.04,1.0]); out[1].append(np.stack([c*.80,c,c*.78],1).ravel()); i=np.arange(m-1)[:,None]*3+np.arange(2)[None]+o; i=i.ravel(); out[2].append(np.concatenate([np.stack([i,i+1,i+4],1),np.stack([i,i+4,i+3],1)]))
def fib(n):
    i=np.arange(n)+.5; y=1-2*i/n; a=i*np.pi*(3-5**.5); r=np.sqrt(1-y*y); return np.stack([np.sin(a)*r,y,np.cos(a)*r],1)
def cap(h,out,off,cut=0.0):
    na,nu=120,26; t=np.arange(na)/na*2*np.pi-np.pi; V=[]; c=[]; o=sum(len(x) for x in out[0]); rs=np.random.RandomState(2); j=np.convolve(np.tile(rs.randn(na),3),[.2,.6,.2],'same')[na:2*na]
    for i,a in enumerate(t):
        e0=h.low(wrap(a))+.018*j[i]+cut; lim=h.dir(a,e0); ax=np.arccos(np.clip(lim@h.crown,-1,1)); per=un(lim-h.crown*(lim@h.crown))
        for u in np.linspace(0,1,nu)**.85: d=h.crown*np.cos(ax*u)+per*np.sin(ax*u); g=1+.05*np.sin(a*47)+.04*np.sin(a*83+1); V.append(h.on(d,off*np.clip((1-u)/.10,0,1)**.6+.02)); c.append(.62*g)
    out[0].append(np.array(V)); out[1].append(np.array(c)); i,q=np.meshgrid(np.arange(na),np.arange(nu-1),indexing='ij'); a=(o+i*nu+q).ravel(); b=(o+(i+1)%na*nu+q).ravel(); out[2].append(np.concatenate([np.stack([a,a+1,b+1],1),np.stack([a,b+1,b],1)]))
def hair(h,kind,sex):
    rs=np.random.RandomState(7); out=([],[],[]); D=fib({'short':1700,'long':2100,'bob':2000}.get(kind,1300)); part=.05 if sex=='f' else -.18; cap(h,out,.55 if kind=='short' else .35)
    body=BVHTree.FromPolygons(h.V.tolist(),[list(map(int,f)) for f in BF]); order=[]
    for d in D:
        a,e=h.ae(d)
        if e>h.low(a)+(.01 if kind=='short' else .0): order.append((d,a,e))
    tie=h.dir(np.pi,np.radians(34 if kind=='pony' else 14)); 
    for d,a,e in order:
        col=.86+.17*rs.rand(); up=np.clip((e-.5)/.6,0,1); P=[]; N=[]; q=d.copy(); jit=rs.randn(3)*.12
        if kind=='short':
            front=np.clip(np.cos(a),0,1); side=1-up; L=(5.2+1.8*front)*up+1.7*side+.5*rs.rand(); L*=.75+.4*rs.rand(); steps=6; base=.28; rise=.95*up*(.7+.5*front)+.10; lat=np.sign(np.sin(a)) if abs(np.sin(a))>.02 else 1
            for i in range(steps):
                s=i/(steps-1); g=np.array([.75,.0,.62])*up+np.array([0,-1,-.35])*side+jit; tn=un(g-q*(g@q)); r=h.on(q,.12+(base-.12)*min(1,s*2.5)+rise*np.sin(min(1,s*1.25)*np.pi*.62)); P.append(r); N.append(q.copy()); q=un(q+tn*(L/(steps-1))/9.5)
                a2,e2=h.ae(q)
                if e2<h.low(a2)-.02: q=h.dir(a2,h.low(a2)-.02)
            ribbon(P,np.array(N),.95-.35*side,.30-.12*side,col,out)
        elif kind in('long','bob'):
            end=h.ey-(29 if kind=='long' else 10.5)-3.5*rs.rand()**2*(1 if kind=='long' else .25); lay=rs.rand(); off=.42+.42*lay; sgn=1 if d@np.array([1,0,0])>part+(.04*rs.randn()) else -1
            if d[0]*sgn<.02 and e>.9: sgn=-sgn if rs.rand()<.0 else sgn
            r=h.on(q,off); free=False; v=np.zeros(3)
            for i in range(40):
                P.append(r.copy()); N.append(un(q*np.array([1,.3,1]) if free else q))
                if r[1]<end: break
                a2,e2=h.ae(r-h.C)
                if not free:
                    g=np.array([sgn*(.9 if e2>.9 else .35),-1.0,-.55*(1 if abs(a2)<1.6 else 0)]); tn=un(g-q*(g@q)); q=un(q+tn*1.5/9.8); a2,e2=h.ae(q); lim=1.02 if e2<.35 else .0
                    if e2<h.low(a2) and abs(a2)<1.35: q=h.dir(np.sign(a2 if a2 else sgn)*max(abs(a2),np.interp(e2,[-.6,-.1,.25,.6],[1.12,1.02,.90,.58])),e2)
                    r=h.on(q,off+.25*np.clip(-e2,0,1)); free=e2<-.20; bk=abs(h.ae(r-h.C)[0])>1.62; x0=r[0]*.72 if bk else np.sign(r[0])*(5.2+6.2*rs.rand())
                else:
                    w=np.array([-.10*np.sign(r[0])*(1 if kind=='bob' else .25),-1,.0]) if kind=='bob' else np.array([np.clip(x0-r[0],-1.2,1.2)*(.55 if bk else .42),-1,(-.42 if bk else .34)*np.clip((h.ey-8-r[1])/5,0,1)*np.clip((h.ey-24-r[1])/-6,0,1)])+.05*np.sin(i*.9+lay*9)*np.array([1,0,1]); r=r+un(w)*1.6; n=body.find_nearest(Vector(r.tolist()))
                    c,nn,_,dd=n; c=np.array(c); nn=np.array(nn)
                    dd=(r-c)@nn; wt=.35+.45*lay+1.0*np.clip((h.ey-15-r[1])/4,0,1)
                    if dd<wt: r=c+nn*wt
                    elif r[1]>h.ey-17 and dd>wt+.5: r=r-nn*min(.35,(dd-wt-.5)*.4)
                    q=un(np.array([r[0],0,r[2]-h.C[2]]))
            if len(P)>3: ribbon(P,np.array(N),1.5,.13,col,out,.30)
        else:
            ang=np.arccos(np.clip(d@tie,-1,1)); m=max(3,int(ang*9.5/1.7)+2)
            for i in range(m): s=i/(m-1); q=un(d*np.sin(ang*(1-s))+tie*np.sin(ang*s)) if ang>.02 else tie; P.append(h.on(q,.35+.35*np.sin(s*np.pi)+.45*s*s+.12*jit[0])); N.append(q)
            ribbon(P,np.array(N),1.05,.24,col,out,.7)
    if kind=='pony':
        O=h.on(tie,.5)
        for i in range(95):
            a=rs.rand()*6.283; w=np.sqrt(rs.rand())*1.0; X=np.array([1.,0,0]); Y=un(np.cross(tie,X)); r=O+X*np.cos(a)*w+Y*np.sin(a)*w; v=tie*1.0+np.array([0,.55,0])+(X*np.cos(a)+Y*np.sin(a))*.28; P=[];N=[]; n=int(17+4*rs.rand())
            for j in range(n): P.append(r.copy()); N.append(un(np.array([np.cos(a)*.8,.2,-1+np.sin(a)*.3]))); v=v+np.array([0,-.30,.015]); v[2]*=.90; v[0]*=.93; r=r+un(v)*1.55
            ribbon(P,np.array(N),1.0,.30,.84+.2*rs.rand(),out,.10)
    if kind=='bun':
        O=h.on(tie,2.2); X=np.array([1.,0,0]); Y=un(np.cross(tie,X))
        for i in range(70):
            a0=rs.rand()*6.283; b0=(rs.rand()*2-1)*1.25; P=[];N=[]
            for j in range(12): a=a0+j*.26; b=b0+.10*j*(1 if i%2 else .3)*.4; rr=np.array([3.0*np.cos(b)*np.cos(a),3.0*np.cos(b)*np.sin(a),2.35*np.sin(b)]); n_=un(X*rr[0]+Y*rr[1]+tie*rr[2]); P.append(O+X*rr[0]+Y*rr[1]+tie*rr[2]); N.append(n_)
            ribbon(P,np.array(N),1.0,.28,.82+.2*rs.rand(),out,.4)
        # 속을 채움
        S=fib(300)*2.75; from scipy.spatial import ConvexHull; H=ConvexHull(S); T=H.simplices.copy(); c=np.cross(S[T[:,1]]-S[T[:,0]],S[T[:,2]]-S[T[:,0]]); f=(c*S[T[:,0]]).sum(1)<0; T[f]=T[f][:,::-1]; o=sum(len(x) for x in out[0]); out[0].append(O+X*S[:,[0]]+Y*S[:,[1]]+tie*S[:,[2]]*.8); out[1].append(np.full(300,.6)); out[2].append(T+o)
    return np.concatenate(out[0]),np.concatenate(out[1]),np.concatenate(out[2])
def brows(h,sex):
    rs=np.random.RandomState(3); out=([],[],[]); n=130 if sex=='m' else 100
    for s,e in zip((1,-1),h.eye):
        s=np.sign(e[0]); 
        for i in range(n):
            t=i/(n-1); x=e[0]+s*(-1.45+3.7*t); y=e[1]+(1.72 if sex=='m' else 1.95)+.42*np.sin(min(1,t*1.35)*np.pi*.62)-.55*max(0,t-.6)/.4+rs.randn()*(.20 if sex=='m' else .12)*(1-.6*t); dx=np.array([s*(.45+.5*t),.62*(1-t)**1.5-.12*t]); L=(.62 if sex=='m' else .52)*(1-.35*t); P=[];N=[]
            for j in range(3):
                q=h.T.ray_cast(Vector((x+dx[0]*L*j/2,y+dx[1]*L*j/2,h.C[2]+40)),Vector((0,0,-1)))
                if q[0]: P.append(np.array(q[0])+np.array(q[1])*(.03+.03*j)); N.append(np.array(q[1]))
            if len(P)==3: ribbon(P,np.array(N),.10,.03,.9,out,.25)
    return out
def eyes(h):
    V=[];C=[];T=[]
    for e,r in zip(h.eye,h.er):
        r=r*.985; g=un(np.array([0,-.03,1.])); X=un(np.cross([0,1,0],g)); Y=np.cross(g,X); A=np.r_[np.linspace(0,.21,4),np.linspace(.225,.47,6),np.linspace(.50,1.5,9)]; o=len(V); m=36
        for i,a in enumerate(A):
            for j in range(m):
                b=j/m*2*np.pi; p=e+r*(g*np.cos(a)+(X*np.cos(b)+Y*np.sin(b))*np.sin(a)); p=p+g*(.05*np.exp(-(a/.33)**4)); V.append(p); C.append([.03,.025,.02] if a<.215 else [.23*(1+.35*np.sin(b*17)),.13*(1+.3*np.sin(b*23)),.07] if a<.44 else [.10,.07,.05] if a<.48 else [.80,.77,.74])
        for i in range(len(A)-1):
            for j in range(m): p=o+i*m+j; q=o+i*m+(j+1)%m; T+= [[p,p+m,q+m],[p,q+m,q]]
    return np.array(V),np.array(C),np.array(T)
def body(sex):
    b=U.Human(sex,'L' if sex=='m' else 'M','reg'); V=np.stack([b.V[:,0],b.V[:,2],-b.V[:,1]],1)*100; return V
def weigh(P,K,Wb,k=6): d,i=K.query(P,k=k); w=1/(d+.15)**2; return (Wb[i]*w[...,None]).sum(1)/w.sum(1)[:,None]
def soften(W,V,T,n,keep=None):   # 같은 자리 점은 하나로 묶어 이웃과 평균
    _,inv=np.unique(np.round(V*500).astype(int),axis=0,return_inverse=True); inv=inv.ravel(); m=inv.max()+1; E=inv[np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]])]; E=E[E[:,0]!=E[:,1]]; A=sp.coo_matrix((np.ones(len(E)*2),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),(m,m)).tocsr(); A.data[:]=1; A=sp.diags(1/np.maximum(A.sum(1).A1,1))@A; X=np.zeros((m,W.shape[1])); c=np.bincount(inv,minlength=m); np.add.at(X,inv,W); X/=c[:,None]
    for _ in range(n): X=.4*X+.6*(A@X)
    return X[inv]
def main(src,dst):
    R={'bones':BONES,'par':[-1 if PAR[b]==-1 else BONES.index(PAR[b]) for b in BONES],'joints':{},'parts':{}}; arr={}
    def put(name,V,T,W,C=None,uv=None,**o):
        arr[name+'.p']=V.astype('f4'); arr[name+'.t']=T.astype('u4'); arr[name+'.w']=W.astype('f4'); arr[name+'.c']=(np.ones((len(V),3)) if C is None else np.repeat(C[:,None],3,1) if C.ndim==1 else C).astype('f4'); arr[name+'.u']=(np.stack([(V[:,0]+V[:,2])/12,V[:,1]/12],1) if uv is None else uv).astype('f4'); R['parts'][name]=o; print(name,len(V),len(T),flush=True)
    for sex in 'mf':
        V=body(sex); h=Head(V,sex); R['joints'][sex]=[[round(float(x),2) for x in V[U.J[HEAD[b]+'____head']].mean(0)] for b in BONES]; R.setdefault('tips',{})[sex]={s:[round(float(x),2) for x in V[U.J['finger3-3.%s____tail'%s]].mean(0)] for s in 'LR'}
        lip=np.minimum(1,sum(np.abs(U.tg(f'mouth/mouth-{k}lip-volume-incr')).sum(1) for k in('upper','lower'))/.10); lip=np.clip(lip*1.3-.15,0,1); ck=np.abs(U.tg('cheek/l-cheek-volume-incr')).sum(1)+np.abs(U.tg('cheek/r-cheek-volume-incr')).sum(1); ck/=ck.max(); ear=np.minimum(1,sum(np.abs(U.tg(f'ears/{s}-ear-scale-incr')).sum(1) for s in 'lr')/.1); red=np.clip(W0[:,[BONES.index(x) for x in[k+s for k in FING if k[2]!='a' for s in 'LR']]].sum(1),0,1)
        base=np.ones((n0,3)); mix=lambda C,m,c:C*(1-m[:,None])+np.array(c)*m[:,None]; C=mix(base,lip*(.75 if sex=='m' else .95),[.80,.52,.50] if sex=='m' else [.80,.40,.38]); C=mix(C,ck*.30,[1,.84,.80]); C=mix(C,np.maximum(ear*.35,red*.35),[1,.84,.80]); 
        used,inv=np.unique(BF.ravel(),return_inverse=True); F=inv.reshape(-1,4); A=np.c_[C[used],W0[used]]; X,F1=fine(V[used],F,A); T1=tris(F1); hd=X[:,6+4]>.5; put(sex+'_body',X[:,:3],T1,X[:,6:],X[:,3:6]); KB=cKDTree(X[:,:3]); Wb=X[:,6:]; Bn=nrm(X[:,:3],T1)
        hw=lambda n:np.tile(np.eye(len(BONES))[4],(n,1)); v,c,t=eyes(h); put(sex+'_eye',v,t,hw(len(v)),c); b=brows(h,sex); v=np.concatenate(b[0]); vt=np.concatenate(b[2]); lash=[f for s in 'lr' for k in(1,2) for f in GR[f'helper-{s}-eyelashes-{k}']]; u,i=np.unique(np.array(lash).ravel(),return_inverse=True); o=len(v); v=np.r_[v,V[u]]; vt=np.r_[vt,tris(i.reshape(-1,4))+o]; put(sex+'_brow',v,vt,hw(len(v)),np.r_[np.concatenate(b[1]),np.full(len(u),.55)])
        for k in('short','long','pony','bun','bob'):
            v,c,t=hair(h,k,sex); put(f'{sex}_hair_{k}',v,t,hw(len(v)),np.clip(c,0,1.1))
        for f in sorted(os.listdir(src)):
            if not(f.startswith(sex+'_') and f.endswith('.json')): continue
            name=f[:-5]; L=[x for x in json.load(open(os.path.join(src,f))) if x[0] not in('tag','thread','badge','hole','button')]; P=[];TT=[];UV=[];CC=[];LB=[]; o=0
            for lab,p,ix,uv,col in L:
                p=np.array(p).reshape(-1,3); t=(np.array(ix) if ix else np.arange(len(p))).reshape(-1,3); P.append(p); TT.append(t+o); UV.append(np.array(uv).reshape(-1,2) if uv else p[:,:2]/12); CC.append(np.array(col) if col else np.ones(len(p))); LB+=[lab]*len(p); o+=len(p)
            P=np.concatenate(P);TT=np.concatenate(TT);UV=np.concatenate(UV);CC=np.concatenate(CC); LB=np.array(LB)
            # 겉감만으로 본 옷 가장자리. 안감은 가장자리에서 7cm까지만 남김
            _,q=np.unique(np.round(P*20).astype(int),axis=0,return_inverse=True); q=q.ravel(); ot=LB[TT[:,0]]!='lining'; To=TT[ot]; Eq=np.sort(q[np.concatenate([To[:,[0,1]],To[:,[1,2]],To[:,[2,0]]])],1); Eq=Eq[Eq[:,0]!=Eq[:,1]]; ue,ct=np.unique(Eq,axis=0,return_counts=True); rq=np.unique(ue[ct==1]); rimv=np.isin(q,rq)&(LB!='lining'); KR=cKDTree(P[rimv]); near=KR.query(P)[0]<7; T0=TT; TT=TT[ot|near[TT].all(1)]
            # 겉감에 난 작은 구멍(둘레가 모두 5cm 안)은 가운데 점을 두고 메움
            be=ue[ct==1]; ng=q.max()+1; cl=sp.csgraph.connected_components(sp.coo_matrix((np.ones(len(be)),be.T),(ng,ng)),directed=False)[1]; rep=np.full(ng,-1); rep[q[np.unique(To)]]=np.unique(To); add=[]; nh=0
            hd={}; [hd.setdefault((q[t[i]],q[t[(i+1)%3]]),(t[i],t[(i+1)%3])) for t in To[np.isin(q[To],rq).sum(1)>=2] for i in range(3)]
            for c in np.unique(cl[rq]):
                m=be[cl[be[:,0]]==c]; vs=rep[np.unique(m)]; 
                if len(m)<3 or np.ptp(P[vs],axis=0).max()>5: continue
                nh+=1; o=len(P); P=np.r_[P,P[vs].mean(0)[None]]; UV=np.r_[UV,UV[vs].mean(0)[None]]; CC=np.r_[CC,CC[vs].mean(0)[None]]; LB=np.r_[LB,LB[vs[:1]]]
                for x,y in m:
                    e=hd.get((x,y)); e=(e[1],e[0]) if e else hd.get((y,x))
                    if e: add.append([e[0],e[1],o] )
            if add: TT=np.r_[TT,np.array(add)]
            print('line 구멍',name,nh,'메움',len(add))
            arm=[BONES.index(b+s) for b in['uarm','farm','hand']+FING for s in 'LR']; aw=Wb[:,arm].sum(1); W=np.zeros((len(P),len(BONES)))
            trunk=~np.isin(LB,['sleeve']); pants=any(k in name for k in('jean','short','wide')); dress='dress' in name
            Kt=np.where(aw<(.55 if not dress else .05))[0]; Ka=np.where(aw>.25)[0]; lin=LB=='lining'
            if 'jean' in name or 'wide' in name:
                lo=P[:,1].min(); to=3.6 if 'jean' in name else 4.4; m=P[:,1]<48; P[m,1]=48-(48-P[m,1])*(48-to)/(48-lo)
            if pants or dress: W=weigh(P,cKDTree(X[Kt,:3]),Wb[Kt]); side=np.sign(P[:,0])
            else:
                sl=LB=='sleeve'; ob=np.isin(LB,['sleeve','a']); sl=np.where(ob,sl,sl[ob][cKDTree(P[ob]).query(P)[1]]) if sl.any() else sl; W[~sl]=weigh(P[~sl],cKDTree(X[Kt,:3]),Wb[Kt]); W[sl]=weigh(P[sl],KB,Wb)
                if sl.any() and (~sl).any():   # 소매와 몸판이 만나는 솔기는 같은 무게로 이어 벌어지지 않게
                    A,B=np.where(sl)[0],np.where(~sl)[0]; W1=W.copy()
                    for a_,b_ in((A,B),(B,A)): d_,i_=cKDTree(P[b_]).query(P[a_]); f_=(.5*np.exp(-(np.maximum(0,d_-.35)/1.3)**2))[:,None]; W1[a_]=W[a_]*(1-f_)+W[b_][i_]*f_
                    W=W1
                if lin.any() or (LB=='rib').any():   # 안감과 시보리는 가까운 겉감을 따름
                    m=~ob; W[m]=W[ob][cKDTree(P[ob]).query(P[m])[1]]
            hnd=[BONES.index(b+s) for b in['hand']+FING for s in 'LR']; 
            for s in 'LR': W[:,BONES.index('farm'+s)]+=W[:,[BONES.index(b+s) for b in['hand']+FING]].sum(1); W[:,BONES.index('shin'+s)]+=W[:,[BONES.index(b+s) for b in('foot','toe')]].sum(1)
            W[:,hnd]=0; W[:,[BONES.index(b+s) for b in('foot','toe') for s in 'LR']]=0; W[:,2]+=W[:,3]*.75+W[:,4]; W[:,3]*=.25; W[:,4]=0; W/=W.sum(1)[:,None]
            if not pants and not dress:   # 윗옷 밑단은 가운데에서 갈라지지 않고 두 다리를 고루 따름
                g=np.clip((P[:,0]/11)*.5+.5,0,1); g=g*g*(3-2*g)
                for b in('thigh','shin'): l=W[:,[BONES.index(b+'L'),BONES.index(b+'R')]].sum(1); W[:,BONES.index(b+'L')]=l*g; W[:,BONES.index(b+'R')]=l*(1-g)
            if dress:   # 치마는 두 다리 사이가 이어지게
                g=np.clip((P[:,0]/9)*.5+.5,0,1); leg=W[:,[BONES.index(b+s) for b in('thigh','shin') for s in 'LR']].sum(1); [W.__setitem__((slice(None),BONES.index(b+s)),0) for b in('thigh','shin') for s in 'LR']; W[:,BONES.index('thighL')]=leg*.62*g; W[:,BONES.index('thighR')]=leg*.62*(1-g); W[:,0]+=leg*.38
            if pants:   # 바지통은 이어진 조각끼리 한쪽 다리만 따름
                cr=np.array(R['joints'][sex][BONES.index('thighL')])[1]-20; c2=cr-18; tl=T0[(P[T0][:,:,1]<c2).all(1)]
                for sd,os_,z in(('L','R',1),('R','L',-1)):
                    m=(P[:,1]<cr)&(P[:,1]>=c2)&(P[:,0]*z>0)
                    for b in('thigh','shin'): W[m,BONES.index(b+sd)]+=W[m,BONES.index(b+os_)]; W[m,BONES.index(b+os_)]=0
                qx=np.unique(np.round(P*500).astype(int),axis=0,return_inverse=True)[1].ravel(); g=sp.coo_matrix((np.ones(len(tl)*2),(np.r_[qx[tl[:,0]],qx[tl[:,1]]],np.r_[qx[tl[:,1]],qx[tl[:,2]]])),(qx.max()+1,)*2); _,lab=sp.csgraph.connected_components(g,directed=False); lv=lab[qx]
                for c,z in [(c,z) for c in np.unique(lv[np.unique(tl)]) for z in(1,-1)]:
                    m=(lv==c)&(P[:,1]<c2); mx=P[m,0].mean()
                    if abs(mx)<3: m&=P[:,0]*z>0
                    elif mx*z<0: continue
                    if not m.any(): continue
                    sd='L' if P[m,0].mean()>0 else 'R'; os_='R' if sd=='L' else 'L'
                    for b in('thigh','shin'): W[m,BONES.index(b+sd)]+=W[m,BONES.index(b+os_)]; W[m,BONES.index(b+os_)]=0
            W=soften(W,P,TT,14 if not dress else 30)
            # 옷이 덮는 살: 옷에서 가깝고 가장자리에서 1.5cm 넘게 들어온 자리
            d,i=cKDTree(P).query(X[:,:3]); dr=KR.query(X[:,:3])[0]; lim=6 if not dress else 14; N2=((P[i]-X[:,:3])*Bn).sum(1); hid=(d<lim)&(dr>2.2)&(KR.query(P)[0][i]>2.0)&((N2>-.3*d)|(d<1.2)); hid&=Wb[:,[3,4]].sum(1)<.6; hid&=Wb[:,hnd].sum(1)<.3; hid&=Wb[:,[BONES.index(b+s) for b in('foot','toe') for s in 'LR']].sum(1)<.4
            if not pants:   # 목둘레 안쪽 살은 남김
                m=(abs(P[:,0])<1.5)&(LB!='lining'); zf=P[m&(P[:,2]>4)]; zb=P[m&(P[:,2]<4)&(P[:,1]>P[:,1].max()-14)]; a=zf[zf[:,1].argmax()]; b_=zb[zb[:,1].argmax()]; print('목선',a.round(1),b_.round(1)); yl=np.interp(X[:,2],[b_[2],a[2]],[b_[1],a[1]]); hid&=~((X[:,1]>yl-4)&(abs(X[:,0])<(12.5 if sex=='m' else 11.5)))
            arr[name+'.h']=hid.astype('u1'); put(name,P,TT,W,CC,UV)
        fs=os.path.join(src,'shoe.json')
        if os.path.exists(fs):
            L=json.load(open(fs)); al=np.concatenate([np.array(x[1]).reshape(-1,3) for x in L]); so=np.concatenate([np.array(x[1]).reshape(-1,3) for x in L if x[0]=='sole']); best=min((np.ptp(so[:,0]*np.cos(q)-so[:,2]*np.sin(q)),q) for q in np.radians(np.arange(-40,41)))[1]   # 비스듬히 놓인 신발을 바로 놓음
            rot=lambda p:np.stack([p[:,0]*np.cos(best)-p[:,2]*np.sin(best),p[:,1],p[:,0]*np.sin(best)+p[:,2]*np.cos(best)],1); al=rot(al); lo,hi=al.min(0),al.max(0); print('신발 돌림',np.degrees(best),lo,hi)
            for s in 'LR':
                ft=V[np.unique(BF)]; w=W0[np.unique(BF)]; m=w[:,[BONES.index('foot'+s),BONES.index('toe'+s)]].sum(1)>.6; f=ft[m]; an=np.array(R['joints'][sex][BONES.index('foot'+s)]); tip=f[f[:,1]<3]; a=np.polyfit(tip[:,2],tip[:,0],1)[0]; L0=np.ptp(tip[:,2])*np.hypot(1,a)+1.3; k=L0/(hi[2]-lo[2]); hz=tip[:,2].min()-.55; cx=tip[:,0].mean(); cz=tip[:,2].mean()
                for grp,labs in(('up',None),('sole',('sole','out')),('lace',('lace',))):
                    P=[];TT=[];CC=[];o=0
                    for lab,p,ix,uv,col in L:
                        g='sole' if lab in('sole','out') else 'lace' if lab in('lace','thread','eyelet') else 'up'
                        if g!=grp or lab=='thread': continue
                        p=rot(np.array(p).reshape(-1,3)); t=(np.array(ix) if ix else np.arange(len(p))).reshape(-1,3); P.append(p);TT.append(t+o);CC.append(np.array(col) if col else np.ones(len(p)));o+=len(p)
                    P=np.concatenate(P);TT=np.concatenate(TT); mir=(s=='R'); p=(P-[(lo[0]+hi[0])/2,lo[1],(lo[2]+hi[2])/2])*k*[1.0,1.0,1]; 
                    if mir: p[:,0]*=-1; TT=TT[:,::-1]
                    p[:,1]-=.9*k; th=np.arctan(a); c_,s_=np.cos(th),np.sin(th); Q=np.stack([cx+p[:,0]*c_+p[:,2]*s_,p[:,1],cz-p[:,0]*s_+p[:,2]*c_],1); tz=R['joints'][sex][BONES.index('toe'+s)][2]; b=np.clip((Q[:,2]-tz+1.2)/2.4,0,1); W=np.zeros((len(Q),len(BONES))); W[:,BONES.index('toe'+s)]=b; W[:,BONES.index('foot'+s)]=1-b; put(f'{sex}_shoe{s}_{grp}',Q,TT,W,np.concatenate(CC))
    os.makedirs(dst,exist_ok=True); json.dump(R,open(dst+'/people.json','w')); 
    for k,a in arr.items(): a.tofile(f'{dst}/{k}')
if __name__=='__main__': main(*sys.argv[1:3])
