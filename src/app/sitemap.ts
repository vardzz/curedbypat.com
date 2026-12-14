import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/app/lib/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: getSiteUrl(),
      lastModified: "2026-12-14",
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
