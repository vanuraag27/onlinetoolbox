"use client";
import GenTool, { GField } from "../GenTool";
import { lorem, randomWords, renderDoc, Sec } from "@/lib/text";

type V = Record<string, string>;
const n = (s: string, min: number, max: number, label: string) => { const x = Math.floor(Number(s)); if (!Number.isFinite(x) || x < min || x > max) throw new Error(`${label} must be a whole number from ${min} to ${max}.`); return x; };

const loremFields: GField[] = [
  { key: "kind", label: "Generate", def: "Paragraphs", kind: "select", options: ["Paragraphs", "Sentences", "Words"] }, { key: "n", label: "How many", def: "3", kind: "number" },
  { key: "classic", label: "Start with “Lorem ipsum dolor sit amet”", def: "1", kind: "check" }, { key: "html", label: "Wrap in <p> tags", def: "0", kind: "check" },
];
const loremGen = (v: V, r: () => number) => lorem(v.kind, n(v.n, 1, 200, "How many"), v.classic === "1", v.html === "1", r);
export const Lorem = () => <GenTool random fields={loremFields} generate={loremGen} file="lorem.txt" />;

const rwFields: GField[] = [
  { key: "kind", label: "Word type", def: "Mixed", kind: "select", options: ["Mixed", "Nouns", "Verbs", "Adjectives"] }, { key: "n", label: "How many words (up to 60)", def: "10", kind: "number" },
  { key: "sep", label: "Separator", def: "Space", kind: "select", options: ["Space", "Comma", "New line"] },
];
const rwGen = (v: V, r: () => number) => randomWords(v.kind, n(v.n, 1, 60, "How many words"), v.sep, r);
export const RandomWords = () => <GenTool random fields={rwFields} generate={rwGen} file="random-words.txt" />;

// ---- legal templates ----
const fmtField: GField = { key: "format", label: "Output format", def: "Markdown", kind: "select", options: ["Markdown", "HTML", "Plain text"] };
const ext = (name: string) => (v: V) => `${name}.${v.format === "HTML" ? "html" : v.format === "Markdown" ? "md" : "txt"}`;
const need = (v: V, k: string, label: string) => { if (!v[k].trim()) throw new Error(`Enter ${label}.`); return v[k].trim(); };

const discFields: GField[] = [
  { key: "name", label: "Website name", def: "Example Site" }, { key: "url", label: "Website URL", def: "https://example.com" }, { key: "email", label: "Contact email", def: "hello@example.com" },
  { key: "aff", label: "Includes affiliate links", def: "0", kind: "check" }, { key: "med", label: "Includes health or medical content", def: "0", kind: "check" }, { key: "fin", label: "Includes financial content", def: "0", kind: "check" }, fmtField,
];
const discGen = (v: V) => {
  const name = need(v, "name", "a website name"), url = need(v, "url", "the website URL"), mail = need(v, "email", "a contact email");
  const s: Sec[] = [["General information", `The information on ${name} (${url}) is provided for general information only. We try to keep it accurate and current, but we make no promise that it is complete, reliable or suitable for your needs.`]];
  if (v.med === "1") s.push(["Medical disclaimer", `Content on ${name} is not medical advice and does not replace a consultation with a qualified health professional. Always ask your doctor before you change your diet, exercise or treatment.`]);
  if (v.fin === "1") s.push(["Financial disclaimer", `Content on ${name} is not financial, investment or tax advice. Investing carries risk, including loss of money. Speak to a licensed adviser before you make financial decisions.`]);
  if (v.aff === "1") s.push(["Affiliate disclosure", `Some links on ${name} are affiliate links. If you buy through them we may earn a commission at no extra cost to you. This does not change our opinions.`]);
  s.push(["External links", "We are not responsible for the content or practices of other websites we link to."], ["Use at your own risk", `You use ${name} at your own risk. To the extent the law allows, we are not liable for any loss that results from using this website.`], ["Contact", `Questions about this disclaimer can be sent to ${mail}.`]);
  return renderDoc("Disclaimer", s, v.format);
};
export const Disclaimer = () => <GenTool fields={discFields} generate={discGen} file={ext("disclaimer")} />;

