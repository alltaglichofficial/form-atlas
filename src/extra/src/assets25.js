// 글꼴·예시 사진 불러오기. 파일 안에 담긴 데이터(또는 웹 버전의 파일 주소)를 처음 쓸 때만 읽는다.
import { useShots } from './photos.js';
const J = id => { try { return JSON.parse(document.getElementById(id)?.textContent || '{}'); } catch { return {}; } };
let F = null, S = null; const loaded = new Map(), shots = new Map();
export const FONTS = [['BlackHanSans', '검은고딕 (한글)'], ['Jua', '주아 (한글)'], ['DoHyeon', '도현 (한글)'], ['SongMyung', '송명 (한글)'], ['Anton', 'Anton'], ['BowlbyOne', 'Bowlby One'], ['TitanOne', 'Titan One'], ['Rubik', 'Rubik Black'], ['Syne', 'Syne'], ['Playfair', 'Playfair Black'], ['Pacifico', 'Pacifico'], ['Monoton', 'Monoton'], ['Unifraktur', 'Unifraktur']];
const KR = 'U+1100-11FF,U+3130-318F,U+AC00-D7A3';
export const fontData = () => F ??= J('fontData');
export function loadFont(name) {
  if (!loaded.has(name)) { const d = fontData(), jobs = []; for (const [k, range] of [[name, null], [name + '-kr', KR]]) if (d[k]) { const get = (left = 2) => new FontFace(name, `url(${d[k]})`, range ? { unicodeRange: range } : {}).load().then(x => document.fonts.add(x), e => left ? new Promise(r => setTimeout(r, 500)).then(() => get(left - 1)) : Promise.reject(e)); jobs.push(get()); } const p = Promise.all(jobs).then(() => { p.done = true; }).catch(() => { p.done = true; }); loaded.set(name, p); }
  return loaded.get(name);
}
export const fontReady = name => !!loaded.get(name)?.done;
export const loadFonts = names => Promise.all(names.map(loadFont));
// 한글은 고른 글꼴에 없으면 검은고딕으로
export const family = name => `"${name}","BlackHanSans","Jua",system-ui,sans-serif`;
export async function fontCss(names, text) { // SVG에 담을 @font-face
  const d = fontData(), out = []; const kr = /[ᄀ-ᇿ㄰-㆏가-힣]/.test(text); for (const n of names) for (const [k, r] of [[n, ''], [n + '-kr', `unicode-range:${KR};`]]) { if (!d[k] || r && !kr) continue; let u = d[k]; if (!u.startsWith('data:')) { const b = new Uint8Array(await (await fetch(u)).arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode.apply(null, b.subarray(i, i + 32768)); u = 'data:font/woff2;base64,' + btoa(s); } out.push(`@font-face{font-family:"${n}";src:url(${u}) format("woff2");${r}}`); } return out.join('');
}
export const SHOTS = [['citrus', '감귤'], ['perfume', '향수'], ['tulip', '튤립'], ['wall', '거실 벽'], ['coffee', '커피'], ['pool', '수영장'], ['dune', '모래 언덕'], ['coast', '노을 바다'], ['night', '비 오는 밤'], ['shapes', '아치 조형'], ['dusk', '산 능선'], ['cat', '고양이'], ['shelf', '어항 선반'], ['plants', '창가 화분'], ['shop', '옷가게 선반'], ['magpie', '까치'], ['fox', '눈밭 여우'], ['farm', '닭장 앞마당']];
const src = () => S ??= J('shotData');
export function loadShot(name) { let s = shots.get(name); if (!s) { s = { img: null }; s.wait = new Promise((y, n) => { const u = src()[name]; if (!u) return n(new Error('사진 없음 ' + name)); const i = new Image(); i.onload = () => { s.img = i; y(i); }; i.onerror = () => { shots.delete(name); n(new Error('사진을 불러오지 못했어요')); }; i.src = u; }); s.wait.catch(() => {}); shots.set(name, s); } return s.wait; }
export const shot = name => shots.get(name)?.img || null;
export const hasShot = name => name in src();
useShots(n => shots.get(n)?.img || null);
let all = null; export const shotsReady = () => all?.done; export const loadShots = () => all ??= Object.assign(Promise.all(SHOTS.filter(([k]) => hasShot(k)).map(([k]) => loadShot(k).catch(() => {}))).then(() => { all.done = true; }), { done: false });
