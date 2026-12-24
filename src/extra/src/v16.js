// v16: 이미지 프레임 탭 · 유리 질감 오버레이 · 픽셀 스프라이트
import { photo } from './photos.js';
import { FRAMES, FRAME_CONTROLS, renderFrame } from './frames.js';
import { GLASS, GLASS_CONTROLS, renderGlass, glassTexture } from './glass.js';
import { HEROES, ACTIONS, FPS, stage, sheet, frameCount } from './pixel-core.js';
import PIXEL_SRC from './pixel-core.js?raw';
import { openStudio, cardList, tallyOf, savePng, el } from './studio.js';
import { download } from './light.js';
import { TONES, toned, frameCombos, comboRow } from './combos.js';

const match = (q, text) => !q || q.trim().split(/\s+/).every(w => text.toLowerCase().includes(w.toLowerCase()));
const imgsFor = (st, kinds) => (st && st.custom ? kinds.map((_, i) => st.custom[i % st.custom.length]) : kinds.map((k, i) => photo(i === 0 && st?.imgs ? st.imgs[0] : k, 1200, 900))).map(im => toned(im, st?.tone));

// ───── 이미지 프레임 ─────
const frameState = { group: '' };
const FRAME_GROUPS = { stamp: '우표', duo: '우표', pair: '우표', cut: '우표', window: '콜라주', archive: '콜라주', polaroid: '인화·필름', film: '인화·필름', contact: '인화·필름', arch: '크롭', torn: '크롭', slices: '크롭', ring: '크롭', ...Object.fromEntries(FRAMES.filter(f => f.group).map(f => [f.id, f.group])) };
const frameSize = (f, big) => { const w = big ? 1440 : 480; return [w, Math.round(w * f.ratio[1] / f.ratio[0])]; };
const FRAME_MOD = {
  eyebrow: 'IMAGE FRAME', title: '이미지 프레임', photos: true,
  size: f => frameSize(f, true), slots: f => f.photos.length,
  init: f => ({ ...f.def, imgs: [...f.photos], custom: null, dark: f.colors?.dark, light: f.colors?.light }),
  picks: new Map(), source: (f, st) => imgsFor({ ...st, tone: 0 }, f.photos)[0], combos: frameCombos, pick(f, st, k) { st.combo = k; if (f.colors) [st.dark, st.light] = frameCombos(f)[k][1]; else st.tone = k; },
  controls: f => [{ key: 'combo', label: '색 조합', type: 'combos', options: frameCombos(f) }, ...Object.keys(f.def).map(k => ({ key: k, label: FRAME_CONTROLS[k][0], min: FRAME_CONTROLS[k][1], max: FRAME_CONTROLS[k][2], unit: FRAME_CONTROLS[k][3] })), ...(f.colors ? [{ key: 'dark', label: '어두운 색', type: 'color' }, { key: 'light', label: '밝은 색', type: 'color' }] : [])],
  draw(c, f, st) { const [w, h] = frameSize(f, true); const out = renderFrame(f, imgsFor(st, f.photos), st, w, h, { colors: f.colors ? { dark: st.dark, light: st.light } : undefined }); c.getContext('2d').drawImage(out, 0, 0); },
  exports: (f, st, ctx) => [['PNG 저장 · 1440px', s => { const [w, h] = frameSize(f, true); savePng(renderFrame(f, imgsFor(s, f.photos), s, w, h, { colors: f.colors ? { dark: s.dark, light: s.light } : undefined }), 'frame-' + f.id); ctx.say?.('PNG로 저장했어요'); }],
    ['2160px로 저장', s => { const w = 2160, h = Math.round(w * f.ratio[1] / f.ratio[0]); savePng(renderFrame(f, imgsFor(s, f.photos), s, w, h, { colors: f.colors ? { dark: s.dark, light: s.light } : undefined }), 'frame-' + f.id + '-2160'); }]],
  note: '사진을 바꾸면 같은 배치로 다시 그려요. 여러 장이 필요한 프레임은 사진을 여러 장 골라 넣으면 순서대로 채워집니다. 저장은 인스타그램 피드(4:5) 비율 기준이에요.',
};
export function listFrames(ctx) {
  const relist = () => listFrames(ctx); frameState.relist = relist;
  const pool = FRAMES.filter(f => match(ctx.query, [f.ko, f.en, f.desc, FRAME_GROUPS[f.id]].join(' '))); const items = pool.filter(f => !frameState.group || FRAME_GROUPS[f.id] === frameState.group);
  cardList(ctx, { heading: '이미지 프레임 · ' + FRAMES.length, desc: '사진을 감싸는 우표·콜라주·인화 레이아웃이에요. 열어서 내 사진을 넣고 크기와 모양을 바꾼 뒤 PNG로 저장하세요.', tally: tallyOf(pool, f => FRAME_GROUPS[f.id]), groups: [...new Set(Object.values(FRAME_GROUPS))], state: frameState, items,
    mod: FRAME_MOD, thumbSize: f => frameSize(f, false), paintThumb: (c, f, k) => { const [w, h] = frameSize(f, false), st = {}; if (k) FRAME_MOD.pick(f, st, k); c.getContext('2d').drawImage(renderFrame(f, imgsFor(st, f.photos), {}, w, h, { colors: st.dark ? { dark: st.dark, light: st.light } : undefined }), 0, 0); },
    badge: f => FRAME_GROUPS[f.id], open: i => openStudio(FRAME_MOD, i, items, ctx), cls: 'xStudioCard xFrameCard' });
}

