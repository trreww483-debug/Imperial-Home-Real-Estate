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

const siteUrl = (process.env.NEXT_PUBLIC_APP_URL || process.env.AUTH_URL || "https://imperial-home-real-estate.vercel.app").replace(/\/$/, "");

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
    "Imperial Home Real Estate — your trusted partner for luxury houses, plots, and commercial properties exclusively in Islamabad prime sectors: F-6, F-7, F-8, F-10, and F-11.",
  keywords: [
    "Imperial Home Real Estate",
    "Imperial Home",
    "Islamabad real estate",
    "Islamabad sectors F-6 F-7 F-8 F-10 F-11",
    "houses for sale Islamabad",
    "plots for sale Islamabad",
    "F-6 Islamabad real estate",
    "F-7 Islamabad real estate",
    "F-8 Islamabad real estate",
    "F-10 Islamabad real estate",
    "F-11 Islamabad real estate",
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
    url: "https://www.imperialhome.com",
    siteName: "Imperial Home Real Estate",
    title: "Imperial Home Real Estate | Luxury Properties in Islamabad",
    description:
      "Your trusted partner for buying, selling, and investing in luxury properties in Islamabad sectors F-6, F-7, F-8, F-10, and F-11.",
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
      "Your trusted partner for luxury houses, plots, and commercial properties in Islamabad sectors F-6, F-7, F-8, F-10, and F-11.",
    images: ["/logo.png"],
  },
};

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "RealEstateAgent",
  "name": "Imperial Home Real Estate",
  "url": "https://www.imperialhome.com",
  "logo": "https://www.imperialhome.com/logo.png",
  "image": "https://www.imperialhome.com/logo.png",
  "description": "Islamabad's premier luxury real estate agency, specializing exclusively in prime sectors F-6, F-7, F-8, F-10, and F-11.",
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
    "latitude": 33.6931,
    "longitude": 73.0116
  },
  "areaServed": [
    { "@type": "AdministrativeArea", "name": "Sector F-6, Islamabad" },
    { "@type": "AdministrativeArea", "name": "Sector F-7, Islamabad" },
    { "@type": "AdministrativeArea", "name": "Sector F-8, Islamabad" },
    { "@type": "AdministrativeArea", "name": "Sector F-10, Islamabad" },
    { "@type": "AdministrativeArea", "name": "Sector F-11, Islamabad" }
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
