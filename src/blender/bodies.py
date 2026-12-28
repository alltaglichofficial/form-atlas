# 마네킹 몸 전부를 한 파일로: python bodies.py <나갈 파일>. 면 연결은 하나를 함께 쓰고 몸마다 점 위치만 적음(0.1mm)
import sys, os, json, gzip, struct, numpy as np
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'models')); import human as U
from multiprocessing import Pool
def one(i): b=U.Human(*i.split('_')); return b.V,b.got,b.joint,U.crotch(U.field(b.V,h=.005,band=.03)[0])
if __name__=='__main__':
    ids=[f'{s}_{z}_{b}' for s in 'mf' for b in(('reg','slim','full','fit') if s=='m' else ('reg','slim','full')) for z in U.SIZES[s]]
    with Pool(4) as p: R=p.map(one,ids)
    F=[f for f,e in U.F0]; assert all(len(f)==4 for f in F); F=np.array(F); used,inv=np.unique(F.ravel(),return_inverse=True); F=inv.reshape(-1,4); eye=sum(1 for f,e in U.F0 if e); WT=(U.WT[used]*255).astype(np.uint8); n=len(used)
    # 이웃한 점이 가까이 오게 다시 번호를 매김
    u,f=np.unique(F.ravel(),return_index=True); od=u[np.argsort(f)]; new=np.empty(n,int); new[od]=np.arange(n); F=new[F]; used=used[od]; WT=WT[od]
    Q=lambda V:np.round(np.stack([V[used,0],V[used,2],-V[used,1]],1)*10000).astype(np.int32); base={'m':Q(R[ids.index('m_L_reg')][0]),'f':Q(R[ids.index('f_M_reg')][0])}; d=lambda A:np.diff(A,axis=0,prepend=0).astype(np.int16).T.tobytes(); blob=np.diff(F.ravel(),prepend=0).astype('<i4').view(np.uint8).reshape(-1,4).T.tobytes()+WT.tobytes()+d(base['m'])+d(base['f'])
    for i,r in zip(ids,R): blob+=d(Q(r[0])-base[i[0]])
    # 여성 머리: 기준 몸의 것 하나만 담고 나머지는 두상에 맞춰 옮기는 행렬만
    B0=R[ids.index('f_M_reg')][0]; HV,HC=U.hair(B0); ez=B0[np.unique([i for f,e in U.F0 if e for i in f])][:,2].mean(); sk=U.BODYV[B0[U.BODYV,2]>ez-.05]; A=np.c_[B0[sk],np.ones(len(sk))]; mats={}
    for i,r in zip(ids,R):
        if i[0]=='f': X,*_=np.linalg.lstsq(A,r[0][sk],rcond=None); mats[i]=X.T; print(i,'두상 차이 mm',round(float(np.abs(A@X-r[0][sk]).max()*1000),2))
    Y=np.array([[1,0,0,0],[0,0,1,0],[0,-1,0,0],[0,0,0,1.]]); hm=lambda M:[round(float(x),5) for x in (Y@np.r_[M,[[0,0,0,1]]]@np.linalg.inv(Y))[:3].ravel()*np.tile([1,1,1,100],3)]
    blob+=d(np.round(np.stack([HV[:,0],HV[:,2],-HV[:,1]],1)*10000).astype(np.int32))+np.round(HC*255).astype(np.uint8).tobytes()
    J=dict(n=n,hair=dict(n=len(HV),grid=[U.HN,U.BUN]),quads=len(F),eye=eye,bodies=[dict(id=i,H=U.SIZES[i[0]][i[2:].split('_')[0]][0],girth=[round(float(x),1) for x in r[1]],joint=[round(float(x)*100,2) for x in r[2]],crotch=round(float(r[3])*100,1),**({'hair':hm(mats[i])} if i in mats else {})) for i,r in zip(ids,R)])
    h=json.dumps(J).encode(); z=gzip.compress(struct.pack('<I',len(h))+h+blob,9,mtime=0); open(sys.argv[1],'wb').write(z); print(len(ids),'몸',n,'점',len(F),'면',len(z)//1024,'KB'); [print(b) for b in J['bodies']]
