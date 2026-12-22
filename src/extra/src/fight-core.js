// Form Atlas · 캐릭터 타격 모션 (Canvas 2D, 800 × 480, 외부 라이브러리 없음)
// drawScene(ctx, moveIndex, progress 0~1, options) 한 번으로 한 장면을 그립니다.
// 공격자(왼쪽)와 상대(오른쪽)가 함께 움직이고, 히트스톱·타격광·잔상·화면 흔들림이 시간에 맞춰 계산됩니다.

const PI = Math.PI, TAU = PI * 2, GROUND = 380;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const EASE = {
  io: u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2,
  o: u => 1 - Math.pow(1 - u, 3),
  i: u => u * u * u,
  s: u => 1 - Math.pow(1 - u, 5),
};
const dir = a => [Math.sin(a), Math.cos(a)];
const LEN = { torso: 60, ua: 36, fa: 34, th: 45, sh: 43, head: 24 };

// 기본 자세: 각도는 0 = 아래, + 방향 = 앞쪽. 팔은 몸통 기울기를 따라가고 다리는 바닥 기준입니다.
export const GUARD = { x: 0, air: 0, lean: .14, head: -.06, aF: .55, eF: 2.15, aB: .25, eB: 2.45, lF: .45, kF: -.45, lB: -.45, kB: .17, tw: 0, swap: 0, w: 0 };
const SWORD = { aF: .8, eF: 1.25, w: -.55, aB: .72, eB: 1.35 };
const HAMMER = { aF: .6, eF: 1.0, w: .55, aB: .5, eB: 1.1 };
const JAB = { x: 16, lean: .3, aF: 1.62, eF: .04, lF: .55, kF: -.5, head: -.12 };
const CROSS = { x: 26, lean: .45, aB: 1.6, eB: .02, aF: .75, eF: 2.1, lB: -.75, kB: .35, lF: .6, kF: -.6, swap: 1, head: -.15 };
const HIGHKICK = { x: 6, lean: -.6, lF: 2.4, kF: -.06, lB: -.18, kB: .04, aF: .3, eF: 1.0, aB: -.5, eB: .5, head: .3 };

