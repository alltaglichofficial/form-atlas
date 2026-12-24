// 자연물 모델: 숲과 바닷가에서 주운 것들. 단위 cm, 바닥 y=0
import * as THREE from 'three';
import { soft, lathe, sheet, boxUV } from './geo3d.js';
import { rnd, mix, clamp, ease, many, tint, warp } from './kit3d.js';
import { ground, pipe, solid, set, aim, egg, smin } from './food3d.js';
import { hypot } from './fast.js';
const { sin, cos, PI, max, min, abs, floor, sqrt, atan2, exp, pow, asin } = Math, TAU = PI * 2;
export const FINDS = [], FINDS_GROUP = '자연물';
const add = (id, ko, en, desc, slots, params, build, cam) => FINDS.push({ id: 'find_' + id, ko, en, group: FINDS_GROUP, desc, slots, params, build: p => ground(build(p)), cam: { az: -22, el: 22, ...cam } });
const wav = (x, s = 0) => .5 * sin(x + s) + .3 * sin(x * 2.17 + s * 1.7) + .2 * sin(x * 4.3 + s * 3.1);

add('pinecone', '솔방울', 'Pine cone', '비늘이 벌어진 솔방울. 벌어진 정도를 바꿀 수 있어요.', { a: ['비늘', 'scale', '#80624a'], c: ['심', 'scale', '#4a2f1d'] }, { n: ['비늘 수', 50, 130, 82, 4], o: ['벌어짐', .3, 1.3, 1, .05] }, p => {
  const H = 6.8, f = rnd(12), A = [], mx = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
  // 비늘 하나: +y로 뻗고 끝이 두툼하며 가운데 돌기가 있음
  const S = tint(sheet(30, 30, (u, q) => { const v = q, a = u * TAU, c = cos(a), k = sin(a), end = sqrt(max(0, 1 - pow(max(0, (v - .74) / .26), 2.2))), W = mix(.15, .47, ease(clamp(v * 1.15))) * end, T = mix(.05, .135, pow(v, 2.4)) * end, um = .075 * exp(-(pow((v - .87) / .055, 2) + pow(c * W / .12, 2))), x = c * W, rib = .012 * sin(c * 9) * v; return [x, v - .10 * pow(abs(c), 3) * v * end, k * T + (k > 0 ? 1 : -1) * rib * abs(k) - um * (k < 0 ? 1 : 0) + .16 * v * v - .22 * x * x * v]; }, { closeU: true, flip: true }), (x, y, z) => { const t = clamp(y), g = .5 + .5 * sin(x * 60 + 3 * wav(y * 6, 2)), tip = ease((t - .70) / .12), um = exp(-(pow((y - .86) / .06, 2) + pow(x / .11, 2))); return mx(mx([.50 + .10 * g, .42 + .09 * g, .36 + .08 * g], [1.28 + .16 * g, 1.36 + .16 * g, 1.42 + .18 * g], tip), [.72, .62, .55], um * .75).map(c => c * mix(1, .86, exp(-pow((t - .70) / .02, 2)))); });
  for (let i = 0; i < p.n; i++) { const t = (i + .5) / p.n, a = i * 2.399963, w = pow(sin(PI * mix(.17, .95, pow(t, .86))), .75), y = mix(.95, H, pow(t, .95)), tilt = mix(1.95, .22, pow(t, 1.15)) * mix(.5, 1, min(1, p.o)) + max(0, p.o - 1) * .5 * (1 - t), s = w * 2.15 + .22, g = .84 + f() * .32; A.push([[sin(a) * .34 * w, y, cos(a) * .34 * w], [tilt + (f() - .5) * .16, a, (f() - .5) * .22], [s * (.92 + f() * .14), s * (.94 + f() * .14), s], new THREE.Color(g, g * (.97 + f() * .05), g * .97)]); }
  return [['c', lathe(soft([[0, .4], [.5, .5, .3], [.62, 3, 1], [.28, H + .1, .3], [0, H + .5]]), { seg: 30 })], ['c', pipe(t => [.25 * t * t, .5 - 1.0 * t, .1 * t], t => .26 - .05 * t, { n: 10, seg: 14, up: [0, 0, 1] })], ['a', many(S, A)]];
}, { el: 16 });

