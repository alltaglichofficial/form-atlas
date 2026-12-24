// 카메라 움직임 추가분 셋째 묶음 (v32)
import { add } from './camera3d.js';
const A = '돌아보기', B = '다가가기', C = '훑기', D = '분위기';
add('clickturn', '똑딱 돌기', 'Tick turntable', A, '초침처럼 45도씩 딱딱 끊어 돌아요. 여러 면을 또렷하게 보여 줘요.', 8, `(u) => { const s = u * 8, i = Math.floor(s), f = min(1, (s - i) * 2.6), e = 1 - pow(1 - f, 3); return { spin: 45 * (i + e + .10 * sin(f * PI) * (1 - f)) }; }`, true);
add('halfback', '갔다가 되돌아오기', 'Orbit and return', A, '오른쪽 뒤까지 돌아갔다가 같은 길로 부드럽게 돌아와요.', 8, `(u, k) => ({ az: 128 * k * pp(u), el: 11 * k * pp(u), z: 1 + .10 * k * sin(T * u) * sin(T * u) })`, true);
add('approachstop', '멈칫하며 다가가기', 'Hesitant push', B, '다가가다 잠깐 멈추고, 한 번 더 깊이 들어가요. 긴장감을 만들어요.', 6, `(u, k) => { const a = io(min(1, u / .42)), b = io(max(0, min(1, (u - .58) / .42))); return { z: 1.12 - .30 * k * a - .32 * k * b, y: .05 * k * b, roll: -1.6 * k * b }; }`);
add('punch', '박자 줌', 'Punch zoom', B, '네 박자마다 쿵 하고 들어왔다 풀려요. 음악에 맞춘 짧은 영상용이에요.', 4, `(u, k) => { const s = u * 4, i = Math.floor(s), f = s - i, e = pow(1 - f, 4); return { z: 1 - .20 * k * e, roll: (i % 2 ? 1 : -1) * 2.4 * k * e }; }`, true);
add('footlift', '발끝에서 올려다보기', 'Hero tilt-up', C, '낮은 곳 가까이에서 시작해 위로 훑으며 물러나 전체를 드러내요.', 6, `(u, k) => ({ y: -.34 * k * (1 - io(u)), el: -7 * k * (1 - io(u)), z: 1.04 - .46 * k * (1 - io(u)), az: 22 * k * (1 - io(u)) })`);
add('zigzag', '지그재그로 훑기', 'Zigzag scan', C, '왼쪽 위에서 오른쪽 아래로 갈지자를 그리며 가까이 훑어요.', 9, `(u, k) => ({ x: .20 * k * sin(T * u * 1.5 + PI / 2), y: .24 * k * cos(PI * u), z: 1 - .44 * k * sin(PI * min(1, max(0, u))), az: 12 * k * sin(T * u * 1.5 + PI / 2) })`);
add('handwalk', '걸으며 다가가기', 'Walk-up', D, '사람이 걸어가며 찍은 듯 위아래로 가볍게 흔들리며 가까워져요.', 7, `(u, k) => { const w = 1 - pow(max(0, u - .82) / .18, 2); return { z: 1.34 - .40 * io(u), y: .014 * k * w * Math.abs(sin(T * u * 5)) - .006, x: .010 * k * w * sin(T * u * 5), roll: .55 * k * w * sin(T * u * 5 + .6), az: -8 * k * (1 - u) }; }`);
add('sunrise', '느린 떠오름', 'Slow rise', D, '화면 아래에서 물체가 해처럼 천천히 떠올라 가운데에 멈춰요.', 8, `(u, k) => ({ y: .80 * k * (1 - io(u)), el: -4 * k * (1 - io(u)), z: 1 + .16 * k * (1 - io(u)), az: -16 * k * (1 - io(u)) })`);
