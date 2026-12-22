// 캐릭터 모션 탭: 타격 동작 목록과 상세 화면
import { MOVES, DEFAULTS, drawScene } from './fight-core.js';
import CORE_SRC from './fight-core.js?raw';
import { download } from './light.js';

export const FIGHT_GROUPS = [...new Set(MOVES.map(m => m[5]))];
const opts = MOVES.map(() => ({ ...DEFAULTS }));
const cycle = i => MOVES[i][3] * 100 / opts[i].speed;
const PAUSE = 1.28; // 한 번 재생 뒤 잠깐 멈췄다가 반복

export function paint(c, i, t, extra) {
  const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height);
  g.scale(c.width / 800, c.height / 480); drawScene(g, i, Math.min(1, t), { ...opts[i], ...extra });
}

let hover = 0;
export function listFight(ctx, state, ext) {
  const g = ctx.grid; g.replaceChildren(); g.className = 'gList xList'; ctx.more.hidden = true;
  ctx.heading.textContent = '캐릭터 모션 · ' + (MOVES.length + (ext ? ext.count : 0)); ctx.desc.textContent = '때리고 맞는 동작만 모았어요. 공격과 피격이 한 장면에서 맞물리고, 히트스톱·타격광·잔상·화면 흔들림까지 시간에 맞춰 계산됩니다. 카드에 마우스를 올리면 재생돼요.';
  const p = ctx.filters; p.replaceChildren();
  for (const t of ['', ...(ext ? [ext.group] : []), ...FIGHT_GROUPS]) { const b = document.createElement('button'); b.className = state.group === t ? 'on' : ''; b.textContent = t || '전체'; b.onclick = () => { state.group = t; listFight(ctx, state, ext); }; p.append(b); }
  const q = (ctx.query || '').trim().toLowerCase();
  if (ext && (state.group === ext.group || !state.group)) ext.render(g, q); if (ext && state.group === ext.group) return;
  const items = MOVES.map((m, i) => i).filter(i => (!state.group || MOVES[i][5] === state.group) && (!q || q.split(/\s+/).every(w => MOVES[i].slice(0, 7).join(' ').toLowerCase().includes(w))));
  for (const i of items) {
    const m = MOVES[i], card = document.createElement('button'); card.className = 'gCard xCard xFight'; card.setAttribute('aria-label', m[0] + ' 열기');
    const tile = document.createElement('div'); tile.className = 'xThumb'; const c = document.createElement('canvas'); c.width = 640; c.height = 384; tile.append(c);
    const badge = document.createElement('em'); badge.className = 'xBadge'; badge.textContent = m[7].hits.length > 1 ? m[7].hits.length + '타' : m[5]; tile.append(badge);
    const s = document.createElement('strong'); s.textContent = m[0]; const sm = document.createElement('small'); sm.textContent = m[1] + ' · ' + Math.round(cycle(i)) + ' ms';
    card.append(tile, s, sm); g.append(card);
    paint(c, i, m[4]); tile.classList.add('ready');
    card.onclick = () => openFight(i, items, ctx);
    card.onpointerenter = () => { const t0 = performance.now(), id = ++hover; const step = now => { if (id !== hover || !card.isConnected) return; paint(c, i, ((now - t0) / cycle(i)) % PAUSE); requestAnimationFrame(step); }; requestAnimationFrame(step); };
    card.onpointerleave = () => { hover++; paint(c, i, m[4]); };
  }
  if (!items.length && !g.children.length) { const e = document.createElement('div'); e.className = 'emptyState'; e.innerHTML = '<b>조건에 맞는 모션이 없어요</b>'; g.append(e); }
}

