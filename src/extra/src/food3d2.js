// 음식 모델 두 번째 묶음: 빵과 부엌 재료. 표면은 life.js 재질이 그림
import * as THREE from 'three';
import { soft, lathe, rbox, sheet, boxUV } from './geo3d.js';
import { rnd, mix, clamp, ease, many, tint, warp } from './kit3d.js';
import { FOOD, FOOD_GROUP, ground, pipe, solid, aim, set, spots, egg, smin } from './food3d.js';
import { hypot } from './fast.js';
const { sin, cos, PI, max, min, abs, floor, sqrt, atan2, exp, pow } = Math, TAU = PI * 2;
const add = (id, ko, en, desc, slots, params, build, cam) => FOOD.push({ id: 'food_' + id, ko, en, group: FOOD_GROUP, desc, slots, params, build: p => ground(build(p)), cam: { az: -24, el: 22, ...cam } });
const blobby = (x, y, z, s) => sin(x * 1.7 + s) * sin(y * 1.3 + s * 2.1) * sin(z * 1.9 - s) + .5 * sin(x * 3.1 - s * 1.7 + y) * sin(z * 2.7 + s);

add('baguette', '바게트', 'Baguette', '칼집이 벌어진 바삭한 바게트. 칼집 수와 길이를 바꿀 수 있어요.', { a: ['껍질', 'baked', '#a9672d'], b: ['벌어진 속', 'baked', '#e3b777'] }, { l: ['길이', 18, 44, 25, 1], n: ['칼집', 2, 7, 4, 1] }, p => {
  const L = p.l, n = p.n, R = 3.3, mark = (s, th) => { let best = 9, side = 0; for (let i = 0; i < n; i++) { const a = (s - (i + .5) / n * .86 - .07) * L, b = th * R, c = cos(.42), d = sin(.42), x = (a * c + b * d) / (L / n * .66), y = (-a * d + b * c) / 1.25, e = hypot(x, y); if (e < best) { best = e; side = y; } } return [best, side]; };
  const wrapA = t => atan2(sin(t), cos(t)), g = pipe(t => [(t - .5) * L, 0, .5 * sin(t * PI)], (v, t) => { const th = wrapA(t), r = R * pow(max(.0001, sin(PI * clamp(v))), .33), [e, y] = mark(v, th), open = ease(clamp((1 - e) / .55)), ear = exp(-pow((e - 1.02) / .16, 2)) * clamp(.5 + y * .9); return [(r + (-.42 * open + .34 * ear) * min(1, r / 2)) * (cos(th) < 0 ? .72 : .92), (r - .42 * open) * 1.04]; }, { n: 420, seg: 150 });
  const inn = pipe(t => [(t - .5) * L, 0, .5 * sin(t * PI)], (v, t) => { const th = wrapA(t), r = R * pow(max(.0001, sin(PI * clamp(v))), .33), [e, y] = mark(v, th), k = ease(clamp((1.0 - e) / .5)), q = r - .55 + k * (.62 + .10 * sin(v * L * 5 + th * 9) * sin(v * L * 2.3)); return [q * (cos(th) < 0 ? .7 : .92), q * 1.04]; }, { n: 420, seg: 150 });
  return [['a', g], ['b', inn]];
}, { az: -30, el: 34 });

add('bagel', '베이글', 'Bagel', '참깨를 뿌려 구운 쫄깃한 베이글.', { a: ['빵', 'baked', '#bd7d3c'], b: ['참깨', 'satin', '#f0dfb8'] }, { n: ['참깨 수', 0, 400, 210, 10], k: ['개수', 1, 2, 2, 1] }, p => {
  const R = 3.05, r = 2.05, at = (a, b) => { const w = 1 + .025 * sin(a * 3 + 1) + .02 * sin(a * 5), q = r * w; return [(R + q * cos(b)) * cos(a), q * .82 * sin(b), (R + q * cos(b)) * sin(a)]; }, body = sheet(150, 80, (u, v) => at(u * TAU, -v * TAU), { closeU: true, closeV: true }), f = rnd(5), L = [];
  for (let i = 0; i < p.n; i++) { const a = f() * TAU, b = .22 + f() * 2.5, q = at(a, b), nr = [cos(b) * cos(a), sin(b) / .82, cos(b) * sin(a)]; L.push([q, aim(nr, f() * TAU), .85 + f() * .4]); }
  const one = [['a', body], ...(p.n ? [['b', many(egg(.15, .05, .085, 10), L)]] : [])]; body.computeVertexNormals(); return p.k < 2 ? one : [...one, ...set(one, [5.9, 2.35, -2.2], [-.25, .5, .95])];
}, { az: -18, el: 30 });

