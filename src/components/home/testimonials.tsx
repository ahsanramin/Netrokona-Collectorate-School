"use client";

/* Aurum Prime X component layer — premium navy, emerald, gold and cream design. */

/* ============================================================================
 * NETROKONA COLLECTORATE SCHOOL — PREMIUM TESTIMONIALS
 * ----------------------------------------------------------------------------
 * Institution : Netrokona Collectorate School (EIIN 138346 · Established 2016)
 * Identity    : The only secondary school run by the Netrokona District
 *               Administration
 * Motto       : Knowledge · Discipline · Service
 * Language    : 100% English
 * Design      : Aurum Prime X — deep navy, emerald, antique gold and warm cream
 * Motion      : Featured-story carousel, autoplay controls, search and filters,
 *               rating analytics, expandable quotes and premium card animation
 *
 * Existing usage remains valid:
 *   <Testimonials testimonials={testimonials} />
 * ========================================================================== */

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  GraduationCap,
  HeartHandshake,
  Landmark,
  MessageSquareQuote,
  Pause,
  Play,
  Quote,
  RotateCcw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  Trophy,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

/* ============================================================================
 * TYPES
 * ========================================================================== */

export interface TestimonialMetadata {
  author?: string;
  name?: string;
  role?: string;
  rating?: number | string;
  image?: string | null;
  avatar?: string | null;
  className?: string;
  childClass?: string;
  studentClass?: string;
  verified?: boolean;
  featured?: boolean;
  date?: string;
  [key: string]: unknown;
}

export interface Testimonial {
  _id?: string;
  id?: string;
  title?: string;
  description?: string;
  quote?: string;
  content?: string;
  excerpt?: string;
  author?: string;
  name?: string;
  role?: string;
  rating?: number | string;
  image?: string | null;
  avatar?: string | null;
  className?: string;
  childClass?: string;
  studentClass?: string;
  verified?: boolean;
  featured?: boolean;
  category?: string;
  createdAt?: string;
  updatedAt?: string;
  date?: string;
  metadata?: TestimonialMetadata;
  [key: string]: unknown;
}

export interface TestimonialsProps {
  testimonials?: Testimonial[] | null;
  className?: string;
  admissionsHref?: string;
  contactHref?: string;
  initialVisible?: number;
  autoplayMs?: number;
  showWhenEmpty?: boolean;
  showFeatured?: boolean;
  showControls?: boolean;
  showStats?: boolean;
  showValues?: boolean;
}

interface NormalizedTestimonial {
  id: string;
  author: string;
  role: string;
  quote: string;
  title: string;
  rating: number;
  image: string | null;
  studentClass: string;
  verified: boolean;
  featured: boolean;
  category: string;
  date: string;
  timestamp: number;
  originalIndex: number;
}

type RoleFilter = "all" | "parent" | "student" | "teacher" | "community";
type RatingFilter = "all" | "5" | "4-plus" | "featured";
type SortMode = "featured" | "newest" | "rating" | "author";

interface TrustValue {
  title: string;
  description: string;
  icon: LucideIcon;
  accent: string;
  background: string;
}

/* ============================================================================
 * CONSTANTS
 * ========================================================================== */

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const SCHOOL = {
  name: "Netrokona Collectorate School",
  shortName: "Netrokona Collectorate",
  eiin: "138346",
  established: "2016",
  motto: "Knowledge · Discipline · Service",
  students: "600+",
  teachers: 19,
} as const;

const DEFAULT_QUOTE =
  "This school has been a blessing for our family. The teachers are dedicated, caring and committed to every student's progress.";

const ROLE_FILTERS: Array<{ value: RoleFilter; label: string }> = [
  { value: "all", label: "All Voices" },
  { value: "parent", label: "Parents" },
  { value: "student", label: "Students" },
  { value: "teacher", label: "Teachers" },
  { value: "community", label: "Community" },
];

const TRUST_VALUES: TrustValue[] = [
  {
    title: "Knowledge",
    description:
      "Strong teaching and curiosity that help every learner grow with confidence.",
    icon: BookOpen,
    accent: "text-[#0E7C66] dark:text-emerald-300",
    background: "bg-[#0E7C66]/10",
  },
  {
    title: "Discipline",
    description:
      "A respectful, structured environment where character and responsibility flourish.",
    icon: ShieldCheck,
    accent: "text-[#A98714] dark:text-[#EED47F]",
    background: "bg-[#C9A227]/12",
  },
  {
    title: "Service",
    description:
      "A caring school community devoted to students, families and the wider society.",
    icon: HeartHandshake,
    accent: "text-blue-600 dark:text-blue-300",
    background: "bg-blue-500/10",
  },
];

const CARD_THEMES = [
  {
    accent: "text-[#0E7C66] dark:text-emerald-300",
    background: "bg-[#0E7C66]/10",
    gradient: "from-[#0E7C66] via-emerald-500 to-teal-400",
    orb: "bg-[#0E7C66]",
    border: "hover:border-[#0E7C66]/45",
    avatar: "from-[#0E7C66] to-[#0A4D5C]",
  },
  {
    accent: "text-[#A98714] dark:text-[#EED47F]",
    background: "bg-[#C9A227]/12",
    gradient: "from-[#A98714] via-[#C9A227] to-amber-400",
    orb: "bg-[#C9A227]",
    border: "hover:border-[#C9A227]/55",
    avatar: "from-[#A98714] to-[#C9A227]",
  },
  {
    accent: "text-blue-600 dark:text-blue-300",
    background: "bg-blue-500/10",
    gradient: "from-blue-600 via-sky-500 to-cyan-400",
    orb: "bg-blue-500",
    border: "hover:border-blue-500/45",
    avatar: "from-blue-600 to-cyan-500",
  },
  {
    accent: "text-violet-600 dark:text-violet-300",
    background: "bg-violet-500/10",
    gradient: "from-violet-600 via-purple-500 to-fuchsia-400",
    orb: "bg-violet-500",
    border: "hover:border-violet-500/45",
    avatar: "from-violet-600 to-fuchsia-500",
  },
  {
    accent: "text-rose-600 dark:text-rose-300",
    background: "bg-rose-500/10",
    gradient: "from-rose-600 via-pink-500 to-orange-400",
    orb: "bg-rose-500",
    border: "hover:border-rose-500/45",
    avatar: "from-rose-600 to-orange-500",
  },
] as const;

/* ============================================================================
 * HELPERS
 * ========================================================================== */

