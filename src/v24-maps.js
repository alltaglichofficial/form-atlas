// ───────── v24: 3D 소재 이미지(색상·노멀·거칠기·높이) 내려받기 → 편집 → 다시 올리기 · 색 바꾸기 ─────────
// edits: 소재별 [색상, 노멀, 거칠기, 높이, 색 설정]
// 올린 이미지는 기기 안(IndexedDB)에만 보관하고, 소재를 다시 열면 그대로 입힌다.
const __maps24=(()=>{
const NAME=['색상','노멀','거칠기','높이'],FILE=['color','normal','roughness','height'],MAX=2048
const WORD=[['color','colour','basecolor','albedo','diffuse','diff','col','색상','컬러'],['normal','normalgl','normaldx','nor','nrm','norm','노멀'],['roughness','rough','rgh','거칠기','러프니스'],['height','displacement','disp','bump','높이']]
const edits=new Map(),orig=new Map(),saved=new Set();let rev=0,size=1024
const db=(mode,fn)=>new Promise((yes,no)=>{let q;try{q=indexedDB.open('FormAtlasMaps',1)}catch(e){return no(e)}
 q.onupgradeneeded=()=>q.result.createObjectStore('maps');q.onerror=()=>no(q.error)
 q.onsuccess=()=>{const d=q.result,t=d.transaction('maps',mode),r=fn(t.objectStore('maps'));t.oncomplete=()=>{d.close();yes(r.result)};t.onerror=t.onabort=()=>{d.close();no(t.error)}}})
const load=src=>new Promise((yes,no)=>{const i=new Image;i.onload=()=>yes(i);i.onerror=no;i.src=src})
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c}
const own=s=>!s.liquid&&!s.fur                     // 실제 돌출을 쓰는 소재에만 높이 맵이 있음

// 원본 맵 위에 올린 이미지를 덮어씀
function wear(o,s){const e=edits.get(o.key),b=orig.get(o.key);s.files=b.map((f,i)=>i===0&&e?.tint||e?.[i]||f);s.worn=!!e;if(e&&(e[1]||e[3]))s.hk=s.id+'#'+e.rev;else delete s.hk}
// 높이 이미지는 모형을 움직이는 데 쓰므로 먼저 숫자로 바꿔 둠. 깊이는 원래 소재의 깊이를 따름
// 색 바꾸기: 밝고 어두운 결은 그대로 두고 색조·채도·밝기를 옮기거나 고른 색을 입힘
const PLAIN={hue:0,sat:100,light:100,ink:'#2449e8',mix:0},toned=t=>!!t&&(t.hue!==0||t.sat!==100||t.light!==100||t.mix>0)
function recolor(img,t){const w=img.naturalWidth||img.width,h=img.naturalHeight||img.height,c=canvas(w,h),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0);const D=g.getImageData(0,0,w,h),d=D.data
 const a=t.hue*Math.PI/180,C=Math.cos(a),S=Math.sin(a),sat=t.sat/100,li=t.light/100,m=t.mix/100,ink=[1,3,5].map(k=>parseInt(t.ink.slice(k,k+2),16)),LR=.213,LG=.715,LB=.072
 const M=[LR+C*(1-LR)-S*LR,LG-C*LG-S*LG,LB-C*LB+S*(1-LB),LR-C*LR+S*.143,LG+C*(1-LG)+S*.14,LB-C*LB-S*.283,LR-C*LR-S*(1-LR),LG-C*LG+S*LG,LB+C*(1-LB)+S*LB]
 let avg=0,n=0;for(let i=0;i<d.length;i+=68){avg+=d[i]*LR+d[i+1]*LG+d[i+2]*LB;n++}avg=Math.max(12,avg/n)
 for(let i=0;i<d.length;i+=4){const r=d[i],q=d[i+1],b=d[i+2];let x=M[0]*r+M[1]*q+M[2]*b,y=M[3]*r+M[4]*q+M[5]*b,z=M[6]*r+M[7]*q+M[8]*b;const l=x*LR+y*LG+z*LB
  x=l+(x-l)*sat;y=l+(y-l)*sat;z=l+(z-l)*sat
  if(m){const k=(r*LR+q*LG+b*LB)/avg,up=k>1?Math.min(1,(k-1)*.45):0,f=Math.min(k,1),P=v=>v*f+(255-v)*up;x+=(P(ink[0])-x)*m;y+=(P(ink[1])-y)*m;z+=(P(ink[2])-z)*m}
  d[i]=x*li;d[i+1]=y*li;d[i+2]=z*li}
 g.putImageData(D,0,0);return c}
