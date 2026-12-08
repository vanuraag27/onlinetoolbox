import type { Metadata, Viewport } from "next";
import "./globals.css";
import Providers from "@/components/Providers";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PwaRegister from "@/components/PwaRegister";
import { ADSENSE_CLIENT, SAME_AS, SITE_NAME, SITE_PUBLISHED, SITE_URL } from "@/lib/site";
import JsonLd from "@/components/JsonLd";
import { tools } from "@/lib/toolsConfig";

const DESCRIPTION = `Free online tools that run in your browser: ${tools.length} converters, calculators, text, image, developer and media tools. No sign-up, and your files stay on your device.`;
const BUILT = new Date().toISOString(); // moves forward with every deploy, so the page reports when it was last updated
const SCHEMA = { "@context": "https://schema.org", "@graph": [
  { "@type": "WebSite", "@id": `${SITE_URL}/#website`, url: `${SITE_URL}/`, name: SITE_NAME, description: DESCRIPTION, inLanguage: "en", datePublished: SITE_PUBLISHED, dateModified: BUILT, publisher: { "@id": `${SITE_URL}/#organization` } },
  { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: SITE_NAME, url: `${SITE_URL}/`, logo: `${SITE_URL}/icons/icon-512.png`, sameAs: SAME_AS },
] };
export const metadata: Metadata = {
  title: { default: `Online Toolbox: ${tools.length} free online tools`, template: "%s | Online Toolbox" },
  description: DESCRIPTION,
  ...(ADSENSE_CLIENT ? { other: { "google-adsense-account": ADSENSE_CLIENT } } : {}),
  metadataBase: new URL(SITE_URL), applicationName: SITE_NAME, alternates: { canonical: "./" },
  openGraph: { siteName: SITE_NAME, type: "website" }, twitter: { card: "summary_large_image" }, appleWebApp: { capable: true, title: SITE_NAME, statusBarStyle: "default" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: [{ media: "(prefers-color-scheme: light)", color: "#fafafa" }, { media: "(prefers-color-scheme: dark)", color: "#09090b" }] };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Plain tag in the head: AdSense checks the page source for it, and it rejects the extra attributes that next/script adds. */}
        {ADSENSE_CLIENT && <script async src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`} crossOrigin="anonymous" />}
        <script dangerouslySetInnerHTML={{ __html: `try{if(JSON.parse(localStorage.getItem("th:theme"))==="dark")document.documentElement.classList.add("dark")}catch(e){}` }} />
      
        <script async src="https://fundingchoicesmessages.google.com/i/pub-2598903974952281?ers=1"></script><script>(function() {function signalGooglefcPresent() {if (!window.frames['googlefcPresent']) {if (document.body) {const iframe = document.createElement('iframe'); iframe.style = 'width: 0; height: 0; border: none; z-index: -1000; left: -1000px; top: -1000px;'; iframe.style.display = 'none'; iframe.name = 'googlefcPresent'; document.body.appendChild(iframe);} else {setTimeout(signalGooglefcPresent, 0);}}}signalGooglefcPresent();})();</script>
    </head>
      <body><Providers><Header />{children}<Footer /><PwaRegister /><JsonLd data={SCHEMA} /></Providers></body>
    </html>
  );
}
