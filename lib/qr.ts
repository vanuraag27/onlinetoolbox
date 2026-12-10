import { parseHex } from "./convert";
export type QrType = "URL" | "Text" | "WhatsApp" | "Email" | "Phone" | "SMS" | "Wi-Fi";
export type QrField = { key: string; label: string; def: string; kind?: "area" | "select" | "check"; options?: string[]; ph?: string };
export const QR_FIELDS: Record<QrType, QrField[]> = {
  URL: [{ key: "url", label: "Web address", def: "https://example.com", ph: "https://example.com" }],
  Text: [{ key: "text", label: "Text", def: "Hello from Online Toolbox", kind: "area" }],
  WhatsApp: [{ key: "num", label: "Phone number with country code", def: "919876543210", ph: "919876543210" }, { key: "msg", label: "Message (optional)", def: "Hi!", kind: "area" }],
  Email: [{ key: "to", label: "Email address", def: "hello@example.com" }, { key: "subject", label: "Subject (optional)", def: "Hello" }, { key: "body", label: "Message (optional)", def: "", kind: "area" }],
  Phone: [{ key: "num", label: "Phone number", def: "+919876543210" }],
  SMS: [{ key: "num", label: "Phone number", def: "+919876543210" }, { key: "msg", label: "Message (optional)", def: "Hello", kind: "area" }],
  "Wi-Fi": [{ key: "ssid", label: "Network name (SSID)", def: "HomeWiFi" }, { key: "pw", label: "Password", def: "" }, { key: "sec", label: "Security", def: "WPA/WPA2", kind: "select", options: ["WPA/WPA2", "WEP", "None"] }, { key: "hidden", label: "Hidden network", def: "0", kind: "check" }],
};
const wifiEsc = (s: string) => s.replace(/([\\;,:"])/g, "\\$1");
export function buildPayload(type: QrType, v: Record<string, string>): string {
  const t = (k: string) => (v[k] ?? "").trim();
  switch (type) {
    case "URL": { if (!t("url")) throw new Error("Enter a web address."); const u = /^[a-z][a-z0-9+.-]*:/i.test(t("url")) ? t("url") : "https://" + t("url"); try { return new URL(u).href; } catch { throw new Error("That is not a valid web address."); } }
    case "Text": if (!v.text?.trim()) throw new Error("Enter some text."); return v.text;
    case "WhatsApp": { const d = t("num").replace(/\D/g, ""); if (d.length < 7 || d.length > 15) throw new Error("Enter the number with its country code, 7 to 15 digits (for example 919876543210)."); return `https://wa.me/${d}${t("msg") ? `?text=${encodeURIComponent(v.msg.trim())}` : ""}`; }
    case "Email": { if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t("to"))) throw new Error("Enter a valid email address."); const p = [t("subject") && `subject=${encodeURIComponent(t("subject"))}`, t("body") && `body=${encodeURIComponent(v.body.trim())}`].filter(Boolean); return `mailto:${t("to")}${p.length ? "?" + p.join("&") : ""}`; }
    case "Phone": { const n = t("num").replace(/[^\d+]/g, ""); if (n.replace(/\D/g, "").length < 5) throw new Error("Enter a phone number."); return `tel:${n}`; }
    case "SMS": { const n = t("num").replace(/[^\d+]/g, ""); if (n.replace(/\D/g, "").length < 5) throw new Error("Enter a phone number."); return `sms:${n}${t("msg") ? `?body=${encodeURIComponent(v.msg.trim())}` : ""}`; }
    case "Wi-Fi": { if (!t("ssid")) throw new Error("Enter the network name."); const sec = v.sec === "None" ? "nopass" : v.sec === "WEP" ? "WEP" : "WPA"; return `WIFI:T:${sec};S:${wifiEsc(t("ssid"))};${sec === "nopass" ? "" : `P:${wifiEsc(v.pw ?? "")};`}${v.hidden === "1" ? "H:true;" : ""};`; }
  }
}
const lum = (hex: string) => { const c = parseHex(hex); if (!c) return 0; const f = (x: number) => { const s = x / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
export const contrast = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
