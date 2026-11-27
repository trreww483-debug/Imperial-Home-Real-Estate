import { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import prisma from "@/lib/prisma";
import { aboutConfig } from "@/lib/about-config";
import { Building2, MapPin, Star, Shield, ShieldCheck, Users, TrendingUp, HeartHandshake, Home, ArrowRight, MessageCircle, Briefcase, Quote } from "lucide-react";

export const metadata: Metadata = {
  title: "About Us | Islamabad Luxury Real Estate",
  description: "Learn about Imperial Home Real Estate, our founder Mr. Abideen, and our specialized luxury property services in Islamabad sectors F-6, F-7, F-8, F-10, and F-11.",
  alternates: {
    canonical: "https://www.imperialhome.com/about",
  },
  openGraph: {
    title: "About Imperial Home Real Estate | Islamabad",
    description: "Learn about Imperial Home Real Estate, our founder Mr. Abideen, and our specialized luxury property services in Islamabad sectors F-6, F-7, F-8, F-10, and F-11.",
    url: "https://www.imperialhome.com/about",
    images: [{ url: "/logo.png", width: 1200, height: 630, alt: "Imperial Home Real Estate" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "About Imperial Home Real Estate | Islamabad",
    description: "Learn about Imperial Home Real Estate and our specialized luxury property services in Islamabad.",
    images: ["/logo.png"],
  },
};

export const dynamic = 'force-dynamic';

export default async function AboutPage() {
  // Fetch all active staff
  const staffMembers = await prisma.user.findMany({
    where: { role: "STAFF", isActive: true },
    select: { id: true, name: true, phone: true, image: true, designation: true },
    orderBy: { createdAt: "asc" },
  });

  return (
    <main className="min-h-screen">
      
      {/* 1. Hero Section */}
      <section className="relative py-32 sm:py-48 overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <Image
            src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80"
            alt="Corporate Real Estate Building"
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-white/80 backdrop-blur-[2px]"></div>
        </div>
        
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <div className="mx-auto flex h-28 w-28 md:h-32 md:w-32 items-center justify-center mb-8 rounded-full overflow-hidden shadow-xl border border-primary-200/60">
            <Image
              src="/logo.png"
              alt="Imperial Home Real Estate Logo"
              width={200}
              height={200}
              quality={100}
              className="h-full w-full object-cover rounded-full"
            />
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-primary-900 sm:text-6xl mb-6">
            Imperial Home Real Estate
          </h1>
          <p className="mx-auto max-w-2xl text-xl text-primary-700 font-medium">
            {aboutConfig.hero.tagline}
          </p>
        </div>
      </section>

      {/* 2. Our Story */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 -mt-16 relative z-20">
        <div className="bg-white rounded-3xl shadow-2xl shadow-primary-900/10 border border-neutral-100 overflow-hidden">
          <div className="grid lg:grid-cols-2">
            <div className="p-8 sm:p-16 flex flex-col justify-center">
              <span className="text-accent-500 font-bold tracking-wider uppercase text-sm mb-4 block">
                Our Story
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold text-primary-900 mb-6">{aboutConfig.story.title}</h2>
              <p className="text-lg text-primary-600 leading-relaxed">
                {aboutConfig.story.paragraph}
              </p>
            </div>
            <div className="relative h-64 sm:h-96 lg:h-auto hidden sm:block">
              <Image
                src="https://images.unsplash.com/photo-1599930113854-d6d7fd521f10?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                alt="Islamabad Pakistan Cityscape"
                fill
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3. Why Choose Us / Our Value Section */}
      <section className="bg-white py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16 max-w-2xl mx-auto">
            <span className="text-accent-500 font-bold tracking-wider uppercase text-sm mb-3 block">
              Our Value
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-primary-900">Why Choose Us</h2>
            <p className="mt-4 text-base sm:text-lg text-primary-600">
              The pillars that make Imperial Home Real Estate stand out in a competitive market.
            </p>
          </div>
          
          {/* Professional 4-Quadrant Curved Container matching reference design */}
          <div className="max-w-2xl lg:max-w-3xl mx-auto">
            <div className="bg-[#F4F4F5] rounded-[32px] sm:rounded-[36px] overflow-hidden shadow-lg border border-primary-100 grid grid-cols-1 sm:grid-cols-2">
              
              {/* Card 1: Trusted & Verified (Top-Left) */}
              <div className="group p-8 sm:p-10 lg:p-12 flex flex-col items-center text-center bg-[#F4F4F5] relative transition-colors duration-300">
                <div className="w-14 h-14 rounded-2xl bg-white shadow-sm border border-black/[0.04] flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                  <Shield className="w-6 h-6 text-primary-900 stroke-[1.75]" />
                </div>
                <h3 className="text-xl sm:text-[22px] font-bold text-primary-900 mb-3 tracking-tight">
                  Trusted &amp; Verified
                </h3>
                <p className="text-sm sm:text-base text-primary-600 leading-relaxed max-w-[280px]">
                  Every property listing is verified by our expert team. We ensure complete transparency.
                </p>
              </div>

              {/* Card 2: Expert Team (Top-Right) */}
              <div className="group p-8 sm:p-10 lg:p-12 flex flex-col items-center text-center bg-white sm:rounded-bl-[48px] shadow-[0_4px_24px_-4px_rgba(0,0,0,0.06)] relative z-10 transition-colors duration-300">
                <div className="w-14 h-14 rounded-2xl bg-[#F4F4F5] shadow-inner border border-black/[0.04] flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                  <Users className="w-6 h-6 text-primary-900 stroke-[1.75]" />
                </div>
                <h3 className="text-xl sm:text-[22px] font-bold text-primary-900 mb-3 tracking-tight">
                  Expert Team
                </h3>
                <p className="text-sm sm:text-base text-primary-600 leading-relaxed max-w-[280px]">
                  Our experienced professionals provide personalized guidance for your investments.
                </p>
              </div>

              {/* Card 3: Market Insights (Bottom-Left) */}
              <div className="group p-8 sm:p-10 lg:p-12 flex flex-col items-center text-center bg-[#F4F4F5] sm:bg-white sm:rounded-tr-[48px] sm:shadow-[0_4px_24px_-4px_rgba(0,0,0,0.06)] relative z-10 transition-colors duration-300">
                <div className="w-14 h-14 rounded-2xl bg-white sm:bg-[#F4F4F5] sm:shadow-inner border border-black/[0.04] flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                  <TrendingUp className="w-6 h-6 text-primary-900 stroke-[1.75]" />
                </div>
                <h3 className="text-xl sm:text-[22px] font-bold text-primary-900 mb-3 tracking-tight">
                  Market Insights
                </h3>
                <p className="text-sm sm:text-base text-primary-600 leading-relaxed max-w-[280px]">
                  Get access to real-time market data to make informed decisions with confidence.
                </p>
              </div>

              {/* Card 4: Client Satisfaction (Bottom-Right) */}
              <div className="group p-8 sm:p-10 lg:p-12 flex flex-col items-center text-center bg-white sm:bg-[#F4F4F5] relative transition-colors duration-300">
                <div className="w-14 h-14 rounded-2xl bg-[#F4F4F5] sm:bg-white shadow-sm border border-black/[0.04] flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                  <HeartHandshake className="w-6 h-6 text-primary-900 stroke-[1.75]" />
                </div>
                <h3 className="text-xl sm:text-[22px] font-bold text-primary-900 mb-3 tracking-tight">
                  Client Satisfaction
                </h3>
                <p className="text-sm sm:text-base text-primary-600 leading-relaxed max-w-[280px]">
                  Commitment to quality, timeliness, and exceeding our clients&apos; expectations.
                </p>
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* 5. Leadership Section (Executive Statement — No Image) */}
      <section className="bg-primary-950 py-24 sm:py-32 relative overflow-hidden text-white border-t border-primary-900">
        {/* Subtle atmospheric ambient glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[500px] bg-accent-500/10 rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary-800/20 rounded-full blur-[100px] pointer-events-none" />

        <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          
          {/* Header & Leader Identity */}
          <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/15 backdrop-blur-md text-xs font-bold text-accent-400 uppercase tracking-[0.2em] mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-accent-400 animate-pulse" />
              Leadership &amp; Vision
            </div>

            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white mb-3">
              Mr. Abideen
            </h2>
            <p className="text-accent-400 text-sm sm:text-base font-bold uppercase tracking-[0.25em]">
              Founder &amp; Chief Executive Officer
            </p>
          </div>

          {/* Executive Philosophy Quote Card */}
          <div className="relative bg-white/[0.04] border border-white/10 rounded-3xl p-8 sm:p-14 backdrop-blur-md shadow-2xl mb-14">
            <Quote className="h-10 w-10 sm:h-12 sm:w-12 text-accent-400/50 mb-6 shrink-0" />
            
            <p className="text-primary-100 text-xl sm:text-2xl md:text-3xl font-medium leading-relaxed italic mb-8">
              &ldquo;Our mission is to establish an unmatched benchmark of trust, discretion, and market precision in Islamabad real estate. We focus exclusively on the capital&apos;s premier sectors &mdash; delivering verified opportunities, direct transparency, and exceptional value for every client we serve.&rdquo;
            </p>

            <div className="flex items-center justify-between flex-wrap gap-4 pt-6 border-t border-white/10">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-accent-500/20 border border-accent-400/40 flex items-center justify-center text-accent-400 font-bold text-sm">
                  MA
                </div>
                <div>
                  <h4 className="font-bold text-white text-base leading-tight">Mr. Abideen</h4>
                  <p className="text-xs text-primary-400 font-medium">Imperial Home Real Estate &bull; Islamabad</p>
                </div>
              </div>

              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-accent-400 bg-accent-500/10 px-3.5 py-1.5 rounded-full border border-accent-500/20">
                <ShieldCheck className="h-4 w-4" />
                Executive Leadership
              </div>
            </div>
          </div>

          {/* 3 Core Leadership Pillars */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            <div className="bg-white/[0.03] hover:bg-white/[0.06] border border-white/10 rounded-2xl p-6 sm:p-8 transition-all duration-300">
              <div className="h-12 w-12 rounded-xl bg-accent-400/10 border border-accent-400/20 flex items-center justify-center text-accent-400 mb-5">
                <MapPin className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Prime Sector Focus</h3>
              <p className="text-sm text-primary-300 leading-relaxed font-medium">
                Deep specialization and market authority exclusively across Islamabad sectors F-6, F-7, F-8, F-10, and F-11.
              </p>
            </div>

            <div className="bg-white/[0.03] hover:bg-white/[0.06] border border-white/10 rounded-2xl p-6 sm:p-8 transition-all duration-300">
              <div className="h-12 w-12 rounded-xl bg-accent-400/10 border border-accent-400/20 flex items-center justify-center text-accent-400 mb-5">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Uncompromising Due Diligence</h3>
              <p className="text-sm text-primary-300 leading-relaxed font-medium">
                Rigorous CDA verification, title authentication, and transparent documentation for absolute peace of mind.
              </p>
            </div>

            <div className="bg-white/[0.03] hover:bg-white/[0.06] border border-white/10 rounded-2xl p-6 sm:p-8 transition-all duration-300">
              <div className="h-12 w-12 rounded-xl bg-accent-400/10 border border-accent-400/20 flex items-center justify-center text-accent-400 mb-5">
                <Star className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">High-Value Client Advisory</h3>
              <p className="text-sm text-primary-300 leading-relaxed font-medium">
                Tailored portfolio stewardship trusted by high-net-worth families, corporate leaders, and overseas Pakistanis.
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* 6. Team Section */}
      <section className="bg-white py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16 max-w-2xl mx-auto">
            <span className="text-accent-500 font-bold tracking-wider uppercase text-sm mb-4 block">
              Our People
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-primary-900">Meet Our Team</h2>
            <p className="mt-4 text-lg text-primary-600">The dedicated professionals ready to assist you.</p>
          </div>

          {staffMembers.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {staffMembers.map((staff) => (
                <div
                  key={staff.id}
                  className="group flex flex-col items-center text-center p-4 hover:-translate-y-2 transition-all duration-300"
                >
                  {/* Round Profile Photo — real image or initials fallback */}
                  <div className="relative h-32 w-32 rounded-full overflow-hidden bg-primary-700 border-4 border-primary-50 shadow-md mb-6 group-hover:border-accent-100 transition-colors flex items-center justify-center shrink-0">
                    {staff.image ? (
                      <Image
                        src={staff.image}
                        alt={staff.name || "Staff Member"}
                        fill
                        className="object-cover"
                        sizes="128px"
                      />
                    ) : (
                      <span className="text-3xl font-black text-white select-none">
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
                  <h3 className="text-xl font-bold text-primary-900 leading-tight">{staff.name}</h3>
                  <p className="text-xs font-semibold text-accent-500 uppercase tracking-widest mt-1 mb-4">
                    {staff.designation || "Property Consultant"}
                  </p>

                  {/* Animated Divider */}
                  <div className="w-8 h-0.5 bg-primary-200 rounded-full mb-6 group-hover:bg-accent-400 group-hover:w-16 transition-all duration-300" />

                  {/* WhatsApp Contact Button */}
                  <a
                    href={`https://wa.me/${(staff.phone || "923000000000").replace(/\D/g, "")}?text=Hi%20${encodeURIComponent(staff.name || "")},%20I%20found%20your%20profile%20on%20the%20Imperial%20Home%20Real%20Estate%20website%20and%20would%20like%20to%20consult%20with%20you.`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-auto w-full inline-flex items-center justify-center gap-2 rounded-xl bg-accent-500 text-white px-4 py-3 text-sm font-bold shadow-sm hover:bg-accent-600 hover:shadow-md transition-all"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Contact Agent
                  </a>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center text-primary-500 py-16 bg-primary-50 rounded-3xl border border-primary-100">
              Our team profiles are currently being updated.
            </div>
          )}
        </div>
      </section>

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

    </main>
  );
}
