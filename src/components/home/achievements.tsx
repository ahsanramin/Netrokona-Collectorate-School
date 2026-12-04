"use client";

/* Aurum Prime X component layer — premium navy, emerald, gold and cream design. */

import { useRef } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useMotionTemplate,
} from "framer-motion";
import {
  Trophy,
  Award,
  Medal,
  GraduationCap,
  Sparkles,
  ChevronRight,
  Users,
  BookOpen,
  Building2,
  Calendar,
} from "lucide-react";
import Link from "next/link";

const EASE = [0.22, 1, 0.36, 1] as const;

/* =========================================================
   TINT SYSTEM
   ========================================================= */
const TINTS = {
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
  emerald: {
    icon: "text-emerald-500",
    bg: "bg-emerald-500/10",
    orb: "bg-emerald-500",
    border: "hover:border-emerald-500/40",
    shadow: "hover:shadow-emerald-500/10",
    gradient: "from-emerald-500 to-teal-500",
    ring: "ring-emerald-500/20",
    glow: "from-emerald-500/25",
    conic: "from-emerald-500/60 via-teal-400/20 to-transparent",
  },
  purple: {
    icon: "text-purple-500",
    bg: "bg-purple-500/10",
    orb: "bg-purple-500",
    border: "hover:border-purple-500/40",
    shadow: "hover:shadow-purple-500/10",
    gradient: "from-purple-500 to-pink-500",
    ring: "ring-purple-500/20",
    glow: "from-purple-500/25",
    conic: "from-purple-500/60 via-pink-400/20 to-transparent",
  },
};

/* =========================================================
   ACHIEVEMENT CARD (with cursor-tracked spotlight)
   ========================================================= */
