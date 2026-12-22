import { useState } from 'react';

export const meta = { ko: '검색 선택 상자', en: 'Combobox', group: '입력', desc: '글자를 치면 목록이 좁혀지고 맞은 글자가 진하게 보여요. ↑↓ Enter로 고를 수 있어요.' };

const css = `
.cb{position:relative;width:290px;height:250px;font:15px system-ui,sans-serif;color:#1b1e27}
.cb-in{display:flex;align-items:center;border:1.5px solid #d9dde6;border-radius:14px;background:#fff}
.cb-in:focus-within{border-color:#2449e8;box-shadow:0 0 0 4px #2449e81f}
.cb-in input{flex:1;min-width:0;border:0;outline:0;padding:13px 14px;font:inherit;background:none;color:inherit}
.cb-in button{border:0;background:none;width:42px;height:44px;color:#6b7183;cursor:pointer;transition:transform .2s}
.cb-in button.up{transform:rotate(180deg)}
.cb ul{list-style:none;margin:8px 0 0;padding:6px;max-height:184px;overflow:auto;border-radius:16px;background:#fff;box-shadow:0 18px 40px -16px #0006,0 0 0 1px #0000000f;animation:cb-in .18s ease-out}
.cb li{display:flex;justify-content:space-between;padding:10px 12px;border-radius:10px;cursor:pointer}
.cb li.hot{background:#eef1ff}
.cb li small{margin-left:auto;color:#7a8091}
.cb mark{background:none;color:#2449e8;font-weight:800}
.cb li[aria-selected=true]:after{content:'✓';color:#2449e8;font-weight:800;margin-left:8px}
@keyframes cb-in{from{opacity:0;transform:translateY(-6px)}}
`;
const cities = [['서울', 'Seoul'], ['부산', 'Busan'], ['제주', 'Jeju'], ['강릉', 'Gangneung'], ['경주', 'Gyeongju'], ['여수', 'Yeosu'], ['전주', 'Jeonju'], ['속초', 'Sokcho']];

export default function Combobox({ options = cities, onChange }) {
  const [text, setText] = useState('');
  const [value, setValue] = useState('제주');
  const [open, setOpen] = useState(true);
  const [hot, setHot] = useState(0);
  const list = options.filter(o => o.join(' ').toLowerCase().includes(text.trim().toLowerCase()));
  const choose = o => { if (!o) return; setValue(o[0]); setText(''); setOpen(false); onChange?.(o[0]); };
  const key = e => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); setOpen(true); setHot((hot + (e.key === 'ArrowDown' ? 1 : -1) + list.length) % (list.length || 1)); }
    if (e.key === 'Enter') { e.preventDefault(); choose(list[hot]); }
  };
  const bold = s => {
    const q = text.trim(), i = q ? s.toLowerCase().indexOf(q.toLowerCase()) : -1;
    return i < 0 ? s : <>{s.slice(0, i)}<mark>{s.slice(i, i + q.length)}</mark>{s.slice(i + q.length)}</>;
  };
  return (
    <div className="cb">
      <style>{css}</style>
      <div className="cb-in">
        <input role="combobox" aria-expanded={open} aria-controls="cb-list" aria-label="도시 검색" value={text} placeholder={value || '도시 검색'}
          onFocus={() => setOpen(true)} onChange={e => { setText(e.target.value); setHot(0); setOpen(true); }} onKeyDown={key} />
        <button className={open ? 'up' : ''} aria-label="목록 여닫기" onClick={() => setOpen(!open)}>▾</button>
      </div>
      {open && (
        <ul role="listbox" id="cb-list">
          {list.map((o, i) => (
            <li key={o[0]} role="option" aria-selected={value === o[0]} className={i === hot ? 'hot' : ''} onPointerEnter={() => setHot(i)} onClick={() => choose(o)}>
              <span>{bold(o[0])}</span><small>{bold(o[1])}</small>
            </li>
          ))}
          {!list.length && <li>찾는 항목이 없어요</li>}
        </ul>
      )}
    </div>
  );
}