function codeFor(i) {
  const m = MOVES[i], o = { ...opts[i] };
  return CORE_SRC + `
// ───── 사용 예 ─────
// const ctx = canvas.getContext('2d');           // 800 × 480 캔버스 기준 (다른 크기는 ctx.scale로 맞추기)
// const duration = ${Math.round(cycle(i))};                        // ms
// function frame(now) { const p = ((now - start) / duration) % 1;
//   ctx.clearRect(0, 0, 800, 480); drawScene(ctx, ${i}, p, ${JSON.stringify(o)}); requestAnimationFrame(frame); }
// 투명 배경으로 게임 위에 얹으려면 options.bg = false
// 동작: ${m[0]} (${m[1]})
`;
}
function htmlFor(i) {
  const src = CORE_SRC.replace(/^export /gm, '');
  return `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${MOVES[i][1]}</title>
<style>html,body{margin:0;height:100%;background:#0d0f22;display:grid;place-items:center}canvas{width:min(100vw,166vh);height:auto}</style>
<canvas width="1600" height="960"></canvas><script>
${src}
const c=document.querySelector('canvas'),g=c.getContext('2d'),o=${JSON.stringify(opts[i])},d=${Math.round(cycle(i))};let s=performance.now();
function f(n){const p=((n-s)/d)%${PAUSE};g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,800,480);drawScene(g,${i},Math.min(1,p),o);requestAnimationFrame(f)}requestAnimationFrame(f);c.onclick=()=>s=performance.now();
</script>`;
}

