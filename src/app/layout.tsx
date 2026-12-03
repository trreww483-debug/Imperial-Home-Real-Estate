import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import { siteConfig } from "@/config/site";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = siteConfig.url;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  alternates: {
    canonical: siteUrl,
  },
  title: {
    default: "Imperial Home Real Estate | Luxury Properties in Islamabad",
    template: "%s | Imperial Home Real Estate",
  },
  description:
    "Imperial Home Real Estate — your trusted partner for luxury houses, plots, and commercial properties across all CDA sectors in Islamabad.",
  keywords: [
    "Imperial Home Real Estate",
    "Imperial Home",
    "Islamabad real estate",
    "all CDA sectors in Islamabad",
    "CDA sectors Islamabad real estate",
    "houses for sale Islamabad",
    "houses for rent Islamabad",
    "houses for purchase Islamabad",
    "plots for sale Islamabad",
    "luxury real estate Islamabad",
    "property investment Islamabad",
  ],
  icons: {
    icon: "/logo.png",
    apple: "/logo.png",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "Imperial Home Real Estate",
    title: "Imperial Home Real Estate | Luxury Properties in Islamabad",
    description:
      "Your trusted partner for property sell, rent, purchase, and investment across all CDA sectors in Islamabad.",
    images: [
      {
        url: "/logo.png",
        width: 1200,
        height: 630,
        alt: "Imperial Home Real Estate Logo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Imperial Home Real Estate | Luxury Properties in Islamabad",
    description:
      "Your trusted partner for luxury houses, plots, and commercial properties across all CDA sectors in Islamabad.",
    images: ["/logo.png"],
  },
  verification: {
    google: "q_Ce6xdjIbDomTxdUfTHpTPWuhm9FxuIM1Kh2xZ3iVc",
  },
};

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "RealEstateAgent",
  "name": "Imperial Home Real Estate",
  "url": siteUrl,
  "logo": `${siteUrl}/logo.png`,
  "image": `${siteUrl}/logo.png`,
  "description": "Islamabad's premier luxury real estate agency, specializing across all CDA sectors in Islamabad.",
  "telephone": "+92 333 2834151",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "F-10 Markaz",
    "addressLocality": "Islamabad",
    "addressRegion": "Islamabad Capital Territory",
    "postalCode": "44000",
    "addressCountry": "PK"
  },
  "geo": {
    "@type": "GeoCoordinates",
    "latitude": 33.6971,
    "longitude": 73.0123
  },
  "areaServed": [
    { "@type": "AdministrativeArea", "name": "All CDA Sectors, Islamabad" }
  ],
  "priceRange": "$$$$"
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-primary-50">
        <main className="flex-1 flex flex-col">{children}</main>
      </body>
    </html>
  );
}
