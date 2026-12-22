import { useEffect, useRef, useState } from 'react';

export const meta = { ko: '스와이프 캐러셀', en: 'Swipe Carousel', group: '레이아웃', desc: '손가락이나 마우스로 끌어 넘기는 카드. 양옆 카드가 살짝 보이고 점으로 위치를 알려줘요.' };

const css = `
.cr{width:360px;font:14px system-ui,sans-serif;user-select:none}
.cr-view{overflow:hidden;border-radius:22px;touch-action:pan-y;cursor:grab}
.cr-view:active{cursor:grabbing}
.cr-row{display:flex;gap:12px;padding:0 40px;transition:transform .5s cubic-bezier(.2,.9,.25,1)}
.cr-row.drag{transition:none}
.cr-card{flex:none;width:280px;height:170px;box-sizing:border-box;padding:18px;border-radius:20px;color:#fff;display:flex;flex-direction:column;justify-content:flex-end;background:var(--g);transition:transform .5s,opacity .5s}
.cr-card[aria-hidden=true]{transform:scale(.92);opacity:.6}
.cr-card b{font-size:22px;letter-spacing:-.02em}
.cr-card span{opacity:.9;margin-top:3px}
.cr-nav{display:flex;align-items:center;justify-content:center;gap:7px;margin-top:14px}
.cr-nav button{width:8px;height:8px;padding:0;border:0;border-radius:8px;background:#b9c0ce;cursor:pointer;transition:.3s}
.cr-nav button[aria-current=true]{width:26px;background:#2449e8}
@media (prefers-reduced-motion:reduce){.cr-row,.cr-card,.cr-nav button{transition:none}}
`;
const slides = [
  ['새벽 바다', '강원 고성 · 05:42', 'linear-gradient(200deg,#ffb58a,#e0688a 45%,#34406f)'], ['숲의 그늘', '제주 사려니 · 11:20', 'linear-gradient(160deg,#c6dd72,#2f8a62 50%,#0c3b3a)'],
  ['도시의 밤', '서울 을지로 · 22:08', 'linear-gradient(200deg,#6a5cf0,#33246f 55%,#120d2c)'], ['늦은 노을', '전남 여수 · 18:31', 'linear-gradient(190deg,#ffd76b,#ff7a4a 50%,#7b2350)'],
];
const STEP = 292; // 카드 280 + 간격 12

export default function Carousel({ items = slides }) {
  const [at, setAt] = useState(1);
  const [dx, setDx] = useState(0);
  const start = useRef(null), view = useRef(null);
  const go = i => setAt(Math.max(0, Math.min(items.length - 1, i)));
  const ratio = () => view.current.offsetWidth / view.current.getBoundingClientRect().width;
  const up = () => { if (start.current == null) return; if (Math.abs(dx) > 50) go(at - Math.sign(dx)); start.current = null; setDx(0); };
  useEffect(() => { addEventListener('pointerup', up); return () => removeEventListener('pointerup', up); });
  return (
    <div className="cr" role="group" aria-roledescription="캐러셀" aria-label="여행 사진">
      <style>{css}</style>
      <div className="cr-view" ref={view} tabIndex={0} onKeyDown={e => { if (e.key === 'ArrowLeft') go(at - 1); if (e.key === 'ArrowRight') go(at + 1); }}
        onPointerDown={e => { start.current = e.clientX; }} onPointerMove={e => { if (start.current != null) setDx((e.clientX - start.current) * ratio()); }} onPointerCancel={up}>
        <div className={'cr-row' + (dx ? ' drag' : '')} style={{ transform: `translateX(${-at * STEP + dx}px)` }}>
          {items.map(([t, s, g], i) => <div key={t} className="cr-card" aria-hidden={i !== at} style={{ '--g': g }}><b>{t}</b><span>{s}</span></div>)}
        </div>
      </div>
      <div className="cr-nav">{items.map(([t], i) => <button key={t} aria-label={t + ' 보기'} aria-current={i === at} onClick={() => go(i)} />)}</div>
    </div>
  );
}
