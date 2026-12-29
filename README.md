# Form Atlas

오프라인에서 열리는 단일 HTML 소스 라이브러리입니다. 바로 열기: https://alltaglichofficial.github.io/form-atlas/ · 오프라인용 완성본은 Releases에서 받으세요.

## 빌드
Node.js만 있으면 됩니다.

```
node build.js     # dist/Atlas-HD.html 생성
node serve.js     # http://localhost:5174 에서 확인
```

조명·리액트·프레임 코드(`src/extra/src`)를 고쳤다면 먼저 실행하세요.

```
cd src/extra
npm install
node build.mjs
```

## 구조
| 위치 | 내용 |
|---|---|
| `assets/` | 이미지·영상·소리 원본 파일 |
| `source/base.html` | 앱 본체. `@@asset:…@@` 자리에 assets 파일이 들어감 |
| `src/build-v12.js` | 본체에 적용하는 수정과 기능 추가 |
| `src/pbr-core.js`, `src/pbr-list.js` | 3D 소재 무늬와 목록 |
| `src/v20-relief.js` | 소재 무늬만큼 3D 모형을 실제로 튀어나오게 하는 기능 |
| `src/v21-fit.js` | 불러온 3D 파일(GLB·OBJ·STL)의 크기와 모양에 무늬를 맞추는 기능 |
| `src/v22-more.js`, `src/v22-list.js` | 추가한 스타일 도감·SNS 템플릿·유리 버튼의 그림과 목록 |
| `src/v30-buttons.js` | 유리 버튼 18종과 표면 효과 21종. 나무·돌·천 같은 질감을 작은 SVG로 그림 |
| `src/v34-glass.js` | 유리 버튼 62종. 뒤 배경이 실제로 휘어 보이는 굴절과 표면 무늬 20가지 |
| `src/v34-scenes.js`, `src/v34-scenes.css`, `src/v14-reels.js` | 릴스 장면 351칸의 색·한글 문구·아이콘·사진 |
| `src/v34-craft.js` | 제작 도구 24종. 사진·글자 위에 얹는 움직임 효과 21가지와 조합 3종 |
| `src/bake-cards.js`, `src/baked/cards/` | 3D 카드에 쓰는 미리 찍은 그림과 그것을 찍는 도구 |
| `src/v35-motion.js` | 웹 모션 장면의 색·글꼴·문구·배치. 물건 묶음 8가지와 상세 화면의 "물건 묶음" 고르기 |
| `src/motion-sets.js`, `src/bake-cuts.js`, `src/baked/motion/` | 웹 모션에 쓰는 물건 7묶음 56개(원래 색·석고·크롬)와 그것을 찍는 도구 |
| `src/v30-styles.js` | 스타일 도감 추가분 17종의 그림. 이름과 설명은 `src/v22-list.js` |
| `src/v33-styles.js` | 스타일 도감 1~27번을 다시 그린 그림과 새 스타일 18종. 카드는 화면에 보일 때 그리고 PNG는 2160px로 저장 |
| `src/v31-optics.js` | 광학 버튼 추가분 21종의 셰이더 |
| `src/v23-icons.js`, `src/v23-icons.json` | 추가한 아이콘의 그림·분류와 한글 검색 낱말 |
| `src/v24-overlay.js`, `src/v24-list.js`, `src/v30-overlay.js` | 이미지 오버레이 59종의 그림(WebGL2)과 기본값·설명·빠른 설정. WebGL2가 없으면 예전 방식으로 그림 |
| `src/v24-maps.js` | 3D 소재의 색 바꾸기, 색상·노멀·거칠기·높이 이미지 내려받기와 다시 올리기 |
| `src/v25-view.js`, `src/v25-view.css` | 3D 소재 상세의 좌우·위아래·전체화면 보기 |
| `src/v27-menus.js` | 메뉴 정리. 왼쪽 메뉴를 3D·웹·디자인으로 묶고, UI·버튼·웹 모션을 한 메뉴로 합치고 목업·게임 이펙트·캐릭터 모션을 메뉴에서 뺌 |
| `src/v28-3d.js` | 사물·도시·자연·게임 그래픽·장면 세트·3D 글자·HDRI 환경·카메라 움직임 메뉴를 앱에 붙이고 3D 소재와 연결하는 부분 |
| `src/v25-tabs.js` | 원단·패턴, 목업, 글자 효과, 그라디언트, 스티커 메뉴를 앱에 붙이는 부분 |
| `src/v26-studio.js` | 3D 소재 화면의 조명 셋업 72종과 STL·3MF 저장. 추가한 그림자 무늬와 설정은 `src/extra/src/gobos30.js` |
| `src/v26-design.js`, `src/v26-style.css` | 앱과 샘플의 색·표시 정리, SNS 템플릿 8종 그림, 견본 물건 교체 (`src/baked/objects-20.json`) |
| `src/assets25/` | 직접 렌더한 예시 사진 12장(`shots/`)과 목업 장면(`mock/`). 장면마다 흰 디자인을 씌운 장, 검은 디자인을 씌운 장, 좌표 장이 하나씩 있음 |
| `src/fonts25/` | 글자 효과·목업·스티커용 글꼴과 라이선스 |
| `src/extra/` | 조명, 리액트 컴포넌트, 프레임(`frames.js`, 추가분 `frames3.js`·`frames4.js`), 유리, 캐릭터 모션, 원단·패턴(`patterns.js`, `weave.js`, `fabric.js`), 목업(`mock.js`, `mockup.js`), 글자 효과(`textfx.js`, 추가분 `textfx2.js`·`textfx3.js`), 그라디언트(`grads.js`, 추가분 `grads2.js`·`grads3.js`), 스티커(`stickers.js`), 카드 색 조합(`combos.js`) |
| `src/extra/src/stage3d.js` | 3D 메뉴가 함께 쓰는 무대와 편집 화면, 저장(PNG·영상·GLB·HDR·프린트용 STL·3MF) |
| `src/extra/src/life.js` | 실물 같은 표면 계산. 색 얼룩, 광택 차이, 잔굴곡과 빵·천·과일 껍질·조개·물결·옷감·머리카락 같은 전용 재질 |
| `src/extra/src/food3d2.js`, `produce3d.js`, `nature3d2.js` | 빵·부엌 재료 8종, 과일·채소 13종, 자연물 8종 |
| `src/extra/src/flower3d.js` | 화병에 꽂은 꽃 10종 |
| `src/extra/src/ride3d.js`, `strokes.js` | 탈것 9종과 획으로 그린 숫자·글자 |
| `src/extra/src/wear3d.js` | 볼캡·에코백·안경 등 패션 소품 7종 |
| `src/extra/src/cook3d.js` | 냄비·주전자·토스터 등 주방 도구 9종 |
| `src/extra/src/tool3d.js` | 장도리·톱·줄자·페인트 통 등 공구 9종 |
| `src/extra/src/season3d.js` | 트리·리스·스노우볼·복주머니 등 계절 소품 9종 |
| `src/extra/src/bath3d.js` | 칫솔·드라이어·화장붓·디퓨저 등 욕실·미용 소품 9종 |
| `src/extra/src/camp3d.js` | 덤벨·요가 매트·배낭·텐트·모닥불 등 운동·캠핑 용품 9종 |
| `src/extra/src/yard3d.js` | 물뿌리개·장화·토분·선인장·허브 상자 등 정원·화분 9종 |
| `src/extra/src/folk3d.js` | 청사초롱·갓·옹기·자개함·노리개·맷돌 등 전통 소품 12종 |
| `src/extra/src/sci3d.js` | 현미경·플라스크·청진기·망원경·DNA 모형·구급상자 등 과학·의료 소품 12종 |
| `src/extra/src/ride3d2.js` | 스쿠터·헬리콥터·굴착기·증기 기관차·복엽기·잠수함과, 길을 따라 단면이 바뀌는 몸을 만드는 도구 |
| `src/extra/src/hand3d.js` | 전동 드릴·접이사다리·안전모·대나무 찜기·커피 그라인더·조리도구 통 |
| `src/extra/src/leaf3d.js` | 몬스테라 화분·새집·캠핑 버너·아이스박스·고무 오리·수건·나무 썰매·종이 바람개비 |
| `src/extra/src/zoo3d.js`, `zoo3d2.js`, `zoo3d3.js`, `zoo3d4.js` | 코끼리·부엉이·꿀벌·금붕어 등 동물 25종과 털 심기 도구 |
| `src/extra/src/breed3d.js`, `dog3d.js`, `catbreed3d.js` | 개·고양이 품종용 뼈대와 강아지 7종, 고양이 4종 |
| `src/extra/src/reptile3d.js`, `insect3d.js` | 도마뱀·뱀·악어·도롱뇽 12종, 장수풍뎅이·사마귀·잠자리·거미 등 곤충·벌레 13종 |
| `src/extra/src/wild3d.js` | 동물 묶음 이름과 마디 있는 뿔 만들기 |
| `src/extra/src/sea3d.js` | 돌고래·백상아리·범고래·혹등고래·쥐가오리·해마·불가사리·해파리 8종 |
| `src/extra/src/bird3d.js` | 흰머리수리·앵무새·참새·비둘기·백조·공작 등 깃털을 한 장씩 겹친 새 12종 |
| `src/extra/src/produce3d2.js` | 오이·브로콜리·체리·서양배·파인애플·단감·양배추·래디시·라즈베리 9종 |
| `src/extra/src/sculpt3d.js`·`sculpt3d2~8.js` | 비율표 → 블록 → 자세 → 점토 → 조각 → 털 순서로 만드는 단계별 조각 도구와 말·조랑말·당나귀·얼룩말·양·어린 양·염소·돼지·젖소·송아지·하이랜드 소·꽃사슴·순록·호랑이·표범·치타·사자·늑대·여우·북극여우·낙타·알파카·불곰·북극곰·라쿤·레서판다·판다·기린·사막여우·오소리·수달·스컹크·생쥐·다람쥐·친칠라·기니피그·토끼·시바견·허스키·진돗개·셰퍼드·래브라도·골든 리트리버·비글·달마시안·보더콜리·웰시코기·닥스훈트·치와와·고양이·샴·먼치킨·벵갈·메인쿤·삼색 고양이·아비시니안·붉은 다람쥐·햄스터·프렌치 불도그·퍼그·스핑크스·러시안 블루·브리티시 쇼트헤어 |
| `src/extra/src/fast.js` | 모양 계산용 빠른 거리 함수 |
| `src/extra/src/shoe3d.js` | 운동화·워커·첼시부츠·로퍼·하이힐·플랫슈즈·슬리퍼 7종 |
| `src/extra/src/bag3d.js` | 핸드백·보스턴백·벨트·진주 목걸이·벙거지 5종 |
| `src/extra/src/clothes3d.js` | 옷 10종. 티셔츠·맨투맨·후드티·원피스·청바지·패딩은 의류 목업과 같은 재단 옷 |
| `src/extra/src/mapmini.js` | 지도 미니어처 메뉴. 지구본 → 나라 → 지역 → 핀 → 1km 모형 순서로 고르고, 모형 화면에서 400m부터 16km까지 범위를 바꿈. **이 메뉴만 지도를 받을 때 인터넷을 씀** (버튼을 누르기 전에는 요청 없음) |
| `src/extra/src/globe.js` | 돌리고 확대하는 지구본. 나라 230여 곳과 지역 4,400여 곳의 경계를 그림. 인터넷 없이 작동 |
| `src/extra/src/address.js` | 주소로 찾기. 찾기를 누를 때만 적은 주소를 Nominatim으로 보내고, 번지가 없으면 Overture 장소 자료의 주소로 맞춤 |
| `src/bake-world.js` | 지구본 자료(`src/baked/world.bin`)를 다시 만드는 스크립트. 받는 곳과 순서는 파일 맨 위에 있음 |
| `src/extra/src/mini3d.js`, `mapdata.js` | 실제 지형·건물·길·물을 닫힌 입체로 만드는 부분과 지도 자료(벡터 타일·고도 타일)를 읽는 부분 |
| `src/extra/src/marks.js` | 지도 미니어처에 세우는 유명 건물 42곳. 실제 건물 터의 중심과 방향에 맞춰 도시·자연 모형을 닫힌 입체로 떠서 상자 대신 놓음. `[모형 이름, 경도, 위도, 정면 방위]` 한 줄로 더할 수 있음 |
| `src/extra/src/spots.js`, `gazetteer.json` | 추천 지역 28곳과 이름 찾기용 지명 7,500여 곳 |
| `src/extra/src/files3d.js` | 3D가 있는 모든 화면이 함께 쓰는 저장 단추(GLB·STL·3MF). 순서와 이름을 여기서만 정함 |
| `src/extra/src/print3d.js`, `view3d.js` | 3D 모델을 물 샐 틈 없는 한 덩어리로 다시 뜨기, STL·3MF 쓰기, 프린트 모양 미리보기 |
| `src/extra/src/gplay.js` | 3D 편집 화면의 '게임' 탭. 물체의 모양과 소재를 읽어 로우 폴리·복셀·종이 접기 등으로 바꾸고 게임 엔진에 넘김 |
| `src/extra/src/gengine.js`, `gpost.js`, `gpixel.js` | 게임 그래픽을 그리는 부분. 빛·그림자·외곽선, 수채화·코믹북·스케치 같은 마무리, 도트 찍기 |
| `src/extra/src/gstyle.js` | 그림체 33가지, 분위기 10가지, 시점 8가지의 값 |
| `src/extra/src/games.js` | 게임 그래픽 메뉴 56종의 목록. 그림체·장면·분위기의 조합 |
| `src/extra/src/gworld.js`, `gworld2~4.js`, `gprops2.js` | 게임 장면 25곳. 마을, 시점이 다른 광장, 사이버펑크·스팀펑크 같은 세계, 수영장·클라이밍장·테니스장·러닝 트랙과 그 소품 |
| `src/extra/src/gkit.js`, `gprops.js`, `ghero.js`, `gconvert.js` | 게임 장면의 집·나무·풀·캐릭터, 면 줄이기·블록 쌓기 도구 |
| `src/extra/src/items3d.js`, `items-names.js` | 3D 모델을 물건별로 나누기(낱개 탭). 닿아 있는 조각끼리 묶고, 땅·나무·사람·차를 건물에서 떼어 내고, 물건마다 색·숨기기·따로 저장. 이름표와 예외는 `items-names.js` |
| `src/extra/src/shape3d.js` | 3D 사물·동물의 너비·높이·깊이, 머리·다리·통통함, 휘기·비틀기·부풀리기 조절 |
| `src/extra/src/garments.js`, `garment3d.js` | 의류 목업의 옷 목록과 재단·봉제. 펼친 좌표에서 총장·소매·목·절개선을 자르고 시보리, 박음질, 단추, 지퍼, 주머니, 그림을 붙임 |
| `src/extra/src/pants3d.js`, `hood3d.js`, `cutkit.js` | 바지 재단(허릿단·앞트임·주머니·요크·고리·징), 후드(단·구멍·끈), 옷이 함께 쓰는 자르기·두께·박음질·단추·지퍼 |
| `src/extra/src/wear-ui.js`, `pants-ui.js`, `flatkit.js` | 의류 목업 화면. 점을 끌어 고치는 앞·뒤 도식화와 3D 미리보기를 오가며, 되돌리기와 도식화 SVG 저장을 맡음 |
| `src/extra/src/sketch.js` | 도식화 그림의 윤곽을 찾아 치수를 재고, 안쪽 선과 그림을 옷에 옮김. 브라우저 안에서만 계산 |
| `src/blender/render.py`, `glb.js` | 3D 사물의 블렌더 렌더링. 모델과 카메라를 GLB로 뽑아 Cycles로 그린 뒤 `src/baked/cards/blender/`에 저장. 그림이 있는 사물만 보기에 나옴 |
| `src/extra/src/body3d.js`, `fit-core.js` | 마네킹 28종(남성 4체형·여성 3체형, S~XL. 여성은 올림머리)과 옷 입히기. 몸이나 옷 사이즈를 바꾸면 브라우저가 천을 그 몸 위에 다시 떨어뜨려 계산함(워커에서 몇 초) |
| `src/blender/models/human.py`, `src/blender/bodies.py` | 마네킹 몸. MakeHuman 기본 인체를 키·가슴·허리·엉덩이 치수에 맞추고 매장 마네킹처럼 다듬어 `src/baked/body/bodies.bin`에 저장(`MHDATA`에 MakeHuman의 `data` 폴더 필요) |
| `src/blender/people.py`, `people-pack.mjs` | 도시·자연의 사람. 같은 인체에 뼈대 29개와 머리 모양 다섯 가지, 실제 옷본으로 만든 옷과 운동화를 붙여 `src/baked/people/people.bin`으로 묶기 |
| `src/blender/models/garment.py`, `hood.py`, `figure.py`, `drape.py` | 의류 목업의 천. 앞·뒤판을 재단해 꿰매고 기준 마네킹 위에 걸쳐 주름을 계산한 뒤 `src/baked/cloth/`에 저장(Blender 4.5의 `bpy`, numba 필요) |
| `src/extra/src/cloth3d.js` | 옷을 매끈한 곡면에서 잘라 내고 안감·시접·박음질을 붙이는 도구 |
| `src/extra/src/earth.js` | 지구본용 세계 지도. Natural Earth 1:110m(공개 도메인)을 world-atlas(ISC)로 받아 0.5도로 줄임 |
| `src/extra/src/eyewear3d.js` | 안경·선글라스·러닝 선글라스·고글 17종(다리 접기, 렌즈 크기 조절) |
| `src/extra/src/pro3d.js` | 실제 제품처럼 다시 만든 소품 34종(카메라, 게임패드, 드릴, 토스터, 소파, 노트북 등) |
| `src/extra/src/tech3d.js` | 요즘 전자기기 12종(기계식 키보드, 스마트 워치, VR 헤드셋, 드론, 로봇 청소기, 에스프레소 머신 등) |
| `src/extra/src/pack3d.js` | 포장 목업 7종(택배 상자, 우유갑, 과자 봉지, 분무기, 틴 케이스, 스틱, 종이 도시락). 라벨 칸에 내 디자인을 넣을 수 있음 |
| `src/extra/src/cafe3d.js` | 한식·카페 메뉴 10종(비빔밥, 라면, 떡볶이, 만두, 빙수, 라테 아트, 버블티 등) |
| `src/extra/src/sport3d.js` | 스포츠 용품 10종(골프공, 배드민턴, 권투 글러브, 자전거 헬멧, 다트판, 당구공 등) |
| `src/extra/src/sedan3d.js` | 승용차·택시의 차체. 옆·위·단면 곡선을 합친 뒤 창, 등, 문틈을 도려냄 |
| `src/extra/src/pro-kit.js` | 분할선, 나사, 널링, 둥근 성형 몸체를 만드는 제품 모델링 도구 |
| `src/extra/src/models.js`, `geo3d.js` | 코드로 만든 3D 사물 690종의 목록과 형태 도구. `stills3d.js` 석고 흉상·기본 도형과 촬영 정물 |
| `src/extra/src/food3d.js`, `room3d.js`, `gear3d.js`, `icon3d.js` | 음식 26종, 문구·책상 18종, 가구·조명 16종, 전자기기 13종, 악기·놀이 19종, 입체 아이콘 35종 |
| `src/extra/src/places3d.js` | 도시·자연 912종 목록. `scenery3d.js` 거리 시설과 풍경 지형, `seoul3d.js`·`seoul3d2.js` 서울 랜드마크, `ddp3d.js` 동대문디자인플라자, `korea3d.js` 전국 랜드마크, `nature3d.js` 나무와 공원, `urban3d.js` 놀이터·캠핑·거리 시설, `car3d.js` 자동차, `city3d.js` 건물·물·지형·풍경, `roads3d.js` 이어 붙이는 24m 도로 타일, `people3d.js` 사람 |
| `src/extra/src/human3d.js`, `people3d.js`, `people3d2.js` | 사람 자세 잡기. 관절 각도로 살과 옷을 움직이고, 손과 발이 손잡이·페달·홀드에 닿도록 각도를 찾음. 걷기·달리기·독서·산책·자전거·우산·한복·수영 등 12종과, 만들어 둔 사물을 들거나 탄 기타·스케이트보드·킥보드·등산·사진·커피·노트북·농구·요가·여행 10종 |
| `src/extra/src/snack3d.js` | 길거리 간식 4종(핫도그, 탕후루, 어묵 꼬치, 호떡) |
| `src/extra/src/play3d2.js` | 바이올린과 활, 일렉 기타, 스키와 폴, 스노보드 |
| `src/extra/src/case3d.js` | 여행 캐리어. 골이 진 껍데기, 지퍼 이빨, 잠금장치, 늘어나는 손잡이 |
| `src/extra/src/world3d.js`·`world3d2.js`·`world3d3.js` | 세계 랜드마크 16곳(에펠탑, 콜로세움, 타지마할, 히메지성, 금문교 등). 실제 치수를 참고해 m 단위로 만들고 `arch3d.js`의 `fit`으로 줄임 |
| `src/extra/src/world3d4.js`·`world3d5.js` | 세계 랜드마크 11곳(성 바실리 성당, 판테온, 루브르, 백악관, 타이베이 101, 도쿄 타워 등). `facade`가 평면 곡선을 따라 유리 외벽을 층별로 나눠 만듦 |
| `src/extra/src/world3d6.js`·`world3d7.js` | 세계 랜드마크 8곳(노트르담, 피렌체 두오모, 미국 국회의사당, 태화전, 사그라다 파밀리아, 노이슈반슈타인성, 앙코르와트, 브루클린 브리지). 고딕 창·장미창·대리석 판을 찍는 부품이 들어 있음 |
| `src/extra/src/world3d8.js`·`world3d9.js` | 세계 랜드마크 9곳(스톤헨지, 모아이, 치첸이트사, 원 월드 트레이드 센터, 만리장성, 산토리니, 자유의 여신상, 아야 소피아, 부다페스트 국회의사당) |
| `src/extra/src/world3d10.js` | 세계 랜드마크 5곳(런던아이, 페트라 알카즈네, 성 베드로 대성당, 마추픽추, 이쓰쿠시마 물 위 도리이) |
| `src/extra/src/rework3d2.js` | 다시 만든 국내 건축물 5곳(광안대교, 세빛섬, 트라이볼, 청와대 마당과 뒷산, 롯데월드타워 광장과 석촌호수) |
| `src/extra/src/rework3d3.js` | 예전 세계 랜드마크 9곳의 둘레(에펠탑 마르스 광장, 피사 광장, 아크로폴리스 언덕, 시드니 항구, 맨해튼 거리, 분수 호수, 타지마할 정원, 기자 세 피라미드) |
| `src/extra/src/rework3d4.js` | 세계 랜드마크 10곳의 둘레(개선문 별 광장, 루브르 궁전 날개, 로마 도심, 타이베이·런던 거리, 쿠알라룸푸르 공원, 금문교 해협, 이스트강, 천단 마당, 히메지성 축대) |
| `src/extra/src/rework3d5.js` | 세계 랜드마크 13곳의 둘레(웨스트민스터 궁전과 템스강, 런던탑, 로톤다 광장, 파리저 광장, 슈퍼트리 정원, 도쿄 도심과 절, 센강, 피렌체 도심, 바르셀로나 격자 거리, 자금성 마당, 금각사 연못 정원, 추모 연못, 붉은 광장) |
| `src/extra/src/world3d12.js` | 세계 랜드마크 12: 도쿄 스카이트리, 리우 그리스도상, 오사카성, 롱샹 성당, 사보아 주택, 밀라노 두오모, 베네치아 산마르코 광장, 프라하 카를교 |
| `src/extra/src/korea3d9.js` | 전국·서울 건축물 9: 덕수궁 중화전, 창덕궁 주합루, 석굴암 본존불, 금산사 미륵전, 황룡사 구층목탑(복원), 강릉 오죽헌, 북촌 한옥마을 골목, 인천국제공항 |
| `src/extra/src/korea3d10.js` | 전국·서울 건축물 10: 창경궁 명정전, 전주 경기전, 부산항대교 |
| `src/extra/src/korea3d11.js` | 전국·서울 건축물 11: 화엄사 각황전, 미륵사지 석탑, 제주 관덕정, 한국은행 옛 본관 |
| `src/extra/src/korea3d12.js` | 전국·서울 건축물 12: 봉정사 극락전, 소쇄원 광풍각, 낙선재, 약현성당, 강화 한옥 성당, 대릉원 |
| `src/extra/src/korea3d13.js` | 부산 해동용궁사, 순천 선암사 승선교, 아산 공세리성당, 진안 마이산 탑사, 순천 낙안읍성, 국립세종도서관 |
| `src/extra/src/rework3d6.js` | 예전 국내 건축물 28곳의 실제 둘레: 숭례문·흥인지문·팔달문 네거리, 경복궁·창덕궁·종묘 마당과 담장, 명동성당·옛 서울역·서울시청 거리, 63빌딩 한강변, 부석사·법주사·첨성대 등. 한국식 도심 건물 묶음(neighbors)도 여기 있음 |
| `src/extra/src/rework3d7.js` | 예전 국내 건축물 11곳의 실제 둘레: 광안대교 해변, 인천대교 앞바다, 반포·올림픽대교 둔치, 광화문광장 두 동상, DDP, 국회의사당, 정림사지, 전동성당, 장안문 |
| `src/extra/src/rework3d8.js` | 예전 랜드마크 다듬기 3: 엠파이어 스테이트, 크라이슬러, 종로타워, 스페이스 니들, 부르즈 할리파, 롯데월드타워, 아야 소피아, 성 베드로 대성전, 스톤헨지, 이쓰쿠시마, 경천사탑, 돌하르방, 청계천의 둘레 |
| `src/extra/src/rework3d9.js` | 예전 랜드마크 다듬기 4: 남산서울타워, 부산타워, 63빌딩, 원 월드 트레이드 센터, 부다페스트 국회의사당, 구겐하임, 석조전, 향원정, 부용정, 모아이의 둘레와 새로 지은 산토리니 |
| `src/extra/src/rework3d10.js` | 예전 랜드마크 다듬기 5: 타이베이 101, 페트로나스, 도쿄타워, 스카이트리, 동방명주, 부르즈 알 아랍, 초가집의 둘레와 새로 지은 마추픽추·성산일출봉 |
| `src/extra/src/world3d18.js` | 세계 랜드마크 18: 베를린 국회의사당, 웨스트민스터 사원, 빈 슈테판 대성당, 부다페스트 어부의 요새, 크렘린 스파스카야 탑 |
| `src/extra/src/korea3d14.js` | 전국 건축물 14: 전주 풍남문, 대구 계산성당, 공주 공산성 금서루, 부산 범어사 |
| `src/extra/src/rework3d11.js` | 예전 랜드마크 다듬기 6: 피사 기적의 광장, 마리나 베이, 아크로폴리스, 거킨, 세빛섬, 누리마루, 방화수류정, 한강공원, 치첸이트사의 둘레와 해상 풍력단지 |
| `src/extra/src/world3d19.js` | 세계 랜드마크 19: 로마 산탄젤로성·트레비 분수, 파리 오페라 가르니에, 도쿄 센소지, 바르셀로나 카사 바트요, 루체른 카펠교 |
| `src/extra/src/korea3d15.js` | 전국 건축물 15: 창경궁 대온실, 장성 백양사 쌍계루, 여수 향일암, 양산 통도사, 대구 83타워 |
| `src/extra/src/world3d20.js` | 세계 랜드마크 20: 베르사유 궁전, 슈농소성, 아부심벨 대신전, 프라하 구시가 광장, 멜버른 플린더스 스트리트역 |
| `src/extra/src/korea3d16.js` | 전국 건축물 16: 경복궁 전경, 안동 월영교, 포항 호미곶 상생의 손, 단양 도담삼봉, 고척스카이돔 |
| `src/extra/src/world3d21.js` | 세계 랜드마크 21: 베이징 국가체육장, 몬트리올 해비타트 67, 암스테르담 운하 집, 친퀘테레 마나롤라, 쉐다곤 파고다, 알베로벨로 트룰리 |
| `src/extra/src/korea3d17.js` | 전국 건축물 17: 해미읍성, 병산서원, 제주 중문 주상절리, 화성행궁, 송도 센트럴파크 |
| `src/extra/src/rework3d14.js` | 정자, 시골길, 동네 공원, 앙코르와트 해자와 밀림, 콜로세움 둘레를 넓은 장면으로 다시 지음 |
| `src/extra/src/world3d22.js` | 세계 랜드마크 22: 카파도키아 열기구, 메테오라 수도원, 시라카와고, 카르카손 성, 헤이다르 알리예프 센터, 나이아가라 폭포 |
| `src/extra/src/korea3d18.js` | 전국 건축물 18: 한양도성 낙산 성곽, 평창 스키점프대, 보성 녹차밭, 순천만습지, 관촉사 은진미륵 |
| `src/extra/src/world3d23.js` | 세계 랜드마크 23: 두브로브니크, 바간, 킨더다이크 풍차, 도다이지, 호이안, 시기리야. 기왓골이 있는 지붕 도구 |
| `src/extra/src/korea3d19.js` | 전국 건축물 19: 전주 한옥마을, 남해 다랭이마을, 감은사지 석탑, 대관령 양떼목장, 무섬마을 외나무다리, 정동진 |
| `src/extra/src/rework3d16.js` | 예전 모형 다시 지음: 기자 피라미드 고원, 타지마할과 강, CN타워와 토론토 도심, 한옥 골목, 롱샹 언덕 |
| `src/extra/src/world3d24.js` | 세계 랜드마크 24: 뉘하운, 모스타르 다리, 아이트벤하두, 켈수스 도서관, 포르투 동 루이스 다리, 벨렝탑 |
| `src/extra/src/korea3d20.js` | 전국 건축물 20: 분황사 모전석탑, 낙화암, 만휴정, 사성암, 돌산대교, 이호테우 말 등대. 쪼개진 바위 절벽 도구(`crag`, `cliff`) |
| `src/extra/src/rock3d.js` | 매끈한 비탈을 갈라진 바위로 바꾸는 도구. 가파른 곳만 잘게 나누고 조각마다 다르게 기울임 |
| `src/extra/src/rework3d17.js` | 바위 절벽 다시 다듬음: 독도, 성산일출봉, 메테오라, 페트라, 산토리니, 에든버러성, 해안도로 등 33곳 |
| `src/extra/src/rework3d18.js` | 예전 세계 명소 둘레 다시 지음: 노이슈반슈타인 골짜기, 리우 산마루와 바닷가 도시, 시드니 항구와 도심, 솔즈베리 평원 |
| `src/extra/src/rework3d19.js` | 예전 세계 명소 둘레 다시 지음 2: 에펠탑, 브루클린 브리지, 금문교, 자유의 여신상, 블레드 호수, 백악관, 모아이 |
| `src/extra/src/rework3d20.js` | 예전 세계 명소 둘레 다시 지음 3: 런던아이, 사크레쾨르, 리알토 다리, 블루 모스크, 이쓰쿠시마 (`vene` = 지중해식 기와집) |
| `src/extra/src/rework3d21.js` | 예전 국내 명소 둘레 다시 지음: 청와대, 이순신·세종대왕 동상(광화문광장), 서북공심돈, 화홍문, 무량수전 |
| `src/extra/src/rework3d22.js` | 예전 국내 명소 둘레 다시 지음 2: 석가탑·다보탑(불국사 전체), 정림사지, 팔상전(법주사와 속리산), 반포대교, 올림픽대교, 청계천. 판상형 아파트 `apts` |
| `src/extra/src/rework3d23.js` | 예전 국내 명소 둘레 다시 지음 3: 독립문, 돌하르방(초가·귤밭·오름), 부용정(주합루와 후원), 세계평화의문(몽촌호), 국립중앙박물관(남산과 용산) |
| `src/extra/src/rework3d24.js` | 예전 명소 둘레 다시 짓기 4: 천단, 연꽃 사원, 버킹엄 궁전, 링컨 기념관, 브라질리아 대성당, 올림픽주경기장, 하버브리지와 카드 구도 3곳 |
| `src/extra/src/rework3d25.js` | 예전 명소 둘레 다시 짓기 5: 근정전, 황룡사 목탑, 서대문형무소, 장경판전, ECC와 카드 구도 5곳 |
| `src/extra/src/rework3d26.js` | 둘레 다시 짓기 6: 동궁과 월지, 광한루원, 풍차와 튤립밭, 방파제 등대, 버스 정류장, 포장마차 |
| `src/extra/src/rework3d27.js` | 둘레 다시 짓기 7: 사막, 계단식 논, 화산, 서커스 천막 |
| `src/extra/src/rework3d28.js` | 예전 자연 명소 다시 짓기: 성산일출봉 |
| `src/extra/src/rework3d29.js` | 세계 랜드마크 다시 짓기: 마추픽추, 만리장성 |
| `src/extra/src/rework3d30.js` | 세계 랜드마크 다시 짓기: 페트라, 모아이 / 그리스도상·태화전·피라미드·금각사 구도 |
| `src/extra/src/rework3d31.js` | 세계 랜드마크 다시 짓기: 콜로세움, 파르테논 신전, 트레비 분수, 스톤헨지 |
| `src/extra/src/rework3d32.js` | 세계 랜드마크 다시 짓기: 앙코르와트, 브루클린 브리지 |
| `src/extra/src/rework3d33.js` | 세계 랜드마크 다시 짓기: 시드니 오페라하우스, 카를교 (두오모 빛깔 조정 포함) |
| `src/extra/src/rework3d34.js` | 세계 랜드마크 다시 짓기: 금문교, 알함브라 사자의 중정, 기요미즈데라 |
| `src/extra/src/cards3d.js` | 장소 카드 구도: 둘레가 넓은 모형을 건물 가까이로 당겨 찍는 배율·각도 |
| `src/extra/src/world3d26.js` | 세계 랜드마크 26: 하롱베이, 장자제, 호스슈 벤드, 포로 로마노, 로텐부르크 |
| `src/extra/src/world3d27.js` | 세계 랜드마크 27: 모뉴먼트 밸리, 델리킷 아치, 플리트비체 호수, 콜마르, 레기스탄 광장 |
| `src/extra/src/world3d28.js` | 세계 랜드마크 28: 부라노, 할그림스키르캬, 모레인 호수, 테오티우아칸, 페나 궁전 |
| `src/extra/src/world3d29.js` | 세계 랜드마크 29: 리장 고성, 겐트 그라슬레이, 요세미티 계곡, 타 프롬, 와이키키와 다이아몬드 헤드 |
| `src/extra/src/world3d30.js` | 세계 랜드마크 30: 발리 울룬다누 사원, 론다 누에보 다리, 마터호른, 세비야 스페인 광장, 지우펀 |
| `src/extra/src/world3d31.js` | 세계 랜드마크 31: 그랜드 캐니언, 퀘벡 샤토 프롱트낙, 포시타노, 카르나크 신전, 아라시야마 대나무숲 |
| `src/extra/src/world3d32.js` | 세계 랜드마크 32: 홍콩 빅토리아 하버, 시옹성, 모허 절벽, 페인티드 레이디스, 병마용 |
| `src/extra/src/world3d33.js` | 세계 랜드마크 33: 카사블랑카 하산 2세 모스크, 부탄 탁상 사원, 베르겐 브뤼겐, 후버 댐, 마카오 성 바울 성당 유적 |
| `src/extra/src/world3d34.js` | 세계 랜드마크 34: 밀퍼드 사운드, 구이린 리강, 앤털로프 캐니언, 아유타야 왓 프라시산펫, 시에나 캄포 광장 |
| `src/extra/src/world3d35.js` | 세계 랜드마크 35: 런던 더 샤드, 마쓰모토성, 빅토리아 폭포, 탈린 올드타운, 러산 대불 |
| `src/extra/src/world3d36.js` | 세계 랜드마크 36: 하이델베르크 성과 옛 다리, 티칼 대광장, 테이블 마운틴, 로포텐 레이네, 스와얌부나트 |
| `src/extra/src/world3d37.js` | 세계 랜드마크 37: 시카고 윌리스 타워, 암베르성, 바투 동굴, 둔황 막고굴, 안시 팔레 드 릴 |
| `src/extra/src/world3d38.js` | 세계 랜드마크 38: 바라나시 가트, 코르도바 메스키타, 잘츠부르크, 뮌헨 신시청사, 킬리만자로 |
| `src/extra/src/world3d39.js` | 세계 랜드마크 39: 보르군 목조교회, 페스 가죽 염색장, 라우터브루넨, 몬세라트, 대스핑크스 |
| `src/extra/src/world3d40.js` | 세계 랜드마크 40: 게이트웨이 아치, 자이언트 코즈웨이, 톨레도, 왓 씨엥통, 바오밥 거리 |
| `src/extra/src/world3d41.js` | 세계 랜드마크 41: 키지 목조교회, 젠네 대모스크, 랄리벨라, 미낙시 사원, 샹보르 성 |
| `src/extra/src/world3d42.js` | 세계 랜드마크 42: 구마모토성, 랭스 대성당, 게르게티 교회, 쇤브룬 궁전, 리가 검은머리 전당 |
| `src/extra/src/world3d43.js` | 세계 랜드마크 43: 세인트폴 대성당, 갈라타 탑, 이과수 폭포, 감라스탄 대광장, 세체니 다리 |
| `src/extra/src/world3d44.js` | 세계 랜드마크 44: 살루테 성당, 피의 구원 사원, 롬바드 스트리트, 파묵칼레, 산지미냐노 |
| `src/extra/src/world3d45.js` | 세계 랜드마크 45: 이스파한 이맘 모스크, 하트셉수트 장제전, 로열 크레센트, 타나롯, 프람바난 |
| `src/extra/src/world3d46.js` | 세계 랜드마크 46: 쿠툽 미나르, 도쿄역, 슈거로프, 왓 롱쿤, 넴루트산 |
| `src/extra/src/korea3d22.js` | 국내 명소 22: 고창읍성, 통영 동피랑, 소양강 스카이워크, 수덕사 대웅전, 우포늪 (`fishers` = 묶어 둔 어선) |
| `src/extra/src/korea3d23.js` | 국내 명소 23: 군산 옛 세관, 외도 보타니아, 내장산 우화정, 한라산 백록담, 설악산 울산바위 (`palms` = 야자수) |
| `src/extra/src/korea3d24.js` | 전국 명소 24: 영월 한반도지형, 신안 퍼플섬, 밀양 영남루, 원주 소금산 출렁다리, 문경새재 주흘관 |
| `src/extra/src/korea3d25.js` | 전국 랜드마크 25: 철원 고석정, 삼척 장호항, 제주 섭지코지, 해운대 스카이캡슐, 청송 주산지 |
| `src/extra/src/korea3d26.js` | 전국 랜드마크 26: 진해 여좌천, 담양 메타세쿼이아길, 포항 스페이스워크, 평창 월정사, 거제 바람의 언덕 |
| `src/extra/src/korea3d27.js` | 전국 랜드마크 27: 양평 두물머리, 부산 흰여울문화마을, 서귀포 정방폭포, 제주 산방산, 하동 최참판댁 |
| `src/extra/src/korea3d28.js` | 전국 랜드마크 28: 서울 봉은사, 태안 신두리 해안사구, 파주 평화누리, 춘천 남이섬, 인제 자작나무숲 |
| `src/extra/src/korea3d29.js` | 전국 랜드마크 29: 부안 채석강, 태안 꽃지 바위, 여주 신륵사, 서울식물원 온실, 합천 황매산 |
| `src/extra/src/korea3d30.js` | 전국 랜드마크 30: 무등산 서석대, 통영 세병관, 속초 영금정, 진도대교, 서울 선유교 |
| `src/extra/src/korea3d31.js` | 전국 랜드마크 31: 인천 차이나타운, 부안 내소사, 천지연폭포, 부산 태종대, 서울 조계사 |
| `src/extra/src/korea3d32.js` | 전국 랜드마크 32: 거제 해금강, 강릉 선교장, 화순 운주사, 서해대교, 목포 근대역사관 |
| `src/extra/src/korea3d33.js` | 전국 랜드마크 33: 서산 간월암, 제주 월정리, 강화 용두돈대, 남해 보리암, 코엑스 책장 벽 도서관 |
| `src/extra/src/korea3d34.js` | 전국 랜드마크 34: 속리산 정이품송, 울산 간절곶, 봉화 청량사 하늘다리, 남산골 한옥마을, 울릉도 관음도 |
| `src/extra/src/korea3d35.js` | 전국 랜드마크 35: 철원 옛 노동당사, 속초 해변 대관람차, 오륙도, 제주 방주교회, 문화비축기지 |
| `src/extra/src/korea3d36.js` | 전국 랜드마크 36: 송광사 우화각, 세종수목원 온실, 엑스포다리, 강화 고인돌, 화순 적벽 |
| `src/extra/src/korea3d37.js` | 전국 랜드마크 37: 암사동 움집, 목포 갓바위, 이순신대교, 경포대, 마곡사 |
| `src/extra/src/korea3d38.js` | 전국 랜드마크 38: 문무대왕릉, 의림지, 한국민속촌, 전등사, 청남대 |
| `src/extra/src/korea3d39.js` | 전국 랜드마크 39: 광안대교, 대둔산 구름다리, 팔공산 갓바위, 만천하 스카이워크, 충주 중앙탑 |
| `src/extra/src/korea3d40.js` | 전국 랜드마크 40: 동구릉 건원릉, 서산 마애여래삼존상, 자갈치시장, 용머리해안 |
| `src/extra/src/korea3d41.js` | 전국 랜드마크 41: 세종 이응다리, 미황사, 죽녹원, 신흥사 통일대불, 5·18민주광장 |
| `src/extra/src/korea3d42.js` | 전국 랜드마크 42: 천사대교, 소수서원, 왕궁리 오층석탑, 오동도 등대, 청사포 다릿돌전망대 |
| `src/extra/src/rework3d35.js` | 다시 짓기: 런던아이, 인천대교 |
| `src/extra/src/rework3d36.js` | 다시 짓기: 라싸 포탈라궁, 링컨 기념관, 부산항대교 |
| `src/extra/src/rework3d37.js` | 다시 지은 국내 건축물: 감천문화마을, 예술의전당, 무역센터, 수어장대 |
| `src/extra/src/rework3d38.js` | 다시 지은 국내 랜드마크: 송도 센트럴파크, 정동진, 소양강 스카이워크 |
| `src/extra/src/rework3d39.js` | 다시 지은 국내 랜드마크: 미륵사지, 동피랑 |
| `src/extra/src/rework3d40.js` | 다시 지은 국내 랜드마크: 종묘 정전, 고척스카이돔 |
| `src/extra/src/rework3d41.js` | 다시 지은 랜드마크: 도쿄 타워, 스카이트리, 대구 83타워, 버킹엄 궁전, 국립중앙박물관 |
| `src/extra/src/rework3d42.js` | 다시 지은 랜드마크: 부르즈 할리파, 페트로나스, 동방명주, 타이베이 101, CN타워 |
| `src/extra/src/rework3d43.js` | 다시 지은 랜드마크: 요세미티 계곡, 스페이스 니들, 해운대 엘시티, 로터스 사원, 63빌딩 |
| `src/extra/src/rework3d44.js` | 다시 지은 랜드마크: 루브르, 파리 개선문, 엠파이어 스테이트 빌딩, 크라이슬러 빌딩, 거킨, 브라질리아 대성당 |
| `src/extra/src/rework3d45.js` | 다시 지은 랜드마크: 백악관, 로마 판테온, 원 월드 트레이드 센터, 롯데월드타워, 남산서울타워 |
| `src/extra/src/rework3d46.js` | 다시 지은 랜드마크: 피사 두오모 광장, 성 베드로 대성당과 광장, 파리 노트르담 대성당 |
| `src/extra/src/rework3d47.js` | 다시 지은 랜드마크: 에펠탑, 사그라다 파밀리아, 금문교, 피렌체 두오모, 브란덴부르크 문 |
| `src/extra/src/rework3d48.js` | 다시 지은 랜드마크: 빅벤·미국 국회의사당·뉴욕 구겐하임 미술관·산토리니 이아·노이슈반슈타인성 |
| `src/extra/src/rework3d49.js` | 다시 지은 랜드마크: 성 바실리 대성당·런던 타워브리지·자금성 태화전·리우 그리스도상·한강공원 |
| `src/extra/src/rework3d50.js` | 다시 지은 랜드마크: 국회의사당·경주 대릉원·성산일출봉·해미읍성·감은사지 삼층석탑 |
| `src/extra/src/rework3d51.js` | 다시 지은 랜드마크: 히메지성·북한산·무령왕릉·산굼부리 |
| `src/extra/src/rework3d52.js` | 다시 지은 랜드마크: 호미곶 상생의 손·첨성대·순천만습지·북촌 한옥마을·알펜시아 스키점프대 |
| `src/extra/src/rework3d53.js` | 다시 지은 랜드마크: 울룰루, 포로 로마노, 셰프샤우엔, 바간, 국립세종도서관 |
| `src/extra/src/facade3d.js` | 건물 겉면 짓는 도구: 다각형 벽·창·처마·망사르드 지붕·아치, 아르데코 고층 벽, 파리 거리 건물 |
| `src/extra/src/block3d.js` | 도시 배경 부품: 길로 나눈 구획 건물, 생김새가 다른 고층 건물 |
| `src/extra/src/world3d47.js` | 세계 랜드마크 47: 구아타페 엘 페뇰, 엘로라 카일라사 사원, 후마윤 묘, 시부야 스크램블 교차로 |
| `src/extra/src/world3d48.js` | 세계 랜드마크 48: 필레 신전, 바위의 돔, 부하라 칼론 미나레트, 히트호른 물길 마을, 아바나 카피톨리오 |
| `src/extra/src/world3d49.js` | 세계 랜드마크 49: 샤르트르 대성당, 엘츠성, 코나르크 태양 사원, 그랑플라스, 과나후아토 |
| `src/extra/src/world3d50.js` | 세계 랜드마크 50: 닛코 도쇼구, 발렌시아 예술과 과학의 도시, 로테르담 큐브하우스, 니테로이 현대미술관, 오슬로 오페라하우스 |
| `src/extra/src/world3d51.js` | 세계 랜드마크 51: 퐁 뒤 가르, 바이욘 사원, 드레스덴 성모교회, 후에 황궁, 크론보르성 |
| `src/extra/src/world3d52.js` | 세계 랜드마크 52: 베로나 아레나, 아비뇽 교황청, 스트라스부르 대성당, 마다인 살레, 수코타이 |
| `src/extra/src/world3d53.js` | 세계 랜드마크 53: 델포이, 세고비아 수도교, 마드리드 마요르 광장, 융프라우요흐, 밴프 성채 호텔 |
| `src/extra/src/world3d54.js` | 세계 랜드마크 54: 고료카쿠, 카스텔 델 몬테, 찬드 바오리, 에일린 도난 성, 메헤랑가르 요새 |
| `src/extra/src/world3d55.js` | 세계 랜드마크 55: 폼페이와 베수비오, 조세르 계단 피라미드, 페르세폴리스, 삿포로 시계탑, 산마리노 과이타 탑 |
| `src/extra/src/world3d56.js` | 세계 랜드마크 56: 호엔촐레른성, 브란성, 메사버드 절벽 궁전, 푸젠 토루, 앨커트래즈 |
| `src/extra/src/world3d57.js` | 세계 랜드마크 57: 미코노스 풍차, 베나길 동굴, 바나힐 황금다리, 이스탄불 지하 저수조, 툴룸 |
| `src/extra/src/world3d58.js` | 세계 랜드마크 58: 가마쿠라 대불, 오타루 운하, 마하보디 사원, 이화원, 멜크 수도원 |
| `src/extra/src/world3d59.js` | 세계 랜드마크 59: 황산 운해, 쿠엥카 매달린 집, 바알베크 유피테르 신전, 교토 은각사, 옐로스톤 그랜드 프리즈매틱 |
| `src/extra/src/world3d60.js` | 세계 랜드마크 60: 포츠담 산수시 궁전, 제라시 타원 광장, 아말피 해안 마을, 오르세 미술관, 하노이 기찻길 마을 |
| `src/extra/src/world3d61.js` | 세계 랜드마크 61: 글렌피넌 고가교, 구엘 공원, 카이로 성채와 무함마드 알리 모스크, 파탄 더르바르 광장, 베를린 대성당 |
| `src/extra/src/world3d62.js` | 세계 랜드마크 62: 옥스퍼드 래드클리프 카메라, 헬싱키 대성당, 광저우 타워, 마라케시 제마엘프나 광장, 샌프란시스코 팰리스 오브 파인 아츠 |
| `src/extra/src/world3d63.js` | 세계 랜드마크 63: 도하 카타르 국립박물관, 하이데라바드 차르미나르, 크라쿠프 중앙시장광장, 두바이 미래박물관, 소피아 알렉산드르 넵스키 대성당 |
| `src/extra/src/world3d64.js` | 세계 랜드마크 64: 교토 우지 평등원 봉황당·파리 앵발리드 황금 돔·로마 스페인 계단·카주라호 칸다리야 마하데바 사원·상하이 와이탄 |
| `src/extra/src/world3d65.js` | 세계 랜드마크 65: 함부르크 엘프필하모니·프라하 댄싱 하우스·세비야 메트로폴 파라솔·크노소스 궁전·말라카 네덜란드 광장 |
| `src/extra/src/world3d66.js` | 세계 랜드마크 66: 프라하성·산티아고 대성당·방콕 왓포·타이베이 중정기념당·예카테리나 궁전 |
| `src/extra/src/world3d67.js` | 세계 랜드마크 67: 룸비니 마야데비 사원·페낭 극락사·비간 크리솔로고 거리·쿠스코 아르마스 광장·뉴욕 오큘러스 |
| `src/extra/src/world3d68.js` | 세계 랜드마크 68: 케임브리지 킹스 칼리지·푸나카 종·린도스·릴라 수도원·다낭 용다리 |
| `src/extra/src/world3d69.js` | 세계 랜드마크 69: 말보르크성·울루와투 사원·카르타헤나·스톡홀름 시청사·벨베데레 궁 |
| `src/extra/src/world3d70.js` | 세계 랜드마크 70: 스플리트 디오클레티아누스 궁·히바 이찬칼라·마사다·류블랴나·캔디 불치사 |
| `src/extra/src/world3d71.js` | 세계 랜드마크 71: 함피 비탈라 사원, 산치 대탑, 밤베르크 옛 시청, 볼로냐 두 탑, 트리니티 롱 룸 |
| `src/extra/src/world3d72.js` | 세계 랜드마크 72: 우다이푸르 호수 궁전, 도이수텝, 슈리성, 시디부사이드, 호류지 |
| `src/extra/src/world3d73.js` | 세계 랜드마크 73: 히로시마 원폭 돔, 보드나트 스투파, 뉘른베르크성, 빌라 데스테, 오르비에토 두오모 |
| `src/extra/src/world3d74.js` | 세계 랜드마크 74: 핑야오 고성, 쑤저우 졸정원, 하얼빈 성 소피아 성당, 마이소르 궁전, 암리차르 황금 사원 |
| `src/extra/src/world3d75.js` | 세계 랜드마크 75: 트리어 포르타 니그라, 항저우 서호 뇌봉탑, 뭄바이 인도문, 팔미라 유적, 톱카프 궁전 |
| `src/extra/src/korea3d43.js` | 전국 랜드마크 43: 저도 콰이강의 다리, 쌍봉사, 국립과천과학관, 우도, 왕곡마을, 하회마을 다시 짓기 |
| `src/extra/src/korea3d44.js` | 전국 랜드마크 44: 성읍민속마을, 노들섬, 명재고택, 영덕 풍력발전단지, 땅끝전망대와 맴섬 |
| `src/extra/src/korea3d45.js` | 전국 랜드마크 45: 추암 촛대바위, 거창 Y자형 출렁다리, 고령 지산동 고분군, 영월 청령포, 뮤지엄 산 |
| `src/extra/src/korea3d46.js` | 전국 랜드마크 46: 각원사 청동대좌불, 김해 수로왕릉, 울산 태화강, 이시돌 목장 테쉬폰, 경희궁 숭정전 |
| `src/extra/src/korea3d47.js` | 전국 랜드마크 47: 성공회 서울주교좌성당, 절두산 순교성지, 조선대 본관, 포천 아트밸리, 한산도 제승당 |
| `src/extra/src/korea3d48.js` | 전국 랜드마크 48: 이태원 중앙성원, 무령왕릉, 나로우주센터, 참성단, 다산초당 |
| `src/extra/src/korea3d49.js` | 전국 랜드마크 49: 태평염전, 광양 매화마을, 동국사, 청라언덕, 석모도 보문사 |
| `src/extra/src/korea3d50.js` | 전국 랜드마크 50: 북한산 인수봉과 백운대, 광장시장, 한빛탑(다시 만듦), 현충사, 포석정 |
| `src/extra/src/korea3d51.js` | 전국 랜드마크 51: 회룡포, 청암정, 남해대교, 영도대교, 천도교 중앙대교당 |
| `src/extra/src/korea3d52.js` | 전국 랜드마크 52: 농다리, 월류봉, 경주타워, 안반데기, 삼성궁 |
| `src/extra/src/korea3d53.js` | 전국 랜드마크 53: 진남관, 산굼부리, 쇠소깍, 용문사 은행나무, 세미원 배다리 |
| `src/extra/src/korea3d54.js` | 전국 랜드마크 54: 춘천 소양강댐, 제주 만장굴, 부산 삼광사 연등 축제, 춘천 김유정역과 레일바이크, 울주 간월재 억새평원 |
| `src/extra/src/korea3d55.js` | 전국 랜드마크 55: 인천국제공항, 세종문화회관, 잠실야구장, 고속철도 서울역 |
| `src/extra/src/korea3d56.js` | 전국 랜드마크 56: 국립아시아문화전당, 풍수원성당, 구룡포 일본인 가옥거리, 수원월드컵경기장, 목포 해상케이블카 |
| `src/extra/src/korea3d57.js` | 전국 랜드마크 57: 연천 전곡선사박물관, 순천만국가정원 호수정원, 여수 엑스포 빅오, 서천 국립생태원 에코리움, 파주 미메시스 아트 뮤지엄 |
| `src/extra/src/korea3d58.js` | 전국 랜드마크 58: 전주 덕진공원 연화정도서관, 익산 나바위성당, 아산 외암민속마을, 단양 온달산성, 양양 하조대 |
| `src/extra/src/korea3d59.js` | 전국 랜드마크 59: 인제 백담사·고양 행주산성·청주 상당산성·서울 운현궁·제주 포도호텔 |
| `src/extra/src/korea3d60.js` | 전국 랜드마크 60: 김천 직지사·부산 유엔기념공원·인천 월미도·삼척 환선굴·서울 국립극장 |
| `src/extra/src/korea3d61.js` | 전국 랜드마크 61: 고창 선운사·과천 국립현대미술관·태백산 천제단·제주 새별오름·부산 벡스코 |
| `src/extra/src/korea3d62.js` | 전국 랜드마크 62: 연세대 언더우드관·선정릉·마라도·운문사·안동 임청각 |
| `src/extra/src/korea3d63.js` | 전국 랜드마크 63: 제주 수월봉·강화 고려궁지·제천 청풍호·광명동굴·서울 남대문시장 |
| `src/extra/src/korea3d64.js` | 전국 랜드마크 64: 설악산 권금성·동해 도째비골·서울 석촌호수·거제 매미성·고성 통일전망타워 |
| `src/extra/src/korea3d65.js` | 전국 랜드마크 65: 용두암, 섬진강기차마을, 두무진, 학원농장 청보리밭, 장태산 |
| `src/extra/src/korea3d66.js` | 전국 랜드마크 66: 전쟁기념관, 국립민속박물관, 경북도청, 답동성당, 국립경주박물관 |
| `src/extra/src/korea3d67.js` | 전국 랜드마크 67: 고려대 본관, 덕수궁 중명전, 화성 융건릉, 하동 쌍계사, 인천 아트플랫폼 |
| `src/extra/src/korea3d68.js` | 전국 랜드마크 68: 명동예술극장, 통영 거북선, 연천 재인폭포, 화담숲, 성균관 |
| `src/extra/src/crag3d.js` | 바위 벼랑 결: 갈라진 덩어리와 얇은 켜, 지형의 가파른 면만 촘촘히 나눠 암벽으로 바꾸기 |
| `src/extra/src/world3d25.js` | 세계 랜드마크 25: 울룰루, 브뤼헤 종탑, 마테라, 자이살메르 요새, 셰프샤우엔 |
| `src/extra/src/korea3d21.js` | 전국 건축물 21: 궁남지, 대왕암, 남해 독일마을, 백제문화단지, 양동마을, 서울로7017 |
| `src/extra/src/rework3d15.js` | 독도, 상가 건물, 오피스 빌딩, 종묘 정전을 넓은 장면으로 다시 지음 |
| `src/extra/src/rework3d12.js` | 예전 모형 다듬기 7: 해변·강·섬을 넓은 풍경으로 새로 짓고 독립기념관, 예술의전당, 국립중앙박물관, 이순신 장군·세종대왕 동상 둘레 |
| `src/extra/src/rework3d13.js` | 예전 모형 다듬기 8: 해안도로, 산길, 바닷가 휴가, 궁궐 나들이, 수어장대, 석굴암을 넓은 풍경으로 새로 지음 |
| `src/extra/src/world3d13.js` | 세계 랜드마크 13: 몽생미셸, 라싸 포탈라궁, 피렌체 베키오 다리, 파리 퐁피두 센터, 상하이 동방명주, 시드니 하버 브리지, 링컨 기념관, 교토 후시미 이나리 도리이 길 |
| `src/extra/src/world3d14.js` | 세계 랜드마크 14: 알함브라 사자의 중정, 빌바오 구겐하임, 버킹엄 궁전, 토론토 CN타워, 블레드 호수 섬 성당 |
| `src/extra/src/world3d15.js` | 세계 랜드마크 15: 플랫아이언 빌딩, 델리 연꽃 사원, 하와 마할, 보로부두르, 왓 아룬, 암리차르 황금 사원 |
| `src/extra/src/world3d16.js` | 세계 랜드마크 16: 교토 기요미즈데라, 세고비아 알카사르, 바르셀로나 카사 밀라, 할슈타트 |
| `src/extra/src/world3d17.js` | 쾰른 대성당, 셰이크 자이드 모스크, 에든버러성, 후지산과 충령탑, 싱가포르 슈퍼트리, 그리피스 천문대 |
| `src/extra/src/town3d3.js` | 동네 건물 7종(종합병원, 지구대, 도서관, 전통시장, 기차역, 공장, 주차 빌딩) |
| `src/extra/src/town3d4.js` | 아파트 단지·도심 오피스·놀이공원 대관람차·가로등 길을 다시 만든 것과 새 장소 5종(농장, 풍력발전 언덕, 야외 수영장, 영화관, 유치원) |
| `src/extra/src/town3d5.js` | 우리 동네 건물 4: 호텔, 은행, 고속도로 휴게소 |
| `src/extra/src/town3d6.js` | 우리 동네 건물 5: 공항, 어항, 우체국, 새 아파트 단지, 천문대. 카페·주유소·농구장·볼라드의 둘레 거리와 공원 |
| `src/extra/src/town3d7.js` | 우리 동네 건물 6: 은행·호텔·병원·소방서·학교 등 일상 건물 14곳의 둘레를 거리와 이웃 건물로 채움 (`street`) |
| `src/extra/src/world3d11.js` | 세계 랜드마크 8곳(사크레쾨르 대성당, 부르즈 알 아랍, 리알토 다리, 스페이스 니들, 블루 모스크, 브라질리아 대성당, 구겐하임 미술관, 낙수장) |
| `src/extra/src/korea3d7.js` | 전국 문화재 5곳(남원 광한루원, 경주 동궁과 월지, 남한산성 수어장대, 안동 도산서원, 삼척 죽서루) |
| `src/extra/src/korea3d8.js` | 국내 건축물 8곳(감천문화마을, 이화여대 ECC, 종로타워, 해운대 엘시티, 낙산사 의상대, 서대문형무소, 하회마을, 경천사지 십층석탑) |
| `src/extra/src/town3d2.js` | 동네 건물 8종(초등학교, 소방서, 편의점, 다세대 빌라, 벽돌 교회, 포장마차, 공사 현장, 물류센터) |
| `src/extra/src/korea3d6.js` | 화홍문, 장안문, 향원정, 초가집, 석조전, 정림사지 오층석탑, 전동성당 |
| `src/extra/src/korea3d4.js` | 국회의사당, 무역센터, 촉석루, 누리마루, 인천대교, 예술의전당 |
| `src/extra/src/korea3d5.js` | 창덕궁 인정전·부용정, 방화수류정, 해인사 장경판전, 불국사, 국립중앙박물관, 독립기념관, 독도 |
| `src/extra/src/rework3d.js` | 다시 만든 기존 거리 모형(신호등과 횡단보도). 원래 목록 자리에 바꿔 끼움 |
| `src/extra/src/korea3d2.js`·`korea3d3.js` | 국내 건축물 11곳(흥인지문, 돈화문, 황궁우, 서울월드컵경기장, 팔달문, 무량수전, 팔상전, 월정교, 트라이볼, 영화의전당, 부산타워) |
| `src/extra/src/arch3d.js` | 건축물 부품: 아치 벽, 도리아·이오니아 기둥, 난간, 철골 격자, 타원 배치 |
| `src/extra/src/climb3d.js`, `climb3d2.js` | 클라이밍 홀드 29종, 발홀드 9종, 볼륨·벽 19종 |
| `src/extra/src/tile3d.js` | 타일 24종. 조각마다 두께와 둥근 모서리, 줄눈이 있음 |
| `src/extra/src/swim3d.js` | 수영 용품 32종 |
| `src/extra/src/kit3d.js` | 기와지붕, 나뭇가지, 풀, 매끈한 몸 같은 공통 형태 도구 |
| `src/extra/src/real3d.js`, `surface.js`, `mp4.js` | 사물을 실제처럼 보이게 하는 그림자·빛 계산, 표면의 결, 프레임이 정확한 MP4 저장 |
| `src/extra/src/scenes3d.js`, `text3d.js`, `hdri.js`, `camera3d.js` | 장면 세트 88종, 3D 글자 78종, HDRI 환경 48종, 카메라 움직임 54종. 추가분은 이름 끝에 `2`, `3`, `4`가 붙은 파일에 있음 |
| `src/baked/` | 미리 만든 썸네일 (`src/bake.js`로 생성) |

