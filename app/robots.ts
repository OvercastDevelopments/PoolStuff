import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // The admin is already behind auth; this just keeps it out of results.
        disallow: ["/admin", "/admin/"],
      },
    ],
    sitemap: "https://poolstuff.co.nz/sitemap.xml",
    host: "https://poolstuff.co.nz",
  };
}
