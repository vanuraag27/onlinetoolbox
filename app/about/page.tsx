import type { Metadata } from "next";
import Link from "next/link";
import { categories, tools } from "@/lib/toolsConfig";
import { SITE_NAME, SITE_URL, CONTACT_EMAIL, SITE_PUBLISHED, OPERATOR, LOCATION, SAME_AS } from "@/lib/site";
import { ARTICLES } from "@/lib/articles";

const launched = new Date(SITE_PUBLISHED).toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export const metadata: Metadata = { title: "About", description: `${SITE_NAME} is a free collection of ${tools.length} browser-based tools. Learn why it exists, how your data is handled and what you can do with it.` };

export default function About() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 leading-relaxed [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-semibold [&_li]:mt-1 [&_p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-6">
      <h1 className="text-3xl font-bold tracking-tight">About {SITE_NAME}</h1>
      <p>{SITE_NAME} is a free collection of {tools.length} everyday tools that you can use straight from your web browser: converters, calculators, text and image tools, developer helpers, and recorders and timers. There is nothing to install, no account to create and no fee.</p>

      <h2>Quick facts</h2>
      <ul>
        <li><strong>Name:</strong> {SITE_NAME} ({SITE_URL.replace("https://", "")})</li>
        <li><strong>What it is:</strong> a free website with {tools.length} browser-based tools in {categories.length} categories, plus {ARTICLES.length} written guides.</li>
        <li><strong>Launched:</strong> {launched}</li>
        <li><strong>Price:</strong> free to use. There is no account, no sign-up and no paid plan.</li>
        <li><strong>Where it runs:</strong> in your web browser on phones, tablets and computers. JavaScript is required.</li>
        <li><strong>Your files:</strong> most tools process them on your device, and tools that call an outside service say so on their page.</li>
        {OPERATOR && <li><strong>Run by:</strong> {OPERATOR}</li>}
        {LOCATION && <li><strong>Based in:</strong> {LOCATION}</li>}
        <li><strong>Contact:</strong> <a href={`mailto:${CONTACT_EMAIL}`} className="underline">{CONTACT_EMAIL}</a></li>
        {SAME_AS.length > 0 && <li><strong>Source code:</strong> <a href={SAME_AS[0]} className="underline" rel="noopener">{SAME_AS[0].replace("https://", "")}</a></li>}
      </ul>

      <h2>Why it exists</h2>
      <p>Most online tools are scattered across many websites, full of pop-ups, or ask you to upload your files to someone else&apos;s server. This site puts the tools you need in one place, keeps them fast, and runs them on your own device wherever that is possible.</p>

      <h2>What is inside</h2>
      <ul>{categories.map((c) => <li key={c.slug}><strong>{c.name}:</strong> {tools.filter((t) => t.category === c.slug).length} tools</li>)}</ul>
      <p>You can search every tool from the <Link href="/" className="underline">home page</Link>, mark favorites, and install the site as an app on your phone or computer so it also works offline after your first visit.</p>

      <h2>Our principles</h2>
      <ul>
        <li><strong>Private by design.</strong> Most tools process your text, files, images and audio on your device. Tools that need an outside service say so on their page and in the <Link href="/privacy/" className="underline">Privacy Policy</Link>.</li>
        <li><strong>Free and simple.</strong> No sign-up and no paywalls.</li>
        <li><strong>Honest about limits.</strong> Each tool page explains what it can and cannot do, and which browsers it needs.</li>
        <li><strong>Written for real use.</strong> Every tool has a short guide with steps and answers to common questions.</li>
      </ul>

      <h2>Please note</h2>
      <p>The calculators, the legal text generators (disclaimer, terms and privacy policy) and the translator give general results for information only. They are not financial, legal, medical or professional advice, so check important results with a qualified person. Tools that use free public services, such as exchange rates, translation and screenshots, depend on those services and may sometimes be slow or unavailable.</p>

      <h2>Get in touch</h2>
      <p>Found a bug, want a new tool, or have a question? Visit the <Link href="/contact/" className="underline">Contact page</Link>. Feedback shapes what we build next.</p>
    </main>
  );
}
