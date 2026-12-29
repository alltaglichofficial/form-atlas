// 사람 2: 이미 만들어 둔 사물을 손에 들거나 타고 있는 사람들. 1단위 = 10cm
import * as THREE from 'three';
import { soft, lathe, rbox, cyl, tube, sweep } from './geo3d.js';
import { move, many, rods, mix } from './kit3d.js';
import { model, defaults } from './models.js';
import { human, folkOn, reach, SUIT, surf } from './human3d.js';
import { LOD, add, base, plus, scaleTo, H, HAIR, helmet, person } from './people3d.js';
const { sin, cos, PI, max, min, abs, hypot } = Math, rad = PI / 180, V = a => new THREE.Vector3(...a), real = () => LOD.k === 1 && folkOn(), WP = { ...base('#fff', '#fff') };
// 사물의 재질 칸을 앞머리 글자를 붙여 가져옴
const kit = (tag, id, name, drop = []) => Object.fromEntries(Object.entries(model(id).slots).filter(([k]) => !drop.includes(k)).map(([k, [ko, ...r]]) => [tag + k, [`${name} ${ko}`, ...r]]));
// 사람 크기에서 보이지 않는 잔 세모를 합침: 같은 쪽을 보는 가까운 점(cell 안)을 하나로 모음
const slim = (g, cell) => {
  const P = g.attributes.position, n = P.count; if (!cell || (g.index ? g.index.count : n) < 9000) return g; const N = g.attributes.normal, A = Object.entries(g.attributes), key = new Map(), id = new Uint32Array(n), cnt = []; let m = 0;
  for (let i = 0; i < n; i++) { const k = `${Math.round(P.getX(i) / cell)},${Math.round(P.getY(i) / cell)},${Math.round(P.getZ(i) / cell)},${Math.round(N.getX(i) * 1.4)},${Math.round(N.getY(i) * 1.4)},${Math.round(N.getZ(i) * 1.4)}`; let j = key.get(k); if (j === undefined) { key.set(k, j = m++); cnt.push(0); } id[i] = j; cnt[j]++; }
  const o = new THREE.BufferGeometry(); for (const [name, a] of A) { const z = a.itemSize, v = new Float32Array(m * z); if (name === 'uv') { const seen = new Uint8Array(m); for (let i = 0; i < n; i++) if (!seen[id[i]]) { seen[id[i]] = 1; for (let c = 0; c < z; c++) v[id[i] * z + c] = a.array[i * z + c]; } } else { for (let i = 0; i < n; i++) for (let c = 0; c < z; c++) v[id[i] * z + c] += a.array[i * z + c] / cnt[id[i]]; if (name === 'normal') for (let i = 0; i < m; i++) { const l = hypot(v[i * 3], v[i * 3 + 1], v[i * 3 + 2]) || 1; for (let c = 0; c < 3; c++) v[i * 3 + c] /= l; } } o.setAttribute(name, new THREE.BufferAttribute(v, z)); }
  const t = [], ix = g.index ? g.index.array : null, L = ix ? ix.length : n; for (let i = 0; i < L; i += 3) { const a = id[ix ? ix[i] : i], b = id[ix ? ix[i + 1] : i + 1], c = id[ix ? ix[i + 2] : i + 2]; if (a !== b && b !== c && a !== c) t.push(a, b, c); } o.setIndex(new THREE.BufferAttribute(Uint32Array.from(t), 1)); o.userData = g.userData; return o;
};
const FINE = { gear_camera: .02, gear_laptop: .022, camp_backpack: .035, wear_suitcase: .03, cup: .025, ride_skate: .03, ride_kick: .03, chair: .035, play_basketball: .04 };
const prop = (tag, id, M, params = {}, ok = () => true) => { const m = model(id), L = m.build({ ...defaults(m), ...params }), box = new THREE.Box3(); return L.filter(([s, g]) => { g.computeBoundingBox(); return ok(s, g.boundingBox); }).map(([s, g]) => [tag + s, slim(g.clone().applyMatrix4(M), FINE[id])]); };
const T = (p, r = [0, 0, 0], s = .1) => new THREE.Matrix4().compose(V(p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r.map(v => v * rad), 'YXZ')), typeof s === 'number' ? new THREE.Vector3(s, s, s) : V(s)), on = (M, p) => V(p).applyMatrix4(M).toArray(), way = (M, d) => V(d).transformDirection(M).toArray();
const ARM = i => [['arm', i, -90, 178], ['elbow', i, 0, 140], ['out', i, -20, 80], ['in2', i, -60, 80]], LEG = i => [['hip', i, -40, 125], ['knee', i, 2, 135], ['spread', i, -8, 40]];
// 자세를 정하고, 땅에 닿는 높이를 먼저 잰 다음 손과 발을 목표에 맞춤
const lift = q => human({ ...q, sex: q.sex || 'm' }).lift, reachAll = (q, goals) => { for (const [vars, g] of goals) q = reach(q, vars, g); if (q.miss > .35) console.warn('손발이 닿지 않음', q.miss); return q; };
const kidless = p => p.hair === 5 ? 1 : p.hair, lite = (p, q) => scaleTo(person({ hair: kidless(p), ...q }), p.h), hairs = d => ({ hair: ['머리 모양', 1, 5, d, 1] }), wearsHat = ({ ...m }) => m;

