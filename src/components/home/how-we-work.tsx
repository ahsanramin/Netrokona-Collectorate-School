"use client";

/* Aurum Prime X component layer — premium navy, emerald, gold and cream design. */

import { useRef } from "react";
import {
  BookOpen,
  Users,
  Award,
  Shield,
  Zap,
  Target,
  Sparkles,
  ArrowRight,
  Landmark,
  BadgeCheck,
  Building2,
  GraduationCap,
  Calendar,
} from "lucide-react";
import {
  motion,
  useMotionValue,
  useSpring,
  useMotionTemplate,
} from "framer-motion";

const EASE = [0.22, 1, 0.36, 1] as const;

/* =========================================
   TINT SYSTEM
   ========================================= */
const TINTS = {
  blue: {
    iconBg: "bg-blue-500/10",
    iconColor: "text-blue-500",
    hoverIcon: "group-hover:bg-blue-500",
    gradient: "from-blue-500 to-cyan-500",
    orb: "bg-blue-500",
    ring: "ring-blue-500/20",
    glow: "from-blue-500/20",
    conic: "from-blue-500/60 via-cyan-400/20 to-transparent",
  },
  amber: {
    iconBg: "bg-amber-500/10",
    iconColor: "text-amber-500",
    hoverIcon: "group-hover:bg-amber-500",
    gradient: "from-amber-500 to-orange-500",
    orb: "bg-amber-500",
    ring: "ring-amber-500/20",
    glow: "from-amber-500/20",
    conic: "from-amber-500/60 via-orange-400/20 to-transparent",
  },
  emerald: {
    iconBg: "bg-emerald-500/10",
    iconColor: "text-emerald-500",
    hoverIcon: "group-hover:bg-emerald-500",
    gradient: "from-emerald-500 to-teal-500",
    orb: "bg-emerald-500",
    ring: "ring-emerald-500/20",
    glow: "from-emerald-500/20",
    conic: "from-emerald-500/60 via-teal-400/20 to-transparent",
  },
  purple: {
    iconBg: "bg-purple-500/10",
    iconColor: "text-purple-500",
    hoverIcon: "group-hover:bg-purple-500",
    gradient: "from-purple-500 to-pink-500",
    orb: "bg-purple-500",
    ring: "ring-purple-500/20",
    glow: "from-purple-500/20",
    conic: "from-purple-500/60 via-pink-400/20 to-transparent",
  },
  rose: {
    iconBg: "bg-rose-500/10",
    iconColor: "text-rose-500",
    hoverIcon: "group-hover:bg-rose-500",
    gradient: "from-rose-500 to-red-500",
    orb: "bg-rose-500",
    ring: "ring-rose-500/20",
    glow: "from-rose-500/20",
    conic: "from-rose-500/60 via-red-400/20 to-transparent",
  },
  indigo: {
    iconBg: "bg-indigo-500/10",
    iconColor: "text-indigo-500",
    hoverIcon: "group-hover:bg-indigo-500",
    gradient: "from-indigo-500 to-blue-500",
    orb: "bg-indigo-500",
    ring: "ring-indigo-500/20",
    glow: "from-indigo-500/20",
    conic: "from-indigo-500/60 via-blue-400/20 to-transparent",
  },
};

/* =========================================================
   FEATURE CARD (cursor spotlight)
   ========================================================= */
