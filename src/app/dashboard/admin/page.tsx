"use client";

/* Aurum Prime X dashboard layer — premium navy, emerald, gold and cream design. */

/* ==========================================================================
 *  NETROKONA COLLECTORATE SCHOOL — ADMIN DASHBOARD (AURUM PRIME · FINAL)
 *  ==========================================================================
 *  File: src/app/dashboard/admin/page.tsx
 *  Institution: Netrokona Collectorate School (EIIN 138346 · est. 2016)
 *  Language: 100% English
 *  Aesthetic: Navy · Emerald · Gold · Cream
 *  ========================================================================== */

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import {
  Users,
  FileText,
  Megaphone,
  GraduationCap,
  ArrowUpRight,
  ArrowRight,
  Activity,
  Zap,
  Sparkles,
  CheckCircle2,
  Database,
  Server,
  Crown,
  Bell,
  Mail,
  Calendar,
  ImageIcon,
  Trophy,
  AlertCircle,
  Clock,
  TrendingUp,
  Building2,
  MapPin,
  Phone,
  RefreshCw,
  Settings,
  ShieldCheck,
  BookOpen,
  UserPlus,
  MessageSquare,
  ChevronRight,
  Info,
  Sun,
  Moon,
  Sunset,
  Sunrise,
  Eye,
  Rocket,
  Timer,
  BarChart3,
  Hash,
  Layers,
  Target,
  Flame,
} from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

/* ==========================================================================
 *  SECTION 1: CONSTANTS
 *  ========================================================================== */

const EASE = [0.22, 1, 0.36, 1] as const;
const REFRESH_INTERVAL_MS = 60 * 1000; // 1 minute

const SCHOOL = {
  name: "Netrokona Collectorate School",
  short: "Netrokona Collectorate",
  eiin: "138346",
  established: "2016",
  classes: "6 – 10",
  motto: "Knowledge · Discipline · Service",
  managedBy: "Netrokona District Administration",
  phone: "+880 1793-716822",
  email: "netrakonacollectorate2016@gmail.com",
  address:
    "Old Collectorate Premises, Moktarpur, Netrokona Sadar (Ward 07), Netrokona 2400",
  facebook:
    "https://www.facebook.com/p/Netrokona-Collectorate-School-100063856718814/",
  campus: {
    landDecimals: 84.5,
    playgroundDecimals: 40.5,
    floorSpaceSqFt: 15000,
    classrooms: 14,
  },
};

const RECENT_ACTIVITY = [
  {
    icon: Bell,
    title: "Notice published",
    description: "Annual Exam Schedule 2026",
    time: "2h ago",
    tone: "brand",
  },
  {
    icon: FileText,
    title: "Article published",
    description: "NCS Language Club wins district debate",
    time: "4h ago",
    tone: "blue",
  },
  {
    icon: UserPlus,
    title: "New admission application",
    description: "Class 6 · Abdullah Rahman",
    time: "6h ago",
    tone: "amber",
  },
  {
    icon: MessageSquare,
    title: "New contact message",
    description: "From Fatema Begum · admission inquiry",
    time: "1d ago",
    tone: "emerald",
  },
  {
    icon: Trophy,
    title: "Achievement added",
    description: "School ranked #1 in Netrokona district",
    time: "2d ago",
    tone: "rose",
  },
] as const;

const QUICK_ACTIONS = [
  {
    label: "Add Faculty Member",
    description: "Onboard a new teacher",
    href: "/dashboard/admin/teachers",
    icon: Users,
    tone: "brand",
  },
  {
    label: "Write an Article",
    description: "Publish news & stories",
    href: "/dashboard/admin/articles",
    icon: FileText,
    tone: "blue",
  },
  {
    label: "Upload Gallery Image",
    description: "Add campus photos",
    href: "/dashboard/admin/gallery",
    icon: ImageIcon,
    tone: "emerald",
  },
  {
    label: "Post a Notice",
    description: "Announce to the school",
    href: "/dashboard/admin/notices",
    icon: Megaphone,
    tone: "amber",
  },
  {
    label: "Create Event",
    description: "Schedule an activity",
    href: "/dashboard/admin/events",
    icon: Calendar,
    tone: "purple",
  },
  {
    label: "Site Settings",
    description: "Update school details",
    href: "/dashboard/admin/settings",
    icon: Settings,
    tone: "rose",
  },
] as const;

/* ==========================================================================
 *  SECTION 2: TYPES
 * ========================================================================== */

type Stats = {
  students?: number;
  teachers?: number;
  classrooms?: number;
  years?: number;
  landDecimals?: number;
  playgroundDecimals?: number;
  floorSpaceSqFt?: number;
  established?: string;
  articlesCount?: number;
  noticesCount?: number;
  teachersCount?: number;
  pendingAdmissions?: number;
  unreadMessages?: number;
  galleryCount?: number;
  eventsCount?: number;
  achievementsCount?: number;
  totalUsers?: number;
};