const termsFields: GField[] = [
  { key: "co", label: "Company name", def: "Example Ltd" }, { key: "site", label: "Website", def: "https://example.com" }, { key: "country", label: "Country or state for governing law", def: "India" }, { key: "email", label: "Contact email", def: "legal@example.com" },
  { key: "acc", label: "Users can create accounts", def: "1", kind: "check" }, { key: "sub", label: "Paid subscriptions", def: "0", kind: "check" }, fmtField,
];
const termsGen = (v: V) => {
  const co = need(v, "co", "a company name"), site = need(v, "site", "the website"), law = need(v, "country", "a country or state"), mail = need(v, "email", "a contact email");
  const s: Sec[] = [["Agreement", `By using ${site} you agree to these terms with ${co}. If you do not agree, do not use the website.`], ["Use of the website", "You agree to use the website lawfully and not to harm, disrupt or misuse it or other users."]];
  if (v.acc === "1") s.push(["Accounts", "You are responsible for your account details and for everything done under your account. Give accurate information and tell us at once if you suspect unauthorised use."]);
  if (v.sub === "1") s.push(["Subscriptions and payments", "Paid plans renew automatically until you cancel. Fees are charged in advance. You can cancel at any time and access continues to the end of the paid period. Refunds are only given where the law requires."]);
  s.push(["Intellectual property", `The content and design of ${site} belong to ${co} or its licensors. You may not copy or resell them without written permission.`], ["Limitation of liability", `To the extent the law allows, ${co} is not liable for indirect or consequential loss arising from your use of the website.`], ["Changes", "We may update these terms. Continued use after a change means you accept the new terms."], ["Governing law", `These terms are governed by the laws of ${law}.`], ["Contact", `Questions about these terms can be sent to ${mail}.`]);
  return renderDoc("Terms and Conditions", s, v.format);
};
export const Terms = () => <GenTool fields={termsFields} generate={termsGen} file={ext("terms")} />;

const privFields: GField[] = [
  { key: "name", label: "Website or company name", def: "Example Site" }, { key: "email", label: "Contact email", def: "privacy@example.com" },
  { key: "data", label: "Personal data you collect (comma-separated)", def: "name, email address" },
  { key: "cook", label: "Uses cookies", def: "1", kind: "check" }, { key: "an", label: "Uses third-party analytics", def: "1", kind: "check" }, { key: "ads", label: "Shows third-party ads", def: "0", kind: "check" },
  { key: "gdpr", label: "Include GDPR rights (EU/UK visitors)", def: "1", kind: "check" }, { key: "ccpa", label: "Include CCPA rights (California visitors)", def: "0", kind: "check" }, fmtField,
];
const privGen = (v: V) => {
  const name = need(v, "name", "a name"), mail = need(v, "email", "a contact email"), data = need(v, "data", "the data you collect");
  const s: Sec[] = [["Introduction", `This policy explains how ${name} collects, uses and protects your information.`], ["Information we collect", `We collect: ${data}. We also collect basic technical data such as your browser type and pages visited.`], ["How we use information", "We use information to run and improve the website, respond to you, and meet legal duties. We do not sell your personal information."]];
  if (v.cook === "1") s.push(["Cookies", "We use cookies to keep the website working and remember your settings. You can block cookies in your browser, but some features may stop working."]);
  if (v.an === "1") s.push(["Analytics", "We use third-party analytics services to understand how visitors use the website. These services may set their own cookies."]);
  if (v.ads === "1") s.push(["Advertising", "Third-party advertisers may show ads on the website and use cookies to personalise them. Their use of data is covered by their own policies."]);
  if (v.gdpr === "1") s.push(["Your rights (GDPR)", `If you are in the EU or UK you can ask to access, correct, delete or export your data, object to or restrict its use, and withdraw consent. Contact ${mail}. You can also complain to your data protection authority.`]);
  if (v.ccpa === "1") s.push(["Your rights (CCPA)", `If you are a California resident you can ask what personal information we hold, request deletion, and opt out of its sale. We do not sell personal information. Contact ${mail}.`]);
  s.push(["Security and retention", "We use reasonable safeguards and keep data only as long as needed for the purposes above."], ["Contact", `Questions about this policy can be sent to ${mail}.`]);
  return renderDoc("Privacy Policy", s, v.format);
};
export const Privacy = () => <GenTool fields={privFields} generate={privGen} file={ext("privacy-policy")} />;
