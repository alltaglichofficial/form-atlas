// 이미지 프레임: 사진을 감싸는 우표·콜라주·에디토리얼 레이아웃
import { canvas, cover, duotone, mono, grain, rng } from './photos.js';
import { MORE_FRAMES, MORE_CONTROLS, renderMore } from './frames-more.js';
import { FRAMES3, CONTROLS3, render3 } from './frames3.js';
import { FRAMES4, CONTROLS4, render4 } from './frames4.js';

const PAPER = '#efe9dc';
function paper(g, W, H, col = PAPER, seed = 3) {
  g.fillStyle = col; g.fillRect(0, 0, W, H); const r = rng(seed);
  for (let i = 0; i < W * H / 900; i++) { g.fillStyle = `rgba(60,45,30,${r() * .35})`; g.fillRect(r() * W, r() * H, r() * 1.6 + .4, r() * 1.6 + .4); }
}
// 톱니(구멍) 우표 가장자리 마스크
function perforated(w, h, hole, inset = 0) {
  const c = canvas(Math.ceil(w), Math.ceil(h)), g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-out';
  const along = (len, fn) => { const n = Math.max(2, Math.round(len / (hole * 2.6))), st = len / n; for (let i = 0; i <= n; i++) fn(i * st); };
  g.beginPath(); along(w, x => { g.moveTo(x + hole, inset); g.arc(x, inset, hole, 0, Math.PI * 2); g.moveTo(x + hole, h - inset); g.arc(x, h - inset, hole, 0, Math.PI * 2); });
  along(h, y => { g.moveTo(inset + hole, y); g.arc(inset, y, hole, 0, Math.PI * 2); g.moveTo(w - inset + hole, y); g.arc(w - inset, y, hole, 0, Math.PI * 2); }); g.fill(); return c;
}
// 볼록한 물결(스캘럽) 우표 모양 경로
function scallop(g, x, y, w, h, b) {
  g.beginPath(); g.rect(x, y, w, h);
  const along = (len, fn) => { const n = Math.max(2, Math.round(len / (b * 2.2))), st = len / n; for (let i = 0; i < n; i++) fn(st * (i + .5), st); };
  along(w, (t, st) => { g.moveTo(x + t + st * .5, y); g.arc(x + t, y, st * .5, 0, Math.PI * 2); g.moveTo(x + t + st * .5, y + h); g.arc(x + t, y + h, st * .5, 0, Math.PI * 2); });
  along(h, (t, st) => { g.moveTo(x + st * .5, y + t); g.arc(x, y + t, st * .5, 0, Math.PI * 2); g.moveTo(x + w + st * .5, y + t); g.arc(x + w, y + t, st * .5, 0, Math.PI * 2); });
}
function stamp(g, img, x, y, w, h, hole, label, labelCol = '#fff') {
  const s = canvas(Math.ceil(w), Math.ceil(h)), q = s.getContext('2d'); cover(q, img, 0, 0, w, h);
  if (label) { q.fillStyle = labelCol; q.font = `600 ${Math.max(9, w * .028)}px system-ui,sans-serif`; q.textAlign = 'right'; label.split('\n').forEach((t, i) => q.fillText(t, w - w * .05, h * .1 + i * w * .034)); }
  q.globalCompositeOperation = 'destination-in'; q.drawImage(perforated(w, h, hole), 0, 0); g.drawImage(s, x, y);
}
function shadowed(g, fn, blur = 24, oy = 10, a = .28) { g.save(); g.shadowColor = `rgba(20,14,8,${a})`; g.shadowBlur = blur; g.shadowOffsetY = oy; fn(); g.restore(); }
function mono11(g, t, x, y, size, col = '#222', align = 'left') { g.fillStyle = col; g.font = `500 ${size}px "IBM Plex Mono",ui-monospace,Consolas,monospace`; g.textAlign = align; g.fillText(t, x, y); }

