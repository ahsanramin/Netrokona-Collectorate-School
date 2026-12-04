"use client";

/* Aurum Prime X component layer — premium navy, emerald, gold and cream design. */

/* ============================================================================
 * NETROKONA COLLECTORATE SCHOOL — PREMIUM NOTICE BOARD
 * ----------------------------------------------------------------------------
 * Institution : Netrokona Collectorate School (EIIN 138346 · Established 2016)
 * Motto       : Knowledge · Discipline · Service
 * Language    : 100% English
 * Design      : Aurum Prime X — deep navy, emerald, antique gold and warm cream
 * Motion      : Framer Motion entrance, layout, hover, ticker and modal motion
 * Data        : Compatible with the school server Notice document:
 *               { _id, title, content, category, featured, authorName,
 *                 createdAt, updatedAt }
 *
 * Existing usage remains valid:
 *   <NoticeBoard notices={notices} />
 * ========================================================================== */

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Bell,
  BellRing,
  BookOpen,
  CalendarDays,
  Check,
  ChevronRight,
  Clock,
  Copy,
  Eye,
  Flame,
  GraduationCap,
  Inbox,
  Landmark,
  Megaphone,
  Pin,
  RotateCcw,
  Search,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  Trophy,
  X,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Badge } from "@/components/ui/badge";

/* ============================================================================
 * TYPES
 * ========================================================================== */

export interface NoticeBoardNotice {
  _id?: string;
  id?: string;
  title?: string;
  content?: string;
  category?: string;
  featured?: boolean;
  authorId?: string;
  authorName?: string;
  createdAt?: string | Date;
  updatedAt?: string | Date;
  [key: string]: unknown;
}

export interface NoticeBoardProps {
  notices?: readonly NoticeBoardNotice[] | null;
  className?: string;
  viewAllHref?: string;
  noticeHrefBase?: string;
  showSearch?: boolean;
  showStats?: boolean;
  showTicker?: boolean;
}

type FilterId =
  | "all"
  | "featured"
  | "urgent"
  | "academic"
  | "events"
  | "general";

type SortId = "newest" | "oldest" | "title";

interface NoticeDateParts {
  date: Date | null;
  day: string;
  month: string;
  year: string;
  full: string;
  weekday: string;
  relative: string;
  isToday: boolean;
  isRecent: boolean;
}

interface CategoryStyle {
  label: string;
  badge: string;
  dateBox: string;
  glow: string;
  dot: string;
  ring: string;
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
} as const;

const FILTER_TABS: Array<{
  id: FilterId;
  label: string;
  description: string;
}> = [
  { id: "all", label: "All Updates", description: "Every published notice" },
  { id: "featured", label: "Featured", description: "Pinned by administration" },
  { id: "urgent", label: "Urgent", description: "Immediate attention" },
  { id: "academic", label: "Academic", description: "Classes, exams and results" },
  { id: "events", label: "Events", description: "Programmes and observances" },
  { id: "general", label: "General", description: "Everyday announcements" },
];

const SORT_OPTIONS: Array<{ id: SortId; label: string }> = [
  { id: "newest", label: "Newest first" },
  { id: "oldest", label: "Oldest first" },
  { id: "title", label: "Title A–Z" },
];

const CATEGORY_STYLES: Record<string, CategoryStyle> = {
  urgent: {
    label: "Urgent",
    badge:
      "border-rose-500/25 bg-rose-500/10 text-rose-600 dark:text-rose-300",
    dateBox: "from-rose-500 via-red-500 to-orange-500",
    glow: "shadow-rose-500/35",
    dot: "bg-rose-500",
    ring: "group-hover:border-rose-500/45",
  },
  academic: {
    label: "Academic",
    badge:
      "border-emerald-600/25 bg-emerald-600/10 text-emerald-700 dark:text-emerald-300",
    dateBox: "from-emerald-600 via-teal-600 to-cyan-600",
    glow: "shadow-emerald-600/35",
    dot: "bg-emerald-500",
    ring: "group-hover:border-emerald-600/45",
  },
  event: {
    label: "Event",
    badge:
      "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
    dateBox: "from-amber-500 via-[#C9A227] to-yellow-600",
    glow: "shadow-amber-500/35",
    dot: "bg-amber-500",
    ring: "group-hover:border-amber-500/50",
  },
  admission: {
    label: "Admission",
    badge:
      "border-violet-500/25 bg-violet-500/10 text-violet-700 dark:text-violet-300",
    dateBox: "from-violet-600 via-purple-600 to-fuchsia-600",
    glow: "shadow-violet-500/35",
    dot: "bg-violet-500",
    ring: "group-hover:border-violet-500/45",
  },
  result: {
    label: "Result",
    badge:
      "border-blue-500/25 bg-blue-500/10 text-blue-700 dark:text-blue-300",
    dateBox: "from-blue-600 via-sky-600 to-cyan-500",
    glow: "shadow-blue-500/35",
    dot: "bg-blue-500",
    ring: "group-hover:border-blue-500/45",
  },
  general: {
    label: "General",
    badge:
      "border-[#C9A227]/30 bg-[#C9A227]/10 text-[#8A6D0B] dark:text-[#EED47F]",
    dateBox: "from-[#0A1628] via-[#123B63] to-[#0E7C66]",
    glow: "shadow-[#0E7C66]/30",
    dot: "bg-[#C9A227]",
    ring: "group-hover:border-[#C9A227]/55",
  },
};

const URGENT_WORDS = [
  "urgent",
  "emergency",
  "immediate",
  "important notice",
  "school closed",
  "closed tomorrow",
  "postponed",
  "suspended",
  "deadline today",
  "last date today",
];

const ACADEMIC_WORDS = [
  "academic",
  "class",
  "exam",
  "examination",
  "result",
  "routine",
  "syllabus",
  "admission test",
  "assignment",
  "homework",
  "school hours",
];

const EVENT_WORDS = [
  "event",
  "programme",
  "program",
  "cultural",
  "competition",
  "observance",
  "celebration",
  "sports",
  "club",
  "ceremony",
  "fair",
];

/* ============================================================================
 * HELPERS
 * ========================================================================== */