async function prepare(o,s){const e=edits.get(o.key);if(e){e.tint=null;if(toned(e[4]))e.tint=recolor(await load(e[0]||orig.get(o.key)[0]),e[4]).toDataURL('image/webp',.95)}if(e?.[3])__relief.custom(s.id+'#'+e.rev,await load(e[3]),await load(e[1]||orig.get(o.key)[1]))}
function show(o,s){if(current!==s)return;wear(o,s);pbr.open(resolveState(s));s._draw24?.()}
async function keep(o){const e=edits.get(o.key);try{if(e?.some(Boolean)){await db('readwrite',b=>b.put([...Array(5)].map((_,i)=>e[i]||null),o.key));saved.add(o.key)}else{await db('readwrite',b=>b.delete(o.key));saved.delete(o.key)}return true}catch{return false}}
async function recall(o,s){try{const e=await db('readonly',b=>b.get(o.key));if(!e||edits.has(o.key))return;e.rev=++rev;edits.set(o.key,e);await prepare(o,s);show(o,s)}catch{}}

function slotOf(name){for(const w of name.toLowerCase().replace(/\.\w+$/,'').split(/[\s_\-.()[\]]+/).reverse()){const i=WORD.findIndex(l=>l.includes(w));if(i>=0)return i}return -1}
async function read(file,slot){
 const im=await createImageBitmap(file,{colorSpaceConversion:slot?'none':'default'}),k=Math.min(1,MAX/Math.max(im.width,im.height)),c=canvas(Math.max(1,Math.round(im.width*k)),Math.max(1,Math.round(im.height*k))),g=c.getContext('2d')
 g.imageSmoothingQuality='high';g.fillStyle=slot===1?'#8080ff':'#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);im.close()
 if(slot===1&&/dx|directx/i.test(file.name))green(c)
 return {url:c.toDataURL('image/webp',.98),w:c.width,h:c.height}}
function green(c){const g=c.getContext('2d'),d=g.getImageData(0,0,c.width,c.height);for(let i=1;i<d.data.length;i+=4)d.data[i]=255-d.data[i];g.putImageData(d,0,0);return c}
async function put(o,s,list,slot){
 const done=[],odd=[];let bad=0,flat=false
 const e=edits.get(o.key)?.slice()||[]
 for(const f of list){let i=slot??slotOf(f.name);if(i<0&&list.length===1)i=0;if(i<0||i===3&&!own(s)){odd.push(f.name);continue}
  try{const r=await read(f,i);e[i]=r.url;if(!done.includes(NAME[i]))done.push(NAME[i]);if(Math.abs(r.w-r.h)>1)flat=true}catch{bad++}}
 if(done.length){e.rev=++rev;edits.set(o.key,e);await prepare(o,s);show(o,s)
  const ok=await keep(o);say(done.join('·')+' 이미지를 입혔어요.'+(flat?' 정사각형이 아니면 한 칸에 맞춰 눌려 보여요.':'')+(odd.length?' 이름으로 종류를 알 수 없는 '+odd.length+'장은 뺐어요. 해당 칸에 직접 올려 주세요.':'')+(ok?'':' 이 브라우저에는 저장되지 않아 새로고침하면 사라져요.'))}
 else say(bad?'열 수 없는 이미지예요. PNG · JPG · WebP로 저장해서 올려 주세요.':'어떤 맵인지 알 수 없어요. 색상·노멀·거칠기 칸에 하나씩 올려 주세요.')}
async function drop(o,s,i){const e=edits.get(o.key)?.slice();if(!e)return;if(i==null)edits.delete(o.key);else{e[i]=null;if(e.some(Boolean)){e.rev=++rev;edits.set(o.key,e)}else edits.delete(o.key)}
 await prepare(o,s);show(o,s);await keep(o);say(i==null?'이미지와 색을 모두 원래대로 돌렸어요.':NAME[i]+' 이미지를 원래대로 돌렸어요.')}

// PNG로 내려받기: 올린 이미지는 올린 크기 그대로, 절차 생성 소재는 2048px로 새로 그림
let big=null
async function png(o,s,i){const e=edits.get(o.key),n=size;let src
 if(e?.[i])src=await load(e[i])
 else if(i===3){src=await __relief.grid(s,s.files[1]);const c=canvas(n,n),g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(src,0,0,n,n);src=c}
 else if(n>1024&&s.v18){const k=[s.id,s.hex,s.hex2].join();if(big?.k!==k)big={k,f:surfaceMaps(s,n)};src=await load(big.f[i])}
 else src=await load(orig.get(o.key)[i])
 if(i===0&&toned(e?.[4]))src=recolor(src,e[4])
 const w=src.naturalWidth||src.width,h=src.naturalHeight||src.height,c=canvas(w,h);c.getContext('2d').drawImage(src,0,0)
 return new Promise((y,n)=>c.toBlob(b=>b?y(b):n(Error()),'image/png'))}
