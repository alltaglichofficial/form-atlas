// 실제 제품처럼 만드는 데 쓰는 도구: 사출 덩어리, 덧댄 고무, 몸체 틈새, 나사, 표면을 따라가는 인쇄. 단위 cm
import * as THREE from 'three';
import { boxUV, soft, lathe, tube, sheet } from './geo3d.js';
import { clamp, mix, move, many, blob } from './kit3d.js';
import { hypot } from './fast.js';
const { sin, cos, PI, max, min, abs, floor, sqrt, round, ceil } = Math;
export const TAU = PI * 2, H = PI / 2;
// 점을 지나는 닫힌 외곽선
export const loop = (pts, n = 240) => new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0)), true, 'centripetal').getSpacedPoints(n).slice(0, n).map(p => [p.x, p.y]);
export const twin = pts => [...pts, ...pts.filter(p => p[0] > .001).map(([x, y]) => [-x, y]).reverse()]; // 오른쪽 절반(위에서 시작)을 좌우로 이음
// 모서리마다 반지름을 준 다각형: [x, y, r]
export function bend(pts, k = 10) {
  const n = pts.length, P = []; for (let i = 0; i < n; i++) { const [ax, ay] = pts[(i + n - 1) % n], [x, y, r = 0] = pts[i], [bx, by] = pts[(i + 1) % n]; const la = hypot(ax - x, ay - y), lb = hypot(bx - x, by - y), ux = (ax - x) / la, uy = (ay - y) / la, vx = (bx - x) / lb, vy = (by - y) / lb, c = ux * vx + uy * vy, th = Math.acos(clamp(c, -1, 1)); if (r < .001 || th > 3.13) { P.push([x, y]); continue; } const d = min(r / Math.tan(th / 2), la * .5, lb * .5); for (let j = 0; j <= k; j++) { const t = j / k, a = (1 - t) * (1 - t), b = 2 * t * (1 - t) * (1 + .18 * (1 - abs(2 * t - 1))), e = t * t, s = a + b + e; P.push([(a * (x + ux * d) + b * x + e * (x + vx * d)) / s, (a * (y + uy * d) + b * y + e * (y + vy * d)) / s]); } } return P;
}
const dist = (P, x, y) => { let d = 1e9, w = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const ax = P[j][0], ay = P[j][1], bx = P[i][0], by = P[i][1], ex = bx - ax, ey = by - ay, t = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1e-9)), qx = x - ax - ex * t, qy = y - ay - ey * t; d = min(d, qx * qx + qy * qy); if ((ay > y) !== (by > y) && x < ex * (y - ay) / ey + ax) w = !w; } return w ? -sqrt(d) : sqrt(d); };
// 외곽선까지의 거리(안쪽이 음수)를 표로 미리 재 둠
export function field(P, s = .06, m = 1.4) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of P) { x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y); } x0 -= m; y0 -= m; const W = ceil((x1 + m - x0) / s) + 1, V = ceil((y1 + m - y0) / s) + 1, T = new Float32Array(W * V); for (let j = 0; j < V; j++) for (let i = 0; i < W; i++) T[j * W + i] = dist(P, x0 + i * s, y0 + j * s);
  return (x, y) => { let u = (x - x0) / s, v = (y - y0) / s, o = 0; if (u < 0) { o += -u; u = 0; } else if (u > W - 1.001) { o += u - W + 1.001; u = W - 1.001; } if (v < 0) { o += -v; v = 0; } else if (v > V - 1.001) { o += v - V + 1.001; v = V - 1.001; } const i = floor(u), j = floor(v), a = u - i, b = v - j, k = j * W + i; return mix(mix(T[k], T[k + 1], a), mix(T[k + W], T[k + W + 1], a), b) + o * s; };
}
// 외곽선 D를 두께 hw만큼 밀어낸, 모서리가 r로 둥근 덩어리
export const moulded = (D, hw, r = .3, mid = 0) => { const F = typeof hw === 'function' ? hw : () => hw, M = typeof mid === 'function' ? mid : () => mid, R = typeof r === 'function' ? r : () => r; return (x, y, z) => { const q = R(x, y), a = D(x, y) + q, b = abs(z - M(x, y)) - F(x, y) + q; return hypot(max(a, 0), max(b, 0)) + min(max(a, b), 0) - q; }; };
export const rod = (ax, r, h0, h1, e = .1, c = [0, 0, 0]) => (x, y, z) => { const p = [x - c[0], y - c[1], z - c[2]], a = (ax === 0 ? hypot(p[1], p[2]) : ax === 1 ? hypot(p[0], p[2]) : hypot(p[0], p[1])) - r + e, b = abs(p[ax] - (h0 + h1) / 2) - (h1 - h0) / 2 + e; return hypot(max(a, 0), max(b, 0)) + min(max(a, b), 0) - e; };
export const cast = (f, lo, hi, step) => boxUV(blob([[[0, 0, 0], [0, 0, 0], 999, 999]], step, .01, { cut: f, box: [lo, hi] }));
// 점을 표면까지 옮김: [자리, 바깥 방향]
export function ride(f, p, d = 0, n = 10) { let [x, y, z] = p, g; const e = .012; for (let i = 0; i < n; i++) { const v = f(x, y, z); g = [f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)]; const l = hypot(...g) || 1e-9, k = v / max(.35, l / (2 * e)); g = g.map(q => q / l); x -= g[0] * k; y -= g[1] * k; z -= g[2] * k; if (abs(v) < 1e-4) break; } return [[x + g[0] * d, y + g[1] * d, z + g[2] * d], g]; }
// 한 방향으로만 쏘아 표면을 찾음 (인쇄·단추 자리)
export function shoot(f, p, dir, far = 8) { let t = -far, q = [0, 0, 0]; for (let i = 0; i < 80; i++) { q = p.map((v, k) => v - dir[k] * t); const v = f(...q); if (v < .001) break; t += max(.003, v * .8); if (t > far) break; } return q; }
// 몸체 틈새: 표면에 반쯤 묻힌 가는 어두운 선
export const seam = (f, pts, r = .022, closed = false) => tube(pts.map(p => ride(f, p, -r * .35)[0]), r, { n: min(900, pts.length * 3), seg: 8, closed });
// 두 식이 함께 0이 되는 선을 따라감: 몸체 f가 평면 g와 만나는 자리
export function trace(f, g, start, step = .12, most = 1200) {
  const on = p => { let q = p; for (let i = 0; i < 12; i++) { const [a, n] = ride(f, q, 0, 3), v = g(...a), e = .01, G = [g(a[0] + e, a[1], a[2]) - g(a[0] - e, a[1], a[2]), g(a[0], a[1] + e, a[2]) - g(a[0], a[1] - e, a[2]), g(a[0], a[1], a[2] + e) - g(a[0], a[1], a[2] - e)].map(k => k / (2 * e)), dn = G[0] * n[0] + G[1] * n[1] + G[2] * n[2], T = G.map((k, i) => k - n[i] * dn), l = T[0] ** 2 + T[1] ** 2 + T[2] ** 2 || 1e-9; q = a.map((k, i) => k - T[i] * v / l); if (abs(v) < 1e-4) break; } return q; };
  const grad = (h, p) => { const e = .01; return [h(p[0] + e, p[1], p[2]) - h(p[0] - e, p[1], p[2]), h(p[0], p[1] + e, p[2]) - h(p[0], p[1] - e, p[2]), h(p[0], p[1], p[2] + e) - h(p[0], p[1], p[2] - e)]; }; let p = on(start), L = [p], last = null;
  for (let i = 0; i < most; i++) { const a = grad(f, p), b = grad(g, p); let t = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; const l = hypot(...t) || 1e-9; t = t.map(k => k / l); if (last && t[0] * last[0] + t[1] * last[1] + t[2] * last[2] < 0) t = t.map(k => -k); last = t; p = on(p.map((k, j) => k + t[j] * step)); if (i > 6 && hypot(...p.map((k, j) => k - L[0][j])) < step * .8) break; L.push(p); } return L;
}
export const cutLine = (f, g, start, r = .022, step = .12) => { const L = trace(f, g, start, step); return tube(L.map(p => ride(f, p, -r * .35)[0]), r, { n: min(1100, L.length * 2), seg: 8, closed: true }); };
// 표면을 따라 휘는 인쇄: 가운데 c, 가로 u 세로 v 방향으로 펴고 dir에서 쏨
export function decal(f, c, u, v, w, h, dir, lift = .012) { const g = sheet(28, 12, (a, b) => { const s = (a - .5) * w, t = (b - .5) * h, p = shoot(f, c.map((k, i) => k + u[i] * s + v[i] * t), dir); return p.map((k, i) => k + dir[i] * lift); }); g.userData.aspect = w / h; const uv = g.attributes.uv; let i = 0; for (let b = 0; b <= 12; b++) for (let a = 0; a <= 28; a++, i++) uv.setXY(i, a / 28, b / 12); return g; }
export const stand = (g, p, d, spin = 0) => { const q = g.clone(); if (spin) q.rotateY(spin); q.userData = { ...g.userData }; return q.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...d).normalize()), new THREE.Vector3(1, 1, 1))); };
// 십자·육각 홈 나사: [쇠, 어두운 홈]
export const screwHead = (r = .2, kind = 'x') => { const h = r * .42, head = lathe(soft([[0, -r * .5], [r, -r * .5], [r, h * .55, r * .12], [r * .62, h, r * .3], [0, h * 1.04]]), { seg: 40 }), slot = kind === 'hex' ? move(new THREE.CylinderGeometry(r * .46, r * .46, .012, 6), 0, h * 1.02, 0) : (() => { const a = new THREE.BoxGeometry(r * 1.1, .014, r * .26), b = a.clone().rotateY(H); return [a, b].map(g => move(g, 0, h * 1.03, 0)); })(); return [head, [].concat(slot)]; };
export const screws = (f, list, r, steel = 'steel', dark = 'dark', kind) => { const [a, b] = screwHead(r, kind), out = []; list.forEach(([p, dir, dip = 0], i) => { const q = dir ? shoot(f, p, dir) : p, n = dir || [0, 1, 0], at = q.map((k, j) => k - n[j] * dip); out.push([steel, stand(a, at, n)]); for (const s of b) out.push([dark, stand(s, at, n, .5 + i * 1.7)]); }); return out; };
// 세로 홈이 파인 둥근 손잡이(널링): 축 +y
export const knurl = (r, h, n, d = .05, { e = .06, seg = 8, top = true, taper = 0 } = {}) => { const g = sheet(n * seg, 14, (u, v) => { const a = u * TAU, k = [0, 0, .04, .1, .5, .9, .96, 1, 1, 1, 1, 1, 1, 1, 1][round(v * 14)], w = [0, 1, 1, 1, 1, 1, 1, 1, .5, 0, 0, 0, 0, 0, 0][round(v * 14)], shrink = [0, 1 - e / r, 1 - e * .3 / r, 1, 1, 1, 1 - e * .3 / r, 1 - e / r, 1 - e * 1.3 / r, 1 - e * 1.7 / r, .7, .5, .3, .15, 0][round(v * 14)], R = r * shrink * (1 - taper * k) - w * d * (.5 - .5 * cos(a * n)) ** .7; return [sin(a) * max(0, R), h * k, cos(a) * max(0, R)]; }, { closeU: true }); return g; };
export const dots = (list, r, dark = .02) => many(new THREE.CylinderGeometry(r, r, dark, 18), list);