function cleanText(value?: string | null): string {
  if (!value) return "";

  return value
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function noticeId(notice: NoticeBoardNotice, fallbackIndex = 0): string {
  return String(notice._id || notice.id || `notice-${fallbackIndex}`);
}

function noticeTitle(notice: NoticeBoardNotice): string {
  return cleanText(notice.title) || "Untitled Notice";
}

function noticeContent(notice: NoticeBoardNotice): string {
  return (
    cleanText(notice.content) ||
    "Open this notice to read the complete announcement from the school administration."
  );
}

function normalizedCategory(notice: NoticeBoardNotice): string {
  return cleanText(notice.category).toLowerCase();
}

function categoryKey(notice: NoticeBoardNotice): keyof typeof CATEGORY_STYLES {
  const category = normalizedCategory(notice);
  const searchable =
    `${category} ${noticeTitle(notice)} ${noticeContent(notice)}`.toLowerCase();

  if (isUrgent(notice)) return "urgent";
  if (category.includes("admission")) return "admission";
  if (category.includes("result")) return "result";
  if (EVENT_WORDS.some((word) => searchable.includes(word))) return "event";
  if (ACADEMIC_WORDS.some((word) => searchable.includes(word))) {
    return "academic";
  }
  return "general";
}

function categoryStyle(notice: NoticeBoardNotice): CategoryStyle {
  return CATEGORY_STYLES[categoryKey(notice)];
}

function categoryLabel(notice: NoticeBoardNotice): string {
  const original = cleanText(notice.category);
  if (original) {
    return original
      .split(/[\s_-]+/)
      .filter(Boolean)
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(" ");
  }
  return categoryStyle(notice).label;
}

function isUrgent(notice: NoticeBoardNotice): boolean {
  const category = normalizedCategory(notice);
  if (category.includes("urgent") || category.includes("emergency")) {
    return true;
  }

  const searchable =
    `${noticeTitle(notice)} ${noticeContent(notice)}`.toLowerCase();
  return URGENT_WORDS.some((word) => searchable.includes(word));
}

function matchesFilter(notice: NoticeBoardNotice, filter: FilterId): boolean {
  const key = categoryKey(notice);

  switch (filter) {
    case "featured":
      return Boolean(notice.featured);
    case "urgent":
      return isUrgent(notice);
    case "academic":
      return key === "academic" || key === "result" || key === "admission";
    case "events":
      return key === "event";
    case "general":
      return key === "general";
    case "all":
    default:
      return true;
  }
}

function parseNoticeDate(value?: string | Date): Date | null {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function relativeTime(date: Date | null): string {
  if (!date) return "Recently published";

  const difference = Date.now() - date.getTime();
  const minutes = Math.floor(Math.abs(difference) / 60_000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) {
    return difference >= 0
      ? `${minutes} minute${minutes === 1 ? "" : "s"} ago`
      : `In ${minutes} minute${minutes === 1 ? "" : "s"}`;
  }

  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return difference >= 0
      ? `${hours} hour${hours === 1 ? "" : "s"} ago`
      : `In ${hours} hour${hours === 1 ? "" : "s"}`;
  }

  const days = Math.floor(hours / 24);
  if (days < 30) {
    return difference >= 0
      ? `${days} day${days === 1 ? "" : "s"} ago`
      : `In ${days} day${days === 1 ? "" : "s"}`;
  }

  const months = Math.floor(days / 30);
  if (months < 12) {
    return difference >= 0
      ? `${months} month${months === 1 ? "" : "s"} ago`
      : `In ${months} month${months === 1 ? "" : "s"}`;
  }

  const years = Math.floor(months / 12);
  return difference >= 0
    ? `${years} year${years === 1 ? "" : "s"} ago`
    : `In ${years} year${years === 1 ? "" : "s"}`;
}

function formatNoticeDate(value?: string | Date): NoticeDateParts {
  const date = parseNoticeDate(value);

  if (!date) {
    return {
      date: null,
      day: "--",
      month: "NEW",
      year: "",
      full: "Recently published",
      weekday: "Latest Update",
      relative: "Recently published",
      isToday: false,
      isRecent: true,
    };
  }

  const now = new Date();
  const isToday =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();
  const age = now.getTime() - date.getTime();

  return {
    date,
    day: date.getDate().toString().padStart(2, "0"),
    month: date
      .toLocaleString("en-US", { month: "short" })
      .toUpperCase(),
    year: String(date.getFullYear()),
    full: date.toLocaleDateString("en-US", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }),
    weekday: date.toLocaleDateString("en-US", { weekday: "long" }),
    relative: relativeTime(date),
    isToday,
    isRecent: age >= 0 && age <= 7 * 24 * 60 * 60 * 1000,
  };
}

function readingTime(notice: NoticeBoardNotice): string {
  const words = noticeContent(notice).split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 180));
  return `${minutes} min read`;
}

function excerpt(notice: NoticeBoardNotice, maximum = 220): string {
  const content = noticeContent(notice);
  if (content.length <= maximum) return content;
  return `${content.slice(0, maximum).trimEnd()}…`;
}

function sortNotices(
  notices: readonly NoticeBoardNotice[],
  sort: SortId,
): NoticeBoardNotice[] {
  return [...notices].sort((a, b) => {
    if (sort === "title") {
      return noticeTitle(a).localeCompare(noticeTitle(b));
    }

    const aTime = parseNoticeDate(a.createdAt)?.getTime() || 0;
    const bTime = parseNoticeDate(b.createdAt)?.getTime() || 0;

    if (aTime !== bTime) {
      return sort === "oldest" ? aTime - bTime : bTime - aTime;
    }

    return Number(Boolean(b.featured)) - Number(Boolean(a.featured));
  });
}

/* ============================================================================
 * SMALL PRESENTATION COMPONENTS
 * ========================================================================== */

function CategoryBadge({ notice }: { notice: NoticeBoardNotice }) {
  const style = categoryStyle(notice);

  return (
    <Badge
      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.14em] shadow-none ${style.badge}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      {categoryLabel(notice)}
    </Badge>
  );
}

function NoticeFlags({ notice }: { notice: NoticeBoardNotice }) {
  const date = formatNoticeDate(notice.createdAt);

  return (
    <div className="flex flex-wrap items-center gap-2">
      {notice.featured ? (
        <Badge className="inline-flex items-center gap-1.5 rounded-lg border border-[#C9A227]/35 bg-[#C9A227]/12 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.14em] text-[#8A6D0B] shadow-none dark:text-[#EED47F]">
          <Pin className="h-3.5 w-3.5" fill="currentColor" />
          Pinned
        </Badge>
      ) : null}

      {isUrgent(notice) ? (
        <Badge className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.14em] text-rose-600 shadow-none dark:text-rose-300">
          <ShieldAlert className="h-3.5 w-3.5" />
          Urgent
        </Badge>
      ) : null}

      {date.isToday ? (
        <Badge className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-600/25 bg-emerald-600/10 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.14em] text-emerald-700 shadow-none dark:text-emerald-300">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-70" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          </span>
          Today
        </Badge>
      ) : date.isRecent ? (
        <Badge className="inline-flex items-center gap-1.5 rounded-lg border border-blue-500/25 bg-blue-500/10 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.14em] text-blue-700 shadow-none dark:text-blue-300">
          <Sparkles className="h-3.5 w-3.5" />
          New
        </Badge>
      ) : null}
    </div>
  );
}

