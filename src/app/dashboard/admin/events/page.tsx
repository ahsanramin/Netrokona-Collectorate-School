"use client";

/* Aurum Prime X dashboard layer — premium navy, emerald, gold and cream design. */

import { useEffect, useState, useRef, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { api, extractArray } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import {
  CalendarDays, MapPin, Search, X, ImagePlus, Loader2, Sparkles, Plus,
  Trash2, Upload, Edit, Eye, Copy, CheckCheck, Star, Clock, LayoutGrid,
  List, Hash, ChevronDown, RotateCcw, AlertCircle, Check, Layers,
  Calendar, Filter, ArrowUpDown, Download, RefreshCw, TrendingUp, Award,
  Target, Tag, Timer, Sun, CircleCheck, Info, Command, Building2,
  CircleDot, Globe, Users, Flame, Rocket, Flag,
} from "lucide-react";

/* ============================================================
 * TYPES
 * ============================================================ */
type EventDoc = {
  _id: string;
  title: string;
  date: string;
  time?: string;
  location?: string;
  description?: string;
  image?: string | null;
  category?: string;
  createdAt?: string;
  updatedAt?: string;
};

type ViewMode = "grid" | "list";
type SortKey = "date-asc" | "date-desc" | "newest" | "oldest" | "title-asc";
type StatusTab = "all" | "upcoming" | "today" | "past";
type EventStatus = "upcoming" | "today" | "past";

/* ============================================================
 * CONSTANTS
 * ============================================================ */
const CATEGORIES = [
  "General", "Academic", "Sports", "Cultural", "Science",
  "Competition", "Ceremony", "Holiday", "Community",
];

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: "date-asc", label: "Date ↑ (Soonest)" },
  { key: "date-desc", label: "Date ↓ (Latest)" },
  { key: "newest", label: "Recently Added" },
  { key: "oldest", label: "Oldest Added" },
  { key: "title-asc", label: "Title A → Z" },
];

const EASE = [0.22, 1, 0.36, 1] as const;
const FALLBACK_COVER = "https://i.ibb.co.com/DBVgsGm/LOGO-2.jpg";
const MAX_TITLE = 150;
const MAX_DESC = 800;

const CATEGORY_STYLES: Record<string, { chip: string; dot: string; gradient: string }> = {
  General:     { chip: "bg-slate-500/10 text-slate-600 border-slate-500/20",       dot: "bg-slate-500",   gradient: "from-slate-500/20 to-slate-500/5" },
  Academic:    { chip: "bg-blue-500/10 text-blue-600 border-blue-500/20",          dot: "bg-blue-500",    gradient: "from-blue-500/20 to-blue-500/5" },
  Sports:      { chip: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20", dot: "bg-emerald-500", gradient: "from-emerald-500/20 to-emerald-500/5" },
  Cultural:    { chip: "bg-pink-500/10 text-pink-600 border-pink-500/20",          dot: "bg-pink-500",    gradient: "from-pink-500/20 to-pink-500/5" },
  Science:     { chip: "bg-purple-500/10 text-purple-600 border-purple-500/20",    dot: "bg-purple-500",  gradient: "from-purple-500/20 to-purple-500/5" },
  Competition: { chip: "bg-amber-500/10 text-amber-600 border-amber-500/20",       dot: "bg-amber-500",   gradient: "from-amber-500/20 to-amber-500/5" },
  Ceremony:    { chip: "bg-indigo-500/10 text-indigo-600 border-indigo-500/20",    dot: "bg-indigo-500",  gradient: "from-indigo-500/20 to-indigo-500/5" },
  Holiday:     { chip: "bg-rose-500/10 text-rose-600 border-rose-500/20",          dot: "bg-rose-500",    gradient: "from-rose-500/20 to-rose-500/5" },
  Community:   { chip: "bg-teal-500/10 text-teal-600 border-teal-500/20",          dot: "bg-teal-500",    gradient: "from-teal-500/20 to-teal-500/5" },
};

const getCatStyle = (cat?: string) =>
  CATEGORY_STYLES[cat || "General"] || CATEGORY_STYLES.General;

const STATUS_STYLES: Record<EventStatus, {
  chip: string; dot: string; label: string; icon: any; gradient: string;
}> = {
  upcoming: {
    chip: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
    dot: "bg-emerald-500", label: "Upcoming", icon: Rocket,
    gradient: "from-emerald-500/20 to-emerald-500/5",
  },
  today: {
    chip: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
    dot: "bg-amber-500", label: "Today", icon: Sun,
    gradient: "from-amber-500/20 to-amber-500/5",
  },
  past: {
    chip: "bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20",
    dot: "bg-slate-500", label: "Past", icon: Info,
    gradient: "from-slate-500/20 to-slate-500/5",
  },
};

const emptyForm = {
  title: "",
  date: "",
  time: "",
  location: "",
  description: "",
  image: "",
  category: "General",
};

/* ============================================================
 * HELPERS
 * ============================================================ */
function getEventStatus(dateStr: string): EventStatus {
  if (!dateStr) return "upcoming";
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const d = new Date(dateStr);
  d.setHours(0, 0, 0, 0);
  if (isNaN(d.getTime())) return "upcoming";
  if (d.getTime() === today.getTime()) return "today";
  if (d.getTime() > today.getTime()) return "upcoming";
  return "past";
}

function formatEventDate(d?: string) {
  if (!d) return "—";
  const date = new Date(d);
  if (isNaN(date.getTime())) return d;
  return date.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatEventDateLong(d?: string) {
  if (!d) return "—";
  const date = new Date(d);
  if (isNaN(date.getTime())) return d;
  return date.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatTime(t?: string) {
  if (!t) return "";
  if (/am|pm/i.test(t)) return t;
  const match = t.match(/^(\d{1,2}):(\d{2})/);
  if (match) {
    let h = parseInt(match[1], 10);
    const m = match[2];
    const ampm = h >= 12 ? "PM" : "AM";
    if (h === 0) h = 12;
    else if (h > 12) h -= 12;
    return `${h}:${m} ${ampm}`;
  }
  return t;
}

function daysFromNow(dateStr?: string): number | null {
  if (!dateStr) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const d = new Date(dateStr);
  d.setHours(0, 0, 0, 0);
  if (isNaN(d.getTime())) return null;
  return Math.round((d.getTime() - today.getTime()) / 86400000);
}

function countdownLabel(dateStr?: string): string | null {
  const days = daysFromNow(dateStr);
  if (days === null) return null;
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days > 1 && days < 30) return `In ${days} days`;
  if (days > 0) return `In ${Math.ceil(days / 7)} weeks`;
  if (days === -1) return "Yesterday";
  if (days < -1 && days > -30) return `${Math.abs(days)} days ago`;
  return null;
}

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      return true;
    } catch {
      return false;
    }
  }
}

function Highlight({ text, query }: { text?: string; query: string }) {
  if (!text) return <>—</>;
  if (!query.trim()) return <>{text}</>;
  const q = query.trim().toLowerCase();
  const idx = text.toLowerCase().indexOf(q);
  if (idx === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="bg-amber-300/40 text-[var(--fg)] rounded px-0.5 dark:bg-amber-500/30">
        {text.slice(idx, idx + q.length)}
      </mark>
      {text.slice(idx + q.length)}
    </>
  );
}

/* ============================================================
 * SUB-COMPONENT: ANIMATED COUNTER
 * ============================================================ */
function Counter({ value, duration = 1000 }: { value: number; duration?: number }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(value * eased));
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);
  return <>{display.toLocaleString()}</>;
}

/* ============================================================
 * SUB-COMPONENT: STAT CARD
 * ============================================================ */
