"use client";

/* Aurum Prime X dashboard layer — premium navy, emerald, gold and cream design. */

import { useEffect, useState, useMemo, useCallback } from "react";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  Users, FileText, Bell, Activity, Sparkles, GraduationCap, ArrowUpRight,
  RefreshCw, TrendingUp, Eye, Filter, Search, X, Clock, Calendar,
  UserCheck, PlusCircle, Edit, Trash2, LogIn, LogOut, Settings, Shield,
  Zap, Target, BarChart3, PieChart, Hash, Layers, ArrowRight, Download,
  CheckCircle2, AlertCircle, Inbox, Mail, ChevronDown, Database,
  CircleDot, Award, Crown, Globe, Rocket, Flame, Heart, Star,
  CheckCheck, Loader2, Image as ImageIcon, Building2, Radio,
} from "lucide-react";

/* ============================================================
 * TYPES
 * ============================================================ */
type BreakdownItem = { _id?: string; count: number };

type ActivityLog = {
  _id: string;
  action: string;
  entity: string;
  actorName: string;
  actorEmail?: string | null;
  createdAt: string;
  details?: Record<string, any>;
};

type AnalyticsData = {
  usersByRole?: BreakdownItem[];
  articlesByCategory?: BreakdownItem[];
  noticesByCategory?: BreakdownItem[];
  recentActivity?: ActivityLog[];
};

type RangeKey = "24h" | "7d" | "30d" | "all";

/* ============================================================
 * CONSTANTS
 * ============================================================ */
const EASE = [0.22, 1, 0.36, 1] as const;

const CHART_PALETTE = [
  "#0E7C66", "#3A6EA5", "#C9A227", "#8B5CF6",
  "#EC4899", "#F97316", "#10B981", "#06B6D4",
];

const RANGE_OPTIONS: { key: RangeKey; label: string }[] = [
  { key: "24h", label: "Last 24h" },
  { key: "7d", label: "Last 7 days" },
  { key: "30d", label: "Last 30 days" },
  { key: "all", label: "All time" },
];

const RANGE_MS: Record<RangeKey, number> = {
  "24h": 24 * 60 * 60 * 1000,
  "7d": 7 * 24 * 60 * 60 * 1000,
  "30d": 30 * 24 * 60 * 60 * 1000,
  all: Number.POSITIVE_INFINITY,
};

/* ============================================================
 * HELPERS
 * ============================================================ */
function timeAgo(dateStr?: string): string {
  if (!dateStr) return "—";
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  if (isNaN(then)) return "—";
  const diff = Math.floor((now - then) / 1000);
  if (diff < 30) return "just now";
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return formatDate(dateStr);
}

function getActionIcon(action: string, entity: string) {
  const a = (action || "").toLowerCase();
  if (a.includes("create") || a.includes("add")) return PlusCircle;
  if (a.includes("update") || a.includes("edit")) return Edit;
  if (a.includes("delete") || a.includes("remove")) return Trash2;
  if (a.includes("login") || a.includes("signin")) return LogIn;
  if (a.includes("logout") || a.includes("signout")) return LogOut;

  const e = (entity || "").toLowerCase();
  if (e.includes("notice")) return Bell;
  if (e.includes("article")) return FileText;
  if (e.includes("teacher")) return GraduationCap;
  if (e.includes("user")) return UserCheck;
  if (e.includes("admission")) return Inbox;
  if (e.includes("gallery")) return ImageIcon;
  if (e.includes("event")) return Calendar;
  if (e.includes("achievement")) return Award;
  if (e.includes("settings")) return Settings;
  if (e.includes("contact")) return Mail;
  return Activity;
}

