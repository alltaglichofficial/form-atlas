// ───────── v34: 유리 버튼 뒤 배경을 사진으로, 무늬대로 실제 굴절 + 새 유리 12종 ─────────
{
// 버튼 안쪽 렌즈: 화면 좌표마다 뒤 배경을 어디서 가져올지 그림으로 만들어 backdrop-filter에 건다. 저장한 코드에도 그대로 들어간다
function glassLens(b,o){
 // 배경 굴절은 크로미엄 계열만 지원. 다른 브라우저는 흐림과 무늬만 보인다
 if(!/Chrom(e|ium)\//.test(navigator.userAgent))return
 const NS='http://www.w3.org/2000/svg',id='lens'+Math.random().toString(36).slice(2,9),svg=document.createElementNS(NS,'svg');svg.setAttribute('width',0);svg.setAttribute('height',0);svg.style.cssText='position:absolute;width:0;height:0';b.parentNode.append(svg)
 const {sin,cos,abs,max,min,hypot,floor,round,sqrt}=Math,h2=(x,y)=>{const v=sin(x*127.1+y*311.7)*43758.5453;return v-floor(v)}
 const cell=(x,y,p,j)=>{let best=1e9,X=0,Y=0,cx=floor(x/p),cy=floor(y/p);for(let a=-1;a<2;a++)for(let c=-1;c<2;c++){const u=(cx+a+.5+(h2(cx+a,cy+c)-.5)*j)*p,v=(cy+c+.5+(h2(cy+c,cx+a+9)-.5)*j)*p,d=hypot(x-u,y-v);if(d<best){best=d;X=x-u;Y=y-v}}return [X,Y,best]}
 const vn=(x,y)=>{const X=floor(x),Y=floor(y),u=x-X,v=y-Y,s=u*u*(3-2*u),t=v*v*(3-2*v),a=h2(X,Y),c=h2(X+1,Y),d=h2(X,Y+1),e=h2(X+1,Y+1);return a+(c-a)*s+(d-a)*t+(a-c-d+e)*s*t}
 const saw=(v,p)=>((v%p+p)%p)/p*2-1
 // 무늬별 기울기 (가로, 세로), -1부터 1까지
 const relief={
  reed:(x,y,p)=>[saw(x,p),0],blind:(x,y,p)=>[0,saw(y,p)],
  dots:(x,y,p)=>{const u=saw(x,p),v=saw(y,p),d=hypot(u,v);return d<.96?[u*1.2,v*1.2]:[0,0]},
  hex:(x,y,p)=>{const q=p*1.732;let u=((x%p)+p)%p-p/2,v=((y%q)+q)%q-q/2,s=(((x+p/2)%p)+p)%p-p/2,t=(((y+q/2)%q)+q)%q-q/2;if(s*s+t*t<u*u+v*v){u=s;v=t}return [u/p*2,v/p*2]},
  ring:(x,y,p,w,h)=>{const u=x-w*.3,v=y-h*.45,d=hypot(u,v)||1,s=sin(d*6.283/p);return [u/d*s,v/d*s]},
  facet:(x,y,p)=>{const a=saw(x*.85+y*.53,p)>0?1:-1,c=saw(-x*.85+y*.53,p)>0?1:-1;return [(a-c)*.5,(a+c)*.5]},
  wave:(x,y,p)=>{const f=6.283/p;return [cos(x*f*.42+sin(y*f*.7)*1.6)*.7,sin(y*f+sin(x*f*.33)*2.1)]},
  hammer:(x,y,p)=>{let u=0,v=0;const X=floor(x/p),Y=floor(y/p);for(let a=-2;a<3;a++)for(let c=-2;c<3;c++){const m=X+a,n=Y+c,dx=(x-(m+.5+(h2(m,n)-.5)*.7)*p)/p,dy=(y-(n+.5+(h2(n,m+9)-.5)*.7)*p)/p,e=Math.exp(-(dx*dx+dy*dy)*5)*3.4;u+=dx*e;v+=dy*e}return [u,v]},
  drops:(x,y,p)=>{const c=cell(x,y,p,.9),r=p*(.2+.24*h2(floor((x-c[0])/2),floor((y-c[1])/2)));return c[2]<r?[c[0]/r*1.5,c[1]/r*1.5]:[0,0]},
  frost:(x,y,p)=>[(vn(x/p*3,y/p*3)-.5)*2.4,(vn(x/p*3+40,y/p*3+7)-.5)*2.4],
  bone:(x,y,p)=>{const k=floor(x/p)&1;return [k?.7:-.7,saw(y+(k?x:-x),p)]},
  scale:(x,y,p)=>{let v=0,u=0;for(let j=0;j<2;j++){const row=floor(y/(p/2))+j,X=x-(row&1?p/2:0),a=((X%p)+p)%p-p/2,c=y-(row+1)*p/2;if(hypot(a,c)<p/2||j){u=a/p*2;v=c/p*2;break}}return [u,v]},
  brick:(x,y,p,w,h)=>{const q=h/2,k=floor(y/q)&1,u=saw(x+(k?p/2:0),p),v=saw(y,q),e=t=>abs(t)>.62?(t>0?1:-1)*((abs(t)-.62)/.38):0;return [e(u)+u*.16,e(v)+v*.16]},
  swirl:(x,y,p,w,h)=>{const u=x-w/2,v=(y-h/2)*1.6,d=hypot(u,v),a=2.6*Math.exp(-d/p);return [-v/(d+8)*a,u/(d+8)*a]},
  crack:(x,y,p)=>{const k=[x*.93-y*.37>62,x*.4+y*.92>70,x*.86+y*.5>150].reduce((n,v,j)=>n+(v?1<<j:0),0);return [(h2(k,3)-.5)*2,(h2(k,8)-.5)*2]},
  lens:(x,y,p,w,h)=>[(x/w*2-1),(y/h*2-1)],dish:(x,y,p,w,h)=>[-(x/w*2-1),-(y/h*2-1)],
  arch:(x,y,p,w,h)=>{const u=x-w*.52,v=y-h*1.2,d=hypot(u,v)||1,s=saw(d,p);return [u/d*s,v/d*s]},
  two:(x,y,p,w,h)=>{const u=saw(x,w/2),v=y/h*2-1;return [u,v]}
 }[o.relief]||(()=>[0,0])
 let W=0,H=0
 const build=()=>{const w=round(b.offsetWidth),h=round(b.offsetHeight);if(!w||!h||w===W&&h===H)return;W=w;H=h
  const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),d=g.createImageData(w,h),r=min(h/2,parseFloat(getComputedStyle(b).borderRadius)||0),E=max(2,h*o.edge/100),per={lens:0,dish:0,two:0,swirl:0,crack:0,brick:0}[o.relief]===0?9:1.5*o.pitch/o.scale,k=min(o.depth/100,per),L=o.scale*(1+o.split/100)/2
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const X=x+.5-w/2,Y=y+.5-h/2,qx=abs(X)-w/2+r,qy=abs(Y)-h/2+r,ox=max(qx,0),oy=max(qy,0),l=hypot(ox,oy),D=r-l-min(max(qx,qy),0)
   let nx,ny;if(l>.01){nx=ox/l*(X<0?-1:1);ny=oy/l*(Y<0?-1:1)}else if(qx>qy){nx=X<0?-1:1;ny=0}else{nx=0;ny=Y<0?-1:1}
   const t=max(0,1-D/E),m=o.edge?(1-sqrt(max(0,1-t*t)))*o.rim/100:0,q=relief(x,y,o.pitch,w,h),i=(y*w+x)*4
   // 버튼 바깥은 읽을 수 없으므로 안쪽에서만 가져오게 묶음
   const vx=max((x-w+2)/L,min((x-1)/L,nx*m+q[0]*k)),vy=max((y-h+2)/L,min((y-1)/L,ny*m+q[1]*k))
   d.data[i]=128-max(-1,min(1,vx))*127;d.data[i+1]=128-max(-1,min(1,vy))*127;d.data[i+2]=128;d.data[i+3]=255}
  g.putImageData(d,0,0);const S=o.scale,p=S*o.split/100,one=(n,s,m)=>'<feDisplacementMap in="SourceGraphic" in2="m" scale="'+s+'" xChannelSelector="R" yChannelSelector="G" result="d'+n+'"/><feColorMatrix in="d'+n+'" values="'+m+'" result="c'+n+'"/>'
  svg.innerHTML='<filter id="'+id+'" x="0" y="0" width="'+w+'" height="'+h+'" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feImage href="'+c.toDataURL()+'" x="0" y="0" width="'+w+'" height="'+h+'" preserveAspectRatio="none" result="m"/>'+(p?one(1,S+p,'1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0')+one(2,S,'0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0')+one(3,S-p,'0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0')+'<feBlend in="c1" in2="c2" mode="screen" result="e"/><feBlend in="e" in2="c3" mode="screen"/>':'<feDisplacementMap in="SourceGraphic" in2="m" scale="'+S+'" xChannelSelector="R" yChannelSelector="G"/>')+'</filter>'
  b.style.backdropFilter='url(#'+id+') blur('+o.blur+'px) saturate('+o.sat+'%)'}
 build();new ResizeObserver(build).observe(b)
}
const SCENE=['단색 줄무늬','감귤','향수','튤립','거실 벽','커피','수영장','모래 언덕','노을 바다','비 오는 밤','아치 조형','산 능선','고양이','어항 선반','창가 화분','옷가게','까치','눈밭 여우','닭장 앞마당'],KEY=['','citrus','perfume','tulip','wall','coffee','pool','dune','coast','night','shapes','dusk','cat','shelf','plants','shop','magpie','fox','farm']
// 사진에서 버튼이 놓일 자리 (확대 %, 가로 %, 세로 %)
const AT={citrus:[150,30,40],perfume:[170,46,50],tulip:[150,40,20],wall:[165,80,40],coffee:[170,78,45],pool:[165,78,50],dune:[135,60,55],coast:[130,70,60],night:[130,30,40],shapes:[150,50,45],dusk:[125,50,60],cat:[160,50,38],shelf:[150,22,55],plants:[160,42,40],shop:[165,15,60],magpie:[150,40,45],fox:[150,40,35],farm:[165,45,45]}
// 이름별: 장면, 굴절 무늬, 간격, 무늬 깊이, 가장자리 폭, 색 번짐, 흐림, 불투명도
const D='#132041',L='#ffffff',CFG={
'이중 돔':['shapes','two',0,62,20,12,.4,8,D],'사선 컷':['citrus','facet',60,46,22,18,.6,10,D],'유리 구슬':['tulip','dots',13,90,18,10,.2,8,D],'벌집 유리':['shop','hex',19,80,18,8,.3,14,D],'물수제비':['pool','ring',22,62,20,12,.3,8,L],'다이아 컷':['night','facet',26,70,20,26,.2,6,L],'금 간 유리':['wall','crack',0,58,16,16,.3,10,D],'철망 유리':['farm','hammer',9,30,16,4,.8,14,D],'물방울 맺힘':['night','drops',21,95,18,10,.5,6,L],'스테인드글라스':['dune','',0,0,14,0,2,10,D],
'오로라':['dusk','wave',46,34,22,16,1.6,6,D],'솜사탕':['coast','',0,0,34,20,2.4,8,D],'초록 병유리':['plants','hammer',30,34,34,10,.5,6,L],'노을 유리':['coast','',0,0,30,14,1.4,6,L],'네온 테두리':['night','',0,0,30,24,1,6,L],'젤리':['citrus','lens',0,44,44,14,.3,10,D],'금테 유리':['coffee','',0,0,26,8,2.2,12,L],'눌린 유리':['dune','dish',0,52,26,8,.5,8,D],
'성에 낀 유리':['fox','frost',9,44,16,6,1.2,24,D],'기포 유리':['shelf','drops',12,80,18,8,.3,10,D],'물결 유리':['tulip','wave',26,64,18,14,.3,8,D],'넓은 골유리':['perfume','reed',18,96,14,10,.2,8,D],'헤링본 유리':['shop','bone',18,56,16,8,.3,14,D],'부채 무늬 유리':['pool','scale',28,70,16,10,.3,12,D],'창호 문살':['plants','frost',5,20,0,0,3,46,D],'호박 유리':['perfume','lens',0,24,36,10,.6,6,L],'코발트 유리':['fox','lens',0,24,36,10,.6,6,L],'장미 유리':['tulip','lens',0,24,36,12,.6,6,L],'청자 유리':['wall','hammer',26,22,34,8,.8,8,D],'먹 번짐':['magpie','',0,0,24,6,1.2,24,D],
'두 겹 색유리':['dune','two',0,40,24,10,.6,6,L],'기름막 유리':['night','wave',34,30,24,24,1,6,L],'납땜 테두리':['plants','hammer',22,30,12,6,.6,12,D],'깎은 모서리':['perfume','brick',400,70,34,20,.2,6,D],'구리 테이프':['tulip','hammer',34,24,16,6,.4,10,D],'빛 도는 테두리':['dusk','',0,0,34,18,1,8,D],
'오목 렌즈':['cat','dish',0,90,20,10,.2,6,D],'블라인드':['wall','blind',12,96,12,8,.3,10,D],'결정 프레임':['shapes','facet',40,52,26,26,.2,8,D],'조약돌':['citrus','hammer',24,92,20,10,.2,8,D],'안개 유리':['farm','frost',12,26,20,4,3.4,24,D],'아치 굴절':['shapes','arch',18,84,16,12,.2,8,D]}
const KIND={'빛을 따라가는 유리':['citrus','lens',0,36,42,18,.2,6,D],'서리 유리':['plants','frost',6,30,18,4,4,24,D],'프리즘 테두리':['coffee','',0,0,46,60,.4,6,L],'세로 골유리':['magpie','reed',9,96,12,10,.2,10,D],'거울 반사':['night','',0,0,40,14,1.4,4,L],'오팔 유리':['coast','wave',40,26,30,30,1.6,12,D],'스모크 글라스':['dune','lens',0,20,34,10,1.2,20,L],'볼록 렌즈':['tulip','lens',0,96,46,14,0,2,D]}
const put=(s,c)=>{s.scene=KEY.indexOf(c[0]);s.relief=c[1];s.pitch=c[2]||20;s.refract=c[3];s.edge=c[4];s.split=c[5];s.blur=c[6];s.alpha=c[7];s.ink=c[8];s.viewZoom=2.5}
const list=db.filter(s=>s.cat==='glass');for(const s of list)put(s,CFG[s.name]||KIND[s.name]||['citrus','lens',0,30,36,12,.5,8,D])
// 새 유리
const base={...buttons[32],kind:'shine',minWidth:164,height:60,color:'#f7fbff',shape:0},glow='radial-gradient(90px at var(--x) var(--y),#ffffff66,transparent)'
;[['렌즈','리퀴드 글래스','Liquid glass','droplet',glow,'border-color:#ffffff9c;box-shadow:inset 1.5px 1.5px 1px #ffffffd9,inset -1px -1px 1px #ffffff80,inset 0 0 14px #ffffff2e,0 12px 26px #0b16273d;',0,['citrus','',0,0,62,20,0,3,D]],
['렌즈','확대경','Magnifier','search','radial-gradient(70% 60% at 30% 0%,#ffffff85,transparent 60%)','border:3px solid #e9d6a5;box-shadow:inset 0 0 12px #0005,0 0 0 1.5px #7a5a22,0 12px 20px #1b120640;',0,['shelf','lens',0,100,26,10,0,2,D]],
['렌즈','소용돌이 유리','Swirl','tornado',glow,'',0,['shapes','swirl',34,90,24,16,0,5,D]],
['렌즈','프리즘 분산','Dispersion','triangle','linear-gradient(118deg,transparent 30%,#ffffff57 42%,transparent 54%)','border-color:#ffffffb5;',2,['night','lens',0,54,56,48,0,3,L]],
['무늬','유리 벽돌','Glass block','brick-wall','repeating-linear-gradient(90deg,#ffffff8f 0 1.5px,transparent 2.5px 38.5px,#0d2a3638 39.5px 41px)','border-color:#ffffffb0;border-radius:6px;',3,['shop','brick',41,96,14,10,.2,10,D]],
['무늬','망치 자국 유리','Hammered','hammer','radial-gradient(circle at 20% 0%,#ffffff4d,transparent 60%)','',2,['coffee','hammer',22,110,16,10,.1,8,L]],
['무늬','빗물 맺힌 창','Rainy pane','cloud-drizzle','linear-gradient(180deg,#ffffff1c,#0a182330)','',2,['night','drops',17,130,14,12,1.6,5,L]],
['무늬','잔물결 유리','Fine ripple','waves','linear-gradient(170deg,#ffffff52,transparent 50%)','',0,['coast','wave',13,86,18,10,.2,6,D]],
['무늬','굵은 골유리','Wide flute','align-justify','repeating-linear-gradient(90deg,#ffffff70 0 1px,#ffffff1a 6px,transparent 14px,#10263a2e 25px,#10263a4d 27px,#ffffff70 28px)','border-radius:10px;',2,['tulip','reed',28,110,10,14,0,8,D]],
['무늬','모래 분사 띠','Sandblasted band','rows-3','linear-gradient(180deg,transparent 24%,#ffffff9e 24.5% 75.5%,transparent 76%)','border-color:#ffffffc4;',2,['plants','',0,0,34,8,.2,4,D]],
['색유리','먹색 유리','Ink glass','moon','linear-gradient(180deg,#1a24305c,#0b1118b8)','border-color:#ffffff4a;',0,['dusk','lens',0,40,46,18,.6,4,L]],
['색유리','감귤 젤','Citrus gel','citrus','linear-gradient(180deg,#ffd45e66,#f7871f96 80%,#ffe3a3a8)','border-color:#ffe9bd;',0,['tulip','lens',0,60,50,14,.2,6,'#4a1d05']]
].forEach(([group,name,label,icon,film,rim,shape,c],j)=>{const s=add('glass',{...base,id:'real-'+j,name,label,film,rim,group,shape,icon:icons[icon]?icon:'sparkles'});put(s,c);register(s);allSources.push(s);wave2.push(s)})
const X=()=>window.AtlasExtra,safe=()=>{try{return JSON.parse(document.getElementById('shotData').textContent)}catch{return {}}};let urls=null
const plain=glassBg
glassBg=function(s,out){const k=KEY[s.scene];if(!k)return plain(s);const [z,x,y]=AT[k];let u=(urls??=safe())[k];if(!u)return plain(s)
 // 저장할 때는 사진을 줄여 파일 안에 담는다
 if(out){const c=document.createElement('canvas');c.width=1080;c.height=720;const g=c.getContext('2d'),im=X().photo('@'+k,1200,800);g.drawImage(im,0,0,1080,720);u=c.toDataURL('image/webp',.82)}
 return `${s.back} url("${u}") ${out?'50% 50%/cover':`${x}% ${y}%/${z}% auto`} no-repeat`}
