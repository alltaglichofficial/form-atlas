// ───────── v20: 실제 돌출 · 소재 무늬만큼 모형의 형상을 바꿈 ─────────
// 노멀 맵을 적분해 높이를 되살린 뒤, 촘촘하게 나눈 모형의 꼭짓점을 움직인다.
// 셰이더가 아니라 형상 자체를 바꾸므로 윤곽·그림자·GLB 저장에 그대로 반영된다.
;(()=>{
const N=512,GAIN=3,LIMIT=.09                      // 높이 맵 크기 · 자연 높이 배율 · 모형 크기 대비 최대 깊이
const small=matchMedia('(pointer:coarse)').matches
const SEG=small?512:896,BUDGET=small?200000:500000 // 구 가로 분할 · 그 밖의 모형 삼각형 수
const heights=new Map(),store=new Map()
const COS=new Float64Array(N/2),SIN=new Float64Array(N/2);for(let i=0;i<N/2;i++){COS[i]=Math.cos(2*Math.PI*i/N);SIN[i]=Math.sin(2*Math.PI*i/N)}
function fft(re,im,o,st,inv){
 for(let i=1,j=0;i<N;i++){let b=N>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){const a=o+i*st,c=o+j*st;let t=re[a];re[a]=re[c];re[c]=t;t=im[a];im[a]=im[c];im[c]=t}}
 for(let len=2;len<=N;len<<=1){const h=len>>1,k=N/len;for(let i=0;i<N;i+=len)for(let j=0;j<h;j++){
  const c=COS[j*k],s=inv?SIN[j*k]:-SIN[j*k],a=o+(i+j)*st,b=a+h*st,x=re[b]*c-im[b]*s,y=re[b]*s+im[b]*c;re[b]=re[a]-x;im[b]=im[a]-y;re[a]+=x;im[a]+=y}}
}
function fft2(re,im,inv){for(let j=0;j<N;j++)fft(re,im,j*N,1,inv);for(let i=0;i<N;i++)fft(re,im,i,N,inv)}
// 노멀 이미지 → {amp: 타일 한 칸 대비 높낮이, mips: 0~1 높이}
function heightOf(img){
 const c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';g.drawImage(img,0,0,N,N)
 const d=g.getImageData(0,0,N,N).data,A=()=>new Float64Array(N*N),xr=A(),xi=A(),yr=A(),yi=A()
 for(let i=0;i<N*N;i++){const z=Math.max(12,d[i*4+2]-128);xr[i]=(128-d[i*4])/z;yr[i]=(d[i*4+1]-128)/z}
 fft2(xr,xi);fft2(yr,yi)
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,u=i<N/2?i:i-N,v=j<N/2?j:j-N,f=u*u+v*v
  if(!f){xr[k]=xi[k]=0;continue}
  // 타일 전체에 걸친 완만한 기울기는 압축 잡음이라 줄임
  const w=f/(f+.5)/(2*Math.PI*f),a=(u*xr[k]+v*yr[k])*w,b=(u*xi[k]+v*yi[k])*w;xr[k]=b;xi[k]=-a}
 fft2(xr,xi,true)
 const pick=[];for(let i=0;i<N*N;i+=13)pick.push(xr[i]);pick.sort((a,b)=>a-b)
 const lo=pick[Math.floor(pick.length*.01)],hi=pick[Math.floor(pick.length*.99)],span=hi-lo,m0=new Float32Array(N*N)
 // 역변환은 N²로 나누고, 기울기를 타일 단위(0~1) 좌표에서 적분했으므로 그대로 타일 대비 높이
 for(let i=0;i<N*N;i++)m0[i]=span>0?Math.min(1,Math.max(0,(xr[i]-lo)/span)):1
 const mips=[m0];for(let n=N;n>8;n>>=1){const p=mips.at(-1),h=n>>1,q=new Float32Array(h*h);for(let j=0;j<h;j++)for(let i=0;i<h;i++){const a=2*j*n+2*i;q[j*h+i]=(p[a]+p[a+1]+p[a+n]+p[a+n+1])/4}mips.push(q)}
 return {amp:span/(N*N),mips}
}
function remember(id,img){let h=heights.get(id);if(!h){h=heightOf(img);heights.set(id,h);if(heights.size>16)heights.delete(heights.keys().next().value)}return h}

