import { useId, useState } from 'react';

export const meta = { ko: '아코디언', en: 'Accordion', group: '레이아웃', desc: '높이를 계산하지 않고 grid 트릭으로 부드럽게 열리고 닫히는 FAQ.' };

const css = `
.acc{width:min(420px,100%);border-radius:16px;background:#fff;border:1px solid #e6e8ee;overflow:hidden;font:15px system-ui,sans-serif;color:#1b1e27;text-align:left}
.acc-item+.acc-item{border-top:1px solid #eef0f4}
.acc button{all:unset;box-sizing:border-box;width:100%;display:flex;justify-content:space-between;align-items:center;gap:12px;padding:16px 18px;font-weight:600;cursor:pointer}
.acc button:focus-visible{outline:2px solid #2b6662;outline-offset:-2px}
.acc i{width:10px;height:10px;border-right:2px solid #8b90a0;border-bottom:2px solid #8b90a0;transform:rotate(45deg);transition:transform .3s}
.acc [aria-expanded=true] i{transform:rotate(225deg)}
.acc-panel{display:grid;grid-template-rows:0fr;transition:grid-template-rows .35s ease}
.acc-panel[data-open=true]{grid-template-rows:1fr}
.acc-panel>div{overflow:hidden}
.acc-panel p{margin:0;padding:0 18px 16px;color:#5d6373;line-height:1.6}
@media (prefers-reduced-motion:reduce){.acc-panel,.acc i{transition:none}}
`;
const sample = [
  ['배송은 얼마나 걸리나요?', '평일 오후 2시 전 주문은 당일 출고되고, 보통 1~2일 안에 도착해요.'],
  ['교환·반품이 가능한가요?', '받은 날로부터 7일 안에 마이페이지에서 신청할 수 있어요.'],
  ['해외 배송도 하나요?', '아시아·북미·유럽 40개국으로 배송해요. 관부가세는 받는 분 부담이에요.'],
];

export default function Accordion({ items = sample, multiple = false }) {
  const [open, setOpen] = useState([0]);
  const base = useId();
  const toggle = i => setOpen(o => (o.includes(i) ? o.filter(x => x !== i) : multiple ? [...o, i] : [i]));
  return (
    <div className="acc">
      <style>{css}</style>
      {items.map(([q, a], i) => (
        <div className="acc-item" key={q}>
          <button aria-expanded={open.includes(i)} aria-controls={base + i} onClick={() => toggle(i)}>{q}<i aria-hidden="true" /></button>
          <div className="acc-panel" id={base + i} data-open={open.includes(i)} role="region"><div><p>{a}</p></div></div>
        </div>
      ))}
    </div>
  );
}
