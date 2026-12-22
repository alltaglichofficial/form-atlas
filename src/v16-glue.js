// ───────── v16: 이미지 프레임 탭 · 유리·호일 질감 · 픽셀 스프라이트 ─────────
(()=>{
const X=window.AtlasExtra
if(!X||!X.counts.frame)return
// 1. '이미지 오버레이' 바로 뒤에 '이미지 프레임' 메뉴 추가
{const t={};for(const [k,v] of Object.entries(types)){t[k]=v
 if(k==='wrap')t.frame=['이미지 프레임',v[1],'Image Frames · '+X.counts.frame,'사진을 감싸는 우표·콜라주·인화 레이아웃이에요.']}
 for(const k of Object.keys(types))delete types[k];Object.assign(types,t)}
const ctx=()=>({grid:$('grid'),filters:$('filters'),more:$('more'),heading:$('heading'),desc:$('desc'),types,query,say:m=>say(m),clearQuery:()=>{query=$('query').value=''}})
const navPrev=nav
nav=function(){navPrev.apply(this,arguments)
 const bs=[...$('nav').children],find=k=>bs.find(b=>b.textContent.trim().startsWith(types[k][0]))
 const fr=find('frame');if(fr){const n=fr.querySelector('small');if(n)n.textContent=X.counts.frame}
 const wr=find('wrap');if(wr){const n=wr.querySelector('small');if(n&&/^\d+$/.test(n.textContent)&&!n.dataset.v16){n.textContent=+n.textContent+X.counts.glass;n.dataset.v16=1}}
}
const gridPrev=grid
grid=function(){
 if(tab==='frame'){X.cleanup();X.list('frame',ctx());nav();return}
 const r=gridPrev.apply(this,arguments)
 if(tab==='wrap'&&!group)try{X.glassCards(ctx())}catch(e){console.warn(e)}
 return r}
nav();if(tab==='frame'||tab==='wrap')grid()
})();
