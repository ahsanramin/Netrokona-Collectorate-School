"use client";

/* Aurum Prime X page layer — premium navy, emerald, gold and cream design. */

import { useEffect, useState, useMemo, useRef, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { api, extractArray } from "@/lib/api";
import { demoArticles, withDemoFallback } from "@/lib/demo-content";
import { PageHeader } from "@/components/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  Search,
  Calendar,
  Clock,
  ArrowRight,
  BookOpen,
  Sparkles,
  Bookmark,
  BookmarkCheck,
  LayoutGrid,
  List,
  ChevronDown,
  X,
  Flame,
  ArrowUpRight,
  RefreshCw,
  AlertCircle,
  Newspaper,
  Tag,
  Compass,
  Zap,
  Star,
  Filter,
  Mail,
  Home,
  TrendingUp,
  Award,
  Layers,
  Send,
} from "lucide-react";
import { motion, AnimatePresence, useScroll, useSpring } from "framer-motion";

/* -------------------------------------------------------------------------- */
/*                                   CONFIG                                   */
/* -------------------------------------------------------------------------- */

const SCHOOL = {
  name: "Netrokona Collectorate School",
  shortName: "NCS",
  established: 2016,
  eiin: "138346",
  email: "netrakonacollectorate2016@gmail.com",
};

const EASE = [0.22, 1, 0.36, 1] as const;
const BOOKMARK_KEY = "ncs_blog_bookmarks_v1";

type Article = {
  _id: string;
  title: string;
  excerpt?: string;
  category?: string;
  slug: string;
  coverImage?: string | null;
  createdAt?: string | Date;
  readTime?: number;
  author?: string;
};

type SortKey = "newest" | "oldest" | "az" | "quickest";
type ViewMode = "grid" | "list";

/* -------------------------------------------------------------------------- */
/*                                  HELPERS                                   */
/* -------------------------------------------------------------------------- */

function formatDate(dateInput?: string | Date) {
  if (!dateInput) return "Recent";
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return "Recent";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getReadTime(a: Article): number {
  if (a.readTime && a.readTime > 0) return a.readTime;
  const text = `${a.title || ""} ${a.excerpt || ""}`.trim();
  if (!text) return 3;
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 60)); // fastest sane estimate from excerpt
}

function getTimestamp(a: Article): number {
  if (!a.createdAt) return 0;
  const t = new Date(a.createdAt).getTime();
  return isNaN(t) ? 0 : t;
}

/* -------------------------------------------------------------------------- */
/*                          BOOKMARKS (localStorage)                          */
/* -------------------------------------------------------------------------- */

function useBookmarks() {
  const [ids, setIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    try {
      const raw = localStorage.getItem(BOOKMARK_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) setIds(new Set(parsed));
    } catch {
      /* noop */
    }
  }, []);

  const persist = (next: Set<string>) => {
    setIds(next);
    try {
      localStorage.setItem(BOOKMARK_KEY, JSON.stringify([...next]));
    } catch {
      /* noop */
    }
  };

  const toggle = useCallback(
    (id: string) => {
      const next = new Set(ids);
      if (next.has(id)) {
        next.delete(id);
        toast.success("Removed from reading list");
      } else {
        next.add(id);
        toast.success("Added to reading list");
      }
      persist(next);
    },
    [ids]
  );

  return { ids, toggle };
}

/* -------------------------------------------------------------------------- */
/*                               MAIN COMPONENT                               */
/* -------------------------------------------------------------------------- */