function getActionColor(entity: string): { bg: string; text: string; ring: string } {
  const e = (entity || "").toLowerCase();
  if (e.includes("notice")) return { bg: "bg-blue-500/10", text: "text-blue-500", ring: "ring-blue-500/20" };
  if (e.includes("article")) return { bg: "bg-purple-500/10", text: "text-purple-500", ring: "ring-purple-500/20" };
  if (e.includes("teacher")) return { bg: "bg-amber-500/10", text: "text-amber-500", ring: "ring-amber-500/20" };
  if (e.includes("user")) return { bg: "bg-cyan-500/10", text: "text-cyan-500", ring: "ring-cyan-500/20" };
  if (e.includes("admission")) return { bg: "bg-emerald-500/10", text: "text-emerald-500", ring: "ring-emerald-500/20" };
  if (e.includes("gallery")) return { bg: "bg-pink-500/10", text: "text-pink-500", ring: "ring-pink-500/20" };
  if (e.includes("event")) return { bg: "bg-orange-500/10", text: "text-orange-500", ring: "ring-orange-500/20" };
  if (e.includes("achievement")) return { bg: "bg-yellow-500/10", text: "text-yellow-600", ring: "ring-yellow-500/20" };
  if (e.includes("settings")) return { bg: "bg-slate-500/10", text: "text-slate-500", ring: "ring-slate-500/20" };
  if (e.includes("contact")) return { bg: "bg-indigo-500/10", text: "text-indigo-500", ring: "ring-indigo-500/20" };
  return { bg: "bg-[var(--primary)]/10", text: "text-[var(--primary)]", ring: "ring-[var(--primary)]/20" };
}

function groupByDay(logs: ActivityLog[]): { label: string; items: ActivityLog[] }[] {
  const groups: Record<string, ActivityLog[]> = {};
  const order: string[] = [];
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const yesterday = today - 86400000;

  logs.forEach((log) => {
    const d = new Date(log.createdAt);
    if (isNaN(d.getTime())) return;
    const dayStart = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    let label: string;
    if (dayStart === today) label = "Today";
    else if (dayStart === yesterday) label = "Yesterday";
    else label = d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

    if (!groups[label]) {
      groups[label] = [];
      order.push(label);
    }
    groups[label].push(log);
  });

  return order.map((label) => ({ label, items: groups[label] }));
}

/* ============================================================
 * SUB-COMPONENT: ANIMATED COUNTER
 * ============================================================ */
function Counter({ value, duration = 1200 }: { value: number; duration?: number }) {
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
 * SUB-COMPONENT: STAT SUMMARY CARD
 * ============================================================ */
function StatSummary({
  label, value, icon: Icon, color, bg, ring, delay = 0, suffix,
}: {
  label: string; value: number; icon: any; color: string; bg: string;
  ring: string; delay?: number; suffix?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, delay, ease: EASE }}
      className="relative flex items-center gap-4 p-5 rounded-[1.5rem] border border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-xl shadow-sm hover:shadow-lg hover:border-[var(--primary)]/30 transition-all duration-500 overflow-hidden group"
    >
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.1] to-transparent pointer-events-none" />
      <div className={`absolute -top-10 -right-10 w-32 h-32 rounded-full blur-2xl pointer-events-none transition-opacity duration-500 opacity-50 group-hover:opacity-100 ${bg}`} />

      <div className={`relative shrink-0 w-14 h-14 rounded-2xl grid place-items-center ring-1 ring-inset ${bg} ${ring} ${color} group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500`}>
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/[0.08] to-transparent pointer-events-none" />
        <Icon className="h-5 w-5 relative" strokeWidth={2.5} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-3xl font-black leading-none tabular-nums tracking-tight">
          <Counter value={value} />
          {suffix && <span className="text-[var(--fg-muted)] text-xl ml-0.5">{suffix}</span>}
        </p>
        <p className="text-[10px] font-black uppercase tracking-[0.14em] text-[var(--fg-muted)] mt-1.5 truncate">
          {label}
        </p>
      </div>
    </motion.div>
  );
}

/* ============================================================
 * SUB-COMPONENT: DERIVED METRIC CHIP
 * ============================================================ */
function MetricChip({
  icon: Icon, label, value, color, bg, ring, delay = 0,
}: {
  icon: any; label: string; value: string | number; color: string;
  bg: string; ring: string; delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.45, delay, ease: EASE }}
      className="relative flex items-center gap-3 p-3.5 rounded-2xl border border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-md shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 overflow-hidden group"
    >
      <div className={`shrink-0 w-9 h-9 rounded-xl grid place-items-center ring-1 ring-inset ${bg} ${ring} ${color} group-hover:scale-110 transition-transform duration-300`}>
        <Icon className="h-4 w-4" strokeWidth={2.5} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-base font-black tabular-nums tracking-tight leading-none">
          {typeof value === "number" ? <Counter value={value} duration={900} /> : value}
        </p>
        <p className="text-[9px] font-black uppercase tracking-[0.14em] text-[var(--fg-muted)] mt-1 truncate">
          {label}
        </p>
      </div>
    </motion.div>
  );
}

