// Single source of truth for every tool: search, routing, nav and metadata read from here.
export type Category = { slug: string; name: string; phase: number };
export type Tool = { id: string; name: string; slug: string; category: string; description: string; phase: number };

export const categories: Category[] = [
  { slug: "converters", name: "Converters", phase: 2 },
  { slug: "calculators", name: "Calculators", phase: 2 },
  { slug: "text", name: "Text tools", phase: 3 },
  { slug: "image", name: "Image & design", phase: 4 },
  { slug: "dev", name: "Dev tools", phase: 5 },
  { slug: "media", name: "Media & utilities", phase: 6 },
];

const raw: Record<string, [string, string][]> = {
  converters: [
    ["Units Converter", "Convert length, area, weight, speed, power and bytes."],
    ["Currency Converter", "Convert between world currencies with live rates."],
    ["Color Converter", "Convert HEX, RGB and HSL with a color picker."],
    ["Case Converter", "Change text to upper, lower, title, camel, snake and more."],
    ["Number to Roman Converter", "Convert numbers to Roman numerals and back."],
    ["Unix Timestamp Converter", "Convert Unix time to dates and back."],
    ["Text ⇄ Binary", "Convert text to 8-bit binary and back."],
    ["Text ⇄ ASCII", "Convert text to ASCII codes and back."],
    ["Text ⇄ Decimal", "Convert text to decimal bytes and back."],
    ["ASCII ⇄ Binary", "Convert ASCII codes to binary and back."],
    ["HEX ⇄ Binary", "Convert hexadecimal and binary numbers."],
    ["HEX ⇄ Decimal", "Convert hexadecimal and decimal numbers."],
    ["Decimal ⇄ Binary", "Convert decimal and binary numbers."],
    ["Octal ⇄ Binary", "Convert octal and binary numbers."],
    ["Octal ⇄ Decimal", "Convert octal and decimal numbers."],
  ],
  calculators: [
    ["Calculator", "Basic and scientific calculator with history."],
    ["Loan Calculator", "Work out EMI, total interest and the repayment schedule."],
    ["Mortgage Calculator", "Estimate monthly mortgage payments with tax and insurance."],
    ["GST Calculator", "Add or remove GST with CGST and SGST split."],
    ["Sales Tax Calculator", "Find the price before and after sales tax."],
    ["Margin Calculator", "Calculate profit, margin and markup."],
    ["PayPal Fee Calculator", "See the fees on a PayPal payment."],
    ["CAGR Calculator", "Compute compound annual growth rate."],
    ["Dividend Calculator", "Project dividend income with optional reinvestment."],
    ["Equity Calculator", "Model ownership and dilution after an investment."],
    ["Discounted Cash Flow Calculator", "Estimate NPV, intrinsic value and IRR."],
    ["AdSense Revenue Calculator", "Estimate earnings from pageviews, CTR and CPC."],
    ["Age Calculator", "Find your exact age and next birthday."],
    ["Time Calculator", "Add, subtract and compare durations."],
    ["Reading Time Calculator", "Estimate reading and speaking time for a text."],
    ["Bitwise Calculator", "Run AND, OR and XOR on binary numbers."],
  ],
  text: [
    ["Text Editor", "Write plain text with auto-save and .txt download."],
    ["Word Pad", "Rich text editor with fonts and colors."],
    ["Word & Character Counter", "Count words, characters, sentences and paragraphs."],
    ["Duplicate Word Checker", "Find and remove repeated words."],
    ["Reverse Text Generator", "Reverse text, words or word order."],
    ["Sort Text Lines", "Sort lines alphabetically, by length or randomly."],
    ["Remove Lines Containing", "Delete or keep lines that match a word or pattern."],
    ["Break Line Removal", "Remove line breaks and join text."],
    ["Text to Slug", "Turn titles into URL-safe slugs."],
    ["Lorem Text Generator", "Generate Lorem Ipsum paragraphs, sentences or words."],
    ["Random Word Generator", "Generate random English words."],
    ["Fancy Font Generator", "Turn text into decorative Unicode styles."],
    ["Text to ASCII Art", "Render text as banner ASCII art."],
    ["Language Translator", "Translate text between 50+ languages."],
    ["Text to PDF", "Turn text into a downloadable PDF."],
    ["Text to Speech", "Read text aloud with your choice of voice."],
    ["Speech to Text", "Dictate and get a live transcript."],
    ["Disclaimer Generator", "Create a website disclaimer from a short form."],
    ["Terms & Conditions Generator", "Create terms and conditions from a short form."],
    ["Privacy Policy Generator", "Create a privacy policy from a short form."],
  ],
  image: [
    ["Image Compressor", "Shrink image file size in your browser."],
    ["Image Resizer / Enlarger", "Resize by pixels or percentage."],
    ["Image Format Converter", "Convert between JPG, PNG and WebP."],
    ["Image to Text (OCR)", "Extract text from an image."],
    ["Online Photo Editor", "Apply filters, crop, rotate and add text."],
    ["URL to Image", "Capture a screenshot of a web page."],
    ["YouTube Thumbnail Downloader", "Download thumbnails from a YouTube link."],
    ["Color Scheme Generator", "Build matching five-color palettes."],
    ["Chart Maker", "Make line, pie and doughnut charts."],
    ["Business Card Maker", "Design and download a business card."],
    ["Resume Builder", "Build a resume and download it as PDF."],
    ["Digital Signature Tool", "Draw a signature and save it as PNG."],
  ],
  dev: [
    ["JSON Viewer", "Explore JSON as a collapsible tree."],
    ["JSON ⇄ Text", "Convert JSON to readable text and back."],
    ["JSON → CSV", "Flatten JSON into CSV."],
    ["CSV → JSON", "Turn CSV into JSON."],
    ["XML ⇄ JSON", "Convert between XML and JSON."],
    ["OPML → JSON", "Convert OPML outlines to JSON."],
    ["HTML Beautifier", "Format messy HTML."],
    ["CSS Beautifier", "Format compressed CSS."],
    ["JavaScript Beautifier", "Format minified JavaScript."],
    ["HTML Minifier", "Shrink HTML size."],
    ["CSS Minifier", "Shrink CSS size."],
    ["JavaScript Minifier", "Shrink JavaScript size."],
    ["Responsive Website Tester", "Preview a site at desktop, tablet and phone sizes."],
    ["SEO Audit Tool", "Check a page's title, meta tags and headings."],
    ["Nameserver Lookup", "Find a domain's nameservers."],
    ["IP / Domain IP Lookup", "Look up your IP or a domain's IP."],
    ["Domain Age Checker", "Find when a domain was registered."],
    ["Dummy Placeholder Generator", "Make placeholder images of any size."],
    ["Fake / Unique Name Generator", "Generate random names, usernames and emails."],
    ["Fake Address Generator", "Generate sample addresses for testing."],
    ["Strong Password Generator", "Create secure random passwords."],
  ],
  media: [
    ["Screen Recorder", "Record your screen with optional audio."],
    ["Audio Recorder", "Record audio from your microphone."],
    ["Microphone Test", "Check that your microphone works."],
    ["Video to Audio Converter", "Extract audio from a video file."],
    ["SpeedTest Checker", "Measure ping, download and upload speed."],
    ["System Monitor", "Watch memory, CPU, battery, network and FPS."],
    ["System Information Tool", "See your browser, OS and screen details."],
    ["Countdown Timer", "Count down with presets and an alarm."],
    ["Stopwatch", "Time with laps and CSV export."],
    ["QR Code Generator", "Make QR codes for links, WhatsApp, text and email."],
    ["QR Code Decoder", "Read QR codes from an image or webcam."],
    ["URL Shortener", "Shorten long links."],
    ["Toss Coin Game", "Flip a coin and track results."],
    ["Bank IFSC Code Checker", "Look up bank branch details by IFSC."],
    ["Country Code Finder", "Find country codes, dial codes and currencies."],
    ["Dictaphone", "Record voice memos, keep them on your device and bookmark key moments."],
    ["Teleprompter", "Scroll your script at your own speed while you speak."],
  ],
};

export const slugify = (s: string) =>
  s.toLowerCase().replace(/⇄/g, "to").replace(/→/g, "to").replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const tools: Tool[] = categories.flatMap((c) =>
  raw[c.slug].map(([name, description]) => {
    const slug = slugify(name);
    return { id: `${c.slug}:${slug}`, name, slug, category: c.slug, description, phase: c.phase };
  })
);
export const getTool = (category: string, slug: string) => tools.find((t) => t.category === category && t.slug === slug);
export const getCategory = (slug: string) => categories.find((c) => c.slug === slug);

// Subsequence fuzzy match: higher score = better. Returns -1 for no match.
export function fuzzyScore(query: string, text: string): number {
  const q = query.toLowerCase().trim(), t = text.toLowerCase();
  if (!q) return 0;
  if (t.includes(q)) return 100 - t.indexOf(q);
  let i = 0, gaps = 0;
  for (const ch of t) { if (ch === q[i]) i++; else if (i > 0) gaps++; if (i === q.length) break; }
  return i === q.length ? 50 - gaps : -1;
}
