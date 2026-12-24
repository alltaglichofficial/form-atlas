// 3D 무대: 사물·장면·글자·환경·카메라 다섯 메뉴가 함께 쓰는 화면. 조명 셋업 44종과 3D 소재를 그대로 불러 쓴다
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { STLExporter } from 'three/examples/jsm/exporters/STLExporter.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { createLighting, PRESETS } from './lighting34.js';
import { LIGHT_LIST, label as lightLabel, threeCode, download } from './light.js';
import { MODELS, MODEL_GROUPS, model as thing, defaults, labelOf } from './models.js';
import { PLACES, PLACE_GROUPS } from './places3d.js';
import { HDRIS, HDRI_GROUPS, hdri, hdriMaps, hdrFile } from './hdri.js';
import { MOVES, MOVE_GROUPS, move, pose, moveCode } from './camera3d.js';
import { SCENES, SCENE_GROUPS, scene3d } from './scenes3d.js';
import { TEXTS, TEXT3D_GROUPS, TEXT_FONTS, textParts, textReady, textLoad } from './text3d.js';
import { loadShot, shot, loadFont, fontReady, family } from './assets25.js';
import './hdri2.js';
import './hdri3.js';
import './camera3d2.js';
import './camera3d3.js';
import './scenes3d2.js';
import './scenes3d3.js';
import './text3d2.js';
import './text3d3.js';
import { mp4 } from './mp4.js';
import { surface } from './surface.js';
import { realStage, shade, floorShade, U, SOLID, GLASS, FLOOR_L } from './real3d.js';
import { el, cardList } from './studio.js';
const place = id => PLACES.find(m => m.id === id), model = id => thing(id) || place(id);
const W = .42, FLOOR = -1.64, { max, min, PI } = Math, rad = PI / 180;

// ───── 소재 ─────
// [이름, 성질, 표면의 결]
export const BASIC = {
  matte: ['무광', { roughness: .9 }, 'plaster'], satin: ['반무광', { roughness: .46, clearcoat: .15, clearcoatRoughness: .4 }, 'grain'], gloss: ['유광', { roughness: .3, clearcoat: 1, clearcoatRoughness: .04 }, 'peel'], ceramic: ['도자기', { roughness: .4, clearcoat: .85, clearcoatRoughness: .1 }, 'glaze'], porcelain: ['백자', { roughness: .36, clearcoat: .8, clearcoatRoughness: .09 }, 'porcelain'],
  plaster: ['석고', { roughness: .95 }, 'plaster'], stone: ['돌', { roughness: .85 }, 'stone'], travertine: ['트래버틴', { roughness: .78 }, 'travertine'], concrete: ['콘크리트', { roughness: .92 }, 'concrete'], terrazzo: ['테라조', { roughness: .32, clearcoat: .4, clearcoatRoughness: .2 }, 'terrazzo'], wood: ['나무', { roughness: .56, clearcoat: .2, clearcoatRoughness: .4 }, 'wood'],
  rubber: ['고무', { roughness: .72, sheen: .3, sheenRoughness: .5 }, 'grain'], leather: ['가죽', { roughness: .58, sheen: .2, sheenRoughness: .4 }, 'leather'], paper: ['종이', { roughness: .96 }, 'paper'], kraft: ['크라프트지', { roughness: .97 }, 'kraft'], fabric: ['천', { roughness: .95, sheen: .6, sheenRoughness: .6 }, 'weave'], wax: ['왁스', { roughness: .5, clearcoat: .2, clearcoatRoughness: .45, sheen: .3 }, 'wax'],
  metal: ['금속', { metalness: 1, roughness: .34 }, 'turned'], chrome: ['크롬', { metalness: 1, roughness: .06 }, null], foil: ['구긴 은박', { metalness: 1, roughness: .24 }, 'foil'], clear: ['투명 유리', { roughness: 0, transmission: 1, thickness: 1.2, ior: 1.47, side: THREE.DoubleSide }], frost: ['간유리', { roughness: .42, transmission: 1, thickness: 1.5, ior: 1.45 }],
  liquid: ['액체', { roughness: .03 }], juice: ['탁한 액체', { roughness: .16, clearcoat: .6, clearcoatRoughness: .05 }], light: ['빛나는 면', { roughness: .6 }], shell: ['얇은 유리', { roughness: 0, transmission: 1, thickness: .22, ior: 1.47, side: THREE.DoubleSide }], drop: ['물방울', { roughness: 0, transmission: 1, thickness: .1, ior: 1.33 }], flame: ['불꽃', { roughness: 1 }], lampshade: ['빛이 비치는 천', { roughness: .95, side: THREE.DoubleSide }, 'weave'], pages: ['책장', { roughness: 1 }, 'pages'],
  crinkle: ['종이 완충재', { roughness: .95, side: THREE.DoubleSide }], leaf: ['잎', { roughness: .5, side: THREE.DoubleSide, sheen: .2 }], mirror: ['물', { roughness: .07, metalness: .35, clearcoat: 1, clearcoatRoughness: .02 }], glowpaper: ['창호지', { roughness: .95 }, 'paper'], orange: ['과일', { roughness: .48, clearcoat: .35, clearcoatRoughness: .4 }, 'leather'],
};
Object.assign(BASIC, {
  eggshell: ['달걀 껍데기', { roughness: .62, sheen: .2, sheenRoughness: .5 }], tuber: ['흙 묻은 껍질', { roughness: .88 }], shroom: ['버섯', { roughness: .74, sheen: .4, sheenRoughness: .5 }], garlic: ['마늘 껍질', { roughness: .5, sheen: .4, sheenRoughness: .4, clearcoat: .12, clearcoatRoughness: .5 }],
  walnut: ['호두 껍데기', { roughness: .8 }], scale: ['솔방울 비늘', { roughness: .86 }], sea: ['조개껍데기', { roughness: .42, clearcoat: .3, clearcoatRoughness: .35 }],
  brilliant: ['깎은 보석', { roughness: .03, clearcoat: 1, clearcoatRoughness: .01 }], looking: ['거울', { roughness: .04 }],
  gemstone: ['투명 보석', { roughness: .01, transmission: 1, thickness: 3.2, ior: 1.75, clearcoat: 1, clearcoatRoughness: .01, specularIntensity: 1, attenuationDistance: 4 }],
  ply: ['합판', { roughness: .66, clearcoat: .12, clearcoatRoughness: .5 }, 'ply'],
  baked: ['구운 빵', { roughness: .62, sheen: .15, sheenRoughness: .5 }], dough: ['쿠키 반죽', { roughness: .88 }], crumb: ['빵 속살', { roughness: 1, sheen: .25, sheenRoughness: .8 }], garment: ['옷감', { roughness: 1, sheen: .45, sheenRoughness: .6 }], hair: ['머리카락', { roughness: .6, sheen: .3, sheenRoughness: .4 }], cloth: ['두꺼운 천', { roughness: 1, sheen: .5, sheenRoughness: .55 }], terry: ['수건 천', { roughness: 1, sheen: .7, sheenRoughness: .7 }], apple: ['사과 껍질', { roughness: .34, clearcoat: .55, clearcoatRoughness: .16 }], pit: ['씨앗 껍질', { roughness: .42, clearcoat: .25, clearcoatRoughness: .3 }], flesh: ['과육', { roughness: .5, clearcoat: .3, clearcoatRoughness: .35 }],
  resin: ['거친 수지', { roughness: .84 }, 'plaster'], tile: ['기와', { roughness: .72 }, 'roof'], ashlar: ['쌓은 돌', { roughness: .92 }, 'ashlar'], brick: ['벽돌', { roughness: .94 }, 'brick'], basalt: ['현무암', { roughness: .95 }, 'basalt'], panel: ['알루미늄 판', { metalness: .42, roughness: .42 }, 'grain'], panels: ['금속 패널', { metalness: .55, roughness: .46 }, 'panels'], copper: ['청동', { metalness: .25, roughness: .6 }, 'roof'], asphalt: ['아스팔트', { roughness: .96 }, 'soil'], soil: ['흙', { roughness: 1 }, 'soil'], bark: ['나무껍질', { roughness: .95 }, 'bark'], birch: ['자작나무 껍질', { roughness: .9 }, 'birch'],
  pane: ['유리창', { roughness: .07, metalness: .5, clearcoat: 1, clearcoatRoughness: .02 }], mirrorglass: ['반사 유리', { metalness: .9, roughness: .13 }], water: ['물결', { roughness: .085, ior: 1.36 }], foliage: ['잎', { roughness: .62, side: THREE.DoubleSide }], grass: ['풀', { roughness: .9 }, 'soil'], poolwater: ['맑은 물', { roughness: .02, transmission: 1, thickness: .5, ior: 1.33 }, 'ripple'], spray: ['물보라', { roughness: .35, transparent: true, opacity: .72 }], skin: ['피부', { roughness: .55, sheen: .3, sheenRoughness: .5 }], cotton: ['면', { roughness: .92, sheen: .5, sheenRoughness: .6 }], sand: ['모래', { roughness: 1 }, 'plaster'], snow: ['눈', { roughness: .8, sheen: .6, sheenRoughness: .4 }, 'plaster'],
});
const PICK = ['matte', 'satin', 'gloss', 'ceramic', 'porcelain', 'stone', 'travertine', 'concrete', 'terrazzo', 'resin', 'wood', 'ply', 'rubber', 'leather', 'paper', 'kraft', 'fabric', 'cloth', 'terry', 'baked', 'crumb', 'wax', 'metal', 'chrome', 'foil', 'clear', 'gemstone', 'frost', 'liquid', 'light'], PICK_PLACE = ['matte', 'satin', 'gloss', 'stone', 'ashlar', 'brick', 'concrete', 'tile', 'wood', 'bark', 'soil', 'asphalt', 'metal', 'panels', 'copper', 'pane', 'mirrorglass', 'water', 'foliage', 'grass', 'light'];
// 잎: 앞뒤 구분 없이 덩어리 방향으로 빛을 받고, 해가 비치면 살짝 투과함
const LEAFY = s => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;', '')).replace('#include <opaque_fragment>', 'outgoingLight += diffuseColor.rgb * vec3(1.1, 1.05, .5) * (.05 + .2 * pow(max(0., dot(-normal, keyDir) * .5 + .5), 2.)) * keyCol / max(1., max(keyCol.r, keyCol.b));\n#include <opaque_fragment>'); };
let LIB = null; export const useMaterials = lib => { LIB = lib; };
const tex = new Map(); // 소재 id → { done, map, normal, rough, s }
const image = src => new Promise((yes, no) => { const i = new Image(); i.onload = () => yes(i); i.onerror = () => no(new Error('소재 그림')); i.src = src; });
function lib(id) {
  let t = tex.get(id); if (t) return t; t = { done: false }; tex.set(id, t);
  t.wait = (async () => { const s = LIB?.get(id); if (!s) return; const files = await LIB.files(s), ims = await Promise.all(files.slice(0, 3).map(image)); const mk = (im, srgb) => { const x = new THREE.Texture(im); x.wrapS = x.wrapT = THREE.RepeatWrapping; x.anisotropy = 8; if (srgb) x.colorSpace = THREE.SRGBColorSpace; x.needsUpdate = true; return x; }; t.s = s; t.map = mk(ims[0], true); if (ims[1]) t.normal = mk(ims[1]); if (ims[2]) t.rough = mk(ims[2]); })().catch(e => { console.warn(e); }).then(() => { t.done = true; }); return t;
}
const kindsOf = S => [S.mats, S.sceneMats].flatMap(m => Object.values(m || {})).map(v => v.k).filter(k => k?.[0] === '@').map(k => k.slice(1));
const ready = S => kindsOf(S).every(id => lib(id).done) && (!S.text || textReady(S.text)) && (!needShot(S) || S.label.img || shot('coast')) && (!S.obj || !model(S.obj)?.font || fontReady(model(S.obj).font)) && fontReady('Syne') && fontReady('DoHyeon');
const wait = S => Promise.all([...kindsOf(S).map(id => lib(id).wait), S.text && textLoad(S.text), needShot(S) && loadShot('coast').catch(() => {}), model(S.obj)?.font && loadFont(model(S.obj).font), loadFont('Syne'), loadFont('DoHyeon')]);
const needShot = S => Object.values(S.mats || {}).some(m => m.k === 'screen') && !S.label.img;

