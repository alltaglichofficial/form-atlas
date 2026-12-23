// 카드와 편집 화면에서 같이 쓰는 색 조합
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), hex = v => '#' + v.map(x => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, '0')).join('');
const toLin = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, toS = v => 255 * (v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055);
function lch(h) { const [r, g, b] = rgb(h).map(toLin), l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b); const L = .2104542553 * l + .793617785 * m - .0040720468 * s, a = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, B = .0259040371 * l + .7827717662 * m - .808675766 * s; return [L, Math.hypot(a, B), Math.atan2(B, a) * 180 / Math.PI]; }
function fromLch(L, C, H) { // 화면에 없는 색이면 채도만 낮춤
  for (let k = 0; k < 24; k++, C *= .92) { const a = C * Math.cos(H * Math.PI / 180), b = C * Math.sin(H * Math.PI / 180), l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3; const q = [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s]; if (q.every(v => v > -.002 && v < 1.002) || k === 23) return hex(q.map(v => toS(Math.max(0, Math.min(1, v))))); }
}
const light = h => lch(h)[0];

// ── 그라디언트: 배색의 밝기 순서를 원래 그림에 맞춰 배치 ──
export const PAL = [['새벽', ['#0d1a22', '#2f6078', '#8fb5b5', '#f3c9a2', '#fff0d9']], ['가마', ['#1d130d', '#6b3a1e', '#c8702f', '#efc27a', '#f8ecd2']], ['단청', ['#1d3f45', '#2f7d76', '#d94f30', '#f0b63e', '#f6ecd6']], ['이끼', ['#17261b', '#2c4a3a', '#4f6b33', '#a3b763', '#e3dfaa']], ['먹과 인주', ['#141412', '#55534c', '#c23a26', '#d8d3c6', '#f6f3ea']], ['해안', ['#12323f', '#3a7f92', '#f08a52', '#e9c79b', '#fbf0dc']],
  ['석류', ['#1c0c09', '#7d1c17', '#cb3b2a', '#54301c', '#f2a475']], ['청자', ['#10211f', '#2f6b61', '#8fbfa9', '#dfe9d3', '#f6efd9']], ['시트러스', ['#f0503a', '#ff8c2b', '#ffd23f', '#8ccf4d', '#fff8dc']], ['사막', ['#3a2018', '#a4502f', '#8fb0a8', '#e09a5c', '#f3d3a3']], ['바다', ['#04263b', '#0b6a8f', '#3cc4c0', '#c9f2df', '#ffd6a0']], ['포도밭', ['#2a1512', '#6d2a26', '#7c8244', '#d4c27a', '#f4ead0']],
  ['여름 논', ['#1f3a2a', '#4f8b45', '#b9cf5a', '#f3e27f', '#fdf8dc']], ['살구', ['#b5533a', '#e87a55', '#ffb58f', '#ffe2a8', '#fff4ea']], ['은빛', ['#0e1016', '#6a7a7c', '#a9bdbb', '#d5dcda', '#ffffff']], ['먹', ['#111110', '#4c4b47', '#9a9890', '#e2e0d9', '#ffffff']]];
const fit = (pal, cols) => { const S = [...cols].sort((a, b) => light(a) - light(b)), n = pal.length, at = pal.map((c, i) => [light(c), i]).sort((a, b) => a[0] - b[0]), out = []; at.forEach(([, i], r) => { out[i] = S[Math.round(r * (S.length - 1) / Math.max(1, n - 1))]; }); return out; };
export const gradCombos = (e, at = 0) => [['원래 색', e.pal], ...PAL.map((_, i) => PAL[(i + at * 5) % PAL.length]).map(([n, c]) => [n, fit(e.pal, c)])];

// ── 글자 효과: 밝기와 채도는 그대로 두고 색상만 옮김 ──
const HUES = [['청자', 175, 72, 35], ['감', 52, 172, 88], ['먹청', 235, 78, 42], ['이끼', 132, 88, 45], ['석류', 62, 27, 84], ['겨자', 88, 32, 175]];
// 원래 비슷한 색끼리는 바꾼 뒤에도 같은 색상으로 묶음 (금박이 얼룩지지 않게)
const at = (seen, H) => { const i = seen.findIndex(h => Math.abs((h - H + 540) % 360 - 180) < 38); return i < 0 ? seen.push(H) - 1 : i; };
export const textCombos = e => [['원래 색', e.pal], ...HUES.map(([n, bg, a, b]) => { const seen = []; return [n, e.pal.map((c, i) => { const [L, C, H] = lch(c); if (!i) return fromLch(L, Math.min(.13, Math.max(C, L > .88 ? .032 : .05)), bg); if (C < .035) return c; return fromLch(L, Math.min(C, .17), [a, b, bg][at(seen, H) % 3]); })]; })];

