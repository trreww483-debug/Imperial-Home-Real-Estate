"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Building2,
  Users,
  UserSquare2,
  Settings,
  UserCircle,
  FileSpreadsheet,
  MapPin,
  ExternalLink,
  ShieldCheck,
  Briefcase,
  Menu,
  X,
} from "lucide-react";

type Role = "ADMIN" | "STAFF";

type SidebarProps = {
  role: Role;
  user: {
    name: string | null | undefined;
    email: string | null | undefined;
    image?: string | null | undefined;
  };
  children?: React.ReactNode;
};

export function Sidebar({ role, user, children }: SidebarProps) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  // Close mobile drawer on route change
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  // Close drawer on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  // Prevent background scroll when mobile drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const adminLinks = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
    { href: "/admin/inventory", label: "Inventory", icon: FileSpreadsheet },
    { href: "/admin/properties", label: "Properties", icon: Building2 },
    { href: "/admin/locations", label: "Locations", icon: MapPin },
    { href: "/admin/clients", label: "Clients & Leads", icon: Users },
    { href: "/admin/staff", label: "Staff Management", icon: UserSquare2 },
    { href: "/admin/settings", label: "Site Settings", icon: Settings },
  ];

  const staffLinks = [
    { href: "/staff", label: "My Dashboard", icon: LayoutDashboard, exact: true },
    { href: "/staff/inventory", label: "Inventory Sheet", icon: FileSpreadsheet },
    { href: "/staff/properties", label: "My Properties", icon: Building2 },
    { href: "/staff/clients", label: "My Clients", icon: Users },
    { href: "/staff/profile", label: "My Profile", icon: UserCircle },
  ];

  const links = role === "ADMIN" ? adminLinks : staffLinks;
  const isRoleAdmin = role === "ADMIN";
  const userInitial = user.name?.charAt(0).toUpperCase() || (isRoleAdmin ? "A" : "S");

  return (
    <>
      {/* ── Mobile Top Header (Visible only on < md screens) ────────────────── */}
      <header className="h-16 w-full bg-primary-900 border-b border-primary-800 px-4 flex items-center justify-between md:hidden shrink-0 z-30 shadow-md">
        {/* Hamburger Menu Toggle Button */}
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="h-10 w-10 flex items-center justify-center rounded-xl bg-primary-800/80 hover:bg-primary-800 text-primary-200 hover:text-white border border-primary-700/60 transition-colors cursor-pointer"
          aria-label="Open sidebar menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Brand Logo in Mobile Topbar */}
        <Link href={isRoleAdmin ? "/admin" : "/staff"} className="flex items-center gap-2 group">
          <div className="h-9 w-9 rounded-lg bg-white p-0.5 overflow-hidden shadow-xs border border-primary-700/60 flex items-center justify-center shrink-0">
            <Image
              src="/logo.png"
              alt="Imperial Home Real Estate"
              width={72}
              height={72}
              quality={100}
              className="h-full w-full object-contain"
              priority
            />
          </div>
          <span className="font-extrabold text-xs text-white tracking-tight">Imperial Home</span>
          <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary-800/90 border border-primary-700/60">
            {isRoleAdmin ? (
              <ShieldCheck className="h-3 w-3 text-accent-400" />
            ) : (
              <Briefcase className="h-3 w-3 text-accent-400" />
            )}
            <span className="font-bold text-[9px] text-primary-200 uppercase tracking-wider">
              {isRoleAdmin ? "Admin" : "Staff"}
            </span>
          </div>
        </Link>

        {/* User Initial / Avatar in Mobile Topbar */}
        <div className="h-9 w-9 rounded-xl bg-accent-500 overflow-hidden relative shrink-0 shadow-sm border border-accent-400/30">
          {user.image ? (
            <Image
              src={user.image}
              alt={user.name || "User"}
              fill
              sizes="36px"
              className="object-cover"
            />
          ) : (
            <div className="h-full w-full flex items-center justify-center">
              <span className="text-xs font-bold text-white">
                {userInitial}
              </span>
            </div>
          )}
        </div>
      </header>

      {/* ── Mobile Backdrop Overlay ────────────────────────────────────────── */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 md:hidden animate-in fade-in duration-200"
          aria-hidden="true"
        />
      )}

      {/* ── Sidebar (Desktop: Fixed Sticky Sidebar | Mobile: Slide-in Off-Canvas Drawer) ──── */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] bg-primary-900 border-r border-primary-800 shrink-0 flex flex-col text-primary-100 select-none shadow-2xl md:shadow-xl transition-transform duration-300 ease-in-out md:static md:w-64 md:h-screen md:sticky md:top-0 md:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        {/* ── Logo & Brand Header ────────────────────────────────────────── */}
        <div className="p-5 border-b border-primary-800/80 flex flex-col items-center justify-center gap-3 bg-primary-950/40 relative">
          {/* Close button on mobile drawer */}
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="absolute top-3.5 right-3.5 h-8 w-8 rounded-xl bg-primary-800/80 hover:bg-primary-700 text-primary-300 hover:text-white flex items-center justify-center transition-colors md:hidden cursor-pointer border border-primary-700/50"
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </button>

          <Link href="/" className="shrink-0 group flex flex-col items-center">
            <div className="h-16 w-16 rounded-2xl bg-white p-1.5 overflow-hidden shadow-md border border-primary-700/60 flex items-center justify-center group-hover:scale-105 transition-all duration-200">
              <Image
                src="/logo.png"
                alt="Imperial Home Real Estate"
                width={128}
                height={128}
                quality={100}
                className="h-full w-full object-contain"
                priority
              />
            </div>
            <span className="mt-2 text-xs font-black tracking-tight text-white text-center">
              Imperial Home
            </span>
          </Link>

          {/* Role Pill */}
          <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-primary-800/80 border border-primary-700/60">
            {isRoleAdmin ? (
              <ShieldCheck className="h-3 w-3 text-accent-400" />
            ) : (
              <Briefcase className="h-3 w-3 text-accent-400" />
            )}
            <span className="font-bold text-[10px] text-primary-200 uppercase tracking-widest leading-none">
              {isRoleAdmin ? "Admin Control Panel" : "Staff Advisor Portal"}
            </span>
          </div>
        </div>

        {/* ── Navigation Links (Fixed scroll area inside sidebar only) ──── */}
        <div className="flex-1 px-3 py-4 overflow-y-auto space-y-1 scrollbar-thin scrollbar-thumb-primary-800">
          <div className="px-3 pb-2 text-[10px] font-extrabold uppercase tracking-wider text-primary-400">
            Navigation
          </div>

          {links.map((link) => {
            const Icon = link.icon;
            const isActive = link.exact
              ? pathname === link.href
              : pathname === link.href || pathname.startsWith(`${link.href}/`);

            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-150 relative ${
                  isActive
                    ? "bg-accent-500 text-white shadow-md shadow-accent-500/20 font-bold"
                    : "text-primary-300 hover:text-white hover:bg-primary-800/60"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`h-4 w-4 shrink-0 transition-colors ${
                      isActive ? "text-white" : "text-primary-400"
                    }`}
                  />
                  <span className="truncate">{link.label}</span>
                </div>
                {isActive && (
                  <span className="h-1.5 w-1.5 rounded-full bg-white shrink-0" />
                )}
              </Link>
            );
          })}

          {/* External Public Website Shortcut */}
          <div className="pt-3 mt-3 border-t border-primary-800/60">
            <Link
              href="/"
              target="_blank"
              onClick={() => setIsOpen(false)}
              className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-primary-400 hover:text-primary-200 hover:bg-primary-800/40 transition-colors"
            >
              <div className="flex items-center gap-3">
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Public Website</span>
              </div>
              <span className="text-[10px] text-primary-500">Live ↗</span>
            </Link>
          </div>
        </div>

        {/* ── User Profile & Sign Out Footer ─────────────────────────────── */}
        <div className="p-3 border-t border-primary-800/80 bg-primary-950/60 space-y-2">
          <div className="flex items-center gap-2.5 px-2.5 py-2 bg-primary-800/40 rounded-xl border border-primary-700/30">
            <div className="h-8 w-8 rounded-lg bg-accent-500 overflow-hidden relative shrink-0 shadow-inner">
              {user.image ? (
                <Image
                  src={user.image}
                  alt={user.name || "User"}
                  fill
                  sizes="32px"
                  className="object-cover"
                />
              ) : (
                <div className="h-full w-full flex items-center justify-center">
                  <span className="text-xs font-bold text-white">
                    {userInitial}
                  </span>
                </div>
              )}
            </div>
            <div className="overflow-hidden min-w-0 flex-1">
              <p className="text-xs font-bold text-white truncate">
                {user.name || "User"}
              </p>
              <p className="text-[10px] text-primary-400 truncate">
                {user.email}
              </p>
            </div>
          </div>

          {/* Sign Out Component Container */}
          <div>{children}</div>
        </div>
      </aside>
    </>
  );
}