function printTexture(S, aspect, kind) {
  const c = document.createElement('canvas'), H = aspect > 1 ? 1024 / aspect : 1024; c.width = max(8, Math.round(aspect > 1 ? 1024 : 1024 * aspect)); c.height = max(8, Math.round(H)); const g = c.getContext('2d'), w = c.width, h = c.height, im = S.label.img || (kind === 'screen' ? shot('coast') : null);
  if (im) { const s = (kind === 'screen' ? Math.max : Math.min)(w / im.width, h / im.height); g.drawImage(im, (w - im.width * s) / 2, (h - im.height * s) / 2, im.width * s, im.height * s); }
  else {
    const L = (S.label.text || '').split('\n').filter(Boolean).slice(0, 4), f = s => `${s}px ${/[가-힣]/.test(L.join('')) ? family('DoHyeon') : family('Syne')}`; if (L.length) { g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; let a = 200; g.font = f(a); const big = kind === 'engrave' || L.length < 2; a *= min(w * (big ? .8 : .6) / g.measureText(L[0]).width, h * (big ? .62 : .26) / 200); const b = max(17, min(a * .46, w * .082)), y0 = h * (big ? .5 : L.length > 2 ? .24 : .4); g.font = f(a); g.fillText(L[0], w / 2, y0); g.font = `600 ${b}px system-ui,"Malgun Gothic",sans-serif`; if ('letterSpacing' in g) g.letterSpacing = b * .04 + 'px';
      if (L.length > 2) { g.fillText(L[1], w / 2, y0 + a * .5 + b * 1.5, w * .86); g.fillRect(w * .39, h * .62, w * .22, max(1.5, h * .004)); L.slice(2).forEach((t, i) => g.fillText(t, w / 2, h * .62 + b * (1.5 + i * 1.5), w * .86)); } else if (L[1]) g.fillText(L[1], w / 2, y0 + a * .5 + b * 1.7, w * .86); if ('letterSpacing' in g) g.letterSpacing = '0px'; }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
// 새긴 글자: 그림의 가장자리를 비탈로 바꿔 파인 것처럼 빛을 받게 함
function engraved(t) { const src = t.image, w = src.width, h = src.height, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.filter = 'blur(' + max(1.5, w / 260) + 'px)'; g.drawImage(src, 0, 0); g.filter = 'none'; const d = g.getImageData(0, 0, w, h), A = new Float32Array(w * h); for (let i = 0; i < A.length; i++) A[i] = d.data[i * 4 + 3] / 255; const o = g.createImageData(w, h), al = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, k = w / 60, dx = (A[y * w + min(w - 1, x + 1)] - A[y * w + max(0, x - 1)]) * k, dy = (A[max(0, y - 1) * w + x] - A[min(h - 1, y + 1) * w + x]) * k, l = 1 / Math.hypot(dx, dy, 1); o.data.set([(dx * l * .5 + .5) * 255, (dy * l * .5 + .5) * 255, (l * .5 + .5) * 255, 255], i * 4); al.data.set([255, 255, 255, min(1, A[i] * 3) * 255], i * 4); } const mk = im => { const q = document.createElement('canvas'); q.width = w; q.height = h; q.getContext('2d').putImageData(im, 0, 0); const x = new THREE.CanvasTexture(q); x.anisotropy = 8; return x; }; const map = mk(al); map.colorSpace = THREE.SRGBColorSpace; return [map, mk(o)]; }
const RIM = s => { s.fragmentShader = s.fragmentShader.replace('#include <transmission_fragment>', THREE.ShaderChunk.transmission_fragment.replace('n, v, material.roughness', 'n, v, (roughness < .1 ? 0. : material.roughness)') + '\n#include <transmission_fragment>'); s.fragmentShader = s.fragmentShader.replace('#include <transmission_fragment>', '{ float e = 1. - abs(dot(normal, normalize(vViewPosition))); totalDiffuse *= mix(vec3(1.), vec3(.16, .175, .165), pow(e, 2.4) * .9); }'); };
// 액체: 지나온 두께만큼 색이 진해지고, 빛의 반대쪽이 밝아짐
const POUR = s => { s.fragmentShader = s.fragmentShader.replace('#include <transmission_fragment>', '{ vec3 V = normalize(vViewPosition), R = refract(-V, normal, .735); float len = max(.12, -dot(R, normal)) * .95; vec3 T = pow(max(diffuse, vec3(.004)), vec3(len)); float c = pow(max(0., dot(-normal, keyDir) * .5 + .5), 3.); vec3 lit = back * (.86 + .14 * normal.y);\n#ifdef ENVMAP_TYPE_CUBE_UV\n lit = mix(lit, textureCubeUV(envMap, envMapRotation * inverseTransformDirection(R, viewMatrix), .45).rgb * envMapIntensity * 1.5, .4);\n#endif\n totalDiffuse = T * (lit + keyCol * (.02 + .6 * c)); }'); };
// 깎은 보석: 안으로 들어간 빛이 깎은 면에 부딪혀 몇 번 꺾이는 길을 따라감 (색마다 꺾임이 조금씩 달라 무지개 빛이 남)
const BRILLIANT = s => {
  s.vertexShader = 'varying vec3 vG,vC,vGn;varying mat3 vGm;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvG=position;vGn=normal;vGm=normalMatrix;vC=(inverse(modelViewMatrix)*vec4(0.,0.,0.,1.)).xyz;');
  s.fragmentShader = `varying vec3 vG,vC,vGn;varying mat3 vGm;
vec4 gp(int i){if(i==0)return vec4(0.,1.,0.,9.4);int k=(i-1)/8;float a=(float((i-1)%8)+(k==3?0.:.5))*.785398,e=k==0?.674:k==1?-.623:k==2?-.667:.42;vec3 n=vec3(sin(a)*cos(e),sin(e),cos(a)*cos(e));return vec4(n,k==0?4.99*cos(e)+7.*sin(e):k==1?4.99*cos(e)+6.6*sin(e):k==2?0.:5.4*cos(e)+7.*sin(e));}
` + s.fragmentShader.replace('#include <opaque_fragment>', `{
 vec3 I=normalize(vG-vC),N0=normalize(vGn);if(dot(I,N0)>0.)N0=-N0;vec3 sum=vec3(0.);
 for(int c=0;c<3;c++){float ior=c==0?2.05:c==1?2.10:2.16;vec3 o=vG,d=refract(I,N0,1./ior);float w=1.,len=0.,acc=0.;
  for(int b=0;b<6;b++){float t=1e3;vec3 n=N0;for(int i=0;i<33;i++){vec4 q=gp(i);float k=dot(d,q.xyz);if(k>1e-4){float x=(q.w-dot(o,q.xyz))/k;if(x>1e-3&&x<t){t=x;n=q.xyz;}}}
   if(t>99.)break;o+=d*t;len+=t;vec3 x=refract(d,-n,ior);float T=0.;if(dot(x,x)>.5){float z=1.-abs(dot(x,n));T=1.-(.09+.91*pow(z,5.));vec3 wd=inverseTransformDirection(normalize(vGm*x),viewMatrix);vec3 L=vec3(.5);
#ifdef ENVMAP_TYPE_CUBE_UV
    L=textureCubeUV(envMap,envMapRotation*wd,.02).rgb*envMapIntensity;
#endif
    L=mix(L,back*.9,smoothstep(.1,-.5,wd.y)*.6);L=L*1.25+keyCol*pow(max(0.,dot(normalize(vGm*x),keyDir)),40.)*3.;acc+=w*T*L[c]*pow(max(diffuseColor[c],.02),len*.075);}
   w*=1.-T;if(w<.03)break;d=reflect(d,n);}
  sum[c]=acc+w*back[c]*.8*pow(max(diffuseColor[c],.02),len*.075);}
 outgoingLight=sum+reflectedLight.indirectSpecular*.8+reflectedLight.directSpecular;}
#include <opaque_fragment>`); };
// 거울: 맞은편 스튜디오 벽과 바닥, 창으로 든 빛
const LOOKING = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', '{ vec3 R = inverseTransformDirection(reflect(-normalize(vViewPosition), normal), viewMatrix); float f = smoothstep(-.02, -.16, R.y), x = R.x * 2.2 + R.y * 1.1; vec3 c = mix(back * (1.02 - .2 * smoothstep(-.1, .7, R.y)), back * (.86 + .5 * R.y), f); c += vec3(1., .97, .92) * .16 * smoothstep(.10, .0, abs(fract(x * .8 + .2) - .5) - .16) * (1. - f); outgoingLight = c * vec3(.93, .955, .95); }\n#include <opaque_fragment>'); };
const SOFTSKIN = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', '{ float e = 1. - abs(dot(normal, normalize(vViewPosition))); outgoingLight += diffuseColor.rgb * (.05 + .16 * e * e) * (.4 + .6 * keyCol / max(1., max(keyCol.r, keyCol.b))); }\n#include <opaque_fragment>'); };
// 표면 계산(life.js)을 붙일 재질. 빛나거나 비치는 것, 잎·물은 빼고 나머지는 옅은 얼룩만
const LIFE = Object.assign(Object.fromEntries(['matte', 'satin', 'gloss', 'ceramic', 'porcelain', 'rubber', 'leather', 'paper', 'kraft', 'fabric', 'cotton', 'resin', 'metal', 'plaster', 'wax', 'wood', 'ply'].map(k => [k, 'std'])), Object.fromEntries(['baked', 'dough', 'crumb', 'cloth', 'terry', 'apple', 'pit', 'flesh', 'eggshell', 'tuber', 'shroom', 'garlic', 'walnut', 'scale', 'sea', 'water', 'garment', 'hair'].map(k => [k, k])));
function makeMaterial(v, S, aspect, inScene) {
  const color = new THREE.Color(v.c);
  if (v.k === 'print' || v.k === 'screen' || v.k === 'engrave') { const t = printTexture(S, aspect || 1, v.k), img = !!S.label.img || v.k === 'screen'; let m; if (v.k === 'screen') m = new THREE.MeshPhysicalMaterial({ map: t, roughness: .2, clearcoat: 1, clearcoatRoughness: .03, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: v.lit ?? .35 }); else m = new THREE.MeshPhysicalMaterial({ map: t, transparent: true, roughness: .5, metalness: v.m || 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, depthWrite: false }); m._own = [t]; if (v.k === 'engrave') { const [a, n] = engraved(t); m.map = a; m.normalMap = n; m.normalScale.setScalar(1.4); m._own.push(a, n); if (v.r != null) m.roughness = v.r; } if (!img || v.k === 'engrave') m.color.copy(color); m.userData.noShadow = true; m.userData.decal = true; return shade(m); }
  if (v.k?.[0] === '@') {
    const t = lib(v.k.slice(1)), s = t.s || {}, m = new THREE.MeshPhysicalMaterial({ color, roughness: t.rough ? s.rough ?? 1 : .8, metalness: s.metal || 0, clearcoat: s.coat || 0, clearcoatRoughness: .1, sheen: s.sheen || 0, sheenRoughness: .5, iridescence: min(1, s.irid || 0) }); if (s.trans > .05) { m.transmission = min(1, s.trans); m.thickness = 1.4; m.ior = s.ior || 1.45; }
    const rep = (v.t ?? (inScene ? .32 : .8)); m._own = []; for (const [slot, x] of [['map', v.n ? null : t.map], ['normalMap', t.normal], ['roughnessMap', t.rough]]) if (x) { const c = x.clone(); c.repeat.set(rep, rep); c.needsUpdate = true; m[slot] = c; m._own.push(c); } if (s.normal != null) m.normalScale.setScalar(min(1.5, s.normal)); return shade(m);
  }
  const [, o, skin] = BASIC[v.k] || BASIC.matte, m = new THREE.MeshPhysicalMaterial({ ...o, color }); if (v.r != null) { m.roughness = v.r; if (m.clearcoat) m.clearcoatRoughness = min(1, v.r * .6); }
  if (skin) { const q = surface(v.skin || skin); m.normalMap = q.normalMap; m.roughnessMap = q.roughnessMap; m.map = q.map; m.normalScale.setScalar(q.n * (v.b ?? 1) * (inScene ? .45 : 1)); if (m.clearcoat && ['peel', 'glaze', 'porcelain'].includes(skin)) { m.clearcoatNormalMap = q.normalMap; m.clearcoatNormalScale.setScalar(q.n * .7); } }
  if (LIFE[v.k]) m.userData.life = LIFE[v.k];
  if (o.sheen) m.sheenColor = color.clone().lerp(new THREE.Color(0xffffff), .5);
  if (v.k === 'light') { m.emissive = color.clone(); m.emissiveIntensity = 2.2; m.userData.noShadow = true; }
  if (v.k === 'glowpaper') { m.emissive = color.clone(); m.emissiveIntensity = .55; }
  if (v.k === 'lampshade') { m.emissive = new THREE.Color('#ffc27a'); m.emissiveIntensity = 1; return shade(m, 'shade', s => { s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec2 vU;void main() {vU=uv;'); s.fragmentShader = 'varying vec2 vU;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= mix(.3, 1.15, exp(-pow((vU.y - .3) * 2.6, 2.))) * diffuseColor.rgb;'); }); }
  if (v.k === 'flame') { m.userData.noShadow = m.userData.decal = true; m.transparent = true; m.depthWrite = m.depthTest = false; m.color.set(0); return shade(m, 'flame', s => { s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec2 vU;void main() {vU=uv;'); s.fragmentShader = 'varying vec2 vU;\n' + s.fragmentShader.replace('#include <opaque_fragment>', 'float f = abs(dot(normal, normalize(vViewPosition))), y = vU.y; outgoingLight = mix(vec3(1.9, .62, .12), vec3(3.2, 2.3, 1.15), smoothstep(.1, .7, f)) * mix(.7, 1.15, smoothstep(.05, .45, y)); outgoingLight = mix(vec3(.12, .25, .75), outgoingLight, smoothstep(0., .13, y)); diffuseColor.a = smoothstep(.02, .5, f) * mix(.5, 1., smoothstep(.02, .16, y)); \n#include <opaque_fragment>'); }); }
  if (v.k === 'brilliant') return shade(m, 'gem', BRILLIANT); if (v.k === 'looking') return shade(m, 'looking', LOOKING);
  if (v.k === 'liquid') { m.userData.noShadow = true; m.userData.liquid = true; return shade(m, 'pour', POUR); }
  if (v.k === 'foliage') return shade(m, 'leaf', LEAFY); if (v.k === 'spray') { m.userData.noShadow = true; m.userData.decal = true; m.depthWrite = false; return shade(m); }
  if (v.k === 'wax' || v.k === 'juice' || v.k === 'skin') return shade(m, 'skin', SOFTSKIN);
  if (v.k === 'clear' || v.k === 'frost') { m.attenuationColor = color; m.attenuationDistance = v.k === 'clear' ? 14 : 5; }
  if (m.transmission) { m.userData.noShadow = true; m.userData.glass = true; return shade(m, 'glass', RIM); }
  return shade(m);
}

// ───── 무대 (WebGL 화면 하나를 카드와 편집 화면이 함께 씀) ─────
let G = null, live = null;
// 제품 사진 스튜디오: 가장자리가 부드러운 큰 조명판 셋과 어두운 가림판. 반사에 또렷한 하이라이트가 생김
function studioRoom() {
  const w = new THREE.Scene(), feather = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), d = g.createImageData(128, 128); for (let i = 0; i < 16384; i++) { const x = Math.abs(i % 128 - 63.5) / 64, y = Math.abs((i >> 7) - 63.5) / 64, e = q => { q = max(0, min(1, (1 - q) / .22)); return q * q * (3 - 2 * q); }, k = e(x) * e(y) * (1 - .35 * (x * x + y * y)) * 255; d.data.set([k, k, k, 255], i * 4); } g.putImageData(d, 0, 0); return new THREE.CanvasTexture(c); })();
  const dome = new THREE.Mesh(new THREE.SphereGeometry(20, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, toneMapped: false, vertexShader: 'varying float y;void main(){y=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float y;void main(){vec3 c=mix(vec3(.42,.39,.35),vec3(.92,.92,.92),smoothstep(-.5,.02,y));c=mix(c,vec3(.66,.67,.69),smoothstep(.02,.5,y));c=mix(c,vec3(.95,.95,.94),smoothstep(.5,.95,y));gl_FragColor=vec4(c,1.);}' })); w.add(dome);
  for (const [az, el_, bw, bh, i, c] of [[-52, 24, 6.4, 10, 7.5, 0xfff6ea], [64, 16, 2.6, 11, 5.5, 0xf4f8ff], [-10, 78, 11, 7, 4.2, 0xffffff], [158, 30, 8, 5, 3, 0xffffff]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(bw, bh), new THREE.MeshBasicMaterial({ map: feather, color: new THREE.Color(c).multiplyScalar(i), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })), a = az * rad, e = el_ * rad; m.position.set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(11); m.lookAt(0, 0, 0); w.add(m); }
  for (const [az, bw] of [[-92, 3.4], [38, 1.5], [96, 3]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(bw, 14), new THREE.MeshBasicMaterial({ color: 0x15140f, toneMapped: false, side: THREE.DoubleSide })), a = az * rad; m.position.set(Math.sin(a) * 13, 3, Math.cos(a) * 13); m.lookAt(0, 3, 0); w.add(m); }
  return w;
}
// 배경지: 가운데가 은은하게 밝고 가장자리로 갈수록 어두워짐
const untone = c => { const x = min(...c), o = x < .04 ? Math.sqrt(x / 6.25) - x : .04, p = max(...c), k = p > .76 ? (.0576 / (1 - min(.975, p)) + .52) / p : 1; return c.map(v => v * k + o); };
const papers = new Map(), lin = v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
function paper(hex) { let t = papers.get(hex); if (t) return t; const N = 256, d = new Uint16Array(N * N * 4), q = parseInt(hex, 16), C = [q >> 16, q >> 8 & 255, q & 255].map(v => v / 255), hf = THREE.DataUtils.toHalfFloat; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const r = Math.hypot((x - 113) / N, (N - y - 118) / N * .92), k = 1.03 - .2 * r * r, g = (Math.random() - .5) * .006, v = untone(C.map(e => lin(max(0, min(1, e * k + g))))), i = (y * N + x) * 4; for (let j = 0; j < 3; j++) d[i + j] = hf(v[j]); d[i + 3] = hf(1); } t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat, THREE.HalfFloatType); t.colorSpace = THREE.LinearSRGBColorSpace; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; if (papers.size > 24) { const [k, o] = papers.entries().next().value; o.dispose(); papers.delete(k); } papers.set(hex, t); return t; }
function stage() {
  if (G) return G; const canvas = document.createElement('canvas'), renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, alpha: true });
  renderer.setPixelRatio(1); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.NeutralToneMapping;
  const scene = new THREE.Scene(), pmrem = new THREE.PMREMGenerator(renderer), plain = pmrem.fromScene(studioRoom(), .008).texture, lighting = createLighting(scene, renderer, {}), bg = scene.background, floor = scene.children.find(o => o.material?.isShadowMaterial);
  lighting.aim(0, -4, { x: 0, z: 1 }); const camera = new THREE.PerspectiveCamera(30, 1.6, .3, 400), root = new THREE.Group(); root.scale.setScalar(W); root.position.y = FLOOR; scene.add(root);
  const contact = new THREE.Mesh(new THREE.PlaneGeometry(300, 300).rotateX(-PI / 2), floorShade()); contact.position.y = FLOOR + .004; contact.renderOrder = 1; scene.add(contact); floor.layers.enable(FLOOR_L); floor.material.depthWrite = false; // 겹친 두 바닥이 깊이를 다투면 그늘에 네모난 구멍이 생김
  G = { canvas, renderer, scene, pmrem, plain, lighting, bg, floor, camera, root, contact, floorY: FLOOR, envs: new Map(), objG: new THREE.Group(), setG: new THREE.Group(), made: [] }; const glow = G.glow = new THREE.PointLight(0xffa552, 0, 0, 1.3); scene.add(glow); root.add(G.setG, G.objG); G.real = realStage(G); canvas.addEventListener('webglcontextlost', () => { if (G?.canvas !== canvas) return; G = null; last = null; if (live) { live._lost?.(); } }); return G;
}
function boxEnv(id) {
  const p = PRESETS[id]; if (!p.boxes) return G.plain; if (G.envs.has(id)) return G.envs.get(id); const w = new THREE.Scene(); w.background = new THREE.Color(p.envBase);
  for (const b of p.boxes) { const m = new THREE.Mesh(b.form === 'ring' ? new THREE.RingGeometry(b.w / 2 - b.h, b.w / 2, 64) : new THREE.PlaneGeometry(b.w, b.h), new THREE.MeshBasicMaterial({ color: new THREE.Color(b.c ?? 0xffffff).multiplyScalar(b.i), side: THREE.DoubleSide, toneMapped: false })), a = b.az * rad, e = b.el * rad; m.position.set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(9); m.lookAt(0, 0, 0); w.add(m); }
  const t = G.pmrem.fromScene(w, .006).texture; G.envs.set(id, t); w.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); return t;
}
const clear = g => { g.traverse(o => { if (o.isMesh && !o.userData.keep) o.geometry.dispose(); if (o.isMesh && o.material?._own) o.material._own.forEach(t => t.dispose()); if (o.isMesh && !o.userData.keep) o.material.dispose(); }); g.clear(); };
// 부품 목록 → 소재 칸별로 하나로 합친 메시 (글자는 한 글자씩 따로)
function fill(group, parts, mats, S, inScene, split) {
  const by = new Map(), M = new THREE.Matrix4(), M2 = new THREE.Matrix4(), E = new THREE.Euler();
  for (const [slot, geo, at = [0, 0, 0], rot = [0, 0, 0], at2, rot2 = 0] of parts) { const g = geo.clone(), asp = geo.userData.aspect; M.makeRotationFromEuler(E.set(...rot)).setPosition(...at); if (at2) M.premultiply(M2.makeRotationY(rot2).setPosition(...at2)); g.applyMatrix4(M); const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) n.deleteAttribute(k); n.morphAttributes = {}; const key = split ? slot + '|' + by.size : slot; if (!by.has(key)) by.set(key, { slot, asp, list: [] }); by.get(key).list.push(n); }
  for (const { slot, asp, list } of by.values()) { const v = mats[slot]; if (!v) continue; const hue = list.some(g => g.attributes.color); if (hue) for (const g of list) if (!g.attributes.color) g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(1), 3)); const geo = list.length > 1 ? mergeGeometries(list) : list[0]; if (!geo) continue; const mat = makeMaterial(v, S, asp, inScene), m = new THREE.Mesh(geo, mat); m.name = slot; m.userData.slot = slot; m.userData.asp = asp; dressMesh(m); group.add(m); }
}
function dressMesh(m) { m.material.vertexColors = !!m.geometry.attributes.color; const d = m.material.userData; m.castShadow = !d.noShadow; m.receiveShadow = !d.glass; m.userData.glass = !!d.glass; m.layers.set(0); if (d.glass) m.layers.enable(GLASS); else if (!d.decal) m.layers.enable(SOLID); m.renderOrder = d.decal ? 3 : d.glass ? 2 : 0; }
const box = new THREE.Box3();
function build(S) { // 형상까지 새로
  const g = stage(); clear(g.objG); clear(g.setG); const set = S.scene && scene3d(S.scene); if (set) fill(g.setG, set.parts(), S.sceneMats, S, true);
  g.objG.scale.setScalar(1); g.objG.position.set(0, 0, 0); g.objG.rotation.set(0, 0, 0);
  if (S.custom) { const c = S.custom.clone(true); c.traverse(o => { if (o.isMesh) { o.userData = { keep: !S.mats.a.on, slot: 'a' }; if (S.mats.a.on) { o.geometry = o.geometry.clone(); o.material = makeMaterial(S.mats.a, S); dressMesh(o); } else { o.castShadow = o.receiveShadow = true; o.layers.enable(SOLID); } } }); g.objG.add(c); }
  else if (S.obj === 'balls') fill(g.objG, ballsParts(), S.mats, S);
  else if (S.text) fill(g.objG, textParts(S.text), S.mats, S, false, true); else { const m = model(S.obj); if (m) fill(g.objG, m.build(S.params), S.mats, S); }
  g.objG.updateMatrixWorld(true); box.makeEmpty(); for (const c of g.objG.children) { c.updateWorldMatrix(true, true); box.expandByObject(c); } if (box.isEmpty()) box.set(new THREE.Vector3(-1, 0, -1), new THREE.Vector3(1, 2, 1));
  const inv = 1 / W, sz = box.getSize(new THREE.Vector3()).multiplyScalar(inv), lo = (box.min.y - FLOOR) * inv, cx = (box.min.x + box.max.x) / 2 * inv, cz = (box.min.z + box.max.z) / 2 * inv, F = set ? set.fit : [27, 18], k = min(F[0] / max(sz.x, sz.z * .8), F[1] / sz.y) * S.size / 100, at = set ? set.at : [0, 0, 0];
  g.objG.children.forEach(c => { c.position.x -= cx; c.position.y -= lo; c.position.z -= cz; }); g.objG.scale.setScalar(k); g.objG.position.set(...at); S._real = sz.y; S._wide = max(sz.x, sz.z); S._h = sz.y * k; S._d = Math.min(sz.x, sz.z) * k; S._w = max(sz.x, sz.z, Math.hypot(sz.x, sz.z) * .92) * k; S._k = k;
  dress(S);
}
const ballsParts = () => { const s = new THREE.SphereGeometry(6, 96, 64); return [['chrome', s, [-6.6, 6, 0]], ['clay', s, [6.6, 6, 0]]]; };
function dress(S) { // 조명·환경·배경
  const g = stage(), set = S.scene && scene3d(S.scene); g.scene.background = g.bg; g.scene.backgroundBlurriness = 0; g.scene.backgroundIntensity = 1; g.contact.visible = !set; g.scene.environmentRotation.y = 0; let env, mul;
  if (S.hdri) {
    const h = hdri(S.hdri), v = hdriMaps(g.renderer, g.pmrem, S.hdri), id = '_h'; PRESETS[id] = { ...PRESETS.lamp, id, background: h.dark ? 0x17181a : 0xdcd9d2, room: [0xffffff, 0x888888, 0], key: { c: new THREE.Color(h.sun[2]).getHex(), i: h.sun[3], az: h.sun[0] + S.turn, el: h.sun[1], dist: 40, ang: .85, pen: h.group === '야외' ? .3 : 1 }, fill: { ...PRESETS.lamp.fill, i: 0, az: 90, el: 30, dist: 31 }, rim: { ...PRESETS.lamp.rim, i: 0 }, exposure: h.exposure, shadow: h.dark ? .5 : .32, reflections: 1, fx: undefined, grade: '' };
    g.lighting.setMood(id); g.scene.environmentRotation.y = g.scene.backgroundRotation.y = S.turn * rad; env = v.env; mul = S.envI; if (S.sky && !S.clearBg) { g.scene.background = v.sky; g.scene.backgroundBlurriness = S.blur / 100; }
  } else { g.lighting.setMood(S.light); env = boxEnv(S.light); mul = .62 * (PRESETS[S.light].reflections ?? 1) * S.envI; }
  if (S.bg && g.scene.background === g.bg) g.bg.set(S.bg); if (g.scene.environment !== env) g.scene.environment = env; g.scene.environmentIntensity = mul; g.renderer.toneMappingExposure *= S.exp / 100; g.floor.visible = !set; if (g.scene.background === g.bg) { U.back.value.setRGB(...untone([g.bg.r, g.bg.g, g.bg.b])).multiplyScalar(1 / g.renderer.toneMappingExposure); if (!set) g.scene.background = paper(g.bg.getHexString()); } else U.back.value.setRGB(.7, .69, .66); if (g.scene.background?.isDataTexture) g.scene.backgroundIntensity = 1 / g.renderer.toneMappingExposure; if (S.clearBg) { g.scene.background = null; g.renderer.setClearColor(0, 0); }
}
export const baseOf = (S, aspect = 1.6) => { const set = S.scene && scene3d(S.scene), c = S.cam, wide = max(1, 1.45 / aspect), H = S._h || 16, at = set ? set.at : [0, 0, 0]; const y = (set ? set.cam.y : H / 2) + c.y, d = (set ? set.cam.d : (S.close ? max(H * 2.2, (S._w || 10) * 1.62) : max(H * (S.text ? 2.75 : 2.35) + (S.text ? 0 : (S._d || 0) * .36), (S._w || 10) * 1.92)) * (S.obj === 'balls' ? 1.05 : 1)) * c.z * wide * 15 / (c.fov / 2) / 1.0; return { az: c.az, el: c.el, dist: d * W, look: [(c.x + at[0] * .6) * W, FLOOR + y * W, 0], fov: c.fov, size: H * W, floor: FLOOR }; };
function aim(S, u, aspect, t) {
  const g = stage(), m = S.move && move(S.move), p = pose(m, u, S.k, baseOf(S, aspect)); g.camera.position.set(...p.pos); g.camera.up.set(0, 1, 0); g.camera.lookAt(...p.look); if (p.roll) g.camera.rotateZ(p.roll); g.camera.fov = p.fov; g.camera.aspect = aspect; g.camera.updateProjectionMatrix(); g.objG.rotation.y = p.spin + S.spin * rad; g.scene.updateMatrixWorld(); g.camera.updateMatrixWorld();
  { const m = g.objG.children.find(o => o.material?.emissiveIntensity === 2.2 && o.userData.slot === 'bulb' || o.userData.slot === 'fire'), c = U.glowCol.value; if (m) { m.geometry.boundingSphere || m.geometry.computeBoundingSphere(); g.glow.position.copy(m.geometry.boundingSphere.center).applyMatrix4(m.matrixWorld); const fire = m.userData.slot === 'fire'; g.glow.intensity = fire ? 5.5 : 5; if (fire) g.glow.position.y += .15; U.glowPos.value.copy(g.glow.position); c.setRGB(1, .56, .22).multiplyScalar(fire ? .5 : .75); } else { g.glow.intensity = 0; c.setRGB(0, 0, 0); } }
  if (!S.hdri && PRESETS[S.light].fx) { const e = g.scene.environmentIntensity; g.lighting.update(t, false, g.camera); if (PRESETS[S.light].fx !== 'sweep') g.scene.environmentIntensity = e; } return g;
}
const lampSize = S => { const k = PRESETS[S.hdri ? '_h' : S.light].key; return k.gobo ? .012 : .014 + .15 * (k.pen ?? .9) ** 2; };
let quick = 10; // 움직이는 동안 재는 방향 수. 느린 컴퓨터에서는 줄임
function shoot(S, u, aspect, t = 1) { const g = aim(S, u, aspect, t); g.real.occlude(g.camera, quick, 60, S.scene ? 1.9 : 1.05); g.real.plain(g.camera); }
function fine(S, u, aspect, t = 1, n = 20) { const g = aim(S, u, aspect, t), k = lampSize(S); g.real.occlude(g.camera, 90, 30, S.scene ? 1.9 : 1.05); for (let i = 0; i < n; i++) g.real.sample(g.camera, i, n, k); g.real.show(); }
// 큰 그림은 한 장씩 끝내고 쉬어 가며 겹침 (한꺼번에 맡기면 그래픽 장치가 멈출 수 있음)
async function fineSlow(S, u, aspect, t, n, dirs = 72) {
  const g = aim(S, u, aspect, t), r = g.renderer, gl = r.getContext(), one = new Uint8Array(4), rest = () => { r.setRenderTarget(null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, one); return new Promise(y => setTimeout(y, 0)); }, k = lampSize(S), scale = r.transmissionResolutionScale; r.transmissionResolutionScale = .5;
  try { g.real.occlude(g.camera, dirs, dirs < 72 ? 60 : 30, S.scene ? 1.9 : 1.05); if (dirs === 72) await rest(); for (let i = 0; i < n; i++) { if (G !== g) throw new Error('그래픽 화면이 멈춤'); g.real.sample(g.camera, i, n, k); if (dirs === 72 || i % 2) await rest(); } g.real.show(); if (gl.isContextLost()) throw new Error('그래픽 화면이 멈춤'); } finally { r.transmissionResolutionScale = scale; }
}
const grade = S => S.hdri ? '' : PRESETS[S.light].grade || '';

