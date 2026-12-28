// 의류 목업에 나오는 옷과 칸. 모양은 garment3d.js가 천을 재단해 만듦
import { garment, baseOf, DEF } from './garment3d.js';
import { clothOf, hasCloth, loadCloth } from './blend3d.js';
const slots = (c, rib, o = {}) => ({ a: ['몸판', 'jersey', c], sleeve: ['소매', 'jersey', c], rib: ['시보리·목', 'ribknit', rib || c], yoke: ['어깨 배색', 'jersey', c], side: ['옆 배색', 'jersey', c], pocket: ['주머니', 'jersey', c], lining: ['안쪽', 'jersey', o.lin || c], thread: ['실', 'cotton', o.th || c], button: ['단추', 'gloss', o.bt || '#f1ece0'], hole: ['단추 구멍', 'matte', '#3a3733'], tape: ['지퍼 테이프', 'webbing', o.zt || '#2b2d30'], zip: ['지퍼', 'polished', '#c9c6bf'], tag: ['상표', 'fabric', o.tag || '#f4f1ea'] });
export const FITS = { tee: [['slim', '슬림'], ['reg', '레귤러'], ['over', '오버핏']], sweat: [['reg', '레귤러'], ['over', '오버핏']] };
const W = [], add = (id, ko, en, desc, fam, s, g) => W.push({ id: 'w_' + id, ko, en, desc, group: '상의', fam, slots: s, params: {}, g: { ...DEF, fam, neckW: 8.5, neckD: 9.6, ...g }, build: p => garment(p) });
add('tee', '티셔츠', 'T-shirt', '목 시보리와 두 줄 박음질이 있는 기본 티셔츠.', 'tee', slots('#f2efe8', null, { th: '#dcd7cb', tag: '#26282b' }), {});
add('over', '오버핏 티셔츠', 'Oversized T-shirt', '어깨가 떨어지고 품이 넉넉한 두툼한 티셔츠.', 'tee', slots('#2b2d31', null, { th: '#3b3e44' }), { fit: 'over', len: 74, sleeve: 23, rib: 2.6, neckD: 9.8 });
add('pocket', '포켓 티셔츠', 'Pocket T-shirt', '가슴에 덧댄 주머니가 있는 티셔츠.', 'tee', slots('#76836f', null, { th: '#66735f' }), { pocket: 'chest' });
add('henley', '헨리넥 티셔츠', 'Henley', '앞목에 단추를 단 긴소매 티셔츠.', 'tee', slots('#d9cfbd', null, { th: '#c5b9a4', bt: '#8a6a4a' }), { open: 'henley', sleeve: 61, neckD: 10 });
add('raglan', '래글런 티셔츠', 'Raglan', '목에서 겨드랑이로 소매 선이 이어지는 배색 티셔츠.', 'tee', { ...slots('#efece4', '#23324f', { th: '#d6d1c5' }), sleeve: ['소매', 'jersey', '#23324f'] }, { raglan: 1, sleeve: 60 });
add('sweat', '맨투맨', 'Sweatshirt', '목·소매·밑단을 시보리로 잡은 도톰한 맨투맨.', 'sweat', slots('#8f9aa0', '#87929a', { th: '#7c878d', lin: '#dcdad2' }), { len: 68, sleeve: 62, rib: 2.4, neckD: 10, hemStitch: 'single', cuffStitch: 'single', armStitch: 'double' });
add('zipup', '집업', 'Zip-up', '앞에 지퍼를 단 맨투맨.', 'sweat', slots('#3a4d43', '#34463d', { th: '#2f4037', lin: '#cfcdc3', zt: '#26332c' }), { fit: 'over', len: 70, sleeve: 59, rib: 3, open: 'zip', armStitch: 'double', hemStitch: 'single', cuffStitch: 'single', pocket: 'none' });
export const WEARS = W, WEAR_GROUPS = ['상의'], wear3d = id => W.find(w => w.id === id);
// g가 있는 모델은 옷감(baked/cloth)이 준비돼야 만들 수 있음
const need = (S, m) => m?.g ? baseOf({ ...m.g, ...S.params }) : null;
export const wearReady = (S, m) => { const b = need(S, m); return !b || !!clothOf(b); }, wearWait = (S, m) => { const b = need(S, m); return b && hasCloth(b) ? loadCloth(b) : null; };