## 출처
사진 소재 대부분은 [Poly Haven](https://polyhaven.com) (CC0)입니다. 소재별 출처는 앱에 표시됩니다.

아이콘은 [Lucide](https://lucide.dev) (ISC)와 [Tabler Icons](https://tabler.io/icons) (MIT)이고, 한국 아이콘은 이 프로젝트에서 직접 그렸습니다. 저장한 SVG 안에 해당 라이선스가 함께 들어갑니다.

게임 그래픽에서 면을 줄이는 계산은 [meshoptimizer](https://github.com/zeux/meshoptimizer) (MIT)를 씁니다. 장면과 캐릭터는 모두 이 프로젝트에서 코드로 만들었습니다.

예시 사진과 목업 장면은 Blender로 직접 만들고 렌더했습니다. 장면의 나무·벽·천 표면에는 Poly Haven(CC0) 소재를 썼고, 예시에 나오는 상표와 문구는 지어낸 것입니다. 글꼴은 모두 SIL Open Font License이며 출처는 `src/fonts25/LICENSES.md`에 있습니다.

의류 목업의 마네킹과 도시·자연의 사람은 [MakeHuman](https://github.com/makehumancommunity/makehuman)의 기본 인체와 변형 자료(CC0 1.0)를 다듬어 만들었습니다.

지도 미니어처와 지명 목록은 [Overture Maps](https://overturemaps.org) 자료이고, 건물·길·물·지명의 원본은 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) (ODbL)입니다. 지형은 AWS Open Data의 Terrain Tiles(Mapzen)입니다. 저장한 3MF 파일에도 출처가 들어갑니다. 만든 모형이나 사진을 공개할 때는 `© OpenStreetMap contributors`를 함께 적어 주세요.

지구본의 경계·도시·그림은 [Natural Earth](https://www.naturalearthdata.com)(공개 도메인)이고, 한국 시도 경계는 통계청 자료([southkorea-maps](https://github.com/southkorea/southkorea-maps), 자유 이용)입니다. 경계는 참고용입니다. 주소 찾기는 OpenStreetMap의 [Nominatim](https://nominatim.org)을 씁니다.

## 새 버전 내기
`git tag v30 && git push origin v30` 을 실행하면 GitHub가 빌드해서 Releases에 HTML을 첨부합니다.

## 웹 버전
`main`에 올리면 `web.js`가 이미지·영상·소리를 별도 파일로 뺀 웹용 버전을 만들어 GitHub Pages에 배포합니다. 로컬에서는 `node build.js && node web.js` 후 http://localhost:5174/web/ 에서 볼 수 있습니다.
