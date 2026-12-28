
// ───────── v28: 사물 · 장면 세트 · 3D 글자 · HDRI 환경 · 카메라 움직임 ─────────
;(()=>{
const X=window.AtlasExtra;if(!X||!X.list3d)return
const C={...X.counts3d,mini:X.miniCount},pick=(...a)=>a.find(n=>icons[n])||types.pbr[1],NEW={
 object:['사물',pick('shapes','package','box'),'사물 · '+C.object,'병과 상자, 소품, 타일, 수영 용품, 클라이밍 홀드와 볼륨, 입체 아이콘을 치수까지 바꿀 수 있는 3D 모델로 모았어요. 소재와 조명을 골라 이미지나 GLB로 저장하세요.'],
 wear:['의류 목업',pick('shirt','scissors','tag'),'의류 목업 · '+C.wear,'옷을 고르고 도식화에서 팔 길이와 봉제선, 단추, 주머니, 그림을 고친 뒤 입체 목업으로 확인하세요. 두 화면을 오가도 고친 값은 그대로 남아요. 가진 도식화를 넣어 시작할 수도 있어요.'],
 place:['도시·자연',pick('trees','building-2','landmark','building'),'도시·자연 · '+C.place,'서울과 전국 랜드마크, 건물, 나무와 공원, 이어 붙이는 도로, 사람, 물과 지형을 3D 모델로 모았어요. 크기와 모양을 바꿔 이미지나 실제 크기의 GLB로 저장하세요.'],
 game:['게임 그래픽',pick('gamepad-2','gamepad','joystick','swords'),'게임 그래픽 · '+C.game,'픽셀 아트부터 HD-2D, 사이버펑크까지 게임 화면의 그림체와 시점, 분위기를 실제 3D 장면으로 만들었어요. 카드를 열어 둘러보고, 그림체와 장면을 섞어 이미지나 영상으로 저장하세요.'],
 mini:['지도 미니어처',pick('map','map-pin','globe'),'지도 미니어처 · '+C.mini,'실제 지도와 지형 자료로 도시와 산을 잘라 3D 프린트용 모형을 만들어요. 동네를 찾아 크기를 정하면 건물, 땅, 강, 등산로가 나뉜 3MF나 STL로 저장돼요. 이 메뉴는 지도를 받을 때 인터넷을 써요.'],
 scene:['장면 세트',pick('clapperboard','image','layout-template'),'장면 세트 · '+C.scene,'배경과 받침, 소품, 조명, 카메라 각도를 맞춰 둔 무대예요. 사물만 바꿔 끼우면 제품 컷이 돼요.'],
 text3d:['3D 글자',pick('type','case-sensitive'),'3D 글자 · '+C.text3d,'한글과 영어를 써넣으면 입체로 바뀌어요. 두께와 모서리를 고르고 나무, 돌, 금속 같은 소재를 입히세요.'],
 hdri:['HDRI 환경',pick('globe','sun','cloud-sun'),'HDRI 환경 · '+C.hdri,'물체를 감싸고 비치는 360° 빛이에요. 4K .hdr 파일로 저장해 블렌더와 V-Ray, 웹에서 쓸 수 있어요.'],
 camera:['카메라 움직임',pick('video','film','camera'),'카메라 움직임 · '+C.camera,'돌기, 다가가기, 돌리 줌처럼 제품 영상에 쓰는 움직임이에요. 카드에 마우스를 올려 미리 보고, 영상이나 코드로 가져가세요.']}
{const t={};for(const [k,v] of Object.entries(types)){t[k]=v;if(k==='pbr')Object.assign(t,NEW)}for(const k of Object.keys(types))delete types[k];Object.assign(types,t)}
// 3D 소재를 무대에서 쓸 수 있게 넘김 (털과 액체는 전용 화면이 필요해서 뺌)
{const list=allSources.filter(o=>o.cat==='pbr'&&!o.fur&&!o.liquid).map(o=>({id:o.id,name:o.name,group:o.group,o,get orb(){return window.__pbrOrbs?.[o.id]||''}})),by=new Map(list.map(x=>[x.id,x]))
 X.useMaterials({list,get:id=>{const x=by.get(id);return x&&{...x.o,orb:x.orb}},files:async s=>{const o=by.get(s.id).o;if(o.files)return o.files;if(o.studio)return o.files=surfaceMaps(o,1024);if(o.reliefID!=null)return o.files=weaveMaps(o.reliefID,1024);ensureMaps(o);return o.files}})}
// 만든 모형을 3D 소재 화면으로 넘김
function openModel(file){const o=allSources.find(x=>x.cat==='pbr'&&x.id==='clay_plaster')||allSources.find(x=>x.cat==='pbr');openItem(o)
 const t=performance.now(),go=()=>{const i=$('modelFile');if(!i||$('lab').hidden){if(performance.now()-t<4000)setTimeout(go,100);return}const d=new DataTransfer;d.items.add(file);i.files=d.files;i.dispatchEvent(new Event('change',{bubbles:true}));say('3D 소재로 열었어요. 소재를 바꾸거나 돌출을 켜 보세요')};setTimeout(go,500)}
const navPrev=nav
nav=function(){navPrev.apply(this,arguments);for(const b of $('nav').querySelectorAll('button')){const n=b.querySelector('small');if(!n)continue;const t=b.textContent.slice(0,b.textContent.length-n.textContent.length).trim();for(const k in NEW)if(t===NEW[k][0])n.textContent=C[k]}}
const gridPrev=grid
grid=function(){if(NEW[tab]){X.cleanup();(tab==='mini'?X.listMini:X.list3d.bind(null,tab))({grid:$('grid'),filters:$('filters'),more:$('more'),heading:$('heading'),desc:$('desc'),types,query,say:m=>say(m),isOn:k=>tab===k,openModel});return}return gridPrev.apply(this,arguments)}
const goPrev=go;go=function(k){if(k!==tab){X.reset3d();X.resetMini()}return goPrev.apply(this,arguments)}
})();
