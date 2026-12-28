// Atlas-HD v11 -> v12 빌드 스크립트
// 사용: node build-v12.js <입력 v11.html> <출력 v12.html>
const fs = require('fs')
const [src, out] = process.argv.slice(2)
let html = fs.readFileSync(src, 'utf8')

// 뷰어로 구운 구체 썸네일(baked/orbs-*.json) 합치기
function bakedOrbs(){const d=__dirname+"/baked",o={};if(fs.existsSync(d))for(const f of fs.readdirSync(d).sort())if(/^orbs-/.test(f))Object.assign(o,JSON.parse(fs.readFileSync(d+"/"+f,"utf8")));return JSON.stringify(o)}
// 미리 찍은 3D 카드 그림(baked/cards/<묶음>/<이름>.webp) 합치기
// Blender에서 만든 모델(baked/blend/<이름>.bin)과 옷감(baked/cloth)
function bakedBin(k){const d=__dirname+'/baked/'+k,o={};if(fs.existsSync(d))for(const f of fs.readdirSync(d).sort())if(f.endsWith('.bin'))o[f.slice(0,-4)]='data:application/x-atlas;base64,'+fs.readFileSync(d+'/'+f).toString('base64');return JSON.stringify(o)}
// 블렌더 보기는 사물 전체의 렌더가 다 찍힌 뒤에 넣음
const BLENDER_ALL=(()=>{const d=__dirname+'/baked/cards/',n=k=>{try{return fs.readdirSync(d+k).filter(f=>f.endsWith('.webp')).length}catch{return 0}};return n('blender')>=n('object')})()
function bakedCards(){const d=__dirname+'/baked/cards',o={};if(fs.existsSync(d))for(const k of fs.readdirSync(d).sort()){if(!BLENDER_ALL&&k.startsWith('blend'))continue;o[k]={};for(const f of fs.readdirSync(d+'/'+k).sort())if(f.endsWith('.webp'))o[k][f.slice(0,-5)]='data:image/webp;base64,'+fs.readFileSync(d+'/'+k+'/'+f).toString('base64')}return JSON.stringify(o)}
function once(oldText, newText, label) {
  const i = html.indexOf(oldText)
  if (i < 0) throw Error('못 찾음: ' + label)
  if (html.indexOf(oldText, i + oldText.length) >= 0) throw Error('여러 번 나옴: ' + label)
  html = html.slice(0, i) + newText + html.slice(i + oldText.length)
}

/* ───────── 1. 버그 수정 ───────── */

// 1-1 시작 화면이 '악기 · 효과음'으로 열리던 문제 → 추천 컬렉션
once(":'같은 조명에서 금속의 색과 결을 비교하세요. 회전으로 가공 방향을 바꿀 수 있어요.'", ":s.v18?'반복을 올려 무늬 크기를, 돌출 높이로 실제로 튀어나오는 깊이를 맞춰 보세요. 색상·노멀·거칠기 맵은 1024px로 저장돼요.':'같은 조명에서 금속의 색과 결을 비교하세요. 회전으로 가공 방향을 바꿀 수 있어요.'", 'v18 소재 설명')
once("oc(i,i.mat),q2(i,s)}nn()}function ps()","oc(i,i.mat),q2(i,s)}window.__relief?.open(Ql(),Ti,s,t[1],{Geo:M0,F32:Je,draw:nn,parts:Ql});window.__fur?.(Ql(),s,{Mesh:Qe,Mat:V0,Tex:S0,rep:bt,Color:_e});nn()}function ps()","v19 털 · v20 돌출 레이어")
once("function fr(s){tc=s,","function fr(s){window.__relief?.plain(s);tc=s,","v20 원본 비교")
// v22 적은 메뉴 채우기: 스타일 도감 · SNS 템플릿 · 유리 버튼 (그림은 v22-more.js, 목록은 v22-list.js)
const ICONS23 = JSON.parse(fs.readFileSync(__dirname + '/v23-icons.json', 'utf8'))
const FRESH = { pbr: require('./pbr-list.js').PBR_FRESH, icon: ICONS23.rows.split('\n').length + ICONS23.korea.length }
once("filtered=all.filter(o=>!group||(", "filtered=all.filter(o=>!group||(group==='신규'&&(tab==='icon'||tab==='pbr')?!!o.fresh:tab==='icon'&&(group==='선'||group==='채움')?(o.set==='F')===(group==='채움'):", 'v23 새 항목·채움 필터')
once("$('heading').textContent=query?'검색 결과 '", "if(tab==='icon'&&query&&window.__iconSort)filtered=__iconSort(filtered,query);$('heading').textContent=query?'검색 결과 '", 'v23 아이콘 검색 순서')
once("{go(k);if(k==='actor'){group='신규';grid()}}", "{go(k);if(k==='pbr'||k==='icon'){group='신규';grid()}}", 'v23 신규 바로가기')
once("return '<!--\\n'+lic+'\\n-->\\n'+icons[s.id].replace(", "return '<!--\\n'+(window.__iconLic?__iconLic(s):lic)+'\\n-->\\n'+icons[s.id].replace(/currentColor/g,s.color).replace(", 'v23 아이콘 라이선스·채움색')
once("field(d,'선 굵기','stroke',[.5,4,.1]);$('explain').textContent='Lucide · SVG 벡터 경로와 라이선스가 함께 저장됩니다.'", "if(s.set!=='F')field(d,'선 굵기','stroke',[.5,4,.1]);$('explain').textContent=({T:'Tabler · ',F:'Tabler 채움 · ',K:'Form Atlas가 그린 아이콘 · '}[s.set]||'Lucide · ')+'SVG 벡터 경로와 라이선스가 함께 저장됩니다.'", 'v23 아이콘 설정')
once("row('stroke','선 굵기 보정')", "if(s.set!=='F')row('stroke','선 굵기 보정')", 'v23 채움 굵기 숨김')
once("if(k==='glass'){field(d,'불투명도','alpha',[0,100]);field(d,'배경 흐림','blur',[0,36])}", "if(k==='glass'){s.reliefNo??=Math.max(0,__glass34.RELIEF.indexOf(s.relief||''));field(d,'뒤 배경','scene',__glass34.SCENE);field(d,'굴절 무늬','reliefNo',__glass34.NAME,()=>{s.relief=__glass34.RELIEF[+s.reliefNo];redraw()});field(d,'무늬 간격','pitch',[4,60]);field(d,'무늬 깊이','refract',[0,140]);field(d,'가장자리 렌즈','edge',[0,70]);field(d,'색 갈라짐','split',[0,100]);field(d,'불투명도','alpha',[0,100]);field(d,'배경 흐림','blur',[0,36,.1])}", 'v34 유리 설정')
const v22 = require('./v22-list.js'), n22 = v22.styles.split('\n').length, n30s = 18
once("layered paper cut art poster|페이퍼컷 포스터`)", "layered paper cut art poster|페이퍼컷 포스터\n" + v22.styles + "`)", 'v22 도감 목록')
once("function poster(i){\n let c=canvas(),g=c.getContext('2d'),pi=Math.PI", `const posterFonts=()=>Promise.all([AtlasExtra.loadShots(),AtlasExtra.loadFonts(window.__styleFonts)])
// 도감 카드: 화면에 가까워지면 한 장씩 그림
let seen33,line33=[],busy33=false
async function draw33(){if(busy33)return;busy33=true;await posterFonts();while(line33.length){const c=line33.shift();if(!c.isConnected)continue;try{c.getContext('2d').drawImage(poster(c._i),0,0)}catch(e){console.warn(e)}c.style.opacity=1;await new Promise(r=>setTimeout(r,8))}busy33=false}
function lazyPoster(i){const c=canvas();c._i=i;c.style.cssText='opacity:0;transition:opacity .25s';seen33??=new IntersectionObserver(L=>{for(const e of L)if(e.isIntersecting){seen33.unobserve(e.target);line33.push(e.target)}draw33()},{rootMargin:'400px'});seen33.observe(c);return c}
function poster(i,q=1){
 let c=canvas(720*q,480*q),g=c.getContext('2d'),pi=Math.PI;if(q!==1)g.scale(q,q)`, 'v33 도감 크기·차례 그리기')
