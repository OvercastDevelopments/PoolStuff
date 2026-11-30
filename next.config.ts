import type { NextConfig } from "next";

/**
 * Redirects for the two sites that lived here before this one.
 *
 * Until August 2026 the site was Joomla under /ps/, and before that a
 * VirtueMart shop under /mycart/. Those URLs are still indexed by Google but
 * now 404, so the traffic is lost. These rules hand each old path to its
 * nearest equivalent.
 *
 * The exact old URL list could not be recovered: the Wayback Machine has no
 * captures of /ps/, and the old host now answers 421 for the domain, so it
 * cannot be crawled. The specific rules below come from the paths observed
 * while the Joomla site was still up; everything else falls through to a
 * catch-all. Google Search Console would give the definitive list of old URLs
 * still receiving traffic — worth narrowing these once it is available.
 *
 * Order matters: Next uses the first match, so specific paths come before the
 * catch-alls. `permanent: true` issues a 308, which Google treats as a 301.
 */
const redirects = async () => [
  // --- Joomla site: known pages ---
  { source: "/ps/index.php/about-us", destination: "/about", permanent: true },
  { source: "/ps/index.php/contact-us", destination: "/contact", permanent: true },
  { source: "/ps/index.php/services", destination: "/services", permanent: true },
  { source: "/ps/index.php/e-catalogues", destination: "/products", permanent: true },
  { source: "/ps/index.php/our-products", destination: "/products", permanent: true },

  // Individual product/category pages: the old slugs do not match the current
  // category slugs, so these land on the full catalog rather than guessing.
  { source: "/ps/index.php/our-products/:path*", destination: "/products", permanent: true },

  // --- Joomla site: anything else ---
  { source: "/ps/index.php/:path*", destination: "/", permanent: true },
  { source: "/ps/index.php", destination: "/", permanent: true },
  { source: "/ps/:path*", destination: "/", permanent: true },
  { source: "/ps", destination: "/", permanent: true },

  // --- The older VirtueMart shop ---
  { source: "/mycart/:path*", destination: "/products", permanent: true },
  { source: "/commitment.php", destination: "/about", permanent: true },
  { source: "/index.php", destination: "/", permanent: true },
];

/**
 * Baseline security headers. Only HSTS was present before (set by Vercel).
 *
 * The CSP is Report-Only on purpose: this site renders inline styles from
 * Next and loads product images from Vercel Blob, so an enforcing policy
 * needs to be verified page by page before it is switched on. Report-Only
 * surfaces violations in the browser console without breaking anything.
 */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
  },
  {
    key: "Content-Security-Policy-Report-Only",
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https://*.public.blob.vercel-storage.com",
      "font-src 'self' data:",
      "connect-src 'self'",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join("; "),
  },
];

const headers = async () => [{ source: "/:path*", headers: securityHeaders }];

const nextConfig: NextConfig = {
  // Playwright drives the dev server over 127.0.0.1 while Next serves on
  // localhost. Next 16 treats that as cross-origin and blocks /_next/hmr and
  // the client chunks, so nothing hydrates and every interactive test fails
  // while the markup still looks correct. Dev only; no effect on production.
  allowedDevOrigins: ["127.0.0.1", "localhost"],
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**.public.blob.vercel-storage.com" },
    ],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "10mb",
    },
  },
  redirects,
  headers,
};

export default nextConfig;
