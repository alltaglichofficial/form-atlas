// 후드: Blender 작업에서 떨어뜨린 후드 천(hood_*)에 접은 단·박음질·쇠고리·끈을 붙임. 펼친 좌표는 u(얼굴 쪽 0 → 뒤), v(위)
import * as THREE from 'three';
import { clothOf } from './blend3d.js';
import { bez, ss, Cloth, resample, offset, tailor } from './cutkit.js';
const { max, abs, exp, sin } = Math, G9 = (d, w) => exp(-((d / w) ** 2)), HEM = 1;
export const HOOD_W = 9.2, HOOD_D = 9;
/** out에 후드를 더함. body: 몸판에서 자리를 찾는 도구, neckY: 앞 목점 높이 */
export function hood(out, id, G, kw, body, neckY, worn) {
  const B = clothOf(id); if (!B) return; const c = new Cloth(B), { w, top: h } = B.meta, thick = .10, wide = G.hoodHem || 2.6;
  if (worn) c.p = Array.from(worn); else for (let i = 0; i < c.n; i++) { c.p[i * 3] *= kw; c.p[i * 3 + 2] *= kw; }
  for (const e of [-.14, .14, 0]) c.split(x => x - wide + e, e ? undefined : HEM);
  const seam = resample([[w, 0], ...[[[w, 0], [w + 3, 7.5], [w + 4.5, 16], [w + 3, 23.5]], [[w + 3, 23.5], [w + .5, 32.5], [w * .62, h + 1.2], [0, h]]].flatMap(q => Array.from({ length: 24 }, (_, i) => bez(...q, (i + 1) / 24)))], .5), near = (x, y) => { let d = 9; for (const p of seam) d = Math.min(d, Math.hypot(p[0] - x, p[1] - y)); return d; };
  const N = c.normals(), H = new Float32Array(c.n); for (let i = 0; i < c.n; i++) { const x = c.q[i * 2], y = c.q[i * 2 + 1], d = x - wide, s = near(x, y); H[i] = thick + .05 * (1 - ss(-.12, .12, d)) - .05 * G9(d, .17) + .03 * G9(s - .5, .3) - (c.v[i] ? 0 : .09) + .02 * sin(y * 7 + x) * G9(x, .8); if (G.quilt) { const t = y / G.quilt, q = (t - Math.round(t)) * G.quilt; H[i] += G.puff * .6 * (1 - G9(q, G.quilt * .24)) ** .8 * ss(0, 1.6, s) * ss(0, 1.6, d) * ss(0, 1.5, y); c.a[i] *= 1 - .3 * G9(q, .35) * (d > 0 ? 1 : 0); } c.a[i] *= 1 - .3 * G9(d, .14) - (c.v[i] ? .3 * G9(s, .16) : .42); }
  const UV = [0, 1].map(k => ({ id: k, f: i => [c.q[i * 2] * (k ? -1.25 : 1.25), c.q[i * 2 + 1] * 1.25] })), K = tailor(c, H, N, { thick, soft: !!G.quilt, fleece: 1, slotOf: () => 'hood', inner: () => 'hoodin', uvOf: (g, s) => UV[s] });
  for (const s of [0, 1]) { K.sew(s, K.line(y => [wide + .1, y], .4, h - .6, 90), G.neckStitch === 'none' ? 'none' : 'double', 1); K.run(s, offset(seam, .42).slice(1, -1), 0); }
  if (G.cord) for (const s of [0, 1]) {
    const m = s ? -1 : 1, e = K.find.at(s, wide * .52, 3.4); if (!e) continue; K.place(e, new THREE.TorusGeometry(.36, .095, 10, 30), .03, 'eyelet'); K.place(e, new THREE.CircleGeometry(.3, 24), .035, 'hole');
    const P = [], add = (r, d) => r && P.push(new THREE.Vector3(...r.p.map((v, k) => v + r.n[k] * d))), len = 21 + m * .9; add(e, -.1); add(e, .42); const a = P[1], g0 = body.at(0, m * 2.6, neckY - 3.5); if (!g0) continue; const q = new THREE.Vector3(...g0.p.map((v, k) => v + g0.n[k] * .36)), x0 = Math.sign(a.x || m); P.push(a.clone().lerp(q, .45).add(new THREE.Vector3(.1 * x0, .1, .55))); for (let t = 3.5; t < len; t += 1.7) add(body.at(0, m * (2.6 + .06 * t + .22 * sin(t * .33 + m)), neckY - t), .33);
    if (P.length < 5) continue; out.push(['cord', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P, false, 'centripetal'), 170, .27, 14, false)]); const z = P.at(-1), d = z.clone().sub(P.at(-2)).normalize(), t = new THREE.CapsuleGeometry(.31, 1.5, 6, 18); t.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d)); t.translate(z.x + d.x * .5, z.y + d.y * .5, z.z + d.z * .5); out.push(['eyelet', t]);
  }
  K.sewn(); out.push(...K.out);
}