function FeatureCard({
  icon: Icon,
  title,
  description,
  tint,
  index,
  className,
}: {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  title: string;
  description: string;
  tint: (typeof TINTS)["blue"];
  index: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(-400);
  const my = useMotionValue(-400);
  const sx = useSpring(mx, { stiffness: 180, damping: 25, mass: 0.4 });
  const sy = useSpring(my, { stiffness: 180, damping: 25, mass: 0.4 });
  const spotlight = useMotionTemplate`radial-gradient(440px circle at ${sx}px ${sy}px, rgba(255,255,255,0.09), transparent 70%)`;

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const r = ref.current.getBoundingClientRect();
    mx.set(e.clientX - r.left);
    my.set(e.clientY - r.top);
  };
  const handleLeave = () => {
    mx.set(-400);
    my.set(-400);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 36, rotateX: -8 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ delay: index * 0.07, duration: 0.75, ease: EASE }}
      style={{ perspective: 1200 }}
      className={`relative group ${className ?? ""}`}
    >
      {/* Outer glow aura */}
      <div
        className={`absolute -inset-1 rounded-[2rem] bg-gradient-to-br ${tint.glow} via-transparent to-transparent opacity-0 group-hover:opacity-100 blur-xl transition-opacity duration-500 -z-10 pointer-events-none`}
      />

      <div
        ref={ref}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        className="relative h-full p-6 sm:p-8 rounded-[2rem] flex flex-col overflow-hidden bg-[var(--card)]/70 backdrop-blur-xl border border-[var(--border)] ring-1 ring-inset ring-white/[0.04] hover:border-[var(--primary)]/40 hover:shadow-2xl hover:shadow-black/[0.08] hover:-translate-y-1 transition-all duration-500"
      >
        {/* Cursor spotlight */}
        <motion.div
          aria-hidden
          className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-[1]"
          style={{ background: spotlight }}
        />

        {/* Rotating conic border */}
        <div className="absolute inset-0 rounded-[2rem] opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none z-[2] overflow-hidden">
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
              borderRadius: "2rem",
            }}
          />
        </div>

        {/* Top hairline */}
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.1] to-transparent z-20 pointer-events-none" />

        {/* Background orb */}
        <div
          className={`absolute -top-12 -right-12 w-32 h-32 rounded-full opacity-[0.15] blur-2xl pointer-events-none group-hover:scale-150 group-hover:opacity-[0.28] transition-all duration-700 ${tint.orb}`}
        />

        {/* Ghost index */}
        <div className="absolute top-3 right-5 text-[72px] font-black leading-none text-[var(--fg)]/[0.025] select-none pointer-events-none tracking-tighter group-hover:text-[var(--fg)]/[0.045] group-hover:scale-110 origin-top-right transition-all duration-500">
          {String(index + 1).padStart(2, "0")}
        </div>

        <div className="relative z-10 flex-1 flex flex-col">
          {/* Icon medallion */}
          <div className="relative mb-7 shrink-0">
            <div
              className={`
                relative w-14 h-14 rounded-2xl grid place-items-center
                ${tint.iconBg} ${tint.iconColor}
                ring-1 ${tint.ring}
                group-hover:scale-110 group-hover:-rotate-3 group-hover:text-white
                transition-all duration-500 shadow-sm ${tint.hoverIcon}
              `}
            >
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/[0.1] via-transparent to-transparent pointer-events-none" />
              <Icon className="h-7 w-7 relative" strokeWidth={2.5} />

              {/* Pulse ring on hover */}
              <div
                className={`absolute inset-0 rounded-2xl ring-2 ${tint.ring} opacity-0 group-hover:opacity-100 group-hover:scale-110 transition-all duration-700`}
              />
            </div>
          </div>

          {/* Title */}
          <h3 className="text-xl sm:text-2xl font-bold mb-3 text-[var(--fg)] group-hover:text-[var(--primary)] transition-colors duration-300 tracking-tight leading-snug">
            {title}
          </h3>

          {/* Description */}
          <p className="text-[var(--fg-muted)] font-medium leading-relaxed text-sm sm:text-[15px] flex-1">
            {description}
          </p>

          {/* Learn more */}
          <div className="mt-6 flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.14em] text-[var(--primary)] opacity-0 group-hover:opacity-100 translate-x-2 group-hover:translate-x-0 transition-all duration-300">
            Learn more
            <ArrowRight
              className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform duration-300"
              strokeWidth={2.5}
            />
          </div>
        </div>

        {/* Bottom accent bar */}
        <div className="absolute bottom-0 left-0 right-0 h-1">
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
export function HowWeWork() {
  const features = [
    {
      title: "Personalized Learning",
      description:
        "With 19 dedicated teachers for 600+ students, every learner at NCS receives meaningful guidance and continuous mentorship — a rare privilege in government secondary education.",
      icon: Users,
      className: "md:col-span-2 lg:col-span-2",
      tint: TINTS.blue,
    },
    {
      title: "National Curriculum, Classes 6–10",
      description:
        "Structured education following the Ministry of Education's national curriculum for secondary students, from Class 6 through Class 10.",
      icon: BookOpen,
      className: "md:col-span-1 lg:col-span-1",
      tint: TINTS.amber,
    },
    {
      title: "District Admin. Oversight",
      description:
        "Directly supervised by the District Administration of Netrokona — a level of public accountability that sets NCS apart from every other secondary school in the district.",
      icon: Landmark,
      className: "md:col-span-1 lg:col-span-1",
      tint: TINTS.emerald,
    },
    {
      title: "Safe, Spacious Campus",
      description:
        "An 84.5-decimal campus with a 40.5-decimal playground, 14 modern classrooms, 15,000 sq. ft. of floor space, and a wheelchair-accessible entrance and parking area — designed for safety, inclusion, and open-air play.",
      icon: Shield,
      className: "md:col-span-2 lg:col-span-2",
      tint: TINTS.purple,
    },
    {
      title: "Continuous Assessment",
      description:
        "Regular progress tracking and structured parent-teacher engagement keep families informed and students on track.",
      icon: Target,
      className: "md:col-span-1 lg:col-span-1",
      tint: TINTS.rose,
    },
    {
      title: "Co-Curricular Excellence",
      description:
        "The NCS Language Club, cultural and national observances, and student competitions that build confidence, leadership, and community spirit.",
      icon: Zap,
      className: "md:col-span-1 lg:col-span-1",
      tint: TINTS.indigo,
    },
  ];

  /* Trust strip */
  const trustStats = [
    { icon: Users, value: "600+", label: "Students" },
    { icon: GraduationCap, value: "19", label: "Faculty" },
    { icon: Building2, value: "14", label: "Classrooms" },
    { icon: Calendar, value: "2016", label: "Established" },
  ];

  const headlineWords = ["Everything", "your", "child"];
  const highlightWords = ["needs", "to", "succeed."];

  return (
    <section
      className="relative py-24 lg:py-32 overflow-hidden bg-[var(--bg)]"
      aria-labelledby="advantage-heading"
    >
      {/* ============ AMBIENT BACKGROUND ============ */}
      <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-[var(--primary)]/[0.06] rounded-full blur-[120px] pointer-events-none -translate-y-1/2" />
      <div className="absolute bottom-0 left-1/4 w-[520px] h-[520px] bg-amber-500/[0.06] rounded-full blur-[120px] pointer-events-none translate-y-1/3" />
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
        <div className="text-center max-w-3xl mx-auto mb-16 lg:mb-20">
          {/* Eyebrow with live dot */}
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
              The NCS Advantage
            </span>
          </motion.div>

          {/* Word-by-word headline */}
          <h2
            id="advantage-heading"
            className="text-4xl md:text-5xl lg:text-6xl font-black font-display tracking-tight leading-[1.05] mb-6"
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
            {highlightWords.map((w, i) => (
              <motion.span
                key={`h-${i}`}
                initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
                whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                viewport={{ once: true }}
                transition={{
                  delay: 0.32 + i * 0.07,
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

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.55, duration: 0.6, ease: EASE }}
            className="text-base lg:text-lg text-[var(--fg-muted)] font-medium leading-relaxed"
          >
            As the only secondary school in Netrokona run by the District
            Administration, we combine government accountability with modern
            teaching — so every student thrives.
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
              transition={{ duration: 0.8, delay: 0.65, ease: EASE }}
            />
            <motion.circle
              cx="70"
              cy="8"
              r="3"
              className="fill-[var(--primary)]"
              variants={{ hidden: { scale: 0 }, show: { scale: 1 } }}
              transition={{ duration: 0.4, delay: 1.05, ease: EASE }}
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
              transition={{ duration: 0.8, delay: 0.65, ease: EASE }}
            />
          </motion.svg>
        </div>

        {/* ============ FEATURE BENTO GRID ============ */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-3 gap-5 lg:gap-6 auto-rows-[minmax(240px,auto)]">
          {features.map((f, i) => (
            <FeatureCard
              key={i}
              icon={f.icon}
              title={f.title}
              description={f.description}
              tint={f.tint}
              index={i}
              className={f.className}
            />
          ))}
        </div>

        {/* ============ TRUST STAT STRIP ============ */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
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
                  delay: 0.5 + i * 0.07,
                  duration: 0.5,
                  ease: EASE,
                }}
                whileHover={{ y: -3 }}
                className="group flex items-center gap-3 px-4 py-3 rounded-2xl bg-[var(--card)]/60 backdrop-blur-md border border-[var(--border)] ring-1 ring-inset ring-white/[0.04] hover:border-[var(--primary)]/30 hover:bg-[var(--card)]/80 transition-all duration-300"
              >
                <div className="w-9 h-9 rounded-xl bg-[var(--primary)]/10 flex items-center justify-center text-[var(--primary)] group-hover:scale-110 transition-transform duration-300 flex-shrink-0">
                  <SIcon className="h-4 w-4" strokeWidth={2.5} />
                </div>
                <div className="min-w-0">
                  <div className="text-base sm:text-lg font-black text-[var(--fg)] leading-none tracking-tight tabular-nums">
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

        {/* ============ EIIN FOOTNOTE ============ */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.9, duration: 0.6, ease: EASE }}
          className="mt-8 flex justify-center"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--card)]/50 backdrop-blur-md border border-[var(--border)] ring-1 ring-inset ring-white/[0.04] text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)]">
            <BadgeCheck
              className="h-3.5 w-3.5 text-[var(--primary)]"
              strokeWidth={2.5}
            />
            Recognized by the Ministry of Education · EIIN 138346
          </div>
        </motion.div>
      </div>
    </section>
  );
}