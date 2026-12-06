"use client";

/* Aurum Prime X dashboard layer — premium navy, emerald, gold and cream design. */

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { motion, AnimatePresence } from "framer-motion";
import { api } from "@/lib/api";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import {
  Save,
  Settings as SettingsIcon,
  Loader2,
  Building2,
  MapPin,
  Phone,
  Mail,
  Globe,
  Facebook,
  Youtube,
  Info,
  Sparkles,
  ShieldCheck,
  AlertTriangle,
  Twitter,
  Instagram,
  Linkedin,
  MessageCircle,
  GraduationCap,
  Users,
  BookOpen,
  Home,
  Trophy,
  Search,
  Palette,
  Wrench,
  Eye,
  EyeOff,
  RotateCcw,
  Download,
  Upload,
  Keyboard,
  Check,
  X,
  ChevronRight,
  ChevronLeft,
  School,
  UserCheck,
  Calendar,
  Award,
  Target,
  Lightbulb,
  Copy,
  ExternalLink,
  Hash,
  Clock,
  Lock,
  Unlock,
  Zap,
  TrendingUp,
  Accessibility,
  Library,
  FlaskConical,
  Monitor,
  FileText,
  Image as ImageIcon,
  Link as LinkIcon,
  Activity,
  BarChart3,
  Cpu,
  Database,
  Server,
  Compass,
  Rocket,
  Star,
  CircleDot,
  ArrowRight,
  Fingerprint,
  Layers,
  Signal,
  CircleCheck,
  CircleAlert,
} from "lucide-react";

/* ==========================================================================
 * CONSTANTS
 * ========================================================================== */

const EASE = [0.22, 1, 0.36, 1] as const;

const DEFAULT_SETTINGS = {
  /* ---------- General ---------- */
  siteName: "Netrokona Collectorate School",
  shortName: "Netrokona Collectorate",
  tagline: "The Only Secondary School Run by Netrokona District Administration",
  motto: "Knowledge · Discipline · Service",
  eiin: "138346",
  established: "2016",

  /* ---------- Contact ---------- */
  phone: "+880 1793-716822",
  email: "netrakonacollectorate2016@gmail.com",
  address:
    "Old Collectorate premises, Moktarpur, Netrokona Sadar (Ward No. 07), Netrokona 2400, Mymensingh Division, Bangladesh",
  mapUrl:
    "https://www.google.com/maps/search/?api=1&query=Netrokona+Collectorate+School",
  officeHours: "Sunday – Thursday · 8:00 AM – 4:00 PM",

  /* ---------- Social ---------- */
  facebook:
    "https://www.facebook.com/p/Netrakona-Collectorate-School-100063856718814/",
  youtube: "",
  twitter: "",
  instagram: "",
  linkedin: "",
  whatsapp: "",

  /* ---------- Stats ---------- */
  totalStudents: 600,
  totalTeachers: 19,
  totalClassrooms: 14,
  landDecimals: 84.5,
  playgroundDecimals: 40.5,
  floorSpaceSqFt: 15000,

  /* ---------- Facilities ---------- */
  wheelchairAccessible: true,
  hasLibrary: true,
  hasScienceLab: true,
  hasComputerLab: true,
  hasPlayground: true,
  hasAuditorium: false,

  /* ---------- SEO & Branding ---------- */
  metaTitle:
    "Netrokona Collectorate School · EIIN 138346 · Established 2016",
  metaDescription:
    "Netrokona Collectorate School (EIIN 138346) is a secondary school run by the district administration in Netrokona Sadar, Mymensingh Division, Bangladesh. Serving students in classes 6 to 10 since 2016.",
  metaKeywords:
    "Netrokona Collectorate School, NCS, EIIN 138346, secondary school Netrokona, Mymensingh school, classes 6-10, NCS Language Club",
  logoUrl: "",
  faviconUrl: "",
  ogImageUrl: "",

  /* ---------- System Preferences ---------- */
  maintenanceMode: false,
  admissionsOpen: true,
  allowContacts: true,
  autoVerifyUsers: false,
  showStatsPublicly: true,

  /* ---------- Principal ---------- */
  principalName: "",
  principalMessage: "",
};

type SettingsShape = typeof DEFAULT_SETTINGS;
type BooleanKey = {
  [K in keyof SettingsShape]: SettingsShape[K] extends boolean ? K : never;
}[keyof SettingsShape];
type NumberKey = {
  [K in keyof SettingsShape]: SettingsShape[K] extends number ? K : never;
}[keyof SettingsShape];

const SECTIONS = [
  { id: "general", label: "General", icon: Building2, tone: "blue" },
  { id: "contact", label: "Contact", icon: MapPin, tone: "emerald" },
  { id: "social", label: "Social", icon: Globe, tone: "indigo" },
  { id: "stats", label: "Stats", icon: BarChart3, tone: "amber" },
  { id: "facilities", label: "Facilities", icon: Wrench, tone: "rose" },
  { id: "seo", label: "SEO & Branding", icon: Palette, tone: "violet" },
  { id: "preferences", label: "Preferences", icon: SettingsIcon, tone: "cyan" },
  { id: "principal", label: "Principal", icon: UserCheck, tone: "orange" },
] as const;

type SectionId = (typeof SECTIONS)[number]["id"];

const REQUIRED_FIELDS: (keyof SettingsShape)[] = [
  "siteName",
  "shortName",
  "tagline",
  "motto",
  "eiin",
  "established",
  "phone",
  "email",
  "address",
];

const toneMap: Record<
  string,
  { bg: string; text: string; ring: string; glow: string; border: string }
> = {
  blue: {
    bg: "bg-blue-500/10",
    text: "text-blue-500",
    ring: "ring-blue-500/20",
    glow: "shadow-blue-500/20",
    border: "border-blue-500/30",
  },
  emerald: {
    bg: "bg-emerald-500/10",
    text: "text-emerald-500",
    ring: "ring-emerald-500/20",
    glow: "shadow-emerald-500/20",
    border: "border-emerald-500/30",
  },
  indigo: {
    bg: "bg-indigo-500/10",
    text: "text-indigo-500",
    ring: "ring-indigo-500/20",
    glow: "shadow-indigo-500/20",
    border: "border-indigo-500/30",
  },
  amber: {
    bg: "bg-amber-500/10",
    text: "text-amber-500",
    ring: "ring-amber-500/20",
    glow: "shadow-amber-500/20",
    border: "border-amber-500/30",
  },
  rose: {
    bg: "bg-rose-500/10",
    text: "text-rose-500",
    ring: "ring-rose-500/20",
    glow: "shadow-rose-500/20",
    border: "border-rose-500/30",
  },
  violet: {
    bg: "bg-violet-500/10",
    text: "text-violet-500",
    ring: "ring-violet-500/20",
    glow: "shadow-violet-500/20",
    border: "border-violet-500/30",
  },
  cyan: {
    bg: "bg-cyan-500/10",
    text: "text-cyan-500",
    ring: "ring-cyan-500/20",
    glow: "shadow-cyan-500/20",
    border: "border-cyan-500/30",
  },
  orange: {
    bg: "bg-orange-500/10",
    text: "text-orange-500",
    ring: "ring-orange-500/20",
    glow: "shadow-orange-500/20",
    border: "border-orange-500/30",
  },
};

