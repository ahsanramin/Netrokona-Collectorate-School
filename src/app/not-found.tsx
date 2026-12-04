"use client";

/* Aurum Prime X page layer — premium navy, emerald, gold and cream design. */

/* ==========================================================================
 *  NETROKONA COLLECTORATE SCHOOL — 404 NOT FOUND (AURUM PRIME X EDITION)
 *  ==========================================================================
 *  File: src/app/not-found.tsx
 *  Institution: Netrokona Collectorate School (EIIN 138346 · est. 2016)
 *  Language: 100% English
 *  Aesthetic: Navy · Emerald · Gold · Cream
 *  ========================================================================== */

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "framer-motion";
import {
  Home,
  SearchX,
  LifeBuoy,
  Sparkles,
  Search,
  ArrowRight,
  ArrowLeft,
  Compass,
  Bell,
  GraduationCap,
  Users,
  BookOpen,
  Award,
  Phone,
  Mail,
  MapPin,
  ShieldCheck,
  Building2,
  Zap,
  FileText,
  Image as ImageIcon,
  Calendar,
  LayoutDashboard,
  ArrowUpRight,
  ChevronRight,
  AlertTriangle,
  Clock,
  CheckCircle2,
  Send,
  MessageSquare,
  RefreshCw,
  HelpCircle,
  ExternalLink,
  Star,
  Heart,
  TrendingUp,
  MousePointerClick,
} from "lucide-react";
import { toast } from "sonner";

/* ==========================================================================
 *  SECTION 1: CONSTANTS
 * ========================================================================== */

const LOGO = "https://i.ibb.co.com/DBVgsGm/LOGO-2.jpg";

const SCHOOL = {
  name: "Netrokona Collectorate School",
  short: "Netrokona Collectorate",
  eiin: "138346",
  established: "2016",
  classes: "6 – 10",
  motto: "Knowledge · Discipline · Service",
  phone: "+880 1793-716822",
  email: "netrakonacollectorate2016@gmail.com",
  address:
    "Old Collectorate Premises, Moktarpur, Netrokona Sadar (Ward 07), Netrokona 2400, Mymensingh Division",
  managedBy: "Netrokona District Administration",
};

const EASE = [0.22, 1, 0.36, 1] as const;

const QUICK_LINKS = [
  {
    href: "/",
    icon: Home,
    label: "Home",
    description: "Return to the homepage",
    tone: "brand",
  },
  {
    href: "/notices",
    icon: Bell,
    label: "Notices",
    description: "Latest announcements",
    tone: "amber",
  },
  {
    href: "/teachers",
    icon: Users,
    label: "Faculty",
    description: "Meet our educators",
    tone: "emerald",
  },
  {
    href: "/admission",
    icon: GraduationCap,
    label: "Admission",
    description: "Apply online",
    tone: "blue",
  },
  {
    href: "/blog",
    icon: FileText,
    label: "Articles",
    description: "News & stories",
    tone: "rose",
  },
  {
    href: "/gallery",
    icon: ImageIcon,
    label: "Gallery",
    description: "Campus photos",
    tone: "purple",
  },
  {
    href: "/events",
    icon: Calendar,
    label: "Events",
    description: "Upcoming activities",
    tone: "amber",
  },
  {
    href: "/contact",
    icon: Mail,
    label: "Contact",
    description: "Get in touch",
    tone: "brand",
  },
] as const;

const POPULAR_PAGES = [
  {
    href: "/notices",
    title: "Latest Notices",
    description: "Stay updated with all school announcements and alerts.",
    icon: Bell,
    tone: "brand",
  },
  {
    href: "/admission",
    title: "Online Admission",
    description: "Apply for classes 6 – 10 in our simple 4-step portal.",
    icon: GraduationCap,
    tone: "amber",
  },
  {
    href: "/teachers",
    title: "Faculty Directory",
    description: "Meet the 19 dedicated educators behind our success.",
    icon: Users,
    tone: "emerald",
  },
] as const;

const SUPPORT_CHANNELS = [
  {
    icon: Phone,
    label: "Call Us",
    value: SCHOOL.phone,
    href: `tel:${SCHOOL.phone.replace(/\s/g, "")}`,
    tone: "emerald",
  },
  {
    icon: Mail,
    label: "Email Us",
    value: SCHOOL.email,
    href: `mailto:${SCHOOL.email}`,
    tone: "brand",
  },
  {
    icon: MessageSquare,
    label: "Contact Form",
    value: "Send a message",
    href: "/contact",
    tone: "blue",
  },
] as const;

