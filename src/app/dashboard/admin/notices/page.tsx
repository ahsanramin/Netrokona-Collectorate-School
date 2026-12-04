"use client";

/* Aurum Prime X dashboard layer — premium navy, emerald, gold and cream design. */

import { useEffect, useState, useMemo, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { api, extractArray } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import {
  Bell, Plus, Trash2, Search, X, Loader2, CalendarDays, Tag, Sparkles,
  Copy, CheckCircle2, Eye, TrendingUp, Inbox, Star, Check, Edit, Hash,
  LayoutGrid, List, ArrowUpDown, ChevronDown, Download, RefreshCw,
  RotateCcw, AlertCircle, Layers, Clock, ExternalLink, Pin, Flame,
  Award, Info, Newspaper, MessageSquare, FileText, Zap, Target,
  CircleDot, CheckCheck, Heart, Bookmark,
} from "lucide-react";

/* ============================================================
 * TYPES
 * ============================================================ */
type Notice = {
  _id: string;
  title: string;
  content: string;
  category: string;
  featured?: boolean;
  authorName?: string;
  createdAt?: string;
  updatedAt?: string;
};

type ViewMode = "grid" | "list";
type SortKey = "newest" | "oldest" | "featured" | "title-asc";
type FilterTab = "all" | "featured" | "general";

/* ============================================================
 * CONSTANTS
 * ============================================================ */
const CATEGORIES = [
  "General", "Exam", "Event", "Holiday", "Sports",
  "Academic", "Urgent", "Result", "Admission", "Meeting",
];

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: "newest", label: "Newest First" },
  { key: "oldest", label: "Oldest First" },
  { key: "featured", label: "Featured First" },
  { key: "title-asc", label: "Title A → Z" },
];

const EASE = [0.22, 1, 0.36, 1] as const;
const MAX_TITLE = 180;
const MAX_CONTENT = 8000;

const emptyForm = { title: "", content: "", category: "General", featured: false };