export function openFight(start, items, ctx) {
  let pos = Math.max(0, items.indexOf(start)), t = 0, play = true, last = performance.now(), raf = 0;
  const dlg = document.createElement('div'); dlg.className = 'xDlg xDlgFight'; dlg.setAttribute('role', 'dialog'); dlg.setAttribute('aria-modal', 'true');
  dlg.innerHTML = `<header><button class="xBack">← 목록</button><b>캐릭터 모션</b><span class="xSp"></span><button class="xPrev" aria-label="이전 모션">‹</button><span class="xPos"></span><button class="xNext" aria-label="다음 모션">›</button><button class="xSheet">투명 PNG 시트</button><button class="xPng">현재 장면 PNG</button></header>
  <div class="xBody"><div class="xStage xStageFight"><canvas width="1600" height="960"></canvas><div class="xTempo"><button class="xPlay">일시정지</button><input type="range" min="0" max="1000" aria-label="재생 위치"><span></span></div></div>
  <aside class="xSide"><small class="xEyebrow">CHARACTER MOTION</small><h2></h2><p class="xEn"></p><p class="xDesc"></p><div class="xTags"></div>
  <div class="xCtl"></div><div class="xToggles"></div><button class="xReset">값 초기화</button>
  <div class="xRow"><button class="xSave xPrimary">게임용 JS 저장</button><button class="xHtml">실행 HTML 저장</button></div>
  <p class="xNote">Canvas 2D 함수 하나로 그려요. drawScene(ctx, 번호, 진행도 0~1, 옵션)을 매 프레임 호출하면 됩니다. 시트는 6열 × 4행, 한 칸 640 × 384px입니다.</p></aside></div>`;
  document.body.append(dlg); document.documentElement.classList.add('xOpen');
  const $ = q => dlg.querySelector(q), c = $('.xStageFight canvas'), bar = $('.xTempo input'), clock = $('.xTempo span');
  const idx = () => items[pos];
  function draw() { paint(c, idx(), t); bar.value = Math.min(1, t) * 1000; clock.textContent = Math.round(Math.min(1, t) * cycle(idx())) + ' / ' + Math.round(cycle(idx())) + ' ms'; }
  function loop(now) { raf = requestAnimationFrame(loop); if (play) { t += Math.min(60, now - last) / cycle(idx()); if (t > PAUSE) t = 0; } last = now; draw(); }
  function setPlay(v) { play = v; $('.xPlay').textContent = play ? '일시정지' : '재생'; last = performance.now(); }
  function show() {
    const i = idx(), m = MOVES[i], o = opts[i];
    $('h2').textContent = m[0]; $('.xEn').textContent = m[1]; $('.xDesc').textContent = m[2]; $('.xPos').textContent = (pos + 1) + ' / ' + items.length;
    $('.xTags').replaceChildren(...[m[5], m[7].hits.length + '타', ...(m[7].weapon ? [m[7].weapon === 'sword' ? '검' : '해머'] : [])].map(x => Object.assign(document.createElement('span'), { textContent: x })));
    const box = $('.xCtl'); box.replaceChildren();
    const range = (name, k, min, max, unit) => { const row = document.createElement('label'); row.innerHTML = `<span>${name}</span><input type="range" min="${min}" max="${max}"><output></output>`; const input = row.querySelector('input'), out = row.querySelector('output'); input.value = o[k]; out.textContent = o[k] + unit; input.oninput = () => { o[k] = +input.value; out.textContent = input.value + unit; draw(); }; box.append(row); };
    range('재생 속도', 'speed', 25, 200, '%');
    const col = document.createElement('label'); col.innerHTML = '<span>강조 색상</span><input type="color"><output></output>'; const ci = col.querySelector('input'); ci.value = o.color; col.querySelector('output').textContent = o.color; ci.oninput = () => { o.color = ci.value; col.querySelector('output').textContent = ci.value; draw(); }; box.append(col);
    const tg = $('.xToggles'); tg.replaceChildren();
    for (const [k, n] of [['opponent', '상대'], ['spark', '타격광'], ['trail', '궤적·잔상'], ['hitstop', '히트스톱'], ['shake', '화면 흔들림'], ['numbers', '데미지 숫자'], ['bg', '배경']]) {
      const b = document.createElement('button'); const sync = () => { b.textContent = (o[k] ? '✓ ' : '+ ') + n; b.setAttribute('aria-pressed', o[k]); b.classList.toggle('on', o[k]); }; sync(); b.onclick = () => { o[k] = !o[k]; sync(); draw(); }; tg.append(b);
    }
    t = 0; setPlay(true); draw();
  }
  function step(d) { pos = (pos + d + items.length) % items.length; show(); }
  function close() { cancelAnimationFrame(raf); dlg.remove(); document.documentElement.classList.remove('xOpen'); removeEventListener('keydown', key, true); }
  function key(e) { if (e.key === 'Escape') { e.stopPropagation(); close(); } else if (e.target.tagName !== 'INPUT' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.stopPropagation(); e.preventDefault(); step(e.key === 'ArrowLeft' ? -1 : 1); } else if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); setPlay(!play); } }
  addEventListener('keydown', key, true);
  $('.xBack').onclick = close; $('.xPrev').onclick = () => step(-1); $('.xNext').onclick = () => step(1);
  $('.xPlay').onclick = () => setPlay(!play); c.onclick = () => { t = 0; setPlay(true); };
  bar.oninput = () => { setPlay(false); t = bar.value / 1000; draw(); };
  $('.xReset').onclick = () => { opts[idx()] = { ...DEFAULTS }; show(); };
  const name = () => MOVES[idx()][1].toLowerCase().replace(/[^a-z0-9]+/g, '-');
  $('.xPng').onclick = () => c.toBlob(b => download(b, name() + '-frame.png'));
  $('.xSheet').onclick = () => { const s = document.createElement('canvas'); s.width = 3840; s.height = 1536; const g = s.getContext('2d'); for (let j = 0; j < 24; j++) { g.save(); g.translate(j % 6 * 640, Math.floor(j / 6) * 384); g.beginPath(); g.rect(0, 0, 640, 384); g.clip(); g.scale(.8, .8); drawScene(g, idx(), j / 23, { ...opts[idx()], bg: false, numbers: false }); g.restore(); } s.toBlob(b => download(b, name() + '-sheet-640x384-6x4.png')); ctx.say?.('투명 시트를 저장했어요 · 24프레임'); };
  $('.xSave').onclick = () => download(new Blob([codeFor(idx())], { type: 'text/javascript' }), name() + '.js');
  $('.xHtml').onclick = () => download(new Blob([htmlFor(idx())], { type: 'text/html' }), name() + '.html');
  show(); raf = requestAnimationFrame(loop); $('.xBack').focus();
}

export const fightCount = MOVES.length;
