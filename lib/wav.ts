// 16-bit PCM WAV encoder. Keeps up to two channels; mono=true mixes them down.
export function encodeWav(channels: Float32Array[], rate: number, mono = false): Uint8Array {
  const src = mono && channels.length > 1 ? [channels[0].map((v, i) => channels.reduce((s, c) => s + c[i], 0) / channels.length)] : channels.slice(0, 2);
  const n = src[0].length, ch = src.length, data = n * ch * 2;
  if (data > 0xffffffff - 44) throw new Error("This audio is too long for a WAV file.");
  const buf = new ArrayBuffer(44 + data), v = new DataView(buf), str = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  str(0, "RIFF"); v.setUint32(4, 36 + data, true); str(8, "WAVE"); str(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, ch, true);
  v.setUint32(24, rate, true); v.setUint32(28, rate * ch * 2, true); v.setUint16(32, ch * 2, true); v.setUint16(34, 16, true); str(36, "data"); v.setUint32(40, data, true);
  let o = 44; for (let i = 0; i < n; i++) for (let c = 0; c < ch; c++) { const s = Math.max(-1, Math.min(1, src[c][i])); v.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true); o += 2; }
  return new Uint8Array(buf);
}
