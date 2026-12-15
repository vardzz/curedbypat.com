import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/app/lib/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getSiteUrl();

  return [
    {
      url: baseUrl,
      lastModified: "2026-12-14",
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${baseUrl}/book`,
      lastModified: "2026-12-15",
      changeFrequency: "monthly",
      priority: 0.9,
    },
  ];
}
