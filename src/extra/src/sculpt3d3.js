// 말의 친척: 말 조각에서 비율·귀·갈기·무늬만 바꾼 얼룩말과 당나귀
import { rnd, mix, clamp } from './kit3d.js';
import { hypot } from './fast.js';
import { wob } from './geo3d.js';
import { pipe } from './food3d.js';
import { curveOf } from './tool3d.js';
import { addZoo as add, on, pelt, ss, V } from './zoo3d.js';
import { whole } from './zoo3d2.js';
import { WILD_GROUP, FARM_GROUP } from './wild3d.js';
import { equid, toHead, fromHead, pull, strands, cap, join, bell } from './sculpt3d.js';
const { sin, cos, abs, max, min, pow, PI, atan2 } = Math, TAU = PI * 2;
const PAR = (n, m = '갈기 길이') => ({ st: ['제작 단계 (블록·자세·점토·조각·털)', 1, 5, 5, 1], g: ['걸음', 0, 1, .6, .05], n: ['털 가닥 (천)', 40, 240, n, 10], l: ['털 길이', .5, 2, 1, .05], m: [m, .4, 1.6, 1, .05] });
// 짧게 선 갈기: pick(앞뒤 위치)로 색 칸을 정함
const standing = ({ f, p }, pick, h = 2.1, N = 150) => { const r = rnd(5), crest = curveOf([[0, 40.4, 20.3], [0, 39.4, 17.6], [0, 36.2, 14.6], [0, 33.0, 11.6], [0, 30.4, 8.0]]), by = {}; for (let i = 0; i < N; i++) { const t = (i + .5) / N, o = on(f, crest(t), -.25)[0], a = mix(-.35, .95, ss(0, .16, t)), d = V(0, cos(a), -sin(a)), l = h * p.m * (.55 + .45 * sin(PI * clamp(.12 + t * .8))) * (.92 + .16 * r()); for (const x of [-.22, 0, .22]) (by[pick(o)] ??= []).push([[x, o[1], o[2]], [x * 1.05, o[1] + d[1] * l * .4, o[2] + d[2] * l * .4], [x * 1.15 + (r() - .5) * .2, o[1] + d[1] * l * .75, o[2] + d[2] * l * .75], [x * 1.3 + (r() - .5) * .35, o[1] + d[1] * l + .1, o[2] + d[2] * l * 1.05]]); }
  return Object.entries(by).map(([k, G]) => [k, strands(G, { n: G.length * 13, seg: 4, w: .10, spread: .30, wave: .12, ax: 'z', seed: 4, short: .8, out: ([x]) => V(x < 0 ? -1 : 1, .15, 0) })]); };
// 끝에만 술이 달린 꼬리
const tuft = ({ p }, col, end, seed = 9) => { const r = rnd(seed), C = curveOf(pull([[0, 27.0, -14.2], [0, 24.8, -16.9], [0.1, 20.0, -17.9], [.3, 14.8, -17.6]])), L = pelt(whole(join(...Array.from({ length: 9 }, (_, i) => [cap(C(i / 9), C((i + 1) / 9), mix(.62, .34, i / 9), mix(.62, .34, (i + 1) / 9)), .1]).map((q, i) => i ? q : [q[0]])), 9, .22, [0, 20.5, -14.8]), { n: 5000, w: .08, seg: 1, slot: col, blend: .1, len: () => .4 * p.l, flow: () => [0, -1, 0], lift: .08, root: .84, tip: 1.05 });
  const G = Array.from({ length: 26 }, () => { const t = mix(.52, 1, pow(r(), .7)), o = C(t), a = r() * TAU, k = r(), l = mix(7.5, 4.6, t) + 2 * r(), x = sin(a) * k, z = cos(a) * k; return [[o[0] + x * .25, o[1], o[2] + z * .25], [o[0] + x * .7, o[1] - l * .3, o[2] + z * .7], [o[0] + x * .95, o[1] - l * .68, o[2] + z * .9 + .1], [o[0] + x * .5, o[1] - l, o[2] + z * .5 + .3]]; }); L.push([end, strands(G, { n: 1500, seg: 8, w: .11, spread: .55, wave: .35, seed: 6, short: .6, out: ([x, , z]) => V(x, .05, z + 16) })]); return L; };

