"use client";

/* Aurum Prime X page layer — premium navy, emerald, gold and cream design. */

import {
  useEffect,
  useState,
  useMemo,
  useRef,
  useCallback,
} from "react";
import Image from "next/image";
import { motion, AnimatePresence, useScroll, useSpring } from "framer-motion";
import { PageHeader } from "@/components/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  X,
  ChevronLeft,
  ChevronRight,
  ImageIcon,
  Maximize2,
  Sparkles,
  Search,
  LayoutGrid,
  Columns3,
  Download,
  Share2,
  Link as LinkIcon,
  Play,
  Pause,
  RefreshCw,
  AlertCircle,
  ArrowUp,
  ArrowRight,
  Filter,
  Camera,
  Images,
  Layers,
  Star,
  Compass,
  Zap,
  Facebook,
  Mail,
  Home,
  Copy,
  CheckCircle2,
  Maximize,
  Minimize2,
  Info,
  Landmark,
  Users,
  Trophy,
  ChevronDown,
  Clock,
} from "lucide-react";
import { api, extractArray } from "@/lib/api";

/* ============================================================
 * TYPES & CONFIG
 * ============================================================ */

type GalleryImage = {
  _id: string;
  title: string;
  image: string;
  description?: string;
  category?: string;
  createdAt?: string | Date;
};

type ViewMode = "masonry" | "grid";

const SCHOOL = {
  name: "Netrokona Collectorate School",
  shortName: "NCS",
  established: 2016,
  eiin: "138346",
  phone: "+880 1793-716822",
  email: "netrakonacollectorate2016@gmail.com",
  facebook:
    "https://www.facebook.com/p/Netrakona-Collectorate-School-100063856718814/",
};

const EASE = [0.22, 1, 0.36, 1] as const;

/* ============================================================
 * HELPERS
 * ============================================================ */