add('acorn', '도토리', 'Acorns', '비늘무늬 깍정이를 쓴 도토리.', { nut: ['열매', 'pit', '#a5682f'], cap: ['깍정이', 'scale', '#8c6a45'], tip: ['끝', 'scale', '#5a3a22'] }, { n: ['개수', 1, 4, 3, 1] }, p => {
  const nut = lathe(soft([[0, -3.5], [.16, -3.3, .1], [.95, -2.95, .7], [1.62, -1.2, 1.4], [1.6, .4, .6], [0, .8]], 14), { seg: 80 }), dome = lathe(soft([[0, .05], [1.55, -.35, .1], [1.86, -.32, .12], [1.86, .3, .6], [1.1, 1.35, .8], [.25, 1.55, .1], [.2, 2.3, .06], [0, 2.32]], 10), { seg: 80 }), L = [], N = 210;
  for (let i = 0; i < N; i++) { const t = (i + .5) / N, a = i * 2.399963, e = mix(-.12, 1.30, pow(t, .85)), r = 1.88 * cos(e), y = -.1 + 1.56 * sin(max(0, e)) + min(0, e) * 1.4, s = mix(1, .55, t); L.push([[sin(a) * r, y, cos(a) * r], [mix(.10, -1.1, t) , a, 0], [s, s, s]]); }
  const one = [['nut', nut], ['cap', dome], ['cap', many(egg(.17, .22, .07, 10), L)], ['tip', set([['q', egg(.11, .2, .11, 12)]], [0, -3.55, 0])[0][1]]];
  return [[[0, 0, 0], [1.72, .4, 0], 1], [[4.4, -.1, 1.4], [1.70, -1.9, .1], .93], [[1.3, -.25, 4.4], [1.75, 2.4, 0], .86], [[-3.6, -.15, 2.8], [1.7, 4.4, 0], .9]].slice(0, p.n).flatMap(([q, r, s]) => { const g = set(one, [0, 0, 0], r, s); let lo = 1e9; for (const [, h] of g) { h.computeBoundingBox(); lo = min(lo, h.boundingBox.min.y); } return set(g, [q[0], -lo, q[2]]); });
}, { el: 26 });

add('walnut', '호두', 'Walnuts', '주름진 껍데기의 호두와 반으로 쪼갠 호두.', { a: ['껍데기', 'walnut', '#c2935c'], b: ['알맹이', 'walnut', '#d9b27a'], c: ['안쪽', 'pit', '#a5723f'] }, { n: ['통호두', 0, 3, 2, 1], h: ['쪼갠 호두', 0, 1, 1, 1] }, p => {
  const E = (x, y, z) => { const k = hypot(x / 1.95, y / 1.8, z / 2.15); return (k - 1) * 1.8 - .16 * exp(-pow(x / .17, 2)) - .10 * exp(-pow((z - 2.1) / .4, 2) * 1 - (x * x + y * y) * 3) + .045 * sin(z * 3 + sin(y * 3) * 1.4) * sin(y * 2.7 + x * 2); }, whole = solid(E, 2.75, .075), out = [];
  [[[0, 1.8, 0], [.15, .5, .12]], [[4.4, 1.8, -.9], [-.3, 1.7, -.2]], [[-3.9, 1.8, 1.4], [.2, -.7, .3]]].slice(0, p.n).forEach(([q, r]) => out.push(...set([['a', whole]], q, r)));
  if (p.h) { const shell = solid((x, y, z) => max(E(x, y, z), x, -(hypot(x / 1.72, y / 1.57, z / 1.92) - 1) * 1.6), 2.75, .075), lobes = solid((x, y, z) => { const a = hypot((x + .38) / 1.12, (abs(y) - .74) / .70, z / 1.62), k = (a - 1) * .72 + .11 * sin(z * 5 + 2.4 * sin(y * 4)) * sin(y * 5.2 + z * 1.4) + .05 * sin(z * 11 + y * 7); return max(k, x - .34); }, 2.4, .06), wall = solid((x, y, z) => max(hypot(x / 1.6, y / 1.6, z / 1.95) - 1, abs(y) - .05, x + .1), 2.3, .07); out.push(...set([['a', shell], ['b', lobes], ['c', wall]], [2.2, 1.95, 3.9], [.18, .5, PI / 2 * -1 + PI + .1])); }
  return out;
}, { el: 30 });

