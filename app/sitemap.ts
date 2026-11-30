import type { MetadataRoute } from "next";
import { prisma } from "./lib/prisma";

const BASE = "https://poolstuff.co.nz";

// Rebuilt hourly rather than on every request: 165 products is a real query
// and crawlers hit this far more often than the catalog changes.
export const revalidate = 3600;

const STATIC_PAGES = ["", "/products", "/new-products", "/services", "/about", "/contact"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const base: MetadataRoute.Sitemap = STATIC_PAGES.map((path) => ({
    url: `${BASE}${path}`,
    lastModified: now,
    changeFrequency: path === "" ? "weekly" : "monthly",
    priority: path === "" ? 1 : 0.8,
  }));

  try {
    const [products, categories] = await Promise.all([
      prisma.product.findMany({ select: { slug: true, updatedAt: true } }),
      prisma.category.findMany({ select: { slug: true, updatedAt: true } }),
    ]);

    return [
      ...base,
      ...categories.map((c) => ({
        url: `${BASE}/products/${c.slug}`,
        lastModified: c.updatedAt,
        changeFrequency: "monthly" as const,
        priority: 0.7,
      })),
      ...products.map((p) => ({
        url: `${BASE}/product/${p.slug}`,
        lastModified: p.updatedAt,
        changeFrequency: "monthly" as const,
        priority: 0.6,
      })),
    ];
  } catch {
    // A database hiccup should degrade the sitemap to the static pages, not
    // serve a 500 to a crawler.
    return base;
  }
}