function StatCard({
  icon: Icon, label, value, gradient, delay = 0, active, onClick,
}: {
  icon: any; label: string; value: number; gradient: string; delay?: number;
  active?: boolean; onClick?: () => void;
}) {
  const Comp: any = onClick ? motion.button : motion.div;
  return (
    <Comp
      onClick={onClick}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, delay, ease: EASE }}
      whileHover={{ y: -2 }}
      className={`group relative overflow-hidden rounded-2xl border bg-[var(--card)]/70 backdrop-blur-xl p-5 shadow-sm hover:shadow-lg transition-all duration-500 ring-1 ring-inset ring-white/[0.04] text-left w-full ${
        active
          ? "border-[var(--primary)] shadow-lg shadow-[var(--primary)]/10"
          : "border-[var(--border)] hover:border-[var(--primary)]/30"
      }`}
    >
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.12] to-transparent pointer-events-none" />
      <div className={`absolute -top-12 -right-12 w-32 h-32 rounded-full blur-2xl bg-gradient-to-br ${gradient} opacity-60 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none`} />
      <div className="relative flex items-start justify-between">
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)] mb-2 truncate">
            {label}
          </p>
          <p className="text-3xl font-black tracking-tight tabular-nums bg-gradient-to-br from-[var(--fg)] to-[var(--fg-muted)] bg-clip-text text-transparent">
            <Counter value={value} />
          </p>
        </div>
        <div className={`shrink-0 p-2.5 rounded-xl bg-gradient-to-br ${gradient} border border-white/10 shadow-sm group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500`}>
          <Icon className="h-4 w-4 text-[var(--fg)]" strokeWidth={2.5} />
        </div>
      </div>
    </Comp>
  );
}

/* ============================================================
 * SUB-COMPONENT: STATUS BADGE
 * ============================================================ */
