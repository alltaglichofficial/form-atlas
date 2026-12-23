import { useRef, useState } from 'react';

export const meta = { ko: '선 그래프', en: 'Line Chart', group: '데이터', desc: '두 해의 값을 비교하는 선 그래프. 손을 올린 달의 숫자를 바로 보여줘요.' };

const css = `
.lc{position:relative;width:400px;font:13px system-ui,sans-serif;color:#24251f}
.lc-head{display:flex;align-items:baseline;gap:14px;margin:0 0 10px;font-size:14px}
.lc-head b{margin-right:auto;font-size:16px}
.lc-head i{display:inline-block;width:14px;height:3px;margin-right:6px;vertical-align:middle;border-radius:2px}
.lc svg{display:block;width:100%;overflow:visible;touch-action:pan-y;outline-offset:6px}
.lc svg:focus-visible{outline:2px solid #2b6662;border-radius:4px}
.lc text{fill:#6f6a5d;font-size:13px}
.lc-tip{position:absolute;top:34px;padding:8px 12px;border-radius:8px;background:#24251f;color:#f6efdf;line-height:1.6;white-space:nowrap;pointer-events:none;transform:translateX(-50%);font-variant-numeric:tabular-nums}
`;
const now = [32, 38, 35, 48, 61, 74, 92, 88, 70, 58, 47, 52], before = [28, 30, 36, 40, 46, 58, 71, 76, 62, 49, 41, 39];
const W = 400, H = 200, L = 30, B = 24, top = 100;

export default function LineChart({ series = [{ name: '올해', data: now, color: '#c4532f' }, { name: '지난해', data: before, color: '#8fa39c' }], title = '월별 방문객', unit = '명' }) {
  const [at, setAt] = useState(6);
  const box = useRef(null), n = series[0].data.length;
  const x = i => L + i / (n - 1) * (W - L - 8), y = v => 8 + (1 - v / top) * (H - B - 8);
  const path = d => d.map((v, i) => { if (!i) return `M${x(0)} ${y(v)}`; const m = (x(i - 1) + x(i)) / 2; return `C${m} ${y(d[i - 1])} ${m} ${y(v)} ${x(i)} ${y(v)}`; }).join('');
  const move = e => { const r = box.current.getBoundingClientRect(), p = (e.clientX - r.left) / r.width * W; setAt(Math.max(0, Math.min(n - 1, Math.round((p - L) / (W - L - 8) * (n - 1))))); };
  return (
    <div className="lc">
      <style>{css}</style>
      <p className="lc-head"><b>{title}</b>{series.map(s => <span key={s.name}><i style={{ background: s.color }} />{s.name}</span>)}</p>
      <svg ref={box} viewBox={`0 0 ${W} ${H}`} tabIndex={0} role="img" aria-label={`${title}. ${at + 1}월 ${series.map(s => s.name + ' ' + s.data[at] + unit).join(', ')}`} onPointerMove={move} onPointerDown={move}
        onKeyDown={e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); setAt(a => Math.max(0, Math.min(n - 1, a + d))); } }}>
        {[0, 25, 50, 75, 100].map(v => <g key={v}><path d={`M${L} ${y(v)}H${W - 8}`} stroke="#e3dccc" /><text x={L - 8} y={y(v) + 4} textAnchor="end">{v}</text></g>)}
        {[0, 3, 6, 9, 11].map(i => <text key={i} x={x(i)} y={H - 4} textAnchor="middle">{i + 1}월</text>)}
        <path d={`M${x(at)} 8V${H - B}`} stroke="#24251f" strokeDasharray="3 3" />
        {[...series].reverse().map(s => <g key={s.name}><path d={path(s.data)} fill="none" stroke={s.color} strokeWidth="2.5" strokeLinecap="round" /><circle cx={x(at)} cy={y(s.data[at])} r="5" fill={s.color} stroke="#fff" strokeWidth="2" /></g>)}
      </svg>
      <div className="lc-tip" style={{ left: Math.max(16, Math.min(84, (at > n / 2 ? x(at) - 76 : x(at) + 76) / W * 100)) + '%' }} aria-hidden="true">{series.map(s => <div key={s.name}>{s.name} {s.data[at]}{unit}</div>)}</div>
    </div>
  );
}
