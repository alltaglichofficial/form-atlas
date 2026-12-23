import { useEffect, useRef, useState } from 'react';

export const meta = { ko: '휠 시간 선택', en: 'Wheel Time Picker', group: '입력', desc: '휠을 굴리듯 스크롤해 시각을 고르는 선택기. 화살표 키로도 바꿀 수 있어요.' };

const css = `
.wt{position:relative;display:flex;gap:4px;width:260px;padding:0 18px;box-sizing:border-box;border:1px solid #d9d3c6;border-radius:12px;background:#fbf8f1;font:500 20px system-ui,sans-serif;color:#24251f}
.wt::before{content:'';position:absolute;left:12px;right:12px;top:80px;height:40px;border-radius:8px;background:#e9e2d3}
.wt ul{position:relative;flex:1;height:200px;margin:0;padding:80px 0;box-sizing:border-box;overflow-y:auto;list-style:none;scroll-snap-type:y mandatory;scrollbar-width:none;outline-offset:-4px;-webkit-mask:linear-gradient(transparent,#000 40%,#000 60%,transparent);mask:linear-gradient(transparent,#000 40%,#000 60%,transparent)}
.wt ul::-webkit-scrollbar{display:none}
.wt li{height:40px;display:grid;place-items:center;scroll-snap-align:center;font-variant-numeric:tabular-nums;color:#8d887b;cursor:pointer}
.wt li[aria-selected=true]{color:#24251f;font-weight:700}
.wt ul:focus-visible{outline:2px solid #2b6662;border-radius:8px}
`;
const H = 40;

function Wheel({ label, items, value, onChange }) {
  const ref = useRef(null), timer = useRef(0);
  useEffect(() => { ref.current.scrollTop = items.indexOf(value) * H; }, []);
  const go = i => ref.current.scrollTo({ top: Math.max(0, Math.min(items.length - 1, i)) * H, behavior: 'smooth' });
  const read = () => { clearTimeout(timer.current); timer.current = setTimeout(() => { const v = items[Math.round(ref.current.scrollTop / H)]; if (v !== undefined) onChange(v); }, 60); };
  return (
    <ul ref={ref} role="listbox" aria-label={label} tabIndex={0} onScroll={read}
      onKeyDown={e => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); go(items.indexOf(value) + d); } }}>
      {items.map((v, i) => <li key={v} role="option" aria-selected={v === value} onClick={() => go(i)}>{v}</li>)}
    </ul>
  );
}
const two = n => String(n).padStart(2, '0');
const hours = Array.from({ length: 12 }, (_, i) => String(i + 1)), minutes = Array.from({ length: 12 }, (_, i) => two(i * 5));

export default function WheelTimePicker({ defaultValue = ['오후', '3', '40'], onChange }) {
  const [value, setValue] = useState(defaultValue);
  const set = (k, v) => setValue(old => { const next = old.map((x, i) => i === k ? v : x); onChange?.(next); return next; });
  return (
    <div className="wt" role="group" aria-label="시각 선택">
      <style>{css}</style>
      <Wheel label="오전 오후" items={['오전', '오후']} value={value[0]} onChange={v => set(0, v)} />
      <Wheel label="시" items={hours} value={value[1]} onChange={v => set(1, v)} />
      <Wheel label="분" items={minutes} value={value[2]} onChange={v => set(2, v)} />
    </div>
  );
}
