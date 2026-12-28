// Form Atlas 확장: 조명 셋업 34 + 리액트 컴포넌트
import { createRoot } from 'react-dom/client';
import { Component as ReactComponent } from 'react';
import { LIGHT_LIST, label, thumb, openLight, download } from './light.js';
import REACT_ITEMS from './react-index.js';
import { listFight, fightCount, FIGHT_GROUPS } from './fight.js';
import { listFrames, glassCards, pixelExt, v16Counts } from './v16.js';
import { studioCleanup, stillOf, stillImg } from './studio.js';
import { listFabric, fabricCount, resetFabric, PATTERNS } from './fabric.js';
import { listMockup, mockCount, resetMockup, samplePrint, sampleReady, loadSampleFonts, MOCKS } from './mockup.js';
import { listText, textCount, resetText, TEXTFX } from './textfx.js';
import { listGrad, gradCount, resetGrad, GRADS } from './grads.js';
import { listSticker, stickerCount, resetSticker, STICKERS } from './stickers.js';
import { loadShots, shotsReady, shot, hasShot } from './assets25.js';
const LIST25 = { fabric: listFabric, mockup: listMockup, textfx: listText, gradient: listGrad, sticker: listSticker };
import { list3d, counts3d, reset3d, useMaterials, openStage } from './stage3d.js';
import { listMini, openMini, miniCount, resetMini, bakeMini, MINIS } from './mapmini.js';
export { list3d, counts3d, reset3d, useMaterials, openStage, listMini, openMini, miniCount, resetMini, bakeMini, MINIS };
export { bakeCard, bakeList, bakeCut, bakeParts, bakeGlb, bakeWear } from './stage3d.js';
export { toSTL, to3MF } from './print3d.js';
const fightState = { group: '' };

const el = (p, tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; p && p.append(e); return e; };
let roots = [], cardIO = null, thumbQueue = [], thumbBusy = false;
const filterState = { light: '', react: '' };

class Guard extends ReactComponent {
  constructor(p) { super(p); this.state = { err: null }; }
  static getDerivedStateFromError(err) { return { err }; }
  render() { return this.state.err ? <p style={{ font: '13px system-ui', color: '#b42318' }}>미리보기를 그리지 못했어요</p> : this.props.children; }
}
// 미리보기는 섀도 DOM 안에 그린다: 사이트 CSS와 컴포넌트 CSS가 서로 섞이지 않아 복사한 코드와 같은 모습이 된다
function sealed(host) {
  const box = el(host.attachShadow({ mode: 'open' }), 'div'); box.style.colorScheme = 'light';
  host.addEventListener('keydown', e => { if (e.key !== 'Escape') e.stopPropagation(); }); // 글자 입력이 사이트 단축키를 누르지 않게
  return createRoot(box);
}
function mount(node, Comp) {
  const fit = el(node, 'div', 'xFit'), r = sealed(fit); r.render(<Guard><Comp /></Guard>); roots.push(r);
  // 카드보다 큰 컴포넌트는 비율을 유지한 채 축소
  const ro = new ResizeObserver(() => { const W = node.clientWidth - 36, H = node.clientHeight - 28, w = fit.scrollWidth, h = fit.scrollHeight; fit.style.transform = w && h ? 'translate(-50%,-50%) scale(' + Math.min(1, W / w, H / h) + ')' : ''; });
  ro.observe(node); ro.observe(fit); r._ro = ro; return r;
}
export function cleanup() { studioCleanup(); roots.forEach(r => { try { r._ro?.disconnect(); r.unmount(); } catch {} }); roots = []; cardIO?.disconnect(); cardIO = null; thumbQueue = []; }

function pumpThumbs() {
  if (thumbBusy || !thumbQueue.length) return; thumbBusy = true;
  const step = () => {
    // 화면에 보이는 카드부터
    const near = thumbQueue.findIndex(j => { const r = j.canvas.getBoundingClientRect(); return r.bottom > -80 && r.top < innerHeight + 80; }), job = thumbQueue.splice(Math.max(0, near), 1)[0];
    if (job && job.canvas.isConnected) { try { thumb(job.id, job.canvas, job.fresh); job.canvas.parentElement?.classList.add('ready'); } catch (e) { console.warn(e); } }
    if (thumbQueue.length) setTimeout(step, 0); else thumbBusy = false;
  };
  setTimeout(step, 30);
}

function chips(ctx, tabKey, tags) {
  const count = t => (tabKey === 'light' ? lightItems : reactItems)(ctx, t).length;
  const p = ctx.filters; p.replaceChildren();
  for (const t of ['', ...tags]) { const b = el(p, 'button', filterState[tabKey] === t ? 'on' : '', t || '전체'); el(b, 'small', 'fCount', String(count(t))); b.onclick = () => { filterState[tabKey] = t; list(tabKey, ctx); }; }
}
const match = (q, text) => !q || q.trim().split(/\s+/).every(w => text.toLowerCase().includes(w.toLowerCase()));

