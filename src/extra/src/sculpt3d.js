// 단계별 조각: 비율표(ref) → 블록 → 자세 → 점토 → 조각 → 털
// 각 단계가 앞 단계의 관절을 그대로 물려받아 점점 자세해짐. 머리 길이 = 12칸
import * as THREE from 'three';
import { rnd, mix, clamp, tint, carve } from './kit3d.js';
import { sheet, wob } from './geo3d.js';
import { pipe } from './food3d.js';
import { curveOf } from './tool3d.js';
import { addZoo as add, ell as ell0, cap as cap0, less as less0, mir as mir0, on, pose, pelt, calm, ss, V } from './zoo3d.js';
import { whole } from './zoo3d2.js';
import { eyes } from './zoo3d3.js';
import { near0 } from './breed3d.js';
import { FARM_GROUP } from './wild3d.js';
import { hypot } from './fast.js';
const { sin, cos, abs, max, min, floor, pow, PI, exp } = Math, TAU = PI * 2;
// 조각마다 감싸는 공(c, R)을 달아 두고, 멀어서 영향이 없으면 계산을 건너뜀 (모양은 그대로)
const tag = (f, c, R, m) => { f.c = c; f.R = R; f.m = m; return f; }, ell = (...a) => tag(ell0(...a), a.slice(0, 3), max(a[3], a[4], a[5])), cap = (a, b, r, s = r) => tag(cap0(a, b, r, s), a.map((v, i) => (v + b[i]) / 2), hypot(...a.map((v, i) => v - b[i])) / 2 + max(r, s)), mir = f => tag(mir0(f), f.c, f.R, 1);
const far = (f, x, y, z) => f.c ? (hypot((f.m ? abs(x) : x) - f.c[0], y - f.c[1], z - f.c[2]) - f.R) * .7 : -1e9;
const join = (...L) => (x, y, z) => { let d = L[0][0](x, y, z); for (let i = 1; i < L.length; i++) { const [f, k] = L[i]; if (far(f, x, y, z) > d + k) continue; const v = f(x, y, z), h = max(0, k - abs(d - v)) / k; d = min(d, v) - h * h * k * .25; } return d; };
const less = (f, g, k = .3) => tag((x, y, z) => { const d = f(x, y, z); if (far(g, x, y, z) > k - d) return d; const v = g(x, y, z), h = max(0, k - abs(d + v)) / k; return -(min(-d, v) - h * h * k * .25); }, f.c, f.R, f.m);

