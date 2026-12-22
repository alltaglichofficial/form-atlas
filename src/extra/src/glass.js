// 유리·호일 질감 오버레이: 높이 지도 → 법선 → 굴절 + 반사광
import { rng, canvas } from './photos.js';

function noiseField(seed) {
  const r = rng(seed), P = new Uint8Array(512), G = new Float32Array(256);
  for (let i = 0; i < 256; i++) { P[i] = i; G[i] = r() * 2 - 1; }
  for (let i = 255; i > 0; i--) { const j = r() * (i + 1) | 0; [P[i], P[j]] = [P[j], P[i]]; }
  for (let i = 0; i < 256; i++) P[i + 256] = P[i];
  const f = t => t * t * (3 - 2 * t);
  return (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, X = xi & 255, Y = yi & 255;
    const a = G[P[P[X] + Y]], b = G[P[P[X + 1] + Y]], c = G[P[P[X] + Y + 1]], d = G[P[P[X + 1] + Y + 1]], u = f(xf), v = f(yf);
    return a + (b - a) * u + (c - a + (a - b - c + d) * u) * v;
  };
}
function fbm(n, x, y, oct, ridged) { let s = 0, a = .5, k = 1; for (let o = 0; o < oct; o++) { let v = n(x * k, y * k); if (ridged) v = 1 - Math.abs(v) * 2; s += v * a; a *= .5; k *= 2.03; } return s; }

// 각 질감의 높이 지도 (0~1 근처), sc = 무늬 크기 배율
const HEIGHT = {
  foil(W, H, p, n, n2) { const h = new Float32Array(W * H), f = 1 / (7.5 * p.scale); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const big = fbm(n2, x / (W * .35), y / (W * .35), 3); h[y * W + x] = fbm(n, x * f + big * 3, y * f * 1.25, 3, true) * .9; } return h; },
  chrome(W, H, p, n, n2) { const h = new Float32Array(W * H), f = 1 / (9 * p.scale); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const big = fbm(n2, x / (W * .3), y / (W * .3), 3); h[y * W + x] = fbm(n, x * f + big * 2, y * f + big * 2, 3, true) * .35 + big * 3.2; } return h; },
  grid(W, H, p) { const h = new Float32Array(W * H), s = 7 * p.scale; for (let y = 0; y < H; y++) { const v = ((y % s) / s) * 2 - 1; for (let x = 0; x < W; x++) { const u = ((x % s) / s) * 2 - 1; h[y * W + x] = (1 - u * u) * (1 - v * v) * s * .32; } } return h; },
  wave(W, H, p, n) { const h = new Float32Array(W * H), s = 26 * p.scale; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) h[y * W + x] = Math.sin((y + Math.sin(x / (s * 3.1)) * s * .7 + n(x / 160, y / 160) * s) / s * Math.PI) * s * .28; return h; },
  frost(W, H, p, n) { const h = new Float32Array(W * H), f = 1 / (1.8 * p.scale); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) h[y * W + x] = fbm(n, x * f, y * f, 3) * 2.2; return h; },
  dots(W, H, p) { const h = new Float32Array(W * H), s = 18 * p.scale, rr = s * .48; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const row = Math.floor(y / (s * .87)), ox = row % 2 ? s / 2 : 0, cx = Math.floor((x - ox) / s) * s + s / 2 + ox, cy = row * s * .87 + s * .43, d = Math.hypot(x - cx, y - cy); h[y * W + x] = d < rr ? Math.sqrt(rr * rr - d * d) * .55 : 0; } return h; },
  prism(W, H, p) { const h = new Float32Array(W * H), s = 34 * p.scale; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const t = ((x + y * .45) % s) / s; h[y * W + x] = (t < .5 ? t : 1 - t) * s * .55; } return h; },
};

