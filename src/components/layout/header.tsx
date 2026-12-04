"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useRef } from "react";
import { usePathname } from "next/navigation";
import { Menu, X, ChevronDown, ChevronRight, Key, Home, MapPin, Building2, TrendingUp, ArrowRight, Phone } from "lucide-react";

// Nav items before Services dropdown: About placed on second position as requested
const navBefore = [
  { name: "Home", href: "/" },
  { name: "About", href: "/about" },
  { name: "Properties", href: "/properties" },
];

// Nav items after Services dropdown
const navAfter = [
  { name: "Blogs", href: "/blogs" },
  { name: "Contact", href: "/contact" },
];

const services = [
  {
    name: "Houses for Sell, Rent & Purchase",
    href: "/services/houses-for-sale",
    icon: Key,
    description: "End-to-end sell, rent & purchase brokerage with full legal scrutiny.",
  },
  {
    name: "House, Portion, Commercial Space, Shop, Plaza Unit & Rent Service",
    href: "/services/house-portion-commercial-rent",
    icon: Home,
    description: "Houses, portions, shops, plaza units & commercial rentals.",
  },
  {
    name: "Residential & Commercial Plots",
    href: "/services/residential-commercial-plots",
    icon: MapPin,
    description: "Prime plots across all CDA sectors in Islamabad.",
  },
  {
    name: "Commercial Properties",
    href: "/services/commercial-properties",
    icon: Building2,
    description: "Prime offices & retail spaces across Islamabad sectors.",
  },
  {
    name: "Investments Consultancy",
    href: "/services/investments-consultancy",
    icon: TrendingUp,
    description: "Data-driven investment advice, risk mitigation & ROI strategy.",
  },
];

