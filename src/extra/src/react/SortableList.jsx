import { useRef, useState } from 'react';

export const meta = { ko: '순서 바꾸는 목록', en: 'Sortable List', group: '레이아웃', desc: '손잡이를 끌어 순서를 바꾸는 목록. 다른 줄이 자리를 비켜 주고, 화살표 키로도 옮길 수 있어요.' };

const css = `
.so{position:relative;width:340px;margin:0;padding:0;list-style:none;font:500 15px system-ui,sans-serif;color:#24251f;user-select:none}
.so li{display:flex;align-items:center;gap:12px;height:52px;margin-bottom:8px;padding:0 14px 0 6px;box-sizing:border-box;border:1px solid #ddd6c7;border-radius:10px;background:#fbf8f1;transition:transform .22s cubic-bezier(.2,.9,.3,1)}
.so li.on{position:relative;z-index:2;transition:none;border-color:#2f6660;box-shadow:0 10px 18px -12px #24251f80}
.so button{width:36px;height:36px;padding:0;border:0;border-radius:8px;background:none;cursor:grab;touch-action:none}
.so button:active{cursor:grabbing}
.so button:focus-visible{outline:2px solid #2b6662}
.so svg{display:block;margin:auto;width:16px;height:16px;fill:#8d877a}
.so span{flex:1}
.so em{font-style:normal;font-weight:400;color:#6f6a5d;font-variant-numeric:tabular-nums}
@media (prefers-reduced-motion:reduce){.so li{transition:none}}
`;
const ROW = 60;
const first = [['준비 운동', '10분'], ['자유형 발차기', '15분'], ['배영 드릴', '20분'], ['인터벌 50m', '25분'], ['정리 운동', '10분']].map(([name, time]) => ({ name, time }));

export default function SortableList({ items = first, onChange }) {
  const [list, setList] = useState(items);
  const [drag, setDrag] = useState(null); // { from, dy }
  const y0 = useRef(0), scale = useRef(1), box = useRef(null);
  const place = (from, to) => { const next = [...list], [it] = next.splice(from, 1); next.splice(to, 0, it); setList(next); onChange?.(next); };
  const to = drag ? Math.max(0, Math.min(list.length - 1, drag.from + Math.round(drag.dy / ROW))) : -1;
  const shift = i => !drag ? 0 : i === drag.from ? drag.dy : i > drag.from && i <= to ? -ROW : i < drag.from && i >= to ? ROW : 0;
  const end = () => { if (drag) { if (to !== drag.from) place(drag.from, to); setDrag(null); } };
  const key = i => e => { const d = { ArrowUp: -1, ArrowDown: 1 }[e.key], n = i + d; if (!d) return; e.preventDefault(); if (n < 0 || n >= list.length) return; place(i, n); requestAnimationFrame(() => box.current.children[n].querySelector('button').focus()); };
  return (
    <>
      <style>{css}</style>
      <ol className="so" ref={box}>
        {list.map((it, i) => (
          <li key={it.name} className={drag?.from === i ? 'on' : ''} style={{ transform: `translateY(${shift(i)}px)`, transition: drag ? undefined : 'none' }}>
            <button type="button" aria-label={`${it.name}, ${i + 1}번째. 위아래 화살표로 옮기기`} onKeyDown={key(i)}
              onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); y0.current = e.clientY; scale.current = box.current.offsetHeight / box.current.getBoundingClientRect().height; setDrag({ from: i, dy: 0 }); }}
              onPointerMove={e => { if (drag) setDrag({ from: i, dy: (e.clientY - y0.current) * scale.current }); }} onPointerUp={end} onPointerCancel={() => setDrag(null)}>
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2h3v3H4zM9 2h3v3H9zM4 6.5h3v3H4zM9 6.5h3v3H9zM4 11h3v3H4zM9 11h3v3H9z" /></svg>
            </button>
            <span>{it.name}</span><em>{it.time}</em>
          </li>
        ))}
      </ol>
    </>
  );
}
