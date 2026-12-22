export const meta = { ko: '아바타 묶음', en: 'Avatar Stack', group: '데이터', desc: '겹쳐 있다가 마우스를 올리면 펼쳐지는 참여자 아바타. 넘치는 인원은 +N.' };

const css = `
.av{display:inline-flex;align-items:center;gap:14px;font:500 14px system-ui,sans-serif;color:#5d6373}
.av ul{display:flex;list-style:none;margin:0;padding:0}
.av li{width:44px;height:44px;margin-left:-12px;border-radius:50%;border:3px solid #fff;display:grid;place-items:center;font:700 15px system-ui,sans-serif;color:#fff;
  background:var(--c);transition:margin .35s cubic-bezier(.2,1.3,.4,1),transform .25s;box-shadow:0 2px 6px #0002}
.av li:first-child{margin-left:0}
.av ul:hover li{margin-left:4px}
.av ul:hover li:first-child{margin-left:0}
.av li:hover{transform:translateY(-4px)}
.av .more{background:#eceef2;color:#5d6373;font-size:13px}
@media (prefers-reduced-motion:reduce){.av li{transition:none}}
`;
const people = [['지', '#2449e8'], ['민', '#ff7a3d'], ['서', '#21c48d'], ['하', '#a35cff'], ['도', '#ff3b6b'], ['윤', '#141821'], ['준', '#ffb020']];

export default function AvatarStack({ users = people, max = 4 }) {
  const shown = users.slice(0, max), rest = users.length - shown.length;
  return (
    <div className="av">
      <style>{css}</style>
      <ul aria-label={`참여자 ${users.length}명`}>
        {shown.map(([n, c], i) => <li key={i} style={{ '--c': c }} title={n}>{n}</li>)}
        {rest > 0 && <li className="more">+{rest}</li>}
      </ul>
      <span>{users.length}명이 보고 있어요</span>
    </div>
  );
}
