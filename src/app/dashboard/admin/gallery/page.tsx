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
  Camera, Plus, Trash2, Upload, Image as ImageIcon, Loader2, Search, X,
  ImagePlus, Sparkles, Star, Eye, Copy, Pencil, CheckCheck, Hash, Tag,
  ChevronDown, LayoutGrid, List, ArrowUpDown, Download, RefreshCw,
  RotateCcw, AlertCircle, Check, Layers, Calendar, Clock, Maximize2,
  ChevronLeft, ChevronRight, ZoomIn, ZoomOut, ExternalLink, Link2,
  TrendingUp, Palette, FileImage, FolderOpen, Info, Grid3x3,
} from "lucide-react";

/* ============================================================
 * TYPES
 * ============================================================ */
type GalleryImage = {
  _id: string;
  title: string;
  image: string;
  caption?: string;
  category?: string;
  createdAt?: string;
  updatedAt?: string;
};

type ViewMode = "grid" | "list";
type SortKey = "newest" | "oldest" | "title-asc" | "title-desc";

/* ============================================================
 * CONSTANTS
 * ============================================================ */
const CATEGORIES = [
  "General", "Events", "Campus", "Classrooms", "Sports",
  "Culture", "Science", "Awards", "Faculty", "Students",
];

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: "newest", label: "Newest First" },
  { key: "oldest", label: "Oldest First" },
  { key: "title-asc", label: "Title A → Z" },
  { key: "title-desc", label: "Title Z → A" },
];

const EASE = [0.22, 1, 0.36, 1] as const;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const MAX_TITLE = 120;
const MAX_CAPTION = 1000;