/* 1 block.snap(ref): 뼈 하나를 상자 하나로. [이름, 시작, 끝, 굵기, 끝 굵기, 폭 비율] */
export const block = (bones, k = .92) => bones.map(([, a, b, r, s = r, w = 1]) => { const d = b.map((v, i) => v - a[i]), l = hypot(...d), g = new THREE.BoxGeometry((r + s) * w * k, l + min(r, s) * .7, (r + s) * k, 1, 1, 1), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...d).normalize()); return g.applyQuaternion(q).translate(...a.map((v, i) => (v + b[i]) / 2)); });
/* 2 pose.match: 관절마다 각도를 주고, 발은 다시 바닥 높이로 */
export const limb = (P, ang, lift = 0) => { const L = P.map(p => [...p]), y0 = P[P.length - 1][1]; ang.forEach((t, i) => { if (!t) return; const [, cy, cz] = L[i], c = cos(t), s = sin(t); for (let j = i + 1; j < L.length; j++) { const y = L[j][1] - cy, z = L[j][2] - cz; L[j][1] = cy + y * c - z * s; L[j][2] = cz + y * s + z * c; } }); const n = L.length - 1, dy = y0 + lift - L[n][1]; for (let i = 1; i <= n; i++) L[i][1] += dy * i / n; return L; };
/* 3 clay.melt: 납작한 캡슐과 덩어리를 녹여 붙임 */
export const fcap = (a, b, r, s, w) => { const f = cap0([a[0] / w, a[1], a[2]], [b[0] / w, b[1], b[2]], r, s), k = .5 + .5 * w, B = cap(a, b, r, s); return tag((x, y, z) => f(x / w, y, z) * k, B.c, B.R); };
/* 5 긴 털: 길잡이 곡선 몇십 개만 정하고 그 사이를 가닥으로 채움 */
export function strands(guides, o) {
  const f = rnd(o.seed || 3), N = o.n, S = o.seg || 9, p = [], n = [], c = [], t = [], ix = [], G = guides.map(g => curveOf(g)); for (let q = 0; q < N; q++) {
    const gi = floor(f() * G.length), g = G[gi], len = mix(o.short ?? .72, 1, pow(f(), .6)), r0 = (f() - .5) * o.spread, r1 = (f() - .5) * o.spread * .6, wv = (f() - .5) * (o.wave || .3), ph = f() * TAU, tone = (.80 + .4 * f()) * (.9 + .2 * ((gi * .618) % 1)), W = o.w * (.7 + .6 * f()), pts = [], tw = (f() - .5) * 1.2; for (let i = 0; i <= S; i++) { const e = i / S * len, b = g(e), k = 1 - .72 * pow(e, 1.4); pts.push([b[0] + (o.ax === 'z' ? r1 * .5 : r0) * k + wv * sin(e * 5 + ph) * e, b[1] + r1 * .4 * k, b[2] + (o.ax === 'z' ? r0 : r1) * k + wv * cos(e * 4 + ph) * e]); }
    const base = p.length / 3; for (let i = 0; i <= S; i++) { const a = pts[max(0, i - 1)], b = pts[min(S, i + 1)], d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]), out = o.out(pts[i]), s0 = V(d[1] * out[2] - d[2] * out[1], d[2] * out[0] - d[0] * out[2], d[0] * out[1] - d[1] * out[0]), s = V(s0[0] + out[0] * tw, s0[1] + out[1] * tw, s0[2] + out[2] * tw), e = i / S, h = W * .5 * (1 - pow(e, 3) * .96) * min(1, .5 + e * 4); for (const k of [-1, 1]) { p.push(pts[i][0] + s[0] * h * k, max(.05, pts[i][1] + s[1] * h * k), pts[i][2] + s[2] * h * k); n.push(...V(out[0] + s[0] * k * .5, out[1] + s[1] * k * .5, out[2] + s[2] * k * .5)); const q2 = tone * mix(.55, 1.12, pow(e, .6)); c.push(q2, q2 * .98, q2 * .95); t.push(k * .5 + .5, e); } if (i < S) { const m = base + i * 2; ix.push(m, m + 1, m + 3, m, m + 3, m + 2); } } }
  const h = new THREE.BufferGeometry(); for (const [k, a, s] of [['position', p, 3], ['normal', n, 3], ['color', c, 3], ['uv', t, 2]]) h.setAttribute(k, new THREE.Float32BufferAttribute(a, s)); h.setIndex(ix); return h.toNonIndexed();
}