add('guitar', '기타 치는 사람', 'Playing guitar', '의자에 앉아 통기타를 치는 사람. 왼손은 지판을, 오른손은 줄을 잡고 있어요.', { ...base('#4f6472', '#6b5a48'), ...kit('g_', 'play_guitar', '기타'), ...kit('c_', 'chair', '의자') }, { ...H(174), look: ['고개 숙임 (°)', -10, 35, 16, 1], ...hairs(1) }, p => {
  const q0 = { sex: 'm', cm: p.h, top: 'sweat', bottom: 'jean', hair: HAIR[p.hair - 1], hip: [84, 82], knee: [80, 88], foot: [-4, 6], spread: [13, 11], lean: 6, turn: 4, head: [p.look, 20], arm: [40, 24], elbow: [70, 70], out: [30, 34], in2: [0, 40], grip: [.62, .42] };
  if (!real()) return lite(p, { hip: [84, 82], knee: [80, 86], arm: [40, 30], elbow: [70, 66], out: [20, 20], spread: 10, head: [p.look, 14] });
  const up = lift(q0), pr = human({ ...q0, probe: 1 }), hy = pr.J('thighL')[1] + up, k = p.h / 174, M = T([-.75 * k, hy + 2.45 * k, 2.35 * k], [6, -12, -62], .094), g = (x, y, z) => { const a = on(M, [x, y, z]); return [a[0], a[1] - up, a[2]]; };
  const nk = way(M, [0, 1, 0]), fr = way(M, [0, 0, 1]), sd = way(M, [1, 0, 0]); // 목 방향, 앞판 방향, 옆 방향
  const q = reachAll({ ...q0, hold: [nk, null], palm: [null, plus(fr.map(v => -v), nk, .1)] }, [[ARM(0), [['handL', g(4.4, 80, 2.2)]]], [ARM(1), [['handR', g(-1, 29, 9.5)]]]]);
  const o = human(q); o.push(...prop('g_', 'play_guitar', M)); const seat = (hy - .98 * k) * 10; o.push(...prop('c_', 'chair', T([0, 0, .25]), { h: seat - 2.8, w: 46 })); return o;
});

add('skater', '스케이트보드 타는 사람', 'Skateboarding', '무릎을 굽혀 균형을 잡고 스케이트보드를 타는 사람.', { ...base('#d8c9a8', '#38434d', '#33251d', '#a8402c'), ...kit('b_', 'ride_skate', '보드') }, { ...H(175), w: ['무릎 굽힘 (°)', 10, 60, 40, 1], ...hairs(1) }, p => {
  const w = p.w; if (!real()) return lite(p, { hip: [w, w], knee: [w * 1.6, w * 1.6], spread: 15, out: [56, 50], arm: [10, -10], lean: w * .6 });
  const o = human({ sex: 'm', cm: p.h, top: 'tee', bottom: 'jean', hair: HAIR[p.hair - 1], hip: [w * 1.12, w * 1.0], knee: [w * 1.75, w * 1.65], spread: [17, 17], sole: [28, -6], foot: [0, 0], lean: w * .62, turn: -26, head: [-4, 46], arm: [18, -16], elbow: [26, 34], out: [58, 52], in2: [6, 0], grip: [.2, .25] });
  const f = ['footL', 'toeL', 'footR', 'toeR'].map(b => o.J[b]), z = f.reduce((a, b) => a + b[2], 0) / 4 + .25, x = (f[0][0] + f[2][0]) / 2; o.forEach(([, g]) => move(g, -x, .82, -z)); o.push(...prop('b_', 'ride_skate', T([0, 0, 0], [0, 0, 0], [.44, .42, .42]))); return o;
}, { cam: { az: -22, el: 6 } });

