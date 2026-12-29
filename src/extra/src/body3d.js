// 마네킹(baked/body)과 옷 입히기. 몸은 MakeHuman 기본 인체(CC0 1.0)를 치수에 맞춰 다듬은 것. 단위 cm, 발바닥 y=0
import * as THREE from 'three';
import { clothOf, unzip } from './blend3d.js';
import { fitCore } from './fit-core.js';
const { floor, min, max, cos, sin, abs } = Math;
export const SEXES = [['m', '남성'], ['f', '여성']], SIZES = [['S', 'S'], ['M', 'M'], ['L', 'L'], ['XL', 'XL']], BUILDS = { m: [['reg', '보통'], ['slim', '마른'], ['fit', '근육형'], ['full', '큰 체형']], f: [['reg', '보통'], ['slim', '마른'], ['full', '큰 체형']] };
let Q = null, busy = null; const geos = new Map(), fits = new Map(), jobs = new Map();
export const baseBody = id => id === 'dress' ? 'f_M_reg' : 'm_L_reg', bodyInfo = id => Q?.bodies.get(id), bodyList = () => Q ? [...Q.bodies.values()] : [];
export function loadBodies() {
  return busy ||= unzip(window.__body.bodies).then(({ u, H, head }) => {
    const { n, quads } = head; let o = 4 + H; const cut = k => { const s = u.slice(o, o + k); o += k; return s; }, b = cut(quads * 16), m = quads * 4, F = new Uint32Array(m); let v = 0; for (let i = 0; i < m; i++) { v += b[i] | b[m + i] << 8 | b[2 * m + i] << 16 | b[3 * m + i] << 24; F[i] = v; }
    const armW = cut(n), rd = add => { const A = new Int16Array(cut(n * 6).buffer), R = new Float32Array(n * 3); for (let c = 0; c < 3; c++) { let s = 0; for (let i = 0; i < n; i++) { s = (s + A[c * n + i]) << 16 >> 16; R[i * 3 + c] = s / 100 + (add ? add[i * 3 + c] : 0); } } return R; }, base = { m: rd(), f: rd() }, bodies = new Map();
    for (const x of head.bodies) bodies.set(x.id, { ...x, V: rd(base[x.id[0]]) }); const hn = head.hair.n, ha = new Int16Array(cut(hn * 6).buffer), hc = cut(hn), hp = new Float32Array(hn * 3), hi = []; for (let c = 0; c < 3; c++) { let s = 0; for (let i = 0; i < hn; i++) { s = (s + ha[c * hn + i]) << 16 >> 16; hp[i * 3 + c] = s / 100; } } let h0 = 0; for (const [a, b] of head.hair.grid) { const f = h0 > 0; for (let i = 0; i < a; i++) for (let j = 0; j < b - 1; j++) { const p = h0 + i * b + j, q = h0 + (i + 1) % a * b + j; f ? hi.push(p, q, q + 1, p, q + 1, p + 1) : hi.push(p, q + 1, q, p, p + 1, q + 1); } h0 += a * b; } Q = { hair: { p: hp, c: hc, i: hi }, n, F, eye: head.eye, armW, bodies }; }).catch(e => { busy = null; throw e; });
}
/** 그 몸에 입혔을 때 밑단이 바닥에 닿지 않는 긴바지 기장(cm) */
export const legLen = (G, id = G.body || 'm_L_reg') => { const b = bodyInfo(id), f = id[0] === 'f'; return !b ? 0 : id === 'm_L_reg' && G.cut !== 'jogger' ? { wide: 90.5 }[G.cut] || 97 : Math.round((b.crotch + ({ wide: 6.2, jogger: 10 }[G.cut] || (f ? 11 : 10.5))) * 2) / 2; };
/** 옷 좌표의 0이 바닥에서 얼마나 높은지 */
export const lift = (body, M) => { const b = bodyInfo(body); return M.rise ? b.crotch - 2 - (M.top - M.rise) : b.joint[2] - 59.8; };
// 면을 한 번 잘게 나눠 매끈하게(Catmull-Clark)
function fine(V, F) {
  const n = V.length / 3, f = F.length / 4, E = new Map(), fp = new Float32Array(f * 3), idx = [], val = new Uint8Array(n), fs = new Float32Array(n * 3), es = new Float32Array(n * 3), en = [];
  for (let i = 0; i < f; i++) for (let c = 0; c < 3; c++) { let s = 0; for (let k = 0; k < 4; k++) s += V[F[i * 4 + k] * 3 + c]; fp[i * 3 + c] = s / 4; }
  const ed = (a, b, i) => { const k = min(a, b) * 67108864 + max(a, b); let e = E.get(k); if (!e) E.set(k, e = { i: E.size, a, b, f: [] }); e.f.push(i); return e; };
  for (let i = 0; i < f; i++) { const q = [0, 1, 2, 3].map(k => F[i * 4 + k]), e = q.map((a, k) => ed(a, q[(k + 1) % 4], i)); q.forEach((a, k) => idx.push(a, n + f + e[k].i, n + i, n + f + e[(k + 3) % 4].i)); for (const a of q) { val[a]++; for (let c = 0; c < 3; c++) fs[a * 3 + c] += fp[i * 3 + c]; } }
  const P = new Float32Array((n + f + E.size) * 3), open = new Uint8Array(n), bs = new Float32Array(n * 3); P.set(fp, n * 3); for (const { i, a, b, f: g } of E.values()) for (let c = 0; c < 3; c++) { const m = (V[a * 3 + c] + V[b * 3 + c]) / 2; es[a * 3 + c] += m; es[b * 3 + c] += m; P[(n + f + i) * 3 + c] = g.length < 2 ? m : (m * 2 + fp[g[0] * 3 + c] + fp[g[1] * 3 + c]) / 4; if (g.length < 2) { if (!c) { open[a]++; open[b]++; } bs[a * 3 + c] += m; bs[b * 3 + c] += m; } }
  for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) { const k = val[i], j = i * 3 + c; P[j] = open[i] ? (bs[j] / 2 + V[j]) / 2 : (fs[j] / k + 2 * es[j] / k + (k - 3) * V[j]) / k; }
  const T = new Uint32Array(idx.length / 4 * 6); for (let i = 0, k = 0; i < idx.length; i += 4) { T[k++] = idx[i]; T[k++] = idx[i + 1]; T[k++] = idx[i + 2]; T[k++] = idx[i]; T[k++] = idx[i + 2]; T[k++] = idx[i + 3]; } return [P, T];
}
/** 여성 마네킹의 올림머리. 두상 크기에 맞춰 옮김 */
function hairOf(b) {
  const { p, c, i } = Q.hair, M = b.hair, n = c.length, g = new THREE.BufferGeometry(), P = new Float32Array(n * 3), uv = new Float32Array(n * 2), C = new Float32Array(n * 3); for (let k = 0; k < n; k++) { for (let r = 0; r < 3; r++) { P[k * 3 + r] = M[r * 4] * p[k * 3] + M[r * 4 + 1] * p[k * 3 + 1] + M[r * 4 + 2] * p[k * 3 + 2] + M[r * 4 + 3]; C[k * 3 + r] = c[k] / 255; } uv[k * 2] = (P[k * 3] + P[k * 3 + 2]) / 12; uv[k * 2 + 1] = P[k * 3 + 1] / 12; }
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setIndex(i); g.computeVertexNormals(); return g;
}
/** 마네킹 모양. up만큼 내려 옷 좌표에 맞춤. under: 옷에 덮인 자리의 점들 — 거기 살은 살짝 들여 얇은 천에 비치지 않게 함 */
export function mannequin(id, up = 0, stand = 1, under = null) {
  if (!geos.has(id)) { const b = bodyInfo(id), [P, T] = fine(b.V, Q.F), g = new THREE.BufferGeometry(), n = P.length / 3, uv = new Float32Array(n * 2); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setIndex(new THREE.BufferAttribute(T, 1)); g.computeVertexNormals(); for (let i = 0; i < n; i++) { uv[i * 2] = (P[i * 3] + P[i * 3 + 2]) / 12; uv[i * 2 + 1] = P[i * 3 + 1] / 12; } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3)); geos.set(id, g); while (geos.size > 6) geos.delete(geos.keys().next().value); }
  const me = geos.get(id).clone().translate(0, -up, 0), out = [['mann', me]]; if (under?.length) tuck(me, under); if (bodyInfo(id).hair) out.push(['mann', hairOf(bodyInfo(id)).translate(0, -up, 0)]); if (stand) { const p = new THREE.LatheGeometry([[0, 0], [25.4, 0], [26, .3], [26, .8], [25.4, 1.1], [0, 1.1]].map(q => new THREE.Vector2(...q)), 96); p.translate(0, -1.1 - up, 1); const g = p.toNonIndexed(); g.computeVertexNormals(); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(1), 3)); out.push(['stand', g]); } return out;
}
// ── 입히기 ── 같은 몸·같은 치수는 한 번만 계산
const FAB = { denim: [4e-8, 7e-8, .5, 1.7, 4.4, 1.8e-7], twill: [8e-8, 7e-7, .45, 1.4, 2.6, 1.2e-6], jersey: [2e-7, 3e-6, .45, 1.2, 1.8, 4e-6], fleece: [1e-7, 4e-7, .5, 1.6, 3.6, 5e-7], thin: [2e-7, 8e-6, .4, 1.2, 1.4, 1.2e-5] };
/** plan() 결과 → 열쇠. 기준 몸에 기준 치수면 '' (미리 계산해 둔 것을 그대로 씀) */
export const fitKey = P => { const { G, base, warpK } = P, body = G.body || baseBody(base); return body === baseBody(base) && !(P.B.meta.rise && P.B.meta.ribs) && warpK.every((k, i) => i === 0 || P.kh && i === 1 ? k > .985 && k < 1.06 : abs(k) < 6.1) ? '' : [base, body, ...warpK.map(k => k.toFixed(3)), G.len, G.sleeve || 0, G.round || 0, G.hood && G.fam === 'sweat' ? 1 : 0].join('|'); };
export const fitOf = P => fits.get(fitKey(P)), fitReady = P => { const k = fitKey(P); return (!P.G.mann && !k) || !!Q && (!k || fits.has(k)); };
let worker = null, seq = 0; const calls = new Map();
function run(msg) {
  if (worker === null) try { worker = new Worker(URL.createObjectURL(new Blob([`const f=${fitCore};onmessage=e=>{try{postMessage({id:e.data.id,r:f(e.data.m)})}catch(x){postMessage({id:e.data.id,e:String(x)})}}`], { type: 'text/javascript' }))); worker.onmessage = e => { const c = calls.get(e.data.id); calls.delete(e.data.id); e.data.e ? c[1](new Error(e.data.e)) : c[0](e.data.r); }; worker.onerror = () => { worker = false; for (const c of calls.values()) c[1](new Error('worker')); calls.clear(); }; } catch { worker = false; }
  if (!worker) return new Promise(r => setTimeout(() => r(fitCore(msg)), 30)); return new Promise((y, n) => { const id = ++seq; calls.set(id, [y, n]); worker.postMessage({ id, m: msg }); });
}
/** 필요한 만큼 계산을 시작하고 끝나면 풀리는 약속 */
export async function startFit(P) {
  await loadBodies(); const key = fitKey(P); if (!key || fits.has(key)) return; if (jobs.has(key)) return jobs.get(key);
  const { G, B, warp, base } = P, M = B.meta, n = B.n, p0 = Float32Array.from(B.p), q = Float32Array.from(B.q); for (let i = 0; i < n; i++) { const p = [p0[i * 3], p0[i * 3 + 1], p0[i * 3 + 2]], r = warp(q[i * 2], q[i * 2 + 1], p); q[i * 2] = r[0]; q[i * 2 + 1] = r[1]; p0.set(p, i * 3); }
  // 시보리 바지가 다리보다 길면 1cm만 남기고 다리 쪽을 줄여 계산(더 남으면 시보리 위로 뒤집힘)
  let cut = 0; if (M.rise && M.ribs) { const L = []; for (let i = 0; i < n; i++) if (B.q[i * 2 + 1] - M.bottom < M.ribs) L.push(p0[i * 3 + 1] - q[i * 2 + 1]); L.sort((a, b) => a - b); const yb = M.top - G.len, zc = M.top - M.rise; cut = max(0, 6 - lift(G.body || baseBody(base), M) - yb - L[L.length >> 1]); for (let i = 0; i < n; i++) { const k = cut * min(1, max(0, (zc - q[i * 2 + 1]) / (zc - yb - M.ribs))); q[i * 2 + 1] += k; p0[i * 3 + 1] += k; } }
  const pants = !!M.rise, v = new Int8Array(n), s = new Uint8Array(n); for (let i = 0; i < B.t.length; i++) s[B.t[i]] |= i < B.front ? 1 : 2; for (let i = 0; i < n; i++) v[i] = s[i] === 3 ? 0 : s[i] === 1 ? -1 : 1;
  // 잘라 낼 밑단과 소매 끝은 미리 떼고 계산해야 길이대로 떨어짐
  const ix = new Int32Array(n).fill(-1), at_ = [], t = []; for (let i = 0; i < n; i++) { const x = q[i * 2], y = q[i * 2 + 1]; if (P.hemF(x, y) > -1.5 && (pants || P.bare || P.cuffF(x, y) > -1.5)) { ix[i] = at_.length; at_.push(i); } } for (let i = 0; i < B.t.length; i += 3) { const a = ix[B.t[i]], b = ix[B.t[i + 1]], c = ix[B.t[i + 2]]; if (a >= 0 && b >= 0 && c >= 0) t.push(a, b, c); }
  const pick = (A, k) => { const R = new A.constructor(at_.length * k); at_.forEach((i, j) => { for (let c = 0; c < k; c++) R[j * k + c] = A[i * k + c]; }); return R; }, body = G.body || baseBody(base), b0 = baseBody(base), at = (id, y) => { const V = Float32Array.from(bodyInfo(id).V); for (let i = 1; i < V.length; i += 3) V[i] -= y; return V; }, pins = [], fix = [], ride = [], rb = M.ribs, pit = pants ? 0 : M.arm[1];
  at_.forEach((i, j) => {
    const x = abs(B.q[i * 2]), y = B.q[i * 2 + 1], up = min(1, max(0, (y - pit) / 14 + .5)); ride.push(pants ? 0 : base === 'dress' || x <= M.chest + 1 ? up : 1);
    if (pants) { if (M.top - y < 3.6 || rb && y - M.bottom < rb + .3 && !fix.push([j, i])) pins.push(j, 0, 1, 0); } else if (rb) { const us = M.sleeve - (x - M.tip[0]) * cos(M.ang) - (y - M.tip[1]) * sin(M.ang), off = (x - M.tip[0]) * sin(M.ang) - (y - M.tip[1]) * cos(M.ang); if (x > M.tip[0] + 1 && us < rb + .3 && off < M.open + 3 && us > -3) pins.push(j, Math.sign(B.q[i * 2]) * cos(M.pose), sin(M.pose), 0); else if (y - M.bottom < rb + .3) pins.push(j, 0, 1, 0); }
  });
  // 발목 시보리는 고른 몸의 발목 둘레에 감아 고정. 기장이 남아도 발등까지 내려가지 않음
  const ring = [], Vt = at(body, lift(body, M)); if (fix.length) { const mid = a => a.sort((x, y) => x - y)[a.length >> 1], up = mid(fix.map(([, i]) => p0[i * 3 + 1] - q[i * 2 + 1])), low = min(...fix.map(([, i]) => q[i * 2 + 1])) + up, y0 = up + max(0, 7 - lift(body, M) - low); for (const s of [1, -1]) {
    const leg = [], own = fix.filter(([, i]) => p0[i * 3] * s > 0), y1 = low - up + y0, ax = own.map(([, i]) => abs(q[i * 2])), x0 = min(...ax), x1 = max(...ax); for (let k = 0; k < Vt.length; k += 3) if (Vt[k] * s > 0 && Vt[k + 1] > y1 - 2 && Vt[k + 1] < y1 + rb + 3) leg.push(k); if (!leg.length) continue; const cx = leg.reduce((a, k) => a + Vt[k], 0) / leg.length, cz = leg.reduce((a, k) => a + Vt[k + 2], 0) / leg.length;
    const R = (t, y) => { let w = 0, r = 0; for (const k of leg) { const x = Vt[k] - cx, z = Vt[k + 2] - cz, d = Math.atan2(Math.sin(Math.atan2(z, x) - t), Math.cos(Math.atan2(z, x) - t)), e = Math.exp(-((d / .3) ** 2) - ((Vt[k + 1] - y) / 1.6) ** 2); w += e; r += e * Math.hypot(x, z); } return r / (w || 1); };
    for (const [j, i] of own) { const a = (abs(q[i * 2]) - x0) / (x1 - x0) * Math.PI, t = (s > 0 ? Math.PI - a : a) * (v[i] > 0 ? -1 : 1), y = q[i * 2 + 1] + y0, r = R(t, y) + 1; ring.push(j, cx + r * Math.cos(t), y, cz + r * Math.sin(t)); } } }
  // 후드는 몸판을 따라 옮김. 품을 바꾼 옷이면 후드도 같은 만큼 옮긴 뒤 넘김
  const H = G.hood && G.fam === 'sweat' ? clothOf('hood_' + base) : null, hood = H && Float32Array.from(H.p, (x, i) => i % 3 === 1 ? x : x * P.kw);
  const j = run({ n: at_.length, p0: pick(p0, 3), q: pick(q, 2), v: pick(v, 1), t: Uint32Array.from(t), Vb: at(b0, lift(b0, M)), Vt, ring, F: Q.F.slice(0, Q.F.length - Q.eye * 4), armW: Q.armW, arms: !pants, pants, hang: pants ? rb ? M.top - G.len + cut + rb + 14 : -999 : null, ride, floorY: .35 - lift(body, M), fab: FAB[B.fabric] || FAB.jersey, pins, hood }).then(r => { const p = Float32Array.from(p0); at_.forEach((i, j) => { for (let c = 0; c < 3; c++) p[i * 3 + c] = r.p[j * 3 + c]; }); fits.set(key, { p, hood: r.hood, cuffs: fix.map(f => f[1]) }); while (fits.size > 10) fits.delete(fits.keys().next().value); jobs.delete(key); }, e => { jobs.delete(key); throw e; }); jobs.set(key, j); return j;
}
function tuck(g, U) { // 덮은 천 점이 3cm 안에 있으면 안쪽으로
  const C = 3, key = (x, y, z) => (x + 512) * 1048576 + (y + 512) * 1024 + z + 512, P = g.attributes.position.array, N = g.attributes.normal.array, H = new Map(); for (let i = 0; i < U.length; i += 3) { const k = key(floor(U[i] / C), floor(U[i + 1] / C), floor(U[i + 2] / C)), L = H.get(k); L ? L.push(i) : H.set(k, [i]); }
  for (let i = 0; i < P.length; i += 3) { const a = floor(P[i] / C), b = floor(P[i + 1] / C), c = floor(P[i + 2] / C); let d = C * C; for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) { const L = H.get(key(a + x, b + y, c + z)); if (L) for (const j of L) { const e = (U[j] - P[i]) ** 2 + (U[j + 1] - P[i + 1]) ** 2 + (U[j + 2] - P[i + 2]) ** 2; if (e < d) d = e; } } const w = 1.1 * min(1, (C - Math.sqrt(d)) / 1.2); if (w > 0) for (let k = 0; k < 3; k++) P[i + k] -= N[i + k] * w; }
}
/** 켜 두었으면 옷 안의 마네킹 */
export const stand = ({ G, B, base }, under) => { if (!G.mann) return []; const id = G.body || baseBody(base); return mannequin(id, lift(id, B.meta), G.mann > 1 ? 0 : 1, under); };
/** 천 끝에서 1.8cm 넘게 들어온 점들 */
export const under = (c, f) => { const R = []; for (let i = 0; i < c.n; i++) if (f(c.q[i * 2], c.q[i * 2 + 1], c.v[i]) > 1.8) R.push(c.p[i * 3], c.p[i * 3 + 1], c.p[i * 3 + 2]); return R; };