function cleanText(value?: string | null): string {
  if (!value) return "";

  return value
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function getInitials(name: string): string {
  const parts = cleanText(name)
    .split(/\s+/)
    .filter(Boolean)
    .filter((part) => !/^(md\.?|mohammad|muhammad)$/i.test(part));

  if (parts.length === 0) return "NC";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();

  return `${parts[0].charAt(0)}${parts[parts.length - 1].charAt(0)}`.toUpperCase();
}

function normalizeRating(value: unknown): number {
  const rating = Number(value);
  if (!Number.isFinite(rating) || rating <= 0) return 5;
  return Math.min(5, Math.max(1, rating));
}

function formatDate(value: string): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return cleanText(value);

  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function roleGroup(role: string): Exclude<RoleFilter, "all"> {
  const normalized = role.toLowerCase();
  if (normalized.includes("parent") || normalized.includes("guardian")) {
    return "parent";
  }
  if (normalized.includes("student") || normalized.includes("alumni")) {
    return "student";
  }
  if (
    normalized.includes("teacher") ||
    normalized.includes("faculty") ||
    normalized.includes("principal")
  ) {
    return "teacher";
  }
  return "community";
}

function normalizeTestimonial(
  testimonial: Testimonial,
  index: number,
): NormalizedTestimonial {
  const metadata = testimonial.metadata || {};
  const author =
    cleanText(metadata.author) ||
    cleanText(metadata.name) ||
    cleanText(testimonial.author) ||
    cleanText(testimonial.name) ||
    "Anonymous Parent";
  const role =
    cleanText(metadata.role) || cleanText(testimonial.role) || "Parent";
  const quote =
    cleanText(testimonial.quote) ||
    cleanText(testimonial.description) ||
    cleanText(testimonial.excerpt) ||
    cleanText(testimonial.content) ||
    DEFAULT_QUOTE;
  const date =
    cleanText(metadata.date) ||
    cleanText(testimonial.date) ||
    cleanText(testimonial.createdAt) ||
    cleanText(testimonial.updatedAt);
  const timestamp = date ? new Date(date).getTime() : 0;

  return {
    id: String(testimonial._id || testimonial.id || `testimonial-${index}`),
    author,
    role,
    quote,
    title: cleanText(testimonial.title),
    rating: normalizeRating(metadata.rating ?? testimonial.rating),
    image:
      cleanText(metadata.image) ||
      cleanText(metadata.avatar) ||
      cleanText(testimonial.image) ||
      cleanText(testimonial.avatar) ||
      null,
    studentClass:
      cleanText(metadata.childClass) ||
      cleanText(metadata.studentClass) ||
      cleanText(metadata.className) ||
      cleanText(testimonial.childClass) ||
      cleanText(testimonial.studentClass) ||
      cleanText(testimonial.className),
    verified: metadata.verified ?? testimonial.verified ?? true,
    featured: Boolean(metadata.featured ?? testimonial.featured),
    category: cleanText(testimonial.category),
    date,
    timestamp: Number.isFinite(timestamp) ? timestamp : 0,
    originalIndex: index,
  };
}

function Stars({
  rating,
  size = "md",
}: {
  rating: number;
  size?: "sm" | "md" | "lg";
}) {
  const rounded = Math.round(rating);
  const className =
    size === "lg" ? "h-6 w-6" : size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4";

  return (
    <div
      className="flex items-center gap-1"
      role="img"
      aria-label={`Rated ${rating.toFixed(1)} out of 5 stars`}
    >
      {Array.from({ length: 5 }).map((_, index) => (
        <motion.span
          key={index}
          initial={{ opacity: 0, scale: 0.55, rotate: -18 }}
          whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
          viewport={{ once: true }}
          transition={{
            duration: 0.38,
            delay: index * 0.055,
            ease: EASE,
          }}
          className="inline-flex"
        >
          <Star
            className={`${className} ${
              index < rounded
                ? "fill-[#C9A227] text-[#C9A227] drop-shadow-[0_2px_5px_rgba(201,162,39,0.35)]"
                : "fill-[var(--bg-soft)] text-[var(--border)]"
            }`}
            strokeWidth={2.2}
          />
        </motion.span>
      ))}
    </div>
  );
}

/* ============================================================================
 * MAIN TESTIMONIALS SECTION
 * ========================================================================== */

export function Testimonials({
  testimonials,
  className = "",
  admissionsHref = "/admissions",
  contactHref = "/contact",
  initialVisible = 6,
  autoplayMs = 6500,
  showWhenEmpty = false,
  showFeatured = true,
  showControls = true,
  showStats = true,
  showValues = true,
}: TestimonialsProps) {
  const reduceMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [ratingFilter, setRatingFilter] = useState<RatingFilter>("all");
  const [sortMode, setSortMode] = useState<SortMode>("featured");
  const [visibleCount, setVisibleCount] = useState(
    initialVisible > 0 ? initialVisible : Number.POSITIVE_INFINITY,
  );
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const allTestimonials = useMemo(
    () =>
      (Array.isArray(testimonials) ? testimonials.filter(Boolean) : []).map(
        normalizeTestimonial,
      ),
    [testimonials],
  );

  const featuredTestimonials = useMemo(() => {
    const marked = allTestimonials.filter((item) => item.featured);
    const source = marked.length > 0 ? marked : allTestimonials;

    return [...source]
      .sort(
        (a, b) =>
          b.rating - a.rating ||
          b.quote.length - a.quote.length ||
          a.originalIndex - b.originalIndex,
      )
      .slice(0, 8);
  }, [allTestimonials]);

  const activeTestimonial =
    featuredTestimonials[
      Math.min(activeIndex, Math.max(featuredTestimonials.length - 1, 0))
    ];

  const filteredTestimonials = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    const filtered = allTestimonials.filter((item) => {
      const matchesRole =
        roleFilter === "all" || roleGroup(item.role) === roleFilter;
      const matchesRating =
        ratingFilter === "all" ||
        (ratingFilter === "5" && item.rating >= 4.75) ||
        (ratingFilter === "4-plus" && item.rating >= 4) ||
        (ratingFilter === "featured" && item.featured);
      const searchable = [
        item.author,
        item.role,
        item.quote,
        item.title,
        item.studentClass,
        item.category,
      ]
        .join(" ")
        .toLowerCase();

      return (
        matchesRole &&
        matchesRating &&
        (!normalizedQuery || searchable.includes(normalizedQuery))
      );
    });

    return [...filtered].sort((a, b) => {
      if (sortMode === "newest") {
        return b.timestamp - a.timestamp || a.originalIndex - b.originalIndex;
      }
      if (sortMode === "rating") {
        return b.rating - a.rating || a.author.localeCompare(b.author);
      }
      if (sortMode === "author") {
        return a.author.localeCompare(b.author);
      }
      return (
        Number(b.featured) - Number(a.featured) ||
        b.rating - a.rating ||
        a.originalIndex - b.originalIndex
      );
    });
  }, [allTestimonials, query, ratingFilter, roleFilter, sortMode]);

  const visibleTestimonials = filteredTestimonials.slice(0, visibleCount);
  const hasActiveFilters =
    Boolean(query.trim()) ||
    roleFilter !== "all" ||
    ratingFilter !== "all" ||
    sortMode !== "featured";

  const averageRating =
    allTestimonials.length > 0
      ? allTestimonials.reduce((sum, item) => sum + item.rating, 0) /
        allTestimonials.length
      : 0;
  const fiveStarCount = allTestimonials.filter(
    (item) => item.rating >= 4.75,
  ).length;
  const fiveStarPercent =
    allTestimonials.length > 0
      ? Math.round((fiveStarCount / allTestimonials.length) * 100)
      : 0;
  const parentCount = allTestimonials.filter(
    (item) => roleGroup(item.role) === "parent",
  ).length;

  const goTo = (index: number) => {
    if (featuredTestimonials.length === 0) return;
    const nextIndex =
      (index + featuredTestimonials.length) % featuredTestimonials.length;
    setDirection(nextIndex >= activeIndex ? 1 : -1);
    setActiveIndex(nextIndex);
  };

  const goNext = () => {
    if (featuredTestimonials.length === 0) return;
    setDirection(1);
    setActiveIndex((index) => (index + 1) % featuredTestimonials.length);
  };

  const goPrevious = () => {
    if (featuredTestimonials.length === 0) return;
    setDirection(-1);
    setActiveIndex(
      (index) =>
        (index - 1 + featuredTestimonials.length) %
        featuredTestimonials.length,
    );
  };

  useEffect(() => {
    if (
      reduceMotion ||
      !isPlaying ||
      isHovered ||
      featuredTestimonials.length <= 1 ||
      autoplayMs <= 0
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setDirection(1);
      setActiveIndex(
        (index) => (index + 1) % featuredTestimonials.length,
      );
    }, autoplayMs);

    return () => window.clearInterval(timer);
  }, [
    activeIndex,
    autoplayMs,
    featuredTestimonials.length,
    isHovered,
    isPlaying,
    reduceMotion,
  ]);

  useEffect(() => {
    setActiveIndex(0);
  }, [featuredTestimonials.length]);

  const resetFilters = () => {
    setQuery("");
    setRoleFilter("all");
    setRatingFilter("all");
    setSortMode("featured");
    setVisibleCount(
      initialVisible > 0 ? initialVisible : Number.POSITIVE_INFINITY,
    );
  };

  const toggleExpanded = (id: string) => {
    setExpandedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const copyQuote = async (item: NormalizedTestimonial) => {
    try {
      await navigator.clipboard.writeText(
        `“${item.quote}”\n— ${item.author}, ${item.role}, ${SCHOOL.name}`,
      );
      setCopiedId(item.id);
      window.setTimeout(() => setCopiedId(null), 2200);
    } catch {
      setCopiedId(null);
    }
  };

  if (allTestimonials.length === 0 && !showWhenEmpty) return null;

  const stats = [
    {
      label: "Community Stories",
      value: String(allTestimonials.length),
      detail: "Testimonials shared by our school community",
      icon: MessageSquareQuote,
      accent: "text-blue-600 dark:text-blue-300",
      background: "bg-blue-500/10",
    },
    {
      label: "Average Rating",
      value: averageRating ? averageRating.toFixed(1) : "—",
      detail: "Average score across published testimonials",
      icon: Star,
      accent: "text-[#A98714] dark:text-[#EED47F]",
      background: "bg-[#C9A227]/12",
    },
    {
      label: "Five-Star Voices",
      value: `${fiveStarPercent}%`,
      detail: `${fiveStarCount} of ${allTestimonials.length} stories rated five stars`,
      icon: Trophy,
      accent: "text-[#0E7C66] dark:text-emerald-300",
      background: "bg-[#0E7C66]/10",
    },
    {
      label: "Parent Perspectives",
      value: String(parentCount),
      detail: `Families among ${SCHOOL.students} students in Classes 6–10`,
      icon: Users,
      accent: "text-violet-600 dark:text-violet-300",
      background: "bg-violet-500/10",
    },
  ];

  return (
    <section
      className={`relative overflow-hidden bg-[var(--bg)] py-24 lg:py-32 ${className}`}
      aria-labelledby="testimonials-title"
    >
      {/* Ambient premium background */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute left-1/4 top-0 h-[38rem] w-[38rem] -translate-y-1/2 rounded-full bg-[#0E7C66]/[0.08] blur-[130px]" />
        <div className="absolute bottom-0 right-1/4 h-[34rem] w-[34rem] translate-y-1/3 rounded-full bg-[#C9A227]/[0.09] blur-[130px]" />
        <div className="absolute left-1/2 top-1/2 h-[44rem] w-[44rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#0A1628]/[0.05] blur-[145px] dark:bg-blue-500/[0.05]" />
        <div
          className="absolute inset-0 opacity-[0.32]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, var(--border) 1px, transparent 0)",
            backgroundSize: "32px 32px",
            maskImage:
              "radial-gradient(ellipse 68% 66% at 50% 50%, black 28%, transparent 100%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 68% 66% at 50% 50%, black 28%, transparent 100%)",
          }}
        />
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#C9A227]/55 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#0E7C66]/45 to-transparent" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mx-auto mb-14 max-w-4xl text-center lg:mb-16">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65, ease: EASE }}
            className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-[var(--border)] bg-[var(--card)]/80 px-4 py-2 shadow-lg shadow-black/[0.04] ring-1 ring-inset ring-white/[0.05] backdrop-blur-xl"
          >
            <MessageSquareQuote className="h-4 w-4 text-[#0E7C66]" strokeWidth={2.5} />
            <span className="text-[11px] font-black uppercase tracking-[0.24em] text-[var(--fg-muted)]">
              Testimonials
            </span>
            <Sparkles className="h-3.5 w-3.5 text-[#C9A227]" strokeWidth={2.5} />
          </motion.div>

          <motion.p
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.06, ease: EASE }}
            className="mb-4 flex items-center justify-center gap-3 text-[11px] font-black uppercase tracking-[0.28em] text-[#A98714] dark:text-[#EED47F]"
          >
            <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#C9A227]" />
            {SCHOOL.shortName} · EIIN {SCHOOL.eiin}
            <span className="h-px w-8 bg-gradient-to-l from-transparent to-[#C9A227]" />
          </motion.p>

          <motion.h2
            id="testimonials-title"
            initial={reduceMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.68, delay: 0.1, ease: EASE }}
            className="font-display text-4xl font-black leading-[1.05] tracking-[-0.04em] text-[var(--fg)] sm:text-5xl lg:text-6xl"
          >
            What Parents{" "}
            <span className="gradient-text bg-gradient-to-r from-[#0E7C66] via-[#12947A] to-[#C9A227] bg-clip-text text-transparent">
              Say About Us
            </span>
          </motion.h2>

          <motion.p
            initial={reduceMotion ? false : { opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65, delay: 0.18, ease: EASE }}
            className="mx-auto mt-6 max-w-2xl text-base font-medium leading-relaxed text-[var(--fg-muted)] sm:text-lg"
          >
            Hear directly from the families and community members who trust{" "}
            {SCHOOL.name} with their children&apos;s future.
          </motion.p>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.26, ease: EASE }}
            className="mt-8 flex flex-wrap items-center justify-center gap-2.5"
          >
            {[
              "District Administration School",
              `${SCHOOL.students} Students`,
              `${SCHOOL.teachers} Dedicated Teachers`,
              SCHOOL.motto,
            ].map((point) => (
              <span
                key={point}
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--card)]/70 px-3.5 py-2 text-[11px] font-black uppercase tracking-[0.13em] text-[var(--fg-muted)] backdrop-blur-xl"
              >
                <BadgeCheck className="h-3.5 w-3.5 text-[#0E7C66]" />
                {point}
              </span>
            ))}
          </motion.div>
        </div>

        {allTestimonials.length === 0 ? (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65, ease: EASE }}
            className="relative overflow-hidden rounded-[2.5rem] border border-dashed border-[var(--border)] bg-[var(--card)]/55 px-6 py-20 text-center shadow-xl shadow-black/[0.03] backdrop-blur-xl sm:px-10"
          >
            <div className="pointer-events-none absolute left-1/2 top-0 h-72 w-72 -translate-x-1/2 -translate-y-1/3 rounded-full bg-[#0E7C66]/10 blur-[80px]" />
            <div className="relative mx-auto mb-7 grid h-28 w-28 place-items-center rounded-full border border-[#C9A227]/30 bg-gradient-to-br from-[#C9A227]/16 to-transparent shadow-2xl">
              <div className="grid h-20 w-20 place-items-center rounded-full border border-[var(--border)] bg-[var(--bg-soft)] text-[#0E7C66]">
                <MessageSquareQuote className="h-9 w-9" strokeWidth={2.2} />
              </div>
            </div>
            <h3 className="relative text-3xl font-black tracking-tight text-[var(--fg)]">
              Community Stories Coming Soon
            </h3>
            <p className="relative mx-auto mt-4 max-w-xl text-base font-medium leading-relaxed text-[var(--fg-muted)]">
              Parent and community testimonials will be published here soon.
              Discover how {SCHOOL.name} supports every learner through
              knowledge, discipline and service.
            </p>
            <Link
              href={contactHref}
              className="relative mt-8 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0E7C66] to-[#0A4D5C] px-6 py-3.5 text-sm font-black text-white shadow-xl shadow-[#0E7C66]/25 transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7C66]"
            >
              Contact the School
              <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.div>
        ) : (
          <>
            {/* Rating statistics */}
            {showStats ? (
              <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map((stat, index) => {
                  const Icon = stat.icon;
                  return (
                    <motion.article
                      key={stat.label}
                      initial={reduceMotion ? false : { opacity: 0, y: 26 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "-50px" }}
                      transition={{
                        duration: 0.58,
                        delay: index * 0.08,
                        ease: EASE,
                      }}
                      className="group relative overflow-hidden rounded-[1.75rem] border border-[var(--border)] bg-[var(--card)]/70 p-6 shadow-lg shadow-black/[0.03] backdrop-blur-xl transition duration-500 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-black/[0.07]"
                    >
                      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#C9A227]/65 to-transparent opacity-0 transition group-hover:opacity-100" />
                      <div
                        className={`relative mb-5 flex h-14 w-14 items-center justify-center rounded-2xl ${stat.background} ${stat.accent} transition duration-500 group-hover:-rotate-3 group-hover:scale-110`}
                      >
                        <Icon className="h-7 w-7" strokeWidth={2.25} />
                      </div>
                      <p className="relative text-3xl font-black tracking-tight text-[var(--fg)]">
                        {stat.value}
                      </p>
                      <h3 className="relative mt-2 text-sm font-black uppercase tracking-[0.14em] text-[var(--fg)]">
                        {stat.label}
                      </h3>
                      <p className="relative mt-2.5 text-sm font-medium leading-7 text-[var(--fg-muted)]">
                        {stat.detail}
                      </p>
                    </motion.article>
                  );
                })}
              </div>
            ) : null}

            {/* Featured testimonial carousel */}
            {showFeatured && activeTestimonial ? (
              <motion.div
                initial={reduceMotion ? false : { opacity: 0, y: 34 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.72, ease: EASE }}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                onFocus={() => setIsHovered(true)}
                onBlur={() => setIsHovered(false)}
                className="relative mb-10 overflow-hidden rounded-[2.5rem] border border-white/10 bg-gradient-to-br from-[#050B14] via-[#0A1628] to-[#073B33] text-white shadow-2xl shadow-[#0A1628]/30"
                aria-roledescription="carousel"
                aria-label="Featured testimonials"
              >
                <div className="pointer-events-none absolute inset-0" aria-hidden="true">
                  <div className="absolute -left-24 top-0 h-80 w-80 rounded-full bg-[#0E7C66]/28 blur-[95px]" />
                  <div className="absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-[#C9A227]/22 blur-[95px]" />
                  <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.045)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.045)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(circle_at_center,black,transparent_80%)]" />
                  <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#C9A227]/80 to-transparent" />
                  <Quote
                    className="absolute -right-8 -top-10 h-64 w-64 rotate-12 text-white/[0.045]"
                    fill="currentColor"
                  />
                </div>

                <div className="relative grid gap-10 p-7 sm:p-10 lg:grid-cols-[0.82fr_1.18fr] lg:p-14">
                  {/* Featured author panel */}
                  <div className="flex flex-col justify-between gap-10">
                    <div>
                      <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#C9A227]/35 bg-[#C9A227]/12 px-4 py-2 text-[11px] font-black uppercase tracking-[0.2em] text-[#EED47F]">
                        <Sparkles className="h-4 w-4" />
                        Featured Community Voice
                      </p>

                      <AnimatePresence mode="wait" initial={false} custom={direction}>
                        <motion.div
                          key={`author-${activeTestimonial.id}`}
                          custom={direction}
                          initial={
                            reduceMotion
                              ? false
                              : { opacity: 0, x: direction * 34 }
                          }
                          animate={{ opacity: 1, x: 0 }}
                          exit={
                            reduceMotion
                              ? undefined
                              : { opacity: 0, x: direction * -28 }
                          }
                          transition={{ duration: 0.48, ease: EASE }}
                        >
                          <div className="relative mb-7 h-28 w-28">
                            <div className="absolute -inset-3 rounded-[2.25rem] bg-gradient-to-br from-[#0E7C66]/45 to-[#C9A227]/40 blur-2xl" />
                            <div className="relative h-28 w-28 overflow-hidden rounded-[2rem] border border-white/20 bg-gradient-to-br from-[#0E7C66] to-[#0A4D5C] shadow-2xl">
                              {activeTestimonial.image ? (
                                <Image
                                  src={activeTestimonial.image}
                                  alt={activeTestimonial.author}
                                  fill
                                  sizes="112px"
                                  className="object-cover"
                                />
                              ) : (
                                <div className="grid h-full w-full place-items-center text-4xl font-black tracking-tight">
                                  {getInitials(activeTestimonial.author)}
                                </div>
                              )}
                              <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/25 via-transparent to-transparent" />
                            </div>

                            {activeTestimonial.verified ? (
                              <span className="absolute -bottom-2 -right-2 grid h-10 w-10 place-items-center rounded-full border-4 border-[#0A1628] bg-emerald-500 text-white shadow-xl shadow-emerald-500/30">
                                <BadgeCheck className="h-5 w-5" strokeWidth={2.6} />
                              </span>
                            ) : null}
                          </div>

                          <h3 className="text-3xl font-black tracking-tight sm:text-4xl">
                            {activeTestimonial.author}
                          </h3>
                          <p className="mt-2 text-sm font-black uppercase tracking-[0.17em] text-[#EED47F]">
                            {activeTestimonial.role}
                          </p>

                          <div className="mt-5 flex flex-wrap gap-2">
                            {activeTestimonial.studentClass ? (
                              <span className="inline-flex items-center gap-2 rounded-full border border-white/14 bg-white/[0.07] px-3.5 py-2 text-xs font-bold text-white/78 backdrop-blur-xl">
                                <GraduationCap className="h-4 w-4 text-emerald-300" />
                                {activeTestimonial.studentClass}
                              </span>
                            ) : null}
                            {activeTestimonial.date ? (
                              <span className="inline-flex items-center gap-2 rounded-full border border-white/14 bg-white/[0.07] px-3.5 py-2 text-xs font-bold text-white/78 backdrop-blur-xl">
                                <CalendarDays className="h-4 w-4 text-[#EED47F]" />
                                {formatDate(activeTestimonial.date)}
                              </span>
                            ) : null}
                            <span className="inline-flex items-center gap-2 rounded-full border border-white/14 bg-white/[0.07] px-3.5 py-2 text-xs font-bold text-white/78 backdrop-blur-xl">
                              <Landmark className="h-4 w-4 text-emerald-300" />
                              {SCHOOL.shortName}
                            </span>
                          </div>
                        </motion.div>
                      </AnimatePresence>
                    </div>

                    {/* Carousel controls */}
                    <div>
                      <div className="mb-5 flex items-center gap-3">
                        <button
                          type="button"
                          onClick={goPrevious}
                          disabled={featuredTestimonials.length <= 1}
                          aria-label="Previous featured testimonial"
                          className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-white/[0.07] text-white backdrop-blur-xl transition duration-300 hover:-translate-y-0.5 hover:border-[#C9A227]/55 hover:text-[#EED47F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A227] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <ChevronLeft className="h-5 w-5" strokeWidth={2.5} />
                        </button>

                        {!reduceMotion && featuredTestimonials.length > 1 ? (
                          <button
                            type="button"
                            onClick={() => setIsPlaying((value) => !value)}
                            aria-label={
                              isPlaying
                                ? "Pause testimonial autoplay"
                                : "Play testimonial autoplay"
                            }
                            aria-pressed={!isPlaying}
                            className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-white/[0.07] text-white backdrop-blur-xl transition duration-300 hover:-translate-y-0.5 hover:border-emerald-300/55 hover:text-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
                          >
                            {isPlaying ? (
                              <Pause className="h-5 w-5" fill="currentColor" />
                            ) : (
                              <Play className="h-5 w-5" fill="currentColor" />
                            )}
                          </button>
                        ) : null}

                        <button
                          type="button"
                          onClick={goNext}
                          disabled={featuredTestimonials.length <= 1}
                          aria-label="Next featured testimonial"
                          className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-white/[0.07] text-white backdrop-blur-xl transition duration-300 hover:-translate-y-0.5 hover:border-[#C9A227]/55 hover:text-[#EED47F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A227] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <ChevronRight className="h-5 w-5" strokeWidth={2.5} />
                        </button>

                        <span className="ml-2 text-sm font-black tabular-nums text-white/60">
                          {String(activeIndex + 1).padStart(2, "0")} /{" "}
                          {String(featuredTestimonials.length).padStart(2, "0")}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-2" aria-label="Choose featured testimonial">
                        {featuredTestimonials.map((item, index) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => goTo(index)}
                            aria-label={`Show testimonial from ${item.author}`}
                            aria-current={index === activeIndex}
                            className={`h-2.5 rounded-full transition-all duration-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A227] ${
                              index === activeIndex
                                ? "w-12 bg-gradient-to-r from-[#0E7C66] to-[#C9A227]"
                                : "w-2.5 bg-white/25 hover:bg-white/55"
                            }`}
                          />
                        ))}
                      </div>

                      {!reduceMotion &&
                      isPlaying &&
                      !isHovered &&
                      featuredTestimonials.length > 1 ? (
                        <div className="mt-5 h-1 overflow-hidden rounded-full bg-white/10">
                          <motion.div
                            key={`progress-${activeIndex}`}
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: 1 }}
                            transition={{
                              duration: autoplayMs / 1000,
                              ease: "linear",
                            }}
                            className="h-full origin-left rounded-full bg-gradient-to-r from-[#0E7C66] to-[#C9A227]"
                          />
                        </div>
                      ) : null}
                    </div>
                  </div>

                  {/* Featured quote */}
                  <div className="relative flex min-h-[24rem] flex-col justify-center rounded-[2rem] border border-white/12 bg-white/[0.055] p-7 shadow-2xl backdrop-blur-2xl sm:p-10">
                    <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#C9A227]/75 to-transparent" />
                    <Quote
                      className="absolute -left-3 -top-5 h-24 w-24 text-[#C9A227]/16"
                      fill="currentColor"
                      aria-hidden="true"
                    />

                    <AnimatePresence mode="wait" initial={false} custom={direction}>
                      <motion.figure
                        key={`quote-${activeTestimonial.id}`}
                        custom={direction}
                        initial={
                          reduceMotion
                            ? false
                            : { opacity: 0, x: direction * 44, y: 12 }
                        }
                        animate={{ opacity: 1, x: 0, y: 0 }}
                        exit={
                          reduceMotion
                            ? undefined
                            : { opacity: 0, x: direction * -36, y: -8 }
                        }
                        transition={{ duration: 0.52, ease: EASE }}
                        className="relative"
                        aria-live="polite"
                      >
                        <Stars rating={activeTestimonial.rating} size="lg" />

                        {activeTestimonial.title ? (
                          <h3 className="mt-7 text-2xl font-black tracking-tight text-white sm:text-3xl">
                            {activeTestimonial.title}
                          </h3>
                        ) : null}

                        <blockquote className="mt-7 text-2xl font-medium italic leading-[1.65] tracking-[-0.015em] text-white/92 sm:text-3xl sm:leading-[1.6]">
                          <span className="mr-1 text-[#EED47F]">“</span>
                          {activeTestimonial.quote}
                          <span className="ml-1 text-[#EED47F]">”</span>
                        </blockquote>

                        <figcaption className="mt-9 flex flex-wrap items-center justify-between gap-5 border-t border-white/12 pt-6">
                          <div>
                            <p className="font-display text-2xl font-semibold italic text-white">
                              {activeTestimonial.author}
                            </p>
                            <p className="mt-1 text-[11px] font-black uppercase tracking-[0.18em] text-white/55">
                              {activeTestimonial.role} · {SCHOOL.name}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => copyQuote(activeTestimonial)}
                            aria-label="Copy featured testimonial"
                            title="Copy testimonial"
                            className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-white/[0.07] text-white/75 backdrop-blur-xl transition duration-300 hover:-translate-y-0.5 hover:border-[#C9A227]/55 hover:text-[#EED47F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A227]"
                          >
                            {copiedId === activeTestimonial.id ? (
                              <Check className="h-5 w-5 text-emerald-300" />
                            ) : (
                              <Copy className="h-5 w-5" />
                            )}
                          </button>
                        </figcaption>
                      </motion.figure>
                    </AnimatePresence>
                  </div>
                </div>
              </motion.div>
            ) : null}

            {/* Search and filters */}
            {showControls ? (
              <motion.div
                initial={reduceMotion ? false : { opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.65, ease: EASE }}
                className="relative mb-10 overflow-hidden rounded-[2rem] border border-[var(--border)] bg-[var(--card)]/75 p-5 shadow-2xl shadow-black/[0.05] backdrop-blur-2xl sm:p-7"
              >
                <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#C9A227]/70 to-transparent" />
                <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-[#0E7C66]/10 blur-[75px]" />

                <div className="relative grid gap-4 xl:grid-cols-[1.35fr_1fr_auto] xl:items-center">
                  <label className="group relative block">
                    <span className="sr-only">Search testimonials</span>
                    <Search className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--fg-muted)] transition group-focus-within:text-[#0E7C66]" />
                    <input
                      type="search"
                      value={query}
                      onChange={(event) => {
                        setQuery(event.target.value);
                        setVisibleCount(
                          initialVisible > 0
                            ? initialVisible
                            : Number.POSITIVE_INFINITY,
                        );
                      }}
                      placeholder="Search by author, role, class or story…"
                      className="h-14 w-full rounded-2xl border border-[var(--border)] bg-[var(--bg)]/80 pl-14 pr-12 text-sm font-semibold text-[var(--fg)] shadow-inner outline-none transition placeholder:text-[var(--fg-muted)]/75 focus:border-[#0E7C66]/55 focus:ring-4 focus:ring-[#0E7C66]/10"
                    />
                    {query ? (
                      <button
                        type="button"
                        onClick={() => setQuery("")}
                        aria-label="Clear testimonial search"
                        className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-xl text-[var(--fg-muted)] transition hover:bg-[var(--bg-soft)] hover:text-[var(--fg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7C66]"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    ) : null}
                  </label>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="relative block">
                      <span className="sr-only">Filter by rating</span>
                      <Star className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 fill-[#C9A227] text-[#C9A227]" />
                      <select
                        value={ratingFilter}
                        onChange={(event) =>
                          setRatingFilter(event.target.value as RatingFilter)
                        }
                        className="h-14 w-full appearance-none rounded-2xl border border-[var(--border)] bg-[var(--bg)]/80 pl-11 pr-10 text-sm font-bold text-[var(--fg)] outline-none transition focus:border-[#C9A227]/60 focus:ring-4 focus:ring-[#C9A227]/10"
                      >
                        <option value="all">All Ratings</option>
                        <option value="5">Five-Star Stories</option>
                        <option value="4-plus">4 Stars and Above</option>
                        <option value="featured">Featured Stories</option>
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--fg-muted)]" />
                    </label>

                    <label className="relative block">
                      <span className="sr-only">Sort testimonials</span>
                      <SlidersHorizontal className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0E7C66]" />
                      <select
                        value={sortMode}
                        onChange={(event) =>
                          setSortMode(event.target.value as SortMode)
                        }
                        className="h-14 w-full appearance-none rounded-2xl border border-[var(--border)] bg-[var(--bg)]/80 pl-11 pr-10 text-sm font-bold text-[var(--fg)] outline-none transition focus:border-[#0E7C66]/55 focus:ring-4 focus:ring-[#0E7C66]/10"
                      >
                        <option value="featured">Featured First</option>
                        <option value="newest">Newest First</option>
                        <option value="rating">Highest Rated</option>
                        <option value="author">Author A–Z</option>
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--fg-muted)]" />
                    </label>
                  </div>

                  {hasActiveFilters ? (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="inline-flex h-14 items-center justify-center gap-2 rounded-2xl border border-[#C9A227]/35 bg-[#C9A227]/10 px-5 text-xs font-black uppercase tracking-[0.12em] text-[#A98714] transition hover:-translate-y-0.5 hover:bg-[#C9A227]/16 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A227] dark:text-[#EED47F]"
                    >
                      <RotateCcw className="h-4 w-4" />
                      Reset
                    </button>
                  ) : (
                    <div className="hidden h-14 items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--bg)]/65 px-5 text-xs font-black uppercase tracking-[0.12em] text-[var(--fg-muted)] xl:inline-flex">
                      <BadgeCheck className="h-4 w-4 text-[#0E7C66]" />
                      Community Voices
                    </div>
                  )}
                </div>

                <div className="relative mt-6 flex flex-col gap-4 border-t border-[var(--border)] pt-5 lg:flex-row lg:items-center lg:justify-between">
                  <div className="flex flex-wrap gap-2" aria-label="Filter by testimonial role">
                    {ROLE_FILTERS.map((filter) => {
                      const count =
                        filter.value === "all"
                          ? allTestimonials.length
                          : allTestimonials.filter(
                              (item) => roleGroup(item.role) === filter.value,
                            ).length;
                      const active = roleFilter === filter.value;

                      return (
                        <button
                          key={filter.value}
                          type="button"
                          onClick={() => setRoleFilter(filter.value)}
                          aria-pressed={active}
                          className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-xs font-black uppercase tracking-[0.12em] transition duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7C66] ${
                            active
                              ? "border-[#0E7C66] bg-gradient-to-r from-[#0E7C66] to-[#0A4D5C] text-white shadow-lg shadow-[#0E7C66]/25"
                              : "border-[var(--border)] bg-[var(--bg)]/70 text-[var(--fg-muted)] hover:-translate-y-0.5 hover:border-[#0E7C66]/45 hover:text-[#0E7C66]"
                          }`}
                        >
                          {filter.label}
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] ${
                              active
                                ? "bg-white/18 text-white"
                                : "bg-[var(--bg-soft)] text-[var(--fg-muted)]"
                            }`}
                          >
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <p className="text-sm font-bold text-[var(--fg-muted)]" aria-live="polite">
                    Showing{" "}
                    <span className="font-black text-[var(--fg)]">
                      {visibleTestimonials.length}
                    </span>{" "}
                    of{" "}
                    <span className="font-black text-[var(--fg)]">
                      {filteredTestimonials.length}
                    </span>{" "}
                    community stories
                  </p>
                </div>
              </motion.div>
            ) : null}

            {/* Testimonial cards / no results */}
            {filteredTestimonials.length === 0 ? (
              <motion.div
                initial={reduceMotion ? false : { opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: EASE }}
                className="relative overflow-hidden rounded-[2.5rem] border border-dashed border-[var(--border)] bg-[var(--card)]/55 px-6 py-16 text-center backdrop-blur-xl sm:px-10 sm:py-20"
              >
                <div className="relative mx-auto mb-6 grid h-24 w-24 place-items-center rounded-full border border-[#0E7C66]/25 bg-[#0E7C66]/10 text-[#0E7C66]">
                  <Search className="h-11 w-11" strokeWidth={2.1} />
                </div>
                <h3 className="relative text-3xl font-black tracking-tight text-[var(--fg)]">
                  No Matching Stories Found
                </h3>
                <p className="relative mx-auto mt-4 max-w-lg text-base font-medium leading-relaxed text-[var(--fg-muted)]">
                  Try another author, role or rating, or reset the filters to
                  view every community testimonial.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="relative mt-8 inline-flex items-center gap-2 rounded-xl border border-[#0E7C66]/30 bg-[#0E7C66]/10 px-6 py-3.5 text-sm font-black text-[#0E7C66] transition hover:-translate-y-0.5 hover:bg-[#0E7C66]/16 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7C66] dark:text-emerald-300"
                >
                  <RotateCcw className="h-4 w-4" />
                  Reset Filters
                </button>
              </motion.div>
            ) : (
              <>
                <motion.div
                  layout={!reduceMotion}
                  className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8"
                >
                  <AnimatePresence mode="popLayout" initial={false}>
                    {visibleTestimonials.map((item, index) => {
                      const theme = CARD_THEMES[index % CARD_THEMES.length];
                      const expanded = expandedIds.has(item.id);
                      const isLongQuote = item.quote.length > 280;

                      return (
                        <motion.article
                          layout={!reduceMotion}
                          key={item.id}
                          initial={
                            reduceMotion
                              ? false
                              : { opacity: 0, y: 34, scale: 0.97 }
                          }
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={
                            reduceMotion
                              ? undefined
                              : { opacity: 0, y: 18, scale: 0.97 }
                          }
                          transition={{
                            duration: 0.55,
                            delay: reduceMotion ? 0 : (index % 6) * 0.05,
                            ease: EASE,
                          }}
                          className="group relative"
                        >
                          <div
                            className="pointer-events-none absolute -inset-1 rounded-[2.15rem] bg-gradient-to-br from-[#0E7C66]/16 via-transparent to-[#C9A227]/16 opacity-0 blur-md transition duration-500 group-hover:opacity-100"
                            aria-hidden="true"
                          />

                          <div
                            className={`relative flex h-full flex-col overflow-hidden rounded-[2rem] border border-[var(--border)] bg-[var(--card)]/75 p-7 shadow-lg shadow-black/[0.035] ring-1 ring-inset ring-white/[0.04] backdrop-blur-xl transition duration-500 group-hover:-translate-y-1.5 group-hover:shadow-2xl group-hover:shadow-black/[0.08] sm:p-8 ${theme.border}`}
                          >
                            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/35 to-transparent" />
                            <div
                              className={`pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full opacity-[0.12] blur-3xl transition duration-700 group-hover:scale-150 group-hover:opacity-[0.24] ${theme.orb}`}
                              aria-hidden="true"
                            />
                            <span className="pointer-events-none absolute right-5 top-3 select-none text-7xl font-black leading-none tracking-tighter text-[var(--fg)]/[0.03] transition duration-500 group-hover:text-[var(--fg)]/[0.055]">
                              {String(index + 1).padStart(2, "0")}
                            </span>
                            <Quote
                              className={`pointer-events-none absolute -right-3 -top-5 h-28 w-28 rotate-12 opacity-[0.07] transition duration-500 group-hover:opacity-[0.14] ${theme.accent}`}
                              fill="currentColor"
                              aria-hidden="true"
                            />

                            <div className="relative flex flex-wrap items-center justify-between gap-3">
                              <Stars rating={item.rating} />
                              {item.featured ? (
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C9A227]/14 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.14em] text-[#A98714] dark:text-[#EED47F]">
                                  <Sparkles className="h-3.5 w-3.5" />
                                  Featured
                                </span>
                              ) : null}
                            </div>

                            {item.title ? (
                              <h3 className="relative mt-6 text-xl font-black leading-tight tracking-tight text-[var(--fg)]">
                                {item.title}
                              </h3>
                            ) : null}

                            <blockquote
                              className={`relative mt-6 flex-1 whitespace-pre-line text-base font-medium italic leading-[1.8] text-[var(--fg-muted)] sm:text-[17px] ${
                                isLongQuote && !expanded ? "line-clamp-6" : ""
                              }`}
                            >
                              <span className={theme.accent}>“</span>
                              {item.quote}
                              <span className={theme.accent}>”</span>
                            </blockquote>

                            {isLongQuote ? (
                              <button
                                type="button"
                                onClick={() => toggleExpanded(item.id)}
                                aria-expanded={expanded}
                                className={`relative mt-5 inline-flex w-fit items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-black uppercase tracking-[0.12em] transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7C66] ${theme.background} ${theme.accent}`}
                              >
                                {expanded ? "Show Less" : "Read Full Story"}
                                <ChevronDown
                                  className={`h-4 w-4 transition-transform duration-300 ${
                                    expanded ? "rotate-180" : ""
                                  }`}
                                />
                              </button>
                            ) : null}

                            <div className="relative mt-8 flex items-center gap-4 border-t border-[var(--border)] pt-6">
                              <div className="relative shrink-0">
                                <div
                                  className={`relative grid h-14 w-14 place-items-center overflow-hidden rounded-2xl bg-gradient-to-br text-lg font-black text-white shadow-xl ring-2 ring-[var(--card)] transition duration-500 group-hover:-rotate-3 group-hover:scale-110 ${theme.avatar}`}
                                >
                                  {item.image ? (
                                    <Image
                                      src={item.image}
                                      alt={item.author}
                                      fill
                                      sizes="56px"
                                      className="object-cover"
                                    />
                                  ) : (
                                    <span className="relative tracking-tight">
                                      {getInitials(item.author)}
                                    </span>
                                  )}
                                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/25 via-transparent to-transparent" />
                                </div>

                                {item.verified ? (
                                  <span className="absolute -bottom-1.5 -right-1.5 grid h-6 w-6 place-items-center rounded-full border-2 border-[var(--card)] bg-emerald-500 text-white shadow-lg shadow-emerald-500/30">
                                    <BadgeCheck className="h-3.5 w-3.5" strokeWidth={2.8} />
                                  </span>
                                ) : null}
                              </div>

                              <div className="min-w-0 flex-1">
                                <p className="truncate text-base font-black tracking-tight text-[var(--fg)] transition duration-300 group-hover:text-[#0E7C66] dark:group-hover:text-emerald-300">
                                  {item.author}
                                </p>
                                <p className="mt-1 truncate text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)]">
                                  {item.role}
                                  {item.studentClass
                                    ? ` · ${item.studentClass}`
                                    : ""}
                                </p>
                                {item.date ? (
                                  <p className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-[var(--fg-muted)]">
                                    <CalendarDays className="h-3.5 w-3.5 text-[#C9A227]" />
                                    {formatDate(item.date)}
                                  </p>
                                ) : null}
                              </div>

                              <button
                                type="button"
                                onClick={() => copyQuote(item)}
                                aria-label={`Copy testimonial from ${item.author}`}
                                title="Copy testimonial"
                                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg)]/75 text-[var(--fg-muted)] transition duration-300 hover:-translate-y-0.5 hover:border-[#C9A227]/55 hover:text-[#A98714] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A227]"
                              >
                                {copiedId === item.id ? (
                                  <Check className="h-5 w-5 text-[#0E7C66]" />
                                ) : (
                                  <Copy className="h-5 w-5" />
                                )}
                              </button>
                            </div>

                            <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-1 overflow-hidden">
                              <div
                                className={`h-full w-0 bg-gradient-to-r transition-all duration-700 group-hover:w-full ${theme.gradient}`}
                              />
                            </div>
                          </div>
                        </motion.article>
                      );
                    })}
                  </AnimatePresence>
                </motion.div>

                {/* Load more / show fewer */}
                {filteredTestimonials.length >
                visibleTestimonials.length ? (
                  <div className="mt-12 text-center">
                    <button
                      type="button"
                      onClick={() =>
                        setVisibleCount((count) =>
                          Number.isFinite(count)
                            ? count + Math.max(initialVisible || 6, 6)
                            : count,
                        )
                      }
                      className="group inline-flex items-center gap-2.5 rounded-xl border border-[#0E7C66]/30 bg-[#0E7C66]/[0.07] px-7 py-4 text-sm font-black text-[#0E7C66] transition duration-300 hover:-translate-y-0.5 hover:bg-[#0E7C66]/12 hover:shadow-xl hover:shadow-[#0E7C66]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7C66] dark:text-emerald-300"
                    >
                      <MessageSquareQuote className="h-5 w-5 transition-transform group-hover:scale-110" />
                      Load More Stories
                      <ChevronDown className="h-4 w-4 transition-transform group-hover:translate-y-0.5" />
                    </button>
                    <p className="mt-3 text-sm font-semibold text-[var(--fg-muted)]">
                      {filteredTestimonials.length -
                        visibleTestimonials.length}{" "}
                      more testimonials available
                    </p>
                  </div>
                ) : initialVisible > 0 &&
                  filteredTestimonials.length > initialVisible &&
                  visibleTestimonials.length > initialVisible ? (
                  <div className="mt-12 text-center">
                    <button
                      type="button"
                      onClick={() => setVisibleCount(initialVisible)}
                      className="inline-flex items-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--card)]/75 px-7 py-4 text-sm font-black text-[var(--fg)] transition duration-300 hover:-translate-y-0.5 hover:border-[#C9A227]/55 hover:text-[#A98714] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A227]"
                    >
                      <ChevronDown className="h-4 w-4 rotate-180" />
                      Show Fewer Stories
                    </button>
                  </div>
                ) : null}
              </>
            )}
          </>
        )}

        {/* Trust values */}
        {showValues && allTestimonials.length > 0 ? (
          <div className="mt-16 grid gap-4 md:grid-cols-3 lg:mt-20">
            {TRUST_VALUES.map((value, index) => {
              const Icon = value.icon;
              return (
                <motion.article
                  key={value.title}
                  initial={reduceMotion ? false : { opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{
                    duration: 0.6,
                    delay: index * 0.09,
                    ease: EASE,
                  }}
                  className="group relative overflow-hidden rounded-[1.9rem] border border-[var(--border)] bg-[var(--card)]/70 p-7 shadow-lg shadow-black/[0.035] backdrop-blur-xl transition duration-500 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-black/[0.08]"
                >
                  <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#C9A227]/65 to-transparent opacity-0 transition group-hover:opacity-100" />
                  <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-[#0E7C66]/10 blur-[60px] opacity-0 transition duration-500 group-hover:opacity-100" />
                  <span className="absolute right-6 top-5 text-5xl font-black tracking-tighter text-[var(--fg)]/[0.045]">
                    0{index + 1}
                  </span>

                  <div
                    className={`relative mb-6 flex h-16 w-16 items-center justify-center rounded-[1.35rem] ${value.background} ${value.accent} transition duration-500 group-hover:-rotate-3 group-hover:scale-110`}
                  >
                    <Icon className="h-8 w-8" strokeWidth={2.2} />
                  </div>

                  <h3 className="relative text-2xl font-black tracking-tight text-[var(--fg)]">
                    {value.title}
                  </h3>
                  <p className="relative mt-3 text-sm font-medium leading-7 text-[var(--fg-muted)] sm:text-base">
                    {value.description}
                  </p>

                  <div className="relative mt-6 h-1 overflow-hidden rounded-full bg-[var(--bg-soft)]">
                    <motion.div
                      initial={reduceMotion ? false : { scaleX: 0 }}
                      whileInView={{ scaleX: 1 }}
                      viewport={{ once: true }}
                      transition={{
                        duration: 0.9,
                        delay: 0.25 + index * 0.12,
                        ease: EASE,
                      }}
                      className="h-full origin-left rounded-full bg-gradient-to-r from-[#0E7C66] to-[#C9A227]"
                    />
                  </div>
                </motion.article>
              );
            })}
          </div>
        ) : null}

        {/* Bottom institutional strip */}
        {allTestimonials.length > 0 ? (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.68, ease: EASE }}
            className="relative mt-8 overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-r from-[#050B14] via-[#0A1628] to-[#073B33] px-6 py-7 text-white shadow-2xl shadow-[#0A1628]/25 sm:px-8"
          >
            <div className="pointer-events-none absolute inset-0" aria-hidden="true">
              <div className="absolute -left-20 top-1/2 h-56 w-56 -translate-y-1/2 rounded-full bg-[#0E7C66]/25 blur-[80px]" />
              <div className="absolute -right-16 top-1/2 h-56 w-56 -translate-y-1/2 rounded-full bg-[#C9A227]/20 blur-[80px]" />
              <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#C9A227]/70 to-transparent" />
            </div>

            <div className="relative flex flex-col items-center justify-between gap-7 lg:flex-row">
              <div className="flex items-center gap-4 text-center lg:text-left">
                <span className="hidden h-16 w-16 shrink-0 items-center justify-center rounded-[1.4rem] border border-[#C9A227]/35 bg-[#C9A227]/12 text-[#EED47F] shadow-xl shadow-black/20 sm:flex">
                  <HeartHandshake className="h-8 w-8" />
                </span>
                <div>
                  <p className="text-lg font-black tracking-tight sm:text-xl">
                    Join the {SCHOOL.shortName} Community
                  </p>
                  <p className="mt-1 max-w-2xl text-sm font-medium leading-relaxed text-white/65">
                    A district-led school where {SCHOOL.teachers} dedicated
                    teachers guide {SCHOOL.students} students through
                    knowledge, discipline and service.
                  </p>
                  <p className="mt-2 inline-flex items-center gap-2 text-xs font-bold text-white/55">
                    <Landmark className="h-4 w-4 text-[#EED47F]" />
                    EIIN {SCHOOL.eiin} · Established {SCHOOL.established} ·
                    Classes 6–10
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <Link
                  href={admissionsHref}
                  className="group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-[#0E7C66] to-[#12947A] px-6 py-3.5 text-sm font-black text-white shadow-xl shadow-[#0E7C66]/25 transition duration-300 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
                >
                  <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition duration-1000 group-hover:translate-x-full" />
                  <span className="relative">Explore Admissions</span>
                  <ArrowRight className="relative h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>

                <Link
                  href={contactHref}
                  className="group inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-6 py-3.5 text-sm font-black text-white backdrop-blur-xl transition duration-300 hover:-translate-y-0.5 hover:border-[#C9A227]/50 hover:text-[#EED47F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A227]"
                >
                  <Users className="h-4 w-4 transition-transform group-hover:-rotate-3 group-hover:scale-110" />
                  Contact the School
                </Link>
              </div>
            </div>
          </motion.div>
        ) : null}
      </div>
    </section>
  );
}

export default Testimonials;
