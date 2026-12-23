// 카메라 움직임 추가분 둘째 묶음 (v30)
import { add } from './camera3d.js';
const A = '돌아보기', B = '다가가기', C = '훑기', D = '분위기';
add('ramp', '빠르고 느리게 돌기', 'Speed-ramp orbit', A, '옆과 뒤는 빠르게 지나가고 정면에서 느려져요. 광고 영상 같은 한 바퀴예요.', 6, `(u, k) => ({ az: 360 * u + 48 * min(1.15, k) * sin(T * u + PI), z: 1 + .22 * k * pp(u), el: 7 * k * pp(u) })`, true);
add('eight', '8자로 돌기', 'Figure eight', A, '좌우로 크게, 위아래로 작게 8자를 그리며 살펴봐요.', 9, `(u, k) => ({ az: 46 * k * sin(T * u), el: 9 * k * (1 + sin(T * u * 2)), z: 1 - .10 * k * cos(T * u * 2) })`, true);
add('spinstop', '휘릭 돌고 멈추기', 'Spin and settle', A, '물체가 빠르게 두 바퀴 돌다 정면에서 부드럽게 멈춰요.', 3.2, `(u, k) => { const e = 1 - pow(1 - u, 4); return { spin: -720 * (1 - e), z: 1 + .28 * k * (1 - e), el: 6 * k * (1 - e) }; }`);
add('helix', '돌면서 올라가기', 'Rising helix', A, '바닥에서 시작해 한 바퀴 감아 올라가며 윗면을 보여 줘요.', 8, `(u, k) => ({ az: 360 * io(u), y: (io(u) - 1) * .22 * k, el: 34 * k * io(u), z: 1 - .16 * k * (1 - io(u)) })`);
add('arcin', '돌아 들어가며 다가가기', 'Arc push', B, '비스듬한 옆모습에서 돌아 들어와 가까운 정면에 멈춰요.', 5, `(u, k) => ({ az: 58 * k * (1 - io(u)), el: 14 * k * (1 - io(u)), z: 1 + .3 * k - .62 * k * io(u) })`);
add('elastic', '고무줄처럼 튕기기', 'Elastic zoom', B, '쑥 다가갔다가 몇 번 출렁이고 멈춰요. 짧은 영상의 첫 장면용이에요.', 2.6, `(u, k) => { const e = 1 - pow(2, -9 * u) * cos(u * 24); return { z: 1 + .75 * k * (1 - e) }; }`);
add('threecuts', '세 번 끊어 보여 주기', 'Three cuts', B, '멀리, 중간, 가까이. 화면을 끊어 바꾸며 점점 가까워져요.', 4.5, `(u, k) => { const i = min(2, Math.floor(u * 3)), f = u * 3 - i; return [{ z: 1.22 - .05 * f, az: -26 * k, el: 10 * k }, { z: .86 - .04 * f, az: 24 * k, el: 3 }, { z: .52 - .03 * f, az: -8 * k, y: .07 }][i]; }`);
add('squeeze', '배경 끌어당기기', 'Reverse dolly zoom', B, '물체 크기는 그대로인데 뒤 배경이 훅 다가와 눌려 보여요.', 5, `(u, k) => ({ fov: 1 + .95 * k * (1 - io(u)), z: 'hold' })`);
add('fourangles', '네 앵글 컷', 'Four angles', C, '정면, 옆, 위, 가까이를 박자에 맞춰 끊어 보여 줘요.', 4, `(u, k) => { const i = min(3, Math.floor(u * 4)), f = u * 4 - i; return [{ az: 4 * f, z: 1.02 }, { az: 78 + 5 * f, el: 2, z: .92 }, { az: -30, el: 56, z: 1.05, roll: 4 * f }, { az: -20 + 4 * f, z: .5, y: .08, roll: -3 }][i]; }`, true);
add('peek', '모퉁이에서 엿보기', 'Peek around', C, '화면 밖에 있던 물체가 고개를 내밀듯 들어와요.', 3.6, `(u, k) => { const e = out(min(1, u * 1.15)); return { x: .72 * k * (1 - e), az: 34 * k * (1 - e), roll: -7 * k * (1 - e), z: 1 - .12 * k }; }`);
add('crane', '크레인처럼 넘어가기', 'Crane over', C, '낮은 곳에서 높이 떠올라 물체를 넘겨다보며 멈춰요.', 7, `(u, k) => ({ el: -8 * k + 58 * min(1.2, k) * io(u), y: -.10 * k * (1 - io(u)), az: -26 * k + 52 * k * io(u), z: .9 + .28 * k * io(u) })`);
add('pendulum', '시계추처럼', 'Pendulum', D, '화면이 시계추처럼 기울며 좌우로 오가요.', 5, `(u, k) => ({ x: .13 * k * sin(T * u), roll: 7 * k * sin(T * u), az: -14 * k * sin(T * u), y: .02 * k * cos(T * u * 2) })`, true);
add('zerog', '무중력', 'Zero gravity', D, '위아래가 풀린 듯 물체와 화면이 천천히 함께 돌아요.', 10, `(u, k) => ({ spin: 360 * u, roll: 14 * k * sin(T * u), el: 10 * k * (1 + sin(T * u + 1.2)), y: .06 * k * sin(T * u * 2), z: 1 + .08 * k * cos(T * u) })`, true);
add('landing', '위에서 내려앉기', 'Soft landing', D, '높이 떠 있던 화면이 내려오며 가볍게 한 번 튀고 멈춰요.', 3, `(u, k) => { const t = min(1, u * 1.6), b = t < .62 ? 1 - pow(t / .62, 2) : .16 * sin((t - .62) / .38 * PI); return { y: -.62 * k * b, el: 16 * k * b, z: 1 + .22 * k * b }; }`);