export function list(tabKey, ctx) {
  cleanup();
  if (tabKey === 'actor') return listFight(ctx, fightState, pixelExt(ctx));
  if (tabKey === 'frame') return listFrames(ctx);
  if (LIST25[tabKey]) return LIST25[tabKey](ctx);
  const g = ctx.grid; g.replaceChildren(); g.className = 'gList xList'; ctx.more.hidden = true;
  ctx.heading.textContent = ctx.types[tabKey][2]; ctx.desc.textContent = ctx.types[tabKey][3];
  if (tabKey === 'light') {
    chips(ctx, 'light', ['밝은 톤', '어두운 톤', '제품 촬영', '컬러', '패턴·효과', '3D 웹 기본']);
    const items = lightItems(ctx);
    for (const l of items) {
      const card = el(g, 'button', 'gCard xCard xLight'); card.setAttribute('aria-label', label(l) + ' 조명 열기');
      const tile = el(card, 'div', 'xThumb'); const pic = stillOf('light', l.id); let c = null; if (pic) stillImg(tile, pic); else { c = el(tile, 'canvas'); c.width = 640; c.height = 400; }
      if (l.fx) el(tile, 'em', 'xBadge', { fire: '깜빡임', pass: '움직임', haze: '빛줄기', water: '움직임', sweep: '움직임', cone: '빛기둥' }[l.fx]);
      el(card, 'strong', '', label(l)); el(card, 'small', '', l.en + ' · ' + l.tags[0]);
      card.onclick = () => openLight(l.id, { list: () => items, say: ctx.say, dirty: id => refresh(id), closed: () => {} });
      card.dataset.id = l.id; if (c) thumbQueue.push({ id: l.id, canvas: c });
    }
    pumpThumbs();
  } else {
    const groups = [...new Set(REACT_ITEMS.map(x => x.group))];
    chips(ctx, 'react', groups);
    const items = reactItems(ctx);
        for (const it of items) {
      const card = el(g, 'div', 'gCard xCard xReact');
      const stage = el(card, 'div', 'xStageMini'); mount(stage, it.Comp);
      const b = el(card, 'button', 'xMeta'); el(b, 'strong', '', it.ko); el(b, 'small', '', it.en + ' · ' + it.group);
      b.onclick = () => openReact(it, items, ctx);
    }
  }
  if (!g.children.length) { const p = el(g, 'div', 'emptyState'); el(p, 'b', '', '조건에 맞는 항목이 없어요'); const b = el(p, 'button', '', '필터 해제'); b.onclick = () => { filterState[tabKey] = ''; ctx.clearQuery?.(); list(tabKey, ctx); }; }
}
function lightItems(ctx, f = filterState.light) { return LIGHT_LIST.filter(l => (!f || l.tags.includes(f)) && match(ctx.query, [l.ko, l.en, l.desc, l.id, ...l.tags].join(' '))); }
function reactItems(ctx, f = filterState.react) { return REACT_ITEMS.filter(it => (!f || it.group === f) && match(ctx.query, [it.ko, it.en, it.desc, it.group, it.id, 'react'].join(' '))); }
function refresh(id) { const tile = document.querySelector(`.xLight[data-id="${id}"] .xThumb`); if (!tile) return; let c = tile.querySelector('canvas'); if (!c) { tile.querySelector('.xStill')?.remove(); c = document.createElement('canvas'); c.width = 640; c.height = 400; tile.prepend(c); } thumbQueue.push({ id, canvas: c, fresh: true }); pumpThumbs(); }