once("if(isStyle)card.append(poster(i))", "if(isStyle)card.append(lazyPoster(i))", 'v33 도감 카드')
once("if(isStyle){let art=poster(i);stage.append(art);btn(p,'도감 예시 PNG',()=>art.toBlob(b=>dl(b,item[1]+'.png')),'gAlt')", "if(isStyle){let art=canvas(1440,960);const put=()=>art.getContext('2d').drawImage(poster(i,2),0,0);posterFonts().then(put);stage.append(art);btn(p,'도감 예시 PNG · 2160px',()=>posterFonts().then(()=>poster(i,3).toBlob(b=>dl(b,item[1]+'.png'))),'gAlt')", 'v33 도감 크게 보기')
once(" bg(paper)\n switch(i){", " bg(paper);if(window.__styles33?.(i,g))return c\n switch(i){", 'v33 도감 그림')
once("g.lineTo(735,490);g.fill()}break\n }", "g.lineTo(735,490);g.fill()}break\n default:__more22.poster(i,g)\n }", 'v22 도감 그림')
once("order.unshift(...order.splice(-3))", "order.unshift(...order.splice(-" + n22 + "));order.unshift(...order.splice(" + (n22 - n30s) + "," + n30s + "))", 'v22 도감 순서')
once("(isStyle?i>=arr.length-3:", "(isStyle?i>=arr.length-" + n30s + ":", 'v22 도감 신규 표시')
once("그래픽 스타일 도감 · 27", "그래픽 스타일 도감 · " + (27 + n22), 'v22 도감 제목')
once("k==='guide'?27:", "k==='guide'?" + (27 + n22) + ":", 'v22 도감 개수')
once("['감성 기록','Diary','COLLECTED MOMENTS','#e9deca','#3c4730']]", "['감성 기록','Diary','COLLECTED MOMENTS','#e9deca','#3c4730']," + v22.templates.map(t => JSON.stringify(t)).join(',\n') + "]", 'v22 템플릿 목록')
once("type(title,540,H-155,164*n,'italic Georgia');type(sub,540,H-63,29);break\n }", "type(title,540,H-155,164*n,'italic Georgia');type(sub,540,H-63,29);break\n default:__more22.post(i-8,{g,o,img,H,a,b})\n }", 'v22 템플릿 그림')
once("img=photo||pics[i%pics.length],art", "img=photo||(i>7?__more22.pic(i):pics[i%pics.length]),art", 'v22 템플릿 사진')
once("font:100},pics[j%pics.length],true)", "font:100},j>7?__more22.pic(j):pics[j%pics.length],true)", 'v22 템플릿 카드')
once("['sub','설명','text']", "['sub',i>7?'설명 · / 로 나누기':'설명','text']", 'v22 템플릿 설명 칸')
once("v=fields[key]=field(p,name,o[key],type,60)", "v=fields[key]=field(p,name,o[key],type,key==='sub'?160:60)", 'v22 템플릿 글자 수')
once("edit((i+1)%8,", "edit((i+1)%templates.length,", 'v22 다음 디자인')
once("SNS 템플릿 · 8'", "SNS 템플릿 · " + (8 + v22.templates.length) + "'", 'v22 템플릿 제목')
once("k==='posts'?8:", "k==='posts'?" + (8 + v22.templates.length) + ":", 'v22 템플릿 개수')
once("wave2.slice().sort((a,b)=>{","wave2.slice().sort((a,b)=>{const nw=s=>+!/(vitre|texture)-/.test(s.id+' '+s.key);if(nw(a)!==nw(b))return nw(a)-nw(b);",'v30 새 버튼 먼저')
once("'신규 컬렉션 · 44'", "'신규 컬렉션 · '+wave2.length", 'v22 신규 개수')
once("신규 소스 27개를 아래에 모았어요. SNS 템플릿 8개와 모션·오버레이·도감 각 3개는 바로가기로 확인하세요.", "신규 소스를 아래에 모았어요. 버튼 말고 다른 메뉴에 새로 들어간 소스는 아래 바로가기에서 볼 수 있어요.", 'v22 신규 안내')
once("for(let k of ['posts','actor','wrap','guide'])btn($('filters'),types[k][0]+(k==='posts'?' +8 ↗':' +3 ↗')", "for(let [k,n] of [['pbr',"+FRESH.pbr+"],['game',56],['mini',28],['object',625],['scene',72],['text3d',62],['hdri',32],['camera',38],['place', 150],['light',28],['posts',32],['wrap',16],['fabric',37],['sticker',50],['gradient',55],['textfx',35],['frame',31],['guide',18],['optic',21],['react',16]])if(types[k])btn($('filters'),types[k][0]+' +'+n+' ↗'", 'v22 신규 바로가기')
once("if(s.surfaceCSS&&!off.surface)skin=s.surfaceCSS", "if(glass&&s.rim)skin+=';'+s.rim;if(s.surfaceCSS&&!off.surface)skin=s.surfaceCSS", 'v22 유리 테두리')
// v21 불러온 3D 파일: 무늬 맞춤 방식 고르기 (계산은 v21-fit.js)
once('<select id=part></select>','<select id=part></select><select id=fitMode aria-label="무늬 맞춤 방식" title="불러온 모델에 무늬를 입히는 방식" hidden><option value=auto>무늬 자동 맞춤</option><option value=box>입체로 감싸기</option><option value=tube>원통으로 감싸기</option><option value=uv>파일의 UV 그대로</option></select>','v21 무늬 맞춤')
once('if(s.attributes.uv)return;s.computeBoundingBox()','if(s.attributes.uv)return;s._noUV=true;s.computeBoundingBox()','v21 UV 없는 파일')
once('...Ti.map((o,a)=>new Option(a+1+"  "+o.name,a))),W2()','...Ti.map((o,a)=>new Option(a+1+"  "+o.name,a))),window.__fit?.view(Ti),W2()','v21 화면 맞춤')
once('tn.position.set(.8,.54,3.45*Math.max(1,1/tn.aspect))','tn.position.set(.8,.54,3.45*Math.max(1,1/tn.aspect)).multiplyScalar(window.__fit?.far||1)','v21 화면 맞춤 거리')
// v20 실제 돌출: 켜고 끄기 · 슬라이더 · 소재 ZIP의 높이 맵 (형상 계산은 v20-relief.js)
once("row('normal','노멀 맵 · 요철');", "if(!s.liquid&&!s.fur)row('rise','실제 돌출 · 형상');row('normal','노멀 맵 · 요철');", 'v20 켜고 끄기')
once("if(o.normal)v.normal=0;if(o.flow)", "if(o.normal){v.normal=0;Object.defineProperty(v,'heightFrom',{value:s.files[1]})}if(o.rise)v.rise=0;if(o.flow)", 'v20 상태')
once("['노멀 강도','normal',[0,3,.05]],", "...(s.liquid||s.fur?[]:[['돌출 높이','rise',[0,300,5]]]),['노멀 강도','normal',[0,3,.05]],", 'v20 슬라이더')
once("GLB는 정규화된 모델과 적용된 재질을 저장합니다.'", "GLB는 정규화된 모델과 적용된 재질을 저장하고, 튀어나온 형상도 그대로 담습니다.'", 'v20 안내')
once("if(s.cat==='pbr')mapNames.forEach((n,i)=>obj[n]=decode(s.files[i]))", "if(s.cat==='pbr'){mapNames.forEach((n,i)=>obj[n]=decode(s.files[i]));const h=__relief.png(s);if(h)obj['height.png']=decode(h)}", 'v20 높이 맵 저장')
once("export async function createMaterial(THREE, { gltf = false } = {}) {", "${__relief.info(s)?`// 실제 돌출: createMaterial(THREE, { displacement: ${__relief.info(s).depth} }) · 반지름 1 구체 기준 깊이. 촘촘한 모형(예: SphereGeometry(1, 768, 384))이 필요합니다.\n`:''}export async function createMaterial(THREE, { gltf = false, displacement = 0 } = {}) {", 'v20 코드 옵션')
once("Promise.all(['color.webp','normal-gl.webp','roughness.webp'].map(", "Promise.all(['color.webp','normal-gl.webp','roughness.webp',...(displacement ? ['height.png'] : [])].map(", 'v20 코드 맵')
once("const [map,normalMap,roughnessMap] = textures", "const [map,normalMap,roughnessMap,displacementMap = null] = textures", 'v20 코드 맵 받기')
once("color: settings.tint, map, normalMap, roughnessMap, side: THREE.DoubleSide,", "color: settings.tint, map, normalMap, roughnessMap, side: THREE.DoubleSide,\n    displacementMap, displacementScale: displacement, displacementBias: -displacement,", 'v20 코드 돌출')
// v24 소재 이미지 내려받기·다시 올리기 (화면은 v24-maps.js)
once("else if(s.proc)ensureMaps(s);pbr.open(resolveState(s))","else if(s.proc)ensureMaps(s);__maps24.ready(o,s);pbr.open(resolveState(s))","v24 올린 이미지 다시 입히기")
once("s.files=surfaceMaps(s,1024);let img=d.querySelector('.maps img');if(img)img.src=s.files[0];","__maps24.base(o,s,surfaceMaps(s,1024));","v24 원색 바꾸기")
once("let r=el(d,'div','maps');s.files.forEach((x,i)=>{let b=btn(r,['색상','노멀 GL','거칠기'][i],()=>dl(decode(s.files[i]),mapNames[i]));let im=new Image;im.src=x;b.prepend(im)})\nel(d,'small','','맵을 눌러 개별 저장 · 1024 × 1024')","__maps24.panel(o,s,d)","v24 소재 이미지 칸")
// v26 3D 소재 조명 셋업 (화면은 v26-studio.js)
// 그래픽 장치가 다시 시작되면 구워 둔 환경 빛이 사라져 소재가 까맣게 보임: 다시 굽고 새로 그림
once("let s=new ls(b0),e=new pa;it.environment=s.fromScene(e,.04).texture,e.dispose(),s.dispose(),", "let bakeEnv=()=>{let s=new ls(b0),e=new pa;it.environment=s.fromScene(e,.04).texture;e.dispose();s.dispose()};bakeEnv();o0('canvas').addEventListener('webglcontextrestored',()=>setTimeout(()=>{bakeEnv();b0.shadowMap.needsUpdate=!0;Bt&&Bt.traverse(o=>{for(let m of [].concat(o.material||[]))m.needsUpdate=!0});ya();nn()},0));", '그래픽 재시작 뒤 환경 빛')
once('"model.glb")','(window.__name3d?.()||"model")+".glb")','3D 소재 파일 이름')
once("window.pbr={open(s)","window.__pbrX={get sel(){return Ql()},get all(){return Ti},get root(){return Bt},get mine(){return !!xa},get type(){return o0('modelType').value},get lamps(){return Kl},F32:Je,Tex:S0,draw:nn,shadow(){b0&&(b0.shadowMap.needsUpdate=true)},config(){return v0},light(o){let q=v0.q;Object.assign(v0,o);v0.q=q;ds=0;Qn();ps()},studio(){let q=v0.q;v0=sc(0);v0.q=q;v0.ex=.87;v0.bg='#e2e3e0';ds=0;Qn();ps()}};window.pbr={open(s)","v26 뷰어 접근")
once("t.penumbra=e.soft)}ya()}function L8(s){","t.penumbra=e.soft)}window.__lamps?.(v0,Kl);ya()}function L8(s){","v26 조명 훅")
// 구체·매듭 모형: 무늬가 가로로 늘어나지 않게 UV 비율 보정
once("new zs(1,96,64)","__uvFix(new zs(1,96,64),2)","v19 구체 UV")
once("new ks(.63,.21,240,36)","__uvFix(new ks(.63,.21,240,36),8)","v19 매듭 UV")
once("function ic(s){let e=new G0;","function __uvFix(g,k){let a=g.attributes.uv;for(let i=0;i<a.count;i++)a.setX(i,a.getX(i)*k);return g}function ic(s){let e=new G0;","v19 UV 보정 함수")
// 오버레이: 모든 효과가 같은 그라디언트 위에 얹혀 잘 안 보이던 것을 효과별 어울리는 예시로 교체
const OV24=require('./v24-list.js')
// v30: 오버레이 16종을 목록 끝(36번부터)에 더함 (v30-overlay.js)
const OV30=require('./v30-overlay.js');Object.assign(OV24.list,OV30.list);Object.assign(OV24.quick,OV30.quick)
{const n=36+Object.keys(OV30.list).length;once("k==='wrap'?36:","k==='wrap'?"+n+":",'v30 오버레이 개수');once('이미지 오버레이 · 36','이미지 오버레이 · '+n,'v30 오버레이 제목')}
once('classic plastic wrap texture|기존 비닐|screen|88`)','classic plastic wrap texture|기존 비닐|screen|88\n'+OV30.names+'`)','v30 오버레이 이름')
once("let sample,source,activeStyle=1",`const list24=${JSON.stringify(OV24.list)},text24=${JSON.stringify(OV24.text)},sampleCache={}
const before24=${JSON.stringify(OV24.before)},S25=()=>window.AtlasExtra?.samples25
function sampleFor(i){const n=list24[i]?.[4];if(S25()?.has(n)&&S25().ready())return S25().get(n);const k=before24[i]??5;return sampleCache[k]??=typeof k==='number'?poster(k):['film','dusk','pool','dune','citrus'].includes(k)?__ov24.photo(k,1500,1000,AtlasExtra):AtlasExtra.photo(k,1500,1000)}
// 새 그림 엔진(WebGL2)을 쓸 수 있을 때만 기본값·합성 방식·조절 항목을 바꿈. 아니면 예전 방식 그대로
let up24=()=>{up24=()=>{};if(!__ov24.ready())return;for(const i in list24){const [mode,alpha,v,extra]=list24[i];fx[i][5]=mode;fx[i][6]=alpha;if(text24[i])fx[i][2]=text24[i];v.forEach((x,j)=>specs[i][j][3]=x);specs[i].push(...extra)}}
const NAME25={perfume:'향수',citrus:'감귤',tulip:'튤립',wall:'거실 벽',coffee:'커피',shapes:'아치 조형',pool:'수영장',dune:'모래 언덕',coast:'노을 바다',dusk:'산 능선',night:'밤거리',blue:'파란 포스터',exhibit:'전시 포스터',type:'글자 포스터',gold:'금색 로고',invite:'초대장',sunday:'그림 포스터'},picked25=new Map(),SHOW25=['perfume','citrus','tulip','wall','coffee','shapes','pool','dune','coast','dusk','night','exhibit','blue','sunday','type','gold','invite']
const photoOn=i=>fx[i][5]==='source-over'||i===1
specs.push(...${JSON.stringify(OV30.specs)})
let sample,source,activeStyle=1`,"v24 오버레이 기본값·예시")
once("function texture(i,w,h,angle,opt=defaults(i),base=null){","function texture(i,w,h,angle,opt=defaults(i),base=null){up24();\n if(__ov24.has(i)){const c=__ov24.render(i,w,h,angle,opt,photoOn(i)&&(opt.mode===fx[i][5]||opt.mode===undefined)?base:null,plastic);if(c)return c}","v24 오버레이 그림")
once("if(k!==prev||[5,8,14,23,24,34].includes(o.second))","if(k!==prev||photoOn(o.second))","v24 두 번째 질감")
once("let token=++ticket,isStyle=k==='guide'","up24();let token=++ticket,isStyle=k==='guide'","v24 목록 준비")
once(":i>=23&&i<35)?'NEW · ':''",":false)?'NEW · ':''","v24 오래된 신규 표시")
once("let order=Array.from(arr.keys());if(!isStyle){let first=[4,8,0,23,24,14,33,34,25,29,26,27,28,30,31,32]","let order=Array.from(arr.keys());if(!isStyle){let first=[42,0,38,24,39,26,41,4,47,8,50,7,36,28,45,29,14,23,25,6,20,33,34,9,3,5,10,27]","v24 순서")
once("if([0,33,35].includes(i)){","if(quick24[i]){const row=el(p,'div','gLine');for(const [name,part] of quick24[i])btn(row,name,()=>{o.v=specs[i].map((a,j)=>part[j]??a[3]);sync();change()})}\n if([0,33,35].includes(i)){","v24 빠른 설정")
once("const photoOn=i=>",`const quick24=${JSON.stringify(OV24.quick)}\nconst photoOn=i=>`,"v24 빠른 설정 값")
// v25 예시 사진 고르기: 불러오기 단추 아래에 사진과 인쇄물을 보여 줌
once("function choice(label,list,initial,fn){","const shelf25=el(p,'div','ov25');function pics25(){shelf25.replaceChildren();const S=S25();if(!S?.ready())return;const now=picked25.get(i)||sample;for(const k of SHOW25){if(!S.has(k))continue;const im=S.get(k),b=btn(shelf25,'',()=>{picked25.set(i,im);sample=im;source=null;dimensions();change();pics25()}),c=document.createElement('canvas');c.width=c.height=96;const w=im.naturalWidth||im.width,h=im.naturalHeight||im.height,q=Math.min(w,h);c.getContext('2d').drawImage(im,(w-q)/2,(h-q)/2,q,q,0,0,96,96);b.append(c);b.setAttribute('aria-label',(NAME25[k]||k)+' 예시로 바꾸기');b.title=NAME25[k]||k;b.setAttribute('aria-pressed',!source&&im===now)}}pics25()\n function choice(label,list,initial,fn){","v25 예시 사진 고르기")
once("합성은 활성화된 두 질감과 원본의 굴절을 포함합니다. 단독 텍스처는 첫 질감의 빛·음영만 저장해요.","합성은 두 질감과 사진의 굴절까지 담아요. 단독 텍스처는 첫 질감의 빛·그늘만 투명하게 저장해요. 무늬는 저장 크기에 맞춰 새로 그려서 8K에서도 흐려지지 않아요.","v24 저장 안내")
once("let o=edits[i]??=defaults(i),out,layer,cache","sample=picked25.get(i)||sampleFor(i);let o=edits[i]??=defaults(i),out,layer,cache;if(S25()&&!S25().ready())S25().load().then(()=>{if(!p.isConnected)return;sample=picked25.get(i)||sampleFor(i);if(!source){dimensions();render()}pics25()})","v19 효과별 예시 선택")
once("btn(more,'예시 이미지로',()=>{source=sample;","btn(more,'기본 예시로',()=>{source=null;picked25.delete(i);sample=sampleFor(i);","v19 예시 되돌리기")
once("img.src=stills11[i];card.append(img)","img.src=(window.__still19||[])[i]||stills11[i];card.append(img)","v19 오버레이 카드")
// v32: 조작 UI 예제 36개를 실제 앱 화면처럼 새로 만듦
{const a=html.indexOf('function widget(root,i,o){'),b=html.indexOf('const labs=[',a);if(a<0||b<0)throw Error('v32 조작 UI');html=html.slice(0,a)+'const PIC32='+JSON.stringify(Object.values(JSON.parse(fs.readFileSync(__dirname+'/baked/ui-pics.json','utf8'))))+';const PHOTO32=PIC32.map(u=>{const m=new Image();m.src=u;return m});\n'+fs.readFileSync(__dirname+'/v32-widgets.js','utf8')+html.slice(b)}
once("const palettes=['#8570fc','#ff567a','#24a6bd','#e37630','#367fec','#be52da']","const palettes=['#c4452f','#2f6b5c','#2b5a94','#b06a26','#35506b','#8d3c4c']",'v32 강조색')
once("skin:[0,0,0,0,0,3,1,0,1,2,0,3][i%12],speed:480","skin:({5:3,6:1,10:3,13:3,14:3,18:3,24:1,25:3,29:3,31:1})[i]||0,pics:[2,7,12,20,28,31,33,34,35].includes(i)?PIC32:[],speed:480",'v32 기본 바탕')
once("spark:[7,9,17,28].includes(i)","spark:i===7",'v32 반짝임')
once("['네온','클래식','코믹','파스텔'].forEach","['밝게','어둡게','만화','차분하게'].forEach",'v32 바탕 이름')
once("max-width:580px;margin:10vh auto","max-width:580px;margin:10vh auto;font-family:Pretendard,Inter,Apple SD Gothic Neo,Noto Sans KR,system-ui,sans-serif",'v32 내보내기 글꼴')
// v32: 제작 도구 기본 그림을 사진으로
once("scene(c,.46,o);let req;","const ph=PHOTO32[[1,2,4,2,6,5,1,7,2,0,3,5][i]],up=p=>scene(c,p,o,ph.naturalWidth?ph:null);ph.decode().catch(()=>{}).then(()=>up(.46));let req;",'v32 제작 도구 카드')
once("scene(c,((now-start)/3000)%1,o);req=","up(((now-start)/3000)%1);req=",'v32 제작 도구 재생')
once("cancelAnimationFrame(req);scene(c,.46,o)}","cancelAnimationFrame(req);up(.46)}",'v32 제작 도구 멈춤')
once("layers:[],duration:4},img,p=.48","layers:[],duration:4},img=PHOTO32[[1,2,4,2,6,5,1,7,2,0,3,5][i]],p=.48",'v32 제작 도구 사진')
once("f.addColorStop(0,'white');f.addColorStop(.43,j%2?'#ffb489':co);f.addColorStop(1,'#241951')","f.addColorStop(0,j%2?'#ffe9cf':'#f0b79c');f.addColorStop(.4,j%2?'#e9a45c':co);f.addColorStop(1,j%2?'#8a4a1c':'#3d140c')",'v32 공 색')
once("return {list,async use(img)","return {list,async bake19(i,q=.86){await loaded;up24();const im=sampleFor(i),p=canvas(1440,960),k=Math.max(1440/im.width,960/im.height),g=p.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(im,(1440-im.width*k)/2,(960-im.height*k)/2,im.width*k,im.height*k);const d=defaults(i);if(i===10)d.v[0]=16;const o=compose(p,texture(i,1440,960,0,d,p),d.mode,d.alpha),c=canvas(960,640),h=c.getContext('2d');h.imageSmoothingQuality='high';h.drawImage(o,0,0,960,640);return c.toDataURL('image/webp',q)},async use(img)","v19 카드 굽기")
once('switchSet(2);go("audio")', 'switchSet(false);go("home")', '시작 탭')
// 시작 시 '엄선'이 잠깐 선택돼 보이던 문제 (실제 기본값은 고품질)
once('<button id=curate class=on>엄선</button><button id=quality>고품질</button>',
     '<button id=curate>엄선</button><button id=quality class=on>고품질</button>', '에디션 기본값')

