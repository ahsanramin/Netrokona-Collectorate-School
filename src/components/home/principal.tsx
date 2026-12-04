"use client";

/* ============================================================================
 * NETROKONA COLLECTORATE SCHOOL — PREMIUM PRINCIPAL'S MESSAGE
 * ----------------------------------------------------------------------------
 * Institution : Netrokona Collectorate School (EIIN 138346 · Established 2016)
 * Identity    : The only secondary school run by the Netrokona District
 *               Administration
 * Motto       : Knowledge · Discipline · Service
 * Language    : 100% English
 * Design      : Aurum Prime — deep navy, emerald, antique gold and warm cream
 * Motion      : Portrait reveal, floating credentials, expandable message,
 *               animated values, copy actions and premium hover illumination
 *
 * Existing usage remains valid:
 *   <Principal data={principal} />
 * ========================================================================== */

import { useMemo, useState } from "react";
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
  GraduationCap,
  HeartHandshake,
  Landmark,
  Mail,
  MapPin,
  Phone,
  Quote,
  School,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
  type LucideIcon,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

/* ============================================================================
 * TYPES
 * ========================================================================== */

export interface PrincipalData {
  _id?: string;
  id?: string;
  name?: string;
  role?: "principal" | "vice-principal" | "teacher" | string;
  designation?: string;
  subject?: string;
  image?: string | null;
  bio?: string;
  message?: string;
  email?: string;
  phone?: string;
  qualification?: string;
  experience?: string;
  order?: number;
  [key: string]: unknown;
}

export interface PrincipalProps {
  data?: PrincipalData | null;
  className?: string;
  profileHref?: string;
  teachersHref?: string;
  contactHref?: string;
  showFallback?: boolean;
  showValues?: boolean;
  showSchoolStats?: boolean;
}

interface LeadershipValue {
  title: string;
  description: string;
  icon: LucideIcon;
  accent: string;
  background: string;
}

interface SchoolStat {
  value: string;
  label: string;
  icon: LucideIcon;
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
  address:
    "Old Collectorate Premises, Moktarpur, Netrokona Sadar, Netrokona",
  phone: "+880 1793-716822",
  email: "netrakonacollectorate2016@gmail.com",
} as const;

const DEFAULT_MESSAGE =
  "Welcome to Netrokona Collectorate School. Our mission is to nurture every learner with knowledge, discipline and compassion, while building the confidence, character and responsibility needed to serve the community and the nation. Every student who enters our campus carries extraordinary potential, and our responsibility is to help that potential flourish through dedicated teaching, strong values and a safe, inspiring learning environment.";

const LEADERSHIP_VALUES: LeadershipValue[] = [
  {
    title: "Knowledge",
    description:
      "Curiosity, academic excellence and a lifelong love of learning.",
    icon: BookOpen,
    accent: "text-[#0E7C66] dark:text-emerald-300",
    background: "bg-[#0E7C66]/10",
  },
  {
    title: "Discipline",
    description:
      "Respect, responsibility and consistency in character and conduct.",
    icon: ShieldCheck,
    accent: "text-[#A98714] dark:text-[#EED47F]",
    background: "bg-[#C9A227]/12",
  },
  {
    title: "Service",
    description:
      "Compassionate leadership devoted to family, community and nation.",
    icon: HeartHandshake,
    accent: "text-blue-600 dark:text-blue-300",
    background: "bg-blue-500/10",
  },
];

const SCHOOL_STATS: SchoolStat[] = [
  { value: "600+", label: "Students", icon: Users },
  { value: "19", label: "Teachers", icon: GraduationCap },
  { value: "14", label: "Classrooms", icon: School },
  { value: "2016", label: "Established", icon: Landmark },
];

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

function getInitials(name?: string): string {
  const parts = cleanText(name)
    .split(/\s+/)
    .filter(Boolean)
    .filter((part) => !/^(md\.?|mohammad|muhammad)$/i.test(part));

  if (parts.length === 0) return "NC";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();

  return `${parts[0].charAt(0)}${parts[parts.length - 1].charAt(0)}`.toUpperCase();
}

