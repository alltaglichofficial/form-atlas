import { useRef, useState } from 'react';

export const meta = { ko: '밀어서 처리하는 목록', en: 'Swipe Actions List', group: '레이아웃', desc: '왼쪽으로 밀면 보관과 삭제 버튼이 나오는 메일 목록. 키보드 화살표로도 열려요.' };

const css = `
.sa{width:360px;margin:0;padding:0;list-style:none;border:1px solid #ddd6c7;border-radius:12px;overflow:hidden;background:#fbf8f1;font:14px/1.5 system-ui,sans-serif;color:#24251f}
.sa li{position:relative;overflow:hidden}
.sa li+li{border-top:1px solid #e8e1d2}
.sa-row{position:relative;padding:14px 16px;background:#fbf8f1;cursor:grab;touch-action:pan-y;user-select:none;transition:transform .3s cubic-bezier(.2,.9,.3,1)}
.sa-row.drag{transition:none;cursor:grabbing}
.sa-row:focus-visible{outline:2px solid #2b6662;outline-offset:-3px}
.sa-row b{display:flex;justify-content:space-between;font-weight:650}
.sa-row time{font-weight:400;color:#6f6a5d}
.sa-row p{margin:2px 0 0;color:#5d594e;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sa-act{position:absolute;inset:0 0 0 auto;display:flex}
.sa-act button{width:72px;border:0;color:#fff;background:#2f6660;font:600 14px system-ui,sans-serif;cursor:pointer}
.sa-act button+button{background:#b5402d}
.sa-act button:focus-visible{outline:2px solid #fff;outline-offset:-5px}
.sa-empty{padding:32px;text-align:center;color:#5d594e}
.sa-empty button{border:0;background:none;color:#2b6662;font:600 14px system-ui,sans-serif;text-decoration:underline;cursor:pointer}
`;
const mails = [
  { id: 1, from: '한결 도예', time: '오전 9:12', text: '주문하신 찻잔 두 점이 가마에서 나왔어요.' },
  { id: 2, from: '숲길 책방', time: '어제', text: '이번 달 읽기 모임은 목요일 저녁 7시예요.' },
  { id: 3, from: '바다 수영장', time: '월요일', text: '겨울 새벽반 자리가 하나 비었습니다.' },
];
const OPEN = -144;

export default function SwipeAction({ items = mails, onAction }) {
  const [list, setList] = useState(items);
  const [open, setOpen] = useState(null);
  const [drag, setDrag] = useState(null);
  const start = useRef(0);
  const act = (kind, m) => { setList(l => l.filter(x => x !== m)); setOpen(null); onAction?.(kind, m); };
  const end = () => { if (drag) { setOpen(drag.x < OPEN / 2 ? drag.id : null); setDrag(null); } };
  if (!list.length) return <div className="sa sa-empty"><style>{css}</style>모두 정리했어요 <button type="button" onClick={() => setList(items)}>되돌리기</button></div>;
  return (
    <ul className="sa">
      <style>{css}</style>
      {list.map(m => {
        const x = drag?.id === m.id ? drag.x : open === m.id ? OPEN : 0;
        return (
          <li key={m.id}>
            <div className="sa-act">{['보관', '삭제'].map(k => <button key={k} type="button" tabIndex={open === m.id ? 0 : -1} aria-label={m.from + ' ' + k} onClick={() => act(k, m)}>{k}</button>)}</div>
            <div className={'sa-row' + (drag?.id === m.id ? ' drag' : '')} style={{ transform: `translateX(${x}px)` }} tabIndex={0}
              onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); start.current = e.clientX - (open === m.id ? OPEN : 0); setDrag({ id: m.id, x }); }}
              onPointerMove={e => { if (drag?.id === m.id) setDrag({ id: m.id, x: Math.max(OPEN - 24, Math.min(0, e.clientX - start.current)) }); }} onPointerUp={end} onPointerCancel={end}
              onKeyDown={e => { if (e.key === 'ArrowLeft') setOpen(m.id); if (e.key === 'ArrowRight' || e.key === 'Escape') setOpen(null); }}>
              <b>{m.from}<time>{m.time}</time></b><p>{m.text}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
