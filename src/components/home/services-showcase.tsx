import Link from "next/link";
import {
  Key,
  Home,
  MapPin,
  Building2,
  TrendingUp,
  ArrowRight,
  Check,
  MessageCircle,
} from "lucide-react";

export interface ServiceItem {
  slug: string;
  name: string;
  category: string;
  tagline: string;
  description: string;
  icon: React.ElementType;
  bullets: string[];
}

export const SERVICES_LIST: ServiceItem[] = [
  {
    slug: "houses-for-sale",
    name: "Houses for Sell, Rent & Purchase",
    category: "Residential Brokerage",
    tagline: "Bridging the gap between your dream home and reality",
    description:
      "End-to-end residential brokerage for sell, rent, and purchase with meticulous title verification, CDA & RDA transfer handling, and full financial compliance.",
    icon: Key,
    bullets: [
      "Rigorous legal scrutiny of allotment letters & title deeds",
      "CDA, RDA, and private housing society transfers",
      "FBR tax compliance & transparent documentation",
    ],
  },
  {
    slug: "house-portion-commercial-rent",
    name: "House, Portion, Commercial Space, Shop, Plaza Unit & Rent Service",
    category: "Residential & Commercial Rentals",
    tagline: "Verified rental properties across all CDA sectors in Islamabad",
    description:
      "Complete rental solutions for houses, upper and lower portions, furnished homes, commercial spaces, shops, and plaza units across all CDA sectors in Islamabad.",
    icon: Home,
    bullets: [
      "Full houses, upper & lower portions, and furnished residences for rent",
      "Commercial spaces, retail shops, office floors, and plaza units",
      "Transparent tenancy agreements, screening & smooth handover",
    ],
  },
  {
    slug: "residential-commercial-plots",
    name: "Residential & Commercial Plots",
    category: "Land & Master Developments",
    tagline: "Secure your future with high-growth land investments",
    description:
      "Prime residential and commercial plots verified across all CDA sectors in Islamabad.",
    icon: MapPin,
    bullets: [
      "Residential plots across all CDA sectors in Islamabad",
      "High-yield commercial land for multi-storey developments",
      "Physical site inspections & layout CDA NOC verification",
    ],
  },
  {
    slug: "commercial-properties",
    name: "Commercial Properties",
    category: "Corporate & Retail Corridors",
    tagline: "Elevate your business presence in prime commercial corridors",
    description:
      "Corporate office spaces and high-footfall commercial spaces across all CDA sectors in Islamabad.",
    icon: Building2,
    bullets: [
      "Executive corporate offices in prime business districts",
      "High-visibility retail shops & commercial showrooms",
      "Long-term lease advisory and rental yield optimization",
    ],
  },
  {
    slug: "investments-consultancy",
    name: "Investments Consultancy",
    category: "Strategic Wealth Advisory",
    tagline: "Maximize capital growth with disciplined real estate intelligence",
    description:
      "Data-backed hotspot identification, legal screening against unapproved schemes, and personalized capital gain strategies.",
    icon: TrendingUp,
    bullets: [
      "Deep-dive analysis of upcoming infrastructure growth corridors",
      "Strict legal vetting to eliminate unapproved or high-risk schemes",
      "Personalized investment roadmaps tailored to your horizon",
    ],
  },
];

interface ServicesShowcaseProps {
  badgeText?: string;
  title?: string;
  subtitle?: string;
  showConsultationBanner?: boolean;
}

