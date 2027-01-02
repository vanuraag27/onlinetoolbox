import type { Metadata } from "next";
import { ADSENSE_CLIENT, CONTACT_EMAIL, PRIVACY_UPDATED, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = { title: "Privacy Policy", description: `How ${SITE_NAME} handles your data: most tools run in your browser and your files are not uploaded.` };

const SERVICES: [string, string, string][] = [
  ["Currency Converter", "open.er-api.com", "A request for exchange rates. The service sees your IP address."],
  ["Language Translator", "MyMemory, and Lingva as a backup", "The text you translate, and your IP address."],
  ["URL to Image", "Microlink, and Thum.io as a backup", "The web address you enter. The service loads that page to take the screenshot."],
  ["URL Shortener", "is.gd, CleanURI or TinyURL", "The long address you enter, and any custom name."],
  ["Bank IFSC Code Checker", "Razorpay IFSC API", "The IFSC code you enter."],
  ["Nameserver Lookup and IP / Domain IP Lookup", "Cloudflare DNS, Google DNS, ipify and ipapi.co", "The domain name or IP address you enter, and your own IP address when you ask for it."],
  ["Domain Age Checker", "rdap.org and domain registries", "The domain name you enter."],
  ["SEO Audit (Fetch URL mode)", "AllOrigins proxy", "The web address you enter. Pasting HTML sends nothing."],
  ["SpeedTest Checker", "Cloudflare speed test servers", "Test traffic and your IP address."],
  ["Image to Text (OCR)", "Public CDNs that host the recognition files", "Only a download of language data. Your image is not sent."],
  ["Speech to Text", "Your browser's speech service (for example Google in Chrome)", "The audio while you are listening."],
  ["YouTube Thumbnail Downloader", "img.youtube.com", "Image requests, which show your IP address to YouTube."],
  ["Responsive Website Tester", "The website you load", "A normal visit to that site from your browser."],
];
const H = ({ children }: { children: React.ReactNode }) => <h2 className="mt-8 text-xl font-semibold">{children}</h2>;

export default function Privacy() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 leading-relaxed [&_li]:mt-1 [&_p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-6">
      <h1 className="text-3xl font-bold tracking-tight">Privacy Policy</h1>
      <p className="text-zinc-600 dark:text-zinc-400">Last updated: {PRIVACY_UPDATED}</p>
      <p>{SITE_NAME} is a collection of free tools that run in your web browser. In short: there are no accounts, we do not collect your files or text, and we do not sell data. This page explains the details.</p>

      <H>What stays on your device</H>
      <p>Most tools work entirely inside your browser. The text, files, images, audio, video, passwords and other content you use with them are processed on your device and are not uploaded to us. We run no server that receives them.</p>

      <H>Tools that contact other services</H>
      <p>A few tools cannot work without an outside service. When you use one of these, your browser sends the information listed below directly to that service, not to us. Each service has its own privacy policy.</p>
      <div className="mt-3 overflow-x-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
        <table className="w-full min-w-[34rem] text-left text-sm"><thead className="bg-zinc-100 dark:bg-zinc-800"><tr><th className="px-3 py-2 font-medium">Tool</th><th className="px-3 py-2 font-medium">Service</th><th className="px-3 py-2 font-medium">What is sent</th></tr></thead>
          <tbody>{SERVICES.map(([a, b, c]) => <tr key={a} className="border-t border-zinc-200 align-top dark:border-zinc-800"><td className="px-3 py-2">{a}</td><td className="px-3 py-2">{b}</td><td className="px-3 py-2">{c}</td></tr>)}</tbody></table>
      </div>
      <p>Do not enter private information into these tools unless you are comfortable sharing it with the service named.</p>

      <H>Camera, microphone and screen</H>
      <p>The recording, microphone, QR scanning and speech tools ask your browser for permission first. The audio, video and images stay on your device unless a tool is listed in the table above, and you can stop at any time.</p>

      <H>Information saved in your browser</H>
      <p>To make the site convenient we save a small amount of information in your browser&apos;s local storage. It never leaves your device and we cannot see it:</p>
      <ul><li>Your light or dark theme, favorite tools and recently used tools.</li><li>Drafts you type in the Text Editor, Word Pad, Resume Builder and Teleprompter.</li><li>Voice recordings you save in the Dictaphone, kept in your browser&apos;s storage and never uploaded.</li><li>Your recent short links and cached exchange rates.</li><li>Copies of the site&apos;s pages and files, so the app can load offline.</li></ul>
      <p>You can remove all of this by clearing the site data in your browser settings.</p>

      <H>Cookies, analytics and advertising</H>
      {ADSENSE_CLIENT ? <>
        <p>The site shows advertising from Google AdSense. Google and its partners may use cookies and similar technologies to show and measure ads, including personalized ads where you have agreed. Visitors in the European Economic Area, the United Kingdom and Switzerland see a consent message first, and you can change your choice later, for example by clearing this site&apos;s cookies or through your Google ad settings. You can also manage ad personalization at <a className="underline" href="https://adssettings.google.com">adssettings.google.com</a> and read <a className="underline" href="https://policies.google.com/technologies/partner-sites">how Google uses information from sites that use its services</a>. Advertisements are labelled, and the tools themselves never see or share what you type, paste or upload. Third-party vendors, including Google, use cookies to serve ads based on a visitor&apos;s earlier visits to this and other websites. You can opt out of some third-party vendors&apos; use of cookies for personalized advertising at <a className="underline" href="https://www.aboutads.info/" rel="noopener">www.aboutads.info</a>.</p>
        <p>We do not currently use analytics. If we add it, we will update this page first. The site is hosted on GitHub Pages, which may keep ordinary server logs such as visitors&apos; IP addresses under its own privacy policy.</p></> :
        <p>The site does not set cookies, and it does not currently use analytics or advertising. If we add either, we will update this page first and ask for your consent where the law requires it. The site is hosted on GitHub Pages, which may keep ordinary server logs such as visitors&apos; IP addresses under its own privacy policy.</p>}

      <H>Children</H>
      <p>The site is not directed at children under 13 and we do not knowingly collect personal information from anyone.</p>

      <H>Changes to this policy</H>
      <p>If we change this policy we will post the new version here and update the date above.</p>

      <H>Contact</H>
      <p>Questions about privacy? Write to <a className="underline" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p>
    </main>
  );
}
