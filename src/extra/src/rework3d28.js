// 예전 국내 자연 명소를 다시 지음: 성산일출봉
import { gab } from './world3d6.js';
import { ell, cap, mir, join as melt, body } from './zoo3d.js';
import { soft, lathe, rbox, cyl, sheet, wob } from './geo3d.js';
import { rnd, mix, clamp, ease, move, many, rods, slabBox, shadeOf, tint, limb, leaves, join } from './kit3d.js';
import { tuft } from './seoul3d.js';
import { B1, flat, fit } from './arch3d.js';
import { rail } from './world3d11.js';
import { PALM, palms } from './korea3d23.js';
import { start, hall, putAt } from './korea3d9.js';
import { PINE } from './korea3d8.js';
import { wood, tinted } from './korea3d15.js';
import { giwa, GI, dam } from './korea3d19.js';
import { TREE } from './rework3d3.js';
import { scatter, LAMP, lamps, boat } from './rework3d5.js';
import { crowd, FOLK } from './rework3d12.js';
import { land, stones, ground, pineList, cots } from './rework3d13.js';
import { cliffs } from './crag3d.js';
import { STREET } from './rework3d3.js';
import { pool } from './world3d23.js';
import { bush, HN, H1 } from './rework3d21.js';
import { crack, layers, hash } from './crag3d.js';
import { APT, apts } from './rework3d22.js';
import { hypot } from './fast.js';
import { cedars } from './korea3d18.js';
import { KOREA } from './korea3d.js';
import { homes, HS } from './world3d28.js';
import { redo } from './rework3d8.js';
const { sin, cos, PI, max, min, abs, pow, round, floor, atan2, sqrt, exp, sign } = Math, TAU = PI * 2, K = '전국 랜드마크', S = '서울 랜드마크', G1 = ['주변', 0, 1, 1, 1], GRD = { ground: ['지형', 'soil', '#ffffff'] };
const C3 = (c, n) => c.map(v => v * n), lerpC = (a, b, t) => a.map((v, i) => mix(v, b[i], clamp(t))), nz = (x, z, k = .4) => 1 + .07 * wob(x * k, z * k, 5), DIRT = [.5, .43, .325], PAVE = [.5, .47, .41];
const BOATS = { boat: ['유람선', 'satin', '#e4dfd2'], bglass: ['유람선 창', 'gloss', '#4d5f68'], foam: ['물살', 'plaster', '#dfe6e4'] };
const PCOL = ['#c9665a', '#d9b45c', '#5f94a8', '#7fa36a', '#d48fa0', '#e8e2d2'];
const COT = { cot: ['집 벽', 'plaster', '#ffffff'], tileR: ['집 지붕', 'tile', '#8b8078'], win: ['집 창', 'pane', '#565f60'] };

