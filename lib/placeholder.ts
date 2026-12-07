const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
export function placeholderSvg(w: number, h: number, bg: string, fg: string, label: string) {
  const t = label.trim() || `${w} × ${h}`, fs = Math.max(10, Math.min(h * 0.22, (w * 0.9) / Math.max(1, t.length * 0.6)));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${bg}"/><text x="50%" y="50%" fill="${fg}" font-family="Arial, Helvetica, sans-serif" font-size="${fs.toFixed(1)}" text-anchor="middle" dominant-baseline="central">${esc(t)}</text></svg>`;
}
export const svgDataUri = (svg: string) => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
