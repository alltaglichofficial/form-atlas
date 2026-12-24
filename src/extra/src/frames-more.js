// 이미지 프레임 추가분: 잡지·인생네컷·목업·오려내기 등. frames.js가 불러 씁니다.
import { canvas, cover, rng } from './photos.js';

const SANS = 'system-ui,"Apple SD Gothic Neo","Malgun Gothic",sans-serif', MONO = '"IBM Plex Mono",ui-monospace,Consolas,monospace';
function text(g, t, x, y, size, col, font = SANS, weight = 500, align = 'left', max) { g.fillStyle = col; g.font = `${weight} ${size}px ${font}`; g.textAlign = align; max ? g.fillText(t, x, y, max) : g.fillText(t, x, y); }
function shade(g, blur, oy, a, fn) { g.save(); g.shadowColor = `rgba(18,14,10,${a})`; g.shadowBlur = blur; g.shadowOffsetY = oy; fn(); g.restore(); }
function sheet(g, W, H, col, seed = 3) { g.fillStyle = col; g.fillRect(0, 0, W, H); const r = rng(seed); for (let i = 0; i < W * H / 1100; i++) { g.fillStyle = `rgba(60,45,30,${r() * .22})`; g.fillRect(r() * W, r() * H, r() * 1.5 + .4, r() * 1.5 + .4); } }
function clipPic(g, path, img, x, y, w, h, fx = .5, fy = .5) { g.save(); path(); g.clip(); cover(g, img, x, y, w, h, fx, fy); g.restore(); }
function wall(g, W, H, a, b) { const l = g.createLinearGradient(0, 0, W, H); l.addColorStop(0, a); l.addColorStop(1, b); g.fillStyle = l; g.fillRect(0, 0, W, H); }

// 오려내기 모양: 하트·별·꽃·구름·육각
function shapePath(g, kind, cx, cy, r) {
  g.beginPath();
  if (kind === 0) { g.moveTo(cx, cy + r * .92); g.bezierCurveTo(cx - r * 1.55, cy - r * .02, cx - r * .95, cy - r * 1.12, cx, cy - r * .42); g.bezierCurveTo(cx + r * .95, cy - r * 1.12, cx + r * 1.55, cy - r * .02, cx, cy + r * .92); }
  else if (kind === 1) for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = r * (i % 2 ? .5 : 1.06); g.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); }
  else if (kind === 2) { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, x = cx + Math.cos(a) * r * .62, y = cy + Math.sin(a) * r * .62; g.moveTo(x + r * .38, y); g.arc(x, y, r * .38, 0, Math.PI * 2); } g.moveTo(cx + r * .68, cy); g.arc(cx, cy, r * .68, 0, Math.PI * 2); }
  else if (kind === 3) { for (const [x, y, q] of [[-.62, .2, .4], [-.2, -.24, .5], [.36, -.1, .44], [.74, .24, .34]]) { g.moveTo(cx + x * r + q * r, cy + y * r); g.arc(cx + x * r, cy + y * r, q * r, 0, Math.PI * 2); } g.rect(cx - r * .62, cy, r * 1.36, r * .58); }
  else for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 - Math.PI / 2; g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
  g.closePath();
}
// 직소 조각 한 칸의 외곽선 (돌기 방향은 이웃과 맞물림)
function jigsaw(g, x, y, s, t) {
  const side = (x0, y0, x1, y1, d) => { const dx = x1 - x0, dy = y1 - y0, nx = dy, ny = -dx, P = (a, b) => [x0 + dx * a + nx * b * d, y0 + dy * a + ny * b * d];
    if (!d) return g.lineTo(x1, y1); g.lineTo(...P(.38, 0)); g.bezierCurveTo(...P(.44, .02), ...P(.33, .1), ...P(.34, .15)); g.bezierCurveTo(...P(.36, .27), ...P(.64, .27), ...P(.66, .15)); g.bezierCurveTo(...P(.67, .1), ...P(.56, .02), ...P(.62, 0)); g.lineTo(x1, y1); };
  g.beginPath(); g.moveTo(x, y); side(x, y, x + s, y, t[0]); side(x + s, y, x + s, y + s, t[1]); side(x + s, y + s, x, y + s, t[2]); side(x, y + s, x, y, t[3]); g.closePath();
}
function barcode(g, x, y, w, h, seed = 9) { const r = rng(seed); g.fillStyle = '#111'; for (let k = 0; k < w;) { const b = (1 + Math.floor(r() * 3)) * w / 90; g.fillRect(x + k, y, b, h); k += b + (1 + Math.floor(r() * 3)) * w / 90; } }

