// 촬영 정물: 조명을 비춰 보기 좋은 물체 모음. 석고 흉상은 비율표를 따라 덩어리를 쌓고 얼굴을 조각함 (cm)
import * as THREE from 'three';
import { S, sculpt } from './gkit.js';
import { lathe, soft, cyl, rbox } from './geo3d.js';
import { extrude, poly } from './geo3d.js';
const { sin, cos, abs, max, min, PI, atan2, hypot, sqrt } = Math, TAU = PI * 2, ss = (a, b, v) => { v = max(0, min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
export const STILLS = [], STILL_GROUP = '석고·정물';
const add = (id, ko, en, desc, slots, params, build, cam) => STILLS.push({ id: 'still_' + id, ko, en, group: STILL_GROUP, desc, slots, params, build, cam });
let find = () => null; export const useThings = f => { find = f; };
// 다른 사물을 한 화면에 놓기: [소재 칸 이름 앞에 붙일 말, 사물, 자리, 방향, 크기, 조절값]
const slotCopy = (as, id) => () => Object.fromEntries(Object.entries(find(id).slots).map(([k, v]) => [as + '_' + k, v]));
function put(as, id, x, z, ry = 0, k = 1, params = {}, y = 0, rx = 0) {
  const m = find(id), p = { ...Object.fromEntries(Object.entries(m.params).map(([n, v]) => [n, v[3]])), ...params }, A = new THREE.Matrix4(), B = new THREE.Matrix4(), E = new THREE.Euler(), T = new THREE.Matrix4().makeRotationFromEuler(E.set(rx, ry, 0, 'YXZ')).scale(new THREE.Vector3(k, k, k)).setPosition(x, y, z);
  return m.build(p).map(([slot, g, at = [0, 0, 0], rot = [0, 0, 0], at2, rot2 = 0]) => { const h = g.clone(); A.makeRotationFromEuler(E.set(rot[0], rot[1], rot[2], 'XYZ')).setPosition(...at); if (at2) A.premultiply(B.makeRotationY(rot2).setPosition(...at2)); h.applyMatrix4(A.premultiply(T)); return [as + '_' + slot, h]; });
}
// 소재 칸은 처음 쓸 때 모음 (사물 목록이 다 만들어진 뒤라야 알 수 있음)
const lazy = (o, own, list) => Object.defineProperty(o, 'slots', { get() { const v = { ...own, ...Object.assign({}, ...list.map(([a, id, over]) => { const s = slotCopy(a, id)(); for (const k in over || {}) s[a + '_' + k] = over[k]; return s; })) }; Object.defineProperty(o, 'slots', { value: v }); return v; }, configurable: true, enumerable: true });

// ───── 석고 흉상 ─────
// 턱 22 · 입 26.2 · 코밑 28.6 · 눈 33.2 · 눈썹 35 · 머리선 40.5 · 정수리 45
const both = f => [f(1), f(-1)].flat(), arc = (P, R, o) => { // 매끈한 줄기: 촘촘히 나눠 하나의 덩어리로
  const n = (P.length - 1) * 5, c = new THREE.CatmullRomCurve3(P.map(p => new THREE.Vector3(...p)), false, 'centripetal'), Q = Array.from({ length: n + 1 }, (_, i) => c.getPoint(i / n).toArray()), r = i => { const t = i / n * (R.length - 1), k = min(R.length - 2, Math.floor(t)), f = t - k; return R[k] + (R[k + 1] - R[k]) * f * f * (3 - 2 * f); }, L = Q.slice(1).map((b, i) => S.cap(Q[i], b, r(i), r(i + 1)));
  return [{ b: L.reduce((b, q) => q.b.map((v, i) => i < 3 ? min(v, b[i]) : max(v, b[i])), [9e9, 9e9, 9e9, -9e9, -9e9, -9e9]), d: (x, y, z) => { let m = 9e9; for (const q of L) { const v = q.d(x, y, z); if (v < m) m = v; } return m; }, ...o }]; };
// 눈: 눈알을 감싼 눈꺼풀에 아몬드 모양 틈을 냄
const eyeR = 1.62, eye = e => { const c = [e * 3.12, 33.0, 5.72], R = eyeR + .24, box = r => [c[0] - r, c[1] - r, c[2] - r, c[0] + r, c[1] + r, c[2] + r]; return [{ b: box(R), k: .28, d: (x, y, z) => { x = (x - c[0]) * e; y -= c[1]; z -= c[2]; const l = hypot(x, y, z), a = atan2(x, z), q = 1 - (a / .84) ** 2, v = atan2(y, hypot(x, z)) - .05 * a, m = q > 0 ? sqrt(q) : q * 2, o = min(.30 * m + .03 * q - v, v + .20 * m) * R, d = l - R, h = max(0, .3 - abs(d - o)) / .3; return z < 0 ? d : max(d, o) + h * h * .3 * .25; } }, { b: box(eyeR), k: .02, d: (x, y, z) => hypot(x - c[0], y - c[1], z - c[2]) - eyeR }]; };
// 파내는 도구는 멀리 있으면 거리만 어림해 빨리 지나감
const quick = p => { if (!p.cut) return p; const b = p.b, d = p.d; return { ...p, d: (x, y, z) => { const u = max(b[0] - x, 0, x - b[3]), v = max(b[1] - y, 0, y - b[4]), w = max(b[2] - z, 0, z - b[5]), n = u * u + v * v + w * w; return n > 12 ? sqrt(n) : d(x, y, z); } }; };
let head = null;
function bust() {
  if (head) return head; const B = S.ball, C = S.cap, face = [
    B(0, 36.4, -1.2, 1, 7.35, 8.5, 9.35), { ...B(0, 28.7, 1.7, 1, 5.25, 6.4, 6.1), k: 2.6 }, { ...B(0, 23.7, 6.35, 1, 1.9, 1.6, 1.75), k: 1.8 }, ...both(e => [{ ...C([e * 5.7, 29.6, -.8], [e * 1.7, 23.7, 5.5], 1.45, 1.15), k: 2.4 }, { ...B(e * 4.55, 30.9, 4.6, 2.0), k: 2.8 }, { ...B(e * 3.3, 27.6, 4.5, 1.9), k: 3 }]),
    { ...B(0, 37.4, 3.6, 1, 5.6, 3.6, 4.1), k: 2.2 },
    // 눈썹뼈와 눈
    ...both(e => [{ ...C([e * 1.3, 34.9, 7.6], [e * 4.6, 35.3, 6.0], .85, .9), k: 1.3 }, { ...B(e * 3.1, 33.15, 8.35, 1.3, 1.6, .9, .95), cut: 1, k: 1.7 }, ...eye(e)]),
    // 코
    { ...C([0, 35.0, 7.4], [0, 32.4, 8.25], .95, .72), k: 1.3 }, { ...C([0, 32.4, 8.25], [0, 29.7, 9.75], .72, .95), k: .9 }, { ...B(0, 29.5, 9.85, 1.02), k: .6 }, ...both(e => [{ ...B(e * 1.18, 29.05, 8.75, .82, .95, .9, 1.15), k: .45 }, { ...B(e * .62, 28.35, 9.2, .36, 1, 1, 1.5), cut: 1, k: .3 }, { ...C([e * 1.95, 29.4, 8.0], [e * 3.0, 27.2, 7.0], .08), cut: 1, k: 1.2 }]),
    // 입과 턱
    { ...B(0, 26.3, 6.35, 1, 2.9, 2.2, 2.0), k: 1.7 }, { ...C([0, 28.1, 8.75], [0, 27.35, 8.75], .16, .26), cut: 1, k: .55 },
    ...arc([[-2.45, 26.2, 6.85], [-1.3, 26.72, 7.98], [-.45, 27.0, 8.36], [0, 26.86, 8.4], [.45, 27.0, 8.36], [1.3, 26.72, 7.98], [2.45, 26.2, 6.85]], [.1, .36, .44, .42, .44, .36, .1], { k: .3 }), ...arc([[-2.35, 26.1, 6.85], [-1.2, 25.84, 7.9], [0, 25.76, 8.2], [1.2, 25.84, 7.9], [2.35, 26.1, 6.85]], [.12, .5, .56, .5, .12], { k: .34 }),
    ...arc([[-2.7, 26.12, 7.3], [-1.3, 26.34, 8.58], [-.5, 26.44, 8.94], [0, 26.34, 8.98], [.5, 26.44, 8.94], [1.3, 26.34, 8.58], [2.7, 26.12, 7.3]], [.2, .17, .16, .15, .16, .17, .2], { cut: 1, k: .3 }),
    { ...C([-.9, 24.85, 8.75], [.9, 24.85, 8.75], .42), cut: 1, k: 1.1 },
    // 귀
    ...both(e => [...arc([[e * 7.2, 30.0, .6], [e * 7.5, 29.3, .1], [e * 7.95, 30.5, -1.1], [e * 8.5, 32.1, -1.75], [e * 8.7, 33.5, -1.2], [e * 8.35, 34.1, -.1], [e * 7.7, 33.2, .75]], [.55, .6, .42, .4, .4, .4, .3], { k: .5 }), { ...B(e * 7.35, 31.6, -.35, 1, .75, 2.0, 1.3), k: .5 }, { ...B(e * 8.35, 31.5, -.1, .75, .8, 1.35, .8), cut: 1, k: .35 }, { ...B(e * 7.35, 31.2, .85, .5), k: .5 }]),
    // 목과 어깨
    { ...C([0, 29.0, -2.6], [0, 16.0, -3.3], 4.45, 5.0), k: 1.9 }, ...both(e => [{ ...C([e * 5.1, 28.2, -2.6], [e * 1.3, 16.6, 1.65], .85, .8), k: 1.8 }, { ...C([e * 3.2, 17.4, -4.2], [e * 12.4, 13.2, -3.6], 3.4, 4.3), k: 3.6 }, { ...C([e * 1.6, 15.9, 2.0], [e * 9.6, 15.5, .2], .62, .55), k: 1.6 }, { ...B(e * 5.2, 9.2, .6, 1, 6.0, 5.2, 4.6), k: 3 }]), { ...B(0, 10.6, -1.8, 1, 11, 8, 5.4), k: 3 }, { ...B(0, 16.6, 2.9, .8), cut: 1, k: 1.6 }];
  // 머리카락: 가운데 가르마에서 뒤로 모아 묶은 결
  const line = (x, y, z) => (z - (1.9 + (y - 31.2) * .80 - .5 * max(0, 1 - abs(x) / 1.6) + .02 * x * x)) * .78, twist = (y) => ss(17, 26, y) * .30;
  const bun = [0, 35.2, -12.6], hair = (x, y, z) => {
    const px = x / 8.35, py = (y - 36.9) / 8.95, pz = (z + 1.7) / 9.75, l = sqrt(px * px + py * py + pz * pz), g = sqrt((px / 8.35) ** 2 + (py / 8.95) ** 2 + (pz / 9.75) ** 2) || 1e-9; let d = l * (l - 1) / g; if (d > 1.4 || d < -1.9) return max(d, line(x, y, z)); const a = atan2(x, y - 34.6), w = .045 * sin(z * .5 + a * 2.4) + .012 * sin(z * 1.1 - a * 4), q = (a + w * 1.3) * 21, near = ss(.15, 1.1, abs(x)) , top = abs(a) < 1.0 ? near : 1;
    d -= (.42 * (sin(q * .5) ** 2 + .035) ** .38 - .22 + .07 * sin(q * 2 + 1) + .2 * sin(z * .7 + a * 2.2)) * (.3 + .7 * top) * ss(-12.5, -9, z) * ss(-.2, 2.6, line(x, y, z) * -1 + .9); d += .55 * (1 - ss(0, .5, abs(x))) * ss(-6, 2, z);
    const n = line(x, y, z), h = max(0, 1.1 - abs(d - n)) / 1.1; return max(d, n) + h * h * 1.1 * .25; };
  const knot = (x, y, z) => { const X = x, Y = y - bun[1], Z = z - bun[2], r = hypot(X, Y), l = hypot(X / 3.7, Y / 3.7, Z / 2.9), a = atan2(X, Y); return (l - 1) * 3.1 - (.42 * (sin(a * 3 + r * 1.3) ** 2 + .035) ** .38 - .22) * ss(.3, 1.2, r); };
  const band = (x, y, z) => { const px = x / 8.35, py = (y - 36.9) / 8.95, pz = (z + 1.7) / 9.75, l = sqrt(px * px + py * py + pz * pz), g = sqrt((px / 8.35) ** 2 + (py / 8.95) ** 2 + (pz / 9.75) ** 2) || 1e-9, d = l * (l - 1) / g - .62, p = abs(z - (-3.6 + (y - 31) * .56)) * .87 - .62; return max(d, p, -(d + 1.2)); };
  const smin = (a, b, k) => { const h = max(0, k - abs(a - b)) / k; return min(a, b) - h * h * k * .25; };
  const all = (v, x, y, z) => { if (y > 25.5 && z < 9) { v = smin(v, hair(x, y, z), .35); if (z < -6) v = smin(v, knot(x, y, z), .7); if (z < 7 && v > -1.2 && v < 1.5) v = smin(v, band(x, y, z), .16); }
    // 아래쪽은 고전 흉상처럼 둥글게 잘라 냄
    if (y < 20) { const c = hypot(x / 14.6, (y - 17.6) / 11.4, (z + 1.6) / 8.4), q = (c - 1) * 8.4, h = max(0, .5 - abs(v - q)) / .5; v = max(v, q) + h * h * .5 * .25; } return v; };
  const F = [...face, { b: [-9.2, 26, -17, 9.2, 46.6, 9], d: () => 9e9 }], g = sculpt(F.map(quick), .24, { k: .5, fn: all });
  // 고개를 살짝 돌림
  const P = g.attributes.position, N = g.attributes.normal; for (let i = 0; i < P.count; i++) { const a = twist(P.getY(i)), c = cos(a), s = sin(a), x = P.getX(i), z = P.getZ(i) + 2.6, nx = N.getX(i), nz = N.getZ(i); P.setXYZ(i, x * c + z * s, P.getY(i), z * c - x * s - 2.6); N.setXYZ(i, nx * c + nz * s, N.getY(i), nz * c - nx * s); }
  const uv = new Float32Array(P.count * 2); for (let i = 0; i < P.count; i++) { uv[i * 2] = (P.getX(i) + P.getZ(i) * .7) / 12; uv[i * 2 + 1] = P.getY(i) / 12; } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return head = g;
}
const socle = () => lathe(soft([[0, 0], [6.4, 0, .15], [6.4, 1.5, .25], [5.5, 1.9, .15], [5.3, 2.4, .3], [3.7, 3.6, .8], [3.4, 5.2, .5], [4.1, 6.5, .25], [4.3, 7.2, .15], [0, 7.4]]), { seg: 128 });
add('bust', '석고 흉상', 'Plaster bust', '머리를 뒤로 묶은 고전풍 석고 흉상. 인물 조명을 연습하고 견줄 때 좋아요.', { plaster: ['흉상', 'plaster', '#d6cfc3', { b: .5 }], base: ['받침', 'plaster', '#cdc6b9'] }, {}, () => [['plaster', bust()], ['base', socle(), [0, 0, -2.4]]], { az: -6, el: 4 });

STILLS[0].shot = { z: .7, y: 2.2 }; // 조명 화면에서는 얼굴 쪽으로 가까이
// ───── 석고 기본 도형 ─────
const cone = (r, h, seg = 128) => lathe(soft([[0, 0], [r, 0, .12], [.12, h, .1], [0, h]]), { seg });
const hexa = (r, h) => { const g = extrude(poly(Array.from({ length: 6 }, (_, i) => [cos(i * TAU / 6) * r, sin(i * TAU / 6) * r])), h, .12); g.computeBoundingBox(); g.translate(0, 0, -g.boundingBox.min.z); g.rotateX(-PI / 2); return g; };
const orbAt = r => lathe(Array.from({ length: 81 }, (_, i) => { const a = -PI / 2 + PI * i / 80; return [max(0, cos(a) * r), r + sin(a) * r]; }), { seg: 160 });
add('solids', '석고 기본 도형', 'Plaster solids', '구, 정육면체, 원뿔, 원기둥, 육각기둥. 빛과 그림자를 익히는 소묘용 석고예요.', { a: ['구', 'plaster', '#d8d1c5'], b: ['정육면체', 'plaster', '#d4cdc1', { b: .6 }], c: ['원뿔과 기둥', 'plaster', '#d8d1c5'] }, {}, () => [['a', orbAt(6), [-7.5, 0, 9.5]], ['b', rbox(12, 12, 12, .14), [8.6, 0, 6.6], [0, .42, 0]], ['c', cone(6.4, 21), [-12.5, 0, -4.5]], ['c', cyl(5.4, 22.5, .14, 160), [1.2, 0, -7.4]], ['c', hexa(4.3, 14.5), [15.6, 0, -6.4], [0, .2, 0]]], { az: 6, el: 14, y: 1 });

// ───── 정물 ─────
{ const it = { };
  const mk = (id, ko, en, desc, own, list, build, cam) => { add(id, ko, en, desc, {}, {}, build, cam); lazy(STILLS[STILLS.length - 1], own, list); };
  mk('table', '과일과 달항아리', 'Moon jar still life', '달항아리와 사과, 레몬, 책을 한 자리에 놓은 정물. 매끈한 유약과 무광 종이를 함께 견줘요.', {}, [['jar', 'moonjar'], ['book', 'books'], ['apple', 'food_apple'], ['lemon', 'veg_lemon'], ['mug', 'mug']], () => [...put('jar', 'moonjar', -6, -5, .3, 1), ...put('book', 'books', 19, -3, -.35, .9), ...put('apple', 'food_apple', 9, 13.5, .6, 1), ...put('lemon', 'veg_lemon', -9.5, 15.5, .9, 1), ...put('apple', 'food_apple', 1.2, 16.5, 2.4, .94)], { az: 8, el: 11, y: .6 });
  mk('glass', '와인병과 잔', 'Bottle and glass', '짙은 유리병과 와인잔, 포도. 유리 가장자리에 맺히는 빛을 보기 좋아요.', {}, [['wine', 'wine'], ['cup', 'glass'], ['grape', 'veg_grapes']], () => [...put('wine', 'wine', -5.5, -2, .2, 1), ...put('cup', 'glass', 7.6, 1.5, 0, 1), ...put('grape', 'veg_grapes', 1, 12, .5, .85)], { az: 4, el: 8 });
  mk('beauty', '화장품 한 벌', 'Skincare set', '스포이트 병, 크림 단지, 향수병을 모아 놓은 제품 컷이에요.', {}, [['drop', 'dropper'], ['jar', 'jar'], ['scent', 'perfume']], () => [...put('drop', 'dropper', -4.6, -1, .15, 1), ...put('jar', 'jar', 1.6, 7, -.2, 1), ...put('scent', 'perfume', 6.8, -1.5, -.4, 1)], { az: 5, el: 11 });
}