function getParagraphs(message: string): string[] {
  const explicitParagraphs = message
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  if (explicitParagraphs.length > 1) return explicitParagraphs;

  const sentences =
    message.match(/[^.!?]+[.!?]+(?:["']|$)|[^.!?]+$/g)?.map((item) =>
      item.trim(),
    ) || [message];

  if (sentences.length <= 3) return [message];

  const midpoint = Math.ceil(sentences.length / 2);
  return [
    sentences.slice(0, midpoint).join(" "),
    sentences.slice(midpoint).join(" "),
  ].filter(Boolean);
}

function truncateMessage(message: string, maximum = 520): string {
  if (message.length <= maximum) return message;

  const shortened = message.slice(0, maximum);
  const lastSentenceEnd = Math.max(
    shortened.lastIndexOf("."),
    shortened.lastIndexOf("!"),
    shortened.lastIndexOf("?"),
  );

  if (lastSentenceEnd > maximum * 0.55) {
    return shortened.slice(0, lastSentenceEnd + 1).trim();
  }

  return `${shortened.trimEnd()}…`;
}

function roleLabel(data: PrincipalData): string {
  const designation = cleanText(data.designation);
  if (designation) return designation;

  if (data.role === "vice-principal") return "Vice Principal";
  if (data.role === "teacher") return "Teacher";
  return "Principal";
}

function profilePath(
  data: PrincipalData,
  explicitHref?: string,
  teachersHref = "/teachers",
): string {
  if (explicitHref) return explicitHref;
  const id = data._id || data.id;
  return id ? `${teachersHref.replace(/\/$/, "")}/${id}` : teachersHref;
}

/* ============================================================================
 * MAIN PRINCIPAL SECTION
 * ========================================================================== */

export function Principal({
  data,
  className = "",
  profileHref,
  teachersHref = "/teachers",
  contactHref = "/contact",
  showFallback = false,
  showValues = true,
  showSchoolStats = true,
}: PrincipalProps) {
  const reduceMotion = useReducedMotion();
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState<"message" | "profile" | null>(null);

  const principal = data || null;
  const name = cleanText(principal?.name) || "Principal";
  const designation = principal ? roleLabel(principal) : "Principal";
  const fullMessage =
    cleanText(principal?.message) ||
    cleanText(principal?.bio) ||
    DEFAULT_MESSAGE;
  const isLongMessage = fullMessage.length > 520;
  const visibleMessage =
    expanded || !isLongMessage
      ? fullMessage
      : truncateMessage(fullMessage);
  const paragraphs = useMemo(
    () => getParagraphs(visibleMessage),
    [visibleMessage],
  );

  const credentials = [
    {
      label: "Qualification",
      value: cleanText(principal?.qualification),
      icon: GraduationCap,
      accent: "text-[#0E7C66] dark:text-emerald-300",
      background: "bg-[#0E7C66]/10",
    },
    {
      label: "Experience",
      value: cleanText(principal?.experience),
      icon: BriefcaseBusiness,
      accent: "text-[#A98714] dark:text-[#EED47F]",
      background: "bg-[#C9A227]/12",
    },
    {
      label: "Subject / Focus",
      value: cleanText(principal?.subject),
      icon: BookOpen,
      accent: "text-blue-600 dark:text-blue-300",
      background: "bg-blue-500/10",
    },
  ].filter((item) => item.value);

  const resolvedProfileHref = principal
    ? profilePath(principal, profileHref, teachersHref)
    : teachersHref;

  const copyText = async (type: "message" | "profile") => {
    try {
      const text =
        type === "message"
          ? `${name}, ${designation}, ${SCHOOL.name}\n\n${fullMessage}`
          : new URL(resolvedProfileHref, window.location.origin).toString();

      await navigator.clipboard.writeText(text);
      setCopied(type);
      window.setTimeout(() => setCopied(null), 2200);
    } catch {
      setCopied(null);
    }
  };

  if ((!principal || !cleanText(principal.name)) && !showFallback) return null;

  return (
    <section
      className={`relative overflow-hidden bg-[var(--bg)] py-24 lg:py-32 ${className}`}
      aria-labelledby="principal-title"
    >
      {/* Ambient premium background */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute left-1/4 top-0 h-[34rem] w-[34rem] rounded-full bg-[#0E7C66]/[0.08] blur-[125px]" />
        <div className="absolute bottom-0 right-1/4 h-[34rem] w-[34rem] rounded-full bg-[#C9A227]/[0.09] blur-[125px]" />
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
        <div className="absolute left-1/2 top-16 h-px w-[min(72rem,90vw)] -translate-x-1/2 bg-gradient-to-r from-transparent via-[#C9A227]/45 to-transparent" />
        <div className="absolute bottom-16 left-1/2 h-px w-[min(72rem,90vw)] -translate-x-1/2 bg-gradient-to-r from-transparent via-[#0E7C66]/40 to-transparent" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section heading */}
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.72, ease: EASE }}
          className="mx-auto mb-14 max-w-3xl text-center lg:mb-16"
        >
          <div className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-[var(--border)] bg-[var(--card)]/80 px-4 py-2 shadow-lg shadow-black/[0.04] ring-1 ring-inset ring-white/[0.05] backdrop-blur-xl">
            <Crown className="h-4 w-4 text-[#C9A227]" strokeWidth={2.5} />
            <span className="text-[11px] font-black uppercase tracking-[0.24em] text-[var(--fg-muted)]">
              Leadership Message
            </span>
            <Sparkles className="h-3.5 w-3.5 text-[#0E7C66]" strokeWidth={2.5} />
          </div>

          <p className="mb-4 flex items-center justify-center gap-3 text-[11px] font-black uppercase tracking-[0.28em] text-[#A98714] dark:text-[#EED47F]">
            <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#C9A227]" />
            {SCHOOL.shortName} · EIIN {SCHOOL.eiin}
            <span className="h-px w-8 bg-gradient-to-l from-transparent to-[#C9A227]" />
          </p>

          <h2
            id="principal-title"
            className="text-4xl font-black leading-[1.06] tracking-[-0.04em] text-[var(--fg)] sm:text-5xl lg:text-6xl"
          >
            Message from the{" "}
            <span className="gradient-text bg-gradient-to-r from-[#0E7C66] via-[#12947A] to-[#C9A227] bg-clip-text text-transparent">
              Principal
            </span>
          </h2>

          <p className="mx-auto mt-6 max-w-2xl text-base font-medium leading-relaxed text-[var(--fg-muted)] sm:text-lg">
            A vision of academic excellence, disciplined character and
            compassionate service for every learner at {SCHOOL.name}.
          </p>
        </motion.div>

        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16 xl:gap-20">
          {/* Portrait */}
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, x: -46 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-70px" }}
            transition={{ duration: 0.78, ease: EASE }}
            className="relative order-1 lg:col-span-5"
          >
            <div
              className="pointer-events-none absolute -inset-5 rounded-[3.25rem] bg-gradient-to-br from-[#0E7C66]/35 via-[#C9A227]/25 to-[#0A1628]/30 opacity-45 blur-3xl"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -left-5 -top-5 h-28 w-28 rounded-tl-[2.5rem] border-l-2 border-t-2 border-[#C9A227]/70"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -bottom-5 -right-5 h-28 w-28 rounded-br-[2.5rem] border-b-2 border-r-2 border-[#0E7C66]/70"
              aria-hidden="true"
            />

            <div className="group relative aspect-[4/5] overflow-hidden rounded-[2.5rem] border border-[var(--border)] bg-[var(--bg-soft)] shadow-2xl shadow-black/[0.16] ring-1 ring-inset ring-white/[0.08]">
              {principal?.image ? (
                <Image
                  src={principal.image}
                  alt={`${name}, ${designation} of ${SCHOOL.name}`}
                  fill
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover transition duration-[1100ms] ease-out group-hover:scale-[1.065]"
                />
              ) : (
                <div className="absolute inset-0 grid place-items-center overflow-hidden bg-gradient-to-br from-[#050B14] via-[#0A3D36] to-[#0E7C66] text-white">
                  <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#C9A227]/25 blur-[80px]" />
                  <div className="absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-emerald-400/20 blur-[80px]" />
                  <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.055)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.055)_1px,transparent_1px)] bg-[size:54px_54px] [mask-image:radial-gradient(circle_at_center,black,transparent_78%)]" />
                  <div className="relative text-center">
                    <div className="mx-auto mb-6 flex h-28 w-28 items-center justify-center rounded-[2rem] border border-white/20 bg-white/10 text-5xl font-black tracking-tight shadow-2xl backdrop-blur-xl">
                      {getInitials(principal?.name)}
                    </div>
                    <p className="px-8 text-sm font-black uppercase tracking-[0.24em] text-white/70">
                      {SCHOOL.shortName}
                    </p>
                    <p className="mt-2 text-xs font-bold uppercase tracking-[0.18em] text-[#EED47F]">
                      {SCHOOL.motto}
                    </p>
                  </div>
                </div>
              )}

              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050B14]/85 via-[#050B14]/10 to-transparent" />
              <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/45 to-transparent" />
              <div className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/[0.14] to-transparent transition duration-1000 group-hover:translate-x-full" />

              {/* Floating identity card */}
              <motion.div
                initial={reduceMotion ? false : { opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.65, delay: 0.28, ease: EASE }}
                className="absolute inset-x-5 bottom-5 rounded-[1.6rem] border border-white/18 bg-[#050B14]/58 p-5 text-white shadow-2xl backdrop-blur-2xl sm:inset-x-6 sm:bottom-6"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="mb-2 flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.22em] text-[#EED47F]">
                      <Crown className="h-3.5 w-3.5" />
                      {designation}
                    </p>
                    <p className="truncate text-2xl font-black tracking-tight sm:text-3xl">
                      {name}
                    </p>
                    <p className="mt-1.5 flex items-center gap-2 text-sm font-semibold text-white/70">
                      <Landmark className="h-4 w-4 shrink-0 text-emerald-300" />
                      <span className="truncate">{SCHOOL.name}</span>
                    </p>
                  </div>

                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#C9A227]/40 bg-[#C9A227]/15 text-[#EED47F] shadow-lg">
                    <BadgeCheck className="h-6 w-6" />
                  </span>
                </div>

                <div className="mt-5 flex flex-wrap gap-2 border-t border-white/12 pt-4">
                  <span className="rounded-full bg-white/10 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.14em] text-white/85">
                    EIIN {SCHOOL.eiin}
                  </span>
                  <span className="rounded-full bg-white/10 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.14em] text-white/85">
                    Est. {SCHOOL.established}
                  </span>
                  <span className="rounded-full bg-[#C9A227]/18 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.14em] text-[#EED47F]">
                    Classes 6–10
                  </span>
                </div>
              </motion.div>
            </div>

            {/* Floating motto badge */}
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, scale: 0.82, rotate: -5 }}
              whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.62, delay: 0.42, ease: EASE }}
              className="absolute -right-3 top-8 hidden rounded-2xl border border-[#C9A227]/35 bg-[var(--card)]/90 px-4 py-3 shadow-2xl shadow-black/[0.12] backdrop-blur-xl sm:block lg:-right-7"
            >
              <p className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.18em] text-[#A98714] dark:text-[#EED47F]">
                <Sparkles className="h-4 w-4" />
                School Motto
              </p>
              <p className="mt-1 text-sm font-black text-[var(--fg)]">
                {SCHOOL.motto}
              </p>
            </motion.div>
          </motion.div>

          {/* Message */}
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, x: 46 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-70px" }}
            transition={{ duration: 0.78, delay: 0.14, ease: EASE }}
            className="order-2 lg:col-span-7"
          >
            <div className="mb-7 flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--card)]/75 px-4 py-2 shadow-sm ring-1 ring-inset ring-white/[0.04] backdrop-blur-xl">
                <Sparkles className="h-3.5 w-3.5 text-[#0E7C66]" strokeWidth={2.5} />
                <span className="text-[10px] font-black uppercase tracking-[0.18em] text-[var(--fg)]">
                  Principal, {SCHOOL.shortName}
                </span>
              </span>

              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-600/20 bg-emerald-600/10 px-4 py-2 ring-1 ring-inset ring-emerald-600/15">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-300" strokeWidth={2.5} />
                <span className="text-[10px] font-black uppercase tracking-[0.15em] text-emerald-700 dark:text-emerald-300">
                  District Administration School
                </span>
              </span>
            </div>

            <h3 className="font-display break-words text-4xl font-black leading-[1.04] tracking-[-0.04em] text-[var(--fg)] sm:text-5xl lg:text-6xl">
              {name}
            </h3>

            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
              <p className="text-lg font-black tracking-tight text-[#0E7C66] dark:text-emerald-300 sm:text-xl">
                {designation}
              </p>
              <span className="hidden h-5 w-px bg-[var(--border)] sm:block" />
              <p className="inline-flex items-center gap-2 text-sm font-bold text-[var(--fg-muted)]">
                <MapPin className="h-4 w-4 text-[#C9A227]" />
                Netrokona Sadar, Netrokona
              </p>
            </div>

            {/* Credentials */}
            {credentials.length > 0 ? (
              <div
                className={`mt-8 grid gap-3 ${
                  credentials.length === 1
                    ? "sm:grid-cols-1"
                    : credentials.length === 2
                      ? "sm:grid-cols-2"
                      : "sm:grid-cols-3"
                }`}
              >
                {credentials.map((credential, index) => {
                  const Icon = credential.icon;
                  return (
                    <motion.div
                      key={credential.label}
                      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{
                        duration: 0.5,
                        delay: 0.2 + index * 0.07,
                        ease: EASE,
                      }}
                      className="group rounded-2xl border border-[var(--border)] bg-[var(--card)]/70 p-4 shadow-lg shadow-black/[0.03] backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                    >
                      <div
                        className={`mb-3 flex h-10 w-10 items-center justify-center rounded-xl ${credential.background} ${credential.accent} transition duration-300 group-hover:-rotate-3 group-hover:scale-110`}
                      >
                        <Icon className="h-5 w-5" strokeWidth={2.3} />
                      </div>
                      <p className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)]">
                        {credential.label}
                      </p>
                      <p className="mt-1.5 line-clamp-2 text-sm font-black leading-relaxed text-[var(--fg)]">
                        {credential.value}
                      </p>
                    </motion.div>
                  );
                })}
              </div>
            ) : null}

            {/* Quoted message */}
            <div className="group relative mt-8 overflow-hidden rounded-[2rem] border border-[var(--border)] bg-[var(--card)]/75 p-6 shadow-2xl shadow-black/[0.06] ring-1 ring-inset ring-white/[0.04] backdrop-blur-2xl sm:p-9">
              <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#C9A227]/70 to-transparent" />
              <div className="pointer-events-none absolute bottom-0 left-0 top-0 w-1.5 bg-gradient-to-b from-[#0E7C66] via-[#C9A227] to-transparent" />
              <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-[#0E7C66]/10 blur-[75px] transition duration-700 group-hover:bg-[#0E7C66]/18" />
              <Quote
                className="pointer-events-none absolute -left-3 -top-4 h-28 w-28 text-[#0E7C66]/[0.08] transition duration-500 group-hover:text-[#0E7C66]/[0.14]"
                fill="currentColor"
                aria-hidden="true"
              />

              <div className="relative z-10">
                <div className="mb-6 flex items-center justify-between gap-4">
                  <p className="flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.22em] text-[#A98714] dark:text-[#EED47F]">
                    <Quote className="h-4 w-4" fill="currentColor" />
                    Principal&apos;s Message
                  </p>
                  <span className="hidden rounded-full border border-[var(--border)] bg-[var(--bg)]/70 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.14em] text-[var(--fg-muted)] sm:inline-flex">
                    {SCHOOL.motto}
                  </span>
                </div>

                <AnimatePresence mode="wait" initial={false}>
                  <motion.blockquote
                    key={expanded ? "expanded" : "collapsed"}
                    initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
                    transition={{ duration: 0.42, ease: EASE }}
                    className="space-y-5"
                  >
                    {paragraphs.map((paragraph, index) => (
                      <p
                        key={`${index}-${paragraph.slice(0, 24)}`}
                        className={`font-medium leading-[1.85] text-[var(--fg-muted)] ${
                          index === 0
                            ? "text-lg text-[var(--fg)]/85 sm:text-xl sm:leading-[1.8]"
                            : "text-base sm:text-lg"
                        }`}
                      >
                        {index === 0 ? (
                          <span className="mr-1 text-[#C9A227]">“</span>
                        ) : null}
                        {paragraph}
                        {index === paragraphs.length - 1 ? (
                          <span className="ml-1 text-[#C9A227]">”</span>
                        ) : null}
                      </p>
                    ))}
                  </motion.blockquote>
                </AnimatePresence>

                {isLongMessage ? (
                  <button
                    type="button"
                    onClick={() => setExpanded((value) => !value)}
                    aria-expanded={expanded}
                    className="mt-6 inline-flex items-center gap-2 rounded-xl border border-[#0E7C66]/25 bg-[#0E7C66]/[0.07] px-4 py-2.5 text-xs font-black uppercase tracking-[0.14em] text-[#0E7C66] transition hover:-translate-y-0.5 hover:bg-[#0E7C66]/12 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7C66] dark:text-emerald-300"
                  >
                    {expanded ? "Show Less" : "Continue Reading"}
                    <ChevronDown
                      className={`h-4 w-4 transition-transform duration-300 ${
                        expanded ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                ) : null}

                <div className="mt-8 flex flex-col gap-5 border-t border-[var(--border)] pt-6 sm:flex-row sm:items-end sm:justify-between">
                  <div className="min-w-0">
                    <p className="font-display truncate text-3xl font-semibold italic tracking-tight text-[var(--fg)]">
                      {name}
                    </p>
                    <p className="mt-1.5 text-[10px] font-black uppercase tracking-[0.2em] text-[var(--fg-muted)]">
                      {designation} · {SCHOOL.name}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => copyText("message")}
                      aria-label="Copy principal's message"
                      title="Copy message"
                      className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg)]/75 text-[var(--fg-muted)] transition hover:-translate-y-0.5 hover:border-[#C9A227]/55 hover:text-[#A98714] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A227]"
                    >
                      {copied === "message" ? (
                        <Check className="h-5 w-5 text-[#0E7C66]" />
                      ) : (
                        <Copy className="h-5 w-5" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => copyText("profile")}
                      aria-label="Copy principal profile link"
                      title="Copy profile link"
                      className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg)]/75 text-[var(--fg-muted)] transition hover:-translate-y-0.5 hover:border-[#0E7C66]/50 hover:text-[#0E7C66] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7C66]"
                    >
                      {copied === "profile" ? (
                        <Check className="h-5 w-5 text-[#0E7C66]" />
                      ) : (
                        <BadgeCheck className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Contact details */}
            {(cleanText(principal?.email) || cleanText(principal?.phone)) && (
              <div className="mt-5 flex flex-wrap gap-3">
                {cleanText(principal?.email) ? (
                  <a
                    href={`mailto:${cleanText(principal?.email)}`}
                    className="inline-flex min-w-0 items-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--card)]/70 px-4 py-3 text-sm font-bold text-[var(--fg-muted)] backdrop-blur-xl transition hover:-translate-y-0.5 hover:border-[#0E7C66]/45 hover:text-[#0E7C66] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7C66]"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-[#0E7C66]" />
                    <span className="truncate">
                      {cleanText(principal?.email)}
                    </span>
                  </a>
                ) : null}

                {cleanText(principal?.phone) ? (
                  <a
                    href={`tel:${cleanText(principal?.phone).replace(/\s+/g, "")}`}
                    className="inline-flex items-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--card)]/70 px-4 py-3 text-sm font-bold text-[var(--fg-muted)] backdrop-blur-xl transition hover:-translate-y-0.5 hover:border-[#C9A227]/55 hover:text-[#A98714] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A227]"
                  >
                    <Phone className="h-4 w-4 shrink-0 text-[#C9A227]" />
                    {cleanText(principal?.phone)}
                  </a>
                ) : null}
              </div>
            )}

            {/* Actions */}
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href={resolvedProfileHref}
                className="group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-[#0E7C66] via-[#0A4D5C] to-[#0A1628] px-7 py-4 text-sm font-black text-white shadow-xl shadow-[#0E7C66]/25 ring-1 ring-inset ring-white/20 transition duration-300 hover:-translate-y-0.5 hover:shadow-2xl hover:shadow-[#0E7C66]/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7C66] focus-visible:ring-offset-2 active:translate-y-0"
              >
                <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition duration-1000 group-hover:translate-x-full" />
                <span className="relative">Read Full Profile</span>
                <ArrowRight
                  className="relative h-4 w-4 transition-transform group-hover:translate-x-1"
                  strokeWidth={2.5}
                />
              </Link>

              <Link
                href={contactHref}
                className="group inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--card)]/75 px-7 py-4 text-sm font-black text-[var(--fg)] shadow-lg shadow-black/[0.04] backdrop-blur-xl transition duration-300 hover:-translate-y-0.5 hover:border-[#C9A227]/55 hover:text-[#A98714] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A227] dark:hover:text-[#EED47F]"
              >
                <Mail className="h-4 w-4 transition-transform group-hover:-rotate-3 group-hover:scale-110" />
                Contact the School
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Leadership values */}
        {showValues ? (
          <div className="mt-16 grid gap-4 md:grid-cols-3 lg:mt-20">
            {LEADERSHIP_VALUES.map((value, index) => {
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

        {/* School statistics strip */}
        {showSchoolStats ? (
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

            <div className="relative grid items-center gap-7 lg:grid-cols-[1.25fr_2fr]">
              <div className="flex items-center gap-4">
                <span className="hidden h-16 w-16 shrink-0 items-center justify-center rounded-[1.4rem] border border-[#C9A227]/35 bg-[#C9A227]/12 text-[#EED47F] shadow-xl shadow-black/20 sm:flex">
                  <Trophy className="h-8 w-8" />
                </span>
                <div>
                  <p className="text-lg font-black tracking-tight sm:text-xl">
                    {SCHOOL.name}
                  </p>
                  <p className="mt-1 text-sm font-medium leading-relaxed text-white/65">
                    The only secondary school run by the Netrokona District
                    Administration.
                  </p>
                  <p className="mt-2 inline-flex items-center gap-2 text-xs font-bold text-white/55">
                    <Award className="h-4 w-4 text-[#EED47F]" />
                    {SCHOOL.motto}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {SCHOOL_STATS.map((stat) => {
                  const Icon = stat.icon;
                  return (
                    <div
                      key={stat.label}
                      className="group rounded-2xl border border-white/10 bg-white/[0.055] p-4 text-center backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:border-[#C9A227]/40 hover:bg-white/[0.09]"
                    >
                      <Icon className="mx-auto mb-2.5 h-5 w-5 text-[#EED47F] transition duration-300 group-hover:scale-110" />
                      <p className="text-2xl font-black tracking-tight">
                        {stat.value}
                      </p>
                      <p className="mt-1 text-[10px] font-black uppercase tracking-[0.16em] text-white/55">
                        {stat.label}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        ) : null}
      </div>
    </section>
  );
}

export default Principal;