// 다리 하나: 뼈 사이를 잇고 무릎·비절·힘줄을 얹음. J 관절 굵기
export const legSdf = ([s, P, R, fr], fine, J = 1) => { const q = R.map(([r, e, w], i) => [P[i], P[i + 1], r, e, w]), m = P.length, [up, lo] = [q.slice(0, m - 4), q.slice(m - 4)], kn = P[m - 3], ft = P[m - 2], el = P[m - 4], G = [];
    lo.forEach(([a, b, r, e, w], i) => G.push([fcap(a, b, r, e, w), i ? .55 : 1.2])); G.push([ell(...kn, (fr ? 1.02 : .92) * J, 1.4 * J, (fr ? 1.12 : 1.2) * J), .8], [ell(ft[0], ft[1], ft[2] - .1, .86 * J, .92 * J, .98 * J), .6]);
    if (!fr) { const pt = [kn[0], kn[1] + 1.15 * J, kn[2] - 1.35 * J]; G.push([cap(pt, [kn[0], kn[1] - 2.0 * J, kn[2] - .55 * J], .58 * J, .5 * J), .5], [cap(pt, [el[0] - .3, mix(kn[1], el[1], .62), mix(kn[2], el[2], .52) - 1.3 * J], .34 * J, .8 * J), .7]); }
    if (fine) { // 다리 조각: 앞정강이뼈와 뒤 힘줄을 나누고 근육을 얹음
      const tn = (fr ? .62 : .72) * J; G.push([cap([kn[0], kn[1] - 1.1, kn[2] - tn], [ft[0], ft[1] + .5, ft[2] - .62 * J], .40 * J, .44 * J), .22]); if (fr) { const u = t => el.map((v, i) => mix(v, kn[i], t)); const a = u(.12), b = u(.62); G.push([cap([a[0] + .5, a[1], a[2] + .75], [b[0] + .15, b[1], b[2] + .45], 1.15 * J, .62 * J), .5], [cap([a[0] - .3, a[1] + .6, a[2] - 1.0], [b[0], b[1], b[2] - .5], 1.1 * J, .5 * J), .45], [ell(kn[0], kn[1] + .25, kn[2] + .72 * J, .74 * J, .85 * J, .5 * J), .35]); } else { const u = t => el.map((v, i) => mix(v, kn[i], t)), a = u(.15), b = u(.7); G.push([cap([a[0] + .55, a[1], a[2] - .3], [b[0] + .2, b[1], b[2] + .35], 1.5 * J, .7 * J), .5], [ell(el[0] + .35, el[1] + .5, el[2] + .8, 1.2, 1.5, 1.25), .8]); }
      G.push([cap([ft[0], ft[1] - .15, ft[2] - .75 * J], [ft[0], ft[1] - .6, ft[2] - .95 * J], .42 * J, .22 * J), .4]); }
    const low = join(...G.map((g, i) => i ? g : [g[0]])), mid = [el[0], (el[1] + P[m - 1][1]) / 2, (el[2] + P[m - 1][2]) / 2], rr = hypot(el[1] - mid[1], el[2] - mid[2]) + 2.6, U = up.map(([a, b, r, e, w]) => [fcap(a, b, r, e, w), 2.2]), ham = fr ? [] : [[fcap([P[0][0] - .1, P[0][1] - 2.6, P[0][2] - 2.3], [mix(el[0], kn[0], .5), mix(el[1], kn[1], .5), mix(el[2], kn[2], .5) - .5], 2.9, 1.25, .66), 2.0]], hi = join(...U.map((g, i) => i ? g : [g[0]]), ...ham), ln = tag(near0(low, mid, rr), mid, rr), hc = P[0].map((v, i) => (v + el[i]) / 2); return [s, tag(hi, hc, hypot(...P[0].map((v, i) => v - el[i])) / 2 + 6), ln]; };