/* ==========================================================================
 * SMALL PRIMITIVES
 * ========================================================================== */

function AnimatedToggle({
  checked,
  onChange,
  disabled,
  tone = "brand",
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
  tone?: "brand" | "emerald" | "amber" | "rose";
}) {
  const bg =
    tone === "emerald"
      ? "bg-emerald-500"
      : tone === "amber"
      ? "bg-amber-500"
      : tone === "rose"
      ? "bg-rose-500"
      : "bg-brand-500";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => !disabled && onChange(!checked)}
      disabled={disabled}
      className={`relative shrink-0 w-12 h-6 rounded-full transition-colors duration-300 ${
        checked ? bg : "bg-[var(--border)]"
      } ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"} ring-1 ring-inset ring-black/[0.04]`}
    >
      <motion.span
        animate={{ x: checked ? 24 : 2 }}
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
        className="absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-md"
      />
    </button>
  );
}

function SectionCard({
  id,
  icon: Icon,
  title,
  subtitle,
  tone,
  children,
  action,
}: {
  id: SectionId;
  icon: any;
  title: string;
  subtitle: string;
  tone: keyof typeof toneMap;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  const t = toneMap[tone];
  return (
    <motion.section
      id={`section-${id}`}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.6, ease: EASE }}
      className="relative p-6 sm:p-8 rounded-[2rem] border border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-xl shadow-xl shadow-black/[0.03] overflow-hidden scroll-mt-24"
    >
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.12] to-transparent pointer-events-none" />
      <div className="absolute -top-32 -right-32 w-72 h-72 rounded-full blur-3xl pointer-events-none opacity-60 ${t.bg}" />
      <div className="relative flex items-start justify-between gap-4 mb-6 pb-5 border-b border-[var(--border)]">
        <div className="flex items-start gap-3">
          <div
            className={`p-2.5 rounded-xl ${t.bg} ${t.text} ring-1 ring-inset ${t.ring} shrink-0`}
          >
            <Icon className="h-5 w-5" strokeWidth={2.5} />
          </div>
          <div>
            <h2 className="font-bold text-lg tracking-tight">{title}</h2>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--fg-muted)] mt-1">
              {subtitle}
            </p>
          </div>
        </div>
        {action}
      </div>
      <div className="relative">{children}</div>
    </motion.section>
  );
}

function FieldLabel({
  children,
  hint,
  required,
}: {
  children: React.ReactNode;
  hint?: string;
  required?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-2 ml-1 mb-1">
      <label className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)] inline-flex items-center gap-1.5">
        {children}
        {required && (
          <span className="text-rose-500 normal-case tracking-normal">*</span>
        )}
      </label>
      {hint && (
        <span className="text-[10px] font-medium text-[var(--fg-muted)]/70">
          {hint}
        </span>
      )}
    </div>
  );
}

function CharCounter({
  value,
  max,
}: {
  value: string;
  max: number;
}) {
  const len = (value || "").length;
  const near = len > max * 0.9;
  const over = len > max;
  return (
    <span
      className={`text-[10px] font-bold tabular-nums ${
        over
          ? "text-rose-500"
          : near
          ? "text-amber-500"
          : "text-[var(--fg-muted)]/60"
      }`}
    >
      {len}/{max}
    </span>
  );
}

