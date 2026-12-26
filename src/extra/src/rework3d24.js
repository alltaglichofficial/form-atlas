// 예전 세계·서울 명소의 둘레를 넓게 다시 지음 4: 천단, 연꽃 사원, 버킹엄 궁전, 링컨 기념관, 브라질리아 대성당, 올림픽주경기장, 하버브리지, 후시미이나리·빌라 사보아(카드 구도)
import { soft, lathe, rbox, cyl, wob } from './geo3d.js';
import { rnd, mix, clamp, ease, move, many, rods, slabBox, shadeOf } from './kit3d.js';
import { tuft } from './seoul3d.js';
import { B1, flat } from './arch3d.js';
import { WORLD } from './world3d.js';
import { box } from './world3d17.js';
import { TREE, STREET } from './rework3d3.js';
import { scatter, LAMP, lamps, roadLine, boat } from './rework3d5.js';
import { CITY, neighbors, TONE } from './rework3d6.js';
import { redo } from './rework3d8.js';
import { GL, glassy } from './rework3d10.js';
import { crowd, FOLK } from './rework3d12.js';
import { wood, tinted } from './korea3d15.js';
import { land, ground, pineList } from './rework3d13.js';
import { hall, putAt } from './korea3d9.js';
import { cedars } from './korea3d18.js';
import { pool } from './world3d23.js';
import { GN, lerpC, as, G, HN, ST } from './rework3d21.js';
import { APT, apts } from './rework3d22.js';
import { PALM, palms } from './korea3d23.js';
import { hypot } from './fast.js';
const { sin, cos, PI, max, min, abs, pow, round, floor, atan2, exp } = Math, TAU = PI * 2, W = { waterN: ['물', 'water', '#ffffff'] }, FIR = { pine: ['측백나무 잎', 'foliage', '#5d7550'], pinewood: ['측백나무 줄기', 'bark', '#7a5f4d'] };
const PAVE = [.56, .52, .45], RED = [.46, .27, .2], C3 = (c, n) => c.map(v => v * n), noise = (x, z) => 1 + .06 * wob(x * .4, z * .4, 5), wput = put => as(put, { water: 'waterN' });
const DEEP = (x, z, a = [.05, .1, .1]) => C3(a, 1 + .14 * wob(x * .16, z * .1, 5));
// 붉은 꽃·흰 꽃 화단
const FLW = { flw: ['꽃', 'petal', '#ffffff'] }, bed = (put, L, y, f, C) => { const B = []; for (const [x, z, w, d, n] of L) for (let i = 0; i < n; i++) B.push([[x + (f() - .5) * w, y + .25 + f() * .2, z + (f() - .5) * d], [f(), f() * 6, f()], [.34, .3, .34], C[floor(f() * C.length)]]); put('flw', many(lathe(soft([[0, 0], [.8, .15], [1, .7], [.55, 1.2], [0, 1.2]], 3), { seg: 7 }), B)); };

