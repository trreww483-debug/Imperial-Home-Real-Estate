import Image from "next/image";
import { Metadata } from "next";
import { ServicesShowcase } from "@/components/home/services-showcase";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Real Estate Services in Islamabad (F-6 to F-11, G-6 to G-11)",
  description:
    "Explore Imperial Home Real Estate's specialized services in Islamabad sectors F-6 to F-11, G-6 to G-11 — houses for sell, rent, and purchase, prime plots, construction, commercial spaces, and investment consultancy.",
  alternates: {
    canonical: `${siteConfig.url}/services`,
  },
  openGraph: {
    title: "Real Estate Services in Islamabad | Imperial Home Real Estate",
    description: "Specialized services in Islamabad sectors F-6 to F-11, G-6 to G-11 — houses for sell, rent, and purchase, plots, construction, and investment consultancy.",
    url: `${siteConfig.url}/services`,
    images: [{ url: "/logo.png", width: 1200, height: 630, alt: "Real Estate Services Islamabad" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Real Estate Services in Islamabad | Imperial Home Real Estate",
    description: "Specialized services for sell, rent, and purchase in Islamabad sectors F-6 to F-11, G-6 to G-11.",
    images: ["/logo.png"],
  },
};

export default function ServicesPage() {
  return (
    <main className="min-h-screen">
      {/* Hero */}
      <section className="relative py-32 sm:py-44 overflow-hidden flex items-center">
        <Image
          src="https://images.unsplash.com/photo-1560518883-ce09059eeffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80"
          alt="Our Services"
          fill
          className="object-cover object-center"
          priority
        />
        <div className="absolute inset-0 bg-primary-900/80" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <span className="text-accent-300 font-bold tracking-wider uppercase text-sm mb-4 block">
            What We Do
          </span>
          <h1 className="text-4xl sm:text-6xl font-bold text-white mb-6">Our Services</h1>
          <p className="text-xl text-primary-200 max-w-2xl mx-auto">
            Comprehensive real estate solutions — from property sell, rent, and purchase to growing your investment portfolio.
          </p>
        </div>
      </section>

      {/* Services Grid & Showcase */}
      <ServicesShowcase
        badgeText="Our Expertise"
        title="Comprehensive Real Estate Solutions"
        subtitle="Explore our specialized services tailored to meet individual homeowners, corporate institutions, and discerning investors across Pakistan."
        showConsultationBanner={true}
      />
    </main>
  );
}
