import { useState } from 'react';

export const meta = { ko: '요금제 고르기', en: 'Pricing Plans', group: '카드', desc: '월간과 연간을 바꾸면 가격이 함께 바뀌는 요금제 세 줄. 고른 요금제만 내용이 펼쳐져요.' };

const css = `
.pp{width:360px;font:15px/1.5 system-ui,sans-serif;color:#24251f}
.pp-top{display:flex;margin-bottom:12px;padding:3px;border-radius:10px;background:#e6dfcf}
.pp-top button{flex:1;height:36px;border:0;border-radius:8px;background:none;color:#4d4a40;font:600 14px system-ui,sans-serif;cursor:pointer}
.pp-top button[aria-pressed=true]{background:#fff;color:#24251f}
.pp label{display:grid;grid-template-columns:22px 1fr auto;gap:0 12px;align-items:center;margin-bottom:8px;padding:14px 16px;border:1px solid #d6cebd;border-radius:12px;background:#fbf8f1;cursor:pointer}
.pp label:has(:checked){border-color:#2f6660;background:#fff;box-shadow:inset 0 0 0 1px #2f6660}
.pp input{width:20px;height:20px;margin:0;accent-color:#2f6660}
.pp b{font-size:16px}
.pp strong{font-size:18px;font-variant-numeric:tabular-nums}
.pp-more{grid-column:2/-1;display:grid;grid-template-rows:0fr;transition:grid-template-rows .3s cubic-bezier(.2,.9,.3,1)}
.pp label:has(:checked) .pp-more{grid-template-rows:1fr}
.pp ul{margin:0;padding:0;overflow:hidden;list-style:none;color:#4d4a40}
.pp li:first-child{padding-top:6px}
.pp-go{width:100%;height:48px;border:0;border-radius:10px;background:#2f6660;color:#fff;font:600 16px system-ui,sans-serif;cursor:pointer}
.pp button:focus-visible,.pp input:focus-visible{outline:2px solid #c4532f;outline-offset:2px}
@media (prefers-reduced-motion:reduce){.pp-more{transition:none}}
`;
const plans = [
  { name: '새싹', month: 0, more: ['사진 100장까지 보관', '기기 1대'] },
  { name: '나무', month: 6900, more: ['사진 5,000장까지 보관', '기기 3대, 원본 화질', '함께 쓰는 앨범 5개'] },
  { name: '숲', month: 14900, more: ['보관 장수 제한 없음', '기기 제한 없음', '가족 6명까지 함께'] },
];

export default function PricingPlans({ items = plans, onSelect }) {
  const [year, setYear] = useState(false);
  const [pick, setPick] = useState(1);
  const price = p => p.month ? (year ? Math.round(p.month * .8 / 100) * 100 : p.month).toLocaleString('ko-KR') + '원' : '무료';
  return (
    <div className="pp">
      <style>{css}</style>
      <div className="pp-top" role="group" aria-label="결제 주기">{['월간 결제', '연간 결제 20% 할인'].map((t, i) => <button key={t} type="button" aria-pressed={year === !!i} onClick={() => setYear(!!i)}>{t}</button>)}</div>
      {items.map((p, i) => (
        <label key={p.name}>
          <input type="radio" name="plan" checked={pick === i} onChange={() => setPick(i)} /><b>{p.name}</b><strong>{price(p)}</strong>
          <div className="pp-more"><ul>{p.more.map(t => <li key={t}>{t}</li>)}</ul></div>
        </label>
      ))}
      <button type="button" className="pp-go" onClick={() => onSelect?.(items[pick], year ? 'year' : 'month')}>{items[pick].name} 요금제 시작</button>
    </div>
  );
}