const CATEGORY_STYLES: Record<string, { chip: string; dot: string; gradient: string }> = {
  General:    { chip: "bg-slate-500/10 text-slate-600 border-slate-500/20",       dot: "bg-slate-500",   gradient: "from-slate-500/20 to-slate-500/5" },
  Events:     { chip: "bg-blue-500/10 text-blue-600 border-blue-500/20",          dot: "bg-blue-500",    gradient: "from-blue-500/20 to-blue-500/5" },
  Campus:     { chip: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20", dot: "bg-emerald-500", gradient: "from-emerald-500/20 to-emerald-500/5" },
  Classrooms: { chip: "bg-purple-500/10 text-purple-600 border-purple-500/20",    dot: "bg-purple-500",  gradient: "from-purple-500/20 to-purple-500/5" },
  Sports:     { chip: "bg-orange-500/10 text-orange-600 border-orange-500/20",    dot: "bg-orange-500",  gradient: "from-orange-500/20 to-orange-500/5" },
  Culture:    { chip: "bg-pink-500/10 text-pink-600 border-pink-500/20",          dot: "bg-pink-500",    gradient: "from-pink-500/20 to-pink-500/5" },
  Science:    { chip: "bg-cyan-500/10 text-cyan-600 border-cyan-500/20",          dot: "bg-cyan-500",    gradient: "from-cyan-500/20 to-cyan-500/5" },
  Awards:     { chip: "bg-amber-500/10 text-amber-600 border-amber-500/20",       dot: "bg-amber-500",   gradient: "from-amber-500/20 to-amber-500/5" },
  Faculty:    { chip: "bg-indigo-500/10 text-indigo-600 border-indigo-500/20",    dot: "bg-indigo-500",  gradient: "from-indigo-500/20 to-indigo-500/5" },
  Students:   { chip: "bg-teal-500/10 text-teal-600 border-teal-500/20",          dot: "bg-teal-500",    gradient: "from-teal-500/20 to-teal-500/5" },
};

const getCatStyle = (cat?: string) =>
  CATEGORY_STYLES[cat || "General"] || CATEGORY_STYLES.General;

const emptyForm = { title: "", image: "", caption: "", category: "General" };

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

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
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
            {typeof value === "number" ? <Counter value={value} /> : value}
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
function CategoryBadge({ category, size = "sm" }: { category?: string; size?: "sm" | "md" }) {
  const cs = getCatStyle(category);
  const sz = size === "md"
    ? "px-3 py-1.5 text-[10px] rounded-lg"
    : "px-2.5 py-1 text-[9px] rounded-md";
  return (
    <span className={`inline-flex items-center gap-1.5 ${sz} font-black uppercase tracking-[0.14em] border ${cs.chip} whitespace-nowrap`}>
      <span className={`w-1.5 h-1.5 rounded-full ${cs.dot}`} />
      {category || "General"}
    </span>
  );
}

/* ============================================================
 * SUB-COMPONENT: COPY BUTTON
 * ============================================================ */
function CopyButton({
  value, label = "Copy", showLabel = false,
}: {
  value: string; label?: string; showLabel?: boolean;
}) {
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
      className={`shrink-0 inline-flex items-center gap-1.5 rounded-lg bg-[var(--bg-soft)] border border-[var(--border)] text-[var(--fg-muted)] hover:text-[var(--primary)] hover:border-[var(--primary)]/40 transition-all duration-300 ${
        showLabel ? "px-2.5 py-1.5 text-[10px] font-bold" : "p-1.5"
      }`}
    >
      <AnimatePresence mode="wait" initial={false}>
        {copied ? (
          <motion.span key="check" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="inline-flex items-center gap-1.5">
            <CheckCheck className="h-3.5 w-3.5 text-emerald-500" strokeWidth={2.5} />
            {showLabel && "Copied"}
          </motion.span>
        ) : (
          <motion.span key="copy" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="inline-flex items-center gap-1.5">
            <Copy className="h-3.5 w-3.5" strokeWidth={2.5} />
            {showLabel && label}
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
 * SUB-COMPONENT: GALLERY CARD (GRID)
 * ============================================================ */
function GalleryCard({
  img, index, selected, onSelect, onOpen, onDelete, onCopyUrl, onEdit, query,
}: {
  img: GalleryImage; index: number; selected: boolean;
  onSelect: () => void; onOpen: () => void; onDelete: () => void; onEdit: () => void;
  onCopyUrl: () => void; query: string;
}) {
  const cs = getCatStyle(img.category);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.4, delay: (index % 8) * 0.05, ease: EASE }}
      className={`group relative aspect-square rounded-[1.75rem] overflow-hidden border bg-[var(--card)] ring-1 ring-inset ring-white/[0.04] transition-all duration-500 ${
        selected
          ? "border-[var(--primary)] shadow-xl shadow-[var(--primary)]/20 ring-[var(--primary)]/30"
          : "border-[var(--border)] hover:border-[var(--primary)]/40 hover:shadow-2xl hover:shadow-black/[0.08]"
      }`}
    >
      {/* Top hairline */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.15] to-transparent z-20 pointer-events-none" />

      {/* Image */}
      <img
        src={img.image}
        alt={img.title || "Netrokona Collectorate School gallery photo"}
        className="w-full h-full object-cover group-hover:scale-[1.08] transition-transform duration-[900ms] ease-out"
        loading="lazy"
      />

      {/* Category pill top-left (always visible) */}
      {img.category && (
        <div className="absolute top-3 left-3 z-20">
          <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-md backdrop-blur-xl text-[9px] font-black uppercase tracking-[0.14em] text-white bg-white/15 border border-white/25 shadow-lg`}>
            <span className={`w-1.5 h-1.5 rounded-full ${cs.dot}`} />
            {img.category}
          </span>
        </div>
      )}

      {/* Selection checkbox top-right */}
      <button
        onClick={onSelect}
        className={`absolute top-3 right-3 z-30 w-6 h-6 rounded-lg border-2 grid place-items-center transition-all duration-200 ${
          selected
            ? "bg-[var(--primary)] border-[var(--primary)] scale-110"
            : "bg-[var(--card)]/80 border-white/40 hover:border-white/80 backdrop-blur-md opacity-0 group-hover:opacity-100"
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

      {/* Glass overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

      {/* Content on hover */}
      <div className="absolute inset-x-0 bottom-0 p-4 translate-y-4 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-500 z-10">
        <p className="text-white font-bold truncate text-[13px] tracking-tight drop-shadow-md mb-2">
          <Highlight text={img.title} query={query} />
        </p>
        {img.caption && (
          <p className="text-white/70 text-[11px] font-medium truncate mb-2">
            {img.caption}
          </p>
        )}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            <button
              onClick={onOpen}
              className="p-2 rounded-lg bg-white/20 backdrop-blur-md border border-white/30 text-white hover:bg-white/30 hover:scale-110 transition-all duration-300"
              aria-label="Preview"
            >
              <Maximize2 className="h-3.5 w-3.5" strokeWidth={2.5} />
            </button>
            <button
              onClick={onCopyUrl}
              className="p-2 rounded-lg bg-white/20 backdrop-blur-md border border-white/30 text-white hover:bg-white/30 hover:scale-110 transition-all duration-300"
              aria-label="Copy URL"
            >
              <Link2 className="h-3.5 w-3.5" strokeWidth={2.5} />
            </button>
          </div>
          <button
            onClick={onDelete}
            className="p-2 rounded-lg bg-red-500/80 backdrop-blur-md border border-white/20 text-white hover:bg-red-500 hover:scale-110 transition-all duration-300"
            aria-label="Delete"
          >
            <Trash2 className="h-3.5 w-3.5" strokeWidth={2.5} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

/* ============================================================
 * SUB-COMPONENT: GALLERY ROW (LIST)
 * ============================================================ */
function GalleryRow({
  img, index, selected, onSelect, onOpen, onDelete, onCopyUrl, onEdit, query,
}: {
  img: GalleryImage; index: number; selected: boolean;
  onSelect: () => void; onOpen: () => void; onDelete: () => void; onEdit: () => void;
  onCopyUrl: () => void; query: string;
}) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20, transition: { duration: 0.2 } }}
      transition={{ duration: 0.4, delay: (index % 8) * 0.04, ease: EASE }}
      className={`group relative overflow-hidden rounded-2xl border bg-[var(--card)]/70 backdrop-blur-md p-3 flex items-center gap-4 transition-all duration-400 ${
        selected
          ? "border-[var(--primary)] shadow-xl shadow-[var(--primary)]/10"
          : "border-[var(--border)] hover:border-[var(--primary)]/40 hover:shadow-xl hover:shadow-black/[0.05]"
      }`}
    >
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

      <button
        onClick={onOpen}
        className="relative w-16 h-16 rounded-xl overflow-hidden shrink-0 ring-1 ring-inset ring-white/[0.06] group/img"
      >
        <img
          src={img.image}
          alt={img.title || "Netrokona Collectorate School gallery photo"}
          className="w-full h-full object-cover group-hover/img:scale-110 transition-transform duration-700"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-black/0 group-hover/img:bg-black/40 transition-colors flex items-center justify-center">
          <Maximize2 className="h-4 w-4 text-white opacity-0 group-hover/img:opacity-100 transition-opacity" strokeWidth={2.5} />
        </div>
      </button>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1 flex-wrap">
          <h3 className="font-bold tracking-tight truncate group-hover:text-[var(--primary)] transition-colors">
            <Highlight text={img.title} query={query} />
          </h3>
          <CategoryBadge category={img.category} />
        </div>
        {img.caption && (
          <p className="text-xs text-[var(--fg-muted)] font-medium truncate mb-1">
            <Highlight text={img.caption} query={query} />
          </p>
        )}
        <div className="flex items-center gap-2 text-[10px] font-bold text-[var(--fg-muted)]">
          <span className="inline-flex items-center gap-1 tabular-nums">
            <Calendar className="h-2.5 w-2.5" strokeWidth={2.5} />
            {formatDate(img.createdAt)}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <Button variant="ghost" size="sm" onClick={onOpen} className="h-9 w-9 rounded-lg text-[var(--fg-muted)] hover:text-blue-600 hover:bg-blue-500/10 transition-all" title="Preview">
          <Eye className="h-4 w-4" strokeWidth={2.5} />
        </Button>
        <Button variant="ghost" size="sm" onClick={onCopyUrl} className="h-9 w-9 rounded-lg text-[var(--fg-muted)] hover:text-purple-600 hover:bg-purple-500/10 transition-all" title="Copy URL">
          <Link2 className="h-4 w-4" strokeWidth={2.5} />
        </Button>
        <Button variant="ghost" size="sm" onClick={onEdit} className="h-9 w-9 rounded-lg text-[var(--fg-muted)]" title="Edit"><Pencil className="h-4 w-4" strokeWidth={2.5} /></Button>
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
export default function AdminGallery() {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [uploading, setUploading] = useState(false);
  const uploadTokenRef = useRef(0);
  const [saving, setSaving] = useState(false);
  const [uploadedFileSize, setUploadedFileSize] = useState<number | null>(null);

  const [deleting, setDeleting] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<GalleryImage | null>(null);

  const [previewIndex, setPreviewIndex] = useState<number | null>(null);
  const [zoom, setZoom] = useState(1);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [sortKey, setSortKey] = useState<SortKey>("newest");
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
      const r = await api.get<any>("/api/gallery?limit=200");
      setImages(extractArray<GalleryImage>(r));
      if (silent) toast.success("Gallery refreshed");
    } catch (e: any) {
      toast.error(e?.message || "Failed to load gallery");
      if (!silent) setImages([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  /* ----- Stats ----- */
  const stats = useMemo(() => {
    const total = images.length;
    const categories = new Set(images.map((i) => i.category || "General")).size;
    const now = new Date();
    const thisMonth = images.filter((i) => {
      if (!i.createdAt) return false;
      const d = new Date(i.createdAt);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    }).length;
    const withCaption = images.filter((i) => !!i.caption?.trim()).length;
    return { total, categories, thisMonth, withCaption };
  }, [images]);

  /* ----- Categories with counts ----- */
  const categoriesWithCount = useMemo(() => {
    const map = new Map<string, number>();
    images.forEach((img) => {
      const c = img.category || "General";
      map.set(c, (map.get(c) || 0) + 1);
    });
    return map;
  }, [images]);

  /* ----- Filtered + sorted ----- */
  const filtered = useMemo(() => {
    let list = [...images];

    if (categoryFilter !== "All") {
      list = list.filter((i) => (i.category || "General") === categoryFilter);
    }

    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (i) =>
          i.title?.toLowerCase().includes(q) ||
          i.caption?.toLowerCase().includes(q) ||
          i.category?.toLowerCase().includes(q)
      );
    }

    switch (sortKey) {
      case "oldest":
        list.sort((a, b) => new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime());
        break;
      case "title-asc":
        list.sort((a, b) => (a.title || "").localeCompare(b.title || ""));
        break;
      case "title-desc":
        list.sort((a, b) => (b.title || "").localeCompare(a.title || ""));
        break;
      case "newest":
      default:
        list.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
    }

    return list;
  }, [images, categoryFilter, search, sortKey]);

  /* ----- Keyboard shortcuts ----- */
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
      if (e.key === "Escape") {
        setDeleteTarget(null);
        setPreviewIndex(null);
        setZoom(1);
      }
      if (previewIndex !== null && filtered.length > 0) {
        if (e.key === "ArrowRight") {
          setPreviewIndex((i) => (i === null ? null : (i + 1) % filtered.length));
          setZoom(1);
        }
        if (e.key === "ArrowLeft") {
          setPreviewIndex((i) => (i === null ? null : (i - 1 + filtered.length) % filtered.length));
          setZoom(1);
        }
        if (e.key === "+" || e.key === "=") setZoom((z) => Math.min(3, z + 0.25));
        if (e.key === "-") setZoom((z) => Math.max(0.5, z - 0.25));
        if (e.key === "0") setZoom(1);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [previewIndex, filtered.length]);

  const activeFilterCount =
    (categoryFilter !== "All" ? 1 : 0) + (search ? 1 : 0);

  /* ----- Handlers ----- */
  function openAdd() {
    setForm(emptyForm);
    setUploadedFileSize(null);
    setOpen(true);
  }

  function closeDialog() {
    if (saving) return;
    uploadTokenRef.current += 1;
    setUploading(false);
    setOpen(false);
  }

  async function handleFileUpload(file: File) {
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose a JPG, PNG, or WebP image.");
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      toast.error("Image must be 5 MB or smaller.");
      return;
    }

    const tempUrl = URL.createObjectURL(file);
    const prevImage = form.image;
    setForm((f) => ({ ...f, image: tempUrl }));
    setUploadedFileSize(file.size);
    const uploadToken = ++uploadTokenRef.current;
    setUploading(true);

    try {
      const r = await api.upload(file);
      if (uploadToken !== uploadTokenRef.current) return;
      const url = (r as any)?.url || (r as any)?.data?.url || (r as any)?.data;
      if (url) {
        setForm((f) => ({ ...f, image: url }));
        toast.success("Image uploaded");
      } else {
        setForm((f) => ({ ...f, image: prevImage }));
        toast.error("Upload failed: no URL returned");
      }
    } catch (e: any) {
      if (uploadToken !== uploadTokenRef.current) return;
      setForm((f) => ({ ...f, image: prevImage }));
      toast.error(e?.message || "Upload failed");
    } finally {
      if (uploadToken === uploadTokenRef.current) setUploading(false);
    }
  }

  async function save() {
    if (!form.image) return toast.error("Upload an image first");
    if (!form.title.trim()) return toast.error("Enter a title");

    setSaving(true);
    try {
      const payload = {
        title: form.title.trim().slice(0, MAX_TITLE),
        image: form.image,
        caption: form.caption.trim().slice(0, MAX_CAPTION),
        category: form.category || "General",
      };
      if (editingId) await api.patch(`/api/gallery/${editingId}`, payload); else await api.post("/api/gallery", payload);
      toast.success(editingId ? "Gallery image updated" : "Added to gallery");
      setEditingId(null);
      setOpen(false);
      setForm(emptyForm);
      setUploadedFileSize(null);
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
      await api.del(`/api/gallery/${deleteTarget._id}`);
      setImages((prev) => prev.filter((i) => i._id !== deleteTarget._id));
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(deleteTarget._id);
        return next;
      });
      toast.success("Image deleted");
      setDeleteTarget(null);
    } catch (e: any) {
      toast.error(e?.message || "Failed to delete");
    } finally {
      setDeleting(null);
    }
  }

  async function copyUrl(img: GalleryImage) {
    const ok = await copyToClipboard(img.image);
    if (ok) toast.success("Image URL copied");
    else toast.error("Failed to copy URL");
  }

  /* ----- Selection ----- */
  const selectedItems = useMemo(
    () => images.filter((i) => selectedIds.has(i._id)),
    [images, selectedIds]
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

  async function bulkDelete() {
    if (selectedItems.length === 0) return;
    if (!confirm(`Delete ${selectedItems.length} images? This cannot be undone.`)) return;
    setBulkBusy(true);
    let count = 0;
    for (const item of selectedItems) {
      try {
        await api.del(`/api/gallery/${item._id}`);
        count++;
      } catch { /* continue */ }
    }
    setImages((prev) => prev.filter((i) => !selectedIds.has(i._id)));
    toast.success(`${count} image${count !== 1 ? "s" : ""} deleted`);
    setSelectedIds(new Set());
    setBulkBusy(false);
  }

  /* ----- CSV ----- */
  function exportCSV() {
    if (filtered.length === 0) {
      toast.error("Nothing to export");
      return;
    }
    const headers = ["Title", "Category", "Caption", "Image URL", "Uploaded"];
    const rows = filtered.map((i) => [
      i.title, i.category || "General", i.caption || "", i.image, formatDate(i.createdAt),
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `gallery-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${filtered.length} images`);
  }

  function clearFilters() {
    setSearch("");
    setCategoryFilter("All");
  }

  /* ============================================================
   * RENDER
   * ============================================================ */
  return (
    <div className="premium-page-shell relative max-w-7xl mx-auto space-y-6 pb-28 overflow-hidden">

      {/* ================= AMBIENT ================= */}
      <div className="absolute inset-0 -z-10 pointer-events-none overflow-hidden">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-brand-500/[0.05] rounded-full blur-[140px] animate-pulse" style={{ animationDuration: "8s" }} />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-amber-500/[0.04] rounded-full blur-[140px] animate-pulse" style={{ animationDuration: "10s", animationDelay: "2s" }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-pink-500/[0.03] rounded-full blur-[120px]" />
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
              <Camera className="h-3.5 w-3.5" strokeWidth={2.5} />
              Netrokona Collectorate School · Media Library
            </motion.div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tighter leading-[1.05]">
              School{" "}
              <span className="bg-gradient-to-r from-brand-500 via-pink-500 to-amber-500 bg-clip-text text-transparent">
                Gallery
              </span>
            </h1>
            <p className="text-sm font-medium text-[var(--fg-muted)] mt-3 max-w-2xl leading-relaxed">
              Manage the visual story of{" "}
              <strong className="text-[var(--fg)]">Netrokona Collectorate School</strong> — moments, milestones, and memories.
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
              Add Image
            </Button>
          </div>
        </div>
      </motion.div>

      {/* ================= STATS ================= */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
        <StatCard icon={FileImage} label="Total Images" value={stats.total} gradient="from-brand-500/20 to-brand-500/5" delay={0.05} />
        <StatCard icon={Palette} label="Categories" value={stats.categories} gradient="from-pink-500/20 to-pink-500/5" delay={0.10} />
        <StatCard icon={TrendingUp} label="This Month" value={stats.thisMonth} gradient="from-emerald-500/20 to-emerald-500/5" delay={0.15} />
        <StatCard icon={Info} label="With Captions" value={stats.withCaption} gradient="from-amber-500/20 to-amber-500/5" delay={0.20} />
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
            <div className="absolute inset-0 -m-1 rounded-xl bg-gradient-to-r from-brand-500/15 via-transparent to-pink-500/15 opacity-0 group-focus-within:opacity-100 blur-md transition-opacity duration-500 pointer-events-none" />
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--fg-muted)] group-focus-within:text-[var(--primary)] transition-colors duration-300 z-10" strokeWidth={2.5} />
              <input
                ref={searchRef}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by title, caption, or category... (Ctrl+K)"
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
              active={categoryFilter === "All"}
              onClick={() => setCategoryFilter("All")}
              count={stats.total}
            />
            {CATEGORIES.map((c) => {
              const count = categoriesWithCount.get(c) || 0;
              if (count === 0 && categoryFilter !== c) return null;
              return (
                <FilterPill
                  key={c}
                  label={c}
                  active={categoryFilter === c}
                  onClick={() => setCategoryFilter(c)}
                  dot={getCatStyle(c).dot}
                  count={count}
                />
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
              {filtered.length} {filtered.length === 1 ? "image" : "images"}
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
        <div className={viewMode === "grid" ? "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-6" : "space-y-3"}>
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className={`relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md ${viewMode === "grid" ? "aspect-square" : "h-24"}`}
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
      ) : images.length === 0 ? (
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
                <ImageIcon className="h-9 w-9 text-[var(--fg-muted)] opacity-60" strokeWidth={2.5} />
              </div>
            </div>
            <Sparkles className="absolute -top-1 -right-2 h-5 w-5 text-brand-500 animate-pulse" />
          </motion.div>

          <h3 className="relative text-2xl font-bold mb-2 tracking-tight">Gallery is empty</h3>
          <p className="relative text-sm font-medium text-[var(--fg-muted)] mb-6 max-w-md mx-auto">
            Upload your first image to start building the visual story of Netrokona Collectorate School.
          </p>
          <Button
            onClick={openAdd}
            className="relative gradient-brand text-white rounded-xl font-bold shadow-lg shadow-brand-500/25 hover:scale-[1.02] transition-transform h-11 px-6"
          >
            <Plus className="h-4 w-4 mr-2" strokeWidth={2.5} />
            Upload First Image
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
          <h3 className="text-2xl font-bold mb-2 tracking-tight">No matching images</h3>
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
        <motion.div layout className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-6">
          <AnimatePresence mode="popLayout">
            {filtered.map((img, i) => (
              <GalleryCard
                key={img._id}
                img={img}
                index={i}
                selected={selectedIds.has(img._id)}
                onSelect={() => toggleSelect(img._id)}
                onOpen={() => { setPreviewIndex(i); setZoom(1); }}
                onDelete={() => setDeleteTarget(img)}
                onCopyUrl={() => copyUrl(img)}
                onEdit={() => { setEditingId(img._id); setForm({ image: img.image, title: img.title || "", caption: img.caption || "", category: img.category || "General" }); setOpen(true); }}
                query={search}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <motion.div layout className="space-y-3">
          <AnimatePresence mode="popLayout">
            {filtered.map((img, i) => (
              <GalleryRow
                key={img._id}
                img={img}
                index={i}
                selected={selectedIds.has(img._id)}
                onSelect={() => toggleSelect(img._id)}
                onOpen={() => { setPreviewIndex(i); setZoom(1); }}
                onDelete={() => setDeleteTarget(img)}
                onCopyUrl={() => copyUrl(img)}
                onEdit={() => { setEditingId(img._id); setForm({ image: img.image, title: img.title || "", caption: img.caption || "", category: img.category || "General" }); setOpen(true); }}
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

      {/* ================= ADD DIALOG ================= */}
      <Dialog
        open={open}
        onClose={closeDialog}
        title="Upload Gallery Image"
        className="max-w-lg"
      >
        <div className="space-y-5 px-1 pb-4 scrollbar-thin">
          {/* Image uploader */}
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)] ml-1">
              Image <span className="text-red-500">*</span>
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
                <div className="relative aspect-square group">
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
                        <p className="text-xs font-bold text-white/80">Uploading… This can take up to 50 seconds. You can close this dialog.</p>
                      </div>
                    </div>
                  )}
                  {uploadedFileSize !== null && (
                    <div className="absolute top-3 left-3">
                      <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-black/50 backdrop-blur-xl text-white text-[10px] font-black tabular-nums border border-white/20">
                        <FileImage className="h-2.5 w-2.5" strokeWidth={2.5} />
                        {formatBytes(uploadedFileSize)}
                      </span>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="w-full aspect-square flex flex-col items-center justify-center gap-3 text-[var(--fg-muted)] hover:text-[var(--primary)] transition-colors"
                >
                  {uploading ? (
                    <Loader2 className="h-9 w-9 animate-spin text-[var(--primary)]" />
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

          {/* Title */}
          <div className="space-y-2">
            <div className="flex items-center justify-between ml-1">
              <label className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)]">
                Title <span className="text-red-500">*</span>
              </label>
              <span className={`text-[10px] font-bold tabular-nums ${form.title.length > MAX_TITLE ? "text-red-500" : "text-[var(--fg-muted)]/70"}`}>
                {form.title.length} / {MAX_TITLE}
              </span>
            </div>
            <Input
              placeholder="e.g. Annual Science Fair 2026"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value.slice(0, MAX_TITLE) })}
              disabled={uploading || saving}
              maxLength={MAX_TITLE}
              className="h-12 bg-[var(--bg-soft)]/70 border-[var(--border)] focus:ring-2 focus:ring-brand-500/10 transition-all rounded-xl font-bold"
            />
          </div>

          {/* Category */}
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

          {/* Caption */}
          <div className="space-y-2">
            <div className="flex items-center justify-between ml-1">
              <label className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)]">
                Caption (optional)
              </label>
              <span className={`text-[10px] font-bold tabular-nums ${form.caption.length > MAX_CAPTION ? "text-red-500" : "text-[var(--fg-muted)]/70"}`}>
                {form.caption.length} / {MAX_CAPTION}
              </span>
            </div>
            <textarea
              rows={3}
              maxLength={MAX_CAPTION}
              value={form.caption}
              onChange={(e) => setForm({ ...form, caption: e.target.value.slice(0, MAX_CAPTION) })}
              disabled={uploading || saving}
              placeholder="A short description of this image..."
              className="w-full p-4 rounded-xl border border-[var(--border)] bg-[var(--bg-soft)]/70 text-sm font-medium outline-none hover:border-[var(--primary)]/30 focus:border-[var(--primary)]/50 focus:ring-2 focus:ring-brand-500/10 transition-all resize-none leading-relaxed"
            />
          </div>

          {/* Footer */}
          <div className="sticky bottom-0 flex gap-3 pt-4 pb-1 border-t border-[var(--border)] bg-[var(--card)]/95 backdrop-blur-xl">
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
              disabled={uploading || !form.image || !form.title.trim()}
              className="flex-1 h-12 rounded-xl gradient-brand text-white font-bold shadow-lg shadow-brand-500/25 hover:scale-[1.02] transition-transform ring-1 ring-inset ring-white/20"
            >
              {saving ? (
                <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Saving…</>
              ) : (
                <><Check className="h-4 w-4 mr-2" strokeWidth={2.5} /> Save to Gallery</>
              )}
            </Button>
          </div>
        </div>
      </Dialog>

      {/* ================= DELETE CONFIRMATION ================= */}
      <Dialog
        open={!!deleteTarget}
        onClose={() => !deleting && setDeleteTarget(null)}
        title="Delete Image"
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
                from the gallery.
              </p>
            </div>
          </div>

          {deleteTarget?.image && (
            <div className="relative aspect-square rounded-2xl overflow-hidden border border-[var(--border)] max-w-[240px] mx-auto">
              <img src={deleteTarget.image} alt={deleteTarget.title || "Netrokona Collectorate School gallery photo"} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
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

      {/* ================= LIGHTBOX ================= */}
      <AnimatePresence>
        {previewIndex !== null && filtered[previewIndex] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-2xl flex items-center justify-center"
            onClick={() => { setPreviewIndex(null); setZoom(1); }}
          >
            {/* Top bar */}
            <div className="absolute top-0 left-0 right-0 z-30 p-4 sm:p-6 flex items-center justify-between gap-3 bg-gradient-to-b from-black/80 to-transparent">
              <div className="flex items-center gap-3 text-white min-w-0">
                <span className="text-[11px] font-black uppercase tracking-[0.16em] text-white/70 tabular-nums shrink-0">
                  {previewIndex + 1} / {filtered.length}
                </span>
                <span className="w-px h-4 bg-white/20 shrink-0" />
                <span className="text-sm font-bold truncate">{filtered[previewIndex].title}</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={(e) => { e.stopPropagation(); setZoom((z) => Math.max(0.5, z - 0.25)); }}
                  className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all border border-white/15"
                  title="Zoom out (−)"
                >
                  <ZoomOut className="h-4 w-4" strokeWidth={2.5} />
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); setZoom(1); }}
                  className="px-3 py-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all border border-white/15 text-[10px] font-black tabular-nums min-w-[52px] text-center"
                  title="Reset zoom (0)"
                >
                  {Math.round(zoom * 100)}%
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); setZoom((z) => Math.min(3, z + 0.25)); }}
                  className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all border border-white/15"
                  title="Zoom in (+)"
                >
                  <ZoomIn className="h-4 w-4" strokeWidth={2.5} />
                </button>
                <span className="w-px h-6 bg-white/20 mx-1" />
                <button
                  onClick={(e) => { e.stopPropagation(); void copyUrl(filtered[previewIndex]); }}
                  className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all border border-white/15"
                  title="Copy URL"
                >
                  <Link2 className="h-4 w-4" strokeWidth={2.5} />
                </button>
                <a
                  href={filtered[previewIndex].image}
                  download
                  onClick={(e) => e.stopPropagation()}
                  className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all border border-white/15"
                  title="Download"
                >
                  <Download className="h-4 w-4" strokeWidth={2.5} />
                </a>
                <button
                  onClick={(e) => { e.stopPropagation(); setPreviewIndex(null); setZoom(1); }}
                  className="p-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white transition-all border border-white/20 hover:scale-110"
                  title="Close (ESC)"
                >
                  <X className="h-5 w-5" strokeWidth={2.5} />
                </button>
              </div>
            </div>

            {/* Nav arrows */}
            {filtered.length > 1 && (
              <>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setPreviewIndex((i) => i === null ? null : (i - 1 + filtered.length) % filtered.length);
                    setZoom(1);
                  }}
                  className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 z-20 p-3 sm:p-4 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all duration-300 border border-white/20 backdrop-blur-xl hover:scale-110"
                  aria-label="Previous"
                >
                  <ChevronLeft className="h-6 w-6" strokeWidth={2.5} />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setPreviewIndex((i) => i === null ? null : (i + 1) % filtered.length);
                    setZoom(1);
                  }}
                  className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 z-20 p-3 sm:p-4 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all duration-300 border border-white/20 backdrop-blur-xl hover:scale-110"
                  aria-label="Next"
                >
                  <ChevronRight className="h-6 w-6" strokeWidth={2.5} />
                </button>
              </>
            )}

            {/* Image */}
            <motion.img
              key={filtered[previewIndex]._id}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: zoom, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ duration: 0.3, ease: EASE }}
              src={filtered[previewIndex].image}
              alt={filtered[previewIndex].title || "Netrokona Collectorate School gallery photo"}
              className="max-w-[90vw] max-h-[80vh] object-contain select-none rounded-2xl shadow-2xl shadow-black/50"
              onClick={(e) => e.stopPropagation()}
              draggable={false}
            />

            {/* Bottom info */}
            <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6 bg-gradient-to-t from-black/90 to-transparent">
              <div className="max-w-2xl mx-auto text-center">
                <p className="text-white font-black text-lg mb-1">{filtered[previewIndex].title}</p>
                {filtered[previewIndex].caption && (
                  <p className="text-white/70 text-sm font-medium mb-3">{filtered[previewIndex].caption}</p>
                )}
                <div className="flex items-center justify-center gap-3 text-[10px] font-bold text-white/60 flex-wrap">
                  <CategoryBadge category={filtered[previewIndex].category} />
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3 w-3" strokeWidth={2.5} />
                    {formatDateLong(filtered[previewIndex].createdAt)}
                  </span>
                  <span className="w-1 h-1 rounded-full bg-white/40" />
                  <kbd className="px-1.5 py-0.5 rounded border border-white/20 bg-white/10 font-mono text-[9px]">ESC</kbd>
                  <span>close</span>
                  {filtered.length > 1 && (
                    <>
                      <kbd className="px-1.5 py-0.5 rounded border border-white/20 bg-white/10 font-mono text-[9px]">←</kbd>
                      <kbd className="px-1.5 py-0.5 rounded border border-white/20 bg-white/10 font-mono text-[9px]">→</kbd>
                      <span>navigate</span>
                    </>
                  )}
                  <kbd className="px-1.5 py-0.5 rounded border border-white/20 bg-white/10 font-mono text-[9px]">+</kbd>
                  <kbd className="px-1.5 py-0.5 rounded border border-white/20 bg-white/10 font-mono text-[9px]">−</kbd>
                  <span>zoom</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
