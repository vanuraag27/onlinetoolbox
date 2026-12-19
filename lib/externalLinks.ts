// Hand-picked external sources shown as "Further reading" on guides and tool pages.
// Only add links to pages that exist and come from the original source (government, standards bodies, official docs, makers of the software).
export type ExtLink = { label: string; url: string; note: string };

const L = {
  gstCouncil: { label: "GST Council: CGST rate notifications", url: "https://gstcouncil.gov.in/cgst-rate-notification", note: "The official list of notifications that set GST rates." },
  cbic: { label: "CBIC-GST portal", url: "https://cbic-gst.gov.in/", note: "The Central Board of Indirect Taxes and Customs site, with notifications and circulars." },
  pibGst: { label: "Press Information Bureau: FAQs on the GST rate changes", url: "https://www.pib.gov.in/PressReleaseIframePage.aspx?PRID=2168426", note: "A government question-and-answer note on the rate notifications effective from 22 September 2025." },
  rbiKehtaHai: { label: "RBI Kehta Hai", url: "https://rbikehtahai.rbi.org.in/", note: "The Reserve Bank of India's public education site on banking rules and customer rights." },
  rbiEmi: { label: "RBI circular: reset of floating interest rate on EMI-based personal loans", url: "https://www.rbi.org.in/scripts/FS_Notification.aspx?Id=12529&Mode=0&fn=2", note: "What lenders must tell borrowers about changes to EMI and tenure." },
  rbiEmiFaq: { label: "RBI FAQs on that circular", url: "https://www.rbi.org.in/Scripts/FAQView.aspx?Id=170", note: "Plain answers on EMI, tenure and the options open to borrowers." },
  cisa: { label: "CISA: Use strong passwords", url: "https://www.cisa.gov/secure-our-world/use-strong-passwords", note: "US government advice on long, random, unique passwords and password managers." },
  hibp: { label: "Have I Been Pwned", url: "https://haveibeenpwned.com/", note: "Check whether your email address appeared in a known data breach." },
  wcag: { label: "W3C: Understanding contrast (minimum)", url: "https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html", note: "The official explanation of the 4.5:1 and 3:1 text contrast ratios." },
  seo: { label: "Google Search Central: SEO Starter Guide", url: "https://developers.google.com/search/docs/fundamentals/seo-starter-guide", note: "Google's own beginner guide to titles, descriptions, links and content." },
  mdnImages: { label: "MDN: Image file type and format guide", url: "https://developer.mozilla.org/docs/Web/Media/Guides/Formats/Image_types", note: "Which image formats browsers support, and what each one is best for." },
  qr: { label: "Keyence: QR code structure, versions and data capacity", url: "https://www.keyence.com/resources/types-of-2d-codes_689112002.jsp", note: "How QR codes are built, including error correction and capacity." },
  dns: { label: "Cloudflare Learning Center: DNS records", url: "https://www.cloudflare.com/learning/dns/dns-records", note: "Plain explanations of A, AAAA, CNAME, MX, TXT and NS records." },
  icann: { label: "ICANN Lookup", url: "https://lookup.icann.org/", note: "ICANN's official lookup for domain registration data." },
  obs: { label: "OBS Studio", url: "https://obsproject.com/", note: "The official site of the free, open-source recording and streaming program." },
  appleRec: { label: "Apple: Record the screen on your Mac", url: "https://support.apple.com/guide/mac-help/mh26782", note: "Apple's guide to the built-in screenshot and screen recording tools." },
  investor: { label: "Investor.gov: Compound interest calculator", url: "https://www.investor.gov/financial-tools-calculators/calculators/compound-interest-calculator", note: "A free calculator from the US Securities and Exchange Commission." },
  adsensePolicies: { label: "AdSense programme policies", url: "https://support.google.com/adsense/answer/48182", note: "The rules publishers must follow to earn with AdSense." },
  adsenseApproval: { label: "Why your AdSense account might not be approved", url: "https://support.google.com/adsense/answer/9785052", note: "Common reasons for non-approval and how to fix them." },
  betterAds: { label: "Better Ads Standards", url: "https://www.betterads.org/standards/", note: "Industry standards for ad experiences people do not find annoying." },
  csv: { label: "RFC 4180: Common format for CSV files", url: "https://www.rfc-editor.org/info/rfc4180/", note: "The informational standard that describes how CSV files are written." },
} satisfies Record<string, ExtLink>;

export const ARTICLE_LINKS: Record<string, ExtLink[]> = {
  "how-to-calculate-gst-with-examples": [L.gstCouncil, L.cbic, L.pibGst],
  "how-emi-is-calculated": [L.rbiKehtaHai, L.rbiEmi, L.rbiEmiFaq],
  "jpg-vs-png-vs-webp": [L.mdnImages],
  "how-to-convert-png-to-jpg-or-webp": [L.mdnImages],
  "how-to-decode-a-qr-code-from-an-image": [L.qr],
  "how-to-convert-csv-to-json": [L.csv],
  "how-to-generate-a-strong-random-password": [L.cisa, L.hibp],
  "browser-screen-recorder-vs-obs": [L.obs, L.appleRec],
  "how-to-find-ip-address-and-domain-info-of-a-website": [L.dns, L.icann],
  "how-to-choose-a-color-scheme-for-a-website": [L.wcag],
  "on-page-seo-checklist-for-beginners": [L.seo],
  "how-to-estimate-adsense-earnings": [L.adsensePolicies, L.adsenseApproval, L.betterAds],
  "how-to-calculate-compound-growth-cagr": [L.investor],
};

export const TOOL_LINKS: Record<string, ExtLink[]> = {
  "calculators:gst-calculator": [L.gstCouncil, L.cbic],
  "calculators:loan-calculator": [L.rbiKehtaHai, L.rbiEmi],
  "calculators:cagr-calculator": [L.investor],
  "calculators:adsense-revenue-calculator": [L.adsensePolicies],
  "converters:color-converter": [L.wcag],
  "image:color-scheme-generator": [L.wcag],
  "dev:seo-audit-tool": [L.seo],
  "dev:nameserver-lookup": [L.dns],
  "dev:ip-domain-ip-lookup": [L.dns],
  "dev:domain-age-checker": [L.icann],
  "dev:strong-password-generator": [L.cisa, L.hibp],
  "media:qr-code-decoder": [L.qr],
  "media:screen-recorder": [L.obs, L.appleRec],
  "image:image-format-converter": [L.mdnImages],
  "dev:csv-to-json": [L.csv],
  "dev:json-to-csv": [L.csv],
};
