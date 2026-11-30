import type { MetadataRoute } from "next";
import { getBeats } from "@/lib/data/music";
import { site } from "@/content/site";

const BASE = site.url;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const beats = await getBeats().catch(() => []);
  const fixed = ["", "/about", "/contact", "/privacy", "/terms", "/cookies"];
  return [
    ...fixed.map((p) => ({ url: `${BASE}${p}` })),
    ...beats.map((b) => ({ url: `${BASE}/music/${b.slug}` })),
  ];
}
