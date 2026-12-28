// Blender에서 만든 모델(window.__blend)과 렌더 그림(window.__cards.blender) 불러오기. 만드는 법은 src/blender
import * as THREE from 'three';
const got = new Map(), busy = new Map();
export const VIEWS3 = [['web', '기본 3D'], ['model', '블렌더 모델'], ['render', '블렌더 렌더링']];
export const hasBlend = id => !!window.__blend?.[id], renderOf = id => window.__cards?.blender?.[id];
export const blendReady = id => got.has(id), blendParts = id => got.get(id) || [];
export function loadBlend(id) { if (!busy.has(id)) busy.set(id, read(id).then(p => { got.set(id, p); }, e => { busy.delete(id); throw e; })); return busy.get(id); }
export async function unzip(src) { const raw = src.startsWith('data:') ? Uint8Array.from(atob(src.slice(src.indexOf(',') + 1)), c => c.charCodeAt(0)) : new Uint8Array(await fetch(src).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); })), u = raw[0] === 0x1f ? new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()) : raw, H = new DataView(u.buffer).getUint32(0, true); return { u, H, head: JSON.parse(new TextDecoder().decode(u.subarray(4, 4 + H))) }; }
// 옷: 몸에 입혀 떨어뜨린 천 한 장. p 입은 자리(cm), q 펼친 자리(cm), a 그늘, t 면(앞판이 먼저)
const cloths = new Map(), clothBusy = new Map();
export const clothOf = id => cloths.get(id), hasCloth = id => !!window.__cloth?.[id];
export const loadCloths = ids => Promise.all(ids.map(loadCloth));
export function loadCloth(id) { if (!clothBusy.has(id)) clothBusy.set(id, unzip(window.__cloth[id]).then(({ u, H, head }) => { const { n, m } = head; let o = 4 + H; const cut = k => { const q = u.slice(o, o + k); o += k; return q; }, sum = (A, k, f) => { const R = new Float32Array(n * k); for (let c = 0; c < k; c++) { let v = 0; for (let i = 0; i < n; i++) { v = (v + A[c * n + i]) << 16 >> 16; R[i * k + c] = v * f; } } return R; };
  const p = sum(new Int16Array(cut(n * 6).buffer), 3, 1 / 200), q = sum(new Int16Array(cut(n * 4).buffer), 2, 1 / 200), d = new Int8Array(cut(n).buffer), a = new Float32Array(n), d2 = head.both ? new Int8Array(cut(n).buffer) : null, a2 = d2 && new Float32Array(n), b = cut(m * 4), t = new Uint32Array(m); let v = 0; for (let i = 0; i < n; i++) { v = (v + d[i]) & 255; a[i] = v / 255; } if (d2) { v = 0; for (let i = 0; i < n; i++) { v = (v + d2[i]) & 255; a2[i] = v / 255; } } v = 0; for (let i = 0; i < m; i++) { v += b[i] | b[m + i] << 8 | b[2 * m + i] << 16 | b[3 * m + i] << 24; t[i] = v; }
  const M = {}; for (const [k, x] of Object.entries(head.meta)) M[k] = k === 'ang' || k === 'pose' ? x * Math.PI / 180 : Array.isArray(x) ? Array.isArray(x[0]) ? x.map(e => e.map(c => c * 100)) : x.map(c => c * 100) : x * 100; cloths.set(id, { n, p, q, a, a2, t, front: head.front, meta: M, fabric: head.fabric }); }, e => { clothBusy.delete(id); throw e; })); return clothBusy.get(id); }
async function read(id) {
  const { u, H, head } = await unzip(window.__blend[id]), { parts, unit } = head; let o = 4 + H;
  // 값은 앞 점과의 차이로 적혀 있음
  const cut = n => { const q = u.slice(o, o + n); o += n; return q; }, sum = (A, n, k, f, s) => { const R = new Float32Array(n * k); for (let c = 0; c < k; c++) { let v = 0; for (let i = 0; i < n; i++) { v = (v + A[c * n + i]) << s >> s; R[i * k + c] = v * f; } } return R; };
  return parts.map(([slot, n, m]) => { const g = new THREE.BufferGeometry(), at = (k, a, d) => g.setAttribute(k, new THREE.BufferAttribute(a, d)); at('position', sum(new Int16Array(cut(n * 6).buffer), n, 3, unit, 16), 3); at('uv', sum(new Int16Array(cut(n * 4).buffer), n, 2, 1 / 1200, 16), 2); at('normal', sum(new Int8Array(cut(n * 3).buffer), n, 3, 1 / 120, 24), 3);
    const a = new Int8Array(cut(n).buffer), C = new Float32Array(n * 3); let v = 0; for (let i = 0; i < n; i++) { v = (v + a[i]) & 255; C.fill(.28 + .72 * (v / 255) ** 1.25, i * 3, i * 3 + 3); } at('color', C, 3); const b = cut(m * 4), I = new Uint32Array(m); v = 0; for (let i = 0; i < m; i++) { v += b[i] | b[m + i] << 8 | b[2 * m + i] << 16 | b[3 * m + i] << 24; I[i] = v; } g.setIndex(new THREE.BufferAttribute(I, 1)); return [slot, g]; });
}
