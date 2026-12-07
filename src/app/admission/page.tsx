"use client";

/* Aurum Prime X page layer — premium navy, emerald, gold and cream design. */

import { useState, useRef, useEffect, useMemo, useCallback } from "react";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import {
  User,
  Users,
  Calendar,
  Droplet,
  School,
  MapPin,
  Phone,
  Mail,
  ArrowRight,
  CheckCircle2,
  FileText,
  Home,
  GraduationCap,
  ShieldCheck,
  Upload,
  X,
  Image as ImageIcon,
  CreditCard,
  Loader2,
  Sparkles,
  Clock,
  Printer,
  ChevronDown,
  HelpCircle,
  Save,
  AlertCircle,
  ZoomIn,
  Trophy,
  Info,
  Lock,
  Accessibility,
  Landmark,
  Users2,
} from "lucide-react";

/* ============================================================
 * Constants
 * ============================================================ */

const SCHOOL = {
  name: "Netrokona Collectorate School",
  shortName: "NCS",
  established: 2016,
  eiin: "138346",
  phone: "+880 1793-716822",
  email: "netrakonacollectorate2016@gmail.com",
  address: "Old Collectorate Premises, Moktarpur, Netrokona Sadar (Ward 07)",
  division: "Mymensingh Division, Bangladesh",
};

const ADMISSION_YEAR = 2027;
const STORAGE_KEY = "ncs_admission_draft_v2";

/* --- UPDATED: secondary school (Class 6–10) --- */
const CLASSES = [
  "Class VI",
  "Class VII",
  "Class VIII",
  "Class IX",
  "Class X",
];

const PREVIOUS_CLASSES = [
  "Class V",
  "Class VI",
  "Class VII",
  "Class VIII",
  "Class IX",
];

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const INITIAL_FORM = {
  studentName: "",
  fatherName: "",
  motherName: "",
  birthDate: "",
  bloodGroup: "",
  classApplyingFor: "",
  previousClass: "",
  phone: "",
  email: "",
  currentAddress: "",
  permanentAddress: "",
  shift: "Day",
  session: String(ADMISSION_YEAR),
  department: "",
  guardianName: "",
  guardianPhone: "",
  agreedToTerms: false,
};

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const EASE = [0.22, 1, 0.36, 1] as const;

/* ============================================================
 * Document config
 * ============================================================ */

type DocumentKey =
  | "birthCertificate"
  | "previousSchoolCertificate"
  | "passportPhotos"
  | "parentNid";

type Documents = Record<DocumentKey, string>;

const INITIAL_DOCUMENTS: Documents = {
  birthCertificate: "",
  previousSchoolCertificate: "",
  passportPhotos: "",
  parentNid: "",
};

const INITIAL_UPLOADING: Record<DocumentKey, boolean> = {
  birthCertificate: false,
  previousSchoolCertificate: false,
  passportPhotos: false,
  parentNid: false,
};

const DOCUMENT_FIELDS: {
  key: DocumentKey;
  label: string;
  description: string;
  icon: any;
  color: string;
  bg: string;
  ring: string;
}[] = [
  {
    key: "birthCertificate",
    label: "Birth Certificate",
    description: "Clear photo or scan of the student's birth certificate",
    icon: FileText,
    color: "text-blue-500",
    bg: "bg-blue-500/10",
    ring: "ring-blue-500/20",
  },
  {
    key: "previousSchoolCertificate",
    label: "Previous School Certificate",
    description: "Transfer certificate or last school report card",
    icon: GraduationCap,
    color: "text-purple-500",
    bg: "bg-purple-500/10",
    ring: "ring-purple-500/20",
  },
  {
    key: "passportPhotos",
    label: "Passport Size Photos",
    description: "Recent photo with white background",
    icon: ImageIcon,
    color: "text-amber-500",
    bg: "bg-amber-500/10",
    ring: "ring-amber-500/20",
  },
  {
    key: "parentNid",
    label: "Parent's NID Copy",
    description: "Father's or mother's national ID card",
    icon: CreditCard,
    color: "text-emerald-500",
    bg: "bg-emerald-500/10",
    ring: "ring-emerald-500/20",
  },
];

/* ============================================================
 * Validation helpers
 * ============================================================ */

function isValidPhone(v: string) {
  return /^(?:\+?88)?01[3-9]\d{8}$/.test(v.replace(/[\s-]/g, ""));
}

function isValidEmail(v: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
}

/* --- UPDATED: secondary school age range (10–18) --- */
function isValidSchoolAge(dateStr: string) {
  if (!dateStr) return false;
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return false;
  const now = new Date();
  const age = (now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24 * 365.25);
  return age >= 10 && age <= 18;
}

/* ============================================================
 * SectionHeader
 * ============================================================ */

function SectionHeader({
  icon: Icon,
  title,
  subtitle,
  color,
  bg,
  ring,
  complete,
  step,
}: {
  icon: any;
  title: string;
  subtitle?: string;
  color: string;
  bg: string;
  ring: string;
  complete?: boolean;
  step?: number;
}) {
  return (
    <div className="flex items-start sm:items-center gap-3 sm:gap-4 mb-6 sm:mb-7 pb-4 border-b border-[var(--border)] relative">
      <div
        className={`relative w-10 h-10 sm:w-12 sm:h-12 rounded-2xl ${bg} ring-1 ${ring} grid place-items-center shrink-0 ${color} mt-0.5 sm:mt-0`}
      >
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/[0.08] to-transparent pointer-events-none" />
        <Icon className="h-4 w-4 sm:h-5 sm:w-5 relative" strokeWidth={2.5} />
        {complete && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 500, damping: 20 }}
            className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-emerald-500 text-white grid place-items-center shadow-md shadow-emerald-500/30 ring-2 ring-[var(--card)]"
          >
            <CheckCircle2 className="h-3 w-3" strokeWidth={3} />
          </motion.span>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          {step !== undefined && (
            <span className="text-[10px] font-black tracking-wider text-[var(--fg-muted)] uppercase">
              Step {step}
            </span>
          )}
        </div>
        <h3 className="text-lg sm:text-xl font-bold text-[var(--fg)] tracking-tight leading-tight">
          {title}
        </h3>
        {subtitle && (
          <p className="text-[11px] sm:text-xs text-[var(--fg-muted)] mt-1 font-medium leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}

/* ============================================================
 * FieldError
 * ============================================================ */

function FieldError({ message }: { message?: string | false }) {
  return (
    <AnimatePresence>
      {message && (
        <motion.p
          initial={{ opacity: 0, height: 0, y: -4 }}
          animate={{ opacity: 1, height: "auto", y: 0 }}
          exit={{ opacity: 0, height: 0, y: -4 }}
          transition={{ duration: 0.2 }}
          className="flex items-center gap-1.5 text-[11px] font-semibold text-red-500 overflow-hidden"
        >
          <AlertCircle className="h-3 w-3 shrink-0" strokeWidth={2.5} />
          {message}
        </motion.p>
      )}
    </AnimatePresence>
  );
}

/* ============================================================
 * Progress ring
 * ============================================================ */

function ProgressRing({
  value,
  size = 60,
}: {
  value: number;
  size?: number;
}) {
  const r = (size - 8) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (value / 100) * c;
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        className="-rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={6}
          className="stroke-[var(--border)]"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={6}
          strokeLinecap="round"
          stroke="url(#progressGradient)"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.7, ease: EASE }}
        />
        <defs>
          <linearGradient
            id="progressGradient"
            x1="0"
            y1="0"
            x2="1"
            y2="1"
          >
            <stop offset="0%" stopColor="#0E7C5A" />
            <stop offset="100%" stopColor="#C9A227" />
          </linearGradient>
        </defs>
      </svg>
      <span className="absolute inset-0 grid place-items-center text-xs font-black text-[var(--fg)] tabular-nums">
        {value}%
      </span>
    </div>
  );
}