// ───── 처음 상태 ─────
const slotsTo = s => Object.fromEntries(Object.entries(s).map(([k, [, kind, c, o]]) => [k, { k: kind, c, ...o }]));
const PALE = { '제품 용기': '#e6ddcd', '받침·무대': '#d5d9d0', '생활 소품': '#e9e1d2', '입체 아이콘': '#e2ddd3', '자연물': '#dedad0', '음식': '#e8dcc6', '문구·책상': '#e4dccb', '가구·조명': '#e3dccd', '전자기기': '#dfd9cb', '악기·놀이': '#e7decc' };
function base(o) { return { obj: null, params: {}, mats: {}, scene: null, sceneMats: {}, light: 'loop', hdri: null, sky: 1, blur: 9, turn: 0, envI: 1, exp: 100, bg: null, clearBg: false, size: 100, spin: 0, move: null, sec: 6, k: 1, label: { text: '', auto: '', img: null }, cam: { az: 0, el: 9, z: 1, x: 0, y: 0, fov: 30 }, ...o }; }
function setObject(S, id) { const m = model(id); S.obj = id; S.custom = null; S.text = null; S.params = defaults(m); S.mats = slotsTo(m.slots); if (!S.label.img && S.label.text === S.label.auto) S.label.text = S.label.auto = labelOf(id); }
function setScene(S, id) { const s = scene3d(id); S.scene = id || null; if (!s) { S.sceneMats = {}; return; } S.sceneMats = slotsTo(s.slots); S.light = s.light || 'soft'; S.hdri = s.hdri || null; S.sky = 0; S.bg = null; S.exp = s.exp || 100; S.cam = { az: s.cam.az, el: s.cam.el, z: 1, x: 0, y: 0, fov: s.cam.fov }; }
const TILT = { can: 3, mug: -13, bag: -22, carton: -24, books: -18, chair: -28, gift: -24, blocks: -14, steps: -26, perfume: -16, phone: -20, frame: -16, lipstick: 10, niche: -10, pouch: -14, headphone: -26, rocks: -10, acrylic: -20, halfround: -18, arch: -20, coin: -26, lock: -18, magnifier: -14, podium: 0, tiers: 0, soap: -20, lamp: 0 }, HIGH = new Set(['plate', 'bowl', 'soap', 'podium', 'tiers', 'carton', 'gift', 'rocks', 'steps', 'acrylic', 'drape', 'books', 'coin', 'mug', 'cup', 'candle', 'jar']), CLEAR = new Set(['dropper', 'perfume', 'orb', 'jar', 'juice', 'glass', 'acrylic', 'candle', 'magnifier']);
const START = {
  object: it => { const S = base({ light: CLEAR.has(it.id) ? 'soft' : 'loop', bg: PALE[it.group] }); setObject(S, it.id); S.cam.el = HIGH.has(it.id) ? 22 : 9; S.spin = 0; S.cam.az = -(TILT[it.id] || 0); if (it.id === 'lamp') { S.light = 'practical'; S.bg = null; } if (it.group === '입체 아이콘') { S.cam.az = -20; S.light = 'clamshell'; } if (it.cam) Object.assign(S.cam, it.cam); if (it.id === 'balloon') S.envI = 2.2; if (it.id === 'glass') S.light = 'brightfield', S.bg = null; if (it.id === 'candle') { S.light = 'lowkey'; S.bg = null; } return S; },
  scene: it => { const S = base({}); setObject(S, it.obj); setScene(S, it.id); return S; },
  place: it => { const S = base({ hdri: 'noon', sky: 0, bg: '#dcddd6', envI: 1.25, exp: 122, turn: -20, close: 1, ...it.look }); setObject(S, it.id); S.cam = { az: -28, el: 13, z: 1, x: 0, y: 0, fov: 24, ...it.cam }; return S; },
  text3d: it => { const S = base({ text: structuredClone(it.start), mats: slotsTo(it.slots), light: it.light || 'loop', hdri: it.hdri || null, bg: it.bg || null, sky: 0 }); S.cam.az = it.cam?.[0] ?? -16; S.cam.el = it.cam?.[1] ?? 8; return S; },
  hdri: it => { const S = base({ obj: 'balls', hdri: it.id, mats: { chrome: { k: 'chrome', c: '#ffffff' }, clay: { k: 'matte', c: '#d9d4ca', b: .2 } } }); S.cam.el = 6; return S; },
  camera: it => { const S = base({ move: it.id, sec: it.sec }); setObject(S, 'dropper'); setScene(S, it.id === 'macro' ? 'shelf' : it.id === 'dollyzoom' ? 'arches' : 'podium'); if (it.id === 'macro') setObject(S, 'mug'); S.move = it.id; return S; },
};
const TABS = { object: '사물', place: '도시·자연', scene: '장면 세트', text3d: '3D 글자', hdri: 'HDRI 환경', camera: '카메라 움직임' };

