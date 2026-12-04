"use client";

/* Aurum Prime X component layer — premium navy, emerald, gold and cream design. */

/* ============================================================================
 * NETROKONA COLLECTORATE SCHOOL — PREMIUM SCHOOL STATISTICS
 * ----------------------------------------------------------------------------
 * Institution : Netrokona Collectorate School (EIIN 138346 · Established 2016)
 * Identity    : The only secondary school run by the Netrokona District
 *               Administration
 * Motto       : Knowledge · Discipline · Service
 * Language    : 100% English
 * Design      : Aurum Prime X — deep navy, emerald, antique gold and warm cream
 * Motion      : Animated counters, selectable metric cards, detail transitions,
 *               progress illumination, replay controls and reduced-motion mode
 *
 * Existing usage remains valid:
 *   <Stats />
 *
 * Optional server data is also supported:
 *   <Stats data={stats} />
 * ========================================================================== */

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BadgeCheck,
  BarChart3,
  BookOpen,
  Building2,
  CalendarDays,
  GraduationCap,
  Landmark,
  Layers3,
  MapPinned,
  Play,
  RotateCcw,
  School,
  ShieldCheck,
  Sparkles,
  Trees,
  TrendingUp,
  Trophy,
  Users,
  type LucideIcon,
} from "lucide-react";
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
} from "framer-motion";

/* ============================================================================
 * TYPES
 * ========================================================================== */

export interface SchoolStatsData {
  students?: number;
  teachers?: number;
  classrooms?: number;
  landDecimals?: number;
  playgroundDecimals?: number;
  floorSpaceSqFt?: number;
  years?: number;
  established?: number | string;
  [key: string]: unknown;
}

export interface StatsProps {
  data?: SchoolStatsData | null;
  className?: string;
  admissionsHref?: string;
  aboutHref?: string;
  showCampusMetrics?: boolean;
  showDetailPanel?: boolean;
  showInsights?: boolean;
}

type StatCategory = "community" | "academic" | "campus" | "legacy";

interface StatItem {
  id: string;
  label: string;
  shortLabel: string;
  value: number;
  suffix: string;
  decimals: number;
  description: string;
  detail: string;
  category: StatCategory;
  icon: LucideIcon;
  accent: string;
  iconBackground: string;
  hoverBackground: string;
  ring: string;
  gradient: string;
  orb: string;
  glow: string;
  borderHover: string;
}

interface InsightItem {
  label: string;
  value: string;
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
  established: 2016,
  motto: "Knowledge · Discipline · Service",
} as const;

const DEFAULT_STATS: Required<
  Pick<
    SchoolStatsData,
    | "students"
    | "teachers"
    | "classrooms"
    | "landDecimals"
    | "playgroundDecimals"
    | "floorSpaceSqFt"
  >
> = {
  students: 600,
  teachers: 19,
  classrooms: 14,
  landDecimals: 84.5,
  playgroundDecimals: 40.5,
  floorSpaceSqFt: 15000,
};

const CATEGORY_LABELS: Record<StatCategory, string> = {
  community: "School Community",
  academic: "Academic Life",
  campus: "Campus & Facilities",
  legacy: "Legacy & Trust",
};

/* ============================================================================
 * HELPERS
 * ========================================================================== */

function safeNumber(value: unknown, fallback: number): number {
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : fallback;
}

function formatNumber(value: number, decimals = 0): string {
  return value.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

function yearsSinceEstablishment(
  data?: SchoolStatsData | null,
): number {
  const suppliedYears = safeNumber(data?.years, 0);
  if (suppliedYears > 0) return Math.floor(suppliedYears);

  const established = safeNumber(data?.established, SCHOOL.established);
  return Math.max(1, new Date().getFullYear() - established);
}

/* ============================================================================
 * ANIMATED COUNTER
 * ========================================================================== */

function Counter({
  value,
  suffix = "",
  decimals = 0,
  duration = 2100,
  replayKey = 0,
}: {
  value: number;
  suffix?: string;
  decimals?: number;
  duration?: number;
  replayKey?: number;
}) {
  const reduceMotion = useReducedMotion();
  const [displayValue, setDisplayValue] = useState(
    reduceMotion ? value : 0,
  );
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, {
    once: false,
    margin: "-40px",
  });

  useEffect(() => {
    if (reduceMotion) {
      setDisplayValue(value);
      return;
    }

    if (!inView) return;

    let animationFrame = 0;
    const start = performance.now();

    const tick = (time: number) => {
      const progress = Math.min(1, (time - start) / duration);
      const easedProgress = 1 - Math.pow(1 - progress, 4);
      setDisplayValue(value * easedProgress);

      if (progress < 1) {
        animationFrame = requestAnimationFrame(tick);
      } else {
        setDisplayValue(value);
      }
    };

    setDisplayValue(0);
    animationFrame = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(animationFrame);
  }, [duration, inView, reduceMotion, replayKey, value]);

  return (
    <span ref={ref} className="tabular-nums">
      {formatNumber(displayValue, decimals)}
      {suffix}
    </span>
  );
}

