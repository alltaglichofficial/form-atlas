import { useState } from 'react';

export const meta = { ko: '비밀번호 강도', en: 'Password Strength', group: '입력', desc: '조건을 채울 때마다 막대가 차고 목록에 체크가 붙어요. 눈 모양을 누르면 글자가 보여요.' };

const css = `
.pw{width:310px;font:14px system-ui,sans-serif;color:#1b1e27;background:#fff;padding:18px;border-radius:20px;box-shadow:0 14px 40px -18px #0005,0 0 0 1px #0000000d}
.pw label{display:block;font-weight:700;margin-bottom:8px}
.pw-box{display:flex;border:1.5px solid #d9dde6;border-radius:12px;overflow:hidden}
.pw-box:focus-within{border-color:#2449e8;box-shadow:0 0 0 4px #2449e81f}
.pw-box input{flex:1;min-width:0;border:0;outline:0;padding:12px 14px;font:inherit;background:none;color:inherit}
.pw-box button{border:0;background:none;padding:0 14px;color:#5d6373;cursor:pointer;font:600 13px system-ui,sans-serif}
.pw-bars{display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin:12px 0 8px}
.pw-bars i{height:6px;border-radius:6px;background:#e8ebf1;overflow:hidden}
.pw-bars i:before{content:'';display:block;height:100%;background:var(--c);transform:scaleX(0);transform-origin:left;transition:transform .35s,background .35s}
.pw-bars i.on:before{transform:none}
.pw ul{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:6px;color:#6b7183}
.pw li:before{content:'○';margin-right:8px}
.pw li.ok{color:#0f7a4f}
.pw li.ok:before{content:'✓';font-weight:800}
`;
const rules = [['8자 이상', v => v.length >= 8], ['영문 대문자와 소문자', v => /[a-z]/.test(v) && /[A-Z]/.test(v)], ['숫자 포함', v => /\d/.test(v)], ['특수문자 포함', v => /[^\w\s]/.test(v)]];
const level = [['입력해 주세요', '#c4c9d4'], ['약해요', '#e0453a'], ['조금 더', '#e58a18'], ['괜찮아요', '#3d7be8'], ['튼튼해요', '#169c66']];

export default function PasswordField({ initial = 'Atlas24', onChange }) {
  const [value, setValue] = useState(initial);
  const [show, setShow] = useState(true);
  const done = rules.map(([, test]) => test(value)), score = done.filter(Boolean).length;
  return (
    <div className="pw">
      <style>{css}</style>
      <label htmlFor="pw-in">새 비밀번호</label>
      <div className="pw-box">
        <input id="pw-in" type={show ? 'text' : 'password'} value={value} autoComplete="new-password" onChange={e => { setValue(e.target.value); onChange?.(e.target.value); }} />
        <button type="button" aria-pressed={show} onClick={() => setShow(!show)}>{show ? '숨기기' : '보기'}</button>
      </div>
      <div className="pw-bars" style={{ '--c': level[score][1] }}>{rules.map((_, i) => <i key={i} className={i < score ? 'on' : ''} />)}</div>
      <b aria-live="polite">{level[score][0]}</b>
      <ul>{rules.map(([t], i) => <li key={t} className={done[i] ? 'ok' : ''}>{t}</li>)}</ul>
    </div>
  );
}
