// 도시·자연 모델 모음. 사물과 같은 방식으로 소재·조명·카메라·저장을 씀
import { SEOUL } from './seoul3d.js';
import { PLANTS, PARK } from './nature3d.js';
import { PEOPLE } from './people3d.js';
import { CITY, WATER, VIEWS } from './city3d.js';
import { ROADS } from './roads3d.js';
for (const m of PLANTS) m.cam = { el: 8, ...m.cam };
for (const m of PEOPLE) m.cam = { az: -32, el: 7, ...m.cam };
// 1단위가 1m인 작은 모형은 표면의 결을 더 촘촘하게
const finer = (list, k) => { for (const m of list) { const b = m.raw = m.build; m.build = p => { const o = b(p); for (const g of new Set(o.filter(q => m.slots[q[0]]?.[1] !== 'wood').map(q => q[1]))) { const u = g.attributes.uv.array; for (let i = 0; i < u.length; i++) u[i] *= k; } return o; }; } };
finer(PARK, 4); finer(CITY, 1.6); finer(WATER, 1.5);
export const PLACES = [...VIEWS, ...SEOUL, ...PLANTS, ...PARK, ...CITY, ...ROADS, ...PEOPLE, ...WATER];
export const PLACE_GROUPS = ['풍경 모형', '서울 랜드마크', '나무·식물', '공원 요소', '건물·거리', '도로 지형', '사람', '물·지형'];