export const legSide = (L, i, k) => { const g = L[i][k], h = (x, y, z) => g(x * L[i][0], y, z); return g.c ? tag(h, [g.c[0] * L[i][0], g.c[1], g.c[2]], g.R) : h; };
/* ───── 말 ───── */
// 머리 길이로 잰 실제 비율: 어깨 높이 2.5 · 몸길이 2.55 · 가슴 깊이 1.15 · 팔꿈치 높이 1.45 · 무릎 .77 · 비절 1.0
const HU = 12, D = [0, -.735, .678], NN = [0, .678, .735], T0 = [0, 38.9, 20.6];
let HS = 1; // 머리 배율: 말 1, 얼룩말·당나귀는 조금 큼
const toHead = (x, y, z) => { if (HS !== 1) { const [a, t, n] = toHead1(x, y, z); return [a / HS, t / HS, n / HS]; } return toHead1(x, y, z); }, toHead1 = (x, y, z) => { y -= T0[1]; z -= T0[2]; return [x, y * D[1] + z * D[2], y * NN[1] + z * NN[2]]; }, fromHead = ([x, t, n]) => (x *= HS, t *= HS, n *= HS, [x, T0[1] + D[1] * t + NN[1] * n, T0[2] + D[2] * t + NN[2] * n]);
const FRONT = [[2.5, 27.2, 8.2], [3.3, 20.9, 13.0], [3.35, 17.7, 9.5], [2.95, 9.25, 10.3], [2.85, 3.3, 10.1], [2.85, 1.5, 11.3]], HIND = [[2.9, 25.4, -9.4], [3.7, 18.4, -5.9], [2.95, 11.8, -13.5], [2.85, 3.4, -12.9], [2.85, 1.5, -11.6]];
const RF = [[2.0, 2.2, .8], [2.4, 2.2, .88], [2.1, 1.05, .86], [.80, .78, .9], [.74, .92, .95]], RH = [[4.3, 2.9, .60], [2.55, 1.2, .74], [.92, .86, .85], [.76, .94, .95]];
// 허리를 줄여 몸길이를 비율에 맞춤: z<4 부터 뒤쪽을 앞으로 당김
const BK = 1.6, SH = z => z + BK * ss(4, -6, z), pull = P => P.map(([x, y, z]) => [x, y, SH(z)]);
const legsOf = g => [[1, limb(FRONT, [0, -.05 * g, -.20 * g, 0, 0]), RF, 1], [-1, limb(FRONT, [0, .06 * g, .22 * g, .05 * g, -.16 * g]), RF, 1], [1, limb(HIND, [.13 * g, .10 * g, .02 * g, -.12 * g]), RH, 0], [-1, limb(HIND, [-.17 * g, -.05 * g, -.02 * g, .10 * g]), RH, 0]];
const trunkOf = () => [['가슴', [0, 22.2, -1], [0, 22.2, 11], 6.6, 6.6, .68], ['엉덩이', [0, 24.2, -13], [0, 23.6, -4], 5.0, 5.4, .86], ['목', [0, 25.2, 11.6], [0, 36.0, 19.0], 5.6, 3.4, .54], ['두개골', fromHead([0, 0, -1.6]), fromHead([0, 5.6, -1.9]), 2.5, 2.3, .78], ['주둥이', fromHead([0, 6.2, -1.8]), fromHead([0, 11.6, -2.0]), 1.8, 1.35, .84]];

