"use client";

/* Aurum Prime X component layer — premium navy, emerald, gold and cream design. */

/* ============================================================================
 * NETROKONA COLLECTORATE SCHOOL — PREMIUM TEACHERS SECTION
 * ----------------------------------------------------------------------------
 * Institution : Netrokona Collectorate School (EIIN 138346 · Established 2016)
 * Identity    : The only secondary school run by the Netrokona District
 *               Administration
 * Motto       : Knowledge · Discipline · Service
 * Language    : 100% English
 * Design      : Aurum Prime X — deep navy, emerald, antique gold and warm cream
 * Motion      : Search, role and subject filters, sorting, grid/list layouts,
 *               quick-view profiles, copy actions and premium card animation
 *
 * Existing usage remains valid:
 *   <TeachersSection teachers={teachers} />
 * ========================================================================== */

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Award,
  BadgeCheck,
  BookOpen,
  BriefcaseBusiness,
  Check,
  ChevronDown,
  Copy,
  Crown,
  Eye,
  Facebook,
  GraduationCap,
  Grid2X2,
  HeartHandshake,
  Landmark,
  LayoutList,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Trophy,
  UserRoundSearch,
  UserX,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

/* ============================================================================
 * TYPES
 * ========================================================================== */

export type TeacherRole = "principal" | "vice-principal" | "teacher" | string;

export interface Teacher {
  _id?: string;
  id?: string;
  name?: string;
  role?: TeacherRole;
  designation?: string;
  subject?: string;
  image?: string | null;
  bio?: string;
  message?: string;
  email?: string;
  phone?: string;
  qualification?: string;
  experience?: string;
  facebook?: string;
  address?: string;
  order?: number;
  [key: string]: unknown;
}

export interface TeachersSectionProps {
  teachers?: Teacher[] | null;
  className?: string;
  teachersHref?: string;
  contactHref?: string;
  initialVisible?: number;
  showControls?: boolean;
  showStats?: boolean;
  showValues?: boolean;
}

type RoleFilter = "all" | "leadership" | "principal" | "vice-principal" | "teacher";
type SortMode = "recommended" | "name" | "subject" | "role";
type ViewMode = "grid" | "list";

interface FacultyValue {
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
  officialTeachers: 19,
  students: "600+",
} as const;

const ROLE_FILTERS: Array<{ value: RoleFilter; label: string }> = [
  { value: "all", label: "All Faculty" },
  { value: "leadership", label: "Leadership" },
  { value: "principal", label: "Principal" },
  { value: "vice-principal", label: "Vice Principal" },
  { value: "teacher", label: "Teachers" },
];

const FACULTY_VALUES: FacultyValue[] = [
  {
    title: "Knowledge",
    description:
      "Deep subject understanding, curiosity and a commitment to lifelong learning.",
    icon: BookOpen,
    accent: "text-[#0E7C66] dark:text-emerald-300",
    background: "bg-[#0E7C66]/10",
  },
  {
    title: "Discipline",
    description:
      "Consistency, respect and responsibility in teaching, mentoring and conduct.",
    icon: ShieldCheck,
    accent: "text-[#A98714] dark:text-[#EED47F]",
    background: "bg-[#C9A227]/12",
  },
  {
    title: "Service",
    description:
      "Compassionate guidance devoted to students, families and the wider community.",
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
  },
  {
    accent: "text-[#A98714] dark:text-[#EED47F]",
    background: "bg-[#C9A227]/12",
    gradient: "from-[#A98714] via-[#C9A227] to-amber-400",
    orb: "bg-[#C9A227]",
    border: "hover:border-[#C9A227]/55",
  },
  {
    accent: "text-blue-600 dark:text-blue-300",
    background: "bg-blue-500/10",
    gradient: "from-blue-600 via-sky-500 to-cyan-400",
    orb: "bg-blue-500",
    border: "hover:border-blue-500/45",
  },
  {
    accent: "text-violet-600 dark:text-violet-300",
    background: "bg-violet-500/10",
    gradient: "from-violet-600 via-purple-500 to-fuchsia-400",
    orb: "bg-violet-500",
    border: "hover:border-violet-500/45",
  },
  {
    accent: "text-rose-600 dark:text-rose-300",
    background: "bg-rose-500/10",
    gradient: "from-rose-600 via-pink-500 to-orange-400",
    orb: "bg-rose-500",
    border: "hover:border-rose-500/45",
  },
] as const;

/* ============================================================================
 * HELPERS
 * ========================================================================== */

