import { useRef, useState } from 'react';

export const meta = { ko: '확대 독 메뉴', en: 'Magnifying Dock', group: '내비게이션', desc: '커서와 가까운 아이콘일수록 크게 부풀어 오르는 하단 메뉴. 누르면 통 튀어요.' };

const css = `
.dk{display:flex;align-items:flex-end;justify-content:center;width:390px;height:150px;font:600 12px system-ui,sans-serif}
.dk-bar{display:flex;align-items:flex-end;gap:8px;height:60px;padding:0 10px 9px;border-radius:20px;background:#ffffffb8;backdrop-filter:blur(16px);box-shadow:0 16px 40px -16px #0007,inset 0 0 0 1px #ffffffd9,0 0 0 1px #00000014}
.dk-it{position:relative;border:0;padding:0;width:var(--s);height:var(--s);border-radius:26%;background:var(--c);color:#fff;cursor:pointer;transition:width .12s ease-out,height .12s ease-out;box-shadow:0 4px 10px -4px #0006,inset 0 1px 1px #fff8}
.dk-it svg{width:54%;height:54%;margin:auto;display:block;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.dk-it.hop{animation:dk-hop .6s cubic-bezier(.3,0,.3,1)}
.dk-it.on:after{content:'';position:absolute;left:50%;bottom:-7px;width:4px;height:4px;margin-left:-2px;border-radius:50%;background:#1b1e27}
.dk-it span{position:absolute;left:50%;bottom:calc(100% + 9px);transform:translate(-50%,4px);padding:5px 9px;border-radius:8px;background:#141821;color:#fff;white-space:nowrap;opacity:0;pointer-events:none;transition:.15s}
.dk-it:hover span,.dk-it:focus-visible span{opacity:1;transform:translate(-50%,0)}
@keyframes dk-hop{35%{transform:translateY(-22px)}60%{transform:translateY(0)}78%{transform:translateY(-7px)}}
@media (prefers-reduced-motion:reduce){.dk-it{animation:none!important;transition:none}}
`;
const items = [
  ['홈', '#3d6bff', 'M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z'], ['사진', '#ff6a55', 'M4 6h16v13H4zM4 16l5-5 4 4 3-3 4 4M9 9h.01'],
  ['메시지', '#1fb978', 'M4 5h16v11H10l-5 4v-4H4z'], ['음악', '#a24bf0', 'M9 18V6l10-2v12M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM19 16a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z'],
  ['달력', '#f0a020', 'M5 6h14v14H5zM5 10h14M9 3v4M15 3v4'], ['설정', '#5b6478', 'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4'],
];

export default function DockMenu({ base = 42, max = 74, reach = 110 }) {
  const bar = useRef(null);
  const [x, setX] = useState(null);
  const [on, setOn] = useState(0);
  const [hop, setHop] = useState(-1);
  const sizeOf = i => {
    const node = bar.current?.children[i];
    if (x == null || !node) return base;
    const r = node.getBoundingClientRect(), d = Math.min(1, Math.abs(x - (r.left + r.width / 2)) / reach);
    return base + (max - base) * Math.cos(d * Math.PI / 2) ** 2;
  };
  return (
    <div className="dk">
      <style>{css}</style>
      <div className="dk-bar" ref={bar} role="toolbar" aria-label="독 메뉴" onPointerMove={e => e.pointerType === 'mouse' && setX(e.clientX)} onPointerLeave={() => setX(null)}>
        {items.map(([name, c, d], i) => (
          <button key={name} aria-label={name} className={'dk-it' + (on === i ? ' on' : '') + (hop === i ? ' hop' : '')} style={{ '--c': c, '--s': sizeOf(i) + 'px' }}
            onClick={() => { setOn(i); setHop(i); }} onAnimationEnd={() => setHop(-1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg><span>{name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