function DateBox({
  notice,
  large = false,
}: {
  notice: NoticeBoardNotice;
  large?: boolean;
}) {
  const date = formatNoticeDate(notice.createdAt);
  const style = categoryStyle(notice);

  return (
    <div
      className={`relative flex shrink-0 flex-col items-center justify-center overflow-hidden bg-gradient-to-br text-white shadow-xl transition-transform duration-500 group-hover:-rotate-3 group-hover:scale-110 ${
        large
          ? "h-24 w-24 rounded-[1.75rem]"
          : "h-16 w-16 rounded-2xl sm:h-[4.5rem] sm:w-[4.5rem]"
      } ${style.dateBox} ${style.glow}`}
      aria-label={date.full}
    >
      <span className="pointer-events-none absolute -right-5 -top-5 h-14 w-14 rounded-full bg-white/20 blur-md" />
      <span className="pointer-events-none absolute inset-x-3 top-2 h-px bg-white/45" />
      <span
        className={`relative font-black leading-none tracking-tight ${
          large ? "text-4xl" : "text-xl sm:text-2xl"
        }`}
      >
        {date.day}
      </span>
      <span
        className={`relative mt-1 font-black uppercase tracking-[0.18em] ${
          large ? "text-xs" : "text-[10px]"
        }`}
      >
        {date.month}
      </span>
      {large && date.year ? (
        <span className="relative mt-1 text-[10px] font-bold tracking-[0.2em] text-white/75">
          {date.year}
        </span>
      ) : null}
    </div>
  );
}

/* ============================================================================
 * MAIN NOTICE BOARD
 * ========================================================================== */

