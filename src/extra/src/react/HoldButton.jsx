import { useRef, useState } from 'react';

export const meta = { ko: '길게 눌러 확인', en: 'Hold to Confirm', group: '버튼', desc: '삭제처럼 되돌리기 어려운 동작에 쓰는 버튼. 꾹 누르는 동안 색이 차올라요.' };

const css = `
.hb{position:relative;overflow:hidden;min-width:220px;height:52px;padding:0 24px;border:1px solid #b5402d;border-radius:10px;background:#fbf3ea;color:#a33621;font:600 16px system-ui,sans-serif;cursor:pointer;touch-action:none;user-select:none}
.hb i{position:absolute;inset:0;background:#b5402d;transform:scaleX(0);transform-origin:left;transition:transform .25s ease-out}
.hb.down i{transform:scaleX(1);transition:transform var(--ms) linear}
.hb span{position:relative;transition:color .2s}
.hb.down span,.hb.done span{color:#fff}
.hb.done{border-color:#2f6660;cursor:default}
.hb.done i{background:#2f6660;transform:none;transition:none}
.hb:focus-visible{outline:2px solid #24251f;outline-offset:3px}
@media (prefers-reduced-motion:reduce){.hb i{transition:none}}
`;

export default function HoldButton({ label = '길게 눌러 삭제', doneLabel = '삭제했어요', ms = 1200, onConfirm }) {
  const [state, setState] = useState('');
  const timer = useRef(0);
  const start = () => { if (state) return; setState('down'); timer.current = setTimeout(() => { setState('done'); onConfirm?.(); setTimeout(() => setState(''), 1800); }, ms); };
  const stop = () => { if (state === 'down') { clearTimeout(timer.current); setState(''); } };
  return (
    <>
      <style>{css}</style>
      <button type="button" className={'hb ' + state} style={{ '--ms': ms + 'ms' }} onPointerDown={start} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop} onContextMenu={e => e.preventDefault()}
        onKeyDown={e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); start(); } }} onKeyUp={stop} onBlur={stop}>
        <i /><span aria-live="polite">{state === 'done' ? doneLabel : label}</span>
      </button>
    </>
  );
}