/* ==========================================================================
 *  SECTION 2: MAIN COMPONENT
 * ========================================================================== */

export default function NotFound() {
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion() ?? false;

  const [searchQuery, setSearchQuery] = useState("");
  const [copied, setCopied] = useState(false);

  /* -------------------- Handlers -------------------- */
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) {
      toast.error("Please enter a search term");
      return;
    }
    router.push(`/blog?q=${encodeURIComponent(q)}`);
  };

  const handleGoBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push("/");
    }
  };

  const copyCurrentUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      toast.success("URL copied — you can share it with support");
      setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error("Could not copy URL");
    }
  };

  /* ==========================================================================
   *  RENDER
   * ========================================================================== */
  return (
    <div className="premium-page-shell relative min-h-[85dvh] flex items-center justify-center px-4 py-12 sm:py-16 overflow-x-clip bg-[var(--bg)]">

      {/* ==================================================================
       *  BACKGROUND EFFECTS
       * ================================================================== */}
      {/* Layered ambient glows */}
      <div className="absolute inset-0 -z-10 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-[420px] h-[420px] bg-[var(--primary)]/[0.10] rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[420px] h-[420px] bg-[var(--accent)]/[0.10] rounded-full blur-[120px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-brand-500/[0.05] rounded-full blur-[140px]" />
        <div className="absolute bottom-0 right-0 w-[300px] h-[300px] bg-blue-500/[0.04] rounded-full blur-[90px]" />
      </div>

      {/* Dot grid with radial mask */}
      <div
        className="absolute inset-0 opacity-[0.35] pointer-events-none -z-10"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, var(--border) 1px, transparent 0)",
          backgroundSize: "28px 28px",
          maskImage:
            "radial-gradient(ellipse 60% 60% at 50% 50%, #000 30%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 60% 60% at 50% 50%, #000 30%, transparent 100%)",
        }}
      />

      {/* Diagonal hairline texture */}
      <div
        className="absolute inset-0 opacity-[0.02] pointer-events-none -z-10"
        style={{
          backgroundImage:
            "repeating-linear-gradient(45deg, var(--fg) 0, var(--fg) 1px, transparent 1px, transparent 60px)",
        }}
      />

      {/* Floating sparkles */}
      {!prefersReducedMotion && (
        <>
          {Array.from({ length: 8 }).map((_, i) => (
            <motion.span
              key={i}
              className="absolute w-1 h-1 rounded-full bg-amber-500 pointer-events-none -z-10"
              style={{
                left: `${10 + i * 10}%`,
                top: `${15 + (i % 4) * 18}%`,
                boxShadow: "0 0 8px rgb(201 162 39)",
              }}
              animate={{
                y: [0, -20, 0],
                opacity: [0, 0.8, 0],
                scale: [0.5, 1, 0.5],
              }}
              transition={{
                duration: 4 + i * 0.5,
                repeat: Infinity,
                delay: i * 0.6,
                ease: "easeInOut",
              }}
            />
          ))}
        </>
      )}

      {/* ==================================================================
       *  MAIN CONTENT
       * ================================================================== */}
      <div className="relative z-10 max-w-6xl w-full">

        {/* ============================================================
         *  PRIMARY CARD — 404 HERO
         * ============================================================ */}
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.7, ease: EASE }}
          className="relative w-full max-w-3xl mx-auto"
        >
          <div className="relative text-center p-8 sm:p-12 lg:p-14 rounded-[3rem] bg-[var(--card)]/[0.7] backdrop-blur-2xl border border-[var(--border)] shadow-2xl shadow-black/[0.06] overflow-hidden">

            {/* Top hairline edge-light */}
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[var(--primary)]/60 to-transparent pointer-events-none" />

            {/* Inner corner glows */}
            <div className="absolute -top-24 -right-24 w-64 h-64 bg-[var(--primary)]/[0.08] rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-[var(--accent)]/[0.06] rounded-full blur-3xl pointer-events-none" />

            {/* Ghost "404" watermark */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[280px] sm:text-[340px] font-black leading-none text-[var(--fg)]/[0.02] select-none pointer-events-none tracking-tighter">
              404
            </div>

            <div className="relative">

              {/* --------------------------------------------------------
               *  ICON MEDALLION with orbit ring
               * -------------------------------------------------------- */}
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2, duration: 0.6, ease: EASE }}
                className="relative mx-auto mb-8 w-max"
              >
                {/* Outer glow */}
                <div className="absolute inset-0 -m-4 bg-[var(--primary)]/25 rounded-full blur-2xl pointer-events-none" />

                {/* Orbit ring */}
                {!prefersReducedMotion && (
                  <motion.div
                    className="absolute inset-0 -m-8 rounded-full border border-[var(--accent)]/20"
                    animate={{ rotate: 360 }}
                    transition={{
                      duration: 18,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                  >
                    <span className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-amber-500 shadow-[0_0_10px_var(--accent)]" />
                  </motion.div>
                )}

                {/* Gradient ring */}
                <motion.div
                  animate={
                    prefersReducedMotion
                      ? {}
                      : {
                          scale: [1, 1.03, 1],
                          rotate: [0, 2, -2, 0],
                        }
                  }
                  transition={{
                    duration: 6,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="relative w-24 h-24 rounded-full bg-gradient-to-br from-[var(--primary)]/20 to-transparent ring-1 ring-[var(--primary)]/30 grid place-items-center shadow-[0_0_40px_var(--primary-glow)]"
                >
                  <div className="relative w-16 h-16 rounded-full bg-[var(--primary)]/10 ring-1 ring-[var(--primary)]/20 grid place-items-center">
                    <div className="absolute inset-0 rounded-full bg-gradient-to-br from-white/[0.1] to-transparent pointer-events-none" />
                    <SearchX
                      className="relative h-8 w-8 text-[var(--primary)]"
                      strokeWidth={2.5}
                    />
                  </div>
                </motion.div>
              </motion.div>

              {/* --------------------------------------------------------
               *  EYEBROW BADGE
               * -------------------------------------------------------- */}
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25, duration: 0.5, ease: EASE }}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--card)]/60 backdrop-blur-md border border-[var(--border)] ring-1 ring-inset ring-white/[0.04] text-[10px] font-black text-[var(--primary)] uppercase tracking-[0.2em] mb-4"
              >
                <Sparkles className="h-3 w-3" strokeWidth={2.5} />
                Page Not Found
              </motion.div>

              {/* --------------------------------------------------------
               *  GIANT 404
               * -------------------------------------------------------- */}
              <motion.h1
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3, duration: 0.6, ease: EASE }}
                className="text-[100px] sm:text-[140px] leading-[0.9] font-black font-display tracking-tighter bg-gradient-to-r from-amber-500 via-brand-500 to-amber-500 bg-clip-text text-transparent drop-shadow-sm"
              >
                404
              </motion.h1>

              {/* --------------------------------------------------------
               *  HEADLINE + SUBTEXT
               * -------------------------------------------------------- */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.6, ease: EASE }}
              >
                <h2 className="text-2xl sm:text-3xl font-black mb-3 text-[var(--fg)] tracking-tight">
                  Lost in the campus?
                </h2>
                <p className="text-sm sm:text-base text-[var(--fg-muted)] mb-8 max-w-md mx-auto leading-relaxed font-medium">
                  The page you&rsquo;re looking for doesn&rsquo;t exist, was
                  moved, or is temporarily unavailable. Let&rsquo;s get you
                  back on track.
                </p>
              </motion.div>

              {/* --------------------------------------------------------
               *  SEARCH BAR
               * -------------------------------------------------------- */}
              <motion.form
                onSubmit={handleSearch}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.45, duration: 0.6, ease: EASE }}
                className="relative max-w-md mx-auto mb-6 group"
              >
                <div className="absolute inset-0 -m-0.5 rounded-xl bg-gradient-to-r from-brand-500/20 via-transparent to-amber-500/20 opacity-0 group-focus-within:opacity-100 blur-md transition-opacity duration-500 pointer-events-none" />
                <div className="relative flex gap-2">
                  <div className="relative flex-1">
                    <Search
                      className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--fg-muted)] group-focus-within:text-[var(--primary)] transition-colors duration-300 z-10"
                      strokeWidth={2.5}
                    />
                    <Input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search the website…"
                      className="relative pl-11 h-12 bg-[var(--bg-soft)]/80 backdrop-blur-md border border-[var(--border)] hover:border-[var(--primary)]/30 focus:border-[var(--primary)]/50 focus:bg-[var(--bg)] focus:ring-2 focus:ring-brand-500/10 transition-all duration-300 text-sm rounded-xl font-medium"
                    />
                  </div>
                  <button
                    type="submit"
                    className="group/btn relative h-12 px-5 rounded-xl bg-gradient-to-br from-brand-500 to-brand-500/80 hover:from-brand-500 hover:to-brand-500 text-white text-[11px] uppercase tracking-[0.14em] font-black shadow-lg shadow-brand-500/25 transition-all duration-300 overflow-hidden shrink-0"
                  >
                    <span className="absolute inset-0 -translate-x-full group-hover/btn:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/30 to-transparent pointer-events-none" />
                    <span className="relative flex items-center gap-1.5">
                      Search
                      <ArrowRight
                        className="h-3.5 w-3.5"
                        strokeWidth={2.5}
                      />
                    </span>
                  </button>
                </div>
              </motion.form>

              {/* --------------------------------------------------------
               *  PRIMARY ACTIONS
               * -------------------------------------------------------- */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, duration: 0.6, ease: EASE }}
                className="flex flex-col sm:flex-row gap-3 justify-center"
              >
                <Link href="/" className="w-full sm:w-auto">
                  <Button
                    size="lg"
                    className="relative w-full sm:w-auto gradient-brand shadow-glow rounded-xl px-8 h-14 font-bold text-base group overflow-hidden hover:scale-[1.02] hover:shadow-xl hover:shadow-[var(--primary-glow)] transition-all duration-300"
                  >
                    <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                    <span className="relative inline-flex items-center">
                      <Home
                        className="h-5 w-5 mr-2 group-hover:scale-110 transition-transform duration-300"
                        strokeWidth={2.5}
                      />
                      Back to Home
                    </span>
                  </Button>
                </Link>

                <Button
                  size="lg"
                  variant="outline"
                  onClick={handleGoBack}
                  className="w-full sm:w-auto rounded-xl px-8 h-14 font-bold text-base bg-[var(--card)]/80 backdrop-blur-md hover:bg-[var(--bg-soft)] border-[var(--border)] hover:border-[var(--primary)]/40 hover:text-[var(--primary)] hover:shadow-md transition-all duration-300 ring-1 ring-inset ring-white/[0.04] group"
                >
                  <ArrowLeft
                    className="h-5 w-5 mr-2 text-[var(--primary)] group-hover:-translate-x-0.5 transition-transform duration-300"
                    strokeWidth={2.5}
                  />
                  Go Back
                </Button>
              </motion.div>

              {/* --------------------------------------------------------
               *  SECONDARY HELP ROW
               * -------------------------------------------------------- */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6, duration: 0.5, ease: EASE }}
                className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[11px] font-bold text-[var(--fg-muted)]"
              >
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-1.5 hover:text-[var(--primary)] transition-colors"
                >
                  <LifeBuoy className="h-3 w-3" strokeWidth={2.5} />
                  Contact Support
                </Link>
                <span className="w-1 h-1 rounded-full bg-[var(--fg-muted)] opacity-40" />
                <button
                  onClick={copyCurrentUrl}
                  className="inline-flex items-center gap-1.5 hover:text-[var(--primary)] transition-colors"
                >
                  {copied ? (
                    <CheckCircle2
                      className="h-3 w-3 text-emerald-500"
                      strokeWidth={2.5}
                    />
                  ) : (
                    <MousePointerClick className="h-3 w-3" strokeWidth={2.5} />
                  )}
                  {copied ? "URL Copied" : "Copy This URL"}
                </button>
                <span className="w-1 h-1 rounded-full bg-[var(--fg-muted)] opacity-40" />
                <Link
                  href="/notices"
                  className="inline-flex items-center gap-1.5 hover:text-[var(--primary)] transition-colors"
                >
                  <Bell className="h-3 w-3" strokeWidth={2.5} />
                  Check Notices
                </Link>
              </motion.div>
            </div>
          </div>
        </motion.div>

        {/* ============================================================
         *  QUICK NAVIGATION GRID
         * ============================================================ */}
        <motion.section
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55, duration: 0.7, ease: EASE }}
          className="mt-12 max-w-4xl mx-auto"
        >
          <div className="flex items-center justify-center gap-2 mb-5">
            <Compass
              className="h-4 w-4 text-[var(--primary)]"
              strokeWidth={2.5}
            />
            <h3 className="text-[11px] uppercase tracking-[0.2em] font-black text-[var(--fg-muted)]">
              Popular Destinations
            </h3>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {QUICK_LINKS.map((link, i) => {
              const Icon = link.icon;
              const toneClass =
                link.tone === "amber"
                  ? "hover:border-amber-500/40 hover:bg-amber-500/5"
                  : link.tone === "emerald"
                  ? "hover:border-emerald-500/40 hover:bg-emerald-500/5"
                  : link.tone === "blue"
                  ? "hover:border-blue-500/40 hover:bg-blue-500/5"
                  : link.tone === "rose"
                  ? "hover:border-rose-500/40 hover:bg-rose-500/5"
                  : link.tone === "purple"
                  ? "hover:border-purple-500/40 hover:bg-purple-500/5"
                  : "hover:border-brand-500/40 hover:bg-brand-500/5";
              const iconClass =
                link.tone === "amber"
                  ? "bg-amber-500/10 ring-amber-500/20 text-amber-500"
                  : link.tone === "emerald"
                  ? "bg-emerald-500/10 ring-emerald-500/20 text-emerald-500"
                  : link.tone === "blue"
                  ? "bg-blue-500/10 ring-blue-500/20 text-blue-500"
                  : link.tone === "rose"
                  ? "bg-rose-500/10 ring-rose-500/20 text-rose-500"
                  : link.tone === "purple"
                  ? "bg-purple-500/10 ring-purple-500/20 text-purple-500"
                  : "bg-brand-500/10 ring-brand-500/20 text-brand-500";

              return (
                <motion.div
                  key={link.href}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    delay: 0.6 + i * 0.04,
                    duration: 0.4,
                    ease: EASE,
                  }}
                >
                  <Link
                    href={link.href}
                    className={`group relative flex flex-col items-center gap-2 p-4 rounded-2xl bg-[var(--card)]/60 backdrop-blur-md border border-[var(--border)] text-center transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg ${toneClass}`}
                  >
                    <div
                      className={`w-10 h-10 rounded-xl grid place-items-center ring-1 ring-inset transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3 ${iconClass}`}
                    >
                      <Icon className="h-4 w-4" strokeWidth={2.5} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[12px] font-black text-[var(--fg)] leading-tight mb-0.5">
                        {link.label}
                      </div>
                      <div className="text-[9px] uppercase tracking-[0.14em] font-black text-[var(--fg-muted)] opacity-70 truncate">
                        {link.description}
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </motion.section>

        {/* ============================================================
         *  TWO-COLUMN: SUPPORT + SCHOOL IDENTITY
         * ============================================================ */}
        <motion.section
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.75, duration: 0.7, ease: EASE }}
          className="mt-10 max-w-4xl mx-auto grid md:grid-cols-2 gap-4"
        >
          {/* -------- SUPPORT CHANNELS -------- */}
          <div className="relative p-6 rounded-2xl bg-[var(--card)]/70 backdrop-blur-md border border-[var(--border)] overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-amber-500/40 to-transparent" />
            <div className="absolute -top-12 -right-12 w-32 h-32 bg-amber-500/[0.06] rounded-full blur-2xl pointer-events-none" />

            <div className="relative flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 rounded-xl bg-amber-500/10 ring-1 ring-amber-500/20 text-amber-500 grid place-items-center">
                <LifeBuoy className="h-4 w-4" strokeWidth={2.5} />
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-[0.16em] font-black text-amber-600">
                  Need Help?
                </div>
                <div className="text-[13px] font-black text-[var(--fg)] leading-tight">
                  Support Channels
                </div>
              </div>
            </div>

            <div className="space-y-2">
              {SUPPORT_CHANNELS.map((channel) => {
                const Icon = channel.icon;
                const isExternal =
                  channel.href.startsWith("tel:") ||
                  channel.href.startsWith("mailto:");
                const toneClass =
                  channel.tone === "emerald"
                    ? "hover:border-emerald-500/40 hover:bg-emerald-500/5"
                    : channel.tone === "blue"
                    ? "hover:border-blue-500/40 hover:bg-blue-500/5"
                    : "hover:border-brand-500/40 hover:bg-brand-500/5";
                const iconClass =
                  channel.tone === "emerald"
                    ? "bg-emerald-500/10 ring-emerald-500/20 text-emerald-500"
                    : channel.tone === "blue"
                    ? "bg-blue-500/10 ring-blue-500/20 text-blue-500"
                    : "bg-brand-500/10 ring-brand-500/20 text-brand-500";
                const content = (
                  <>
                    <div
                      className={`w-8 h-8 rounded-lg grid place-items-center shrink-0 ring-1 ring-inset ${iconClass}`}
                    >
                      <Icon className="h-3.5 w-3.5" strokeWidth={2.5} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[9px] uppercase tracking-[0.14em] font-black text-[var(--fg-muted)] opacity-70">
                        {channel.label}
                      </div>
                      <div className="text-[12px] font-bold text-[var(--fg)] truncate">
                        {channel.value}
                      </div>
                    </div>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 text-[var(--fg-muted)] group-hover/link:text-[var(--primary)] group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5 transition-all duration-300"
                      strokeWidth={2.5}
                    />
                  </>
                );

                return isExternal ? (
                  <a
                    key={channel.label}
                    href={channel.href}
                    className={`group/link relative flex items-center gap-3 p-2.5 rounded-xl bg-[var(--bg-soft)]/50 border border-[var(--border)] transition-all duration-300 ${toneClass}`}
                  >
                    {content}
                  </a>
                ) : (
                  <Link
                    key={channel.label}
                    href={channel.href}
                    className={`group/link relative flex items-center gap-3 p-2.5 rounded-xl bg-[var(--bg-soft)]/50 border border-[var(--border)] transition-all duration-300 ${toneClass}`}
                  >
                    {content}
                  </Link>
                );
              })}
            </div>
          </div>

          {/* -------- SCHOOL IDENTITY -------- */}
          <div className="relative p-6 rounded-2xl bg-gradient-to-br from-[var(--card)]/80 via-[var(--card)]/70 to-brand-500/[0.03] backdrop-blur-md border border-[var(--border)] overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand-500/40 to-transparent" />
            <div className="absolute -bottom-12 -right-12 w-32 h-32 bg-brand-500/[0.06] rounded-full blur-2xl pointer-events-none" />

            <div className="relative flex items-center gap-3 mb-4">
              <div className="relative w-11 h-11 rounded-xl overflow-hidden bg-white border border-white/20 ring-1 ring-inset ring-white/20 shadow-md shrink-0">
                <Image
                  src={LOGO}
                  alt={`${SCHOOL.short} Logo`}
                  fill
                  className="object-cover"
                  unoptimized
                />
              </div>
              <div className="min-w-0">
                <div className="text-[9px] uppercase tracking-[0.18em] font-black text-brand-600 mb-0.5">
                  Official
                </div>
                <div className="text-[13px] font-black text-[var(--fg)] leading-tight">
                  {SCHOOL.name}
                </div>
              </div>
            </div>

            <div className="relative space-y-2 text-[11px] leading-relaxed">
              <div className="flex items-start gap-2">
                <ShieldCheck
                  className="h-3 w-3 mt-0.5 shrink-0 text-emerald-500"
                  strokeWidth={2.5}
                />
                <span className="font-medium text-[var(--fg-muted)]">
                  EIIN {SCHOOL.eiin} · Est. {SCHOOL.established} · Classes{" "}
                  {SCHOOL.classes}
                </span>
              </div>
              <div className="flex items-start gap-2">
                <Building2
                  className="h-3 w-3 mt-0.5 shrink-0 text-brand-500"
                  strokeWidth={2.5}
                />
                <span className="font-medium text-[var(--fg-muted)]">
                  Managed by {SCHOOL.managedBy}
                </span>
              </div>
              <div className="flex items-start gap-2">
                <MapPin
                  className="h-3 w-3 mt-0.5 shrink-0 text-brand-500"
                  strokeWidth={2.5}
                />
                <span className="font-medium text-[var(--fg-muted)] line-clamp-2">
                  {SCHOOL.address}
                </span>
              </div>
            </div>

            <div className="relative mt-3 pt-3 border-t border-[var(--border)] flex items-center justify-between">
              <span className="text-[9px] uppercase tracking-[0.16em] font-black text-amber-600 italic">
                {SCHOOL.motto}
              </span>
              <Link
                href="/"
                className="inline-flex items-center gap-1 text-[9px] uppercase tracking-[0.14em] font-black text-brand-500 hover:text-brand-600 transition-colors"
              >
                Visit Home
                <ChevronRight className="h-2.5 w-2.5" strokeWidth={2.5} />
              </Link>
            </div>
          </div>
        </motion.section>

        {/* ============================================================
         *  POPULAR PAGES
         * ============================================================ */}
        <motion.section
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.85, duration: 0.7, ease: EASE }}
          className="mt-10 max-w-4xl mx-auto"
        >
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp
              className="h-4 w-4 text-[var(--primary)]"
              strokeWidth={2.5}
            />
            <h3 className="text-[11px] uppercase tracking-[0.2em] font-black text-[var(--fg-muted)]">
              Most Visited
            </h3>
          </div>

          <div className="grid md:grid-cols-3 gap-3">
            {POPULAR_PAGES.map((page, i) => {
              const Icon = page.icon;
              const toneClass =
                page.tone === "amber"
                  ? {
                      icon: "bg-amber-500/10 ring-amber-500/20 text-amber-500",
                      border: "hover:border-amber-500/40",
                      glow: "bg-amber-500/[0.06]",
                    }
                  : page.tone === "emerald"
                  ? {
                      icon:
                        "bg-emerald-500/10 ring-emerald-500/20 text-emerald-500",
                      border: "hover:border-emerald-500/40",
                      glow: "bg-emerald-500/[0.06]",
                    }
                  : {
                      icon: "bg-brand-500/10 ring-brand-500/20 text-brand-500",
                      border: "hover:border-brand-500/40",
                      glow: "bg-brand-500/[0.06]",
                    };

              return (
                <motion.div
                  key={page.href}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    delay: 0.9 + i * 0.05,
                    duration: 0.4,
                    ease: EASE,
                  }}
                >
                  <Link
                    href={page.href}
                    className={`group relative flex flex-col h-full p-5 rounded-2xl bg-[var(--card)]/60 backdrop-blur-md border border-[var(--border)] ${toneClass.border} transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg overflow-hidden`}
                  >
                    <div
                      className={`absolute -top-8 -right-8 w-24 h-24 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none ${toneClass.glow}`}
                    />

                    <div className="relative flex items-center gap-2.5 mb-3">
                      <div
                        className={`w-9 h-9 rounded-xl grid place-items-center ring-1 ring-inset shrink-0 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3 ${toneClass.icon}`}
                      >
                        <Icon className="h-4 w-4" strokeWidth={2.5} />
                      </div>
                      <div className="text-[13px] font-black text-[var(--fg)] leading-tight">
                        {page.title}
                      </div>
                    </div>

                    <p className="relative text-[11px] text-[var(--fg-muted)] leading-relaxed font-medium mb-3 flex-1">
                      {page.description}
                    </p>

                    <span className="relative inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.14em] font-black text-[var(--primary)] group-hover:gap-2 transition-all">
                      Explore
                      <ArrowRight className="h-3 w-3" strokeWidth={2.5} />
                    </span>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </motion.section>

        {/* ============================================================
         *  FOOTER STRIP
         * ============================================================ */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.05, duration: 0.6, ease: EASE }}
          className="mt-12 text-center"
        >
          <p className="text-[10px] uppercase tracking-[0.2em] font-black text-[var(--fg-muted)] opacity-60 inline-flex items-center gap-2 flex-wrap justify-center">
            <span className="inline-flex items-center gap-1">
              <Clock className="h-2.5 w-2.5" strokeWidth={2.5} />
              Error 404
            </span>
            <span className="w-1 h-1 rounded-full bg-[var(--fg-muted)] opacity-40" />
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="h-2.5 w-2.5 text-emerald-500" strokeWidth={2.5} />
              {SCHOOL.short}
            </span>
            <span className="w-1 h-1 rounded-full bg-[var(--fg-muted)] opacity-40" />
            <span className="inline-flex items-center gap-1">
              <Star className="h-2.5 w-2.5 text-amber-500" strokeWidth={2.5} />
              Aurum Prime X Edition
            </span>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
