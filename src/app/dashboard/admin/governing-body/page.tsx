"use client";

/* Aurum Prime X dashboard layer — premium navy, emerald, gold and cream design. */

import { useEffect, useState, useRef, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { api, extractArray } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import {
  ShieldCheck, Plus, Search, X, Crown, Users, MessageSquare, Quote,
  Sparkles, Edit, Trash2, ImagePlus, Loader2, Upload, Star, Eye,
  Copy, CheckCheck, Hash, LayoutGrid, List, ArrowUpDown, ChevronDown,
  Download, RefreshCw, RotateCcw, AlertCircle, Check, Layers,
  Calendar, Clock, ExternalLink, Award, TrendingUp, UserCheck,
  Building2, Briefcase, Flag, CircleDot, Info, BadgeCheck, UserRound,
  Shield, ChevronRight, Mail, Phone,
} from "lucide-react";

/* ============================================================
 * TYPES
 * ============================================================ */
type Member = {
  _id: string;
  name: string;
  position: string;
  image?: string | null;
  isChairman?: boolean;
  message?: string;
  phone?: string;
  email?: string;
  order?: number;
  createdAt?: string;
  updatedAt?: string;
};

type ViewMode = "grid" | "list";
type SortKey = "chairman" | "name-asc" | "name-desc" | "newest" | "oldest";
type FilterTab = "all" | "chairman" | "members";

/* ============================================================
 * CONSTANTS
 * ============================================================ */
const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: "chairman", label: "Chairman First" },
  { key: "name-asc", label: "Name A → Z" },
  { key: "name-desc", label: "Name Z → A" },
  { key: "newest", label: "Newest First" },
  { key: "oldest", label: "Oldest First" },
];

const EASE = [0.22, 1, 0.36, 1] as const;
const FALLBACK_AVATAR = "https://i.ibb.co.com/DBVgsGm/LOGO-2.jpg";
const MAX_NAME = 100;
const MAX_POSITION = 100;
const MAX_MESSAGE = 5000;
const MAX_PHONE = 40;
const MAX_EMAIL = 160;

const emptyForm = {
  name: "",
  position: "",
  image: "",
  isChairman: false,
  message: "",
  phone: "",
  email: "",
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

function getInitials(name?: string): string {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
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
  icon: Icon, label, value, gradient, delay = 0,
}: {
  icon: any; label: string; value: number; gradient: string; delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, delay, ease: EASE }}
      className="group relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-xl p-5 shadow-sm hover:shadow-lg hover:border-[var(--primary)]/30 transition-all duration-500 ring-1 ring-inset ring-white/[0.04]"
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
    </motion.div>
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
 * SUB-COMPONENT: MEMBER CARD (GRID)
 * ============================================================ */
