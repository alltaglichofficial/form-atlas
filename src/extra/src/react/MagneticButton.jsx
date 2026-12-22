import { useRef } from 'react';

export const meta = { ko: '마그넷 버튼', en: 'Magnetic Button', group: '버튼', desc: '커서 쪽으로 살짝 끌려오고, 안쪽 글자는 더 크게 따라오는 버튼.' };

const css = `
.mg-btn{--x:0px;--y:0px;position:relative;border:0;border-radius:999px;padding:18px 34px;font:600 16px/1 system-ui,sans-serif;color:#fff;background:#141821;cursor:pointer;
  transform:translate(var(--x),var(--y));transition:transform .35s cubic-bezier(.2,.9,.3,1.4),box-shadow .3s;box-shadow:0 10px 30px -12px #141821aa}
.mg-btn span{display:inline-block;transform:translate(calc(var(--x)*.45),calc(var(--y)*.45));transition:transform .35s cubic-bezier(.2,.9,.3,1.4)}
.mg-btn:hover{box-shadow:0 18px 40px -14px #2449e8cc;background:#2449e8}
.mg-btn:focus-visible{outline:3px solid #9db0ff;outline-offset:3px}
@media (prefers-reduced-motion:reduce){.mg-btn,.mg-btn span{transition:none}}
`;

export default function MagneticButton({ children = 'Get started →', strength = 0.35, ...props }) {
  const ref = useRef(null);
  const move = e => {
    const r = ref.current.getBoundingClientRect();
    ref.current.style.setProperty('--x', (e.clientX - r.left - r.width / 2) * strength + 'px');
    ref.current.style.setProperty('--y', (e.clientY - r.top - r.height / 2) * strength + 'px');
  };
  const leave = () => { ref.current.style.setProperty('--x', '0px'); ref.current.style.setProperty('--y', '0px'); };
  return (
    <>
      <style>{css}</style>
      <button ref={ref} className="mg-btn" onPointerMove={move} onPointerLeave={leave} {...props}><span>{children}</span></button>
    </>
  );
}
