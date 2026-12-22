import { useState } from 'react';

export const meta = { ko: '기간 달력', en: 'Date Range Picker', group: '입력', desc: '시작일과 종료일을 차례로 누르면 사이 날짜가 이어져 칠해지는 달력. 달도 넘길 수 있어요.' };

const css = `
.dp{width:300px;padding:16px;border-radius:20px;background:#fff;color:#1b1e27;font:14px system-ui,sans-serif;box-shadow:0 14px 40px -18px #0005,0 0 0 1px #0000000d}
.dp-top{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;font-weight:700;font-size:16px}
.dp-top button{width:32px;height:32px;border:0;border-radius:10px;background:#f1f3f7;font-size:16px;color:inherit;cursor:pointer}
.dp-grid{display:grid;grid-template-columns:repeat(7,1fr);row-gap:3px;text-align:center}
.dp-grid small{padding:4px 0;color:#7a8091}
.dp-day{height:36px;border:0;background:none;color:inherit;font:inherit;cursor:pointer;border-radius:12px;font-variant-numeric:tabular-nums}
.dp-day:hover{background:#eef1ff}
.dp-day.mid{background:#e4e9ff;border-radius:0}
.dp-day.end{background:#2449e8;color:#fff;font-weight:700}
.dp-day:focus-visible,.dp-top button:focus-visible{outline:2px solid #2449e8;outline-offset:2px}
.dp-out{margin:12px 0 0;padding-top:12px;border-top:1px solid #eceef2;color:#5d6373}
.dp-out b{color:#1b1e27}
`;
const same = (a, b) => a && b && a.getTime() === b.getTime();
const text = d => `${d.getMonth() + 1}월 ${d.getDate()}일`;

export default function DatePicker({ year = 2026, month = 8, onChange }) {
  const [view, setView] = useState(new Date(year, month, 1));
  const [range, setRange] = useState([new Date(year, month, 9), new Date(year, month, 13)]);
  const y = view.getFullYear(), m = view.getMonth(), blank = view.getDay(), last = new Date(y, m + 1, 0).getDate();
  const [from, to] = range;
  const pick = d => {
    const next = !from || to ? [d, null] : d < from ? [d, from] : [from, d];
    setRange(next); onChange?.(next);
  };
  const nights = from && to ? Math.round((to - from) / 864e5) : 0;
  return (
    <div className="dp">
      <style>{css}</style>
      <div className="dp-top">
        <button aria-label="이전 달" onClick={() => setView(new Date(y, m - 1, 1))}>‹</button>
        <span aria-live="polite">{y}년 {m + 1}월</span>
        <button aria-label="다음 달" onClick={() => setView(new Date(y, m + 1, 1))}>›</button>
      </div>
      <div className="dp-grid">
        {[...'일월화수목금토'].map(d => <small key={d}>{d}</small>)}
        {Array.from({ length: last }, (_, i) => {
          const d = new Date(y, m, i + 1), end = same(d, from) || same(d, to), mid = from && to && d > from && d < to;
          return (
            <button key={i} className={'dp-day' + (end ? ' end' : mid ? ' mid' : '')} aria-pressed={end || !!mid} aria-label={text(d)}
              style={i ? undefined : { gridColumnStart: blank + 1 }} onClick={() => pick(d)}>{i + 1}</button>
          );
        })}
      </div>
      <p className="dp-out">{from ? <b>{text(from)}</b> : '시작일을 고르세요'}{from && (to ? <> → <b>{text(to)}</b> · {nights}박</> : ' → 종료일을 고르세요')}</p>
    </div>
  );
}