const unpull = z => { if (z <= -6 + BK) return z - BK; let q = z - BK * ss(4, -6, z); for (let i = 0; i < 3; i++) q = z - BK * ss(4, -6, q); return q; };
const horseBody = (legs, fine, ear = [1, 1]) => {
  // 점토: 큰 덩어리만
  const torso = join([ell(0, 22.5, 4.2, 4.9, 6.55, 8.9)], [ell(0, 27.6, 7.6, 1.6, 2.6, 4.6), 2.6], [ell(0, 22.7, -3.4, 5.0, 5.6, 8), 4], [ell(0, 24.4, -9.6, 4.5, 5.3, 5.7), 3], [mir(ell(2.3, 22.0, -11.4, 2.2, 4.4, 3.6, .12)), 2.5], [ell(0, 21.7, 11.3, 4.1, 5.0, 3.7), 3], [fcap([0, 24.4, 10.6], [0, 35.9, 18.7], 5.9, 3.35, .53), 3.0], [cap([0, 27.7, -13.8], [0, 25.4, -16.2], 1.0, .62), 1.2]);
  const hb = join([(x, t, n) => ell(0, 2.3, -1.7, 1.95, 3.0, 1.95)(x, t, n)], [mir(ell(1.12, 3.8, -3.2, 1.08, 3.15, 2.85)), 1], [fcap([0, 3, -1.75], [0, 10.4, -1.85], 1.95, 1.42, .92), 1.2], [cap([0, 5, -3.9], [0, 10.2, -3.15], 1.2, .85), .9], [ell(0, 10.75, -2.05, 1.36, 1.5, 1.5), .9]);
  let head = (x, y, z) => { const [a, t, n] = toHead(x, y, z); return hb(a, t, n) * HS; }; const [eh, ew] = ear, ex = 1.15 * HS, ears = mir(less(cap([ex, 38.7, 19.6], [ex + .4 * eh, 38.7 + 2.7 * eh, 19.6 + .9 * eh], 1.06 * ew, .20 * ew), cap([ex + .17, 39.6, 20.85], [ex + .17 + .32 * eh, 38.7 + 2.3 * eh, 20.85 + .35 * eh], .64 * ew, .18 * ew), .18));
  if (fine) { // 얼굴 조각
    const add1 = join([hb], [mir(ell(1.62, 3.55, -.95, .80, 1.35, .80)), .8], [mir(cap([1.72, 5.0, -1.75], [1.32, 8.2, -1.85], .24, .12)), .45], [mir(ell(.80, 10.95, -1.15, .52, .82, .60, 0, 0)), .5], [ell(0, 11.75, -2.35, .95, .62, .80), .45], [ell(0, 10.75, -3.45, .66, .78, .50), .45]);
    const hf = less(less(less(add1, mir(ell(1.18, 1.7, .02, .50, .85, .42)), .7), mir(ell(1.26, 11.15, -1.0, .34, .44, .24, .5)), .16), mir(ell(2.15, 5.9, -3.0, .5, .9, 1.4)), .9);
    head = (x, y, z) => { const [a, t, n] = toHead(x, y, z); return hf(a, t, n) * HS; }; }
  const leg = q => legSdf(q, fine);
  const L = legs.map(leg), side = (i, k) => legSide(L, i, k); let f0 = join([torso], ...[0, 1, 2, 3].map(i => [side(i, 1), 2.4]));
  if (fine) { // 몸 조각: 어깨·가슴·엉덩이 근육과 골
    f0 = join([f0], [mir(cap([3.35, 26.0, 8.4], [3.9, 21.6, 12.0], .75, 1.0)), 1.3], [mir(ell(3.95, 20.3, 9.3, 1.25, 2.7, 2.4, .3)), 1.0], [mir(ell(1.6, 19.9, 13.3, 1.5, 2.3, 1.35)), .7], [mir(cap([1.35, 35.6, 18.8], [2.75, 23.8, 13.2], .85, 1.5)), 1.2], [mir(ell(3.35, 27.0, -6.3, .75, .8, 1.2)), 1.6], [mir(ell(2.2, 26.6, -10.2, 2.1, 2.3, 4.0)), 1.6], [mir(cap([3.0, 25.4, -13.0], [3.35, 17.4, -9.6], 1.9, 1.5)), 1.4], [mir(ell(3.7, 20.8, -7.0, 1.4, 3.0, 2.0, -.35)), 1.2]);
    const cut = [[mir(cap([2.35, 31.8, 19.6], [3.3, 25.0, 15.4], .30, .34)), 1.8], [mir(ell(6.2, 23.0, -4.6, .75, 2.4, 1.6)), 2.6], [mir(cap([5.75, 21.5, 5.9], [4.6, 16.8, 6.4], .42, .4)), 2.2], [cap([0, 30.2, -6.5], [0, 29.7, -12.8], .22), 1.3], [mir(cap([5.55, 25.0, 10.2], [5.7, 19.8, 7.2], .14, .14)), 1.7]]; for (const [c, k] of cut) f0 = less(f0, c, k); const f1 = f0; f0 = (x, y, z) => { const d = f1(x, y, z); return abs(d) < 1.5 && z > -2 && z < 6 && y > 17 && y < 26.5 ? d - .010 * sin(z * 4.0 + y * .7) * ss(-2, 0, z) * ss(6, 4, z) * ss(17, 19, y) * ss(26.5, 24, y) : d; }; }
  const hc = fromHead([0, 5.6, -1.8]), hd = tag(near0(head, hc, 7.6 * HS), hc, 7.6 * HS), eR = 2.6 + 1.4 * eh, ec = [0, 38.9 + 1.4 * eh, 20.2], er = tag(near0(ears, ec, eR), ec, eR); const all = join([f0], ...[0, 1, 2, 3].map(i => [side(i, 2), 1.1]), [hd, 1.8], [er, .5]); return { f: (x, y, z) => all(x, y, z < 4 ? unpull(z) : z), ears: er, head: hd };
};
const hoofOf = ([s, P]) => { const [x, , z] = P[P.length - 1]; return tint(sheet(56, 26, (u, v) => { const a = u * TAU, k = v < .8 ? v / .8 : 1, r = v < .8 ? mix(1.30, .93, k) : .93 * (1 - (v - .8) / .2), y = v < .8 ? k * 1.55 : 1.55 + (v - .8) * .4, back = cos(a) < 0 ? .82 : 1; return [s * x + sin(a) * r * .94 * (1 - .05 * k), y * (cos(a) < 0 ? 1 - .28 * -cos(a) : 1), z + cos(a) * r * back + mix(.75, -.10, k)]; }, { closeU: true }), (x, y) => { const q = .92 + .10 * sin(y * 19) + (y > 1.25 ? .25 : 0); return [q, q * .97, q * .92]; }); };