// ── 모형을 촘촘하게 ──
function refine(g,target,K){
 const at=g.attributes,ix=g.index,n0=at.position.count,src=g._fluidBase,P=[],M=[],U=[],T=[],G=[]
 for(let i=0;i<n0;i++){if(src)P.push(src[i*3],src[i*3+1],src[i*3+2]);else P.push(at.position.getX(i),at.position.getY(i),at.position.getZ(i))
  M.push(at.normal.getX(i),at.normal.getY(i),at.normal.getZ(i));U.push(at.uv.getX(i),at.uv.getY(i))}
 const cnt=ix?ix.count:n0;for(let i=0;i<cnt-2;i+=3)T.push(ix?ix.getX(i):i,ix?ix.getX(i+1):i+1,ix?ix.getX(i+2):i+2)
 const grp=g.groups.length?g.groups:[{start:0,count:cnt,materialIndex:0}]
 for(let t=0;t<T.length/3;t++){const q=grp.find(q=>t*3>=q.start&&t*3<q.start+q.count);G.push(q?q.materialIndex||0:-1)}
 let tri=T,gid=G,area=0
 for(let t=0;t<tri.length;t+=3){const [a,b,c]=[tri[t]*3,tri[t+1]*3,tri[t+2]*3],x=P[b]-P[a],y=P[b+1]-P[a+1],z=P[b+2]-P[a+2],u=P[c]-P[a],v=P[c+1]-P[a+1],w=P[c+2]-P[a+2];area+=Math.hypot(y*w-z*v,z*u-x*w,x*v-y*u)/2}
 // 변의 길이만으로 나눌지 정해, 맞닿은 면끼리 틈이 생기지 않게 함
 const lim=area*9/target
 for(let pass=0;pass<12&&tri.length/3<target*1.5;pass++){
  const mid=new Map(),nt=[],ng=[];let cut=false
  const half=(a,b)=>{const x=P[a*3]-P[b*3],y=P[a*3+1]-P[b*3+1],z=P[a*3+2]-P[b*3+2];if(x*x+y*y+z*z<=lim)return -1
   const lo=Math.min(a,b),hi=Math.max(a,b),k=lo*16777216+hi;let m=mid.get(k);if(m===undefined){m=P.length/3
    for(let i=0;i<3;i++){P.push((P[lo*3+i]+P[hi*3+i])/2)}
    let nx=M[lo*3]+M[hi*3],ny=M[lo*3+1]+M[hi*3+1],nz=M[lo*3+2]+M[hi*3+2];const l=Math.hypot(nx,ny,nz)||1;M.push(nx/l,ny/l,nz/l)
    U.push((U[lo*2]+U[hi*2])/2,(U[lo*2+1]+U[hi*2+1])/2);mid.set(k,m)}return m}
  for(let t=0;t<gid.length;t++){let a=tri[t*3],b=tri[t*3+1],c=tri[t*3+2],x=half(a,b),y=half(b,c),z=half(c,a);const add=(...v)=>{for(let i=0;i<v.length;i+=3){nt.push(v[i],v[i+1],v[i+2]);ng.push(gid[t])}}
   const n=(x>=0)+(y>=0)+(z>=0);if(n)cut=true
   if(!n)add(a,b,c);else if(n===3)add(a,x,z,x,b,y,z,y,c,x,y,z)
   else{while(n===1?x<0:z>=0){[a,b,c]=[b,c,a];[x,y,z]=[y,z,x]}
    if(n===1)add(a,x,c,x,b,c);else add(x,b,y,a,x,y,a,y,c)}}
  tri=nt;gid=ng;if(!cut)break}
 const out=new K.Geo();out.setAttribute('position',new K.F32(P,3));out.setAttribute('normal',new K.F32(M,3));out.setAttribute('uv',new K.F32(U,2))
 const own=new Uint8Array(P.length/3)
 if(g.groups.length){const ids=[...new Set(gid)].filter(i=>i>=0).sort((a,b)=>a-b),all=[];for(const id of ids){const s=all.length;for(let t=0;t<gid.length;t++)if(gid[t]===id)for(let k=0;k<3;k++){all.push(tri[t*3+k]);own[tri[t*3+k]]=id}out.addGroup(s,all.length-s,id)}tri=all}
 out.setIndex(tri);out._own=own;return out
}
function dense(m,K,count){
 const g=m.geometry,p=g.parameters||{},maxU=a=>{let v=0;for(let i=0;i<a.count;i++)v=Math.max(v,a.getX(i));return v}
 let o
 if(g.type==='SphereGeometry')o=new g.constructor(p.radius,SEG,SEG/2)
 else if(g.type==='TorusKnotGeometry')o=new g.constructor(p.radius,p.tube,small?900:1500,small?112:176,p.p,p.q)
 if(o){const k=maxU(g.attributes.uv)/maxU(o.attributes.uv),a=o.attributes.uv;for(let i=0;i<a.count;i++)a.setX(i,a.getX(i)*k)}
 else o=refine(g,BUDGET/count,K)
 const P=o.attributes.position.array.slice(),M=o.attributes.normal.array,n=P.length/3,U=o.attributes.uv.array,I=o.index.array
 // 같은 자리의 꼭짓점(이음새·모서리)은 함께 움직이게 묶음
 let R=0;for(let i=0;i<P.length;i++)R=Math.max(R,Math.abs(P[i]));const q=2e5/(R||1);let size=1;while(size<n*2)size<<=1
 const tab=new Int32Array(size).fill(-1),rep=new Int32Array(n),key=new Int32Array(n*3);for(let i=0;i<n*3;i++)key[i]=Math.round(P[i]*q)
 for(let i=0;i<n;i++){const a=key[i*3],b=key[i*3+1],c=key[i*3+2];let h=(Math.imul(a,73856093)^Math.imul(b,19349663)^Math.imul(c,83492791))>>>0;h=(h^h>>>15)&size-1
  for(;;){const j=tab[h];if(j<0){tab[h]=i;rep[i]=i;break}if(key[j*3]===a&&key[j*3+1]===b&&key[j*3+2]===c){rep[i]=j;break}h=h+1&size-1}}
 const D=new Float32Array(n*3),same=new Uint16Array(n);for(let i=0;i<n;i++){const r=rep[i];same[r]++;for(let k=0;k<3;k++)D[r*3+k]+=M[i*3+k]}
 for(let i=0;i<n;i++){if(rep[i]!==i)continue;const l=Math.hypot(D[i*3],D[i*3+1],D[i*3+2])||1;for(let k=0;k<3;k++)D[i*3+k]/=l}
 let a3=0,a2=0;for(let t=0;t<I.length;t+=3){const a=I[t],b=I[t+1],c=I[t+2],x=P[b*3]-P[a*3],y=P[b*3+1]-P[a*3+1],z=P[b*3+2]-P[a*3+2],u=P[c*3]-P[a*3],v=P[c*3+1]-P[a*3+1],w=P[c*3+2]-P[a*3+2]
  a3+=Math.hypot(y*w-z*v,z*u-x*w,x*v-y*u);a2+=Math.abs((U[b*2]-U[a*2])*(U[c*2+1]-U[a*2+1])-(U[c*2]-U[a*2])*(U[b*2+1]-U[a*2+1]))}
 o.computeBoundingBox();o.computeBoundingSphere();const b=o.boundingBox,ext=Math.cbrt(['x','y','z'].reduce((v,k)=>v*Math.max(1e-6,(b.max[k]-b.min[k])/2),1))
 return {geo:o,P,D,rep,same,U,n,own:o._own,perTile:Math.sqrt(a3/(a2||1)),step:Math.sqrt(a2/I.length*3)||0,ext,ball:g.type==='SphereGeometry'?p.radius:0}
}

