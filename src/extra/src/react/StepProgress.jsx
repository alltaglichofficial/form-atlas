import { useState } from 'react';

export const meta = { ko: '단계 표시', en: 'Step Progress', group: '내비게이션', desc: '주문·가입처럼 순서가 있는 화면의 진행 표시. 지나온 단계는 눌러서 되돌아갈 수 있어요.' };

const css = `
.sp{width:380px;font:14px system-ui,sans-serif;color:#1b1e27;text-align:center}
.sp ol{list-style:none;display:flex;margin:0;padding:0}
.sp li{flex:1;position:relative}
.sp li+li:before,.sp li+li:after{content:'';position:absolute;top:17px;right:calc(50% + 22px);width:calc(100% - 44px);height:3px;border-radius:3px;background:#dfe3ec}
.sp li+li:after{background:#2449e8;transform:scaleX(0);transform-origin:left;transition:transform .4s}
.sp li.on:after,.sp li.now:after{transform:none!important}
.sp li button{position:relative;z-index:1;width:36px;height:36px;border:2px solid #d3d8e3;border-radius:50%;background:#fff;color:#6b7183;font:700 14px system-ui,sans-serif;transition:.3s}
.sp li button:enabled{cursor:pointer}
.sp li.on button{background:#2449e8;border-color:#2449e8;color:#fff}
.sp li.now button{border-color:#2449e8;color:#2449e8;box-shadow:0 0 0 5px #2449e822}
.sp li span{display:block;margin-top:9px;color:#6b7183}
.sp li.now span{color:#1b1e27;font-weight:700}
.sp-nav{display:flex;justify-content:center;gap:8px;margin-top:22px}
.sp-nav button{padding:10px 18px;border-radius:11px;border:1px solid #d9dde6;background:#fff;color:#1b1e27;font:600 14px system-ui,sans-serif;cursor:pointer}
.sp-nav button:last-child{background:#141821;border-color:#141821;color:#fff}
.sp-nav button:disabled{opacity:.4;cursor:default}
`;

export default function StepProgress({ steps = ['장바구니', '배송지', '결제', '완료'], start = 1, onChange }) {
  const [now, setNow] = useState(start);
  const go = i => { setNow(i); onChange?.(i); };
  const end = now === steps.length - 1;
  return (
    <div className="sp">
      <style>{css}</style>
      <ol>
        {steps.map((name, i) => {
          const done = i < now || (end && i === now);
          return (
            <li key={name} className={done ? 'on' : i === now ? 'now' : ''} aria-current={i === now ? 'step' : undefined}>
              <button disabled={i >= now} onClick={() => go(i)} aria-label={name + (done ? ' 완료' : '')}>{done ? '✓' : i + 1}</button>
              <span>{name}</span>
            </li>
          );
        })}
      </ol>
      <div className="sp-nav">
        <button disabled={!now} onClick={() => go(now - 1)}>이전</button>
        <button onClick={() => go(end ? 0 : now + 1)}>{end ? '처음부터' : '다음'}</button>
      </div>
    </div>
  );
}