export const GLASS = [
  { id: 'foil', ko: '은박 호일', en: 'Crinkled Silver Foil', desc: '면마다 꺾여 다르게 빛나는 구겨진 은박. 사진은 반사 속에 흐리게 비쳐요.', metal: [228, 228, 230], photo: 'wall', def: { scale: 100, depth: 120, gloss: 110, show: 25, angle: -140 } },
  { id: 'chrome', ko: '리퀴드 크롬', en: 'Warm Liquid Chrome', desc: '녹은 금속처럼 흐르며 주변을 비추는 따뜻한 크롬.', metal: [236, 230, 214], photo: 'night', def: { scale: 100, depth: 100, gloss: 130, show: 30, angle: -130 } },
  { id: 'grid', ko: '격자 유리', en: 'Grid Pattern Glass', desc: '작은 사각 렌즈가 촘촘한 유리 너머로 사진이 모자이크처럼 번져요.', photo: 'wall', def: { scale: 100, depth: 100, gloss: 60, blur: 2, angle: -135 } },
  { id: 'wave', ko: '물결 유리', en: 'Wavy Glass', desc: '가로로 흐르는 물결 골이 사진을 출렁이게 굴절시켜요.', photo: 'coast', def: { scale: 100, depth: 100, gloss: 70, blur: 2, angle: -120 } },
  { id: 'frost', ko: '서리 유리', en: 'Frosted Glass', desc: '미세한 요철이 빛을 흩어 사진을 부드럽게 가리는 반투명 유리.', photo: 'night', def: { scale: 100, depth: 100, gloss: 60, blur: 7, angle: -135 } },
  { id: 'dots', ko: '렌즈 도트 유리', en: 'Lens Dot Glass', desc: '볼록 렌즈 알갱이마다 사진이 뒤집혀 맺히는 장식 유리.', photo: 'leaves', def: { scale: 100, depth: 100, gloss: 80, blur: 1, angle: -135 } },
  { id: 'prism', ko: '프리즘 골유리', en: 'Prism Reeded Glass', desc: '사선 골을 따라 색이 갈라지는 분광 유리.', photo: 'crowd', def: { scale: 100, depth: 120, gloss: 60, blur: 1, angle: -110, split: 80 } },
];
export const GLASS_CONTROLS = { scale: ['무늬 크기', 40, 260, '%'], depth: ['굴곡 깊이', 0, 250, '%'], gloss: ['반사광', 0, 200, '%'], show: ['사진 비침', 0, 100, '%'], blur: ['흐림', 0, 30, 'px'], angle: ['광원 방향', -180, 180, '°'], split: ['색 갈라짐', 0, 150, '%'] };
export const glassKeys = g => Object.keys(g.def);

