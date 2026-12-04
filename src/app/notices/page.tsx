"use client";

/* Aurum Prime X page layer — premium navy, emerald, gold and cream design. */

/* ==========================================================================
 *  NETROKONA COLLECTORATE SCHOOL — NOTICES PAGE (AURUM PRIME X EDITION)
 *  ==========================================================================
 *  File: app/notices/page.tsx
 *  Institution: Netrokona Collectorate School (EIIN 138346 · est. 2016)
 *  Language: 100% English
 *  Aesthetic: Navy · Emerald · Gold · Cream
 *  Animations: Full framer-motion suite (respects prefers-reduced-motion)
 *  ========================================================================== */

import { useEffect, useState, useMemo, useCallback } from "react";
import Link from "next/link";
import { api, extractArray } from "@/lib/api";
import { demoNotices, withDemoFallback } from "@/lib/demo-content";
import { PageHeader } from "@/components/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Bell, Pin, Calendar, ArrowRight, Search, X, Filter,
  Sparkles, Inbox, Clock, TrendingUp, LayoutGrid,
  List as ListIcon, Bookmark, Share2, Tag, Flame,
  Megaphone, GraduationCap, CheckCircle2, Info,
  ChevronDown, ArrowUp, Zap, Award, Mail, Rss,
  Users, Shield, ChevronRight, Eye, Phone,
  Hash,
} from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

/* ==========================================================================
 * SECTION 1: UTILITIES
 * ========================================================================== */

