"use client";

/* Aurum Prime X page layer — premium navy, emerald, gold and cream design. */

/* ==========================================================================
 *  NETROKONA COLLECTORATE SCHOOL — NOTICE DETAIL (AURUM PRIME X EDITION)
 *  ==========================================================================
 *  File: app/notices/[id]/page.tsx
 *  Institution: Netrokona Collectorate School (EIIN 138346 · est. 2016)
 *  Language: 100% English
 *  Aesthetic: Navy · Emerald · Gold · Cream
 *  ========================================================================== */

import { useEffect, useState, useMemo, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { api, extractArray } from "@/lib/api";
import { demoNotices } from "@/lib/demo-content";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft, ArrowRight, ArrowUp, Calendar, FileText, Download,
  AlertCircle, Sparkles, CheckCircle2, Share2, Link as LinkIcon,
  Bell, ChevronRight, ChevronLeft, Clock, ShieldCheck, Facebook,
  Twitter, Linkedin, Printer, Bookmark, BookmarkCheck, Minus, Plus,
  Type, Users, Hash, Phone, Mail, MapPin, GraduationCap,
  ExternalLink, Copy, Send, Info, BookOpen, Flame, Pin, Home,
  MessageCircle, Rss, Zap, Award, Eye, TrendingUp,
  Check,
} from "lucide-react";
import {
  motion, AnimatePresence, useReducedMotion, useScroll, useSpring,
} from "framer-motion";
import { toast } from "sonner";

/* ==========================================================================
 * SECTION 1: UTILITIES
 * ========================================================================== */

