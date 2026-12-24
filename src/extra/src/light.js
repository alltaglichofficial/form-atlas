// 조명 셋업 34 (+ 기본 2) — Alltäglich 3D 웹 lighting-34 브랜치의 프리셋을 그대로 사용
import * as THREE from 'three';
import { GOBO_SRC, DESC30, COLOR30, PRODUCT30 } from './gobos30.js';
import { PRESETS, MOOD_NAMES } from './lighting34.js';

const DESC = {
  lamp: '3D 웹의 기본 조명. 왼쪽 위 따뜻한 키 조명과 반대편의 차가운 보조광.',
  dark: '어두운 방에 스포트 하나. 3D 웹 밤 모드의 기본값.',
  highkey: '그림자를 거의 지운 밝고 깨끗한 톤. 제품 컷, 쇼핑몰 상세에 좋아요.',
  lowkey: '배경을 어둡게 눌러 형태의 윤곽만 남기는 톤.',
  rembrandt: '45° 위에서 떨어지는 고전 인물 조명. 그림자 쪽에 작은 빛 삼각형이 생겨요.',
  butterfly: '정면 위에서 내려오는 빛. 아래쪽에 나비 모양 그림자가 생겨요.',
  split: '옆 90°에서 비춰 형태를 반으로 가르는 강한 대비.',
  loop: '렘브란트보다 부드러운 30° 사선 조명. 무난한 기본 인물 조명.',
  broad: '카메라 쪽 면을 넓게 비춰 밝고 넓어 보이게 해요.',
  short: '카메라 반대쪽 면을 비춰 입체감과 깊이를 강조해요.',
  chiaroscuro: '빛과 어둠의 극단적 대비. 바로크 회화 같은 분위기.',
  silhouette: '뒤에서만 빛을 줘 윤곽만 남기는 실루엣.',
  rim: '뒤쪽 빛으로 가장자리에 밝은 테두리를 만들어요.',
  hard: '확산 없이 선명한 그림자. 한낮 직사광 느낌.',
  soft: '큰 광원처럼 감싸는 빛. 그림자가 흐릿하고 부드러워요.',
  bounce: '벽에 튕긴 따뜻한 간접광. 포근한 실내 톤.',
  top: '바로 위에서 떨어지는 빛. 아래로 짙은 그림자.',
  under: '아래에서 올려 비추는 낯선 조명. 긴장감·공포 연출.',
  golden: '해 질 녘 낮은 각도의 주황빛과 긴 그림자.',
  bluehour: '해가 진 직후의 푸른 하늘빛.',
  dayfornight: '낮 장면을 밤처럼 보이게 하는 영화 기법. 푸르고 어둡게.',
  moonlight: '차가운 달빛 하나로 밝히는 밤 장면.',
  window: '창문으로 들어오는 옆 방향 자연광.',
  practical: '화면 속 스탠드 조명 같은 따뜻한 점광원.',
  firelight: '모닥불처럼 일렁이는 주황빛. 깜빡임 애니메이션 포함.',
  blinds: '블라인드 틈으로 들어오는 줄무늬 빛. 필름 누아르 톤.',
  dappled: '나뭇잎 사이로 떨어지는 얼룩진 햇빛.',
  volumetric: '안개 속에 보이는 빛줄기. 블라인드 패턴과 헤이즈를 함께 사용.',
  flat: '흐린 날처럼 그림자 없이 고른 빛. 채도를 살짝 낮춰요.',
  neon: '마젠타와 블루 두 색 네온의 교차.',
  tealorange: '따뜻한 주황 키와 청록 보조광. 영화 색보정의 단골 조합.',
  red: '붉은빛 하나로 칠한 단색 장면.',
  screen: '모니터 화면이 비추듯 낮고 푸른 빛.',
  passing: '지나가는 차 헤드라이트처럼 빛이 훑고 지나가요. 애니메이션 포함.',
  strobe: '아주 강한 순간광. 하얗게 얼어붙은 듯한 느낌.',
  theatrical: '무대 핀 조명. 가장자리가 또렷한 원형 빛.',
  clamshell: '위와 아래에서 마주 비춰 그림자를 지워요. 화장품과 뷰티 컷의 기본.',
  ring: '렌즈를 둘러싼 둥근 조명. 매끈한 면에 동그란 반사가 맺혀요.',
  striplight: '양옆의 길고 좁은 조명. 병과 금속 옆면에 긴 반사선을 그어요.',
  brightfield: '밝은 배경이 뒤에서 비쳐 유리와 음료가 맑게 보여요.',
  lattice: '격자창과 한옥 문살 사이로 드는 따뜻한 햇빛.',
  water: '수영장 물빛이 일렁이는 그물무늬. 움직이는 빛이에요.',
  streetlamp: '주황빛 가로등 하나가 동그랗게 떨어지는 밤거리.',
  sweep: '긴 빛이 제품 윤곽을 따라 지나가요. 티저 영상용 움직임이에요.',
};
Object.assign(DESC, DESC30);
const COLOR = new Set([...COLOR30, 'water', 'streetlamp', 'golden', 'bluehour', 'dayfornight', 'moonlight', 'neon', 'tealorange', 'red', 'screen', 'firelight']);
const PRODUCT = new Set([...PRODUCT30, 'highkey', 'soft', 'clamshell', 'ring', 'striplight', 'brightfield', 'sweep']);
const HOME = Math.atan2(15, 29);
const deg = THREE.MathUtils.radToDeg, rad = THREE.MathUtils.degToRad;

