"use client";

/* Aurum Prime X page layer — premium navy, emerald, gold and cream design. */

/* ==========================================================================
 *  NETROKONA COLLECTORATE SCHOOL — LOADING SCREEN (AURUM PRIME X EDITION)
 *  ==========================================================================
 *  File: src/app/loading.tsx
 *  Institution: Netrokona Collectorate School (EIIN 138346 · est. 2016)
 *  Language: 100% English
 *  Aesthetic: Navy · Emerald · Gold · Cream
 *  ========================================================================== */

import { useEffect, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import Image from "next/image";
import {
  Sparkles,
  GraduationCap,
  Users,
  BookOpen,
  Award,
  ShieldCheck,
  Star,
  Quote,
  Building2,
  Heart,
  Loader2,
  CheckCircle2,
  Zap,
} from "lucide-react";

/* ==========================================================================
 *  SECTION 1: CONSTANTS
 * ========================================================================== */

const LOGO = "https://i.ibb.co.com/DBVgsGm/LOGO-2.jpg";

const SCHOOL = {
  name: "Netrokona Collectorate School",
  short: "Netrokona Collectorate",
  tagline: "The Only Secondary School Run by Netrokona District Administration",
  motto: "Knowledge · Discipline · Service",
  eiin: "138346",
  established: "2016",
  classes: "6 – 10",
  managedBy: "Netrokona District Administration",
  stats: {
    students: 600,
    teachers: 19,
    classrooms: 14,
    years: Math.max(1, new Date().getFullYear() - 2016),
  },
};

const STATUS_MESSAGES = [
  "Preparing your experience",
  "Connecting to Netrokona Collectorate",
  "Loading notices and announcements",
  "Fetching faculty directory",
  "Preparing admission portal",
  "Almost ready…",
];

const ROTATING_QUOTES = [
  {
    icon: GraduationCap,
    text: "Nurturing minds, building character — since 2016.",
  },
  {
    icon: Sparkles,
    text: "The only secondary school run by Netrokona District Administration.",
  },
  {
    icon: Heart,
    text: "Serving 600+ students across classes 6 through 10.",
  },
  {
    icon: Award,
    text: "19 dedicated teachers. 14 classrooms. One unified mission.",
  },
];

const EASE = [0.22, 1, 0.36, 1] as const;

/* ==========================================================================
 *  SECTION 2: MAIN COMPONENT
 * ========================================================================== */

export default function Loading() {
  const prefersReducedMotion = useReducedMotion() ?? false;

  const [statusIndex, setStatusIndex] = useState(0);
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [progress, setProgress] = useState(0);

  /* -------------------- Rotating status message -------------------- */
  useEffect(() => {
    const interval = setInterval(() => {
      setStatusIndex((i) => (i + 1) % STATUS_MESSAGES.length);
    }, 1800);
    return () => clearInterval(interval);
  }, []);

  /* -------------------- Rotating quote -------------------- */
  useEffect(() => {
    const interval = setInterval(() => {
      setQuoteIndex((i) => (i + 1) % ROTATING_QUOTES.length);
    }, 3200);
    return () => clearInterval(interval);
  }, []);

  /* -------------------- Fake progress that caps at 95 -------------------- */
  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 95) return 95;
        const step = p < 40 ? 4 : p < 70 ? 2 : 1;
        return Math.min(95, p + step);
      });
    }, 220);
    return () => clearInterval(interval);
  }, []);

  const activeQuote = ROTATING_QUOTES[quoteIndex];
  const QuoteIcon = activeQuote.icon;

  /* ==========================================================================
   *  RENDER
   * ========================================================================== */
  return (
    <div
      className="premium-page-shell fixed inset-0 z-[99999] bg-[var(--bg)] flex flex-col items-center justify-center overflow-y-auto overflow-x-hidden py-8"
      role="status"
      aria-live="polite"
      aria-label={`Loading ${SCHOOL.name}. ${STATUS_MESSAGES[statusIndex]}.`}
    >
      {/* ==================================================================
       *  AMBIENT BACKGROUND LAYERS
       * ================================================================== */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Primary emerald orb */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-brand-500/[0.08] rounded-full blur-[130px]" />
        {/* Gold orb top-right */}
        <div className="absolute top-1/4 right-1/4 w-[450px] h-[450px] bg-amber-500/[0.07] rounded-full blur-[110px]" />
        {/* Navy orb bottom-left */}
        <div className="absolute bottom-1/4 left-1/4 w-[450px] h-[450px] bg-blue-500/[0.05] rounded-full blur-[110px]" />
        {/* Emerald accent bottom-right */}
        <div className="absolute bottom-0 right-0 w-[300px] h-[300px] bg-emerald-500/[0.06] rounded-full blur-[90px]" />
      </div>

      {/* Radial dot grid with soft mask */}
      <div
        className="absolute inset-0 opacity-[0.35] pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, var(--border) 1px, transparent 0)",
          backgroundSize: "32px 32px",
          maskImage:
            "radial-gradient(ellipse 60% 60% at 50% 50%, #000 30%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 60% 60% at 50% 50%, #000 30%, transparent 100%)",
        }}
      />

      {/* Diagonal hairline texture */}
      <div
        className="absolute inset-0 opacity-[0.02] pointer-events-none"
        style={{
          backgroundImage:
            "repeating-linear-gradient(45deg, var(--fg) 0, var(--fg) 1px, transparent 1px, transparent 40px)",
        }}
      />

      {/* ==================================================================
       *  CENTER CONTENT
       * ================================================================== */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.7, ease: EASE }}
        className="premium-glass-panel relative z-10 flex flex-col items-center px-6 py-8 sm:px-10 max-w-lg w-[calc(100%-2rem)] mx-auto text-center rounded-[2.5rem]"
      >
        {/* ---------------------------------------------------------------
         *  LOGO WITH ORBIT RINGS
         * --------------------------------------------------------------- */}
        <div className="relative mb-8">
          {/* Outer orbit ring 1 */}
          {!prefersReducedMotion && (
            <motion.div
              className="absolute inset-0 -m-12 rounded-full border border-brand-500/20"
              animate={{ rotate: 360 }}
              transition={{
                duration: 20,
                repeat: Infinity,
                ease: "linear",
              }}
            >
              <span className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-brand-500 shadow-[0_0_12px_var(--primary)]" />
            </motion.div>
          )}

          {/* Outer orbit ring 2 (reverse) */}
          {!prefersReducedMotion && (
            <motion.div
              className="absolute inset-0 -m-8 rounded-full border border-amber-500/20"
              animate={{ rotate: -360 }}
              transition={{
                duration: 14,
                repeat: Infinity,
                ease: "linear",
              }}
            >
              <span className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-1.5 h-1.5 rounded-full bg-amber-500 shadow-[0_0_10px_var(--accent)]" />
            </motion.div>
          )}

          {/* Inner orbit ring 3 */}
          {!prefersReducedMotion && (
            <motion.div
              className="absolute inset-0 -m-4 rounded-full border border-blue-500/15"
              animate={{ rotate: 360 }}
              transition={{
                duration: 9,
                repeat: Infinity,
                ease: "linear",
              }}
            >
              <span className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-1 h-1 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]" />
            </motion.div>
          )}

          {/* Glowing pulse behind logo */}
          <div className="absolute inset-0 -m-4 bg-brand-500/30 rounded-full blur-2xl animate-pulse" />
          <div className="absolute inset-0 -m-10 bg-amber-500/[0.10] rounded-full blur-3xl" />

          {/* Logo itself */}
          <motion.div
            animate={
              prefersReducedMotion
                ? {}
                : {
                    scale: [1, 1.03, 1],
                    rotate: [0, 1.5, -1.5, 0],
                  }
            }
            transition={{
              duration: 6,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-3xl overflow-hidden shadow-2xl border-2 border-white/25 ring-1 ring-inset ring-white/30 bg-white"
          >
            <Image
              src={LOGO}
              alt={`${SCHOOL.name} Logo`}
              fill
              className="object-cover"
              unoptimized
              priority
            />
            {/* Top sheen */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/25 via-transparent to-transparent pointer-events-none" />
          </motion.div>

          {/* Corner sparkles */}
          {!prefersReducedMotion && (
            <>
              {[0, 1, 2, 3].map((i) => (
                <motion.span
                  key={i}
                  className="absolute w-1.5 h-1.5 rounded-full bg-amber-500 pointer-events-none"
                  style={{
                    left: `${-30 + i * 25}px`,
                    top: `${-15 + (i % 2) * 30}px`,
                    boxShadow: "0 0 8px rgb(201 162 39)",
                  }}
                  animate={{
                    y: [0, -8, 0],
                    opacity: [0, 0.9, 0],
                    scale: [0.6, 1, 0.6],
                  }}
                  transition={{
                    duration: 3 + i * 0.4,
                    repeat: Infinity,
                    delay: i * 0.5,
                    ease: "easeInOut",
                  }}
                />
              ))}
            </>
          )}
        </div>

        {/* ---------------------------------------------------------------
         *  SCHOOL IDENTITY
         * --------------------------------------------------------------- */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15, ease: EASE }}
          className="flex flex-col items-center"
        >
          {/* EIIN + Est. badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-500/10 ring-1 ring-brand-500/20 text-[10px] font-black text-brand-500 uppercase tracking-[0.18em] mb-4">
            <ShieldCheck className="h-3 w-3" strokeWidth={2.5} />
            EIIN {SCHOOL.eiin} · Est. {SCHOOL.established}
          </div>

          {/* Full school name — gradient */}
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-black font-display tracking-tight text-balance leading-[1.15] bg-gradient-to-r from-amber-500 via-brand-500 to-amber-500 bg-clip-text text-transparent mb-3 drop-shadow-sm">
            {SCHOOL.name}
          </h1>

          {/* Motto */}
          <p className="text-[11px] sm:text-xs font-black uppercase tracking-[0.3em] text-amber-600 mb-3">
            {SCHOOL.motto}
          </p>

          {/* Class range */}
          <div className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-black uppercase tracking-[0.18em] text-[var(--fg-muted)]">
            <GraduationCap className="h-3.5 w-3.5 text-brand-500" strokeWidth={2.5} />
            Classes {SCHOOL.classes}
            <span className="w-1 h-1 rounded-full bg-[var(--fg-muted)] opacity-40" />
            <span>Secondary Education</span>
          </div>
        </motion.div>

        {/* ---------------------------------------------------------------
         *  ROTATING STATUS MESSAGE
         * --------------------------------------------------------------- */}
        <div className="relative h-6 mt-8 mb-1 flex items-center justify-center overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.p
              key={statusIndex}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.35, ease: EASE }}
              className="absolute text-[11px] sm:text-xs font-black uppercase tracking-[0.28em] text-[var(--fg-muted)] whitespace-nowrap"
            >
              {STATUS_MESSAGES[statusIndex]}
            </motion.p>
          </AnimatePresence>
        </div>

        {/* ---------------------------------------------------------------
         *  PREMIUM PROGRESS BAR
         * --------------------------------------------------------------- */}
        <div className="relative w-full max-w-80 mt-4" role="progressbar" aria-label="Loading progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)}>
          {/* Track */}
          <div className="relative h-1.5 bg-[var(--border)]/50 rounded-full overflow-hidden">
            {/* Filled progress */}
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.4, ease: EASE }}
              className="absolute inset-y-0 left-0 bg-gradient-to-r from-brand-500 via-amber-500 to-brand-500 rounded-full"
              style={{
                backgroundSize: "200% 100%",
                animation: prefersReducedMotion
                  ? "none"
                  : "gradient-shift 2.4s ease infinite",
              }}
            />

            {/* Shimmer overlay */}
            {!prefersReducedMotion && (
              <motion.div
                initial={{ x: "-100%" }}
                animate={{ x: "200%" }}
                transition={{
                  repeat: Infinity,
                  duration: 1.8,
                  ease: "easeInOut",
                }}
                className="absolute top-0 bottom-0 w-1/3 bg-gradient-to-r from-transparent via-white/40 to-transparent"
              />
            )}
          </div>

          {/* Percentage label */}
          <div className="flex items-center justify-between mt-2">
            <span className="text-[9px] uppercase tracking-[0.18em] font-black text-[var(--fg-muted)] opacity-60">
              Loading
            </span>
            <span className="text-[10px] font-mono tabular-nums font-black text-[var(--fg-muted)]">
              {Math.round(progress)}%
            </span>
          </div>
        </div>

        {/* ---------------------------------------------------------------
         *  STEP DOTS
         * --------------------------------------------------------------- */}
        <div className="flex items-center gap-1.5 mt-5">
          {[0, 1, 2].map((i) => {
            const isActive = progress < 40 ? i === 0 : progress < 75 ? i === 1 : i === 2;
            const isDone = progress < 40 ? false : progress < 75 ? i === 0 : i <= 1;
            return (
              <motion.span
                key={i}
                animate={
                  isActive && !prefersReducedMotion
                    ? { scale: [1, 1.2, 1], opacity: [0.7, 1, 0.7] }
                    : {}
                }
                transition={{
                  duration: 1.4,
                  repeat: isActive ? Infinity : 0,
                  ease: "easeInOut",
                }}
                className={`h-1.5 rounded-full transition-all duration-500 ${
                  isDone
                    ? "w-6 bg-emerald-500"
                    : isActive
                    ? "w-8 bg-brand-500"
                    : "w-1.5 bg-[var(--border)]"
                }`}
              />
            );
          })}
        </div>

        {/* ---------------------------------------------------------------
         *  ROTATING QUOTE / FACT
         * --------------------------------------------------------------- */}
        <div className="relative h-14 mt-8 flex items-start justify-center max-w-md">
          <AnimatePresence mode="wait">
            <motion.div
              key={quoteIndex}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.4, ease: EASE }}
              className="absolute inset-x-0 flex items-start gap-2 px-4"
            >
              <QuoteIcon
                className="h-3.5 w-3.5 text-brand-500 shrink-0 mt-0.5"
                strokeWidth={2.5}
              />
              <p className="text-[11px] sm:text-xs text-[var(--fg-muted)] font-medium leading-relaxed italic">
                {activeQuote.text}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>

      {/* ==================================================================
       *  LIVE STATS TICKER (BOTTOM)
       * ================================================================== */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.5, ease: EASE }}
        className="relative z-10 mt-6 w-full px-6 sm:absolute sm:bottom-8 sm:left-0 sm:right-0 sm:mt-0"
      >
        <div className="mx-auto max-w-3xl grid grid-cols-2 sm:grid-cols-4 gap-2">
          {[
            {
              icon: Users,
              value: `${SCHOOL.stats.students}+`,
              label: "Students",
              tone: "brand",
            },
            {
              icon: GraduationCap,
              value: SCHOOL.stats.teachers,
              label: "Teachers",
              tone: "amber",
            },
            {
              icon: BookOpen,
              value: SCHOOL.stats.classrooms,
              label: "Rooms",
              tone: "blue",
            },
            {
              icon: Award,
              value: `${SCHOOL.stats.years}+`,
              label: "Years",
              tone: "emerald",
            },
          ].map(({ icon: Icon, value, label, tone }) => (
            <div
              key={label}
              className="relative flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-[var(--card)]/50 backdrop-blur-md border border-[var(--border)] overflow-hidden"
            >
              <div
                className={`w-7 h-7 rounded-lg grid place-items-center shrink-0 ring-1 ring-inset ${
                  tone === "amber"
                    ? "bg-amber-500/10 ring-amber-500/20 text-amber-500"
                    : tone === "blue"
                    ? "bg-blue-500/10 ring-blue-500/20 text-blue-500"
                    : tone === "emerald"
                    ? "bg-emerald-500/10 ring-emerald-500/20 text-emerald-500"
                    : "bg-brand-500/10 ring-brand-500/20 text-brand-500"
                }`}
              >
                <Icon className="h-3.5 w-3.5" strokeWidth={2.5} />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-[13px] font-black leading-none tabular-nums">
                  {value}
                </span>
                <span className="text-[8.5px] uppercase tracking-[0.14em] font-black text-[var(--fg-muted)] opacity-70 truncate">
                  {label}
                </span>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* ==================================================================
       *  FOOTER — MANAGED BY + EDITION
       * ================================================================== */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.8, ease: EASE }}
        className="relative z-10 mt-4 flex flex-wrap items-center justify-center gap-3 px-4 text-center sm:absolute sm:bottom-2 sm:left-0 sm:right-0 sm:mt-0 text-[9px] uppercase tracking-[0.2em] font-black text-[var(--fg-muted)] opacity-50"
      >
        <span className="flex items-center gap-1">
          <Building2 className="h-2.5 w-2.5" strokeWidth={2.5} />
          Managed by {SCHOOL.managedBy}
        </span>
        <span className="w-1 h-1 rounded-full bg-[var(--fg-muted)] opacity-40" />
        <span className="flex items-center gap-1">
          <Star className="h-2.5 w-2.5 text-amber-500" strokeWidth={2.5} />
          Aurum Prime X Edition
        </span>
      </motion.div>

      {/* ==================================================================
       *  KEYFRAMES (self-contained for this component)
       * ================================================================== */}
      <style jsx global>{`
        @keyframes gradient-shift {
          0%,
          100% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
        }
      `}</style>
    </div>
  );
}
