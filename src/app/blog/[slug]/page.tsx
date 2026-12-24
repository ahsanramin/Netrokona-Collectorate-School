"use client";

/* Aurum Prime X page layer — premium navy, emerald, gold and cream design. */

import {
  useEffect,
  useState,
  useMemo,
  useRef,
  useCallback,
} from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { api, extractArray } from "@/lib/api";
import { demoArticles } from "@/lib/demo-content";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  Calendar,
  Clock,
  ArrowLeft,
  Eye,
  Share2,
  Link as LinkIcon,
  CheckCircle2,
  FileQuestion,
  Sparkles,
  User,
  Bookmark,
  BookmarkCheck,
  Facebook,
  Twitter,
  Linkedin,
  MessageCircle,
  Copy,
  Printer,
  ArrowUp,
  ArrowRight,
  ArrowUpRight,
  ChevronRight,
  List,
  X,
  BookOpen,
  Tag,
  TrendingUp,
  Award,
  Compass,
  Star,
  RefreshCw,
  Mail,
  Flame,
  Quote as QuoteIcon,
  Home,
  ChevronDown,
  Layers,
  Zap,
} from "lucide-react";
import {
  motion,
  AnimatePresence,
  useScroll,
  useSpring,
} from "framer-motion";

/* -------------------------------------------------------------------------- */
/*                                   CONFIG                                   */
/* -------------------------------------------------------------------------- */

const SCHOOL = {
  name: "Netrokona Collectorate School",
  shortName: "NCS",
  established: 2016,
  eiin: "138346",
  facebook:
    "https://www.facebook.com/p/Netrakona-Collectorate-School-100063856718814/",
};

const BOOKMARK_KEY = "ncs_blog_bookmarks_v1";
const EASE = [0.22, 1, 0.36, 1] as const;

type Article = {
  _id?: string;
  title: string;
  slug: string;
  content?: string;
  excerpt?: string;
  category?: string;
  coverImage?: string | null;
  authorName?: string;
  authorAvatar?: string;
  createdAt?: string | Date;
  readTime?: number;
  views?: number;
  tags?: string[];
};

/* -------------------------------------------------------------------------- */
/*                                  HELPERS                                   */
/* -------------------------------------------------------------------------- */

function formatDate(dateInput?: string | Date) {
  if (!dateInput) return "Recent";
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return "Recent";
  return d.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function getTimestamp(a: Article): number {
  if (!a?.createdAt) return 0;
  const t = new Date(a.createdAt).getTime();
  return isNaN(t) ? 0 : t;
}

function stripHtml(html?: string) {
  if (!html) return "";
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function wordCount(text?: string) {
  if (!text) return 0;
  return stripHtml(text).split(/\s+/).filter(Boolean).length;
}

function looksLikeHtml(text?: string) {
  if (!text) return false;
  return /<\/?[a-z][\s\S]*>/i.test(text);
}

/* -------------------------------------------------------------------------- */
/*                          BOOKMARKS (localStorage)                          */
/* -------------------------------------------------------------------------- */

function useBookmark(slug?: string) {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!slug) return;
    try {
      const raw = localStorage.getItem(BOOKMARK_KEY);
      const arr: string[] = raw ? JSON.parse(raw) : [];
      setSaved(arr.includes(slug));
    } catch {
      /* noop */
    }
  }, [slug]);

  const toggle = useCallback(() => {
    if (!slug) return;
    try {
      const raw = localStorage.getItem(BOOKMARK_KEY);
      const arr: string[] = raw ? JSON.parse(raw) : [];
      const next = arr.includes(slug)
        ? arr.filter((s) => s !== slug)
        : [...arr, slug];
      localStorage.setItem(BOOKMARK_KEY, JSON.stringify(next));
      setSaved(next.includes(slug));
      toast.success(
        next.includes(slug)
          ? "Saved to your reading list"
          : "Removed from reading list"
      );
    } catch {
      /* noop */
    }
  }, [slug]);

  return { saved, toggle };
}

/* -------------------------------------------------------------------------- */
/*                                MAIN PAGE                                   */
/* -------------------------------------------------------------------------- */

