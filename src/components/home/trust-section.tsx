"use client";

/* Aurum Prime X component layer — premium navy, emerald, gold and cream design. */

/* ============================================================================
 * NETROKONA COLLECTORATE SCHOOL — PREMIUM TRUST SECTION
 * ----------------------------------------------------------------------------
 * Institution : Netrokona Collectorate School (EIIN 138346 · Established 2016)
 * Identity    : The only secondary school run by the Netrokona District
 *               Administration
 * Motto       : Knowledge · Discipline · Service
 * Language    : 100% English
 * Design      : Aurum Prime X — deep navy, emerald, antique gold and warm cream
 * Motion      : Selectable trust pillars, animated proof points, search,
 *               category filters, expandable cards and premium hover effects
 *
 * Existing usage remains valid:
 *   <TrustSection reasons={reasons} />
 * ========================================================================== */

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Accessibility,
  ArrowRight,
  Award,
  BadgeCheck,
  Book,
  BookOpen,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Crown,
  GraduationCap,
  Heart,
  HeartHandshake,
  Landmark,
  MapPinned,
  RotateCcw,
  School,
  Search,
  Shield,
  ShieldCheck,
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

export interface TrustReasonMetadata {
  icon?: string;
  category?: string;
  points?: string[];
  highlights?: string[];
  href?: string;
  linkLabel?: string;
  featured?: boolean;
  metric?: string;
  metricLabel?: string;
  [key: string]: unknown;
}

export interface TrustReason {
  _id?: string;
  id?: string;
  title?: string;
  description?: string;
  content?: string;
  excerpt?: string;
  icon?: string;
  category?: string;
  points?: string[];
  highlights?: string[];
  href?: string;
  linkLabel?: string;
  featured?: boolean;
  metric?: string;
  metricLabel?: string;
  order?: number;
  metadata?: TrustReasonMetadata;
  [key: string]: unknown;
}

export interface TrustSectionProps {
  reasons?: TrustReason[] | null;
  className?: string;
  admissionsHref?: string;
  aboutHref?: string;
  contactHref?: string;
  initialVisible?: number;
  useDefaultReasons?: boolean;
  showFeatured?: boolean;
  showControls?: boolean;
  showStats?: boolean;
  showValues?: boolean;
}

interface NormalizedReason {
  id: string;
  title: string;
  description: string;
  iconName: string;
  category: string;
  points: string[];
  href: string;
  linkLabel: string;
  featured: boolean;
  metric: string;
  metricLabel: string;
  order: number;
  originalIndex: number;
}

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
  classrooms: 14,
  land: "84.5",
  playground: "40.5",
  floorSpace: "15,000",
} as const;

const ICONS: Record<string, LucideIcon> = {
  shield: Shield,
  "shield-check": ShieldCheck,
  book: Book,
  "book-open": BookOpen,
  star: Star,
  heart: Heart,
  "heart-handshake": HeartHandshake,
  award: Award,
  trophy: Trophy,
  landmark: Landmark,
  school: School,
  users: Users,
  "graduation-cap": GraduationCap,
  accessibility: Accessibility,
  building: Building2,
  map: MapPinned,
  crown: Crown,
  check: CheckCircle2,
};