add('kickride', '킥보드 타는 사람', 'Riding a kick scooter', '헬멧을 쓰고 전동 킥보드에 올라선 사람.', { ...base('#c9b27c', '#3f4a54', '#33251d', '#e9e4d8'), cap: ['헬멧', 'gloss', '#2f3d47'], accent: ['헬멧 뒤 띠', 'gloss', '#e0a52f'], eps: ['헬멧 안쪽', 'matte', '#2a2a2a'], strap: ['헬멧 끈', 'matte', '#1f2022'], ...kit('k_', 'ride_kick', '킥보드') }, { ...H(172), ...hairs(1) }, p => {
  const q0 = { sex: 'm', cm: p.h, top: 'sweat', bottom: 'jean', hair: HAIR[p.hair - 1], hip: [14, -4], knee: [22, 14], sole: [6, -24], foot: [0, 0], spread: [2, 2], lean: 6, head: [-2, 0], arm: [40, 40], elbow: [40, 40], out: [14, 14], in2: [0, 0], grip: [.85, .85], hold: [[-1, 0, 0], [1, 0, 0]] };
  if (!real()) return lite(p, { hip: [14, -8], knee: [16, 10], arm: [48, 48], elbow: [34, 34], out: [10, 10] });
  const S = .54, M = T([0, 0, 0], [0, -90, 0], S), dk = 2.84 * S, P = human({ ...q0, probe: 1 }), up = lift(q0), at0 = [0, dk + up, -.55], L = (x, y, z) => [x - at0[0], y - at0[1], z - at0[2]];
  const B = new THREE.Box3(); for (const [s, g] of prop('', 'ride_kick', M, { a: 0 })) if (s === 'tire') { g.computeBoundingBox(); if (g.boundingBox.min.y > 8) B.union(g.boundingBox); } const hy = (B.min.y + B.max.y) / 2, hz = (B.min.z + B.max.z) / 2, hx = B.max.x - .5;
  const q = reachAll(q0, [[LEG(0), [['footL', L(.22, dk + .82 * p.h / 172, .4)]]], [LEG(1), [['footR', L(-.12, dk + .82 * p.h / 172, -2.1)]]], [ARM(0), [['handL', L(hx, hy + .16, hz - .1)]]], [ARM(1), [['handR', L(-hx, hy + .16, hz - .1)]]]]);
  const o = human({ ...q, ground: false }); helmet(o); let lo = 1e9; for (const [s, g] of o) if (s === 'sole') { g.computeBoundingBox(); lo = min(lo, g.boundingBox.min.y); } o.forEach(([, g]) => move(g, at0[0], dk - lo, at0[2])); o.push(...prop('k_', 'ride_kick', M, { a: 0 })); return o;
}, { cam: { az: -48, el: 6 } });

