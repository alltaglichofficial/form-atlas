// 게임 그래픽 메뉴: 그림체 × 장면 × 분위기 × 시점을 맞춰 둔 56종
import { DRAWS, MOODS, VIEWS } from './gstyle.js';
import { WORLDS } from './gworld.js';
const from = (L, id, group, p) => { const d = L.find(x => x.id === id); return { id, ko: d.ko, en: d.en, desc: d.desc, group, draw: 'high', mood: null, ...p }; };
const G2 = '2D 그림체', G3 = '3D 그림체', GV = '시점', GM = '미적 콘셉트', GP = '픽셀 세부', GS = '스포츠 공간';
export const GAME_GROUPS = [G2, G3, GV, GM, GP, GS];
const HOME = { cozy: 'cozy', minimal: 'minimal', cyber: 'cyber', steam: 'steam', vapor: 'vapor', synth: 'synth', dark: 'dark', cottage: 'garden', dream: 'dream', kawaii: 'kawaii' };
export const GAMES = [
  ...DRAWS.filter(d => d.group === '2D').map(d => from(DRAWS, d.id, G2, { draw: d.id, world: 'village' })),
  ...DRAWS.filter(d => d.group === '3D').map(d => from(DRAWS, d.id, G3, { draw: d.id, world: 'cottage' })),
  ...[['iso', 'plaza', 'high'], ['top', 'roofs', 'px32'], ['quarter', 'quarter', 'anime'], ['side', 'side', 'px32'], ['first', 'first', 'high'], ['third', 'third', 'high'], ['hd2d', 'dusk', 'hibit'], ['v25', 'side25', 'anime']].map(([id, world, draw]) => from(VIEWS, id, GV, { world, draw })),
  ...MOODS.map(m => from(MOODS, m.id, GM, { world: HOME[m.id], mood: m.id, draw: m.id === 'kawaii' ? 'anime' : 'high' })),
  { id: 'px1', ko: '1비트', en: '1-bit', desc: '검정과 흰색, 두 색만 쓴 도트', group: GP, draw: 'bit1', mood: null, world: 'brook', detail: .75 },
  ...DRAWS.filter(d => d.group === '픽셀').map(d => from(DRAWS, d.id, GP, { draw: d.id, world: d.id === 'isopx' ? 'plaza' : 'brook' })),
  { id: 'pool', ko: '아이소메트릭 픽셀 수영장', en: 'Isometric Pixel Pool', desc: '레인과 다이빙대, 관람석이 있는 실내 수영장을 도트로', group: GS, draw: 'isopx', mood: null, world: 'pool' },
  { id: 'climb', ko: '복셀 클라이밍장', en: 'Voxel Climbing Gym', desc: '색색의 홀드와 볼륨, 매트를 네모 블록으로 쌓은 암장', group: GS, draw: 'voxel', mood: null, world: 'climb' },
  { id: 'tennis', ko: '로우 폴리 테니스장', en: 'Low Poly Tennis Court', desc: '나무로 둘러싸인 코트를 각진 면으로', group: GS, draw: 'low', mood: null, world: 'tennis' },
  { id: 'track', ko: '3D 디오라마 러닝 트랙', en: 'Diorama Running Track', desc: '받침 위에 올린 육상 트랙과 관중석 모형', group: GS, draw: 'high', mood: null, world: 'track' },
];
// 장면 고르기 단추. 그림은 같은 장면으로 만든 카드에서 가져옴
const FACE = { village: 'stylized', cottage: 'high', brook: 'px32', plaza: 'iso', roofs: 'top', quarter: 'quarter', first: 'first', third: 'third', dusk: 'hd2d', side: 'side', side25: 'v25', garden: 'cottage' };
export const PLACES_G = [['마을', ['village', 'cottage', 'brook', 'garden', 'cozy', 'kawaii']], ['시점이 다른 장면', ['plaza', 'roofs', 'quarter', 'first', 'third', 'dusk', 'side', 'side25']], ['다른 세계', ['minimal', 'cyber', 'steam', 'vapor', 'synth', 'dark', 'dream']], ['스포츠', ['pool', 'climb', 'tennis', 'track']]]
  .map(([n, L]) => [n, L.map(id => ({ id, ko: WORLDS[id].ko, desc: WORLDS[id].ko, face: FACE[id] || id }))]);