const DEFAULT_REASONS: TrustReason[] = [
  {
    _id: "district-administration",
    title: "District Administration Leadership",
    description:
      "Netrokona Collectorate School is the only secondary school run by the Netrokona District Administration, giving families confidence in accountable and responsible governance.",
    metadata: {
      icon: "landmark",
      category: "Governance",
      featured: true,
      metric: "EIIN 138346",
      metricLabel: "Official School Identity",
      points: [
        "Run by the Netrokona District Administration",
        "Located in the Old Collectorate premises",
        "Established in 2016",
      ],
      href: "/about",
      linkLabel: "Discover Our Story",
    },
  },
  {
    _id: "dedicated-teachers",
    title: "Dedicated Teachers",
    description:
      "Nineteen committed teachers guide students through academic learning, mentoring, assessment and character development across Classes 6 to 10.",
    metadata: {
      icon: "graduation-cap",
      category: "Academic Excellence",
      featured: true,
      metric: "19",
      metricLabel: "Dedicated Teachers",
      points: [
        "Personal academic guidance",
        "Mentoring beyond the classroom",
        "Support for clubs and competitions",
      ],
      href: "/teachers",
      linkLabel: "Meet Our Faculty",
    },
  },
  {
    _id: "safe-disciplined-campus",
    title: "Safe and Disciplined Campus",
    description:
      "A structured and respectful learning environment helps students build responsibility, confidence and strong moral character.",
    metadata: {
      icon: "shield-check",
      category: "Safety & Discipline",
      featured: true,
      metric: "600+",
      metricLabel: "Students Learning Together",
      points: [
        "Respectful school culture",
        "Discipline in character and conduct",
        "A caring secondary-school community",
      ],
      href: "/about",
      linkLabel: "Explore Campus Life",
    },
  },
  {
    _id: "spacious-campus",
    title: "Spacious Learning Campus",
    description:
      "The 84.5-decimal campus includes fourteen classrooms, 15,000 square feet of floor space and a generous 40.5-decimal playground.",
    metadata: {
      icon: "school",
      category: "Campus & Facilities",
      metric: "84.5",
      metricLabel: "Decimals of Campus Land",
      points: [
        "14 classrooms",
        "40.5-decimal playground",
        "15,000 sq. ft. of floor space",
      ],
      href: "/about",
      linkLabel: "View Campus Details",
    },
  },
  {
    _id: "inclusive-access",
    title: "Accessible and Inclusive",
    description:
      "Wheelchair-accessible entrance and parking help make the campus welcoming and accessible for students, families and visitors.",
    metadata: {
      icon: "accessibility",
      category: "Inclusion",
      metric: "Classes 6–10",
      metricLabel: "Secondary Education",
      points: [
        "Wheelchair-accessible entrance",
        "Wheelchair-accessible parking",
        "Welcoming school community",
      ],
      href: "/contact",
      linkLabel: "Plan Your Visit",
    },
  },
  {
    _id: "whole-student-growth",
    title: "Whole-Student Growth",
    description:
      "Club activities, cultural programmes, national observances and student competitions help learners discover talents beyond textbooks.",
    metadata: {
      icon: "heart-handshake",
      category: "Student Life",
      metric: "NCS",
      metricLabel: "Language Club & Activities",
      points: [
        "NCS Language Club",
        "Cultural and national observances",
        "Student competitions",
      ],
      href: "/about",
      linkLabel: "Explore Student Life",
    },
  },
];

const TRUST_VALUES: TrustValue[] = [
  {
    title: "Knowledge",
    description:
      "Curiosity, academic excellence and a lifelong love of learning for every student.",
    icon: BookOpen,
    accent: "text-[#0E7C66] dark:text-emerald-300",
    background: "bg-[#0E7C66]/10",
  },
  {
    title: "Discipline",
    description:
      "Respect, responsibility and consistency in character, conduct and achievement.",
    icon: ShieldCheck,
    accent: "text-[#A98714] dark:text-[#EED47F]",
    background: "bg-[#C9A227]/12",
  },
  {
    title: "Service",
    description:
      "Compassionate leadership devoted to family, community and the nation.",
    icon: HeartHandshake,
    accent: "text-blue-600 dark:text-blue-300",
    background: "bg-blue-500/10",
  },
];

