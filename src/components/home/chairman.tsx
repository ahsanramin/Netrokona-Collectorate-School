"use client";

import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import {
  Quote,
  ArrowRight,
  Sparkles,
  BadgeCheck,
  Landmark,
  Award,
  Calendar,
} from "lucide-react";
import {
  motion,
  useMotionValue,
  useSpring,
  useMotionTemplate,
} from "framer-motion";
import { initials } from "@/lib/utils";
import { useRef } from "react";

const EASE = [0.22, 1, 0.36, 1] as const;

/* =========================================================
   Animated SVG signature stroke (path-draw)
   ========================================================= */
function SignatureStroke() {
  return (
    <svg
      viewBox="0 0 240 40"
      className="h-9 w-44 text-[var(--primary)] opacity-80"
      fill="none"
    >
      <motion.path
        d="M 8 26 C 18 8, 28 32, 38 20 S 58 8, 68 22 S 88 30, 98 18 S 118 12, 128 24 S 148 30, 158 20 S 178 14, 188 26 S 208 30, 220 22 L 232 20"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0, opacity: 0 }}
        whileInView={{ pathLength: 1, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.8, delay: 0.9, ease: EASE }}
      />
    </svg>
  );
}

/* =========================================================
   Floating credential badge (with gentle bob)
   ========================================================= */
function FloatingBadge({
  icon: Icon,
  label,
  sub,
  position,
  delay = 0,
  tint = "amber",
}: {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  label: string;
  sub: string;
  position: string;
  delay?: number;
  tint?: "amber" | "emerald" | "primary";
}) {
  const tints = {
    amber: {
      bg: "from-amber-500 to-orange-500",
      shadow: "shadow-amber-500/20",
    },
    emerald: {
      bg: "from-emerald-500 to-teal-500",
      shadow: "shadow-emerald-500/20",
    },
    primary: {
      bg: "from-[var(--primary)] to-[var(--primary)]/70",
      shadow: "shadow-[var(--primary)]/20",
    },
  };
  const t = tints[tint];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8, y: 20 }}
      whileInView={{ opacity: 1, scale: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay, duration: 0.7, ease: EASE }}
      className={`absolute ${position} z-30`}
    >
      <motion.div
        animate={{ y: [0, -8, 0] }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: "easeInOut",
          delay: delay * 1.5,
        }}
        className={`
          flex items-center gap-3 px-4 py-2.5 rounded-2xl
          bg-[var(--card)]/90 backdrop-blur-xl border border-[var(--border)]
          ring-1 ring-inset ring-white/[0.06] shadow-xl ${t.shadow}
        `}
      >
        <div
          className={`w-9 h-9 rounded-xl bg-gradient-to-br ${t.bg} grid place-items-center text-white ring-1 ring-inset ring-white/20 shadow-md`}
        >
          <Icon className="h-4 w-4" strokeWidth={2.5} />
        </div>
        <div className="min-w-0">
          <div className="text-[10px] font-black uppercase tracking-[0.14em] text-[var(--fg)] leading-tight">
            {label}
          </div>
          <div className="text-[9px] font-bold uppercase tracking-[0.12em] text-[var(--fg-muted)] mt-0.5">
            {sub}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* =========================================================
   Animated corner ornament (draw-in)
   ========================================================= */
function CornerOrnament({
  className,
  delay = 0,
}: {
  className?: string;
  delay?: number;
}) {
  return (
    <motion.svg
      viewBox="0 0 40 40"
      className={`absolute w-10 h-10 text-amber-500 ${className}`}
      fill="none"
      initial="hidden"
      whileInView="show"
      viewport={{ once: true }}
    >
      <motion.path
        d="M 2 20 L 2 2 L 20 2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        variants={{ hidden: { pathLength: 0 }, show: { pathLength: 1 } }}
        transition={{ duration: 0.9, delay, ease: EASE }}
      />
      <motion.circle
        cx="2"
        cy="2"
        r="2"
        fill="currentColor"
        variants={{ hidden: { scale: 0 }, show: { scale: 1 } }}
        transition={{ duration: 0.4, delay: delay + 0.5, ease: EASE }}
      />
    </motion.svg>
  );
}

/* =========================================================
   Main
   ========================================================= */
