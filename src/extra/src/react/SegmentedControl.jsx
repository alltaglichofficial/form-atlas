import { useLayoutEffect, useRef, useState } from 'react';

export const meta = { ko: '세그먼트 탭', en: 'Segmented Control', group: '내비게이션', desc: '선택한 칸으로 미끄러지는 하이라이트. 화살표 키로도 움직여요.' };

const css = `
.seg{position:relative;display:inline-flex;padding:4px;border-radius:14px;background:#eceef2;font:600 14px system-ui,sans-serif}
.seg button{position:relative;z-index:1;border:0;background:none;padding:10px 18px;border-radius:10px;color:#5d6373;cursor:pointer;transition:color .25s}
.seg button[aria-selected=true]{color:#111}
.seg button:focus-visible{outline:2px solid #2449e8}
.seg-pill{position:absolute;top:4px;bottom:4px;border-radius:10px;background:#fff;box-shadow:0 2px 8px #0002;transition:left .35s cubic-bezier(.3,1.3,.4,1),width .35s cubic-bezier(.3,1.3,.4,1)}
@media (prefers-reduced-motion:reduce){.seg-pill{transition:none}}
`;

export default function SegmentedControl({ options = ['일간', '주간', '월간', '연간'], defaultIndex = 1, onChange }) {
  const [active, setActive] = useState(defaultIndex);
  const [pill, setPill] = useState({ left: 4, width: 0 });
  const refs = useRef([]);
  useLayoutEffect(() => {
    const measure = () => { const b = refs.current[active]; if (b) setPill({ left: b.offsetLeft, width: b.offsetWidth }); };
    measure();
    const ro = new ResizeObserver(measure); refs.current.forEach(b => b && ro.observe(b));
    return () => ro.disconnect();
  }, [active]);
  const pick = i => { setActive(i); onChange?.(options[i], i); refs.current[i]?.focus(); };
  return (
    <div className="seg" role="tablist" onKeyDown={e => { if (e.key === 'ArrowRight') pick((active + 1) % options.length); if (e.key === 'ArrowLeft') pick((active - 1 + options.length) % options.length); }}>
      <style>{css}</style>
      <span className="seg-pill" style={pill} />
      {options.map((o, i) => (
        <button key={o} ref={el => (refs.current[i] = el)} role="tab" aria-selected={i === active} tabIndex={i === active ? 0 : -1} onClick={() => pick(i)}>{o}</button>
      ))}
    </div>
  );
}
