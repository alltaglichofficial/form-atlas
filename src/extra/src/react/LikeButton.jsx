import { useState } from 'react';

export const meta = { ko: '좋아요 버스트', en: 'Like Burst', group: '버튼', desc: '누르면 하트가 튀어 오르고 작은 입자가 퍼지는 좋아요 버튼.' };

const css = `
.lk{position:relative;display:inline-flex;align-items:center;gap:10px;border:1px solid #e3e5ea;background:#fff;border-radius:999px;padding:10px 18px 10px 14px;font:600 15px system-ui,sans-serif;color:#2b2f3a;cursor:pointer}
.lk svg{width:26px;height:26px;fill:none;stroke:#8b90a0;stroke-width:2;transition:fill .2s,stroke .2s}
.lk[aria-pressed=true] svg{fill:#ff3b6b;stroke:#ff3b6b;animation:lk-pop .45s cubic-bezier(.2,1.8,.4,1)}
.lk-dot{position:absolute;left:27px;top:50%;width:6px;height:6px;margin:-3px;border-radius:50%;background:var(--c);opacity:0;pointer-events:none}
.lk[aria-pressed=true] .lk-dot{animation:lk-fly .6s ease-out forwards}
.lk-n{font-variant-numeric:tabular-nums}
@keyframes lk-pop{0%{transform:scale(.6)}60%{transform:scale(1.25)}100%{transform:scale(1)}}
@keyframes lk-fly{0%{opacity:1;transform:rotate(var(--a)) translateY(0)}100%{opacity:0;transform:rotate(var(--a)) translateY(-28px) scale(.4)}}
@media (prefers-reduced-motion:reduce){.lk svg,.lk-dot{animation:none!important}}
`;
const colors = ['#ff3b6b', '#ffb020', '#2b6662', '#21c48d', '#b07824', '#ff7a3d'];

export default function LikeButton({ initial = 128 }) {
  const [liked, setLiked] = useState(false);
  return (
    <button className="lk" aria-pressed={liked} onClick={() => setLiked(v => !v)} key={String(liked)}>
      <style>{css}</style>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" /></svg>
      {colors.concat(colors).map((c, i) => <i key={i} className="lk-dot" style={{ '--c': c, '--a': i * 30 + 'deg' }} />)}
      <span className="lk-n">{(initial + (liked ? 1 : 0)).toLocaleString()}</span>
    </button>
  );
}