// 고정 좌표(pos)로 된 기본 2종도 방향·높이 값으로 바꿔 둬서 모든 셋업을 같은 슬라이더로 다룸
for (const id of MOOD_NAMES) for (const k of ['key', 'fill', 'rim']) {
  const s = PRESETS[id][k]; if (!s.pos) continue;
  const [x, y, z] = s.pos, d = Math.hypot(x, y, z);
  s.az = Math.round(deg(Math.atan2(x, z) - HOME)); s.el = Math.round(deg(Math.asin(y / d))); s.dist = Math.round(d); delete s.pos;
}
const ORIGINAL = structuredClone(PRESETS);
export const LIGHT_LIST = MOOD_NAMES.map(id => {
  const p = PRESETS[id];
  return { id, no: p.no || 0, ko: p.ko, en: p.en, ui: p.ui, desc: DESC[id] || '', fx: p.fx, gobo: p.key.gobo,
    tags: [p.ui === 'dark' ? '어두운 톤' : '밝은 톤', PRODUCT.has(id) ? '제품 촬영' : null, COLOR.has(id) ? '컬러' : null, (p.fx || p.key.gobo) ? '패턴·효과' : null, p.no ? null : '3D 웹 기본'].filter(Boolean) };
});
export const label = l => (l.no ? String(l.no).padStart(2, '0') : '00') + ' ' + l.ko;

// 카드와 편집 화면은 3D 무대(stage3d.js)가 그림. 정물·흉상 위에 이 조명을 비춤
let RIG = null; export const useRig = r => { RIG = r; };
export const thumb = (id, target, fresh) => RIG.thumb(id, target, fresh);
export const openLight = (id, ui) => RIG.open(id, ui);
export const lightReset = id => { PRESETS[id] = structuredClone(ORIGINAL[id]); };
export const LIGHT_FIELDS = [['키 밝기', 'key', 'i', 0, 8, .05], ['키 방향', 'key', 'az', -180, 180, 1, '°'], ['키 높이', 'key', 'el', 3, 89, 1, '°'], ['키 퍼짐', 'key', 'ang', .1, 1.1, .01], ['가장자리 부드러움', 'key', 'pen', 0, 1, .01], ['보조광', 'fill', 'i', 0, 4, .05], ['뒤쪽 빛', 'rim', 'i', 0, 4, .05], ['공간광', 'room', 2, 0, 3, .01], ['노출', null, 'exposure', .4, 1.6, .01], ['그림자 농도', null, 'shadow', 0, .8, .01], ['반사', null, 'reflections', 0, 4, .05]];

