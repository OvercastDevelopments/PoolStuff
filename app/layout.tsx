import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const SITE_URL = "https://poolstuff.co.nz";
const SITE_NAME = "PoolStuff";
const TITLE = "PoolStuff — Pool Products, Service & Installation";
const DESCRIPTION =
  "PoolStuff supplies quality pool products and professional installation, maintenance, and repair services.";

export const metadata: Metadata = {
  // metadataBase lets every page resolve a canonical URL and absolute Open
  // Graph image from its own relative path.
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "./" },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_NZ",
    url: "./",
    title: TITLE,
    description: DESCRIPTION,
    images: [
      {
        url: "/hero/1.jpg",
        width: 1200,
        height: 630,
        alt: "Commercial aquatic facility equipped by PoolStuff",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/hero/1.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