// 1-2 SNS 보드 저장 키가 파일 경로에 묶여 있던 문제 → 고정 키 + 이전 데이터 자동 이전
once("const boardKey='atlasSocialV1:'+location.pathname", `const boardKey='atlasSocialV1'
async function legacyBoard(){
 let best=null
 try{best=await new Promise((yes,no)=>{let req=indexedDB.open('FormAtlasReferences',1);req.onerror=()=>no(req.error);req.onupgradeneeded=()=>req.result.createObjectStore('boards');req.onsuccess=()=>{let d=req.result,tx=d.transaction('boards','readonly'),cur=tx.objectStore('boards').openCursor(),found=null;cur.onsuccess=()=>{let c=cur.result;if(!c)return;if(String(c.key).startsWith('atlasSocialV1:')&&c.value&&(!found||c.value.time>found.time))found=c.value;c.continue()};tx.oncomplete=()=>{d.close();yes(found)};tx.onabort=()=>{d.close();no(tx.error)}}})}catch{}
 try{for(let i=0;i<localStorage.length;i++){let k=localStorage.key(i);if(k&&k.startsWith('atlasSocialV1:')){let v=JSON.parse(localStorage.getItem(k)||'null');if(v&&(!best||v.time>best.time))best=v}}}catch{}
 return best
}`, '보드 키')
once('try{data=await dbAccess()}catch{}',
     'try{data=await dbAccess()}catch{}\n try{if(!data&&!localStorage.getItem(boardKey)){let old=await legacyBoard();if(old?.items?.length){data=old;dbAccess(old).catch(()=>{})}}}catch{}', '보드 이전')

