import { useRef, useState } from 'react';

export const meta = { ko: '인증번호 입력', en: 'OTP Input', group: '입력', desc: '한 칸씩 자동으로 넘어가고, 붙여넣기와 지우기도 자연스러운 6자리 입력.' };

const css = `
.otp{display:flex;flex-direction:column;align-items:center;gap:12px;font:500 14px system-ui,sans-serif;color:#5d6373}
.otp-row{display:flex;gap:8px}
.otp input{width:46px;height:56px;border:1.5px solid #dfe2e8;border-radius:12px;text-align:center;font:600 22px system-ui,sans-serif;color:#111;background:#fff;
  transition:border-color .2s,box-shadow .2s,transform .2s}
.otp input:focus{outline:0;border-color:#2b6662;box-shadow:0 0 0 4px #2b666222;transform:translateY(-2px)}
.otp[data-ok=true] input{border-color:#21c48d;background:#f2fcf8}
`;

export default function OTPInput({ length = 6, onComplete }) {
  const [v, setV] = useState(Array(length).fill(''));
  const refs = useRef([]);
  const put = (i, chars) => {
    const next = [...v]; let j = i;
    for (const c of chars.replace(/\D/g, '')) { if (j >= length) break; next[j++] = c; }
    setV(next); refs.current[Math.min(j, length - 1)]?.focus();
    if (next.every(Boolean)) onComplete?.(next.join(''));
  };
  const key = (i, e) => {
    if (e.key === 'Backspace' && !v[i] && i > 0) { refs.current[i - 1].focus(); const n = [...v]; n[i - 1] = ''; setV(n); e.preventDefault(); }
    if (e.key === 'ArrowLeft' && i > 0) refs.current[i - 1].focus();
    if (e.key === 'ArrowRight' && i < length - 1) refs.current[i + 1].focus();
  };
  const ok = v.every(Boolean);
  return (
    <div className="otp" data-ok={ok}>
      <style>{css}</style>
      <div className="otp-row">
        {v.map((c, i) => (
          <input key={i} ref={el => (refs.current[i] = el)} value={c} inputMode="numeric" autoComplete={i === 0 ? 'one-time-code' : 'off'} aria-label={`${i + 1}번째 숫자`}
            onChange={e => { const t = e.target.value; if (!t) { const n = [...v]; n[i] = ''; setV(n); } else put(i, t.slice(-1)); }}
            onPaste={e => { e.preventDefault(); put(i, e.clipboardData.getData('text')); }} onKeyDown={e => key(i, e)} onFocus={e => e.target.select()} />
        ))}
      </div>
      <span aria-live="polite">{ok ? '확인됐어요 ✓' : '문자로 받은 6자리를 입력하세요'}</span>
    </div>
  );
}
