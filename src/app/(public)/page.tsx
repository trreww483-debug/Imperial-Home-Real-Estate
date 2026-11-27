import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import prisma from "@/lib/prisma";
import { 
  Building2, ArrowRight, Shield, Users, TrendingUp, 
  Star, HeartHandshake, MessageCircle, Briefcase, MapPin, Key, UserCheck
} from "lucide-react";
import { PropertyFilters } from "@/components/property/property-filters";
import { HeroSlider } from "@/components/home/hero-slider";
import { LatestProperties } from "@/components/home/latest-properties";
import { TestimonialsSlider } from "@/components/home/testimonials-slider";
import { ServicesShowcase } from "@/components/home/services-showcase";

export const metadata: Metadata = {
  title: {
    absolute: "Imperial Home Real Estate | Luxury Properties in Islamabad (F-6, F-7, F-8, F-10, F-11)",
  },
  description: "Imperial Home Real Estate is Islamabad's premier luxury real estate agency. Specializing exclusively in prime sectors F-6, F-7, F-8, F-10, and F-11 for houses, plots, and commercial properties.",
  alternates: {
    canonical: "https://www.imperialhome.com",
  },
  openGraph: {
    title: "Imperial Home Real Estate | Luxury Properties in Islamabad (F-6, F-7, F-8, F-10, F-11)",
    description: "Imperial Home Real Estate is Islamabad's premier luxury real estate agency. Specializing exclusively in prime sectors F-6, F-7, F-8, F-10, and F-11.",
    url: "https://www.imperialhome.com",
    siteName: "Imperial Home Real Estate",
    images: [
      {
        url: "/logo.png",
        width: 1200,
        height: 630,
        alt: "Imperial Home Real Estate",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Imperial Home Real Estate | Luxury Properties in Islamabad (F-6, F-7, F-8, F-10, F-11)",
    description: "Imperial Home Real Estate is Islamabad's premier luxury real estate agency. Specializing exclusively in prime sectors F-6, F-7, F-8, F-10, and F-11.",
    images: ["/logo.png"],
  },
};

export const dynamic = 'force-dynamic';

export default async function Home() {
  // 1. Fetch Dynamic Data

  // Top 4 Staff Members
  const staffMembers = await prisma.user.findMany({
    where: { role: "STAFF", isActive: true },
    select: { id: true, name: true, phone: true, image: true, designation: true },
    orderBy: { createdAt: "desc" },
    take: 4,
  });

  const testimonials = [
    {
      id: "1",
      name: "Ahmed Raza",
      role: "First-time Buyer",
      quote: "Imperial Home Real Estate made buying our first home incredibly easy. Their transparency and dedication are unmatched in the market.",
      image: null,
      rating: 5,
    },
    {
      id: "2",
      name: "Sarah Khan",
      role: "Property Investor",
      quote: "The market insights provided by the Imperial Home Real Estate team helped me secure a highly profitable commercial plot in Islamabad.",
      image: null,
      rating: 5,
    },
    {
      id: "3",
      name: "Usman Ali",
      role: "Homeowner",
      quote: "From viewing to closing, they handled everything professionally. I highly recommend them to anyone looking to buy or sell.",
      image: null,
      rating: 5,
    },
    {
      id: "4",
      name: "Fatima Noor",
      role: "Business Owner",
      quote: "Renting a commercial space through them was a breeze. Highly professional and responsive team.",
      image: null,
      rating: 5,
    },
  ];

  return (
    <>
      {/* 1. HERO SECTION — Image Slider */}
      <HeroSlider>
        <PropertyFilters />
      </HeroSlider>


      {/* 3. LATEST PROPERTIES (Server Component) */}
      <LatestProperties />

      {/* 3. WHY CHOOSE US */}
      <section className="py-24 bg-primary-50 border-t border-primary-100">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            {/* Left Content */}
            <div className="max-w-xl">
              <span className="text-accent-500 font-bold tracking-wider uppercase text-sm mb-4 block">
                Why choose us
              </span>
              <h2 className="text-4xl sm:text-5xl font-bold text-primary-900 tracking-tight leading-[1.15] mb-6">
                Experience the Difference with Premium Real Estate Services
              </h2>
              <p className="text-lg text-primary-600 leading-relaxed">
                Discover the perfect blend of expertise and dedication in every property we handle. Our tailored real estate services ensure exceptional results, perfectly aligned with your vision.
              </p>
            </div>

            {/* Right Grid (Clover design) */}
            <div className="grid grid-cols-2 gap-1 p-1 bg-primary-100/50 rounded-3xl overflow-hidden shadow-lg border border-primary-100">
              {/* Top Left */}
              <div className="bg-primary-50 p-8 sm:p-10 flex flex-col items-center text-center rounded-br-[4rem] transition-colors hover:bg-primary-100">
                <div className="h-14 w-14 bg-white rounded-2xl flex items-center justify-center shadow-sm text-accent-500 mb-6">
                  <Shield className="h-7 w-7" />
                </div>
                <h3 className="text-xl font-bold text-primary-900 mb-3">Trusted & Verified</h3>
                <p className="text-primary-600 text-sm leading-relaxed">Every property listing is verified by our expert team. We ensure complete transparency.</p>
              </div>

              {/* Top Right */}
              <div className="bg-white p-8 sm:p-10 flex flex-col items-center text-center rounded-bl-[4rem] transition-colors hover:bg-primary-50">
                <div className="h-14 w-14 bg-primary-50 rounded-2xl flex items-center justify-center shadow-sm text-accent-500 mb-6 border border-primary-100">
                  <Users className="h-7 w-7" />
                </div>
                <h3 className="text-xl font-bold text-primary-900 mb-3">Expert Team</h3>
                <p className="text-primary-600 text-sm leading-relaxed">Our experienced professionals provide personalized guidance for your investments.</p>
              </div>

              {/* Bottom Left */}
              <div className="bg-white p-8 sm:p-10 flex flex-col items-center text-center rounded-tr-[4rem] transition-colors hover:bg-primary-50">
                <div className="h-14 w-14 bg-primary-50 rounded-2xl flex items-center justify-center shadow-sm text-accent-500 mb-6 border border-primary-100">
                  <TrendingUp className="h-7 w-7" />
                </div>
                <h3 className="text-xl font-bold text-primary-900 mb-3">Market Insights</h3>
                <p className="text-primary-600 text-sm leading-relaxed">Get access to real-time market data to make informed decisions with confidence.</p>
              </div>

              {/* Bottom Right */}
              <div className="bg-primary-50 p-8 sm:p-10 flex flex-col items-center text-center rounded-tl-[4rem] transition-colors hover:bg-primary-100">
                <div className="h-14 w-14 bg-white rounded-2xl flex items-center justify-center shadow-sm text-accent-500 mb-6">
                  <HeartHandshake className="h-7 w-7" />
                </div>
                <h3 className="text-xl font-bold text-primary-900 mb-3">Client Satisfaction</h3>
                <p className="text-primary-600 text-sm leading-relaxed">Commitment to quality, timeliness, and exceeding our clients' expectations.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. WHAT WE OFFER / OUR SERVICES */}
      <ServicesShowcase />


      {/* 5. TESTIMONIALS */}
      <section className="py-24 bg-primary-50 border-t border-primary-100">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="text-accent-500 font-bold tracking-wider uppercase text-sm mb-4 block">
              Testimonials
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-primary-900 tracking-tight">
              What Our Clients Say
            </h2>
            <p className="mt-4 text-primary-500 max-w-xl mx-auto">
              Don&apos;t just take our word for it — hear from the families and investors we&apos;ve helped.
            </p>
          </div>

          <TestimonialsSlider testimonials={testimonials} />

        </div>
      </section>

      {/* 5. MEET OUR AGENTS STRIP */}
      {staffMembers.length > 0 && (
        <section className="py-24 bg-primary-50 border-t border-primary-100">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
              <div>
                <span className="text-accent-500 font-bold tracking-wider uppercase text-sm mb-3 block">
                  Our People
                </span>
                <h2 className="text-3xl sm:text-4xl font-bold text-primary-900 tracking-tight">
                  Meet Our Experts
                </h2>
              </div>
              <Link
                href="/about"
                className="inline-flex items-center gap-2 text-sm font-semibold text-primary-600 hover:text-accent-600 transition-colors"
              >
                View full team
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {staffMembers.map((staff) => (
                <Link
                  key={staff.id}
                  href="/about"
                  className="group flex flex-col items-center text-center p-4 hover:-translate-y-2 transition-all duration-300"
                >
                  {/* Round Profile Photo — real image or initials fallback */}
                  <div className="relative h-28 w-28 rounded-full overflow-hidden bg-primary-700 border-4 border-primary-50 shadow-md mb-5 group-hover:border-accent-100 transition-colors flex items-center justify-center shrink-0">
                    {staff.image ? (
                      <Image
                        src={staff.image}
                        alt={staff.name || "Staff Member"}
                        fill
                        className="object-cover"
                        sizes="112px"
                      />
                    ) : (
                      <span className="text-2xl font-black text-white select-none">
                        {(staff.name || "?")
                          .split(" ")
                          .filter(Boolean)
                          .slice(0, 2)
                          .map((w: string) => w[0].toUpperCase())
                          .join("")}
                      </span>
                    )}
                  </div>

                  {/* Name & Title */}
                  <h3 className="text-lg font-bold text-primary-900 leading-tight">{staff.name}</h3>
                  <p className="text-xs font-semibold text-accent-500 uppercase tracking-widest mt-1 mb-4">
                    {staff.designation || "Property Consultant"}
                  </p>

                  {/* Divider */}
                  <div className="w-8 h-0.5 bg-primary-200 rounded-full mb-4 group-hover:bg-accent-400 group-hover:w-12 transition-all duration-300" />

                  {/* View Profile */}
                  <span className="text-sm font-semibold text-primary-500 group-hover:text-accent-500 transition-colors">
                    View Profile →
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. CTA SECTION */}
      <section className="relative py-24 sm:py-32 overflow-hidden flex items-center justify-center min-h-[500px]">
        {/* Background Image behind the whole section */}
        <Image
          src="https://images.unsplash.com/photo-1608020932658-d0e19a69580b?auto=format&fit=crop&w=2000&q=80"
          alt="Faisal Mosque and Margalla Hills, Islamabad"
          fill
          className="object-cover object-center"
        />
        {/* Dark overlay over the entire section background */}
        <div className="absolute inset-0 bg-primary-900/85" />
        
        <div className="relative z-10 w-full mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-[3rem] bg-white/10 backdrop-blur-md border border-white/20 shadow-2xl text-center px-8 py-16 sm:py-20 sm:px-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight mb-4">
              Ready to Find Your Perfect Property?
            </h2>
            <p className="text-lg text-primary-200 max-w-2xl mx-auto mb-10">
              Browse our complete catalog of premium listings or get in touch with an agent to start your journey.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/properties"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl bg-accent-500 px-8 py-4 text-sm font-bold text-white shadow-lg shadow-accent-500/20 hover:bg-accent-600 transition-all hover:scale-105"
              >
                Browse Listings
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/contact"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl bg-white/10 px-8 py-4 text-sm font-bold text-white border border-white/20 shadow-sm hover:bg-white/20 transition-all"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
