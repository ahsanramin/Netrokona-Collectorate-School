"use client";

/* Aurum Prime X dashboard layer — premium navy, emerald, gold and cream design. */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { api, extractArray } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  Shield, ShieldCheck, ShieldAlert, ShieldX, Trash2,
  Search, X, Loader2, Users, Sparkles, Crown,
  UserPlus, UserCog, Mail, Copy, Check, CheckCircle2,
  AlertTriangle, Filter, ArrowUpDown, ArrowUp, ArrowDown,
  LayoutGrid, List, Table2, Download, FileJson, FileText,
  Eye, RotateCcw, Square, CheckSquare, ChevronDown,
  User, Clock, Calendar, Activity, Fingerprint,
  Hash, ExternalLink, ArrowRight, UserCheck,
  UserX, SlidersHorizontal, Zap, Info, Send,
  Keyboard, CircleAlert, BarChart3, TrendingUp,
  MessageSquare, Fingerprint as FingerprintIcon,
  Lock, Unlock, CircleDot, Star, StarOff,
  Award, ShieldQuestion, BadgeCheck, MailOpen,
  UserRound, Layers, Building2,
} from "lucide-react";

/* ==========================================================================
 * CONSTANTS
 * ========================================================================== */

const EASE = [0.22, 1, 0.36, 1] as const;

type Role = "admin" | "member";
type SortKey = "role" | "name" | "email" | "recent";
type ViewMode = "grid" | "list" | "table";
type RoleFilter = "all" | "admin" | "member";

type User = {
  _id: string;
  name: string;
  email: string;
  image?: string | null;
  role: "admin" | "member" | string;
  emailVerified?: boolean;
  createdAt?: string;
  updatedAt?: string;
  lastLoginAt?: string;
};

const SORT_OPTIONS: { value: SortKey; label: string; icon: any }[] = [
  { value: "role", label: "By Role (Admins first)", icon: Crown },
  { value: "name", label: "By Name (A–Z)", icon: User },
  { value: "email", label: "By Email (A–Z)", icon: Mail },
  { value: "recent", label: "Recently Joined", icon: Clock },
];

const ROLE_FILTERS: { value: RoleFilter; label: string; icon: any }[] = [
  { value: "all", label: "All Users", icon: Users },
  { value: "admin", label: "Admins", icon: Crown },
  { value: "member", label: "Members", icon: User },
];

const AVATAR_GRADIENTS = [
  "from-blue-500 to-indigo-500",
  "from-emerald-500 to-teal-500",
  "from-violet-500 to-purple-500",
  "from-rose-500 to-pink-500",
  "from-amber-500 to-orange-500",
  "from-cyan-500 to-sky-500",
  "from-fuchsia-500 to-pink-500",
  "from-lime-500 to-green-500",
];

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

function avatarGradient(seed: string) {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash << 5) - hash + seed.charCodeAt(i);
  return AVATAR_GRADIENTS[Math.abs(hash) % AVATAR_GRADIENTS.length];
}

function formatDate(d?: string) {
  if (!d) return "—";
  try {
    return new Date(d).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return "—";
  }
}

function timeAgo(d?: string) {
  if (!d) return "Never";
  try {
    const now = Date.now();
    const then = new Date(d).getTime();
    const diff = Math.floor((now - then) / 1000);
    if (diff < 60) return "Just now";
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
    return formatDate(d);
  } catch {
    return "—";
  }
}

function sortUsers(list: User[], key: SortKey): User[] {
  const copy = [...list];
  switch (key) {
    case "name":
      return copy.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
    case "email":
      return copy.sort((a, b) => (a.email || "").localeCompare(b.email || ""));
    case "recent":
      return copy.sort(
        (a, b) =>
          new Date(b.createdAt || 0).getTime() -
          new Date(a.createdAt || 0).getTime()
      );
    case "role":
    default:
      return copy.sort((a, b) => {
        const aA = a.role === "admin" ? 0 : 1;
        const bA = b.role === "admin" ? 0 : 1;
        if (aA !== bA) return aA - bA;
        return (a.name || "").localeCompare(b.name || "");
      });
  }
}

/* ==========================================================================
 * MAIN COMPONENT
 * ========================================================================== */

