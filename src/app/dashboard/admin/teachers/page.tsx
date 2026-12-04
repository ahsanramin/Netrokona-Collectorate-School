"use client";

/* Aurum Prime X dashboard layer — premium navy, emerald, gold and cream design. */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { api, extractArray } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Dialog } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  Plus, Trash2, Edit, Upload, Users, Crown, UserCog,
  GraduationCap, Search, ImagePlus, Loader2, UserPlus,
  ExternalLink, Copy, CheckCircle2, ShieldCheck,
  Filter, ArrowUpDown, ArrowUp, ArrowDown, X,
  Download, FileJson, FileText, LayoutGrid, List,
  Table2, Eye, Mail, Phone, Calendar, Star, Check,
  CircleAlert, RotateCcw, Sparkles, Share2, Clipboard,
  CheckSquare, Square, Minus, Info, AlertTriangle,
  Layers, SlidersHorizontal, ChevronDown, ChevronUp,
  Briefcase, Hash, Clock, MessageCircle, ArrowRight, Facebook, MapPin,
  BookOpen, TrendingUp, CircleCheck, UserCheck,
  ArrowUpCircle, ArrowDownCircle, BarChart3, User, Zap,
} from "lucide-react";

/* ==========================================================================
 * CONSTANTS & TYPES
 * ========================================================================== */

const EASE = [0.22, 1, 0.36, 1] as const;

type Role = "teacher" | "vice-principal" | "principal";
type SortKey = "role" | "order" | "name" | "recent" | "subject" | "designation";
type ViewMode = "grid" | "list" | "table";

type Teacher = {
  _id: string;
  name: string;
  slug?: string;
  role: Role | string;
  designation?: string;
  subject?: string;
  image?: string | null;
  bio?: string;
  email?: string;
  phone?: string;
  qualification?: string;
  experience?: string;
  facebook?: string;
  address?: string;
  order?: number;
  createdAt?: string;
  updatedAt?: string;
};

const ROLE_META: Record<
  Role,
  {
    label: string;
    singular: string;
    icon: any;
    badge: "brand" | "success" | "warning" | "default";
    tone: string;
    accent: string;
  }
> = {
  principal: {
    label: "Principals",
    singular: "Principal",
    icon: Crown,
    badge: "warning",
    tone: "amber",
    accent: "from-amber-500 to-orange-500",
  },
  "vice-principal": {
    label: "Vice Principals",
    singular: "Vice Principal",
    icon: UserCog,
    badge: "success",
    tone: "emerald",
    accent: "from-emerald-500 to-teal-500",
  },
  teacher: {
    label: "Teachers",
    singular: "Teacher",
    icon: GraduationCap,
    badge: "brand",
    tone: "brand",
    accent: "from-brand-500 to-blue-500",
  },
};

const ROLE_ORDER: Role[] = ["principal", "vice-principal", "teacher"];

const ROLES = [
  { value: "teacher", label: "Teacher" },
  { value: "vice-principal", label: "Vice Principal" },
  { value: "principal", label: "Principal" },
];

const SORT_OPTIONS: { value: SortKey; label: string; icon: any }[] = [
  { value: "role", label: "By Role Hierarchy", icon: Crown },
  { value: "order", label: "By Display Order", icon: Hash },
  { value: "name", label: "By Name (A–Z)", icon: User },
  { value: "subject", label: "By Subject", icon: BookOpen },
  { value: "designation", label: "By Designation", icon: Briefcase },
  { value: "recent", label: "Recently Added", icon: Clock },
];

const emptyForm = {
  name: "",
  role: "teacher",
  designation: "Teacher",
  subject: "",
  image: "",
  bio: "",
  email: "",
  phone: "",
  qualification: "",
  experience: "",
  facebook: "",
  address: "",
  order: 999,
};

/* ==========================================================================
 * HELPERS
 * ========================================================================== */

function getInitials(name: string) {
  return name
    ? name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .substring(0, 2)
        .toUpperCase()
    : "?";
}

function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

