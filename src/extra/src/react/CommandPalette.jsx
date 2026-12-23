import { useMemo, useState } from 'react';

export const meta = { ko: '커맨드 팔레트', en: 'Command Palette', group: '내비게이션', desc: '검색어로 걸러 보고 ↑↓ Enter로 실행하는 명령 목록.' };

const css = `
.cmd{width:min(380px,100%);border-radius:16px;background:#fff;border:1px solid #e3e5ea;box-shadow:0 24px 50px -20px #0004;overflow:hidden;font:14px system-ui,sans-serif;color:#1b1e27;text-align:left}
.cmd input{width:100%;box-sizing:border-box;border:0;border-bottom:1px solid #eef0f4;padding:15px 16px;font:15px system-ui,sans-serif;outline:0;background:transparent;color:inherit}
.cmd ul{list-style:none;margin:0;padding:6px;max-height:190px;overflow:auto}
.cmd li{display:flex;align-items:center;gap:10px;padding:9px 10px;border-radius:9px;cursor:pointer}
.cmd li[aria-selected=true]{background:#f5f2ec;color:#2b6662}
.cmd li kbd{margin-left:auto;font:11px ui-monospace,monospace;color:#8b90a0;border:1px solid #e3e5ea;border-radius:5px;padding:2px 5px}
.cmd mark{background:none;color:#2b6662;font-weight:700}
.cmd p{margin:0;padding:18px;color:#8b90a0;text-align:center}
.cmd small{display:block;padding:8px 14px;border-top:1px solid #eef0f4;color:#8b90a0}
`;
const all = [['새 문서 만들기', '⌘N'], ['파일 열기', '⌘O'], ['다크 모드 전환', '⌘D'], ['팀원 초대', '⌘I'], ['설정 열기', '⌘,'], ['단축키 보기', '?'], ['로그아웃', '']];

export default function CommandPalette({ commands = all, onRun }) {
  const [q, setQ] = useState('');
  const [i, setI] = useState(0);
  const [ran, setRan] = useState('');
  const list = useMemo(() => commands.filter(([t]) => t.toLowerCase().includes(q.trim().toLowerCase())), [q, commands]);
  const run = c => { if (!c) return; setRan(c[0]); onRun?.(c[0]); };
  const mark = t => { const k = q.trim(); const at = k ? t.toLowerCase().indexOf(k.toLowerCase()) : -1; return at < 0 ? t : <>{t.slice(0, at)}<mark>{t.slice(at, at + k.length)}</mark>{t.slice(at + k.length)}</>; };
  return (
    <div className="cmd">
      <style>{css}</style>
      <input value={q} placeholder="명령 검색…" aria-label="명령 검색" role="combobox" aria-expanded="true"
        onChange={e => { setQ(e.target.value); setI(0); }}
        onKeyDown={e => { if (e.key === 'ArrowDown') { e.preventDefault(); setI(x => Math.min(list.length - 1, x + 1)); } if (e.key === 'ArrowUp') { e.preventDefault(); setI(x => Math.max(0, x - 1)); } if (e.key === 'Enter') run(list[i]); }} />
      {list.length ? (
        <ul role="listbox">{list.map((c, j) => <li key={c[0]} role="option" aria-selected={j === i} onPointerEnter={() => setI(j)} onClick={() => run(c)}>{mark(c[0])}{c[1] && <kbd>{c[1]}</kbd>}</li>)}</ul>
      ) : <p>“{q}”에 맞는 명령이 없어요</p>}
      <small aria-live="polite">{ran ? `실행: ${ran}` : '↑↓ 이동 · Enter 실행'}</small>
    </div>
  );
}
