"use client";

/* Aurum Prime X dashboard layer — premium navy, emerald, gold and cream design. */

import { useEffect, useState, useMemo, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { api, extractArray } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { toast } from "sonner";
import {
  Mail, Phone, Search, X, MessageSquare, User, Clock, Inbox, Sparkles,
  Quote, Check, CheckCheck, Trash2, Reply, Archive, ArchiveRestore,
  Copy, Loader2, RefreshCw, Hash, LayoutGrid, List, ChevronDown,
  AlertCircle, Star, Filter, ArrowUpDown, Calendar, Download,
  MailOpen, MailCheck, RotateCcw, Layers, InboxIcon, Send,
  MoreHorizontal, Eye, TrendingUp, Award, CircleDot, Circle,
  CheckCircle2, AlertTriangle, XCircle, ExternalLink, ChevronRight,
} from "lucide-react";

/* ============================================================
 * TYPES
 * ============================================================ */
type ContactStatus = "new" | "read" | "replied" | "archived";
type ViewMode = "grid" | "list";
type SortKey = "newest" | "oldest" | "name-asc" | "name-desc" | "status";

type ContactMessage = {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
  status?: ContactStatus;
  createdAt?: string;
  updatedAt?: string;
};

/* ============================================================
 * CONSTANTS
 * ============================================================ */
const EASE = [0.22, 1, 0.36, 1] as const;

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: "newest", label: "Newest First" },
  { key: "oldest", label: "Oldest First" },
  { key: "name-asc", label: "Name A → Z" },
  { key: "name-desc", label: "Name Z → A" },
  { key: "status", label: "By Status" },
];

const STATUS_STYLES: Record<ContactStatus, {
  chip: string; dot: string; icon: any; label: string; gradient: string;
}> = {
  new: {
    chip: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
    dot: "bg-blue-500",
    icon: CircleDot,
    label: "New",
    gradient: "from-blue-500/20 to-blue-500/5",
  },
  read: {
    chip: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
    dot: "bg-amber-500",
    icon: MailOpen,
    label: "Read",
    gradient: "from-amber-500/20 to-amber-500/5",
  },
  replied: {
    chip: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
    dot: "bg-emerald-500",
    icon: MailCheck,
    label: "Replied",
    gradient: "from-emerald-500/20 to-emerald-500/5",
  },
  archived: {
    chip: "bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20",
    dot: "bg-slate-500",
    icon: Archive,
    label: "Archived",
    gradient: "from-slate-500/20 to-slate-500/5",
  },
};

const getStatusStyle = (s?: ContactStatus) => STATUS_STYLES[s || "new"] || STATUS_STYLES.new;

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

