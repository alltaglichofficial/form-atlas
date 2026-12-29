// 바지 도식화와 설정 칸. 상의와 같은 화면(wear-ui.js)에서 씀
import { CUTS } from './pants3d.js';
import { legLen } from './body3d.js';
import { clamp, f1, r5, lum, mix, path, mir, inkOn, pen } from './flatkit.js';
const { min, max, abs, round } = Math;
export const limitsP = (G, P) => ({ len: P?.rb ? [86, 104] : [32, P ? Math.floor(P.T - P.B.meta.bottom) : 104], hemW: P ? [round(P.hem0 * .74 * 2) / 2, round(P.hem0 * 1.28 * 2) / 2] : [16, 34], waist: P ? [round(P.B.meta.neck * 1.69), round(P.B.meta.neck * 2.22)] : [37, 46] });
const mid = (P, y) => (P.xo(y) + (y < P.zc ? P.xi(y) : P.xi(P.zc - .1))) / 2;
export function flatPants(P, side, mats, imgs, o = {}) {
  const { G, T, W, rb, zc, xo, xi, yh, yb, wb, hemW, yokeY } = P, col = k => mats[k]?.c || '#ffffff', id = 'g' + side + (o.id || ''), D = p => [p[0], T - p[1]], half = P.outline().map(D), body = [...half, ...mir(half)], X = max(...half.map(p => p[0])), Hh = T - yh, S = [], { add, seam, dash, sew } = pen(S), ia = inkOn(col('a')), it = lum(col('thread')) > .5 === lum(col('a')) > .5 ? ia : col('thread'), M2 = f => { for (const m of [1, -1]) f(m); }, fl = (m, L) => L.map(([x, y]) => [m * x, T - y]), ys = (a, b, n = 50) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);
  S.push(`<defs><clipPath id="${id}"><path d="${path(body, 1)}"/></clipPath></defs>`); add(path(body, 1), `fill="${col('a')}"`); S.push(`<g clip-path="url(#${id})">`);
  if (!side && P.pocket) M2(m => { const L = P.mouth(0); if (!L.length) return; const a = L[0][1] > L.at(-1)[1] ? L : [...L].reverse(), Q = [...a, [X + 2, a.at(-1)[1]], [X + 2, yb], [a[0][0], yb]]; add(path(fl(m, Q), 1), `fill="${col('bag')}"`); seam(fl(m, a), ia, .2); const s = P.mouth(.38); sew(fl(m, s), G.pocketStitch, it, P.pocket.line ? -m : m); });
  for (const p of G.prints) if (p.side === side && imgs[p.slot]) S.push(`<image href="${imgs[p.slot].url}" x="${f1(-p.w / 2)}" y="${f1(-p.h / 2)}" width="${f1(p.w)}" height="${f1(p.h)}" preserveAspectRatio="none" transform="translate(${f1(side ? -p.x : p.x)} ${f1(p.y)}) rotate(${-(p.rot || 0)})"/>`);
  // 허리단
  add(`M${-X} -1H${X}V${f1(wb)}H${-X}Z`, `fill="${col('band')}"`); const ib = inkOn(col('band')); seam([[-W - 2, wb], [W + 2, wb]], ib, .2); if (G.elastic) for (let x = -W + .5; x < W; x += .75) seam([[x, .3], [x + .1, wb - .2]], mix(col('band'), lum(col('band')) < .4 ? 255 : 0, .2), .09); for (const y of [.4, wb - .35]) sew([[-W, y], [W, y]], G.wbStitch, it);
  // 밑단
  if (rb || G.roll) M2(m => { const c = col(rb ? 'rib' : 'inside'); add(path(fl(m, [[xi(yh) - 1, yh + hemW], [xo(yh) + 3, yh + hemW], [xo(yh) + 3, yh - 1], [xi(yh) - 1, yh - 1]]), 1), `fill="${c}"`); seam(fl(m, [[xi(yh) - 1, yh + hemW], [xo(yh) + 3, yh + hemW]]), inkOn(c), .2); if (rb) for (let x = xi(yh); x < xo(yh) + 1; x += .7) seam(fl(m, [[x, yh + hemW - .3], [x, yh]]), mix(c, lum(c) < .4 ? 255 : 0, .22), .09); }); else M2(m => sew(fl(m, [[xi(yh) - 1, yh + hemW - .14], [xo(yh) + 1, yh + hemW - .14]]), G.hemStitch, it, -m));
  // 밑위와 옆선
  seam([[0, wb], [0, T - zc]], ia, .2); const y0 = side ? (G.yoke ? yokeY(0) - .4 : yb) : G.fly ? yb - 17.2 : yb; sew([[.4, T - y0], [.4, T - zc]], G.seatStitch, it, 1); M2(m => { if (G.sideStitch !== 'none') sew(fl(m, ys(yb - (P.pocket && !side ? P.pocket.d : 0), yh + hemW).map(y => [xo(y) - .45, y])), G.sideStitch, it, m); if (!side && G.inStitch !== 'none') sew(fl(m, ys(zc - 1, yh + hemW).map(y => [xi(y) + .45, y])), G.inStitch, it, -m); });
  if (side && G.yoke) { const L = d => ys(-W - 1, W + 1).map(x => [x, T - yokeY(x) + d]); seam(L(0), ia, .2); sew(L(.38), G.seatStitch, it, -1); }
  if (!side && G.fly) { const J = ys(yb - .3, yb - 12, 10).map(y => [3.7, T - y]); for (let i = 1; i <= 14; i++) { const a = i / 14 * Math.PI / 2; J.push([.35 + 3.35 * Math.cos(a), T - yb + 12 + 5 * Math.sin(a)]); } sew(J, 'double', it, -1); }
  for (const l of G.lines) if (l.side > 1 || l.side === side) M2(m => { const Q = l.dir === 'h' ? [[xi(T - l.at) - .2, T - l.at], [xo(T - l.at) + .2, T - l.at]] : ys(yb, yh + hemW, 30).map(y => [mid(P, y) + l.at, y]); seam(fl(m, Q), ia); sew(fl(m, Q.map(([x, y]) => l.dir === 'h' ? [x, y - .3] : [x + .3, y])), l.sew, it, m); });
  // 주머니
  const cp = col('pocket'), ip = inkOn(cp), box = (L, w = .2) => add(path(L, 1), `fill="${cp}" stroke="${ip}" stroke-width="${w}"`);
  if (side && G.back === 'patch') M2(m => { const cx = 10.2 * W / 20, t = T - yb + (G.yoke ? 8.4 : 7.2), Q = [[-7, 0], [-6.5, 12.8], [0, 15], [6.5, 12.8], [7, 0]]; box(Q.map(([x, y]) => [m * (cx + x), t + y])); sew(Q.map(([x, y]) => [m * (cx + x * .955), t + (y ? y - .32 : 0)]), G.pocketStitch, it, m); dash([[m * cx - 6.8, t + 1.6], [m * cx + 6.8, t + 1.6]], it); });
  if (side && G.back === 'welt') M2(m => { const cx = m * 10 * W / 20, t = T - yb + 8; box([[cx - 6.4, t - .55], [cx + 6.4, t - .55], [cx + 6.4, t + .55], [cx - 6.4, t + .55]]); });
  if (G.cargo && T - G.len < zc - 26) M2(m => { const y1 = zc - 9, q = (a, b) => [m * (xo(y1 + b) - a), T - y1 - b]; box([q(-1, -.6), q(9, -.6), q(9, -19), q(-1, -19)]); dash([q(8.7, -6), q(8.7, -18.7), q(0, -18.7)], it); box([q(-1, 0), q(9.2, 0), q(9.2, -5.4), q(7.2, -6), q(-1, -6)]); dash([q(8.9, -.3), q(8.9, -5.2), q(7.1, -5.7), q(0, -5.7)], it); });
  // 고리·단추·끈·가죽
  if (side && G.badge) { const x = -W * .745; S.push(`<rect x="${f1(-x - 3.4)}" y="${f1(wb / 2 + .5 - 2.2)}" width="6.8" height="4.4" fill="${col('badge')}" stroke="#23241f" stroke-width=".14"/>`); }
  if (G.loops) for (const x of side ? [0, .52, -.52] : [.43, -.43, .97, -.97]) add(`M${f1(x * W - .62)} 0h1.24v${f1(wb + 1.1)}h-1.24Z`, `fill="${col('band')}" stroke="${ib}" stroke-width=".16"`);
  if (!side) { if (G.fly) S.push(`<circle cx=".9" cy="${f1(wb / 2)}" r="${f1(G.btn / 2)}" fill="${col('button')}" stroke="#23241f" stroke-width=".14"/>`); if (G.rivet && P.pocket) M2(m => { const L = P.mouth(.36); for (const e of [L[1], L.at(-2)]) if (e) S.push(`<circle cx="${f1(m * e[0])}" cy="${f1(T - e[1])}" r=".36" fill="${col('button')}" stroke="#23241f" stroke-width=".1"/>`); }); if (G.cord) M2(m => { S.push(`<circle cx="${m * 2}" cy="${f1(wb / 2)}" r=".36" fill="none" stroke="#23241f" stroke-width=".16"/>`); const L = ys(0, 19, 20).map(t => [m * (1.8 + .4 * Math.sin(t * .22 + m)), wb / 2 + t]); seam(L, '#23241f', .62); seam(L, col('cord'), .4); }); }
  S.push('</g>'); add(path(body, 1), 'fill="none" stroke="#23241f" stroke-width=".36" stroke-linejoin="round"');
  const x0 = -X - (o.dims ? 7.5 : 1.5), bx = [x0, -5.5, X * 2 + (o.dims ? 13 : 3), Hh + (o.dims ? 11 : 7.5)];
  if (o.dims && !side) { const c = '#8d8b82', tx = (x, y, t, r = 0) => S.push(`<text transform="translate(${f1(x)} ${f1(y)}) rotate(${r})" text-anchor="middle" font-size="2.6" fill="#55544d" font-family="inherit">${t}</text>`), dl = (a, b) => S.push(`<path d="${path([a, b])}" stroke="${c}" stroke-width=".12" fill="none"/><circle cx="${f1(a[0])}" cy="${f1(a[1])}" r=".26" fill="${c}"/><circle cx="${f1(b[0])}" cy="${f1(b[1])}" r=".26" fill="${c}"/>`), lx = -X - 3; dl([lx, 0], [lx, Hh]); tx(lx - 1.1, Hh / 2, `총장 ${r5(Hh)}`, -90); dl([-W, -1.4], [W, -1.4]); tx(0, -2.4, `허리 단면 ${r5(W * 2)}`); dl([-xo(yh), Hh + 1.6], [-xi(yh), Hh + 1.6]); tx(-(xo(yh) + xi(yh)) / 2, Hh + 4.4, `밑단 ${r5(xo(yh) - xi(yh))}`); }
  return { box: bx, svg: S.join(''), X, Hh, out: half };
}
export function handsP(P, side, G, L, add) {
  const { T, W, yh, xo, xi, yb, zc, wb } = P;
  if (!side) { add('len', '총장', (xo(yh) + xi(yh)) / 2, T - yh, (x, y) => { G.len = r5(clamp(y, ...L.len)); }, () => G.len); if (!P.rb) for (const m of [1, -1]) add('hw' + m, '밑단 통', m * xo(yh), T - yh, x => { G.hemW = r5(clamp(abs(x) - xi(yh), ...L.hemW)); }, () => r5(xo(yh) - xi(yh))); add('ws', '허리', W, wb / 2, x => { G.waist = clamp(round(abs(x) * 2), ...L.waist); }, () => round(W * 2)); add('wb', '허리단 폭', -W * .7, wb, (x, y) => { G.wb = f1(clamp(y, 2.4, 7)); }, () => r5(G.wb)); }
  P.G.lines.forEach((l, i) => { if (l.side < 2 && l.side !== side) return; const y = l.dir === 'h' ? T - l.at : zc - 26, c = mid(P, y); add('ln' + i, '봉제선', l.dir === 'h' ? c : c + l.at, T - y, (x, y_) => { G.lines[i].at = l.dir === 'h' ? r5(clamp(y_, 8, T - yh - P.hemW - 1)) : r5(clamp(abs(x) - c, -8, 8)); }, () => G.lines[i].at); });
}
export function panesP(h) {
  const { el, pane, ctl, head, chips, slide, select, color, say, draw, set, sl, pickSew, sizeChips, change, KIND, ui, S, P_, item, plan } = h, yn = (b, n, k, v = 1) => chips(b, n, [[v, '있음'], [0, '없음']], () => P_()[k], x => set(k, x)), tone = (b, n, k) => color(b, n, () => S().mats[k].c, c => { S().mats[k].c = c; change(); });
  return {
    wcut: () => {
      const G = P_(), P = plan(), L = limitsP(G, P), b = ctl(); chips(b, '모양', Object.entries(CUTS), () => G.cut, v => { Object.assign(G, { cut: v, waist: 0, hemW: 0, size: 0 }); if (v === 'jogger') G.len = max(G.len, 92); if (G.mann && G.len > 80 && legLen(G)) G.len = clamp(legLen(G), ...limitsP(G, plan()).len); change(); }); sizeChips(b);
      sl(b, '총장', 'len', ...L.len, .5); slide(b, '허리 단면', ...L.waist, .5, () => G.waist || round((P?.W || 20) * 2), v => set('waist', v), 'cm'); if (P && !P.rb) slide(b, '밑단 통', ...L.hemW, .5, () => G.hemW || r5(P.hem0), v => set('hemW', v), 'cm'); sl(b, '허리단 폭', 'wb', 2.4, 7, .1);
    },
    wsew: () => {
      const G = P_(), P = plan(), b = ctl(); pickSew(b, '허리단', 'wbStitch'); pickSew(b, '밑위·요크', 'seatStitch'); pickSew(b, '앞뒤 주머니', 'pocketStitch'); pickSew(b, '옆선', 'sideStitch'); pickSew(b, '안솔기', 'inStitch'); if (!P?.rb && !G.roll) { pickSew(b, '밑단', 'hemStitch'); sl(b, '밑단 접은 폭', 'hem', .8, 6, .1); } tone(b, '실 색', 'thread');
      head('절개'); const c = ctl(); yn(c, '앞트임', 'fly'); yn(c, '뒤 요크', 'yoke');
      head('봉제선 더하기'); const w = el(pane, 'div', 'xChips x3dShapes'); for (const [n, l] of [['무릎 가로선', { dir: 'h', at: 58, side: 0, sew: 'double' }], ['다리 세로선', { dir: 'v', at: 0, side: 0, sew: 'none' }]]) { const x = el(w, 'button', '', '+ ' + n); x.type = 'button'; x.onclick = () => { if (G.lines.length > 7) return say('봉제선은 8개까지 넣을 수 있어요'); G.lines.push({ ...l, side: ui.side }); change(); draw(); }; }
      G.lines.forEach((l, i) => { const d = el(pane, 'div', 'xWearItem'), t = el(d, 'div', 'top'); el(t, 'b', '', `${l.dir === 'h' ? '가로선' : '세로선'} ${i + 1}`); const x = el(t, 'button', 'xReset', '빼기'); x.type = 'button'; x.onclick = () => { G.lines.splice(i, 1); change(); draw(); }; const q = el(d, 'div', 'xCtl'); slide(q, l.dir === 'h' ? '허리에서' : '다리 가운데에서', l.dir === 'h' ? 8 : -8, l.dir === 'h' ? 98 : 8, .5, () => l.at, v => { l.at = v; change(); }, 'cm'); select(q, '박음질', KIND, () => l.sew, v => { l.sew = v; change(); }); chips(q, '자리', [[0, '앞'], [1, '뒤'], [2, '둘 다']], () => l.side, v => { l.side = v; change(); }); });
    },
    wtrim: () => {
      const G = P_(), P = plan(), b = ctl(); chips(b, '앞주머니', [['none', '없음'], ['scoop', '둥근'], ['slant', '사선']], () => G.front, v => set('front', v)); chips(b, '뒷주머니', [['none', '없음'], ['patch', '덧댐'], ['welt', '입술']], () => G.back, v => set('back', v)); chips(b, '옆 큰 주머니', [[1, '있음'], [0, '없음']], () => G.cargo, v => { if (v && G.len < 66) return say('총장이 66cm 이상일 때 달 수 있어요'); set('cargo', v); }); if (G.back !== 'none' || G.cargo) tone(b, '주머니 색', 'pocket'); if (G.front !== 'none') tone(b, '앞주머니 안쪽', 'bag');
      head('허리'); const c = ctl(); yn(c, '벨트 고리', 'loops'); yn(c, '조임끈', 'cord'); yn(c, '고무줄 주름', 'elastic'); if (G.cord) tone(c, '끈 색', 'cord'); if (G.fly) sl(c, '단추 지름', 'btn', 1, 2.4, .05); yn(c, '징', 'rivet'); if (G.fly || G.rivet || G.cord) tone(c, '단추·징 색', 'button'); yn(c, '뒤 가죽 라벨', 'badge'); if (G.badge) tone(c, '가죽 색', 'badge'); yn(c, '안쪽 상표', 'tag');
      head('마감'); const d = ctl(); if (!P?.rb) { yn(d, '밑단 롤업', 'roll'); if (G.roll) tone(d, '접힌 안쪽', 'inside'); } else tone(d, '시보리 색', 'rib'); slide(d, '물빠짐', 0, 100, 5, () => round(G.fade * 100), v => set('fade', v / 100), '%');
    },
  };
}