// 한 번 만든 셰이더는 버리지 않고 다시 씀 (카드를 넘길 때마다 다시 만들면 느려짐)
const hold = g => { for (const p of g.renderer.info.programs) if (!p._held) { p._held = true; p.usedTimes++; } };
// ───── 카드 ─────
let last = null;
function paint(kind, c, it, u, t) {
  if (live) throw new Error('later'); const S = last?.key === kind + it.id ? last.S : START[kind](it); if (!ready(S)) { wait(S).then(() => { if (c.isConnected) queue(() => { if (!live) { paint(kind, c, it); c.parentElement.classList.add('ready'); } }); }); throw new Error('later'); }
  const g = stage();
  if (!g.warm) { g.warm = 1; g.renderer.setPixelRatio(1); g.renderer.setSize(c.width, c.height, false); build(S); last = null; aim(S, 0, c.width / c.height, 1); g.renderer.compile(g.scene, g.camera); const P = [...g.renderer.info.programs], t0 = performance.now(); new Promise(y => { const look = () => P.every(p => p.isReady()) || performance.now() - t0 > 9000 ? y() : setTimeout(look, 30); setTimeout(look, 30); }).then(() => { if (c.isConnected) queue(() => { if (!live) { paint(kind, c, it); c.parentElement.classList.add('ready'); } }); }); hold(g); throw new Error('later'); }
  if (last?.key !== kind + it.id) { g.renderer.setPixelRatio(1); g.renderer.setSize(c.width, c.height, false); build(S); last = { key: kind + it.id, S }; }
  (u == null ? fine : shoot)(S, u ?? (kind === 'camera' ? .3 : 0), c.width / c.height, t); const x = c.getContext('2d'); x.filter = grade(S) || 'none'; x.drawImage(g.canvas, 0, 0, c.width, c.height); x.filter = 'none'; hold(g);
}
let jobs = [], busy = false; function queue(f) { jobs.push(f); if (busy) return; busy = true; const go = () => { const j = jobs.shift(); if (!j) { busy = false; return; } try { j(); } catch (e) { if (e.message !== 'later') console.warn(e); } setTimeout(go, 0); }; setTimeout(go, 0); }
const LISTS = { object: [MODELS, MODEL_GROUPS], place: [PLACES, PLACE_GROUPS], scene: [SCENES, SCENE_GROUPS], text3d: [TEXTS, TEXT3D_GROUPS], hdri: [HDRIS, HDRI_GROUPS], camera: [MOVES, MOVE_GROUPS] };
const st = Object.fromEntries(Object.keys(LISTS).map(k => [k, { group: '' }]));
export const counts3d = Object.fromEntries(Object.entries(LISTS).map(([k, v]) => [k, v[0].length]));
export const KINDS3D = Object.keys(LISTS);
export const reset3d = () => { for (const k in st) st[k].group = ''; };
const match = (q, text) => !q || q.trim().split(/\s+/).every(w => text.toLowerCase().includes(w.toLowerCase()));
export function list3d(kind, ctx) {
  const [all, groups] = LISTS[kind], s = st[kind], T = ctx.types[kind]; s.relist = () => list3d(kind, ctx); jobs = []; last = null; const items = all.filter(i => (!s.group || i.group === s.group) && match(ctx.query, [i.ko, i.en, i.desc, i.group, i.id, T[0], '3d'].join(' ')));
  cardList(ctx, { heading: T[2], desc: T[3], groups, state: s, items, thumbSize: () => kind === 'object' || kind === 'place' ? [560, 440] : [640, 400], cls: 'xStudioCard x3dCard', paintThumb: (c, it) => paint(kind, c, it), sub: i => i.en + ' · ' + i.group + (kind === 'camera' ? ` · ${i.sec}초` : ''),
    hover: matchMedia('(prefers-reduced-motion: reduce)').matches ? null : (c, it, ms) => { try { if (kind === 'camera') paint(kind, c, it, min(it.loop ? 9 : 1.0, (ms / 1000 / it.sec) % (it.loop ? 1 : 1.25)), ms / 1000); else { if (last?.key !== kind + it.id) paint(kind, c, it); const S = last.S, a = S.cam.az; S.cam.az = a + Math.sin(ms / 1400) * (kind === 'hdri' ? 60 : 24); try { paint(kind, c, it, 0, ms / 1000); } finally { S.cam.az = a; } } } catch {} },
    open: i => openStage(kind, items[i], items, ctx) });
  refill(kind);
}
// 비어 있는 카드가 화면에 남아 있으면 다시 그림 (글꼴·소재가 늦게 도착했거나 편집 화면을 닫은 뒤)
let watch = 0;
function refill(kind) {
  clearTimeout(watch); const go = () => { const left = [...document.querySelectorAll('.x3dCard .xThumb:not(.ready)')]; if (!left.length || !st[kind].relist) return; if (!live && !jobs.length) for (const t of left) { const r = t.getBoundingClientRect(); if (t._job && r.bottom > -200 && r.top < innerHeight + 300) queue(() => { if (t.isConnected && !t.classList.contains('ready')) { paint(kind, t._job.c, t._job.it); t.classList.add('ready'); } }); } watch = setTimeout(go, 1500); }; watch = setTimeout(go, 1500);
}

