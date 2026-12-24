// 3D 글자: 글꼴로 그린 글자의 외곽선을 따서 입체로 만든다. 한글도 그대로 된다
import * as THREE from 'three';
import { trace, shapes, extrude, inflate, slab, coverage } from './geo3d.js';
import { family, loadFont, fontReady, FONTS } from './assets25.js';
const N = 420, cache = new Map();
function glyph(font, ch) {
  const key = font + '|' + ch; if (cache.has(key)) return cache.get(key);
  const c = document.createElement('canvas').getContext('2d'); c.font = `${N}px ${family(font)}`; const m = c.measureText(ch), W = Math.ceil(m.actualBoundingBoxLeft + m.actualBoundingBoxRight) + 12, H = Math.ceil(m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) + 12, x0 = m.actualBoundingBoxLeft + 6, y0 = m.actualBoundingBoxAscent + 6;
  const v = { adv: m.width / N, x0, y0, W, H, empty: W < 14 || H < 14, draw: (g, s = 1) => { g.scale(s, s); g.font = `${N}px ${family(font)}`; g.fillText(ch, x0, y0); } }; if (!v.empty) v.loops = trace(coverage(W, H, v.draw), W, H); if (fontReady(font)) cache.set(key, v); return v;
}
// p: { text, font, size(cm), depth, bevel, round, puff, space, line, mode, wave }
export function textParts(p) {
  const lines = (p.text || ' ').split('\n').slice(0, 4), k = p.size, out = [], up = .74, lead = p.line / 100; let row = 0;
  for (const line of lines) {
    const gs = [...line].map(c => glyph(p.font, c)), gap = p.space / 100, w = gs.reduce((s, g) => s + g.adv + gap, -gap); let x = -w / 2; const base = (lines.length - 1 - row) * lead;
    gs.forEach((g, i) => {
      if (!g.empty) {
        const cx = x + g.adv / 2, map = s => (X, Y) => [((X / s - g.x0) / N + x - cx) * k, (g.y0 - Y / s) / N * k]; let geo;
        if (p.mode === 'puff') { const s = 200 / N, W = Math.ceil(g.W * s) + 4, H = Math.ceil(g.H * s) + 4; geo = inflate(coverage(W, H, c => { c.translate(1, 1); g.draw(c, s); }), W, H, { map: (X, Y) => map(s)(X - 1, Y - 1), unit: k / N / s, puff: p.puff }); }
        else if (p.bevel >= 2.5) { const s = 220 / N, W = Math.ceil(g.W * s) + 4, H = Math.ceil(g.H * s) + 4, D = p.depth / 100 * k; geo = slab(coverage(W, H, c => { c.translate(1, 1); g.draw(c, s); }), W, H, { map: (X, Y) => map(s)(X - 1, Y - 1), unit: k / N / s, depth: D, bevel: Math.min(p.bevel / 100 * k * .5, D * .48), round: !!p.round }); }
        else { const S = shapes(g.loops, map(1), .55), b = Math.min(p.bevel / 100 * k * .5, k * .046, p.depth / 100 * k * .48); geo = S.map(s => extrude(s, p.depth / 100 * k, b, { seg: p.round ? 6 : 1, steps: 6, inset: 1, crease: p.round ? .75 : .45 })); }
        const wave = p.wave / 100, n = gs.length > 1 ? i / (gs.length - 1) - .5 : 0;
        for (const q of [].concat(geo)) out.push([lines.length > 1 && row % 2 ? 'b' : i % 2 && p.alt ? 'b' : 'a', q, [cx * k, (base + wave * Math.sin(i * 1.7) * .22) * k, -Math.abs(n) * wave * k * .5], [0, -n * wave * 1.1, wave * Math.sin(i * 2.3) * .22]]);
      } x += g.adv + gap;
    }); row++;
  } return out;
}
export const TEXT_FONTS = FONTS;
export const textReady = p => fontReady(p.font), textLoad = p => loadFont(p.font);
const T = [];
export const add = (id, ko, en, group, desc, text, font, a, b, o) => T.push({ id, ko, en, group, desc, slots: { a: ['글자', ...a], b: ['번갈아 쓰는 색', ...(b || a)] }, start: { text, font, size: 10, depth: 28, bevel: 6, round: 1, puff: 1, space: 2, line: 104, mode: 'solid', wave: 0, alt: 0, ...o.p }, light: o.light, scene: o.scene, hdri: o.hdri, bg: o.bg, cam: o.cam });
const S = '덩어리', P = '부푼 글자', K = '재료';
add('block', '두툼한 글자', 'Chunky block', S, '깊이감이 큰 기본 입체 글자.', '오늘만', 'BlackHanSans', ['satin', '#b43d22'], null, { p: { depth: 26, bevel: 3, space: 4 }, light: 'loop', bg: '#e9e0cf' });
add('chrome', '크롬', 'Chrome', K, '주변이 비치는 거울 금속.', 'FORM', 'Syne', ['chrome', '#e8eaea'], null, { p: { depth: 22, bevel: 9, space: 4 }, hdri: 'noon', bg: '#c9cfd0' });
add('balloon', '풍선', 'Balloon', P, '바람을 넣은 듯 빵빵한 글자.', '생일', 'Jua', ['gloss', '#c23a2b'], ['gloss', '#e6a92f'], { p: { mode: 'puff', puff: 1.2, space: 0, alt: 1, wave: 20 }, hdri: 'softbox' });
add('foil', '은박 풍선', 'Foil balloon', P, '은박지로 만든 파티 풍선.', '2027', 'TitanOne', ['chrome', '#dcdcd8'], null, { p: { mode: 'puff', puff: 1.25, space: 0 }, hdri: 'cove', bg: '#b84a34' });
add('gold', '금 글자', 'Gold letters', K, '간판과 트로피에 쓰는 광택 금.', '감사', 'SongMyung', ['metal', '#d8a848'], null, { p: { depth: 16, bevel: 7 }, hdri: 'gallery', bg: '#24211c' });
add('wood', '원목 글자', 'Wooden letters', K, '실제 나무 사진을 입힌 책상 위 글자.', 'HOME', 'BowlbyOne', ['@red_oak_veneer', '#fff1dc'], null, { p: { depth: 28, bevel: 2, space: 4 }, light: 'window' });
add('stone', '대리석', 'Marble', K, '결이 살아 있는 돌을 깎은 글자.', '조각', 'BlackHanSans', ['@v18-marble-33', '#ffffff'], null, { p: { depth: 26, bevel: 3, space: 5 }, hdri: 'gallery' });
add('concrete', '콘크리트', 'Concrete', K, '거푸집에서 막 꺼낸 듯한 노출 콘크리트.', '공사중', 'DoHyeon', ['@concrete_wall_004', '#ffffff'], null, { p: { depth: 28, bevel: 1.5, round: 0, space: 5 }, light: 'hard' });
add('glass', '유리', 'Glass', K, '뒤가 비쳐 보이는 두꺼운 유리.', 'ICE', 'Rubik', ['clear', '#e4f1ef'], null, { p: { depth: 26, bevel: 9, space: 4 }, hdri: 'softbox', bg: '#2f5553' });
add('candy', '젤리', 'Jelly', P, '빛이 스며드는 반투명 젤리.', '젤리', 'Jua', ['liquid', '#e0562c'], ['liquid', '#e9a92a'], { p: { mode: 'puff', puff: .95, alt: 1, space: 3 }, hdri: 'softbox', bg: '#f0e6d4' });
add('cookie', '비스킷', 'Biscuit', K, '모래처럼 바삭한 결의 과자 글자.', '간식', 'Jua', ['@generated-182', '#ffffff'], null, { p: { depth: 22, bevel: 9 }, light: 'soft', bg: '#efe2cd' });
add('fur', '부클 인형', 'Boucle plush', P, '몽글몽글한 부클 천으로 감싼 글자.', '포근', 'Jua', ['@wool_boucle', '#f1e3cc', { n: 1, t: .7 }], null, { p: { mode: 'puff', puff: 1.15 }, light: 'window' });
add('brick', '벽돌 글자', 'Brick', K, '벽돌로 쌓은 건물 같은 글자.', '동네', 'BlackHanSans', ['@brick_wall_001', '#ffffff'], null, { p: { depth: 34, bevel: 0, round: 0, space: 5 }, light: 'golden' });
add('sign', '빛나는 간판', 'Glowing sign', S, '속에서 불이 켜진 간판 글자.', '영업중', 'DoHyeon', ['light', '#ffb45c'], null, { p: { depth: 20, bevel: 3 }, light: 'streetlamp' });
add('paper', '겹친 두 색', 'Two tone', S, '줄마다 색이 다른 두 줄 제목.', '여름\n세일', 'BlackHanSans', ['matte', '#1f4f4a'], ['matte', '#d9772f'], { p: { depth: 18, bevel: 2, line: 98 }, light: 'broad', bg: '#ece5d6' });
add('rubber', '고무 도장', 'Soft rubber', S, '모서리가 둥근 말랑한 고무 글자.', 'SOFT', 'TitanOne', ['rubber', '#2f5d57'], ['rubber', '#e5d9bf'], { p: { depth: 26, bevel: 9, alt: 1, wave: 45, space: 5 }, light: 'clamshell' });
export const TEXTS = T;
export const TEXT3D_GROUPS = [S, P, K];