function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  const handle = async () => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      toast.success("Copied to clipboard");
      setTimeout(() => setCopied(false), 1600);
    } catch {
      toast.error("Failed to copy");
    }
  };
  return (
    <button
      type="button"
      onClick={handle}
      disabled={!value}
      className="shrink-0 h-9 w-9 grid place-items-center rounded-lg border border-[var(--border)] bg-[var(--bg-soft)]/60 hover:bg-[var(--bg-soft)] hover:border-brand-500/40 text-[var(--fg-muted)] hover:text-brand-500 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
      aria-label="Copy"
    >
      <AnimatePresence mode="wait" initial={false}>
        {copied ? (
          <motion.span
            key="check"
            initial={{ scale: 0, rotate: -90 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0 }}
            transition={{ duration: 0.2 }}
          >
            <Check className="h-4 w-4" strokeWidth={3} />
          </motion.span>
        ) : (
          <motion.span
            key="copy"
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            transition={{ duration: 0.2 }}
          >
            <Copy className="h-4 w-4" strokeWidth={2} />
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}

/* ==========================================================================
 * MAIN COMPONENT
 * ========================================================================== */

export default function AdminSettings() {
  const [settings, setSettings] = useState<SettingsShape | null>(null);
  const [original, setOriginal] = useState<SettingsShape | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showReset, setShowReset] = useState(false);
  const [activeSection, setActiveSection] = useState<SectionId>("general");
  const [showSecrets, setShowSecrets] = useState<Record<string, boolean>>({});
  const importRef = useRef<HTMLInputElement>(null);

  /* ---------- Derived ---------- */

  const isDirty = useMemo(() => {
    if (!settings || !original) return false;
    return JSON.stringify(settings) !== JSON.stringify(original);
  }, [settings, original]);

  const completion = useMemo(() => {
    if (!settings) return 0;
    const filled = REQUIRED_FIELDS.filter(
      (k) => String(settings[k] ?? "").trim().length > 0
    );
    return Math.round((filled.length / REQUIRED_FIELDS.length) * 100);
  }, [settings]);

  const missingCount = useMemo(() => {
    if (!settings) return 0;
    return REQUIRED_FIELDS.filter(
      (k) => String(settings[k] ?? "").trim().length === 0
    ).length;
  }, [settings]);

  const dirtyFieldCount = useMemo(() => {
    if (!settings || !original) return 0;
    let count = 0;
    (Object.keys(settings) as (keyof SettingsShape)[]).forEach((k) => {
      if (settings[k] !== original[k]) count++;
    });
    return count;
  }, [settings, original]);

  /* ---------- Update ---------- */

  const update = useCallback(
    <K extends keyof SettingsShape>(key: K, value: SettingsShape[K]) => {
      setSettings((prev) => (prev ? { ...prev, [key]: value } : prev));
    },
    []
  );

  /* ---------- Load ---------- */

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const r = await api.get<any>("/api/settings");
        const raw = (r as any)?.data || (r as any) || {};
        const merged: SettingsShape = {
          ...DEFAULT_SETTINGS,
          ...raw,
        };
        if (mounted) {
          setSettings(merged);
          setOriginal(merged);
        }
      } catch (e: any) {
        toast.error(e?.message || "Failed to load settings");
        if (mounted) {
          setSettings(DEFAULT_SETTINGS);
          setOriginal(DEFAULT_SETTINGS);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }
    void load();
    return () => {
      mounted = false;
    };
  }, []);

  /* ---------- Save ---------- */

  const handleSave = useCallback(async () => {
    if (!settings || saving) return;
    setSaving(true);
    try {
      const { _id, ...payload } = settings as any;
      await api.put("/api/settings", payload);
      setOriginal(settings);
      toast.success("Settings saved successfully");
    } catch (e: any) {
      toast.error(e?.message || "Failed to save settings");
    } finally {
      setSaving(false);
    }
  }, [settings, saving]);

  /* ---------- Reset ---------- */

  const handleReset = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
    setShowReset(false);
    toast.success("Reset to recommended defaults");
  }, []);

  const handleRevert = useCallback(() => {
    if (original) {
      setSettings(original);
      toast.success("Reverted to last saved");
    }
  }, [original]);

  /* ---------- Export / Import ---------- */

  const handleExport = useCallback(() => {
    if (!settings) return;
    const blob = new Blob([JSON.stringify(settings, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ncs-settings-${new Date()
      .toISOString()
      .slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Exported settings JSON");
  }, [settings]);

  const handleImport = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        const merged: SettingsShape = { ...DEFAULT_SETTINGS, ...parsed };
        setSettings(merged);
        toast.success("Settings imported");
      } catch {
        toast.error("Invalid JSON file");
      } finally {
        if (importRef.current) importRef.current.value = "";
      }
    },
    []
  );

  /* ---------- Keyboard shortcut ---------- */

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (isDirty) void handleSave();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isDirty, handleSave]);

  /* ---------- Beforeunload ---------- */

  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [isDirty]);

  /* ---------- Scroll spy ---------- */

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) {
          const id = visible[0].target.id.replace("section-", "") as SectionId;
          setActiveSection(id);
        }
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: [0, 0.25, 0.5, 1] }
    );
    SECTIONS.forEach((s) => {
      const el = document.getElementById(`section-${s.id}`);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [loading]);

  const scrollToSection = useCallback((id: SectionId) => {
    const el = document.getElementById(`section-${id}`);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  /* ---------- Loading state ---------- */

  if (loading) {
    return (
      <div className="premium-page-shell relative max-w-7xl mx-auto space-y-8 pb-20 overflow-hidden">
        <div className="absolute inset-0 -z-10 pointer-events-none">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-brand-500/[0.05] rounded-full blur-[140px]" />
          <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-amber-500/[0.05] rounded-full blur-[140px]" />
        </div>
        <div className="relative overflow-hidden rounded-[2.5rem] border border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-xl p-8">
          <div className="flex items-center gap-4">
            <Loader2 className="h-8 w-8 text-brand-500 animate-spin" />
            <div>
              <div className="h-5 w-48 rounded-full bg-[var(--border)] animate-pulse" />
              <div className="h-3 w-72 rounded-full bg-[var(--border)] animate-pulse mt-2" />
            </div>
          </div>
        </div>
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="h-96 rounded-[2rem] border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md animate-pulse" />
          <div className="h-96 rounded-[2rem] border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md animate-pulse" />
          <div className="h-60 lg:col-span-2 rounded-[2rem] border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md animate-pulse" />
        </div>
      </div>
    );
  }

  if (!settings) {
    return (
      <div className="relative max-w-3xl mx-auto mt-12 py-24 text-center overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-red-500/[0.06] rounded-full blur-[100px] pointer-events-none" />
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, ease: EASE }}
          className="relative"
        >
          <div className="w-24 h-24 rounded-full bg-red-500/10 ring-1 ring-red-500/20 grid place-items-center mx-auto mb-6">
            <AlertTriangle className="h-10 w-10 text-red-500" strokeWidth={2.5} />
          </div>
          <h2 className="text-3xl font-black tracking-tight mb-3 text-[var(--fg)]">
            Failed to load settings
          </h2>
          <p className="text-sm font-medium text-[var(--fg-muted)] mb-8 max-w-sm mx-auto">
            We couldn't reach the server to fetch the platform configuration.
            Please check your connection and try again.
          </p>
          <Button
            onClick={() => window.location.reload()}
            variant="outline"
            className="h-11 px-6 rounded-xl font-bold hover:bg-[var(--bg-soft)]"
          >
            <RotateCcw className="h-4 w-4 mr-2" />
            Retry Connection
          </Button>
        </motion.div>
      </div>
    );
  }

  /* ==========================================================================
   * RENDER
   * ========================================================================== */

  return (
    <div className="premium-page-shell relative max-w-7xl mx-auto space-y-8 pb-32 overflow-visible">
      {/* Ambient Background */}
      <div className="fixed inset-0 -z-10 pointer-events-none">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-brand-500/[0.05] rounded-full blur-[140px]" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-amber-500/[0.04] rounded-full blur-[140px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-violet-500/[0.02] rounded-full blur-[160px]" />
      </div>

      {/* ============================== HEADER ============================== */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: EASE }}
        className="relative overflow-hidden rounded-[2.5rem] border border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-xl p-6 sm:p-8 shadow-2xl shadow-black/[0.04]"
      >
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand-500/50 to-transparent pointer-events-none" />
        <div className="absolute -top-32 -right-32 w-80 h-80 bg-brand-500/[0.08] rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-40 -left-20 w-72 h-72 bg-amber-500/[0.06] rounded-full blur-3xl pointer-events-none" />

        <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/20 ring-1 ring-inset ring-white/[0.06] text-[10px] font-black text-brand-600 dark:text-brand-400 uppercase tracking-[0.2em]">
                <Fingerprint className="h-3.5 w-3.5" strokeWidth={2.5} />
                EIIN {settings.eiin || "—"}
              </span>
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-[0.2em]">
                <Calendar className="h-3.5 w-3.5" strokeWidth={2.5} />
                Est. {settings.established || "—"}
              </span>
              <AnimatePresence>
                {isDirty && (
                  <motion.span
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-[10px] font-black text-amber-600 dark:text-amber-400 uppercase tracking-[0.2em]"
                  >
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inset-0 rounded-full bg-amber-500 animate-ping opacity-75" />
                      <span className="relative rounded-full h-2 w-2 bg-amber-500" />
                    </span>
                    {dirtyFieldCount} unsaved change{dirtyFieldCount === 1 ? "" : "s"}
                  </motion.span>
                )}
              </AnimatePresence>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-[1.05]">
              Platform{" "}
              <span className="bg-gradient-to-r from-brand-500 via-violet-500 to-amber-500 bg-clip-text text-transparent">
                Settings
              </span>
            </h1>
            <p className="text-sm sm:text-[15px] font-medium text-[var(--fg-muted)] mt-3 max-w-2xl leading-relaxed">
              Central configuration console for{" "}
              <strong className="text-[var(--fg)]">{settings.siteName}</strong>.
              Manage identity, contact details, social links, public stats,
              facilities, SEO, and system behaviour.
            </p>

            {/* Completion bar */}
            <div className="mt-6 flex items-center gap-4 max-w-md">
              <div className="relative flex-1 h-2 rounded-full bg-[var(--bg-soft)] overflow-hidden ring-1 ring-inset ring-black/[0.04]">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${completion}%` }}
                  transition={{ duration: 1, ease: EASE, delay: 0.3 }}
                  className={`absolute inset-y-0 left-0 rounded-full ${
                    completion === 100
                      ? "bg-gradient-to-r from-emerald-500 to-emerald-400"
                      : completion >= 60
                      ? "bg-gradient-to-r from-amber-500 to-amber-400"
                      : "bg-gradient-to-r from-rose-500 to-rose-400"
                  }`}
                />
              </div>
              <span className="text-xs font-black tabular-nums text-[var(--fg)] shrink-0">
                {completion}% complete
              </span>
            </div>
            {missingCount > 0 && (
              <p className="text-[11px] font-semibold text-amber-600 dark:text-amber-400 mt-2 flex items-center gap-1.5">
                <CircleAlert className="h-3.5 w-3.5" />
                {missingCount} required field{missingCount === 1 ? "" : "s"} missing
              </p>
            )}
          </div>

          {/* Header actions */}
          <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
            <Button
              onClick={handleSave}
              disabled={saving || !isDirty}
              size="lg"
              className="relative gradient-brand shadow-lg shadow-brand-500/25 hover:shadow-xl hover:shadow-brand-500/30 hover:scale-[1.02] transition-all duration-300 rounded-xl font-bold group overflow-hidden ring-1 ring-inset ring-white/20 h-12 px-6 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
            >
              <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
              {saving ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin relative" />
              ) : (
                <Save className="h-4 w-4 mr-2 relative" strokeWidth={2.5} />
              )}
              <span className="relative">
                {saving ? "Saving..." : isDirty ? "Save Changes" : "All Saved"}
              </span>
            </Button>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleRevert}
                disabled={!isDirty}
                className="flex-1 h-11 px-4 rounded-xl border border-[var(--border)] bg-[var(--bg-soft)]/60 hover:bg-[var(--bg-soft)] hover:border-brand-500/40 text-xs font-bold text-[var(--fg-muted)] hover:text-brand-500 transition-all disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2"
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={2.5} />
                Revert
              </button>
              <button
                type="button"
                onClick={() => setShowReset(true)}
                className="flex-1 h-11 px-4 rounded-xl border border-rose-500/20 bg-rose-500/[0.06] hover:bg-rose-500/[0.12] hover:border-rose-500/40 text-xs font-bold text-rose-600 dark:text-rose-400 transition-all inline-flex items-center justify-center gap-2"
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={2.5} />
                Reset
              </button>
            </div>

            <div className="hidden sm:flex items-center gap-1.5 justify-center text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--fg-muted)]/70">
              <Keyboard className="h-3 w-3" />
              <span>Press</span>
              <kbd className="px-1.5 py-0.5 rounded border border-[var(--border)] bg-[var(--bg-soft)] font-mono text-[10px] text-[var(--fg)]">
                ⌘S
              </kbd>
              <span>to save</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* ============================== SECTION NAV ============================== */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1, ease: EASE }}
        className="sticky top-4 z-30 rounded-2xl border border-[var(--border)] bg-[var(--card)]/80 backdrop-blur-xl p-2 shadow-lg shadow-black/[0.04] overflow-x-auto scrollbar-thin"
      >
        <div className="flex items-center gap-1 min-w-max">
          {SECTIONS.map((s) => {
            const Icon = s.icon;
            const active = activeSection === s.id;
            const t = toneMap[s.tone];
            return (
              <button
                key={s.id}
                onClick={() => scrollToSection(s.id)}
                className={`relative px-3.5 py-2 rounded-xl text-xs font-bold transition-all duration-200 inline-flex items-center gap-2 shrink-0 ${
                  active
                    ? `bg-[var(--bg-soft)] ${t.text} shadow-sm`
                    : "text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-[var(--bg-soft)]/60"
                }`}
              >
                <Icon className="h-3.5 w-3.5" strokeWidth={2.5} />
                <span>{s.label}</span>
                {active && (
                  <motion.span
                    layoutId="active-nav"
                    className={`absolute inset-0 rounded-xl ring-1 ring-inset ${t.ring} pointer-events-none`}
                    transition={{ type: "spring", stiffness: 500, damping: 40 }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </motion.div>

      {/* ============================== SECTIONS GRID ============================== */}
      <div className="grid gap-6">
        {/* -------------------- 1. GENERAL -------------------- */}
        <SectionCard
          id="general"
          icon={Building2}
          title="General Information"
          subtitle="Core identity of the institution"
          tone="blue"
        >
          <div className="grid md:grid-cols-2 gap-5">
            <div className="md:col-span-2">
              <FieldLabel required hint={`${settings.siteName.length}/80`}>
                <School className="h-3 w-3" /> School Name
              </FieldLabel>
              <Input
                value={settings.siteName}
                maxLength={80}
                onChange={(e) => update("siteName", e.target.value)}
                disabled={saving}
                className="h-12 bg-[var(--bg-soft)]/70 border-[var(--border)] focus:ring-2 focus:ring-brand-500/10 transition-all rounded-xl font-medium"
              />
            </div>

            <div>
              <FieldLabel hint="Short label for UI">Short Name</FieldLabel>
              <Input
                value={settings.shortName}
                maxLength={40}
                onChange={(e) => update("shortName", e.target.value)}
                disabled={saving}
                className="h-12 bg-[var(--bg-soft)]/70 border-[var(--border)] focus:ring-2 focus:ring-brand-500/10 transition-all rounded-xl font-medium"
              />
            </div>

            <div>
              <FieldLabel hint="EIIN Number">
                <Hash className="h-3 w-3" /> EIIN
              </FieldLabel>
              <Input
                value={settings.eiin}
                maxLength={10}
                onChange={(e) => update("eiin", e.target.value)}
                disabled={saving}
                className="h-12 bg-[var(--bg-soft)]/70 border-[var(--border)] focus:ring-2 focus:ring-brand-500/10 transition-all rounded-xl font-medium font-mono"
              />
            </div>

            <div className="md:col-span-2">
              <FieldLabel required>Tagline</FieldLabel>
              <Input
                value={settings.tagline}
                maxLength={120}
                onChange={(e) => update("tagline", e.target.value)}
                disabled={saving}
                className="h-12 bg-[var(--bg-soft)]/70 border-[var(--border)] focus:ring-2 focus:ring-brand-500/10 transition-all rounded-xl font-medium"
              />
              <div className="flex justify-end mt-1.5">
                <CharCounter value={settings.tagline} max={120} />
              </div>
            </div>

            <div>
              <FieldLabel hint="Displayed as a badge">Motto</FieldLabel>
              <Input
                value={settings.motto}
                maxLength={60}
                onChange={(e) => update("motto", e.target.value)}
                disabled={saving}
                className="h-12 bg-[var(--bg-soft)]/70 border-[var(--border)] focus:ring-2 focus:ring-brand-500/10 transition-all rounded-xl font-medium"
              />
            </div>

            <div>
              <FieldLabel hint="YYYY">
                <Calendar className="h-3 w-3" /> Established
              </FieldLabel>
              <Input
                value={settings.established}
                maxLength={4}
                onChange={(e) =>
                  update("established", e.target.value.replace(/\D/g, ""))
                }
                disabled={saving}
                className="h-12 bg-[var(--bg-soft)]/70 border-[var(--border)] focus:ring-2 focus:ring-brand-500/10 transition-all rounded-xl font-medium font-mono"
              />
            </div>
          </div>
        </SectionCard>

        {/* -------------------- 2. CONTACT -------------------- */}
        <SectionCard
          id="contact"
          icon={MapPin}
          title="Contact Information"
          subtitle="How parents and visitors reach the school"
          tone="emerald"
        >
          <div className="grid md:grid-cols-2 gap-5">
            <div>
              <FieldLabel required hint="With country code">
                <Phone className="h-3 w-3" /> Phone
              </FieldLabel>
              <Input
                value={settings.phone}
                onChange={(e) => update("phone", e.target.value)}
                disabled={saving}
                className="h-12 bg-[var(--bg-soft)]/70 border-[var(--border)] focus:ring-2 focus:ring-emerald-500/10 transition-all rounded-xl font-medium"
              />
            </div>

            <div>
              <FieldLabel required>
                <Mail className="h-3 w-3" /> Email
              </FieldLabel>
              <Input
                type="email"
                value={settings.email}
                onChange={(e) => update("email", e.target.value)}
                disabled={saving}
                className="h-12 bg-[var(--bg-soft)]/70 border-[var(--border)] focus:ring-2 focus:ring-emerald-500/10 transition-all rounded-xl font-medium"
              />
            </div>

            <div className="md:col-span-2">
              <FieldLabel required hint={`${settings.address.length}/240`}>
                Address
              </FieldLabel>
              <Textarea
                value={settings.address}
                maxLength={240}
                onChange={(e) => update("address", e.target.value)}
                rows={3}
                disabled={saving}
                className="p-4 rounded-xl border border-[var(--border)] bg-[var(--bg-soft)]/70 text-sm font-medium outline-none hover:border-emerald-500/30 focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/10 transition-all resize-none leading-relaxed"
              />
              <div className="flex justify-end mt-1.5">
                <CharCounter value={settings.address} max={240} />
              </div>
            </div>

            <div className="md:col-span-2">
              <FieldLabel hint="Google Maps or similar">
                <Compass className="h-3 w-3" /> Map URL
              </FieldLabel>
              <div className="flex gap-2">
                <Input
                  value={settings.mapUrl}
                  onChange={(e) => update("mapUrl", e.target.value)}
                  disabled={saving}
                  className="flex-1 h-12 bg-[var(--bg-soft)]/70 border-[var(--border)] focus:ring-2 focus:ring-emerald-500/10 transition-all rounded-xl font-medium font-mono text-xs"
                />
                <CopyButton value={settings.mapUrl} />
                {settings.mapUrl && (
                  <a
                    href={settings.mapUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="shrink-0 h-9 w-9 grid place-items-center rounded-lg border border-[var(--border)] bg-[var(--bg-soft)]/60 hover:bg-[var(--bg-soft)] hover:border-emerald-500/40 text-[var(--fg-muted)] hover:text-emerald-500 transition-all"
                    aria-label="Open map"
                  >
                    <ExternalLink className="h-4 w-4" strokeWidth={2} />
                  </a>
                )}
              </div>
            </div>

            <div className="md:col-span-2">
              <FieldLabel hint="When the office / school is open">
                <Clock className="h-3 w-3" /> Office Hours
              </FieldLabel>
              <Input
                value={settings.officeHours}
                onChange={(e) => update("officeHours", e.target.value)}
                disabled={saving}
                className="h-12 bg-[var(--bg-soft)]/70 border-[var(--border)] focus:ring-2 focus:ring-emerald-500/10 transition-all rounded-xl font-medium"
              />
            </div>
          </div>
        </SectionCard>

        {/* -------------------- 3. SOCIAL -------------------- */}
        <SectionCard
          id="social"
          icon={Globe}
          title="Social Media Links"
          subtitle="Connect the website to social platforms"
          tone="indigo"
        >
          <div className="grid md:grid-cols-2 gap-5">
            {[
              {
                key: "facebook" as const,
                icon: Facebook,
                label: "Facebook URL",
                placeholder: "https://facebook.com/...",
                tone: "text-blue-500",
              },
              {
                key: "youtube" as const,
                icon: Youtube,
                label: "YouTube URL",
                placeholder: "https://youtube.com/...",
                tone: "text-red-500",
              },
              {
                key: "twitter" as const,
                icon: Twitter,
                label: "X / Twitter URL",
                placeholder: "https://x.com/...",
                tone: "text-slate-600 dark:text-slate-300",
              },
              {
                key: "instagram" as const,
                icon: Instagram,
                label: "Instagram URL",
                placeholder: "https://instagram.com/...",
                tone: "text-pink-500",
              },
              {
                key: "linkedin" as const,
                icon: Linkedin,
                label: "LinkedIn URL",
                placeholder: "https://linkedin.com/...",
                tone: "text-blue-600",
              },
              {
                key: "whatsapp" as const,
                icon: MessageCircle,
                label: "WhatsApp URL",
                placeholder: "https://wa.me/880...",
                tone: "text-emerald-500",
              },
            ].map(({ key, icon: Icon, label, placeholder, tone }) => (
              <div key={key}>
                <FieldLabel>
                  <Icon className={`h-3 w-3 ${tone}`} /> {label}
                </FieldLabel>
                <div className="flex gap-2">
                  <Input
                    value={settings[key] as string}
                    onChange={(e) => update(key, e.target.value)}
                    disabled={saving}
                    placeholder={placeholder}
                    className="flex-1 h-12 bg-[var(--bg-soft)]/70 border-[var(--border)] focus:ring-2 focus:ring-indigo-500/10 transition-all rounded-xl font-medium font-mono text-xs"
                  />
                  <CopyButton value={settings[key] as string} />
                </div>
              </div>
            ))}
          </div>
        </SectionCard>

        {/* -------------------- 4. STATS -------------------- */}
        <SectionCard
          id="stats"
          icon={BarChart3}
          title="Institution Statistics"
          subtitle="Public-facing numbers shown across the site"
          tone="amber"
          action={
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[10px] font-black uppercase tracking-[0.14em]">
              <TrendingUp className="h-3 w-3" strokeWidth={3} />
              Live Preview
            </span>
          }
        >
          {/* Live preview strip */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
            {[
              { label: "Students", value: settings.totalStudents, icon: Users, suffix: "+" },
              { label: "Teachers", value: settings.totalTeachers, icon: GraduationCap, suffix: "" },
              { label: "Classrooms", value: settings.totalClassrooms, icon: BookOpen, suffix: "" },
              { label: "Land (dec)", value: settings.landDecimals, icon: Home, suffix: "" },
              { label: "Playground (dec)", value: settings.playgroundDecimals, icon: Trophy, suffix: "" },
              { label: "Floor (sqft)", value: settings.floorSpaceSqFt, icon: Building2, suffix: "" },
            ].map((s) => {
              const Icon = s.icon;
              return (
                <div
                  key={s.label}
                  className="relative p-3 rounded-xl border border-[var(--border)] bg-[var(--bg-soft)]/50 overflow-hidden group hover:border-amber-500/30 transition-colors"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-amber-500/[0.03] to-transparent pointer-events-none" />
                  <Icon className="h-3.5 w-3.5 text-amber-500 mb-1.5" strokeWidth={2.5} />
                  <div className="text-[10px] font-black uppercase tracking-[0.1em] text-[var(--fg-muted)] mb-0.5">
                    {s.label}
                  </div>
                  <div className="text-lg font-black tabular-nums text-[var(--fg)] leading-none">
                    {Number(s.value).toLocaleString()}
                    {s.suffix}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {[
              { key: "totalStudents" as NumberKey, label: "Total Students", icon: Users, min: 0 },
              { key: "totalTeachers" as NumberKey, label: "Total Teachers", icon: GraduationCap, min: 0 },
              { key: "totalClassrooms" as NumberKey, label: "Classrooms", icon: BookOpen, min: 0 },
              { key: "landDecimals" as NumberKey, label: "Land (decimals)", icon: Home, min: 0 },
              { key: "playgroundDecimals" as NumberKey, label: "Playground (decimals)", icon: Trophy, min: 0 },
              { key: "floorSpaceSqFt" as NumberKey, label: "Floor Space (sq ft)", icon: Building2, min: 0 },
            ].map(({ key, label, icon: Icon, min }) => (
              <div key={key}>
                <FieldLabel>
                  <Icon className="h-3 w-3" /> {label}
                </FieldLabel>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      update(
                        key,
                        Math.max(min, Number(settings[key]) - 1) as any
                      )
                    }
                    disabled={saving}
                    className="shrink-0 h-12 w-10 rounded-xl border border-[var(--border)] bg-[var(--bg-soft)]/70 hover:bg-[var(--bg-soft)] hover:border-amber-500/40 text-[var(--fg-muted)] hover:text-amber-500 transition-all font-black disabled:opacity-50"
                  >
                    −
                  </button>
                  <Input
                    type="number"
                    value={String(settings[key])}
                    onChange={(e) =>
                      update(key, Number(e.target.value || 0) as any)
                    }
                    disabled={saving}
                    min={min}
                    step={key === "landDecimals" || key === "playgroundDecimals" ? 0.5 : 1}
                    className="flex-1 h-12 bg-[var(--bg-soft)]/70 border-[var(--border)] focus:ring-2 focus:ring-amber-500/10 transition-all rounded-xl font-medium text-center font-mono"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      update(key, (Number(settings[key]) + 1) as any)
                    }
                    disabled={saving}
                    className="shrink-0 h-12 w-10 rounded-xl border border-[var(--border)] bg-[var(--bg-soft)]/70 hover:bg-[var(--bg-soft)] hover:border-amber-500/40 text-[var(--fg-muted)] hover:text-amber-500 transition-all font-black disabled:opacity-50"
                  >
                    +
                  </button>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>

        {/* -------------------- 5. FACILITIES -------------------- */}
        <SectionCard
          id="facilities"
          icon={Wrench}
          title="Facilities & Features"
          subtitle="Toggle which facilities the school offers"
          tone="rose"
        >
          <div className="grid md:grid-cols-2 gap-3">
            {[
              {
                key: "wheelchairAccessible" as BooleanKey,
                icon: Accessibility,
                title: "Wheelchair Accessible",
                desc: "Accessible entrance and parking lot",
              },
              {
                key: "hasLibrary" as BooleanKey,
                icon: Library,
                title: "Library",
                desc: "Dedicated reading and reference room",
              },
              {
                key: "hasScienceLab" as BooleanKey,
                icon: FlaskConical,
                title: "Science Laboratory",
                desc: "Physics, chemistry, and biology labs",
              },
              {
                key: "hasComputerLab" as BooleanKey,
                icon: Monitor,
                title: "Computer Laboratory",
                desc: "IT-enabled teaching facility",
              },
              {
                key: "hasPlayground" as BooleanKey,
                icon: Trophy,
                title: "Playground",
                desc: "40.5 decimal sports ground",
              },
              {
                key: "hasAuditorium" as BooleanKey,
                icon: Sparkles,
                title: "Auditorium",
                desc: "Indoor event and assembly space",
              },
            ].map(({ key, icon: Icon, title, desc }) => {
              const active = Boolean(settings[key]);
              return (
                <motion.div
                  key={key}
                  whileHover={{ y: -2 }}
                  transition={{ duration: 0.2 }}
                  className={`relative p-4 rounded-xl border transition-all ${
                    active
                      ? "border-rose-500/30 bg-rose-500/[0.04]"
                      : "border-[var(--border)] bg-[var(--bg-soft)]/40"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`shrink-0 p-2 rounded-lg transition-colors ${
                        active
                          ? "bg-rose-500/15 text-rose-500"
                          : "bg-[var(--bg-soft)] text-[var(--fg-muted)]"
                      }`}
                    >
                      <Icon className="h-4 w-4" strokeWidth={2.5} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-sm">{title}</div>
                      <div className="text-[11px] font-medium text-[var(--fg-muted)] mt-0.5 leading-snug">
                        {desc}
                      </div>
                    </div>
                    <AnimatedToggle
                      checked={active}
                      onChange={(v) => update(key, v as any)}
                      disabled={saving}
                      tone="rose"
                    />
                  </div>
                </motion.div>
              );
            })}
          </div>
        </SectionCard>

        {/* -------------------- 6. SEO & BRANDING -------------------- */}
        <SectionCard
          id="seo"
          icon={Palette}
          title="SEO & Branding"
          subtitle="Search engine metadata and visual assets"
          tone="violet"
        >
          <div className="grid md:grid-cols-2 gap-5">
            <div className="md:col-span-2">
              <FieldLabel hint="Appears in browser tab and search results">
                <Search className="h-3 w-3" /> Meta Title
              </FieldLabel>
              <Input
                value={settings.metaTitle}
                maxLength={70}
                onChange={(e) => update("metaTitle", e.target.value)}
                disabled={saving}
                className="h-12 bg-[var(--bg-soft)]/70 border-[var(--border)] focus:ring-2 focus:ring-violet-500/10 transition-all rounded-xl font-medium"
              />
              <div className="flex justify-between mt-1.5">
                <span className="text-[10px] text-[var(--fg-muted)]/70">
                  Recommended: 50–60 characters
                </span>
                <CharCounter value={settings.metaTitle} max={70} />
              </div>
            </div>

            <div className="md:col-span-2">
              <FieldLabel hint="140–160 chars recommended">
                <FileText className="h-3 w-3" /> Meta Description
              </FieldLabel>
              <Textarea
                value={settings.metaDescription}
                maxLength={200}
                onChange={(e) => update("metaDescription", e.target.value)}
                rows={3}
                disabled={saving}
                className="p-4 rounded-xl border border-[var(--border)] bg-[var(--bg-soft)]/70 text-sm font-medium outline-none hover:border-violet-500/30 focus:border-violet-500/50 focus:ring-2 focus:ring-violet-500/10 transition-all resize-none leading-relaxed"
              />
              <div className="flex justify-between mt-1.5">
                <span className="text-[10px] text-[var(--fg-muted)]/70">
                  Recommended: 140–160 characters
                </span>
                <CharCounter value={settings.metaDescription} max={200} />
              </div>
            </div>

            <div className="md:col-span-2">
              <FieldLabel hint="Comma separated">
                <Hash className="h-3 w-3" /> Meta Keywords
              </FieldLabel>
              <Input
                value={settings.metaKeywords}
                onChange={(e) => update("metaKeywords", e.target.value)}
                disabled={saving}
                className="h-12 bg-[var(--bg-soft)]/70 border-[var(--border)] focus:ring-2 focus:ring-violet-500/10 transition-all rounded-xl font-medium"
              />
            </div>

            {[
              {
                key: "logoUrl" as const,
                icon: ImageIcon,
                label: "Logo URL",
                hint: "Used in header and favicon",
                placeholder: "https://i.ibb.co.com/...",
              },
              {
                key: "faviconUrl" as const,
                icon: Star,
                label: "Favicon URL",
                hint: "32x32 or 64x64 recommended",
                placeholder: "https://...",
              },
              {
                key: "ogImageUrl" as const,
                icon: Layers,
                label: "OG Image URL",
                hint: "1200x630 recommended for social",
                placeholder: "https://...",
              },
            ].map(({ key, icon: Icon, label, hint, placeholder }) => (
              <div key={key} className={key === "ogImageUrl" ? "md:col-span-2" : ""}>
                <FieldLabel hint={hint}>
                  <Icon className="h-3 w-3" /> {label}
                </FieldLabel>
                <div className="flex gap-2">
                  <Input
                    value={settings[key]}
                    onChange={(e) => update(key, e.target.value)}
                    disabled={saving}
                    placeholder={placeholder}
                    className="flex-1 h-12 bg-[var(--bg-soft)]/70 border-[var(--border)] focus:ring-2 focus:ring-violet-500/10 transition-all rounded-xl font-medium font-mono text-xs"
                  />
                  <CopyButton value={settings[key]} />
                </div>
              </div>
            ))}
          </div>
        </SectionCard>

        {/* -------------------- 7. PREFERENCES -------------------- */}
        <SectionCard
          id="preferences"
          icon={SettingsIcon}
          title="System Preferences"
          subtitle="Global behaviour toggles for the platform"
          tone="cyan"
        >
          <div className="grid md:grid-cols-2 gap-3">
            {[
              {
                key: "maintenanceMode" as BooleanKey,
                icon: Lock,
                title: "Maintenance Mode",
                desc: "Show a maintenance page to non-admins",
                tone: "rose" as const,
              },
              {
                key: "admissionsOpen" as BooleanKey,
                icon: Unlock,
                title: "Admissions Open",
                desc: "Accept new admission applications",
                tone: "emerald" as const,
              },
              {
                key: "allowContacts" as BooleanKey,
                icon: MessageCircle,
                title: "Allow Contact Messages",
                desc: "Let visitors submit the contact form",
                tone: "brand" as const,
              },
              {
                key: "autoVerifyUsers" as BooleanKey,
                icon: ShieldCheck,
                title: "Auto-Verify Users",
                desc: "Skip email verification for new accounts",
                tone: "amber" as const,
              },
              {
                key: "showStatsPublicly" as BooleanKey,
                icon: Eye,
                title: "Show Stats Publicly",
                desc: "Display school statistics on the public site",
                tone: "brand" as const,
              },
            ].map(({ key, icon: Icon, title, desc, tone }) => {
              const active = Boolean(settings[key]);
              return (
                <motion.div
                  key={key}
                  whileHover={{ y: -2 }}
                  transition={{ duration: 0.2 }}
                  className={`relative p-4 rounded-xl border transition-all ${
                    active
                      ? "border-cyan-500/30 bg-cyan-500/[0.04]"
                      : "border-[var(--border)] bg-[var(--bg-soft)]/40"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`shrink-0 p-2 rounded-lg transition-colors ${
                        active
                          ? "bg-cyan-500/15 text-cyan-500"
                          : "bg-[var(--bg-soft)] text-[var(--fg-muted)]"
                      }`}
                    >
                      <Icon className="h-4 w-4" strokeWidth={2.5} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-sm">{title}</div>
                      <div className="text-[11px] font-medium text-[var(--fg-muted)] mt-0.5 leading-snug">
                        {desc}
                      </div>
                    </div>
                    <AnimatedToggle
                      checked={active}
                      onChange={(v) => update(key, v as any)}
                      disabled={saving}
                      tone={tone}
                    />
                  </div>
                </motion.div>
              );
            })}
          </div>
        </SectionCard>

        {/* -------------------- 8. PRINCIPAL -------------------- */}
        <SectionCard
          id="principal"
          icon={UserCheck}
          title="Principal"
          subtitle="Head of institution and welcome message"
          tone="orange"
        >
          <div className="grid md:grid-cols-2 gap-5">
            <div>
              <FieldLabel>Principal Name</FieldLabel>
              <Input
                value={settings.principalName}
                maxLength={80}
                onChange={(e) => update("principalName", e.target.value)}
                disabled={saving}
                placeholder="Full name"
                className="h-12 bg-[var(--bg-soft)]/70 border-[var(--border)] focus:ring-2 focus:ring-orange-500/10 transition-all rounded-xl font-medium"
              />
            </div>

            <div className="md:col-span-2">
              <FieldLabel hint={`${settings.principalMessage.length}/400`}>
                Welcome Message
              </FieldLabel>
              <Textarea
                value={settings.principalMessage}
                maxLength={400}
                onChange={(e) => update("principalMessage", e.target.value)}
                rows={4}
                disabled={saving}
                placeholder="A short message from the Principal shown on the About page..."
                className="p-4 rounded-xl border border-[var(--border)] bg-[var(--bg-soft)]/70 text-sm font-medium outline-none hover:border-orange-500/30 focus:border-orange-500/50 focus:ring-2 focus:ring-orange-500/10 transition-all resize-none leading-relaxed"
              />
              <div className="flex justify-end mt-1.5">
                <CharCounter value={settings.principalMessage} max={400} />
              </div>
            </div>
          </div>
        </SectionCard>
      </div>

      {/* ============================== ACTIONS ============================== */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, ease: EASE }}
        className="grid sm:grid-cols-3 gap-3"
      >
        <button
          type="button"
          onClick={handleExport}
          className="group relative p-5 rounded-2xl border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md hover:border-emerald-500/40 hover:bg-emerald-500/[0.04] transition-all text-left overflow-hidden"
        >
          <Download className="h-5 w-5 text-emerald-500 mb-2 group-hover:scale-110 transition-transform" strokeWidth={2.5} />
          <div className="font-bold text-sm">Export Settings</div>
          <div className="text-[11px] font-medium text-[var(--fg-muted)] mt-1">
            Download a JSON backup of all settings
          </div>
        </button>

        <button
          type="button"
          onClick={() => importRef.current?.click()}
          className="group relative p-5 rounded-2xl border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md hover:border-violet-500/40 hover:bg-violet-500/[0.04] transition-all text-left overflow-hidden"
        >
          <Upload className="h-5 w-5 text-violet-500 mb-2 group-hover:scale-110 transition-transform" strokeWidth={2.5} />
          <div className="font-bold text-sm">Import Settings</div>
          <div className="text-[11px] font-medium text-[var(--fg-muted)] mt-1">
            Restore settings from a JSON file
          </div>
          <input
            ref={importRef}
            type="file"
            accept="application/json"
            onChange={handleImport}
            className="hidden"
          />
        </button>

        <button
          type="button"
          onClick={() => setShowReset(true)}
          className="group relative p-5 rounded-2xl border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md hover:border-rose-500/40 hover:bg-rose-500/[0.04] transition-all text-left overflow-hidden"
        >
          <RotateCcw className="h-5 w-5 text-rose-500 mb-2 group-hover:scale-110 group-hover:-rotate-90 transition-transform" strokeWidth={2.5} />
          <div className="font-bold text-sm">Reset to Defaults</div>
          <div className="text-[11px] font-medium text-[var(--fg-muted)] mt-1">
            Restore all fields to recommended values
          </div>
        </button>
      </motion.div>

      {/* ============================== STICKY SAVE BAR ============================== */}
      <AnimatePresence>
        {isDirty && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ type: "spring", stiffness: 400, damping: 35 }}
            className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-3xl"
          >
            <div className="relative rounded-2xl border border-[var(--border)] bg-[var(--card)]/95 backdrop-blur-2xl shadow-2xl shadow-black/20 p-3 flex items-center gap-3 overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-amber-500/[0.06] via-transparent to-brand-500/[0.06] pointer-events-none" />
              <div className="relative flex items-center gap-2.5 px-2">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inset-0 rounded-full bg-amber-500 animate-ping opacity-75" />
                  <span className="relative rounded-full h-2.5 w-2.5 bg-amber-500" />
                </span>
                <div className="hidden sm:block">
                  <div className="text-xs font-black uppercase tracking-[0.14em] text-amber-600 dark:text-amber-400">
                    Unsaved Changes
                  </div>
                  <div className="text-[10px] font-medium text-[var(--fg-muted)]">
                    {dirtyFieldCount} field{dirtyFieldCount === 1 ? "" : "s"} modified
                  </div>
                </div>
              </div>
              <div className="flex-1" />
              <button
                type="button"
                onClick={handleRevert}
                className="h-10 px-4 rounded-xl border border-[var(--border)] bg-[var(--bg-soft)]/60 hover:bg-[var(--bg-soft)] text-xs font-bold text-[var(--fg-muted)] hover:text-[var(--fg)] transition-all"
              >
                Revert
              </button>
              <Button
                onClick={handleSave}
                disabled={saving}
                className="relative gradient-brand h-10 px-5 rounded-xl font-bold text-sm shadow-lg shadow-brand-500/25 hover:scale-[1.02] transition-all ring-1 ring-inset ring-white/20 overflow-hidden group"
              >
                <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                {saving ? (
                  <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />
                ) : (
                  <Save className="h-4 w-4 mr-1.5" strokeWidth={2.5} />
                )}
                <span className="relative">Save Now</span>
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ============================== RESET MODAL ============================== */}
      <AnimatePresence>
        {showReset && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 grid place-items-center bg-black/50 backdrop-blur-sm p-4"
            onClick={() => setShowReset(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 10, opacity: 0 }}
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md rounded-3xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-2xl overflow-hidden"
            >
              <div className="absolute -top-20 -right-20 w-40 h-40 bg-rose-500/20 rounded-full blur-3xl pointer-events-none" />
              <div className="relative w-14 h-14 rounded-2xl bg-rose-500/15 text-rose-500 grid place-items-center mb-4">
                <AlertTriangle className="h-6 w-6" strokeWidth={2.5} />
              </div>
              <h3 className="relative text-xl font-black tracking-tight mb-2">
                Reset all settings?
              </h3>
              <p className="relative text-sm text-[var(--fg-muted)] leading-relaxed mb-6">
                This will replace all fields with recommended defaults for
                Netrokona Collectorate School. Unsaved changes will be lost.
                You can still review before saving.
              </p>
              <div className="relative flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowReset(false)}
                  className="flex-1 h-11 rounded-xl border border-[var(--border)] bg-[var(--bg-soft)]/60 hover:bg-[var(--bg-soft)] text-sm font-bold transition-all"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="flex-1 h-11 rounded-xl bg-gradient-to-r from-rose-500 to-rose-600 hover:from-rose-600 hover:to-rose-700 text-white text-sm font-bold shadow-lg shadow-rose-500/25 transition-all hover:scale-[1.02]"
                >
                  Yes, Reset
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
