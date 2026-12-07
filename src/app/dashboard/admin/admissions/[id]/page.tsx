"use client";

/* Aurum Prime X dashboard layer — premium navy, emerald, gold and cream design. */

import { useEffect, useState, useCallback, useMemo, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence, useScroll, useSpring } from "framer-motion";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { generateAdmissionPDF } from "@/lib/admission-pdf";
import {
  ArrowLeft, Check, Ban, Trash2, User, Users, Calendar, Droplet,
  School, Phone, Mail, MapPin, Home, Clock, CheckCircle, XCircle,
  FileText, ShieldCheck, RefreshCw, AlertTriangle, Download,
  Maximize2, X, ChevronLeft, ChevronRight, Image as ImageIcon,
  CreditCard, GraduationCap, Copy, CheckCheck, Share2, Printer,
  Sparkles, Hash, ExternalLink, ZoomIn, ZoomOut, RotateCcw,
  CircleDot, Circle, CircleCheck, Send, Eye, UserCheck, UserX,
  Loader2, Layers, TrendingUp, Award, Star, ChevronRight as ChevronRightIcon,
  Building2, Baby, Cake, IdCard, BadgeCheck, FileCheck2, Fingerprint,
} from "lucide-react";

/* ============================================================
 * TYPES
 * ============================================================ */
type AdmissionStatus = "pending" | "approved" | "rejected";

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
const EASE = [0.22, 1, 0.36, 1] as const;

const STATUS_STYLES: Record<AdmissionStatus, {
  chip: string; ring: string; text: string; bg: string; dot: string;
  gradient: string; solid: string;
}> = {
  pending: {
    chip: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
    ring: "ring-amber-500/20", text: "text-amber-600 dark:text-amber-400",
    bg: "bg-amber-500/10", dot: "bg-amber-500",
    gradient: "from-amber-500 to-orange-500", solid: "bg-amber-500",
  },
  approved: {
    chip: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
    ring: "ring-emerald-500/20", text: "text-emerald-600 dark:text-emerald-400",
    bg: "bg-emerald-500/10", dot: "bg-emerald-500",
    gradient: "from-emerald-500 to-teal-500", solid: "bg-emerald-500",
  },
  rejected: {
    chip: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20",
    ring: "ring-red-500/20", text: "text-red-600 dark:text-red-400",
    bg: "bg-red-500/10", dot: "bg-red-500",
    gradient: "from-red-500 to-rose-500", solid: "bg-red-500",
  },
};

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

