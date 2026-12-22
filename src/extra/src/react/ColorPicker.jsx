import { useRef, useState } from 'react';

export const meta = { ko: '색 고르기', en: 'Color Picker', group: '입력', desc: '사각형에서 채도와 밝기를, 아래 띠에서 색상을 끌어 골라요. 글자색은 밝기에 맞춰 자동으로 바뀝니다.' };

const css = `
.cp{width:270px;padding:14px;border-radius:20px;background:#fff;color:#1b1e27;font:14px system-ui,sans-serif;box-shadow:0 14px 40px -18px #0005,0 0 0 1px #0000000d}
.cp-area{position:relative;height:150px;border-radius:12px;touch-action:none;cursor:crosshair;background:linear-gradient(0deg,#000,transparent),linear-gradient(90deg,#fff,hsl(var(--h) 100% 50%))}
.cp-area i{position:absolute;width:18px;height:18px;margin:-9px;border-radius:50%;border:3px solid #fff;box-shadow:0 1px 5px #0008;pointer-events:none}
.cp-hue{width:100%;height:16px;margin:14px 0 12px;-webkit-appearance:none;appearance:none;border-radius:9px;background:linear-gradient(90deg,red,#ff0,lime,cyan,blue,#f0f,red);cursor:pointer}
.cp-hue::-webkit-slider-thumb{-webkit-appearance:none;width:20px;height:20px;border-radius:50%;border:3px solid #fff;background:hsl(var(--h) 100% 50%);box-shadow:0 1px 5px #0007}
.cp-hue::-moz-range-thumb{width:15px;height:15px;border:3px solid #fff;background:hsl(var(--h) 100% 50%);box-shadow:0 1px 5px #0007}
.cp-out{display:flex;justify-content:space-between;align-items:center;padding:12px 14px;border-radius:12px;font-weight:700;font-variant-numeric:tabular-nums}
`;
// 색상(h) 0~360, 채도(s)·밝기(v) 0~1 → #rrggbb
export function hsvToHex(h, s, v) {
  const f = n => { const k = (n + h / 60) % 6; return Math.round(255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1)))).toString(16).padStart(2, '0'); };
  return '#' + f(5) + f(3) + f(1);
}

export default function ColorPicker({ hue: h0 = 262, s: s0 = 0.62, v: v0 = 0.94, onChange }) {
  const [c, setC] = useState([h0, s0, v0]);
  const area = useRef(null);
  const [h, s, v] = c, hex = hsvToHex(h, s, v);
  const set = next => { setC(next); onChange?.(hsvToHex(...next)); };
  const move = e => {
    if (e.type === 'pointermove' && !e.buttons) return;
    const r = area.current.getBoundingClientRect(), lim = x => Math.max(0, Math.min(1, x));
    set([h, lim((e.clientX - r.left) / r.width), 1 - lim((e.clientY - r.top) / r.height)]);
  };
  const key = e => {
    const d = { ArrowLeft: [-.02, 0], ArrowRight: [.02, 0], ArrowUp: [0, .02], ArrowDown: [0, -.02] }[e.key];
    if (d) { e.preventDefault(); set([h, Math.max(0, Math.min(1, s + d[0])), Math.max(0, Math.min(1, v + d[1]))]); }
  };
  const n = parseInt(hex.slice(1), 16), light = (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11 > 150;
  return (
    <div className="cp" style={{ '--h': h }}>
      <style>{css}</style>
      <div ref={area} className="cp-area" role="slider" tabIndex={0} aria-label="채도와 밝기" aria-valuetext={`채도 ${Math.round(s * 100)}%, 밝기 ${Math.round(v * 100)}%`} aria-valuenow={Math.round(s * 100)}
        onKeyDown={key} onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); move(e); }} onPointerMove={move}>
        <i style={{ left: s * 100 + '%', top: (1 - v) * 100 + '%', background: hex }} />
      </div>
      <input className="cp-hue" type="range" min="0" max="359" value={h} aria-label="색상" onChange={e => set([+e.target.value, s, v])} />
      <div className="cp-out" style={{ background: hex, color: light ? '#111' : '#fff' }}><span>Aa 가나다</span><span>{hex.toUpperCase()}</span></div>
    </div>
  );
}
