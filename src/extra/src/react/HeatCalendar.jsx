import { useMemo, useState } from 'react';

export const meta = { ko: '기록 잔디', en: 'Heatmap Calendar', group: '데이터', desc: '하루하루의 기록을 색 진하기로 보여주는 달력. 칸에 올리면 날짜와 값이 나와요.' };

const css = `
.hc{display:inline-block;padding:16px;border:1px solid #ddd6c7;border-radius:12px;background:#fbf8f1;font:13px system-ui,sans-serif;color:#24251f}
.hc-top{display:flex;justify-content:space-between;margin:0 0 12px;font-size:14px}
.hc-top span{color:#5d594e;font-variant-numeric:tabular-nums}
.hc-grid{display:grid;grid-template-rows:repeat(7,16px);grid-auto-flow:column;grid-auto-columns:16px;gap:4px}
.hc button{padding:0;border:0;border-radius:4px;background:var(--c);cursor:pointer}
.hc button:hover,.hc button:focus-visible{outline:2px solid #24251f;outline-offset:1px}
.hc-key{display:flex;align-items:center;justify-content:flex-end;gap:4px;margin:12px 0 0;color:#5d594e}
.hc-key i{width:14px;height:14px;border-radius:4px}
`;
const tones = ['#e9e2d3', '#bcd0c1', '#84ac9d', '#4d857b', '#23564f'];

export default function HeatCalendar({ weeks = 18, end = '2026-06-27', unit = '바퀴', data }) {
  const days = useMemo(() => {
    const last = new Date(end + 'T12:00:00'); let s = 11; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
    return Array.from({ length: weeks * 7 }, (_, i) => { const d = new Date(last); d.setDate(d.getDate() - (weeks * 7 - 1 - i)); const v = data ? data[i] || 0 : rnd() < .28 ? 0 : Math.round(4 + rnd() * 36 * (.5 + i / weeks / 14)); return { d, v }; });
  }, [weeks, end, data]);
  const top = Math.max(...days.map(x => x.v)), [on, setOn] = useState(days.length - 1);
  const tone = v => tones[v ? Math.min(4, 1 + Math.floor(v / top * 3.99)) : 0], pick = days[on];
  return (
    <div className="hc">
      <style>{css}</style>
      <p className="hc-top"><b>수영 기록</b><span aria-live="polite">{pick.d.getMonth() + 1}월 {pick.d.getDate()}일 · {pick.v}{unit}</span></p>
      <div className="hc-grid" role="group" aria-label="날짜별 기록"
        onKeyDown={e => { const m = { ArrowDown: 1, ArrowUp: -1, ArrowRight: 7, ArrowLeft: -7 }[e.key]; if (!m) return; e.preventDefault(); const n = Math.max(0, Math.min(days.length - 1, on + m)); setOn(n); e.currentTarget.children[n].focus(); }}>
        {days.map(({ d, v }, i) => <button key={i} type="button" tabIndex={i === on ? 0 : -1} style={{ '--c': tone(v) }} aria-label={`${d.getMonth() + 1}월 ${d.getDate()}일 ${v}${unit}`} onPointerEnter={() => setOn(i)} onFocus={() => setOn(i)} />)}
      </div>
      <p className="hc-key">적음{tones.map(c => <i key={c} style={{ background: c }} />)}많음</p>
    </div>
  );
}