// 1-3 쓰이지 않는 이전 버전 화면과 빈 데이터 제거
once('<div id=legacy hidden><div class=spread><button id=leave>← 라이브러리</button><small>이전 버전 · 실험용 프리셋</small></div><iframe id=previous allow="clipboard-write"></iframe></div>', '', 'legacy 화면')
once('<script id="archive" type="application/json">""</script>', '', 'archive 데이터')
once("$('leave').onclick=()=>{$('legacy').hidden=true;$('previous').srcdoc=''}", '', 'legacy 핸들러')

// 1-4 외부 링크처럼 보이던 버튼 문구
once('이전 신규 44개 보기 ↗', '신규 44개만 보기', '신규 버튼')

/* ───────── 2. 사용성 ───────── */

// 2-1 큰 데이터 블록은 읽은 뒤 DOM 텍스트를 비워 메모리 절약 (각 블록은 한 번만 읽음)
once('json=id=>JSON.parse($(id).textContent)',
     "json=id=>{let e=$(id),t=e.textContent,v=JSON.parse(t);if(t.length>2e5)e.textContent='';return v}", 'json 헬퍼')

// 2-2 검색: 한글 별칭 부분 일치 + 빈 결과 안내
once('let alias={', `let aliasCache={}
// 검색어에 든 한글 낱말을 영어 이름으로. 더 긴 낱말에 들어 있는 짧은 낱말은 뺌 (자동차 ⊃ 자동)
function aliasHits(q){if(aliasCache.q===q)return aliasCache.h;let ks=alias[q]?[q]:Object.keys(alias).filter(k=>k.length>1&&q.includes(k));ks=ks.filter(k=>!ks.some(l=>l!==k&&l.includes(k)));aliasCache={q,h:ks.map(k=>alias[k].split('|').map(a=>new RegExp('(^|-)'+a+'s?(-|$)')))};return aliasCache.h}
function aliasMatch(q,name){let h=aliasHits(q);return h.length>0&&h.every(a=>a.some(r=>r.test(name)))}
function emptyState(p){
 let w=el(p,'div','emptyState'),raw=$('query').value.trim()
 el(w,'strong','',query?'“'+raw+'”에 맞는 소스가 없어요':tab==='fav'?'아직 저장한 소스가 없어요':tab==='recent'?'아직 열어 본 소스가 없어요':'조건에 맞는 소스가 없어요')
 el(w,'p','',query?(tab==='home'?'다른 표현이나 영어 이름으로 검색해 보세요.':'다른 메뉴에 있을 수 있어요. 전체에서 다시 찾아보세요.'):tab==='fav'?'카드 오른쪽 아래 책갈피 버튼을 누르면 여기에 모여요. 다른 브라우저에서 내보낸 파일이 있다면 위의 ‘가져오기’를 누르세요.':tab==='recent'?'카드 이름을 눌러 상세 화면을 열면 최근 30개가 여기에 쌓여요.':'다른 필터를 선택해 보세요.')
 let r=el(w,'div','row')
 if(query){if(tab!=='home')btn(r,'전체 메뉴에서 검색',()=>{go('home');$('query').value=raw;query=raw.toLowerCase();grid()},'primary');btn(r,'검색어 지우기',()=>{$('query').value='';query='';grid();$('query').focus()})}
 else if(group)btn(r,'필터 해제',()=>{group='';grid()})
}
let alias={`, '별칭 함수')
// v15: 캐릭터 스킬 이펙트를 게임 이펙트 탭에서 쓰도록 노출 (캐릭터는 기본으로 숨김)
once('return {listCards}', 'return {listCards,edit,paint,moves,opts}', '모션랩 노출')
once('const opts=moves.map(a=>({color:a[5],distance:334,actor:true,trail:true,flash:true,particles:true,shadow:true,', 'const opts=moves.map((a,i)=>({color:a[5],distance:334,actor:i<8,trail:true,flash:true,particles:true,shadow:i<8,', '스킬 캐릭터 숨김')
once("dlg.onclose=()=>{start(false);if(tab==='actor')listCards()}", "dlg.onclose=()=>{start(false);if(window.__skillsRefresh)window.__skillsRefresh()}", '스킬 닫기')
once("tags=[...extras,...tags];let p=$('filters')", "tags=[...new Set([...(tab==='pbr'?['신규']:[]),...extras,...tags])];let p=$('filters')", '필터 중복 제거')
// 소카테고리 버튼마다 몇 개 들었는지 적음 (이름에 이미 숫자가 있으면 그대로)
once("filtered=all.filter(o=>!group||(", "const inGroup=(o,group)=>!group||(", '묶음 조건 떼어 내기 1')
once("extras.indexOf(group):group===o.group))", "extras.indexOf(group):group===o.group);filtered=all.filter(o=>inGroup(o,group));if(!newOnly)for(const b of p.children){const t=b.textContent;if(b.tagName==='BUTTON'&&!/\\d$/.test(t)){const s=document.createElement('small');s.className='fCount';s.textContent=all.filter(o=>inGroup(o,t==='전체'?'':t)).length;b.append(s)}}", '묶음별 개수')
once("all=all.filter(s=>[s.id,s.name,s.group,s.label,types[s.cat][0]]", "all=all.filter(s=>[s.id,s.name,s.group,s.label,s.theme,types[s.cat][0]]", '테마 검색')
once("(s.cat==='icon'&&alias[query]&&s.name.includes(alias[query]))",
     "(s.cat==='icon'&&aliasMatch(query,s.name))", '아이콘 별칭 검색')
