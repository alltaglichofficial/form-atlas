// 픽셀 스프라이트 캐릭터: 64×64 저해상도 프레임을 코드로 그리고 정수 배율로 키워 씀
export const SPR = 64, GROUND = 52;
export const HEROES = {
  ronin: { ko: '삿갓 검객', en: 'Straw-hat Ronin', cloak: '#141417', shade: '#08080a', trim: '#26262b', glow: '#ffffff', glow2: '#cfd3da', weapon: 'katana', hat: '#1d1d21', skill: '발도 일섬', lineCol: '#d9dce3' },
  saber: { ko: '에너지검 기사', en: 'Energy-blade Knight', cloak: '#1f1d29', shade: '#110f17', trim: '#34303f', glow: '#5ef0ff', glow2: '#e2fdff', weapon: 'saber', cape: '#a8264f', skill: '회전 베기', lineCol: '#5ef0ff' },
  mage: { ko: '후드 마법사', en: 'Hooded Mage', cloak: '#1c1e25', shade: '#0e0f13', trim: '#2b2f3a', glow: '#4ff5c6', glow2: '#b8ffe9', weapon: 'staff', wood: '#8a6d4c', skill: '치유', lineCol: '#4ff5c6' },
  knight: { ko: '강철 기사', en: 'Steel Knight', cloak: '#8d96a3', shade: '#575e69', trim: '#c9d0d9', glow: '#ff8a3d', glow2: '#ffe0a8', weapon: 'sword', plume: '#d8342c', skill: '대지 강타', lineCol: '#f3efe6' },
  rogue: { ko: '그림자 도적', en: 'Shadow Rogue', cloak: '#2a2238', shade: '#17121f', trim: '#3d3252', glow: '#c86bff', glow2: '#f0d2ff', weapon: 'dagger', scarf: '#e0413a', skill: '단검 투척', lineCol: '#e8d6ff' },
};
// 동작: [키, 한글, 영문, 프레임 수, 반복 여부]
export const ACTIONS = [
  ['attack', '공격', 'ATTACK', 8, 0], ['charge', '차지 공격', 'CHARGE', 14, 0], ['skill', '스킬', 'SKILL', 12, 0], ['hit', '피격', 'HIT', 6, 0], ['death', '사망', 'DEATH', 14, 0],
  ['idle', '대기', 'IDLE', 6, 1], ['run', '달리기', 'RUN', 8, 1],
];
export const FPS = 10;

const hash = (a, b = 0) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h ^= h >>> 13; return ((Math.imul(h, 1274126177) ^ (h >>> 16)) >>> 0) / 4294967296; };
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const eo = t => 1 - (1 - t) * (1 - t), ei = t => t * t;

