import { useRef, useState } from 'react';

export const meta = { ko: '바텀 시트', en: 'Bottom Sheet', group: '레이아웃', desc: '아래에서 올라오는 모바일 시트. 손잡이를 끌어내리면 닫히고, 뒤 화면은 살짝 물러나요.' };

const css = `
.bs{position:relative;width:260px;height:400px;overflow:hidden;border-radius:34px;background:#0c0e14;box-shadow:0 20px 50px -20px #0009,0 0 0 7px #15171d;font:14px system-ui,sans-serif;color:#1b1e27}
.bs-page{position:absolute;inset:0;padding:26px 20px;box-sizing:border-box;border-radius:28px;background:linear-gradient(170deg,#dfe7ff,#f7f2ff);transition:transform .45s cubic-bezier(.2,.9,.25,1),filter .45s}
.bs.open .bs-page{transform:scale(.92) translateY(10px);filter:brightness(.72)}
.bs-page h4{margin:0 0 6px;font-size:22px}
.bs-page p{margin:0 0 18px;color:#535a6d}
.bs button{font:600 14px system-ui,sans-serif;cursor:pointer}
.bs-go{border:0;border-radius:13px;padding:13px 18px;background:#141821;color:#fff}
.bs-dim{position:absolute;inset:0;border:0;background:none;padding:0}
.bs-sheet{position:absolute;left:0;right:0;bottom:0;padding:0 16px 18px;border-radius:26px 26px 0 0;background:#fff;transform:translateY(var(--y));visibility:hidden;transition:transform .45s cubic-bezier(.2,.9,.25,1),visibility .45s}
.bs.open .bs-sheet{visibility:visible}
.bs-sheet.drag{transition:none}
.bs-grip{display:block;width:100%;height:30px;border:0;background:none;touch-action:none;cursor:grab!important}
.bs-grip:before{content:'';display:block;width:42px;height:5px;margin:auto;border-radius:5px;background:#c9ced9}
.bs-sheet .row{display:block;width:100%;text-align:left;border:0;border-radius:13px;background:#f3f5f9;color:inherit;padding:13px 14px;margin-top:7px}
.bs-sheet .row:hover{background:#e8ecf6}
@media (prefers-reduced-motion:reduce){.bs-page,.bs-sheet{transition:none}}
`;

export default function BottomSheet({ options = ['링크 복사', '친구에게 보내기', '이미지로 저장'], onPick }) {
  const [open, setOpen] = useState(true);
  const [y, setY] = useState(0);
  const start = useRef(null), root = useRef(null);
  const close = v => { setOpen(false); if (v) onPick?.(v); };
  const move = e => { if (start.current == null) return; const k = root.current.offsetHeight / root.current.getBoundingClientRect().height; setY(Math.max(0, (e.clientY - start.current) * k)); };
  const end = () => { if (start.current == null) return; start.current = null; if (y > 70) close(); setY(0); };
  return (
    <div className={'bs' + (open ? ' open' : '')} ref={root}>
      <style>{css}</style>
      <div className="bs-page"><h4>여름 기록</h4><p>사진 24장 · 3일 전</p><button className="bs-go" onClick={() => setOpen(true)}>공유하기</button></div>
      {open && <button className="bs-dim" aria-label="닫기" onClick={() => close()} />}
      <div className={'bs-sheet' + (y ? ' drag' : '')} role="dialog" aria-label="공유" style={{ '--y': open ? y + 'px' : '105%' }}>
        <button className="bs-grip" aria-label="끌어내려 닫기" onPointerDown={e => { start.current = e.clientY; e.currentTarget.setPointerCapture(e.pointerId); }} onPointerMove={move} onPointerUp={end} onPointerCancel={end}
          onKeyDown={e => { if (e.key === 'ArrowDown' || e.key === 'Enter') close(); }} />
        <b>공유하기</b>
        {options.map(o => <button key={o} className="row" onClick={() => close(o)}>{o}</button>)}
      </div>
    </div>
  );
}
