"use client";

/* Aurum Prime X page layer — premium navy, emerald, gold and cream design. */

import { useEffect, useMemo, useRef, useState } from "react";
import {
  motion,
  AnimatePresence,
  useInView,
  useScroll,
  useSpring,
} from "framer-motion";
import { PageHeader } from "@/components/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Trophy,
  Award,
  Medal,
  Star,
  Users,
  BookOpen,
  GraduationCap,
  TrendingUp,
  Loader2,
  CalendarDays,
  Sparkles,
  Frown,
  Search,
  X,
  RefreshCw,
  LayoutGrid,
  List,
  ChevronDown,
  Quote,
  Crown,
  Zap,
  Compass,
  Flame,
  ArrowRight,
  ArrowUpRight,
  UserCheck,
  Building2,
  Calendar,
  ShieldCheck,
  Filter,
  Check,
} from "lucide-react";
import { api, extractArray } from "@/lib/api";
import { demoAchievements, withDemoFallback } from "@/lib/demo-content";

/* -------------------------------------------------------------------------- */
/*                                   TYPES                                    */
/* -------------------------------------------------------------------------- */

type Achievement = {
  _id: string;
  title: string;
  description?: string;
  year?: string;
  image?: string | null;
  createdAt?: string | Date;
};

/* -------------------------------------------------------------------------- */
/*                                CONSTANTS                                   */
/* -------------------------------------------------------------------------- */

const EASE = [0.22, 1, 0.36, 1] as const;

const SCHOOL = {
  name: "Netrokona Collectorate School",
  shortName: "NCS",
  established: 2016,
  eiin: "138346",
};

// Honest milestones for NCS (school founded 2016).
const MILESTONES = [
  {
    value: SCHOOL.established,
    suffix: "",
    label: "Year Founded",
    sub: "Serving Netrokona since",
    icon: Calendar,
    color: "text-amber-500",
    bg: "bg-amber-500/10",
    ring: "ring-amber-500/25",
    glow: "from-amber-500/25",
    animate: false,
  },
  {
    value: 600,
    suffix: "+",
    label: "Students Enrolled",
    sub: "Thriving learners",
    icon: Users,
    color: "text-blue-500",
    bg: "bg-blue-500/10",
    ring: "ring-blue-500/25",
    glow: "from-blue-500/25",
    animate: true,
  },
  {
    value: 19,
    suffix: "",
    label: "Dedicated Teachers",
    sub: "Expert faculty",
    icon: UserCheck,
    color: "text-emerald-500",
    bg: "bg-emerald-500/10",
    ring: "ring-emerald-500/25",
    glow: "from-emerald-500/25",
    animate: true,
  },
  {
    value: 14,
    suffix: "",
    label: "Active Classrooms",
    sub: "Where learning lives",
    icon: Building2,
    color: "text-rose-500",
    bg: "bg-rose-500/10",
    ring: "ring-rose-500/25",
    glow: "from-rose-500/25",
    animate: true,
  },
];

// Cycle fallback icons so image-less cards still look intentional.
const FALLBACK_ICONS = [Trophy, Award, Medal, GraduationCap, BookOpen];

/* -------------------------------------------------------------------------- */
/*                                  HELPERS                                   */
/* -------------------------------------------------------------------------- */

function getYear(a: Achievement): string {
  const fallbackYear = a.createdAt
    ? String(new Date(a.createdAt).getFullYear())
    : String(new Date().getFullYear());
  return (a.year || fallbackYear).trim() || fallbackYear;
}

/* -------------------------------------------------------------------------- */
/*                             ANIMATED COUNTER                               */
/* -------------------------------------------------------------------------- */