/* ============================================================
 * SUB-COMPONENT: DONUT CHART
 * ============================================================ */
function DonutChart({ data, total }: { data: BreakdownItem[]; total: number }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(false);
    const t = setTimeout(() => setMounted(true), 60);
    return () => clearTimeout(t);
  }, [data]);

  const r = 38;
  const circ = 2 * Math.PI * r;
  let cum = 0;

  return (
    <div className="relative w-40 h-40 mx-auto">
      <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
        <circle cx="50" cy="50" r={r} fill="none" stroke="var(--border)" strokeWidth="10" />
        {data.map((item, i) => {
          const pct = total > 0 ? item.count / total : 0;
          const dash = pct * circ;
          const offset = -cum * circ;
          cum += pct;
          return (
            <circle
              key={item._id || i}
              cx="50" cy="50" r={r}
              fill="none"
              stroke={CHART_PALETTE[i % CHART_PALETTE.length]}
              strokeWidth="10"
              strokeDasharray={mounted ? `${dash} ${circ - dash}` : `0 ${circ}`}
              strokeDashoffset={offset}
              style={{
                transition: `stroke-dasharray 1s cubic-bezier(0.22, 1, 0.36, 1) ${i * 0.08}s`,
              }}
            />
          );
        })}
      </svg>
      <div className="absolute inset-0 grid place-items-center">
        <div className="text-center">
          <motion.p
            key={total}
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="text-3xl font-black tabular-nums tracking-tight leading-none"
          >
            {total}
          </motion.p>
          <p className="text-[9px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)] mt-1.5">
            Total
          </p>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
 * SUB-COMPONENT: BREAKDOWN CARD
 * ============================================================ */
function BreakdownCard({
  title, data, emptyMsg, icon: Icon, color, bg, ring, delay = 0,
}: {
  title: string; data?: BreakdownItem[]; emptyMsg: string; icon: any;
  color: string; bg: string; ring: string; delay?: number;
}) {
  const items = data || [];
  const total = items.reduce((sum, item) => sum + item.count, 0);
  const sorted = useMemo(
    () => [...items].sort((a, b) => b.count - a.count),
    [items]
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay, ease: EASE }}
      className="relative p-6 rounded-[2rem] border border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-md shadow-xl shadow-black/[0.02] overflow-hidden flex flex-col"
    >
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.1] to-transparent pointer-events-none" />

      <div className="flex items-center gap-3 mb-5 pb-4 border-b border-[var(--border)]">
        <div className={`p-2.5 rounded-xl ${bg} ${ring} ${color} ring-1 ring-inset shadow-sm`}>
          <Icon className="h-4 w-4" strokeWidth={2.5} />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="font-bold tracking-tight text-[var(--fg)]">{title}</h3>
          <p className="text-[10px] font-black uppercase tracking-[0.14em] text-[var(--fg-muted)] mt-0.5">
            {sorted.length} {sorted.length === 1 ? "category" : "categories"}
          </p>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="flex-1 grid place-items-center py-12">
          <div className="text-center">
            <div className={`mx-auto w-14 h-14 rounded-2xl ${bg} ${ring} ${color} grid place-items-center mb-3 ring-1 ring-inset opacity-60`}>
              <Icon className="h-6 w-6" strokeWidth={1.75} />
            </div>
            <p className="text-sm font-medium text-[var(--fg-muted)] italic">{emptyMsg}</p>
          </div>
        </div>
      ) : (
        <>
          <DonutChart data={sorted} total={total} />

          <div className="mt-5 space-y-2 flex-1">
            {sorted.map((item, i) => {
              const pct = total > 0 ? Math.round((item.count / total) * 100) : 0;
              const color = CHART_PALETTE[i % CHART_PALETTE.length];
              return (
                <motion.div
                  key={item._id || i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + i * 0.05, duration: 0.4, ease: EASE }}
                  className="group flex items-center gap-2.5 p-2.5 rounded-xl bg-[var(--bg-soft)]/50 border border-[var(--border)] hover:border-[var(--primary)]/30 hover:bg-[var(--bg-soft)] transition-all duration-300"
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0 ring-2 ring-white/40"
                    style={{ backgroundColor: color }}
                  />
                  <span className="flex-1 min-w-0 text-[11px] font-black uppercase tracking-[0.14em] text-[var(--fg-muted)] capitalize truncate group-hover:text-[var(--fg)] transition-colors">
                    {item._id || "Uncategorized"}
                  </span>
                  <span className="text-[10px] font-black tabular-nums text-[var(--fg-muted)] shrink-0">
                    {pct}%
                  </span>
                  <span className="shrink-0 min-w-[2.5rem] text-center text-[11px] font-black tabular-nums px-2 py-0.5 rounded-md bg-[var(--card)] text-[var(--fg)] ring-1 ring-inset ring-[var(--border)]">
                    {item.count}
                  </span>
                </motion.div>
              );
            })}
          </div>
        </>
      )}
    </motion.div>
  );
}