const hCache = new Map(), mCache = new Map();
function macroMap(W, H, seed) { const k = W + 'x' + H + seed; if (mCache.has(k)) return mCache.get(k); const n = noiseField(seed), m = new Float32Array(W * H), f = 1 / (Math.max(W, H) * .3); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = .5 + fbm(n, x * f, y * f, 3) * 1.5; m[y * W + x] = v < 0 ? 0 : v > 1 ? 1 : v; } mCache.set(k, m); return m; }
// 새 엔진(WebGL2) 번호와 값 순서. 지원하지 않는 기기에서는 아래 예전 방식으로 그림
const SHADER = { foil: 100, chrome: 101, grid: 102, wave: 103, frost: 104, dots: 105, prism: 106 };
function shade(item, base, p, W, H) {
  const v = [p.scale, p.depth, p.gloss, p.show ?? p.blur ?? 0, p.angle, p.split ?? 0];
  return window.__ov24?.render(SHADER[item.id], W, H, 0, { v, seed: 879211, flip: false }, base) || null;
}
export function renderGlass(item, photo, p, W, H) {
  p = { ...item.def, ...p };
  { const b = canvas(W, H), g = b.getContext('2d'), iw = photo.width || photo.naturalWidth, ih = photo.height || photo.naturalHeight, s = Math.max(W / iw, H / ih); g.imageSmoothingQuality = 'high'; g.drawImage(photo, (W - iw * s) / 2, (H - ih * s) / 2, iw * s, ih * s); const out = shade(item, b, p, W, H); if (out) return out; } p.scale = p.scale / 100;
  const key = item.id + W + 'x' + H + ':' + p.scale; let h = hCache.get(key);
  if (!h) { h = HEIGHT[item.id](W, H, p, noiseField(7), noiseField(19)); if (hCache.size > 12) hCache.clear(); hCache.set(key, h); }
  const src = canvas(W, H), sg = src.getContext('2d');
  const iw = photo.width || photo.naturalWidth, ih = photo.height || photo.naturalHeight, s = Math.max(W / iw, H / ih);
  if (p.blur) sg.filter = `blur(${p.blur * W / 720}px)`;
  sg.drawImage(photo, (W - iw * s) / 2, (H - ih * s) / 2, iw * s, ih * s); sg.filter = 'none';
  const sd = sg.getImageData(0, 0, W, H).data, out = sg.createImageData(W, H), o = out.data;
  const depth = p.depth / 100, gloss = p.gloss / 100, a = p.angle * Math.PI / 180, lx = Math.cos(a), ly = Math.sin(a), metal = item.metal, show = (p.show ?? 0) / 100, split = (p.split ?? 0) / 100;
  const macro = metal ? macroMap(W, H, item.id === 'foil' ? 31 : 43) : null, crk = item.id === 'foil' ? 1.1 : .7;
  const refr = { grid: 1.3, wave: 1.1, frost: 2.2, dots: 1.6, prism: 1.2, foil: 6, chrome: 6 }[item.id] * depth * W / 720;
  const at = (x, y) => { x = x < 0 ? 0 : x >= W ? W - 1 : x | 0; y = y < 0 ? 0 : y >= H ? H - 1 : y | 0; return (y * W + x) * 4; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, xl = x > 0 ? i - 1 : i, xr = x < W - 1 ? i + 1 : i, yu = y > 0 ? i - W : i, yd = y < H - 1 ? i + W : i;
    const nx = (h[xr] - h[xl]) * .5, ny = (h[yd] - h[yu]) * .5, q = i * 4;
    const len = Math.hypot(nx * depth, ny * depth, 1), Nx = nx * depth / len, Ny = ny * depth / len, Nz = 1 / len;
    const diff = Math.max(0, -(Nx * lx + Ny * ly) * .8 + Nz * .55), hl = Math.pow(Math.max(0, -(Nx * lx + Ny * ly) * .7 + Nz * .7), 18) * gloss;
    if (metal) {
      const k = at(x + nx * refr, y + ny * refr), lum = (sd[k] * .3 + sd[k + 1] * .59 + sd[k + 2] * .11) / 255;
      const mc = macro[i], env = item.id === 'foil' ? .48 + mc * .62 : .58 + mc * .66, facet = Math.max(.15, .62 - (Nx * lx + Ny * ly) * crk * 2.2);
      for (let c = 0; c < 3; c++) { const m = metal[c] * env * facet * (1 - show + show * (.3 + lum)); o[q + c] = m + hl * 255 * (.4 + mc) + show * sd[k + c] * .1 + (item.id === 'chrome' ? mc * mc * mc * metal[c] * .45 : 0); }
    } else {
      const sp = split * 2.2 * depth;
      const kr = at(x + nx * refr * (1 + sp), y + ny * refr * (1 + sp)), kg = at(x + nx * refr, y + ny * refr), kb = at(x + nx * refr * (1 - sp * .7), y + ny * refr * (1 - sp * .7));
      const shade = .82 + diff * .32;
      o[q] = sd[kr] * shade + hl * 255; o[q + 1] = sd[kg + 1] * shade + hl * 255; o[q + 2] = sd[kb + 2] * shade + hl * 255;
      if (item.id === 'frost') { o[q] = o[q] * .82 + 40; o[q + 1] = o[q + 1] * .82 + 42; o[q + 2] = o[q + 2] * .82 + 45; }
    }
    o[q + 3] = 255;
  }
  sg.putImageData(out, 0, 0); return src;
}
// 사진 없이 질감만 (투명 PNG, screen/overlay 블렌드용)
export function glassTexture(item, p, W, H) {
  p = { ...item.def, ...p }; const own = shade(item, null, p, W, H); if (own) return own; const flat = canvas(8, 8), fg = flat.getContext('2d'); fg.fillStyle = '#7f7f7f'; fg.fillRect(0, 0, 8, 8);
  return renderGlass(item, flat, { ...p, show: 0, blur: 0 }, W, H);
}