// ───── 유리·호일 질감 (이미지 오버레이 탭 맨 앞에 추가) ─────
const GLASS_MOD = {
  eyebrow: 'GLASS & FOIL OVERLAY', title: '이미지 오버레이 · 유리 질감', photos: true,
  size: () => [900, 1125], slots: () => 1,
  init: gI => ({ ...gI.def, imgs: [gI.photo], custom: null }),
  picks: new Map(), source: (gI, st) => st.custom?.[0] || photo(st.imgs?.[0] || gI.photo, 1200, 900), combos: () => TONES, pick(gI, st, k) { st.combo = st.tone = k; },
  controls: gI => [{ key: 'combo', label: '색 조합', type: 'combos', options: TONES }, ...Object.keys(gI.def).map(k => ({ key: k, label: GLASS_CONTROLS[k][0], min: GLASS_CONTROLS[k][1], max: GLASS_CONTROLS[k][2], unit: GLASS_CONTROLS[k][3] }))],
  draw(c, gI, st) { const out = renderGlass(gI, imgsFor(st, [gI.photo])[0], st, 900, 1125); c.getContext('2d').drawImage(out, 0, 0); },
  exports: (gI, st, ctx) => [['적용 이미지 PNG', s => { savePng(renderGlass(gI, imgsFor(s, [gI.photo])[0], s, 2880, 3600), 'glass-' + gI.id); ctx.say?.('PNG로 저장했어요'); }],
    ['질감만 PNG', s => savePng(glassTexture(gI, s, 2880, 3600), 'glass-texture-' + gI.id)]],
  note: '질감만 저장하면 유리는 빛과 그늘만 남은 투명 PNG, 호일·크롬은 금속 면 그대로예요. 포토샵·피그마에서 사진 위에 겹쳐 쓰세요. 사진 비침은 호일·크롬에서만 쓰입니다.',
};
export function glassCards(ctx) {
  const g = ctx.grid, items = GLASS.filter(x => match(ctx.query, [x.ko, x.en, x.desc, '유리 호일 glass foil'].join(' ')));
  if (!items.length) return;
  ctx.heading.textContent = ctx.heading.textContent.replace(/(\d+)\s*$/, (m, n) => String(+n + items.length));
  const head = el(null, 'div', 'xSectionHead'); el(head, 'b', '', '유리 · 호일 질감 ' + items.length); el(head, 'span', '', '사진을 유리 너머로 굴절시키거나 금속 호일로 덮어요');
  const wrap = el(null, 'div', 'xGlassGrid'); g.prepend(head, wrap);
  for (const [i, it] of items.entries()) {
    const box = el(wrap, 'div', 'gCard xCard xStudioCard xGlassCard'), card = el(box, 'button', 'xOpenCard'); card.setAttribute('aria-label', it.ko + ' 열기');
    const tile = el(card, 'div', 'xThumb'); tile.style.aspectRatio = '4/5'; const c = el(tile, 'canvas'); c.width = 560; c.height = 700;
    el(card, 'strong', '', it.ko); el(card, 'small', '', it.en); card.onclick = () => openStudio(GLASS_MOD, i, items, ctx);
    const paint = () => { if (c.isConnected) { c.getContext('2d').drawImage(renderGlass(it, toned(photo(it.photo, 1200, 900), GLASS_MOD.picks.get(it.id)), {}, 1120, 1400), 0, 0, c.width, c.height); tile.classList.add('ready'); } };
    const row = comboRow(box, TONES, GLASS_MOD.picks.get(it.id), k => { GLASS_MOD.picks.set(it.id, k); paint(); }); row.original(photo(it.photo, 1200, 900)); setTimeout(paint, 40 + i * 30);
  }
}