const title=(s,i)=>s.name.replace(/[\\/:*?"<>|]+/g,' ')+'-'+FILE[i]+'.png'
async function busy(b,text,fn){const t=b.textContent;b.disabled=true;b.textContent=text;await new Promise(r=>setTimeout(r,30));try{await fn()}catch(e){console.error(e);say('이미지를 만들지 못했어요. 크기를 1024로 바꿔 다시 시도해 주세요.')}b.disabled=false;b.textContent=t}

function panel(o,s,d){
 const box=el(d,'section','maps24');box.setAttribute('aria-label','소재 이미지')
 const pick=el(box,'input');pick.type='file';pick.accept='image/*';pick.hidden=true;let slot
 const ask=i=>{slot=i;pick.multiple=i==null;pick.value='';pick.click()};pick.onchange=()=>pick.files.length&&put(o,s,[...pick.files],slot)
 const target=(n,i)=>{n.ondragover=e=>{e.preventDefault();e.stopPropagation();n.classList.add('over')};n.ondragleave=()=>n.classList.remove('over');n.ondrop=e=>{e.preventDefault();e.stopPropagation();n.classList.remove('over');const l=[...e.dataTransfer.files];if(l.length)put(o,s,l,l.length===1?i??undefined:undefined)}}
 const head=el(box,'div','mHead');el(head,'b','','소재 이미지');const sel=el(head,'select');sel.setAttribute('aria-label','내려받을 크기')
 for(const n of [1024,2048])sel.add(new Option(n+' px',n));sel.value=size=s.v18?size:1024;sel.hidden=!s.v18;sel.onchange=()=>size=+sel.value
 el(box,'p','','색을 바로 바꾸거나, PNG로 받아 포토샵 등에서 고친 뒤 같은 칸에 올리면 3D에 바로 입혀져요. 바꾼 색은 받는 이미지에도 담깁니다.')
 // 색 바꾸기
 const tone=el(box,'div','mTone'),T=el(tone,'div','mCap');el(T,'b','','색 바꾸기');const undo=btn(T,'원래 색',()=>setTone(null))
 const chips=el(tone,'div','mInk'),ink=el(el(chips,'label','mPick'),'input');ink.type='color';ink.setAttribute('aria-label','입힐 색 고르기')
 const cur=()=>({...PLAIN,...edits.get(o.key)?.[4]});let wait,store,run=false,again=false
 async function flush(){if(run){again=true;return}run=true;try{do{again=false;await prepare(o,s);if(current===s){wear(o,s);await pbr.open(resolveState(s));const im=list.querySelector('img');if(im)im.src=s.files[0]}}while(again)}finally{run=false}clearTimeout(store);store=setTimeout(()=>keep(o),500)}
 function setTone(t){const e=edits.get(o.key)?.slice()||[];e[4]=toned(t)?t:null;if(e.some(Boolean)){e.rev=edits.get(o.key)?.rev??++rev;e.tint=edits.get(o.key)?.tint;edits.set(o.key,e)}else edits.delete(o.key)
  sync();clearTimeout(wait);wait=setTimeout(flush,60)}
 ink.oninput=()=>setTone({...cur(),ink:ink.value,mix:cur().mix||85})
 for(const [n,h] of [['검정','#24262b'],['흰색','#f1efe9'],['빨강','#c8372d'],['주황','#e0772c'],['노랑','#e6b92e'],['초록','#4c8a4f'],['청록','#2c8f8c'],['파랑','#2d5fc4'],['보라','#7a4fb5'],['분홍','#e08fa8'],['갈색','#7b5236']]){const b=btn(chips,'',()=>setTone({...cur(),ink:h,mix:cur().mix||85}));b.style.background=h;b.title=n;b.setAttribute('aria-label',n+' 입히기');b.dataset.ink=h}
 const bars={};for(const [n,k,a,b,u] of [['색 입히기','mix',0,100,'%'],['색조 돌리기','hue',-180,180,'°'],['채도','sat',0,200,'%'],['밝기','light',20,180,'%']]){const l=el(tone,'label','mBar');el(l,'span','',n);const i=el(l,'input'),v=el(l,'output');Object.assign(i,{type:'range',min:a,max:b,step:1});i.oninput=()=>setTone({...cur(),[k]:+i.value});bars[k]=[i,v,u]}
 function sync(){const t=cur();ink.value=t.ink;for(const k in bars){const [i,v,u]=bars[k];i.value=t[k];v.textContent=t[k]+u}undo.hidden=!toned(t);chips.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',t.mix>0&&b.dataset.ink===t.ink));back.hidden=!edits.has(o.key)}
 const list=el(box,'div','mGrid');target(box)
 const foot=el(box,'div','mFoot')
 btn(foot,'전체 받기 ZIP',e=>busy(e.currentTarget,'만드는 중…',async()=>{const z={};for(const i of own(s)?[0,1,2,3]:[0,1,2])z[title(s,i)]=new Uint8Array(await (await png(o,s,i)).arrayBuffer());dl(new Blob([zipSync(z,{level:0})],{type:'application/zip'}),s.name+'-maps.zip')}))
 btn(foot,'여러 장 올리기',()=>ask(null))
 const back=btn(foot,'모두 원래대로',()=>drop(o,s))
 const note=el(box,'small')
 s._draw24=()=>{const e=edits.get(o.key);list.replaceChildren();sync()
  note.textContent=e?.slice(0,4).some(Boolean)?'올린 이미지는 이 브라우저에만 보관돼요. 소재 ZIP과 GLB에도 그대로 담깁니다.':'파일 이름에 color · normal · roughness · height가 있으면 여러 장을 한꺼번에 올려도 제자리에 들어가요. 노멀은 OpenGL 방식입니다.'
  for(const i of own(s)?[0,1,2,3]:[0,1,2]){const t=el(list,'div','mTile'+(e?.[i]?' mine':'')),im=el(t,'img');im.alt=NAME[i]+' 맵';target(t,i)
   if(i<3)im.src=s.files[i];else if(e?.[3])im.src=e[3];else __relief.grid(s,s.files[1]).then(c=>im.src=c.toDataURL()).catch(()=>{})
   const cap=el(t,'div','mCap');el(cap,'b','',NAME[i]);if(e?.[i])el(cap,'em','','내 이미지')
   const row=el(t,'div','mRow')
   const get=btn(row,'받기',ev=>busy(ev.currentTarget,'…',async()=>dl(await png(o,s,i),title(s,i))));get.setAttribute('aria-label',NAME[i]+' PNG 받기')
   const up=btn(row,'올리기',()=>ask(i));up.setAttribute('aria-label',NAME[i]+' 이미지 올리기')
   if(e?.[i]){const x=btn(row,'↺',()=>drop(o,s,i),'mUndo');x.setAttribute('aria-label',NAME[i]+' 원래대로');x.title='원래대로'}
   if(i===1&&e?.[1]){const f=btn(t,'초록 채널 뒤집기 (DirectX)',async()=>{const m=await load(edits.get(o.key)[1]),c=canvas(m.width,m.height);c.getContext('2d').drawImage(m,0,0);const n=edits.get(o.key).slice();n[1]=green(c).toDataURL('image/webp',.98);n.rev=++rev;edits.set(o.key,n);await prepare(o,s);show(o,s);await keep(o)},'mFlip');f.title='요철이 거꾸로 보일 때 누르세요'}}}
 Object.defineProperty(s,'_draw24',{value:s._draw24,enumerable:false,configurable:true,writable:true})
 s._draw24()}

// 소재를 열 때: 원본을 기억하고, 전에 올린 이미지가 있으면 다시 입힘
function ready(o,s){if(!s.worn)orig.set(o.key,s.files.slice());if(edits.has(o.key))wear(o,s);else if(s.worn)wear(o,s);if(!edits.has(o.key)&&saved.has(o.key))recall(o,s)}
// 소재 원색을 바꿔 맵을 새로 그렸을 때
function base(o,s,files){orig.set(o.key,files);const e=edits.get(o.key);if(e)e.tint=null;wear(o,s);s._draw24?.();if(toned(e?.[4]))prepare(o,s).then(()=>show(o,s))}
db('readonly',b=>b.getAllKeys()).then(l=>{for(const k of l)saved.add(k);if(active?.cat==='pbr'&&saved.has(active.key)&&!edits.has(active.key)&&orig.has(active.key))recall(active,current)}).catch(()=>{})

const css=document.createElement('style');css.textContent=`
.maps24{margin:14px 0 4px;padding:14px;border-radius:14px;background:#f4f5f8;box-shadow:inset 0 0 0 1px var(--line,#e2e3e6)}
.maps24.over,.maps24 .mTile.over{box-shadow:inset 0 0 0 2px var(--accent,#2449e8)}
.maps24 .mHead{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:30px}.maps24 .mHead b{font-size:14px}.maps24 .mHead select{width:auto;padding:4px 8px;font-size:12px}
.maps24 p{margin:4px 0 12px;font-size:12px;line-height:1.55;color:var(--muted,#5f6772)}.maps24>small{display:block;margin-top:10px;line-height:1.55}
.maps24 .mGrid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.maps24 .mTile{padding:8px;border-radius:10px;background:#fff;box-shadow:inset 0 0 0 1px var(--line,#e2e3e6);min-width:0}
.maps24 .mTile img{display:block;width:100%;aspect-ratio:1;object-fit:cover;border-radius:6px;background:#dfe1e6}
.maps24 .mCap{display:flex;align-items:center;justify-content:space-between;margin:8px 0 6px;font-size:12.5px}.maps24 .mCap em{font-style:normal;font-size:11px;font-weight:600;color:var(--accent,#2449e8)}
.maps24 .mRow{display:flex;gap:6px}.maps24 .mRow button,.maps24 .mFoot button,.maps24 .mFlip{flex:1;min-height:34px;margin:0;padding:0 6px;font-size:12px;font-weight:600;border-radius:8px;border:0;background:#edeff3;white-space:nowrap}
.maps24 .mRow .mUndo{flex:0 0 32px}.maps24 .mFlip{width:100%;margin-top:6px;font-weight:500}
.maps24 button:hover{background:#e2e5ec}.maps24 button:disabled{opacity:.55}
.maps24 .mTone{padding:4px 0 14px}.maps24 .mTone .mCap{margin:0 0 6px;min-height:28px}.maps24 .mTone .mCap button{min-height:28px;margin:0;padding:0 10px;font-size:12px;border:0;border-radius:8px;background:#e6e8ee}
.maps24 .mInk{display:grid;grid-template-columns:repeat(12,1fr);gap:5px;margin-bottom:8px}.maps24 .mInk>*{width:100%!important;min-width:0;max-width:none;box-sizing:border-box;min-height:0!important;height:auto!important;aspect-ratio:1!important;padding:0!important;align-self:start;margin:0!important;border:0!important;border-radius:50%!important;box-shadow:inset 0 0 0 1px #0002}
.maps24 .mPick{position:relative;overflow:hidden;cursor:pointer;background:conic-gradient(#f55,#fb4,#ee4,#4c6,#4bd,#66f,#e5b,#f55)}.maps24 .mPick:focus-within{outline:2px solid var(--accent,#2449e8);outline-offset:2px}.maps24 .mInk input{position:absolute;inset:0;width:100%!important;height:100%!important;min-height:0!important;padding:0!important;border:0!important;background:none!important;-webkit-appearance:none;appearance:none;cursor:pointer}.maps24 .mInk input::-webkit-color-swatch-wrapper{padding:24%}.maps24 .mInk input::-webkit-color-swatch{border:1.5px solid #fff;border-radius:50%}.maps24 .mInk input::-moz-color-swatch{border:5px solid #0000;border-radius:50%;background-clip:padding-box}
.maps24 .mInk [aria-pressed=true]{outline:2px solid var(--accent,#2449e8);outline-offset:2px}
.maps24 .mBar{display:grid;grid-template-columns:72px 1fr 42px;align-items:center;gap:10px;margin:0!important;padding:3px 0!important;min-height:0!important;font-size:12.5px}.maps24 .mBar input{width:100%;margin:0;min-height:26px;height:26px}.maps24 .mBar output{text-align:right;font-variant-numeric:tabular-nums;color:var(--muted,#5f6772)}
@media(pointer:coarse){.maps24 .mInk{grid-template-columns:repeat(6,1fr);gap:9px}.maps24 .mBar{padding:9px 0}}
.maps24 .mFoot{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.maps24 .mFoot button{background:#fff;box-shadow:inset 0 0 0 1px var(--line,#e2e3e6);min-width:92px}.maps24 .mFoot button:first-child{background:var(--ink,#1c2024);color:var(--canvas,#fff);box-shadow:none}
html.dark .maps24{background:#15181e}html.dark .maps24 .mTile,html.dark .maps24 .mFoot button{background:#1c2027}html.dark .maps24 .mRow button,html.dark .maps24 .mFlip,html.dark .maps24 .mTone .mCap button{background:#2a2f39}html.dark .maps24 button:hover{background:#363c48}html.dark .maps24 .mFoot button:first-child{background:#e7e9ee;color:#14171c}
@media(pointer:coarse){.maps24 .mRow button,.maps24 .mFoot button,.maps24 .mFlip{min-height:40px}}
`;document.head.append(css)
return {panel,ready,base,edits,saved,slotOf,png}
})()
window.__maps24=__maps24