export const MORE_FRAMES = [
  { id: 'booth', group: '인화·필름', ko: '네 컷 사진', en: 'Photo Booth Strip', desc: '즉석 사진관처럼 네 장을 세로로 이은 띠. 두 줄을 겹쳐 놓고 띠 색을 바꿀 수 있어요.', ratio: [4, 5], photos: ['night', 'coast', 'field', 'leaves'], def: { size: 100, tilt: 100, double: 1 }, colors: { dark: '#17181d', light: '#e6dcc4' } },
  { id: 'medium', group: '인화·필름', ko: '중형 필름 테두리', en: 'Medium Format Border', desc: '6×7 필름을 테두리째 인화한 모습. 거친 검은 가장자리와 필름 이름, 홈 자국이 남아요.', ratio: [4, 5], photos: ['field'], def: { size: 100, rough: 100, text: 1 } },
  { id: 'album', group: '인화·필름', ko: '앨범 한 쪽', en: 'Photo Album Page', desc: '검은 앨범 종이에 모서리 홀더로 사진을 끼우고 흰 펜으로 메모를 남겨요.', ratio: [4, 5], photos: ['@cat', '@shelf', '@magpie'], def: { size: 100, tilt: 100, text: 1 } },
  { id: 'line', group: '인화·필름', ko: '집게 빨랫줄', en: 'Clothesline Prints', desc: '줄에 나무 집게로 매단 인화 사진. 줄이 사진 무게만큼 처져요.', ratio: [4, 5], photos: ['leaves', '@fox', 'night', '@plants', 'field'], def: { size: 100, tilt: 100, sag: 50 } },
  { id: 'tape', group: '콜라주', ko: '마스킹 테이프', en: 'Masking Tape Notes', desc: '모눈종이 위에 반투명 테이프로 사진 두 장을 붙인 스크랩.', ratio: [4, 5], photos: ['field', 'coast'], def: { size: 100, tilt: 100, tape: 100 }, colors: { dark: '#e46a4e', light: '#f6cf5b' } },
  { id: 'tiles', group: '콜라주', ko: '색 타일 격자', en: 'Color Block Grid', desc: '사진과 색 면을 바둑판처럼 번갈아 놓아요. 칸 수와 간격을 바꿀 수 있습니다.', ratio: [4, 5], photos: ['wall', '@cat', 'night', 'field', 'leaves', 'blinds'], def: { cols: 3, gap: 0, round: 0 }, colors: { dark: '#1f5a63', light: '#efc79a' } },
  { id: 'puzzle', group: '콜라주', ko: '직소 퍼즐', en: 'Jigsaw Pieces', desc: '사진을 맞물리는 퍼즐 조각으로 나누고, 몇 조각은 옆으로 빼 둡니다.', ratio: [4, 5], photos: ['@cat'], def: { cols: 3, loose: 100, size: 100 } },
  { id: 'blur', group: '크롭', ko: '흐린 배경 맞춤', en: 'Blurred Backdrop Fit', desc: '가로 사진을 자르지 않고 피드 비율에 맞춰요. 남는 자리는 같은 사진을 흐리게 채웁니다.', ratio: [4, 5], photos: ['coast'], def: { size: 100, blur: 50, dim: 25, round: 0 } },
  { id: 'shape', group: '크롭', ko: '모양 오려내기', en: 'Shape Cut-out', desc: '하트·별·꽃·구름·육각 모양으로 사진을 오려 스티커처럼 흰 테두리를 둘러요.', ratio: [4, 5], photos: ['@magpie'], def: { shape: 3, size: 100, edge: 100 }, colors: { dark: '#ff7a59', light: '#ffd9c7' } },
  { id: 'letter', group: '크롭', ko: '글자 속 사진', en: 'Photo in Letters', desc: '화면을 가득 채운 두꺼운 글자 안으로 사진이 비쳐 보여요. 글자 묶음을 고를 수 있어요.', ratio: [4, 5], photos: ['night'], def: { word: 1, size: 100, text: 1 }, colors: { dark: '#1b1c1f', light: '#f3efe6' } },
  { id: 'brush', group: '크롭', ko: '붓질 마스크', en: 'Brush Stroke Mask', desc: '마른 붓으로 몇 번 쓸어낸 자리에만 사진이 나타나요. 획 수와 붓결을 바꿀 수 있습니다.', ratio: [4, 5], photos: ['leaves'], def: { stroke: 5, rough: 100, size: 100 } },
  { id: 'gallery', group: '목업', ko: '벽에 건 액자', en: 'Framed on the Wall', desc: '나무 액자와 흰 매트, 창으로 들어온 빛까지 더한 전시 목업.', ratio: [4, 5], photos: ['@fox'], def: { size: 100, mat: 100, glow: 60 }, colors: { dark: '#6b4a30', light: '#ddd8cf' } },
  { id: 'phone', group: '목업', ko: '휴대폰 화면', en: 'Phone Mockup', desc: '사진을 휴대폰 잠금 화면처럼 넣은 목업. 시계와 날짜는 켜고 끌 수 있어요.', ratio: [4, 5], photos: ['night'], def: { size: 100, tilt: 0, text: 1 }, colors: { dark: '#3f7f7c', light: '#f1d9b4' } },
  { id: 'browser', group: '목업', ko: '브라우저 창', en: 'Browser Window', desc: '사진이나 화면 캡처를 웹 브라우저 창에 넣어요. 포트폴리오 소개 그림에 맞습니다.', ratio: [4, 5], photos: ['wall'], def: { size: 100, round: 50, glow: 60 }, colors: { dark: '#ff8a5c', light: '#2f6f6a' } },
  { id: 'magazine', group: '목업', ko: '잡지 표지', en: 'Magazine Cover', desc: '사진을 표지로 깔고 제호와 기사 제목, 바코드를 얹어요. 책등과 종이 그림자까지 그립니다.', ratio: [4, 5], photos: ['field'], def: { size: 100, tilt: 40, text: 1 }, colors: { dark: '#ffffff', light: '#cfc9be' } },
  { id: 'postcard', group: '우표', ko: '여행 엽서', en: 'Travel Postcard', desc: '위에는 사진 앞면, 아래에는 우표와 소인, 주소 줄이 있는 뒷면을 겹쳐 놓아요.', ratio: [4, 5], photos: ['coast', 'wall'], def: { size: 100, tilt: 100, text: 1 } },
];
export const MORE_CONTROLS = {
  double: ['두 줄', 0, 1, ''], sag: ['줄 처짐', 0, 100, '%'], tape: ['테이프 길이', 50, 180, '%'], loose: ['흩어짐', 0, 200, '%'], blur: ['배경 흐림', 5, 100, '%'], dim: ['배경 어둡게', 0, 80, '%'],
  shape: ['모양', 1, 5, '번'], edge: ['흰 테두리', 0, 200, '%'], word: ['글자 묶음', 1, 4, '번'], stroke: ['획 수', 2, 8, '개'], mat: ['매트 폭', 0, 180, '%'], glow: ['빛', 0, 100, '%'],
};

