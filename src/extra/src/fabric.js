// 원단·패턴 탭: 무늬 × 직물 조직 × 보는 모습
import { canvas } from './photos.js';
import { PATTERNS, PATTERN_GROUPS, drawTile } from './patterns.js';
import { WEAVES, shadeTile, weftTile, mapsOf } from './weave.js';
import { renderMock, loadMock, mockReady, canMock, mockData } from './mock.js';
import { openStudio, cardList, tallyOf, savePng, zip, pngBytes } from './studio.js';
import { download } from './light.js';
const match = (q, text) => !q || q.trim().split(/\s+/).every(w => text.toLowerCase().includes(w.toLowerCase()));
export const PALETTES = [
  ['모스 그린', ['#e9e6d3', '#4f5d34', '#8a8f4e', '#2b3622', '#b7a869', '#cfd0a4']], ['로열베리', ['#f7e9ec', '#a3123a', '#5b2a86', '#e5576f', '#2c1338', '#c79be0']], ['테라코타', ['#f6eadb', '#bf5b3b', '#7b3a2b', '#e0a070', '#4b5a4a', '#ecc9a5']],
  ['바닷가', ['#f4f1e6', '#1f5f8b', '#7fb7c9', '#e8c07d', '#123047', '#d8e6e6']], ['모노', ['#f4f3f0', '#1d1d20', '#8a8a8e', '#c9c8c4', '#4c4c50', '#e4e3df']], ['파스텔', ['#fdf5f1', '#f2a7b5', '#a9c9ea', '#f6d78b', '#b5d8b3', '#cdb4e4']],
  ['사이버 크롬', ['#12151b', '#c4ccd8', '#6f7b8e', '#7df2d3', '#2b323f', '#eef2f7']], ['복고 70', ['#f5e4c5', '#d4572b', '#e8a33b', '#2f6b66', '#5b2a2a', '#8fae7c']], ['오방색', ['#f7f2e6', '#c8322c', '#1f4e9c', '#efb52b', '#1d1d1f', '#2f7a55']],
];
const VIEWS = { flat: '평면', swatch: '주름 천', cushion: '쿠션', drape: '걸친 천', curtain: '커튼', fold: '접은 원단', tee: '티셔츠', tote: '에코백' };
// 장면마다 좌표 0~1이 실제로 몇 cm인지 [가로, 세로]
const SHEET = { swatch: [62, 50], cushion: [46, 46], drape: [172, 172], curtain: [132, 210], fold: [62, 62], tee: [86, 76], tote: [40, 44] };
const tiles = new Map();
function tileOf(p, st, px) {
  const n = Math.max(48, Math.min(2048, Math.ceil(px / 64) * 64)), k = [p.id, st.pal, n, st.text || ''].join('|'); let t = tiles.get(k); if (!t) { t = drawTile(p, n, st.pal, st); tiles.set(k, t); if (tiles.size > 10) tiles.delete(tiles.keys().next().value); } return t;
}
// 원단을 w×h 픽셀(가로 cmW cm)로 채움. fitTile이면 무늬가 딱 떨어지게 맞춤
export function paintFabric(p, st, w, h, cmW, fitTile) {
  const c = canvas(w, h), g = c.getContext('2d'), k = w / cmW; let t = p.cm * st.size / 100 * k; if (fitTile) t = w / Math.max(1, Math.round(w / t));
  const T = tileOf(p, st, t), pt = g.createPattern(T, 'repeat'), a = (+st.turn || 0) * Math.PI / 180; pt.setTransform(new DOMMatrix().rotate(fitTile ? Math.round(st.turn / 90) * 90 : +st.turn || 0).scale(t / T.width)); g.imageSmoothingQuality = 'high'; g.fillStyle = pt; g.fillRect(0, 0, w, h);
  const W = WEAVES[st.weave]; if (W?.f && st.grain > 0) { let s = W.cm * st.yarn / 100 * k; if (fitTile) s = w / Math.max(1, Math.round(w / s)); const fade = Math.min(1, Math.max(0, (s - 34) / 60)); if (fade > 0) { const n = s > 700 ? 1024 : 512, put = (q, op, al) => { const m = g.createPattern(q, 'repeat'); m.setTransform(new DOMMatrix().scale(s / q.width)); g.globalCompositeOperation = op; g.globalAlpha = al; g.fillStyle = m; g.fillRect(0, 0, w, h); }; const wf = weftTile(st.weave, n); if (wf) put(wf, 'source-over', 1); put(shadeTile(st.weave, n), 'hard-light', Math.min(1, st.grain / 100) * fade); if (st.grain > 100) put(shadeTile(st.weave, n), 'hard-light', (st.grain - 100) / 100 * fade); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; } }
  return c;
}
export function sheetFor(p, st, view, px = 2048) { const [a, b] = SHEET[view], w = a >= b ? px : Math.round(px * a / b); return paintFabric(p, st, w, Math.round(w * b / a), a, view === 'fold'); }
export const initFabric = p => ({ pal: [...p.pal], size: 100, turn: '0', weave: p.weave, grain: p.weave === 'plain' ? 0 : 100, yarn: 100, zoom: p.cloth ? 260 : 100, view: canMock() && mockData().swatch ? 'swatch' : 'flat', text: p.text ? 'FA' : '' });
function draw(c, p, st, scale = 1) {
  const g = c.getContext('2d'), w = c.width, h = c.height; let v = st.view;
  if (v !== 'flat' && !mockReady(v)) { loadMock(v).then(() => st.redraw?.()).catch(() => { st.view = 'flat'; st.say?.('이 장면을 불러오지 못해 평면으로 보여 드려요.'); st.redraw?.(); }); v = 'flat'; }
  if (v !== 'flat') { const m = renderMock(v, sheetFor(p, st, v, scale > 1 ? 4096 : 2048), scale, 1); if (m) { g.drawImage(m, 0, 0, w, h); return; } }
  g.drawImage(paintFabric(p, st, w, h, 40 * 100 / st.zoom), 0, 0);
}
async function maps(p, st, n = 2048) {
  const cm = p.cm * st.size / 100, W = WEAVES[st.weave], reps = W?.f ? Math.max(1, Math.round(cm / (W.cm * st.yarn / 100))) : 1; const color = canvas(n, n), g = color.getContext('2d'); g.drawImage(tileOf(p, st, n), 0, 0, n, n); const wf = weftTile(st.weave); if (wf) { const m = g.createPattern(wf, 'repeat'); m.setTransform(new DOMMatrix().scale(n / reps / wf.width)); g.fillStyle = m; g.fillRect(0, 0, n, n); }
  return { color, cm, ...mapsOf(st.weave, n, reps, st.grain / 100) };
}
const MOD = {
  eyebrow: 'FABRIC & PATTERN', title: '원단 · 패턴', size: () => [1400, 1050], init: initFabric,
  controls: (p, st) => [
    { key: 'view', label: '보기', type: 'chips', options: Object.entries(VIEWS).filter(([k]) => k === 'flat' || canMock() && mockData()[k]), },
    { key: 'pal', label: '색', type: 'colors', presets: [['원래 색', p.pal], ...PALETTES] },
    ...(p.text ? [{ key: 'text', label: '글자 (3자까지)', type: 'text', max: 3 }] : []),
    { key: 'size', label: '무늬 크기', min: 25, max: 300, step: 5, unit: '%' }, { key: 'turn', label: '무늬 방향', type: 'chips', options: [['0', '그대로'], ['45', '사선'], ['90', '가로로']] },
    { key: 'weave', label: '직물 결', type: 'select', options: Object.entries(WEAVES).filter(([, w]) => !w.hide).map(([k, w]) => [k, w.ko]) }, { key: 'grain', label: '결 세기', min: 0, max: 200, step: 5, unit: '%' }, { key: 'yarn', label: '실 굵기', min: 40, max: 300, step: 5, unit: '%' }, { key: 'zoom', label: '평면 확대', min: 40, max: 600, step: 10, unit: '%' },
  ],
  draw(c, p, st) { draw(c, p, st); },
  exports: (p, st, ctx) => [
    ['3D 소재로 열기', async s => { const m = await maps(p, s, 1024); ctx.open3d?.({ name: p.ko, id: 'fabric-' + p.id, desc: p.desc, files: [m.color, m.normal, m.rough].map(c => c.toDataURL('image/webp', .95)) }); }],
    ['반복 타일 PNG', async s => { await savePng(drawTile(p, 4096, s.pal, s), 'pattern-' + p.id + '-4096'); ctx.say?.('이음매 없이 반복되는 타일을 저장했어요'); }],
    ['화면 PNG', async s => { const c = canvas(2800, 2100); draw(c, p, s, 2); await savePng(c, 'fabric-' + p.id + '-' + s.view); ctx.say?.('PNG로 저장했어요'); }],
    ['소재 ZIP', async s => { const m = await maps(p, s, 2048), f = []; for (const [k, n] of [['color', 'color'], ['normal', 'normal-gl'], ['rough', 'roughness'], ['height', 'height']]) f.push([`fabric-${p.id}-${n}.png`, await pngBytes(m[k])]); f.push(['README.txt', `${p.ko} (${p.en})\n한 칸 실제 크기: 약 ${m.cm.toFixed(1)}cm\n노멀은 OpenGL 방향(+Y)이에요. DirectX 프로그램에서는 초록 채널을 뒤집어 쓰세요.\n`]); download(zip(f), 'fabric-' + p.id + '.zip'); ctx.say?.('색상·노멀·거칠기·높이를 ZIP으로 저장했어요'); }],
  ],
  note: '반복 타일은 포토샵 패턴, 피그마 이미지 채우기, 원단 인쇄에 그대로 쓸 수 있는 4096px 한 칸이에요. 3D 소재로 열면 내 모델에도 입혀 볼 수 있어요.',
};
const state = { group: '' };
function thumb(c, p) {
  const st = initFabric(p), g = c.getContext('2d'); if (st.view !== 'flat' && mockReady('swatch')) { if (p.cloth) st.yarn = 200; const m = renderMock('swatch', sheetFor(p, st, 'swatch', 1280), c.width / 1400, 1); if (m) { g.drawImage(m, 0, 0, c.width, c.height); return; } }
  g.drawImage(paintFabric(p, st, c.width, c.height, p.cloth ? 16 : 40), 0, 0);
}
export function listFabric(ctx) {
  state.relist = () => listFabric(ctx);
  const ALSO = { leopard: '호피 표범', zebra: '얼룩말', tiger: '호랑이 호피', cow: '소 젖소 얼룩', gingham: '깅엄 식탁보', houndstooth: '하운드투스 사냥개 이빨', herringbone: '청어뼈', dot: '땡땡이 물방울 도트', polka: '땡땡이 물방울', jogakbo: '보자기 한복 한국', cloud: '한복 한국 비단', dancheong: '한국 한옥', tweed: '트위드 모직', denim: '청바지 데님', camo: '군복 카무플라주' };
  const also = p => Object.entries(ALSO).filter(([k]) => p.id.includes(k)).map(x => x[1]).join(' ');
  const pool = PATTERNS.filter(p => match(ctx.query, [also(p), p.ko, p.en, p.desc, p.group, WEAVES[p.weave]?.ko, '원단 패턴 fabric pattern textile'].join(' '))); const items = pool.filter(p => !state.group || p.group === state.group);
  const go = () => cardList(ctx, { heading: ctx.types.fabric[2], desc: ctx.types.fabric[3], tally: tallyOf(pool), groups: PATTERN_GROUPS, state, items, thumbSize: () => [560, 420], paintThumb: thumb, open: i => openStudio(MOD, i, items, ctx), sub: p => p.en + ' · ' + p.group, cls: 'xStudioCard' });
  go(); if (canMock() && mockData().swatch && !mockReady('swatch')) loadMock('swatch').then(() => { if (ctx.isOn?.('fabric')) go(); }).catch(() => {});
}
export const fabricCount = PATTERNS.length; export const resetFabric = () => { state.group = ''; };
export { PATTERNS };