/* ============================================================
 * SUB-COMPONENT: ACTIVITY ITEM
 * ============================================================ */
function ActivityItem({ log, index }: { log: ActivityLog; index: number }) {
  const Icon = getActionIcon(log.action, log.entity);
  const colors = getActionColor(log.entity);

  return (
    <motion.div
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: Math.min(index * 0.03, 0.4), duration: 0.4, ease: EASE }}
      className="group relative flex items-start gap-3 p-3.5 rounded-xl bg-[var(--bg-soft)]/50 border border-[var(--border)] hover:border-[var(--primary)]/30 hover:bg-[var(--bg-soft)]/80 hover:-translate-y-0.5 transition-all duration-300"
    >
      <div className={`shrink-0 w-9 h-9 rounded-xl grid place-items-center ring-1 ring-inset ${colors.bg} ${colors.ring} ${colors.text} group-hover:scale-110 transition-transform duration-300`}>
        <Icon className="h-4 w-4" strokeWidth={2.5} />
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold text-[var(--fg)] capitalize tracking-tight leading-snug">
          {log.action.replace(/[._]/g, " ")}
        </p>
        <p className="text-[11px] font-medium text-[var(--fg-muted)] mt-1 flex flex-wrap items-center gap-1.5">
          <span className="text-[var(--fg)] font-semibold inline-flex items-center gap-1">
            <UserCheck className="h-3 w-3" strokeWidth={2.5} />
            {log.actorName}
          </span>
          <span className="w-1 h-1 rounded-full bg-[var(--border)]" />
          <span className="uppercase tracking-wider text-[9px] font-black px-1.5 py-0.5 rounded bg-[var(--card)] border border-[var(--border)]">
            {log.entity}
          </span>
          <span className="w-1 h-1 rounded-full bg-[var(--border)]" />
          <span title={formatDate(log.createdAt, true)} className="tabular-nums">
            {timeAgo(log.createdAt)}
          </span>
        </p>
      </div>

      <ArrowUpRight className="shrink-0 h-4 w-4 text-[var(--fg-muted)] opacity-0 group-hover:opacity-100 transition-opacity duration-300 mt-1" strokeWidth={2.5} />
    </motion.div>
  );
}

/* ============================================================
 * MAIN COMPONENT
 * ============================================================ */
