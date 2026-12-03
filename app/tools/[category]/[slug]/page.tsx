import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getTool, tools } from "@/lib/toolsConfig";
import ToolWorkspace from "@/components/ToolWorkspace";

type P = { params: { category: string; slug: string } };
export const generateStaticParams = () => tools.map((t) => ({ category: t.category, slug: t.slug }));
export function generateMetadata({ params }: P): Metadata {
  const t = getTool(params.category, params.slug);
  if (!t) return {};
  return { title: t.name, description: t.description, openGraph: { title: `${t.name} | Online Toolbox`, description: t.description, type: "website", siteName: "Online Toolbox" } };
}
export default function Page({ params }: P) {
  if (!getTool(params.category, params.slug)) notFound();
  return <ToolWorkspace category={params.category} slug={params.slug} />;
}
