// ───────── v25: 원단·패턴 · 목업 · 글자 효과 · 그라디언트 · 스티커 탭 ─────────
(()=>{
const X=window.AtlasExtra
if(!X||!X.counts.fabric)return
const C=X.counts,NEW={
 fabric:['원단 · 패턴',types.pbr[1],'원단 · 패턴 · '+C.fabric,'체크부터 조각보까지 이음매 없이 반복되는 무늬와 실제 직물 결이에요. 색을 바꾸고 쿠션·티셔츠·커튼에 입혀 본 뒤 인쇄용 타일이나 3D 소재로 가져가세요.'],
 mockup:['목업',null,'목업 · '+C.mockup,'직접 렌더한 제품 사진에 내 디자인을 얹어요. 주름과 그림자, 유약의 반사까지 디자인을 따라갑니다.'],
 textfx:['글자 효과',null,'글자 효과 · '+C.textfx,'글자를 직접 써넣으면 크롬·자수·네온·금박으로 바뀌어요. 배경 없는 PNG로도 저장돼요.'],
 gradient:['그라디언트',null,'그라디언트 배경 · '+C.gradient,'메시·오로라·크롬·망점까지, 웹과 포스터에 쓰는 배경을 색만 바꿔 4K로 저장하세요.'],
 sticker:['스티커 · 도형',null,'스티커 · 도형 · '+C.sticker,'배지와 라벨, Y2K 도형을 벡터로 저장해요. 글자와 색을 바꾸고 칼선 스티커로도 만들 수 있어요.']}
const pick=(...a)=>a.find(n=>icons[n])||types.home[1]
NEW.fabric[1]=pick('swatch-book','shirt','grid-3x3');NEW.mockup[1]=pick('package','shopping-bag','box');NEW.textfx[1]=pick('type','case-sensitive','a-large-small');NEW.gradient[1]=pick('blend','palette','droplet');NEW.sticker[1]=pick('sticker','badge','star')
if(!C.mockup)delete NEW.mockup
{const t={};for(const [k,v] of Object.entries(types)){t[k]=v
 if(k==='pbr')t.fabric=NEW.fabric
 if(k==='frame'){if(NEW.mockup)t.mockup=NEW.mockup;t.textfx=NEW.textfx;t.gradient=NEW.gradient;t.sticker=NEW.sticker}}
 for(const k in NEW)t[k]??=NEW[k]
 for(const k of Object.keys(types))delete types[k];Object.assign(types,t)}
// 원단을 3D 소재 화면으로 넘김: 임시 소재 하나를 만들어 연다
const base=allSources.find(o=>o.cat==='pbr'&&/fabric|linen|cotton|denim/i.test(o.id)&&o.files?.length===3&&!o.fur)||allSources.find(o=>o.cat==='pbr'&&o.files?.length===3)
function open3d(d){const s={...structuredClone(Object.fromEntries(Object.entries(base).filter(([,v])=>typeof v!=='function'&&!(v instanceof Node))))}
 const key='pbr-'+d.id;Object.assign(s,{key,id:d.id,name:d.name,label:d.name,files:d.files,group:'섬유·종이',tile:3,metal:0,rise:0,proc:undefined,v18:undefined,worn:undefined,desc:d.desc,note:d.desc,fresh:false})
 const at=allSources.findIndex(o=>o.key===key);if(at<0)allSources.push(s);else allSources[at]=s
 const saved=window.__maps24;saved?.edits.delete(key)
 document.querySelector('.xStudio .xBack')?.click();openItem(s);say('3D 소재로 열었어요. 모델을 바꾸거나 GLB로 저장할 수 있어요')}
const ctx=()=>({grid:$('grid'),filters:$('filters'),more:$('more'),heading:$('heading'),desc:$('desc'),types,query,say:m=>say(m),clearQuery:()=>{query=$('query').value=''},isOn:k=>tab===k,open3d:base?open3d:null})
const navPrev=nav
nav=function(){navPrev.apply(this,arguments);for(const b of $('nav').children){const n=b.querySelector('small');if(!n)continue;for(const k in NEW)if(b.textContent.trim().startsWith(NEW[k][0]))n.textContent=C[k]}}
// 렌더한 예시 사진은 처음 필요할 때 한 번만 읽고, 다 읽히면 목록을 다시 그림
const photoTabs=['wrap','frame','posts','guide','cells','reels'];let asked=false
const gridPrev=grid
grid=function(){if(photoTabs.includes(tab)&&!asked&&!X.shotsReady()){asked=true;X.loadShots().then(()=>{if(photoTabs.includes(tab)&&!document.querySelector('.xDlg'))grid()})}
 if(NEW[tab]){X.cleanup();X.list(tab,ctx());nav();return}
 return gridPrev.apply(this,arguments)}
nav();if(NEW[tab]||photoTabs.includes(tab))grid()
})();