export function Chairman({ data }: { data: any }) {
  if (!data) return null;

  /* Portrait cursor spotlight */
  const portraitRef = useRef<HTMLDivElement>(null);
  const pmx = useMotionValue(-500);
  const pmy = useMotionValue(-500);
  const psx = useSpring(pmx, { stiffness: 160, damping: 24, mass: 0.5 });
  const psy = useSpring(pmy, { stiffness: 160, damping: 24, mass: 0.5 });
  const portraitSpotlight = useMotionTemplate`radial-gradient(420px circle at ${psx}px ${psy}px, rgba(255,255,255,0.14), transparent 70%)`;

  const onPortraitMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!portraitRef.current) return;
    const r = portraitRef.current.getBoundingClientRect();
    pmx.set(e.clientX - r.left);
    pmy.set(e.clientY - r.top);
  };
  const onPortraitLeave = () => {
    pmx.set(-500);
    pmy.set(-500);
  };

  const nameWords = String(data.name || "").split(" ");

  return (
    <section className="relative py-24 lg:py-32 overflow-hidden bg-[var(--bg)]">
      {/* ============ AMBIENT BACKGROUND ============ */}
      <div className="absolute top-0 right-1/4 w-[520px] h-[520px] bg-amber-500/[0.06] rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-[520px] h-[520px] bg-orange-500/[0.06] rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-brand-500/[0.03] rounded-full blur-[140px] pointer-events-none" />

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

      <div className="relative max-w-7xl mx-auto px-4 lg:px-8 grid lg:grid-cols-2 gap-14 lg:gap-20 items-center">
        {/* ============ LEFT: MESSAGE ============ */}
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.2, ease: EASE }}
          className="relative order-2 lg:order-1"
        >
          {/* Eyebrow pills */}
          <div className="flex flex-wrap items-center gap-2.5 mb-6">
            <div className="relative inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[var(--card)]/70 backdrop-blur-md border border-[var(--border)] ring-1 ring-inset ring-white/[0.04] shadow-sm">
              <Sparkles
                className="h-3.5 w-3.5 text-amber-500"
                strokeWidth={2.5}
              />
              <span className="text-[10px] font-black uppercase tracking-[0.18em] text-[var(--fg)]">
                Message from the Chair
              </span>
            </div>
            <div className="relative inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 ring-1 ring-inset ring-emerald-500/25 border border-emerald-500/20 shadow-sm">
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75" />
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
              </span>
              <BadgeCheck
                className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400"
                strokeWidth={2.5}
              />
              <span className="text-[10px] font-black uppercase tracking-[0.14em] text-emerald-700 dark:text-emerald-400">
                Governing Body
              </span>
            </div>
          </div>

          {/* Name — word-by-word reveal */}
          <h2 className="text-4xl lg:text-6xl font-black font-display leading-[1.02] tracking-tight mb-3 break-words">
            {nameWords.map((w, i) => (
              <motion.span
                key={i}
                initial={{ opacity: 0, y: 16, filter: "blur(8px)" }}
                whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                viewport={{ once: true }}
                transition={{
                  delay: 0.3 + i * 0.07,
                  duration: 0.6,
                  ease: EASE,
                }}
                className="inline-block"
              >
                {w}
                {i < nameWords.length - 1 ? "\u00A0" : ""}
              </motion.span>
            ))}
          </h2>

          {/* Position */}
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.6, duration: 0.6, ease: EASE }}
            className="text-lg text-[var(--fg-muted)] font-semibold mb-8 tracking-tight"
          >
            {data.position || "Chairman, Governing Body"}
          </motion.p>

          {/* ============ QUOTE CARD ============ */}
          <div className="relative p-6 sm:p-8 rounded-[2rem] bg-[var(--card)]/70 backdrop-blur-xl border border-[var(--border)] ring-1 ring-inset ring-white/[0.04] shadow-xl mb-8 overflow-hidden group">
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-amber-500/50 to-transparent z-20 pointer-events-none" />

            {/* Animated giant quote mark */}
            <motion.div
              initial={{ opacity: 0, rotate: -20, scale: 0.6 }}
              whileInView={{ opacity: 1, rotate: 0, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.7, duration: 0.8, ease: EASE }}
              className="absolute -top-2 -left-2"
            >
              <Quote
                className="h-20 w-20 text-amber-500/10 group-hover:text-amber-500/20 transition-colors duration-500"
                fill="currentColor"
              />
            </motion.div>

            <div className="absolute -top-16 -right-16 w-48 h-48 bg-amber-500/[0.06] rounded-full blur-2xl pointer-events-none" />
            <div className="absolute top-0 left-0 bottom-0 w-1 bg-gradient-to-b from-amber-500 via-orange-400 to-transparent opacity-60" />

            <p className="relative z-10 text-base sm:text-lg leading-[1.75] text-[var(--fg-muted)] font-medium italic">
              &ldquo;
              {data.message ||
                "Our commitment is to build an institution where every child has the opportunity to learn, grow, and thrive. We envision a future where education empowers the leaders of tomorrow."}
              &rdquo;
            </p>

            <div className="relative z-10 mt-6 pt-5 border-t border-[var(--border)] flex items-end justify-between gap-4">
              <div className="min-w-0">
                <p className="text-sm sm:text-base font-black text-[var(--fg)] tracking-tight truncate">
                  {data.name}
                </p>
                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[var(--fg-muted)] mt-1">
                  {data.position || "Chairman, Governing Body"}
                </p>
              </div>

              {/* Animated signature stroke */}
              <div className="opacity-90 flex-shrink-0">
                <SignatureStroke />
              </div>
            </div>
          </div>

          {/* CTA */}
          <div className="flex flex-wrap gap-3">
            <motion.div
              whileHover={{ scale: 1.03, y: -2 }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: "spring", stiffness: 400, damping: 22 }}
            >
              <Link href="/about">
                <Button
                  size="lg"
                  className="relative rounded-xl font-bold bg-amber-500 hover:bg-amber-600 text-white shadow-lg shadow-amber-500/25 transition-all duration-300 group overflow-hidden"
                >
                  <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/25 to-transparent" />
                  <span className="relative inline-flex items-center">
                    About NCS
                    <ArrowRight
                      className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform"
                      strokeWidth={2.5}
                    />
                  </span>
                </Button>
              </Link>
            </motion.div>
          </div>
        </motion.div>

        {/* ============ RIGHT: PORTRAIT ============ */}
        <motion.div
          initial={{ opacity: 0, x: 40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: EASE }}
          className="relative order-1 lg:order-2"
        >
          {/* Rotating dashed gold ring */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
            className="absolute -inset-8 rounded-[3rem] border border-dashed border-amber-500/25 pointer-events-none"
          />

          {/* Pulsing glow */}
          <div className="absolute -inset-6 bg-gradient-to-br from-amber-500 to-orange-500 rounded-[3rem] blur-3xl opacity-20 animate-pulse pointer-events-none" />

          <div className="relative">
            {/* Portrait frame */}
            <div
              ref={portraitRef}
              onMouseMove={onPortraitMove}
              onMouseLeave={onPortraitLeave}
              className="relative aspect-[4/5] rounded-[2.5rem] overflow-hidden bg-[var(--bg-soft)] border border-[var(--border)] ring-1 ring-inset ring-white/[0.06] shadow-2xl group"
            >
              {/* Cursor spotlight */}
              <motion.div
                aria-hidden
                className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-20"
                style={{ background: portraitSpotlight }}
              />

              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.15] to-transparent z-30 pointer-events-none" />

              {data.image ? (
                <Image
                  src={data.image}
                  alt={data.name}
                  fill
                  className="object-cover group-hover:scale-[1.06] transition-transform duration-[900ms] ease-out"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-amber-600 to-orange-600 grid place-items-center text-white text-8xl font-black">
                  <span className="relative drop-shadow-lg">
                    {initials(data.name)}
                  </span>
                </div>
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent pointer-events-none" />

              {/* Bottom accent hairline */}
              <div className="absolute bottom-6 left-6 right-6 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent" />

              {/* Name plate + Verified */}
              <div className="absolute bottom-4 left-4 right-4 z-20">
                <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-white/10 backdrop-blur-xl border border-white/20 ring-1 ring-inset ring-white/10">
                  <div className="min-w-0">
                    <div className="text-[10px] font-black uppercase tracking-[0.16em] text-white/90 leading-tight truncate">
                      {data.name}
                    </div>
                    <div className="text-[9px] font-bold uppercase tracking-[0.14em] text-white/60 mt-0.5 truncate">
                      {data.position || "Chairman, Governing Body"}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 px-2 py-1 rounded-md bg-emerald-500/20 border border-emerald-500/30 flex-shrink-0">
                    <BadgeCheck
                      className="h-3 w-3 text-emerald-300"
                      strokeWidth={2.5}
                    />
                    <span className="text-[8px] font-black uppercase tracking-[0.14em] text-emerald-200">
                      Verified
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Corner ornaments — draw in on scroll */}
            <CornerOrnament className="-top-3 -left-3" delay={0.9} />
            <CornerOrnament
              className="-top-3 -right-3 rotate-90"
              delay={1.0}
            />
            <CornerOrnament
              className="-bottom-3 -right-3 rotate-180"
              delay={1.1}
            />
            <CornerOrnament
              className="-bottom-3 -left-3 -rotate-90"
              delay={1.2}
            />

            {/* Floating credential badges */}
            <FloatingBadge
              icon={Landmark}
              label="District Admin"
              sub="Netrokona"
              position="-top-4 -left-4 hidden sm:block"
              delay={1.0}
              tint="primary"
            />
            <FloatingBadge
              icon={Award}
              label="Governing Body"
              sub="Chair"
              position="-bottom-4 -right-4 hidden sm:block"
              delay={1.2}
              tint="amber"
            />
            <FloatingBadge
              icon={Calendar}
              label="Since 2016"
              sub="NCS Legacy"
              position="top-1/3 -right-6 hidden lg:flex"
              delay={1.4}
              tint="emerald"
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
}