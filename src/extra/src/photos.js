// 프레임·오버레이 미리보기용 샘플 사진 (외부 이미지 없이 캔버스로 생성)
const cache = new Map();
export function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
const gauss = r => (r() + r() + r() + r() - 2) / 2;
export function grain(c, amt = 14, seed = 7, mono = true) {
  const g = c.getContext('2d'), d = g.getImageData(0, 0, c.width, c.height), p = d.data, r = rng(seed);
  for (let i = 0; i < p.length; i += 4) { const n = (r() - .5) * amt; if (mono) { p[i] += n; p[i + 1] += n; p[i + 2] += n; } else { p[i] += (r() - .5) * amt; p[i + 1] += (r() - .5) * amt; p[i + 2] += (r() - .5) * amt; } }
  g.putImageData(d, 0, 0); return c;
}
function blurCopy(src, px) { const c = canvas(src.width, src.height), g = c.getContext('2d'); g.filter = `blur(${px}px)`; g.drawImage(src, 0, 0); return c; }
function motionBlur(src, len, steps = 14) { const c = canvas(src.width, src.height), g = c.getContext('2d'); for (let i = 0; i < steps; i++) { g.globalAlpha = 1 / (i + 1); g.drawImage(src, (i / (steps - 1) - .5) * len, 0); } return c; }