export function Header({ siteSettings }: { siteSettings: any }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const pathname = usePathname();
  const leaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleServicesEnter = () => {
    if (leaveTimer.current) clearTimeout(leaveTimer.current);
    setServicesOpen(true);
  };

  const handleServicesLeave = () => {
    leaveTimer.current = setTimeout(() => setServicesOpen(false), 150);
  };

  const isServicesActive = pathname.startsWith("/services");

  return (
    <header className="sticky top-0 z-50 w-full bg-white/95 backdrop-blur-md border-b border-primary-100 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.04)] transition-all">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-20 items-center justify-between gap-4">
          
          {/* Logo & Brand Identity */}
          <Link href="/" className="flex items-center gap-3 group shrink-0">
            <div className="relative h-12 w-12 md:h-14 md:w-14 flex items-center justify-center transition-transform duration-300 group-hover:scale-105 shrink-0">
              <Image
                src="/logo.png"
                alt="Imperial Home Real Estate Logo"
                width={120}
                height={120}
                quality={100}
                className="h-full w-full object-contain mix-blend-multiply"
                priority
              />
            </div>
            <div className="flex flex-col whitespace-nowrap">
              <span className="text-[17px] md:text-[19px] font-bold text-primary-900 leading-tight tracking-tight group-hover:text-accent-500 transition-colors">
                Imperial Home
              </span>
              <span className="text-[10px] md:text-[11px] font-semibold uppercase tracking-[0.18em] text-primary-400">
                Real Estate
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-2">
            {/* 1. Home, 2. About, 3. Properties */}
            {navBefore.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${
                    isActive
                      ? "text-accent-500 bg-accent-50/80 shadow-xs"
                      : "text-primary-600 hover:text-primary-950 hover:bg-primary-50/80"
                  }`}
                >
                  {item.name}
                </Link>
              );
            })}

            {/* 4. Services Dropdown */}
            <div
              className="relative"
              onMouseEnter={handleServicesEnter}
              onMouseLeave={handleServicesLeave}
            >
              <button
                type="button"
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${
                  isServicesActive
                    ? "text-accent-500 bg-accent-50/80 shadow-xs"
                    : "text-primary-600 hover:text-primary-950 hover:bg-primary-50/80"
                }`}
              >
                <span>Services</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-200 ${servicesOpen ? "rotate-180 text-accent-500" : "text-primary-400"}`}
                />
              </button>

              {/* Services Dropdown Flyout */}
              {servicesOpen && (
                <div
                  className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-[400px] bg-white rounded-2xl shadow-xl shadow-primary-950/10 border border-primary-100 p-3 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150 z-50"
                  onMouseEnter={handleServicesEnter}
                  onMouseLeave={handleServicesLeave}
                >
                  {/* Invisible bridge to prevent mouse leaving hover area */}
                  <div className="absolute -top-3 left-0 right-0 h-3" />

                  <div className="flex items-center justify-between px-3 pt-1.5 pb-2.5 border-b border-primary-100/70 mb-1.5">
                    <span className="text-[11px] font-bold text-primary-400 uppercase tracking-widest">
                      Specialized Services
                    </span>
                    <span className="text-[11px] font-semibold text-accent-500 text-right leading-tight">
                      All CDA Sectors in Islamabad
                    </span>
                  </div>

                  <div className="flex flex-col gap-1">
                    {services.map((service) => {
                      const Icon = service.icon;
                      const isActive = pathname === service.href;
                      return (
                        <Link
                          key={service.href}
                          href={service.href}
                          onClick={() => setServicesOpen(false)}
                          className={`flex items-center gap-3.5 px-3 py-2.5 rounded-xl group transition-all duration-200 ${
                            isActive
                              ? "bg-accent-50 text-accent-700"
                              : "hover:bg-primary-50/80 text-primary-900"
                          }`}
                        >
                          <div
                            className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                              isActive
                                ? "bg-accent-500 text-white shadow-sm"
                                : "bg-primary-100/80 text-primary-700 group-hover:bg-primary-900 group-hover:text-white"
                            }`}
                          >
                            <Icon className="h-5 w-5" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between">
                              <p
                                className={`text-sm font-bold leading-tight group-hover:text-accent-600 transition-colors ${
                                  isActive ? "text-accent-600" : "text-primary-900"
                                }`}
                              >
                                {service.name}
                              </p>
                              <ChevronRight className="h-4 w-4 text-primary-300 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all shrink-0 ml-1" />
                            </div>
                            <p className="text-xs text-primary-500 leading-snug line-clamp-1 mt-0.5">
                              {service.description}
                            </p>
                          </div>
                        </Link>
                      );
                    })}
                  </div>

                  <div className="mt-2 pt-2 border-t border-primary-100/80 px-1">
                    <Link
                      href="/services"
                      onClick={() => setServicesOpen(false)}
                      className="flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold text-accent-600 hover:bg-accent-50 transition-colors group"
                    >
                      <span>Explore All Services</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* 5. Blogs & Contact */}
            {navAfter.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href === "/blogs" && pathname.startsWith("/blogs"));
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${
                    isActive
                      ? "text-accent-500 bg-accent-50/80 shadow-xs"
                      : "text-primary-600 hover:text-primary-950 hover:bg-primary-50/80"
                  }`}
                >
                  {item.name}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Area */}
          <div className="hidden md:flex items-center gap-3 lg:gap-4 shrink-0">
            {siteSettings?.phone && (
              <a
                href={`tel:${siteSettings.phone.replace(/[^0-9+]/g, "")}`}
                className="hidden xl:inline-flex items-center gap-2 text-xs font-semibold text-primary-600 hover:text-accent-500 transition-colors py-2 px-3 rounded-xl hover:bg-primary-50"
              >
                <Phone className="h-3.5 w-3.5 text-accent-500" />
                <span>{siteSettings.phone}</span>
              </a>
            )}
            <Link
              href="/contact"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-accent-500/20 hover:bg-accent-600 active:bg-accent-700 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 whitespace-nowrap"
            >
              <span>Contact Agent</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Mobile Menu Hamburger Button */}
          <button
            type="button"
            className="md:hidden inline-flex items-center justify-center rounded-xl p-2.5 text-primary-700 hover:bg-primary-50 hover:text-primary-900 transition-colors border border-primary-200/60"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-primary-100 bg-white absolute top-full left-0 right-0 w-full animate-in slide-in-from-top-2 shadow-2xl z-50">
          <div className="px-4 py-5 space-y-1.5">
            {/* 1. Home, 2. About, 3. Properties */}
            {navBefore.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`block rounded-xl px-4 py-3 text-base font-semibold transition-colors ${
                    isActive
                      ? "bg-accent-50 text-accent-600 font-bold"
                      : "text-primary-700 hover:bg-primary-50 hover:text-primary-900"
                  }`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {item.name}
                </Link>
              );
            })}

            {/* 4. Services Accordion */}
            <div>
              <button
                type="button"
                className={`w-full flex items-center justify-between rounded-xl px-4 py-3 text-base font-semibold transition-colors ${
                  isServicesActive ? "bg-accent-50 text-accent-600 font-bold" : "text-primary-700 hover:bg-primary-50"
                }`}
                onClick={() => setMobileServicesOpen(!mobileServicesOpen)}
              >
                <span>Services</span>
                <ChevronDown
                  className={`h-5 w-5 transition-transform duration-200 ${mobileServicesOpen ? "rotate-180 text-accent-500" : "text-primary-400"}`}
                />
              </button>
              {mobileServicesOpen && (
                <div className="mt-1 ml-3 space-y-1 border-l-2 border-primary-100 pl-3 py-1">
                  <Link
                    href="/services"
                    className="block rounded-lg px-3 py-2 text-sm font-bold text-accent-600 hover:bg-accent-50 transition-colors"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setMobileServicesOpen(false);
                    }}
                  >
                    All Services Overview →
                  </Link>
                  {services.map((s) => {
                    const Icon = s.icon;
                    return (
                      <Link
                        key={s.href}
                        href={s.href}
                        className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-primary-700 hover:bg-primary-50 hover:text-primary-900 transition-colors"
                        onClick={() => {
                          setMobileMenuOpen(false);
                          setMobileServicesOpen(false);
                        }}
                      >
                        <div className="h-8 w-8 rounded-lg bg-primary-100/80 flex items-center justify-center shrink-0 text-primary-700">
                          <Icon className="h-4 w-4 text-accent-500" />
                        </div>
                        <div>
                          <p className="font-semibold text-primary-900 leading-tight">{s.name}</p>
                          <p className="text-xs text-primary-400 leading-tight mt-0.5 line-clamp-1">
                            {s.description}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 5. Blogs & Contact */}
            {navAfter.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href === "/blogs" && pathname.startsWith("/blogs"));
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`block rounded-xl px-4 py-3 text-base font-semibold transition-colors ${
                    isActive
                      ? "bg-accent-50 text-accent-600 font-bold"
                      : "text-primary-700 hover:bg-primary-50 hover:text-primary-900"
                  }`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {item.name}
                </Link>
              );
            })}

            {/* CTA & Quick Phone in mobile menu */}
            <div className="pt-4 mt-3 border-t border-primary-100/80 space-y-2.5">
              {siteSettings?.phone && (
                <a
                  href={`tel:${siteSettings.phone.replace(/[^0-9+]/g, "")}`}
                  className="flex items-center justify-center gap-2 rounded-xl border border-primary-200 py-3 text-sm font-semibold text-primary-700 hover:bg-primary-50 transition-colors"
                >
                  <Phone className="h-4 w-4 text-accent-500" />
                  <span>Call {siteSettings.phone}</span>
                </a>
              )}
              <Link
                href="/contact"
                className="flex items-center justify-center gap-2 w-full rounded-xl bg-accent-500 px-4 py-3.5 text-sm font-semibold text-white shadow-md shadow-accent-500/20 hover:bg-accent-600 active:bg-accent-700 transition-colors"
                onClick={() => setMobileMenuOpen(false)}
              >
                <span>Contact Agent</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