// ── 돌출 적용 ──
function shape(m,parts){
 const r=store.get(m),n=r.d.n,{P,D,rep,same,U,own}=r.d,H=new Float32Array(n),pos=r.d.geo.attributes.position.array
 let any=false
 for(const p of parts){const s=p._rise;if(!s||!p.mat)continue
  const map=p.mat.map;map.updateMatrix();const e=map.matrix.elements,det=Math.sqrt(Math.abs(e[0]*e[4]-e[1]*e[3]))||1,cap=LIMIT*r.d.ext
  const depth=cap*(1-Math.exp(-GAIN*s.h.amp*r.d.perTile/det/cap))*s.rise/100;p._depth=depth
  if(depth<r.d.ext*2e-4)continue;any=true
  const lv=Math.min(s.h.mips.length-1,Math.max(0,Math.round(Math.log2(Math.max(1,r.d.step*det*N))))),a=s.h.mips[lv],z=N>>lv,flip=map.flipY
  let avg=0;if(r.d.ball){for(const v of a)avg+=v;avg/=a.length}
  for(let i=0;i<n;i++){if(own&&parts.length>1&&own[i]!==p.j)continue
   const u=U[i*2],v=U[i*2+1];let x=e[0]*u+e[3]*v+e[6],y=e[1]*u+e[4]*v+e[7];if(flip)y=1-y
   x=(x-Math.floor(x))*z-.5;y=(y-Math.floor(y))*z-.5;const X=Math.floor(x),Y=Math.floor(y),f=x-X,g=y-Y,x0=(X+z)%z,x1=(X+1)%z,y0=(Y+z)%z*z,y1=(Y+1)%z*z
   let h=(a[y0+x0]*(1-f)+a[y0+x1]*f)*(1-g)+(a[y1+x0]*(1-f)+a[y1+x1]*f)*g
   if(r.d.ball){const c=Math.hypot(P[i*3],P[i*3+2])/r.d.ball/.14;if(c<1)h=avg+(h-avg)*c*c*(3-2*c)} // 극점은 무늬가 한 점에 모이므로 평평하게
   H[rep[i]]+=(h-1)*depth}}
 r.on=any;if(any){for(let i=0;i<n;i++){const q=rep[i],k=H[q]/same[q];pos[i*3]=P[i*3]+D[q*3]*k;pos[i*3+1]=P[i*3+1]+D[q*3+1]*k;pos[i*3+2]=P[i*3+2]+D[q*3+2]*k}r.d.geo.attributes.position.needsUpdate=true}
 m.geometry=any&&!r.plain?r.d.geo:r.base
 // 닫힌 기본 모형은 앞면만 그림: 양면으로 그리면 잔 요철의 뒷면이 점처럼 비침 (0=앞면, 2=양면)
 for(const p of parts)if(p.mat){const side=any&&r.base.type!=='BufferGeometry'&&!p.mat.transmission?0:2;if(p.mat.side!==side){p.mat.side=side;p.mat.shadowSide=2;p.mat.needsUpdate=true}}
}
let K,all=[],queued=0
function build(){
 const meshes=new Map();for(const p of all){let l=meshes.get(p.m);if(!l)meshes.set(p.m,l=[]);l.push(p)}
 for(const [m,r] of store)if(!meshes.has(m)){r.base.dispose();r.d?.geo.dispose();store.delete(m)}
 for(const [m,parts] of meshes){if(m.isSkinnedMesh||m.morphTargetInfluences?.length)continue
  let r=store.get(m);const need=parts.some(p=>p._rise?.rise>0)
  if(!r){if(!need)continue;store.set(m,r={base:m.geometry,plain:false})}
  if(need&&!r.d){m.geometry=r.base;r.d=dense(m,K,meshes.size)}
  if(r.d)shape(m,parts)}
}
const wanted=s=>s.liquid||s.fur?0:s.rise??100
const api=window.__relief={
 // 소재를 새로 입힐 때: parts=이번에 바꾼 파트, every=모형 전체 파트
 open(parts,every,s,img,k){K=k;all=every;for(const r of store.values())r.plain=false
  const rise=wanted(s),from=s.heightFrom
  if(!rise)for(const p of parts)p._rise=null
  else if(from&&!heights.has(s.id)){for(const p of parts)p._rise=null;const im=new Image,now=parts.map(p=>p.mat);im.onload=()=>{const h=remember(s.id,im);parts.forEach((p,i)=>{if(p.mat===now[i])p._rise={h,rise}});build();K.draw()};im.src=from}
  else{const h=remember(s.id,img);for(const p of parts)p._rise={h,rise}}
  build()},
 // 슬라이더 조정
 adjust(parts,s){const rise=wanted(s);for(const p of parts)if(p._rise)p._rise.rise=rise;if(!queued)queued=requestAnimationFrame(()=>{queued=0;build();K?.draw()})},
 // 원본 비교
 plain(on){for(const [m,r] of store){r.plain=on;m.geometry=on||!r.on?r.base:r.d.geo}},
 clear(parts){for(const p of parts)p._rise=null;build()},
 // 소재 ZIP용: 높이 맵과 반지름 1 구체 기준 권장 깊이
 info(s){const h=heights.get(s.id);if(!h||!wanted(s))return null;const L=Math.sqrt(2*Math.PI)/((s.tile||1)*Math.sqrt(s.ratio||1));return {h,depth:+(LIMIT*(1-Math.exp(-GAIN*h.amp*L/LIMIT))*wanted(s)/100).toFixed(4)}},
 png(s){const i=api.info(s);if(!i)return null;const c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d'),d=g.createImageData(N,N),a=i.h.mips[0];for(let k=0;k<N*N;k++){d.data[k*4]=d.data[k*4+1]=d.data[k*4+2]=a[k]*255;d.data[k*4+3]=255}g.putImageData(d,0,0);return c.toDataURL('image/png')},
 store,heights
}
for(const s of new Set([...allSources,...mats]))if(s.cat==='pbr'&&!s.liquid&&!s.fur)s.rise=100
if(window.pbr){const r=pbr.restore,a=pbr.adjust;pbr.adjust=s=>{a.call(pbr,s);K&&api.adjust(K.parts(),s)};pbr.restore=()=>{r.call(pbr);K&&api.clear(K.parts())}}
})();
