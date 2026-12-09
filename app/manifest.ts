import type { MetadataRoute } from "next";
import { tools } from "@/lib/toolsConfig";
export const dynamic = "force-static";
// Relative URLs resolve against the manifest's own address, so they also work under a base path.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Online Toolbox", short_name: "Toolbox", description: `${tools.length} free converters, calculators, text, image, developer and media tools that run in your browser.`,
    start_url: "./", scope: "./", display: "standalone", orientation: "any", background_color: "#fafafa", theme_color: "#4f46e5", categories: ["utilities", "productivity"],
    icons: [{ src: "icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" }, { src: "icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" }, { src: "icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" }],
  };
}
