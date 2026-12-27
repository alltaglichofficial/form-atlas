// 한 모델을 낱개 물건으로 나누기: 만들 때 함께 놓인 부품은 묶음 표시로, 나머지는 서로 닿은 덩어리끼리 모아서 찾음
import * as THREE from 'three';
const { min, max, floor, ceil, round, abs, hypot } = Math;
const own = new WeakMap(); // 형상 → 삼각형마다 어느 물건인지
export const ownerOf = g => own.get(g);

// 자연물·사람·차처럼 건물과 닿아 있어도 따로 세는 것 (도시·자연에서만)
const KINDS = [['나무와 풀', /침엽|편백|사이프러스|삼나무|야자|메타세쿼이아|^벼$|보리|억새|갈대|나무|잎|줄기|숲|풀|꽃|덤불|수풀|가지|갈대|넝쿨|이끼|잔디 결|야자|솔|벚|단풍|억새|관목/], ['사람', /사람|살결|피부|머리카락/], ['자동차', /자동차|^차$|차체|버스|택시/], ['배', /^배$|보트|요트|나룻배|돛/]];
const FLAT = /땅|흙|잔디|길|도로|바닥|물|강|바다|모래|풀밭|광장|포장|논|밭|호수|연못|받침|단면|지면|보도|아스팔트|지형|지반|들판|해변/;