// ───── 성산일출봉 ─────
{ const i = KOREA.findIndex(m => m.id === 'ilchulbong'), old = KOREA[i]; KOREA[i] = { ...old, desc: '바다에서 솟은 화산 분화구. 아흔아홉 바위 봉우리가 왕관처럼 둘러선 가장자리와 풀로 덮인 오목한 안쪽, 바다로 곧게 떨어지는 벼랑, 완만한 잔디 비탈을 오르는 탐방로, 유채밭이 있는 성산 마을과 모래 해변을 담았어요.', slots: { ...GRD, ...HS, water: ['바다', 'water', '#ffffff'], bloomY: ['유채꽃', 'petal', '#d8b83f'], wallB: ['검은 돌담', 'ashlar', '#5a5650'], pathI: ['탐방로', 'plaster', '#cbbd9f'], roadI: ['찻길', 'asphalt', '#8b8984'], stoneR: ['갯바위', 'plaster', '#6b645b'], ...TREE, ...PINE, ...BOATS }, params: { h: ['봉우리 높이 (m)', 90, 280, 180, 5], c: ['분화구 깊이', .2, 1, .5, .02], n: ['마을 집', 0, 1, .9, .05], g: G1 }, cam: { az: -34, el: 21, z: .46, y: -.6, x: .5 }, build: p => {
  const [o, put] = start(), f = rnd(5000), X = 560, Z0 = -420, Z1 = 430, cx = 170, cz = -70, W = -1.15; // W: 완만한 비탈이 향한 쪽(서쪽)
  const PK = Array.from({ length: 58 }, (_, i) => [(i + 1.7 * hash(i, 1)) / 58 * TAU, .12 + .88 * pow(hash(i, 2), 1.3), .6 + 1.5 * hash(i, 3)]), da = (a, b) => { const d = abs(a - b) % TAU; return min(d, TAU - d); }, west = a => pow(max(0, cos(a - W)), 1.6);
  const R0 = a => 232 * (1 + .05 * sin(a * 2 + 1) + .03 * sin(a * 5) + .015 * sin(a * 11)), JT = new Float32Array(1441); for (let k = 0; k <= 1440; k++) { const a = k / 1440 * TAU; let m = 0; for (const [b, h, w] of PK) m = max(m, h * max(0, 1 - pow(da(a, b) / (.075 * w), 1.5))); JT[k] = m; } const jag = a => { const t = ((a % TAU) + TAU) % TAU / TAU * 1440, k = floor(t); return mix(JT[k], JT[min(1440, k + 1)], t - k); };
  const pol = (x, z) => [atan2(x - cx, z - cz), hypot(x - cx, (z - cz) * 1.05)], coast = (x, z) => { const u = x + 350 + 34 * sin(z * .009), v = z - 30, a = atan2(u, v), e1 = 1 - hypot(u / 262, v / 372) + .045 * sin(a * 5) + .025 * sin(a * 11), t = clamp((x + 210) / 300), e2 = x < 190 && x > -270 ? (112 - 34 * t - abs(z - (52 - 96 * t))) / 220 : -1; return max(e1, e2) * 220; }; // 바닷가까지 거리 비슷한 값(m)
  const mount = (x, z) => { const [a, r] = pol(x, z), R = R0(a), w = west(a), top = p.h * (.79 - .1 * w), j = p.h * .27 * jag(a) * (1 - .45 * w), n = wob(x * .035, z * .035, 5); if (r < R) { const t = r / R, fl = top * (1 - p.c); return mix(fl + 4 * wob(x * .015, z * .015, 4), top, pow(clamp((t - .5) / .44), 2.1)) + j * ease(clamp((t - .86) / .1)) + 5 * n * clamp((t - .5) * 3); } const L = R * (.16 + 1.35 * w), t = (r - R * 1.02) / L, k = clamp(1 - t); if (t > 1.2) return -99; return t > 1 ? -40 * (t - 1) * (1 - w) * 5 - (w > .3 ? 0 : 6) : (top * (w > .25 ? mix(pow(k, .8), pow(k, 1.25), clamp((w - .25) * 2)) : pow(k, .5)) + j * (1 - ease(clamp(t / mix(.3, .1, w)))) + 7 * n * sin(clamp(t) * PI) * (1 - .8 * w)); };
  const H = (x, z) => { const c = coast(x, z), l = c > 0 ? 6 * pow(clamp(c / 18), .8) + 9 * clamp((c - 14) / 120) + 1.4 * wob(x * .014, z * .014, 3) : max(-26, c * .22); return max(mount(x, z), l); };
  const FD = [[-430, 176, 126, 84, 1], [-300, 226, 116, 88, 1], [-440, 280, 120, 90, 0], [-456, -96, 96, 96, 1], [-440, 10, 90, 84, 2], [-320, 318, 104, 70, 2]], inF = (x, z, e = 0) => FD.find(([a, b, w, d]) => abs(x - a) < w / 2 + e && abs(z - b) < d / 2 + e), RD = [[-545, 118, -196, 66], [-372, -250, -366, 350], [-236, -90, -222, 176]], dl = (x, z) => min(...RD.map(([a, b, c, d]) => { const l = hypot(c - a, d - b), t = clamp(((x - a) * (c - a) + (z - b) * (d - b)) / l / l); return hypot(x - mix(a, c, t), z - mix(b, d, t)); }));
  cliffs(put, H, X, Z0, Z1, -34, (x, y, z, ny) => { const [a, r] = pol(x, z), R = R0(a), n = nz(x, z, .05), c = coast(x, z), s = .5 + .5 * wob(x * .02, z * .02, 5); if (mount(x, z) > c * .1 + 3 && r < R * 2.6) { const g = r < R * .95 ? lerpC([.17, .215, .07], [.27, .3, .11], s) : lerpC([.25, .31, .1], [.34, .37, .14], s), k = lerpC([.27, .235, .19], [.5, .445, .36], .5 + .5 * wob(y * .09 + x * .01, z * .012, 5)); return C3(lerpC(k, g, clamp((ny - .6) * 6 + .35 * wob(x * .05, z * .05, 4))), n); } if (c < 9) return C3(c < -2 ? [.2, .24, .22] : lerpC([.33, .3, .255], [.47, .42, .34], clamp(c / 6)), n); const q = inF(x, z); return C3(q ? q[4] === 1 ? [.4, .36, .09] : q[4] ? [.36, .27, .19] : lerpC([.2, .29, .08], [.33, .38, .13], (floor(z / 7) & 1) * .5) : lerpC([.24, .3, .1], [.42, .38, .26], clamp(.35 + .5 * wob(x * .03, z * .03, 5))), n); }, 380, 290, { k: 20, t: 2.1, m: 3, s0: .85, s1: .8, d: .85, cap: 420000, ok: (x, y) => clamp((y - 8) / 14) });
  pool(put, -X + .4, X - .4, Z0 + .4, Z1 - .4, -33.6, (x, z) => { const h = H(x, z); return h > 7 ? -6 : .9 * wob(x * .045, z * .07, 5) + .5 * wob(x * .13, z * .16, 4) - .3; }, (x, y, z) => { const h = H(x, z), d = clamp(-h / 13), fo = clamp(1.25 - abs(h + 1.6 + 1.6 * wob(x * .06, z * .06, 5)) * .62) + (mount(x + (cx - x) * .035, z + (cz - z) * .035) > 12 ? .55 : 0); return C3(lerpC(lerpC([.17, .44, .45], [.045, .19, .28], d), [.8, .86, .86], clamp(fo) * .8), 1 + .09 * wob(x * .03, z * .06, 5)); }, 330, 260);
  // 찻길과 탐방로, 계단
  for (const [a, b, c, d] of RD) put('roadI', flat(sheet(60, 1, (u, v) => { const l = hypot(c - a, d - b), nx = (d - b) / l, n = -(c - a) / l, x = mix(a, c, u) + nx * (v - .5) * -9, z = mix(b, d, u) + n * (v - .5) * -9; return [x, max(H(x, z), 3) + 1.1, z]; }, { su: 40, sv: 1 })));
  { const S = [], n = 190; for (let k = 0; k <= n; k++) { const t = k / n, a = W + .2 * sin(t * 13) * (1 - t * .5) - .05, r = mix(R0(W) * 1.93, R0(W) * .985, t), x = cx + sin(a) * r, z = cz + cos(a) * r / 1.05; S.push([x, H(x, z) + .3, z]); } const G = []; for (let k = 0; k < n; k++) { const a = S[k], b = S[k + 1], l = hypot(b[0] - a[0], b[2] - a[2]); G.push([[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - .6, (a[2] + b[2]) / 2], [-atan2(b[1] - a[1], l), atan2(b[0] - a[0], b[2] - a[2]), 0, 'YXZ'], [4.6, 1.5, hypot(l, b[1] - a[1]) + .8]]); } put('pathI', many(B1, G)); }
  // 마을 집과 유채밭
  { const L = [], C = ['#e9e3d6', '#d9d0bf', '#e4d6bd', '#cfd6d6', '#dcc7b2'], RC = ['#b06a50', '#5f7f90', '#8a6a5a', '#7a8c7c', '#5f6165', '#c08a58']; if (p.n) for (const [x, z] of scatter(f, 9000, -X + 14, -196, -300, 372, 16.5, (x, z) => coast(x, z) > 20 && !inF(x, z, 9) && dl(x, z) > 12 && wob(x * .012, z * .012, 4) > -.55).slice(0, 420 * p.n)) L.push([x, z, (f() < .5 ? 0 : PI / 2) + .14, 9 + f() * 5, 8 + f() * 3, f() < .16 ? 9 + f() * 4 : 3.6 + f() * 2.4, C[floor(f() * 5)], RC[floor(f() * 6)], f() < .4 ? 1 : 0]); if (L.length) homes(put, L, H, f, { pitch: .26, chim: .1, shut: 0 }); const B = [], N = []; for (const [a, b, w, d, k] of FD) { if (k === 1) for (let i = 0; i < 1100; i++) { const x = a + (f() - .5) * w * .96, z = b + (f() - .5) * d * .95; if (abs(((z - b) / 7 % 1 + 1) % 1 - .5) < .1) continue; B.push([[x, H(x, z) + .5, z], [f(), f() * 6, 0], 2 + f() * 1.6, shadeOf(f, 1, .2)]); } for (const [x0, z0, x1, z1] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1], [0, -1, 0, 1]]) { const l = hypot((x1 - x0) * w, (z1 - z0) * d) / 2, n = round(l / 2.6); for (let i = 0; i < n; i++) { const x = a + mix(x0, x1, i / n) * w / 2, z = b + mix(z0, z1, i / n) * d / 2; if (coast(x, z) > 9) N.push([[x, H(x, z) + .3, z], [f(), f() * 6, 0], [3, 2.6, 2.6], shadeOf(f)]); } } } put('bloomY', many(tuft, B)); put('wallB', many(flat(rbox(1, 1, 1, .26, 1)), N)); }
  if (p.g) { const ring = (x, z) => { const [a, r] = pol(x, z); return [a, r / R0(a)]; }, free = (x, z) => coast(x, z) > 15 && !inF(x, z, 6) && dl(x, z) > 9; pineList(put, [...scatter(f, 5000, -X + 8, 150, -300, 372, 13, (x, z) => { const [a, q] = ring(x, z); return q > 1.7 && free(x, z) && wob(x * .013 + 4, z * .013, 4) > .05; }), ...scatter(f, 2600, -100, 440, -330, 210, 11, (x, z) => { const [a, q] = ring(x, z); return q < .84 && q > .5 && wob(x * .02, z * .02, 4) > -.1; })].slice(0, 620).map(([x, z]) => [x, z, H(x, z) - .4]), f, 9); wood(o, scatter(f, 3000, -X + 8, -200, -300, 372, 24, (x, z) => free(x, z) && coast(x, z) > 24).slice(0, 170).map(([x, z]) => [x, z, 4 + f() * 2, 4 + f() * 2]), H, f, 40); const Q = []; for (let i = 0; i < 1500 && Q.length < 330; i++) { const a = f() * TAU; if (west(a) > .42) continue; const r = R0(a) * (1.16 + f() * .1), x = cx + sin(a) * r, z = cz + cos(a) * r / 1.05, h = H(x, z); if (h > 4 || h < -9 || abs(x) > X - 12 || z < Z0 + 12) continue; Q.push([x, z, 5 + f() * f() * 15]); } stones(put, 'stoneR', Q, H, f, .1); boat(put, -40, 300, .4, 2.6, 30); boat(put, 300, 330, 0, -.6, 30); }
  return fit(o, old.unit, .12); } }; }