function formatDateTime(d?: string) {
  if (!d) return "—";
  const date = new Date(d);
  if (isNaN(date.getTime())) return d;
  return date.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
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

/* Search-aware highlighting */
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
function StatusBadge({ status, size = "sm" }: { status?: ContactStatus; size?: "sm" | "md" }) {
  const s = getStatusStyle(status);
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
      {s.label}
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
      className="shrink-0 p-1.5 rounded-lg bg-[var(--bg-soft)] border border-[var(--border)] text-[var(--fg-muted)] hover:text-[var(--primary)] hover:border-[var(--primary)]/40 transition-all duration-300"
    >
      <AnimatePresence mode="wait" initial={false}>
        {copied ? (
          <motion.div key="check" initial={{ scale: 0, rotate: -180 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0 }}>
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
 * SUB-COMPONENT: MESSAGE CARD (GRID VIEW)
 * ============================================================ */
function MessageCard({
  c, index, selected, onSelect, onOpen, onDelete,
  onArchive, onUnarchive, onReply, busy, query,
}: {
  c: ContactMessage; index: number; selected: boolean;
  onSelect: () => void; onOpen: () => void; onDelete: () => void;
  onArchive: () => void; onUnarchive: () => void;
  onReply: () => void; busy: boolean; query: string;
}) {
  const s = getStatusStyle(c.status);
  const isArchived = c.status === "archived";
  const isNew = !c.status || c.status === "new";

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.25 } }}
      transition={{ duration: 0.45, delay: (index % 6) * 0.05, ease: EASE }}
      className={`group relative flex flex-col p-6 rounded-[2rem] border bg-[var(--card)]/70 backdrop-blur-md ring-1 ring-inset ring-white/[0.04] transition-all duration-500 overflow-hidden ${
        selected
          ? "border-[var(--primary)] shadow-xl shadow-[var(--primary)]/10 ring-[var(--primary)]/20"
          : isNew
          ? "border-blue-500/30 hover:border-blue-500/50 hover:shadow-2xl hover:shadow-black/[0.06] hover:-translate-y-1.5"
          : "border-[var(--border)] hover:border-[var(--primary)]/40 hover:shadow-2xl hover:shadow-black/[0.06] hover:-translate-y-1.5"
      } ${isArchived ? "opacity-75" : ""}`}
    >
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.1] to-transparent z-20 pointer-events-none" />
      <div className={`absolute -inset-1 rounded-[2rem] bg-gradient-to-br ${s.gradient} opacity-0 group-hover:opacity-100 blur-md transition-opacity duration-500 -z-10 pointer-events-none`} />

      {/* New message dot */}
      {isNew && (
        <div className="absolute top-4 right-4 z-20">
          <span className="relative flex w-2.5 h-2.5">
            <span className="absolute inline-flex w-full h-full rounded-full bg-blue-500 opacity-75 animate-ping" />
            <span className="relative inline-flex w-2.5 h-2.5 rounded-full bg-blue-500" />
          </span>
        </div>
      )}

      {/* Selection checkbox */}
      <button
        onClick={onSelect}
        className={`absolute top-4 right-12 z-30 w-6 h-6 rounded-lg border-2 grid place-items-center transition-all duration-200 ${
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
      <div className="relative flex items-center gap-4 mb-4 pr-16">
        <div className="relative shrink-0">
          <motion.div
            animate={{ scale: [1, 1.05, 1], opacity: [0.3, 0.6, 0.3] }}
            transition={{ duration: 3, repeat: Infinity }}
            className="absolute inset-0 -m-1 rounded-xl bg-indigo-500/25 blur-md"
          />
          <div className="relative w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 text-white grid place-items-center font-black text-xl shadow-lg border border-white/20 ring-1 ring-inset ring-white/20">
            <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-white/[0.2] via-transparent to-transparent pointer-events-none" />
            <span className="relative drop-shadow-md">{c.name.charAt(0).toUpperCase()}</span>
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-lg leading-tight truncate tracking-tight group-hover:text-[var(--primary)] transition-colors duration-300">
            <Highlight text={c.name} query={query} />
          </h3>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            <StatusBadge status={c.status} />
            {c.createdAt && (
              <span className="text-[10px] font-bold text-[var(--fg-muted)] inline-flex items-center gap-1 tabular-nums">
                <Clock className="h-3 w-3" strokeWidth={2.5} />
                {timeAgo(c.createdAt)}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Contact chips */}
      <div className="relative flex flex-wrap gap-2 mb-4">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-indigo-500/[0.06] text-indigo-600 dark:text-indigo-400 text-[11px] font-bold tracking-tight ring-1 ring-inset ring-indigo-500/20 max-w-full">
          <Mail className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />
          <span className="truncate"><Highlight text={c.email} query={query} /></span>
          <CopyButton value={c.email} label="Copy email" />
        </div>
        {c.phone && (
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[var(--bg-soft)]/80 text-[var(--fg-muted)] text-[11px] font-bold tracking-tight ring-1 ring-inset ring-[var(--border)]">
            <Phone className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />
            <span className="truncate tabular-nums"><Highlight text={c.phone} query={query} /></span>
            <CopyButton value={c.phone} label="Copy phone" />
          </div>
        )}
      </div>

      {/* Message box */}
      <div className="relative flex-1 p-5 rounded-[1.5rem] bg-[var(--bg-soft)]/50 border border-[var(--border)] ring-1 ring-inset ring-white/[0.02] overflow-hidden mb-4">
        <Quote className="absolute -bottom-4 -right-2 h-20 w-20 text-[var(--fg)]/[0.03] rotate-12 pointer-events-none group-hover:text-[var(--fg)]/[0.05] transition-colors duration-500" fill="currentColor" />
        <p className="relative text-[13px] leading-relaxed text-[var(--fg)] font-medium whitespace-pre-wrap italic line-clamp-6">
          "<Highlight text={c.message} query={query} />"
        </p>
      </div>

      {/* Actions */}
      <div className="relative pt-4 border-t border-[var(--border)] mt-auto space-y-2">
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={onOpen}
            className="relative flex-1 h-9 rounded-lg text-[10px] font-black uppercase tracking-[0.14em] text-blue-600 bg-blue-500/[0.04] border-blue-500/20 hover:bg-blue-500/10 hover:border-blue-500/40 transition-all duration-300 ring-1 ring-inset ring-white/[0.04] group/btn overflow-hidden"
          >
            <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover/btn:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
            <Eye className="h-3.5 w-3.5 mr-1.5" strokeWidth={2.5} /> Open
          </Button>
          <Button
            variant="outline"
            onClick={onReply}
            disabled={busy}
            className="relative flex-1 h-9 rounded-lg text-[10px] font-black uppercase tracking-[0.14em] text-emerald-600 bg-emerald-500/[0.04] border-emerald-500/20 hover:bg-emerald-500/10 hover:border-emerald-500/40 transition-all duration-300 ring-1 ring-inset ring-white/[0.04] group/btn overflow-hidden"
          >
            <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover/btn:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
            <Reply className="h-3.5 w-3.5 mr-1.5" strokeWidth={2.5} /> Reply
          </Button>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={isArchived ? onUnarchive : onArchive}
            disabled={busy}
            className="relative flex-1 h-9 rounded-lg text-[10px] font-black uppercase tracking-[0.14em] text-[var(--fg-muted)] bg-[var(--bg-soft)]/60 border-[var(--border)] hover:border-[var(--primary)]/40 hover:text-[var(--primary)] transition-all duration-300 ring-1 ring-inset ring-white/[0.04]"
          >
            {isArchived ? (
              <><ArchiveRestore className="h-3.5 w-3.5 mr-1.5" strokeWidth={2.5} /> Restore</>
            ) : (
              <><Archive className="h-3.5 w-3.5 mr-1.5" strokeWidth={2.5} /> Archive</>
            )}
          </Button>
          <Button
            variant="outline"
            onClick={onDelete}
            disabled={busy}
            className="h-9 px-3 rounded-lg text-rose-600 bg-rose-500/[0.04] border-rose-500/20 hover:bg-rose-500/10 hover:border-rose-500/40 transition-all duration-300 ring-1 ring-inset ring-white/[0.04]"
            title="Delete message"
          >
            <Trash2 className="h-3.5 w-3.5" strokeWidth={2.5} />
          </Button>
        </div>
      </div>
    </motion.div>
  );
}

/* ============================================================
 * SUB-COMPONENT: MESSAGE ROW (LIST VIEW)
 * ============================================================ */
function MessageRow({
  c, index, selected, onSelect, onOpen, onDelete,
  onArchive, onUnarchive, onReply, busy, query,
}: {
  c: ContactMessage; index: number; selected: boolean;
  onSelect: () => void; onOpen: () => void; onDelete: () => void;
  onArchive: () => void; onUnarchive: () => void;
  onReply: () => void; busy: boolean; query: string;
}) {
  const s = getStatusStyle(c.status);
  const isArchived = c.status === "archived";
  const isNew = !c.status || c.status === "new";

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20, transition: { duration: 0.2 } }}
      transition={{ duration: 0.4, delay: (index % 8) * 0.04, ease: EASE }}
      className={`group relative overflow-hidden rounded-2xl border bg-[var(--card)]/70 backdrop-blur-md p-4 flex items-center gap-4 transition-all duration-400 ${
        selected
          ? "border-[var(--primary)] shadow-xl shadow-[var(--primary)]/10"
          : isNew
          ? "border-blue-500/30 hover:border-blue-500/50 hover:shadow-xl hover:shadow-black/[0.05]"
          : "border-[var(--border)] hover:border-[var(--primary)]/40 hover:shadow-xl hover:shadow-black/[0.05]"
      } ${isArchived ? "opacity-70" : ""}`}
    >
      <div className={`absolute inset-y-0 left-0 w-1 bg-gradient-to-b ${s.gradient} opacity-60 group-hover:opacity-100 transition-opacity`} />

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

      <div className="relative w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 text-white grid place-items-center font-black text-lg shadow-md border border-white/20 shrink-0">
        {c.name.charAt(0).toUpperCase()}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1 flex-wrap">
          <h3 className="font-bold tracking-tight truncate group-hover:text-[var(--primary)] transition-colors">
            <Highlight text={c.name} query={query} />
          </h3>
          <StatusBadge status={c.status} />
          {isNew && (
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
          )}
        </div>
        <p className="text-xs text-[var(--fg-muted)] font-medium truncate">
          <Highlight text={c.email} query={query} /> · <Highlight text={c.message} query={query} />
        </p>
        <div className="flex items-center gap-2 mt-1 text-[10px] font-bold text-[var(--fg-muted)]">
          {c.createdAt && (
            <span className="inline-flex items-center gap-1">
              <Clock className="h-2.5 w-2.5" strokeWidth={2.5} />
              {timeAgo(c.createdAt)}
            </span>
          )}
          {c.phone && (
            <>
              <span className="w-1 h-1 rounded-full bg-[var(--border)]" />
              <span className="tabular-nums">{c.phone}</span>
            </>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <Button variant="ghost" size="sm" onClick={onOpen} className="h-9 w-9 rounded-lg text-[var(--fg-muted)] hover:text-blue-600 hover:bg-blue-500/10 transition-all" title="Open">
          <Eye className="h-4 w-4" strokeWidth={2.5} />
        </Button>
        <Button variant="ghost" size="sm" onClick={onReply} disabled={busy} className="h-9 w-9 rounded-lg text-[var(--fg-muted)] hover:text-emerald-600 hover:bg-emerald-500/10 transition-all" title="Reply">
          <Reply className="h-4 w-4" strokeWidth={2.5} />
        </Button>
        <Button variant="ghost" size="sm" onClick={isArchived ? onUnarchive : onArchive} disabled={busy} className="h-9 w-9 rounded-lg text-[var(--fg-muted)] hover:text-[var(--primary)] hover:bg-[var(--primary)]/10 transition-all" title={isArchived ? "Restore" : "Archive"}>
          {isArchived ? <ArchiveRestore className="h-4 w-4" strokeWidth={2.5} /> : <Archive className="h-4 w-4" strokeWidth={2.5} />}
        </Button>
        <Button variant="ghost" size="sm" onClick={onDelete} disabled={busy} className="h-9 w-9 rounded-lg text-[var(--fg-muted)] hover:text-rose-600 hover:bg-rose-500/10 transition-all" title="Delete">
          <Trash2 className="h-4 w-4" strokeWidth={2.5} />
        </Button>
      </div>
    </motion.div>
  );
}

/* ============================================================
 * MAIN COMPONENT
 * ============================================================ */
export default function AdminContacts() {
  const [items, setItems] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | ContactStatus>("all");
  const [sortKey, setSortKey] = useState<SortKey>("newest");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");

  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ContactMessage | null>(null);
  const [previewTarget, setPreviewTarget] = useState<ContactMessage | null>(null);

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkBusy, setBulkBusy] = useState(false);

  const searchRef = useRef<HTMLInputElement>(null);

  /* ----- Load ----- */
  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const r = await api.get<any>("/api/contacts?limit=100");
      const data = extractArray<ContactMessage>(r);
      setItems(data);
      if (isRefresh) toast.success("Inbox refreshed");
    } catch (e: any) {
      toast.error(e?.message || "Failed to load messages");
      if (!isRefresh) setItems([]);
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
    const total = items.length;
    const newCount = items.filter((i) => !i.status || i.status === "new").length;
    const read = items.filter((i) => i.status === "read").length;
    const replied = items.filter((i) => i.status === "replied").length;
    const archived = items.filter((i) => i.status === "archived").length;
    return { total, new: newCount, read, replied, archived };
  }, [items]);

  /* ----- Filtered + sorted ----- */
  const filtered = useMemo(() => {
    let result = [...items];

    if (filter !== "all") {
      result = result.filter((i) => (i.status || "new") === filter);
    }

    const q = search.trim().toLowerCase();
    if (q) {
      result = result.filter(
        (i) =>
          i.name?.toLowerCase().includes(q) ||
          i.email?.toLowerCase().includes(q) ||
          i.message?.toLowerCase().includes(q) ||
          i.subject?.toLowerCase().includes(q) ||
          i.phone?.includes(q)
      );
    }

    switch (sortKey) {
      case "oldest":
        result.sort((a, b) => new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime());
        break;
      case "name-asc":
        result.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
        break;
      case "name-desc":
        result.sort((a, b) => (b.name || "").localeCompare(a.name || ""));
        break;
      case "status":
        const order: Record<string, number> = { new: 0, read: 1, replied: 2, archived: 3 };
        result.sort((a, b) => (order[a.status || "new"] ?? 0) - (order[b.status || "new"] ?? 0));
        break;
      case "newest":
      default:
        result.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
    }

    return result;
  }, [items, filter, search, sortKey]);

  const activeFilterCount =
    (filter !== "all" ? 1 : 0) + (search ? 1 : 0);

  /* ----- Status update ----- */
  async function updateStatus(id: string, status: ContactStatus, silent = false) {
    setUpdatingId(id);
    try {
      await api.patch(`/api/contacts/${id}`, { status });
      setItems((prev) =>
        prev.map((i) =>
          i._id === id ? { ...i, status, updatedAt: new Date().toISOString() } : i
        )
      );
      if (!silent) toast.success(`Marked as ${status}`);
    } catch (e: any) {
      toast.error(e?.message || "Failed to update status");
    } finally {
      setUpdatingId(null);
    }
  }

  /* ----- Open message (auto-mark as read if new) ----- */
  async function openMessage(c: ContactMessage) {
    setPreviewTarget(c);
    if (!c.status || c.status === "new") {
      void updateStatus(c._id, "read", true);
    }
  }

  /* ----- Reply ----- */
  async function replyTo(c: ContactMessage) {
    const mailto = `mailto:${c.email}?subject=Re: Message from ${encodeURIComponent(c.name)}&body=${encodeURIComponent(
      `Dear ${c.name},\n\nThank you for reaching out to Netrokona Collectorate School.\n\n`
    )}`;
    if (typeof window !== "undefined") window.location.href = mailto;
    if (c.status !== "replied") {
      await updateStatus(c._id, "replied");
    }
  }

  /* ----- Archive / Unarchive ----- */
  async function toggleArchive(c: ContactMessage) {
    const next = c.status === "archived" ? "read" : "archived";
    await updateStatus(c._id, next);
  }

  /* ----- Delete ----- */
  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeletingId(deleteTarget._id);
    try {
      await api.delete(`/api/contacts/${deleteTarget._id}`);
      setItems((prev) => prev.filter((i) => i._id !== deleteTarget._id));
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(deleteTarget._id);
        return next;
      });
      toast.success("Message deleted");
      setDeleteTarget(null);
    } catch (e: any) {
      toast.error(e?.message || "Failed to delete");
    } finally {
      setDeletingId(null);
    }
  }

  /* ----- Bulk actions ----- */
  const selectedItems = useMemo(
    () => items.filter((i) => selectedIds.has(i._id)),
    [items, selectedIds]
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
    else setSelectedIds(new Set(filtered.map((i) => i._id)));
  }

  async function bulkMarkRead() {
    if (selectedItems.length === 0) return;
    setBulkBusy(true);
    let count = 0;
    for (const item of selectedItems) {
      if (item.status === "read") { count++; continue; }
      try {
        await api.patch(`/api/contacts/${item._id}`, { status: "read" });
        count++;
      } catch { /* continue */ }
    }
    setItems((prev) =>
      prev.map((i) => selectedIds.has(i._id) ? { ...i, status: "read", updatedAt: new Date().toISOString() } : i)
    );
    toast.success(`${count} message${count !== 1 ? "s" : ""} marked as read`);
    setSelectedIds(new Set());
    setBulkBusy(false);
  }

  async function bulkArchive() {
    if (selectedItems.length === 0) return;
    setBulkBusy(true);
    let count = 0;
    for (const item of selectedItems) {
      if (item.status === "archived") { count++; continue; }
      try {
        await api.patch(`/api/contacts/${item._id}`, { status: "archived" });
        count++;
      } catch { /* continue */ }
    }
    setItems((prev) =>
      prev.map((i) => selectedIds.has(i._id) ? { ...i, status: "archived", updatedAt: new Date().toISOString() } : i)
    );
    toast.success(`${count} message${count !== 1 ? "s" : ""} archived`);
    setSelectedIds(new Set());
    setBulkBusy(false);
  }

  async function bulkDelete() {
    if (selectedItems.length === 0) return;
    if (!confirm(`Delete ${selectedItems.length} messages? This cannot be undone.`)) return;
    setBulkBusy(true);
    let count = 0;
    for (const item of selectedItems) {
      try {
        await api.delete(`/api/contacts/${item._id}`);
        count++;
      } catch { /* continue */ }
    }
    setItems((prev) => prev.filter((i) => !selectedIds.has(i._id)));
    toast.success(`${count} message${count !== 1 ? "s" : ""} deleted`);
    setSelectedIds(new Set());
    setBulkBusy(false);
  }

  /* ----- CSV export ----- */
  function exportCSV() {
    if (filtered.length === 0) {
      toast.error("Nothing to export");
      return;
    }
    const headers = ["Name", "Email", "Phone", "Subject", "Message", "Status", "Received"];
    const rows = filtered.map((i) => [
      i.name, i.email, i.phone || "", i.subject || "", i.message,
      i.status || "new", formatDate(i.createdAt),
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `contacts-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${filtered.length} messages`);
  }

  function clearFilters() {
    setSearch("");
    setFilter("all");
  }

  /* ============================================================
   * RENDER
   * ============================================================ */
  return (
    <div className="premium-page-shell relative max-w-7xl mx-auto space-y-6 pb-28 overflow-hidden">

      {/* ================= AMBIENT BACKGROUND ================= */}
      <div className="absolute inset-0 -z-10 pointer-events-none overflow-hidden">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-indigo-500/[0.05] rounded-full blur-[140px] animate-pulse" style={{ animationDuration: "8s" }} />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-purple-500/[0.04] rounded-full blur-[140px] animate-pulse" style={{ animationDuration: "10s", animationDelay: "2s" }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-blue-500/[0.03] rounded-full blur-[120px]" />
      </div>

      {/* ================= HEADER ================= */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: EASE }}
        className="relative overflow-hidden rounded-[2.5rem] border border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-xl p-6 sm:p-8 shadow-2xl shadow-black/[0.04]"
      >
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent pointer-events-none" />
        <div className="absolute -top-24 -right-24 w-72 h-72 bg-indigo-500/[0.08] rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-purple-500/[0.06] rounded-full blur-3xl pointer-events-none" />

        <Sparkles className="absolute top-8 right-32 h-4 w-4 text-indigo-500/40 animate-pulse" />
        <Star className="absolute bottom-8 right-16 h-3 w-3 text-amber-500/30 animate-pulse" style={{ animationDelay: "1s" }} />

        <div className="relative flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="flex-1 min-w-0">
            <motion.div
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.15, ease: EASE }}
              className="inline-flex items-center gap-2 mb-3 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 ring-1 ring-inset ring-white/[0.04] text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-[0.2em]"
            >
              <MessageSquare className="h-3.5 w-3.5" strokeWidth={2.5} />
              Netrokona Collectorate School · Inbox
            </motion.div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tighter leading-[1.05]">
              Contact{" "}
              <span className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 bg-clip-text text-transparent">
                Messages
              </span>
            </h1>
            <p className="text-sm font-medium text-[var(--fg-muted)] mt-3 max-w-2xl leading-relaxed">
              Read, reply to, and organize inquiries from parents, students, and the community.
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
              Export
            </Button>
            <Button
              variant="outline"
              onClick={() => load(true)}
              disabled={refreshing}
              size="lg"
              className="relative h-12 px-5 rounded-xl font-bold bg-[var(--card)]/70 backdrop-blur-md border-[var(--border)] ring-1 ring-inset ring-white/[0.04] hover:border-[var(--primary)]/40 hover:bg-[var(--card)] hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 group overflow-hidden"
            >
              <span className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.1] to-transparent pointer-events-none" />
              <RefreshCw
                className={`h-4 w-4 mr-2 ${refreshing ? "animate-spin" : "group-hover:rotate-180"} transition-transform duration-700`}
                strokeWidth={2.5}
              />
              Refresh
            </Button>
          </div>
        </div>
      </motion.div>

      {/* ================= STATS ================= */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
        <StatCard
          icon={Inbox}
          label="Total Messages"
          value={stats.total}
          gradient="from-indigo-500/20 to-indigo-500/5"
          delay={0.05}
          active={filter === "all"}
          onClick={() => setFilter("all")}
        />
        <StatCard
          icon={CircleDot}
          label="New / Unread"
          value={stats.new}
          gradient="from-blue-500/20 to-blue-500/5"
          delay={0.10}
          active={filter === "new"}
          onClick={() => setFilter("new")}
        />
        <StatCard
          icon={MailCheck}
          label="Replied"
          value={stats.replied}
          gradient="from-emerald-500/20 to-emerald-500/5"
          delay={0.15}
          active={filter === "replied"}
          onClick={() => setFilter("replied")}
        />
        <StatCard
          icon={Archive}
          label="Archived"
          value={stats.archived}
          gradient="from-slate-500/20 to-slate-500/5"
          delay={0.20}
          active={filter === "archived"}
          onClick={() => setFilter("archived")}
        />
      </div>

      {/* ================= TOOLBAR ================= */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.25, ease: EASE }}
        className="relative rounded-2xl border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-xl p-4 shadow-sm space-y-4"
      >
        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          {/* Search */}
          <div className="relative flex-1 group">
            <div className="absolute inset-0 -m-1 rounded-xl bg-gradient-to-r from-indigo-500/15 via-transparent to-purple-500/15 opacity-0 group-focus-within:opacity-100 blur-md transition-opacity duration-500 pointer-events-none" />
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--fg-muted)] group-focus-within:text-indigo-500 transition-colors duration-300 z-10" strokeWidth={2.5} />
              <input
                ref={searchRef}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, email, phone, or message... (Ctrl+K)"
                className="w-full pl-11 pr-10 h-11 rounded-xl border border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-md text-sm font-medium outline-none hover:border-indigo-500/30 focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/10 transition-all duration-300"
              />
              {search && (
                <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg hover:bg-[var(--bg-soft)] transition-colors">
                  <X className="h-4 w-4 text-[var(--fg-muted)]" strokeWidth={2.5} />
                </button>
              )}
            </div>
          </div>

          {/* Sort */}
          <div className="relative">
            <ArrowUpDown className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--fg-muted)] pointer-events-none z-10" strokeWidth={2.5} />
            <select
              value={sortKey}
              onChange={(e) => setSortKey(e.target.value as SortKey)}
              className="appearance-none pl-10 pr-10 h-11 min-w-[170px] rounded-xl border border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-md text-sm font-bold outline-none hover:border-indigo-500/30 focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/10 transition-all duration-300 cursor-pointer"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.key} value={o.key}>{o.label}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--fg-muted)] pointer-events-none" strokeWidth={2.5} />
          </div>

          {/* View toggle */}
          <div className="inline-flex items-center rounded-xl border border-[var(--border)] bg-[var(--bg-soft)]/70 p-1 h-11 flex-shrink-0">
            <button
              onClick={() => setViewMode("grid")}
              className={`px-3 h-full rounded-lg transition-all duration-300 inline-flex items-center ${viewMode === "grid" ? "bg-[var(--card)] shadow-sm text-indigo-500" : "text-[var(--fg-muted)] hover:text-[var(--fg)]"}`}
              aria-label="Grid view"
            >
              <LayoutGrid className="h-4 w-4" strokeWidth={2.5} />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`px-3 h-full rounded-lg transition-all duration-300 inline-flex items-center ${viewMode === "list" ? "bg-[var(--card)] shadow-sm text-indigo-500" : "text-[var(--fg-muted)] hover:text-[var(--fg)]"}`}
              aria-label="List view"
            >
              <List className="h-4 w-4" strokeWidth={2.5} />
            </button>
          </div>
        </div>

        {/* Status pills + counts */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-thin">
            {(["all", "new", "read", "replied", "archived"] as const).map((tab) => {
              const active = filter === tab;
              const s = tab !== "all" ? STATUS_STYLES[tab] : null;
              const count = tab === "all" ? stats.total : stats[tab];
              return (
                <button
                  key={tab}
                  onClick={() => setFilter(tab)}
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
        <div className={viewMode === "grid" ? "grid md:grid-cols-2 gap-5 lg:gap-6" : "space-y-3"}>
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className={`relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md ${viewMode === "grid" ? "h-[340px]" : "h-24"}`}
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
      ) : filtered.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE }}
          className="relative py-24 text-center border-2 border-dashed border-[var(--border)] rounded-[2.5rem] bg-[var(--card)]/40 backdrop-blur-md flex flex-col items-center overflow-hidden"
        >
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-80 h-80 bg-indigo-500/[0.06] rounded-full blur-3xl pointer-events-none" />
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            className="relative mb-6"
          >
            <div className="absolute inset-0 -m-4 bg-indigo-500/10 rounded-full blur-2xl" />
            <div className="relative w-28 h-28 rounded-full bg-gradient-to-br from-indigo-500/15 to-transparent ring-1 ring-indigo-500/20 grid place-items-center">
              <div className="w-20 h-20 rounded-full bg-[var(--bg-soft)] ring-1 ring-[var(--border)] grid place-items-center">
                {items.length === 0 ? (
                  <Inbox className="h-9 w-9 text-[var(--fg-muted)] opacity-60" strokeWidth={2.5} />
                ) : (
                  <Search className="h-9 w-9 text-[var(--fg-muted)] opacity-60" strokeWidth={2.5} />
                )}
              </div>
            </div>
            <Sparkles className="absolute -top-1 -right-2 h-5 w-5 text-indigo-500 animate-pulse" />
          </motion.div>

          <h3 className="relative text-2xl font-bold mb-2 tracking-tight">
            {items.length === 0 ? "Inbox is empty" : "No matching messages"}
          </h3>
          <p className="relative text-sm font-medium text-[var(--fg-muted)] mb-6 max-w-md mx-auto">
            {items.length === 0
              ? "Messages submitted from the public contact page will appear here for review."
              : "Try clearing your search or switching filters to see more results."}
          </p>
          {activeFilterCount > 0 && (
            <Button
              variant="outline"
              onClick={clearFilters}
              className="relative h-11 px-6 rounded-xl font-bold bg-[var(--card)] hover:bg-[var(--bg-soft)] hover:-translate-y-0.5 transition-all duration-300 ring-1 ring-inset ring-white/[0.04]"
            >
              <RotateCcw className="h-4 w-4 mr-2" strokeWidth={2.5} />
              Clear Filters
            </Button>
          )}
        </motion.div>
      ) : viewMode === "grid" ? (
        <motion.div layout className="grid md:grid-cols-2 gap-5 lg:gap-6">
          <AnimatePresence mode="popLayout">
            {filtered.map((c, i) => {
              const isBusy = updatingId === c._id || deletingId === c._id;
              return (
                <MessageCard
                  key={c._id}
                  c={c}
                  index={i}
                  selected={selectedIds.has(c._id)}
                  onSelect={() => toggleSelect(c._id)}
                  onOpen={() => openMessage(c)}
                  onDelete={() => setDeleteTarget(c)}
                  onArchive={() => toggleArchive(c)}
                  onUnarchive={() => toggleArchive(c)}
                  onReply={() => replyTo(c)}
                  busy={isBusy}
                  query={search}
                />
              );
            })}
          </AnimatePresence>
        </motion.div>
      ) : (
        <motion.div layout className="space-y-3">
          <AnimatePresence mode="popLayout">
            {filtered.map((c, i) => {
              const isBusy = updatingId === c._id || deletingId === c._id;
              return (
                <MessageRow
                  key={c._id}
                  c={c}
                  index={i}
                  selected={selectedIds.has(c._id)}
                  onSelect={() => toggleSelect(c._id)}
                  onOpen={() => openMessage(c)}
                  onDelete={() => setDeleteTarget(c)}
                  onArchive={() => toggleArchive(c)}
                  onUnarchive={() => toggleArchive(c)}
                  onReply={() => replyTo(c)}
                  busy={isBusy}
                  query={search}
                />
              );
            })}
          </AnimatePresence>
        </motion.div>
      )}

      {/* ================= FLOATING BULK ACTION BAR ================= */}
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
                onClick={bulkMarkRead}
                disabled={bulkBusy}
                size="sm"
                className="h-9 rounded-lg bg-blue-500 hover:bg-blue-600 text-white font-bold shadow-lg shadow-blue-500/25"
              >
                {bulkBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <><MailOpen className="h-4 w-4 mr-1.5" strokeWidth={2.5} /> Mark Read</>}
              </Button>

              <Button
                onClick={bulkArchive}
                disabled={bulkBusy}
                size="sm"
                className="h-9 rounded-lg bg-slate-500 hover:bg-slate-600 text-white font-bold shadow-lg shadow-slate-500/25"
              >
                {bulkBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Archive className="h-4 w-4 mr-1.5" strokeWidth={2.5} /> Archive</>}
              </Button>

              <Button
                onClick={bulkDelete}
                disabled={bulkBusy}
                variant="outline"
                size="sm"
                className="h-9 rounded-lg text-rose-600 border-rose-500/30 hover:bg-rose-500/10 hover:border-rose-500/50 font-bold"
              >
                {bulkBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Trash2 className="h-4 w-4 mr-1.5" strokeWidth={2.5} /> Delete</>}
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

      {/* ================= DELETE CONFIRMATION ================= */}
      <Dialog
        open={!!deleteTarget}
        onClose={() => !deletingId && setDeleteTarget(null)}
        title="Delete Message"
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
                You are about to permanently delete the message from{" "}
                <strong className="text-[var(--fg)]">"{deleteTarget?.name}"</strong>.
              </p>
            </div>
          </div>

          {deleteTarget && (
            <div className="p-4 rounded-2xl bg-[var(--bg-soft)]/70 border border-[var(--border)] space-y-2 text-xs">
              <div className="flex justify-between gap-3">
                <span className="font-black uppercase tracking-[0.14em] text-[var(--fg-muted)] shrink-0">Email</span>
                <span className="font-bold truncate">{deleteTarget.email}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="font-black uppercase tracking-[0.14em] text-[var(--fg-muted)] shrink-0">Received</span>
                <span className="font-bold tabular-nums">{formatDate(deleteTarget.createdAt)}</span>
              </div>
              <div className="flex justify-between items-center gap-3">
                <span className="font-black uppercase tracking-[0.14em] text-[var(--fg-muted)] shrink-0">Status</span>
                <StatusBadge status={deleteTarget.status} />
              </div>
            </div>
          )}

          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              disabled={!!deletingId}
              className="flex-1 h-12 rounded-xl font-bold"
            >
              Cancel
            </Button>
            <Button
              onClick={confirmDelete}
              disabled={!!deletingId}
              className="flex-1 h-12 rounded-xl bg-red-500 hover:bg-red-600 text-white font-bold shadow-lg shadow-red-500/25 transition-all hover:scale-[1.02]"
            >
              {deletingId ? (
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
        title={previewTarget ? `Message from ${previewTarget.name}` : "Message"}
        className="max-w-3xl"
      >
        {previewTarget && (
          <div className="space-y-5 max-h-[80vh] overflow-y-auto px-1 pb-4 scrollbar-thin">
            {/* Header */}
            <div className="flex items-start gap-4">
              <div className="relative shrink-0">
                <motion.div
                  animate={{ scale: [1, 1.05, 1], opacity: [0.3, 0.6, 0.3] }}
                  transition={{ duration: 3, repeat: Infinity }}
                  className="absolute inset-0 -m-1 rounded-2xl bg-indigo-500/25 blur-md"
                />
                <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-500 text-white grid place-items-center font-black text-2xl shadow-lg border border-white/20 ring-1 ring-inset ring-white/20">
                  {previewTarget.name.charAt(0).toUpperCase()}
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-2xl font-black tracking-tight truncate">{previewTarget.name}</h2>
                <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                  <StatusBadge status={previewTarget.status} size="md" />
                  {previewTarget.createdAt && (
                    <span className="text-[10px] font-black uppercase tracking-[0.14em] text-[var(--fg-muted)] inline-flex items-center gap-1.5">
                      <Calendar className="h-3 w-3" strokeWidth={2.5} />
                      {formatDateTime(previewTarget.createdAt)}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Contact info */}
            <div className="p-4 rounded-2xl bg-[var(--bg-soft)]/60 border border-[var(--border)] space-y-2.5">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-500 ring-1 ring-inset ring-indigo-500/20 shrink-0">
                  <Mail className="h-3.5 w-3.5" strokeWidth={2.5} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[9px] font-black uppercase tracking-[0.14em] text-[var(--fg-muted)]">Email</p>
                  <div className="flex items-center gap-2">
                    <a
                      href={`mailto:${previewTarget.email}`}
                      className="text-sm font-bold truncate hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                    >
                      {previewTarget.email}
                    </a>
                    <CopyButton value={previewTarget.email} />
                  </div>
                </div>
              </div>
              {previewTarget.phone && (
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-500 ring-1 ring-inset ring-emerald-500/20 shrink-0">
                    <Phone className="h-3.5 w-3.5" strokeWidth={2.5} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[9px] font-black uppercase tracking-[0.14em] text-[var(--fg-muted)]">Phone</p>
                    <div className="flex items-center gap-2">
                      <a
                        href={`tel:${previewTarget.phone}`}
                        className="text-sm font-bold truncate hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors tabular-nums"
                      >
                        {previewTarget.phone}
                      </a>
                      <CopyButton value={previewTarget.phone} />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Message body */}
            <div className="relative p-5 rounded-2xl bg-[var(--bg-soft)]/60 border border-[var(--border)] overflow-hidden">
              <Quote className="absolute -top-2 -left-1 h-14 w-14 text-indigo-500/10 rotate-180 pointer-events-none" fill="currentColor" />
              <p className="relative text-[15px] leading-[1.85] text-[var(--fg)] font-medium whitespace-pre-wrap">
                {previewTarget.message}
              </p>
              <div className="relative mt-3 pt-3 border-t border-[var(--border)] flex items-center justify-between gap-2">
                <p className="text-[10px] font-black uppercase tracking-[0.14em] text-[var(--fg-muted)]">
                  {previewTarget.message.length} characters · {getWordCountSafe(previewTarget.message)} words
                </p>
                <CopyButton value={previewTarget.message} label="Copy message" />
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2 flex-wrap pt-2 border-t border-[var(--border)]">
              <Button
                onClick={() => replyTo(previewTarget)}
                className="flex-1 min-w-[140px] h-11 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold shadow-lg shadow-emerald-500/25 transition-all hover:scale-[1.02]"
              >
                <Reply className="h-4 w-4 mr-2" strokeWidth={2.5} /> Reply
              </Button>
              <Button
                onClick={() => { toggleArchive(previewTarget); }}
                variant="outline"
                className="flex-1 min-w-[140px] h-11 rounded-xl font-bold"
              >
                {previewTarget.status === "archived" ? (
                  <><ArchiveRestore className="h-4 w-4 mr-2" strokeWidth={2.5} /> Restore</>
                ) : (
                  <><Archive className="h-4 w-4 mr-2" strokeWidth={2.5} /> Archive</>
                )}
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

/* ============================================================
 * HELPERS (bottom, for length-ordered consts)
 * ============================================================ */
function getWordCountSafe(text?: string): number {
  if (!text) return 0;
  return text.trim().split(/\s+/).filter(Boolean).length;
}