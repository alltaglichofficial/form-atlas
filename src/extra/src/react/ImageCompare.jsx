import { useRef, useState } from 'react';

export const meta = { ko: '전후 비교 슬라이더', en: 'Before / After', group: '카드', desc: '가운데 손잡이를 끌어 두 이미지를 비교. 화살표 키로도 움직여요.' };

const css = `
.ic{position:relative;width:380px;max-width:100%;aspect-ratio:3/2;border-radius:16px;overflow:hidden;user-select:none;touch-action:none;cursor:ew-resize;font:600 12px system-ui,sans-serif}
.ic-a,.ic-b{position:absolute;inset:0}
.ic svg{display:block;width:100%;height:100%}
.ic-b{clip-path:inset(0 0 0 var(--p))}
.ic-line{position:absolute;top:0;bottom:0;left:var(--p);width:2px;margin-left:-1px;background:#fff;box-shadow:0 0 10px #0005}
.ic-knob{position:absolute;top:50%;left:var(--p);width:40px;height:40px;margin:-20px;border-radius:50%;background:#fff;box-shadow:0 4px 14px #0004;display:grid;place-items:center;color:#141821;font-size:16px}
.ic-knob:focus-visible{outline:3px solid #2b6662}
.ic span{position:absolute;top:12px;padding:4px 8px;border-radius:6px;background:#0007;color:#fff}
`;

function Room({ wall, floor, body, edge, worn }) {
  return (
    <svg viewBox="0 0 380 253" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="380" height="253" fill={wall} /><path d="M0 196H380V253H0Z" fill={floor} />
      <path d="M36 0H150L96 196H0V120Z" fill="#fff" opacity={worn ? 0.12 : 0.32} />
      <path d="M96 214l6 18h8v-18ZM284 214l-6 18h-8v-18Z" fill={edge} />
      <rect x="86" y="96" width="208" height="120" rx="3" fill={body} /><rect x="80" y="88" width="220" height="10" rx="2" fill={edge} />
      {[106, 142, 178].map(y => <g key={y}><rect x="96" y={y} width="188" height="30" rx="2" fill="none" stroke={edge} strokeWidth="2" /><circle cx="146" cy={y + 15} r="4" fill={worn ? edge : '#d8b56a'} /><circle cx="234" cy={y + 15} r="4" fill={worn ? edge : '#d8b56a'} /></g>)}
      {worn && <path d="M100 112l34 9M182 128l46-6M110 198l22-8M240 188l30 10M204 160l24 6" stroke="#c9b18e" strokeWidth="3" strokeLinecap="round" />}
      <path d="M232 88c-12-10-12-26-4-34h20c8 8 8 24-4 34Z" fill="#b5452a" /><path d="M238 54c-2-16 8-26 20-30M238 54c0-14-8-22-18-26" stroke="#55644a" strokeWidth="3" fill="none" />
    </svg>
  );
}

export default function ImageCompare({ before = '칠하기 전', after = '칠한 뒤', start = 50 }) {
  const [p, setP] = useState(start);
  const ref = useRef(null);
  const at = e => { const r = ref.current.getBoundingClientRect(); setP(Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100))); };
  return (
    <div className="ic" ref={ref} style={{ '--p': p + '%' }} onPointerDown={e => { ref.current.setPointerCapture(e.pointerId); at(e); }} onPointerMove={e => e.buttons && at(e)}>
      <style>{css}</style>
      <div className="ic-a"><Room wall="#cfc8ba" floor="#8d7f6c" body="#a58a68" edge="#7d6547" worn /></div>
      <div className="ic-b"><Room wall="#e9e1d1" floor="#a08a6c" body="#3f5d50" edge="#2c4439" /></div>
      <span style={{ left: 12 }}>{before}</span><span style={{ right: 12 }}>{after}</span>
      <div className="ic-line" />
      <div className="ic-knob" role="slider" tabIndex={0} aria-label="비교 위치" aria-valuenow={Math.round(p)} aria-valuemin={0} aria-valuemax={100}
        onKeyDown={e => { if (e.key === 'ArrowLeft') setP(x => Math.max(0, x - 5)); if (e.key === 'ArrowRight') setP(x => Math.min(100, x + 5)); }}>⇆</div>
    </div>
  );
}
