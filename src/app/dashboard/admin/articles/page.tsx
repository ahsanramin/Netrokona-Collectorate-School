"use client";

/* Aurum Prime X dashboard layer — premium navy, emerald, gold and cream design. */

import { useEffect, useState, useRef, useMemo, useCallback } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { api, extractArray } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import {
  Plus, Trash2, Upload, FileText, Search, X, ImagePlus, Loader2,
  Sparkles, Edit, Eye, Copy, CheckCheck, Star, Award, TrendingUp,
  Calendar, Clock, User, ExternalLink, LayoutGrid, List, Hash,
  ChevronDown, Tag, RotateCcw, AlertCircle, Check, Layers,
  BookOpen, Share2, CheckCircle2, Newspaper, Zap, Target,
  PenLine, Type, Link2, Feather, ArrowRight, Download,
  BarChart3, Globe, Radio, EyeOff, TrendingDown,
} from "lucide-react";

/* ============================================================
 * TYPES
 * ============================================================ */
type Article = {
  _id: string;
  title: string;
  slug?: string;
  category: string;
  excerpt: string;
  content: string;
  coverImage?: string | null;
  authorName?: string;
  views?: number;
  published?: boolean;
  createdAt?: string;
  updatedAt?: string;
};

type ViewMode = "grid" | "list";
type SortKey = "newest" | "oldest" | "title-asc" | "title-desc" | "views";

/* ============================================================
 * CONSTANTS
 * ============================================================ */
const CATEGORIES = [
  "Education", "News", "Science", "Sports", "Culture",
  "Events", "Achievement", "Announcement", "Opinion", "Technology",
];

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: "newest", label: "Newest First" },
  { key: "oldest", label: "Oldest First" },
  { key: "views", label: "Most Viewed" },
  { key: "title-asc", label: "Title A → Z" },
  { key: "title-desc", label: "Title Z → A" },
];

const EASE = [0.22, 1, 0.36, 1] as const;
const MAX_TITLE_LENGTH = 150;
const MAX_CONTENT_LENGTH = 50_000;
const FALLBACK_COVER = "https://i.ibb.co.com/DBVgsGm/LOGO-2.jpg";

