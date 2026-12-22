import { useEffect, useState } from 'react';

export const meta = { ko: '진행 링', en: 'Progress Ring', group: '데이터', desc: '숫자가 함께 올라가는 원형 진행 표시. 값만 바꾸면 부드럽게 따라가요.' };

const css = `
.pr{display:inline-flex;flex-direction:column;align-items:center;gap:14px;font:500 14px system-ui,sans-serif;color:#5d6373}
.pr-box{position:relative;width:150px;height:150px}
.pr svg{transform:rotate(-90deg)}
.pr circle{fill:none;stroke-width:12}
.pr .bg{stroke:#eceef2}
.pr .fg{stroke:url(#pr-g);stroke-linecap:round;transition:stroke-dashoffset 1s cubic-bezier(.3,.8,.3,1)}
.pr b{position:absolute;inset:0;display:grid;place-items:center;font:700 32px system-ui,sans-serif;color:#111;font-variant-numeric:tabular-nums}
.pr-row{display:flex;gap:6px}
.pr-row button{border:1px solid #dfe2e8;background:#fff;border-radius:8px;padding:6px 10px;cursor:pointer}
`;

export default function ProgressRing({ value: start = 72 }) {
  const [value, setValue] = useState(start);
  const [shown, setShown] = useState(0);
  useEffect(() => {
    let raf, from = shown, t0 = performance.now();
    const step = t => { const k = Math.min(1, (t - t0) / 1000), e = 1 - (1 - k) ** 3; setShown(Math.round(from + (value - from) * e)); if (k < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step); return () => cancelAnimationFrame(raf);
  }, [value]);
  const r = 62, c = 2 * Math.PI * r;
  return (
    <div className="pr">
      <style>{css}</style>
      <div className="pr-box" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
        <svg width="150" height="150" viewBox="0 0 150 150">
          <defs><linearGradient id="pr-g" x1="0" x2="1"><stop offset="0" stopColor="#2449e8" /><stop offset="1" stopColor="#7d5cff" /></linearGradient></defs>
          <circle className="bg" cx="75" cy="75" r={r} />
          <circle className="fg" cx="75" cy="75" r={r} strokeDasharray={c} strokeDashoffset={c * (1 - value / 100)} />
        </svg>
        <b>{shown}%</b>
      </div>
      <div className="pr-row">{[25, 50, 72, 100].map(v => <button key={v} onClick={() => setValue(v)}>{v}%</button>)}</div>
    </div>
  );
}
