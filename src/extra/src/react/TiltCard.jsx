import { useRef } from 'react';

export const meta = { ko: '틸트 카드', en: 'Tilt Card', group: '카드', desc: '커서를 따라 3D로 기울고 빛 반사가 움직이는 카드.' };

const css = `
.tc-wrap{perspective:900px}
.tc{--rx:0deg;--ry:0deg;--gx:50%;--gy:50%;position:relative;width:240px;height:320px;border-radius:6px;overflow:hidden;transform:rotateX(var(--rx)) rotateY(var(--ry));
  transition:transform .5s cubic-bezier(.2,.9,.3,1);transform-style:preserve-3d;box-shadow:0 18px 30px -18px #0006;background:#b5452a;color:#f7efe0;font:system-ui,sans-serif;word-break:keep-all}
.tc svg{position:absolute;left:0;top:0;width:100%;height:100%}
.tc:hover{transition:transform .08s}
.tc::after{content:'';position:absolute;inset:0;background:radial-gradient(circle at var(--gx) var(--gy),#ffffff40,transparent 45%);mix-blend-mode:soft-light;pointer-events:none}
.tc h3{position:absolute;left:20px;top:18px;margin:0;font:700 25px/1.25 "Nanum Myeongjo",Batang,serif;transform:translateZ(40px)}
.tc p{position:absolute;left:20px;bottom:18px;margin:0;font:13px/1.4 system-ui,sans-serif;font-variant-numeric:tabular-nums;color:#26231d;transform:translateZ(30px)}
.tc span{position:absolute;right:20px;bottom:18px;font:13px/1.4 system-ui,sans-serif;color:#26231d}
@media (prefers-reduced-motion:reduce){.tc{transform:none!important}}
`;

export default function TiltCard({ title = '흙이 마르는\n속도', caption = '12월 4일 – 1월 17일', max = 14 }) {
  const ref = useRef(null);
  const move = e => {
    const r = ref.current.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    const s = ref.current.style;
    s.setProperty('--ry', (x - 0.5) * max * 2 + 'deg'); s.setProperty('--rx', (0.5 - y) * max * 2 + 'deg');
    s.setProperty('--gx', x * 100 + '%'); s.setProperty('--gy', y * 100 + '%');
  };
  const leave = () => { const s = ref.current.style; s.setProperty('--rx', '0deg'); s.setProperty('--ry', '0deg'); };
  return (
    <div className="tc-wrap">
      <style>{css}</style>
      <div className="tc" ref={ref} onPointerMove={move} onPointerLeave={leave}>
        <svg viewBox="0 0 240 320" aria-hidden="true"><path d="M0 268H240V320H0Z" fill="#efe5d0"/><path d="M92 128h56c0 20-7 25-7 34 22 12 36 34 36 58 0 21-10 38-24 48H87c-14-10-24-27-24-48 0-24 14-46 36-58 0-9-7-14-7-34Z" fill="#efe5d0"/><path d="M148 128c0 20-7 25-7 34 22 12 36 34 36 58 0 21-10 38-24 48h-27c18-12 28-29 28-50 0-26-18-42-32-56 4-10 6-20 6-34Z" fill="#d6c6a6"/><path d="M64 208c30 12 82 12 112 0l1 14c-32 12-82 12-114 0Z" fill="#3a4a42"/></svg>
        <span>성인 1매</span>
        <h3>{title.split('\n').map((t, i) => <div key={i}>{t}</div>)}</h3>
        <p>{caption}</p>
      </div>
    </div>
  );
}
