"use client";

/* Aurum Prime X component layer — premium navy, emerald, gold and cream design. */

/* ============================================================================
 * NETROKONA COLLECTORATE SCHOOL — PREMIUM INSTITUTIONAL PARTNERS
 * ----------------------------------------------------------------------------
 * Institution : Netrokona Collectorate School (EIIN 138346 · Established 2016)
 * Identity    : The only secondary school run by the Netrokona District
 *               Administration
 * Motto       : Knowledge · Discipline · Service
 * Language    : 100% English
 * Design      : Aurum Prime X — deep navy, emerald, antique gold and warm cream
 * Motion      : Dual-direction infinite marquees, pause controls, animated
 *               partner selection, detail transitions and hover illumination
 *
 * Existing usage remains valid:
 *   <Partners />
 * ========================================================================== */

import { useMemo, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BadgeCheck,
  BookMarked,
  BookOpen,
  Building2,
  ClipboardCheck,
  Flag,
  GraduationCap,
  Handshake,
  Landmark,
  Library,
  Network,
  Pause,
  Play,
  School,
  ScrollText,
  ShieldCheck,
  Sparkles,
  Users,
  type LucideIcon,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

/* ============================================================================
 * TYPES
 * ========================================================================== */

export interface InstitutionalPartner {
  id: string;
  name: string;
  shortName: string;
  role: string;
  category: string;
  description: string;
  contribution: string;
  icon: LucideIcon;
  accent: string;
  softBackground: string;
  iconBackground: string;
  hoverBackground: string;
  ring: string;
  glow: string;
  borderHover: string;
}

export interface PartnersProps {
  partners?: readonly InstitutionalPartner[];
  className?: string;
  marqueeDuration?: number;
  showDetailPanel?: boolean;
  showGovernancePillars?: boolean;
}

interface GovernancePillar {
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
} as const;

const DEFAULT_PARTNERS: InstitutionalPartner[] = [
  {
    id: "district-administration-netrokona",
    name: "District Administration, Netrokona",
    shortName: "District Administration",
    role: "Founding and Governing Authority",
    category: "Governance",
    description:
      "The district administration provides the institutional foundation, leadership and public-service direction behind Netrokona Collectorate School.",
    contribution:
      "Governance, institutional oversight and community leadership",
    icon: Landmark,
    accent: "text-[#0E7C66] dark:text-emerald-300",
    softBackground: "bg-[#0E7C66]/10",
    iconBackground: "bg-[#0E7C66]/12 text-[#0E7C66] dark:text-emerald-300",
    hoverBackground: "group-hover:bg-[#0E7C66]",
    ring: "ring-[#0E7C66]/20",
    glow: "bg-[#0E7C66]/15",
    borderHover: "hover:border-[#0E7C66]/45",
  },
  {
    id: "ministry-of-education",
    name: "Ministry of Education",
    shortName: "Ministry of Education",
    role: "National Education Leadership",
    category: "National Policy",
    description:
      "National education policy and strategic direction shape the school's commitment to quality, equity and future-ready learning.",
    contribution: "Education policy, national priorities and reform direction",
    icon: GraduationCap,
    accent: "text-[#A98714] dark:text-[#EED47F]",
    softBackground: "bg-[#C9A227]/12",
    iconBackground: "bg-[#C9A227]/14 text-[#A98714] dark:text-[#EED47F]",
    hoverBackground: "group-hover:bg-[#C9A227]",
    ring: "ring-[#C9A227]/25",
    glow: "bg-[#C9A227]/18",
    borderHover: "hover:border-[#C9A227]/55",
  },
  {
    id: "directorate-secondary-higher-education",
    name: "Directorate of Secondary and Higher Education",
    shortName: "Secondary & Higher Education",
    role: "Secondary Education Oversight",
    category: "Academic Administration",
    description:
      "Secondary education administration supports institutional standards, teacher development and a disciplined academic environment.",
    contribution:
      "Institutional standards, supervision and academic administration",
    icon: ShieldCheck,
    accent: "text-blue-600 dark:text-blue-300",
    softBackground: "bg-blue-500/10",
    iconBackground: "bg-blue-500/12 text-blue-600 dark:text-blue-300",
    hoverBackground: "group-hover:bg-blue-600",
    ring: "ring-blue-500/20",
    glow: "bg-blue-500/15",
    borderHover: "hover:border-blue-500/45",
  },
  {
    id: "mymensingh-education-board",
    name: "Mymensingh Education Board",
    shortName: "Mymensingh Board",
    role: "Examination and Certification",
    category: "Assessment",
    description:
      "The education board framework supports recognised assessment, public examinations and academic certification for secondary learners.",
    contribution: "Examinations, assessment standards and certification",
    icon: School,
    accent: "text-violet-600 dark:text-violet-300",
    softBackground: "bg-violet-500/10",
    iconBackground: "bg-violet-500/12 text-violet-600 dark:text-violet-300",
    hoverBackground: "group-hover:bg-violet-600",
    ring: "ring-violet-500/20",
    glow: "bg-violet-500/15",
    borderHover: "hover:border-violet-500/45",
  },
  {
    id: "national-curriculum-textbook-board",
    name: "National Curriculum and Textbook Board",
    shortName: "National Curriculum",
    role: "Curriculum and Learning Resources",
    category: "Curriculum",
    description:
      "The national curriculum provides the learning pathway through which students build knowledge, skills, values and confidence.",
    contribution: "Curriculum framework, textbooks and learning outcomes",
    icon: BookOpen,
    accent: "text-rose-600 dark:text-rose-300",
    softBackground: "bg-rose-500/10",
    iconBackground: "bg-rose-500/12 text-rose-600 dark:text-rose-300",
    hoverBackground: "group-hover:bg-rose-600",
    ring: "ring-rose-500/20",
    glow: "bg-rose-500/15",
    borderHover: "hover:border-rose-500/45",
  },
  {
    id: "government-of-bangladesh",
    name: "Government of Bangladesh",
    shortName: "Govt. of Bangladesh",
    role: "Public Service and National Development",
    category: "Public Service",
    description:
      "As a public institution, the school contributes to national development by preparing disciplined, capable and service-minded citizens.",
    contribution: "Public education, national values and citizen development",
    icon: Building2,
    accent: "text-indigo-600 dark:text-indigo-300",
    softBackground: "bg-indigo-500/10",
    iconBackground: "bg-indigo-500/12 text-indigo-600 dark:text-indigo-300",
    hoverBackground: "group-hover:bg-indigo-600",
    ring: "ring-indigo-500/20",
    glow: "bg-indigo-500/15",
    borderHover: "hover:border-indigo-500/45",
  },
];

const GOVERNANCE_PILLARS: GovernancePillar[] = [
  {
    title: "Trusted Governance",
    description:
      "District-led administration with a clear public-service mission.",
    icon: Landmark,
    accent: "text-[#0E7C66] dark:text-emerald-300",
    background: "bg-[#0E7C66]/10",
  },
  {
    title: "Academic Standards",
    description:
      "Recognised curriculum, assessment and secondary education pathways.",
    icon: ClipboardCheck,
    accent: "text-blue-600 dark:text-blue-300",
    background: "bg-blue-500/10",
  },
  {
    title: "Character and Discipline",
    description:
      "A school culture shaped by responsibility, respect and service.",
    icon: ShieldCheck,
    accent: "text-[#A98714] dark:text-[#EED47F]",
    background: "bg-[#C9A227]/12",
  },
  {
    title: "Community Confidence",
    description:
      "A campus connected to families, students and the wider district.",
    icon: Users,
    accent: "text-violet-600 dark:text-violet-300",
    background: "bg-violet-500/10",
  },
];

const TRUST_POINTS = [
  "District Administration School",
  "EIIN 138346",
  "Established 2016",
  "Classes 6–10",
  "600+ Students",
  "19 Teachers",
] as const;

/* ============================================================================
 * PARTNER CARD
 * ========================================================================== */

function PartnerCard({
  partner,
  selected,
  onSelect,
  duplicate = false,
}: {
  partner: InstitutionalPartner;
  selected: boolean;
  onSelect: (partner: InstitutionalPartner) => void;
  duplicate?: boolean;
}) {
  const Icon = partner.icon;

  return (
    <button
      type="button"
      onClick={() => onSelect(partner)}
      aria-pressed={selected}
      aria-hidden={duplicate || undefined}
      tabIndex={duplicate ? -1 : 0}
      className={`group relative flex min-w-[19rem] items-center gap-4 overflow-hidden rounded-[1.75rem] border bg-[var(--card)]/80 px-5 py-4 text-left shadow-lg shadow-black/[0.035] ring-1 ring-inset ring-white/[0.04] backdrop-blur-xl transition duration-500 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-black/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7C66] focus-visible:ring-offset-2 sm:min-w-[22rem] ${partner.borderHover} ${
        selected
          ? "border-[#C9A227]/60 shadow-[#C9A227]/10"
          : "border-[var(--border)]"
      }`}
    >
      <span className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent" />
      <span
        className={`pointer-events-none absolute -right-10 -top-12 h-32 w-32 rounded-full blur-3xl transition duration-500 ${partner.glow} ${
          selected ? "opacity-100" : "opacity-0 group-hover:opacity-100"
        }`}
      />
      <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/[0.13] to-transparent transition duration-1000 group-hover:translate-x-full" />

      {selected ? (
        <span className="absolute right-4 top-4 flex h-6 w-6 items-center justify-center rounded-full bg-[#C9A227] text-[#0A1628] shadow-lg shadow-[#C9A227]/30">
          <BadgeCheck className="h-3.5 w-3.5" strokeWidth={2.6} />
        </span>
      ) : null}

      <span
        className={`relative grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-2xl ring-1 transition duration-500 group-hover:-rotate-3 group-hover:scale-110 group-hover:text-white group-hover:ring-0 ${partner.iconBackground} ${partner.hoverBackground} ${partner.ring}`}
      >
        <span className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/25 via-transparent to-transparent" />
        <Icon className="relative h-7 w-7" strokeWidth={2.35} />
      </span>

      <span className="relative min-w-0 flex-1 pr-5">
        <span className="block truncate text-base font-black tracking-tight text-[var(--fg)] transition duration-300 group-hover:text-[#0E7C66] dark:group-hover:text-emerald-300">
          {partner.shortName}
        </span>
        <span className="mt-1 block truncate text-xs font-bold uppercase tracking-[0.13em] text-[var(--fg-muted)]">
          {partner.category}
        </span>
        <span className="mt-1.5 line-clamp-1 block text-[13px] font-medium text-[var(--fg-muted)]">
          {partner.role}
        </span>
      </span>

      <ArrowUpRight className="relative h-5 w-5 shrink-0 text-[var(--fg-muted)] opacity-45 transition duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#0E7C66] group-hover:opacity-100" />
    </button>
  );
}

function PartnerMarqueeRow({
  partners,
  selectedId,
  onSelect,
  duration,
  paused,
  reverse = false,
}: {
  partners: readonly InstitutionalPartner[];
  selectedId: string;
  onSelect: (partner: InstitutionalPartner) => void;
  duration: number;
  paused: boolean;
  reverse?: boolean;
}) {
  const duplicatedPartners = [...partners, ...partners];

  return (
    <div className="group/marquee relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
      <div
        className={`ncs-partner-marquee flex w-max gap-5 py-3 pr-5 ${
          reverse ? "ncs-partner-marquee-reverse" : ""
        }`}
        style={{
          animationDuration: `${duration}s`,
          animationPlayState: paused ? "paused" : "running",
        }}
      >
        {duplicatedPartners.map((partner, index) => (
          <PartnerCard
            key={`${partner.id}-${index}`}
            partner={partner}
            selected={selectedId === partner.id}
            onSelect={onSelect}
            duplicate={index >= partners.length}
          />
        ))}
      </div>
    </div>
  );
}

/* ============================================================================
 * MAIN PARTNERS SECTION
 * ========================================================================== */

export function Partners({
  partners = DEFAULT_PARTNERS,
  className = "",
  marqueeDuration = 38,
  showDetailPanel = true,
  showGovernancePillars = true,
}: PartnersProps) {
  const reduceMotion = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const [selectedId, setSelectedId] = useState(
    partners[0]?.id || DEFAULT_PARTNERS[0].id,
  );

  const safePartners = partners.length > 0 ? partners : DEFAULT_PARTNERS;

  const selectedPartner = useMemo(
    () =>
      safePartners.find((partner) => partner.id === selectedId) ||
      safePartners[0],
    [safePartners, selectedId],
  );

  const reversedPartners = useMemo(
    () => [...safePartners].reverse(),
    [safePartners],
  );

  const SelectedIcon = selectedPartner.icon;
  const animationPaused = paused || Boolean(reduceMotion);

  return (
    <section
      className={`relative overflow-hidden border-y border-[var(--border)] bg-[var(--bg)] py-20 lg:py-28 ${className}`}
      aria-labelledby="partners-title"
    >
      <style>{`
        @keyframes ncs-partner-scroll {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
        @keyframes ncs-partner-scroll-reverse {
          from { transform: translateX(-50%); }
          to { transform: translateX(0); }
        }
        .ncs-partner-marquee {
          animation-name: ncs-partner-scroll;
          animation-timing-function: linear;
          animation-iteration-count: infinite;
          will-change: transform;
        }
        .ncs-partner-marquee-reverse {
          animation-name: ncs-partner-scroll-reverse;
        }
        .group\\/marquee:hover .ncs-partner-marquee,
        .group\\/marquee:focus-within .ncs-partner-marquee {
          animation-play-state: paused !important;
        }
        @media (prefers-reduced-motion: reduce) {
          .ncs-partner-marquee {
            animation: none !important;
            transform: none !important;
          }
        }
      `}</style>

      {/* Ambient premium background */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#C9A227]/55 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#0E7C66]/45 to-transparent" />
        <div className="absolute left-1/4 top-1/2 h-[28rem] w-[28rem] -translate-y-1/2 rounded-full bg-[#0E7C66]/[0.08] blur-[110px]" />
        <div className="absolute right-1/4 top-1/2 h-[28rem] w-[28rem] -translate-y-1/2 rounded-full bg-[#C9A227]/[0.09] blur-[110px]" />
        <div className="absolute left-1/2 top-1/2 h-[22rem] w-[42rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#0A1628]/[0.06] blur-[130px] dark:bg-blue-500/[0.06]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] bg-[size:76px_76px] opacity-[0.13] [mask-image:radial-gradient(ellipse_72%_60%_at_50%_45%,black,transparent)]" />
        <div className="absolute left-1/2 top-16 h-px w-[min(68rem,90vw)] -translate-x-1/2 bg-gradient-to-r from-transparent via-[#C9A227]/40 to-transparent" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.72, ease: EASE }}
          className="mx-auto mb-12 flex max-w-4xl flex-col items-center text-center lg:mb-14"
        >
          <div className="relative mb-6 inline-flex items-center gap-2.5 rounded-full border border-[var(--border)] bg-[var(--card)]/80 px-4 py-2 shadow-lg shadow-black/[0.04] ring-1 ring-inset ring-white/[0.05] backdrop-blur-xl">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0E7C66]/10 text-[#0E7C66]">
              <Handshake className="h-3.5 w-3.5" strokeWidth={2.5} />
            </span>
            <span className="text-[11px] font-black uppercase tracking-[0.24em] text-[var(--fg-muted)]">
              Institutional Guidance & Support
            </span>
            <Sparkles className="h-3.5 w-3.5 text-[#C9A227]" strokeWidth={2.5} />
          </div>

          <p className="mb-4 flex items-center gap-3 text-[11px] font-black uppercase tracking-[0.28em] text-[#A98714] dark:text-[#EED47F]">
            <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#C9A227]" />
            {SCHOOL.shortName} · EIIN {SCHOOL.eiin}
            <span className="h-px w-8 bg-gradient-to-l from-transparent to-[#C9A227]" />
          </p>

          <h2
            id="partners-title"
            className="max-w-3xl text-4xl font-black leading-[1.06] tracking-[-0.04em] text-[var(--fg)] sm:text-5xl lg:text-6xl"
          >
            Guided & Supported by{" "}
            <span className="gradient-text bg-gradient-to-r from-[#0E7C66] via-[#12947A] to-[#C9A227] bg-clip-text text-transparent">
              Leading Institutions
            </span>
          </h2>

          <p className="mt-6 max-w-2xl text-base font-medium leading-relaxed text-[var(--fg-muted)] sm:text-lg">
            {SCHOOL.name} stands within a trusted framework of district
            leadership, national education policy, recognised curriculum and
            public-service values.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5">
            {TRUST_POINTS.map((point) => (
              <span
                key={point}
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--card)]/70 px-3.5 py-2 text-[11px] font-black uppercase tracking-[0.13em] text-[var(--fg-muted)] backdrop-blur-xl transition hover:border-[#C9A227]/45 hover:text-[var(--fg)]"
              >
                <BadgeCheck className="h-3.5 w-3.5 text-[#0E7C66]" />
                {point}
              </span>
            ))}
          </div>
        </motion.div>

        {/* Marquee controls */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 px-1">
          <p className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-[0.18em] text-[var(--fg-muted)]">
            <Network className="h-4 w-4 text-[#0E7C66]" />
            Select an institution to explore its role
          </p>

          {!reduceMotion ? (
            <button
              type="button"
              onClick={() => setPaused((value) => !value)}
              aria-pressed={paused}
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--card)]/80 px-4 py-2.5 text-xs font-black uppercase tracking-[0.13em] text-[var(--fg-muted)] shadow-sm backdrop-blur-xl transition hover:-translate-y-0.5 hover:border-[#0E7C66]/45 hover:text-[#0E7C66] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7C66]"
            >
              {paused ? (
                <>
                  <Play className="h-4 w-4" fill="currentColor" />
                  Resume Motion
                </>
              ) : (
                <>
                  <Pause className="h-4 w-4" fill="currentColor" />
                  Pause Motion
                </>
              )}
            </button>
          ) : null}
        </div>

        {/* Dual-direction marquees / reduced-motion grid */}
        {reduceMotion ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {safePartners.map((partner) => (
              <PartnerCard
                key={partner.id}
                partner={partner}
                selected={selectedId === partner.id}
                onSelect={(item) => setSelectedId(item.id)}
              />
            ))}
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.72, ease: EASE }}
            className="relative overflow-hidden rounded-[2.25rem] border border-[var(--border)] bg-[var(--card)]/35 py-3 shadow-2xl shadow-black/[0.045] backdrop-blur-xl"
          >
            <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px bg-gradient-to-r from-transparent via-[#C9A227]/60 to-transparent" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-px bg-gradient-to-r from-transparent via-[#0E7C66]/50 to-transparent" />

            <PartnerMarqueeRow
              partners={safePartners}
              selectedId={selectedId}
              onSelect={(partner) => setSelectedId(partner.id)}
              duration={marqueeDuration}
              paused={animationPaused}
            />

            <div className="mx-8 h-px bg-gradient-to-r from-transparent via-[var(--border)] to-transparent" />

            <PartnerMarqueeRow
              partners={reversedPartners}
              selectedId={selectedId}
              onSelect={(partner) => setSelectedId(partner.id)}
              duration={marqueeDuration + 7}
              paused={animationPaused}
              reverse
            />
          </motion.div>
        )}

        {/* Selected institution detail */}
        {showDetailPanel ? (
          <div className="mt-8">
            <AnimatePresence mode="wait" initial={false}>
              <motion.article
                key={selectedPartner.id}
                initial={
                  reduceMotion ? false : { opacity: 0, y: 28, scale: 0.985 }
                }
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={
                  reduceMotion
                    ? undefined
                    : { opacity: 0, y: -18, scale: 0.99 }
                }
                transition={{ duration: 0.52, ease: EASE }}
                className="group relative overflow-hidden rounded-[2.25rem] border border-[var(--border)] bg-[var(--card)]/80 shadow-2xl shadow-black/[0.06] backdrop-blur-2xl"
                aria-live="polite"
              >
                <div className="pointer-events-none absolute inset-0" aria-hidden="true">
                  <div
                    className={`absolute -right-28 -top-28 h-80 w-80 rounded-full blur-[95px] ${selectedPartner.glow}`}
                  />
                  <div className="absolute -bottom-32 -left-24 h-72 w-72 rounded-full bg-[#C9A227]/12 blur-[90px]" />
                  <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#0E7C66] via-[#C9A227] to-[#0A1628]" />
                  <div className="absolute right-8 top-8 hidden select-none text-[8rem] font-black leading-none tracking-tighter text-[var(--fg)]/[0.035] lg:block">
                    {selectedPartner.shortName.charAt(0)}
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
                    transition={{
                      duration: 0.58,
                      delay: 0.08,
                      ease: EASE,
                    }}
                    className={`relative grid h-24 w-24 shrink-0 place-items-center overflow-hidden rounded-[2rem] shadow-2xl ring-1 sm:h-28 sm:w-28 ${selectedPartner.iconBackground} ${selectedPartner.ring}`}
                  >
                    <span className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/30 via-transparent to-transparent" />
                    <span className="pointer-events-none absolute -right-7 -top-7 h-20 w-20 rounded-full bg-white/25 blur-2xl" />
                    <SelectedIcon
                      className="relative h-12 w-12 sm:h-14 sm:w-14"
                      strokeWidth={2.1}
                    />
                  </motion.div>

                  <div className="min-w-0">
                    <div className="mb-4 flex flex-wrap items-center gap-2.5">
                      <span
                        className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[11px] font-black uppercase tracking-[0.15em] ${selectedPartner.softBackground} ${selectedPartner.accent}`}
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        {selectedPartner.category}
                      </span>
                      <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg)]/70 px-3.5 py-1.5 text-[11px] font-black uppercase tracking-[0.15em] text-[var(--fg-muted)]">
                        <BadgeCheck className="h-3.5 w-3.5 text-[#0E7C66]" />
                        Institutional Support
                      </span>
                    </div>

                    <h3 className="max-w-3xl text-3xl font-black leading-[1.12] tracking-[-0.035em] text-[var(--fg)] sm:text-4xl">
                      {selectedPartner.name}
                    </h3>

                    <p
                      className={`mt-3 text-sm font-black uppercase tracking-[0.16em] ${selectedPartner.accent}`}
                    >
                      {selectedPartner.role}
                    </p>

                    <p className="mt-5 max-w-3xl text-base font-medium leading-8 text-[var(--fg-muted)] sm:text-lg sm:leading-9">
                      {selectedPartner.description}
                    </p>

                    <div className="mt-6 flex items-start gap-3 rounded-2xl border border-[var(--border)] bg-[var(--bg)]/60 p-4 backdrop-blur sm:items-center">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0A1628] text-[#EED47F] shadow-lg shadow-[#0A1628]/20">
                        <Award className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[var(--fg-muted)]">
                          Contribution to the School
                        </p>
                        <p className="mt-1 text-sm font-black leading-relaxed text-[var(--fg)] sm:text-base">
                          {selectedPartner.contribution}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-row gap-2 lg:flex-col">
                    {safePartners.map((partner) => {
                      const Icon = partner.icon;
                      const active = partner.id === selectedPartner.id;

                      return (
                        <button
                          key={partner.id}
                          type="button"
                          onClick={() => setSelectedId(partner.id)}
                          aria-label={`View ${partner.name}`}
                          aria-pressed={active}
                          title={partner.shortName}
                          className={`flex h-11 w-11 items-center justify-center rounded-2xl border transition duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7C66] ${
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

        {/* Governance pillars */}
        {showGovernancePillars ? (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {GOVERNANCE_PILLARS.map((pillar, index) => {
              const Icon = pillar.icon;

              return (
                <motion.article
                  key={pillar.title}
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
                    className={`relative mb-5 flex h-14 w-14 items-center justify-center rounded-2xl ${pillar.background} ${pillar.accent} transition duration-500 group-hover:-rotate-3 group-hover:scale-110`}
                  >
                    <Icon className="h-7 w-7" strokeWidth={2.25} />
                  </div>

                  <h3 className="relative text-lg font-black tracking-tight text-[var(--fg)]">
                    {pillar.title}
                  </h3>
                  <p className="relative mt-2.5 text-sm font-medium leading-7 text-[var(--fg-muted)]">
                    {pillar.description}
                  </p>

                  <div className="relative mt-5 flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.16em] text-[#0E7C66] opacity-0 transition duration-300 group-hover:opacity-100">
                    {SCHOOL.motto}
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </motion.article>
              );
            })}
          </div>
        ) : null}

        {/* Bottom institutional strip */}
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 26 }}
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

          <div className="relative flex flex-col items-center justify-between gap-6 lg:flex-row">
            <div className="flex items-center gap-4 text-center lg:text-left">
              <span className="hidden h-16 w-16 shrink-0 items-center justify-center rounded-[1.4rem] border border-[#C9A227]/35 bg-[#C9A227]/12 text-[#EED47F] shadow-xl shadow-black/20 sm:flex">
                <Flag className="h-8 w-8" />
              </span>
              <div>
                <p className="text-lg font-black tracking-tight sm:text-xl">
                  {SCHOOL.name}
                </p>
                <p className="mt-1 max-w-2xl text-sm font-medium leading-relaxed text-white/65">
                  The only secondary school run by the Netrokona District
                  Administration, serving learners through knowledge,
                  discipline and service.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.06] px-4 py-2 text-[11px] font-black uppercase tracking-[0.15em] text-white/85">
                <Library className="h-3.5 w-3.5 text-[#EED47F]" />
                EIIN {SCHOOL.eiin}
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.06] px-4 py-2 text-[11px] font-black uppercase tracking-[0.15em] text-white/85">
                <BookMarked className="h-3.5 w-3.5 text-emerald-300" />
                Est. {SCHOOL.established}
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-[#C9A227]/35 bg-[#C9A227]/12 px-4 py-2 text-[11px] font-black uppercase tracking-[0.15em] text-[#EED47F]">
                <ScrollText className="h-3.5 w-3.5" />
                {SCHOOL.motto}
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export default Partners;