/* 얼룩말: 몸통은 세로, 엉덩이는 부챗살, 다리는 가로, 얼굴은 가는 줄 */
const stripe = (x, y, z) => { const w = wob(x * .35, y * .35 + z * .25, 3), w2 = wob(x * .9 + 4, y * .9 + z * .6, 3); if (z > 16.5 && y > 26 || z > 21) { const [a, t, n] = toHead(x, y, z); if (t > 9.7) return 1; if (t > -.5) { const u = t < 4.5 ? t * .42 - n * .55 + abs(a) * .55 : abs(a) * 1.25 + n * .34 + t * .10; return sin(u * 5.4 + .5 * w2) + .05; } } if (y < 14.5) { const legs = y < 1.9 ? 1 : sin(y * mix(5.0, 3.6, ss(4, 14, y)) + .7 * w + .35 * abs(x) * (y > 8 ? 1 : 0)) + .02; return legs; }
  const z0 = -1.0, y0 = 13.0; let u; if (z < z0) u = -atan2(z0 - z, max(.2, y - y0)) * 10.5; else u = (z - z0) * 1.0 + max(0, y - 25.5) * 1.15 * ss(5, 13, z) + (25.5 - y) * 1.5 * ss(9.5, 14, z) * ss(27, 24, y); return sin(u * 2.55 + .75 * w + .25 * w2) - .06 - (y < 16.5 && z < 6 && z > -6 ? .9 * ss(17, 14.8, y) : 0); };
const zeb = ([x, y, z], ears) => ears(x, y, z) < .25 && y > 41 ? .4 - abs(y - 42.6) : stripe(x, y, z);
add('zebra', '얼룩말', 'Zebra', '말의 뼈대에서 다리와 귀, 선 갈기, 부위마다 방향이 다른 줄무늬로 조각한 얼룩말.', { a: ['흰 털', 'fur', '#ece5d8'], d: ['검은 줄', 'fur', '#1f1b19'], eye: ['눈', 'eye', '#ffffff'], dark: ['콧속과 입선', 'satin', '#151210'], hoof: ['발굽', 'horn', '#3b342e'], clay: ['점토', 'matte', '#b9a48f'] }, PAR(150), equid({ K: 4.3, hs: 1.06, lk: .90, ear: [1.18, 1.28], blend: .07, split: zeb, slot: ({ ears }) => q => zeb(q, ears) > 0 ? 'd' : 'a',
  hair: o => { o.L.push(...standing(o, ([, y, z]) => stripe(.3, y - .3, z) > 0 ? 'd' : 'a', 2.5, 170), ...tuft(o, ([x, y]) => sin(y * 5) > .1 ? 'd' : 'a', 'd')); } }), { az: 60, el: 5 }, WILD_GROUP);

/* 당나귀: 큰 머리와 긴 귀, 등줄과 어깨 십자, 흰 주둥이 */
add('donkey', '당나귀', 'Donkey', '큰 머리와 긴 귀, 어깨 십자 무늬를 말의 뼈대에서 다시 조각한 회색 당나귀.', { a: ['회색 털', 'fur', '#8b8278'], b: ['밝은 털', 'fur', '#e4dbcb'], d: ['갈기와 등줄', 'fur', '#3a3029'], eye: ['눈', 'eye', '#ffffff'], dark: ['콧속과 입선', 'satin', '#1d1714'], hoof: ['발굽', 'horn', '#3f372f'], clay: ['점토', 'matte', '#b9a48f'] }, { ...PAR(110), l: ['털 길이', .5, 2.4, 1.5, .05] }, equid({ K: 3.7, hs: 1.13, lk: .84, ear: [2.15, 1.35], blend: .22, slot: ({ ears }) => ([x, y, z]) => { const w = wob(x * .8, y * .8 + z * .5, 3); if (ears(x, y, z) < .3 && y > 40.4) return y > 43.4 + .4 * w ? 'd' : 'a'; if (z > 18 && y > 25) { const [a, t, n] = toHead(x, y, z); if (t > 8.3 + .3 * w || hypot(abs(a) - 1.9, t - 3.75, n + 1.05) < 1.35 + .1 * w || (n < -5.0 + .3 * w && t > 2.5)) return 'b'; return 'a'; } if (y < 17.0 + .5 * w && y > 13 && abs(x) < 3.4 && z < 8.5) return 'b'; if (y < 14.5 && y > 2.6 && z * 0 + x * 0 === 0 && abs(x) < 2.75 + .15 * w) return 'b'; if (abs(x) < .42 + .08 * w && y > 24 && z < 9) return 'd'; if (abs(z - 7.4 - (y - 25) * .06) < .38 + .07 * w && y > 21.5) return 'd'; return 'a'; },
  hair: o => { o.L.push(...standing(o, () => 'd', 1.9, 150), ...tuft(o, () => 'a', 'd', 12)); } }), { az: 58, el: 6 }, FARM_GROUP);