// ───── 천단: 붉은 담과 동서 전각, 남쪽 큰길, 측백나무 숲 ─────
redo('tiantan', { ...GN, ...HN, ...ST, ...FIR, ...TREE, ...FOLK, wallR: ['붉은 담', 'plaster', '#a5503f'], roofU: ['담 기와', 'tile', '#45607a'], trimU: ['큰길 난간', 'plaster', '#ddd7ca'] }, (p, put, o) => {
  const f = rnd(1420), X = 148, Z0 = -128, Z1 = 168, H = () => -.66, cw = 80, z0 = -78, z1 = 88, ax = (x, z) => abs(x) < 14 && z > 40;
  land(G(put), (x, z) => H() - (max(abs(x) - cw, z - z1, z0 - z) > 1 ? .5 + .25 * wob(x * .05, z * .05, 4) : 0), X, Z0, Z1, -5, (x, y, z) => { const n = noise(x, z), c = max(abs(x) - cw, z - z1, z0 - z) < 1, g = c ? 1 + .05 * ((floor(x / 2.2) + floor(z / 2.2)) % 2) : 1; return c || abs(x) < 15 && z > 40 ? C3(PAVE, n * g) : abs(max(abs(x) - cw, z0 - z) - 12) < 2.4 ? C3([.5, .45, .36], n) : ground(x * .7, y, z * .7, 1); }, 230, 230);
  const seg = (a, b, c, d, h = 5.2) => { const l = hypot(c - a, d - b), r = -atan2(d - b, c - a), x = (a + c) / 2, z = (b + d) / 2; put('wallR', move(slabBox(l + 1, h + .6, 1.3).rotateY(r), x, -1.2, z)); const R = lathe(soft([[0, 0], [1, 0], [.9, .24], [.16, 1.1], [0, 1.15]], 4), { seg: 4 }); for (const s of [1, -1]) { const m = slabBox(l + 1.8, .22, 1.5).rotateX(s * .6).translate(0, h - .3, s * .62).rotateY(r); put('roofU', move(m, x, 0, z)); } put('roofU', move(slabBox(l + 1.8, .34, .4).rotateY(r), x, h + .02, z)); const n = round(l / .9), T = []; for (let i = 0; i < n; i++) { const u = ((i + .5) / n - .5) * l; for (const s of [1, -1]) T.push([[x + cos(r) * u + sin(r) * s * .66, h - .2, z - sin(r) * u + cos(r) * s * .66], [s * .6, 0, 0], [.2, .16, 1.5]]); } if (abs(r) < .01) put('roofU', many(B1, T)); };
  seg(-cw, z0, cw, z0); seg(-cw, z0, -cw, z1); seg(cw, z0, cw, z1); seg(-cw, z1, -17, z1); seg(17, z1, cw, z1);
  const Q = (s, g) => put(s === 'tile' ? 'roofU' : 'n_' + s, g), h0 = -.6; putAt(Q, hall({ w: 27, d: 9, h: 5.4, nx: 5, nz: 2, over: 2, rh: 4.6, n: 50, bk: 1, beasts: 0 }), 0, h0, z1, 0); putAt(Q, hall({ w: 25, d: 11, h: 6, nx: 5, nz: 3, over: 2.2, rh: 5, n: 50, bk: 1, beasts: 0 }), 0, h0, -68, 0); for (const s of [1, -1]) putAt(Q, hall({ w: 38, d: 9, h: 5.4, nx: 9, nz: 2, over: 1.9, rh: 4.4, n: 60, bk: .9, beasts: 0 }), s * 66, h0, 6, -s * PI / 2);
  for (const s of [1, -1]) { const S = [], n = 34; for (let i = 0; i < n; i++) { const z = 96 + i * 2.1; S.push([[s * 14, -.8, z], null, [.4, 1.7, .4]], [[s * 14, -.8, z + 1.05], null, [.18, 1.2, 1.75]]); } put('trimU', many(B1, S)); } box(put, 'trimU', -5, 5, -.7, -.5, 50, Z1 - .2);
  { const off = (x, z) => max(abs(x) - cw, z - z1, z0 - z) > 3 && !(abs(x) < 19 && z > 60) && abs(max(abs(x) - cw, z0 - z) - 12) > 3.4, T = scatter(f, 620, -X + 3, X - 3, Z0 + 3, Z1 - 3, 6, off); cedars(put, T.filter((_, i) => i % 4), () => -1.2, f, 9, 6); wood(o, T.filter((_, i) => i % 4 === 0).map(([x, z]) => [x, z, 2.6 + f(), 3.4 + f() * 1.4]), () => -1.2, f, 80); }
  crowd(put, f, [...Array.from({ length: 170 }, () => { const x = (f() - .5) * 140, z = -60 + f() * 145; return hypot(x, z) > 52 && abs(abs(x) - 66) > 8 ? [x, -.62, z] : [(f() - .5) * 24, -.62, 100 + f() * 60]; }), ...Array.from({ length: 50 }, () => [(f() - .5) * 24, -.62, 98 + f() * 64])]);
}, { cam: { az: -22, el: 15, z: .32, y: -.2 } });

