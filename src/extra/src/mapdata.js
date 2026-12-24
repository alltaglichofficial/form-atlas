// 실제 지도 데이터 읽기: Overture Maps(건물·길·물·땅)의 PMTiles와 AWS 공개 지형 타일. 키 없이 브라우저에서 바로 받음
const BUCKET = 'https://overturemaps-extras-us-west-2.s3.amazonaws.com/', DEM = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/';
const { PI, floor, min, max, log, tan, cos, atan, sinh } = Math;
export const lon2x = (l, z) => (l + 180) / 360 * 2 ** z, lat2y = (l, z) => (1 - log(tan(l * PI / 180) + 1 / cos(l * PI / 180)) / PI) / 2 * 2 ** z;
export const x2lon = (x, z) => x / 2 ** z * 360 - 180, y2lat = (y, z) => atan(sinh(PI * (1 - 2 * y / 2 ** z))) * 180 / PI;
const gunzip = async b => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
async function get(url, range, signal) { for (let k = 0; ; k++) { try { const r = await fetch(url, { signal, headers: range ? { Range: `bytes=${range[0]}-${range[0] + range[1] - 1}` } : {} }); if (r.status === 404 || r.status === 403) return null; if (!r.ok) throw new Error('HTTP ' + r.status); return new Uint8Array(await r.arrayBuffer()); } catch (e) { if (e.name === 'AbortError' || k > 1) throw e; await new Promise(y => setTimeout(y, 400 * (k + 1))); } } }

// ── PMTiles v3 ──
const varint = (b, p) => { let r = 0, m = 1, c; do { c = b[p.i++]; r += (c & 127) * m; m *= 128; } while (c > 127); return r; };
function tileId(z, x, y) { let a = 0; for (let t = 0; t < z; t++) a += 4 ** t; let d = 0, tx = x, ty = y; for (let s = 2 ** (z - 1); s >= 1; s /= 2) { const rx = tx & s ? 1 : 0, ry = ty & s ? 1 : 0; d += s * s * ((3 * rx) ^ ry); if (!ry) { if (rx) { tx = s - 1 - (tx & (s - 1)); ty = s - 1 - (ty & (s - 1)); } else { tx &= s - 1; ty &= s - 1; } [tx, ty] = [ty, tx]; } else { tx &= s - 1; ty &= s - 1; } } return a + d; }
function directory(b) { const p = { i: 0 }, n = varint(b, p), E = []; let id = 0; for (let i = 0; i < n; i++) { id += varint(b, p); E.push({ id }); } for (const e of E) e.run = varint(b, p); for (const e of E) e.len = varint(b, p); E.forEach((e, i) => { const v = varint(b, p); e.off = v === 0 && i ? E[i - 1].off + E[i - 1].len : v - 1; }); return E; }
const find = (E, id) => { let a = 0, b = E.length - 1; while (a <= b) { const m = (a + b) >> 1; if (E[m].id === id) return E[m]; if (E[m].id < id) a = m + 1; else b = m - 1; } const e = E[b]; return e && (e.run === 0 || id - e.id < e.run) ? e : null; };
function archive(url) {
  let head = null; const leaf = new Map(), hold = (k, f) => { if (!leaf.has(k)) { const v = f(); v.catch(() => leaf.delete(k)); leaf.set(k, v); } return leaf.get(k); };
  const open = () => head ||= get(url, [0, 16384]).then(async b => { if (!b) throw new Error('지도 데이터를 찾지 못했어요'); const v = new DataView(b.buffer), n = o => Number(v.getBigUint64(o, true)), h = { root: [n(8), n(16)], leaf: n(40), data: n(56), ic: b[97], tc: b[98], minz: b[100], maxz: b[101] }; const r = h.root[0] + h.root[1] <= b.length ? b.slice(h.root[0], h.root[0] + h.root[1]) : await get(url, h.root); h.dir = directory(h.ic === 2 ? await gunzip(r) : r); return h; }).catch(e => { head = null; throw e; });
  return { open, async tile(z, x, y, signal) { const h = await open(), id = tileId(z, x, y); let D = h.dir; for (let d = 0; d < 4; d++) { const e = find(D, id); if (!e) return null; if (e.run) { const b = await get(url, [h.data + e.off, e.len], signal); return b && (h.tc === 2 ? gunzip(b) : b); } D = await hold(e.off, async () => { const b = await get(url, [h.leaf + e.off, e.len]); return directory(h.ic === 2 ? await gunzip(b) : b); }); } return null; } };
}