// [이름, 영문, 설명, 길이(ms), 대표 장면, 분류, 검색어, 정의]
export const MOVES = [
  ['펀치 · 잽', 'Jab', '앞손을 짧고 빠르게 뻗어 상대를 견제합니다.', 620, .36, '펀치', '주먹 때리기 타격 punch', {
    hits: [{ at: .32, tip: 'hF', kind: 'light', pow: .6, dmg: 12 }],
    keys: [[0, {}], [.16, { x: -6, lean: .1, aF: .45, eF: 2.3, lF: .4 }], [.32, JAB, 's'], [.5, { ...JAB, x: 12, lean: .26, aF: 1.55, eF: .1 }, 'o'], [.8, {}], [1, {}]] }],
  ['펀치 · 스트레이트', 'Cross', '뒷발을 밀며 뒷손으로 체중을 실어 곧게 칩니다.', 760, .42, '펀치', '주먹 때리기 강타 punch cross', {
    hits: [{ at: .38, tip: 'hB', kind: 'heavy', pow: .9, dmg: 24 }],
    keys: [[0, {}], [.2, { x: -10, lean: .05, aB: .1, eB: 2.6, lB: -.5, kB: .25 }], [.38, CROSS, 's'], [.56, { ...CROSS, x: 22, lean: .42, aB: 1.52, eB: .1, lB: -.7, kB: .3 }, 'o'], [.85, { swap: 1 }], [1, {}]] }],
  ['펀치 · 훅', 'Hook', '허리를 틀며 팔을 굽혀 옆에서 돌려 칩니다.', 780, .44, '펀치', '주먹 때리기 hook', {
    hits: [{ at: .4, tip: 'hF', kind: 'light', pow: .8, dmg: 18 }],
    keys: [[0, {}], [.2, { x: -4, lean: .05, aF: .9, eF: 1.6, tw: -.45 }], [.4, { x: 20, lean: .32, aF: 1.75, eF: .8, tw: .3, head: -.1, lF: .55, kF: -.55 }, 's'], [.6, { x: 16, lean: .3, aF: 1.9, eF: .95, tw: .32 }, 'o'], [.88, {}], [1, {}]] }],
  ['펀치 · 어퍼컷', 'Uppercut', '무릎을 굽혔다가 튀어 오르며 턱을 올려 칩니다. 상대가 뜹니다.', 980, .46, '펀치', '주먹 때리기 띄우기 launch', {
    hits: [{ at: .42, tip: 'hF', kind: 'launch', pow: 1, dmg: 36 }],
    keys: [[0, {}], [.24, { x: -2, lean: .35, aF: .25, eF: 1.3, lF: .85, kF: -1.25, lB: -.55, kB: .55, head: .1 }], [.42, { x: 16, lean: -.12, aF: 2.55, eF: .45, lF: .25, kF: -.1, lB: -.35, kB: .15, air: 22, head: -.35 }, 's'], [.6, { x: 14, lean: -.08, aF: 2.7, eF: .35, air: 14, head: -.3 }, 'o'], [.78, { x: 8, lean: .2, lF: .6, kF: -.8, lB: -.5, kB: .5 }, 'i'], [1, {}]] }],
  ['콤보 · 원투', 'One-Two', '잽으로 거리를 재고 바로 스트레이트를 꽂습니다.', 980, .56, '콤보', '연타 콤보 주먹 combo', {
    hits: [{ at: .26, tip: 'hF', kind: 'light', pow: .5, dmg: 10 }, { at: .52, tip: 'hB', kind: 'heavy', pow: .85, dmg: 22 }],
    keys: [[0, {}], [.12, { x: -4, lean: .1 }], [.26, JAB, 's'], [.36, { x: 8, lean: .2, aF: .6, eF: 2.1 }, 'o'], [.52, CROSS, 's'], [.68, { ...CROSS, x: 22, lean: .4, aB: 1.5, eB: .12 }, 'o'], [.9, { swap: 1 }], [1, {}]] }],
  ['콤보 · 3연타', 'Three-Hit Combo', '잽, 스트레이트, 하이킥으로 이어지는 기본 3연타입니다.', 1500, .64, '콤보', '연타 콤보 발차기 combo kick', {
    hits: [{ at: .17, tip: 'hF', kind: 'light', pow: .5, dmg: 10 }, { at: .34, tip: 'hB', kind: 'heavy', pow: .7, dmg: 18 }, { at: .62, tip: 'fF', kind: 'knock', pow: 1.1, dmg: 40 }],
    keys: [[0, {}], [.08, { x: -4 }], [.17, JAB, 's'], [.24, { x: 8, lean: .2 }, 'o'], [.34, CROSS, 's'], [.44, { x: 20, lean: .25 }, 'o'], [.52, { x: 14, lean: .05, lF: 1.5, kF: -2.0, aF: .6, eF: 1.4, aB: -.2, eB: .8 }], [.62, { ...HIGHKICK, x: 16 }, 's'], [.74, { ...HIGHKICK, x: 14, lean: -.5, lF: 2.25, kF: -.2 }, 'o'], [.88, { x: 8, lF: .8, kF: -1.3 }], [1, {}]] }],
  ['발차기 · 앞차기', 'Front Kick', '무릎을 접어 올린 뒤 발바닥으로 밀어 찹니다. 상대가 밀려납니다.', 900, .46, '발차기', '킥 발 때리기 kick push', {
    hits: [{ at: .42, tip: 'fF', kind: 'knock', pow: 1, dmg: 28 }],
    keys: [[0, {}], [.22, { x: -4, lean: -.02, lF: 1.55, kF: -2.25, aF: .7, eF: 1.9 }], [.42, { x: 12, lean: -.28, lF: 1.5, kF: -.04, lB: -.18, kB: .02, aF: .5, eF: 1.6, aB: 0, eB: 1.8 }, 's'], [.56, { x: 10, lean: -.25, lF: 1.45, kF: -.2, lB: -.18, kB: .02, aF: .5, eF: 1.6, aB: 0, eB: 1.8 }, 'o'], [.72, { x: 8, lF: 1.3, kF: -2.0 }], [1, {}]] }],
  ['발차기 · 하이킥', 'High Kick', '몸을 뒤로 젖히며 발등으로 머리 높이를 찹니다.', 960, .49, '발차기', '킥 발 때리기 kick', {
    hits: [{ at: .45, tip: 'fF', kind: 'knock', pow: .9, dmg: 32 }],
    keys: [[0, {}], [.2, { x: -2, lean: .08, lF: 1.2, kF: -1.9 }], [.45, HIGHKICK, 's'], [.6, { ...HIGHKICK, lean: -.55, lF: 2.3, kF: -.15 }, 'o'], [.78, { x: 4, lF: 1.1, kF: -1.8 }], [1, {}]] }],
  ['발차기 · 돌려차기', 'Spin Kick', '한 바퀴 돌아 원심력을 실은 발로 크게 찹니다.', 1150, .58, '발차기', '킥 회전 발 때리기 spin kick', {
    hits: [{ at: .55, tip: 'fF', kind: 'knock', pow: 1.2, dmg: 44 }],
    keys: [[0, {}], [.18, { x: -6, lean: .1, tw: -.4, lF: .6, kF: -.7 }], [.42, { x: 4, lean: -.2, tw: 3.6, lF: 1.4, kF: -1.6, aF: .4, eF: 1.4, aB: -.4, eB: .8, air: 6 }, 'i'], [.55, { x: 10, lean: -.55, tw: TAU, lF: 2.05, kF: -.05, lB: -.2, kB: .05, aF: .3, eF: .9, aB: -.5, eB: .5, head: .2 }, 's'], [.7, { x: 10, lean: -.5, tw: TAU, lF: 1.95, kF: -.15, lB: -.2, kB: .05 }, 'o'], [.86, { x: 6, tw: TAU, lF: 1.0, kF: -1.6 }], [1, { tw: TAU }]] }],
  ['근접 · 무릎 차기', 'Knee Strike', '상대를 끌어당기며 무릎을 높게 올려 칩니다.', 820, .46, '근접', '니킥 무릎 근접 때리기 knee', {
    hits: [{ at: .42, tip: 'kF', kind: 'heavy', pow: .9, dmg: 26 }],
    keys: [[0, {}], [.2, { x: 4, lean: .2, aF: 1.8, eF: .9, aB: 1.7, eB: 1.0, lF: .9, kF: -1.2 }], [.42, { x: 24, lean: -.1, lF: 1.95, kF: -2.55, lB: -.15, kB: .05, aF: 1.2, eF: .4, aB: 1.1, eB: .5, air: 8 }, 's'], [.6, { x: 22, lean: -.05, lF: 1.85, kF: -2.4, lB: -.15, kB: .05, aF: 1.3, eF: .5, aB: 1.2, eB: .6, air: 4 }, 'o'], [.8, { x: 10, lF: .9, kF: -1.3 }], [1, {}]] }],
  ['근접 · 팔꿈치', 'Elbow', '몸을 틀어 팔꿈치 끝으로 짧게 내리찍습니다.', 760, .44, '근접', '엘보 팔꿈치 근접 때리기 elbow', {
    hits: [{ at: .4, tip: 'eF', kind: 'heavy', pow: .8, dmg: 22 }],
    keys: [[0, {}], [.2, { x: -4, lean: .05, aF: .6, eF: 2.4, tw: -.35 }], [.4, { x: 24, lean: .4, aF: 1.75, eF: 2.56, tw: .3, head: -.1, lF: .6, kF: -.6 }, 's'], [.6, { x: 22, lean: .38, aF: 1.8, eF: 2.5, tw: .3, lF: .6, kF: -.6 }, 'o'], [.86, {}], [1, {}]] }],
  ['무기 · 내려베기', 'Overhead Slash', '검을 머리 위로 들었다가 앞으로 크게 내려 벱니다.', 940, .48, '무기', '검 칼 베기 sword slash', {
    weapon: 'sword', base: SWORD, hits: [{ at: .44, tip: 'blade', kind: 'heavy', pow: 1, dmg: 40 }],
    keys: [[0, {}], [.24, { x: -6, lean: -.1, aF: 2.9, eF: .6, w: .2, aB: 2.8, eB: .7, head: .1 }], [.44, { x: 30, lean: .45, aF: 1.0, eF: .15, w: -.4, aB: .95, eB: .2, lF: .65, kF: -.75, lB: -.6, kB: .3 }, 's'], [.62, { x: 28, lean: .42, aF: .9, eF: .15, w: -.45, aB: .85, eB: .2, lF: .65, kF: -.75, lB: -.6, kB: .3 }, 'o'], [.85, {}], [1, {}]] }],
  ['무기 · 찌르기', 'Thrust', '검을 허리로 당겼다가 한 발 들어가며 곧게 찌릅니다.', 820, .46, '무기', '검 칼 찌르기 sword thrust', {
    weapon: 'sword', base: SWORD, hits: [{ at: .42, tip: 'blade', kind: 'heavy', pow: .9, dmg: 34 }],
    keys: [[0, {}], [.22, { x: -12, lean: 0, aF: .2, eF: 1.9, w: -.6 }], [.42, { x: 34, lean: .42, aF: 1.4, eF: .05, w: -.3, aB: .6, eB: 1.8, lF: .75, kF: -.8, lB: -.75, kB: .4 }, 's'], [.6, { x: 30, lean: .4, aF: 1.38, eF: .08, w: -.3, aB: .6, eB: 1.8, lF: .75, kF: -.8, lB: -.75, kB: .4 }, 'o'], [.85, {}], [1, {}]] }],
  ['무기 · 회전베기', 'Spin Slash', '검을 펼친 채 두 바퀴 돌며 연속으로 벱니다.', 1250, .66, '무기', '검 칼 회전 베기 sword spin', {
    weapon: 'sword', base: SWORD, hits: [{ at: .38, tip: 'blade', kind: 'light', pow: .7, dmg: 18 }, { at: .64, tip: 'blade', kind: 'knock', pow: 1.1, dmg: 32 }],
    keys: [[0, {}], [.14, { x: -6, lean: .1, tw: -.5, aF: .5, eF: 1.6, w: -.4 }], [.38, { x: 6, lean: .2, tw: TAU, aF: 1.25, eF: .05, w: 0, air: 8, lF: .8, kF: -.9 }, 'io'], [.64, { x: 16, lean: .28, tw: TAU * 2, aF: 1.25, eF: .05, w: 0, air: 4, lF: .65, kF: -.65 }, 'io'], [.82, { x: 14, lean: .22, tw: TAU * 2, aF: 1.1, eF: .2, w: -.1 }, 'o'], [1, { tw: TAU * 2 }]] }],
  ['무기 · 해머 내려찍기', 'Hammer Smash', '해머를 크게 들어 땅을 내려찍고 충격파를 만듭니다.', 1300, .54, '무기', '망치 해머 내려찍기 충격파 hammer smash', {
    weapon: 'hammer', base: HAMMER, shock: true, hits: [{ at: .5, tip: 'blade', kind: 'launch', pow: .85, dmg: 48 }],
    keys: [[0, {}], [.3, { x: -4, lean: -.25, aF: 3.0, eF: .3, w: .3, aB: 2.9, eB: .35, head: .15, lF: .5, kF: -.6 }], [.5, { x: 22, lean: .8, aF: .75, eF: .05, w: -.85, aB: .7, eB: .1, lF: .95, kF: -1.3, lB: -.8, kB: .5 }, 's'], [.7, { x: 22, lean: .76, aF: .75, eF: .05, w: -.85, aB: .7, eB: .1, lF: .95, kF: -1.3, lB: -.8, kB: .5 }, 'o'], [.9, {}], [1, {}]] }],
  ['돌진 · 대시 펀치', 'Dash Punch', '낮게 깔려 순식간에 거리를 좁히고 주먹을 꽂습니다.', 1000, .5, '돌진·공중', '대시 돌진 잔상 주먹 dash punch', {
    ghost: true, dust: [.16], hits: [{ at: .46, tip: 'hF', kind: 'knock', pow: 1.1, dmg: 38 }],
    keys: [[0, { x: -150 }], [.14, { x: -160, lean: .3, lF: .8, kF: -1.1, lB: -.6, kB: .6, aF: .5, eF: 1.9 }], [.38, { x: -10, lean: .65, lF: 1.1, kF: -.6, lB: -1.0, kB: .3, aF: .9, eF: 1.5, air: 10 }, 'i'], [.46, { ...JAB, x: 24, lean: .5, lB: -.85, kB: .4, lF: .7, kF: -.7 }, 's'], [.64, { ...JAB, x: 22, lean: .45, aF: 1.55, eF: .1, lB: -.85, kB: .4, lF: .7, kF: -.7 }, 'o'], [.9, { x: 10 }], [1, { x: 10 }]] }],
  ['공중 · 점프 내려찍기', 'Dive Smash', '높이 뛰어올라 주먹으로 땅을 내려찍습니다. 주변이 흔들립니다.', 1350, .6, '돌진·공중', '점프 공중 내려찍기 충격파 dive', {
    shock: true, dust: [.58], hits: [{ at: .58, tip: 'hF', kind: 'down', pow: 1.2, dmg: 52 }],
    keys: [[0, {}], [.16, { x: -6, lean: .3, lF: .9, kF: -1.35, lB: -.6, kB: .7, aF: .3, eF: 1.6, aB: .1, eB: 1.8 }], [.36, { x: 30, air: 104, lean: -.1, lF: 1.6, kF: -2.3, lB: .7, kB: -1.9, aF: 2.6, eF: .6, aB: 2.4, eB: .8, head: -.2 }, 'o'], [.5, { x: 50, air: 78, lean: .5, lF: 1.3, kF: -2.0, lB: .5, kB: -1.6, aF: 2.9, eF: .4 }], [.58, { x: 58, air: 0, lean: .85, aF: .75, eF: .05, lF: 1.0, kF: -1.5, lB: -.7, kB: .4, head: -.2 }, 'i'], [.75, { x: 56, lean: .75, aF: .8, eF: .1, lF: 1.0, kF: -1.5, lB: -.7, kB: .4 }, 'o'], [.92, { x: 50 }], [1, { x: 50 }]] }],
  ['피격 · 넉다운', 'Knockdown', '크게 감아 친 한 방에 상대가 뒤로 날아가 쓰러집니다.', 1300, .5, '피격', '다운 쓰러짐 피격 죽음 knockdown', {
    hits: [{ at: .45, tip: 'hB', kind: 'down', pow: 1.3, dmg: 64 }],
    keys: [[0, {}], [.28, { x: -16, lean: -.1, aB: -.4, eB: 2.2, tw: -.5, lB: -.55, kB: .4, head: .1 }], [.45, { ...CROSS, x: 30, lean: .55, tw: .25, lB: -.85, kB: .45, lF: .65, kF: -.65, head: -.2 }, 's'], [.62, { ...CROSS, x: 28, lean: .5, aB: 1.5, eB: .1, tw: .2, lB: -.8, kB: .4, lF: .65, kF: -.65 }, 'o'], [.85, { swap: 1 }], [1, {}]] }],
  ['피격 · 경직', 'Hit Stun', '가벼운 연타에 상대가 맞을 때마다 고개가 젖혀지고 멈칫합니다.', 1100, .42, '피격', '경직 맞기 피격 hit stun react', {
    hits: [{ at: .2, tip: 'hF', kind: 'light', pow: .55, dmg: 8 }, { at: .4, tip: 'hF', kind: 'light', pow: .6, dmg: 9 }, { at: .6, tip: 'hF', kind: 'light', pow: .7, dmg: 11 }],
    keys: [[0, {}], [.12, { x: 2, lean: .18 }], [.2, JAB, 's'], [.3, { x: 10, lean: .22 }, 'o'], [.4, JAB, 's'], [.5, { x: 10, lean: .22 }, 'o'], [.6, { ...JAB, x: 18 }, 's'], [.74, { ...JAB, x: 14, aF: 1.5, eF: .12 }, 'o'], [.92, {}], [1, {}]] }],
];