function facebookUrl(value?: string | null): string {
  const text = (value || "").trim();
  if (!text) return "";
  if (/^https?:\/\//i.test(text)) return text;
  if (/^(www\.)?facebook\.com\//i.test(text)) return `https://${text}`;
  return `https://www.facebook.com/${text.replace(/^@/, "")}`;
}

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

function getInitials(name?: string): string {
  const parts = cleanText(name)
    .split(/\s+/)
    .filter(Boolean)
    .filter((part) => !/^(md\.?|mohammad|muhammad)$/i.test(part));

  if (parts.length === 0) return "NC";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();

  return `${parts[0].charAt(0)}${parts[parts.length - 1].charAt(0)}`.toUpperCase();
}

function teacherName(teacher: Teacher): string {
  return cleanText(teacher.name) || "Faculty Member";
}

function teacherDesignation(teacher: Teacher): string {
  const designation = cleanText(teacher.designation);
  if (designation) return designation;
  if (teacher.role === "principal") return "Principal";
  if (teacher.role === "vice-principal") return "Vice Principal";
  return "Teacher";
}

function teacherId(teacher: Teacher, fallbackIndex: number): string {
  return String(teacher._id || teacher.id || `teacher-${fallbackIndex}`);
}

function teacherProfileHref(
  teacher: Teacher,
  teachersHref: string,
): string {
  const id = teacher._id || teacher.id;
  return id
    ? `${teachersHref.replace(/\/$/, "")}/${id}`
    : teachersHref;
}

function rolePriority(role?: string): number {
  if (role === "principal") return 0;
  if (role === "vice-principal") return 1;
  if (role === "teacher") return 2;
  return 3;
}

function roleLabel(role?: string): string {
  if (role === "principal") return "Principal";
  if (role === "vice-principal") return "Vice Principal";
  if (role === "teacher") return "Teacher";
  return "Faculty";
}

function excerpt(value: string, maximum = 150): string {
  if (value.length <= maximum) return value;
  return `${value.slice(0, maximum).trimEnd()}…`;
}

/* ============================================================================
 * MAIN TEACHERS SECTION
 * ========================================================================== */

export function TeachersSection({
  teachers,
  className = "",
  teachersHref = "/teachers",
  contactHref = "/contact",
  initialVisible = 0,
  showControls = true,
  showStats = true,
  showValues = true,
}: TeachersSectionProps) {
  const reduceMotion = useReducedMotion();
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [subjectFilter, setSubjectFilter] = useState("all");
  const [sortMode, setSortMode] = useState<SortMode>("recommended");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [visibleCount, setVisibleCount] = useState(
    initialVisible > 0 ? initialVisible : Number.POSITIVE_INFINITY,
  );
  const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(
    null,
  );
  const [copied, setCopied] = useState<string | null>(null);

  const allTeachers = useMemo(
    () => (Array.isArray(teachers) ? teachers.filter(Boolean) : []),
    [teachers],
  );

  const subjects = useMemo(() => {
    const counts = new Map<string, number>();

    allTeachers.forEach((teacher) => {
      const subject = cleanText(teacher.subject);
      if (subject) counts.set(subject, (counts.get(subject) || 0) + 1);
    });

    return Array.from(counts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [allTeachers]);

  const filteredTeachers = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    const filtered = allTeachers.filter((teacher) => {
      const matchesRole =
        roleFilter === "all" ||
        (roleFilter === "leadership" &&
          (teacher.role === "principal" ||
            teacher.role === "vice-principal")) ||
        teacher.role === roleFilter;

      const matchesSubject =
        subjectFilter === "all" ||
        cleanText(teacher.subject) === subjectFilter;

      const searchable = [
        teacher.name,
        teacher.designation,
        teacher.subject,
        teacher.qualification,
        teacher.experience,
        teacher.email,
        teacher.facebook,
        teacher.address,
        teacher.bio,
        roleLabel(teacher.role),
      ]
        .map((value) => cleanText(value).toLowerCase())
        .join(" ");

      return (
        matchesRole &&
        matchesSubject &&
        (!normalizedQuery || searchable.includes(normalizedQuery))
      );
    });

    return [...filtered].sort((a, b) => {
      if (sortMode === "name") {
        return teacherName(a).localeCompare(teacherName(b));
      }

      if (sortMode === "subject") {
        return (
          cleanText(a.subject).localeCompare(cleanText(b.subject)) ||
          teacherName(a).localeCompare(teacherName(b))
        );
      }

      if (sortMode === "role") {
        return (
          rolePriority(a.role) - rolePriority(b.role) ||
          teacherName(a).localeCompare(teacherName(b))
        );
      }

      return (
        rolePriority(a.role) - rolePriority(b.role) ||
        Number(a.order ?? Number.MAX_SAFE_INTEGER) -
          Number(b.order ?? Number.MAX_SAFE_INTEGER) ||
        teacherName(a).localeCompare(teacherName(b))
      );
    });
  }, [allTeachers, query, roleFilter, sortMode, subjectFilter]);

  const visibleTeachers = filteredTeachers.slice(0, visibleCount);
  const hasActiveFilters =
    Boolean(query.trim()) ||
    roleFilter !== "all" ||
    subjectFilter !== "all" ||
    sortMode !== "recommended";

  const leadershipCount = allTeachers.filter(
    (teacher) =>
      teacher.role === "principal" || teacher.role === "vice-principal",
  ).length;
  const contactableCount = allTeachers.filter(
    (teacher) => cleanText(teacher.email) || cleanText(teacher.phone) || cleanText(teacher.facebook),
  ).length;

  const resetFilters = () => {
    setQuery("");
    setRoleFilter("all");
    setSubjectFilter("all");
    setSortMode("recommended");
    setVisibleCount(
      initialVisible > 0 ? initialVisible : Number.POSITIVE_INFINITY,
    );
  };

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      window.setTimeout(() => setCopied(null), 2200);
    } catch {
      setCopied(null);
    }
  };

  useEffect(() => {
    if (!selectedTeacher) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedTeacher(null);
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [selectedTeacher]);

  const stats = [
    {
      label: "Faculty Listed",
      value: String(allTeachers.length),
      detail: `Official school strength: ${SCHOOL.officialTeachers} teachers`,
      icon: Users,
      accent: "text-blue-600 dark:text-blue-300",
      background: "bg-blue-500/10",
    },
    {
      label: "Subject Areas",
      value: String(subjects.length),
      detail: "Represented in the current faculty directory",
      icon: BookOpen,
      accent: "text-[#0E7C66] dark:text-emerald-300",
      background: "bg-[#0E7C66]/10",
    },
    {
      label: "School Leadership",
      value: String(leadershipCount),
      detail: "Principal and vice-principal profiles listed",
      icon: Crown,
      accent: "text-[#A98714] dark:text-[#EED47F]",
      background: "bg-[#C9A227]/12",
    },
    {
      label: "Students Guided",
      value: SCHOOL.students,
      detail: "Learners across Classes 6 to 10",
      icon: GraduationCap,
      accent: "text-violet-600 dark:text-violet-300",
      background: "bg-violet-500/10",
    },
  ];

  return (
    <section
      className={`relative overflow-hidden bg-[var(--bg)] py-24 lg:py-32 ${className}`}
      aria-labelledby="teachers-title"
    >
      {/* Ambient premium background */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute right-1/4 top-0 h-[34rem] w-[34rem] -translate-y-1/2 rounded-full bg-[#0E7C66]/[0.08] blur-[125px]" />
        <div className="absolute bottom-0 left-1/4 h-[30rem] w-[30rem] translate-y-1/3 rounded-full bg-[#C9A227]/[0.09] blur-[125px]" />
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
        <div className="mb-12 flex flex-col gap-8 lg:mb-14 lg:flex-row lg:items-end lg:justify-between">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, x: -34 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-70px" }}
            transition={{ duration: 0.72, ease: EASE }}
            className="max-w-3xl"
          >
            <div className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-[var(--border)] bg-[var(--card)]/80 px-4 py-2 shadow-lg shadow-black/[0.04] ring-1 ring-inset ring-white/[0.05] backdrop-blur-xl">
              <Sparkles className="h-4 w-4 text-[#C9A227]" strokeWidth={2.5} />
              <span className="text-[11px] font-black uppercase tracking-[0.24em] text-[var(--fg-muted)]">
                Meet Our Faculty
              </span>
              <Users className="h-3.5 w-3.5 text-[#0E7C66]" strokeWidth={2.5} />
            </div>

            <p className="mb-4 flex items-center gap-3 text-[11px] font-black uppercase tracking-[0.28em] text-[#A98714] dark:text-[#EED47F]">
              <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#C9A227]" />
              {SCHOOL.shortName} · EIIN {SCHOOL.eiin}
            </p>

            <h2
              id="teachers-title"
              className="font-display text-4xl font-black leading-[1.05] tracking-[-0.04em] text-[var(--fg)] sm:text-5xl lg:text-6xl"
            >
              Our Expert{" "}
              <span className="gradient-text bg-gradient-to-r from-[#0E7C66] via-[#12947A] to-[#C9A227] bg-clip-text text-transparent">
                Teachers
              </span>
            </h2>

            <p className="mt-6 max-w-2xl text-base font-medium leading-relaxed text-[var(--fg-muted)] sm:text-lg">
              Learn from passionate educators committed to knowledge,
              discipline and service, and to unlocking every student&apos;s
              full potential at {SCHOOL.name}.
            </p>

            <div className="mt-7 flex flex-wrap gap-2.5">
              {[
                `${SCHOOL.officialTeachers} Dedicated Teachers`,
                "Classes 6–10",
                "District Administration School",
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
            </div>
          </motion.div>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, x: 34 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-70px" }}
            transition={{ duration: 0.72, delay: 0.1, ease: EASE }}
            className="flex shrink-0 flex-wrap gap-3"
          >
            <Link
              href={teachersHref}
              className="group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-[#0E7C66] via-[#0A4D5C] to-[#0A1628] px-7 py-4 text-sm font-black text-white shadow-xl shadow-[#0E7C66]/25 ring-1 ring-inset ring-white/20 transition duration-300 hover:-translate-y-0.5 hover:shadow-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7C66] focus-visible:ring-offset-2"
            >
              <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition duration-1000 group-hover:translate-x-full" />
              <span className="relative">View All Faculty</span>
              <ArrowRight className="relative h-4 w-4 transition-transform group-hover:translate-x-1" strokeWidth={2.5} />
            </Link>

            <Link
              href={contactHref}
              className="group inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--card)]/75 px-7 py-4 text-sm font-black text-[var(--fg)] shadow-lg shadow-black/[0.04] backdrop-blur-xl transition duration-300 hover:-translate-y-0.5 hover:border-[#C9A227]/55 hover:text-[#A98714] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A227] dark:hover:text-[#EED47F]"
            >
              <Mail className="h-4 w-4 transition-transform group-hover:-rotate-3 group-hover:scale-110" />
              Contact School
            </Link>
          </motion.div>
        </div>

        {/* Faculty statistics */}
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

        {/* Search and filters */}
        {showControls && allTeachers.length > 0 ? (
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
                <span className="sr-only">Search faculty</span>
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
                  placeholder="Search by name, subject, qualification, email or address…"
                  className="h-14 w-full rounded-2xl border border-[var(--border)] bg-[var(--bg)]/80 pl-14 pr-12 text-sm font-semibold text-[var(--fg)] shadow-inner outline-none transition placeholder:text-[var(--fg-muted)]/75 focus:border-[#0E7C66]/55 focus:ring-4 focus:ring-[#0E7C66]/10"
                />
                {query ? (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="Clear faculty search"
                    className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-xl text-[var(--fg-muted)] transition hover:bg-[var(--bg-soft)] hover:text-[var(--fg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7C66]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                ) : null}
              </label>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="relative block">
                  <span className="sr-only">Filter by subject</span>
                  <BookOpen className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0E7C66]" />
                  <select
                    value={subjectFilter}
                    onChange={(event) => setSubjectFilter(event.target.value)}
                    className="h-14 w-full appearance-none rounded-2xl border border-[var(--border)] bg-[var(--bg)]/80 pl-11 pr-10 text-sm font-bold text-[var(--fg)] outline-none transition focus:border-[#0E7C66]/55 focus:ring-4 focus:ring-[#0E7C66]/10"
                  >
                    <option value="all">All Subjects</option>
                    {subjects.map((subject) => (
                      <option key={subject.name} value={subject.name}>
                        {subject.name} ({subject.count})
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--fg-muted)]" />
                </label>

                <label className="relative block">
                  <span className="sr-only">Sort faculty</span>
                  <SlidersHorizontal className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C9A227]" />
                  <select
                    value={sortMode}
                    onChange={(event) =>
                      setSortMode(event.target.value as SortMode)
                    }
                    className="h-14 w-full appearance-none rounded-2xl border border-[var(--border)] bg-[var(--bg)]/80 pl-11 pr-10 text-sm font-bold text-[var(--fg)] outline-none transition focus:border-[#C9A227]/60 focus:ring-4 focus:ring-[#C9A227]/10"
                  >
                    <option value="recommended">Recommended Order</option>
                    <option value="role">Leadership First</option>
                    <option value="name">Name A–Z</option>
                    <option value="subject">Subject A–Z</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--fg-muted)]" />
                </label>
              </div>

              <div className="flex items-center gap-2">
                <div
                  className="flex rounded-2xl border border-[var(--border)] bg-[var(--bg)]/80 p-1.5"
                  aria-label="Faculty layout"
                >
                  <button
                    type="button"
                    onClick={() => setViewMode("grid")}
                    aria-label="Grid view"
                    aria-pressed={viewMode === "grid"}
                    className={`flex h-11 w-11 items-center justify-center rounded-xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7C66] ${
                      viewMode === "grid"
                        ? "bg-[#0A1628] text-[#EED47F] shadow-lg"
                        : "text-[var(--fg-muted)] hover:text-[#0E7C66]"
                    }`}
                  >
                    <Grid2X2 className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("list")}
                    aria-label="List view"
                    aria-pressed={viewMode === "list"}
                    className={`flex h-11 w-11 items-center justify-center rounded-xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7C66] ${
                      viewMode === "list"
                        ? "bg-[#0A1628] text-[#EED47F] shadow-lg"
                        : "text-[var(--fg-muted)] hover:text-[#0E7C66]"
                    }`}
                  >
                    <LayoutList className="h-5 w-5" />
                  </button>
                </div>

                {hasActiveFilters ? (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex h-14 items-center gap-2 rounded-2xl border border-[#C9A227]/35 bg-[#C9A227]/10 px-4 text-xs font-black uppercase tracking-[0.12em] text-[#A98714] transition hover:-translate-y-0.5 hover:bg-[#C9A227]/16 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A227] dark:text-[#EED47F]"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Reset
                  </button>
                ) : null}
              </div>
            </div>

            <div className="relative mt-6 flex flex-col gap-4 border-t border-[var(--border)] pt-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap gap-2" aria-label="Filter by role">
                {ROLE_FILTERS.map((filter) => {
                  const count =
                    filter.value === "all"
                      ? allTeachers.length
                      : filter.value === "leadership"
                        ? leadershipCount
                        : allTeachers.filter(
                            (teacher) => teacher.role === filter.value,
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
                  {visibleTeachers.length}
                </span>{" "}
                of{" "}
                <span className="font-black text-[var(--fg)]">
                  {filteredTeachers.length}
                </span>{" "}
                faculty profiles
                {contactableCount > 0
                  ? ` · ${contactableCount} with contact details`
                  : ""}
              </p>
            </div>
          </motion.div>
        ) : null}

        {/* Empty: no faculty data */}
        {allTeachers.length === 0 ? (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65, ease: EASE }}
            className="relative overflow-hidden rounded-[2.5rem] border border-dashed border-[var(--border)] bg-[var(--card)]/55 px-6 py-20 text-center shadow-xl shadow-black/[0.03] backdrop-blur-xl sm:px-10"
          >
            <div className="pointer-events-none absolute left-1/2 top-0 h-72 w-72 -translate-x-1/2 -translate-y-1/3 rounded-full bg-[#0E7C66]/10 blur-[80px]" />
            <div className="relative mx-auto mb-7 grid h-28 w-28 place-items-center rounded-full border border-[#C9A227]/30 bg-gradient-to-br from-[#C9A227]/16 to-transparent shadow-2xl">
              <div className="grid h-20 w-20 place-items-center rounded-full border border-[var(--border)] bg-[var(--bg-soft)]">
                <UserX className="h-9 w-9 text-[var(--fg-muted)]" strokeWidth={2.3} />
              </div>
            </div>
            <p className="relative mb-3 text-[11px] font-black uppercase tracking-[0.24em] text-[#A98714] dark:text-[#EED47F]">
              Faculty Directory
            </p>
            <h3 className="relative text-3xl font-black tracking-tight text-[var(--fg)]">
              No Faculty Members Listed Yet
            </h3>
            <p className="relative mx-auto mt-4 max-w-xl text-base font-medium leading-relaxed text-[var(--fg-muted)]">
              The administration will publish teacher profiles soon.{" "}
              {SCHOOL.name} has {SCHOOL.officialTeachers} dedicated teachers
              guiding {SCHOOL.students} students across Classes 6 to 10.
            </p>
            <Link
              href={contactHref}
              className="relative mt-8 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0E7C66] to-[#0A4D5C] px-6 py-3.5 text-sm font-black text-white shadow-xl shadow-[#0E7C66]/25 transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7C66]"
            >
              Contact the School
              <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.div>
        ) : filteredTeachers.length === 0 ? (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE }}
            className="relative overflow-hidden rounded-[2.5rem] border border-dashed border-[var(--border)] bg-[var(--card)]/55 px-6 py-16 text-center backdrop-blur-xl sm:px-10 sm:py-20"
          >
            <div className="relative mx-auto mb-6 grid h-24 w-24 place-items-center rounded-full border border-[#0E7C66]/25 bg-[#0E7C66]/10 text-[#0E7C66]">
              <UserRoundSearch className="h-11 w-11" strokeWidth={2.1} />
            </div>
            <h3 className="relative text-3xl font-black tracking-tight text-[var(--fg)]">
              No Matching Faculty Found
            </h3>
            <p className="relative mx-auto mt-4 max-w-lg text-base font-medium leading-relaxed text-[var(--fg-muted)]">
              Try another name, subject or role, or reset the filters to view
              the complete faculty directory.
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
              className={
                viewMode === "grid"
                  ? "grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                  : "grid gap-5"
              }
            >
              <AnimatePresence mode="popLayout" initial={false}>
                {visibleTeachers.map((teacher, index) => {
                  const name = teacherName(teacher);
                  const designation = teacherDesignation(teacher);
                  const subject = cleanText(teacher.subject);
                  const qualification = cleanText(teacher.qualification);
                  const experience = cleanText(teacher.experience);
                  const bio = cleanText(teacher.bio || teacher.message);
                  const email = cleanText(teacher.email);
                  const phone = cleanText(teacher.phone);
                  const facebook = facebookUrl(teacher.facebook);
                  const address = cleanText(teacher.address);
                  const profileHref = teacherProfileHref(
                    teacher,
                    teachersHref,
                  );
                  const theme = CARD_THEMES[index % CARD_THEMES.length];
                  const isLeadership =
                    teacher.role === "principal" ||
                    teacher.role === "vice-principal";

                  return (
                    <motion.article
                      layout={!reduceMotion}
                      key={teacherId(teacher, index)}
                      initial={
                        reduceMotion ? false : { opacity: 0, y: 34, scale: 0.97 }
                      }
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={
                        reduceMotion
                          ? undefined
                          : { opacity: 0, y: 18, scale: 0.97 }
                      }
                      transition={{
                        duration: 0.55,
                        delay: reduceMotion ? 0 : (index % 8) * 0.045,
                        ease: EASE,
                      }}
                      className="group relative"
                    >
                      <div
                        className={`pointer-events-none absolute -inset-1 rounded-[2.15rem] bg-gradient-to-br from-[#0E7C66]/16 via-transparent to-[#C9A227]/16 opacity-0 blur-md transition duration-500 group-hover:opacity-100`}
                        aria-hidden="true"
                      />

                      <div
                        className={`relative flex h-full overflow-hidden rounded-[2rem] border border-[var(--border)] bg-[var(--card)]/75 shadow-lg shadow-black/[0.035] ring-1 ring-inset ring-white/[0.04] backdrop-blur-xl transition duration-500 group-hover:-translate-y-1.5 group-hover:shadow-2xl group-hover:shadow-black/[0.08] ${theme.border} ${
                          viewMode === "list"
                            ? "flex-col sm:flex-row"
                            : "flex-col"
                        }`}
                      >
                        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-px bg-gradient-to-r from-transparent via-white/35 to-transparent" />

                        {/* Portrait */}
                        <div
                          className={`relative shrink-0 overflow-hidden bg-[var(--bg-soft)] ${
                            viewMode === "list"
                              ? "aspect-[4/3] sm:aspect-auto sm:min-h-[19rem] sm:w-72 lg:w-80"
                              : "aspect-[4/5]"
                          }`}
                        >
                          {teacher.image ? (
                            <Image
                              src={teacher.image}
                              alt={`${name}, ${designation} at ${SCHOOL.name}`}
                              fill
                              sizes={
                                viewMode === "list"
                                  ? "(max-width: 640px) 100vw, 320px"
                                  : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
                              }
                              className="object-cover transition duration-[1100ms] ease-out group-hover:scale-[1.08]"
                            />
                          ) : (
                            <div className="absolute inset-0 grid place-items-center overflow-hidden bg-gradient-to-br from-[#050B14] via-[#0A3D36] to-[#0E7C66] text-white">
                              <div className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-[#C9A227]/25 blur-[70px]" />
                              <div className="absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-emerald-400/20 blur-[70px]" />
                              <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.055)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.055)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(circle_at_center,black,transparent_78%)]" />
                              <div className="relative text-center">
                                <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-[1.75rem] border border-white/20 bg-white/10 text-4xl font-black tracking-tight shadow-2xl backdrop-blur-xl transition duration-500 group-hover:-rotate-3 group-hover:scale-110">
                                  {getInitials(name)}
                                </div>
                                <p className="mt-5 px-6 text-[10px] font-black uppercase tracking-[0.22em] text-white/65">
                                  {SCHOOL.shortName}
                                </p>
                              </div>
                            </div>
                          )}

                          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050B14]/72 via-[#050B14]/8 to-transparent" />
                          <div className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/[0.14] to-transparent transition duration-1000 group-hover:translate-x-full" />

                          <div className="absolute left-4 top-4 z-10 flex max-w-[calc(100%-2rem)] flex-wrap gap-2">
                            {subject ? (
                              <span className="inline-flex max-w-full items-center gap-1.5 truncate rounded-full border border-white/25 bg-[#050B14]/38 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.14em] text-white shadow-lg backdrop-blur-xl">
                                <BookOpen className="h-3.5 w-3.5 shrink-0 text-[#EED47F]" />
                                <span className="truncate">{subject}</span>
                              </span>
                            ) : null}

                            {isLeadership ? (
                              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C9A227]/45 bg-[#C9A227]/22 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.14em] text-[#FFF3C4] shadow-lg backdrop-blur-xl">
                                <Crown className="h-3.5 w-3.5" />
                                {roleLabel(teacher.role)}
                              </span>
                            ) : null}
                          </div>

                          <span className="absolute bottom-4 right-4 z-10 rounded-full border border-white/20 bg-white/12 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.14em] text-white/85 backdrop-blur-xl">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                        </div>

                        {/* Card content */}
                        <div className="relative flex flex-1 flex-col overflow-hidden bg-gradient-to-b from-[var(--card)]/45 to-[var(--bg-soft)]/15 p-6">
                          <div
                            className={`pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full opacity-[0.12] blur-3xl transition duration-700 group-hover:scale-150 group-hover:opacity-[0.24] ${theme.orb}`}
                            aria-hidden="true"
                          />

                          <div className="relative">
                            <p
                              className={`mb-2 flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.18em] ${theme.accent}`}
                            >
                              {isLeadership ? (
                                <Crown className="h-3.5 w-3.5" />
                              ) : (
                                <GraduationCap className="h-3.5 w-3.5" />
                              )}
                              {roleLabel(teacher.role)} · {SCHOOL.shortName}
                            </p>

                            <h3 className="line-clamp-2 text-xl font-black leading-tight tracking-tight text-[var(--fg)] transition duration-300 group-hover:text-[#0E7C66] dark:group-hover:text-emerald-300">
                              {name}
                            </h3>

                            <p className="mt-2 line-clamp-2 text-[11px] font-black uppercase leading-relaxed tracking-[0.15em] text-[var(--fg-muted)]">
                              {designation}
                            </p>

                            {bio ? (
                              <p className="mt-4 line-clamp-3 text-sm font-medium leading-7 text-[var(--fg-muted)]">
                                {excerpt(bio)}
                              </p>
                            ) : null}

                            {(qualification || experience || email || address) && (
                              <div className="mt-5 grid gap-2.5">
                                {qualification ? (
                                  <p className="flex items-start gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)]/65 px-3.5 py-3 text-sm font-semibold leading-relaxed text-[var(--fg-muted)]">
                                    <GraduationCap
                                      className={`mt-0.5 h-4 w-4 shrink-0 ${theme.accent}`}
                                    />
                                    <span className="line-clamp-2">
                                      {qualification}
                                    </span>
                                  </p>
                                ) : null}

                                {experience ? (
                                  <p className="flex items-start gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)]/65 px-3.5 py-3 text-sm font-semibold leading-relaxed text-[var(--fg-muted)]">
                                    <BriefcaseBusiness
                                      className={`mt-0.5 h-4 w-4 shrink-0 ${theme.accent}`}
                                    />
                                    <span className="line-clamp-2">
                                      {experience}
                                    </span>
                                  </p>
                                ) : null}
                              </div>
                            )}
                          </div>

                          {(email || address) && (
                            <div className="mt-3 grid gap-2 text-sm font-semibold text-[var(--fg-muted)]">
                              {email ? <a href={`mailto:${email}`} className="flex items-center gap-2.5 truncate hover:text-[#0E7C66]"><Mail className="h-4 w-4 shrink-0" /><span className="truncate">{email}</span></a> : null}
                              {address ? <p className="flex items-start gap-2.5"><MapPin className="mt-0.5 h-4 w-4 shrink-0" /><span className="line-clamp-2">{address}</span></p> : null}
                            </div>
                          )}

                          {/* Actions */}
                          <div className="relative mt-auto pt-6">
                            <div className="flex items-center gap-2">
                              <Link
                                href={profileHref}
                                aria-label={`View ${name}'s full profile`}
                                className="group/link relative inline-flex min-w-0 flex-1 items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-[#0E7C66] to-[#0A4D5C] px-4 py-3.5 text-sm font-black text-white shadow-lg shadow-[#0E7C66]/22 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7C66] focus-visible:ring-offset-2"
                              >
                                <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition duration-1000 group-hover/link:translate-x-full" />
                                <span className="relative truncate">
                                  View Profile
                                </span>
                                <ArrowRight className="relative h-4 w-4 shrink-0 transition-transform group-hover/link:translate-x-1" />
                              </Link>

                              <button
                                type="button"
                                onClick={() => setSelectedTeacher(teacher)}
                                aria-label={`Quick view ${name}`}
                                title="Quick view"
                                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg)]/80 text-[var(--fg-muted)] transition duration-300 hover:-translate-y-0.5 hover:border-[#C9A227]/55 hover:text-[#A98714] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A227]"
                              >
                                <Eye className="h-5 w-5" />
                              </button>

                              {email ? (
                                <a
                                  href={`mailto:${email}`}
                                  aria-label={`Email ${name}`}
                                  title="Send email"
                                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg)]/80 text-[var(--fg-muted)] transition duration-300 hover:-translate-y-0.5 hover:border-[#0E7C66]/50 hover:text-[#0E7C66] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7C66]"
                                >
                                  <Mail className="h-5 w-5" />
                                </a>
                              ) : null}

                              {phone ? (
                                <a
                                  href={`tel:${phone.replace(/\s+/g, "")}`}
                                  aria-label={`Call ${name}`}
                                  title="Call"
                                  className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg)]/80 text-[var(--fg-muted)] transition duration-300 hover:-translate-y-0.5 hover:border-emerald-500/50 hover:text-emerald-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 sm:flex"
                                >
                                  <Phone className="h-5 w-5" />
                                </a>
                              ) : null}
                              {facebook ? (
                                <a href={facebook} target="_blank" rel="noreferrer" aria-label={`${name} on Facebook`} title="Facebook profile" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg)]/80 text-[var(--fg-muted)] transition duration-300 hover:-translate-y-0.5 hover:border-blue-500/50 hover:text-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
                                  <Facebook className="h-5 w-5" />
                                </a>
                              ) : null}
                            </div>
                          </div>

                          <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-1 overflow-hidden">
                            <div
                              className={`h-full w-0 bg-gradient-to-r transition-all duration-700 group-hover:w-full ${theme.gradient}`}
                            />
                          </div>
                        </div>
                      </div>
                    </motion.article>
                  );
                })}
              </AnimatePresence>
            </motion.div>

            {/* Load more / show less */}
            {filteredTeachers.length > visibleTeachers.length ? (
              <div className="mt-12 text-center">
                <button
                  type="button"
                  onClick={() =>
                    setVisibleCount((count) =>
                      Number.isFinite(count)
                        ? count + Math.max(initialVisible || 8, 8)
                        : count,
                    )
                  }
                  className="group inline-flex items-center gap-2.5 rounded-xl border border-[#0E7C66]/30 bg-[#0E7C66]/[0.07] px-7 py-4 text-sm font-black text-[#0E7C66] transition duration-300 hover:-translate-y-0.5 hover:bg-[#0E7C66]/12 hover:shadow-xl hover:shadow-[#0E7C66]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7C66] dark:text-emerald-300"
                >
                  <Users className="h-5 w-5 transition-transform group-hover:scale-110" />
                  Load More Faculty
                  <ChevronDown className="h-4 w-4 transition-transform group-hover:translate-y-0.5" />
                </button>
                <p className="mt-3 text-sm font-semibold text-[var(--fg-muted)]">
                  {filteredTeachers.length - visibleTeachers.length} more
                  profiles available
                </p>
              </div>
            ) : initialVisible > 0 &&
              filteredTeachers.length > initialVisible &&
              visibleTeachers.length > initialVisible ? (
              <div className="mt-12 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount(initialVisible)}
                  className="inline-flex items-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--card)]/75 px-7 py-4 text-sm font-black text-[var(--fg)] transition duration-300 hover:-translate-y-0.5 hover:border-[#C9A227]/55 hover:text-[#A98714] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A227]"
                >
                  <ChevronDown className="h-4 w-4 rotate-180" />
                  Show Fewer Faculty
                </button>
              </div>
            ) : null}
          </>
        )}

        {/* Faculty values */}
        {showValues ? (
          <div className="mt-16 grid gap-4 md:grid-cols-3 lg:mt-20">
            {FACULTY_VALUES.map((value, index) => {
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
                <Trophy className="h-8 w-8" />
              </span>
              <div>
                <p className="text-lg font-black tracking-tight sm:text-xl">
                  {SCHOOL.name}
                </p>
                <p className="mt-1 max-w-2xl text-sm font-medium leading-relaxed text-white/65">
                  {SCHOOL.officialTeachers} dedicated teachers guiding{" "}
                  {SCHOOL.students} students through knowledge, discipline
                  and service.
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
                href={teachersHref}
                className="group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-[#0E7C66] to-[#12947A] px-6 py-3.5 text-sm font-black text-white shadow-xl shadow-[#0E7C66]/25 transition duration-300 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
              >
                <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition duration-1000 group-hover:translate-x-full" />
                <span className="relative">Full Faculty Directory</span>
                <ArrowRight className="relative h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>

              <Link
                href={contactHref}
                className="group inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-6 py-3.5 text-sm font-black text-white backdrop-blur-xl transition duration-300 hover:-translate-y-0.5 hover:border-[#C9A227]/50 hover:text-[#EED47F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A227]"
              >
                <Award className="h-4 w-4 transition-transform group-hover:-rotate-3 group-hover:scale-110" />
                Contact the School
              </Link>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Quick-view modal */}
      <AnimatePresence>
        {selectedTeacher ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.28 }}
            className="fixed inset-0 z-[100] flex items-end justify-center bg-[#050B14]/72 p-3 backdrop-blur-md sm:items-center sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby="teacher-quick-view-title"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                setSelectedTeacher(null);
              }
            }}
          >
            <motion.div
              initial={
                reduceMotion
                  ? false
                  : { opacity: 0, y: 42, scale: 0.965 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={
                reduceMotion
                  ? undefined
                  : { opacity: 0, y: 28, scale: 0.975 }
              }
              transition={{ duration: 0.48, ease: EASE }}
              className="relative max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-[2.25rem] border border-white/15 bg-[var(--card)] shadow-2xl shadow-black/45"
            >
              <button
                type="button"
                onClick={() => setSelectedTeacher(null)}
                aria-label="Close teacher quick view"
                className="absolute right-4 top-4 z-30 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-[#050B14]/45 text-white shadow-xl backdrop-blur-xl transition hover:rotate-90 hover:bg-[#0E7C66] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <X className="h-5 w-5" strokeWidth={2.5} />
              </button>

              <div className="grid md:grid-cols-[0.9fr_1.1fr]">
                {/* Modal portrait */}
                <div className="relative min-h-[24rem] overflow-hidden bg-[var(--bg-soft)] md:min-h-[42rem]">
                  {selectedTeacher.image ? (
                    <Image
                      src={selectedTeacher.image}
                      alt={`${teacherName(selectedTeacher)}, ${teacherDesignation(selectedTeacher)} at ${SCHOOL.name}`}
                      fill
                      sizes="(max-width: 768px) 100vw, 45vw"
                      className="object-cover"
                    />
                  ) : (
                    <div className="absolute inset-0 grid place-items-center overflow-hidden bg-gradient-to-br from-[#050B14] via-[#0A3D36] to-[#0E7C66] text-white">
                      <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#C9A227]/25 blur-[80px]" />
                      <div className="absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-emerald-400/20 blur-[80px]" />
                      <div className="relative text-center">
                        <div className="mx-auto flex h-32 w-32 items-center justify-center rounded-[2rem] border border-white/20 bg-white/10 text-6xl font-black tracking-tight shadow-2xl backdrop-blur-xl">
                          {getInitials(selectedTeacher.name)}
                        </div>
                        <p className="mt-6 text-xs font-black uppercase tracking-[0.24em] text-white/65">
                          {SCHOOL.shortName}
                        </p>
                        <p className="mt-2 text-xs font-bold uppercase tracking-[0.18em] text-[#EED47F]">
                          {SCHOOL.motto}
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050B14]/82 via-transparent to-transparent" />

                  <div className="absolute inset-x-6 bottom-6 text-white">
                    <p className="mb-2 flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.22em] text-[#EED47F]">
                      {selectedTeacher.role === "principal" ||
                      selectedTeacher.role === "vice-principal" ? (
                        <Crown className="h-4 w-4" />
                      ) : (
                        <GraduationCap className="h-4 w-4" />
                      )}
                      {roleLabel(selectedTeacher.role)}
                    </p>
                    <p className="text-3xl font-black tracking-tight">
                      {teacherName(selectedTeacher)}
                    </p>
                    <p className="mt-1.5 text-sm font-bold text-white/72">
                      {teacherDesignation(selectedTeacher)}
                    </p>
                  </div>
                </div>

                {/* Modal content */}
                <div className="relative overflow-hidden p-7 sm:p-10">
                  <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[#0E7C66]/10 blur-[80px]" />
                  <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#0E7C66] via-[#C9A227] to-transparent" />

                  <div className="relative">
                    <div className="mb-6 flex flex-wrap gap-2.5 pr-12">
                      <span className="inline-flex items-center gap-2 rounded-full bg-[#0E7C66]/10 px-3.5 py-1.5 text-[11px] font-black uppercase tracking-[0.14em] text-[#0E7C66] dark:text-emerald-300">
                        <Sparkles className="h-3.5 w-3.5" />
                        Faculty Profile
                      </span>
                      {cleanText(selectedTeacher.subject) ? (
                        <span className="inline-flex items-center gap-2 rounded-full bg-[#C9A227]/12 px-3.5 py-1.5 text-[11px] font-black uppercase tracking-[0.14em] text-[#A98714] dark:text-[#EED47F]">
                          <BookOpen className="h-3.5 w-3.5" />
                          {cleanText(selectedTeacher.subject)}
                        </span>
                      ) : null}
                    </div>

                    <h3
                      id="teacher-quick-view-title"
                      className="text-4xl font-black leading-tight tracking-[-0.035em] text-[var(--fg)]"
                    >
                      {teacherName(selectedTeacher)}
                    </h3>

                    <p className="mt-3 text-base font-black text-[#0E7C66] dark:text-emerald-300">
                      {teacherDesignation(selectedTeacher)}
                    </p>
                    <p className="mt-1.5 flex items-center gap-2 text-sm font-bold text-[var(--fg-muted)]">
                      <Landmark className="h-4 w-4 text-[#C9A227]" />
                      {SCHOOL.name} · EIIN {SCHOOL.eiin}
                    </p>

                    <div className="mt-8 grid gap-3 sm:grid-cols-2">
                      {cleanText(selectedTeacher.subject) ? (
                        <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)]/70 p-5">
                          <BookOpen className="mb-3 h-6 w-6 text-[#0E7C66]" />
                          <p className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)]">
                            Subject
                          </p>
                          <p className="mt-1.5 font-black text-[var(--fg)]">
                            {cleanText(selectedTeacher.subject)}
                          </p>
                        </div>
                      ) : null}

                      {cleanText(selectedTeacher.qualification) ? (
                        <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)]/70 p-5">
                          <GraduationCap className="mb-3 h-6 w-6 text-[#C9A227]" />
                          <p className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)]">
                            Qualification
                          </p>
                          <p className="mt-1.5 font-black leading-relaxed text-[var(--fg)]">
                            {cleanText(selectedTeacher.qualification)}
                          </p>
                        </div>
                      ) : null}

                      {cleanText(selectedTeacher.experience) ? (
                        <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)]/70 p-5">
                          <BriefcaseBusiness className="mb-3 h-6 w-6 text-blue-500" />
                          <p className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)]">
                            Experience
                          </p>
                          <p className="mt-1.5 font-black leading-relaxed text-[var(--fg)]">
                            {cleanText(selectedTeacher.experience)}
                          </p>
                        </div>
                      ) : null}

                      {cleanText(selectedTeacher.address) ? (
                        <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)]/70 p-5">
                          <MapPin className="mb-3 h-6 w-6 text-rose-500" />
                          <p className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)]">Address</p>
                          <p className="mt-1.5 font-black leading-relaxed text-[var(--fg)]">{cleanText(selectedTeacher.address)}</p>
                        </div>
                      ) : null}

                      <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)]/70 p-5">
                        <ShieldCheck className="mb-3 h-6 w-6 text-violet-500" />
                        <p className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)]">
                          School Motto
                        </p>
                        <p className="mt-1.5 font-black leading-relaxed text-[var(--fg)]">
                          {SCHOOL.motto}
                        </p>
                      </div>
                    </div>

                    {cleanText(
                      selectedTeacher.bio || selectedTeacher.message,
                    ) ? (
                      <div className="mt-7 rounded-[1.75rem] border border-[var(--border)] bg-[var(--bg)]/65 p-6">
                        <p className="mb-3 flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.2em] text-[#A98714] dark:text-[#EED47F]">
                          <BookOpen className="h-4 w-4" />
                          About
                        </p>
                        <p className="whitespace-pre-line text-base font-medium leading-8 text-[var(--fg-muted)]">
                          {cleanText(
                            selectedTeacher.bio || selectedTeacher.message,
                          )}
                        </p>
                      </div>
                    ) : null}

                    {(cleanText(selectedTeacher.email) ||
                      cleanText(selectedTeacher.phone) ||
                      cleanText(selectedTeacher.facebook)) && (
                      <div className="mt-6 flex flex-wrap gap-3">
                        {cleanText(selectedTeacher.email) ? (
                          <a
                            href={`mailto:${cleanText(selectedTeacher.email)}`}
                            className="inline-flex min-w-0 items-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)]/75 px-4 py-3 text-sm font-bold text-[var(--fg-muted)] transition hover:-translate-y-0.5 hover:border-[#0E7C66]/45 hover:text-[#0E7C66] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7C66]"
                          >
                            <Mail className="h-4 w-4 shrink-0 text-[#0E7C66]" />
                            <span className="truncate">
                              {cleanText(selectedTeacher.email)}
                            </span>
                          </a>
                        ) : null}

                        {cleanText(selectedTeacher.phone) ? (
                          <a
                            href={`tel:${cleanText(selectedTeacher.phone).replace(/\s+/g, "")}`}
                            className="inline-flex items-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)]/75 px-4 py-3 text-sm font-bold text-[var(--fg-muted)] transition hover:-translate-y-0.5 hover:border-[#C9A227]/55 hover:text-[#A98714] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A227]"
                          >
                            <Phone className="h-4 w-4 shrink-0 text-[#C9A227]" />
                            {cleanText(selectedTeacher.phone)}
                          </a>
                        ) : null}
                        {cleanText(selectedTeacher.facebook) ? (
                          <a href={facebookUrl(selectedTeacher.facebook)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)]/75 px-4 py-3 text-sm font-bold text-[var(--fg-muted)] transition hover:-translate-y-0.5 hover:border-blue-500/55 hover:text-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
                            <Facebook className="h-4 w-4 shrink-0 text-blue-600" />
                            Facebook Profile
                          </a>
                        ) : null}
                      </div>
                    )}

                    <div className="mt-8 flex flex-wrap gap-3 border-t border-[var(--border)] pt-7">
                      <Link
                        href={teacherProfileHref(
                          selectedTeacher,
                          teachersHref,
                        )}
                        onClick={() => setSelectedTeacher(null)}
                        className="group relative inline-flex flex-1 items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-[#0E7C66] via-[#0A4D5C] to-[#0A1628] px-6 py-4 text-sm font-black text-white shadow-xl shadow-[#0E7C66]/25 transition duration-300 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7C66] focus-visible:ring-offset-2"
                      >
                        <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition duration-1000 group-hover:translate-x-full" />
                        <span className="relative">Open Full Profile</span>
                        <ArrowRight className="relative h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </Link>

                      <button
                        type="button"
                        onClick={() =>
                          copyText(
                            "profile",
                            new URL(
                              teacherProfileHref(
                                selectedTeacher,
                                teachersHref,
                              ),
                              window.location.origin,
                            ).toString(),
                          )
                        }
                        aria-label="Copy teacher profile link"
                        title="Copy profile link"
                        className="flex h-[3.25rem] w-[3.25rem] items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg)]/80 text-[var(--fg-muted)] transition hover:-translate-y-0.5 hover:border-[#C9A227]/55 hover:text-[#A98714] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A227]"
                      >
                        {copied === "profile" ? (
                          <Check className="h-5 w-5 text-[#0E7C66]" />
                        ) : (
                          <Copy className="h-5 w-5" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}

export default TeachersSection;
