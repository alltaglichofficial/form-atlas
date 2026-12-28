// 프레임·질감·픽셀 스프라이트 공용 상세 화면
import { photo, PHOTO_KINDS, kindOf } from './photos.js';
import { SHOTS, shot } from './assets25.js';
import { download } from './light.js';
import { comboRow } from './combos.js';

const PHOTO_KO = { sea: '윤슬 바다', coast: '해안 요트', crowd: '군중', leaves: '잎 그림자', blinds: '창 그림자', field: '산과 들판', night: '밤거리', wall: '거실 벽' };
export function el(p, tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; p && p.append(e); return e; }
export function savePng(c, name) { return new Promise((yes, no) => c.toBlob(b => { if (!b) return no(new Error('PNG')); download(b, name + '.png'); yes(); }, 'image/png')); }
// 압축 없는 ZIP
const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ n >>> 1 : n >>> 1; return n >>> 0; });
export function zip(files) {
  const enc = new TextEncoder(), out = [], dir = []; let at = 0;
  for (const [name, data] of files) { const n = enc.encode(name), d = typeof data === 'string' ? enc.encode(data) : data; let c = ~0; for (const b of d) c = CRC[(c ^ b) & 255] ^ c >>> 8; c = ~c >>> 0; const h = new DataView(new ArrayBuffer(30)); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x800, true); h.setUint16(12, 0x21, true); h.setUint32(14, c, true); h.setUint32(18, d.length, true); h.setUint32(22, d.length, true); h.setUint16(26, n.length, true); out.push(h.buffer, n, d); const e = new DataView(new ArrayBuffer(46)); e.setUint32(0, 0x02014b50, true); e.setUint16(4, 20, true); e.setUint16(6, 20, true); e.setUint16(8, 0x800, true); e.setUint16(14, 0x21, true); e.setUint32(16, c, true); e.setUint32(20, d.length, true); e.setUint32(24, d.length, true); e.setUint16(28, n.length, true); e.setUint32(42, at, true); dir.push(e.buffer, n); at += 30 + n.length + d.length; }
  const sz = dir.reduce((a, b) => a + b.byteLength, 0), z = new DataView(new ArrayBuffer(22)); z.setUint32(0, 0x06054b50, true); z.setUint16(8, files.length, true); z.setUint16(10, files.length, true); z.setUint32(12, sz, true); z.setUint32(16, at, true); return new Blob([...out, ...dir, z.buffer], { type: 'application/zip' });
}
export const pngBytes = c => new Promise((yes, no) => c.toBlob(async b => b ? yes(new Uint8Array(await b.arrayBuffer())) : no(new Error('PNG')), 'image/png'));

