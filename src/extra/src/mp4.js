// H.264 조각들을 MP4 파일로 묶음 (소리 없음, 프레임 간격 일정)
const enc = new TextEncoder(), u32 = n => [n >>> 24 & 255, n >>> 16 & 255, n >>> 8 & 255, n & 255], u16 = n => [n >>> 8 & 255, n & 255], Z = n => new Array(n).fill(0);
const box = (t, ...parts) => { const b = parts.map(p => p instanceof Uint8Array ? p : Uint8Array.from(p)), n = 8 + b.reduce((a, p) => a + p.length, 0), o = new Uint8Array(n); o.set(u32(n)); o.set(enc.encode(t), 4); let i = 8; for (const p of b) { o.set(p, i); i += p.length; } return o; };
const MAT = [...u32(65536), ...Z(12), ...u32(65536), ...Z(12), ...u32(0x40000000)];
export function mp4({ w, h, fps, avcC, frames }) { // frames: [{ data: Uint8Array, key }]
  const N = frames.length, S = 512, ts = fps * S, dur = N * S, ftyp = box('ftyp', enc.encode('isom'), u32(512), enc.encode('isomiso2avc1mp41'));
  const moov = at => box('moov', box('mvhd', Z(12), u32(ts), u32(dur), u32(65536), u16(256), Z(10), MAT, Z(24), u32(2)),
    box('trak', box('tkhd', [0, 0, 0, 3], Z(8), u32(1), Z(4), u32(dur), Z(16), MAT, u32(w * 65536), u32(h * 65536)),
      box('mdia', box('mdhd', Z(12), u32(ts), u32(dur), u16(0x55c4), Z(2)), box('hdlr', Z(8), enc.encode('vide'), Z(12), enc.encode('Video\0')),
        box('minf', box('vmhd', [0, 0, 0, 1], Z(8)), box('dinf', box('dref', Z(4), u32(1), box('url ', [0, 0, 0, 1]))),
          box('stbl', box('stsd', Z(4), u32(1), box('avc1', Z(6), u16(1), Z(16), u16(w), u16(h), u32(0x480000), u32(0x480000), Z(4), u16(1), Z(32), u16(24), u16(65535), box('avcC', avcC), box('colr', enc.encode('nclx'), u16(1), u16(1), u16(1), [0]))),
            box('stts', Z(4), u32(1), u32(N), u32(S)), box('stss', Z(4), u32(frames.filter(f => f.key).length), frames.flatMap((f, i) => f.key ? u32(i + 1) : [])), box('stsc', Z(4), u32(1), u32(1), u32(N), u32(1)), box('stsz', Z(8), u32(N), frames.flatMap(f => u32(f.data.length))), box('stco', Z(4), u32(1), u32(at)))))));
  const at = ftyp.length + moov(0).length + 8, size = frames.reduce((a, f) => a + f.data.length, 8); return new Blob([ftyp, moov(at), Uint8Array.from(u32(size)), enc.encode('mdat'), ...frames.map(f => f.data)], { type: 'video/mp4' });
}
