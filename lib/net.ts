export function normDomain(input: string, stripWww = true): string | null {
  let s = input.trim(); if (!s) return null;
  try { s = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(s) ? s : "https://" + s).hostname; } catch { return null; }
  s = s.toLowerCase().replace(/\.$/, ""); if (stripWww) s = s.replace(/^www\./, "");
  return /^(?=.{1,253}$)([a-z0-9-]{1,63}\.)+[a-z0-9-]{2,63}$/.test(s) ? s : null;
}
export const ipKind = (s: string): "v4" | "v6" | "domain" => {
  s = s.trim(); if (/^(\d{1,3}\.){3}\d{1,3}$/.test(s) && s.split(".").every((x) => +x <= 255)) return "v4";
  return s.includes(":") && /^[0-9a-f:.]+$/i.test(s) ? "v6" : "domain";
};
const TYPE = { A: 1, AAAA: 28, NS: 2 } as const;
export type DnsRec = { name: string; ttl: number; data: string };
export async function doh(name: string, type: keyof typeof TYPE): Promise<{ status: number; answers: DnsRec[]; zone: string }> {
  for (const u of [`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(name)}&type=${type}`, `https://dns.google/resolve?name=${encodeURIComponent(name)}&type=${type}`]) {
    try {
      const r = await fetch(u, { headers: { accept: "application/dns-json" } }); if (!r.ok) continue;
      const d = await r.json(), rec = (a: { name: string; type: number; TTL: number; data: string }): DnsRec => ({ name: a.name.replace(/\.$/, ""), ttl: a.TTL, data: a.data.replace(/\.$/, "") });
      return { status: d.Status, answers: (d.Answer || []).filter((a: { type: number }) => a.type === TYPE[type]).map(rec), zone: (d.Authority || []).find((a: { type: number }) => a.type === 6)?.name?.replace(/\.$/, "") ?? "" };
    } catch { /* try the next resolver */ }
  }
  throw new Error("The DNS lookup failed. Check your connection and try again.");
}
export function ageBetween(from: Date, to: Date) {
  let y = to.getUTCFullYear() - from.getUTCFullYear(), m = to.getUTCMonth() - from.getUTCMonth(), d = to.getUTCDate() - from.getUTCDate();
  if (d < 0) { m--; d += new Date(Date.UTC(to.getUTCFullYear(), to.getUTCMonth(), 0)).getUTCDate(); }
  if (m < 0) { y--; m += 12; }
  return { y, m, d, days: Math.floor((to.getTime() - from.getTime()) / 864e5) };
}
type Rdap = { events?: { eventAction: string; eventDate: string }[]; entities?: { roles?: string[]; handle?: string; vcardArray?: [string, [string, unknown, unknown, string][]] }[]; status?: string[]; nameservers?: { ldhName?: string }[] };
export function parseRdap(j: Rdap) {
  const ev = (a: string) => j.events?.find((e) => e.eventAction.toLowerCase() === a)?.eventDate;
  const reg = j.entities?.find((e) => e.roles?.includes("registrar")), fn = reg?.vcardArray?.[1]?.find((x) => x[0] === "fn")?.[3];
  return { registered: ev("registration"), updated: ev("last changed"), expires: ev("expiration"), registrar: fn || reg?.handle || "", status: j.status ?? [], nameservers: (j.nameservers ?? []).map((n) => (n.ldhName ?? "").toLowerCase()).filter(Boolean) };
}
