// 사물 모델용 형상 도구. 단위는 cm, 바닥은 y=0. 무늬가 늘어나지 않게 UV는 실제 길이(TILE cm = 한 칸)로 만든다
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export const TILE = 12;
import { hypot } from './fast.js';
const { sin, cos, PI, max, min, abs, round, sqrt } = Math, TAU = PI * 2, K = .5523;

// [x, y, 둥글기] 점 목록의 모서리를 둥글게
export function soft(pts, n = 7) {
  const out = [];
  pts.forEach((p, i) => {
    const [x, y, r] = p, a = pts[i - 1], b = pts[i + 1]; if (!r || !a || !b) { out.push([x, y]); return; }
    const la = hypot(a[0] - x, a[1] - y), lb = hypot(b[0] - x, b[1] - y), t = min(r, la * (a[2] ? .49 : .98), lb * (b[2] ? .49 : .98)); if (t < 1e-4) { out.push([x, y]); return; }
    const A = [(a[0] - x) / la * t, (a[1] - y) / la * t], B = [(b[0] - x) / lb * t, (b[1] - y) / lb * t];
    for (let k = 0; k <= n; k++) { const u = k / n, v = 1 - u, c0 = v * v * v + 3 * v * v * u * (1 - K), c1 = 3 * v * u * u * (1 - K) + u * u * u; out.push([x + A[0] * c0 + B[0] * c1, y + A[1] * c0 + B[1] * c1]); }
  });
  return out.filter((p, i) => !i || hypot(p[0] - out[i - 1][0], p[1] - out[i - 1][1]) > 1e-5);
}
// 부드러운 곡선 (점을 지나는 스플라인)
export const curve = (pts, n = 40) => new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(n).map(p => [max(0, p.x), p.y]);

