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
  Award, Plus, Trash2, Upload, Search, X,
  ImagePlus, Loader2, Sparkles, Trophy, Medal, Star,
  Calendar, LayoutGrid, List, Pencil, Eye,
  TrendingUp, Image as ImageIcon, Zap, Crown, Target,
  Tag, Hash, Check, ChevronDown, Filter,
  AlertCircle, RefreshCw, Clock, ArrowRight,
  Copy, CheckCheck,
} from "lucide-react";

/* ============================================================
 *  TYPES
 * ============================================================ */
type Achievement = {
  _id: string;
  title: string;
  year?: string;
  description?: string;
  image?: string | null;
  category?: string;
  createdAt?: string | Date;
  updatedAt?: string | Date;
};

type ViewMode = "grid" | "list";
type SortKey = "newest" | "oldest" | "title-asc" | "title-desc";

/* ============================================================
 *  CONSTANTS
 * ============================================================ */
const CATEGORIES = [
  "General", "Academic", "Sports", "Cultural", "Science",
  "Debate", "Olympiad", "Leadership", "Community Service", "Arts",
];

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: "newest", label: "Newest First" },
  { key: "oldest", label: "Oldest First" },
  { key: "title-asc", label: "Title A → Z" },
  { key: "title-desc", label: "Title Z → A" },
];

const CURRENT_YEAR = new Date().getFullYear();
const YEAR_OPTIONS = Array.from({ length: 15 }, (_, i) => String(CURRENT_YEAR - i));

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const MAX_DESC_LENGTH = 500;

const emptyForm = {
  title: "",
  year: String(CURRENT_YEAR),
  description: "",
  image: "",
  category: "General",
};

const EASE = [0.22, 1, 0.36, 1] as const;

const CATEGORY_STYLES: Record<string, { chip: string; dot: string; gradient: string }> = {
  General:            { chip: "bg-slate-500/10 text-slate-600 border-slate-500/20",     dot: "bg-slate-500",   gradient: "from-slate-500/20 to-slate-500/5" },
  Academic:           { chip: "bg-blue-500/10 text-blue-600 border-blue-500/20",        dot: "bg-blue-500",    gradient: "from-blue-500/20 to-blue-500/5" },
  Sports:             { chip: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20", dot: "bg-emerald-500", gradient: "from-emerald-500/20 to-emerald-500/5" },
  Cultural:           { chip: "bg-pink-500/10 text-pink-600 border-pink-500/20",        dot: "bg-pink-500",    gradient: "from-pink-500/20 to-pink-500/5" },
  Science:            { chip: "bg-purple-500/10 text-purple-600 border-purple-500/20",  dot: "bg-purple-500",  gradient: "from-purple-500/20 to-purple-500/5" },
  Debate:             { chip: "bg-orange-500/10 text-orange-600 border-orange-500/20",  dot: "bg-orange-500",  gradient: "from-orange-500/20 to-orange-500/5" },
  Olympiad:           { chip: "bg-amber-500/10 text-amber-600 border-amber-500/20",     dot: "bg-amber-500",   gradient: "from-amber-500/20 to-amber-500/5" },
  Leadership:         { chip: "bg-indigo-500/10 text-indigo-600 border-indigo-500/20",  dot: "bg-indigo-500",  gradient: "from-indigo-500/20 to-indigo-500/5" },
  "Community Service":{ chip: "bg-teal-500/10 text-teal-600 border-teal-500/20",        dot: "bg-teal-500",    gradient: "from-teal-500/20 to-teal-500/5" },
  Arts:               { chip: "bg-rose-500/10 text-rose-600 border-rose-500/20",        dot: "bg-rose-500",    gradient: "from-rose-500/20 to-rose-500/5" },
};

const getCatStyle = (cat?: string) => CATEGORY_STYLES[cat || "General"] || CATEGORY_STYLES.General;

/* ============================================================
 *  SUB-COMPONENT: STAT CARD
 * ============================================================ */
function StatCard({
  icon: Icon,
  label,
  value,
  gradient,
  delay = 0,
}: {
  icon: any;
  label: string;
  value: string | number;
  gradient: string;
  delay?: number;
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
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)] mb-2">
            {label}
          </p>
          <p className="text-3xl font-black tracking-tight bg-gradient-to-br from-[var(--fg)] to-[var(--fg-muted)] bg-clip-text text-transparent">
            {value}
          </p>
        </div>
        <div className={`p-2.5 rounded-xl bg-gradient-to-br ${gradient} border border-white/10 shadow-sm group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500`}>
          <Icon className="h-4 w-4 text-[var(--fg)]" strokeWidth={2.5} />
        </div>
      </div>
    </motion.div>
  );
}