const make=makeControl
makeControl=function(s,...a){const r=make(s,...a);if(s.cat!=='glass'||!(s.refract>0||s.edge>0))return r;const id=r.mark.match(/id="([^"]+)"/)[1],o={relief:s.relief||'',pitch:s.pitch||20,depth:s.refract||0,edge:s.edge||0,rim:100,split:s.split||0,scale:Math.round((s.height||58)*.72),blur:s.blur||0,sat:135}
 // 글자 뒤만 글자색과 반대로 살짝 받쳐서, 무늬가 세도 읽히게
 const h=/^#([0-9a-f]{6})/i.exec(s.ink||'')?.[1]||'132041',dark=.3*parseInt(h.slice(0,2),16)+.59*parseInt(h.slice(2,4),16)+.11*parseInt(h.slice(4),16)<128,q='#'+id+' .main',halo=dark?'#ffffff':'#0b1420'
 r.css+=`${q}>span,${q}>svg{z-index:1}${q}>span{overflow:visible;text-shadow:0 0 1px ${halo}cc,0 0 5px ${halo}${dark?'e6':'b3'},0 0 12px ${halo}${dark?'b3':'80'}}${q}>svg{position:relative;filter:drop-shadow(0 0 1.5px ${halo}cc) drop-shadow(0 0 5px ${halo}99)}`+(s.refract>=40||s.split>=60?`${q}::before{content:"";position:absolute;inset:14% 10%;border-radius:99px;background:${halo}${dark?'6b':'52'};filter:blur(9px);pointer-events:none}`:'')
 r.js+=`\n;(${glassLens})(document.querySelector('#${id} .main'),${JSON.stringify(o)})`;return r}
const filesPrev=controlFiles
controlFiles=function(s){if(s.cat!=='glass')return filesPrev(s);const f=filesPrev(s);f['index.html']=f['index.html'].replace('background:'+glassBg(s),()=>'background:'+glassBg(s,true));return f}
const openPrev=openItem
openItem=function(s,...a){if(s?.cat==='glass'&&KEY[s.scene])X()?.loadShots?.();return openPrev(s,...a)}
window.__glass34={SCENE,RELIEF:['','lens','dish','reed','blind','dots','hex','ring','facet','wave','hammer','drops','frost','bone','scale','brick','swirl','crack','arch','two'],NAME:['무늬 없음','볼록','오목','세로 골','가로 골','구슬','벌집','동심원','다이아','물결','망치 자국','물방울','서리','헤링본','비늘','벽돌','소용돌이','금','아치','두 겹 돔']}
}