// t: 0~1 (프레임 단위로 끊긴 값) → 자세
function pose(act, t, kind) {
  const P = { x: 0, y: 0, lean: 0, arm: -.35, reach: 0, legs: 0, crouch: 0, flash: 0, rot: 0, fade: 1, glow: 0, eye: 1 };
  if (act === 'idle') { P.y = Math.round(Math.sin(t * Math.PI * 2)); P.glow = .3 + .2 * Math.sin(t * Math.PI * 2); }
  if (act === 'run') { P.legs = t * Math.PI * 2; P.y = -Math.abs(Math.round(Math.sin(t * Math.PI * 4) * 1.4)); P.lean = .18; P.arm = -.1 + Math.sin(t * Math.PI * 2) * .25; }
  if (act === 'attack' && kind !== 'mage' && kind !== 'rogue') {
    // 프레임별 키 자세: [팔 각도, x, 기울기, 웅크림] — 준비 → 예비동작 정지 → 스미어 → 팔로스루 → 복귀
    const K = [[-.4, 0, 0, 0], [-1.9, -2, -.18, 1], [-2.1, -3, -.22, 2], [1.5, 6, .34, 1], [2.0, 7, .3, 1], [1.9, 6, .26, 1], [.6, 3, .1, 0], [-.3, 1, 0, 0]];
    const k = K[Math.min(7, Math.floor(t * 8))]; P.arm = k[0]; P.x = k[1]; P.lean = k[2]; P.crouch = k[3]; P.reach = t >= .375 && t < .625 ? 1 : 0;
    return P;
  }
  if (act === 'attack') {
    const wind = seg(t, 0, .3), hitT = seg(t, .3, .5), back = seg(t, .6, 1);
    P.arm = kind === 'mage' ? -.35 - wind * 1.3 + hitT * 2.4 - back * 1.1 : -.4 - wind * 1.6 + eo(hitT) * 3.2 - back * 1.6;
    P.x = Math.round(-wind * 2 + hitT * 5 - back * 3); P.lean = -wind * .15 + hitT * .3 - back * .15; P.reach = hitT * (1 - back);
    if (kind === 'rogue') { P.arm = -.2 + Math.sin(t * Math.PI * 4) * 1.1; P.x = Math.round(Math.sin(t * Math.PI * 2) * 3 + 1); P.reach = Math.abs(Math.sin(t * Math.PI * 4)); }
  }
  if (act === 'charge') {
    const c = seg(t, 0, .55), rel = seg(t, .55, .72), back = seg(t, .8, 1);
    P.crouch = c * 3 * (1 - rel); P.glow = c; P.arm = -.4 - c * 1.6 + eo(rel) * 3.4 - back * 1.4; P.x = Math.round(rel * (kind === 'mage' ? 2 : 12) * (1 - back)); P.lean = c * -.1 + rel * .35 - back * .25;
    P.reach = rel * (1 - back); if (c > 0 && c < 1) P.x += (Math.floor(t * 40) % 2 ? 1 : -1) * (c > .6 ? 1 : 0);
  }
  if (act === 'skill') {
    const a = seg(t, 0, .35), b = seg(t, .35, .8);
    if (kind === 'mage') { P.arm = -1.5 * a; P.glow = a + b; P.y = -Math.round(a * 2 * (1 - b)); }
    if (kind === 'knight') { P.y = -Math.round(Math.sin(a * Math.PI) * 9); P.arm = -2.1 * a + 2.6 * b; P.crouch = b * 2 * (1 - seg(t, .8, 1)); }
    if (kind === 'rogue') { P.arm = -.3 - a * 1.5 + eo(b) * 2.6; P.lean = -a * .2 + b * .3; P.reach = b; }
    if (kind === 'ronin') { const d = seg(t, .35, .5), back = seg(t, .85, 1); P.crouch = Math.round(a * 3 * (1 - d)); P.arm = -2.2 * (1 - d) + 1.8 * d; P.lean = -.15 * a * (1 - d) + .35 * d * (1 - back); P.x = Math.round(eo(d) * 26 * (1 - back) - back * 0); P.eye = 1; }
    if (kind === 'saber') { P.arm = a < 1 ? -2 * a : -2 + b * Math.PI * 4; P.crouch = Math.round(a * 2); P.y = -Math.round(Math.sin(b * Math.PI) * 4); }
  }
  if (act === 'hit') { const k = seg(t, 0, .35), r = seg(t, .35, 1); P.x = -Math.round(eo(k) * 5 - r * 3); P.lean = -.45 * (1 - r); P.flash = t < .2 ? 1 : 0; P.arm = .5; P.eye = t < .5 ? 0 : 1; }
  if (act === 'death') {
    const s = seg(t, 0, .3), f = seg(t, .3, .55), d = seg(t, .6, 1);
    P.x = -Math.round(s * 3 + f * 3); P.lean = -s * .3; P.rot = -ei(f) * Math.PI / 2; P.y = Math.round(f * 2); P.flash = t < .12 ? 1 : 0; P.fade = 1 - d; P.arm = .6; P.eye = t < .3 ? 1 : 0;
  }
  return P;
}

function line(g, x0, y0, x1, y1, col) { g.fillStyle = col; x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy; for (let i = 0; i < 200; i++) { g.fillRect(x0, y0, 1, 1); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } } }
const px = (g, x, y, col, w = 1, h = 1) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), w, h); };

