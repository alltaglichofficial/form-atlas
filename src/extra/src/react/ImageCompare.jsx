import { useRef, useState } from 'react';

export const meta = { ko: '전후 비교 슬라이더', en: 'Before / After', group: '카드', desc: '가운데 손잡이를 끌어 두 이미지를 비교. 화살표 키로도 움직여요.' };

const css = `
.ic{position:relative;width:380px;max-width:100%;aspect-ratio:3/2;border-radius:16px;overflow:hidden;user-select:none;touch-action:none;cursor:ew-resize;font:600 12px system-ui,sans-serif}
.ic-a,.ic-b{position:absolute;inset:0}
.ic-a{background:radial-gradient(circle at 70% 30%,#fff6 0,transparent 30%),linear-gradient(160deg,#8fa1b8,#4d5a6d);filter:grayscale(1)}
.ic-b{background:radial-gradient(circle at 70% 30%,#fff9 0,transparent 30%),linear-gradient(160deg,#ffb36b,#ff5f8f 55%,#6b4dff);clip-path:inset(0 0 0 var(--p))}
.ic-line{position:absolute;top:0;bottom:0;left:var(--p);width:2px;margin-left:-1px;background:#fff;box-shadow:0 0 10px #0005}
.ic-knob{position:absolute;top:50%;left:var(--p);width:40px;height:40px;margin:-20px;border-radius:50%;background:#fff;box-shadow:0 4px 14px #0004;display:grid;place-items:center;color:#141821;font-size:16px}
.ic-knob:focus-visible{outline:3px solid #2449e8}
.ic span{position:absolute;top:12px;padding:4px 8px;border-radius:6px;background:#0007;color:#fff}
`;

export default function ImageCompare({ before = 'BEFORE', after = 'AFTER', start = 50 }) {
  const [p, setP] = useState(start);
  const ref = useRef(null);
  const at = e => { const r = ref.current.getBoundingClientRect(); setP(Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100))); };
  return (
    <div className="ic" ref={ref} style={{ '--p': p + '%' }} onPointerDown={e => { ref.current.setPointerCapture(e.pointerId); at(e); }} onPointerMove={e => e.buttons && at(e)}>
      <style>{css}</style>
      <div className="ic-a" /><div className="ic-b" />
      <span style={{ left: 12 }}>{before}</span><span style={{ right: 12 }}>{after}</span>
      <div className="ic-line" />
      <div className="ic-knob" role="slider" tabIndex={0} aria-label="비교 위치" aria-valuenow={Math.round(p)} aria-valuemin={0} aria-valuemax={100}
        onKeyDown={e => { if (e.key === 'ArrowLeft') setP(x => Math.max(0, x - 5)); if (e.key === 'ArrowRight') setP(x => Math.min(100, x + 5)); }}>⇆</div>
    </div>
  );
}