add('pretzel', '프레첼', 'Pretzel', '굵은 소금을 뿌린 짙은 갈색 프레첼.', { a: ['빵', 'baked', '#8a4a1f'], b: ['소금', 'gloss', '#f8f4ea'] }, { n: ['소금 수', 0, 120, 56, 2], t: ['굵기', .7, 1.3, 1, .05] }, p => {
  const H = [[-2.1, -2.75, 1.25], [-1.15, -1.0, .75], [0, .3, .55], [.52, .95, 0], [0, 1.6, -.55], [-1.3, 2.65, 0], [-3.1, 3.0, 0], [-4.5, 1.5, 0], [-4.2, -1.1, 0], [-2.6, -3.0, 0]], all = [...H, [0, -3.7, 0], ...H.slice().reverse().map(([x, y, z], i) => [-x, y, i === 7 ? -z : i === 5 ? -z : z])], c = new THREE.CatmullRomCurve3(all.map(([x, y, z]) => new THREE.Vector3(x, z, -y)), false, 'centripetal'), P = t => c.getPointAt(clamp(t)).toArray(), rad = t => p.t * (.56 + .50 * pow(sin(PI * t), 2.4)) * pow(clamp(min(t, 1 - t) / .018 + .06), .5), f = rnd(9), L = [];
  const g = pipe(P, t => [rad(t) * .94, rad(t)], { n: 460, seg: 44 });
  for (let i = 0; i < p.n; i++) { const t = .06 + f() * .88, q = P(t), a = (f() - .5) * 1.5, e = P(min(1, t + .004)), dx = e[0] - q[0], dz = e[2] - q[2], l = hypot(dx, dz) || 1, s = [dz / l, 0, -dx / l], r = rad(t); L.push([[q[0] + s[0] * sin(a) * r, q[1] + cos(a) * r * .94, q[2] + s[2] * sin(a) * r], [f() * 3, f() * 3, f() * 3], .7 + f() * .7]); }
  return [['a', g], ...(p.n ? [['b', many(rbox(.24, .2, .2, .05), L)]] : [])];
}, { az: -8, el: 52 });

add('cinnamon', '시나몬 롤', 'Cinnamon roll', '돌돌 말린 결 사이로 계피가 보이는 시나몬 롤.', { a: ['빵', 'baked', '#c98f4e'], b: ['계피', 'dough', '#5d2f17'], c: ['설탕 시럽', 'wax', '#efe3cc'] }, { n: ['감긴 수', 2, 5, 3.4, .1], g: ['시럽', 0, 1, 1, 1] }, p => {
  const N = p.n * TAU, w = 1.42, R0 = .25, rad = a => R0 + w * a / TAU, P = t => { const a = N * pow(t, .62), r = rad(a); return [cos(a) * r, 2.1 + .32 * exp(-r * .5), sin(a) * r]; };
  const g = pipe(P, (v, t) => { const k = pow(clamp(min(v / .02, (1 - v) / .03) + .05), .5), c = cos(t), s = sin(t), q = pow(pow(abs(c), 3.4) + pow(abs(s), 3.4), -1 / 3.4); return [2.1 * q * mix(.75, 1, k), .70 * q * k]; }, { n: 520, seg: 40 }), R = rad(N) - 1.3, base = lathe(soft([[0, .3], [R, .3, .2], [R, 3.62, .2], [0, 3.7]]), { seg: 90 });
  const f = rnd(4), out = [['a', g], ['b', base]];
  if (p.g) for (let k = 0; k < 6; k++) { const z = (k - 2.5) * 1.5 + (f() - .5) * .4, X = sqrt(max(0, (R + 1.15) ** 2 - z * z)), s = f() * 9, w = f() * .1; out.push(['c', pipe(t => { const x = (t * 2 - 1) * X; return [x, 4.06 + .34 * exp(-hypot(x, z) * .5) + .07 * sin(x * 4.4 + s) - .35 * pow(abs(t * 2 - 1), 8), z + .42 * sin(x * .8 + s) + .12 * sin(x * 2.3 + s * 2)]; }, t => { const r = (.21 + w + .07 * sin(t * 13 + s) + .05 * sin(t * 31 + s * 3)) * pow(clamp(min(t, 1 - t) / .04 + .1), .5); return [r * .8, r * 1.15]; }, { n: 130, seg: 20 })]); }
  return out;
}, { az: -20, el: 40 });

