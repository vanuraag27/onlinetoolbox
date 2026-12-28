// Search-friendly page titles and descriptions for tool pages, based on the words people actually search for
// (Search Console data). The tool name shown on the page does not change. The site adds " | Online Toolbox" to every title.
export type SeoOverride = { title: string; description: string };

export const SEO_OVERRIDES: Record<string, SeoOverride> = {
  "media:teleprompter": { title: "Online Teleprompter: Free, No Download", description: "A free online teleprompter that runs in your browser. Paste your script, set the speed and text size, and read it while you record, present or join a video call. No sign-up." },
  "text:break-line-removal": { title: "Remove Line Breaks Online", description: "Remove line breaks from text online and join broken lines into clean paragraphs. Choose a space, comma or custom separator. Free, with no sign-up." },
  "calculators:time-calculator": { title: "Time Calculator Online: Add and Subtract Time", description: "Online time calculator: add or subtract hours, minutes and seconds, or find the time between two clock times. Results in h:mm:ss, decimal hours and minutes. Free, no sign-up." },
  "text:disclaimer-generator": { title: "Free Website Disclaimer Generator", description: "Create a website disclaimer from a short form, then copy or download it. Free, with no sign-up. It is a starting template, not legal advice." },
  "text:duplicate-word-checker": { title: "Duplicate Word Finder and Checker", description: "Find repeated words in your text, see how often each word is used, and remove words repeated back to back. Free, with no sign-up." },
  "dev:ip-domain-ip-lookup": { title: "IP Domain Lookup: Find the IP of Any Domain", description: "IP domain lookup: find the IP address of any domain, or see your own public IP address, with approximate location details. Free, with no sign-up." },
  "calculators:equity-calculator": { title: "Equity Calculator for Startup Dilution", description: "Equity calculator for startup funding rounds: see the investor share, the option pool and your diluted ownership. Also explains home equity and return on equity. Free, no sign-up." },
  "media:speedtest-checker": { title: "Internet Speed Test: Download, Upload, Ping", description: "Check your internet speed in your browser: download, upload, ping and jitter in about half a minute. Free, with no sign-up." },
  "converters:case-converter": { title: "Case Converter: Upper, Lower and Title Case", description: "Change text to uppercase, lowercase, title case, sentence case, camelCase, snake_case and more. Free, with no sign-up." },
  "text:text-to-speech": { title: "Text to Speech Online: Free Browser Voices", description: "Free text to speech online: read text aloud with the voices on your device, including Hindi and other languages when your device has them. Adjust speed and pitch. No sign-up." },
  "dev:json-viewer": { title: "JSON Viewer Online: View JSON as a Tree", description: "Open a JSON file or paste JSON and view it as a collapsible tree with search and path copying. Free, runs in your browser, with no sign-up." },
  "text:speech-to-text": { title: "Speech to Text Online Free: Hindi, English", description: "Free speech to text in your browser: speak in English, Hindi, Bengali, Tamil, Telugu, Marathi, Gujarati and more, then copy or download the text. No sign-up." },
};

// Page titles for the six category pages (the site adds " | Online Toolbox"). Descriptions come from lib/categoryInfo.ts.
export const CATEGORY_TITLES: Record<string, string> = {
  converters: "Online Converters: Units, Currency, Color",
  calculators: "Online Calculators: Loan, GST, EMI, Margin",
  text: "Online Text Tools: Counter, Case, Sort",
  image: "Online Image Tools: Resize, Compress, Edit",
  dev: "Developer Tools: JSON, CSV, XML, DNS, SEO",
  media: "Media Tools: Recorder, Teleprompter, Timer",
};
