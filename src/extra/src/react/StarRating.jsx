import { useState } from 'react';

export const meta = { ko: '별점', en: 'Star Rating', group: '입력', desc: '마우스를 올리면 미리 채워지고, 키보드 화살표로도 고를 수 있는 별점.' };

const css = `
.sr{display:inline-flex;flex-direction:column;align-items:center;gap:10px;font:500 14px system-ui,sans-serif;color:#5d6373}
.sr-row{display:flex;gap:4px}
.sr button{border:0;background:none;padding:2px;cursor:pointer;transition:transform .2s cubic-bezier(.3,1.8,.4,1)}
.sr button:hover{transform:scale(1.18)}
.sr svg{width:34px;height:34px;fill:#e3e5ea;transition:fill .15s}
.sr .on svg{fill:#ffb020}
.sr button:focus-visible{outline:2px solid #2449e8;border-radius:6px}
`;
const words = ['', '별로예요', '그저 그래요', '괜찮아요', '좋아요', '최고예요'];

export default function StarRating({ max = 5, defaultValue = 4, onChange }) {
  const [value, setValue] = useState(defaultValue);
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  const set = v => { setValue(v); onChange?.(v); };
  return (
    <div className="sr">
      <style>{css}</style>
      <div className="sr-row" role="radiogroup" aria-label="별점" onPointerLeave={() => setHover(0)}
        onKeyDown={e => { if (e.key === 'ArrowRight') set(Math.min(max, value + 1)); if (e.key === 'ArrowLeft') set(Math.max(1, value - 1)); }}>
        {Array.from({ length: max }, (_, i) => (
          <button key={i} role="radio" aria-checked={value === i + 1} aria-label={i + 1 + '점'} tabIndex={value === i + 1 ? 0 : -1}
            className={i < shown ? 'on' : ''} onPointerEnter={() => setHover(i + 1)} onClick={() => set(i + 1)}>
            <svg viewBox="0 0 24 24"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z" /></svg>
          </button>
        ))}
      </div>
      <span aria-live="polite">{words[shown] || ''}</span>
    </div>
  );
}
