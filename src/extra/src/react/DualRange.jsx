import { useRef, useState } from 'react';

export const meta = { ko: '가격 범위 슬라이더', en: 'Dual Range Slider', group: '입력', desc: '손잡이 두 개로 최저가와 최고가를 고르고, 위 막대로 상품 분포를 보여줘요.' };

const css = `
.dr{width:320px;font:500 14px system-ui,sans-serif;color:#24251f}
.dr-bars{display:flex;align-items:flex-end;gap:3px;height:70px;padding:0 10px}
.dr-bars i{flex:1;border-radius:3px 3px 0 0;background:#ddd6c7;transition:background .2s}
.dr-bars i.on{background:#2f6660}
.dr-track{position:relative;height:28px;touch-action:none}
.dr-track::before,.dr-fill{content:'';position:absolute;top:12px;height:4px;border-radius:4px;background:#ddd6c7;left:10px;right:10px}
.dr-fill{background:#2f6660}
.dr button{position:absolute;top:2px;width:24px;height:24px;margin-left:-12px;padding:0;border:2px solid #2f6660;border-radius:50%;background:#fff;cursor:grab;touch-action:none}
.dr button:focus-visible{outline:2px solid #c4532f;outline-offset:2px}
.dr-out{display:flex;justify-content:space-between;margin-top:8px;font-variant-numeric:tabular-nums}
`;
const heights = [12, 20, 34, 48, 62, 78, 92, 100, 86, 70, 58, 44, 36, 26, 20, 14, 10, 8, 5, 4];

export default function DualRange({ min = 0, max = 200000, step = 5000, defaultValue = [35000, 120000], onChange }) {
  const [value, setValue] = useState(defaultValue);
  const box = useRef(null);
  const pct = v => (v - min) / (max - min);
  const left = v => `calc(10px + ${pct(v)} * (100% - 20px))`;
  const set = (k, v) => setValue(old => {
    let n = Math.round(v / step) * step; n = k ? Math.max(old[0] + step, Math.min(max, n)) : Math.min(old[1] - step, Math.max(min, n));
    const next = k ? [old[0], n] : [n, old[1]]; onChange?.(next); return next;
  });
  const drag = k => e => { e.currentTarget.setPointerCapture(e.pointerId); e.currentTarget.onpointermove = m => { const r = box.current.getBoundingClientRect(), pad = 10 * r.width / box.current.offsetWidth; set(k, min + (m.clientX - r.left - pad) / (r.width - pad * 2) * (max - min)); }; };
  const drop = e => { e.currentTarget.onpointermove = null; };
  return (
    <div className="dr">
      <style>{css}</style>
      <div className="dr-bars" aria-hidden="true">{heights.map((h, i) => { const v = min + (i + .5) / heights.length * (max - min); return <i key={i} className={v >= value[0] && v <= value[1] ? 'on' : ''} style={{ height: h + '%' }} />; })}</div>
      <div className="dr-track" ref={box}>
        <div className="dr-fill" style={{ left: left(value[0]), right: `calc(10px + ${1 - pct(value[1])} * (100% - 20px))` }} />
        {['최저가', '최고가'].map((label, k) => (
          <button key={k} type="button" role="slider" aria-label={label} aria-valuemin={min} aria-valuemax={max} aria-valuenow={value[k]} aria-valuetext={value[k].toLocaleString('ko-KR') + '원'}
            style={{ left: left(value[k]) }} onPointerDown={drag(k)} onPointerUp={drop} onPointerCancel={drop}
            onKeyDown={e => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (d) { e.preventDefault(); set(k, value[k] + d * step); } }} />
        ))}
      </div>
      <div className="dr-out"><span>{value[0].toLocaleString('ko-KR')}원</span><span>{value[1].toLocaleString('ko-KR')}원</span></div>
    </div>
  );
}
