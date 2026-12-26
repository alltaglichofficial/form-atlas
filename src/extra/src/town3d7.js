// 우리 동네 건물 6: 홀로 서 있던 은행·호텔·병원·소방서·학교 같은 일상 건물의 둘레를 거리와 이웃 건물, 가로수와 사람으로 채움. 상표나 실제 기관 표장은 쓰지 않음
import { rnd, mix, move, slabBox } from './kit3d.js';
import { CITY } from './city3d.js';
import { CITY2 } from './urban3d.js';
import { TOWN3 } from './scenery3d.js';
import { around, plant } from './rework3d3.js';
import { roadLine, scatter, lamps, LAMP } from './rework3d5.js';
import { neighbors, rowTrees, CITY as CT, TONE } from './rework3d6.js';
import { crowd, FOLK } from './rework3d12.js';
import { cots, land, ground } from './rework3d13.js';
import { GN, lerpC, G, as } from './rework3d21.js';
import { APT, apts } from './rework3d22.js';
import { hypot } from './fast.js';
const { sin, cos, PI, max, min, abs, round, floor } = Math, GR = { ground2: ['보도', 'concrete', '#c6c1b6'] }, COT = { cot: ['집 벽', 'plaster', '#ffffff'], tileR: ['이웃집 기와', 'tile', '#6f6a66'], win: ['이웃집 창', 'gloss', '#55646b'] };
const list = id => [CITY, CITY2, TOWN3].find(l => l?.some(m => m.id === id));
export const near = (id, slots, extra, more = {}) => { const l = list(id), own = l.find(m => m.id === id).slots, s = { ...slots }; for (const k of Object.keys(own)) delete s[k]; around(id, s, extra, { list: l, ...more }); };
const lift = (put, y) => (s, g) => put(s, move(g, 0, y, 0));
/** 건물 판(x0..x1, z0..z1)의 양옆과 뒤를 도심 거리로 채움. r: 앞길 [중심 z, 너비, 높이], fz: 이웃 건물 앞면, hs·hb: 옆·뒤 건물 높이 범위 */
const street = (id, seed, { x0, x1, z0, z1, r, fz, X, back = 1, hs = [9, 16], hb = [12, 26], w = 13, gy = 0, cam }) => near(id, { ...CT, ...GR, ...LAMP, ...FOLK, lampN: LAMP.lamp }, (p, put, o) => {
  const f = rnd(seed), dp = w * 1.05, gap = 3.4, zb = z0 - gap * .4, Z0 = zb - back * (dp + 3) - 1.6, ft = r[0] + r[1] / 2 > z1 + .1, Z1 = max(z1, r[0] + r[1] / 2) + 5, L = []; let i = floor(f() * 7);
  put('ground2', move(slabBox(X * 2, 1.4, Z1 - Z0), 0, gy - 1.66, (Z0 + Z1) / 2)); const slab = (a, b, c, d, y) => put('ground2', move(slabBox(b - a, .3, d - c), (a + b) / 2, y - .3, (c + d) / 2)); const zr = r[0] - r[1] / 2; slab(-X, x0, Z0 + .1, zr - .2, gy - .02); slab(x1, X, Z0 + .1, zr - .2, gy - .02); slab(x0, x1, Z0 + .1, z0, gy - .02);
  if (ft) { roadLine(put, -X, r[0], X, r[0], r[1], r[2], f, 8); if (zr - .2 > z1) slab(x0, x1, z1, zr - .2, gy - .02); } else { roadLine(put, -X, r[0], x0 - .02, r[0], r[1], r[2], f, 4); roadLine(put, x1 + .02, r[0], X, r[0], r[1], r[2], f, 4); }
  for (const [s, e] of [[1, x1], [-1, -x0]]) { let x = e + gap * .5; while (x < X - w * .6) { const q = min(w * (.82 + f() * .4), X - x - .5); L.push([s * (x + q / 2), fz - dp / 2 - f() * 1.2, q - .8, dp, mix(...hs, f()), TONE[(i++ * 3 + 1) % 7]]); x += q; } }
  for (let b = 0; b < back; b++) { const n = round(X * 2 / (w * 1.12)), q = X * 2 / n; for (let k = 0; k < n; k++) L.push([-X + (k + .5) * q, zb - gap - dp / 2 - b * (dp + 3), q - 1, dp - 1, mix(...hb, f()), TONE[(i++ * 3 + 2) % 7]]); }
  neighbors(lift(put, gy), L, f); const zt = zr - 1.6, T = []; for (const [a, b] of [[x1 + 2, X - 2], [-X + 2, x0 - 2]]) T.push(...rowTrees(f, a, zt, b, zt, max(2, round((b - a) / 7)), 1.5, 3)); T.push(...rowTrees(f, -X + 3, Z1 - 1.8, X - 3, Z1 - 1.8, round(X * 2 / 11), 1.4, 2.8)); plant(o, T, 110, gy); lamps(as(put, { lamp: 'lampN' }), [-1, 1].flatMap(s => [[s > 0 ? x1 + 5.4 : x0 - 5.4, zt], [s * (X - 6), zt]]), gy, 4.8);
  crowd(put, f, Array.from({ length: round(X * .9) }, () => { const s = f() < .5 ? 1 : -1, e = s > 0 ? x1 : -x0; return [s * mix(e + .6, X - 1, f()), gy, zt + (f() - .5) * 1.4 - .6]; }));
}, { cam });

