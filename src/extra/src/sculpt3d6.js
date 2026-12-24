// 단계별 조각으로 다시 만든 낙타와 알파카
import * as THREE from 'three';
import { mix, tint, rnd } from './kit3d.js';
import { hypot } from './fast.js';
import { wob } from './geo3d.js';
import { pipe } from './food3d.js';
import { curveOf } from './tool3d.js';
import { addZoo as add, on, pelt, calm, ss, V } from './zoo3d.js';
import { whole } from './zoo3d2.js';
import { eyes } from './zoo3d3.js';
import { near0 } from './breed3d.js';
import { FARM_GROUP, WILD_GROUP } from './wild3d.js';
import { fcap, tag, ell, cap, mir, join, less, bell, strands } from './sculpt3d.js';
import { STAGE, frame, stages, assemble, LIPS, fleece } from './sculpt3d2.js';
import { walk } from './sculpt3d4.js';
const { sin, cos, abs, max, min, pow, sign, PI } = Math, TAU = PI * 2;

/* 낙타과 공통: 머리 9칸, 가는 다리, 두 갈래 윗입술. o.nt 주둥이 길이 */
const headOf = (o, fine) => { const nt = o.nt; let h = join([ell(0, 1.7, -1.7, 1.75, 2.35, 1.8)], [mir(ell(.9, 2.9, -2.8, .85, 1.9, 1.35)), .8], [fcap([0, 2.3, -1.5], [0, nt - .8, -2.0], 1.55, 1.12, .92), 1.1], [cap([0, 3.4, -3.2], [0, nt - 1.4, -3.0], .82, .72), .7], [ell(0, nt - .1, -2.15, 1.05, .95, 1.10), .6]);
  if (fine) h = less(less(less(join([h], [mir(ell(1.40, 2.6, -.72, .70, 1.1, .60)), .6], [ell(0, nt * .66, -.70, .70, nt * .28, .52), .8], [mir(ell(.50, nt + .42, -2.30, .52, .55, .78)), .35], [ell(0, nt - .15, -3.30, .72, .72, .42), .35]), mir(cap([.42, nt + .52, -1.18], [.86, nt + .05, -1.42], .09, .07)), .14), cap([0, nt + .95, -1.7], [0, nt + .80, -2.9], .05), .22), mir(cap([1.35, 4.2, -.9], [1.15, nt - 1.4, -1.4], .12, .1)), .5); return h; };
