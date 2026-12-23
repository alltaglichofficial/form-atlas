import { useEffect, useRef, useState } from 'react';

export const meta = { ko: '파형 오디오 플레이어', en: 'Waveform Player', group: '카드', desc: '파형을 눌러 원하는 곳부터 듣는 플레이어. src에 소리 파일 주소를 넣으면 바로 재생돼요.' };

const css = `
.ap{display:flex;align-items:center;gap:16px;width:380px;box-sizing:border-box;padding:16px;border:1px solid #ddd6c7;border-radius:14px;background:#fbf8f1;font:14px system-ui,sans-serif;color:#24251f}
.ap-play{flex:none;width:52px;height:52px;border:0;border-radius:50%;background:#c4532f;cursor:pointer;display:grid;place-items:center}
.ap-play:focus-visible,.ap-wave:focus-visible{outline:2px solid #2b6662;outline-offset:3px;border-radius:50%}
.ap-wave:focus-visible{border-radius:6px}
.ap-play svg{width:20px;height:20px;fill:#fff}
.ap-main{flex:1;min-width:0}
.ap-main p{display:flex;justify-content:space-between;margin:0 0 8px;font-variant-numeric:tabular-nums}
.ap-main p b{font-weight:650}
.ap-main p span{color:#5d594e}
.ap-wave{display:flex;align-items:center;gap:2px;height:44px;cursor:pointer;touch-action:none}
.ap-wave i{flex:1;border-radius:2px;background:#d3cab7}
.ap-wave i.on{background:#2f6660}
`;
const BARS = 56, shape = Array.from({ length: BARS }, (_, i) => 18 + 82 * Math.abs(Math.sin(i * .37) * Math.sin(i * .113 + .6) * .8 + Math.sin(i * 1.7) * .2));
const clock = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

export default function AudioPlayer({ src, title = '빗소리와 찻집', length = 96 }) {
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(31);
  const [total, setTotal] = useState(length);
  const audio = useRef(null), wave = useRef(null);
  // src가 없으면 시간만 흐르는 견본으로 움직임
  useEffect(() => {
    if (!playing) { audio.current?.pause(); return; }
    if (src) { audio.current.play(); return; }
    let raf, last = performance.now();
    const step = now => { const d = (now - last) / 1000; last = now; setTime(t => { if (t + d >= total) { setPlaying(false); return 0; } return t + d; }); raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step); return () => cancelAnimationFrame(raf);
  }, [playing, src, total]);
  const seek = s => { const t = Math.max(0, Math.min(total, s)); setTime(t); if (audio.current) audio.current.currentTime = t; };
  const at = e => { const r = wave.current.getBoundingClientRect(); seek((e.clientX - r.left) / r.width * total); };
  return (
    <div className="ap">
      <style>{css}</style>
      {src && <audio ref={audio} src={src} onLoadedMetadata={e => { setTotal(e.target.duration); setTime(0); }} onTimeUpdate={e => setTime(e.target.currentTime)} onEnded={() => setPlaying(false)} />}
      <button type="button" className="ap-play" aria-label={playing ? '일시정지' : '재생'} onClick={() => setPlaying(p => !p)}>
        <svg viewBox="0 0 20 20" aria-hidden="true">{playing ? <path d="M4 2h4v16H4zM12 2h4v16h-4z" /> : <path d="M5 2l13 8-13 8z" />}</svg>
      </button>
      <div className="ap-main">
        <p><b>{title}</b><span>{clock(time)} / {clock(total)}</span></p>
        <div className="ap-wave" ref={wave} role="slider" tabIndex={0} aria-label="재생 위치" aria-valuemin={0} aria-valuemax={Math.round(total)} aria-valuenow={Math.round(time)} aria-valuetext={clock(time)}
          onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); at(e); }} onPointerMove={e => { if (e.buttons) at(e); }}
          onKeyDown={e => { if (e.key === 'ArrowRight') seek(time + 5); if (e.key === 'ArrowLeft') seek(time - 5); }}>
          {shape.map((h, i) => <i key={i} className={i / BARS < time / total ? 'on' : ''} style={{ height: h + '%' }} />)}
        </div>
      </div>
    </div>
  );
}
