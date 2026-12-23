/* v14 · 릴스 셀을 원본 릴스 영상 기준으로 다듬기
   - 배경: 각 장면 원본 영상 프레임에서 뽑은 배경색
   - 패널: 원본처럼 변형마다 둥근 카드(어두운 시리즈는 남색 카드, 밝은 카드형 장면은 흰 카드)
   - 크기: 카드 썸네일에서 요소를 키우고 번호+이름 라벨을 원본처럼 패널 아래에 표시
   - 썸네일 차이: 카드가 보이면 한 번씩 동작을 재생해 변형별 차이가 보이게 함 */
(()=>{
if(typeof live!=='function')return
const BG={"57a":"110f1e","57b":"100f1f","57c":"f3f3f6","57d":"0d162d","57e":"1c1e41","57f":"1c1e41","57g":"0c1531","57h":"e7e1d7","57i":"e7e1d7","57j":"e7e1d7","58a":"e7e1d7","58b":"f1ede7","58c":"ca9f6b","58d":"f3c32d","58e":"e8e8e8","58f":"f2ece2","58g":"efe5d8","59a":"d0c6b6","59b":"f7f2ef","59c":"0f2655","59d":"111020","59e":"edebe7","59f":"100f1f","59g":"111020","59h":"100f1f","59i":"f1ebe0","59j":"070707","59k":"070707","60a":"100f1f","60b":"100f1f","60c":"100f1f","60d":"f1ebe1","60e":"100f1f","60f":"edebe7","60g":"120f21","60h":"110f1f","60i":"120f1f","60j":"100f1f","60k":"100f1f","63a":"100f1f","63b":"120f1f","63c":"120f1f","63d":"100f1f","63e":"120f1f","63f":"120f1f","63g":"100f1f","63h":"100f1f","63i":"100f1f","63j":"100f1f","63k":"120f1f","63l":"100f1f","63m":"120f1f","63n":"100f1f","63o":"120f1f","63p":"100f1f","63q":"120f1f","63r":"100f1f","63s":"100f1f","63t":"100f20"}
// 원본에서 변형마다 흰 카드 위에 놓인 장면
const WHITE=['57c','57h','57i','57j','58a','59i','60d','59j','59k']
// 원본에서 카드 없이 배경 위에 바로 놓인 밝은 장면
const BARE=['58b','58c','58d','58e','58f','58g','59a','59b','59e','60f']
// v19: 같은 도시 그림이 반복되던 샘플을 장면·변형마다 다른 사진으로 교체
const ART=['@coast','@dune','@pool','@wall','@night','@tulip'],art=new Map()
function artFor(k,j){const n=ART[(j+k.charCodeAt(0)+k.charCodeAt(1)*2+k.charCodeAt(2))%ART.length];if(art.has(n))return art.get(n);const u=AtlasExtra.photo(n,840,630).toDataURL('image/webp',.86);if(AtlasExtra.shotsReady())art.set(n,u);return u}
const sheets=new Map()
function sheetFor(k,j,name,big){
  const id=k+'|'+j+'|'+(big?1:0)
  if(sheets.has(id))return sheets.get(id)
  const bg='#'+(BG[k]||'100f1f'),dark=parseInt(bg.slice(1,3),16)<70
  const pan=WHITE.includes(k)?(k==='59j'||k==='59k'?'#fafafa':'#ffffff'):BARE.includes(k)?null:dark?'#1a192d':null
  const label=((j+1)+'  '+name).replace(/["\\]/g,'')
  let css='main{background:radial-gradient(130% 95% at 50% -10%,color-mix(in srgb,var(--c) '+(dark?16:7)+'%,transparent),transparent 68%),'+
    (dark?'radial-gradient(90% 70% at 50% 120%,#ffffff08,transparent),':'')+bg+'!important}'
  if(pan)css+='main::before{content:"";position:absolute;inset:'+(big?'9% 8%':'7% 6%')+';border-radius:5cqw;background:'+pan+';'+
    (dark?'background-image:linear-gradient(#ffffff07,#ffffff00 40%);box-shadow:inset 0 0 0 1px #ffffff14,0 3cqw 9cqw #00000066;'
         :'box-shadow:0 .5cqw 1.4cqw #2b211812,0 4cqw 10cqw #2b211814,inset 0 0 0 1px #00000008;')+'z-index:0;pointer-events:none}'
  if(typeof AtlasExtra!=='undefined'&&AtlasExtra.photo)css+='.photo.pano{background:url('+artFor(k,j)+') center/cover!important}.photo.pano>*,.photo.pano::before,.photo.pano::after{display:none!important}'
  if(!big){
    css+='main>section{z-index:1;transform:translateY(-6%) scale(1.17)}'
    css+='main::after{content:"'+label+'";position:absolute;left:'+(pan?11:6)+'%;bottom:'+(pan?11.5:6)+'%;font:700 3.4cqw/1 Arial,sans-serif;letter-spacing:.005em;color:var(--ink);opacity:.66;z-index:2;pointer-events:none;white-space:nowrap}'
  }else css+='main>section{z-index:1}'
  const s=new CSSStyleSheet();s.replaceSync(css);if(typeof AtlasExtra==='undefined'||AtlasExtra.shotsReady())sheets.set(id,s);return s
}
const base=live
live=function(root,o){
  const r=base.apply(this,arguments)
  try{
    if(o&&o.id&&BG[o.id]!==undefined){
      const host=root.host,big=host&&host.closest&&!host.closest('.cCard')
      root.adoptedStyleSheets=[...root.adoptedStyleSheets,sheetFor(o.id,o.j,o.name||'',big)]
      if(!big&&host&&host.demo&&o.motion!==false){
        // 카드가 화면에 들어오면 한 번 재생해서 변형별 끝 상태가 보이게 한다
        const run=()=>{if(host.isConnected&&!host._v14played){host._v14played=1;try{host.demo()}catch{}}}
        setTimeout(run,500+(o.j||0)*140)
      }
    }
  }catch(e){console.warn('[v14 reels]',e)}
  return r
}
})();