street('bank', 101, { x0: -23, x1: 23, z0: -15, z1: 23, r: [18.8, 7, 0], fz: 7, X: 66, hs: [12, 22], hb: [20, 42], w: 15, cam: { az: -26, el: 12, z: .46, y: -.6 } });
street('hotel', 102, { x0: -46, x1: 46, z0: -34, z1: 47, r: [42, 8, 0], fz: 14, X: 118, back: 2, hs: [24, 44], hb: [30, 64], w: 25, cam: { az: -26, el: 12, z: .6, y: .4 } });
street('library', 103, { x0: -23, x1: 23, z0: -17, z1: 21, r: [27, 9, -.02], fz: 6, X: 58, hs: [8, 13], hb: [11, 20], w: 13, cam: { az: -26, el: 13, z: .46, y: -.6 } });
street('hospital', 104, { x0: -48, x1: 48, z0: -34, z1: 46, r: [32, 27, 0], fz: 14, X: 112, back: 2, hs: [16, 30], hb: [20, 42], w: 21, cam: { az: -26, el: 13, z: .56, y: .2 } });
street('firestation', 105, { x0: -17.5, x1: 17.5, z0: -12, z1: 25, r: [20.6, 8.6, 0], fz: 6.5, X: 50, hs: [8, 14], hb: [11, 20], w: 12, cam: { az: -26, el: 12, z: .46, y: -.4 } });
street('policebox', 106, { x0: -13, x1: 13, z0: -11, z1: 13, r: [10.3, 5.4, 0], fz: 1.5, X: 40, hs: [7, 12], hb: [9, 16], w: 10.5, cam: { az: -26, el: 12, z: .42, y: -.6 } });
street('cvs', 107, { x0: -8.5, x1: 8.5, z0: -5.8, z1: 8.2, r: [8.7, 6.4, .06], fz: 4, X: 30, hs: [6, 11], hb: [8, 14], w: 9, gy: .08, cam: { az: -24, el: 12, z: .4, y: -.8 } });
street('cinema', 108, { x0: -17, x1: 17, z0: -21, z1: 15, r: [11.6, 7, 0], fz: 4, X: 50, hs: [10, 18], hb: [14, 28], w: 13, cam: { az: -26, el: 12, z: .44, y: -.4 } });
street('parking', 109, { x0: -26, x1: 36, z0: -24.5, z1: 28.5, r: [23.4, 8, 0], fz: 14, X: 84, hs: [14, 26], hb: [20, 40], w: 17, cam: { az: -28, el: 15, z: .5, y: -.4 } });
street('market', 110, { x0: -7, x1: 7, z0: -11, z1: 12, r: [17, 7, -.02], fz: 9.6, X: 34, hs: [6, 10], hb: [9, 14], w: 9, cam: { az: -22, el: 12, z: .44, y: -.6 } });
street('villa', 111, { x0: -9.1, x1: 9.1, z0: -6.8, z1: 12.6, r: [10.1, 5, -.12], fz: 5.4, X: 38, back: 2, hs: [10, 16], hb: [10, 17], w: 13, gy: -.04, cam: { az: -28, el: 14, z: .52, y: .4 } });