// ───── 연꽃 사원: 못 아홉 개와 붉은 길, 넓은 잔디 정원 ─────
redo('lotustemple', { ...GN, ...W, ...FLW, ...TREE, ...LAMP, ...FOLK, ...PALM }, (p, put, o) => {
  const f = rnd(1986), X = 170, Z0 = -150, Z1 = 190, N = 9, loc = (x, z) => { const a = atan2(x, z), k = round(a / TAU * N) / N * TAU; return [x * cos(k) - z * sin(k), x * sin(k) + z * cos(k)]; }, pd = (x, z) => { const [u, r] = loc(x, z), t = (r - 49.6) / 11.6; if (abs(t) >= 1.2) return 9; const w = 8.8 * mix(.78, 1.12, (t + 1) / 2); return (hypot(u / w, t) - 1) * 8.8; }, H = (x, z) => { const d = pd(x, z); return d < 0 ? -.3 - 1.1 * clamp(-d / .8) : -.3; };
  const way = (x, z) => { const r = hypot(x, z), a = atan2(x, z), k = (round(a / TAU * N - .5) + .5) / N * TAU, u = abs(x * cos(k) - z * sin(k)); return min(abs(r - 67) - 3, r < 66 ? u - 2.6 : 99, abs(x) - (z > 64 ? 7 : -9), abs(r - 118) - 2.4, r > 66 && r < 118 && (round(a / TAU * N - .5) + 9) % 3 === 0 ? u - 2 : 99, r < 41 ? -3 : 99); };
  land(G(put), H, X, Z0, Z1, -5, (x, y, z) => { const n = noise(x, z), d = pd(x, z), g = ground(x * .8, 0, z * .8, 1), s = floor(z / 1.5) % 2 ? 1.05 : .95; return d < .9 ? C3([.6, .55, .47], n) : lerpC(g, C3(RED, n * s), clamp(-way(x, z) * 2 + .5)); }, 340, 340);
  pool(wput(put), -64, 64, -64, 64, -4.95, (x, z) => pd(x, z) < .5 ? -.5 + .015 * wob(x * .8, z * .6, 4) : -4.9, (x, y, z) => DEEP(x, z, [.07, .17, .18]), 260, 260);
  { const E = [], hg = (r, w) => { const n = round(r * TAU / .8); for (let i = 0; i < n; i++) { const a = i / n * TAU, x = sin(a) * r, z = cos(a) * r; if (way(x, z) > .4) E.push([[x, .15, z], [f(), f() * 6, 0], [w, .7, w], shadeOf(f, 1, .12)]); } }; hg(71.4, .62); hg(114.4, .62); hg(121.6, .62); put('tree', many(tuft, E)); const B = []; for (let i = 0; i < 27; i++) { const a = (i + .5) / 27 * TAU, x = sin(a) * 77, z = cos(a) * 77; if (way(x, z) > 4) B.push([x, z, 6, 6, 90]); } for (const s of [1, -1]) for (let z = 78; z < 180; z += 14) B.push([s * 10.4, z, 3, 9, 90]); bed(put, B, -.35, f, ['#c9676b', '#e3d9c8', '#d39a58', '#b8587a']); }
  { const T = scatter(f, 420, -X + 3, X - 3, Z0 + 3, Z1 - 3, 7.4, (x, z) => { const r = hypot(x, z); return r > 82 && way(x, z) > 3 && !(abs(x) < 16 && z > 60) && (r > 124 || f() < .3); }); wood(o, T.map(([x, z]) => [x, z, 2.6 + f() * 1.2, 3.8 + f() * 1.6]), () => -.35, f, 100); const L = []; for (const s of [1, -1]) for (let z = 74; z < Z1 - 4; z += 9) L.push([s * 14, z, 7 + f() * 2]); palms(put, L, () => -.3, f); }
  lamps(put, Array.from({ length: 18 }, (_, i) => [sin(i / 18 * TAU + .17) * 71, cos(i / 18 * TAU + .17) * 71]), -.3, 3.6); crowd(put, f, [...Array.from({ length: 130 }, () => [(f() - .5) * 12, -.28, 44 + f() * 140]), ...Array.from({ length: 90 }, () => { const a = f() * TAU, r = 64.5 + f() * 5; return [sin(a) * r, -.28, cos(a) * r]; })]);
}, { cam: { az: -14, el: 14, z: .29, y: .3 } });

