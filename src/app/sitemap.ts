import type { MetadataRoute } from "next";
import { TECHNICAL_ARTICLES } from "@/articles/data";
import { CALCULATOR_MODULES } from "@/calculators/registry";

const BASE_URL = "https://vibecalc.myalfian.me";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: BASE_URL,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${BASE_URL}/guides`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
  ];

  const calcRoutes: MetadataRoute.Sitemap = CALCULATOR_MODULES.map((calc) => ({
    url: `${BASE_URL}/calc/${calc.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.85,
  }));

  const guideRoutes: MetadataRoute.Sitemap = TECHNICAL_ARTICLES.map((art) => ({
    url: `${BASE_URL}/guides/${art.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...calcRoutes, ...guideRoutes];
}
