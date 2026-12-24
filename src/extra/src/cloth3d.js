// 옷 만들기: 몸 모양 면을 재단선대로 깨끗이 자르고 안감·가장자리 밴드·박음질을 붙임
import * as THREE from 'three';
import { sheet, TILE } from './geo3d.js';
import { mix, clamp, many, slabBox } from './kit3d.js';
import { hypot } from './fast.js';
const { sin, cos, PI, max, min, abs, round, sqrt, pow, sign } = Math, TAU = PI * 2;
const G = (pos, nor, uv) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); return g; };
// 같은 자리의 꼭짓점을 하나로
function weld(g) {
  const P = g.attributes.position.array, N = g.attributes.normal.array, U = g.attributes.uv.array, I = g.index ? g.index.array : Array.from({ length: P.length / 3 }, (_, i) => i), id = new Map(), to = [], pos = [], nor = [], uv = [], idx = [];
  for (let i = 0; i < P.length / 3; i++) { const k = round(P[i * 3] * 500) + '_' + round(P[i * 3 + 1] * 500) + '_' + round(P[i * 3 + 2] * 500); let j = id.get(k); if (j == null) { j = pos.length / 3; id.set(k, j); pos.push(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); nor.push(0, 0, 0); uv.push(U[i * 2], U[i * 2 + 1]); } nor[j * 3] += N[i * 3]; nor[j * 3 + 1] += N[i * 3 + 1]; nor[j * 3 + 2] += N[i * 3 + 2]; to.push(j); }
  for (let i = 0; i < nor.length; i += 3) { const l = hypot(nor[i], nor[i + 1], nor[i + 2]) || 1; nor[i] /= l; nor[i + 1] /= l; nor[i + 2] /= l; }
  for (let i = 0; i < I.length; i += 3) { const a = to[I[i]], b = to[I[i + 1]], c = to[I[i + 2]]; if (a !== b && b !== c && a !== c) idx.push(a, b, c); } return { pos, nor, uv, idx };
}
// K(x, y, z) ≤ 0 인 쪽만 남기고 자름. 돌려주는 값: { out 겉감, inn 안감, rims 잘린 가장자리 고리들 [{p, n}] }
export function trim(g, K, { th = .12, mirror = 0 } = {}) {
  const m = weld(g), n = m.pos.length / 3, at = i => [m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2]], D = new Float32Array(n); for (let i = 0; i < n; i++) { D[i] = K(...at(i)); if (abs(D[i]) < 1e-5) D[i] = -1e-5; }
  const cut = new Map(), V = { p: [], n: [], u: [] }, own = new Int32Array(n).fill(-1), add = (p, q, t) => { V.p.push(p); V.n.push(q); V.u.push(t); return V.p.length - 1; };
  const vert = i => own[i] >= 0 ? own[i] : own[i] = add(at(i), [m.nor[i * 3], m.nor[i * 3 + 1], m.nor[i * 3 + 2]], [m.uv[i * 2], m.uv[i * 2 + 1]]);
  const cross = (a, b) => { const k = a < b ? a * n + b : b * n + a; let j = cut.get(k); if (j != null) return j; if (D[a] > 0) [a, b] = [b, a]; const A = at(a), B = at(b); let lo = 0, hi = 1; for (let s = 0; s < 14; s++) { const t = (lo + hi) / 2; K(...A.map((v, i) => mix(v, B[i], t))) <= 0 ? lo = t : hi = t; } const t = lo, q = [0, 1, 2].map(i => mix(m.nor[a * 3 + i], m.nor[b * 3 + i], t)), l = hypot(...q) || 1; j = add(A.map((v, i) => mix(v, B[i], t)), q.map(v => v / l), [0, 1].map(i => mix(m.uv[a * 2 + i], m.uv[b * 2 + i], t))); cut.set(k, j); return j; };
  const tri = [], seg = new Map(), link = (a, b) => { seg.has(a) || seg.set(a, []); seg.get(a).push(b); seg.has(b) || seg.set(b, []); seg.get(b).push(a); };
  for (let i = 0; i < m.idx.length; i += 3) { const T = [m.idx[i], m.idx[i + 1], m.idx[i + 2]], s = T.map(j => D[j] <= 0), c = s[0] + s[1] + s[2]; if (!c) continue; if (c === 3) { tri.push(vert(T[0]), vert(T[1]), vert(T[2])); continue; } const Q = [], E = []; for (let e = 0; e < 3; e++) { const a = T[e], b = T[(e + 1) % 3]; if (s[e]) Q.push(vert(a)); if (s[e] !== s[(e + 1) % 3]) { const j = cross(a, b); Q.push(j); E.push(j); } } for (let k = 1; k < Q.length - 1; k++) tri.push(Q[0], Q[k], Q[k + 1]); link(E[0], E[1]); }
  const rims = [], seen = new Set(); for (const s of seg.keys()) { if (seen.has(s)) continue; const L = [s]; seen.add(s); let c = s; for (;;) { const x = seg.get(c).find(j => !seen.has(j)); if (x == null) break; seen.add(x); L.push(x); c = x; } if (L.length > 6) rims.push(even(L.map(j => V.p[j]), L.map(j => V.n[j]), seg.get(c).includes(s))); }
  const put = (d, flip) => { const p = [], q = [], u = []; for (let i = 0; i < tri.length; i += 3) for (const k of flip ? [0, 2, 1] : [0, 1, 2]) { const j = tri[i + k], P = V.p[j], N = V.n[j]; p.push(P[0] - N[0] * d, P[1] - N[1] * d, P[2] - N[2] * d); flip ? q.push(-N[0], -N[1], -N[2]) : q.push(...N); u.push(...V.u[j]); } return G(p, q, u); };
  return { out: put(0, false), inn: put(th, true), rims, th };
}
// 고리를 고르게 다시 나누고 살짝 다듬음
function even(P, N, closed = true, step = .3) {
  const n = P.length, len = [0]; for (let i = 1; i <= (closed ? n : n - 1); i++) { const a = P[i - 1], b = P[i % n]; len.push(len[i - 1] + hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])); } const L = len[len.length - 1], M = max(12, round(L / step)), p = [], q = []; let j = 0; for (let i = 0; i < (closed ? M : M + 1); i++) { const d = i / M * L; while (j < len.length - 2 && len[j + 1] < d) j++; const t = clamp((d - len[j]) / (len[j + 1] - len[j] || 1)), a = P[j % n], b = P[(j + 1) % n], c = N[j % n], e = N[(j + 1) % n]; p.push(a.map((v, k) => mix(v, b[k], t))); q.push(c.map((v, k) => mix(v, e[k], t))); }
  for (let s = 0; s < 6; s++) for (const A of [p, q]) { const B = A.map((v, i) => { if (!closed && (!i || i === A.length - 1)) return v; const a = A[(i - 1 + A.length) % A.length], b = A[(i + 1) % A.length]; return v.map((x, k) => x * .5 + (a[k] + b[k]) * .25); }); A.splice(0, A.length, ...B); }
  for (const v of q) { const l = hypot(...v) || 1; v[0] /= l; v[1] /= l; v[2] /= l; } return { p, n: q, closed, len: L };
}
// 가장자리 밴드: 너비 w, 두께 t. 천 안쪽으로 in 만큼 들어와 앉음 (0 = 가장자리 한가운데)
const frames = r => { const n = r.p.length, F = []; for (let i = 0; i < n; i++) { const a = r.p[r.closed ? (i - 1 + n) % n : max(0, i - 1)], b = r.p[r.closed ? (i + 1) % n : min(n - 1, i + 1)]; let T = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const l = hypot(...T) || 1; T = T.map(v => v / l); const N = r.n[i], B = [T[1] * N[2] - T[2] * N[1], T[2] * N[0] - T[0] * N[2], T[0] * N[1] - T[1] * N[0]], m = hypot(...B) || 1; F.push({ T, N, B: B.map(v => v / m) }); } return F; };
export function band(r, w = .8, t = .22, { side = 0, seg = 14, th = .12, K } = {}) {
  const F = frames(r), n = r.p.length; let s = 0; if (K && side) { let c = 0; for (let i = 0; i < n; i += 5) { const p = r.p[i], b = F[i].B; c += K(p[0] + b[0] * .3, p[1] + b[1] * .3, p[2] + b[2] * .3) < K(p[0] - b[0] * .3, p[1] - b[1] * .3, p[2] - b[2] * .3) ? 1 : -1; } s = c > 0 ? side : -side; }
  const at = (u, v) => { const x = u * n, i = Math.floor(x) % n, j = (i + 1) % n, k = x - Math.floor(x), a = v * TAU, c = sign(cos(a)) * pow(abs(cos(a)), .6) * w / 2 + s, d = sign(sin(a)) * pow(abs(sin(a)), .8) * t / 2 - th / 2, L = q => { const p = r.p[q], f = F[q]; return [0, 1, 2].map(m => p[m] + f.B[m] * c + f.N[m] * d); }, A = L(i), B = L(j); return A.map((v, m) => mix(v, B[m], k)); };
  return sheet(n, seg, (u, v) => at(u, v), { closeU: r.closed, su: r.len / TILE, sv: w / TILE * 2 });
}
// 박음질: 가장자리에서 d만큼 안쪽을 따라 한 땀씩
export function stitch(r, d, K, { len = .34, gap = .2, w = .07, lift = .03, skip } = {}) {
  const F = frames(r), n = r.p.length; let c = 0; for (let i = 0; i < n; i += 5) { const p = r.p[i], b = F[i].B; c += K(p[0] + b[0] * .3, p[1] + b[1] * .3, p[2] + b[2] * .3) < K(p[0] - b[0] * .3, p[1] - b[1] * .3, p[2] - b[2] * .3) ? 1 : -1; } const s = c > 0 ? d : -d, M = max(4, round(r.len / (len + gap))), E = new THREE.Euler(), X = new THREE.Matrix4(), L = [];
  for (let k = 0; k < M; k++) { const i = Math.floor(k / M * n), p = r.p[i]; if (skip && skip(p)) continue; const f = F[i], a = new THREE.Vector3(...f.T), b = new THREE.Vector3(...f.N), z = new THREE.Vector3().crossVectors(a, b).normalize(), y = new THREE.Vector3().crossVectors(z, a); E.setFromRotationMatrix(X.makeBasis(a, y, z), 'YXZ'); L.push([[0, 1, 2].map(m => p[m] + f.B[m] * s + f.N[m] * lift), [E.x, E.y, E.z], [len, w * .7, w]]); }
  return many(slabBox(1, 1, 1), L);
}
// 사람 몸통 꼴의 닫힌 면. rows: [높이, 반폭, 앞 두께, 뒤 두께], 위아래는 둥글게 닫힘
export function torso(rows, { nu = 220, nv = 200, pow: q = 2.25, slope = .34, fold } = {}) {
  const y0 = rows[0][0], y1 = rows[rows.length - 1][0], at = (y, c) => { let i = 0; while (i < rows.length - 2 && rows[i + 1][0] < y) i++; const a = rows[i], b = rows[i + 1], h = b[0] - a[0], t = clamp((y - a[0]) / h), S = k => { const A = rows[max(0, k - 1)], B = rows[min(rows.length - 1, k + 1)]; return (B[c] - A[c]) / (B[0] - A[0]); }, t2 = t * t, t3 = t2 * t; return max(0, (2 * t3 - 3 * t2 + 1) * a[c] + (t3 - 2 * t2 + t) * h * S(i) + (3 * t2 - 2 * t3) * b[c] + (t3 - t2) * h * S(i + 1)); };
  const g = sheet(nu, nv, (u, v) => { const a = u * TAU, e = (1 - cos(PI * v)) / 2, y = mix(y0, y1, e), s = sin(a), c = cos(a), lo = sqrt(max(0, 1 - pow(1 - min(1, (y - y0) / 8), 2))), hi = sqrt(max(0, 1 - pow(1 - min(1, (y1 - y) / 7), 2))), x = sign(s) * pow(abs(s), 2 / q) * at(y, 1) * mix(.12, 1, lo), z = sign(c) * pow(abs(c), 2 / q) * at(y, c > 0 ? 2 : 3) * lo * hi, d = fold ? fold(x, y, z) : 0, up = clamp((y - y1 + 16) / 16); return [x * (1 + d), y - slope * max(0, abs(x) - 5) * up * up, z * (1 + d)]; }, { closeU: true, su: 7, sv: 5 });
  // 높이 y를 한 바퀴 도는 선. d만큼 띄움 (띠와 벨트용)
  g.userData.hug = (a, y, d = 0) => { const s = sin(a), c = cos(a); return [sign(s) * pow(abs(s), 2 / q) * (at(y, 1) + d), y, sign(c) * pow(abs(c), 2 / q) * (at(y, c > 0 ? 2 : 3) + d)]; }; return g;
}
// 둥근 네모꼴 창: 자를 때 씀. x≥0 방향으로 p차 곡선. 양수면 창 안
export const bay = (x, y, rx, ry, p = 2.4) => (1 - pow(pow(max(0, x) / rx, p) + pow(max(0, y) / ry, p), 1 / p)) * min(rx, ry);
