// 게임 그래픽 스타일 목록과 그리는 값
import { LOD } from './gkit.js';
const DAY = { type: 1, top: '#3f7fc4', hor: '#bcd7e6', gnd: '#8f9a78', cloudC: '#ffffff', cloudS: '#8fa5c0', cloud: .74, glow: .5, seed: 3 };
const FLATDAY = { type: 0, top: '#2f8fe0', hor: '#9fd6f5', gnd: '#8fb070', cloud: 0, glow: 0 };
const REAL = { sun: [-52, 40], sunC: '#fff0d4', sunI: 2.9, pen: .035, sat: .80, amb: ['#a9c6e6', '#8d8a66'], ambI: 1.0, sky: DAY, fog: { n: 14, f: 120, c: '#b9cfdf', s: '#ffe9c8', max: .92 }, det: 1, bump: 1, exposure: .95, post: 'plain', grade: [1.10, 1.06, 1.0, 0], vig: .22, bloom: .25, aoR: .45 };
const TOON = { mode: 1, sun: [-48, 46], sunC: '#fff4dc', sky: FLATDAY, fog: { n: 26, f: 110, c: '#a9d6ee', max: .72 }, det: 0, bump: 0, th: .5, soft: .015, bands: 3, shade: '#b0b4d4', shade2: '#8a90bc', lineK: 0, line: [2.0, 1.2], ink: '#241a1c', spec: .8, post: 'cel', p: [.9, 0, 0, 0], lineD: 13, grade: [1.0, 1.08, 1, 0], creaseT: .45 };
const PX = { ...TOON, det: .55, bump: 0, bands: 4, soft: .10, line: [1.05, 1], low: 1, lineD: 13, creaseT: .5, foliageK: .0, samples: 10, shade: '#8f8fc4', shade2: '#5c5a9c', rimK: .3 };
export const lod = { real: { ...LOD.real, clouds: 0, smoke: 1 }, toon: { ...LOD.toon, smoke: 0 }, soft: { ...LOD.soft }, poly: { ...LOD.poly, terrain: 1.25 }, tex: { ...LOD.poly, terrain: 1.25, tex: 1 }, block: { ...LOD.block }, pix: { ...LOD.real, tile: 'big', smoke: 1 }, pixbig: { ...LOD.toon } };
export const LOOKS = {
  high: { lod: 'real', ...REAL, grade: [1.14, 1.12, 1.02, 0] },
  photo: { lod: 'real', ...REAL, sun: [-60, 34], sunC: '#ffe7c2', grade: [1.08, .90, .98, 0], grain: .02, lens: .02, exposure: .9 },
  cel: { lod: 'toon', ...TOON, line: [2.9, 1.7], bands: 2, shade: '#a7a9cc' },
  vector: { lod: 'toon', ...TOON, line: [0, 0], bands: 2, soft: .008, shade: '#b9bfd2', sky: { ...FLATDAY, top: '#38a0ea', hor: '#8fd2f7' } },
  anime: { lod: 'pix', ...TOON, bands: 3, soft: .06, det: .55, line: [1.2, .55], lineK: .15, lineA: .8, ink: '#3a2622', bloom: .8, p: [.7, 3.2, .06, .4], sky: { ...DAY, top: '#1f66c8', hor: '#a8d8f4', cloud: .85, cloudS: '#9dbbe0' }, shade: '#8c98cf', shade2: '#5a68a8', fog: { n: 22, f: 90, c: '#9fcdf0', max: .8 } },
  hand: { lod: 'toon', ...TOON, soft: .05, det: .5, line: [2.3, 1.35], post: 'hand', paper: '#f6e9c8', ink: '#2b1d15', shade: '#b3ac9c', shade2: '#8f8878', grade: [1, .88, 1.02, 0], sky: { ...FLATDAY, top: '#7fb4d6', hor: '#cfe3e2' } },
  water: { lod: 'pix', ...TOON, soft: .16, bands: 3, det: .7, line: [1.2, .8], lineK: .2, post: 'water', paper: '#fbf6ea', ink: '#5a4336', lineA: .75, shade: '#b9b6cc', shade2: '#8d8cb0', sky: { ...DAY, top: '#5fa3d8', hor: '#e4eef0', cloud: .62, cloudS: '#c3cedb' }, grade: [1.02, 1.12, 1.03, 0] },
  paint: { lod: 'real', ...REAL, post: 'paint', sun: [-58, 34], sunC: '#ffdf9e', grade: [1.12, 1.22, 1.0, 0], amb: ['#8fb0ea', '#8d8a66'], sky: { ...DAY, top: '#2c62b4', cloud: .8 } },
  comic: { lod: 'toon', ...TOON, line: [3.4, 2.0], post: 'comic', ink: '#0f0c10', bands: 3, shade: '#b9b4b0', shade2: '#8b8794', grade: [1.12, 1.35, 1.02, 0] },
  hose: { lod: 'toon', ...TOON, line: [3.0, 1.7], post: 'hose', soft: .06, det: .4 },
  sil: { lod: 'pix', ...TOON, line: [0, 0], blk: 1, fog: { n: 6.5, f: 26, c: '#8d4f9c', s: '#d9788f', max: .93 }, layers: 7, sky: { type: 2, top: '#6a3f9e', hor: '#ffb45a', gnd: '#5b2f6a', cloud: .9, cloudC: '#ffb98a', cloudS: '#d9759a', glow: .6 }, sun: [184, 12], sunC: '#ffd45e', disc: '#ffe07a', sunSize: .12, post: 'cel', p: [0, 0, 0, 0], grade: [1, 1.1, 1, 0], bloom: .5 },
  cut: { lod: 'toon', ...TOON, line: [0, 0], bands: 1, soft: .02, shade: '#e4e2ea', shade2: '#e4e2ea', post: 'cut', grade: [1, 1.02, .97, 0] },
  sketch: { lod: 'toon', ...TOON, line: [1.9, 1.25], soft: .14, det: .5, post: 'sketch', paper: '#f1efe9', ink: '#33322f' },
  low: { lod: 'poly', hard: 1, ...REAL, det: 0, bump: 0, sky: { ...FLATDAY, top: '#4d9be0', hor: '#c4e2f2' }, pen: .02, ambI: 1.15, spec: .1, envK: .2, bloom: 0, grade: [1.08, 1.14, 1.03, 0], vig: .06 },
  ps1: { lod: 'tex', hard: 1, ...REAL, det: 1.3, bump: 0, texel: .11, snap: 1, spec: 0, envK: 0, bloom: 0, aoK: .35, sky: { type: 3, top: '#2c2f94', hor: '#7f86c8', gnd: '#454a70', cloud: .75, cloudC: '#8f90d0', cloudS: '#3d3f9e' }, fog: { n: 9, f: 55, c: '#5f659c', max: .85 }, post: 'retro', p: [250, 26, 0, 0], grade: [1.1, 1.0, .92, 0], sunI: 2.4 },
  clay: { lod: 'soft', ...REAL, skin: 1, det: .3, bump: 1, sscat: .22, spec: .55, lens: .11, sky: { ...FLATDAY, top: '#57a0d8', hor: '#a9d2ea' }, bloom: .1, grade: [1.06, 1.14, 1.02, 0] },
  toy: { lod: 'soft', ...REAL, skin: 2, det: 0, bump: 0, plast: 1.0, spec: 1.2, lens: .13, sat: 1.12, sky: { ...FLATDAY, top: '#5fb0ee', hor: '#cfeaf8' }, bloom: .35, grade: [1.08, 1.08, 1.0, 0] },
  stylized: { lod: 'soft', ...REAL, skin: 5, det: .35, bump: .6, sscat: .3, rimK: .5, lens: .06, sky: { ...FLATDAY, top: '#4aa0ec', hor: '#c9e8f8' }, sunC: '#ffeccb', ambI: 1.25, bloom: .5, grade: [1.06, 1.12, 1.0, 0] },
  px16: { lod: 'pix', ...PX, crisp: .4, rows: 142, pixel: { K: 28, line: .85, inner: .30, clean: 1, soft: .30, sat: 1.12, con: 1.16 } },
  px8: { lod: 'pixbig', ...PX, crisp: 0, bands: 2, det: 0, rows: 100, foliageK: 1, lineD: 14, pixel: { K: 16, line: 1, inner: 0, clean: 2, soft: .06, sat: 1.2, con: 1.18 } },
  bit1: { lod: 'pixbig', ...PX, crisp: 0, bands: 2, det: 0, rows: 124, pixel: { bit1: .26, clean: 1 } },
  voxel: { lod: 'block', ...REAL, vox: .15, det: 0, bump: .9, spec: .35, sky: { ...FLATDAY, top: '#4f9fe4', hor: '#bfe0f4' }, lens: .03, grade: [1.08, 1.12, 1.02, 0] },
  paper: { lod: 'poly', hard: 1, ...REAL, skin: 3, edge: 14, det: 0, bump: 1, spec: .0, envK: 0, bloom: 0, sky: { ...FLATDAY, top: '#7fb6d6', hor: '#a9cfe2' }, sunI: 2.3, ambI: 1.15, aoK: 1.3, fog: { n: 30, f: 220, c: '#a9cfe2', max: .5 }, grade: [1.04, .94, 1.0, 0], grain: .035, vig: .1 },
  wire: { lod: 'poly', hard: 1, ...REAL, edge: 28, thinOut: 1, wire: 1.35, inkF: '#17d8e6', inkG: '#d95cf0', bg: ['#010203', '#010203'], sun: [-40, 50], fog: null, post: 'wire', bloom: .55, det: 0, bump: 0, spec: 0, aoK: 0, noLights: 1, lineD: 12, grade: [1, 1, 1, 0], samples: 12, grain: 0, vig: 0 },
  knit: { lod: 'soft', ...REAL, skin: 7, knit: 8.5, det: 0, bump: 1, spec: 0, envK: .15, lens: .07, ambI: 1.15, bloom: 0, sky: { ...FLATDAY, top: '#6fa6d2', hor: '#a9cbe0' }, grade: [1.08, 1.06, 1.02, 0] },
  dio: { lod: 'real', ...REAL, clip: 1, bg: ['#0f0b09', '#5a3a28'], sun: [-58, 46], sunC: '#ffe6c0', sunI: 3.3, amb: ['#c9b7a4', '#6a5238'], ambI: .75, fog: null, lens: .26, cam: { el: 14, dist: 17.2, look: [.1, 1.6, -.5], fov: 36 }, grade: [1.1, 1.02, 1, 0], vig: .4 },
  stop: { lod: 'soft', ...REAL, skin: 6, det: .5, bump: 1.1, fps: 8, sun: [-58, 34], sunC: '#ffd9a0', sunI: 2.5, amb: ['#7f97c4', '#6b5a48'], ambI: .85, lens: .13, sky: { ...FLATDAY, top: '#31507e', hor: '#7d9cc0' }, fog: { n: 14, f: 90, c: '#6e8bb0', max: .9 }, spec: .25, grade: [1.12, .92, .98, 0], grain: .045, vig: .5, bloom: .3 },
};
// ───── 픽셀 세부 ─────
const pxl = (o, p) => ({ ...LOOKS.px16, ...o, pixel: { ...LOOKS.px16.pixel, ...p } });
Object.assign(LOOKS, {
  pixel: pxl({ rows: 150 }, { K: 32, line: .85, inner: .4 }),
  px32: pxl({ rows: 256, det: .8, soft: .16, bands: 4 }, { K: 72, line: .55, inner: .2, soft: .4, sat: 1.1 }),
  hibit: { ...LOOKS.high, lod: 'pix', rows: 270, crisp: .5, samples: 16, line: [1, 0], low: 1, lineD: 13, foliageK: 0, bloom: .4, pixel: { K: 128, line: .42, inner: 0, soft: .45, sat: 1.1, con: 1.1, clean: 0 } },
  isopx: pxl({ rows: 210, bands: 3, soft: .05 }, { K: 36, line: .95, inner: .55, soft: .14 }),
  dither: pxl({ rows: 170, soft: .3, det: .4 }, { K: 20, line: .6, inner: .25, dith: 1.35, clean: 0, sat: 1.15 }),
  subpx: pxl({ rows: 128, crisp: 1, samples: 16, soft: .16 }, { K: 44, line: .9, inner: .2, clean: 0, soft: .2, sat: 1.15, blend: 1 }),
});
// [그리는 값, 바닥색, 배경색, 배경 가장자리]
export const DRAWS = [
  ['pixel', '픽셀 아트', 'Pixel Art', '작은 픽셀을 찍어 그린 도트 그래픽', '2D', ['#8db56a', '#9fd0ea', '#6fb2da']],
  ['bit1', '1비트 아트', '1-bit Art', '두 가지 색만으로 그린 그래픽', '2D', ['#ffffff', '#ffffff', '#ffffff']],
  ['hand', '핸드 드로잉', 'Hand-drawn', '펜과 물감으로 직접 그린 느낌', '2D', ['#d9d2a8', '#efe4c6', '#e2d3ac']],
  ['vector', '벡터 아트', 'Vector Art', '매끄러운 선과 깔끔한 색면', '2D', ['#f2c879', '#ffe3a6', '#ffd98c']],
  ['water', '수채화', 'Watercolor', '물감이 번지고 고인 자국', '2D', ['#cfe0c4', '#f3f0e4', '#e2ecec']],
  ['paint', '페인터리', 'Painterly', '붓 터치가 살아 있는 그림', '2D', ['#a58d68', '#8fa3a0', '#51656c']],
  ['comic', '코믹북', 'Comic Book', '굵은 외곽선과 망점', '2D', ['#ffd23f', '#58b7f0', '#2f8fd8']],
  ['anime', '애니메 스타일', 'Anime', '맑은 색과 부드러운 명암', '2D', ['#b9d48b', '#a9dcf7', '#5fb0ec']],
  ['hose', '러버 호스', 'Rubber Hose', '1930년대 고전 만화의 흑백 필름', '2D', ['#d9d9d4', '#e6e6e0', '#c9c9c2']],
  ['sil', '실루엣 아트', 'Silhouette', '검은 윤곽과 노을빛 배경', '2D', ['#5d2a5e', '#ffc266', '#a2508e']],
  ['cut', '페이퍼 컷아웃', 'Paper Cutout', '색종이를 오려 겹친 그림', '2D', ['#e8c98f', '#7db9c9', '#5a9fb4']],
  ['sketch', '스케치 아트', 'Sketch Art', '연필 선과 빗금으로 그린 그림', '2D', ['#ffffff', '#ffffff', '#ffffff']],
  ['low', '로우 폴리', 'Low Poly', '적은 면으로 각지게 만든 3D', '3D', ['#a9c98a', '#bfe0ee', '#8cc3e4']],
  ['high', '하이 폴리', 'High Poly', '면이 촘촘하고 세부가 정교한 3D', '3D', ['#8f9b84', '#c5d3dc', '#8ea6b8']],
  ['voxel', '복셀 아트', 'Voxel Art', '작은 네모 블록을 쌓은 3D', '3D', ['#7fb35c', '#a8d8f2', '#6cb4e4']],
  ['stylized', '스타일라이즈드 3D', 'Stylized 3D', '형태와 색을 부풀린 3D', '3D', ['#b7d68c', '#c4e6f8', '#7cc0ee']],
  ['photo', '포토리얼리스틱', 'Photorealistic', '실제 사진처럼 그린 3D', '3D', ['#8d8a80', '#b9c2c6', '#7f8b90']],
  ['cel', '셀 셰이딩', 'Cel Shading', '만화처럼 외곽선과 단순한 명암', '3D', ['#a5cf72', '#9fdcff', '#5cbcf2']],
  ['ps1', 'PS1 레트로 3D', 'PS1 Retro 3D', '낮은 해상도와 거친 텍스처', '3D', ['#6d7a4c', '#5f659c', '#34377e']],
  ['clay', '클레이메이션', 'Claymation', '손자국이 남은 점토 인형', '3D', ['#d9a679', '#f1d3b0', '#d79f77']],
  ['toy', '토이 스타일', 'Toy Style', '반짝이는 플라스틱 장난감', '3D', ['#7fd0c8', '#d6f3ee', '#7ccfd0']],
  ['dio', '디오라마', 'Diorama', '받침 위에 놓인 작은 모형', '3D', ['#7a5840', '#5a3a28', '#0f0b09']],
  ['paper', '페이퍼크래프트', 'Papercraft', '종이를 접어 붙인 모형', '3D', ['#c9d6a8', '#a9cfe2', '#7fb6d6']],
  ['wire', '와이어프레임', 'Wireframe', '빛나는 선으로 드러난 구조', '3D', ['#000000', '#010203', '#010203']],
  ['knit', '패브릭 아트', 'Fabric Art', '실로 뜨고 꿰맨 느낌', '3D', ['#b9c79a', '#c9dbe4', '#8fb1c4']],
  ['stop', '스톱모션', 'Stop Motion', '인형을 한 컷씩 찍은 느낌', '3D', ['#8c7358', '#7d8ea6', '#2f4362']],
  ['px8', '8비트', '8-bit', '적은 색과 굵은 도트', '픽셀', ['#7cc24a', '#5fb6f5', '#5fb6f5']],
  ['px16', '16비트', '16-bit', '색 층이 풍부한 도트', '픽셀', ['#8db56a', '#9fd0ea', '#6fb2da']],
  ['px32', '32비트', '32-bit', '촘촘한 도트와 세밀한 명암', '픽셀', ['#8db56a', '#a9d3ea', '#6fa9d4']],
  ['hibit', '하이비트', 'Hi-bit', '빛과 공기가 담긴 현대 도트', '픽셀', ['#7d9a62', '#f3cf9f', '#6d8fc0']],
  ['isopx', '아이소메트릭 픽셀', 'Isometric Pixel', '비스듬히 내려다본 도트', '픽셀', ['#b7cfa0', '#b7cfa0', '#b7cfa0']],
  ['dither', '디더링 픽셀', 'Dithered Pixel', '점을 섞어 중간색을 낸 도트', '픽셀', ['#86ad66', '#7fb4ea', '#4f7fd0']],
  ['subpx', '서브픽셀 아트', 'Subpixel Art', '색을 섞어 부드럽게 이은 도트', '픽셀', ['#7fbb57', '#7cc4f2', '#4a9be0']],
].map(([id, ko, en, desc, group, base]) => ({ id, ko, en, desc, group, base }));
export const NATIVE = new Set(['photo']);
const NEON = { sunI: .5, sunC: '#6f7dff', amb: ['#4a3f96', '#2a1538'], ambI: .55, sky: { type: 2, top: '#0a0820', hor: '#3a1458', cloud: .5, cloudC: '#5a2a80', cloudS: '#1a1038', glow: 0, stars: .5 } };
// 분위기: 어느 그리기 방식에도 얹을 수 있음. lamps [x, y, z(물체 키 기준), 색, 세기, 거리]
export const MOODS = [
  ['cozy', '코지', 'Cozy', '노을빛이 드는 포근한 저녁', { base: ['#b98a5c', '#ffd9a0', '#c98a5a'], sun: [-62, 24], sunC: '#ffc27c', sunI: 3.3, amb: ['#d9a9a4', '#8a6242'], ambI: .85, sky: { type: 2, top: '#8f86c0', hor: '#ffcf9a', cloud: .7, cloudC: '#ffd9b8', cloudS: '#d99aa0', glow: .9 }, tone: [1.10, .97, .80], sat: .95, lamps: [[.9, .8, .7, '#ffb45c', .8, .8]] }],
  ['minimal', '미니멀리즘', 'Minimalism', '덜어 낸 색과 고요한 빛', { base: ['#d9dcde', '#eef0f1', '#c3cad0'], sun: [-46, 48], sunC: '#fff8ee', sunI: 2.2, amb: ['#dfe6ec', '#c9c9c6'], ambI: 1.35, sky: { type: 0, top: '#c9d3dc', hor: '#eceff1', glow: 0 }, sat: .42, tone: [1, 1, 1.01], refl: .35 }],
  ['cyber', '사이버펑크', 'Cyberpunk', '젖은 바닥에 비친 네온', { base: ['#15131f', '#3a1552', '#05040c'], sun: [150, 40], ...NEON, tone: [.95, .90, 1.05], toonTone: [.46, .38, .80], refl: .85, lamps: [[-1.1, .75, .8, '#ff2fa8', 2.4, 1.0], [1.15, .6, .5, '#19d8ff', 2.4, 1.0], [.2, 1.4, -1.2, '#8a4dff', 1.6, .9]], bloom: .9, floor: 'wet' }],
  ['steam', '스팀펑크', 'Steampunk', '황동과 증기의 갈색빛', { base: ['#54402c', '#a9845a', '#2a1d14'], sun: [-58, 30], sunC: '#ffcf8c', sunI: 3.0, amb: ['#a59a88', '#5a4a38'], ambI: .8, sky: { type: 3, top: '#5a4a48', hor: '#c9a070', cloud: .8, cloudC: '#d9b48a', cloudS: '#6a5448' }, sat: .60, tone: [1.05, .95, .78], lamps: [[-.8, .9, .8, '#ff9c3a', 1.1, .7]], floor: 'pave' }],
  ['vapor', '베이퍼웨이브', 'Vaporwave', '분홍과 하늘색의 나른한 꿈', { base: ['#c7a4ee', '#ffb8cc', '#a582e0'], sun: [-50, 34], sunC: '#ffc4e2', sunI: 2.4, amb: ['#a99cff', '#c98ae0'], ambI: 1.15, sky: { type: 0, top: '#9a7be4', hor: '#ffb0c8', glow: .4 }, sat: .72, tone: [1.08, .88, 1.16], refl: .4, lamps: [[1.1, .5, .6, '#5fe0ff', 1.0, .9]], floor: 'grid', line: '#fff0ff' }],
  ['synth', '신스웨이브', 'Synthwave', '격자 위로 지는 네온 태양', { base: ['#0c0524', '#ff3f9f', '#12063a'], sun: [160, 30], ...NEON, tone: [.95, .85, 1.1], toonTone: [.52, .34, .84], refl: .5, lamps: [[-1.1, .5, .6, '#ff3fb4', 2.2, 1.0], [1.1, .6, .6, '#2fd0ff', 1.9, 1.0], [0, .8, -1.2, '#ffa03c', 2.0, 1.0]], bloom: 1.1, floor: 'grid', line: '#ff4fc4' }],
  ['dark', '다크 판타지', 'Dark Fantasy', '안개 낀 어두운 성의 공기', { base: ['#24262a', '#5a6068', '#090a0d'], sun: [140, 38], sunC: '#aab8cc', sunI: 1.5, amb: ['#6a7684', '#2a2a2e'], ambI: .6, sky: { type: 3, top: '#1c2026', hor: '#59626c', cloud: 1, cloudC: '#6b737d', cloudS: '#20242a' }, sat: .42, tone: [.86, .90, 1.02], toonTone: [.48, .50, .60], lamps: [[-.9, .3, .9, '#ff5a3a', .9, .7]], mist: .7, floor: 'pave' }],
  ['cottage', '코티지코어', 'Cottagecore', '들꽃 핀 시골의 맑은 낮', { base: ['#8fa56c', '#efe8cf', '#a9c9d4'], sun: [-44, 46], sunC: '#fff0c4', sunI: 3.0, amb: ['#b9d4e8', '#93a05e'], ambI: 1.1, sky: { type: 1, top: '#5a9ed0', hor: '#dcebe4', gnd: '#93a05e', cloudC: '#ffffff', cloudS: '#a9bacb', cloud: .74, glow: .4, seed: 3 }, tone: [1.05, 1.03, .90], floor: 'grass' }],
  ['dream', '드림코어', 'Dreamcore', '낯설고 아련한 보랏빛 공간', { base: ['#e9c4d6', '#f6d3e4', '#8a7cc6'], sun: [-40, 40], sunC: '#ffdcec', sunI: 2.2, amb: ['#a99fe0', '#d9a9c4'], ambI: 1.15, sky: { type: 1, top: '#5f58a4', hor: '#eebcd4', gnd: '#d9a9c4', cloudC: '#ffe6f0', cloudS: '#a98fc4', cloud: .72, glow: .3, seed: 8 }, sat: .62, tone: [1.03, .95, 1.07], refl: .3, bloom: .7, floor: 'check', line: '#c98aa8' }],
  ['kawaii', '카와이', 'Kawaii', '말랑한 분홍 파스텔', { base: ['#ffd3e0', '#fff1f5', '#ffb9d2'], sun: [-40, 52], sunC: '#fff2ea', sunI: 2.3, amb: ['#ffdcea', '#ffc9da'], ambI: 1.5, sky: { type: 0, top: '#9fd6ff', hor: '#ffe0ec', glow: .2 }, tone: [1.09, .99, 1.02], sat: 1.05, bloom: .5 }],
].map(([id, ko, en, desc, p]) => ({ id, ko, en, desc, ...p }));
// 시점: 카메라 자리. lens 흐림, look 함께 바뀌는 그림 값
export const VIEWS = [
  ['iso', '아이소메트릭', 'Isometric', '세 축이 같은 각도로 보이는 시점', { az: -45, el: 35.26, fov: 7, z: 1.1 }],
  ['top', '탑다운', 'Top-down', '바로 위에서 내려다본 시점', { az: 0, el: 86, fov: 14, z: 1.1 }],
  ['quarter', '쿼터뷰', 'Quarter View', '비스듬히 위에서 본 시점', { az: -38, el: 44, fov: 28, z: 1.05 }],
  ['side', '사이드뷰', 'Side View', '옆에서 납작하게 본 시점', { az: 0, el: 1.5, fov: 8, z: 1 }],
  ['first', '1인칭', 'First Person', '눈앞에서 마주 본 시점', { az: -8, el: 5, fov: 66, z: .55 }],
  ['third', '3인칭', 'Third Person', '등 뒤에서 따라가는 시점', { az: 158, el: 17, fov: 48, z: .95 }],
  ['hd2d', 'HD-2D', 'HD-2D', '도트 물체와 입체 빛, 얕은 초점', { az: -14, el: 20, fov: 24, z: 1 }, { lens: .34, bloom: 1.0, vig: .5 }],
  ['v25', '2.5D', '2.5D', '옆에서 보되 깊이가 느껴지는 시점', { az: -18, el: 7, fov: 26, z: 1.05 }],
].map(([id, ko, en, desc, cam, look]) => ({ id, ko, en, desc, cam, look }));
const memo = new Map();
// 그리기 방식 + 분위기 + 시점 → 그리는 값 하나
export function lookOf({ draw = 'high', mood, view, detail = 1 }, studio, bg) {
  const key = [draw, mood, view, detail, studio, bg].join('|'); if (memo.has(key)) return memo.get(key); const D = DRAWS.find(d => d.id === draw), L = { ...LOOKS[draw] }, M = mood && MOODS.find(m => m.id === mood), V = view && VIEWS.find(v => v.id === view), toon = L.mode === 1, keep = ['wire', 'sil', 'bit1', 'sketch', 'hose'].includes(draw); L.base = bg ? [bg, bg, bg] : D.base;
  if (M && !(draw === 'wire')) { if (!keep) { L.base = bg ? [bg, bg, bg] : M.base; for (const k of ['sunC', 'sunI', 'amb', 'ambI', 'refl', 'mist']) if (M[k] !== undefined) L[k] = M[k]; if (!toon) { L.sky = M.sky; } else L.sky = { ...M.sky, type: M.sky.type === 1 ? 1 : M.sky.type }; L.sat = (L.sat ?? 1) * (M.sat ?? 1); L.tone = toon && M.toonTone || M.tone; L.bloom = Math.max(L.bloom || 0, (M.bloom || 0) * (toon ? .6 : 1)); if (L.fog) L.fog = { ...L.fog, c: M.base[1], s: M.base[1] }; L.lamps = M.lamps; L.floor = M.floor; L.gridC = M.line; } L.sun = M.sun; }
  if (V?.look && draw !== 'bit1') Object.assign(L, V.look); if (V?.id === 'hd2d' && !L.rows && draw === 'high') Object.assign(L, LOOKS.hibit, V.look, { rows: 300 });
  if (detail !== 1) { if (L.rows) L.rows = Math.round(L.rows * detail); if (L.vox) L.vox /= detail; if (L.knit) L.knit *= detail; }
  if (studio && draw !== 'wire') { L.bg = [L.base[2], L.base[1]]; L.fogStudio = L.base[1]; } memo.set(key, L); if (memo.size > 60) memo.delete(memo.keys().next().value); return L;
}
