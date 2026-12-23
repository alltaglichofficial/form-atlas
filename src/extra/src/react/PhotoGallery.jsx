import { useEffect, useRef, useState } from 'react';

export const meta = { ko: '확대 보기 갤러리', en: 'Lightbox Gallery', group: '레이아웃', desc: '작은 그림을 누르면 그 자리에서 커지며 열리는 갤러리. 화살표 키로 넘기고 Esc로 닫아요.' };

const css = `
.pg{position:relative;width:360px;height:300px;overflow:hidden;border-radius:12px;font:14px system-ui,sans-serif}
.pg-grid{display:grid;grid-template-columns:repeat(3,1fr);grid-auto-rows:146px;gap:8px}
.pg-grid button{padding:0;border:0;border-radius:8px;overflow:hidden;cursor:zoom-in;background:#ddd6c7}
.pg-grid button:first-child{grid-column:span 2}
.pg svg{display:block;width:100%;height:100%}
.pg button:focus-visible{outline:3px solid #c4532f;outline-offset:-3px}
.pg-big{position:absolute;inset:0;display:flex;flex-direction:column;background:#1f201c;color:#f3ecdc;animation:pg .3s cubic-bezier(.2,.9,.3,1)}
.pg-big svg{flex:1;min-height:0}
.pg-bar{display:flex;align-items:center;gap:6px;padding:8px 8px 8px 14px}
.pg-bar span{margin-right:auto}
.pg-bar button{height:36px;min-width:36px;padding:0 10px;border:1px solid #5a5a50;border-radius:8px;background:none;color:inherit;font:600 14px system-ui,sans-serif;cursor:pointer}
@keyframes pg{from{clip-path:var(--from);opacity:.6}to{clip-path:inset(0 round 12px)}}
@media (prefers-reduced-motion:reduce){.pg-big{animation:none}}
`;
// 예시 그림. 실제로는 <img src="…" /> 를 넣으면 됩니다
const art = [
  ['산등성이', <><path d="M0 0H240V160H0Z" fill="#e9c99a" /><circle cx="176" cy="48" r="20" fill="#d9623a" /><path d="M0 96L46 62L92 92L140 50L196 92L240 70V160H0Z" fill="#6f8f86" /><path d="M0 124L60 92L118 126L176 96L240 122V160H0Z" fill="#2c574f" /></>],
  ['감 세 알', <><path d="M0 0H240V160H0Z" fill="#e8dfcb" /><path d="M0 112H240V160H0Z" fill="#b98b5c" /><g fill="#dd6f2c"><ellipse cx="72" cy="104" rx="32" ry="27" /><ellipse cx="136" cy="106" rx="34" ry="28" /><ellipse cx="106" cy="66" rx="30" ry="25" /></g><g fill="#4a5a34"><path d="M58 80l14-6 14 6-14 6ZM122 82l14-6 14 6-14 6ZM93 45l13-6 13 6-13 6Z" /></g></>],
  ['밤바다', <><path d="M0 0H240V160H0Z" fill="#1f3445" /><circle cx="120" cy="50" r="24" fill="#f0e2bd" /><path d="M0 92H240V160H0Z" fill="#16262f" /><path d="M96 100H144M104 110H136M90 120H150M108 130H132M100 142H140" stroke="#f0e2bd" strokeWidth="3" strokeLinecap="round" /></>],
  ['선인장', <><path d="M0 0H240V160H0Z" fill="#d98f6a" /><path d="M104 130V52a16 16 0 0 1 32 0V130Z" fill="#35604a" /><path d="M104 96H88a10 10 0 0 1-10-10V70M136 84h16a10 10 0 0 0 10-10V58" stroke="#35604a" strokeWidth="14" fill="none" strokeLinecap="round" /><path d="M88 120h64l-8 34H96Z" fill="#7a3422" /></>],
  ['우산', <><path d="M0 0H240V160H0Z" fill="#b9c9c6" /><path d="M48 92a72 64 0 0 1 144 0Z" fill="#c4452f" /><path d="M96 92q24-52 24-64q0 12 24 64Z" fill="#efe0c0" /><path d="M120 92V136a10 10 0 0 0 20 0" stroke="#3a2a20" strokeWidth="5" fill="none" strokeLinecap="round" /></>],
];
const Pic = ({ i }) => <svg viewBox="0 0 240 160" preserveAspectRatio="xMidYMid slice" role="img" aria-label={art[i][0]}>{art[i][1]}</svg>;

export default function PhotoGallery() {
  const [open, setOpen] = useState(-1);
  const [from, setFrom] = useState('inset(0)');
  const box = useRef(null), close = useRef(null), last = useRef(0);
  const show = (i, e) => { const a = box.current.getBoundingClientRect(), b = e.currentTarget.getBoundingClientRect(), k = box.current.offsetWidth / a.width; setFrom(`inset(${(b.top - a.top) * k}px ${(a.right - b.right) * k}px ${(a.bottom - b.bottom) * k}px ${(b.left - a.left) * k}px round 8px)`); last.current = i; setOpen(i); };
  const hide = () => { setOpen(-1); requestAnimationFrame(() => box.current.querySelectorAll('.pg-grid button')[last.current].focus()); };
  const step = d => setOpen(o => (o + d + art.length) % art.length);
  useEffect(() => { if (open >= 0) close.current.focus(); }, [open >= 0]);
  return (
    <div className="pg" ref={box}>
      <style>{css}</style>
      <div className="pg-grid" inert={open >= 0 ? true : undefined}>{art.map(([t], i) => <button key={t} type="button" aria-label={t + ' 크게 보기'} onClick={e => show(i, e)}><Pic i={i} /></button>)}</div>
      {open >= 0 && (
        <div className="pg-big" role="dialog" aria-label={art[open][0]} style={{ '--from': from }} onKeyDown={e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); hide(); } if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); }}>
          <Pic i={open} />
          <div className="pg-bar"><span>{art[open][0]} · {open + 1}/{art.length}</span><button type="button" onClick={() => step(-1)}>이전</button><button type="button" onClick={() => step(1)}>다음</button><button type="button" ref={close} onClick={hide}>닫기</button></div>
        </div>
      )}
    </div>
  );
}
