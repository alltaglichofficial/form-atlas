// ───────── v13: 카테고리 통합 ─────────
{
const merges={
 motion:{'상품':'커머스','제품':'커머스','쇼핑':'커머스','전환':'페이지 전환','페이지전환':'페이지 전환','드래그':'제스처·드래그','제스처':'제스처·드래그','내비게이션':'메뉴·내비게이션','메뉴':'메뉴·내비게이션'},
 fx:{'충격':'이동과 충돌','스킬':'스킬과 빛','공간':'공간 연출','자연':'입자와 자연','복합 연출':'조합 연출','게임 조합':'조합 연출'},
 pbr:{'자연':'자연·식물','식물':'자연·식물','사포':'표면 가공','입체 패턴':'표면 가공','복합 표면':'표면 가공','액체':'액체·얼음','얼음과 눈':'액체·얼음'},
 audio:{'폴리·합성':'합성음','합성 모티프':'합성음'}}
for(const o of new Set([...allSources,...db])){
 if(o.key&&o.key.startsWith('cell-')&&/^릴스 · /.test(o.group||'')){o.group='릴스 전체';continue}
 if(o.cat==='fx'&&/^테마 · /.test(o.group||'')){o.theme=o.group.slice(5);o.group='테마 세트';continue}
 const m=merges[o.cat];if(m&&m[o.group])o.group=m[o.group]}
// 사이드 메뉴: '기존 대표 UI'와 '제작 도구'는 한 화면(위쪽 탭으로 전환)이라 하나로 합침
types.reels[0]='릴스 UI·도구'
// 화면 제목도 메뉴 이름과 같은 한글로 통일
for(const k of ['optic','pbr','button','surface','glass','motion','fx','icon','fav'])types[k][2]=types[k][0]
const baseNav=nav
nav=function(){baseNav();const keys=Object.keys(types).filter(k=>k!=='audio'&&k!=='icon');keys.splice(keys.indexOf('pbr')+1,0,'audio','icon')
 const bs=[...document.getElementById('nav').children];const at=k=>bs[keys.indexOf(k)]
 const craft=at('craft'),reel=at('reels');if(craft)craft.remove()
 if(reel){const n=reel.querySelector('small');if(n)n.textContent=48;if(tab==='craft')reel.classList.add('sel')}}
nav()
}

// ───────── v13: 디자인 품질 보강 ─────────
{
const TAU=Math.PI*2
// 1) 게임 이펙트 · 레이어 연출: 단색 남색 배경 → 조명 배경 + 빛 번짐(블룸) + 비네트
const hex=h=>{h=String(h||'#88aaff').replace('#','');if(h.length===3)h=h.split('').map(x=>x+x).join('');return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16)||0)}
const mixc=(a,b,t)=>a.map((v,i)=>Math.round(v*(1-t)+b[i]*t))
const rgba=(a,al=1)=>`rgba(${a[0]},${a[1]},${a[2]},${al})`
const stage=new Map()
function backdrop(w,h,bg,tint){
 const k=w+'x'+h+bg+tint;let b=stage.get(k);if(b)return b
 b=document.createElement('canvas');b.width=w;b.height=h;const g=b.getContext('2d'),B=hex(bg),T=hex(tint)
 g.fillStyle=rgba(mixc(B,[0,0,0],.25));g.fillRect(0,0,w,h)
 let r=g.createRadialGradient(w*.5,h*.46,0,w*.5,h*.46,Math.max(w,h)*.62);r.addColorStop(0,rgba(mixc(B,T,.22)));r.addColorStop(.45,rgba(mixc(B,T,.07)));r.addColorStop(1,rgba(mixc(B,[0,0,0],.35)));g.fillStyle=r;g.fillRect(0,0,w,h)
 g.save();g.translate(w*.5,h*.86);g.scale(1,.18);r=g.createRadialGradient(0,0,0,0,0,w*.42);r.addColorStop(0,rgba(T,.16));r.addColorStop(1,rgba(T,0));g.fillStyle=r;g.fillRect(-w,-w,w*2,w*2);g.restore()
 g.strokeStyle=rgba(mixc(B,T,.35),.1);g.lineWidth=Math.max(1,w/900);const step=w/16;g.beginPath()
 for(let x=step/2;x<w;x+=step){g.moveTo(x,0);g.lineTo(x,h)}for(let y=step/2;y<h;y+=step){g.moveTo(0,y);g.lineTo(w,y)}g.stroke()
 r=g.createRadialGradient(w*.5,h*.5,Math.min(w,h)*.35,w*.5,h*.5,Math.max(w,h)*.75);r.addColorStop(0,'rgba(0,0,0,0)');r.addColorStop(1,'rgba(0,0,0,.55)');g.fillStyle=r;g.fillRect(0,0,w,h)
 if(stage.size>40)stage.clear();stage.set(k,b);return b}
