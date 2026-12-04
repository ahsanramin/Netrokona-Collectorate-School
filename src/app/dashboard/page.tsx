"use client";

/* Aurum Prime X dashboard layer — premium navy, emerald, gold and cream design. */

/* ==========================================================================
 *  NETROKONA COLLECTORATE SCHOOL — DASHBOARD INDEX (AURUM PRIME X EDITION)
 *  ==========================================================================
 *  File: src/app/dashboard/page.tsx
 *  Institution: Netrokona Collectorate School (EIIN 138346 · est. 2016)
 *  Language: 100% English
 *  Aesthetic: Navy · Emerald · Gold · Cream
 *  Purpose: Role-aware redirect with premium loading experience
 *  ========================================================================== */

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-session";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import Image from "next/image";
import {
  Loader2,
  ShieldCheck,
  Sparkles,
  GraduationCap,
  Users,
  BookOpen,
  Award,
  Clock,
  CheckCircle2,
  ArrowRight,
  Building2,
  Lock,
  User as UserIcon,
  Shield,
  Zap,
  Home,
  Fingerprint,
  KeyRound,
  Compass,
} from "lucide-react";

/* ==========================================================================
 *  SECTION 1: CONSTANTS
 * ========================================================================== */

const LOGO = "https://i.ibb.co.com/DBVgsGm/LOGO-2.jpg";

const EASE = [0.22, 1, 0.36, 1] as const;

const SCHOOL = {
  name: "Netrokona Collectorate School",
  short: "Netrokona Collectorate",
  eiin: "138346",
  established: "2016",
  classes: "6 – 10",
  motto: "Knowledge · Discipline · Service",
  managedBy: "Netrokona District Administration",
  stats: {
    students: 600,
    teachers: 19,
    classrooms: 14,
    years: Math.max(1, new Date().getFullYear() - 2016),
  },
};

const STATUS_MESSAGES = [
  "Authenticating your session",
  "Verifying access permissions",
  "Loading your dashboard",
  "Almost there…",
];

const VERSION = "v8.0.1";
const EDITION = "Aurum Prime X";

/* ==========================================================================
 *  SECTION 2: MAIN COMPONENT
 *  ========================================================================== */