// ───── 버킹엄 궁전: 기념비 광장과 큰 가로수길, 두 공원 ─────
redo('buckingham', { ...GN, ...W, ...FLW, ...CITY, ...FOLK }, (p, put, o) => {
  const f = rnd(1703), X = 188, Z0 = -190, Z1 = 236, H = (x, z) => -.64 - (lk(x, z) < 0 ? 1.2 * clamp(-lk(x, z) / 3) : 0), lk = (x, z) => (hypot((x + 104) / 58, (z - 172 - 8 * sin(x * .05)) / 17) / (1 + .1 * sin(x * .09)) - 1) * 17, way = (x, z) => min(max(abs(x) - 18, 112 - z), abs(z - 59) - 13, max(hypot(x, z - 82) - 45, 0), max(abs(x - 60 - (z - 112) * .5) - 2, 112 - z), abs(lk(x, z) - 6) - 1.6, max(abs(z - 24 - .3 * x) - 2, 96 - x), max(abs(z + 40 + .5 * x) - 1.8, abs(x + 140) - 44));
  land(G(put), H, X, Z0, Z1, -6, (x, y, z) => { const n = noise(x, z); return abs(x) < 60 && z > -108 && z < 50 ? C3(PAVE, n) : lerpC(ground(x * .6, 0, z * .6, 1), C3(z > 112 && abs(x) < 18 || abs(z - 59) < 14 || hypot(x, z - 82) < 46 ? [.52, .43, .36] : PAVE, n), clamp(-way(x, z) * 1.5 + .5)); }, 270, 300);
  pool(wput(put), -170, -40, 146, 204, -5.95, (x, z) => lk(x, z) < .8 ? -1 + .02 * wob(x * .5, z * .4, 4) : -5.9, (x, y, z) => DEEP(x, z), 150, 80);
  for (const s of [1, -1]) roadLine(put, s * 92, 59, s * X, 59, 13, -.42, f, 5); roadLine(put, 0, 114, 0, Z1, 20, -.42, f, 8);
  { const T = []; for (const s of [1, -1]) for (const r of [14.4, 22]) for (let z = 124; z < Z1 - 3; z += 9) T.push([s * r, z, 3.2 + f() * .6, 5.4 + f()]); const ok = (x, z) => way(x, z) > 4 && lk(x, z) > 3 && !(abs(x) < 26 && z > 104) && !(abs(x) < 66 && z > -112 && z < 60) && (z < -118 || z > 78 || abs(x) > 70); wood(o, [...T, ...scatter(f, 520, -X + 3, X - 3, Z0 + 3, Z1 - 3, 9, (x, z) => ok(x, z) && (abs(x) > 34 || z < 0 || f() < .2)).map(([x, z]) => [x, z, 3 + f() * 1.6, 4.4 + f() * 2.4])], () => -.7, f, 100); }
  { const B = []; for (const s of [1, -1]) for (let i = 0; i < 9; i++) { const a = .5 + i * .16; B.push([s * sin(a) * 49, 82 + cos(a) * 49 - 2, 5, 5, 90]); } bed(put, B, -.6, f, ['#b8433c', '#c9594a', '#d8a25a']); } lamps(put, [1, -1].flatMap(s => Array.from({ length: 7 }, (_, i) => [s * 11.6, 122 + i * 17])), -.5, 5);
  crowd(put, f, [...Array.from({ length: 150 }, () => { const a = f() * TAU, r = 19 + f() * 5; return [sin(a) * r, -.4, 82 + cos(a) * r]; }), ...Array.from({ length: 110 }, () => [(f() - .5) * 116, -.45, 50.2 + f() * 1.6]), ...Array.from({ length: 50 }, () => [(f() < .5 ? 1 : -1) * (12.6 + f() * 1.2), -.5, 122 + f() * 110])]);
}, { own: 1, drop: ['walk', 'lawn', 'bark', 'tree', 'lamp', 'bulb'], cam: { az: -24, el: 14, z: .34, y: .6, x: -.6 } });

