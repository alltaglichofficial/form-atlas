// 바위 벼랑 결: 어긋난 덩어리로 갈라진 면(crack)과 책을 쌓은 듯한 켜(layers)
import { wob } from './geo3d.js';
import { clamp } from './kit3d.js';
const { sin, abs, floor, min } = Math;
export const hash = (a, b = 0) => abs(sin(a * 127.1 + b * 311.7) * 43758.5) % 1;
const cell = (x, y, k, t) => { const u = x / k + .7 * wob(y * .4 / k, x * .25 / k, 4), i = floor(u), v = y / (k * t) + .8 * wob(x * .45 / k, y * .25 / k, 4) + hash(i, 3), j = floor(v); return [hash(i, j), min(min(u - i, i + 1 - u) * k, min(v - j, j + 1 - v) * k * t)]; };
/** 갈라진 덩어리: [튀어나온 깊이, 큰 덩어리 값, 작은 덩어리 값, 틈까지 가까움 0~1]. k 큰 덩어리 폭(m) */
export const crack = (x, y, k = 6, t = 1.7) => { const [a, e] = cell(x, y, k, t), [b, g] = cell(x + 40, y + 9, k * .4, t); return [k * (.43 * a + .16 * b + .13 * wob(x * 1.2 / k, y * .6 / k, 4) - .11 * (1 - clamp(e / (.065 * k))) - .05 * (1 - clamp(g / (.04 * k)))), a, b, min(e / (.08 * k), g / (.05 * k), 1)]; };
/** 얇은 켜: [튀어나온 깊이, 켜 값, 켜 사이 틈 0~1]. h 켜 두께(m) */
export const layers = (x, y, h = 1) => { const q = y / h + .35 * wob(x * .05 / h, y * .05 / h, 4), i = floor(q), k = q - i, a = hash(i), w = hash(i, floor(x / (h * 5) + a * 9 + .5 * wob(y, x * .3, 3))); return [h * ((k < .14 ? k / .14 : 1) * (.35 + .9 * a + .35 * w) + .12 * wob(x * 1.3 / h, y * 1.3 / h, 3)), a * .7 + w * .3, clamp(k / .16)]; };