export const FRAMES = [
  { id: 'stamp', ko: '우표 프레임', en: 'Perforated Stamp', desc: '구멍 뚫린 톱니 가장자리로 사진을 우표처럼 잘라요. 검정 배경 위에 한 장을 크게 둡니다.', ratio: [4, 5], photos: ['coast'], def: { hole: 100, size: 100, label: 1 } },
  { id: 'duo', ko: '듀오톤 우표', en: 'Duotone Stamp', desc: '사진을 두 가지 색으로만 다시 칠한 우표. 영상처럼 장을 넘기며 시리즈로 쓰기 좋아요.', ratio: [4, 5], photos: ['blinds'], def: { hole: 100, size: 100, label: 1 }, colors: { dark: '#1d4a2a', light: '#dbe95c' } },
  { id: 'pair', ko: '우표 두 장', en: 'Stamp Pair · Color & Mono', desc: '같은 사진을 컬러와 거친 흑백 두 장의 우표로 위아래에 겹쳐 둡니다.', ratio: [4, 5], photos: ['wall'], def: { hole: 100, size: 100, noise: 100 } },
  { id: 'cut', ko: '우표 컷아웃', en: 'Stamp Cut-out Swap', desc: '종이에 우표 모양 창을 뚫어 사진을 보여주고, 아래에서는 같은 자리를 종이 조각으로 덮어 서로 바꿔 끼운 구성.', ratio: [3, 4], photos: ['wall'], def: { bump: 100, size: 100, split: 50 } },
  { id: 'window', ko: '창문 콜라주', en: 'Window Inset Collage', desc: '배경을 두 장의 사진으로 반씩 나누고, 가운데 두 개의 창에 다른 장면을 끼워 이어 붙여요.', ratio: [4, 5], photos: ['@plants', 'night', 'field', 'leaves'], def: { size: 100, gap: 0, y: 50 } },
  { id: 'archive', ko: '아카이브 에디토리얼', en: 'Reference Archive Layout', desc: '위는 여백과 고정폭 글자, 아래는 풍경. 경계에 흰 테두리 사진을 걸쳐 둡니다.', ratio: [4, 5], photos: ['field', 'wall'], def: { size: 100, seam: 50, text: 1 } },
  { id: 'polaroid', ko: '폴라로이드 스택', en: 'Instant Photo Stack', desc: '두꺼운 아래 여백의 즉석 사진 세 장을 비스듬히 겹쳐요.', ratio: [4, 5], photos: ['@cat', 'field', '@shelf'], def: { spread: 100, tilt: 100, size: 100 } },
  { id: 'film', ko: '필름 스트립', en: '35mm Film Strip', desc: '양쪽 타공과 프레임 번호가 있는 필름에 세 장면을 이어 둡니다.', ratio: [4, 5], photos: ['night', '@fox', 'field'], def: { tilt: 100, size: 100, warm: 50 } },
  { id: 'arch', ko: '아치 창', en: 'Arch Window Crop', desc: '위가 둥근 아치 모양으로 사진을 잘라 종이 위에 놓고 작은 캡션을 답니다.', ratio: [4, 5], photos: ['field'], def: { size: 100, round: 100, text: 1 } },
  { id: 'torn', ko: '찢어진 종이 창', en: 'Torn Paper Window', desc: '종이를 거칠게 찢어 낸 틈으로 사진이 드러나요. 찢긴 단면의 흰 섬유까지 그립니다.', ratio: [4, 5], photos: ['wall'], def: { size: 100, rough: 100, tilt: 100 } },
  { id: 'contact', ko: '컨택트 시트', en: 'Contact Sheet', desc: '필름을 한 장에 밀착 인화한 시트. 고른 컷에 빨간 마커로 동그라미를 칩니다.', ratio: [4, 5], photos: ['@magpie', '@cat', '@farm', '@fox', '@shelf', '@plants'], def: { cols: 3, pick: 5, mark: 1 } },
  { id: 'slices', ko: '슬라이스 시프트', en: 'Sliced Shift', desc: '사진을 세로 띠로 잘라 위아래로 엇갈려 밀어 둡니다.', ratio: [4, 5], photos: ['coast'], def: { count: 7, shift: 100, size: 100 } },
  { id: 'ring', ko: '원형 렌즈 · 링 문자', en: 'Round Lens with Ring Type', desc: '사진을 원으로 잘라 가운데 두고 둘레에 문장을 돌려 적어요.', ratio: [4, 5], photos: ['night'], def: { size: 100, ring: 100, text: 1 } },
  ...MORE_FRAMES, ...FRAMES3, ...FRAMES4,
];
export const FRAME_CONTROLS = {
  hole: ['톱니 크기', 40, 220, '%'], size: ['사진 크기', 50, 140, '%'], label: ['작은 글씨', 0, 1, ''], noise: ['흑백 거칠기', 0, 200, '%'], bump: ['물결 크기', 40, 220, '%'], split: ['종이 높이', 30, 70, '%'],
  gap: ['창 사이 간격', 0, 60, 'px'], y: ['창 높이', 25, 75, '%'], seam: ['경계 높이', 30, 70, '%'], text: ['글자', 0, 1, ''], spread: ['벌어짐', 0, 200, '%'], tilt: ['기울기', 0, 200, '%'],
  warm: ['색 온도', 0, 100, '%'], round: ['둥글기', 0, 100, '%'], rough: ['찢긴 거칠기', 20, 220, '%'], cols: ['열 수', 2, 4, '개'], pick: ['표시한 컷', 1, 12, '번'], mark: ['마커', 0, 1, ''], count: ['띠 개수', 3, 14, '개'], shift: ['엇갈림', 0, 220, '%'], ring: ['링 굵기', 40, 200, '%'], ...MORE_CONTROLS, ...CONTROLS3, ...CONTROLS4,
};

