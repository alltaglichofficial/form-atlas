import { useRef, useState } from 'react';

export const meta = { ko: '서명 칸', en: 'Signature Pad', group: '입력', desc: '손가락이나 마우스로 서명하고 PNG나 SVG로 받는 칸. 빠르게 그으면 선이 가늘어져요.' };

const css = `
.sg{width:360px;font:14px system-ui,sans-serif;color:#24251f}
.sg-box{position:relative;height:180px;border:1px solid #cbc2af;border-radius:12px;background:#fbf8f1;overflow:hidden}
.sg-box svg{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:crosshair}
.sg-box p{position:absolute;left:24px;right:24px;bottom:40px;margin:0;padding-bottom:8px;border-bottom:1px solid #cbc2af;color:#6f6a5d;pointer-events:none}
.sg-bar{display:flex;gap:8px;margin-top:10px}
.sg-bar button{height:38px;padding:0 14px;border:1px solid #cbc2af;border-radius:8px;background:#fff;color:#24251f;font:600 14px system-ui,sans-serif;cursor:pointer}
.sg-bar button:first-child{margin-right:auto}
.sg-bar button:disabled{color:#9b9587;cursor:default}
.sg-bar button:focus-visible{outline:2px solid #2b6662;outline-offset:2px}
`;
const W = 360, H = 180, sample = [[70, 104], [84, 70], [98, 62], [96, 96], [82, 124], [104, 112], [126, 82], [134, 92], [126, 112], [146, 100], [160, 84], [160, 108], [184, 96], [206, 68], [212, 60], [200, 104], [204, 116], [232, 94], [256, 92], [290, 84]];
// 점들을 굵기가 변하는 한 덩어리 외곽선으로 바꿈
function ribbon(pts) {
  if (pts.length < 2) { const [x, y] = pts[0]; return `M${x - 2} ${y}a2 2 0 1 0 4 0a2 2 0 1 0-4 0Z`; }
  const P = []; pts.forEach((p, i) => { const a = pts[i - 1] || p, b = pts[i + 1] || p, c = pts[i + 2] || b; for (let k = 0; k < 5; k++) { const t = k / 5, q = j => .5 * (2 * p[j] + (b[j] - a[j]) * t + (2 * a[j] - 5 * p[j] + 4 * b[j] - c[j]) * t * t + (3 * p[j] - a[j] - 3 * b[j] + c[j]) * t ** 3); P.push([q(0), q(1)]); if (b === p) break; } });
  let w = 2.4; const L = [], R = [];
  P.forEach((p, i) => { const a = P[i - 1] || p, b = P[i + 1] || p, dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1; w += (Math.max(.9, 3 - n * .16) - w) * .25; const k = w * Math.min(1, (Math.min(i, P.length - 1 - i) + 2) / 8); L.push([p[0] - dy / n * k, p[1] + dx / n * k]); R.unshift([p[0] + dy / n * k, p[1] - dx / n * k]); });
  return 'M' + [...L, ...R].map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L') + 'Z';
}

export default function SignaturePad({ defaultStrokes = [sample], onChange }) {
  const [strokes, setStrokes] = useState(defaultStrokes);
  const svg = useRef(null);
  const at = e => { const r = svg.current.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
  const save = async type => {
    const text = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W * 3}" height="${H * 3}"><path d="${strokes.map(ribbon).join('')}" fill="#1d2b4a"/></svg>`;
    let url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(text);
    if (type === 'png') { const im = new Image(); im.src = url; await im.decode(); const c = document.createElement('canvas'); c.width = W * 3; c.height = H * 3; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); url = c.toDataURL('image/png'); }
    const a = document.createElement('a'); a.href = url; a.download = 'signature.' + type; a.click();
  };
  const set = s => { setStrokes(s); onChange?.(s); };
  return (
    <div className="sg">
      <style>{css}</style>
      <div className="sg-box">
        <p>{strokes.length ? '' : '여기에 서명해 주세요'}&nbsp;</p>
        <svg ref={svg} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={strokes.length ? '서명' : '빈 서명 칸'}
          onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); set([...strokes, [at(e)]]); }}
          onPointerMove={e => { if (e.buttons) { const p = at(e); setStrokes(s => { const last = s[s.length - 1], q = last[last.length - 1]; return Math.hypot(p[0] - q[0], p[1] - q[1]) < 3 ? s : [...s.slice(0, -1), [...last, p]]; }); } }}>
          <path d={strokes.map(ribbon).join('')} fill="#1d2b4a" />
        </svg>
      </div>
      <div className="sg-bar">
        <button type="button" disabled={!strokes.length} onClick={() => set([])}>지우기</button>
        <button type="button" disabled={!strokes.length} onClick={() => save('svg')}>SVG 저장</button>
        <button type="button" disabled={!strokes.length} onClick={() => save('png')}>PNG 저장</button>
      </div>
    </div>
  );
}
