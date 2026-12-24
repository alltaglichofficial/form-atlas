// ───────── v19: 소재 연결 · 구체 썸네일 · 털 렌더링 ─────────
;(()=>{
if(typeof surfaceMaps!=='function'||typeof mats==='undefined')return
let core=pbrCore();const J=o=>o?JSON.parse(o):{},ORBS=window.__pbrOrbs||{}
function maps(s,n){const r=core.gen(s,n),c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d')
 return [r.color,r.normal,r.rough].map(d=>{g.putImageData(new ImageData(d,n,n),0,0);return c.toDataURL('image/webp',.95)})}
const baseMaps=surfaceMaps
surfaceMaps=function(s,n){return s.v18&&core.P[s.pattern]?maps(s,n):baseMaps(s,n)}
const PROPS=['rough','metal','coat','trans','irid','sheen','aniso','tile','thickness','hex','hex3','fur','normal','rise']
const use=(s,q)=>{for(const k of PROPS)if(q[k]!==undefined)s[k]=q[k];s.q=q}
// 1) 예전 절차 생성 소재: 무늬가 늘어지고 하얗게 뜨던 맵을 새 생성기로 교체
const byI=new Map(mats.filter(s=>s.proc&&!s.studio&&s.reliefID==null&&/^generated-/.test(s.id)).map(s=>[mats.indexOf(s),s])),changed=[]
for(const l of PBR_LEGACY.split('\n')){const [i,pattern,hex2,o]=l.split('|'),s=byI.get(+i);if(!s){console.warn('v19 소재 없음',i);continue}
 const q=J(o);Object.assign(s,{studio:true,v18:1,pattern,hex:s.tone,hex2:hex2||undefined,label:s.name,liquid:false,glass:false,normal:.8,rough:.6,coat:0,trans:0,irid:0,sheen:0,aniso:0,ior:1.5,thickness:.6,viscosity:0,wave:0,rate:0,flow:0,screen:(q.trans||0)>.6?1:0,tile:1,ratio:1,angle:0,tint:'#ffffff'})
 use(s,q);delete s.files;changed.push(s)}
// 2) v18·v19 소재 추가 (allSources에도 넣어야 링크·새로고침·최근 본 소스·즐겨찾기 가져오기에서 찾을 수 있음)
const FIX=Object.fromEntries(PBR_FIX.split('\n').map(l=>{const [n,p,a,b,o]=l.split('|');return [n,{p,a,b,o:J(o)}]}))
const mi=thumbs.length
const NEW=(PBR_V18+'\n'+PBR_NEW).trim().split('\n').map((line,k)=>{
 let [name,group,pattern,hex,hex2,metal,rough,coat,trans,irid,sheen,aniso,label,opt]=line.split('|'),q=J(opt);const f=FIX[name]
 const id='v18-'+pattern+'-'+k
 if(f){pattern=f.p;hex=f.a||hex;hex2=f.b||hex2;q={...q,...f.o}}
 const s={id,name,group,pattern,hex,tone:hex,hex2:hex2||undefined,proc:true,studio:true,liquid:false,glass:false,label:name+' '+label,
  metal:+metal,rough:+rough,coat:+coat,trans:+trans,irid:+irid,sheen:+sheen,aniso:+aniso,normal:.8,ior:1.5,thickness:.8,viscosity:0,wave:0,rate:0,flow:0,screen:+trans>.6?1:0,tile:1,ratio:1,angle:0,tint:'#ffffff',author:'Form Atlas',url:'',i:mi+k,v18:1}
 use(s,q);mats.push(add('pbr',s));allSources.push(s);return s})
NEW.slice(-PBR_FRESH).forEach(s=>s.fresh=true)
// 3) 썸네일: 앱의 3D 뷰어로 미리 렌더한 구체. 없으면 색상 맵으로 대신함
for(const s of mats){const oi=mats.indexOf(s),b=ORBS[s.id];if(b){orbs[oi]=b;if(s.i!=null&&s.proc)thumbs[s.i]=b;continue}
 if(s.v18){let c;const get=()=>c||(c=maps(s,128)[0]);Object.defineProperty(orbs,oi,{get,configurable:true});Object.defineProperty(thumbs,s.i,{get,configurable:true})}}
window.__pbr19={added:NEW,changed,maps,set core(c){core=c}}
types.pbr[3]='액체는 구체에서 점도와 흐름을, 유리는 뒷면 무늬로 굴절을 확인하세요. 전체 '+mats.length+'종 · 소재 맵 1024px'
// 4) 털 소재: 표면 위에 얇은 층을 겹쳐 실제 털 길이로 보여 줌
let shells=[],strand
function strandTex(K){if(strand)return strand;const n=1024,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),d=g.createImageData(n,n),gx=230,gy=115,R=(a,b,s)=>{const v=Math.sin(a*127.1+b*311.7+s*74.7)*43758.5453;return v-Math.floor(v)}
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=i/n*gx,y=j/n*gy,X=Math.floor(x),Y=Math.floor(y);let m=0;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const cx=(X+a+gx)%gx,cy=(Y+b+gy)%gy,dx=x-X-a-.5-(R(cx,cy,1)-.5)*.9,dy=y-Y-b-.5-(R(cx,cy,2)-.5)*.9,v=(1-Math.hypot(dx,dy)*1.55)*(.55+R(cx,cy,3)*.55);if(v>m)m=v}const k=(j*n+i)*4;d.data[k]=d.data[k+1]=d.data[k+2]=m*255;d.data[k+3]=255}
 g.putImageData(d,0,0);strand=new K.Tex(c);strand.wrapS=strand.wrapT=K.rep;strand.anisotropy=8;strand.needsUpdate=true;return strand}
window.__fur=(parts,s,K)=>{for(const m of shells){m.parent&&m.parent.remove(m);m.material.dispose()}shells=[]
 if(!s||!s.fur)return
 const N=28,tex=strandTex(K)
 for(const p of parts)for(let k=1;k<=N;k++){const t=k/N,mat=new K.Mat({map:p.mat.map,alphaMap:tex,alphaTest:Math.max(.02,t*.92),roughness:Math.min(1,s.rough+.1),sheen:s.sheen||0,sheenColor:new K.Color(s.hex)});mat.color.setScalar(.38+.85*t);
  mat.onBeforeCompile=sh=>{sh.uniforms.uLen={value:s.fur*t};sh.uniforms.uT={value:t};sh.vertexShader='uniform float uLen,uT;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvec3 fn=normalize(normal);vec3 cb=vec3(sin(position.y*7.+position.z*5.),-.9+.4*sin(position.x*6.),cos(position.x*8.+position.y*4.));cb-=fn*dot(cb,fn);transformed+=uLen*(fn+cb*uT*.75);')}
  mat.customProgramCacheKey=()=>'fur19'
  const m=new K.Mesh(p.m.geometry,mat);m.receiveShadow=true;m.renderOrder=k;p.m.add(m);shells.push(m)}}
if(window.pbr){const g=pbr.glb,r=pbr.restore,o=pbr.original
 pbr.glb=async()=>{shells.forEach(m=>m.visible=false);try{await g.call(pbr)}finally{shells.forEach(m=>m.visible=true)}}
 pbr.restore=()=>{window.__fur([]);r.call(pbr)}}
if(tab==='pbr'){grid();nav()}else nav()
})();
