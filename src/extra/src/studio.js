// 프레임·질감·픽셀 스프라이트 공용 상세 화면
import { photo, PHOTO_KINDS } from './photos.js';
import { download } from './light.js';

const PHOTO_KO = { sea: '윤슬 바다', coast: '해안 요트', crowd: '군중', leaves: '잎 그림자', blinds: '창 그림자', field: '산과 들판', night: '밤거리', wall: '거실 벽' };
export function el(p, tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; p && p.append(e); return e; }
export function savePng(c, name) { c.toBlob(b => download(b, name + '.png'), 'image/png'); }

// mod: { eyebrow, title, size(item)->[w,h], draw(canvas,item,st), controls(item)->[{key,label,min,max,unit}|{key,label,type:'color'}|{key,label,type:'chips',options:[[v,label]]}],
//        init(item)->st, photos:boolean, slots(item), animate:boolean, exports(item,st,ctx)->[[label,fn]], note }
export function openStudio(mod, start, items, ctx) {
  let idx = start, st = null, raf = 0, dirty = true;
  const dlg = el(document.body, 'div', 'xDlg xStudio'); dlg.setAttribute('role', 'dialog'); dlg.setAttribute('aria-modal', 'true');
  dlg.innerHTML = `<header><button class="xBack">← 목록</button><b></b><span class="xSp"></span><button class="xPrev" aria-label="이전">‹</button><span class="xPos"></span><button class="xNext" aria-label="다음">›</button></header>
  <div class="xBody"><div class="xStage xStageStudio"><canvas></canvas></div><aside class="xSide"><small class="xEyebrow"></small><h2></h2><p class="xEn"></p><p class="xDesc"></p>
  <div class="xPhotos" hidden><h3>사진</h3><div class="xPhotoRow"></div><label class="xUpload">내 사진 넣기<input type="file" accept="image/*" multiple hidden></label><p class="xHint"></p></div>
  <div class="xCtl"></div><button class="xReset">기본값으로</button><p class="xNote"></p><div class="xRow"></div></aside></div>`;
  document.documentElement.classList.add('xOpen');
  const $ = q => dlg.querySelector(q), cv = $('canvas'), stage = $('.xStageStudio');
  $('header b').textContent = mod.title;
  const fit = () => { const [w, h] = mod.size(items[idx], st), r = stage.getBoundingClientRect(), s = Math.min((r.width - 40) / w, (r.height - 40) / h); cv.style.cssText = `position:absolute;left:50%;top:50%;width:${w * s}px;height:${h * s}px;transform:translate(-50%,-50%);right:auto;bottom:auto;cursor:default;box-shadow:0 18px 50px rgba(0,0,0,.35);image-rendering:${mod.pixel ? 'pixelated' : 'auto'}`; };
  const ro = new ResizeObserver(fit); ro.observe(stage);
  function render() { if (!dirty && !mod.animate) return; dirty = false; const [w, h] = mod.size(items[idx], st); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; fit(); } mod.draw(cv, items[idx], st); }
  function loop(now) { if (!dlg.isConnected) return; st.now = now; render(); raf = requestAnimationFrame(loop); }
  function controls() {
    const box = $('.xCtl'); box.replaceChildren(); const item = items[idx];
    for (const c of mod.controls(item, st)) {
      if (c.type === 'chips') { const row = el(box, 'div', 'xChipRow'); el(row, 'span', '', c.label); const wrap = el(row, 'div', 'xChips'); for (const [v, t] of c.options) { const b = el(wrap, 'button', st[c.key] === v ? 'on' : '', t); b.onclick = () => { st[c.key] = v; dirty = true; controls(); c.change?.(st); }; } continue; }
      const lab = el(box, 'label'); el(lab, 'span', '', c.label);
      if (c.type === 'color') { const i = el(lab, 'input'); i.type = 'color'; i.value = st[c.key]; i.oninput = () => { st[c.key] = i.value; dirty = true; }; el(lab, 'output', '', ''); continue; }
      if (c.max === 1 && c.min === 0) { const i = el(lab, 'input'); i.type = 'checkbox'; i.checked = !!st[c.key]; i.style.justifySelf = 'start'; i.style.width = 'auto'; i.onchange = () => { st[c.key] = i.checked ? 1 : 0; dirty = true; }; el(lab, 'output', '', ''); continue; }
      const i = el(lab, 'input'), o = el(lab, 'output'); i.type = 'range'; i.min = c.min; i.max = c.max; i.step = c.step || 1; i.value = st[c.key]; o.textContent = st[c.key] + (c.unit || '');
      i.oninput = () => { st[c.key] = +i.value; o.textContent = i.value + (c.unit || ''); dirty = true; };
    }
  }
  function photos() {
    const box = $('.xPhotos'); box.hidden = !mod.photos; if (!mod.photos) return; const row = $('.xPhotoRow'); row.replaceChildren(); const n = mod.slots(items[idx]);
    $('.xHint').textContent = n > 1 ? `이 프레임은 사진 ${n}장을 써요. 여러 장을 고르면 순서대로 채워요.` : '';
    for (const k of PHOTO_KINDS) { const b = el(row, 'button', st.imgs[0] === k ? 'on' : ''); const t = photo(k, 160, 120); b.append(t); el(b, 'span', '', PHOTO_KO[k]); b.onclick = () => { st.imgs = [k, ...st.imgs.slice(1)].map((x, i) => i ? x : k); st.custom = null; dirty = true; photos(); }; }
    if (st.custom) { const b = el(row, 'button', 'on'); const im = st.custom[0]; const t = document.createElement('canvas'); t.width = 160; t.height = 120; const g = t.getContext('2d'), s = Math.max(160 / im.width, 120 / im.height); g.drawImage(im, (160 - im.width * s) / 2, (120 - im.height * s) / 2, im.width * s, im.height * s); b.append(t); el(b, 'span', '', '내 사진'); }
  }
  $('.xUpload input').onchange = async e => {
    const files = [...e.target.files].slice(0, 6); if (!files.length) return;
    const ims = await Promise.all(files.map(f => createImageBitmap(f).catch(() => null))); st.custom = ims.filter(Boolean); e.target.value = ''; dirty = true; photos(); ctx.say?.('사진을 넣었어요');
  };
  function show() {
    const item = items[idx]; st = mod.init(item); dirty = true;
    $('.xEyebrow').textContent = mod.eyebrow; $('h2').textContent = item.ko; $('.xEn').textContent = item.en; $('.xDesc').textContent = item.desc; $('.xPos').textContent = (idx + 1) + ' / ' + items.length;
    $('.xNote').textContent = mod.note || ''; controls(); photos();
    const row = $('.xRow'); row.replaceChildren(); mod.exports(item, st, ctx).forEach(([t, fn], i) => { const b = el(row, 'button', i ? '' : 'xPrimary', t); b.onclick = () => fn(st); });
    fit(); render();
  }
  function close() { cancelAnimationFrame(raf); ro.disconnect(); dlg.remove(); document.documentElement.classList.remove('xOpen'); removeEventListener('keydown', key, true); }
  function key(e) { if (e.key === 'Escape') { e.stopPropagation(); close(); } else if (!/INPUT|TEXTAREA/.test(e.target.tagName) && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.stopPropagation(); e.preventDefault(); step(e.key === 'ArrowLeft' ? -1 : 1); } }
  const step = d => { idx = (idx + d + items.length) % items.length; show(); };
  addEventListener('keydown', key, true);
  $('.xBack').onclick = close; $('.xPrev').onclick = () => step(-1); $('.xNext').onclick = () => step(1);
  $('.xReset').onclick = () => show();
  show(); if (mod.animate) raf = requestAnimationFrame(loop); else { const tick = () => { if (!dlg.isConnected) return; render(); raf = requestAnimationFrame(tick); }; raf = requestAnimationFrame(tick); }
  $('.xBack').focus();
}