// ───── 픽셀 스프라이트 (캐릭터 모션 탭) ─────
const PIX_ACTS = ['attack', 'charge', 'skill', 'hit', 'death'];
const PIX_ITEMS = Object.keys(HEROES).flatMap(h => PIX_ACTS.map(a => { const A = ACTIONS.find(x => x[0] === a); return { id: h + '-' + a, hero: h, act: a, ko: HEROES[h].ko + ' · ' + (a === 'skill' ? HEROES[h].skill : A[1]), en: HEROES[h].en + ' · ' + A[2], desc: '', label: a === 'skill' ? HEROES[h].skill : A[1] }; }));
const SKILL_EN = { mage: 'HEAL', knight: 'SLAM', rogue: 'THROW', ronin: 'IAI SLASH', saber: 'SPIN' }, lab = (h, a) => a === 'skill' ? SKILL_EN[h] : PIX_LABEL[a];
const PIX_LABEL = { attack: 'ATTACKS', charge: 'CHARGE', skill: 'SKILL', hit: 'HIT', death: '& DEATH', idle: 'IDLE', run: 'RUN' };
const pixDesc = it => `${HEROES[it.hero].ko}의 ${it.label} 동작. 64 × 64 픽셀 ${frameCount(it.act)}프레임, ${FPS}fps 기준이에요. 상세 화면에서 대기·달리기까지 모든 동작을 한 시트로 볼 수 있어요.`;
const PIXEL_MOD = {
  eyebrow: 'PIXEL SPRITE', title: '캐릭터 모션 · 픽셀 스프라이트', pixel: true, animate: true,
  size: (it, st) => st && st.view === 'sheet' ? [960, 720] : [640, 480], slots: () => 0,
  init: it => ({ act: it.act, view: 'one', fps: FPS, bg: 1, reflect: 1, fx: 1, line: 0, glow: HEROES[it.hero].glow, cloak: HEROES[it.hero].cloak, t0: performance.now(), hero: it.hero }),
  controls: it => [
    { key: 'view', label: '보기', type: 'chips', options: [['one', '동작 하나'], ['sheet', '전체 시트']] },
    { key: 'act', label: '동작', type: 'chips', options: ACTIONS.map(a => [a[0], a[0] === 'skill' ? HEROES[it.hero].skill : a[1]]) },
    { key: 'fps', label: '속도', min: 4, max: 20, unit: 'fps' }, { key: 'glow', label: '빛 색', type: 'color' }, { key: 'cloak', label: '옷 색', type: 'color' },
    { key: 'fx', label: '효과', min: 0, max: 1 }, { key: 'line', label: '외곽선', min: 0, max: 1 }, { key: 'reflect', label: '바닥 반사', min: 0, max: 1 }, { key: 'bg', label: '회색 배경', min: 0, max: 1 }],
  draw(c, it, st) {
    const g = c.getContext('2d'), f = Math.floor(((st.now || performance.now()) - st.t0) / (1000 / st.fps)), o = { colors: { glow: st.glow, cloak: st.cloak, line: st.line ? HEROES[it.hero].lineCol : '' }, fx: !!st.fx, reflect: !!st.reflect, bg: !!st.bg };
    g.clearRect(0, 0, c.width, c.height);
    if (st.view === 'sheet') {
      if (st.bg) { g.fillStyle = '#4a4a4c'; g.fillRect(0, 0, 960, 720); }
      const cells = [['idle', 160, 120], ['run', 480, 120], ['skill', 800, 120], ['attack', 320, 360], ['charge', 640, 360], ['hit', 320, 600], ['death', 640, 600]];
      for (const [a, x, y] of cells) { g.save(); g.translate(x - 160, y - 120); g.beginPath(); g.rect(0, 0, 320, 240); g.clip(); stage(g, 320, 240, it.hero, a, f % frameCount(a), { ...o, bg: false, scale: 3, label: lab(it.hero, a) }); g.restore(); }
    } else stage(g, 640, 480, it.hero, st.act, f % frameCount(st.act), { ...o, scale: 6, label: lab(it.hero, st.act) });
  },
  exports: (it, st, ctx) => [
    ['스프라이트 시트 PNG', async s => { const c = sheet(it.hero, s.act, 4, { colors: { glow: s.glow, cloak: s.cloak, line: s.line ? HEROES[it.hero].lineCol : '' }, fx: !!s.fx }); const b = await c.convertToBlob({ type: 'image/png' }); download(b, `${it.hero}-${s.act}-x4.png`); ctx.say?.(`${frameCount(s.act)}프레임 시트를 저장했어요`); }],
    ['원본 64px 시트', async s => { const c = sheet(it.hero, s.act, 1, { colors: { glow: s.glow, cloak: s.cloak, line: s.line ? HEROES[it.hero].lineCol : '' }, fx: !!s.fx }); download(await c.convertToBlob({ type: 'image/png' }), `${it.hero}-${s.act}-64.png`); }],
    ['전 동작 시트', async s => { const rows = ACTIONS.map(a => sheet(it.hero, a[0], 2, { colors: { glow: s.glow, cloak: s.cloak, line: s.line ? HEROES[it.hero].lineCol : '' }, fx: !!s.fx })), W = Math.max(...rows.map(r => r.width)), c = new OffscreenCanvas(W, rows.reduce((a, r) => a + r.height, 0)), g = c.getContext('2d'); let y = 0; for (const r of rows) { g.drawImage(r, 0, y); y += r.height; } download(await c.convertToBlob({ type: 'image/png' }), `${it.hero}-all-x2.png`); ctx.say?.('7개 동작을 한 장에 저장했어요'); }],
    ['게임 JS', s => download(new Blob([PIXEL_SRC + `\n// ───── 사용 예 ─────\n// const low = new OffscreenCanvas(SPR, SPR);  // 64×64\n// drawFrame(low.getContext('2d'), '${it.hero}', '${s.act}', frameIndex, { colors: { glow: '${s.glow}', cloak: '${s.cloak}' } });\n// ctx.imageSmoothingEnabled = false; ctx.drawImage(low, x, y, 64 * 4, 64 * 4);\n// 동작: ${ACTIONS.map(a => a[0] + '(' + a[3] + '프레임)').join(', ')} · ${FPS}fps 권장\n`], { type: 'text/javascript' }), 'pixel-sprite.js')],
  ],
  note: '시트는 배경이 투명한 가로 한 줄 PNG예요. 게임 엔진에서 64px(또는 배율) 단위로 잘라 쓰면 됩니다. 게임 JS는 외부 라이브러리 없이 캔버스만으로 같은 프레임을 그려요.',
};
let pixHover = 0;
function pixThumb(c, it, ms) { const g = c.getContext('2d'), n = frameCount(it.act), f = ms == null ? Math.floor(n * .45) : Math.floor(ms / (1000 / FPS)) % (n + 4); stage(g, c.width, c.height, it.hero, it.act, Math.min(f, n - 1), { scale: 6, label: lab(it.hero, it.act) }); }
export const pixelExt = ctx => ({
  group: '픽셀 스프라이트', count: PIX_ITEMS.length,
  render(g, q) {
    const items = PIX_ITEMS.filter(it => match(q, [it.ko, it.en, '픽셀 pixel sprite 스프라이트'].join(' '))).map(it => ({ ...it, desc: pixDesc(it) }));
    for (const [i, it] of items.entries()) {
      const card = el(g, 'button', 'gCard xCard xFight xPixelCard'); card.setAttribute('aria-label', it.ko + ' 열기');
      const tile = el(card, 'div', 'xThumb'), c = el(tile, 'canvas'); c.width = 640; c.height = 384; el(tile, 'em', 'xBadge', '픽셀');
      el(card, 'strong', '', it.ko); el(card, 'small', '', it.en + ' · ' + frameCount(it.act) + 'f');
      pixThumb(c, it); tile.classList.add('ready'); card.onclick = () => openStudio(PIXEL_MOD, i, items, ctx);
      card.onpointerenter = () => { const id = ++pixHover, t0 = performance.now(); const f = now => { if (id !== pixHover || !card.isConnected) return; pixThumb(c, it, now - t0); requestAnimationFrame(f); }; requestAnimationFrame(f); };
      card.onpointerleave = () => { pixHover++; pixThumb(c, it); };
    }
  },
});
export const v16Counts = { frame: FRAMES.length, glass: GLASS.length, pixel: PIX_ITEMS.length };