export function renderMore(f, pic, p, W, H, col, g) {
  const u = W / 720, k = p.size / 100, tl = (p.tilt ?? 100) / 100;
  switch (f.id) {
    case 'booth': {
      wall(g, W, H, col.light, col.light); const w = W * .31 * k, ph = w * .72, pad = w * .075, h = pad * 5 + ph * 4 + w * .3;
      const strip = (cx, cy, rot, from) => { g.save(); g.translate(cx, cy); g.rotate(rot * tl); shade(g, 26 * u, 12 * u, .3, () => { g.fillStyle = col.dark; g.fillRect(-w / 2, -h / 2, w, h); });
        for (let i = 0; i < 4; i++) cover(g, pic(i + from), -w / 2 + pad, -h / 2 + pad + i * (ph + pad), w - pad * 2, ph, from ? .25 : .6, .5);
        const n = parseInt(col.dark.slice(1), 16), ink = (n >> 16) + (n >> 8 & 255) + (n & 255) > 400 ? '#17181d' : '#fff';
        text(g, '오늘의 네 컷', 0, h / 2 - w * .17, w * .085, ink, SANS, 700, 'center'); text(g, '2026.09.14', 0, h / 2 - w * .07, w * .052, ink, MONO, 500, 'center'); g.restore(); };
      if (p.double) { strip(W * .3, H * .49, -.04, 0); strip(W * .7, H * .51, .04, 2); } else strip(W / 2, H / 2, -.03, 0);
      break;
    }
    case 'medium': {
      sheet(g, W, H, '#f3f1ec', 6); const w = W * .76 * k, h = w * 1.14, x = (W - w) / 2, y = (H - h) / 2 - 8 * u, r = rng(8), j = 7 * u * p.rough / 100, b = 26 * u;
      g.fillStyle = '#0d0c0c'; g.beginPath(); const run = (x0, y0, x1, y1) => { for (let i = 0; i < 70; i++) { const t = i / 70, n = (r() - .5) * j + (r() > .95 ? (r() - .3) * j * 2 : 0); g.lineTo(x0 + (x1 - x0) * t + (y1 !== y0 ? n : 0), y0 + (y1 - y0) * t + (x1 !== x0 ? n : 0)); } };
      run(x - b, y - b, x + w + b, y - b); run(x + w + b, y - b, x + w + b, y + h + b * 1.5); run(x + w + b, y + h + b * 1.5, x - b, y + h + b * 1.5); run(x - b, y + h + b * 1.5, x - b, y - b); g.closePath(); g.fill();
      g.save(); g.beginPath(); g.roundRect(x, y, w, h, 5 * u); g.clip(); cover(g, pic(0), x, y, w, h, .5, .45); g.restore();
      g.fillStyle = '#f3f1ec'; for (const t of [.12, .17, .24]) { g.beginPath(); g.moveTo(x + w * t, y - b - 8 * u); g.lineTo(x + w * t + 9 * u, y - b + 9 * u); g.lineTo(x + w * t + 18 * u, y - b - 8 * u); g.fill(); }
      if (p.text) { text(g, '▸ 7     ATLAS PRO 160     7A', x + 6 * u, y + h + 27 * u, 13 * u, '#f0b45c', MONO, 600); text(g, '6×7', x + w - 6 * u, y + h + 27 * u, 13 * u, '#f0b45c', MONO, 600, 'right'); }
      break;
    }
    case 'album': {
      sheet(g, W, H, '#1f1d1c', 12); g.strokeStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 40; i++) { g.beginPath(); g.moveTo(0, i * H / 40); g.lineTo(W, i * H / 40 + 6 * u); g.stroke(); }
      const put = (i, cx, cy, w, h, rot) => { w *= k; h *= k; g.save(); g.translate(cx, cy); g.rotate(rot * tl); const m = 9 * u; shade(g, 12 * u, 5 * u, .55, () => { g.fillStyle = '#f5f1e8'; g.fillRect(-w / 2 - m, -h / 2 - m, w + m * 2, h + m * 2); }); cover(g, pic(i), -w / 2, -h / 2, w, h);
        const c = 30 * u; for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const X = sx * (w / 2 + m + 4 * u), Y = sy * (h / 2 + m + 4 * u); g.fillStyle = '#0f0e0e'; g.beginPath(); g.moveTo(X, Y); g.lineTo(X - sx * c, Y); g.lineTo(X, Y - sy * c); g.fill(); g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = u; g.beginPath(); g.moveTo(X - sx * c, Y); g.lineTo(X, Y - sy * c); g.stroke(); } g.restore(); };
      put(0, W * .5, H * .3, W * .7, W * .45, -.012); put(1, W * .29, H * .73, W * .37, W * .46, .03); put(2, W * .72, H * .7, W * .37, W * .3, -.035);
      if (p.text) { const f1 = '"Segoe Print","Nanum Pen Script","Comic Sans MS",cursive'; g.save(); g.translate(W * .72, H * .875); g.rotate(-.04); text(g, '바람이 많이 불던 날', 0, 0, 24 * u, '#f4efe4', f1, 500, 'center'); text(g, '2026. 9. 14', 0, 32 * u, 18 * u, '#cfc8ba', f1, 500, 'center'); g.restore(); }
      break;
    }
    case 'line': {
      wall(g, W, H, '#efe6d8', '#d7c7b1'); const row = (y0, list, w) => { w *= k; const sag = 90 * u * p.sag / 100, at = t => y0 + sag * 4 * t * (1 - t); g.strokeStyle = '#6a5642'; g.lineWidth = 2.6 * u; g.beginPath(); for (let i = 0; i <= 50; i++) g.lineTo(W * i / 50, at(i / 50)); g.stroke();
        list.forEach(([im, t, rot], n) => { const h = w * 1.18; g.save(); g.translate(W * t, at(t) - 4 * u); g.rotate(rot * tl); shade(g, 18 * u, 12 * u, .26, () => { g.fillStyle = '#fffdf8'; g.fillRect(-w / 2, 0, w, h); }); cover(g, pic(im), -w * .44, w * .06, w * .88, w * .92, .3 + n * .25, .5);
          for (const s of list.length > 2 ? [0] : [-.3, .3]) { g.save(); g.translate(s * w, 0); g.fillStyle = '#c99a63'; g.beginPath(); g.roundRect(-6 * u, -17 * u, 12 * u, 44 * u, 3 * u); g.fill(); g.fillStyle = 'rgba(90,55,20,.45)'; g.fillRect(-1 * u, -17 * u, 2 * u, 44 * u); g.fillStyle = '#8f9296'; g.fillRect(-7 * u, -1 * u, 14 * u, 5 * u); g.restore(); } g.restore(); }); };
      row(H * .09, [[0, .27, .03], [1, .73, -.035]], W * .37); row(H * .56, [[2, .19, -.04], [3, .5, .02], [4, .81, .045]], W * .27);
      break;
    }
    case 'tape': {
      g.fillStyle = '#fbf8ef'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(80,120,170,.16)'; for (let i = 0; i < W; i += 24 * u) g.fillRect(i, 0, u, H); for (let i = 0; i < H; i += 24 * u) g.fillRect(0, i, W, u);
      const photo = (i, cx, cy, w, h, rot, tapes) => { w *= k; h *= k; g.save(); g.translate(cx, cy); g.rotate(rot * tl); shade(g, 16 * u, 6 * u, .25, () => { g.fillStyle = '#fff'; g.fillRect(-w / 2 - 10 * u, -h / 2 - 10 * u, w + 20 * u, h + 20 * u); }); cover(g, pic(i), -w / 2, -h / 2, w, h);
        for (const [tx, ty, tr, c] of tapes) { const tw = 118 * u * p.tape / 100, th = 32 * u, r = rng(tx * 90 + 7 | 0); g.save(); g.translate(tx * w / 2, ty * h / 2); g.rotate(tr); g.globalAlpha = .8; g.fillStyle = c; g.beginPath(); g.moveTo(-tw / 2, -th / 2); g.lineTo(tw / 2, -th / 2); for (let q = 0; q <= 6; q++) g.lineTo(tw / 2 + (q % 2 ? 5 : -1) * u * (.6 + r() * .6), -th / 2 + q * th / 6); g.lineTo(-tw / 2, th / 2); for (let q = 0; q <= 6; q++) g.lineTo(-tw / 2 - (q % 2 ? 5 : -1) * u * (.6 + r() * .6), th / 2 - q * th / 6); g.fill(); g.globalAlpha = .22; g.fillStyle = '#fff'; for (let s = -tw / 2 + 5 * u; s < tw / 2 - 5 * u; s += 14 * u) g.fillRect(s, -th / 2, 6 * u, th); g.restore(); } g.restore(); };
      photo(0, W * .41, H * .33, W * .58, W * .46, -.045, [[0, -1.03, .05, col.light]]); photo(1, W * .62, H * .71, W * .48, W * .52, .05, [[-1, -1, -.75, col.dark], [1, -1, .75, col.dark]]);
      break;
    }
    case 'tiles': {
      const c = p.cols | 0, gap = p.gap * u, s = (W - gap * (c + 1)) / c, rows = Math.max(1, Math.round((H - gap) / (s + gap))), sh = (H - gap * (rows + 1)) / rows, rad = Math.min(s, sh) / 2 * p.round / 100; g.fillStyle = '#f6f3ec'; g.fillRect(0, 0, W, H); let n = 0;
      for (let y = 0; y < rows; y++) for (let x = 0; x < c; x++) { const X = gap + x * (s + gap), Y = gap + y * (sh + gap), q = () => { g.beginPath(); g.roundRect(X, Y, s + (gap ? 0 : 1), sh + (gap ? 0 : 1), rad); }; if ((x + y * (c % 2 ? c : c + 1)) % 2 === 0) { clipPic(g, q, pic(n), X, Y, s + 1, sh + 1, (n * .31 + .2) % 1, .5); n++; } else { q(); g.fillStyle = [col.dark, col.light][(y + (x >> 1)) % 2]; g.fill(); } }
      break;
    }
    case 'puzzle': {
      sheet(g, W, H, '#d8cdbb', 4); const c = (p.cols | 0) + 1, w = W * .72 * k, s = w / c, rows = c + 1, x0 = (W - w) / 2, y0 = (H - s * rows) / 2, tmp = canvas(Math.ceil(w), Math.ceil(s * rows)); cover(tmp.getContext('2d'), pic(0), 0, 0, tmp.width, tmp.height);
      const hz = (x, y) => (x * 7 + y * 5) % 3 ? 1 : -1, vt = (x, y) => (x * 3 + y * 11) % 4 < 2 ? 1 : -1, free = { [`${c - 1},0`]: [.32, -.42, .35], [`0,${rows - 1}`]: [-.3, .38, -.4], [`${c - 1},${rows - 1}`]: [.3, .32, .22] }, list = [];
      for (let y = 0; y < rows; y++) for (let x = 0; x < c; x++) list.push([x, y, free[x + ',' + y]]); list.sort((a, b) => !!a[2] - !!b[2]);
      for (const [x, y, mv] of list) { const px = x * s, py = y * s, t = [y ? hz(x, y) : 0, x < c - 1 ? vt(x + 1, y) : 0, y < rows - 1 ? -hz(x, y + 1) : 0, x ? -vt(x, y) : 0], L = p.loose / 100; g.save(); g.translate(x0 + px + s / 2, y0 + py + s / 2); if (mv) { g.translate(mv[0] * s * L, mv[1] * s * L); g.rotate(mv[2] * L); } g.translate(-px - s / 2, -py - s / 2);
        shade(g, (mv ? 16 : 5) * u, (mv ? 8 : 2) * u, .42, () => { jigsaw(g, px, py, s, t); g.fillStyle = '#777'; g.fill(); }); jigsaw(g, px, py, s, t); g.save(); g.clip(); g.drawImage(tmp, 0, 0); g.lineWidth = 3 * u; g.strokeStyle = 'rgba(255,255,255,.5)'; g.translate(1.4 * u, 1.4 * u); jigsaw(g, px, py, s, t); g.stroke(); g.restore(); jigsaw(g, px, py, s, t); g.strokeStyle = 'rgba(20,14,8,.5)'; g.lineWidth = u; g.stroke(); g.restore(); }
      break;
    }
    case 'blur': {
      // 필터 없이 줄였다 늘려 흐리게: 모든 브라우저에서 같은 결과
      const n = Math.max(4, Math.round(64 - p.blur * .56)), a = canvas(n, Math.round(n * H / W)); cover(a.getContext('2d'), pic(0), 0, 0, a.width, a.height); let b = a; for (let q = 0; q < 3; q++) { const d = canvas(b.width * 2, b.height * 2), e = d.getContext('2d'); e.imageSmoothingQuality = 'high'; e.drawImage(b, 0, 0, d.width, d.height); b = d; }
      g.imageSmoothingQuality = 'high'; g.drawImage(b, -W * .04, -H * .04, W * 1.08, H * 1.08); g.fillStyle = `rgba(8,10,16,${p.dim / 100})`; g.fillRect(0, 0, W, H);
      const im = pic(0), iw = im.width || im.naturalWidth, ih = im.height || im.naturalHeight, s = Math.min(W * .9 / iw, H * .86 / ih) * k, w = iw * s, h = ih * s, x = (W - w) / 2, y = (H - h) / 2, q = () => { g.beginPath(); g.roundRect(x, y, w, h, Math.min(w, h) * .12 * p.round / 100); };
      shade(g, 46 * u, 20 * u, .5, () => { q(); g.fillStyle = '#000'; g.fill(); }); g.save(); q(); g.clip(); g.drawImage(im, x, y, w, h); g.restore();
      break;
    }
    case 'shape': {
      wall(g, W, H, col.light, col.light); g.fillStyle = col.dark; for (let y = 0; y < 14; y++) for (let x = 0; x < 12; x++) { g.beginPath(); g.arc((x + (y % 2) / 2) * W / 11, y * H / 13, 5 * u, 0, Math.PI * 2); g.fill(); }
      const r = W * .37 * k, i = (p.shape | 0) - 1, cx = W / 2, cy = H / 2 + (i === 0 ? r * .06 : 0), path = () => shapePath(g, i, cx, cy, r);
      g.save(); g.lineJoin = 'round'; if (p.edge) shade(g, 30 * u, 14 * u, .3, () => { path(); g.strokeStyle = '#fff'; g.lineWidth = 34 * u * p.edge / 100; g.stroke(); g.fillStyle = '#fff'; g.fill(); }); g.restore(); clipPic(g, path, pic(0), cx - r * 1.2, cy - r * 1.2, r * 2.4, r * 2.4, .5, .5);
      break;
    }
    case 'letter': {
      g.fillStyle = col.light; g.fillRect(0, 0, W, H); const rows = [['SUM', 'MER'], ['여행', '일기'], ['HEL', 'LO!'], ['20', '26']][(p.word | 0) - 1], m = canvas(W, H), q = m.getContext('2d'), area = H * (p.text ? .84 : .94);
      q.fillStyle = '#000'; q.textAlign = 'center'; q.textBaseline = 'alphabetic'; rows.forEach((t, i) => { q.font = `900 200px "Arial Black",Arial,${SANS}`; const mt = q.measureText(t), w = mt.actualBoundingBoxLeft + mt.actualBoundingBoxRight, h = mt.actualBoundingBoxAscent + mt.actualBoundingBoxDescent, tw = W * .92 * k, th = (area / rows.length - 18 * u) * k; q.save(); q.translate(W / 2, W * .05 + area / rows.length * (i + .5)); q.scale(Math.min(tw / w, th / h * 1.6), th / h); q.fillText(t, (mt.actualBoundingBoxLeft - mt.actualBoundingBoxRight) / 2, (mt.actualBoundingBoxAscent - mt.actualBoundingBoxDescent) / 2); q.restore(); });
      q.globalCompositeOperation = 'source-in'; cover(q, pic(0), 0, 0, W, H); g.drawImage(m, 0, 0);
      if (p.text) { g.fillStyle = col.dark; g.fillRect(W * .045, H * .915, W * .91, 2 * u); text(g, 'FORM ATLAS', W * .045, H * .95, 18 * u, col.dark, SANS, 700); text(g, '2026 — VOL. 09', W * .955, H * .95, 18 * u, col.dark, SANS, 500, 'right'); }
      break;
    }
    case 'brush': {
      sheet(g, W, H, '#f6f2e9', 2); const m = canvas(W, H), q = m.getContext('2d'), n = p.stroke | 0, r = rng(21), bh = H * .8 * k / n * 1.22; q.lineCap = 'round';
      for (let i = 0; i < n; i++) { const y = H * .5 + (i - (n - 1) / 2) * H * .8 * k / n, w = W * (.74 + r() * .14) * k, x = (W - w) / 2 + (r() - .5) * W * .09, hairs = 90, dir = i % 2; for (let j = 0; j < hairs; j++) { const v = (j / hairs - .5), yy = y + v * bh, dry = .5 + r() * .5 * (1 - Math.abs(v)), a0 = x + (1 - Math.sqrt(1 - v * v * 3.2)) * w * .06 + r() * 16 * u, len = w * (1 - r() * r() * .32 * p.rough / 100), skip = r() < .12 * p.rough / 100; if (skip) continue;
          q.strokeStyle = `rgba(0,0,0,${Math.min(1, dry + .45)})`; q.lineWidth = bh / hairs * 1.7; q.beginPath(); const s0 = dir ? x + w - (a0 - x) - len : a0; for (let z = 0; z <= 12; z++) q.lineTo(s0 + len * z / 12, yy + Math.sin(z / 12 * 3 + i) * 7 * u); q.stroke(); } }
      q.globalCompositeOperation = 'source-in'; cover(q, pic(0), 0, 0, W, H); g.drawImage(m, 0, 0);
      break;
    }
    case 'gallery': {
      wall(g, W, H, col.light, col.light); const l = p.glow / 100, sh = g.createLinearGradient(0, 0, 0, H); sh.addColorStop(0, 'rgba(255,255,255,.18)'); sh.addColorStop(1, 'rgba(40,30,20,.2)'); g.fillStyle = sh; g.fillRect(0, 0, W, H);
      const im = pic(0), w = W * .5 * k, h = w * 1.24, mt = 58 * u * p.mat / 100, fr = 20 * u, x = (W - w) / 2, y = (H - h) / 2 - 14 * u, X = x - mt, Y = y - mt, FW = w + mt * 2, FH = h + mt * 2;
      shade(g, 50 * u, 30 * u, .42, () => { g.fillStyle = col.dark; g.fillRect(X - fr, Y - fr, FW + fr * 2, FH + fr * 2); });
      const side = (pts, a) => { g.beginPath(); pts.forEach(q => g.lineTo(...q)); g.closePath(); g.fillStyle = col.dark; g.fill(); g.fillStyle = a; g.fill(); }, A = [X - fr, Y - fr], B = [X + FW + fr, Y - fr], C = [X + FW + fr, Y + FH + fr], D = [X - fr, Y + FH + fr], a = [X, Y], b = [X + FW, Y], c = [X + FW, Y + FH], d = [X, Y + FH];
      side([A, B, b, a], 'rgba(255,255,255,.22)'); side([B, C, c, b], 'rgba(0,0,0,.2)'); side([C, D, d, c], 'rgba(0,0,0,.34)'); side([D, A, a, d], 'rgba(255,255,255,.07)');
      const r = rng(5); g.save(); g.beginPath(); g.rect(X - fr, Y - fr, FW + fr * 2, FH + fr * 2); g.rect(X, Y, FW, FH); g.clip('evenodd'); g.strokeStyle = 'rgba(20,10,0,.16)'; g.lineWidth = u; for (let i = 0; i < 26; i++) { const o = r() * fr; g.beginPath(); g.rect(X - o, Y - o, FW + o * 2, FH + o * 2); g.stroke(); } g.restore();
      g.fillStyle = '#fbfaf6'; g.fillRect(X, Y, FW, FH); g.save(); g.beginPath(); g.rect(X, Y, FW, FH); g.clip(); g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 14 * u; g.shadowOffsetY = 4 * u; g.strokeStyle = '#000'; g.lineWidth = 2 * u; g.strokeRect(X - u, Y - u, FW + 2 * u, FH + 2 * u); g.restore();
      cover(g, im, x, y, w, h, .5, .5); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = u; g.strokeRect(x, y, w, h);
      g.save(); g.globalCompositeOperation = 'soft-light'; g.globalAlpha = l; g.fillStyle = '#fff'; g.transform(1, 0, -.42, 1, W * .3, 0); for (const [px, py] of [[.02, .04], [.36, .04], [.02, .5], [.36, .5]]) g.fillRect(W * px, H * py, W * .3, H * .42); g.restore();
      break;
    }
    case 'phone': {
      wall(g, W, H, col.dark, col.light); const h = H * .82 * k, w = h * .487, rd = w * .15; g.save(); g.translate(W / 2, H / 2); g.rotate(.12 * tl);
      shade(g, 60 * u, 34 * u, .45, () => { g.fillStyle = '#14151a'; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, rd); g.fill(); }); g.strokeStyle = '#8f93a0'; g.lineWidth = 3 * u; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, rd); g.stroke(); g.fillStyle = '#8f93a0'; g.fillRect(w / 2, -h * .2, 4 * u, h * .1); g.fillRect(-w / 2 - 4 * u, -h * .24, 4 * u, h * .06); g.fillRect(-w / 2 - 4 * u, -h * .16, 4 * u, h * .06);
      const b = w * .035, sw = w - b * 2, sh = h - b * 2; clipPic(g, () => { g.beginPath(); g.roundRect(-sw / 2, -sh / 2, sw, sh, rd - b); }, pic(0), -sw / 2, -sh / 2, sw, sh, .5, .5);
      g.fillStyle = '#000'; g.beginPath(); g.roundRect(-w * .14, -sh / 2 + w * .035, w * .28, w * .078, w * .04); g.fill();
      if (p.text) { g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 14 * u; text(g, '9월 14일 월요일', 0, -h * .365, w * .055, '#fff', SANS, 600, 'center'); text(g, '9:41', 0, -h * .245, w * .25, '#fff', SANS, 600, 'center'); g.shadowColor = 'transparent'; g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.roundRect(-w * .17, sh / 2 - w * .05, w * .34, w * .014, w * .01); g.fill(); } g.restore();
      break;
    }
    case 'browser': {
      wall(g, W, H, col.dark, col.light); const w = W * .86 * k, bar = 46 * u, h = w * .78 + bar, x = (W - w) / 2, y = (H - h) / 2, q = () => { g.beginPath(); g.roundRect(x, y, w, h, 28 * u * p.round / 100); }; if (p.glow) { const r = g.createRadialGradient(W * .2, H * .1, 0, W * .2, H * .1, W); r.addColorStop(0, `rgba(255,255,255,${p.glow / 160})`); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, W, H); }
      shade(g, 60 * u, 30 * u, .4, () => { q(); g.fillStyle = '#fff'; g.fill(); }); g.save(); q(); g.clip(); g.fillStyle = '#f4f5f8'; g.fillRect(x, y, w, bar); cover(g, pic(0), x, y + bar, w, h - bar); ['#ff6058', '#ffbe2f', '#2aca44'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(x + (24 + i * 20) * u, y + bar / 2, 6.4 * u, 0, Math.PI * 2); g.fill(); });
      g.fillStyle = '#e4e7ee'; g.beginPath(); g.roundRect(x + w * .24, y + 10 * u, w * .52, bar - 20 * u, 8 * u); g.fill(); text(g, 'my-portfolio.com', x + w / 2, y + bar / 2 + 4.6 * u, 13 * u, '#5b6273', SANS, 500, 'center'); g.restore();
      break;
    }
    case 'magazine': {
      wall(g, W, H, col.light, col.light); const h = H * .84 * k, w = h * .76; g.save(); g.translate(W / 2, H / 2); g.rotate(-.05 * tl); shade(g, 50 * u, 26 * u, .42, () => { g.fillStyle = '#fff'; g.fillRect(-w / 2, -h / 2, w, h); }); for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#e9e6df' : '#fff'; g.fillRect(-w / 2 + (4 - i) * u, h / 2 - i * u, w, 1.5 * u); }
      cover(g, pic(0), -w / 2, -h / 2, w, h, .5, .4); const L = -w / 2 + w * .06, sc = w / 520;
      if (p.text) { const top = g.createLinearGradient(0, -h / 2, 0, h / 2); top.addColorStop(0, 'rgba(0,0,0,.5)'); top.addColorStop(.3, 'rgba(0,0,0,0)'); top.addColorStop(.52, 'rgba(0,0,0,0)'); top.addColorStop(.8, 'rgba(0,0,0,.62)'); top.addColorStop(1, 'rgba(0,0,0,.72)'); g.fillStyle = top; g.fillRect(-w / 2, -h / 2, w, h); g.font = `400 100px Didot,"Bodoni MT",Georgia,serif`; const mw = g.measureText('ATLAS').width; text(g, 'ATLAS', 0, -h / 2 + h * .185, 100 * w * .88 / mw, col.dark, 'Didot,"Bodoni MT",Georgia,serif', 400, 'center');
        text(g, '2026년 9월호', L, -h / 2 + h * .222, 14 * sc, col.dark, SANS, 600); text(g, 'NO. 09', w / 2 - w * .06, -h / 2 + h * .222, 14 * sc, col.dark, SANS, 600, 'right'); text(g, '느린 계절', L, h / 2 - h * .19, 50 * sc, col.dark, SANS, 800); text(g, '바람과 들판을 따라 걷는 사흘', L, h / 2 - h * .145, 19 * sc, col.dark, SANS, 500); text(g, '+ 필름 카메라 다시 꺼내기', L, h / 2 - h * .105, 16 * sc, col.dark, SANS, 500); g.fillStyle = '#fff'; g.fillRect(w / 2 - 118 * sc, h / 2 - 88 * sc, 92 * sc, 62 * sc); barcode(g, w / 2 - 110 * sc, h / 2 - 81 * sc, 76 * sc, 40 * sc); text(g, '9 772026 09', w / 2 - 72 * sc, h / 2 - 31 * sc, 9 * sc, '#111', MONO, 500, 'center'); }
      const sp = g.createLinearGradient(-w / 2, 0, -w / 2 + w * .06, 0); sp.addColorStop(0, 'rgba(0,0,0,.4)'); sp.addColorStop(.35, 'rgba(255,255,255,.28)'); sp.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = sp; g.fillRect(-w / 2, -h / 2, w * .06, h); g.restore();
      break;
    }
    case 'postcard': {
      sheet(g, W, H, '#c9b79c', 7); const w = W * .8 * k, h = w * .66; const card = (cx, cy, rot, fn) => { g.save(); g.translate(cx, cy); g.rotate(rot * tl); shade(g, 24 * u, 10 * u, .34, () => { g.fillStyle = '#faf5e9'; g.fillRect(-w / 2, -h / 2, w, h); }); fn(); g.restore(); };
      card(W * .53, H * .7, .05, () => { g.strokeStyle = '#8d8471'; g.lineWidth = 1.4 * u; g.beginPath(); g.moveTo(w * .03, -h * .36); g.lineTo(w * .03, h * .38); g.stroke(); for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(w * .1, h * (.08 + i * .1)); g.lineTo(w * .44, h * (.08 + i * .1)); g.stroke(); } const sw = w * .15, sh = w * .19, sx = w / 2 - sw - w * .05, sy = -h / 2 + w * .05; g.fillStyle = '#fff'; g.fillRect(sx - 5 * u, sy - 5 * u, sw + 10 * u, sh + 10 * u); g.fillStyle = '#faf5e9'; for (let i = 0; i <= 10; i++) for (const yy of [sy - 5 * u, sy + sh + 5 * u]) { g.beginPath(); g.arc(sx - 5 * u + i * (sw + 10 * u) / 10, yy, 3 * u, 0, 7); g.fill(); } for (let i = 0; i <= 12; i++) for (const xx of [sx - 5 * u, sx + sw + 5 * u]) { g.beginPath(); g.arc(xx, sy - 5 * u + i * (sh + 10 * u) / 12, 3 * u, 0, 7); g.fill(); } cover(g, pic(1), sx, sy, sw, sh);
        g.strokeStyle = 'rgba(40,50,80,.7)'; g.lineWidth = 2 * u; const cx = sx - w * .02, cy = sy + sh * .62; for (const r of [.068, .05]) { g.beginPath(); g.arc(cx, cy, w * r, 0, 7); g.stroke(); } text(g, '제주', cx, cy - 1 * u, w * .024, 'rgba(40,50,80,.8)', SANS, 700, 'center'); text(g, '26.9.14', cx, cy + w * .021, w * .017, 'rgba(40,50,80,.8)', MONO, 600, 'center'); for (let i = 0; i < 4; i++) { g.beginPath(); for (let z = 0; z <= 20; z++) g.lineTo(cx + w * .07 + z * w * .0085, cy - w * .035 + i * w * .02 + Math.sin(z * .9) * w * .005); g.stroke(); }
        if (p.text) { const f1 = '"Segoe Print","Nanum Pen Script","Comic Sans MS",cursive'; ['오늘은 바다가', '유난히 조용했어요.', '다음에는 꼭', '같이 와요!'].forEach((t, i) => text(g, t, -w * .44, -h * .2 + i * h * .13, w * .037, '#35405f', f1, 500)); } });
      card(W * .47, H * .3, -.045, () => { cover(g, pic(0), -w / 2 + 12 * u, -h / 2 + 12 * u, w - 24 * u, h - 24 * u); if (p.text) { g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 12 * u; text(g, 'Hello from Jeju', 0, h * .33, w * .092, '#fff', 'Georgia,serif', 'italic 700', 'center'); } });
      break;
    }
    default: return false;
  }
  return true;
}
