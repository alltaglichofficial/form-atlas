// 게임 그래픽 장면. 집과 아이가 있는 언덕 마을 셋
import { voxel } from './gconvert.js';
import { Soup, LOD, sheet, turn, mix, clamp, ss, noise, fbm, rnd, bx, orb, pipe, KIND } from './gkit.js';
import { ground, grass, flower, tree, bush, stone, fence, house, mountains, cloud, hamlet, smoke } from './gprops.js';
import { hero, acorn } from './ghero.js';
import { SPORT } from './gworld4.js';
import { MOOD } from './gworld3.js';
import { TOWN, hands } from './gworld2.js';
const { sin, cos, PI, max, min, abs, sqrt, hypot } = Math;
// 길: 점들을 잇는 부드러운 띠까지의 거리로 0~1
export const road = (P, w) => { const S = []; for (let i = 0; i < P.length - 1; i++) for (let k = 0; k < 8; k++) { const f = t => { const a = P[max(0, i - 1)], b = P[i], c = P[i + 1], d = P[min(P.length - 1, i + 2)]; return [0, 1, 2].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)); }; S.push([f(k / 8), f((k + 1) / 8)]); } return (x, z) => { let m = 9; for (const [a, b] of S) { const dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)), d = hypot(x - a[0] - dx * t, z - a[1] - dz * t) / (w * mix(a[2], b[2], t)); if (d < m) m = d; } return 1 - ss(.8, 1.12, m + (noise(x * 2.1, z * 2.1) - .5) * .28); }; };
const WOOD = '#7b5333';
export const WORLDS = {
  // 물체를 놓기 좋은 빈 들판
  field: { ko: '들판', cam: { az: 0, el: 8, dist: 10, look: [0, 1.4, 0], fov: 34 }, r: 11, spot: [0, 0], build(s, opt) {
    const path = road([[-4, 7, 1.2], [-2.2, 2.4, 1.1], [0, 0, 2.4], [2.4, -2.6, 1.0], [2, -8, .9], [-2, -16, 1]], .8), h = s.h = (x, z) => { const d = hypot(x, z); return (fbm(x * .17 + 4, z * .17, 3) - .5) * 1.1 * ss(2.2, 7, d) + ss(-8, -30, z) * -1.4 + ss(5, 11, abs(x)) * .5; };
    ground(s, { x0: -28, x1: 28, z0: -38, z1: 9, h, path, c: '#84ab46', c2: '#5d8f3a', p: '#d6b98c' }); grass(s, { x0: -9, x1: 9, z0: -8, z1: 7.6, h, skip: path, n: 32000, tall: .2, near: 1.3 });
    tree(s, { x: -5.2, z: -3.6, H: 6.2, R: 2.8, t: .42, seed: 4, n: 18000 }); tree(s, { x: 6.4, z: -6.2, H: 5.4, R: 2.4, t: .36, seed: 9, n: 13000 }); fence(s, [[3.0, -3.6], [5.4, -3.2], [8, -2.2]], { h: .85, h0: h, gap: 1.05 }); stone(s, -3.2, h(-3.2, 1.4), 1.3, .55, { seed: 3 }); stone(s, 3.4, h(3.4, .8), .7, .42, { seed: 6 }); stone(s, 2.8, h(2.8, 1.5), 1.4, .2, { seed: 9 });
    const R = rnd(5), big = s.lod.grass === 'blade' ? 1 : .5; for (let i = 0; i < 80 * big; i++) { const a = R() * 7, d = 2.4 + R() * 3.4, x = cos(a) * d, z = sin(a) * d * .8 + 1; if (path(x, z) > .1) continue; flower(s, x, h(x, z), z, { c: ['#fbf7ee', '#f0c23c', '#e88fb0', '#b9a3d8'][i % 4], type: i % 4 === 3 ? 'bell' : 'daisy', h: .18 + R() * .2, r: .055, seed: i }); }
    bush(s, -2.8, h(-2.8, -4.4), -4.4, .8, { seed: 2 }); bush(s, 4.4, h(4.4, -4.6), -4.8, .7, { seed: 5 }); for (let i = 0; i < 18; i++) { const x = -24 + i * 3 + R() * 2, z = -15 - R() * 8; if (path(x, z) > .05) continue; bush(s, x, h(x, z) - .3, z, 1.3 + R(), { seed: i + 20, n: 420, c: '#6a9743', c2: '#3f6d2e' }); }
    hamlet(s, -3.5, h(-3, -34) + .4, -34, .62); mountains(s, { z: -52, h: 11, c: '#5b8c80', seed: 2, w: 210, base: -3 }); mountains(s, { z: -84, h: 25, c: '#5580a0', seed: 7, w: 310, base: -4, snow: .8 }); if (s.lod.clouds !== 0) { cloud(s, -18, 13, -70, 7.5, { seed: 4 }); cloud(s, 8, 16, -74, 6, { seed: 9 }); cloud(s, 28, 12, -80, 7, { seed: 6 }); }
  } },
  // 큰 나무 아래 산책길: 아이가 오른쪽으로 걸어감
  village: { ko: '언덕 마을', cam: { az: 0, el: 6, dist: 8.9, look: [.15, 1.62, 0], fov: 38 }, r: 12, spot: [.1, 1.4], build(s, opt) {
    const path = road([[-1.6, 6.5, 1.4], [-.6, 3, 1.3], [.4, .8, 1.05], [2.0, -2.2, .9], [1.4, -6, .85], [-1.4, -11, .9], [.6, -18, 1], [2, -30, 1.2]], .95), h = s.h = (x, z) => -.12 * ss(1, 6, z) * 2 + (fbm(x * .16 + 3, z * .16, 3) - .5) * .7 * ss(-1, -9, z) + ss(-2.2, -7, x) * .5 + ss(-6, -34, z) * -2.6 + (fbm(x * .05, z * .05, 2) - .5) * 6 * ss(-14, -40, z);
    ground(s, { x0: -30, x1: 30, z0: -46, z1: 7, h, path, c: '#84ab46', c2: '#5d8f3a', p: '#dcbb8a' });
    grass(s, { x0: -7, x1: 8.4, z0: -7, z1: 6.6, h, skip: path, n: 30000, tall: .19, near: 1.4 });
    tree(s, { x: -4.3, z: -1.1, H: 6.1, R: 3.2, t: .46, seed: 4, lean: .16, low: .36, n: 30000 });
    s.at(.35, h(.4, 1.3) + .03, 1.5, .78, 1.72); s.kid(s); s.pop();
    s.at(6.1, h(5.7, -2.2), -2.9, .92); house(s, { w: 5, d: 4.4, h: 2.35, roof: 2.35, chimney: [.2, .75], base: .72, open: [{ side: 'l', t: 'winbox', u: .1, y: 1.72, w: 1.0, h: 1.12, shut: '#5f8aa3' }, { side: 'f', t: 'win', u: -.9, y: 1.6, w: .9, h: 1.0 }] }); s.pop();
    fence(s, [[1.75, -2.2], [3.1, -2.7]], { h: .82, h0: h, gap: .85 });
    stone(s, -3.6, h(-3.6, 2.6), 2.5, .72, { seed: 3 }); stone(s, -2.75, h(-2.7, 2.9), 2.95, .36, { seed: 5, c: '#a7a299' }); stone(s, 3.35, h(3.3, -1.2), -.9, .22, { seed: 8 });
    const R = rnd(12), big = s.lod.grass === 'blade' ? 1 : .5; for (let i = 0; i < 46 * big; i++) { const x = 2.1 + R() * 3.4, z = 1.2 + R() * 2.6; if (path(x, z) > .1) continue; flower(s, x, h(x, z), z, { c: ['#fbf7ee', '#fbf7ee', '#f2c53d'][i % 3], h: .2 + R() * .2, r: .058, seed: i }); } for (let i = 0; i < 16 * big; i++) { const x = -4.6 + R() * 2.6, z = 1.6 + R() * 2; if (path(x, z) > .1) continue; flower(s, x, h(x, z), z, { c: i % 2 ? '#fbf7ee' : '#efc13a', h: .18 + R() * .15, r: .05, seed: i + 60 }); }
    bush(s, 3.4, h(3.4, -4.6), -4.6, .8, { seed: 2 }); bush(s, -1.7, h(-1.7, -5), -5, .7, { seed: 6 }); bush(s, -7, h(-7, -4), -4, 1.1, { seed: 9 }); for (let i = 0; i < 16; i++) { const x = -22 + i * 3 + R() * 2, z = -15 - R() * 9; if (path(x, z) > .05 || abs(x - 3) < 7) continue; bush(s, x, h(x, z) - .3, z, 1.2 + R() * .9, { seed: i + 20, n: 420, c: '#6d9a44', c2: '#41702f' }); }
    hamlet(s, 3.2, h(3, -38) + .4, -37, .74); mountains(s, { z: -60, h: 13, c: '#5b8c80', seed: 2, w: 240, base: -3 }); mountains(s, { z: -95, h: 27, c: '#5580a0', seed: 5, w: 330, base: -4 });
    if (s.lod.clouds !== 0) { cloud(s, 13, 13.6, -80, 8.5, { seed: 4 }); cloud(s, -4, 8.7, -86, 4.6, { seed: 9 }); cloud(s, 33, 18.6, -92, 9, { seed: 6 }); cloud(s, -30, 15.5, -90, 9, { seed: 2 }); }
  } },
  // 집으로 돌아가는 길: 배낭 멘 뒷모습
  cottage: { ko: '돌집과 배낭 여행자', cam: { az: 0, el: 7, dist: 10.4, look: [.1, 1.86, 0], fov: 37 }, r: 11, sun: [42, 40], spot: [1.7, 1.6], clip: [.1, -.6, 5.2], build(s, opt) {
    const path = road([[2.1, 7, 1.3], [1.8, 3.4, 1.2], [1.2, 1, 1], [.0, -.9, .9], [-.75, -1.55, .8]], 1.0), path2 = road([[1.2, .8, .9], [3.2, -2, .8], [4.4, -7, .8], [3, -16, .9]], .8), pm = (x, z) => max(path(x, z), path2(x, z)), h = s.h = (x, z) => (fbm(x * .2, z * .2, 3) - .5) * .45 * ss(3, 6, hypot(x + 2, z + 2)) + ss(-5, -30, z) * -1.5 + ss(4, 9, abs(x)) * .35;
    ground(s, { x0: -26, x1: 26, z0: -34, z1: 7.5, h, path: pm, c: '#86ab48', c2: '#5f903c', p: '#d9b888' }); grass(s, { x0: -8, x1: 8, z0: -6, z1: 6.8, h, skip: (x, z) => pm(x, z) + (abs(x + 2.3) < 3 && abs(z + 3.4) < 2.4 ? 1 : 0), n: 34000, tall: .2, near: 1.4 });
    s.at(-2.05, 0, -3.3, -.82); house(s, { w: 5.4, d: 4.2, h: 2.45, roof: 2.35, base: .42, wallKind: 'plaster', chimney: [-1.35, .35], cw: .84, open: [{ side: 'r', t: 'arch', u: -.25, y: 0, w: 1.12, h: 2.05, hood: 1 }, { side: 'r', t: 'win', u: 0, y: 3.35, w: .52, h: .55 }, { side: 'f', t: 'win', u: .5, y: 1.55, w: .95, h: 1.0, lit: 0 }, { side: 'f', t: 'winbox', u: -1.4, y: 1.55, w: .95, h: 1.0 }] }); if (s.lod.smoke && !opt?.dio) smoke(s, ...s.vent, .8); s.pop();
    s.at(2.0, h(1.9, 2.3) + .02, 2.3, PI + .42, 1.72); s.next(); const h0 = s.obj; s.kid(s, 1); s.heroId = [h0, s.obj]; s.pop();
    tree(s, { x: 5.1, z: -2.6, H: 6.7, R: 3.0, t: .42, seed: 8, lean: -.12, n: 22000 });
    fence(s, [[-6.8, .9], [-3.7, 1.25], [-2.5, 1.05]], { h: .86, h0: h, gap: 1.05 });
    stone(s, -3.9, h(-3.9, 3.1), 3.0, .78, { seed: 3 }); stone(s, 4.6, h(4.6, 1.2), 1.1, .52, { seed: 6 }); stone(s, 3.9, h(4, .6), .5, .26, { seed: 9 }); stone(s, -2.6, h(-2.6, 3.8), 3.7, .24, { seed: 11 });
    const R = rnd(5), big = s.lod.grass === 'blade' ? 1 : .42; for (let i = 0; i < 60 * big; i++) { const x = -5 + R() * 4.6, z = 1.3 + R() * 2.9; if (pm(x, z) > .1) continue; flower(s, x, h(x, z), z, { c: ['#fbf7ee', '#fbf7ee', '#f0c23c', '#b9a3d8'][i % 4], type: i % 4 === 3 ? 'bell' : 'daisy', h: .2 + R() * .22, r: .055, seed: i }); } for (let i = 0; i < 20 * big; i++) { const x = 3.4 + R() * 2.6, z = 1.4 + R() * 2.4; flower(s, x, h(x, z), z, { c: i % 2 ? '#fbf7ee' : '#f0c23c', h: .2 + R() * .2, r: .055, seed: i + 90 }); }
    bush(s, 1.1, h(1, -4.4), -4.6, .7, { seed: 2 }); bush(s, -5.9, h(-6, -2.4), -2.2, .85, { seed: 4 }); bush(s, .72, 0, -2.3, .42, { seed: 7 }); for (let i = 0; i < 14; i++) { const x = -20 + i * 3.1, z = -14 - R() * 6; bush(s, x, h(x, z) - .4, z, 1.5 + R() * 1.1, { seed: i + 30, n: 420, c: '#6a9743', c2: '#3f6d2e' }); }
    mountains(s, { z: -42, h: 9, c: '#5d8a6a', seed: 3, w: 180, base: -3 }); mountains(s, { z: -70, h: 24, c: '#6389a0', seed: 7, w: 280, base: -4, snow: .78 }); if (s.lod.clouds !== 0) { cloud(s, -20, 11.8, -70, 7.5, { seed: 3 }); cloud(s, 6, 15.5, -74, 6, { seed: 8 }); cloud(s, 27, 10.5, -78, 6.5, { seed: 5 }); }
  } },
  // 개울가 집: 연기 나는 굴뚝과 작은 폭포
  brook: { ko: '개울가 집', cam: { az: 0, el: 9, dist: 12.6, look: [.2, 1.55, 0], fov: 33 }, r: 11, spot: [4.4, 1.3], build(s, opt) {
    const wat = road([[-3.4, 8, 2.6], [-1.6, 4.6, 2.2], [.4, 2.9, 1.5], [1.9, 1.2, 1.0], [2.5, -.8, .8], [1.8, -4, .75], [2.6, -12, .8]], .95), lvl = z => mix(-.62, -.2, ss(1.35, .95, z)), h = s.h = (x, z) => { const w = wat(x, z); return mix((fbm(x * .22 + 2, z * .22, 3) - .5) * .5 * ss(2, 7, hypot(x + 2, z + 1)) + ss(-5, -26, z) * -1.2, lvl(z) - .42, ss(.15, .8, w)); };
    ground(s, { x0: -24, x1: 24, z0: -30, z1: 7.5, h, path: (x, z) => ss(.12, .5, wat(x, z)), c: '#86b048', c2: '#5f933b', p: '#8a7355', step: s.lod.flat ? 1.5 : .3 }); grass(s, { x0: -8, x1: 8, z0: -6, z1: 7, h, skip: (x, z) => (wat(x, z) > .12 ? 1 : 0) + (abs(x + 2.3) < 2.7 && abs(z + 1.9) < 2.2 ? 1 : 0), n: 32000, tall: .19, near: 1.3 });
    s.next('water'); const W = (z0, z1, y, f) => s.add(sheet(60, 40, (u, v) => { const x = mix(-7, 6.5, u), z = mix(z0, z1, v); return [x, y, z]; }, { col: () => [1, 1, 1] }), { k: 'water', c: '#3c8fc4', a: f }); W(1.3, 7.4, -.62, 0); W(-26, 1.0, -.2, 0);
    s.add(sheet(26, 12, (u, v) => { const x = mix(.7, 3.3, u), t = v; return [x + sin(u * 20) * .02, mix(-.2, -.64, t * t), 1.0 + sin(t * PI / 2) * .34 + sin(u * 31) * .03, x * 3, t]; }), { k: 'water', c: '#8cc6e6', a: 1 }); s.next(); for (let i = 0; i < 9; i++) s.add(orb(1, 10), { k: 'cloud', c: '#f4fbff' }, .95 + i * .27, -.6, 1.42 + (i % 2) * .1, 0, 0, 0, [.15, .06, .11]);
    s.at(-2.45, .02, -1.9, .66); house(s, { w: 4.5, d: 3.6, h: 2.3, roof: 1.95, base: .5, chimney: [1.15, .0], chimKind: 'brick', chim: '#a8553c', open: [{ side: 'l', t: 'door', u: .1, y: 0, w: .95, h: 1.85, c: '#7a4a28' }, { side: 'f', t: 'winbox', u: .15, y: 1.45, w: 1.05, h: .9, bloom: ['#ef8fb0', '#f7f0e6', '#e2574c'] }, { side: 'l', t: 'win', u: 0, y: 2.95, w: .4, h: .4 }] }); smoke(s, ...s.vent, .95); s.pop();
    tree(s, { x: 4.5, z: -1.5, H: 6.2, R: 2.7, t: .38, seed: 14, lean: -.06, n: 20000 });
    const R = rnd(8); for (const [x, z, r, e] of [[-1.5, 2.1, .62, 1], [-.65, 1.75, .42, 2], [.25, 1.35, .4, 4], [3.6, 1.7, .66, 5], [4.5, 2.3, .5, 7], [3.05, 1.05, .34, 9], [-2.9, 2.75, .72, 3], [2.6, 3.7, .34, 12], [.8, .75, .28, 13]]) stone(s, x, min(h(x, z), -.12) - .02, z, r, { seed: e, c: '#918c88' });
    const big = s.lod.grass === 'blade' ? 1 : .5; for (let i = 0; i < 70 * big; i++) { const L = i % 2, x = L ? -6 + R() * 3.6 : 3.8 + R() * 3, z = L ? .4 + R() * 2.4 : 1.6 + R() * 3; if (wat(x, z) > .1) continue; flower(s, x, h(x, z), z, { c: ['#f39ab8', '#fbf7ee', '#f39ab8', '#b48be0'][i % 4], type: ['tulip', 'daisy', 'daisy', 'bell'][i % 4], h: .22 + R() * .24, r: .06, seed: i }); }
    bush(s, -5.7, h(-5.7, -1.6), -1.6, .95, { seed: 3 }); bush(s, .75, h(.7, -2.4), -2.5, .62, { seed: 5 }); bush(s, 6.8, h(6.8, -.6), -.8, .8, { seed: 6 }); for (let i = 0; i < 18; i++) { const x = -22 + i * 2.6, z = -11 - R() * 6; if (wat(x, z) > .1) continue; bush(s, x, h(x, z) - .3, z, 1.2 + R() * .8, { seed: i + 30, n: 420, c: '#5c8f44', c2: '#36662e' }); }
    mountains(s, { z: -38, h: 8.5, c: '#4d7f63', seed: 6, w: 170, base: -2 }); mountains(s, { z: -64, h: 19, c: '#5277a6', seed: 3, w: 260, base: -3 }); if (s.lod.clouds !== 0) { cloud(s, -16, 10.5, -60, 7, { seed: 3 }); cloud(s, 7, 9.0, -64, 4.6, { seed: 8 }); cloud(s, 25, 12.4, -66, 6, { seed: 5 }); }
  } },
};
Object.assign(WORLDS, TOWN, MOOD, SPORT);
/* 장면마다 어울리는 빛. L: 늘, R: 입체 채색일 때, T: 만화·도트 채색일 때, P: 도트 값 */
const FREE = new Set(['sil', 'bit1', 'hose', 'wire']);
export function worldLook(L, id, look, mood) { const w = WORLDS[id]; if (!w || FREE.has(look)) return L; if (mood && mood === w.mood) mood = null; const o = { ...L }; if (w.sun && look !== 'photo' && !mood) o.sun = w.sun; if (!mood) { Object.assign(o, w.L, L.mode === 1 ? w.T : w.R); if (L.bg && w.L?.bg === undefined && L.clip) o.bg = L.bg; } else if (w.noFog) o.fog = null; if (L.vox && w.vox) o.vox = w.vox; if (L.pixel && w.P) { o.pixel = { ...L.pixel, ...w.P }; if (w.rows) o.rows = Math.round(L.rows * w.rows); } if (w.noClip) o.clip = 0; return o; }
// 장면을 네모 블록으로. 빗줄기와 별은 그대로 둠
export function blocks(q, size, opt = {}) {
  const ids = new Set([...(q.names.rain || []), ...(q.names.stars || [])]), T = []; if (ids.size) for (let t = 0; t < q.n; t += 3) if (q.I[t * 4] === KIND.glow && ids.has(q.I[t * 4 + 1])) T.push(t);
  let src = q, keep = null; if (T.length) { const on = new Set(T), rest = []; for (let t = 0; t < q.n; t += 3) if (!on.has(t)) rest.push(t); const cut = L => { const o = { ...q, n: L.length * 3 }; for (const [k, w] of [['P', 3], ['N', 3], ['U', 2], ['C', 4], ['I', 4], ['el', 1]]) if (q[k]) { const a = o[k] = new q[k].constructor(o.n * w); L.forEach((t, i) => a.set(q[k].subarray(t * w, (t + 3) * w), i * 3 * w)); } return o; }; src = cut(rest); keep = cut(T); }
  const v = voxel(src, size, { skip: ['grass'], box: [-9, 9, -11, 8], farSize: .9, ...opt }); if (!keep) return v; const o = { ...v, n: v.n + keep.n }; for (const k of ['P', 'N', 'U', 'C', 'I', 'el']) if (v[k]) { o[k] = new v[k].constructor(v[k].length + keep[k].length); o[k].set(v[k]); o[k].set(keep[k], v[k].length); } return o;
}
// 장면의 카메라. 디오라마처럼 그림체가 자리를 정하면 그쪽을 따름
export const camOf = (id, L) => { const w = WORLDS[id]; return { ...w.cam, ...(L?.cam && w.clip && !w.noClip ? L.cam : null) }; };
export const KID = { boy: { hair: '#6a3d25', top: '#efe3c8', vest: '#b8432f', short: '#33507c', scarf: '#d8a544', pack: '#a8703c' }, back: { hair: '#5c3521', top: '#4f7ba8', vest: null, short: '#2f4668', scarf: '#b8432f', pack: '#a8703c', roll: '#8d7a4a' } };
export function buildWorld(id, lod = LOD.real, opt = {}) { const s = new Soup(lod), w = WORLDS[id]; s.kid = opt.kid || (opt.hose ? q => acorn(q, { step: 1 }) : (q, back) => hero(q, { ...(back ? KID.back : KID.boy), ...opt.hero }));  w.build(s, opt); if (opt.dio && w.clip) stand(s, w.clip); const q = s.done(); q.hero = s.heroId; q.h = s.h; if (w.hands && !opt.empty) { const g = new Soup(lod); hands(g); q.held = g.done(); } return q; }
// 디오라마 받침: 흙 단면과 둥근 나무 받침, 탁자
export function stand(s, [cx, cz, R]) { s.next('stand'); s.at(cx, 0, cz); s.add(turn([[R - .01, -.55], [R - .01, .03]], 90), { k: 'far', c: '#6b5238' }); s.add(turn([[0, -.34], [R + .10, -.34], [R + .16, -.36], [R + .20, -.44], [R + .20, -.62], [R + .30, -.70], [R + .42, -.78], [R + .46, -.92], [R + .46, -1.18], [R + .40, -1.26], [R + .1, -1.28]], 110), { k: 'far', c: '#6a4128', r: .5 }); s.next(); s.add(sheet(2, 2, (u, v) => [mix(-60, 60, u), -1.28, mix(-60, 30, v)]), { k: 'far', c: '#7a5840', r: .85 }); s.pop(); }