export const DEFAULTS = { color: '#ff4b3e', speed: 100, opponent: true, spark: true, trail: true, shake: true, hitstop: true, numbers: true, bg: true };

function lerpPose(a, b, u) { const r = {}; for (const k in a) r[k] = a[k] + (b[k] - a[k]) * u; return r; }
function poseAt(move, t) {
  const D = move[7], base = { ...GUARD, ...(D.base || {}) }, keys = D.keys;
  const full = k => ({ ...base, ...k[1] });
  if (t <= keys[0][0]) return full(keys[0]);
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) { const a = keys[i - 1], b = keys[i], u = (t - a[0]) / Math.max(1e-6, b[0] - a[0]); return lerpPose(full(a), full(b), EASE[b[2] || 'io'](clamp(u))); }
  }
  return full(keys[keys.length - 1]);
}

// 관절 위치 계산 (허리 = 원점, 앞쪽 = +x)
function rig(P) {
  const L = P.lean, sh = [Math.sin(L) * LEN.torso, -Math.cos(L) * LEN.torso];
  const hd = P.lean + P.head, head = [sh[0] + Math.sin(hd) * 32, sh[1] - Math.cos(hd) * 32];
  const arm = (a, e, s) => { const A = a + L, el = [s[0] + dir(A)[0] * LEN.ua, s[1] + dir(A)[1] * LEN.ua], B = A + e, h = [el[0] + dir(B)[0] * LEN.fa, el[1] + dir(B)[1] * LEN.fa]; return { s, el, h, A, B }; };
  const leg = (l, k, hp) => { const kn = [hp[0] + dir(l)[0] * LEN.th, hp[1] + dir(l)[1] * LEN.th], S = l + k, f = [kn[0] + dir(S)[0] * LEN.sh, kn[1] + dir(S)[1] * LEN.sh]; return { hp, kn, f, S }; };
  const F = arm(P.aF, P.eF, [sh[0] + 3, sh[1] + 6]), Bk = arm(P.aB, P.eB, [sh[0] - 4, sh[1] + 6]);
  const lf = leg(P.lF, P.kF, [3, 2]), lb = leg(P.lB, P.kB, [-3, 2]);
  return { sh, head, hd, F, B: Bk, lf, lb };
}
function weaponLen(kind) { return kind === 'hammer' ? 78 : 108; }