const camelid = o => { const H = o.H, EY = H.from(o.ey), ear0 = o.ear, ear = tag(near0(ear0, o.ec, 5), o.ec, 5), inn = o.inn; return {
  K: o.K, step: .30, R: o.R, C: o.C, turn: o.turn, trunk: [...o.trunk, ['두개골', H.from([0, 0, -1.6]), H.from([0, 3.6, -1.7]), 1.9, 1.8, .95], ['주둥이', H.from([0, 3.8, -1.8]), H.from([0, o.nt, -2.1]), 1.4, 1.15, .92]],
  legs: walk(o.F, o.B, o.RF, o.RB),
  body: (legs, fine) => { const h = headOf(o, fine), hc = H.from([0, 4, -1.8]), hd = tag(near0((x, y, z) => h(...H.to(x, y, z)), hc, 6.4), hc, 6.4);
    // 넓적한 발: 두 발가락 사이가 갈라짐
    const pads = legs.map(([s, P]) => { const [x, , z] = P[P.length - 1], w = o.pad, e = ell(s * x, .62 * w, z + .30 * w, 1.05 * w, .78 * w, 1.35 * w); return [fine ? less(e, cap([s * x, 1.0 * w, z + 1.0 * w], [s * x, .1, z + 1.9 * w], .08 * w, .16 * w), .22 * w) : e, .5 * w]; });
    const T = join(...o.torso, ...fine ? o.muscle : []), t = fine ? o.cut.reduce((a, [q, k]) => less(a, q, k), T) : T; return { f: assemble(t, legs, fine, { J: o.J, hip: 2.1, more: [[hd, 1.2], [ear, .5], ...pads] }), H }; },
  parts: ({ f }, legs, p) => [...eyes(f, EY, o.er, -.52 * o.er, [1, .04, .44], { iris: '#26170e', pupil: .72 }, 'a', { w: 1.04, h: o.eh, l: .54, tilt: .10, th: 1.2, k: .9, d: .15 }), ...LIPS(f, H, [[0, o.nt + .62, -2.95], [.45, o.nt + .3, -3.12], [.86, o.nt - .9, -3.05], [1.05, o.nt - 2.2, -2.85]], .05).map(g => ['dark', g]),
    // 긴 속눈썹
    ['dark', strands(Array.from({ length: 34 }, (_, i) => { const s = i % 2 ? 1 : -1, e = (i >> 1) / 16 - .5, q = H.from([s * (o.ey[0] + .10), o.ey[1] + e * 1.05 * o.er * 1.5, o.ey[2] + .34 * o.er]), [a] = on(f, q, .02), L = .62 * o.er / .6; return [a, [a[0] + s * L * .45, a[1] - .02, a[2] + e * .3], [a[0] + s * L * .85, a[1] - L * .30, a[2] + e * .5]]; }), { n: 120, seg: 4, w: .035, spread: .04, wave: .02, seed: 2, short: .8, out: () => V(0, 1, .2) })],
    ...legs.flatMap(([s, P]) => { const [x, , z] = P[P.length - 1], w = o.pad; return [1, -1].map(q => ['hoof', new THREE.SphereGeometry(1, 22, 14).scale(.34 * w, .32 * w, .46 * w).rotateX(.35).translate(s * x + q * .46 * w, .50 * w, z + 1.42 * w)]); })],
  fur: (g, B, p) => o.fur(g, B, p, { EY, isE: q => ear0(...q) < .3, inn }) }; };
const tailOf = (C, r0, r1, n) => join(...Array.from({ length: n }, (_, i) => { const q = cap(C(i / n), C((i + 1) / n), mix(r0, r1, i / n), mix(r0, r1, (i + 1) / n)); return i ? [q, .12] : [q]; }));