// 캐릭터 본체 (픽셀 단위, 원점 = 발 사이 바닥)
function body(g, H, P, kind, t) {
  const c = H, legA = Math.sin(P.legs) * 3, legB = -legA, cr = P.crouch | 0;
  // 다리
  px(g, -3 + Math.round(legA), -5 + cr, c.shade, 2, 5 - cr); px(g, 1 + Math.round(legB), -5 + cr, c.shade, 2, 5 - cr);
  // 망토/몸통
  g.save(); g.rotate(P.lean); g.translate(0, cr);
  if (kind === 'saber') { const fl = Math.sin(t * 14) * 2; g.fillStyle = c.cape; g.beginPath(); g.moveTo(-3, -17); g.lineTo(-12 - P.x * .4, -6 + fl); g.lineTo(-9 - P.x * .3, -3 + fl); g.lineTo(-2, -8); g.closePath(); g.fill(); }
  g.fillStyle = c.cloak; g.beginPath(); g.moveTo(-4, -17); g.lineTo(4, -17); g.lineTo(7, -4); g.lineTo(-7, -4); g.closePath(); g.fill();
  g.fillStyle = c.shade; g.beginPath(); g.moveTo(-7, -4); g.lineTo(-2, -16); g.lineTo(-4, -4); g.closePath(); g.fill();
  px(g, -6, -5, c.trim, 13, 1);
  if (kind === 'knight') { px(g, -4, -12, c.trim, 8, 1); px(g, -1, -16, c.shade, 2, 11); }
  if (kind === 'rogue') { g.fillStyle = c.scarf; const fl = Math.sin(t * 20) * 1.5; g.fillRect(-4, -17, 8, 2); g.beginPath(); g.moveTo(-3, -16); g.lineTo(-10, -14 + fl); g.lineTo(-9, -12 + fl); g.lineTo(-3, -15); g.fill(); }
  // 머리
  g.fillStyle = c.cloak; g.beginPath(); g.arc(0, -21, 5, 0, Math.PI * 2); g.fill();
  if (kind === 'mage') { g.beginPath(); g.moveTo(-5, -22); g.lineTo(-2, -30); g.lineTo(4, -24); g.fill(); g.fillStyle = c.shade; g.fillRect(-1, -23, 6, 5); }
  if (kind === 'knight') { g.fillStyle = c.trim; g.fillRect(-5, -26, 10, 3); g.fillStyle = c.shade; g.fillRect(0, -22, 6, 2); g.fillStyle = c.plume; g.beginPath(); g.moveTo(-1, -26); g.quadraticCurveTo(-8, -31, -10, -24); g.lineTo(-7, -25); g.quadraticCurveTo(-4, -28, 1, -26); g.fill(); }
  if (kind === 'ronin') { g.fillStyle = c.hat; g.beginPath(); g.moveTo(-11, -24); g.lineTo(0, -31); g.lineTo(11, -24); g.lineTo(9, -23); g.lineTo(-9, -23); g.closePath(); g.fill(); g.fillStyle = c.trim; g.fillRect(-10, -24, 20, 1); }
  if (kind === 'saber') { g.fillStyle = c.cloak; g.beginPath(); g.moveTo(-5, -21); g.lineTo(-1, -28); g.lineTo(5, -22); g.fill(); g.fillStyle = c.shade; g.fillRect(0, -23, 6, 4); }
  if (kind === 'rogue') { g.fillStyle = c.shade; g.fillRect(0, -23, 6, 4); g.fillStyle = c.cloak; g.beginPath(); g.moveTo(-5, -21); g.lineTo(-7, -17); g.lineTo(-3, -18); g.fill(); }
  // 눈
  if (P.eye) { px(g, 2, -22, c.glow); px(g, 4, -22, c.glow); }
  g.restore();
}
function weapon(g, H, P, kind) {
  const c = H, cr = P.crouch | 0, sx = Math.round(Math.sin(P.lean) * 14) + 2, sy = -13 + cr, a = P.arm;
  const dx = Math.sin(a + Math.PI / 2), dy = -Math.cos(a + Math.PI / 2);
  if (kind === 'mage') { const L = 17, ex = sx + Math.cos(a - Math.PI / 2 + Math.PI / 2) * 0, x1 = sx + Math.sin(a) * L * .7 + 1, y1 = sy - Math.cos(a) * L * .7, x0 = sx - Math.sin(a) * L * .35, y0 = sy + Math.cos(a) * L * .35; line(g, x0, y0, x1, y1, c.wood); px(g, x1 - 1, y1 - 2, c.glow, 3, 3); px(g, x1, y1 - 1, c.glow2); px(g, sx - 1, sy - 1, c.cloak, 2, 2); return [x1, y1]; }
  if (kind === 'ronin' || kind === 'saber') {
    const L = kind === 'saber' ? 18 : 15, x1 = sx + Math.sin(a + 1.2) * L, y1 = sy - Math.cos(a + 1.2) * L;
    if (kind === 'saber') { line(g, sx, sy, x1, y1, c.glow); line(g, sx + 1, sy, x1 + 1, y1, c.glow2); px(g, sx - 1, sy - 1, '#5d5a66', 3, 2); }
    else { line(g, sx, sy, x1, y1, '#f4f6f8'); line(g, sx + dx * 2, sy + dy * 2, sx - dx * 2, sy - dy * 2, '#c33'); px(g, sx - 1, sy - 1, c.shade, 2, 2); }
    return [x1, y1];
  }
  const L = kind === 'knight' ? 13 : 7, x1 = sx + Math.sin(a + 1.2) * L, y1 = sy - Math.cos(a + 1.2) * L;
  line(g, sx, sy, x1, y1, kind === 'knight' ? '#e9eef4' : '#d9dbe6'); line(g, sx + dx * 2, sy + dy * 2, sx - dx * 2, sy - dy * 2, kind === 'knight' ? '#c9a24a' : '#6b5b7d');
  px(g, sx - 1, sy - 1, c.shade, 2, 2);
  if (kind === 'rogue') { const b = a + 2.4, x2 = sx - 4 + Math.sin(b) * 6, y2 = sy + 1 - Math.cos(b) * 6; line(g, sx - 4, sy + 1, x2, y2, '#d9dbe6'); }
  return [x1, y1];
}

