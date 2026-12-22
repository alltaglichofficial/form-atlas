import { useRef } from 'react';

export const meta = { ko: '틸트 카드', en: 'Tilt Card', group: '카드', desc: '커서를 따라 3D로 기울고 빛 반사가 움직이는 카드.' };

const css = `
.tc-wrap{perspective:900px}
.tc{--rx:0deg;--ry:0deg;--gx:50%;--gy:50%;position:relative;width:240px;height:320px;border-radius:22px;overflow:hidden;transform:rotateX(var(--rx)) rotateY(var(--ry));
  transition:transform .5s cubic-bezier(.2,.9,.3,1);transform-style:preserve-3d;box-shadow:0 30px 60px -25px #1a1f5a99;
  background:radial-gradient(circle at 30% 20%,#7d8bff,transparent 55%),radial-gradient(circle at 80% 90%,#ff7ab6,transparent 55%),#2a2f6a;color:#fff;font:system-ui,sans-serif}
.tc:hover{transition:transform .08s}
.tc::after{content:'';position:absolute;inset:0;background:radial-gradient(circle at var(--gx) var(--gy),#ffffff55,transparent 45%);mix-blend-mode:soft-light;pointer-events:none}
.tc h3{position:absolute;left:22px;bottom:48px;margin:0;font:700 26px/1.1 system-ui,sans-serif;transform:translateZ(40px)}
.tc p{position:absolute;left:22px;bottom:24px;margin:0;font:13px system-ui,sans-serif;opacity:.8;transform:translateZ(30px)}
.tc span{position:absolute;top:20px;left:22px;font:600 11px system-ui,sans-serif;letter-spacing:.12em;opacity:.8}
@media (prefers-reduced-motion:reduce){.tc{transform:none!important}}
`;

export default function TiltCard({ title = 'Aurora\nCollection', caption = '2026 Winter · 12 pieces', max = 14 }) {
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
        <span>NEW DROP</span>
        <h3>{title.split('\n').map((t, i) => <div key={i}>{t}</div>)}</h3>
        <p>{caption}</p>
      </div>
    </div>
  );
}