// ── 이미지 프레임: 색을 쓰는 틀은 틀의 두 색을, 나머지는 사진 톤을 바꿈 ──
const PAIRS = [['이끼', '#2f4a33', '#e6e3c8'], ['감', '#c8562b', '#f8e6cc'], ['청자', '#2b6a66', '#dcebe0'], ['먹청', '#22405c', '#f1e3c3'], ['겨자', '#8a6414', '#f7ecc4'], ['먹', '#1c1c1a', '#e9e6dd']];
export const TONES = [['원래 색', null], ['세이지', ['#16251f', '#6f9180', '#f0eedd']], ['감빛', ['#2a140d', '#cf6f3c', '#fbe6c6']], ['먹청', ['#0d1e2b', '#4b7f98', '#f3ead6']], ['겨자', ['#231b0c', '#c99a35', '#fbf1cf']], ['석류', ['#230b0a', '#b5382b', '#f7d9c0']], ['먹', ['#111110', '#7d7b74', '#f6f4ee']]];
export const frameCombos = f => f.colors ? [['원래 색', [f.colors.dark, f.colors.light]], ...PAIRS.map(([n, d, l]) => [n, [d, l]])] : TONES;

const store = new WeakMap();
// 사진의 밝기를 세 가지 색으로 옮김. 원래 색을 조금 남겨 사진답게 보이게 함
export function toned(img, k) {
  const cols = TONES[k || 0]?.[1]; if (!cols || !img) return img;
  let m = store.get(img); if (!m) store.set(img, m = {}); if (m.k === k) return m.c;
  const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, w, h);
  const [a, b, d] = cols.map(rgb), T = Array.from({ length: 256 }, (_, i) => { const t = i / 255, s = t * t * (3 - 2 * t) * .35 + t * .65; return a.map((_, j) => s < .5 ? a[j] + (b[j] - a[j]) * s * 2 : b[j] + (d[j] - b[j]) * (s * 2 - 1)); });
  for (let y = 0; y < h; y += 1024) { const H = Math.min(1024, h - y), I = g.getImageData(0, y, w, H), D = I.data; for (let i = 0; i < D.length; i += 4) { const q = T[(D[i] * 77 + D[i + 1] * 150 + D[i + 2] * 29) >> 8]; for (let j = 0; j < 3; j++) D[i + j] = q[j] * .88 + D[i + j] * .12; } g.putImageData(I, 0, y); }
  m.k = k; m.c = c; return c;
}
// 그림에서 많이 쓰인 색 세 가지 (어두운 순)
export function mainColors(img, n = 3) {
  const c = document.createElement('canvas'); c.width = 36; c.height = 24; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, 36, 24); const D = g.getImageData(0, 0, 36, 24).data, P = []; for (let i = 0; i < D.length; i += 4) P.push([D[i], D[i + 1], D[i + 2]]);
  const Y = p => p[0] * .3 + p[1] * .59 + p[2] * .11; P.sort((a, b) => Y(a) - Y(b)); let C = Array.from({ length: n }, (_, i) => P[Math.floor((i + .5) * P.length / n)]);
  for (let r = 0; r < 8; r++) { const S = C.map(() => [0, 0, 0, 0]); for (const p of P) { let b = 0, bd = 1e9; C.forEach((q, i) => { const d = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2; if (d < bd) { bd = d; b = i; } }); const s = S[b], w = 1 + (Math.max(...p) - Math.min(...p)) / 50; s[0] += p[0] * w; s[1] += p[1] * w; s[2] += p[2] * w; s[3] += w; } C = S.map((s, i) => s[3] ? [s[0] / s[3], s[1] / s[3], s[2] / s[3]] : C[i]); }
  return C.sort((a, b) => Y(a) - Y(b)).map(hex);
}
// 색 조합 단추 줄. pick(번호)를 부르고 고른 표시를 바꿈
export function comboRow(host, combos, cur, pick, { max = 7, names = false } = {}) {
  const row = document.createElement('div'); row.className = 'xCombos' + (names ? ' named' : ''); row.setAttribute('role', 'group'); row.setAttribute('aria-label', '색 조합');
  const fill = (b, cols) => { const i = b.querySelector('i'); i.replaceChildren(...(cols || []).map(c => { const u = document.createElement('u'); u.style.background = c; return u; })); };
  const mark = k => row.childNodes.forEach((b, i) => { b.setAttribute('aria-pressed', i === k); });
  combos.slice(0, max).forEach(([name, cols], k) => { const b = document.createElement('button'); b.type = 'button'; b.title = name; b.setAttribute('aria-label', name + ' 색 조합'); b.append(document.createElement('i')); if (names) { const s = document.createElement('span'); s.textContent = name; b.append(s); } fill(b, cols); b.onclick = e => { e.stopPropagation(); mark(k); pick(k); }; row.append(b); });
  mark(cur || 0); row.original = img => { if (!combos[0][1]) try { fill(row.firstChild, mainColors(img)); } catch {} }; host.append(row); return row;
}