const strapOf = (o, top, w, P, r = [.24, .03]) => ['p_dark', sweep(P.map(([b, ...c]) => o.at(b, c)), () => r, { n: 120, seg: 10, up: [w, .1, 0], pow: 4 })];
add('hiker', '배낭 멘 등산객', 'Hiking', '등산 배낭을 메고 스틱을 짚으며 걷는 사람.', { ...base('#a8502f', '#6d6450', '#33251d', '#5c4a38'), ...kit('p_', 'camp_backpack', '배낭'), pole: ['스틱', 'metal', '#3d4144', { r: .4 }], grip: ['스틱 손잡이', 'rubber', '#1f2021'] }, { ...H(174), w: ['걸음 폭 (°)', 0, 40, 26, 1], ...hairs(1) }, p => {
  const w = p.w, st = { hip: [w, -w * .62], knee: [w * .3 + 4, w * .55 + 8], foot: [w * .1, -w * .1], toe: [0, w * .55] }; if (!real()) return lite(p, { ...st, arm: [20, 40], elbow: [60, 50], lean: 6 });
  const o = human({ sex: 'm', cm: p.h, top: 'sweat', bottom: 'jean', hair: HAIR[p.hair - 1], ...st, lean: 9, head: [-2, 4], arm: [-14, 30], elbow: [82, 56], out: [14, 12], in2: [-4, -2], grip: [.95, .95], hold: [[0, 1, .15], [0, 1, .15]], turn: w * .15 }), k = o.k * 10, zb = surf('m_sweat', 0, 128, -1), M = T([0, 0, 0]), R = o.rot('chest'), c = o.at('chest', [0, 103, zb - 8.6]);
  M.compose(V(c), R.multiply(new THREE.Quaternion().setFromAxisAngle(V([0, 1, 0]), PI)), V([.094 * k, .094 * k, .094 * k])); o.push(...prop('p_', 'camp_backpack', M, {}, (s, b) => b.min.z > -8.6)); const F = (x, y, d) => surf('m_sweat', x, y, d) + d * .95;
  for (const g of [1, -1]) o.push(strapOf(o, 0, 1, [['chest', g * 7, 143, zb - 1.2], ['chest', g * 7.4, 149.5, F(7.4, 147, -1) + 1], ['chest', g * 8.4, 154.0, -1.5], ['chest', g * 9, 151.5, 5], ['chest', g * 9.4, 144, F(9.4, 144, 1)], ['chest', g * 10, 134, F(10, 134, 1)], ['chest', g * 13, 124, F(13, 125, 1) - .4], ['chest', g * 17.6, 117, 3], ['chest', g * 16, 113, -6], ['chest', g * 11, 111, zb - 1.5]], [.27, .05]));
  o.hand.forEach((h, i) => { const a = h.p, f = [a[0] + (i ? -.35 : .35), .02, a[2] + (i ? .6 : -2.0)], u = V(a).sub(V(f)).normalize().toArray(); o.push(['pole', rods([[f, plus(a, u, .2), .055], [f, plus(f, u, .28), .03], [plus(f, u, .55), plus(f, u, .62), .24]], 14)], ['grip', rods([[plus(a, u, -.75), plus(a, u, .55), .13], [plus(a, u, .5), plus(a, u, .68), .17]], 18)], ['grip', tube([plus(a, u, .55), plus(plus(a, u, .2), [i ? .28 : -.28, 0, -.35]), plus(plus(a, u, -.5), [i ? .25 : -.25, 0, -.3]), plus(plus(a, u, -.1), h.n, .3)], .035, { n: 40, seg: 6 })]); }); return o;
});

add('photo', '사진 찍는 사람', 'Taking a photo', '필름 카메라를 눈에 대고 사진을 찍는 사람.', { ...base('#2f3d47', '#b7a27e', '#4a3021'), ...kit('m_', 'gear_camera', '카메라') }, { ...H(168), ...hairs(5) }, p => {
  const q0 = { sex: 'f', cm: p.h, top: 'sweat', bottom: 'wide', hair: HAIR[p.hair - 1], hip: [10, -8], knee: [6, 8], foot: [-4, 14], spread: [5, 6], sole: [16, -26], turn: -8, head: [4, 0], arm: [44, 44], elbow: [112, 112], out: [14, 24], in2: [20, 24], grip: [.5, .55] };
  if (!real()) return lite(p, { girl: 1, hip: [6, -6], arm: [50, 50], elbow: [110, 110], out: [14, 14] });
  const P = human({ ...q0, probe: 1 }), up = lift(q0), e = P.at('head', [0, 153.2, 11.4]), R = human({ ...q0 }).rot('head'), M = new THREE.Matrix4().compose(V([e[0], e[1] + up, e[2]]), R, V([.1, .1, .1])).multiply(new THREE.Matrix4().makeTranslation(-1.2, -7.0, 2.5)), g = (x, y, z) => { const a = on(M, [x, y, z]); return [a[0], a[1] - up, a[2]]; }, f = way(M, [0, 0, 1]);
  const q = reachAll({ ...q0, palm: [[-1, .05, 0], plus([1, .1, 0], f, -.35)], grip: [.42, .55] }, [[ARM(0), [['handL', g(4.5, 1.2, 3.6)]]], [ARM(1), [['handR', g(-8.4, 3.0, .6)]]]]), o = human(q); o.push(...prop('m_', 'gear_camera', M)); return o;
});