function place(P, R, baseX, facing, lie = 0) {
  const sx = Math.cos(P.tw) * facing;
  const low = Math.max(R.lf.f[1], R.lb.f[1]) + 9;
  let y = GROUND - low - P.air;
  if (lie) y = y + (GROUND - 18 - y) * lie;
  return { X: baseX + P.x * facing, Y: y, sx };
}
function world(T, p) { return [T.X + T.sx * p[0], T.Y + p[1]]; }

function tipLocal(R, P, tip, weapon) {
  if (tip === 'hF') return R.F.h; if (tip === 'hB') return R.B.h; if (tip === 'eF') return R.F.el;
  if (tip === 'fF') return [R.lf.f[0] + dir(R.lf.S + PI / 2)[0] * 14, R.lf.f[1]]; if (tip === 'kF') return R.lf.kn;
  const a = R.F.B + (P.w || 0), d = dir(a), l = weaponLen(weapon); return [R.F.h[0] + d[0] * l, R.F.h[1] + d[1] * l];
}

// ───── 그리기 ─────
function capsule(g, a, b, r1, r2) {
  const an = Math.atan2(b[1] - a[1], b[0] - a[0]);
  g.beginPath(); g.arc(a[0], a[1], r1, an + PI / 2, an - PI / 2); g.arc(b[0], b[1], r2, an - PI / 2, an + PI / 2); g.closePath();
}
function rrect(g, cx, cy, w, h, r, ang) { g.save(); g.translate(cx, cy); g.rotate(ang); g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, r); g.restore(); }
function shadeFill(g, fill, out, ow) { g.fillStyle = fill; g.fill(); if (ow) { g.lineWidth = ow; g.strokeStyle = out; g.stroke(); } }

const SKIN_A = { face: '#f4c7a3', hair: '#1d2038', suit: '#f3efe6', shade: '#cfc8bb', out: '#12152a', belt: '#1b1e33', glove: null, shoe: '#262a44', visor: '#161a2f', eye: null, band: null };
const SKIN_B = { suit: '#4a4f86', shade: '#363a68', out: '#0c0e1f', belt: '#ffd166', glove: '#ffd166', shoe: '#1a1c36', visor: '#0f1124', eye: '#ffd166', band: '#ffd166' };