export default function BlogPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All Posts");
  const [sort, setSort] = useState<SortKey>("newest");
  const [view, setView] = useState<ViewMode>("grid");
  const [showOnlyBookmarks, setShowOnlyBookmarks] = useState(false);

  const searchRef = useRef<HTMLInputElement>(null);
  const { ids: bookmarked, toggle: toggleBookmark } = useBookmarks();

  /* ------------------ scroll progress bar ------------------ */
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 24,
    restDelta: 0.001,
  });

  /* ------------------ keyboard shortcut "/" ------------------ */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName?.toLowerCase();
      const typing =
        tag === "input" || tag === "textarea" || tag === "select";
      if (e.key === "/" && !typing) {
        e.preventDefault();
        searchRef.current?.focus();
      }
      if (e.key === "Escape" && document.activeElement === searchRef.current) {
        setSearch("");
        searchRef.current?.blur();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  /* ------------------ load articles ------------------ */
  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const r = await api.get<any>("/api/articles");
      setArticles(withDemoFallback(extractArray<Article>(r), demoArticles));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load articles right now."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  /* ------------------ categories ------------------ */
  const categories = useMemo(() => {
    const cats = new Set(
      articles.map((a) => a.category).filter((c): c is string => !!c)
    );
    return ["All Posts", ...Array.from(cats).sort()];
  }, [articles]);

  /* ------------------ counts by category ------------------ */
  const countsByCategory = useMemo(() => {
    const m: Record<string, number> = { "All Posts": articles.length };
    articles.forEach((a) => {
      if (a.category) m[a.category] = (m[a.category] || 0) + 1;
    });
    return m;
  }, [articles]);

  /* ------------------ filtered + sorted ------------------ */
  const filteredArticles = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = articles.filter((a) => {
      const matchesSearch =
        !q ||
        a.title?.toLowerCase().includes(q) ||
        a.excerpt?.toLowerCase().includes(q) ||
        a.category?.toLowerCase().includes(q);
      const matchesCategory =
        activeCategory === "All Posts" || a.category === activeCategory;
      const matchesBookmark = !showOnlyBookmarks || bookmarked.has(a._id);
      return matchesSearch && matchesCategory && matchesBookmark;
    });

    list = [...list].sort((a, b) => {
      if (sort === "az") return (a.title || "").localeCompare(b.title || "");
      if (sort === "quickest") return getReadTime(a) - getReadTime(b);
      const ta = getTimestamp(a);
      const tb = getTimestamp(b);
      return sort === "newest" ? tb - ta : ta - tb;
    });

    return list;
  }, [articles, search, activeCategory, showOnlyBookmarks, bookmarked, sort]);

  /* ------------------ featured vs rest ------------------ */
  const featured = filteredArticles[0];
  const rest = filteredArticles.slice(1);

  /* ------------------ reset filters ------------------ */
  const resetFilters = () => {
    setSearch("");
    setActiveCategory("All Posts");
    setShowOnlyBookmarks(false);
    setSort("newest");
  };

  const filtersActive =
    search.trim().length > 0 ||
    activeCategory !== "All Posts" ||
    showOnlyBookmarks;

  /* ====================================================================== */
  /*                                  RENDER                                */
  /* ====================================================================== */

  return (
    <>
      {/* Scroll progress bar */}
      <motion.div
        style={{ scaleX: progress }}
        className="fixed top-0 left-0 right-0 h-[3px] origin-left z-[60] bg-gradient-to-r from-brand-500 via-amber-500 to-brand-500 shadow-[0_0_12px_rgba(0,0,0,0.15)]"
      />

      <PageHeader
        title="Insights & Articles"
        subtitle={`Educational stories, school updates, and resources for the ${SCHOOL.shortName} community.`}
        breadcrumbs={[{ label: "Blog" }]}
      />

      {/* ==================================================================== */}
      {/* STATS STRIP                                                          */}
      {/* ==================================================================== */}
      <section className="premium-page-shell relative max-w-7xl mx-auto px-4 lg:px-8 pt-8 lg:pt-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <StatCard
            icon={Newspaper}
            value={articles.length}
            label="Published Articles"
            color="text-blue-500"
            bg="bg-blue-500/10"
            ring="ring-blue-500/20"
          />
          <StatCard
            icon={Layers}
            value={Math.max(0, categories.length - 1)}
            label="Categories"
            color="text-emerald-500"
            bg="bg-emerald-500/10"
            ring="ring-emerald-500/20"
          />
          <StatCard
            icon={Clock}
            value={articles.reduce((s, a) => s + getReadTime(a), 0)}
            label="Minutes of Reading"
            suffix=" min"
            color="text-amber-500"
            bg="bg-amber-500/10"
            ring="ring-amber-500/20"
          />
          <StatCard
            icon={Bookmark}
            value={bookmarked.size}
            label="In Your Reading List"
            color="text-rose-500"
            bg="bg-rose-500/10"
            ring="ring-rose-500/20"
          />
        </div>
      </section>

      <section className="premium-page-shell relative max-w-7xl mx-auto px-4 lg:px-8 py-10 lg:py-16 space-y-10 overflow-hidden">
        {/* Ambient background */}
        <div className="absolute inset-0 -z-20 pointer-events-none">
          <div className="absolute top-0 -left-24 w-[560px] h-[560px] bg-brand-500/[0.07] rounded-full blur-3xl" />
          <div className="absolute top-1/3 -right-24 w-[520px] h-[520px] bg-blue-500/[0.05] rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-1/3 w-[600px] h-[600px] bg-amber-500/[0.04] rounded-full blur-3xl" />
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage:
                "radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)",
              backgroundSize: "28px 28px",
            }}
          />
        </div>

        {/* ================================================================== */}
        {/* TOP BAR: categories · search · sort · view                          */}
        {/* ================================================================== */}
        <div className="relative flex flex-col gap-5 pb-6 border-b border-[var(--border)]">
          {/* Category rail */}
          <div className="flex flex-wrap gap-2 w-full">
            {categories.map((cat) => {
              const isActive = activeCategory === cat;
              const count = countsByCategory[cat] || 0;
              return (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`relative px-4 py-2 rounded-full text-[11px] font-bold uppercase tracking-[0.14em] transition-all duration-300 inline-flex items-center gap-2 ${
                    isActive
                      ? "bg-[var(--primary)] text-white shadow-lg shadow-[var(--primary)]/30 ring-1 ring-inset ring-white/20"
                      : "bg-[var(--bg-soft)]/70 text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-[var(--border)]/60 ring-1 ring-inset ring-[var(--border)] hover:-translate-y-0.5"
                  }`}
                >
                  {isActive && (
                    <span className="pointer-events-none absolute inset-0 -m-0.5 rounded-full bg-gradient-to-br from-white/20 to-transparent opacity-60" />
                  )}
                  <span className="relative">{cat}</span>
                  <span
                    className={`relative text-[9px] font-black rounded-full px-1.5 py-0.5 ${
                      isActive ? "bg-white/25" : "bg-[var(--fg)]/[0.08]"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search / sort / view */}
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
            {/* Search */}
            <div className="relative flex-1 group">
              <div className="absolute inset-0 -m-1 rounded-full bg-gradient-to-r from-brand-500/15 via-transparent to-blue-500/15 opacity-0 group-focus-within:opacity-100 blur-md transition-opacity duration-500 pointer-events-none" />
              <div className="relative">
                <Search
                  className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--fg-muted)] group-focus-within:text-[var(--primary)] transition-colors duration-300 z-10"
                  strokeWidth={2.5}
                />
                <Input
                  ref={searchRef}
                  placeholder="Search articles…  (press / to focus)"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="relative pl-11 pr-20 h-12 rounded-full bg-[var(--card)]/80 backdrop-blur-md border border-[var(--border)] shadow-sm hover:shadow-md focus:shadow-lg focus:shadow-brand-500/[0.06] focus:border-[var(--primary)]/40 focus:ring-2 focus:ring-brand-500/10 transition-all duration-300 font-medium"
                />
                {search ? (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 grid place-items-center w-7 h-7 rounded-full hover:bg-[var(--fg)]/[0.06] text-[var(--fg-muted)] transition"
                  >
                    <X className="h-4 w-4" />
                  </button>
                ) : (
                  <kbd className="absolute right-3 top-1/2 -translate-y-1/2 hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--bg-soft)] border border-[var(--border)] text-[10px] font-bold text-[var(--fg-muted)] tabular-nums">
                    /
                  </kbd>
                )}
              </div>
            </div>

            {/* Sort */}
            <div className="relative shrink-0">
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                aria-label="Sort articles"
                className="appearance-none pl-4 pr-10 h-12 rounded-full bg-[var(--bg-soft)] border border-[var(--border)] text-[12px] font-bold text-[var(--fg)] hover:border-brand-500/40 focus:outline-none focus:ring-2 focus:ring-brand-500/40 cursor-pointer transition"
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
                <option value="az">A → Z</option>
                <option value="quickest">Quickest read</option>
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--fg-muted)] pointer-events-none" />
            </div>

            {/* Bookmarks filter */}
            <button
              type="button"
              onClick={() => setShowOnlyBookmarks((v) => !v)}
              aria-pressed={showOnlyBookmarks}
              className={`shrink-0 inline-flex items-center justify-center gap-2 px-4 h-12 rounded-full text-[12px] font-bold uppercase tracking-wider transition-all duration-300 ${
                showOnlyBookmarks
                  ? "bg-amber-500 text-white shadow-lg shadow-amber-500/25"
                  : "bg-[var(--bg-soft)] border border-[var(--border)] text-[var(--fg-muted)] hover:text-[var(--fg)] hover:border-amber-500/40"
              }`}
            >
              <Bookmark
                className="h-4 w-4"
                strokeWidth={2.5}
                fill={showOnlyBookmarks ? "currentColor" : "none"}
              />
              <span className="hidden sm:inline">Reading List</span>
              {bookmarked.size > 0 && (
                <span
                  className={`text-[10px] rounded-full px-1.5 py-0.5 tabular-nums ${
                    showOnlyBookmarks ? "bg-white/25" : "bg-[var(--fg)]/[0.08]"
                  }`}
                >
                  {bookmarked.size}
                </span>
              )}
            </button>

            {/* View toggle */}
            <div className="inline-flex h-12 rounded-full bg-[var(--bg-soft)] border border-[var(--border)] p-1 shrink-0">
              <button
                type="button"
                onClick={() => setView("grid")}
                aria-label="Grid view"
                aria-pressed={view === "grid"}
                className={`grid place-items-center w-10 rounded-full transition-all ${
                  view === "grid"
                    ? "bg-[var(--card)] text-[var(--fg)] shadow-sm"
                    : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
                }`}
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setView("list")}
                aria-label="List view"
                aria-pressed={view === "list"}
                className={`grid place-items-center w-10 rounded-full transition-all ${
                  view === "list"
                    ? "bg-[var(--card)] text-[var(--fg)] shadow-sm"
                    : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
                }`}
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Result indicator + reset */}
          {!loading && !error && (
            <div className="flex items-center justify-between flex-wrap gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--fg-muted)]">
              <div className="inline-flex items-center gap-2">
                <Filter className="h-3 w-3" />
                Showing{" "}
                <span className="text-[var(--fg)] font-black">
                  {filteredArticles.length}
                </span>{" "}
                of{" "}
                <span className="text-[var(--fg)] font-black">
                  {articles.length}
                </span>{" "}
                {articles.length === 1 ? "article" : "articles"}
              </div>
              {filtersActive && (
                <button
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1.5 text-red-500 hover:text-red-600 transition-colors"
                >
                  <X className="h-3 w-3" /> Clear filters
                </button>
              )}
            </div>
          )}
        </div>

        {/* ================================================================== */}
        {/* BODY                                                                */}
        {/* ================================================================== */}
        {loading ? (
          <BlogSkeletons />
        ) : error ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
            className="relative text-center py-24 rounded-[2.5rem] border border-red-500/20 bg-gradient-to-b from-red-500/[0.06] to-transparent backdrop-blur-md overflow-hidden"
          >
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-red-500/10 rounded-full blur-3xl -z-10" />
            <div className="inline-flex w-20 h-20 rounded-2xl bg-red-500/10 ring-1 ring-red-500/20 items-center justify-center mx-auto mb-6">
              <AlertCircle className="h-10 w-10 text-red-500" strokeWidth={2.5} />
            </div>
            <h3 className="text-xl font-bold text-red-600 mb-2 tracking-tight">
              Could not load articles
            </h3>
            <p className="text-sm text-red-500/80 font-medium max-w-md mx-auto mb-6">
              {error}
            </p>
            <Button
              onClick={() => void load()}
              variant="outline"
              className="rounded-xl"
            >
              <RefreshCw className="mr-2 h-4 w-4" /> Try Again
            </Button>
          </motion.div>
        ) : filteredArticles.length === 0 ? (
          <EmptyState
            hasArticles={articles.length > 0}
            onReset={resetFilters}
          />
        ) : (
          <>
            {/* ============= FEATURED ============= */}
            {featured && (
              <FeaturedArticle
                article={featured}
                readTime={getReadTime(featured)}
                bookmarked={bookmarked.has(featured._id)}
                onBookmark={() => toggleBookmark(featured._id)}
              />
            )}

            {/* ============= GRID / LIST OF REST ============= */}
            {rest.length > 0 && (
              <div
                className={
                  view === "grid"
                    ? "grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8"
                    : "space-y-4"
                }
              >
                <AnimatePresence mode="popLayout">
                  {rest.map((a, i) =>
                    view === "grid" ? (
                      <ArticleCard
                        key={a._id}
                        article={a}
                        index={i}
                        readTime={getReadTime(a)}
                        bookmarked={bookmarked.has(a._id)}
                        onBookmark={() => toggleBookmark(a._id)}
                      />
                    ) : (
                      <ArticleRow
                        key={a._id}
                        article={a}
                        index={i}
                        readTime={getReadTime(a)}
                        bookmarked={bookmarked.has(a._id)}
                        onBookmark={() => toggleBookmark(a._id)}
                      />
                    )
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* ============= NEWSLETTER / CTA ============= */}
            <NewsletterCTA />
          </>
        )}
      </section>
    </>
  );
}

/* ========================================================================== */
/*                              STAT CARD                                     */
/* ========================================================================== */

function StatCard({
  icon: Icon,
  value,
  label,
  suffix = "",
  color,
  bg,
  ring,
}: {
  icon: any;
  value: number;
  label: string;
  suffix?: string;
  color: string;
  bg: string;
  ring: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: EASE }}
      whileHover={{ y: -4 }}
      className="relative flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md p-3 sm:p-4 hover:border-brand-500/30 transition-colors group"
    >
      <div
        className={`p-2.5 rounded-xl ${bg} ring-1 ${ring} ${color} group-hover:scale-110 transition-transform duration-300 shrink-0`}
      >
        <Icon className="h-4 w-4 sm:h-5 sm:w-5" strokeWidth={2.5} />
      </div>
      <div className="min-w-0">
        <p className="text-lg sm:text-xl font-black text-[var(--fg)] tabular-nums leading-none">
          {value}
          <span className="text-sm font-bold text-[var(--fg-muted)]">
            {suffix}
          </span>
        </p>
        <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--fg-muted)] mt-1 truncate">
          {label}
        </p>
      </div>
    </motion.div>
  );
}

/* ========================================================================== */
/*                          FEATURED ARTICLE                                  */
/* ========================================================================== */

function FeaturedArticle({
  article,
  readTime,
  bookmarked,
  onBookmark,
}: {
  article: Article;
  readTime: number;
  bookmarked: boolean;
  onBookmark: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: EASE }}
      className="relative"
    >
      <Link href={`/blog/${article.slug}`} className="group block">
        <div className="relative rounded-[2.5rem] overflow-hidden bg-[var(--card)]/70 backdrop-blur-md border border-[var(--border)] hover:border-[var(--primary)]/40 hover:shadow-2xl hover:shadow-[var(--primary)]/[0.08] transition-all duration-500">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand-500/40 to-transparent z-20 pointer-events-none" />

          <div className="grid lg:grid-cols-2 gap-0">
            {/* IMAGE */}
            <div className="relative aspect-video lg:aspect-auto lg:h-full min-h-[400px] overflow-hidden">
              {article.coverImage ? (
                <Image
                  src={article.coverImage}
                  alt={article.title ? `${article.title} — Netrokona Collectorate School` : "Netrokona Collectorate School blog article"}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-[900ms] ease-out"
                  unoptimized
                />
              ) : (
                <div className="absolute inset-0 gradient-brand">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.15),transparent_60%)]" />
                  <div className="absolute inset-0 grid place-items-center">
                    <BookOpen
                      className="h-24 w-24 text-white/25"
                      strokeWidth={1.5}
                    />
                  </div>
                </div>
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent lg:hidden" />
              <div className="absolute inset-0 bg-gradient-to-r from-black/10 to-transparent hidden lg:block pointer-events-none" />

              {/* Featured tag */}
              <div className="absolute top-6 left-6 z-10">
                <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-xl text-white border border-white/25 shadow-lg shadow-black/20 text-[10px] uppercase tracking-[0.18em] font-black ring-1 ring-inset ring-white/20">
                  <Sparkles className="h-3 w-3" strokeWidth={3} />
                  Featured Story
                </div>
              </div>

              {/* Bookmark */}
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onBookmark();
                }}
                aria-label={
                  bookmarked ? "Remove from reading list" : "Save to reading list"
                }
                className="absolute top-6 right-6 z-20 grid place-items-center w-10 h-10 rounded-full bg-white/15 backdrop-blur-xl text-white border border-white/25 hover:bg-white/25 transition-all shadow-lg shadow-black/20 ring-1 ring-inset ring-white/20 hover:scale-110"
              >
                {bookmarked ? (
                  <BookmarkCheck className="h-4 w-4" strokeWidth={2.5} />
                ) : (
                  <Bookmark className="h-4 w-4" strokeWidth={2.5} />
                )}
              </button>
            </div>

            {/* CONTENT */}
            <div className="relative p-8 lg:p-14 flex flex-col justify-center bg-gradient-to-br from-[var(--card)] to-[var(--bg-soft)]/20 overflow-hidden">
              <div className="absolute -top-6 right-2 text-[180px] font-black leading-none text-[var(--fg)]/[0.035] select-none pointer-events-none tracking-tighter">
                01
              </div>
              <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-brand-500/[0.07] rounded-full blur-3xl pointer-events-none group-hover:bg-brand-500/[0.12] transition-colors duration-500" />

              <div className="relative">
                {article.category && (
                  <Badge
                    variant="brand"
                    className="mb-5 w-max px-3.5 py-1.5 text-[10px] uppercase tracking-[0.18em] font-black rounded-full shadow-md shadow-brand-500/20 ring-1 ring-inset ring-white/20"
                  >
                    {article.category}
                  </Badge>
                )}

                <h2 className="text-3xl lg:text-5xl font-black font-display leading-[1.08] mb-6 tracking-tight group-hover:text-[var(--primary)] transition-colors duration-300">
                  {article.title}
                </h2>

                <p className="text-lg text-[var(--fg-muted)] mb-8 line-clamp-3 leading-relaxed font-medium">
                  {article.excerpt}
                </p>

                <div className="flex items-center gap-6 text-[11px] uppercase tracking-[0.14em] font-bold text-[var(--fg-muted)] mt-auto flex-wrap">
                  <span className="flex items-center gap-2">
                    <Calendar
                      className="h-3.5 w-3.5 text-[var(--primary)]"
                      strokeWidth={2.5}
                    />
                    {formatDate(article.createdAt)}
                  </span>
                  <span className="flex items-center gap-2">
                    <Clock
                      className="h-3.5 w-3.5 text-[var(--primary)]"
                      strokeWidth={2.5}
                    />
                    {readTime} min read
                  </span>
                  <span className="flex items-center gap-2">
                    <TrendingUp
                      className="h-3.5 w-3.5 text-[var(--primary)]"
                      strokeWidth={2.5}
                    />
                    Latest
                  </span>
                </div>
              </div>

              {/* CTA */}
              <div className="absolute bottom-8 right-8 w-12 h-12 rounded-full bg-[var(--primary)]/10 ring-1 ring-[var(--primary)]/20 grid place-items-center group-hover:bg-[var(--primary)] group-hover:text-white group-hover:ring-[var(--primary)] transition-all duration-500 group-hover:scale-110 shadow-lg shadow-transparent group-hover:shadow-[var(--primary)]/30">
                <ArrowRight className="h-5 w-5" strokeWidth={2.5} />
              </div>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

/* ========================================================================== */
/*                          ARTICLE CARD (GRID)                               */
/* ========================================================================== */

function ArticleCard({
  article,
  index,
  readTime,
  bookmarked,
  onBookmark,
}: {
  article: Article;
  index: number;
  readTime: number;
  bookmarked: boolean;
  onBookmark: () => void;
}) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ delay: index * 0.06, duration: 0.6, ease: EASE }}
      whileHover={{ y: -6 }}
      className="relative group h-full"
    >
      <div className="absolute -inset-1 rounded-[2rem] bg-gradient-to-br from-brand-500/[0.12] via-transparent to-blue-500/[0.08] opacity-0 group-hover:opacity-100 blur-md transition-opacity duration-500 -z-10 pointer-events-none" />

      <Link href={`/blog/${article.slug}`} className="block h-full">
        <div className="relative rounded-[2rem] overflow-hidden bg-[var(--card)]/70 backdrop-blur-md border border-[var(--border)] hover:border-[var(--primary)]/40 hover:shadow-2xl hover:shadow-black/[0.04] transition-all duration-500 h-full flex flex-col">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.12] to-transparent z-10 pointer-events-none" />

          <div className="relative aspect-[4/3] bg-[var(--bg-soft)] overflow-hidden">
            {article.coverImage ? (
              <Image
                src={article.coverImage}
                alt={article.title ? `${article.title} — Netrokona Collectorate School` : "Netrokona Collectorate School blog article"}
                fill
                className="object-cover group-hover:scale-[1.08] transition-transform duration-[900ms] ease-out"
                unoptimized
              />
            ) : (
              <div className="absolute inset-0 gradient-brand grid place-items-center text-white">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.15),transparent_60%)]" />
                <BookOpen
                  className="h-10 w-10 opacity-50 relative"
                  strokeWidth={2}
                />
              </div>
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />

            {/* Category */}
            {article.category && (
              <div className="absolute top-4 left-4 z-10">
                <Badge
                  variant="brand"
                  className="shadow-lg shadow-brand-500/25 px-3 py-1 text-[10px] uppercase tracking-[0.16em] font-black ring-1 ring-inset ring-white/20 rounded-full backdrop-blur-md"
                >
                  {article.category}
                </Badge>
              </div>
            )}

            {/* Bookmark */}
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onBookmark();
              }}
              aria-label={bookmarked ? "Remove from reading list" : "Save"}
              className={`absolute top-3 right-3 z-20 grid place-items-center w-9 h-9 rounded-full backdrop-blur-xl border transition-all shadow-lg shadow-black/20 hover:scale-110 ${
                bookmarked
                  ? "bg-amber-500 text-white border-amber-500/40"
                  : "bg-white/15 text-white border-white/25 hover:bg-white/25"
              }`}
            >
              {bookmarked ? (
                <BookmarkCheck className="h-4 w-4" strokeWidth={2.5} />
              ) : (
                <Bookmark className="h-4 w-4" strokeWidth={2.5} />
              )}
            </button>
          </div>

          <div className="p-6 lg:p-7 flex-1 flex flex-col relative">
            <h3 className="font-bold text-lg lg:text-xl leading-snug mb-3 group-hover:text-[var(--primary)] transition-colors duration-300 line-clamp-2 tracking-tight">
              {article.title}
            </h3>
            <p className="text-[var(--fg-muted)] text-sm mb-6 line-clamp-3 flex-1 leading-relaxed font-medium">
              {article.excerpt}
            </p>

            <div className="flex items-center gap-4 text-[10px] uppercase tracking-[0.14em] font-bold text-[var(--fg-muted)] pt-4 border-t border-[var(--border)]">
              <span className="flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" strokeWidth={2.5} />
                {formatDate(article.createdAt)}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" strokeWidth={2.5} />
                {readTime} min
              </span>
              <span className="ml-auto text-[var(--primary)] group-hover:translate-x-1 transition-transform duration-300">
                <ArrowUpRight className="h-4 w-4" strokeWidth={2.5} />
              </span>
            </div>
          </div>

          <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand-500/0 to-transparent group-hover:via-brand-500/60 transition-all duration-500" />
        </div>
      </Link>
    </motion.div>
  );
}

/* ========================================================================== */
/*                          ARTICLE ROW (LIST)                                */
/* ========================================================================== */

function ArticleRow({
  article,
  index,
  readTime,
  bookmarked,
  onBookmark,
}: {
  article: Article;
  index: number;
  readTime: number;
  bookmarked: boolean;
  onBookmark: () => void;
}) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ delay: index * 0.04, duration: 0.5, ease: EASE }}
      className="relative group"
    >
      <Link href={`/blog/${article.slug}`} className="block">
        <div className="relative rounded-2xl overflow-hidden bg-[var(--card)]/70 backdrop-blur-md border border-[var(--border)] hover:border-[var(--primary)]/40 hover:shadow-xl hover:shadow-black/[0.04] transition-all duration-500">
          <div className="flex flex-col sm:flex-row items-stretch">
            <div className="relative w-full sm:w-56 aspect-video sm:aspect-[4/3] shrink-0 overflow-hidden bg-[var(--bg-soft)]">
              {article.coverImage ? (
                <Image
                  src={article.coverImage}
                  alt={article.title ? `${article.title} — Netrokona Collectorate School` : "Netrokona Collectorate School blog article"}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-700"
                  unoptimized
                />
              ) : (
                <div className="absolute inset-0 gradient-brand grid place-items-center text-white">
                  <BookOpen className="h-8 w-8 opacity-50" strokeWidth={2} />
                </div>
              )}
            </div>

            <div className="flex-1 p-5 sm:p-6 flex flex-col min-w-0">
              <div className="flex items-start justify-between gap-3 mb-2">
                {article.category && (
                  <Badge
                    variant="brand"
                    className="px-2.5 py-1 text-[9px] uppercase tracking-[0.16em] font-black rounded-full"
                  >
                    {article.category}
                  </Badge>
                )}
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onBookmark();
                  }}
                  aria-label={
                    bookmarked ? "Remove from reading list" : "Save"
                  }
                  className={`grid place-items-center w-8 h-8 rounded-full border transition-all ${
                    bookmarked
                      ? "bg-amber-500/10 text-amber-500 border-amber-500/30"
                      : "bg-[var(--bg-soft)] text-[var(--fg-muted)] border-[var(--border)] hover:text-amber-500 hover:border-amber-500/30"
                  }`}
                >
                  {bookmarked ? (
                    <BookmarkCheck className="h-3.5 w-3.5" strokeWidth={2.5} />
                  ) : (
                    <Bookmark className="h-3.5 w-3.5" strokeWidth={2.5} />
                  )}
                </button>
              </div>

              <h3 className="font-bold text-base sm:text-lg leading-snug mb-2 group-hover:text-[var(--primary)] transition-colors line-clamp-2 tracking-tight">
                {article.title}
              </h3>
              <p className="text-[var(--fg-muted)] text-sm mb-3 line-clamp-2 leading-relaxed font-medium">
                {article.excerpt}
              </p>

              <div className="flex items-center gap-4 text-[10px] uppercase tracking-[0.14em] font-bold text-[var(--fg-muted)] mt-auto">
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-3 w-3" strokeWidth={2.5} />
                  {formatDate(article.createdAt)}
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="h-3 w-3" strokeWidth={2.5} />
                  {readTime} min
                </span>
                <span className="ml-auto text-[var(--primary)] hidden sm:inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                  Read
                  <ArrowRight className="h-3 w-3" strokeWidth={2.5} />
                </span>
              </div>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

/* ========================================================================== */
/*                             EMPTY STATE                                    */
/* ========================================================================== */

function EmptyState({
  hasArticles,
  onReset,
}: {
  hasArticles: boolean;
  onReset: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: EASE }}
      className="relative text-center py-24 rounded-[2.5rem] border border-dashed border-[var(--border)] bg-[var(--card)]/40 backdrop-blur-md overflow-hidden"
    >
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-brand-500/[0.06] rounded-full blur-3xl -z-10" />

      <div className="inline-flex w-24 h-24 rounded-full bg-gradient-to-br from-brand-500/15 to-transparent ring-1 ring-brand-500/20 items-center justify-center mb-6 relative">
        <div className="absolute inset-0 -m-3 bg-brand-500/10 rounded-full blur-2xl" />
        <div className="relative w-16 h-16 rounded-full bg-[var(--bg-soft)] ring-1 ring-[var(--border)] grid place-items-center">
          {hasArticles ? (
            <Search
              className="h-8 w-8 text-[var(--fg-muted)] opacity-60"
              strokeWidth={2.5}
            />
          ) : (
            <BookOpen
              className="h-8 w-8 text-[var(--fg-muted)] opacity-60"
              strokeWidth={2.5}
            />
          )}
        </div>
      </div>
      <h3 className="text-xl font-bold mb-2 tracking-tight">
        {hasArticles ? "No articles match your filters" : "No articles yet"}
      </h3>
      <p className="text-sm text-[var(--fg-muted)] font-medium max-w-sm mx-auto mb-6">
        {hasArticles
          ? "Try adjusting your search, category, or view toggle."
          : "Check back soon — the school will publish insights, notices, and stories from the NCS community."}
      </p>
      {hasArticles && (
        <Button onClick={onReset} variant="outline" className="rounded-xl">
          <X className="mr-2 h-4 w-4" /> Clear filters
        </Button>
      )}
    </motion.div>
  );
}

/* ========================================================================== */
/*                           SKELETONS                                       */
/* ========================================================================== */

function BlogSkeletons() {
  return (
    <div className="space-y-10">
      <div className="rounded-[2.5rem] overflow-hidden border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md">
        <div className="grid lg:grid-cols-2">
          <Skeleton className="aspect-video lg:aspect-auto lg:h-full min-h-[400px] rounded-none" />
          <div className="p-8 lg:p-14 space-y-4">
            <Skeleton className="h-6 w-24 rounded-full" />
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-12 w-4/5 rounded-xl" />
            <div className="space-y-2 pt-2">
              <Skeleton className="h-4 w-full rounded" />
              <Skeleton className="h-4 w-11/12 rounded" />
              <Skeleton className="h-4 w-9/12 rounded" />
            </div>
            <div className="flex gap-3 pt-4">
              <Skeleton className="h-8 w-28 rounded-full" />
              <Skeleton className="h-8 w-24 rounded-full" />
            </div>
          </div>
        </div>
      </div>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {[1, 2, 3].map((n) => (
          <div
            key={n}
            className="rounded-[2rem] overflow-hidden border border-[var(--border)] bg-[var(--card)]/60"
          >
            <Skeleton className="aspect-[4/3] rounded-none" />
            <div className="p-7 space-y-3">
              <Skeleton className="h-6 w-full rounded-lg" />
              <Skeleton className="h-6 w-3/4 rounded-lg" />
              <div className="space-y-2 pt-2">
                <Skeleton className="h-3 w-full rounded" />
                <Skeleton className="h-3 w-11/12 rounded" />
                <Skeleton className="h-3 w-9/12 rounded" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ========================================================================== */
/*                           NEWSLETTER CTA                                   */
/* ========================================================================== */

function NewsletterCTA() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.7, ease: EASE }}
      className="relative mt-8 rounded-[2.5rem] overflow-hidden border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md p-8 lg:p-14 text-center"
    >
      <div className="absolute inset-0 -z-10">
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[700px] h-[700px] bg-brand-500/[0.08] rounded-full blur-3xl" />
        <div className="absolute -bottom-24 left-1/4 w-[400px] h-[400px] bg-amber-500/[0.06] rounded-full blur-3xl" />
        <div className="absolute -bottom-24 right-1/4 w-[400px] h-[400px] bg-blue-500/[0.06] rounded-full blur-3xl" />
      </div>

      <Badge
        variant="brand"
        className="mb-5 px-4 py-1.5 text-[11px] uppercase tracking-[0.18em] rounded-full shadow-lg shadow-brand-500/20 backdrop-blur-md"
      >
        <Sparkles className="h-3.5 w-3.5 mr-2" /> Stay in the Loop
      </Badge>

      <h3 className="text-3xl lg:text-4xl font-black font-display tracking-tight mb-4 max-w-2xl mx-auto">
        Never Miss a{" "}
        <span className="gradient-text">School Story</span>
      </h3>
      <p className="text-[var(--fg-muted)] text-lg font-medium leading-relaxed max-w-xl mx-auto mb-8">
        Follow our Facebook page for the latest articles, notices, and
        celebrations from the NCS community.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <a
          href="https://www.facebook.com/p/Netrakona-Collectorate-School-100063856718814/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl gradient-brand shadow-glow text-white font-bold text-sm group/cta hover:shadow-xl transition-shadow"
        >
          <Star className="h-4 w-4" />
          Follow on Facebook
          <ArrowRight className="h-4 w-4 group-hover/cta:translate-x-1 transition-transform" />
        </a>
        <a
          href="/contact"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-[var(--border)] bg-[var(--card)] hover:border-brand-500/40 text-[var(--fg)] font-bold text-sm transition-colors"
        >
          <Mail className="h-4 w-4" />
          Contact the School
        </a>
      </div>

      {/* Decorative icons */}
      <div className="pointer-events-none absolute inset-0 -z-[1]">
        <Star className="absolute top-10 left-10 h-6 w-6 text-amber-500/20" />
        <Compass className="absolute bottom-12 right-12 h-8 w-8 text-blue-500/20" />
        <Zap className="absolute top-16 right-20 h-6 w-6 text-brand-500/20" />
        <Award className="absolute bottom-16 left-24 h-6 w-6 text-emerald-500/20" />
        <Tag className="absolute top-24 left-1/3 h-5 w-5 text-rose-500/20" />
      </div>
    </motion.div>
  );
}