function facebookUrl(value?: string) {
  const text = (value || "").trim();
  if (!text) return "";
  if (/^https?:\/\//i.test(text)) return text;
  if (/^(www\.)?facebook\.com\//i.test(text)) return `https://${text}`;
  return `https://www.facebook.com/${text.replace(/^@/, "")}`;
}

function completeness(t: Teacher): number {
  const fields = [
    t.name,
    t.role,
    t.designation,
    t.subject,
    t.image,
    t.bio,
    t.email,
    t.phone,
    t.qualification,
    t.experience,
    t.facebook,
    t.address,
  ];
  const filled = fields.filter(
    (f) => f !== undefined && f !== null && String(f).trim().length > 0
  );
  return Math.round((filled.length / fields.length) * 100);
}

function completenessTone(pct: number) {
  if (pct >= 90) return "text-emerald-500";
  if (pct >= 60) return "text-amber-500";
  return "text-rose-500";
}

function csvEscape(v: any): string {
  const s = v === null || v === undefined ? "" : String(v);
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function downloadBlob(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function sortTeachers(list: Teacher[], key: SortKey): Teacher[] {
  const copy = [...list];
  switch (key) {
    case "name":
      return copy.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
    case "subject":
      return copy.sort((a, b) => (a.subject || "").localeCompare(b.subject || ""));
    case "designation":
      return copy.sort((a, b) => (a.designation || "").localeCompare(b.designation || ""));
    case "recent":
      return copy.sort(
        (a, b) =>
          new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
      );
    case "order":
      return copy.sort((a, b) => (Number(a.order) || 999) - (Number(b.order) || 999));
    case "role":
    default:
      return copy.sort((a, b) => {
        const ai = ROLE_ORDER.indexOf(a.role as Role);
        const bi = ROLE_ORDER.indexOf(b.role as Role);
        if (ai !== bi) return ai - bi;
        return (Number(a.order) || 999) - (Number(b.order) || 999);
      });
  }
}

/* ==========================================================================
 * MAIN COMPONENT
 * ========================================================================== */

export default function AdminTeachers() {
  /* ---------- Data ---------- */
  const [items, setItems] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);

  /* ---------- Modal / Form ---------- */
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Teacher | null>(null);
  const [form, setForm] = useState<any>(emptyForm);
  const [originalForm, setOriginalForm] = useState<any>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  /* ---------- Toolbar / Filters ---------- */
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<SortKey>("role");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [showFilters, setShowFilters] = useState(false);
  const [showSortMenu, setShowSortMenu] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [filterHasEmail, setFilterHasEmail] = useState(false);
  const [filterHasImage, setFilterHasImage] = useState(false);
  const [filterHasBio, setFilterHasBio] = useState(false);

  /* ---------- Selection / Bulk ---------- */
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [selectionMode, setSelectionMode] = useState(false);
  const [bulkRole, setBulkRole] = useState<Role>("teacher");
  const [showBulkDelete, setShowBulkDelete] = useState(false);
  const [bulkWorking, setBulkWorking] = useState(false);

  /* ---------- Row-level actions ---------- */
  const [deleting, setDeleting] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<Teacher | null>(null);
  const [drawerId, setDrawerId] = useState<string | null>(null);

  /* ---------- Import ---------- */
  const [showImport, setShowImport] = useState(false);
  const [importing, setImporting] = useState(false);

  /* ---------- Refs ---------- */
  const fileInputRef = useRef<HTMLInputElement>(null);
  const importRef = useRef<HTMLInputElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  /* ==========================================================================
   * DATA LOADING
   * ========================================================================== */

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await api.get<any>("/api/teachers");
      setItems(extractArray<Teacher>(r));
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  /* ==========================================================================
   * DERIVED
   * ========================================================================== */

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = items.filter((t) => {
      const matchesSearch =
        !q ||
        [t.name, t.email, t.subject, t.designation, t.role, t.qualification, t.facebook, t.address]
          .filter(Boolean)
          .some((v) => String(v).toLowerCase().includes(q));
      const matchesRole = roleFilter === "all" || t.role === roleFilter;
      const matchesEmail = !filterHasEmail || !!t.email;
      const matchesImage = !filterHasImage || !!t.image;
      const matchesBio = !filterHasBio || !!t.bio;
      return matchesSearch && matchesRole && matchesEmail && matchesImage && matchesBio;
    });
    list = sortTeachers(list, sortBy);
    return list;
  }, [items, search, roleFilter, sortBy, filterHasEmail, filterHasImage, filterHasBio]);

  const grouped = useMemo(() => {
    const out: Record<Role, Teacher[]> = {
      principal: [],
      "vice-principal": [],
      teacher: [],
    };
    for (const t of filtered) {
      const key = (t.role as Role) in out ? (t.role as Role) : "teacher";
      out[key].push(t);
    }
    return out;
  }, [filtered]);

  const stats = useMemo(() => {
    const total = items.length;
    const principal = items.filter((t) => t.role === "principal").length;
    const vp = items.filter((t) => t.role === "vice-principal").length;
    const teacher = items.filter((t) => t.role === "teacher").length;
    const avgCompleteness =
      total === 0
        ? 0
        : Math.round(items.reduce((sum, t) => sum + completeness(t), 0) / total);
    return { total, principal, vp, teacher, avgCompleteness };
  }, [items]);

  const activeFilterCount = useMemo(() => {
    let c = 0;
    if (filterHasEmail) c++;
    if (filterHasImage) c++;
    if (filterHasBio) c++;
    if (roleFilter !== "all") c++;
    return c;
  }, [filterHasEmail, filterHasImage, filterHasBio, roleFilter]);

  const formIsDirty = useMemo(
    () => JSON.stringify(form) !== JSON.stringify(originalForm),
    [form, originalForm]
  );

  const drawerTeacher = useMemo(
    () => items.find((t) => t._id === drawerId) || null,
    [items, drawerId]
  );

  /* ==========================================================================
   * KEYBOARD SHORTCUTS
   * ========================================================================== */

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      const typing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
      if (e.key === "Escape") {
        if (open) {
          closeModal(true);
        } else if (drawerId) setDrawerId(null);
        else if (showFilters) setShowFilters(false);
        else if (selectionMode) {
          setSelectionMode(false);
          setSelectedIds(new Set());
        }
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
      if (!typing && e.key.toLowerCase() === "n" && !open) {
        e.preventDefault();
        openAdd();
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s" && open) {
        e.preventDefault();
        void save();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, drawerId, showFilters, selectionMode, form]);

  /* ==========================================================================
   * FORM OPEN / CLOSE
   * ========================================================================== */

  function openAdd() {
    setEditing(null);
    setForm({ ...emptyForm });
    setOriginalForm({ ...emptyForm });
    setOpen(true);
  }

  function openEdit(t: Teacher) {
    setEditing(t);
    const merged = { ...emptyForm, ...t };
    setForm(merged);
    setOriginalForm(merged);
    setOpen(true);
  }

  function duplicate(t: Teacher) {
    const copy = { ...emptyForm, ...t, _id: undefined };
    copy.name = `${t.name} (Copy)`;
    setEditing(null);
    setForm(copy);
    setOriginalForm(copy);
    setOpen(true);
    toast.success("Duplicated — edit and save to create");
  }

  function closeModal(force = false) {
    if (saving || uploading) return;
    if (!force && formIsDirty) {
      if (!window.confirm("You have unsaved changes. Discard and close?")) return;
    }
    setOpen(false);
    setEditing(null);
    setForm(emptyForm);
    setOriginalForm(emptyForm);
  }

  /* ==========================================================================
   * FILE UPLOAD
   * ========================================================================== */

  async function handleFileUpload(file: File) {
    if (!file.type.startsWith("image/")) {
      toast.error("Choose JPG, PNG, or WebP.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be ≤ 5 MB.");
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
        toast.success("Image uploaded");
      } else {
        setForm((f: any) => ({ ...f, image: prevImage || "" }));
        toast.error("Upload failed");
      }
    } catch (e: any) {
      setForm((f: any) => ({ ...f, image: prevImage || "" }));
      toast.error(e?.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  /* ==========================================================================
   * SAVE / DELETE
   * ========================================================================== */

  async function save() {
    if (!form.name?.trim()) return toast.error("Name is required.");
    setSaving(true);
    try {
      const { _id, createdAt, updatedAt, ...payload } = form;
      payload.order = Number(payload.order) || 999;
      payload.slug = slugify(payload.name);

      if (editing) await api.patch(`/api/teachers/${editing._id}`, payload);
      else await api.post("/api/teachers", payload);

      toast.success(editing ? "Faculty profile updated" : "Faculty member added");
      setOpen(false);
      setEditing(null);
      setForm(emptyForm);
      setOriginalForm(emptyForm);
      void load();
    } catch (e: any) {
      toast.error(e?.message || "Failed to save");
    } finally {
      setSaving(false);
    }
  }

  async function confirmRemove() {
    if (!showDeleteConfirm) return;
    const t = showDeleteConfirm;
    setDeleting(t._id);
    try {
      await api.del(`/api/teachers/${t._id}`);
      toast.success(`${t.name} removed`);
      setItems((p) => p.filter((x) => x._id !== t._id));
      setShowDeleteConfirm(null);
      if (drawerId === t._id) setDrawerId(null);
    } catch (e: any) {
      toast.error(e?.message || "Failed to delete");
    } finally {
      setDeleting(null);
    }
  }

  /* ==========================================================================
   * BULK ACTIONS
   * ========================================================================== */

  function toggleSelect(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function selectAllVisible() {
    setSelectedIds(new Set(filtered.map((t) => t._id)));
  }

  function clearSelection() {
    setSelectedIds(new Set());
    setSelectionMode(false);
  }

  async function bulkDelete() {
    if (selectedIds.size === 0) return;
    setBulkWorking(true);
    try {
      const ids = Array.from(selectedIds);
      await Promise.all(ids.map((id) => api.del(`/api/teachers/${id}`)));
      setItems((prev) => prev.filter((t) => !selectedIds.has(t._id)));
      toast.success(`${ids.length} faculty member${ids.length === 1 ? "" : "s"} removed`);
      clearSelection();
      setShowBulkDelete(false);
    } catch (e: any) {
      toast.error(e?.message || "Bulk delete failed");
    } finally {
      setBulkWorking(false);
    }
  }

  async function bulkChangeRole() {
    if (selectedIds.size === 0) return;
    setBulkWorking(true);
    try {
      const ids = Array.from(selectedIds);
      const designationMap: Record<Role, string> = {
        principal: "Principal",
        "vice-principal": "Vice Principal",
        teacher: "Teacher",
      };
      await Promise.all(
        ids.map((id) =>
          api.patch(`/api/teachers/${id}`, {
            role: bulkRole,
            designation: designationMap[bulkRole],
          })
        )
      );
      toast.success(`${ids.length} role${ids.length === 1 ? "" : "s"} updated`);
      clearSelection();
      void load();
    } catch (e: any) {
      toast.error(e?.message || "Bulk update failed");
    } finally {
      setBulkWorking(false);
    }
  }

  /* ==========================================================================
   * COPY / SHARE / REORDER
   * ========================================================================== */

  function copyLink(slug: string) {
    const url = `${window.location.origin}/teachers/${slug}`;
    navigator.clipboard.writeText(url);
    setCopiedId(slug);
    toast.success("Profile link copied");
    setTimeout(() => setCopiedId(null), 2000);
  }

  function copyJson(t: Teacher) {
    navigator.clipboard.writeText(JSON.stringify(t, null, 2));
    toast.success("Profile JSON copied");
  }

  function copyVCard(t: Teacher) {
    const vcard = [
      "BEGIN:VCARD",
      "VERSION:3.0",
      `FN:${t.name}`,
      t.designation ? `TITLE:${t.designation}` : "",
      t.email ? `EMAIL:${t.email}` : "",
      t.phone ? `TEL:${t.phone}` : "",
      t.facebook ? `URL:${facebookUrl(t.facebook)}` : "",
      t.address ? `ADR:;;${t.address};;;;` : "",
      `ORG:Netrokona Collectorate School`,
      "END:VCARD",
    ]
      .filter(Boolean)
      .join("\n");
    navigator.clipboard.writeText(vcard);
    toast.success("vCard copied");
  }

  async function reorderTeacher(t: Teacher, direction: "up" | "down") {
    const delta = direction === "up" ? -1 : 1;
    const newOrder = Math.max(1, (Number(t.order) || 999) + delta);
    try {
      await api.patch(`/api/teachers/${t._id}`, { order: newOrder });
      setItems((prev) =>
        prev.map((x) => (x._id === t._id ? { ...x, order: newOrder } : x))
      );
      toast.success("Order updated");
    } catch (e: any) {
      toast.error(e?.message || "Failed to reorder");
    }
  }

  /* ==========================================================================
   * EXPORT / IMPORT
   * ========================================================================== */

  function exportCSV() {
    const headers = [
      "_id",
      "name",
      "role",
      "designation",
      "subject",
      "email",
      "phone",
      "qualification",
      "experience",
      "facebook",
      "address",
      "order",
      "image",
    ];
    const rows = filtered.map((t) =>
      headers.map((h) => csvEscape((t as any)[h])).join(",")
    );
    const csv = [headers.join(","), ...rows].join("\n");
    downloadBlob(
      csv,
      `ncs-faculty-${new Date().toISOString().slice(0, 10)}.csv`,
      "text/csv"
    );
    toast.success(`Exported ${filtered.length} records as CSV`);
    setShowExportMenu(false);
  }

  function exportJSON() {
    downloadBlob(
      JSON.stringify(filtered, null, 2),
      `ncs-faculty-${new Date().toISOString().slice(0, 10)}.json`,
      "application/json"
    );
    toast.success(`Exported ${filtered.length} records as JSON`);
    setShowExportMenu(false);
  }

  async function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImporting(true);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const list: any[] = Array.isArray(parsed) ? parsed : parsed.teachers || [];
      if (list.length === 0) throw new Error("No records found");
      let success = 0;
      let failed = 0;
      for (const t of list) {
        if (!t.name) {
          failed++;
          continue;
        }
        try {
          const { _id, createdAt, updatedAt, ...payload } = t;
          payload.order = Number(payload.order) || 999;
          payload.slug = slugify(payload.name);
          await api.post("/api/teachers", payload);
          success++;
        } catch {
          failed++;
        }
      }
      toast.success(`Imported ${success} records${failed ? `, ${failed} failed` : ""}`);
      setShowImport(false);
      void load();
    } catch (e: any) {
      toast.error(e?.message || "Invalid file");
    } finally {
      setImporting(false);
      if (importRef.current) importRef.current.value = "";
    }
  }

  /* ==========================================================================
   * HANDLE ROLE CHANGE (in form)
   * ========================================================================== */

  function handleRoleChange(newRole: string) {
    let newDesignation = form.designation;
    if (newRole === "principal") newDesignation = "Principal";
    if (newRole === "vice-principal") newDesignation = "Vice Principal";
    if (
      newRole === "teacher" &&
      (form.designation === "Principal" || form.designation === "Vice Principal")
    ) {
      newDesignation = "Teacher";
    }
    setForm({ ...form, role: newRole, designation: newDesignation });
  }

  /* ==========================================================================
   * RENDER
   * ========================================================================== */

  return (
    <div className="relative max-w-[100rem] mx-auto space-y-8 pb-32 overflow-hidden px-4 sm:px-6 lg:px-8">
      {/* Ambient Background */}
      <div className="absolute inset-0 -z-10 pointer-events-none">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-brand-500/[0.04] rounded-full blur-[120px]" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-500/[0.04] rounded-full blur-[120px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-purple-500/[0.02] rounded-full blur-[150px]" />
      </div>

      {/* ======================= HEADER ======================= */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: EASE }}
        className="relative overflow-hidden rounded-[2.5rem] border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-xl p-6 sm:p-10 shadow-2xl shadow-black/[0.03]"
      >
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand-500/50 to-transparent pointer-events-none" />
        <div className="absolute -top-32 -right-32 w-80 h-80 bg-brand-500/[0.08] rounded-full blur-3xl pointer-events-none" />

        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/20 ring-1 ring-inset ring-white/[0.04] text-[10px] font-black text-brand-600 dark:text-brand-400 uppercase tracking-[0.2em]">
                <ShieldCheck className="h-3.5 w-3.5" strokeWidth={2.5} />
                Faculty Management
              </span>
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-[0.2em]">
                <UserCheck className="h-3.5 w-3.5" strokeWidth={2.5} />
                Netrokona Collectorate School
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-[1.05]">
              Faculty{" "}
              <span className="bg-gradient-to-r from-brand-500 via-blue-500 to-purple-500 bg-clip-text text-transparent">
                Directory
              </span>
            </h1>
            <p className="text-sm font-medium text-[var(--fg-muted)] max-w-xl leading-relaxed">
              Manage every educator at Netrokona Collectorate School. Update
              profiles, generate public links, control display order, and export
              your roster in seconds.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-bold text-[var(--fg-muted)]">
              <kbd className="px-1.5 py-0.5 rounded border border-[var(--border)] bg-[var(--bg-soft)] font-mono text-[10px]">
                N
              </kbd>
              <span>New</span>
              <span className="opacity-40">·</span>
              <kbd className="px-1.5 py-0.5 rounded border border-[var(--border)] bg-[var(--bg-soft)] font-mono text-[10px]">
                ⌘K
              </kbd>
              <span>Search</span>
              <span className="opacity-40">·</span>
              <kbd className="px-1.5 py-0.5 rounded border border-[var(--border)] bg-[var(--bg-soft)] font-mono text-[10px]">
                Esc
              </kbd>
              <span>Close</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2 shrink-0">
            <Button
              onClick={openAdd}
              size="lg"
              className="relative gradient-brand shadow-xl shadow-brand-500/25 hover:shadow-2xl hover:scale-[1.02] transition-all duration-300 rounded-2xl font-bold group overflow-hidden ring-1 ring-inset ring-white/20 h-14 px-8"
            >
              <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
              <UserPlus className="h-5 w-5 mr-2 relative" strokeWidth={2.5} />
              <span className="relative">Add New Faculty</span>
            </Button>
          </div>
        </div>
      </motion.div>

      {/* ======================= STATS ======================= */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard icon={Users} label="Total Faculty" value={stats.total} tone="brand" delay={0.05} />
        <StatCard icon={Crown} label="Principals" value={stats.principal} tone="warning" delay={0.1} />
        <StatCard icon={UserCog} label="Vice Principals" value={stats.vp} tone="success" delay={0.15} />
        <StatCard icon={GraduationCap} label="Teachers" value={stats.teacher} tone="purple" delay={0.2} />
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.5, ease: EASE }}
          className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-5 rounded-[1.5rem] border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md shadow-sm hover:shadow-lg hover:border-[var(--border-strong)] transition-all duration-300 group col-span-2 lg:col-span-1"
        >
          <div className="p-3 rounded-2xl ring-1 ring-inset text-cyan-500 bg-cyan-500/10 ring-cyan-500/20 group-hover:scale-110 transition-transform duration-300">
            <BarChart3 className="h-5 w-5" strokeWidth={2.5} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline gap-1">
              <p className="text-3xl font-black leading-none tabular-nums tracking-tight">
                {stats.avgCompleteness}
              </p>
              <span className="text-sm font-black text-[var(--fg-muted)]">%</span>
            </div>
            <p className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)] mt-2 truncate">
              Avg. Completeness
            </p>
            <div className="mt-2 h-1.5 w-full rounded-full bg-[var(--bg-soft)] overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${stats.avgCompleteness}%` }}
                transition={{ duration: 1, ease: EASE, delay: 0.4 }}
                className={`h-full rounded-full ${
                  stats.avgCompleteness >= 90
                    ? "bg-emerald-500"
                    : stats.avgCompleteness >= 60
                    ? "bg-amber-500"
                    : "bg-rose-500"
                }`}
              />
            </div>
          </div>
        </motion.div>
      </div>

      {/* ======================= TOOLBAR ======================= */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.3, ease: EASE }}
        className="sticky top-4 z-30 rounded-[2rem] border border-[var(--border)] bg-[var(--bg)]/80 backdrop-blur-xl shadow-lg shadow-black/[0.03] overflow-visible"
      >
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3 p-3">
          {/* Role filter tabs */}
          <div className="relative flex w-full lg:w-auto overflow-x-auto no-scrollbar p-1 gap-1">
            {["all", "principal", "vice-principal", "teacher"].map((role) => (
              <button
                key={role}
                onClick={() => setRoleFilter(role)}
                className={`relative flex-1 lg:flex-none whitespace-nowrap px-4 py-2 rounded-xl text-[10px] uppercase tracking-[0.14em] font-black transition-colors duration-300 ${
                  roleFilter === role
                    ? "text-[var(--primary)]"
                    : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
                }`}
              >
                {roleFilter === role && (
                  <motion.div
                    layoutId="activeRoleTab"
                    className="absolute inset-0 bg-[var(--primary)]/10 rounded-xl ring-1 ring-inset ring-[var(--primary)]/20"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
                <span className="relative z-10">
                  {role === "all" ? "All Staff" : role.replace("-", " ")}
                </span>
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="relative flex-1 lg:max-w-md group">
            <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-brand-500/15 via-transparent to-blue-500/15 opacity-0 group-focus-within:opacity-100 blur-md transition-opacity duration-500 pointer-events-none" />
            <div className="relative">
              <Search
                className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--fg-muted)] group-focus-within:text-[var(--primary)] transition-colors duration-300 z-10"
                strokeWidth={2.5}
              />
              <input
                ref={searchRef}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, email, subject, qualification, Facebook, address…"
                className="w-full pl-10 pr-10 h-11 rounded-xl border border-[var(--border)] bg-[var(--card)]/80 backdrop-blur-md text-sm font-medium outline-none hover:border-[var(--primary)]/30 focus:border-[var(--primary)]/50 focus:ring-2 focus:ring-brand-500/10 transition-all duration-300"
              />
              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-[var(--bg-soft)] transition-colors"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" strokeWidth={2.5} />
                </button>
              )}
            </div>
          </div>

          {/* Tools */}
          <div className="flex items-center gap-1.5 lg:ml-auto shrink-0">
            {/* View mode */}
            <div className="hidden sm:flex items-center gap-0.5 p-1 rounded-xl bg-[var(--bg-soft)]/60 border border-[var(--border)]">
              {[
                { mode: "grid" as ViewMode, icon: LayoutGrid },
                { mode: "list" as ViewMode, icon: List },
                { mode: "table" as ViewMode, icon: Table2 },
              ].map(({ mode, icon: Icon }) => (
                <button
                  key={mode}
                  onClick={() => setViewMode(mode)}
                  className={`relative p-2 rounded-lg transition-colors ${
                    viewMode === mode
                      ? "text-[var(--primary)]"
                      : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
                  }`}
                  title={`${mode} view`}
                >
                  {viewMode === mode && (
                    <motion.div
                      layoutId="activeViewMode"
                      className="absolute inset-0 bg-[var(--primary)]/15 rounded-lg"
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    />
                  )}
                  <Icon className="h-3.5 w-3.5 relative z-10" strokeWidth={2.5} />
                </button>
              ))}
            </div>

            {/* Sort */}
            <div className="relative">
              <button
                onClick={() => setShowSortMenu((s) => !s)}
                className={`h-11 px-3 rounded-xl border border-[var(--border)] bg-[var(--card)]/60 hover:bg-[var(--bg-soft)] text-xs font-bold inline-flex items-center gap-2 transition-all ${
                  showSortMenu ? "border-[var(--primary)]/40 text-[var(--primary)]" : ""
                }`}
              >
                <ArrowUpDown className="h-3.5 w-3.5" strokeWidth={2.5} />
                <span className="hidden md:inline">Sort</span>
                <ChevronDown className={`h-3 w-3 transition-transform ${showSortMenu ? "rotate-180" : ""}`} strokeWidth={2.5} />
              </button>
              <AnimatePresence>
                {showSortMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.96 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-full mt-2 w-64 rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-2xl shadow-black/10 overflow-hidden z-50"
                  >
                    {SORT_OPTIONS.map((opt) => {
                      const Icon = opt.icon;
                      return (
                        <button
                          key={opt.value}
                          onClick={() => {
                            setSortBy(opt.value);
                            setShowSortMenu(false);
                          }}
                          className={`w-full px-4 py-2.5 text-left text-sm font-semibold hover:bg-[var(--bg-soft)] flex items-center gap-2.5 transition-colors ${
                            sortBy === opt.value
                              ? "text-[var(--primary)] bg-[var(--primary)]/5"
                              : "text-[var(--fg)]"
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5" strokeWidth={2.5} />
                          <span className="flex-1">{opt.label}</span>
                          {sortBy === opt.value && (
                            <Check className="h-3.5 w-3.5" strokeWidth={3} />
                          )}
                        </button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Filter */}
            <button
              onClick={() => setShowFilters((s) => !s)}
              className={`relative h-11 px-3 rounded-xl border border-[var(--border)] bg-[var(--card)]/60 hover:bg-[var(--bg-soft)] text-xs font-bold inline-flex items-center gap-2 transition-all ${
                showFilters || activeFilterCount > 0
                  ? "border-[var(--primary)]/40 text-[var(--primary)]"
                  : ""
              }`}
            >
              <Filter className="h-3.5 w-3.5" strokeWidth={2.5} />
              <span className="hidden md:inline">Filter</span>
              {activeFilterCount > 0 && (
                <span className="absolute -top-1 -right-1 h-4 min-w-4 px-1 rounded-full bg-[var(--primary)] text-white text-[9px] font-black grid place-items-center">
                  {activeFilterCount}
                </span>
              )}
            </button>

            {/* Select mode */}
            <button
              onClick={() => {
                setSelectionMode((s) => !s);
                if (selectionMode) setSelectedIds(new Set());
              }}
              className={`h-11 px-3 rounded-xl border border-[var(--border)] bg-[var(--card)]/60 hover:bg-[var(--bg-soft)] text-xs font-bold inline-flex items-center gap-2 transition-all ${
                selectionMode
                  ? "border-[var(--primary)]/40 text-[var(--primary)]"
                  : ""
              }`}
              title="Bulk select"
            >
              {selectionMode ? (
                <CheckSquare className="h-3.5 w-3.5" strokeWidth={2.5} />
              ) : (
                <Square className="h-3.5 w-3.5" strokeWidth={2.5} />
              )}
              <span className="hidden md:inline">{selectionMode ? "Selecting" : "Select"}</span>
            </button>

            {/* Export menu */}
            <div className="relative">
              <button
                onClick={() => setShowExportMenu((s) => !s)}
                className="h-11 px-3 rounded-xl border border-[var(--border)] bg-[var(--card)]/60 hover:bg-[var(--bg-soft)] text-xs font-bold inline-flex items-center gap-2 transition-all"
              >
                <Download className="h-3.5 w-3.5" strokeWidth={2.5} />
                <span className="hidden md:inline">Export</span>
              </button>
              <AnimatePresence>
                {showExportMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.96 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-full mt-2 w-52 rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-2xl shadow-black/10 overflow-hidden z-50"
                  >
                    <button
                      onClick={exportCSV}
                      className="w-full px-4 py-2.5 text-left text-sm font-semibold hover:bg-[var(--bg-soft)] flex items-center gap-2.5 transition-colors"
                    >
                      <FileText className="h-3.5 w-3.5" strokeWidth={2.5} />
                      Export as CSV
                    </button>
                    <button
                      onClick={exportJSON}
                      className="w-full px-4 py-2.5 text-left text-sm font-semibold hover:bg-[var(--bg-soft)] flex items-center gap-2.5 transition-colors"
                    >
                      <FileJson className="h-3.5 w-3.5" strokeWidth={2.5} />
                      Export as JSON
                    </button>
                    <div className="border-t border-[var(--border)]" />
                    <button
                      onClick={() => {
                        setShowImport(true);
                        setShowExportMenu(false);
                      }}
                      className="w-full px-4 py-2.5 text-left text-sm font-semibold hover:bg-[var(--bg-soft)] flex items-center gap-2.5 transition-colors"
                    >
                      <Upload className="h-3.5 w-3.5" strokeWidth={2.5} />
                      Import JSON
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Filter panel */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden border-t border-[var(--border)]"
            >
              <div className="p-4 flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)] mr-2">
                  <SlidersHorizontal className="h-3 w-3 inline mr-1" />
                  Quick Filters
                </span>
                <FilterChip
                  active={filterHasEmail}
                  onClick={() => setFilterHasEmail((s) => !s)}
                  icon={Mail}
                  label="Has Email"
                />
                <FilterChip
                  active={filterHasImage}
                  onClick={() => setFilterHasImage((s) => !s)}
                  icon={ImagePlus}
                  label="Has Photo"
                />
                <FilterChip
                  active={filterHasBio}
                  onClick={() => setFilterHasBio((s) => !s)}
                  icon={FileText}
                  label="Has Bio"
                />
                {activeFilterCount > 0 && (
                  <button
                    onClick={() => {
                      setFilterHasEmail(false);
                      setFilterHasImage(false);
                      setFilterHasBio(false);
                      setRoleFilter("all");
                    }}
                    className="ml-auto text-[10px] font-black uppercase tracking-[0.14em] text-rose-500 hover:text-rose-600 transition-colors inline-flex items-center gap-1"
                  >
                    <RotateCcw className="h-3 w-3" strokeWidth={2.5} />
                    Clear all
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* ======================= CONTENT ======================= */}
      {loading ? (
        <div
          className={
            viewMode === "grid"
              ? "grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
              : "space-y-3"
          }
        >
          {Array.from({ length: viewMode === "grid" ? 8 : 6 }).map((_, i) => (
            <div
              key={i}
              className={
                viewMode === "grid"
                  ? "h-[28rem] rounded-[2rem] border border-[var(--border)] bg-[var(--card)]/40 backdrop-blur-md animate-pulse"
                  : "h-20 rounded-2xl border border-[var(--border)] bg-[var(--card)]/40 backdrop-blur-md animate-pulse"
              }
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState onAdd={openAdd} onImport={() => setShowImport(true)} />
      ) : filtered.length === 0 ? (
        <div className="py-24 text-center border-2 border-dashed border-[var(--border)] rounded-[3rem] bg-[var(--card)]/30 backdrop-blur-md flex flex-col items-center">
          <Search className="h-16 w-16 text-[var(--fg-muted)] opacity-20 mb-4" strokeWidth={1} />
          <h3 className="text-xl font-black mb-2 tracking-tight">No matches found</h3>
          <p className="text-sm text-[var(--fg-muted)] font-medium mb-6 max-w-sm">
            Try adjusting your search or filters.
          </p>
          <Button
            variant="outline"
            onClick={() => {
              setSearch("");
              setRoleFilter("all");
              setFilterHasEmail(false);
              setFilterHasImage(false);
              setFilterHasBio(false);
            }}
            className="rounded-xl font-bold"
          >
            <RotateCcw className="h-4 w-4 mr-2" /> Clear filters
          </Button>
        </div>
      ) : viewMode === "grid" ? (
        <GridView
          grouped={grouped}
          deleting={deleting}
          copiedId={copiedId}
          selectedIds={selectedIds}
          selectionMode={selectionMode}
          onEdit={openEdit}
          onDelete={(t) => setShowDeleteConfirm(t)}
          onCopyLink={copyLink}
          onDuplicate={duplicate}
          onPreview={(t) => setDrawerId(t._id)}
          onToggleSelect={toggleSelect}
          onReorder={reorderTeacher}
        />
      ) : viewMode === "list" ? (
        <ListView
          list={filtered}
          deleting={deleting}
          selectedIds={selectedIds}
          selectionMode={selectionMode}
          onEdit={openEdit}
          onDelete={(t) => setShowDeleteConfirm(t)}
          onPreview={(t) => setDrawerId(t._id)}
          onToggleSelect={toggleSelect}
        />
      ) : (
        <TableView
          list={filtered}
          sortBy={sortBy}
          setSortBy={setSortBy}
          deleting={deleting}
          selectedIds={selectedIds}
          selectionMode={selectionMode}
          onEdit={openEdit}
          onDelete={(t) => setShowDeleteConfirm(t)}
          onPreview={(t) => setDrawerId(t._id)}
          onToggleSelect={toggleSelect}
        />
      )}

      {/* ======================= BULK ACTION BAR ======================= */}
      <AnimatePresence>
        {selectionMode && selectedIds.size > 0 && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ type: "spring", stiffness: 400, damping: 35 }}
            className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-3xl"
          >
            <div className="relative rounded-2xl border border-[var(--border)] bg-[var(--card)]/95 backdrop-blur-2xl shadow-2xl shadow-black/20 p-3 flex flex-wrap items-center gap-3 overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-brand-500/[0.08] via-transparent to-blue-500/[0.08] pointer-events-none" />
              <div className="relative flex items-center gap-2.5">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inset-0 rounded-full bg-brand-500 animate-ping opacity-75" />
                  <span className="relative rounded-full h-2.5 w-2.5 bg-brand-500" />
                </span>
                <span className="text-xs font-black uppercase tracking-[0.14em] text-brand-600 dark:text-brand-400">
                  {selectedIds.size} selected
                </span>
              </div>
              <div className="flex-1" />
              <button
                onClick={selectAllVisible}
                className="h-10 px-3 rounded-xl border border-[var(--border)] bg-[var(--bg-soft)]/60 hover:bg-[var(--bg-soft)] text-[11px] font-bold text-[var(--fg-muted)] hover:text-[var(--fg)] transition-all inline-flex items-center gap-1.5"
              >
                <CheckSquare className="h-3.5 w-3.5" /> All
              </button>
              <button
                onClick={clearSelection}
                className="h-10 px-3 rounded-xl border border-[var(--border)] bg-[var(--bg-soft)]/60 hover:bg-[var(--bg-soft)] text-[11px] font-bold text-[var(--fg-muted)] hover:text-[var(--fg)] transition-all inline-flex items-center gap-1.5"
              >
                <X className="h-3.5 w-3.5" /> Clear
              </button>
              <div className="flex items-center gap-1.5">
                <select
                  value={bulkRole}
                  onChange={(e) => setBulkRole(e.target.value as Role)}
                  className="h-10 px-2 rounded-xl border border-[var(--border)] bg-[var(--card)] text-[11px] font-bold outline-none focus:ring-2 focus:ring-brand-500/10 transition-all"
                >
                  {ROLES.map((r) => (
                    <option key={r.value} value={r.value}>
                      → {r.label}
                    </option>
                  ))}
                </select>
                <button
                  onClick={bulkChangeRole}
                  disabled={bulkWorking}
                  className="h-10 px-3 rounded-xl bg-[var(--primary)]/10 text-[var(--primary)] hover:bg-[var(--primary)]/20 text-[11px] font-black uppercase tracking-[0.1em] transition-all disabled:opacity-50 inline-flex items-center gap-1.5"
                >
                  {bulkWorking ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Zap className="h-3.5 w-3.5" />}
                  Apply
                </button>
              </div>
              <button
                onClick={() => setShowBulkDelete(true)}
                className="h-10 px-3 rounded-xl bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 text-[11px] font-black uppercase tracking-[0.1em] transition-all inline-flex items-center gap-1.5"
              >
                <Trash2 className="h-3.5 w-3.5" strokeWidth={2.5} />
                Delete
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ======================= EDIT/ADD DIALOG ======================= */}
      <Dialog
        open={open}
        onClose={() => closeModal(false)}
        title={editing ? "Edit Faculty Member" : "Register New Faculty"}
        className="max-w-3xl"
      >
        <div className="space-y-8 max-h-[75vh] overflow-y-auto px-2 pb-6 scrollbar-thin">
          {/* Photo Upload */}
          <div className="space-y-3">
            <label className="text-[11px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)] ml-1">
              Profile Portrait
            </label>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragActive(false);
                const f = e.dataTransfer.files?.[0];
                if (f) void handleFileUpload(f);
              }}
              className={`rounded-2xl border-2 border-dashed overflow-hidden transition-all duration-300 relative group ${
                dragActive
                  ? "border-[var(--primary)] bg-[var(--primary)]/5 scale-[1.01]"
                  : form.image
                  ? "border-[var(--border)]"
                  : "border-[var(--border)] hover:border-[var(--primary)]/40 hover:bg-[var(--bg-soft)]"
              }`}
            >
              {form.image ? (
                <div className="relative aspect-[16/9] w-full">
                  <img
                    src={form.image}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3 backdrop-blur-sm">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploading}
                      className="rounded-lg"
                    >
                      <Upload className="h-4 w-4 mr-2" strokeWidth={2.5} /> Replace
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setForm({ ...form, image: "" })}
                      disabled={uploading}
                      className="rounded-lg text-red-500 hover:bg-red-500/10 hover:border-red-500/30"
                    >
                      <Trash2 className="h-4 w-4 mr-2" strokeWidth={2.5} /> Remove
                    </Button>
                  </div>
                  {uploading && (
                    <div className="absolute inset-0 bg-black/60 grid place-items-center backdrop-blur-md">
                      <Loader2 className="h-10 w-10 animate-spin text-white" />
                    </div>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full aspect-[16/9] flex flex-col items-center justify-center gap-4 text-[var(--fg-muted)] hover:text-[var(--primary)] transition-colors"
                >
                  {uploading ? (
                    <Loader2 className="h-10 w-10 animate-spin text-[var(--primary)]" />
                  ) : (
                    <ImagePlus className="h-12 w-12" strokeWidth={1.5} />
                  )}
                  <div className="text-center">
                    <p className="text-sm font-bold tracking-tight">
                      Click to upload or drag and drop
                    </p>
                    <p className="text-[11px] font-medium mt-1 opacity-70">
                      High-res JPG, PNG, or WebP (Max 5 MB)
                    </p>
                  </div>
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

          {/* Name + Role */}
          <div className="grid sm:grid-cols-2 gap-6">
            <FormField label="Full Name" required>
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
                placeholder="e.g. Md. Rashedul Islam"
                className="h-12 bg-[var(--bg-soft)]/70 border-[var(--border)] focus:ring-2 focus:ring-brand-500/10 transition-all rounded-xl font-medium"
              />
            </FormField>
            <FormField label="System Role">
              <Select
                value={form.role}
                onChange={(e) => handleRoleChange(e.target.value)}
                className="h-12 bg-[var(--bg-soft)]/70 border-[var(--border)] focus:ring-2 focus:ring-brand-500/10 transition-all rounded-xl font-medium"
              >
                {ROLES.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </Select>
            </FormField>
          </div>

          {/* Order + Subject */}
          <div className="grid sm:grid-cols-2 gap-6">
            <FormField
              label="Display Order"
              hint="Smaller numbers appear first"
            >
              <Input
                type="number"
                value={form.order}
                onChange={(e) => setForm({ ...form, order: e.target.value })}
                placeholder="e.g. 1, 2, 3…"
                className="h-12 bg-[var(--bg-soft)]/70 border-[var(--border)] focus:ring-2 focus:ring-brand-500/10 transition-all rounded-xl font-medium font-mono"
              />
            </FormField>
            <FormField label="Subject / Speciality">
              <Input
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                placeholder="e.g. Mathematics"
                className="h-12 bg-[var(--bg-soft)]/70 border-[var(--border)] focus:ring-2 focus:ring-brand-500/10 transition-all rounded-xl font-medium"
              />
            </FormField>
          </div>

          {/* Designation + Email */}
          <div className="grid sm:grid-cols-2 gap-6">
            <FormField label="Designation Title">
              <Input
                value={form.designation}
                onChange={(e) => setForm({ ...form, designation: e.target.value })}
                placeholder="e.g. Senior Teacher"
                className="h-12 bg-[var(--bg-soft)]/70 border-[var(--border)] focus:ring-2 focus:ring-brand-500/10 transition-all rounded-xl font-medium"
              />
            </FormField>
            <FormField label="Email Address">
              <Input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="name@example.com"
                className="h-12 bg-[var(--bg-soft)]/70 border-[var(--border)] focus:ring-2 focus:ring-brand-500/10 transition-all rounded-xl font-medium"
              />
            </FormField>
          </div>

          {/* Phone + Qualification */}
          <div className="grid sm:grid-cols-2 gap-6">
            <FormField label="Phone Number">
              <Input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+880 1XXX-XXXXXX"
                className="h-12 bg-[var(--bg-soft)]/70 border-[var(--border)] focus:ring-2 focus:ring-brand-500/10 transition-all rounded-xl font-medium"
              />
            </FormField>
            <FormField label="Qualification">
              <Input
                value={form.qualification}
                onChange={(e) =>
                  setForm({ ...form, qualification: e.target.value })
                }
                placeholder="e.g. M.Sc in Physics"
                className="h-12 bg-[var(--bg-soft)]/70 border-[var(--border)] focus:ring-2 focus:ring-brand-500/10 transition-all rounded-xl font-medium"
              />
            </FormField>
          </div>

          {/* Experience */}
          <FormField label="Experience">
            <Input
              value={form.experience}
              onChange={(e) => setForm({ ...form, experience: e.target.value })}
              placeholder="e.g. 8 years of teaching experience"
              className="h-12 bg-[var(--bg-soft)]/70 border-[var(--border)] focus:ring-2 focus:ring-brand-500/10 transition-all rounded-xl font-medium"
            />
          </FormField>

          {/* Facebook + Address */}
          <div className="grid sm:grid-cols-2 gap-6">
            <FormField label="Facebook Profile" hint="Full URL or username">
              <Input
                type="url"
                value={form.facebook || ""}
                onChange={(e) => setForm({ ...form, facebook: e.target.value })}
                placeholder="https://www.facebook.com/username"
                className="h-12 bg-[var(--bg-soft)]/70 border-[var(--border)] focus:ring-2 focus:ring-brand-500/10 transition-all rounded-xl font-medium"
              />
            </FormField>
            <FormField label="Address">
              <Input
                value={form.address || ""}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="Village / Area, Upazila, District"
                className="h-12 bg-[var(--bg-soft)]/70 border-[var(--border)] focus:ring-2 focus:ring-brand-500/10 transition-all rounded-xl font-medium"
              />
            </FormField>
          </div>

          {/* Bio */}
          <FormField
            label="Biography / Message"
            right={
              <span
                className={`text-[10px] font-bold tabular-nums ${
                  (form.bio || "").length > 800
                    ? "text-rose-500"
                    : "text-[var(--fg-muted)]/60"
                }`}
              >
                {(form.bio || "").length}/1000
              </span>
            }
          >
            <Textarea
              rows={5}
              maxLength={1000}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              placeholder="Write a short, impactful biography…"
              className="p-4 rounded-xl border border-[var(--border)] bg-[var(--bg-soft)]/70 text-sm font-medium outline-none hover:border-[var(--primary)]/30 focus:border-[var(--primary)]/50 focus:ring-2 focus:ring-brand-500/10 transition-all resize-none leading-relaxed"
            />
          </FormField>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t border-[var(--border)]">
            <Button
              variant="outline"
              onClick={() => closeModal(false)}
              disabled={saving || uploading}
              className="flex-1 h-14 rounded-xl font-bold text-sm"
            >
              Cancel
            </Button>
            <Button
              onClick={save}
              loading={saving}
              disabled={uploading || !form.name?.trim()}
              className="flex-1 h-14 rounded-xl gradient-brand text-white font-bold shadow-xl shadow-brand-500/25 hover:scale-[1.02] transition-transform text-sm relative overflow-hidden group"
            >
              <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
              {saving
                ? "Saving…"
                : editing
                ? "Update Faculty Profile"
                : "Publish Faculty Profile"}
            </Button>
          </div>
        </div>
      </Dialog>

      {/* ======================= DELETE MODAL ======================= */}
      <AnimatePresence>
        {showDeleteConfirm && (
          <ModalShell onClose={() => setShowDeleteConfirm(null)}>
            <div className="relative w-14 h-14 rounded-2xl bg-rose-500/15 text-rose-500 grid place-items-center mb-4">
              <AlertTriangle className="h-6 w-6" strokeWidth={2.5} />
            </div>
            <h3 className="relative text-xl font-black tracking-tight mb-2">
              Remove {showDeleteConfirm.name}?
            </h3>
            <p className="relative text-sm text-[var(--fg-muted)] leading-relaxed mb-6">
              This action is permanent. The faculty profile and its public page
              will be removed from the directory.
            </p>
            <div className="relative flex gap-2">
              <button
                onClick={() => setShowDeleteConfirm(null)}
                disabled={!!deleting}
                className="flex-1 h-11 rounded-xl border border-[var(--border)] bg-[var(--bg-soft)]/60 hover:bg-[var(--bg-soft)] text-sm font-bold transition-all disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={confirmRemove}
                disabled={!!deleting}
                className="flex-1 h-11 rounded-xl bg-gradient-to-r from-rose-500 to-rose-600 hover:from-rose-600 hover:to-rose-700 text-white text-sm font-bold shadow-lg shadow-rose-500/25 transition-all hover:scale-[1.02] inline-flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {deleting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Trash2 className="h-4 w-4" strokeWidth={2.5} />
                )}
                {deleting ? "Removing…" : "Yes, Remove"}
              </button>
            </div>
          </ModalShell>
        )}
      </AnimatePresence>

      {/* ======================= BULK DELETE MODAL ======================= */}
      <AnimatePresence>
        {showBulkDelete && (
          <ModalShell onClose={() => setShowBulkDelete(false)}>
            <div className="relative w-14 h-14 rounded-2xl bg-rose-500/15 text-rose-500 grid place-items-center mb-4">
              <AlertTriangle className="h-6 w-6" strokeWidth={2.5} />
            </div>
            <h3 className="relative text-xl font-black tracking-tight mb-2">
              Delete {selectedIds.size} faculty members?
            </h3>
            <p className="relative text-sm text-[var(--fg-muted)] leading-relaxed mb-6">
              This will permanently remove all selected profiles. This cannot be
              undone.
            </p>
            <div className="relative flex gap-2">
              <button
                onClick={() => setShowBulkDelete(false)}
                disabled={bulkWorking}
                className="flex-1 h-11 rounded-xl border border-[var(--border)] bg-[var(--bg-soft)]/60 hover:bg-[var(--bg-soft)] text-sm font-bold transition-all disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={bulkDelete}
                disabled={bulkWorking}
                className="flex-1 h-11 rounded-xl bg-gradient-to-r from-rose-500 to-rose-600 hover:from-rose-600 hover:to-rose-700 text-white text-sm font-bold shadow-lg shadow-rose-500/25 transition-all hover:scale-[1.02] inline-flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {bulkWorking ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Trash2 className="h-4 w-4" strokeWidth={2.5} />
                )}
                {bulkWorking ? "Deleting…" : "Delete All"}
              </button>
            </div>
          </ModalShell>
        )}
      </AnimatePresence>

      {/* ======================= IMPORT MODAL ======================= */}
      <AnimatePresence>
        {showImport && (
          <ModalShell onClose={() => !importing && setShowImport(false)}>
            <div className="relative w-14 h-14 rounded-2xl bg-violet-500/15 text-violet-500 grid place-items-center mb-4">
              <Upload className="h-6 w-6" strokeWidth={2.5} />
            </div>
            <h3 className="relative text-xl font-black tracking-tight mb-2">
              Import faculty from JSON
            </h3>
            <p className="relative text-sm text-[var(--fg-muted)] leading-relaxed mb-6">
              Select a JSON file containing an array of faculty objects. Each
              object must include a <code className="font-mono">name</code> field.
            </p>
            <button
              onClick={() => importRef.current?.click()}
              disabled={importing}
              className="relative w-full h-32 rounded-2xl border-2 border-dashed border-[var(--border)] hover:border-violet-500/40 hover:bg-violet-500/[0.04] transition-all inline-flex flex-col items-center justify-center gap-2 disabled:opacity-50"
            >
              {importing ? (
                <Loader2 className="h-8 w-8 animate-spin text-violet-500" />
              ) : (
                <FileJson className="h-8 w-8 text-violet-500" />
              )}
              <span className="text-xs font-bold">
                {importing ? "Importing…" : "Choose JSON file"}
              </span>
            </button>
            <input
              ref={importRef}
              type="file"
              accept="application/json"
              onChange={handleImportFile}
              className="hidden"
            />
            <div className="relative flex gap-2 mt-6">
              <button
                onClick={() => setShowImport(false)}
                disabled={importing}
                className="flex-1 h-11 rounded-xl border border-[var(--border)] bg-[var(--bg-soft)]/60 hover:bg-[var(--bg-soft)] text-sm font-bold transition-all disabled:opacity-50"
              >
                Cancel
              </button>
            </div>
          </ModalShell>
        )}
      </AnimatePresence>

      {/* ======================= DETAIL DRAWER ======================= */}
      <AnimatePresence>
        {drawerTeacher && (
          <DetailDrawer
            teacher={drawerTeacher}
            onClose={() => setDrawerId(null)}
            onEdit={() => {
              setDrawerId(null);
              openEdit(drawerTeacher);
            }}
            onDelete={() => {
              setDrawerId(null);
              setShowDeleteConfirm(drawerTeacher);
            }}
            onCopyLink={() =>
              copyLink(drawerTeacher.slug || slugify(drawerTeacher.name))
            }
            onCopyJson={() => copyJson(drawerTeacher)}
            onCopyVCard={() => copyVCard(drawerTeacher)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

/* ==========================================================================
 * SUB-COMPONENTS
 * ========================================================================== */

function StatCard({
  icon: Icon,
  label,
  value,
  tone,
  delay,
}: {
  icon: any;
  label: string;
  value: number;
  tone: "brand" | "warning" | "success" | "purple";
  delay: number;
}) {
  const toneCls = {
    brand: "text-brand-500 bg-brand-500/10 ring-brand-500/20",
    warning: "text-amber-500 bg-amber-500/10 ring-amber-500/20",
    success: "text-emerald-500 bg-emerald-500/10 ring-emerald-500/20",
    purple: "text-purple-500 bg-purple-500/10 ring-purple-500/20",
  }[tone];

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5, ease: EASE }}
      className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-5 rounded-[1.5rem] border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md shadow-sm hover:shadow-lg hover:border-[var(--border-strong)] transition-all duration-300 group"
    >
      <div
        className={`p-3 rounded-2xl ring-1 ring-inset ${toneCls} group-hover:scale-110 transition-transform duration-300`}
      >
        <Icon className="h-5 w-5" strokeWidth={2.5} />
      </div>
      <div className="min-w-0">
        <p className="text-3xl font-black leading-none tabular-nums tracking-tight">
          {value}
        </p>
        <p className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)] mt-2 truncate">
          {label}
        </p>
      </div>
    </motion.div>
  );
}

function FormField({
  label,
  hint,
  right,
  required,
  children,
}: {
  label: string;
  hint?: string;
  right?: React.ReactNode;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between ml-1">
        <label className="text-[11px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)]">
          {label}
          {required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
        {right ? right : hint ? (
          <span className="text-[10px] font-medium text-[var(--fg-muted)]/70">
            {hint}
          </span>
        ) : null}
      </div>
      {children}
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  icon: Icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: any;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`h-8 px-3 rounded-lg text-[10px] font-black uppercase tracking-[0.1em] inline-flex items-center gap-1.5 transition-all border ${
        active
          ? "bg-[var(--primary)]/10 text-[var(--primary)] border-[var(--primary)]/30"
          : "bg-[var(--bg-soft)]/60 text-[var(--fg-muted)] border-[var(--border)] hover:text-[var(--fg)]"
      }`}
    >
      <Icon className="h-3 w-3" strokeWidth={2.5} />
      {label}
    </button>
  );
}

function EmptyState({
  onAdd,
  onImport,
}: {
  onAdd: () => void;
  onImport: () => void;
}) {
  return (
    <div className="py-24 text-center border-2 border-dashed border-[var(--border)] rounded-[3rem] bg-[var(--card)]/30 backdrop-blur-md flex flex-col items-center">
      <div className="relative mb-6">
        <div className="absolute inset-0 bg-brand-500/20 rounded-full blur-2xl" />
        <Users
          className="relative h-20 w-20 text-[var(--fg-muted)] opacity-30"
          strokeWidth={1}
        />
      </div>
      <h3 className="text-2xl font-black mb-2 tracking-tight">
        Your faculty directory is empty
      </h3>
      <p className="text-[var(--fg-muted)] font-medium mb-6 max-w-md">
        Start building your team directory. Add members one by one, or import
        them all at once from JSON.
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        <Button
          onClick={onAdd}
          size="lg"
          className="rounded-xl font-bold gradient-brand shadow-lg shadow-brand-500/25 hover:scale-[1.02] transition-all"
        >
          <Plus className="h-4 w-4 mr-2" /> Add First Member
        </Button>
        <Button
          onClick={onImport}
          size="lg"
          variant="outline"
          className="rounded-xl font-bold"
        >
          <Upload className="h-4 w-4 mr-2" /> Import JSON
        </Button>
      </div>
    </div>
  );
}

function GridView({
  grouped,
  deleting,
  copiedId,
  selectedIds,
  selectionMode,
  onEdit,
  onDelete,
  onCopyLink,
  onDuplicate,
  onPreview,
  onToggleSelect,
  onReorder,
}: {
  grouped: Record<Role, Teacher[]>;
  deleting: string | null;
  copiedId: string | null;
  selectedIds: Set<string>;
  selectionMode: boolean;
  onEdit: (t: Teacher) => void;
  onDelete: (t: Teacher) => void;
  onCopyLink: (slug: string) => void;
  onDuplicate: (t: Teacher) => void;
  onPreview: (t: Teacher) => void;
  onToggleSelect: (id: string) => void;
  onReorder: (t: Teacher, d: "up" | "down") => void;
}) {
  return (
    <div className="space-y-16">
      {ROLE_ORDER.map((roleKey) => {
        const list = grouped[roleKey];
        if (list.length === 0) return null;
        const meta = ROLE_META[roleKey];
        const Icon = meta.icon;
        return (
          <motion.section
            key={roleKey}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            <div className="flex items-center gap-4 mb-8">
              <div className={`p-3 rounded-2xl bg-gradient-to-br ${meta.accent} text-white shadow-lg ring-1 ring-inset ring-white/20`}>
                <Icon className="h-5 w-5" strokeWidth={2.5} />
              </div>
              <div>
                <h2 className="text-2xl font-black tracking-tight flex items-center gap-3">
                  {meta.label}
                  <Badge
                    variant={meta.badge}
                    className="px-3 py-1 text-[11px] font-black uppercase tracking-[0.14em]"
                  >
                    {list.length} Members
                  </Badge>
                </h2>
              </div>
              <div className="flex-1 h-px bg-gradient-to-r from-[var(--border)] to-transparent" />
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              <AnimatePresence>
                {list.map((t, i) => (
                  <motion.div
                    key={t._id}
                    initial={{ opacity: 0, scale: 0.95, y: 15 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ delay: i * 0.04, ease: EASE }}
                  >
                    <TeacherCard
                      teacher={t}
                      deleting={deleting === t._id}
                      selected={selectedIds.has(t._id)}
                      selectionMode={selectionMode}
                      isCopied={copiedId === (t.slug || slugify(t.name))}
                      onEdit={() => onEdit(t)}
                      onDelete={() => onDelete(t)}
                      onCopyLink={() => onCopyLink(t.slug || slugify(t.name))}
                      onDuplicate={() => onDuplicate(t)}
                      onPreview={() => onPreview(t)}
                      onToggleSelect={() => onToggleSelect(t._id)}
                      onReorder={(d) => onReorder(t, d)}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </motion.section>
        );
      })}
    </div>
  );
}

function ListView({
  list,
  deleting,
  selectedIds,
  selectionMode,
  onEdit,
  onDelete,
  onPreview,
  onToggleSelect,
}: {
  list: Teacher[];
  deleting: string | null;
  selectedIds: Set<string>;
  selectionMode: boolean;
  onEdit: (t: Teacher) => void;
  onDelete: (t: Teacher) => void;
  onPreview: (t: Teacher) => void;
  onToggleSelect: (id: string) => void;
}) {
  return (
    <div className="space-y-2">
      {list.map((t, i) => {
        const meta =
          ROLE_META[(t.role as Role) in ROLE_META ? (t.role as Role) : "teacher"];
        const Icon = meta.icon;
        const pct = completeness(t);
        const selected = selectedIds.has(t._id);
        return (
          <motion.div
            key={t._id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.02, ease: EASE }}
            className={`group relative rounded-2xl border bg-[var(--card)]/60 backdrop-blur-md p-3 hover:shadow-lg hover:border-[var(--border-strong)] transition-all flex items-center gap-3 ${
              selected ? "border-[var(--primary)]/50 bg-[var(--primary)]/[0.03]" : "border-[var(--border)]"
            }`}
          >
            {selectionMode && (
              <button
                onClick={() => onToggleSelect(t._id)}
                className={`shrink-0 h-8 w-8 rounded-lg grid place-items-center transition-all ${
                  selected
                    ? "bg-[var(--primary)] text-white"
                    : "border border-[var(--border)] text-[var(--fg-muted)] hover:border-[var(--primary)]/40"
                }`}
              >
                {selected ? (
                  <Check className="h-4 w-4" strokeWidth={3} />
                ) : (
                  <Square className="h-4 w-4" strokeWidth={2.5} />
                )}
              </button>
            )}
            <button
              onClick={() => onPreview(t)}
              className="shrink-0 relative"
            >
              {t.image ? (
                <img
                  src={t.image}
                  alt={t.name}
                  className="h-14 w-14 rounded-xl object-cover ring-1 ring-black/10"
                />
              ) : (
                <div
                  className={`h-14 w-14 rounded-xl grid place-items-center text-white font-black text-lg bg-gradient-to-br ${meta.accent}`}
                >
                  {getInitials(t.name)}
                </div>
              )}
              <span className="absolute -top-1 -left-1 h-5 min-w-5 px-1 rounded-full bg-black/70 backdrop-blur-md text-white text-[9px] font-black grid place-items-center border border-white/20">
                #{t.order || 999}
              </span>
            </button>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-bold text-sm truncate">{t.name}</h3>
                <Badge
                  variant={meta.badge}
                  className="px-2 py-0.5 text-[9px] font-black uppercase tracking-[0.1em]"
                >
                  <Icon className="h-2.5 w-2.5 mr-1" strokeWidth={3} />
                  {meta.singular}
                </Badge>
              </div>
              <div className="flex items-center gap-3 text-[11px] font-semibold text-[var(--fg-muted)] mt-1 truncate">
                {t.designation && <span className="truncate">{t.designation}</span>}
                {t.subject && (
                  <>
                    <span className="opacity-40">·</span>
                    <span className="truncate">{t.subject}</span>
                  </>
                )}
                {t.email && (
                  <>
                    <span className="opacity-40">·</span>
                    <span className="truncate">{t.email}</span>
                  </>
                )}
              </div>
            </div>
            <div className="hidden md:flex items-center gap-1 shrink-0">
              <div className="flex flex-col items-end mr-2">
                <span className={`text-[10px] font-black tabular-nums ${completenessTone(pct)}`}>
                  {pct}%
                </span>
                <div className="w-16 h-1 rounded-full bg-[var(--bg-soft)] overflow-hidden mt-1">
                  <div
                    className={`h-full rounded-full ${
                      pct >= 90
                        ? "bg-emerald-500"
                        : pct >= 60
                        ? "bg-amber-500"
                        : "bg-rose-500"
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
              <button
                onClick={() => onPreview(t)}
                className="p-2 rounded-lg text-[var(--fg-muted)] hover:text-[var(--primary)] hover:bg-[var(--primary)]/10 transition-colors"
                title="Preview"
              >
                <Eye className="h-3.5 w-3.5" strokeWidth={2.5} />
              </button>
              <button
                onClick={() => onEdit(t)}
                className="p-2 rounded-lg text-[var(--fg-muted)] hover:text-[var(--primary)] hover:bg-[var(--primary)]/10 transition-colors"
                title="Edit"
              >
                <Edit className="h-3.5 w-3.5" strokeWidth={2.5} />
              </button>
              <button
                onClick={() => onDelete(t)}
                disabled={deleting === t._id}
                className="p-2 rounded-lg text-[var(--fg-muted)] hover:text-rose-500 hover:bg-rose-500/10 transition-colors disabled:opacity-50"
                title="Delete"
              >
                {deleting === t._id ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={2.5} />
                )}
              </button>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

function TableView({
  list,
  sortBy,
  setSortBy,
  deleting,
  selectedIds,
  selectionMode,
  onEdit,
  onDelete,
  onPreview,
  onToggleSelect,
}: {
  list: Teacher[];
  sortBy: SortKey;
  setSortBy: (s: SortKey) => void;
  deleting: string | null;
  selectedIds: Set<string>;
  selectionMode: boolean;
  onEdit: (t: Teacher) => void;
  onDelete: (t: Teacher) => void;
  onPreview: (t: Teacher) => void;
  onToggleSelect: (id: string) => void;
}) {
  const headerCols: { key: SortKey | null; label: string; width?: string }[] = [
    { key: "order", label: "#", width: "w-16" },
    { key: "name", label: "Name" },
    { key: "role", label: "Role" },
    { key: "subject", label: "Subject" },
    { key: "designation", label: "Designation" },
    { key: null, label: "Contact" },
    { key: null, label: "Actions", width: "w-32" },
  ];

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-[var(--bg-soft)]/60 border-b border-[var(--border)]">
              {selectionMode && <th className="px-3 py-3 w-10" />}
              {headerCols.map((col) => (
                <th
                  key={col.label}
                  className={`px-3 py-3 text-left text-[10px] font-black uppercase tracking-[0.14em] text-[var(--fg-muted)] ${
                    col.width || ""
                  }`}
                >
                  {col.key ? (
                    <button
                      onClick={() => setSortBy(col.key!)}
                      className={`inline-flex items-center gap-1.5 hover:text-[var(--fg)] transition-colors ${
                        sortBy === col.key ? "text-[var(--primary)]" : ""
                      }`}
                    >
                      {col.label}
                      {sortBy === col.key ? (
                        <ArrowUp className="h-3 w-3" strokeWidth={3} />
                      ) : (
                        <ArrowUpDown className="h-3 w-3 opacity-40" strokeWidth={2.5} />
                      )}
                    </button>
                  ) : (
                    col.label
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {list.map((t, i) => {
              const meta =
                ROLE_META[(t.role as Role) in ROLE_META ? (t.role as Role) : "teacher"];
              const Icon = meta.icon;
              const selected = selectedIds.has(t._id);
              return (
                <motion.tr
                  key={t._id}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.015 }}
                  className={`border-b border-[var(--border)]/60 hover:bg-[var(--bg-soft)]/40 transition-colors ${
                    selected ? "bg-[var(--primary)]/[0.03]" : ""
                  }`}
                >
                  {selectionMode && (
                    <td className="px-3 py-3">
                      <button
                        onClick={() => onToggleSelect(t._id)}
                        className={`h-6 w-6 rounded-md grid place-items-center transition-all ${
                          selected
                            ? "bg-[var(--primary)] text-white"
                            : "border border-[var(--border)] text-[var(--fg-muted)] hover:border-[var(--primary)]/40"
                        }`}
                      >
                        {selected && <Check className="h-3 w-3" strokeWidth={3} />}
                      </button>
                    </td>
                  )}
                  <td className="px-3 py-3 text-xs font-mono font-black text-[var(--fg-muted)]">
                    #{t.order || 999}
                  </td>
                  <td className="px-3 py-3">
                    <button
                      onClick={() => onPreview(t)}
                      className="flex items-center gap-2 group"
                    >
                      {t.image ? (
                        <img
                          src={t.image}
                          alt={t.name}
                          className="h-8 w-8 rounded-lg object-cover ring-1 ring-black/10 shrink-0"
                        />
                      ) : (
                        <div
                          className={`h-8 w-8 rounded-lg grid place-items-center text-white font-black text-xs bg-gradient-to-br ${meta.accent} shrink-0`}
                        >
                          {getInitials(t.name)}
                        </div>
                      )}
                      <span className="font-bold text-xs group-hover:text-[var(--primary)] transition-colors truncate max-w-[180px]">
                        {t.name}
                      </span>
                    </button>
                  </td>
                  <td className="px-3 py-3">
                    <Badge
                      variant={meta.badge}
                      className="px-2 py-0.5 text-[9px] font-black uppercase tracking-[0.1em]"
                    >
                      <Icon className="h-2.5 w-2.5 mr-1" strokeWidth={3} />
                      {meta.singular}
                    </Badge>
                  </td>
                  <td className="px-3 py-3 text-xs font-semibold text-[var(--fg-muted)] truncate max-w-[150px]">
                    {t.subject || "—"}
                  </td>
                  <td className="px-3 py-3 text-xs font-semibold text-[var(--fg-muted)] truncate max-w-[150px]">
                    {t.designation || "—"}
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-1">
                      {t.email && (
                        <a
                          href={`mailto:${t.email}`}
                          className="p-1.5 rounded-md text-[var(--fg-muted)] hover:text-[var(--primary)] hover:bg-[var(--primary)]/10 transition-colors"
                          title={t.email}
                        >
                          <Mail className="h-3 w-3" strokeWidth={2.5} />
                        </a>
                      )}
                      {t.phone && (
                        <a
                          href={`tel:${t.phone}`}
                          className="p-1.5 rounded-md text-[var(--fg-muted)] hover:text-emerald-500 hover:bg-emerald-500/10 transition-colors"
                          title={t.phone}
                        >
                          <Phone className="h-3 w-3" strokeWidth={2.5} />
                        </a>
                      )}
                      {t.facebook && (
                        <a href={facebookUrl(t.facebook)} target="_blank" rel="noreferrer" className="p-1.5 rounded-md text-[var(--fg-muted)] hover:text-blue-600 hover:bg-blue-500/10 transition-colors" title="Facebook profile">
                          <Facebook className="h-3 w-3" strokeWidth={2.5} />
                        </a>
                      )}
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-0.5">
                      <button
                        onClick={() => onEdit(t)}
                        className="p-1.5 rounded-md text-[var(--fg-muted)] hover:text-[var(--primary)] hover:bg-[var(--primary)]/10 transition-colors"
                        title="Edit"
                      >
                        <Edit className="h-3 w-3" strokeWidth={2.5} />
                      </button>
                      <button
                        onClick={() => onDelete(t)}
                        disabled={deleting === t._id}
                        className="p-1.5 rounded-md text-[var(--fg-muted)] hover:text-rose-500 hover:bg-rose-500/10 transition-colors disabled:opacity-50"
                        title="Delete"
                      >
                        {deleting === t._id ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <Trash2 className="h-3 w-3" strokeWidth={2.5} />
                        )}
                      </button>
                    </div>
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function TeacherCard({
  teacher: t,
  deleting,
  selected,
  selectionMode,
  isCopied,
  onEdit,
  onDelete,
  onCopyLink,
  onDuplicate,
  onPreview,
  onToggleSelect,
  onReorder,
}: {
  teacher: Teacher;
  deleting: boolean;
  selected: boolean;
  selectionMode: boolean;
  isCopied: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onCopyLink: () => void;
  onDuplicate: () => void;
  onPreview: () => void;
  onToggleSelect: () => void;
  onReorder: (d: "up" | "down") => void;
}) {
  const meta =
    ROLE_META[(t.role as Role) in ROLE_META ? (t.role as Role) : "teacher"];
  const Icon = meta.icon;
  const publicSlug = t.slug || slugify(t.name);
  const pct = completeness(t);

  return (
    <div
      className={`group relative flex flex-col h-full overflow-hidden rounded-[2rem] border bg-[var(--card)]/60 backdrop-blur-xl hover:shadow-2xl hover:shadow-black/[0.06] transition-all duration-500 ${
        selected
          ? "border-[var(--primary)]/60 ring-2 ring-[var(--primary)]/20"
          : "border-[var(--border)] hover:border-[var(--primary)]/40"
      }`}
    >
      {/* Completeness Ring */}
      <div className="absolute top-4 right-4 z-20 flex items-center gap-1.5">
        <div className="relative h-9 w-9">
          <svg className="h-9 w-9 -rotate-90" viewBox="0 0 36 36">
            <circle
              cx="18"
              cy="18"
              r="15"
              fill="none"
              stroke="rgba(255,255,255,0.2)"
              strokeWidth="3"
            />
            <circle
              cx="18"
              cy="18"
              r="15"
              fill="none"
              stroke={
                pct >= 90
                  ? "#10b981"
                  : pct >= 60
                  ? "#f59e0b"
                  : "#f43f5e"
              }
              strokeWidth="3"
              strokeDasharray={`${(pct / 100) * 94.2} 94.2`}
              strokeLinecap="round"
            />
          </svg>
          <span className="absolute inset-0 grid place-items-center text-[9px] font-black text-white drop-shadow">
            {pct}
          </span>
        </div>
      </div>

      {/* Rank */}
      <div className="absolute top-4 left-4 z-20 px-2 py-1 rounded-lg bg-black/50 backdrop-blur-md border border-white/20 text-white text-[10px] font-black uppercase tracking-wider">
        #{t.order || 999}
      </div>

      {/* Selection checkbox */}
      {selectionMode && (
        <button
          onClick={onToggleSelect}
          className={`absolute top-4 left-20 z-20 h-7 w-7 rounded-lg grid place-items-center transition-all ${
            selected
              ? "bg-[var(--primary)] text-white shadow-lg"
              : "bg-black/40 backdrop-blur-md border border-white/30 text-white hover:bg-black/60"
          }`}
        >
          {selected && <Check className="h-4 w-4" strokeWidth={3} />}
        </button>
      )}

      {/* Image */}
      <div className="relative aspect-[4/3] bg-gradient-to-br from-[var(--primary)]/10 to-transparent overflow-hidden">
        {t.image ? (
          <img
            src={t.image}
            alt={t.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
          />
        ) : (
          <div
            className={`w-full h-full grid place-items-center bg-gradient-to-br ${meta.accent} text-white text-5xl font-black`}
          >
            <span className="relative drop-shadow-lg">{getInitials(t.name)}</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent opacity-80" />

        <Badge
          variant={meta.badge}
          className="absolute bottom-3 left-3 shadow-lg shadow-black/20 ring-1 ring-inset ring-white/20 px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.14em]"
        >
          <Icon className="h-2.5 w-2.5 mr-1" strokeWidth={3} />
          {meta.singular}
        </Badge>

        {/* Hover URL bar */}
        <div className="absolute bottom-3 right-3 left-20 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="flex-1 px-2 py-1 rounded-md bg-white/10 backdrop-blur-md border border-white/20 truncate text-[10px] text-white font-mono">
            /teachers/{publicSlug}
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onCopyLink();
            }}
            className="p-1.5 rounded-md bg-white/10 backdrop-blur-md border border-white/20 text-white hover:bg-white/20 transition-all shrink-0"
            title="Copy link"
          >
            {isCopied ? (
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="p-5 flex-1 flex flex-col relative">
        <h3
          onClick={onPreview}
          className="font-bold text-lg truncate tracking-tight text-[var(--fg)] cursor-pointer hover:text-[var(--primary)] transition-colors"
        >
          {t.name}
        </h3>
        <p className="text-[11px] font-black uppercase tracking-[0.14em] text-[var(--fg-muted)] mt-1 truncate">
          {t.designation || "—"}
        </p>

        {(t.subject || t.qualification) && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            <span className="inline-block px-2.5 py-1 rounded-md bg-[var(--primary)]/10 text-[var(--primary)] text-[10px] font-black uppercase tracking-wider ring-1 ring-inset ring-[var(--primary)]/20">
              {t.subject}
            </span>
            {t.qualification && (
              <span className="inline-block px-2.5 py-1 rounded-md bg-[var(--bg-soft)] text-[var(--fg-muted)] text-[10px] font-black uppercase tracking-wider ring-1 ring-inset ring-[var(--border)]">
                {t.qualification.split(" ").slice(0, 2).join(" ")}
              </span>
            )}
          </div>
        )}

        <div className="mt-3 space-y-1.5 text-[11px] font-semibold text-[var(--fg-muted)]">
          {t.email && <p className="flex items-center gap-1.5 truncate"><Mail className="h-3.5 w-3.5 shrink-0" />{t.email}</p>}
          {t.address && <p className="flex items-start gap-1.5"><MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" /><span className="line-clamp-2">{t.address}</span></p>}
        </div>

        {/* Order controls */}
        <div className="flex items-center gap-1 mt-3">
          <button
            onClick={() => onReorder("up")}
            className="p-1 rounded text-[var(--fg-muted)]/50 hover:text-[var(--primary)] hover:bg-[var(--primary)]/10 transition-colors"
            title="Move up"
          >
            <ArrowUpCircle className="h-3.5 w-3.5" strokeWidth={2.5} />
          </button>
          <button
            onClick={() => onReorder("down")}
            className="p-1 rounded text-[var(--fg-muted)]/50 hover:text-[var(--primary)] hover:bg-[var(--primary)]/10 transition-colors"
            title="Move down"
          >
            <ArrowDownCircle className="h-3.5 w-3.5" strokeWidth={2.5} />
          </button>
          <div className="flex-1" />
          <div className="flex items-center gap-1">
            {t.email && (
              <a
                href={`mailto:${t.email}`}
                className="p-1 rounded text-[var(--fg-muted)]/70 hover:text-[var(--primary)] transition-colors"
                title={t.email}
                onClick={(e) => e.stopPropagation()}
              >
                <Mail className="h-3.5 w-3.5" strokeWidth={2.5} />
              </a>
            )}
            {t.phone && (
              <a
                href={`tel:${t.phone}`}
                className="p-1 rounded text-[var(--fg-muted)]/70 hover:text-emerald-500 transition-colors"
                title={t.phone}
                onClick={(e) => e.stopPropagation()}
              >
                <Phone className="h-3.5 w-3.5" strokeWidth={2.5} />
              </a>
            )}
            {t.facebook && (
              <a href={facebookUrl(t.facebook)} target="_blank" rel="noreferrer" className="p-1 rounded text-[var(--fg-muted)]/70 hover:text-blue-600 transition-colors" title="Facebook profile" onClick={(e) => e.stopPropagation()}>
                <Facebook className="h-3.5 w-3.5" strokeWidth={2.5} />
              </a>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-1.5 mt-auto pt-4 border-t border-[var(--border)]">
          <Button
            variant="outline"
            size="sm"
            className="flex-1 h-9 rounded-lg font-bold text-xs hover:border-[var(--primary)]/40 hover:text-[var(--primary)] transition-all"
            onClick={onEdit}
          >
            <Edit className="h-3.5 w-3.5 mr-1.5" /> Edit
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onPreview}
            className="h-9 w-9 rounded-lg p-0 text-[var(--fg-muted)] hover:text-[var(--primary)] hover:bg-[var(--primary)]/10 transition-all shrink-0"
            title="Preview"
          >
            <Eye className="h-3.5 w-3.5" strokeWidth={2.5} />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onDuplicate}
            className="h-9 w-9 rounded-lg p-0 text-[var(--fg-muted)] hover:text-amber-500 hover:bg-amber-500/10 transition-all shrink-0"
            title="Duplicate"
          >
            <Clipboard className="h-3.5 w-3.5" strokeWidth={2.5} />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onDelete}
            disabled={deleting}
            className="h-9 w-9 rounded-lg p-0 text-[var(--fg-muted)] hover:text-red-500 hover:bg-red-500/10 transition-all shrink-0"
            title="Delete"
          >
            {deleting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Trash2 className="h-4 w-4" strokeWidth={2.5} />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

function DetailDrawer({
  teacher: t,
  onClose,
  onEdit,
  onDelete,
  onCopyLink,
  onCopyJson,
  onCopyVCard,
}: {
  teacher: Teacher;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onCopyLink: () => void;
  onCopyJson: () => void;
  onCopyVCard: () => void;
}) {
  const meta =
    ROLE_META[(t.role as Role) in ROLE_META ? (t.role as Role) : "teacher"];
  const Icon = meta.icon;
  const pct = completeness(t);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-end"
    >
      <motion.div
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", stiffness: 320, damping: 32 }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md h-full bg-[var(--card)] border-l border-[var(--border)] shadow-2xl overflow-y-auto"
      >
        {/* Header image */}
        <div className={`relative aspect-[4/3] bg-gradient-to-br ${meta.accent} overflow-hidden`}>
          {t.image ? (
            <img src={t.image} alt={t.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full grid place-items-center text-white text-7xl font-black">
              {getInitials(t.name)}
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
          <button
            onClick={onClose}
            className="absolute top-4 right-4 h-9 w-9 rounded-full bg-black/50 backdrop-blur-md border border-white/20 text-white hover:bg-black/70 grid place-items-center transition-all"
            aria-label="Close"
          >
            <X className="h-4 w-4" strokeWidth={2.5} />
          </button>
          <div className="absolute bottom-4 left-4 right-4">
            <Badge
              variant={meta.badge}
              className="px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.14em] ring-1 ring-inset ring-white/20"
            >
              <Icon className="h-2.5 w-2.5 mr-1" strokeWidth={3} />
              {meta.singular}
            </Badge>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <h2 className="text-2xl font-black tracking-tight">{t.name}</h2>
            <p className="text-[11px] font-black uppercase tracking-[0.14em] text-[var(--fg-muted)] mt-1">
              {t.designation || "—"} {t.subject ? `· ${t.subject}` : ""}
            </p>
            <div className="flex items-center gap-2 mt-3">
              <span className={`text-[10px] font-black tabular-nums ${completenessTone(pct)}`}>
                {pct}% complete
              </span>
              <div className="flex-1 h-1 rounded-full bg-[var(--bg-soft)] overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    pct >= 90
                      ? "bg-emerald-500"
                      : pct >= 60
                      ? "bg-amber-500"
                      : "bg-rose-500"
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <InfoTile icon={Hash} label="Order" value={`#${t.order || 999}`} />
            <InfoTile icon={Calendar} label="Joined" value={t.createdAt ? new Date(t.createdAt).toLocaleDateString() : "—"} />
          </div>

          {t.bio && (
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.14em] text-[var(--fg-muted)] mb-2">
                Biography
              </p>
              <p className="text-sm text-[var(--fg)] leading-relaxed whitespace-pre-wrap">
                {t.bio}
              </p>
            </div>
          )}

          <div className="space-y-2">
            <p className="text-[10px] font-black uppercase tracking-[0.14em] text-[var(--fg-muted)]">
              Contact
            </p>
            {t.email && (
              <a
                href={`mailto:${t.email}`}
                className="flex items-center gap-3 p-3 rounded-xl border border-[var(--border)] hover:border-[var(--primary)]/40 hover:bg-[var(--primary)]/[0.03] transition-all group"
              >
                <Mail className="h-4 w-4 text-[var(--primary)]" strokeWidth={2.5} />
                <span className="text-sm font-semibold truncate flex-1">{t.email}</span>
                <ArrowRight className="h-3.5 w-3.5 text-[var(--fg-muted)] group-hover:text-[var(--primary)] group-hover:translate-x-0.5 transition-all" />
              </a>
            )}
            {t.phone && (
              <a
                href={`tel:${t.phone}`}
                className="flex items-center gap-3 p-3 rounded-xl border border-[var(--border)] hover:border-emerald-500/40 hover:bg-emerald-500/[0.03] transition-all group"
              >
                <Phone className="h-4 w-4 text-emerald-500" strokeWidth={2.5} />
                <span className="text-sm font-semibold truncate flex-1">{t.phone}</span>
                <ArrowRight className="h-3.5 w-3.5 text-[var(--fg-muted)] group-hover:text-emerald-500 group-hover:translate-x-0.5 transition-all" />
              </a>
            )}
          </div>

          {t.facebook && (
            <a href={facebookUrl(t.facebook)} target="_blank" rel="noreferrer" className="flex items-center gap-3 p-3 rounded-xl border border-[var(--border)] hover:border-blue-500/40 hover:bg-blue-500/[0.03] transition-all group">
              <Facebook className="h-4 w-4 text-blue-600" strokeWidth={2.5} />
              <span className="text-sm font-semibold truncate flex-1">Facebook Profile</span>
              <ArrowRight className="h-3.5 w-3.5 text-[var(--fg-muted)] group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all" />
            </a>
          )}
          {t.address && <InfoRow icon={MapPin} label="Address" value={t.address} />}
          {t.qualification && (
            <InfoRow icon={GraduationCap} label="Qualification" value={t.qualification} />
          )}
          {t.experience && (
            <InfoRow icon={Briefcase} label="Experience" value={t.experience} />
          )}

          <div className="space-y-2 pt-4 border-t border-[var(--border)]">
            <button
              onClick={onCopyLink}
              className="w-full h-10 rounded-xl border border-[var(--border)] bg-[var(--bg-soft)]/60 hover:bg-[var(--bg-soft)] hover:border-[var(--primary)]/40 text-xs font-bold inline-flex items-center justify-center gap-2 transition-all"
            >
              <Share2 className="h-3.5 w-3.5" /> Copy public link
            </button>
            <button
              onClick={onCopyVCard}
              className="w-full h-10 rounded-xl border border-[var(--border)] bg-[var(--bg-soft)]/60 hover:bg-[var(--bg-soft)] hover:border-emerald-500/40 text-xs font-bold inline-flex items-center justify-center gap-2 transition-all"
            >
              <Copy className="h-3.5 w-3.5" /> Copy vCard
            </button>
            <button
              onClick={onCopyJson}
              className="w-full h-10 rounded-xl border border-[var(--border)] bg-[var(--bg-soft)]/60 hover:bg-[var(--bg-soft)] hover:border-violet-500/40 text-xs font-bold inline-flex items-center justify-center gap-2 transition-all"
            >
              <FileJson className="h-3.5 w-3.5" /> Copy JSON
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-4 border-t border-[var(--border)]">
            <button
              onClick={onEdit}
              className="h-11 rounded-xl gradient-brand text-white text-xs font-bold shadow-lg shadow-brand-500/25 hover:scale-[1.02] transition-all inline-flex items-center justify-center gap-2"
            >
              <Edit className="h-3.5 w-3.5" strokeWidth={2.5} /> Edit Profile
            </button>
            <button
              onClick={onDelete}
              className="h-11 rounded-xl bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 text-xs font-bold transition-all inline-flex items-center justify-center gap-2"
            >
              <Trash2 className="h-3.5 w-3.5" strokeWidth={2.5} /> Delete
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

function InfoTile({ icon: Icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <div className="p-3 rounded-xl border border-[var(--border)] bg-[var(--bg-soft)]/40">
      <div className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-[0.12em] text-[var(--fg-muted)] mb-1">
        <Icon className="h-3 w-3" strokeWidth={2.5} />
        {label}
      </div>
      <div className="text-sm font-bold truncate">{value}</div>
    </div>
  );
}

function InfoRow({ icon: Icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3 p-3 rounded-xl border border-[var(--border)] bg-[var(--bg-soft)]/40">
      <Icon className="h-4 w-4 text-[var(--fg-muted)] mt-0.5 shrink-0" strokeWidth={2.5} />
      <div className="flex-1 min-w-0">
        <p className="text-[9px] font-black uppercase tracking-[0.12em] text-[var(--fg-muted)] mb-0.5">
          {label}
        </p>
        <p className="text-sm font-semibold">{value}</p>
      </div>
    </div>
  );
}

function ModalShell({
  children,
  onClose,
}: {
  children: React.ReactNode;
  onClose: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 grid place-items-center bg-black/60 backdrop-blur-sm p-4"
    >
      <motion.div
        initial={{ scale: 0.9, y: 20, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.95, y: 10, opacity: 0 }}
        transition={{ type: "spring", stiffness: 400, damping: 30 }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md rounded-3xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-2xl overflow-hidden"
      >
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-brand-500/20 rounded-full blur-3xl pointer-events-none" />
        {children}
      </motion.div>
    </motion.div>
  );
}