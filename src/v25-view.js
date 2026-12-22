// ───────── v25: 3D 소재 예시 화면 배치 — 좌우 · 위아래 · 전체화면 ─────────
// 위아래에서는 가운데 막대를 끌어 화면과 설정의 크기를 나눈다. 전체화면에서는 설정을 옆에 띄울 수 있다.
;(()=>{
const lab=$('lab'),pane=$('stagePane'),side=$('sidebar'),bench=lab.querySelector('.bench'),KEY='fa-view'
const small=()=>matchMedia('(max-width:940px),(max-height:590px)').matches
let keep={mode:'side',split:66};try{Object.assign(keep,JSON.parse(localStorage[KEY]||'{}'))}catch{}
const save=()=>{try{localStorage[KEY]=JSON.stringify(keep)}catch{}}
const icon={side:'<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M14.5 4v16"/>',stack:'<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 13.5h18"/>',full:'<path d="M8 3H5a2 2 0 0 0-2 2v3M16 3h3a2 2 0 0 1 2 2v3M8 21H5a2 2 0 0 1-2-2v-3M16 21h3a2 2 0 0 0 2-2v-3"/>',exit:'<path d="M9 4v3a2 2 0 0 1-2 2H4M15 4v3a2 2 0 0 0 2 2h3M9 20v-3a2 2 0 0 0-2-2H4M15 20v-3a2 2 0 0 1 2-2h3"/>',tune:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'}
const svg=n=>`<svg viewBox="0 0 24 24" aria-hidden="true">${icon[n]}</svg>`
const bar=document.createElement('div');bar.className='view25';bar.setAttribute('role','group');bar.setAttribute('aria-label','예시 화면 배치')
bar.innerHTML=`<button data-m="side" title="화면과 설정을 좌우로">${svg('side')}<span>좌우</span></button><button data-m="stack" title="화면은 위, 설정은 아래">${svg('stack')}<span>위아래</span></button><button data-m="full" title="전체화면 (F)">${svg('full')}<span>전체화면</span></button>`
$('modelTools').append(bar)
const float=document.createElement('div');float.className='full25';float.innerHTML=`<button class="tune25" aria-pressed="false">${svg('tune')}<span>설정</span></button><button class="exit25">${svg('exit')}<span>전체화면 끝내기</span></button>`;$('view').append(float)
const grip=document.createElement('div');grip.className='grip25';grip.tabIndex=0;grip.setAttribute('role','separator');grip.setAttribute('aria-orientation','horizontal');grip.setAttribute('aria-label','화면과 설정 크기 나누기');bench.insertBefore(grip,side)
let full=false,native=false
const on=()=>!lab.hidden&&!$('view').hidden
function apply(){const is3d=on();if(!is3d)full=false
 const mode=full?'full':is3d?keep.mode:'';lab.dataset.view=mode;lab.style.setProperty('--split',keep.split+'fr');lab.style.setProperty('--rest',100-keep.split+'fr')
 if(!full)lab.classList.remove('panel25');for(const b of bar.children)b.setAttribute('aria-pressed',b.dataset.m===(full?'full':keep.mode));grip.setAttribute('aria-valuenow',keep.split);grip.setAttribute('aria-valuemin',25);grip.setAttribute('aria-valuemax',85);const t=float.firstChild;t.setAttribute('aria-pressed',lab.classList.contains('panel25'))}
async function setFull(v){if(v===full)return;full=v;apply()
 // 세로로 긴 화면에서는 모형이 잘리지 않게 거리를 다시 맞춤
 if(innerWidth<innerHeight)setTimeout(()=>on()&&$('resetView').click(),260)
 // 브라우저 전체화면을 지원하면 주소창까지 숨기고, 아이폰처럼 안 되는 곳은 화면 안에서만 꽉 채움
 try{if(v&&lab.requestFullscreen){native=true;await lab.requestFullscreen()}else if(!v&&document.fullscreenElement)await document.exitFullscreen()}catch{native=false}
 if(v)float.lastChild.focus({preventScroll:true});else bar.lastChild.focus({preventScroll:true})}
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&native){native=false;if(full){full=false;apply()}}})
bar.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.m==='full')return setFull(true);keep.mode=b.dataset.m;save();apply()}
float.lastChild.onclick=()=>setFull(false);float.firstChild.onclick=()=>{lab.classList.toggle('panel25');apply()}
for(const t of ['pointerdown','wheel','dblclick'])float.addEventListener(t,e=>e.stopPropagation())
$('view').addEventListener('dblclick',()=>on()&&setFull(!full))
// Esc는 전체화면부터 끝내고, F로 켜고 끔
addEventListener('keydown',e=>{if(!on()||document.querySelector('dialog[open]'))return;if(e.key==='Escape'&&full){e.stopImmediatePropagation();e.preventDefault();setFull(false)}
 else if((e.key==='f'||e.key==='F'||e.key==='ㄹ')&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target.closest?.('input,textarea,select,[contenteditable]')){e.preventDefault();setFull(!full)}},true)
const put=v=>{keep.split=Math.max(25,Math.min(85,Math.round(v)));apply()}
grip.onpointerdown=e=>{e.preventDefault();grip.setPointerCapture(e.pointerId);const r=bench.getBoundingClientRect();grip.onpointermove=m=>put((m.clientY-r.top)/r.height*100);grip.onpointerup=grip.onpointercancel=()=>{grip.onpointermove=null;save()}}
grip.onkeydown=e=>{const d={ArrowUp:-3,ArrowDown:3}[e.key];if(d){e.preventDefault();e.stopPropagation();put(keep.split+d);save()}}
grip.ondblclick=()=>{put(66);save()}
new MutationObserver(apply).observe($('view'),{attributes:true,attributeFilter:['hidden']});new MutationObserver(()=>{if(lab.hidden&&full)setFull(false);apply()}).observe(lab,{attributes:true,attributeFilter:['hidden']})
apply()
})();