once("if(!filtered.length)el(p,'p','','조건에 맞는 소스가 없습니다.')", 'if(!filtered.length)emptyState(p)', '빈 결과')

// 2-3 즐겨찾기 버튼 상태를 보조기기에 전달
once("star.innerHTML=icons.bookmark;star.title='즐겨찾기'",
     "star.innerHTML=icons.bookmark;star.title='즐겨찾기';star.setAttribute('aria-pressed',fav(s))", '즐겨찾기 상태')

// 2-5 구체 썸네일: 카드와 같은 4:3으로 구웠으므로(bake.js) 그림자·배경까지 이미지로 꽉 채움
once("a.style.cssText='height:100%;width:100%;object-fit:contain;display:block';tile.style.background=s.screen?'#eeece7':'#e5e5e5'", "a.style.cssText='height:100%;width:100%;object-fit:cover;display:block';tile.style.background='#e3e3e1'", '구체 썸네일 채움')

// 2-4 파비콘·설명
once('<title>Form Atlas · Optical Studio HD</title>', `<title>Form Atlas · Optical Studio HD</title>
<meta name="description" content="버튼·모션·3D 소재·효과음·아이콘을 바로 눌러 보고 소스로 가져가는 오프라인 디자인 라이브러리">
<meta name="theme-color" content="#f3f2ee">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%2324261f'/%3E%3Cpath d='M16 6 6 11l10 5 10-5-10-5Zm-10 10 10 5 10-5M6 21l10 5 10-5' fill='none' stroke='white' stroke-width='2' stroke-linejoin='round'/%3E%3C/svg%3E">`, '메타')

/* ───────── 4. 새 기능: 최근 본 소스 · 다크 모드 · 단축키 · 즐겨찾기 백업 ───────── */

// 최근 본 소스 탭을 목록 로직에 연결
once(":tab==='fav'?db.filter(fav):db.filter(o=>o.cat===tab)", ":tab==='fav'?db.filter(fav):tab==='recent'?recentList():db.filter(o=>o.cat===tab)", '최근 목록')
once("if(tab!=='home'&&tab!=='fav')all=", "if(tab!=='home'&&tab!=='fav'&&tab!=='recent')all=", '최근 정렬 제외')
once("let tags=tab==='home'||tab==='fav'||tab==='icon'?[]", "let tags=tab==='icon'?window.__iconTags||[]:tab==='home'||tab==='fav'||tab==='recent'?[]", '최근 필터 제외')
once("k==='fav'?db.filter(fav).length:", "k==='fav'?db.filter(fav).length:k==='recent'?recentList().length:", '최근 개수')

// 다크 모드 깜빡임 방지: 렌더 전에 테마 적용
once('<meta name="theme-color" content="#f3f2ee">', `<meta name="theme-color" content="#f3f2ee">
<script>try{if(localStorage.getItem('atlas-theme')==='dark')document.documentElement.classList.add('dark')}catch{}</script>`, '테마 초기화')

// 상단 바 테마 버튼, 사이드바 도구
once('<button id=toggleSize>작게 보기</button>', '<button id=themeTop class=iconBtn aria-label="다크 모드 전환" title="다크 모드 (D)"></button><button id=toggleSize>작게 보기</button>', '테마 버튼')
once('<button id=about>출처 · 사용 안내</button>', '<button id=themeSide></button><button id=keysSide></button><button id=about>출처 · 사용 안내</button>', '사이드 도구')

/* ───────── 3. 디자인 토큰 ───────── */

// 정적 CSS(head 영역)의 파란색 15종·연한 파랑 5종을 토큰으로 통일, 폰트 정리
const headEnd = html.indexOf('<script id="license"')
let head = html.slice(0, headEnd)
const blues = ['#315bff', '#304fff', '#294efa', '#294dff', '#2850e3', '#284eee', '#2647ee', '#244add', '#234ce8', '#234bea', '#2246dc', '#214ae5', '#2046e9', '#1f44ed', '#183bf5']
const softs = ['#edf1ff', '#e6edff', '#e6ecff', '#e6efff', '#f2f5ff']
let count = 0
for (const c of blues) head = head.replace(new RegExp(c + '(?![0-9a-fA-F])', 'g'), () => (count++, 'var(--accent)'))
for (const c of softs) head = head.replace(new RegExp(c + '(?![0-9a-fA-F])', 'g'), () => (count++, 'var(--accent-soft)'))
head = head.replace('font:14px/1.5 Arial,"Apple SD Gothic Neo","Malgun Gothic",sans-serif', 'font:14px/1.5 var(--sans)')
head = head.replace(/(font:[^;{}]*?)\bmonospace\b/g, '$1var(--mono)')
console.log('색상 토큰 치환', count, '곳')