const CARD_THEMES = [
  {
    accent: "text-[#0E7C66] dark:text-emerald-300",
    background: "bg-[#0E7C66]/10",
    hoverBackground: "group-hover:bg-[#0E7C66]",
    gradient: "from-[#0E7C66] via-emerald-500 to-teal-400",
    orb: "bg-[#0E7C66]",
    border: "hover:border-[#0E7C66]/45",
    ring: "ring-[#0E7C66]/20",
  },
  {
    accent: "text-[#A98714] dark:text-[#EED47F]",
    background: "bg-[#C9A227]/12",
    hoverBackground: "group-hover:bg-[#C9A227]",
    gradient: "from-[#A98714] via-[#C9A227] to-amber-400",
    orb: "bg-[#C9A227]",
    border: "hover:border-[#C9A227]/55",
    ring: "ring-[#C9A227]/25",
  },
  {
    accent: "text-blue-600 dark:text-blue-300",
    background: "bg-blue-500/10",
    hoverBackground: "group-hover:bg-blue-600",
    gradient: "from-blue-600 via-sky-500 to-cyan-400",
    orb: "bg-blue-500",
    border: "hover:border-blue-500/45",
    ring: "ring-blue-500/20",
  },
  {
    accent: "text-violet-600 dark:text-violet-300",
    background: "bg-violet-500/10",
    hoverBackground: "group-hover:bg-violet-600",
    gradient: "from-violet-600 via-purple-500 to-fuchsia-400",
    orb: "bg-violet-500",
    border: "hover:border-violet-500/45",
    ring: "ring-violet-500/20",
  },
  {
    accent: "text-rose-600 dark:text-rose-300",
    background: "bg-rose-500/10",
    hoverBackground: "group-hover:bg-rose-600",
    gradient: "from-rose-600 via-pink-500 to-orange-400",
    orb: "bg-rose-500",
    border: "hover:border-rose-500/45",
    ring: "ring-rose-500/20",
  },
  {
    accent: "text-cyan-600 dark:text-cyan-300",
    background: "bg-cyan-500/10",
    hoverBackground: "group-hover:bg-cyan-600",
    gradient: "from-cyan-600 via-sky-500 to-blue-400",
    orb: "bg-cyan-500",
    border: "hover:border-cyan-500/45",
    ring: "ring-cyan-500/20",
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

function cleanPoints(values?: string[]): string[] {
  if (!Array.isArray(values)) return [];
  return values.map((value) => cleanText(value)).filter(Boolean);
}

function normalizeReason(
  reason: TrustReason,
  index: number,
): NormalizedReason {
  const metadata = reason.metadata || {};

  return {
    id: String(reason._id || reason.id || `trust-reason-${index}`),
    title: cleanText(reason.title) || "Trusted Education",
    description:
      cleanText(reason.description) ||
      cleanText(reason.excerpt) ||
      cleanText(reason.content) ||
      "We provide a safe, nurturing and academically rigorous environment for every student.",
    iconName:
      cleanText(metadata.icon) || cleanText(reason.icon) || "check",
    category:
      cleanText(metadata.category) ||
      cleanText(reason.category) ||
      "Why Choose Us",
    points: [
      ...cleanPoints(metadata.points),
      ...cleanPoints(metadata.highlights),
      ...cleanPoints(reason.points),
      ...cleanPoints(reason.highlights),
    ].filter((point, pointIndex, points) => points.indexOf(point) === pointIndex),
    href: cleanText(metadata.href) || cleanText(reason.href),
    linkLabel:
      cleanText(metadata.linkLabel) ||
      cleanText(reason.linkLabel) ||
      "Learn More",
    featured: Boolean(metadata.featured ?? reason.featured),
    metric: cleanText(metadata.metric) || cleanText(reason.metric),
    metricLabel:
      cleanText(metadata.metricLabel) || cleanText(reason.metricLabel),
    order: Number(reason.order ?? Number.MAX_SAFE_INTEGER),
    originalIndex: index,
  };
}

function iconForReason(reason: NormalizedReason): LucideIcon {
  return ICONS[reason.iconName.toLowerCase()] || CheckCircle2;
}

/* ============================================================================
 * MAIN TRUST SECTION
 * ========================================================================== */

export function TrustSection({
  reasons,
  className = "",
  admissionsHref = "/admissions",
  aboutHref = "/about",
  contactHref = "/contact",
  initialVisible = 0,
  useDefaultReasons = true,
  showFeatured = true,
  showControls = true,
  showStats = true,
  showValues = true,
}: TrustSectionProps) {
  const reduceMotion = useReducedMotion();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [visibleCount, setVisibleCount] = useState(
    initialVisible > 0 ? initialVisible : Number.POSITIVE_INFINITY,
  );
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const suppliedReasons = useMemo(
    () => (Array.isArray(reasons) ? reasons.filter(Boolean) : []),
    [reasons],
  );

  const allReasons = useMemo(() => {
    const source =
      suppliedReasons.length > 0
        ? suppliedReasons
        : useDefaultReasons
          ? DEFAULT_REASONS
          : [];

    return source
      .map(normalizeReason)
      .sort(
        (a, b) =>
          Number(b.featured) - Number(a.featured) ||
          a.order - b.order ||
          a.originalIndex - b.originalIndex,
      );
  }, [suppliedReasons, useDefaultReasons]);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    allReasons.forEach((reason) => {
      counts.set(reason.category, (counts.get(reason.category) || 0) + 1);
    });

    return Array.from(counts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [allReasons]);

  const filteredReasons = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return allReasons.filter((reason) => {
      const matchesCategory =
        categoryFilter === "all" || reason.category === categoryFilter;
      const searchable = [
        reason.title,
        reason.description,
        reason.category,
        reason.metric,
        reason.metricLabel,
        ...reason.points,
      ]
        .join(" ")
        .toLowerCase();

      return (
        matchesCategory &&
        (!normalizedQuery || searchable.includes(normalizedQuery))
      );
    });
  }, [allReasons, categoryFilter, query]);

  const visibleReasons = filteredReasons.slice(0, visibleCount);
  const selectedReason =
    allReasons.find((reason) => reason.id === selectedId) ||
    allReasons.find((reason) => reason.featured) ||
    allReasons[0];
  const SelectedIcon = selectedReason
    ? iconForReason(selectedReason)
    : ShieldCheck;
  const hasActiveFilters = Boolean(query.trim()) || categoryFilter !== "all";

  const resetFilters = () => {
    setQuery("");
    setCategoryFilter("all");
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

  const copyReason = async (reason: NormalizedReason) => {
    try {
      const points = reason.points.length
        ? `\n\n${reason.points.map((point) => `• ${point}`).join("\n")}`
        : "";
      await navigator.clipboard.writeText(
        `${reason.title} — ${SCHOOL.name}\n\n${reason.description}${points}`,
      );
      setCopiedId(reason.id);
      window.setTimeout(() => setCopiedId(null), 2200);
    } catch {
      setCopiedId(null);
    }
  };

  if (allReasons.length === 0) return null;

  const stats = [
    {
      label: "Students",
      value: SCHOOL.students,
      detail: "Learners across Classes 6 to 10",
      icon: Users,
      accent: "text-blue-600 dark:text-blue-300",
      background: "bg-blue-500/10",
    },
    {
      label: "Dedicated Teachers",
      value: String(SCHOOL.teachers),
      detail: "Educators guiding academic and personal growth",
      icon: GraduationCap,
      accent: "text-[#0E7C66] dark:text-emerald-300",
      background: "bg-[#0E7C66]/10",
    },
    {
      label: "Classrooms",
      value: String(SCHOOL.classrooms),
      detail: `${SCHOOL.floorSpace} sq. ft. of floor space`,
      icon: School,
      accent: "text-[#A98714] dark:text-[#EED47F]",
      background: "bg-[#C9A227]/12",
    },
    {
      label: "Established",
      value: SCHOOL.established,
      detail: `EIIN ${SCHOOL.eiin} · District Administration School`,
      icon: Landmark,
      accent: "text-violet-600 dark:text-violet-300",
      background: "bg-violet-500/10",
    },
  ];

  return (
    <section
      className={`relative overflow-hidden bg-[var(--bg)] py-24 lg:py-32 ${className}`}
      aria-labelledby="trust-title"
    >
      {/* Ambient premium background */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute right-1/4 top-0 h-[34rem] w-[34rem] -translate-y-1/2 rounded-full bg-[#0E7C66]/[0.08] blur-[125px]" />
        <div className="absolute bottom-0 left-1/4 h-[34rem] w-[34rem] translate-y-1/3 rounded-full bg-[#C9A227]/[0.09] blur-[125px]" />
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
            <ShieldCheck className="h-4 w-4 text-[#0E7C66]" strokeWidth={2.5} />
            <span className="text-[11px] font-black uppercase tracking-[0.24em] text-[var(--fg-muted)]">
              Why Choose Us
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
            id="trust-title"
            initial={reduceMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.68, delay: 0.1, ease: EASE }}
            className="font-display text-4xl font-black leading-[1.05] tracking-[-0.04em] text-[var(--fg)] sm:text-5xl lg:text-6xl"
          >
            Why Parents{" "}
            <span className="gradient-text bg-gradient-to-r from-[#0E7C66] via-[#12947A] to-[#C9A227] bg-clip-text text-transparent">
              Trust Us
            </span>
          </motion.h2>

          <motion.p
            initial={reduceMotion ? false : { opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65, delay: 0.18, ease: EASE }}
            className="mx-auto mt-6 max-w-2xl text-base font-medium leading-relaxed text-[var(--fg-muted)] sm:text-lg"
          >
            We do not just teach; we nurture. Since 2016, families have
            trusted {SCHOOL.name} to guide their children with knowledge,
            discipline and service.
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
              "Established 2016",
              "Classes 6–10",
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

        {/* Trust statistics */}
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

        {/* Featured trust pillar */}
        {showFeatured && selectedReason ? (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 34 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.72, ease: EASE }}
            className="relative mb-10 overflow-hidden rounded-[2.5rem] border border-white/10 bg-gradient-to-br from-[#050B14] via-[#0A1628] to-[#073B33] text-white shadow-2xl shadow-[#0A1628]/30"
          >
            <div className="pointer-events-none absolute inset-0" aria-hidden="true">
              <div className="absolute -left-24 top-0 h-80 w-80 rounded-full bg-[#0E7C66]/28 blur-[95px]" />
              <div className="absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-[#C9A227]/22 blur-[95px]" />
              <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.045)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.045)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(circle_at_center,black,transparent_80%)]" />
              <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#C9A227]/80 to-transparent" />
              <SelectedIcon
                className="absolute -bottom-16 -right-12 h-80 w-80 rotate-12 text-white/[0.04]"
                strokeWidth={0.8}
              />
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={selectedReason.id}
                initial={reduceMotion ? false : { opacity: 0, y: 28 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: -18 }}
                transition={{ duration: 0.52, ease: EASE }}
                className="relative grid gap-10 p-7 sm:p-10 lg:grid-cols-[0.85fr_1.15fr] lg:p-14"
                aria-live="polite"
              >
                <div>
                  <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#C9A227]/35 bg-[#C9A227]/12 px-4 py-2 text-[11px] font-black uppercase tracking-[0.2em] text-[#EED47F]">
                    <Sparkles className="h-4 w-4" />
                    Featured Trust Pillar
                  </p>

                  <motion.div
                    initial={
                      reduceMotion
                        ? false
                        : { opacity: 0, rotate: -8, scale: 0.82 }
                    }
                    animate={{ opacity: 1, rotate: 0, scale: 1 }}
                    transition={{ duration: 0.58, delay: 0.08, ease: EASE }}
                    className="relative mb-8 grid h-28 w-28 place-items-center overflow-hidden rounded-[2rem] border border-white/18 bg-white/[0.08] text-[#EED47F] shadow-2xl backdrop-blur-2xl"
                  >
                    <span className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/25 via-transparent to-transparent" />
                    <SelectedIcon className="relative h-14 w-14" strokeWidth={2} />
                  </motion.div>

                  <p className="text-[11px] font-black uppercase tracking-[0.22em] text-emerald-300">
                    {selectedReason.category}
                  </p>
                  <h3 className="mt-3 text-4xl font-black leading-tight tracking-[-0.035em] sm:text-5xl">
                    {selectedReason.title}
                  </h3>

                  {selectedReason.metric ? (
                    <div className="mt-8 inline-flex items-center gap-4 rounded-2xl border border-white/14 bg-white/[0.07] px-5 py-4 backdrop-blur-xl">
                      <Trophy className="h-8 w-8 shrink-0 text-[#EED47F]" />
                      <div>
                        <p className="text-2xl font-black tracking-tight">
                          {selectedReason.metric}
                        </p>
                        <p className="mt-0.5 text-[10px] font-black uppercase tracking-[0.16em] text-white/55">
                          {selectedReason.metricLabel || "School Highlight"}
                        </p>
                      </div>
                    </div>
                  ) : null}
                </div>

                <div className="relative flex flex-col justify-center rounded-[2rem] border border-white/12 bg-white/[0.055] p-7 shadow-2xl backdrop-blur-2xl sm:p-10">
                  <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#C9A227]/75 to-transparent" />

                  <p className="text-xl font-medium leading-[1.75] text-white/88 sm:text-2xl sm:leading-[1.7]">
                    {selectedReason.description}
                  </p>

                  {selectedReason.points.length > 0 ? (
                    <ul className="mt-8 grid gap-3 sm:grid-cols-2">
                      {selectedReason.points.map((point, index) => (
                        <motion.li
                          key={point}
                          initial={
                            reduceMotion ? false : { opacity: 0, x: -18 }
                          }
                          animate={{ opacity: 1, x: 0 }}
                          transition={{
                            duration: 0.45,
                            delay: 0.15 + index * 0.07,
                            ease: EASE,
                          }}
                          className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.055] p-4 text-sm font-bold leading-relaxed text-white/82"
                        >
                          <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-emerald-500/18 text-emerald-300">
                            <Check className="h-4 w-4" strokeWidth={3} />
                          </span>
                          {point}
                        </motion.li>
                      ))}
                    </ul>
                  ) : null}

                  <div className="mt-9 flex flex-wrap gap-3 border-t border-white/12 pt-7">
                    {selectedReason.href ? (
                      <Link
                        href={selectedReason.href}
                        className="group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-[#0E7C66] to-[#12947A] px-6 py-3.5 text-sm font-black text-white shadow-xl shadow-[#0E7C66]/25 transition duration-300 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
                      >
                        <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition duration-1000 group-hover:translate-x-full" />
                        <span className="relative">
                          {selectedReason.linkLabel}
                        </span>
                        <ArrowRight className="relative h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </Link>
                    ) : null}

                    <button
                      type="button"
                      onClick={() => copyReason(selectedReason)}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-6 py-3.5 text-sm font-black text-white backdrop-blur-xl transition duration-300 hover:-translate-y-0.5 hover:border-[#C9A227]/50 hover:text-[#EED47F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A227]"
                    >
                      {copiedId === selectedReason.id ? (
                        <Check className="h-4 w-4 text-emerald-300" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                      {copiedId === selectedReason.id
                        ? "Copied"
                        : "Copy Highlight"}
                    </button>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Featured selector */}
            <div className="relative border-t border-white/10 px-7 py-5 sm:px-10 lg:px-14">
              <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {allReasons.map((reason, index) => {
                  const Icon = iconForReason(reason);
                  const active = reason.id === selectedReason.id;

                  return (
                    <button
                      key={reason.id}
                      type="button"
                      onClick={() => setSelectedId(reason.id)}
                      aria-pressed={active}
                      className={`inline-flex shrink-0 items-center gap-2.5 rounded-full border px-4 py-2.5 text-xs font-black uppercase tracking-[0.11em] transition duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A227] ${
                        active
                          ? "border-[#C9A227]/65 bg-[#C9A227]/16 text-[#EED47F] shadow-lg shadow-[#C9A227]/10"
                          : "border-white/12 bg-white/[0.045] text-white/62 hover:-translate-y-0.5 hover:border-white/28 hover:text-white"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      <span className="max-w-44 truncate">{reason.title}</span>
                      <span className="text-[10px] opacity-60">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        ) : null}

        {/* Search and category filters */}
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

            <div className="relative flex flex-col gap-4 lg:flex-row lg:items-center">
              <label className="group relative block flex-1">
                <span className="sr-only">Search trust reasons</span>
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
                  placeholder="Search governance, teachers, campus, safety or student life…"
                  className="h-14 w-full rounded-2xl border border-[var(--border)] bg-[var(--bg)]/80 pl-14 pr-12 text-sm font-semibold text-[var(--fg)] shadow-inner outline-none transition placeholder:text-[var(--fg-muted)]/75 focus:border-[#0E7C66]/55 focus:ring-4 focus:ring-[#0E7C66]/10"
                />
                {query ? (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="Clear trust search"
                    className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-xl text-[var(--fg-muted)] transition hover:bg-[var(--bg-soft)] hover:text-[var(--fg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7C66]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                ) : null}
              </label>

              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex h-14 shrink-0 items-center justify-center gap-2 rounded-2xl border border-[#C9A227]/35 bg-[#C9A227]/10 px-5 text-xs font-black uppercase tracking-[0.12em] text-[#A98714] transition hover:-translate-y-0.5 hover:bg-[#C9A227]/16 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A227] dark:text-[#EED47F]"
                >
                  <RotateCcw className="h-4 w-4" />
                  Reset
                </button>
              ) : (
                <div className="hidden h-14 shrink-0 items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--bg)]/65 px-5 text-xs font-black uppercase tracking-[0.12em] text-[var(--fg-muted)] lg:inline-flex">
                  <ShieldCheck className="h-4 w-4 text-[#0E7C66]" />
                  Trusted Since 2016
                </div>
              )}
            </div>

            <div className="relative mt-6 flex flex-col gap-4 border-t border-[var(--border)] pt-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap gap-2" aria-label="Filter trust reasons by category">
                <button
                  type="button"
                  onClick={() => setCategoryFilter("all")}
                  aria-pressed={categoryFilter === "all"}
                  className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-xs font-black uppercase tracking-[0.12em] transition duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7C66] ${
                    categoryFilter === "all"
                      ? "border-[#0E7C66] bg-gradient-to-r from-[#0E7C66] to-[#0A4D5C] text-white shadow-lg shadow-[#0E7C66]/25"
                      : "border-[var(--border)] bg-[var(--bg)]/70 text-[var(--fg-muted)] hover:-translate-y-0.5 hover:border-[#0E7C66]/45 hover:text-[#0E7C66]"
                  }`}
                >
                  All Reasons
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] ${
                      categoryFilter === "all"
                        ? "bg-white/18 text-white"
                        : "bg-[var(--bg-soft)] text-[var(--fg-muted)]"
                    }`}
                  >
                    {allReasons.length}
                  </span>
                </button>

                {categories.map((category) => {
                  const active = categoryFilter === category.name;
                  return (
                    <button
                      key={category.name}
                      type="button"
                      onClick={() => setCategoryFilter(category.name)}
                      aria-pressed={active}
                      className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-xs font-black uppercase tracking-[0.12em] transition duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7C66] ${
                        active
                          ? "border-[#0E7C66] bg-gradient-to-r from-[#0E7C66] to-[#0A4D5C] text-white shadow-lg shadow-[#0E7C66]/25"
                          : "border-[var(--border)] bg-[var(--bg)]/70 text-[var(--fg-muted)] hover:-translate-y-0.5 hover:border-[#0E7C66]/45 hover:text-[#0E7C66]"
                      }`}
                    >
                      {category.name}
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] ${
                          active
                            ? "bg-white/18 text-white"
                            : "bg-[var(--bg-soft)] text-[var(--fg-muted)]"
                        }`}
                      >
                        {category.count}
                      </span>
                    </button>
                  );
                })}
              </div>

              <p className="text-sm font-bold text-[var(--fg-muted)]" aria-live="polite">
                Showing{" "}
                <span className="font-black text-[var(--fg)]">
                  {visibleReasons.length}
                </span>{" "}
                of{" "}
                <span className="font-black text-[var(--fg)]">
                  {filteredReasons.length}
                </span>{" "}
                trust pillars
              </p>
            </div>
          </motion.div>
        ) : null}

        {/* Trust cards / no results */}
        {filteredReasons.length === 0 ? (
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
              No Matching Trust Pillars Found
            </h3>
            <p className="relative mx-auto mt-4 max-w-lg text-base font-medium leading-relaxed text-[var(--fg-muted)]">
              Try another keyword or category, or reset the filters to view
              every reason families trust our school.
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
                {visibleReasons.map((reason, index) => {
                  const Icon = iconForReason(reason);
                  const theme = CARD_THEMES[index % CARD_THEMES.length];
                  const selected = selectedReason?.id === reason.id;
                  const expanded = expandedIds.has(reason.id);
                  const isLongDescription = reason.description.length > 260;

                  return (
                    <motion.article
                      layout={!reduceMotion}
                      key={reason.id}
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
                        className={`pointer-events-none absolute -inset-1 rounded-[2.15rem] bg-gradient-to-br from-[#0E7C66]/16 via-transparent to-[#C9A227]/16 blur-md transition duration-500 ${
                          selected
                            ? "opacity-100"
                            : "opacity-0 group-hover:opacity-100"
                        }`}
                        aria-hidden="true"
                      />

                      <div
                        className={`relative flex h-full flex-col overflow-hidden rounded-[2rem] border bg-[var(--card)]/75 p-7 shadow-lg shadow-black/[0.035] ring-1 ring-inset ring-white/[0.04] backdrop-blur-xl transition duration-500 group-hover:-translate-y-1.5 group-hover:shadow-2xl group-hover:shadow-black/[0.08] sm:p-8 ${theme.border} ${
                          selected
                            ? "border-[#C9A227]/60 shadow-[#C9A227]/10"
                            : "border-[var(--border)]"
                        }`}
                      >
                        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/35 to-transparent" />
                        <div
                          className={`pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full opacity-[0.12] blur-3xl transition duration-700 group-hover:scale-150 group-hover:opacity-[0.24] ${theme.orb}`}
                          aria-hidden="true"
                        />
                        <span className="pointer-events-none absolute right-5 top-3 select-none text-7xl font-black leading-none tracking-tighter text-[var(--fg)]/[0.03] transition duration-500 group-hover:text-[var(--fg)]/[0.055]">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <Icon
                          className={`pointer-events-none absolute -bottom-8 -right-8 h-36 w-36 rotate-12 opacity-[0.035] transition duration-500 group-hover:scale-110 group-hover:opacity-[0.07] ${theme.accent}`}
                          strokeWidth={1}
                          aria-hidden="true"
                        />

                        <div className="relative flex items-start justify-between gap-4">
                          <button
                            type="button"
                            onClick={() => setSelectedId(reason.id)}
                            aria-label={`Feature ${reason.title}`}
                            aria-pressed={selected}
                            className={`relative grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-[1.35rem] ring-1 transition duration-500 group-hover:-rotate-3 group-hover:scale-110 group-hover:text-white group-hover:ring-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7C66] ${theme.background} ${theme.accent} ${theme.hoverBackground} ${theme.ring}`}
                          >
                            <span className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/25 via-transparent to-transparent" />
                            <Icon className="relative h-8 w-8" strokeWidth={2.25} />
                          </button>

                          <div className="flex flex-col items-end gap-2">
                            {reason.featured ? (
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C9A227]/14 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.14em] text-[#A98714] dark:text-[#EED47F]">
                                <Sparkles className="h-3.5 w-3.5" />
                                Featured
                              </span>
                            ) : null}
                            {selected ? (
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0E7C66]/12 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.14em] text-[#0E7C66] dark:text-emerald-300">
                                <BadgeCheck className="h-3.5 w-3.5" />
                                Selected
                              </span>
                            ) : null}
                          </div>
                        </div>

                        <p
                          className={`relative mt-7 text-[10px] font-black uppercase tracking-[0.18em] ${theme.accent}`}
                        >
                          {reason.category}
                        </p>

                        <h3 className="relative mt-2.5 text-2xl font-black leading-tight tracking-tight text-[var(--fg)] transition duration-300 group-hover:text-[#0E7C66] dark:group-hover:text-emerald-300">
                          {reason.title}
                        </h3>

                        <p
                          className={`relative mt-4 flex-1 whitespace-pre-line text-sm font-medium leading-7 text-[var(--fg-muted)] sm:text-[15px] sm:leading-8 ${
                            isLongDescription && !expanded
                              ? "line-clamp-5"
                              : ""
                          }`}
                        >
                          {reason.description}
                        </p>

                        {reason.points.length > 0 ? (
                          <ul className="relative mt-6 grid gap-2.5">
                            {reason.points.slice(0, expanded ? undefined : 3).map((point) => (
                              <li
                                key={point}
                                className="flex items-start gap-2.5 text-sm font-semibold leading-relaxed text-[var(--fg-muted)]"
                              >
                                <span
                                  className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ${theme.background} ${theme.accent}`}
                                >
                                  <Check className="h-3.5 w-3.5" strokeWidth={3} />
                                </span>
                                {point}
                              </li>
                            ))}
                          </ul>
                        ) : null}

                        {reason.metric ? (
                          <div className="relative mt-7 flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--bg)]/65 px-4 py-3.5">
                            <Trophy className={`h-6 w-6 shrink-0 ${theme.accent}`} />
                            <div className="min-w-0">
                              <p className="truncate text-lg font-black tracking-tight text-[var(--fg)]">
                                {reason.metric}
                              </p>
                              <p className="truncate text-[10px] font-black uppercase tracking-[0.14em] text-[var(--fg-muted)]">
                                {reason.metricLabel || "School Highlight"}
                              </p>
                            </div>
                          </div>
                        ) : null}

                        <div className="relative mt-7 flex flex-wrap items-center gap-2 border-t border-[var(--border)] pt-6">
                          <button
                            type="button"
                            onClick={() => setSelectedId(reason.id)}
                            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0E7C66] to-[#0A4D5C] px-4 py-3.5 text-sm font-black text-white shadow-lg shadow-[#0E7C66]/22 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7C66] focus-visible:ring-offset-2"
                          >
                            <ShieldCheck className="h-4 w-4" />
                            Feature Pillar
                          </button>

                          {reason.href ? (
                            <Link
                              href={reason.href}
                              aria-label={`${reason.linkLabel}: ${reason.title}`}
                              title={reason.linkLabel}
                              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg)]/80 text-[var(--fg-muted)] transition duration-300 hover:-translate-y-0.5 hover:border-[#C9A227]/55 hover:text-[#A98714] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A227]"
                            >
                              <ArrowRight className="h-5 w-5" />
                            </Link>
                          ) : null}

                          <button
                            type="button"
                            onClick={() => copyReason(reason)}
                            aria-label={`Copy ${reason.title}`}
                            title="Copy highlight"
                            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg)]/80 text-[var(--fg-muted)] transition duration-300 hover:-translate-y-0.5 hover:border-[#0E7C66]/50 hover:text-[#0E7C66] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7C66]"
                          >
                            {copiedId === reason.id ? (
                              <Check className="h-5 w-5 text-[#0E7C66]" />
                            ) : (
                              <Copy className="h-5 w-5" />
                            )}
                          </button>
                        </div>

                        {(isLongDescription || reason.points.length > 3) && (
                          <button
                            type="button"
                            onClick={() => toggleExpanded(reason.id)}
                            aria-expanded={expanded}
                            className={`relative mt-4 inline-flex w-fit items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-black uppercase tracking-[0.12em] transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7C66] ${theme.background} ${theme.accent}`}
                          >
                            {expanded ? "Show Less" : "Read More"}
                            <ChevronDown
                              className={`h-4 w-4 transition-transform duration-300 ${
                                expanded ? "rotate-180" : ""
                              }`}
                            />
                          </button>
                        )}

                        <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-1 overflow-hidden">
                          <div
                            className={`h-full bg-gradient-to-r transition-all duration-700 ${theme.gradient} ${
                              selected ? "w-full" : "w-0 group-hover:w-full"
                            }`}
                          />
                        </div>
                      </div>
                    </motion.article>
                  );
                })}
              </AnimatePresence>
            </motion.div>

            {/* Load more / show fewer */}
            {filteredReasons.length > visibleReasons.length ? (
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
                  <ShieldCheck className="h-5 w-5 transition-transform group-hover:scale-110" />
                  Load More Trust Pillars
                  <ChevronDown className="h-4 w-4 transition-transform group-hover:translate-y-0.5" />
                </button>
                <p className="mt-3 text-sm font-semibold text-[var(--fg-muted)]">
                  {filteredReasons.length - visibleReasons.length} more
                  reasons available
                </p>
              </div>
            ) : initialVisible > 0 &&
              filteredReasons.length > initialVisible &&
              visibleReasons.length > initialVisible ? (
              <div className="mt-12 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount(initialVisible)}
                  className="inline-flex items-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--card)]/75 px-7 py-4 text-sm font-black text-[var(--fg)] transition duration-300 hover:-translate-y-0.5 hover:border-[#C9A227]/55 hover:text-[#A98714] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A227]"
                >
                  <ChevronDown className="h-4 w-4 rotate-180" />
                  Show Fewer Pillars
                </button>
              </div>
            ) : null}
          </>
        )}

        {/* Trust values */}
        {showValues ? (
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
                <ShieldCheck className="h-8 w-8" />
              </span>
              <div>
                <p className="text-lg font-black tracking-tight sm:text-xl">
                  {SCHOOL.name}
                </p>
                <p className="mt-1 max-w-2xl text-sm font-medium leading-relaxed text-white/65">
                  The only secondary school run by the Netrokona District
                  Administration, committed to knowledge, discipline and
                  service since 2016.
                </p>
                <p className="mt-2 inline-flex items-center gap-2 text-xs font-bold text-white/55">
                  <Landmark className="h-4 w-4 text-[#EED47F]" />
                  EIIN {SCHOOL.eiin} · {SCHOOL.students} Students ·{" "}
                  {SCHOOL.teachers} Teachers · Classes 6–10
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
                href={aboutHref}
                className="group inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-6 py-3.5 text-sm font-black text-white backdrop-blur-xl transition duration-300 hover:-translate-y-0.5 hover:border-[#C9A227]/50 hover:text-[#EED47F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A227]"
              >
                <BookOpen className="h-4 w-4 transition-transform group-hover:-rotate-3 group-hover:scale-110" />
                About the School
              </Link>

              <Link
                href={contactHref}
                className="group inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-6 py-3.5 text-sm font-black text-white backdrop-blur-xl transition duration-300 hover:-translate-y-0.5 hover:border-emerald-300/50 hover:text-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
              >
                <HeartHandshake className="h-4 w-4 transition-transform group-hover:-rotate-3 group-hover:scale-110" />
                Contact Us
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export default TrustSection;
