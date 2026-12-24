// 자동차. 앞뒤로 이어지는 껍데기 하나에 창·문틈·등을 그 표면을 따라 붙임. 앞이 +x, 1단위 = 1m
import * as THREE from 'three';
import { soft, lathe, rbox, cyl, sheet, tube } from './geo3d.js';
import { mix, clamp, ease, move, many, join, slabBox } from './kit3d.js';
const { sin, cos, PI, max, min, abs, sqrt, exp, pow } = Math, TAU = PI * 2;
// 점 사이를 부드럽게 잇는 표 (단조 3차)
export const curve = P => x => { let i = 0; const n = P.length - 1; if (x <= P[0][0]) return P[0][1]; if (x >= P[n][0]) return P[n][1]; while (x > P[i + 1][0]) i++; const d = k => (P[k + 1][1] - P[k][1]) / (P[k + 1][0] - P[k][0]), m = k => { if (k <= 0) return d(0); if (k >= n) return d(n - 1); const a = d(k - 1), b = d(k); return a * b <= 0 ? 0 : 2 * a * b / (a + b); }, h = P[i + 1][0] - P[i][0], t = (x - P[i][0]) / h, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * P[i][1] + (t3 - 2 * t2 + t) * h * m(i) + (3 * t2 - 2 * t3) * P[i + 1][1] + (t3 - t2) * h * m(i + 1); };
const WX = [-1.36, 1.38], WY = .335, WR = .405;
// 껍데기: s = 뒤(-1)~앞(1), y = 높이 → 점. n = 앞뒤 모서리의 각진 정도
export const shell = ({ front, rear, mid, top, wide, side, nf, nr, crown }) => {
  const X = (s, y) => s > 0 ? mix(mid, front(y), s) : mix(mid, rear(y), -s), plan = s => { const n = s > 0 ? nf : nr; return pow(max(0, 1 - pow(abs(s), n)), 1 / n); };
  const at = (s, y) => { const x = X(s, y), yt = top(x), q = clamp((y - (yt - crown)) / crown), z = wide(x) * plan(s) * side(y, x) * pow(max(0, 1 - pow(q, 3)), 1 / 3); return [x, min(y, yt), z]; };
  const sOf = (x, y) => { let a = -1, b = 1; for (let i = 0; i < 26; i++) { const m = (a + b) / 2; X(m, y) < x ? a = m : b = m; } return (a + b) / 2; };
  // 앞면·뒷면에서 (z, y)가 놓이는 자리
  const face = (dir, z, y) => { let a = .2, b = 1; for (let i = 0; i < 26; i++) { const m = (a + b) / 2; at(dir * m, y)[2] > abs(z) ? a = m : b = m; } const p = at(dir * a, y); return [p[0], p[1], z]; };
  const onSide = (x, y, sg = 1) => { const p = at(sOf(x, y), y); return [p[0], p[1], p[2] * sg]; };
  // 위에서 내려다본 (x, z)의 높이
  const deck = (x, z) => { let a = top(x) - crown * 1.5, b = top(x); for (let i = 0; i < 26; i++) { const m = (a + b) / 2; at(sOf(x, m), m)[2] > abs(z) ? a = m : b = m; } return [x, a, z]; };
  return { X, at, top, face, onSide, deck, crown };
};
export const lift = (g, d) => { const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i) * d, p.getY(i) + n.getY(i) * d, p.getZ(i) + n.getZ(i) * d); return g; };
const BODY = shell({
  mid: -.1, nf: 4.6, nr: 5.4, crown: .17,
  front: curve([[.16, 2.06], [.26, 2.2], [.42, 2.27], [.56, 2.26], [.7, 2.2], [.8, 2.1], [.9, 1.9]]),
  rear: curve([[.16, -2.04], [.28, -2.16], [.5, -2.2], [.72, -2.17], [.9, -2.1], [1.05, -2.02]]),
  top: curve([[-2.2, .93], [-2.05, 1], [-1.6, 1.02], [.7, 1.0], [1.15, .965], [1.6, .9], [1.95, .82], [2.16, .74], [2.3, .68]]),
  wide: curve([[-2.2, .87], [-1.36, .915], [-.3, .9], [1.0, .905], [1.38, .915], [2.0, .885], [2.3, .87]]),
  side: (y, x) => { let k = 1 - .085 * pow(clamp((.56 - y) / .4), 1.6) - .05 * pow(clamp((y - .66) / .4), 1.5); k += .012 * exp(-pow((y - (.735 + .012 * x)) / .022, 2)) - .014 * exp(-pow((y - .40) / .075, 2)) * ease((1.02 - abs(x)) / .2); for (const w of WX) { const d = Math.hypot(x - w, y - WY) - WR; k += .03 * exp(-pow(max(0, d) / .06, 2)); } return k; }
});
const CAB = shell({
  mid: -.45, nf: 5.5, nr: 4.6, crown: .12,
  front: curve([[.9, 1.2], [1.0, 1.02], [1.15, .77], [1.3, .5], [1.42, .24], [1.48, .05]]),
  rear: curve([[.9, -2.03], [1.0, -1.97], [1.15, -1.84], [1.3, -1.66], [1.4, -1.45], [1.48, -1.2]]),
  top: curve([[-2.1, 1.0], [-1.5, 1.385], [-1.0, 1.44], [-.35, 1.462], [.1, 1.445], [.35, 1.4], [1.2, .95]]),
  wide: () => .815, side: y => 1 - .235 * pow(clamp((y - .92) / .54), 1.12)
});
let CAR = null;
export const carParts = () => {
  if (CAR) return CAR; const O = [], add = (k, g) => O.push([k, g]);
  // 차체: 바퀴 자리를 둥글게 도려낸 한 장
  const S = []; { const xs = []; for (let i = 0; i <= 46; i++) { const a = i / 46; xs.push(-1 + 2 * (a - .115 * sin(a * TAU))); } const cut = [], e = 1e-4; for (const w of WX) for (let i = 0; i <= 22; i++) { const x = w - WR * cos(i / 22 * PI), y = WY + WR * sin(i / 22 * PI); cut.push([x, y]); } const inA = x => WX.some(w => abs(x - w) < WR + .012); for (const s of xs) if (!inA(BODY.X(s, .5))) S.push([s, 0]); for (const [x, y] of cut) { let a = -1, b = 1; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; BODY.X(m, y) < x ? a = m : b = m; } S.push([a, y]); } for (const w of WX) for (const d of [-1, 1]) { let a = -1, b = 1; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; BODY.X(m, .3) < w + d * (WR + e * 20) ? a = m : b = m; } S.push([a + d * e, 0]); } S.sort((a, b) => a[0] - b[0]); }
  const SILL = .175, NV = 46, row = (i, v) => { const [s, y0] = S[i], lo = max(SILL, y0), yt = BODY.top(BODY.X(s, .8)), k = yt - .17; if (v < .55) return BODY.at(s, mix(lo, k, v / .55)); const a = (v - .55) / .45 * PI / 2, y = k + .17 * pow(sin(a), 2 / 3), p = BODY.at(s, y); return [p[0], y, BODY.at(s, k)[2] * pow(max(0, cos(a)), 2 / 3)]; };
  for (const sg of [1, -1]) add('car', sheet(S.length - 1, NV, (u, v) => { const p = row(Math.round(u * (S.length - 1)), v); return [p[0], p[1], p[2] * sg]; }, { flip: sg < 0 }));
  // 유리와 지붕·기둥
  const cab = (s0, s1, t0, t1, d, n = 40, m = 20) => { const L = []; for (const sg of [1, -1]) L.push(lift(sheet(n, m, (u, v) => { const s = mix(typeof s0 === 'function' ? s0(v) : s0, typeof s1 === 'function' ? s1(v) : s1, u), t = mix(typeof t0 === 'function' ? t0(u) : t0, t1, v), yt = CAB.top(CAB.X(s, 1.4)), k = yt - .12; let p; if (t < .62) p = CAB.at(s, mix(.9, k, t / .62)); else { const a = (t - .62) / .38 * PI / 2, b = CAB.at(s, k); p = [CAB.X(s, k + .12 * pow(sin(a), 2 / 3)), k + .12 * pow(sin(a), 2 / 3), b[2] * pow(max(0, cos(a)), 2 / 3)]; } return [p[0], p[1], p[2] * sg]; }, { flip: sg < 0 }), d)); return L; };
  cab(-1, 1, 0, 1, 0, 90, 34).forEach(g => add('cglass', g));
  cab(-.93, .93, .6, 1, .012, 60, 18).forEach(g => add('car', g));
  cab(.885, .975, 0, .66, .012, 6, 20).forEach(g => add('car', g));
  cab(v => mix(-.99, -.985, v), v => mix(-.74, -.86, v), 0, .66, .012, 14, 20).forEach(g => add('car', g));
  cab(v => mix(-.02, -.06, v), v => mix(.06, .015, v), 0, .6, .006, 4, 16).forEach(g => add('tire', g));
  cab(v => mix(-.46, -.5, v), v => mix(-.43, -.475, v), 0, .6, .006, 3, 16).forEach(g => add('tire', g));
  cab(-.8, .94, .045, .085, .009, 50, 3).forEach(g => add('rail', g));
  // 문틈·보닛 선
  const seam = (P, r = .0045) => tube(P, r, { n: max(20, P.length * 3), seg: 5 }), run = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n)); for (const sg of [1, -1]) {
    const side = (n, f) => add('tire', seam(run(n, t => { const [x, y] = f(t); return BODY.onSide(x, y, sg); })));
    side(14, t => [.86 + .05 * sin(t * PI), mix(.2, .93, t)]); side(12, t => [-.22 - .02 * t, mix(.2, .94, t)]); side(16, t => { const y = mix(.34, .93, t); return [-1.36 + sqrt(max(0, .45 ** 2 - (min(y, WY + .3) - WY) ** 2)) - .22 * ease((y - .6) / .33), y]; }); side(20, t => [mix(.9, -.94, t), .235]);
    add('tire', seam(run(18, t => { const x = mix(1.12, 2.06, t); return BODY.deck(x, sg * mix(.77, .66, ease(t))); })));
    for (const x of [.02, -.86]) { const g = rbox(.19, .026, .022, .01, 3); const p = BODY.onSide(x - .06, .8, sg); add('car', move(g, p[0], p[1] - .013, p[2] + sg * .012)); }
    const m = rbox(.13, .125, .21, .05, 4); add('car', move(m, .74, .985, sg * .955)); add('tire', move(rbox(.07, .035, .14, .015, 2), .76, .965, sg * .84)); add('cglass', move(rbox(.012, .09, .165, .005, 2), .676, 1.002, sg * .955));
  }
  add('tire', seam(run(16, t => { const z = mix(-.66, .66, t); return BODY.face(1, z, .735 - .02 * (z / .66) ** 2); }), .004));
  // 앞뒤 판: (z, y) 모양을 표면에 붙임
  const patch = (dir, f, d, n = 24, m = 8) => { const g = sheet(n, m, (u, v) => { const [z, y] = f(u, v); return BODY.face(dir, z, y); }, { flip: dir > 0 }); g.computeVertexNormals(); const N = g.attributes.normal; let sgn = 0; for (let i = 0; i < N.count; i++) sgn += N.getX(i); if (sgn * dir < 0) { const I = g.index; if (I) { for (let i = 0; i < I.count; i += 3) { const a = I.getX(i); I.setX(i, I.getX(i + 1)); I.setX(i + 1, a); } g.computeVertexNormals(); } } return lift(g, d); };
  const band = (z0, z1, y0, y1, tip = 0) => (u, v) => { const q = min(u, 1 - u) * abs(z1 - z0) / .03, r = min(1, sqrt(max(0, 1 - (1 - min(1, q)) ** 2))), z = mix(z0, z1, u), a = y0(z), b = y1(z), c = (a + b) / 2; return [z, mix(c, mix(a, b, v), mix(r, 1, tip))]; };
  const K = k => () => k; add('tire', patch(1, band(-.5, .5, z => .5 + .02 * abs(z), z => .635 + .02 * abs(z)), .006, 40, 6)); for (let i = 0; i < 3; i++) add('rail', patch(1, band(-.47, .47, z => .527 + i * .036 + .02 * abs(z), z => .534 + i * .036 + .02 * abs(z)), .012, 36, 2)); add('tire', patch(1, band(-.62, .62, K(.235), K(.345)), .006, 40, 6)); add('plate', patch(1, band(-.26, .26, K(.385), K(.47), 1), .014, 10, 4)); add('plate', patch(-1, band(-.26, .26, K(.5), K(.6), 1), .012, 10, 4)); add('tire', patch(-1, band(-.66, .66, K(.2), K(.35)), .006, 40, 6));
  for (const sg of [1, -1]) { add('cglass', patch(1, band(sg * .5, sg * .845, z => .6 + .04 * (abs(z) - .5) / .34, z => .672 + .055 * (abs(z) - .5) / .34), .007, 26, 8)); add('light', patch(1, band(sg * .53, sg * .82, z => .655 + .05 * (abs(z) - .5) / .34, z => .668 + .054 * (abs(z) - .5) / .34), .012, 26, 3)); for (const z of [.575, .655, .735]) add('light', patch(1, band(sg * (z - .022), sg * (z + .022), K(.612 + (z - .5) * .13), K(.636 + (z - .5) * .13), 1), .010, 6, 3));
    add('back', patch(-1, band(sg * .4, sg * .845, z => .765 - .02 * (abs(z) - .4), z => .85 + .02 * (abs(z) - .4)), .008, 26, 8)); add('lamp', patch(-1, band(sg * .43, sg * .82, z => .80, z => .815), .013, 26, 3)); }
  add('back', patch(-1, band(-.42, .42, K(.8), K(.818)), .008, 30, 3));
  // 바닥과 바퀴
  add('tire', move(rbox(3.7, .5, 1.24, .1, 3), 0, .19, 0)); add('tire', move(rbox(1.9, .06, 1.62, .02, 2), 0, .15, 0));
  for (const w of WX) for (const sg of [1, -1]) for (const fl of [true, false]) add('tire', sheet(28, 2, (u, v) => { const t = u * PI; return [w - (WR + .006) * cos(t), WY + (WR + .006) * sin(t), sg * mix(.5, .84, v)]; }, { flip: fl }));
  const tyre = lathe(soft([[.215, -.095, .01], [.3, -.108, .03], [.335, -.085, .025], [.335, .085, .025], [.3, .108, .03], [.215, .095, .01]]), { seg: 56 }).rotateX(PI / 2), flat = g => g.index ? g.toNonIndexed() : g;
  const spoke = () => { const L = []; for (const q of [-1, 1]) { const b = rbox(.03, .165, .026, .008, 2); b.translate(0, .045, 0); b.rotateZ(q * .16); L.push(b); } return L; }, rim = join([...Array.from({ length: 5 }, (_, i) => spoke().map(g => flat(g).rotateZ(i / 5 * TAU))).flat(), new THREE.TorusGeometry(.213, .013, 10, 56), cyl(.05, .035, .01, 24).rotateX(PI / 2)].map(flat)), disc = flat(cyl(.15, .02, .003, 40).rotateX(PI / 2));
  const Q = [], H = [], D = []; for (const x of WX) for (const s of [1, -1]) { Q.push([[x, WY, s * .795]]); H.push([[x, WY, s * .872], [0, s > 0 ? 0 : PI, 0]]); D.push([[x, WY, s * .8], [0, s > 0 ? 0 : PI, 0]]); }
  add('tire', many(tyre, Q)); add('tire', many(cyl(.21, .1, .005, 40).rotateX(PI / 2), D.map(([p, r]) => [[p[0], p[1], p[2] - Math.sign(p[2]) * .05], r]))); add('rail', many(rim, H)); add('rail', many(disc, D.map(([p, r]) => [[p[0], p[1], p[2] + Math.sign(p[2]) * .02], r]))); 
  return CAR = O;
};
