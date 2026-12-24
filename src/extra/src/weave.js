// 직물 조직: 실이 오가는 높이를 계산해 결(명암)·노멀·거칠기 맵을 만든다. 한 칸은 이음매 없이 반복된다.
import { canvas, rng } from './photos.js';
import { pnoise } from './patterns.js';
import { hypot } from './fast.js';
const { sin, cos, PI, floor, abs, max, min, sqrt } = Math, TAU = PI * 2;
const N1 = pnoise(101), N2 = pnoise(202);
// 씨실·날실: up(i,j)=1이면 세로 실이 위
const threads = (nx, ny, up, o = {}) => (x, y) => {
  const wob = (o.slub || 0), X = x * nx + (N1(y, .3 + floor(x * nx) / nx, 16) - .5) * wob, Y = y * ny + (N1(x, .7 + floor(y * ny) / ny, 16) - .5) * wob, i = floor(X), j = floor(Y), a = X - i - .5, b = Y - j - .5;
  const q = up(((i % nx) + nx) % nx, ((j % ny) + ny) % ny), w = o.fill || .92, pa = cos(min(1, abs(a) / w) * PI / 2 * 1), pb = cos(min(1, abs(b) / w) * PI / 2);
  const thick = 1 + (o.slub ? (N2(q ? i / nx : x, q ? y : j / ny, 32) - .5) * o.slub * 1.2 : 0), len = q ? pa * (.62 + .38 * cos(b * PI * (o.run || .9))) : pb * (.62 + .38 * cos(a * PI * (o.run || .9)));
  const fib = (N2(q ? x : x / 8, q ? y / 8 : y, 128) - .5) * .16;
  return [max(0, len * thick + fib), q];
};
const plain = (i, j) => (i + j) % 2, twill = (i, j) => (i + j) % 4 > 0 ? 1 : 0, twill2 = (i, j) => ((i + j) % 4) < 2 ? 1 : 0;
const knit = (nx, ny, rib) => (x, y) => { const X = x * nx, i = floor(X), a = X - i - .5, s = a < 0 ? -1 : 1, Y = y * ny; let h = 0; for (const d of [-1, 0, 1]) { const j = floor(Y) + d, b = Y - j - .5, u = abs(a) - .25, c = .82, e = .57, p = (u * c + b * e * .5 * 1) / .24, q = (-u * e * 1.6 + b * c) / .78; h = max(h, sqrt(max(0, 1 - p * p - q * q))); } const r = rib ? .5 + .5 * cos(((i % rib) + a + .5) / rib * TAU) : 0; return [h * .85 + r * .8 + (N2(x, y, 128) - .5) * .12, 1]; };
export const WEAVES = {
  none: { ko: '결 없음', rough: .8, f: null },
  plain: { ko: '결 없음', rough: .85, f: null, hide: 1 },
  cotton: { ko: '면 평직', rough: .88, cm: 2.2, f: threads(32, 32, plain) },
  linen: { ko: '린넨', rough: .92, cm: 3.4, f: threads(32, 32, plain, { slub: .75, fill: .8 }), amp: 1.25 },
  ramie: { ko: '모시', rough: .7, cm: 3.2, f: threads(32, 32, plain, { slub: .45, fill: .58 }), amp: 1.1, sheer: .16 },
  canvas: { ko: '캔버스', rough: .92, cm: 3.6, f: threads(24, 24, plain, { slub: .22 }), amp: 1.35 },
  twill: { ko: '능직(트윌)', rough: .84, cm: 2.6, f: threads(32, 32, twill2, { run: .5 }) },
  denim: { ko: '데님', rough: .9, cm: 3.0, f: threads(32, 32, twill, { slub: .35, run: .4 }), amp: 1.3, weft: .62 },
  satin: { ko: '새틴', rough: .34, cm: 2.0, f: threads(40, 40, (i, j) => (i * 3 + j) % 8 ? 1 : 0, { run: .15 }), amp: .42 },
  jacquard: { ko: '자카드', rough: .5, cm: 2.4, f: threads(40, 40, (i, j) => (i * 2 + j) % 5 ? 1 : 0, { run: .25 }), amp: .75 },
  flannel: { ko: '플란넬', rough: .97, cm: 3.4, f: (x, y) => { const a = threads(24, 24, twill2, { run: .5 })(x, y); return [a[0] * .35 + N1(x, y, 40, 3) * .55 + (N2(x + (N1(x, y, 20) - .5) * .04, y, 100) - .5) * .5, a[1]]; }, amp: .8 },
  wool: { ko: '울·트위드', rough: .97, cm: 4.6, f: (x, y) => { const a = threads(20, 20, twill2, { slub: .5, run: .5 })(x, y); return [a[0] * .8 + (N2(x + (N1(x, y, 24) - .5) * .05, y, 90) - .5) * .55, a[1]]; }, amp: 1.35 },
  jersey: { ko: '저지 니트', rough: .9, cm: 2.0, f: knit(28, 28) , amp: .8 },
  knit: { ko: '굵은 니트', rough: .94, cm: 7, f: knit(12, 12), amp: 1.7 },
  rib: { ko: '골지 니트', rough: .92, cm: 4, f: knit(24, 24, 4), amp: 1.6 },
  corduroy: { ko: '코듀로이', rough: .95, cm: 5, f: (x, y) => { const a = abs(((x * 12) % 1) - .5) * 2, r = sqrt(max(0, 1 - a * a * 1.05)); return [r * 1.0 + (N2(x, y / 3, 120) - .5) * .28 * r + (N1(x, y, 40) - .5) * .12, 1]; }, amp: 2.1 },
  velvet: { ko: '벨벳', rough: .95, cm: 5, f: (x, y) => [N1(x, y, 6, 3) * 1.1 + (N2(x, y, 128) - .5) * .5, 1], amp: .7, sheen: 1 },
  terry: { ko: '타월', rough: .98, cm: 3.4, f: (x, y) => { let h = 0; const n = 24, X = floor(x * n), Y = floor(y * n); for (let d = -1; d <= 1; d++) for (let e = -1; e <= 1; e++) { const i = ((X + d) % n + n) % n, j = ((Y + e) % n + n) % n, px = X + d + .5 + (N1(i / n + .013, j / n + .4, n) - .5) * .9, py = Y + e + .5 + (N1(i / n + .513, j / n + .1, n) - .5) * .9, r = hypot(x * n - px, y * n - py); h = max(h, max(0, 1 - abs(r - .42) / .30) * (.6 + .4 * N2(i / n, j / n, n))); } return [h, 1]; }, amp: 1.5 },
  boucle: { ko: '부클레', rough: .98, cm: 7, f: (x, y) => { let h = 0; const n = 12, X = floor(x * n), Y = floor(y * n); for (let d = -1; d <= 1; d++) for (let e = -1; e <= 1; e++) { const i = ((X + d) % n + n) % n, j = ((Y + e) % n + n) % n, px = X + d + .5 + (N1(i / n + .02, j / n + .4, n) - .5) * 1.0, py = Y + e + .5 + (N1(i / n + .52, j / n + .1, n) - .5) * 1.0, dx = x * n - px, dy = y * n - py, r = hypot(dx, dy), a = Math.atan2(dy, dx); h = max(h, sqrt(max(0, 1 - (r / .82) ** 2)) * (.72 + .28 * sin(r * 22 + a * 2 + i * 3 + j)) * (.7 + .5 * N2(i / n, j / n, n))); } return [h + (N2(x, y, 128) - .5) * .18, 1]; }, amp: 2.2 },
  waffle: { ko: '와플', rough: .93, cm: 4.5, f: (x, y) => { const n = 8, a = abs(((x * n) % 1) - .5) * 2, b = abs(((y * n) % 1) - .5) * 2, w = threads(64, 64, plain)(x, y)[0]; return [max(a, b) ** 2.2 * 1.6 + w * .16, 1]; }, amp: 2.4 },
  seersucker: { ko: '시어서커', rough: .9, cm: 5, f: (x, y) => { const s = (x * 6) % 1 < .5 ? 1 : 0, w = threads(64, 64, plain)(x, y)[0]; return [w * .28 + s * (N1(x * 1, y, 24, 2) * 1.5), 1]; }, amp: 1.7 },
  felt: { ko: '펠트', rough: 1, cm: 4, f: (x, y) => [N1(x, y, 24, 3) * .6 + N2(x + (N1(x, y, 16) - .5) * .02, y + (N1(x + .5, y, 16) - .5) * .02, 90) * .7, 1], amp: 1 },
  leather: { ko: '가죽', rough: .55, cm: 4.5, f: (() => { const n = 34, r = rng(77), T = Array.from({ length: n * n }, () => [r(), r()]); return (x, y) => { let a = 9, b = 9; const X = floor(x * n), Y = floor(y * n); for (let d = -1; d <= 1; d++) for (let e = -1; e <= 1; e++) { const t = T[((Y + e) % n + n) % n * n + ((X + d) % n + n) % n], q = hypot(X + d + t[0] - x * n, Y + e + t[1] - y * n); if (q < a) { b = a; a = q; } else if (q < b) b = q; } return [min(1, (b - a) * 2.6) ** .6 * (.8 + .2 * N1(x, y, 8, 2)), 1]; }; })(), amp: .9 },
};
const cache = new Map();
// 높이·노멀 (한 칸, n픽셀)
export function heightOf(kind, n = 512) {
  const k = kind + n; if (cache.has(k)) return cache.get(k); const W = WEAVES[kind], h = new Float32Array(n * n), top = new Uint8Array(n * n);
  for (let y = 0, i = 0; y < n; y++) for (let x = 0; x < n; x++, i++) { const v = W.f((x + .5) / n, (y + .5) / n); h[i] = v[0]; top[i] = v[1] ? 1 : 0; }
  const o = { h, top, n }; cache.set(k, o); return o;
}
// 천 위에 겹칠 명암 (회색 128 = 그대로). 왼쪽 위에서 빛이 드는 모습
export function shadeTile(kind, n = 512, amount = 1) {
  const key = 's' + kind + n + amount; if (cache.has(key)) return cache.get(key); const W = WEAVES[kind], { h, top } = heightOf(kind, n), c = canvas(n, n), g = c.getContext('2d'), d = g.createImageData(n, n), D = d.data, k = (W.amp || 1) * amount * n / 512 * 2.2;
  let avg = 0; for (const v of h) avg += v; avg /= h.length;
  for (let y = 0, i = 0; y < n; y++) for (let x = 0; x < n; x++, i++) { const l = h[y * n + (x + n - 1) % n], r = h[y * n + (x + 1) % n], u = h[((y + n - 1) % n) * n + x], b = h[((y + 1) % n) * n + x], sl = ((r - l) * .62 + (b - u) * .78) * k, ao = (h[i] - avg) * 46 * (W.amp || 1) * amount; const v = 128 + sl * 62 + ao; D[i * 4] = D[i * 4 + 1] = D[i * 4 + 2] = v; D[i * 4 + 3] = 255; }
  g.putImageData(d, 0, 0); cache.set(key, c); return c;
}
// 데님처럼 다른 색 실이 비치는 자리
export function weftTile(kind, n = 512) { const W = WEAVES[kind]; if (!W.weft) return null; const key = 'w' + kind + n; if (cache.has(key)) return cache.get(key); const { h, top } = heightOf(kind, n), c = canvas(n, n), g = c.getContext('2d'), d = g.createImageData(n, n); for (let i = 0; i < n * n; i++) { d.data[i * 4] = 236; d.data[i * 4 + 1] = 238; d.data[i * 4 + 2] = 240; d.data[i * 4 + 3] = top[i] ? 0 : 255 * W.weft * min(1, h[i] * 1.2); } g.putImageData(d, 0, 0); cache.set(key, c); return c; }
export function mapsOf(kind, n, reps, amount = 1) { // 노멀(OpenGL)·높이·거칠기
  const W = WEAVES[kind], N = canvas(n, n), H = canvas(n, n), R = canvas(n, n), gn = N.getContext('2d'), gh = H.getContext('2d'), gr = R.getContext('2d'), dn = gn.createImageData(n, n), dh = gh.createImageData(n, n), dr = gr.createImageData(n, n);
  const m = 512, s = W.f ? heightOf(kind, m).h : null; let lo = 1e9, hi = -1e9; if (s) for (const v of s) { lo = min(lo, v); hi = max(hi, v); }
  const at = (x, y) => { if (!s) return .5; let u = x / n * reps * m, v = y / n * reps * m; const a = floor(u), b = floor(v); u -= a; v -= b; const q = (i, j) => s[(((j % m) + m) % m) * m + ((i % m) + m) % m]; return (q(a, b) * (1 - u) + q(a + 1, b) * u) * (1 - v) + (q(a, b + 1) * (1 - u) + q(a + 1, b + 1) * u) * v; };
  const k = (W.amp || 1) * amount * 1.1;
  for (let y = 0, i = 0; y < n; y++) for (let x = 0; x < n; x++, i += 4) { const c = at(x, y), nx = -(at(x + 1, y) - at(x - 1, y)) * k, ny = (at(x, y + 1) - at(x, y - 1)) * k, l = 1 / hypot(nx, ny, 1), t = s ? (c - lo) / (hi - lo) : .5; dn.data[i] = 128 + nx * l * 127; dn.data[i + 1] = 128 + ny * l * 127; dn.data[i + 2] = 128 + l * 127; dh.data[i] = dh.data[i + 1] = dh.data[i + 2] = t * 255; const ro = W.rough * (1.06 - .12 * t); dr.data[i] = dr.data[i + 1] = dr.data[i + 2] = min(1, ro) * 255; dn.data[i + 3] = dh.data[i + 3] = dr.data[i + 3] = 255; }
  gn.putImageData(dn, 0, 0); gh.putImageData(dh, 0, 0); gr.putImageData(dr, 0, 0); return { normal: N, height: H, rough: R };
}