// 혼자서는 물건이 아닌, 몸에 딸린 부분
const PART = /안감|^안쪽$|밑창|눈금|글씨|단추|나사|^틈$|이마띠|상표|표식|제목|인쇄|새김|속 불빛|바느질|노즐|밸브|못 자국|그림자/;
// 건물 조각의 칸 이름
const WALL = /벽|띠|지붕|기와|창|기둥|성돌|유리|난간|외벽|처마|탑|층|타일|벽돌|콘크리트|지형|장식|건물/;
// 겹친 꼭짓점을 이어 떨어진 껍질마다 번호를 붙임. 돌려주는 값: 삼각형별 번호와 개수
function shells(P, s, e, unit) {
  const n = (e - s) / 3, T = n / 3, bits = ceil(Math.log2(max(16, n * 1.6))), size = 1 << bits, mask = size - 1, H = new Int32Array(size).fill(-1), id = new Int32Array(n), U = [], q = 1 / unit; const K = new Int32Array(n * 3); let c = 0; const first = [];
  for (let i = 0; i < n; i++) { const j = s + i * 3, x = round(P[j] * q), y = round(P[j + 1] * q), z = round(P[j + 2] * q); K[i * 3] = x; K[i * 3 + 1] = y; K[i * 3 + 2] = z; let h = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) >>> 0; h = (h ^ h >>> 15) & mask; for (;;) { const f = H[h]; if (f < 0) { H[h] = i; id[i] = c; U.push(c++); first.push(i); break; } if (K[f * 3] === x && K[f * 3 + 1] === y && K[f * 3 + 2] === z) { id[i] = id[f]; break; } h = h + 1 & mask; } }
  const root = i => { while (U[i] !== i) i = U[i] = U[U[i]]; return i; }; for (let t = 0; t < T; t++) { const a = root(id[t * 3]), b = root(id[t * 3 + 1]); if (a !== b) U[b] = a; const d = root(id[t * 3 + 2]), r = root(a); if (d !== r) U[d] = r; }
  const num = new Map(), out = new Int32Array(T); for (let t = 0; t < T; t++) { const r = root(id[t * 3]); let k = num.get(r); if (k == null) num.set(r, k = num.size); out[t] = k; } return [out, num.size];
}
// meshes: 소재 칸별 메시. userData.src = [{ n: 꼭짓점 수, tag: 묶음 표시, run: 여러 자리에 찍은 묶음, each: 하나의 꼭짓점 수 }]
export function findItems(meshes, m, { land = false, hint = null } = {}) {
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], L = meshes.map(o => ({ o, P: o.userData.p0 || o.geometry.attributes.position.array, slot: o.userData.slot, src: o.userData.src || [{ n: o.geometry.attributes.position.count }] })); let tris = 0;
  for (const { P } of L) { tris += P.length / 9; for (let i = 0; i < P.length; i++) { const k = i % 3, v = P[i]; if (v < lo[k]) lo[k] = v; if (v > hi[k]) hi[k] = v; } } const S = hi.map((v, k) => max(1e-6, v - lo[k])), big = hypot(...S), name = s => m.slots[s]?.[0] || s;
  // 1. 가장 작은 조각들
  const units = [], add = (slot, tag) => { units.push({ slot, tag, t: 0, area: 0, a: [1e9, 1e9, 1e9], b: [-1e9, -1e9, -1e9], up: 0 }); return units.length - 1; };
  for (const q of L) { const { P, src, slot } = q, uid = q.uid = new Int32Array(P.length / 9); let v = 0; for (const { n, tag, run, each } of src) { const t0 = v / 3, T = n / 3; if (each && n % each === 0 && each % 3 === 0 && n / each > 1) { const k = each / 3, base = units.length; for (let i = 0; i < n / each; i++) add(slot, run ? { run, i } : tag); for (let t = 0; t < T; t++) uid[t0 + t] = base + floor(t / k); } else if (tag || T > 1.5e6) uid.fill(add(slot, tag), t0, t0 + T); else { const [id, c] = shells(P, v * 3, (v + n) * 3, big * 1e-5), base = units.length; for (let i = 0; i < c; i++) add(slot); for (let t = 0; t < T; t++) uid[t0 + t] = base + id[t]; } v += n; }
    for (let t = 0; t < uid.length; t++) { const u = units[uid[t]], j = t * 9; u.t++; for (let i = 0; i < 9; i++) { const k = i % 3, w = P[j + i]; if (w < u.a[k]) u.a[k] = w; if (w > u.b[k]) u.b[k] = w; } const x1 = P[j + 3] - P[j], y1 = P[j + 4] - P[j + 1], z1 = P[j + 5] - P[j + 2], x2 = P[j + 6] - P[j], y2 = P[j + 7] - P[j + 1], z2 = P[j + 8] - P[j + 2], cx = y1 * z2 - z1 * y2, cy = z1 * x2 - x1 * z2, cz = x1 * y2 - y1 * x2; u.area += hypot(cx, cy, cz) / 2; u.up += abs(cy) / 2; } }
  const N = units.length, U = Int32Array.from({ length: N }, (_, i) => i), root = i => { while (U[i] !== i) i = U[i] = U[U[i]]; return i; }, join = (a, b) => { a = root(a); b = root(b); if (a !== b) U[max(a, b)] = min(a, b); };
  // 2. 모델을 만들 때 한꺼번에 놓은 부품끼리. 표시가 겹쳐 있으면 전체를 덮지 않는 가장 바깥 것
  const area = units.reduce((s, u) => s + u.area, 0), sum = new Map(), chain = t => { const c = []; for (let q = t; q; q = q.up) c.push(q); return c; }; for (const u of units) if (u.tag && !u.tag.run) for (const q of chain(u.tag)) sum.set(q.id, (sum.get(q.id) || 0) + u.area);
  const lead = new Map(); for (let i = 0; i < N; i++) { const u = units[i]; if (!u.tag) continue; let key; if (u.tag.run) { let k = lead.get(u.tag.run); if (!k) lead.set(u.tag.run, k = new Map()); if (k.has(u.tag.i)) join(i, k.get(u.tag.i)); else k.set(u.tag.i, i); u.fix = 1; continue; } key = chain(u.tag).find(q => sum.get(q.id) < area * .8); if (!key) continue; u.fix = 1; u.pose = key.m; if (lead.has(key.id)) join(i, lead.get(key.id)); else lead.set(key.id, i); }
  // 3. 갈래: 도시·자연은 땅과 나무, 사람, 차를 건물에서 떼어 놓음. hint는 모델마다 따로 적어 둔 칸
  for (const u of units) { const s = u.b.map((v, k) => v - u.a[k]); u.kind = ''; if (hint?.own?.[u.slot]) { const w = hint.own[u.slot]; u.kind = '=' + w.replace('!', ''); if (w[0] !== '!') u.fix = 0; continue; } if (!land || u.fix) continue; const nm = name(u.slot); if (s[0] > S[0] * .72 && s[2] > S[2] * .72 && u.up > u.area * .35 || FLAT.test(nm) && u.up > u.area * .4 && s[1] < max(s[0], s[2]) * .5) u.kind = '땅'; else for (const [k, r] of KINDS) if (r.test(nm)) { u.kind = k; break; } }
  if (land) { const B = units.filter(u => u.kind === '자동차'), g = max(...S) * .004; for (const u of units) if (!u.kind && /^(바퀴|휠)$/.test(name(u.slot)) && B.some(b => [0, 1, 2].every(k => u.a[k] < b.b[k] + g && u.b[k] > b.a[k] - g))) u.kind = '자동차'; } // 바퀴 칸은 신호등 같은 데에도 쓰여서, 차에 닿은 것만
  if (land) { const A = new Map(); let all = 0; for (const u of units) if (u.kind !== '땅') { all += u.area; A.set(u.kind, (A.get(u.kind) || 0) + u.area); } for (const u of units) if (u.kind && u.kind !== '땅' && (A.get(u.kind) > all * .8 || [...A].some(([k, v]) => k === '사람' && v > all * .3))) u.kind = ''; } // 사람이나 나무 하나가 주인공이면 나누지 않음
  // 4. 같은 갈래에서 서로 닿은 조각끼리
  const h = max(...S) / (land ? 170 : 150), D = S.map(v => ceil(v / h) + 2), kinds = new Map(), grids = []; for (const u of units) if (!kinds.has(u.kind)) kinds.set(u.kind, kinds.size); const cells = D[0] * D[1] * D[2];
  for (const q of L) { const { P, uid } = q; for (let t = 0; t < uid.length; t++) { const i = uid[t], u = units[i]; if (u.fix || u.kind === '땅' || u.kind && u.kind[0] !== '=' ) continue; const g = grids[kinds.get(u.kind)] ||= new Int32Array(cells).fill(-1), j = t * 9, e = max(abs(P[j + 3] - P[j]), abs(P[j + 4] - P[j + 1]), abs(P[j + 5] - P[j + 2]), abs(P[j + 6] - P[j]), abs(P[j + 7] - P[j + 1]), abs(P[j + 8] - P[j + 2]), abs(P[j + 6] - P[j + 3]), abs(P[j + 7] - P[j + 4]), abs(P[j + 8] - P[j + 5])), n = min(400, ceil(e / h)); for (let a = 0; a <= n; a++) for (let b = 0; a + b <= n; b++) { const w = a / n || 0, v = b / n || 0, r = 1 - w - v, c = floor((P[j] * r + P[j + 3] * w + P[j + 6] * v - lo[0]) / h) + D[0] * (floor((P[j + 1] * r + P[j + 4] * w + P[j + 7] * v - lo[1]) / h) + D[1] * floor((P[j + 2] * r + P[j + 5] * w + P[j + 8] * v - lo[2]) / h)); const f = g[c]; if (f < 0) g[c] = i; else if (f !== i) join(f, i); } } }
  { const F = new Map(); for (let i = 0; i < N; i++) { const u = units[i]; if (u.kind && u.kind[0] !== '=') F.has(u.kind) ? join(i, F.get(u.kind)) : F.set(u.kind, i); } }
  // 5. 덩어리 정리
  const C = new Map(); for (let i = 0; i < N; i++) { const r = root(i), u = units[i]; let c = C.get(r); if (!c) C.set(r, c = { a: [...u.a], b: [...u.b], area: 0, t: 0, by: new Map(), kind: u.kind, fix: u.fix, pose: u.pose, u: [] }); c.u.push(i); for (let k = 0; k < 3; k++) { c.a[k] = min(c.a[k], u.a[k]); c.b[k] = max(c.b[k], u.b[k]); } c.area += u.area; c.t += u.t; c.by.set(u.slot, (c.by.get(u.slot) || 0) + u.area); }
  let list = [...C.values()]; for (const c of list) { c.size = hypot(...c.b.map((v, k) => v - c.a[k])); c.sig = [...c.by.keys()].sort().join(); c.main = [...c.by].sort((a, b) => b[1] - a[1])[0][0]; }
  const fold = (to, c) => { to.u.push(...c.u); for (let k = 0; k < 3; k++) { to.a[k] = min(to.a[k], c.a[k]); to.b[k] = max(to.b[k], c.b[k]); } to.area += c.area; to.t += c.t; for (const [s, v] of c.by) to.by.set(s, (to.by.get(s) || 0) + v); to.size = hypot(...to.b.map((v, k) => v - to.a[k])); };
  list.sort((a, b) => b.area - a.area); const lim = big * (land ? .1 : .085), keep = [], rest = []; for (const c of list) (c.kind && (c.kind[0] !== '=' || c.size > big * .012) || c.size >= lim || c === list[0] ? keep : rest).push(c);
  // 작은 조각: 큰 덩어리에 붙어 있으면 그 일부, 같은 것이 여러 개 흩어져 있으면 한데 모음
  const same = new Map(); for (const c of rest) { const k = c.kind || c.sig; if (!same.has(k)) same.set(k, []); same.get(k).push(c); }
  const gap = (a, b) => hypot(...[0, 1, 2].map(k => max(0, a.a[k] - b.b[k], b.a[k] - a.b[k]))); for (let i = keep.length - 1; i > 0; i--) { const c = keep[i]; if (land || c.fix || !PART.test(name(c.main))) continue; let q = null, d = 1e9; for (const k of keep) { const e = k === c ? 1e9 : gap(c, k); if (e < d) { d = e; q = k; } } if (q && d < big * .06) { keep.splice(i, 1); fold(q, c); } }
  const solid = keep.filter(c => !c.kind || c.kind[0] === '='), bases = [...keep];
  for (const [, g] of same) { const sz = max(...g.map(c => c.size)), free = []; for (const c of g) { let q = null, d = big * .03; for (const k of solid) { const e = gap(c, k); if (e < d || e === d && q && k.area < q.area) { d = e; q = k; } } if (q && !c.kind && !(g.length > 2 && sz > big * .03)) fold(q, c); else free.push(c); } if (!free.length) continue; const f = free[0]; for (const c of free.slice(1)) fold(f, c); f.many = free.length; keep.push(f); }
  // 같은 물건이 아주 많으면 하나로
  const groups = new Map(); for (const c of keep) { const k = c.kind || c.sig; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(c); } const out = []; for (const g of groups.values()) { if (g.length > (g[0].kind[0] === '=' ? 90 : land && g.reduce((s, c) => s + c.area, 0) < g.length * area * .002 ? 9 : land ? 30 : 24)) { const f = g[0]; if (land && !f.kind) { out.push(f); const r = g[1]; for (const c of g.slice(2)) fold(r, c); r.many = g.length - 1; out.push(r); } else { for (const c of g.slice(1)) fold(f, c); f.many = g.length; out.push(f); } } else if (g[0].kind[0] !== '=' && g.length > (land ? 2 : 3) && g.reduce((s, c) => s + c.area, 0) / g.length < area * .01) { for (const c of g.slice(1)) fold(g[0], c); g[0].many = g.length; out.push(g[0]); } else out.push(...g); }
  out.sort((a, b) => b.area - a.area); const mid = lo.map((v, k) => (v + hi[k]) / 2), away = c => hypot(...[0, 2].map(k => ((c.a[k] + c.b[k]) / 2 - mid[k]) / S[k])), top = land ? out.reduce((q, c) => { if (c.kind && c.kind[0] !== '=' || c.many || c.by.size < 3 && out.some(o => !o.kind && o.by.size > 2)) return q; const v = c.area * max(.05, (c.b[1] - c.a[1]) / S[1]) * max(.05, 1 - 1.4 * away(c)); return q && q[1] >= v ? q : [c, v]; }, null)?.[0] : out.find(c => !c.kind || c.kind[0] === '='), cls = new Map(); for (const c of out) cls.set(c.sig, [(cls.get(c.sig)?.[0] || 0) + 1, (cls.get(c.sig)?.[1] || 0) + c.area]); // 이름
  if (land && top) out.unshift(...out.splice(out.indexOf(top), 1)); // 주인공 건물을 맨 앞에
  const base = c => { if (c.kind) return c.kind[0] === '=' ? c.kind.slice(1) : c.kind; const [n, a] = cls.get(c.sig), s = name(c.main).replace(/ \d$/, ''); if (land) return c === top ? m.ko : c.by.size > 2 && WALL.test(s) ? '건물' : s; return n > 1 && a > area * .5 ? m.ko : c === top && c.area > area * .4 && c.by.size > 2 ? m.ko : s; };
  const count = f => { const n = new Map(), at = new Map(); for (const c of out) n.set(c[f], (n.get(c[f]) || 0) + 1); return c => { if (n.get(c[f]) < 2) return c[f]; const k = (at.get(c[f]) || 0) + 1; at.set(c[f], k); return c[f] + (/\d$/.test(c[f]) ? '-' : ' ') + k; }; };
  for (const c of out) c.raw = base(c); { const k = count('raw'); for (const c of out) c.id = k(c); }
  // 모델마다 적어 둔 이름표: 이름 바꾸기, 가까운 것에 붙이기, 같은 이름 하나로 모으기
  if (hint) { const is = r => { const q = new RegExp('^(?:' + r + ')$'); return c => q.test(c.id) || q.test(c.raw); }, swap = Object.entries(hint.names || {}).map(([k, v]) => [is(k), v]); for (const c of out) c.name = swap.find(([f]) => f(c))?.[1] || c.raw;
    if (hint.near) { const f = is(hint.near), held = c => c.name !== c.raw || !f(c), stay = out.filter(held); if (stay.length) for (const c of out.filter(c => !held(c))) { let q = null, d = 1e9; for (const k of stay) { const e = gap(c, k); if (e < d || e === d && k.area < q.area) { d = e; q = k; } } fold(q, c); out.splice(out.indexOf(c), 1); } }
    for (const n of hint.glue || []) { const g = out.filter(c => c.name === n); for (const c of g.slice(1)) { fold(g[0], c); out.splice(out.indexOf(c), 1); } } if (hint.one) { for (const c of out.splice(1)) fold(out[0], c); out[0].name = m.ko; } } else for (const c of out) c.name = c.raw;
  { const k = count('name'); for (const c of out) c.key = k(c); }
  const uo = new Int32Array(N); out.forEach((c, i) => { for (const u of c.u) uo[u] = i; });
  for (const q of L) { const o = new Uint16Array(q.uid.length); for (let t = 0; t < o.length; t++) o[t] = uo[q.uid[t]]; own.set(q.o.geometry, o); }
  return out.map(c => ({ key: c.key, many: c.many || 0, slots: [...c.by].sort((a, b) => b[1] - a[1]).map(x => x[0]), pose: c.pose || null, tris: c.t, size: c.b.map((v, k) => v - c.a[k]), lo: c.a, area: c.area / area }));
}
// 메시에서 고른 물건의 삼각형만 떼어 냄. 남은 형상과 떼어 낸 형상(물건 번호 → 형상)
export function cut(g, pick) {
  const o = own.get(g); if (!o) return null; const cnt = new Map(); let left = 0; for (const i of o) pick(i) ? cnt.set(i, (cnt.get(i) || 0) + 1) : left++; if (!cnt.size) return null;
  const make = n => { const q = new THREE.BufferGeometry(); for (const [k, a] of Object.entries(g.attributes)) q.setAttribute(k, new THREE.BufferAttribute(new a.array.constructor(n * 3 * a.itemSize), a.itemSize, a.normalized)); q._at = 0; return q; }, rest = left ? make(left) : null, ro = rest && new Uint16Array(left), out = new Map(); for (const [i, n] of cnt) out.set(i, make(n));
  const A = Object.entries(g.attributes); for (let t = 0; t < o.length;) { let e = t + 1; while (e < o.length && o[e] === o[t]) e++; const q = out.get(o[t]) || rest, n = e - t; for (const [k, a] of A) q.attributes[k].array.set(a.array.subarray(t * 3 * a.itemSize, e * 3 * a.itemSize), q._at * 3 * a.itemSize); if (q === rest) ro.fill(o[t], q._at, q._at + n); q._at += n; t = e; }
  if (rest) own.set(rest, ro); for (const [i, q] of out) own.set(q, new Uint16Array(cnt.get(i)).fill(i)); return { rest, out };
}
// 화면에서 누른 곳의 물건 번호. 광선은 메시 안쪽 좌표로 바꿔서 셈
export function hit(meshes, ray) {
  const M = new THREE.Matrix4(), O = new THREE.Vector3(), D = new THREE.Vector3(); let best = Infinity, who = -1;
  for (const m of meshes) { const o = own.get(m.geometry); if (!o || !m.visible) continue; M.copy(m.matrixWorld).invert(); O.copy(ray.origin).applyMatrix4(M); D.copy(ray.direction).transformDirection(M); const s = 1 / D.clone().transformDirection(m.matrixWorld).length() * m.matrixWorld.getMaxScaleOnAxis(), P = m.geometry.attributes.position.array, { x: ox, y: oy, z: oz } = O, { x: dx, y: dy, z: dz } = D;
    for (let t = 0, j = 0; t < o.length; t++, j += 9) { const ax = P[j], ay = P[j + 1], az = P[j + 2], e1 = P[j + 3] - ax, e2 = P[j + 4] - ay, e3 = P[j + 5] - az, f1 = P[j + 6] - ax, f2 = P[j + 7] - ay, f3 = P[j + 8] - az, px = dy * f3 - dz * f2, py = dz * f1 - dx * f3, pz = dx * f2 - dy * f1, d = e1 * px + e2 * py + e3 * pz; if (d > -1e-14 && d < 1e-14) continue; const q = 1 / d, tx = ox - ax, ty = oy - ay, tz = oz - az, u = (tx * px + ty * py + tz * pz) * q; if (u < 0 || u > 1) continue; const qx = ty * e3 - tz * e2, qy = tz * e1 - tx * e3, qz = tx * e2 - ty * e1, v = (dx * qx + dy * qy + dz * qz) * q; if (v < 0 || u + v > 1) continue; const l = (f1 * qx + f2 * qy + f3 * qz) * q * s; if (l > 1e-6 && l < best) { best = l; who = o[t]; } } }
  return who;
}
// 기울여 놓은 물건을 바로 세우는 회전 (없으면 null)
export function upright(pose) { if (!pose) return null; const u = new THREE.Vector3(0, 1, 0).transformDirection(pose); return u.y > .999 ? null : new THREE.Quaternion().setFromUnitVectors(u, new THREE.Vector3(0, 1, 0)); }
