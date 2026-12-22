import { useId, useState } from 'react';

export const meta = { ko: '글라스 스위치', en: 'Glass Toggle', group: '입력', desc: '스프링처럼 늘어났다 돌아오는 손잡이와 유리 질감 트랙의 스위치.' };

const css = `
.gt{display:inline-flex;align-items:center;gap:14px;font:500 15px system-ui,sans-serif;color:inherit;cursor:pointer;user-select:none}
.gt input{position:absolute;opacity:0;pointer-events:none}
.gt-track{position:relative;width:64px;height:36px;border-radius:99px;background:linear-gradient(#d9dde6,#eef0f4);box-shadow:inset 0 2px 5px #0002,inset 0 -1px 0 #fff;transition:background .35s}
.gt-knob{position:absolute;top:3px;left:3px;width:30px;height:30px;border-radius:99px;background:linear-gradient(#fff,#f1f3f7);box-shadow:0 3px 8px #0003,inset 0 1px 0 #fff;
  transition:left .45s cubic-bezier(.3,1.6,.4,1),width .2s}
.gt:active .gt-knob{width:38px}
.gt input:checked+.gt-track{background:linear-gradient(#3a63ff,#2449e8);box-shadow:inset 0 2px 6px #0004,0 0 18px #2449e855}
.gt input:checked+.gt-track .gt-knob{left:calc(100% - 33px)}
.gt input:focus-visible+.gt-track{outline:3px solid #9db0ff;outline-offset:3px}
@media (prefers-reduced-motion:reduce){.gt-knob,.gt-track{transition:none}}
`;

export default function GlassToggle({ label = '알림 받기', defaultChecked = true, onChange }) {
  const [on, setOn] = useState(defaultChecked);
  const id = useId();
  return (
    <label className="gt" htmlFor={id}>
      <style>{css}</style>
      <input id={id} type="checkbox" role="switch" checked={on} onChange={e => { setOn(e.target.checked); onChange?.(e.target.checked); }} />
      <span className="gt-track"><span className="gt-knob" /></span>
      {label}
    </label>
  );
}