/* ============================================================
 * DocumentUploader (with drag & drop)
 * ============================================================ */

function DocumentUploader({
  field,
  url,
  uploading,
  onUpload,
  onRemove,
  onPreview,
  requiredError,
}: {
  field: (typeof DOCUMENT_FIELDS)[number];
  url: string;
  uploading: boolean;
  onUpload: (key: DocumentKey, file: File) => void;
  onRemove: (key: DocumentKey) => void;
  onPreview: (url: string) => void;
  requiredError?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const Icon = field.icon;

  const handleFiles = (files: FileList | null) => {
    const f = files?.[0];
    if (f) onUpload(field.key, f);
  };

  return (
    <div
      className={`relative w-full p-3 sm:p-4 rounded-xl sm:rounded-2xl border transition-all duration-500 group ${
        url
          ? "border-emerald-500/30 bg-emerald-500/[0.04] shadow-lg shadow-emerald-500/[0.06]"
          : dragOver
          ? "border-brand-500 bg-brand-500/[0.06] ring-2 ring-brand-500/30"
          : requiredError
          ? "border-red-500/40 bg-red-500/[0.03]"
          : "border-dashed border-[var(--border)] bg-[var(--bg-soft)]/60 hover:border-brand-500/40 hover:bg-[var(--bg-soft)] hover:shadow-lg hover:shadow-brand-500/[0.04]"
      }`}
      onDragOver={(e) => {
        e.preventDefault();
        if (!uploading && !url) setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        if (!uploading && !url) handleFiles(e.dataTransfer.files);
      }}
    >
      {!url && (
        <div className="absolute -inset-1 rounded-xl sm:rounded-2xl bg-gradient-to-br from-brand-500/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 blur-md transition-opacity duration-500 -z-10 pointer-events-none" />
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = "";
        }}
        disabled={uploading}
      />

      {url ? (
        <div className="space-y-2 sm:space-y-3">
          <div className="relative w-full aspect-[4/3] rounded-lg sm:rounded-xl overflow-hidden bg-[var(--bg)] border border-[var(--border)] group/img">
            <img
              src={url}
              alt={field.label}
              className="w-full h-full object-contain transition-transform duration-700 group-hover/img:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 group-hover/img:opacity-100 transition-opacity duration-500" />

            <button
              type="button"
              onClick={() => onPreview(url)}
              className="absolute top-1.5 left-1.5 sm:top-2 sm:left-2 p-1.5 sm:p-2 rounded-md sm:rounded-lg bg-black/70 backdrop-blur-sm text-white hover:bg-black/85 transition-all duration-300 shadow-lg ring-1 ring-white/20 hover:scale-110 opacity-0 group-hover/img:opacity-100"
              aria-label="Preview document"
            >
              <ZoomIn className="h-3 w-3 sm:h-3.5 sm:w-3.5" strokeWidth={2.5} />
            </button>

            <button
              type="button"
              onClick={() => onRemove(field.key)}
              className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 p-1.5 sm:p-2 rounded-md sm:rounded-lg bg-red-500/90 backdrop-blur-sm text-white hover:bg-red-600 transition-all duration-300 shadow-lg shadow-red-500/30 ring-1 ring-white/20 hover:scale-110"
              disabled={uploading}
              aria-label="Remove document"
            >
              <X className="h-3 w-3 sm:h-3.5 sm:w-3.5" strokeWidth={2.5} />
            </button>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2">
            <p className="text-xs sm:text-sm font-bold truncate flex-1 tracking-tight">
              {field.label}
            </p>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 sm:py-1 rounded-md sm:rounded-lg bg-emerald-500/10 text-emerald-600 text-[9px] sm:text-[10px] font-black uppercase tracking-wider ring-1 ring-emerald-500/20 whitespace-nowrap w-fit">
              <CheckCircle2 className="h-2.5 w-2.5 sm:h-3 sm:w-3" strokeWidth={3} />{" "}
              Uploaded
            </span>
          </div>
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-3 w-full">
          <div
            className={`relative p-2 sm:p-3 rounded-lg sm:rounded-xl border border-[var(--border)] shrink-0 transition-all duration-300 self-start sm:self-auto ${
              uploading
                ? "bg-emerald-500/10 ring-1 ring-emerald-500/20"
                : `${field.bg} ring-1 ${field.ring}`
            }`}
          >
            {uploading ? (
              <Loader2
                className={`h-4 w-4 sm:h-5 sm:w-5 animate-spin ${field.color}`}
                strokeWidth={2.5}
              />
            ) : (
              <Icon
                className={`h-4 w-4 sm:h-5 sm:w-5 ${field.color}`}
                strokeWidth={2.5}
              />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs sm:text-sm font-bold truncate tracking-tight">
              {field.label}
            </p>
            <p className="text-[10px] sm:text-[11px] text-[var(--fg-muted)] line-clamp-2 mt-0.5 font-medium leading-relaxed">
              {uploading
                ? "Uploading…"
                : dragOver
                ? "Drop file to upload"
                : field.description}
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="shrink-0 h-9 sm:h-10 px-3 sm:px-4 rounded-lg font-bold text-[11px] sm:text-xs hover:border-brand-500/40 hover:text-brand-500 transition-all duration-300 w-full sm:w-auto mt-1 sm:mt-0"
          >
            {uploading ? (
              <Loader2 className="h-3 w-3 sm:h-3.5 sm:w-3.5 animate-spin" />
            ) : (
              <>
                <Upload
                  className="h-3 w-3 sm:h-3.5 sm:w-3.5 mr-1.5"
                  strokeWidth={2.5}
                />
                Upload
              </>
            )}
          </Button>
        </div>
      )}
    </div>
  );
}

/* ============================================================
 * Image Lightbox
 * ============================================================ */

function Lightbox({
  url,
  onClose,
}: {
  url: string | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!url) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [url, onClose]);

  return (
    <AnimatePresence>
      {url && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.button
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute top-4 right-4 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all backdrop-blur-md"
            aria-label="Close preview"
          >
            <X className="h-5 w-5" />
          </motion.button>
          <motion.img
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            src={url}
            alt="Document preview"
            className="max-w-full max-h-full object-contain rounded-2xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ============================================================
 * FAQ accordion
 * ============================================================ */

function FaqItem({
  q,
  a,
  defaultOpen,
}: {
  q: string;
  a: string;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(!!defaultOpen);
  return (
    <div className="border-b border-[var(--border)] last:border-b-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between gap-3 py-3 text-left group"
      >
        <span className="text-sm font-bold text-[var(--fg)] group-hover:text-brand-500 transition-colors">
          {q}
        </span>
        <ChevronDown
          className={`h-4 w-4 text-[var(--fg-muted)] shrink-0 transition-transform duration-300 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: EASE }}
            className="overflow-hidden"
          >
            <p className="text-xs text-[var(--fg-muted)] font-medium leading-relaxed pb-3 pr-6">
              {a}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ============================================================
 * Trust band
 * ============================================================ */

const TRUST_ITEMS = [
  {
    icon: Landmark,
    title: "Government Operated",
    sub: "Under District Administration",
    color: "text-blue-500",
    bg: "bg-blue-500/10",
    ring: "ring-blue-500/20",
  },
  {
    icon: Users2,
    title: "600+ Students",
    sub: "19 dedicated teachers",
    color: "text-emerald-500",
    bg: "bg-emerald-500/10",
    ring: "ring-emerald-500/20",
  },
  {
    icon: Trophy,
    title: "Established 2016",
    sub: "Serving Netrokona",
    color: "text-amber-500",
    bg: "bg-amber-500/10",
    ring: "ring-amber-500/20",
  },
  {
    icon: Accessibility,
    title: "Inclusive Campus",
    sub: "Wheelchair accessible",
    color: "text-rose-500",
    bg: "bg-rose-500/10",
    ring: "ring-rose-500/20",
  },
];

/* ============================================================
 * Main component
 * ============================================================ */

export default function AdmissionPage() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [documents, setDocuments] = useState<Documents>(INITIAL_DOCUMENTS);
  const [uploading, setUploading] =
    useState<Record<DocumentKey, boolean>>(INITIAL_UPLOADING);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [reference, setReference] = useState<string | null>(null);
  const [submissionInfo, setSubmissionInfo] = useState<{trackingId?:string;paymentStatus?:string;applicationFee?:number}|null>(null);
  const [lightbox, setLightbox] = useState<string | null>(null);
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [draftSavedAt, setDraftSavedAt] = useState<Date | null>(null);

  const uploadedCount = DOCUMENT_FIELDS.filter(
    (d) => documents[d.key]
  ).length;

  /* ---------------- Draft restore on mount ---------------- */
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed.form) {
        setForm((prev) => ({ ...prev, ...parsed.form }));
        setDocuments((prev) => ({ ...prev, ...(parsed.documents || {}) }));
        toast.success("Draft restored from your last visit", {
          description: "Continue where you left off.",
          duration: 4000,
        });
      }
    } catch {
      /* ignore corrupt drafts */
    }
  }, []);

  /* ---------------- Draft auto-save ---------------- */
  useEffect(() => {
    const hasAny =
      Object.values(form).some(
        (v) => typeof v === "string" && v.trim().length > 0
      ) || Object.values(documents).some((v) => !!v);
    if (!hasAny) return;
    if (submitted) return;

    const t = setTimeout(() => {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ form, documents })
        );
        setDraftSavedAt(new Date());
      } catch {
        /* quota exceeded — silent */
      }
    }, 800);
    return () => clearTimeout(t);
  }, [form, documents, submitted]);

  /* ---------------- Validation ---------------- */
  const errors = useMemo(() => {
    const e: Record<string, string> = {};
    if (!form.studentName.trim() || form.studentName.trim().length < 2)
      e.studentName = "Please enter the student's full name";
    if (!form.birthDate) e.birthDate = "Date of birth is required";
    else if (!isValidSchoolAge(form.birthDate))
      e.birthDate = "Enter a valid age (between 10 and 18 years)";
    if (!form.fatherName.trim()) e.fatherName = "Father's name is required";
    if (!form.motherName.trim()) e.motherName = "Mother's name is required";
    if (!form.classApplyingFor) e.classApplyingFor = "Please select a class";
    if (!form.phone.trim()) e.phone = "Phone number is required";
    else if (!isValidPhone(form.phone))
      e.phone = "Enter a valid BD number (e.g., 017XXXXXXXX)";
    if (form.email && !isValidEmail(form.email))
      e.email = "Enter a valid email address";
    if (!form.currentAddress.trim())
      e.currentAddress = "Current address is required";
    return e;
  }, [form]);

  const showError = (key: string) =>
    (touched[key] || submitAttempted) && errors[key];

  const touch = (key: string) =>
    setTouched((prev) => ({ ...prev, [key]: true }));

  /* ---------------- Section completion ---------------- */
  const studentComplete =
    !errors.studentName && !errors.birthDate && !!form.studentName;
  const parentComplete =
    !!form.fatherName.trim() &&
    !!form.motherName.trim() &&
    !errors.fatherName &&
    !errors.motherName;
  const academicComplete = !!form.classApplyingFor;
  const contactComplete =
    !!form.phone.trim() &&
    !!form.currentAddress.trim() &&
    !errors.phone &&
    !errors.email;
  const docsComplete = uploadedCount === DOCUMENT_FIELDS.length;
  const termsComplete = form.agreedToTerms;

  /* ---------------- Overall progress ---------------- */
  const progress = useMemo(() => {
    const steps = [
      studentComplete,
      parentComplete,
      academicComplete,
      contactComplete,
      docsComplete,
      termsComplete,
    ];
    return Math.round(
      (steps.filter(Boolean).length / steps.length) * 100
    );
  }, [
    studentComplete,
    parentComplete,
    academicComplete,
    contactComplete,
    docsComplete,
    termsComplete,
  ]);

  /* ---------------- Upload handler ---------------- */
  async function handleUpload(key: DocumentKey, file: File) {
    if (!ALLOWED_TYPES.includes(file.type)) {
      toast.error("Only JPG, PNG, or WebP images are allowed");
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      toast.error("File must be smaller than 5 MB");
      return;
    }

    setUploading((prev) => ({ ...prev, [key]: true }));

    try {
      const fd = new FormData();
      fd.append("image", file);

      const API_BASE = (
        process.env.NEXT_PUBLIC_API_URL || (process.env.NODE_ENV === "production" ? "https://ncs-collectorate-server.vercel.app" : "http://localhost:5000")
      ).replace(/\/+$/, "");

      const response = await fetch(`${API_BASE}/api/upload/public`, {
        method: "POST",
        body: fd,
      });

      const responseText = await response.text();
      let result: any;
      try {
        result = JSON.parse(responseText);
      } catch {
        throw new Error(
          `Invalid server response. HTTP ${response.status}: ` +
            responseText.slice(0, 250)
        );
      }

      if (!response.ok) {
        throw new Error(
          result?.message || `Upload failed. HTTP ${response.status}`
        );
      }

      const imageUrl = result?.data?.url || result?.url;

      if (typeof imageUrl !== "string" || !/^https?:\/\//i.test(imageUrl)) {
        throw new Error("Server returned success but image URL is missing.");
      }

      setDocuments((prev) => ({ ...prev, [key]: imageUrl }));
      toast.success(
        `${
          DOCUMENT_FIELDS.find((d) => d.key === key)?.label
        } uploaded successfully`
      );
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : "Upload failed. Please try again.";
      toast.error(message);
    } finally {
      setUploading((prev) => ({ ...prev, [key]: false }));
    }
  }

  const handleRemove = (key: DocumentKey) => {
    setDocuments((prev) => ({ ...prev, [key]: "" }));
  };

  const handlePreview = useCallback((url: string) => setLightbox(url), []);

  /* ---------------- Submit ---------------- */
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitAttempted(true);

    if (Object.keys(errors).length > 0) {
      const firstKey = Object.keys(errors)[0];
      const el = document.getElementById(`field-${firstKey}`);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      toast.error("Please correct the highlighted fields before submitting");
      return;
    }

    const missing = DOCUMENT_FIELDS.filter((d) => !documents[d.key]);
    if (missing.length > 0) {
      document
        .getElementById("section-documents")
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
      toast.error(
        `Please upload: ${missing.map((d) => d.label).join(", ")}`
      );
      return;
    }

    if (!form.agreedToTerms) {
      document
        .getElementById("section-terms")
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
      toast.error("Please accept the terms to continue");
      return;
    }

    setLoading(true);
    try {
      const ref = `NCS-${ADMISSION_YEAR}-${Math.random()
        .toString(36)
        .slice(2, 8)
        .toUpperCase()}`;

      const { agreedToTerms, ...payload } = form;

      const submission:any = await api.post("/api/admissions", {
        ...payload,
        applicationRef: ref,
        birthCertificateImage: documents.birthCertificate,
        previousSchoolCertificateImage:
          documents.previousSchoolCertificate,
        passportPhotosImage: documents.passportPhotos,
        parentNidImage: documents.parentNid,
      });

      if (submission?.success === false) throw new Error(submission.message || "Submission failed");
      setSubmissionInfo(submission || null);
      setReference(submission?.trackingId || ref);
      toast.success("Application submitted successfully!");
      setSubmitted(true);
      localStorage.removeItem(STORAGE_KEY);
      setForm(INITIAL_FORM);
      setDocuments(INITIAL_DOCUMENTS);
      setTouched({});
      setSubmitAttempted(false);
      setDraftSavedAt(null);
    } catch (err: any) {
      toast.error(
        err?.message || "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  const resetAll = () => {
    setSubmitted(false);
    setReference(null);
    setSubmissionInfo(null);
    setForm(INITIAL_FORM);
    setDocuments(INITIAL_DOCUMENTS);
    setTouched({});
    setSubmitAttempted(false);
    setDraftSavedAt(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  /* ============================================================
   * SUCCESS SCREEN
   * ============================================================ */
  if (submitted) {
    return (
      <>
        <PageHeader
          title={`Admission ${ADMISSION_YEAR}`}
          subtitle="Join a community of learners where excellence is a tradition."
          breadcrumbs={[{ label: "Admission" }]}
        />
        <section className="relative max-w-3xl mx-auto px-4 py-16 sm:py-24 md:py-32 text-center overflow-hidden">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[280px] sm:w-[600px] h-[280px] sm:h-[600px] bg-emerald-500/[0.08] rounded-full blur-3xl -z-10 pointer-events-none" />
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[200px] sm:w-[400px] h-[200px] sm:h-[400px] bg-brand-500/[0.06] rounded-full blur-3xl -z-10 pointer-events-none" />

          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE }}
            className="relative w-full p-5 sm:p-10 md:p-14 rounded-[1.5rem] sm:rounded-[2.5rem] bg-[var(--card)]/70 backdrop-blur-xl border border-[var(--border)] shadow-2xl shadow-black/[0.06] overflow-hidden"
          >
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-500/60 to-transparent" />
            <div className="absolute -top-20 -right-20 w-40 sm:w-64 h-40 sm:h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-20 -left-20 w-40 sm:w-64 h-40 sm:h-64 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="relative inline-flex mb-6 sm:mb-8">
              <motion.div
                initial={{ scale: 0, rotate: -45 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{
                  delay: 0.2,
                  type: "spring",
                  stiffness: 200,
                  damping: 15,
                }}
                className="absolute inset-0 -m-3 bg-emerald-500/20 rounded-full blur-2xl"
              />
              <div className="relative w-16 h-16 sm:w-24 sm:h-24 rounded-full bg-gradient-to-br from-emerald-500/20 to-teal-500/10 ring-1 ring-emerald-500/30 grid place-items-center shadow-lg shadow-emerald-500/10">
                <div className="w-10 h-10 sm:w-16 sm:h-16 rounded-full bg-emerald-500/10 grid place-items-center">
                  <CheckCircle2
                    className="h-6 w-6 sm:h-9 sm:w-9 text-emerald-500"
                    strokeWidth={2.5}
                  />
                </div>
              </div>
            </div>

            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black mb-3 sm:mb-4 tracking-tight">
              Application <span className="gradient-text">Received!</span>
            </h2>
            <p className="text-sm sm:text-base md:text-lg text-[var(--fg-muted)] mb-6 sm:mb-8 leading-relaxed max-w-xl mx-auto font-medium px-2">
              Thank you for choosing {SCHOOL.name}. Our admissions team will
              review your application and documents, and contact you within{" "}
              <strong className="text-[var(--fg)]">
                2–3 business days
              </strong>
              .
            </p>

            {reference && (
              <div className="relative mb-8 rounded-2xl border border-[var(--border)] bg-[var(--bg-soft)]/60 backdrop-blur-md p-4 sm:p-5">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div className="text-left">
                    <p className="text-[10px] uppercase tracking-[0.22em] font-bold text-[var(--fg-muted)] mb-1">
                      Application Reference
                    </p>
                    <p className="text-base sm:text-lg font-black text-[var(--fg)] tracking-wider tabular-nums">
                      {reference}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(reference);
                      toast.success("Reference copied");
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[var(--card)] border border-[var(--border)] text-[11px] font-bold uppercase tracking-wider text-[var(--fg)] hover:border-brand-500/40 hover:text-brand-500 transition-all"
                  >
                    <CopyIcon /> Copy
                  </button>
                </div>
                <p className="text-[10px] text-[var(--fg-muted)] mt-2 text-left font-medium">
                  Keep this reference safe — you'll need it for any follow-up.
                </p>
              </div>
            )}

            {submissionInfo && <div className="mb-8 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-left"><p className="font-black">Tracking ID: {submissionInfo.trackingId}</p><p className="text-sm mt-1">Application fee: {submissionInfo.applicationFee ?? 150} BDT · Payment status: {submissionInfo.paymentStatus || "unpaid"}</p><p className="text-xs mt-1">Keep the tracking ID and phone number to track your application and download the admit card after approval and payment confirmation.</p></div>}
            <div className="grid sm:grid-cols-3 gap-3 mb-8 text-left">
              {[
                {
                  icon: Mail,
                  title: "Check your inbox",
                  desc: "We may reach out by phone or email.",
                },
                {
                  icon: Clock,
                  title: "2–3 business days",
                  desc: "Typical review turnaround.",
                },
                {
                  icon: Phone,
                  title: "Need help?",
                  desc: SCHOOL.phone,
                },
              ].map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + i * 0.1 }}
                  className="relative rounded-xl p-3 bg-[var(--bg-soft)]/60 border border-[var(--border)]"
                >
                  <item.icon className="h-4 w-4 text-emerald-500 mb-2" />
                  <p className="text-xs font-bold text-[var(--fg)]">
                    {item.title}
                  </p>
                  <p className="text-[11px] text-[var(--fg-muted)] font-medium mt-0.5 leading-snug">
                    {item.desc}
                  </p>
                </motion.div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button
                onClick={() => window.print()}
                variant="outline"
                size="lg"
                className="rounded-xl h-12 sm:h-14"
              >
                <Printer className="mr-2 h-4 w-4" />
                Print Acknowledgement
              </Button>
              <Button
                onClick={resetAll}
                size="lg"
                className="gradient-brand shadow-glow rounded-xl px-6 sm:px-8 group text-sm sm:text-base h-12 sm:h-14"
              >
                Submit Another Application
                <ArrowRight className="ml-2 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Button>
            </div>
          </motion.div>
        </section>

        <style jsx global>{`
          @media print {
            body * {
              visibility: hidden;
            }
            section,
            section * {
              visibility: visible;
            }
            section {
              position: absolute;
              left: 0;
              top: 0;
              width: 100%;
            }
            button {
              display: none !important;
            }
          }
        `}</style>
      </>
    );
  }

  /* ============================================================
   * FORM SCREEN
   * ============================================================ */
  return (
    <>
      <PageHeader
        title={`Admission ${ADMISSION_YEAR}`}
        subtitle={`Apply to ${SCHOOL.name} — secondary section (Class VI to Class X).`}
        breadcrumbs={[{ label: "Admission" }]}
      />

      {/* Trust band */}
      <section className="premium-page-shell relative max-w-7xl mx-auto px-4 lg:px-8 pt-8 lg:pt-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {TRUST_ITEMS.map((t, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06, duration: 0.5, ease: EASE }}
              className="relative flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md p-3 sm:p-4 hover:border-brand-500/30 transition-colors group"
            >
              <div
                className={`p-2 rounded-xl ${t.bg} ring-1 ${t.ring} ${t.color} group-hover:scale-110 transition-transform duration-300`}
              >
                <t.icon className="h-4 w-4" strokeWidth={2.5} />
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-black text-[var(--fg)] truncate tracking-tight">
                  {t.title}
                </p>
                <p className="text-[10px] sm:text-[11px] text-[var(--fg-muted)] font-medium truncate">
                  {t.sub}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="relative w-full max-w-7xl mx-auto px-4 lg:px-8 py-8 lg:py-16 grid lg:grid-cols-12 gap-6 lg:gap-12 items-start overflow-x-hidden">
        <div className="absolute inset-0 -z-20 pointer-events-none overflow-hidden">
          <div className="absolute top-0 -right-24 w-[280px] sm:w-[560px] h-[280px] sm:h-[560px] bg-brand-500/[0.07] rounded-full blur-3xl" />
          <div className="absolute top-1/3 -left-24 w-[200px] sm:w-[480px] h-[200px] sm:h-[480px] bg-blue-500/[0.05] rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-1/3 w-[250px] sm:w-[520px] h-[250px] sm:h-[520px] bg-amber-500/[0.04] rounded-full blur-3xl" />
        </div>

        {/* ============================================================
         * LEFT SIDEBAR
         * ============================================================ */}
        <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-28 w-full">
          {/* Progress + save status */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="relative p-5 sm:p-6 rounded-[1.5rem] bg-[var(--card)]/70 backdrop-blur-md border border-[var(--border)] shadow-xl shadow-black/[0.03] overflow-hidden"
          >
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-gradient-to-bl from-brand-500/[0.08] to-transparent rounded-full blur-2xl pointer-events-none" />
            <div className="relative flex items-center gap-4">
              <ProgressRing value={progress} size={68} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-black text-[var(--fg)] tracking-tight">
                  {progress < 100
                    ? "Complete your application"
                    : "Ready to submit"}
                </p>
                <p className="text-[11px] text-[var(--fg-muted)] font-medium mt-0.5">
                  {progress < 100
                    ? "Fill every section to enable submit."
                    : "All fields and documents are complete."}
                </p>
                <div className="flex items-center gap-1.5 mt-2 text-[10px] font-bold uppercase tracking-wider">
                  {draftSavedAt ? (
                    <span className="inline-flex items-center gap-1 text-emerald-600">
                      <Save className="h-3 w-3" /> Draft auto-saved
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[var(--fg-muted)]">
                      <Clock className="h-3 w-3" /> ~7 minutes to complete
                    </span>
                  )}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Process card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.05, ease: EASE }}
            className="relative p-5 sm:p-8 rounded-[1.5rem] sm:rounded-[2rem] bg-[var(--card)]/70 backdrop-blur-md border border-[var(--border)] shadow-xl shadow-black/[0.03] overflow-hidden group"
          >
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-gradient-to-bl from-brand-500/[0.08] to-transparent rounded-full blur-2xl pointer-events-none" />

            <h3 className="relative text-base sm:text-lg font-bold mb-6 sm:mb-7 flex items-center gap-3 tracking-tight">
              <div className="relative p-2 sm:p-2.5 rounded-xl bg-brand-500/10 ring-1 ring-brand-500/20 text-brand-500">
                <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-white/[0.1] to-transparent pointer-events-none" />
                <FileText
                  className="h-4 w-4 sm:h-[18px] sm:w-[18px] relative"
                  strokeWidth={2.5}
                />
              </div>
              Admission Process
            </h3>

            <div className="relative space-y-5 sm:space-y-6">
              {[
                {
                  step: "1",
                  title: "Submit Application",
                  desc: "Fill out the online form accurately.",
                },
                {
                  step: "2",
                  title: "Upload Documents",
                  desc: "Attach the 4 required documents.",
                },
                {
                  step: "3",
                  title: "Assessment",
                  desc: "Your child will be called for a brief assessment.",
                },
                {
                  step: "4",
                  title: "Interview",
                  desc: "A short meeting with the principal and parents.",
                },
                {
                  step: "5",
                  title: "Enrollment",
                  desc: "Complete the formalities upon selection.",
                },
              ].map((s, i, arr) => (
                <div
                  key={i}
                  className="relative pl-11 sm:pl-12 group/step"
                >
                  {i !== arr.length - 1 && (
                    <div className="absolute left-3.5 sm:left-4 top-8 sm:top-10 bottom-[-20px] sm:bottom-[-24px] w-px bg-gradient-to-b from-brand-500/40 via-[var(--border)] to-[var(--border)]" />
                  )}
                  <div className="absolute left-0 top-0 w-7 h-7 sm:w-8 sm:h-8 rounded-full gradient-brand text-white text-[10px] sm:text-xs font-black grid place-items-center shadow-lg shadow-brand-500/25 ring-1 ring-white/20 group-hover/step:scale-110 transition-transform duration-300">
                    {s.step}
                  </div>
                  <h4 className="font-bold text-[var(--fg)] text-sm sm:text-base tracking-tight">
                    {s.title}
                  </h4>
                  <p className="text-[11px] sm:text-xs text-[var(--fg-muted)] mt-1 leading-relaxed font-medium">
                    {s.desc}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Checklist */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: EASE }}
            className="relative p-5 sm:p-8 rounded-[1.5rem] sm:rounded-[2rem] bg-[var(--bg-soft)]/60 backdrop-blur-md border border-[var(--border)] shadow-lg shadow-black/[0.02] overflow-hidden"
          >
            <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-emerald-500/[0.06] rounded-full blur-2xl pointer-events-none" />

            <div className="relative flex flex-wrap items-center justify-between gap-2 mb-4 sm:mb-5">
              <h3 className="text-sm sm:text-base font-bold flex items-center gap-2 tracking-tight">
                <ShieldCheck
                  className="h-4 w-4 sm:h-5 sm:w-5 text-emerald-500"
                  strokeWidth={2.5}
                />
                Required Documents
              </h3>
              <span
                className={`text-[10px] sm:text-[11px] font-black px-2 sm:px-2.5 py-1 rounded-lg whitespace-nowrap ring-1 ${
                  uploadedCount === DOCUMENT_FIELDS.length
                    ? "bg-emerald-500/10 text-emerald-600 ring-emerald-500/20"
                    : "bg-[var(--card)] text-[var(--fg-muted)] ring-[var(--border)]"
                }`}
              >
                {uploadedCount}/{DOCUMENT_FIELDS.length}
              </span>
            </div>

            <ul className="relative space-y-3">
              {DOCUMENT_FIELDS.map((doc) => {
                const isUploaded = !!documents[doc.key];
                return (
                  <li
                    key={doc.key}
                    className="flex items-start sm:items-center gap-2.5 sm:gap-3 text-xs sm:text-sm font-semibold group/item"
                  >
                    <div
                      className={`mt-0.5 sm:mt-0 p-0.5 sm:p-1 rounded-full shrink-0 transition-all duration-300 ${
                        isUploaded
                          ? "bg-emerald-500 text-white shadow-sm shadow-emerald-500/30"
                          : "bg-[var(--border)] text-[var(--fg-muted)]"
                      }`}
                    >
                      {isUploaded ? (
                        <CheckCircle2
                          className="h-2.5 w-2.5 sm:h-3 sm:w-3"
                          strokeWidth={3}
                        />
                      ) : (
                        <X
                          className="h-2.5 w-2.5 sm:h-3 sm:w-3"
                          strokeWidth={3}
                        />
                      )}
                    </div>
                    <span
                      className={`transition-colors duration-300 leading-tight ${
                        isUploaded
                          ? "text-[var(--fg)]"
                          : "text-[var(--fg-muted)]"
                      }`}
                    >
                      {doc.label}
                    </span>
                  </li>
                );
              })}
            </ul>

            <p className="relative text-[10px] sm:text-[11px] text-[var(--fg-muted)] mt-4 sm:mt-5 pt-4 sm:pt-5 border-t border-[var(--border)] leading-relaxed font-medium">
              💡 All four documents must be uploaded before you can submit the
              application. Accepted formats: JPG, PNG, WebP · Max 5 MB each.
            </p>
          </motion.div>

          {/* Contact card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15, ease: EASE }}
            className="relative p-5 sm:p-6 rounded-[1.5rem] bg-[var(--card)]/70 backdrop-blur-md border border-[var(--border)] overflow-hidden"
          >
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-amber-500/[0.08] rounded-full blur-2xl pointer-events-none" />
            <h3 className="relative text-sm font-bold flex items-center gap-2 mb-3 tracking-tight">
              <HelpCircle className="h-4 w-4 text-amber-500" strokeWidth={2.5} />
              Need Help?
            </h3>
            <div className="relative space-y-2 text-xs font-medium">
              <a
                href={`tel:${SCHOOL.phone.replace(/\s/g, "")}`}
                className="flex items-center gap-2 p-2 rounded-lg hover:bg-[var(--bg-soft)] transition-colors text-[var(--fg-muted)] hover:text-[var(--fg)]"
              >
                <Phone className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                <span className="truncate">{SCHOOL.phone}</span>
              </a>
              <a
                href={`mailto:${SCHOOL.email}`}
                className="flex items-center gap-2 p-2 rounded-lg hover:bg-[var(--bg-soft)] transition-colors text-[var(--fg-muted)] hover:text-[var(--fg)]"
              >
                <Mail className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                <span className="truncate">{SCHOOL.email}</span>
              </a>
              <div className="flex items-start gap-2 p-2 rounded-lg text-[var(--fg-muted)]">
                <MapPin className="h-3.5 w-3.5 text-amber-500 shrink-0 mt-0.5" />
                <span className="leading-snug">{SCHOOL.address}</span>
              </div>
            </div>
          </motion.div>

          {/* FAQ */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: EASE }}
            className="relative p-5 sm:p-6 rounded-[1.5rem] bg-[var(--card)]/70 backdrop-blur-md border border-[var(--border)] overflow-hidden"
          >
            <h3 className="text-sm font-bold flex items-center gap-2 mb-3 tracking-tight">
              <Info className="h-4 w-4 text-brand-500" strokeWidth={2.5} />
              Frequently Asked
            </h3>
            <FaqItem
              q="What documents are required?"
              a="Four documents: birth certificate, previous school certificate (or last report card), passport-size photos, and a copy of the parent's National ID."
              defaultOpen
            />
            <FaqItem
              q="How long does the review take?"
              a="Typically 2–3 business days. Our team will contact you via phone or email."
            />
            <FaqItem
              q="Which classes are open?"
              a="Class VI through Class X — the school's secondary section covers grades 6 to 10. Admission is offered subject to seat availability."
            />
            <FaqItem
              q="Is there a fee?"
              a={`As a government institution operated by the District Administration, ${SCHOOL.shortName} follows the national government fee structure.`}
            />
            <FaqItem
              q="What if I lose my reference number?"
              a="Contact the school office with the applicant's name and date of birth — we can look up your application."
            />
          </motion.div>
        </div>

        {/* ============================================================
         * RIGHT FORM
         * ============================================================ */}
        <div className="lg:col-span-8 w-full min-w-0">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE }}
            className="relative p-4 sm:p-8 md:p-10 rounded-[1.5rem] sm:rounded-[2.5rem] bg-[var(--card)]/70 backdrop-blur-xl border border-[var(--border)] shadow-2xl shadow-black/[0.05] overflow-hidden"
          >
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand-500/40 to-transparent" />
            <div className="absolute -top-24 -right-24 w-48 sm:w-72 h-48 sm:h-72 bg-brand-500/[0.07] rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 w-full">
              <div className="mb-8 sm:mb-10">
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand-500/10 text-brand-500 text-[10px] font-black uppercase tracking-[0.18em] ring-1 ring-brand-500/20">
                    <Sparkles className="h-3 w-3" /> Session {ADMISSION_YEAR}
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 text-[10px] font-black uppercase tracking-[0.18em] ring-1 ring-emerald-500/20">
                    <Lock className="h-3 w-3" /> Secure
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-purple-500/10 text-purple-600 text-[10px] font-black uppercase tracking-[0.18em] ring-1 ring-purple-500/20">
                    <School className="h-3 w-3" /> Class VI – X
                  </span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-black font-display mb-2 tracking-tight">
                  Online <span className="gradient-text">Application</span>
                </h2>
                <p className="text-xs sm:text-sm text-[var(--fg-muted)] leading-relaxed font-medium">
                  Please fill out all required fields and upload the required
                  documents to ensure a smooth admission process. Your progress
                  is saved automatically.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-10 sm:space-y-12" noValidate>
                {/* ---------- Section 1: Student ---------- */}
                <div>
                  <SectionHeader
                    icon={User}
                    title="Student Information"
                    subtitle="Basic details about the applicant"
                    color="text-blue-500"
                    bg="bg-blue-500/10"
                    ring="ring-blue-500/20"
                    complete={studentComplete}
                    step={1}
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                    <div
                      className="space-y-1.5 sm:space-y-2 sm:col-span-2"
                      id="field-studentName"
                    >
                      <label className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.14em] text-[var(--fg-muted)]">
                        Student's Full Name{" "}
                        <span className="text-red-500">*</span>
                      </label>
                      <Input
                        placeholder="Enter full name"
                        value={form.studentName}
                        onChange={(e) =>
                          setForm({ ...form, studentName: e.target.value })
                        }
                        onBlur={() => touch("studentName")}
                        className={`h-11 sm:h-12 text-sm w-full bg-[var(--bg-soft)] border-transparent hover:border-[var(--border)] focus:bg-[var(--bg)] focus:ring-2 transition-all duration-300 ${
                          showError("studentName")
                            ? "border-red-500/40 focus:border-red-500 focus:ring-red-500/10"
                            : "focus:border-brand-500/40 focus:ring-brand-500/10"
                        }`}
                      />
                      <FieldError message={showError("studentName")} />
                    </div>

                    <div
                      className="space-y-1.5 sm:space-y-2"
                      id="field-birthDate"
                    >
                      <label className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.14em] text-[var(--fg-muted)] flex items-center gap-1.5 sm:gap-2">
                        <Calendar
                          className="h-3 w-3 sm:h-3.5 sm:w-3.5"
                          strokeWidth={2.5}
                        />
                        Date of Birth <span className="text-red-500">*</span>
                      </label>
                      <Input
                        type="date"
                        value={form.birthDate}
                        onChange={(e) =>
                          setForm({ ...form, birthDate: e.target.value })
                        }
                        onBlur={() => touch("birthDate")}
                        max={new Date().toISOString().slice(0, 10)}
                        className={`h-11 sm:h-12 text-sm w-full bg-[var(--bg-soft)] border-transparent hover:border-[var(--border)] focus:bg-[var(--bg)] focus:ring-2 transition-all duration-300 ${
                          showError("birthDate")
                            ? "border-red-500/40 focus:border-red-500 focus:ring-red-500/10"
                            : "focus:border-brand-500/40 focus:ring-brand-500/10"
                        }`}
                      />
                      <FieldError message={showError("birthDate")} />
                    </div>

                    <div className="space-y-1.5 sm:space-y-2">
                      <label className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.14em] text-[var(--fg-muted)] flex items-center gap-1.5 sm:gap-2">
                        <Droplet
                          className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-red-500"
                          strokeWidth={2.5}
                        />
                        Blood Group
                      </label>
                      <Select
                        value={form.bloodGroup}
                        onChange={(e) =>
                          setForm({ ...form, bloodGroup: e.target.value })
                        }
                        className="h-11 sm:h-12 text-sm w-full bg-[var(--bg-soft)] border-transparent hover:border-[var(--border)] focus:bg-[var(--bg)] focus:border-brand-500/40 focus:ring-2 focus:ring-brand-500/10 transition-all duration-300"
                      >
                        <option value="">Select Blood Group</option>
                        {BLOOD_GROUPS.map((b) => (
                          <option key={b} value={b}>
                            {b}
                          </option>
                        ))}
                      </Select>
                    </div>
                  </div>
                </div>

                {/* ---------- Section 2: Parents ---------- */}
                <div>
                  <SectionHeader
                    icon={Users}
                    title="Parent Information"
                    subtitle="Guardian details for our records"
                    color="text-purple-500"
                    bg="bg-purple-500/10"
                    ring="ring-purple-500/20"
                    complete={parentComplete}
                    step={2}
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                    <div
                      className="space-y-1.5 sm:space-y-2"
                      id="field-fatherName"
                    >
                      <label className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.14em] text-[var(--fg-muted)]">
                        Father's Name <span className="text-red-500">*</span>
                      </label>
                      <Input
                        placeholder="Enter father's name"
                        value={form.fatherName}
                        onChange={(e) =>
                          setForm({ ...form, fatherName: e.target.value })
                        }
                        onBlur={() => touch("fatherName")}
                        className={`h-11 sm:h-12 text-sm w-full bg-[var(--bg-soft)] border-transparent hover:border-[var(--border)] focus:bg-[var(--bg)] focus:ring-2 transition-all duration-300 ${
                          showError("fatherName")
                            ? "border-red-500/40 focus:border-red-500 focus:ring-red-500/10"
                            : "focus:border-brand-500/40 focus:ring-brand-500/10"
                        }`}
                      />
                      <FieldError message={showError("fatherName")} />
                    </div>
                    <div
                      className="space-y-1.5 sm:space-y-2"
                      id="field-motherName"
                    >
                      <label className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.14em] text-[var(--fg-muted)]">
                        Mother's Name <span className="text-red-500">*</span>
                      </label>
                      <Input
                        placeholder="Enter mother's name"
                        value={form.motherName}
                        onChange={(e) =>
                          setForm({ ...form, motherName: e.target.value })
                        }
                        onBlur={() => touch("motherName")}
                        className={`h-11 sm:h-12 text-sm w-full bg-[var(--bg-soft)] border-transparent hover:border-[var(--border)] focus:bg-[var(--bg)] focus:ring-2 transition-all duration-300 ${
                          showError("motherName")
                            ? "border-red-500/40 focus:border-red-500 focus:ring-red-500/10"
                            : "focus:border-brand-500/40 focus:ring-brand-500/10"
                        }`}
                      />
                      <FieldError message={showError("motherName")} />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5 -mt-6">
                  <div className="space-y-1.5"><label className="text-xs font-bold uppercase">Guardian Name</label><Input placeholder="Guardian name" value={form.guardianName} onChange={(e)=>setForm({...form,guardianName:e.target.value})} className="h-12"/></div>
                  <div className="space-y-1.5"><label className="text-xs font-bold uppercase">Guardian Phone</label><Input placeholder="Guardian phone" value={form.guardianPhone} onChange={(e)=>setForm({...form,guardianPhone:e.target.value})} className="h-12"/></div>
                </div>
                {/* ---------- Section 3: Academic ---------- */}
                <div>
                  <SectionHeader
                    icon={School}
                    title="Academic Information"
                    subtitle="Secondary section — Class VI to Class X"
                    color="text-amber-500"
                    bg="bg-amber-500/10"
                    ring="ring-amber-500/20"
                    complete={academicComplete}
                    step={3}
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                    <div
                      className="space-y-1.5 sm:space-y-2"
                      id="field-classApplyingFor"
                    >
                      <label className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.14em] text-[var(--fg-muted)]">
                        Class Applying For{" "}
                        <span className="text-red-500">*</span>
                      </label>
                      <Select
                        value={form.classApplyingFor}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            classApplyingFor: e.target.value,
                          })
                        }
                        onBlur={() => touch("classApplyingFor")}
                        className={`h-11 sm:h-12 text-sm w-full bg-[var(--bg-soft)] border-transparent hover:border-[var(--border)] focus:bg-[var(--bg)] focus:ring-2 transition-all duration-300 ${
                          showError("classApplyingFor")
                            ? "border-red-500/40 focus:border-red-500 focus:ring-red-500/10"
                            : "focus:border-brand-500/40 focus:ring-brand-500/10"
                        }`}
                      >
                        <option value="">Select Target Class</option>
                        {CLASSES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </Select>
                      <FieldError message={showError("classApplyingFor")} />
                    </div>
                    <div className="space-y-1.5 sm:space-y-2">
                      <label className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.14em] text-[var(--fg-muted)] flex items-center gap-1.5 sm:gap-2">
                        <GraduationCap
                          className="h-3 w-3 sm:h-3.5 sm:w-3.5"
                          strokeWidth={2.5}
                        />
                        Previous Class Passed
                      </label>
                      {/* UPDATED: uses PREVIOUS_CLASSES (Class V – Class IX) */}
                      <Select
                        value={form.previousClass}
                        onChange={(e) =>
                          setForm({ ...form, previousClass: e.target.value })
                        }
                        className="h-11 sm:h-12 text-sm w-full bg-[var(--bg-soft)] border-transparent hover:border-[var(--border)] focus:bg-[var(--bg)] focus:border-brand-500/40 focus:ring-2 focus:ring-brand-500/10 transition-all duration-300"
                      >
                        <option value="">Select Previous Class</option>
                        <option value="Other">Other / Transfer</option>
                        {PREVIOUS_CLASSES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </Select>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5 -mt-6">
                  <div className="space-y-1.5"><label className="text-xs font-bold uppercase">Shift</label><Select value={form.shift} onChange={(e)=>setForm({...form,shift:e.target.value})} className="h-12"><option>Day</option><option>Morning</option></Select></div>
                  <div className="space-y-1.5"><label className="text-xs font-bold uppercase">Session</label><Input value={form.session} onChange={(e)=>setForm({...form,session:e.target.value})} className="h-12"/></div>
                  <div className="space-y-1.5"><label className="text-xs font-bold uppercase">Department</label><Select value={form.department} onChange={(e)=>setForm({...form,department:e.target.value})} className="h-12"><option value="">Select Department</option><option>Science</option><option>Humanities</option><option>Business Studies</option><option>General</option></Select></div>
                </div>
                {/* ---------- Section 4: Contact ---------- */}
                <div>
                  <SectionHeader
                    icon={MapPin}
                    title="Contact & Address"
                    subtitle="How we can reach you"
                    color="text-emerald-500"
                    bg="bg-emerald-500/10"
                    ring="ring-emerald-500/20"
                    complete={contactComplete}
                    step={4}
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                    <div
                      className="space-y-1.5 sm:space-y-2"
                      id="field-phone"
                    >
                      <label className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.14em] text-[var(--fg-muted)] flex items-center gap-1.5 sm:gap-2">
                        <Phone
                          className="h-3 w-3 sm:h-3.5 sm:w-3.5"
                          strokeWidth={2.5}
                        />
                        Phone Number <span className="text-red-500">*</span>
                      </label>
                      <Input
                        placeholder="017XX-XXXXXX"
                        value={form.phone}
                        onChange={(e) =>
                          setForm({ ...form, phone: e.target.value })
                        }
                        onBlur={() => touch("phone")}
                        inputMode="tel"
                        className={`h-11 sm:h-12 text-sm w-full bg-[var(--bg-soft)] border-transparent hover:border-[var(--border)] focus:bg-[var(--bg)] focus:ring-2 transition-all duration-300 ${
                          showError("phone")
                            ? "border-red-500/40 focus:border-red-500 focus:ring-red-500/10"
                            : "focus:border-brand-500/40 focus:ring-brand-500/10"
                        }`}
                      />
                      <FieldError message={showError("phone")} />
                    </div>
                    <div
                      className="space-y-1.5 sm:space-y-2"
                      id="field-email"
                    >
                      <label className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.14em] text-[var(--fg-muted)] flex items-center gap-1.5 sm:gap-2">
                        <Mail
                          className="h-3 w-3 sm:h-3.5 sm:w-3.5"
                          strokeWidth={2.5}
                        />
                        Email Address
                      </label>
                      <Input
                        type="email"
                        placeholder="you@example.com"
                        value={form.email}
                        onChange={(e) =>
                          setForm({ ...form, email: e.target.value })
                        }
                        onBlur={() => touch("email")}
                        className={`h-11 sm:h-12 text-sm w-full bg-[var(--bg-soft)] border-transparent hover:border-[var(--border)] focus:bg-[var(--bg)] focus:ring-2 transition-all duration-300 ${
                          showError("email")
                            ? "border-red-500/40 focus:border-red-500 focus:ring-red-500/10"
                            : "focus:border-brand-500/40 focus:ring-brand-500/10"
                        }`}
                      />
                      <FieldError message={showError("email")} />
                    </div>
                    <div
                      className="space-y-1.5 sm:space-y-2 sm:col-span-2"
                      id="field-currentAddress"
                    >
                      <label className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.14em] text-[var(--fg-muted)] flex items-center gap-1.5 sm:gap-2">
                        <MapPin
                          className="h-3 w-3 sm:h-3.5 sm:w-3.5"
                          strokeWidth={2.5}
                        />
                        Current Address{" "}
                        <span className="text-red-500">*</span>
                      </label>
                      <Input
                        placeholder="Where do you currently live?"
                        value={form.currentAddress}
                        onChange={(e) =>
                          setForm({ ...form, currentAddress: e.target.value })
                        }
                        onBlur={() => touch("currentAddress")}
                        className={`h-11 sm:h-12 text-sm w-full bg-[var(--bg-soft)] border-transparent hover:border-[var(--border)] focus:bg-[var(--bg)] focus:ring-2 transition-all duration-300 ${
                          showError("currentAddress")
                            ? "border-red-500/40 focus:border-red-500 focus:ring-red-500/10"
                            : "focus:border-brand-500/40 focus:ring-brand-500/10"
                        }`}
                      />
                      <FieldError message={showError("currentAddress")} />
                    </div>
                    <div className="space-y-1.5 sm:space-y-2 sm:col-span-2">
                      <label className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.14em] text-[var(--fg-muted)] flex items-center gap-1.5 sm:gap-2">
                        <Home
                          className="h-3 w-3 sm:h-3.5 sm:w-3.5"
                          strokeWidth={2.5}
                        />
                        Permanent Address
                      </label>
                      <Input
                        placeholder="Permanent home address"
                        value={form.permanentAddress}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            permanentAddress: e.target.value,
                          })
                        }
                        className="h-11 sm:h-12 text-sm w-full bg-[var(--bg-soft)] border-transparent hover:border-[var(--border)] focus:bg-[var(--bg)] focus:border-brand-500/40 focus:ring-2 focus:ring-brand-500/10 transition-all duration-300"
                      />
                    </div>
                  </div>
                </div>

                {/* ---------- Section 5: Documents ---------- */}
                <div id="section-documents" className="scroll-mt-24">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 mb-6 sm:mb-7 pb-4 border-b border-[var(--border)]">
                    <div className="flex items-center gap-3 sm:gap-4 flex-1">
                      <div className="relative w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-rose-500/10 ring-1 ring-rose-500/20 grid place-items-center shrink-0 text-rose-500">
                        <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/[0.08] to-transparent pointer-events-none" />
                        <ShieldCheck
                          className="h-4 w-4 sm:h-5 sm:w-5 relative"
                          strokeWidth={2.5}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-black tracking-wider text-[var(--fg-muted)] uppercase">
                            Step 5
                          </span>
                          {docsComplete && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-emerald-600">
                              <CheckCircle2 className="h-3 w-3" strokeWidth={3} />
                              Complete
                            </span>
                          )}
                        </div>
                        <h3 className="text-lg sm:text-xl font-bold text-[var(--fg)] tracking-tight leading-tight">
                          Required Documents
                        </h3>
                        <p className="text-[10px] sm:text-xs text-[var(--fg-muted)] mt-1 font-medium">
                          All 4 documents are required · JPG, PNG, WebP · Max
                          5 MB · Drag & drop supported
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-[10px] sm:text-[11px] font-black px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg whitespace-nowrap ring-1 self-start sm:self-auto ${
                        docsComplete
                          ? "bg-emerald-500/10 text-emerald-600 ring-emerald-500/20"
                          : "bg-amber-500/10 text-amber-600 ring-amber-500/20"
                      }`}
                    >
                      {uploadedCount}/{DOCUMENT_FIELDS.length}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    {DOCUMENT_FIELDS.map((field) => (
                      <DocumentUploader
                        key={field.key}
                        field={field}
                        url={documents[field.key]}
                        uploading={uploading[field.key]}
                        onUpload={handleUpload}
                        onRemove={handleRemove}
                        onPreview={handlePreview}
                        requiredError={submitAttempted && !documents[field.key]}
                      />
                    ))}
                  </div>
                </div>

                {/* ---------- Section 6: Terms ---------- */}
                <div id="section-terms" className="scroll-mt-24">
                  <SectionHeader
                    icon={ShieldCheck}
                    title="Confirmation"
                    subtitle="Review and accept to submit"
                    color="text-brand-500"
                    bg="bg-brand-500/10"
                    ring="ring-brand-500/20"
                    complete={termsComplete}
                    step={6}
                  />
                  <label
                    className={`flex items-start gap-3 p-4 rounded-2xl border cursor-pointer transition-all duration-300 ${
                      form.agreedToTerms
                        ? "border-emerald-500/30 bg-emerald-500/[0.04]"
                        : "border-[var(--border)] bg-[var(--bg-soft)]/60 hover:border-brand-500/40"
                    }`}
                  >
                    <div className="relative mt-0.5 shrink-0">
                      <input
                        type="checkbox"
                        checked={form.agreedToTerms}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            agreedToTerms: e.target.checked,
                          })
                        }
                        className="peer sr-only"
                      />
                      <div className="w-5 h-5 rounded-md border-2 border-[var(--border)] peer-checked:border-emerald-500 peer-checked:bg-emerald-500 grid place-items-center transition-all duration-200">
                        {form.agreedToTerms && (
                          <CheckCircle2
                            className="h-3.5 w-3.5 text-white"
                            strokeWidth={3}
                          />
                        )}
                      </div>
                    </div>
                    <div className="flex-1 text-xs sm:text-sm text-[var(--fg-muted)] font-medium leading-relaxed">
                      I confirm that the information provided is accurate and
                      complete, and I agree to the school's{" "}
                      <span className="text-[var(--fg)] font-bold underline decoration-brand-500/40 underline-offset-2">
                        Terms of Service
                      </span>{" "}
                      and{" "}
                      <span className="text-[var(--fg)] font-bold underline decoration-brand-500/40 underline-offset-2">
                        Privacy Policy
                      </span>
                      .
                    </div>
                  </label>
                </div>

                {/* ---------- Submit ---------- */}
                <div className="pt-2 sm:pt-4">
                  <Button
                    type="submit"
                    size="lg"
                    className="relative w-full h-12 sm:h-16 text-sm sm:text-base font-bold shadow-glow group rounded-xl sm:rounded-2xl overflow-hidden"
                    loading={loading}
                    disabled={
                      loading || Object.values(uploading).some(Boolean)
                    }
                  >
                    <span className="relative z-10 inline-flex items-center">
                      {progress === 100
                        ? "Submit Application"
                        : `Submit Application (${progress}% ready)`}
                      {!loading && (
                        <ArrowRight className="ml-2 h-4 w-4 sm:h-5 sm:w-5 group-hover:translate-x-1 transition-transform duration-300" />
                      )}
                    </span>
                    <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                  </Button>

                  {uploadedCount < DOCUMENT_FIELDS.length && (
                    <p className="text-center text-[10px] sm:text-xs font-semibold text-amber-600 mt-3 sm:mt-4 px-3 py-2 rounded-xl bg-amber-500/[0.06] border border-amber-500/20 inline-flex items-center gap-2 w-full justify-center">
                      ⚠ Please upload all {DOCUMENT_FIELDS.length} documents
                      before submitting
                    </p>
                  )}

                  <p className="text-center text-[10px] sm:text-[11px] font-medium text-[var(--fg-muted)] mt-4 sm:mt-5 tracking-wide">
                    Your progress is auto-saved in this browser. You can safely
                    close this tab and return later.
                  </p>
                </div>
              </form>
            </div>
          </motion.div>
        </div>
      </section>

      <Lightbox url={lightbox} onClose={() => setLightbox(null)} />
    </>
  );
}

/* ============================================================
 * Small inline icons
 * ============================================================ */

function CopyIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}
