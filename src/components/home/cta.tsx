"use client";

/* Aurum Prime X component layer — premium navy, emerald, gold and cream design. */

import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  Sparkles,
  GraduationCap,
  Star,
  BookOpen,
  Phone,
  Users,
  Building2,
  Calendar,
  Facebook,
  BadgeCheck,
} from "lucide-react";
import {
  motion,
  useMotionValue,
  useSpring,
  useMotionTemplate,
} from "framer-motion";
import { useRef } from "react";

const EASE = [0.22, 1, 0.36, 1] as const;

export function CTA() {
  /* ---- Cursor spotlight inside the CTA card ---- */
  const cardRef = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(-600);
  const my = useMotionValue(-600);
  const sx = useSpring(mx, { stiffness: 160, damping: 24, mass: 0.5 });
  const sy = useSpring(my, { stiffness: 160, damping: 24, mass: 0.5 });
  const spotlight = useMotionTemplate`radial-gradient(600px circle at ${sx}px ${sy}px, rgba(255,255,255,0.09), transparent 65%)`;

  const onCardMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const r = cardRef.current.getBoundingClientRect();
    mx.set(e.clientX - r.left);
    my.set(e.clientY - r.top);
  };
  const onCardLeave = () => {
    mx.set(-600);
    my.set(-600);
  };

  const headlineWords = ["Give", "your", "child", "the"];
  const highlightWords = ["future", "they", "deserve."];

  const quickStats = [
    { icon: Users, value: "600+", label: "Students" },
    { icon: GraduationCap, value: "19", label: "Faculty" },
    { icon: Building2, value: "14", label: "Classrooms" },
    { icon: Calendar, value: "2016", label: "Established" },
  ];

  return (
    <section className="relative py-24 lg:py-32 px-4 overflow-hidden bg-[var(--bg)]">
      {/* ============ AMBIENT GLOWS ============ */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[var(--primary)]/[0.1] rounded-full blur-[120px] pointer-events-none -z-10" />
      <div className="absolute top-1/3 right-0 w-[420px] h-[420px] bg-amber-500/[0.1] rounded-full blur-[100px] pointer-events-none -z-10" />
      <div className="absolute bottom-0 left-1/4 w-[500px] h-[500px] bg-brand-500/[0.04] rounded-full blur-[120px] pointer-events-none -z-10" />

      {/* Section dot grid */}
      <div
        className="absolute inset-0 opacity-[0.25] pointer-events-none -z-10"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, var(--border) 1px, transparent 0)",
          backgroundSize: "32px 32px",
          maskImage:
            "radial-gradient(ellipse 65% 65% at 50% 50%, #000 30%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 65% 65% at 50% 50%, #000 30%, transparent 100%)",
        }}
      />

      <div className="max-w-6xl mx-auto">
        {/* ============ ANIMATED GRADIENT BORDER ============ */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: EASE }}
          className="relative p-[1.5px] rounded-[3rem] shadow-2xl shadow-black/[0.08] overflow-hidden"
        >
          {/* Slowly rotating conic gradient background creates the "living border" */}
          <motion.div
            aria-hidden
            animate={{ rotate: 360 }}
            transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
            className="absolute -inset-[150%] bg-[conic-gradient(from_0deg,var(--border),var(--primary),var(--border),amber,rgb(217_119_6),var(--border))] opacity-60"
          />

          {/* ============ MAIN CARD ============ */}
          <div
            ref={cardRef}
            onMouseMove={onCardMove}
            onMouseLeave={onCardLeave}
            className="relative rounded-[calc(3rem-1.5px)] overflow-hidden bg-[var(--card)]"
          >
            {/* Cursor spotlight */}
            <motion.div
              aria-hidden
              className="absolute inset-0 pointer-events-none z-10"
              style={{ background: spotlight }}
            />

            {/* Top hairline */}
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.15] to-transparent z-30 pointer-events-none" />

            {/* Inner dot grid */}
            <div
              className="absolute inset-0 opacity-[0.4] pointer-events-none"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 1px 1px, var(--border) 1px, transparent 0)",
                backgroundSize: "32px 32px",
                maskImage:
                  "radial-gradient(ellipse 70% 70% at 50% 50%, #000 30%, transparent 100%)",
                WebkitMaskImage:
                  "radial-gradient(ellipse 70% 70% at 50% 50%, #000 30%, transparent 100%)",
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-br from-[var(--primary)]/[0.04] via-transparent to-amber-500/[0.04] pointer-events-none" />

            {/* ============ ROTATING GHOST WATERMARK ============ */}
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
              className="absolute -top-24 -right-24 w-[420px] h-[420px] pointer-events-none select-none opacity-[0.035] hidden lg:block"
            >
              <svg viewBox="0 0 200 200" className="w-full h-full">
                <defs>
                  <path
                    id="circlePath"
                    d="M 100, 100 m -80, 0 a 80,80 0 1,1 160,0 a 80,80 0 1,1 -160,0"
                  />
                </defs>
                <text
                  fill="currentColor"
                  className="fill-[var(--fg)]"
                  style={{ fontSize: "13px", fontWeight: 900, letterSpacing: "6px" }}
                >
                  <textPath href="#circlePath">
                    NETROKONA COLLECTORATE SCHOOL · EIIN 138346 · SINCE 2016 ·
                  </textPath>
                </text>
              </svg>
            </motion.div>

            {/* ============ FLOATING DECORATIVE ICONS (3-layer parallax) ============ */}
            <motion.div
              animate={{ y: [0, -18, 0], rotate: [0, 6, 0] }}
              transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
              className="absolute top-14 left-14 text-[var(--primary)]/[0.16] pointer-events-none hidden lg:block"
            >
              <BookOpen className="w-24 h-24" strokeWidth={1.4} />
            </motion.div>

            <motion.div
              animate={{ y: [0, 22, 0], rotate: [0, -12, 0] }}
              transition={{
                duration: 9,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 1,
              }}
              className="absolute bottom-16 right-14 text-amber-500/[0.16] pointer-events-none hidden lg:block"
            >
              <Star className="w-20 h-20" strokeWidth={1.4} />
            </motion.div>

            <motion.div
              animate={{ y: [0, -10, 0], rotate: [0, 8, 0] }}
              transition={{
                duration: 6,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 2,
              }}
              className="absolute top-1/2 right-24 text-[var(--primary)]/[0.12] pointer-events-none hidden xl:block"
            >
              <GraduationCap className="w-16 h-16" strokeWidth={1.4} />
            </motion.div>

            {/* ============ CONTENT ============ */}
            <div className="relative z-20 p-8 sm:p-12 lg:p-20 text-center flex flex-col items-center">
              {/* Live admission badge */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2, duration: 0.5, ease: EASE }}
                className="relative inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-[var(--card)]/70 backdrop-blur-md border border-[var(--border)] ring-1 ring-inset ring-white/[0.04] shadow-lg shadow-black/[0.03] mb-8"
              >
                <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.1] to-transparent pointer-events-none" />

                {/* Triple pulse rings */}
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span
                    className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-40"
                    style={{ animationDelay: "0.4s" }}
                  />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500 shadow-sm shadow-emerald-500/50" />
                </span>

                <span className="relative text-[10px] font-black uppercase tracking-[0.2em] text-[var(--fg)]">
                  Admissions Open — 2027
                </span>

                <span className="relative w-px h-3 bg-[var(--border)]" />

                <span className="relative inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-[0.16em] text-[var(--primary)]">
                  <BadgeCheck className="h-3 w-3" strokeWidth={2.5} />
                  Class 6 – 10
                </span>
              </motion.div>

              {/* Headline — word-by-word reveal */}
              <h2 className="text-4xl md:text-5xl lg:text-7xl font-black font-display leading-[1.02] mb-6 max-w-4xl tracking-tight text-balance">
                {headlineWords.map((w, i) => (
                  <motion.span
                    key={i}
                    initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
                    whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    viewport={{ once: true }}
                    transition={{
                      delay: 0.3 + i * 0.06,
                      duration: 0.6,
                      ease: EASE,
                    }}
                    className="inline-block"
                  >
                    {w}
                    {"\u00A0"}
                  </motion.span>
                ))}
                {highlightWords.map((w, i) => (
                  <motion.span
                    key={`h-${i}`}
                    initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
                    whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    viewport={{ once: true }}
                    transition={{
                      delay: 0.54 + i * 0.06,
                      duration: 0.6,
                      ease: EASE,
                    }}
                    className="gradient-text inline-block"
                  >
                    {w}
                    {i < highlightWords.length - 1 ? "\u00A0" : ""}
                  </motion.span>
                ))}
              </h2>

              {/* Animated ornament divider */}
              <motion.svg
                width="160"
                height="16"
                viewBox="0 0 160 16"
                className="mb-7"
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
              >
                <motion.line
                  x1="0"
                  y1="8"
                  x2="70"
                  y2="8"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  className="text-[var(--border)]"
                  variants={{
                    hidden: { pathLength: 0 },
                    show: { pathLength: 1 },
                  }}
                  transition={{ duration: 0.8, delay: 0.7, ease: EASE }}
                />
                <motion.circle
                  cx="80"
                  cy="8"
                  r="3"
                  className="fill-[var(--primary)]"
                  variants={{
                    hidden: { scale: 0, opacity: 0 },
                    show: { scale: 1, opacity: 1 },
                  }}
                  transition={{ duration: 0.4, delay: 1.1, ease: EASE }}
                />
                <motion.line
                  x1="90"
                  y1="8"
                  x2="160"
                  y2="8"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  className="text-[var(--border)]"
                  variants={{
                    hidden: { pathLength: 0 },
                    show: { pathLength: 1 },
                  }}
                  transition={{ duration: 0.8, delay: 0.7, ease: EASE }}
                />
              </motion.svg>

              {/* Description */}
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.5, duration: 0.6, ease: EASE }}
                className="text-base lg:text-lg text-[var(--fg-muted)] font-medium mb-10 max-w-2xl leading-relaxed"
              >
                Applications are open for the 2027 session at{" "}
                <span className="font-black text-[var(--fg)]">
                  Netrokona Collectorate School
                </span>{" "}
                — the only secondary school run by the Netrokona District
                Administration. A place where discipline meets opportunity.
              </motion.p>

              {/* ============ ACTION BUTTONS ============ */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.6, duration: 0.6, ease: EASE }}
                className="flex flex-col sm:flex-row gap-3 w-full justify-center mb-10"
              >
                {/* Primary — Apply Online */}
                <motion.div
                  whileHover={{ scale: 1.03, y: -3 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ type: "spring", stiffness: 400, damping: 22 }}
                  className="w-full sm:w-auto"
                >
                  <Link href="/admission" className="block w-full">
                    <Button
                      size="lg"
                      className="relative w-full sm:w-auto h-16 px-10 text-base font-bold rounded-2xl gradient-brand text-white shadow-[0_0_40px_-10px_var(--primary-glow)] hover:shadow-[0_0_60px_-15px_var(--primary-glow)] transition-all duration-500 group overflow-hidden ring-1 ring-inset ring-white/20"
                    >
                      <span className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent pointer-events-none" />
                      <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent group-hover:translate-x-full transition-transform duration-1000" />
                      <span className="relative z-10 flex items-center">
                        Apply Online Now
                        <ArrowRight
                          className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform duration-300"
                          strokeWidth={2.5}
                        />
                      </span>
                    </Button>
                  </Link>
                </motion.div>

                {/* Secondary — Contact Admissions */}
                <motion.div
                  whileHover={{ scale: 1.03, y: -3 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ type: "spring", stiffness: 400, damping: 22 }}
                  className="w-full sm:w-auto"
                >
                  <Link href="/contact" className="block w-full">
                    <Button
                      size="lg"
                      variant="outline"
                      className="relative w-full sm:w-auto h-16 px-10 text-base font-bold rounded-2xl bg-[var(--bg)]/60 backdrop-blur-md border border-[var(--border)] ring-1 ring-inset ring-white/[0.04] hover:border-[var(--primary)]/50 hover:text-[var(--primary)] hover:bg-[var(--card)] hover:shadow-lg hover:shadow-black/[0.04] transition-all duration-300 overflow-hidden group"
                    >
                      <span className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent pointer-events-none" />
                      <span className="absolute -top-6 -right-6 w-16 h-16 bg-brand-500/[0.12] rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                      <span className="relative">Contact Admissions</span>
                    </Button>
                  </Link>
                </motion.div>
              </motion.div>

              {/* ============ QUICK STAT STRIP ============ */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.75, duration: 0.7, ease: EASE }}
                className="w-full max-w-3xl grid grid-cols-2 md:grid-cols-4 gap-3 mb-8"
              >
                {quickStats.map((s, i) => {
                  const Icon = s.icon;
                  return (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 12 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{
                        delay: 0.8 + i * 0.06,
                        duration: 0.5,
                        ease: EASE,
                      }}
                      whileHover={{ y: -3 }}
                      className="group flex items-center gap-2.5 px-3.5 py-3 rounded-2xl bg-[var(--bg)]/60 backdrop-blur-md border border-[var(--border)] ring-1 ring-inset ring-white/[0.04] hover:border-[var(--primary)]/40 hover:bg-[var(--card)]/80 transition-all duration-300"
                    >
                      <div className="w-9 h-9 rounded-xl bg-[var(--primary)]/10 ring-1 ring-inset ring-[var(--primary)]/20 grid place-items-center text-[var(--primary)] group-hover:scale-110 transition-transform duration-300 flex-shrink-0">
                        <Icon className="h-4 w-4" strokeWidth={2.5} />
                      </div>
                      <div className="min-w-0 text-left">
                        <div className="text-base font-black text-[var(--fg)] leading-none tracking-tight">
                          {s.value}
                        </div>
                        <div className="text-[9px] uppercase tracking-[0.14em] font-bold text-[var(--fg-muted)] mt-1">
                          {s.label}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </motion.div>

              {/* ============ CONTACT QUICK-STRIP ============ */}
              <motion.div
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 1.1, duration: 0.6, ease: EASE }}
                className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-[11px] font-black uppercase tracking-[0.14em] text-[var(--fg-muted)]"
              >
                <a
                  href="tel:+8801793716822"
                  className="inline-flex items-center gap-1.5 hover:text-[var(--primary)] transition-colors duration-300 group"
                >
                  <Phone className="h-3.5 w-3.5 text-[var(--primary)] group-hover:rotate-12 transition-transform duration-300" strokeWidth={2.5} />
                  +880 1793-716822
                </a>
                <span className="hidden sm:inline w-px h-3 bg-[var(--border)]" />
                <a
                  href="https://www.facebook.com/p/Netrakona-Collectorate-School-100063856718814/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-[var(--primary)] transition-colors duration-300 group"
                >
                  <Facebook className="h-3.5 w-3.5 text-[var(--primary)] group-hover:scale-110 transition-transform duration-300" strokeWidth={2.5} />
                  Follow on Facebook
                  <ArrowRight className="h-3 w-3 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" strokeWidth={2.5} />
                </a>
                <span className="hidden sm:inline w-px h-3 bg-[var(--border)]" />
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-amber-500" strokeWidth={2.5} />
                  EIIN 138346
                </span>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}