import { useEffect, useState } from 'react';

export const meta = { ko: '플립 카운트다운', en: 'Flip Countdown', group: '데이터', desc: '역 안내판처럼 숫자가 접혀 넘어가는 남은 시간 표시.' };

const css = `
.fc{display:flex;gap:14px;font:14px system-ui,sans-serif;color:#5d594e}
.fc-g{text-align:center}
.fc-n{display:flex;gap:4px;margin-bottom:8px}
.fd{position:relative;width:46px;height:66px;perspective:240px;font:700 44px/66px system-ui,sans-serif;font-variant-numeric:tabular-nums;color:#f5ecd8}
.fd span{position:absolute;left:0;right:0;height:33px;overflow:hidden;background:#2a2b27;text-align:center;backface-visibility:hidden}
.fd .t{top:0;border-radius:7px 7px 0 0}
.fd .b{bottom:0;border-radius:0 0 7px 7px;line-height:0;background:#31322d}
.fd .ft{transform-origin:bottom;animation:fd-t .28s ease-in both}
.fd .fb{transform-origin:top;animation:fd-b .28s .28s ease-out both}
.fd::after{content:'';position:absolute;left:0;right:0;top:32px;height:2px;background:#171814}
@keyframes fd-t{to{transform:rotateX(-90deg)}}
@keyframes fd-b{from{transform:rotateX(90deg)}}
@media (prefers-reduced-motion:reduce){.fd .ft,.fd .fb{animation:none;display:none}}
`;

function Digit({ value }) {
  const [now, setNow] = useState(value), [old, setOld] = useState(value);
  useEffect(() => { if (value !== now) { setOld(now); setNow(value); } }, [value]);
  return (
    <div className="fd">
      <span className="t">{now}</span><span className="b" key={'b' + old}>{old === now ? now : old}</span>
      {old !== now && <><span className="t ft" key={'t' + now}>{old}</span><span className="b fb" key={'f' + now} onAnimationEnd={() => setOld(now)}>{now}</span></>}
    </div>
  );
}

export default function FlipCounter({ seconds = 93784 }) {
  const [left, setLeft] = useState(seconds);
  useEffect(() => { const end = Date.now() + seconds * 1000, id = setInterval(() => setLeft(Math.max(0, Math.round((end - Date.now()) / 1000))), 1000); return () => clearInterval(id); }, [seconds]);
  const parts = [['일', Math.floor(left / 86400)], ['시간', Math.floor(left / 3600) % 24], ['분', Math.floor(left / 60) % 60], ['초', left % 60]];
  return (
    <div className="fc" role="timer" aria-label={parts.map(([k, v]) => v + k).join(' ') + ' 남음'}>
      <style>{css}</style>
      {parts.map(([k, v]) => <div className="fc-g" key={k} aria-hidden="true"><div className="fc-n">{[...String(v).padStart(2, '0')].map((d, i) => <Digit key={i} value={d} />)}</div>{k}</div>)}
    </div>
  );
}