// 초승달 아크: 원 하나를 칠하고, 살짝 비킨 원으로 지우면 깔끔한 베기 궤적이 남음
let CR = null;
export function crescent(g, cx, cy, R, dir, cut, col, sq = 1) {
  CR = CR || new OffscreenCanvas(SPR, SPR); const q = CR.getContext('2d'); q.clearRect(0, 0, SPR, SPR); q.save(); q.translate(cx, cy); q.rotate(dir); q.scale(1, sq);
  q.fillStyle = col; q.beginPath(); q.arc(0, 0, R, 0, Math.PI * 2); q.fill(); q.globalCompositeOperation = 'destination-out'; q.beginPath(); q.arc(-cut, -cut * .25, R * 1.02, 0, Math.PI * 2); q.fill(); q.restore();
  g.drawImage(CR, 0, 0);
}
function slash(g, c, f, ox, oy, R, dir) {
  // f: 0 = 스미어(가장 두꺼움), 1 = 팔로스루, 2 = 잔상 조각
  const cut = [9, 6, 3.5][f]; crescent(g, ox, oy, R, dir, cut, c.glow); crescent(g, ox, oy, R, dir, Math.max(1.5, cut * .4), c.glow2);
  if (f === 1) { const sx = ox + Math.cos(dir) * R + 2, sy = oy + Math.sin(dir) * R; px(g, sx - 3, sy, c.glow2, 7, 1); px(g, sx, sy - 3, c.glow2, 1, 7); px(g, sx - 1, sy - 1, '#fff', 3, 3); }
  if (f === 2) for (let i = 0; i < 6; i++) px(g, ox + R * .6 + hash(i, 5) * 12, oy - 8 + hash(i, 6) * 16, i % 2 ? c.glow : c.glow2);
}
const BLADE = { knight: 1, ronin: 1, saber: 1 };
// 효과(투명 레이어, 픽셀 단위로 직접 찍음)
function effects(g, H, act, t, kind, tip, P, ox, oy) {
  const c = H, rnd = (i, s = 0) => hash(i, s);
  if (act === 'attack' && BLADE[kind]) { const f = Math.floor(t * 8) - 3; if (f >= 0 && f < 3) slash(g, c, f, ox + 9, oy - 15, kind === 'saber' ? 18 : 15, .22); return; }
  if (act === 'attack' && kind === 'rogue') { for (let k = 0; k < 2; k++) { const f = Math.floor((t - k * .45) * 8) - 1; if (f >= 0 && f < 3) slash(g, c, f, ox + 6, oy - 15 + k * 3, 10, k ? -.5 : .5); } return; }
  if (act === 'attack') {
    const r = seg(t, .3, .62);
    if (kind === 'mage' && r > 0) { const bx = ox + 6 + r * 30; for (let i = 0; i < 9; i++) px(g, bx - i * 2.4, oy - 22 + Math.sin(i + t * 9), i ? c.glow : c.glow2, i < 2 ? 3 : 1, i < 2 ? 3 : 1); for (let i = 0; i < 6; i++) px(g, bx - rnd(i, 3) * 16, oy - 22 + (rnd(i, 4) - .5) * 8, c.glow); }
    if (kind !== 'mage' && r > 0 && r < 1) { const R = kind === 'knight' ? 15 : 9; for (let k = 0; k < 18; k++) { const a = -1.6 + k / 17 * 2.4 * eo(r); px(g, ox + 3 + Math.cos(a) * R, oy - 13 + Math.sin(a) * R, k > 13 ? c.glow2 : c.glow, 2, 1); } }
    if (kind === 'rogue') for (let k = 0; k < 2; k++) { const ph = seg(t, .15 + k * .4, .35 + k * .4); if (ph > 0 && ph < 1) for (let i = 0; i < 7; i++) px(g, ox + 8 + i * 1.6, oy - 17 + k * 4 + i * (k ? -.8 : .8), c.glow); }
  }
  if (act === 'charge') {
    const ch = seg(t, 0, .55), rel = seg(t, .55, .8);
    if (ch > 0 && ch < 1) for (let i = 0; i < 14; i++) { const a = rnd(i) * Math.PI * 2, d = (1 - ((ch * 2 + rnd(i, 1)) % 1)) * 16; px(g, tip[0] + Math.cos(a) * d, tip[1] + Math.sin(a) * d, i % 3 ? c.glow : c.glow2); }
    if (ch > .3 && rel === 0) { const s = 1 + Math.round(ch * 2); px(g, tip[0] - s, tip[1] - s, c.glow2, s * 2, s * 2); }
    if (rel > 0 && rel < 1) {
      if (kind === 'mage') { const L = rel * 40; for (let x = 0; x < L; x++) { const w = 3 + Math.round(Math.sin(x * .7 + t * 30) + 1); px(g, ox + 8 + x, oy - 22 - w / 2, x > L - 4 ? c.glow2 : c.glow, 1, w); } }
      else if (BLADE[kind] || kind === 'rogue') { for (let i = 0; i < 5; i++) px(g, ox - 6 - i * 5, oy - 16 + i % 2 * 3, c.glow, 4, 1); slash(g, c, Math.min(2, Math.floor(rel * 3)), ox + 6, oy - 15, 22, .1); }
      else { for (let i = 0; i < 4; i++) px(g, ox - 4 - i * 5, oy - 16 + i % 2 * 3, c.glow, 4, 1); const R = 19; for (let k = 0; k < 26; k++) { const a = -2 + k / 25 * 3.2 * eo(rel); px(g, ox + 4 + Math.cos(a) * R, oy - 13 + Math.sin(a) * R * .8, k > 20 ? c.glow2 : c.glow, 2, 2); } }
    }
  }
  if (act === 'skill') {
    const a = seg(t, 0, .35), b = seg(t, .35, 1);
    if (kind === 'mage') { for (let i = 0; i < 16; i++) { const ph = (b * 1.4 + rnd(i)) % 1, x = ox + (rnd(i, 2) - .5) * 22, y = oy - ph * 30; if (a > .5) px(g, x, y, i % 4 ? c.glow : c.glow2, 1, i % 5 ? 1 : 2); }
      if (b > 0) { const R = 6 + b * 12; for (let k = 0; k < 24; k++) { const q = k / 24 * Math.PI * 2; px(g, ox + Math.cos(q) * R, oy - 1 + Math.sin(q) * R * .3, c.glow); } }
      if (b > .2 && b < .9) for (const [dx, dy] of [[-7, -26], [8, -20], [-9, -14]]) { px(g, ox + dx, oy + dy - b * 6, c.glow2, 3, 1); px(g, ox + dx + 1, oy + dy - 1 - b * 6, c.glow2, 1, 3); } }
    if (kind === 'knight' && b > .1) { const w = seg(b, .1, .8); for (let s of [-1, 1]) for (let i = 0; i < 10; i++) { const x = ox + s * (4 + w * 26 - i * 2), hgt = Math.round((1 - i / 10) * 6 * (1 - w)); if (hgt > 0) px(g, x, oy - hgt, i < 2 ? c.glow2 : c.glow, 2, hgt); }
      for (let i = 0; i < 10; i++) px(g, ox + (rnd(i) - .5) * 30 * w, oy - 2 - rnd(i, 1) * 10 * (1 - w), '#9a8670', 2, 2); }
    if (kind === 'ronin') { if (a < 1) for (let i = 0; i < 8; i++) { const q = hash(i) * Math.PI * 2, d = (1 - a) * 14; px(g, ox + Math.cos(q) * d, oy - 12 + Math.sin(q) * d * .6, c.glow2); }
      if (b > 0 && b < .45) { for (let i = 0; i < 3; i++) px(g, ox - 10 - i * 9, oy - 16 + i, c.glow2, 6 - i, 1); px(g, ox - 40, oy - 14, c.glow, 46, 1); }
      if (b >= .3 && b < .75) { const f = Math.min(2, Math.floor((b - .3) / .15)); slash(g, c, f, ox - 14, oy - 14, 20, Math.PI * .02); slash(g, c, f, ox - 26, oy - 14, 14, Math.PI * .02); } }
    if (kind === 'saber' && a >= 1) { for (let k = 0; k < 2; k++) slash(g, c, 1 + k, ox + 2, oy - 13, 16 - k * 2, b * Math.PI * 4 + k * Math.PI); }
    if (kind === 'saber' && a < 1) for (let i = 0; i < 10; i++) { const q = hash(i) * Math.PI * 2, d = (1 - a) * 18; px(g, ox + Math.cos(q) * d, oy - 13 + Math.sin(q) * d, i % 2 ? c.glow : c.glow2); }
    if (kind === 'rogue' && b > .05) for (let k = 0; k < 3; k++) { const ph = seg(b, k * .12, .5 + k * .12); if (ph > 0 && ph < 1) { const x = ox + 8 + ph * 36, y = oy - 15 + (k - 1) * 4 * ph; line(g, x, y, x + 4, y, '#e6e8f0'); px(g, x - 3, y, c.glow, 3, 1); } }
  }
  if (act === 'hit') { const k = seg(t, 0, .5); if (k < 1) for (let i = 0; i < 10; i++) { const a = -Math.PI + (rnd(i) - .5) * 2.2 + Math.PI, d = 3 + k * 14 * (.5 + rnd(i, 1)); px(g, ox + 4 + Math.cos(a) * d, oy - 16 + Math.sin(a) * d, i % 3 ? '#ff4a3d' : '#fff'); }
    if (t < .35) for (let i = 0; i < 5; i++) px(g, ox + 5 + i, oy - 22 + (i % 2 ? i : -i), '#fff'); }
  if (act === 'death') { const d = seg(t, .55, 1); if (d > 0) for (let i = 0; i < 26; i++) { const x = ox - 14 + rnd(i) * 26, y = oy - 3 - rnd(i, 1) * 6 - d * (10 + rnd(i, 2) * 20); if (rnd(i, 3) < 1 - d * .7) px(g, x, y, i % 3 ? c.glow : c.cloak); } }
}

