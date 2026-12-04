"use client";

/* Aurum Prime X dashboard layer — premium navy, emerald, gold and cream design. */

import { useEffect, useState, useMemo, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { toast } from "sonner";
import {
  Check, CheckCheck, Bell, Inbox, Sparkles, Clock, ShieldCheck,
  AlertCircle, CheckCircle2, Info, Search, X, Trash2, Eye, Copy,
  Loader2, RefreshCw, LayoutGrid, List, ArrowUpDown, ChevronDown,
  Download, RotateCcw, Hash, Layers, CheckCheck as CheckCheckAlt,
  AlertTriangle, MessageSquare, XCircle, Zap, Filter, BellRing,
  BellOff, Calendar, Star, CopyCheck, FileText, ChevronRight,
} from "lucide-react";

/* ============================================================
 * TYPES
 * ============================================================ */
type NotificationType = "info" | "success" | "warning" | "error";

type NotificationDoc = {
  _id: string;
  title: string;
  message: string;
  type: NotificationType;
  read: boolean;
  readAt?: string;
  createdAt?: string;
};

type ViewMode = "grid" | "list";
type SortKey = "newest" | "oldest" | "unread";
type FilterTab = "all" | "unread" | NotificationType;

/* ============================================================
 * CONSTANTS
 * ============================================================ */
const TYPE_CONFIG: Record<NotificationType, {
  icon: any; color: string; bg: string; ring: string; chip: string;
  gradient: string; label: string; dot: string;
}> = {
  success: {
    icon: CheckCircle2, color: "text-emerald-600 dark:text-emerald-400",
    bg: "bg-emerald-500/10", ring: "ring-emerald-500/20",
    chip: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
    gradient: "from-emerald-500/20 to-emerald-500/5",
    label: "Success", dot: "bg-emerald-500",
  },
  warning: {
    icon: AlertTriangle, color: "text-amber-600 dark:text-amber-400",
    bg: "bg-amber-500/10", ring: "ring-amber-500/20",
    chip: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
    gradient: "from-amber-500/20 to-amber-500/5",
    label: "Warning", dot: "bg-amber-500",
  },
  error: {
    icon: XCircle, color: "text-red-600 dark:text-red-400",
    bg: "bg-red-500/10", ring: "ring-red-500/20",
    chip: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20",
    gradient: "from-red-500/20 to-red-500/5",
    label: "Error", dot: "bg-red-500",
  },
  info: {
    icon: Info, color: "text-blue-600 dark:text-blue-400",
    bg: "bg-blue-500/10", ring: "ring-blue-500/20",
    chip: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
    gradient: "from-blue-500/20 to-blue-500/5",
    label: "Info", dot: "bg-blue-500",
  },
};

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: "newest", label: "Newest First" },
  { key: "oldest", label: "Oldest First" },
  { key: "unread", label: "Unread First" },
];

const EASE = [0.22, 1, 0.36, 1] as const;

/* ============================================================
 * HELPERS
 * ============================================================ */
