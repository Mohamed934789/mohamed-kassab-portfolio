import type { MetadataRoute } from "next";
import { siteOrigin } from '@/config/site';
export default function sitemap(): MetadataRoute.Sitemap {
  return siteOrigin
    ? [{ url: siteOrigin, changeFrequency: "monthly", priority: 1 }]
    : [];
}