function drawFighter(g, P, R, T, skin, accent, time, alpha = 1, ghost = null) {
  const glove = ghost || skin.glove || accent, band = ghost || skin.band || accent, eye = ghost || skin.eye || accent;
  const C = k => ghost || skin[k];
  g.save(); g.globalAlpha *= alpha; g.translate(T.X, T.Y); g.scale(T.sx, 1); g.lineJoin = 'round'; g.lineCap = 'round';
  const limb = (pairs, color) => {
    for (const [a, b, r1, r2] of pairs) { capsule(g, a, b, r1 + 3.2, r2 + 3.2); g.fillStyle = C('out'); g.fill(); }
    for (const [a, b, r1, r2] of pairs) { capsule(g, a, b, r1, r2); g.fillStyle = color; g.fill(); }
    if (!ghost) for (const [a, b, r1, r2] of pairs) { const o = [-r1 * .28, -r1 * .32]; capsule(g, [a[0] + o[0], a[1] + o[1]], [b[0] + o[0], b[1] + o[1]], r1 * .38, r2 * .34); g.fillStyle = 'rgba(255,255,255,.22)'; g.fill(); }
  };
  const fist = (A, col) => { rrect(g, A.h[0], A.h[1], 25, 22, 8, A.B); shadeFill(g, col, C('out'), 3.2); if (!ghost) { rrect(g, A.h[0] - 3, A.h[1] - 4, 12, 6, 3, A.B); g.fillStyle = 'rgba(255,255,255,.35)'; g.fill(); } };
  const foot = (Lg, col) => { const a = Lg.S + PI / 2, d = dir(a); rrect(g, Lg.f[0] + d[0] * 7, Lg.f[1] + d[1] * 7 + 2, 32, 14, 6, a - PI / 2); shadeFill(g, col, C('out'), 3.2); };
  const weapon = (A) => {
    if (!P.weapon) return; const a = A.B + (P.w || 0), d = dir(a), n = [-d[1], d[0]], h = A.h;
    if (P.weapon === 'sword') {
      const l = weaponLen('sword'), tip = [h[0] + d[0] * l, h[1] + d[1] * l], b0 = [h[0] + d[0] * 14, h[1] + d[1] * 14];
      g.beginPath(); g.moveTo(b0[0] + n[0] * 5, b0[1] + n[1] * 5); g.lineTo(tip[0] - d[0] * 14 + n[0] * 4, tip[1] - d[1] * 14 + n[1] * 4); g.lineTo(tip[0], tip[1]); g.lineTo(tip[0] - d[0] * 14 - n[0] * 4, tip[1] - d[1] * 14 - n[1] * 4); g.lineTo(b0[0] - n[0] * 5, b0[1] - n[1] * 5); g.closePath();
      shadeFill(g, ghost || '#e8eeff', C('out'), 3); if (!ghost) { g.beginPath(); g.moveTo(b0[0], b0[1]); g.lineTo(tip[0] - d[0] * 10, tip[1] - d[1] * 10); g.strokeStyle = accent; g.lineWidth = 2; g.globalAlpha *= .8; g.stroke(); g.globalAlpha /= .8; }
      g.beginPath(); g.moveTo(h[0] + d[0] * 12 + n[0] * 13, h[1] + d[1] * 12 + n[1] * 13); g.lineTo(h[0] + d[0] * 12 - n[0] * 13, h[1] + d[1] * 12 - n[1] * 13); g.lineWidth = 9; g.strokeStyle = C('out'); g.stroke(); g.lineWidth = 4.5; g.strokeStyle = ghost || '#ffd166'; g.stroke();
    } else {
      const l = weaponLen('hammer'), e = [h[0] + d[0] * l, h[1] + d[1] * l], s = [h[0] - d[0] * 16, h[1] - d[1] * 16];
      g.beginPath(); g.moveTo(s[0], s[1]); g.lineTo(e[0], e[1]); g.lineWidth = 11; g.strokeStyle = C('out'); g.stroke(); g.lineWidth = 6; g.strokeStyle = ghost || '#8a5a3c'; g.stroke();
      rrect(g, e[0], e[1], 30, 54, 7, a); shadeFill(g, ghost || '#9aa3c4', C('out'), 3.5);
      if (!ghost) { rrect(g, e[0], e[1], 30, 12, 3, a); g.fillStyle = accent; g.fill(); }
    }
  };
  const armPairs = A => [[A.s, A.el, 10.5, 9], [A.el, A.h, 9, 7.5]];
  const legPairs = Lg => [[Lg.hp, Lg.kn, 13.5, 11], [Lg.kn, Lg.f, 10.5, 8]];
  // 머리 띠 꼬리 (뒤쪽에서 흩날림)
  const hx = R.head[0], hy = R.head[1], back = dir(R.hd - PI / 2);
  if (!ghost) for (const k of [0, 1]) { const w = Math.sin(time * 18 + k * 1.7) * 7, bx = hx + back[0] * -18, by = hy - 6; g.beginPath(); g.moveTo(bx, by); g.bezierCurveTo(bx - 22, by - 4 + w, bx - 34, by + 8 - w, bx - 52 - k * 6, by + 4 + w + k * 9); g.lineWidth = 9; g.strokeStyle = C('out'); g.stroke(); g.lineWidth = 4.5; g.strokeStyle = band; g.stroke(); }
  if (P.swap < .5) { limb(armPairs(R.B), C('shade')); fist(R.B, glove); }
  limb(legPairs(R.lb), C('shade')); foot(R.lb, C('shoe'));
  // 몸통
  capsule(g, [0, 0], R.sh, 22, 27); shadeFill(g, C('suit'), C('out'), 3.2);
  if (!ghost) { if (skin.face) { g.beginPath(); g.moveTo(R.sh[0] * .45 + 2, R.sh[1] * .45); g.lineTo(R.sh[0] + 14, R.sh[1] + 8); g.lineTo(R.sh[0] - 2, R.sh[1] + 4); g.closePath(); g.fillStyle = skin.face; g.fill(); g.lineWidth = 2.6; g.strokeStyle = C('out'); g.stroke(); }
    capsule(g, [-6, -8], [R.sh[0] - 8, R.sh[1] + 6], 7, 9); g.fillStyle = 'rgba(255,255,255,.2)'; g.fill();
    const tn = [Math.cos(P.lean), Math.sin(P.lean)]; g.beginPath(); g.moveTo(-tn[0] * 24, -tn[1] * 24 + 2); g.lineTo(tn[0] * 24, tn[1] * 24 + 2); g.lineWidth = 11; g.strokeStyle = C('out'); g.stroke(); g.lineWidth = 7; g.strokeStyle = C('belt'); g.stroke();
    g.beginPath(); g.moveTo(R.sh[0] * .7 + 6, R.sh[1] * .7); g.lineTo(R.sh[0] + 2, R.sh[1] + 10); g.lineWidth = 2.4; g.strokeStyle = 'rgba(0,0,0,.25)'; g.stroke(); }
  limb(legPairs(R.lf), C('suit')); foot(R.lf, C('shoe'));
  // 머리
  g.beginPath(); g.arc(hx, hy, LEN.head + 3.2, 0, TAU); g.fillStyle = C('out'); g.fill();
  g.beginPath(); g.arc(hx, hy, LEN.head, 0, TAU); g.fillStyle = ghost || skin.face || C('suit'); g.fill();
  if (!ghost) {
    g.save(); g.translate(hx, hy); g.rotate(R.hd);
    g.beginPath(); g.arc(-5, -7, 11, 0, TAU); g.fillStyle = 'rgba(255,255,255,.22)'; g.fill();
    if (skin.face) {
      // 머리카락: 뒤통수와 정수리를 덮는 뾰족한 실루엣
      g.beginPath(); g.moveTo(14, -16); g.lineTo(6, -27); g.lineTo(-2, -21); g.lineTo(-10, -31); g.lineTo(-15, -20); g.lineTo(-27, -24); g.lineTo(-24, -12); g.lineTo(-33, -6); g.lineTo(-24, 0); g.lineTo(-27, 10); g.lineTo(-17, 8); g.lineTo(-12, 16); g.arc(0, 0, LEN.head, 2.1, -1.0, false); g.closePath(); g.fillStyle = skin.hair; g.fill(); g.lineWidth = 3.2; g.strokeStyle = C('out'); g.stroke();
      g.beginPath(); g.arc(-4, 4, 4.5, 0, TAU); g.fillStyle = skin.face; g.fill(); g.lineWidth = 2.4; g.stroke();
      g.beginPath(); g.roundRect(12, -5, 5, 9, 2.5); g.fillStyle = C('out'); g.fill();
      g.beginPath(); g.moveTo(9, -10); g.lineTo(20, -8); g.lineWidth = 3; g.stroke();
      g.beginPath(); g.moveTo(16, 11); g.lineTo(21, 10); g.lineWidth = 2.2; g.stroke();
      g.beginPath(); g.arc(0, 0, LEN.head + .5, -2.7, -.35); g.lineWidth = 7; g.strokeStyle = band; g.stroke();
    } else {
      g.beginPath(); g.roundRect(-2, -6, 28, 13, 6.5); g.fillStyle = C('visor'); g.fill();
      g.shadowColor = eye; g.shadowBlur = 12; g.beginPath(); g.roundRect(12, -3, 10, 6, 3); g.fillStyle = eye; g.fill(); g.shadowBlur = 0;
      g.beginPath(); g.arc(0, 0, LEN.head - 1, -2.6, -.55); g.lineWidth = 6; g.strokeStyle = band; g.stroke();
    }
    g.restore();
  }
  if (P.swap >= .5) { limb(armPairs(R.B), C('shade')); fist(R.B, glove); }
  limb(armPairs(R.F), C('suit')); weapon(R.F); fist(R.F, glove);
  g.restore();
}