function make(pos, nor, uv, idx) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); if (nor) g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); if (idx) g.setIndex(idx); return g;
}
// 회전체. 아래→위로 갈 때 바깥을 향함. 윗면·바닥은 평면 UV를 써서 가운데가 뭉치지 않음
export function lathe(P, { seg = 96, from = 0, arc = TAU } = {}) {
  const N = P.map((p, i) => { const q = P[i + 1]; if (!q) return null; const dx = q[0] - p[0], dy = q[1] - p[1], l = hypot(dx, dy) || 1; return [dy / l, -dx / l, l]; });
  const mix = (i, j) => { const a = N[i], b = N[j]; if (!b || a[0] * b[0] + a[1] * b[1] < .8) return a; const x = a[0] * a[2] + b[0] * b[2], y = a[1] * a[2] + b[1] * b[2], l = hypot(x, y) || 1; return [x / l, y / l]; };
  const R = max(...P.map(p => p[0])), full = arc > 6.28, reps = full ? max(1, round(TAU * R / TILE)) : arc * R / TILE, pos = [], nor = [], uv = [], idx = []; let run = 0;
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[i], b = P[i + 1], na = mix(i, i - 1), nb = mix(i, i + 1), flat = abs(N[i][1]) > .8, base = pos.length / 3;
    for (const [p, n, v] of [[a, na, run], [b, nb, run + N[i][2]]]) for (let j = 0; j <= seg; j++) { const f = from + arc * j / seg, s = sin(f), c = cos(f); pos.push(p[0] * s, p[1], p[0] * c); nor.push(n[0] * s, n[1], n[0] * c); if (flat) uv.push(p[0] * s / TILE + .5, -p[0] * c / TILE + .5); else uv.push(j / seg * reps, v / TILE); }
    for (let j = 0; j < seg; j++) { const k = base + j, d = k + seg + 1; if (a[0] > 1e-5) idx.push(k, k + 1, d + 1); if (b[0] > 1e-5) idx.push(k, d + 1, d); if (a[0] <= 1e-5) idx.push(k, d + 1, d); }
    run += N[i][2];
  }
  const seen = new Set(), clean = []; for (let i = 0; i < idx.length; i += 3) { const key = idx[i] + ',' + idx[i + 1] + ',' + idx[i + 2]; if (!seen.has(key)) { seen.add(key); clean.push(idx[i], idx[i + 1], idx[i + 2]); } }
  return make(pos, nor, uv, clean);
}
// 면이 향한 쪽에서 비춘 UV
export function boxUV(g, s = TILE) {
  const h = g.index ? g.toNonIndexed() : g, p = h.attributes.position, n = p.count, uv = new Float32Array(n * 2), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0; i < n; i += 3) {
    a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1).sub(a); c.fromBufferAttribute(p, i + 2).sub(a); b.cross(c); const x = abs(b.x), y = abs(b.y), z = abs(b.z);
    for (let k = i; k < i + 3; k++) { const X = p.getX(k), Y = p.getY(k), Z = p.getZ(k); if (y >= x && y >= z) { uv[k * 2] = X / s; uv[k * 2 + 1] = -Z / s; } else if (x >= z) { uv[k * 2] = -Math.sign(b.x || 1) * Z / s; uv[k * 2 + 1] = Y / s; } else { uv[k * 2] = Math.sign(b.z || 1) * X / s; uv[k * 2 + 1] = Y / s; } }
  }
  h.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); h.clearGroups?.(); return h;
}
export const rbox = (w, h, d, r = .3, n = 5) => { r = min(r, w / 2.001, h / 2.001, d / 2.001); const g = boxUV(new RoundedBoxGeometry(w, h, d, n, r)); if (max(w, d) > h) g.userData.grain = grainOf(g, w >= d); g.translate(0, h / 2, 0); return g; };
// 나무 상자는 가장 긴 쪽으로 결이 흐름: 결을 눕혀야 하는 꼭짓점을 적어 두고 나무 재질일 때만 씀
const grainOf = (g, alongX) => { const n = g.attributes.position.count, p = g.attributes.position, f = new Uint8Array(n), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(); for (let i = 0; i < n; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1).sub(a); c.fromBufferAttribute(p, i + 2).sub(a); b.cross(c); const x = abs(b.x), y = abs(b.y), z = abs(b.z), top = y >= x && y >= z, side = !top && x >= z; f[i] = f[i + 1] = f[i + 2] = alongX ? !side : side; } return f; };
// 널에서 둥글게 켜 낸 판: 결이 x 방향으로 곧게 지나감
export const plankUV = g => { const p = g.attributes.position, n = g.attributes.normal, t = g.attributes.uv; g.computeBoundingBox(); const R = g.boundingBox.max.x; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); Math.abs(n.getY(i)) > .55 ? t.setXY(i, z / TILE, x / TILE) : t.setXY(i, p.getY(i) / TILE + .4, Math.atan2(z, x) * R / TILE); } return g; };
export const woodUV = (g, du = 0, dv = 0) => { const f = g.userData.grain, t = g.attributes.uv; if (f && f.length === t.count) { const each = g.userData.each || f.length; g = g.clone(); const u = g.attributes.uv; for (let i = 0; i < f.length; i++) { const x = u.getX(i), y = u.getY(i), k = Math.floor(i / each), a = du + k * .37, b = dv + k * 1.71; f[i] ? u.setXY(i, y + a, x + b) : u.setXY(i, x + a, y + b); } g.userData = {}; } return g; };
export const cyl = (r, h, b = .2, seg = 96) => lathe(soft([[0, 0], [r, 0, b], [r, h, b], [0, h]]), { seg });
export const ball = (r, seg = 64) => { const g = lathe(Array.from({ length: 49 }, (_, i) => { const a = -PI / 2 + PI * i / 48; return [max(0, cos(a) * r), r + sin(a) * r]; }), { seg }); return g; };
export function tube(points, r, { n = 80, seg = 14, closed = false } = {}) { const c = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)), closed, 'centripetal'); return boxUV(new THREE.TubeGeometry(c, n, r, seg, closed)); }
// 매개변수 면: fn(u, v) → [x, y, z]
// 장면에 여러 개 넣을 때 면 수를 줄이는 비율 (put의 _d)
export const detail = { k: 1 };
export function sheet(nu, nv, fn, { closeU = false, su = 1, sv = 1, flip = false } = {}) {
  if (detail.k !== 1) { nu = Math.max(Math.min(nu, 8), Math.round(nu * detail.k)); nv = Math.max(Math.min(nv, 8), Math.round(nv * detail.k)); }
  const pos = [], uv = [], idx = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { pos.push(...fn(i / nu, j / nv)); uv.push(i / nu * su, j / nv * sv); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, d = a + nu + 1; flip ? idx.push(a, d + 1, b, a, d, d + 1) : idx.push(a, b, d + 1, a, d + 1, d); }
  const g = make(pos, null, uv, idx); g.computeVertexNormals();
  if (closeU) { const n = g.attributes.normal; for (let j = 0; j <= nv; j++) { const a = j * (nu + 1), b = a + nu, x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = hypot(x, y, z) || 1; n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l); } }
  return g;
}
// 부드러운 잡음 −1~1 (손으로 만든 듯한 미세한 흔들림과 주름)
export function wob(x, y, s = 1) { const h = (i, j) => { const v = Math.sin(i * 127.1 + j * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); }, i = Math.floor(x), j = Math.floor(y); let a = x - i, b = y - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); return ((h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b) * 2 - 1; }
// 뚜껑 둘레의 세로 홈
export function ribs(r, y0, y1, n, d, { sharp = 1 } = {}) { const h = y1 - y0, e = min(.25, d / h * 2); return sheet(min(1440, n * 10), 8, (u, v) => { const t = v < .5 ? [0, .4 * e, e, e * 1.02 + .01][round(v * 8)] ?? .5 : v === .5 ? .5 : 1 - ([0, .4 * e, e, e * 1.02 + .01][round((1 - v) * 8)] ?? .5), k = min(1, min(t, 1 - t) / e), a = u * TAU, w = pow01(.5 + .5 * cos(a * n), sharp), R = r + d * w * sqrt(1 - (1 - k) * (1 - k)); return [sin(a) * R, y0 + t * h, cos(a) * R]; }, { closeU: true, su: max(1, round(TAU * r / TILE)), sv: h / TILE }); }
const pow01 = (v, k) => Math.pow(max(0, min(1, v)), k);
// 굵기가 변하는 막대: size(t) → [폭, 두께]. 결이 길이 방향으로 흐름
export function sweep(points, size, { n = 60, seg = 24, up = [0, 0, 1], pow = 2 } = {}) {
  // 간략화 비율은 여기서 한 번만 적용 (마개와 몸통의 칸 수가 같아야 함)
  const dk = detail.k; if (dk !== 1) { n = max(8, round(n * dk)); seg = max(8, round(seg * dk)); detail.k = 1; try { return sweep(points, size, { n, seg, up, pow }); } finally { detail.k = dk; } }
  const c = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)), false, 'centripetal'), P = c.getSpacedPoints(n), U = new THREE.Vector3(...up), len = c.getLength(), T = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3(), q = P.map((p, i) => { T.subVectors(P[min(n, i + 1)], P[max(0, i - 1)]).normalize(); A.copy(U).addScaledVector(T, -U.dot(T)).normalize(); B.crossVectors(T, A); return [p, A.clone(), B.clone()]; }), e = 2 / pow, sg = Math.sign, P0 = i => P[i];
  const body = sheet(seg, n, (u, v) => { const [p, a, b] = q[round(v * n)], [w, h] = size(v), t = -u * TAU, x = sg(cos(t)) * abs(cos(t)) ** e * w, y = sg(sin(t)) * abs(sin(t)) ** e * h; return [p.x + a.x * x + b.x * y, p.y + a.y * x + b.y * y, p.z + a.z * x + b.z * y]; }, { closeU: true, flip: true, su: max(.25, TAU * size(.5)[0] / TILE), sv: len / TILE });
  // 양 끝을 막음
  { const a = body.attributes, P = [...a.position.array], N = [...a.normal.array], T = [...a.uv.array], I = [...body.index.array]; for (const e of [0, n]) { const [p] = q[e], t = new THREE.Vector3().subVectors(P0(e ? n : 1), P0(e ? n - 1 : 0)).normalize().multiplyScalar(e ? 1 : -1), b = P.length / 3; P.push(p.x, p.y, p.z); N.push(t.x, t.y, t.z); T.push(0, 0); for (let j = 0; j <= seg; j++) { const i = (e * (seg + 1) + j) * 3; P.push(P[i], P[i + 1], P[i + 2]); N.push(t.x, t.y, t.z); T.push((P[i] - p.x) / TILE, (P[i + 1] - p.y + P[i + 2] - p.z) / TILE); if (j) e ? I.push(b, b + j + 1, b + j) : I.push(b, b + j, b + j + 1); } }
  return make(P, N, T, I); }
}
// 꼬인 끈: 가는 가닥 여러 개를 감아 만듦
export function twist(points, r, { strands = 3, turns, n = 240 } = {}) {
  const c = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)), false, 'centripetal'), F = c.computeFrenetFrames(n), len = c.getLength(), k = turns ?? len / (r * 9), out = [];
  for (let s = 0; s < strands; s++) { const pts = []; for (let i = 0; i <= n; i++) { const t = i / n, a = t * k * TAU + s * TAU / strands; pts.push(c.getPointAt(t).addScaledVector(F.normals[i], cos(a) * r * .52).addScaledVector(F.binormals[i], sin(a) * r * .52)); } out.push(boxUV(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 2, r * .56, 8))); } return out;
}
// 물방울: 표면(점, 바깥 방향) 위에 납작하게 맺힘
export function drops(list) { const b = new THREE.SphereGeometry(1, 14, 10), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Z = new THREE.Vector3(0, 0, 1), pos = [], nor = [], uv = [], idx = []; for (const [p, d, r, st = 1] of list) { Q.setFromUnitVectors(Z, new THREE.Vector3(...d).normalize()); M.compose(new THREE.Vector3(...p), Q, new THREE.Vector3(r, r * st, r * .62)); const g = b.clone().applyMatrix4(M), o = pos.length / 3; pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); uv.push(...g.attributes.uv.array); for (const i of g.index.array) idx.push(i + o); } return make(pos, nor, uv, idx); }
// 라벨: 원통을 감싸는 조각 / 평평한 조각
export function wrapLabel(r, y, h, arc = 2) { r += .02 + r * .003; const g = sheet(48, 1, (u, v) => { const a = (u - .5) * arc; return [sin(a) * r, y + v * h, cos(a) * r]; }); g.userData.aspect = arc * r / h; return g; }
export function flatLabel(w, h, y, z) { const g = new THREE.PlaneGeometry(w, h); g.translate(0, y + h / 2, z + .02); g.userData.aspect = w / h; return g; }
export function extrude(shape, depth, bevel = .2, { seg = 5, steps = 24, inset = 0, crease = .7 } = {}) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: max(.001, depth - bevel * 2), bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel * inset, bevelSegments: seg, curveSegments: steps }); g.translate(0, 0, -(depth - bevel * 2) / 2);
  return boxUV(toCreasedNormals(g, crease));
}
export function shapeOf(fn) { const s = new THREE.Shape(); fn(s); return s; }
export const poly = pts => new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
export function rrect(w, h, r, cx = 0, cy = h / 2) { const s = new THREE.Shape(), x = cx - w / 2, y = cy - h / 2; r = min(r, w / 2, h / 2); s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, PI / 2, PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, PI, PI * 1.5); return s; }

