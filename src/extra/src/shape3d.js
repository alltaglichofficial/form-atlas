// 완성된 모델의 크기·비율·모양 바꾸기. 원본 꼭짓점을 간직해 두고 매번 그 위에서 다시 계산
import { hypot } from './fast.js';
const { sin, cos, PI, max, min, abs, round, sqrt, floor, tan } = Math, rad = PI / 180;
const clamp = (v, a = 0, b = 1) => max(a, min(b, v)), ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };
export const SHAPE0 = { w: 100, h: 100, d: 100, taper: 0, twist: 0, side: 0, front: 0, flat: 0, puff: 0, head: 100, leg: 100, fat: 100 };
export const newShape = () => ({ ...SHAPE0 });
export const shaped = s => !!s && Object.keys(SHAPE0).some(k => s[k] !== SHAPE0[k]);
// [이름, 최소, 최대, 간격, 단위]
export const SIZE_ROWS = { w: ['너비', 30, 250, 1, '%'], h: ['높이', 30, 250, 1, '%'], d: ['깊이', 30, 250, 1, '%'] };
export const BODY_ROWS = { head: ['머리 크기', 60, 170, 1, '%'], leg: ['다리 길이', 50, 190, 1, '%'], fat: ['통통함', 70, 160, 1, '%'] };
export const FORM_ROWS = { taper: ['위쪽 굵기', -80, 80, 1, '%'], twist: ['비틀기', -180, 180, 1, '°'], side: ['옆으로 휘기', -120, 120, 1, '°'], front: ['앞뒤로 휘기', -90, 90, 1, '°'], flat: ['길이대로 굽히기', -160, 160, 1, '°'], puff: ['부풀리기', -60, 100, 1, '%'] };
export const SHAPE_PRESETS = [['그대로', {}], ['길쭉하게', { w: 82, d: 82, h: 135 }], ['납작하게', { w: 118, d: 118, h: 66 }], ['넓적하게', { w: 140 }], ['기울여 휘기', { side: 32 }], ['비틀기', { twist: 70 }]];
export const BODY_PRESETS = [['그대로', {}], ['아기처럼', { head: 138, leg: 72, fat: 112 }], ['통통하게', { fat: 134, leg: 88 }], ['날씬하게', { fat: 82, leg: 118, head: 94 }], ['다리 길게', { leg: 150 }], ['왕머리', { head: 160 }]];
const PROPS = new Set(['leaf', 'stalk', 'bark', 'wood', 'trunk', 'glass', 'water', 'peb', 'stem', 'bud', 'ten', 'mud', 'log', 'rock', 'branch', 'sand', 'grass', 'soil', 'perch', 'weed', 'web', 'prop', 'cushion', 'rug']);
const near = m => m.userData.slot;
// 전체 크기와 (동물이면) 머리·다리 자리 찾기
function measure(meshes, animal) {
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; let n = 0; for (const m of meshes) { const p = m.userData.p0; n += p.length / 3; for (let i = 0; i < p.length; i += 3) for (let k = 0; k < 3; k++) { const v = p[i + k]; if (v < lo[k]) lo[k] = v; if (v > hi[k]) hi[k] = v; } }
  const M = { lo, hi, n, c: lo.map((v, k) => (v + hi[k]) / 2), s: lo.map((v, k) => hi[k] - v || 1e-6) }, body = meshes.filter(m => !PROPS.has(near(m))), B = body.length ? body : meshes;
  // 가로로 긴 방향
  let sx = 0, sz = 0, k = 0, xx = 0, zz = 0, xz = 0, sy = 0; const step = max(1, floor(n / 60000)) * 3; for (const m of B) { const p = m.userData.p0; for (let i = 0; i < p.length; i += step) { sx += p[i]; sy += p[i + 1]; sz += p[i + 2]; k++; } } const cx = sx / k, cy = sy / k, cz = sz / k; for (const m of B) { const p = m.userData.p0; for (let i = 0; i < p.length; i += step) { const x = p[i] - cx, z = p[i + 2] - cz; xx += x * x; zz += z * z; xz += x * z; } }
  const a = .5 * Math.atan2(2 * xz, xx - zz), q = sqrt(((xx - zz) / 2) ** 2 + xz * xz), l1 = (xx + zz) / 2 + q, l2 = (xx + zz) / 2 - q; M.e = [cos(a), sin(a)]; M.round = sqrt(max(0, l2) / (l1 || 1)); M.m = [cx, cy, cz];
  let e0 = 1e9, e1 = -1e9; for (const m of meshes) { const p = m.userData.p0; for (let i = 0; i < p.length; i += 3) { const t = (p[i] - cx) * M.e[0] + (p[i + 2] - cz) * M.e[1]; if (t < e0) e0 = t; if (t > e1) e1 = t; } } M.len = [e0, e1];
  if (!animal) return M;
  let y0 = 1e9, y1 = -1e9; for (const m of B) { const p = m.userData.p0; for (let i = 1; i < p.length; i += 3) { if (p[i] < y0) y0 = p[i]; if (p[i] > y1) y1 = p[i]; } } M.y0 = y0; M.y1 = y1;
  const eye = meshes.find(m => near(m) === 'eye'); if (eye) {
    const p = eye.userData.p0, L = [1e9, 1e9, 1e9], H = [-1e9, -1e9, -1e9]; for (let i = 0; i < p.length; i += 3) for (let k = 0; k < 3; k++) { L[k] = min(L[k], p[i + k]); H[k] = max(H[k], p[i + k]); } const span = hypot(H[0] - L[0], H[2] - L[2]), size = max(...M.s), R = clamp(span * .72, size * .07, size * .24), c = L.map((v, k) => (v + H[k]) / 2); let v = [c[0] - cx, c[1] - cy, c[2] - cz]; const l = hypot(...v) || 1; v = v.map(t => t / l); if (l > R * .5) M.headAt = { a: v, R, neck: c.map((t, k) => t - v[k] * R * 1.25) };
  }
  // 아래쪽에서 단면이 좁은 구간 = 다리
  const N = 40, G = 26, set = Array.from({ length: N }, () => new Set()); for (const m of B) { const p = m.userData.p0; for (let i = 0; i < p.length; i += 9) { const j = min(N - 1, floor((p[i + 1] - y0) / (y1 - y0) * N)); set[j].add(floor((p[i] - lo[0]) / M.s[0] * G) * 100 + floor((p[i + 2] - lo[2]) / M.s[2] * G)); } } const top = max(...set.map(s => s.size)); let j = 0; while (j < N && set[j].size < top * .48) j++; const f = j / N; if (f > .1 && f < .8) M.legTop = y0 + (y1 - y0) * f * .96; return M;
}
// 부풀리기용: 겹친 꼭짓점의 방향을 하나로 모아 틈이 벌어지지 않게 함
function joined(m, unit) { if (m.userData.nj) return m.userData.nj; const p = m.userData.p0, n = m.userData.n0, id = new Map(), N = p.length / 3, to = new Int32Array(N), sum = [], q = 3000 / unit; for (let i = 0; i < N; i++) { const k = round(p[i * 3] * q) + ',' + round(p[i * 3 + 1] * q) + ',' + round(p[i * 3 + 2] * q); let j = id.get(k); if (j == null) { j = sum.length; id.set(k, j); sum.push([0, 0, 0]); } to[i] = j; const s = sum[j]; s[0] += n[i * 3]; s[1] += n[i * 3 + 1]; s[2] += n[i * 3 + 2]; } const out = new Float32Array(p.length); for (const s of sum) { const l = hypot(...s); if (l > 1e-4) { s[0] /= l; s[1] /= l; s[2] /= l; } } for (let i = 0; i < N; i++) out.set(sum[to[i]], i * 3); return m.userData.nj = out; }
export function keep(meshes, animal) { if (!meshes._m) { for (const m of meshes) { m.userData.p0 = m.geometry.attributes.position.array.slice(); m.userData.n0 = m.geometry.attributes.normal.array.slice(); } meshes._m = measure(meshes, animal); } return meshes._m; }
// quick: 끄는 동안은 자리만 옮기고, 멈추면 빛 받는 방향까지 정확히
export function reshape(meshes, s, animal, quick = false) {
  const M = keep(meshes, animal), { lo, c, m: C, e } = M, H = M.s[1] * s.h / 100, kw = s.w / 100, kh = s.h / 100, kd = s.d / 100, tw = s.twist * rad, A = s.side * rad, F = s.front * rad, L = (M.len[1] - M.len[0]), Q = s.flat * rad, tp = s.taper / 100, hd = s.head / 100 - 1, fat = s.fat / 100 - 1, long = 1 + fat * M.round * M.round, wide = 1 + fat, hh = M.headAt, lg = s.leg / 100, T = M.legTop;
  const mid = (M.len[0] + M.len[1]) / 2, out = [0, 0, 0], body = animal && (hd || fat || lg !== 1);
  const D = (x, y, z) => {
    if (body) {
      let w = 0, dx, dy, dz, perp; if (hh) { dx = x - hh.neck[0]; dy = y - hh.neck[1]; dz = z - hh.neck[2]; const t = dx * hh.a[0] + dy * hh.a[1] + dz * hh.a[2]; perp = sqrt(max(0, dx * dx + dy * dy + dz * dz - t * t)); w = ease((t / hh.R + .55) / 1.1) * (1 - ease((perp / hh.R - 2.6) / 1.6)); }
      let X = x, Y = y, Z = z; if (fat) { const f = (1 - w) * (T ? .35 + .65 * ease((y - M.y0) / (T - M.y0) - .35) : 1), u = (x - C[0]) * e[0] + (z - C[2]) * e[1], v = -(x - C[0]) * e[1] + (z - C[2]) * e[0], U = u * (1 + (long - 1) * f), V = v * (1 + (wide - 1) * f); X = C[0] + U * e[0] - V * e[1]; Z = C[2] + U * e[1] + V * e[0]; if (T && y > T) Y = y + (y - (T + M.y1) / 2) * fat * .3 * (1 - w); }
      if (hd && w) { X += dx * hd * w; Y += dy * hd * w; Z += dz * hd * w; }
      if (T && lg !== 1) { const k = clamp((Y - M.y0) / (T - M.y0)); if (Y > M.y0) Y += (T - M.y0) * (lg - 1) * k; } x = X; y = Y; z = Z;
    }
    x = (x - c[0]) * kw; y = (y - lo[1]) * kh; z = (z - c[2]) * kd; const t = y / H;
    if (tp) { const k = max(.08, 1 + tp * (t * 2 - 1) * .9); x *= k; z *= k; } if (tw) { const a = tw * (t - .0), q = cos(a), r = sin(a), X = x * q + z * r; z = -x * r + z * q; x = X; }
    if (Q) { const ux = e[0], uz = e[1], u = x * ux + z * uz, v = -x * uz + z * ux, k = kw * abs(ux) + kd * abs(uz), R = L * k / Q, f = u / R, U = (R - v) * sin(f), V = R - (R - v) * cos(f); x = U * ux - V * uz; z = U * uz + V * ux; }
    if (A) { const R = H / A, f = y / R, X = R - (R - x) * cos(f); y = (R - x) * sin(f); x = X; } if (F) { const R = H / F, f = y / R, Z = R - (R - z) * cos(f); y = (R - z) * sin(f); z = Z; }
    out[0] = x; out[1] = y; out[2] = z;
  };
  const h = max(...M.s) * 2e-4, plain = !body && !tp && !tw && !A && !F && !Q, un = min(...M.s), puff = s.puff / 100 * min(un * .22, max(...M.s) * .08);
  for (const m of meshes) {
    const p = m.userData.p0, n = m.userData.n0, P = m.geometry.attributes.position.array, N = m.geometry.attributes.normal.array, j = puff && !m.material.userData?.decal ? joined(m, max(...M.s)) : null;
    for (let i = 0; i < p.length; i += 3) {
      let x = p[i], y = p[i + 1], z = p[i + 2]; const a = n[i], b = n[i + 1], q = n[i + 2]; if (j) { x += j[i] * puff; y += j[i + 1] * puff; z += j[i + 2] * puff; } D(x, y, z); const X = out[0], Y = out[1], Z = out[2]; P[i] = X; P[i + 1] = Y; P[i + 2] = Z; if (quick && !plain) continue;
      let u, v, w; if (plain) { u = a / kw; v = b / kh; w = q / kd; } else { // 면 위의 두 방향을 조금씩 움직여 새 방향을 구함
        let tx, ty, tz; if (abs(a) < .7) { tx = 0; ty = q; tz = -b; } else { tx = -q; ty = 0; tz = a; } const l = hypot(tx, ty, tz) || 1; tx /= l; ty /= l; tz /= l; const bx = b * tz - q * ty, by = q * tx - a * tz, bz = a * ty - b * tx; D(x + tx * h, y + ty * h, z + tz * h); const e1 = out[0] - X, e2 = out[1] - Y, e3 = out[2] - Z; D(x + bx * h, y + by * h, z + bz * h); const f1 = out[0] - X, f2 = out[1] - Y, f3 = out[2] - Z; u = e2 * f3 - e3 * f2; v = e3 * f1 - e1 * f3; w = e1 * f2 - e2 * f1; }
      const l = hypot(u, v, w) || 1; N[i] = u / l; N[i + 1] = v / l; N[i + 2] = w / l;
    }
    m.geometry.attributes.position.needsUpdate = m.geometry.attributes.normal.needsUpdate = true; m.geometry.boundingBox = m.geometry.boundingSphere = null;
  }
  return M;
}
