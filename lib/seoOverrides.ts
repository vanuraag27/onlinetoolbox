// Search-friendly page titles and descriptions for tool pages, based on the words people actually search for
// (Search Console data). The tool name shown on the page does not change. The site adds " | Online Toolbox" to every title.
export type SeoOverride = { title: string; description: string };

export const SEO_OVERRIDES: Record<string, SeoOverride> = {
  "media:teleprompter": { title: "Online Teleprompter: Free, No Download", description: "A free online teleprompter that runs in your browser. Paste your script, set the speed and text size, and read it while you record, present or join a video call. No sign-up." },
  "text:break-line-removal": { title: "Remove Line Breaks Online", description: "Remove line breaks from text online and join broken lines into clean paragraphs. Choose a space, comma or custom separator. Free, with no sign-up." },
  "calculators:time-calculator": { title: "Time Calculator: Add and Subtract Time", description: "Add or subtract hours, minutes and seconds, or find the time between two clock times. Results in h:mm:ss, decimal hours and minutes. Free, no sign-up." },
  "text:disclaimer-generator": { title: "Free Website Disclaimer Generator", description: "Create a website disclaimer from a short form, then copy or download it. Free, with no sign-up. It is a starting template, not legal advice." },
  "text:duplicate-word-checker": { title: "Duplicate Word Finder and Checker", description: "Find repeated words in your text, see how often each word is used, and remove words repeated back to back. Free, with no sign-up." },
  "dev:ip-domain-ip-lookup": { title: "IP Address and Domain IP Lookup", description: "Find the IP address of a domain, or see your own public IP address, with approximate location details. Free, with no sign-up." },
  "calculators:equity-calculator": { title: "Equity Dilution Calculator for Startups", description: "See how a funding round changes who owns your company: investor share, option pool and your diluted ownership. Free, with no sign-up." },
  "media:speedtest-checker": { title: "Internet Speed Test: Download, Upload, Ping", description: "Check your internet speed in your browser: download, upload, ping and jitter in about half a minute. Free, with no sign-up." },
  "converters:case-converter": { title: "Case Converter: Upper, Lower and Title Case", description: "Change text to uppercase, lowercase, title case, sentence case, camelCase, snake_case and more. Free, with no sign-up." },
  "text:text-to-speech": { title: "Text to Speech Online: Free Browser Voices", description: "Read text aloud with the voices on your device. Choose the language, speed and pitch. Free, with no sign-up." },
  "dev:json-viewer": { title: "JSON Viewer: Explore JSON as a Tree", description: "Paste JSON and explore it as a collapsible tree to find values quickly. Free, runs in your browser, with no sign-up." },
};