// 카드 목록 공용 (썸네일은 보이는 순서대로 천천히 그림)
let io = null;
export function cardList(ctx, { heading, desc, groups, state, items, thumbSize, paintThumb, open, badge, sub, cls = 'xStudioCard', hover }) {
  io?.disconnect(); const g = ctx.grid; g.replaceChildren(); g.className = 'gList xList'; ctx.more.hidden = true; ctx.heading.textContent = heading; ctx.desc.textContent = desc;
  const p = ctx.filters; p.replaceChildren();
  if (groups) for (const t of ['', ...groups]) { const b = el(p, 'button', state.group === t ? 'on' : '', t || '전체'); b.onclick = () => { state.group = t; state.relist(); }; }
  const queue = []; let busy = false;
  const pump = () => { if (busy) return; busy = true; const step = () => { const j = queue.shift(); if (j && j.c.isConnected) { try { paintThumb(j.c, j.it); j.c.parentElement.classList.add('ready'); } catch (e) { console.warn(e); } } if (queue.length) setTimeout(step, 0); else busy = false; }; setTimeout(step, 16); };
  io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { io.unobserve(e.target); queue.push(e.target._job); pump(); } }, { rootMargin: '300px' });
  items.forEach((it, i) => {
    const card = el(g, 'button', 'gCard xCard ' + cls); card.setAttribute('aria-label', it.ko + ' 열기');
    const tile = el(card, 'div', 'xThumb'); const [w, h] = thumbSize(it); const c = el(tile, 'canvas'); c.width = w; c.height = h; tile.style.aspectRatio = w + '/' + h;
    if (badge) el(tile, 'em', 'xBadge', badge(it));
    el(card, 'strong', '', it.ko); el(card, 'small', '', sub ? sub(it) : it.en);
    card.onclick = () => open(i); tile._job = { c, it }; io.observe(tile);
    if (hover) { let id = 0; card.onpointerenter = () => { const my = ++id, t0 = performance.now(); const f = now => { if (my !== id || !card.isConnected) return; hover(c, it, now - t0); requestAnimationFrame(f); }; requestAnimationFrame(f); }; card.onpointerleave = () => { id++; paintThumb(c, it); }; }
  });
  if (!items.length) { const e = el(g, 'div', 'emptyState'); el(e, 'b', '', '조건에 맞는 항목이 없어요'); }
}
export const studioCleanup = () => { io?.disconnect(); io = null; };