/* ───── 낙타: 어깨 28칸, 아래로 처졌다 올라가는 목 ───── */
const CH = frame([0, 38.6, 20.4], .30), ce = [2.1, 38.9, 19.4], cEar = mir(less(ell(...ce, .58, 1.15, .42, .1, -.55, -.25), ell(2.2, 39.0, 19.75, .38, .85, .32, .1, -.55, -.25), .14));
const camel = h => { const two = h > 1, HU = two ? [[ell(0, 30.6, 4.0, 2.2, 5.0, 2.7, -.08), 2.6], [ell(0, 30.6, -6.2, 2.2, 4.9, 2.7, .10), 2.6]] : [[ell(0, 30.6, -1.4, 2.9, 5.8, 4.9), 3.6]]; return camelid({ H: CH, K: 3.6, nt: 8.4, R: 26, C: [0, 20, 6], ey: [1.62, 2.95, -.86], er: .60, eh: .50, pad: 1.5, J: .86, ear: cEar, ec: [0, 38.9, 19.4], inn: ell(2.2, 39.0, 19.75, .38, .85, .32, .1, -.55, -.25),
  turn: { w: (x, y, z) => ss(27, 36, y) * ss(12, 16, z), c: [0, 32, 18], yaw: .34, roll: -.03 },
  F: [[2.4, 24, 5.6], [2.8, 19.6, 7.4], [2.6, 16.6, 6.0], [2.35, 9.0, 6.5], [2.3, 2.6, 6.3], [2.3, 1.1, 6.9]], B: [[2.4, 24.2, -9.0], [2.9, 17.6, -6.4], [2.4, 11.4, -11.0], [2.25, 2.7, -10.2], [2.25, 1.1, -9.5]], RF: [[2.0, 1.9, .8], [2.1, 1.7, .85], [1.55, 1.0, .92], [.92, .78, .95], [.80, 1.1, 1]], RB: [[3.2, 2.2, .60], [1.9, .98, .74], [.92, .76, .86], [.80, 1.1, 1]],
  trunk: [['가슴', [0, 23.6, 0], [0, 23.0, 8.4], 5.8, 5.6, .74], ['배', [0, 24.4, -12], [0, 24.4, -1], 4.2, 5.4, .84], ...two ? [['앞 혹', [0, 27, 4], [0, 33.6, 4], 2.6, 1.6, .8], ['뒤 혹', [0, 27, -6.2], [0, 33.6, -6.2], 2.6, 1.6, .8]] : [['혹', [0, 27, -1.4], [0, 34, -1.4], 4.2, 2.2, .7]], ['목 아래', [0, 23.4, 9], [0, 24.6, 15.4], 3.6, 2.6, .8], ['목 위', [0, 24.8, 15.6], [0, 36.6, 19.4], 2.5, 1.9, .8]],
  torso: [[ell(0, 23.4, 4.4, 4.6, 6.2, 7.0)], [ell(0, 24.2, -3.4, 4.9, 5.6, 8.0), 3], [ell(0, 25.0, -9.2, 3.9, 4.4, 4.8), 2.6], ...HU, [fcap([0, 24.0, 8.6], [0, 24.4, 14.6], 4.2, 2.7, .78), 3], [fcap([0, 24.4, 14.6], [0, 30.6, 18.6], 2.7, 2.05, .78), 1.8], [fcap([0, 30.6, 18.6], [0, 37.0, 19.0], 2.05, 1.75, .80), 1.2]],
  muscle: [[mir(ell(3.3, 24.0, 6.4, 1.2, 3.6, 2.2, .25)), 1.5], [mir(ell(1.7, 27.6, -9.6, 1.6, 1.5, 2.8)), 1.5], [ell(0, 17.0, 6.4, 1.5, .9, 1.9), 1.0]], cut: [[mir(cap([4.9, 25.5, 2.4], [4.7, 19.5, 2.8], .3, .25)), 1.7], [mir(ell(4.9, 24, -5.6, .7, 1.8, 1.6)), 1.8]],
  fur: (g, { f }, p, { EY, isE, inn }) => { const isH = (y, z) => z > 17.4 && y > 34.5 || z > 21.4, hump = (y, z) => ss(29.0, 33.6, y + .5 * wob(z, y, 3)) * (z < 11 ? 1 : 0), mane = (x, y, z) => z > 11 && !isH(y, z) ? ss(.6, 2.0, (z - 16.2) * .8 + (25.6 - y) * (z < 16 ? .9 : .1) + 1.0) * ss(2.2, 1.0, abs(x)) : 0, arm = (y, z) => z > 3 && z < 10.5 ? bell(y - 18.6, 1.8) : 0,
      long = q => { const [x, y, z] = q; return max(hump(y, z), mane(x, y, z), arm(y, z)); }, slot = q => { const [x, y, z] = q, w = .3 * wob(x, y * .8 + z * .8, 3); if (isE(q)) return inn(abs(x), y, z) < .1 ? 'b' : 'a'; if (isH(y, z)) { const [, t, n] = CH.to(x, y, z); return t < .5 + w && n > -1.4 ? 'd' : t > 6.8 + w ? 'b' : 'a'; } return long(q) + w > .62 ? 'd' : 'a'; };
    const L = pelt(g, { n: p.n * 1000, w: .11, seg: 2, slot, blend: .22, vary: .20, tone: q => (1 + .08 * wob(q[0] * .4, q[1] * .4 + q[2] * .3, 4)) * mix(.80, 1.02, ss(4, 24, q[1])), len: q => { const [x, y, z] = q; if (y < 1.6) return 0; if (isE(q)) return .34 * p.l; if (isH(y, z)) { const [, t, n] = CH.to(x, y, z); return (t < .7 && n > -1.6 ? 1.3 : .27) * p.l * calm(q, [[EY, .55, .5]]); } return (y < 14 ? .28 : mix(.50, 2.0, long(q))) * p.l; }, flow: q => { const [x, y, z] = q; if (isE(q)) return [sign(x) * .6, .8, 0]; if (isH(y, z)) return [x * .1, .5, -.8]; return hump(y, z) > .5 ? [x * .25, -.5, -.3] : [0, -1, -.35]; }, lift: .11, mess: .14, clump: .26, clumpS: .5, root: .76, tip: 1.07, sag: .15, under: .78 });
    const C = curveOf([[0, 27.4, -13.0], [0, 26.2, -15.0], [.2, 21.0, -15.6], [.5, 16.6, -15.2]]); L.push(...pelt(whole(tailOf(C, .62, .34, 8), 8, .24, [0, 22, -14.6]), { n: 5000, w: .09, seg: 1, slot: () => 'a', len: () => .4 * p.l, flow: () => [0, -1, 0], lift: .1, root: .82, tip: 1.05 }));
    const r = rnd(9), G = Array.from({ length: 22 }, () => { const c = C(mix(.72, 1, r())), a = r() * TAU, l = 2.6 + 1.6 * r(), x = sin(a) * .7, z = cos(a) * .6; return [c, [c[0] + x * .6, c[1] - l * .35, c[2] + z * .6], [c[0] + x * .8, c[1] - l * .7, c[2] + z * .7], [c[0] + x * .4, c[1] - l, c[2] + z * .3]]; }); L.push(['d', strands(G, { n: 1300, seg: 6, w: .10, spread: .4, wave: .25, seed: 4, short: .6, out: ([x, , z]) => V(x - .3, .1, z + 15.4) })]); return L; } }); };