// 한 프레임: g는 64×64 저해상도 캔버스 컨텍스트
export function drawFrame(g, heroKey, actKey, frame, opt = {}) {
  const H = { ...HEROES[heroKey], ...(opt.colors || {}) }, A = ACTIONS.find(a => a[0] === actKey), n = A[3], t = (((frame % n) + n) % n) / n;
  const P = pose(actKey, t, heroKey); g.clearRect(0, 0, SPR, SPR);
  const ox = 24 + P.x, oy = GROUND + P.y;
  const tmp = opt._tmp || (opt._tmp = new OffscreenCanvas(SPR, SPR)), q = tmp.getContext('2d'); q.clearRect(0, 0, SPR, SPR);
  q.save(); q.translate(ox, oy); if (P.rot) { q.translate(-6, 0); q.rotate(P.rot); q.translate(6, 0); }
  body(q, H, P, heroKey, t); const tip = weapon(q, H, P, heroKey);
  q.restore();
  // 알파를 0/255로 끊어 픽셀 가장자리를 선명하게
  const d = q.getImageData(0, 0, SPR, SPR), p = d.data;
  for (let i = 3; i < p.length; i += 4) { p[i] = p[i] > 110 ? 255 : 0; if (P.flash && p[i]) { p[i - 3] = 255; p[i - 2] = 255; p[i - 1] = 255; } }
  if (P.fade < 1) for (let i = 0, k = 0; i < p.length; i += 4, k++) if (hash(k, 9) > P.fade) p[i + 3] = 0;
  if (H.line) { const m = new Uint8Array(SPR * SPR); for (let k = 0; k < m.length; k++) m[k] = p[k * 4 + 3] ? 1 : 0; const lc = [1, 3, 5].map(i => parseInt(H.line.slice(i, i + 2), 16));
    for (let y = 0; y < SPR; y++) for (let x = 0; x < SPR; x++) { const k = y * SPR + x; if (m[k]) continue; if ((x > 0 && m[k - 1]) || (x < SPR - 1 && m[k + 1]) || (y > 0 && m[k - SPR]) || (y < SPR - 1 && m[k + SPR])) { p.set([...lc, 255], k * 4); } } }
  q.putImageData(d, 0, 0); g.drawImage(tmp, 0, 0);
  if (opt.fx !== false) { const fx = opt._fx || (opt._fx = new OffscreenCanvas(SPR, SPR)), e = fx.getContext('2d'); e.clearRect(0, 0, SPR, SPR); const tipW = [tip[0] + ox, tip[1] + oy];
    effects(e, H, actKey, t, heroKey, P.rot ? [ox, oy - 10] : tipW, P, ox, oy);
    const fd = e.getImageData(0, 0, SPR, SPR), fp = fd.data; for (let i = 3; i < fp.length; i += 4) fp[i] = fp[i] > 100 ? 255 : 0; e.putImageData(fd, 0, 0); g.drawImage(fx, 0, 0); }
}
export function frameCount(actKey) { return ACTIONS.find(a => a[0] === actKey)[3]; }