// ───── 그림에서 형태 만들기 (글자·아이콘) ─────
// 칸마다 0~1 덮임 값이 든 격자에서 외곽선을 뽑음. 가장자리 농도로 위치를 보정해 계단이 생기지 않음
export function trace(A, W, H, level = .5) {
  const at = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? 0 : A[y * W + x], next = new Map(), key = (x, y, v) => (y * (W + 2) + x) * 2 + v;
  const pt = new Map(), edge = (x, y, v) => { const k = key(x + 1, y + 1, v); if (!pt.has(k)) { const a = at(x, y), b = v ? at(x, y + 1) : at(x + 1, y), t = min(.98, max(.02, (level - a) / (b - a || 1e-6))); pt.set(k, v ? [x, y + t] : [x + t, y]); } return k; };
  for (let y = -1; y < H; y++) for (let x = -1; x < W; x++) {
    const c = (at(x, y) > level ? 8 : 0) | (at(x + 1, y) > level ? 4 : 0) | (at(x + 1, y + 1) > level ? 2 : 0) | (at(x, y + 1) > level ? 1 : 0); if (!c || c === 15) continue;
    const T = () => edge(x, y, 0), R = () => edge(x + 1, y, 1), B = () => edge(x, y + 1, 0), L = () => edge(x, y, 1), go = (a, b) => next.set(a, b);
    switch (c) { case 1: go(L(), B()); break; case 2: go(B(), R()); break; case 3: go(L(), R()); break; case 4: go(R(), T()); break; case 5: go(L(), T()); go(R(), B()); break; case 6: go(B(), T()); break; case 7: go(L(), T()); break; case 8: go(T(), L()); break; case 9: go(T(), B()); break; case 10: go(T(), R()); go(B(), L()); break; case 11: go(T(), R()); break; case 12: go(R(), L()); break; case 13: go(R(), B()); break; case 14: go(B(), L()); break; }
  }
  const loops = []; while (next.size) { const s = next.keys().next().value, l = []; let k = s; while (next.has(k)) { l.push(pt.get(k)); const n = next.get(k); next.delete(k); k = n; } if (l.length > 5) loops.push(l); } return loops;
}
function thin(P, eps) { // 더글러스-포이커 (닫힌 선)
  const far = P.reduce((b, p, i) => { const d = hypot(p[0] - P[0][0], p[1] - P[0][1]); return d > b[0] ? [d, i] : b; }, [0, 0])[1], run = (a, b, L) => { const [x0, y0] = L[a], [x1, y1] = L[b], l = hypot(x1 - x0, y1 - y0) || 1e-6; let m = 0, k = 0; for (let i = a + 1; i < b; i++) { const d = abs((x1 - x0) * (y0 - L[i][1]) - (x0 - L[i][0]) * (y1 - y0)) / l; if (d > m) { m = d; k = i; } } return m > eps ? [...run(a, k, L), ...run(k, b, L)] : [L[a]]; };
  const L = [...P, P[0]], Q = [...run(0, far, L), ...run(far, L.length - 1, L)], R = []; // 너무 붙은 점은 하나로 합쳐 모서리를 깎을 때 면이 튀지 않게 함
  for (const p of Q) { const q = R.at(-1); if (q && hypot(p[0] - q[0], p[1] - q[1]) < eps * 4.5) { q[0] = (q[0] + p[0]) / 2; q[1] = (q[1] + p[1]) / 2; } else R.push([p[0], p[1]]); }
  while (R.length > 3 && hypot(R[0][0] - R.at(-1)[0], R[0][1] - R.at(-1)[1]) < eps * 4.5) R.pop(); return R;
}
const area = P => P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
const inside = (p, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > p[1] !== P[j][1] > p[1] && p[0] < (P[j][0] - P[i][0]) * (p[1] - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
// 외곽선 → 구멍까지 갖춘 Shape 목록. map(x, y)는 그림 좌표를 모형 좌표로 바꿈
export function shapes(loops, map, eps = .22) {
  const L = loops.map(P => ({ P: thin(P, eps), a: abs(area(P)) })).filter(l => l.P.length > 2 && l.a > 3).sort((a, b) => b.a - a.a), out = [];
  L.forEach((l, i) => { l.depth = L.slice(0, i).filter(o => inside(l.P[0], o.P)).length; const pts = l.P.map(p => new THREE.Vector2(...map(p[0], p[1]))); if (l.depth % 2) { const host = L.slice(0, i).reverse().find(o => o.depth === l.depth - 1 && inside(l.P[0], o.P)); if (host?.shape) host.shape.holes.push(new THREE.Path(pts)); } else { l.shape = new THREE.Shape(pts); out.push(l.shape); } }); return out;
}
// 풍선처럼 부푼 모형: 얇은 막에 바람을 넣은 식(푸아송)을 풀어 능선 없이 둥글게 부풀림
export function inflate(A, W, H, { map, unit, puff = 1, level = .5, flatBack = false }) {
  const n = W * H, u = new Float32Array(n), on = new Uint8Array(n); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) on[y * W + x] = A[y * W + x] > level ? 1 : 0;
  const w = 1.93; for (let k = 0; k < 260; k++) for (let y = 1; y < H - 1; y++) for (let x = 1, i = y * W + 1; x < W - 1; x++, i++) if (on[i]) u[i] += w * ((u[i - 1] + u[i + 1] + u[i - W] + u[i + W] + 1) / 4 - u[i]);
  const pos = [], idx = [], F = new Map(), B = new Map(), z = v => sqrt(max(0, v)) * 1.35 * puff * unit;
  const V = (k, x, y, h, back) => { const M = back && h > 0 ? B : F; if (M.has(k)) return M.get(k); const [X, Y] = map(x, y), id = pos.length / 3; pos.push(X, Y, back ? -z(h) * (flatBack ? .12 : 1) : z(h)); M.set(k, id); return id; };
  const a = (x, y) => A[y * W + x];
  for (let y = 0; y < H - 1; y++) for (let x = 0; x < W - 1; x++) {
    const C = [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]], P = [];
    for (let q = 0; q < 4; q++) { const [x0, y0] = C[q], [x1, y1] = C[(q + 1) % 4], i0 = on[y0 * W + x0], i1 = on[y1 * W + x1]; if (i0) P.push([y0 * W + x0, x0, y0, max(u[y0 * W + x0], 1e-4)]); if (i0 !== i1) { const p = a(x0, y0), r = a(x1, y1), t = min(.95, max(.05, (level - p) / (r - p || 1e-6))), v = x0 === x1, bx = min(x0, x1), by = min(y0, y1); P.push([n + (by * W + bx) * 2 + (v ? 1 : 0), x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, 0]); } }
    if (P.length < 3) continue; const f = P.map(p => V(...p, false)), b = P.map(p => V(...p, true)); for (let q = 1; q < P.length - 1; q++) { idx.push(f[0], f[q + 1], f[q]); idx.push(b[0], b[q], b[q + 1]); }
  }
  // 테두리에 남는 격자 자국을 펴 줌
  { const n3 = pos.length / 3, sum = new Float32Array(n3 * 3), cnt = new Uint16Array(n3); for (let it = 0; it < 5; it++) { sum.fill(0); cnt.fill(0); for (let i = 0; i < idx.length; i += 3) for (let e = 0; e < 3; e++) { const p = idx[i + e], q = idx[i + (e + 1) % 3]; for (let c = 0; c < 3; c++) { sum[p * 3 + c] += pos[q * 3 + c]; sum[q * 3 + c] += pos[p * 3 + c]; } cnt[p]++; cnt[q]++; } const w2 = it % 2 ? -.34 : .5; for (let i = 0; i < n3; i++) for (let c = 0; c < 3; c++) pos[i * 3 + c] += (sum[i * 3 + c] / cnt[i] - pos[i * 3 + c]) * w2; } }
  const uv = new Float32Array(pos.length / 3 * 2); for (let i = 0; i < uv.length / 2; i++) { uv[i * 2] = pos[i * 3] / TILE; uv[i * 2 + 1] = pos[i * 3 + 1] / TILE; }
  const g = make(pos, null, uv, idx); g.computeVertexNormals(); evenNormals(g, 7); return g;
}
// 격자에서 생긴 잔물결이 빛에 드러나지 않게 이웃 법선과 고르게 섞음
function evenNormals(g, times) { const N = g.attributes.normal.array, I = g.index.array, S = new Float32Array(N.length); for (let t = 0; t < times; t++) { S.set(N); for (let i = 0; i < I.length; i += 3) for (let e = 0; e < 3; e++) { const p = I[i + e] * 3, q = I[i + (e + 1) % 3] * 3; for (let c = 0; c < 3; c++) { S[p + c] += N[q + c] * .5; S[q + c] += N[p + c] * .5; } } for (let i = 0; i < S.length; i += 3) { const l = hypot(S[i], S[i + 1], S[i + 2]) || 1; N[i] = S[i] / l; N[i + 1] = S[i + 1] / l; N[i + 2] = S[i + 2] / l; } } }
// 두께 있는 글자: 외곽선까지의 거리로 모서리를 깎음. 획이 얇거나 좁은 틈이 있어도 면이 꼬이지 않음
export function slab(A, W, H, { map, unit, depth, bevel, round = true, level = .5 }) {
  const n = W * H, b = bevel / unit, r = Math.ceil(b) + 1, D = new Float32Array(n).fill(b), hz = depth / 2 - bevel;
  for (const P of trace(A, W, H, level)) for (let i = 0; i < P.length; i++) { const [x0, y0] = P[i], [x1, y1] = P[(i + 1) % P.length], ex = x1 - x0, ey = y1 - y0, l = ex * ex + ey * ey || 1e-9; for (let y = max(0, Math.floor(min(y0, y1)) - r); y <= min(H - 1, Math.ceil(max(y0, y1)) + r); y++) for (let x = max(0, Math.floor(min(x0, x1)) - r); x <= min(W - 1, Math.ceil(max(x0, x1)) + r); x++) { const t = max(0, min(1, ((x - x0) * ex + (y - y0) * ey) / l)), d = hypot(x - x0 - ex * t, y - y0 - ey * t), k = y * W + x; if (d < D[k]) D[k] = d; } }
  const h = new Float32Array(n); for (let i = 0; i < n; i++) if (A[i] > level) h[i] = round ? sqrt(max(0, b * b - (b - D[i]) ** 2)) : D[i];
  // 얇은 획의 능선에 생기는 톱니를 폄
  for (let k = 0; k < 3; k++) { const o = h.slice(); for (let y = 1; y < H - 1; y++) for (let x = 1, i = y * W + 1; x < W - 1; x++, i++) if (A[i] > level && A[i - 1] > level && A[i + 1] > level && A[i - W] > level && A[i + W] > level) h[i] = (o[i] * 4 + o[i - 1] + o[i + 1] + o[i - W] + o[i + W]) / 8; }
  const pos = [], idx = [], F = new Map(), side = [], on = i => A[i] > level, V = (k, x, y, z) => { if (F.has(k)) return F.get(k); const [X, Y] = map(x, y), id = pos.length / 3; pos.push(X, Y, hz + z * unit, X, Y, -hz - z * unit); F.set(k, id); return id; };
  for (let y = 0; y < H - 1; y++) for (let x = 0; x < W - 1; x++) {
    const C = [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]], P = [];
    for (let q = 0; q < 4; q++) { const [x0, y0] = C[q], [x1, y1] = C[(q + 1) % 4], k0 = y0 * W + x0, k1 = y1 * W + x1; if (on(k0)) P.push([V(k0, x0, y0, h[k0]), 0]); if (on(k0) !== on(k1)) { const t = min(.98, max(.02, (level - A[k0]) / (A[k1] - A[k0] || 1e-6))), v = x0 === x1; P.push([V(n + (min(y0, y1) * W + min(x0, x1)) * 2 + (v ? 1 : 0), x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, 0), 1]); } }
    if (P.length < 3) continue; for (let q = 1; q < P.length - 1; q++) idx.push(P[0][0], P[q + 1][0], P[q][0], P[0][0] + 1, P[q][0] + 1, P[q + 1][0] + 1);
    for (let q = 0; q < P.length; q++) { const a = P[q], c = P[(q + 1) % P.length]; if (a[1] && c[1]) side.push([a[0], c[0]]); }
  }
  const g0 = make(pos, null, new Float32Array(pos.length / 3 * 2), idx); g0.computeVertexNormals(); const N = Array.from(g0.attributes.normal.array), uv = []; if (round) for (let k = 0; k < 4; k++) { const o = N.slice(), s = new Float32Array(N.length); for (let i = 0; i < idx.length; i += 3) for (let e = 0; e < 3; e++) { const p = idx[i + e] * 3, q = idx[i + (e + 1) % 3] * 3; for (let c = 0; c < 3; c++) { s[p + c] += o[q + c]; s[q + c] += o[p + c]; } } for (let i = 0; i < N.length; i += 3) { const x = o[i] * 2 + s[i], y = o[i + 1] * 2 + s[i + 1], z = o[i + 2] * 2 + s[i + 2], l = hypot(x, y, z) || 1; N[i] = x / l; N[i + 1] = y / l; N[i + 2] = z / l; } } for (let i = 0; i < pos.length; i += 3) uv.push(pos[i] / TILE, pos[i + 1] / TILE);
  const E = new Map(), wall = i => { if (E.has(i)) return E.get(i); const l = hypot(N[i * 3], N[i * 3 + 1]) || 1, x = N[i * 3] / l, y = N[i * 3 + 1] / l, id = pos.length / 3; for (const j of [i, i + 1]) { if (round) { N[j * 3] = x; N[j * 3 + 1] = y; N[j * 3 + 2] = 0; } pos.push(pos[j * 3], pos[j * 3 + 1], pos[j * 3 + 2]); N.push(x, y, 0); abs(x) > abs(y) ? uv.push(pos[j * 3 + 2] / TILE, pos[j * 3 + 1] / TILE) : uv.push(pos[j * 3] / TILE, pos[j * 3 + 2] / TILE); } E.set(i, id); return id; };
  for (const [a, c] of side) { const p = wall(a), q = wall(c); idx.push(p, q, q + 1, p, q + 1, p + 1); }
  const g = make(pos, null, uv, idx); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); return g;
}
// 캔버스에 그린 그림의 농도 격자
export function coverage(W, H, draw) { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = g.strokeStyle = '#000'; draw(g); const d = g.getImageData(0, 0, W, H).data, A = new Float32Array(W * H); for (let i = 0; i < A.length; i++) A[i] = d[i * 4 + 3] / 255; return A; }
