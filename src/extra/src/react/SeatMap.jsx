import { useState } from 'react';

export const meta = { ko: '좌석 선택', en: 'Seat Map', group: '입력', desc: '공연과 영화 예매용 좌석표. 고른 자리와 합계 금액이 바로 바뀌어요.' };

const css = `
.sm{width:360px;font:14px system-ui,sans-serif;color:#24251f}
.sm-stage{height:26px;margin:0 34px 18px;border-radius:50%/100% 100% 0 0;background:#e3dac7;display:grid;place-items:center;font-size:13px;color:#5d594e}
.sm-row{display:grid;grid-template-columns:20px repeat(4,1fr) 18px repeat(4,1fr);gap:6px;align-items:center;margin-bottom:6px}
.sm-row>span{color:#6f6a5d;font-size:13px}
.sm button{height:30px;padding:0;border:1px solid #cbc2af;border-radius:7px 7px 4px 4px;background:#fbf8f1;color:#4d4a40;font:500 13px system-ui,sans-serif;cursor:pointer;transition:transform .15s,background .15s}
.sm button:hover:not(:disabled){background:#eee6d5}
.sm button[aria-pressed=true]{background:#c4532f;border-color:#c4532f;color:#fff;transform:translateY(-2px)}
.sm button:disabled{background:#d9d2c3;border-color:#d9d2c3;color:#8d877a;cursor:not-allowed}
.sm button:focus-visible{outline:2px solid #2b6662;outline-offset:2px}
.sm-sum{display:flex;justify-content:space-between;margin:16px 0 0;padding-top:12px;border-top:1px solid #ddd6c7}
.sm-sum b{font-variant-numeric:tabular-nums}
`;
const rows = ['가', '나', '다', '라', '마'];

export default function SeatMap({ taken = ['가3', '가4', '나6', '다1', '다2', '라5', '라6', '라7'], price = 15000, max = 4, onChange }) {
  const [picked, setPicked] = useState(['나3', '나4']);
  const toggle = id => { const next = picked.includes(id) ? picked.filter(x => x !== id) : picked.length < max ? [...picked, id] : picked; setPicked(next); onChange?.(next); };
  return (
    <div className="sm" role="group" aria-label="좌석 선택">
      <style>{css}</style>
      <div className="sm-stage">무대</div>
      {rows.map(r => (
        <div className="sm-row" key={r}><span>{r}</span>
          {Array.from({ length: 9 }, (_, i) => {
            if (i === 4) return <i key="aisle" />;
            const n = i < 4 ? i + 1 : i, id = r + n, off = taken.includes(id);
            return <button key={id} type="button" disabled={off} aria-pressed={picked.includes(id)} aria-label={`${r}열 ${n}번${off ? ' 예매 완료' : ''}`} onClick={() => toggle(id)}>{n}</button>;
          })}
        </div>
      ))}
      <p className="sm-sum" aria-live="polite"><span>{picked.length ? picked.join(', ') : `최대 ${max}석까지 골라 주세요`}</span><b>{(picked.length * price).toLocaleString('ko-KR')}원</b></p>
    </div>
  );
}
