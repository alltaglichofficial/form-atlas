// ───────── v15: 캐릭터 모션(타격 전용) · 게임 이펙트 스킬 · 사이드바 정리 ─────────
(()=>{
const X=window.AtlasExtra
if(!X)return
const ML=typeof motionLab!=='undefined'&&motionLab.moves?motionLab:null

// 1. 캐릭터 모션: 때리기·맞기 동작만
types.actor=['캐릭터 모션','move','캐릭터 모션 · '+X.counts.actor,'때리고 맞는 동작만 모았어요.']

// 2. 게임 이펙트: 소환·공간·원소·시간·환영·버프·자연 스킬 (캐릭터 없이 효과만)
const SKG=['소환','공간','원소','시간','환영','버프','자연 스킬']
const skills=[]
// 캐릭터 몸이 곧 효과인 기술(통나무·분신·꽃잎 이동·역행·은신)은 제외
const BODY=[8,9,11,32,35]
if(ML)ML.moves.forEach((m,i)=>{if(i<8||BODY.includes(i))return;const h=m[0].split(' · ')[0];const g=(i<16||h==='자연')?'자연 스킬':h;if(SKG.includes(g))skills.push({i,g})})
const isSkill=()=>tab==='fx'&&SKG.includes(group)
window.__skillsRefresh=()=>{if(isSkill())grid()}
function skillChips(){
 const row=$('filters');if(!row)return
 const sample=row.querySelector('button')
 const wrap=document.createElement('span');wrap.className='xSkillChips';wrap.style.display='contents'
 for(const g of SKG){const n=skills.filter(s=>s.g===g).length;if(!n)continue
  const b=document.createElement('button');b.type='button';b.className=sample?sample.className.replace(/\b(on|sel|active)\b/g,'').trim():'';if(group===g)b.classList.add('on');b.setAttribute('aria-pressed',group===g)
  b.textContent=g+' '+n;b.onclick=()=>{group=g;limit=48;grid()};wrap.append(b)}
 const first=row.querySelector('button');first&&first.nextSibling?row.insertBefore(wrap,first.nextSibling):row.append(wrap)
 if(isSkill())row.querySelectorAll('button').forEach(b=>{if(!wrap.contains(b))b.classList.remove('on','sel','active')})
}
function skillList(){
 const p=$('grid');p.replaceChildren();p.className='gList';$('more').hidden=true
 $('heading').textContent='게임 이펙트 · '+group;$('desc').textContent='캐릭터 없이 효과만 보여요. 열어서 캐릭터를 켜면 시전 동작과 함께 볼 수 있고, 투명 PNG 시트와 게임용 코드로 저장할 수 있어요.'
 const q=(query||'').toLowerCase().split(/\s+/).filter(Boolean)
 for(const {i,g} of skills){if(g!==group)continue;const a=ML.moves[i];if(!q.every(w=>a.join(' ').toLowerCase().includes(w)))continue
  const b=document.createElement('button');b.className='gCard robotCard';b.type='button';const c=document.createElement('canvas');c.width=800;c.height=480;b.append(c)
  try{ML.paint(c,i,a[4])}catch(e){console.warn(e)}
  const s=document.createElement('strong');s.textContent=a[0].replace(/^[^·]+·\s*/,'');const sm=document.createElement('small');sm.textContent=a[1]+'   ·   '+Math.round(a[3]*100/ML.opts[i].speed)+' ms';b.append(s,sm)
  b.onclick=()=>ML.edit(i)
  let hov=0;b.onpointerenter=()=>{const st=performance.now(),id=++hov;const step=now=>{if(id!==hov||!b.isConnected)return;ML.paint(c,i,(now-st)*ML.opts[i].speed/100/a[3]%1.32);requestAnimationFrame(step)};requestAnimationFrame(step)}
  b.onpointerleave=()=>{hov++;ML.paint(c,i,a[4])}
  p.append(b)}
 if(!p.children.length){const e=document.createElement('p');e.textContent='조건에 맞는 이펙트가 없습니다.';p.append(e)}
}

// 3. 사이드바: 엄선·고품질·전체와 추천 컬렉션을 없애고 '신규'만 남김
function sidebar(){
 const seg=$('curate')&&$('curate').parentElement;if(seg)seg.hidden=true
 if(tab==='home')document.querySelectorAll('#filters button').forEach(b=>{if(b.textContent.startsWith('캐릭터 모션'))b.remove()})
 const f=$('fresh');if(f){f.textContent='신규';f.classList.toggle('on',tab==='home');f.setAttribute('aria-pressed',tab==='home')
  f.onclick=()=>{go('home');newOnly=true;grid();nav()}}
}

const navPrev=nav
nav=function(){navPrev.apply(this,arguments)
 const bs=[...$('nav').children]
 const home=bs.find(b=>b.textContent.trim().startsWith(types.home[0]));if(home)home.remove()
 const act=bs.find(b=>b.textContent.trim().startsWith(types.actor?.[0]));if(act){const n=act.querySelector('small');if(n)n.textContent=X.counts.actor}
 const fx=bs.find(b=>b.textContent.trim().startsWith(types.fx?.[0]));if(fx&&skills.length){const n=fx.querySelector('small');if(n&&/^\d+$/.test(n.textContent))n.textContent=db.filter(o=>o.cat==='fx').length+skills.length}
 sidebar()}

const gridPrev=grid
grid=function(){
 if(tab==='home'&&!newOnly)newOnly=true
 if(tab==='actor'){X.cleanup();X.list('actor',{grid:$('grid'),filters:$('filters'),more:$('more'),heading:$('heading'),desc:$('desc'),types,query,say:m=>say(m),clearQuery:()=>{query=$('query').value=''}});sidebar();return}
 const r=gridPrev.apply(this,arguments)
 if(tab==='fx'&&ML){if(isSkill())skillList();skillChips()}
 sidebar();return r}

if(tab==='home'){newOnly=true}
nav();grid()
})();