add('coffee', '커피 든 사람', 'Walking with coffee', '테이크아웃 커피를 들고 걷는 사람. 컵 색과 인쇄도 바꿀 수 있어요.', { ...base('#e3d8c4', '#3d4b5c', '#54382a', '#f0ece2'), ...kit('u_', 'cup', '컵') }, { ...H(166), w: ['걸음 폭 (°)', 0, 40, 20, 1], ...hairs(4) }, p => {
  const w = p.w; if (!real()) return lite(p, { girl: 1, hip: [w, -w * .8], knee: [6, w * .7], arm: [24, -w], elbow: [76, 20] });
  const o = human({ sex: 'f', cm: p.h, top: 'sweat', bottom: 'jean', hair: HAIR[p.hair - 1], hip: [w, -w * .62], knee: [w * .12 + 3, w * .55 + 8], foot: [w * .28, -w * .12], toe: [0, w * .55], turn: w * .2, head: [2, 14], arm: [-w * .6, 16], elbow: [18, 92], out: [19, 12], in2: [0, 18], grip: [.3, .52], palm: [null, [1, 0, .15]] }), h = o.hand[1], c = plus(h.p, [h.n[0] * .34, 0, h.n[2] * .34]); o.push(...prop('u_', 'cup', T([c[0], c[1] - .62, c[2]], [0, 40, 0]))); return o;
});

add('laptop', '노트북 하는 사람', 'Working on a laptop', '책상에 앉아 노트북으로 일하는 사람. 노트북 화면에 원하는 그림을 넣을 수 있어요.', { ...base('#7c8b74', '#3f4a57', '#2c211b'), ...kit('n_', 'gear_laptop', '노트북'), ...kit('t_', 'room_desk', '책상'), ...kit('c_', 'chair', '의자') }, { ...H(170), look: ['고개 숙임 (°)', 0, 35, 18, 1], ...hairs(1) }, p => {
  const q0 = { sex: 'm', cm: p.h, top: 'sweat', bottom: 'jean', hair: HAIR[p.hair - 1], hip: [84, 80], knee: [78, 92], foot: [-2, 8], spread: [6, 6], lean: 8, head: [p.look, 0], arm: [36, 36], elbow: [56, 56], out: [12, 12], in2: [10, 10], grip: [.32, .32], palm: [[0, -1, 0], [0, -1, 0]], wrist: [4, 4] };
  if (!real()) return lite(p, { hip: [84, 82], knee: [80, 86], arm: [36, 36], elbow: [56, 56], head: [p.look, 0] });
  const up = lift(q0), P = human({ ...q0, probe: 1 }), hy = P.J('thighL')[1] + up, dh = 74, dz = 5.7, M = T([0, dh * .1, dz - .9], [0, 180, 0]), g = (x, y, z) => { const a = on(M, [x, y, z]); return [a[0], a[1] - up, a[2]]; };
  const q = reachAll(q0, [[ARM(0), [['handL', g(-6.5, 3.6, 3.4)]]], [ARM(1), [['handR', g(6.5, 3.6, 3.4)]]]]), o = human(q); o.push(...prop('n_', 'gear_laptop', M), ...prop('t_', 'room_desk', T([0, 0, dz + .2], [0, 180, 0]), { h: dh, o: 0, w: 110, d: 56 }), ...prop('c_', 'chair', T([0, 0, .2]), { h: (hy - .98 * p.h / 174) * 10 - 2.8 })); return o;
}, { cam: { az: -62, el: 12 } });

add('hoops', '농구 슛하는 사람', 'Shooting a basketball', '뛰어올라 두 손으로 공을 밀어 올리는 순간이에요.', { ...base('#b5402a', '#2b3138', '#231a15', '#f0ece2'), ...kit('b_', 'play_basketball', '농구공') }, { ...H(188), j: ['뛴 높이 (cm)', 0, 60, 26, 1], ...hairs(1) }, p => {
  const q0 = { sex: 'm', cm: p.h, top: 'tee', bottom: 'shorts', hair: HAIR[p.hair - 1], hip: [16, 2], knee: [30, 22], foot: [-34, -38], toe: [-6, -6], spread: [3, 4], lean: -3, head: [-20, 0], arm: [138, 128], elbow: [34, 60], out: [14, 12], in2: [10, 6], grip: [.22, .2] };
  if (!real()) return lite(p, { hip: [16, 2], knee: [28, 20], arm: [138, 130], elbow: [30, 50], sleeve: 0, leg: 0 });
  const up = lift(q0), P = human({ ...q0, probe: 1 }), h = P.at('head', [0, 180, 0]), k = p.h / 180, B = [-.55, h[1] + 1.75 * k, h[2] + 2.1 * k], nR = V([.25, .72, .64]).normalize().toArray(), nL = V([-1, .12, -.05]).normalize().toArray();
  const q = reachAll({ ...q0, palm: [nL, nR] }, [[ARM(0), [['handL', plus(B, nL, -1.36)]]], [ARM(1), [['handR', plus(B, nR, -1.36)]]]]), o = human(q); o.push(...prop('b_', 'play_basketball', T([B[0], B[1] + up - 1.2, B[2]], [0, 0, 0]))); o.forEach(([, g]) => move(g, 0, p.j / 10, 0)); return o;
});

