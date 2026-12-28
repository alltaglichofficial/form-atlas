// ───────── v27: 메뉴 정리 ─────────
// 목업·게임 이펙트·캐릭터 모션은 빼고, 비슷한 메뉴는 한 메뉴로 합침. 합친 메뉴는 '전체'에서 섞어 보여 주고 위 단추로 종류를 고른다
const MENUS={
 ui:{all:'전체',kinds:['cells','reels','craft']},
 buttons:{all:'전체',kinds:['button','glass','surface','optic']},
 motions:{all:'전체',kinds:['motion','react']}}
const menuOf=k=>MENUS[k]?k:Object.keys(MENUS).find(m=>MENUS[m].kinds.includes(k))
{
 const X27=window.AtlasExtra
 for(const k of ['mockup','fx','actor'])delete types[k]
 for(const list of [db,allSources,wave2,picks])for(let i=list.length;i--;)if(list[i]?.cat==='fx')list.splice(i,1)
 types.cells[0]='릴스 장면';types.reels[0]='조작 UI';types.reels[2]='조작 UI · 36';types.craft[0]='제작 도구';types.craft[2]='제작 도구 · 24'
 types.button[0]=types.button[2]='기본 버튼'
 types.ui=['UI','layout-grid','UI','바로 눌러 보는 화면 요소와 릴스 장면, 제작 도구를 한곳에 모았어요. 이름을 누르면 설정과 코드가 열려요.']
 types.buttons=['버튼','mouse-pointer-click','버튼','기본·유리·표면 효과·광학 버튼을 한곳에 모았어요. 직접 눌러 보고, 이름을 누르면 코드와 설정이 열려요.']
 types.motions=['웹 모션·컴포넌트','move','웹 모션 · 컴포넌트','움직임 소스와 리액트 컴포넌트를 함께 모았어요. 카드에서 바로 써 보고, 이름을 눌러 코드를 가져가세요.']
 const first=['ui','buttons','motions'],t={}
 for(const k of ['home',...first,...Object.keys(types)])t[k]??=types[k]
 for(const k of Object.keys(types))delete types[k];Object.assign(types,t)
 const size={cells:()=>collection.entries.length,reels:()=>reels.ui.length,craft:()=>24,react:()=>X27?.counts.react||0}
 const count=k=>MENUS[k]?MENUS[k].kinds.reduce((n,x)=>n+count(x),0):size[k]?size[k]():db.filter(o=>o.cat===k).length

 // 합친 버튼 목록은 네 종류를 번갈아 놓는다 (v12 grid가 이 목록을 씀)
 window.__menuPool=k=>{
  if(k==='motions')return db.filter(o=>o.cat==='motion')
  if(k!=='buttons')return null
  const isNew=o=>+wave2.includes(o),rows=['optic','button','surface','glass'].map(c=>db.filter(o=>o.cat===c).sort((a,b)=>isNew(b)-isNew(a))),out=[]
  for(let i=0;rows.some(r=>i<r.length);i++)for(const r of rows)if(r[i])out.push(r[i])
  return out}

 // 왼쪽 메뉴 묶음. 제목을 누르면 접히고, 접어도 지금 보는 메뉴는 남겨 둔다
 const BUNDLES=[['3D',['object','wear','place','game','mini','pbr','light','scene','hdri','text3d','camera']],['웹',['ui','buttons','motions','icon']],['디자인',['posts','board','wrap','frame','textfx','gradient','sticker','guide','fabric']],['',['audio','recent','fav']]]
 let folded=[];try{folded=JSON.parse(localStorage.getItem('atlas-folded'))||[]}catch{}
 function bundle(p,by,now){
  const rest=new Set(p.children)
  for(const [name,keys] of BUNDLES){
   const items=keys.map(k=>types[k]&&by[types[k][0]]).filter(b=>b&&rest.has(b));if(!items.length)continue
   const g=el(p,'div','navG');items.forEach(b=>rest.delete(b))
   if(name){g.setAttribute('role','group');g.setAttribute('aria-label',name)
    const h=btn(g,name,()=>{folded=folded.includes(name)?folded.filter(x=>x!==name):[...folded,name];try{localStorage.setItem('atlas-folded',JSON.stringify(folded))}catch{}paint()},'navH');h.insertAdjacentHTML('beforeend','<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>')
    const paint=()=>{const shut=folded.includes(name);h.setAttribute('aria-expanded',!shut);items.forEach(b=>b.hidden=shut&&!b.classList.contains('sel'))};paint()}
   g.append(...items)}
  if(rest.size)p.lastElementChild.prepend(...rest)}

 const nav26=nav
 nav=function(){nav26.apply(this,arguments)
  const p=$('nav'),by={};for(const b of p.children){const n=b.querySelector('small')?.textContent||'';by[b.textContent.slice(0,b.textContent.length-n.length).trim()]=b}
  const cur=menuOf(tab)
  for(const k in types){const b=by[types[k][0]];if(!b)continue
   if(menuOf(k)&&!MENUS[k]){b.remove();continue}
   if(MENUS[k]){b.querySelector('small').textContent=count(k);b.classList.toggle('sel',cur===k)}}
  bundle(p,by,cur||tab)}

 // 종류 고르기 줄
 const bar=document.createElement('div');bar.id='kinds';bar.setAttribute('role','group');bar.setAttribute('aria-label','종류');$('filters').before(bar)
 const jump=k=>{const q=$('query').value;go(k);if(q){$('query').value=q;query=q.trim().toLowerCase();grid()}}
 function kinds(){const m=menuOf(tab);bar.replaceChildren();bar.hidden=!m;$('filters').hidden=!!MENUS[tab];if(!m)return
  for(const k of [m,...MENUS[m].kinds]){const b=btn(bar,k===m?MENUS[m].all:types[k][0],()=>jump(k),k===tab?'on':'');b.setAttribute('aria-pressed',k===tab);el(b,'small','',count(k))}}

 function uiAll(){
  const p=$('grid'),secs=[];let hits=0
  for(const [k,n] of [['reels',12],['craft',24]]){reels.list(k);const cards=[...p.querySelectorAll('.gCard')];if(!cards.length)continue
   hits+=cards.length
   const s=document.createElement('section');s.className='cSec';const h=el(s,'div','cHead');el(h,'strong','',types[k][0]+'　'+cards.length)
   const ctl=el(h,'div','cCtl');if(!query)btn(ctl,'모두 보기',()=>jump(k),'compareC')
   const g=el(s,'div','cTiles uiTiles');g.append(...(query?cards:cards.slice(0,n)));secs.push(s)}
  collection.list()
  // '릴스 장면'에서 골라 둔 영상·주제가 남아 있으면 풀고 전체를 보여 줌
  const f=$('filters'),sel=f.querySelector('select')
  if(sel&&(sel.value||!f.querySelector('button').classList.contains('on'))){const q=$('query').value,l=query;[...f.querySelectorAll('button')].pop().click();$('query').value=q;query=l;collection.list()}
  const n=+($('heading').textContent.match(/\d+$/)||[0])[0];if(!n&&secs.length)p.replaceChildren()
  p.prepend(...secs)
  $('heading').textContent=query?'검색 결과 '+(n+hits):types.ui[2];$('desc').textContent=types.ui[3]}

 function addReact(){if(!X27)return
  const p=$('grid'),box=document.createElement('div'),dummy=()=>document.createElement('div')
  X27.list('react',{grid:box,filters:dummy(),more:dummy(),heading:dummy(),desc:dummy(),types,query,say:m=>say(m)})
  const cards=[...box.querySelectorAll('.xReact')];if(!cards.length)return
  p.querySelector('.emptyState')?.remove()
  const base=[...p.children];cards.forEach((c,i)=>{const at=base[i*2+2];at?at.before(c):p.append(c)})
  if(query)$('heading').textContent='검색 결과 '+(filtered.length+cards.length)
  $('more').textContent='더 보기　'+(limit+cards.length)+' / '+(filtered.length+cards.length)}

 const grid26=grid
 grid=function(){
  $('grid').classList.remove('mixed')
  if(tab==='ui'){X27?.cleanup();uiAll();kinds();return}
  const r=grid26.apply(this,arguments)
  if(tab==='motions')addReact();if(MENUS[tab])$('grid').classList.add('mixed')
  kinds();return r}
 nav();grid()
}