// 점마다 자리를 옮겨 나이·체형을 바꿈
export const warp = (g, f) => { const a = g.attributes.position; for (let i = 0; i < a.count; i++) a.setXYZ(i, ...f(a.getX(i), a.getY(i), a.getZ(i))); return g; };
const equid = o => p => { HS = o.hs || 1;
  const legs0 = legsOf(p.st < 2 ? 0 : p.g), legs = legs0.map(([s, P, ...r]) => [s, pull(P), ...r]), K = o.K || 5, turn = L => pose(L, (x, y, z) => ss(11, 19, z + (y - 28) * .25) * ss(24, 34, y), { c: [0, 28, 13], yaw: p.st < 2 ? 0 : .16 }), lk = o.lk || 1, done = L => { const seen = new Set(); for (const [, g] of L) if (!seen.has(g)) { seen.add(g); if (lk !== 1) { const a = g.attributes.position; for (let i = 0; i < a.count; i++) { const y = a.getY(i); a.setY(i, y < 16 ? y * lk : y - 16 * (1 - lk)); } } if (o.warp) warp(g, o.warp); g.scale(K, K, K); } return L; };
  if (p.st < 3) { const B = [...trunkOf().map(([n, a, b, ...r]) => [n, ...pull([a, b]), ...r]), ...legs.flatMap(([s, P, R]) => R.map(([r, e, w], i) => ['다리', [P[i][0] * s, P[i][1], P[i][2]], [P[i + 1][0] * s, P[i + 1][1], P[i + 1][2]], r, e, w]))]; return done(turn(block(B).map(g => ['clay', g]))); }
  const { f, ears, head } = horseBody(legs0, p.st > 3, o.ear), g = whole(f, 29, .34, [0, 21, 6]); if (p.st < 5) { const q = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < q.count; i++) u.setXY(i, (q.getZ(i) + q.getX(i) * .3) / 5, q.getY(i) / 5); } if (p.st < 4) return done(turn([['clay', g]]));
  const EY = fromHead([1.98, 3.75, -1.05]), eye = eyes(f, EY, .80, -.60, [1, .06, .40], { iris: '#2a170d', pupil: .72 }, p.st < 5 ? 'clay' : 'a', { w: .98, h: .50, l: .42, tilt: .12, th: 1.16, k: p.st < 5 ? 1 : .78, d: p.st < 5 ? .8 : .05 }), hoofs = legs.map(q => [p.st < 5 ? 'clay' : 'hoof', hoofOf(q)]), lip = [1, -1].map(s => [p.st < 5 ? 'clay' : 'dark', pipe(curveOf([[0, 12.2, -2.62], [.7, 11.7, -2.72], [1.05, 10.6, -2.78], [1.08, 9.6, -2.72]].map(q => on(f, fromHead([q[0] * s, q[1], q[2]]), .0)[0])), t => .055 * (1 - .5 * t), { n: 40, seg: 6 })]);
  if (p.st < 5) return done(turn([['clay', g], ...eye.map(([, q]) => ['clay', q]), ...hoofs, ...lip]));
  const slot = o.slot({ toHead, ears });
  const N3 = [1.26, 11.15, -1.0], under = (x, y, z) => { const k = .74 * (1 + .06 * wob(x * .6, y * .6 + z * .4, 4)); return [k, k * .97, k * .94]; }, base = o.split ? carve(g, (x, y, z) => o.split([x, y, z], ears)).map((q, i) => [i ? 'd' : 'a', tint(q, under)]) : [], L = pelt(g, { nude: !!o.split, n: p.n * 1000, w: .115, seg: 1, slot, blend: o.blend ?? .20, vary: .26, tone: q => { const [x, y, z] = q; return (1 + .06 * wob(x * .6, y * .6 + z * .4, 4) + .05 * wob(x * 1.9, y * 1.9 + z * 1.5, 3)) * mix(.80, 1.06, ss(14, 28, y)) * (1 + .13 * ss(.25, .8, wob(x * 1.5 + 3, y * 1.5 + z * 1.2, 4)) * ss(16, 20, y) * ss(16, 10, z)); }, len: q => { const [, y, z] = q; if (y < 1.35) return 0; let l = ears(...q) < .3 ? .26 : z > 19 && y > 27 ? .24 : y < 5 ? .5 : .40; if (z > 19 && y > 27) { const [a, t, n] = toHead(...q); if (hypot(abs(a) - N3[0], t - N3[1], n - N3[2]) < .42) return 0; l *= 1 - .5 * ss(9, 11, t); } return l * p.l * calm(q, [[EY, .42, .4]]); }, flow: q => { const [x, y, z] = q; if (z > 19 && y > 27) return ears(...q) < .3 ? [0, 1, -.1] : [x * .1, .55, -.75]; if (y < 16) return [0, -1, -.1]; if (z > 9) return [x * .04, -1, -.5]; if (z < -9) return [x * .05, -1, -.35]; return [x * .02, -.42, -.9]; }, lift: .055, mess: .09, clump: .10, clumpS: .8, root: .84, tip: 1.06, sag: .1, under: .74 }); L.push(...base, ...eye, ...hoofs, ...lip);
  for (const s of [1, -1]) { const [c, n] = on(f, fromHead([N3[0] * s, N3[1], N3[2]]), -.10); L.push(['dark', new THREE.SphereGeometry(1, 20, 14).scale(.22, .42, .28).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), new THREE.Vector3(...n))).translate(...c)]); }
  // 갈기·앞머리·꼬리
  o.hair({ L, f, p, toHead, ears });
  return done(turn(L)); };