// ───── 링컨 기념관: 긴 연못과 느릅나무 길, 강가 ─────
redo('lincolnmemorial', { ...GN, ...W, ...CITY, ...FOLK, ...ST }, (p, put, o) => {
  const f = rnd(1922), X = 128, Z0 = -128, Z1 = 330, riv = z => -86 - z, H = (x, z) => { const r = hypot(x, z - 2), q = riv(z) + 8 * sin(x * .03); return q > 0 ? -1.5 - 5 * clamp(q / 8) : -1.3 + 1.1 * ease(clamp((60 - r) / 14)) - (abs(x) < 14.6 && z > 84 && z < 316 ? 1.2 : 0); }, way = (x, z) => { const r = hypot(x, z - 2); return min(abs(r - 64) - 6.5, max(abs(abs(x) - 21) - 3, 78 - z, z - 322), max(abs(x) - 17, 38 - z, z - 82), max(abs(z - 74) - 5, abs(x) - 60), abs(abs(x) - 74) - 2.2 + (z < 60 ? 99 : 0)); };
  land(G(put), H, X, Z0, Z1, -9, (x, y, z) => { const n = noise(x, z), r = hypot(x, z - 2); return abs(x) < 16.6 && z > 82 && z < 318 ? C3([.55, .52, .46], n) : lerpC(ground(x * .7, 0, z * .7, 1), C3(abs(r - 64) < 6.6 ? [.3, .29, .28] : PAVE, n), clamp(-way(x, z) * 1.6 + .5)); }, 220, 380);
  pool(wput(put), -14.8, 14.8, 84, 316, -8.95, (x, z) => -1.75 + .012 * wob(x * .5, z * .3, 4), (x, y, z) => DEEP(x, z, [.06, .1, .11]), 30, 180); pool(wput(put), -X + .02, X - .02, Z0 + .02, -78, -8.95, (x, z) => riv(z) + 8 * sin(x * .03) > -4 ? -2.4 + .06 * wob(x * .2, z * .16, 4) : -8.9, (x, y, z) => DEEP(x, z, [.07, .12, .115]), 130, 30);
  { const S = []; for (const s of [1, -1]) S.push([[s * 15.2, -2, 200], null, [1, 1, 234]]); for (const z of [83.4, 316.6]) S.push([[0, -2, z], null, [31, 1, 1]]); put('trimN', many(B1, S)); }
  { const T = []; for (const s of [1, -1]) for (const r of [29, 38, 47, 57, 66]) for (let z = 92; z < Z1 - 6; z += 10.5) T.push([s * r + f() * 2, z + f() * 3, 3.6 + f() * .8, 5.6 + f() * 1.4]); for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, x = sin(a) * 77, z = 2 + cos(a) * 77; if (z < 56 && z > -72) T.push([x, z, 3.4, 5]); } T.push(...scatter(f, 230, -X + 4, X - 4, -74, Z1 - 6, 9, (x, z) => hypot(x, z - 2) > 84 && abs(x) > 80).map(([x, z]) => [x, z, 3.4 + f(), 5 + f() * 2])); T.push(...[-50, -42, 42, 50].flatMap(x => [-8, 10].map(z => [x, z, 2.4, 3])));wood(o, T, () => -1.3, f, 110); }
  lamps(put, [1, -1].flatMap(s => Array.from({ length: 12 }, (_, i) => [s * 25, 92 + i * 20])), -1.3, 4); crowd(put, f, [...Array.from({ length: 90 }, () => [(f() < .5 ? 1 : -1) * (18.5 + f() * 5), -1.28, 84 + f() * 220]), ...Array.from({ length: 80 }, () => [(f() - .5) * 90, -1.28, 70 + f() * 8])]);
}, { own: 1, drop: ['path', 'lawn', 'edge', 'water', 'bark', 'tree', 'lamp', 'bulb'], cam: { az: -26, el: 13, z: .3, y: 1.2, x: -.6 } });