export default function AdminAnalytics() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);

  const [range, setRange] = useState<RangeKey>("all");
  const [activityFilter, setActivityFilter] = useState<string>("all");
  const [activitySearch, setActivitySearch] = useState("");

  /* ----- Load ----- */
  const load = useCallback(async (silent = false) => {
    if (silent) setRefreshing(true);
    else setLoading(true);

    try {
      const r = await api.get<any>("/api/admin/analytics");
      if (r.success && "data" in r) setData(r.data);
      else setData(r);
      setLastUpdated(new Date());
      if (silent) toast.success("Analytics refreshed");
    } catch (e: any) {
      toast.error(e?.message || "Failed to load analytics");
      if (!silent) setData(null);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  /* ----- Auto-refresh ----- */
  useEffect(() => {
    if (!autoRefresh) return;
    const id = setInterval(() => void load(true), 60_000);
    return () => clearInterval(id);
  }, [autoRefresh, load]);

  /* ----- Derived stats ----- */
  const facultyCount = useMemo(
    () =>
      data?.usersByRole?.find(
        (u) => u._id?.toLowerCase() === "teacher" || u._id?.toLowerCase() === "faculty"
      )?.count ?? 19,
    [data]
  );

  const totalUsers = useMemo(
    () => data?.usersByRole?.reduce((acc, curr) => acc + curr.count, 0) ?? 0,
    [data]
  );
  const totalArticles = useMemo(
    () => data?.articlesByCategory?.reduce((acc, curr) => acc + curr.count, 0) ?? 0,
    [data]
  );
  const totalNotices = useMemo(
    () => data?.noticesByCategory?.reduce((acc, curr) => acc + curr.count, 0) ?? 0,
    [data]
  );

  /* ----- Activity derived metrics ----- */
  const activities = data?.recentActivity ?? [];

  const derivedMetrics = useMemo(() => {
    const total = activities.length;
    const uniqueActors = new Set(activities.map((a) => a.actorName)).size;
    const uniqueEntities = new Set(activities.map((a) => a.entity)).size;
    const now = Date.now();
    const last24h = activities.filter(
      (a) => now - new Date(a.createdAt).getTime() <= 24 * 60 * 60 * 1000
    ).length;
    return { total, uniqueActors, uniqueEntities, last24h };
  }, [activities]);

  /* ----- Entity options ----- */
  const entityOptions = useMemo(() => {
    const set = new Set(activities.map((a) => a.entity).filter(Boolean));
    return ["all", ...Array.from(set).sort()];
  }, [activities]);

  /* ----- Filtered activities ----- */
  const filteredActivity = useMemo(() => {
    let result = activities;

    if (range !== "all") {
      const cutoff = RANGE_MS[range];
      const now = Date.now();
      result = result.filter(
        (a) => now - new Date(a.createdAt).getTime() <= cutoff
      );
    }

    if (activityFilter !== "all") {
      result = result.filter((a) => a.entity === activityFilter);
    }

    const q = activitySearch.trim().toLowerCase();
    if (q) {
      result = result.filter(
        (a) =>
          a.action.toLowerCase().includes(q) ||
          a.actorName?.toLowerCase().includes(q) ||
          a.entity?.toLowerCase().includes(q)
      );
    }

    return result;
  }, [activities, range, activityFilter, activitySearch]);

  const groupedActivity = useMemo(() => groupByDay(filteredActivity), [filteredActivity]);

  const activeActivityFilters =
    (range !== "all" ? 1 : 0) +
    (activityFilter !== "all" ? 1 : 0) +
    (activitySearch ? 1 : 0);

  /* ----- CSV export ----- */
  function exportActivity() {
    if (filteredActivity.length === 0) {
      toast.error("No activity to export");
      return;
    }
    const headers = ["Action", "Entity", "Actor", "Actor Email", "Timestamp"];
    const rows = filteredActivity.map((a) => [
      a.action,
      a.entity,
      a.actorName,
      a.actorEmail || "",
      formatDate(a.createdAt, true),
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `activity-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${filteredActivity.length} activities`);
  }

  function clearActivityFilters() {
    setRange("all");
    setActivityFilter("all");
    setActivitySearch("");
  }

  /* ============================================================
   * LOADING STATE
   * ============================================================ */
  if (loading) {
    return (
      <div className="premium-page-shell relative max-w-7xl mx-auto space-y-6 pb-20 overflow-hidden">
        <div className="absolute inset-0 -z-10 pointer-events-none">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-brand-500/[0.04] rounded-full blur-[120px] animate-pulse" style={{ animationDuration: "6s" }} />
        </div>
        <div className="h-40 rounded-[2.5rem] bg-[var(--card)]/60 backdrop-blur-md animate-pulse border border-[var(--border)]" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 rounded-[1.5rem] bg-[var(--card)]/60 backdrop-blur-md animate-pulse border border-[var(--border)]" />
          ))}
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-16 rounded-2xl bg-[var(--card)]/60 backdrop-blur-md animate-pulse border border-[var(--border)]" />
          ))}
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-96 rounded-[2rem] bg-[var(--card)]/60 backdrop-blur-md animate-pulse border border-[var(--border)]" />
          ))}
        </div>
        <div className="h-96 rounded-[2rem] bg-[var(--card)]/60 backdrop-blur-md animate-pulse border border-[var(--border)]" />
      </div>
    );
  }

  /* ============================================================
   * MAIN RENDER
   * ============================================================ */
  return (
    <div className="premium-page-shell relative max-w-7xl mx-auto space-y-6 pb-24 overflow-hidden">

      {/* ================= AMBIENT BACKGROUND ================= */}
      <div className="absolute inset-0 -z-10 pointer-events-none overflow-hidden">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-brand-500/[0.05] rounded-full blur-[140px] animate-pulse" style={{ animationDuration: "8s" }} />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-amber-500/[0.04] rounded-full blur-[140px] animate-pulse" style={{ animationDuration: "10s", animationDelay: "2s" }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-purple-500/[0.03] rounded-full blur-[120px]" />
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
              className="inline-flex items-center gap-2 mb-3 px-3.5 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/20 ring-1 ring-inset ring-white/[0.04] text-[10px] font-black text-brand-600 uppercase tracking-[0.2em]"
            >
              <Sparkles className="h-3.5 w-3.5" strokeWidth={2.5} />
              Netrokona Collectorate School · Platform Intelligence
            </motion.div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tighter leading-[1.05]">
              Analytics{" "}
              <span className="bg-gradient-to-r from-brand-500 via-emerald-500 to-amber-500 bg-clip-text text-transparent">
                Overview
              </span>
            </h1>
            <p className="text-sm font-medium text-[var(--fg-muted)] mt-3 max-w-2xl leading-relaxed">
              Deep dive into user roles, content distribution, and real-time platform activity for{" "}
              <strong className="text-[var(--fg)]">Netrokona Collectorate School</strong>.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            {/* Live indicator */}
            <AnimatePresence>
              {autoRefresh && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 ring-1 ring-inset ring-emerald-500/10"
                >
                  <span className="relative flex w-2 h-2">
                    <span className="absolute inline-flex w-full h-full rounded-full bg-emerald-500 opacity-75 animate-ping" />
                    <span className="relative inline-flex w-2 h-2 rounded-full bg-emerald-500" />
                  </span>
                  <span className="text-[10px] font-black uppercase tracking-[0.14em] text-emerald-600 dark:text-emerald-400">
                    Live
                  </span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Auto-refresh toggle */}
            <button
              onClick={() => setAutoRefresh((v) => !v)}
              className={`inline-flex items-center gap-2 h-12 px-4 rounded-xl text-[11px] font-black uppercase tracking-[0.14em] border transition-all duration-300 ring-1 ring-inset ring-white/[0.04] ${
                autoRefresh
                  ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400"
                  : "bg-[var(--card)]/70 border-[var(--border)] text-[var(--fg-muted)] hover:border-[var(--primary)]/40"
              }`}
              title={autoRefresh ? "Auto-refresh is on (60s)" : "Auto-refresh is off"}
            >
              <Radio className="h-3.5 w-3.5" strokeWidth={2.5} />
              Auto
            </button>

            {/* Refresh */}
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

        {lastUpdated && (
          <div className="relative mt-5 pt-4 border-t border-[var(--border)] flex items-center justify-between gap-3 flex-wrap text-[10px] font-bold text-[var(--fg-muted)]">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3 w-3" strokeWidth={2.5} />
              Last updated {timeAgo(lastUpdated.toISOString())}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Globe className="h-3 w-3" strokeWidth={2.5} />
              Real-time platform data
            </span>
          </div>
        )}
      </motion.div>

      {/* ================= PRIMARY STATS ================= */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatSummary label="Total Faculty" value={facultyCount} icon={GraduationCap} color="text-amber-500" bg="bg-amber-500/10" ring="ring-amber-500/20" delay={0.05} />
        <StatSummary label="Total Users" value={totalUsers} icon={Users} color="text-blue-500" bg="bg-blue-500/10" ring="ring-blue-500/20" delay={0.10} />
        <StatSummary label="Articles" value={totalArticles} icon={FileText} color="text-purple-500" bg="bg-purple-500/10" ring="ring-purple-500/20" delay={0.15} />
        <StatSummary label="Notices" value={totalNotices} icon={Bell} color="text-emerald-500" bg="bg-emerald-500/10" ring="ring-emerald-500/20" delay={0.20} />
      </div>

      {/* ================= DERIVED ACTIVITY METRICS ================= */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <MetricChip icon={Activity} label="Total Activities" value={derivedMetrics.total} color="text-brand-500" bg="bg-brand-500/10" ring="ring-brand-500/20" delay={0.25} />
        <MetricChip icon={UserCheck} label="Unique Actors" value={derivedMetrics.uniqueActors} color="text-cyan-500" bg="bg-cyan-500/10" ring="ring-cyan-500/20" delay={0.30} />
        <MetricChip icon={Layers} label="Entities" value={derivedMetrics.uniqueEntities} color="text-pink-500" bg="bg-pink-500/10" ring="ring-pink-500/20" delay={0.35} />
        <MetricChip icon={Flame} label="Last 24h" value={derivedMetrics.last24h} color="text-orange-500" bg="bg-orange-500/10" ring="ring-orange-500/20" delay={0.40} />
      </div>

      {/* ================= BREAKDOWN CARDS ================= */}
      <div className="grid md:grid-cols-3 gap-5 lg:gap-6">
        <BreakdownCard
          title="Users by Role"
          data={data?.usersByRole}
          emptyMsg="No user data available."
          icon={Users}
          color="text-blue-500"
          bg="bg-blue-500/10"
          ring="ring-blue-500/20"
          delay={0.10}
        />
        <BreakdownCard
          title="Articles by Category"
          data={data?.articlesByCategory}
          emptyMsg="No article data available."
          icon={FileText}
          color="text-purple-500"
          bg="bg-purple-500/10"
          ring="ring-purple-500/20"
          delay={0.15}
        />
        <BreakdownCard
          title="Notices by Category"
          data={data?.noticesByCategory}
          emptyMsg="No notice data available."
          icon={Bell}
          color="text-emerald-500"
          bg="bg-emerald-500/10"
          ring="ring-emerald-500/20"
          delay={0.20}
        />
      </div>

      {/* ================= RECENT ACTIVITY ================= */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.25, ease: EASE }}
        className="relative p-6 sm:p-8 rounded-[2rem] border border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-md shadow-xl shadow-black/[0.02] overflow-hidden"
      >
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.1] to-transparent pointer-events-none" />

        {/* Header */}
        <div className="relative flex items-center gap-3 mb-6 pb-4 border-b border-[var(--border)]">
          <div className="p-2.5 rounded-xl bg-brand-500/10 ring-1 ring-brand-500/20 text-brand-500">
            <Activity className="h-4 w-4" strokeWidth={2.5} />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-bold tracking-tight">Recent Activity</h3>
            <p className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)] mt-0.5">
              {filteredActivity.length} events · Latest actions across the platform
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={exportActivity}
            disabled={filteredActivity.length === 0}
            className="h-9 px-3 rounded-lg text-[10px] font-black uppercase tracking-[0.14em] text-purple-600 border-purple-500/30 hover:bg-purple-500/10 hover:border-purple-500/50 transition-all shrink-0"
          >
            <Download className="h-3.5 w-3.5 mr-1.5" strokeWidth={2.5} />
            Export
          </Button>
        </div>

        {/* Toolbar */}
        <div className="relative mb-5 space-y-3">
          {/* Range pills + search */}
          <div className="flex flex-col lg:flex-row lg:items-center gap-3">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-thin">
              {RANGE_OPTIONS.map((opt) => {
                const active = range === opt.key;
                return (
                  <button
                    key={opt.key}
                    onClick={() => setRange(opt.key)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] font-bold tracking-tight whitespace-nowrap transition-all duration-300 border ${
                      active
                        ? "bg-[var(--primary)] text-white border-[var(--primary)] shadow-lg shadow-[var(--primary)]/25 scale-[1.03]"
                        : "bg-[var(--card)]/60 text-[var(--fg-muted)] border-[var(--border)] hover:border-[var(--primary)]/40 hover:text-[var(--primary)] hover:-translate-y-0.5"
                    }`}
                  >
                    <Clock className="h-3 w-3" strokeWidth={2.5} />
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <div className="relative flex-1 group">
              <div className="absolute inset-0 -m-1 rounded-xl bg-gradient-to-r from-brand-500/15 via-transparent to-emerald-500/15 opacity-0 group-focus-within:opacity-100 blur-md transition-opacity duration-500 pointer-events-none" />
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--fg-muted)] group-focus-within:text-[var(--primary)] transition-colors duration-300 z-10" strokeWidth={2.5} />
                <input
                  value={activitySearch}
                  onChange={(e) => setActivitySearch(e.target.value)}
                  placeholder="Search activity by action, actor, or entity..."
                  className="w-full pl-11 pr-10 h-10 rounded-xl border border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-md text-sm font-medium outline-none hover:border-[var(--primary)]/30 focus:border-[var(--primary)]/50 focus:ring-2 focus:ring-brand-500/10 transition-all duration-300"
                />
                {activitySearch && (
                  <button
                    onClick={() => setActivitySearch("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg hover:bg-[var(--bg-soft)] transition-colors"
                  >
                    <X className="h-4 w-4 text-[var(--fg-muted)]" strokeWidth={2.5} />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Entity pills + counts */}
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-thin">
              <button
                onClick={() => setActivityFilter("all")}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.14em] whitespace-nowrap transition-all duration-300 border ${
                  activityFilter === "all"
                    ? "bg-[var(--primary)] text-white border-[var(--primary)] shadow-md"
                    : "bg-[var(--card)]/60 text-[var(--fg-muted)] border-[var(--border)] hover:border-[var(--primary)]/40 hover:text-[var(--primary)]"
                }`}
              >
                <Layers className="h-3 w-3" strokeWidth={2.5} />
                All
              </button>
              {entityOptions.filter((e) => e !== "all").map((entity) => {
                const active = activityFilter === entity;
                const colors = getActionColor(entity);
                return (
                  <button
                    key={entity}
                    onClick={() => setActivityFilter(entity)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.14em] whitespace-nowrap transition-all duration-300 border ${
                      active
                        ? "bg-[var(--primary)] text-white border-[var(--primary)] shadow-md"
                        : "bg-[var(--card)]/60 text-[var(--fg-muted)] border-[var(--border)] hover:border-[var(--primary)]/40 hover:text-[var(--primary)]"
                    }`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${active ? "bg-white/90" : colors.text.replace("text-", "bg-")}`} />
                    {entity}
                  </button>
                );
              })}
            </div>

            {activeActivityFilters > 0 && (
              <button
                onClick={clearActivityFilters}
                className="text-[10px] font-black uppercase tracking-[0.14em] text-[var(--primary)] hover:underline shrink-0"
              >
                Clear {activeActivityFilters} filter{activeActivityFilters > 1 ? "s" : ""}
              </button>
            )}
          </div>
        </div>

        {/* Activity feed */}
        <div className="relative max-h-[640px] overflow-y-auto scrollbar-thin pr-2">
          {filteredActivity.length === 0 ? (
            <div className="py-16 text-center">
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                className="mx-auto w-20 h-20 rounded-2xl bg-brand-500/10 ring-1 ring-brand-500/20 grid place-items-center mb-4"
              >
                {activities.length === 0 ? (
                  <Inbox className="h-9 w-9 text-brand-500" strokeWidth={1.75} />
                ) : (
                  <Search className="h-9 w-9 text-brand-500" strokeWidth={1.75} />
                )}
              </motion.div>
              <h4 className="text-lg font-bold tracking-tight mb-1">
                {activities.length === 0 ? "No activity yet" : "No matching activity"}
              </h4>
              <p className="text-sm text-[var(--fg-muted)] font-medium max-w-sm mx-auto">
                {activities.length === 0
                  ? "Actions performed by admins and users will appear here in real-time."
                  : "Try adjusting your filters or search terms."}
              </p>
              {activeActivityFilters > 0 && (
                <Button
                  variant="outline"
                  onClick={clearActivityFilters}
                  className="mt-4 h-10 px-4 rounded-xl font-bold"
                >
                  <RefreshCw className="h-4 w-4 mr-2" strokeWidth={2.5} /> Reset filters
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-5">
              {groupedActivity.map((group) => (
                <div key={group.label}>
                  <div className="sticky top-0 z-10 -mx-1 px-1 py-2 mb-2 bg-[var(--card)]/85 backdrop-blur-md rounded-lg">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-3.5 w-3.5 text-[var(--fg-muted)]" strokeWidth={2.5} />
                      <span className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg)]">
                        {group.label}
                      </span>
                      <span className="text-[9px] font-black tabular-nums px-1.5 py-0.5 rounded-md bg-[var(--bg-soft)] text-[var(--fg-muted)] border border-[var(--border)]">
                        {group.items.length}
                      </span>
                      <div className="flex-1 h-px bg-gradient-to-r from-[var(--border)] to-transparent" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    {group.items.map((log, i) => (
                      <ActivityItem key={log._id || i} log={log} index={i} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
