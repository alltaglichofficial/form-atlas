import { useState } from 'react';

export const meta = { ko: '토스트 알림', en: 'Toast Stack', group: '피드백', desc: '아래에서 쌓이며 올라오고 4초 뒤 사라지는 알림. 마우스를 올리면 펼쳐져요.' };

const css = `
.ts{position:relative;width:360px;max-width:100%;height:210px;font:14px system-ui,sans-serif}
.ts-add{position:absolute;left:50%;top:8px;transform:translateX(-50%);border:0;border-radius:10px;padding:10px 16px;background:#141821;color:#fff;font-weight:600;cursor:pointer;white-space:nowrap}
.ts ol{list-style:none;margin:0;padding:0;position:absolute;left:0;right:0;bottom:6px;height:150px}
.ts li{position:absolute;left:0;right:0;bottom:0;display:flex;gap:10px;align-items:center;padding:12px 14px;border-radius:14px;background:#fff;color:#1b1e27;
  box-shadow:0 10px 30px -10px #0004,0 0 0 1px #0000000d;transition:transform .4s cubic-bezier(.2,1,.3,1),opacity .4s;animation:ts-in .45s cubic-bezier(.2,1,.3,1)}
.ts li b{width:8px;height:8px;border-radius:50%;background:var(--c);flex:none}
.ts li small{margin-left:auto;color:#8b90a0}
@keyframes ts-in{from{transform:translateY(40px);opacity:0}}
@media (prefers-reduced-motion:reduce){.ts li{transition:none;animation:none}}
`;
const kinds = [['저장했어요', '#5f7a4c'], ['장바구니에 담았어요', '#2b6662'], ['링크를 복사했어요', '#b07824'], ['연결이 잠시 끊겼어요', '#b5532f']];
let n = 0;

export default function ToastStack() {
  const [list, setList] = useState([]);
  const [hover, setHover] = useState(false);
  const push = () => {
    const id = ++n, [text, c] = kinds[id % kinds.length];
    setList(l => [...l, { id, text, c }].slice(-4));
    setTimeout(() => setList(l => l.filter(t => t.id !== id)), 4000);
  };
  return (
    <div className="ts">
      <style>{css}</style>
      <button className="ts-add" onClick={push}>알림 띄우기</button>
      <ol aria-live="polite" onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)}>
        {list.map((t, i) => {
          const depth = list.length - 1 - i;
          const style = hover ? { transform: `translateY(${-depth * 54}px)` } : { transform: `translateY(${-depth * 10}px) scale(${1 - depth * 0.05})`, opacity: depth > 2 ? 0 : 1, zIndex: 10 - depth };
          return <li key={t.id} style={style}><b style={{ '--c': t.c }} />{t.text}<small>방금</small></li>;
        })}
      </ol>
    </div>
  );
}
