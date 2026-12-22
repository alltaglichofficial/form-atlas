import { useId, useState } from 'react';

export const meta = { ko: '툴팁', en: 'Tooltip', group: '피드백', desc: '마우스와 키보드 포커스 모두에 반응하고, 위·아래·좌·우 방향을 고를 수 있는 툴팁.' };

const css = `
.tt{position:relative;display:inline-flex}
.tt-tip{position:absolute;z-index:5;white-space:nowrap;padding:8px 11px;border-radius:9px;background:#141821;color:#fff;font:500 13px system-ui,sans-serif;pointer-events:none;
  opacity:0;transition:opacity .18s,transform .25s cubic-bezier(.2,1.4,.4,1)}
.tt-tip::after{content:'';position:absolute;width:8px;height:8px;background:inherit;transform:rotate(45deg)}
.tt[data-show=true] .tt-tip{opacity:1;transform:none!important}
.tt-top{bottom:calc(100% + 10px);left:50%;translate:-50% 0;transform:translateY(6px)}.tt-top::after{left:calc(50% - 4px);bottom:-4px}
.tt-bottom{top:calc(100% + 10px);left:50%;translate:-50% 0;transform:translateY(-6px)}.tt-bottom::after{left:calc(50% - 4px);top:-4px}
.tt-left{right:calc(100% + 10px);top:50%;translate:0 -50%;transform:translateX(6px)}.tt-left::after{top:calc(50% - 4px);right:-4px}
.tt-right{left:calc(100% + 10px);top:50%;translate:0 -50%;transform:translateX(-6px)}.tt-right::after{top:calc(50% - 4px);left:-4px}
.tt-demo{display:flex;gap:12px;flex-wrap:wrap;justify-content:center;padding:40px 10px}
.tt-demo button{border:1px solid #dfe2e8;background:#fff;border-radius:10px;padding:10px 14px;font:600 14px system-ui,sans-serif;cursor:pointer}
`;

export function Tooltip({ text, side = 'top', children }) {
  const [show, setShow] = useState(false);
  const id = useId();
  return (
    <span className="tt" data-show={show} onPointerEnter={() => setShow(true)} onPointerLeave={() => setShow(false)} onFocus={() => setShow(true)} onBlur={() => setShow(false)}
      onKeyDown={e => e.key === 'Escape' && setShow(false)} aria-describedby={id}>
      {children}
      <span role="tooltip" id={id} className={'tt-tip tt-' + side}>{text}</span>
    </span>
  );
}

export default function TooltipDemo() {
  return (
    <div className="tt-demo">
      <style>{css}</style>
      {['top', 'bottom', 'left', 'right'].map(s => <Tooltip key={s} side={s} text={`${s} 방향 툴팁`}><button>{s}</button></Tooltip>)}
    </div>
  );
}