function EventStatusBadge({
  status, size = "sm", countdown,
}: {
  status: EventStatus; size?: "sm" | "md"; countdown?: string | null;
}) {
  const s = STATUS_STYLES[status];
  const Icon = s.icon;
  const sz = size === "md"
    ? "px-3 py-1.5 text-[10px] rounded-lg"
    : "px-2.5 py-1 text-[9px] rounded-md";
  return (
    <motion.span
      layout
      initial={{ scale: 0.85, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className={`inline-flex items-center gap-1.5 ${sz} font-black uppercase tracking-[0.14em] border ${s.chip} whitespace-nowrap shrink-0`}
    >
      <Icon className="h-3 w-3" strokeWidth={2.5} />
      {countdown || s.label}
    </motion.span>
  );
}

/* ============================================================
 * SUB-COMPONENT: COPY BUTTON
 * ============================================================ */
function CopyButton({ value, label = "Copy" }: { value: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  const handle = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const ok = await copyToClipboard(value);
    if (ok) {
      setCopied(true);
      toast.success("Copied to clipboard");
      setTimeout(() => setCopied(false), 1800);
    } else {
      toast.error("Failed to copy");
    }
  };
  return (
    <button
      type="button"
      onClick={handle}
      title={label}
      className="shrink-0 p-1 rounded-md bg-[var(--bg-soft)] border border-[var(--border)] text-[var(--fg-muted)] hover:text-[var(--primary)] hover:border-[var(--primary)]/40 transition-all duration-300"
    >
      <AnimatePresence mode="wait" initial={false}>
        {copied ? (
          <motion.div key="check" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
            <CheckCheck className="h-3 w-3 text-emerald-500" strokeWidth={3} />
          </motion.div>
        ) : (
          <motion.div key="copy" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
            <Copy className="h-3 w-3" strokeWidth={2.5} />
          </motion.div>
        )}
      </AnimatePresence>
    </button>
  );
}

/* ============================================================
 * SUB-COMPONENT: FILTER PILL
 * ============================================================ */
function FilterPill({
  label, active, onClick, dot, count,
}: {
  label: string; active: boolean; onClick: () => void; dot?: string; count?: number;
}) {
  return (
    <button
      onClick={onClick}
      className={`relative inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[11px] font-bold tracking-tight whitespace-nowrap transition-all duration-300 border ${
        active
          ? "bg-[var(--primary)] text-white border-[var(--primary)] shadow-lg shadow-[var(--primary)]/25 scale-[1.03]"
          : "bg-[var(--card)]/60 text-[var(--fg-muted)] border-[var(--border)] hover:border-[var(--primary)]/40 hover:text-[var(--primary)] hover:-translate-y-0.5"
      }`}
    >
      {dot && <span className={`w-1.5 h-1.5 rounded-full ${active ? "bg-white/90" : dot}`} />}
      {label}
      {typeof count === "number" && (
        <span className={`text-[9px] font-black tabular-nums px-1.5 py-0.5 rounded-md ${active ? "bg-white/20" : "bg-[var(--bg-soft)]"}`}>
          {count}
        </span>
      )}
      {active && <Check className="h-3 w-3" strokeWidth={3} />}
    </button>
  );
}

/* ============================================================
 * SUB-COMPONENT: EVENT CARD (GRID)
 * ============================================================ */
function EventCard({
  ev, index, selected, onSelect, onEdit, onDelete, onPreview, query,
}: {
  ev: EventDoc; index: number; selected: boolean;
  onSelect: () => void; onEdit: () => void; onDelete: () => void;
  onPreview: () => void; query: string;
}) {
  const status = getEventStatus(ev.date);
  const ss = STATUS_STYLES[status];
  const cs = getCatStyle(ev.category);
  const countdown = countdownLabel(ev.date);
  const isPast = status === "past";

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 24, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.92, transition: { duration: 0.25 } }}
      transition={{ duration: 0.5, delay: (index % 6) * 0.06, ease: EASE }}
      className={`group relative flex flex-col overflow-hidden rounded-[1.75rem] border bg-[var(--card)]/70 backdrop-blur-md ring-1 ring-inset ring-white/[0.04] transition-all duration-500 ${
        selected
          ? "border-[var(--primary)] shadow-xl shadow-[var(--primary)]/10 ring-[var(--primary)]/20"
          : isPast
          ? "border-[var(--border)] opacity-75 hover:opacity-100 hover:border-[var(--primary)]/40 hover:shadow-xl hover:shadow-black/[0.05]"
          : "border-[var(--border)] hover:border-[var(--primary)]/40 hover:shadow-2xl hover:shadow-black/[0.06] hover:-translate-y-1.5"
      }`}
    >
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.1] to-transparent z-20 pointer-events-none" />
      <div className={`absolute -inset-1 rounded-[1.75rem] bg-gradient-to-br ${ss.gradient} opacity-0 group-hover:opacity-100 blur-md transition-opacity duration-500 -z-10 pointer-events-none`} />

      {/* Selection checkbox */}
      <button
        onClick={onSelect}
        className={`absolute top-4 right-4 z-30 w-6 h-6 rounded-lg border-2 grid place-items-center transition-all duration-200 ${
          selected
            ? "bg-[var(--primary)] border-[var(--primary)] scale-110"
            : "bg-[var(--card)]/80 border-[var(--border-strong)] hover:border-[var(--primary)]/60 backdrop-blur-md opacity-0 group-hover:opacity-100"
        }`}
        aria-label={selected ? "Deselect" : "Select"}
      >
        <AnimatePresence>
          {selected && (
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
              <Check className="h-3.5 w-3.5 text-white" strokeWidth={3} />
            </motion.div>
          )}
        </AnimatePresence>
      </button>

      {/* IMAGE */}
      <div className="relative h-44 overflow-hidden bg-gradient-to-br from-[var(--bg-soft)] to-transparent">
        <img
          src={ev.image || FALLBACK_COVER}
          alt={ev.title}
          className={`w-full h-full object-cover group-hover:scale-[1.08] transition-transform duration-[900ms] ease-out ${isPast ? "grayscale-[40%]" : ""}`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60 group-hover:opacity-85 transition-opacity duration-500 pointer-events-none" />

        {/* Status badge top-left */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg backdrop-blur-xl text-[10px] font-black uppercase tracking-[0.14em] text-white shadow-lg shadow-black/20 ring-1 ring-inset ring-white/20 ${
            status === "today" ? "bg-amber-500/40 border border-amber-400/40" :
            status === "upcoming" ? "bg-emerald-500/40 border border-emerald-400/40" :
            "bg-slate-500/40 border border-slate-400/40"
          }`}>
            <ss.icon className="h-3 w-3" strokeWidth={2.5} />
            {countdown || ss.label}
          </span>
        </div>

        {/* Category badge top-right */}
        {ev.category && (
          <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/15 backdrop-blur-xl border border-white/25 text-[10px] font-black uppercase tracking-[0.14em] text-white">
              <span className={`w-1.5 h-1.5 rounded-full ${cs.dot}`} />
              {ev.category}
            </span>
          </div>
        )}

        {/* Quick actions overlay */}
        <div className="absolute inset-0 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 backdrop-blur-[2px] bg-black/30">
          <button
            onClick={onPreview}
            className="p-2.5 rounded-xl bg-white/20 backdrop-blur-xl border border-white/30 text-white hover:bg-white/30 hover:scale-110 transition-all duration-300"
            aria-label="Preview"
          >
            <Eye className="h-4 w-4" strokeWidth={2.5} />
          </button>
          <button
            onClick={onEdit}
            className="p-2.5 rounded-xl bg-white/20 backdrop-blur-xl border border-white/30 text-white hover:bg-white/30 hover:scale-110 transition-all duration-300"
            aria-label="Edit"
          >
            <Edit className="h-4 w-4" strokeWidth={2.5} />
          </button>
        </div>
      </div>

      {/* CONTENT */}
      <div className="p-5 flex-1 flex flex-col">
        {/* Date row */}
        <div className="flex flex-wrap items-center gap-2 mb-2.5">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--primary)]/10 text-[var(--primary)] text-[10px] font-black uppercase tracking-[0.14em] ring-1 ring-inset ring-[var(--primary)]/20">
            <CalendarDays className="h-3 w-3" strokeWidth={2.5} />
            <Highlight text={formatEventDate(ev.date)} query={query} />
          </span>
          {ev.time && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--bg-soft)]/80 text-[var(--fg-muted)] text-[10px] font-black uppercase tracking-[0.14em] ring-1 ring-inset ring-[var(--border)] tabular-nums">
              <Timer className="h-3 w-3" strokeWidth={2.5} />
              {formatTime(ev.time)}
            </span>
          )}
        </div>

        <h3 className="font-bold text-lg tracking-tight line-clamp-2 group-hover:text-[var(--primary)] transition-colors duration-300 mb-2">
          <Highlight text={ev.title} query={query} />
        </h3>

        <p className="text-sm text-[var(--fg-muted)] line-clamp-2 min-h-[40px] leading-relaxed font-medium mb-3">
          <Highlight text={ev.description || "No description provided."} query={query} />
        </p>

        {ev.location && (
          <div className="flex items-center gap-1.5 mb-3 text-[11px] font-bold text-[var(--fg-muted)]">
            <div className="p-1 rounded-md bg-[var(--bg-soft)] border border-[var(--border)]">
              <MapPin className="h-3 w-3" strokeWidth={2.5} />
            </div>
            <span className="truncate flex-1"><Highlight text={ev.location} query={query} /></span>
            <CopyButton value={ev.location} label="Copy location" />
          </div>
        )}

        {/* Footer actions */}
        <div className="mt-auto pt-4 border-t border-[var(--border)] flex items-center justify-between gap-2">
          <span className="text-[10px] font-black uppercase tracking-[0.14em] text-[var(--fg-muted)]/70 inline-flex items-center gap-1">
            <Clock className="h-3 w-3" strokeWidth={2.5} />
            {ev.createdAt ? formatEventDate(ev.createdAt) : "—"}
          </span>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost" size="sm"
              onClick={onEdit}
              className="h-8 px-2.5 rounded-lg text-[var(--fg-muted)] hover:text-[var(--primary)] hover:bg-[var(--primary)]/10 transition-all"
              title="Edit"
            >
              <Edit className="h-3.5 w-3.5" strokeWidth={2.5} />
            </Button>
            <Button
              variant="ghost" size="sm"
              onClick={onDelete}
              className="h-8 px-2.5 rounded-lg text-[var(--fg-muted)] hover:text-red-500 hover:bg-red-500/10 transition-all"
              title="Delete"
            >
              <Trash2 className="h-3.5 w-3.5" strokeWidth={2.5} />
            </Button>
          </div>
        </div>
      </div>
    </motion.article>
  );
}

/* ============================================================
 * SUB-COMPONENT: EVENT ROW (LIST)
 * ============================================================ */
function EventRow({
  ev, index, selected, onSelect, onEdit, onDelete, onPreview, query,
}: {
  ev: EventDoc; index: number; selected: boolean;
  onSelect: () => void; onEdit: () => void; onDelete: () => void;
  onPreview: () => void; query: string;
}) {
  const status = getEventStatus(ev.date);
  const ss = STATUS_STYLES[status];
  const cs = getCatStyle(ev.category);
  const countdown = countdownLabel(ev.date);
  const isPast = status === "past";

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20, transition: { duration: 0.2 } }}
      transition={{ duration: 0.4, delay: (index % 8) * 0.04, ease: EASE }}
      className={`group relative overflow-hidden rounded-2xl border bg-[var(--card)]/70 backdrop-blur-md p-3.5 flex items-center gap-4 transition-all duration-400 ${
        selected
          ? "border-[var(--primary)] shadow-xl shadow-[var(--primary)]/10"
          : isPast
          ? "border-[var(--border)] opacity-75 hover:opacity-100 hover:border-[var(--primary)]/40"
          : "border-[var(--border)] hover:border-[var(--primary)]/40 hover:shadow-xl hover:shadow-black/[0.05]"
      }`}
    >
      <div className={`absolute inset-y-0 left-0 w-1 bg-gradient-to-b ${ss.gradient} opacity-60 group-hover:opacity-100 transition-opacity`} />

      <button
        onClick={onSelect}
        className={`relative shrink-0 w-6 h-6 rounded-lg border-2 grid place-items-center transition-all duration-200 ${
          selected ? "bg-[var(--primary)] border-[var(--primary)] scale-110" : "bg-[var(--card)]/80 border-[var(--border-strong)] hover:border-[var(--primary)]/60"
        }`}
        aria-label={selected ? "Deselect" : "Select"}
      >
        {selected && (
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>
            <Check className="h-3.5 w-3.5 text-white" strokeWidth={3} />
          </motion.div>
        )}
      </button>

      {/* Date block */}
      <div className="relative shrink-0 w-14 h-14 rounded-xl overflow-hidden ring-1 ring-inset ring-white/[0.06] bg-gradient-to-br from-[var(--primary)]/15 to-transparent grid place-items-center">
        <div className="text-center">
          <p className="text-[9px] font-black uppercase tracking-[0.14em] text-[var(--primary)] leading-none mb-1">
            {ev.date ? new Date(ev.date).toLocaleDateString("en-GB", { month: "short" }) : "—"}
          </p>
          <p className="text-xl font-black tabular-nums leading-none text-[var(--fg)]">
            {ev.date ? new Date(ev.date).getDate() : "?"}
          </p>
        </div>
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1 flex-wrap">
          <h3 className="font-bold tracking-tight truncate group-hover:text-[var(--primary)] transition-colors">
            <Highlight text={ev.title} query={query} />
          </h3>
          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-[0.14em] border ${ss.chip} whitespace-nowrap`}>
            <ss.icon className="h-2.5 w-2.5" strokeWidth={2.5} />
            {countdown || ss.label}
          </span>
          {ev.category && (
            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-[0.14em] border ${cs.chip} whitespace-nowrap`}>
              <span className={`w-1 h-1 rounded-full ${cs.dot}`} />
              {ev.category}
            </span>
          )}
        </div>
        <p className="text-xs text-[var(--fg-muted)] font-medium truncate">
          <Highlight text={ev.description || "No description."} query={query} />
        </p>
        <div className="flex items-center gap-2 mt-1 text-[10px] font-bold text-[var(--fg-muted)]">
          <span className="inline-flex items-center gap-1">
            <CalendarDays className="h-2.5 w-2.5" strokeWidth={2.5} />
            {formatEventDate(ev.date)}
          </span>
          {ev.time && (
            <>
              <span className="w-1 h-1 rounded-full bg-[var(--border)]" />
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Timer className="h-2.5 w-2.5" strokeWidth={2.5} />
                {formatTime(ev.time)}
              </span>
            </>
          )}
          {ev.location && (
            <>
              <span className="w-1 h-1 rounded-full bg-[var(--border)]" />
              <span className="inline-flex items-center gap-1 truncate max-w-[200px]">
                <MapPin className="h-2.5 w-2.5 shrink-0" strokeWidth={2.5} />
                <Highlight text={ev.location} query={query} />
              </span>
            </>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <Button variant="ghost" size="sm" onClick={onPreview} className="h-9 w-9 rounded-lg text-[var(--fg-muted)] hover:text-blue-600 hover:bg-blue-500/10 transition-all" title="Preview">
          <Eye className="h-4 w-4" strokeWidth={2.5} />
        </Button>
        <Button variant="ghost" size="sm" onClick={onEdit} className="h-9 w-9 rounded-lg text-[var(--fg-muted)] hover:text-[var(--primary)] hover:bg-[var(--primary)]/10 transition-all" title="Edit">
          <Edit className="h-4 w-4" strokeWidth={2.5} />
        </Button>
        <Button variant="ghost" size="sm" onClick={onDelete} className="h-9 w-9 rounded-lg text-[var(--fg-muted)] hover:text-rose-600 hover:bg-rose-500/10 transition-all" title="Delete">
          <Trash2 className="h-4 w-4" strokeWidth={2.5} />
        </Button>
      </div>
    </motion.div>
  );
}

/* ============================================================
 * MAIN COMPONENT
 * ============================================================ */
export default function AdminEvents() {
  const [events, setEvents] = useState<EventDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [deleting, setDeleting] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<EventDoc | null>(null);
  const [previewTarget, setPreviewTarget] = useState<EventDoc | null>(null);

  const [search, setSearch] = useState("");
  const [statusTab, setStatusTab] = useState<StatusTab>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [sortKey, setSortKey] = useState<SortKey>("date-asc");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkBusy, setBulkBusy] = useState(false);

  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  /* ----- Load ----- */
  const load = useCallback(async (silent = false) => {
    if (silent) setRefreshing(true);
    else setLoading(true);
    try {
      const r = await api.get<any>("/api/events?limit=100");
      setEvents(extractArray<EventDoc>(r));
      if (silent) toast.success("Events refreshed");
    } catch (e: any) {
      toast.error(e?.message || "Failed to load events");
      if (!silent) setEvents([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  /* ----- Keyboard shortcuts ----- */
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
      if (e.key === "Escape") {
        setPreviewTarget(null);
        setDeleteTarget(null);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  /* ----- Stats ----- */
  const stats = useMemo(() => {
    const total = events.length;
    let upcoming = 0, today = 0, past = 0;
    events.forEach((ev) => {
      const s = getEventStatus(ev.date);
      if (s === "upcoming") upcoming++;
      else if (s === "today") today++;
      else past++;
    });
    return { total, upcoming, today, past };
  }, [events]);

  /* ----- Categories with counts ----- */
  const categoriesWithCount = useMemo(() => {
    const map = new Map<string, number>();
    events.forEach((ev) => {
      const c = ev.category || "General";
      map.set(c, (map.get(c) || 0) + 1);
    });
    return map;
  }, [events]);

  /* ----- Filtered + sorted ----- */
  const filtered = useMemo(() => {
    let result = [...events];

    if (statusTab !== "all") {
      result = result.filter((ev) => getEventStatus(ev.date) === statusTab);
    }

    if (categoryFilter !== "All") {
      result = result.filter((ev) => (ev.category || "General") === categoryFilter);
    }

    const q = search.trim().toLowerCase();
    if (q) {
      result = result.filter(
        (ev) =>
          ev.title?.toLowerCase().includes(q) ||
          ev.location?.toLowerCase().includes(q) ||
          ev.description?.toLowerCase().includes(q) ||
          ev.category?.toLowerCase().includes(q)
      );
    }

    switch (sortKey) {
      case "date-asc":
        result.sort((a, b) => new Date(a.date || 0).getTime() - new Date(b.date || 0).getTime());
        break;
      case "date-desc":
        result.sort((a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime());
        break;
      case "oldest":
        result.sort((a, b) => new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime());
        break;
      case "title-asc":
        result.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case "newest":
      default:
        result.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
    }

    return result;
  }, [events, statusTab, categoryFilter, search, sortKey]);

  const activeFilterCount =
    (statusTab !== "all" ? 1 : 0) +
    (categoryFilter !== "All" ? 1 : 0) +
    (search ? 1 : 0);

  /* ----- Handlers ----- */
  function openAdd() {
    setForm(emptyForm);
    setEditingId(null);
    setOpen(true);
  }

  function openEdit(ev: EventDoc) {
    setForm({
      title: ev.title || "",
      date: ev.date || "",
      time: ev.time || "",
      location: ev.location || "",
      description: ev.description || "",
      image: ev.image || "",
      category: ev.category || "General",
    });
    setEditingId(ev._id);
    setOpen(true);
  }

  function closeDialog() {
    if (saving || uploading) return;
    setOpen(false);
  }

  async function handleFileUpload(file: File) {
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file (JPG, PNG, or WebP).");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be 5 MB or smaller.");
      return;
    }

    const tempUrl = URL.createObjectURL(file);
    const prevImage = form.image;
    setForm((f) => ({ ...f, image: tempUrl }));
    setUploading(true);

    try {
      const r = await api.upload(file);
      const url = (r as any)?.url || (r as any)?.data?.url || (r as any)?.data;
      if (url) {
        setForm((f) => ({ ...f, image: url }));
        toast.success("Cover image uploaded");
      } else {
        setForm((f) => ({ ...f, image: prevImage }));
        toast.error("Upload failed: no URL returned");
      }
    } catch (e: any) {
      setForm((f) => ({ ...f, image: prevImage }));
      toast.error(e?.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function save() {
    if (!form.title.trim()) return toast.error("Event title is required");
    if (!form.date) return toast.error("Event date is required");

    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        date: form.date,
        time: form.time || "",
        location: form.location.trim(),
        description: form.description.trim(),
        image: form.image || null,
        category: form.category || "General",
      };

      if (editingId) {
        await api.patch(`/api/events/${editingId}`, payload);
        toast.success("Event updated");
      } else {
        await api.post("/api/events", payload);
        toast.success("Event published");
      }

      setOpen(false);
      setForm(emptyForm);
      setEditingId(null);
      void load(true);
    } catch (e: any) {
      toast.error(e?.message || "Failed to save event");
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(deleteTarget._id);
    try {
      await api.del(`/api/events/${deleteTarget._id}`);
      toast.success("Event deleted");
      setEvents((prev) => prev.filter((ev) => ev._id !== deleteTarget._id));
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(deleteTarget._id);
        return next;
      });
      setDeleteTarget(null);
    } catch (e: any) {
      toast.error(e?.message || "Failed to delete");
    } finally {
      setDeleting(null);
    }
  }

  /* ----- Bulk ----- */
  const selectedItems = useMemo(
    () => events.filter((ev) => selectedIds.has(ev._id)),
    [events, selectedIds]
  );

  function toggleSelect(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function selectAll() {
    if (selectedIds.size === filtered.length) setSelectedIds(new Set());
    else setSelectedIds(new Set(filtered.map((ev) => ev._id)));
  }

  async function bulkDelete() {
    if (selectedItems.length === 0) return;
    if (!confirm(`Delete ${selectedItems.length} events? This cannot be undone.`)) return;
    setBulkBusy(true);
    let count = 0;
    for (const item of selectedItems) {
      try {
        await api.del(`/api/events/${item._id}`);
        count++;
      } catch { /* continue */ }
    }
    setEvents((prev) => prev.filter((ev) => !selectedIds.has(ev._id)));
    toast.success(`${count} event${count !== 1 ? "s" : ""} deleted`);
    setSelectedIds(new Set());
    setBulkBusy(false);
  }

  /* ----- CSV ----- */
  function exportCSV() {
    if (filtered.length === 0) {
      toast.error("Nothing to export");
      return;
    }
    const headers = ["Title", "Category", "Date", "Time", "Location", "Description", "Status"];
    const rows = filtered.map((ev) => [
      ev.title, ev.category || "General", ev.date, ev.time || "",
      ev.location || "", ev.description || "", getEventStatus(ev.date),
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `events-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${filtered.length} events`);
  }

  function clearFilters() {
    setSearch("");
    setStatusTab("all");
    setCategoryFilter("All");
  }

  /* ----- Form helpers ----- */
  const formStatus = form.date ? getEventStatus(form.date) : null;
  const formCountdown = form.date ? countdownLabel(form.date) : null;
  const canSave = !!form.title.trim() && !!form.date && !uploading && !saving;

  /* ============================================================
   * RENDER
   * ============================================================ */
  return (
    <div className="premium-page-shell relative max-w-7xl mx-auto space-y-6 pb-28 overflow-hidden">

      {/* ================= AMBIENT ================= */}
      <div className="absolute inset-0 -z-10 pointer-events-none overflow-hidden">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-brand-500/[0.05] rounded-full blur-[140px] animate-pulse" style={{ animationDuration: "8s" }} />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-amber-500/[0.04] rounded-full blur-[140px] animate-pulse" style={{ animationDuration: "10s", animationDelay: "2s" }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-emerald-500/[0.03] rounded-full blur-[120px]" />
      </div>

      {/* ================= HEADER ================= */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: EASE }}
        className="relative overflow-hidden rounded-[2.5rem] border border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-xl p-6 sm:p-8 shadow-2xl shadow-black/[0.04]"
      >
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand-500/50 to-transparent pointer-events-none" />
        <div className="absolute -top-24 -right-24 w-72 h-72 bg-brand-500/[0.08] rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-amber-500/[0.06] rounded-full blur-3xl pointer-events-none" />

        <Sparkles className="absolute top-8 right-32 h-4 w-4 text-brand-500/40 animate-pulse" />
        <Star className="absolute bottom-8 right-16 h-3 w-3 text-amber-500/30 animate-pulse" style={{ animationDelay: "1s" }} />

        <div className="relative flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
          <div className="flex-1 min-w-0">
            <motion.div
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.15, ease: EASE }}
              className="inline-flex items-center gap-2 mb-3 px-3.5 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/20 ring-1 ring-inset ring-white/[0.04] text-[10px] font-black text-brand-500 uppercase tracking-[0.2em]"
            >
              <CalendarDays className="h-3.5 w-3.5" strokeWidth={2.5} />
              Netrokona Collectorate School · Event Calendar
            </motion.div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tighter leading-[1.05]">
              School{" "}
              <span className="bg-gradient-to-r from-brand-500 via-emerald-500 to-amber-500 bg-clip-text text-transparent">
                Events
              </span>
            </h1>
            <p className="text-sm font-medium text-[var(--fg-muted)] mt-3 max-w-2xl leading-relaxed">
              Publish, schedule, and manage all school events, competitions, and important dates for{" "}
              <strong className="text-[var(--fg)]">Netrokona Collectorate School</strong>.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <Button
              variant="outline"
              onClick={exportCSV}
              disabled={filtered.length === 0}
              size="lg"
              className="relative h-12 px-5 rounded-xl font-bold bg-[var(--card)]/70 backdrop-blur-md border-[var(--border)] hover:border-purple-500/40 hover:bg-purple-500/5 hover:text-purple-600 hover:-translate-y-0.5 transition-all duration-300 ring-1 ring-inset ring-white/[0.04]"
            >
              <Download className="h-4 w-4 mr-2" strokeWidth={2.5} />
              Export CSV
            </Button>
            <Button
              variant="outline"
              onClick={() => load(true)}
              disabled={refreshing}
              size="lg"
              className="relative h-12 px-5 rounded-xl font-bold bg-[var(--card)]/70 backdrop-blur-md border-[var(--border)] ring-1 ring-inset ring-white/[0.04] hover:border-[var(--primary)]/40 hover:bg-[var(--card)] hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 group overflow-hidden"
            >
              <RefreshCw
                className={`h-4 w-4 mr-2 ${refreshing ? "animate-spin" : "group-hover:rotate-180"} transition-transform duration-700`}
                strokeWidth={2.5}
              />
              Refresh
            </Button>
            <Button
              onClick={openAdd}
              size="lg"
              className="relative gradient-brand shadow-lg shadow-brand-500/25 hover:shadow-xl hover:shadow-brand-500/30 hover:scale-[1.02] transition-all duration-300 rounded-xl font-bold group overflow-hidden ring-1 ring-inset ring-white/20"
            >
              <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
              <Plus className="h-4 w-4 mr-2 relative" strokeWidth={2.5} />
              Add Event
            </Button>
          </div>
        </div>
      </motion.div>

      {/* ================= STATS ================= */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
        <StatCard
          icon={Calendar}
          label="Total Events"
          value={stats.total}
          gradient="from-brand-500/20 to-brand-500/5"
          delay={0.05}
          active={statusTab === "all"}
          onClick={() => setStatusTab("all")}
        />
        <StatCard
          icon={Rocket}
          label="Upcoming"
          value={stats.upcoming}
          gradient="from-emerald-500/20 to-emerald-500/5"
          delay={0.10}
          active={statusTab === "upcoming"}
          onClick={() => setStatusTab("upcoming")}
        />
        <StatCard
          icon={Sun}
          label="Today"
          value={stats.today}
          gradient="from-amber-500/20 to-amber-500/5"
          delay={0.15}
          active={statusTab === "today"}
          onClick={() => setStatusTab("today")}
        />
        <StatCard
          icon={Info}
          label="Past Events"
          value={stats.past}
          gradient="from-slate-500/20 to-slate-500/5"
          delay={0.20}
          active={statusTab === "past"}
          onClick={() => setStatusTab("past")}
        />
      </div>

      {/* ================= TOOLBAR ================= */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.25, ease: EASE }}
        className="relative rounded-2xl border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-xl p-4 shadow-sm space-y-4"
      >
        {/* ROW 1 */}
        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          <div className="relative flex-1 group">
            <div className="absolute inset-0 -m-1 rounded-xl bg-gradient-to-r from-brand-500/15 via-transparent to-amber-500/15 opacity-0 group-focus-within:opacity-100 blur-md transition-opacity duration-500 pointer-events-none" />
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--fg-muted)] group-focus-within:text-[var(--primary)] transition-colors duration-300 z-10" strokeWidth={2.5} />
              <input
                ref={searchRef}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search events by title, location, or description... (Ctrl+K)"
                className="w-full pl-11 pr-10 h-11 rounded-xl border border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-md text-sm font-medium outline-none hover:border-[var(--primary)]/30 focus:border-[var(--primary)]/50 focus:ring-2 focus:ring-brand-500/10 transition-all duration-300"
              />
              {search && (
                <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg hover:bg-[var(--bg-soft)] transition-colors">
                  <X className="h-4 w-4 text-[var(--fg-muted)]" strokeWidth={2.5} />
                </button>
              )}
            </div>
          </div>

          <div className="relative">
            <Tag className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--fg-muted)] pointer-events-none z-10" strokeWidth={2.5} />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="appearance-none pl-10 pr-10 h-11 min-w-[170px] rounded-xl border border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-md text-sm font-bold outline-none hover:border-[var(--primary)]/30 focus:border-[var(--primary)]/50 focus:ring-2 focus:ring-brand-500/10 transition-all duration-300 cursor-pointer"
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--fg-muted)] pointer-events-none" strokeWidth={2.5} />
          </div>

          <div className="relative">
            <ArrowUpDown className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--fg-muted)] pointer-events-none z-10" strokeWidth={2.5} />
            <select
              value={sortKey}
              onChange={(e) => setSortKey(e.target.value as SortKey)}
              className="appearance-none pl-10 pr-10 h-11 min-w-[180px] rounded-xl border border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-md text-sm font-bold outline-none hover:border-[var(--primary)]/30 focus:border-[var(--primary)]/50 focus:ring-2 focus:ring-brand-500/10 transition-all duration-300 cursor-pointer"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.key} value={o.key}>{o.label}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--fg-muted)] pointer-events-none" strokeWidth={2.5} />
          </div>

          <div className="inline-flex items-center rounded-xl border border-[var(--border)] bg-[var(--bg-soft)]/70 p-1 h-11 flex-shrink-0">
            <button
              onClick={() => setViewMode("grid")}
              className={`px-3 h-full rounded-lg transition-all duration-300 inline-flex items-center ${viewMode === "grid" ? "bg-[var(--card)] shadow-sm text-[var(--primary)]" : "text-[var(--fg-muted)] hover:text-[var(--fg)]"}`}
              aria-label="Grid view"
            >
              <LayoutGrid className="h-4 w-4" strokeWidth={2.5} />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`px-3 h-full rounded-lg transition-all duration-300 inline-flex items-center ${viewMode === "list" ? "bg-[var(--card)] shadow-sm text-[var(--primary)]" : "text-[var(--fg-muted)] hover:text-[var(--fg)]"}`}
              aria-label="List view"
            >
              <List className="h-4 w-4" strokeWidth={2.5} />
            </button>
          </div>
        </div>

        {/* ROW 2 */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-thin">
            {(["all", "upcoming", "today", "past"] as const).map((tab) => {
              const active = statusTab === tab;
              const s = tab !== "all" ? STATUS_STYLES[tab] : null;
              const count = tab === "all" ? stats.total : stats[tab];
              return (
                <button
                  key={tab}
                  onClick={() => setStatusTab(tab)}
                  className={`relative inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[11px] font-bold tracking-tight whitespace-nowrap transition-all duration-300 border ${
                    active
                      ? "bg-[var(--primary)] text-white border-[var(--primary)] shadow-lg shadow-[var(--primary)]/25 scale-[1.03]"
                      : "bg-[var(--card)]/60 text-[var(--fg-muted)] border-[var(--border)] hover:border-[var(--primary)]/40 hover:text-[var(--primary)] hover:-translate-y-0.5"
                  }`}
                >
                  {s && <span className={`w-1.5 h-1.5 rounded-full ${active ? "bg-white/90" : s.dot}`} />}
                  <span className="capitalize">{tab}</span>
                  <span className={`text-[9px] font-black tabular-nums px-1.5 py-0.5 rounded-md ${active ? "bg-white/20" : "bg-[var(--bg-soft)]"}`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 text-xs font-bold text-[var(--fg-muted)] flex-shrink-0">
            <button
              onClick={selectAll}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg hover:bg-[var(--bg-soft)] transition-colors"
            >
              <Layers className="h-3.5 w-3.5" strokeWidth={2.5} />
              {selectedIds.size === filtered.length && filtered.length > 0 ? "Deselect All" : "Select All"}
            </button>
            <span className="opacity-40">·</span>
            <span className="inline-flex items-center gap-1.5">
              <Hash className="h-3.5 w-3.5" strokeWidth={2.5} />
              {filtered.length} {filtered.length === 1 ? "result" : "results"}
            </span>
            {activeFilterCount > 0 && (
              <>
                <span className="opacity-40">·</span>
                <button onClick={clearFilters} className="text-[var(--primary)] hover:underline">
                  Clear {activeFilterCount} filter{activeFilterCount > 1 ? "s" : ""}
                </button>
              </>
            )}
          </div>
        </div>
      </motion.div>

      {/* ================= CONTENT ================= */}
      {loading ? (
        <div className={viewMode === "grid" ? "grid md:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6" : "space-y-3"}>
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className={`relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md ${viewMode === "grid" ? "h-[440px]" : "h-24"}`}
            >
              <motion.div
                initial={{ x: "-100%" }}
                animate={{ x: "100%" }}
                transition={{ duration: 1.6, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/[0.06] to-transparent"
              />
            </div>
          ))}
        </div>
      ) : events.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE }}
          className="relative py-24 text-center border-2 border-dashed border-[var(--border)] rounded-[2.5rem] bg-[var(--card)]/40 backdrop-blur-md flex flex-col items-center overflow-hidden"
        >
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-80 h-80 bg-brand-500/[0.06] rounded-full blur-3xl pointer-events-none" />
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            className="relative mb-6"
          >
            <div className="absolute inset-0 -m-4 bg-brand-500/10 rounded-full blur-2xl" />
            <div className="relative w-28 h-28 rounded-full bg-gradient-to-br from-brand-500/15 to-transparent ring-1 ring-brand-500/20 grid place-items-center">
              <div className="w-20 h-20 rounded-full bg-[var(--bg-soft)] ring-1 ring-[var(--border)] grid place-items-center">
                <CalendarDays className="h-9 w-9 text-[var(--fg-muted)] opacity-60" strokeWidth={2.5} />
              </div>
            </div>
            <Sparkles className="absolute -top-1 -right-2 h-5 w-5 text-brand-500 animate-pulse" />
          </motion.div>

          <h3 className="relative text-2xl font-bold mb-2 tracking-tight">No events scheduled yet</h3>
          <p className="relative text-sm font-medium text-[var(--fg-muted)] mb-6 max-w-md mx-auto">
            Create your first school event, competition, or important date for the Netrokona Collectorate School community.
          </p>
          <Button
            onClick={openAdd}
            className="relative gradient-brand text-white rounded-xl font-bold shadow-lg shadow-brand-500/25 hover:scale-[1.02] transition-transform h-11 px-6"
          >
            <Plus className="h-4 w-4 mr-2" strokeWidth={2.5} />
            Create First Event
          </Button>
        </motion.div>
      ) : filtered.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE }}
          className="relative py-20 text-center border-2 border-dashed border-[var(--border)] rounded-[2.5rem] bg-[var(--card)]/40 backdrop-blur-md overflow-hidden"
        >
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            className="mx-auto w-20 h-20 rounded-2xl bg-brand-500/10 ring-1 ring-brand-500/20 grid place-items-center mb-5"
          >
            <Search className="h-9 w-9 text-brand-500" strokeWidth={1.75} />
          </motion.div>
          <h3 className="text-2xl font-bold mb-2 tracking-tight">No matching events</h3>
          <p className="text-sm font-medium text-[var(--fg-muted)] mb-6 max-w-md mx-auto">
            Try adjusting your search or filters to find what you're looking for.
          </p>
          <Button
            variant="outline"
            onClick={clearFilters}
            className="h-11 px-6 rounded-xl font-bold bg-[var(--card)] hover:bg-[var(--bg-soft)] hover:-translate-y-0.5 transition-all"
          >
            <RotateCcw className="h-4 w-4 mr-2" strokeWidth={2.5} />
            Clear Filters
          </Button>
        </motion.div>
      ) : viewMode === "grid" ? (
        <motion.div layout className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">
          <AnimatePresence mode="popLayout">
            {filtered.map((ev, i) => (
              <EventCard
                key={ev._id}
                ev={ev}
                index={i}
                selected={selectedIds.has(ev._id)}
                onSelect={() => toggleSelect(ev._id)}
                onEdit={() => openEdit(ev)}
                onDelete={() => setDeleteTarget(ev)}
                onPreview={() => setPreviewTarget(ev)}
                query={search}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <motion.div layout className="space-y-3">
          <AnimatePresence mode="popLayout">
            {filtered.map((ev, i) => (
              <EventRow
                key={ev._id}
                ev={ev}
                index={i}
                selected={selectedIds.has(ev._id)}
                onSelect={() => toggleSelect(ev._id)}
                onEdit={() => openEdit(ev)}
                onDelete={() => setDeleteTarget(ev)}
                onPreview={() => setPreviewTarget(ev)}
                query={search}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      {/* ================= FLOATING BULK BAR ================= */}
      <AnimatePresence>
        {selectedIds.size > 0 && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50"
          >
            <div className="relative flex items-center gap-2 px-4 py-3 rounded-2xl bg-[var(--card)] border border-[var(--border-strong)] shadow-2xl shadow-black/20 backdrop-blur-2xl ring-1 ring-inset ring-white/[0.06]">
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[var(--primary)]/50 to-transparent pointer-events-none rounded-t-2xl" />

              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[var(--primary)]/10 border border-[var(--primary)]/20">
                <span className="w-5 h-5 rounded-full bg-[var(--primary)] text-white text-[10px] font-black grid place-items-center tabular-nums">
                  {selectedIds.size}
                </span>
                <span className="text-[10px] font-black uppercase tracking-[0.14em] text-[var(--primary)]">
                  Selected
                </span>
              </div>

              <div className="h-6 w-px bg-[var(--border)] mx-1" />

              <Button
                onClick={bulkDelete}
                disabled={bulkBusy}
                variant="outline"
                size="sm"
                className="h-9 rounded-lg text-rose-600 border-rose-500/30 hover:bg-rose-500/10 hover:border-rose-500/50 font-bold"
              >
                {bulkBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Trash2 className="h-4 w-4 mr-1.5" strokeWidth={2.5} /> Delete {selectedIds.size}</>}
              </Button>

              <div className="h-6 w-px bg-[var(--border)] mx-1" />

              <Button
                onClick={() => setSelectedIds(new Set())}
                variant="ghost"
                size="sm"
                className="h-9 w-9 p-0 rounded-lg"
                aria-label="Clear selection"
              >
                <X className="h-4 w-4" strokeWidth={2.5} />
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ================= CREATE / EDIT DIALOG ================= */}
      <Dialog
        open={open}
        onClose={closeDialog}
        title={editingId ? "Edit Event" : "Create New Event"}
        className="max-w-3xl"
      >
        <div className="space-y-5 max-h-[80vh] overflow-y-auto px-1 pb-4 scrollbar-thin">
          {/* Title */}
          <div className="space-y-2">
            <div className="flex items-center justify-between ml-1">
              <label className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)]">
                Event Title <span className="text-red-500">*</span>
              </label>
              <span className={`text-[10px] font-bold tabular-nums ${form.title.length > MAX_TITLE ? "text-red-500" : "text-[var(--fg-muted)]/70"}`}>
                {form.title.length} / {MAX_TITLE}
              </span>
            </div>
            <Input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value.slice(0, MAX_TITLE) })}
              placeholder="Annual Sports Day 2026"
              disabled={uploading || saving}
              maxLength={MAX_TITLE}
              className="h-12 bg-[var(--bg-soft)]/70 border-[var(--border)] focus:ring-2 focus:ring-brand-500/10 transition-all rounded-xl font-bold"
            />
          </div>

          {/* Date + Time + Location + Category */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)] ml-1">
                Date <span className="text-red-500">*</span>
              </label>
              <Input
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                disabled={uploading || saving}
                className="h-12 bg-[var(--bg-soft)]/70 border-[var(--border)] focus:ring-2 focus:ring-brand-500/10 transition-all rounded-xl font-bold"
              />
              {formStatus && (
                <div className="flex items-center gap-2 mt-1.5 ml-1">
                  <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-[9px] font-black uppercase tracking-[0.14em] border ${STATUS_STYLES[formStatus].chip}`}>
                    {(() => { const StatusIcon = STATUS_STYLES[formStatus].icon; return <StatusIcon className="h-2.5 w-2.5" strokeWidth={2.5} />; })()}
                    {formStatus === "upcoming" ? formCountdown || "Upcoming" : formStatus === "today" ? "Today" : "Past"}
                  </span>
                  <span className="text-[10px] font-medium text-[var(--fg-muted)]">
                    {form.date ? formatEventDateLong(form.date) : ""}
                  </span>
                </div>
              )}
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)] ml-1">
                Time (optional)
              </label>
              <Input
                type="time"
                value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
                disabled={uploading || saving}
                className="h-12 bg-[var(--bg-soft)]/70 border-[var(--border)] focus:ring-2 focus:ring-brand-500/10 transition-all rounded-xl font-bold tabular-nums"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)] ml-1">
                Location
              </label>
              <Input
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="Main Campus Ground"
                disabled={uploading || saving}
                className="h-12 bg-[var(--bg-soft)]/70 border-[var(--border)] focus:ring-2 focus:ring-brand-500/10 transition-all rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)] ml-1">
                Category
              </label>
              <div className="relative">
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  disabled={uploading || saving}
                  className="appearance-none w-full h-12 pl-4 pr-10 rounded-xl border border-[var(--border)] bg-[var(--bg-soft)]/70 text-sm font-bold outline-none hover:border-[var(--primary)]/30 focus:border-[var(--primary)]/50 focus:ring-2 focus:ring-brand-500/10 transition-all cursor-pointer"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--fg-muted)] pointer-events-none" strokeWidth={2.5} />
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <div className="flex items-center justify-between ml-1">
              <label className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)]">
                Description
              </label>
              <span className={`text-[10px] font-bold tabular-nums ${form.description.length > MAX_DESC ? "text-red-500" : "text-[var(--fg-muted)]/70"}`}>
                {form.description.length} / {MAX_DESC}
              </span>
            </div>
            <Textarea
              rows={4}
              maxLength={MAX_DESC}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              disabled={uploading || saving}
              placeholder="Describe what will happen, who should attend, and any other details..."
              className="p-4 rounded-xl border border-[var(--border)] bg-[var(--bg-soft)]/70 text-sm font-medium outline-none hover:border-[var(--primary)]/30 focus:border-[var(--primary)]/50 focus:ring-2 focus:ring-brand-500/10 transition-all resize-none leading-relaxed"
            />
          </div>

          {/* Cover Image */}
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)] ml-1">
              Cover Image
            </label>
            <div
              onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragActive(false);
                const f = e.dataTransfer.files?.[0];
                if (f) void handleFileUpload(f);
              }}
              className={`rounded-2xl border-2 border-dashed overflow-hidden transition-all duration-300 ${
                dragActive
                  ? "border-[var(--primary)] bg-[var(--primary)]/5 scale-[1.01]"
                  : form.image
                  ? "border-[var(--border)]"
                  : "border-[var(--border)] hover:border-[var(--primary)]/40"
              }`}
            >
              {form.image ? (
                <div className="relative aspect-[21/9] group">
                  <img src={form.image} alt="Preview" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3 backdrop-blur-sm">
                    <Button
                      type="button" variant="outline" size="sm"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploading}
                      className="rounded-lg bg-white/10 text-white border-white/30 hover:bg-white/20"
                    >
                      <Upload className="h-4 w-4 mr-2" strokeWidth={2.5} /> Replace
                    </Button>
                    <Button
                      type="button" variant="outline" size="sm"
                      onClick={() => setForm({ ...form, image: "" })}
                      disabled={uploading}
                      className="rounded-lg text-red-400 border-red-400/40 hover:bg-red-500/20"
                    >
                      <Trash2 className="h-4 w-4 mr-2" strokeWidth={2.5} /> Remove
                    </Button>
                  </div>
                  {uploading && (
                    <div className="absolute inset-0 bg-black/60 grid place-items-center backdrop-blur-md">
                      <div className="text-center">
                        <Loader2 className="h-8 w-8 animate-spin text-white mx-auto mb-2" />
                        <p className="text-xs font-bold text-white/80">Uploading…</p>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="w-full aspect-[21/9] flex flex-col items-center justify-center gap-3 text-[var(--fg-muted)] hover:text-[var(--primary)] transition-colors"
                >
                  {uploading ? (
                    <Loader2 className="h-8 w-8 animate-spin text-[var(--primary)]" />
                  ) : (
                    <>
                      <div className="p-3 rounded-2xl bg-[var(--primary)]/10">
                        <ImagePlus className="h-7 w-7" strokeWidth={1.5} />
                      </div>
                      <div className="text-center">
                        <p className="text-sm font-bold tracking-tight">Drop an image or click to browse</p>
                        <p className="text-xs font-medium text-[var(--fg-muted)] mt-1">JPG, PNG, or WebP · up to 5 MB</p>
                      </div>
                    </>
                  )}
                </button>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void handleFileUpload(f);
                e.target.value = "";
              }}
            />
          </div>

          {/* Footer */}
          <div className="flex gap-3 pt-4 border-t border-[var(--border)]">
            <Button
              variant="outline"
              onClick={closeDialog}
              disabled={saving || uploading}
              className="flex-1 h-12 rounded-xl font-bold"
            >
              Cancel
            </Button>
            <Button
              onClick={save}
              loading={saving}
              disabled={!canSave}
              className="flex-1 h-12 rounded-xl gradient-brand text-white font-bold shadow-lg shadow-brand-500/25 hover:scale-[1.02] transition-transform ring-1 ring-inset ring-white/20"
            >
              {saving ? (
                <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> {editingId ? "Updating…" : "Publishing…"}</>
              ) : (
                <><Check className="h-4 w-4 mr-2" strokeWidth={2.5} /> {editingId ? "Update Event" : "Publish Event"}</>
              )}
            </Button>
          </div>
        </div>
      </Dialog>

      {/* ================= DELETE CONFIRMATION ================= */}
      <Dialog
        open={!!deleteTarget}
        onClose={() => !deleting && setDeleteTarget(null)}
        title="Delete Event"
        className="max-w-md"
      >
        <div className="space-y-5 p-1">
          <div className="flex items-start gap-4 p-4 rounded-2xl bg-red-500/5 border border-red-500/20">
            <div className="p-2.5 rounded-xl bg-red-500/10 flex-shrink-0">
              <AlertCircle className="h-5 w-5 text-red-500" strokeWidth={2.5} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-[var(--fg)] mb-1">This action cannot be undone.</p>
              <p className="text-sm text-[var(--fg-muted)] font-medium leading-relaxed">
                You are about to permanently delete{" "}
                <strong className="text-[var(--fg)]">"{deleteTarget?.title}"</strong>{" "}
                from Netrokona Collectorate School's event calendar.
              </p>
            </div>
          </div>

          {deleteTarget && (
            <div className="p-4 rounded-2xl bg-[var(--bg-soft)]/70 border border-[var(--border)] space-y-2 text-xs">
              <div className="flex justify-between gap-3">
                <span className="font-black uppercase tracking-[0.14em] text-[var(--fg-muted)] shrink-0">Date</span>
                <span className="font-bold tabular-nums">{formatEventDateLong(deleteTarget.date)}</span>
              </div>
              {deleteTarget.location && (
                <div className="flex justify-between gap-3">
                  <span className="font-black uppercase tracking-[0.14em] text-[var(--fg-muted)] shrink-0">Location</span>
                  <span className="font-bold truncate">{deleteTarget.location}</span>
                </div>
              )}
              <div className="flex justify-between items-center gap-3">
                <span className="font-black uppercase tracking-[0.14em] text-[var(--fg-muted)] shrink-0">Status</span>
                <EventStatusBadge status={getEventStatus(deleteTarget.date)} countdown={countdownLabel(deleteTarget.date)} />
              </div>
            </div>
          )}

          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              disabled={!!deleting}
              className="flex-1 h-12 rounded-xl font-bold"
            >
              Cancel
            </Button>
            <Button
              onClick={confirmDelete}
              disabled={!!deleting}
              className="flex-1 h-12 rounded-xl bg-red-500 hover:bg-red-600 text-white font-bold shadow-lg shadow-red-500/25 transition-all hover:scale-[1.02]"
            >
              {deleting ? (
                <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Deleting…</>
              ) : (
                <><Trash2 className="h-4 w-4 mr-2" strokeWidth={2.5} /> Delete</>
              )}
            </Button>
          </div>
        </div>
      </Dialog>

      {/* ================= PREVIEW MODAL ================= */}
      <Dialog
        open={!!previewTarget}
        onClose={() => setPreviewTarget(null)}
        title={previewTarget?.title || "Event Preview"}
        className="max-w-3xl"
      >
        {previewTarget && (
          <div className="space-y-5 max-h-[80vh] overflow-y-auto px-1 pb-4 scrollbar-thin">
            {/* Cover */}
            <div className="relative aspect-[21/9] rounded-2xl overflow-hidden border border-[var(--border)]">
              <img
                src={previewTarget.image || FALLBACK_COVER}
                alt={previewTarget.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              <div className="absolute top-4 left-4 flex flex-wrap gap-1.5">
                <EventStatusBadge
                  status={getEventStatus(previewTarget.date)}
                  countdown={countdownLabel(previewTarget.date)}
                  size="md"
                />
                {previewTarget.category && (
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg backdrop-blur-xl text-[10px] font-black uppercase tracking-[0.14em] text-white bg-white/15 border border-white/25`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${getCatStyle(previewTarget.category).dot}`} />
                    {previewTarget.category}
                  </span>
                )}
              </div>
            </div>

            {/* Title + meta */}
            <div>
              <h2 className="text-3xl font-black tracking-tight leading-tight mb-3">
                {previewTarget.title}
              </h2>
              <div className="flex items-center gap-3 text-xs font-bold text-[var(--fg-muted)] flex-wrap pb-4 border-b border-[var(--border)]">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="h-3.5 w-3.5" strokeWidth={2.5} />
                  {formatEventDateLong(previewTarget.date)}
                </span>
                {previewTarget.time && (
                  <>
                    <span className="w-1 h-1 rounded-full bg-[var(--border)]" />
                    <span className="inline-flex items-center gap-1.5 tabular-nums">
                      <Timer className="h-3.5 w-3.5" strokeWidth={2.5} />
                      {formatTime(previewTarget.time)}
                    </span>
                  </>
                )}
                {previewTarget.location && (
                  <>
                    <span className="w-1 h-1 rounded-full bg-[var(--border)]" />
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5" strokeWidth={2.5} />
                      {previewTarget.location}
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Description */}
            <div className="relative p-5 rounded-2xl bg-[var(--bg-soft)]/60 border border-[var(--border)]">
              <p className="text-[15px] leading-[1.85] text-[var(--fg)] font-medium whitespace-pre-wrap">
                {previewTarget.description || "No description provided."}
              </p>
            </div>

            {/* Actions */}
            <div className="flex gap-2 flex-wrap pt-4 border-t border-[var(--border)]">
              <Button
                onClick={() => { setPreviewTarget(null); openEdit(previewTarget); }}
                className="flex-1 min-w-[140px] h-11 rounded-xl gradient-brand text-white font-bold"
              >
                <Edit className="h-4 w-4 mr-2" strokeWidth={2.5} /> Edit
              </Button>
              <Button
                onClick={() => { setPreviewTarget(null); setDeleteTarget(previewTarget); }}
                variant="outline"
                className="flex-1 min-w-[140px] h-11 rounded-xl font-bold text-rose-600 border-rose-500/30 hover:bg-rose-500/10 hover:border-rose-500/50"
              >
                <Trash2 className="h-4 w-4 mr-2" strokeWidth={2.5} /> Delete
              </Button>
              <Button
                onClick={() => setPreviewTarget(null)}
                variant="outline"
                className="flex-1 min-w-[140px] h-11 rounded-xl font-bold"
              >
                Close
              </Button>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}