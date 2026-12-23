import { useState } from 'react';

export const meta = { ko: '값 말풍선 슬라이더', en: 'Range Slider', group: '입력', desc: '채워진 트랙과 손잡이 위 말풍선이 값을 보여주는 슬라이더.' };

const css = `
.rs{width:min(320px,100%);padding:34px 6px 6px;font:600 13px system-ui,sans-serif}
.rs-box{position:relative}
.rs input{-webkit-appearance:none;appearance:none;width:100%;height:8px;border-radius:99px;margin:0;cursor:pointer;
  background:linear-gradient(90deg,#2b6662 var(--p),#e3e5ea var(--p))}
.rs input::-webkit-slider-thumb{-webkit-appearance:none;width:24px;height:24px;border-radius:50%;background:#fff;border:0;box-shadow:0 2px 8px #0004,0 0 0 6px #2b66621f;transition:transform .2s}
.rs input::-moz-range-thumb{width:24px;height:24px;border-radius:50%;background:#fff;border:0;box-shadow:0 2px 8px #0004}
.rs input:active::-webkit-slider-thumb{transform:scale(1.15)}
.rs input:focus-visible{outline:2px solid #2b6662;outline-offset:6px}
.rs output{position:absolute;bottom:22px;left:calc(var(--p) + (12px - var(--p) * .24));translate:-50% 0;padding:5px 9px;border-radius:8px;background:#141821;color:#fff;white-space:nowrap}
.rs output::after{content:'';position:absolute;left:calc(50% - 4px);bottom:-4px;width:8px;height:8px;background:inherit;transform:rotate(45deg)}
.rs-scale{display:flex;justify-content:space-between;margin-top:10px;color:#8b90a0;font-weight:500}
`;

export default function RangeSlider({ min = 0, max = 200000, step = 5000, defaultValue = 85000, format = v => '₩' + v.toLocaleString() }) {
  const [v, setV] = useState(defaultValue);
  const p = ((v - min) / (max - min)) * 100;
  return (
    <div className="rs" style={{ '--p': p + '%' }}>
      <style>{css}</style>
      <div className="rs-box">
        <output>{format(v)}</output>
        <input type="range" min={min} max={max} step={step} value={v} onChange={e => setV(+e.target.value)} aria-label="가격 상한" aria-valuetext={format(v)} style={{ '--p': p + '%' }} />
      </div>
      <div className="rs-scale"><span>{format(min)}</span><span>{format(max)}</span></div>
    </div>
  );
}