export default function DashboardIndex() {
  const router = useRouter();
  const { isAdmin, loading, isAuthenticated } = useAuth();
  const prefersReducedMotion = useReducedMotion() ?? false;

  const [statusIndex, setStatusIndex] = useState(0);
  const [progress, setProgress] = useState(0);

  /* -------------------- Redirect Logic -------------------- */
  useEffect(() => {
    if (loading) return;
    if (!isAuthenticated) {
      router.replace("/login");
      return;
    }
    if (isAdmin) router.replace("/dashboard/admin");
    else router.replace("/dashboard/member");
  }, [isAdmin, loading, isAuthenticated, router]);

  /* -------------------- Rotating status messages -------------------- */
  useEffect(() => {
    const interval = setInterval(() => {
      setStatusIndex((i) => (i + 1) % STATUS_MESSAGES.length);
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  /* -------------------- Progress animation -------------------- */
  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 95) return 95;
        const step = p < 30 ? 5 : p < 60 ? 3 : p < 85 ? 2 : 1;
        return Math.min(95, p + step);
      });
    }, 180);
    return () => clearInterval(interval);
  }, []);

  /* -------------------- Derived -------------------- */
  const currentStep = useMemo(() => {
    if (progress < 30) return 0; // Authenticating
    if (progress < 65) return 1; // Verifying
    return 2; // Redirecting
  }, [progress]);

  const destination = useMemo(() => {
    if (!isAuthenticated) return "/login";
    return isAdmin ? "/dashboard/admin" : "/dashboard/member";
  }, [isAdmin, isAuthenticated]);

  const destinationLabel = useMemo(() => {
    if (!isAuthenticated) return "Sign-in page";
    return isAdmin ? "Admin dashboard" : "Member dashboard";
  }, [isAdmin, isAuthenticated]);

  const roleLabel = isAdmin ? "Administrator" : "Member";
  const RoleIcon = isAdmin ? Shield : UserIcon;

  const STEPS = [
    { label: "Authenticate", icon: Lock },
    { label: "Verify Role", icon: Fingerprint },
    { label: "Redirect", icon: ArrowRight },
  ];

  /* ==========================================================================
   *  RENDER
   *  ========================================================================== */
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[var(--bg)] overflow-hidden"
      role="status"
      aria-live="polite"
      aria-label={`Authenticating. Redirecting to ${destinationLabel}.`}
    >

      {/* ==================================================================
       *  AMBIENT BACKGROUND
       *  ================================================================== */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-brand-500/[0.08] rounded-full blur-[120px]" />
        <div className="absolute top-1/4 right-1/4 w-[400px] h-[400px] bg-amber-500/[0.05] rounded-full blur-[100px]" />
        <div className="absolute bottom-1/4 left-1/4 w-[400px] h-[400px] bg-blue-500/[0.04] rounded-full blur-[100px]" />
      </div>

      {/* Dot grid with radial mask */}
      <div
        className="absolute inset-0 opacity-[0.3] pointer-events-none"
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
            "repeating-linear-gradient(45deg, var(--fg) 0, var(--fg) 1px, transparent 1px, transparent 60px)",
        }}
      />

      {/* Floating sparkles */}
      {!prefersReducedMotion && (
        <>
          {Array.from({ length: 6 }).map((_, i) => (
            <motion.span
              key={i}
              className="absolute w-1 h-1 rounded-full bg-amber-500 pointer-events-none"
              style={{
                left: `${15 + i * 12}%`,
                top: `${20 + (i % 3) * 22}%`,
                boxShadow: "0 0 8px rgb(201 162 39)",
              }}
              animate={{
                y: [0, -20, 0],
                opacity: [0, 0.8, 0],
                scale: [0.5, 1, 0.5],
              }}
              transition={{
                duration: 4 + i * 0.5,
                repeat: Infinity,
                delay: i * 0.6,
                ease: "easeInOut",
              }}
            />
          ))}
        </>
      )}

      {/* ==================================================================
       *  MAIN CARD
       *  ================================================================== */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.7, ease: EASE }}
        className="relative p-8 sm:p-12 lg:p-14 rounded-[3rem] bg-[var(--card)]/70 backdrop-blur-2xl border border-[var(--border)] shadow-2xl shadow-black/[0.08] flex flex-col items-center max-w-lg w-full mx-4 overflow-hidden"
      >
        {/* Top hairline edge-light */}
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand-500/60 to-transparent pointer-events-none" />

        {/* Corner glows */}
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-brand-500/[0.08] rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-amber-500/[0.06] rounded-full blur-3xl pointer-events-none" />

        {/* ================================================================
         *  LOGO MEDALLION
         *  ================================================================ */}
        <div className="relative mb-7">
          {/* Outer orbit ring 1 */}
          {!prefersReducedMotion && (
            <motion.div
              className="absolute inset-0 -m-10 rounded-full border border-brand-500/15"
              animate={{ rotate: 360 }}
              transition={{
                duration: 16,
                repeat: Infinity,
                ease: "linear",
              }}
            >
              <span className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-brand-500 shadow-[0_0_10px_var(--primary)]" />
            </motion.div>
          )}

          {/* Outer orbit ring 2 (reverse) */}
          {!prefersReducedMotion && (
            <motion.div
              className="absolute inset-0 -m-6 rounded-full border border-amber-500/15"
              animate={{ rotate: -360 }}
              transition={{
                duration: 12,
                repeat: Infinity,
                ease: "linear",
              }}
            >
              <span className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-1 h-1 rounded-full bg-amber-500 shadow-[0_0_8px_var(--accent)]" />
            </motion.div>
          )}

          {/* Pulsing glow behind logo */}
          <motion.div
            animate={
              prefersReducedMotion
                ? {}
                : {
                    scale: [1, 1.15, 1],
                    opacity: [0.3, 0.6, 0.3],
                  }
            }
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="absolute inset-0 -m-4 gradient-brand rounded-full blur-2xl"
          />

          {/* Logo */}
          <motion.div
            animate={
              prefersReducedMotion
                ? {}
                : {
                    scale: [1, 1.03, 1],
                  }
            }
            transition={{
              duration: 5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="relative w-24 h-24 rounded-[1.75rem] overflow-hidden border-2 border-white/20 shadow-2xl bg-white ring-1 ring-inset ring-white/30"
          >
            {/* Inner sheen */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/[0.2] via-transparent to-transparent z-10 pointer-events-none" />
            <Image
              src={LOGO}
              alt={`${SCHOOL.name} Logo`}
              fill
              className="object-cover"
              unoptimized
              priority
            />
          </motion.div>

          {/* Floating Shield Badge */}
          <motion.div
            animate={prefersReducedMotion ? {} : { y: [0, -4, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -bottom-3 -right-3 w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 text-white grid place-items-center border-2 border-[var(--card)] shadow-xl shadow-emerald-500/30 ring-1 ring-inset ring-white/30 z-20"
          >
            <ShieldCheck
              className="h-5 w-5 drop-shadow-sm"
              strokeWidth={2.5}
            />
          </motion.div>
        </div>

        {/* ================================================================
         *  HEADER / BRAND
         *  ================================================================ */}
        <h2 className="text-2xl sm:text-3xl font-black text-[var(--fg)] mb-2 tracking-tight text-center leading-tight font-display">
          {SCHOOL.short}
          <br className="hidden sm:block" />
          <span className="bg-gradient-to-r from-amber-500 via-brand-500 to-amber-500 bg-clip-text text-transparent">
            {" "}
            School
          </span>
        </h2>

        {/* EIIN + Est. badges */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 mb-3">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand-500/10 border border-brand-500/20 text-[9px] font-black text-brand-500 uppercase tracking-[0.16em]">
            <Sparkles className="h-2.5 w-2.5" strokeWidth={2.5} />
            Secure Portal
          </div>
          <div className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[var(--bg-soft)] border border-[var(--border)] text-[9px] font-black text-[var(--fg-muted)] uppercase tracking-[0.16em]">
            EIIN {SCHOOL.eiin}
          </div>
        </div>

        {/* Motto */}
        <p className="text-[10px] uppercase tracking-[0.2em] font-black text-amber-600 mb-5 text-center">
          {SCHOOL.motto}
        </p>

        {/* ================================================================
         *  ROLE-AWARE STATUS
         *  ================================================================ */}
        <div className="relative w-full mb-5">
          {isAuthenticated && !loading && (
            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center justify-center gap-2 mb-3"
            >
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                <RoleIcon
                  className="h-3 w-3 text-emerald-500"
                  strokeWidth={2.5}
                />
                <span className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.14em]">
                  {roleLabel}
                </span>
              </div>
              <ArrowRight
                className="h-3 w-3 text-[var(--fg-muted)] opacity-40"
                strokeWidth={2.5}
              />
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/20">
                <Compass
                  className="h-3 w-3 text-brand-500"
                  strokeWidth={2.5}
                />
                <span className="text-[10px] font-black text-brand-500 uppercase tracking-[0.14em]">
                  {destinationLabel}
                </span>
              </div>
            </motion.div>
          )}
        </div>

        {/* Rotating status message */}
        <div className="relative h-5 mb-5 flex items-center justify-center overflow-hidden w-full">
          <AnimatePresence mode="wait">
            <motion.p
              key={statusIndex}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3, ease: EASE }}
              className="absolute text-[10px] uppercase tracking-[0.22em] font-black text-[var(--fg-muted)] whitespace-nowrap"
            >
              {loading ? STATUS_MESSAGES[statusIndex] : "Redirecting…"}
            </motion.p>
          </AnimatePresence>
        </div>

        {/* ================================================================
         *  PROGRESS BAR
         *  ================================================================ */}
        <div className="relative w-full mb-3">
          {/* Track */}
          <div className="relative h-2 bg-[var(--bg-soft)]/80 rounded-full overflow-hidden border border-[var(--border)]/50 shadow-inner">
            {/* Filled */}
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

            {/* Shimmer */}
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

          {/* Percentage row */}
          <div className="flex items-center justify-between mt-1.5">
            <span className="text-[8px] uppercase tracking-[0.18em] font-black text-[var(--fg-muted)] opacity-60">
              Loading
            </span>
            <span className="text-[10px] font-mono tabular-nums font-black text-[var(--fg-muted)]">
              {Math.round(progress)}%
            </span>
          </div>
        </div>

        {/* ================================================================
         *  STEP INDICATOR
         *  ================================================================ */}
        <div className="flex items-center justify-center gap-1 mb-6 w-full">
          {STEPS.map((step, i) => {
            const StepIcon = step.icon;
            const isDone = i < currentStep;
            const isActive = i === currentStep;
            return (
              <div
                key={step.label}
                className="flex items-center flex-1 min-w-0"
              >
                <div
                  className={cnSafe(
                    "flex items-center justify-center w-7 h-7 rounded-full shrink-0 ring-1 ring-inset transition-all duration-500",
                    isDone
                      ? "bg-emerald-500/15 ring-emerald-500/30 text-emerald-500"
                      : isActive
                      ? "bg-brand-500/15 ring-brand-500/30 text-brand-500"
                      : "bg-[var(--bg-soft)] ring-[var(--border)] text-[var(--fg-muted)] opacity-50"
                  )}
                >
                  {isDone ? (
                    <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={2.5} />
                  ) : (
                    <StepIcon
                      className={cnSafe(
                        "h-3 w-3",
                        isActive && !prefersReducedMotion ? "animate-pulse" : ""
                      )}
                      strokeWidth={2.5}
                    />
                  )}
                </div>
                {i < STEPS.length - 1 && (
                  <div
                    className={cnSafe(
                      "flex-1 h-px mx-1 transition-colors duration-500",
                      isDone ? "bg-emerald-500/40" : "bg-[var(--border)]"
                    )}
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* ================================================================
         *  STATUS FOOTER
         *  ================================================================ */}
        <div className="flex items-center gap-2.5">
          <Loader2
            className="h-4 w-4 animate-spin text-brand-500"
            strokeWidth={2.5}
          />
          <span className="text-[10px] font-black text-[var(--fg-muted)] uppercase tracking-[0.2em]">
            {loading ? "Please wait" : `Redirecting to ${destinationLabel}`}
          </span>
        </div>

        {/* ================================================================
         *  SCHOOL STATS STRIP
         *  ================================================================ */}
        <div className="relative mt-8 pt-5 w-full border-t border-[var(--border)]">
          <div className="grid grid-cols-4 gap-2">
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
                className="flex flex-col items-center gap-1 text-center"
              >
                <div
                  className={cnSafe(
                    "w-7 h-7 rounded-lg grid place-items-center ring-1 ring-inset",
                    tone === "amber"
                      ? "bg-amber-500/10 ring-amber-500/20 text-amber-500"
                      : tone === "blue"
                      ? "bg-blue-500/10 ring-blue-500/20 text-blue-500"
                      : tone === "emerald"
                      ? "bg-emerald-500/10 ring-emerald-500/20 text-emerald-500"
                      : "bg-brand-500/10 ring-brand-500/20 text-brand-500"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" strokeWidth={2.5} />
                </div>
                <div className="text-[12px] font-black leading-none tabular-nums">
                  {value}
                </div>
                <div className="text-[7.5px] uppercase tracking-[0.14em] font-black text-[var(--fg-muted)] opacity-60">
                  {label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ================================================================
         *  FOOTER STRIP
         *  ================================================================ */}
        <div className="relative mt-5 pt-4 w-full border-t border-[var(--border)] flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-[8px] uppercase tracking-[0.16em] font-black text-[var(--fg-muted)] opacity-50">
          <span className="inline-flex items-center gap-1">
            <Building2 className="h-2.5 w-2.5" strokeWidth={2.5} />
            {SCHOOL.managedBy}
          </span>
          <span className="w-0.5 h-0.5 rounded-full bg-[var(--fg-muted)] opacity-40" />
          <span className="inline-flex items-center gap-1">
            <Zap className="h-2.5 w-2.5 text-amber-500" strokeWidth={2.5} />
            {EDITION}
          </span>
          <span className="w-0.5 h-0.5 rounded-full bg-[var(--fg-muted)] opacity-40" />
          <span className="font-mono">{VERSION}</span>
        </div>
      </motion.div>

      {/* ==================================================================
       *  KEYFRAMES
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

/* ==========================================================================
 *  UTILITY — lightweight cn() fallback so this file is self-contained
 *  (replace with `import { cn } from "@/lib/utils"` if preferred)
 * ========================================================================== */

function cnSafe(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}