export default function AdminUsers() {
  /* ---------- Data ---------- */
  const [users, setUsers] = useState<User[]>([]);
  const [me, setMe] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  /* ---------- Toolbar ---------- */
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [sortBy, setSortBy] = useState<SortKey>("role");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [showSortMenu, setShowSortMenu] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [filterVerified, setFilterVerified] = useState(false);
  const [filterUnverified, setFilterUnverified] = useState(false);

  /* ---------- Selection ---------- */
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkWorking, setBulkWorking] = useState(false);
  const [showBulkDelete, setShowBulkDelete] = useState(false);

  /* ---------- Row-level ---------- */
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [drawerId, setDrawerId] = useState<string | null>(null);

  /* ---------- Confirmations ---------- */
  const [confirmRole, setConfirmRole] = useState<User | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<User | null>(null);

  /* ---------- Refs ---------- */
  const searchRef = useRef<HTMLInputElement>(null);

  /* ==========================================================================
   * DATA LOADING
   * ========================================================================== */

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [usersRes, meRes] = await Promise.allSettled([
        api.get<any>("/api/users"),
        api.get<any>("/api/users/me"),
      ]);

      if (usersRes.status === "fulfilled") {
        setUsers(extractArray<User>(usersRes.value));
      } else {
        toast.error((usersRes.reason as any)?.message || "Failed to load users");
        setUsers([]);
      }

      if (meRes.status === "fulfilled") {
        const m = (meRes.value as any)?.data || (meRes.value as any);
        setMe(m || null);
      }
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
    let list = users.filter((u) => {
      const matchesSearch =
        !q ||
        [u.name, u.email, u.role]
          .filter(Boolean)
          .some((v) => String(v).toLowerCase().includes(q));
      const matchesRole = roleFilter === "all" || u.role === roleFilter;
      const matchesVerified = !filterVerified || !!u.emailVerified;
      const matchesUnverified = !filterUnverified || !u.emailVerified;
      return matchesSearch && matchesRole && matchesVerified && matchesUnverified;
    });
    list = sortUsers(list, sortBy);
    return list;
  }, [users, search, roleFilter, sortBy, filterVerified, filterUnverified]);

  const stats = useMemo(() => {
    const total = users.length;
    const admins = users.filter((u) => u.role === "admin").length;
    const members = total - admins;
    const verified = users.filter((u) => u.emailVerified).length;
    return { total, admins, members, verified };
  }, [users]);

  const activeFilterCount = useMemo(() => {
    let c = 0;
    if (roleFilter !== "all") c++;
    if (filterVerified) c++;
    if (filterUnverified) c++;
    return c;
  }, [roleFilter, filterVerified, filterUnverified]);

  const drawerUser = useMemo(
    () => users.find((u) => u._id === drawerId) || null,
    [users, drawerId]
  );

  const isMe = useCallback(
    (u: User) => me?.email && u.email === me.email,
    [me]
  );

  /* ==========================================================================
   * KEYBOARD
   * ========================================================================== */

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      const typing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
      if (e.key === "Escape") {
        if (confirmRole) setConfirmRole(null);
        else if (confirmDelete) setConfirmDelete(null);
        else if (showBulkDelete) setShowBulkDelete(false);
        else if (drawerId) setDrawerId(null);
        else if (selectionMode) {
          setSelectionMode(false);
          setSelectedIds(new Set());
        }
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
      if (!typing && e.key === "/" && !selectionMode) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [confirmRole, confirmDelete, showBulkDelete, drawerId, selectionMode]);

  /* ==========================================================================
   * ACTIONS
   * ========================================================================== */

  function requestRoleToggle(u: User) {
    if (isMe(u)) {
      toast.error("You cannot change your own role.");
      return;
    }
    setConfirmRole(u);
  }

  async function confirmRoleToggle() {
    if (!confirmRole) return;
    const u = confirmRole;
    const isPromoting = u.role !== "admin";
    const endpoint = isPromoting ? "make-admin" : "make-member";
    setUpdatingId(u._id);
    try {
      await api.post(`/api/users/${u._id}/${endpoint}`);
      toast.success(
        isPromoting ? `${u.name} promoted to Admin` : `${u.name} demoted to Member`
      );
      setUsers((prev) =>
        prev.map((x) =>
          x._id === u._id ? { ...x, role: isPromoting ? "admin" : "member" } : x
        )
      );
      setConfirmRole(null);
    } catch (e: any) {
      toast.error(e?.message || "Failed to update role");
    } finally {
      setUpdatingId(null);
    }
  }

  function requestDelete(u: User) {
    if (isMe(u)) {
      toast.error("You cannot delete your own account.");
      return;
    }
    setConfirmDelete(u);
  }

  async function confirmDeleteUser() {
    if (!confirmDelete) return;
    const u = confirmDelete;
    setDeletingId(u._id);
    try {
      await api.del(`/api/users/${u._id}`);
      toast.success(`${u.name} removed`);
      setUsers((prev) => prev.filter((x) => x._id !== u._id));
      setConfirmDelete(null);
      if (drawerId === u._id) setDrawerId(null);
    } catch (e: any) {
      toast.error(e?.message || "Failed to delete user");
    } finally {
      setDeletingId(null);
    }
  }

  /* ==========================================================================
   * BULK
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
    const safe = filtered.filter((u) => !isMe(u));
    setSelectedIds(new Set(safe.map((u) => u._id)));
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
      await Promise.all(ids.map((id) => api.del(`/api/users/${id}`)));
      setUsers((prev) => prev.filter((u) => !selectedIds.has(u._id)));
      toast.success(
        `${ids.length} user${ids.length === 1 ? "" : "s"} removed`
      );
      clearSelection();
      setShowBulkDelete(false);
    } catch (e: any) {
      toast.error(e?.message || "Bulk delete failed");
    } finally {
      setBulkWorking(false);
    }
  }

  async function bulkPromote() {
    if (selectedIds.size === 0) return;
    setBulkWorking(true);
    try {
      const ids = Array.from(selectedIds);
      await Promise.all(ids.map((id) => api.post(`/api/users/${id}/make-admin`)));
      setUsers((prev) =>
        prev.map((u) => (selectedIds.has(u._id) ? { ...u, role: "admin" } : u))
      );
      toast.success(`${ids.length} user${ids.length === 1 ? "" : "s"} promoted`);
      clearSelection();
    } catch (e: any) {
      toast.error(e?.message || "Bulk promote failed");
    } finally {
      setBulkWorking(false);
    }
  }

  async function bulkDemote() {
    if (selectedIds.size === 0) return;
    setBulkWorking(true);
    try {
      const ids = Array.from(selectedIds);
      await Promise.all(ids.map((id) => api.post(`/api/users/${id}/make-member`)));
      setUsers((prev) =>
        prev.map((u) => (selectedIds.has(u._id) ? { ...u, role: "member" } : u))
      );
      toast.success(`${ids.length} user${ids.length === 1 ? "" : "s"} demoted`);
      clearSelection();
    } catch (e: any) {
      toast.error(e?.message || "Bulk demote failed");
    } finally {
      setBulkWorking(false);
    }
  }

  /* ==========================================================================
   * COPY / EXPORT
   * ========================================================================== */

  function copyEmail(email: string) {
    navigator.clipboard.writeText(email);
    setCopiedId(email);
    toast.success("Email copied");
    setTimeout(() => setCopiedId(null), 1800);
  }

  function copyJson(u: User) {
    navigator.clipboard.writeText(JSON.stringify(u, null, 2));
    toast.success("User JSON copied");
  }

  function copyVCard(u: User) {
    const vcard = [
      "BEGIN:VCARD",
      "VERSION:3.0",
      `FN:${u.name}`,
      `EMAIL:${u.email}`,
      `ROLE:${u.role}`,
      "ORG:Netrokona Collectorate School",
      "END:VCARD",
    ].join("\n");
    navigator.clipboard.writeText(vcard);
    toast.success("vCard copied");
  }

  function exportCSV() {
    const headers = ["_id", "name", "email", "role", "emailVerified", "createdAt"];
    const rows = filtered.map((u) =>
      headers
        .map((h) => {
          const v = (u as any)[h];
          const s = v === null || v === undefined ? "" : String(v);
          return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
        })
        .join(",")
    );
    const blob = new Blob([[headers.join(","), ...rows].join("\n")], {
      type: "text/csv",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ncs-users-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${filtered.length} users as CSV`);
    setShowExportMenu(false);
  }

  function exportJSON() {
    const blob = new Blob([JSON.stringify(filtered, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ncs-users-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${filtered.length} users as JSON`);
    setShowExportMenu(false);
  }

  /* ==========================================================================
   * RENDER
   * ========================================================================== */

  return (
    <div className="relative max-w-[100rem] mx-auto space-y-8 pb-32 overflow-hidden px-4 sm:px-6 lg:px-8">
      {/* Ambient background */}
      <div className="absolute inset-0 -z-10 pointer-events-none">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-blue-500/[0.04] rounded-full blur-[130px]" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-brand-500/[0.04] rounded-full blur-[130px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-violet-500/[0.02] rounded-full blur-[150px]" />
      </div>

      {/* ======================= HEADER ======================= */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: EASE }}
        className="relative overflow-hidden rounded-[2.5rem] border border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-xl p-6 sm:p-10 shadow-2xl shadow-black/[0.04]"
      >
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-blue-500/50 to-transparent pointer-events-none" />
        <div className="absolute -top-32 -right-32 w-80 h-80 bg-blue-500/[0.08] rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-40 -left-20 w-72 h-72 bg-violet-500/[0.05] rounded-full blur-3xl pointer-events-none" />

        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 ring-1 ring-inset ring-white/[0.04] text-[10px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-[0.2em]">
                <ShieldCheck className="h-3.5 w-3.5" strokeWidth={2.5} />
                Access Control
              </span>
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-[0.2em]">
                <Building2 className="h-3.5 w-3.5" strokeWidth={2.5} />
                Netrokona Collectorate School
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-[1.05]">
              Platform{" "}
              <span className="bg-gradient-to-r from-blue-500 via-indigo-500 to-violet-500 bg-clip-text text-transparent">
                Users
              </span>
            </h1>
            <p className="text-sm font-medium text-[var(--fg-muted)] max-w-xl leading-relaxed">
              Manage administrator access, oversee the school community, and
              control roles across the platform.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-bold text-[var(--fg-muted)]">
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

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
            <StatChip
              icon={Users}
              label="Total"
              value={stats.total}
              tone="blue"
            />
            <StatChip
              icon={Crown}
              label="Admins"
              value={stats.admins}
              tone="amber"
            />
            <StatChip
              icon={User}
              label="Members"
              value={stats.members}
              tone="emerald"
            />
            <StatChip
              icon={BadgeCheck}
              label="Verified"
              value={stats.verified}
              tone="violet"
            />
          </div>
        </div>
      </motion.div>

      {/* ======================= TOOLBAR ======================= */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1, ease: EASE }}
        className="sticky top-4 z-30 rounded-[2rem] border border-[var(--border)] bg-[var(--bg)]/80 backdrop-blur-xl shadow-lg shadow-black/[0.03] overflow-visible"
      >
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3 p-3">
          {/* Role tabs */}
          <div className="relative flex w-full lg:w-auto overflow-x-auto no-scrollbar p-1 gap-1">
            {ROLE_FILTERS.map((rf) => {
              const Icon = rf.icon;
              const active = roleFilter === rf.value;
              return (
                <button
                  key={rf.value}
                  onClick={() => setRoleFilter(rf.value)}
                  className={`relative flex-1 lg:flex-none whitespace-nowrap px-4 py-2 rounded-xl text-[10px] uppercase tracking-[0.14em] font-black transition-colors duration-300 inline-flex items-center justify-center gap-1.5 ${
                    active
                      ? "text-[var(--primary)]"
                      : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
                  }`}
                >
                  {active && (
                    <motion.div
                      layoutId="activeRoleTab"
                      className="absolute inset-0 bg-[var(--primary)]/10 rounded-xl ring-1 ring-inset ring-[var(--primary)]/20"
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    />
                  )}
                  <Icon className="h-3 w-3 relative z-10" strokeWidth={2.5} />
                  <span className="relative z-10">{rf.label}</span>
                </button>
              );
            })}
          </div>

          {/* Search */}
          <div className="relative flex-1 lg:max-w-md group">
            <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-blue-500/15 via-transparent to-violet-500/15 opacity-0 group-focus-within:opacity-100 blur-md transition-opacity duration-500 pointer-events-none" />
            <div className="relative">
              <Search
                className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--fg-muted)] group-focus-within:text-[var(--primary)] transition-colors duration-300 z-10"
                strokeWidth={2.5}
              />
              <input
                ref={searchRef}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, email, or role…"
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
            {/* View */}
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
                <ChevronDown
                  className={`h-3 w-3 transition-transform ${showSortMenu ? "rotate-180" : ""}`}
                  strokeWidth={2.5}
                />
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

            {/* Filter chips trigger */}
            <div className="relative">
              <button
                onClick={() => {
                  if (activeFilterCount > 0) {
                    setRoleFilter("all");
                    setFilterVerified(false);
                    setFilterUnverified(false);
                  } else {
                    setFilterVerified(true);
                  }
                }}
                className={`relative h-11 px-3 rounded-xl border border-[var(--border)] bg-[var(--card)]/60 hover:bg-[var(--bg-soft)] text-xs font-bold inline-flex items-center gap-2 transition-all ${
                  activeFilterCount > 0
                    ? "border-[var(--primary)]/40 text-[var(--primary)]"
                    : ""
                }`}
                title={activeFilterCount > 0 ? "Clear filters" : "Filter verified"}
              >
                {activeFilterCount > 0 ? (
                  <RotateCcw className="h-3.5 w-3.5" strokeWidth={2.5} />
                ) : (
                  <Filter className="h-3.5 w-3.5" strokeWidth={2.5} />
                )}
                <span className="hidden md:inline">
                  {activeFilterCount > 0 ? "Clear" : "Filter"}
                </span>
                {activeFilterCount > 0 && (
                  <span className="absolute -top-1 -right-1 h-4 min-w-4 px-1 rounded-full bg-[var(--primary)] text-white text-[9px] font-black grid place-items-center">
                    {activeFilterCount}
                  </span>
                )}
              </button>
            </div>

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
              <span className="hidden md:inline">
                {selectionMode ? "Selecting" : "Select"}
              </span>
            </button>

            {/* Export */}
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
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </motion.div>

      {/* ======================= CONTENT ======================= */}
      {loading ? (
        <div
          className={
            viewMode === "grid"
              ? "grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
              : "space-y-3"
          }
        >
          {Array.from({ length: viewMode === "grid" ? 8 : 6 }).map((_, i) => (
            <div
              key={i}
              className={
                viewMode === "grid"
                  ? "h-[240px] rounded-[2rem] border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md animate-pulse"
                  : "h-20 rounded-2xl border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md animate-pulse"
              }
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          hasUsers={users.length > 0}
          search={search}
          onClear={() => {
            setSearch("");
            setRoleFilter("all");
            setFilterVerified(false);
            setFilterUnverified(false);
          }}
        />
      ) : viewMode === "grid" ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          <AnimatePresence>
            {filtered.map((u, i) => (
              <motion.div
                key={u._id}
                layout
                initial={{ opacity: 0, y: 20, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{
                  duration: 0.4,
                  delay: (i % 4) * 0.05,
                  ease: EASE,
                }}
              >
                <UserCard
                  user={u}
                  index={i}
                  isMe={Boolean(isMe(u))}
                  selected={selectedIds.has(u._id)}
                  selectionMode={selectionMode}
                  updating={updatingId === u._id}
                  deleting={deletingId === u._id}
                  copiedEmail={copiedId === u.email}
                  onToggleSelect={() => toggleSelect(u._id)}
                  onCopyEmail={() => copyEmail(u.email)}
                  onRoleToggle={() => requestRoleToggle(u)}
                  onDelete={() => requestDelete(u)}
                  onPreview={() => setDrawerId(u._id)}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      ) : viewMode === "list" ? (
        <div className="space-y-2">
          {filtered.map((u, i) => {
            const isAdmin = u.role === "admin";
            const selected = selectedIds.has(u._id);
            const meUser = Boolean(isMe(u));
            return (
              <motion.div
                key={u._id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.02, ease: EASE }}
                className={`group relative rounded-2xl border bg-[var(--card)]/60 backdrop-blur-md p-3 hover:shadow-lg hover:border-[var(--border-strong)] transition-all flex items-center gap-3 ${
                  selected
                    ? "border-[var(--primary)]/50 bg-[var(--primary)]/[0.03]"
                    : "border-[var(--border)]"
                }`}
              >
                {selectionMode && (
                  <button
                    onClick={() => toggleSelect(u._id)}
                    disabled={meUser}
                    className={`shrink-0 h-8 w-8 rounded-lg grid place-items-center transition-all disabled:opacity-30 disabled:cursor-not-allowed ${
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
                <button onClick={() => setDrawerId(u._id)} className="shrink-0 relative">
                  {u.image ? (
                    <img
                      src={u.image}
                      alt={u.name}
                      className="h-14 w-14 rounded-xl object-cover ring-1 ring-black/10"
                    />
                  ) : (
                    <div
                      className={`h-14 w-14 rounded-xl grid place-items-center text-white font-black text-lg bg-gradient-to-br ${avatarGradient(
                        u.email
                      )}`}
                    >
                      {getInitials(u.name)}
                    </div>
                  )}
                  {isAdmin && (
                    <div className="absolute -top-1 -left-1 h-5 w-5 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 border-2 border-[var(--card)] grid place-items-center">
                      <Crown className="h-2.5 w-2.5 text-white" fill="currentColor" />
                    </div>
                  )}
                </button>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-bold text-sm truncate">{u.name}</h3>
                    {meUser && (
                      <span className="px-1.5 py-0.5 rounded-md bg-brand-500/10 text-brand-500 text-[9px] font-black uppercase tracking-[0.1em]">
                        You
                      </span>
                    )}
                    <span
                      className={`px-1.5 py-0.5 rounded-md text-[9px] font-black uppercase tracking-[0.1em] ring-1 ring-inset inline-flex items-center gap-1 ${
                        isAdmin
                          ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 ring-amber-500/20"
                          : "bg-blue-500/10 text-blue-600 dark:text-blue-400 ring-blue-500/20"
                      }`}
                    >
                      {isAdmin ? (
                        <ShieldCheck className="h-2.5 w-2.5" strokeWidth={3} />
                      ) : (
                        <Shield className="h-2.5 w-2.5" strokeWidth={3} />
                      )}
                      {u.role}
                    </span>
                    {u.emailVerified && (
                      <BadgeCheck
                        className="h-3 w-3 text-blue-500"
                        strokeWidth={2.5}
                      />
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-[11px] font-semibold text-[var(--fg-muted)] mt-1 truncate">
                    <span className="truncate">{u.email}</span>
                    {u.createdAt && (
                      <>
                        <span className="opacity-40">·</span>
                        <span>Joined {formatDate(u.createdAt)}</span>
                      </>
                    )}
                  </div>
                </div>
                <div className="hidden md:flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => setDrawerId(u._id)}
                    className="p-2 rounded-lg text-[var(--fg-muted)] hover:text-[var(--primary)] hover:bg-[var(--primary)]/10 transition-colors"
                    title="Preview"
                  >
                    <Eye className="h-3.5 w-3.5" strokeWidth={2.5} />
                  </button>
                  <button
                    onClick={() => requestRoleToggle(u)}
                    disabled={updatingId === u._id || meUser}
                    className="p-2 rounded-lg text-[var(--fg-muted)] hover:text-amber-500 hover:bg-amber-500/10 transition-colors disabled:opacity-30"
                    title={meUser ? "You can't change your own role" : "Toggle role"}
                  >
                    {updatingId === u._id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : isAdmin ? (
                      <ShieldAlert className="h-3.5 w-3.5" strokeWidth={2.5} />
                    ) : (
                      <ShieldCheck className="h-3.5 w-3.5" strokeWidth={2.5} />
                    )}
                  </button>
                  <button
                    onClick={() => requestDelete(u)}
                    disabled={deletingId === u._id || meUser}
                    className="p-2 rounded-lg text-[var(--fg-muted)] hover:text-rose-500 hover:bg-rose-500/10 transition-colors disabled:opacity-30"
                    title={meUser ? "You can't delete yourself" : "Delete user"}
                  >
                    {deletingId === u._id ? (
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
      ) : (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[var(--bg-soft)]/60 border-b border-[var(--border)]">
                  {selectionMode && <th className="px-3 py-3 w-10" />}
                  <th className="px-3 py-3 text-left text-[10px] font-black uppercase tracking-[0.14em] text-[var(--fg-muted)]">
                    User
                  </th>
                  <th className="px-3 py-3 text-left text-[10px] font-black uppercase tracking-[0.14em] text-[var(--fg-muted)]">
                    Email
                  </th>
                  <th className="px-3 py-3 text-left text-[10px] font-black uppercase tracking-[0.14em] text-[var(--fg-muted)]">
                    Role
                  </th>
                  <th className="px-3 py-3 text-left text-[10px] font-black uppercase tracking-[0.14em] text-[var(--fg-muted)]">
                    Verified
                  </th>
                  <th className="px-3 py-3 text-left text-[10px] font-black uppercase tracking-[0.14em] text-[var(--fg-muted)]">
                    Joined
                  </th>
                  <th className="px-3 py-3 text-right text-[10px] font-black uppercase tracking-[0.14em] text-[var(--fg-muted)] w-32">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((u, i) => {
                  const isAdmin = u.role === "admin";
                  const meUser = Boolean(isMe(u));
                  const selected = selectedIds.has(u._id);
                  return (
                    <motion.tr
                      key={u._id}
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
                            onClick={() => toggleSelect(u._id)}
                            disabled={meUser}
                            className={`h-6 w-6 rounded-md grid place-items-center transition-all disabled:opacity-30 ${
                              selected
                                ? "bg-[var(--primary)] text-white"
                                : "border border-[var(--border)] text-[var(--fg-muted)] hover:border-[var(--primary)]/40"
                            }`}
                          >
                            {selected && <Check className="h-3 w-3" strokeWidth={3} />}
                          </button>
                        </td>
                      )}
                      <td className="px-3 py-3">
                        <button
                          onClick={() => setDrawerId(u._id)}
                          className="flex items-center gap-2 group"
                        >
                          {u.image ? (
                            <img
                              src={u.image}
                              alt={u.name}
                              className="h-8 w-8 rounded-lg object-cover ring-1 ring-black/10"
                            />
                          ) : (
                            <div
                              className={`h-8 w-8 rounded-lg grid place-items-center text-white font-black text-xs bg-gradient-to-br ${avatarGradient(
                                u.email
                              )}`}
                            >
                              {getInitials(u.name)}
                            </div>
                          )}
                          <div className="text-left min-w-0">
                            <div className="font-bold text-xs group-hover:text-[var(--primary)] transition-colors flex items-center gap-1.5">
                              <span className="truncate max-w-[150px]">{u.name}</span>
                              {meUser && (
                                <span className="px-1 py-0.5 rounded bg-brand-500/10 text-brand-500 text-[8px] font-black uppercase">
                                  You
                                </span>
                              )}
                            </div>
                          </div>
                        </button>
                      </td>
                      <td className="px-3 py-3">
                        <span className="text-xs font-semibold text-[var(--fg-muted)] truncate max-w-[200px] inline-block">
                          {u.email}
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-[0.1em] ring-1 ring-inset inline-flex items-center gap-1 ${
                            isAdmin
                              ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 ring-amber-500/20"
                              : "bg-blue-500/10 text-blue-600 dark:text-blue-400 ring-blue-500/20"
                          }`}
                        >
                          {isAdmin ? (
                            <ShieldCheck className="h-2.5 w-2.5" strokeWidth={3} />
                          ) : (
                            <Shield className="h-2.5 w-2.5" strokeWidth={3} />
                          )}
                          {u.role}
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        {u.emailVerified ? (
                          <BadgeCheck
                            className="h-4 w-4 text-blue-500"
                            strokeWidth={2.5}
                          />
                        ) : (
                          <ShieldQuestion
                            className="h-4 w-4 text-amber-500"
                            strokeWidth={2.5}
                          />
                        )}
                      </td>
                      <td className="px-3 py-3">
                        <span className="text-xs font-semibold text-[var(--fg-muted)]">
                          {formatDate(u.createdAt)}
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center justify-end gap-0.5">
                          <button
                            onClick={() => setDrawerId(u._id)}
                            className="p-1.5 rounded-md text-[var(--fg-muted)] hover:text-[var(--primary)] hover:bg-[var(--primary)]/10 transition-colors"
                            title="Preview"
                          >
                            <Eye className="h-3 w-3" strokeWidth={2.5} />
                          </button>
                          <button
                            onClick={() => requestRoleToggle(u)}
                            disabled={updatingId === u._id || meUser}
                            className="p-1.5 rounded-md text-[var(--fg-muted)] hover:text-amber-500 hover:bg-amber-500/10 transition-colors disabled:opacity-30"
                            title={meUser ? "Can't change your own role" : "Toggle role"}
                          >
                            {updatingId === u._id ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : isAdmin ? (
                              <ShieldAlert className="h-3 w-3" strokeWidth={2.5} />
                            ) : (
                              <ShieldCheck className="h-3 w-3" strokeWidth={2.5} />
                            )}
                          </button>
                          <button
                            onClick={() => requestDelete(u)}
                            disabled={deletingId === u._id || meUser}
                            className="p-1.5 rounded-md text-[var(--fg-muted)] hover:text-rose-500 hover:bg-rose-500/10 transition-colors disabled:opacity-30"
                            title={meUser ? "Can't delete yourself" : "Delete user"}
                          >
                            {deletingId === u._id ? (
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
            <div className="relative rounded-2xl border border-[var(--border)] bg-[var(--card)]/95 backdrop-blur-2xl shadow-2xl shadow-black/20 p-3 flex flex-wrap items-center gap-2 overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500/[0.08] via-transparent to-violet-500/[0.08] pointer-events-none" />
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
              <button
                onClick={bulkPromote}
                disabled={bulkWorking}
                className="h-10 px-3 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 hover:bg-amber-500/20 text-[11px] font-black uppercase tracking-[0.1em] transition-all disabled:opacity-50 inline-flex items-center gap-1.5"
              >
                {bulkWorking ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Crown className="h-3.5 w-3.5" strokeWidth={2.5} />
                )}
                Promote
              </button>
              <button
                onClick={bulkDemote}
                disabled={bulkWorking}
                className="h-10 px-3 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 hover:bg-blue-500/20 text-[11px] font-black uppercase tracking-[0.1em] transition-all disabled:opacity-50 inline-flex items-center gap-1.5"
              >
                {bulkWorking ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <ShieldAlert className="h-3.5 w-3.5" strokeWidth={2.5} />
                )}
                Demote
              </button>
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

      {/* ======================= CONFIRM ROLE MODAL ======================= */}
      <AnimatePresence>
        {confirmRole && (
          <ModalShell onClose={() => !updatingId && setConfirmRole(null)}>
            <div
              className={`relative w-14 h-14 rounded-2xl grid place-items-center mb-4 ${
                confirmRole.role === "admin"
                  ? "bg-blue-500/15 text-blue-500"
                  : "bg-amber-500/15 text-amber-500"
              }`}
            >
              {confirmRole.role === "admin" ? (
                <ShieldAlert className="h-6 w-6" strokeWidth={2.5} />
              ) : (
                <Crown className="h-6 w-6" strokeWidth={2.5} />
              )}
            </div>
            <h3 className="relative text-xl font-black tracking-tight mb-2">
              {confirmRole.role === "admin"
                ? `Demote ${confirmRole.name}?`
                : `Promote ${confirmRole.name}?`}
            </h3>
            <p className="relative text-sm text-[var(--fg-muted)] leading-relaxed mb-6">
              {confirmRole.role === "admin"
                ? "This user will lose admin access and become a regular member. They will no longer be able to manage content or other users."
                : "This user will gain full administrative privileges, including the ability to manage content, users, and settings."}
            </p>
            <div className="relative flex gap-2">
              <button
                onClick={() => setConfirmRole(null)}
                disabled={!!updatingId}
                className="flex-1 h-11 rounded-xl border border-[var(--border)] bg-[var(--bg-soft)]/60 hover:bg-[var(--bg-soft)] text-sm font-bold transition-all disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={confirmRoleToggle}
                disabled={!!updatingId}
                className={`flex-1 h-11 rounded-xl text-white text-sm font-bold shadow-lg transition-all hover:scale-[1.02] inline-flex items-center justify-center gap-2 disabled:opacity-50 ${
                  confirmRole.role === "admin"
                    ? "bg-gradient-to-r from-blue-500 to-blue-600 shadow-blue-500/25"
                    : "bg-gradient-to-r from-amber-500 to-orange-500 shadow-amber-500/25"
                }`}
              >
                {updatingId ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : confirmRole.role === "admin" ? (
                  <ShieldAlert className="h-4 w-4" strokeWidth={2.5} />
                ) : (
                  <Crown className="h-4 w-4" strokeWidth={2.5} />
                )}
                {updatingId
                  ? "Updating…"
                  : confirmRole.role === "admin"
                  ? "Yes, Demote"
                  : "Yes, Promote"}
              </button>
            </div>
          </ModalShell>
        )}
      </AnimatePresence>

      {/* ======================= CONFIRM DELETE MODAL ======================= */}
      <AnimatePresence>
        {confirmDelete && (
          <ModalShell onClose={() => !deletingId && setConfirmDelete(null)}>
            <div className="relative w-14 h-14 rounded-2xl bg-rose-500/15 text-rose-500 grid place-items-center mb-4">
              <AlertTriangle className="h-6 w-6" strokeWidth={2.5} />
            </div>
            <h3 className="relative text-xl font-black tracking-tight mb-2">
              Delete {confirmDelete.name}?
            </h3>
            <p className="relative text-sm text-[var(--fg-muted)] leading-relaxed mb-4">
              This user account and all associated data will be permanently
              removed. This action cannot be undone.
            </p>
            <div className="relative p-3 rounded-xl bg-[var(--bg-soft)]/60 border border-[var(--border)] mb-6">
              <div className="flex items-center gap-2 text-xs">
                <Mail className="h-3.5 w-3.5 text-[var(--fg-muted)]" />
                <span className="font-mono text-[var(--fg-muted)] truncate">
                  {confirmDelete.email}
                </span>
              </div>
            </div>
            <div className="relative flex gap-2">
              <button
                onClick={() => setConfirmDelete(null)}
                disabled={!!deletingId}
                className="flex-1 h-11 rounded-xl border border-[var(--border)] bg-[var(--bg-soft)]/60 hover:bg-[var(--bg-soft)] text-sm font-bold transition-all disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={confirmDeleteUser}
                disabled={!!deletingId}
                className="flex-1 h-11 rounded-xl bg-gradient-to-r from-rose-500 to-rose-600 hover:from-rose-600 hover:to-rose-700 text-white text-sm font-bold shadow-lg shadow-rose-500/25 transition-all hover:scale-[1.02] inline-flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {deletingId ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Trash2 className="h-4 w-4" strokeWidth={2.5} />
                )}
                {deletingId ? "Deleting…" : "Yes, Delete"}
              </button>
            </div>
          </ModalShell>
        )}
      </AnimatePresence>

      {/* ======================= BULK DELETE MODAL ======================= */}
      <AnimatePresence>
        {showBulkDelete && (
          <ModalShell onClose={() => !bulkWorking && setShowBulkDelete(false)}>
            <div className="relative w-14 h-14 rounded-2xl bg-rose-500/15 text-rose-500 grid place-items-center mb-4">
              <AlertTriangle className="h-6 w-6" strokeWidth={2.5} />
            </div>
            <h3 className="relative text-xl font-black tracking-tight mb-2">
              Delete {selectedIds.size} users?
            </h3>
            <p className="relative text-sm text-[var(--fg-muted)] leading-relaxed mb-6">
              All selected user accounts and their associated data will be
              permanently removed. This action cannot be undone.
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

      {/* ======================= DETAIL DRAWER ======================= */}
      <AnimatePresence>
        {drawerUser && (
          <UserDrawer
            user={drawerUser}
            isMe={Boolean(isMe(drawerUser))}
            updating={updatingId === drawerUser._id}
            deleting={deletingId === drawerUser._id}
            onClose={() => setDrawerId(null)}
            onCopyEmail={() => copyEmail(drawerUser.email)}
            onCopyJson={() => copyJson(drawerUser)}
            onCopyVCard={() => copyVCard(drawerUser)}
            onRoleToggle={() => {
              setDrawerId(null);
              requestRoleToggle(drawerUser);
            }}
            onDelete={() => {
              setDrawerId(null);
              requestDelete(drawerUser);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

/* ==========================================================================
 * SUB-COMPONENTS
 * ========================================================================== */

function StatChip({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: any;
  label: string;
  value: number;
  tone: "blue" | "amber" | "emerald" | "violet";
}) {
  const cls = {
    blue: "text-blue-500 bg-blue-500/10 ring-blue-500/20",
    amber: "text-amber-500 bg-amber-500/10 ring-amber-500/20",
    emerald: "text-emerald-500 bg-emerald-500/10 ring-emerald-500/20",
    violet: "text-violet-500 bg-violet-500/10 ring-violet-500/20",
  }[tone];

  return (
    <div className="relative flex flex-col items-center justify-center px-4 py-3 rounded-2xl bg-[var(--bg-soft)]/50 backdrop-blur-md border border-[var(--border)] ring-1 ring-inset ring-white/[0.04] min-w-[80px]">
      <div className={`p-1.5 rounded-lg ring-1 ring-inset ${cls} mb-1.5`}>
        <Icon className="h-3 w-3" strokeWidth={2.5} />
      </div>
      <p className="text-xl font-black tabular-nums tracking-tight leading-none">
        {value}
      </p>
      <p className="text-[9px] font-black uppercase tracking-[0.14em] text-[var(--fg-muted)] mt-1">
        {label}
      </p>
    </div>
  );
}

function EmptyState({
  hasUsers,
  search,
  onClear,
}: {
  hasUsers: boolean;
  search: string;
  onClear: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: EASE }}
      className="relative py-24 text-center border border-dashed border-[var(--border)] rounded-[2.5rem] bg-[var(--card)]/40 backdrop-blur-md flex flex-col items-center overflow-hidden"
    >
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-blue-500/[0.06] rounded-full blur-3xl pointer-events-none" />

      <div className="relative mb-6">
        <div className="absolute inset-0 -m-3 bg-blue-500/10 rounded-full blur-2xl" />
        <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-blue-500/15 to-transparent ring-1 ring-blue-500/20 grid place-items-center">
          <div className="w-16 h-16 rounded-full bg-[var(--bg-soft)] ring-1 ring-[var(--border)] grid place-items-center">
            <Users className="h-8 w-8 text-[var(--fg-muted)] opacity-60" strokeWidth={2.5} />
          </div>
        </div>
      </div>

      <h3 className="text-2xl font-bold mb-2 tracking-tight">
        {hasUsers ? "No matches found" : "No users yet"}
      </h3>
      <p className="text-sm text-[var(--fg-muted)] mb-6 max-w-sm mx-auto font-medium leading-relaxed">
        {search
          ? `No results found for "${search}". Try adjusting your search or filters.`
          : hasUsers
          ? "Try clearing your filters to see all users."
          : "The user directory is empty. Registered users will appear here automatically."}
      </p>
      {hasUsers && (
        <Button
          onClick={onClear}
          className="h-11 px-6 rounded-xl font-bold bg-[var(--card)] hover:bg-[var(--bg-soft)] hover:-translate-y-0.5 transition-all duration-300 ring-1 ring-inset ring-white/[0.04] text-sm"
        >
          <RotateCcw className="h-4 w-4 mr-2" strokeWidth={2.5} />
          Clear filters
        </Button>
      )}
    </motion.div>
  );
}

function UserCard({
  user: u,
  index,
  isMe,
  selected,
  selectionMode,
  updating,
  deleting,
  copiedEmail,
  onToggleSelect,
  onCopyEmail,
  onRoleToggle,
  onDelete,
  onPreview,
}: {
  user: User;
  index: number;
  isMe: boolean;
  selected: boolean;
  selectionMode: boolean;
  updating: boolean;
  deleting: boolean;
  copiedEmail: boolean;
  onToggleSelect: () => void;
  onCopyEmail: () => void;
  onRoleToggle: () => void;
  onDelete: () => void;
  onPreview: () => void;
}) {
  const isAdmin = u.role === "admin";

  return (
    <div
      className={`group relative flex flex-col h-full p-5 rounded-[2rem] border backdrop-blur-md ring-1 ring-inset overflow-hidden transition-all duration-500 ${
        selected
          ? "border-[var(--primary)]/60 ring-2 ring-[var(--primary)]/20 bg-[var(--card)]/80"
          : isAdmin
          ? "bg-gradient-to-br from-amber-500/[0.08] to-[var(--card)]/80 border-amber-500/40 shadow-xl shadow-amber-500/[0.04] ring-amber-500/20 hover:-translate-y-1"
          : "bg-[var(--card)]/70 border-[var(--border)] ring-white/[0.04] hover:border-[var(--primary)]/40 hover:shadow-2xl hover:shadow-black/[0.06] hover:-translate-y-1"
      }`}
    >
      {/* Hairline */}
      <div
        className={`absolute top-0 left-0 right-0 h-px pointer-events-none ${
          isAdmin
            ? "bg-gradient-to-r from-transparent via-amber-500/50 to-transparent"
            : "bg-gradient-to-r from-transparent via-white/[0.1] to-transparent"
        }`}
      />

      {/* Ghost index */}
      <div
        className={`absolute top-2 right-5 text-[70px] font-black leading-none select-none pointer-events-none tracking-tighter transition-colors duration-500 ${
          isAdmin
            ? "text-amber-500/[0.06]"
            : "text-[var(--fg)]/[0.025] group-hover:text-[var(--fg)]/[0.045]"
        }`}
      >
        {String(index + 1).padStart(2, "0")}
      </div>

      {/* Selection checkbox */}
      {selectionMode && !isMe && (
        <button
          onClick={onToggleSelect}
          className={`absolute top-4 left-4 z-20 h-7 w-7 rounded-lg grid place-items-center transition-all ${
            selected
              ? "bg-[var(--primary)] text-white shadow-lg"
              : "bg-[var(--bg-soft)] border border-[var(--border)] text-[var(--fg-muted)] hover:border-[var(--primary)]/40"
          }`}
        >
          {selected && <Check className="h-4 w-4" strokeWidth={3} />}
        </button>
      )}

      <div className="relative flex items-start gap-4 mb-4">
        {/* Avatar */}
        <button onClick={onPreview} className="relative shrink-0">
          {isAdmin && (
            <div className="absolute -top-2 -left-2 z-20 w-6 h-6 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 shadow-lg shadow-amber-500/40 grid place-items-center border-2 border-[var(--card)] ring-1 ring-white/20">
              <Crown className="h-3 w-3 text-white drop-shadow-md" fill="currentColor" />
            </div>
          )}
          {u.emailVerified && (
            <div className="absolute -bottom-1 -right-1 z-20 w-5 h-5 rounded-full bg-blue-500 grid place-items-center border-2 border-[var(--card)]">
              <Check className="h-2.5 w-2.5 text-white" strokeWidth={3.5} />
            </div>
          )}
          {u.image ? (
            <img
              src={u.image}
              alt={u.name}
              className="w-14 h-14 rounded-2xl object-cover ring-1 ring-inset ring-white/20 shadow-lg"
            />
          ) : (
            <div
              className={`w-14 h-14 rounded-2xl grid place-items-center text-white text-xl font-black shadow-lg ring-1 ring-inset ring-white/20 bg-gradient-to-br ${avatarGradient(
                u.email
              )}`}
            >
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/[0.2] via-transparent to-transparent pointer-events-none" />
              <span className="relative drop-shadow-md">{getInitials(u.name)}</span>
            </div>
          )}
        </button>

        {/* Info */}
        <div className="flex-1 min-w-0 pr-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <h3
              onClick={onPreview}
              className="text-base font-bold truncate tracking-tight hover:text-[var(--primary)] transition-colors cursor-pointer"
            >
              {u.name}
            </h3>
            {isMe && (
              <span className="px-1.5 py-0.5 rounded bg-brand-500/15 text-brand-500 dark:text-brand-400 text-[8px] font-black uppercase tracking-[0.1em]">
                You
              </span>
            )}
          </div>
          <p className="text-[11px] font-medium text-[var(--fg-muted)] truncate mt-0.5 flex items-center gap-1 group/email">
            <span className="truncate">{u.email}</span>
            <button
              onClick={onCopyEmail}
              className="p-0.5 rounded opacity-0 group-hover/email:opacity-100 hover:bg-[var(--bg-soft)] transition-all shrink-0"
            >
              {copiedEmail ? (
                <Check className="h-2.5 w-2.5 text-emerald-500" strokeWidth={3} />
              ) : (
                <Copy className="h-2.5 w-2.5" strokeWidth={2.5} />
              )}
            </button>
          </p>

          <div className="flex flex-wrap items-center gap-1.5 mt-2">
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-[0.12em] ring-1 ring-inset ${
                isAdmin
                  ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 ring-amber-500/20"
                  : "bg-blue-500/10 text-blue-600 dark:text-blue-400 ring-blue-500/20"
              }`}
            >
              {isAdmin ? (
                <ShieldCheck className="h-2.5 w-2.5" strokeWidth={2.5} />
              ) : (
                <Shield className="h-2.5 w-2.5" strokeWidth={2.5} />
              )}
              {u.role}
            </span>
            {u.createdAt && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[9px] font-bold text-[var(--fg-muted)] bg-[var(--bg-soft)]/60 ring-1 ring-inset ring-[var(--border)]">
                <Calendar className="h-2.5 w-2.5" strokeWidth={2.5} />
                {formatDate(u.createdAt)}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="relative flex gap-1.5 mt-auto pt-4 border-t border-[var(--border)]/60">
        <Button
          onClick={onRoleToggle}
          disabled={updating || isMe}
          className={`relative flex-1 h-9 rounded-lg text-[10px] font-black uppercase tracking-[0.12em] transition-all duration-300 group/btn overflow-hidden ring-1 ring-inset disabled:opacity-40 disabled:cursor-not-allowed ${
            isAdmin
              ? "bg-[var(--bg-soft)]/80 hover:bg-[var(--bg-soft)] text-[var(--fg-muted)] hover:text-[var(--fg)] border border-[var(--border)] ring-white/[0.04]"
              : "bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/20 ring-white/[0.04]"
          }`}
          title={isMe ? "You can't change your own role" : ""}
        >
          <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover/btn:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
          <span className="relative flex items-center justify-center gap-1.5">
            {updating ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : isMe ? (
              <Lock className="h-3 w-3" strokeWidth={2.5} />
            ) : isAdmin ? (
              <ShieldAlert className="h-3 w-3" strokeWidth={2.5} />
            ) : (
              <Crown className="h-3 w-3" strokeWidth={2.5} />
            )}
            {isMe ? "Locked" : isAdmin ? "Demote" : "Promote"}
          </span>
        </Button>

        <button
          onClick={onPreview}
          className="shrink-0 h-9 w-9 rounded-lg text-[var(--fg-muted)] bg-[var(--bg-soft)]/40 border border-[var(--border)] hover:bg-[var(--primary)]/10 hover:border-[var(--primary)]/40 hover:text-[var(--primary)] transition-all"
          title="Preview"
        >
          <Eye className="h-3.5 w-3.5 mx-auto" strokeWidth={2.5} />
        </button>

        <button
          onClick={onDelete}
          disabled={deleting || isMe}
          className="shrink-0 h-9 w-9 rounded-lg text-rose-500 bg-rose-500/[0.04] border border-rose-500/20 hover:bg-rose-500/10 hover:border-rose-500/40 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
          title={isMe ? "You can't delete yourself" : "Delete user"}
        >
          {deleting ? (
            <Loader2 className="h-3.5 w-3.5 mx-auto animate-spin" />
          ) : isMe ? (
            <Lock className="h-3.5 w-3.5 mx-auto" strokeWidth={2.5} />
          ) : (
            <Trash2 className="h-3.5 w-3.5 mx-auto" strokeWidth={2.5} />
          )}
        </button>
      </div>
    </div>
  );
}

function UserDrawer({
  user: u,
  isMe,
  updating,
  deleting,
  onClose,
  onCopyEmail,
  onCopyJson,
  onCopyVCard,
  onRoleToggle,
  onDelete,
}: {
  user: User;
  isMe: boolean;
  updating: boolean;
  deleting: boolean;
  onClose: () => void;
  onCopyEmail: () => void;
  onCopyJson: () => void;
  onCopyVCard: () => void;
  onRoleToggle: () => void;
  onDelete: () => void;
}) {
  const isAdmin = u.role === "admin";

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
        {/* Header */}
        <div
          className={`relative aspect-[16/9] overflow-hidden ${
            isAdmin
              ? "bg-gradient-to-br from-amber-400 via-orange-500 to-rose-500"
              : `bg-gradient-to-br ${avatarGradient(u.email)}`
          }`}
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.3),transparent_60%)]" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
          <button
            onClick={onClose}
            className="absolute top-4 right-4 h-9 w-9 rounded-full bg-black/50 backdrop-blur-md border border-white/20 text-white hover:bg-black/70 grid place-items-center transition-all"
            aria-label="Close"
          >
            <X className="h-4 w-4" strokeWidth={2.5} />
          </button>

          <div className="absolute bottom-4 left-6 right-6 flex items-center gap-3">
            {u.image ? (
              <img
                src={u.image}
                alt={u.name}
                className="w-16 h-16 rounded-2xl object-cover ring-2 ring-white/40 shadow-xl"
              />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-md ring-2 ring-white/40 grid place-items-center text-white text-2xl font-black shadow-xl">
                {getInitials(u.name)}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <h2 className="text-xl font-black tracking-tight text-white truncate drop-shadow-md">
                {u.name}
              </h2>
              <p className="text-[11px] font-bold text-white/80 truncate mt-0.5">
                {u.email}
              </p>
            </div>
          </div>

          {isAdmin && (
            <div className="absolute top-4 left-4 px-2.5 py-1 rounded-lg bg-amber-500 text-white text-[9px] font-black uppercase tracking-[0.14em] flex items-center gap-1 shadow-lg">
              <Crown className="h-2.5 w-2.5" strokeWidth={3} fill="currentColor" />
              Admin
            </div>
          )}
        </div>

        <div className="p-6 space-y-5">
          {/* Badges */}
          <div className="flex flex-wrap gap-1.5">
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-[0.12em] ring-1 ring-inset ${
                isAdmin
                  ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 ring-amber-500/20"
                  : "bg-blue-500/10 text-blue-600 dark:text-blue-400 ring-blue-500/20"
              }`}
            >
              {isAdmin ? (
                <ShieldCheck className="h-3 w-3" strokeWidth={2.5} />
              ) : (
                <Shield className="h-3 w-3" strokeWidth={2.5} />
              )}
              {u.role}
            </span>
            {u.emailVerified ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 text-[10px] font-black uppercase tracking-[0.12em] ring-1 ring-inset ring-blue-500/20">
                <BadgeCheck className="h-3 w-3" strokeWidth={2.5} />
                Verified
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[10px] font-black uppercase tracking-[0.12em] ring-1 ring-inset ring-amber-500/20">
                <ShieldQuestion className="h-3 w-3" strokeWidth={2.5} />
                Unverified
              </span>
            )}
            {isMe && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-brand-500/10 text-brand-500 dark:text-brand-400 text-[10px] font-black uppercase tracking-[0.12em] ring-1 ring-inset ring-brand-500/20">
                <UserCheck className="h-3 w-3" strokeWidth={2.5} />
                This is you
              </span>
            )}
          </div>

          {/* Info tiles */}
          <div className="grid grid-cols-2 gap-2">
            <DrawerTile
              icon={Calendar}
              label="Joined"
              value={formatDate(u.createdAt)}
            />
            <DrawerTile
              icon={Clock}
              label="Last active"
              value={timeAgo(u.lastLoginAt || u.updatedAt)}
            />
          </div>

          {/* Contact */}
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.14em] text-[var(--fg-muted)] mb-2">
              Contact
            </p>
            <button
              onClick={onCopyEmail}
              className="w-full flex items-center gap-3 p-3 rounded-xl border border-[var(--border)] hover:border-[var(--primary)]/40 hover:bg-[var(--primary)]/[0.03] transition-all group text-left"
            >
              <Mail className="h-4 w-4 text-[var(--primary)] shrink-0" strokeWidth={2.5} />
              <span className="text-sm font-semibold truncate flex-1">
                {u.email}
              </span>
              <Copy className="h-3.5 w-3.5 text-[var(--fg-muted)] group-hover:text-[var(--primary)] transition-colors" />
            </button>
            <a
              href={`mailto:${u.email}`}
              className="mt-2 w-full flex items-center gap-3 p-3 rounded-xl border border-[var(--border)] hover:border-emerald-500/40 hover:bg-emerald-500/[0.03] transition-all group"
            >
              <Send className="h-4 w-4 text-emerald-500 shrink-0" strokeWidth={2.5} />
              <span className="text-sm font-semibold truncate flex-1">
                Send email
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-[var(--fg-muted)] group-hover:text-emerald-500 group-hover:translate-x-0.5 transition-all" />
            </a>
          </div>

          {/* Copy actions */}
          <div className="space-y-2 pt-3 border-t border-[var(--border)]">
            <p className="text-[10px] font-black uppercase tracking-[0.14em] text-[var(--fg-muted)] mb-1">
              Copy to clipboard
            </p>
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

          {/* Actions */}
          <div className="grid grid-cols-2 gap-2 pt-3 border-t border-[var(--border)]">
            <button
              onClick={onRoleToggle}
              disabled={updating || isMe}
              className={`h-11 rounded-xl text-white text-xs font-bold shadow-lg transition-all hover:scale-[1.02] inline-flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed ${
                isAdmin
                  ? "bg-gradient-to-r from-blue-500 to-blue-600 shadow-blue-500/25"
                  : "bg-gradient-to-r from-amber-500 to-orange-500 shadow-amber-500/25"
              }`}
              title={isMe ? "You can't change your own role" : ""}
            >
              {updating ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : isMe ? (
                <Lock className="h-3.5 w-3.5" strokeWidth={2.5} />
              ) : isAdmin ? (
                <ShieldAlert className="h-3.5 w-3.5" strokeWidth={2.5} />
              ) : (
                <Crown className="h-3.5 w-3.5" strokeWidth={2.5} />
              )}
              {isMe ? "Locked" : isAdmin ? "Demote" : "Promote"}
            </button>
            <button
              onClick={onDelete}
              disabled={deleting || isMe}
              className="h-11 rounded-xl bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 text-xs font-bold transition-all inline-flex items-center justify-center gap-2 disabled:opacity-30 disabled:cursor-not-allowed"
              title={isMe ? "You can't delete yourself" : ""}
            >
              {deleting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : isMe ? (
                <Lock className="h-3.5 w-3.5" strokeWidth={2.5} />
              ) : (
                <Trash2 className="h-3.5 w-3.5" strokeWidth={2.5} />
              )}
              {isMe ? "Locked" : "Delete"}
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

function DrawerTile({
  icon: Icon,
  label,
  value,
}: {
  icon: any;
  label: string;
  value: string;
}) {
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
