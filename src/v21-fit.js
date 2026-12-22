// ───────── v21: 불러온 3D 파일에 무늬 맞추기 ─────────
// 파일마다 크기·UV·파트 구성이 달라 무늬가 찌그러지거나 파트마다 크기가 달라지므로,
// 화면에 놓인 크기를 기준으로 UV를 다시 만든다. 원본 형상은 그대로 두고 새 형상을 돌려준다.
;(()=>{
const TILE=1.6                                   // 무늬 한 칸의 크기 (모형의 가장 긴 변이 1.84)
const scans=new WeakMap()
const imported=g=>g.type==='BufferGeometry'      // 기본 모형은 모두 고유한 형상 이름이 있음
function weld(P,n){let R=0;for(let i=0;i<P.length;i++)R=Math.max(R,Math.abs(P[i]));const q=2e5/(R||1);let size=1;while(size<n*2)size<<=1
 const tab=new Int32Array(size).fill(-1),rep=new Int32Array(n),key=new Int32Array(n*3);for(let i=0;i<n*3;i++)key[i]=Math.round(P[i]*q)
 for(let i=0;i<n;i++){const a=key[i*3],b=key[i*3+1],c=key[i*3+2];let h=(Math.imul(a,73856093)^Math.imul(b,19349663)^Math.imul(c,83492791))>>>0;h=(h^h>>>15)&size-1
  for(;;){const j=tab[h];if(j<0){tab[h]=i;rep[i]=i;break}if(key[j*3]===a&&key[j*3+1]===b&&key[j*3+2]===c){rep[i]=j;break}h=h+1&size-1}}
 return rep}
// 화면 기준 좌표·면 방향·넓이·막힌 형상인지 여부 (모형마다 한 번만)
function scan(m,g){
 let s=scans.get(g);if(s)return s
 let root=m;while(root.parent?.parent)root=root.parent
 root.updateMatrixWorld(true);const mat=root.matrixWorld.clone().invert().multiply(m.matrixWorld),now=m.geometry,v=m.position.clone(),at=g.attributes.position,n=at.count,W=new Float32Array(n*3),L=new Float32Array(n*3)
 m.geometry=g;for(let i=0;i<n;i++){L[i*3]=at.getX(i);L[i*3+1]=at.getY(i);L[i*3+2]=at.getZ(i);m.getVertexPosition(i,v);v.applyMatrix4(mat);W[i*3]=v.x;W[i*3+1]=v.y;W[i*3+2]=v.z}m.geometry=now
 const ix=g.index,c=Math.floor((ix?ix.count:n)/3),T=new Uint32Array(c*3);for(let i=0;i<c*3;i++)T[i]=ix?ix.getX(i):i
 const N=new Float32Array(c*3),NL=new Float32Array(c*3),A=new Float32Array(c),mirror=mat.determinant()<0?-1:1;let area=0,local=0,vol=0
 for(let t=0;t<c;t++){const a=T[t*3]*3,b=T[t*3+1]*3,d=T[t*3+2]*3
  const cr=X=>{const x=X[b]-X[a],y=X[b+1]-X[a+1],z=X[b+2]-X[a+2],u=X[d]-X[a],w=X[d+1]-X[a+1],q=X[d+2]-X[a+2];return [y*q-z*w,z*u-x*q,x*w-y*u]}
  const p=cr(W),l=Math.hypot(...p),r=cr(L);A[t]=l/2;area+=l/2;local+=Math.hypot(...r)/2;vol+=(L[a]*r[0]+L[a+1]*r[1]+L[a+2]*r[2])/6
  const lr=Math.hypot(...r);for(let k=0;k<3;k++){N[t*3+k]=l?p[k]/l*mirror:0;NL[t*3+k]=lr?r[k]/lr:0}}
 const rep=weld(W,n);let open=0,edges=1
 // 이웃한 면이 없는 변이 거의 없고 바깥을 향하면 막힌 형상
 if(c<=400000){const E=new Map();for(let t=0;t<c;t++){if(!A[t])continue;for(let k=0;k<3;k++){const a=rep[T[t*3+k]],b=rep[T[t*3+(k+1)%3]],lo=Math.min(a,b),q=lo*16777216+Math.max(a,b);E.set(q,(E.get(q)||0)+(a===lo?1:-1))}}
  edges=E.size||1;for(const x of E.values())if(x)open++}else open=1
 s={W,T,N,NL,A,n,c,area,rep,scale:Math.sqrt(area/(local||1))||1,closed:open/edges<.002&&vol>0};scans.set(g,s);return s}
// 모형 전체의 크기와 둥근 정도
function survey(list){
 const lo=[1/0,1/0,1/0],hi=[-1/0,-1/0,-1/0];let area=0,side=0,cx=0,cz=0
 const each=f=>{for(const s of list)for(let t=0;t<s.c;t++){const a=s.T[t*3]*3,b=s.T[t*3+1]*3,d=s.T[t*3+2]*3;f(s,t,(s.W[a]+s.W[b]+s.W[d])/3,(s.W[a+2]+s.W[b+2]+s.W[d+2])/3)}}
 for(const s of list){area+=s.area;for(let i=0;i<s.n*3;i++){const k=i%3;if(s.W[i]<lo[k])lo[k]=s.W[i];if(s.W[i]>hi[k])hi[k]=s.W[i]}}
 each((s,t,x,z)=>{if(Math.abs(s.N[t*3+1])<.6){side+=s.A[t];cx+=x*s.A[t];cz+=z*s.A[t]}});cx/=side||1;cz/=side||1
 let fit=0,rad=0;each((s,t,x,z)=>{const nx=s.N[t*3],nz=s.N[t*3+2];if(Math.abs(s.N[t*3+1])<.6){rad+=Math.hypot(x-cx,z-cz)*s.A[t];const l=Math.hypot(nx,nz)||1
  // 면의 세 꼭짓점 모두에서 중심을 등지는지 확인 (상자는 모서리에서 어긋남)
  for(let k=0;k<3;k++){const i=s.T[t*3+k]*3,X=s.W[i]-cx,Z=s.W[i+2]-cz;if(Math.abs(nx*X+nz*Z)/l/(Math.hypot(X,Z)||1e-9)>.9)fit+=s.A[t]/3}}})
 return {lo,hi,area,cx,cz,rad:rad/(side||1),round:side>area*.35&&fit>side*.86}}
// 파일에 든 UV가 무늬를 반복하기에 알맞은지: 늘어남·크기·위아래 방향·이음새
function rate(s,g){
 const uv=g.attributes.uv;if(!uv||g._noUV)return null
 const {T,W,A,N,c,rep}=s,lu=new Float32Array(c),lv=new Float32Array(c);let up=0,side=0;const pick=[]
 for(let t=0;t<c;t++){const i=T[t*3],j=T[t*3+1],k=T[t*3+2],a=uv.getX(j)-uv.getX(i),b=uv.getY(j)-uv.getY(i),d=uv.getX(k)-uv.getX(i),e=uv.getY(k)-uv.getY(i),f=a*e-d*b;if(!A[t]||Math.abs(f)<1e-12)continue
  const U=[],V=[];for(let q=0;q<3;q++){const x=W[j*3+q]-W[i*3+q],y=W[k*3+q]-W[i*3+q];U.push((x*e-y*b)/f);V.push((y*a-x*d)/f)}
  lu[t]=Math.hypot(...U);lv[t]=Math.hypot(...V);pick.push(t);if(Math.abs(N[t*3+1])<.6){side+=A[t];up+=A[t]*V[1]/(lv[t]||1)}}
 if(!pick.length)return null
 const mid=l=>{const o=pick.slice().sort((a,b)=>l[a]-l[b]);let w=0;for(const t of o)w+=A[t];let q=0;for(const t of o){q+=A[t];if(q>=w/2)return l[t]}return 1},mu=mid(lu),mv=mid(lv)
 let ok=0;for(const t of pick){const x=lu[t]/mu,y=lv[t]/mv;if(x>.45&&x<2.2&&y>.45&&y<2.2&&x/y>.5&&x/y<2)ok+=A[t]}
 let cut=0;const E=new Map()
 for(let t=0;t<c;t++)if(A[t])for(let k=0;k<3;k++){const i=T[t*3+k],j=T[t*3+(k+1)%3],a=rep[i],b=rep[j],q=Math.min(a,b)*16777216+Math.max(a,b),o=E.get(q);if(!o){E.set(q,[t,a<b?i:j,a<b?j:i]);continue}
  const [r,x,y]=a<b?[o[0],o[1],o[2]]:[o[0],o[2],o[1]],far=(p,w)=>Math.abs(uv.getX(p)-uv.getX(w))+Math.abs(uv.getY(p)-uv.getY(w))>1e-3
  if(N[r*3]*N[t*3]+N[r*3+1]*N[t*3+1]+N[r*3+2]*N[t*3+2]>.85&&(far(x,i)||far(y,j)))cut+=Math.hypot(W[i*3]-W[j*3],W[i*3+1]-W[j*3+1],W[i*3+2]-W[j*3+2])}
 return {good:ok>s.area*.85&&(side<s.area*.05||Math.abs(up)>side*.85)&&cut<1.6*Math.sqrt(s.area),mu,mv,up:up<0?-1:1}}
// 울퉁불퉁한 면에서 투영 방향이 자주 바뀌지 않게 이웃과 섞은 면 방향
function calm(s){if(s.calm)return s.calm;const {T,N,A,rep,c,n}=s;let F=N
 for(let r=0;r<2;r++){const V=new Float32Array(n*3),O=new Float32Array(c*3);for(let t=0;t<c;t++)for(let k=0;k<3;k++){const v=rep[T[t*3+k]]*3;for(let q=0;q<3;q++)V[v+q]+=F[t*3+q]*A[t]}
  for(let i=0;i<n;i++){const l=Math.hypot(V[i*3],V[i*3+1],V[i*3+2])||1;for(let q=0;q<3;q++)V[i*3+q]/=l}
  for(let t=0;t<c;t++){let x=0;for(let q=0;q<3;q++){let v=N[t*3+q]*1.2;for(let k=0;k<3;k++)v+=V[rep[T[t*3+k]]*3+q]/3;O[t*3+q]=v;x+=v*v}x=Math.sqrt(x)||1;for(let q=0;q<3;q++)O[t*3+q]/=x}F=O}
 return s.calm=F}
// STL처럼 면마다 각진 파일: 40도보다 완만하게 이어진 면끼리만 부드럽게 (모서리는 유지)
function smooth(s,g){
 if(g.index)return null;const a=g.attributes.normal,{T,NL,A,rep,c,n}=s
 for(let t=0;t<c;t+=Math.max(1,c>>9))for(let k=0;k<3;k++)if(Math.abs(a.getComponent(t*3,k)-a.getComponent(t*3+1,k))+Math.abs(a.getComponent(t*3,k)-a.getComponent(t*3+2,k))>1e-3)return null
 const at=new Uint32Array(n+1),out=new Float32Array(n*3);for(let i=0;i<c*3;i++)at[rep[i]+1]++;for(let i=0;i<n;i++)at[i+1]+=at[i]
 const fill=at.slice(),l=new Uint32Array(c*3);for(let i=0;i<c*3;i++)l[fill[rep[i]]++]=i/3|0
 for(let i=0;i<c*3;i++){const t=(i/3|0)*3,x=NL[t],y=NL[t+1],z=NL[t+2],r=rep[i];let u=x*1e-9,v=y*1e-9,w=z*1e-9;for(let j=at[r],e=Math.min(at[r+1],at[r]+64);j<e;j++){const q=l[j]*3;if(NL[q]*x+NL[q+1]*y+NL[q+2]*z>.766){const f=A[l[j]];u+=NL[q]*f;v+=NL[q+1]*f;w+=NL[q+2]*f}}
  const h=Math.hypot(u,v,w)||1;out[i*3]=u/h;out[i*3+1]=v/h;out[i*3+2]=w/h}
 return out}
const near=x=>x>=1?Math.round(x):1/Math.round(1/x)
// js: 소재를 입힌 파트 번호(한 모형에 소재가 여럿일 때). 나머지 면은 원래 UV를 유지
function geo(m,g,js,mode,all,K){
 const s=scan(m,g);if(mode==='uv')return g
 const q=mode==='auto'?s.rate===undefined?s.rate=rate(s,g):s.rate:null,kind=mode==='auto'?q?.good?'own':all.round?'tube':'box':mode
 const {T,W,c,n}=s,F=kind==='own'?null:calm(s),src=g.attributes.uv,tag=new Uint8Array(c)
 if(g.groups.length&&js){tag.fill(9);for(const o of g.groups)if(js.has(o.materialIndex||0))for(let t=Math.floor(o.start/3);t<Math.min(c,(o.start+o.count)/3);t++)tag[t]=0}
 const from=[],code=[],U=[],I=new Uint32Array(c*3),seen=new Map(),hx=(all.hi[0]-all.lo[0])/2,hz=(all.hi[2]-all.lo[2])/2,mx=(all.hi[0]+all.lo[0])/2,mz=(all.hi[2]+all.lo[2])/2,top=all.hi[1]-all.lo[1],around=Math.max(1,Math.round(2*Math.PI*all.rad/TILE))
 const ku=q?near(q.mu/TILE):1,kv=q?near(q.mv/TILE)*q.up:1
 const turn=i=>Math.atan2(W[i*3]-all.cx,W[i*3+2]-all.cz)/2/Math.PI
 for(let t=0;t<c;t++){let k=tag[t],base=0
  if(!k){if(kind==='own')k=8
   else{const x=F[t*3],y=F[t*3+1],z=F[t*3+2],ax=Math.abs(x),ay=Math.abs(y),az=Math.abs(z)
    if(kind==='tube'&&ay<.8){k=10;base=turn(T[t*3])}
    else k=ay>ax*1.05&&ay>az*1.05?(y>0?3:4):ax>az?(x>0?1:2):(z>0?5:6)}}
  for(let e=0;e<3;e++){const i=T[t*3+e],x=W[i*3]-mx,y=W[i*3+1]-all.lo[1],z=W[i*3+2]-mz;let u,v,h=k
   if(k===9){u=src.getX(i);v=src.getY(i)}
   else if(k===8){u=src.getX(i)*ku;v=src.getY(i)*kv}
   else if(k===10){let a=turn(i);if(a-base>.5){a-=1;h=11}else if(a-base<-.5){a+=1;h=12}u=a*around;v=y/TILE}
   // 옆면은 모서리에서 무늬가 이어지도록 둘레를 따라 펼침
   else{[u,v]=k===5?[x,y]:k===1?[hx+hz-z,y]:k===6?[2*hx+2*hz-x,y]:k===2?[3*hx+3*hz+z,y]:k===3?[x,top+hz-z]:[x,z-hz];u/=TILE;v/=TILE}
   const id=i*16+h;let o=seen.get(id);if(o===undefined){o=from.length;seen.set(id,o);from.push(i);U.push(u,v)}I[t*3+e]=o}}
 const Base=Object.getPrototypeOf(K.F32),out=new K.Geo(),N=from.length
 const copy=a=>{const z=a.itemSize,joint=a===g.attributes.skinIndex,d=joint?new Uint16Array(N*z):new Float32Array(N*z);for(let i=0;i<N;i++)for(let k=0;k<z;k++)d[i*z+k]=a.getComponent(from[i],k);return new Base(d,z)}
 for(const k in g.attributes)if(k!=='tangent'&&k!=='uv')out.setAttribute(k,copy(g.attributes[k]))
 for(const k in g.morphAttributes)out.morphAttributes[k]=g.morphAttributes[k].map(copy);out.morphTargetsRelative=g.morphTargetsRelative
 const soft=smooth(s,g);if(soft){const d=out.attributes.normal;for(let i=0;i<N;i++)d.setXYZ(i,soft[from[i]*3],soft[from[i]*3+1],soft[from[i]*3+2])}
 out.setAttribute('uv',new K.F32(U,2));out.setIndex(new Base(I,1));for(const o of g.groups)out.addGroup(o.start,Math.min(o.count,c*3-o.start),o.materialIndex);out._kind=kind;return out}
// 안쪽 반대 면까지의 거리로 얇은 곳의 깊이를 줄임 (1=그대로)
function thin(P,D,rep,I,n,cap){
 let lo=[1/0,1/0,1/0],hi=[-1/0,-1/0,-1/0];for(let i=0;i<n*3;i++){const k=i%3;if(P[i]<lo[k])lo[k]=P[i];if(P[i]>hi[k])hi[k]=P[i]}
 let c=cap*.6,d;for(;;){d=lo.map((v,k)=>Math.floor((hi[k]-v)/c)+1);if(d[0]*d[1]*d[2]<6e5)break;c*=1.25}
 const G=new Float32Array(d[0]*d[1]*d[2]*24),F=new Float32Array(n).fill(1)
 const face=i=>{const x=Math.abs(D[i]),y=Math.abs(D[i+1]),z=Math.abs(D[i+2]),k=x>y&&x>z?0:y>z?1:2;return k*2+(D[i+k]<0?1:0)}
 const cell=(x,y,z,f)=>{const a=Math.floor((x-lo[0])/c),b=Math.floor((y-lo[1])/c),e=Math.floor((z-lo[2])/c);return a<0||b<0||e<0||a>=d[0]||b>=d[1]||e>=d[2]?-1:((a*d[1]+b)*d[2]+e)*24+f*4}
 for(let i=0;i<n;i++)if(rep[i]===i){const j=i*3,k=cell(P[j],P[j+1],P[j+2],face(j));G[k]+=P[j];G[k+1]+=P[j+1];G[k+2]+=P[j+2];G[k+3]++}
 let any=false;for(let i=0;i<n;i++)if(rep[i]===i){const j=i*3,f=face(j)^1;let best=1/0
  for(let s=0;s<=6;s++){const r=s*c*.7,k=cell(P[j]-D[j]*r,P[j+1]-D[j+1]*r,P[j+2]-D[j+2]*r,f);if(k<0||!G[k+3])continue;const w=G[k+3],t=(P[j]-G[k]/w)*D[j]+(P[j+1]-G[k+1]/w)*D[j+1]+(P[j+2]-G[k+2]/w)*D[j+2];if(t>cap*.002&&t<best)best=t}
  const v=Math.min(1,.42*best/cap);if(v<1){F[i]=v;any=true}}
 if(!any)return null
 let S=F;for(let r=0;r<3;r++){const A=new Float32Array(n),B=new Float32Array(n);for(let t=0;t<I.length;t+=3){const a=rep[I[t]],b=rep[I[t+1]],e=rep[I[t+2]],v=S[a]+S[b]+S[e];A[a]+=v;A[b]+=v;A[e]+=v;B[a]+=3;B[b]+=3;B[e]+=3}
  const O=new Float32Array(n);for(let i=0;i<n;i++)O[i]=B[i]?Math.min(A[i]/B[i],F[i]*1.2,1):1;S=O}
 return S}
// 모형 전체가 화면에 들어오도록 카메라를 물릴 배율 (반지름 1 구체가 1)
let far=1
function view(parts){far=1;try{const l=[...new Set(parts.map(p=>p.m))].map(m=>scan(m,m.geometry)),a=survey(l),c=a.lo.map((v,k)=>(v+a.hi[k])/2);let r=0;for(const s of l)for(let i=0;i<s.n;i++)r=Math.max(r,Math.hypot(s.W[i*3]-c[0],s.W[i*3+1]-c[1],s.W[i*3+2]-c[2]));far=Math.max(1,r*.95)}catch(e){console.warn(e)}}
window.__fit={view,get far(){return far},imported,scan,survey,geo,thin,weld,mode:'auto'}
})();
