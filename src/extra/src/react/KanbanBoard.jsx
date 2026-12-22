import { useRef, useState } from 'react';

export const meta = { ko: '칸반 보드', en: 'Kanban Board', group: '레이아웃', desc: '카드를 끌어 다른 칸으로 옮기는 할 일 보드. 키보드 ← → 로도 옮길 수 있어요.' };

const css = `
.kb{display:grid;grid-template-columns:repeat(3,128px);gap:9px;font:13px system-ui,sans-serif;color:#1b1e27;user-select:none}
.kb-col{min-height:230px;padding:9px;border-radius:16px;background:#eceff5;transition:.2s}
.kb-col.over{background:#dbe3ff;box-shadow:inset 0 0 0 2px #2449e8}
.kb-col h5{display:flex;justify-content:space-between;margin:2px 4px 9px;font-size:13px}
.kb-col h5 span{color:#6b7183}
.kb-card{position:relative;margin-bottom:7px;padding:11px;border-radius:12px;background:#fff;box-shadow:0 1px 3px #0002;cursor:grab;touch-action:none;line-height:1.35}
.kb-card:before{content:'';display:block;width:26px;height:4px;border-radius:4px;background:var(--c);margin-bottom:8px}
.kb-card:focus-visible{outline:2px solid #2449e8}
.kb-card.drag{z-index:5;cursor:grabbing;box-shadow:0 16px 28px -10px #0006;rotate:3deg;pointer-events:none}
`;
const start = [
  { id: 1, col: 0, text: '표지 시안 3개', c: '#ff7a55' }, { id: 2, col: 0, text: '사진 고르기', c: '#f0b429' }, { id: 3, col: 1, text: '색상표 정리', c: '#2449e8' },
  { id: 4, col: 1, text: '문구 다듬기', c: '#a24bf0' }, { id: 5, col: 2, text: '격자 만들기', c: '#1fb978' },
];

export default function KanbanBoard({ columns = ['할 일', '진행 중', '완료'], cards = start, onChange }) {
  const [list, setList] = useState(cards);
  const [drag, setDrag] = useState(null); // { id, x, y, over }
  const from = useRef(null), board = useRef(null);
  const put = (id, col) => { const next = [...list.filter(c => c.id !== id), { ...list.find(c => c.id === id), col }]; setList(next); onChange?.(next); };
  const down = (e, id) => { from.current = [e.clientX, e.clientY]; e.currentTarget.setPointerCapture(e.pointerId); setDrag({ id, x: 0, y: 0, over: -1 }); };
  const move = e => {
    if (!drag) return;
    const k = board.current.offsetWidth / board.current.getBoundingClientRect().width;
    const over = [...board.current.querySelectorAll('.kb-col')].findIndex(n => { const r = n.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right; });
    setDrag({ ...drag, x: (e.clientX - from.current[0]) * k, y: (e.clientY - from.current[1]) * k, over });
  };
  const up = () => { if (drag && drag.over >= 0 && drag.over !== list.find(c => c.id === drag.id).col) put(drag.id, drag.over); setDrag(null); };
  return (
    <div className="kb" ref={board}>
      <style>{css}</style>
      {columns.map((name, i) => (
        <section key={name} className={'kb-col' + (drag?.over === i ? ' over' : '')} aria-label={name}>
          <h5>{name}<span>{list.filter(c => c.col === i).length}</span></h5>
          {list.filter(c => c.col === i).map(c => (
            <div key={c.id} tabIndex={0} role="button" aria-label={c.text + ', ' + name + '. 좌우 화살표로 옮기기'} className={'kb-card' + (drag?.id === c.id ? ' drag' : '')}
              style={{ '--c': c.c, transform: drag?.id === c.id ? `translate(${drag.x}px,${drag.y}px)` : undefined }}
              onPointerDown={e => down(e, c.id)} onPointerMove={move} onPointerUp={up} onPointerCancel={() => setDrag(null)}
              onKeyDown={e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d && columns[i + d]) { e.preventDefault(); put(c.id, i + d); } }}>{c.text}</div>
          ))}
        </section>
      ))}
    </div>
  );
}