// ───── 코드 내보내기 ─────
const hex = n => '0x' + n.toString(16).padStart(6, '0'), css = n => '#' + n.toString(16).padStart(6, '0');
const r2 = v => Math.round(v * 100) / 100;
function pos(s) { const a = rad(s.az), e = rad(s.el); return [Math.sin(a) * Math.cos(e) * s.dist, Math.sin(e) * s.dist, Math.cos(a) * Math.cos(e) * s.dist].map(r2); }
export const camel = id => id.replace(/(^|[^a-z])([a-z])/g, (_, a, b) => b.toUpperCase());
const GOBO = `
// 키 조명에 끼우는 패턴(고보)
function goboTexture(kind) {
  const size = 256, canvas = document.createElement('canvas'); canvas.width = canvas.height = size;
  const g = canvas.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, size, size); g.fillStyle = '#fff';
  if (kind === 'blinds') { g.translate(128, 128); g.rotate(-.12); g.translate(-128, -128); g.filter = 'blur(1.2px)'; for (let y = -20; y < size + 20; y += 22) g.fillRect(-40, y, size + 80, 11); }
  else if (kind === 'dapple') { g.fillStyle = '#161616'; g.fillRect(0, 0, size, size); let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; g.filter = 'blur(5px)'; g.fillStyle = '#fff'; for (let i = 0; i < 70; i++) { g.beginPath(); g.ellipse(rnd() * size, rnd() * size, 8 + rnd() * 18, 5 + rnd() * 12, rnd() * Math.PI, 0, Math.PI * 2); g.fill(); } }
  else if (kind === 'bar') { g.translate(128, 128); g.rotate(.5); g.filter = 'blur(7px)'; g.fillRect(-34, -size, 68, size * 2); }
  else if (kind === 'lattice') { g.translate(128, 128); g.rotate(-.1); g.filter = 'blur(1.1px)'; for (const x of [-112, 6]) for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) g.fillRect(x + i * 26.5, -118 + j * 34, 21.5, 29); }
  const t = new THREE.CanvasTexture(canvas); t.colorSpace = THREE.SRGBColorSpace; return t;
}
`;
const gobo30Code = k => `
// 키 조명에 끼우는 패턴(고보)
function goboTexture() {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 256;
  const g = canvas.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#fff';
  ${GOBO_SRC[k]}
  const t = new THREE.CanvasTexture(canvas); t.colorSpace = THREE.SRGBColorSpace; return t;
}
`;
const WATER = `
// 물결 무늬: 시간을 넣어 매 프레임 다시 그립니다
const wet = Object.assign(document.createElement('canvas'), { width: 128, height: 128 });
function drawWater(g, size, time) {
  const n = 128, T = Math.PI * 2, w = wet.getContext('2d'), I = w.createImageData(n, n), d = I.data, t0 = time * .55 + 23;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const px = x / n * T * 2 - 250, py = y / n * T * 2 - 250; let ix = px, iy = py, c = 1;
    for (let k = 0; k < 3; k++) {
      const t = t0 * (1 - 3.5 / (k + 1)), a = px + Math.cos(t - ix) + Math.sin(t + iy), b = py + Math.sin(t - iy) + Math.cos(t + ix); ix = a; iy = b;
      c += 1 / Math.hypot(px / (Math.sin(ix + t) / .005), py / (Math.cos(iy + t) / .005));
    }
    const v = Math.min(1, .16 + Math.abs(1.17 - (c / 3) ** 1.4) ** 6 * 1.3) * 255, q = (y * n + x) * 4; d[q] = d[q + 1] = d[q + 2] = v; d[q + 3] = 255;
  }
  w.putImageData(I, 0, 0); g.drawImage(wet, 0, 0, size, size);
}
`;
const boxPos = b => { const a = rad(b.az), e = rad(b.el); return [Math.sin(a) * Math.cos(e) * 9, Math.sin(e) * 9, Math.cos(a) * Math.cos(e) * 9].map(r2); };
export function threeCode(id) {
  const p = PRESETS[id], l = LIGHT_LIST.find(x => x.id === id), name = 'add' + camel(id) + 'Lighting';
  const lines = [`// ${label(l)} · ${p.en} — three.js r179`, `// ${l.desc}`, `// 카메라가 +Z 방향에서 target을 바라본다고 가정한 배치입니다.`, `import * as THREE from 'three';`, p.key.gobo === 'water' ? WATER : GOBO_SRC[p.key.gobo] ? gobo30Code(p.key.gobo) : p.key.gobo ? GOBO : '',
    `export function ${name}(scene, renderer, target = new THREE.Vector3()) {`,
    `  renderer.shadowMap.enabled = true;`, `  renderer.toneMapping = THREE.NeutralToneMapping;`, `  renderer.toneMappingExposure = ${p.exposure};`,
    p.grade ? `  renderer.domElement.style.filter = '${p.grade}';` : '',
    `  scene.background = new THREE.Color(${hex(p.background)});`,
    `  const room = new THREE.HemisphereLight(${hex(p.room[0])}, ${hex(p.room[1])}, ${p.room[2]});`,
    `  const key = new THREE.SpotLight(${hex(p.key.c)}, ${r2(p.key.i)}, 0, ${p.key.ang}, ${p.key.pen}, 0);`,
    `  key.position.copy(target).add(new THREE.Vector3(${pos(p.key).join(', ')}));`,
    `  key.target.position.copy(target);`, `  key.castShadow = true;`, `  key.shadow.mapSize.set(2048, 2048);`, `  key.shadow.bias = -0.00012; key.shadow.normalBias = 0.035; key.shadow.radius = 5;`,
    p.key.gobo === 'water' ? `  const wave = document.createElement('canvas'); wave.width = wave.height = 256;\n  key.map = new THREE.CanvasTexture(wave); key.map.colorSpace = THREE.SRGBColorSpace;` : p.key.gobo ? `  key.map = goboTexture('${p.key.gobo}');` : '',
    `  scene.add(room, key, key.target);`];
  for (const k of ['fill', 'rim']) if (p[k].i > 0) lines.push(`  const ${k} = new THREE.SpotLight(${hex(p[k].c)}, ${r2(p[k].i)}, 0, .75, 1, 0);`, `  ${k}.position.copy(target).add(new THREE.Vector3(${pos(p[k]).join(', ')}));`, `  ${k}.target.position.copy(target);`, `  scene.add(${k}, ${k}.target);`);
  lines.push(`  // 바닥 그림자 (투명 바닥에 그림자만)`, `  const floor = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), new THREE.ShadowMaterial({ opacity: ${p.shadow} }));`, `  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);`);
  if (p.boxes) {
    lines.push(`  // 물체에 비치는 조명판 (반사용 환경맵)`, `  const studio = new THREE.Scene(); studio.background = new THREE.Color(${hex(p.envBase)});`, `  const panel = (geometry, power, x, y, z) => { const m = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffffff).multiplyScalar(power), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); studio.add(m); };`);
    for (const b of p.boxes) lines.push(`  panel(${b.form === 'ring' ? `new THREE.RingGeometry(${r2(b.w / 2 - b.h)}, ${b.w / 2}, 64)` : `new THREE.PlaneGeometry(${b.w}, ${b.h})`}, ${b.i}, ${boxPos(b).join(', ')});`);
    lines.push(`  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(studio, 0.006).texture;`, `  scene.environmentIntensity = ${r2(.35 * p.reflections)};`);
  }
  if (p.fx === 'haze') lines.push(`  scene.fog = new THREE.FogExp2(${hex(p.background)}, 0.011);`);
  if (p.fx === 'fire') lines.push(`  // 매 프레임 update(초)를 부르면 불꽃처럼 일렁입니다`, `  const update = t => { key.intensity = ${r2(p.key.i)} * (.8 + .12 * Math.sin(t * 11.3) + .08 * Math.sin(t * 23.7 + 1.3) + .05 * Math.sin(t * 5.1 + .4)); };`);
  else if (p.fx === 'pass') lines.push(`  // 매 프레임 update(초)를 부르면 4초마다 빛이 훑고 지나갑니다`, `  const update = t => { const u = (t % 4) / 2.4; key.intensity = u > 1 ? 0 : ${r2(p.key.i)} * Math.sin(Math.PI * u) ** .5; key.target.position.copy(target).add(new THREE.Vector3((Math.min(u, 1) - .5) * 26, 0, 0)); };`);
  else if (p.fx === 'water') lines.push(`  // 매 프레임 update(초)를 부르면 물결이 일렁입니다`, `  const update = t => { drawWater(wave.getContext('2d'), 256, t); key.map.needsUpdate = true; }; update(0);`);
  else if (p.fx === 'sweep') lines.push(`  // 매 프레임 update(초)를 부르면 5초마다 빛이 윤곽을 따라 지나갑니다`, `  const from = key.position.clone().sub(target), up = new THREE.Vector3(0, 1, 0);`, `  const update = t => { const u = (t % 5) / 3.6, a = THREE.MathUtils.degToRad(-112 + 224 * Math.min(u, 1)), k = u >= 1 ? 0 : Math.sqrt(Math.sin(Math.PI * u)); scene.environmentRotation.y = a; scene.environmentIntensity = ${r2(.35 * p.reflections)} * k; key.intensity = ${r2(p.key.i)} * k; key.position.copy(from).applyAxisAngle(up, a).add(target); };`);
  else lines.push(`  const update = () => {};`);
  lines.push(`  return { room, key, update };`, `}`);
  return lines.filter(x => x !== '').join('\n') + '\n';
}
export function r3fCode(id) {
  const p = PRESETS[id], l = LIGHT_LIST.find(x => x.id === id), name = camel(id) + 'Lighting';
  const spot = (k, extra = '') => `      <spotLight position={[${pos(p[k]).join(', ')}]} color="${css(p[k].c)}" intensity={${r2(p[k].i)}} angle={${k === 'key' ? p.key.ang : .75}} penumbra={${k === 'key' ? p.key.pen : 1}} decay={0}${extra} />`;
  const out = [`// ${label(l)} · ${p.en} — React Three Fiber`, `// ${l.desc}`, `// <Canvas shadows gl={{ toneMapping: THREE.NeutralToneMapping, toneMappingExposure: ${p.exposure} }}> 안에 넣어 쓰세요.`,
    `// 스포트라이트는 원점(0, 0, 0)을 비춥니다. 카메라는 +Z 쪽에 둔다고 가정했어요.`, `export function ${name}() {`, `  return (`, `    <>`,
    `      <color attach="background" args={['${css(p.background)}']} />`,
    `      <hemisphereLight args={['${css(p.room[0])}', '${css(p.room[1])}', ${p.room[2]}]} />`,
    spot('key', ` castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.00012} shadow-normalBias={0.035}`)];
  for (const k of ['fill', 'rim']) if (p[k].i > 0) out.push(spot(k));
  if (p.boxes) {
    out[2] += `\n// 조명판 반사는 @react-three/drei의 Environment, Lightformer를 씁니다.\nimport { Environment, Lightformer } from '@react-three/drei';\n`;
    out.push(`      <Environment resolution={256} environmentIntensity={${r2(.35 * p.reflections)}}>`, `        <color attach="background" args={['${css(p.envBase)}']} />`);
    for (const b of p.boxes) out.push(`        <Lightformer form="${b.form}" intensity={${b.i}} position={[${boxPos(b).join(', ')}]} scale={[${b.w}, ${b.form === 'ring' ? b.w : b.h}, 1]} target={[0, 0, 0]} />`);
    out.push(`      </Environment>`);
  }
  if (p.fx === 'haze') out.push(`      <fogExp2 attach="fog" args={['${css(p.background)}', 0.011]} />`);
  out.push(`      <mesh rotation-x={-Math.PI / 2} receiveShadow>`, `        <planeGeometry args={[300, 300]} />`, `        <shadowMaterial opacity={${p.shadow}} />`, `      </mesh>`, `    </>`, `  );`, `}`);
  if (p.key.gobo || ['fire', 'pass', 'sweep'].includes(p.fx)) out.push(`// 참고: 패턴(고보)·움직이는 빛은 three.js 코드의 goboTexture / update를 useFrame에서 함께 쓰세요.`);
  return out.join('\n') + '\n';
}

export function download(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }
