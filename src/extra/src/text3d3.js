// 3D 글자 추가분 둘째 묶음 (v30)
import { add } from './text3d.js';
const S = '덩어리', P = '부푼 글자', K = '재료';
add('monoline', '여러 줄 네온', 'Neon lines', S, '줄을 여러 겹 겹친 네온관 글자. 밤 가게 간판 느낌이에요.', 'OPEN', 'Monoton', ['light', '#ff9a5c'], null, { p: { depth: 7, bevel: 2, size: 13, space: 6 }, light: 'streetlamp', bg: '#2a2f35' });
add('blackletter', '고딕 필기체', 'Blackletter', S, '펜촉으로 쓴 듯 각진 옛 서체를 금속으로 세웠어요.', 'Atlas', 'Unifraktur', ['metal', '#b9b4a6'], null, { p: { depth: 16, bevel: 3, size: 14, space: 3 }, hdri: 'gallery', bg: '#d9cbb0' });
add('iso', '비스듬한 세 줄', 'Isometric rows', S, '위에서 비스듬히 내려다본 세 줄 글자. 번갈아 색이 바뀌어요.', '더\n크게\n보기', 'BlackHanSans', ['matte', '#d8643a'], ['matte', '#f1e3c8'], { p: { depth: 40, bevel: 1, round: 0, line: 100, space: 5 }, light: 'golden', bg: '#2f5d57', cam: [-38, 30, .86] });
add('towel', '수건 글자', 'Terry towel', P, '보송한 수건 천을 씌운 욕실 분위기 글자.', '목욕', 'Jua', ['@terry_cloth', '#fdf3e2', { n: 1, t: 1 }], null, { p: { mode: 'puff', puff: 1.15 }, light: 'window', bg: '#8fb0ab' });
add('snowtext', '눈 글자', 'Packed snow', P, '눈을 꾹꾹 뭉쳐 만든 하얀 글자.', '첫눈', 'Jua', ['@generated-174', '#ffffff', { n: 1, t: .7 }], null, { p: { mode: 'puff', puff: 1.15, space: 4 }, light: 'window', bg: '#4d6f86' });
add('caramel', '캐러멜', 'Caramel', P, '끈적하게 윤이 나는 진한 캐러멜.', '단짠', 'BlackHanSans', ['liquid', '#a4501a'], null, { p: { mode: 'puff', puff: .9, space: 3 }, hdri: 'softbox', bg: '#f1e2c6' });
add('soap', '비누 글자', 'Soap bars', P, '모서리가 닳은 파스텔 비누 조각.', '향기', 'DoHyeon', ['wax', '#e4b7a2'], ['wax', '#b9cdbd'], { p: { depth: 26, bevel: 9, alt: 1, wave: 18, space: 5 }, light: 'window', bg: '#efe6d8' });
add('clay', '손으로 빚은 점토', 'Hand clay', P, '손자국이 남은 듯 무광으로 부푼 점토.', '손맛', 'Jua', ['matte', '#cf7a52'], ['matte', '#7f9a86'], { p: { mode: 'puff', puff: .85, alt: 1, wave: 26, space: 3 }, light: 'loop', bg: '#efe0c6' });
add('gum', '풍선껌', 'Bubble gum', P, '말랑하고 반짝이는 풍선껌.', 'CHEW', 'TitanOne', ['gloss', '#e3909a'], null, { p: { mode: 'puff', puff: 1.35, space: -2, wave: 30 }, light: 'clamshell', bg: '#f3dfc4' });
add('terrazzotext', '테라초', 'Terrazzo', K, '돌조각이 박힌 테라초를 잘라 만든 글자.', '바닥', 'BlackHanSans', ['@v18-terrazzo-38', '#ffffff'], null, { p: { depth: 28, bevel: 2, space: 5 }, light: 'broad', bg: '#c9785a' });
add('hanjilight', '한지 등', 'Paper lantern', K, '안에서 불을 켠 한지 등 글자.', '연등', 'SongMyung', ['glowpaper', '#ffd9a0'], null, { p: { depth: 24, bevel: 4, size: 12 }, light: 'streetlamp', bg: '#33281f' });
add('coppertext', '구리', 'Copper', K, '붉은 기가 도는 매끈한 구리 글자.', 'BREW', 'BowlbyOne', ['metal', '#c46f43'], null, { p: { depth: 20, bevel: 8 }, hdri: 'softbox', bg: '#dfe0d2' });
add('sandtext', '모래 글자', 'Sandcastle', K, '젖은 모래를 눌러 만든 해변 글자.', '바다', 'BlackHanSans', ['sand', '#ecd3a4'], null, { p: { depth: 34, bevel: 6, space: 6 }, light: 'golden', bg: '#8cc0c0' });
add('porcelaintext', '백자', 'White porcelain', K, '부드럽게 빛을 받는 하얀 백자 글자.', '달', 'SongMyung', ['porcelain', '#f3f0e8'], null, { p: { depth: 24, bevel: 9, size: 15 }, hdri: 'cove', bg: '#5f7f7a' });
add('cardboard', '골판지', 'Cardboard', K, '택배 상자를 잘라 세운 갈색 글자.', 'BOX', 'Anton', ['@generated-125', '#ffffff', { t: .7 }], null, { p: { depth: 30, bevel: .5, round: 0, space: 6, size: 12 }, light: 'hard', bg: '#e9dcc3' });
add('crumpled', '구긴 은박', 'Crumpled foil', K, '주방 은박지를 구겨 감싼 글자.', '포장', 'DoHyeon', ['foil', '#d6d6d0'], null, { p: { depth: 24, bevel: 8, space: 4 }, hdri: 'tricolor', bg: '#b84a34' });
