// 배를 짓는 도구: 선체 곡면, 갑판, 뱃전, 난간, 창 줄, 닻, 구명정. 뱃머리는 +z, 단위는 화면에 맞춘 크기
import * as THREE from 'three';
import { sheet, sweep as sweep0, tube, rbox, cyl, lathe, rrect, extrude, poly } from './geo3d.js';
import { mix, clamp, ease, move, many, rods, rnd, tint } from './kit3d.js';
import { set, egg } from './food3d.js';
import { hypot } from './fast.js';
import { add as put, L8, torus } from './tech3d.js';
import { TAU, H } from './pro-kit.js';
import { strokeText } from './strokes.js';
const { sin, cos, PI, max, min, abs, sqrt, pow, floor, atan2 } = Math;
export const sweep = (P, f, o) => sweep0(P, t => { const r = f(t); return Array.isArray(r) ? r : [r, r]; }, o);
export const SHIP_GROUP = '배·선박';
export const add = (id, ...a) => put('ship_' + id, SHIP_GROUP, ...a);
// 선체 모양: 자리 z와 높이 y에서의 반폭 hb를 돌려줌
export function hullOf({ L, B, D, sheer = () => 0, bow = [6, 1.4], stern = [5, 1.6], ent = [.42, .30], run = [.40, .22], full = [1.15, .62], aft = [1, .7], tr = .8, trAt = [.35, .8], bil = .35, flat = .35, sec, flare = .4, back = 0, bw = 0 }) {
  const dk = z => D + sheer(clamp(z / (L / 2), -1, 1)), T = y => y / D, zf = y => { const t = T(y); return L / 2 + (t < 1 ? -bow[0] * pow(1 - max(0, t), bow[1]) : (y - D) * flare); }, za = y => { const t = clamp(T(y)); return -L / 2 + stern[0] * pow(1 - t, stern[1]) - max(0, y - D) * back; };
  const hb = (z, y) => { const t = clamp(T(y), 0, 1.25), q = min(1, t), f = clamp((zf(y) - z) / (L * mix(ent[0], ent[1], q))), a = clamp((z - za(y)) / (L * mix(run[0], run[1], q))), trn = tr * ease((t - trAt[0]) / (trAt[1] - trAt[0])), F0 = pow(sin(f * H), mix(full[0], full[1], q)), F = bw + (1 - bw) * F0, A = trn + (1 - trn) * pow(sin(a * H), mix(aft[0], aft[1], q)); let s = sec ? sec(t, f, a) : t < bil ? flat + (1 - flat) * sqrt(max(0, 1 - pow(1 - t / bil, 2))) : 1; return B / 2 * F * A * s; };
  const Z = (u, y) => { const c = mix(u, .5 - .5 * cos(u * PI), .75); return mix(za(y), zf(y), c); }, Y = y => typeof y === 'function' ? y : () => y;
  // 높이 y0~y1 사이의 옆면. o만큼 바깥으로, inside면 안쪽을 봄
  const side = (y0, y1, { nu = 150, nv = 14, o = 0, inside = false, ends = true, from = 0, to = 1, su = 8, sv = 1.5 } = {}) => { const a = Y(y0), b = Y(y1), P = (s, u, v) => { let y = mix(a(0), b(0), v), z = 0; for (let i = 0; i < 3; i++) { z = Z(mix(from, to, u), y); y = mix(a(z), b(z), v); } return [s * max(0, hb(z, y) + (typeof o === 'function' ? o(v) : o)), y, z]; }, R = [1, -1].map(s => sheet(nu, nv, (u, v) => P(s, u, v), { flip: (s > 0) !== inside, su, sv })); if (ends && !from) R.push(sheet(16, nv, (u, v) => { const p = P(1, 0, v); return [mix(-p[0], p[0], u), p[1], p[2] + (inside ? .12 : 0)]; }, { flip: !inside, su: 1, sv })); if (bw && ends && to === 1) R.push(sheet(16, nv, (u, v) => { const p = P(1, 1, v); return [mix(-p[0], p[0], u), p[1], p[2] - (inside ? .12 : 0)]; }, { flip: inside, su: 1, sv })); return R; };
  const bottom = (o = 0) => sheet(16, 120, (u, v) => { const z = Z(v, 0); return [(u - .5) * 2 * max(0, hb(z, 0) + o), 0, z]; }, { flip: false });
  const deck = (y, { o = -.12, from = 0, to = 1, camber = .08, n = 20, m = 130, su = 3, sv = 14 } = {}) => { const f = Y(y); return sheet(n, m, (u, v) => { let yy = f(0), z = 0; for (let i = 0; i < 3; i++) { z = Z(mix(from, to, v), yy); yy = f(z); } const w = max(0, hb(z, yy) + o); return [(u - .5) * 2 * w, yy + camber * (1 - pow(u * 2 - 1, 2)), z]; }, { flip: true, su, sv }); };
  const at = (z, y, s = 1, o = 0) => { const e = .05, h = hb(z, y), dz = (hb(z + e, y) - hb(z - e, y)) / (2 * e), dy = (hb(z, y + e) - hb(z, y - e)) / (2 * e), l = hypot(1, dz, dy), n = [s / l, -dy / l, -dz / l]; return { p: [s * h + n[0] * o, y + n[1] * o, z + n[2] * o], n, yaw: atan2(n[0], n[2]) }; };
  // 가장자리를 따라가는 점들: 한쪽 뒤에서 뱃머리를 돌아 다른 쪽으로
  const edge = (y, { o = 0, n = 90, z0 = -1e9, z1 = 1e9, s } = {}) => { const f = Y(y), one = q => Array.from({ length: n + 1 }, (_, i) => { let yy = f(0), z = 0; for (let k = 0; k < 3; k++) { const a = max(z0, za(yy)), b = min(z1, zf(yy)); z = mix(a, b, 1 - pow(1 - i / n, 1.6)); yy = f(z); } return [q * max(0, hb(z, yy) + o), yy, z]; }); if (s) return one(s); const a = one(1), b = one(-1).reverse(); return z1 < 1e8 ? null : [...a.slice(0, -1), [0, a.at(-1)[1], a.at(-1)[2] + max(0, o)], ...b.slice(1)]; };
  return { L, B, D, dk, zf, za, hb, side, bottom, deck, at, edge };
}
// 난간: 점들을 따라 기둥과 가로줄
export const rail = (pts, { h = .9, step = 1.2, lines = 3, r = .035, top = .05 } = {}) => { const C = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'centripetal'), n = max(2, Math.round(C.getLength() / step)), P = C.getSpacedPoints(n), L = P.map(p => [[p.x, p.y, p.z], [p.x, p.y + h, p.z], r]), Q = C.getSpacedPoints(n * 3); for (let k = 1; k <= lines; k++) for (let i = 0; i < Q.length - 1; i++) L.push([[Q[i].x, Q[i].y + h * k / lines, Q[i].z], [Q[i + 1].x, Q[i + 1].y + h * k / lines, Q[i + 1].z], k === lines ? top : r * .7]); return rods(L, 6); };
// 평면 외곽선(점: 오른쪽 x, 앞쪽 z)을 세운 덩어리. y는 바닥
export const plan = (w, d, r, zc = 0) => rrect(w, d, r, 0, zc);
// 넓이가 없는 면을 걷어 내고 빈 법선을 채움: 검은 점이 생기지 않게
const tidy = g => { if (g.index) g = g.toNonIndexed(); const P = g.attributes.position.array, N = g.attributes.normal.array, U = g.attributes.uv.array, p = [], n = [], u = []; for (let i = 0; i < P.length; i += 9) { const ax = P[i + 3] - P[i], ay = P[i + 4] - P[i + 1], az = P[i + 5] - P[i + 2], bx = P[i + 6] - P[i], by = P[i + 7] - P[i + 1], bz = P[i + 8] - P[i + 2], x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, l = hypot(x, y, z); if (!(l > 1e-7)) continue; for (let j = 0; j < 9; j++) p.push(P[i + j]); for (let v = 0; v < 3; v++) { const a = N[i + v * 3], b = N[i + v * 3 + 1], c = N[i + v * 3 + 2], q = hypot(a, b, c), ok = q > .5 && (a * x + b * y + c * z) / l > .05; n.push(ok ? a : x / l, ok ? b : y / l, ok ? c : z / l); } for (let j = 0; j < 6; j++) u.push(U[i / 9 * 6 + j]); } const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); o.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); return o; };
// 외곽선 크기를 지키며 모서리만 둥글린 덩어리: 모따기만큼 안으로 줄여 창과 문이 벽면에 바로 붙음
export const block = (shape, y, h, b = .08) => { b = min(b, h * .4); const P = loopOf(shape, 0, -b, 220), s = new THREE.Shape(P.map(q => new THREE.Vector2(q[0], q[2]))); for (const H0 of shape.holes || []) s.holes.push(H0); const g = extrude(s, h, b, { steps: 16 }); g.rotateX(H); g.translate(0, y + h / 2, 0); return tidy(g); };
// 외곽선을 따라 고르게 놓은 자리와 방향: many에 바로 씀. keep으로 앞·옆만 고름
export const ringOf = (shape, y, step, { o = .02, keep = () => true, off = 0, size = [1, 1, 1] } = {}) => { const P = shape.getSpacedPoints(600), n = P.length - 1, len = shape.getLength(), m = floor(len / step), R = []; for (let i = 0; i < m; i++) { const t = ((i + off) / m) % 1 * n, k = floor(t), a = P[k], b = P[(k + 1) % n], c = P[max(0, k - 2)], d = P[min(n, k + 3)], x = mix(a.x, b.x, t - k), z = mix(a.y, b.y, t - k), dx = d.x - c.x, dz = d.y - c.y, l = hypot(dx, dz) || 1, nx = dz / l, nz = -dx / l; if (!keep(x, z, nx, nz)) continue; R.push([[x + nx * o, y, z + nz * o], [0, atan2(nx, nz), 0], size]); } return R; };
export const pane = (w, h, t = .06) => move(rbox(w, h, t, min(.06, h * .2), 2), 0, -h / 2, 0);
export const loopOf = (shape, y, o = 0, n = 160) => { const P = shape.getSpacedPoints(n), m = P.length - 1; return P.slice(0, m).map((p, i) => { const a = P[(i + m - 1) % m], b = P[(i + 1) % m], dx = b.x - a.x, dz = b.y - a.y, l = hypot(dx, dz) || 1; return [p.x + dz / l * o, y, p.y - dx / l * o]; }); };
// 선체 글자: 옆면에 맞춰 붙임
export const letters = (Hl, str, size, r, z, y, s, gap = .8) => { const W = str.length * size * gap; return [...str].flatMap((c, i) => { if (c === ' ') return []; const zz = z - s * ((i + .5) * size * gap - W / 2) * 1, q = Hl.at(zz, y, s, .03), pitch = Math.asin(clamp(-q.n[1], -1, 1)); return strokeText(c, size, r, gap).map(g => set([['a', move(g.scale(1, 1, .4), 0, -size / 2, 0)]], q.p, [pitch, q.yaw, 0])[0][1]); }); };
// 앞뒤가 기운 층. 앞면은 f, 뒷면은 r만큼 높이에 따라 안으로 물러남. y0는 기울기를 재는 바닥
export const tier = (shape, y, h, { f = .5, r = 0, sx = 0, b = .1, y0 = y } = {}) => { const g = block(shape, y, h, b), P = g.attributes.position; g.computeBoundingBox(); const { min: a, max: c } = g.boundingBox; for (let i = 0; i < P.count; i++) { const t = (P.getZ(i) - a.z) / (c.z - a.z), d = P.getY(i) - y0; P.setZ(i, P.getZ(i) - d * (t > .5 ? f * (t - .5) * 2 : -r * (.5 - t) * 2)); if (sx) P.setX(i, P.getX(i) * (1 - sx * d)); } g.computeVertexNormals(); return tidy(g); };
export const grow = (shape, o) => new THREE.Shape(loopOf(shape, 0, o, 200).map(q => new THREE.Vector2(q[0], q[2])));
// 앞은 둥글고 뒤는 각진 평면
export const nose = (w, a, b, r, k = .62) => { const h = new THREE.Shape(), x = w / 2; h.moveTo(-x + .3, a); h.lineTo(x - .3, a); h.quadraticCurveTo(x, a, x, a + .3); h.lineTo(x, b - r); h.bezierCurveTo(x, b - r * .3, x * k, b, 0, b); h.bezierCurveTo(-x * k, b, -x, b - r * .3, -x, b - r); h.lineTo(-x, a + .3); h.quadraticCurveTo(-x, a, -x + .3, a); return h; };
// 나뭇결 방향 돌리기
export const grain = (g, a = 1, b = 1) => { const U = g.attributes.uv; for (let i = 0; i < U.count; i++) { const x = U.getX(i); U.setXY(i, U.getY(i) * a, x * b); } return g; };
// 앞뒤 막이판: 가로 널처럼 나뭇결을 눕힘
export const flatWood = g => { const P = g.attributes.position, U = g.attributes.uv; for (let i = 0; i < U.count; i++) U.setXY(i, P.getY(i) * .16, P.getX(i) * .07); return g; };
// 널을 겹쳐 붙인 옆면: 위 널이 아래 널 위로 th만큼 튀어나옴
export const strakes = (S, y0, y1, n, th, o = {}) => { const a = typeof y0 === 'function' ? y0 : () => y0, b = typeof y1 === 'function' ? y1 : () => y1, Y = i => z => mix(a(z), b(z), i / n), R = []; for (let i = 0; i < n; i++) { R.push(...S.side(Y(i), Y(i + 1), { nv: 2, ends: false, su: 5, sv: .25, ...o, o: v => th * (1 - v) + (o.o || 0) }).map((g, j) => { const U = g.attributes.uv; for (let q = 0; q < U.count; q++) U.setXY(q, U.getX(q) + i * .37 + j * .5, U.getY(q) + i * .31); return grain(g); })); R.push(...S.side(Y(i), Y(i), { nv: 1, ends: false, ...o, o: v => th * v + (o.o || 0) })); } return R; };
// 앞뒤 양면 천
export const cloth = (f, nu = 30, nv = 24, o = {}) => [sheet(nu, nv, f, { su: 6, sv: 6, ...o }), sheet(nu, nv, f, { su: 6, sv: 6, ...o, flip: !o.flip })];
// 닻
export const anchor = (k = 1) => [['anchor', rods([[[0, 1.1 * k, 0], [0, -.7 * k, 0], .10 * k], [[-.5 * k, .75 * k, 0], [.5 * k, .75 * k, 0], .07 * k]], 10)], ['anchor', tube([[-.75 * k, -.1 * k, .12 * k], [-.55 * k, -.6 * k, .06 * k], [0, -.85 * k, 0], [.55 * k, -.6 * k, .06 * k], [.75 * k, -.1 * k, .12 * k]], .11 * k, { n: 40, seg: 8 })], ['anchor', move(torus(.16 * k, .05 * k, 20, 8), 0, 1.25 * k, 0)]];
// 덮개 달린 구명정: 길이 l, 앞은 +z
export const lifeboat = (l, body = 'boat', roof = 'boat', dark = 'win') => { const w = l * .17, h = l * .16, f = (y0, y1, k) => sheet(40, 12, (u, v) => { const a = u * TAU, y = mix(y0, y1, v), e = y < 0 ? sqrt(max(0, 1 - pow(-y / h, 2.4))) : pow(max(0, 1 - pow(y / (h * 1.05), 2.6)), .5); return [sin(a) * w * pow(e, .8) * k, y, Math.sign(cos(a)) * pow(abs(cos(a)), .72) * l / 2 * pow(e, .32)]; }, { closeU: true, flip: false }); return [[body, f(-h, 0, 1)], [roof, f(0, h * 1.05, .96)], [dark, many(rbox(.05, h * .26, l * .07, .02, 1), [1, -1].flatMap(s => [-.24, -.08, .08, .24].map(z => [[s * w * .86, h * .30, z * l], [0, 0, 0], 1])))], [body, torus(1, .035, 60, 6).scale(w * 1.02, 1, l / 2 * 1.01)]]; };
// 돛대 위 막대 레이더와 등
export const radar = (w, key = 'house') => [[key, cyl(w * .10, w * .22, .02, 16)], [key, move(rbox(w, w * .10, w * .12, .03, 2), 0, w * .22, 0)]];
// 타이어 방충재
export const tyre = (r, k = 'rubber') => [k, torus(r, r * .36, 30, 12).rotateX(H)];
export const coil = (r, n, t) => tube(Array.from({ length: n * 28 + 1 }, (_, i) => { const a = i / 28 * TAU, q = r * (.35 + .65 * ((i / 28) % 1 + floor(i / 28) % 3) / 3); return [sin(a) * q, t + floor(i / 84) * t * 1.8, cos(a) * q]; }), t, { n: n * 34, seg: 7 });
// 프로펠러와 키
export const screw = (r, key = 'brass') => [[key, L8([[0, -.25 * r], [.2 * r, -.25 * r, .03], [.24 * r, .2 * r, .05], [0, .42 * r]], 24).rotateX(-H)], ...Array.from({ length: 4 }, (_, i) => [key, sheet(12, 14, (u, v) => { const q = v * r, w = (.10 + .42 * sin(PI * pow(v, .8))) * r * (u - .5) * 1.7, tw = mix(1.1, .45, v); return [cos(tw) * w, q + .1 * r, sin(tw) * w]; }).rotateZ(i * H)]), ...Array.from({ length: 4 }, (_, i) => [key, sheet(12, 14, (u, v) => { const q = v * r, w = (.10 + .42 * sin(PI * pow(v, .8))) * r * (u - .5) * 1.7, tw = mix(1.1, .45, v); return [cos(tw) * w, q + .1 * r, sin(tw) * w]; }, { flip: true }).rotateZ(i * H)])];
export { THREE, sheet, tube, rbox, cyl, lathe, rrect, extrude, poly, mix, clamp, ease, move, many, rods, rnd, tint, set, egg, hypot, L8, torus, TAU, H };