add('yoga', '요가 하는 사람', 'Yoga warrior pose', '매트 위에서 두 팔을 벌리고 선 전사 자세. 앞무릎을 얼마나 굽힐지 바꿀 수 있어요.', { ...(({ shoe, sole, lace, bottom, ...m }) => m)(base('#a9523a', '#38434d', '#33251d')), suit: ['레깅스', 'garment', '#38434d'], mat: ['매트', 'rubber', '#6f8f86'], matb: ['매트 뒷면', 'rubber', '#3f625b'] }, { ...H(166), a: ['앞무릎 굽힘 (°)', 20, 75, 58, 1], ...hairs(4) }, p => {
  const a = p.a; let b = Math.acos((cos(a * rad) + 1) / 2) / rad; if (!real()) return lite(p, { girl: 1, arm: [0, 0], out: [84, 84], elbow: [4, 4], spread: b * .8 });
  const q = { sex: 'f', cm: p.h, top: null, bottom: null, shoe: 0, suit: SUIT.legging, tank: [SUIT.tank], hair: HAIR[p.hair - 1], hip: [0, 0], knee: [a, 2], spread: [a, b], turnout: [86, 12], sole: [88, 14], foot: [0, 0], arm: [2, -2], elbow: [2, 2], out: [86, 86], in2: [-52, -52], palm: [[0, -1, 0], [0, -1, 0]], grip: [.05, .05], head: [0, 74] }; for (let i = 0; i < 24; i++) { const P = human({ ...q, probe: 1 }); b += (P.J('footL')[1] - P.J('footR')[1]) * 6; q.spread = [a, b]; } const o = human(q), f = [o.J.footL, o.J.footR], x = (f[0][0] + f[1][0]) / 2; o.forEach(([, g]) => move(g, -x, .06, .1));
  o.push(['mat', move(rbox(18.3, .04, 6.6, .02, 3), 0, .02, 0)], ['matb', move(rbox(18.32, .03, 6.62, .012, 2), 0, 0, 0)]); return o;
}, { cam: { az: -14, el: 6 } });

add('travel', '여행 가는 사람', 'Traveling with a suitcase', '바퀴 달린 캐리어를 밀며 걷는 사람. 캐리어 색과 크기도 바꿀 수 있어요.', { ...base('#d8cfbd', '#46586a', '#3a281d', '#e9e4d8'), ...kit('s_', 'wear_suitcase', '캐리어') }, { ...H(167), w: ['걸음 폭 (°)', 0, 38, 20, 1], s: ['캐리어 높이', 44, 66, 54, 1], ...hairs(5) }, p => {
  const w = p.w; if (!real()) return lite(p, { girl: 1, hip: [w, -w * .8], knee: [6, w * .7], arm: [12, w * .6], elbow: [30, 20], out: [18, 8] });
  const q0 = { sex: 'f', cm: p.h, top: 'sweat', bottom: 'wide', hair: HAIR[p.hair - 1], hip: [w, -w * .62], knee: [w * .12 + 3, w * .55 + 8], foot: [w * .28, -w * .12], toe: [0, w * .55], turn: w * .15, head: [0, 8], arm: [10, w * .7], elbow: [34, 22], out: [26, 8], in2: [-4, 0], grip: [.8, .3], hold: [[-1, 0, 0], null] }, up = lift(q0), k = p.h / 167, X = 4.3 * k, Z = 1.9, e = max(2, 97.5 * k - 5.6 - p.s - 2.1), y = (5.6 + p.s + e + 2.1) / 10;
  const q = reachAll(q0, [[ARM(0), [['handL', [X, y + .30 - up, Z]]]]]), o = human(q), D = mix(20, 29, (p.s - 44) / 28); o.push(...prop('s_', 'wear_suitcase', T([X, 0, Z + D / 20 - .31], [0, 0, 0]), { h: p.s, e })); return o;
}, { cam: { az: 26, el: 6 } });