export default function BlogDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();

  /* ------------------ article + navigation state ------------------ */
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [prev, setPrev] = useState<Article | null>(null);
  const [next, setNext] = useState<Article | null>(null);
  const [related, setRelated] = useState<Article[]>([]);

  /* ------------------ ui state ------------------ */
  const [copied, setCopied] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [toc, setToc] = useState<
    { id: string; text: string; level: number }[]
  >([]);
  const [activeId, setActiveId] = useState<string>("");

  const contentRef = useRef<HTMLDivElement>(null);
  const shareMenuRef = useRef<HTMLDivElement>(null);
  const { saved, toggle: toggleBookmark } = useBookmark(slug);

  /* ------------------ reading progress ------------------ */
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 24,
    restDelta: 0.001,
  });

  const [progressPct, setProgressPct] = useState(0);
  useEffect(() => {
    const unsub = scrollYProgress.on("change", (v) =>
      setProgressPct(Math.round(v * 100))
    );
    return () => unsub();
  }, [scrollYProgress]);

  /* ------------------ back-to-top visibility ------------------ */
  useEffect(() => {
    const onScroll = () => setShowBackToTop(window.scrollY > 600);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* ------------------ click-outside for share menu ------------------ */
  useEffect(() => {
    if (!shareOpen) return;
    const onClick = (e: MouseEvent) => {
      if (
        shareMenuRef.current &&
        !shareMenuRef.current.contains(e.target as Node)
      ) {
        setShareOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [shareOpen]);

  /* ------------------ load article + related ------------------ */
  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const r = await api.get<any>(`/api/articles/slug/${slug}`);
      const data: Article = r?.data || r;

      if (!data || !data.title) {
        const allRes = await api.get<any>("/api/articles");
        const real = extractArray<Article>(allRes);
        const demo = real.length === 0 ? demoArticles.find((a) => a.slug === slug) : undefined;
        if (demo) {
          setArticle(demo as Article);
          setRelated(demoArticles.filter((a) => a.slug !== slug).slice(0, 3) as Article[]);
          setError(null);
        } else {
          setArticle(null);
        }
        return;
      }
      setArticle(data);

      // Load siblings + related in parallel
      try {
        const allRes = await api.get<any>("/api/articles");
        const list = extractArray<Article>(allRes);
        const sorted = [...list].sort((a, b) => getTimestamp(b) - getTimestamp(a));

        const idx = sorted.findIndex((a) => a.slug === slug);
        if (idx > 0) setNext(sorted[idx - 1]);
        if (idx < sorted.length - 1) setPrev(sorted[idx + 1]);

        const others = sorted.filter((a) => a.slug !== slug);
        const sameCategory = others.filter(
          (a) => a.category && a.category === data.category
        );
        const rest = others.filter((a) => a.category !== data.category);
        setRelated([...sameCategory, ...rest].slice(0, 3));
      } catch {
        /* related is optional */
      }
    } catch (err: any) {
      try {
        const allRes = await api.get<any>("/api/articles");
        const real = extractArray<Article>(allRes);
        const demo = real.length === 0 ? demoArticles.find((a) => a.slug === slug) : undefined;
        if (demo) {
          setArticle(demo as Article);
          setRelated(demoArticles.filter((a) => a.slug !== slug).slice(0, 3) as Article[]);
          setError(null);
        } else {
          setError(err?.message || "We could not load this article right now.");
          setArticle(null);
        }
      } catch {
        setError(err?.message || "We could not load this article right now.");
        setArticle(null);
      }
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    if (slug) void load();
  }, [slug, load]);

  /* ------------------ TOC injection + scroll-spy ------------------ */
  useEffect(() => {
    if (!article || loading) return;
    if (!contentRef.current) return;
    if (!looksLikeHtml(article.content)) {
      setToc([]);
      return;
    }

    // Wait one frame so dangerouslySetInnerHTML content is in the DOM
    const timer = setTimeout(() => {
      if (!contentRef.current) return;
      const headings = contentRef.current.querySelectorAll<HTMLHeadingElement>(
        "h2, h3"
      );
      const items: { id: string; text: string; level: number }[] = [];
      headings.forEach((h, i) => {
        const id = h.id || `article-section-${i}`;
        h.id = id;
        items.push({
          id,
          text: h.textContent || "",
          level: h.tagName === "H2" ? 2 : 3,
        });
      });
      setToc(items);

      if (items.length === 0) return;
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) setActiveId(entry.target.id);
          });
        },
        { rootMargin: "-100px 0px -70% 0px" }
      );
      headings.forEach((h) => observer.observe(h));
      // cleanup captured by outer effect return not available; disconnect on next run
      (contentRef.current as any)._observer = observer;
    }, 80);

    return () => {
      clearTimeout(timer);
      const obs = (contentRef.current as any)?._observer;
      if (obs) obs.disconnect();
    };
  }, [article, loading]);

  /* ------------------ data-driven stats ------------------ */
  const wordTotal = useMemo(
    () => wordCount(article?.content),
    [article?.content]
  );
  const computedReadTime = useMemo(
    () => article?.readTime || Math.max(1, Math.ceil(wordTotal / 200)),
    [article?.readTime, wordTotal]
  );
  const minutesRemaining = useMemo(
    () => Math.max(0, Math.ceil(computedReadTime * (1 - progressPct / 100))),
    [computedReadTime, progressPct]
  );

  /* ------------------ sharing ------------------ */
  const shareUrl = useMemo(() => {
    if (typeof window === "undefined") return "";
    return window.location.href;
  }, []);

  const shareText = article?.title || "An article from NCS";

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied to clipboard!");
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
      setShareOpen(false);
    } catch {
      toast.error("Could not copy link.");
    }
  };

  const shareSocial = (platform: "facebook" | "twitter" | "linkedin" | "whatsapp") => {
    const url = encodeURIComponent(shareUrl);
    const text = encodeURIComponent(shareText);
    const targets: Record<typeof platform, string> = {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
      twitter: `https://twitter.com/intent/tweet?text=${text}&url=${url}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
      whatsapp: `https://wa.me/?text=${text}%20${url}`,
    };
    window.open(targets[platform], "_blank", "noopener,noreferrer");
    setShareOpen(false);
  };

  const scrollToTop = () =>
    window.scrollTo({ top: 0, behavior: "smooth" });

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      const y = el.getBoundingClientRect().top + window.scrollY - 96;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  /* ====================================================================== */
  /*                              LOADING SKELETON                          */
  /* ====================================================================== */
  if (loading) {
    return (
      <div className="relative max-w-5xl mx-auto px-4 py-20 space-y-8 bg-[var(--bg)] min-h-screen overflow-hidden">
        <div className="absolute top-20 left-1/4 w-[400px] h-[400px] bg-brand-500/[0.06] rounded-full blur-3xl -z-10 pointer-events-none" />
        <Skeleton className="h-7 w-40 rounded-full" />
        <div className="space-y-4">
          <Skeleton className="h-14 w-full rounded-2xl" />
          <Skeleton className="h-14 w-3/4 rounded-2xl" />
        </div>
        <div className="flex gap-3 pt-2">
          <Skeleton className="h-8 w-28 rounded-full" />
          <Skeleton className="h-8 w-24 rounded-full" />
          <Skeleton className="h-8 w-24 rounded-full" />
        </div>
        <Skeleton className="aspect-video w-full rounded-3xl mt-10" />
        <div className="space-y-3 pt-6">
          <Skeleton className="h-4 w-full rounded" />
          <Skeleton className="h-4 w-11/12 rounded" />
          <Skeleton className="h-4 w-10/12 rounded" />
          <Skeleton className="h-4 w-9/12 rounded" />
        </div>
      </div>
    );
  }

  /* ====================================================================== */
  /*                              ERROR STATE                               */
  /* ====================================================================== */
  if (error) {
    return (
      <div className="relative max-w-4xl mx-auto px-4 py-32 text-center flex flex-col items-center justify-center min-h-[60vh] bg-[var(--bg)] overflow-hidden">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-red-500/[0.06] rounded-full blur-3xl -z-10 pointer-events-none" />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE }}
          className="relative"
        >
          <div className="inline-flex w-20 h-20 rounded-2xl bg-red-500/10 ring-1 ring-red-500/20 items-center justify-center mb-6">
            <FileQuestion className="h-10 w-10 text-red-500" strokeWidth={2.5} />
          </div>
          <h1 className="text-3xl sm:text-4xl font-black mb-4 tracking-tight">
            Something went <span className="gradient-text">wrong</span>
          </h1>
          <p className="text-[var(--fg-muted)] mb-8 max-w-md mx-auto leading-relaxed font-medium">
            {error}
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Button onClick={() => void load()} variant="outline" className="rounded-xl">
              <RefreshCw className="h-4 w-4 mr-2" /> Try Again
            </Button>
            <Button
              onClick={() => router.push("/blog")}
              size="lg"
              className="rounded-xl gradient-brand shadow-glow group"
            >
              <ArrowLeft className="h-4 w-4 mr-2 transition-transform duration-300 group-hover:-translate-x-1" />{" "}
              Back to Blog
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  /* ====================================================================== */
  /*                            NOT FOUND STATE                             */
  /* ====================================================================== */
  if (!article) {
    return (
      <div className="relative max-w-4xl mx-auto px-4 py-32 text-center flex flex-col items-center justify-center min-h-[60vh] bg-[var(--bg)] overflow-hidden">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-amber-500/[0.05] rounded-full blur-3xl -z-10 pointer-events-none" />
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE }}
          className="relative"
        >
          <div className="relative inline-flex mb-8">
            <div className="absolute inset-0 -m-4 bg-amber-500/20 rounded-full blur-2xl" />
            <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-amber-500/20 to-amber-500/5 ring-1 ring-amber-500/25 grid place-items-center shadow-lg shadow-amber-500/10">
              <div className="w-16 h-16 rounded-full bg-amber-500/10 grid place-items-center">
                <FileQuestion className="h-9 w-9 text-amber-500" strokeWidth={2.5} />
              </div>
            </div>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black mb-4 tracking-tight">
            Article <span className="gradient-text">not found</span>
          </h1>
          <p className="text-[var(--fg-muted)] mb-8 max-w-md mx-auto leading-relaxed font-medium">
            The article you're looking for doesn't exist, or the URL slug is
            incorrect.
          </p>
          <Button
            onClick={() => router.push("/blog")}
            size="lg"
            className="rounded-xl gradient-brand shadow-glow group"
          >
            <ArrowLeft className="h-4 w-4 mr-2 transition-transform duration-300 group-hover:-translate-x-1" />{" "}
            Back to Blog
          </Button>
        </motion.div>
      </div>
    );
  }

  /* ====================================================================== */
  /*                                MAIN PAGE                               */
  /* ====================================================================== */

  const isHtml = looksLikeHtml(article.content);

  return (
    <article
      ref={contentRef as any}
      className="relative bg-[var(--bg)] min-h-screen overflow-hidden pb-24"
    >
      {/* Reading progress bar */}
      <motion.div
        style={{ scaleX: progress }}
        className="fixed top-0 left-0 right-0 h-[3px] origin-left z-[60] bg-gradient-to-r from-brand-500 via-amber-500 to-brand-500 shadow-[0_0_12px_rgba(0,0,0,0.15)]"
      />

      {/* Ambient background glows */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-brand-500/[0.04] rounded-full blur-[120px] pointer-events-none -z-10" />
      <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-blue-500/[0.03] rounded-full blur-[100px] pointer-events-none -z-10" />
      <div
        className="absolute inset-0 -z-10 opacity-[0.02] pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)",
          backgroundSize: "28px 28px",
        }}
      />

      {/* ================= FLOATING READING STATS CHIP ================= */}
      <AnimatePresence>
        {progressPct > 5 && progressPct < 100 && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.9 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="fixed top-4 left-1/2 -translate-x-1/2 z-50 hidden md:block"
          >
            <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-[var(--card)]/85 backdrop-blur-xl border border-[var(--border)] shadow-lg shadow-black/[0.06]">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-500 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-500" />
              </span>
              <span className="text-[11px] font-bold text-[var(--fg)] tabular-nums">
                {progressPct}% read
              </span>
              <span className="w-px h-3 bg-[var(--border)]" />
              <span className="text-[11px] font-bold text-[var(--fg-muted)] tabular-nums">
                {minutesRemaining} min left
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ================= HERO (TEXT-ONLY) ================= */}
      <div className="relative w-full max-w-5xl mx-auto px-4 lg:px-8 pt-24 sm:pt-28 pb-12 z-10">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE }}
        >
          {/* Breadcrumb + category row */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] font-bold text-[var(--fg)] hover:text-[var(--primary)] bg-[var(--card)]/60 backdrop-blur-xl px-4 py-2 rounded-full border border-[var(--border)] ring-1 ring-inset ring-white/[0.04] transition-all duration-300 hover:-translate-x-0.5 group/back"
            >
              <ArrowLeft
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover/back:-translate-x-0.5"
                strokeWidth={2.5}
              />
              Back to articles
            </Link>
            <Badge
              variant="brand"
              className="px-4 py-1.5 text-[11px] uppercase tracking-[0.16em] font-black shadow-xl shadow-[var(--primary)]/25 rounded-full backdrop-blur-md ring-1 ring-inset ring-white/20"
            >
              <Sparkles className="h-3 w-3 mr-1.5" />
              {article.category || "General"}
            </Badge>
          </div>

          {/* Title */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black font-display leading-[1.06] mb-8 text-[var(--fg)] tracking-tight">
            {article.title}
          </h1>

          {/* Meta info */}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-4 text-xs font-bold text-[var(--fg-muted)] pb-8 border-b border-[var(--border)]">
            <span className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full gradient-brand text-white grid place-items-center text-[11px] font-black shadow-lg shadow-brand-500/25 ring-1 ring-white/20">
                {(article.authorName || "A").charAt(0)}
              </div>
              <div className="flex flex-col leading-tight">
                <span className="tracking-tight text-sm text-[var(--fg)]">
                  {article.authorName || "Administrator"}
                </span>
                <span className="text-[10px] uppercase tracking-[0.15em] text-[var(--fg-muted)] font-bold">
                  {SCHOOL.shortName}
                </span>
              </div>
            </span>
            <span className="flex items-center gap-1.5">
              <Calendar className="h-4 w-4" strokeWidth={2.5} />
              {formatDate(article.createdAt)}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="h-4 w-4" strokeWidth={2.5} />
              {computedReadTime} min read
            </span>
            <span className="flex items-center gap-1.5">
              <Eye className="h-4 w-4" strokeWidth={2.5} />
              {article.views || 0} views
            </span>
            <span className="flex items-center gap-1.5">
              <BookOpen className="h-4 w-4" strokeWidth={2.5} />
              {wordTotal} words
            </span>

            {/* Action buttons — bookmark + share dropdown */}
            <div className="ml-auto flex items-center gap-2 relative" ref={shareMenuRef}>
              <button
                type="button"
                onClick={toggleBookmark}
                aria-label={saved ? "Remove bookmark" : "Save article"}
                className={`relative inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[11px] uppercase tracking-[0.14em] font-black border transition-all duration-300 hover:scale-105 ${
                  saved
                    ? "bg-amber-500 text-white border-amber-500/40 shadow-md shadow-amber-500/25"
                    : "bg-[var(--card)]/80 text-[var(--fg)] border-[var(--border)] hover:border-amber-500/40 hover:text-amber-500"
                }`}
              >
                {saved ? (
                  <BookmarkCheck className="h-3.5 w-3.5" strokeWidth={2.5} />
                ) : (
                  <Bookmark className="h-3.5 w-3.5" strokeWidth={2.5} />
                )}
                <span className="hidden sm:inline">
                  {saved ? "Saved" : "Save"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setShareOpen((v) => !v)}
                aria-label="Share article"
                aria-expanded={shareOpen}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[11px] uppercase tracking-[0.14em] font-black border border-[var(--border)] bg-[var(--card)]/80 text-[var(--fg)] hover:border-brand-500/40 hover:text-brand-500 transition-all duration-300 hover:scale-105"
              >
                <Share2 className="h-3.5 w-3.5" strokeWidth={2.5} />
                <span className="hidden sm:inline">Share</span>
              </button>

              <AnimatePresence>
                {shareOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.95 }}
                    transition={{ duration: 0.2, ease: EASE }}
                    className="absolute top-full right-0 mt-2 w-56 rounded-2xl border border-[var(--border)] bg-[var(--card)]/95 backdrop-blur-xl shadow-2xl shadow-black/[0.08] p-2 z-50"
                  >
                    <button
                      onClick={copyLink}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-[var(--bg-soft)] text-[var(--fg)] text-sm font-bold transition text-left"
                    >
                      {copied ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                      ) : (
                        <Copy className="h-4 w-4 text-[var(--fg-muted)]" />
                      )}
                      {copied ? "Copied!" : "Copy link"}
                    </button>
                    <div className="my-1 h-px bg-[var(--border)]" />
                    <button
                      onClick={() => shareSocial("facebook")}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-blue-500/10 text-[var(--fg)] text-sm font-bold transition text-left"
                    >
                      <Facebook className="h-4 w-4 text-blue-500" />
                      Facebook
                    </button>
                    <button
                      onClick={() => shareSocial("twitter")}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-sky-500/10 text-[var(--fg)] text-sm font-bold transition text-left"
                    >
                      <Twitter className="h-4 w-4 text-sky-500" />
                      Twitter / X
                    </button>
                    <button
                      onClick={() => shareSocial("whatsapp")}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-emerald-500/10 text-[var(--fg)] text-sm font-bold transition text-left"
                    >
                      <MessageCircle className="h-4 w-4 text-emerald-500" />
                      WhatsApp
                    </button>
                    <button
                      onClick={() => shareSocial("linkedin")}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-blue-500/10 text-[var(--fg)] text-sm font-bold transition text-left"
                    >
                      <Linkedin className="h-4 w-4 text-blue-600" />
                      LinkedIn
                    </button>
                    <div className="my-1 h-px bg-[var(--border)]" />
                    <button
                      onClick={() => {
                        window.print();
                        setShareOpen(false);
                      }}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-[var(--bg-soft)] text-[var(--fg)] text-sm font-bold transition text-left"
                    >
                      <Printer className="h-4 w-4 text-[var(--fg-muted)]" />
                      Print article
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      </div>

      {/* ================= COVER IMAGE ================= */}
      {article.coverImage && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1, ease: EASE }}
          className="relative w-full max-w-6xl mx-auto px-4 lg:px-8 mb-16 z-10"
        >
          <div
            onClick={() => setLightboxOpen(true)}
            className="relative rounded-[2rem] overflow-hidden shadow-2xl shadow-black/[0.1] border border-[var(--border)] bg-[var(--card)] cursor-zoom-in group"
          >
            <Image
              src={article.coverImage}
              alt={article.title ? `${article.title} — Netrokona Collectorate School` : "Netrokona Collectorate School blog article"}
              width={0}
              height={0}
              sizes="100vw"
              className="w-full h-auto object-contain transition-transform duration-700 group-hover:scale-[1.01]"
              priority
              unoptimized
            />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300 pointer-events-none" />
            <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-xl text-white text-[10px] font-black uppercase tracking-[0.15em] ring-1 ring-white/20">
                <Eye className="h-3 w-3" /> Click to expand
              </span>
            </div>
          </div>
        </motion.div>
      )}

      {/* ================= BODY GRID ================= */}
      <div className="max-w-6xl mx-auto px-4 lg:px-8 relative z-10">
        <div className="grid xl:grid-cols-[minmax(0,1fr)_260px] gap-12 xl:gap-16">
          {/* ================= ARTICLE CONTENT COLUMN ================= */}
          <div className="max-w-3xl w-full mx-auto xl:mx-0">
            {/* Floating share rail (mobile-hidden, xl-only) */}
            <div className="absolute left-0 top-0 -translate-x-16 hidden 2xl:block">
              <div className="sticky top-32 flex flex-col gap-3">
                <div className="absolute inset-0 -m-3 bg-brand-500/[0.08] rounded-full blur-2xl pointer-events-none" />
                <button
                  onClick={copyLink}
                  title="Copy link"
                  className="relative w-11 h-11 rounded-full bg-[var(--card)]/80 backdrop-blur-md border border-[var(--border)] shadow-xl shadow-black/[0.04] grid place-items-center hover:bg-[var(--primary)] hover:text-white hover:border-[var(--primary)] hover:shadow-lg hover:shadow-[var(--primary)]/25 transition-all duration-300 group ring-1 ring-inset ring-white/[0.05] hover:scale-110"
                >
                  {copied ? (
                    <CheckCircle2
                      className="h-4.5 w-4.5 text-emerald-500 group-hover:text-white transition-colors"
                      strokeWidth={2.5}
                    />
                  ) : (
                    <LinkIcon
                      className="h-4.5 w-4.5 text-[var(--fg-muted)] group-hover:text-white transition-colors"
                      strokeWidth={2.5}
                    />
                  )}
                </button>
                <button
                  onClick={toggleBookmark}
                  title={saved ? "Remove bookmark" : "Save"}
                  className={`relative w-11 h-11 rounded-full border shadow-xl shadow-black/[0.04] grid place-items-center transition-all duration-300 ring-1 ring-inset ring-white/[0.05] hover:scale-110 ${
                    saved
                      ? "bg-amber-500 text-white border-amber-500/40"
                      : "bg-[var(--card)]/80 backdrop-blur-md border-[var(--border)] hover:bg-amber-500 hover:text-white hover:border-amber-500"
                  }`}
                >
                  {saved ? (
                    <BookmarkCheck className="h-4.5 w-4.5" strokeWidth={2.5} />
                  ) : (
                    <Bookmark className="h-4.5 w-4.5" strokeWidth={2.5} />
                  )}
                </button>
              </div>
            </div>

            {/* Article body */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2, ease: EASE }}
              className="prose prose-lg dark:prose-invert max-w-none
                prose-headings:font-display prose-headings:font-bold prose-headings:text-[var(--fg)] prose-headings:tracking-tight
                prose-h2:text-3xl prose-h2:mt-12 prose-h2:mb-5 prose-h2:pb-3 prose-h2:border-b prose-h2:border-[var(--border)] prose-h2:scroll-mt-24
                prose-h3:text-2xl prose-h3:mt-10 prose-h3:mb-4 prose-h3:scroll-mt-24
                prose-p:text-[var(--fg-muted)] prose-p:leading-loose prose-p:mb-6
                prose-strong:text-[var(--fg)] prose-strong:font-bold
                prose-blockquote:border-l-4 prose-blockquote:border-[var(--primary)] prose-blockquote:bg-[var(--bg-soft)] prose-blockquote:py-2 prose-blockquote:px-6 prose-blockquote:rounded-r-2xl prose-blockquote:not-italic prose-blockquote:text-[var(--fg)] prose-blockquote:font-medium
                prose-a:text-[var(--primary)] prose-a:no-underline prose-a:font-semibold hover:prose-a:underline prose-a:decoration-2 prose-a:underline-offset-4
                prose-img:rounded-3xl prose-img:shadow-2xl prose-img:shadow-black/[0.08] prose-img:border prose-img:border-[var(--border)]
                prose-code:bg-[var(--bg-soft)] prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded-md prose-code:text-[var(--primary)] prose-code:font-semibold prose-code:before:content-[''] prose-code:after:content-['']
                prose-pre:bg-[var(--card)] prose-pre:border prose-pre:border-[var(--border)] prose-pre:rounded-2xl prose-pre:shadow-lg
                prose-ul:space-y-2 prose-ol:space-y-2 prose-li:text-[var(--fg-muted)]
                prose-hr:border-[var(--border)] prose-hr:my-12
                whitespace-pre-wrap break-words"
              dangerouslySetInnerHTML={
                isHtml ? { __html: article.content || "" } : undefined
              }
            >
              {!isHtml ? article.content : undefined}
            </motion.div>

            {/* Tags + bottom share */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, ease: EASE }}
              className="mt-16 pt-10 border-t border-[var(--border)] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6"
            >
              <div className="flex flex-wrap gap-2">
                {article.tags && article.tags.length > 0 ? (
                  article.tags.map((t) => (
                    <Badge
                      key={t}
                      variant="secondary"
                      className="px-3.5 py-1.5 bg-[var(--bg-soft)] text-[var(--fg-muted)] hover:text-[var(--fg)] text-[11px] font-bold uppercase tracking-[0.1em] rounded-lg ring-1 ring-inset ring-[var(--border)] hover:ring-[var(--primary)]/30 hover:bg-[var(--primary)]/[0.06] hover:-translate-y-0.5 transition-all duration-300 cursor-default"
                    >
                      #{t}
                    </Badge>
                  ))
                ) : (
                  <span className="text-xs font-bold uppercase tracking-[0.15em] text-[var(--fg-muted)]">
                    <Tag className="h-3 w-3 inline mr-1.5" />
                    No tags
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <Button
                  onClick={toggleBookmark}
                  variant="outline"
                  className={`rounded-xl flex-1 sm:flex-none h-11 px-5 font-bold ring-1 ring-inset ring-white/[0.04] transition-all duration-300 ${
                    saved
                      ? "border-amber-500/40 bg-amber-500/[0.06] text-amber-600"
                      : "hover:border-amber-500/40 hover:bg-amber-500/[0.06] hover:text-amber-600"
                  }`}
                >
                  {saved ? (
                    <BookmarkCheck className="h-4 w-4 mr-2" strokeWidth={2.5} />
                  ) : (
                    <Bookmark className="h-4 w-4 mr-2" strokeWidth={2.5} />
                  )}
                  {saved ? "Saved" : "Save"}
                </Button>
                <Button
                  onClick={copyLink}
                  variant="outline"
                  className="rounded-xl flex-1 sm:flex-none h-11 px-5 font-bold ring-1 ring-inset ring-white/[0.04] hover:border-[var(--primary)]/40 hover:bg-[var(--primary)]/[0.06] hover:text-[var(--primary)] transition-all duration-300 group"
                >
                  {copied ? (
                    <CheckCircle2
                      className="h-4 w-4 mr-2 text-emerald-500"
                      strokeWidth={2.5}
                    />
                  ) : (
                    <LinkIcon
                      className="h-4 w-4 mr-2 transition-transform duration-300 group-hover:rotate-12"
                      strokeWidth={2.5}
                    />
                  )}
                  {copied ? "Copied!" : "Share"}
                </Button>
              </div>
            </motion.div>

            {/* Author card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, ease: EASE }}
              className="mt-12 relative rounded-3xl border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md p-6 sm:p-8 overflow-hidden group hover:border-brand-500/30 transition-colors duration-500"
            >
              <div className="absolute -top-16 -right-16 w-48 h-48 bg-brand-500/[0.06] rounded-full blur-3xl pointer-events-none group-hover:bg-brand-500/[0.12] transition-colors duration-500" />
              <div className="relative flex flex-col sm:flex-row items-start gap-5">
                <div className="shrink-0">
                  <div className="relative w-16 h-16 rounded-full gradient-brand grid place-items-center text-white text-2xl font-black shadow-lg shadow-brand-500/25 ring-2 ring-white/20">
                    {(article.authorName || "A").charAt(0)}
                    <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-[var(--card)] grid place-items-center">
                      <CheckCircle2 className="h-3 w-3 text-white" strokeWidth={3} />
                    </span>
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] uppercase tracking-[0.22em] font-black text-[var(--primary)] mb-1">
                    Written by
                  </p>
                  <h3 className="text-lg sm:text-xl font-black tracking-tight mb-1.5">
                    {article.authorName || "Administrator"}
                  </h3>
                  <p className="text-sm text-[var(--fg-muted)] font-medium leading-relaxed">
                    Contributing to the story of {SCHOOL.name} — sharing
                    insights, updates, and moments from our community since{" "}
                    {SCHOOL.established}.
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Prev / Next navigation */}
            {(prev || next) && (
              <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {prev ? (
                  <Link
                    href={`/blog/${prev.slug}`}
                    className="group relative rounded-2xl border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md p-5 hover:border-brand-500/40 hover:shadow-lg transition-all duration-300 overflow-hidden"
                  >
                    <div className="flex items-center gap-2 mb-2 text-[10px] uppercase tracking-[0.18em] font-black text-[var(--fg-muted)] group-hover:text-[var(--primary)] transition-colors">
                      <ArrowLeft
                        className="h-3 w-3 transition-transform duration-300 group-hover:-translate-x-1"
                        strokeWidth={2.5}
                      />
                      Previous article
                    </div>
                    <p className="font-bold text-sm leading-snug line-clamp-2 tracking-tight group-hover:text-[var(--primary)] transition-colors">
                      {prev.title}
                    </p>
                  </Link>
                ) : (
                  <div />
                )}
                {next ? (
                  <Link
                    href={`/blog/${next.slug}`}
                    className="group relative rounded-2xl border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md p-5 hover:border-brand-500/40 hover:shadow-lg transition-all duration-300 overflow-hidden text-right"
                  >
                    <div className="flex items-center justify-end gap-2 mb-2 text-[10px] uppercase tracking-[0.18em] font-black text-[var(--fg-muted)] group-hover:text-[var(--primary)] transition-colors">
                      Next article
                      <ArrowRight
                        className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-1"
                        strokeWidth={2.5}
                      />
                    </div>
                    <p className="font-bold text-sm leading-snug line-clamp-2 tracking-tight group-hover:text-[var(--primary)] transition-colors">
                      {next.title}
                    </p>
                  </Link>
                ) : (
                  <div />
                )}
              </div>
            )}
          </div>

          {/* ================= SIDEBAR (TOC) ================= */}
          <aside className="hidden xl:block">
            <div className="sticky top-28 space-y-6">
              {toc.length > 0 && (
                <div className="relative rounded-2xl border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md p-5 overflow-hidden">
                  <div className="absolute -top-10 -right-10 w-32 h-32 bg-brand-500/[0.06] rounded-full blur-2xl pointer-events-none" />
                  <h3 className="relative flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] font-black text-[var(--fg-muted)] mb-4">
                    <List className="h-3.5 w-3.5" /> In this article
                  </h3>
                  <ul className="relative space-y-1.5">
                    {toc.map((item) => {
                      const isActive = activeId === item.id;
                      return (
                        <li key={item.id}>
                          <button
                            onClick={() => scrollToSection(item.id)}
                            className={`w-full text-left text-xs font-semibold py-1.5 px-3 rounded-lg transition-all duration-300 border-l-2 ${
                              isActive
                                ? "border-[var(--primary)] bg-[var(--primary)]/[0.06] text-[var(--primary)]"
                                : "border-transparent text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-[var(--bg-soft)]"
                            } ${
                              item.level === 3 ? "pl-6 text-[11px]" : ""
                            }`}
                          >
                            {item.text}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              {/* Progress card */}
              <div className="relative rounded-2xl border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md p-5 overflow-hidden">
                <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-amber-500/[0.08] rounded-full blur-2xl pointer-events-none" />
                <div className="relative flex items-center justify-between mb-3">
                  <span className="text-[10px] uppercase tracking-[0.2em] font-black text-[var(--fg-muted)]">
                    Reading Progress
                  </span>
                  <span className="text-sm font-black text-[var(--fg)] tabular-nums">
                    {progressPct}%
                  </span>
                </div>
                <div className="relative h-2 rounded-full bg-[var(--bg-soft)] overflow-hidden">
                  <motion.div
                    style={{ width: `${progressPct}%` }}
                    className="h-full rounded-full bg-gradient-to-r from-brand-500 via-emerald-500 to-amber-500"
                  />
                </div>
                <div className="mt-3 flex items-center justify-between text-[11px] font-bold text-[var(--fg-muted)]">
                  <span>{computedReadTime} min total</span>
                  <span>{minutesRemaining} min left</span>
                </div>
              </div>

              {/* Quick actions */}
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md p-2 flex flex-col gap-1">
                <button
                  onClick={copyLink}
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-[var(--bg-soft)] text-[var(--fg)] text-xs font-bold transition text-left"
                >
                  <LinkIcon className="h-3.5 w-3.5 text-[var(--fg-muted)]" />
                  Copy link
                </button>
                <button
                  onClick={() => window.print()}
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-[var(--bg-soft)] text-[var(--fg)] text-xs font-bold transition text-left"
                >
                  <Printer className="h-3.5 w-3.5 text-[var(--fg-muted)]" />
                  Print article
                </button>
                <Link
                  href="/blog"
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-[var(--bg-soft)] text-[var(--fg)] text-xs font-bold transition text-left"
                >
                  <ArrowLeft className="h-3.5 w-3.5 text-[var(--fg-muted)]" />
                  All articles
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* ================= RELATED ARTICLES ================= */}
      {related.length > 0 && (
        <section className="relative max-w-6xl mx-auto px-4 lg:px-8 mt-24">
          <div className="text-center mb-10">
            <Badge
              variant="brand"
              className="mb-4 px-4 py-1.5 text-[11px] uppercase tracking-[0.18em] rounded-full shadow-lg shadow-brand-500/20 backdrop-blur-md"
            >
              <Sparkles className="h-3.5 w-3.5 mr-2" />
              Keep Reading
            </Badge>
            <h2 className="text-3xl lg:text-4xl font-black font-display tracking-tight">
              More from <span className="gradient-text">the {SCHOOL.shortName}</span>
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {related.map((r, i) => (
              <motion.div
                key={r.slug}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{
                  delay: i * 0.08,
                  duration: 0.6,
                  ease: EASE,
                }}
                whileHover={{ y: -6 }}
                className="group h-full"
              >
                <Link href={`/blog/${r.slug}`} className="block h-full">
                  <div className="relative rounded-2xl overflow-hidden bg-[var(--card)]/70 backdrop-blur-md border border-[var(--border)] hover:border-brand-500/40 transition-all duration-500 h-full flex flex-col">
                    <div className="relative aspect-[16/10] bg-[var(--bg-soft)] overflow-hidden">
                      {r.coverImage ? (
                        <Image
                          src={r.coverImage}
                          alt={r.title}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-700"
                          unoptimized
                        />
                      ) : (
                        <div className="absolute inset-0 gradient-brand grid place-items-center text-white">
                          <BookOpen className="h-8 w-8 opacity-50" />
                        </div>
                      )}
                      {r.category && (
                        <div className="absolute top-3 left-3 z-10">
                          <Badge
                            variant="brand"
                            className="px-2.5 py-1 text-[9px] uppercase tracking-[0.16em] font-black rounded-full backdrop-blur-md shadow-lg shadow-brand-500/25"
                          >
                            {r.category}
                          </Badge>
                        </div>
                      )}
                    </div>
                    <div className="p-5 flex-1 flex flex-col">
                      <h3 className="font-bold text-base leading-snug mb-2 line-clamp-2 tracking-tight group-hover:text-[var(--primary)] transition-colors">
                        {r.title}
                      </h3>
                      <p className="text-xs text-[var(--fg-muted)] line-clamp-2 flex-1 font-medium mb-3 leading-relaxed">
                        {r.excerpt}
                      </p>
                      <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.14em] font-bold text-[var(--fg-muted)] pt-3 border-t border-[var(--border)]">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="h-3 w-3" strokeWidth={2.5} />
                          {formatDate(r.createdAt)}
                        </span>
                        <ArrowUpRight className="ml-auto h-4 w-4 text-[var(--primary)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* ================= CTA ================= */}
      <section className="relative max-w-4xl mx-auto px-4 lg:px-8 mt-24">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: EASE }}
          className="relative rounded-[2.5rem] overflow-hidden border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md p-8 lg:p-14 text-center"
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
            <Flame className="h-3.5 w-3.5 mr-2" /> Be Part of the Story
          </Badge>

          <h3 className="text-3xl lg:text-4xl font-black font-display tracking-tight mb-4 max-w-2xl mx-auto">
            Discover More from{" "}
            <span className="gradient-text">{SCHOOL.name}</span>
          </h3>
          <p className="text-[var(--fg-muted)] text-lg font-medium leading-relaxed max-w-xl mx-auto mb-8">
            Explore our stories, achievements, and community moments — or get
            in touch with the school.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl gradient-brand shadow-glow text-white font-bold text-sm group/cta hover:shadow-xl transition-shadow"
            >
              <BookOpen className="h-4 w-4" />
              Browse All Articles
              <ArrowRight className="h-4 w-4 group-hover/cta:translate-x-1 transition-transform" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-[var(--border)] bg-[var(--card)] hover:border-brand-500/40 text-[var(--fg)] font-bold text-sm transition-colors"
            >
              <Mail className="h-4 w-4" />
              Contact the School
            </Link>
          </div>

          <div className="pointer-events-none absolute inset-0 -z-[1]">
            <Star className="absolute top-10 left-10 h-6 w-6 text-amber-500/20" />
            <Compass className="absolute bottom-12 right-12 h-8 w-8 text-blue-500/20" />
            <Zap className="absolute top-16 right-20 h-6 w-6 text-brand-500/20" />
            <Award className="absolute bottom-16 left-24 h-6 w-6 text-emerald-500/20" />
          </div>
        </motion.div>
      </section>

      {/* ================= BACK TO TOP ================= */}
      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 10 }}
            transition={{ duration: 0.3, ease: EASE }}
            onClick={scrollToTop}
            aria-label="Back to top"
            className="fixed bottom-6 right-6 z-50 grid place-items-center w-12 h-12 rounded-full gradient-brand text-white shadow-2xl shadow-brand-500/30 ring-1 ring-white/20 hover:scale-110 hover:shadow-3xl transition-all duration-300 group"
          >
            <ArrowUp
              className="h-5 w-5 group-hover:-translate-y-0.5 transition-transform duration-300"
              strokeWidth={2.5}
            />
          </motion.button>
        )}
      </AnimatePresence>

      {/* ================= LIGHTBOX ================= */}
      <AnimatePresence>
        {lightboxOpen && article.coverImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 cursor-zoom-out"
          >
            <motion.button
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setLightboxOpen(false)}
              className="absolute top-4 right-4 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all backdrop-blur-md"
              aria-label="Close preview"
            >
              <X className="h-5 w-5" />
            </motion.button>
            <motion.img
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              src={article.coverImage}
              alt={article.title ? `${article.title} — Netrokona Collectorate School` : "Netrokona Collectorate School blog article"}
              className="max-w-full max-h-full object-contain rounded-2xl shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Print styles */}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          article,
          article * {
            visibility: visible;
          }
          article {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          button,
          aside {
            display: none !important;
          }
        }
      `}</style>
    </article>
  );
}
