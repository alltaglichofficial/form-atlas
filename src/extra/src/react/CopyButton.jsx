import { useEffect, useState } from 'react';

export const meta = { ko: '복사 버튼', en: 'Copy Button', group: '버튼', desc: '복사 아이콘이 체크로 바뀌었다가 2초 뒤 돌아와요.' };

const css = `
.cp{display:inline-flex;align-items:center;gap:12px;padding:8px 8px 8px 16px;border-radius:12px;background:#151412;color:#dedcd8;font:14px ui-monospace,Consolas,monospace}
.cp button{position:relative;width:38px;height:38px;border:0;border-radius:9px;background:#2a2824;color:#fff;cursor:pointer}
.cp button:hover{background:#2f3547}
.cp svg{position:absolute;inset:9px;width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;transition:opacity .2s,transform .3s cubic-bezier(.3,1.6,.4,1)}
.cp .ok{opacity:0;transform:scale(.4);color:#47e3a1}
.cp [data-done=true] .ok{opacity:1;transform:none}
.cp [data-done=true] .copy{opacity:0;transform:scale(.4)}
`;

export default function CopyButton({ text = 'npm i three' }) {
  const [done, setDone] = useState(false);
  useEffect(() => { if (!done) return; const t = setTimeout(() => setDone(false), 2000); return () => clearTimeout(t); }, [done]);
  const copy = async () => { try { await navigator.clipboard.writeText(text); } catch {} setDone(true); };
  return (
    <div className="cp">
      <style>{css}</style>
      <code>$ {text}</code>
      <button onClick={copy} data-done={done} aria-label={done ? '복사됨' : '복사'}>
        <svg className="copy" viewBox="0 0 24 24"><rect x="9" y="9" width="12" height="12" rx="2" /><path d="M5 15V5a2 2 0 0 1 2-2h10" /></svg>
        <svg className="ok" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
      </button>
      <span role="status" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>{done ? '복사했어요' : ''}</span>
    </div>
  );
}
