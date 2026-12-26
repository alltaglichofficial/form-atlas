// 매끈하던 바위 절벽을 갈라진 바위로 바꿈. 길이는 m
import { rocky } from './rock3d.js';
import { WORLD } from './world3d.js';
import { KOREA } from './korea3d.js';
import { SEOUL } from './seoul3d.js';
import { SEOUL2 } from './seoul3d2.js';
import { CITY, WATER, VIEWS } from './city3d.js';
import { TOWN3, LAND3 } from './scenery3d.js';
import { ROADS } from './roads3d.js';
const L = [WORLD, KOREA, SEOUL, SEOUL2, CITY, WATER, VIEWS, TOWN3, LAND3, ROADS], { max, min, abs } = Math, cl = v => max(0, min(1, v));
const R = {
  meteora: ['ground', { sz: 17, amp: 3.8, L: 2.5, edge: 2, sy: .45, n0: .75, n1: .5, ok: (x, y, z) => x > -31 && x < 3 && z > -14 && z < 12 && y < 60 ? .3 : 1 }],
  petra: ['rock', { soft: 5, sz: 7.5, amp: 2, L: .8, edge: 1.4, sy: .7, ok: (x, y) => cl(max(abs(x) - 15, y - 44) / 4) }],
  santorini: ['rock', { soft: 8, sz: 7, amp: 2, L: .9, edge: 1.4, n0: .9, n1: .7 }],
  edinburgh: ['rock', { soft: 4, sz: 13, amp: 3.6, L: 1.7, n0: .86, n1: .7 }],
  jeongdongjin: ['ground', { sz: 13, amp: 3.2, L: 1.6, edge: 3, sy: .7 }],
  dokdo: ['ground', { sz: 27, amp: 7, L: 4.4, edge: 5, sy: .7 }],
  sigiriya: ['ground', { sz: 27, amp: 5.5, L: 3.4, edge: 5, sy: .6 }],
  ilchulbong: ['rock', { sz: 44, amp: 12, L: 6, edge: 8, sy: .55, n0: .9, n1: .74 }],
  niagara: ['ground', { sz: 14, amp: 3.4, L: 1.7, edge: 3 }],
  hyangiram: ['cliff', { sz: 7, amp: 1.7, L: .9, edge: 2 }],
  haedong: ['rock', { one: 1, sz: 4.4, amp: 1.3, L: .5, edge: 1.2 }],
  island: ['cliff', { i: 0, soft: 10, sz: 13, amp: 4, L: 2, n0: .85, n1: .65 }],
  mostar: ['ground', { sz: 8, amp: 2, L: 1.05, edge: 2 }],
  dodam: ['cliff', { sz: 6, amp: 1.4, L: .75, n0: .85, n1: .65 }],
  machupicchu: ['rock', { sz: 19, amp: 4.6, L: 2.3, n0: .8, n1: .6 }],
  mountain: ['ground', { sz: 30, amp: 8, L: 3.6, edge: 6, n0: .86, n1: .68 }],
  iceberg: ['ice', { sz: 9, amp: 2.4, L: 1.1, dark: .06, n0: .95, n1: .8 }],
  coastroad: ['ground', { sz: 8, amp: 1.9, L: 1.1, edge: 2 }],
  mountainroad: ['ground', { sz: 7, amp: 1.2, L: 1.2, edge: 2, n0: .78, n1: .62 }],
  uisangdae: ['rock', { i: 0, soft: 14, sz: 5, amp: 1.6, L: .6, edge: .8, n0: .85, n1: .65 }],
  jukseoru: ['rock', { one: 1, sz: 4.4, amp: 1, L: .55, edge: .8, n0: .85, n1: .65 }],
  chokseongnu: ['rock', { one: 1, sz: 4.4, amp: 1, L: .55, edge: .8, n0: .85, n1: .65 }],
  tapsa: ['cliff', { i: 0, sz: 9, amp: 1.7, L: .9, dark: .4 }],
  hallstatt: [['rock', 'hill'], { sz: 13, amp: 3, L: 1.7, edge: 2, n0: .72, n1: .56 }],
  manarola: ['ground', { sz: 10, amp: 2.4, L: 1.3, edge: 2 }],
  fallingwater: ['rock', { sz: 3, amp: .6, L: .38, edge: .7, sy: 1.6 }],
  abusimbel: ['rock', { sz: 17, amp: 3.4, L: 2, edge: 3, dark: .35, ok: (x, y, z) => x > -24 && x < 80 && z > -8 ? cl((y - 34) / 4) : 1 }],
  neuschwanstein: ['ground', { sz: 17, amp: 4.4, L: 2.4, edge: 4, n0: .56, n1: .4 }],
  daewangam: ['ground', { sz: 7, amp: 2.7, L: 1.1, edge: 2, n0: .97, n1: .86, ok: (x, y) => y > -3 && (y > 1 || x > -44) ? (y > 11.5 && x < -30 ? 0 : 1) : 0 }],
  christ: ['ground', { sz: 19, amp: 4, L: 2.4, edge: 4, n0: .72, n1: .54, ok: (x, y, z) => y < -74 ? 0 : cl((Math.hypot(x, z - 6) - 14) / 8) }],
  moai: ['groundN', { sz: 4.4, amp: 1.2, L: .8, edge: 1.5, n0: .84, n1: .62 }],
  goldengate: ['groundN', { sz: 62, amp: 15, L: 11, edge: 14, n0: .74, n1: .56 }],
  bled: ['groundN', { sz: 17, amp: 4.4, L: 3, edge: 4, n0: .7, n1: .52 }],
  parthenon: ['cliff', { sz: 10, amp: 2.6, L: 1.7, edge: 3 }],
  segovia: ['rock', { sz: 9, amp: 2.4, L: 1.2 }],
  byeongsan: ['ground', { sz: 13, amp: 3.2, L: 1.7, edge: 3 }],
  halong: ['ground', { sz: 30, amp: 8, L: 5, edge: 7, n0: .72, n1: .52 }],
  zhangjiajie: ['ground', { sz: 26, amp: 7, L: 5, edge: 7, sy: .6, n0: .7, n1: .5 }],
  horseshoe: ['ground', { sz: 52, amp: 14, L: 9, edge: 14, sy: .5, n0: .8, n1: .62 }],
  dubrovnik: ['ground', { sz: 9, amp: 2.4, L: 1.4, edge: 3 }],
};
for (const id in R) rocky(L, id, ...R[id]);
// 카드에서 너무 멀리 보이던 모형을 가까이
const CAM = { greatwall: { az: -30, el: 14, z: .52 }, tiantan: { az: -24, el: 12, z: .6 }, mountain: { az: -26, el: 14, z: .56 }, iceberg: { az: -22, el: 10, z: .5 }, island: { az: -20, el: 22, z: .6 }, petra: { az: 22, el: 9, z: .68 }, jukseoru: { az: -20, el: 10, z: .6 }, chokseongnu: { az: -20, el: 10, z: .6 }, uisangdae: { az: -20, el: 10, z: .6 }, fallingwater: { az: 14, el: 13, z: .52 }, machupicchu: { az: -16, el: 24, z: .62 } };
for (const id in CAM) L.flat().find(q => q.id === id).cam = CAM[id];