add('mushroom', '양송이버섯', 'Button mushrooms', '갓과 주름, 줄기까지 있는 양송이.', { cap: ['갓', 'shroom', '#ece0cb'], gill: ['주름', 'dough', '#7d5640'], stem: ['줄기', 'shroom', '#efe6d4'] }, { n: ['개수', 1, 4, 3, 1] }, p => {
  const one = s => { const cap = warp(lathe(soft([[.4, .55], [1.95, .35, .12], [2.35, -.02, .3], [2.95, .35, .5], [2.95, 1.5, 1.1], [1.5, 2.75, .8], [0, 2.9]], 12), { seg: 110 }), (x, y, z) => { const a = atan2(z, x), k = 1 + .035 * sin(a * 2 + s) + .02 * sin(a * 3 + s * 2); return [x * k, y * (1 + .04 * sin(a + s)), z * k]; }), gill = sheet(280, 6, (u, v) => { const a = u * TAU, r = mix(.6, 2.3, v); return [cos(a) * r, .30 + .13 * (floor(u * 280) % 2) + .1 * v, sin(a) * r]; }, { closeU: true }), stem = warp(lathe(soft([[0, -2.0], [1.02, -1.96, .3], [1.05, -1.1, .4], [.86, .1, .3], [.95, .7]], 10), { seg: 60 }), (x, y, z) => [x + .10 * sin(y * 1.3 + s), y, z + .08 * cos(y * 1.1 + s)]); return [['cap', cap], ['gill', gill], ['stem', stem]]; };
  const A = [[[0, 2.0, 0], [0, 0, 0], 1], [[6.0, 2.25, 1.0], [0, .5, 1.95], .92], [[-4.6, 1.75, 2.7], [0, 0, .06], .86], [[1.4, 1.7, 5.2], [1.75, .4, 0], .8]].slice(0, p.n); return A.flatMap(([q, r, s], i) => set(one(i * 2 + 1), q, r, s));
}, { az: -16, el: 20 });

add('eggs', '달걀판', 'Egg carton', '재생 종이 판에 담긴 달걀 여섯 알.', { tray: ['종이판', 'kraft', '#a99a86'], a: ['달걀', 'eggshell', '#c98f66'], b: ['흰 달걀', 'eggshell', '#efe4d2'] }, { n: ['달걀 수', 0, 6, 6, 1], w: ['흰 달걀 수', 0, 6, 2, 1] }, p => {
  const S = 5.0, X = S * 1.5 + .35, Z = S + .35, Y = (x, z) => { const cx = (x / S - floor(x / S) - .5) * S, zz = z / S, cz = (zz - floor(zz) - .5) * S, d = hypot(cx, cz), cup = 3.0 * ease(clamp((d - 1.15) / 1.75)), ed = min(X - abs(x), Z - abs(z)); return min(cup, 3.0) * .92 + .5 * exp(-pow((d - 3.4) / .5, 2)) + (ed < .35 ? -(.35 - ed) * .5 : 0); }, off = (x, z) => Y(x + S / 2, z);
  const top = sheet(230, 160, (u, v) => { const x = mix(-X, X, u), z = mix(-Z, Z, v); return [x, off(x, z) + .28, z]; }, { flip: true, su: 2, sv: 1.4 }), bot = sheet(120, 84, (u, v) => { const x = mix(-X, X, u), z = mix(-Z, Z, v); return [x, off(x, z), z]; }, { su: 2, sv: 1.4 }), rim = [[0, 1], [0, -1], [1, 0], [-1, 0]].map(([a, b]) => ['tray', sheet(120, 2, (u, v) => { const t = u * 2 - 1, x = a ? a * X : t * X, z = b ? b * Z : t * Z; return [x, off(x, z) + .28 * v, z]; }, { su: 2, sv: .1, flip: a + b > 0 ? a > 0 : b < 0 })]);
  const E = lathe(Array.from({ length: 70 }, (_, i) => { const a = i / 69 * PI, y = -cos(a); return [2.12 * sin(a) * (1 - .14 * y), 2.78 * y]; }), { seg: 90 }), f = rnd(3), out = [['tray', top], ['tray', bot], ...rim]; let k = 0;
  for (const z of [1, -1]) for (const x of [-1, 0, 1]) { if (k < p.n) out.push(...set([[k * 5 % 6 < p.w ? 'b' : 'a', E]], [x * S, 3.35, z * S / 2], [(f() - .5) * .16, f() * 6, (f() - .5) * .16])); k++; }
  return out;
}, { az: -28, el: 32 });

