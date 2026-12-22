// ── 4단계 새 기능 (v12 런타임 안에 삽입됨: $, apply 등 같은 스코프)

// 최근 본 소스
const RK='atlas-recent'
let recent=[];try{recent=JSON.parse(localStorage.getItem(RK))||[]}catch{}
window.recentList=()=>recent.map(k=>allSources.find(o=>o.key===k)).filter(Boolean)
function remember(o){
 if(!o||!o.key)return
 recent=[o.key,...recent.filter(k=>k!==o.key)].slice(0,30)
 try{localStorage.setItem(RK,JSON.stringify(recent))}catch{}
 nav()
}
{const f=types.fav;delete types.fav;types.recent=['최근 본 소스','history','Recently viewed','최근에 연 상세 화면 30개예요. 이 브라우저에만 저장돼요.'];types.fav=f}
const openR=openItem;openItem=function(o){const r=openR.apply(this,arguments);remember(o);return r}

// 즐겨찾기 내보내기 · 가져오기
function exportBook(){
 const data={app:'Form Atlas',kind:'bookmarks',version:12,exported:new Date().toISOString(),bookmarks:book,recent}
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
 a.download='form-atlas-bookmarks-'+new Date().toISOString().slice(0,10)+'.json'
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 say('즐겨찾기 '+book.length+'개를 파일로 저장했어요')
}
function importBook(){
 const i=document.createElement('input');i.type='file';i.accept='.json,application/json'
 i.onchange=async()=>{
  try{
   const d=JSON.parse(await i.files[0].text()),list=Array.isArray(d)?d:d&&d.bookmarks
   if(!Array.isArray(list))throw Error('형식')
   const known=new Set(allSources.map(o=>o.key)),add=[...new Set(list)].filter(k=>typeof k==='string'&&known.has(k)&&!book.includes(k))
   book=[...book,...add]
   try{localStorage.setItem('allt-source1',JSON.stringify(book))}catch{}
   nav();grid()
   say(add.length?'즐겨찾기 '+add.length+'개를 추가했어요':'새로 추가할 즐겨찾기가 없어요')
  }catch{say('Form Atlas 즐겨찾기 파일이 아니에요')}
 }
 i.click()
}
const gridBase=grid
grid=function(){
 const r=gridBase.apply(this,arguments),f=$('filters')
 if(tab==='recent'&&recent.length){const b=el(f,'div','backupBar');btn(b,'기록 지우기',()=>{recent=[];try{localStorage.removeItem(RK)}catch{}nav();grid()})}
 if(tab==='fav'){const b=el(f,'div','backupBar');btn(b,'내보내기 ↓',exportBook);btn(b,'가져오기',importBook)}
 return r
}
window.exportBook=exportBook;window.importBook=importBook

// 다크 모드
const root=document.documentElement,isDark=()=>root.classList.contains('dark')
function paintTheme(){
 const d=isDark()
 $('themeTop').innerHTML=d?icons.sun:icons.moon;$('themeTop').setAttribute('aria-pressed',d)
 $('themeSide').innerHTML=(d?icons.sun:icons.moon)+(d?'라이트 모드':'다크 모드')+'<kbd>D</kbd>'
 const m=document.querySelector('meta[name=theme-color]');if(m)m.content=d?'#0e1014':'#2449e8'
}
function setTheme(d){root.classList.toggle('dark',d);try{localStorage.setItem('atlas-theme',d?'dark':'light')}catch{}paintTheme()}
$('themeTop').onclick=$('themeSide').onclick=()=>setTheme(!isDark())
paintTheme()

// 단축키 도움말
const keyDlg=document.createElement('dialog');keyDlg.id='keys';keyDlg.setAttribute('aria-labelledby','keysTitle');document.body.append(keyDlg)
const keyRows=[['검색창으로 이동','/'],['상세 화면 · 메뉴 닫기','Esc'],['이전 · 다음 소스 (상세 화면)','←','→'],['현재 소스 즐겨찾기 (상세 화면)','B'],['다크 모드 전환','D'],['최근 본 소스','R'],['저장한 소스','S'],['추천 컬렉션','H'],['이 도움말','?']]
function showKeys(){
 keyDlg.innerHTML='<div class=spread><h2 id=keysTitle>단축키</h2><button type=button>닫기</button></div><table>'+keyRows.map(([t,...k])=>'<tr><td>'+t+'</td><td>'+k.map(x=>'<kbd>'+x+'</kbd>').join('')+'</td></tr>').join('')+'</table><small>입력창에 글자를 쓰는 중에는 동작하지 않아요. 한글 자판 상태에서도 쓸 수 있어요.</small>'
 keyDlg.querySelector('button').onclick=()=>keyDlg.close()
 if(!keyDlg.open)keyDlg.showModal()
}
$('keysSide').innerHTML=icons.keyboard+'단축키<kbd>?</kbd>';$('keysSide').onclick=showKeys

addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.defaultPrevented||e.isComposing)return
 const t=e.target
 if(t&&t.closest&&t.closest('input,textarea,select,[contenteditable]'))return
 if(document.querySelector('dialog[open]'))return
 const lab=!$('lab').hidden,c=e.code
 if(e.key==='?'||(c==='Slash'&&e.shiftKey)){e.preventDefault();showKeys();return}
 if(c==='KeyD'){setTheme(!isDark());return}
 if(lab){
  if(c==='KeyB'&&active){toggle(active);say(fav(active)?'즐겨찾기에 추가했어요':'즐겨찾기에서 뺐어요');return}
  if(c==='ArrowLeft'||c==='ArrowRight'){
   const i=filtered.indexOf(active);if(i<0)return
   const n=filtered[i+(c==='ArrowRight'?1:-1)];if(!n)return
   e.preventDefault();openItem(n);say((i+(c==='ArrowRight'?2:0))+' / '+filtered.length+' · '+n.name)
  }
  return
 }
 const jump={KeyR:'recent',KeyS:'fav',KeyH:'home'}[c]
 if(jump){e.preventDefault();go(jump)}
})
nav()