function formatDate(dateInput?: string | Date | null) {
  if (!dateInput) return "Recent";
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return "Recent";
  return d.toLocaleDateString("en-US", {
    month: "long",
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

function readingTime(content?: string) {
  if (!content) return 1;
  const words = content.trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 220));
}

function isImage(url?: string | null) {
  if (!url) return false;
  return /\.(jpe?g|png|webp|gif|svg)(\?|#|$)/i.test(url);
}

function isPDF(url?: string | null) {
  if (!url) return false;
  return /\.pdf(\?|#|$)/i.test(url);
}

/* ==========================================================================
 * SECTION 2: CONSTANTS
 * ========================================================================== */

const EASE = [0.22, 1, 0.36, 1] as const;

const SCHOOL = {
  name: "Netrokona Collectorate School",
  short: "Netrokona Collectorate",
  eiin: "138346",
  established: "2016",
  phone: "+880 1793-716822",
  email: "netrakonacollectorate2016@gmail.com",
  address:
    "Old Collectorate Premises, Moktarpur, Netrokona Sadar (Ward 07), Netrokona 2400, Mymensingh Division",
};

const FONT_STEPS = [0.9, 1, 1.1, 1.25] as const;
const BOOKMARK_KEY = "ncs-bookmarks";

/* ==========================================================================
 * SECTION 3: MAIN COMPONENT
 * ========================================================================== */

export default function NoticeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion() ?? false;

  /* -------------------- State -------------------- */
  const [notice, setNotice] = useState<any>(null);
  const [related, setRelated] = useState<any[]>([]);
  const [allNotices, setAllNotices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [fontStep, setFontStep] = useState(1);
  const [showBackToTop, setShowBackToTop] = useState(false);

  /* -------------------- Reading progress -------------------- */
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    restDelta: 0.001,
  });

  /* -------------------- Data Fetching -------------------- */
  useEffect(() => {
    async function loadNotice() {
      if (!id) return;
      setLoading(true);
      try {
        const r = await api.get<any>(`/api/notices/${id}`);
        const data = r?.data || r;

        if (data && data.title) {
          setNotice(data);

          // Load full list for related + prev/next
          const listRes = await api.get<any>("/api/notices?limit=50");
          const all = extractArray<any>(listRes);
          setAllNotices(all);

          // Related: same category first, then most recent
          const sameCat = all.filter(
            (n) => n._id !== data._id && n.category === data.category
          );
          const others = all.filter(
            (n) => n._id !== data._id && n.category !== data.category
          );
          setRelated([...sameCat, ...others].slice(0, 3));
        } else {
          const listRes = await api.get<any>("/api/notices?limit=50");
          const real = extractArray<any>(listRes);
          if (real.length === 0) {
            const demo = demoNotices.find((n) => n._id === id);
            if (demo) {
              setNotice(demo);
              setAllNotices(demoNotices);
              setRelated(demoNotices.filter((n) => n._id !== demo._id).slice(0, 3));
            }
          }
        }
      } catch (err) {
        try {
          const listRes = await api.get<any>("/api/notices?limit=50");
          const real = extractArray<any>(listRes);
          if (real.length === 0) {
            const demo = demoNotices.find((n) => n._id === id);
            if (demo) {
              setNotice(demo);
              setAllNotices(demoNotices);
              setRelated(demoNotices.filter((n) => n._id !== demo._id).slice(0, 3));
            }
          }
        } catch {}
      } finally {
        setLoading(false);
      }
    }
    void loadNotice();
  }, [id]);

  /* -------------------- Bookmark persistence -------------------- */
  useEffect(() => {
    if (!id) return;
    try {
      const raw = localStorage.getItem(BOOKMARK_KEY);
      const set = new Set<string>(raw ? JSON.parse(raw) : []);
      setBookmarked(set.has(id));
    } catch {
      /* noop */
    }
  }, [id]);

  /* -------------------- Back-to-top visibility -------------------- */
  useEffect(() => {
    const onScroll = () => setShowBackToTop(window.scrollY > 600);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* -------------------- Keyboard shortcuts -------------------- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") router.push("/notices");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router]);

  /* -------------------- Derived: previous / next -------------------- */
  const { prevNotice, nextNotice } = useMemo(() => {
    if (!notice || allNotices.length === 0) {
      return { prevNotice: null, nextNotice: null };
    }
    const idx = allNotices.findIndex((n) => n._id === notice._id);
    return {
      prevNotice: idx > 0 ? allNotices[idx - 1] : null,
      nextNotice:
        idx >= 0 && idx < allNotices.length - 1 ? allNotices[idx + 1] : null,
    };
  }, [notice, allNotices]);

  /* -------------------- Derived: reading time -------------------- */
  const minutesRead = useMemo(
    () => readingTime(notice?.content),
    [notice?.content]
  );

  /* -------------------- Handlers -------------------- */
  const copyLink = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      toast.success("Notice link copied to clipboard!");
      setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error("Could not copy link");
    }
  }, []);

  const toggleBookmark = () => {
    if (!id) return;
    try {
      const raw = localStorage.getItem(BOOKMARK_KEY);
      const set = new Set<string>(raw ? JSON.parse(raw) : []);
      if (set.has(id)) {
        set.delete(id);
        setBookmarked(false);
        toast.success("Removed from bookmarks");
      } else {
        set.add(id);
        setBookmarked(true);
        toast.success("Added to bookmarks");
      }
      localStorage.setItem(BOOKMARK_KEY, JSON.stringify(Array.from(set)));
    } catch {
      toast.error("Could not update bookmarks");
    }
  };

  const shareNative = async () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    const payload = {
      title: notice?.title || "Notice",
      text: (notice?.content || "").slice(0, 120),
      url,
    };
    try {
      if (typeof navigator !== "undefined" && (navigator as any).share) {
        await (navigator as any).share(payload);
      } else {
        await copyLink();
      }
    } catch {
      /* user cancelled */
    }
  };

  const openShare = (network: string) => {
    if (typeof window === "undefined") return;
    const url = encodeURIComponent(window.location.href);
    const title = encodeURIComponent(notice?.title || "Notice");
    const text = encodeURIComponent(
      (notice?.content || "").slice(0, 100)
    );

    const links: Record<string, string> = {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
      twitter: `https://twitter.com/intent/tweet?url=${url}&text=${title}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
      whatsapp: `https://wa.me/?text=${title}%20${url}`,
      telegram: `https://t.me/share/url?url=${url}&text=${title}`,
      email: `mailto:?subject=${title}&body=${text}%0A%0A${url}`,
    };

    const target = links[network];
    if (!target) return;
    window.open(target, "_blank", "noopener,noreferrer");
  };

  const handlePrint = () => {
    if (typeof window !== "undefined") window.print();
  };

  const bumpFont = (dir: 1 | -1) => {
    setFontStep((s) => Math.max(0, Math.min(FONT_STEPS.length - 1, s + dir)));
  };

  /* ==========================================================================
   * LOADING SKELETON
   * ========================================================================== */
  if (loading) {
    return (
      <div className="relative max-w-6xl mx-auto px-4 py-32 space-y-8 bg-[var(--bg)] min-h-screen overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-brand-500/[0.06] rounded-full blur-[120px] pointer-events-none -z-10" />
        <Skeleton className="h-6 w-56 rounded-full" />
        <Skeleton className="h-8 w-40 rounded-full" />
        <div className="space-y-4">
          <Skeleton className="h-10 w-32 rounded-full" />
          <Skeleton className="h-20 w-full rounded-3xl" />
          <Skeleton className="h-20 w-3/4 rounded-3xl" />
        </div>
        <div className="grid lg:grid-cols-12 gap-8 pt-8">
          <div className="lg:col-span-8 space-y-4">
            <Skeleton className="h-96 w-full rounded-[2.5rem]" />
            <Skeleton className="h-24 w-full rounded-[2rem]" />
          </div>
          <div className="lg:col-span-4 space-y-4">
            <Skeleton className="h-48 w-full rounded-[2rem]" />
            <Skeleton className="h-64 w-full rounded-[2rem]" />
          </div>
        </div>
      </div>
    );
  }

  /* ==========================================================================
   * NOT FOUND STATE
   * ========================================================================== */
  if (!notice) {
    return (
      <div className="relative max-w-3xl mx-auto px-4 py-40 flex flex-col items-center justify-center text-center min-h-[70vh] bg-[var(--bg)] overflow-hidden">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-red-500/[0.08] rounded-full blur-3xl pointer-events-none -z-10" />
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE }}
          className="relative"
        >
          <div className="relative inline-flex mb-10">
            <div className="absolute inset-0 -m-6 bg-red-500/20 rounded-full blur-3xl" />
            <div className="relative w-32 h-32 rounded-full bg-gradient-to-br from-red-500/20 to-red-500/5 ring-1 ring-red-500/30 grid place-items-center shadow-2xl">
              <div className="w-20 h-20 rounded-full bg-red-500/10 grid place-items-center">
                <AlertCircle className="h-12 w-12 text-red-500" strokeWidth={1.5} />
              </div>
            </div>
          </div>
          <h1 className="text-4xl sm:text-5xl font-black mb-4 tracking-tight">
            Notice <span className="text-red-500">Not Found</span>
          </h1>
          <p className="text-[var(--fg-muted)] text-lg mb-10 max-w-md mx-auto leading-relaxed font-medium">
            The notice you are looking for does not exist, or it may have been
            removed by the administration.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button
              onClick={() => router.push("/notices")}
              size="lg"
              className="rounded-xl gradient-brand shadow-xl h-14 px-8 font-bold text-base group"
            >
              <ArrowLeft
                className="h-5 w-5 mr-2 transition-transform duration-300 group-hover:-translate-x-1"
                strokeWidth={2.5}
              />
              Back to Notices
            </Button>
            <Button
              variant="outline"
              onClick={() => router.push("/")}
              size="lg"
              className="rounded-xl h-14 px-8 font-bold text-base"
            >
              <Home className="h-5 w-5 mr-2" strokeWidth={2.5} />
              Go Home
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  /* ==========================================================================
   * MAIN PAGE
   * ========================================================================== */
  return (
    <article className="relative min-h-screen pb-32 bg-[var(--bg)] overflow-hidden">
      {/* Reading progress bar */}
      <motion.div
        style={{ scaleX }}
        className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-500 via-amber-500 to-brand-500 origin-left z-[60]"
        aria-hidden="true"
      />

      {/* Ambient background */}
      <div className="absolute inset-0 -z-10 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-brand-500/[0.05] rounded-full blur-[130px]" />
        <div className="absolute top-1/3 -left-24 w-[480px] h-[480px] bg-blue-500/[0.03] rounded-full blur-3xl" />
        <div className="absolute bottom-0 -right-24 w-[520px] h-[520px] bg-amber-500/[0.03] rounded-full blur-3xl" />
        <div
          className="absolute inset-0 opacity-[0.15]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, var(--border) 1px, transparent 0)",
            backgroundSize: "32px 32px",
          }}
        />
      </div>

      {/* ===================================================================
       *  HERO HEADER
       * =================================================================== */}
      <header className="max-w-6xl mx-auto px-4 lg:px-8 pt-32 lg:pt-40 pb-12 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE }}
        >
          {/* Breadcrumbs */}
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] font-black text-[var(--fg-muted)] mb-8 flex-wrap"
          >
            <Link
              href="/"
              className="hover:text-[var(--primary)] transition-colors flex items-center gap-1"
            >
              <Home className="h-3 w-3" strokeWidth={2.5} />
              Home
            </Link>
            <ChevronRight className="h-3 w-3 opacity-50" />
            <Link
              href="/notices"
              className="hover:text-[var(--primary)] transition-colors"
            >
              Notices
            </Link>
            <ChevronRight className="h-3 w-3 opacity-50" />
            <span className="text-[var(--fg)] truncate max-w-[220px] sm:max-w-md">
              {notice.title}
            </span>
          </nav>

          {/* Back button */}
          <Link
            href="/notices"
            className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] font-black text-[var(--fg-muted)] hover:text-[var(--primary)] bg-[var(--card)]/80 backdrop-blur-md border border-[var(--border)] ring-1 ring-inset ring-white/[0.04] px-5 py-2.5 rounded-full transition-all duration-300 mb-10 group hover:-translate-x-1 hover:border-[var(--primary)]/30 shadow-sm"
          >
            <ArrowLeft
              className="h-4 w-4 group-hover:-translate-x-0.5 transition-transform duration-300"
              strokeWidth={2.5}
            />
            Back to notices
          </Link>

          {/* Badges */}
          <div className="flex flex-wrap items-center gap-3 mb-8">
            <Badge
              variant="brand"
              className="px-4 py-2 text-[11px] font-black uppercase tracking-[0.2em] rounded-xl shadow-lg shadow-brand-500/20 ring-1 ring-inset ring-white/20"
            >
              {notice.category || "General"}
            </Badge>
            {notice.featured && (
              <Badge
                variant="warning"
                className="px-4 py-2 text-[11px] font-black uppercase tracking-[0.2em] rounded-xl shadow-lg shadow-amber-500/20 ring-1 ring-inset ring-white/20 flex items-center gap-1.5"
              >
                <Sparkles className="h-4 w-4" strokeWidth={2.5} /> Featured
              </Badge>
            )}
            <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--fg-muted)] bg-[var(--card)] px-3 py-2 rounded-xl border border-[var(--border)] shadow-sm">
              <Clock className="h-4 w-4 text-brand-500" />
              {minutesRead} min read
            </div>
            <div className="hidden sm:flex items-center gap-1.5 text-xs font-bold text-[var(--fg-muted)] bg-[var(--card)] px-3 py-2 rounded-xl border border-[var(--border)] shadow-sm">
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
              Verified by Admin
            </div>
          </div>

          {/* Title */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black font-display leading-[1.05] mb-10 text-[var(--fg)] tracking-tight">
            {notice.title}
          </h1>

          {/* Author / Date bar */}
          <div className="flex flex-wrap items-center gap-6 sm:gap-8 pb-10 border-b border-[var(--border)]">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full gradient-brand text-white grid place-items-center text-lg font-black shadow-lg shadow-brand-500/25 ring-2 ring-white/20">
                {(notice.authorName || "A").charAt(0).toUpperCase()}
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)]">
                  Published By
                </span>
                <span className="text-sm font-bold text-[var(--fg)]">
                  {notice.authorName || "Administration"}
                </span>
              </div>
            </div>
            <div className="hidden sm:block w-px h-10 bg-[var(--border)]" />
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-[var(--primary)]/10 ring-1 ring-[var(--primary)]/20 text-[var(--primary)] grid place-items-center">
                <Calendar className="h-6 w-6" strokeWidth={2.5} />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)]">
                  Published
                </span>
                <span className="text-sm font-bold text-[var(--fg)]">
                  {formatDate(notice.publishDate || notice.createdAt)}
                </span>
              </div>
            </div>
            <div className="hidden sm:block w-px h-10 bg-[var(--border)]" />
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 ring-1 ring-amber-500/20 text-amber-500 grid place-items-center">
                <Hash className="h-6 w-6" strokeWidth={2.5} />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)]">
                  Reference
                </span>
                <span className="text-sm font-bold text-[var(--fg)] font-mono">
                  NCS-{String(notice._id).slice(-8).toUpperCase()}
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      </header>

      {/* ===================================================================
       *  MAIN CONTENT GRID
       * =================================================================== */}
      <div className="max-w-6xl mx-auto px-4 lg:px-8 relative z-10">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12">
          {/* ============================================================
           *  LEFT — CONTENT CARD
           * ============================================================ */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1, ease: EASE }}
            className="lg:col-span-8"
          >
            <div className="relative rounded-[2.5rem] bg-[var(--card)]/90 backdrop-blur-2xl border border-[var(--border)] p-6 sm:p-10 lg:p-14 shadow-2xl shadow-black/[0.04] overflow-hidden">
              {/* Top hairline */}
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-transparent via-brand-500/60 to-transparent pointer-events-none" />

              {/* Ghost watermark */}
              <FileText
                className="absolute -bottom-16 -right-16 w-[400px] h-[400px] text-[var(--fg)]/[0.02] pointer-events-none rotate-12"
                strokeWidth={0.5}
              />

              {/* Font-size controls (inside card) */}
              <div className="relative z-10 flex items-center justify-between gap-3 mb-8 pb-6 border-b border-[var(--border)]">
                <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.16em] font-black text-[var(--fg-muted)]">
                  <Type className="h-3.5 w-3.5 text-[var(--primary)]" strokeWidth={2.5} />
                  Reading Settings
                </div>
                <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-[var(--bg-soft)] border border-[var(--border)]">
                  <button
                    onClick={() => bumpFont(-1)}
                    disabled={fontStep === 0}
                    className="h-7 w-7 rounded-md grid place-items-center text-[var(--fg-muted)] hover:bg-[var(--card)] disabled:opacity-30 transition-all"
                    aria-label="Decrease font size"
                  >
                    <Minus className="h-3.5 w-3.5" strokeWidth={2.5} />
                  </button>
                  <span className="px-2 text-[10px] font-mono tabular-nums font-black text-[var(--fg-muted)] min-w-[32px] text-center">
                    {Math.round(FONT_STEPS[fontStep] * 100)}%
                  </span>
                  <button
                    onClick={() => bumpFont(1)}
                    disabled={fontStep === FONT_STEPS.length - 1}
                    className="h-7 w-7 rounded-md grid place-items-center text-[var(--fg-muted)] hover:bg-[var(--card)] disabled:opacity-30 transition-all"
                    aria-label="Increase font size"
                  >
                    <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
                  </button>
                </div>
              </div>

              {/* Content prose */}
              <div
                className={`relative z-10 prose prose-lg dark:prose-invert max-w-none 
                  prose-headings:font-display prose-headings:font-bold prose-headings:text-[var(--fg)] prose-headings:tracking-tight
                  prose-p:text-[var(--fg-muted)] prose-p:leading-[2] prose-p:mb-8
                  prose-strong:text-[var(--fg)] prose-strong:font-bold
                  prose-blockquote:border-l-4 prose-blockquote:border-[var(--primary)] prose-blockquote:bg-[var(--bg-soft)] prose-blockquote:py-4 prose-blockquote:px-8 prose-blockquote:rounded-r-2xl prose-blockquote:not-italic prose-blockquote:text-[var(--fg)] prose-blockquote:font-medium prose-blockquote:text-lg
                  prose-a:text-[var(--primary)] prose-a:no-underline prose-a:font-semibold hover:prose-a:underline prose-a:decoration-2 prose-a:underline-offset-4
                  prose-ul:space-y-3 prose-ol:space-y-3 prose-li:text-[var(--fg-muted)] prose-li:leading-relaxed
                  whitespace-pre-wrap break-words`}
                style={{ fontSize: `${FONT_STEPS[fontStep]}rem` }}
              >
                {notice.content}
              </div>

              {/* Attachment section */}
              {notice.attachmentUrl && (
                <div className="relative z-10 mt-14 pt-10 border-t border-[var(--border)]">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-xl bg-rose-500/10 ring-1 ring-rose-500/20 text-rose-500 grid place-items-center">
                      <FileText className="h-5 w-5" strokeWidth={2.5} />
                    </div>
                    <div>
                      <p className="text-sm font-black uppercase tracking-[0.16em] text-[var(--fg)]">
                        Official Attachments
                      </p>
                      <p className="text-xs text-[var(--fg-muted)] font-medium mt-0.5">
                        Download the file below for more details
                      </p>
                    </div>
                  </div>

                  {/* Preview if image */}
                  {isImage(notice.attachmentUrl) && (
                    <div className="relative mb-4 rounded-2xl overflow-hidden border border-[var(--border)] bg-[var(--bg-soft)]/50 aspect-[4/3] sm:aspect-[16/9] group">
                      <img
                        src={notice.attachmentUrl}
                        alt="Attachment preview"
                        className="w-full h-full object-contain group-hover:scale-[1.02] transition-transform duration-500"
                      />
                      <a
                        href={notice.attachmentUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="absolute top-3 right-3 h-9 w-9 rounded-lg bg-black/60 hover:bg-black/80 text-white grid place-items-center backdrop-blur-md transition-colors"
                        aria-label="Open full image"
                      >
                        <ExternalLink className="h-4 w-4" strokeWidth={2.5} />
                      </a>
                    </div>
                  )}

                  <a
                    href={notice.attachmentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="relative flex items-center gap-5 px-6 py-5 rounded-2xl bg-[var(--bg-soft)]/80 backdrop-blur-md hover:bg-[var(--bg-soft)] border border-[var(--border)] hover:border-brand-500/40 text-[var(--fg)] transition-all duration-500 group w-full overflow-hidden hover:shadow-xl hover:shadow-brand-500/[0.06]"
                  >
                    <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.1] to-transparent pointer-events-none" />
                    <div className="relative w-14 h-14 rounded-xl gradient-brand text-white grid place-items-center group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-500 shadow-lg shadow-brand-500/25 ring-1 ring-white/20">
                      <Download className="h-6 w-6 relative" strokeWidth={2.5} />
                    </div>
                    <div className="relative flex flex-col text-left min-w-0 flex-1">
                      <span className="text-base font-bold tracking-tight group-hover:text-brand-500 transition-colors duration-300">
                        {isPDF(notice.attachmentUrl)
                          ? "Download PDF Document"
                          : "Download Attachment"}
                      </span>
                      <span className="text-xs text-[var(--fg-muted)] font-medium mt-1">
                        Click to view or download file
                      </span>
                    </div>
                    <ChevronRight className="h-6 w-6 text-[var(--fg-muted)] group-hover:text-brand-500 group-hover:translate-x-2 transition-all" />
                  </a>
                </div>
              )}

              {/* Footer: verify seal */}
              <div className="relative z-10 mt-14 pt-8 border-t border-[var(--border)] flex items-center justify-between gap-4 flex-wrap">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-500/10 ring-1 ring-emerald-500/20 grid place-items-center">
                    <CheckCircle2 className="h-5 w-5 text-emerald-500" strokeWidth={2.5} />
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)]">
                      Official Publication
                    </p>
                    <p className="text-xs font-bold text-[var(--fg)]">
                      Netrokona Collectorate School · EIIN {SCHOOL.eiin}
                    </p>
                  </div>
                </div>
                <span className="text-[10px] font-mono uppercase tracking-[0.16em] font-black text-[var(--fg-muted)] opacity-60">
                  Ref · NCS-{String(notice._id).slice(-8).toUpperCase()}
                </span>
              </div>
            </div>

            {/* ============================================================
             *  PREV / NEXT NAVIGATION
             * ============================================================ */}
            {(prevNotice || nextNotice) && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.4, ease: EASE }}
                className="mt-8 grid sm:grid-cols-2 gap-4"
              >
                {prevNotice ? (
                  <Link
                    href={`/notices/${prevNotice._id}`}
                    className="relative group rounded-2xl bg-[var(--card)]/70 backdrop-blur-md border border-[var(--border)] hover:border-[var(--primary)]/40 p-5 transition-all duration-300 hover:-translate-x-1 hover:shadow-lg overflow-hidden"
                  >
                    <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />
                    <div className="flex items-center gap-1.5 mb-2">
                      <ChevronLeft className="h-3 w-3 text-[var(--primary)]" strokeWidth={2.5} />
                      <span className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)]">
                        Previous Notice
                      </span>
                    </div>
                    <p className="text-sm font-bold text-[var(--fg)] line-clamp-2 leading-snug group-hover:text-[var(--primary)] transition-colors">
                      {prevNotice.title}
                    </p>
                  </Link>
                ) : (
                  <div className="hidden sm:block" />
                )}
                {nextNotice ? (
                  <Link
                    href={`/notices/${nextNotice._id}`}
                    className="relative group rounded-2xl bg-[var(--card)]/70 backdrop-blur-md border border-[var(--border)] hover:border-[var(--primary)]/40 p-5 transition-all duration-300 hover:translate-x-1 hover:shadow-lg overflow-hidden text-right"
                  >
                    <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />
                    <div className="flex items-center justify-end gap-1.5 mb-2">
                      <span className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)]">
                        Next Notice
                      </span>
                      <ChevronRight className="h-3 w-3 text-[var(--primary)]" strokeWidth={2.5} />
                    </div>
                    <p className="text-sm font-bold text-[var(--fg)] line-clamp-2 leading-snug group-hover:text-[var(--primary)] transition-colors">
                      {nextNotice.title}
                    </p>
                  </Link>
                ) : (
                  <div className="hidden sm:block" />
                )}
              </motion.div>
            )}
          </motion.div>

          {/* ============================================================
           *  RIGHT — STICKY SIDEBAR
           * ============================================================ */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.2, ease: EASE }}
            className="lg:col-span-4"
          >
            <div className="sticky top-32 space-y-6">
              {/* ---- Quick Actions Card ---- */}
              <div className="relative rounded-[2rem] bg-[var(--card)]/90 backdrop-blur-2xl border border-[var(--border)] p-6 shadow-2xl shadow-black/[0.04] overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.15] to-transparent pointer-events-none" />
                <div className="absolute -top-10 -right-10 w-32 h-32 bg-brand-500/[0.08] rounded-full blur-2xl pointer-events-none" />

                <h3 className="text-[10px] font-black uppercase tracking-[0.18em] text-[var(--fg)] mb-4 flex items-center gap-2">
                  <Zap className="h-3.5 w-3.5 text-amber-500" strokeWidth={2.5} />
                  Quick Actions
                </h3>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={toggleBookmark}
                    className={`flex flex-col items-center justify-center gap-1.5 px-3 py-3 rounded-xl border transition-all duration-200 ${
                      bookmarked
                        ? "bg-amber-500/10 border-amber-500/30 text-amber-500"
                        : "bg-[var(--bg-soft)]/60 border-[var(--border)] hover:border-amber-500/40 hover:bg-amber-500/5 text-[var(--fg-muted)] hover:text-amber-500"
                    }`}
                  >
                    {bookmarked ? (
                      <BookmarkCheck className="h-4 w-4" strokeWidth={2.5} />
                    ) : (
                      <Bookmark className="h-4 w-4" strokeWidth={2.5} />
                    )}
                    <span className="text-[10px] uppercase tracking-[0.14em] font-black">
                      {bookmarked ? "Saved" : "Save"}
                    </span>
                  </button>

                  <button
                    onClick={handlePrint}
                    className="flex flex-col items-center justify-center gap-1.5 px-3 py-3 rounded-xl border bg-[var(--bg-soft)]/60 border-[var(--border)] hover:border-brand-500/40 hover:bg-brand-500/5 text-[var(--fg-muted)] hover:text-brand-500 transition-all duration-200"
                  >
                    <Printer className="h-4 w-4" strokeWidth={2.5} />
                    <span className="text-[10px] uppercase tracking-[0.14em] font-black">
                      Print
                    </span>
                  </button>

                  <button
                    onClick={copyLink}
                    className="flex flex-col items-center justify-center gap-1.5 px-3 py-3 rounded-xl border bg-[var(--bg-soft)]/60 border-[var(--border)] hover:border-brand-500/40 hover:bg-brand-500/5 text-[var(--fg-muted)] hover:text-brand-500 transition-all duration-200"
                  >
                    {copied ? (
                      <Check className="h-4 w-4 text-emerald-500" strokeWidth={2.5} />
                    ) : (
                      <Copy className="h-4 w-4" strokeWidth={2.5} />
                    )}
                    <span className="text-[10px] uppercase tracking-[0.14em] font-black">
                      {copied ? "Copied" : "Copy"}
                    </span>
                  </button>

                  <button
                    onClick={shareNative}
                    className="flex flex-col items-center justify-center gap-1.5 px-3 py-3 rounded-xl border bg-[var(--bg-soft)]/60 border-[var(--border)] hover:border-brand-500/40 hover:bg-brand-500/5 text-[var(--fg-muted)] hover:text-brand-500 transition-all duration-200"
                  >
                    <Share2 className="h-4 w-4" strokeWidth={2.5} />
                    <span className="text-[10px] uppercase tracking-[0.14em] font-black">
                      Share
                    </span>
                  </button>
                </div>
              </div>

              {/* ---- Share Card ---- */}
              <div className="relative rounded-[2rem] bg-[var(--card)]/90 backdrop-blur-2xl border border-[var(--border)] p-6 shadow-2xl shadow-black/[0.04] overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.15] to-transparent pointer-events-none" />

                <h3 className="text-[10px] font-black uppercase tracking-[0.18em] text-[var(--fg)] mb-4 flex items-center gap-2">
                  <Share2 className="h-3.5 w-3.5 text-brand-500" strokeWidth={2.5} />
                  Share Notice
                </h3>

                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => openShare("facebook")}
                    className="flex items-center justify-center h-11 rounded-xl bg-[#1877F2]/10 text-[#1877F2] hover:bg-[#1877F2] hover:text-white transition-colors duration-300"
                    aria-label="Share on Facebook"
                  >
                    <Facebook className="h-4 w-4" strokeWidth={2.5} />
                  </button>
                  <button
                    onClick={() => openShare("twitter")}
                    className="flex items-center justify-center h-11 rounded-xl bg-[#1DA1F2]/10 text-[#1DA1F2] hover:bg-[#1DA1F2] hover:text-white transition-colors duration-300"
                    aria-label="Share on Twitter"
                  >
                    <Twitter className="h-4 w-4" strokeWidth={2.5} />
                  </button>
                  <button
                    onClick={() => openShare("linkedin")}
                    className="flex items-center justify-center h-11 rounded-xl bg-[#0A66C2]/10 text-[#0A66C2] hover:bg-[#0A66C2] hover:text-white transition-colors duration-300"
                    aria-label="Share on LinkedIn"
                  >
                    <Linkedin className="h-4 w-4" strokeWidth={2.5} />
                  </button>
                  <button
                    onClick={() => openShare("whatsapp")}
                    className="flex items-center justify-center h-11 rounded-xl bg-[#25D366]/10 text-[#25D366] hover:bg-[#25D366] hover:text-white transition-colors duration-300"
                    aria-label="Share on WhatsApp"
                  >
                    <MessageCircle className="h-4 w-4" strokeWidth={2.5} />
                  </button>
                  <button
                    onClick={() => openShare("telegram")}
                    className="flex items-center justify-center h-11 rounded-xl bg-[#0088CC]/10 text-[#0088CC] hover:bg-[#0088CC] hover:text-white transition-colors duration-300"
                    aria-label="Share on Telegram"
                  >
                    <Send className="h-4 w-4" strokeWidth={2.5} />
                  </button>
                  <button
                    onClick={() => openShare("email")}
                    className="flex items-center justify-center h-11 rounded-xl bg-[var(--bg-soft)] text-[var(--fg-muted)] hover:bg-[var(--fg)] hover:text-[var(--card)] transition-colors duration-300"
                    aria-label="Share via email"
                  >
                    <Mail className="h-4 w-4" strokeWidth={2.5} />
                  </button>
                </div>
              </div>

              {/* ---- School Info Card ---- */}
              <div className="relative rounded-[2rem] bg-gradient-to-br from-[var(--card)]/95 via-[var(--card)]/85 to-brand-500/[0.04] backdrop-blur-2xl border border-[var(--border)] p-6 shadow-2xl shadow-black/[0.04] overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-amber-500/50 to-transparent pointer-events-none" />
                <div className="absolute -bottom-16 -right-16 w-40 h-40 bg-amber-500/[0.06] rounded-full blur-2xl pointer-events-none" />

                <div className="relative flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-amber-600 text-white grid place-items-center shadow-lg shadow-amber-500/25">
                    <GraduationCap className="h-5 w-5" strokeWidth={2.5} />
                  </div>
                  <div>
                    <div className="text-[9px] uppercase tracking-[0.2em] font-black text-amber-600">
                      Official Channel
                    </div>
                    <div className="text-[13px] font-black text-[var(--fg)] leading-tight">
                      {SCHOOL.name}
                    </div>
                  </div>
                </div>

                <div className="relative space-y-2.5 text-[12px] leading-relaxed">
                  <div className="flex items-start gap-2 text-[var(--fg-muted)]">
                    <ShieldCheck
                      className="h-3.5 w-3.5 mt-0.5 shrink-0 text-emerald-500"
                      strokeWidth={2.5}
                    />
                    <span className="font-medium">
                      EIIN {SCHOOL.eiin} · Est. {SCHOOL.established}
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <Phone
                      className="h-3.5 w-3.5 mt-0.5 shrink-0 text-[var(--primary)]"
                      strokeWidth={2.5}
                    />
                    <a
                      href={`tel:${SCHOOL.phone.replace(/\s/g, "")}`}
                      className="text-[var(--fg-muted)] hover:text-[var(--primary)] transition-colors font-medium"
                    >
                      {SCHOOL.phone}
                    </a>
                  </div>
                  <div className="flex items-start gap-2">
                    <Mail
                      className="h-3.5 w-3.5 mt-0.5 shrink-0 text-[var(--primary)]"
                      strokeWidth={2.5}
                    />
                    <a
                      href={`mailto:${SCHOOL.email}`}
                      className="text-[var(--fg-muted)] hover:text-[var(--primary)] transition-colors font-medium break-all"
                    >
                      {SCHOOL.email}
                    </a>
                  </div>
                  <div className="flex items-start gap-2">
                    <MapPin
                      className="h-3.5 w-3.5 mt-0.5 shrink-0 text-[var(--primary)]"
                      strokeWidth={2.5}
                    />
                    <span className="text-[var(--fg-muted)] font-medium">
                      {SCHOOL.address}
                    </span>
                  </div>
                </div>

                <div className="relative mt-4 pt-4 border-t border-[var(--border)] flex items-center justify-between">
                  <span className="text-[9px] uppercase tracking-[0.16em] font-black text-[var(--fg-muted)] opacity-60">
                    Verified Notice
                  </span>
                  <Award
                    className="h-4 w-4 text-amber-500"
                    strokeWidth={2.5}
                  />
                </div>
              </div>

              {/* ---- Related Notices Card ---- */}
              {related.length > 0 && (
                <div className="relative rounded-[2rem] bg-[var(--card)]/90 backdrop-blur-2xl border border-[var(--border)] p-6 shadow-2xl shadow-black/[0.04] overflow-hidden">
                  <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.15] to-transparent pointer-events-none" />

                  <h3 className="text-[10px] font-black uppercase tracking-[0.18em] text-[var(--fg)] mb-4 flex items-center gap-2">
                    <Bell className="h-3.5 w-3.5 text-amber-500" strokeWidth={2.5} />
                    Related Notices
                  </h3>

                  <div className="space-y-2.5">
                    {related.map((rel) => (
                      <Link
                        key={rel._id}
                        href={`/notices/${rel._id}`}
                        className="group block p-3 rounded-xl bg-[var(--bg-soft)]/40 hover:bg-[var(--bg-soft)] border border-transparent hover:border-[var(--border)] transition-all duration-300"
                      >
                        <div className="flex items-center gap-2 mb-1.5">
                          <Badge
                            variant="secondary"
                            className="px-1.5 py-0.5 text-[8px] uppercase tracking-wider rounded bg-[var(--bg)] text-[var(--fg-muted)] border border-[var(--border)] font-black"
                          >
                            {rel.category || "General"}
                          </Badge>
                          <span className="text-[9px] font-bold text-[var(--fg-muted)] flex items-center gap-0.5">
                            <Clock className="h-2.5 w-2.5" />
                            {timeAgo(rel.createdAt)}
                          </span>
                        </div>
                        <h4 className="text-[12.5px] font-bold text-[var(--fg)] line-clamp-2 leading-snug group-hover:text-brand-500 transition-colors">
                          {rel.title}
                        </h4>
                      </Link>
                    ))}
                  </div>

                  <Link
                    href="/notices"
                    className="flex items-center justify-center gap-1.5 w-full mt-4 py-2.5 rounded-xl bg-[var(--bg-soft)] hover:bg-[var(--primary)]/10 text-[var(--fg-muted)] hover:text-[var(--primary)] text-[10px] font-black uppercase tracking-[0.16em] border border-[var(--border)] hover:border-[var(--primary)]/30 transition-all duration-300"
                  >
                    View All Notices
                    <ArrowRight className="h-3 w-3" strokeWidth={2.5} />
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        </div>

        {/* ===================================================================
         *  NEWSLETTER CTA (FULL WIDTH)
         * =================================================================== */}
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
                  Stay informed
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
                Get the latest notices, admissions, exam schedules, and event
                announcements from {SCHOOL.short} delivered straight to your
                inbox.
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                toast.success("You're subscribed! Check your inbox soon.");
                (e.target as HTMLFormElement).reset();
              }}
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
                    Subscribe
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.5} />
                  </span>
                </button>
              </div>
              <p className="mt-2 text-[10px] uppercase tracking-[0.14em] font-black text-[var(--fg-muted)] opacity-60">
                No spam · Unsubscribe anytime
              </p>
            </form>
          </div>
        </motion.div>
      </div>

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

      {/* Print stylesheet */}
      <style jsx global>{`
        @media print {
          body {
            background: white !important;
            color: black !important;
          }
          header,
          aside,
          nav,
          footer,
          [aria-label="Back to top"],
          .no-print {
            display: none !important;
          }
          article {
            padding: 0 !important;
            margin: 0 !important;
          }
          .print-only {
            display: block !important;
          }
          .prose {
            color: black !important;
            font-size: 12pt !important;
          }
        }
      `}</style>
    </article>
  );
}
