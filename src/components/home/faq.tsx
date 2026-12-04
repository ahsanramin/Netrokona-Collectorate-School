"use client";

/* Aurum Prime X component layer — premium navy, emerald, gold and cream design. */

import { useMemo, useState, useRef } from "react";
import Link from "next/link";
import {
  ChevronDown,
  HelpCircle,
  Sparkles,
  MessageSquare,
  ArrowRight,
  Search,
  Phone,
  Mail,
  Facebook,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useMotionTemplate,
} from "framer-motion";

const EASE = [0.22, 1, 0.36, 1] as const;

const CATEGORIES = ["All", "Admissions", "Academics", "Campus", "Fees"] as const;

/* =========================================================
   Accordion Item with cursor spotlight
   ========================================================= */
function FAQItem({
  faq,
  index,
  isOpen,
  onToggle,
}: {
  faq: any;
  index: number;
  isOpen: boolean;
  onToggle: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(-400);
  const my = useMotionValue(-400);
  const sx = useSpring(mx, { stiffness: 180, damping: 25, mass: 0.4 });
  const sy = useSpring(my, { stiffness: 180, damping: 25, mass: 0.4 });
  const spotlight = useMotionTemplate`radial-gradient(400px circle at ${sx}px ${sy}px, rgba(255,255,255,0.07), transparent 70%)`;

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

  const answerText = faq.description || faq.answer || "";
  const answerLines = String(answerText).split(". ").filter(Boolean);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ delay: index * 0.05, duration: 0.6, ease: EASE }}
      className="relative group"
    >
      <div
        ref={ref}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        className={cn(
          "relative rounded-[1.5rem] border overflow-hidden transition-all duration-500",
          isOpen
            ? "bg-[var(--card)] border-[var(--primary)]/40 shadow-xl shadow-brand-500/[0.08]"
            : "bg-[var(--card)]/70 backdrop-blur-md border-[var(--border)] hover:border-[var(--primary)]/40 hover:bg-[var(--card)] hover:shadow-lg hover:shadow-black/[0.03]"
        )}
      >
        {/* Cursor spotlight */}
        <motion.div
          aria-hidden
          className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-0"
          style={{ background: spotlight }}
        />

        {/* Top hairline */}
        <div
          className={cn(
            "absolute top-0 left-0 right-0 h-px transition-opacity duration-500 pointer-events-none z-20",
            isOpen
              ? "bg-gradient-to-r from-transparent via-brand-500/60 to-transparent"
              : "bg-gradient-to-r from-transparent via-white/[0.08] to-transparent"
          )}
        />

        {/* Rotating conic border glow (only when open) */}
        {isOpen && (
          <div className="absolute inset-0 rounded-[1.5rem] pointer-events-none z-0 overflow-hidden">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
              className="absolute -inset-[150%] bg-[conic-gradient(from_0deg,transparent_60%,var(--primary)_85%,transparent_100%)] opacity-40"
              style={{
                WebkitMask:
                  "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
                WebkitMaskComposite: "xor",
                maskComposite: "exclude",
                padding: "1.5px",
              }}
            />
          </div>
        )}

        {/* Ghost index */}
        <div
          className={cn(
            "absolute top-2 right-4 text-[64px] font-black leading-none select-none pointer-events-none tracking-tighter transition-colors duration-500 z-0",
            isOpen
              ? "text-brand-500/[0.06]"
              : "text-[var(--fg)]/[0.025] group-hover:text-[var(--fg)]/[0.04]"
          )}
        >
          {String(index + 1).padStart(2, "0")}
        </div>

        {/* Question button */}
        <button
          onClick={onToggle}
          aria-expanded={isOpen}
          className="relative w-full flex items-center justify-between p-5 sm:p-6 text-left gap-4 z-10 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]/40 rounded-[1.5rem]"
        >
          <div className="flex items-center gap-4 min-w-0 flex-1">
            {/* Icon medallion */}
            <motion.div
              animate={isOpen ? { rotate: 360, scale: 1.05 } : { rotate: 0, scale: 1 }}
              transition={{ duration: 0.7, ease: EASE }}
              className={cn(
                "relative shrink-0 w-10 h-10 rounded-xl grid place-items-center transition-all duration-500",
                isOpen
                  ? "gradient-brand text-white shadow-lg shadow-brand-500/30 ring-1 ring-inset ring-white/20"
                  : "bg-[var(--bg-soft)] text-[var(--fg-muted)] ring-1 ring-inset ring-[var(--border)] group-hover:bg-[var(--primary)]/10 group-hover:text-[var(--primary)] group-hover:ring-[var(--primary)]/20"
              )}
            >
              {isOpen && (
                <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-white/[0.2] via-transparent to-transparent pointer-events-none" />
              )}
              <HelpCircle className="h-5 w-5 relative" strokeWidth={2.5} />
            </motion.div>

            {/* Question */}
            <span
              className={cn(
                "font-bold text-base sm:text-lg leading-snug transition-colors duration-300 tracking-tight min-w-0",
                isOpen
                  ? "text-[var(--fg)]"
                  : "text-[var(--fg)] group-hover:text-[var(--primary)]"
              )}
            >
              {faq.title || faq.question}
            </span>
          </div>

          {/* Chevron */}
          <div
            className={cn(
              "shrink-0 w-9 h-9 rounded-full grid place-items-center transition-all duration-500 ring-1 ring-inset",
              isOpen
                ? "bg-[var(--primary)]/10 text-[var(--primary)] ring-[var(--primary)]/20"
                : "bg-[var(--bg-soft)]/60 text-[var(--fg-muted)] ring-[var(--border)] group-hover:bg-[var(--primary)]/10 group-hover:text-[var(--primary)] group-hover:ring-[var(--primary)]/20"
            )}
          >
            <motion.div
              animate={{ rotate: isOpen ? 180 : 0 }}
              transition={{ duration: 0.4, ease: EASE }}
            >
              <ChevronDown className="h-4 w-4" strokeWidth={2.5} />
            </motion.div>
          </div>
        </button>

        {/* Answer */}
        <AnimatePresence initial={false}>
          {isOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.4, ease: EASE }}
              className="relative overflow-hidden"
            >
              <div className="mx-5 sm:mx-6 h-px bg-gradient-to-r from-transparent via-[var(--border)] to-transparent" />
              <div className="px-5 pb-6 pt-5 sm:px-6 sm:pl-[5.25rem] text-[var(--fg-muted)] leading-[1.8] text-[15px] font-medium">
                {/* Stagger answer lines */}
                {answerLines.map((line, li) => (
                  <motion.span
                    key={li}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      delay: 0.1 + li * 0.05,
                      duration: 0.35,
                      ease: EASE,
                    }}
                    className="inline"
                  >
                    {line}
                    {li < answerLines.length - 1 ? ". " : ""}
                  </motion.span>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

/* =========================================================
   Main
   ========================================================= */
export function FAQ({ faqs }: { faqs: any[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("All");

  const filtered = useMemo(() => {
    if (!faqs) return [];
    return faqs.filter((f) => {
      const q = (f.title || f.question || "").toLowerCase();
      const a = (f.description || f.answer || "").toLowerCase();
      const matchesQuery =
        !query ||
        q.includes(query.toLowerCase()) ||
        a.includes(query.toLowerCase());
      const matchesCategory =
        category === "All" ||
        (f.category && f.category.toLowerCase() === category.toLowerCase());
      return matchesQuery && matchesCategory;
    });
  }, [faqs, query, category]);

  if (!faqs || !faqs.length) return null;

  const headlinePrefix = ["Frequently"];
  const headlineHighlight = ["Asked", "Questions."];

  return (
    <section className="relative py-24 lg:py-32 overflow-hidden bg-[var(--bg)]">
      {/* ============ AMBIENT BACKGROUND ============ */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 w-[520px] h-[520px] bg-[var(--primary)]/[0.06] rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 w-[520px] h-[520px] bg-amber-500/[0.06] rounded-full blur-[120px] pointer-events-none" />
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

      <div className="relative max-w-4xl mx-auto px-4 lg:px-8">
        {/* ============ HEADER ============ */}
        <div className="text-center mb-12">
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
            <Sparkles className="h-3.5 w-3.5 text-[var(--primary)]" strokeWidth={2.5} />
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--fg)]">
              Got Questions
            </span>
            <span className="w-px h-3 bg-[var(--border)]" />
            <span className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--primary)]">
              {faqs.length} answered
            </span>
          </motion.div>

          <h2 className="text-4xl lg:text-6xl font-black font-display tracking-tight leading-[1.05]">
            {headlinePrefix.map((w, i) => (
              <motion.span
                key={i}
                initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
                whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 + i * 0.06, duration: 0.6, ease: EASE }}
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
                  delay: 0.22 + i * 0.06,
                  duration: 0.6,
                  ease: EASE,
                }}
                className="gradient-text inline-block"
              >
                {w}
                {i < headlineHighlight.length - 1 ? "\u00A0" : ""}
              </motion.span>
            ))}
          </h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4, duration: 0.6, ease: EASE }}
            className="mt-6 text-base lg:text-lg text-[var(--fg-muted)] max-w-2xl mx-auto font-medium leading-relaxed"
          >
            Everything you need to know about admissions, academics, and campus
            life at{" "}
            <span className="font-black text-[var(--fg)]">
              Netrokona Collectorate School
            </span>{" "}
            — EIIN 138346.
          </motion.p>

          {/* Ornament divider */}
          <motion.svg
            width="140"
            height="16"
            viewBox="0 0 140 16"
            className="mx-auto mt-7"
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
              transition={{ duration: 0.8, delay: 0.5, ease: EASE }}
            />
            <motion.circle
              cx="70"
              cy="8"
              r="3"
              className="fill-[var(--primary)]"
              variants={{ hidden: { scale: 0 }, show: { scale: 1 } }}
              transition={{ duration: 0.4, delay: 0.9, ease: EASE }}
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
              transition={{ duration: 0.8, delay: 0.5, ease: EASE }}
            />
          </motion.svg>
        </div>

        {/* ============ SEARCH BAR ============ */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5, duration: 0.6, ease: EASE }}
          className="relative mb-6 group/search"
        >
          <div className="relative">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--fg-muted)] group-focus-within/search:text-[var(--primary)] transition-colors duration-300"
              strokeWidth={2.5}
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search questions or keywords…"
              className="w-full pl-11 pr-11 py-3.5 rounded-2xl bg-[var(--card)]/70 backdrop-blur-md border border-[var(--border)] ring-1 ring-inset ring-white/[0.04] text-sm font-medium text-[var(--fg)] placeholder:text-[var(--fg-muted)]/60 focus:outline-none focus:border-[var(--primary)]/50 focus:ring-2 focus:ring-[var(--primary)]/20 transition-all duration-300"
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-3.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-[var(--bg-soft)] grid place-items-center text-[var(--fg-muted)] hover:text-[var(--primary)] hover:bg-[var(--primary)]/10 transition-all duration-200"
              >
                <X className="h-3.5 w-3.5" strokeWidth={2.5} />
              </button>
            )}
          </div>
        </motion.div>

        {/* ============ CATEGORY CHIPS ============ */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.55, duration: 0.5, ease: EASE }}
          className="flex flex-wrap gap-2 mb-8 justify-center"
        >
          {CATEGORIES.map((c, i) => (
            <motion.button
              key={c}
              onClick={() => setCategory(c)}
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.6 + i * 0.05, duration: 0.4, ease: EASE }}
              whileHover={{ y: -2, scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              className={cn(
                "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.14em] ring-1 ring-inset backdrop-blur-md transition-all duration-300",
                category === c
                  ? "bg-[var(--primary)] text-white ring-[var(--primary)] shadow-md shadow-brand-500/25"
                  : "bg-[var(--card)]/60 text-[var(--fg-muted)] border border-[var(--border)] ring-white/[0.04] hover:text-[var(--primary)] hover:border-[var(--primary)]/40"
              )}
            >
              {c}
            </motion.button>
          ))}
        </motion.div>

        {/* ============ FAQ LIST ============ */}
        {filtered.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-16 rounded-[2rem] bg-[var(--card)]/50 backdrop-blur-md border border-dashed border-[var(--border)]"
          >
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[var(--primary)]/10 text-[var(--primary)] mb-4">
              <Search className="h-6 w-6" strokeWidth={2.5} />
            </div>
            <h3 className="text-lg font-bold text-[var(--fg)] mb-2">
              No results found
            </h3>
            <p className="text-sm text-[var(--fg-muted)] font-medium mb-5 max-w-sm mx-auto">
              We couldn't find any questions matching "{query}". Try a
              different keyword or clear the filters.
            </p>
            <button
              onClick={() => {
                setQuery("");
                setCategory("All");
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--primary)] text-white text-[11px] font-black uppercase tracking-[0.14em] hover:scale-[1.03] hover:shadow-lg hover:shadow-brand-500/25 transition-all duration-300"
            >
              Reset filters
            </button>
          </motion.div>
        ) : (
          <div className="space-y-3.5">
            {filtered.map((f, i) => (
              <FAQItem
                key={f._id}
                faq={f}
                index={i}
                isOpen={open === f._id}
                onToggle={() => setOpen(open === f._id ? null : f._id)}
              />
            ))}
          </div>
        )}

        {/* ============ STILL HAVE QUESTIONS PANEL ============ */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.6, ease: EASE }}
          className="relative mt-16 rounded-[2rem] bg-[var(--card)]/70 backdrop-blur-xl border border-[var(--border)] ring-1 ring-inset ring-white/[0.04] overflow-hidden shadow-2xl shadow-black/[0.04] group/cta"
        >
          {/* Top hairline */}
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand-500/50 to-transparent pointer-events-none z-20" />

          {/* Corner glows */}
          <div className="absolute -top-16 -right-16 w-48 h-48 bg-brand-500/[0.1] rounded-full blur-2xl group-hover/cta:scale-150 transition-transform duration-700 pointer-events-none" />
          <div className="absolute -bottom-16 -left-16 w-40 h-40 bg-amber-500/[0.06] rounded-full blur-2xl pointer-events-none" />

          <div className="relative z-10 p-6 sm:p-8">
            {/* Heading */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 mb-6">
              <div className="flex items-center gap-4">
                <div className="relative w-12 h-12 rounded-2xl bg-brand-500/10 ring-1 ring-brand-500/20 text-brand-500 grid place-items-center shrink-0">
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/[0.08] to-transparent pointer-events-none" />
                  <MessageSquare className="h-5 w-5 relative" strokeWidth={2.5} />
                </div>
                <div>
                  <h4 className="font-bold text-base sm:text-lg text-[var(--fg)] tracking-tight">
                    Still have questions?
                  </h4>
                  <p className="text-xs sm:text-sm font-medium text-[var(--fg-muted)] mt-1">
                    Reach the Netrokona Collectorate School office directly.
                  </p>
                </div>
              </div>

              <Link href="/contact" className="w-full sm:w-auto shrink-0">
                <motion.button
                  whileHover={{ scale: 1.03, y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ type: "spring", stiffness: 400, damping: 22 }}
                  className="relative w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-xl gradient-brand text-white font-bold shadow-lg shadow-brand-500/25 hover:shadow-xl hover:shadow-brand-500/30 transition-all duration-300 overflow-hidden group/btn ring-1 ring-inset ring-white/20"
                >
                  <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover/btn:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/25 to-transparent" />
                  <span className="relative">Contact Admissions</span>
                  <ArrowRight
                    className="relative h-4 w-4 group-hover/btn:translate-x-1 transition-transform duration-300"
                    strokeWidth={2.5}
                  />
                </motion.button>
              </Link>
            </div>

            {/* Contact channel chips */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <motion.a
                href="tel:+8801793716822"
                whileHover={{ y: -2 }}
                className="group/ch flex items-center gap-3 px-4 py-3 rounded-xl bg-[var(--bg-soft)]/60 backdrop-blur-md border border-[var(--border)] ring-1 ring-inset ring-white/[0.04] hover:border-[var(--primary)]/40 transition-all duration-300"
              >
                <div className="w-9 h-9 rounded-lg bg-[var(--primary)]/10 text-[var(--primary)] grid place-items-center shrink-0 group-hover/ch:scale-110 transition-transform duration-300">
                  <Phone className="h-4 w-4" strokeWidth={2.5} />
                </div>
                <div className="min-w-0">
                  <div className="text-[9px] font-black uppercase tracking-[0.14em] text-[var(--fg-muted)]">
                    Call Us
                  </div>
                  <div className="text-xs font-bold text-[var(--fg)] truncate">
                    +880 1793-716822
                  </div>
                </div>
              </motion.a>

              <motion.a
                href="mailto:netrakonacollectorate2016@gmail.com"
                whileHover={{ y: -2 }}
                className="group/ch flex items-center gap-3 px-4 py-3 rounded-xl bg-[var(--bg-soft)]/60 backdrop-blur-md border border-[var(--border)] ring-1 ring-inset ring-white/[0.04] hover:border-[var(--primary)]/40 transition-all duration-300"
              >
                <div className="w-9 h-9 rounded-lg bg-[var(--primary)]/10 text-[var(--primary)] grid place-items-center shrink-0 group-hover/ch:scale-110 transition-transform duration-300">
                  <Mail className="h-4 w-4" strokeWidth={2.5} />
                </div>
                <div className="min-w-0">
                  <div className="text-[9px] font-black uppercase tracking-[0.14em] text-[var(--fg-muted)]">
                    Email
                  </div>
                  <div className="text-xs font-bold text-[var(--fg)] truncate">
                    netrakonacollectorate2016
                  </div>
                </div>
              </motion.a>

              <motion.a
                href="https://www.facebook.com/p/Netrakona-Collectorate-School-100063856718814/"
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ y: -2 }}
                className="group/ch flex items-center gap-3 px-4 py-3 rounded-xl bg-[var(--bg-soft)]/60 backdrop-blur-md border border-[var(--border)] ring-1 ring-inset ring-white/[0.04] hover:border-[var(--primary)]/40 transition-all duration-300"
              >
                <div className="w-9 h-9 rounded-lg bg-[var(--primary)]/10 text-[var(--primary)] grid place-items-center shrink-0 group-hover/ch:scale-110 transition-transform duration-300">
                  <Facebook className="h-4 w-4" strokeWidth={2.5} />
                </div>
                <div className="min-w-0">
                  <div className="text-[9px] font-black uppercase tracking-[0.14em] text-[var(--fg-muted)]">
                    Facebook
                  </div>
                  <div className="text-xs font-bold text-[var(--fg)] truncate">
                    Official Page
                  </div>
                </div>
              </motion.a>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}