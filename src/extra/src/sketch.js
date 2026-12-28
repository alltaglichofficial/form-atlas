// 도식화 이미지 읽기: 바깥 윤곽을 찾아 총장·소매·목 치수를 재고, 그림을 옷의 펼친 좌표에 맞춰 폄
const { min, max, abs, hypot, round, floor, cos, sin, atan2, PI } = Math;
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
/** 그림 한 장 → 옷 하나 또는 둘(앞·뒤 나란히) [{x0,y0,x1,y1,mask,...}] */
export function readSketch(img) {
  const k = min(1, 720 / max(img.width, img.height)), W = max(2, round(img.width * k)), H = max(2, round(img.height * k)), c = canvas(W + 4, H + 4), g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; g.fillRect(0, 0, W + 4, H + 4); g.drawImage(img, 2, 2, W, H);
  const w = W + 4, h = H + 4, d = g.getImageData(0, 0, w, h).data, cr = [], N = w * h; for (const [x, y] of [[4, 4], [w - 5, 4], [4, h - 5], [w - 5, h - 5]]) cr.push([d[(y * w + x) * 4], d[(y * w + x) * 4 + 1], d[(y * w + x) * 4 + 2]]); const bg = [0, 1, 2].map(i => cr.map(q => q[i]).sort((a, b) => a - b)[2]), far = i => max(abs(d[i * 4] - bg[0]), abs(d[i * 4 + 1] - bg[1]), abs(d[i * 4 + 2] - bg[2]));
  const ink = new Uint8Array(N); for (let i = 0; i < N; i++) { const x = i % w, y = floor(i / w); ink[i] = x > 2 && y > 2 && x < w - 3 && y < h - 3 && far(i) > 34 ? 1 : 0; }
  // 바깥에서 흘려 넣어 막힌 안쪽을 옷으로 봄. 선이 끊겨 새면 선을 조금씩 굵게 해 다시
  for (const grow of [0, 1, 2, 4, 6]) {
    let L = ink; for (let r = 0; r < grow; r++) { const n = L.slice(); for (let i = w; i < N - w; i++) if (!L[i] && (L[i - 1] || L[i + 1] || L[i - w] || L[i + w])) n[i] = 1; L = n; }
    const out = new Uint8Array(N), q = [0]; out[0] = 1; while (q.length) { const i = q.pop(), x = i % w; for (const j of [x && i - 1, x < w - 1 && i + 1, i >= w && i - w, i < N - w && i + w]) if (j !== false && j >= 0 && !out[j] && !L[j]) { out[j] = 1; q.push(j); } }
    const lab = new Int32Array(N).fill(-1), P = []; for (let s = 0; s < N; s++) if (!out[s] && lab[s] < 0) { const id = P.length, b = { n: 0, hole: 0, x0: w, y0: h, x1: 0, y1: 0, id }; lab[s] = id; q.push(s); while (q.length) { const i = q.pop(), x = i % w, y = floor(i / w); b.n++; if (!ink[i]) b.hole++; if (x < b.x0) b.x0 = x; if (x > b.x1) b.x1 = x; if (y < b.y0) b.y0 = y; if (y > b.y1) b.y1 = y; for (const j of [i - 1, i + 1, i - w, i + w]) if (j >= 0 && j < N && !out[j] && lab[j] < 0) { lab[j] = id; q.push(j); } } P.push(b); }
    P.sort((a, b) => b.n - a.n); const A = P[0]; if (!A || A.n < N * .06 || A.n < (A.x1 - A.x0) * (A.y1 - A.y0) * .3) continue;
    const two = P[1] && P[1].n > A.n * .6 && (P[1].x0 > A.x1 - 4 || A.x0 > P[1].x1 - 4) ? [A, P[1]].sort((a, b) => a.x0 - b.x0) : [A];
    return two.map(b => measure({ ...b, lab, w, h, d, ink, bg, img, k, grow }));
  }
  return [];
}
function measure(b) {
  const { lab, w, id, y0, y1 } = b, inn = (x, y) => lab[y * w + x] === id, row = y => { let a = -1, z = -1; for (let x = b.x0; x <= b.x1; x++) if (inn(x, y)) { if (a < 0) a = x; z = x; } return [a, z]; }, yb = round(y1 - (y1 - y0) * .10); let cx = (b.x0 + b.x1) / 2;
  const mid = y => { let a = round(cx), z = a; if (!inn(a, y)) return null; while (a > b.x0 && inn(a - 1, y)) a--; while (z < b.x1 && inn(z + 1, y)) z++; return [a, z]; }, base = mid(yb); if (base) cx = (base[0] + base[1]) / 2; const body = base ? base[1] - base[0] : (b.x1 - b.x0) * .6;
  // 소매 끝: 가운데에서 가장 먼 점들 가운데 위쪽 모서리
  const reach = b.x1 - cx; let ey = y1, ex = b.x1; for (let y = y0; y <= y1; y++) { const [, z] = row(y); if (z > cx + reach * .975) { ey = y; ex = z; break; } }
  let ly = ey, lx = ex; for (let y = ey; y <= y1; y++) { const [, z] = row(y); if (z > cx + body / 2 + (reach - body / 2) * .25) { ly = y; lx = z; } } // 소매 아래쪽 모서리
  const top = []; for (let y = y0; y < y0 + max(2, (y1 - y0) * .012); y++) { const [a, z] = row(y); if (a >= 0) top.push(z - cx, cx - a); } top.sort((a, c) => a - c);
  // 가운데 줄에서 만나는 선: 뒷목, 앞목, 시보리 아래
  const hits = []; for (let y = y0; y < y0 + (y1 - y0) * .34; y++) { let k = 0; for (let x = round(cx) - 2; x <= round(cx) + 2; x++) k += b.ink[y * w + x]; if (k >= 3) { if (hits.length && y - hits.at(-1)[1] <= 2) hits.at(-1)[1] = y; else hits.push([y, y]); } }
  // 채운 색
  const cnt = new Map(); for (let y = y0; y <= y1; y += 2) for (let x = b.x0; x <= b.x1; x += 2) if (inn(x, y)) { const i = (y * w + x) * 4, q = (b.d[i] >> 4) << 8 | (b.d[i + 1] >> 4) << 4 | b.d[i + 2] >> 4, e = cnt.get(q) || [0, 0, 0, 0]; e[0]++; e[1] += b.d[i]; e[2] += b.d[i + 1]; e[3] += b.d[i + 2]; cnt.set(q, e); } const m = [...cnt.values()].sort((a, c) => c[0] - a[0])[0], fill = m ? '#' + [1, 2, 3].map(i => round(m[i] / m[0]).toString(16).padStart(2, '0')).join('') : '#ffffff';
  return { ...b, cx, body, ex, ey, lx, ly, neckTop: top[floor(top.length * .5)] || body * .17, hits: hits.map(q => (q[0] + q[1]) / 2), fill, len: y1 - y0 };
}
/** 잰 값 → 옷 치수. meta: 핏에 맞는 천의 치수를 가져옴 */
export async function fitSketch(s, fam, meta) {
  const r = s.len / s.body, sweat = fam === 'sweat', long0 = hypot(s.ex - s.cx - s.body * .43, s.ey - s.y0 - s.body * .1) / s.body > .72, G = { fam, fit: sweat ? (r < 1.12 ? 'over' : 'reg') : r > 1.44 ? 'slim' : r < 1.24 ? 'over' : 'reg', sleeve: sweat || long0 ? 60 : 20 }, M = await meta(G), cm = M.chest * 2 / s.body, cy = min(sweat ? 74 : 76, max(sweat ? 54 : 44, s.len * cm)) / s.len, clampTo = (v, a, z) => min(z, max(a, v));
  const sx = M.tip[0] / cm + s.cx, sy = s.y0 + (M.top - M.tip[1]) / cy, ang = atan2((s.ey - sy) * cy, (s.ex - sx) * cm); G.len = round(s.len * cy); G.sleeve = round(clampTo(hypot((s.ex - sx) * cm, (s.ey - sy) * cy), 8, sweat ? 66 : 62) * 2) / 2; G.neckW = clampTo(round(s.neckTop * cm * 10) / 10, 8, 14);
  const h = s.hits.map(y => (y - s.y0) * cy).filter(y => y > 4.5 && y < 26); if (h.length) { G.neckD = clampTo(round(h[0] * 10) / 10, 8.6, 24); if (h[1] && h[1] - h[0] > 1 && h[1] - h[0] < 5) G.rib = round((h[1] - h[0]) * 10) / 10; } return { G, cm, cy, sx, sy, ang, M };
}
/** 도식화 안쪽 그림을 펼친 좌표 그림으로 폄. 바탕색은 옷 색이, 기본 봉제선은 실제 박음질이 대신하므로 비움 */
export function flatten(s, f, P) {
  const { M, cm, cy } = f, X = M.chest + max(0, M.sleeve * cos(M.ang)) + 4, y0 = M.top + 1, y1 = f.G.len ? M.top - f.G.len - 1 : M.bottom, Q = min(26, 1900 / (X * 2)), W = round(X * 2 * Q), H = round((y0 - y1) * Q), src = canvas(s.img.width, s.img.height), sg = src.getContext('2d', { willReadFrequently: true }); sg.fillStyle = `rgb(${s.bg})`; sg.fillRect(0, 0, src.width, src.height); sg.drawImage(s.img, 0, 0); const D = sg.getImageData(0, 0, src.width, src.height).data, sw = src.width, shh = src.height, c = canvas(W, H), g = c.getContext('2d'), I = g.createImageData(W, H), o = I.data, ca = cos(M.ang), sa = sin(M.ang), qa = cos(-f.ang), qs = sin(-f.ang), fr = [1, 3, 5].map(i => parseInt(s.fill.slice(i, i + 2), 16));
  const armX = y => { const A = M.armhole; if (y >= A[0][1]) return A[0][0]; for (let i = 1; i < A.length; i++) if (A[i][1] <= y) return A[i][0]; return M.chest + 99; };
  const edge = (x, y) => { const X_ = round(x), Y_ = round(y), t = (a, b) => { const i = b * s.w + a; return a >= 0 && b >= 0 && a < s.w && b < s.h && s.lab[i] === s.id; }; if (!t(X_, Y_)) return 0; const r = max(3, round(.75 / cm)), q = round(r * .7); return t(X_ + r, Y_) && t(X_ - r, Y_) && t(X_, Y_ + r) && t(X_, Y_ - r) && t(X_ + q, Y_ + q) && t(X_ - q, Y_ + q) && t(X_ + q, Y_ - q) && t(X_ - q, Y_ - q) ? 1 : 0; }; // 바깥 윤곽선은 옷의 실제 모서리가 대신하므로 뺌
  let ink = 0; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const px = (i + .5) / Q - X, py = y0 - (j + .5) / Q, sg_ = px < 0 ? -1 : 1, ax = abs(px); let ux = ax, uy = M.top - py; if (ax > armX(py)) { const wx = ax - M.tip[0], wy = py - M.tip[1], al = wx * ca + wy * sa, pr = wx * sa - wy * ca; ux = M.tip[0] + al * qa + pr * qs; uy = M.top - (M.tip[1] + al * qs - pr * qa); }
    const x = s.cx + sg_ * ux / cm, y = s.y0 + uy / cy; if (!edge(x, y)) continue; const nv = P.seamNeck(px, py, f.side ? 1 : -1); if (nv < P.ribW + 1.1 || P.hemF(px, py) < P.hemW + 1 || !P.bare && (P.cuffF(px, py) < P.cufW + 1 || py > P.pit - 1 && abs(P.armF(px, py)) < 1.1)) continue; const X_ = (x - 2) / s.k, Y_ = (y - 2) / s.k, x0 = floor(X_), y_0 = floor(Y_); if (x0 < 0 || y_0 < 0 || x0 >= sw - 1 || y_0 >= shh - 1) continue; const tx = X_ - x0, ty = Y_ - y_0, p = (j * W + i) * 4, v = [0, 1, 2].map(k => { const a = (y_0 * sw + x0) * 4 + k; return (D[a] * (1 - tx) + D[a + 4] * tx) * (1 - ty) + (D[a + sw * 4] * (1 - tx) + D[a + sw * 4 + 4] * tx) * ty; }), df = max(abs(v[0] - fr[0]), abs(v[1] - fr[1]), abs(v[2] - fr[2]));
    o[p] = v[0]; o[p + 1] = v[1]; o[p + 2] = v[2]; o[p + 3] = 255 * min(1, max(0, (df - 14) / 60)); if (o[p + 3] > 90) ink++; }
  // 소매 이음선·옆선·밑단을 그린 선은 실제 봉제선이 대신하므로, 그 근처에 길게 선 가는 획을 통째로 지움
  const seen = new Uint8Array(W * H), st = []; for (let s0 = 0; s0 < W * H; s0++) if (!seen[s0] && o[s0 * 4 + 3] > 60) { const L = []; seen[s0] = 1; st.push(s0); let x0 = W, x1 = 0, z0 = H, z1 = 0, near = 0; while (st.length) { const i = st.pop(), x = i % W, y = floor(i / W); L.push(i); x0 = min(x0, x); x1 = max(x1, x); z0 = min(z0, y); z1 = max(z1, y); const px = (x + .5) / Q - X, py = M.top + 1 - (y + .5) / Q; if (P.hemF(px, py) < 5 || !P.bare && P.cuffF(px, py) < 5 || (py > P.pit - 8 ? abs(P.armF(px, max(py, P.pit + .01))) < 6 : abs(abs(px) - P.M.chest) < 3)) near++; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const u = x + a, v = y + b, j = v * W + u; if (u >= 0 && v >= 0 && u < W && v < H && !seen[j] && o[j * 4 + 3] > 60) { seen[j] = 1; st.push(j); } } } const bw = (x1 - x0 + 1) / Q, bh = (z1 - z0 + 1) / Q, thin = L.length / (Q * Q) / hypot(bw, bh); if (L.length < Q * Q * .05 || near > L.length * .7 && thin < .9 && (bh > 3 || bw > 12)) for (const i of L) { if (o[i * 4 + 3] > 90) ink--; o[i * 4 + 3] = 0; } }
  g.putImageData(I, 0, 0);
  return { img: c, ink, x: 0, y: M.top - (y0 + y1) / 2, w: X * 2, h: y0 - y1 };
}
