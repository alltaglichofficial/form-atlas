# 옷을 입힐 몸 모양과, 계산이 끝난 천을 사이트용 파일로 저장하는 함수
import math, json, gzip, struct, numpy as np
BODY=[(-.45,.13,.085),(-.20,.158,.102),(-.04,.172,.113),(.05,.172,.113),(.16,.163,.107),(.28,.155,.103),(.38,.158,.107),(.47,.167,.115),(.54,.172,.114),(.59,.170,.105),(.625,.164,.093),(.648,.150,.083),(.668,.128,.075),(.688,.098,.069),(.706,.072,.064),(.726,.060,.060),(.76,.054,.056),(.84,.053,.056),(.86,.03,.03)]
def fine(L,n=60):
    out=[]
    for i in range(n+1):
        t=i/n*(len(L)-1); k=min(len(L)-2,int(t)); u=t-k; P=[L[max(0,min(len(L)-1,k+j))] for j in(-1,0,1,2)]; out.append(tuple(.5*(2*P[1][c]+(P[2][c]-P[0][c])*u+(2*P[0][c]-5*P[1][c]+4*P[2][c]-P[3][c])*u*u+(3*P[1][c]-P[0][c]-3*P[2][c]+P[3][c])*u**3) for c in range(len(P[0]))))
    return out
AR=np.array([r for t,r in fine([(-.02,.050),(.05,.053),(.12,.049),(.21,.042),(.30,.037),(.38,.035),(.50,.027),(.60,.024),(.70,.021)],60)])
def table(BODY):
    """높이별 반너비·반두께·앞뒤 치우침 표"""
    B=np.array(fine(BODY,400)); zz=np.linspace(B[0,0],B[-1,0],500); o=np.argsort(B[:,0]); return zz,np.interp(zz,B[o,0],B[o,1]),np.interp(zz,B[o,0],B[o,2]),.012*np.sin((zz-.1)*6)
def save(OUT,me,o,D,FL,FACES,SIDE,G,log):
    """점마다 [입은 자리, 펼친 자리, 그늘], 면마다 앞뒤. 재단·립·박음질은 사이트의 garment3d.js가 함"""
    import bpy; S=bpy.context.scene
    def bake(): bpy.ops.object.bake(type='AO',target='VERTEX_COLORS'); A=np.empty(len(D)*4,np.float32); me.color_attributes['ao'].data.foreach_get('color',A); return A.reshape(-1,4)[:,0]
    me.color_attributes.new('ao','FLOAT_COLOR','POINT'); S.render.engine='CYCLES'; S.cycles.samples=64; w=bpy.data.worlds.new('w'); S.world=w; w.light_settings.distance=.10; m=bpy.data.materials.new('m'); m.use_nodes=True; me.materials.append(m); o.select_set(True); bpy.context.view_layer.objects.active=o; A=bake()
    if G.get('both'): me.flip_normals(); A2=bake(); me.flip_normals()
    idx=np.array(FACES); order=np.argsort(np.array(SIDE),kind='stable'); idx=idx[order]; nf=int(sum(1 for q in SIDE if q==0)); u,f=np.unique(idx.ravel(),return_index=True); perm=u[np.argsort(f)]; new=np.empty(len(D),int); new[perm]=np.arange(len(perm)); idx=new[idx].ravel(); P=np.array([v[:] for v in D])[perm]; P=np.stack([P[:,0],P[:,2],-P[:,1]],1); Q=np.array(FL)[perm]; A=A[perm]
    d=lambda x,k:np.diff(np.round(x).astype(np.int32),axis=0,prepend=0).astype(k); blob=b''.join([d(P*20000,np.int16).T.tobytes(),d(Q*20000,np.int16).T.tobytes(),d(A*255,np.int8).tobytes(),*([d(A2[perm]*255,np.int8).tobytes()] if G.get('both') else []),np.diff(idx,prepend=0).astype('<i4').view(np.uint8).reshape(-1,4).T.tobytes()])
    head=json.dumps(dict(n=len(P),m=len(idx),front=nf*3,meta=G['meta'],fabric=G['fabric'],**({'both':1} if G.get('both') else {}))).encode(); z=gzip.compress(struct.pack('<I',len(head))+head+blob,9,mtime=0); open(OUT,'wb').write(z); log('저장',len(P),'점',len(z)//1024,'KB')
