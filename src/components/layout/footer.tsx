import Link from "next/link";
import Image from "next/image";
import { MapPin, Mail, MessageCircle } from "lucide-react";

export function Footer({ siteSettings }: { siteSettings: any }) {
  const currentYear = new Date().getFullYear();

  const phone = siteSettings?.phone || "+92 333 2834151";
  const email = siteSettings?.email || "info@imperialhome.com";
  const address = siteSettings?.address
    ? `${siteSettings.address}, ${siteSettings.city || "Islamabad"}`
    : "F-10 Markaz, Islamabad, Pakistan";
  const hours = siteSettings?.businessHours || "Mon - Sat: 9:00 AM - 7:00 PM";

  return (
    <footer className="bg-[#F8FAFC] text-slate-600 border-t border-slate-200/80">
      {/* Main Footer Content */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Column 1: Brand & Socials (Col 1-4) */}
          <div className="lg:col-span-4 space-y-4 pr-0 lg:pr-6">
            <Link href="/" className="inline-flex items-center gap-3 group">
              <div className="h-12 w-12 rounded-full overflow-hidden shadow-sm border border-slate-200 flex items-center justify-center shrink-0 transition-transform group-hover:scale-105">
                <Image
                  src="/logo.png"
                  alt="Imperial Home Real Estate"
                  width={96}
                  height={96}
                  quality={100}
                  className="h-full w-full object-cover rounded-full"
                />
              </div>
              <span className="text-2xl font-bold tracking-tight text-slate-900 group-hover:text-accent-600 transition-colors">
                Imperial Home<span className="text-accent-500">.</span>
              </span>
            </Link>

            <p className="text-sm text-slate-500 leading-relaxed max-w-sm">
              Islamabad&apos;s premier real estate consultancy and luxury brokerage.
              Specializing in Sell, Rent &amp; Purchase across New Blue Area, E-7, F-6, F-7, F-8, and prime housing
              developments.
            </p>

            {/* Social Links */}
            <div className="flex items-center gap-2.5 pt-2">
              <a
                href={siteSettings?.facebook || "https://facebook.com/imperialhome"}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="h-9 w-9 rounded-full bg-white border border-slate-200/90 shadow-sm flex items-center justify-center text-slate-600 hover:text-[#1877F2] hover:border-[#1877F2]/40 hover:shadow transition-all"
              >
                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
              </a>

              <a
                href={siteSettings?.instagram || "https://instagram.com/imperialhome"}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="h-9 w-9 rounded-full bg-white border border-slate-200/90 shadow-sm flex items-center justify-center text-slate-600 hover:text-[#E4405F] hover:border-[#E4405F]/40 hover:shadow transition-all"
              >
                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                </svg>
              </a>

              <a
                href={siteSettings?.youtube || "https://youtube.com/@imperialhome"}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="h-9 w-9 rounded-full bg-white border border-slate-200/90 shadow-sm flex items-center justify-center text-slate-600 hover:text-[#FF0000] hover:border-[#FF0000]/40 hover:shadow transition-all"
              >
                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Column 2: NAVIGATION (Col 5-6) */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-xs font-bold text-slate-900 tracking-[0.2em] uppercase">
              NAVIGATION
            </h3>
            <ul className="space-y-2.5">
              <li>
                <Link href="/about" className="text-sm text-slate-600 hover:text-slate-900 transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/properties" className="text-sm text-slate-600 hover:text-slate-900 transition-colors">
                  Properties
                </Link>
              </li>
              <li>
                <Link href="/services" className="text-sm text-slate-600 hover:text-slate-900 transition-colors">
                  Services
                </Link>
              </li>
              <li>
                <Link href="/properties?type=new" className="text-sm text-slate-600 hover:text-slate-900 transition-colors">
                  Blog
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-sm text-slate-600 hover:text-slate-900 transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-sm text-slate-600 hover:text-slate-900 transition-colors">
                  Get Quotation
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: OUR SERVICES (Col 7-8) */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-xs font-bold text-slate-900 tracking-[0.2em] uppercase">
              OUR SERVICES
            </h3>
            <ul className="space-y-2.5">
              <li>
                <Link href="/services/houses-for-sale" className="text-sm text-slate-600 hover:text-slate-900 transition-colors">
                  Architecture
                </Link>
              </li>
              <li>
                <Link href="/services/residential-commercial-plots" className="text-sm text-slate-600 hover:text-slate-900 transition-colors">
                  Interior Design
                </Link>
              </li>
              <li>
                <Link href="/services/commercial-properties" className="text-sm text-slate-600 hover:text-slate-900 transition-colors">
                  Finishing
                </Link>
              </li>
              <li>
                <Link href="/services" className="text-sm text-slate-600 hover:text-slate-900 transition-colors">
                  Grey Structure
                </Link>
              </li>
              <li>
                <Link href="/services" className="text-sm text-slate-600 hover:text-slate-900 transition-colors">
                  Renovation
                </Link>
              </li>
              <li>
                <Link href="/services" className="text-sm text-slate-600 hover:text-slate-900 transition-colors">
                  Furnishing
                </Link>
              </li>
              <li>
                <Link href="/services" className="text-sm text-slate-600 hover:text-slate-900 transition-colors">
                  Landscape
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: CONTACT US (Col 9-12) */}
          <div className="lg:col-span-4 space-y-4">
            <h3 className="text-xs font-bold text-slate-900 tracking-[0.2em] uppercase">
              CONTACT US
            </h3>
            <div className="space-y-3.5">
              <div className="flex items-start gap-3 text-sm text-slate-600">
                <MapPin className="h-4 w-4 text-slate-500 mt-1 shrink-0" />
                <span className="leading-relaxed">{address}</span>
              </div>

              <div className="flex items-center gap-3 text-sm text-slate-600">
                <MessageCircle className="h-4 w-4 text-emerald-500 shrink-0" />
                <a
                  href={`tel:${phone.replace(/[^0-9+]/g, "")}`}
                  className="hover:text-slate-900 transition-colors"
                >
                  {phone}
                </a>
              </div>

              <div className="flex items-center gap-3 text-sm text-slate-600">
                <Mail className="h-4 w-4 text-slate-500 shrink-0" />
                <a
                  href={`mailto:${email}`}
                  className="hover:text-slate-900 transition-colors"
                >
                  {email}
                </a>
              </div>

              {/* Working Hours */}
              <div className="pt-2 border-t border-slate-200/80 space-y-1">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
                  WORKING HOURS
                </p>
                <p className="text-sm font-bold text-slate-900">
                  {hours}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-slate-200/80 bg-[#F1F5F9]/60">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-5">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <p>
              &copy; {currentYear} Imperial Home Real Estate. All rights reserved.
            </p>
            <div className="flex flex-wrap items-center gap-5 sm:gap-6">
              <Link href="/about" className="hover:text-slate-800 transition-colors">
                Privacy Policy
              </Link>
              <Link href="/about" className="hover:text-slate-800 transition-colors">
                Terms of Service
              </Link>
              <span>
                Powered By{" "}
                <a
                  href="https://anthrixtechnologies.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-slate-800 hover:text-accent-600 transition-colors"
                >
                  Anthrix Technologies
                </a>
              </span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