// ───── 단독주택: 마당 있는 집들이 이어진 동네 ─────
near('house', { ...CT, ...GN, ...COT, ...FOLK, lampN: ['가로등 기둥', 'satin', '#3a4042'] }, (p, put, o) => {
  const f = rnd(112), X = 48, Z0 = -38, Z1 = 23, H = () => -.06, inP = (x, z, m = 0) => x > -8.5 - m && x < 12.1 + m && z > -8.7 - m && z < 10.7 + m; land(G(put), (x, z) => inP(x, z, -.3) ? -.6 : -.06, X, Z0, Z1, -2, (x, y, z) => { const n = 1 + .06 * ((sin(x * 1.7) + cos(z * 2.1)) / 2); return z > 11 && z < 13.6 || z > 20.4 ? [.55 * n, .52 * n, .46 * n] : ground(x * 1.5, 0, z * 1.5, 1); }, 160, 110); roadLine(put, -X, 17, X, 17, 6.6, .02, f, 5); roadLine(put, -X, -13.6, X, -13.6, 5, .02, f, 3);
  const L = []; for (const [z, r] of [[.4, 0], [-26, PI], [-34.5, 0]]) for (let x = -39; x < 44; x += 14.4) { if (z > 0 && inP(x, z, 5)) continue; if (z === -34.5) continue; L.push([x + (f() - .5) * 2, z + (f() - .5) * 2, r + (f() - .5) * .06, 9 + f() * 2, 7.4 + f(), 4 + f() * 2]); } cots(put, L, H, f); const T = []; for (const [x, z] of scatter(f, 70, -X + 2, X - 2, Z0 + 2, 11, 4.6, (x, z) => !inP(x, z, 1.6) && abs(z + 13.6) > 4 && !L.some(q => abs(q[0] - x) < 7 && abs(q[1] - z) < 6.2))) T.push([x, z, 1.4 + f() * .9, 2 + f() * 1.4]); plant(o, [...T, ...rowTrees(f, -X + 3, 12.2, -12, 12.2, 5, 1.3, 2.6), ...rowTrees(f, 16, 12.2, X - 3, 12.2, 5, 1.3, 2.6)], 110, -.06); lamps(as(put, { lamp: 'lampN' }), [[-14, 13], [15, 13], [-36, 13], [38, 13]], -.05, 4.2); crowd(put, f, Array.from({ length: 14 }, () => [(f() - .5) * 88, -.05, f() < .5 ? 12.8 : 21.6]));
}, { cam: { az: -26, el: 15, z: .4, y: -.6 } });