add('potato', '감자', 'Potatoes', '흙이 조금 묻은 울퉁불퉁한 감자.', { a: ['껍질', 'tuber', '#c29a63'] }, { n: ['개수', 1, 4, 3, 1] }, p => {
  const one = (s, a, b, c) => solid((x, y, z) => (hypot(x / a, y / b, z / c) - 1) * min(a, b, c) - .28 * blobby(x * .55, y * .55, z * .55, s), max(a, b, c) * 1.25, .16);
  return [[[3.9, 2.5, 2.9, 1], [0, 2.3, 0], [0, .3, .06]], [[3.1, 2.2, 2.5, 4], [6.3, 2.05, 1.3], [0, -.7, -.05]], [[2.6, 1.9, 2.2, 7], [1.9, 1.8, 4.9], [0, .9, .1]], [[3.2, 2.3, 2.5, 9], [3.2, 5.6, .6], [.1, .4, .2]]].slice(0, p.n).flatMap(([[a, b, c, s], q, r]) => set([['a', one(s, a, b, c)]], q, r));
}, { az: -20, el: 22 });

add('garlic', '마늘', 'Garlic', '얇은 껍질에 싸인 통마늘과 마늘쪽.', { a: ['껍질', 'garlic', '#efe7da'], b: ['마늘쪽', 'flesh', '#f0e3bf'], root: ['뿌리', 'dough', '#9c7b55'] }, { n: ['쪽 수', 0, 4, 3, 1] }, p => {
  const m = 9, bulb = warp(lathe(soft([[0, .25], [1.1, .0, .4], [3.1, 1.2, 1.4], [3.25, 2.6, 1.5], [1.7, 4.5, 1.6], [.62, 5.7, .8], [.5, 7.6, .2], [.36, 7.9], [0, 7.7]], 14), { seg: 220 }), (x, y, z) => { const a = atan2(z, x), w = ease(clamp(y / 1.6)) * ease(clamp((6 - y) / 3)), k = 1 + w * (.12 * pow(abs(cos(a * m / 2 + .25 * sin(a))), .55) - .07) + .012 * sin(a * 31), t = y > 5 ? (y - 5) * .13 : 0; return [x * k + t * t * 2, y, z * k + t * .4]; });
  const clove = solid((x, y, z) => { const t = clamp((y + 1.9) / 3.8), r = 1.12 * pow(sin(PI * pow(t, .72)), .8) + .02, c = .5 * sin(t * PI) - .2; return max(hypot((x - c) * 1.0, z * 1.05) - r, -(x - c) - r * .62, abs(y) - 1.95); }, 2.6, .09), f = rnd(8), rt = lathe(soft([[0, -.05], [.9, -.05, .1], [1.0, .2, .1], [0, .35]]), { seg: 40 });
  return [['a', bulb], ['root', rt], ...[[[5.4, 1.0, 1.8], [0, .6, 1.45]], [[4.0, 1.0, 4.6], [0, -.7, 1.5]], [[-4.9, 1.0, 3.2], [0, 2.4, 1.45]], [[7.4, 1.0, 4.4], [0, 1.9, 1.5]]].slice(0, p.n).flatMap(([q, r]) => set([['b', clove]], q, r))];
}, { az: -14, el: 20 });
