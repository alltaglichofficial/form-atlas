// 시험용 입구 (배포에 들어가지 않음)
import * as THREE from 'three';
import { engine } from './gengine.js';
import { LOOKS, lod, lookOf } from './gstyle.js';
import { WORLDS, buildWorld, blocks, stand, worldLook } from './gworld.js';
import { voxel, edges } from './gconvert.js';
let R, E; const cache = new Map();
export function setup(w, h) { const c = document.createElement('canvas'); document.body.style.margin = 0; document.body.append(c); R = new THREE.WebGLRenderer({ canvas: c, antialias: false, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.setSize(w, h, false); E = engine(R); }
export function draw(world, look, w, h, N = 16, over = {}) {
  const L = { ...worldLook(WORLDS[world].mood ? lookOf({ draw: look, mood: WORLDS[world].mood }) : LOOKS[look], world, look), ...over }; const W = { ...WORLDS[world], cam: { ...WORLDS[world].cam, ...L.cam, ...over.cam } }, t0 = performance.now(); R.setSize(w, h, false); E.clear(); const k = world + '|' + L.lod + (L.clip || '') + (look === 'hose'); let q = cache.get(k); if (!q) { q = buildWorld(world, lod[L.lod], { dio: L.clip, hose: look === 'hose' }); cache.clear(); cache.set(k, q); } if (L.vox) q = blocks(q, L.vox, { fine: Object.fromEntries([...(q.names.flower || []).map(i => [i, .4]), ...(q.heroId ? [...Array(q.heroId[1] - q.heroId[0] + 1)].map((_, i) => [q.heroId[0] + i, .5]) : [])]) }); if (L.edge) edges(q, L.edge); const t1 = performance.now(); const m = E.meshOf(q, 1); E.root.add(m); E.scene.updateMatrixWorld(true);
  const c = W.cam, a = c.az * Math.PI / 180, e = c.el * Math.PI / 180, cam = new THREE.PerspectiveCamera(c.fov, w / h, .05, 2000), look_ = new THREE.Vector3(...c.look); cam.position.set(Math.sin(a) * Math.cos(e) * c.dist, Math.sin(e) * c.dist, Math.cos(a) * Math.cos(e) * c.dist).add(look_); cam.lookAt(look_); cam.updateMatrixWorld();
  if (q.held) { const H = E.meshOf(q.held, 9, { scale: 1 }); H.matrixAutoUpdate = false; H.matrix.copy(cam.matrixWorld); H.matrixWorldNeedsUpdate = true; E.root.add(H); E.scene.updateMatrixWorld(true); }
  const S = { c: new THREE.Vector3(...c.look), r: W.r, k: 1, y0: 0, focus: c.focus || c.dist, lens: 1, path: q.path, hero: q.heroId, clip: L.clip && [...W.clip.slice(0, 2), 0, W.clip[2]] }; let rw = w, rh = h; if (L.rows) { rh = L.rows; rw = Math.round(L.rows * w / h); L._outH = h; } E.begin(L, rw, rh); N = L.samples || N; for (let i = 0; i < N; i++) E.sample(cam, S, { total: N, lights: q.lights }); E.show(null, { focus: S.focus }); const px = new Uint8Array(4), gl = R.getContext(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
  return `${world}/${look} 만들기 ${Math.round(t1 - t0)}ms 그리기 ${Math.round(performance.now() - t1)}ms 삼각형 ${Math.round(q.n / 3)}`;
}