/* ============================================================================
 * MAIN STATISTICS SECTION
 * ========================================================================== */

export function Stats({
  data,
  className = "",
  admissionsHref = "/admissions",
  aboutHref = "/about",
  showCampusMetrics = true,
  showDetailPanel = true,
  showInsights = true,
}: StatsProps) {
  const reduceMotion = useReducedMotion();
  const [selectedId, setSelectedId] = useState("students");
  const [replayKey, setReplayKey] = useState(0);

  const students = safeNumber(data?.students, DEFAULT_STATS.students);
  const teachers = safeNumber(data?.teachers, DEFAULT_STATS.teachers);
  const classrooms = safeNumber(
    data?.classrooms,
    DEFAULT_STATS.classrooms,
  );
  const landDecimals = safeNumber(
    data?.landDecimals,
    DEFAULT_STATS.landDecimals,
  );
  const playgroundDecimals = safeNumber(
    data?.playgroundDecimals,
    DEFAULT_STATS.playgroundDecimals,
  );
  const floorSpaceSqFt = safeNumber(
    data?.floorSpaceSqFt,
    DEFAULT_STATS.floorSpaceSqFt,
  );
  const years = yearsSinceEstablishment(data);

  const primaryStats: StatItem[] = useMemo(
    () => [
      {
        id: "students",
        label: "Total Students",
        shortLabel: "Students",
        value: students,
        suffix: "+",
        decimals: 0,
        description:
          "A vibrant secondary-school community learning across Classes 6 to 10.",
        detail:
          "More than six hundred learners grow together through academic study, clubs, cultural programmes, sports and character development.",
        category: "community",
        icon: Users,
        accent: "text-blue-600 dark:text-blue-300",
        iconBackground: "bg-blue-500/10 text-blue-600 dark:text-blue-300",
        hoverBackground: "group-hover:bg-blue-600",
        ring: "ring-blue-500/20",
        gradient: "from-blue-600 via-sky-500 to-cyan-400",
        orb: "bg-blue-500",
        glow: "from-blue-500/20",
        borderHover: "hover:border-blue-500/45",
      },
      {
        id: "teachers",
        label: "Dedicated Teachers",
        shortLabel: "Teachers",
        value: teachers,
        suffix: "",
        decimals: 0,
        description:
          "Committed educators guiding students with knowledge, care and discipline.",
        detail:
          "Nineteen teachers support classroom learning, mentoring, assessment, clubs and the wider development of every student.",
        category: "academic",
        icon: GraduationCap,
        accent: "text-[#A98714] dark:text-[#EED47F]",
        iconBackground:
          "bg-[#C9A227]/12 text-[#A98714] dark:text-[#EED47F]",
        hoverBackground: "group-hover:bg-[#C9A227]",
        ring: "ring-[#C9A227]/25",
        gradient: "from-[#A98714] via-[#C9A227] to-amber-400",
        orb: "bg-[#C9A227]",
        glow: "from-[#C9A227]/22",
        borderHover: "hover:border-[#C9A227]/55",
      },
      {
        id: "classrooms",
        label: "Classrooms",
        shortLabel: "Classrooms",
        value: classrooms,
        suffix: "",
        decimals: 0,
        description:
          "Fourteen learning spaces serving the school's secondary classes.",
        detail:
          "The campus provides fourteen classrooms within 15,000 square feet of floor space for structured, focused learning.",
        category: "campus",
        icon: School,
        accent: "text-[#0E7C66] dark:text-emerald-300",
        iconBackground:
          "bg-[#0E7C66]/10 text-[#0E7C66] dark:text-emerald-300",
        hoverBackground: "group-hover:bg-[#0E7C66]",
        ring: "ring-[#0E7C66]/20",
        gradient: "from-[#0E7C66] via-emerald-500 to-teal-400",
        orb: "bg-[#0E7C66]",
        glow: "from-[#0E7C66]/20",
        borderHover: "hover:border-[#0E7C66]/45",
      },
      {
        id: "years",
        label: "Years of Excellence",
        shortLabel: "Years",
        value: years,
        suffix: "",
        decimals: 0,
        description:
          "Serving Netrokona since 2016 under district administration leadership.",
        detail:
          "Established in 2016, the school continues to build its legacy as the only secondary school run by the Netrokona District Administration.",
        category: "legacy",
        icon: Award,
        accent: "text-violet-600 dark:text-violet-300",
        iconBackground:
          "bg-violet-500/10 text-violet-600 dark:text-violet-300",
        hoverBackground: "group-hover:bg-violet-600",
        ring: "ring-violet-500/20",
        gradient: "from-violet-600 via-purple-500 to-fuchsia-400",
        orb: "bg-violet-500",
        glow: "from-violet-500/20",
        borderHover: "hover:border-violet-500/45",
      },
    ],
    [classrooms, students, teachers, years],
  );

  const campusStats: StatItem[] = useMemo(
    () => [
      {
        id: "land",
        label: "Total Campus Land",
        shortLabel: "Campus Land",
        value: landDecimals,
        suffix: "",
        decimals: 1,
        description: "Decimals of land forming the complete school campus.",
        detail:
          "The 84.5-decimal campus brings together classrooms, open space and facilities in the Old Collectorate premises.",
        category: "campus",
        icon: MapPinned,
        accent: "text-emerald-600 dark:text-emerald-300",
        iconBackground:
          "bg-emerald-500/10 text-emerald-600 dark:text-emerald-300",
        hoverBackground: "group-hover:bg-emerald-600",
        ring: "ring-emerald-500/20",
        gradient: "from-emerald-600 via-teal-500 to-cyan-400",
        orb: "bg-emerald-500",
        glow: "from-emerald-500/20",
        borderHover: "hover:border-emerald-500/45",
      },
      {
        id: "playground",
        label: "Playground Area",
        shortLabel: "Playground",
        value: playgroundDecimals,
        suffix: "",
        decimals: 1,
        description:
          "Decimals dedicated to play, sport and outdoor school life.",
        detail:
          "A 40.5-decimal playground gives students generous room for sport, assembly, recreation and outdoor activities.",
        category: "campus",
        icon: Trees,
        accent: "text-lime-600 dark:text-lime-300",
        iconBackground: "bg-lime-500/10 text-lime-600 dark:text-lime-300",
        hoverBackground: "group-hover:bg-lime-600",
        ring: "ring-lime-500/20",
        gradient: "from-lime-600 via-emerald-500 to-teal-400",
        orb: "bg-lime-500",
        glow: "from-lime-500/20",
        borderHover: "hover:border-lime-500/45",
      },
      {
        id: "floor-space",
        label: "Floor Space",
        shortLabel: "Floor Space",
        value: floorSpaceSqFt,
        suffix: "",
        decimals: 0,
        description:
          "Square feet of built learning and administrative space.",
        detail:
          "Approximately 15,000 square feet of floor space supports classrooms and the daily operation of the school.",
        category: "campus",
        icon: Building2,
        accent: "text-cyan-600 dark:text-cyan-300",
        iconBackground: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-300",
        hoverBackground: "group-hover:bg-cyan-600",
        ring: "ring-cyan-500/20",
        gradient: "from-cyan-600 via-sky-500 to-blue-400",
        orb: "bg-cyan-500",
        glow: "from-cyan-500/20",
        borderHover: "hover:border-cyan-500/45",
      },
      {
        id: "grade-levels",
        label: "Grade Levels",
        shortLabel: "Classes 6–10",
        value: 5,
        suffix: "",
        decimals: 0,
        description:
          "Five secondary grade levels, from Class 6 through Class 10.",
        detail:
          "Students progress through five formative secondary years, preparing for public examinations and future study.",
        category: "academic",
        icon: Layers3,
        accent: "text-rose-600 dark:text-rose-300",
        iconBackground: "bg-rose-500/10 text-rose-600 dark:text-rose-300",
        hoverBackground: "group-hover:bg-rose-600",
        ring: "ring-rose-500/20",
        gradient: "from-rose-600 via-pink-500 to-orange-400",
        orb: "bg-rose-500",
        glow: "from-rose-500/20",
        borderHover: "hover:border-rose-500/45",
      },
    ],
    [floorSpaceSqFt, landDecimals, playgroundDecimals],
  );

  const allStats = useMemo(
    () => [...primaryStats, ...campusStats],
    [campusStats, primaryStats],
  );

  const selectedStat =
    allStats.find((stat) => stat.id === selectedId) || primaryStats[0];
  const SelectedIcon = selectedStat.icon;

  const insights: InsightItem[] = useMemo(() => {
    const studentTeacherRatio =
      teachers > 0 ? students / teachers : 0;
    const playgroundShare =
      landDecimals > 0
        ? (playgroundDecimals / landDecimals) * 100
        : 0;
    const averageClassSize =
      classrooms > 0 ? students / classrooms : 0;

    return [
      {
        label: "Students per Teacher",
        value: `≈ ${formatNumber(studentTeacherRatio, 1)} : 1`,
        description:
          "Calculated from 600 students and 19 teachers.",
        icon: Users,
        accent: "text-blue-600 dark:text-blue-300",
        background: "bg-blue-500/10",
      },
      {
        label: "Playground Share",
        value: `${formatNumber(playgroundShare, 1)}%`,
        description:
          "Share of total campus land dedicated to the playground.",
        icon: Trees,
        accent: "text-emerald-600 dark:text-emerald-300",
        background: "bg-emerald-500/10",
      },
      {
        label: "Students per Classroom",
        value: `≈ ${formatNumber(averageClassSize, 1)}`,
        description:
          "Average based on 600 students across 14 classrooms.",
        icon: School,
        accent: "text-[#A98714] dark:text-[#EED47F]",
        background: "bg-[#C9A227]/12",
      },
      {
        label: "Institutional Identity",
        value: `EIIN ${SCHOOL.eiin}`,
        description:
          "Officially identified secondary school established in 2016.",
        icon: BadgeCheck,
        accent: "text-violet-600 dark:text-violet-300",
        background: "bg-violet-500/10",
      },
    ];
  }, [
    classrooms,
    landDecimals,
    playgroundDecimals,
    students,
    teachers,
  ]);

  const renderStatCard = (stat: StatItem, index: number) => {
    const Icon = stat.icon;
    const selected = selectedId === stat.id;

    return (
      <motion.button
        key={stat.id}
        type="button"
        onClick={() => setSelectedId(stat.id)}
        aria-pressed={selected}
        initial={reduceMotion ? false : { opacity: 0, y: 34 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-50px" }}
        transition={{
          delay: index * 0.08,
          duration: 0.65,
          ease: EASE,
        }}
        className="group relative text-left outline-none focus-visible:ring-2 focus-visible:ring-[#0E7C66] focus-visible:ring-offset-2"
      >
        <span
          className={`pointer-events-none absolute -inset-1 rounded-[2.15rem] bg-gradient-to-br ${stat.glow} via-transparent to-transparent blur-md transition duration-500 ${
            selected ? "opacity-100" : "opacity-0 group-hover:opacity-100"
          }`}
          aria-hidden="true"
        />

        <span
          className={`relative flex h-full min-h-[17rem] flex-col overflow-hidden rounded-[2rem] border bg-[var(--card)]/75 p-6 shadow-lg shadow-black/[0.035] ring-1 ring-inset ring-white/[0.04] backdrop-blur-xl transition duration-500 group-hover:-translate-y-1.5 group-hover:shadow-2xl group-hover:shadow-black/[0.08] sm:p-7 ${stat.borderHover} ${
            selected
              ? "border-[#C9A227]/60 shadow-[#C9A227]/10"
              : "border-[var(--border)]"
          }`}
        >
          <span className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent" />
          <span
            className={`pointer-events-none absolute -right-14 -top-14 h-36 w-36 rounded-full opacity-[0.14] blur-3xl transition duration-700 group-hover:scale-150 group-hover:opacity-[0.28] ${stat.orb}`}
          />
          <span className="pointer-events-none absolute right-5 top-3 select-none text-6xl font-black leading-none tracking-tighter text-[var(--fg)]/[0.03] transition duration-500 group-hover:text-[var(--fg)]/[0.055]">
            {String(index + 1).padStart(2, "0")}
          </span>

          {selected ? (
            <span className="absolute right-5 top-5 flex h-7 w-7 items-center justify-center rounded-full bg-[#C9A227] text-[#0A1628] shadow-lg shadow-[#C9A227]/30">
              <BadgeCheck className="h-4 w-4" strokeWidth={2.6} />
            </span>
          ) : null}

          <span
            className={`relative mb-6 inline-flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl ring-1 transition duration-500 group-hover:-rotate-3 group-hover:scale-110 group-hover:text-white group-hover:ring-0 ${stat.iconBackground} ${stat.hoverBackground} ${stat.ring}`}
          >
            <span className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/25 via-transparent to-transparent" />
            <Icon className="relative h-7 w-7" strokeWidth={2.35} />
          </span>

          <span className="relative block text-[11px] font-black uppercase tracking-[0.18em] text-[var(--fg-muted)]">
            {CATEGORY_LABELS[stat.category]}
          </span>

          <span
            className={`relative mt-2 block text-4xl font-black tracking-[-0.04em] text-[var(--fg)] transition duration-300 sm:text-5xl ${stat.accent}`}
          >
            <Counter
              value={stat.value}
              suffix={stat.suffix}
              decimals={stat.decimals}
              replayKey={replayKey}
            />
          </span>

          <span className="relative mt-2 block text-sm font-black uppercase tracking-[0.15em] text-[var(--fg)]">
            {stat.label}
          </span>

          <span className="relative mt-3 block text-sm font-medium leading-6 text-[var(--fg-muted)]">
            {stat.description}
          </span>

          <span className="relative mt-auto block pt-6">
            <span className="block h-1.5 overflow-hidden rounded-full bg-[var(--bg-soft)]">
              <motion.span
                initial={reduceMotion ? false : { scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={{
                  duration: 1.05,
                  delay: 0.25 + index * 0.1,
                  ease: EASE,
                }}
                className={`block h-full origin-left rounded-full bg-gradient-to-r ${stat.gradient}`}
              />
            </span>
          </span>
        </span>
      </motion.button>
    );
  };

  return (
    <section
      className={`relative overflow-hidden border-y border-[var(--border)] bg-[var(--bg)] py-24 lg:py-32 ${className}`}
      aria-labelledby="stats-title"
    >
      {/* Ambient premium background */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#C9A227]/55 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#0E7C66]/45 to-transparent" />
        <div className="absolute right-1/4 top-0 h-[34rem] w-[34rem] -translate-y-1/2 rounded-full bg-[#0E7C66]/[0.08] blur-[125px]" />
        <div className="absolute bottom-0 left-1/4 h-[30rem] w-[30rem] translate-y-1/2 rounded-full bg-[#C9A227]/[0.09] blur-[125px]" />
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
            <BarChart3 className="h-4 w-4 text-[#0E7C66]" strokeWidth={2.5} />
            <span className="text-[11px] font-black uppercase tracking-[0.24em] text-[var(--fg-muted)]">
              By the Numbers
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
            id="stats-title"
            initial={reduceMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.68, delay: 0.1, ease: EASE }}
            className="font-display text-4xl font-black leading-[1.05] tracking-[-0.04em] text-[var(--fg)] sm:text-5xl lg:text-6xl"
          >
            Trusted by the{" "}
            <span className="gradient-text bg-gradient-to-r from-[#0E7C66] via-[#12947A] to-[#C9A227] bg-clip-text text-transparent">
              Community
            </span>
          </motion.h2>

          <motion.p
            initial={reduceMotion ? false : { opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65, delay: 0.18, ease: EASE }}
            className="mx-auto mt-6 max-w-2xl text-base font-medium leading-relaxed text-[var(--fg-muted)] sm:text-lg"
          >
            Since 2016, {SCHOOL.name} has grown as a district-led centre of
            learning, discipline and service for students across Classes 6
            to 10.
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

            {!reduceMotion ? (
              <button
                type="button"
                onClick={() => setReplayKey((value) => value + 1)}
                className="inline-flex items-center gap-2 rounded-full border border-[#0E7C66]/25 bg-[#0E7C66]/[0.07] px-4 py-2 text-[11px] font-black uppercase tracking-[0.13em] text-[#0E7C66] transition hover:-translate-y-0.5 hover:bg-[#0E7C66]/12 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7C66] dark:text-emerald-300"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Replay Counters
              </button>
            ) : null}
          </motion.div>
        </div>

        {/* Primary statistics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {primaryStats.map((stat, index) =>
            renderStatCard(stat, index),
          )}
        </div>

        {/* Selected statistic detail */}
        {showDetailPanel ? (
          <div className="mt-8">
            <AnimatePresence mode="wait" initial={false}>
              <motion.article
                key={selectedStat.id}
                initial={
                  reduceMotion ? false : { opacity: 0, y: 28, scale: 0.985 }
                }
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={
                  reduceMotion
                    ? undefined
                    : { opacity: 0, y: -16, scale: 0.99 }
                }
                transition={{ duration: 0.52, ease: EASE }}
                className="relative overflow-hidden rounded-[2.25rem] border border-[var(--border)] bg-[var(--card)]/80 shadow-2xl shadow-black/[0.06] backdrop-blur-2xl"
                aria-live="polite"
              >
                <div className="pointer-events-none absolute inset-0" aria-hidden="true">
                  <div
                    className={`absolute -right-24 -top-24 h-72 w-72 rounded-full opacity-20 blur-[90px] ${selectedStat.orb}`}
                  />
                  <div className="absolute -bottom-28 -left-20 h-64 w-64 rounded-full bg-[#C9A227]/14 blur-[85px]" />
                  <div
                    className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${selectedStat.gradient}`}
                  />
                  <div className="absolute right-8 top-6 hidden select-none text-[8rem] font-black leading-none tracking-tighter text-[var(--fg)]/[0.035] lg:block">
                    {formatNumber(selectedStat.value, selectedStat.decimals)}
                  </div>
                </div>

                <div className="relative grid gap-8 p-7 sm:p-10 lg:grid-cols-[auto_1fr_auto] lg:items-center lg:p-12">
                  <motion.div
                    initial={
                      reduceMotion
                        ? false
                        : { opacity: 0, rotate: -8, scale: 0.82 }
                    }
                    animate={{ opacity: 1, rotate: 0, scale: 1 }}
                    transition={{ duration: 0.58, delay: 0.08, ease: EASE }}
                    className={`relative grid h-24 w-24 shrink-0 place-items-center overflow-hidden rounded-[2rem] shadow-2xl ring-1 sm:h-28 sm:w-28 ${selectedStat.iconBackground} ${selectedStat.ring}`}
                  >
                    <span className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/30 via-transparent to-transparent" />
                    <SelectedIcon
                      className="relative h-12 w-12 sm:h-14 sm:w-14"
                      strokeWidth={2.1}
                    />
                  </motion.div>

                  <div className="min-w-0">
                    <div className="mb-4 flex flex-wrap items-center gap-2.5">
                      <span
                        className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[11px] font-black uppercase tracking-[0.15em] ${selectedStat.iconBackground}`}
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        {CATEGORY_LABELS[selectedStat.category]}
                      </span>
                      <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg)]/70 px-3.5 py-1.5 text-[11px] font-black uppercase tracking-[0.15em] text-[var(--fg-muted)]">
                        <Landmark className="h-3.5 w-3.5 text-[#0E7C66]" />
                        {SCHOOL.shortName}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
                      <p
                        className={`text-5xl font-black tracking-[-0.045em] sm:text-6xl ${selectedStat.accent}`}
                      >
                        <Counter
                          value={selectedStat.value}
                          suffix={selectedStat.suffix}
                          decimals={selectedStat.decimals}
                          replayKey={replayKey}
                        />
                      </p>
                      <h3 className="text-2xl font-black tracking-tight text-[var(--fg)] sm:text-3xl">
                        {selectedStat.label}
                      </h3>
                    </div>

                    <p className="mt-5 max-w-3xl text-base font-medium leading-8 text-[var(--fg-muted)] sm:text-lg sm:leading-9">
                      {selectedStat.detail}
                    </p>
                  </div>

                  <div className="flex flex-row gap-2 lg:flex-col">
                    {allStats.map((stat) => {
                      const Icon = stat.icon;
                      const active = stat.id === selectedStat.id;

                      return (
                        <button
                          key={stat.id}
                          type="button"
                          onClick={() => setSelectedId(stat.id)}
                          aria-label={`View ${stat.label}`}
                          aria-pressed={active}
                          title={stat.label}
                          className={`flex h-10 w-10 items-center justify-center rounded-xl border transition duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7C66] ${
                            active
                              ? "scale-110 border-[#C9A227]/60 bg-[#0A1628] text-[#EED47F] shadow-xl shadow-[#0A1628]/25"
                              : "border-[var(--border)] bg-[var(--bg)]/70 text-[var(--fg-muted)] hover:-translate-y-0.5 hover:border-[#0E7C66]/45 hover:text-[#0E7C66]"
                          }`}
                        >
                          <Icon className="h-5 w-5" strokeWidth={2.3} />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </motion.article>
            </AnimatePresence>
          </div>
        ) : null}

        {/* Campus metrics */}
        {showCampusMetrics ? (
          <div className="mt-14 lg:mt-16">
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.65, ease: EASE }}
              className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end"
            >
              <div>
                <p className="mb-3 flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.24em] text-[#A98714] dark:text-[#EED47F]">
                  <MapPinned className="h-4 w-4" />
                  Campus at a Glance
                </p>
                <h3 className="text-3xl font-black tracking-[-0.035em] text-[var(--fg)] sm:text-4xl">
                  Space to Learn, Play and Grow
                </h3>
              </div>
              <p className="max-w-md text-sm font-medium leading-7 text-[var(--fg-muted)] sm:text-base">
                A generous campus in the Old Collectorate premises, designed
                around learning, recreation and school community life.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
              {campusStats.map((stat, index) =>
                renderStatCard(stat, index + primaryStats.length),
              )}
            </div>
          </div>
        ) : null}

        {/* Derived insights */}
        {showInsights ? (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {insights.map((insight, index) => {
              const Icon = insight.icon;

              return (
                <motion.article
                  key={insight.label}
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
                  <div className="pointer-events-none absolute -right-14 -top-14 h-36 w-36 rounded-full bg-[#0E7C66]/10 blur-[55px] opacity-0 transition duration-500 group-hover:opacity-100" />

                  <div
                    className={`relative mb-5 flex h-14 w-14 items-center justify-center rounded-2xl p-3 ${insight.background} ${insight.accent} transition duration-500 group-hover:-rotate-3 group-hover:scale-110`}
                  >
                    <Icon className="h-7 w-7" strokeWidth={2.25} />
                  </div>

                  <p className="relative text-2xl font-black tracking-tight text-[var(--fg)] sm:text-3xl">
                    {insight.value}
                  </p>
                  <h3 className="relative mt-2 text-sm font-black uppercase tracking-[0.14em] text-[var(--fg)]">
                    {insight.label}
                  </h3>
                  <p className="relative mt-2.5 text-sm font-medium leading-7 text-[var(--fg-muted)]">
                    {insight.description}
                  </p>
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
                <Trophy className="h-8 w-8" />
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
                  <CalendarDays className="h-4 w-4 text-[#EED47F]" />
                  EIIN {SCHOOL.eiin} · Classes 6–10 · Netrokona Sadar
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
            </div>
          </div>

          <div className="relative mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-white/10 pt-5 text-[11px] font-black uppercase tracking-[0.16em] text-white/50 lg:justify-between">
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-300" />
              District-Led Governance
            </span>
            <span className="inline-flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-[#EED47F]" />
              Growing Since 2016
            </span>
            <span className="inline-flex items-center gap-2">
              <Play className="h-4 w-4 text-emerald-300" fill="currentColor" />
              {SCHOOL.motto}
            </span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export default Stats;