// ───── 브라질리아 대성당: 관청가와 붉은 흙 잔디 ─────
redo('brasilia', { ...GN, ...PALM, ...CITY, ...GL, ...FOLK }, (p, put, o) => {
  const f = rnd(1970), X = 210, Z0 = -230, Z1 = 150, H = () => -.74, rd = z => min(abs(z + 104) - 9, abs(z - 122) - 9), way = (x, z) => min(max(hypot(x, z) - 63, 0), max(abs(x - 18) - 9, 60 - z, z - 112), max(abs(z - .4 * x) - 2.6, 60 - x), max(abs(z + .3 * x) - 2.6, 60 + x), max(abs(x) - 3, z + 60, -95 - z));
  land(G(put), H, X, Z0, Z1, -6, (x, y, z) => { const n = noise(x, z), g = lerpC(ground(x * .6, 0, z * .6, 1), [.36, .24, .13], clamp(.25 + .9 * wob(x * .035, z * .035, 5))); return lerpC(g, C3([.58, .54, .47], n), clamp(max(-way(x, z), -rd(z) + 1) * 1.6 + .5)); }, 260, 250);
  roadLine(put, -X, -104, X, -104, 16, -.68, f, 14); roadLine(put, -X, 122, X, 122, 16, -.68, f, 14); const M = [], SL = []; for (let i = 0; i < 6; i++) { const x = -180 + i * 72; M.push([x, -166, 18, 88, 34]); SL.push([[x - 9.4, -.8, -166], null, [.9, 35.6, 89]], [[x + 9.4, -.8, -166], null, [.9, 35.6, 89]], [[x, 34, -166], null, [19.6, 1.2, 89.6]]); } glassy(put, M); put('white', many(B1, SL));
  { const ok = (x, z) => way(x, z) > 4 && rd(z) > 5 && !(z < -112 && z > -220 && M.some(([a]) => abs(x - a) < 17)) && !(abs(x) < 72 && z > -66 && z < 100) , T = scatter(f, 300, -X + 3, X - 3, Z0 + 3, Z1 - 3, 9, ok); wood(o, T.filter((_, i) => i % 4).map(([x, z]) => [x, z, 3 + f() * 1.6, 3.6 + f() * 1.8]), H, f, 100); palms(put, [...T.filter((_, i) => i % 4 === 0).map(([x, z]) => [x, z, 9 + f() * 4]), ...Array.from({ length: 20 }, (_, i) => [-190 + i * 20, -92, 11 + f() * 2])], H, f); }
  lamps(put, Array.from({ length: 16 }, (_, i) => [sin(i / 16 * TAU) * 66, cos(i / 16 * TAU) * 66]).filter(([x, z]) => z < 50), -.7, 5); crowd(put, f, Array.from({ length: 120 }, () => { const a = f() * TAU, r = 49 + f() * 12; return f() < .6 ? [sin(a) * r, -.2, cos(a) * r] : [18 + (f() - .5) * 14, -.68, 66 + f() * 44]; }));
}, { own: 1, drop: ['soil', 'lawn', 'bark', 'tree'], cam: { az: -24, el: 12, z: .32, y: .6 } });

