// 농장·야생·작은 동물 더하기 9종. 같은 뼈대(breed3d)에 갈기·앞머리·혹·뿔을 따로 붙임
import { addZoo as add, ss, on } from './zoo3d.js';
import { beast, COAT } from './breed3d.js';
import { wob } from './geo3d.js';
import { mix } from './kit3d.js';
import { F, S, WH, SHORT, HOOF, horn, wild, farm, small, WILD_GROUP } from './wild3d.js';
import { hypot } from './fast.js';
const { sin, cos, abs, max, min, exp } = Math, bell = (x, w) => exp(-(x / w) * (x / w));
const hoofed = s => s.k === 'leg' && s.y < 1.95;
const mane = s => (s.k === 'body' || s.k === 'head') && s.X < 1.5 && s.y > s.K.yc + 3.6 && s.z > 5.5 && s.hz < .2 && s.hy > (s.hz > -3 ? 2.6 : -99), lock = s => s.k === 'head' && s.hx < 1.7 && s.hy > 2.7 && s.hz > -1.4 && s.hz < 3.2;

const ponyFur = { b: 1.1, c: 1.2, l: .6, lf: .9, t: 1.0, u: 1.5, h: .9, f: .3, e: .6, clump: .34, lift: .2, dens: 1.15, seg: 3, sag: .55 };
// 낙타: 혹의 수를 고름

wild('badger', '오소리', 'Badger', '흰 얼굴에 검은 두 줄이 있는 땅딸막한 오소리.', S('#8f8a80', { d: F('#25201d', '검은 털'), b: F('#eee8dc', '흰 털') }), { cm: 30, L: 4.6, C: 6.4, W: 6.4, B: 12.6, tuck: -.1, lr: 1.12, neck: [-1.8, 5.2, 5.4, 4.2], hs: 1.04, tail: 'stub', tl: 2.0, tr: 1.3, head: { sk: [4.3, 3.7, 5.0], mL: 3.5, m0: 2.6, m1: 1.75, ck: 1.0, my: -1.3, md: .5 }, ear: ['round', 1.15, [3.5, 2.5, -1.4], .35, .5], eye: { iris: '#1a110c', r: .62, at: [1.95, .55, 4.1] }, fur: { b: 3.0, c: 2.4, l: .6, t: 3.0, u: 1.6, br: 3, h: 1.0, f: .34, e: .5, seg: 3, clump: .42, cs: .5, w: .16, lift: .26 },
  slot: (s, n) => { if (s.k === 'leg') return 'd'; if (s.k === 'tail') return 'b'; if (s.k === 'ear') return s.hy > 3.1 ? 'b' : 'd'; if (s.k === 'head') return abs(s.hx - mix(1.35, 2.9, ss(6, -1, s.hz))) < mix(.42, 1.0, ss(6.4, 1.5, s.hz)) && s.hy > -1.6 ? 'd' : s.hy < -2.7 && s.hz < 5 ? 'd' : 'b'; if (s.y < s.K.yc - 2.2 + s.w * .6 || n[1] < -.3 || s.z > 9.5 && s.y < s.K.yc + .5) return 'd'; return 'a'; } }, { el: 9 });

wild('otter', '수달', 'Otter', '매끈하게 젖은 털과 굵은 꼬리의 수달.', { ...S('#5e4634', { b: F('#c9b596', '목의 밝은 털') }, { ear: '#7d6250' }), ...WH() }, { cm: 26, L: 4.4, C: 5.2, W: 4.9, B: 14, tuck: -.05, lr: 1.05, neck: [1.0, 5.4, 4.7, 4.2], hs: 1.06, tail: 'low', tl: 1.55, tr: 2.5, tip: .32, whiskers: 1, nose: 1.0, head: { sk: [4.9, 3.8, 4.8], mL: 1.4, m0: 2.75, m1: 2.15, my: -1.1, md: .2, ck: 1.05, flew: .3 }, ear: ['round', .95, [4.2, 1.7, -1.6], .5, .45], eye: { iris: '#170d08', r: .74, at: [2.05, .85, 4.0] }, fur: { b: 1.1, c: 1.1, l: .4, t: 1.0, u: 1.1, h: .7, f: .32, e: .3, clump: .72, cs: .5, lift: .15, seg: 2, dens: 1.35, w: .14 },
  slot: (s, n) => s.k === 'head' ? (s.hy < -1.0 - .1 * s.hz + .3 * s.w && s.hz > -2 ? 'b' : 'a') : s.k === 'body' && s.z > 9 && n[2] > .1 && s.y < s.K.yc + 4 ? 'b' : 'a' }, { el: 10 });

small('skunk', '스컹크', 'Skunk', '등에 흰 줄 두 개와 북슬북슬한 꼬리를 세운 스컹크.', S('#241f1d', { b: F('#efe9dd', '흰 줄') }), { cm: 22, L: 4.8, C: 6.0, W: 5.4, B: 9.6, tuck: -.12, lr: .98, neck: [.2, 4.2, 4.6, 3.8], hs: 1.0, tail: 'up', tl: .95, tr: 2.1, tip: .8, head: { sk: [4.1, 3.7, 4.6], mL: 2.8, m0: 2.2, m1: 1.3, ck: 1.0, my: -1.2 }, ear: ['round', 1.2, [3.3, 2.5, -1.2], .35, .5], eye: { iris: '#140c08', r: .7, at: [1.9, .5, 3.9] }, fur: { b: 2.8, c: 2.2, l: .6, t: 5.6, u: 1.6, br: 3, h: 1.0, f: .32, e: .4, seg: 3, clump: .36, w: .16, lift: .28, tlift: .72 },
  slot: s => { if (s.k === 'leg' || s.k === 'ear') return 'a'; if (s.k === 'head') return s.hx < .42 && s.hz > 1.4 && s.hy > -.6 || s.hy > 2.6 && s.hz < -.4 ? 'b' : 'a'; if (s.k === 'tail') return s.X > 1.2 || s.t > .86 ? 'b' : 'a'; const c = mix(3.0, .6, ss(-2, 7, s.z)); return s.y > s.K.yc + 1.4 && abs(s.X - c) < 1.15 + .2 * s.w ? 'b' : 'a'; } }, { el: 9 });