function calcAge(birthDate?: string) {
  if (!birthDate) return null;
  const d = new Date(birthDate);
  if (isNaN(d.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - d.getFullYear();
  const m = today.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < d.getDate())) age--;
  return age;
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

/* ============================================================
 * SUB-COMPONENT: COPY BUTTON
 * ============================================================ */
function CopyButton({ value, label = "Copy" }: { value: string; label?: string }) {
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
 * SUB-COMPONENT: DOCUMENT COMPLETENESS RING
 * ============================================================ */
function CompletenessRing({ uploaded, total }: { uploaded: number; total: number }) {
  const pct = total > 0 ? (uploaded / total) * 100 : 0;
  const r = 20;
  const circ = 2 * Math.PI * r;
  const complete = uploaded === total;
  const partial = uploaded > 0 && uploaded < total;
  const color = complete ? "#10b981" : partial ? "#f59e0b" : "#ef4444";

  return (
    <div className="relative w-14 h-14 shrink-0">
      <svg viewBox="0 0 48 48" className="w-full h-full -rotate-90">
        <circle cx="24" cy="24" r={r} fill="none" stroke="var(--border)" strokeWidth="3" />
        <motion.circle
          cx="24" cy="24" r={r} fill="none" stroke={color} strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: circ - (circ * pct) / 100 }}
          transition={{ duration: 1.4, ease: EASE }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center">
        <span className="text-[10px] font-black tabular-nums" style={{ color }}>
          {uploaded}/{total}
        </span>
      </div>
    </div>
  );
}

/* ============================================================
 * SUB-COMPONENT: STATUS BADGE
 * ============================================================ */
function StatusBadge({ status, size = "lg" }: { status: AdmissionStatus; size?: "sm" | "md" | "lg" }) {
  const s = STATUS_STYLES[status];
  const Icon = status === "approved" ? CheckCircle : status === "rejected" ? XCircle : Clock;
  const label = status.charAt(0).toUpperCase() + status.slice(1);
  const cls =
    size === "lg"
      ? "px-4 py-2 text-[11px] tracking-[0.16em] rounded-full"
      : size === "md"
      ? "px-3 py-1.5 text-[10px] tracking-[0.14em] rounded-lg"
      : "px-2.5 py-1 text-[9px] tracking-[0.14em] rounded-md";
  return (
    <motion.span
      layout
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className={`inline-flex items-center gap-2 ${cls} font-black uppercase ring-1 ring-inset ${s.chip} whitespace-nowrap shrink-0 shadow-sm`}
    >
      <Icon className="h-3.5 w-3.5" strokeWidth={2.5} />
      {label}
    </motion.span>
  );
}

/* ============================================================
 * SUB-COMPONENT: STATUS TIMELINE
 * ============================================================ */
function StatusTimeline({ status, createdAt, updatedAt }: {
  status: AdmissionStatus; createdAt?: string; updatedAt?: string;
}) {
  const steps = [
    { key: "submitted", label: "Submitted", icon: Send, date: createdAt, active: true, current: false },
    { key: "review", label: "Under Review", icon: Eye, date: updatedAt, active: status !== "pending", current: status === "pending" },
    {
      key: "decision",
      label: status === "pending" ? "Awaiting Decision" : status === "approved" ? "Approved" : "Rejected",
      icon: status === "approved" ? CheckCircle : status === "rejected" ? XCircle : Clock,
      date: status !== "pending" ? updatedAt : undefined,
      active: status !== "pending",
      current: status !== "pending",
    },
  ];

  return (
    <div className="relative p-5 sm:p-6 rounded-[1.5rem] border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent pointer-events-none" />
      <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[var(--fg-muted)] mb-5 flex items-center gap-2">
        <TrendingUp className="h-3.5 w-3.5" strokeWidth={2.5} />
        Application Progress
      </p>
      <div className="flex items-start justify-between gap-2">
        {steps.map((step, i) => {
          const Icon = step.icon;
          return (
            <div key={step.key} className="flex-1 flex items-start">
              <div className="flex flex-col items-center flex-shrink-0">
                <motion.div
                  initial={{ scale: 0.7, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: i * 0.12, ease: EASE }}
                  className={`relative w-11 h-11 rounded-full grid place-items-center transition-all ${
                    step.current && status === "approved"
                      ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/30"
                      : step.current && status === "rejected"
                      ? "bg-red-500 text-white shadow-lg shadow-red-500/30"
                      : step.active
                      ? "bg-[var(--primary)] text-white shadow-lg shadow-[var(--primary)]/25"
                      : "bg-[var(--card)] border-2 border-[var(--border-strong)] text-[var(--fg-muted)]"
                  }`}
                >
                  {step.current && (
                    <motion.span
                      className="absolute inset-0 rounded-full ring-2 ring-current opacity-40"
                      animate={{ scale: [1, 1.25, 1], opacity: [0.4, 0, 0.4] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    />
                  )}
                  <Icon className="h-4 w-4 relative" strokeWidth={2.5} />
                </motion.div>
                <p className={`text-[9px] font-black uppercase tracking-[0.1em] mt-2 text-center whitespace-nowrap ${
                  step.active ? "text-[var(--fg)]" : "text-[var(--fg-muted)]"
                }`}>
                  {step.label}
                </p>
                {step.date && (
                  <p className="text-[8px] font-bold text-[var(--fg-muted)]/70 mt-0.5 tabular-nums">
                    {formatDate(step.date)}
                  </p>
                )}
              </div>
              {i < steps.length - 1 && (
                <div className="flex-1 h-0.5 mt-5 mx-2 rounded-full overflow-hidden bg-[var(--border-strong)]">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: step.active ? "100%" : "0%" }}
                    transition={{ duration: 0.8, delay: 0.3 + i * 0.15, ease: EASE }}
                    className="h-full bg-gradient-to-r from-[var(--primary)] to-emerald-500"
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ============================================================
 * SUB-COMPONENT: SECTION CARD
 * ============================================================ */
function SectionCard({
  icon: Icon, title, subtitle, color, bg, ring, children, delay = 0,
}: {
  icon: any; title: string; subtitle?: string; color: string; bg: string;
  ring: string; children: React.ReactNode; delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay, ease: EASE }}
      className="relative p-6 sm:p-8 rounded-[2rem] border border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-md shadow-xl shadow-black/[0.02] overflow-hidden group"
    >
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.1] to-transparent pointer-events-none" />
      <div className={`absolute -top-20 -right-20 w-48 h-48 rounded-full blur-3xl opacity-40 group-hover:opacity-70 transition-opacity duration-500 pointer-events-none ${bg}`} />

      <div className="relative flex items-center gap-3 mb-6 pb-4 border-b border-[var(--border)]">
        <div className={`p-2.5 rounded-xl ${bg} ${ring} ${color} ring-1 ring-inset shadow-sm group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500`}>
          <Icon className="h-4 w-4" strokeWidth={2.5} />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-bold tracking-tight">{title}</h2>
          {subtitle && (
            <p className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)] mt-1">
              {subtitle}
            </p>
          )}
        </div>
      </div>
      <div className="relative grid sm:grid-cols-2 gap-x-8 gap-y-6">{children}</div>
    </motion.div>
  );
}

/* ============================================================
 * SUB-COMPONENT: FIELD
 * ============================================================ */
function Field({
  label, value, full, mono, copyable, icon: Icon,
}: {
  label: string; value?: string; full?: boolean; mono?: boolean;
  copyable?: boolean; icon?: any;
}) {
  return (
    <div className={full ? "sm:col-span-2 min-w-0" : "min-w-0"}>
      <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[var(--fg-muted)] mb-2 flex items-center gap-1.5">
        {Icon && <Icon className="h-3 w-3" strokeWidth={2.5} />}
        {label}
      </p>
      <div className={`flex items-center gap-2 ${full ? "" : ""}`}>
        <p
          className={`text-sm font-semibold text-[var(--fg)] break-words flex-1 min-w-0 ${
            mono
              ? "font-mono text-xs bg-[var(--bg-soft)]/70 ring-1 ring-inset ring-[var(--border)] px-2.5 py-1.5 rounded-lg inline-block"
              : ""
          }`}
        >
          {value || "—"}
        </p>
        {copyable && value && value !== "—" && <CopyButton value={value} />}
      </div>
    </div>
  );
}

/* ============================================================
 * SUB-COMPONENT: DOCUMENT CARD
 * ============================================================ */
function DocumentCard({
  label, url, icon: Icon, color, bg, ring, onOpen, delay = 0,
}: {
  label: string; url?: string; icon: any; color: string; bg: string;
  ring: string; onOpen: () => void; delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: EASE }}
      className={`group rounded-[1.5rem] border overflow-hidden transition-all duration-500 ${
        url
          ? "border-[var(--border)] bg-[var(--card)]/50 hover:border-[var(--primary)]/40 hover:shadow-xl hover:shadow-black/[0.04] hover:-translate-y-0.5"
          : "border-dashed border-[var(--border)] bg-[var(--card)]/30"
      }`}
    >
      {url ? (
        <>
          <div
            className="relative aspect-[4/3] bg-[var(--bg-soft)] cursor-pointer overflow-hidden"
            onClick={onOpen}
          >
            <img
              src={url}
              alt={label}
              className="w-full h-full object-contain transition-transform duration-[900ms] group-hover:scale-[1.05]"
            />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors duration-500 grid place-items-center">
              <motion.div
                initial={{ opacity: 0, scale: 0.7 }}
                whileHover={{ scale: 1.1 }}
                className="opacity-0 group-hover:opacity-100 transition-all duration-300 p-3 rounded-full bg-white/20 backdrop-blur-xl border border-white/30 shadow-2xl"
              >
                <Maximize2 className="h-5 w-5 text-white" strokeWidth={2.5} />
              </motion.div>
            </div>
            <div className="absolute top-3 left-3">
              <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-[9px] font-black uppercase tracking-[0.1em] backdrop-blur-xl bg-white/15 border border-white/25 text-white`}>
                <CheckCircle className="h-2.5 w-2.5" strokeWidth={3} />
                Uploaded
              </span>
            </div>
          </div>
          <div className="p-3.5 bg-[var(--bg)]/50 border-t border-[var(--border)] flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className={`p-1.5 rounded-lg ${bg} ${ring} ${color} shrink-0 ring-1 ring-inset`}>
                <Icon className="h-3.5 w-3.5" strokeWidth={2.5} />
              </div>
              <p className="text-[11px] font-black uppercase tracking-[0.14em] text-[var(--fg)] truncate">
                {label}
              </p>
            </div>
            <button
              onClick={onOpen}
              className="shrink-0 p-1.5 rounded-lg bg-[var(--primary)]/10 text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white transition-all duration-300 ring-1 ring-inset ring-[var(--primary)]/20 hover:ring-[var(--primary)]"
              title="View fullscreen"
            >
              <Maximize2 className="h-3.5 w-3.5" strokeWidth={2.5} />
            </button>
          </div>
        </>
      ) : (
        <div className="aspect-[4/3] bg-[var(--bg-soft)]/30 grid place-items-center p-4">
          <div className="text-center">
            <div className={`mx-auto w-12 h-12 rounded-xl ${bg} ${ring} ${color} grid place-items-center mb-3 ring-1 ring-inset opacity-60`}>
              <Icon className="h-6 w-6" strokeWidth={2} />
            </div>
            <p className="text-[11px] font-black uppercase tracking-[0.14em] text-[var(--fg-muted)]">
              {label}
            </p>
            <p className="text-[10px] font-medium text-[var(--fg-muted)] mt-1.5 inline-flex items-center gap-1">
              <XCircle className="h-3 w-3" strokeWidth={2.5} />
              Not uploaded
            </p>
          </div>
        </div>
      )}
    </motion.div>
  );
}

/* ============================================================
 * MAIN COMPONENT
 * ============================================================ */
export default function AdmissionDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [data, setData] = useState<Admission | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);

  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [zoom, setZoom] = useState(1);

  const topRef = useRef<HTMLDivElement>(null);

  /* Scroll progress */
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.5 });

  /* ----- Load ----- */
  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setNotFound(false);
    try {
      const res = await api.get<any>(`/api/admissions/${id}`);
      const doc: Admission = res?.data ?? res;
      if (!doc || !doc._id) throw new Error("Invalid response format");
      setData(doc);
    } catch (e: any) {
      toast.error(e?.message || "Failed to load application");
      setData(null);
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { void load(); }, [load]);

  /* ----- Uploaded docs for lightbox ----- */
  const uploadedDocs = useMemo(() => {
    if (!data) return [];
    return [
      { key: "birthCertificateImage", label: "Birth Certificate", url: data.birthCertificateImage },
      { key: "previousSchoolCertificateImage", label: "Previous School Certificate", url: data.previousSchoolCertificateImage },
      { key: "passportPhotosImage", label: "Passport Size Photo", url: data.passportPhotosImage },
      { key: "parentNidImage", label: "Parent's NID Copy", url: data.parentNidImage },
      { key: "profileImage", label: "Profile Picture", url: data.profileImage },
      { key: "fatherImage", label: "Father Image", url: data.fatherImage },
      { key: "motherImage", label: "Mother Image", url: data.motherImage },
    ].filter((d) => !!d.url);
  }, [data]);

  /* ----- Keyboard shortcuts ----- */
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (lightboxIndex !== null) {
        if (e.key === "Escape") setLightboxIndex(null);
        if (e.key === "ArrowRight" && uploadedDocs.length > 0) {
          setLightboxIndex((i) => (i === null ? null : (i + 1) % uploadedDocs.length));
          setZoom(1);
        }
        if (e.key === "ArrowLeft" && uploadedDocs.length > 0) {
          setLightboxIndex((i) => (i === null ? null : (i - 1 + uploadedDocs.length) % uploadedDocs.length));
          setZoom(1);
        }
        if (e.key === "+" || e.key === "=") setZoom((z) => Math.min(3, z + 0.25));
        if (e.key === "-") setZoom((z) => Math.max(0.5, z - 0.25));
        if (e.key === "0") setZoom(1);
      }
      if ((e.ctrlKey || e.metaKey) && e.key === "p" && data) {
        e.preventDefault();
        void handleDownloadPDF();
      }
      if (e.key === "Escape" && deleteModalOpen) setDeleteModalOpen(false);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lightboxIndex, uploadedDocs.length, deleteModalOpen, data]);

  /* ----- Handlers ----- */
  async function updateStatus(status: AdmissionStatus) {
    if (!data) return;
    setBusy(status);
    try {
      await api.patch(`/api/admissions/${data._id}`, { status });
      setData({ ...data, status, updatedAt: new Date().toISOString() });
      toast.success(`Application ${status}`);
    } catch (e: any) {
      toast.error(e?.message || "Failed to update");
    } finally {
      setBusy(null);
    }
  }

  async function updatePayment(paymentStatus: string) {
    if (!data) return; setBusy("payment" as any);
    try { await api.patch(`/api/admissions/${data._id}`, { paymentStatus }); setData({...data,paymentStatus}); toast.success(`Payment marked ${paymentStatus}`); }
    catch(e:any){toast.error(e?.message||"Failed to update payment");} finally{setBusy(null);}
  }
  async function handleDelete() {
    if (!data) return;
    setBusy("delete");
    try {
      await api.delete(`/api/admissions/${data._id}`);
      toast.success("Application deleted");
      router.push("/dashboard/admin/admissions");
    } catch (e: any) {
      toast.error(e?.message || "Failed to delete");
      setBusy(null);
    }
  }

  async function handleDownloadPDF() {
    if (!data) return;
    setBusy("pdf");
    try {
      await generateAdmissionPDF(data);
      toast.success("PDF downloaded");
    } catch (e: any) {
      toast.error(e?.message || "Failed to generate PDF");
    } finally {
      setBusy(null);
    }
  }

  async function handleShare() {
    if (!data) return;
    const url = typeof window !== "undefined" ? window.location.href : "";
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${data.studentName} — Application`,
          text: `Admission application for ${data.studentName} (${data.classApplyingFor})`,
          url,
        });
        return;
      } catch { /* fall through to clipboard */ }
    }
    const ok = await copyToClipboard(url);
    if (ok) toast.success("Link copied to clipboard");
    else toast.error("Failed to copy link");
  }

  function handlePrint() {
    if (typeof window !== "undefined") window.print();
  }

  /* ============================================================
   * LOADING STATE
   * ============================================================ */
  if (loading) {
    return (
      <div ref={topRef} className="relative max-w-5xl mx-auto space-y-6 pb-20 overflow-hidden">
        <div className="absolute inset-0 -z-10 pointer-events-none">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-brand-500/[0.04] rounded-full blur-[120px] animate-pulse" style={{ animationDuration: "6s" }} />
        </div>
        <div className="h-8 w-40 rounded-xl bg-[var(--card)]/60 backdrop-blur-md animate-pulse border border-[var(--border)]" />
        <div className="h-44 rounded-[2.5rem] bg-[var(--card)]/60 backdrop-blur-md animate-pulse border border-[var(--border)]" />
        <div className="h-24 rounded-[1.5rem] bg-[var(--card)]/60 backdrop-blur-md animate-pulse border border-[var(--border)]" />
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="h-40 rounded-[2rem] bg-[var(--card)]/60 backdrop-blur-md animate-pulse border border-[var(--border)]" />
          <div className="h-40 rounded-[2rem] bg-[var(--card)]/60 backdrop-blur-md animate-pulse border border-[var(--border)]" />
        </div>
        <div className="h-72 rounded-[2rem] bg-[var(--card)]/60 backdrop-blur-md animate-pulse border border-[var(--border)]" />
      </div>
    );
  }

  /* ============================================================
   * NOT FOUND STATE
   * ============================================================ */
  if (notFound || !data) {
    return (
      <div className="relative max-w-3xl mx-auto py-24 text-center overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-amber-500/[0.05] rounded-full blur-[100px] pointer-events-none" />
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="relative">
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            className="w-20 h-20 rounded-2xl bg-amber-500/10 ring-1 ring-amber-500/20 grid place-items-center mx-auto mb-6"
          >
            <AlertTriangle className="h-10 w-10 text-amber-500" strokeWidth={2.5} />
          </motion.div>
          <h2 className="text-3xl font-black tracking-tight mb-3">Application not found</h2>
          <p className="text-sm font-medium text-[var(--fg-muted)] mb-8 max-w-sm mx-auto">
            This application may have been deleted or the link is invalid.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link href="/dashboard/admin/admissions">
              <Button variant="outline" className="h-11 px-6 rounded-xl font-bold hover:bg-[var(--bg-soft)]">
                <ArrowLeft className="h-4 w-4 mr-2" strokeWidth={2.5} /> Back to Admissions
              </Button>
            </Link>
            <Button variant="outline" onClick={() => load()} className="h-11 px-6 rounded-xl font-bold hover:bg-[var(--bg-soft)]">
              <RefreshCw className="h-4 w-4 mr-2" strokeWidth={2.5} /> Retry
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  /* ============================================================
   * MAIN RENDER
   * ============================================================ */
  const initials = data.studentName?.charAt(0).toUpperCase() || "?";
  const age = calcAge(data.birthDate);
  const ss = STATUS_STYLES[data.status];
  const isBusy = busy !== null;

  const documentCards = [
    { key: "birthCertificateImage", label: "Birth Certificate", icon: FileText, color: "text-blue-500", bg: "bg-blue-500/10", ring: "ring-blue-500/20", url: data.birthCertificateImage },
    { key: "previousSchoolCertificateImage", label: "Previous School Certificate", icon: GraduationCap, color: "text-purple-500", bg: "bg-purple-500/10", ring: "ring-purple-500/20", url: data.previousSchoolCertificateImage },
    { key: "passportPhotosImage", label: "Passport Size Photo", icon: ImageIcon, color: "text-amber-500", bg: "bg-amber-500/10", ring: "ring-amber-500/20", url: data.passportPhotosImage },
    { key: "parentNidImage", label: "Parent's NID Copy", icon: CreditCard, color: "text-emerald-500", bg: "bg-emerald-500/10", ring: "ring-emerald-500/20", url: data.parentNidImage },
  ];

  return (
    <>
      {/* Scroll progress bar */}
      <motion.div
        style={{ scaleX: smoothProgress }}
        className="fixed top-0 left-0 right-0 h-[3px] origin-left z-[60] bg-gradient-to-r from-[var(--primary)] via-emerald-500 to-amber-500"
      />

      <div ref={topRef} className="relative max-w-5xl mx-auto space-y-6 pb-24 overflow-hidden">

        {/* ============ AMBIENT BACKGROUND ============ */}
        <div className="absolute inset-0 -z-10 pointer-events-none overflow-hidden">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-brand-500/[0.04] rounded-full blur-[120px] animate-pulse" style={{ animationDuration: "7s" }} />
          <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-emerald-500/[0.03] rounded-full blur-[120px] animate-pulse" style={{ animationDuration: "9s", animationDelay: "1s" }} />
        </div>

        {/* ============ BREADCRUMB ============ */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-2 flex-wrap">
          <Link
            href="/dashboard/admin/admissions"
            className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] font-black text-[var(--fg-muted)] hover:text-[var(--primary)] bg-[var(--card)]/70 backdrop-blur-md border border-[var(--border)] ring-1 ring-inset ring-white/[0.04] px-4 py-2 rounded-full transition-all duration-300 group hover:-translate-x-0.5 hover:border-[var(--primary)]/30"
          >
            <ArrowLeft className="h-3.5 w-3.5 group-hover:-translate-x-0.5 transition-transform duration-300" strokeWidth={2.5} />
            Back to Admissions
          </Link>
          <span className="text-[var(--fg-muted)]/40 text-xs hidden sm:inline">·</span>
          <span className="text-[10px] uppercase tracking-[0.18em] font-black text-[var(--fg-muted)]/70 hidden sm:inline-flex items-center gap-1.5">
            <Hash className="h-3 w-3" strokeWidth={2.5} />
            {data._id.slice(-8)}
          </span>
        </motion.div>

        {/* ============ HERO ============ */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE }}
          className="relative overflow-hidden rounded-[2.5rem] border border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-xl p-6 sm:p-8 shadow-2xl shadow-black/[0.04]"
        >
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-500/40 to-transparent pointer-events-none" />
          <div className="absolute -top-24 -right-24 w-72 h-72 bg-emerald-500/[0.08] rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-brand-500/[0.06] rounded-full blur-3xl pointer-events-none" />

          <Sparkles className="absolute top-8 right-32 h-4 w-4 text-emerald-500/40 animate-pulse" />
          <Star className="absolute bottom-8 right-20 h-3 w-3 text-amber-500/30 animate-pulse" style={{ animationDelay: "1.2s" }} />

          <div className="relative flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="flex items-center gap-5 min-w-0 flex-1">
              <div className="relative shrink-0">
                <motion.div
                  animate={{ scale: [1, 1.05, 1], opacity: [0.4, 0.7, 0.4] }}
                  transition={{ duration: 3, repeat: Infinity }}
                  className={`absolute inset-0 -m-2 rounded-3xl blur-xl bg-gradient-to-br ${ss.gradient} opacity-60`}
                />
                <div className={`relative w-20 h-20 sm:w-24 sm:h-24 rounded-3xl grid place-items-center text-3xl sm:text-4xl font-black text-white shadow-2xl border border-white/20 ring-1 ring-inset ring-white/20 bg-gradient-to-br ${ss.gradient}`}>
                  <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-white/[0.25] via-transparent to-transparent pointer-events-none" />
                  <span className="relative drop-shadow-md">{initials}</span>
                </div>
                <div className={`absolute -bottom-1 -right-1 w-8 h-8 rounded-full ${ss.solid} grid place-items-center text-white shadow-lg ring-4 ring-[var(--card)]`}>
                  {data.status === "approved" ? <CheckCircle className="h-4 w-4" strokeWidth={3} />
                    : data.status === "rejected" ? <XCircle className="h-4 w-4" strokeWidth={3} />
                    : <Clock className="h-4 w-4" strokeWidth={3} />}
                </div>
              </div>

              <div className="min-w-0 flex-1">
                <h1 className="text-2xl sm:text-4xl font-black tracking-tight truncate">
                  {data.studentName}
                </h1>
                <p className="text-[11px] font-black uppercase tracking-[0.16em] text-emerald-600 dark:text-emerald-400 mt-2 inline-flex items-center gap-2">
                  <GraduationCap className="h-3.5 w-3.5" strokeWidth={2.5} />
                  Applying for {data.classApplyingFor || "N/A"}
                </p>
                <div className="flex flex-wrap items-center gap-2 mt-3">
                  {age !== null && (
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.14em] px-2.5 py-1 rounded-md bg-blue-500/10 text-blue-600 dark:text-blue-400 ring-1 ring-inset ring-blue-500/20">
                      <Cake className="h-3 w-3" strokeWidth={2.5} />
                      {age} yrs
                    </span>
                  )}
                  {data.bloodGroup && (
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.14em] px-2.5 py-1 rounded-md bg-red-500/10 text-red-600 dark:text-red-400 ring-1 ring-inset ring-red-500/20">
                      <Droplet className="h-3 w-3" strokeWidth={2.5} />
                      {data.bloodGroup}
                    </span>
                  )}
                  {data.previousClass && (
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.14em] px-2.5 py-1 rounded-md bg-purple-500/10 text-purple-600 dark:text-purple-400 ring-1 ring-inset ring-purple-500/20">
                      <School className="h-3 w-3" strokeWidth={2.5} />
                      Prev: {data.previousClass}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-col items-end gap-3 shrink-0">
              <StatusBadge status={data.status} size="lg" />
              <div className="text-right">
                <p className="text-[9px] font-black uppercase tracking-[0.14em] text-[var(--fg-muted)]">Submitted</p>
                <p className="text-xs font-bold text-[var(--fg)] tabular-nums">{formatDate(data.createdAt, true)}</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* ============ STATUS TIMELINE ============ */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.05, ease: EASE }}
        >
          <StatusTimeline status={data.status} createdAt={data.createdAt} updatedAt={data.updatedAt} />
        </motion.div>

        {/* ============ ACTION BAR (sticky) ============ */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1, ease: EASE }}
          className="sticky top-3 z-30 flex flex-wrap gap-2 p-2 rounded-2xl border border-[var(--border)] bg-[var(--card)]/85 backdrop-blur-2xl shadow-xl shadow-black/[0.06] ring-1 ring-inset ring-white/[0.04]"
        >
          <Button
            className="flex-1 min-w-[110px] h-11 rounded-xl text-purple-600 bg-purple-500/[0.04] border-purple-500/20 hover:bg-purple-500/10 hover:border-purple-500/40 hover:-translate-y-0.5 transition-all duration-300 font-bold ring-1 ring-inset ring-white/[0.04]"
            variant="outline"
            onClick={handleDownloadPDF}
            disabled={isBusy && busy !== "pdf"}
          >
            {busy === "pdf" ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Download className="h-4 w-4 mr-2" strokeWidth={2.5} />}
            PDF
          </Button>
          <Button
            className="flex-1 min-w-[110px] h-11 rounded-xl text-emerald-600 bg-emerald-500/[0.04] border-emerald-500/20 hover:bg-emerald-500/10 hover:border-emerald-500/40 hover:-translate-y-0.5 transition-all duration-300 font-bold ring-1 ring-inset ring-white/[0.04] disabled:opacity-40"
            variant="outline"
            onClick={() => updateStatus("approved")}
            disabled={isBusy || data.status === "approved"}
          >
            {busy === "approved" ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Check className="h-4 w-4 mr-2" strokeWidth={2.5} />}
            Approve
          </Button>
          <Button
            className="flex-1 min-w-[110px] h-11 rounded-xl text-red-600 bg-red-500/[0.04] border-red-500/20 hover:bg-red-500/10 hover:border-red-500/40 hover:-translate-y-0.5 transition-all duration-300 font-bold ring-1 ring-inset ring-white/[0.04] disabled:opacity-40"
            variant="outline"
            onClick={() => updateStatus("rejected")}
            disabled={isBusy || data.status === "rejected"}
          >
            {busy === "rejected" ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Ban className="h-4 w-4 mr-2" strokeWidth={2.5} />}
            Reject
          </Button>
          <div className="flex-1 min-w-[110px] flex gap-2">
            <Button
              className="flex-1 h-11 rounded-xl text-[var(--fg-muted)] bg-[var(--bg-soft)]/60 border-[var(--border)] hover:text-[var(--primary)] hover:border-[var(--primary)]/40 hover:-translate-y-0.5 transition-all duration-300 font-bold ring-1 ring-inset ring-white/[0.04]"
              variant="outline"
              onClick={handleShare}
              title="Share application"
            >
              <Share2 className="h-4 w-4" strokeWidth={2.5} />
            </Button>
            <Button
              className="flex-1 h-11 rounded-xl text-[var(--fg-muted)] bg-[var(--bg-soft)]/60 border-[var(--border)] hover:text-[var(--primary)] hover:border-[var(--primary)]/40 hover:-translate-y-0.5 transition-all duration-300 font-bold ring-1 ring-inset ring-white/[0.04]"
              variant="outline"
              onClick={handlePrint}
              title="Print application"
            >
              <Printer className="h-4 w-4" strokeWidth={2.5} />
            </Button>
          </div>
          {data.paymentStatus !== "paid" && <Button className="flex-1 min-w-[110px] h-11 rounded-xl bg-amber-500 text-white font-bold" onClick={()=>updatePayment("paid")} disabled={isBusy}>Mark Paid</Button>}{data.paymentStatus !== "waived" && <Button variant="outline" className="flex-1 min-w-[110px] h-11 rounded-xl font-bold" onClick={()=>updatePayment("waived")} disabled={isBusy}>Waive Fee</Button>}
          <Button
            className="flex-1 min-w-[110px] h-11 rounded-xl text-rose-600 bg-rose-500/[0.04] border-rose-500/20 hover:bg-rose-500/10 hover:border-rose-500/40 hover:-translate-y-0.5 transition-all duration-300 font-bold ring-1 ring-inset ring-white/[0.04]"
            variant="outline"
            onClick={() => setDeleteModalOpen(true)}
            disabled={isBusy}
          >
            {busy === "delete" ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Trash2 className="h-4 w-4 mr-2" strokeWidth={2.5} />}
            Delete
          </Button>
        </motion.div>

        {/* ============ SECTIONS ============ */}
        <div className="space-y-5">
          <SectionCard icon={User} title="Student Information" color="text-blue-500" bg="bg-blue-500/10" ring="ring-blue-500/20" delay={0.05}>
            <Field label="Full Name" value={data.studentName} full icon={User} copyable />
            <Field label="Date of Birth" value={formatDate(data.birthDate)} icon={Calendar} />
            <Field label="Blood Group" value={data.bloodGroup || "—"} icon={Droplet} /><Field label="Gender" value={data.gender || "—"} icon={User} /><Field label="Religion" value={data.religion || "—"} icon={ShieldCheck} /><Field label="Nationality" value={data.nationality || "—"} icon={MapPin} /><Field label="Birth Certificate No." value={data.birthCertificateNumber || "—"} icon={FileText} copyable />
            {age !== null && <Field label="Age" value={`${age} years`} icon={Cake} />}
          </SectionCard>

          <SectionCard icon={Users} title="Parent / Guardian" color="text-purple-500" bg="bg-purple-500/10" ring="ring-purple-500/20" delay={0.1}>
            <Field label="Father's Name" value={data.fatherName} icon={UserCheck} copyable />
            <Field label="Mother's Name" value={data.motherName} icon={UserCheck} copyable />
            <Field label="Guardian" value={data.guardianName || "—"} icon={Users} />
            <Field label="Guardian Phone" value={data.guardianPhone || "—"} icon={Phone} copyable /><Field label="Father Mobile / NID" value={`${data.fatherPhone||"—"} / ${data.fatherNid||"—"}`} icon={Phone} /><Field label="Mother Mobile / NID" value={`${data.motherPhone||"—"} / ${data.motherNid||"—"}`} icon={Phone} /><Field label="Guardian Type / Relation" value={`${data.guardianType||"—"} / ${data.guardianRelation||"—"}`} icon={Users} /><Field label="Father Occupation" value={data.fatherOccupation||"—"} icon={UserCheck} /><Field label="Guardian Yearly Income" value={data.guardianYearlyIncome!==undefined?`${data.guardianYearlyIncome} BDT`:"—"} icon={CreditCard} /><Field label="Land / Category / Quota" value={`${data.parentLandAmount??"—"} shotok / ${data.studentCategory||"—"} / ${data.quota||"—"}`} icon={ShieldCheck} />
          </SectionCard>

          <SectionCard icon={School} title="Academic Information" color="text-amber-500" bg="bg-amber-500/10" ring="ring-amber-500/20" delay={0.15}>
            <Field label="Applying For" value={data.classApplyingFor} icon={GraduationCap} />
            <Field label="Previous Class Passed" value={data.previousClass || "—"} icon={School} />
            <Field label="Shift" value={data.shift || "—"} icon={Clock} />
            <Field label="Session" value={data.session || "—"} icon={Calendar} />
            <Field label="Department" value={data.department || "—"} icon={School} /><Field label="Medium / Level" value={`${data.medium||"Bangla"} / ${data.level||"—"}`} icon={School} />
            <Field label="Tracking ID" value={data.trackingId || "—"} icon={FileText} copyable />
            <Field label="Payment" value={`${data.paymentStatus || "unpaid"} · ${data.applicationFee ?? 150} BDT`} icon={CreditCard} />
          </SectionCard>

          <SectionCard icon={MapPin} title="Contact & Address" color="text-emerald-500" bg="bg-emerald-500/10" ring="ring-emerald-500/20" delay={0.2}>
            <Field label="Phone" value={data.phone} icon={Phone} copyable />
            <Field label="Email" value={data.email || "—"} icon={Mail} copyable />
            <Field label="Present Address" value={[data.presentAddress||data.currentAddress,data.presentPostOffice,data.presentUpazila,data.presentDistrict,data.presentDivision].filter(Boolean).join(", ")||"—"} full icon={MapPin} />
            <Field label="Permanent Address" value={[data.permanentAddressDetail||data.permanentAddress,data.permanentPostOffice,data.permanentUpazila,data.permanentDistrict,data.permanentDivision].filter(Boolean).join(", ")||"—"} full icon={Home} />
          </SectionCard>

          {/* ============ DOCUMENTS ============ */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.25, ease: EASE }}
            className="relative p-6 sm:p-8 rounded-[2rem] border border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-md shadow-xl shadow-black/[0.02] overflow-hidden"
          >
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-rose-500/40 to-transparent pointer-events-none" />

            <div className="relative flex items-center gap-3 mb-6 pb-4 border-b border-[var(--border)]">
              <div className="p-2.5 rounded-xl bg-rose-500/10 ring-1 ring-rose-500/20 text-rose-500">
                <ShieldCheck className="h-4 w-4" strokeWidth={2.5} />
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-lg font-bold tracking-tight">Uploaded Documents</h2>
                <p className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)] mt-1">
                  Click any document to view in full screen
                </p>
              </div>
              <CompletenessRing uploaded={uploadedDocs.length} total={documentCards.length} />
            </div>

            <div className="grid sm:grid-cols-2 gap-5">
              {documentCards.map((docItem, i) => {
                const uploadedIndex = docItem.url ? uploadedDocs.findIndex((d) => d.key === docItem.key) : -1;
                return (
                  <DocumentCard
                    key={docItem.key}
                    label={docItem.label}
                    url={docItem.url}
                    icon={docItem.icon}
                    color={docItem.color}
                    bg={docItem.bg}
                    ring={docItem.ring}
                    delay={0.3 + i * 0.05}
                    onOpen={() => {
                      setLightboxIndex(uploadedIndex >= 0 ? uploadedIndex : 0);
                      setZoom(1);
                    }}
                  />
                );
              })}
            </div>
          </motion.div>

          {/* ============ METADATA ============ */}
          <SectionCard icon={ShieldCheck} title="Application Metadata" color="text-slate-500" bg="bg-slate-500/10" ring="ring-slate-500/20" delay={0.3}>
            <Field label="Application ID" value={data._id} mono icon={Fingerprint} copyable full />
            <Field label="Current Status" value={data.status.toUpperCase()} icon={BadgeCheck} />
            <Field label="Submitted" value={formatDate(data.createdAt, true)} icon={Clock} />
            <Field label="Last Updated" value={formatDate(data.updatedAt, true)} icon={RefreshCw} full />
          </SectionCard>

          {/* ============ FOOTER ACTIONS ============ */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.35, ease: EASE }}
            className="flex items-center justify-center gap-3 pt-4 flex-wrap"
          >
            <Link href="/dashboard/admin/admissions">
              <Button variant="outline" className="h-11 px-6 rounded-xl font-bold hover:-translate-y-0.5 transition-all">
                <ArrowLeft className="h-4 w-4 mr-2" strokeWidth={2.5} /> Back to List
              </Button>
            </Link>
            <Button
              variant="outline"
              onClick={() => load()}
              disabled={loading}
              className="h-11 px-6 rounded-xl font-bold hover:-translate-y-0.5 transition-all"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} strokeWidth={2.5} /> Reload
            </Button>
          </motion.div>
        </div>
      </div>

      {/* ============================================================
       * DELETE CONFIRMATION MODAL
       * ============================================================ */}
      <AnimatePresence>
        {deleteModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] bg-black/70 backdrop-blur-md grid place-items-center p-4"
            onClick={() => !busy && setDeleteModalOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.92, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.92, y: 20, opacity: 0 }}
              transition={{ type: "spring", stiffness: 320, damping: 28 }}
              className="relative w-full max-w-md rounded-[2rem] border border-[var(--border-strong)] bg-[var(--card)] shadow-2xl shadow-black/40 overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-red-500/60 to-transparent pointer-events-none" />
              <div className="absolute -top-16 -right-16 w-40 h-40 bg-red-500/10 rounded-full blur-3xl pointer-events-none" />

              <div className="relative p-6">
                <div className="flex items-start gap-4 mb-5">
                  <motion.div
                    animate={{ rotate: [0, -8, 8, -8, 0] }}
                    transition={{ duration: 0.6, repeat: Infinity, repeatDelay: 3 }}
                    className="p-3 rounded-2xl bg-red-500/10 ring-1 ring-inset ring-red-500/20 shrink-0"
                  >
                    <AlertTriangle className="h-6 w-6 text-red-500" strokeWidth={2.5} />
                  </motion.div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-bold tracking-tight mb-1">Delete Application</h3>
                    <p className="text-sm text-[var(--fg-muted)] font-medium leading-relaxed">
                      This action cannot be undone. All uploaded documents will also be permanently removed.
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[var(--bg-soft)]/70 border border-[var(--border)] mb-5">
                  <p className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)] mb-1">
                    Student
                  </p>
                  <p className="text-sm font-bold text-[var(--fg)] truncate">{data.studentName}</p>
                  <div className="mt-2 flex items-center gap-2 flex-wrap">
                    <StatusBadge status={data.status} size="sm" />
                    <span className="text-[10px] font-black uppercase tracking-[0.14em] text-[var(--fg-muted)] bg-[var(--card)] px-2 py-0.5 rounded-md border border-[var(--border)]">
                      {data.classApplyingFor}
                    </span>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    onClick={() => setDeleteModalOpen(false)}
                    disabled={busy === "delete"}
                    className="flex-1 h-12 rounded-xl font-bold"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleDelete}
                    disabled={busy === "delete"}
                    className="flex-1 h-12 rounded-xl bg-red-500 hover:bg-red-600 text-white font-bold shadow-lg shadow-red-500/25 transition-all hover:scale-[1.02]"
                  >
                    {busy === "delete" ? (
                      <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Deleting…</>
                    ) : (
                      <><Trash2 className="h-4 w-4 mr-2" strokeWidth={2.5} /> Delete</>
                    )}
                  </Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ============================================================
       * LIGHTBOX
       * ============================================================ */}
      <AnimatePresence>
        {lightboxIndex !== null && uploadedDocs[lightboxIndex] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-2xl flex items-center justify-center"
            onClick={() => { setLightboxIndex(null); setZoom(1); }}
          >
            {/* Top bar */}
            <div className="absolute top-0 left-0 right-0 z-30 p-4 sm:p-6 flex items-center justify-between gap-3 bg-gradient-to-b from-black/80 to-transparent">
              <div className="flex items-center gap-3 text-white min-w-0">
                <span className="text-[11px] font-black uppercase tracking-[0.16em] text-white/70 tabular-nums">
                  {lightboxIndex + 1} / {uploadedDocs.length}
                </span>
                <span className="w-px h-4 bg-white/20" />
                <span className="text-sm font-bold truncate">{uploadedDocs[lightboxIndex].label}</span>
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
                <a
                  href={uploadedDocs[lightboxIndex].url}
                  download
                  onClick={(e) => e.stopPropagation()}
                  className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all border border-white/15"
                  title="Download"
                >
                  <Download className="h-4 w-4" strokeWidth={2.5} />
                </a>
                <button
                  onClick={(e) => { e.stopPropagation(); setLightboxIndex(null); setZoom(1); }}
                  className="p-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white transition-all border border-white/20 hover:scale-110"
                  title="Close (ESC)"
                >
                  <X className="h-5 w-5" strokeWidth={2.5} />
                </button>
              </div>
            </div>

            {/* Nav arrows */}
            {uploadedDocs.length > 1 && (
              <>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIndex((i) => i === null ? null : (i - 1 + uploadedDocs.length) % uploadedDocs.length);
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
                    setLightboxIndex((i) => i === null ? null : (i + 1) % uploadedDocs.length);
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
              key={uploadedDocs[lightboxIndex].url}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: zoom, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ duration: 0.3, ease: EASE }}
              src={uploadedDocs[lightboxIndex].url}
              alt={uploadedDocs[lightboxIndex].label}
              className="max-w-[90vw] max-h-[80vh] object-contain select-none rounded-2xl shadow-2xl shadow-black/50 cursor-zoom-in"
              onClick={(e) => e.stopPropagation()}
              draggable={false}
            />

            {/* Bottom hints */}
            <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6 bg-gradient-to-t from-black/90 to-transparent pointer-events-none">
              <div className="flex items-center justify-center gap-3 text-[10px] font-bold text-white/70 flex-wrap">
                <kbd className="px-2 py-1 rounded-md border border-white/20 bg-white/10 font-mono">ESC</kbd>
                <span>close</span>
                {uploadedDocs.length > 1 && (
                  <>
                    <kbd className="px-2 py-1 rounded-md border border-white/20 bg-white/10 font-mono">←</kbd>
                    <kbd className="px-2 py-1 rounded-md border border-white/20 bg-white/10 font-mono">→</kbd>
                    <span>navigate</span>
                  </>
                )}
                <kbd className="px-2 py-1 rounded-md border border-white/20 bg-white/10 font-mono">+</kbd>
                <kbd className="px-2 py-1 rounded-md border border-white/20 bg-white/10 font-mono">−</kbd>
                <span>zoom</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
