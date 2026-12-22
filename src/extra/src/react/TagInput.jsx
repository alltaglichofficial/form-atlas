import { useRef, useState } from 'react';

export const meta = { ko: '태그 입력', en: 'Tag Input', group: '입력', desc: 'Enter나 쉼표로 태그가 만들어지고, 빈 칸에서 지우기를 누르면 마지막 태그가 지워져요. 중복은 흔들어 알려줘요.' };

const css = `
.tg{width:340px;box-sizing:border-box;display:flex;flex-wrap:wrap;gap:7px;padding:10px;border:1.5px solid #d9dde6;border-radius:16px;background:#fff;color:#1b1e27;font:14px system-ui,sans-serif;cursor:text}
.tg:focus-within{border-color:#2449e8;box-shadow:0 0 0 4px #2449e81f}
.tg-chip{display:inline-flex;align-items:center;gap:4px;padding:5px 5px 5px 11px;border-radius:999px;background:#eef1ff;color:#1c37b4;font-weight:600;animation:tg-in .25s cubic-bezier(.2,1.6,.4,1)}
.tg-chip.dup{animation:tg-shake .35s}
.tg-chip button{width:20px;height:20px;border:0;border-radius:50%;background:none;color:inherit;font-size:14px;line-height:1;cursor:pointer}
.tg-chip button:hover{background:#1c37b422}
.tg input{flex:1;min-width:90px;border:0;outline:0;background:none;font:inherit;color:inherit;padding:5px}
@keyframes tg-in{from{transform:scale(.6);opacity:0}}
@keyframes tg-shake{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
@media (prefers-reduced-motion:reduce){.tg-chip{animation:none!important}}
`;

export default function TagInput({ initial = ['여름', '필름 사진', '제주'], max = 8, onChange }) {
  const [tags, setTags] = useState(initial);
  const [text, setText] = useState('');
  const [dup, setDup] = useState('');
  const input = useRef(null);
  const update = next => { setTags(next); onChange?.(next); };
  const commit = () => {
    const value = text.replace(/^#/, '').trim();
    if (!value) return;
    if (tags.includes(value)) { setDup(value); setTimeout(() => setDup(''), 400); return; }
    if (tags.length < max) { update([...tags, value]); setText(''); }
  };
  const key = e => {
    if (e.nativeEvent.isComposing) return; // 한글 조합 중에는 무시
    if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); commit(); }
    if (e.key === 'Backspace' && !text) update(tags.slice(0, -1));
  };
  return (
    <div className="tg" onClick={() => input.current.focus()}>
      <style>{css}</style>
      {tags.map(t => (
        <span key={t} className={'tg-chip' + (dup === t ? ' dup' : '')}>#{t}
          <button aria-label={t + ' 지우기'} onClick={() => update(tags.filter(x => x !== t))}>×</button>
        </span>
      ))}
      <input ref={input} value={text} aria-label="태그 추가" placeholder={tags.length < max ? '태그 추가' : '최대 ' + max + '개'} disabled={tags.length >= max}
        onChange={e => setText(e.target.value)} onKeyDown={key} onBlur={commit} />
    </div>
  );
}