const CATEGORY_STYLES: Record<string, { chip: string; dot: string; gradient: string }> = {
  Education:    { chip: "bg-blue-500/10 text-blue-600 border-blue-500/20",       dot: "bg-blue-500",    gradient: "from-blue-500/20 to-blue-500/5" },
  News:         { chip: "bg-slate-500/10 text-slate-600 border-slate-500/20",    dot: "bg-slate-500",   gradient: "from-slate-500/20 to-slate-500/5" },
  Science:      { chip: "bg-purple-500/10 text-purple-600 border-purple-500/20", dot: "bg-purple-500",  gradient: "from-purple-500/20 to-purple-500/5" },
  Sports:       { chip: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20", dot: "bg-emerald-500", gradient: "from-emerald-500/20 to-emerald-500/5" },
  Culture:      { chip: "bg-pink-500/10 text-pink-600 border-pink-500/20",       dot: "bg-pink-500",    gradient: "from-pink-500/20 to-pink-500/5" },
  Events:       { chip: "bg-orange-500/10 text-orange-600 border-orange-500/20", dot: "bg-orange-500",  gradient: "from-orange-500/20 to-orange-500/5" },
  Achievement:  { chip: "bg-amber-500/10 text-amber-600 border-amber-500/20",    dot: "bg-amber-500",   gradient: "from-amber-500/20 to-amber-500/5" },
  Announcement: { chip: "bg-red-500/10 text-red-600 border-red-500/20",          dot: "bg-red-500",     gradient: "from-red-500/20 to-red-500/5" },
  Opinion:      { chip: "bg-indigo-500/10 text-indigo-600 border-indigo-500/20", dot: "bg-indigo-500",  gradient: "from-indigo-500/20 to-indigo-500/5" },
  Technology:   { chip: "bg-cyan-500/10 text-cyan-600 border-cyan-500/20",       dot: "bg-cyan-500",    gradient: "from-cyan-500/20 to-cyan-500/5" },
};

const getCatStyle = (cat?: string) =>
  CATEGORY_STYLES[cat || "News"] || {
    chip: "bg-[var(--primary)]/10 text-[var(--primary)] border-[var(--primary)]/20",
    dot: "bg-[var(--primary)]",
    gradient: "from-[var(--primary)]/20 to-transparent",
  };

const emptyForm = {
  title: "",
  content: "",
  category: "Education",
  coverImage: "",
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

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .substring(0, 100);
}

function getWordCount(content?: string): number {
  if (!content) return 0;
  return content.trim().split(/\s+/).filter(Boolean).length;
}

function getReadTime(content?: string): number {
  const words = getWordCount(content);
  return Math.max(1, Math.ceil(words / 200));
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
 * SUB-COMPONENT: STAT CARD
 * ============================================================ */
function StatCard({
  icon: Icon, label, value, gradient, delay = 0,
}: {
  icon: any; label: string; value: number | string; gradient: string; delay?: number;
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
            {value}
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
 * SUB-COMPONENT: CATEGORY BADGE
 * ============================================================ */
function CategoryBadge({ category, size = "sm" }: { category: string; size?: "sm" | "md" }) {
  const cs = getCatStyle(category);
  const sz = size === "md"
    ? "px-3 py-1.5 text-[10px] rounded-lg"
    : "px-2.5 py-1 text-[9px] rounded-md";
  return (
    <span className={`inline-flex items-center gap-1.5 ${sz} font-black uppercase tracking-[0.14em] border ${cs.chip} whitespace-nowrap`}>
      <span className={`w-1.5 h-1.5 rounded-full ${cs.dot}`} />
      {category || "News"}
    </span>
  );
}

/* ============================================================
 * SUB-COMPONENT: COPY BUTTON
 * ============================================================ */
function CopyButton({ value, label = "Copy", icon: Icon = Copy }: { value: string; label?: string; icon?: any }) {
  const [copied, setCopied] = useState(false);
  const handle = async () => {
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
      className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[var(--bg-soft)] border border-[var(--border)] text-[var(--fg-muted)] hover:text-[var(--primary)] hover:border-[var(--primary)]/40 transition-all duration-300 text-[10px] font-bold"
    >
      <AnimatePresence mode="wait" initial={false}>
        {copied ? (
          <motion.span key="check" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="inline-flex items-center gap-1.5">
            <CheckCheck className="h-3.5 w-3.5 text-emerald-500" strokeWidth={2.5} />
            Copied
          </motion.span>
        ) : (
          <motion.span key="copy" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="inline-flex items-center gap-1.5">
            <Icon className="h-3.5 w-3.5" strokeWidth={2.5} />
            {label}
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}

/* ============================================================
 * SUB-COMPONENT: FILTER PILL
 * ============================================================ */
function FilterPill({
  label, active, onClick, dot,
}: {
  label: string; active: boolean; onClick: () => void; dot?: string;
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
      {active && <Check className="h-3 w-3" strokeWidth={3} />}
    </button>
  );
}

/* ============================================================
 * SUB-COMPONENT: ARTICLE CARD (GRID VIEW)
 * ============================================================ */
function ArticleCard({
  a, index, onEdit, onDelete, onPreview, onCopySlug, query,
}: {
  a: Article; index: number;
  onEdit: (a: Article) => void; onDelete: (a: Article) => void;
  onPreview: (a: Article) => void; onCopySlug: (a: Article) => void;
  query: string;
}) {
  const cs = getCatStyle(a.category);
  const readTime = getReadTime(a.content);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 24, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.92, transition: { duration: 0.25 } }}
      transition={{ duration: 0.5, delay: (index % 6) * 0.06, ease: EASE }}
      className="group relative flex flex-col overflow-hidden rounded-[1.75rem] border border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-md ring-1 ring-inset ring-white/[0.04] hover:border-[var(--primary)]/40 hover:shadow-2xl hover:shadow-black/[0.06] hover:-translate-y-1.5 transition-all duration-500"
    >
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.1] to-transparent z-20 pointer-events-none" />
      <div className={`absolute -inset-1 rounded-[1.75rem] bg-gradient-to-br ${cs.gradient} opacity-0 group-hover:opacity-100 blur-md transition-opacity duration-500 -z-10 pointer-events-none`} />

      {/* COVER */}
      <div className="relative h-48 overflow-hidden bg-gradient-to-br from-[var(--bg-soft)] to-transparent">
        <img
          src={a.coverImage || FALLBACK_COVER}
          alt={a.title}
          className="w-full h-full object-cover group-hover:scale-[1.08] transition-transform duration-[900ms] ease-out"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60 group-hover:opacity-85 transition-opacity duration-500 pointer-events-none" />

        {/* Category badge top-left */}
        <div className="absolute top-3 left-3">
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/15 backdrop-blur-xl border border-white/25 text-[10px] font-black uppercase tracking-[0.14em] text-white shadow-lg shadow-black/20 ring-1 ring-inset ring-white/20`}>
            <span className={`w-1.5 h-1.5 rounded-full ${cs.dot}`} />
            <Highlight text={a.category} query={query} />
          </span>
        </div>

        {/* Reading time badge top-right */}
        <div className="absolute top-3 right-3">
          <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-black/30 backdrop-blur-xl border border-white/20 text-[10px] font-black text-white shadow-lg">
            <Clock className="h-2.5 w-2.5" strokeWidth={2.5} />
            {readTime} min
          </span>
        </div>

        {/* Quick actions overlay */}
        <div className="absolute inset-0 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 backdrop-blur-[2px] bg-black/30">
          <button
            onClick={() => onPreview(a)}
            className="p-2.5 rounded-xl bg-white/20 backdrop-blur-xl border border-white/30 text-white hover:bg-white/30 hover:scale-110 transition-all duration-300"
            aria-label="Preview"
          >
            <Eye className="h-4 w-4" strokeWidth={2.5} />
          </button>
          <button
            onClick={() => onEdit(a)}
            className="p-2.5 rounded-xl bg-white/20 backdrop-blur-xl border border-white/30 text-white hover:bg-white/30 hover:scale-110 transition-all duration-300"
            aria-label="Edit"
          >
            <Edit className="h-4 w-4" strokeWidth={2.5} />
          </button>
          <button
            onClick={() => onCopySlug(a)}
            className="p-2.5 rounded-xl bg-white/20 backdrop-blur-xl border border-white/30 text-white hover:bg-white/30 hover:scale-110 transition-all duration-300"
            aria-label="Copy slug"
          >
            <Link2 className="h-4 w-4" strokeWidth={2.5} />
          </button>
        </div>
      </div>

      {/* CONTENT */}
      <div className="p-5 flex-1 flex flex-col">
        <h3 className="font-bold text-lg tracking-tight line-clamp-1 group-hover:text-[var(--primary)] transition-colors duration-300">
          <Highlight text={a.title} query={query} />
        </h3>
        <p className="text-sm text-[var(--fg-muted)] mt-2 line-clamp-3 min-h-[60px] leading-relaxed font-medium">
          <Highlight text={a.excerpt || a.content?.substring(0, 150)} query={query} />
        </p>

        {/* Meta row */}
        <div className="mt-auto pt-4 border-t border-[var(--border)] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[10px] font-bold text-[var(--fg-muted)] min-w-0">
            <span className="inline-flex items-center gap-1 truncate">
              <User className="h-3 w-3 shrink-0" strokeWidth={2.5} />
              <span className="truncate">{a.authorName || "Admin"}</span>
            </span>
            <span className="w-1 h-1 rounded-full bg-[var(--border)] shrink-0" />
            <span className="tabular-nums shrink-0">{formatDate(a.createdAt)}</span>
            {typeof a.views === "number" && a.views > 0 && (
              <>
                <span className="w-1 h-1 rounded-full bg-[var(--border)] shrink-0" />
                <span className="inline-flex items-center gap-1 tabular-nums shrink-0 text-[var(--primary)]">
                  <Eye className="h-3 w-3" strokeWidth={2.5} />
                  {a.views}
                </span>
              </>
            )}
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <Button
              variant="ghost" size="sm"
              onClick={() => onEdit(a)}
              className="h-8 px-2.5 rounded-lg text-[var(--fg-muted)] hover:text-[var(--primary)] hover:bg-[var(--primary)]/10 transition-all"
              title="Edit"
            >
              <Edit className="h-3.5 w-3.5" strokeWidth={2.5} />
            </Button>
            <Button
              variant="ghost" size="sm"
              onClick={() => onDelete(a)}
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
 * SUB-COMPONENT: ARTICLE ROW (LIST VIEW)
 * ============================================================ */
function ArticleRow({
  a, index, onEdit, onDelete, onPreview, onCopySlug, query,
}: {
  a: Article; index: number;
  onEdit: (a: Article) => void; onDelete: (a: Article) => void;
  onPreview: (a: Article) => void; onCopySlug: (a: Article) => void;
  query: string;
}) {
  const cs = getCatStyle(a.category);
  const readTime = getReadTime(a.content);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20, transition: { duration: 0.2 } }}
      transition={{ duration: 0.4, delay: (index % 8) * 0.04, ease: EASE }}
      className="group relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-md p-3.5 flex items-center gap-4 hover:border-[var(--primary)]/40 hover:shadow-xl hover:shadow-black/[0.05] transition-all duration-400"
    >
      <div className={`absolute inset-y-0 left-0 w-1 bg-gradient-to-b ${cs.gradient} opacity-60 group-hover:opacity-100 transition-opacity`} />

      <div className="relative w-20 h-20 rounded-xl overflow-hidden shrink-0 ring-1 ring-inset ring-white/[0.06] bg-[var(--bg-soft)]">
        <img
          src={a.coverImage || FALLBACK_COVER}
          alt={a.title}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
        />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1 flex-wrap">
          <h3 className="font-bold tracking-tight truncate group-hover:text-[var(--primary)] transition-colors">
            <Highlight text={a.title} query={query} />
          </h3>
          <CategoryBadge category={a.category} />
        </div>
        <p className="text-xs text-[var(--fg-muted)] font-medium truncate">
          <Highlight text={a.excerpt || a.content?.substring(0, 100)} query={query} />
        </p>
        <div className="flex items-center gap-2 mt-1.5 text-[10px] font-bold text-[var(--fg-muted)]">
          <span className="inline-flex items-center gap-1">
            <User className="h-2.5 w-2.5" strokeWidth={2.5} />
            {a.authorName || "Admin"}
          </span>
          <span className="w-1 h-1 rounded-full bg-[var(--border)]" />
          <span className="tabular-nums">{formatDate(a.createdAt)}</span>
          <span className="w-1 h-1 rounded-full bg-[var(--border)]" />
          <span className="inline-flex items-center gap-1">
            <Clock className="h-2.5 w-2.5" strokeWidth={2.5} />
            {readTime} min
          </span>
          {typeof a.views === "number" && a.views > 0 && (
            <>
              <span className="w-1 h-1 rounded-full bg-[var(--border)]" />
              <span className="inline-flex items-center gap-1 text-[var(--primary)]">
                <Eye className="h-2.5 w-2.5" strokeWidth={2.5} />
                {a.views}
              </span>
            </>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <Button variant="ghost" size="sm" onClick={() => onPreview(a)} className="h-9 w-9 rounded-lg text-[var(--fg-muted)] hover:text-blue-600 hover:bg-blue-500/10 transition-all" title="Preview">
          <Eye className="h-4 w-4" strokeWidth={2.5} />
        </Button>
        <Button variant="ghost" size="sm" onClick={() => onEdit(a)} className="h-9 w-9 rounded-lg text-[var(--fg-muted)] hover:text-[var(--primary)] hover:bg-[var(--primary)]/10 transition-all" title="Edit">
          <Edit className="h-4 w-4" strokeWidth={2.5} />
        </Button>
        <Button variant="ghost" size="sm" onClick={() => onCopySlug(a)} className="h-9 w-9 rounded-lg text-[var(--fg-muted)] hover:text-purple-600 hover:bg-purple-500/10 transition-all" title="Copy slug">
          <Link2 className="h-4 w-4" strokeWidth={2.5} />
        </Button>
        <Button variant="ghost" size="sm" onClick={() => onDelete(a)} className="h-9 w-9 rounded-lg text-[var(--fg-muted)] hover:text-rose-600 hover:bg-rose-500/10 transition-all" title="Delete">
          <Trash2 className="h-4 w-4" strokeWidth={2.5} />
        </Button>
      </div>
    </motion.div>
  );
}

/* ============================================================
 * MAIN COMPONENT
 * ============================================================ */
export default function AdminArticles() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dialogTab, setDialogTab] = useState<"write" | "preview">("write");

  const [deleting, setDeleting] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Article | null>(null);
  const [previewTarget, setPreviewTarget] = useState<Article | null>(null);

  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [sortKey, setSortKey] = useState<SortKey>("newest");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");

  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  /* ----- Load ----- */
  const load = useCallback(async (silent = false) => {
    if (silent) setRefreshing(true);
    else setLoading(true);
    try {
      const r = await api.get<any>("/api/articles?limit=100");
      setArticles(extractArray<Article>(r));
      if (silent) toast.success("Articles refreshed");
    } catch (e) {
      if (!silent) setArticles([]);
      if (silent) toast.error("Refresh failed");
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
    const total = articles.length;
    const totalViews = articles.reduce((sum, a) => sum + (a.views || 0), 0);
    const categories = new Set(articles.map((a) => a.category || "News")).size;
    const thisMonth = articles.filter((a) => {
      if (!a.createdAt) return false;
      const d = new Date(a.createdAt);
      const now = new Date();
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    }).length;
    return { total, totalViews, categories, thisMonth };
  }, [articles]);

  /* ----- Filtered + sorted ----- */
  const filtered = useMemo(() => {
    let list = [...articles];

    if (activeCategory !== "All") {
      list = list.filter((a) => (a.category || "News") === activeCategory);
    }

    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (a) =>
          a.title?.toLowerCase().includes(q) ||
          a.category?.toLowerCase().includes(q) ||
          a.excerpt?.toLowerCase().includes(q) ||
          a.content?.toLowerCase().includes(q)
      );
    }

    switch (sortKey) {
      case "oldest":
        list.sort((a, b) => new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime());
        break;
      case "title-asc":
        list.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case "title-desc":
        list.sort((a, b) => b.title.localeCompare(a.title));
        break;
      case "views":
        list.sort((a, b) => (b.views || 0) - (a.views || 0));
        break;
      case "newest":
      default:
        list.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
    }

    return list;
  }, [articles, activeCategory, search, sortKey]);

  const activeFilterCount =
    (activeCategory !== "All" ? 1 : 0) + (search ? 1 : 0);

  const categoriesWithCount = useMemo(() => {
    const map = new Map<string, number>();
    articles.forEach((a) => {
      const c = a.category || "News";
      map.set(c, (map.get(c) || 0) + 1);
    });
    return map;
  }, [articles]);

  /* ----- Handlers ----- */
  function openAdd() {
    setForm(emptyForm);
    setEditingId(null);
    setDialogTab("write");
    setOpen(true);
  }

  function openEdit(a: Article) {
    setForm({
      title: a.title || "",
      content: a.content || "",
      category: a.category || "Education",
      coverImage: a.coverImage || "",
    });
    setEditingId(a._id);
    setDialogTab("write");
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
    const prevImage = form.coverImage;
    setForm((f) => ({ ...f, coverImage: tempUrl }));
    setUploading(true);

    try {
      const r = await api.upload(file);
      const url = (r as any)?.url || (r as any)?.data?.url || (r as any)?.data;
      if (url) {
        setForm((f) => ({ ...f, coverImage: url }));
        toast.success("Cover image uploaded");
      } else {
        setForm((f) => ({ ...f, coverImage: prevImage || "" }));
        toast.error("Upload failed: no URL returned");
      }
    } catch (e: any) {
      setForm((f) => ({ ...f, coverImage: prevImage || "" }));
      toast.error(e?.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function save() {
    if (!form.title.trim()) return toast.error("Article title is required");
    if (!form.content.trim()) return toast.error("Article content cannot be empty");

    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        content: form.content.trim(),
        category: form.category.trim() || "Education",
        coverImage: form.coverImage || null,
        excerpt: form.content.trim().substring(0, 150),
      };

      if (editingId) {
        await api.patch(`/api/articles/${editingId}`, payload);
        toast.success("Article updated");
      } else {
        await api.post("/api/articles", payload);
        toast.success("Article published");
      }

      setOpen(false);
      setForm(emptyForm);
      setEditingId(null);
      void load(true);
    } catch (e: any) {
      toast.error(e?.message || "Failed to save article");
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(deleteTarget._id);
    try {
      await api.del(`/api/articles/${deleteTarget._id}`);
      toast.success("Article deleted");
      setArticles((prev) => prev.filter((a) => a._id !== deleteTarget._id));
      setDeleteTarget(null);
    } catch (e: any) {
      toast.error(e?.message || "Failed to delete");
    } finally {
      setDeleting(null);
    }
  }

  async function handleCopySlug(a: Article) {
    const slug = a.slug || slugify(a.title);
    const ok = await copyToClipboard(slug);
    if (ok) toast.success(`Slug copied: ${slug}`);
    else toast.error("Failed to copy");
  }

  /* ----- CSV export ----- */
  function exportCSV() {
    if (filtered.length === 0) {
      toast.error("Nothing to export");
      return;
    }
    const headers = ["Title", "Category", "Author", "Views", "Slug", "Published"];
    const rows = filtered.map((a) => [
      a.title,
      a.category,
      a.authorName || "Admin",
      a.views || 0,
      a.slug || slugify(a.title),
      formatDate(a.createdAt),
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `articles-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${filtered.length} articles`);
  }

  function clearFilters() {
    setSearch("");
    setActiveCategory("All");
  }

  /* ----- Derived for form ----- */
  const liveSlug = slugify(form.title || "");
  const liveWordCount = getWordCount(form.content);
  const liveReadTime = getReadTime(form.content);
  const titleOverLimit = form.title.length > MAX_TITLE_LENGTH;
  const contentOverLimit = form.content.length > MAX_CONTENT_LENGTH;
  const canSave = !!form.title.trim() && !!form.content.trim() && !titleOverLimit && !contentOverLimit && !uploading;

  /* ============================================================
   * RENDER
   * ============================================================ */
  return (
    <div className="premium-page-shell relative max-w-7xl mx-auto space-y-6 pb-28 overflow-hidden">

      {/* ================= AMBIENT BACKGROUND ================= */}
      <div className="absolute inset-0 -z-10 pointer-events-none overflow-hidden">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-brand-500/[0.05] rounded-full blur-[140px] animate-pulse" style={{ animationDuration: "8s" }} />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-purple-500/[0.04] rounded-full blur-[140px] animate-pulse" style={{ animationDuration: "10s", animationDelay: "2s" }} />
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
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-brand-500/[0.08] rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-purple-500/[0.06] rounded-full blur-3xl pointer-events-none" />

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
              <Newspaper className="h-3.5 w-3.5" strokeWidth={2.5} />
              Netrokona Collectorate School · Content Studio
            </motion.div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tighter leading-[1.05]">
              News &{" "}
              <span className="bg-gradient-to-r from-brand-500 via-purple-500 to-amber-500 bg-clip-text text-transparent">
                Insights
              </span>
            </h1>
            <p className="text-sm font-medium text-[var(--fg-muted)] mt-3 max-w-2xl leading-relaxed">
              Publish articles, updates, and educational insights for the{" "}
              <strong className="text-[var(--fg)]">Netrokona Collectorate School</strong> community.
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
              <RefreshCwIcon refreshing={refreshing} />
              Refresh
            </Button>
            <Button
              onClick={openAdd}
              size="lg"
              className="relative gradient-brand shadow-lg shadow-brand-500/25 hover:shadow-xl hover:shadow-brand-500/30 hover:scale-[1.02] transition-all duration-300 rounded-xl font-bold group overflow-hidden ring-1 ring-inset ring-white/20"
            >
              <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
              <PenLine className="h-4 w-4 mr-2 relative" strokeWidth={2.5} />
              Write Article
            </Button>
          </div>
        </div>
      </motion.div>

      {/* ================= STATS ================= */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
        <StatCard icon={FileText} label="Total Articles" value={stats.total} gradient="from-brand-500/20 to-brand-500/5" delay={0.05} />
        <StatCard icon={Eye} label="Total Views" value={stats.totalViews.toLocaleString()} gradient="from-emerald-500/20 to-emerald-500/5" delay={0.10} />
        <StatCard icon={Tag} label="Categories" value={stats.categories} gradient="from-purple-500/20 to-purple-500/5" delay={0.15} />
        <StatCard icon={Calendar} label="This Month" value={stats.thisMonth} gradient="from-amber-500/20 to-amber-500/5" delay={0.20} />
      </div>

      {/* ================= TOOLBAR ================= */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.25, ease: EASE }}
        className="relative rounded-2xl border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-xl p-4 shadow-sm space-y-4"
      >
        {/* ROW 1 — search + dropdowns + view toggle */}
        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          <div className="relative flex-1 group">
            <div className="absolute inset-0 -m-1 rounded-xl bg-gradient-to-r from-brand-500/15 via-transparent to-purple-500/15 opacity-0 group-focus-within:opacity-100 blur-md transition-opacity duration-500 pointer-events-none" />
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--fg-muted)] group-focus-within:text-[var(--primary)] transition-colors duration-300 z-10" strokeWidth={2.5} />
              <input
                ref={searchRef}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search articles by title, category, or content... (Ctrl+K)"
                className="w-full pl-11 pr-10 h-11 rounded-xl border border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-md text-sm font-medium outline-none hover:border-[var(--primary)]/30 focus:border-[var(--primary)]/50 focus:ring-2 focus:ring-brand-500/10 transition-all duration-300"
              />
              {search && (
                <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg hover:bg-[var(--bg-soft)] transition-colors">
                  <X className="h-4 w-4 text-[var(--fg-muted)]" strokeWidth={2.5} />
                </button>
              )}
            </div>
          </div>

          {/* Category dropdown */}
          <div className="relative">
            <Tag className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--fg-muted)] pointer-events-none z-10" strokeWidth={2.5} />
            <select
              value={activeCategory}
              onChange={(e) => setActiveCategory(e.target.value)}
              className="appearance-none pl-10 pr-10 h-11 min-w-[170px] rounded-xl border border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-md text-sm font-bold outline-none hover:border-[var(--primary)]/30 focus:border-[var(--primary)]/50 focus:ring-2 focus:ring-brand-500/10 transition-all duration-300 cursor-pointer"
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--fg-muted)] pointer-events-none" strokeWidth={2.5} />
          </div>

          {/* Sort dropdown */}
          <div className="relative">
            <BarChart3 className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--fg-muted)] pointer-events-none z-10" strokeWidth={2.5} />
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

        {/* ROW 2 — category pills + counts */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-thin">
            <FilterPill
              label={`All${stats.total ? ` · ${stats.total}` : ""}`}
              active={activeCategory === "All"}
              onClick={() => setActiveCategory("All")}
            />
            {CATEGORIES.map((c) => {
              const count = categoriesWithCount.get(c) || 0;
              return (
                <FilterPill
                  key={c}
                  label={count ? `${c} · ${count}` : c}
                  active={activeCategory === c}
                  onClick={() => setActiveCategory(c)}
                  dot={getCatStyle(c).dot}
                />
              );
            })}
          </div>
          <div className="flex items-center gap-2 text-xs font-bold text-[var(--fg-muted)] flex-shrink-0">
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
              className={`relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md ${viewMode === "grid" ? "h-[420px]" : "h-24"}`}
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
      ) : articles.length === 0 ? (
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
                <FileText className="h-9 w-9 text-[var(--fg-muted)] opacity-60" strokeWidth={2.5} />
              </div>
            </div>
            <Sparkles className="absolute -top-1 -right-2 h-5 w-5 text-brand-500 animate-pulse" />
          </motion.div>

          <h3 className="relative text-2xl font-bold mb-2 tracking-tight">
            No articles published yet
          </h3>
          <p className="relative text-sm font-medium text-[var(--fg-muted)] mb-6 max-w-md mx-auto">
            Share your first news update, announcement, or educational insight with the Netrokona Collectorate School community.
          </p>
          <Button
            onClick={openAdd}
            className="relative gradient-brand text-white rounded-xl font-bold shadow-lg shadow-brand-500/25 hover:scale-[1.02] transition-transform h-11 px-6"
          >
            <PenLine className="h-4 w-4 mr-2" strokeWidth={2.5} />
            Write First Article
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
          <h3 className="text-2xl font-bold mb-2 tracking-tight">No matching articles</h3>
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
            {filtered.map((a, i) => (
              <ArticleCard
                key={a._id}
                a={a}
                index={i}
                onEdit={openEdit}
                onDelete={setDeleteTarget}
                onPreview={setPreviewTarget}
                onCopySlug={handleCopySlug}
                query={search}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <motion.div layout className="space-y-3">
          <AnimatePresence mode="popLayout">
            {filtered.map((a, i) => (
              <ArticleRow
                key={a._id}
                a={a}
                index={i}
                onEdit={openEdit}
                onDelete={setDeleteTarget}
                onPreview={setPreviewTarget}
                onCopySlug={handleCopySlug}
                query={search}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      {/* ================= CREATE / EDIT DIALOG ================= */}
      <Dialog
        open={open}
        onClose={closeDialog}
        title={editingId ? "Edit Article" : "Write Article"}
        className="max-w-4xl"
      >
        <div className="space-y-5 max-h-[80vh] overflow-y-auto px-1 pb-4 scrollbar-thin">
          {/* Tabs */}
          <div className="inline-flex items-center rounded-xl border border-[var(--border)] bg-[var(--bg-soft)]/70 p-1 h-11">
            <button
              onClick={() => setDialogTab("write")}
              className={`px-4 h-full rounded-lg transition-all duration-300 inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.14em] ${
                dialogTab === "write" ? "bg-[var(--card)] shadow-sm text-[var(--primary)]" : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
              }`}
            >
              <PenLine className="h-3.5 w-3.5" strokeWidth={2.5} />
              Write
            </button>
            <button
              onClick={() => setDialogTab("preview")}
              className={`px-4 h-full rounded-lg transition-all duration-300 inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.14em] ${
                dialogTab === "preview" ? "bg-[var(--card)] shadow-sm text-[var(--primary)]" : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
              }`}
            >
              <Eye className="h-3.5 w-3.5" strokeWidth={2.5} />
              Preview
            </button>
          </div>

          {dialogTab === "write" ? (
            <>
              {/* Title */}
              <div className="space-y-2">
                <div className="flex items-center justify-between ml-1">
                  <label className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)]">
                    Article Title <span className="text-red-500">*</span>
                  </label>
                  <span className={`text-[10px] font-bold tabular-nums ${titleOverLimit ? "text-red-500" : "text-[var(--fg-muted)]/70"}`}>
                    {form.title.length} / {MAX_TITLE_LENGTH}
                  </span>
                </div>
                <Input
                  placeholder="Enter a compelling title..."
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value.slice(0, MAX_TITLE_LENGTH) })}
                  disabled={uploading || saving}
                  maxLength={MAX_TITLE_LENGTH}
                  className="h-14 text-lg font-bold bg-[var(--bg-soft)]/70 border-[var(--border)] focus:ring-2 focus:ring-brand-500/10 transition-all rounded-xl tracking-tight"
                />
                {form.title && (
                  <div className="flex items-center gap-2 mt-1.5 ml-1">
                    <Link2 className="h-3 w-3 text-[var(--fg-muted)]" strokeWidth={2.5} />
                    <span className="text-[10px] font-mono text-[var(--fg-muted)] truncate">
                      /articles/<strong className="text-[var(--fg)]">{liveSlug}</strong>
                    </span>
                    <CopyButton value={liveSlug} label="Copy" />
                  </div>
                )}
              </div>

              {/* Category + Meta */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)] ml-1">
                    Preview
                  </label>
                  <div className="flex items-center gap-2 h-12 px-3 rounded-xl bg-[var(--bg-soft)]/70 border border-[var(--border)]">
                    <CategoryBadge category={form.category} />
                    <span className="text-[10px] font-bold text-[var(--fg-muted)] ml-auto tabular-nums">
                      {liveReadTime} min read
                    </span>
                  </div>
                </div>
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
                  className={`relative rounded-2xl border-2 border-dashed transition-all duration-300 overflow-hidden ${
                    dragActive
                      ? "border-brand-500 bg-brand-500/5 scale-[1.01]"
                      : form.coverImage
                      ? "border-[var(--border)]"
                      : "border-[var(--border)] hover:border-brand-500/40"
                  }`}
                >
                  {form.coverImage ? (
                    <div className="relative aspect-[21/9] group">
                      <img src={form.coverImage} alt="Article preview" className="w-full h-full object-cover" />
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
                          onClick={() => setForm({ ...form, coverImage: "" })}
                          disabled={uploading}
                          className="rounded-lg text-red-400 border-red-400/40 hover:bg-red-500/20"
                        >
                          <Trash2 className="h-4 w-4 mr-2" strokeWidth={2.5} /> Remove
                        </Button>
                      </div>
                      {uploading && (
                        <div className="absolute inset-0 bg-black/60 flex items-center justify-center backdrop-blur-md">
                          <Loader2 className="h-8 w-8 animate-spin text-white" />
                        </div>
                      )}
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploading}
                      className="w-full aspect-[21/9] flex flex-col items-center justify-center gap-3 text-[var(--fg-muted)] hover:text-brand-500 transition-colors disabled:opacity-60"
                    >
                      {uploading ? (
                        <Loader2 className="h-9 w-9 animate-spin text-brand-500" />
                      ) : (
                        <div className="p-3 rounded-2xl bg-brand-500/10 text-brand-500 ring-1 ring-brand-500/20">
                          <ImagePlus className="h-7 w-7" strokeWidth={1.5} />
                        </div>
                      )}
                      <p className="text-sm font-bold tracking-tight">
                        {uploading ? "Uploading…" : "Drop a cover image here, or click to browse"}
                      </p>
                      <p className="text-[10px] font-black uppercase tracking-[0.14em]">
                        JPG · PNG · WebP — up to 5 MB
                      </p>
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

              {/* Content */}
              <div className="space-y-2">
                <div className="flex items-center justify-between ml-1">
                  <label className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)]">
                    Content <span className="text-red-500">*</span>
                  </label>
                  <span className={`text-[10px] font-bold tabular-nums ${contentOverLimit ? "text-red-500" : "text-[var(--fg-muted)]/70"}`}>
                    {liveWordCount.toLocaleString()} words · {form.content.length.toLocaleString()} chars · ~{liveReadTime} min
                  </span>
                </div>
                <Textarea
                  placeholder="Write the main body of your article here..."
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value.slice(0, MAX_CONTENT_LENGTH) })}
                  rows={12}
                  maxLength={MAX_CONTENT_LENGTH}
                  disabled={uploading || saving}
                  className="min-h-[320px] resize-y text-[15px] leading-[1.85] font-medium p-4 rounded-xl border border-[var(--border)] bg-[var(--bg-soft)]/70 outline-none hover:border-[var(--primary)]/30 focus:border-[var(--primary)]/50 focus:ring-2 focus:ring-brand-500/10 transition-all"
                />
              </div>
            </>
          ) : (
            /* Preview Tab */
            <div className="space-y-5">
              {form.coverImage && (
                <div className="relative aspect-[21/9] rounded-2xl overflow-hidden border border-[var(--border)]">
                  <img src={form.coverImage} alt="Cover" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                </div>
              )}
              <div className="space-y-3">
                <CategoryBadge category={form.category} size="md" />
                <h2 className="text-3xl font-black tracking-tight leading-tight">
                  {form.title || "Untitled Article"}
                </h2>
                <div className="flex items-center gap-3 text-xs font-bold text-[var(--fg-muted)] pb-3 border-b border-[var(--border)]">
                  <span className="inline-flex items-center gap-1.5">
                    <User className="h-3 w-3" strokeWidth={2.5} />
                    Admin
                  </span>
                  <span className="w-1 h-1 rounded-full bg-[var(--border)]" />
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3 w-3" strokeWidth={2.5} />
                    {liveReadTime} min read
                  </span>
                  <span className="w-1 h-1 rounded-full bg-[var(--border)]" />
                  <span className="inline-flex items-center gap-1.5">
                    <Type className="h-3 w-3" strokeWidth={2.5} />
                    {liveWordCount.toLocaleString()} words
                  </span>
                </div>
                <div className="prose-custom max-w-none text-[15px] leading-[1.85] font-medium text-[var(--fg)] whitespace-pre-wrap">
                  {form.content || <span className="italic text-[var(--fg-muted)]">No content yet — switch to the Write tab to start composing.</span>}
                </div>
              </div>
            </div>
          )}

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
                <><Check className="h-4 w-4 mr-2" strokeWidth={2.5} /> {editingId ? "Update Article" : "Publish Article"}</>
              )}
            </Button>
          </div>
        </div>
      </Dialog>

      {/* ================= DELETE CONFIRMATION ================= */}
      <Dialog
        open={!!deleteTarget}
        onClose={() => !deleting && setDeleteTarget(null)}
        title="Delete Article"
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
                from Netrokona Collectorate School's article archive.
              </p>
            </div>
          </div>

          {deleteTarget?.coverImage && (
            <div className="relative aspect-[16/9] rounded-xl overflow-hidden border border-[var(--border)]">
              <img src={deleteTarget.coverImage} alt={deleteTarget.title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <div className="absolute bottom-3 left-3 right-3">
                <CategoryBadge category={deleteTarget.category} />
                <p className="text-white font-bold text-sm truncate mt-1.5">{deleteTarget.title}</p>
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
        title={previewTarget?.title || "Article Preview"}
        className="max-w-4xl"
      >
        {previewTarget && (
          <div className="space-y-5 max-h-[80vh] overflow-y-auto px-1 pb-4 scrollbar-thin">
            {/* Cover */}
            <div className="relative aspect-[21/9] rounded-2xl overflow-hidden border border-[var(--border)]">
              <img
                src={previewTarget.coverImage || FALLBACK_COVER}
                alt={previewTarget.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              <div className="absolute top-4 left-4">
                <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/15 backdrop-blur-xl border border-white/25 text-[10px] font-black uppercase tracking-[0.14em] text-white shadow-lg ring-1 ring-inset ring-white/20`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${getCatStyle(previewTarget.category).dot}`} />
                  {previewTarget.category}
                </span>
              </div>
            </div>

            {/* Title + Meta */}
            <div>
              <h2 className="text-3xl font-black tracking-tight leading-tight mb-3">
                {previewTarget.title}
              </h2>
              <div className="flex items-center gap-3 text-xs font-bold text-[var(--fg-muted)] flex-wrap pb-4 border-b border-[var(--border)]">
                <span className="inline-flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5" strokeWidth={2.5} />
                  {previewTarget.authorName || "Admin"}
                </span>
                <span className="w-1 h-1 rounded-full bg-[var(--border)]" />
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <Calendar className="h-3.5 w-3.5" strokeWidth={2.5} />
                  {formatDate(previewTarget.createdAt)}
                </span>
                <span className="w-1 h-1 rounded-full bg-[var(--border)]" />
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" strokeWidth={2.5} />
                  {getReadTime(previewTarget.content)} min read
                </span>
                {typeof previewTarget.views === "number" && (
                  <>
                    <span className="w-1 h-1 rounded-full bg-[var(--border)]" />
                    <span className="inline-flex items-center gap-1.5 text-[var(--primary)]">
                      <Eye className="h-3.5 w-3.5" strokeWidth={2.5} />
                      {previewTarget.views} views
                    </span>
                  </>
                )}
                {previewTarget.slug && (
                  <>
                    <span className="w-1 h-1 rounded-full bg-[var(--border)]" />
                    <span className="inline-flex items-center gap-1.5 font-mono text-[10px]">
                      <Link2 className="h-3 w-3" strokeWidth={2.5} />
                      {previewTarget.slug}
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Content */}
            <div className="prose-custom max-w-none text-[15px] leading-[1.9] font-medium text-[var(--fg)] whitespace-pre-wrap">
              {previewTarget.content}
            </div>

            {/* Actions */}
            <div className="flex gap-2 flex-wrap pt-4 border-t border-[var(--border)]">
              <Button
                variant="outline"
                onClick={() => { setPreviewTarget(null); openEdit(previewTarget); }}
                className="flex-1 min-w-[140px] h-11 rounded-xl font-bold"
              >
                <Edit className="h-4 w-4 mr-2" strokeWidth={2.5} /> Edit
              </Button>
              <Button
                variant="outline"
                onClick={() => handleCopySlug(previewTarget)}
                className="flex-1 min-w-[140px] h-11 rounded-xl font-bold text-purple-600 border-purple-500/30 hover:bg-purple-500/10"
              >
                <Link2 className="h-4 w-4 mr-2" strokeWidth={2.5} /> Copy Slug
              </Button>
              <Button
                onClick={() => setPreviewTarget(null)}
                className="flex-1 min-w-[140px] h-11 rounded-xl gradient-brand text-white font-bold"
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

/* ============================================================
 * SUB-COMPONENT: REFRESH ICON (avoids inline loading spinner import)
 * ============================================================ */
function RefreshCwIcon({ refreshing }: { refreshing: boolean }) {
  return (
    <svg
      className={`h-4 w-4 mr-2 ${refreshing ? "animate-spin" : "group-hover:rotate-180"} transition-transform duration-700`}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="23 4 23 10 17 10" />
      <polyline points="1 20 1 14 7 14" />
      <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
    </svg>
  );
}