const MAKERS = {
  sea(W, H) {
    const c = canvas(W, H), g = c.getContext('2d'), r = rng(11);
    const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#3a4a78'); sky.addColorStop(.06, '#20335f'); sky.addColorStop(.3, '#132a56'); sky.addColorStop(1, '#081633'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 900; i++) { const y = r() * H, w = 20 + r() * 160 * (y / H + .2); g.strokeStyle = `rgba(${r() < .5 ? '120,150,210' : '5,10,30'},${.08 + r() * .12})`; g.lineWidth = 1 + y / H * 3; g.beginPath(); const x = r() * W; g.ellipse(x, y, w, 1.2 + y / H * 3, 0, Math.PI, TAU()); g.stroke(); }
    const glit = canvas(W, H), gg = glit.getContext('2d');
    for (let i = 0; i < 7600; i++) { const y = Math.pow(r(), .8) * H, spread = W * .05 + y * .3 + Math.sin(y / H * 40) * W * .012, x = W * .5 + gauss(r) * spread, b = Math.max(0, 1 - Math.abs(x - W / 2) / (spread * 1.6)); if (r() > b * b * (.35 + .5 * Math.abs(Math.sin(y / H * 90 + x / W * 9)))) continue; const s = .6 + r() * (1.5 + y / H * 4); gg.fillStyle = `rgba(255,${235 + r() * 20 | 0},${225 + r() * 30 | 0},${.25 + r() * .6})`; gg.beginPath(); gg.ellipse(x, y, s * 3, s * .5, 0, 0, TAU()); gg.fill(); }
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = .7; g.drawImage(blurCopy(glit, 6), 0, 0); g.globalAlpha = 1; g.drawImage(glit, 0, 0); g.globalCompositeOperation = 'source-over';
    return grain(c, 10, 3);
  },
  coast(W, H) {
    const c = canvas(W, H), g = c.getContext('2d'), r = rng(5), hz = H * .44;
    const sky = g.createLinearGradient(0, 0, 0, hz); sky.addColorStop(0, '#f0e1cf'); sky.addColorStop(.7, '#f7e9d8'); sky.addColorStop(1, '#f3d9bd'); g.fillStyle = sky; g.fillRect(0, 0, W, hz);
    const sun = g.createRadialGradient(W * .3, hz, 4, W * .3, hz, W * .5); sun.addColorStop(0, 'rgba(255,236,205,.9)'); sun.addColorStop(1, 'rgba(255,236,205,0)'); g.fillStyle = sun; g.fillRect(0, 0, W, hz);
    const sea = g.createLinearGradient(0, hz, 0, H); sea.addColorStop(0, '#9ea4a6'); sea.addColorStop(.25, '#6f7f8c'); sea.addColorStop(1, '#2c3f52'); g.fillStyle = sea; g.fillRect(0, hz, W, H - hz);
    for (let i = 0; i < 5000; i++) { const y = hz + Math.pow(r(), 1.6) * (H - hz), k = (y - hz) / (H - hz), w = 4 + r() * 40 * (k + .1); g.fillStyle = r() < .5 ? `rgba(255,240,220,${.05 + .12 * (1 - k)})` : `rgba(20,30,45,${.08 + .12 * k})`; g.fillRect(r() * W, y, w, .6 + k * 2.4); }
    g.fillStyle = '#4e5054'; g.beginPath(); g.moveTo(0, hz + 2); g.lineTo(0, hz - 14); g.lineTo(W * .06, hz - 20); g.lineTo(W * .12, hz - 12); g.lineTo(W * .16, hz - 4); g.lineTo(W * .16, hz + 2); g.fill();
    g.fillStyle = 'rgba(78,80,84,.5)'; g.fillRect(W * .55, hz - 3, W * .3, 3);
    const bx = W * .42, by = hz + (H - hz) * .42; g.fillStyle = '#fbfbf8'; g.beginPath(); g.moveTo(bx, by - 46); g.lineTo(bx + 2, by); g.lineTo(bx + 24, by); g.closePath(); g.fill(); g.beginPath(); g.moveTo(bx - 2, by - 40); g.lineTo(bx - 2, by); g.lineTo(bx - 18, by); g.closePath(); g.globalAlpha = .85; g.fill(); g.globalAlpha = 1; g.fillRect(bx - 20, by, 48, 5);
    return grain(blurCopy(c, .6), 9, 4);
  },
  crowd(W, H) {
    const c = canvas(W, H), g = c.getContext('2d'), r = rng(23);
    const fl = g.createLinearGradient(0, 0, 0, H); fl.addColorStop(0, '#a89a87'); fl.addColorStop(1, '#8e8476'); g.fillStyle = fl; g.fillRect(0, 0, W, H);
    const pal = ['#e9e4da', '#2a2421', '#c4302a', '#ede6dc', '#6d5d50', '#b08c6a', '#dcbaa6', '#384658', '#f2ede6', '#1d1b1a', '#d98a6e', '#8b9bb0'];
    const ppl = Array.from({ length: 70 }, () => ({ x: r() * W, y: H * (.15 + r() * .95), s: .6 + r() * .9, c: pal[r() * pal.length | 0], h: pal[(r() * 3 | 0) + 1] })).sort((a, b) => a.y - b.y);
    for (const p of ppl) { const s = p.s * (p.y / H + .4) * W / 900; g.fillStyle = p.c; g.beginPath(); g.roundRect(p.x - 34 * s, p.y - 150 * s, 68 * s, 170 * s, 30 * s); g.fill(); g.fillStyle = '#c9a58c'; g.beginPath(); g.arc(p.x, p.y - 175 * s, 22 * s, 0, TAU()); g.fill(); g.fillStyle = p.h; g.beginPath(); g.arc(p.x, p.y - 182 * s, 22 * s, Math.PI, TAU()); g.fill(); g.fillStyle = '#3a312b'; g.fillRect(p.x - 26 * s, p.y + 10 * s, 20 * s, 60 * s); g.fillRect(p.x + 6 * s, p.y + 10 * s, 20 * s, 60 * s); }
    return grain(motionBlur(blurCopy(c, 5), W * .07), 16, 9);
  },
  leaves(W, H) {
    const c = canvas(W, H), g = c.getContext('2d'), r = rng(31); g.fillStyle = '#ece6d6'; g.fillRect(0, 0, W, H);
    const sh = canvas(W, H), s = sh.getContext('2d'); s.fillStyle = '#2b3a2c';
    const leaf = (x, y, l, a) => { s.save(); s.translate(x, y); s.rotate(a); s.beginPath(); s.moveTo(0, 0); s.quadraticCurveTo(l * .5, -l * .32, l, 0); s.quadraticCurveTo(l * .5, l * .32, 0, 0); s.fill(); s.restore(); };
    for (let b = 0; b < 7; b++) { let x = r() * W, y = r() * H, a = r() * TAU(); s.lineWidth = 4; s.strokeStyle = '#2b3a2c'; s.beginPath(); s.moveTo(x, y); for (let k = 0; k < 9; k++) { x += Math.cos(a) * 60; y += Math.sin(a) * 60; a += (r() - .5) * .5; s.lineTo(x, y); leaf(x, y, 60 + r() * 80, a + (k % 2 ? 1 : -1) * (.6 + r() * .5)); } s.stroke(); }
    g.globalAlpha = .55; g.drawImage(blurCopy(sh, 22), 0, 0); g.globalAlpha = .8; g.drawImage(blurCopy(sh, 4), 0, 0); g.globalAlpha = 1;
    return grain(c, 12, 2);
  },
  blinds(W, H) {
    const c = canvas(W, H), g = c.getContext('2d'), r = rng(41); g.fillStyle = '#efe8d8'; g.fillRect(0, 0, W, H);
    const sh = canvas(W, H), s = sh.getContext('2d'); s.fillStyle = '#273428'; s.save(); s.translate(W / 2, H / 2); s.rotate(-.42); for (let i = -30; i < 30; i++) s.fillRect(-W, i * 34, W * 2, 15); s.restore();
    s.fillRect(W * .46, 0, 22, H); s.fillRect(0, H * .58, W, 20);
    s.lineWidth = 6; s.strokeStyle = '#273428'; s.beginPath(); s.moveTo(W * .3, H); s.quadraticCurveTo(W * .28, H * .6, W * .33, H * .25); s.stroke(); s.beginPath(); s.ellipse(W * .33, H * .21, 30, 44, .2, 0, TAU()); s.fill(); for (const [dx, dy, a] of [[-40, .55, -.8], [30, .45, .6], [-30, .38, -.5]]) { s.beginPath(); s.ellipse(W * .3 + dx, H * dy, 50, 18, a, 0, TAU()); s.fill(); }
    g.globalAlpha = .7; g.drawImage(blurCopy(sh, 9), 0, 0); g.globalAlpha = .35; g.drawImage(blurCopy(sh, 30), 0, 0); g.globalAlpha = 1;
    return grain(c, 10, 5);
  },
  field(W, H) {
    const c = canvas(W, H), g = c.getContext('2d'), r = rng(57), hz = H * .62;
    const sky = g.createLinearGradient(0, 0, 0, hz); sky.addColorStop(0, '#183a6d'); sky.addColorStop(1, '#3b6ea8'); g.fillStyle = sky; g.fillRect(0, 0, W, hz);
    const cl = canvas(W, H), q = cl.getContext('2d');
    for (let k = 0; k < 7; k++) { const cx = r() * W, cy = H * (.05 + r() * .3); for (let i = 0; i < 26; i++) { const x = cx + gauss(r) * 180, y = cy + gauss(r) * 40, rad = 30 + r() * 60; const gr = q.createRadialGradient(x, y - rad * .3, 2, x, y, rad); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(.7, 'rgba(225,232,242,.7)'); gr.addColorStop(1, 'rgba(160,175,200,0)'); q.fillStyle = gr; q.beginPath(); q.arc(x, y, rad, 0, TAU()); q.fill(); } }
    g.drawImage(blurCopy(cl, 3), 0, 0);
    g.fillStyle = '#1b1e26'; g.beginPath(); g.moveTo(0, hz); g.lineTo(W * .08, hz - 40); g.lineTo(W * .2, hz - 90); g.lineTo(W * .3, hz - 150); g.lineTo(W * .36, hz - 200); g.lineTo(W * .42, hz - 160); g.lineTo(W * .5, hz - 175); g.lineTo(W * .62, hz - 100); g.lineTo(W * .8, hz - 40); g.lineTo(W, hz - 20); g.lineTo(W, hz); g.fill();
    const fl = g.createLinearGradient(0, hz, 0, H); fl.addColorStop(0, '#55684e'); fl.addColorStop(.25, '#7a5263'); fl.addColorStop(1, '#5c3346'); g.fillStyle = fl; g.fillRect(0, hz, W, H - hz);
    for (let i = 0; i < 260; i++) { const y = hz + Math.pow(r(), .7) * (H - hz), k = (y - hz) / (H - hz), x = r() * W, s = 3 + k * 26; for (let j = 0; j < 9; j++) { g.fillStyle = `rgba(250,244,230,${.6 + r() * .4})`; g.beginPath(); g.arc(x + gauss(r) * s * .4, y - j * s * .28, s * (.45 - j * .03), 0, TAU()); g.fill(); } }
    return grain(c, 10, 8);
  },
  // 비 오는 밤거리 (초점 나간 불빛 + 젖은 도로 반사)
  night(W, H) {
    const c = canvas(W, H), g = c.getContext('2d'), r = rng(77), hz = H * .56, u = W / 1200;
    const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#070b1a'); bg.addColorStop(.5, '#1b2443'); bg.addColorStop(.58, '#2a2a45'); bg.addColorStop(1, '#070912'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    const b = canvas(W, H), q = b.getContext('2d');
    for (let i = 0; i < 26; i++) { const left = i % 2, k = Math.pow(i / 26, .8), w = (150 - 90 * k) * u, x = left ? W * .43 * k - w * .8 : W - W * .4 * k - w * .2, top = H * (.02 + .4 * k); q.fillStyle = ['#111731', '#161c38', '#0d1226', '#1b2140'][i % 4]; q.fillRect(x, top, w, hz - top); for (let y = top + 14 * u; y < hz - 20 * u; y += 22 * u * (1.1 - k * .5)) for (let xx = x + 8 * u; xx < x + w - 10 * u; xx += 17 * u * (1.1 - k * .5)) if (r() < .34) { q.fillStyle = ['#ffd08a', '#ffe9c0', '#9cc6ff', '#ffb066'][r() * 4 | 0]; q.globalAlpha = .35 + r() * .6; q.fillRect(xx, y, 8 * u, 11 * u); q.globalAlpha = 1; } }
    g.drawImage(blurCopy(b, 7 * u), 0, 0);
    const l = canvas(W, H), s = l.getContext('2d'); s.globalCompositeOperation = 'lighter';
    const cols = ['255,176,84', '255,92,72', '92,190,255', '255,220,150', '255,84,160', '110,255,210'];
    for (let i = 0; i < 74; i++) { const k = r(), side = r() < .5 ? -1 : 1, x = W * .5 + side * (W * .03 + Math.pow(k, 1.4) * W * .5), y = hz - Math.pow(k, 1.2) * H * .42 * r() - 6 * u, R = (7 + k * 34) * u, co = cols[r() * cols.length | 0], a = .25 + r() * .5; const gr = s.createRadialGradient(x, y, R * .1, x, y, R); gr.addColorStop(0, `rgba(${co},${a * .8})`); gr.addColorStop(.86, `rgba(${co},${a})`); gr.addColorStop(1, `rgba(${co},0)`); s.fillStyle = gr; s.beginPath(); s.arc(x, y, R, 0, TAU()); s.fill(); const rf = s.createLinearGradient(0, hz, 0, hz + (H - hz) * (.5 + k * .5)); rf.addColorStop(0, `rgba(${co},${a * .55})`); rf.addColorStop(1, `rgba(${co},0)`); s.fillStyle = rf; s.fillRect(x - R * .45, hz + k * 30 * u, R * .9, H - hz); }
    g.globalCompositeOperation = 'lighter'; g.drawImage(blurCopy(l, 2.5 * u), 0, 0); g.globalAlpha = .5; g.drawImage(blurCopy(l, 26 * u), 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 500; i++) { const y = hz + Math.pow(r(), .7) * (H - hz); g.fillStyle = `rgba(4,6,14,${.1 + r() * .2})`; g.fillRect(r() * W, y, (30 + r() * 180) * u, (1 + (y - hz) / H * 7) * u); }
    return grain(c, 12, 12);
  },
  // 햇빛 드는 벽: 액자와 화병
  wall(W, H) {
    const c = canvas(W, H), g = c.getContext('2d'), r = rng(91), u = W / 1200;
    const w = g.createLinearGradient(0, 0, W, H); w.addColorStop(0, '#f3e9dc'); w.addColorStop(.6, '#e8d9c6'); w.addColorStop(1, '#d6c2ab'); g.fillStyle = w; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 90; i++) { g.globalAlpha = .035; g.fillStyle = i % 2 ? '#fff' : '#8d7358'; g.beginPath(); g.ellipse(r() * W, r() * H, (60 + r() * 200) * u, (20 + r() * 60) * u, r() * 3, 0, TAU()); g.fill(); } g.globalAlpha = 1;
    const ty = H * .82; const t = g.createLinearGradient(0, ty, 0, H); t.addColorStop(0, '#b98a5f'); t.addColorStop(.08, '#a87749'); t.addColorStop(1, '#7c5231'); g.fillStyle = t; g.fillRect(0, ty, W, H - ty); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(60,30,10,${r() * .12})`; g.fillRect(0, ty + r() * (H - ty), W, 1 + r() * 2 * u); }
    const fx = W * .46, fy = H * .1, fw = W * .36, fh = H * .6; g.save(); g.shadowColor = 'rgba(70,45,25,.45)'; g.shadowBlur = 40 * u; g.shadowOffsetX = 14 * u; g.shadowOffsetY = 20 * u; g.fillStyle = '#5b3a22'; g.fillRect(fx, fy, fw, fh); g.restore(); g.fillStyle = '#faf6ee'; g.fillRect(fx + 14 * u, fy + 14 * u, fw - 28 * u, fh - 28 * u);
    const ax = fx + 54 * u, ay = fy + 54 * u, aw = fw - 108 * u, ah = fh - 108 * u; g.save(); g.beginPath(); g.rect(ax, ay, aw, ah); g.clip(); g.fillStyle = '#e9b48f'; g.fillRect(ax, ay, aw, ah); g.fillStyle = '#d2603a'; g.beginPath(); g.arc(ax + aw * .62, ay + ah * .36, aw * .24, 0, TAU()); g.fill(); g.fillStyle = '#2f5d5b'; g.beginPath(); g.ellipse(ax + aw * .2, ay + ah * 1.02, aw * .7, ah * .42, -.15, 0, TAU()); g.fill(); g.fillStyle = '#183a3c'; g.beginPath(); g.ellipse(ax + aw * .95, ay + ah * 1.1, aw * .6, ah * .4, .2, 0, TAU()); g.fill(); g.restore();
    const vx = W * .24, vb = ty + 34 * u; g.save(); g.fillStyle = 'rgba(60,35,15,.4)'; g.filter = `blur(${10 * u}px)`; g.beginPath(); g.ellipse(vx + 40 * u, vb, 120 * u, 16 * u, 0, 0, TAU()); g.fill(); g.restore();
    g.lineCap = 'round'; for (let i = 0; i < 9; i++) { const a = -1.57 + (i - 4) * .17, L = (210 + r() * 130) * u, x0 = vx, y0 = vb - 230 * u, x1 = x0 + Math.cos(a) * L, y1 = y0 + Math.sin(a) * L; g.strokeStyle = '#5d6b45'; g.lineWidth = 3 * u; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 + Math.cos(a) * L * .3, y0 - L * .5, x1, y1); g.stroke(); for (let k = 2; k < 9; k++) for (const sd of [-1, 1]) { const q = k / 9, x = x0 + (x1 - x0) * q * q * .5 + (x1 - x0) * q * .5, y = y0 + (y1 - y0) * q, l = 40 * u * (1.2 - q * .5); g.fillStyle = ['#7c8f5a', '#667a49', '#8fa26b'][(k + i) % 3]; g.beginPath(); g.ellipse(x + Math.cos(a + sd * .9) * l * .6, y + Math.sin(a + sd * .9) * l * .6, l * .6, l * .22, a + sd * .9, 0, TAU()); g.fill(); } }
    const vg = g.createLinearGradient(vx - 80 * u, 0, vx + 80 * u, 0); vg.addColorStop(0, '#fbf6ee'); vg.addColorStop(.45, '#e6dccd'); vg.addColorStop(1, '#a8977f'); g.fillStyle = vg; g.beginPath(); g.moveTo(vx - 26 * u, vb - 240 * u); g.bezierCurveTo(vx - 24 * u, vb - 180 * u, vx - 92 * u, vb - 150 * u, vx - 80 * u, vb - 70 * u); g.bezierCurveTo(vx - 74 * u, vb - 20 * u, vx - 50 * u, vb, vx - 44 * u, vb); g.lineTo(vx + 44 * u, vb); g.bezierCurveTo(vx + 50 * u, vb, vx + 74 * u, vb - 20 * u, vx + 80 * u, vb - 70 * u); g.bezierCurveTo(vx + 92 * u, vb - 150 * u, vx + 24 * u, vb - 180 * u, vx + 26 * u, vb - 240 * u); g.closePath(); g.fill();
    return grain(c, 8, 15);
  },
};
function TAU() { return Math.PI * 2; }
// 렌더한 사진이 준비되면 예전 그림 대신 사용
let SHOT = null; const SWAP = { sea: 'coast', coast: 'pool', crowd: 'shapes', leaves: 'tulip', blinds: 'wall', field: 'dune', night: 'night', wall: 'perfume' };
export const useShots = get => { SHOT = get; };
// '@이름'은 렌더한 사진을 그대로 가리킴 (예전 그림 이름과 겹치는 wall·coast 구분용)
const real = k => k[0] === '@' ? k.slice(1) : SWAP[k] || k;
export const kindOf = k => SHOT && SHOT(real(k)) ? real(k) : k;
export const PHOTO_KINDS = Object.keys(MAKERS);
export function photo(kind, W = 1200, H = 900) {
  const im = SHOT && SHOT(real(kind)); if (im) { const k = 'shot-' + real(kind) + W + 'x' + H; if (!cache.has(k)) { const c = canvas(W, H), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; cover(g, im, 0, 0, W, H); cache.set(k, c); } return cache.get(k); }
  if (!MAKERS[kind]) kind = 'wall';
  const k = kind + W + 'x' + H; if (!cache.has(k)) cache.set(k, MAKERS[kind](W, H)); return cache.get(k);
}
// 사진을 목표 영역에 꽉 채워 그리기 (object-fit: cover)
export function cover(g, img, x, y, w, h, fx = .5, fy = .5) {
  const iw = img.width || img.naturalWidth, ih = img.height || img.naturalHeight, s = Math.max(w / iw, h / ih), sw = w / s, sh = h / s;
  g.drawImage(img, (iw - sw) * fx, (ih - sh) * fy, sw, sh, x, y, w, h);
}
export function duotone(src, dark, light) {
  const c = canvas(src.width, src.height), g = c.getContext('2d'); g.drawImage(src, 0, 0); const d = g.getImageData(0, 0, c.width, c.height), p = d.data;
  const h = x => [parseInt(x.slice(1, 3), 16), parseInt(x.slice(3, 5), 16), parseInt(x.slice(5, 7), 16)], A = h(dark), B = h(light);
  for (let i = 0; i < p.length; i += 4) { let l = (p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11) / 255; l = l * l * (3 - 2 * l); p[i] = A[0] + (B[0] - A[0]) * l; p[i + 1] = A[1] + (B[1] - A[1]) * l; p[i + 2] = A[2] + (B[2] - A[2]) * l; }
  g.putImageData(d, 0, 0); return c;
}
export function mono(src, contrast = 1.4, noise = 40) {
  const c = canvas(src.width, src.height), g = c.getContext('2d'); g.drawImage(src, 0, 0); const d = g.getImageData(0, 0, c.width, c.height), p = d.data, r = rng(3);
  for (let i = 0; i < p.length; i += 4) { let l = (p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11 - 128) * contrast + 128 + (r() - .5) * noise; p[i] = p[i + 1] = p[i + 2] = l; }
  g.putImageData(d, 0, 0); return c;
}