// 시간 변환: 타격 순간 잠깐 멈추는 히트스톱
function timing(D, t, on) {
  const stops = D.hits.map(h => on ? .045 * Math.min(1.4, h.pow) : 0), total = stops.reduce((a, b) => a + b, 0), k = 1 - total;
  let acc = 0; const real = D.hits.map((h, i) => { const r = h.at * k + acc; acc += stops[i]; return r; });
  let tt = t, pass = 0;
  for (let i = 0; i < D.hits.length; i++) { if (t < real[i]) { tt = (t - pass) / k; break; } if (t < real[i] + stops[i]) { tt = D.hits[i].at; break; } pass += stops[i]; tt = (t - pass) / k; }
  return { tt: clamp(tt), real };
}

function reaction(D, tt, dur) {
  const P = { ...GUARD }; let lie = 0, flash = 0;
  for (const h of D.hits) {
    const dt = (tt - h.at) * dur; if (dt < 0) continue;
    const p = h.pow, e = Math.exp(-dt / 150) * (1 - Math.exp(-dt / 22)), e2 = Math.exp(-dt / 320) * (1 - Math.exp(-dt / 30));
    flash = Math.max(flash, Math.exp(-dt / 70));
    P.lean -= .55 * p * e; P.head -= .7 * p * e; P.aF += .8 * e; P.eF -= 1.1 * e; P.aB -= .4 * e;
    P.x -= (h.kind === 'light' ? 16 : 26) * p * (1 - Math.exp(-dt / 90));
    if (h.kind === 'heavy') { P.lean -= .3 * p * e2; P.x -= 18 * p * (1 - Math.exp(-dt / 140)); }
    if (h.kind === 'knock') { P.lean -= .55 * p * e2; P.x -= 46 * p * (1 - Math.exp(-dt / 170)); P.lF -= .5 * e2; P.lB += .2 * e2; }
    if (h.kind === 'launch') { const T1 = 520 * p, u = clamp(dt / T1); P.air += 92 * p * Math.sin(PI * u); P.lean -= 1.2 * Math.min(1, dt / 220); P.x -= 34 * p * u; P.lF += .6 * (1 - u); P.kF -= .9 * (1 - u); if (dt > T1) lie = Math.max(lie, clamp((dt - T1) / 160)); }
    if (h.kind === 'down') { const u = clamp(dt / 420); P.air += 70 * p * Math.sin(PI * u); P.x -= 62 * p * EASE.o(u); P.lean -= 1.4 * Math.min(1, dt / 260); lie = Math.max(lie, clamp((dt - 300) / 220)); }
  }
  if (lie > 0) { const L = { lean: -1.52, head: .25, aF: -1.1, eF: .5, aB: -.6, eB: .3, lF: 1.45, kF: -.15, lB: 1.3, kB: -.3, air: 0 }; for (const k in L) P[k] += (L[k] - P[k]) * lie; }
  return { P, lie, flash };
}

function background(g, accent) {
  const sky = g.createLinearGradient(0, 0, 0, 480); sky.addColorStop(0, '#1b1f3d'); sky.addColorStop(.72, '#11132a'); sky.addColorStop(1, '#0b0c1c');
  g.fillStyle = sky; g.fillRect(0, 0, 800, 480);
  const spot = g.createRadialGradient(400, 230, 10, 400, 260, 360); spot.addColorStop(0, accent + '30'); spot.addColorStop(.55, accent + '0c'); spot.addColorStop(1, accent + '00'); g.fillStyle = spot; g.fillRect(0, 0, 800, 480);
  const fl = g.createLinearGradient(0, GROUND - 6, 0, 480); fl.addColorStop(0, '#2a2f5a'); fl.addColorStop(1, '#0d0f22'); g.fillStyle = fl; g.fillRect(0, GROUND - 4, 800, 480 - GROUND + 4);
  g.save(); g.strokeStyle = 'rgba(160,170,255,.09)'; g.lineWidth = 1;
  for (let i = -10; i <= 10; i++) { g.beginPath(); g.moveTo(400 + i * 40, GROUND - 4); g.lineTo(400 + i * 140, 480); g.stroke(); }
  for (const y of [398, 422, 452]) { g.beginPath(); g.moveTo(0, y); g.lineTo(800, y); g.stroke(); }
  g.restore();
  g.fillStyle = 'rgba(190,200,255,.28)'; g.fillRect(0, GROUND - 5, 800, 1.5);
}