function Counter({
  to,
  suffix = "",
  duration = 1800,
  animate = true,
}: {
  to: number;
  suffix?: string;
  duration?: number;
  animate?: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const [count, setCount] = useState(animate ? 0 : to);

  useEffect(() => {
    if (!animate || !inView) return;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setCount(Math.floor(eased * to));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [animate, inView, to, duration]);

  return (
    <span ref={ref} className="tabular-nums">
      {count}
      {suffix}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/*                                  PAGE                                      */
/* -------------------------------------------------------------------------- */

export default function AchievementsPage() {
  /* ---------------------------- data state ---------------------------- */
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /* ---------------------------- ui state ------------------------------ */
  const [query, setQuery] = useState("");
  const [activeYear, setActiveYear] = useState<string>("all");
  const [sort, setSort] = useState<"newest" | "oldest" | "az">("newest");
  const [view, setView] = useState<"timeline" | "grid">("timeline");

  /* ---------------------------- scroll progress ----------------------- */
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 24,
    restDelta: 0.001,
  });

  /* ---------------------------- data fetch ---------------------------- */
  useEffect(() => {
    let cancelled = false;

    (async () => {
      setLoading(true);
      setError(null);
      try {
        const result = await api.get<Achievement[]>("/api/achievements");
        if (cancelled) return;
        setAchievements(withDemoFallback(extractArray<Achievement>(result), demoAchievements));
      } catch (e) {
        if (cancelled) return;
        setError(
          e instanceof Error ? e.message : "Could not load achievements."
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  /* ---------------------------- years available ----------------------- */
  const years = useMemo(() => {
    const set = new Set<string>();
    achievements.forEach((a) => set.add(getYear(a)));
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [achievements]);

  /* ---------------------------- featured ------------------------------ */
  // Only feature when we have several achievements and no active filter.
  const filtersActive =
    query.trim().length > 0 || activeYear !== "all";

  const featured = useMemo(() => {
    if (achievements.length < 2 || filtersActive) return null;
    const withImage = achievements.find((a) => a.image);
    return withImage || achievements[0];
  }, [achievements, filtersActive]);

  /* ---------------------------- filtered ------------------------------ */
  const filtered = useMemo(() => {
    const base = featured
      ? achievements.filter((a) => a._id !== featured._id)
      : achievements;

    let list = [...base];

    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          (a.description || "").toLowerCase().includes(q)
      );
    }

    if (activeYear !== "all") {
      list = list.filter((a) => getYear(a) === activeYear);
    }

    return list;
  }, [achievements, featured, query, activeYear]);

  /* ---------------------------- grouped ------------------------------- */
  const grouped = useMemo(() => {
    const map = new Map<string, Achievement[]>();

    for (const a of filtered) {
      const year = getYear(a);
      if (!map.has(year)) map.set(year, []);
      map.get(year)!.push(a);
    }

    // sort within each year
    const cmp = (x: Achievement, y: Achievement) => {
      if (sort === "az") return x.title.localeCompare(y.title);
      const tx = x.createdAt ? new Date(x.createdAt).getTime() : 0;
      const ty = y.createdAt ? new Date(y.createdAt).getTime() : 0;
      return sort === "newest" ? ty - tx : tx - ty;
    };
    map.forEach((list) => list.sort(cmp));

    return Array.from(map.entries()).sort(([a], [b]) => b.localeCompare(a));
  }, [filtered, sort]);

  /* ---------------------------- counts -------------------------------- */
  const countsByYear = useMemo(() => {
    const m: Record<string, number> = {};
    achievements.forEach((a) => {
      const y = getYear(a);
      m[y] = (m[y] || 0) + 1;
    });
    return m;
  }, [achievements]);

  /* ---------------------------- handlers ------------------------------ */
  const resetFilters = () => {
    setQuery("");
    setActiveYear("all");
    setSort("newest");
  };

  const retry = () => {
    setLoading(true);
    setError(null);
    (async () => {
      try {
        const result = await api.get<Achievement[]>("/api/achievements");
        setAchievements(withDemoFallback(extractArray<Achievement>(result), demoAchievements));
      } catch (e) {
        setError(
          e instanceof Error ? e.message : "Could not load achievements."
        );
      } finally {
        setLoading(false);
      }
    })();
  };

  const jumpToYear = (year: string) => {
    const el = document.getElementById(`year-${year}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    setActiveYear(year === activeYear ? "all" : year);
  };

  /* ---------------------------- render -------------------------------- */
  return (
    <>
      {/* Page scroll progress bar */}
      <motion.div
        style={{ scaleX: progress }}
        className="fixed top-0 left-0 right-0 h-[3px] origin-left z-[60] bg-gradient-to-r from-brand-500 via-amber-500 to-brand-500 shadow-[0_0_12px_rgba(0,0,0,0.15)]"
      />

      <PageHeader
        title="Achievements"
        subtitle={`Celebrating milestones, recognitions, and proud moments at ${SCHOOL.name} since ${SCHOOL.established}.`}
        breadcrumbs={[{ label: "Achievements" }]}
      />

      <section className="relative max-w-6xl mx-auto px-4 lg:px-8 py-16 lg:py-24 overflow-hidden">
        {/* ===== Ambient background layers ===== */}
        <div className="absolute inset-0 -z-20 pointer-events-none">
          <div className="absolute -top-24 -left-24 w-[520px] h-[520px] bg-amber-500/[0.06] rounded-full blur-3xl" />
          <div className="absolute top-1/3 -right-24 w-[560px] h-[560px] bg-brand-500/[0.06] rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-1/3 w-[600px] h-[600px] bg-blue-500/[0.04] rounded-full blur-3xl" />
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage:
                "radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)",
              backgroundSize: "28px 28px",
            }}
          />
        </div>

        {/* ===================== MILESTONE STATS ===================== */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-16 lg:mb-20">
          {MILESTONES.map((m, i) => {
            const Icon = m.icon;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, duration: 0.6, ease: EASE }}
                whileHover={{ y: -6 }}
                className="relative group"
              >
                <div
                  className={`absolute -inset-1 rounded-[2rem] bg-gradient-to-br ${m.glow} via-transparent to-transparent opacity-0 group-hover:opacity-100 blur-md transition-opacity duration-500 -z-10`}
                />

                <Card className="relative overflow-hidden text-center p-6 lg:p-7 rounded-[2rem] bg-[var(--card)]/60 backdrop-blur-md border border-[var(--border)] hover:border-[var(--fg)]/10 hover:shadow-2xl hover:shadow-black/[0.04] transition-all duration-500">
                  <div className="absolute -top-10 -right-10 w-28 h-28 bg-gradient-to-bl from-[var(--fg)]/[0.05] to-transparent rounded-full blur-2xl pointer-events-none" />

                  <div className="relative inline-flex items-center justify-center">
                    <div
                      className={`inline-flex p-3.5 rounded-2xl ${m.bg} ring-1 ${m.ring} ${m.color} mb-4 group-hover:scale-110 group-hover:-rotate-6 transition-transform duration-500`}
                    >
                      <Icon className="h-6 w-6" strokeWidth={2.5} />
                    </div>
                  </div>

                  <p className="relative text-3xl lg:text-[34px] font-black gradient-text mb-2 tracking-tight leading-none">
                    <Counter
                      to={m.value}
                      suffix={m.suffix}
                      animate={m.animate}
                    />
                  </p>
                  <p className="relative text-[10px] uppercase tracking-[0.22em] text-[var(--fg-muted)] font-bold">
                    {m.label}
                  </p>
                  <p className="relative text-[11px] text-[var(--fg-muted)]/80 font-medium mt-1">
                    {m.sub}
                  </p>

                  <div className="absolute bottom-0 left-1/2 -translate-x-1/2 h-px w-0 group-hover:w-2/3 bg-gradient-to-r from-transparent via-brand-500/60 to-transparent transition-all duration-500" />
                </Card>
              </motion.div>
            );
          })}
        </div>

        {/* ===================== CONTROL BAR ===================== */}
        {!loading && !error && achievements.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="mb-12 lg:mb-16"
          >
            <Card className="rounded-[1.75rem] border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md p-3 sm:p-4">
              <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center">
                {/* Search */}
                <div className="relative flex-1 min-w-0">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--fg-muted)] pointer-events-none" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search achievements by title or description…"
                    aria-label="Search achievements"
                    className="w-full pl-11 pr-10 py-3 rounded-xl bg-[var(--bg-soft)] border border-[var(--border)] text-sm font-medium text-[var(--fg)] placeholder:text-[var(--fg-muted)]/70 focus:outline-none focus:ring-2 focus:ring-brand-500/40 focus:border-brand-500/40 transition-all"
                  />
                  {query && (
                    <button
                      onClick={() => setQuery("")}
                      aria-label="Clear search"
                      className="absolute right-3 top-1/2 -translate-y-1/2 grid place-items-center w-6 h-6 rounded-md hover:bg-[var(--fg)]/[0.06] text-[var(--fg-muted)] transition"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                {/* Sort */}
                <div className="flex gap-2">
                  <div className="relative">
                    <select
                      value={sort}
                      onChange={(e) =>
                        setSort(e.target.value as typeof sort)
                      }
                      aria-label="Sort achievements"
                      className="appearance-none pl-4 pr-10 py-3 rounded-xl bg-[var(--bg-soft)] border border-[var(--border)] text-sm font-bold text-[var(--fg)] hover:border-brand-500/40 focus:outline-none focus:ring-2 focus:ring-brand-500/40 cursor-pointer transition"
                    >
                      <option value="newest">Newest first</option>
                      <option value="oldest">Oldest first</option>
                      <option value="az">A → Z</option>
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--fg-muted)] pointer-events-none" />
                  </div>

                  {/* View toggle */}
                  <div className="inline-flex rounded-xl bg-[var(--bg-soft)] border border-[var(--border)] p-1">
                    <button
                      onClick={() => setView("timeline")}
                      aria-label="Timeline view"
                      aria-pressed={view === "timeline"}
                      className={`px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                        view === "timeline"
                          ? "bg-[var(--card)] text-[var(--fg)] shadow-sm"
                          : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
                      }`}
                    >
                      <List className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => setView("grid")}
                      aria-label="Grid view"
                      aria-pressed={view === "grid"}
                      className={`px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                        view === "grid"
                          ? "bg-[var(--card)] text-[var(--fg)] shadow-sm"
                          : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
                      }`}
                    >
                      <LayoutGrid className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Year filter pills */}
              {years.length > 0 && (
                <div className="mt-3 pt-3 border-t border-[var(--border)] flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] font-bold text-[var(--fg-muted)] pr-1">
                    <Filter className="h-3 w-3" /> Year
                  </span>
                  <button
                    onClick={() => setActiveYear("all")}
                    className={`px-3 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider transition ${
                      activeYear === "all"
                        ? "bg-brand-500 text-white shadow-md shadow-brand-500/25"
                        : "bg-[var(--bg-soft)] text-[var(--fg-muted)] hover:text-[var(--fg)] border border-[var(--border)]"
                    }`}
                  >
                    All
                  </button>
                  {years.map((y) => (
                    <button
                      key={y}
                      onClick={() => jumpToYear(y)}
                      className={`px-3 py-1.5 rounded-full text-[11px] font-bold tracking-wider transition inline-flex items-center gap-1.5 ${
                        activeYear === y
                          ? "bg-brand-500 text-white shadow-md shadow-brand-500/25"
                          : "bg-[var(--bg-soft)] text-[var(--fg-muted)] hover:text-[var(--fg)] border border-[var(--border)]"
                      }`}
                    >
                      {y}
                      <span
                        className={`text-[9px] rounded-full px-1.5 py-0.5 ${
                          activeYear === y
                            ? "bg-white/25"
                            : "bg-[var(--fg)]/[0.08]"
                        }`}
                      >
                        {countsByYear[y] || 0}
                      </span>
                    </button>
                  ))}
                  {filtersActive && (
                    <button
                      onClick={resetFilters}
                      className="ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider text-red-500 hover:bg-red-500/10 transition"
                    >
                      <X className="h-3 w-3" /> Clear
                    </button>
                  )}
                </div>
              )}
            </Card>
          </motion.div>
        )}

        {/* ===================== FEATURED SPOTLIGHT ===================== */}
        <AnimatePresence>
          {featured && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.7, ease: EASE }}
              className="relative mb-16 lg:mb-20"
            >
              <div className="absolute -inset-1 rounded-[2.5rem] bg-gradient-to-br from-brand-500/20 via-amber-500/10 to-transparent opacity-70 blur-xl -z-10" />

              <Card className="relative overflow-hidden rounded-[2.5rem] border border-brand-500/25 bg-[var(--card)]/70 backdrop-blur-md">
                <div className="grid lg:grid-cols-[1.1fr_1fr]">
                  {/* Visual */}
                  <div className="relative min-h-[280px] lg:min-h-[380px] overflow-hidden">
                    {featured.image ? (
                      <>
                        <img
                          src={featured.image}
                          alt={featured.title ? `${featured.title} — Netrokona Collectorate School achievement` : "Netrokona Collectorate School achievement"}
                          className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1200ms] hover:scale-105"
                          loading="lazy"
                        />
                        <div className="absolute inset-0 bg-gradient-to-tr from-black/60 via-black/20 to-transparent" />
                      </>
                    ) : (
                      <div className="absolute inset-0 gradient-brand opacity-90">
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,white,transparent_60%)] opacity-20" />
                        <div className="absolute inset-0 grid place-items-center">
                          <Crown
                            className="h-32 w-32 text-white/30"
                            strokeWidth={1.5}
                          />
                        </div>
                      </div>
                    )}

                    {/* Featured badge */}
                    <div className="absolute top-5 left-5 z-10">
                      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/90 text-white text-[10px] font-black uppercase tracking-[0.2em] shadow-lg shadow-black/20 backdrop-blur-sm">
                        <Crown className="h-3 w-3" />
                        Spotlight
                      </div>
                    </div>

                    {/* Year pill */}
                    <div className="absolute top-5 right-5 z-10">
                      <div className="px-3 py-1.5 rounded-full bg-white/15 backdrop-blur-xl text-white border border-white/25 text-[10px] font-black uppercase tracking-[0.18em] shadow-lg shadow-black/20">
                        {getYear(featured)}
                      </div>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="relative p-8 lg:p-12 flex flex-col justify-center">
                    <Quote
                      className="absolute -top-2 -left-2 h-20 w-20 text-brand-500/[0.06]"
                      strokeWidth={2}
                    />
                    <div className="relative">
                      <p className="text-[10px] uppercase tracking-[0.25em] font-bold text-brand-500 mb-3">
                        Featured Achievement
                      </p>
                      <h3 className="text-2xl lg:text-3xl font-black leading-tight tracking-tight text-[var(--fg)] mb-4">
                        {featured.title}
                      </h3>
                      <p className="text-[var(--fg-muted)] leading-relaxed font-medium mb-6 line-clamp-5">
                        {featured.description ||
                          "A proud milestone in the story of Netrokona Collectorate School."}
                      </p>

                      <div className="flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--fg-muted)]">
                        <div className="inline-flex w-8 h-8 rounded-lg bg-[var(--bg-soft)] ring-1 ring-[var(--border)] items-center justify-center">
                          <CalendarDays className="h-4 w-4" strokeWidth={2.5} />
                        </div>
                        Achieved in {getYear(featured)}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom accent */}
                <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-brand-500/60 to-transparent" />
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ===================== LOADING / ERROR / EMPTY ===================== */}
        {loading ? (
          <div className="space-y-20">
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i}>
                <div className="flex justify-start md:justify-center mb-10">
                  <div className="h-11 w-32 bg-[var(--border)]/60 rounded-full animate-pulse" />
                </div>
                <div className="grid md:grid-cols-2 gap-6 md:gap-8">
                  <div className="h-72 rounded-[2rem] bg-[var(--border)]/50 animate-pulse" />
                  <div className="h-72 rounded-[2rem] bg-[var(--border)]/50 animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
            className="relative text-center py-24 rounded-[2.5rem] border border-red-500/20 bg-gradient-to-b from-red-500/[0.06] to-transparent backdrop-blur-md overflow-hidden"
          >
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-red-500/10 rounded-full blur-3xl -z-10" />
            <div className="inline-flex w-20 h-20 rounded-2xl bg-red-500/10 ring-1 ring-red-500/20 items-center justify-center mx-auto mb-6">
              <Frown className="h-10 w-10 text-red-500" strokeWidth={2.5} />
            </div>
            <h3 className="text-xl font-bold text-red-600 mb-2 tracking-tight">
              Oops! Something went wrong
            </h3>
            <p className="text-sm text-red-500/80 font-medium max-w-md mx-auto">
              {error}
            </p>
            <Button
              onClick={retry}
              variant="outline"
              className="mt-6 rounded-xl"
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Try Again
            </Button>
          </motion.div>
        ) : achievements.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
            className="relative text-center py-24 rounded-[2.5rem] border border-dashed border-[var(--border)] bg-[var(--card)]/50 backdrop-blur-md overflow-hidden"
          >
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-brand-500/[0.06] rounded-full blur-3xl -z-10" />
            <div className="inline-flex w-20 h-20 rounded-2xl bg-[var(--bg-soft)] ring-1 ring-[var(--border)] items-center justify-center mx-auto mb-6">
              <Award
                className="h-10 w-10 text-[var(--fg-muted)] opacity-50"
                strokeWidth={2.5}
              />
            </div>
            <h3 className="text-lg font-bold mb-2 tracking-tight">
              No achievements yet
            </h3>
            <p className="text-sm text-[var(--fg-muted)] max-w-sm mx-auto">
              Check back soon to see our latest milestones — the best is yet
              to come.
            </p>
          </motion.div>
        ) : filtered.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
            className="relative text-center py-20 rounded-[2.5rem] border border-dashed border-[var(--border)] bg-[var(--card)]/50 backdrop-blur-md overflow-hidden"
          >
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-amber-500/[0.06] rounded-full blur-3xl -z-10" />
            <div className="inline-flex w-20 h-20 rounded-2xl bg-amber-500/10 ring-1 ring-amber-500/20 items-center justify-center mx-auto mb-6">
              <Search className="h-10 w-10 text-amber-500" strokeWidth={2.5} />
            </div>
            <h3 className="text-lg font-bold mb-2 tracking-tight">
              No matches found
            </h3>
            <p className="text-sm text-[var(--fg-muted)] max-w-sm mx-auto mb-6">
              We couldn't find any achievements that match your filters. Try
              adjusting your search or clearing the filters.
            </p>
            <Button
              onClick={resetFilters}
              variant="outline"
              className="rounded-xl"
            >
              <X className="mr-2 h-4 w-4" />
              Clear filters
            </Button>
          </motion.div>
        ) : view === "timeline" ? (
          /* ===================== TIMELINE VIEW ===================== */
          <div className="relative">
            <div className="absolute left-6 md:left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-[var(--border)] to-transparent md:-translate-x-1/2 -z-10" />

            <div className="space-y-24">
              {grouped.map(([year, items], groupIndex) => (
                <div
                  key={year}
                  id={`year-${year}`}
                  className="relative scroll-mt-24"
                >
                  {/* Year Marker */}
                  <div className="flex justify-start md:justify-center mb-12 relative">
                    <motion.div
                      initial={{ opacity: 0, scale: 0.85 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.6, ease: EASE }}
                      className="relative z-10"
                    >
                      <div className="absolute inset-0 -m-4 bg-gradient-to-br from-brand-500/25 via-amber-500/10 to-transparent rounded-full blur-2xl pointer-events-none" />

                      <div className="relative inline-flex items-center gap-2.5 px-6 py-2.5 rounded-full bg-[var(--card)]/80 border border-brand-500/30 shadow-xl shadow-brand-500/10 backdrop-blur-xl">
                        <div className="absolute inset-0 rounded-full ring-1 ring-inset ring-white/[0.06] pointer-events-none" />
                        <Sparkles
                          className="h-4 w-4 text-brand-500"
                          strokeWidth={2.5}
                        />
                        <span className="text-xl font-black gradient-text tracking-[0.08em]">
                          {year}
                        </span>
                        <span className="ml-1 inline-flex items-center justify-center min-w-[26px] h-[26px] px-2 rounded-full bg-brand-500/15 text-brand-500 text-[10px] font-black tracking-wider">
                          {items.length}
                        </span>
                      </div>
                    </motion.div>
                  </div>

                  {/* Cards Grid */}
                  <div className="grid md:grid-cols-2 gap-6 md:gap-8 relative z-10">
                    {items.map((a, i) => {
                      const Icon = FALLBACK_ICONS[i % FALLBACK_ICONS.length];
                      return (
                        <AchievementCard
                          key={a._id}
                          a={a}
                          year={year}
                          index={i}
                          Icon={Icon}
                        />
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* ===================== GRID VIEW ===================== */
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
            {filtered.map((a, i) => {
              const Icon = FALLBACK_ICONS[i % FALLBACK_ICONS.length];
              return (
                <AchievementCard
                  key={a._id}
                  a={a}
                  year={getYear(a)}
                  index={i}
                  Icon={Icon}
                />
              );
            })}
          </div>
        )}

        {/* ===================== BOTTOM CTA ===================== */}
        {!loading && !error && achievements.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: EASE }}
            className="relative mt-24 rounded-[2.5rem] overflow-hidden border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md p-10 lg:p-14 text-center"
          >
            <div className="absolute inset-0 -z-10">
              <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-brand-500/[0.08] rounded-full blur-3xl" />
              <div className="absolute -bottom-24 left-1/4 w-[400px] h-[400px] bg-amber-500/[0.06] rounded-full blur-3xl" />
            </div>

            <Badge
              variant="brand"
              className="mb-5 px-4 py-1.5 text-[11px] uppercase tracking-[0.18em] rounded-full shadow-lg shadow-brand-500/20 backdrop-blur-md"
            >
              <Zap className="h-3.5 w-3.5 mr-2" />
              The Next Milestone Awaits
            </Badge>

            <h3 className="text-3xl lg:text-4xl font-black font-display tracking-tight mb-4 max-w-2xl mx-auto">
              Ready to Be Part of{" "}
              <span className="gradient-text">Our Story?</span>
            </h3>
            <p className="text-[var(--fg-muted)] text-lg font-medium leading-relaxed max-w-xl mx-auto mb-8">
              Join a community where every achievement starts with a curious
              mind and a supportive teacher.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <Button
                size="lg"
                className="gradient-brand shadow-glow rounded-xl group/cta"
                asChild
              >
                <a href="/admission">
                  Apply for Admission
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform duration-300 group-hover/cta:translate-x-1" />
                </a>
              </Button>
              <Button size="lg" variant="outline" className="rounded-xl" asChild>
                <a href="/contact">Contact Us</a>
              </Button>
            </div>

            <div className="pointer-events-none absolute inset-0 -z-[1]">
              <Star className="absolute top-10 left-10 h-6 w-6 text-amber-500/20" />
              <Compass className="absolute bottom-12 right-12 h-8 w-8 text-blue-500/20" />
              <Flame className="absolute top-16 right-20 h-6 w-6 text-rose-500/20" />
            </div>
          </motion.div>
        )}
      </section>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/*                          ACHIEVEMENT CARD                                  */
/* -------------------------------------------------------------------------- */

function AchievementCard({
  a,
  year,
  index,
  Icon,
}: {
  a: Achievement;
  year: string;
  index: number;
  Icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ delay: index * 0.08, duration: 0.6, ease: EASE }}
      whileHover={{ y: -6 }}
      className="relative group h-full"
    >
      <div className="absolute -inset-1 rounded-[2rem] bg-gradient-to-br from-brand-500/20 via-transparent to-amber-500/10 opacity-0 group-hover:opacity-100 blur-md transition-opacity duration-500 -z-10" />

      <Card className="relative h-full overflow-hidden rounded-[2rem] border border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-md hover:border-brand-500/30 hover:shadow-2xl hover:shadow-black/[0.05] transition-all duration-500 flex flex-col">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.12] to-transparent pointer-events-none" />

        {a.image ? (
          <div className="relative w-full aspect-[16/9] overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent group-hover:from-black/30 transition-all duration-500 z-10" />
            <img
              src={a.image}
              alt={a.title ? `${a.title} — Netrokona Collectorate School achievement` : "Netrokona Collectorate School achievement"}
              className="w-full h-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.08]"
              loading="lazy"
            />
            <div className="absolute top-4 left-4 z-20">
              <div className="p-2.5 rounded-xl bg-white/15 backdrop-blur-xl text-white border border-white/25 shadow-lg shadow-black/20 ring-1 ring-inset ring-white/20">
                <Icon className="h-5 w-5" strokeWidth={2.5} />
              </div>
            </div>
            <div className="absolute top-4 right-4 z-20">
              <div className="px-3 py-1.5 rounded-full bg-white/15 backdrop-blur-xl text-white border border-white/25 text-[10px] font-black uppercase tracking-[0.18em] shadow-lg shadow-black/20">
                {year}
              </div>
            </div>
          </div>
        ) : (
          <div className="p-8 pb-0 relative">
            <div className="absolute -top-2 right-4 text-[120px] font-black leading-none text-[var(--fg)]/[0.035] select-none pointer-events-none tracking-tighter">
              {String(index + 1).padStart(2, "0")}
            </div>

            <div className="relative inline-flex p-4 rounded-2xl gradient-brand text-white shadow-lg shadow-brand-500/25 group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-500 ring-1 ring-white/20">
              <Icon className="h-6 w-6" strokeWidth={2.5} />
            </div>
          </div>
        )}

        <div className="p-8 flex flex-col flex-1 relative">
          <h3 className="text-xl lg:text-[22px] font-bold leading-snug mb-3 text-[var(--fg)] group-hover:text-brand-500 transition-colors duration-300 tracking-tight">
            {a.title}
          </h3>
          <p className="text-sm leading-relaxed text-[var(--fg-muted)] flex-1 font-medium">
            {a.description ||
              "No description provided for this achievement."}
          </p>

          <div className="mt-6 pt-4 border-t border-[var(--border)] flex items-center gap-2.5 text-[10px] font-bold text-[var(--fg-muted)] uppercase tracking-[0.18em]">
            <div className="inline-flex w-7 h-7 rounded-lg bg-[var(--bg-soft)] ring-1 ring-[var(--border)] items-center justify-center">
              <CalendarDays className="h-3.5 w-3.5" strokeWidth={2.5} />
            </div>
            Achieved in {year}
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand-500/0 to-transparent group-hover:via-brand-500/60 transition-all duration-500" />
      </Card>
    </motion.div>
  );
}