// 말: 한쪽으로 넘긴 갈기, 앞머리, 풍성한 꼬리
const horseSlot = ({ toHead, ears }) => {
  const legY = (x, z) => 7.6 + .9 * wob(x, z * .6, 3), slot = q => { const [x, y, z] = q; if (z > 20 && y > 27) { const [a, t, n] = toHead(x, y, z); if (n > -1.5 && t > 1.6 && t < 9.4 && abs(a) < (.62 + .30 * bell(t - 3.2, 1.2) - .05 * t + .06 * wob(t, a, 3))) return 'b'; if (t > 10.1 + .25 * wob(a * 2, n * 2, 3)) return 'k'; } if (ears(...q) < .2 && y > 41.0) return 'k'; if (y < 5.0 + .4 * wob(x * 2, z * 2, 2) && x < 0 && z < 0) return 'b'; return y < legY(x, z) ? 'k' : 'a'; };
  return slot; }, horseHair = ({ L, f, p }) => {
  const f1 = rnd(8), crest = curveOf([[0, 40.0, 19.2], [0, 38.9, 17.2], [0, 36.0, 14.6], [0, 33.0, 11.8], [0, 30.6, 8.4]]), out = (q, d) => f(...q) < d ? on(f, q, d)[0] : q, G1 = Array.from({ length: 58 }, (_, i) => { const t = (i + f1() * .8) / 58, o = on(f, crest(t), -.1)[0], l = p.m * (6.2 + 3.2 * sin(PI * clamp(t * .8 + .12))) * (.8 + f1() * .35) * mix(1, .42, ss(.78, 1, t)), dz = (f1() - .5) * .8 + .25; return [o, [.55 + .3 * f1(), o[1] + .55, o[2] + .1], out([2.0, o[1] - l * .22, o[2] + dz * .3], .25 + f1() * .3), out([2.9, o[1] - l * .58, o[2] + dz * .7], .3 + f1() * .35), out([3.1 + f1() * .4, o[1] - l, o[2] + dz * 1.2], .3 + f1() * .4)]; });
  const G2 = Array.from({ length: 12 }, (_, i) => { const x = (i / 11 - .5) * 1.2, l = 2.2 + f1() * 2.2 * p.m, q = (t, n, k) => out(fromHead([x * k + .25 * (f1() - .5), t, n]), .15 + f1() * .15); return [[x * .5, 39.9, 19.7], fromHead([x * .8, -.2, .75]), q(1.4, .7, 1.2), q(1.4 + l * .5, .6, 1.4), q(1.4 + l, .45, 1.1)]; });
  const G3 = Array.from({ length: 44 }, () => { const a = f1() * TAU, r = pow(f1(), .5), k = f1(), e = 22 + f1() * 3 - k * 3, x = sin(a) * r, z = cos(a) * r; return [[x * .7, 27.4 - k * 2.4, -14.7 - k * 1.7], [x * 1.0, 26.6 - k * 2.2, -16.8 - k * .8 - z * .3], [x * 1.7, 20.5, -18.4 - z * .9], [x * 2.1 + .3, 13, -18.0 - z * 1.4], [x * 1.3 + .6, 27 - e * .98, -17.0 - z * 1.2]]; });
  L.push(['mane', strands(G1, { n: 4200, seg: 9, w: .12, spread: .9, wave: .22, ax: 'z', seed: 4, out: ([x, y, z]) => V(1, .35, .1) })], ['mane', strands(G2, { n: 520, seg: 8, w: .09, spread: .5, wave: .15, seed: 6, out: () => V(...NN) })], ['mane', strands(G3.map(pull), { n: 4200, seg: 10, w: .13, spread: 1.1, wave: .5, seed: 9, short: .66, out: ([x, y, z]) => V(x * .8, .05, z + 16.8 - BK) })]);
};
add('horse', '말', 'Horse', '실제 말의 비율로 블록부터 털까지 단계별로 조각한 밤색 말. 제작 단계를 낮추면 블록과 점토 상태로 볼 수 있어요.', { a: ['털', 'fur', '#6f5342'], b: ['흰 무늬', 'fur', '#eee6d8'], k: ['다리 아래', 'fur', '#2b211c'], mane: ['갈기와 꼬리', 'fur', '#2a1f1a'], eye: ['눈', 'eye', '#ffffff'], dark: ['콧속과 입선', 'satin', '#1d1512'], hoof: ['발굽', 'horn', '#4a3e34'], clay: ['점토', 'matte', '#b9a48f'] }, { st: ['제작 단계 (블록·자세·점토·조각·털)', 1, 5, 5, 1], g: ['걸음', 0, 1, .75, .05], n: ['털 가닥 (천)', 40, 240, 120, 10], l: ['털 길이', .5, 2, 1, .05], m: ['갈기 길이', .5, 1.4, 1, .05] }, equid({ slot: horseSlot, hair: horseHair }), { az: 60, el: 5 }, FARM_GROUP);
function bell(x, w) { return exp(-(x / w) * (x / w)); }

export { horseSlot, horseHair, equid, toHead, fromHead, pull, tag, ell, cap, mir, join, less, bell };