function MemberCard({
  m, index, selected, onSelect, onEdit, onDelete, onPreview, query,
}: {
  m: Member; index: number; selected: boolean;
  onSelect: () => void; onEdit: () => void; onDelete: () => void;
  onPreview: () => void; query: string;
}) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
      transition={{ duration: 0.45, delay: (index % 6) * 0.05, ease: EASE }}
      className={`group relative flex flex-col p-5 rounded-[2rem] border transition-all duration-500 backdrop-blur-md overflow-hidden ${
        selected
          ? "border-[var(--primary)] shadow-xl shadow-[var(--primary)]/10"
          : m.isChairman
          ? "bg-gradient-to-br from-amber-500/[0.08] to-transparent border-amber-500/40 shadow-xl shadow-amber-500/[0.05] hover:border-amber-500/60 hover:-translate-y-1.5"
          : "bg-[var(--card)]/70 border-[var(--border)] hover:border-[var(--primary)]/40 hover:shadow-xl hover:shadow-black/[0.04] hover:-translate-y-1.5"
      }`}
    >
      {/* Top hairline */}
      <div className={`absolute top-0 left-0 right-0 h-px pointer-events-none ${
        m.isChairman
          ? "bg-gradient-to-r from-transparent via-amber-500/50 to-transparent"
          : "bg-gradient-to-r from-transparent via-white/[0.08] to-transparent"
      }`} />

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

      <div className="flex items-start gap-4 pr-8">
        {/* Avatar */}
        <div className={`relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden shrink-0 ring-1 ring-inset shadow-lg ${
          m.isChairman
            ? "ring-amber-500/50 shadow-amber-500/20"
            : "ring-[var(--border)] shadow-black/[0.05]"
        }`}>
          <img
            src={m.image || FALLBACK_AVATAR}
            alt={m.name}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            loading="lazy"
          />
          {m.isChairman && (
            <motion.div
              animate={{ rotate: [0, 5, -5, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -top-1 -right-1 bg-gradient-to-br from-amber-400 to-orange-500 text-white p-1.5 rounded-bl-xl shadow-lg border border-white/20"
            >
              <Crown className="h-3.5 w-3.5" strokeWidth={2.5} />
            </motion.div>
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0 pt-1">
          <h3 className="text-lg font-bold truncate tracking-tight group-hover:text-[var(--primary)] transition-colors">
            <Highlight text={m.name} query={query} />
          </h3>
          <p className={`text-[11px] font-black uppercase tracking-[0.14em] truncate mt-1 inline-flex items-center gap-1.5 ${
            m.isChairman ? "text-amber-500" : "text-[var(--fg-muted)]"
          }`}>
            {m.isChairman ? <Crown className="h-3 w-3" strokeWidth={2.5} /> : <Briefcase className="h-3 w-3" strokeWidth={2.5} />}
            <Highlight text={m.position} query={query} />
          </p>
        </div>
      </div>

      {(m.phone || m.email) && (
        <div className="mt-4 space-y-1.5 text-xs font-bold text-[var(--fg-muted)]">
          {m.phone && <p className="flex items-center gap-2 break-all"><Phone className="h-3.5 w-3.5 shrink-0 text-emerald-500" /><Highlight text={m.phone} query={query} /></p>}
          {m.email && <p className="flex items-center gap-2 break-all"><Mail className="h-3.5 w-3.5 shrink-0 text-amber-500" /><Highlight text={m.email} query={query} /></p>}
        </div>
      )}

      {/* Message preview */}
      {m.message && (
        <div className="mt-4 pt-4 border-t border-[var(--border)]/50 relative">
          <Quote className="absolute top-4 right-0 h-6 w-6 text-[var(--fg)]/[0.05] rotate-180 pointer-events-none" fill="currentColor" />
          <p className="text-xs text-[var(--fg-muted)] line-clamp-2 italic leading-relaxed pr-8">
            "<Highlight text={m.message} query={query} />"
          </p>
        </div>
      )}

      {/* Actions */}
      <div className="flex justify-between items-center gap-2 mt-4 pt-3 border-t border-[var(--border)]/50">
        <span className="text-[9px] font-black uppercase tracking-[0.14em] text-[var(--fg-muted)]/70 inline-flex items-center gap-1">
          <Calendar className="h-2.5 w-2.5" strokeWidth={2.5} />
          {m.createdAt ? formatDate(m.createdAt) : "—"}
        </span>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost" size="sm"
            onClick={onPreview}
            className="h-8 w-8 p-0 rounded-lg text-[var(--fg-muted)] hover:text-blue-600 hover:bg-blue-500/10 transition-all opacity-50 group-hover:opacity-100"
            title="Preview"
          >
            <Eye className="h-3.5 w-3.5" strokeWidth={2.5} />
          </Button>
          <Button
            variant="ghost" size="sm"
            onClick={onEdit}
            className="h-8 w-8 p-0 rounded-lg text-[var(--fg-muted)] hover:text-[var(--primary)] hover:bg-[var(--primary)]/10 transition-all opacity-50 group-hover:opacity-100"
            title="Edit"
          >
            <Edit className="h-3.5 w-3.5" strokeWidth={2.5} />
          </Button>
          <Button
            variant="ghost" size="sm"
            onClick={onDelete}
            className="h-8 w-8 p-0 rounded-lg text-[var(--fg-muted)] hover:text-red-500 hover:bg-red-500/10 transition-all opacity-50 group-hover:opacity-100"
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
 * SUB-COMPONENT: MEMBER ROW (LIST)
 * ============================================================ */
function MemberRow({
  m, index, selected, onSelect, onEdit, onDelete, onPreview, query,
}: {
  m: Member; index: number; selected: boolean;
  onSelect: () => void; onEdit: () => void; onDelete: () => void;
  onPreview: () => void; query: string;
}) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20, transition: { duration: 0.2 } }}
      transition={{ duration: 0.4, delay: (index % 8) * 0.04, ease: EASE }}
      className={`group relative overflow-hidden rounded-2xl border backdrop-blur-md p-3.5 flex items-center gap-4 transition-all duration-400 ${
        selected
          ? "border-[var(--primary)] shadow-xl shadow-[var(--primary)]/10 bg-[var(--card)]/70"
          : m.isChairman
          ? "bg-gradient-to-br from-amber-500/[0.06] to-[var(--card)]/70 border-amber-500/30 hover:border-amber-500/50 hover:shadow-xl hover:shadow-amber-500/5"
          : "border-[var(--border)] bg-[var(--card)]/70 hover:border-[var(--primary)]/40 hover:shadow-xl hover:shadow-black/[0.05]"
      }`}
    >
      <div className={`absolute inset-y-0 left-0 w-1 ${m.isChairman ? "bg-gradient-to-b from-amber-400 to-orange-500" : "bg-gradient-to-b from-[var(--primary)] to-emerald-500"} opacity-60 group-hover:opacity-100 transition-opacity`} />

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

      <div className={`relative w-14 h-14 rounded-xl overflow-hidden shrink-0 ring-1 ring-inset ${
        m.isChairman ? "ring-amber-500/40 shadow-md shadow-amber-500/10" : "ring-[var(--border)]"
      }`}>
        <img
          src={m.image || FALLBACK_AVATAR}
          alt={m.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
          loading="lazy"
        />
        {m.isChairman && (
          <div className="absolute -top-1 -right-1 bg-gradient-to-br from-amber-400 to-orange-500 text-white p-1 rounded-bl-lg shadow border border-white/20">
            <Crown className="h-2.5 w-2.5" strokeWidth={3} />
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1 flex-wrap">
          <h3 className="font-bold tracking-tight truncate group-hover:text-[var(--primary)] transition-colors">
            <Highlight text={m.name} query={query} />
          </h3>
          {m.isChairman && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 text-[9px] font-black uppercase tracking-[0.14em] whitespace-nowrap">
              <Crown className="h-2.5 w-2.5" strokeWidth={3} />
              Chairman
            </span>
          )}
        </div>
        <p className="text-xs font-bold text-[var(--fg-muted)] truncate">
          <Highlight text={m.position} query={query} />
        </p>
        {(m.phone || m.email) && (
          <p className="text-[11px] text-[var(--fg-muted)] font-bold truncate mt-1">
            {[m.phone, m.email].filter(Boolean).join(" · ")}
          </p>
        )}
        {m.message && (
          <p className="text-[11px] text-[var(--fg-muted)]/80 font-medium truncate mt-1 italic">
            "<Highlight text={m.message} query={query} />"
          </p>
        )}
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
export default function AdminGoverningBody() {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<any>(emptyForm);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [deleting, setDeleting] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Member | null>(null);
  const [previewTarget, setPreviewTarget] = useState<Member | null>(null);

  const [search, setSearch] = useState("");
  const [filterTab, setFilterTab] = useState<FilterTab>("all");
  const [sortKey, setSortKey] = useState<SortKey>("chairman");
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
      const r = await api.get<any>("/api/governing-body");
      setMembers(extractArray<Member>(r));
      if (silent) toast.success("Members refreshed");
    } catch (e: any) {
      toast.error(e?.message || "Failed to load members");
      if (!silent) setMembers([]);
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
    const total = members.length;
    const chairman = members.filter((m) => m.isChairman).length;
    const withMessages = members.filter((m) => !!m.message?.trim()).length;
    const withPhotos = members.filter((m) => !!m.image).length;
    return { total, chairman, withMessages, withPhotos };
  }, [members]);

  /* ----- Filtered + sorted ----- */
  const filtered = useMemo(() => {
    let list = [...members];

    if (filterTab === "chairman") list = list.filter((m) => m.isChairman);
    else if (filterTab === "members") list = list.filter((m) => !m.isChairman);

    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (m) =>
          m.name?.toLowerCase().includes(q) ||
          m.position?.toLowerCase().includes(q) ||
          m.message?.toLowerCase().includes(q) ||
          m.phone?.toLowerCase().includes(q) ||
          m.email?.toLowerCase().includes(q)
      );
    }

    switch (sortKey) {
      case "name-asc":
        list.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
        break;
      case "name-desc":
        list.sort((a, b) => (b.name || "").localeCompare(a.name || ""));
        break;
      case "newest":
        list.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
        break;
      case "oldest":
        list.sort((a, b) => new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime());
        break;
      case "chairman":
      default:
        list.sort((a, b) => {
          if (a.isChairman && !b.isChairman) return -1;
          if (!a.isChairman && b.isChairman) return 1;
          return (a.name || "").localeCompare(b.name || "");
        });
    }

    return list;
  }, [members, filterTab, search, sortKey]);

  const activeFilterCount =
    (filterTab !== "all" ? 1 : 0) + (search ? 1 : 0);

  /* ----- Handlers ----- */
  function openAdd() {
    setForm(emptyForm);
    setEditingId(null);
    setOpen(true);
  }

  function openEdit(m: Member) {
    setForm({
      name: m.name || "",
      position: m.position || "",
      image: m.image || "",
      isChairman: !!m.isChairman,
      message: m.message || "",
      phone: m.phone || "",
      email: m.email || "",
    });
    setEditingId(m._id);
    setOpen(true);
  }

  function closeDialog() {
    if (saving || uploading) return;
    setOpen(false);
  }

  async function handleFileUpload(file: File) {
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose a JPG, PNG, or WebP image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be 5 MB or smaller.");
      return;
    }

    const tempUrl = URL.createObjectURL(file);
    const prevImage = form.image;
    setForm((f: any) => ({ ...f, image: tempUrl }));
    setUploading(true);

    try {
      const r = await api.upload(file);
      const url = (r as any)?.url || (r as any)?.data?.url || (r as any)?.data;
      if (url) {
        setForm((f: any) => ({ ...f, image: url }));
        toast.success("Photo uploaded");
      } else {
        setForm((f: any) => ({ ...f, image: prevImage }));
        toast.error("Upload failed: no URL returned");
      }
    } catch (e: any) {
      setForm((f: any) => ({ ...f, image: prevImage }));
      toast.error(e?.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function save() {
    if (!form.name.trim()) return toast.error("Name is required");
    if (!form.position.trim()) return toast.error("Position is required");
    if (form.email?.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) return toast.error("Enter a valid email address");

    setSaving(true);
    try {
      const payload = {
        name: form.name.trim().slice(0, MAX_NAME),
        position: form.position.trim().slice(0, MAX_POSITION),
        image: form.image || null,
        isChairman: !!form.isChairman,
        message: form.message?.trim().slice(0, MAX_MESSAGE) || "",
        phone: form.phone?.trim().slice(0, MAX_PHONE) || "",
        email: form.email?.trim().toLowerCase().slice(0, MAX_EMAIL) || "",
      };

      if (editingId) {
        await api.patch(`/api/governing-body/${editingId}`, payload);
        toast.success("Member updated");
      } else {
        await api.post("/api/governing-body", payload);
        toast.success("Member added");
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
      await api.del(`/api/governing-body/${deleteTarget._id}`);
      setMembers((prev) => prev.filter((m) => m._id !== deleteTarget._id));
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(deleteTarget._id);
        return next;
      });
      toast.success("Member removed");
      setDeleteTarget(null);
    } catch (e: any) {
      toast.error(e?.message || "Failed to delete");
    } finally {
      setDeleting(null);
    }
  }

  /* ----- Selection ----- */
  const selectedItems = useMemo(
    () => members.filter((m) => selectedIds.has(m._id)),
    [members, selectedIds]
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
    else setSelectedIds(new Set(filtered.map((m) => m._id)));
  }

  async function bulkDelete() {
    if (selectedItems.length === 0) return;
    if (!confirm(`Remove ${selectedItems.length} members? This cannot be undone.`)) return;
    setBulkBusy(true);
    let count = 0;
    for (const item of selectedItems) {
      try {
        await api.del(`/api/governing-body/${item._id}`);
        count++;
      } catch { /* continue */ }
    }
    setMembers((prev) => prev.filter((m) => !selectedIds.has(m._id)));
    toast.success(`${count} member${count !== 1 ? "s" : ""} removed`);
    setSelectedIds(new Set());
    setBulkBusy(false);
  }

  /* ----- CSV ----- */
  function exportCSV() {
    if (filtered.length === 0) {
      toast.error("Nothing to export");
      return;
    }
    const headers = ["Name", "Position", "Chairman", "Phone", "Email", "Message", "Photo URL", "Added"];
    const rows = filtered.map((m) => [
      m.name,
      m.position,
      m.isChairman ? "Yes" : "No",
      m.phone || "",
      m.email || "",
      m.message || "",
      m.image || "",
      formatDate(m.createdAt),
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `governing-body-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${filtered.length} members`);
  }

  function clearFilters() {
    setSearch("");
    setFilterTab("all");
  }

  const canSave =
    !!form.name.trim() &&
    !!form.position.trim() &&
    !uploading &&
    !saving;

  /* ============================================================
   * RENDER
   * ============================================================ */
  return (
    <div className="premium-page-shell relative max-w-7xl mx-auto space-y-6 pb-28 overflow-hidden">

      {/* ================= AMBIENT ================= */}
      <div className="absolute inset-0 -z-10 pointer-events-none overflow-hidden">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-amber-500/[0.05] rounded-full blur-[140px] animate-pulse" style={{ animationDuration: "8s" }} />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-brand-500/[0.04] rounded-full blur-[140px] animate-pulse" style={{ animationDuration: "10s", animationDelay: "2s" }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-purple-500/[0.03] rounded-full blur-[120px]" />
      </div>

      {/* ================= HEADER ================= */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: EASE }}
        className="relative overflow-hidden rounded-[2.5rem] border border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-xl p-6 sm:p-8 shadow-2xl shadow-black/[0.04]"
      >
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-amber-500/50 to-transparent pointer-events-none" />
        <div className="absolute -top-24 -right-24 w-72 h-72 bg-amber-500/[0.08] rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-brand-500/[0.06] rounded-full blur-3xl pointer-events-none" />

        <Sparkles className="absolute top-8 right-32 h-4 w-4 text-amber-500/40 animate-pulse" />
        <Star className="absolute bottom-8 right-16 h-3 w-3 text-amber-500/30 animate-pulse" style={{ animationDelay: "1s" }} />

        <div className="relative flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
          <div className="flex-1 min-w-0">
            <motion.div
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.15, ease: EASE }}
              className="inline-flex items-center gap-2 mb-3 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 ring-1 ring-inset ring-white/[0.04] text-[10px] font-black text-amber-600 uppercase tracking-[0.2em]"
            >
              <ShieldCheck className="h-3.5 w-3.5" strokeWidth={2.5} />
              Netrokona Collectorate School · Leadership Board
            </motion.div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tighter leading-[1.05]">
              Governing{" "}
              <span className="bg-gradient-to-r from-amber-500 via-orange-500 to-brand-500 bg-clip-text text-transparent">
                Body
              </span>
            </h1>
            <p className="text-sm font-medium text-[var(--fg-muted)] mt-3 max-w-2xl leading-relaxed">
              Manage the governing board of{" "}
              <strong className="text-[var(--fg)]">Netrokona Collectorate School</strong> — appointments, positions, and official messages.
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
              Add Member
            </Button>
          </div>
        </div>
      </motion.div>

      {/* ================= STATS ================= */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
        <StatCard icon={Users} label="Total Members" value={stats.total} gradient="from-brand-500/20 to-brand-500/5" delay={0.05} />
        <StatCard icon={Crown} label="Chairman" value={stats.chairman} gradient="from-amber-500/20 to-amber-500/5" delay={0.10} />
        <StatCard icon={MessageSquare} label="With Messages" value={stats.withMessages} gradient="from-emerald-500/20 to-emerald-500/5" delay={0.15} />
        <StatCard icon={BadgeCheck} label="With Photos" value={stats.withPhotos} gradient="from-purple-500/20 to-purple-500/5" delay={0.20} />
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
            <div className="absolute inset-0 -m-1 rounded-xl bg-gradient-to-r from-brand-500/15 via-transparent to-amber-500/15 opacity-0 group-focus-within:opacity-100 blur-md transition-opacity duration-500 pointer-events-none" />
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--fg-muted)] group-focus-within:text-[var(--primary)] transition-colors duration-300 z-10" strokeWidth={2.5} />
              <input
                ref={searchRef}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, position, phone, email, or message... (Ctrl+K)"
                className="w-full pl-11 pr-10 h-11 rounded-xl border border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-md text-sm font-medium outline-none hover:border-[var(--primary)]/30 focus:border-[var(--primary)]/50 focus:ring-2 focus:ring-brand-500/10 transition-all duration-300"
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
              className="appearance-none pl-10 pr-10 h-11 min-w-[170px] rounded-xl border border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-md text-sm font-bold outline-none hover:border-[var(--primary)]/30 focus:border-[var(--primary)]/50 focus:ring-2 focus:ring-brand-500/10 transition-all duration-300 cursor-pointer"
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

        {/* Filter pills + counts */}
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
              onClick={() => setFilterTab("chairman")}
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[11px] font-bold tracking-tight whitespace-nowrap transition-all duration-300 border ${
                filterTab === "chairman"
                  ? "bg-[var(--primary)] text-white border-[var(--primary)] shadow-lg shadow-[var(--primary)]/25 scale-[1.03]"
                  : "bg-[var(--card)]/60 text-[var(--fg-muted)] border-[var(--border)] hover:border-amber-500/40 hover:text-amber-600 hover:-translate-y-0.5"
              }`}
            >
              <Crown className="h-3 w-3" strokeWidth={2.5} />
              Chairman
              <span className={`text-[9px] font-black tabular-nums px-1.5 py-0.5 rounded-md ${filterTab === "chairman" ? "bg-white/20" : "bg-[var(--bg-soft)]"}`}>
                {stats.chairman}
              </span>
            </button>

            <button
              onClick={() => setFilterTab("members")}
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[11px] font-bold tracking-tight whitespace-nowrap transition-all duration-300 border ${
                filterTab === "members"
                  ? "bg-[var(--primary)] text-white border-[var(--primary)] shadow-lg shadow-[var(--primary)]/25 scale-[1.03]"
                  : "bg-[var(--card)]/60 text-[var(--fg-muted)] border-[var(--border)] hover:border-[var(--primary)]/40 hover:text-[var(--primary)] hover:-translate-y-0.5"
              }`}
            >
              <Users className="h-3 w-3" strokeWidth={2.5} />
              Members
              <span className={`text-[9px] font-black tabular-nums px-1.5 py-0.5 rounded-md ${filterTab === "members" ? "bg-white/20" : "bg-[var(--bg-soft)]"}`}>
                {stats.total - stats.chairman}
              </span>
            </button>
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
      ) : members.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE }}
          className="relative py-24 text-center border-2 border-dashed border-[var(--border)] rounded-[2.5rem] bg-[var(--card)]/40 backdrop-blur-md flex flex-col items-center overflow-hidden"
        >
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-80 h-80 bg-amber-500/[0.06] rounded-full blur-3xl pointer-events-none" />
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            className="relative mb-6"
          >
            <div className="absolute inset-0 -m-4 bg-amber-500/10 rounded-full blur-2xl" />
            <div className="relative w-28 h-28 rounded-full bg-gradient-to-br from-amber-500/15 to-transparent ring-1 ring-amber-500/20 grid place-items-center">
              <div className="w-20 h-20 rounded-full bg-[var(--bg-soft)] ring-1 ring-[var(--border)] grid place-items-center">
                <Users className="h-9 w-9 text-[var(--fg-muted)] opacity-60" strokeWidth={2.5} />
              </div>
            </div>
            <Sparkles className="absolute -top-1 -right-2 h-5 w-5 text-amber-500 animate-pulse" />
          </motion.div>

          <h3 className="relative text-2xl font-bold mb-2 tracking-tight">No members yet</h3>
          <p className="relative text-sm font-medium text-[var(--fg-muted)] mb-6 max-w-md mx-auto">
            Add the first governing body member to get started. You can appoint a chairman and add messages.
          </p>
          <Button
            onClick={openAdd}
            className="relative gradient-brand text-white rounded-xl font-bold shadow-lg shadow-brand-500/25 hover:scale-[1.02] transition-transform h-11 px-6"
          >
            <Plus className="h-4 w-4 mr-2" strokeWidth={2.5} />
            Add First Member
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
            className="mx-auto w-20 h-20 rounded-2xl bg-amber-500/10 ring-1 ring-amber-500/20 grid place-items-center mb-5"
          >
            <Search className="h-9 w-9 text-amber-500" strokeWidth={1.75} />
          </motion.div>
          <h3 className="text-2xl font-bold mb-2 tracking-tight">No matching members</h3>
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
            {filtered.map((m, i) => (
              <MemberCard
                key={m._id}
                m={m}
                index={i}
                selected={selectedIds.has(m._id)}
                onSelect={() => toggleSelect(m._id)}
                onEdit={() => openEdit(m)}
                onDelete={() => setDeleteTarget(m)}
                onPreview={() => setPreviewTarget(m)}
                query={search}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <motion.div layout className="space-y-3">
          <AnimatePresence mode="popLayout">
            {filtered.map((m, i) => (
              <MemberRow
                key={m._id}
                m={m}
                index={i}
                selected={selectedIds.has(m._id)}
                onSelect={() => toggleSelect(m._id)}
                onEdit={() => openEdit(m)}
                onDelete={() => setDeleteTarget(m)}
                onPreview={() => setPreviewTarget(m)}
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
        title={editingId ? "Edit Governing Body Member" : "Add Governing Body Member"}
        className="max-w-2xl"
      >
        <div className="space-y-5 px-1 pb-4 scrollbar-thin">
          {/* Name + Position */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between ml-1">
                <label className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)]">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <span className={`text-[10px] font-bold tabular-nums ${form.name.length > MAX_NAME ? "text-red-500" : "text-[var(--fg-muted)]/70"}`}>
                  {form.name.length} / {MAX_NAME}
                </span>
              </div>
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value.slice(0, MAX_NAME) })}
                disabled={uploading || saving}
                maxLength={MAX_NAME}
                placeholder="e.g. Md. Abdul Karim"
                className="h-12 bg-[var(--bg-soft)]/70 border-[var(--border)] focus:ring-2 focus:ring-brand-500/10 transition-all rounded-xl font-bold"
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between ml-1">
                <label className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)]">
                  Position <span className="text-red-500">*</span>
                </label>
                <span className={`text-[10px] font-bold tabular-nums ${form.position.length > MAX_POSITION ? "text-red-500" : "text-[var(--fg-muted)]/70"}`}>
                  {form.position.length} / {MAX_POSITION}
                </span>
              </div>
              <Input
                value={form.position}
                onChange={(e) => setForm({ ...form, position: e.target.value.slice(0, MAX_POSITION) })}
                disabled={uploading || saving}
                maxLength={MAX_POSITION}
                placeholder="e.g. President"
                className="h-12 bg-[var(--bg-soft)]/70 border-[var(--border)] focus:ring-2 focus:ring-brand-500/10 transition-all rounded-xl font-bold"
              />
            </div>
          </div>

          {/* Phone + Email */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)] ml-1 flex items-center gap-1.5">
                <Phone className="h-3 w-3" strokeWidth={2.5} /> Phone
              </label>
              <Input
                value={form.phone || ""}
                onChange={(e) => setForm({ ...form, phone: e.target.value.slice(0, MAX_PHONE) })}
                disabled={uploading || saving}
                maxLength={MAX_PHONE}
                placeholder="e.g. 02998827219"
                className="h-12 bg-[var(--bg-soft)]/70 border-[var(--border)] focus:ring-2 focus:ring-brand-500/10 transition-all rounded-xl font-bold"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)] ml-1 flex items-center gap-1.5">
                <Mail className="h-3 w-3" strokeWidth={2.5} /> Email
              </label>
              <Input
                type="email"
                value={form.email || ""}
                onChange={(e) => setForm({ ...form, email: e.target.value.slice(0, MAX_EMAIL) })}
                disabled={uploading || saving}
                maxLength={MAX_EMAIL}
                placeholder="e.g. name@example.com"
                className="h-12 bg-[var(--bg-soft)]/70 border-[var(--border)] focus:ring-2 focus:ring-brand-500/10 transition-all rounded-xl font-bold"
              />
            </div>
          </div>

          {/* Chairman toggle */}
          <button
            type="button"
            onClick={() => !saving && !uploading && setForm({ ...form, isChairman: !form.isChairman })}
            className={`relative w-full flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all duration-300 overflow-hidden text-left ${
              form.isChairman
                ? "border-amber-500/50 bg-amber-500/[0.08] ring-1 ring-amber-500/20"
                : "border-[var(--border)] bg-[var(--bg-soft)]/50 hover:border-[var(--primary)]/30"
            }`}
          >
            <div className="flex items-center gap-3 relative z-10">
              <div className={`p-2 rounded-lg transition-colors ${
                form.isChairman
                  ? "bg-amber-500 text-white shadow-lg shadow-amber-500/30"
                  : "bg-[var(--border)] text-[var(--fg-muted)]"
              }`}>
                <Crown className="h-5 w-5" strokeWidth={2.5} />
              </div>
              <div>
                <p className="font-bold text-sm tracking-tight">Appoint as Chairman</p>
                <p className="text-[10px] text-[var(--fg-muted)] font-medium mt-0.5">
                  Only one chairman allowed. Message appears on homepage.
                </p>
              </div>
            </div>
            <div className={`relative w-11 h-6 rounded-full transition-colors shrink-0 ${form.isChairman ? "bg-amber-500" : "bg-[var(--border)]"}`}>
              <motion.div
                animate={{ x: form.isChairman ? 22 : 2 }}
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
                className="absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-sm"
              />
            </div>
          </button>

          {/* Message */}
          <div className="space-y-2">
            <div className="flex items-center justify-between ml-1">
              <label className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)] flex items-center gap-1.5">
                <MessageSquare className="h-3 w-3" strokeWidth={2.5} />
                Official Message
              </label>
              <span className={`text-[10px] font-bold tabular-nums ${form.message.length > MAX_MESSAGE ? "text-red-500" : "text-[var(--fg-muted)]/70"}`}>
                {form.message.length} / {MAX_MESSAGE}
              </span>
            </div>
            <textarea
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value.slice(0, MAX_MESSAGE) })}
              disabled={uploading || saving}
              maxLength={MAX_MESSAGE}
              rows={5}
              placeholder="Enter the official message for the website..."
              className="w-full p-4 rounded-xl border border-[var(--border)] bg-[var(--bg-soft)]/70 text-sm font-medium outline-none hover:border-[var(--primary)]/30 focus:border-[var(--primary)]/50 focus:ring-2 focus:ring-brand-500/10 transition-all resize-none leading-relaxed"
            />
          </div>

          {/* Photo */}
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)] ml-1">
              Profile Photo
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
                <div className="relative aspect-square max-h-[280px] mx-auto group">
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
                  className="w-full aspect-square max-h-[280px] flex flex-col items-center justify-center gap-3 text-[var(--fg-muted)] hover:text-[var(--primary)] transition-colors"
                >
                  {uploading ? (
                    <Loader2 className="h-8 w-8 animate-spin text-[var(--primary)]" />
                  ) : (
                    <>
                      <div className="p-3 rounded-2xl bg-[var(--primary)]/10">
                        <ImagePlus className="h-7 w-7" strokeWidth={1.5} />
                      </div>
                      <div className="text-center">
                        <p className="text-sm font-bold tracking-tight">Drop photo or click to browse</p>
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
                <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Saving…</>
              ) : (
                <><Check className="h-4 w-4 mr-2" strokeWidth={2.5} /> {editingId ? "Update Member" : "Save Member"}</>
              )}
            </Button>
          </div>
        </div>
      </Dialog>

      {/* ================= DELETE CONFIRMATION ================= */}
      <Dialog
        open={!!deleteTarget}
        onClose={() => !deleting && setDeleteTarget(null)}
        title="Remove Member"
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
                You are about to remove{" "}
                <strong className="text-[var(--fg)]">"{deleteTarget?.name}"</strong>{" "}
                from the governing body.
              </p>
            </div>
          </div>

          {deleteTarget && (
            <div className="p-4 rounded-2xl bg-[var(--bg-soft)]/70 border border-[var(--border)] flex items-center gap-3">
              <div className={`w-12 h-12 rounded-xl overflow-hidden shrink-0 ring-1 ring-inset ${
                deleteTarget.isChairman ? "ring-amber-500/40" : "ring-[var(--border)]"
              }`}>
                <img
                  src={deleteTarget.image || FALLBACK_AVATAR}
                  alt={deleteTarget.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold truncate">{deleteTarget.name}</p>
                <p className={`text-[10px] font-black uppercase tracking-[0.14em] truncate ${
                  deleteTarget.isChairman ? "text-amber-500" : "text-[var(--fg-muted)]"
                }`}>
                  {deleteTarget.position}
                </p>
              </div>
              {deleteTarget.isChairman && (
                <div className="shrink-0 p-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20">
                  <Crown className="h-4 w-4 text-amber-500" strokeWidth={2.5} />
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
                <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Removing…</>
              ) : (
                <><Trash2 className="h-4 w-4 mr-2" strokeWidth={2.5} /> Remove</>
              )}
            </Button>
          </div>
        </div>
      </Dialog>

      {/* ================= PREVIEW MODAL ================= */}
      <Dialog
        open={!!previewTarget}
        onClose={() => setPreviewTarget(null)}
        title={previewTarget?.name || "Member Preview"}
        className="max-w-2xl"
      >
        {previewTarget && (
          <div className="space-y-5 px-1 pb-4 scrollbar-thin">
            {/* Hero */}
            <div className={`relative p-6 rounded-[1.5rem] border overflow-hidden ${
              previewTarget.isChairman
                ? "border-amber-500/30 bg-gradient-to-br from-amber-500/[0.08] to-transparent"
                : "border-[var(--border)] bg-[var(--card)]/60"
            }`}>
              <div className={`absolute top-0 left-0 right-0 h-px ${
                previewTarget.isChairman
                  ? "bg-gradient-to-r from-transparent via-amber-500/50 to-transparent"
                  : "bg-gradient-to-r from-transparent via-white/[0.1] to-transparent"
              }`} />

              <div className="flex items-center gap-5">
                <div className={`relative w-20 h-20 rounded-2xl overflow-hidden shrink-0 ring-1 ring-inset ${
                  previewTarget.isChairman
                    ? "ring-amber-500/50 shadow-lg shadow-amber-500/20"
                    : "ring-[var(--border)] shadow-lg"
                }`}>
                  <img
                    src={previewTarget.image || FALLBACK_AVATAR}
                    alt={previewTarget.name}
                    className="w-full h-full object-cover"
                  />
                  {previewTarget.isChairman && (
                    <div className="absolute -top-1 -right-1 bg-gradient-to-br from-amber-400 to-orange-500 text-white p-1.5 rounded-bl-lg shadow border border-white/20">
                      <Crown className="h-3.5 w-3.5" strokeWidth={2.5} />
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <h2 className="text-2xl font-black tracking-tight truncate">{previewTarget.name}</h2>
                  <p className={`text-[11px] font-black uppercase tracking-[0.16em] mt-1 inline-flex items-center gap-1.5 ${
                    previewTarget.isChairman ? "text-amber-500" : "text-[var(--fg-muted)]"
                  }`}>
                    {previewTarget.isChairman ? <Crown className="h-3 w-3" strokeWidth={2.5} /> : <Briefcase className="h-3 w-3" strokeWidth={2.5} />}
                    {previewTarget.position}
                  </p>
                  {previewTarget.isChairman && (
                    <span className="inline-flex items-center gap-1 mt-2 px-2.5 py-1 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 text-[9px] font-black uppercase tracking-[0.14em]">
                      <Award className="h-2.5 w-2.5" strokeWidth={3} />
                      Chairman
                    </span>
                  )}
                </div>
              </div>
            </div>

            {(previewTarget.phone || previewTarget.email) && (
              <div className="grid sm:grid-cols-2 gap-3 text-sm font-bold">
                {previewTarget.phone && (
                  <a href={`tel:${previewTarget.phone}`} className="flex items-center gap-2.5 break-all rounded-2xl border border-[var(--border)] bg-[var(--bg-soft)]/60 p-4 hover:text-emerald-600">
                    <Phone className="h-4 w-4 shrink-0 text-emerald-500" /> {previewTarget.phone}
                  </a>
                )}
                {previewTarget.email && (
                  <a href={`mailto:${previewTarget.email}`} className="flex items-center gap-2.5 break-all rounded-2xl border border-[var(--border)] bg-[var(--bg-soft)]/60 p-4 hover:text-amber-600">
                    <Mail className="h-4 w-4 shrink-0 text-amber-500" /> {previewTarget.email}
                  </a>
                )}
              </div>
            )}

            {/* Message */}
            {previewTarget.message ? (
              <div className="relative p-6 rounded-[1.5rem] bg-[var(--bg-soft)]/60 border border-[var(--border)] overflow-hidden">
                <Quote className="absolute -top-2 -left-2 h-16 w-16 text-amber-500/10 rotate-180 pointer-events-none" fill="currentColor" />
                <p className="relative text-[15px] leading-[1.9] text-[var(--fg)] font-medium whitespace-pre-wrap italic">
                  "{previewTarget.message}"
                </p>
                <div className="relative mt-4 pt-3 border-t border-[var(--border)] flex items-center justify-between gap-2">
                  <p className="text-[10px] font-black uppercase tracking-[0.14em] text-[var(--fg-muted)]">
                    Official message
                  </p>
                  <CopyButton value={previewTarget.message} label="Copy message" />
                </div>
              </div>
            ) : (
              <div className="p-6 rounded-[1.5rem] bg-[var(--bg-soft)]/40 border border-dashed border-[var(--border)] text-center">
                <MessageSquare className="h-8 w-8 text-[var(--fg-muted)] opacity-40 mx-auto mb-2" strokeWidth={1.5} />
                <p className="text-sm font-medium text-[var(--fg-muted)] italic">
                  No official message added yet.
                </p>
              </div>
            )}

            {/* Meta */}
            <div className="p-4 rounded-2xl bg-[var(--bg-soft)]/60 border border-[var(--border)] space-y-2 text-xs">
              <div className="flex justify-between gap-3">
                <span className="font-black uppercase tracking-[0.14em] text-[var(--fg-muted)] shrink-0">Member Since</span>
                <span className="font-bold tabular-nums">{formatDateLong(previewTarget.createdAt)}</span>
              </div>
              {previewTarget.updatedAt && previewTarget.updatedAt !== previewTarget.createdAt && (
                <div className="flex justify-between gap-3">
                  <span className="font-black uppercase tracking-[0.14em] text-[var(--fg-muted)] shrink-0">Last Updated</span>
                  <span className="font-bold tabular-nums">{formatDateLong(previewTarget.updatedAt)}</span>
                </div>
              )}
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
                onClick={() => { setPreviewTarget(null); setDeleteTarget(previewTarget); }}
                variant="outline"
                className="flex-1 min-w-[140px] h-11 rounded-xl font-bold text-rose-600 border-rose-500/30 hover:bg-rose-500/10 hover:border-rose-500/50"
              >
                <Trash2 className="h-4 w-4 mr-2" strokeWidth={2.5} /> Remove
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