add('scallop', '가리비', 'Scallop shell', '골이 부채처럼 퍼진 가리비 껍데기.', { a: ['겉면', 'sea', '#e3a98a'], b: ['안쪽', 'sea', '#f3e6da'] }, { n: ['골 수', 9, 27, 17, 2], k: ['개수', 1, 3, 2, 1] }, p => {
  const N = p.n, A = 1.12, R = a => 6.2 * (1 - .10 * pow(abs(a / A), 3)), F = (u, v, d) => { const a = (u * 2 - 1) * A, r = v * R(a), rib = cos(a / A * PI * N), q = ease(clamp(v * 3)), dome = 2.3 * pow(sin(PI * mix(.10, .93, pow(v, .85))), .9) * cos(a * .92), lip = v > .97 ? (v - .97) * 2 : 0; return [sin(a) * r * 1.02, dome + (.17 * rib + .03 * sin(r * 9)) * q * mix(.35, 1, v) * (d ? .8 : 1) - lip - d, cos(a) * r * (1 + .012 * rib * v)]; };
  const top = sheet(340, 150, (u, v) => F(u, max(.004, v), 0), { flip: true }), bot = sheet(340, 100, (u, v) => F(u, max(.004, v), .10), { flip: false }), ear = s => warp(sheet(24, 14, (u, v) => { const x = s * mix(-.25, 2.3, u), z = mix(-.45, 1.5 - u * .35, v); return [x, .55 + .35 * u - .16 * u * u + .035 * sin(z * 16), z - .1]; }, { flip: s > 0 }), (x, y, z) => [x, y, z]);
  const paint = g => tint(g, (x, y, z) => { const r = hypot(x, z) / 6.2, a = atan2(x, z), b = .5 + .5 * sin(r * 24 + wav(a * 3, 2) * 1.6), c = ease(clamp((b - .45) * 2.4)) * ease(clamp(r * 2)), e = 1 - r; return [mix(1.06, .86, c), mix(1.14, .66, c) * (1 + e * .16), mix(1.2, .62, c) * (1 + e * .25)]; });
  const one = [['a', paint(top)], ['b', bot], ['a', paint(ear(1))], ['a', paint(ear(-1))], ['b', set([['q', ear(1)]], [0, -.05, 0])[0][1]], ['b', set([['q', ear(-1)]], [0, -.05, 0])[0][1]]];
  return [[[0, 0, 0], [0, .35, 0], 1], [[7.0, -.1, 4.4], [0, -1.0, 0], .62], [[-6.0, -.1, 5.6], [0, 1.4, 0], .5]].slice(0, p.k).flatMap(([q, r, s]) => set(one, q, r, s));
}, { az: -10, el: 44 });

