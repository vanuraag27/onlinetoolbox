import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT_EMAIL, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = { title: "Contact", description: `Contact ${SITE_NAME} to report a bug, suggest a new tool or ask a question. Tell us the tool, your device and what happened so we can help.` };

export default function Contact() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 leading-relaxed [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-semibold [&_li]:mt-1 [&_p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-6">
      <h1 className="text-3xl font-bold tracking-tight">Contact us</h1>
      <p>We would like to hear from you. Send an email to <a className="font-medium underline" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. We read every message, but we cannot promise a reply time.</p>

      <h2>Reporting a problem</h2>
      <p>A good report lets us fix things quickly. Please include:</p>
      <ul><li>The name of the tool, or the address of the page.</li><li>What you did, what you expected and what happened instead.</li><li>Your device and browser, for example Chrome on Android. The <Link href="/tools/media/system-information-tool/" className="underline">System Information tool</Link> can show these details.</li><li>A screenshot, if you can.</li></ul>

      <h2>Suggesting a tool</h2>
      <p>Tell us what you would like to do and why existing tools do not help. Ideas that many people need, and that can run safely in a browser, are the easiest to add.</p>

      <h2>Privacy questions</h2>
      <p>Read the <Link href="/privacy/" className="underline">Privacy Policy</Link> first. If your question is still open, email us and write Privacy in the subject.</p>

      <h2>Before you write</h2>
      <p>We cannot recover files or text you did not save, because tools run on your device and we never receive your content. We also cannot give financial, legal or medical advice.</p>
    </main>
  );
}
