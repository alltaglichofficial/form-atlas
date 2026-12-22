import { useState } from 'react';

export const meta = { ko: '수량 조절', en: 'Quantity Stepper', group: '입력', desc: '숫자가 위아래로 굴러가며 바뀌는 수량 버튼. 최소·최대값에서 흔들려요.' };

const css = `
.qs{display:inline-flex;align-items:center;gap:4px;padding:5px;border-radius:14px;background:#f1f2f5;font:600 18px system-ui,sans-serif}
.qs button{width:40px;height:40px;border:0;border-radius:10px;background:#fff;font-size:20px;color:#1b1e27;cursor:pointer;box-shadow:0 1px 2px #0001}
.qs button:disabled{opacity:.35;cursor:default}
.qs-n{position:relative;width:44px;height:40px;overflow:hidden;text-align:center}
.qs-n span{position:absolute;inset:0;display:grid;place-items:center;font-variant-numeric:tabular-nums;animation:qs-in .3s cubic-bezier(.2,1,.3,1)}
.qs-n[data-dir=down] span{animation-name:qs-down}
.qs[data-shake=true]{animation:qs-shake .3s}
@keyframes qs-in{from{transform:translateY(100%);opacity:0}}
@keyframes qs-down{from{transform:translateY(-100%);opacity:0}}
@keyframes qs-shake{25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}
@media (prefers-reduced-motion:reduce){.qs-n span,.qs{animation:none!important}}
`;

export default function QuantityStepper({ min = 1, max = 9, defaultValue = 1, onChange }) {
  const [n, setN] = useState(defaultValue);
  const [dir, setDir] = useState('up');
  const [shake, setShake] = useState(0);
  const change = d => {
    const next = n + d;
    if (next < min || next > max) { setShake(s => s + 1); return; }
    setDir(d > 0 ? 'up' : 'down'); setN(next); onChange?.(next);
  };
  return (
    <div className="qs" data-shake={shake > 0} key={shake} role="group" aria-label="수량">
      <style>{css}</style>
      <button onClick={() => change(-1)} aria-label="하나 빼기">−</button>
      <div className="qs-n" data-dir={dir} aria-live="polite"><span key={n}>{n}</span></div>
      <button onClick={() => change(1)} aria-label="하나 더하기">+</button>
    </div>
  );
}
