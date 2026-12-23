import { useState } from 'react';

export const meta = { ko: '반응 버튼', en: 'Reaction Bar', group: '버튼', desc: '글 아래에 붙이는 반응 네 가지. 누르면 그림이 튀어 오르고 숫자가 굴러가요.' };

const css = `
.rb{display:flex;gap:8px;font:600 15px system-ui,sans-serif}
.rb button{display:flex;align-items:center;gap:8px;height:44px;padding:0 14px 0 10px;border:1px solid #d6cebd;border-radius:22px;background:#fbf8f1;color:#4d4a40;font:inherit;cursor:pointer;transition:background .2s,border-color .2s}
.rb button:hover{background:#f1ead9}
.rb button[aria-pressed=true]{background:#f6e0cf;border-color:#c4532f;color:#8f3418}
.rb button:focus-visible{outline:2px solid #2b6662;outline-offset:2px}
.rb svg{width:26px;height:26px;overflow:visible}
.rb .pop svg{animation:rb .5s cubic-bezier(.3,1.7,.5,1)}
.rb-n{height:20px;overflow:hidden;line-height:20px;font-variant-numeric:tabular-nums}
.rb-n span{display:block;transition:transform .3s cubic-bezier(.2,.9,.3,1)}
@keyframes rb{30%{transform:translateY(-12px) rotate(-14deg) scale(1.25)}60%{transform:rotate(8deg)}}
@media (prefers-reduced-motion:reduce){.rb .pop svg{animation:none}.rb-n span{transition:none}}
`;
const face = <path d="M13 2a11 11 0 1 0 0 22a11 11 0 1 0 0-22Z" fill="#eeb63c" />;
const icons = {
  좋아요: <path d="M13 23C5 17 2 13 2 8.6A5.9 5.9 0 0 1 13 5.6 5.9 5.9 0 0 1 24 8.6C24 13 21 17 13 23Z" fill="#c4372a" />,
  웃겨요: <>{face}<path d="M6.5 10.5l3 1.4-3 1.5M19.5 10.5l-3 1.4 3 1.5" fill="none" stroke="#3a2a18" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /><path d="M7 15h12a6 6 0 0 1-12 0Z" fill="#7a2a1c" /></>,
  놀라워요: <>{face}<circle cx="9" cy="10.5" r="1.7" fill="#3a2a18" /><circle cx="17" cy="10.5" r="1.7" fill="#3a2a18" /><ellipse cx="13" cy="17.5" rx="2.6" ry="3.4" fill="#7a2a1c" /></>,
  박수: <><path d="M8 24c-4-1-6-5-5-9l2-6c.6-1.6 2.8-1 2.5.8L7 13l5-8.4c1-1.6 3.2-.4 2.4 1.3L18 4.6c1.4-1 2.9.7 1.8 2l1.4.2c1.5.2 1.6 2 .4 2.7 1.3.3 1.3 2 .2 2.7 1 .5.8 2-.2 2.6L15 22c-2 1.8-4.5 2.5-7 2Z" fill="#e2a86c" /><path d="M12 14l5-7M14 16.5l5.5-6.5" stroke="#a86a34" strokeWidth="1.3" strokeLinecap="round" /></>,
};

export default function ReactionBar({ counts = { 좋아요: 128, 웃겨요: 34, 놀라워요: 9, 박수: 57 }, onChange }) {
  const [mine, setMine] = useState('');
  const [pop, setPop] = useState('');
  const press = k => { const next = mine === k ? '' : k; setMine(next); setPop(next); onChange?.(next); };
  return (
    <div className="rb" role="group" aria-label="이 글에 반응하기">
      <style>{css}</style>
      {Object.entries(counts).map(([k, n]) => (
        <button key={k} type="button" aria-pressed={mine === k} aria-label={`${k} ${n + (mine === k)}`} className={pop === k ? 'pop' : ''} onAnimationEnd={() => setPop('')} onClick={() => press(k)}>
          <svg viewBox="0 0 26 26" aria-hidden="true">{icons[k]}</svg>
          <span className="rb-n" aria-hidden="true"><span style={{ transform: mine === k ? 'translateY(-20px)' : 'none' }}>{n}</span><span style={{ transform: mine === k ? 'translateY(-20px)' : 'none' }}>{n + 1}</span></span>
        </button>
      ))}
    </div>
  );
}
