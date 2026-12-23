// 카메라 움직임 추가분 (v30)
import { add } from './camera3d.js';
const A = '돌아보기', B = '다가가기', C = '훑기', D = '분위기';
add('quarter', '네 면 차례로', 'Four stops', A, '90°씩 돌며 앞, 옆, 뒤에서 잠깐 멈춰요. 제품 네 면을 보여 줄 때 좋아요.', 8, `(u) => { const s = u * 4, i = Math.floor(s), f = s - i; return { az: 90 * (i + io(min(1, f / .55))) }; }`, true);
add('wave', '오르내리며 돌기', 'Rolling orbit', A, '한 바퀴 도는 동안 눈높이가 부드럽게 오르내려요.', 9, `(u, k) => ({ az: 360 * u, el: (1 - cos(T * u * 2)) * 14 * k, z: 1 + .06 * k * sin(T * u * 2) })`, true);
add('backfront', '뒤에서 앞으로', 'Back to front', A, '뒷모습에서 시작해 돌아 나오며 앞면을 보여 줘요.', 5, `(u, k) => ({ az: 180 * (1 - io(u)), el: 8 * k * sin(PI * u), z: 1 - .18 * k * sin(PI * u) })`);
add('counter', '엇갈려 돌기', 'Counter spin', A, '물체와 카메라가 서로 반대로 돌아 배경이 빠르게 흘러요.', 8, `(u, k) => ({ spin: 360 * u, az: -sin(T * u) * 38 * k, el: 3 * k * sin(T * u * 2) })`, true);
add('steps', '세 번 끊어 다가가기', 'Three-step zoom', B, '딱, 딱, 딱 세 번에 나눠 가까워져요. 박자에 맞추기 좋아요.', 3, `(u, k) => { const s = min(2.999, u * 3), i = Math.floor(s), f = min(1, (s - i) / .28); return { z: 1 - .19 * k * (i + 1 - pow(1 - f, 4)), az: (i % 2 ? 1 : -1) * 3 * k * (1 - f) }; }`);
add('lens', '렌즈로 당기기', 'Lens zoom', B, '카메라는 가만히 있고 렌즈만 당겨요. 원근이 변하지 않아 차분해요.', 5, `(u, k) => ({ fov: 1 - .48 * min(1.5, k) * io(u) })`);
add('corkscrew', '비틀며 파고들기', 'Corkscrew in', B, '화면이 돌면서 빨려 들듯 다가가요. 전환 장면에 써요.', 3, `(u, k) => { const e = 1 - pow(1 - u, 3); return { roll: -160 * min(1.2, k) * (1 - e), z: 1 + 1.3 * k * (1 - e), az: -40 * k * (1 - e) }; }`);
add('flyover', '날아 넘어오기', 'Fly over', B, '멀리 높은 곳에서 포물선을 그리며 물체 앞에 내려앉아요.', 5, `(u, k) => { const e = io(u); return { z: 1 + 2.1 * k * (1 - e), el: 46 * k * sin(PI * (1 - e) * .72), az: 26 * k * (1 - e) }; }`);
add('low', '바닥 스치기', 'Low glide', C, '바닥 가까이에서 옆으로 미끄러져 물체가 커 보여요.', 6, `(u, k) => ({ el: -20, x: (.5 - io(u)) * .5 * k, y: -.12 * k, z: 1 - .3 * k, az: (io(u) - .5) * 26 * k })`);
add('diagonal', '대각선으로 훑기', 'Diagonal sweep', C, '왼쪽 아래에서 오른쪽 위로 비스듬히 지나가요.', 6, `(u, k) => { const e = io(u) - .5; return { x: e * .34 * k, y: e * .42 * k, z: 1 - .4 * k, az: e * 30 * k, roll: -4 * k }; }`);
add('whip', '휙 넘기기', 'Whip pan', C, '옆에서 빠르게 넘어와 살짝 지나쳤다가 자리를 잡아요.', 1.8, `(u, k) => { const e = 1 - Math.exp(-7.5 * u) * cos(9 * u); return { x: -1.5 * k * (1 - e), roll: 5 * k * (1 - e), az: -22 * k * (1 - e) }; }`);
add('pagedown', '위에서 아래로', 'Boom down', C, '꼭대기부터 천천히 내려오며 바닥까지 훑어요.', 6, `(u, k) => ({ y: (.5 - io(u)) * .52 * k, el: 9 * k * (1 - io(u)), z: 1 - .42 * k })`);
add('beat', '심장 박동', 'Heartbeat', D, '쿵, 쿵 두 번씩 살짝 커져요. 음악 박자와 어울려요.', 2, `(u, k) => { const b = t => t < 0 ? 0 : Math.exp(-t * 13) * min(1, t * 40); return { z: 1 - .13 * k * (b(u - .04) + .7 * b(u - .24)) }; }`, true);
add('impact', '쿵 떨어진 흔들림', 'Impact shake', D, '무거운 것이 내려앉은 듯 화면이 크게 흔들리다 잦아들어요.', 2.2, `(u, k) => { const d = Math.exp(-u * 6.5) * k; return { x: sin(u * 74) * .05 * d, y: cos(u * 91) * .06 * d, roll: sin(u * 58) * 3.2 * d, z: 1 - .14 * d }; }`);
add('topspin', '위에서 빙글', 'Top-down spin', D, '바로 위에서 내려다본 채 화면이 천천히 돌아요.', 9, `(u, k) => ({ el: 80, roll: 360 * u, z: 1 + .05 * k * sin(T * u) })`, true);
add('sea', '배 위처럼', 'Sea sway', D, '수평선이 기우뚱하며 좌우로 느리게 흔들려요.', 8, `(u, k) => ({ roll: 5.5 * k * sin(T * u), y: .03 * k * sin(T * u * 2 + .7), az: 7 * k * sin(T * u + 1.1), el: 2.5 * k * (1 + sin(T * u * 2)) })`, true);
