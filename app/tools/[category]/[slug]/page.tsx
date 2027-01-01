import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { categories, getTool, tools } from "@/lib/toolsConfig";
import { breadcrumbs } from "@/lib/breadcrumbs";
import { AD_SLOTS, metaDescription, SITE_PUBLISHED, SITE_URL } from "@/lib/site";
import JsonLd from "@/components/JsonLd";
import ToolGuide from "@/components/ToolGuide";
import AdSlot from "@/components/AdSlot";
import { SEO_OVERRIDES } from "@/lib/seoOverrides";
import { LOCAL_NOTE, privacyNote } from "@/lib/guides";

const BUILT = new Date().toISOString();
import ToolWorkspace from "@/components/ToolWorkspace";

type P = { params: { category: string; slug: string } };
export const generateStaticParams = () => tools.map((t) => ({ category: t.category, slug: t.slug }));
export function generateMetadata({ params }: P): Metadata {
  const t = getTool(params.category, params.slug);
  if (!t) return {};
  const o = SEO_OVERRIDES[t.id];
  // Only tools that keep input on the device may say so in the search snippet.
  const local = privacyNote(t.id).startsWith(LOCAL_NOTE);
  const description = o?.description ?? metaDescription(t.name, t.description, tools.length, local);
  const title = o?.title ?? t.name;
  return { title, description, openGraph: { title: `${title} | Online Toolbox`, description, type: "website", siteName: "Online Toolbox", images: ["/opengraph-image.png"] } };
}
export default function Page({ params }: P) {
  if (!getTool(params.category, params.slug)) notFound();
  const t = getTool(params.category, params.slug)!;
  const schema = { "@context": "https://schema.org", "@type": "WebApplication", name: t.name, description: t.description, url: `${SITE_URL}/tools/${t.category}/${t.slug}/`, applicationCategory: "UtilitiesApplication", operatingSystem: "Any (runs in a web browser)", browserRequirements: "Requires JavaScript", isAccessibleForFree: true, inLanguage: "en", datePublished: SITE_PUBLISHED, dateModified: BUILT, offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, isPartOf: { "@id": `${SITE_URL}/#website` } };
  const cat = categories.find((c) => c.slug === t.category)!;
  return <><JsonLd data={schema} /><JsonLd data={breadcrumbs([["Home", `${SITE_URL}/`], [cat.name, `${SITE_URL}/tools/${cat.slug}/`], [t.name, `${SITE_URL}/tools/${t.category}/${t.slug}/`]])} /><ToolWorkspace category={params.category} slug={params.slug} /><AdSlot slot={AD_SLOTS.tool} /><ToolGuide tool={t} /></>;
}