function spark(g, x, y, age, pow, accent) {
  if (age < 0 || age > 1) return;
  const s = (40 + 40 * pow) * (0.45 + age * .9), a = 1 - age;
  g.save(); g.translate(x, y); g.globalCompositeOperation = 'lighter';
  const glow = g.createRadialGradient(0, 0, 0, 0, 0, s * 1.4); glow.addColorStop(0, `rgba(255,255,255,${.9 * a})`); glow.addColorStop(.25, accent + 'aa'); glow.addColorStop(1, accent + '00');
  g.fillStyle = glow; g.globalAlpha = a; g.beginPath(); g.arc(0, 0, s * 1.4, 0, TAU); g.fill();
  for (let i = 0; i < 12; i++) { const an = i * TAU / 12 + (i % 2) * .2, r0 = s * .25, r1 = s * (i % 3 ? .9 : 1.35); g.beginPath(); g.moveTo(Math.cos(an) * r0, Math.sin(an) * r0); g.lineTo(Math.cos(an) * r1, Math.sin(an) * r1); g.lineWidth = (i % 3 ? 3 : 6) * a + 1; g.strokeStyle = i % 2 ? accent : '#fff'; g.stroke(); }
  g.beginPath(); g.ellipse(0, 0, s * 1.1, s * .55, -.4, 0, TAU); g.lineWidth = 3 * a; g.strokeStyle = '#ffffff'; g.stroke();
  g.globalAlpha = a; g.fillStyle = '#fff'; g.beginPath();
  for (let i = 0; i < 8; i++) { const an = i * TAU / 8 - PI / 8, r = i % 2 ? s * .2 : s * .55; i ? g.lineTo(Math.cos(an) * r, Math.sin(an) * r) : g.moveTo(Math.cos(an) * r, Math.sin(an) * r); } g.closePath(); g.fill();
  for (let i = 0; i < 10; i++) { const an = i * 2.39996, d = s * (.6 + age * 1.6) * (0.7 + (i % 3) * .2); g.fillStyle = i % 2 ? accent : '#fff'; g.fillRect(Math.cos(an) * d - 2, Math.sin(an) * d - 2 + age * age * 30, 4, 4); }
  g.restore();
}

function dust(g, x, age, size = 1) {
  if (age < 0 || age > 1) return;
  g.save(); g.globalAlpha = (1 - age) * .55; g.fillStyle = '#c9cfee';
  for (let i = 0; i < 7; i++) { const side = i % 2 ? 1 : -1, d = (10 + i * 7) * (0.3 + age) * size; g.beginPath(); g.arc(x + side * d, GROUND - 6 - age * (8 + i * 3), (6 + i % 3 * 3) * (1 - age * .4) * size, 0, TAU); g.fill(); }
  g.restore();
}

function shock(g, x, age, accent) {
  if (age < 0 || age > 1) return;
  g.save(); const a = 1 - age;
  for (let i = 0; i < 2; i++) { const r = (60 + 260 * EASE.o(age)) * (1 - i * .25); g.beginPath(); g.ellipse(x, GROUND - 2, r, r * .16, 0, 0, TAU); g.lineWidth = (10 - i * 5) * a + 1; g.strokeStyle = i ? accent : '#ffffff'; g.globalAlpha = a; g.stroke(); }
  g.strokeStyle = '#0a0b18'; g.lineWidth = 3; g.globalAlpha = Math.min(1, a * 2);
  for (let i = 0; i < 7; i++) { const an = (i / 6 - .5) * 2.6, l = 30 + (i % 3) * 22; g.beginPath(); g.moveTo(x, GROUND); g.lineTo(x + Math.sin(an) * l, GROUND + 4 + Math.abs(Math.cos(an)) * 10); g.lineTo(x + Math.sin(an) * l * 1.6, GROUND + 6 + (i % 2) * 6); g.stroke(); }
  for (let i = 0; i < 9; i++) { const vx = (i - 4) * 38, vy = -220 - (i % 3) * 80, tt = age * .7; g.fillStyle = i % 3 ? '#8f96c4' : accent; g.globalAlpha = a; g.fillRect(x + vx * tt - 4, GROUND - 6 + vy * tt + 520 * tt * tt, 8 + i % 2 * 4, 7); }
  g.restore();
}

export function layout(idx) {
  const m = MOVES[idx], D = m[7], h = D.hits[0], P = { ...poseAt(m, h.at), weapon: D.weapon };
  const R = rig(P), tip = tipLocal(R, P, h.tip, D.weapon), T = place(P, R, 0, 1);
  const reach = T.X + Math.cos(P.tw) * tip[0] + (D.shock ? 70 : 58);
  const far = D.hits.some(x => x.kind !== 'light'), ax = 400 - reach / 2 - (far ? 46 : 10) + (D.ghost ? 30 : 0);
  return { ax, ox: ax + reach };
}