add('whelk', '소라', 'Sea snail shell', '나선으로 감아 올라간 소라 껍데기.', { a: ['껍데기', 'sea', '#e2c39c'], b: ['입구 안쪽', 'sea', '#efb79a'] }, { n: ['감긴 수', 4, 8, 6, .5], h: ['뾰족함', 1, 2.4, 1.7, .05] }, p => {
  const N = p.n * TAU, b = .098, K = t => exp(-b * N * (1 - t)), G = (u, t, d) => { const a = N * t, k = K(t), th = u * TAU, r0 = 1.35, w = (1.45 - d) * (1 + .05 * cos(a * 9) * (1 - d) + .012 * sin(th * 22)), hh = (1.72 - d) * (1 + .05 * cos(a * 9)), can = t > .86 ? ease((t - .86) / .14) : 0, x = r0 + cos(th) * w * (1 + .10 * max(0, sin(th))), y = sin(th) * hh - (sin(th) < -.3 ? can * 1.5 * pow(-sin(th) - .3, 1.2) : 0); return [cos(a) * x * k, -p.h * 2.9 * k + y * k, sin(a) * x * k]; };
  const out = sheet(90, 620, (u, v) => G(u, mix(.02, 1, v), 0), { closeU: true, flip: false }), inn = sheet(90, 90, (u, v) => G(u, mix(.86, .9985, v), .14 + .5 * (1 - v)), { closeU: true, flip: true }), lip = sheet(90, 6, (u, v) => { const o = G(u, 1, 0), i = G(u, .9985, .14), q = v * PI, m = sin(q) * .10; return [mix(o[0], i[0], v), mix(o[1], i[1], v), mix(o[2], i[2], v)].map((c, j) => c + (j === 2 ? m : 0)); }, { closeU: true, flip: false });
  tint(out, (x, y, z) => { const a = atan2(z, x), r = hypot(x, z), s = .5 + .5 * sin(a * 9 + wav(y * 2.2, 1) * 1.5), h = .5 + .5 * sin(y * 5 + wav(a * 2) * .8), c = ease(clamp((s * h - .34) * 4)); return [mix(1.04, .70, c), mix(1.02, .46, c), mix(1, .34, c)]; });
  return set([['a', out], ['b', inn], ['b', lip]], [0, 0, 0], [.18, -.25, -1.12]);
}, { az: -18, el: 24 });

add('starfish', '불가사리', 'Starfish', '오돌토돌한 돌기가 난 불가사리.', { a: ['몸', 'dough', '#cf7440'], b: ['돌기', 'sea', '#f0d2a6'] }, { w: ['팔 굵기', .7, 1.3, 1, .05] }, p => {
  const L = 6.4, f = rnd(6), bend = [.16, -.12, .10, -.18, .08], arm = (x, z) => { let d = 9, a = 0, t0 = 0; for (let i = 0; i < 5; i++) { const q = i / 5 * TAU, c = cos(q), s = sin(q), u = x * s + z * c, v0 = x * c - z * s, t = clamp(u / L), v = v0 - bend[i] * L * t * t * .7, w = p.w * mix(1.62, .50, pow(t, .8)); const e = hypot(v, max(0, u - L, -u)) - w; if (e < d) { d = e; a = v; t0 = t; } } return [d, a, t0]; };
  const g = solid((x, y, z) => { let d = 9; for (let i = 0; i < 5; i++) { const q = i / 5 * TAU, c = cos(q), s = sin(q), u = x * s + z * c, t = clamp(u / L), v = x * c - z * s - bend[i] * L * t * t * .7, w = p.w * mix(1.55, .48, pow(t, .8)); d = smin(d, hypot(v, max(0, u - L) + min(0, u), y * 1.35) - w, .55); } return max(d * .8, -y - .32); }, 8.2, .16), B = [], M = [];
  for (let i = 0; i < 5; i++) { const q = i / 5 * TAU, c = cos(q), s = sin(q); for (let j = 0; j < 17; j++) for (const k of [-1, 0, 1]) { const t = (j + .6) / 17 + (k ? .02 : 0), w = p.w * mix(1.55, .48, pow(t, .8)), o = k * w * .62 + (f() - .5) * .12, u = t * L, v = o + bend[i] * L * t * t * .7, y = sqrt(max(0, w * w - o * o)) / 1.35; if (t < .1 && k) continue; const e = (k ? .085 : .125) * mix(1.2, .7, t) * (.8 + f() * .4) * 8; B.push([[u * s + v * c, y - .01, u * c - v * s], [0, f() * 6, 0], [e, e * .9, e]]); } }
  return [['a', g], ['b', many(egg(.125, .12, .125, 12), B)]];
}, { az: 0, el: 52 });

