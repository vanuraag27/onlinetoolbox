export const fmtBytes = (n: number) => (n < 1024 ? `${n} B` : n < 1048576 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1048576).toFixed(2)} MB`);
export const baseName = (n: string) => n.replace(/\.[^.]+$/, "");
export const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
export const TYPES: Record<string, string> = { JPEG: "image/jpeg", PNG: "image/png", WebP: "image/webp" };

export function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); res(img); };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error(`Could not read "${file.name}". Use a JPG, PNG, WebP or GIF image.`)); };
    img.src = url;
  });
}
export const canvasBlob = (c: HTMLCanvasElement, type: string, q?: number) =>
  new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("Could not create the image. It may be too large for your browser."))), type, q));
export function drawImage(img: CanvasImageSource, w: number, h: number, bg?: string) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const x = c.getContext("2d")!; if (bg) { x.fillStyle = bg; x.fillRect(0, 0, w, h); }
  x.imageSmoothingQuality = "high"; x.drawImage(img, 0, 0, w, h); return c;
}
export function saveBlob(blob: Blob, name: string) { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }

export type Filters = { brightness: number; contrast: number; saturation: number; grayscale: number; sepia: number; blur: number };
export const NO_FILTERS: Filters = { brightness: 0, contrast: 0, saturation: 0, grayscale: 0, sepia: 0, blur: 0 };
export const isPlain = (f: Filters) => Object.values(f).every((v) => v === 0);
export function adjust(d: Uint8ClampedArray, o: Filters) {
  const cf = (259 * (o.contrast + 255)) / (255 * (259 - o.contrast)), bd = o.brightness * 2.55, sat = 1 + o.saturation / 100, g = o.grayscale / 100, s = o.sepia / 100;
  for (let i = 0; i < d.length; i += 4) {
    let r = d[i] + bd, gr = d[i + 1] + bd, b = d[i + 2] + bd;
    r = cf * (r - 128) + 128; gr = cf * (gr - 128) + 128; b = cf * (b - 128) + 128;
    let y = 0.299 * r + 0.587 * gr + 0.114 * b;
    r = y + (r - y) * sat; gr = y + (gr - y) * sat; b = y + (b - y) * sat;
    if (g) { y = 0.299 * r + 0.587 * gr + 0.114 * b; r += (y - r) * g; gr += (y - gr) * g; b += (y - b) * g; }
    if (s) { const tr = 0.393 * r + 0.769 * gr + 0.189 * b, tg = 0.349 * r + 0.686 * gr + 0.168 * b, tb = 0.272 * r + 0.534 * gr + 0.131 * b; r += (tr - r) * s; gr += (tg - gr) * s; b += (tb - b) * s; }
    d[i] = r; d[i + 1] = gr; d[i + 2] = b; // Uint8ClampedArray clamps to 0-255
  }
}
function pass(src: Uint8ClampedArray, dst: Uint8ClampedArray, w: number, h: number, r: number, horiz: boolean) {
  const len = horiz ? w : h, lines = horiz ? h : w, stride = horiz ? 4 : w * 4, ls = horiz ? w * 4 : 4, cl = (v: number) => Math.min(len - 1, Math.max(0, v));
  for (let l = 0; l < lines; l++) for (let c = 0; c < 4; c++) {
    const base = l * ls + c; let sum = 0;
    for (let k = -r; k <= r; k++) sum += src[base + cl(k) * stride];
    for (let i = 0; i < len; i++) { dst[base + i * stride] = sum / (2 * r + 1); sum += src[base + cl(i + r + 1) * stride] - src[base + cl(i - r) * stride]; }
  }
}
export function boxBlur(d: Uint8ClampedArray, w: number, h: number, r: number) {
  const t = new Uint8ClampedArray(d.length);
  for (let n = 0; n < 2; n++) { pass(d, t, w, h, r, true); pass(t, d, w, h, r, false); }
}
export function youtubeId(input: string): string | null {
  const s = input.trim(); if (/^[\w-]{11}$/.test(s)) return s;
  try {
    const u = new URL(/^https?:/i.test(s) ? s : "https://" + s), h = u.hostname.replace(/^(www|m)\./, ""); let id = "";
    if (h === "youtu.be") id = u.pathname.slice(1).split("/")[0];
    else if (h.endsWith("youtube.com") || h === "youtube-nocookie.com") { id = u.searchParams.get("v") || ""; if (!id) { const m = /^\/(?:shorts|embed|live|v)\/([\w-]{11})/.exec(u.pathname); id = m ? m[1] : ""; } }
    return /^[\w-]{11}$/.test(id) ? id : null;
  } catch { return null; }
}