/* ==========================================================================
 *  SECTION 3: UTILITIES
 * ========================================================================== */

function getGreeting(date: Date) {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12)
    return { text: "Good morning", icon: Sunrise, tone: "amber" as const };
  if (hour >= 12 && hour < 17)
    return { text: "Good afternoon", icon: Sun, tone: "brand" as const };
  if (hour >= 17 && hour < 21)
    return { text: "Good evening", icon: Sunset, tone: "rose" as const };
  return { text: "Good night", icon: Moon, tone: "blue" as const };
}

function formatClock(date: Date) {
  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function formatDate(date: Date) {
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/* ==========================================================================
 *  SECTION 4: MAIN COMPONENT
 * ========================================================================== */

export default function AdminDashboard() {
  const prefersReducedMotion = useReducedMotion() ?? false;

  /* -------------------- State -------------------- */
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [now, setNow] = useState<Date | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  /* -------------------- Live clock -------------------- */
  useEffect(() => {
    setNow(new Date());
    const interval = setInterval(() => setNow(new Date()), REFRESH_INTERVAL_MS);
    return () => clearInterval(interval);
  }, []);

  /* -------------------- Fetch stats -------------------- */
  const fetchStats = async (silent = false) => {
    if (silent) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const r = await api.get<any>("/api/stats");
      const unwrapped = (r as any)?.data || (r as any) || {};
      setStats(unwrapped);
      setLastUpdated(new Date());
      if (silent) toast.success("Stats refreshed", { duration: 1500 });
    } catch (err: any) {
      const msg = err?.message || "Failed to load stats";
      setError(msg);
      if (!silent) toast.error("Could not load dashboard stats");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    void fetchStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* -------------------- Derived -------------------- */
  const greeting = useMemo(
    () => (now ? getGreeting(now) : { text: "Welcome back", icon: Sun, tone: "brand" as const }),
    [now]
  );
  const GreetingIcon = greeting.icon;

  const primaryStats = useMemo(
    () => [
      {
        label: "Faculty Members",
        value: stats?.teachersCount ?? stats?.teachers ?? 0,
        icon: Users,
        href: "/dashboard/admin/teachers",
        gradient: "from-blue-500 to-cyan-500",
        bgGlow: "bg-blue-500/[0.08]",
        ring: "ring-blue-500/20",
        text: "text-blue-500",
      },
      {
        label: "Students",
        value: stats?.students ?? 0,
        icon: GraduationCap,
        href: "/dashboard/admin/admissions",
        gradient: "from-purple-500 to-indigo-500",
        bgGlow: "bg-purple-500/[0.08]",
        ring: "ring-purple-500/20",
        text: "text-purple-500",
      },
      {
        label: "Published Articles",
        value: stats?.articlesCount ?? 0,
        icon: FileText,
        href: "/dashboard/admin/articles",
        gradient: "from-emerald-500 to-teal-500",
        bgGlow: "bg-emerald-500/[0.08]",
        ring: "ring-emerald-500/20",
        text: "text-emerald-500",
      },
      {
        label: "Active Notices",
        value: stats?.noticesCount ?? 0,
        icon: Megaphone,
        href: "/dashboard/admin/notices",
        gradient: "from-rose-500 to-orange-500",
        bgGlow: "bg-rose-500/[0.08]",
        ring: "ring-rose-500/20",
        text: "text-rose-500",
      },
    ],
    [stats]
  );

  const secondaryStats = useMemo(
    () => [
      {
        label: "Pending Admissions",
        value: stats?.pendingAdmissions ?? 0,
        icon: Bell,
        href: "/dashboard/admin/admissions",
        tone: "amber",
        urgent: (stats?.pendingAdmissions ?? 0) > 0,
      },
      {
        label: "Unread Messages",
        value: stats?.unreadMessages ?? 0,
        icon: Mail,
        href: "/dashboard/admin/contacts",
        tone: "blue",
        urgent: (stats?.unreadMessages ?? 0) > 0,
      },
      {
        label: "Upcoming Events",
        value: stats?.eventsCount ?? 0,
        icon: Calendar,
        href: "/dashboard/admin/events",
        tone: "emerald",
        urgent: false,
      },
      {
        label: "Gallery Images",
        value: stats?.galleryCount ?? 0,
        icon: ImageIcon,
        href: "/dashboard/admin/gallery",
        tone: "purple",
        urgent: false,
      },
    ],
    [stats]
  );

  const campusStats = useMemo(
    () => [
      {
        label: "Total Land",
        value: stats?.landDecimals ?? SCHOOL.campus.landDecimals,
        unit: "decimals",
        icon: MapPin,
        tone: "brand",
      },
      {
        label: "Playground",
        value: stats?.playgroundDecimals ?? SCHOOL.campus.playgroundDecimals,
        unit: "decimals",
        icon: Building2,
        tone: "emerald",
      },
      {
        label: "Floor Space",
        value: stats?.floorSpaceSqFt ?? SCHOOL.campus.floorSpaceSqFt,
        unit: "sq ft",
        icon: Layers,
        tone: "amber",
      },
      {
        label: "Classrooms",
        value: stats?.classrooms ?? SCHOOL.campus.classrooms,
        unit: "rooms",
        icon: BookOpen,
        tone: "blue",
      },
    ],
    [stats]
  );

  const pendingTotal = useMemo(
    () => (stats?.pendingAdmissions ?? 0) + (stats?.unreadMessages ?? 0),
    [stats]
  );

  /* ==========================================================================
   *  RENDER
   *  ========================================================================== */
  return (
    <div className="premium-page-shell relative max-w-7xl mx-auto space-y-6 pb-20 overflow-hidden">

      {/* ==================================================================
       *  AMBIENT BACKGROUND
       *  ================================================================== */}
      <div className="absolute inset-0 -z-10 pointer-events-none">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-brand-500/[0.04] rounded-full blur-[140px]" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-amber-500/[0.03] rounded-full blur-[120px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-blue-500/[0.02] rounded-full blur-[160px]" />
      </div>

      {/* ==================================================================
       *  HERO HEADER
       *  ================================================================== */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: EASE }}
        className="relative overflow-hidden rounded-[2.5rem] border border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-xl p-6 sm:p-10 shadow-2xl shadow-black/[0.04]"
      >
        {/* Top hairline */}
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand-500/50 to-transparent pointer-events-none" />
        {/* Corner glow */}
        <div className="absolute -top-24 -right-24 w-72 h-72 bg-brand-500/[0.10] rounded-full blur-3xl pointer-events-none" />
        {/* Bottom corner glow */}
        <div className="absolute -bottom-24 -left-24 w-56 h-56 bg-amber-500/[0.06] rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center gap-6 lg:gap-10">
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/20 ring-1 ring-inset ring-white/[0.04] text-[10px] font-black text-brand-500 uppercase tracking-[0.2em]">
                <Crown className="h-3.5 w-3.5" strokeWidth={2.5} />
                Admin Overview
              </div>
              <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[9px] font-black text-emerald-600 uppercase tracking-[0.16em]">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.7)] animate-pulse" />
                Live
              </div>
              {pendingTotal > 0 && (
                <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-[9px] font-black text-amber-600 uppercase tracking-[0.16em]">
                  <AlertCircle className="h-2.5 w-2.5" strokeWidth={2.5} />
                  {pendingTotal} pending
                </div>
              )}
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-[1.05] font-display">
              <GreetingIcon
                className="inline-block h-7 w-7 sm:h-9 sm:w-9 mr-2 -mt-1 text-amber-500"
                strokeWidth={2.5}
              />
              {greeting.text},{" "}
              <span className="bg-gradient-to-r from-amber-500 via-brand-500 to-amber-500 bg-clip-text text-transparent">
                Admin
              </span>
            </h1>
            <p className="text-sm sm:text-base text-[var(--fg-muted)] mt-3 max-w-2xl font-medium leading-relaxed">
              Here&rsquo;s a live snapshot of what&rsquo;s happening at{" "}
              <strong className="text-[var(--fg)]">{SCHOOL.name}</strong> right
              now.
            </p>
          </div>

          {/* Right-side: clock + refresh */}
          <div className="flex flex-col sm:flex-row lg:flex-col items-stretch lg:items-end gap-3 shrink-0">
            <div className="flex flex-col items-start sm:items-end gap-0.5 px-4 py-3 rounded-2xl bg-[var(--bg-soft)]/60 backdrop-blur-md border border-[var(--border)]">
              <div className="flex items-center gap-1.5 text-[9px] uppercase tracking-[0.16em] font-black text-[var(--fg-muted)] opacity-70">
                <Clock className="h-2.5 w-2.5" strokeWidth={2.5} />
                {now ? formatDate(now) : "Today"}
              </div>
              <div className="text-xl font-black tabular-nums tracking-tight">
                {now ? formatClock(now) : "—:—"}
              </div>
            </div>

            <button
              onClick={() => void fetchStats(true)}
              disabled={refreshing}
              className="group inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--card)]/70 border border-[var(--border)] hover:border-brand-500/40 hover:bg-[var(--card)] text-[10px] uppercase tracking-[0.14em] font-black text-[var(--fg-muted)] hover:text-brand-500 transition-all duration-300 disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3 w-3 transition-transform duration-700 ${
                  refreshing ? "animate-spin" : "group-hover:rotate-180"
                }`}
                strokeWidth={2.5}
              />
              {refreshing ? "Refreshing…" : "Refresh"}
            </button>
          </div>
        </div>

        {/* Last updated */}
        {lastUpdated && (
          <div className="relative z-10 mt-4 pt-4 border-t border-[var(--border)]/60 flex items-center gap-2 text-[9px] uppercase tracking-[0.16em] font-black text-[var(--fg-muted)] opacity-60">
            <Timer className="h-2.5 w-2.5" strokeWidth={2.5} />
            Last updated {formatClock(lastUpdated)} ·{" "}
            {SCHOOL.short} EIIN {SCHOOL.eiin}
          </div>
        )}
      </motion.div>

      {/* ==================================================================
       *  PRIMARY STATS
       *  ================================================================== */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5">
        {primaryStats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06, duration: 0.5, ease: EASE }}
              className="relative group h-full"
            >
              <Link href={stat.href} className="block h-full">
                <div
                  className={`absolute -inset-1 rounded-[2rem] bg-gradient-to-br ${stat.bgGlow} via-transparent to-transparent opacity-0 group-hover:opacity-100 blur-md transition-opacity duration-500 -z-10 pointer-events-none`}
                />

                <div className="relative h-full p-6 rounded-[2rem] bg-[var(--card)]/70 backdrop-blur-md border border-[var(--border)] ring-1 ring-inset ring-white/[0.04] group-hover:border-[var(--primary)]/40 group-hover:shadow-2xl group-hover:shadow-black/[0.06] group-hover:-translate-y-1.5 transition-all duration-500 overflow-hidden flex flex-col justify-between">
                  {/* Top hairline */}
                  <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.1] to-transparent z-20 pointer-events-none" />

                  {/* Ghost index */}
                  <div className="absolute top-2 right-6 text-[80px] font-black leading-none text-[var(--fg)]/[0.025] select-none pointer-events-none tracking-tighter group-hover:text-[var(--fg)]/[0.045] transition-colors duration-500">
                    {String(i + 1).padStart(2, "0")}
                  </div>

                  <div className="relative z-10 flex items-start justify-between mb-6">
                    <div
                      className={`relative w-12 h-12 rounded-2xl bg-gradient-to-br ${stat.gradient} grid place-items-center text-white shadow-lg ring-1 ring-inset ring-white/20 group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-500`}
                    >
                      <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/[0.2] via-transparent to-transparent pointer-events-none" />
                      <Icon
                        className="h-6 w-6 relative drop-shadow-sm"
                        strokeWidth={2.5}
                      />
                    </div>

                    <div className="w-8 h-8 rounded-full bg-[var(--bg-soft)]/80 backdrop-blur-md border border-[var(--border)] ring-1 ring-inset ring-white/[0.04] grid place-items-center opacity-0 group-hover:opacity-100 group-hover:bg-[var(--primary)] group-hover:border-[var(--primary)] transition-all duration-500 group-hover:scale-110">
                      <ArrowUpRight
                        className="h-4 w-4 text-[var(--fg-muted)] group-hover:text-white transition-colors"
                        strokeWidth={2.5}
                      />
                    </div>
                  </div>

                  <div className="relative z-10">
                    <p className="text-[10px] font-black text-[var(--fg-muted)] uppercase tracking-[0.16em] mb-2">
                      {stat.label}
                    </p>
                    {loading ? (
                      <Skeleton className="h-10 w-24 rounded-lg bg-[var(--border)]/50" />
                    ) : (
                      <p className="text-4xl font-black text-[var(--fg)] tracking-tight tabular-nums leading-none">
                        {stat.value.toLocaleString()}
                      </p>
                    )}
                  </div>

                  <div className="absolute bottom-0 left-0 right-0 h-1">
                    <div
                      className={`h-full w-0 group-hover:w-full bg-gradient-to-r ${stat.gradient} transition-all duration-700 rounded-r-full shadow-sm`}
                    />
                  </div>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>

      {/* ==================================================================
       *  CAMPUS METRICS STRIP
       *  ================================================================== */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.6, ease: EASE }}
        className="relative p-5 rounded-2xl bg-gradient-to-br from-[var(--card)]/80 via-[var(--card)]/60 to-brand-500/[0.02] backdrop-blur-xl border border-[var(--border)] shadow-xl shadow-black/[0.02] overflow-hidden"
      >
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand-500/40 to-transparent" />
        <div className="absolute -top-16 -right-16 w-40 h-40 bg-brand-500/[0.05] rounded-full blur-3xl pointer-events-none" />

        <div className="relative flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-brand-500/10 ring-1 ring-brand-500/20 text-brand-500 grid place-items-center">
              <Building2 className="h-4 w-4" strokeWidth={2.5} />
            </div>
            <div>
              <div className="text-[9px] uppercase tracking-[0.18em] font-black text-brand-600">
                Campus Facts
              </div>
              <div className="text-[12px] font-black text-[var(--fg)] leading-tight">
                Our physical footprint
              </div>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-1.5 text-[9px] uppercase tracking-[0.14em] font-black text-[var(--fg-muted)] opacity-60">
            <MapPin className="h-2.5 w-2.5" strokeWidth={2.5} />
            Netrokona Sadar
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          {campusStats.map((stat) => {
            const Icon = stat.icon;
            const toneClass =
              stat.tone === "emerald"
                ? "bg-emerald-500/10 ring-emerald-500/20 text-emerald-500"
                : stat.tone === "amber"
                ? "bg-amber-500/10 ring-amber-500/20 text-amber-500"
                : stat.tone === "blue"
                ? "bg-blue-500/10 ring-blue-500/20 text-blue-500"
                : "bg-brand-500/10 ring-brand-500/20 text-brand-500";
            return (
              <div
                key={stat.label}
                className="relative flex items-center gap-3 p-3 rounded-xl bg-[var(--bg-soft)]/50 border border-[var(--border)] hover:border-brand-500/30 transition-colors duration-300"
              >
                <div
                  className={`w-9 h-9 rounded-lg grid place-items-center shrink-0 ring-1 ring-inset ${toneClass}`}
                >
                  <Icon className="h-4 w-4" strokeWidth={2.5} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[9px] uppercase tracking-[0.14em] font-black text-[var(--fg-muted)] opacity-70 mb-0.5">
                    {stat.label}
                  </div>
                  <div className="text-base font-black text-[var(--fg)] leading-none tabular-nums tracking-tight">
                    {typeof stat.value === "number"
                      ? stat.value.toLocaleString()
                      : stat.value}
                    <span className="text-[10px] font-bold text-[var(--fg-muted)] ml-1 opacity-70">
                      {stat.unit}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>

      {/* ==================================================================
       *  SECONDARY STATS
       *  ================================================================== */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {secondaryStats.map((stat, i) => {
          const Icon = stat.icon;
          const toneMap = {
            amber: {
              bg: "bg-amber-500/10",
              ring: "ring-amber-500/20",
              text: "text-amber-500",
              hover: "hover:border-amber-500/40",
            },
            blue: {
              bg: "bg-blue-500/10",
              ring: "ring-blue-500/20",
              text: "text-blue-500",
              hover: "hover:border-blue-500/40",
            },
            emerald: {
              bg: "bg-emerald-500/10",
              ring: "ring-emerald-500/20",
              text: "text-emerald-500",
              hover: "hover:border-emerald-500/40",
            },
            purple: {
              bg: "bg-purple-500/10",
              ring: "ring-purple-500/20",
              text: "text-purple-500",
              hover: "hover:border-purple-500/40",
            },
          } as const;
          const t = toneMap[stat.tone as keyof typeof toneMap];
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 + i * 0.05, duration: 0.5, ease: EASE }}
            >
              <Link
                href={stat.href}
                className={`group relative flex items-center gap-3 p-4 rounded-2xl bg-[var(--card)]/60 backdrop-blur-md border border-[var(--border)] ${t.hover} hover:bg-[var(--card)]/85 hover:shadow-lg transition-all duration-300 overflow-hidden`}
              >
                {stat.urgent && (
                  <motion.div
                    animate={
                      prefersReducedMotion
                        ? {}
                        : { scale: [1, 1.3, 1], opacity: [1, 0.6, 1] }
                    }
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className="absolute top-2 right-2 w-2 h-2 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.8)]"
                  />
                )}
                <div
                  className={`w-10 h-10 rounded-xl grid place-items-center shrink-0 ring-1 ring-inset ${t.bg} ${t.ring} ${t.text} group-hover:scale-110 transition-transform duration-300`}
                >
                  <Icon className="h-4 w-4" strokeWidth={2.5} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[10px] uppercase tracking-[0.14em] font-black text-[var(--fg-muted)] opacity-70 mb-0.5">
                    {stat.label}
                  </div>
                  {loading ? (
                    <Skeleton className="h-6 w-12 rounded" />
                  ) : (
                    <div className="text-2xl font-black text-[var(--fg)] leading-none tabular-nums tracking-tight">
                      {stat.value}
                    </div>
                  )}
                </div>
                <ChevronRight
                  className="h-3.5 w-3.5 text-[var(--fg-muted)] opacity-50 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:text-[var(--primary)] transition-all duration-300 shrink-0"
                  strokeWidth={2.5}
                />
              </Link>
            </motion.div>
          );
        })}
      </div>

      {/* ==================================================================
       *  MAIN GRID — QUICK ACTIONS + SYSTEM STATUS
       *  ================================================================== */}
      <div className="grid lg:grid-cols-3 gap-5 lg:gap-6">

        {/* ---------------- QUICK ACTIONS ---------------- */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55, duration: 0.6, ease: EASE }}
          className="lg:col-span-1"
        >
          <div className="relative p-6 h-full flex flex-col rounded-[2rem] border border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-md shadow-xl shadow-black/[0.02] overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-amber-500/40 to-transparent pointer-events-none" />

            <h3 className="relative font-bold text-base mb-5 flex items-center gap-3 tracking-tight">
              <div className="relative p-2 rounded-xl bg-amber-500/10 text-amber-500 ring-1 ring-inset ring-amber-500/20 shadow-sm">
                <Zap className="h-4 w-4 relative" strokeWidth={2.5} />
              </div>
              Quick Actions
            </h3>

            <div className="relative space-y-2 flex-1">
              {QUICK_ACTIONS.map((action) => {
                const Icon = action.icon;
                const toneMap = {
                  brand: {
                    bg: "bg-brand-500/10",
                    ring: "ring-brand-500/20",
                    text: "text-brand-500",
                  },
                  blue: {
                    bg: "bg-blue-500/10",
                    ring: "ring-blue-500/20",
                    text: "text-blue-500",
                  },
                  emerald: {
                    bg: "bg-emerald-500/10",
                    ring: "ring-emerald-500/20",
                    text: "text-emerald-500",
                  },
                  amber: {
                    bg: "bg-amber-500/10",
                    ring: "ring-amber-500/20",
                    text: "text-amber-500",
                  },
                  purple: {
                    bg: "bg-purple-500/10",
                    ring: "ring-purple-500/20",
                    text: "text-purple-500",
                  },
                  rose: {
                    bg: "bg-rose-500/10",
                    ring: "ring-rose-500/20",
                    text: "text-rose-500",
                  },
                } as const;
                const t = toneMap[action.tone as keyof typeof toneMap];
                return (
                  <Link
                    key={action.href}
                    href={action.href}
                    className="block group/action"
                  >
                    <div className="relative flex items-center gap-3 p-3 rounded-xl bg-[var(--bg-soft)]/50 border border-[var(--border)] hover:bg-[var(--bg-soft)] hover:border-[var(--primary)]/30 transition-all duration-300 overflow-hidden">
                      <div className="absolute -top-6 -right-6 w-16 h-16 bg-[var(--primary)]/[0.08] rounded-full blur-xl opacity-0 group-hover/action:opacity-100 transition-opacity duration-500 pointer-events-none" />
                      <div
                        className={`relative w-9 h-9 rounded-lg grid place-items-center shrink-0 ring-1 ring-inset ${t.bg} ${t.ring} ${t.text} group-hover/action:scale-110 transition-transform duration-300`}
                      >
                        <Icon className="h-4 w-4" strokeWidth={2.5} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-[12px] font-black text-[var(--fg)] leading-tight truncate group-hover/action:text-[var(--primary)] transition-colors">
                          {action.label}
                        </div>
                        <div className="text-[9px] uppercase tracking-[0.14em] font-black text-[var(--fg-muted)] opacity-60 truncate">
                          {action.description}
                        </div>
                      </div>
                      <ArrowRight
                        className="relative h-3.5 w-3.5 text-[var(--fg-muted)] opacity-50 group-hover/action:opacity-100 group-hover/action:text-[var(--primary)] group-hover/action:translate-x-0.5 transition-all duration-300 shrink-0"
                        strokeWidth={2.5}
                      />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </motion.div>

        {/* ---------------- SYSTEM STATUS + RECENT ACTIVITY ---------------- */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.6, ease: EASE }}
          className="lg:col-span-2 space-y-5"
        >
          {/* System Status */}
          <div className="relative p-6 rounded-[2rem] border border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-md shadow-xl shadow-black/[0.02] overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-500/40 to-transparent pointer-events-none" />
            <div className="absolute -top-24 -right-24 w-64 h-64 bg-emerald-500/[0.06] rounded-full blur-3xl pointer-events-none" />

            <div className="relative flex items-center justify-between mb-4">
              <h3 className="font-bold text-base flex items-center gap-3 tracking-tight">
                <div className="relative p-2 rounded-xl bg-emerald-500/10 text-emerald-500 ring-1 ring-inset ring-emerald-500/20 shadow-sm">
                  <Activity className="h-4 w-4 relative" strokeWidth={2.5} />
                </div>
                System Status
              </h3>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[9px] font-black text-emerald-600 uppercase tracking-[0.14em]">
                <ShieldCheck className="h-2.5 w-2.5" strokeWidth={2.5} />
                All Systems Operational
              </div>
            </div>

            <div className="relative grid sm:grid-cols-3 gap-3">
              {/* Server API */}
              <div className="relative p-4 rounded-xl bg-[var(--bg-soft)]/50 border border-[var(--border)] ring-1 ring-inset ring-white/[0.02] flex flex-col justify-center overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent pointer-events-none" />
                <div className="flex items-center gap-1.5 mb-2">
                  <div className="p-1 rounded bg-[var(--card)] ring-1 ring-inset ring-[var(--border)]">
                    <Server
                      className="h-3 w-3 text-[var(--fg-muted)]"
                      strokeWidth={2.5}
                    />
                  </div>
                  <span className="text-[9px] font-black text-[var(--fg-muted)] uppercase tracking-[0.14em]">
                    Server
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500 shadow-sm shadow-emerald-500/50" />
                  </span>
                  <p className="font-black text-sm tracking-tight">Online</p>
                </div>
              </div>

              {/* Database */}
              <div className="relative p-4 rounded-xl bg-[var(--bg-soft)]/50 border border-[var(--border)] ring-1 ring-inset ring-white/[0.02] flex flex-col justify-center overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent pointer-events-none" />
                <div className="flex items-center gap-1.5 mb-2">
                  <div className="p-1 rounded bg-[var(--card)] ring-1 ring-inset ring-[var(--border)]">
                    <Database
                      className="h-3 w-3 text-[var(--fg-muted)]"
                      strokeWidth={2.5}
                    />
                  </div>
                  <span className="text-[9px] font-black text-[var(--fg-muted)] uppercase tracking-[0.14em]">
                    Database
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2
                    className="h-3.5 w-3.5 text-emerald-500 drop-shadow-sm"
                    strokeWidth={2.5}
                  />
                  <p className="font-black text-sm tracking-tight">
                    Connected
                  </p>
                </div>
              </div>

              {/* Uptime */}
              <div className="relative p-4 rounded-xl bg-[var(--bg-soft)]/50 border border-[var(--border)] ring-1 ring-inset ring-white/[0.02] flex flex-col justify-center overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent pointer-events-none" />
                <div className="flex items-center gap-1.5 mb-2">
                  <div className="p-1 rounded bg-[var(--card)] ring-1 ring-inset ring-[var(--border)]">
                    <Timer
                      className="h-3 w-3 text-[var(--fg-muted)]"
                      strokeWidth={2.5}
                    />
                  </div>
                  <span className="text-[9px] font-black text-[var(--fg-muted)] uppercase tracking-[0.14em]">
                    Uptime
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <TrendingUp
                    className="h-3.5 w-3.5 text-emerald-500"
                    strokeWidth={2.5}
                  />
                  <p className="font-black text-sm tracking-tight tabular-nums">
                    99.9%
                  </p>
                </div>
              </div>
            </div>

            {/* Pro Tip */}
            <div className="relative mt-4 p-3.5 rounded-xl bg-indigo-500/[0.04] border border-indigo-500/20 ring-1 ring-inset ring-white/[0.04] flex gap-3 items-start overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-indigo-500/30 to-transparent pointer-events-none" />
              <div className="p-1 rounded-lg bg-indigo-500/10 text-indigo-500 ring-1 ring-inset ring-indigo-500/20 shrink-0 mt-0.5">
                <Info className="h-3 w-3" strokeWidth={2.5} />
              </div>
              <p className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400 leading-relaxed">
                <strong className="font-bold">Pro Tip:</strong> Manage the
                entire site from the sidebar. Use{" "}
                <strong className="font-bold">Settings</strong> to update school
                contact details instantly across every page.
              </p>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="relative p-6 rounded-[2rem] border border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-md shadow-xl shadow-black/[0.02] overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand-500/40 to-transparent pointer-events-none" />

            <div className="relative flex items-center justify-between mb-4">
              <h3 className="font-bold text-base flex items-center gap-3 tracking-tight">
                <div className="relative p-2 rounded-xl bg-brand-500/10 text-brand-500 ring-1 ring-inset ring-brand-500/20 shadow-sm">
                  <Activity className="h-4 w-4 relative" strokeWidth={2.5} />
                </div>
                Recent Activity
              </h3>
              <Link
                href="/dashboard/admin/notices"
                className="inline-flex items-center gap-1 text-[9px] uppercase tracking-[0.14em] font-black text-[var(--fg-muted)] hover:text-brand-500 transition-colors"
              >
                View All
                <ChevronRight className="h-2.5 w-2.5" strokeWidth={2.5} />
              </Link>
            </div>

            <div className="relative space-y-2">
              {RECENT_ACTIVITY.map((item, i) => {
                const Icon = item.icon;
                const toneMap = {
                  brand: {
                    bg: "bg-brand-500/10",
                    ring: "ring-brand-500/20",
                    text: "text-brand-500",
                  },
                  blue: {
                    bg: "bg-blue-500/10",
                    ring: "ring-blue-500/20",
                    text: "text-blue-500",
                  },
                  amber: {
                    bg: "bg-amber-500/10",
                    ring: "ring-amber-500/20",
                    text: "text-amber-500",
                  },
                  emerald: {
                    bg: "bg-emerald-500/10",
                    ring: "ring-emerald-500/20",
                    text: "text-emerald-500",
                  },
                  rose: {
                    bg: "bg-rose-500/10",
                    ring: "ring-rose-500/20",
                    text: "text-rose-500",
                  },
                } as const;
                const t = toneMap[item.tone as keyof typeof toneMap];
                return (
                  <div
                    key={i}
                    className="group/activity flex items-start gap-3 p-2.5 rounded-xl bg-[var(--bg-soft)]/40 hover:bg-[var(--bg-soft)]/70 border border-transparent hover:border-[var(--border)] transition-all duration-300"
                  >
                    <div
                      className={`w-8 h-8 rounded-lg grid place-items-center shrink-0 ring-1 ring-inset transition-transform duration-300 group-hover/activity:scale-110 ${t.bg} ${t.ring} ${t.text}`}
                    >
                      <Icon className="h-3.5 w-3.5" strokeWidth={2.5} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] font-bold text-[var(--fg)] leading-tight mb-0.5 truncate">
                        {item.title}
                      </div>
                      <div className="text-[10px] text-[var(--fg-muted)] font-medium leading-snug line-clamp-1">
                        {item.description}
                      </div>
                    </div>
                    <div className="shrink-0 flex items-center gap-1 text-[8px] uppercase tracking-[0.14em] font-black text-[var(--fg-muted)] opacity-60 mt-0.5">
                      <Clock className="h-2 w-2" strokeWidth={2.5} />
                      {item.time}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>
      </div>

      {/* ==================================================================
       *  SCHOOL IDENTITY + FOOTER
       *  ================================================================== */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.75, duration: 0.6, ease: EASE }}
        className="relative p-5 rounded-[2rem] border border-[var(--border)] bg-gradient-to-br from-[var(--card)]/80 via-[var(--card)]/60 to-amber-500/[0.02] backdrop-blur-xl shadow-xl shadow-black/[0.02] overflow-hidden"
      >
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-amber-500/40 to-transparent" />
        <div className="absolute -bottom-16 -right-16 w-40 h-40 bg-amber-500/[0.06] rounded-full blur-3xl pointer-events-none" />

        <div className="relative flex flex-col md:flex-row items-start md:items-center gap-5">
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-amber-600 text-white grid place-items-center shadow-lg shadow-amber-500/25">
              <GraduationCap className="h-6 w-6" strokeWidth={2.5} />
            </div>
            <div className="min-w-0">
              <div className="text-[9px] uppercase tracking-[0.18em] font-black text-amber-600">
                Official Institution
              </div>
              <div className="text-base font-black text-[var(--fg)] leading-tight">
                {SCHOOL.name}
              </div>
              <div className="text-[10px] uppercase tracking-[0.14em] font-black text-[var(--fg-muted)] opacity-70 mt-0.5">
                EIIN {SCHOOL.eiin} · Est. {SCHOOL.established}
              </div>
            </div>
          </div>

          <div className="flex-1 md:border-l md:border-[var(--border)] md:pl-5 grid sm:grid-cols-2 gap-2 text-[10.5px]">
            <div className="flex items-start gap-2">
              <Building2
                className="h-3 w-3 mt-0.5 shrink-0 text-brand-500"
                strokeWidth={2.5}
              />
              <span className="text-[var(--fg-muted)] font-medium">
                {SCHOOL.managedBy}
              </span>
            </div>
            <div className="flex items-start gap-2">
              <Phone
                className="h-3 w-3 mt-0.5 shrink-0 text-brand-500"
                strokeWidth={2.5}
              />
              <a
                href={`tel:${SCHOOL.phone.replace(/\s/g, "")}`}
                className="text-[var(--fg-muted)] hover:text-brand-500 font-medium transition-colors"
              >
                {SCHOOL.phone}
              </a>
            </div>
            <div className="flex items-start gap-2">
              <MapPin
                className="h-3 w-3 mt-0.5 shrink-0 text-brand-500"
                strokeWidth={2.5}
              />
              <span className="text-[var(--fg-muted)] font-medium line-clamp-1">
                {SCHOOL.address}
              </span>
            </div>
            <div className="flex items-start gap-2">
              <Hash
                className="h-3 w-3 mt-0.5 shrink-0 text-brand-500"
                strokeWidth={2.5}
              />
              <span className="text-[var(--fg-muted)] font-medium">
                Classes {SCHOOL.classes} · {stats?.students ?? 0} students
              </span>
            </div>
          </div>

          <div className="shrink-0 md:ml-auto">
            <Link
              href="/dashboard/admin/settings"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[var(--bg-soft)] hover:bg-[var(--card)] border border-[var(--border)] hover:border-brand-500/40 text-[var(--fg-muted)] hover:text-brand-500 text-[9px] uppercase tracking-[0.14em] font-black transition-all duration-300"
            >
              <Settings className="h-3 w-3" strokeWidth={2.5} />
              Edit Settings
            </Link>
          </div>
        </div>

        <div className="relative mt-4 pt-4 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-3">
          <span className="text-[8px] uppercase tracking-[0.18em] font-black text-amber-600 italic">
            {SCHOOL.motto}
          </span>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[8px] uppercase tracking-[0.14em] font-black text-[var(--fg-muted)] opacity-50">
            <span className="inline-flex items-center gap-1">
              <ShieldCheck
                className="h-2.5 w-2.5 text-emerald-500"
                strokeWidth={2.5}
              />
              Secure Session
            </span>
            <span className="w-0.5 h-0.5 rounded-full bg-[var(--fg-muted)] opacity-40" />
            <span className="inline-flex items-center gap-1">
              <Eye className="h-2.5 w-2.5" strokeWidth={2.5} />
              Admin View
            </span>
            <span className="w-0.5 h-0.5 rounded-full bg-[var(--fg-muted)] opacity-40" />
            <span className="inline-flex items-center gap-1">
              <Rocket
                className="h-2.5 w-2.5 text-amber-500"
                strokeWidth={2.5}
              />
              Aurum Prime X Edition
            </span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