const tokens = `<style id="v12">
:root{--accent:#2449e8;--accent-soft:#edf1ff;--accent-ring:#2449e85c;--ink:#1c2024;--muted:#5f6772;--line:#e2e3e6;--canvas:#f7f8fa;--r-m:12px;--r-l:16px;
--sans:"Segoe UI","Apple SD Gothic Neo","Malgun Gothic",-apple-system,system-ui,Arial,sans-serif;
--mono:ui-monospace,"Cascadia Mono","SF Mono",Consolas,"Malgun Gothic",monospace;
--shadow-1:0 0 0 1px #1018280f,0 1px 2px #1018280a;--shadow-2:0 0 0 1px #c6ccd6,0 12px 26px -10px #10182833}
body{background:var(--canvas);-webkit-font-smoothing:antialiased}
::selection{background:#2449e830}
*{scrollbar-color:#c4c9d1 transparent}
:focus-visible{outline:3px solid var(--accent-ring);outline-offset:2px}
button:focus-visible{outline:3px solid var(--accent-ring);outline-offset:2px}
.card,.gCard,.cCard{border-radius:var(--r-l)}
.tile{border-radius:var(--r-l) var(--r-l) 0 0}
.card{box-shadow:var(--shadow-1);transition:box-shadow .2s}
.card:hover{box-shadow:var(--shadow-2)}
.gCard{transition:border-color .2s,transform .2s,box-shadow .2s}.gCard:hover{box-shadow:var(--shadow-2)}
#nav button{border-radius:10px}
#nav button.sel{background:var(--accent-soft);color:var(--accent);font-weight:700}
#nav button.sel small{color:var(--accent)}
#filters button{border-color:var(--line);color:#3d4550}
#filters button:hover{border-color:#9aa1ab}
#filters button.on{background:var(--ink);border-color:var(--ink);color:#fff}
#filters .fCount{margin-left:6px;font-size:11px;font-weight:500;opacity:.62;font-variant-numeric:tabular-nums}#filters button .fCount{color:inherit}#filters button.on .fCount,#filters button.active .fCount,#filters button[aria-pressed=true] .fCount{opacity:.82}
#search{border-radius:var(--r-m);transition:box-shadow .15s,border-color .15s}
#search:focus-within{box-shadow:0 0 0 4px #2449e81c}
.primary:hover{background:var(--accent);border-color:var(--accent)}
#notice{border-radius:var(--r-m);box-shadow:0 14px 30px -12px #0b152a88}
#intro p{color:var(--muted)}
#edition .on{color:var(--accent)}
.emptyState{grid-column:1/-1;padding:56px 24px;text-align:center;border:1px dashed #c9d0dc;border-radius:var(--r-l);background:#fff}
.emptyState strong{display:block;font-size:17px}
.emptyState p{color:var(--muted);margin:8px 0 18px}
.emptyState .row{justify-content:center}
@media(max-width:760px){#filters{flex-wrap:nowrap!important;overflow-x:auto;scrollbar-width:none;margin:0 -4%;padding:2px 4% 12px;scroll-padding:0 4%}#filters::-webkit-scrollbar{display:none}#filters button{flex:none}}
@media (pointer:coarse){.meta>button.fav{min-width:44px;min-height:44px;display:grid;place-items:center}.cInfo .cStar,.cInfo .cPlay{min-width:44px;min-height:44px}#filters button{min-height:40px}}
#boot{position:fixed;inset:0;z-index:200;display:grid;place-content:center;justify-items:center;gap:12px;background:var(--canvas);font:14px/1.5 var(--sans);color:var(--ink);transition:opacity .3s}
#boot.done{opacity:0;pointer-events:none}
#boot .mark{width:44px;height:44px;border-radius:12px;background:var(--accent)}
#boot small{color:var(--muted)}
#boot i{display:block;width:160px;height:3px;border-radius:3px;background:#dfe3ea;overflow:hidden}
#boot i:after{content:'';display:block;width:40%;height:100%;background:var(--accent);border-radius:3px;animation:boot 1.1s ease-in-out infinite}
@keyframes boot{from{transform:translateX(-100%)}to{transform:translateX(250%)}}
@media(prefers-reduced-motion:reduce){#boot i:after{animation:none;width:100%}}
.iconBtn{display:grid;place-items:center;width:42px;height:42px;padding:0}
#extras button svg{width:18px;height:18px}
#extras kbd,#keys kbd{font:600 11px/1 var(--mono);border:1px solid var(--line);border-bottom-width:2px;border-radius:5px;padding:3px 6px;margin-left:auto;color:var(--muted);background:transparent}
#keys{width:min(460px,94vw)}#keys h2{font-size:19px}#keys table{width:100%;border-collapse:collapse;margin:14px 0 6px}#keys td{padding:9px 4px;border-top:1px solid var(--line);font-size:13px}#keys td:last-child{text-align:right;white-space:nowrap}#keys td kbd{margin-left:3px}
.backupBar{display:flex;gap:6px;margin-left:auto}.backupBar button{font-size:13px;padding:7px 12px;border-radius:20px}
.emptyRef button{margin-top:20px}
/* 좁은 화면·터치: 아이콘 이름을 버튼 위 한 줄로 */
@media (max-width:760px),(pointer:coarse){.glyphs .meta{flex-wrap:wrap;gap:0}.glyphs .meta .entry{flex:0 0 100%;text-align:center;padding:4px 2px 0}.glyphs .meta>button.fav{flex:1;display:grid;place-items:center}}
/* 다크 모드 */
html.dark{color-scheme:dark;--canvas:#0e1014;--ink:#e7e9ee;--muted:#98a0ab;--line:#272b33;--border:#272b33;--accent:#7b93ff;--accent-soft:#1c2442;--accent-ring:#7b93ff73;--shadow-1:0 0 0 1px #262a32;--shadow-2:0 0 0 1px #3a404b,0 14px 28px -12px #000c}
html.dark body{background:var(--canvas);color:var(--ink);--border:#272b33}
html.dark :is(button,input,select,textarea){background:#171a20;color:var(--ink);border-color:#2b3039}
html.dark button:hover{border-color:#4a515d}
html.dark :is(.primary,button.on){background:#e7e9ee;color:#0e1014;border-color:#e7e9ee}
html.dark .primary:hover{background:var(--accent);border-color:var(--accent);color:#0e1014}
html.dark small{color:#8f97a3}
html.dark #side{background:#121419;border-color:var(--line)}
html.dark :is(#nav,#extras) button{background:none;color:#b4bbc6}
html.dark :is(#nav,#extras) button:hover{background:#1b1f27}
html.dark #nav button.sel{background:var(--accent-soft);color:#b9c6ff}
html.dark #edition{background:#1a1d24}html.dark #edition button{background:transparent;color:#9aa2ad}html.dark #edition .on{background:#2a2f39;color:#c7d1ff;box-shadow:none}
html.dark #fresh{background:var(--accent-soft);color:#b9c6ff}
html.dark #search{background:#171a20;border-color:#2b3039}html.dark #search input{background:transparent}html.dark #search kbd{border-color:#3a404b}
html.dark #intro p{color:var(--muted)}
html.dark #filters button{color:#c3c9d2}html.dark #filters button.on{background:#e7e9ee;color:#0e1014}
html.dark :is(.card,.gCard,.cCard,.emptyState){background:#16191f;border-color:#272b33;color:var(--ink)}
html.dark .meta button,html.dark .cCard button{background:none;color:var(--ink)}
html.dark .entry small,html.dark .cName small,html.dark .gCard small{color:#8f97a3}
html.dark .meta .fav{color:#9aa2ad}
html.dark #more{background:#171a20}
html.dark #lab{background:var(--canvas)}html.dark #lab header{background:#121419;border-color:var(--line)}
html.dark #sidebar{background:#121419;border-color:var(--line)}html.dark #sidebar p,html.dark #hint{color:#a2aab5}
html.dark #status{background:#1b1f26;color:#cdd3dc}
html.dark #layerBox{background:#181d28;border-color:#2a3142}html.dark #layerBox .layerRow{color:#d5dae2}html.dark #layerBox .layerRow:hover{background:#222a3a}html.dark #layerBox .layerRow[aria-checked=false]{color:#7d8592}
html.dark details{border-color:var(--line)}
html.dark dialog{background:#15181d;color:var(--ink)}
html.dark :is(.gSettings,.saves,.gSettings .saves){background:#15181d;color:var(--ink)}
html.dark :is(.gSettings small,.gSettings p,.rd p){color:#a2aab5}
html.dark .gStage{background:#0c0e12}
html.dark .exportwrap{background:#1a1d24;border-color:#2b3039}html.dark .exportwrap small{color:#aebdff}
html.dark :is(.topicSelect,.nextC,.compareC){background:#171a20;color:var(--ink);border-color:#2b3039}
html.dark .cHead small{color:#8f97a3}
html.dark dialog.rd>header,html.dark dialog#sourceBox>.spread:first-child,html.dark dialog#information>.spread:first-child{background:#15181d;border-color:var(--line)}
html.dark :is(.tuneTitle){border-color:var(--line)}
html.dark #notice{background:#e7e9ee;color:#0e1014}
html.dark #boot{background:var(--canvas)}html.dark #boot i{background:#272b33}
html.dark .gSettings .copyterm{color:#c3cfff;background:#1c2442;border-color:#2f3a5e}html.dark :is(.gSettings .gPrimary,.rd .saveR,.rd .sel,.emptyRef button,.backupBar button:hover){color:#0e1014}html.dark .cCtl button:first-child{color:#aebcff}html.dark .gSettings :is(button,select){background:#1b1f26;color:var(--ink);border-color:#2f343e}html.dark .gSettings .gPrimary{background:var(--accent)}html.dark .gLine button[aria-pressed=true],html.dark .robotOpts button[aria-pressed=true]{background:#1c2442;color:#c3cfff;border-color:#3a4a80}
html.dark .emptyRef{background:#16191f;border-color:#34405e}html.dark .emptyRef p{color:#a2aab5}
</style>
`
head = head.replace('</head><body>', tokens + '</head><body><div id=boot role=status aria-live=polite><div class=mark></div><b>Form Atlas 여는 중</b><small>고해상도 소스를 불러오고 있어요</small><i></i></div>')
html = head + html.slice(headEnd)