function formatDate(d?: string, withTime = false) {
  if (!d) return "—";
  const date = new Date(d);
  if (isNaN(date.getTime())) return d;
  return date.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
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

function getTypeConfig(type?: string) {
  return TYPE_CONFIG[(type as NotificationType) || "info"] || TYPE_CONFIG.info;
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
            <CopyCheck className="h-3.5 w-3.5 text-emerald-500" strokeWidth={2.5} />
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
 * SUB-COMPONENT: NOTIFICATION CARD (GRID)
 * ============================================================ */
function NotificationCard({
  n, index, selected, onSelect, onRead, onDelete, onPreview, query,
}: {
  n: NotificationDoc; index: number; selected: boolean;
  onSelect: () => void; onRead: () => void; onDelete: () => void;
  onPreview: () => void; query: string;
}) {
  const config = getTypeConfig(n.type);
  const Icon = config.icon;
  const isUnread = !n.read;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.92, transition: { duration: 0.22 } }}
      transition={{ duration: 0.4, delay: (index % 6) * 0.05, ease: EASE }}
      className={`group relative flex flex-col p-5 rounded-[1.75rem] border backdrop-blur-md ring-1 ring-inset transition-all duration-500 overflow-hidden ${
        selected
          ? "border-[var(--primary)] bg-[var(--card)]/70 shadow-xl shadow-[var(--primary)]/10 ring-[var(--primary)]/20"
          : isUnread
          ? "bg-gradient-to-br from-brand-500/[0.06] to-[var(--card)]/80 border-brand-500/30 shadow-lg shadow-brand-500/[0.04] ring-brand-500/20 hover:border-brand-500/50 hover:-translate-y-1"
          : "bg-[var(--card)]/70 border-[var(--border)] hover:border-[var(--primary)]/40 hover:shadow-lg hover:shadow-black/[0.04] ring-white/[0.04] hover:-translate-y-1"
      }`}
    >
      <div className={`absolute top-0 left-0 right-0 h-px pointer-events-none ${
        isUnread
          ? "bg-gradient-to-r from-transparent via-brand-500/50 to-transparent"
          : "bg-gradient-to-r from-transparent via-white/[0.08] to-transparent"
      }`} />
      {isUnread && (
        <div className={`absolute -inset-1 rounded-[1.75rem] bg-gradient-to-br ${config.gradient} opacity-0 group-hover:opacity-100 blur-md transition-opacity duration-500 -z-10 pointer-events-none`} />
      )}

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

      {/* Icon */}
      <div className="relative shrink-0 mb-4 pr-8">
        <div className={`relative w-12 h-12 rounded-xl grid place-items-center ring-1 ring-inset shadow-sm ${config.bg} ${config.ring} ${config.color} group-hover:scale-110 transition-transform duration-500`}>
          <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-white/[0.1] to-transparent pointer-events-none" />
          <Icon className="h-5 w-5 relative" strokeWidth={2.5} />
        </div>
        {isUnread && (
          <span className="absolute -top-1 -right-1 flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-500 opacity-75" />
            <span className="relative inline-flex rounded-full h-3 w-3 bg-brand-500 border-2 border-[var(--card)]" />
          </span>
        )}
      </div>

      {/* Type + New badges */}
      <div className="flex flex-wrap gap-1.5 mb-3">
        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-[0.14em] border ${config.chip}`}>
          <span className={`w-1 h-1 rounded-full ${config.dot}`} />
          {config.label}
        </span>
        {isUnread && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-brand-500 text-white text-[9px] font-black uppercase tracking-[0.14em] shadow-sm shadow-brand-500/20">
            <Zap className="h-2.5 w-2.5 fill-current" strokeWidth={2.5} />
            New
          </span>
        )}
      </div>

      {/* Title */}
      <h3 className={`font-bold tracking-tight line-clamp-2 mb-2 ${
        isUnread ? "text-[var(--fg)]" : "text-[var(--fg-muted)] group-hover:text-[var(--fg)] transition-colors"
      }`}>
        <Highlight text={n.title} query={query} />
      </h3>

      {/* Message */}
      <p className={`text-xs font-medium line-clamp-3 leading-relaxed mb-4 flex-1 ${
        isUnread ? "text-[var(--fg)]/90" : "text-[var(--fg-muted)]"
      }`}>
        <Highlight text={n.message} query={query} />
      </p>

      {/* Footer */}
      <div className="pt-3 border-t border-[var(--border)] flex items-center justify-between gap-2 mt-auto">
        <span
          className="text-[10px] font-black uppercase tracking-[0.14em] text-[var(--fg-muted)] inline-flex items-center gap-1.5"
          title={formatDate(n.createdAt, true)}
        >
          <Clock className="h-3 w-3" strokeWidth={2.5} />
          {timeAgo(n.createdAt)}
        </span>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost" size="sm"
            onClick={onPreview}
            className="h-8 px-2 rounded-lg text-[var(--fg-muted)] hover:text-blue-600 hover:bg-blue-500/10 transition-all"
            title="Preview"
          >
            <Eye className="h-3.5 w-3.5" strokeWidth={2.5} />
          </Button>
          {isUnread && (
            <Button
              variant="ghost" size="sm"
              onClick={onRead}
              className="h-8 px-2 rounded-lg text-[var(--fg-muted)] hover:text-emerald-600 hover:bg-emerald-500/10 transition-all"
              title="Mark as read"
            >
              <Check className="h-3.5 w-3.5" strokeWidth={3} />
            </Button>
          )}
          <Button
            variant="ghost" size="sm"
            onClick={onDelete}
            className="h-8 px-2 rounded-lg text-[var(--fg-muted)] hover:text-red-500 hover:bg-red-500/10 transition-all"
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
 * SUB-COMPONENT: NOTIFICATION ROW (LIST)
 * ============================================================ */
function NotificationRow({
  n, index, selected, onSelect, onRead, onDelete, onPreview, query,
}: {
  n: NotificationDoc; index: number; selected: boolean;
  onSelect: () => void; onRead: () => void; onDelete: () => void;
  onPreview: () => void; query: string;
}) {
  const config = getTypeConfig(n.type);
  const Icon = config.icon;
  const isUnread = !n.read;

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
          : isUnread
          ? "bg-gradient-to-r from-brand-500/[0.06] to-[var(--card)]/70 border-brand-500/30 hover:border-brand-500/50 hover:shadow-xl"
          : "border-[var(--border)] bg-[var(--card)]/70 hover:border-[var(--primary)]/40 hover:shadow-xl hover:shadow-black/[0.05]"
      }`}
    >
      <div className={`absolute inset-y-0 left-0 w-1 ${isUnread ? "bg-gradient-to-b from-brand-500 to-blue-500" : config.gradient.replace("from-", "from-").replace("to-", "to-transparent from-")} opacity-60 group-hover:opacity-100 transition-opacity`} />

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

      <div className={`relative shrink-0 w-11 h-11 rounded-xl grid place-items-center ring-1 ring-inset ${config.bg} ${config.ring} ${config.color}`}>
        <Icon className="h-5 w-5" strokeWidth={2.5} />
        {isUnread && (
          <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-500 opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-brand-500 border-2 border-[var(--card)]" />
          </span>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1 flex-wrap">
          <h3 className={`font-bold tracking-tight truncate ${
            isUnread ? "text-[var(--fg)]" : "text-[var(--fg-muted)] group-hover:text-[var(--fg)] transition-colors"
          }`}>
            <Highlight text={n.title} query={query} />
          </h3>
          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-[0.14em] border ${config.chip} whitespace-nowrap`}>
            <span className={`w-1 h-1 rounded-full ${config.dot}`} />
            {config.label}
          </span>
          {isUnread && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-brand-500 text-white text-[9px] font-black uppercase tracking-[0.14em]">
              New
            </span>
          )}
        </div>
        <p className={`text-xs font-medium truncate ${isUnread ? "text-[var(--fg)]/80" : "text-[var(--fg-muted)]"}`}>
          <Highlight text={n.message} query={query} />
        </p>
        <div className="flex items-center gap-2 mt-1 text-[10px] font-bold text-[var(--fg-muted)]">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-2.5 w-2.5" strokeWidth={2.5} />
            {timeAgo(n.createdAt)}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <Button variant="ghost" size="sm" onClick={onPreview} className="h-9 w-9 rounded-lg text-[var(--fg-muted)] hover:text-blue-600 hover:bg-blue-500/10 transition-all" title="Preview">
          <Eye className="h-4 w-4" strokeWidth={2.5} />
        </Button>
        {isUnread && (
          <Button variant="ghost" size="sm" onClick={onRead} className="h-9 w-9 rounded-lg text-[var(--fg-muted)] hover:text-emerald-600 hover:bg-emerald-500/10 transition-all" title="Mark as read">
            <Check className="h-4 w-4" strokeWidth={3} />
          </Button>
        )}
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
export default function AdminNotifications() {
  const [items, setItems] = useState<NotificationDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [search, setSearch] = useState("");
  const [filterTab, setFilterTab] = useState<FilterTab>("all");
  const [sortKey, setSortKey] = useState<SortKey>("newest");
  const [viewMode, setViewMode] = useState<ViewMode>("list");

  const [markingAll, setMarkingAll] = useState(false);
  const [markingId, setMarkingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<NotificationDoc | null>(null);
  const [previewTarget, setPreviewTarget] = useState<NotificationDoc | null>(null);

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkBusy, setBulkBusy] = useState(false);

  const searchRef = useRef<HTMLInputElement>(null);

  /* ----- Load ----- */
  const load = useCallback(async (silent = false) => {
    if (silent) setRefreshing(true);
    else setLoading(true);
    try {
      const r = await api.get<any>("/api/notifications?limit=100");
      let data: NotificationDoc[] = [];
      if (r?.success && r?.data) {
        data = Array.isArray(r.data) ? r.data : (r.data.data || []);
      } else if (Array.isArray(r)) {
        data = r;
      }
      setItems(data);
      if (silent) toast.success("Notifications refreshed");
    } catch (e: any) {
      toast.error(e?.message || "Failed to load notifications");
      if (!silent) setItems([]);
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
    const unread = items.filter((i) => !i.read).length;
    const alerts = items.filter((i) => i.type === "error" || i.type === "warning").length;
    const success = items.filter((i) => i.type === "success").length;
    return { total, unread, alerts, success };
  }, [items]);

  /* ----- Filtered + sorted ----- */
  const filtered = useMemo(() => {
    let list = [...items];

    if (filterTab === "unread") list = list.filter((i) => !i.read);
    else if (filterTab !== "all") list = list.filter((i) => i.type === filterTab);

    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (i) =>
          i.title?.toLowerCase().includes(q) ||
          i.message?.toLowerCase().includes(q) ||
          i.type?.toLowerCase().includes(q)
      );
    }

    switch (sortKey) {
      case "oldest":
        list.sort((a, b) => new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime());
        break;
      case "unread":
        list.sort((a, b) => {
          if (!a.read && b.read) return -1;
          if (a.read && !b.read) return 1;
          return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
        });
        break;
      case "newest":
      default:
        list.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
    }

    return list;
  }, [items, filterTab, search, sortKey]);

  const activeFilterCount =
    (filterTab !== "all" ? 1 : 0) + (search ? 1 : 0);

  /* ----- Mark one read ----- */
  async function markRead(id: string) {
    setMarkingId(id);
    // Optimistic
    setItems((prev) => prev.map((i) => i._id === id ? { ...i, read: true, readAt: new Date().toISOString() } : i));
    try {
      await api.patch(`/api/notifications/${id}/read`);
      toast.success("Marked as read");
    } catch (e: any) {
      // Revert
      setItems((prev) => prev.map((i) => i._id === id ? { ...i, read: false } : i));
      toast.error(e?.message || "Failed to mark as read");
    } finally {
      setMarkingId(null);
    }
  }

  /* ----- Mark all read ----- */
  async function markAll() {
    if (stats.unread === 0) {
      toast.info("All notifications are already read");
      return;
    }
    setMarkingAll(true);
    const snapshot = items;
    setItems((prev) => prev.map((i) => ({ ...i, read: true, readAt: new Date().toISOString() })));
    try {
      await api.post("/api/notifications/read-all");
      toast.success("All marked as read");
    } catch (e: any) {
      setItems(snapshot);
      toast.error(e?.message || "Failed to mark all as read");
    } finally {
      setMarkingAll(false);
    }
  }

  /* ----- Delete one ----- */
  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeletingId(deleteTarget._id);
    const snapshot = items;
    setItems((prev) => prev.filter((i) => i._id !== deleteTarget._id));
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.delete(deleteTarget._id);
      return next;
    });
    try {
      await api.del(`/api/notifications/${deleteTarget._id}`);
      toast.success("Notification deleted");
      setDeleteTarget(null);
    } catch (e: any) {
      setItems(snapshot);
      toast.error(e?.message || "Failed to delete — endpoint may not exist");
    } finally {
      setDeletingId(null);
    }
  }

  /* ----- Selection ----- */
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

  /* ----- Bulk mark read ----- */
  async function bulkMarkRead() {
    if (selectedItems.length === 0) return;
    setBulkBusy(true);
    let count = 0;
    for (const item of selectedItems) {
      if (item.read) { count++; continue; }
      try {
        await api.patch(`/api/notifications/${item._id}/read`);
        count++;
      } catch { /* continue */ }
    }
    setItems((prev) =>
      prev.map((i) => selectedIds.has(i._id) ? { ...i, read: true, readAt: new Date().toISOString() } : i)
    );
    toast.success(`${count} marked as read`);
    setSelectedIds(new Set());
    setBulkBusy(false);
  }

  /* ----- Bulk delete ----- */
  async function bulkDelete() {
    if (selectedItems.length === 0) return;
    if (!confirm(`Delete ${selectedItems.length} notifications? This cannot be undone.`)) return;
    setBulkBusy(true);
    const snapshot = items;
    let successCount = 0;
    for (const item of selectedItems) {
      try {
        await api.del(`/api/notifications/${item._id}`);
        successCount++;
      } catch { /* continue */ }
    }
    if (successCount > 0) {
      setItems((prev) => prev.filter((i) => !selectedIds.has(i._id)));
      toast.success(`${successCount} deleted`);
    } else {
      setItems(snapshot);
      toast.error("Delete failed — endpoint may not exist");
    }
    setSelectedIds(new Set());
    setBulkBusy(false);
  }

  /* ----- CSV export ----- */
  function exportCSV() {
    if (filtered.length === 0) {
      toast.error("Nothing to export");
      return;
    }
    const headers = ["Title", "Message", "Type", "Read", "Created"];
    const rows = filtered.map((n) => [
      n.title,
      n.message?.replace(/[\r\n]+/g, " ") || "",
      n.type,
      n.read ? "Yes" : "No",
      formatDate(n.createdAt, true),
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `notifications-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${filtered.length} notifications`);
  }

  function clearFilters() {
    setSearch("");
    setFilterTab("all");
  }

  /* ============================================================
   * RENDER
   * ============================================================ */
  return (
    <div className="premium-page-shell relative max-w-7xl mx-auto space-y-6 pb-28 overflow-hidden">

      {/* ================= AMBIENT ================= */}
      <div className="absolute inset-0 -z-10 pointer-events-none overflow-hidden">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-brand-500/[0.05] rounded-full blur-[140px] animate-pulse" style={{ animationDuration: "8s" }} />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-500/[0.04] rounded-full blur-[140px] animate-pulse" style={{ animationDuration: "10s", animationDelay: "2s" }} />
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
        <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-blue-500/[0.06] rounded-full blur-3xl pointer-events-none" />

        <Sparkles className="absolute top-8 right-32 h-4 w-4 text-brand-500/40 animate-pulse" />
        <BellRing className="absolute bottom-8 right-16 h-3 w-3 text-amber-500/30 animate-pulse" style={{ animationDelay: "1s" }} />

        <div className="relative flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
          <div className="flex-1 min-w-0">
            <motion.div
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.15, ease: EASE }}
              className="inline-flex items-center gap-2 mb-3 px-3.5 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/20 ring-1 ring-inset ring-white/[0.04] text-[10px] font-black text-brand-500 uppercase tracking-[0.2em]"
            >
              <Bell className="h-3.5 w-3.5" strokeWidth={2.5} />
              Netrokona Collectorate School · Inbox
            </motion.div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tighter leading-[1.05]">
              Notifi
              <span className="bg-gradient-to-r from-brand-500 via-blue-500 to-emerald-500 bg-clip-text text-transparent">
                cations
              </span>
            </h1>
            <p className="text-sm font-medium text-[var(--fg-muted)] mt-3 max-w-2xl leading-relaxed">
              Stay up to date with the latest system alerts and platform activity at{" "}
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
              Export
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
              variant="outline"
              onClick={markAll}
              disabled={markingAll || stats.unread === 0}
              size="lg"
              className="relative h-12 px-5 rounded-xl font-bold bg-[var(--card)]/70 backdrop-blur-md border-[var(--border)] ring-1 ring-inset ring-white/[0.04] hover:border-emerald-500/40 hover:bg-emerald-500/5 hover:text-emerald-600 hover:-translate-y-0.5 transition-all duration-300 group overflow-hidden disabled:opacity-50"
            >
              {markingAll ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <CheckCheck className="h-4 w-4 mr-2" strokeWidth={2.5} />
              )}
              Mark All Read
            </Button>
          </div>
        </div>
      </motion.div>

      {/* ================= STATS ================= */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
        <StatCard
          icon={Inbox}
          label="Total"
          value={stats.total}
          gradient="from-brand-500/20 to-brand-500/5"
          delay={0.05}
          active={filterTab === "all"}
          onClick={() => setFilterTab("all")}
        />
        <StatCard
          icon={Bell}
          label="Unread"
          value={stats.unread}
          gradient="from-blue-500/20 to-blue-500/5"
          delay={0.10}
          active={filterTab === "unread"}
          onClick={() => setFilterTab("unread")}
        />
        <StatCard
          icon={AlertTriangle}
          label="Alerts"
          value={stats.alerts}
          gradient="from-red-500/20 to-red-500/5"
          delay={0.15}
          active={filterTab === "error"}
          onClick={() => setFilterTab("error")}
        />
        <StatCard
          icon={CheckCircle2}
          label="Success"
          value={stats.success}
          gradient="from-emerald-500/20 to-emerald-500/5"
          delay={0.20}
          active={filterTab === "success"}
          onClick={() => setFilterTab("success")}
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
          <div className="relative flex-1 group">
            <div className="absolute inset-0 -m-1 rounded-xl bg-gradient-to-r from-brand-500/15 via-transparent to-blue-500/15 opacity-0 group-focus-within:opacity-100 blur-md transition-opacity duration-500 pointer-events-none" />
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--fg-muted)] group-focus-within:text-[var(--primary)] transition-colors duration-300 z-10" strokeWidth={2.5} />
              <input
                ref={searchRef}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search notifications by title, message, or type... (Ctrl+K)"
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
              onClick={() => setViewMode("list")}
              className={`px-3 h-full rounded-lg transition-all duration-300 inline-flex items-center ${viewMode === "list" ? "bg-[var(--card)] shadow-sm text-[var(--primary)]" : "text-[var(--fg-muted)] hover:text-[var(--fg)]"}`}
              aria-label="List view"
            >
              <List className="h-4 w-4" strokeWidth={2.5} />
            </button>
            <button
              onClick={() => setViewMode("grid")}
              className={`px-3 h-full rounded-lg transition-all duration-300 inline-flex items-center ${viewMode === "grid" ? "bg-[var(--card)] shadow-sm text-[var(--primary)]" : "text-[var(--fg-muted)] hover:text-[var(--fg)]"}`}
              aria-label="Grid view"
            >
              <LayoutGrid className="h-4 w-4" strokeWidth={2.5} />
            </button>
          </div>
        </div>

        {/* Filter pills */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-thin">
            <button
              onClick={() => setFilterTab("all")}
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[11px] font-bold tracking-tight whitespace-nowrap transition-all duration-300 border ${
                filterTab === "all"
                  ? "bg-[var(--primary)] text-white border-[var(--primary)] shadow-lg shadow-[var(--primary)]/25 scale-[1.03]"
                  : "bg-[var(--card)]/60 text-[var(--fg-muted)] border-[var(--border)] hover:border-[var(--primary)]/40 hover:text-[var(--primary)] hover:-translate-y-0.5"
              }`}
            >
              <Layers className="h-3 w-3" strokeWidth={2.5} />
              All
              <span className={`text-[9px] font-black tabular-nums px-1.5 py-0.5 rounded-md ${filterTab === "all" ? "bg-white/20" : "bg-[var(--bg-soft)]"}`}>
                {stats.total}
              </span>
              {filterTab === "all" && <Check className="h-3 w-3" strokeWidth={3} />}
            </button>

            <button
              onClick={() => setFilterTab("unread")}
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[11px] font-bold tracking-tight whitespace-nowrap transition-all duration-300 border ${
                filterTab === "unread"
                  ? "bg-[var(--primary)] text-white border-[var(--primary)] shadow-lg shadow-[var(--primary)]/25 scale-[1.03]"
                  : "bg-[var(--card)]/60 text-[var(--fg-muted)] border-[var(--border)] hover:border-blue-500/40 hover:text-blue-600 hover:-translate-y-0.5"
              }`}
            >
              <BellRing className="h-3 w-3" strokeWidth={2.5} />
              Unread
              <span className={`text-[9px] font-black tabular-nums px-1.5 py-0.5 rounded-md ${filterTab === "unread" ? "bg-white/20" : "bg-[var(--bg-soft)]"}`}>
                {stats.unread}
              </span>
            </button>

            {(["info", "success", "warning", "error"] as const).map((type) => {
              const c = TYPE_CONFIG[type];
              const Icon = c.icon;
              const count = items.filter((i) => i.type === type).length;
              const active = filterTab === type;
              return (
                <button
                  key={type}
                  onClick={() => setFilterTab(type)}
                  className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[11px] font-bold tracking-tight whitespace-nowrap transition-all duration-300 border ${
                    active
                      ? "bg-[var(--primary)] text-white border-[var(--primary)] shadow-lg shadow-[var(--primary)]/25 scale-[1.03]"
                      : "bg-[var(--card)]/60 text-[var(--fg-muted)] border-[var(--border)] hover:border-[var(--primary)]/40 hover:text-[var(--primary)] hover:-translate-y-0.5"
                  }`}
                >
                  <Icon className="h-3 w-3" strokeWidth={2.5} />
                  <span className="capitalize">{c.label}</span>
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
        <div className={viewMode === "grid" ? "grid sm:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6" : "space-y-3"}>
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className={`relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md ${viewMode === "grid" ? "h-56" : "h-24"}`}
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
      ) : items.length === 0 ? (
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
                <Inbox className="h-9 w-9 text-[var(--fg-muted)] opacity-60" strokeWidth={2.5} />
              </div>
            </div>
            <Sparkles className="absolute -top-1 -right-2 h-5 w-5 text-brand-500 animate-pulse" />
          </motion.div>

          <h3 className="relative text-2xl font-bold mb-2 tracking-tight">You're all caught up!</h3>
          <p className="relative text-sm font-medium text-[var(--fg-muted)] mb-6 max-w-md mx-auto">
            There are no notifications yet. We'll let you know when something happens.
          </p>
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
          <h3 className="text-2xl font-bold mb-2 tracking-tight">No matching notifications</h3>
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
        <motion.div layout className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">
          <AnimatePresence mode="popLayout">
            {filtered.map((n, i) => (
              <NotificationCard
                key={n._id}
                n={n}
                index={i}
                selected={selectedIds.has(n._id)}
                onSelect={() => toggleSelect(n._id)}
                onRead={() => markRead(n._id)}
                onDelete={() => setDeleteTarget(n)}
                onPreview={() => setPreviewTarget(n)}
                query={search}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <motion.div layout className="space-y-3">
          <AnimatePresence mode="popLayout">
            {filtered.map((n, i) => (
              <NotificationRow
                key={n._id}
                n={n}
                index={i}
                selected={selectedIds.has(n._id)}
                onSelect={() => toggleSelect(n._id)}
                onRead={() => markRead(n._id)}
                onDelete={() => setDeleteTarget(n)}
                onPreview={() => setPreviewTarget(n)}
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
                onClick={bulkMarkRead}
                disabled={bulkBusy}
                size="sm"
                className="h-9 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white font-bold shadow-lg shadow-emerald-500/25"
              >
                {bulkBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Check className="h-4 w-4 mr-1.5" strokeWidth={3} /> Mark Read</>}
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
        title="Delete Notification"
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
                <strong className="text-[var(--fg)]">"{deleteTarget?.title}"</strong>.
              </p>
            </div>
          </div>

          {deleteTarget && (
            <div className="p-4 rounded-2xl bg-[var(--bg-soft)]/70 border border-[var(--border)] space-y-2 text-xs">
              <div className="flex justify-between gap-3">
                <span className="font-black uppercase tracking-[0.14em] text-[var(--fg-muted)] shrink-0">Type</span>
                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-[0.14em] border ${getTypeConfig(deleteTarget.type).chip}`}>
                  <span className={`w-1 h-1 rounded-full ${getTypeConfig(deleteTarget.type).dot}`} />
                  {getTypeConfig(deleteTarget.type).label}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="font-black uppercase tracking-[0.14em] text-[var(--fg-muted)] shrink-0">Status</span>
                <span className="font-bold">{deleteTarget.read ? "Read" : "Unread"}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="font-black uppercase tracking-[0.14em] text-[var(--fg-muted)] shrink-0">Received</span>
                <span className="font-bold tabular-nums">{formatDate(deleteTarget.createdAt)}</span>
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
        title={previewTarget?.title || "Notification"}
        className="max-w-2xl"
      >
        {previewTarget && (
          <div className="space-y-5 max-h-[80vh] overflow-y-auto px-1 pb-4 scrollbar-thin">
            {/* Hero band */}
            <div className={`relative p-6 rounded-[1.5rem] border overflow-hidden ${
              !previewTarget.read
                ? "border-brand-500/30 bg-gradient-to-br from-brand-500/[0.08] to-transparent"
                : "border-[var(--border)] bg-[var(--card)]/60"
            }`}>
              <div className={`absolute top-0 left-0 right-0 h-px ${
                !previewTarget.read
                  ? "bg-gradient-to-r from-transparent via-brand-500/50 to-transparent"
                  : "bg-gradient-to-r from-transparent via-white/[0.1] to-transparent"
              }`} />

              <div className="flex items-center gap-3 flex-wrap mb-4">
                <div className={`shrink-0 p-2.5 rounded-xl ring-1 ring-inset shadow-sm ${
                  getTypeConfig(previewTarget.type).bg
                } ${getTypeConfig(previewTarget.type).ring} ${getTypeConfig(previewTarget.type).color}`}>
                  {(() => {
                    const Icon = getTypeConfig(previewTarget.type).icon;
                    return <Icon className="h-5 w-5" strokeWidth={2.5} />;
                  })()}
                </div>
                <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-[0.14em] border ${getTypeConfig(previewTarget.type).chip}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${getTypeConfig(previewTarget.type).dot}`} />
                  {getTypeConfig(previewTarget.type).label}
                </span>
                {!previewTarget.read && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-brand-500 text-white text-[10px] font-black uppercase tracking-[0.14em] shadow-sm">
                    <Zap className="h-3 w-3 fill-current" strokeWidth={2.5} />
                    New
                  </span>
                )}
              </div>

              <h2 className="text-2xl font-black tracking-tight leading-tight mb-3">
                {previewTarget.title}
              </h2>

              <div className="flex items-center gap-3 text-xs font-bold text-[var(--fg-muted)] flex-wrap">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" strokeWidth={2.5} />
                  {formatDate(previewTarget.createdAt, true)}
                </span>
                {previewTarget.readAt && (
                  <>
                    <span className="w-1 h-1 rounded-full bg-[var(--border)]" />
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={2.5} />
                      Read {timeAgo(previewTarget.readAt)}
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Message body */}
            <div className="relative p-6 rounded-[1.5rem] bg-[var(--bg-soft)]/60 border border-[var(--border)]">
              <p className="text-[15px] leading-[1.85] text-[var(--fg)] font-medium whitespace-pre-wrap">
                {previewTarget.message}
              </p>
              <div className="mt-3 pt-3 border-t border-[var(--border)] flex items-center justify-between gap-2">
                <p className="text-[10px] font-black uppercase tracking-[0.14em] text-[var(--fg-muted)]">
                  {previewTarget.message?.length || 0} characters
                </p>
                <CopyButton value={previewTarget.message} label="Copy message" />
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2 flex-wrap pt-2 border-t border-[var(--border)]">
              {!previewTarget.read && (
                <Button
                  onClick={() => {
                    markRead(previewTarget._id);
                    setPreviewTarget({ ...previewTarget, read: true });
                  }}
                  className="flex-1 min-w-[140px] h-11 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold shadow-lg shadow-emerald-500/25"
                >
                  <Check className="h-4 w-4 mr-2" strokeWidth={3} /> Mark Read
                </Button>
              )}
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