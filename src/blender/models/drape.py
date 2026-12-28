# 옷 입히기 계산: 천을 점과 줄로 보고(XPBD) 몸 모양 함수 바깥으로 밀어내며 떨어뜨림. 몸 안팎을 늘 알기 때문에 천이 뚫리지 않음
import numpy as np, math
from numba import njit
@njit(cache=True)
def body(px,py,pz,s,Z,A,B,C,J,G,narrow):
    """몸까지 거리와 방향. s: 0 납작함 → 1 다 부풂. J: 팔 관절·방향, G: 팔 굵기 표"""
    n=len(Z); z=min(max(pz,Z[0]),Z[n-1]); k=int((z-Z[0])/(Z[1]-Z[0])); k=min(max(k,0),n-2); t=(z-Z[k])/(Z[k+1]-Z[k]); a=A[k]+(A[k+1]-A[k])*t; b=(B[k]+(B[k+1]-B[k])*t)*s; c=(C[k]+(C[k+1]-C[k])*t)*s; da=(A[k+1]-A[k])/(Z[1]-Z[0]); a*=narrow+(1-narrow)*s; b=max(b,1e-3); y=py-c; px=px-.006*math.sin((pz-.05)*5)*s; u=abs(px)/a; v=abs(y)/b; pw=2.35; h=u**pw+v**pw+1e-12; f=h**(1/pw); q=h**(1/pw-1); gx=q*u**(pw-1)/a*(1 if px>0 else -1); gy=q*v**(pw-1)/b*(1 if y>0 else -1); gz=-q*u**pw/a*da; gl=math.sqrt(gx*gx+gy*gy+gz*gz)+1e-9; d=(f-1)/gl if f>.3 else -.05; gx/=gl; gy/=gl; gz/=gl
    if pz>Z[n-1]: d=max(d,pz-Z[n-1])
    if pz<Z[0]: d=max(d,Z[0]-pz)
    sg=1. if px>0 else -1.; qx=abs(px)-J[0]; qz=pz-J[1]+(.05*max(qx,0.) if px<0 else 0.)*s; l=qx*J[2]+qz*J[3]; m=len(G)-1; g=min(max(l,-.02),J[4]); w=(g+.02)/(J[4]+.02)*m; i=min(int(w),m-1); r=(G[i]+(G[i+1]-G[i])*(w-i))*(.45+.55*s); ex=qx-J[2]*g; ez=qz-J[3]*g; ey=(py-J[5]*max(0.,g-.22)*s-.004*s)/max(.12,s); L=math.sqrt(ex*ex+ey*ey+ez*ez)+1e-9; d2=L-r; kk=.035; hh=max(kk-abs(d-d2),0.)/kk; mix=.5+.5*(d2-d)/kk; mix=min(max(mix,0.),1.); D=min(d,d2)-hh*hh*kk*.25
    nx=gx*mix+ex/L*sg*(1-mix); ny=gy*mix+ey/L*(1-mix); nz=gz*mix+ez/L*(1-mix); nl=math.sqrt(nx*nx+ny*ny+nz*nz)+1e-9; return D,nx/nl,ny/nl,nz/nl
@njit(cache=True)
def look(F,o,h,up,x,y,z):
    """마네킹 거리 칸에서 거리와 방향을 읽음"""
    a=(x-o[0])/h; b=(y-o[1])/h; c=(z+up-o[2])/h; a=min(max(a,0.),F.shape[0]-1.001); b=min(max(b,0.),F.shape[1]-1.001); c=min(max(c,0.),F.shape[2]-1.001); i=int(a); j=int(b); k=int(c); a-=i; b-=j; c-=k
    p00=F[i,j,k]*(1-c)+F[i,j,k+1]*c; p01=F[i,j+1,k]*(1-c)+F[i,j+1,k+1]*c; p10=F[i+1,j,k]*(1-c)+F[i+1,j,k+1]*c; p11=F[i+1,j+1,k]*(1-c)+F[i+1,j+1,k+1]*c
    q0=p00*(1-b)+p01*b; q1=p10*(1-b)+p11*b; gx=q1-q0; gy=(p01-p00)*(1-a)+(p11-p10)*a; r0=(F[i,j,k+1]-F[i,j,k])*(1-b)+(F[i,j+1,k+1]-F[i,j+1,k])*b; r1=(F[i+1,j,k+1]-F[i+1,j,k])*(1-b)+(F[i+1,j+1,k+1]-F[i+1,j+1,k])*b; gz=r0*(1-a)+r1*a; L=math.sqrt(gx*gx+gy*gy+gz*gz)+1e-9; return q0*(1-a)+q1*a,gx/L,gy/L,gz/L
