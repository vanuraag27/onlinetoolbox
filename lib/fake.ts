import type { Rng } from "./text";
const pick = <T,>(a: T[], r: Rng) => a[Math.floor(r() * a.length)];
const w = (s: string) => s.split(" ");
const N: Record<string, { m: string[]; f: string[]; l: string[] }> = {
  India: { m: w("Aarav Vivaan Arjun Rohan Karan Rahul Amit Sanjay Vikram Nikhil Manish Deepak"), f: w("Aanya Diya Priya Neha Pooja Anjali Kavya Riya Sneha Meera Isha Sunita"), l: w("Sharma Verma Singh Kumar Gupta Patel Reddy Nair Iyer Mishra Yadav Joshi Das Chopra Mehta") },
  "United States": { m: w("James Michael Robert David Daniel Matthew Ryan Tyler Brandon Kevin Jason Eric"), f: w("Emma Olivia Sophia Ava Emily Megan Hannah Ashley Lauren Rachel Jessica Amanda"), l: w("Smith Johnson Williams Brown Jones Miller Davis Wilson Anderson Taylor Moore Clark Lewis Walker Young") },
  "United Kingdom": { m: w("Oliver George Harry Jack Charlie Thomas Oscar William Henry Edward Callum Liam"), f: w("Amelia Isla Poppy Freya Grace Ella Lily Charlotte Holly Imogen Alice Chloe"), l: w("Taylor Evans Thomas Roberts Walker Wright Robinson Thompson White Hughes Edwards Green Hall Wood Harris") },
  Spain: { m: w("Alejandro Pablo Javier Carlos Miguel Sergio Adrián Diego Álvaro Hugo Daniel Mateo"), f: w("Lucía Sofía Paula Carmen Marta Elena Claudia Laura Sara Irene Ana Valeria"), l: w("García Martínez López Sánchez Pérez Gómez Fernández Díaz Ruiz Moreno Álvarez Romero Navarro Torres Castillo") },
  Germany: { m: w("Lukas Leon Finn Jonas Felix Maximilian Paul Elias Noah Tim Jan Moritz"), f: w("Mia Hannah Emilia Sophia Lena Lea Marie Anna Clara Johanna Laura Nele"), l: w("Müller Schmidt Schneider Fischer Weber Meyer Wagner Becker Schulz Hoffmann Koch Bauer Richter Klein Wolf") },
};
export const LOCALES = Object.keys(N);
const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ß/g, "ss").toLowerCase().replace(/[^a-z]/g, "");
export function fakePeople(n: number, gender: string, locale: string, domain: string, r: Rng) {
  const d = N[locale];
  return Array.from({ length: n }, () => {
    const g = gender === "Any" ? (r() < 0.5 ? "Male" : "Female") : gender, first = pick(g === "Male" ? d.m : d.f, r), last = pick(d.l, r), a = plain(first), b = plain(last), num = Math.floor(r() * 90) + 10;
    const user = pick([`${a}.${b}`, `${a}${b}${num}`, `${a[0]}${b}${num}`, `${a}_${b}`], r);
    return { name: `${first} ${last}`, gender: g, username: user, email: `${user}@${domain}` };
  });
}
type C = { street: string[]; city: [string, string, () => string][]; phone: (r: Rng) => string; line: (n: number, st: string, c: string, reg: string, z: string) => string };
const D = (r: Rng, n: number) => String(Math.floor(r() * 10 ** n)).padStart(n, "0");
const L = (r: Rng) => "ABCDEFGHJKLMNPRSTUVWXYZ"[Math.floor(r() * 23)];
export const COUNTRIES = ["India", "United States", "United Kingdom", "Germany"];
export function fakeAddresses(n: number, country: string, r: Rng) {
  const C: Record<string, { st: string[]; cities: [string, string, (r: Rng) => string][]; ph: (r: Rng) => string; fmt: (no: number, st: string, c: string, reg: string, z: string) => string }> = {
    India: { st: w("MG_Road Station_Road Gandhi_Nagar Nehru_Marg Park_Street Temple_Road Lake_View_Road Rajendra_Path"), cities: [["Patna", "Bihar", (r) => String(800001 + Math.floor(r() * 30))], ["Mumbai", "Maharashtra", (r) => String(400001 + Math.floor(r() * 90))], ["New Delhi", "Delhi", (r) => String(110001 + Math.floor(r() * 90))], ["Bengaluru", "Karnataka", (r) => String(560001 + Math.floor(r() * 90))], ["Chennai", "Tamil Nadu", (r) => String(600001 + Math.floor(r() * 90))], ["Kolkata", "West Bengal", (r) => String(700001 + Math.floor(r() * 90))]], ph: (r) => `+91 ${pick(["98", "97", "99", "70", "88"], r)}${D(r, 8)}`, fmt: (no, st, c, reg, z) => `${no}, ${st}, ${c}, ${reg} ${z}` },
    "United States": { st: w("Main_St Oak_Ave Maple_Dr Cedar_Ln Elm_St Pine_Rd Lake_Blvd Hill_Ct"), cities: [["Springfield", "IL", (r) => "627" + D(r, 2)], ["Austin", "TX", (r) => "787" + D(r, 2)], ["Denver", "CO", (r) => "802" + D(r, 2)], ["Portland", "OR", (r) => "972" + D(r, 2)], ["Columbus", "OH", (r) => "432" + D(r, 2)]], ph: (r) => `(555) 555-01${D(r, 2)}`, fmt: (no, st, c, reg, z) => `${no} ${st}, ${c}, ${reg} ${z}` },
    "United Kingdom": { st: w("High_Street Station_Road Church_Lane Park_Road Mill_Lane Victoria_Road Green_Lane Manor_Way"), cities: [["Manchester", "England", (r) => `M${1 + Math.floor(r() * 20)} ${1 + Math.floor(r() * 9)}${L(r)}${L(r)}`], ["Leeds", "England", (r) => `LS${1 + Math.floor(r() * 20)} ${1 + Math.floor(r() * 9)}${L(r)}${L(r)}`], ["Glasgow", "Scotland", (r) => `G${1 + Math.floor(r() * 20)} ${1 + Math.floor(r() * 9)}${L(r)}${L(r)}`], ["Cardiff", "Wales", (r) => `CF${1 + Math.floor(r() * 20)} ${1 + Math.floor(r() * 9)}${L(r)}${L(r)}`]], ph: (r) => `+44 20 7946 0${D(r, 3)}`, fmt: (no, st, c, reg, z) => `${no} ${st}, ${c}, ${z}, ${reg}` },
    Germany: { st: w("Hauptstraße Bahnhofstraße Gartenstraße Schulstraße Bergstraße Lindenallee Kirchweg Waldstraße"), cities: [["Berlin", "Berlin", (r) => "10" + D(r, 3)], ["München", "Bayern", (r) => "80" + D(r, 3)], ["Hamburg", "Hamburg", (r) => "20" + D(r, 3)], ["Köln", "Nordrhein-Westfalen", (r) => "50" + D(r, 3)]], ph: (r) => `+49 30 ${D(r, 8)}`, fmt: (no, st, c, _reg, z) => `${st} ${no}, ${z} ${c}` },
  };
  const k = C[country];
  return Array.from({ length: n }, () => { const [city, region, zip] = pick(k.cities, r), street = pick(k.st, r).replace(/_/g, " "), no = 1 + Math.floor(r() * 220), z = zip(r); return { street: country === "Germany" ? `${street} ${no}` : `${no} ${street}`, city, region, postcode: z, country, phone: k.ph(r), full: k.fmt(no, street, city, region, z) }; });
}