export function ServicesShowcase({
  badgeText = "What We Offer",
  title = "Our Professional Services",
  subtitle = "End-to-end property solutions built on legal integrity, market intelligence, and dedicated client service.",
  showConsultationBanner = true,
}: ServicesShowcaseProps) {
  return (
    <section className="py-14 sm:py-24 bg-primary-50 border-t border-primary-100 overflow-x-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="max-w-3xl mb-10 sm:mb-16">
          <p className="text-xs sm:text-sm font-bold uppercase tracking-widest text-accent-600 mb-2.5 sm:mb-3">
            {badgeText}
          </p>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-primary-950 tracking-tight leading-tight">
            {title}
          </h2>
          <p className="mt-3 sm:mt-4 text-sm sm:text-lg text-primary-600 leading-relaxed font-normal">
            {subtitle}
          </p>
        </div>

        {/* Clean Service List (No cards, No images) */}
        <div className="divide-y divide-primary-200/80 border-y border-primary-200/80">
          {SERVICES_LIST.map((service, index) => {
            const Icon = service.icon;
            const itemNumber = String(index + 1).padStart(2, "0");

            return (
              <div
                key={service.slug}
                className="group py-6 sm:py-10 px-4 sm:px-6 -mx-4 sm:-mx-6 transition-colors duration-200 hover:bg-white/70 rounded-lg"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 lg:gap-8 items-start">
                  
                  {/* Left: Number + Icon + Title + Category */}
                  <div className="lg:col-span-5">
                    <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-2">
                      <span className="text-xs font-mono font-bold text-accent-600 tracking-wider">
                        {itemNumber}
                      </span>
                      <span className="text-neutral-300">/</span>
                      <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-primary-500">
                        {service.category}
                      </span>
                    </div>

                    <div className="flex items-start sm:items-center gap-3 mt-1.5">
                      <div className="h-9 w-9 rounded-lg bg-white border border-primary-200/70 text-primary-700 flex items-center justify-center group-hover:bg-accent-50 group-hover:text-accent-600 group-hover:border-accent-200 transition-colors shrink-0 shadow-2xs mt-0.5 sm:mt-0">
                        <Icon className="h-4.5 w-4.5" />
                      </div>
                      <h3 className="text-lg sm:text-2xl font-bold text-primary-950 group-hover:text-accent-600 transition-colors tracking-tight leading-snug">
                        <Link href={`/services/${service.slug}`}>
                          {service.name}
                        </Link>
                      </h3>
                    </div>

                    <p className="mt-2 text-xs sm:text-sm font-medium text-accent-700/90 leading-relaxed">
                      {service.tagline}
                    </p>
                  </div>

                  {/* Middle: Description + Bullet points */}
                  <div className="lg:col-span-5">
                    <p className="text-sm text-primary-700 leading-relaxed mb-4 font-normal">
                      {service.description}
                    </p>

                    <ul className="space-y-1.5">
                      {service.bullets.map((bullet, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-xs text-primary-600">
                          <Check className="h-3.5 w-3.5 text-accent-600 shrink-0 mt-0.5" />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Right: Clean action link */}
                  <div className="lg:col-span-2 flex lg:justify-end items-center pt-2 lg:pt-0">
                    <Link
                      href={`/services/${service.slug}`}
                      className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-primary-900 group-hover:text-accent-600 transition-colors"
                    >
                      <span>Explore Details</span>
                      <ArrowRight className="h-4 w-4 text-accent-500 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </div>

                </div>
              </div>
            );
          })}
        </div>

        {/* Simple & Clean Consultation Bar (No heavy card design) */}
        {showConsultationBanner && (
          <div className="mt-14 sm:mt-16 pt-8 border-t border-primary-200/80 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <h3 className="text-lg sm:text-xl font-bold text-primary-950">
                Looking for Bespoke Property Advisory?
              </h3>
              <p className="mt-1 text-sm text-primary-600">
                Speak directly with our senior consultants for CDA/RDA legal verification, society transfers, and investment strategies.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 w-full md:w-auto shrink-0">
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-bold bg-primary-900 hover:bg-accent-600 text-white shadow-md hover:shadow-lg transition-all duration-200 cursor-pointer w-full sm:w-auto"
              >
                <span>Request Consultation</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="https://wa.me/923332834151?text=Hi%20Imperial%20Home%20Real%20Estate,%20I%20would%20like%20to%20inquire%20about%20your%20services."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-bold bg-white border border-primary-200 hover:border-emerald-600 hover:text-emerald-700 text-primary-800 transition-all duration-200 shadow-sm cursor-pointer w-full sm:w-auto"
              >
                <MessageCircle className="h-4 w-4 text-emerald-600" />
                <span>WhatsApp Inquiry</span>
              </a>
            </div>
          </div>
        )}

      </div>
    </section>
  );
}
