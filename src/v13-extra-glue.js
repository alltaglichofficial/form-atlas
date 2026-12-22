// ───────── v13: 조명 셋업 · 리액트 컴포넌트 탭 연결 ─────────
if(window.AtlasExtra){
const X=window.AtlasExtra
{const t={};for(const [k,v] of Object.entries(types)){t[k]=v
 if(k==='pbr')t.light=['조명 셋업','lamp','Lighting Setups · 36','Alltäglich 3D 웹의 조명 34종과 기본 조명 2종이에요. 카드를 열면 3D로 돌려 보며 값을 바꾸고 three.js · React Three Fiber 코드로 가져갈 수 있어요.']
 if(k==='glass')t.react=['리액트 컴포넌트','atom','React Components · 18','카드 안에서 바로 눌러 보세요. 열면 CSS까지 담긴 JSX 파일을 복사하거나 저장할 수 있어요.']}
 for(const k of Object.keys(types))delete types[k];Object.assign(types,t)}
const navBefore=nav
nav=function(){navBefore();const keys=Object.keys(types).filter(k=>k!=='audio'&&k!=='icon');keys.splice(keys.indexOf('pbr')+1,0,'audio','icon')
 const bs=[...document.getElementById('nav').children]
 for(const k of ['light','react']){const b=bs.find(b=>b.textContent.trim().startsWith(types[k][0])),n=b&&b.querySelector('small');if(n)n.textContent=X.counts[k]}}
const gridBefore=grid
grid=function(){X.cleanup()
 if(tab==='light'||tab==='react'){X.list(tab,{grid:$('grid'),filters:$('filters'),more:$('more'),heading:$('heading'),desc:$('desc'),types,query,say:m=>say(m),clearQuery:()=>{query=$('query').value=''}});return}
 return gridBefore.apply(this,arguments)}
const goBefore=go
go=function(k){if(k!==tab)X.reset();return goBefore.apply(this,arguments)}
nav()
}
