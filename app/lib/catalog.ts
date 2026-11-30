import { unstable_cache } from "next/cache";
import { prisma } from "./prisma";

/**
 * Cached catalog reads.
 *
 * Every public page queried Postgres on each request, because `force-dynamic`
 * is set across the site. A single product page view therefore cost four
 * queries — nav categories, the metadata lookup, the product itself, and
 * related products — and a category page cost three. On 2026-11-30 that
 * exhausted Neon's monthly compute allowance and /products, /new-products and
 * every detail page started returning 500s.
 *
 * These wrappers cache the query *results*. The pages stay dynamic, so nothing
 * is prerendered at build time and a cold Neon still cannot fail a build —
 * which is the reason `force-dynamic` was added in the first place (see the
 * comment in app/(site)/layout.tsx).
 *
 * Freshness comes from `updateTag(CATALOG_TAG)`, which every admin write
 * calls. The one-hour window is only a backstop in case an invalidation is
 * ever missed; it is not how the site is meant to stay current.
 *
 * Each query selects its fields explicitly. That keeps `createdAt` /
 * `updatedAt` out of the cache, so nothing relies on a `Date` surviving
 * serialisation and coming back as a `Date`.
 */
export const CATALOG_TAG = "catalog";

const cacheOptions = { revalidate: 3600, tags: [CATALOG_TAG] };

/** Category list for the nav dropdown — runs on every page via the layout. */
export const getNavCategories = unstable_cache(
  () =>
    prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { name: true, slug: true },
    }),
  ["nav-categories"],
  cacheOptions,
);

/** The three products featured on the home page, looked up by slug. */
export const getFeaturedProducts = unstable_cache(
  (slugs: string[]) =>
    prisma.product.findMany({
      where: { slug: { in: slugs } },
      select: { name: true, slug: true, blurb: true, imageUrl: true },
    }),
  ["featured-products"],
  cacheOptions,
);

/** Everything /products needs: the full product list plus each category's order mode. */
export const getCatalog = unstable_cache(
  () =>
    Promise.all([
      prisma.product.findMany({
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
        select: {
          id: true,
          slug: true,
          name: true,
          price: true,
          blurb: true,
          imageUrl: true,
          sortOrder: true,
          category: { select: { name: true } },
          subcategory: { select: { name: true } },
        },
      }),
      prisma.category.findMany({
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
        select: { name: true, productOrder: true },
      }),
    ]),
  ["catalog"],
  cacheOptions,
);

/** Products flagged as new, most recently updated first. */
export const getNewProducts = unstable_cache(
  () =>
    prisma.product.findMany({
      where: { isNew: true },
      orderBy: [{ updatedAt: "desc" }, { name: "asc" }],
      select: {
        id: true,
        slug: true,
        name: true,
        price: true,
        blurb: true,
        imageUrl: true,
        category: { select: { name: true } },
      },
    }),
  ["new-products"],
  cacheOptions,
);

/** A category landing page and its subcategory tiles. */
export const getCategoryBySlug = unstable_cache(
  (slug: string) =>
    prisma.category.findUnique({
      where: { slug },
      select: {
        name: true,
        heroTitle: true,
        heroBlurb: true,
        subcategories: {
          orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
          select: { id: true, name: true, icon: true, blurb: true },
        },
      },
    }),
  ["category-by-slug"],
  cacheOptions,
);

/** A single product. Shared by the page and its `generateMetadata`, so the
 *  two no longer cost two separate queries. */
export const getProductBySlug = unstable_cache(
  (slug: string) =>
    prisma.product.findUnique({
      where: { slug },
      select: {
        id: true,
        name: true,
        price: true,
        blurb: true,
        imageUrl: true,
        isNew: true,
        categoryId: true,
        category: { select: { name: true, slug: true } },
        subcategory: { select: { name: true } },
      },
    }),
  ["product-by-slug"],
  cacheOptions,
);

/** Up to three other products from the same category. */
export const getRelatedProducts = unstable_cache(
  (categoryId: string, excludeId: string) =>
    prisma.product.findMany({
      where: { categoryId, NOT: { id: excludeId } },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      take: 3,
      select: {
        id: true,
        slug: true,
        name: true,
        price: true,
        blurb: true,
        imageUrl: true,
        category: { select: { name: true } },
      },
    }),
  ["related-products"],
  cacheOptions,
);