function formatDate(dateInput?: string | Date | null) {
  if (!dateInput) return "Recent";
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return "Recent";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function timeAgo(dateInput?: string | Date | null) {
  if (!dateInput) return "";
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return "";
  const diff = Date.now() - d.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return formatDate(d);
}

/* ==========================================================================
 * SECTION 2: CONSTANTS
 * ========================================================================== */

const CATEGORIES = [
  { label: "All Notices", value: "all",       icon: Sparkles },
  { label: "Admission",   value: "admission", icon: GraduationCap },
  { label: "Exam",        value: "exam",      icon: CheckCircle2 },
  { label: "Event",       value: "event",     icon: Megaphone },
  { label: "Result",      value: "result",    icon: Award },
  { label: "General",     value: "general",   icon: Info },
] as const;

type SortValue = "newest" | "oldest" | "featured" | "az";

const SORT_OPTIONS: { label: string; value: SortValue }[] = [
  { label: "Newest First",          value: "newest" },
  { label: "Oldest First",          value: "oldest" },
  { label: "Featured First",        value: "featured" },
  { label: "Alphabetical (A–Z)",    value: "az" },
];

const EASE = [0.22, 1, 0.36, 1] as const;
const PAGE_SIZE = 8;

/* ==========================================================================
 * SECTION 3: MAIN COMPONENT
 * ========================================================================== */

export default function NoticesPage() {
  const prefersReducedMotion = useReducedMotion() ?? false;

  /* -------------------- State -------------------- */
  const [notices, setNotices]                 = useState<any[]>([]);
  const [loading, setLoading]                 = useState(true);
  const [refreshing, setRefreshing]           = useState(false);
  const [search, setSearch]                   = useState("");
  const [activeCategory, setActiveCategory]   = useState<string>("all");
  const [sortBy, setSortBy]                   = useState<SortValue>("newest");
  const [viewMode, setViewMode]               = useState<"list" | "grid">("list");
  const [visibleCount, setVisibleCount]       = useState(PAGE_SIZE);
  const [showBackToTop, setShowBackToTop]     = useState(false);
  const [bookmarks, setBookmarks]             = useState<Set<string>>(new Set());
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterDone, setNewsletterDone]   = useState(false);

  /* -------------------- Data Fetching -------------------- */
  const load = useCallback(async (silent = false) => {
    if (silent) setRefreshing(true);
    else setLoading(true);
    try {
      const r = await api.get<any>("/api/notices");
      setNotices(withDemoFallback(extractArray(r), demoNotices));
    } catch (err) {
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  /* -------------------- Back-to-top visibility -------------------- */
  useEffect(() => {
    const onScroll = () => setShowBackToTop(window.scrollY > 600);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* -------------------- Reset pagination on filter change -------------------- */
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [search, activeCategory, sortBy]);

  /* -------------------- Keyboard shortcut: `/` focuses search -------------------- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "/" && !["INPUT", "TEXTAREA"].includes((e.target as HTMLElement)?.tagName)) {
        e.preventDefault();
        (document.getElementById("notices-search") as HTMLInputElement | null)?.focus();
      }
      if (e.key === "Escape") {
        setSearch("");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /* -------------------- Derived: category counts -------------------- */
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: notices.length };
    notices.forEach((n) => {
      const cat = (n.category || "general").toLowerCase();
      counts[cat] = (counts[cat] || 0) + 1;
    });
    return counts;
  }, [notices]);

  /* -------------------- Derived: featured notice -------------------- */
  const featuredNotice = useMemo(() => notices.find((n) => n.featured), [notices]);

  /* -------------------- Derived: filter + sort -------------------- */
  const filteredNotices = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = notices.filter((n) => {
      const matchesCategory =
        activeCategory === "all" ||
        (n.category || "general").toLowerCase() === activeCategory;
      const matchesSearch =
        !q ||
        n.title?.toLowerCase().includes(q) ||
        n.content?.toLowerCase().includes(q) ||
        n.authorName?.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === "featured") {
        if (a.featured && !b.featured) return -1;
        if (!a.featured && b.featured) return 1;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      if (sortBy === "oldest") {
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      }
      if (sortBy === "az") {
        return (a.title || "").localeCompare(b.title || "");
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [notices, search, activeCategory, sortBy]);

  const showFeaturedHero =
    !search && activeCategory === "all" && !!featuredNotice;

  const displayNotices = useMemo(() => {
    const list = showFeaturedHero
      ? filteredNotices.filter((n) => n._id !== featuredNotice?._id)
      : filteredNotices;
    return list.slice(0, visibleCount);
  }, [filteredNotices, visibleCount, showFeaturedHero, featuredNotice]);

  const totalVisible = showFeaturedHero
    ? Math.max(0, filteredNotices.length - 1)
    : filteredNotices.length;
  const hasMore = visibleCount < totalVisible;

  /* -------------------- Derived: aggregate stats -------------------- */
  const stats = useMemo(() => {
    const latestTs = notices.reduce((acc, n) => {
      const t = new Date(n.createdAt).getTime();
      return t > acc ? t : acc;
    }, 0);
    return {
      total: notices.length,
      pinned: notices.filter((n) => n.featured).length,
      categories: new Set(
        notices.map((n) => (n.category || "general").toLowerCase())
      ).size,
      latestDate: latestTs ? new Date(latestTs) : null,
    };
  }, [notices]);

  /* -------------------- Handlers -------------------- */
  const clearFilters = () => {
    setSearch("");
    setActiveCategory("all");
    setSortBy("newest");
  };

  const hasActiveFilters =
    !!search || activeCategory !== "all" || sortBy !== "newest";

  const toggleBookmark = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setBookmarks((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const handleShare = async (n: any, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const url = `${window.location.origin}/notices/${n._id}`;
    try {
      if (typeof navigator !== "undefined" && (navigator as any).share) {
        await (navigator as any).share({
          title: n.title,
          text: (n.content || "").slice(0, 100),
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
        title="Notice Board"
        subtitle="All the latest updates, announcements, and alerts from the school administration."
        breadcrumbs={[{ label: "Notices" }]}
      />

      {/* ===================================================================
       *  STATS STRIP
       * =================================================================== */}
      <section className="premium-page-shell relative max-w-7xl mx-auto px-4 lg:px-8 pt-10 lg:pt-14">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.06 } },
          }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4"
        >
          {[
            {
              icon: Bell,
              label: "Total Notices",
              value: stats.total,
              sub: "all time",
              tone: "brand",
            },
            {
              icon: Pin,
              label: "Pinned",
              value: stats.pinned,
              sub: "highlighted",
              tone: "amber",
            },
            {
              icon: Tag,
              label: "Categories",
              value: stats.categories,
              sub: "active",
              tone: "blue",
            },
            {
              icon: Clock,
              label: "Latest",
              value: stats.latestDate ? timeAgo(stats.latestDate) : "—",
              sub: "updated",
              tone: "emerald",
            },
          ].map(({ icon: Icon, label, value, sub, tone }) => (
            <motion.div
              key={label}
              variants={{
                hidden: { opacity: 0, y: 20 },
                visible: {
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.5, ease: EASE },
                },
              }}
              className="relative group p-5 rounded-2xl bg-[var(--card)]/60 backdrop-blur-md border border-[var(--border)] hover:border-[var(--primary)]/30 hover:bg-[var(--card)]/85 transition-all duration-300 overflow-hidden"
            >
              {/* Corner glow */}
              <div
                className={`absolute -top-10 -right-10 w-28 h-28 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none ${
                  tone === "amber"
                    ? "bg-amber-500/[0.12]"
                    : tone === "blue"
                    ? "bg-blue-500/[0.10]"
                    : tone === "emerald"
                    ? "bg-emerald-500/[0.12]"
                    : "bg-brand-500/[0.12]"
                }`}
              />
              {/* Top hairline */}
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />

              <div className="relative flex items-start justify-between mb-3">
                <div
                  className={`w-9 h-9 rounded-xl grid place-items-center ring-1 ring-inset ${
                    tone === "amber"
                      ? "bg-amber-500/10 ring-amber-500/20 text-amber-600"
                      : tone === "blue"
                      ? "bg-blue-500/10 ring-blue-500/20 text-blue-600"
                      : tone === "emerald"
                      ? "bg-emerald-500/10 ring-emerald-500/20 text-emerald-600"
                      : "bg-brand-500/10 ring-brand-500/20 text-brand-500"
                  }`}
                >
                  <Icon className="h-4 w-4" strokeWidth={2.5} />
                </div>
                <Sparkles className="h-3.5 w-3.5 text-[var(--fg-muted)] opacity-0 group-hover:opacity-60 group-hover:rotate-12 transition-all duration-500" />
              </div>

              <div className="relative">
                <div className="text-2xl sm:text-3xl font-black tracking-tight leading-none mb-1 tabular-nums">
                  {value}
                </div>
                <div className="text-[10px] uppercase tracking-[0.16em] font-black text-[var(--fg-muted)]">
                  {label}
                  <span className="opacity-60 font-semibold ml-1 normal-case tracking-normal">
                    · {sub}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* ===================================================================
       *  MAIN SECTION
       * =================================================================== */}
      <section className="premium-page-shell relative max-w-7xl mx-auto px-4 lg:px-8 py-10 lg:py-16 overflow-hidden">
        {/* Ambient background */}
        <div className="absolute inset-0 -z-20 pointer-events-none">
          <div className="absolute top-0 -right-24 w-[600px] h-[600px] bg-brand-500/[0.07] rounded-full blur-[120px]" />
          <div className="absolute top-1/3 -left-24 w-[480px] h-[480px] bg-blue-500/[0.04] rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-1/3 w-[520px] h-[520px] bg-amber-500/[0.04] rounded-full blur-3xl" />
        </div>

        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12">
          {/* ============================================================
           *  LEFT SIDEBAR
           * ============================================================ */}
          <aside className="lg:col-span-4 xl:col-span-3">
            <div className="sticky top-32 space-y-5">
              {/* Search Box */}
              <div className="relative group">
                <div className="absolute inset-0 -m-1 rounded-xl bg-gradient-to-r from-brand-500/15 via-transparent to-blue-500/15 opacity-0 group-focus-within:opacity-100 blur-md transition-opacity duration-500 pointer-events-none" />
                <div className="relative">
                  <Search
                    className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--fg-muted)] group-focus-within:text-[var(--primary)] transition-colors duration-300 z-10"
                    strokeWidth={2.5}
                  />
                  <Input
                    id="notices-search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search notices…"
                    className="relative pl-11 pr-16 h-12 rounded-xl bg-[var(--card)]/80 backdrop-blur-md border-[var(--border)] hover:border-[var(--primary)]/30 focus:border-[var(--primary)]/50 focus:ring-2 focus:ring-brand-500/10 shadow-sm hover:shadow-md focus:shadow-lg transition-all duration-300 font-medium"
                  />
                  {search && (
                    <button
                      onClick={() => setSearch("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-lg bg-[var(--bg-soft)] hover:bg-brand-500/10 grid place-items-center transition-colors"
                      aria-label="Clear search"
                    >
                      <X className="h-3.5 w-3.5 text-[var(--fg-muted)] hover:text-brand-500" strokeWidth={2.5} />
                    </button>
                  )}
                  {!search && (
                    <kbd className="absolute right-3 top-1/2 -translate-y-1/2 hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-[var(--bg-soft)] border border-[var(--border)] text-[10px] font-mono text-[var(--fg-muted)] opacity-60 pointer-events-none">
                      /
                    </kbd>
                  )}
                </div>
              </div>

              {/* Category Filter Card */}
              <Card className="relative p-6 bg-[var(--card)]/70 backdrop-blur-xl border-[var(--border)] shadow-2xl shadow-black/[0.04] overflow-hidden rounded-[2rem]">
                <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent pointer-events-none" />
                <div className="absolute -top-12 -right-12 w-32 h-32 bg-brand-500/[0.06] rounded-full blur-2xl pointer-events-none" />

                <h3 className="relative font-bold mb-5 flex items-center justify-between gap-2.5 text-base tracking-tight">
                  <span className="flex items-center gap-2.5">
                    <div className="relative w-8 h-8 rounded-lg bg-brand-500/10 ring-1 ring-brand-500/20 text-brand-500 grid place-items-center">
                      <div className="absolute inset-0 rounded-lg bg-gradient-to-br from-white/[0.08] to-transparent pointer-events-none" />
                      <Filter className="h-4 w-4 relative" strokeWidth={2.5} />
                    </div>
                    Categories
                  </span>
                  {hasActiveFilters && (
                    <button
                      onClick={clearFilters}
                      className="text-[10px] uppercase tracking-[0.14em] font-black text-[var(--fg-muted)] hover:text-[var(--primary)] transition-colors"
                    >
                      Reset
                    </button>
                  )}
                </h3>

                <div className="relative space-y-1.5">
                  {CATEGORIES.map((cat) => {
                    const isActive = activeCategory === cat.value;
                    const count = categoryCounts[cat.value] ?? 0;
                    const Icon = cat.icon;
                    return (
                      <button
                        key={cat.value}
                        onClick={() => setActiveCategory(cat.value)}
                        className={`relative w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-[11px] uppercase tracking-[0.14em] font-black transition-all duration-300 overflow-hidden ${
                          isActive
                            ? "bg-[var(--primary)] text-white shadow-lg shadow-[var(--primary)]/25 ring-1 ring-inset ring-white/20"
                            : "hover:bg-[var(--bg-soft)]/80 text-[var(--fg-muted)] hover:text-[var(--fg)] hover:translate-x-0.5"
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="notices-category-active"
                            className="pointer-events-none absolute inset-0 -m-0.5 rounded-xl bg-[var(--primary)] -z-10"
                            transition={{ type: "spring", stiffness: 500, damping: 40 }}
                          />
                        )}
                        <span className="relative flex items-center gap-2.5 min-w-0">
                          <Icon
                            className={`h-3.5 w-3.5 shrink-0 ${
                              isActive ? "text-white" : "opacity-70"
                            }`}
                            strokeWidth={2.5}
                          />
                          <span className="truncate">{cat.label}</span>
                        </span>
                        <span
                          className={`relative shrink-0 text-[10px] font-mono tabular-nums px-1.5 py-0.5 rounded-md ${
                            isActive
                              ? "bg-white/20 text-white"
                              : "bg-[var(--bg-soft)] text-[var(--fg-muted)]"
                          }`}
                        >
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </Card>

              {/* Sort Dropdown */}
              <Card className="relative p-5 bg-[var(--card)]/70 backdrop-blur-xl border-[var(--border)] shadow-xl shadow-black/[0.03] rounded-[1.5rem] overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent pointer-events-none" />

                <label className="relative flex items-center gap-2 text-[10px] uppercase tracking-[0.16em] font-black text-[var(--fg-muted)] mb-2.5">
                  <TrendingUp className="h-3.5 w-3.5 text-[var(--primary)]" strokeWidth={2.5} />
                  Sort Notices
                </label>
                <div className="relative">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortValue)}
                    className="appearance-none w-full h-11 pl-4 pr-10 rounded-xl bg-[var(--bg-soft)]/80 border border-[var(--border)] hover:border-[var(--primary)]/40 focus:border-[var(--primary)]/60 focus:ring-2 focus:ring-brand-500/10 outline-none font-semibold text-sm cursor-pointer transition-all duration-200"
                  >
                    {SORT_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 pointer-events-none text-[var(--fg-muted)]"
                    strokeWidth={2.5}
                  />
                </div>
              </Card>

              {/* School Contact / Help card */}
              <Card className="relative p-5 bg-gradient-to-br from-[var(--card)]/80 via-[var(--card)]/60 to-brand-500/[0.03] backdrop-blur-xl border-[var(--border)] shadow-xl shadow-black/[0.03] rounded-[1.5rem] overflow-hidden">
                <div className="absolute -top-12 -right-12 w-32 h-32 bg-amber-500/[0.08] rounded-full blur-2xl pointer-events-none" />

                <div className="relative flex items-center gap-2.5 mb-3">
                  <div className="w-8 h-8 rounded-lg bg-amber-500/10 ring-1 ring-amber-500/20 text-amber-600 grid place-items-center">
                    <Shield className="h-4 w-4" strokeWidth={2.5} />
                  </div>
                  <div className="text-[10px] uppercase tracking-[0.16em] font-black text-[var(--fg-muted)]">
                    Official Channel
                  </div>
                </div>

                <div className="relative space-y-2 text-[12.5px] leading-relaxed">
                  <div className="font-bold text-[var(--fg)]">
                    Netrokona Collectorate School
                  </div>
                  <div className="text-[var(--fg-muted)] font-medium">
                    EIIN 138346 · Est. 2016
                  </div>
                  <div className="pt-2 border-t border-[var(--border)] space-y-1.5">
                    <a
                      href="tel:+8801793716822"
                      className="flex items-center gap-2 text-[var(--fg-muted)] hover:text-[var(--primary)] transition-colors font-medium"
                    >
                      <Phone className="h-3 w-3 shrink-0" strokeWidth={2.5} />
                      +880 1793-716822
                    </a>
                    <a
                      href="mailto:netrakonacollectorate2016@gmail.com"
                      className="flex items-center gap-2 text-[var(--fg-muted)] hover:text-[var(--primary)] transition-colors font-medium break-all"
                    >
                      <Mail className="h-3 w-3 shrink-0" strokeWidth={2.5} />
                      <span className="truncate">netrakonacollectorate2016@gmail.com</span>
                    </a>
                  </div>
                </div>
              </Card>
            </div>
          </aside>

          {/* ============================================================
           *  RIGHT CONTENT
           * ============================================================ */}
          <div className="lg:col-span-8 xl:col-span-9">
            {loading ? (
              /* ---------- LOADING SKELETON ---------- */
              <div className="space-y-4">
                {/* Featured skeleton */}
                <div className="relative rounded-[2.5rem] border border-[var(--border)] bg-[var(--card)]/40 backdrop-blur-md p-8 sm:p-10 overflow-hidden">
                  <div className="flex items-center gap-3 mb-5">
                    <Skeleton className="h-8 w-8 rounded-xl" />
                    <Skeleton className="h-4 w-28 rounded-full" />
                  </div>
                  <Skeleton className="h-9 w-3/4 rounded-lg mb-3" />
                  <Skeleton className="h-4 w-full rounded mb-2" />
                  <Skeleton className="h-4 w-5/6 rounded mb-6" />
                  <div className="flex gap-3">
                    <Skeleton className="h-10 w-32 rounded-xl" />
                    <Skeleton className="h-10 w-28 rounded-xl" />
                  </div>
                </div>
                {/* List skeletons */}
                {Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={i}
                    className="relative rounded-[2rem] border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md p-6 sm:p-8 overflow-hidden"
                  >
                    <div className="flex flex-col sm:flex-row items-start gap-5 sm:gap-6">
                      <Skeleton className="shrink-0 w-14 h-14 rounded-2xl" />
                      <div className="flex-1 space-y-3 w-full">
                        <Skeleton className="h-5 w-24 rounded-full" />
                        <Skeleton className="h-7 w-3/4 rounded-lg" />
                        <div className="space-y-2 pt-1">
                          <Skeleton className="h-4 w-full rounded" />
                          <Skeleton className="h-4 w-11/12 rounded" />
                        </div>
                        <div className="flex items-center justify-between pt-4 border-t border-[var(--border)] mt-2">
                          <Skeleton className="h-7 w-32 rounded-lg" />
                          <Skeleton className="h-5 w-32 rounded" />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <>
                {/* ============================================
                 *  FEATURED HERO CARD
                 * ============================================ */}
                {showFeaturedHero && featuredNotice && (
                  <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, ease: EASE }}
                    className="relative mb-8 group"
                  >
                    {/* Aura */}
                    <div className="absolute -inset-1 rounded-[2.5rem] bg-gradient-to-br from-amber-500/20 via-brand-500/10 to-transparent opacity-50 group-hover:opacity-100 blur-md transition-opacity duration-700 -z-10 pointer-events-none" />

                    <Link href={`/notices/${featuredNotice._id}`}>
                      <Card className="relative overflow-hidden rounded-[2.5rem] p-7 sm:p-10 lg:p-12 bg-gradient-to-br from-[var(--card)] via-[var(--card)] to-amber-500/[0.04] border-2 border-amber-500/20 hover:border-amber-500/40 transition-all duration-500 shadow-2xl shadow-amber-500/[0.06] hover:shadow-amber-500/[0.12] hover:-translate-y-1">
                        {/* Top hairline */}
                        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-amber-500/70 to-transparent" />
                        {/* Corner glow */}
                        <div className="absolute -top-24 -right-24 w-64 h-64 bg-amber-500/[0.10] rounded-full blur-3xl pointer-events-none group-hover:bg-amber-500/[0.16] transition-colors duration-700" />
                        <div className="absolute -bottom-20 -left-20 w-48 h-48 bg-brand-500/[0.06] rounded-full blur-3xl pointer-events-none" />

                        {/* Ghost sparkles */}
                        {!prefersReducedMotion && (
                          <>
                            {[0, 1, 2, 3, 4].map((i) => (
                              <motion.span
                                key={i}
                                className="absolute w-1 h-1 rounded-full bg-amber-500 pointer-events-none"
                                style={{
                                  left: `${15 + i * 18}%`,
                                  top: `${10 + (i % 3) * 25}%`,
                                  boxShadow: "0 0 8px rgb(201 162 39)",
                                }}
                                animate={{
                                  y: [0, -20, 0],
                                  opacity: [0, 0.8, 0],
                                  scale: [0.5, 1, 0.5],
                                }}
                                transition={{
                                  duration: 4 + i * 0.6,
                                  repeat: Infinity,
                                  delay: i * 0.8,
                                  ease: "easeInOut",
                                }}
                              />
                            ))}
                          </>
                        )}

                        <div className="relative flex flex-col lg:flex-row lg:items-center gap-6 lg:gap-10">
                          {/* Pin medallion */}
                          <div className="relative shrink-0">
                            <div className="absolute inset-0 -m-3 bg-amber-500/20 rounded-full blur-2xl" />
                            <div className="relative w-20 h-20 lg:w-24 lg:h-24 rounded-3xl bg-gradient-to-br from-amber-500 to-amber-600 text-white grid place-items-center shadow-xl shadow-amber-500/30 ring-2 ring-white/20 group-hover:scale-105 group-hover:-rotate-3 transition-transform duration-500">
                              <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-white/30 via-transparent to-transparent pointer-events-none" />
                              <Pin className="h-9 w-9 lg:h-11 lg:w-11 relative" strokeWidth={2.5} />
                            </div>
                            <motion.div
                              className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-[var(--bg)] border-2 border-amber-500 grid place-items-center shadow-md"
                              animate={prefersReducedMotion ? {} : { rotate: [0, 10, -10, 0] }}
                              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                            >
                              <Sparkles className="h-3 w-3 text-amber-500" strokeWidth={2.5} />
                            </motion.div>
                          </div>

                          {/* Content */}
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2 mb-3">
                              <Badge className="px-3 py-1 text-[10px] font-black uppercase tracking-[0.16em] rounded-full bg-amber-500 text-white ring-1 ring-inset ring-white/30 shadow-sm">
                                <Flame className="h-3 w-3 mr-1" strokeWidth={2.5} />
                                Pinned Notice
                              </Badge>
                              <Badge
                                variant="secondary"
                                className="px-3 py-1 text-[10px] font-black uppercase tracking-[0.16em] rounded-full ring-1 ring-inset ring-[var(--border)]"
                              >
                                {featuredNotice.category || "General"}
                              </Badge>
                              <span className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] font-black text-[var(--fg-muted)]">
                                <Clock className="h-3 w-3" strokeWidth={2.5} />
                                {timeAgo(featuredNotice.createdAt)}
                              </span>
                            </div>

                            <h2 className="font-black text-2xl sm:text-3xl lg:text-[2rem] leading-tight tracking-tight mb-3 group-hover:text-amber-600 transition-colors duration-300 line-clamp-2">
                              {featuredNotice.title}
                            </h2>

                            <p className="text-[var(--fg-muted)] text-sm sm:text-[15px] leading-relaxed mb-5 font-medium line-clamp-3">
                              {featuredNotice.content}
                            </p>

                            <div className="flex flex-wrap items-center gap-3">
                              <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs uppercase tracking-[0.14em] font-black shadow-lg shadow-amber-500/25 transition-all duration-300 group-hover:gap-3">
                                Read Full Notice
                                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" strokeWidth={2.5} />
                              </span>
                              <span className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] font-black text-[var(--fg-muted)]">
                                <Calendar className="h-3.5 w-3.5 text-[var(--primary)]" strokeWidth={2.5} />
                                {formatDate(featuredNotice.createdAt)}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Bottom hairline */}
                        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-amber-500/40 to-transparent" />
                      </Card>
                    </Link>
                  </motion.div>
                )}

                {/* ============================================
                 *  RESULTS BAR
                 * ============================================ */}
                <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                  <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] font-black text-[var(--fg-muted)]">
                    <Hash className="h-3.5 w-3.5 text-[var(--primary)]" strokeWidth={2.5} />
                    <span>
                      Showing{" "}
                      <span className="text-[var(--fg)] tabular-nums">
                        {totalVisible === 0 ? 0 : Math.min(displayNotices.length, totalVisible)}
                      </span>{" "}
                      of{" "}
                      <span className="text-[var(--fg)] tabular-nums">
                        {totalVisible}
                      </span>{" "}
                      notice{totalVisible === 1 ? "" : "s"}
                    </span>
                    {hasActiveFilters && (
                      <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-brand-500/10 text-brand-500 normal-case tracking-normal font-bold text-[10px]">
                        <Filter className="h-2.5 w-2.5" strokeWidth={2.5} />
                        Filtered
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
                      <Zap
                        className={`h-3 w-3 ${refreshing ? "animate-spin" : ""}`}
                        strokeWidth={2.5}
                      />
                      {refreshing ? "Syncing" : "Refresh"}
                    </button>

                    {/* View toggle */}
                    <div className="inline-flex items-center gap-0.5 p-0.5 rounded-lg bg-[var(--card)]/70 backdrop-blur-md border border-[var(--border)]">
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
                    </div>
                  </div>
                </div>

                {/* ============================================
                 *  EMPTY STATE
                 * ============================================ */}
                {filteredNotices.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, ease: EASE }}
                    className="relative py-24 text-center border border-dashed border-[var(--border)] rounded-[2.5rem] bg-[var(--card)]/40 backdrop-blur-md flex flex-col items-center overflow-hidden"
                  >
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-brand-500/[0.06] rounded-full blur-3xl pointer-events-none" />

                    <div className="relative mb-6">
                      <div className="absolute inset-0 -m-3 bg-brand-500/10 rounded-full blur-2xl" />
                      <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-brand-500/15 to-transparent ring-1 ring-brand-500/20 grid place-items-center">
                        <div className="w-16 h-16 rounded-full bg-[var(--bg-soft)] ring-1 ring-[var(--border)] grid place-items-center">
                          <Inbox
                            className="h-8 w-8 text-[var(--fg-muted)] opacity-60"
                            strokeWidth={2.5}
                          />
                        </div>
                      </div>
                    </div>

                    <h3 className="text-2xl font-black mb-2 tracking-tight">
                      No notices found
                    </h3>
                    <p className="text-sm text-[var(--fg-muted)] max-w-sm mx-auto mb-6 font-medium leading-relaxed">
                      {search
                        ? `We couldn't find any notices matching "${search}".`
                        : "There are no notices in this category yet. Check back soon."}
                    </p>

                    <div className="flex flex-wrap items-center justify-center gap-2 mb-4">
                      <span className="text-[10px] uppercase tracking-[0.14em] font-black text-[var(--fg-muted)]">
                        Try:
                      </span>
                      {["Admission", "Exam", "Event"].map((s) => (
                        <button
                          key={s}
                          onClick={() => {
                            setActiveCategory(s.toLowerCase());
                            setSearch("");
                          }}
                          className="px-2.5 py-1 rounded-md bg-brand-500/10 hover:bg-brand-500/20 text-brand-500 text-[10px] uppercase tracking-[0.14em] font-black transition-colors"
                        >
                          {s}
                        </button>
                      ))}
                    </div>

                    <button
                      onClick={clearFilters}
                      className="text-[var(--primary)] text-xs font-black uppercase tracking-[0.16em] hover:underline underline-offset-4 decoration-2 transition-colors"
                    >
                      Clear all filters
                    </button>
                  </motion.div>
                ) : (
                  /* ============================================
                   *  NOTICE LIST / GRID
                   * ============================================ */
                  <div
                    className={
                      viewMode === "grid"
                        ? "grid grid-cols-1 md:grid-cols-2 gap-4"
                        : "space-y-4"
                    }
                  >
                    <AnimatePresence mode="popLayout">
                      {displayNotices.map((n, i) => (
                        <motion.div
                          key={n._id}
                          layout
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.96 }}
                          transition={{
                            delay: Math.min(i * 0.04, 0.4),
                            duration: 0.5,
                            ease: EASE,
                          }}
                          className="relative group"
                        >
                          {/* Outer hover aura */}
                          <div className="absolute -inset-1 rounded-[2rem] bg-gradient-to-br from-brand-500/[0.1] via-transparent to-blue-500/[0.06] opacity-0 group-hover:opacity-100 blur-md transition-opacity duration-500 -z-10 pointer-events-none" />

                          <Link href={`/notices/${n._id}`}>
                            <Card
                              className={`relative rounded-[2rem] border border-[var(--border)] hover:border-[var(--primary)]/40 hover:shadow-2xl hover:shadow-black/[0.06] hover:-translate-y-0.5 transition-all duration-500 group/card overflow-hidden bg-[var(--card)]/70 backdrop-blur-md ${
                                viewMode === "grid"
                                  ? "p-6 h-full"
                                  : "p-6 sm:p-8"
                              }`}
                            >
                              {/* Top hairline */}
                              <div
                                className={`absolute top-0 left-0 right-0 h-px transition-opacity duration-500 ${
                                  n.featured
                                    ? "bg-gradient-to-r from-transparent via-amber-500/70 to-transparent"
                                    : "bg-gradient-to-r from-transparent via-white/[0.08] to-transparent"
                                }`}
                              />

                              {/* Corner glow (featured) */}
                              {n.featured && (
                                <div className="absolute -top-16 -right-16 w-40 h-40 bg-amber-500/[0.10] rounded-full blur-2xl pointer-events-none" />
                              )}

                              {/* Ghost number */}
                              <div className="absolute top-3 right-6 text-[80px] font-black leading-none text-[var(--fg)]/[0.025] select-none pointer-events-none tracking-tighter group-hover/card:text-[var(--fg)]/[0.04] transition-colors duration-500">
                                {String(i + 1).padStart(2, "0")}
                              </div>

                              <div
                                className={`relative flex items-start gap-5 ${
                                  viewMode === "grid" ? "flex-col" : "flex-col sm:flex-row sm:gap-6"
                                }`}
                              >
                                {/* Icon */}
                                <div
                                  className={`relative shrink-0 w-14 h-14 rounded-2xl grid place-items-center transition-all duration-500 group-hover/card:scale-110 group-hover/card:-rotate-3 ${
                                    n.featured
                                      ? "bg-gradient-to-br from-amber-500 to-amber-600 text-white shadow-lg shadow-amber-500/30 ring-1 ring-white/20"
                                      : "bg-[var(--bg-soft)]/80 text-[var(--primary)] ring-1 ring-inset ring-[var(--border)] group-hover/card:bg-brand-500/10 group-hover/card:ring-brand-500/20"
                                  }`}
                                >
                                  {n.featured && (
                                    <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/20 via-transparent to-transparent pointer-events-none" />
                                  )}
                                  {n.featured ? (
                                    <Pin className="h-6 w-6 relative" strokeWidth={2.5} />
                                  ) : (
                                    <Bell className="h-6 w-6 relative" strokeWidth={2.5} />
                                  )}
                                </div>

                                {/* Content */}
                                <div className="flex-1 min-w-0 w-full">
                                  {/* Badges row */}
                                  <div className="relative flex flex-wrap items-center gap-2 mb-3">
                                    <Badge
                                      variant={n.featured ? "warning" : "secondary"}
                                      className={`px-3 py-1 text-[10px] font-black uppercase tracking-[0.16em] rounded-full ring-1 ring-inset shadow-sm ${
                                        n.featured
                                          ? "ring-white/20 shadow-amber-500/20"
                                          : "ring-[var(--border)] shadow-black/[0.02]"
                                      }`}
                                    >
                                      {n.featured ? (
                                        <>
                                          <Flame className="h-3 w-3 mr-1" strokeWidth={2.5} />
                                          Pinned
                                        </>
                                      ) : (
                                        n.category || "General"
                                      )}
                                    </Badge>
                                    {n.authorName && (
                                      <span className="flex items-center gap-1 text-[10px] uppercase tracking-[0.14em] font-black text-[var(--fg-muted)] opacity-70">
                                        <Users className="h-2.5 w-2.5" strokeWidth={2.5} />
                                        {n.authorName}
                                      </span>
                                    )}
                                  </div>

                                  {/* Title */}
                                  <h3
                                    className={`relative font-black mb-2 group-hover/card:text-[var(--primary)] transition-colors duration-300 leading-snug tracking-tight ${
                                      viewMode === "grid"
                                        ? "text-base sm:text-lg line-clamp-2"
                                        : "text-xl sm:text-2xl line-clamp-2"
                                    }`}
                                  >
                                    {n.title}
                                  </h3>

                                  {/* Excerpt */}
                                  <p
                                    className={`relative text-[var(--fg-muted)] text-sm leading-relaxed font-medium mb-5 ${
                                      viewMode === "grid"
                                        ? "line-clamp-3"
                                        : "sm:text-[15px] line-clamp-2 mb-6"
                                    }`}
                                  >
                                    {n.content}
                                  </p>

                                  {/* Footer */}
                                  <div className="relative flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[var(--border)]">
                                    {/* Date chip */}
                                    <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] font-black text-[var(--fg-muted)] bg-[var(--bg-soft)]/80 backdrop-blur-md px-2.5 py-1.5 rounded-lg ring-1 ring-inset ring-[var(--border)]">
                                      <Calendar className="h-3 w-3 text-[var(--primary)]" strokeWidth={2.5} />
                                      {formatDate(n.createdAt)}
                                    </span>

                                    {/* Actions */}
                                    <div className="flex items-center gap-1">
                                      <button
                                        onClick={(e) => toggleBookmark(n._id, e)}
                                        className={`h-7 w-7 rounded-lg grid place-items-center transition-all duration-200 ${
                                          bookmarks.has(n._id)
                                            ? "text-amber-500 bg-amber-500/10"
                                            : "text-[var(--fg-muted)] hover:text-amber-500 hover:bg-amber-500/10"
                                        }`}
                                        aria-label="Bookmark notice"
                                      >
                                        <Bookmark
                                          className="h-3.5 w-3.5"
                                          strokeWidth={2.5}
                                          fill={bookmarks.has(n._id) ? "currentColor" : "none"}
                                        />
                                      </button>
                                      <button
                                        onClick={(e) => handleShare(n, e)}
                                        className="h-7 w-7 rounded-lg grid place-items-center text-[var(--fg-muted)] hover:text-[var(--primary)] hover:bg-brand-500/10 transition-all duration-200"
                                        aria-label="Share notice"
                                      >
                                        <Share2 className="h-3.5 w-3.5" strokeWidth={2.5} />
                                      </button>
                                      <span className="flex items-center gap-1.5 ml-1 text-[10px] uppercase tracking-[0.14em] font-black text-[var(--primary)] transition-transform duration-300 group-hover/card:translate-x-0.5">
                                        {viewMode === "grid" ? "Read" : "Read More"}
                                        <ArrowRight className="h-3 w-3" strokeWidth={2.5} />
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </div>

                              {/* Animated bottom accent */}
                              <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand-500/0 to-transparent group-hover/card:via-brand-500/50 transition-all duration-500" />
                            </Card>
                          </Link>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                )}

                {/* ============================================
                 *  LOAD MORE
                 * ============================================ */}
                {hasMore && (
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2, duration: 0.4, ease: EASE }}
                    className="mt-8 flex flex-col items-center gap-3"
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

                {/* ============================================
                 *  NEWSLETTER CTA
                 * ============================================ */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.6, ease: EASE }}
                  className="relative mt-12 rounded-[2.5rem] overflow-hidden bg-gradient-to-br from-[var(--card)]/90 via-[var(--card)]/70 to-brand-500/[0.04] backdrop-blur-xl border border-[var(--border)] shadow-2xl shadow-black/[0.04] p-8 sm:p-10 lg:p-12"
                >
                  {/* Decorations */}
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
                          Stay in the loop
                        </span>
                      </div>
                      <h3 className="text-2xl sm:text-3xl font-black tracking-tight mb-2 leading-tight">
                        Never miss a{" "}
                        <span className="bg-gradient-to-r from-amber-500 to-brand-500 bg-clip-text text-transparent">
                          critical update
                        </span>
                        .
                      </h3>
                      <p className="text-sm text-[var(--fg-muted)] font-medium leading-relaxed max-w-lg">
                        Get the latest admissions, exam schedules, results, and events from Netrokona Collectorate School delivered straight to your inbox.
                      </p>
                    </div>

                    <form
                      onSubmit={handleNewsletter}
                      className="w-full lg:w-auto lg:min-w-[340px]"
                    >
                      <div className="relative flex flex-col sm:flex-row gap-2">
                        <div className="relative flex-1">
                          <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--fg-muted)] pointer-events-none" strokeWidth={2.5} />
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
                                <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={2.5} />
                                Subscribed!
                              </>
                            ) : (
                              <>
                                Subscribe
                                <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.5} />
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
              </>
            )}
          </div>
        </div>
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
            <ArrowUp className="h-5 w-5 group-hover:-translate-y-0.5 transition-transform" strokeWidth={2.5} />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}
