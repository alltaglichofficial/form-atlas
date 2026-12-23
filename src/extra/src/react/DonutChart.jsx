import { useState } from 'react';

export const meta = { ko: '도넛 차트', en: 'Donut Chart', group: '데이터', desc: '조각이나 목록에 올리면 가운데 숫자가 바뀌는 비율 차트.' };

const css = `
.dn{display:flex;align-items:center;gap:26px;font:14px system-ui,sans-serif;color:#24251f}
.dn-fig{position:relative;width:180px;height:180px;flex:none}
.dn svg{width:100%;height:100%;transform:rotate(-90deg)}
.dn circle{fill:none;stroke-width:26;transition:stroke-width .2s,opacity .2s}
.dn circle.on{stroke-width:32}
.dn circle.off{opacity:.35}
.dn-mid{position:absolute;inset:0;display:grid;place-content:center;text-align:center;pointer-events:none}
.dn-mid b{font-size:28px;font-variant-numeric:tabular-nums}
.dn-mid span{color:#5d594e}
.dn ul{margin:0;padding:0;list-style:none}
.dn li{display:grid;grid-template-columns:12px 1fr auto;gap:10px;align-items:center;min-width:150px;padding:7px 8px;border-radius:7px;cursor:default}
.dn li:hover,.dn li:focus-visible{background:#eee7d8;outline:none}
.dn li i{width:12px;height:12px;border-radius:3px}
.dn li em{font-style:normal;font-variant-numeric:tabular-nums;color:#5d594e}
@media (prefers-reduced-motion:reduce){.dn circle{transition:none}}
`;
const sample = [{ name: '원두', value: 42, color: '#7a4426' }, { name: '차', value: 24, color: '#2f6660' }, { name: '디저트', value: 21, color: '#d9863a' }, { name: '굿즈', value: 13, color: '#8fa9b5' }];

export default function DonutChart({ data = sample, label = '매출 비중' }) {
  const [on, setOn] = useState(-1);
  const sum = data.reduce((a, d) => a + d.value, 0), r = 70, c = 2 * Math.PI * r, gap = 3; let from = 0;
  const pct = v => Math.round(v / sum * 100) + '%', hold = i => ({ onPointerEnter: () => setOn(i), onPointerLeave: () => setOn(-1) });
  return (
    <div className="dn">
      <style>{css}</style>
      <div className="dn-fig">
        <svg viewBox="0 0 180 180" role="img" aria-label={label + ': ' + data.map(d => d.name + ' ' + pct(d.value)).join(', ')}>
          {data.map((d, i) => { const len = d.value / sum * c, at = from; from += len; return <circle key={d.name} cx="90" cy="90" r={r} stroke={d.color} strokeDasharray={`${Math.max(0, len - gap)} ${c}`} strokeDashoffset={-at} className={on < 0 ? '' : on === i ? 'on' : 'off'} {...hold(i)} />; })}
        </svg>
        <div className="dn-mid"><b>{on < 0 ? sum : pct(data[on].value)}</b><span>{on < 0 ? '만 원' : data[on].name}</span></div>
      </div>
      <ul>{data.map((d, i) => <li key={d.name} tabIndex={0} onFocus={() => setOn(i)} onBlur={() => setOn(-1)} {...hold(i)}><i style={{ background: d.color }} />{d.name}<em>{pct(d.value)}</em></li>)}</ul>
    </div>
  );
}