// ───── 올림픽주경기장: 한강과 강변 도로, 아파트 단지, 보조경기장 ─────
redo('stadium', { ...GN, ...W, ...CITY, ...APT, ...FOLK }, (p, put, o) => {
  const f = rnd(1988), X = 350, Z0 = -390, Z1 = 270, bank = x => -262 + 10 * sin(x * .012), H = (x, z) => z < bank(x) ? -2.2 - 6 * clamp((bank(x) - z) / 14) : -2.2, el = (x, z, m = 0) => hypot(x / (176 + m), z / (148 + m)), tr = (x, z) => { const u = max(0, abs(z - 20) - 42); return hypot(x - 268, u); }, way = (x, z) => { let k = min((el(x, z, 18) - 1) * 150, abs(z - 224) - 13, abs(z + 222) - 13, abs(x + 226) - 9); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + PI / 8, u = x * cos(a) - z * sin(a); if (x * sin(a) + z * cos(a) > 0 && abs(z) < 212 && x > -218 && x < 214) k = min(k, abs(u) - 7); } return k; };
  land(G(put), H, X, Z0, Z1, -11, (x, y, z) => { const n = noise(x * .3, z * .3), t = tr(x, z), g = ground(x * .3, 0, z * .3, 1); if (t < 47) return t < 30 ? C3([.17, .25, .09], n) : C3(floor((t - 30) / 2.1) % 2 ? [.4, .17, .12] : [.44, .2, .145], n); return z < bank(x) + 3 ? C3([.4, .38, .33], n) : lerpC(g, C3([.52, .5, .45], n), clamp(-way(x, z) * .7 + .5)); }, 260, 260);
  pool(wput(put), -X + .02, X - .02, Z0 + .02, -248, -10.95, (x, z) => z < bank(x) + 4 ? -3.4 + .12 * wob(x * .06, z * .05, 5) : -10.9, (x, y, z) => DEEP(x * .3, z * .3, [.06, .13, .14]), 220, 60);
  roadLine(put, -X, 224, X, 224, 24, -2.15, f, 26); roadLine(put, -X, -222, X, -222, 24, -2.15, f, 26); roadLine(put, -226, -208, -226, 210, 15, -2.12, f, 12);
  { const A = []; for (let i = 0; i < 6; i++) for (const x of [-268, -318]) A.push([x, -178 + i * 70, PI / 2 * 0, 42, 13, 40 + f() * 12]); apts(put, A, () => -2.2, f); }
  { const T = scatter(f, 900, -X + 5, X - 5, -250, Z1 - 5, 11, (x, z) => way(x, z) > 5 && tr(x, z) > 53 && el(x, z, 30) > 1 && !(x < -240 && abs(((z + 178 + 350) % 70)) < 15) && !(x < -240 && abs(((z + 178 + 350) % 70) - 70) < 15)); wood(o, T.map(([x, z]) => [x, z, 4.4 + f() * 2, 5.4 + f() * 3]), () => -2.2, f, 56); }
  crowd(put, f, Array.from({ length: 260 }, () => { const a = f() * TAU, k = 1.02 + f() * .1; return [sin(a) * 180 * k, -2.1, cos(a) * 152 * k]; })); for (const [x, z, r] of [[-120, -330, .1], [90, -316, 3], [240, -350, .2]]) boat(as(put, { boat: 'signb', bglass: 'sglass', foam: 'signb' }), x, z, -3.2, r, 34);
}, { cam: { az: -24, el: 18, z: .38, y: .2 } });

// ───── 하버브리지: 도심 고층 건물과 항구의 배 ─────
redo('harbourbridge', { ...GL, ...CITY }, (p, put, o) => {
  const f = rnd(1932), T = [], N = []; for (const [x, z, h] of [[322, -128, 150], [352, -96, 190], [388, -134, 170], [404, -88, 128], [310, -84, 104], [366, -152, 120], [336, -156, 96], [396, -52, 92]]) T.push([x, z, 22 + f() * 8, 22 + f() * 8, h]); glassy(put, T); for (const [x, z] of scatter(f, 46, 296, 410, -160, 160, 24, (x, z) => abs(z) > 40 && !T.some(t => hypot(t[0] - x, t[1] - z) < 27))) N.push([x, z, 16 + f() * 5, 16 + f() * 5, 44 + f() * 52, TONE[floor(f() * TONE.length)]]); for (const [x, z] of scatter(f, 40, -412, -300, -160, 160, 24, (x, z) => abs(z) > 40)) N.push([x, z, 16 + f() * 5, 15 + f() * 5, 38 + f() * 40, TONE[floor(f() * TONE.length)]]); neighbors(put, N, f);
  const W0 = as(put, { boat: 'signb', bglass: 'sglass', foam: 'signb' }); for (const [x, z, r, l] of [[-150, 92, .3, 46], [168, 112, 2.6, 52], [40, -70, .2, 48], [-190, -96, 2.9, 40], [208, -30, .5, 34]]) boat(W0, x, z, -.6, r, l);
}, { own: 1, drop: ['side', 'sglass', 'strim'], cam: { az: -26, el: 12, z: .52, y: 0 } });

// 카드에서 멀리 보이던 모형을 가까이
const CAM = { fushimiinari: { az: -9, el: 13, z: .46, y: -3.2 }, savoye: { az: -30, el: 13, z: .46, y: -.6 }, himeji: { az: -26, el: 14, z: .5, y: 1 } };
for (const id in CAM) WORLD.find(q => q.id === id).cam = CAM[id];