add('cairn', '조약돌 탑', 'Stacked pebbles', '매끈한 조약돌을 차곡차곡 쌓은 탑.', { a: ['돌 1', 'stone', '#7d7a74'], b: ['돌 2', 'stone', '#b9ab97'], c: ['돌 3', 'stone', '#5d6464'], d: ['돌 4', 'stone', '#d8cfc0'] }, { n: ['개수', 2, 7, 5, 1] }, p => {
  const f = rnd(17), out = []; let y = 0; for (let i = 0; i < p.n; i++) { const t = i / 6, a = mix(4.3, 1.2, pow(t, .8)) * (.94 + f() * .12), b = a * mix(.30, .58, t) , c = a * (.76 + f() * .14), s = f() * 9, g = solid((x, yy, z) => (pow(pow(abs(x / a), 2.25) + pow(abs(yy / b), 2.25) + pow(abs(z / c), 2.25), 1 / 2.25) - 1) * b * .9 + .06 * a * sin(x * 1.5 / a * 2 + s) * sin(z * 2.4 / a + s * 2), a * 1.2, a * .045); y += b * .97; out.push(...set([['abcd'[(i * 3 + (i >> 1)) % 4], g]], [(f() - .5) * .5, y, (f() - .5) * .4], [(f() - .5) * .07, f() * 2.4, (f() - .5) * .07])); y += b * .93; } return out;
}, { az: -16, el: 14 });

add('logslice', '나무 단면', 'Wood slice', '나이테와 갈라진 틈이 보이는 통나무 조각. 받침으로 좋아요.', { a: ['단면', 'matte', '#d2a26b'], b: ['나무껍질', 'bark', '#6b4b34'] }, { r: ['반지름', 4, 14, 8, .5], h: ['두께', .6, 5, 1.9, .1], n: ['나이테', 6, 40, 22, 1] }, p => {
  const R = p.r, H = p.h, edge = a => R * (1 + .035 * sin(a * 2 + 1) + .022 * sin(a * 3 + 4) + .012 * sin(a * 7)), cr = 1.1, crack = (a, r) => { const d = abs(atan2(sin(a - cr - .05 * sin(r * 9)), cos(a - cr - .05 * sin(r * 9)))) * r, w = .055 * R * .16 * pow(clamp((r - .12) / .88), 1.2) * 3; return d * R < w * R * .35 ? 1 - d / (w * .35 + 1e-4) : 0; };
  const face = s => { const g = sheet(720, 200, (u, v) => { const a = u * TAU, r = max(.002, v), e = edge(a) * .955, c = crack(a, r); return [cos(a) * r * e, s > 0 ? H - c * H * .45 - .02 * sin(r * p.n * TAU) * .5 : 0, sin(a) * r * e]; }, { closeU: true, flip: s < 0 }); return tint(g, (x, y, z) => { const a = atan2(z, x), r = hypot(x, z) / (edge(a) * .955), q = r * p.n + .35 * sin(a * 3 + r * 5) + .18 * sin(a * 8 + r * 11), k = pow(q - floor(q), 2.6), heart = ease(clamp((.62 - r + .05 * sin(a * 4)) / .16)), ray = .5 + .5 * sin(a * 210 + sin(r * 30)), c = crack(a, r), l = (1.06 - .34 * k * (.6 + .4 * sin(floor(q) * 2.3)) - .05 * ray - .22 * heart) * (1 - .8 * c) * (r > .985 ? .6 : 1); return [l, l * mix(1, .90, heart + k * .3), l * mix(1, .74, heart + k * .4)]; }); };
  const f = rnd(2), bark = sheet(420, 16, (u, v) => { const a = u * TAU, t = v * 2 - 1, k = pow(1 - pow(abs(t), 8), .3), ridge = .5 + .5 * sin(a * 46 + 2.2 * sin(v * 4 + a * 9)) * sin(a * 17 + v * 3), e = edge(a) * (.945 + .055 * k * (.55 + .6 * ridge)); return [cos(a) * e, H * v + (v > .5 ? .02 : -.0) * k, sin(a) * e]; }, { closeU: true, su: 5, sv: .5, flip: true });
  return [['a', face(1)], ['a', face(-1)], ['b', bark]];
}, { az: -20, el: 38 });