@njit(cache=True)
def run(X,E,R,al,W,steps,dt,grow,Z,A,B,C,J0,J1,G,narrow,mu,thick,grav,drag,self_r,rest,NB,push,fix,gy,FD,fo,fh,up,m0,m1,skin):
    # m0~m1 걸음 사이에 단순한 몸이 마네킹 모양으로 바뀜. skin: 마네킹 살갗에서 띄울 거리
    n=len(X); V=np.zeros_like(X); P=X.copy(); cell=self_r; HS=1<<17; head=np.empty(HS,np.int64); nxt=np.empty(n,np.int64); J=J0.copy()
    for st in range(steps):
        s=min(1.,(st+1)/grow); s=s*s*(3-2*s); mm=min(1.,max(0.,(st-m0)/(m1-m0))); mm=mm*mm*(3-2*mm)
        for q in range(6): J[q]=J0[q]+(J1[q]-J0[q])*s
        l=math.sqrt(J[2]**2+J[3]**2); J[2]/=l; J[3]/=l; gg=grav*min(1.,max(0.,(st-.5*grow)/(.6*grow))); dmp=drag if st>grow*1.2 else drag*6; dmp=dmp if st<steps*.85 else drag*8; kf=max(0.,1-dmp*dt)
        for i in range(n):
            V[i,2]-=gg*dt; V[i,1]+=gy*dt*max(0.,1-st/(steps*.5))
            for c in range(3): V[i,c]*=kf; P[i,c]=X[i,c]; X[i,c]+=V[i,c]*dt
        for e in range(len(E)):
            a,b=E[e,0],E[e,1]; dx=X[a,0]-X[b,0]; dy=X[a,1]-X[b,1]; dz=X[a,2]-X[b,2]; L=math.sqrt(dx*dx+dy*dy+dz*dz)+1e-12; c=L-R[e]; at=al[e]
            if at<0:  # 휨: 접힐 때만 버팀
                if c>0: continue
                at=-at
            lam=-c/(2+at/(dt*dt))/L; X[a,0]+=dx*lam; X[a,1]+=dy*lam; X[a,2]+=dz*lam; X[b,0]-=dx*lam; X[b,1]-=dy*lam; X[b,2]-=dz*lam
        if st%4==0 and st>grow*.4:
            head[:]=-1
            for i in range(n):
                h=(int(math.floor(X[i,0]/cell))*73856093^int(math.floor(X[i,1]/cell))*19349663^int(math.floor(X[i,2]/cell))*83492791)&(HS-1); nxt[i]=head[h]; head[h]=i
            for i in range(n):
                cx=int(math.floor(X[i,0]/cell)); cy=int(math.floor(X[i,1]/cell)); cz=int(math.floor(X[i,2]/cell))
                for ax in range(-1,2):
                    for ay in range(-1,2):
                        for az in range(-1,2):
                            j=head[((cx+ax)*73856093^(cy+ay)*19349663^(cz+az)*83492791)&(HS-1)]
                            while j>=0:
                                if j>i:
                                    dx=X[i,0]-X[j,0]; dy=X[i,1]-X[j,1]; dz=X[i,2]-X[j,2]; L2=dx*dx+dy*dy+dz*dz
                                    if 1e-14<L2<self_r*self_r:
                                        rx=rest[i,0]-rest[j,0]; ry=rest[i,1]-rest[j,1]; side=NB[i]*NB[j]<0
                                        if side or rx*rx+ry*ry>4*self_r*self_r:
                                            L=math.sqrt(L2); c=(self_r-L)*.5/L*.7
                                            for (o,sg) in ((i,1),(j,-1)):
                                                X[o,0]+=dx*c*sg; X[o,1]+=dy*c*sg; X[o,2]+=dz*c*sg; P[o,0]+=dx*c*sg*.9; P[o,1]+=dy*c*sg*.9; P[o,2]+=dz*c*sg*.9
                                j=nxt[j]
        if grow<st:  # 손목·밑단을 밀어 올리고 그 자리에 붙잡음
            u0=min(1.,(st-grow)/(steps*.45)); u1=min(1.,(st+1-grow)/(steps*.45)); du=u1*u1*(3-2*u1)-u0*u0*(3-2*u0)
            for i in range(n):
                if push[i,3]>0:
                    lx=math.sqrt(push[i,0]**2+push[i,1]**2+push[i,2]**2)
                    if lx<1e-6: continue
                    ux,uy,uz=push[i,0]/lx,push[i,1]/lx,push[i,2]/lx; mv=(X[i,0]-P[i,0])*ux+(X[i,1]-P[i,1])*uy+(X[i,2]-P[i,2])*uz; c=(lx*du-mv)*.9; X[i,0]+=ux*c; X[i,1]+=uy*c; X[i,2]+=uz*c
        for i in range(n):
            d,nx,ny,nz=body(X[i,0],X[i,1],X[i,2],s,Z,A,B,C,J,G,narrow) if mm<1 else (0.,0.,0.,0.)
            if mm>0:
                d2,ax,ay,az=look(FD,fo,fh,up,X[i,0],X[i,1],X[i,2]); d2-=skin; d=d*(1-mm)+d2*mm; nx=nx*(1-mm)+ax*mm; ny=ny*(1-mm)+ay*mm; nz=nz*(1-mm)+az*mm; q=math.sqrt(nx*nx+ny*ny+nz*nz)+1e-9; nx/=q; ny/=q; nz/=q
            pen=thick-d
            if pen>0:
                pen=min(pen,.006); X[i,0]+=nx*pen; X[i,1]+=ny*pen; X[i,2]+=nz*pen; dx=X[i,0]-P[i,0]; dy=X[i,1]-P[i,1]; dz=X[i,2]-P[i,2]; dn=dx*nx+dy*ny+dz*nz; dx-=dn*nx; dy-=dn*ny; dz-=dn*nz; T=math.sqrt(dx*dx+dy*dy+dz*dz)+1e-12; f=min(1.,mu*pen/T); X[i,0]-=dx*f; X[i,1]-=dy*f; X[i,2]-=dz*f
        for i in range(len(fix)):  # 다른 옷감에 꿰맨 자리
            for c in range(3): X[i,c]=fix[i,c]; P[i,c]=fix[i,c]
        for i in range(n):
            for c in range(3): V[i,c]=(X[i,c]-P[i,c])/dt
            q=math.sqrt(V[i,0]**2+V[i,1]**2+V[i,2]**2)
            if q>2.5:
                for c in range(3): V[i,c]*=2.5/q
    return X,V
def edges(F):
    """늘어남 줄과 휨 줄(마주 보는 점)"""
    opp={}; 
    for f in F:
        for a,b,c in((f[0],f[1],f[2]),(f[1],f[2],f[0]),(f[2],f[0],f[1])): opp.setdefault((min(a,b),max(a,b)),[]).append(c)
    E=np.array(list(opp),np.int64); Bn=np.array([v for v in opp.values() if len(v)==2 and v[0]!=v[1]],np.int64); return E,Bn
