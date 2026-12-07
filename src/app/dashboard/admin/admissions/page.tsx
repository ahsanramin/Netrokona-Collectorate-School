"use client";

/* Aurum Prime X dashboard layer — premium navy, emerald, gold and cream design. */

import { useEffect, useState, useMemo, useCallback, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { api, extractArray } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { toast } from "sonner";
import { generateAdmissionPDF } from "@/lib/admission-pdf";
import {
  CheckCircle, XCircle, Search, GraduationCap, Phone, User, Clock,
  Check, Ban, FileText, Eye, Droplet, Calendar, Mail, MapPin, Home,
  Users, School, RefreshCw, Inbox, Download, Trash2, X, Filter,
  ChevronDown, LayoutGrid, List, ArrowUpDown, AlertCircle, Loader2,
  Sparkles, TrendingUp, Award, Hash, SlidersHorizontal, Layers,
  FileCheck, FileWarning, ClipboardCheck, ShieldCheck, UserCheck,
  UserX, ImageIcon, ArrowRight, Printer, Copy, CheckCheck, RotateCcw,
  BarChart3, Target, Zap, Shield, ChevronRight, ExternalLink,
  CircleDot, Circle, CircleCheck, UserRound, Baby, Cake,
  Building2, Send, EyeOff, MoreHorizontal, Database, Star,
} from "lucide-react";

/* ============================================================
 * TYPES
 * ============================================================ */
type AdmissionStatus = "pending" | "approved" | "rejected";
type ViewMode = "grid" | "list";
type SortKey = "newest" | "oldest" | "name-asc" | "name-desc" | "class";

type Admission = {
  _id: string;
  studentName: string;
  fatherName: string;
  motherName: string;
  birthDate: string;
  bloodGroup: string;
  classApplyingFor: string;
  previousClass: string;
  phone: string;
  email: string;
  currentAddress: string;
  permanentAddress: string;
  birthCertificateImage?: string;
  previousSchoolCertificateImage?: string;
  passportPhotosImage?: string;
  parentNidImage?: string;
  status: AdmissionStatus;
  trackingId?: string; shift?: string; session?: string; department?: string; guardianName?: string; guardianPhone?: string; paymentStatus?: string; applicationFee?: number; eventId?:string;medium?:string;level?:string;gender?:string;religion?:string;nationality?:string;maritalStatus?:string;birthCertificateNumber?:string;profileImage?:string;fatherPhone?:string;fatherNid?:string;fatherImage?:string;motherPhone?:string;motherNid?:string;motherImage?:string;guardianType?:string;guardianRelation?:string;presentDivision?:string;presentDistrict?:string;presentUpazila?:string;presentPostOffice?:string;presentAddress?:string;permanentDivision?:string;permanentDistrict?:string;permanentUpazila?:string;permanentPostOffice?:string;permanentAddressDetail?:string;fatherOccupation?:string;parentLandAmount?:number;guardianYearlyIncome?:number;studentCategory?:string;quota?:string;
  createdAt?: string;
  updatedAt?: string;
};

/* ============================================================
 * CONSTANTS
 * ============================================================ */
const CLASS_OPTIONS = ["Class 6", "Class 7", "Class 8", "Class 9", "Class 10"];

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: "newest", label: "Newest First" },
  { key: "oldest", label: "Oldest First" },
  { key: "name-asc", label: "Name A → Z" },
  { key: "name-desc", label: "Name Z → A" },
  { key: "class", label: "By Class" },
];

const EASE = [0.22, 1, 0.36, 1] as const;

const STATUS_STYLES: Record<AdmissionStatus, {
  chip: string; ring: string; text: string; bg: string; dot: string; gradient: string;
}> = {
  pending: {
    chip: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
    ring: "ring-amber-500/20", text: "text-amber-600 dark:text-amber-400",
    bg: "bg-amber-500/10", dot: "bg-amber-500",
    gradient: "from-amber-500/20 to-amber-500/5",
  },
  approved: {
    chip: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
    ring: "ring-emerald-500/20", text: "text-emerald-600 dark:text-emerald-400",
    bg: "bg-emerald-500/10", dot: "bg-emerald-500",
    gradient: "from-emerald-500/20 to-emerald-500/5",
  },
  rejected: {
    chip: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20",
    ring: "ring-red-500/20", text: "text-red-600 dark:text-red-400",
    bg: "bg-red-500/10", dot: "bg-red-500",
    gradient: "from-red-500/20 to-red-500/5",
  },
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
  label, value, icon: Icon, color, bg, ring, delay = 0, total,
}: {
  label: string; value: number; icon: any; color: string; bg: string;
  ring: string; delay?: number; total?: number;
}) {
  const pct = total && total > 0 ? Math.round((value / total) * 100) : 0;
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, delay, ease: EASE }}
      className="relative flex items-center gap-4 p-5 rounded-[1.5rem] border border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-xl shadow-sm hover:shadow-lg hover:border-[var(--primary)]/30 transition-all duration-500 overflow-hidden group"
    >
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.1] to-transparent pointer-events-none" />
      <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full blur-2xl pointer-events-none transition-opacity duration-500 opacity-60 group-hover:opacity-100"
        style={{ background: "radial-gradient(circle, currentColor, transparent 70%)", color: "var(--primary)", filter: "blur(40px)", opacity: 0.08 }} />

      <div className={`relative shrink-0 w-14 h-14 rounded-2xl grid place-items-center ring-1 ring-inset ${bg} ${ring} ${color} group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500`}>
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/[0.08] to-transparent pointer-events-none" />
        <Icon className="h-5 w-5 relative" strokeWidth={2.5} />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-2">
          <p className="text-3xl font-black leading-none tabular-nums tracking-tight">{value}</p>
          {typeof total === "number" && total > 0 && (
            <span className="text-[10px] font-black text-[var(--fg-muted)] tabular-nums">/ {total}</span>
          )}
        </div>
        <p className="text-[10px] font-black uppercase tracking-[0.14em] text-[var(--fg-muted)] mt-1.5 truncate">
          {label}
        </p>
        {typeof total === "number" && total > 0 && (
          <div className="mt-2 h-1 rounded-full bg-[var(--border)] overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${pct}%` }}
              transition={{ duration: 1.2, delay: delay + 0.3, ease: EASE }}
              className={`h-full rounded-full ${bg.replace("/10", "/60")}`}
            />
          </div>
        )}
      </div>
    </motion.div>
  );
}

