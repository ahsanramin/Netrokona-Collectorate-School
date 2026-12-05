"use client";

/* Aurum Prime X page layer — premium navy, emerald, gold and cream design. */

/* ==========================================================================
 *  NETROKONA COLLECTORATE SCHOOL — FACULTY PAGE (AURUM PRIME X EDITION)
 *  ==========================================================================
 *  File: app/teachers/page.tsx
 *  Institution: Netrokona Collectorate School (EIIN 138346 · est. 2016)
 *  Language: 100% English
 *  Aesthetic: Navy · Emerald · Gold · Cream
 *  ========================================================================== */

import { useEffect, useState, useMemo, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { api, extractArray } from "@/lib/api";
import { PageHeader } from "@/components/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Search, Mail, Phone, BookOpen, Users, Sparkles, Inbox,
  Crown, UserCog, GraduationCap, SlidersHorizontal, Filter,
  ArrowRight, ArrowUp, Award, Briefcase, Star,
  CheckCircle2, X, LayoutGrid, List as ListIcon, Hash,
  TrendingUp, ChevronDown, ChevronRight, Eye, Share2,
  Quote, BadgeCheck, Clock, Calendar, MapPin,
  Shield, ShieldCheck, Zap, Bookmark, Rss, RefreshCw, Facebook,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

/* ==========================================================================
 * SECTION 1: CONSTANTS & UTILITIES
 * ========================================================================== */

const EASE = [0.22, 1, 0.36, 1] as const;
const PAGE_SIZE = 8;
const VIEW_KEY = "ncs-teachers-view";
const SORT_KEY = "ncs-teachers-sort";

const SCHOOL = {
  name: "Netrokona Collectorate School",
  short: "Netrokona Collectorate",
  eiin: "138346",
  established: "2016",
  motto: "Knowledge · Discipline · Service",
  phone: "+880 1793-716822",
  email: "netrakonacollectorate2016@gmail.com",
};

function getInitials(name: string) {
  if (!name) return "?";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();
}

function facebookUrl(value?: string) {
  const text = (value || "").trim();
  if (!text) return "";
  if (/^https?:\/\//i.test(text)) return text;
  if (/^(www\.)?facebook\.com\//i.test(text)) return `https://${text}`;
  return `https://www.facebook.com/${text.replace(/^@/, "")}`;
}

function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

function getRolePriority(role: string): number {
  if (role === "principal") return 0;
  if (role === "vice-principal") return 1;
  return 2;
}

type SortValue = "hierarchy" | "az" | "za" | "experience";
type ViewMode = "grid" | "list";

const SORT_OPTIONS: { label: string; value: SortValue }[] = [
  { label: "Leadership First", value: "hierarchy" },
  { label: "Name (A–Z)", value: "az" },
  { label: "Name (Z–A)", value: "za" },
  { label: "Most Experienced", value: "experience" },
];

const ROLE_META: Record<
  string,
  { label: string; icon: any; color: string; bg: string; ring: string }
> = {
  principal: {
    label: "Principal",
    icon: Crown,
    color: "text-amber-500",
    bg: "bg-amber-500/15",
    ring: "ring-amber-500/30",
  },
  "vice-principal": {
    label: "Vice Principal",
    icon: UserCog,
    color: "text-blue-500",
    bg: "bg-blue-500/15",
    ring: "ring-blue-500/30",
  },
  teacher: {
    label: "Teacher",
    icon: GraduationCap,
    color: "text-purple-500",
    bg: "bg-purple-500/15",
    ring: "ring-purple-500/30",
  },
};

const CATEGORIES = [
  { id: "all", label: "All Faculty", icon: Users },
  { id: "principal", label: "Principal", icon: Crown },
  { id: "vice-principal", label: "Vice Principal", icon: UserCog },
  { id: "teacher", label: "Teachers", icon: GraduationCap },
] as const;

/* ==========================================================================
 * SECTION 2: MAIN COMPONENT
 * ========================================================================== */

export default function TeachersPage() {
  /* -------------------- State -------------------- */
  const [teachers, setTeachers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("all");
  const [sortBy, setSortBy] = useState<SortValue>("hierarchy");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [bookmarks, setBookmarks] = useState<Set<string>>(new Set());
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterDone, setNewsletterDone] = useState(false);

  /* -------------------- Data Fetching -------------------- */
  const load = useCallback(async (silent = false) => {
    if (silent) setRefreshing(true);
    else setLoading(true);
    try {
      const r = await api.get<any>("/api/teachers");
      setTeachers(extractArray<any>(r));
    } catch (err) {
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  /* -------------------- Restore preferences -------------------- */
  useEffect(() => {
    try {
      const savedView = localStorage.getItem(VIEW_KEY);
      if (savedView === "grid" || savedView === "list") setViewMode(savedView);
      const savedSort = localStorage.getItem(SORT_KEY);
      if (
        savedSort === "hierarchy" ||
        savedSort === "az" ||
        savedSort === "za" ||
        savedSort === "experience"
      ) {
        setSortBy(savedSort);
      }
    } catch {
      /* noop */
    }
  }, []);

  /* -------------------- Persist preferences -------------------- */
  useEffect(() => {
    try {
      localStorage.setItem(VIEW_KEY, viewMode);
    } catch {
      /* noop */
    }
  }, [viewMode]);

  useEffect(() => {
    try {
      localStorage.setItem(SORT_KEY, sortBy);
    } catch {
      /* noop */
    }
  }, [sortBy]);

  /* -------------------- Back-to-top visibility -------------------- */
  useEffect(() => {
    const onScroll = () => setShowBackToTop(window.scrollY > 600);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* -------------------- Reset pagination on filter change -------------------- */
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [search, filter, subjectFilter, sortBy]);

  /* -------------------- Keyboard shortcuts -------------------- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.key === "/" &&
        !["INPUT", "TEXTAREA"].includes((e.target as HTMLElement)?.tagName)
      ) {
        e.preventDefault();
        (
          document.getElementById("faculty-search") as HTMLInputElement | null
        )?.focus();
      }
      if (e.key === "Escape") setSearch("");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /* -------------------- Derived: unique subjects -------------------- */
  const uniqueSubjects = useMemo(() => {
    const subjects = teachers.map((t) => t.subject).filter(Boolean);
    return ["all", ...Array.from(new Set<string>(subjects))];
  }, [teachers]);

  /* -------------------- Derived: category counts -------------------- */
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: teachers.length };
    teachers.forEach((t) => {
      const role = t.role || "teacher";
      counts[role] = (counts[role] || 0) + 1;
    });
    return counts;
  }, [teachers]);

  /* -------------------- Derived: filtered + sorted -------------------- */
  const filteredTeachers = useMemo(() => {
    return teachers.filter((t) => {
      const matchesRole = filter === "all" || t.role === filter;
      const matchesSubject =
        subjectFilter === "all" || t.subject === subjectFilter;
      const q = search.toLowerCase();
      const matchesSearch =
        !q ||
        t.name?.toLowerCase().includes(q) ||
        t.subject?.toLowerCase().includes(q) ||
        t.designation?.toLowerCase().includes(q) ||
        t.bio?.toLowerCase().includes(q) ||
        t.qualification?.toLowerCase().includes(q) ||
        t.email?.toLowerCase().includes(q) ||
        t.facebook?.toLowerCase().includes(q) ||
        t.address?.toLowerCase().includes(q);
      return matchesRole && matchesSearch && matchesSubject;
    });
  }, [teachers, filter, search, subjectFilter]);

  const sortedTeachers = useMemo(() => {
    return [...filteredTeachers].sort((a, b) => {
      if (sortBy === "az") return (a.name || "").localeCompare(b.name || "");
      if (sortBy === "za") return (b.name || "").localeCompare(a.name || "");
      if (sortBy === "experience") {
        const parseYears = (v: any) => {
          const n = parseInt(String(v || "0").replace(/\D+/g, ""), 10);
          return isNaN(n) ? 0 : n;
        };
        return parseYears(b.experience) - parseYears(a.experience);
      }
      const roleDiff =
        getRolePriority(a.role) - getRolePriority(b.role);
      if (roleDiff !== 0) return roleDiff;
      const orderA = typeof a.order === "number" ? a.order : 999;
      const orderB = typeof b.order === "number" ? b.order : 999;
      return orderA - orderB;
    });
  }, [filteredTeachers, sortBy]);

  /* -------------------- Derived: leadership pair -------------------- */
  const leadershipPair = useMemo(() => {
    const principal = teachers.find((t) => t.role === "principal");
    const vp = teachers.find((t) => t.role === "vice-principal");
    return [principal, vp].filter(Boolean);
  }, [teachers]);

  const showFeaturedLeadership =
    !loading &&
    !search &&
    filter === "all" &&
    subjectFilter === "all" &&
    leadershipPair.length > 0;

  /* -------------------- Derived: grid teachers -------------------- */
  const gridTeachers = useMemo(() => {
    let list = sortedTeachers;
    if (showFeaturedLeadership) {
      list = list.filter(
        (t) => t.role !== "principal" && t.role !== "vice-principal"
      );
    }
    return list;
  }, [sortedTeachers, showFeaturedLeadership]);

  const displayTeachers = useMemo(
    () => gridTeachers.slice(0, visibleCount),
    [gridTeachers, visibleCount]
  );

  const totalVisible = gridTeachers.length;
  const hasMore = visibleCount < totalVisible;

  /* -------------------- Derived: stats -------------------- */
  const stats = useMemo(() => {
    const total = teachers.length;
    const subjectsSet = new Set(
      teachers.map((t) => t.subject).filter(Boolean)
    );
    const subjects = subjectsSet.size;
    const leaders = teachers.filter(
      (t) => t.role === "principal" || t.role === "vice-principal"
    ).length;
    const years = Math.max(1, new Date().getFullYear() - 2016);
    return { total, subjects, leaders, years };
  }, [teachers]);

  /* -------------------- Derived: active filter count -------------------- */
  const hasActiveFilters =
    !!search || filter !== "all" || subjectFilter !== "all" || sortBy !== "hierarchy";

  const activeFilterCount =
    (search ? 1 : 0) +
    (filter !== "all" ? 1 : 0) +
    (subjectFilter !== "all" ? 1 : 0) +
    (sortBy !== "hierarchy" ? 1 : 0);

  /* -------------------- Handlers -------------------- */
  const clearFilters = () => {
    setSearch("");
    setFilter("all");
    setSubjectFilter("all");
    setSortBy("hierarchy");
  };

  const toggleBookmark = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setBookmarks((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const handleShare = async (t: any, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const slug = t._id || t.slug || slugify(t.name);
    const url = `${window.location.origin}/teachers/${slug}`;
    try {
      if (typeof navigator !== "undefined" && (navigator as any).share) {
        await (navigator as any).share({
          title: t.name,
          text: `${t.name} — ${t.designation || "Faculty Member"}`,
          url,
        });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
      }
    } catch {
      /* user cancelled */
    }
  };

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setNewsletterDone(true);
    setNewsletterEmail("");
    setTimeout(() => setNewsletterDone(false), 5000);
  };

  /* ==========================================================================
   * RENDER
   * ========================================================================== */
  return (
    <>
      <PageHeader
        title="Our Expert Faculty"
        subtitle="Dedicated educators shaping the future of our students."
        breadcrumbs={[{ label: "Faculty" }]}
      />

      {/* ===================================================================
       *  HERO SECTION
       * =================================================================== */}
      <section className="relative pt-16 lg:pt-20 pb-12 overflow-hidden border-b border-[var(--border)]/50">
        <div className="absolute inset-0 -z-20 pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-brand-500/[0.06] rounded-full blur-[150px]" />
          <div className="absolute top-1/2 -left-32 w-[500px] h-[500px] bg-blue-500/[0.04] rounded-full blur-[120px]" />
          <div className="absolute top-1/2 -right-32 w-[500px] h-[500px] bg-amber-500/[0.04] rounded-full blur-[120px]" />
        </div>

        <div className="premium-page-shell relative max-w-7xl mx-auto px-4 lg:px-8 text-center flex flex-col items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--card)]/70 backdrop-blur-md border border-[var(--border)] shadow-sm mb-6"
          >
            <Sparkles className="h-4 w-4 text-brand-500" />
            <span className="text-[11px] font-black uppercase tracking-[0.2em] text-[var(--fg-muted)]">
              Meet the Visionaries · {SCHOOL.established}
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: EASE }}
            className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight mb-6 max-w-4xl leading-[1.05]"
          >
            Guided by{" "}
            <span className="bg-gradient-to-r from-amber-500 to-brand-500 bg-clip-text text-transparent">
              Excellence
            </span>
            ,<br />
            Driven by{" "}
            <span className="bg-gradient-to-r from-brand-500 to-amber-500 bg-clip-text text-transparent">
              Passion
            </span>
            .
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: EASE }}
            className="text-base sm:text-lg text-[var(--fg-muted)] max-w-2xl font-medium leading-relaxed"
          >
            Our faculty is a diverse community of scholars, mentors, and
            leaders dedicated to nurturing the next generation of global
            citizens at {SCHOOL.short}.
          </motion.p>

          {/* Stats strip */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3, ease: EASE }}
            className="mt-10 w-full grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4 max-w-4xl"
          >
            {[
              {
                icon: Users,
                value: stats.total || "—",
                label: "Faculty Members",
                tone: "brand",
              },
              {
                icon: Crown,
                value: stats.leaders || "—",
                label: "Leadership",
                tone: "amber",
              },
              {
                icon: BookOpen,
                value: stats.subjects || "—",
                label: "Departments",
                tone: "blue",
              },
              {
                icon: Calendar,
                value: `${stats.years}+`,
                label: "Years of Legacy",
                tone: "emerald",
              },
            ].map(({ icon: Icon, value, label, tone }) => (
              <div
                key={label}
                className="relative group p-4 rounded-2xl bg-[var(--card)]/60 backdrop-blur-md border border-[var(--border)] hover:border-[var(--primary)]/30 hover:bg-[var(--card)]/85 transition-all duration-300 overflow-hidden text-center"
              >
                <div className="absolute -top-8 -right-8 w-24 h-24 bg-brand-500/[0.06] rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                <div
                  className={`w-9 h-9 rounded-xl grid place-items-center mx-auto mb-2 ring-1 ring-inset ${
                    tone === "amber"
                      ? "bg-amber-500/10 ring-amber-500/20 text-amber-500"
                      : tone === "blue"
                      ? "bg-blue-500/10 ring-blue-500/20 text-blue-500"
                      : tone === "emerald"
                      ? "bg-emerald-500/10 ring-emerald-500/20 text-emerald-500"
                      : "bg-brand-500/10 ring-brand-500/20 text-brand-500"
                  }`}
                >
                  <Icon className="h-4 w-4" strokeWidth={2.5} />
                </div>
                <div className="text-xl sm:text-2xl font-black leading-none mb-1 tabular-nums">
                  {value}
                </div>
                <div className="text-[9px] uppercase tracking-[0.16em] font-black text-[var(--fg-muted)] opacity-80">
                  {label}
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ===================================================================
       *  FEATURED LEADERSHIP SECTION
       * =================================================================== */}
      <AnimatePresence>
        {showFeaturedLeadership && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.6, ease: EASE }}
            className="premium-page-shell relative max-w-7xl mx-auto px-4 lg:px-8 py-12 lg:py-16"
          >
            <div className="relative flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-amber-600 text-white grid place-items-center shadow-lg shadow-amber-500/25">
                <Crown className="h-5 w-5" strokeWidth={2.5} />
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-[0.2em] font-black text-amber-600">
                  Featured Leadership
                </div>
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
                  The people steering the vision
                </h2>
              </div>
            </div>

            <div className="grid lg:grid-cols-2 gap-5 lg:gap-6">
              {leadershipPair.map((leader, idx) => {
                const meta =
                  ROLE_META[leader.role] || ROLE_META["teacher"];
                const RoleIcon = meta.icon;
                const isPrincipal = leader.role === "principal";
                const slug = leader._id || leader.slug || slugify(leader.name);
                const quote = leader.message || leader.bio;

                return (
                  <motion.div
                    key={leader._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.6,
                      delay: idx * 0.1,
                      ease: EASE,
                    }}
                    className="relative group"
                  >
                    {/* Aura */}
                    <div
                      className={`absolute -inset-1 rounded-[2.5rem] opacity-60 group-hover:opacity-100 blur-xl transition-opacity duration-700 -z-10 pointer-events-none ${
                        isPrincipal
                          ? "bg-gradient-to-br from-amber-500/20 via-transparent to-amber-500/10"
                          : "bg-gradient-to-br from-blue-500/20 via-transparent to-blue-500/10"
                      }`}
                    />

                    <Link href={`/teachers/${slug}`}>
                      <div
                        className={`teacher-card-premium relative rounded-[2.5rem] overflow-hidden bg-[var(--card)]/80 backdrop-blur-xl border-2 transition-all duration-500 hover:-translate-y-1 shadow-2xl hover:shadow-black/[0.10] h-full flex flex-col ${
                          isPrincipal
                            ? "border-amber-500/25 hover:border-amber-500/50"
                            : "border-blue-500/25 hover:border-blue-500/50"
                        }`}
                      >
                        {/* Top hairline */}
                        <div
                          className={`absolute top-0 left-0 right-0 h-[2px] ${
                            isPrincipal
                              ? "bg-gradient-to-r from-transparent via-amber-500/70 to-transparent"
                              : "bg-gradient-to-r from-transparent via-blue-500/70 to-transparent"
                          }`}
                        />

                        {/* Corner glow */}
                        <div
                          className={`absolute -top-24 -right-24 w-64 h-64 rounded-full blur-3xl pointer-events-none ${
                            isPrincipal
                              ? "bg-amber-500/[0.10]"
                              : "bg-blue-500/[0.10]"
                          }`}
                        />

                        {/* Image */}
                        <div className="relative aspect-[5/4] sm:aspect-[4/3] bg-[var(--bg-soft)] overflow-hidden">
                          {leader.image ? (
                            <Image
                              src={leader.image}
                              alt={leader.name}
                              fill
                              className="object-cover group-hover:scale-105 transition-transform duration-[1.2s] ease-out"
                              unoptimized
                            />
                          ) : (
                            <div
                              className={`absolute inset-0 grid place-items-center text-white ${
                                isPrincipal
                                  ? "bg-gradient-to-br from-amber-500 to-amber-600"
                                  : "bg-gradient-to-br from-blue-500 to-blue-600"
                              }`}
                            >
                              <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.25),transparent_60%)]" />
                              <span className="relative text-8xl font-black tracking-tighter drop-shadow-xl">
                                {getInitials(leader.name)}
                              </span>
                            </div>
                          )}

                          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

                          {/* Top badge */}
                          <div className="absolute top-4 left-4 z-10">
                            <Badge
                              className={cn(
                                "backdrop-blur-xl text-white border border-white/30 shadow-xl px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.16em] rounded-full ring-1 ring-inset ring-white/20",
                                isPrincipal
                                  ? "bg-amber-500/90"
                                  : "bg-blue-500/90"
                              )}
                            >
                              <RoleIcon
                                className="h-3 w-3 mr-1.5"
                                strokeWidth={2.5}
                              />
                              {meta.label}
                            </Badge>
                          </div>

                          {/* Verified badge top-right */}
                          <div className="absolute top-4 right-4 z-10">
                            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-black/50 backdrop-blur-md border border-white/20 text-[9px] font-black uppercase tracking-[0.16em] text-white">
                              <BadgeCheck
                                className="h-2.5 w-2.5"
                                strokeWidth={2.5}
                              />
                              Verified
                            </span>
                          </div>

                          {/* Name overlay at bottom */}
                          <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-6">
                            <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight leading-tight drop-shadow-lg mb-1">
                              {leader.name}
                            </h3>
                            <p className="text-[11px] font-black uppercase tracking-[0.18em] text-white/80">
                              {leader.designation || meta.label}
                            </p>
                          </div>
                        </div>

                        {/* Content */}
                        <div className="relative p-6 sm:p-8 flex-1 flex flex-col gap-4">
                          {/* Subject / qualification row */}
                          <div className="flex flex-wrap gap-2">
                            {leader.subject && (
                              <Badge
                                variant="secondary"
                                className="px-3 py-1 text-[10px] font-black uppercase tracking-[0.14em] rounded-lg ring-1 ring-inset ring-[var(--border)] bg-[var(--bg-soft)]"
                              >
                                <BookOpen
                                  className="h-3 w-3 mr-1.5"
                                  strokeWidth={2.5}
                                />
                                {leader.subject}
                              </Badge>
                            )}
                            {leader.qualification && (
                              <Badge
                                variant="secondary"
                                className="px-3 py-1 text-[10px] font-black uppercase tracking-[0.14em] rounded-lg ring-1 ring-inset ring-[var(--border)] bg-[var(--bg-soft)]"
                              >
                                <Award
                                  className="h-3 w-3 mr-1.5"
                                  strokeWidth={2.5}
                                />
                                {leader.qualification}
                              </Badge>
                            )}
                            {leader.experience && (
                              <Badge
                                variant="secondary"
                                className="px-3 py-1 text-[10px] font-black uppercase tracking-[0.14em] rounded-lg ring-1 ring-inset ring-[var(--border)] bg-[var(--bg-soft)]"
                              >
                                <Briefcase
                                  className="h-3 w-3 mr-1.5"
                                  strokeWidth={2.5}
                                />
                                {leader.experience}
                              </Badge>
                            )}
                          </div>

                          {(leader.email || leader.address) && (
                            <div className="space-y-1.5 text-sm font-semibold text-[var(--fg-muted)]">
                              {leader.email && <p className="flex items-center gap-2 truncate"><Mail className="h-4 w-4 shrink-0" />{leader.email}</p>}
                              {leader.address && <p className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0" /><span>{leader.address}</span></p>}
                            </div>
                          )}

                          {/* Quote */}
                          {quote && (
                            <div className="relative pl-4 border-l-2 border-[var(--primary)]/40">
                              <Quote
                                className="absolute -top-1 -left-2.5 h-4 w-4 text-[var(--primary)]/30 bg-[var(--card)]"
                                strokeWidth={2.5}
                              />
                              <p className="text-[13.5px] italic text-[var(--fg-muted)] leading-relaxed font-medium line-clamp-3">
                                &ldquo;{quote}&rdquo;
                              </p>
                            </div>
                          )}

                          {/* Footer */}
                          <div className="mt-auto pt-5 border-t border-[var(--border)] flex flex-wrap items-center gap-2">
                            {leader.email && (
                              <a
                                href={`mailto:${leader.email}`}
                                onClick={(e) => e.stopPropagation()}
                                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[var(--bg-soft)] border border-[var(--border)] hover:border-[var(--primary)]/40 text-[var(--fg-muted)] hover:text-[var(--primary)] text-[10px] font-black uppercase tracking-[0.14em] transition-all duration-300"
                              >
                                <Mail
                                  className="h-3 w-3"
                                  strokeWidth={2.5}
                                />
                                Email
                              </a>
                            )}
                            {leader.phone && (
                              <a
                                href={`tel:${leader.phone}`}
                                onClick={(e) => e.stopPropagation()}
                                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[var(--bg-soft)] border border-[var(--border)] hover:border-emerald-500/40 text-[var(--fg-muted)] hover:text-emerald-500 text-[10px] font-black uppercase tracking-[0.14em] transition-all duration-300"
                              >
                                <Phone
                                  className="h-3 w-3"
                                  strokeWidth={2.5}
                                />
                                Call
                              </a>
                            )}
                            {leader.facebook && (
                              <a href={facebookUrl(leader.facebook)} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[var(--bg-soft)] border border-[var(--border)] hover:border-blue-500/40 text-[var(--fg-muted)] hover:text-blue-600 text-[10px] font-black uppercase tracking-[0.14em] transition-all duration-300">
                                <Facebook className="h-3 w-3" strokeWidth={2.5} /> Facebook
                              </a>
                            )}
                            <span
                              className={`ml-auto inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-white text-[10px] font-black uppercase tracking-[0.14em] shadow-lg transition-all duration-300 group-hover:gap-2.5 ${
                                isPrincipal
                                  ? "bg-amber-500 hover:bg-amber-600 shadow-amber-500/25"
                                  : "bg-blue-500 hover:bg-blue-600 shadow-blue-500/25"
                              }`}
                            >
                              View Details
                              <ArrowRight
                                className="h-3 w-3"
                                strokeWidth={2.5}
                              />
                            </span>
                          </div>
                        </div>

                        {/* Bottom hairline */}
                        <div
                          className={`absolute bottom-0 left-0 right-0 h-px transition-opacity duration-500 ${
                            isPrincipal
                              ? "bg-gradient-to-r from-transparent via-amber-500/40 to-transparent"
                              : "bg-gradient-to-r from-transparent via-blue-500/40 to-transparent"
                          }`}
                        />
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* ===================================================================
       *  MAIN SECTION — FILTERS + GRID
       * =================================================================== */}
      <section className="premium-page-shell relative max-w-7xl mx-auto px-4 lg:px-8 py-12 lg:py-20 overflow-hidden min-h-screen">
        {/* Sticky Filter Bar */}
        <div className="sticky top-24 z-30 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3, ease: EASE }}
            className="relative flex flex-col xl:flex-row justify-between items-center gap-3 p-2.5 bg-[var(--bg)]/80 backdrop-blur-2xl border border-[var(--border)] rounded-[2rem] shadow-2xl shadow-black/[0.05] overflow-hidden"
          >
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand-500/30 to-transparent pointer-events-none" />

            {/* Role Tabs */}
            <div className="relative flex w-full xl:w-auto overflow-x-auto no-scrollbar p-1 gap-1">
              {CATEGORIES.map((tab) => {
                const isActive = filter === tab.id;
                const Icon = tab.icon;
                const count = categoryCounts[tab.id] ?? 0;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setFilter(tab.id)}
                    className={cn(
                      "relative flex-1 xl:flex-none whitespace-nowrap px-4 py-3 rounded-xl text-[11px] uppercase tracking-[0.14em] font-black transition-colors duration-300 flex items-center justify-center gap-2",
                      isActive
                        ? "text-[var(--primary)]"
                        : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
                    )}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="activeRoleTab"
                        className="absolute inset-0 bg-[var(--primary)]/10 rounded-xl ring-1 ring-inset ring-[var(--primary)]/20 shadow-sm"
                        transition={{
                          type: "spring",
                          stiffness: 300,
                          damping: 30,
                        }}
                      />
                    )}
                    <Icon
                      className="h-3.5 w-3.5 relative z-10"
                      strokeWidth={2.5}
                    />
                    <span className="relative z-10">{tab.label}</span>
                    <span
                      className={cn(
                        "relative z-10 text-[9px] font-mono tabular-nums px-1.5 py-0.5 rounded",
                        isActive
                          ? "bg-[var(--primary)]/20"
                          : "bg-[var(--bg-soft)] opacity-60"
                      )}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Filters & Search */}
            <div className="relative flex flex-col sm:flex-row w-full xl:w-auto items-center gap-2 px-2 pb-2 xl:pb-0 xl:pr-2">
              {/* Subject Dropdown */}
              <div className="relative w-full sm:w-44 shrink-0 group">
                <SlidersHorizontal
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--fg-muted)] group-focus-within:text-[var(--primary)] z-10 pointer-events-none"
                  strokeWidth={2.5}
                />
                <select
                  value={subjectFilter}
                  onChange={(e) => setSubjectFilter(e.target.value)}
                  className="w-full pl-10 pr-8 h-12 bg-[var(--card)]/80 backdrop-blur-md border border-[var(--border)] rounded-xl text-sm font-medium outline-none appearance-none hover:border-[var(--primary)]/30 focus:border-[var(--primary)]/50 focus:ring-2 focus:ring-brand-500/10 transition-all cursor-pointer"
                >
                  <option value="all">All Subjects</option>
                  {uniqueSubjects
                    .filter((s) => s !== "all")
                    .map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                </select>
                <ChevronDown
                  className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 pointer-events-none text-[var(--fg-muted)]"
                  strokeWidth={2.5}
                />
              </div>

              {/* Search Bar */}
              <div className="relative w-full sm:w-64 shrink-0 group">
                <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-brand-500/15 via-transparent to-blue-500/15 opacity-0 group-focus-within:opacity-100 blur-md transition-opacity duration-500 pointer-events-none" />
                <div className="relative">
                  <Search
                    className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--fg-muted)] group-focus-within:text-[var(--primary)] transition-colors duration-300 z-10"
                    strokeWidth={2.5}
                  />
                  <Input
                    id="faculty-search"
                    placeholder="Search faculty…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="relative pl-10 pr-12 h-12 bg-[var(--card)]/80 backdrop-blur-md border-[var(--border)] focus:bg-[var(--bg)] focus:border-[var(--primary)]/50 focus:ring-2 focus:ring-brand-500/10 rounded-xl transition-all duration-300 font-medium"
                  />
                  {search ? (
                    <button
                      onClick={() => setSearch("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-lg bg-[var(--bg-soft)] hover:bg-brand-500/10 grid place-items-center transition-colors"
                      aria-label="Clear search"
                    >
                      <X
                        className="h-3.5 w-3.5 text-[var(--fg-muted)] hover:text-brand-500"
                        strokeWidth={2.5}
                      />
                    </button>
                  ) : (
                    <kbd className="absolute right-3 top-1/2 -translate-y-1/2 hidden sm:inline-flex items-center px-1.5 py-0.5 rounded-md bg-[var(--bg-soft)] border border-[var(--border)] text-[10px] font-mono text-[var(--fg-muted)] opacity-60 pointer-events-none">
                      /
                    </kbd>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Results Bar */}
        {!loading && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="flex flex-wrap items-center justify-between gap-3 mb-6"
          >
            <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] font-black text-[var(--fg-muted)]">
              <Hash
                className="h-3.5 w-3.5 text-[var(--primary)]"
                strokeWidth={2.5}
              />
              <span>
                Showing{" "}
                <span className="text-[var(--fg)] tabular-nums">
                  {totalVisible === 0
                    ? 0
                    : Math.min(displayTeachers.length, totalVisible)}
                </span>{" "}
                of{" "}
                <span className="text-[var(--fg)] tabular-nums">
                  {totalVisible}
                </span>{" "}
                {totalVisible === 1 ? "educator" : "educators"}
              </span>
              {hasActiveFilters && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-brand-500/10 text-brand-500 normal-case tracking-normal font-bold text-[10px]">
                  <Filter className="h-2.5 w-2.5" strokeWidth={2.5} />
                  {activeFilterCount} filter{activeFilterCount === 1 ? "" : "s"}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {/* Refresh */}
              <button
                onClick={() => void load(true)}
                disabled={refreshing}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 h-8 rounded-lg bg-[var(--card)]/70 border border-[var(--border)] hover:border-[var(--primary)]/40 text-[10px] uppercase tracking-[0.14em] font-black text-[var(--fg-muted)] hover:text-[var(--primary)] transition-all duration-200"
              >
                <RefreshCw
                  className={`h-3 w-3 ${refreshing ? "animate-spin" : ""}`}
                  strokeWidth={2.5}
                />
                {refreshing ? "Syncing" : "Refresh"}
              </button>

              {/* Sort Dropdown */}
              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortValue)}
                  className="appearance-none h-8 pl-8 pr-7 rounded-lg bg-[var(--card)]/70 border border-[var(--border)] hover:border-[var(--primary)]/40 focus:border-[var(--primary)]/60 focus:ring-2 focus:ring-brand-500/10 outline-none text-[10px] uppercase tracking-[0.14em] font-black text-[var(--fg-muted)] hover:text-[var(--primary)] cursor-pointer transition-all duration-200"
                >
                  {SORT_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
                <TrendingUp
                  className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 pointer-events-none text-[var(--primary)]"
                  strokeWidth={2.5}
                />
                <ChevronDown
                  className="absolute right-2 top-1/2 -translate-y-1/2 h-3 w-3 pointer-events-none text-[var(--fg-muted)]"
                  strokeWidth={2.5}
                />
              </div>

              {/* View Toggle */}
              <div className="inline-flex items-center gap-0.5 p-0.5 rounded-lg bg-[var(--card)]/70 backdrop-blur-md border border-[var(--border)]">
                <button
                  onClick={() => setViewMode("grid")}
                  className={`h-7 w-7 rounded-md grid place-items-center transition-all duration-200 ${
                    viewMode === "grid"
                      ? "bg-[var(--primary)] text-white shadow-sm"
                      : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
                  }`}
                  aria-label="Grid view"
                >
                  <LayoutGrid className="h-3.5 w-3.5" strokeWidth={2.5} />
                </button>
                <button
                  onClick={() => setViewMode("list")}
                  className={`h-7 w-7 rounded-md grid place-items-center transition-all duration-200 ${
                    viewMode === "list"
                      ? "bg-[var(--primary)] text-white shadow-sm"
                      : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
                  }`}
                  aria-label="List view"
                >
                  <ListIcon className="h-3.5 w-3.5" strokeWidth={2.5} />
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* ===================================================================
         *  FACULTY GRID / LIST / EMPTY / SKELETON
         * =================================================================== */}
        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 lg:gap-8">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="space-y-4">
                <div className="rounded-[2rem] border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md p-1.5 overflow-hidden">
                  <Skeleton className="aspect-[4/5] rounded-[1.6rem]" />
                </div>
                <div className="px-2 space-y-2 text-center">
                  <Skeleton className="h-5 w-2/3 mx-auto rounded-lg" />
                  <Skeleton className="h-3.5 w-1/2 mx-auto rounded-lg" />
                  <Skeleton className="h-7 w-24 mx-auto rounded-full mt-3" />
                </div>
              </div>
            ))}
          </div>
        ) : gridTeachers.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="relative py-32 text-center border-2 border-dashed border-[var(--border)] rounded-[3rem] bg-[var(--card)]/30 backdrop-blur-md flex flex-col items-center overflow-hidden"
          >
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-brand-500/[0.08] rounded-full blur-[100px] pointer-events-none" />

            <div className="relative mb-6">
              <div className="absolute inset-0 -m-4 bg-brand-500/10 rounded-full blur-2xl" />
              <div className="relative w-28 h-28 rounded-full bg-gradient-to-br from-brand-500/15 to-transparent ring-1 ring-brand-500/20 grid place-items-center">
                <div className="w-20 h-20 rounded-full bg-[var(--bg-soft)] ring-1 ring-[var(--border)] grid place-items-center">
                  <Inbox
                    className="h-10 w-10 text-[var(--fg-muted)] opacity-50"
                    strokeWidth={1.5}
                  />
                </div>
              </div>
            </div>

            <h3 className="text-2xl font-black mb-3 tracking-tight">
              No faculty found
            </h3>
            <p className="text-sm text-[var(--fg-muted)] max-w-sm mx-auto font-medium leading-relaxed mb-5">
              We couldn&rsquo;t find any teachers matching your current filters.
              Try adjusting your search.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-2 mb-4">
              <span className="text-[10px] uppercase tracking-[0.14em] font-black text-[var(--fg-muted)]">
                Try:
              </span>
              {[
                { label: "Principal", id: "principal" },
                { label: "Vice Principal", id: "vice-principal" },
                { label: "Teachers", id: "teacher" },
              ].map((s) => (
                <button
                  key={s.id}
                  onClick={() => {
                    setFilter(s.id);
                    setSearch("");
                    setSubjectFilter("all");
                  }}
                  className="px-2.5 py-1 rounded-md bg-brand-500/10 hover:bg-brand-500/20 text-brand-500 text-[10px] uppercase tracking-[0.14em] font-black transition-colors"
                >
                  {s.label}
                </button>
              ))}
            </div>

            <Button
              onClick={clearFilters}
              className="mt-4 rounded-xl font-bold px-8 h-12"
            >
              Clear All Filters
            </Button>
          </motion.div>
        ) : (
          <motion.div
            layout
            className={
              viewMode === "grid"
                ? "grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 lg:gap-8"
                : "grid grid-cols-1 lg:grid-cols-2 gap-4"
            }
          >
            <AnimatePresence mode="popLayout">
              {displayTeachers.map((t, i) => {
                const meta = ROLE_META[t.role] || ROLE_META["teacher"];
                const RoleIcon = meta.icon;
                const slug = t._id || t.slug || slugify(t.name);
                const isBookmarked = bookmarks.has(t._id);

                return (
                  <motion.div
                    key={t._id}
                    layout
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{
                      duration: 0.4,
                      delay: (i % 4) * 0.04,
                      ease: EASE,
                    }}
                    className="relative group h-full"
                  >
                    <div className="absolute -inset-1 rounded-[2rem] bg-gradient-to-br from-brand-500/[0.15] via-transparent to-amber-500/[0.1] opacity-0 group-hover:opacity-100 blur-xl transition-opacity duration-500 -z-10 pointer-events-none" />

                    <Link href={`/teachers/${slug}`} className="block h-full">
                      <div
                        className={cn(
                          "teacher-card-premium relative rounded-[2rem] overflow-hidden bg-[var(--card)]/70 backdrop-blur-xl border border-[var(--border)] hover:border-[var(--primary)]/40 hover:shadow-2xl hover:shadow-black/[0.08] transition-all duration-500 h-full flex",
                          viewMode === "grid"
                            ? "flex-col"
                            : "flex-row"
                        )}
                      >
                        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.15] to-transparent z-20 pointer-events-none" />

                        {/* Image Area */}
                        <div
                          className={cn(
                            "relative bg-[var(--bg-soft)] overflow-hidden shrink-0",
                            viewMode === "grid"
                              ? "aspect-[4/5] w-full"
                              : "w-32 sm:w-40 aspect-auto self-stretch"
                          )}
                        >
                          {t.image ? (
                            <Image
                              src={t.image}
                              alt={t.name}
                              fill
                              className="object-cover group-hover:scale-110 transition-transform duration-[1.2s] ease-out"
                              unoptimized
                            />
                          ) : (
                            <div className="absolute inset-0 gradient-brand grid place-items-center text-white">
                              <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.2),transparent_60%)]" />
                              <span
                                className={cn(
                                  "relative font-black tracking-tighter drop-shadow-xl",
                                  viewMode === "grid"
                                    ? "text-7xl"
                                    : "text-4xl"
                                )}
                              >
                                {getInitials(t.name)}
                              </span>
                            </div>
                          )}

                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-80 group-hover:opacity-100 transition-opacity duration-500" />

                          {/* Top Badges */}
                          <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
                            <Badge
                              className={cn(
                                "backdrop-blur-xl text-white border border-white/30 shadow-xl px-3 py-1 text-[10px] font-black uppercase tracking-[0.16em] ring-1 ring-inset ring-white/20 rounded-full",
                                meta.bg
                              )}
                            >
                              <RoleIcon
                                className="h-3 w-3 mr-1.5"
                                strokeWidth={2.5}
                              />
                              {meta.label}
                            </Badge>
                          </div>

                          {/* Bookmark button top-right */}
                          <button
                            onClick={(e) => toggleBookmark(t._id, e)}
                            className={cn(
                              "absolute top-3 right-3 z-10 h-8 w-8 rounded-lg grid place-items-center backdrop-blur-md border transition-all duration-300",
                              isBookmarked
                                ? "bg-amber-500/90 border-amber-500/50 text-white"
                                : "bg-black/40 border-white/20 text-white hover:bg-amber-500/90 hover:border-amber-500/50"
                            )}
                            aria-label="Bookmark faculty"
                          >
                            <Bookmark
                              className="h-3.5 w-3.5"
                              strokeWidth={2.5}
                              fill={isBookmarked ? "currentColor" : "none"}
                            />
                          </button>

                          {/* Hover Actions (grid only) */}
                          {viewMode === "grid" && (
                            <div className="absolute inset-x-0 bottom-0 p-5 translate-y-8 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500 z-10 flex flex-col gap-3">
                              <div className="flex gap-2 justify-center mb-1">
                                {t.email && (
                                  <a
                                    href={`mailto:${t.email}`}
                                    onClick={(e) => e.stopPropagation()}
                                    className="p-2.5 rounded-full bg-white/20 backdrop-blur-md text-white hover:bg-brand-500 hover:scale-110 transition-all shadow-lg border border-white/20"
                                    aria-label="Email faculty"
                                  >
                                    <Mail
                                      className="h-4 w-4"
                                      strokeWidth={2.5}
                                    />
                                  </a>
                                )}
                                {t.phone && (
                                  <a
                                    href={`tel:${t.phone}`}
                                    onClick={(e) => e.stopPropagation()}
                                    className="p-2.5 rounded-full bg-white/20 backdrop-blur-md text-white hover:bg-emerald-500 hover:scale-110 transition-all shadow-lg border border-white/20"
                                    aria-label="Call faculty"
                                  >
                                    <Phone
                                      className="h-4 w-4"
                                      strokeWidth={2.5}
                                    />
                                  </a>
                                )}
                                {t.facebook && (
                                  <a href={facebookUrl(t.facebook)} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className="p-2.5 rounded-full bg-white/20 backdrop-blur-md text-white hover:bg-blue-600 hover:scale-110 transition-all shadow-lg border border-white/20" aria-label="Facebook profile">
                                    <Facebook className="h-4 w-4" strokeWidth={2.5} />
                                  </a>
                                )}
                                <button
                                  onClick={(e) => handleShare(t, e)}
                                  className="p-2.5 rounded-full bg-white/20 backdrop-blur-md text-white hover:bg-blue-500 hover:scale-110 transition-all shadow-lg border border-white/20"
                                  aria-label="Share profile"
                                >
                                  <Share2
                                    className="h-4 w-4"
                                    strokeWidth={2.5}
                                  />
                                </button>
                              </div>
                              <span className="inline-flex items-center justify-center gap-2 w-full py-2 rounded-xl bg-white/20 backdrop-blur-md text-white text-[11px] font-black uppercase tracking-widest border border-white/20 group-hover:bg-brand-500 transition-colors">
                                View Details{" "}
                                <ArrowRight
                                  className="h-3.5 w-3.5"
                                  strokeWidth={2.5}
                                />
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Content Area */}
                        <div
                          className={cn(
                            "relative p-6 flex-1 flex flex-col justify-between bg-gradient-to-b from-[var(--card)]/80 to-[var(--bg-soft)]/30",
                            viewMode === "grid" ? "text-center" : "text-left"
                          )}
                        >
                          <div className="absolute top-0 left-8 right-8 h-px bg-gradient-to-r from-transparent via-[var(--border)] to-transparent pointer-events-none" />

                          <div>
                            <h3 className="font-bold text-xl mb-1.5 group-hover:text-[var(--primary)] transition-colors duration-300 line-clamp-1 tracking-tight leading-tight">
                              {t.name}
                            </h3>
                            <p className="text-[11px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)] line-clamp-1">
                              {t.designation || "Faculty Member"}
                            </p>
                          </div>

                          <div
                            className={cn(
                              "mt-4 flex flex-wrap gap-2",
                              viewMode === "grid"
                                ? "justify-center"
                                : "justify-start"
                            )}
                          >
                            {t.subject && (
                              <Badge
                                variant="secondary"
                                className="px-3 py-1 bg-[var(--primary)]/10 text-[var(--primary)] text-[10px] font-black uppercase tracking-[0.14em] rounded-lg ring-1 ring-inset ring-[var(--primary)]/20"
                              >
                                <BookOpen
                                  className="h-3 w-3 mr-1.5"
                                  strokeWidth={2.5}
                                />
                                {t.subject}
                              </Badge>
                            )}
                            {t.experience && (
                              <Badge
                                variant="outline"
                                className="px-3 py-1 bg-[var(--bg-soft)] text-[var(--fg-muted)] text-[10px] font-black uppercase tracking-[0.14em] rounded-lg border-[var(--border)]"
                              >
                                <Briefcase
                                  className="h-3 w-3 mr-1.5"
                                  strokeWidth={2.5}
                                />
                                {t.experience}
                              </Badge>
                            )}
                            {t.qualification && (
                              <Badge variant="outline" className="px-3 py-1 bg-[var(--bg-soft)] text-[var(--fg-muted)] text-[10px] font-black uppercase tracking-[0.14em] rounded-lg border-[var(--border)]">
                                <GraduationCap className="h-3 w-3 mr-1.5" strokeWidth={2.5} />
                                {t.qualification}
                              </Badge>
                            )}
                          </div>

                          {(t.email || t.address) && (
                            <div className={cn("mt-4 space-y-1.5 text-xs font-semibold text-[var(--fg-muted)]", viewMode === "grid" ? "text-center" : "text-left")}>
                              {t.email && <p className={cn("flex items-center gap-1.5 truncate", viewMode === "grid" && "justify-center")}><Mail className="h-3.5 w-3.5 shrink-0" /><span className="truncate">{t.email}</span></p>}
                              {t.address && <p className={cn("flex items-start gap-1.5", viewMode === "grid" && "justify-center")}><MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" /><span className="line-clamp-2">{t.address}</span></p>}
                            </div>
                          )}

                          {/* List-view actions */}
                          {viewMode === "list" && (
                            <div className="mt-4 pt-4 border-t border-[var(--border)] flex flex-wrap items-center gap-2">
                              {t.email && (
                                <a
                                  href={`mailto:${t.email}`}
                                  onClick={(e) => e.stopPropagation()}
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[var(--bg-soft)] border border-[var(--border)] hover:border-[var(--primary)]/40 text-[var(--fg-muted)] hover:text-[var(--primary)] text-[10px] font-black uppercase tracking-[0.14em] transition-all"
                                >
                                  <Mail
                                    className="h-3 w-3"
                                    strokeWidth={2.5}
                                  />
                                  Email
                                </a>
                              )}
                              {t.phone && (
                                <a
                                  href={`tel:${t.phone}`}
                                  onClick={(e) => e.stopPropagation()}
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[var(--bg-soft)] border border-[var(--border)] hover:border-emerald-500/40 text-[var(--fg-muted)] hover:text-emerald-500 text-[10px] font-black uppercase tracking-[0.14em] transition-all"
                                >
                                  <Phone
                                    className="h-3 w-3"
                                    strokeWidth={2.5}
                                  />
                                  Call
                                </a>
                              )}
                              {t.facebook && (
                                <a href={facebookUrl(t.facebook)} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[var(--bg-soft)] border border-[var(--border)] hover:border-blue-500/40 text-[var(--fg-muted)] hover:text-blue-600 text-[10px] font-black uppercase tracking-[0.14em] transition-all">
                                  <Facebook className="h-3 w-3" strokeWidth={2.5} /> Facebook
                                </a>
                              )}
                              <button
                                onClick={(e) => handleShare(t, e)}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[var(--bg-soft)] border border-[var(--border)] hover:border-blue-500/40 text-[var(--fg-muted)] hover:text-blue-500 text-[10px] font-black uppercase tracking-[0.14em] transition-all"
                              >
                                <Share2
                                  className="h-3 w-3"
                                  strokeWidth={2.5}
                                />
                                Share
                              </button>
                              <span className="teacher-view-profile ml-auto inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-[10px] font-black uppercase tracking-[0.14em] text-white group-hover:gap-2.5 transition-all">
                                View Details
                                <ArrowRight
                                  className="h-3 w-3"
                                  strokeWidth={2.5}
                                />
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-brand-500/0 to-transparent group-hover:via-brand-500/80 transition-all duration-500" />
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}

        {/* Load More */}
        {hasMore && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.4, ease: EASE }}
            className="mt-10 flex flex-col items-center gap-3"
          >
            <button
              onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
              className="group relative inline-flex items-center gap-2.5 px-7 py-3.5 rounded-2xl bg-[var(--card)]/80 backdrop-blur-md border border-[var(--border)] hover:border-[var(--primary)]/50 hover:bg-[var(--card)] text-[11px] uppercase tracking-[0.16em] font-black text-[var(--fg)] hover:text-[var(--primary)] shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden"
            >
              <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/[0.10] to-transparent pointer-events-none" />
              <Zap className="h-3.5 w-3.5 relative" strokeWidth={2.5} />
              <span className="relative">
                Load {Math.min(PAGE_SIZE, totalVisible - visibleCount)} more
              </span>
              <ChevronRight
                className="h-3.5 w-3.5 relative rotate-90 group-hover:translate-y-0.5 transition-transform"
                strokeWidth={2.5}
              />
            </button>
            <span className="text-[10px] uppercase tracking-[0.16em] font-black text-[var(--fg-muted)] opacity-60">
              {totalVisible - visibleCount} remaining
            </span>
          </motion.div>
        )}

        {/* ===================================================================
         *  NEWSLETTER CTA
         * =================================================================== */}
        {!loading && gridTeachers.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, ease: EASE }}
            className="relative mt-16 rounded-[2.5rem] overflow-hidden bg-gradient-to-br from-[var(--card)]/90 via-[var(--card)]/70 to-brand-500/[0.04] backdrop-blur-xl border border-[var(--border)] shadow-2xl shadow-black/[0.04] p-8 sm:p-10 lg:p-12"
          >
            <div className="absolute -top-24 -right-24 w-64 h-64 bg-brand-500/[0.10] rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-amber-500/[0.08] rounded-full blur-3xl pointer-events-none" />
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-amber-500/50 to-transparent" />

            <div className="relative flex flex-col lg:flex-row lg:items-center gap-8">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 rounded-lg bg-brand-500/10 ring-1 ring-brand-500/20 text-brand-500 grid place-items-center">
                    <Rss className="h-4 w-4" strokeWidth={2.5} />
                  </div>
                  <span className="text-[10px] uppercase tracking-[0.16em] font-black text-[var(--fg-muted)]">
                    Stay connected
                  </span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-black tracking-tight mb-2 leading-tight">
                  Follow our faculty&rsquo;s{" "}
                  <span className="bg-gradient-to-r from-amber-500 to-brand-500 bg-clip-text text-transparent">
                    journeys
                  </span>
                  .
                </h3>
                <p className="text-sm text-[var(--fg-muted)] font-medium leading-relaxed max-w-lg">
                  Be first to know about new faculty, achievements, and updates
                  from {SCHOOL.short}.
                </p>
              </div>

              <form
                onSubmit={handleNewsletter}
                className="w-full lg:w-auto lg:min-w-[340px]"
              >
                <div className="relative flex flex-col sm:flex-row gap-2">
                  <div className="relative flex-1">
                    <Mail
                      className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--fg-muted)] pointer-events-none"
                      strokeWidth={2.5}
                    />
                    <input
                      type="email"
                      required
                      value={newsletterEmail}
                      onChange={(e) => setNewsletterEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full h-12 pl-11 pr-4 rounded-xl bg-[var(--bg-soft)]/80 border border-[var(--border)] hover:border-[var(--primary)]/40 focus:border-[var(--primary)]/60 focus:ring-2 focus:ring-brand-500/10 outline-none font-medium text-sm transition-all duration-200"
                    />
                  </div>
                  <button
                    type="submit"
                    className="group relative h-12 px-6 rounded-xl bg-gradient-to-br from-brand-500 to-brand-500/80 hover:from-brand-500 hover:to-brand-500 text-white text-[11px] uppercase tracking-[0.14em] font-black shadow-lg shadow-brand-500/25 transition-all duration-300 overflow-hidden shrink-0"
                  >
                    <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/30 to-transparent pointer-events-none" />
                    <span className="relative flex items-center gap-1.5">
                      {newsletterDone ? (
                        <>
                          <CheckCircle2
                            className="h-3.5 w-3.5"
                            strokeWidth={2.5}
                          />
                          Subscribed!
                        </>
                      ) : (
                        <>
                          Subscribe
                          <ArrowRight
                            className="h-3.5 w-3.5"
                            strokeWidth={2.5}
                          />
                        </>
                      )}
                    </span>
                  </button>
                </div>
                <p className="mt-2 text-[10px] uppercase tracking-[0.14em] font-black text-[var(--fg-muted)] opacity-60">
                  No spam · Unsubscribe anytime
                </p>
              </form>
            </div>
          </motion.div>
        )}

        {/* School contact strip */}
        {!loading && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, ease: EASE, delay: 0.1 }}
            className="relative mt-8 rounded-[2rem] bg-gradient-to-br from-[var(--card)]/85 via-[var(--card)]/70 to-amber-500/[0.03] backdrop-blur-xl border border-[var(--border)] p-6 sm:p-8 shadow-xl shadow-black/[0.03]"
          >
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-amber-500/40 to-transparent" />

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-500 to-amber-600 text-white grid place-items-center shrink-0 shadow-lg shadow-amber-500/25">
                <GraduationCap className="h-5 w-5" strokeWidth={2.5} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="text-[10px] uppercase tracking-[0.16em] font-black text-amber-600">
                    Official · EIIN {SCHOOL.eiin}
                  </span>
                  <span className="text-[10px] uppercase tracking-[0.16em] font-black text-[var(--fg-muted)] opacity-60">
                    Est. {SCHOOL.established}
                  </span>
                </div>
                <div className="font-black text-[var(--fg)] leading-tight mb-1">
                  {SCHOOL.name}
                </div>
                <div className="text-[11px] font-medium text-[var(--fg-muted)] italic">
                  {SCHOOL.motto}
                </div>
              </div>
              <div className="flex flex-wrap gap-2 sm:ml-auto">
                <a
                  href={`tel:${SCHOOL.phone.replace(/\s/g, "")}`}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[var(--bg-soft)] border border-[var(--border)] hover:border-brand-500/40 text-[var(--fg-muted)] hover:text-brand-500 text-[10px] font-black uppercase tracking-[0.14em] transition-all duration-300"
                >
                  <Phone className="h-3 w-3" strokeWidth={2.5} />
                  Call
                </a>
                <a
                  href={`mailto:${SCHOOL.email}`}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[var(--bg-soft)] border border-[var(--border)] hover:border-brand-500/40 text-[var(--fg-muted)] hover:text-brand-500 text-[10px] font-black uppercase tracking-[0.14em] transition-all duration-300"
                >
                  <Mail className="h-3 w-3" strokeWidth={2.5} />
                  Email
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </section>

      {/* ===================================================================
       *  BACK-TO-TOP FLOATING BUTTON
       * =================================================================== */}
      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            transition={{ duration: 0.3, ease: EASE }}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="fixed bottom-8 right-8 z-50 w-12 h-12 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-500/80 hover:from-brand-500 hover:to-brand-500 text-white grid place-items-center shadow-2xl shadow-brand-500/30 hover:shadow-brand-500/50 hover:-translate-y-1 transition-all duration-300 group"
            aria-label="Back to top"
          >
            <ArrowUp
              className="h-5 w-5 group-hover:-translate-y-0.5 transition-transform"
              strokeWidth={2.5}
            />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}
