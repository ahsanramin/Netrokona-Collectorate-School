"use client";

/* Aurum Prime X component layer — premium navy, emerald, gold and cream design. */

import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Clock,
  BookOpen,
  Sparkles,
  Bookmark,
  User,
} from "lucide-react";
import { formatDate } from "@/lib/utils";
import {
  motion,
  useMotionValue,
  useSpring,
  useMotionTemplate,
} from "framer-motion";
import { useRef, useState } from "react";

const EASE = [0.22, 1, 0.36, 1] as const;

/* =========================================================
   SPOTLIGHT HOOK (reused by all cards)
   ========================================================= */
function useSpotlight() {
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(-500);
  const my = useMotionValue(-500);
  const sx = useSpring(mx, { stiffness: 180, damping: 25, mass: 0.4 });
  const sy = useSpring(my, { stiffness: 180, damping: 25, mass: 0.4 });
  const bg = useMotionTemplate`radial-gradient(500px circle at ${sx}px ${sy}px, rgba(255,255,255,0.10), transparent 70%)`;

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const r = ref.current.getBoundingClientRect();
    mx.set(e.clientX - r.left);
    my.set(e.clientY - r.top);
  };
  const onLeave = () => {
    mx.set(-500);
    my.set(-500);
  };

  return { ref, bg, onMove, onLeave };
}

/* =========================================================
   BOOKMARK BUTTON (micro-interaction)
   ========================================================= */
function BookmarkButton({ accent = false }: { accent?: boolean }) {
  const [saved, setSaved] = useState(false);
  return (
    <motion.button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setSaved((s) => !s);
      }}
      whileTap={{ scale: 0.85 }}
      whileHover={{ scale: 1.08 }}
      transition={{ type: "spring", stiffness: 400, damping: 18 }}
      className={`
        relative z-30 w-8 h-8 rounded-full grid place-items-center
        backdrop-blur-xl border transition-colors duration-300
        ${
          accent
            ? "bg-white/15 border-white/25 text-white ring-1 ring-inset ring-white/20"
            : "bg-[var(--card)]/80 border-[var(--border)] text-[var(--fg-muted)] hover:border-[var(--primary)]/40 hover:text-[var(--primary)]"
        }
      `}
      aria-label={saved ? "Remove bookmark" : "Save article"}
    >
      <Bookmark
        className={`h-3.5 w-3.5 transition-all duration-300 ${
          saved ? "fill-current scale-110" : ""
        }`}
        strokeWidth={2.5}
      />
      {saved && (
        <motion.span
          initial={{ scale: 0, opacity: 0.8 }}
          animate={{ scale: 2.2, opacity: 0 }}
          transition={{ duration: 0.6 }}
          className="absolute inset-0 rounded-full bg-current pointer-events-none"
        />
      )}
    </motion.button>
  );
}

/* =========================================================
   FEATURED (LARGE) CARD
   ========================================================= */
