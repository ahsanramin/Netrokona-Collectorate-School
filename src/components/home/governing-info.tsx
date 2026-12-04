"use client";

/* Aurum Prime X component layer — premium navy, emerald, gold and cream design. */

import {
  Building2,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  Landmark,
  GraduationCap,
  Users,
  Calendar,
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

/* =========================================================
   TINTS
   ========================================================= */
const TINTS = {
  blue: {
    icon: "text-blue-500",
    bg: "bg-blue-500/10",
    orb: "bg-blue-500",
    border: "hover:border-blue-500/40",
    shadow: "hover:shadow-blue-500/10",
    gradient: "from-blue-500 to-cyan-500",
    ring: "ring-blue-500/20",
    glow: "from-blue-500/25",
    conic: "from-blue-500/60 via-cyan-400/20 to-transparent",
  },
  amber: {
    icon: "text-amber-500",
    bg: "bg-amber-500/10",
    orb: "bg-amber-500",
    border: "hover:border-amber-500/40",
    shadow: "hover:shadow-amber-500/10",
    gradient: "from-amber-500 to-orange-500",
    ring: "ring-amber-500/20",
    glow: "from-amber-500/25",
    conic: "from-amber-500/60 via-orange-400/20 to-transparent",
  },
};

/* =========================================================
   GOVERNANCE CARD (with cursor spotlight)
   ========================================================= */
function GovernanceCard({
  icon: Icon,
  title,
  subtitle,
  body,
  tint,
  index,
  pills,
}: {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  title: string;
  subtitle: string;
  body: string;
  tint: (typeof TINTS)["blue"];
  index: number;
  pills: string[];
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(-500);
  const my = useMotionValue(-500);
  const sx = useSpring(mx, { stiffness: 180, damping: 25, mass: 0.4 });
  const sy = useSpring(my, { stiffness: 180, damping: 25, mass: 0.4 });
  const spotlight = useMotionTemplate`radial-gradient(500px circle at ${sx}px ${sy}px, rgba(255,255,255,0.09), transparent 70%)`;

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const r = ref.current.getBoundingClientRect();
    mx.set(e.clientX - r.left);
    my.set(e.clientY - r.top);
  };
  const handleLeave = () => {
    mx.set(-500);
    my.set(-500);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 40, rotateY: index === 0 ? -8 : 8 }}
      whileInView={{ opacity: 1, y: 0, rotateY: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ delay: index * 0.12, duration: 0.8, ease: EASE }}
      style={{ perspective: 1400 }}
      className="relative group"
    >
      {/* Outer hover aura */}
      <div
        className={`absolute -inset-1.5 rounded-[2.5rem] bg-gradient-to-br ${tint.glow} via-transparent to-transparent opacity-0 group-hover:opacity-100 blur-xl transition-opacity duration-700 -z-10 pointer-events-none`}
      />

      <div
        ref={ref}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        className={`
          relative h-full p-8 sm:p-10 rounded-[2.5rem] overflow-hidden
          bg-[var(--card)]/70 backdrop-blur-xl border border-[var(--border)]
          ring-1 ring-inset ring-white/[0.04]
          ${tint.border} ${tint.shadow}
          hover:shadow-2xl hover:shadow-black/[0.08] hover:-translate-y-1.5
          transition-all duration-500 flex flex-col
        `}
      >
        {/* Cursor spotlight */}
        <motion.div
          aria-hidden
          className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-[1]"
          style={{ background: spotlight }}
        />

        {/* Rotating conic border */}
        <div className="absolute inset-0 rounded-[2.5rem] opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none z-[2] overflow-hidden">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
            className={`absolute -inset-[200%] bg-[conic-gradient(from_0deg,var(--tw-gradient-stops))] ${tint.conic}`}
            style={{
              WebkitMask:
                "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
              WebkitMaskComposite: "xor",
              maskComposite: "exclude",
              padding: "1.5px",
              borderRadius: "2.5rem",
            }}
          />
        </div>

        {/* Top hairline */}
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.12] to-transparent z-20 pointer-events-none" />

        {/* Orb */}
        <div
          className={`absolute -top-16 -right-16 w-48 h-48 rounded-full opacity-[0.18] blur-3xl pointer-events-none group-hover:opacity-40 group-hover:scale-125 transition-all duration-700 ${tint.orb}`}
        />

        {/* Ghost watermark icon (rotates & scales on hover) */}
        <motion.div
          animate={{ rotate: 12 }}
          whileHover={{ rotate: 30, scale: 1.15 }}
          transition={{ duration: 0.6, ease: EASE }}
          className="absolute -bottom-8 -right-8 pointer-events-none"
        >
          <Icon
            className={`w-40 h-40 opacity-[0.03] ${tint.icon}`}
            strokeWidth={1}
          />
        </motion.div>

        {/* Ghost index */}
        <div className="absolute top-4 right-6 text-[80px] font-black leading-none text-[var(--fg)]/[0.025] select-none pointer-events-none tracking-tighter group-hover:text-[var(--fg)]/[0.05] transition-colors duration-500">
          {String(index + 1).padStart(2, "0")}
        </div>

        {/* Icon medallion */}
        <div className="relative z-10 mb-8">
          <motion.div
            whileHover={{ rotateY: 180 }}
            transition={{ duration: 0.8, ease: EASE }}
            style={{ transformStyle: "preserve-3d" }}
            className={`
              relative inline-flex items-center justify-center w-16 h-16 rounded-2xl
              ${tint.bg} ${tint.icon} ring-1 ${tint.ring}
              transition-all duration-500 shadow-sm group-hover:scale-110
            `}
          >
            {/* Inner sheen */}
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/[0.1] via-transparent to-transparent pointer-events-none" />
            <Icon className="h-8 w-8 relative" strokeWidth={2.5} />

            {/* Orbiting particle */}
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 pointer-events-none"
            >
              <div
                className={`absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full ${tint.orb} opacity-60`}
              />
            </motion.div>
          </motion.div>
        </div>

        {/* Content */}
        <div className="relative z-10 flex-1 flex flex-col">
          {/* Subtitle (kicker) */}
          <div className="text-[10px] font-black uppercase tracking-[0.18em] text-[var(--fg-muted)] mb-2">
            {subtitle}
          </div>

          {/* Title */}
          <h3 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4 leading-tight tracking-tight group-hover:text-[var(--primary)] transition-colors duration-300">
            {title}
          </h3>

          {/* Body */}
          <p className="text-[var(--fg-muted)] leading-[1.75] text-[15px] sm:text-base mb-6 flex-1 font-medium">
            {body}
          </p>

          {/* Trust pills */}
          <div className="flex flex-wrap gap-2 mb-6">
            {pills.map((p, pi) => (
              <motion.span
                key={p}
                initial={{ opacity: 0, y: 8 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{
                  delay: 0.3 + pi * 0.08,
                  duration: 0.4,
                  ease: EASE,
                }}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full ${tint.bg} ${tint.icon} ring-1 ${tint.ring} text-[9px] font-black uppercase tracking-[0.14em]`}
              >
                <BadgeCheck className="h-3 w-3" strokeWidth={2.5} />
                {p}
              </motion.span>
            ))}
          </div>

          {/* Footer trust */}
          <div className="relative pt-6 border-t border-[var(--border)] flex items-center gap-3">
            <div
              className={`p-1 rounded-full ${tint.bg} ${tint.icon} ring-1 ${tint.ring}`}
            >
              <CheckCircle2 className="h-4 w-4" strokeWidth={2.5} />
            </div>
            <span className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)]">
              Officially Recognized
            </span>
          </div>
        </div>

        {/* Animated bottom bar */}
        <div className="absolute bottom-0 left-0 right-0 h-1 overflow-hidden">
          <div
            className={`h-full w-0 group-hover:w-full bg-gradient-to-r ${tint.gradient} transition-all duration-700 rounded-r-full shadow-sm`}
          />
        </div>
      </div>
    </motion.div>
  );
}

/* =========================================================
   MAIN
   ========================================================= */
export function GoverningInfo({ about }: { about: any }) {
  /* Safe fallbacks — fully NCS-specific */
  const districtInfo =
    about?.districtAdministration ||
    "Netrokona Collectorate School is directly supervised by the District Administration of Netrokona, ensuring transparent governance, accountable management, and a strong connection with the local community.";

  const ministryInfo =
    about?.ministryInfo ||
    about?.biamFoundation ||
    "Operating under the Ministry of Education's national curriculum for Classes 6–10, NCS follows modern teaching standards, standardized assessments, and government-approved teacher training — giving every student a nationally recognized foundation.";

  const cards = [
    {
      icon: Landmark,
      title: "District Administration, Netrokona",
      subtitle: "Primary Governance",
      body: districtInfo,
      tint: TINTS.blue,
      pills: ["Direct Supervision", "Public Accountability"],
    },
    {
      icon: GraduationCap,
      title: "Ministry of Education",
      subtitle: "Policy & Curriculum",
      body: ministryInfo,
      tint: TINTS.amber,
      pills: ["National Curriculum", "Class 6 – 10"],
    },
  ];

  /* Trust strip below cards */
  const trustStats = [
    { icon: Calendar, value: "2016", label: "Established" },
    { icon: BadgeCheck, value: "138346", label: "EIIN" },
    { icon: Users, value: "600+", label: "Students" },
  ];

  const headlineWords = ["Guided", "by", "Trusted"];
  const headlineHighlight = ["Institutions."];

  return (
    <section
      className="relative py-24 lg:py-32 overflow-hidden bg-[var(--bg)]"
      aria-labelledby="governance-heading"
    >
      {/* ============ AMBIENT BACKGROUND ============ */}
      <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-[var(--primary)]/[0.06] rounded-full blur-[120px] pointer-events-none -translate-y-1/2" />
      <div className="absolute bottom-0 right-1/4 w-[520px] h-[520px] bg-amber-500/[0.06] rounded-full blur-[120px] pointer-events-none translate-y-1/2" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-brand-500/[0.04] rounded-full blur-[140px] pointer-events-none" />

      <div
        className="absolute inset-0 opacity-[0.35] pointer-events-none"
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

      <div className="relative max-w-7xl mx-auto px-4 lg:px-8">
        {/* ============ HEADER ============ */}
        <div className="text-center mb-16 lg:mb-20">
          {/* Eyebrow with live pulse */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: EASE }}
            className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[var(--card)]/70 backdrop-blur-md border border-[var(--border)] ring-1 ring-inset ring-white/[0.04] shadow-sm shadow-black/[0.02] mb-6"
          >
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
            </span>
            <Sparkles
              className="h-3.5 w-3.5 text-[var(--primary)]"
              strokeWidth={2.5}
            />
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--fg)]">
              Our Governance
            </span>
          </motion.div>

          {/* Word-by-word headline */}
          <h2
            id="governance-heading"
            className="text-4xl lg:text-6xl font-black font-display tracking-tight leading-[1.05]"
          >
            {headlineWords.map((w, i) => (
              <motion.span
                key={i}
                initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
                whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                viewport={{ once: true }}
                transition={{
                  delay: 0.1 + i * 0.07,
                  duration: 0.6,
                  ease: EASE,
                }}
                className="inline-block"
              >
                {w}
                {"\u00A0"}
              </motion.span>
            ))}
            <br className="hidden sm:block" />
            {headlineHighlight.map((w, i) => (
              <motion.span
                key={`h-${i}`}
                initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
                whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                viewport={{ once: true }}
                transition={{
                  delay: 0.35,
                  duration: 0.65,
                  ease: EASE,
                }}
                className="gradient-text inline-block"
              >
                {w}
              </motion.span>
            ))}
          </h2>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.45, duration: 0.6, ease: EASE }}
            className="mt-6 text-base lg:text-lg text-[var(--fg-muted)] max-w-2xl mx-auto font-medium leading-relaxed"
          >
            Netrokona Collectorate School operates under the direct supervision
            of the District Administration and follows the national curriculum
            set by the Ministry of Education — the only secondary school in
            Netrokona with this dual oversight.
          </motion.p>

          {/* Ornament divider */}
          <motion.svg
            width="140"
            height="16"
            viewBox="0 0 140 16"
            className="mx-auto mt-8"
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
          >
            <motion.line
              x1="0"
              y1="8"
              x2="60"
              y2="8"
              stroke="currentColor"
              strokeWidth="1.5"
              className="text-[var(--border)]"
              variants={{ hidden: { pathLength: 0 }, show: { pathLength: 1 } }}
              transition={{ duration: 0.8, delay: 0.6, ease: EASE }}
            />
            <motion.circle
              cx="70"
              cy="8"
              r="3"
              className="fill-[var(--primary)]"
              variants={{ hidden: { scale: 0 }, show: { scale: 1 } }}
              transition={{ duration: 0.4, delay: 1.0, ease: EASE }}
            />
            <motion.line
              x1="80"
              y1="8"
              x2="140"
              y2="8"
              stroke="currentColor"
              strokeWidth="1.5"
              className="text-[var(--border)]"
              variants={{ hidden: { pathLength: 0 }, show: { pathLength: 1 } }}
              transition={{ duration: 0.8, delay: 0.6, ease: EASE }}
            />
          </motion.svg>
        </div>

        {/* ============ CARDS ============ */}
        <div className="grid md:grid-cols-2 gap-6 lg:gap-8">
          {cards.map((c, i) => (
            <GovernanceCard key={i} {...c} index={i} />
          ))}
        </div>

        {/* ============ TRUST STAT STRIP ============ */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4, duration: 0.7, ease: EASE }}
          className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 max-w-3xl mx-auto"
        >
          {trustStats.map((s, i) => {
            const SIcon = s.icon;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{
                  delay: 0.5 + i * 0.07,
                  duration: 0.5,
                  ease: EASE,
                }}
                whileHover={{ y: -3 }}
                className="group flex items-center gap-3 px-4 py-3 rounded-2xl bg-[var(--card)]/60 backdrop-blur-md border border-[var(--border)] ring-1 ring-inset ring-white/[0.04] hover:border-[var(--primary)]/30 hover:bg-[var(--card)]/80 transition-all duration-300"
              >
                <div className="w-10 h-10 rounded-xl bg-[var(--primary)]/10 ring-1 ring-inset ring-[var(--primary)]/20 flex items-center justify-center text-[var(--primary)] group-hover:scale-110 transition-transform duration-300">
                  <SIcon className="h-4 w-4" strokeWidth={2.5} />
                </div>
                <div className="min-w-0">
                  <div className="text-lg font-black text-[var(--fg)] leading-none tracking-tight">
                    {s.value}
                  </div>
                  <div className="text-[10px] uppercase tracking-[0.14em] font-bold text-[var(--fg-muted)] mt-1">
                    {s.label}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}