// ───── 편집 화면 ─────
export function openStage(kind, item, items, ctx) {
  const g = stage(); let idx = items.indexOf(item), S, raf = 0, dirty = true, geo = false, shooting = false, was = 0, still_ = 0, play = true, t0 = performance.now(), u = 0, sec = { object: 'obj', place: 'obj', text3d: 'obj', scene: 'set', hdri: 'env', camera: 'cam' }[kind], ratio = 0, rec = null, slot = null, find = '', grp = ''; const undo = { sceneMats: null }; last = null;
  const dlg = el(document.body, 'div', 'xDlg x3d'); dlg.setAttribute('role', 'dialog'); dlg.setAttribute('aria-modal', 'true');
  dlg.innerHTML = `<header><button class="xBack">← 목록</button><b>${TABS[kind]}</b><span class="xSp"></span><button class="xPrev" aria-label="이전">‹</button><span class="xPos"></span><button class="xNext" aria-label="다음">›</button><button class="xHome">시점 초기화</button></header>
  <div class="xBody"><div class="x3dMain"><div class="xStage x3dStage"></div><div class="x3dBar"><button class="x3dPlay"></button><input type="range" min="0" max="1000" value="0" aria-label="재생 위치"><output></output><label>비율 <select class="x3dRatio"><option value="0">화면에 맞춤</option><option value="1.7778">16:9</option><option value="1">1:1</option><option value=".8">4:5</option><option value=".5625">9:16</option></select></label></div></div>
  <aside class="xSide"><h2></h2><p class="xEn"></p><p class="xDesc"></p><nav class="x3dTabs" role="tablist"></nav><div class="x3dPane"></div></aside></div>`;
  document.documentElement.classList.add('xOpen'); const $ = q => dlg.querySelector(q), host = $('.x3dStage'), pane = $('.x3dPane'), bar = $('.x3dBar'); live = dlg; host.append(g.canvas); g.canvas.style.cssText = '';
  const say = m => ctx.say?.(m), redraw = () => { dirty = true; }, rebuild = () => { geo = dirty = true; }, relight = () => { if (S && !geo) dress(S); dirty = true; };
  let aspect = 1.6; function size() { if (rec || shooting || live !== dlg) return; const r = host.getBoundingClientRect(); let w = max(200, r.width), h = max(160, r.height); if (ratio) { if (w / h > ratio) w = h * ratio; else h = w / ratio; } aspect = w / h; g.renderer.setPixelRatio(min(2, devicePixelRatio)); g.renderer.setSize(Math.round(w), Math.round(h), false); g.canvas.style.width = w + 'px'; g.canvas.style.height = h + 'px'; dirty = true; }
  const ro = new ResizeObserver(size); ro.observe(host);
  function settle() { const my = S; if (ready(S)) return; wait(S).then(() => { if (S === my && live === dlg) rebuild(); }); }
  function loop(now) { if (live !== dlg) return; raf = requestAnimationFrame(loop); if (shooting) return; const m = S.move && move(S.move); if (geo) { geo = false; try { build(S); } catch (e) { console.warn(e); say('모양을 만들지 못했어요. 값을 조금 바꿔 보세요'); } }
    if (m && play) { u = (now - t0) / 1000 / S.sec; if (!m.loop && u > 1.25) { if (rec) u = 1; else { t0 = now; u = 0; } } dirty = true; const v = m.loop ? u % 1 : min(1, u); bar.querySelector('input').value = v * 1000; bar.querySelector('output').textContent = (v * S.sec).toFixed(1) + '초'; }
    if (!S.hdri && PRESETS[S.light].fx && !matchMedia('(prefers-reduced-motion: reduce)').matches) dirty = true; if (dirty) { const gap = now - was; if (gap < 400 && gap > 45 && quick > 4) quick--; was = now; dirty = false; still_ = 0; shoot(S, u, aspect, now / 1000); g.canvas.style.filter = grade(S); } else if (!rec && still_ < 9 && now - was > 140) { const a = aim(S, u, aspect, now / 1000).real, k = lampSize(S); if (!still_) a.occlude(g.camera, 72, 30, S.scene ? 1.9 : 1.05); else { for (let i = 0; i < 4; i++) a.sample(g.camera, (still_ - 1) * 4 + i, 32, k); a.show(32 / (still_ * 4)); } still_++; } }
  // 돌리기·확대·이동
  const ptr = new Map(); let pinch = 0; g.canvas.onpointerdown = e => { g.canvas.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]); pinch = 0; }; g.canvas.onpointerup = g.canvas.onpointercancel = e => { ptr.delete(e.pointerId); pinch = 0; }; g.canvas.oncontextmenu = e => e.preventDefault();
  g.canvas.onpointermove = e => { const p = ptr.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; ptr.set(e.pointerId, [e.clientX, e.clientY]); const c = S.cam; if (ptr.size > 1) { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) c.z = max(.25, min(3, c.z * pinch / d)); pinch = d; } else if (e.shiftKey || e.buttons & 2) { c.x -= dx * .035 * c.z; c.y += dy * .035 * c.z; } else { c.az = (c.az - dx * .4) % 360; c.el = max(1, min(86, c.el + dy * .3)); } dirty = true; };
  const wheel = e => { e.preventDefault(); S.cam.z = max(.25, min(3, S.cam.z * Math.exp(e.deltaY * .001))); dirty = true; }; g.canvas.addEventListener('wheel', wheel, { passive: false });

  // ── 설정 조각 ──
  const head = t => el(pane, 'h3', 'xHead', t), ctl = () => el(pane, 'div', 'xCtl');
  function slide(box, name, min_, max_, step, get, set, unit = '') { const l = el(box, 'label'); el(l, 'span', '', name); const i = el(l, 'input'), o = el(l, 'output'); i.type = 'range'; i.min = min_; i.max = max_; i.step = step; i.value = get(); const f = v => (step < 1 ? (+v).toFixed(step < .1 ? 2 : 1) : v) + unit; o.textContent = f(get()); i.oninput = () => { set(+i.value); o.textContent = f(i.value); }; }
  function chips(box, name, opts, get, set) { const r = el(box, 'div', 'xChipRow'); el(r, 'span', '', name); const w = el(r, 'div', 'xChips'); for (const [v, t] of opts) { const b = el(w, 'button', get() === v ? 'on' : '', t); b.setAttribute('aria-pressed', get() === v); b.onclick = () => { set(v); draw(); }; } }
  function select(box, name, opts, get, set) { const l = el(box, 'label', 'xSelect'); el(l, 'span', '', name); const s = el(l, 'select'); for (const [v, t, gr] of opts) { let h = s; if (gr) { h = [...s.children].find(x => x.label === gr); if (!h) { h = el(s, 'optgroup'); h.label = gr; } } const o = el(h, 'option', '', t); o.value = v; } s.value = get() ?? ''; s.onchange = () => { set(s.value || null); draw(); }; }
  function text(box, name, lines, get, set) { const l = el(box, 'label', 'xText'); el(l, 'span', '', name); const i = el(l, lines > 1 ? 'textarea' : 'input'); if (lines > 1) i.rows = lines > 1 ? 4 : 1; i.maxLength = 60; i.value = get(); let t = 0; i.oninput = () => { set(i.value); clearTimeout(t); t = setTimeout(rebuild, 120); }; }
  function file(box, name, accept, pick) { const l = el(box, 'label', 'xUpload', name), i = el(l, 'input'); i.type = 'file'; i.accept = accept; i.hidden = true; i.onchange = async () => { const f = i.files[0]; if (!f) return; try { await pick(f); draw(); rebuild(); } catch (e) { console.warn(e); say('파일을 열지 못했어요. 다른 파일로 해 보세요'); } }; }
  const color = (box, name, get, set) => { const l = el(box, 'label'); el(l, 'span', '', name); const i = el(l, 'input'); i.type = 'color'; i.value = get(); i.oninput = () => set(i.value); el(l, 'output'); };
  // 소재 칸 하나를 바꾸면 그 메시만 갈아 끼움
  function wear(group, k, v, inScene) { for (const m of group.children) if (m.userData.slot === k) { m.material._own?.forEach(t => t.dispose()); m.material.dispose(); m.material = makeMaterial(v, S, m.userData.asp, inScene); dressMesh(m); } dirty = true; }
  function materials(names, mats, group, inScene) {
    const keys = Object.keys(names).filter(k => mats[k]); if (!keys.length) return; if (!keys.includes(slot)) slot = keys[0];
    const row = el(pane, 'div', 'x3dSlots'); for (const k of keys) { const b = el(row, 'button', k === slot ? 'on' : ''); b.setAttribute('aria-pressed', k === slot); const i = el(b, 'i'); i.style.background = mats[k].k?.[0] === '@' ? `url("${LIB?.get(mats[k].k.slice(1))?.orb || ''}") center/170%` : mats[k].c; el(b, 'span', '', names[k][0]); b.onclick = () => { slot = k; draw(); }; }
    const v = mats[slot], put = async nv => { Object.assign(v, nv); if (S.custom) { v.on = true; rebuild(); } if (v.k?.[0] === '@') { const L = lib(v.k.slice(1)); if (!L.done) { say('소재를 불러오는 중이에요'); await L.wait; if (live !== dlg) return; } } if (!S.custom) wear(group, slot, v, inScene); draw(); };
    const box = ctl(); color(box, v.k?.[0] === '@' ? '색 입히기' : '색', () => v.c, c => { v.c = c; if (S.custom) { v.on = true; rebuild(); } else wear(group, slot, v, inScene); row.querySelector('.on i').style.backgroundColor = c; });
    if (v.k?.[0] === '@') chips(box, '색', [[0, '소재 색'], [1, '고른 색만']], () => v.n ? 1 : 0, n => put({ n }));
    if (v.k === 'print' || v.k === 'screen') return; if (v.k?.[0] === '@') slide(box, '무늬 크기', .1, 3, .05, () => 1 / (v.t ?? (inScene ? .32 : .8)) * .8, n => { v.t = .8 / n; if (S.custom) rebuild(); else wear(group, slot, v, inScene); }); else if (!['light', 'shell', 'glowpaper'].includes(v.k)) slide(box, '거칠기', 0, 1, .01, () => v.r ?? BASIC[v.k][1].roughness, n => { v.r = n; if (S.custom) { v.on = true; rebuild(); } else wear(group, slot, v, inScene); });
    const b = el(pane, 'div', 'xChips x3dBasic'); for (const k of place(S.obj) && !inScene ? PICK_PLACE : PICK) { const c = el(b, 'button', v.k === k ? 'on' : '', BASIC[k][0]); c.setAttribute('aria-pressed', v.k === k); c.onclick = () => put({ k, n: 0, r: undefined, c: v.k?.[0] === '@' && v.c === '#ffffff' ? '#d8cfbf' : v.c }); }
    if (!LIB) return; const f = el(pane, 'div', 'x3dFind'), q = el(f, 'input'), s = el(f, 'select'); q.type = 'search'; q.placeholder = `3D 소재 ${LIB.list.length}종에서 찾기`; q.value = find; q.setAttribute('aria-label', '소재 찾기'); s.setAttribute('aria-label', '소재 분류'); el(s, 'option', '', '전체 분류').value = ''; for (const n of new Set(LIB.list.map(x => x.group))) el(s, 'option', '', n).value = n; s.value = grp; const L = el(pane, 'div', 'x3dLib');
    const fillLib = () => { L.replaceChildren(); const hit = LIB.list.filter(x => (!grp || x.group === grp) && match(find, x.name + ' ' + x.group + ' ' + x.id)); let n = 0; const more = () => { L.querySelector('.more')?.remove(); for (const x of hit.slice(n, n += 40)) { const b = el(L, 'button', v.k === '@' + x.id ? 'on' : ''); b.title = x.name; const i = el(b, 'img'); i.loading = 'lazy'; i.alt = ''; i.src = x.orb; el(b, 'span', '', x.name); b.onclick = () => put({ k: '@' + x.id, c: '#ffffff', n: 0, t: undefined, r: undefined }); } if (n < hit.length) { const m = el(L, 'button', 'more', `더 보기 ${n} / ${hit.length}`); m.onclick = more; } }; if (hit.length) more(); else el(L, 'p', 'xHint', '맞는 소재가 없어요'); };
    q.oninput = () => { find = q.value; fillLib(); }; s.onchange = () => { grp = s.value; fillLib(); }; fillLib();
  }
  const thumbsRow = (list, on, pick, name) => { const r = el(pane, 'div', 'x3dPick'); for (const [v, t, c] of list) { const b = el(r, 'button', on === v ? 'on' : ''); b.setAttribute('aria-pressed', on === v); if (c) { const i = el(b, 'i'); i.style.background = c; } el(b, 'span', '', t); b.onclick = () => { pick(v); draw(); }; } };

  const PANES = {
    obj: () => {
      if (S.text) { const p = S.text, b = ctl(); text(b, '글자', 3, () => p.text, v => { p.text = v; }); select(b, '글꼴', TEXT_FONTS, () => p.font, async v => { p.font = v; await textLoad(p); rebuild(); }); chips(b, '모양', [['solid', '두께 있는'], ['puff', '부푼']], () => p.mode, v => { p.mode = v; rebuild(); });
        if (p.mode === 'puff') slide(b, '부푼 정도', .3, 1.8, .05, () => p.puff, v => { p.puff = v; rebuild(); }); else { slide(b, '두께', 4, 120, 1, () => p.depth, v => { p.depth = v; rebuild(); }, '%'); slide(b, '모서리', 0, 20, .5, () => p.bevel, v => { p.bevel = v; rebuild(); }); chips(b, '모서리 모양', [[1, '둥글게'], [0, '각지게']], () => p.round, v => { p.round = v; rebuild(); }); }
        slide(b, '글자 사이', -10, 40, 1, () => p.space, v => { p.space = v; rebuild(); }); slide(b, '줄 간격', 70, 160, 1, () => p.line, v => { p.line = v; rebuild(); }); slide(b, '흐트러짐', 0, 100, 1, () => p.wave, v => { p.wave = v; rebuild(); }); chips(b, '두 색 번갈아', [[1, '켜기'], [0, '끄기']], () => p.alt, v => { p.alt = v; rebuild(); }); }
      else { const b = ctl(); select(b, '사물', [...(S.obj === 'balls' ? [['balls', '반사 확인용 공']] : []), ...(S.custom ? [['', '내 3D 파일']] : []), ...(kind === 'place' ? [...PLACES, ...MODELS] : [...MODELS, ...PLACES]).map(m => [m.id, m.ko, m.group])], () => S.custom ? '' : S.obj, v => { if (!v || v === 'balls') return; setObject(S, v); slot = null; settle(); rebuild(); });
        const m = !S.custom && model(S.obj); if (m) for (const [k, [n, a, z, , step = .1]] of Object.entries(m.params)) slide(b, n, a, z, step, () => S.params[k], v => { S.params[k] = v; rebuild(); }); file(pane, '내 3D 파일 넣기 (GLB)', '.glb,.gltf', async f => { if (f.size > 8e7) throw new Error('큼'); const r = await new GLTFLoader().parseAsync(await f.arrayBuffer(), ''); S.custom = r.scene; S.text = null; S.obj = 'file'; S.mats = { a: { k: 'matte', c: '#d8cfbf', on: false } }; slot = null; say('파일을 무대에 올렸어요. 파일은 내 컴퓨터 안에서만 열려요'); }); }
      const c = ctl(); slide(c, '크기', 30, 200, 1, () => S.size, v => { S.size = v; rebuild(); }, '%'); slide(c, '방향', -180, 180, 1, () => S.spin, v => { S.spin = v; redraw(); }, '°');
      if (Object.values(S.mats).some(m => m.k === 'print' || m.k === 'screen')) { head('라벨과 화면'); const L = ctl(); text(L, '글자', 2, () => S.label.text, v => { S.label.text = v; }); file(pane, S.label.img ? '다른 이미지로 바꾸기' : '내 로고·이미지 넣기', 'image/*', async f => { S.label.img = await createImageBitmap(f); }); if (S.label.img) { const b = el(pane, 'button', 'xReset', '이미지 빼기'); b.onclick = () => { S.label.img = null; settle(); rebuild(); draw(); }; } }
    },
    mat: () => { const names = S.text ? TEXTS.find(t => t.id === items[idx].id)?.slots || { a: ['글자'], b: ['번갈아 쓰는 색'] } : S.custom ? { a: ['전체'] } : S.obj === 'balls' ? { chrome: ['거울 공'], clay: ['무광 공'] } : model(S.obj).slots; const show = S.text && !S.text.alt && !S.text.text.includes('\n') ? { a: names.a } : names; materials(show, S.mats, g.objG, false); },
    set: () => { const b = ctl(); select(b, '장면', [['', '배경만 (빈 무대)'], ...SCENES.map(s => [s.id, s.ko, s.group])], () => S.scene, v => { setScene(S, v); if (!v) S.cam = { az: -14, el: 9, z: 1, x: 0, y: 0, fov: 30 }; slot = null; settle(); rebuild(); }); if (S.scene) { head('무대 소재'); materials(scene3d(S.scene).slots, S.sceneMats, g.setG, true); } else if (!S.hdri || !S.sky) { const c = ctl(); color(c, '배경색', () => S.bg || '#' + g.bg.getHexString(), v => { S.bg = v; relight(); }); if (S.bg) { const r = el(pane, 'button', 'xReset', '조명에 맞춘 배경색으로'); r.onclick = () => { S.bg = null; relight(); draw(); }; } } },
    env: () => {
      const b = ctl(); chips(b, '빛', [['light', '조명 셋업'], ['hdri', 'HDRI 환경']], () => S.hdri ? 'hdri' : 'light', v => { if (v === 'hdri') { S.hdri ||= items[idx].glsl ? items[idx].id : 'softbox'; S.sky = S.scene ? 0 : 1; } else S.hdri = null; relight(); });
      if (S.hdri) { select(b, '환경', HDRIS.map(h => [h.id, h.ko, h.group]), () => S.hdri, v => { S.hdri = v; relight(); }); slide(b, '방향 돌리기', -180, 180, 1, () => S.turn, v => { S.turn = v; relight(); }, '°'); if (!S.scene) { chips(b, '배경에 보이기', [[1, '보이기'], [0, '숨기기']], () => S.sky, v => { S.sky = v; relight(); }); if (S.sky) slide(b, '배경 흐림', 0, 60, 1, () => S.blur, v => { S.blur = v; relight(); }); } el(pane, 'p', 'xNote', hdri(S.hdri).desc); }
      else { select(b, '조명', LIGHT_LIST.map(l => [l.id, lightLabel(l), l.tags[0]]), () => S.light, v => { S.light = v; relight(); }); el(pane, 'p', 'xNote', LIGHT_LIST.find(l => l.id === S.light)?.desc || ''); }
      const c = ctl(); slide(c, '반사 세기', 0, 3, .05, () => S.envI, v => { S.envI = v; relight(); }); slide(c, '밝기', 40, 200, 1, () => S.exp, v => { S.exp = v; relight(); }, '%');
    },
    cam: () => { const b = ctl(); select(b, '움직임', [['', '멈춤'], ...MOVES.map(m => [m.id, m.ko, m.group])], () => S.move, v => { S.move = v; if (v) S.sec = move(v).sec; t0 = performance.now(); u = 0; play = true; bars(); redraw(); }); if (S.move) { slide(b, '길이', 1, 20, .5, () => S.sec, v => { S.sec = v; t0 = performance.now(); redraw(); }, '초'); if (S.move !== 'orbit' && S.move !== 'turntable') slide(b, '세기', .2, 1.5, .05, () => S.k, v => { S.k = v; redraw(); }); el(pane, 'p', 'xNote', move(S.move).desc + ' 화면을 끌어서 돌리면 그 자리를 기준으로 움직여요.'); } const c = ctl(); slide(c, '화각', 12, 70, 1, () => S.cam.fov, v => { S.cam.fov = v; redraw(); }, '°'); },
    out: () => {
      const job = (name, main, fn) => { const b = el(pane, 'button', 'x3dOut' + (main ? ' main' : '')); el(b, 'strong', '', name[0]); el(b, 'span', '', name[1]); b.onclick = async () => { if (b.disabled) return; b.disabled = true; const old = b.firstChild.textContent; b.firstChild.textContent = '만드는 중…'; await new Promise(r => setTimeout(r, 40)); try { await fn(b); } catch (e) { console.warn(e); say('저장하지 못했어요. 다시 눌러 주세요'); } b.disabled = false; b.firstChild.textContent = old; }; };
      job(['이미지 저장', 'PNG, 긴 변 3840px'], true, () => still(false)); job(['배경 없는 이미지', '물체만 남긴 투명 PNG'], false, () => still(true)); if (S.move) job(['영상 저장', `${S.sec}초, 짧은 변 1080px. 한 장씩 그려서 조금 걸려요`], false, film);
      job(['3D 파일 저장 (GLB)', S.scene ? '물체만. 블렌더, 웹, 파워포인트에서 열려요' : place(S.obj) ? '실제 크기(m). 블렌더, 스케치업, 웹에서 열려요' : '블렌더, 웹, 파워포인트에서 열려요'], false, () => glb(false)); if (S.scene) job(['장면 통째로 저장 (GLB)', '무대와 소품까지'], false, () => glb(true)); job(['3D 프린트용 (STL)', place(S.obj) ? '긴 쪽 20cm 모형 크기, mm 단위' : '실제 크기 mm 단위'], false, stl);
      if (ctx.openModel && !S.custom) job(['3D 소재에서 열기', '벽돌 돌출 같은 세밀한 소재 편집'], false, async () => { const blob = await glbBlob(false); close(); ctx.openModel(new File([blob], name() + '.glb')); }); if (S.hdri) job(['HDRI 파일 저장 (.hdr)', '4096×2048. 블렌더, V-Ray, three.js용'], false, () => download(hdrFile(g.renderer, S.hdri), `form-atlas-${S.hdri}-4k.hdr`));
      const copy = async (t, m) => { try { await navigator.clipboard.writeText(t); say(m); } catch { download(new Blob([t], { type: 'text/plain' }), 'form-atlas-code.js'); say('복사가 막혀 파일로 저장했어요'); } }; if (S.move) job(['카메라 코드 복사', 'three.js'], false, () => copy(moveCode(move(S.move), { base: baseOf(S), sec: S.sec, k: S.k }), '카메라 코드를 복사했어요')); if (!S.hdri) job(['조명 코드 복사', 'three.js'], false, () => copy(threeCode(S.light), '조명 코드를 복사했어요'));
    },
  };
  const NAMES = { obj: '사물', mat: '소재', set: '장면', env: '빛', cam: '카메라', out: '저장' };
  function draw() { const at = pane.scrollTop, top = $('.xSide').scrollTop, nav = $('.x3dTabs'); nav.replaceChildren(); for (const [k, n] of Object.entries(NAMES)) { const b = el(nav, 'button', k === sec ? 'on' : '', k === 'obj' && S.text ? '글자' : n); b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', k === sec); b.onclick = () => { sec = k; slot = null; draw(); }; } pane.replaceChildren(); PANES[sec](); $('.xSide').scrollTop = top; pane.scrollTop = at; bars(); }
  function bars() { const m = !!S.move; for (const n of bar.querySelectorAll('.x3dPlay,input,output')) n.hidden = !m; $('.x3dPlay').textContent = play ? '멈춤' : '재생'; }
  // ── 저장 ──
  const name = () => 'form-atlas-' + (S.text ? 'text-' + items[idx].id : S.custom ? 'model' : S.obj) + (S.scene ? '-' + S.scene : '');
  const foot2 = () => { g.contact.visible = !S.scene; };
  async function still(cut) {
    const L = 3840, w = aspect >= 1 ? L : Math.round(L * aspect), h = aspect >= 1 ? Math.round(L / aspect) : L, v = g.setG.visible; shooting = true; try { if (cut) { S.clearBg = true; g.setG.visible = false; dress(S); g.floor.visible = false; g.contact.visible = false; } g.renderer.setPixelRatio(1); g.renderer.setSize(w, h, false); await fineSlow(S, u, w / h, performance.now() / 1000, 16); const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.filter = grade(S) || 'none'; x.drawImage(g.canvas, 0, 0); const b = await new Promise(r => c.toBlob(r, 'image/png')); download(b, name() + (cut ? '-cutout' : '') + '.png'); } finally { shooting = false; S.clearBg = false; g.setG.visible = v; g.floor.visible = true; foot2(); dress(S); size(); dirty = true; }
  }
  // 한 프레임씩 끝까지 그린 뒤 묶음: 컴퓨터가 느려도 길이와 움직임이 정확함
  async function film(b) {
    const a = ratio || aspect, w = 2 * Math.round((a >= 1 ? 1080 * a : 1080) / 2), h = 2 * Math.round((a >= 1 ? 1080 : 1080 / a) / 2), fps = 30, N = Math.round(S.sec * fps), conf = { codec: 'avc1.640033', width: w, height: h, bitrate: 18e6, framerate: fps, avc: { format: 'avc' } };
    let ok = false; try { ok = !!(await window.VideoEncoder?.isConfigSupported(conf))?.supported; } catch {} if (!ok) return record();
    const c = document.createElement('canvas'), frames = []; c.width = w; c.height = h; const x = c.getContext('2d'); let avcC = null, bad = null, keep = u; const E = new VideoEncoder({ output: (k, m) => { if (m?.decoderConfig?.description) { const d = m.decoderConfig.description; avcC = new Uint8Array(d.buffer ? d.buffer.slice(d.byteOffset, d.byteOffset + d.byteLength) : d.slice(0)); } const d = new Uint8Array(k.byteLength); k.copyTo(d); frames.push({ data: d, key: k.type === 'key' }); }, error: e => { bad = e; } });
    shooting = true; try { E.configure(conf); g.renderer.setPixelRatio(1); g.renderer.setSize(w, h, false); const f = grade(S) || 'none'; for (let i = 0; i < N; i++) { await fineSlow(S, i / N, w / h, i / fps, 4, 24); x.filter = f; x.drawImage(g.canvas, 0, 0); const v = new VideoFrame(c, { timestamp: Math.round(i * 1e6 / fps), duration: Math.round(1e6 / fps) }); E.encode(v, { keyFrame: i % 60 === 0 }); v.close(); if (bad) throw bad; b.firstChild.textContent = '만드는 중 ' + Math.round((i + 1) / N * 100) + '%'; } await E.flush(); if (bad || !avcC) throw bad || new Error('영상 정보 없음'); download(mp4({ w, h, fps, avcC, frames }), name() + '-' + S.move + '.mp4'); say('영상을 저장했어요'); }
    finally { if (E.state !== 'closed') E.close(); shooting = false; u = keep; t0 = performance.now(); size(); dirty = true; }
  }
  async function record() {
    const type = ['video/mp4;codecs=avc1.640028', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find(t => window.MediaRecorder?.isTypeSupported(t)); if (!type) { say('이 브라우저는 영상 저장을 지원하지 않아요. 크롬이나 엣지에서 열어 주세요'); return; }
    const a = ratio || aspect, w = 2 * Math.round((a >= 1 ? 1080 * a : 1080) / 2), h = 2 * Math.round((a >= 1 ? 1080 : 1080 / a) / 2), c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), keep = [aspect, play]; g.renderer.setPixelRatio(1); g.renderer.setSize(w, h, false); aspect = w / h; play = true; rec = true;
    try { const s = c.captureStream(30), r = new MediaRecorder(s, { mimeType: type, videoBitsPerSecond: 14e6 }), parts = []; r.ondataavailable = e => e.data.size && parts.push(e.data); const f = grade(S) || 'none', done = new Promise(y => { r.onstop = y; }); t0 = performance.now(); await new Promise(y => requestAnimationFrame(y)); t0 = performance.now(); x.filter = f; x.drawImage(g.canvas, 0, 0); r.start(200); await new Promise(y => { const tick = now => { x.drawImage(g.canvas, 0, 0); if (live !== dlg || now - t0 >= S.sec * 1000) y(); else requestAnimationFrame(tick); }; requestAnimationFrame(tick); }); r.stop(); await done; if (live === dlg) { download(new Blob(parts, { type }), `${name()}-${S.move}.${type.includes('mp4') ? 'mp4' : 'webm'}`); say('영상을 저장했어요'); } } finally { rec = null; play = keep[1]; t0 = performance.now(); size(); }
  }
  function solid(all) { const out = new THREE.Group(); const cp = (src, k) => { const G2 = new THREE.Group(); G2.name = k; src.updateMatrixWorld(true); const c = src.clone(true); c.traverse(o => { if (o.isMesh && o.material.userData?.liquid) o.material = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(0xffffff).lerp(o.material.color, .35), attenuationColor: o.material.color, attenuationDistance: 1.5, roughness: .03, transmission: 1, thickness: 2.2, ior: 1.36 }); }); G2.add(c); out.add(G2); return c; }; const o = cp(g.objG, 'object'); o.rotation.y = S.spin * rad; if (all) cp(g.setG, 'set'); else { o.position.set(0, 0, 0); o.scale.setScalar(1); } out.scale.setScalar(!all && !S.custom && place(S.obj)?.unit || .01); return out; }
  const glbBlob = async all => { const o = solid(all), b = await new GLTFExporter().parseAsync(o, { binary: true, maxTextureSize: 2048 }); return new Blob([b], { type: 'model/gltf-binary' }); };
  const glb = async all => { download(await glbBlob(all), name() + '.glb'); say('3D 파일을 저장했어요'); };
  function stl() { const o = solid(false); o.scale.setScalar(place(S.obj) ? 200 / max(S._real, S._wide || 1) : 10); o.rotation.x = PI / 2; const kill = []; o.traverse(m => { if (m.isMesh && ['label', 'ink', 'fire', 'drink', 'drop', 'foam', 'pool'].includes(m.name)) kill.push(m); }); kill.forEach(m => m.removeFromParent()); o.updateMatrixWorld(true); download(new Blob([new STLExporter().parse(o, { binary: true })], { type: 'model/stl' }), name() + '.stl'); }

  function show() { const it = items[idx]; S = START[kind](it); slot = null; u = 0; t0 = performance.now(); play = !matchMedia('(prefers-reduced-motion: reduce)').matches; $('h2').textContent = it.ko; $('.xEn').textContent = it.en; $('.xDesc').textContent = it.desc; $('.xPos').textContent = (idx + 1) + ' / ' + items.length; rebuild(); settle(); draw(); }
  const step = d => { if (rec || shooting) return; idx = (idx + d + items.length) % items.length; show(); };
  function close() { if (live !== dlg) return; if (shooting) { say('저장하는 중이에요. 끝나면 닫아 주세요'); return; } live = null; cancelAnimationFrame(raf); ro.disconnect(); g.canvas.removeEventListener('wheel', wheel); g.canvas.onpointerdown = g.canvas.onpointermove = g.canvas.onpointerup = null; g.canvas.remove(); g.canvas.style.filter = ''; dlg.remove(); document.documentElement.classList.remove('xOpen'); removeEventListener('keydown', key, true); last = null; refill(kind); }
  function key(e) { const typing = /INPUT|TEXTAREA|SELECT/.test(e.target.tagName); if (e.key === 'Escape') { e.stopPropagation(); close(); } else if (!typing) { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.stopPropagation(); e.preventDefault(); step(e.key === 'ArrowLeft' ? -1 : 1); } else e.stopPropagation(); } else e.stopPropagation(); }
  addEventListener('keydown', key, true); $('.xBack').onclick = close; $('.xPrev').onclick = () => step(-1); $('.xNext').onclick = () => step(1); $('.xHome').onclick = () => { const z = START[kind](items[idx]); S.cam = S.scene ? { az: scene3d(S.scene).cam.az, el: scene3d(S.scene).cam.el, z: 1, x: 0, y: 0, fov: 30 } : z.cam; redraw(); draw(); };
  $('.x3dPlay').onclick = () => { play = !play; if (play) t0 = performance.now() - (u % 1) * S.sec * 1000; bars(); }; bar.querySelector('input').oninput = e => { play = false; u = e.target.value / 1000; bar.querySelector('output').textContent = (u * S.sec).toFixed(1) + '초'; bars(); redraw(); }; $('.x3dRatio').onchange = e => { ratio = +e.target.value; size(); };
  show(); size(); raf = requestAnimationFrame(loop); $('.xBack').focus(); dlg._S = () => S; dlg._lost = () => { shooting = false; close(); say('그래픽 화면이 멈춰 닫았어요. 카드를 다시 열어 주세요'); }; return dlg;
}