add('camel', '낙타', 'Camel', '처졌다 솟는 목과 두 갈래 윗입술, 넓적한 발까지 조각한 낙타. 혹을 하나나 둘로 바꿀 수 있어요.', { a: ['털', 'fur', '#a38b6e'], d: ['긴 털', 'fur', '#735c47'], b: ['밝은 털', 'fur', '#cbb595'], hoof: ['발톱', 'horn', '#4d4034'], eye: ['눈', 'eye', '#ffffff'], dark: ['입선과 속눈썹', 'satin', '#2f221b'], clay: ['점토', 'matte', '#b9a48f'] }, { st: STAGE, hu: ['혹의 수', 1, 2, 2, 1], g: ['걸음', 0, 1, .55, .05], n: ['털 가닥 (천)', 40, 220, 130, 10], l: ['털 길이', .5, 2, 1, .05] }, p => stages(camel(p.hu), p), { az: 62, el: 4 }, WILD_GROUP);

/* ───── 알파카: 어깨 22칸, 곧게 선 목 ───── */
const AH = frame([0, 38.4, 11.8], .34), ae = [1.75, 39.9, 11.0], aEar = mir(less(ell(...ae, .60, 1.95, .46, .08, -.22, -.3), ell(1.85, 40.0, 11.35, .40, 1.55, .34, .08, -.22, -.3), .14));
const ALP = camelid({ H: AH, K: 2.1, nt: 6.6, R: 25, C: [0, 20, 2], ey: [1.62, 2.75, -.86], er: .66, eh: .66, pad: .95, J: .74, ear: aEar, ec: [0, 39.9, 11], inn: ell(1.85, 40.0, 11.35, .40, 1.55, .34, .08, -.22, -.3),
  turn: { w: (x, y, z) => ss(26, 35, y) * ss(3, 6, z), c: [0, 34, 10], yaw: .40, roll: -.05 },
  F: [[2.1, 18, 5.0], [2.5, 14.6, 6.6], [2.3, 12.0, 5.2], [2.1, 6.6, 5.6], [2.05, 2.2, 5.4], [2.05, 1.0, 6.0]], B: [[2.3, 18.2, -7.4], [2.7, 13.0, -5.2], [2.2, 8.2, -9.2], [2.05, 2.3, -8.5], [2.05, 1.0, -7.9]], RF: [[1.8, 1.8, .85], [1.8, 1.5, .9], [1.35, .78, .95], [.72, .62, .95], [.62, .80, 1]], RB: [[2.8, 2.0, .65], [1.7, .85, .78], [.78, .64, .88], [.62, .80, 1]],
  trunk: [['가슴', [0, 18.6, -1], [0, 18.4, 6.4], 5.0, 4.8, .82], ['엉덩이', [0, 19.0, -9.6], [0, 18.8, -1], 4.4, 4.9, .88], ['목', [0, 20.0, 6.6], [0, 36.0, 10.4], 3.4, 2.1, .84]],
  torso: [[ell(0, 18.4, 3.0, 4.3, 5.2, 6.2)], [ell(0, 18.7, -3.6, 4.4, 4.9, 7.0), 3], [ell(0, 19.2, -7.6, 3.9, 4.3, 4.4), 2.6], [fcap([0, 20.0, 5.8], [0, 30.0, 9.6], 3.7, 2.35, .84), 3], [fcap([0, 30.0, 9.6], [0, 37.0, 10.4], 2.35, 1.95, .86), 1.2], [cap([0, 21.4, -11.2], [0, 17.6, -12.6], 1.1, .8), 1.2]], muscle: [[mir(ell(2.6, 18.6, 5.0, 1.2, 3.0, 2.0, .25)), 1.4]], cut: [],
  fur: (g, { f }, p, { EY, isE, inn }) => { const wool = q => { const [x, y, z] = q; if (isE(q) && y > 38.6) return 0; if (y > 34.2 && z > 8.6 || z > 13.4) { const [, t, n] = AH.to(x, y, z); return max(ss(1.9, .9, t + .2 * wob(x * 2, t * 2, 3) + (n < -1.2 ? .3 * abs(x) : 0)), 0) * ss(4.2, 3.6, abs(x)); } return ss(4.2, 6.6, y + .4 * wob(x, z, 3)); }, slot = q => wool(q) > .45 ? 'wool' : isE(q) && inn(abs(q[0]), q[1], q[2]) < .1 ? 'ear' : 'a';
    const base = pelt(g, { n: p.n * 420, w: .10, seg: 1, slot, blend: .12, dense: q => wool(q) > .45 ? .15 : 1.4, tone: q => 1 + .06 * wob(q[0], q[1] + q[2], 4), len: q => q[1] < 1.2 ? 0 : (wool(q) > .45 ? .5 : isE(q) ? .32 : .40) * calm(q, [[EY, .4, .4]]), flow: q => { const [x, y, z] = q; if (isE(q)) return [sign(x) * .3, 1, 0]; return z > 9 && y > 34 || z > 13.4 ? [x * .1, .4, -.8] : [0, -1, -.1]; }, lift: .10, mess: .1, clump: .1, root: .82, tip: 1.06, under: .80 });
    return [...base, fleece(g, wool, { ...p, l: p.l * 1.25 }, { max: 2300, len: q => q[1] > 35 ? (q[2] > 10.6 ? 1.25 : .8) : q[1] > 27 ? .85 : 1 })]; } });
add('alpaca', '알파카', 'Alpaca', '타래진 솜털이 몸과 이마를 덮은, 목이 곧은 알파카.', { wool: ['솜털', 'fur', '#dccbb0'], a: ['얼굴과 다리', 'fur', '#e6dac5'], ear: ['귀 안쪽', 'fur', '#cdb3a0'], hoof: ['발톱', 'horn', '#4a4038'], eye: ['눈', 'eye', '#ffffff'], dark: ['입선과 속눈썹', 'satin', '#33261f'], clay: ['점토', 'matte', '#b9a48f'] }, { st: STAGE, g: ['걸음', 0, 1, .4, .05], n: ['털 촘촘함', 10, 60, 26, 1], l: ['털 길이', .4, 1.6, 1, .05] }, p => stages(ALP, p), { az: 50, el: 6 }, FARM_GROUP);