// ───── 벽돌 교회: 언덕 마을과 나무 ─────
near('church', { ...CT, ...GN, ...COT, ...FOLK }, (p, put, o) => {
  const f = rnd(113), X = 58, Z0 = -58, Z1 = 40, inP = (x, z, m = 0) => abs(x) < 13.5 + m && z > -25 - m && z < 16 + m, H = (x, z) => { const d = max(abs(x) - 13.5, -25 - z, z - 16); return d < -.3 ? -.8 : -.08 + 2.6 * min(1, max(0, (d - 5) / 30)) * (.5 + .5 * sin(x * .06 + 1)) * (z > 18 ? 0 : 1); }, way = (x, z) => min(abs(z - 21) - 1.6, max(abs(x) - 1.9, 15.6 - z, z - 21), max(abs(x - 22 - 4 * sin(z * .08)) - 1.3, z - 21));
  land(G(put), H, X, Z0, Z1, -4, (x, y, z) => lerpC(ground(x * 1.2, 0, z * 1.2, 1), [.55, .5, .41], min(1, max(0, .5 - way(x, z) * 1.6))), 200, 180); roadLine(put, -X, 31, X, 31, 7, .02, f, 5);
  const L = []; for (const [x, z, r] of [[-26, 8, .1], [-42, 4, -.1], [-30, -12, .3], [-46, -18, .1], [34, 6, -.1], [48, 2, .1], [36, -14, -.2], [50, -22, .1], [-34, -34, .1], [32, -38, 0], [-14, -44, .1], [8, -46, -.1], [50, -44, .2], [-52, -46, 0]]) L.push([x, z, r, 9 + f() * 2.4, 7 + f(), 4 + f() * 1.6]); cots(put, L, H, f); plant(o, [...scatter(f, 74, -X + 2, X - 2, Z0 + 2, 25, 6, (x, z) => !inP(x, z, 3.4) && !(z > 2 && abs(x) < 26) && way(x, z) > 1.4 && !L.some(q => hypot(q[0] - x, q[1] - z) < 7.6)).map(([x, z]) => [x, z, 1.6 + f() * .9, 2.2 + f() * 1.4, H(x, z)]), ...rowTrees(f, -X + 3, 25.4, X - 3, 25.4, 12, 1.5, 3), ...rowTrees(f, -X + 3, 37, X - 3, 37, 11, 1.5, 3)], 110, -.1); lamps(put, [[-5, 19], [5, 19], [-30, 25], [30, 25]], -.05, 4.4); crowd(put, f, Array.from({ length: 34 }, () => [(f() - .5) * (f() < .6 ? 8 : 90), -.04, 18.6 + f() * 3.4]));
}, { cam: { az: -28, el: 14, z: .46, y: .4 } });

// ───── 초등학교: 뒤로 아파트, 옆으로 이웃 건물 ─────
near('school', { ...CT, ...GR, ...LAMP, ...APT, ...FOLK, lawnN: ['바깥 잔디', 'grass', '#8ca35c'] }, (p, put, o) => {
  const f = rnd(114), X = 104, Z0 = -96, Z1 = 64, L = []; put('ground2', move(slabBox(X * 2, 1.4, Z1 - Z0), 0, -1.66, (Z0 + Z1) / 2)); for (const s of [1, -1]) put('ground2', move(slabBox(X - 44.3, .3, 84), s * (X + 44.3) / 2, -.32, 4)); put('lawnN', move(slabBox(X * 2 - 2, .3, 54), 0, -.33, -67)); roadLine(put, -X, 53, X, 53, 11, .02, f, 9);
  apts(put, [[-72, -60, .05, 46, 13, 45], [-20, -74, 0, 50, 13, 51], [36, -62, -.05, 46, 13, 48], [84, -74, 0, 36, 13, 42]], () => -.1, f); let i = 0; for (const s of [1, -1]) for (const z of [-20, 0, 20, 37]) for (const x of [58, 78, 95]) L.push([s * x, z, 15.4, 14, 8 + f() * 9, TONE[(i++ * 3 + 1) % 7]]); neighbors(lift(put, -.05), L, f);
  plant(o, [...scatter(f, 90, -X + 4, X - 4, Z0 + 3, -41, 6, (x, z) => ![[-72, -60], [-20, -74], [36, -62], [84, -74]].some(q => abs(q[0] - x) < 28 && abs(q[1] - z) < 10)).map(([x, z]) => [x, z, 2 + f(), 3 + f() * 1.4]), ...rowTrees(f, -X + 4, 60.6, X - 4, 60.6, 20, 1.8, 3.4), ...rowTrees(f, -X + 4, 46.4, -48, 46.4, 6, 1.8, 3.4), ...rowTrees(f, 48, 46.4, X - 4, 46.4, 6, 1.8, 3.4)], 100, -.1); lamps(put, [-80, -56, 56, 80].map(x => [x, 46.6]), 0, 5); crowd(put, f, [...Array.from({ length: 60 }, () => [(f() - .5) * 70, .1, f() * 36]), ...Array.from({ length: 30 }, () => [(f() - .5) * 190, .02, 47])]);
}, { cam: { az: -26, el: 15, z: .5, y: -.2 } });
