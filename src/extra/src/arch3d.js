// 건축물용 부품: 아치 벽, 기둥, 난간, 철골 격자, 타원 배치. 단위는 m, 바닥은 y=0, 정면은 +z
import * as THREE from 'three';
import { soft, lathe, rbox, sheet, extrude, boxUV } from './geo3d.js';
import { many, rods, beams, slabBox, rod, move, mix } from './kit3d.js';
import { hypot } from './fast.js';
const { sin, cos, PI, max, min, abs, pow, round, floor, sqrt } = Math, TAU = PI * 2;
export const B1 = slabBox(1, 1, 1);
export const V2 = L => new THREE.Shape(L.map(v => new THREE.Vector2(v[0], v[1])));
// m로 만든 모형을 목록 단위(1칸 = unit m)로 줄이고 무늬 크기를 맞춤
export const fit = (o, unit, uv = 1) => { for (const g of new Set(o.map(q => q[1]))) { if (unit !== 1) g.scale(1 / unit, 1 / unit, 1 / unit); if (uv !== 1) { const u = g.attributes.uv?.array; if (u) for (let i = 0; i < u.length; i++) u[i] *= uv; } } return o; };
const flat = g => { const q = g.index ? g.toNonIndexed() : g; q.computeVertexNormals(); return boxUV(q); };
export { flat };
// 아치 윤곽선: point 0 반원, 1 뾰족, 2 양파꼴(무굴)
export const archLine = (w, h, point = 0, n = 14) => { const r = w / 2, P = [[-r, 0]]; if (point === 2) { const s = h - r * 1.25; P.push([-r, s]); for (let i = 1; i <= n; i++) { const t = i / n; P.push([-r * (1 - t ** 1.9) ** .72, s + r * 1.25 * (1 - (1 - t) ** 1.25)]); } for (let i = n - 1; i >= 0; i--) { const t = i / n; P.push([r * (1 - t ** 1.9) ** .72, s + r * 1.25 * (1 - (1 - t) ** 1.25)]); } } else if (point) { const s = h - r * 1.6; for (let i = 0; i <= n; i++) { const t = i / n; P.push([-r * (1 - t * t), s + r * 1.6 * (1 - (1 - t) ** 2) ** .9]); } for (let i = n - 1; i >= 0; i--) { const t = i / n; P.push([r * (1 - t * t), s + r * 1.6 * (1 - (1 - t) ** 2) ** .9]); } } else { const s = h - r; for (let i = 0; i <= n * 2; i++) { const a = PI - i / n / 2 * PI; P.push([cos(a) * r, s + sin(a) * r]); } } P.push([r, 0]); return P.filter((p, i) => !i || hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) > 1e-4); };
// 아래가 트인 아치가 뚫린 벽 한 칸. sill이 있으면 창처럼 떠 있는 구멍
export const archWall = (w, h, aw, ah, d, { point = 0, sill = 0, n = 12, bevel = 0 } = {}) => { const A = archLine(aw, ah, point, n); let s; if (sill) { s = V2([[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]]); s.holes.push(new THREE.Path(A.map(p => new THREE.Vector2(p[0], p[1] + sill)))); } else s = V2([[-w / 2, 0], ...A, [w / 2, 0], [w / 2, h], [-w / 2, h]]); return extrude(s, d, bevel, { seg: 1 }); };
// 아치 테두리 띠와 아치 모양 판
export const archBand = (w, h, t, d, point = 0, n = 14) => { const a = archLine(w, h, point, n), b = archLine(w + t * 2, h + t * (point ? 1.35 : 1), point, n); return extrude(V2([...a, ...b.reverse()]), d, 0, { seg: 1 }); };
export const archFill = (w, h, d = .1, point = 0, n = 14) => extrude(V2(archLine(w, h, point, n)), d, 0, { seg: 1 });
// 홈 파인 기둥 몸 (배흘림 있음)
export const shaft = (r0, r1, h, { flutes = 20, deep = .06, belly = .012, seg = 6 } = {}) => sheet(flutes * seg, 10, (u, v) => { const a = u * TAU, f = flutes ? deep * abs(sin(a * flutes / 2)) : 0, r = (mix(r0, r1, v) + r0 * belly * sin(v * PI)) * (1 - deep * .6 + f); return [sin(a) * r, v * h, cos(a) * r]; }, { closeU: true, su: 4, sv: h / 3 });
export const doric = (r, h) => { const c = h * .06; return [move(shaft(r, r * .78, h - c), 0, 0, 0), move(lathe(soft([[0, 0], [r * .8, 0], [r * 1.16, c * .55, .3], [r * 1.2, c * .62], [0, c * .62]], 4), { seg: 32 }), 0, h - c, 0), move(slabBox(r * 2.5, c * .4, r * 2.5), 0, h - c * .4, 0)]; };
export const ionic = (r, h, flutes = 16) => { const c = h * .1, b = h * .05; return [lathe(soft([[0, 0], [r * 1.36, 0], [r * 1.36, b * .4, .1], [r * 1.12, b * .55], [r * 1.24, b * .8, .1], [r, b], [0, b]], 4), { seg: 28 }), move(shaft(r, r * .85, h - c - b, { flutes, seg: 5 }), 0, b, 0), move(lathe(soft([[0, 0], [r * .86, 0], [r * .92, c * .3], [r * 1.02, c * .55], [r * 1.36, c * .86, .1], [0, c * .86]], 4), { seg: 28 }), 0, h - c, 0), move(slabBox(r * 2.8, c * .16, r * 2.8), 0, h - c * .16, 0)]; };
// 타원 위에 같은 간격으로: [x, z, 바깥 방향 각도]
export const oval = (a, b, n, from = 0) => { const N = 1440, S = [0]; let p = [0, b]; for (let i = 1; i <= N; i++) { const t = i / N * TAU, q = [sin(t) * a, cos(t) * b]; S.push(S[i - 1] + hypot(q[0] - p[0], q[1] - p[1])); p = q; } const out = []; let j = 0; for (let i = 0; i < n; i++) { const s = ((i + from) / n % 1) * S[N]; j = 0; let lo = 0, hi = N; while (hi - lo > 1) { const m = (lo + hi) >> 1; S[m] <= s ? lo = m : hi = m; } const t = (lo + (s - S[lo]) / (S[hi] - S[lo])) / N * TAU; out.push([sin(t) * a, cos(t) * b, Math.atan2(sin(t) / a, cos(t) / b)]); } out.len = S[N]; return out; };
// 철골 격자: 두 모서리 곡선 P(h), Q(h) 사이를 층마다 X로 엮음
export const truss = (P, Q, hs, w, { post = w * 1.7, sub = 0, rail = 1, skipP = 0, skipQ = 0 } = {}) => { const L = []; for (let i = 0; i < hs.length - 1; i++) { const a = P(hs[i]), b = P(hs[i + 1]), c = Q(hs[i]), d = Q(hs[i + 1]); if (!skipP) L.push([a, b, post]); if (!skipQ) L.push([c, d, post]); L.push([a, d, w], [c, b, w]); if (rail) L.push([b, d, w * 1.15]); if (sub) { const m = (p, q, t = .5) => p.map((v, k) => mix(v, q[k], t)), ab = m(a, b), cd = m(c, d), ac = m(a, c), bd = m(b, d); L.push([ab, bd, w * .55], [bd, cd, w * .55], [cd, ac, w * .55], [ac, ab, w * .55]); if (sub > 1) { const o = m(ab, cd); for (const [x, y] of [[a, ab], [ab, b], [c, cd], [cd, d]]) L.push([m(x, y), m(o, x === a || x === c ? ac : bd, .5), w * .4]); L.push([ab, cd, w * .55]); } } } return L; };
// 난간: 네모 둘레
export const railing = (w, d, y, h, gap, r = .06, slot = 'rail') => { const L = [], T = []; for (const [n, len, f] of [[round(w / gap), w, (t, s) => [t, y, s * d / 2]], [round(d / gap), d, (t, s) => [s * w / 2, y, t]]]) for (const s of [1, -1]) for (let i = 0; i <= n; i++) L.push([f((i / n - .5) * len, s), null, [r, h, r]]); for (const s of [1, -1]) for (const k of [1, .1]) T.push([[0, y + h * k, s * d / 2], null, [w + r * 2, r * 1.6, r * 1.8]], [[s * w / 2, y + h * k, 0], null, [r * 1.8, r * 1.6, d + r * 2]]); return [[slot, many(B1, [...L, ...T])]]; };
// 앞뒤좌우 네 면에 같은 것을 붙임. list의 자리는 +z 면 기준 [x, y, 튀어나온 깊이]
export const four = (g, list, w, d = w) => { const L = []; for (let q = 0; q < 4; q++) { const a = q * PI / 2, D = q % 2 ? w / 2 : d / 2, c = cos(a), s = sin(a); for (const [x, y, z = 0, sc, col] of list) L.push([[x * c + (D + z) * s, y, -x * s + (D + z) * c], [0, a, 0], sc, col]); } return many(g, L); };
export const ring = (r0, r1, y, h, seg = 72) => lathe([[r1, y], [r1, y + h], [r0, y + h], [r0, y], [r1, y]].map(p => p), { seg });