function FeaturedCard({ article }: { article: any }) {
  const { ref, bg, onMove, onLeave } = useSpotlight();

  return (
    <motion.div
      initial={{ opacity: 0, y: 40, rotateX: -8 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.85, ease: EASE }}
      className="relative group h-full"
      style={{ perspective: 1400 }}
    >
      {/* Outer glow aura */}
      <div className="absolute -inset-1.5 rounded-[2.5rem] bg-gradient-to-br from-brand-500/[0.18] via-transparent to-amber-500/[0.14] opacity-0 group-hover:opacity-100 blur-xl transition-opacity duration-700 -z-10 pointer-events-none" />

      <div
        ref={ref}
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        className="relative h-full rounded-[2.5rem] overflow-hidden bg-[var(--card)]/70 backdrop-blur-xl border border-[var(--border)] ring-1 ring-inset ring-white/[0.04] hover:border-[var(--primary)]/40 hover:shadow-2xl hover:shadow-black/[0.10] transition-all duration-500 flex flex-col"
      >
        {/* Cursor spotlight */}
        <motion.div
          aria-hidden
          className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-[1]"
          style={{ background: bg }}
        />

        {/* Top hairline */}
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.14] to-transparent z-20 pointer-events-none" />

        <Link href={`/blog/${article.slug}`} className="block h-full flex flex-col">
          {/* ============ IMAGE ============ */}
          <div className="relative aspect-[16/9] overflow-hidden bg-[var(--bg-soft)]">
            {article.coverImage ? (
              <motion.div
                initial={{ scale: 1.15, filter: "blur(12px)" }}
                whileInView={{ scale: 1, filter: "blur(0px)" }}
                viewport={{ once: true }}
                transition={{ duration: 1.1, ease: EASE }}
                className="absolute inset-0"
              >
                <Image
                  src={article.coverImage}
                  alt={article.title ? `${article.title} — Netrokona Collectorate School` : "Netrokona Collectorate School blog article"}
                  fill
                  sizes="(max-width: 1024px) 100vw, 66vw"
                  className="object-cover group-hover:scale-[1.08] transition-transform duration-[1100ms] ease-out"
                  priority
                />
              </motion.div>
            ) : (
              <div className="absolute inset-0 gradient-brand grid place-items-center text-white">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.18),transparent_60%)]" />
                <BookOpen className="h-16 w-16 opacity-50 relative" strokeWidth={1.8} />
              </div>
            )}

            {/* Bottom gradient */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent opacity-80 group-hover:opacity-100 transition-opacity duration-500" />

            {/* Top-left eyebrow */}
            <div className="absolute top-5 left-5 z-10 flex items-center gap-2">
              <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 backdrop-blur-xl border border-white/25 ring-1 ring-inset ring-white/20 text-white text-[10px] font-black uppercase tracking-[0.18em]">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-400" />
                </span>
                Featured
              </span>
            </div>

            {/* Top-right bookmark */}
            <div className="absolute top-4 right-4 z-10">
              <BookmarkButton accent />
            </div>

            {/* Bottom-left category */}
            <div className="absolute bottom-5 left-5 z-10">
              <span className="inline-block px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-xl border border-white/25 ring-1 ring-inset ring-white/20 text-white text-[10px] font-black uppercase tracking-[0.18em]">
                {article.category || "Academics"}
              </span>
            </div>

            {/* Animated reading-time pill bottom-right */}
            <div className="absolute bottom-5 right-5 z-10 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 backdrop-blur-xl border border-white/25 ring-1 ring-inset ring-white/20 text-white text-[10px] font-black uppercase tracking-[0.16em]">
              <Clock className="h-3 w-3" strokeWidth={2.5} />
              {article.readTime || 4} min read
            </div>
          </div>

          {/* ============ CONTENT ============ */}
          <div className="relative p-6 sm:p-8 lg:p-10 flex-1 flex flex-col z-10">
            <h3 className="font-bold text-2xl sm:text-3xl lg:text-4xl leading-tight tracking-tight mb-4 group-hover:text-[var(--primary)] transition-colors duration-300">
              {article.title}
            </h3>

            <p className="text-sm sm:text-base text-[var(--fg-muted)] font-medium leading-relaxed mb-6 line-clamp-3">
              {article.excerpt ||
                "Read the full story to learn more about this milestone at Netrokona Collectorate School."}
            </p>

            {/* Author + date */}
            <div className="flex items-center justify-between pt-5 border-t border-[var(--border)] mt-auto">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-[var(--primary)]/10 ring-1 ring-inset ring-[var(--primary)]/20 grid place-items-center text-[var(--primary)]">
                  <User className="h-4 w-4" strokeWidth={2.5} />
                </div>
                <div>
                  <div className="text-[11px] font-black uppercase tracking-[0.16em] text-[var(--fg)]">
                    NCS Editorial
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--fg-muted)] mt-0.5">
                    <Calendar className="h-3 w-3" strokeWidth={2.5} />
                    {formatDate(article.createdAt)}
                  </div>
                </div>
              </div>

              {/* Read-more circle */}
              <div className="relative w-11 h-11 rounded-full bg-[var(--primary)]/10 ring-1 ring-inset ring-[var(--primary)]/20 grid place-items-center text-[var(--primary)] group-hover:bg-[var(--primary)] group-hover:text-white group-hover:ring-[var(--primary)] group-hover:shadow-lg group-hover:shadow-brand-500/30 group-hover:scale-110 transition-all duration-500">
                <ArrowUpRight className="h-5 w-5 group-hover:rotate-45 transition-transform duration-500" strokeWidth={2.5} />
              </div>
            </div>
          </div>

          {/* Animated base accent */}
          <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand-500/0 to-transparent group-hover:via-brand-500/60 transition-all duration-500" />
        </Link>
      </div>
    </motion.div>
  );
}

/* =========================================================
   COMPACT CARD (right column)
   ========================================================= */