// 크게 그리기: 회색 무대 + 바닥 반사 + 라벨 (게임 시트 미리보기와 같은 연출)
export function stage(g, W, H, heroKey, actKey, frame, opt = {}) {
  const scale = opt.scale || Math.floor(Math.min(W / SPR, H / SPR) * .9) || 1, low = opt._low || (opt._low = new OffscreenCanvas(SPR, SPR));
  drawFrame(low.getContext('2d'), heroKey, actKey, frame, opt);
  g.imageSmoothingEnabled = false;
  if (opt.bg !== false) { g.fillStyle = opt.bgColor || '#4a4a4c'; g.fillRect(0, 0, W, H); }
  const x = Math.round(W / 2 - SPR * scale / 2 + 8 * scale), y = Math.round(H / 2 - SPR * scale / 2 + (opt.label ? 6 * scale : 2 * scale));
  if (opt.reflect !== false) { g.save(); g.globalAlpha = .22; g.translate(x, y + GROUND * scale * 2); g.scale(1, -1); g.drawImage(low, 0, 0, SPR * scale, SPR * scale); g.restore();
    g.fillStyle = opt.bgColor || '#4a4a4c'; g.globalAlpha = .35; for (let i = 0; i < 6; i++) g.fillRect(x, y + (GROUND + 2 + i * 3) * scale, SPR * scale, scale); g.globalAlpha = 1; }
  g.drawImage(low, x, y, SPR * scale, SPR * scale);
  if (opt.label) { g.fillStyle = '#f2f2f2'; g.font = `bold ${Math.max(10, scale * 4)}px ui-monospace,Consolas,monospace`; g.textAlign = 'center'; g.fillText(opt.label, W / 2, y + 12 * scale); }
}
// 투명 스프라이트 시트 (가로로 프레임 나열)
export function sheet(heroKey, actKey, scale = 1, opt = {}) {
  const n = frameCount(actKey), c = new OffscreenCanvas(SPR * scale * n, SPR * scale), g = c.getContext('2d'), low = new OffscreenCanvas(SPR, SPR); g.imageSmoothingEnabled = false;
  for (let i = 0; i < n; i++) { drawFrame(low.getContext('2d'), heroKey, actKey, i, opt); g.drawImage(low, i * SPR * scale, 0, SPR * scale, SPR * scale); }
  return c;
}