const baseEffect=effect
effect=function(c,s,p,point){
 if(s.transparent||s.off?.back||s.off?.glow)return baseEffect(c,s,p,point)
 let L=c._fxLayer;if(!L||L.width!==c.width||L.height!==c.height){L=c._fxLayer=document.createElement('canvas');L.width=c.width;L.height=c.height}
 const card=!point&&c.width<=640
 baseEffect(L,Object.assign({},s,{transparent:1,scale:(s.scale||100)*(card?1.18:1)}),p,point)
 const g=c.getContext('2d'),w=c.width,h=c.height,tint=s.scene?.layers?.[0]?.color||'#88aaff'
 g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.filter='none';g.globalCompositeOperation='source-over'
 g.drawImage(backdrop(w,h,s.bg||'#06091a',tint),0,0)
 // 블룸은 축소 버퍼에서 흐리게 만든 뒤 확대해 얹음(큰 화면에서도 가볍게)
 const near=glowBuf(c,'_fxNear',w/4,h/4,w/192,L),wide=glowBuf(c,'_fxWide',w/8,h/8,w/112,L)
 g.globalCompositeOperation='screen';g.imageSmoothingQuality='high'
 // v15: 레이어가 많은 테마 세트는 이미 밝아서 블룸을 줄여 하얗게 날아가지 않게 함
 const busy=s.theme||s.group==='테마 세트'?.34:(s.scene?.layers?.length||1)>3?.55:1
 g.globalAlpha=.72*busy;g.drawImage(near,0,0,w,h)
 g.globalAlpha=.42*busy;g.drawImage(wide,0,0,w,h)
 // v19: 넓게 겹친 부분이 하얗게 날아가지 않도록 이펙트 고유색으로 눌러 준 뒤, 원본은 얇게만 더함
 const heavy=busy<1,K=tone19(c,L,mixc([255,255,255],hex(tint),heavy?.62:.34))
 g.globalAlpha=1;g.globalCompositeOperation='screen';g.drawImage(K,0,0)
 g.globalAlpha=heavy?.12:.3;g.globalCompositeOperation='lighter';g.drawImage(L,0,0);g.restore()}
function tone19(c,L,col){let k=c._fxTone;if(!k||k.width!==L.width||k.height!==L.height){k=c._fxTone=document.createElement('canvas');k.width=L.width;k.height=L.height}
 const q=k.getContext('2d');q.globalCompositeOperation='copy';q.drawImage(L,0,0);q.globalCompositeOperation='multiply';q.fillStyle=rgba(col);q.fillRect(0,0,k.width,k.height);q.globalCompositeOperation='destination-in';q.drawImage(L,0,0);return k}
function glowBuf(c,k,w,h,r,src){w=Math.max(8,Math.round(w));h=Math.max(8,Math.round(h));let b=c[k];if(!b||b.width!==w||b.height!==h){b=c[k]=document.createElement('canvas');b.width=w;b.height=h}
 const g=b.getContext('2d');g.globalCompositeOperation='copy';g.filter='none';g.drawImage(src,0,0,w,h);g.globalCompositeOperation='source-over'
 const t=c[k+'t']||(c[k+'t']=document.createElement('canvas'));t.width=w;t.height=h;const q=t.getContext('2d');q.filter=`blur(${r.toFixed(2)}px)`;q.drawImage(b,0,0);return t}

// 2) 웹 모션 · Canvas: 포인터 장면은 마우스가 없을 때 자동 커서 경로로 시연, 내용이 작은 카드는 자동 확대
const sim=p=>({x:400+230*Math.sin(p*TAU),y:250+110*Math.sin(p*TAU*2)})
const simTrail=p=>Array.from({length:16},(_,i)=>sim(p-i*.01))
const pointerScene=s=>s.group==='포인터'
const fit=new Map(),baseFrame=frame
function probe(s){
 if(fit.has(s.id))return fit.get(s.id)
 const W=320,H=200,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true})
 let x0=W,y0=H,x1=0,y1=0,flat=true,bg=null
 try{for(const p of [.15,.35,.5,.65,.85]){
  const ptr=pointerScene(s);baseFrame(c,s,p,ptr?sim(p):null,ptr?simTrail(p):[])
  const d=g.getImageData(0,0,W,H).data,px=(x,y)=>{const i=(y*W+x)*4;return [d[i],d[i+1],d[i+2]]},b=px(1,1);bg=bg||b
  for(const [x,y] of [[W-2,1],[1,H-2],[W-2,H-2],[W/2,1],[1,H/2]]){const q=px(x,y);if(Math.abs(q[0]-b[0])+Math.abs(q[1]-b[1])+Math.abs(q[2]-b[2])>12)flat=false}
  for(let y=0;y<H;y+=2)for(let x=0;x<W;x+=2){const i=(y*W+x)*4;if(Math.abs(d[i]-b[0])+Math.abs(d[i+1]-b[1])+Math.abs(d[i+2]-b[2])>30){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}}}}catch{flat=false}
 const r={z:1,cx:400,cy:250,bg:bg?'rgb('+bg+')':'#fff'}
 if(flat&&x1>x0){const z=Math.min(1.45,.74/Math.max((x1-x0)/W,(y1-y0)/H,.05));if(z>1.12)Object.assign(r,{z,cx:(x0+x1)/2/W*800,cy:(y0+y1)/2/H*500})}
 fit.set(s.id,r);return r}
frame=function(c,s,p,point=null,hist=[],img=null){
 if(s.cat!=='motion'||s.pro)return baseFrame(c,s,p,point,hist,img)
 if(!point&&pointerScene(s)){point=sim(p);hist=simTrail(p)}
 if(c.width>640||(point&&!pointerScene(s)))return baseFrame(c,s,p,point,hist,img)
 const r=probe(s);if(r.z===1)return baseFrame(c,s,p,point,hist,img)
 const W=Math.round(c.width*r.z),H=Math.round(c.height*r.z);let o=c._zoomed
 if(!o||o.width!==W||o.height!==H){o=c._zoomed=document.createElement('canvas');o.width=W;o.height=H}
 baseFrame(o,s,p,point,hist,img)
 const g=c.getContext('2d');g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.filter='none'
 g.fillStyle=r.bg;g.fillRect(0,0,c.width,c.height)
 const ox=Math.max(0,Math.min(W-c.width,r.cx/800*W-c.width/2)),oy=Math.max(0,Math.min(H-c.height,r.cy/500*H-c.height/2))
 g.drawImage(o,-ox,-oy);g.restore()}
}
