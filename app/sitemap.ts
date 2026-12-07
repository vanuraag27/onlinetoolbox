import type { MetadataRoute } from "next";
import { tools } from "@/lib/toolsConfig";
import { SITE_URL } from "@/lib/site";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`, changeFrequency: "weekly", priority: 1 },
    ...tools.map((t) => ({ url: `${SITE_URL}/tools/${t.category}/${t.slug}/`, changeFrequency: "monthly" as const, priority: 0.7 })),
    { url: `${SITE_URL}/about/`, changeFrequency: "yearly", priority: 0.4 },
    { url: `${SITE_URL}/contact/`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/privacy/`, changeFrequency: "yearly", priority: 0.3 },
  ];
}
