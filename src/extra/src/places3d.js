// 도시·자연 모델 모음. 사물과 같은 방식으로 소재·조명·카메라·저장을 씀
import { SEOUL } from './seoul3d.js';
import { SEOUL2 } from './seoul3d2.js';
import { KOREA } from './korea3d.js';
import './korea3d2.js';
import './korea3d3.js';
import { WORLD } from './world3d.js';
import './world3d2.js';
import './world3d3.js';
import './world3d4.js';
import './world3d5.js';
import './world3d6.js';
import './world3d7.js';
import './world3d8.js';
import './world3d9.js';
import './world3d10.js';
import './world3d11.js';
import './korea3d4.js';
import './korea3d5.js';
import './korea3d6.js';
import './korea3d7.js';
import './korea3d8.js';
import { PARK2, CITY2 } from './urban3d.js';
import { PLANTS, PARK } from './nature3d.js';
import { PEOPLE } from './people3d.js';
import { CITY, WATER, VIEWS } from './city3d.js';
import { ROADS } from './roads3d.js';
import { TOWN3, LAND3 } from './scenery3d.js';
import './rework3d.js';
import './rework3d2.js';
import './rework3d3.js';
import './rework3d4.js';
import './rework3d5.js';
import './world3d12.js';
import './world3d13.js';
import './world3d14.js';
import './world3d15.js';
import './world3d16.js';
import './world3d17.js';
import './world3d18.js';
import './korea3d9.js';
import './korea3d10.js';
import './korea3d11.js';
import './korea3d12.js';
import './korea3d13.js';
import './korea3d14.js';
import './rework3d10.js';
import './rework3d11.js';
import './rework3d6.js';
import './rework3d7.js';
import './rework3d8.js';
import './rework3d9.js';
import './town3d2.js';
import './town3d3.js';
import './town3d4.js';
import './town3d5.js';
import './town3d6.js';
for (const m of PLANTS) m.cam = { el: 8, ...m.cam };
for (const m of PEOPLE) m.cam = { az: -32, el: 7, ...m.cam };
// 1단위가 1m인 작은 모형은 표면의 결을 더 촘촘하게
const finer = (list, k) => { for (const m of list) { const b = m.raw = m.build; m.build = p => { const o = b(p); for (const g of new Set(o.filter(q => !['wood', 'fire'].includes(m.slots[q[0]]?.[1])).map(q => q[1]))) { const u = g.attributes.uv.array; for (let i = 0; i < u.length; i++) u[i] *= k; } return o; }; } };
finer([...PARK, ...PARK2, ...CITY2], 4); finer(CITY, 1.6); finer(WATER, 1.5); finer(TOWN3, 3); finer(LAND3, 1.6);
export const PLACES = [...VIEWS, ...SEOUL, ...SEOUL2, ...KOREA, ...WORLD, ...PLANTS, ...PARK, ...PARK2, ...CITY, ...CITY2, ...TOWN3, ...ROADS, ...PEOPLE, ...WATER, ...LAND3];
export const PLACE_GROUPS = ['풍경 모형', '서울 랜드마크', '전국 랜드마크', '세계 랜드마크', '나무·식물', '공원 요소', '건물·거리', '도로 지형', '사람', '물·지형'];
// 유리 외벽이 안쪽을 보고 있던 건물: 바깥을 보게 뒤집음
const outward = g => { const s = g.index ? g.toNonIndexed() : g, P = s.attributes.position.array, N = s.attributes.normal.array; let cx = 0, cz = 0, o = 0, n = 0; for (let i = 0; i < P.length; i += 3) { cx += P[i]; cz += P[i + 2]; } cx /= P.length / 3; cz /= P.length / 3; for (let i = 0; i < P.length; i += 9) { const ux = P[i + 3] - P[i], uy = P[i + 4] - P[i + 1], uz = P[i + 5] - P[i + 2], vx = P[i + 6] - P[i], vy = P[i + 7] - P[i + 1], vz = P[i + 8] - P[i + 2], d = (uy * vz - uz * vy) * (P[i] - cx) + (ux * vy - uy * vx) * (P[i + 2] - cz); d > 0 ? o += d : n -= d; } if (o > n * .1) return g; for (const a of Object.values(s.attributes)) { const k = a.itemSize, v = a.array; for (let i = 0; i < v.length; i += k * 3) for (let j = 0; j < k; j++) { const t = v[i + k + j]; v[i + k + j] = v[i + k * 2 + j]; v[i + k * 2 + j] = t; } } for (let i = 0; i < N.length; i++) N[i] = -N[i]; return s; };
for (const [id, ks] of Object.entries({ office: ['glass', 'lobby'], lottetower: ['glass', 'bglass', 'spine'], b63: ['glass', 'bglass'] })) { const m = PLACES.find(q => q.id === id), b = m.build; m.build = p => b(p).map(([k, g]) => [k, ks.includes(k) ? outward(g) : g]); }
// 둘레가 넓은 모형은 카드에서 건물이 크게 보이도록 카메라를 당김
for (const [id, z] of Object.entries({ angkorwat: .66, bigben: .78, brandenburg: .56, brasilia: .66, brooklyn: .6, budapest: .72, capitol: .66, charles: .62, colosseum: .7, duomo: .68, goldengate: .56, greatwall: .74, himeji: .6, kinkakuji: .56, louvre: .74, milano: .66, moai: .6, notredame: .62, opera: .64, osaka: .58, pantheon: .6, parthenon: .7, pyramid: .66, ronchamp: .6, sagrada: .66, sanmarco: .7, savoye: .52, stbasil: .62, stonehenge: .66, stpeters: .74, taihedian: .6, tajmahal: .56, tiantan: .56, towerbridge: .62, triomphe: .56, whitehouse: .62, petronas: .84, liberty: .78, chichenitza: .74, pisa: .74, montsaintmichel: .6, pontevecchio: .56, pompidou: .74, potala: .8, lincolnmemorial: .56, bluehouse: .68, buyongjeong: .7, hyangwonjeong: .7, injeongjeon: .66, natmuseum: .68, sac: .66, seodaemun: .68, seokjojeon: .68, sevit: .7, bulguksa: .66, dosan: .74, gamcheon: .7, gwanghallu: .66, hwahongmun: .7, independencehall: .64, janggyeong: .68, nurimaru: .7, sueojangdae: .72, wolji: .7, banghwasu: .72, chokseongnu: .76, jukseoru: .76, woljeonggyo: .72, uisangdae: .7, dokdo: .72, hahoe: .74, ecc: .72, lct: .84, apartment: .66, office: .72, school: .64, warehouse: .66, library: .68, trainstation: .62, factory: .64, farm: .66, windfarm: .68, swimpool: .64, kindergarten: .68, ferris: .74, hospital: .74, busstop: .7, traffic: .66, policebox: .7, hanok: .72, house: .74, parking: .76, cinema: .72, breakwater: .72, streetlight: .74, windmill: .74, pojangmacha: .72, cvs: .7, firestation: .74 })) { const m = PLACES.find(q => q.id === id); if (m) m.cam = { ...m.cam, z: Math.min(m.cam?.z ?? 1, z) }; }