function CompactCard({ article, index }: { article: any; index: number }) {
  const { ref, bg, onMove, onLeave } = useSpotlight();

  return (
    <motion.div
      initial={{ opacity: 0, x: 30 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ delay: 0.15 + index * 0.12, duration: 0.7, ease: EASE }}
      className="relative group"
    >
      {/* Outer glow aura */}
      <div className="absolute -inset-1 rounded-[2rem] bg-gradient-to-br from-brand-500/[0.14] via-transparent to-amber-500/[0.10] opacity-0 group-hover:opacity-100 blur-lg transition-opacity duration-500 -z-10 pointer-events-none" />

      <div
        ref={ref}
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        className="relative rounded-[2rem] overflow-hidden bg-[var(--card)]/70 backdrop-blur-md border border-[var(--border)] ring-1 ring-inset ring-white/[0.04] hover:border-[var(--primary)]/40 hover:shadow-2xl hover:shadow-black/[0.07] hover:-translate-y-1 transition-all duration-500"
      >
        {/* Cursor spotlight */}
        <motion.div
          aria-hidden
          className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-[1]"
          style={{ background: bg }}
        />

        {/* Top hairline */}
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.10] to-transparent z-20 pointer-events-none" />

        <Link href={`/blog/${article.slug}`} className="block">
          <div className="flex gap-4 sm:gap-5 p-4 sm:p-5">
            {/* Image thumb */}
            <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden flex-shrink-0 bg-[var(--bg-soft)]">
              {article.coverImage ? (
                <Image
                  src={article.coverImage}
                  alt={article.title ? `${article.title} — Netrokona Collectorate School` : "Netrokona Collectorate School blog article"}
                  fill
                  sizes="112px"
                  className="object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                />
              ) : (
                <div className="absolute inset-0 gradient-brand grid place-items-center text-white">
                  <BookOpen className="h-7 w-7 opacity-50" strokeWidth={2} />
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />

              {/* Ghost index */}
              <div className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded bg-black/40 backdrop-blur-md border border-white/15 text-white text-[9px] font-black tracking-[0.16em]">
                {String(index + 2).padStart(2, "0")}
              </div>
            </div>

            {/* Text body */}
            <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="px-2 py-0.5 rounded-md bg-[var(--primary)]/10 ring-1 ring-inset ring-[var(--primary)]/20 text-[var(--primary)] text-[9px] font-black uppercase tracking-[0.16em]">
                    {article.category || "News"}
                  </span>
                </div>
                <h3 className="font-bold text-sm sm:text-base leading-snug tracking-tight line-clamp-2 group-hover:text-[var(--primary)] transition-colors duration-300">
                  {article.title}
                </h3>
              </div>

              <div className="flex items-center justify-between mt-2">
                <div className="flex items-center gap-2.5 text-[10px] font-black uppercase tracking-[0.14em] text-[var(--fg-muted)]">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3 w-3 text-[var(--primary)]" strokeWidth={2.5} />
                    {formatDate(article.createdAt)}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3 text-[var(--primary)]" strokeWidth={2.5} />
                    {article.readTime || 3}m
                  </span>
                </div>
                <div className="w-7 h-7 rounded-full bg-[var(--primary)]/10 ring-1 ring-inset ring-[var(--primary)]/20 grid place-items-center text-[var(--primary)] group-hover:bg-[var(--primary)] group-hover:text-white group-hover:scale-110 transition-all duration-400">
                  <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform duration-300" strokeWidth={2.5} />
                </div>
              </div>
            </div>
          </div>
        </Link>
      </div>
    </motion.div>
  );
}

/* =========================================================
   MAIN COMPONENT
   ========================================================= */
export function BlogPreview({ articles }: { articles: any[] }) {
  if (!articles || !articles.length) return null;

  const categories = ["All", "Academics", "Events", "Notices", "Clubs"];
  const headline = ["News,", "Notices", "&", "Insights."];

  return (
    <section className="relative py-24 lg:py-32 overflow-hidden bg-[var(--bg)]">
      {/* ============ AMBIENT BACKGROUND ============ */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-[var(--primary)]/[0.06] rounded-full blur-[120px] pointer-events-none -translate-y-1/2 translate-x-1/3" />
      <div className="absolute bottom-0 left-0 w-[420px] h-[420px] bg-amber-500/[0.06] rounded-full blur-[100px] pointer-events-none translate-y-1/3 -translate-x-1/4" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-brand-500/[0.04] rounded-full blur-[140px] pointer-events-none" />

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
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-14 lg:mb-16 gap-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: EASE }}
            className="max-w-2xl"
          >
            {/* Eyebrow with live dot */}
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[var(--card)]/70 backdrop-blur-md border border-[var(--primary)]/25 ring-1 ring-inset ring-white/[0.04] mb-5">
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
              </span>
              <Sparkles className="h-3.5 w-3.5 text-[var(--primary)]" strokeWidth={2.5} />
              <span className="text-[10px] font-black text-[var(--primary)] uppercase tracking-[0.2em]">
                Latest from NCS
              </span>
            </div>

            {/* Word-by-word headline */}
            <h2 className="text-3xl lg:text-5xl font-black font-display leading-[1.05] tracking-tight">
              {headline.map((word, i) => (
                <motion.span
                  key={i}
                  initial={{ opacity: 0, y: 20, filter: "blur(8px)" }}
                  whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.1 + i * 0.07, duration: 0.6, ease: EASE }}
                  className={
                    i >= 2 ? "gradient-text inline-block" : "inline-block"
                  }
                >
                  {word}
                  {i < headline.length - 1 ? "\u00A0" : ""}
                </motion.span>
              ))}
            </h2>

            <p className="mt-4 text-base lg:text-lg text-[var(--fg-muted)] font-medium leading-relaxed">
              Stay updated with notices, events, and stories from Netrokona
              Collectorate School — the only secondary school run by the
              Netrokona District Administration.
            </p>

            {/* Category chips */}
            <div className="mt-6 flex flex-wrap gap-2">
              {categories.map((c, i) => (
                <motion.button
                  key={c}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.4 + i * 0.05, duration: 0.4, ease: EASE }}
                  whileHover={{ y: -2, scale: 1.04 }}
                  className={`
                    px-3.5 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.14em]
                    backdrop-blur-md ring-1 ring-inset transition-all duration-300
                    ${
                      i === 0
                        ? "bg-[var(--primary)] text-white ring-[var(--primary)] shadow-md shadow-brand-500/20"
                        : "bg-[var(--card)]/60 text-[var(--fg-muted)] border border-[var(--border)] ring-white/[0.04] hover:text-[var(--primary)] hover:border-[var(--primary)]/40"
                    }
                  `}
                >
                  {c}
                </motion.button>
              ))}
            </div>
          </motion.div>

          {/* View-all CTA */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            <motion.div
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: "spring", stiffness: 400, damping: 22 }}
            >
              <Link
                href="/blog"
                className="group relative inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[var(--card)]/70 backdrop-blur-md border border-[var(--border)] text-[12px] font-black uppercase tracking-[0.14em] text-[var(--fg)] hover:border-[var(--primary)]/50 hover:text-[var(--primary)] hover:shadow-lg hover:shadow-black/[0.04] transition-all duration-300 ring-1 ring-inset ring-white/[0.04] overflow-hidden"
              >
                <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent pointer-events-none" />
                <div className="absolute -top-6 -right-6 w-16 h-16 bg-brand-500/[0.12] rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent pointer-events-none" />
                <span className="relative">View All Articles</span>
                <ArrowRight
                  className="relative h-4 w-4 group-hover:translate-x-1 transition-transform duration-300"
                  strokeWidth={2.5}
                />
              </Link>
            </motion.div>
          </motion.div>
        </div>

        {/* ============ ORNAMENT DIVIDER ============ */}
        <motion.svg
          width="140"
          height="16"
          viewBox="0 0 140 16"
          className="mx-auto mb-14"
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
            transition={{ duration: 0.8, delay: 0.4, ease: EASE }}
          />
          <motion.circle
            cx="70"
            cy="8"
            r="3"
            className="fill-[var(--primary)]"
            variants={{ hidden: { scale: 0 }, show: { scale: 1 } }}
            transition={{ duration: 0.4, delay: 0.8, ease: EASE }}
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
            transition={{ duration: 0.8, delay: 0.4, ease: EASE }}
          />
        </motion.svg>

        {/* ============ EDITORIAL SPLIT LAYOUT ============ */}
        <div className="grid lg:grid-cols-5 gap-6 lg:gap-8 items-stretch">
          {/* Featured card — 3/5 */}
          <div className="lg:col-span-3">
            <FeaturedCard article={articles[0]} />
          </div>

          {/* Stacked compact cards — 2/5 */}
          <div className="lg:col-span-2 flex flex-col gap-6 lg:gap-8">
            {articles.slice(1, 3).map((a, i) => (
              <CompactCard key={a._id} article={a} index={i} />
            ))}

            {/* Mini newsletter CTA card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.5, duration: 0.7, ease: EASE }}
              className="relative rounded-[2rem] overflow-hidden bg-gradient-to-br from-[var(--primary)] to-[var(--primary)]/80 p-6 text-white flex-1 flex flex-col justify-center min-h-[140px]"
            >
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(255,255,255,0.2),transparent_60%)]" />
              <div className="absolute -bottom-8 -right-8 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
              <div className="relative">
                <Sparkles className="h-5 w-5 mb-2 opacity-80" strokeWidth={2.5} />
                <h4 className="text-lg font-bold leading-snug mb-1">
                  Never miss a school update.
                </h4>
                <p className="text-xs text-white/70 font-medium mb-4">
                  Notices, events, and stories — straight from NCS.
                </p>
                <Link
                  href="/blog"
                  className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.18em] text-white/90 hover:text-white group"
                >
                  Browse all
                  <ArrowRight className="h-3 w-3 group-hover:translate-x-1 transition-transform duration-300" strokeWidth={2.5} />
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}