export function renderFrame(f, imgs, p, W, H, extra = {}) {
  p = { ...f.def, ...p }; const c = canvas(W, H), g = c.getContext('2d'), u = W / 720, pic = i => imgs[i % imgs.length], k = p.size / 100;
  const col = { ...(f.colors || {}), ...extra.colors };
  if (render3(f, pic, p, W, H, col, g) || render4(f, pic, p, W, H, col, g)) return c;
  switch (f.id) {
    case 'stamp': case 'duo': {
      g.fillStyle = '#050505'; g.fillRect(0, 0, W, H);
      const w = W * .8 * k, h = w * .64, im = f.id === 'duo' ? duotone(pic(0), col.dark, col.light) : pic(0);
      stamp(g, im, (W - w) / 2, (H - h) / 2, w, h, 6 * u * p.hole / 100, p.label ? 'Postage Stamp\n2026 · No.07' : '', f.id === 'duo' ? col.light : '#fff');
      break;
    }
    case 'pair': {
      g.fillStyle = '#050505'; g.fillRect(0, 0, W, H);
      const w = W * .8 * k, h = w * .56, x = (W - w) / 2, gap = 16 * u, y0 = (H - h * 2 - gap) / 2, hole = 6 * u * p.hole / 100;
      stamp(g, pic(0), x, y0, w, h, hole);
      const m = mono(pic(0), 1.35, 70 * p.noise / 100); stamp(g, grain(m, 30 * p.noise / 100, 11), x, y0 + h + gap, w, h, hole);
      break;
    }
    case 'cut': {
      const sy = H * p.split / 100; cover(g, pic(0), 0, 0, W, H, .5, .7);
      const pc = canvas(W, sy), q = pc.getContext('2d'); paper(q, W, sy, '#efe8dc');
      const w = W * .32 * k, h = w * .76, b = 9 * u * p.bump / 100, x = W * .34, y = sy * .32;
      q.globalCompositeOperation = 'destination-out'; q.fillStyle = '#000'; scallop(q, x, y, w, h, b); q.fill(); g.drawImage(pc, 0, 0);
      g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = u; g.beginPath(); g.moveTo(0, sy); g.lineTo(W, sy); g.stroke();
      const pp = canvas(W, H), r = pp.getContext('2d'); paper(r, W, H, '#f1ebdf', 9); r.globalCompositeOperation = 'destination-in'; r.fillStyle = '#000'; scallop(r, x + w * .04, sy + (H - sy) * .45, w, h, b); r.fill();
      shadowed(g, () => g.drawImage(pp, 0, 0), 10 * u, 3 * u, .3);
      break;
    }
    case 'window': {
      const hw = W / 2; cover(g, pic(0), 0, 0, hw, H, .3, .5); cover(g, pic(1), hw, 0, hw, H, .7, .5);
      const s = W * .4 * k, gap = p.gap * u, y = H * p.y / 100 - s / 2;
      cover(g, pic(2), hw - s - gap / 2, y, s, s, .45, .6); cover(g, pic(3), hw + gap / 2, y, s, s, .5, .4);
      break;
    }
    case 'archive': {
      const sy = H * p.seam / 100; g.fillStyle = '#f1f0ec'; g.fillRect(0, 0, W, H); cover(g, pic(0), 0, sy, W, H - sy, .5, .3);
      if (p.text) { mono11(g, 'REFERENCE IMAGE ARCHIVES', 22 * u, 34 * u, 15 * u); mono11(g, 'JULY 21', W - 22 * u, 34 * u, 15 * u, '#222', 'right');
        ['What design is made of:', 'nature, coincidence, and', 'the thought that ties', 'them together'].forEach((t, i) => mono11(g, t, W * .705, sy - 82 * u + i * 17 * u, 13 * u)); }
      const w = W * .34 * k, h = w * .98, x = W * .33, y = sy - h * .5, bd = 8 * u;
      shadowed(g, () => { g.fillStyle = '#fafaf7'; g.fillRect(x - bd, y - bd, w + bd * 2, h + bd * 2); }, 6 * u, 2 * u, .18); cover(g, pic(1), x, y, w, h);
      break;
    }
    case 'polaroid': {
      paper(g, W, H, '#ddd6c8'); const s = W * .44 * k;
      [[-.11, -1, .2], [.08, 1, .05], [-.02, 0, -.12]].forEach(([a, dx, dy], i) => {
        g.save(); g.translate(W / 2 + dx * W * .16 * p.spread / 100, H * .5 + dy * H * p.spread / 100); g.rotate(a * p.tilt / 100);
        shadowed(g, () => { g.fillStyle = '#fbfaf6'; g.fillRect(-s / 2 - s * .06, -s / 2 - s * .06, s * 1.12, s * 1.36); }, 22 * u, 10 * u, .32);
        cover(g, pic(i), -s / 2, -s / 2, s, s); g.fillStyle = 'rgba(0,0,0,.06)'; g.fillRect(-s / 2, -s / 2, s, s * .02);
        g.font = `italic ${15 * u}px Georgia,serif`; g.fillStyle = '#4a443c'; g.textAlign = 'center'; g.fillText(['summer, 07', 'the coast', 'still water'][i], 0, s / 2 + s * .17); g.restore();
      });
      break;
    }
    case 'film': {
      paper(g, W, H, '#e9e3d6'); g.save(); g.translate(W / 2, H / 2); g.rotate(-.06 * p.tilt / 100);
      const fw = W * .62 * k, fh = fw * .68, sw = fw * 1.24, sh = fh * 3 + fh * .26;
      shadowed(g, () => { g.fillStyle = '#1a1512'; g.fillRect(-sw / 2, -sh / 2, sw, sh); }, 30 * u, 14 * u, .35);
      const holeW = sw * .045, holeH = holeW * .7;
      for (let yy = -sh / 2 + holeH; yy < sh / 2 - holeH; yy += holeH * 2.1) for (const xx of [-sw / 2 + sw * .04, sw / 2 - sw * .04 - holeW]) { g.fillStyle = '#e9e3d6'; g.beginPath(); g.roundRect(xx, yy, holeW, holeH, holeH * .25); g.fill(); }
      for (let i = 0; i < 3; i++) { const y = -sh / 2 + fh * .13 + i * (fh + fh * .06); cover(g, pic(i), -fw / 2, y, fw, fh);
        const w8 = p.warm / 100; g.fillStyle = `rgba(255,${150 + w8 * 40},60,${w8 * .14})`; g.fillRect(-fw / 2, y, fw, fh);
        g.save(); g.translate(sw / 2 - sw * .015, y + fh / 2); g.rotate(Math.PI / 2); g.font = `600 ${11 * u}px ui-monospace,Consolas,monospace`; g.fillStyle = '#e8a33c'; g.textAlign = 'center'; g.fillText(`${12 + i}  ▸  ${12 + i}A`, 0, 0); g.restore(); }
      g.save(); g.rotate(-Math.PI / 2); g.font = `600 ${11 * u}px ui-monospace,Consolas,monospace`; g.fillStyle = '#e8a33c'; g.textAlign = 'center'; g.fillText('SAFETY FILM 400', 0, -sw / 2 + sw * .022); g.restore();
      g.restore(); break;
    }
    case 'arch': {
      paper(g, W, H, '#e8e0d0'); const w = W * .56 * k, h = w * 1.34, x = (W - w) / 2, y = H * .13, rr = w / 2 * p.round / 100;
      const path = () => { g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + rr); g.arcTo(x, y, x + rr, y, rr); g.lineTo(x + w - rr, y); g.arcTo(x + w, y, x + w, y + rr, rr); g.lineTo(x + w, y + h); g.closePath(); };
      shadowed(g, () => { path(); g.fillStyle = '#000'; g.fill(); }, 30 * u, 12 * u, .22); g.save(); path(); g.clip(); cover(g, pic(0), x, y, w, h, .5, .4); g.restore();
      if (p.text) { g.fillStyle = '#3d362e'; g.font = `italic ${30 * u}px Georgia,serif`; g.textAlign = 'center'; g.fillText('Quiet Fields', W / 2, y + h + 50 * u); mono11(g, 'PLATE 04  —  FIELD STUDY', W / 2, y + h + 76 * u, 11 * u, '#6d6356', 'center'); }
      break;
    }
    case 'torn': {
      cover(g, pic(0), 0, 0, W, H); const r = rng(5), rough = p.rough / 100, w = W * .62 * k, h = w * .8, cx = W / 2, cy = H / 2;
      const pts = []; const N = 120; for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, ex = Math.cos(a), ey = Math.sin(a), sq = 1 / Math.max(Math.abs(ex) / (w / 2), Math.abs(ey) / (h / 2)); const j = 1 + (r() - .5) * .09 * rough; pts.push([cx + ex * sq * j, cy + ey * sq * j]); }
      const pc = canvas(W, H), q = pc.getContext('2d'); paper(q, W, H, '#ece5d7', 4);
      const hole = (grow) => { q.beginPath(); pts.forEach(([x, y], i) => { const dx = x - cx, dy = y - cy; i ? q.lineTo(cx + dx * grow, cy + dy * grow) : q.moveTo(cx + dx * grow, cy + dy * grow); }); q.closePath(); };
      q.save(); q.translate(cx, cy); q.rotate(.02 * p.tilt / 100); q.translate(-cx, -cy);
      q.globalCompositeOperation = 'destination-out'; q.fillStyle = '#000'; hole(1); q.fill(); q.restore();
      shadowed(g, () => g.drawImage(pc, 0, 0), 14 * u, 4 * u, .45);
      // 찢긴 단면의 흰 섬유
      g.save(); g.translate(cx, cy); g.rotate(.02 * p.tilt / 100); g.translate(-cx, -cy); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 2.4 * u; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.stroke(); g.restore();
      break;
    }
    case 'contact': {
      g.fillStyle = '#f4f2ee'; g.fillRect(0, 0, W, H); const cols = p.cols | 0, pad = 34 * u, gw = (W - pad * 2), cw = gw / cols, ch = cw * .72, rows = Math.max(1, Math.floor((H - pad * 2.6) / (ch + 22 * u)));
      g.fillStyle = '#171513'; g.fillRect(pad - 8 * u, pad + 16 * u, gw + 16 * u, rows * (ch + 22 * u) + 6 * u);
      let n = 0; for (let rI = 0; rI < rows; rI++) for (let cI = 0; cI < cols; cI++, n++) { const x = pad + cI * cw + 4 * u, y = pad + 24 * u + rI * (ch + 22 * u); cover(g, pic(n), x, y, cw - 8 * u, ch, (n * .17) % 1, .5);
        mono11(g, String(n + 1).padStart(2, '0') + 'A', x, y + ch + 14 * u, 10 * u, '#e8a33c');
        if (p.mark && n + 1 === (p.pick | 0)) { g.strokeStyle = '#e0312b'; g.lineWidth = 4 * u; g.beginPath(); g.ellipse(x + cw / 2 - 4 * u, y + ch / 2, cw * .56, ch * .62, -.06, .2, Math.PI * 2.1); g.stroke(); } }
      mono11(g, 'ROLL 07 · CONTACT', pad, pad, 13 * u); mono11(g, 'SELECT ' + String(p.pick | 0).padStart(2, '0') + 'A', W - pad, pad, 13 * u, '#e0312b', 'right');
      break;
    }
    case 'slices': {
      paper(g, W, H, '#ece6da'); const n = p.count | 0, w = W * .7 * k, h = w * 1.15, x0 = (W - w) / 2, y0 = (H - h) / 2, sw = w / n, src = canvas(Math.round(w), Math.round(h)); cover(src.getContext('2d'), pic(0), 0, 0, w, h);
      for (let i = 0; i < n; i++) { const off = (i % 2 ? 1 : -1) * (i * 7 % 23 + 10) * u * p.shift / 100; shadowed(g, () => g.drawImage(src, i * sw, 0, sw, h, x0 + i * sw, y0 + off, sw - 1, h), 10 * u, 4 * u, .18); }
      break;
    }
    case 'ring': {
      g.fillStyle = '#0d1424'; g.fillRect(0, 0, W, H); const R = W * .3 * k; g.save(); g.beginPath(); g.arc(W / 2, H / 2, R, 0, Math.PI * 2); g.clip(); cover(g, pic(0), W / 2 - R, H / 2 - R, R * 2, R * 2); g.restore();
      g.strokeStyle = 'rgba(240,235,225,.9)'; g.lineWidth = 1.4 * u * p.ring / 100; g.beginPath(); g.arc(W / 2, H / 2, R + 12 * u, 0, Math.PI * 2); g.stroke();
      if (p.text) { const t = 'LIGHT ON WATER · AN ARCHIVE OF QUIET HOURS · ', ch = t.length * 2, rr = R + 34 * u; g.fillStyle = '#efe9dc'; g.font = `500 ${15 * u * p.ring / 100}px ui-monospace,Consolas,monospace`; g.textAlign = 'center';
        for (let i = 0; i < ch; i++) { const a = i / ch * Math.PI * 2 - Math.PI / 2; g.save(); g.translate(W / 2 + Math.cos(a) * rr, H / 2 + Math.sin(a) * rr); g.rotate(a + Math.PI / 2); g.fillText((t + t)[i], 0, 0); g.restore(); } }
      break;
    }
    default: renderMore(f, pic, p, W, H, col, g);
  }
  return c;
}
// 프레임만 투명 PNG로 (사진 자리 비움): 우표·아치·원형처럼 사진을 감싸는 형태만 지원
export function frameMask(f, p, W, H) {
  const white = canvas(16, 16), wg = white.getContext('2d'); wg.fillStyle = '#fff'; wg.fillRect(0, 0, 16, 16);
  return renderFrame(f, [white], p, W, H);
}
