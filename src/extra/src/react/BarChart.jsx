import { useEffect, useState } from 'react';

export const meta = { ko: '막대 차트', en: 'Bar Chart', group: '데이터', desc: '막대가 아래에서 자라나고, 올려 두면 값이 보여요. 주간·월간을 바꾸면 높이가 이어서 움직여요.' };

const css = `
.bc{width:360px;box-sizing:border-box;padding:18px;border-radius:20px;background:#fff;color:#1b1e27;font:13px system-ui,sans-serif;box-shadow:0 14px 40px -18px #0005,0 0 0 1px #0000000d}
.bc-top{display:flex;justify-content:space-between;align-items:center;margin-bottom:14px}
.bc-top b{font-size:22px;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.bc-top small{display:block;color:#6b7183;margin-bottom:2px}
.bc-tab{display:flex;padding:3px;border-radius:10px;background:#eef0f5}
.bc-tab button{border:0;border-radius:8px;padding:6px 11px;background:none;color:#535a6d;font:600 12.5px system-ui,sans-serif;cursor:pointer}
.bc-tab button[aria-pressed=true]{background:#fff;color:#1b1e27;box-shadow:0 1px 3px #0003}
.bc-plot{position:relative;display:flex;align-items:flex-end;gap:10px;height:140px;background:repeating-linear-gradient(0deg,#e9ecf2 0 1px,transparent 1px 35px)}
.bc-bar{position:relative;flex:1;height:100%;padding:0;border:0;background:none;cursor:pointer}
.bc-bar i{position:absolute;left:0;right:0;bottom:0;height:calc(var(--v)*1%);border-radius:6px 6px 0 0;background:#a9bbff;transition:height .6s cubic-bezier(.2,.9,.25,1),background .2s}
.bc-bar.on i{background:#2449e8}
.bc-bar span{position:absolute;left:50%;bottom:calc(var(--v)*1% + 6px);transform:translateX(-50%);font-weight:700;opacity:0;transition:opacity .2s,bottom .6s}
.bc-bar.on span{opacity:1}
.bc-x{display:flex;gap:10px;margin-top:7px;color:#6b7183;text-align:center}
.bc-x span{flex:1}
@media (prefers-reduced-motion:reduce){.bc-bar i,.bc-bar span{transition:none}}
`;
const sets = {
  주간: [['월', 42], ['화', 58], ['수', 35], ['목', 76], ['금', 91], ['토', 64], ['일', 49]],
  월간: [['3월', 220], ['4월', 310], ['5월', 285], ['6월', 402], ['7월', 368], ['8월', 455], ['9월', 431]],
};

export default function BarChart({ data = sets, title = '방문자' }) {
  const names = Object.keys(data);
  const [set, setSet] = useState(names[0]);
  const [hot, setHot] = useState(4);
  const [grown, setGrown] = useState(false);
  useEffect(() => { const t = setTimeout(() => setGrown(true), 60); return () => clearTimeout(t); }, []);
  const rows = data[set], top = Math.max(...rows.map(r => r[1])) * 1.18;
  return (
    <div className="bc">
      <style>{css}</style>
      <div className="bc-top">
        <div><small>{title} · {rows[hot][0]}</small><b aria-live="polite">{rows[hot][1].toLocaleString()}명</b></div>
        <div className="bc-tab">{names.map(n => <button key={n} aria-pressed={n === set} onClick={() => setSet(n)}>{n}</button>)}</div>
      </div>
      <div className="bc-plot">
        {rows.map(([x, v], i) => (
          <button key={i} className={'bc-bar' + (hot === i ? ' on' : '')} aria-label={`${x} ${v}명`} style={{ '--v': grown ? v / top * 100 : 0 }}
            onPointerEnter={() => setHot(i)} onFocus={() => setHot(i)}><i /><span>{v}</span></button>
        ))}
      </div>
      <div className="bc-x" aria-hidden="true">{rows.map(([x]) => <span key={x}>{x}</span>)}</div>
    </div>
  );
}