function AchievementCard({
  item,
  index,
}: {
  item: {
    icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
    title: string;
    subtitle: string;
    tint: (typeof TINTS)["amber"];
  };
  index: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  const mx = useMotionValue(-400);
  const my = useMotionValue(-400);
  const sx = useSpring(mx, { stiffness: 180, damping: 25, mass: 0.4 });
  const sy = useSpring(my, { stiffness: 180, damping: 25, mass: 0.4 });

  const spotlight = useMotionTemplate`radial-gradient(420px circle at ${sx}px ${sy}px, rgba(255,255,255,0.09), transparent 70%)`;

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    mx.set(e.clientX - rect.left);
    my.set(e.clientY - rect.top);
  };

  const handleLeave = () => {
    mx.set(-400);
    my.set(-400);
  };

  const Icon = item.icon;
  const theme = item.tint;

  return (
    <motion.div
      initial={{ opacity: 0, y: 40, rotateX: -10 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ delay: index * 0.09, duration: 0.75, ease: EASE }}
      className="relative group"
      style={{ perspective: 1200 }}
    >
      {/* OUTER HOVER AURA */}
      <div
        className={`absolute -inset-1 rounded-[2rem] bg-gradient-to-br ${theme.glow} via-transparent to-transparent opacity-0 group-hover:opacity-100 blur-xl transition-all duration-700 -z-10 pointer-events-none`}
      />

      <div
        ref={ref}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        className={`
          relative h-full p-6 sm:p-7 rounded-[2rem] cursor-default overflow-hidden
          bg-[var(--card)]/70 backdrop-blur-xl border border-[var(--border)]
          ring-1 ring-inset ring-white/[0.04]
          ${theme.border} ${theme.shadow}
          hover:shadow-2xl hover:shadow-black/[0.08] hover:-translate-y-1.5
          transition-all duration-500 flex flex-col
        `}
      >
        {/* CURSOR SPOTLIGHT */}
        <motion.div
          aria-hidden
          className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-[1]"
          style={{ background: spotlight }}
        />

        {/* ROTATING CONIC BORDER GLOW (hover only) */}
        <div className="absolute inset-0 rounded-[2rem] opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none z-[2] overflow-hidden">
          <div
            className={`absolute -inset-[200%] bg-[conic-gradient(from_0deg,var(--tw-gradient-stops))] ${theme.conic} animate-spin-slow`}
            style={{
              animation: "spin 8s linear infinite",
              WebkitMask:
                "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
              WebkitMaskComposite: "xor",
              maskComposite: "exclude",
              padding: "1.5px",
              borderRadius: "2rem",
            }}
          />
        </div>

        {/* TOP HAIRLINE */}
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.12] to-transparent pointer-events-none z-20" />

        {/* BACKGROUND ORB */}
        <div
          className={`absolute -top-12 -right-12 w-32 h-32 rounded-full opacity-[0.15] blur-2xl pointer-events-none group-hover:scale-150 group-hover:opacity-[0.3] transition-all duration-700 ${theme.orb}`}
        />

        {/* GHOST INDEX */}
        <div className="absolute top-3 right-5 text-[70px] font-black leading-none text-[var(--fg)]/[0.025] select-none pointer-events-none tracking-tighter group-hover:text-[var(--fg)]/[0.05] transition-colors duration-500">
          {String(index + 1).padStart(2, "0")}
        </div>

        {/* ICON MEDALLION */}
        <div className="relative mb-7 z-10">
          <motion.div
            whileHover={{ rotate: -8, scale: 1.08 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className={`
              relative inline-flex items-center justify-center w-14 h-14 rounded-2xl
              ${theme.bg} ${theme.icon} ring-1 ${theme.ring} shadow-sm
            `}
          >
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/[0.12] via-transparent to-transparent pointer-events-none" />
            <Icon className="h-7 w-7 relative" strokeWidth={2.5} />
            {/* Pulse ring on hover */}
            <div
              className={`absolute inset-0 rounded-2xl ring-2 ${theme.ring} opacity-0 group-hover:opacity-100 group-hover:scale-110 transition-all duration-700`}
            />
          </motion.div>
        </div>

        {/* TEXT */}
        <div className="relative z-10 flex-1 flex flex-col">
          <h3 className="font-bold text-lg sm:text-xl text-[var(--fg)] mb-2.5 leading-snug tracking-tight group-hover:text-[var(--primary)] transition-colors duration-300">
            {item.title}
          </h3>
          <p className="text-sm font-medium text-[var(--fg-muted)] leading-relaxed mt-auto">
            {item.subtitle}
          </p>
        </div>

        {/* BOTTOM ACCENT BAR */}
        <div className="absolute bottom-0 left-0 right-0 h-1 overflow-hidden">
          <div
            className={`h-full w-0 group-hover:w-full bg-gradient-to-r ${theme.gradient} transition-all duration-700 rounded-r-full shadow-sm`}
          />
        </div>
      </div>
    </motion.div>
  );
}

/* =========================================================
   MAIN SECTION
   ========================================================= */
export function Achievements({ stats }: { stats: any }) {
  const items = [
    {
      icon: Trophy,
      title: "Best School Award",
      subtitle: "Netrokona District, 2024",
      tint: TINTS.amber,
    },
    {
      icon: Award,
      title: "Academic Excellence",
      subtitle: "Consistent 98% pass rate",
      tint: TINTS.blue,
    },
    {
      icon: Medal,
      title: "Science Olympiad",
      subtitle: "3 national medals in 2025",
      tint: TINTS.emerald,
    },
    {
      icon: GraduationCap,
      title: "Established 2016",
      subtitle: "Run by the District Administration",
      tint: TINTS.purple,
    },
  ];

  const trustStats = [
    { icon: Users, label: "Faculty", value: "19" },
    { icon: BookOpen, label: "Students", value: "600+" },
    { icon: Building2, label: "Classrooms", value: "14" },
    { icon: Calendar, label: "Since", value: "2016" },
  ];

  const headline = ["Recognized", "for", "Excellence", "&", "Impact."];

  return (
    <section className="relative py-24 lg:py-32 overflow-hidden bg-[var(--bg-soft)]">
      {/* ================= AMBIENT BACKGROUND ================= */}
      <div
        className="absolute inset-0 opacity-[0.4] pointer-events-none"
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

      <div className="absolute top-0 left-1/4 w-[520px] h-[520px] bg-[var(--primary)]/[0.1] rounded-full blur-[120px] pointer-events-none -translate-y-1/2" />
      <div className="absolute bottom-0 right-1/4 w-[520px] h-[520px] bg-amber-500/[0.1] rounded-full blur-[120px] pointer-events-none translate-y-1/2" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-brand-500/[0.04] rounded-full blur-[140px] pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 lg:px-8">
        {/* ================= HEADER ================= */}
        <div className="text-center mb-16 lg:mb-20">
          {/* Eyebrow badge with pulsing dot */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: EASE }}
            className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[var(--card)]/70 backdrop-blur-md border border-[var(--border)] ring-1 ring-inset ring-white/[0.04] shadow-sm shadow-black/[0.02] mb-6"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <Sparkles
              className="h-3.5 w-3.5 text-[var(--primary)]"
              strokeWidth={2.5}
            />
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--fg)]">
              Our Pride
            </span>
          </motion.div>

          {/* Word-by-word headline */}
          <h2 className="text-4xl lg:text-6xl font-black font-display tracking-tight leading-[1.05]">
            {headline.map((word, i) => (
              <motion.span
                key={i}
                initial={{ opacity: 0, y: 24, filter: "blur(10px)" }}
                whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                viewport={{ once: true }}
                transition={{
                  delay: 0.08 + i * 0.07,
                  duration: 0.65,
                  ease: EASE,
                }}
                className={
                  i >= 2 ? "gradient-text inline-block" : "inline-block"
                }
              >
                {word}
                {i < headline.length - 1 ? "\u00A0" : ""}
              </motion.span>
            ))}
          </h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.45, duration: 0.6, ease: EASE }}
            className="mt-6 text-base lg:text-lg text-[var(--fg-muted)] max-w-2xl mx-auto font-medium leading-relaxed"
          >
            From national olympiads to consistent academic success, our
            commitment to quality education at Netrokona Collectorate School
            has earned us recognition across the region.
          </motion.p>

          {/* Animated ornament divider */}
          <motion.svg
            width="120"
            height="20"
            viewBox="0 0 120 20"
            className="mx-auto mt-8"
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
          >
            <motion.line
              x1="0"
              y1="10"
              x2="50"
              y2="10"
              stroke="currentColor"
              strokeWidth="1.5"
              className="text-[var(--border)]"
              variants={{
                hidden: { pathLength: 0 },
                show: { pathLength: 1 },
              }}
              transition={{ duration: 0.8, delay: 0.5, ease: EASE }}
            />
            <motion.circle
              cx="60"
              cy="10"
              r="3"
              className="fill-[var(--primary)]"
              variants={{
                hidden: { scale: 0, opacity: 0 },
                show: { scale: 1, opacity: 1 },
              }}
              transition={{ duration: 0.4, delay: 0.9, ease: EASE }}
            />
            <motion.line
              x1="70"
              y1="10"
              x2="120"
              y2="10"
              stroke="currentColor"
              strokeWidth="1.5"
              className="text-[var(--border)]"
              variants={{
                hidden: { pathLength: 0 },
                show: { pathLength: 1 },
              }}
              transition={{ duration: 0.8, delay: 0.5, ease: EASE }}
            />
          </motion.svg>
        </div>

        {/* ================= ACHIEVEMENTS GRID ================= */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
          {items.map((a, i) => (
            <AchievementCard key={i} item={a} index={i} />
          ))}
        </div>

        {/* ================= TRUST STAT STRIP ================= */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4, duration: 0.7, ease: EASE }}
          className="mt-14 grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 max-w-4xl mx-auto"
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
                  delay: 0.45 + i * 0.07,
                  duration: 0.5,
                  ease: EASE,
                }}
                className="group flex items-center gap-3 px-4 py-3 rounded-2xl bg-[var(--card)]/60 backdrop-blur-md border border-[var(--border)] ring-1 ring-inset ring-white/[0.04] hover:border-[var(--primary)]/30 hover:bg-[var(--card)]/80 transition-all duration-300"
              >
                <div className="w-9 h-9 rounded-xl bg-[var(--primary)]/10 flex items-center justify-center text-[var(--primary)] group-hover:scale-110 transition-transform duration-300">
                  <SIcon className="h-4 w-4" strokeWidth={2.5} />
                </div>
                <div className="min-w-0">
                  <div className="text-base sm:text-lg font-black text-[var(--fg)] leading-none tracking-tight">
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

        {/* ================= CTA (magnetic) ================= */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.7, duration: 0.6, ease: EASE }}
          className="mt-14 text-center"
        >
          <motion.div
            whileHover={{ scale: 1.03, y: -3 }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: "spring", stiffness: 400, damping: 22 }}
            className="inline-block"
          >
            <Link
              href="/achievements"
              className="group relative inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-[var(--fg)] text-[var(--bg)] text-[12px] font-black uppercase tracking-[0.14em] hover:shadow-2xl hover:shadow-[var(--primary)]/20 transition-all duration-300 ring-1 ring-inset ring-white/[0.08] overflow-hidden"
            >
              {/* Top hairline */}
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent pointer-events-none" />

              {/* Shimmer sweep */}
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none" />

              <span className="relative">View All Achievements</span>
              <ChevronRight
                className="relative h-4 w-4 group-hover:translate-x-1 transition-transform duration-300"
                strokeWidth={2.5}
              />
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}