// mod: { eyebrow, title, size(item)->[w,h], draw(canvas,item,st), controls(item)->[{key,label,min,max,unit}|{key,label,type:'color'}|{key,label,type:'chips',options:[[v,label]]}],
//        init(item)->st, photos:boolean, slots(item), animate:boolean, exports(item,st,ctx)->[[label,fn]], note }
export function openStudio(mod, start, items, ctx) {
  let idx = start, st = null, raf = 0, dirty = true;
  const dlg = el(document.body, 'div', 'xDlg xStudio'); dlg.setAttribute('role', 'dialog'); dlg.setAttribute('aria-modal', 'true');
  dlg.innerHTML = `<header><button class="xBack">← 목록</button><b></b><span class="xSp"></span><button class="xPrev" aria-label="이전">‹</button><span class="xPos"></span><button class="xNext" aria-label="다음">›</button><button class="xBig" aria-pressed="false" title="크게 보기 (F)">크게 보기</button></header>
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
  const redraw = () => { dirty = true; };
  function controls() {
    const box = $('.xCtl'); box.replaceChildren(); const item = items[idx];
    for (const c of mod.controls(item, st)) {
      if (c.type === 'chips') { const row = el(box, 'div', 'xChipRow'); el(row, 'span', '', c.label); const wrap = el(row, 'div', 'xChips'); for (const [v, t] of c.options) { const b = el(wrap, 'button', st[c.key] === v ? 'on' : '', t); b.onclick = () => { st[c.key] = v; dirty = true; controls(); c.change?.(st); }; } continue; }
      if (c.type === 'combos') { el(box, 'h3', 'xHead', c.label); comboRow(box, c.options, st.combo, k => { mod.pick(item, st, k); dirty = true; controls(); }, { names: true, max: 20 }).original(mod.source?.(item, st) || cv); continue; }
      if (c.type === 'head') { el(box, 'h3', 'xHead', c.label); continue; }
      if (c.type === 'colors') { // 색 여러 개 + 추천 배색
        const row = el(box, 'div', 'xColors'); el(row, 'span', '', c.label || '색'); const wrap = el(row, 'div', 'xSwatches');
        st[c.key].forEach((v, i) => { const l = el(wrap, 'label', 'xSwatch'), n = el(l, 'input'); n.type = 'color'; n.value = v; l.style.background = v; n.setAttribute('aria-label', `색 ${i + 1}`); n.oninput = () => { st[c.key] = st[c.key].map((x, j) => j === i ? n.value : x); l.style.background = n.value; dirty = true; }; });
        const mixB = el(wrap, 'button', 'xMix', '자리 바꾸기'); mixB.hidden = st[c.key].length < 2; mixB.onclick = () => { const a = st[c.key]; st[c.key] = [...a.slice(1), a[0]]; dirty = true; controls(); };
        if (c.presets?.length > 1) { const pr = el(box, 'div', 'xPals'); for (const [name, cols] of c.presets) { const b = el(pr, 'button', st[c.key].every((v, i) => v === cols[i % cols.length]) ? 'on' : ''); b.title = name; b.setAttribute('aria-label', name + ' 배색'); const d = el(b, 'i'); cols.slice(0, Math.max(2, st[c.key].length)).forEach(k => { const q = el(d, 'u'); q.style.background = k; }); el(b, 'span', '', name); b.onclick = () => { st[c.key] = st[c.key].map((_, i) => cols[i % cols.length]); dirty = true; controls(); }; } }
        continue; }
      if (c.type === 'text') { const l = el(box, 'label', 'xText'); el(l, 'span', '', c.label); const i = el(l, c.lines ? 'textarea' : 'input'); if (c.lines) i.rows = c.lines; i.maxLength = c.max || 60; if (c.hint) i.placeholder = c.hint; i.value = st[c.key]; i.oninput = () => { st[c.key] = i.value; dirty = true; }; continue; }
      if (c.type === 'file') { const l = el(box, 'label', 'xUpload'); l.append(c.label); const i = el(l, 'input'); i.type = 'file'; i.accept = c.accept || 'image/*'; i.hidden = true; i.onchange = async () => { const f = i.files[0]; if (!f) return; try { await c.pick(f, st); dirty = true; controls(); } catch (e) { ctx.say?.(c.fail || '열 수 없는 파일이에요. 다른 파일로 다시 시도해 주세요.'); } }; continue; }
      const lab = el(box, 'label'); el(lab, 'span', '', c.label);
      if (c.type === 'select') { lab.className = 'xSelect'; const s = el(lab, 'select'); for (const o of c.options) { const [v, t, g] = o; let host = s; if (g) { host = [...s.children].find(x => x.label === g); if (!host) { host = el(s, 'optgroup'); host.label = g; } } const q = el(host, 'option', '', t); q.value = v; } s.value = st[c.key]; s.onchange = () => { st[c.key] = s.value; dirty = true; c.change?.(st); if (c.refresh) controls(); }; continue; }
      if (c.type === 'color') { const i = el(lab, 'input'); i.type = 'color'; i.value = st[c.key]; i.oninput = () => { st[c.key] = i.value; dirty = true; }; el(lab, 'output', '', ''); continue; }
      if (c.max === 1 && c.min === 0) { const i = el(lab, 'input'); i.type = 'checkbox'; i.checked = !!st[c.key]; i.style.justifySelf = 'start'; i.style.width = 'auto'; i.onchange = () => { st[c.key] = i.checked ? 1 : 0; dirty = true; }; el(lab, 'output', '', ''); continue; }
      const i = el(lab, 'input'), o = el(lab, 'output'); i.type = 'range'; i.min = c.min; i.max = c.max; i.step = c.step || 1; i.value = st[c.key]; o.textContent = st[c.key] + (c.unit || '');
      i.oninput = () => { st[c.key] = +i.value; o.textContent = i.value + (c.unit || ''); dirty = true; };
    }
  }
  function photos() {
    const box = $('.xPhotos'); box.hidden = !mod.photos; if (!mod.photos) return; const row = $('.xPhotoRow'); row.replaceChildren(); const n = mod.slots(items[idx]);
    $('.xHint').textContent = n > 1 ? `이 프레임은 사진 ${n}장을 써요. 여러 장을 고르면 순서대로 채워요.` : '';
    const real = SHOTS.filter(([k]) => shot(k)), names = real.length ? Object.fromEntries(real) : PHOTO_KO;
    for (const k of real.length ? real.map(x => x[0]) : PHOTO_KINDS) { const key = real.length ? '@' + k : k; const b = el(row, 'button', !st.custom && kindOf(st.imgs[0]) === k ? 'on' : ''); const t = photo(key, 160, 120); b.append(t); el(b, 'span', '', names[k]); b.onclick = () => { st.imgs = [key, ...st.imgs.slice(1)]; st.custom = null; dirty = true; photos(); if (mod.source) controls(); }; }
    if (st.custom) { const b = el(row, 'button', 'on'); const im = st.custom[0]; const t = document.createElement('canvas'); t.width = 160; t.height = 120; const g = t.getContext('2d'), s = Math.max(160 / im.width, 120 / im.height); g.drawImage(im, (160 - im.width * s) / 2, (120 - im.height * s) / 2, im.width * s, im.height * s); b.append(t); el(b, 'span', '', '내 사진'); }
  }
  $('.xUpload input').onchange = async e => {
    const files = [...e.target.files].slice(0, 6); if (!files.length) return;
    const ims = await Promise.all(files.map(f => createImageBitmap(f).catch(() => null))); st.custom = ims.filter(Boolean); e.target.value = ''; dirty = true; photos(); ctx.say?.('사진을 넣었어요');
  };
  function show(plain) {
    const item = items[idx]; st = mod.init(item); st.combo = 0; const chosen = !plain && mod.picks?.get(item.id); if (chosen) mod.pick(item, st, chosen); st.redraw = redraw; st.say = m => ctx.say?.(m); dirty = true;
    $('.xEyebrow').textContent = mod.eyebrow; $('h2').textContent = item.ko; $('.xEn').textContent = item.en; $('.xDesc').textContent = item.desc; $('.xPos').textContent = (idx + 1) + ' / ' + items.length;
    $('.xNote').textContent = mod.note || ''; controls(); photos();
    const row = $('.xRow'); row.replaceChildren(); mod.exports(item, st, ctx).forEach(([t, fn], i) => { const b = el(row, 'button', i ? '' : 'xPrimary', t); b.onclick = async () => { if (b.disabled) return; b.disabled = true; b.textContent = '만드는 중…'; await new Promise(r => setTimeout(r, 30)); try { await fn(st); } catch (e) { console.warn(e); ctx.say?.('만들지 못했어요. 크기를 줄여 다시 시도해 주세요.'); } b.disabled = false; b.textContent = t; }; });
    fit(); render();
  }
  function close() { cancelAnimationFrame(raf); ro.disconnect(); dlg.remove(); document.documentElement.classList.remove('xOpen'); removeEventListener('keydown', key, true); }
  function key(e) { if (e.key === 'Escape') { e.stopPropagation(); if (dlg.classList.contains('xFull')) $('.xBig').click(); else close(); } else if (/^[fFㄹ]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) { e.preventDefault(); $('.xBig').click(); } else if (!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.stopPropagation(); e.preventDefault(); step(e.key === 'ArrowLeft' ? -1 : 1); } }
  const step = d => { idx = (idx + d + items.length) % items.length; show(); };
  addEventListener('keydown', key, true);
  const big = v => { dlg.classList.toggle('xFull', v); const b = $('.xBig'); b.setAttribute('aria-pressed', dlg.classList.contains('xFull')); b.textContent = dlg.classList.contains('xFull') ? '설정 보기' : '크게 보기'; fit(); };
  $('.xBig').onclick = () => big(!dlg.classList.contains('xFull'));
  $('.xBack').onclick = close; $('.xPrev').onclick = () => step(-1); $('.xNext').onclick = () => step(1);
  $('.xReset').onclick = () => show(true);
  show(); if (mod.animate) raf = requestAnimationFrame(loop); else { const tick = () => { if (!dlg.isConnected) return; render(); raf = requestAnimationFrame(tick); }; raf = requestAnimationFrame(tick); }
  $('.xBack').focus();
}

// 카드 목록 공용 (썸네일은 보이는 순서대로 천천히 그림)
let io = null;
// 묶음별 개수 세기: 그룹 조건을 뺀 목록과 묶음 이름을 돌려주는 함수로
export const tallyOf = (pool, groupOf = i => i.group) => { const n = new Map(); for (const i of pool) n.set(groupOf(i), (n.get(groupOf(i)) || 0) + 1); return t => t ? n.get(t) || 0 : pool.length; };
// 미리 찍어 둔 카드 그림 (src/bake-cards.js로 구움)
export const stillOf = (kind, id) => (kind === 'game' ? window.__game : kind === 'mini' ? window.__mini : window.__cards?.[kind])?.[id];
export function stillImg(tile, src) { const m = el(tile, 'img', 'xStill'); m.alt = ''; m.loading = 'lazy'; m.decoding = 'async'; m.draggable = false; m.onload = () => tile.classList.add('ready'); m.src = src; return m; }
export function cardList(ctx, { still, heading, desc, groups, state, items, thumbSize, paintThumb, open, badge, sub, cls = 'xStudioCard', hover, mod, tally, views }) {
  io?.disconnect(); const g = ctx.grid; g.replaceChildren(); g.className = 'gList xList'; ctx.more.hidden = true; ctx.heading.textContent = heading; ctx.desc.textContent = desc;
  const p = ctx.filters; p.replaceChildren();
  if (views) { const n = el(p, 'div', 'x3dViews inList'); n.setAttribute('aria-label', '보기'); for (const [v, t] of views) { const on = (state.view || 'web') === v, b = el(n, 'button', on ? 'on' : '', t); b.type = 'button'; b.setAttribute('aria-pressed', on); b.onclick = () => { state.view = v; state.relist(); }; } }
  if (groups) for (const t of ['', ...groups]) { if (state.view && t && t !== state.group && tally && !tally(t)) continue; const b = el(p, 'button', state.group === t ? 'on' : '', t || '전체'); if (tally) el(b, 'small', 'fCount', String(tally(t))); b.onclick = () => { state.group = t; state.relist(); }; }
  const queue = []; let busy = false;
  const pump = () => { if (busy) return; busy = true; const step = () => { const j = queue.shift(); if (j && j.c.isConnected) { try { paintThumb(j.c, j.it, mod?.picks.get(j.it.id) || 0); j.row?.original(j.c); j.c.parentElement.classList.add('ready'); } catch (e) { if (e.message !== 'later') console.warn(e); } } if (queue.length) setTimeout(step, 0); else busy = false; }; setTimeout(step, 16); };
  io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { io.unobserve(e.target); queue.push(e.target._job); pump(); } }, { rootMargin: '300px' });
  items.forEach((it, i) => {
    const box = mod ? el(g, 'div', 'gCard xCard ' + cls) : g, card = el(box, 'button', mod ? 'xOpenCard' : 'gCard xCard ' + cls); card.setAttribute('aria-label', it.ko + ' 열기');
    const tile = el(card, 'div', 'xThumb'); const [w, h] = thumbSize(it), pic = !mod && still?.(it); let c = null; if (pic) stillImg(tile, pic); else { c = el(tile, 'canvas'); c.width = w; c.height = h; } tile.style.aspectRatio = w + '/' + h;
    if (badge) el(tile, 'em', 'xBadge', badge(it));
    el(card, 'strong', '', it.ko); el(card, 'small', '', sub ? sub(it) : it.en);
    card.onclick = () => open(i);
    // 찍어 둔 그림이 있으면 3D는 켜지 않음. 움직임이 내용인 카메라 카드만 올렸을 때 재생
    if (pic) { if (hover) { let id = 0; card.onpointerenter = () => { const my = ++id, t0 = performance.now(), v = el(tile, 'canvas', 'xLive'); v.width = w; v.height = h; const f = now => { if (my !== id || !card.isConnected) return; hover(v, it, now - t0); requestAnimationFrame(f); }; requestAnimationFrame(f); }; card.onpointerleave = () => { id++; tile.querySelector('.xLive')?.remove(); }; } return; }
    const job = { c, it }; tile._job = job; io.observe(tile);
    if (mod) { job.row = comboRow(box, mod.combos(it), mod.picks.get(it.id), k => { mod.picks.set(it.id, k); queue.push({ c, it }); pump(); }); }
    if (hover) { let id = 0; card.onpointerenter = () => { const my = ++id, t0 = performance.now(); const f = now => { if (my !== id || !card.isConnected) return; hover(c, it, now - t0); requestAnimationFrame(f); }; requestAnimationFrame(f); }; card.onpointerleave = () => { id++; paintThumb(c, it); }; }
  });
  if (!items.length) { const e = el(g, 'div', 'emptyState'); el(e, 'b', '', '조건에 맞는 항목이 없어요'); }
}
export const studioCleanup = () => { io?.disconnect(); io = null; };
