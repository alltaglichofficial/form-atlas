import { useEffect, useState } from 'react';

export const meta = { ko: '스켈레톤 로딩', en: 'Skeleton Card', group: '카드', desc: '빛이 훑고 지나가는 로딩 자리표시. 불러오면 내용으로 부드럽게 바뀌어요.' };

const css = `
.sk{width:min(300px,100%);border-radius:18px;background:#fff;border:1px solid #e6e8ee;padding:16px;font:14px system-ui,sans-serif;color:#1b1e27;text-align:left}
.sk-img{height:130px;border-radius:12px;margin-bottom:14px;background:#d9cdb8;display:grid;place-items:end center}
.sk h4{margin:0 0 6px;font-size:16px}.sk p{margin:0;color:#5d6373;line-height:1.5}
.sk-bone{border-radius:8px;background:linear-gradient(90deg,#eef0f4 30%,#f8f9fb 50%,#eef0f4 70%) 0 0/300% 100%;animation:sk-shine 1.3s linear infinite}
.sk-row{display:flex;justify-content:space-between;align-items:center;margin-top:14px}
.sk button{border:0;border-radius:9px;padding:8px 12px;background:#141821;color:#fff;font-weight:600;cursor:pointer}
.sk-in{animation:sk-fade .4s ease}
@keyframes sk-shine{to{background-position:-150% 0}}
@keyframes sk-fade{from{opacity:0;transform:translateY(4px)}}
@media (prefers-reduced-motion:reduce){.sk-bone{animation:none}}
`;

export default function SkeletonCard({ delay = 1600 }) {
  const [ready, setReady] = useState(false);
  const [round, setRound] = useState(0);
  useEffect(() => { setReady(false); const t = setTimeout(() => setReady(true), delay); return () => clearTimeout(t); }, [round, delay]);
  return (
    <div className="sk" aria-busy={!ready}>
      <style>{css}</style>
      {ready ? (
        <div className="sk-in">
          <div className="sk-img"><svg width="150" height="112" viewBox="0 0 150 112" aria-hidden="true"><path d="M0 104H150V112H0Z" fill="#b9a98e"/><path d="M104 40c26-6 34 34 2 40" fill="none" stroke="#a8512f" strokeWidth="10"/><path d="M38 24h70l-5 74c0 4-3 6-7 6H50c-4 0-7-2-7-6Z" fill="#bd6038"/><path d="M38 24h70l-1.600 24c-20 9-42-6-66 2Z" fill="#efe6d4"/></svg></div>
          <h4>반유약 머그</h4>
          <p>손으로 빚은 유약 머그. 350ml, 식기세척기 사용 가능.</p>
        </div>
      ) : (
        <div>
          <div className="sk-bone" style={{ height: 130, marginBottom: 14 }} />
          <div className="sk-bone" style={{ height: 16, width: '60%', marginBottom: 10 }} />
          <div className="sk-bone" style={{ height: 12, marginBottom: 7 }} />
          <div className="sk-bone" style={{ height: 12, width: '80%' }} />
        </div>
      )}
      <div className="sk-row"><span style={{ color: '#8b90a0' }}>{ready ? '불러옴' : '불러오는 중…'}</span><button onClick={() => setRound(r => r + 1)}>다시 불러오기</button></div>
    </div>
  );
}