// ───── 리액트 상세 ─────
function openReact(item, items, ctx) {
  let idx = items.indexOf(item), root = null, bg = 'light';
  const dlg = el(document.body, 'div', 'xDlg xDlgReact'); dlg.setAttribute('role', 'dialog'); dlg.setAttribute('aria-modal', 'true');
  dlg.innerHTML = `<header><button class="xBack">← 목록</button><b>리액트 컴포넌트</b><span class="xSp"></span><button class="xPrev" aria-label="이전">‹</button><span class="xPos"></span><button class="xNext" aria-label="다음">›</button><button class="xBg">배경: 밝게</button></header>
  <div class="xBody"><div class="xStage xStageReact"></div><aside class="xSide"><small class="xEyebrow">REACT COMPONENT</small><h2></h2><p class="xEn"></p><p class="xDesc"></p><div class="xTags"></div>
  <p class="xNote">React 18 이상에서 그대로 동작해요. CSS가 컴포넌트 안에 들어 있어 파일 하나만 복사하면 됩니다. 외부 라이브러리는 쓰지 않아요.</p>
  <div class="xCodeTabs"><button class="on">JSX</button></div><pre class="xCode"></pre><div class="xRow"><button class="xCopy xPrimary">코드 복사</button><button class="xSave">.jsx 저장</button></div></aside></div>`;
  document.documentElement.classList.add('xOpen');
  const $ = q => dlg.querySelector(q), stage = $('.xStageReact');
  function show() {
    const it = items[idx]; root?.unmount(); stage.replaceChildren(); const host = el(stage, 'div', 'xMountBig'); root = sealed(host); root.render(<Guard><it.Comp /></Guard>); fit();
    $('h2').textContent = it.ko; $('.xEn').textContent = it.en; $('.xDesc').textContent = it.desc; $('.xPos').textContent = (idx + 1) + ' / ' + items.length;
    $('.xTags').replaceChildren(el(null, 'span', '', it.group), el(null, 'span', '', it.src.split('\n').length + '줄'));
    $('.xCode').textContent = it.src;
  }
  // 화면보다 넓은 컴포넌트는 잘리지 않게 줄여서 보여 준다
  function fit() { const h = stage.firstChild; if (h?.offsetWidth) h.style.transform = `translate(-50%,-50%) scale(${Math.min(1.15, (stage.clientWidth - 24) / h.offsetWidth, (stage.clientHeight - 24) / h.offsetHeight)})`; }
  const ro = new ResizeObserver(() => { fit(); for (const n of stage.children) ro.observe(n); }); ro.observe(stage);
  function close() { ro.disconnect(); root?.unmount(); dlg.remove(); document.documentElement.classList.remove('xOpen'); removeEventListener('keydown', key, true); }
  function key(e) { if (e.key === 'Escape' && e.composedPath().some(n => n.getRootNode && n.getRootNode() !== document && n.getAttribute?.('role') === 'dialog')) return; // 미리보기 안에서 열린 창이 먼저 닫히게
    if (e.key === 'Escape') { e.stopPropagation(); close(); } else if (!/INPUT|TEXTAREA/.test(e.target.tagName) && !e.target.closest('.xStageReact') && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.stopPropagation(); e.preventDefault(); idx = (idx + (e.key === 'ArrowLeft' ? -1 : 1) + items.length) % items.length; show(); } }
  addEventListener('keydown', key, true);
  $('.xBack').onclick = close; $('.xPrev').onclick = () => { idx = (idx - 1 + items.length) % items.length; show(); }; $('.xNext').onclick = () => { idx = (idx + 1) % items.length; show(); };
  $('.xBg').onclick = () => { bg = bg === 'light' ? 'dark' : 'light'; stage.dataset.bg = bg; $('.xBg').textContent = '배경: ' + (bg === 'light' ? '밝게' : '어둡게'); };
  $('.xCopy').onclick = async () => { try { await navigator.clipboard.writeText(items[idx].src); ctx.say('코드를 복사했어요'); } catch { ctx.say('복사하지 못했어요. 코드를 직접 선택해 주세요'); } };
  $('.xSave').onclick = () => download(new Blob([items[idx].src], { type: 'text/plain' }), items[idx].id + '.jsx');
  show(); $('.xBack').focus();
}

export function reset() { filterState.light = ''; filterState.react = ''; fightState.group = ''; resetFabric(); resetMockup(); resetText(); resetGrad(); resetSticker(); }
export const counts = { fabric: fabricCount, get mockup() { return mockCount(); }, textfx: textCount, gradient: gradCount, sticker: stickerCount, light: LIGHT_LIST.length, react: REACT_ITEMS.length, actor: fightCount + v16Counts.pixel, frame: v16Counts.frame, glass: v16Counts.glass };
export { glassCards };
export { TONES, toned, comboRow } from './combos.js';
export { photo, mono, grain } from './photos.js';
export { loadFonts } from './assets25.js';
export { FIGHT_GROUPS };
// v25: 렌더한 예시 사진과 인쇄물 (이미지 오버레이에서 사용)
const PRINTS = ['sleeve', 'cover', 'summer', 'exhibit', 'blue', 'sunday', 'type', 'dark', 'pop', 'raw', 'gold', 'invite'];
export const samples25 = { ready: () => shotsReady() && sampleReady(), load: () => Promise.all([loadShots(), loadSampleFonts()]), has: k => hasShot(k) || PRINTS.includes(k), get: k => hasShot(k) ? shot(k) : samplePrint(k) };
export { loadShots, shotsReady };
export const names25 = { fabric: PATTERNS, mockup: MOCKS, textfx: TEXTFX, gradient: GRADS, sticker: STICKERS };
export { LIGHT_LIST, thumb as lightThumb } from './light.js';
export { drawGobo30 } from './gobos30.js';
export { PRESETS, drawWater, drawLattice, sweepAt } from './lighting34.js';