export function drawScene(g, idx, progress, opt = {}) {
  const o = { ...DEFAULTS, ...opt }, m = MOVES[idx], D = m[7], accent = o.color, dur = m[3];
  const t = clamp(progress), { tt, real } = timing(D, t, o.hitstop), pos = layout(idx);
  const P = { ...poseAt(m, tt), weapon: D.weapon }, R = rig(P), T = place(P, R, pos.ax, 1);
  let sx = 0, sy = 0, flash = 0;
  D.hits.forEach((h, i) => { const dt = (t - real[i]) * dur; if (dt >= 0 && dt < 260 && o.shake) { const k = Math.exp(-dt / 70) * 9 * h.pow; sx += Math.sin(dt * .19 + i) * k; sy += Math.cos(dt * .23 + i) * k * .6; } if (dt >= 0) flash = Math.max(flash, Math.exp(-dt / 45) * (h.pow > .95 ? .13 : .06)); });
  g.save(); g.translate(sx, sy);
  if (o.bg) background(g, accent);
  const Z = o.zoom || 1.4; g.translate(400, GROUND); g.scale(Z, Z); g.translate(-400, -GROUND);
  // 바닥 효과
  if (D.shock) D.hits.forEach((h, i) => shock(g, world(place(poseAt(m, h.at), rig(poseAt(m, h.at)), pos.ax, 1), tipLocal(rig({ ...poseAt(m, h.at), weapon: D.weapon }), { ...poseAt(m, h.at) }, h.tip, D.weapon))[0], (t - real[i]) * dur / 620, accent));
  (D.dust || []).forEach(at => { const Pd = poseAt(m, at), Rd = rig(Pd); dust(g, world(place(Pd, Rd, pos.ax, 1), Rd.lf.f)[0], (tt - at) * dur / 420, 1.1); });
  // 상대
  let O = null;
  if (o.opponent) {
    const r = reaction(D, tt, dur), OR = rig(r.P), OT = place(r.P, OR, pos.ox, -1, r.lie);
    O = { r, OR, OT };
    g.save(); g.globalAlpha = .35 * (1 - clamp(r.P.air / 160)); g.fillStyle = '#05060f'; g.beginPath(); g.ellipse(OT.X, GROUND + 2, 46 + r.lie * 34, 8, 0, 0, TAU); g.fill(); g.restore();
    drawFighter(g, r.P, OR, OT, SKIN_B, accent, t * dur / 1000);
    if (r.flash > .02) { g.save(); g.globalCompositeOperation = 'source-atop'; g.restore(); }
    D.hits.filter(h => h.kind === 'down' || h.kind === 'launch').forEach(h => { const land = h.kind === 'down' ? .42 : .52 * h.pow; dust(g, OT.X, ((tt - h.at) * dur / 1000 - land) / .45, 1.4); });
  }
  // 그림자 + 잔상 + 궤적
  g.save(); g.globalAlpha = .38 * (1 - clamp(P.air / 180)); g.fillStyle = '#05060f'; g.beginPath(); g.ellipse(T.X, GROUND + 2, 50 - P.air * .12, 8, 0, 0, TAU); g.fill(); g.restore();
  if (D.ghost && o.trail) for (let j = 4; j >= 1; j--) { const gt = tt - j * .045; if (gt < .14 || gt > .5) continue; const GP = { ...poseAt(m, gt), weapon: D.weapon }, GR = rig(GP); drawFighter(g, GP, GR, place(GP, GR, pos.ax, 1), SKIN_A, accent, 0, .16 + .05 * (4 - j), accent); }
  if (o.trail) D.hits.forEach(h => {
    if (tt < h.at - .17 || tt > h.at + .1) return;
    const env = tt < h.at ? clamp((tt - (h.at - .17)) / .1) : clamp(1 - (tt - h.at) / .1), pts = [];
    for (let j = 0; j < 12; j++) { const st = tt - j * .012; if (st < h.at - .19) break; const SP = { ...poseAt(m, Math.min(st, h.at + .02)), weapon: D.weapon }, SR = rig(SP), ST = place(SP, SR, pos.ax, 1); pts.push({ tip: world(ST, tipLocal(SR, SP, h.tip, D.weapon)), base: world(ST, h.tip === 'blade' ? SR.F.h : SR.sh) }); }
    if (pts.length < 2) return;
    g.save(); g.globalCompositeOperation = 'lighter';
    if (h.tip === 'blade') {
      for (let j = 0; j < pts.length - 1; j++) { const a = pts[j], b = pts[j + 1], al = env * (1 - j / pts.length); const mid = (p, q, f) => [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f];
        g.beginPath(); g.moveTo(...a.tip); g.lineTo(...b.tip); g.lineTo(...mid(b.base, b.tip, .35)); g.lineTo(...mid(a.base, a.tip, .35)); g.closePath(); g.fillStyle = accent; g.globalAlpha = .55 * al; g.fill();
        g.beginPath(); g.moveTo(...a.tip); g.lineTo(...b.tip); g.lineWidth = 5 * al + 1; g.strokeStyle = '#fff'; g.globalAlpha = al; g.stroke(); }
    } else {
      for (let j = 0; j < pts.length - 1; j++) { const al = env * (1 - j / pts.length); g.beginPath(); g.moveTo(...pts[j].tip); g.lineTo(...pts[j + 1].tip); g.lineWidth = 26 * (1 - j / pts.length) + 2; g.strokeStyle = accent; g.globalAlpha = .4 * al; g.stroke(); g.lineWidth = 7 * (1 - j / pts.length) + 1; g.strokeStyle = '#fff'; g.globalAlpha = .8 * al; g.stroke(); }
    }
    g.restore();
  });
  drawFighter(g, P, R, T, SKIN_A, accent, t * dur / 1000);
  // 타격광 · 숫자
  D.hits.forEach((h, i) => {
    const age = (t - real[i]) * dur / 300; if (age < 0) return;
    const HP = { ...poseAt(m, h.at), weapon: D.weapon }, HR = rig(HP), at = world(place(HP, HR, pos.ax, 1), tipLocal(HR, HP, h.tip, D.weapon));
    if (o.spark) spark(g, at[0], at[1], age, h.pow, accent);
    if (o.numbers && O) { const na = (t - real[i]) * dur / 900; if (na < 1) { const crit = h.pow >= 1.15; g.save(); g.globalAlpha = na < .7 ? 1 : 1 - (na - .7) / .3; g.font = `900 ${crit ? 40 : 30}px Arial, sans-serif`; g.textAlign = 'center'; const y = O.OT.Y - 120 - 50 * EASE.o(na) - i * 6, x = O.OT.X + 10 + i * 18, sc = 1 + .5 * Math.max(0, 1 - na * 8); g.translate(x, y); g.scale(sc, sc); g.lineWidth = 7; g.strokeStyle = '#0b0c1c'; g.strokeText('-' + h.dmg, 0, 0); g.fillStyle = crit ? accent : '#ffffff'; g.fillText('-' + h.dmg, 0, 0); if (crit) { g.font = '900 15px Arial, sans-serif'; g.lineWidth = 5; g.strokeText('CRITICAL', 0, -36); g.fillStyle = '#ffd166'; g.fillText('CRITICAL', 0, -36); } g.restore(); } }
  });
  if (o.numbers && D.hits.length > 1) { const n = D.hits.filter(h => tt >= h.at).length; if (n) { const last = real[n - 1], a = clamp(1 - ((t - last) * dur - 700) / 300); g.save(); g.globalAlpha = a; g.font = '900 italic 46px Arial, sans-serif'; g.textAlign = 'left'; const pop = 1 + .35 * Math.max(0, 1 - (t - last) * dur / 120); g.translate(46, 86); g.scale(pop, pop); g.lineWidth = 8; g.strokeStyle = '#0b0c1c'; g.strokeText(n, 0, 0); g.fillStyle = accent; g.fillText(n, 0, 0); g.font = '900 italic 18px Arial, sans-serif'; g.lineWidth = 5; g.strokeText('HITS', 30 + (n > 9 ? 26 : 0), -2); g.fillStyle = '#fff'; g.fillText('HITS', 30 + (n > 9 ? 26 : 0), -2); g.restore(); } }
  g.restore();
  if (flash > .01 && o.spark) { g.save(); g.globalCompositeOperation = o.bg ? 'lighter' : 'source-atop'; const fg = g.createRadialGradient(400, 250, 40, 400, 250, 520); fg.addColorStop(0, `rgba(255,255,255,${flash * 1.6})`); fg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = fg; g.fillRect(0, 0, 800, 480); g.restore(); }
}
