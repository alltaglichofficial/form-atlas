import { useEffect, useRef, useState } from 'react';

export const meta = { ko: '파일 끌어 놓기', en: 'File Drop Zone', group: '입력', desc: '파일을 끌어 오면 테두리가 살아나고, 놓으면 이름·용량과 진행 막대가 나타나요. 파일은 어디에도 보내지 않아요.' };

const css = `
.fd{width:330px;font:14px system-ui,sans-serif;color:#1b1e27}
.fd-zone{display:grid;place-items:center;gap:6px;width:100%;box-sizing:border-box;padding:22px 16px;border:2px dashed #b9c1d2;border-radius:18px;background:#fafbfe;color:inherit;font:inherit;cursor:pointer;transition:.2s}
.fd-zone.over{border-color:#2449e8;background:#e9eeff;transform:scale(1.02)}
.fd-zone svg{width:34px;height:34px;fill:none;stroke:#2449e8;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;transition:transform .25s}
.fd-zone.over svg{transform:translateY(-5px)}
.fd-zone small{color:#6b7183}
.fd ul{list-style:none;padding:0;margin:10px 0 0;display:grid;gap:7px}
.fd li{display:grid;grid-template-columns:1fr auto;gap:2px 10px;padding:10px 12px;border-radius:13px;background:#fff;box-shadow:0 0 0 1px #0000000f}
.fd li span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600}
.fd li button{border:0;background:none;color:#6b7183;cursor:pointer;font-size:16px;line-height:1}
.fd li i{grid-column:1/-1;height:4px;border-radius:4px;background:linear-gradient(90deg,#2449e8 var(--p),#e8ebf1 var(--p))}
.fd li small{color:#6b7183}
`;
const size = b => b > 1e6 ? (b / 1e6).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1e3)) + ' KB';

export default function FileDrop({ initial = [{ name: '포스터_최종.png', size: 2400000, done: 64 }], limit = 3, onFiles }) {
  const [files, setFiles] = useState(initial);
  const [over, setOver] = useState(false);
  const input = useRef(null);
  const add = list => {
    const next = [...list].map(f => ({ name: f.name, size: f.size, done: 0 }));
    setFiles(old => [...next, ...old].slice(0, limit)); onFiles?.([...list]);
  };
  // 진행 표시 예시: 실제 업로드에서는 서버가 알려 준 진행률을 done에 넣으세요
  const busy = files.some(f => f.done < 100);
  useEffect(() => {
    if (!busy) return;
    const t = setInterval(() => setFiles(l => l.map(f => ({ ...f, done: Math.min(100, f.done + 4) }))), 90);
    return () => clearInterval(t);
  }, [busy]);
  return (
    <div className="fd">
      <style>{css}</style>
      <button className={'fd-zone' + (over ? ' over' : '')} onClick={() => input.current.click()}
        onDragOver={e => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
        onDrop={e => { e.preventDefault(); e.stopPropagation(); setOver(false); add(e.dataTransfer.files); }}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V5m0 0L7.5 9.5M12 5l4.5 4.5M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" /></svg>
        <b>{over ? '여기에 놓으세요' : '파일을 끌어 오거나 눌러 선택'}</b>
        <small>최대 {limit}개</small>
      </button>
      <input ref={input} type="file" multiple hidden onChange={e => { add(e.target.files); e.target.value = ''; }} />
      <ul>
        {files.map((f, i) => (
          <li key={f.name + i}>
            <span>{f.name}</span><button aria-label={f.name + ' 빼기'} onClick={() => setFiles(files.filter(x => x !== f))}>×</button>
            <small>{size(f.size)}</small><small>{f.done < 100 ? f.done + '%' : '완료 ✓'}</small>
            <i style={{ '--p': f.done + '%' }} />
          </li>
        ))}
      </ul>
    </div>
  );
}
