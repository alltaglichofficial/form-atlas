// 카메라 움직임. u=0~1 진행, k=세기. 돌려주는 값은 지금 시점에서의 변화량
// az·el(도), z(거리 배율), x·y(화면 크기에 대한 이동 비율), fov(배율), roll(도), spin(물체 회전, 도)
const { sin, cos, PI, max, min, tan, pow } = Math, T = PI * 2;
const io = t => t * t * t * (t * (6 * t - 15) + 10), out = t => 1 - pow(1 - t, 3), pp = t => .5 - .5 * cos(T * t);
const M = [];
// 식을 글자로 적어 두면 화면에서 쓰는 움직임과 복사용 코드가 항상 같다
export const add = (id, ko, en, group, desc, sec, src, loop) => M.push({ id, ko, en, group, desc, sec, src, loop: !!loop, f: new Function('sin', 'cos', 'PI', 'tan', 'min', 'max', 'pow', 'T', 'io', 'out', 'pp', 'return ' + src)(sin, cos, PI, tan, min, max, pow, T, io, out, pp) });
const A = '돌아보기', B = '다가가기', C = '훑기', D = '분위기';
add('orbit', '한 바퀴 돌기', '360 orbit', A, '물체 둘레를 한 바퀴 도는 기본 움직임. 끝과 처음이 이어져요.', 8, `(u) => ({ az: 360 * u })`, true);
add('turntable', '턴테이블', 'Turntable', A, '카메라와 빛은 그대로 두고 물체만 돌려요. 쇼핑몰 360° 영상에 좋아요.', 8, `(u) => ({ spin: 360 * u })`, true);
add('sway', '좌우로 살피기', 'Side to side', A, '양옆으로 천천히 오가며 입체감을 보여 줘요.', 6, `(u, k) => ({ az: sin(T * u) * 32 * k, el: -sin(T * u * 2) * 2 * k })`, true);
add('arc', '반원 그리며 등장', 'Arc reveal', A, '옆에서 돌아 들어와 정면에 멈춰요.', 5, `(u, k) => ({ az: -110 * k * (1 - out(u)), el: 12 * k * (1 - out(u)), z: 1 + .35 * k * (1 - out(u)) })`);
add('spiral', '나선으로 내려오기', 'Spiral down', A, '높은 곳에서 돌면서 내려와 물체 앞에 서요.', 6, `(u, k) => ({ az: -300 * (1 - io(u)) * min(1, k), el: 52 * k * (1 - io(u)), z: 1 + .55 * k * (1 - io(u)) })`);
add('push', '천천히 다가가기', 'Push in', B, '서서히 가까워지며 시선을 모아요.', 6, `(u, k) => ({ z: 1 - .42 * k * io(u), y: .03 * k * io(u) })`);
add('pull', '멀어지며 드러내기', 'Pull back', B, '바짝 붙은 화면에서 물러나 전체를 보여 줘요.', 6, `(u, k) => ({ z: 1 - .62 * min(1.2, k) * (1 - io(u)), y: .16 * k * (1 - io(u)), az: -14 * k * (1 - io(u)) })`);
add('dollyzoom', '돌리 줌', 'Dolly zoom', B, '물체 크기는 그대로인데 뒤 배경만 밀려나는 효과.', 5, `(u, k) => ({ fov: 1 + 1.15 * k * io(u), z: 'hold' })`);
add('crash', '빠르게 들어가 멈추기', 'Snap in', B, '휙 다가간 뒤 살짝 흔들리며 멈춰요. 릴스 도입부용.', 2.4, `(u, k) => { const t = min(1, u / .34), e = 1 - pow(1 - t, 4), s = u > .3 ? Math.exp(-(u - .3) * 14) * sin((u - .3) * 60) : 0; return { z: 1 + 1.5 * k * (1 - e) - .02 * s, roll: -9 * k * (1 - e) + s * 1.1 * k, x: s * .008 }; }`);
add('truck', '옆으로 지나가기', 'Truck', C, '카메라가 옆으로 미끄러지듯 지나가요.', 6, `(u, k) => ({ x: (io(u) - .5) * .7 * k, az: (io(u) - .5) * -8 * k })`);
add('rise', '아래에서 위로', 'Boom up', C, '바닥 가까이에서 시작해 물체를 훑으며 올라가요.', 6, `(u, k) => ({ y: (io(u) - 1) * .3 * k, el: -10 * k * (1 - io(u)), z: 1 - .34 * k * (1 - io(u)) })`);
add('macro', '가까이서 질감 훑기', 'Macro sweep', C, '표면에 바짝 붙어 소재의 결을 보여 줘요.', 7, `(u, k) => ({ z: 1 - .62 * min(1.15, k), x: (u - .5) * .26 * k, y: .05 + sin(T * u * .5) * .05 * k, az: (u - .5) * 46 * k })`);
add('top', '위에서 정면으로', 'Top to front', C, '바로 위에서 내려다보다 정면으로 내려와요.', 5, `(u, k) => ({ el: 74 * min(1, k) * (1 - io(u)), roll: -14 * k * (1 - io(u)), z: 1 + .12 * (1 - io(u)) })`);
add('float', '손에 든 듯 떠다니기', 'Handheld drift', D, '미세하게 흔들리는 자연스러운 촬영 느낌.', 8, `(u, k) => ({ az: (sin(T * u) * 3 + sin(T * u * 3 + 1) * .9) * k, el: (sin(T * u * 2 + .6) * 1.5 + sin(T * u * 5) * .3) * k, x: sin(T * u * 2 + 2) * .012 * k, y: sin(T * u * 3 + .4) * .008 * k, roll: sin(T * u + 1.2) * .8 * k })`, true);
add('breathe', '숨 쉬듯 줌', 'Breathing zoom', D, '천천히 가까워졌다 멀어지기를 되풀이해요. 배경 영상용.', 7, `(u, k) => ({ z: 1 - .16 * k * pp(u), az: sin(T * u) * 5 * k })`, true);
add('tilt', '기울이며 등장', 'Dutch roll in', D, '비스듬한 화면이 바로 서면서 물체가 자리를 잡아요.', 4, `(u, k) => ({ roll: 24 * k * (1 - out(u)), z: 1 + .5 * k * (1 - out(u)), x: .12 * k * (1 - out(u)), spin: -70 * k * (1 - out(u)) })`);
export const MOVES = M;
export const MOVE_GROUPS = [A, B, C, D];
export const move = id => M.find(m => m.id === id);
// base: { az, el, dist, look:[x,y,z], fov, size } → 카메라 위치. el은 바닥 아래로 내려가지 않게 막음
export function pose(m, u, k, base) {
  const q = m ? m.f(m.loop ? u % 1 : min(1, u), k) : {}, rad = PI / 180, fov = base.fov * (q.fov || 1), az = (base.az + (q.az || 0)) * rad, el = max(1.5, min(88, base.el + (q.el || 0))) * rad;
  const dist = base.dist * (q.z === 'hold' ? tan(base.fov * rad / 2) / tan(fov * rad / 2) : q.z ?? 1), sx = (q.x || 0) * base.size, sy = (q.y || 0) * base.size, look = [base.look[0] + cos(az) * sx, base.look[1] + sy, base.look[2] - sin(az) * sx];
  return { look, pos: [look[0] + sin(az) * cos(el) * dist, max(.25 + (base.floor ?? -1e9), look[1] + sin(el) * dist), look[2] + cos(az) * cos(el) * dist], fov, roll: (q.roll || 0) * rad, spin: (q.spin || 0) * rad };
}
export function moveCode(m, S) {
  const n = v => Math.round(v * 1000) / 1000, b = S.base;
  return `// ${m.ko} · ${m.en} — three.js
// ${m.desc}
// 매 프레임 update(초)를 부르면 카메라가 움직입니다. target은 바라볼 지점, size는 물체의 대략적인 높이예요.
import * as THREE from 'three';

const { sin, cos, tan, PI, min, max, pow } = Math, T = PI * 2;
const io = t => t * t * t * (t * (6 * t - 15) + 10);   // 부드럽게 시작하고 멈춤
const out = t => 1 - pow(1 - t, 3);                     // 빠르게 시작해 천천히 멈춤
const pp = t => .5 - .5 * cos(T * t);                   // 갔다가 돌아오기
// az·el: 회전(도), z: 거리 배율, x·y: 이동, fov: 화각 배율, roll: 기울기(도), spin: 물체 회전(도)
const move = ${m.src.replace(/^\(u\)/, '(u, k)')};

export function createMove(camera, target = new THREE.Vector3(), { object = null, size = 1, distance = ${n(b.dist / b.size)} * size, azimuth = ${n(b.az)}, elevation = ${n(b.el)}, fov = ${n(b.fov)}, seconds = ${n(S.sec)}, strength = ${n(S.k)} } = {}) {
  const rad = PI / 180, look = new THREE.Vector3(), spin0 = object ? object.rotation.y : 0;
  return function update(time) {
    const u = ${m.loop ? '(time / seconds) % 1' : 'min(1, time / seconds)'}, q = move(u, strength);
    const f = fov * (q.fov || 1), az = (azimuth + (q.az || 0)) * rad, el = max(1.5, min(88, elevation + (q.el || 0))) * rad;
    const d = distance * (q.z === 'hold' ? tan(fov * rad / 2) / tan(f * rad / 2) : q.z ?? 1), x = (q.x || 0) * size, y = (q.y || 0) * size;
    look.set(target.x + cos(az) * x, target.y + y, target.z - sin(az) * x);
    camera.position.set(look.x + sin(az) * cos(el) * d, look.y + sin(el) * d, look.z + cos(az) * cos(el) * d);
    camera.fov = f; camera.up.set(0, 1, 0); camera.lookAt(look); camera.rotateZ((q.roll || 0) * rad); camera.updateProjectionMatrix();
    if (object) object.rotation.y = spin0 + (q.spin || 0) * rad;
  };
}
`;
}