function formatDate(input?: string | Date) {
  if (!input) return "";
  const d = new Date(input);
  if (isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/** Try to guess a category from title for filter purposes */
function guessCategory(title: string): string {
  const t = (title || "").toLowerCase();
  if (/sport|football|cricket|match|tournament|playground/.test(t)) return "Sports";
  if (/cultural|festival|celebrat|eid|pohela|new year|function/.test(t)) return "Cultural";
  if (/national|independence|victory|flag|observance/.test(t)) return "National";
  if (/class|academic|exam|study|library|lab/.test(t)) return "Academics";
  if (/campus|building|ground|auditorium|gate|hall/.test(t)) return "Campus";
  if (/club|language|debate|event/.test(t)) return "Clubs";
  return "General";
}

/* ============================================================
 * MAIN PAGE
 * ============================================================ */

export default function GalleryPage() {
  /* ------------------ data state ------------------ */
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /* ------------------ ui state ------------------ */
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);
  const [view, setView] = useState<ViewMode>("masonry");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("All");
  const [slideshow, setSlideshow] = useState(false);
  const [zoom, setZoom] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);

  const searchRef = useRef<HTMLInputElement>(null);
  const thumbnailRailRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  /* ------------------ scroll progress ------------------ */
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 24,
    restDelta: 0.001,
  });

  /* ------------------ back-to-top ------------------ */
  useEffect(() => {
    const onScroll = () => setShowBackToTop(window.scrollY > 600);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* ------------------ data load ------------------ */
  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const r = await api.get<any>("/api/gallery?limit=500");
      const all = extractArray<GalleryImage>(r);
      setImages(all);
    } catch (err: any) {
      setError(
        err?.message || "We couldn't load the gallery right now."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  /* ------------------ categories derived from data ------------------ */
  const categories = useMemo(() => {
    const set = new Set<string>();
    images.forEach((img) => {
      const cat = img.category || guessCategory(img.title);
      set.add(cat);
    });
    return ["All", ...Array.from(set).sort()];
  }, [images]);

  const countsByCategory = useMemo(() => {
    const m: Record<string, number> = { All: images.length };
    images.forEach((img) => {
      const cat = img.category || guessCategory(img.title);
      m[cat] = (m[cat] || 0) + 1;
    });
    return m;
  }, [images]);

  /* ------------------ filtered ------------------ */
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return images.filter((img) => {
      const cat = img.category || guessCategory(img.title);
      const matchCategory = category === "All" || cat === category;
      const matchSearch =
        !q ||
        (img.title || "").toLowerCase().includes(q) ||
        (img.description || "").toLowerCase().includes(q) ||
        cat.toLowerCase().includes(q);
      return matchCategory && matchSearch;
    });
  }, [images, query, category]);

  /* ------------------ reset current preview when filtered changes ------------------ */
  useEffect(() => {
    if (previewIndex !== null && previewIndex >= filtered.length) {
      setPreviewIndex(null);
    }
  }, [filtered, previewIndex]);

  /* ------------------ slideshow ------------------ */
  useEffect(() => {
    if (!slideshow || previewIndex === null) return;
    const timer = setInterval(() => {
      setPreviewIndex((prev) =>
        prev === null ? null : (prev + 1) % filtered.length
      );
    }, 3500);
    return () => clearInterval(timer);
  }, [slideshow, previewIndex, filtered.length]);

  /* ------------------ keyboard nav + shortcuts ------------------ */
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      // Focus search globally with /
      const tag = (e.target as HTMLElement)?.tagName?.toLowerCase();
      const typing =
        tag === "input" || tag === "textarea" || tag === "select";

      if (e.key === "/" && !typing && previewIndex === null) {
        e.preventDefault();
        searchRef.current?.focus();
        return;
      }

      if (previewIndex === null) return;

      if (e.key === "Escape") {
        setPreviewIndex(null);
        setSlideshow(false);
        setZoom(false);
      }
      if (e.key === "ArrowRight") {
        setPreviewIndex((prev) =>
          prev === null ? null : (prev + 1) % filtered.length
        );
      }
      if (e.key === "ArrowLeft") {
        setPreviewIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + filtered.length) % filtered.length
        );
      }
      if (e.key === "f" || e.key === "F") {
        setZoom((v) => !v);
      }
      if (e.key === " ") {
        e.preventDefault();
        setSlideshow((v) => !v);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [previewIndex, filtered.length]);

  /* ------------------ body scroll lock when preview open ------------------ */
  useEffect(() => {
    if (previewIndex === null) return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [previewIndex]);

  /* ------------------ auto-scroll thumbnail rail ------------------ */
  useEffect(() => {
    if (previewIndex === null || !thumbnailRailRef.current) return;
    const rail = thumbnailRailRef.current;
    const thumb = rail.querySelector<HTMLElement>(
      `[data-thumb="${previewIndex}"]`
    );
    if (!thumb) return;
    const target =
      thumb.offsetLeft - rail.clientWidth / 2 + thumb.offsetWidth / 2;
    rail.scrollTo({ left: target, behavior: "smooth" });
  }, [previewIndex]);

  /* ------------------ touch swipe in lightbox ------------------ */
  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    touchStartX.current = null;
    touchStartY.current = null;

    // Ignore vertical swipes (user is scrolling, not navigating)
    if (Math.abs(dy) > Math.abs(dx) || Math.abs(dx) < 60) return;

    if (dx < 0) {
      setPreviewIndex((p) =>
        p === null ? null : (p + 1) % filtered.length
      );
    } else {
      setPreviewIndex((p) =>
        p === null ? null : (p - 1 + filtered.length) % filtered.length
      );
    }
  };

  /* ------------------ action helpers ------------------ */
  const nextImage = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setPreviewIndex((p) =>
      p === null ? null : (p + 1) % filtered.length
    );
  };
  const prevImage = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setPreviewIndex((p) =>
      p === null ? null : (p - 1 + filtered.length) % filtered.length
    );
  };

  const shareLink = async (img: GalleryImage) => {
    const url = `${window.location.origin}${window.location.pathname}#photo-${img._id}`;
    if (typeof navigator !== "undefined" && (navigator as any).share) {
      try {
        await (navigator as any).share({
          title: img.title,
          text: `${img.title} — ${SCHOOL.name}`,
          url,
        });
        return;
      } catch {
        /* user cancelled — fall through */
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Direct link copied");
    } catch {
      toast.error("Could not copy link");
    }
  };

  const copyLink = async () => {
    if (previewIndex === null) return;
    const img = filtered[previewIndex];
    const url = `${window.location.origin}${window.location.pathname}#photo-${img._id}`;
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied");
    } catch {
      toast.error("Could not copy link");
    }
  };

  const downloadImage = async (img: GalleryImage) => {
    try {
      const res = await fetch(img.image);
      const blob = await res.blob();
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `${(img.title || "photo").replace(/\s+/g, "_")}.jpg`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(a.href);
      toast.success("Photo downloading");
    } catch {
      window.open(img.image, "_blank");
    }
  };

  const resetFilters = () => {
    setQuery("");
    setCategory("All");
  };

  const scrollToTop = () =>
    window.scrollTo({ top: 0, behavior: "smooth" });

  const filtersActive = query.trim() !== "" || category !== "All";
  const currentImage = previewIndex !== null ? filtered[previewIndex] : null;

  /* ============================================================
   * RENDER
   * ============================================================ */

  return (
    <>
      {/* Scroll progress */}
      <motion.div
        style={{ scaleX: progress }}
        className="fixed top-0 left-0 right-0 h-[3px] origin-left z-[60] bg-gradient-to-r from-brand-500 via-amber-500 to-brand-500 shadow-[0_0_12px_rgba(0,0,0,0.15)]"
      />

      <PageHeader
        title="Gallery"
        subtitle={`Glimpses of life, learning, and celebration at ${SCHOOL.name}.`}
        breadcrumbs={[{ label: "Gallery" }]}
      />

      {/* ============================================================ */}
      {/* STATS BAND                                                    */}
      {/* ============================================================ */}
      {!loading && !error && images.length > 0 && (
        <section className="premium-page-shell relative max-w-7xl mx-auto px-4 lg:px-8 pt-8 lg:pt-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {[
              {
                icon: Images,
                value: images.length,
                label: "Photos",
                sub: "In the collection",
                color: "text-blue-500",
                bg: "bg-blue-500/10",
                ring: "ring-blue-500/20",
              },
              {
                icon: Layers,
                value: categories.length - 1,
                label: "Categories",
                sub: "Well organized",
                color: "text-emerald-500",
                bg: "bg-emerald-500/10",
                ring: "ring-emerald-500/20",
              },
              {
                icon: Camera,
                value: filtered.length,
                label: "Showing Now",
                sub: filtersActive ? "After filters" : "All photos",
                color: "text-amber-500",
                bg: "bg-amber-500/10",
                ring: "ring-amber-500/20",
              },
              {
                icon: Star,
                value: Math.min(images.length, 10),
                label: "Highlights",
                sub: "Featured picks",
                color: "text-rose-500",
                bg: "bg-rose-500/10",
                ring: "ring-rose-500/20",
              },
            ].map((s, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06, duration: 0.5, ease: EASE }}
                whileHover={{ y: -4 }}
                className="relative flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md p-3 sm:p-4 hover:border-brand-500/30 transition-colors group"
              >
                <div
                  className={`p-2.5 rounded-xl ${s.bg} ring-1 ${s.ring} ${s.color} group-hover:scale-110 transition-transform duration-300 shrink-0`}
                >
                  <s.icon
                    className="h-4 w-4 sm:h-5 sm:w-5"
                    strokeWidth={2.5}
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-xl sm:text-2xl font-black text-[var(--fg)] tabular-nums leading-none">
                    {s.value}
                  </p>
                  <p className="text-[10px] sm:text-[11px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)] mt-1 truncate">
                    {s.label}
                  </p>
                  <p className="text-[10px] text-[var(--fg-muted)]/80 font-medium truncate hidden sm:block">
                    {s.sub}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      <section className="premium-page-shell relative max-w-7xl mx-auto px-4 lg:px-8 py-10 lg:py-16 overflow-hidden">
        {/* Ambient background layers */}
        <div className="absolute inset-0 -z-20 pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[300px] sm:w-[900px] h-[240px] sm:h-[480px] bg-brand-500/[0.07] rounded-full blur-3xl" />
          <div className="absolute top-1/3 -left-24 w-[240px] sm:w-[480px] h-[240px] sm:h-[480px] bg-blue-500/[0.04] rounded-full blur-3xl" />
          <div className="absolute bottom-0 -right-24 w-[260px] sm:w-[520px] h-[260px] sm:h-[520px] bg-amber-500/[0.04] rounded-full blur-3xl" />
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage:
                "radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)",
              backgroundSize: "28px 28px",
            }}
          />
        </div>

        {/* ============================================================ */}
        {/* CONTROL BAR                                                    */}
        {/* ============================================================ */}
        {!loading && !error && images.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="mb-8 lg:mb-10"
          >
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md p-3 sm:p-4 space-y-3">
              {/* Row 1: search + view toggle */}
              <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--fg-muted)] pointer-events-none" />
                  <Input
                    ref={searchRef}
                    placeholder="Search photos…  (press / to focus)"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    className="pl-11 pr-20 h-11 rounded-xl bg-[var(--bg-soft)] border-transparent focus:bg-[var(--bg)] focus:border-brand-500/40 focus:ring-2 focus:ring-brand-500/10 transition-all font-medium text-sm"
                  />
                  {query ? (
                    <button
                      type="button"
                      onClick={() => setQuery("")}
                      aria-label="Clear search"
                      className="absolute right-3 top-1/2 -translate-y-1/2 grid place-items-center w-6 h-6 rounded-md hover:bg-[var(--fg)]/[0.06] text-[var(--fg-muted)] transition"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  ) : (
                    <kbd className="absolute right-3 top-1/2 -translate-y-1/2 hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[var(--bg)] border border-[var(--border)] text-[10px] font-bold text-[var(--fg-muted)]">
                      /
                    </kbd>
                  )}
                </div>

                {/* View toggle */}
                <div className="inline-flex rounded-xl bg-[var(--bg-soft)] border border-[var(--border)] p-1 shrink-0 self-start sm:self-auto">
                  <button
                    type="button"
                    onClick={() => setView("masonry")}
                    aria-label="Masonry view"
                    aria-pressed={view === "masonry"}
                    className={`inline-flex items-center gap-1.5 px-3 h-9 rounded-lg text-[11px] font-black uppercase tracking-wider transition-all ${
                      view === "masonry"
                        ? "bg-[var(--card)] text-[var(--fg)] shadow-sm"
                        : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
                    }`}
                  >
                    <Columns3 className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Masonry</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setView("grid")}
                    aria-label="Grid view"
                    aria-pressed={view === "grid"}
                    className={`inline-flex items-center gap-1.5 px-3 h-9 rounded-lg text-[11px] font-black uppercase tracking-wider transition-all ${
                      view === "grid"
                        ? "bg-[var(--card)] text-[var(--fg)] shadow-sm"
                        : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
                    }`}
                  >
                    <LayoutGrid className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Grid</span>
                  </button>
                </div>
              </div>

              {/* Row 2: category pills */}
              {categories.length > 1 && (
                <div className="flex items-center gap-2 flex-wrap pt-3 border-t border-[var(--border)]">
                  <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] font-black text-[var(--fg-muted)] pr-1">
                    <Filter className="h-3 w-3" /> Category
                  </span>
                  {categories.map((cat) => {
                    const isActive = category === cat;
                    const count = countsByCategory[cat] || 0;
                    return (
                      <button
                        key={cat}
                        onClick={() => setCategory(cat)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold tracking-wider transition-all ${
                          isActive
                            ? "bg-brand-500 text-white shadow-md shadow-brand-500/25"
                            : "bg-[var(--bg-soft)] text-[var(--fg-muted)] hover:text-[var(--fg)] border border-[var(--border)]"
                        }`}
                      >
                        {cat}
                        <span
                          className={`text-[9px] rounded-full px-1.5 py-0.5 tabular-nums ${
                            isActive ? "bg-white/25" : "bg-[var(--fg)]/[0.08]"
                          }`}
                        >
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Row 3: results + clear */}
              <div className="flex items-center justify-between flex-wrap gap-2 pt-3 border-t border-[var(--border)] text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)]">
                <div className="inline-flex items-center gap-2">
                  <Camera className="h-3 w-3" />
                  Showing{" "}
                  <span className="text-[var(--fg)]">{filtered.length}</span> of{" "}
                  <span className="text-[var(--fg)]">{images.length}</span>{" "}
                  {images.length === 1 ? "photo" : "photos"}
                </div>
                {filtersActive && (
                  <button
                    onClick={resetFilters}
                    className="inline-flex items-center gap-1 text-red-500 hover:text-red-600 transition-colors"
                  >
                    <X className="h-3 w-3" /> Clear filters
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {/* ============================================================ */}
        {/* CONTENT STATES                                                */}
        {/* ============================================================ */}
        {loading ? (
          /* Loading skeletons */
          <div
            className={
              view === "masonry"
                ? "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 auto-rows-[200px]"
                : "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4"
            }
          >
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className={`relative rounded-2xl sm:rounded-[1.5rem] overflow-hidden bg-[var(--card)]/60 backdrop-blur-md border border-[var(--border)] ${
                  view === "masonry" && i % 5 === 0
                    ? "md:col-span-2 md:row-span-2"
                    : ""
                } ${view === "grid" ? "aspect-[4/3]" : ""}`}
              >
                <Skeleton className="absolute inset-0 rounded-none" />
              </div>
            ))}
          </div>
        ) : error ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
            className="relative text-center py-24 sm:py-32 border border-red-500/20 rounded-[3rem] bg-gradient-to-b from-red-500/[0.06] to-transparent backdrop-blur-md overflow-hidden"
          >
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-80 h-80 bg-red-500/10 rounded-full blur-3xl pointer-events-none" />
            <div className="inline-flex w-20 h-20 rounded-2xl bg-red-500/10 ring-1 ring-red-500/20 items-center justify-center mb-6">
              <AlertCircle
                className="h-10 w-10 text-red-500"
                strokeWidth={2.5}
              />
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-red-600 mb-2 tracking-tight">
              Could not load the gallery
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
        ) : images.length === 0 ? (
          /* No images at all */
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
            className="relative text-center py-24 sm:py-32 border border-dashed border-[var(--border)] rounded-[3rem] bg-[var(--card)]/40 backdrop-blur-md overflow-hidden"
          >
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-80 h-80 bg-brand-500/[0.06] rounded-full blur-3xl pointer-events-none" />
            <div className="relative inline-flex mb-7">
              <div className="absolute inset-0 -m-3 bg-brand-500/10 rounded-full blur-2xl" />
              <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-brand-500/15 to-transparent ring-1 ring-brand-500/20 grid place-items-center">
                <div className="w-16 h-16 rounded-full bg-[var(--bg-soft)] ring-1 ring-[var(--border)] grid place-items-center">
                  <ImageIcon
                    className="h-8 w-8 text-[var(--fg-muted)] opacity-60"
                    strokeWidth={2.5}
                  />
                </div>
              </div>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold mb-2 tracking-tight">
              No photos yet
            </h3>
            <p className="text-sm text-[var(--fg-muted)] max-w-md mx-auto font-medium leading-relaxed">
              We're currently updating the gallery. Check back soon to see the
              vibrant life at {SCHOOL.shortName}!
            </p>
          </motion.div>
        ) : filtered.length === 0 ? (
          /* No results for filters */
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
            className="relative text-center py-24 sm:py-32 border border-dashed border-[var(--border)] rounded-[3rem] bg-[var(--card)]/50 backdrop-blur-md overflow-hidden"
          >
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-80 h-80 bg-amber-500/[0.06] rounded-full blur-3xl pointer-events-none" />
            <div className="relative inline-flex mb-7">
              <div className="absolute inset-0 -m-3 bg-amber-500/10 rounded-full blur-2xl" />
              <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-amber-500/15 to-transparent ring-1 ring-amber-500/20 grid place-items-center">
                <div className="w-16 h-16 rounded-full bg-[var(--bg-soft)] ring-1 ring-[var(--border)] grid place-items-center">
                  <Search
                    className="h-8 w-8 text-amber-500 opacity-80"
                    strokeWidth={2.5}
                  />
                </div>
              </div>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold mb-2 tracking-tight">
              No photos match your filters
            </h3>
            <p className="text-sm text-[var(--fg-muted)] max-w-md mx-auto font-medium leading-relaxed mb-6">
              Try a different keyword or category to explore more of{" "}
              {SCHOOL.shortName}'s collection.
            </p>
            <Button
              onClick={resetFilters}
              variant="outline"
              className="rounded-xl"
            >
              <X className="mr-2 h-4 w-4" /> Clear filters
            </Button>
          </motion.div>
        ) : view === "masonry" ? (
          /* ============================================================ */
          /* MASONRY / BENTO GRID                                           */
          /* ============================================================ */
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 auto-rows-[200px]">
            {filtered.map((img, i) => {
              const isFeatured = i % 5 === 0;
              return (
                <motion.button
                  key={img._id}
                  id={`photo-${img._id}`}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{
                    delay: (i % 8) * 0.05,
                    duration: 0.6,
                    ease: EASE,
                  }}
                  onClick={() => setPreviewIndex(i)}
                  className={`
                    relative rounded-2xl sm:rounded-[1.5rem] overflow-hidden group scroll-mt-24
                    bg-[var(--card)] border border-[var(--border)]
                    ring-1 ring-inset ring-white/[0.04]
                    hover:border-[var(--primary)]/40
                    hover:shadow-2xl hover:shadow-black/[0.15]
                    transition-all duration-500
                    ${isFeatured ? "md:col-span-2 md:row-span-2" : ""}
                  `}
                >
                  <div className="absolute -inset-1 rounded-[1.5rem] bg-gradient-to-br from-brand-500/20 via-transparent to-blue-500/10 opacity-0 group-hover:opacity-100 blur-md transition-opacity duration-500 -z-10 pointer-events-none" />

                  <Image
                    src={img.image}
                    alt={img.title || "Netrokona Collectorate School gallery photo"}
                    fill
                    className="object-contain bg-[#07182b] group-hover:scale-[1.08] transition-transform duration-[900ms] ease-out"
                    sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
                   
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-60 group-hover:opacity-100 transition-opacity duration-500" />

                  {/* Hover overlay with title + action */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex flex-col justify-end p-4 sm:p-5 text-left">
                    <div className="translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                      <div className="w-9 h-9 rounded-full bg-white/15 backdrop-blur-xl border border-white/25 ring-1 ring-inset ring-white/20 grid place-items-center mb-3 shadow-lg shadow-black/20">
                        <Maximize2
                          className="h-4 w-4 text-white"
                          strokeWidth={2.5}
                        />
                      </div>
                      <p className="text-white font-bold text-sm sm:text-base leading-tight line-clamp-2 drop-shadow-lg tracking-tight">
                        {img.title || "Untitled"}
                      </p>
                      {img.category ||
                        (guessCategory(img.title) && (
                          <p className="text-white/60 text-[10px] font-black uppercase tracking-[0.18em] mt-1">
                            {img.category || guessCategory(img.title)}
                          </p>
                        ))}
                    </div>
                  </div>

                  {/* Index badge */}
                  <div className="absolute top-3 left-3 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                    <div className="px-2 py-0.5 rounded-md bg-black/40 backdrop-blur-md text-white text-[10px] font-black uppercase tracking-[0.16em] border border-white/15 tabular-nums">
                      {String(i + 1).padStart(2, "0")}
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        ) : (
          /* ============================================================ */
          /* UNIFORM GRID VIEW                                              */
          /* ============================================================ */
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {filtered.map((img, i) => (
              <motion.button
                key={img._id}
                id={`photo-${img._id}`}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{
                  delay: (i % 8) * 0.04,
                  duration: 0.5,
                  ease: EASE,
                }}
                onClick={() => setPreviewIndex(i)}
                whileHover={{ y: -4 }}
                className="relative aspect-[4/3] rounded-2xl overflow-hidden group scroll-mt-24 bg-[var(--card)] border border-[var(--border)] hover:border-[var(--primary)]/40 hover:shadow-2xl hover:shadow-black/[0.12] transition-all duration-500"
              >
                <Image
                  src={img.image}
                  alt={img.title || "Netrokona Collectorate School gallery photo"}
                  fill
                  className="object-contain bg-[#07182b] group-hover:scale-105 transition-transform duration-700 ease-out"
                  sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
                 
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="absolute inset-0 flex flex-col justify-end p-3 text-left opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                  <p className="text-white font-bold text-xs sm:text-sm line-clamp-2 drop-shadow-lg">
                    {img.title || "Untitled"}
                  </p>
                </div>
                <div className="absolute top-2 right-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                  <div className="w-7 h-7 rounded-full bg-white/15 backdrop-blur-md border border-white/25 grid place-items-center">
                    <Maximize2
                      className="h-3 w-3 text-white"
                      strokeWidth={2.5}
                    />
                  </div>
                </div>
              </motion.button>
            ))}
          </div>
        )}

        {/* ============================================================ */}
        {/* CTA BAND                                                      */}
        {/* ============================================================ */}
        {!loading && !error && images.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: EASE }}
            className="relative mt-20 rounded-[2.5rem] overflow-hidden border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md p-8 lg:p-14 text-center"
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
              <Sparkles className="h-3.5 w-3.5 mr-2" /> Relive the Moments
            </Badge>

            <h3 className="text-3xl lg:text-4xl font-black font-display tracking-tight mb-4 max-w-2xl mx-auto">
              See More of{" "}
              <span className="gradient-text">{SCHOOL.shortName} Life</span>
            </h3>
            <p className="text-[var(--fg-muted)] text-lg font-medium leading-relaxed max-w-xl mx-auto mb-8">
              Follow the official Facebook page for the latest photos, event
              albums, and behind-the-scenes moments from our community.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <a
                href={SCHOOL.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl gradient-brand shadow-glow text-white font-bold text-sm group/cta hover:shadow-xl transition-shadow"
              >
                <Facebook className="h-4 w-4" />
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

            <div className="pointer-events-none absolute inset-0 -z-[1]">
              <Star className="absolute top-10 left-10 h-6 w-6 text-amber-500/20" />
              <Compass className="absolute bottom-12 right-12 h-8 w-8 text-blue-500/20" />
              <Zap className="absolute top-16 right-20 h-6 w-6 text-brand-500/20" />
              <Trophy className="absolute bottom-16 left-24 h-6 w-6 text-emerald-500/20" />
            </div>
          </motion.div>
        )}
      </section>

      {/* ============================================================ */}
      {/* PREMIUM LIGHTBOX                                              */}
      {/* ============================================================ */}
      <AnimatePresence>
        {previewIndex !== null && currentImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-2xl flex flex-col overflow-hidden select-none"
            onClick={() => {
              setPreviewIndex(null);
              setSlideshow(false);
              setZoom(false);
            }}
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
          >
            {/* Ambient glows */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.03),transparent_70%)] pointer-events-none" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[70vw] h-[70vh] bg-brand-500/[0.08] rounded-full blur-[120px] pointer-events-none" />

            {/* Top bar: counter + actions + close */}
            <div className="relative flex items-center justify-between gap-2 p-3 sm:p-6 absolute top-0 inset-x-0 z-50">
              {/* Counter pill */}
              <div className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-full bg-white/[0.06] backdrop-blur-xl border border-white/10 ring-1 ring-inset ring-white/[0.05]">
                <Sparkles
                  className="h-3.5 w-3.5 text-amber-400"
                  strokeWidth={2.5}
                />
                <span className="text-white/80 font-black tracking-[0.18em] text-[10px] sm:text-[11px] uppercase tabular-nums">
                  {previewIndex + 1}{" "}
                  <span className="text-white/40">/</span> {filtered.length}
                </span>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-1.5 sm:gap-2">
                {/* Slideshow */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setSlideshow((v) => !v);
                  }}
                  aria-label={slideshow ? "Pause slideshow" : "Play slideshow"}
                  title={
                    slideshow
                      ? "Pause slideshow (Space)"
                      : "Play slideshow (Space)"
                  }
                  className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full backdrop-blur-xl text-white grid place-items-center transition-all border ring-1 ring-inset ring-white/[0.05] ${
                    slideshow
                      ? "bg-emerald-500/90 border-emerald-400/50"
                      : "bg-white/[0.06] hover:bg-white/20 border-white/10"
                  }`}
                >
                  {slideshow ? (
                    <Pause className="h-4 w-4" strokeWidth={2.5} />
                  ) : (
                    <Play className="h-4 w-4" strokeWidth={2.5} />
                  )}
                </button>

                {/* Zoom toggle */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setZoom((v) => !v);
                  }}
                  aria-label={zoom ? "Fit to screen" : "Zoom in"}
                  title={zoom ? "Fit to screen (F)" : "Zoom in (F)"}
                  className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full backdrop-blur-xl text-white grid place-items-center transition-all border ring-1 ring-inset ring-white/[0.05] ${
                    zoom
                      ? "bg-brand-500/90 border-brand-400/50"
                      : "bg-white/[0.06] hover:bg-white/20 border-white/10"
                  }`}
                >
                  {zoom ? (
                    <Minimize2 className="h-4 w-4" strokeWidth={2.5} />
                  ) : (
                    <Maximize className="h-4 w-4" strokeWidth={2.5} />
                  )}
                </button>

                {/* Copy link */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    void copyLink();
                  }}
                  aria-label="Copy photo link"
                  title="Copy link"
                  className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/[0.06] hover:bg-white/20 backdrop-blur-xl text-white grid place-items-center transition-all border border-white/10 ring-1 ring-inset ring-white/[0.05]"
                >
                  <LinkIcon className="h-4 w-4" strokeWidth={2.5} />
                </button>

                {/* Share */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    void shareLink(currentImage);
                  }}
                  aria-label="Share photo"
                  title="Share"
                  className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/[0.06] hover:bg-white/20 backdrop-blur-xl text-white grid place-items-center transition-all border border-white/10 ring-1 ring-inset ring-white/[0.05]"
                >
                  <Share2 className="h-4 w-4" strokeWidth={2.5} />
                </button>

                {/* Download */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    void downloadImage(currentImage);
                  }}
                  aria-label="Download photo"
                  title="Download"
                  className="hidden sm:grid w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/[0.06] hover:bg-white/20 backdrop-blur-xl text-white place-items-center transition-all border border-white/10 ring-1 ring-inset ring-white/[0.05]"
                >
                  <Download className="h-4 w-4" strokeWidth={2.5} />
                </button>

                {/* Close */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setPreviewIndex(null);
                    setSlideshow(false);
                    setZoom(false);
                  }}
                  className="group/close w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/[0.06] hover:bg-red-500/90 backdrop-blur-xl text-white grid place-items-center transition-all border border-white/10 hover:border-red-400/50 hover:scale-105 ring-1 ring-inset ring-white/[0.05]"
                  aria-label="Close gallery"
                  title="Close (Esc)"
                >
                  <X
                    className="h-4 w-4 group-hover/close:rotate-90 transition-transform duration-300"
                    strokeWidth={2.5}
                  />
                </button>
              </div>
            </div>

            {/* Navigation arrows */}
            {filtered.length > 1 && (
              <>
                <button
                  onClick={prevImage}
                  className="group/nav absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white/[0.06] hover:bg-white/20 backdrop-blur-xl text-white grid place-items-center transition-all duration-300 z-50 border border-white/10 hover:border-white/25 hover:scale-110 ring-1 ring-inset ring-white/[0.05] shadow-lg shadow-black/30"
                  aria-label="Previous image"
                >
                  <ChevronLeft
                    className="h-6 w-6 sm:h-7 sm:w-7 group-hover/nav:-translate-x-0.5 transition-transform duration-300"
                    strokeWidth={2.5}
                  />
                </button>
                <button
                  onClick={nextImage}
                  className="group/nav absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white/[0.06] hover:bg-white/20 backdrop-blur-xl text-white grid place-items-center transition-all duration-300 z-50 border border-white/10 hover:border-white/25 hover:scale-110 ring-1 ring-inset ring-white/[0.05] shadow-lg shadow-black/30"
                  aria-label="Next image"
                >
                  <ChevronRight
                    className="h-6 w-6 sm:h-7 sm:w-7 group-hover/nav:translate-x-0.5 transition-transform duration-300"
                    strokeWidth={2.5}
                  />
                </button>
              </>
            )}

            {/* Main image */}
            <div className="flex-1 flex items-center justify-center p-4 sm:px-20 sm:py-20 relative z-10 min-h-0">
              <motion.div
                key={previewIndex}
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.4, ease: EASE }}
                className={`relative w-full max-w-6xl rounded-2xl overflow-hidden shadow-2xl shadow-black/60 ring-1 ring-white/10 ${
                  zoom
                    ? "aspect-auto h-full cursor-zoom-out"
                    : "aspect-video sm:aspect-auto sm:h-[68vh] cursor-zoom-in"
                }`}
                onClick={(e) => {
                  e.stopPropagation();
                  setZoom((v) => !v);
                }}
              >
                <Image
                  src={currentImage.image}
                  alt={currentImage.title || "Netrokona Collectorate School gallery photo"}
                  fill
                  className={
                    zoom
                      ? "object-contain transition-transform duration-500"
                      : "object-contain transition-transform duration-500"
                  }
                 
                  priority
                />
              </motion.div>
            </div>

            {/* Thumbnail rail */}
            {filtered.length > 1 && (
              <div
                className="relative z-40 px-4 sm:px-8 pb-2"
                onClick={(e) => e.stopPropagation()}
              >
                <div
                  ref={thumbnailRailRef}
                  className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-white/20"
                  style={{ scrollbarWidth: "thin" }}
                >
                  {filtered.map((t, i) => (
                    <button
                      key={t._id}
                      data-thumb={i}
                      onClick={() => setPreviewIndex(i)}
                      className={`relative w-14 h-14 sm:w-16 sm:h-16 rounded-lg overflow-hidden shrink-0 ring-2 transition-all ${
                        i === previewIndex
                          ? "ring-amber-400 shadow-lg shadow-amber-400/30"
                          : "ring-white/15 hover:ring-white/40 opacity-60 hover:opacity-100"
                      }`}
                      aria-label={`Go to photo ${i + 1}`}
                    >
                      <Image
                        src={t.image}
                        alt={t.title || `Netrokona Collectorate School gallery photo ${i + 1}`}
                        fill
                        className="object-contain bg-[#07182b]"
                        sizes="64px"
                       
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Bottom title + shortcuts */}
            <div className="relative z-40 px-4 pb-6 text-center pointer-events-none">
              <motion.div
                key={`title-${previewIndex}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1, ease: EASE }}
              >
                <h3 className="text-white text-lg sm:text-2xl font-bold drop-shadow-2xl tracking-tight line-clamp-2 px-4">
                  {currentImage.title || "Untitled"}
                </h3>
                <p className="text-white/40 text-[10px] font-black uppercase tracking-[0.25em] mt-2">
                  ← → navigate · Space slideshow · F zoom · Esc close
                </p>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ============================================================ */}
      {/* BACK TO TOP                                                   */}
      {/* ============================================================ */}
      <AnimatePresence>
        {showBackToTop && previewIndex === null && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 10 }}
            transition={{ duration: 0.3, ease: EASE }}
            onClick={scrollToTop}
            aria-label="Back to top"
            className="fixed bottom-6 right-6 z-50 grid place-items-center w-12 h-12 rounded-full gradient-brand text-white shadow-2xl shadow-brand-500/30 ring-1 ring-white/20 hover:scale-110 transition-all duration-300 group"
          >
            <ArrowUp
              className="h-5 w-5 group-hover:-translate-y-0.5 transition-transform duration-300"
              strokeWidth={2.5}
            />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}
