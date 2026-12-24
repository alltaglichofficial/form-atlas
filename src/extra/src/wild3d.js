// 동물 묶음 이름과 뿔 만들기. 동물은 sculpt3d*.js에서 만듦
import { pipe } from './food3d.js';
import { curveOf } from './tool3d.js';
import { many, mix } from './kit3d.js';
import { wob } from './geo3d.js';
const { sin, cos, abs, max, min, PI } = Math;
export const WILD_GROUP = '야생 동물', FARM_GROUP = '농장 동물', SMALL_GROUP = '작은 동물';
const horn = (slot, pts, r0, r1, rib = 0, n = 90) => [slot, pipe(curveOf(pts), t => mix(r0, r1, t) * (1 + rib * (sin(t * 120) > .1 ? 1 : 0) * (1 - t)), { n, seg: 18 })];
export { horn };