export function NoticeBoard({
  notices,
  className = "",
  viewAllHref = "/notices",
  noticeHrefBase = "/notices",
  showSearch = true,
  showStats = true,
  showTicker = true,
}: NoticeBoardProps) {
  const reduceMotion = useReducedMotion();
  const [activeFilter, setActiveFilter] = useState<FilterId>("all");
  const [sort, setSort] = useState<SortId>("newest");
  const [query, setQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(4);
  const [selectedNotice, setSelectedNotice] =
    useState<NoticeBoardNotice | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const allNotices = useMemo(
    () => sortNotices(notices || [], "newest"),
    [notices],
  );

  const filterCounts = useMemo(() => {
    return FILTER_TABS.reduce<Record<FilterId, number>>(
      (counts, tab) => {
        counts[tab.id] = allNotices.filter((notice) =>
          matchesFilter(notice, tab.id),
        ).length;
        return counts;
      },
      {
        all: 0,
        featured: 0,
        urgent: 0,
        academic: 0,
        events: 0,
        general: 0,
      },
    );
  }, [allNotices]);

  const filteredNotices = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    const filtered = allNotices.filter((notice) => {
      if (!matchesFilter(notice, activeFilter)) return false;
      if (!normalizedQuery) return true;

      const searchable = [
        noticeTitle(notice),
        noticeContent(notice),
        categoryLabel(notice),
        cleanText(notice.authorName),
        formatNoticeDate(notice.createdAt).full,
      ]
        .join(" ")
        .toLowerCase();

      return normalizedQuery
        .split(/\s+/)
        .every((word) => searchable.includes(word));
    });

    return sortNotices(filtered, sort);
  }, [activeFilter, allNotices, query, sort]);

  const featuredNotice = useMemo(() => {
    if (filteredNotices.length === 0) return null;
    return (
      filteredNotices.find((notice) => notice.featured) ||
      filteredNotices.find((notice) => isUrgent(notice)) ||
      filteredNotices[0]
    );
  }, [filteredNotices]);

  const remainingNotices = useMemo(() => {
    if (!featuredNotice) return [];
    const featuredId = noticeId(featuredNotice);
    return filteredNotices.filter(
      (notice, index) => noticeId(notice, index) !== featuredId,
    );
  }, [featuredNotice, filteredNotices]);

  const visibleNotices = remainingNotices.slice(0, visibleCount);
  const hasMore = visibleCount < remainingNotices.length;
  const hasActiveControls =
    activeFilter !== "all" || query.trim().length > 0 || sort !== "newest";

  const stats = useMemo(() => {
    const now = new Date();
    const thisMonth = allNotices.filter((notice) => {
      const date = parseNoticeDate(notice.createdAt);
      return (
        date &&
        date.getFullYear() === now.getFullYear() &&
        date.getMonth() === now.getMonth()
      );
    }).length;

    return [
      {
        label: "Published Notices",
        value: allNotices.length,
        icon: Megaphone,
        accent: "text-[#0E7C66]",
        background: "bg-[#0E7C66]/10",
      },
      {
        label: "Featured Updates",
        value: filterCounts.featured,
        icon: Pin,
        accent: "text-[#A98714]",
        background: "bg-[#C9A227]/12",
      },
      {
        label: "Urgent Notices",
        value: filterCounts.urgent,
        icon: ShieldAlert,
        accent: "text-rose-600",
        background: "bg-rose-500/10",
      },
      {
        label: "This Month",
        value: thisMonth,
        icon: CalendarDays,
        accent: "text-blue-600",
        background: "bg-blue-500/10",
      },
    ];
  }, [allNotices, filterCounts.featured, filterCounts.urgent]);

  useEffect(() => {
    if (!selectedNotice) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedNotice(null);
    };

    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [selectedNotice]);

  const resetControls = () => {
    setActiveFilter("all");
    setSort("newest");
    setQuery("");
    setVisibleCount(4);
  };

  const changeFilter = (filter: FilterId) => {
    setActiveFilter(filter);
    setVisibleCount(4);
  };

  const copyNoticeLink = async (notice: NoticeBoardNotice) => {
    const id = noticeId(notice);
    const path = `${noticeHrefBase.replace(/\/$/, "")}/${id}`;

    try {
      const url =
        typeof window === "undefined"
          ? path
          : new URL(path, window.location.origin).toString();
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 2200);
    } catch {
      setCopiedId(null);
    }
  };

  const featuredDate = featuredNotice
    ? formatNoticeDate(featuredNotice.createdAt)
    : null;

  return (
    <section
      className={`relative overflow-hidden bg-[var(--bg)] py-20 lg:py-32 ${className}`}
      aria-labelledby="notice-board-title"
    >
      {/* Ambient premium background */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute left-1/2 top-0 h-[42rem] w-[62rem] -translate-x-1/2 rounded-full bg-[#0E7C66]/[0.07] blur-[150px]" />
        <div className="absolute -left-40 top-1/3 h-[28rem] w-[28rem] rounded-full bg-[#C9A227]/[0.08] blur-[120px]" />
        <div className="absolute -right-40 bottom-0 h-[32rem] w-[32rem] rounded-full bg-[#0A1628]/[0.08] blur-[130px] dark:bg-blue-500/[0.07]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] bg-[size:72px_72px] opacity-[0.16] [mask-image:radial-gradient(ellipse_70%_55%_at_50%_35%,black,transparent)]" />
        <div className="absolute left-1/2 top-24 h-px w-[min(72rem,90vw)] -translate-x-1/2 bg-gradient-to-r from-transparent via-[#C9A227]/45 to-transparent" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.75, ease: EASE }}
          className="mx-auto mb-12 flex max-w-4xl flex-col items-center text-center lg:mb-16"
        >
          <div className="relative mb-6 inline-flex items-center gap-2.5 rounded-full border border-[var(--border)] bg-[var(--card)]/85 px-4 py-2 shadow-lg shadow-black/[0.04] ring-1 ring-inset ring-white/[0.06] backdrop-blur-xl">
            <span className="absolute -right-0.5 -top-0.5 flex h-2.5 w-2.5">
              <span className="absolute h-full w-full animate-ping rounded-full bg-rose-500 opacity-75" />
              <span className="relative h-2.5 w-2.5 rounded-full bg-rose-500" />
            </span>
            <BellRing className="h-4 w-4 text-[#0E7C66]" strokeWidth={2.5} />
            <span className="mt-px text-[11px] font-black uppercase tracking-[0.25em] text-[var(--fg-muted)]">
              Live Campus Updates
            </span>
          </div>

          <p className="mb-4 flex items-center gap-3 text-[11px] font-black uppercase tracking-[0.28em] text-[#A98714] dark:text-[#EED47F]">
            <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#C9A227]" />
            {SCHOOL.shortName} · EIIN {SCHOOL.eiin}
            <span className="h-px w-8 bg-gradient-to-l from-transparent to-[#C9A227]" />
          </p>

          <h2
            id="notice-board-title"
            className="max-w-3xl text-4xl font-black leading-[1.04] tracking-[-0.04em] text-[var(--fg)] sm:text-5xl lg:text-7xl"
          >
            Campus{" "}
            <span className="gradient-text bg-gradient-to-r from-[#0E7C66] via-[#12947A] to-[#C9A227] bg-clip-text text-transparent">
              Notice Board
            </span>
          </h2>

          <p className="mt-6 max-w-2xl text-base font-medium leading-relaxed text-[var(--fg-muted)] sm:text-lg">
            Official announcements, academic schedules, examination updates,
            events and urgent messages from the administration of{" "}
            {SCHOOL.name}.
          </p>

          <div className="mt-7 inline-flex flex-wrap items-center justify-center gap-x-5 gap-y-2 rounded-2xl border border-[var(--border)] bg-[var(--card)]/60 px-5 py-3 text-xs font-bold text-[var(--fg-muted)] backdrop-blur-xl">
            <span className="inline-flex items-center gap-2">
              <Landmark className="h-4 w-4 text-[#0E7C66]" />
              District Administration School
            </span>
            <span className="hidden h-4 w-px bg-[var(--border)] sm:block" />
            <span className="inline-flex items-center gap-2">
              <GraduationCap className="h-4 w-4 text-[#C9A227]" />
              Classes 6–10
            </span>
            <span className="hidden h-4 w-px bg-[var(--border)] sm:block" />
            <span className="inline-flex items-center gap-2">
              <BadgeCheck className="h-4 w-4 text-[#0E7C66]" />
              {SCHOOL.motto}
            </span>
          </div>
        </motion.div>

        {/* Latest headlines ticker */}
        {showTicker && allNotices.length > 0 ? (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65, ease: EASE }}
            className="relative mb-8 overflow-hidden rounded-2xl border border-[#C9A227]/25 bg-[#0A1628] text-white shadow-2xl shadow-[#0A1628]/20"
            aria-label="Latest notice headlines"
          >
            <div className="absolute inset-y-0 left-0 z-10 flex items-center gap-2 bg-gradient-to-r from-[#0A1628] via-[#0A1628] to-transparent py-3 pl-4 pr-10 sm:pl-5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#C9A227] text-[#0A1628] shadow-lg shadow-[#C9A227]/30">
                <Megaphone className="h-4 w-4" strokeWidth={2.5} />
              </span>
              <span className="hidden text-[11px] font-black uppercase tracking-[0.22em] text-[#EED47F] sm:block">
                Latest
              </span>
            </div>

            <div className="overflow-hidden py-3 pl-20 sm:pl-36">
              <motion.div
                className="flex w-max items-center gap-10 pr-10"
                animate={reduceMotion ? undefined : { x: ["0%", "-50%"] }}
                transition={{
                  duration: Math.max(18, allNotices.length * 7),
                  ease: "linear",
                  repeat: Infinity,
                }}
              >
                {[...allNotices.slice(0, 8), ...allNotices.slice(0, 8)].map(
                  (notice, index) => (
                    <Link
                      key={`${noticeId(notice, index)}-${index}`}
                      href={`${noticeHrefBase.replace(/\/$/, "")}/${noticeId(notice, index)}`}
                      className="group inline-flex shrink-0 items-center gap-3 text-sm font-semibold text-white/85 transition hover:text-white"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-[#C9A227] shadow-[0_0_12px_rgba(201,162,39,0.9)]" />
                      <span className="max-w-md truncate">
                        {noticeTitle(notice)}
                      </span>
                      <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition group-hover:opacity-100" />
                    </Link>
                  ),
                )}
              </motion.div>
            </div>
            <div className="pointer-events-none absolute inset-y-0 right-0 w-20 bg-gradient-to-l from-[#0A1628] to-transparent" />
          </motion.div>
        ) : null}

        {/* Statistics */}
        {showStats ? (
          <div className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <motion.div
                  key={stat.label}
                  initial={reduceMotion ? false : { opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{
                    duration: 0.55,
                    delay: index * 0.07,
                    ease: EASE,
                  }}
                  className="group relative overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--card)]/75 p-5 shadow-lg shadow-black/[0.03] backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#C9A227]/60 to-transparent opacity-0 transition group-hover:opacity-100" />
                  <div
                    className={`mb-4 flex h-11 w-11 items-center justify-center rounded-2xl ${stat.background} ${stat.accent} transition duration-300 group-hover:scale-110 group-hover:-rotate-3`}
                  >
                    <Icon className="h-5 w-5" strokeWidth={2.3} />
                  </div>
                  <p className="text-3xl font-black tracking-tight text-[var(--fg)]">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-[11px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)]">
                    {stat.label}
                  </p>
                </motion.div>
              );
            })}
          </div>
        ) : null}

        {/* Search, filters and sorting */}
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.65, ease: EASE }}
          className="mb-10 rounded-[2rem] border border-[var(--border)] bg-[var(--card)]/70 p-3 shadow-xl shadow-black/[0.04] backdrop-blur-2xl sm:p-4"
        >
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
            <div
              className="flex flex-1 flex-wrap items-center gap-1.5"
              role="tablist"
              aria-label="Filter notices"
            >
              {FILTER_TABS.map((tab) => {
                const active = activeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    title={tab.description}
                    onClick={() => changeFilter(tab.id)}
                    className={`relative rounded-xl px-3.5 py-2.5 text-[11px] font-black uppercase tracking-[0.12em] outline-none transition duration-300 focus-visible:ring-2 focus-visible:ring-[#0E7C66] focus-visible:ring-offset-2 sm:px-4 ${
                      active
                        ? "text-white"
                        : "text-[var(--fg-muted)] hover:bg-[var(--bg-soft)] hover:text-[var(--fg)]"
                    }`}
                  >
                    {active ? (
                      <motion.span
                        layoutId="premium-notice-filter"
                        className="gradient-brand absolute inset-0 rounded-xl bg-gradient-to-r from-[#0E7C66] via-[#0A4D5C] to-[#0A1628] shadow-lg shadow-[#0E7C66]/25"
                        transition={{
                          type: "spring",
                          stiffness: 340,
                          damping: 32,
                        }}
                      />
                    ) : null}
                    <span className="relative z-10 inline-flex items-center gap-2">
                      {tab.label}
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[9px] leading-none ${
                          active
                            ? "bg-white/20 text-white"
                            : "bg-[var(--bg-soft)] text-[var(--fg-muted)]"
                        }`}
                      >
                        {filterCounts[tab.id]}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              {showSearch ? (
                <label className="group relative min-w-0 flex-1 xl:w-72 xl:flex-none">
                  <span className="sr-only">Search notices</span>
                  <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--fg-muted)] transition group-focus-within:text-[#0E7C66]" />
                  <input
                    value={query}
                    onChange={(event) => {
                      setQuery(event.target.value);
                      setVisibleCount(4);
                    }}
                    type="search"
                    placeholder="Search notices…"
                    className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)]/80 pl-11 pr-10 text-sm font-semibold text-[var(--fg)] outline-none transition placeholder:text-[var(--fg-muted)]/70 focus:border-[#0E7C66]/50 focus:ring-4 focus:ring-[#0E7C66]/10"
                  />
                  {query ? (
                    <button
                      type="button"
                      onClick={() => setQuery("")}
                      aria-label="Clear notice search"
                      className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--fg-muted)] transition hover:bg-[var(--bg-soft)] hover:text-[var(--fg)]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  ) : null}
                </label>
              ) : null}

              <label className="relative">
                <span className="sr-only">Sort notices</span>
                <SlidersHorizontal className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--fg-muted)]" />
                <select
                  value={sort}
                  onChange={(event) => {
                    setSort(event.target.value as SortId);
                    setVisibleCount(4);
                  }}
                  className="h-11 w-full appearance-none rounded-xl border border-[var(--border)] bg-[var(--bg)]/80 pl-11 pr-9 text-sm font-bold text-[var(--fg)] outline-none transition focus:border-[#0E7C66]/50 focus:ring-4 focus:ring-[#0E7C66]/10 sm:w-auto"
                >
                  {SORT_OPTIONS.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <ChevronRight className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 rotate-90 text-[var(--fg-muted)]" />
              </label>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] px-1 pt-3">
            <p className="text-xs font-semibold text-[var(--fg-muted)]" aria-live="polite">
              Showing{" "}
              <strong className="text-[var(--fg)]">
                {filteredNotices.length}
              </strong>{" "}
              of {allNotices.length} notice{allNotices.length === 1 ? "" : "s"}
              {query.trim() ? (
                <>
                  {" "}
                  for “<strong className="text-[var(--fg)]">{query.trim()}</strong>”
                </>
              ) : null}
            </p>

            {hasActiveControls ? (
              <button
                type="button"
                onClick={resetControls}
                className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-black uppercase tracking-[0.12em] text-[#0E7C66] transition hover:bg-[#0E7C66]/10"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset filters
              </button>
            ) : null}
          </div>
        </motion.div>

        {/* Main content */}
        {allNotices.length === 0 ? (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65, ease: EASE }}
            className="relative overflow-hidden rounded-[2.5rem] border-2 border-dashed border-[var(--border)] bg-[var(--card)]/45 px-6 py-20 text-center backdrop-blur-xl sm:py-24"
          >
            <div className="pointer-events-none absolute left-1/2 top-0 h-56 w-56 -translate-x-1/2 rounded-full bg-[#0E7C66]/10 blur-[80px]" />
            <div className="relative mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-[1.75rem] border border-[var(--border)] bg-[var(--card)] shadow-xl">
              <Inbox className="h-9 w-9 text-[var(--fg-muted)]" />
              <span className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#C9A227] text-[#0A1628] shadow-lg">
                <Bell className="h-3.5 w-3.5" strokeWidth={2.5} />
              </span>
            </div>
            <h3 className="relative text-2xl font-black tracking-tight text-[var(--fg)]">
              No notices published yet
            </h3>
            <p className="relative mx-auto mt-3 max-w-md text-sm font-medium leading-relaxed text-[var(--fg-muted)] sm:text-base">
              Official updates from {SCHOOL.name} will appear here as soon as
              they are published.
            </p>
            <Link
              href={viewAllHref}
              className="relative mt-8 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0E7C66] to-[#0A1628] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#0E7C66]/25 transition hover:-translate-y-0.5 hover:shadow-xl"
            >
              Visit Notice Archive
              <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.div>
        ) : filteredNotices.length === 0 ? (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE }}
            className="rounded-[2.5rem] border border-[var(--border)] bg-[var(--card)]/60 px-6 py-20 text-center backdrop-blur-xl"
          >
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-[1.75rem] bg-[#C9A227]/12 text-[#A98714]">
              <Search className="h-9 w-9" />
            </div>
            <h3 className="text-2xl font-black tracking-tight text-[var(--fg)]">
              No matching notices found
            </h3>
            <p className="mx-auto mt-3 max-w-md text-sm font-medium leading-relaxed text-[var(--fg-muted)] sm:text-base">
              Try another keyword or return to all campus updates.
            </p>
            <button
              type="button"
              onClick={resetControls}
              className="mt-8 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0E7C66] to-[#0A1628] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#0E7C66]/25 transition hover:-translate-y-0.5"
            >
              <RotateCcw className="h-4 w-4" />
              Show All Notices
            </button>
          </motion.div>
        ) : (
          <div className="grid items-stretch gap-6 lg:grid-cols-12 lg:gap-8">
            {/* Featured notice */}
            {featuredNotice && featuredDate ? (
              <motion.article
                layout
                initial={reduceMotion ? false : { opacity: 0, x: -42 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.75, delay: 0.08, ease: EASE }}
                className="group relative flex min-h-[34rem] flex-col overflow-hidden rounded-[2.5rem] border border-[var(--border)] bg-[var(--card)] shadow-2xl shadow-black/[0.07] lg:col-span-7 xl:col-span-8"
              >
                <div className="pointer-events-none absolute inset-0" aria-hidden="true">
                  <div className="absolute inset-0 bg-gradient-to-br from-[var(--card)] via-[var(--card)] to-[#0E7C66]/[0.07]" />
                  <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[#0E7C66]/15 blur-[100px] transition duration-700 group-hover:bg-[#0E7C66]/25" />
                  <div className="absolute -bottom-40 -left-24 h-80 w-80 rounded-full bg-[#C9A227]/15 blur-[100px]" />
                  <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-transparent via-[#C9A227] to-transparent" />
                  <div className="absolute right-8 top-20 hidden select-none text-[11rem] font-black leading-none tracking-tighter text-[var(--fg)]/[0.035] lg:block">
                    {featuredDate.day}
                  </div>
                  <div className="absolute inset-0 bg-[linear-gradient(115deg,transparent_35%,rgba(255,255,255,0.16)_50%,transparent_65%)] opacity-0 transition duration-1000 group-hover:translate-x-8 group-hover:opacity-100" />
                </div>

                <div className="relative z-10 flex flex-1 flex-col p-7 sm:p-10 lg:p-12">
                  <div className="mb-9 flex flex-wrap items-start justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <CategoryBadge notice={featuredNotice} />
                      <NoticeFlags notice={featuredNotice} />
                    </div>

                    <div className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)]/75 px-3 py-2 text-xs font-bold text-[var(--fg-muted)] backdrop-blur">
                      <Clock className="h-4 w-4 text-[#0E7C66]" />
                      {readingTime(featuredNotice)}
                    </div>
                  </div>

                  <div className="mb-10 flex flex-col gap-7 sm:flex-row sm:items-start">
                    <DateBox notice={featuredNotice} large />

                    <div className="min-w-0 flex-1 pt-1">
                      <p className="mb-3 flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.24em] text-[#A98714] dark:text-[#EED47F]">
                        <Flame className="h-4 w-4" />
                        Featured Announcement
                      </p>
                      <h3 className="text-3xl font-black leading-[1.12] tracking-[-0.035em] text-[var(--fg)] transition duration-500 group-hover:text-[#0E7C66] sm:text-4xl lg:text-5xl">
                        {noticeTitle(featuredNotice)}
                      </h3>
                    </div>
                  </div>

                  <p className="mb-10 max-w-3xl text-base font-medium leading-8 text-[var(--fg-muted)] sm:text-lg sm:leading-9">
                    {excerpt(featuredNotice, 360)}
                  </p>

                  <div className="mb-10 grid gap-3 sm:grid-cols-3">
                    <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)]/60 p-4 backdrop-blur">
                      <p className="mb-1.5 flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)]">
                        <CalendarDays className="h-3.5 w-3.5 text-[#0E7C66]" />
                        Published
                      </p>
                      <p className="text-sm font-black text-[var(--fg)]">
                        {featuredDate.full}
                      </p>
                      <p className="mt-0.5 text-xs font-semibold text-[var(--fg-muted)]">
                        {featuredDate.weekday} · {featuredDate.relative}
                      </p>
                    </div>

                    <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)]/60 p-4 backdrop-blur">
                      <p className="mb-1.5 flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)]">
                        <BookOpen className="h-3.5 w-3.5 text-[#C9A227]" />
                        Category
                      </p>
                      <p className="text-sm font-black text-[var(--fg)]">
                        {categoryLabel(featuredNotice)}
                      </p>
                      <p className="mt-0.5 text-xs font-semibold text-[var(--fg-muted)]">
                        Official school update
                      </p>
                    </div>

                    <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)]/60 p-4 backdrop-blur">
                      <p className="mb-1.5 flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)]">
                        <BadgeCheck className="h-3.5 w-3.5 text-[#0E7C66]" />
                        Published By
                      </p>
                      <p className="truncate text-sm font-black text-[var(--fg)]">
                        {cleanText(featuredNotice.authorName) ||
                          "School Administration"}
                      </p>
                      <p className="mt-0.5 text-xs font-semibold text-[var(--fg-muted)]">
                        {SCHOOL.shortName}
                      </p>
                    </div>
                  </div>

                  <div className="mt-auto flex flex-col gap-4 border-t border-[var(--border)] pt-7 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0A1628] text-[#EED47F] shadow-lg shadow-[#0A1628]/20">
                        <Landmark className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="text-sm font-black text-[var(--fg)]">
                          {SCHOOL.name}
                        </p>
                        <p className="text-xs font-semibold text-[var(--fg-muted)]">
                          EIIN {SCHOOL.eiin} · Established {SCHOOL.established}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        onClick={() => setSelectedNotice(featuredNotice)}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)]/80 px-5 py-3.5 text-sm font-bold text-[var(--fg)] backdrop-blur transition hover:-translate-y-0.5 hover:border-[#0E7C66]/45 hover:text-[#0E7C66] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7C66]"
                      >
                        <Eye className="h-4 w-4" />
                        Quick View
                      </button>

                      <button
                        type="button"
                        onClick={() => copyNoticeLink(featuredNotice)}
                        aria-label="Copy featured notice link"
                        className="inline-flex h-[3.25rem] w-[3.25rem] items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg)]/80 text-[var(--fg-muted)] backdrop-blur transition hover:-translate-y-0.5 hover:border-[#C9A227]/50 hover:text-[#A98714] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A227]"
                      >
                        {copiedId === noticeId(featuredNotice) ? (
                          <Check className="h-5 w-5 text-[#0E7C66]" />
                        ) : (
                          <Copy className="h-5 w-5" />
                        )}
                      </button>

                      <Link
                        href={`${noticeHrefBase.replace(/\/$/, "")}/${noticeId(featuredNotice)}`}
                        className="group/button inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0E7C66] via-[#0A4D5C] to-[#0A1628] px-6 py-3.5 text-sm font-bold text-white shadow-xl shadow-[#0E7C66]/25 transition duration-300 hover:-translate-y-0.5 hover:shadow-2xl hover:shadow-[#0E7C66]/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7C66] focus-visible:ring-offset-2 active:translate-y-0"
                      >
                        Read Full Notice
                        <ArrowRight className="h-4 w-4 transition-transform group-hover/button:translate-x-1" />
                      </Link>
                    </div>
                  </div>
                </div>
              </motion.article>
            ) : null}

            {/* Notice list */}
            <motion.div
              layout
              initial={reduceMotion ? false : { opacity: 0, x: 42 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.75, delay: 0.16, ease: EASE }}
              className="flex flex-col gap-4 lg:col-span-5 xl:col-span-4"
            >
              <div className="flex items-center justify-between px-1">
                <h3 className="flex items-center gap-2 text-sm font-black uppercase tracking-[0.18em] text-[var(--fg)]">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0E7C66]/10 text-[#0E7C66]">
                    <Bell className="h-4 w-4" />
                  </span>
                  More Updates
                </h3>
                <span className="rounded-full border border-[var(--border)] bg-[var(--card)] px-3 py-1 text-[11px] font-black text-[var(--fg-muted)]">
                  {remainingNotices.length} available
                </span>
              </div>

              <AnimatePresence mode="popLayout" initial={false}>
                {visibleNotices.map((notice, index) => {
                  const date = formatNoticeDate(notice.createdAt);
                  const style = categoryStyle(notice);
                  const id = noticeId(notice, index);

                  return (
                    <motion.article
                      layout
                      key={id}
                      initial={
                        reduceMotion
                          ? false
                          : { opacity: 0, y: 24, scale: 0.98 }
                      }
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={
                        reduceMotion
                          ? undefined
                          : { opacity: 0, y: -14, scale: 0.98 }
                      }
                      transition={{
                        duration: 0.48,
                        delay: Math.min(index, 6) * 0.055,
                        ease: EASE,
                      }}
                      className={`group relative flex-1 overflow-hidden rounded-[1.75rem] border border-[var(--border)] bg-[var(--card)]/75 shadow-lg shadow-black/[0.03] backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:bg-[var(--card)] hover:shadow-2xl hover:shadow-black/[0.07] ${style.ring}`}
                    >
                      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#C9A227]/70 to-transparent opacity-0 transition group-hover:opacity-100" />
                      <div className="pointer-events-none absolute -right-16 -top-16 h-36 w-36 rounded-full bg-[#0E7C66]/10 blur-[55px] opacity-0 transition duration-500 group-hover:opacity-100" />

                      <div className="relative flex min-h-[9.5rem] items-center gap-4 p-5 sm:gap-5">
                        <DateBox notice={notice} />

                        <div className="min-w-0 flex-1">
                          <div className="mb-2.5 flex flex-wrap items-center gap-2">
                            <CategoryBadge notice={notice} />
                            {notice.featured ? (
                              <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-[0.13em] text-[#A98714] dark:text-[#EED47F]">
                                <Pin className="h-3 w-3" fill="currentColor" />
                                Pinned
                              </span>
                            ) : null}
                            {date.isRecent ? (
                              <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-[0.13em] text-[#0E7C66]">
                                <Sparkles className="h-3 w-3" />
                                New
                              </span>
                            ) : null}
                          </div>

                          <Link
                            href={`${noticeHrefBase.replace(/\/$/, "")}/${id}`}
                            className="block rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-[#0E7C66]"
                          >
                            <h4 className="line-clamp-2 text-[15px] font-black leading-snug tracking-[-0.01em] text-[var(--fg)] transition group-hover:text-[#0E7C66] sm:text-base">
                              {noticeTitle(notice)}
                            </h4>
                          </Link>

                          <p className="mt-2 line-clamp-2 text-[13px] font-medium leading-relaxed text-[var(--fg-muted)]">
                            {excerpt(notice, 150)}
                          </p>

                          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-bold text-[var(--fg-muted)]">
                            <span className="inline-flex items-center gap-1.5">
                              <CalendarDays className="h-3.5 w-3.5 text-[#0E7C66]" />
                              {date.full}
                            </span>
                            <span className="h-1 w-1 rounded-full bg-[var(--border)]" />
                            <span>{date.relative}</span>
                            <span className="h-1 w-1 rounded-full bg-[var(--border)]" />
                            <span className="inline-flex items-center gap-1">
                              <Clock className="h-3.5 w-3.5" />
                              {readingTime(notice)}
                            </span>
                          </div>
                        </div>

                        <div className="flex shrink-0 flex-col items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedNotice(notice)}
                            aria-label={`Quick view: ${noticeTitle(notice)}`}
                            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg)]/75 text-[var(--fg-muted)] transition hover:border-[#0E7C66]/45 hover:text-[#0E7C66] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7C66]"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <Link
                            href={`${noticeHrefBase.replace(/\/$/, "")}/${id}`}
                            aria-label={`Read notice: ${noticeTitle(notice)}`}
                            className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--bg-soft)] text-[var(--fg-muted)] transition group-hover:bg-[#0E7C66] group-hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7C66]"
                          >
                            <ChevronRight className="h-5 w-5 transition-transform group-hover:translate-x-0.5" />
                          </Link>
                        </div>
                      </div>
                    </motion.article>
                  );
                })}
              </AnimatePresence>

              {remainingNotices.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center rounded-[1.75rem] border border-dashed border-[var(--border)] bg-[var(--card)]/50 px-6 py-12 text-center backdrop-blur-xl">
                  <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#C9A227]/12 text-[#A98714]">
                    <Trophy className="h-7 w-7" />
                  </span>
                  <h4 className="font-black text-[var(--fg)]">
                    You are fully updated
                  </h4>
                  <p className="mt-2 max-w-xs text-sm font-medium leading-relaxed text-[var(--fg-muted)]">
                    There are no additional notices in this view.
                  </p>
                </div>
              ) : null}

              {hasMore ? (
                <button
                  type="button"
                  onClick={() =>
                    setVisibleCount((count) => count + 4)
                  }
                  className="group relative overflow-hidden rounded-[1.75rem] border border-[#0E7C66]/25 bg-[#0E7C66]/[0.07] p-5 text-center transition duration-300 hover:-translate-y-0.5 hover:border-[#0E7C66]/50 hover:bg-[#0E7C66]/[0.11] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7C66]"
                >
                  <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition duration-1000 group-hover:translate-x-full" />
                  <span className="relative inline-flex items-center gap-2 text-xs font-black uppercase tracking-[0.16em] text-[#0E7C66]">
                    Load More Notices
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                  <span className="relative mt-1 block text-xs font-semibold text-[var(--fg-muted)]">
                    {remainingNotices.length - visibleCount} more in this view
                  </span>
                </button>
              ) : null}

              <Link
                href={viewAllHref}
                className="group relative overflow-hidden rounded-[1.75rem] border border-dashed border-[var(--border)] bg-[var(--bg-soft)]/55 p-5 transition duration-300 hover:-translate-y-0.5 hover:border-[#C9A227]/60 hover:bg-[var(--bg-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A227]"
              >
                <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-[#C9A227]/10 to-transparent transition duration-1000 group-hover:translate-x-full" />
                <span className="relative flex items-center justify-center gap-3 text-xs font-black uppercase tracking-[0.16em] text-[var(--fg-muted)] transition group-hover:text-[#A98714] dark:group-hover:text-[#EED47F]">
                  View Complete Notice Archive
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </span>
              </Link>
            </motion.div>
          </div>
        )}

        {/* Bottom trust strip */}
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.65, ease: EASE }}
          className="mt-10 flex flex-col items-center justify-between gap-5 overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-r from-[#050B14] via-[#0A1628] to-[#073B33] px-6 py-6 text-white shadow-2xl shadow-[#0A1628]/25 sm:px-8 lg:flex-row"
        >
          <div className="flex items-center gap-4 text-center lg:text-left">
            <span className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#C9A227]/35 bg-[#C9A227]/12 text-[#EED47F] sm:flex">
              <Landmark className="h-7 w-7" />
            </span>
            <div>
              <p className="text-base font-black tracking-tight sm:text-lg">
                {SCHOOL.name}
              </p>
              <p className="mt-1 text-sm font-medium text-white/65">
                The only secondary school run by the Netrokona District
                Administration.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <span className="rounded-full border border-white/12 bg-white/[0.06] px-4 py-2 text-[11px] font-black uppercase tracking-[0.16em] text-white/80">
              EIIN {SCHOOL.eiin}
            </span>
            <span className="rounded-full border border-white/12 bg-white/[0.06] px-4 py-2 text-[11px] font-black uppercase tracking-[0.16em] text-white/80">
              Est. {SCHOOL.established}
            </span>
            <span className="rounded-full border border-[#C9A227]/35 bg-[#C9A227]/12 px-4 py-2 text-[11px] font-black uppercase tracking-[0.16em] text-[#EED47F]">
              {SCHOOL.motto}
            </span>
          </div>
        </motion.div>
      </div>

      {/* Quick-view modal */}
      <AnimatePresence>
        {selectedNotice ? (
          <motion.div
            className="fixed inset-0 z-[100] flex items-end justify-center p-3 sm:items-center sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby="notice-quick-view-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <button
              type="button"
              aria-label="Close notice quick view"
              onClick={() => setSelectedNotice(null)}
              className="absolute inset-0 bg-[#050B14]/75 backdrop-blur-md"
            />

            <motion.article
              initial={
                reduceMotion
                  ? false
                  : { opacity: 0, y: 44, scale: 0.97 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={
                reduceMotion
                  ? undefined
                  : { opacity: 0, y: 28, scale: 0.98 }
              }
              transition={{ duration: 0.45, ease: EASE }}
              className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-[2rem] border border-[var(--border)] bg-[var(--card)] shadow-2xl shadow-black/40"
            >
              <div className="pointer-events-none absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#0E7C66] via-[#C9A227] to-[#0E7C66]" />
              <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[#0E7C66]/15 blur-[80px]" />
              <div className="pointer-events-none absolute -bottom-28 -left-20 h-64 w-64 rounded-full bg-[#C9A227]/15 blur-[80px]" />

              <div className="relative p-6 sm:p-9 lg:p-11">
                <div className="mb-8 flex items-start justify-between gap-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <CategoryBadge notice={selectedNotice} />
                    <NoticeFlags notice={selectedNotice} />
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedNotice(null)}
                    aria-label="Close"
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--bg)]/80 text-[var(--fg-muted)] transition hover:rotate-90 hover:border-rose-500/40 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7C66]"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <div className="mb-8 flex flex-col gap-6 sm:flex-row sm:items-start">
                  <DateBox notice={selectedNotice} large />
                  <div className="min-w-0">
                    <p className="mb-3 text-[11px] font-black uppercase tracking-[0.24em] text-[#A98714] dark:text-[#EED47F]">
                      Official Notice · {SCHOOL.shortName}
                    </p>
                    <h3
                      id="notice-quick-view-title"
                      className="text-3xl font-black leading-[1.15] tracking-[-0.03em] text-[var(--fg)] sm:text-4xl"
                    >
                      {noticeTitle(selectedNotice)}
                    </h3>
                    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-semibold text-[var(--fg-muted)]">
                      <span className="inline-flex items-center gap-2">
                        <CalendarDays className="h-4 w-4 text-[#0E7C66]" />
                        {formatNoticeDate(selectedNotice.createdAt).full}
                      </span>
                      <span className="inline-flex items-center gap-2">
                        <Clock className="h-4 w-4 text-[#C9A227]" />
                        {readingTime(selectedNotice)}
                      </span>
                      <span className="inline-flex items-center gap-2">
                        <BadgeCheck className="h-4 w-4 text-[#0E7C66]" />
                        {cleanText(selectedNotice.authorName) ||
                          "School Administration"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="rounded-[1.75rem] border border-[var(--border)] bg-[var(--bg)]/65 p-6 backdrop-blur sm:p-8">
                  <p className="whitespace-pre-line text-base font-medium leading-8 text-[var(--fg-muted)] sm:text-[1.05rem] sm:leading-9">
                    {noticeContent(selectedNotice)}
                  </p>
                </div>

                <div className="mt-8 flex flex-col gap-3 border-t border-[var(--border)] pt-7 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--fg-muted)]">
                    {SCHOOL.name} · EIIN {SCHOOL.eiin}
                  </p>

                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() => copyNoticeLink(selectedNotice)}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)]/80 px-5 py-3.5 text-sm font-bold text-[var(--fg)] transition hover:-translate-y-0.5 hover:border-[#C9A227]/55 hover:text-[#A98714] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A227]"
                    >
                      {copiedId === noticeId(selectedNotice) ? (
                        <>
                          <Check className="h-4 w-4 text-[#0E7C66]" />
                          Link Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" />
                          Copy Link
                        </>
                      )}
                    </button>

                    <Link
                      href={`${noticeHrefBase.replace(/\/$/, "")}/${noticeId(selectedNotice)}`}
                      className="group inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0E7C66] via-[#0A4D5C] to-[#0A1628] px-6 py-3.5 text-sm font-bold text-white shadow-xl shadow-[#0E7C66]/25 transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7C66] focus-visible:ring-offset-2"
                    >
                      Open Full Notice
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </div>
                </div>
              </div>
            </motion.article>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}

export default NoticeBoard;
