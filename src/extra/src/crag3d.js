// 바위 벼랑 결: 어긋난 덩어리로 갈라진 면(crack)과 책을 쌓은 듯한 켜(layers)
import { BufferAttribute, BufferGeometry } from 'three';
import { wob } from './geo3d.js';
import { clamp } from './kit3d.js';
import { land } from './rework3d13.js';
import { hypot } from './fast.js';
const { sin, abs, floor, min, max, sqrt } = Math;
export const hash = (a, b = 0) => abs(sin(a * 127.1 + b * 311.7) * 43758.5) % 1;
const cell = (x, y, k, t) => { const u = x / k + .7 * wob(y * .4 / k, x * .25 / k, 4), i = floor(u), v = y / (k * t) + .8 * wob(x * .45 / k, y * .25 / k, 4) + hash(i, 3), j = floor(v); return [hash(i, j), min(min(u - i, i + 1 - u) * k, min(v - j, j + 1 - v) * k * t)]; };
/** 갈라진 덩어리: [튀어나온 깊이, 큰 덩어리 값, 작은 덩어리 값, 틈까지 가까움 0~1]. k 큰 덩어리 폭(m) */
export const crack = (x, y, k = 6, t = 1.7) => { const [a, e] = cell(x, y, k, t), [b, g] = cell(x + 40, y + 9, k * .4, t); return [k * (.43 * a + .16 * b + .13 * wob(x * 1.2 / k, y * .6 / k, 4) - .11 * (1 - clamp(e / (.065 * k))) - .05 * (1 - clamp(g / (.04 * k)))), a, b, min(e / (.08 * k), g / (.05 * k), 1)]; };
/** 얇은 켜: [튀어나온 깊이, 켜 값, 켜 사이 틈 0~1]. h 켜 두께(m) */
export const layers = (x, y, h = 1) => { const q = y / h + .35 * wob(x * .05 / h, y * .05 / h, 4), i = floor(q), k = q - i, a = hash(i), w = hash(i, floor(x / (h * 5) + a * 9 + .5 * wob(y, x * .3, 3))); return [h * ((k < .14 ? k / .14 : 1) * (.35 + .9 * a + .35 * w) + .12 * wob(x * 1.3 / h, y * 1.3 / h, 3)), a * .7 + w * .3, clamp(k / .16)]; };
// ───── 높이로 만든 땅의 벼랑만 촘촘히 다시 나눠 갈라진 바위 면을 입힘 ─────
const near = (v, f) => min(v - f, f + 1 - v);
const cell3 = (x, y, z, n, k, t) => { const u = x / k + .7 * wob(y * .4 / k, z * .25 / k, 4), w = z / k + .7 * wob(y * .35 / k + 5, x * .25 / k, 4), i = floor(u), l = floor(w), v = y / (k * t) + .8 * wob((x + z) * .4 / k, y * .25 / k, 4) + hash(i * 7 + l, 3), j = floor(v); return [hash(i * 13 + l * 57, j), min(near(u, i) * k / (1.06 - n[0] * n[0]), near(w, l) * k / (1.06 - n[2] * n[2]), near(v, j) * k * t)]; };
/** land와 같은 값에 {k 덩어리 폭, t 세로 비, m 잘게 나눌 수, s0·s1 벼랑으로 볼 기울기, d 깊이 배율, ok(x,y,z)}를 더함 */
export const cliffs = (put, H, X, Z0, Z1, B, pick, nx, nz, { k = 6, t = 1.6, m = 3, s0 = 1.1, s1 = 1.2, d = 1, shade = 1, ok = () => 1, cap = 330000 } = {}, slot = 'ground', side) => {
  land(put, H, X, Z0, Z1, B, pick, nx, nz, slot, side);
  const sx = X * 2 / nx, sz = (Z1 - Z0) / nz, e = min(sx, sz) * .8, cells = [], slope = (x, z) => { const a = (H(x + e, z) - H(x - e, z)) / e / 2, b = (H(x, z + e) - H(x, z - e)) / e / 2; return [a, b, hypot(a, b)]; };
  const S = new Float32Array((nx + 1) * (nz + 1)); for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) S[j * (nx + 1) + i] = slope(-X + i * sx, Z0 + j * sz)[2];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const q = j * (nx + 1) + i; if (max(S[q], S[q + 1], S[q + nx + 1], S[q + nx + 2]) > s0) cells.push([i, j]); }
  while (m > 1 && cells.length * m * m * 2 > cap) m--; const n = cells.length * m * m * 6, P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2), C = new Float32Array(n * 3), memo = new Map(); let o = 0;
  const pt = (I, J) => { const id = J * (nx * m + 1) + I; let v = memo.get(id); if (v) return v; const x = -X + I * sx / m, z = Z0 + J * sz / m, [a, b, s] = slope(x, z), L = sqrt(1 + s * s), nn = [-a / L, 1 / L, -b / L], y = H(x, z), h = s || 1, hn = [-a / h, 0, -b / h], w = clamp((s - s0) / s1) * clamp((X - abs(x)) / k) * clamp(min(z - Z0, Z1 - z) / k) * ok(x, y, z), [A, ea] = cell3(x, y, z, hn, k, t), [D, eb] = cell3(x + 40, y + 9, z + 17, hn, k * .4, t), cr = min(ea / (.08 * k), eb / (.05 * k), 1), dp = w * d * k * (.4 * A + .15 * D - .1 * (1 - clamp(ea / (.065 * k))) - .05 * (1 - clamp(eb / (.04 * k)))) + .015 * k * clamp(w * 3) - .02 * k * (w > 0 ? 0 : 1), f = 1 + w * shade * ((.76 + .24 * A + .16 * D) * (.5 + .5 * cr) - 1); v = [x + hn[0] * dp, y + .15 * dp, z + hn[2] * dp, pick(x, y, z, nn[1]).map(q => q * f), (x * abs(hn[2]) + z * abs(hn[0])) / 6, y / 6]; memo.set(id, v); return v; };
  const tri = (a, b, c) => { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]; let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const l = hypot(x, y, z) || 1; for (const q of [a, b, c]) { P.set([q[0], q[1], q[2]], o * 3); N.set([x / l, y / l, z / l], o * 3); C.set(q[3], o * 3); U.set([q[4], q[5]], o * 2); o++; } };
  for (const [i, j] of cells) for (let b = 0; b < m; b++) for (let a = 0; a < m; a++) { const I = i * m + a, J = j * m + b, p0 = pt(I, J), p1 = pt(I + 1, J), p2 = pt(I, J + 1), p3 = pt(I + 1, J + 1); tri(p0, p2, p1); tri(p1, p2, p3); }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(P, 3)); g.setAttribute('normal', new BufferAttribute(N, 3)); g.setAttribute('uv', new BufferAttribute(U, 2)); g.setAttribute('color', new BufferAttribute(C, 3)); put(slot, g);
};