// v26 디자인 정리
const design = require('./v26-design.js'), {recolor} = design
design(html, once, v => v === undefined ? html : (html = v))
{const h = html.indexOf('<script id="license"'); html = recolor(html.slice(0, h)) + html.slice(h)}
// v34: 제작 도구 24종으로 다시 만듦 (v34-craft.js)
{ const a = html.indexOf('const labs=['), b = html.indexOf('function studio(i,body,pan){', a); if (a < 0 || b < 0) throw Error('v34 제작 도구'); html = html.slice(0, a) + fs.readFileSync(__dirname + '/v34-craft.js', 'utf8') + html.slice(b)
  let c = html.indexOf('function studio(i,body,pan){'), d = html.indexOf('return {list,detail,ui,refs}', c), T = html.slice(c, d)
  const r = (x, y) => { const n = typeof x === 'string' ? T.split(x).length - 1 : (T.match(new RegExp(x, 'g')) || []).length; if (n !== 1) throw Error('v34 제작 도구 문구(' + n + '): ' + x); T = T.replace(x, () => y) }
  r(/o=\{txt:\['PULSE'[^\]]*'HELLO','FIELD','FLOW'\]\[i\],color:palettes\[i%6\]/, "o={txt:CRAFT.txt[i],color:CRAFT.color[i]"); r('img=PHOTO32[[1,2,4,2,6,5,1,7,2,0,3,5][i]]', 'img=PHOTO32[CRAFT.pic[i]]')
  r(/if\(i<9\)add\(i\);else if[^\n]*/, 'CRAFT.layers(i).forEach(a=>add(...a))'); r('titles.slice(0,9).forEach', 'FXN.forEach'); r("'legend','',titles[l.id]", "'legend','',FXN[l.id]"); r('[1,7].includes(l.id)', '[1,11,14,15,20].includes(l.id)')
  r("lines.value='FIELD\\nNOTES\\nVOL. 01'", "lines.value='작은 습관\\n물 한 잔\\n창문 열기'")
  r("btn(body,'현재 화면 PNG'", "const ratio=el(body,'select');ratio.setAttribute('aria-label','화면 비율');for(const [n,w,h] of [['가로 16:10',1152,720],['가로 16:9',1280,720],['정사각 1:1',1080,1080],['세로 4:5',1080,1350],['세로 9:16',1080,1920]])el(ratio,'option','',n).value=w+' '+h;can.style.cssText='max-height:62vh;width:auto;max-width:100%;display:block;margin:auto';ratio.onchange=()=>{[can.width,can.height]=ratio.value.split(' ').map(Number);render()}\nif(can.captureStream&&window.MediaRecorder){const v=btn(body,'영상 저장',()=>{const ty=['video/mp4;codecs=avc1.42E01E','video/webm;codecs=vp9','video/webm'].find(t=>MediaRecorder.isTypeSupported(t))||'',m=new MediaRecorder(can.captureStream(30),{mimeType:ty,videoBitsPerSecond:12e6}),q=[];v.disabled=true;v.textContent='녹화 중…';m.ondataavailable=e=>q.push(e.data);m.onstop=()=>{dl(new Blob(q,{type:ty.split(';')[0]}),'Atlas-Motion.'+(ty.includes('mp4')?'mp4':'webm'));v.disabled=false;v.textContent='영상 저장'};run=false;const s=performance.now();p=0;render();m.start();const f=n=>{p=Math.min(.999,(n-s)/1000/o.duration);bar.value=p*1000;render();if(p<.999&&can.isConnected)requestAnimationFrame(f);else setTimeout(()=>m.stop(),80)};requestAnimationFrame(f)})}\nbtn(body,'현재 화면 PNG'")
  r('<canvas width=1152 height=720 style="width:100%"></canvas>', '<body style="margin:0;background:#141210;display:grid;place-items:center;min-height:100vh"><canvas width=\'+can.width+\' height=\'+can.height+\' style="max-width:100%;max-height:100vh"></canvas>')
  r(/let o=\{txt:\['PULSE'[^\]]*\]\[i\],color:palettes\[i%6\],layers:\(i<9[^\n]*?\.map\(id=>\(\{id,start:0,end:100,size:100,alpha:100,on:true\}\)\)\}/, 'let o={txt:CRAFT.txt[i],color:CRAFT.color[i],layers:CRAFT.layers(i).map(([id])=>({id,start:0,end:100,size:100,alpha:100,on:true}))}'); r('PHOTO32[[1,2,4,2,6,5,1,7,2,0,3,5][i]],up', 'PHOTO32[CRAFT.pic[i]],up')
  html = html.slice(0, c) + T + html.slice(d) }
// v34 릴스 장면 다시 입히기 (v34-scenes.js, v34-scenes.css)
require('./v34-scenes.js')(() => html, v => { html = v })
// v35 웹 모션 물건 묶음 (v35-motion.js, motion-sets.js, baked/motion)
require('./v35-motion.js')(() => html, v => { html = v })

// v28 이미지 오버레이 색 조합: 사진 톤을 바꾼 뒤 질감을 얹음 (src/extra/src/combos.js)
once("let card=btn(p,'',()=>detail(isStyle,i),'gCard')", "let box=isStyle?p:el(p,'div','gCard xCard'),card=btn(box,'',()=>detail(isStyle,i),isStyle?'gCard':'xOpenCard')", 'v28 오버레이 카드')
once(" el(card,'strong','',a[0]);el(card,'small','',a[1])\n })\n if(!p.children.length)", ` el(card,'strong','',a[0]);el(card,'small','',a[1]);if(!isStyle)toneRow(box,i,card.querySelector('img'))\n })\n if(!p.children.length)`, 'v28 카드 색 조합')
once("let dlg=el(document.body,'dialog','graphicDialog')", `const tone28=new Map(),toneOf=(i,im)=>window.AtlasExtra?.toned?AtlasExtra.toned(im,tone28.get(i)):im
function toneRow(box,i,img){const X=window.AtlasExtra;if(!X?.comboRow)return;const first=img.src;let n=0
 const paint=async k=>{const my=++n;if(!k){img.src=first;return}try{const u=await graphicBook.bake19(i,.86,k);if(my===n&&img.isConnected)img.src=u}catch(e){console.warn(e)}}
 const row=X.comboRow(box,X.TONES,tone28.get(i),k=>{tone28.set(i,k);paint(k)}),mark=()=>{if(img.src===first)row.original(img)};img.complete&&img.naturalWidth?mark():img.addEventListener('load',mark,{once:true});if(tone28.get(i))paint(tone28.get(i))}
let dlg=el(document.body,'dialog','graphicDialog')`, 'v28 색 조합')
once("async bake19(i,q=.86){await loaded;up24();const im=sampleFor(i),", "async bake19(i,q=.86,tone=0){await loaded;up24();const im=tone?AtlasExtra.toned(sampleFor(i),tone):sampleFor(i),", 'v28 카드 굽기')
once("b.setAttribute('aria-pressed',!source&&im===now)}}pics25()", "b.setAttribute('aria-pressed',!source&&im===now)}}pics25();if(window.AtlasExtra?.comboRow){el(p,'b','ovTone','색 조합');AtlasExtra.comboRow(p,AtlasExtra.TONES,tone28.get(i),k=>{tone28.set(i,k);change()},{names:true}).original(source||sample)}", 'v28 편집 색 조합')
{ const a = html.indexOf("let dlg=el(document.body,'dialog','graphicDialog')"), b = html.indexOf('async bake19(', a); let n = 0; const mid = html.slice(a, b).replace(/let img=source\|\|sample|,img=source\|\|sample/g, m => (n++, m.replace('source||sample', 'toneOf(i,source||sample)'))); if (n < 3) throw new Error('v28 사진 ' + n); html = html.slice(0, a) + mid + html.slice(b) }

// v27 메뉴 합치기 (v27-menus.js)
once("tab==='recent'?recentList():db.filter(o=>o.cat===tab)", "tab==='recent'?recentList():window.__menuPool?.(tab)||db.filter(o=>o.cat===tab)", 'v27 합친 목록')
once("tab==='recent'?[]:[...new Set(all.map(s=>s.group))]", "tab==='recent'||tab==='buttons'||tab==='motions'?[]:[...new Set(all.map(s=>s.group))]", 'v27 합친 필터')
once("if(tab!=='home'&&tab!=='fav'&&tab!=='recent')all=", "if(tab!=='home'&&tab!=='fav'&&tab!=='recent'&&tab!=='buttons')all=", 'v27 섞은 순서 유지')
once("for(let x of ['reels','craft'])btn(row,types[x][0],()=>go(x),x===k?'on':'')", "", 'v27 종류 단추')
once("'릴스 전체 · '+matches", "'릴스 장면 · '+matches", 'v27 장면 제목')
once("group==='릴스 전체'?o.key", "group==='릴스 장면'?o.key", 'v27 장면 필터')
once("wet=[0,2,3,6,8,10,20,26,29].includes(n)", "wet=[0,2,3,6,8,10,20,26,29].includes(n)||optics[n].fin==='wet'", 'v31 젖은 마감')
once("metallic=[4,7,13,22,25,28].includes(n)", "metallic=[4,7,13,22,25,28].includes(n)||optics[n].fin==='metallic'", 'v31 금속 마감')
once("dust=[1,14,17,19,21,23,24,30].includes(n)", "dust=[1,14,17,19,21,23,24,30].includes(n)||optics[n].fin==='dust'", 'v31 빛 마감')
once("extras.push('릴스 전체')", "extras.push('릴스 장면')", 'v27 장면 필터 이름')

