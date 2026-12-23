import { useEffect, useRef, useState } from 'react';

export const meta = { ko: '대화창', en: 'Chat Thread', group: '피드백', desc: '보낸 말과 받은 말, 입력 중 표시까지 있는 대화창. 새 말이 오면 아래로 따라가요.' };

const css = `
.ct{display:flex;flex-direction:column;width:340px;height:380px;border:1px solid #ddd6c7;border-radius:14px;background:#f4efe3;font:15px/1.5 system-ui,sans-serif;color:#24251f;overflow:hidden}
.ct-head{padding:12px 16px;background:#fbf8f1;border-bottom:1px solid #ddd6c7;font-weight:650}
.ct-log{flex:1;overflow-y:auto;display:flex;flex-direction:column;gap:6px;padding:14px;scrollbar-width:thin}
.ct-log p{max-width:76%;margin:0;padding:8px 12px;border-radius:14px 14px 14px 4px;background:#fff;word-break:keep-all;overflow-wrap:anywhere;animation:ct .25s ease-out both}
.ct-log p.me{align-self:flex-end;border-radius:14px 14px 4px 14px;background:#2f6660;color:#fff}
.ct-log time{align-self:center;margin:4px 0;font-size:13px;color:#6f6a5d}
.ct-dots{display:flex;gap:5px;padding:12px!important}
.ct-dots i{width:7px;height:7px;border-radius:50%;background:#8d877a;animation:cd 1s infinite}
.ct-dots i:nth-child(2){animation-delay:.15s}.ct-dots i:nth-child(3){animation-delay:.3s}
.ct form{display:flex;gap:8px;padding:10px;background:#fbf8f1;border-top:1px solid #ddd6c7}
.ct input{flex:1;min-width:0;height:40px;padding:0 14px;box-sizing:border-box;border:1px solid #cbc2af;border-radius:10px;background:#fff;color:inherit;font:inherit}
.ct button{height:40px;padding:0 16px;border:0;border-radius:10px;background:#c4532f;color:#fff;font:600 15px system-ui,sans-serif;cursor:pointer}
.ct input:focus-visible,.ct button:focus-visible{outline:2px solid #2b6662;outline-offset:1px}
@keyframes ct{from{opacity:0;transform:translateY(8px)}}
@keyframes cd{50%{transform:translateY(-4px)}}
@media (prefers-reduced-motion:reduce){.ct *{animation:none!important}}
`;
const start = [{ me: false, text: '안녕하세요, 한결 도예입니다.' }, { me: true, text: '찻잔 두 점 언제쯤 받을 수 있나요?' }, { me: false, text: '오늘 가마에서 나와서 내일 보내드려요.' }];
const answers = ['네, 확인해 볼게요.', '포장은 종이로만 해드려요.', '좋아요. 또 궁금한 점 있으세요?'];

export default function ChatThread({ name = '한결 도예', messages = start, onSend }) {
  const [log, setLog] = useState(messages);
  const [text, setText] = useState('');
  const [typing, setTyping] = useState(false);
  const box = useRef(null), turn = useRef(0), timer = useRef(0);
  useEffect(() => { box.current.scrollTop = box.current.scrollHeight; }, [log, typing]);
  useEffect(() => () => clearTimeout(timer.current), []);
  const send = e => {
    e.preventDefault(); const t = text.trim(); if (!t) return;
    setLog(l => [...l, { me: true, text: t }]); setText('');
    if (onSend) { onSend(t); return; } // 실제 서비스에서는 여기서 서버로 보냄
    setTyping(true); clearTimeout(timer.current); timer.current = setTimeout(() => { setTyping(false); setLog(l => [...l, { me: false, text: answers[turn.current++ % answers.length] }]); }, 1300);
  };
  return (
    <div className="ct">
      <style>{css}</style>
      <div className="ct-head">{name}</div>
      <div className="ct-log" ref={box} role="log" aria-label="대화 내용" tabIndex={0}>
        <time>오늘 오후 2:18</time>
        {log.map((m, i) => <p key={i} className={m.me ? 'me' : ''}>{m.text}</p>)}
        {typing && <p className="ct-dots" aria-label="입력 중"><i /><i /><i /></p>}
      </div>
      <form onSubmit={send}><input value={text} onChange={e => setText(e.target.value)} aria-label="메시지" placeholder="메시지 입력" /><button>보내기</button></form>
    </div>
  );
}