/* ============================================================
 * SUB-COMPONENT: STATUS BADGE
 * ============================================================ */
function StatusBadge({ status, size = "sm" }: { status: AdmissionStatus; size?: "sm" | "md" }) {
  const s = STATUS_STYLES[status];
  const Icon = status === "approved" ? CheckCircle : status === "rejected" ? XCircle : Clock;
  const label = status.charAt(0).toUpperCase() + status.slice(1);
  const sz = size === "md" ? "px-3 py-1.5 text-[10px]" : "px-2.5 py-1 text-[9px]";
  return (
    <motion.span
      layout
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className={`inline-flex items-center gap-1.5 ${sz} rounded-lg font-black uppercase tracking-[0.14em] ring-1 ring-inset ${s.chip} whitespace-nowrap shrink-0 shadow-sm`}
    >
      <Icon className="h-3 w-3" strokeWidth={2.5} />
      {label}
    </motion.span>
  );
}

/* ============================================================
 * SUB-COMPONENT: INFO LINE
 * ============================================================ */
function InfoLine({
  icon: Icon, label, value, query = "",
}: {
  icon: any; label: string; value?: string; query?: string;
}) {
  return (
    <div className="flex items-start gap-2 min-w-0">
      <div className="p-1 rounded-md bg-[var(--bg-soft)] border border-[var(--border)] shrink-0 mt-0.5">
        <Icon className="h-3 w-3 text-[var(--fg-muted)]" strokeWidth={2.5} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[9px] font-black uppercase tracking-[0.14em] text-[var(--fg-muted)] leading-none mb-1">
          {label}
        </p>
        <p className="text-[11px] font-bold text-[var(--fg)] truncate tracking-tight" title={value || "—"}>
          <Highlight text={value || "—"} query={query} />
        </p>
      </div>
    </div>
  );
}

/* ============================================================
 * SUB-COMPONENT: DOCUMENT THUMB
 * ============================================================ */