/* ───────── 런타임 보강 (파일 맨 끝) ───────── */
// v25: 목업 장면·예시 사진·글꼴. 파일 하나에 모두 담고, 웹 버전에서는 web.js 가 따로 떼어 냄
const file64 = (f, m) => `data:${m};base64,` + fs.readFileSync(f).toString('base64')
const dir25 = __dirname + '/assets25', mockRange = JSON.parse(fs.readFileSync(dir25 + '/mock/range.json', 'utf8')), mock25 = {}, shot25 = {}, font25 = {}
// 목업 메뉴는 v22에서 뺐음. 원단을 입혀 보는 장면만 담는다
const CLOTH = ['swatch', 'cushion', 'drape', 'curtain', 'fold', 'tee', 'tote']
for (const k in mockRange) if (CLOTH.includes(k)) mock25[k] = { range: mockRange[k], w: file64(`${dir25}/mock/${k}_w.webp`, 'image/webp'), k: file64(`${dir25}/mock/${k}_k.webp`, 'image/webp'), uv: file64(`${dir25}/mock/${k}_uv.webp`, 'image/webp') }
for (const f of fs.readdirSync(dir25 + '/shots')) if (f !== 'chrome.webp') shot25[f.slice(0, -5)] = file64(`${dir25}/shots/${f}`, 'image/webp')
for (const f of fs.readdirSync(__dirname + '/fonts25')) if (f.endsWith('.woff2')) font25[f.slice(0, -6)] = file64(`${__dirname}/fonts25/${f}`, 'font/woff2')
const data25 = [['mockData', mock25], ['shotData', shot25], ['fontData', font25]].map(([id, d]) => `<script type="application/json" id="${id}">${JSON.stringify(d)}</script>`).join('')
const extra = data25 + '<style id="v13-extra">' + recolor(fs.readFileSync(__dirname + "/v25-view.css", "utf8") + fs.readFileSync(__dirname + "/extra/extra.css", "utf8")) + fs.readFileSync(__dirname + "/v26-style.css", "utf8") + '</style><script id="atlas-extra">' + fs.readFileSync(__dirname + "/extra/dist/extra.js", "utf8") + '</script>'
const runtime = extra + `<script id="v12-runtime">
(()=>{
const $=id=>document.getElementById(id)
// 3D 소재 분류 통합: 비슷한 이름의 필터 25개 → 정리
const merge={'원목':'목재','건축':'건축·바닥','모래·돌':'모래·흙','모래와 흙':'모래·흙','암석':'암석·광물','암석과 광물':'암석·광물','섬유':'섬유·종이','섬유와 종이':'섬유·종이'}
for(const o of new Set([...allSources,...db]))if(o.cat==='pbr'){if(o.group==='가죽·섬유')o.group=/leather/i.test(o.id)?'가죽':'섬유·종이';else if(merge[o.group])o.group=merge[o.group]}
// 아이콘 한글 검색어 확장
Object.assign(alias,{'오른쪽':'right','왼쪽':'left','위쪽':'up','아래쪽':'down','더하기':'plus','빼기':'minus','시계':'clock','시간':'clock','달력':'calendar','차트':'chart','그래프':'chart','사람':'user','유저':'user','휴지통':'trash','편집':'pen','연필':'pencil','복사':'copy','링크':'link','지도':'map','전화':'phone','메시지':'message','채팅':'message','장바구니':'cart','카드':'card','선물':'gift','태양':'sun','구름':'cloud','번개':'zap','불꽃':'flame','눈송이':'snowflake','잠금해제':'lock-open','보기':'eye','숨기기':'eye-off','새로고침':'refresh','업로드':'upload','필터':'filter','목록':'list','격자':'grid','이미지':'image','동영상':'video','비디오':'video','마이크':'mic','소리':'volume','볼륨':'volume','와이파이':'wifi','배터리':'battery','책':'book','태그':'tag','깃발':'flag','지구':'globe','언어':'languages','코드':'code','터미널':'terminal','데이터':'database','서버':'server','도움말':'help','정보':'info','경고':'alert','오류':'x','추가':'plus','좋아요':'heart','엄지':'thumbs','스마일':'smile','웃음':'smile','로켓':'rocket','전구':'lightbulb','아이디어':'lightbulb','다이아':'gem','왕관':'crown','트로피':'trophy','음표':'music','헤드폰':'headphones','프린터':'printer','모니터':'monitor','노트북':'laptop','휴대폰':'smartphone','키보드':'keyboard','마우스':'mouse','손':'hand','발자국':'footprints','나뭇잎':'leaf','꽃':'flower','나무':'tree','물방울':'droplet','바람':'wind','온도':'thermometer'})

${design.runtime}
${require('./v35-motion.js').runtime}
${fs.readFileSync(__dirname + "/v12-features.js", "utf8")}
${fs.readFileSync(__dirname + "/v13-quality.js", "utf8")}
${fs.readFileSync(__dirname + "/v13-extra-glue.js", "utf8")}
${fs.readFileSync(__dirname + "/v14-reels.js", "utf8")}
${fs.readFileSync(__dirname + "/v15-glue.js", "utf8")}
${fs.readFileSync(__dirname + "/v15-scenes.js", "utf8")}
${fs.readFileSync(__dirname + "/v16-glue.js", "utf8")}
${fs.readFileSync(__dirname + "/v25-tabs.js", "utf8")}
window.__pbrOrbs=${bakedOrbs()};
${fs.readFileSync(__dirname + "/v24-overlay.js", "utf8").replace("/*V30*/", () => Object.entries(OV30.shaders).map(([k, [pre, code]]) => `F[${k}]=${pre ? pre + "+" : ""}` + "`" + code + "`").join("\n"))}
window.__game=${fs.existsSync(__dirname+'/baked/game.json')?fs.readFileSync(__dirname+'/baked/game.json','utf8'):'{}'};
window.__cards=${bakedCards()};
window.__blend=${BLENDER_ALL?bakedBin('blend'):'{}'};
window.__cloth=${bakedBin('cloth')};
window.__world='data:application/x-atlas;base64,${fs.readFileSync(__dirname+'/baked/world.bin').toString('base64')}';
window.__globe='data:image/webp;base64,${fs.readFileSync(__dirname+'/baked/globe.webp').toString('base64')}';
window.__mini=${fs.existsSync(__dirname+'/baked/mini.json')?fs.readFileSync(__dirname+'/baked/mini.json','utf8'):'{}'};
window.__still19=${fs.existsSync(__dirname+'/baked/stills.json')?fs.readFileSync(__dirname+'/baked/stills.json','utf8'):'[]'};
${fs.readFileSync(__dirname + "/v19-pbr.js", "utf8")}
${fs.readFileSync(__dirname + "/v21-fit.js", "utf8")}
${fs.readFileSync(__dirname + "/v20-relief.js", "utf8")}
${fs.readFileSync(__dirname + "/v24-maps.js", "utf8")}
${fs.readFileSync(__dirname + "/v25-view.js", "utf8")}
${fs.readFileSync(__dirname + "/v22-more.js", "utf8")}
${fs.readFileSync(__dirname + "/v31-optics.js", "utf8")}
${fs.readFileSync(__dirname + "/v30-buttons.js", "utf8")}
${fs.readFileSync(__dirname + "/v34-glass.js", "utf8")}
${fs.readFileSync(__dirname + "/v30-styles.js", "utf8")}
${fs.readFileSync(__dirname + "/v33-styles.js", "utf8")}
const __icons23=${JSON.stringify(ICONS23)}
${fs.readFileSync(__dirname + "/v23-icons.js", "utf8")}
${fs.readFileSync(__dirname + "/v26-studio.js", "utf8")}
${fs.readFileSync(__dirname + "/v28-3d.js", "utf8")}
${fs.readFileSync(__dirname + "/v27-menus.js", "utf8")}
// 주소(#/탭/소스)로 현재 화면 기억 → 새로고침·뒤로 가기·링크 공유
let routing=false,pushed=false,closingBack=false
const here=()=>'#/'+tab+(active&&!$('lab').hidden?'/'+encodeURIComponent(active.key):'')
function sync(push){if(routing)return;const h=here();if(location.hash===h)return;try{history[push?'pushState':'replaceState'](null,'',h)}catch{}}
function parse(){const m=location.hash.match(/^#\\/([a-z0-9]+)(?:\\/(.+))?$/);return m&&m[1] in types?{tab:m[1],key:m[2]&&decodeURIComponent(m[2])}:null}
function apply(r){routing=true;try{
 r=r||{tab:'home'}
 if(r.tab!==tab||newOnly)baseGo(r.tab)
 if(r.key){if(!active||active.key!==r.key||$('lab').hidden){const o=allSources.find(x=>x.key===r.key);if(o)baseOpen(o)}}
 else if(!$('lab').hidden)baseClose()
}finally{routing=false}}
const baseGo=go;go=function(k){baseGo(k);sync(true)}
const baseOpen=openItem;openItem=function(o){const wasClosed=$('lab').hidden;const r=baseOpen.apply(this,arguments);if(!routing){sync(wasClosed);if(wasClosed)pushed=true}return r}
const closeBtn=$('close'),baseClose=closeBtn.onclick
closeBtn.onclick=e=>{baseClose(e);if(routing)return;if(pushed){pushed=false;closingBack=true;history.back()}else sync(false)}
addEventListener('popstate',()=>{pushed=false;if(closingBack){closingBack=false;sync(false);return}apply(parse())})
if(parse())apply(parse());else try{history.replaceState(null,'','#/'+tab)}catch{}

// 로딩 화면 닫기
const boot=$('boot');if(boot){boot.classList.add('done');setTimeout(()=>boot.remove(),350)}
})()
</script>`
const endBody = html.lastIndexOf('</body>')
if (endBody > 0 && endBody > html.length - 2000) html = html.slice(0, endBody) + runtime + html.slice(endBody)
else html += '\n' + runtime

fs.writeFileSync(out, html)
console.log('완료:', out, (Buffer.byteLength(html) / 1e6).toFixed(1) + 'MB')