const CATEGORY_STYLES: Record<string, { chip: string; dot: string; gradient: string }> = {
  General:   { chip: "bg-slate-500/10 text-slate-600 border-slate-500/20",       dot: "bg-slate-500",   gradient: "from-slate-500/20 to-slate-500/5" },
  Exam:      { chip: "bg-blue-500/10 text-blue-600 border-blue-500/20",          dot: "bg-blue-500",    gradient: "from-blue-500/20 to-blue-500/5" },
  Event:     { chip: "bg-purple-500/10 text-purple-600 border-purple-500/20",    dot: "bg-purple-500",  gradient: "from-purple-500/20 to-purple-500/5" },
  Holiday:   { chip: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20", dot: "bg-emerald-500", gradient: "from-emerald-500/20 to-emerald-500/5" },
  Sports:    { chip: "bg-orange-500/10 text-orange-600 border-orange-500/20",    dot: "bg-orange-500",  gradient: "from-orange-500/20 to-orange-500/5" },
  Academic:  { chip: "bg-cyan-500/10 text-cyan-600 border-cyan-500/20",          dot: "bg-cyan-500",    gradient: "from-cyan-500/20 to-cyan-500/5" },
  Urgent:    { chip: "bg-red-500/10 text-red-600 border-red-500/20",             dot: "bg-red-500",     gradient: "from-red-500/20 to-red-500/5" },
  Result:    { chip: "bg-amber-500/10 text-amber-600 border-amber-500/20",       dot: "bg-amber-500",   gradient: "from-amber-500/20 to-amber-500/5" },
  Admission: { chip: "bg-pink-500/10 text-pink-600 border-pink-500/20",          dot: "bg-pink-500",    gradient: "from-pink-500/20 to-pink-500/5" },
  Meeting:   { chip: "bg-indigo-500/10 text-indigo-600 border-indigo-500/20",    dot: "bg-indigo-500",  gradient: "from-indigo-500/20 to-indigo-500/5" },
};

const getCatStyle = (cat?: string) => {
  if (!cat) return CATEGORY_STYLES.General;
  const key = Object.keys(CATEGORY_STYLES).find(
    (k) => k.toLowerCase() === cat.toLowerCase() || cat.toLowerCase().includes(k.toLowerCase())
  );
  return key ? CATEGORY_STYLES[key] : {
    chip: "bg-[var(--primary)]/10 text-[var(--primary)] border-[var(--primary)]/20",
    dot: "bg-[var(--primary)]",
    gradient: "from-[var(--primary)]/20 to-transparent",
  };
};

/* ============================================================
 * HELPERS
 * ============================================================ */
function formatDate(d?: string) {
  if (!d) return "—";
  const date = new Date(d);
  if (isNaN(date.getTime())) return d;
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatDateLong(d?: string) {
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

function timeAgo(d?: string) {
  if (!d) return "—";
  const then = new Date(d).getTime();
  if (isNaN(then)) return "—";
  const diff = Math.floor((Date.now() - then) / 1000);
  if (diff < 30) return "just now";
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return formatDate(d);
}

function getWordCount(text?: string): number {
  if (!text) return 0;
  return text.trim().split(/\s+/).filter(Boolean).length;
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
      className="shrink-0 p-1.5 rounded-lg bg-[var(--bg-soft)] border border-[var(--border)] text-[var(--fg-muted)] hover:text-[var(--primary)] hover:border-[var(--primary)]/40 transition-all duration-300"
    >
      <AnimatePresence mode="wait" initial={false}>
        {copied ? (
          <motion.div key="check" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
            <CheckCheck className="h-3.5 w-3.5 text-emerald-500" strokeWidth={2.5} />
          </motion.div>
        ) : (
          <motion.div key="copy" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
            <Copy className="h-3.5 w-3.5" strokeWidth={2.5} />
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
  label, active, onClick, dot, count, icon: Icon,
}: {
  label: string; active: boolean; onClick: () => void;
  dot?: string; count?: number; icon?: any;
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
      {Icon && <Icon className="h-3 w-3" strokeWidth={2.5} />}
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
 * SUB-COMPONENT: NOTICE CARD (GRID)
 * ============================================================ */
function NoticeCard({
  n, index, selected, onSelect, onEdit, onDelete, onPreview, onCopy, query,
}: {
  n: Notice; index: number; selected: boolean;
  onSelect: () => void; onEdit: () => void; onDelete: () => void;
  onPreview: () => void; onCopy: () => void; query: string;
}) {
  const cs = getCatStyle(n.category);
  const wordCount = getWordCount(n.content);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.92, transition: { duration: 0.22 } }}
      transition={{ duration: 0.4, delay: (index % 6) * 0.05, ease: EASE }}
      className={`group relative flex flex-col p-6 rounded-[2rem] border backdrop-blur-md transition-all duration-500 overflow-hidden ${
        selected
          ? "border-[var(--primary)] bg-[var(--card)]/70 shadow-xl shadow-[var(--primary)]/10"
          : n.featured
          ? "border-amber-500/40 bg-gradient-to-br from-amber-500/[0.06] to-[var(--card)]/70 shadow-lg shadow-amber-500/[0.05] hover:border-amber-500/60 hover:-translate-y-1.5"
          : "border-[var(--border)] bg-[var(--card)]/70 hover:border-[var(--primary)]/40 hover:shadow-2xl hover:shadow-black/[0.06] hover:-translate-y-1.5"
      }`}
    >
      <div className={`absolute top-0 left-0 right-0 h-px pointer-events-none ${
        n.featured
          ? "bg-gradient-to-r from-transparent via-amber-500/50 to-transparent"
          : "bg-gradient-to-r from-transparent via-white/[0.1] to-transparent"
      }`} />
      <div className={`absolute -inset-1 rounded-[2rem] bg-gradient-to-br ${cs.gradient} opacity-0 group-hover:opacity-100 blur-md transition-opacity duration-500 -z-10 pointer-events-none`} />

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

      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-4 pr-8">
        <div className="flex flex-wrap gap-2">
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-[0.14em] border ${cs.chip}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${cs.dot}`} />
            <Highlight text={n.category} query={query} />
          </span>
          {n.featured && (
            <motion.span
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 text-[10px] font-black uppercase tracking-[0.14em]"
            >
              <Star className="h-3 w-3 fill-current" strokeWidth={2.5} />
              Featured
            </motion.span>
          )}
        </div>
        <motion.div
          animate={n.featured ? { rotate: [0, 5, -5, 0] } : {}}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className={`w-10 h-10 rounded-xl text-white grid place-items-center shrink-0 shadow-lg ring-1 ring-white/20 group-hover:scale-110 transition-transform duration-300 ${
            n.featured
              ? "bg-gradient-to-br from-amber-400 to-orange-500 shadow-amber-500/30"
              : "gradient-brand shadow-brand-500/25"
          }`}
        >
          <Bell className="h-5 w-5" strokeWidth={2.5} />
        </motion.div>
      </div>

      {/* Title */}
      <h3 className="text-lg font-bold text-[var(--fg)] line-clamp-2 leading-snug tracking-tight mb-2 group-hover:text-[var(--primary)] transition-colors">
        <Highlight text={n.title} query={query} />
      </h3>

      {/* Content preview */}
      <p className="text-xs font-medium text-[var(--fg-muted)] line-clamp-3 leading-relaxed mb-4 flex-1 whitespace-pre-wrap">
        <Highlight text={n.content} query={query} />
      </p>

      {/* Footer */}
      <div className="pt-4 border-t border-[var(--border)] flex items-center justify-between gap-2 mt-auto">
        <div className="flex items-center gap-1.5 text-[10px] font-bold text-[var(--fg-muted)]">
          <CalendarDays className="h-3.5 w-3.5" strokeWidth={2.5} />
          <span title={formatDateLong(n.createdAt)}>{n.createdAt ? timeAgo(n.createdAt) : "Just now"}</span>
          <span className="w-1 h-1 rounded-full bg-[var(--border)]" />
          <FileText className="h-3 w-3" strokeWidth={2.5} />
          <span className="tabular-nums">{wordCount}w</span>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost" size="sm"
            onClick={onPreview}
            className="h-8 px-2.5 rounded-lg text-[var(--fg-muted)] hover:text-blue-600 hover:bg-blue-500/10 transition-all"
            title="Preview"
          >
            <Eye className="h-3.5 w-3.5" strokeWidth={2.5} />
          </Button>
          <Button
            variant="ghost" size="sm"
            onClick={onCopy}
            className="h-8 px-2.5 rounded-lg text-[var(--fg-muted)] hover:text-purple-600 hover:bg-purple-500/10 transition-all"
            title="Copy link"
          >
            <Copy className="h-3.5 w-3.5" strokeWidth={2.5} />
          </Button>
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
    </motion.div>
  );
}

/* ============================================================
 * SUB-COMPONENT: NOTICE ROW (LIST)
 * ============================================================ */
function NoticeRow({
  n, index, selected, onSelect, onEdit, onDelete, onPreview, onCopy, query,
}: {
  n: Notice; index: number; selected: boolean;
  onSelect: () => void; onEdit: () => void; onDelete: () => void;
  onPreview: () => void; onCopy: () => void; query: string;
}) {
  const cs = getCatStyle(n.category);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20, transition: { duration: 0.2 } }}
      transition={{ duration: 0.4, delay: (index % 8) * 0.04, ease: EASE }}
      className={`group relative overflow-hidden rounded-2xl border backdrop-blur-md p-3.5 flex items-center gap-4 transition-all duration-400 ${
        selected
          ? "border-[var(--primary)] bg-[var(--card)]/70 shadow-xl shadow-[var(--primary)]/10"
          : n.featured
          ? "bg-gradient-to-br from-amber-500/[0.06] to-[var(--card)]/70 border-amber-500/30 hover:border-amber-500/50 hover:shadow-xl"
          : "border-[var(--border)] bg-[var(--card)]/70 hover:border-[var(--primary)]/40 hover:shadow-xl hover:shadow-black/[0.05]"
      }`}
    >
      <div className={`absolute inset-y-0 left-0 w-1 bg-gradient-to-b ${n.featured ? "from-amber-400 to-orange-500" : cs.gradient.replace("to-", "to-transparent from-")} opacity-60 group-hover:opacity-100 transition-opacity`} />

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

      <div className={`w-12 h-12 rounded-xl text-white grid place-items-center shrink-0 shadow-md ring-1 ring-white/20 ${
        n.featured ? "bg-gradient-to-br from-amber-400 to-orange-500" : "gradient-brand"
      }`}>
        <Bell className="h-5 w-5" strokeWidth={2.5} />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1 flex-wrap">
          <h3 className="font-bold tracking-tight truncate group-hover:text-[var(--primary)] transition-colors">
            <Highlight text={n.title} query={query} />
          </h3>
          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-[0.14em] border ${cs.chip} whitespace-nowrap`}>
            <span className={`w-1 h-1 rounded-full ${cs.dot}`} />
            {n.category}
          </span>
          {n.featured && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 text-[9px] font-black uppercase tracking-[0.14em] whitespace-nowrap">
              <Star className="h-2.5 w-2.5 fill-current" strokeWidth={2.5} />
              Featured
            </span>
          )}
        </div>
        <p className="text-xs text-[var(--fg-muted)] font-medium truncate">
          <Highlight text={n.content} query={query} />
        </p>
        <div className="flex items-center gap-2 mt-1 text-[10px] font-bold text-[var(--fg-muted)]">
          <span className="inline-flex items-center gap-1">
            <CalendarDays className="h-2.5 w-2.5" strokeWidth={2.5} />
            {formatDate(n.createdAt)}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <Button variant="ghost" size="sm" onClick={onPreview} className="h-9 w-9 rounded-lg text-[var(--fg-muted)] hover:text-blue-600 hover:bg-blue-500/10 transition-all" title="Preview">
          <Eye className="h-4 w-4" strokeWidth={2.5} />
        </Button>
        <Button variant="ghost" size="sm" onClick={onCopy} className="h-9 w-9 rounded-lg text-[var(--fg-muted)] hover:text-purple-600 hover:bg-purple-500/10 transition-all" title="Copy link">
          <Copy className="h-4 w-4" strokeWidth={2.5} />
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
export default function AdminNotices() {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<any>(emptyForm);
  const [saving, setSaving] = useState(false);

  const [deleting, setDeleting] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Notice | null>(null);
  const [previewTarget, setPreviewTarget] = useState<Notice | null>(null);

  const [search, setSearch] = useState("");
  const [filterTab, setFilterTab] = useState<FilterTab>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [sortKey, setSortKey] = useState<SortKey>("newest");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkBusy, setBulkBusy] = useState(false);

  const searchRef = useRef<HTMLInputElement>(null);

  /* ----- Load ----- */
  const load = useCallback(async (silent = false) => {
    if (silent) setRefreshing(true);
    else setLoading(true);
    try {
      const r = await api.get<any>("/api/notices?limit=200");
      setNotices(extractArray<Notice>(r));
      if (silent) toast.success("Notices refreshed");
    } catch (e: any) {
      toast.error(e?.message || "Failed to load notices");
      if (!silent) setNotices([]);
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
    const total = notices.length;
    const featured = notices.filter((n) => n.featured).length;
    const general = notices.filter((n) => n.category === "General").length;
    const now = new Date();
    const thisMonth = notices.filter((n) => {
      if (!n.createdAt) return false;
      const d = new Date(n.createdAt);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    }).length;
    return { total, featured, general, thisMonth };
  }, [notices]);

  /* ----- Categories with counts (dynamic) ----- */
  const categoriesWithCount = useMemo(() => {
    const map = new Map<string, number>();
    notices.forEach((n) => {
      const c = n.category || "General";
      map.set(c, (map.get(c) || 0) + 1);
    });
    return map;
  }, [notices]);

  /* ----- Filtered + sorted ----- */
  const filtered = useMemo(() => {
    let list = [...notices];

    if (filterTab === "featured") list = list.filter((n) => n.featured);
    else if (filterTab === "general") list = list.filter((n) => !n.featured);

    if (categoryFilter !== "All") {
      list = list.filter((n) => (n.category || "General") === categoryFilter);
    }

    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (n) =>
          n.title?.toLowerCase().includes(q) ||
          n.category?.toLowerCase().includes(q) ||
          n.content?.toLowerCase().includes(q)
      );
    }

    switch (sortKey) {
      case "oldest":
        list.sort((a, b) => new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime());
        break;
      case "featured":
        list.sort((a, b) => {
          if (a.featured && !b.featured) return -1;
          if (!a.featured && b.featured) return 1;
          return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
        });
        break;
      case "title-asc":
        list.sort((a, b) => (a.title || "").localeCompare(b.title || ""));
        break;
      case "newest":
      default:
        list.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
    }

    return list;
  }, [notices, filterTab, categoryFilter, search, sortKey]);

  const activeFilterCount =
    (filterTab !== "all" ? 1 : 0) +
    (categoryFilter !== "All" ? 1 : 0) +
    (search ? 1 : 0);

  /* ----- Handlers ----- */
  function openAdd() {
    setForm(emptyForm);
    setEditingId(null);
    setOpen(true);
  }

  function openEdit(n: Notice) {
    setForm({
      title: n.title || "",
      content: n.content || "",
      category: n.category || "General",
      featured: !!n.featured,
    });
    setEditingId(n._id);
    setOpen(true);
  }

  function closeDialog() {
    if (saving) return;
    setOpen(false);
  }

  async function save() {
    if (!form.title.trim()) return toast.error("Title is required");
    if (!form.content.trim()) return toast.error("Content is required");

    setSaving(true);
    try {
      const payload = {
        title: form.title.trim().slice(0, MAX_TITLE),
        content: form.content.trim().slice(0, MAX_CONTENT),
        category: form.category.trim() || "General",
        featured: !!form.featured,
      };

      if (editingId) {
        await api.patch(`/api/notices/${editingId}`, payload);
        toast.success("Notice updated");
      } else {
        await api.post("/api/notices", payload);
        toast.success("Notice published");
      }

      setOpen(false);
      setForm(emptyForm);
      setEditingId(null);
      void load(true);
    } catch (e: any) {
      toast.error(e?.message || "Failed to save");
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(deleteTarget._id);
    try {
      await api.del(`/api/notices/${deleteTarget._id}`);
      setNotices((prev) => prev.filter((n) => n._id !== deleteTarget._id));
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(deleteTarget._id);
        return next;
      });
      toast.success("Notice deleted");
      setDeleteTarget(null);
    } catch (e: any) {
      toast.error(e?.message || "Failed to delete");
    } finally {
      setDeleting(null);
    }
  }

  async function copyLink(n: Notice) {
    const url = typeof window !== "undefined"
      ? `${window.location.origin}/notices/${n._id}`
      : `/notices/${n._id}`;
    const ok = await copyToClipboard(url);
    if (ok) toast.success("Notice link copied");
    else toast.error("Failed to copy link");
  }

  /* ----- Selection ----- */
  const selectedItems = useMemo(
    () => notices.filter((n) => selectedIds.has(n._id)),
    [notices, selectedIds]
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
    else setSelectedIds(new Set(filtered.map((n) => n._id)));
  }

  async function bulkDelete() {
    if (selectedItems.length === 0) return;
    if (!confirm(`Delete ${selectedItems.length} notices? This cannot be undone.`)) return;
    setBulkBusy(true);
    let count = 0;
    for (const item of selectedItems) {
      try {
        await api.del(`/api/notices/${item._id}`);
        count++;
      } catch { /* continue */ }
    }
    setNotices((prev) => prev.filter((n) => !selectedIds.has(n._id)));
    toast.success(`${count} notice${count !== 1 ? "s" : ""} deleted`);
    setSelectedIds(new Set());
    setBulkBusy(false);
  }

  /* ----- CSV ----- */
  function exportCSV() {
    if (filtered.length === 0) {
      toast.error("Nothing to export");
      return;
    }
    const headers = ["Title", "Category", "Featured", "Content", "Published"];
    const rows = filtered.map((n) => [
      n.title,
      n.category || "General",
      n.featured ? "Yes" : "No",
      n.content?.replace(/[\r\n]+/g, " ") || "",
      formatDate(n.createdAt),
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `notices-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${filtered.length} notices`);
  }

  function clearFilters() {
    setSearch("");
    setFilterTab("all");
    setCategoryFilter("All");
  }

  /* ----- Form helpers ----- */
  const titleOverLimit = form.title.length > MAX_TITLE;
  const contentOverLimit = form.content.length > MAX_CONTENT;
  const canSave =
    !!form.title.trim() &&
    !!form.content.trim() &&
    !titleOverLimit &&
    !contentOverLimit &&
    !saving;

  /* ============================================================
   * RENDER
   * ============================================================ */
  return (
    <div className="premium-page-shell relative max-w-7xl mx-auto space-y-6 pb-28 overflow-hidden">

      {/* ================= AMBIENT ================= */}
      <div className="absolute inset-0 -z-10 pointer-events-none overflow-hidden">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-brand-500/[0.05] rounded-full blur-[140px] animate-pulse" style={{ animationDuration: "8s" }} />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-500/[0.04] rounded-full blur-[140px] animate-pulse" style={{ animationDuration: "10s", animationDelay: "2s" }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-amber-500/[0.03] rounded-full blur-[120px]" />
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
              <Bell className="h-3.5 w-3.5" strokeWidth={2.5} />
              Netrokona Collectorate School · Notices Office
            </motion.div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tighter leading-[1.05]">
              Notice{" "}
              <span className="bg-gradient-to-r from-brand-500 via-blue-500 to-amber-500 bg-clip-text text-transparent">
                Board
              </span>
            </h1>
            <p className="text-sm font-medium text-[var(--fg-muted)] mt-3 max-w-2xl leading-relaxed">
              Publish important announcements, exam schedules, and urgent updates for students and parents of{" "}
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
              Create Notice
            </Button>
          </div>
        </div>
      </motion.div>

      {/* ================= STATS ================= */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
        <StatCard
          icon={Bell}
          label="Total Notices"
          value={stats.total}
          gradient="from-brand-500/20 to-brand-500/5"
          delay={0.05}
          active={filterTab === "all"}
          onClick={() => setFilterTab("all")}
        />
        <StatCard
          icon={Star}
          label="Featured"
          value={stats.featured}
          gradient="from-amber-500/20 to-amber-500/5"
          delay={0.10}
          active={filterTab === "featured"}
          onClick={() => setFilterTab("featured")}
        />
        <StatCard
          icon={Inbox}
          label="General"
          value={stats.general}
          gradient="from-emerald-500/20 to-emerald-500/5"
          delay={0.15}
          active={filterTab === "general"}
          onClick={() => setFilterTab("general")}
        />
        <StatCard
          icon={TrendingUp}
          label="This Month"
          value={stats.thisMonth}
          gradient="from-purple-500/20 to-purple-500/5"
          delay={0.20}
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
                placeholder="Search by title, content, or category... (Ctrl+K)"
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
              className="appearance-none pl-10 pr-10 h-11 min-w-[170px] rounded-xl border border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-md text-sm font-bold outline-none hover:border-[var(--primary)]/30 focus:border-[var(--primary)]/50 focus:ring-2 focus:ring-brand-500/10 transition-all duration-300 cursor-pointer"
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
            <FilterPill
              label="All"
              active={filterTab === "all"}
              onClick={() => setFilterTab("all")}
              count={stats.total}
              icon={Layers}
            />
            <FilterPill
              label="Featured"
              active={filterTab === "featured"}
              onClick={() => setFilterTab("featured")}
              dot="bg-amber-500"
              count={stats.featured}
              icon={Star}
            />
            <FilterPill
              label="General"
              active={filterTab === "general"}
              onClick={() => setFilterTab("general")}
              dot="bg-emerald-500"
              count={stats.general}
              icon={Inbox}
            />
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
              className={`relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md ${viewMode === "grid" ? "h-64" : "h-24"}`}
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
      ) : notices.length === 0 ? (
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
                <Bell className="h-9 w-9 text-[var(--fg-muted)] opacity-60" strokeWidth={2.5} />
              </div>
            </div>
            <Sparkles className="absolute -top-1 -right-2 h-5 w-5 text-brand-500 animate-pulse" />
          </motion.div>

          <h3 className="relative text-2xl font-bold mb-2 tracking-tight">No notices yet</h3>
          <p className="relative text-sm font-medium text-[var(--fg-muted)] mb-6 max-w-md mx-auto">
            Publish your first announcement to keep the Netrokona Collectorate School community informed.
          </p>
          <Button
            onClick={openAdd}
            className="relative gradient-brand text-white rounded-xl font-bold shadow-lg shadow-brand-500/25 hover:scale-[1.02] transition-transform h-11 px-6"
          >
            <Plus className="h-4 w-4 mr-2" strokeWidth={2.5} />
            Create First Notice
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
          <h3 className="text-2xl font-bold mb-2 tracking-tight">No matching notices</h3>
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
            {filtered.map((n, i) => (
              <NoticeCard
                key={n._id}
                n={n}
                index={i}
                selected={selectedIds.has(n._id)}
                onSelect={() => toggleSelect(n._id)}
                onEdit={() => openEdit(n)}
                onDelete={() => setDeleteTarget(n)}
                onPreview={() => setPreviewTarget(n)}
                onCopy={() => copyLink(n)}
                query={search}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <motion.div layout className="space-y-3">
          <AnimatePresence mode="popLayout">
            {filtered.map((n, i) => (
              <NoticeRow
                key={n._id}
                n={n}
                index={i}
                selected={selectedIds.has(n._id)}
                onSelect={() => toggleSelect(n._id)}
                onEdit={() => openEdit(n)}
                onDelete={() => setDeleteTarget(n)}
                onPreview={() => setPreviewTarget(n)}
                onCopy={() => copyLink(n)}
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

      {/* ================= ADD / EDIT DIALOG ================= */}
      <Dialog
        open={open}
        onClose={closeDialog}
        title={editingId ? "Edit Notice" : "Publish New Notice"}
        className="max-w-3xl"
      >
        <div className="space-y-5 max-h-[80vh] overflow-y-auto px-1 pb-4 scrollbar-thin">
          {/* Title */}
          <div className="space-y-2">
            <div className="flex items-center justify-between ml-1">
              <label className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)]">
                Notice Title <span className="text-red-500">*</span>
              </label>
              <span className={`text-[10px] font-bold tabular-nums ${titleOverLimit ? "text-red-500" : "text-[var(--fg-muted)]/70"}`}>
                {form.title.length} / {MAX_TITLE}
              </span>
            </div>
            <Input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value.slice(0, MAX_TITLE) })}
              disabled={saving}
              maxLength={MAX_TITLE}
              placeholder="e.g. Annual Sports Day 2026"
              className="h-14 bg-[var(--bg-soft)]/70 border-[var(--border)] focus:ring-2 focus:ring-brand-500/10 transition-all rounded-xl font-bold text-lg"
            />
          </div>

          {/* Category + Featured */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)] ml-1">
                Category
              </label>
              <div className="relative">
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  disabled={saving}
                  className="appearance-none w-full h-12 pl-4 pr-10 rounded-xl border border-[var(--border)] bg-[var(--bg-soft)]/70 text-sm font-bold outline-none hover:border-[var(--primary)]/30 focus:border-[var(--primary)]/50 focus:ring-2 focus:ring-brand-500/10 transition-all cursor-pointer"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--fg-muted)] pointer-events-none" strokeWidth={2.5} />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)] ml-1">
                Highlight
              </label>
              <button
                type="button"
                onClick={() => !saving && setForm({ ...form, featured: !form.featured })}
                className={`w-full flex items-center justify-between px-4 h-12 rounded-xl border transition-all ${
                  form.featured
                    ? "bg-amber-500/10 border-amber-500/30"
                    : "bg-[var(--bg-soft)]/70 border-[var(--border)] hover:border-[var(--primary)]/30"
                }`}
              >
                <span className={`text-xs font-bold ${form.featured ? "text-amber-600 dark:text-amber-400" : "text-[var(--fg-muted)]"}`}>
                  Feature on Homepage
                </span>
                <div className={`relative w-10 h-6 rounded-full transition-colors shrink-0 ${form.featured ? "bg-amber-500" : "bg-[var(--border)]"}`}>
                  <motion.div
                    animate={{ x: form.featured ? 20 : 2 }}
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                    className="absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-sm"
                  />
                </div>
              </button>
            </div>
          </div>

          {/* Category preview */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)] ml-1">
              Preview:
            </span>
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-[0.14em] border ${getCatStyle(form.category).chip}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${getCatStyle(form.category).dot}`} />
              {form.category}
            </span>
            {form.featured && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 text-[10px] font-black uppercase tracking-[0.14em]">
                <Star className="h-3 w-3 fill-current" strokeWidth={2.5} />
                Featured
              </span>
            )}
          </div>

          {/* Content */}
          <div className="space-y-2">
            <div className="flex items-center justify-between ml-1">
              <label className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)]">
                Notice Content <span className="text-red-500">*</span>
              </label>
              <span className={`text-[10px] font-bold tabular-nums ${contentOverLimit ? "text-red-500" : "text-[var(--fg-muted)]/70"}`}>
                {form.content.length.toLocaleString()} / {MAX_CONTENT.toLocaleString()} · {getWordCount(form.content)}w
              </span>
            </div>
            <Textarea
              rows={10}
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value.slice(0, MAX_CONTENT) })}
              disabled={saving}
              maxLength={MAX_CONTENT}
              className="min-h-[240px] p-5 rounded-xl border border-[var(--border)] bg-[var(--bg-soft)]/70 text-[15px] font-medium outline-none hover:border-[var(--primary)]/30 focus:border-[var(--primary)]/50 focus:ring-2 focus:ring-brand-500/10 transition-all resize-none leading-[1.8]"
              placeholder="Write the full notice content here. You can use line breaks..."
            />
          </div>

          {/* Footer */}
          <div className="flex gap-3 pt-4 border-t border-[var(--border)]">
            <Button
              variant="outline"
              onClick={closeDialog}
              disabled={saving}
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
                <><Check className="h-4 w-4 mr-2" strokeWidth={2.5} /> {editingId ? "Update Notice" : "Publish Notice"}</>
              )}
            </Button>
          </div>
        </div>
      </Dialog>

      {/* ================= DELETE CONFIRMATION ================= */}
      <Dialog
        open={!!deleteTarget}
        onClose={() => !deleting && setDeleteTarget(null)}
        title="Delete Notice"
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
                from the notice board.
              </p>
            </div>
          </div>

          {deleteTarget && (
            <div className="p-4 rounded-2xl bg-[var(--bg-soft)]/70 border border-[var(--border)] space-y-2 text-xs">
              <div className="flex justify-between gap-3">
                <span className="font-black uppercase tracking-[0.14em] text-[var(--fg-muted)] shrink-0">Category</span>
                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-[0.14em] border ${getCatStyle(deleteTarget.category).chip}`}>
                  <span className={`w-1 h-1 rounded-full ${getCatStyle(deleteTarget.category).dot}`} />
                  {deleteTarget.category}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="font-black uppercase tracking-[0.14em] text-[var(--fg-muted)] shrink-0">Published</span>
                <span className="font-bold tabular-nums">{formatDate(deleteTarget.createdAt)}</span>
              </div>
              {deleteTarget.featured && (
                <div className="flex justify-between items-center gap-3">
                  <span className="font-black uppercase tracking-[0.14em] text-[var(--fg-muted)] shrink-0">Highlight</span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 text-[9px] font-black uppercase tracking-[0.14em]">
                    <Star className="h-2.5 w-2.5 fill-current" strokeWidth={2.5} />
                    Featured
                  </span>
                </div>
              )}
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
        title={previewTarget?.title || "Notice Preview"}
        className="max-w-3xl"
      >
        {previewTarget && (
          <div className="space-y-5 max-h-[80vh] overflow-y-auto px-1 pb-4 scrollbar-thin">
            {/* Hero band */}
            <div className={`relative p-6 rounded-[1.5rem] border overflow-hidden ${
              previewTarget.featured
                ? "border-amber-500/30 bg-gradient-to-br from-amber-500/[0.08] to-transparent"
                : "border-[var(--border)] bg-[var(--card)]/60"
            }`}>
              <div className={`absolute top-0 left-0 right-0 h-px ${
                previewTarget.featured
                  ? "bg-gradient-to-r from-transparent via-amber-500/50 to-transparent"
                  : "bg-gradient-to-r from-transparent via-white/[0.1] to-transparent"
              }`} />

              <div className="flex items-center gap-3 flex-wrap">
                <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-[0.14em] border ${getCatStyle(previewTarget.category).chip}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${getCatStyle(previewTarget.category).dot}`} />
                  {previewTarget.category}
                </span>
                {previewTarget.featured && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 text-[10px] font-black uppercase tracking-[0.14em]">
                    <Star className="h-3 w-3 fill-current" strokeWidth={2.5} />
                    Featured
                  </span>
                )}
              </div>

              <h2 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight mt-3 mb-3">
                {previewTarget.title}
              </h2>

              <div className="flex items-center gap-3 text-xs font-bold text-[var(--fg-muted)] flex-wrap">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="h-3.5 w-3.5" strokeWidth={2.5} />
                  {formatDateLong(previewTarget.createdAt)}
                </span>
                {previewTarget.authorName && (
                  <>
                    <span className="w-1 h-1 rounded-full bg-[var(--border)]" />
                    <span className="inline-flex items-center gap-1.5">
                      <FileText className="h-3.5 w-3.5" strokeWidth={2.5} />
                      {previewTarget.authorName}
                    </span>
                  </>
                )}
                <span className="w-1 h-1 rounded-full bg-[var(--border)]" />
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <Zap className="h-3.5 w-3.5" strokeWidth={2.5} />
                  {getWordCount(previewTarget.content)} words
                </span>
              </div>
            </div>

            {/* Content */}
            <div className="relative p-6 rounded-[1.5rem] bg-[var(--bg-soft)]/60 border border-[var(--border)]">
              <p className="text-[15px] leading-[1.9] text-[var(--fg)] font-medium whitespace-pre-wrap">
                {previewTarget.content}
              </p>
            </div>

            {/* Actions */}
            <div className="flex gap-2 flex-wrap pt-2 border-t border-[var(--border)]">
              <Button
                onClick={() => { setPreviewTarget(null); openEdit(previewTarget); }}
                className="flex-1 min-w-[140px] h-11 rounded-xl gradient-brand text-white font-bold"
              >
                <Edit className="h-4 w-4 mr-2" strokeWidth={2.5} /> Edit
              </Button>
              <Button
                onClick={() => copyLink(previewTarget)}
                variant="outline"
                className="flex-1 min-w-[140px] h-11 rounded-xl font-bold text-purple-600 border-purple-500/30 hover:bg-purple-500/10"
              >
                <Copy className="h-4 w-4 mr-2" strokeWidth={2.5} /> Copy Link
              </Button>
              <Button
                onClick={() => { setPreviewTarget(null); setDeleteTarget(previewTarget); }}
                variant="outline"
                className="h-11 px-4 rounded-xl font-bold text-rose-600 border-rose-500/30 hover:bg-rose-500/10 hover:border-rose-500/50"
              >
                <Trash2 className="h-4 w-4" strokeWidth={2.5} />
              </Button>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}