// ── 벡터 타일(MVT) ──
function pbf(b, a, z, f) { const p = { i: a }; while (p.i < z) { const k = varint(b, p), t = k & 7, n = Math.floor(k / 8); if (t === 0) f(n, varint(b, p)); else if (t === 2) { const l = varint(b, p); f(n, null, p.i, p.i + l); p.i += l; } else if (t === 5) { f(n, null, p.i, p.i + 4); p.i += 4; } else if (t === 1) { f(n, null, p.i, p.i + 8); p.i += 8; } else throw new Error('pbf'); } }
const text = new TextDecoder();
export function vector(b, want) {
  const out = {}; pbf(b, 0, b.length, (n, _, a, z) => { if (n !== 3) return; let name = '', ext = 4096; const F = [], K = [], V = [];
    pbf(b, a, z, (m, v, s, e) => { if (m === 1) name = text.decode(b.subarray(s, e)); else if (m === 2) F.push([s, e]); else if (m === 3) K.push(text.decode(b.subarray(s, e))); else if (m === 4) V.push([s, e]); else if (m === 5) ext = v; }); if (want && !want.includes(name)) return;
    const dv = new DataView(b.buffer, b.byteOffset), val = V.map(([s, e]) => { let r = null; pbf(b, s, e, (m, v, i, j) => { r = m === 1 ? text.decode(b.subarray(i, j)) : m === 2 ? dv.getFloat32(i, true) : m === 3 ? dv.getFloat64(i, true) : m === 6 ? (v % 2 ? -(v + 1) / 2 : v / 2) : m === 7 ? !!v : v; }); return r; });
    out[name] = F.map(([s, e]) => { let type = 0, tg = null, ge = null; pbf(b, s, e, (m, v, i, j) => { if (m === 2) tg = [i, j]; else if (m === 3) type = v; else if (m === 4) ge = [i, j]; }); const props = {}; if (tg) { const p = { i: tg[0] }; while (p.i < tg[1]) { const k = K[varint(b, p)]; props[k] = val[varint(b, p)]; } }
      const R = []; if (ge) { const p = { i: ge[0] }; let x = 0, y = 0, c = null; const zz = () => { const v = varint(b, p); return v % 2 ? -(v + 1) / 2 : v / 2; }; while (p.i < ge[1]) { const q = varint(b, p), op = q & 7, n = q >> 3; if (op === 7) continue; for (let i = 0; i < n; i++) { x += zz(); y += zz(); if (op === 1) R.push(c = []); c.push([x / ext, y / ext]); } } } return { type, props, rings: R }; }); }); return out;
}

// 가장 새 판을 찾아 씀 (오래된 판은 60일 뒤 지워짐)
let rel = null; const arc = {};
export const release = () => rel ||= get(BUCKET + '?list-type=2&prefix=tiles/&delimiter=/').then(b => { const v = [...text.decode(b).matchAll(/tiles\/(\d{4}-\d\d-\d\d\.\d+)\//g)].map(m => m[1]).sort(); if (!v.length) throw new Error('지도 데이터 목록이 비어 있어요'); return v[v.length - 1]; }).catch(e => { rel = null; throw e; });
export const theme = async t => arc[t] ||= archive(`${BUCKET}tiles/${await release()}/${t}.pmtiles`);
export const demUrl = (z, x, y) => `${DEM}${z}/${x}/${y}.png`;
export const bytes = get;