function DocumentThumb({
  label, src, icon: Icon,
}: {
  label: string; src?: string; icon: any;
}) {
  return (
    <div className="relative rounded-xl overflow-hidden border border-[var(--border)] bg-[var(--bg-soft)]/50 group/doc aspect-square">
      {src ? (
        <>
          <img src={src} alt={label} className="w-full h-full object-cover group-hover/doc:scale-110 transition-transform duration-500" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent opacity-0 group-hover/doc:opacity-100 transition-opacity duration-300" />
          <div className="absolute bottom-1.5 left-1.5 right-1.5 text-[8px] font-black uppercase tracking-[0.1em] text-white opacity-0 group-hover/doc:opacity-100 transition-opacity duration-300 line-clamp-1">
            {label}
          </div>
        </>
      ) : (
        <div className="w-full h-full grid place-items-center">
          <div className="text-center">
            <Icon className="h-5 w-5 text-[var(--fg-muted)] opacity-40 mx-auto mb-1" strokeWidth={1.5} />
            <p className="text-[8px] font-black uppercase tracking-[0.1em] text-[var(--fg-muted)] opacity-60 leading-tight">
              {label}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================
 * SUB-COMPONENT: APPLICATION CARD (GRID VIEW)
 * ============================================================ */
function ApplicationCard({
  a, index, selected, onSelect, onPreview, onDelete, onPDF,
  onApprove, onReject, busy, pdfBusy, deleting, query,
}: {
  a: Admission; index: number; selected: boolean;
  onSelect: () => void; onPreview: () => void; onDelete: () => void;
  onPDF: () => void; onApprove: () => void; onReject: () => void;
  busy: boolean; pdfBusy: boolean; deleting: boolean; query: string;
}) {
  const ss = STATUS_STYLES[a.status];
  const docCount = [a.birthCertificateImage, a.previousSchoolCertificateImage, a.passportPhotosImage, a.parentNidImage].filter(Boolean).length;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.25 } }}
      transition={{ duration: 0.45, delay: (index % 6) * 0.05, ease: EASE }}
      className={`group relative flex flex-col p-6 rounded-[2rem] border bg-[var(--card)]/70 backdrop-blur-md ring-1 ring-inset ring-white/[0.04] transition-all duration-500 overflow-hidden ${
        selected
          ? "border-[var(--primary)] shadow-xl shadow-[var(--primary)]/10 ring-[var(--primary)]/20"
          : "border-[var(--border)] hover:border-[var(--primary)]/40 hover:shadow-2xl hover:shadow-black/[0.06] hover:-translate-y-1.5"
      }`}
    >
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.1] to-transparent z-20 pointer-events-none" />
      <div className={`absolute -inset-1 rounded-[2rem] bg-gradient-to-br ${ss.gradient} opacity-0 group-hover:opacity-100 blur-md transition-opacity duration-500 -z-10 pointer-events-none`} />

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

      {/* Card header */}
      <div className="relative flex items-start justify-between gap-3 mb-5 pr-8">
        <div className="min-w-0 flex-1">
          <h3 className="text-xl font-bold truncate tracking-tight group-hover:text-[var(--primary)] transition-colors duration-300">
            <Highlight text={a.studentName} query={query} />
          </h3>
          <p className="text-[11px] font-black uppercase tracking-[0.14em] text-emerald-600 dark:text-emerald-400 truncate mt-1 inline-flex items-center gap-1.5">
            <GraduationCap className="h-3 w-3" strokeWidth={2.5} />
            Applying for: <Highlight text={a.classApplyingFor || "N/A"} query={query} />
          </p>
        </div>
        <StatusBadge status={a.status} />
      </div>

      {/* Info grid */}
      <div className="relative grid grid-cols-2 gap-x-3 gap-y-4 mb-5">
        <InfoLine icon={User} label="Father" value={a.fatherName} query={query} />
        <InfoLine icon={Users} label="Mother" value={a.motherName} query={query} />
        <InfoLine icon={Phone} label="Phone" value={a.phone} query={query} />
        <InfoLine icon={Mail} label="Email" value={a.email || "—"} query={query} />
        <InfoLine icon={Calendar} label="DOB" value={formatDate(a.birthDate)} />
        <InfoLine icon={Droplet} label="Blood" value={a.bloodGroup || "—"} />
        <InfoLine icon={School} label="Prev. Class" value={a.previousClass || "—"} query={query} />
        <InfoLine icon={Clock} label="Applied" value={formatDate(a.createdAt)} />
        <InfoLine icon={FileCheck} label="Tracking ID" value={a.trackingId || "—"} />
        <InfoLine icon={Clock} label="Payment" value={`${a.paymentStatus || "unpaid"} · ${a.applicationFee ?? 150} BDT`} />
        <InfoLine icon={School} label="Shift / Session" value={`${a.shift || "—"} / ${a.session || "—"}`} />
        <InfoLine icon={Users} label="Guardian" value={a.guardianName || "—"} />
      </div>

      {/* Documents strip */}
      <div className="relative mb-5">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[9px] font-black uppercase tracking-[0.14em] text-[var(--fg-muted)] inline-flex items-center gap-1.5">
            <FileCheck className="h-3 w-3" strokeWidth={2.5} />
            Documents
          </span>
          <span className={`text-[9px] font-black tabular-nums ${docCount === 4 ? "text-emerald-600" : docCount > 0 ? "text-amber-600" : "text-red-500"}`}>
            {docCount} / 4
          </span>
        </div>
        <div className="grid grid-cols-4 gap-2">
          <DocumentThumb label="Birth Cert." src={a.birthCertificateImage} icon={FileText} />
          <DocumentThumb label="Prev. Cert." src={a.previousSchoolCertificateImage} icon={FileCheck} />
          <DocumentThumb label="Photos" src={a.passportPhotosImage} icon={ImageIcon} />
          <DocumentThumb label="Parent NID" src={a.parentNidImage} icon={UserRound} />
        </div>
      </div>

      {/* Addresses */}
      <div className="relative space-y-3 mb-5 p-4 rounded-2xl bg-[var(--bg-soft)]/50 border border-[var(--border)] ring-1 ring-inset ring-white/[0.02]">
        <div className="flex items-start gap-2.5 text-xs">
          <div className="p-1.5 rounded-md bg-emerald-500/10 text-emerald-500 shrink-0 mt-0.5">
            <MapPin className="h-3.5 w-3.5" strokeWidth={2.5} />
          </div>
          <span className="line-clamp-2 leading-relaxed">
            <b className="text-[10px] font-black uppercase tracking-[0.14em] text-[var(--fg-muted)] block mb-0.5">Current Address</b>
            <span className="text-[var(--fg)] font-medium"><Highlight text={a.currentAddress || "—"} query={query} /></span>
          </span>
        </div>
        <div className="flex items-start gap-2.5 text-xs">
          <div className="p-1.5 rounded-md bg-blue-500/10 text-blue-500 shrink-0 mt-0.5">
            <Home className="h-3.5 w-3.5" strokeWidth={2.5} />
          </div>
          <span className="line-clamp-2 leading-relaxed">
            <b className="text-[10px] font-black uppercase tracking-[0.14em] text-[var(--fg-muted)] block mb-0.5">Permanent Address</b>
            <span className="text-[var(--fg)] font-medium"><Highlight text={a.permanentAddress || "—"} query={query} /></span>
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="relative pt-5 border-t border-[var(--border)] mt-auto space-y-2.5">
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={onPreview}
            className="relative flex-1 h-10 rounded-xl text-[11px] font-black uppercase tracking-[0.14em] text-blue-600 bg-blue-500/[0.04] border-blue-500/20 hover:bg-blue-500/10 hover:border-blue-500/40 hover:-translate-y-0.5 transition-all duration-300 ring-1 ring-inset ring-white/[0.04] group/btn overflow-hidden"
            disabled={deleting}
          >
            <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover/btn:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
            <Eye className="h-3.5 w-3.5 mr-1.5" strokeWidth={2.5} /> Preview
          </Button>
          <Button
            variant="outline"
            onClick={onPDF}
            disabled={(busy && !pdfBusy) || deleting}
            title="Download PDF"
            className="h-10 px-3 shrink-0 rounded-xl text-purple-600 bg-purple-500/[0.04] border-purple-500/20 hover:bg-purple-500/10 hover:border-purple-500/40 hover:-translate-y-0.5 transition-all duration-300 ring-1 ring-inset ring-white/[0.04]"
          >
            {pdfBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" strokeWidth={2.5} />}
          </Button>
          <Button
            variant="outline"
            onClick={onDelete}
            disabled={(busy && !deleting) || pdfBusy}
            title="Delete application"
            className="h-10 px-3 shrink-0 rounded-xl text-rose-600 bg-rose-500/[0.04] border-rose-500/20 hover:bg-rose-500/10 hover:border-rose-500/40 hover:-translate-y-0.5 transition-all duration-300 ring-1 ring-inset ring-white/[0.04]"
          >
            {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" strokeWidth={2.5} />}
          </Button>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            className="relative flex-1 h-10 rounded-xl text-[11px] font-black uppercase tracking-[0.14em] text-emerald-600 bg-emerald-500/[0.04] border-emerald-500/20 hover:bg-emerald-500/10 hover:border-emerald-500/40 hover:-translate-y-0.5 transition-all duration-300 ring-1 ring-inset ring-white/[0.04] group/btn overflow-hidden disabled:opacity-40 disabled:cursor-not-allowed"
            onClick={onApprove}
            disabled={busy || a.status === "approved"}
          >
            <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover/btn:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
            <Check className="h-3.5 w-3.5 mr-1.5" strokeWidth={2.5} /> Approve
          </Button>
          <Button
            variant="outline"
            className="relative flex-1 h-10 rounded-xl text-[11px] font-black uppercase tracking-[0.14em] text-red-600 bg-red-500/[0.04] border-red-500/20 hover:bg-red-500/10 hover:border-red-500/40 hover:-translate-y-0.5 transition-all duration-300 ring-1 ring-inset ring-white/[0.04] group/btn overflow-hidden disabled:opacity-40 disabled:cursor-not-allowed"
            onClick={onReject}
            disabled={busy || a.status === "rejected"}
          >
            <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover/btn:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
            <Ban className="h-3.5 w-3.5 mr-1.5" strokeWidth={2.5} /> Reject
          </Button>
        </div>
      </div>
    </motion.div>
  );
}

/* ============================================================
 * SUB-COMPONENT: APPLICATION ROW (LIST VIEW)
 * ============================================================ */
function ApplicationRow({
  a, index, selected, onSelect, onPreview, onDelete, onPDF,
  onApprove, onReject, busy, pdfBusy, deleting, query,
}: {
  a: Admission; index: number; selected: boolean;
  onSelect: () => void; onPreview: () => void; onDelete: () => void;
  onPDF: () => void; onApprove: () => void; onReject: () => void;
  busy: boolean; pdfBusy: boolean; deleting: boolean; query: string;
}) {
  const ss = STATUS_STYLES[a.status];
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
          : "border-[var(--border)] hover:border-[var(--primary)]/40 hover:shadow-xl hover:shadow-black/[0.05]"
      }`}
    >
      <div className={`absolute inset-y-0 left-0 w-1 bg-gradient-to-b ${ss.gradient} opacity-60 group-hover:opacity-100 transition-opacity`} />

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

      <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-emerald-500/10 to-transparent ring-1 ring-inset ring-white/[0.06] grid place-items-center shrink-0">
        <UserCheck className="h-6 w-6 text-emerald-500" strokeWidth={2} />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1 flex-wrap">
          <h3 className="font-bold tracking-tight truncate group-hover:text-[var(--primary)] transition-colors">
            <Highlight text={a.studentName} query={query} />
          </h3>
          <StatusBadge status={a.status} />
          <span className="text-[10px] font-black text-[var(--fg-muted)] bg-[var(--bg-soft)] px-2 py-0.5 rounded-md border border-[var(--border)] whitespace-nowrap">
            {a.classApplyingFor || "—"}
          </span>
        </div>
        <p className="text-xs text-[var(--fg-muted)] font-medium truncate">
          <Highlight text={a.fatherName} query={query} /> · <Highlight text={a.phone} query={query} /> · {formatDate(a.createdAt)}
        </p>
      </div>

      <div className="flex items-center gap-1 flex-shrink-0">
        <Button variant="ghost" size="sm" onClick={onPreview} className="h-9 w-9 rounded-lg text-[var(--fg-muted)] hover:text-blue-600 hover:bg-blue-500/10 transition-all" title="Preview">
          <Eye className="h-4 w-4" strokeWidth={2.5} />
        </Button>
        <Button variant="ghost" size="sm" onClick={onPDF} disabled={pdfBusy} className="h-9 w-9 rounded-lg text-[var(--fg-muted)] hover:text-purple-600 hover:bg-purple-500/10 transition-all" title="PDF">
          {pdfBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" strokeWidth={2.5} />}
        </Button>
        <Button variant="ghost" size="sm" onClick={onApprove} disabled={busy || a.status === "approved"} className="h-9 w-9 rounded-lg text-[var(--fg-muted)] hover:text-emerald-600 hover:bg-emerald-500/10 transition-all disabled:opacity-40" title="Approve">
          <Check className="h-4 w-4" strokeWidth={2.5} />
        </Button>
        <Button variant="ghost" size="sm" onClick={onReject} disabled={busy || a.status === "rejected"} className="h-9 w-9 rounded-lg text-[var(--fg-muted)] hover:text-red-600 hover:bg-red-500/10 transition-all disabled:opacity-40" title="Reject">
          <Ban className="h-4 w-4" strokeWidth={2.5} />
        </Button>
        <Button variant="ghost" size="sm" onClick={onDelete} disabled={deleting} className="h-9 w-9 rounded-lg text-[var(--fg-muted)] hover:text-rose-600 hover:bg-rose-500/10 transition-all" title="Delete">
          {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" strokeWidth={2.5} />}
        </Button>
      </div>
    </motion.div>
  );
}

/* ============================================================
 * MAIN COMPONENT
 * ============================================================ */
export default function AdminAdmissions() {
  const [items, setItems] = useState<Admission[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | AdmissionStatus>("all");
  const [classFilter, setClassFilter] = useState<string>("All");
  const [sortKey, setSortKey] = useState<SortKey>("newest");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");

  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [pdfBusyId, setPdfBusyId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Admission | null>(null);
  const [previewTarget, setPreviewTarget] = useState<Admission | null>(null);
  const [previewDocUrl, setPreviewDocUrl] = useState<string | null>(null);

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkBusy, setBulkBusy] = useState(false);

  const searchRef = useRef<HTMLInputElement>(null);

  /* ----- Load ----- */
  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const r = await api.get<any>("/api/admissions");
      setItems(extractArray<Admission>(r));
      if (isRefresh) toast.success("Applications refreshed");
    } catch (e: any) {
      toast.error(e?.message || "Failed to load applications");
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
        setPreviewDocUrl(null);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  /* ----- Stats ----- */
  const stats = useMemo(() => ({
    total: items.length,
    pending: items.filter((i) => i.status === "pending").length,
    approved: items.filter((i) => i.status === "approved").length,
    rejected: items.filter((i) => i.status === "rejected").length,
  }), [items]);

  /* ----- Filtered + sorted ----- */
  const filtered = useMemo(() => {
    let result = [...items];
    if (filter !== "all") result = result.filter((i) => i.status === filter);
    if (classFilter !== "All") result = result.filter((i) => i.classApplyingFor === classFilter);

    const q = search.trim().toLowerCase();
    if (q) {
      result = result.filter(
        (i) =>
          i.studentName?.toLowerCase().includes(q) ||
          i.fatherName?.toLowerCase().includes(q) ||
          i.motherName?.toLowerCase().includes(q) ||
          i.phone?.includes(q) ||
          i.email?.toLowerCase().includes(q) ||
          i.classApplyingFor?.toLowerCase().includes(q) || [i.trackingId,i.guardianName,i.guardianPhone,i.fatherPhone,i.motherPhone,i.fatherNid,i.motherNid,i.birthCertificateNumber,i.shift,i.session,i.department,i.quota,i.studentCategory,i.paymentStatus].some(v=>String(v||"").toLowerCase().includes(q))
      );
    }

    switch (sortKey) {
      case "oldest":
        result.sort((a, b) => new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime());
        break;
      case "name-asc":
        result.sort((a, b) => (a.studentName || "").localeCompare(b.studentName || ""));
        break;
      case "name-desc":
        result.sort((a, b) => (b.studentName || "").localeCompare(a.studentName || ""));
        break;
      case "class":
        result.sort((a, b) => (a.classApplyingFor || "").localeCompare(b.classApplyingFor || ""));
        break;
      case "newest":
      default:
        result.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
    }

    return result;
  }, [items, filter, classFilter, search, sortKey]);

  const activeFilterCount =
    (filter !== "all" ? 1 : 0) + (classFilter !== "All" ? 1 : 0) + (search ? 1 : 0);

  /* ----- Status update ----- */
  async function updateStatus(id: string, status: AdmissionStatus) {
    setUpdatingId(id);
    try {
      await api.patch(`/api/admissions/${id}`, { status });
      toast.success(`Application ${status}`);
      setItems((prev) =>
        prev.map((item) =>
          item._id === id ? { ...item, status, updatedAt: new Date().toISOString() } : item
        )
      );
    } catch (e: any) {
      toast.error(e?.message || "Failed to update");
    } finally {
      setUpdatingId(null);
    }
  }

  async function updatePayment(id: string, paymentStatus: string) {
    setUpdatingId(id);
    try { await api.patch(`/api/admissions/${id}`, { paymentStatus }); toast.success(`Payment marked ${paymentStatus}`);
      setItems(prev=>prev.map(i=>i._id===id?{...i,paymentStatus}:i));
      setPreviewTarget(prev=>prev&&prev._id===id?{...prev,paymentStatus}:prev);
    } catch(e:any){toast.error(e?.message||"Failed to update payment");} finally{setUpdatingId(null);}
  }
  /* ----- PDF ----- */
  async function handleQuickPDF(item: Admission) {
    setPdfBusyId(item._id);
    try {
      await generateAdmissionPDF(item);
      toast.success("PDF downloaded");
    } catch (e: any) {
      toast.error(e?.message || "Failed to generate PDF");
    } finally {
      setPdfBusyId(null);
    }
  }

  /* ----- Delete ----- */
  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeletingId(deleteTarget._id);
    try {
      await api.delete(`/api/admissions/${deleteTarget._id}`);
      toast.success("Application deleted");
      setItems((prev) => prev.filter((i) => i._id !== deleteTarget._id));
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(deleteTarget._id);
        return next;
      });
      setDeleteTarget(null);
    } catch (e: any) {
      toast.error(e?.message || "Failed to delete application");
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

  async function bulkUpdate(status: AdmissionStatus) {
    if (selectedItems.length === 0) return;
    setBulkBusy(true);
    let successCount = 0;
    for (const item of selectedItems) {
      if (item.status === status) { successCount++; continue; }
      try {
        await api.patch(`/api/admissions/${item._id}`, { status });
        successCount++;
      } catch { /* continue */ }
    }
    setItems((prev) =>
      prev.map((i) =>
        selectedIds.has(i._id) ? { ...i, status, updatedAt: new Date().toISOString() } : i
      )
    );
    toast.success(`${successCount} application${successCount !== 1 ? "s" : ""} ${status}`);
    setSelectedIds(new Set());
    setBulkBusy(false);
  }

  async function bulkDelete() {
    if (selectedItems.length === 0) return;
    if (!confirm(`Delete ${selectedItems.length} applications? This cannot be undone.`)) return;
    setBulkBusy(true);
    let successCount = 0;
    for (const item of selectedItems) {
      try {
        await api.delete(`/api/admissions/${item._id}`);
        successCount++;
      } catch { /* continue */ }
    }
    setItems((prev) => prev.filter((i) => !selectedIds.has(i._id)));
    toast.success(`${successCount} application${successCount !== 1 ? "s" : ""} deleted`);
    setSelectedIds(new Set());
    setBulkBusy(false);
  }

  /* ----- CSV export ----- */
  function exportCSV() {
    if (filtered.length === 0) {
      toast.error("Nothing to export");
      return;
    }
    const headers = [
      "Student Name", "Father", "Mother", "DOB", "Blood", "Class",
      "Prev. Class", "Phone", "Email", "Current Address", "Permanent Address",
      "Status", "Applied",
    ];
    const rows = filtered.map((a) => [
      a.studentName, a.fatherName, a.motherName, a.birthDate, a.bloodGroup,
      a.classApplyingFor, a.previousClass, a.phone, a.email,
      a.currentAddress, a.permanentAddress, a.status, formatDate(a.createdAt),
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell || "").replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `admissions-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${filtered.length} applications`);
  }

  function clearFilters() {
    setSearch("");
    setFilter("all");
    setClassFilter("All");
  }

  /* ============================================================
   * RENDER
   * ============================================================ */
  return (
    <div className="premium-page-shell relative max-w-7xl mx-auto space-y-6 pb-28 overflow-hidden">

      {/* ================= AMBIENT BACKGROUND ================= */}
      <div className="absolute inset-0 -z-10 pointer-events-none overflow-hidden">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-emerald-500/[0.05] rounded-full blur-[140px] animate-pulse" style={{ animationDuration: "8s" }} />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-brand-500/[0.04] rounded-full blur-[140px] animate-pulse" style={{ animationDuration: "10s", animationDelay: "2s" }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-blue-500/[0.03] rounded-full blur-[120px]" />
      </div>

      {/* ================= HEADER ================= */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: EASE }}
        className="relative overflow-hidden rounded-[2.5rem] border border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-xl p-6 sm:p-8 shadow-2xl shadow-black/[0.04]"
      >
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent pointer-events-none" />
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-emerald-500/[0.08] rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-brand-500/[0.06] rounded-full blur-3xl pointer-events-none" />

        <Sparkles className="absolute top-8 right-32 h-4 w-4 text-emerald-500/40 animate-pulse" />
        <Star className="absolute bottom-8 right-16 h-3 w-3 text-amber-500/30 animate-pulse" style={{ animationDelay: "1s" }} />

        <div className="relative flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="flex-1 min-w-0">
            <motion.div
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.15, ease: EASE }}
              className="inline-flex items-center gap-2 mb-3 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 ring-1 ring-inset ring-white/[0.04] text-[10px] font-black text-emerald-600 uppercase tracking-[0.2em]"
            >
              <GraduationCap className="h-3.5 w-3.5" strokeWidth={2.5} />
              Netrokona Collectorate School · Admissions Office
            </motion.div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tighter leading-[1.05]">
              Student{" "}
              <span className="bg-gradient-to-r from-emerald-500 via-emerald-600 to-brand-500 bg-clip-text text-transparent">
                Applications
              </span>
            </h1>
            <p className="text-sm font-medium text-[var(--fg-muted)] mt-3 max-w-2xl leading-relaxed">
              Review, verify documents, and process admissions for{" "}
              <strong className="text-[var(--fg)]">Netrokona Collectorate School</strong> — Classes 6 through 10.
              Approve, reject, or bulk-process applications with a single click.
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
              <span className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.1] to-transparent pointer-events-none" />
              <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? "animate-spin" : "group-hover:rotate-180"} transition-transform duration-700`} strokeWidth={2.5} />
              Refresh
            </Button>
          </div>
        </div>
      </motion.div>

      {/* ================= STATS ================= */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard label="Total Applications" value={stats.total}    icon={FileText}   color="text-blue-500"    bg="bg-blue-500/10"    ring="ring-blue-500/20"    delay={0.05} />
        <StatCard label="Pending Review"     value={stats.pending}  icon={Clock}      color="text-amber-500"   bg="bg-amber-500/10"   ring="ring-amber-500/20"   delay={0.10} total={stats.total} />
        <StatCard label="Approved"           value={stats.approved} icon={CheckCircle} color="text-emerald-500" bg="bg-emerald-500/10" ring="ring-emerald-500/20" delay={0.15} total={stats.total} />
        <StatCard label="Rejected"           value={stats.rejected} icon={XCircle}    color="text-red-500"     bg="bg-red-500/10"     ring="ring-red-500/20"     delay={0.20} total={stats.total} />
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
          {/* Search */}
          <div className="relative flex-1 group">
            <div className="absolute inset-0 -m-1 rounded-xl bg-gradient-to-r from-brand-500/15 via-transparent to-emerald-500/15 opacity-0 group-focus-within:opacity-100 blur-md transition-opacity duration-500 pointer-events-none" />
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--fg-muted)] group-focus-within:text-[var(--primary)] transition-colors duration-300 z-10" strokeWidth={2.5} />
              <input
                ref={searchRef}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, phone, email, class... (Ctrl+K)"
                className="w-full pl-11 pr-10 h-11 rounded-xl border border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-md text-sm font-medium outline-none hover:border-[var(--primary)]/30 focus:border-[var(--primary)]/50 focus:ring-2 focus:ring-brand-500/10 transition-all duration-300"
              />
              {search && (
                <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg hover:bg-[var(--bg-soft)] transition-colors">
                  <X className="h-4 w-4 text-[var(--fg-muted)]" strokeWidth={2.5} />
                </button>
              )}
            </div>
          </div>

          {/* Class dropdown */}
          <div className="relative">
            <GraduationCap className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--fg-muted)] pointer-events-none z-10" strokeWidth={2.5} />
            <select
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
              className="appearance-none pl-10 pr-10 h-11 min-w-[150px] rounded-xl border border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-md text-sm font-bold outline-none hover:border-[var(--primary)]/30 focus:border-[var(--primary)]/50 focus:ring-2 focus:ring-brand-500/10 transition-all duration-300 cursor-pointer"
            >
              <option value="All">All Classes</option>
              {CLASS_OPTIONS.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--fg-muted)] pointer-events-none" strokeWidth={2.5} />
          </div>

          {/* Sort dropdown */}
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

        {/* ROW 2 — status pills + counts */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-thin">
            {(["all", "pending", "approved", "rejected"] as const).map((tab) => {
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
        <div className={viewMode === "grid" ? "grid md:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6" : "space-y-3"}>
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className={`relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md ${viewMode === "grid" ? "h-[480px]" : "h-24"}`}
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
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-80 h-80 bg-emerald-500/[0.06] rounded-full blur-3xl pointer-events-none" />
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            className="relative mb-6"
          >
            <div className="absolute inset-0 -m-4 bg-emerald-500/10 rounded-full blur-2xl" />
            <div className="relative w-28 h-28 rounded-full bg-gradient-to-br from-emerald-500/15 to-transparent ring-1 ring-emerald-500/20 grid place-items-center">
              <div className="w-20 h-20 rounded-full bg-[var(--bg-soft)] ring-1 ring-[var(--border)] grid place-items-center">
                {items.length === 0 ? (
                  <Inbox className="h-9 w-9 text-[var(--fg-muted)] opacity-60" strokeWidth={2.5} />
                ) : (
                  <Search className="h-9 w-9 text-[var(--fg-muted)] opacity-60" strokeWidth={2.5} />
                )}
              </div>
            </div>
            <Sparkles className="absolute -top-1 -right-2 h-5 w-5 text-emerald-500 animate-pulse" />
          </motion.div>

          <h3 className="relative text-2xl font-bold mb-2 tracking-tight">
            {items.length === 0 ? "No applications yet" : "No applications match your filters"}
          </h3>
          <p className="relative text-sm font-medium text-[var(--fg-muted)] mb-6 max-w-md mx-auto">
            {items.length === 0
              ? "Applications submitted from the public admissions page will appear here for review."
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
        <motion.div layout className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">
          <AnimatePresence mode="popLayout">
            {filtered.map((a, i) => {
              const isUpdating = updatingId === a._id;
              const isPdfBusy = pdfBusyId === a._id;
              const isDeleting = deletingId === a._id;
              const isBusy = isUpdating || isPdfBusy || isDeleting;
              return (
                <ApplicationCard
                  key={a._id}
                  a={a}
                  index={i}
                  selected={selectedIds.has(a._id)}
                  onSelect={() => toggleSelect(a._id)}
                  onPreview={() => setPreviewTarget(a)}
                  onDelete={() => setDeleteTarget(a)}
                  onPDF={() => handleQuickPDF(a)}
                  onApprove={() => updateStatus(a._id, "approved")}
                  onReject={() => updateStatus(a._id, "rejected")}
                  busy={isBusy}
                  pdfBusy={isPdfBusy}
                  deleting={isDeleting}
                  query={search}
                />
              );
            })}
          </AnimatePresence>
        </motion.div>
      ) : (
        <motion.div layout className="space-y-3">
          <AnimatePresence mode="popLayout">
            {filtered.map((a, i) => {
              const isUpdating = updatingId === a._id;
              const isPdfBusy = pdfBusyId === a._id;
              const isDeleting = deletingId === a._id;
              const isBusy = isUpdating || isPdfBusy || isDeleting;
              return (
                <ApplicationRow
                  key={a._id}
                  a={a}
                  index={i}
                  selected={selectedIds.has(a._id)}
                  onSelect={() => toggleSelect(a._id)}
                  onPreview={() => setPreviewTarget(a)}
                  onDelete={() => setDeleteTarget(a)}
                  onPDF={() => handleQuickPDF(a)}
                  onApprove={() => updateStatus(a._id, "approved")}
                  onReject={() => updateStatus(a._id, "rejected")}
                  busy={isBusy}
                  pdfBusy={isPdfBusy}
                  deleting={isDeleting}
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
                onClick={() => bulkUpdate("approved")}
                disabled={bulkBusy}
                size="sm"
                className="h-9 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white font-bold shadow-lg shadow-emerald-500/25"
              >
                {bulkBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Check className="h-4 w-4 mr-1.5" strokeWidth={2.5} /> Approve All</>}
              </Button>

              <Button
                onClick={() => bulkUpdate("rejected")}
                disabled={bulkBusy}
                size="sm"
                className="h-9 rounded-lg bg-red-500 hover:bg-red-600 text-white font-bold shadow-lg shadow-red-500/25"
              >
                {bulkBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Ban className="h-4 w-4 mr-1.5" strokeWidth={2.5} /> Reject All</>}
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
        title="Delete Application"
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
                You are about to permanently delete the application of{" "}
                <strong className="text-[var(--fg)]">"{deleteTarget?.studentName}"</strong>{" "}
                including all uploaded documents.
              </p>
            </div>
          </div>

          {deleteTarget && (
            <div className="p-4 rounded-2xl bg-[var(--bg-soft)]/70 border border-[var(--border)] space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="font-black uppercase tracking-[0.14em] text-[var(--fg-muted)]">Applied For</span>
                <span className="font-bold">{deleteTarget.classApplyingFor || "—"}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-black uppercase tracking-[0.14em] text-[var(--fg-muted)]">Phone</span>
                <span className="font-bold">{deleteTarget.phone || "—"}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-black uppercase tracking-[0.14em] text-[var(--fg-muted)]">Status</span>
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
                <><Trash2 className="h-4 w-4 mr-2" strokeWidth={2.5} /> Delete Permanently</>
              )}
            </Button>
          </div>
        </div>
      </Dialog>

      {/* ================= PREVIEW MODAL ================= */}
      <Dialog
        open={!!previewTarget}
        onClose={() => { setPreviewTarget(null); setPreviewDocUrl(null); }}
        title={previewTarget?.studentName || "Application Preview"}
        className="max-w-4xl"
      >
        {previewTarget && (
          <div className="space-y-5 px-1 pb-4 scrollbar-thin">
            {/* Header row */}
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)] mb-1">
                  Application for
                </p>
                <p className="text-2xl font-black tracking-tight text-emerald-600 dark:text-emerald-400">
                  {previewTarget.classApplyingFor || "—"}
                </p>
              </div>
              <StatusBadge status={previewTarget.status} size="md" />
            </div>

            {/* Status timeline */}
            <div className="p-5 rounded-2xl bg-[var(--bg-soft)]/60 border border-[var(--border)]">
              <p className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)] mb-4">
                Application Timeline
              </p>
              <div className="flex items-center justify-between relative">
                {[
                  { key: "submitted", label: "Submitted", icon: Send },
                  { key: "review", label: "Under Review", icon: Eye },
                  {
                    key: "decision",
                    label: previewTarget.status === "pending" ? "Decision Pending" : previewTarget.status === "approved" ? "Approved" : "Rejected",
                    icon: previewTarget.status === "approved" ? CheckCircle : previewTarget.status === "rejected" ? XCircle : Clock,
                  },
                ].map((step, i, arr) => {
                  const isActive =
                    i === 0 ||
                    (i === 1 && previewTarget.status !== "pending") ||
                    (i === 2 && previewTarget.status !== "pending");
                  const isCurrent = i === 2;
                  const StepIcon = step.icon;
                  return (
                    <div key={step.key} className="flex-1 flex items-center">
                      <div className="flex flex-col items-center flex-shrink-0">
                        <div className={`w-10 h-10 rounded-full grid place-items-center transition-all ${
                          isCurrent && previewTarget.status === "approved" ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/30"
                          : isCurrent && previewTarget.status === "rejected" ? "bg-red-500 text-white shadow-lg shadow-red-500/30"
                          : isActive ? "bg-[var(--primary)] text-white" : "bg-[var(--card)] border-2 border-[var(--border-strong)] text-[var(--fg-muted)]"
                        }`}>
                          <StepIcon className="h-4 w-4" strokeWidth={2.5} />
                        </div>
                        <p className={`text-[9px] font-black uppercase tracking-[0.1em] mt-2 text-center whitespace-nowrap ${
                          isActive ? "text-[var(--fg)]" : "text-[var(--fg-muted)]"
                        }`}>
                          {step.label}
                        </p>
                      </div>
                      {i < arr.length - 1 && (
                        <div className={`flex-1 h-0.5 mx-2 rounded-full transition-colors ${
                          i === 0 ? "bg-[var(--primary)]" : previewTarget.status !== "pending" ? "bg-[var(--primary)]" : "bg-[var(--border-strong)]"
                        }`} />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Student info grid */}
            <div className="p-5 rounded-2xl bg-[var(--card)]/60 border border-[var(--border)]">
              <p className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)] mb-4">
                Student Information
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <InfoLine icon={User} label="Father" value={previewTarget.fatherName} />
                <InfoLine icon={Users} label="Mother" value={previewTarget.motherName} />
                <InfoLine icon={Cake} label="Date of Birth" value={formatDate(previewTarget.birthDate)} />
                <InfoLine icon={Droplet} label="Blood Group" value={previewTarget.bloodGroup || "—"} />
                <InfoLine icon={School} label="Previous Class" value={previewTarget.previousClass || "—"} />
                <InfoLine icon={Calendar} label="Applied On" value={formatDateTime(previewTarget.createdAt)} />
                <InfoLine icon={FileCheck} label="Tracking ID" value={previewTarget.trackingId || "—"} />
                <InfoLine icon={Clock} label="Payment" value={`${previewTarget.paymentStatus || "unpaid"} · ${previewTarget.applicationFee ?? 150} BDT`} />
                <InfoLine icon={School} label="Shift / Session / Department" value={`${previewTarget.shift || "—"} / ${previewTarget.session || "—"} / ${previewTarget.department || "—"}`} />
                <InfoLine icon={Users} label="Guardian" value={`${previewTarget.guardianName || "—"} ${previewTarget.guardianPhone || ""}`} /><InfoLine icon={User} label="Gender / Religion" value={`${previewTarget.gender||"—"} / ${previewTarget.religion||"—"}`} /><InfoLine icon={FileText} label="Birth Certificate No." value={previewTarget.birthCertificateNumber||"—"} /><InfoLine icon={Phone} label="Father / Mother Mobile" value={`${previewTarget.fatherPhone||"—"} / ${previewTarget.motherPhone||"—"}`} /><InfoLine icon={ShieldCheck} label="Quota / Category" value={`${previewTarget.quota||"—"} / ${previewTarget.studentCategory||"—"}`} />
              </div>
            </div>

            {/* Contact info */}
            <div className="p-5 rounded-2xl bg-[var(--card)]/60 border border-[var(--border)]">
              <p className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)] mb-4">
                Contact & Location
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InfoLine icon={Phone} label="Phone" value={previewTarget.phone} />
                <InfoLine icon={Mail} label="Email" value={previewTarget.email || "—"} />
                <InfoLine icon={MapPin} label="Current Address" value={previewTarget.currentAddress || "—"} />
                <InfoLine icon={Home} label="Permanent Address" value={previewTarget.permanentAddress || "—"} />
              </div>
            </div>

            {/* Documents gallery */}
            <div className="p-5 rounded-2xl bg-[var(--card)]/60 border border-[var(--border)]">
              <div className="flex items-center justify-between mb-4">
                <p className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)]">
                  Uploaded Documents
                </p>
                <span className="text-[10px] font-black text-[var(--fg-muted)] tabular-nums">
                  {[previewTarget.birthCertificateImage, previewTarget.previousSchoolCertificateImage, previewTarget.passportPhotosImage, previewTarget.parentNidImage].filter(Boolean).length} / 4
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: "Birth Certificate", src: previewTarget.birthCertificateImage, icon: FileText },
                  { label: "Prev. School Cert.", src: previewTarget.previousSchoolCertificateImage, icon: FileCheck },
                  { label: "Passport Photos", src: previewTarget.passportPhotosImage, icon: ImageIcon },
                  { label: "Parent NID", src: previewTarget.parentNidImage, icon: UserRound },
                ].map((doc) => {
                  const DocIcon = doc.icon;
                  return (
                    <div key={doc.label}>
                      <button
                        type="button"
                        onClick={() => doc.src && setPreviewDocUrl(doc.src)}
                        disabled={!doc.src}
                        className={`relative w-full aspect-square rounded-xl overflow-hidden border border-[var(--border)] bg-[var(--bg-soft)]/50 grid place-items-center group/doc transition-all ${
                          doc.src ? "cursor-pointer hover:border-[var(--primary)]/50 hover:shadow-lg" : "opacity-60 cursor-not-allowed"
                        }`}
                      >
                        {doc.src ? (
                          <>
                            <img src={doc.src} alt={doc.label} className="w-full h-full object-cover group-hover/doc:scale-110 transition-transform duration-500" />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/doc:opacity-100 transition-opacity flex items-center justify-center">
                              <Eye className="h-6 w-6 text-white" strokeWidth={2.5} />
                            </div>
                          </>
                        ) : (
                          <DocIcon className="h-8 w-8 text-[var(--fg-muted)] opacity-40" strokeWidth={1.5} />
                        )}
                      </button>
                      <p className="text-[9px] font-black uppercase tracking-[0.1em] text-center text-[var(--fg-muted)] mt-1.5 line-clamp-1">
                        {doc.label}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2 flex-wrap pt-2 border-t border-[var(--border)]">
              {previewTarget.paymentStatus !== "paid" && <Button onClick={()=>updatePayment(previewTarget._id,"paid")} className="flex-1 min-w-[140px] h-11 rounded-xl bg-amber-500 text-white font-bold">Mark Paid</Button>}{previewTarget.paymentStatus !== "waived" && <Button onClick={()=>updatePayment(previewTarget._id,"waived")} variant="outline" className="flex-1 min-w-[140px] h-11 rounded-xl font-bold">Waive Fee</Button>}
              <Link href={`/dashboard/admin/admissions/${previewTarget._id}`} className="flex-1 min-w-[140px]">
                <Button variant="outline" className="w-full h-11 rounded-xl font-bold">
                  <ExternalLink className="h-4 w-4 mr-2" strokeWidth={2.5} /> Full Details
                </Button>
              </Link>
              <Button
                onClick={() => handleQuickPDF(previewTarget)}
                disabled={pdfBusyId === previewTarget._id}
                variant="outline"
                className="flex-1 min-w-[140px] h-11 rounded-xl text-purple-600 border-purple-500/30 hover:bg-purple-500/10 font-bold"
              >
                {pdfBusyId === previewTarget._id ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Download className="h-4 w-4 mr-2" strokeWidth={2.5} />}
                Download PDF
              </Button>
              {previewTarget.status !== "approved" && (
                <Button
                  onClick={() => { updateStatus(previewTarget._id, "approved"); setPreviewTarget(null); }}
                  disabled={updatingId === previewTarget._id}
                  className="flex-1 min-w-[140px] h-11 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold shadow-lg shadow-emerald-500/25"
                >
                  <Check className="h-4 w-4 mr-2" strokeWidth={2.5} /> Approve
                </Button>
              )}
              {previewTarget.status !== "rejected" && (
                <Button
                  onClick={() => { updateStatus(previewTarget._id, "rejected"); setPreviewTarget(null); }}
                  disabled={updatingId === previewTarget._id}
                  className="flex-1 min-w-[140px] h-11 rounded-xl bg-red-500 hover:bg-red-600 text-white font-bold shadow-lg shadow-red-500/25"
                >
                  <Ban className="h-4 w-4 mr-2" strokeWidth={2.5} /> Reject
                </Button>
              )}
            </div>
          </div>
        )}
      </Dialog>

      {/* ================= DOCUMENT LIGHTBOX ================= */}
      <AnimatePresence>
        {previewDocUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-xl grid place-items-center p-4"
            onClick={() => setPreviewDocUrl(null)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="relative max-w-5xl max-h-[90vh] rounded-2xl overflow-hidden border border-white/20 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <img src={previewDocUrl} alt="Document" className="max-w-full max-h-[90vh] object-contain" />
              <button
                onClick={() => setPreviewDocUrl(null)}
                className="absolute top-3 right-3 w-10 h-10 rounded-full bg-black/60 backdrop-blur-xl border border-white/20 text-white grid place-items-center hover:bg-black/80 hover:scale-110 transition-all"
                aria-label="Close"
              >
                <X className="h-5 w-5" strokeWidth={2.5} />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