/* ============================================================
 *  SUB-COMPONENT: FILTER PILL
 * ============================================================ */
function FilterPill({
  label,
  active,
  onClick,
  dot,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  dot?: string;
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
 *  SUB-COMPONENT: ACHIEVEMENT CARD (GRID)
 * ============================================================ */
function AchievementCard({
  a,
  index,
  onEdit,
  onDelete,
  onPreview,
  deleting,
}: {
  a: Achievement;
  index: number;
  onEdit: (a: Achievement) => void;
  onDelete: (a: Achievement) => void;
  onPreview: (a: Achievement) => void;
  deleting: boolean;
}) {
  const cs = getCatStyle(a.category);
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

      {/* IMAGE */}
      <div className="relative h-48 bg-gradient-to-br from-amber-500/10 to-transparent overflow-hidden">
        {a.image ? (
          <img
            src={a.image}
            alt={a.title}
            className="w-full h-full object-cover group-hover:scale-[1.08] transition-transform duration-[900ms] ease-out"
          />
        ) : (
          <div className="w-full h-full grid place-items-center bg-gradient-to-br from-[var(--bg-soft)] to-transparent">
            <Trophy className="h-14 w-14 text-amber-500/30" strokeWidth={1.5} />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60 group-hover:opacity-85 transition-opacity duration-500 pointer-events-none" />

        {/* Year badge */}
        {a.year && (
          <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/15 backdrop-blur-xl border border-white/25 text-[10px] font-black uppercase tracking-[0.14em] text-white shadow-lg shadow-black/20 ring-1 ring-inset ring-white/20">
            <Calendar className="h-3 w-3" strokeWidth={2.5} />
            {a.year}
          </span>
        )}

        {/* Category badge */}
        {a.category && (
          <span className={`absolute top-4 right-4 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg backdrop-blur-xl text-[10px] font-black uppercase tracking-[0.14em] shadow-lg shadow-black/20 ring-1 ring-inset ring-white/20 bg-white/15 text-white border border-white/25`}>
            <span className={`w-1.5 h-1.5 rounded-full ${cs.dot}`} />
            {a.category}
          </span>
        )}

        {/* Hover quick actions */}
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
            <Pencil className="h-4 w-4" strokeWidth={2.5} />
          </button>
        </div>
      </div>

      {/* CONTENT */}
      <div className="p-5 flex-1 flex flex-col">
        <h3 className="font-bold text-lg tracking-tight line-clamp-1 group-hover:text-[var(--primary)] transition-colors duration-300">
          {a.title}
        </h3>
        <p className="text-sm text-[var(--fg-muted)] mt-2 line-clamp-3 min-h-[60px] leading-relaxed font-medium">
          {a.description || "No description provided."}
        </p>

        <div className="mt-auto pt-4 border-t border-[var(--border)] flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--fg-muted)]/70 inline-flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {a.createdAt ? new Date(a.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—"}
          </span>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onEdit(a)}
              className="h-8 px-2.5 rounded-lg text-[var(--fg-muted)] hover:text-[var(--primary)] hover:bg-[var(--primary)]/10 transition-all duration-300"
            >
              <Pencil className="h-3.5 w-3.5" strokeWidth={2.5} />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDelete(a)}
              disabled={deleting}
              className="h-8 px-2.5 rounded-lg text-[var(--fg-muted)] hover:text-red-500 hover:bg-red-500/10 transition-all duration-300"
            >
              {deleting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" strokeWidth={2.5} />}
            </Button>
          </div>
        </div>
      </div>
    </motion.article>
  );
}

/* ============================================================
 *  SUB-COMPONENT: ACHIEVEMENT LIST ITEM
 * ============================================================ */
function AchievementListItem({
  a,
  index,
  onEdit,
  onDelete,
  onPreview,
  deleting,
}: {
  a: Achievement;
  index: number;
  onEdit: (a: Achievement) => void;
  onDelete: (a: Achievement) => void;
  onPreview: (a: Achievement) => void;
  deleting: boolean;
}) {
  const cs = getCatStyle(a.category);
  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      transition={{ duration: 0.4, delay: (index % 8) * 0.04, ease: EASE }}
      className="group relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-md p-4 flex items-center gap-4 hover:border-[var(--primary)]/40 hover:shadow-xl hover:shadow-black/[0.05] transition-all duration-400"
    >
      <div className={`absolute inset-y-0 left-0 w-1 bg-gradient-to-b ${cs.gradient} opacity-60 group-hover:opacity-100 transition-opacity`} />
      <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-gradient-to-br from-amber-500/10 to-transparent flex-shrink-0 ring-1 ring-inset ring-white/[0.06]">
        {a.image ? (
          <img src={a.image} alt={a.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
        ) : (
          <div className="w-full h-full grid place-items-center">
            <Trophy className="h-8 w-8 text-amber-500/30" strokeWidth={1.5} />
          </div>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <h3 className="font-bold tracking-tight truncate group-hover:text-[var(--primary)] transition-colors">{a.title}</h3>
          {a.year && (
            <span className="text-[10px] font-black text-[var(--fg-muted)] bg-[var(--bg-soft)] px-2 py-0.5 rounded-md border border-[var(--border)]">
              {a.year}
            </span>
          )}
        </div>
        <p className="text-sm text-[var(--fg-muted)] line-clamp-1 font-medium">{a.description || "No description."}</p>
        {a.category && (
          <span className={`inline-flex items-center gap-1.5 mt-1.5 text-[10px] font-black uppercase tracking-[0.12em] px-2 py-0.5 rounded-md border ${cs.chip}`}>
            <span className={`w-1 h-1 rounded-full ${cs.dot}`} />
            {a.category}
          </span>
        )}
      </div>
      <div className="flex items-center gap-1 flex-shrink-0">
        <Button variant="ghost" size="sm" onClick={() => onPreview(a)} className="h-9 w-9 rounded-lg text-[var(--fg-muted)] hover:text-[var(--primary)] hover:bg-[var(--primary)]/10 transition-all">
          <Eye className="h-4 w-4" strokeWidth={2.5} />
        </Button>
        <Button variant="ghost" size="sm" onClick={() => onEdit(a)} className="h-9 w-9 rounded-lg text-[var(--fg-muted)] hover:text-[var(--primary)] hover:bg-[var(--primary)]/10 transition-all">
          <Pencil className="h-4 w-4" strokeWidth={2.5} />
        </Button>
        <Button variant="ghost" size="sm" onClick={() => onDelete(a)} disabled={deleting} className="h-9 w-9 rounded-lg text-[var(--fg-muted)] hover:text-red-500 hover:bg-red-500/10 transition-all">
          {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" strokeWidth={2.5} />}
        </Button>
      </div>
    </motion.div>
  );
}

/* ============================================================
 *  MAIN COMPONENT
 * ============================================================ */
export default function AdminAchievementsPage() {
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<any>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Achievement | null>(null);
  const [previewTarget, setPreviewTarget] = useState<Achievement | null>(null);

  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [activeYear, setActiveYear] = useState<string>("All");
  const [sortKey, setSortKey] = useState<SortKey>("newest");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");

  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  /* ------------- LOAD ------------- */
  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      const r = await api.get<any>("/api/achievements?limit=100");
      const data = extractArray<any>(r);
      setAchievements(data);
      if (silent) toast.success("Achievements refreshed");
    } catch (e) {
      if (!silent) setAchievements([]);
      if (silent) toast.error("Refresh failed");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  /* ------------- COMPUTED ------------- */
  const stats = useMemo(() => {
    const total = achievements.length;
    const thisYear = achievements.filter((a) => String(a.year) === String(CURRENT_YEAR)).length;
    const cats = new Set(achievements.map((a) => a.category || "General")).size;
    const withImages = achievements.filter((a) => !!a.image).length;
    return { total, thisYear, cats, withImages };
  }, [achievements]);

  const filtered = useMemo(() => {
    let list = [...achievements];

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter((a) =>
        [a.title, a.year, a.description, a.category]
          .filter(Boolean)
          .some((v) => String(v).toLowerCase().includes(q))
      );
    }

    if (activeCategory !== "All") {
      list = list.filter((a) => (a.category || "General") === activeCategory);
    }

    if (activeYear !== "All") {
      list = list.filter((a) => String(a.year) === activeYear);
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
      case "newest":
      default:
        list.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
        break;
    }

    return list;
  }, [achievements, search, activeCategory, activeYear, sortKey]);

  /* ------------- HANDLERS ------------- */
  function openAdd() {
    setForm(emptyForm);
    setEditingId(null);
    setOpen(true);
  }

  function openEdit(a: Achievement) {
    setForm({
      title: a.title || "",
      year: a.year || String(CURRENT_YEAR),
      description: a.description || "",
      image: a.image || "",
      category: a.category || "General",
    });
    setEditingId(a._id);
    setOpen(true);
  }

  function closeDialog() {
    if (saving || uploading) return;
    setOpen(false);
  }

  async function handleFileUpload(file: File) {
    if (!file.type.startsWith("image/")) {
      toast.error("Choose a JPG, PNG, or WebP image.");
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      toast.error("Image must be ≤ 5 MB.");
      return;
    }

    const tempUrl = URL.createObjectURL(file);
    setForm((f: any) => ({ ...f, image: tempUrl }));
    setUploading(true);
    try {
      const r = await api.upload(file);
      const url = (r as any)?.url || (r as any)?.data?.url || (r as any)?.data;
      if (url) {
        setForm((f: any) => ({ ...f, image: url }));
        toast.success("Image uploaded");
      } else {
        setForm((f: any) => ({ ...f, image: "" }));
        toast.error("Upload failed");
      }
    } catch (e: any) {
      setForm((f: any) => ({ ...f, image: "" }));
      toast.error(e?.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function save() {
    if (!form.title.trim()) return toast.error("Title required");
    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        year: form.year.trim(),
        description: form.description.trim(),
        image: form.image || null,
        category: form.category || "General",
      };

      if (editingId) {
        await api.patch(`/api/achievements/${editingId}`, payload);
        toast.success("Achievement updated");
      } else {
        await api.post("/api/achievements", payload);
        toast.success("Achievement published");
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
      await api.del(`/api/achievements/${deleteTarget._id}`);
      setAchievements((prev) => prev.filter((x) => x._id !== deleteTarget._id));
      toast.success("Achievement deleted");
      setDeleteTarget(null);
    } catch (e: any) {
      toast.error(e?.message || "Failed to delete");
    } finally {
      setDeleting(null);
    }
  }

  const activeFilterCount =
    (activeCategory !== "All" ? 1 : 0) + (activeYear !== "All" ? 1 : 0) + (search ? 1 : 0);

  /* ============================================================
   *  RENDER
   * ============================================================ */
  return (
    <div className="premium-page-shell relative max-w-7xl mx-auto space-y-6 pb-24 overflow-hidden">

      {/* ================= AMBIENT BACKGROUND ================= */}
      <div className="absolute inset-0 -z-10 pointer-events-none overflow-hidden">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-amber-500/[0.05] rounded-full blur-[140px] animate-pulse" style={{ animationDuration: "8s" }} />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-brand-500/[0.05] rounded-full blur-[140px] animate-pulse" style={{ animationDuration: "10s", animationDelay: "2s" }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-purple-500/[0.03] rounded-full blur-[120px]" />
      </div>

      {/* ================= HEADER ================= */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: EASE }}
        className="relative overflow-hidden rounded-[2rem] border border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-xl p-6 sm:p-8 shadow-2xl shadow-black/[0.04]"
      >
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-amber-500/50 to-transparent pointer-events-none" />
        <div className="absolute -top-16 -right-16 w-56 h-56 bg-amber-500/[0.08] rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-56 h-56 bg-brand-500/[0.06] rounded-full blur-3xl pointer-events-none" />

        {/* Sparkles */}
        <Sparkles className="absolute top-8 right-20 h-4 w-4 text-amber-500/40 animate-pulse" />
        <Star className="absolute bottom-10 right-32 h-3 w-3 text-amber-500/30 animate-pulse" style={{ animationDelay: "1s" }} />

        <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="flex-1 min-w-0">
            <motion.div
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.15, ease: EASE }}
              className="inline-flex items-center gap-2 mb-3 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 ring-1 ring-inset ring-white/[0.04] text-[10px] font-black text-amber-600 uppercase tracking-[0.2em]"
            >
              <Crown className="h-3.5 w-3.5" strokeWidth={2.5} />
              Netrokona Collectorate School · Honors & Distinctions
            </motion.div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tighter leading-[1.05]">
              Achievements{" "}
              <span className="bg-gradient-to-r from-amber-500 via-amber-600 to-brand-500 bg-clip-text text-transparent">
                Management
              </span>
            </h1>
            <p className="text-sm font-medium text-[var(--fg-muted)] mt-3 max-w-2xl leading-relaxed">
              Publish, curate, and celebrate the awards, milestones, and accomplishments of{" "}
              <strong className="text-[var(--fg)]">Netrokona Collectorate School</strong> — the only secondary school run by Netrokona District Administration.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <Button
              onClick={() => load(true)}
              disabled={refreshing || loading}
              variant="outline"
              size="lg"
              className="rounded-xl font-bold border-[var(--border)] hover:border-[var(--primary)]/40 transition-all duration-300"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? "animate-spin" : ""}`} strokeWidth={2.5} />
              Refresh
            </Button>
            <Button
              onClick={openAdd}
              size="lg"
              className="relative gradient-brand shadow-lg shadow-brand-500/25 hover:shadow-xl hover:shadow-brand-500/30 hover:scale-[1.02] transition-all duration-300 rounded-xl font-bold group overflow-hidden ring-1 ring-inset ring-white/20"
            >
              <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
              <Plus className="h-4 w-4 mr-2 relative" strokeWidth={2.5} />
              Add Achievement
            </Button>
          </div>
        </div>
      </motion.div>

      {/* ================= STATS DASHBOARD ================= */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
        <StatCard icon={Award}    label="Total Achievements" value={stats.total}      gradient="from-amber-500/20 to-amber-500/5"   delay={0.05} />
        <StatCard icon={TrendingUp} label="This Year"        value={stats.thisYear}   gradient="from-emerald-500/20 to-emerald-500/5" delay={0.10} />
        <StatCard icon={Tag}      label="Categories"          value={stats.cats}       gradient="from-purple-500/20 to-purple-500/5" delay={0.15} />
        <StatCard icon={ImageIcon} label="With Images"        value={stats.withImages} gradient="from-blue-500/20 to-blue-500/5"     delay={0.20} />
      </div>

      {/* ================= TOOLBAR ================= */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.25, ease: EASE }}
        className="relative rounded-2xl border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-xl p-4 shadow-sm space-y-4"
      >
        {/* ROW 1 — search + filters */}
        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          {/* Search */}
          <div className="relative flex-1 group">
            <div className="absolute inset-0 -m-1 rounded-xl bg-gradient-to-r from-brand-500/15 via-transparent to-amber-500/15 opacity-0 group-focus-within:opacity-100 blur-md transition-opacity duration-500 pointer-events-none" />
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--fg-muted)] group-focus-within:text-[var(--primary)] transition-colors duration-300 z-10" strokeWidth={2.5} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search achievements by title, description, or category..."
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

          {/* Year dropdown */}
          <div className="relative">
            <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--fg-muted)] pointer-events-none z-10" strokeWidth={2.5} />
            <select
              value={activeYear}
              onChange={(e) => setActiveYear(e.target.value)}
              className="appearance-none pl-10 pr-10 h-11 min-w-[130px] rounded-xl border border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-md text-sm font-bold outline-none hover:border-[var(--primary)]/30 focus:border-[var(--primary)]/50 focus:ring-2 focus:ring-brand-500/10 transition-all duration-300 cursor-pointer"
            >
              <option value="All">All Years</option>
              {YEAR_OPTIONS.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--fg-muted)] pointer-events-none" strokeWidth={2.5} />
          </div>

          {/* Sort dropdown */}
          <div className="relative">
            <Filter className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--fg-muted)] pointer-events-none z-10" strokeWidth={2.5} />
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
              label="All"
              active={activeCategory === "All"}
              onClick={() => setActiveCategory("All")}
            />
            {CATEGORIES.map((c) => (
              <FilterPill
                key={c}
                label={c}
                active={activeCategory === c}
                onClick={() => setActiveCategory(c)}
                dot={getCatStyle(c).dot}
              />
            ))}
          </div>
          <div className="flex items-center gap-2 text-xs font-bold text-[var(--fg-muted)] flex-shrink-0">
            <span className="inline-flex items-center gap-1.5">
              <Hash className="h-3.5 w-3.5" strokeWidth={2.5} />
              {filtered.length} {filtered.length === 1 ? "result" : "results"}
            </span>
            {activeFilterCount > 0 && (
              <>
                <span className="opacity-40">·</span>
                <button
                  onClick={() => { setSearch(""); setActiveCategory("All"); setActiveYear("All"); }}
                  className="text-[var(--primary)] hover:underline"
                >
                  Clear {activeFilterCount} filter{activeFilterCount > 1 ? "s" : ""}
                </button>
              </>
            )}
          </div>
        </div>
      </motion.div>

      {/* ================= CONTENT ================= */}
      {loading ? (
        <div className={viewMode === "grid" ? "grid md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6" : "space-y-3"}>
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className={`relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md ${viewMode === "grid" ? "h-72" : "h-24"}`}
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
          transition={{ duration: 0.55, ease: EASE }}
          className="relative py-20 text-center border-2 border-dashed border-[var(--border)] rounded-[2.5rem] bg-[var(--card)]/40 backdrop-blur-md overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-amber-500/[0.02] via-transparent to-brand-500/[0.02] pointer-events-none" />
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            className="relative inline-block mb-6"
          >
            <div className="relative p-6 rounded-3xl bg-gradient-to-br from-amber-500/10 to-brand-500/10 border border-[var(--border)] shadow-xl">
              {search || activeFilterCount ? (
                <Search className="h-14 w-14 text-[var(--fg-muted)] opacity-50" strokeWidth={1.5} />
              ) : (
                <Trophy className="h-14 w-14 text-amber-500/50" strokeWidth={1.5} />
              )}
              <Sparkles className="absolute -top-2 -right-2 h-5 w-5 text-amber-500 animate-pulse" />
            </div>
          </motion.div>
          <h3 className="relative text-xl font-black tracking-tight mb-2">
            {search || activeFilterCount ? "No matching achievements" : "No achievements yet"}
          </h3>
          <p className="relative text-sm text-[var(--fg-muted)] font-medium max-w-md mx-auto mb-6">
            {search || activeFilterCount
              ? "Try adjusting your search or filters to find what you're looking for."
              : "Start by publishing your school's first achievement — an award, a milestone, or a story worth celebrating."}
          </p>
          <div className="relative flex items-center justify-center gap-2.5 flex-wrap">
            {activeFilterCount > 0 && (
              <Button
                variant="outline"
                onClick={() => { setSearch(""); setActiveCategory("All"); setActiveYear("All"); }}
                className="rounded-xl font-bold"
              >
                <X className="h-4 w-4 mr-2" strokeWidth={2.5} />
                Clear Filters
              </Button>
            )}
            <Button
              onClick={openAdd}
              className="gradient-brand text-white rounded-xl font-bold shadow-lg shadow-brand-500/25 hover:scale-[1.02] transition-transform"
            >
              <Plus className="h-4 w-4 mr-2" strokeWidth={2.5} />
              Add Achievement
            </Button>
          </div>
        </motion.div>
      ) : viewMode === "grid" ? (
        <motion.div layout className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
          <AnimatePresence mode="popLayout">
            {filtered.map((a, i) => (
              <AchievementCard
                key={a._id}
                a={a}
                index={i}
                onEdit={openEdit}
                onDelete={setDeleteTarget}
                onPreview={setPreviewTarget}
                deleting={deleting === a._id}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <motion.div layout className="space-y-3">
          <AnimatePresence mode="popLayout">
            {filtered.map((a, i) => (
              <AchievementListItem
                key={a._id}
                a={a}
                index={i}
                onEdit={openEdit}
                onDelete={setDeleteTarget}
                onPreview={setPreviewTarget}
                deleting={deleting === a._id}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      {/* ================= ADD / EDIT DIALOG ================= */}
      <Dialog
        open={open}
        onClose={closeDialog}
        title={editingId ? "Edit Achievement" : "Add Achievement"}
        className="max-w-2xl"
      >
        <div className="space-y-5 max-h-[75vh] overflow-y-auto px-1 pb-4 scrollbar-thin">
          {/* Title */}
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)] ml-1">
              Title <span className="text-red-500">*</span>
            </label>
            <Input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g., Champion — National Science Olympiad 2025"
              disabled={saving}
              className="h-12 bg-[var(--bg-soft)]/70 border-[var(--border)] focus:ring-2 focus:ring-brand-500/10 transition-all rounded-xl font-medium"
            />
          </div>

          {/* Category + Year grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                Year
              </label>
              <div className="relative">
                <select
                  value={form.year}
                  onChange={(e) => setForm({ ...form, year: e.target.value })}
                  disabled={saving}
                  className="appearance-none w-full h-12 pl-4 pr-10 rounded-xl border border-[var(--border)] bg-[var(--bg-soft)]/70 text-sm font-bold outline-none hover:border-[var(--primary)]/30 focus:border-[var(--primary)]/50 focus:ring-2 focus:ring-brand-500/10 transition-all cursor-pointer"
                >
                  {YEAR_OPTIONS.map((y) => (
                    <option key={y} value={y}>{y}</option>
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
              <span className={`text-[10px] font-bold ${form.description.length > MAX_DESC_LENGTH ? "text-red-500" : "text-[var(--fg-muted)]/70"}`}>
                {form.description.length} / {MAX_DESC_LENGTH}
              </span>
            </div>
            <Textarea
              rows={4}
              maxLength={MAX_DESC_LENGTH}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              disabled={saving}
              placeholder="Describe the achievement — who, what, when, and why it matters..."
              className="p-4 rounded-xl border border-[var(--border)] bg-[var(--bg-soft)]/70 text-sm font-medium outline-none hover:border-[var(--primary)]/30 focus:border-[var(--primary)]/50 focus:ring-2 focus:ring-brand-500/10 transition-all resize-none leading-relaxed"
            />
          </div>

          {/* Image uploader */}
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
                <div className="relative aspect-[16/10] group">
                  <img src={form.image} alt="Preview" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3 backdrop-blur-sm">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploading}
                      className="rounded-lg bg-white/10 text-white border-white/30 hover:bg-white/20"
                    >
                      <Upload className="h-4 w-4 mr-2" /> Replace
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setForm({ ...form, image: "" })}
                      disabled={uploading}
                      className="rounded-lg text-red-400 border-red-400/40 hover:bg-red-500/20"
                    >
                      <Trash2 className="h-4 w-4 mr-2" /> Remove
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
                  className="w-full aspect-[16/10] flex flex-col items-center justify-center gap-3 text-[var(--fg-muted)] hover:text-[var(--primary)] transition-colors"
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

          {/* Footer actions */}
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
              disabled={uploading || !form.title.trim() || form.description.length > MAX_DESC_LENGTH}
              className="flex-1 h-12 rounded-xl gradient-brand text-white font-bold shadow-lg shadow-brand-500/25 hover:scale-[1.02] transition-transform ring-1 ring-inset ring-white/20"
            >
              {saving ? (
                <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Saving…</>
              ) : (
                <><Check className="h-4 w-4 mr-2" strokeWidth={2.5} /> {editingId ? "Update" : "Publish"}</>
              )}
            </Button>
          </div>
        </div>
      </Dialog>

      {/* ================= DELETE CONFIRMATION ================= */}
      <Dialog
        open={!!deleteTarget}
        onClose={() => !deleting && setDeleteTarget(null)}
        title="Delete Achievement"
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
                from Netrokona Collectorate School's achievements.
              </p>
            </div>
          </div>

          {deleteTarget?.image && (
            <div className="relative aspect-[16/9] rounded-xl overflow-hidden border border-[var(--border)]">
              <img src={deleteTarget.image} alt={deleteTarget.title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <div className="absolute bottom-3 left-3 right-3">
                <p className="text-white font-bold text-sm truncate">{deleteTarget.title}</p>
                {deleteTarget.year && <p className="text-white/70 text-xs font-bold">{deleteTarget.year}</p>}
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

      {/* ================= PREVIEW DIALOG ================= */}
      <Dialog
        open={!!previewTarget}
        onClose={() => setPreviewTarget(null)}
        title={previewTarget?.title || "Achievement Preview"}
        className="max-w-3xl"
      >
        {previewTarget && (
          <div className="space-y-4 p-1">
            {previewTarget.image && (
              <div className="relative aspect-[16/9] rounded-2xl overflow-hidden border border-[var(--border)] group">
                <img src={previewTarget.image} alt={previewTarget.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                {previewTarget.category && (
                  <span className={`absolute top-4 left-4 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg backdrop-blur-xl text-[10px] font-black uppercase tracking-[0.14em] text-white bg-white/15 border border-white/25`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${getCatStyle(previewTarget.category).dot}`} />
                    {previewTarget.category}
                  </span>
                )}
                {previewTarget.year && (
                  <span className="absolute top-4 right-4 px-2.5 py-1 rounded-lg bg-white/15 backdrop-blur-xl border border-white/25 text-[10px] font-black uppercase tracking-[0.14em] text-white">
                    {previewTarget.year}
                  </span>
                )}
              </div>
            )}
            <div>
              <h3 className="text-xl font-black tracking-tight mb-2">{previewTarget.title}</h3>
              <p className="text-sm text-[var(--fg-muted)] leading-relaxed font-medium whitespace-pre-wrap">
                {previewTarget.description || "No description provided."}
              </p>
            </div>
            <div className="flex items-center gap-4 pt-4 border-t border-[var(--border)] text-xs font-bold text-[var(--fg-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" strokeWidth={2.5} />
                Year: {previewTarget.year || "—"}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" strokeWidth={2.5} />
                Added {previewTarget.createdAt ? new Date(previewTarget.createdAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }) : "—"}
              </span>
            </div>
            <div className="flex gap-3 pt-2">
              <Button
                variant="outline"
                onClick={() => { setPreviewTarget(null); openEdit(previewTarget); }}
                className="flex-1 h-11 rounded-xl font-bold"
              >
                <Pencil className="h-4 w-4 mr-2" strokeWidth={2.5} /> Edit
              </Button>
              <Button
                onClick={() => setPreviewTarget(null)}
                className="flex-1 h-11 rounded-xl gradient-brand text-white font-bold"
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