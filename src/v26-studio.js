// ───────── v26: 3D 소재 화면의 조명 셋업 72종 · STL 저장 ─────────
;(()=>{
const X=window.__pbrX;if(!X||typeof openItem!=='function')return
const E=(p,t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;p.append(e);return e}
const oi=openItem;openItem=function(o){const r=oi.apply(this,arguments);if(o.cat!=='pbr')dock(false);return r}

// ── STL 저장 (3D 프린트용) ──
const stl=document.createElement('button');stl.textContent='STL 저장';$('glb').after(stl)
stl.onclick=()=>{window.__relief?.plain(false);X.root.updateMatrixWorld(true);let n=0;const L=[];X.root.traverse(m=>{if(!m.isMesh||!m.visible||m.renderOrder)return;const g=m.geometry,c=g.index?g.index.count:g.attributes.position.count;L.push([m,g,c]);n+=c/3})
 // 레이어 조형: 겹겹이 뜬 판 사이를 가운데 심으로 이어 한 덩어리로 뽑히게 함
 const J=[];if(X.type==='0'){const B=L.map(([m,g])=>{g.boundingBox||g.computeBoundingBox();const q=g.boundingBox.clone().applyMatrix4(m.matrixWorld);return[q.min.y,q.max.y,Math.min(q.max.x-q.min.x,q.max.z-q.min.z)/2,(q.max.x+q.min.x)/2,(q.max.z+q.min.z)/2]}).sort((a,b)=>a[0]-b[0]);const S=72
  for(let i=1;i<B.length;i++){const[A,C]=[B[i-1],B[i]];if(C[0]<=A[1])continue;const r=Math.min(A[2],C[2])*.93,y0=A[1]-.03,y1=C[0]+.03,at=(k,y)=>[A[3]+Math.cos(k/S*Math.PI*2)*r,y,A[4]+Math.sin(k/S*Math.PI*2)*r],o0=[A[3],y0,A[4]],o1=[A[3],y1,A[4]];for(let k=0;k<S;k++){const a=at(k,y0),d=at((k+1)%S,y0),e=at(k,y1),f=at((k+1)%S,y1);J.push([a,e,f],[a,f,d],[o0,a,d],[o1,f,e])}}n+=J.length}
 const b=new DataView(new ArrayBuffer(84+50*n));b.setUint32(80,n,true);let o=84;const K=50 // 가장 긴 변이 약 92mm
 for(const [m,g,c] of L){const e=m.matrixWorld.elements,p=g.attributes.position,V=[[],[],[]];for(let i=0;i<c;i+=3){for(let k=0;k<3;k++){const j=g.index?g.index.getX(i+k):i+k,x=p.getX(j),y=p.getY(j),z=p.getZ(j),X1=e[0]*x+e[4]*y+e[8]*z+e[12],Y=e[1]*x+e[5]*y+e[9]*z+e[13],Z=e[2]*x+e[6]*y+e[10]*z+e[14];V[k]=[X1*K,-Z*K,Y*K]}
  const [A,B,C]=V,u=B.map((v,k)=>v-A[k]),w=C.map((v,k)=>v-A[k]),N=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=Math.hypot(...N)||1;for(const v of [N.map(v=>v/l),A,B,C])for(const q of v){b.setFloat32(o,q,true);o+=4}o+=2}}
 for(const t of J){o+=12;for(const[x,y,z]of t)for(const q of[x*K,-z*K,y*K]){b.setFloat32(o,q,true);o+=4}o+=2}
 dl(new Blob([b.buffer],{type:'model/stl'}),'model.stl');say('STL을 저장했어요. 형상만 담기고 색과 질감은 빠져요.')}

// ── 조명 셋업 72종 ──
const AX=window.AtlasExtra;let dockEl,cur='',raf=0,maps={}
const hx=n=>'#'+n.toString(16).padStart(6,'0')
function goboTex(kind){if(maps[kind])return maps[kind];const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle=kind==='dapple'?'#161616':'#000';g.fillRect(0,0,256,256);g.fillStyle='#fff'
 if(AX.drawGobo30(kind,g));else if(kind==='water')AX.drawWater(g,256,1);else if(kind==='lattice')AX.drawLattice(g,256)
 else if(kind==='blinds'){g.translate(128,128);g.rotate(-.12);g.translate(-128,-128);g.filter='blur(1.2px)';for(let y=-20;y<276;y+=26)g.fillRect(-40,y,336,13)}
 else if(kind==='dapple'){let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;g.filter='blur(4px)';for(let i=0;i<70;i++){g.beginPath();g.ellipse(r()*256,r()*256,8+r()*18,5+r()*12,r()*3.14,0,6.3);g.fill()}}
 else{g.translate(128,128);g.rotate(.5);g.filter='blur(7px)';g.fillRect(-34,-256,68,512)}
 const t=new X.Tex(c);t.colorSpace='srgb';t.needsUpdate=true;return maps[kind]=t}
function setup(id){const p=AX.PRESETS[id],q=(o,f)=>({type:0,az:o.az+13,el:Math.max(-85,Math.min(89,o.el)),power:+(o.i*f).toFixed(2),temp:6500,color:hx(o.c),w:3,h:3,dist:3.8,angle:22,soft:.6,aim:0,enabled:1,...(o.x||{})})
 const list=[];if(p.key.i)list.push(q({...p.key,x:{type:2,angle:Math.round(Math.min(58,Math.max(19,p.key.ang*52))),soft:p.key.pen,dist:4.6}},p.fx==='water'?48:21))
 if(p.fill.i)list.push(q(p.fill,1.05));if(p.rim.i)list.push(q(p.rim,1.6))
 for(const b of p.boxes||[]){const n=b.form==='ring'?10:1;for(let k=0;k<n;k++){const a=k/n*6.2832;list.push(q({c:b.c??0xffffff,i:b.p,az:b.az+(n>1?Math.cos(a)*15:0),el:b.el+(n>1?Math.sin(a)*13:0),x:n>1?{type:1,w:.62,h:.62}:{type:1,w:+(b.w*.36).toFixed(2),h:+(b.h*.36).toFixed(2)}},1))}}
 const [r,g,b]=[p.room[0]>>16&255,p.room[0]>>8&255,p.room[0]&255],tint=(Math.max(r,g,b)-Math.min(r,g,b))/255
 list.push(q({c:p.room[0],i:p.room[2]*(tint>.25?.6:.3),az:-60,el:72},1));list.push(q({c:p.room[0],i:p.room[2]*(tint>.25?.35:.12),az:120,el:12},1))
 cur=id;X.light({i:-1,setup:id,list,bg:hx(p.background),ex:p.exposure,env:+((p.fx==='water'?.16:Math.min(.8,p.room[2]*.36+.02))*(tint>.25?.35:1)*Math.sqrt(p.reflections)).toFixed(3),rot:0,shadow:Math.min(.75,p.shadow*1.5),blur:4,gobo:p.key.gobo||'',fx:p.fx||''})
 $('canvas').style.filter=p.grade||'';mark();cancelAnimationFrame(raf);if(['fire','pass','water','sweep'].includes(p.fx)&&!matchMedia('(prefers-reduced-motion:reduce)').matches)loop()}
function loop(){raf=requestAnimationFrame(loop);if($('lab').hidden||X.config().setup!==cur){cancelAnimationFrame(raf);return}const t=performance.now()/1000,L=X.lamps[0],c=X.config();if(!L)return
 if(c.fx==='fire')L.intensity=c.list[0].power*(.8+.12*Math.sin(t*11.3)+.08*Math.sin(t*23.7+1.3)+.05*Math.sin(t*5.1+.4))
 else if(c.fx==='water'){const m=L.map;if(m){AX.drawWater(m.image.getContext('2d'),256,t);m.needsUpdate=true}}
 else if(c.fx==='sweep'){const s=AX.sweepAt(t);[0,1].forEach(j=>{const M=X.lamps[j],o=c.list[j];if(!M)return;const el=o.el/57.2958,az=(o.az+s.az)/57.2958;M.position.set(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)).multiplyScalar(o.dist);if(M.isRectAreaLight)M.lookAt(0,o.aim,0);M.intensity=o.power*s.k})}
 else{const k=(t%4)/2.4;L.intensity=k>1?0:c.list[0].power*Math.sqrt(Math.sin(Math.PI*k));L.target.position.x=(Math.min(k,1)-.5)*3}X.draw()}
window.__lamps=(v,L)=>{if(v.gobo&&L[0]&&L[0].isSpotLight)L[0].map=goboTex(v.gobo);if(!v.setup){cur='';$('canvas').style.filter='';mark()}}
function mark(){dockEl?.querySelectorAll('button[data-id]').forEach(b=>{const on=b.dataset.id===cur;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});const n=$('lightNow');if(n)n.textContent=cur?AX.LIGHT_LIST.find(l=>l.id===cur).ko:'기본 스튜디오'}
function dock(on){if(!AX?.PRESETS)return;if(!dockEl){if(!on)return;dockEl=document.createElement('section');dockEl.id='lightDock';dockEl.setAttribute('aria-label','조명 셋업');$('view').after(dockEl)
  const h=E(dockEl,'div','ldHead');E(h,'b','','조명 셋업');const now=E(h,'span','','기본 스튜디오');now.id='lightNow'
  const f=E(h,'button','','세부 조정');f.onclick=()=>{$('lighting').open=true;$('lighting').scrollIntoView({block:'start',behavior:'smooth'})}
  const r=E(h,'button','','기본으로');r.onclick=()=>{cancelAnimationFrame(raf);X.studio()};const c=E(h,'button','','닫기');c.onclick=()=>dock(false)
  const s=E(dockEl,'div','ldList'),jobs=[];for(const l of AX.LIGHT_LIST){const b=E(s,'button');b.type='button';b.dataset.id=l.id;b.title=l.desc;const cv=E(b,'canvas');cv.width=240;cv.height=150;E(b,'span','',l.ko);b.onclick=()=>setup(l.id);cv._light=l.id}
  let busy=false;const step=()=>{const cv=jobs.shift();if(!cv){busy=false;return}try{AX.lightThumb(cv._light,cv)}catch(e){console.warn(e)}setTimeout(step,24)}
  // 보이는 것만 그려서 소재 편집을 방해하지 않게 함
  const io=new IntersectionObserver(L=>{for(const e of L)if(e.isIntersecting){io.unobserve(e.target);jobs.push(e.target)}if(jobs.length&&!busy){busy=true;setTimeout(step,60)}},{root:s,rootMargin:'120px'});s.querySelectorAll('canvas').forEach(c=>io.observe(c))}
 dockEl.hidden=!on;tog.classList.toggle('on',on);tog.setAttribute('aria-pressed',on);mark()}
const tog=document.createElement('button');tog.id='lightToggle';tog.type='button';tog.innerHTML=(icons['lamp']||'')+'<span>조명 셋업</span>';$('part').after(tog);tog.onclick=()=>dock(!dockEl||dockEl.hidden)
$('lighting').querySelector('summary').textContent='조명 세부 조정'
window.__v26={setup,dock}
})();
