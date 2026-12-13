import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://curedbypat.com",
      lastModified: new Date(),
    },
  ];
}
