"use client";

/* Aurum Prime X dashboard layer — premium navy, emerald, gold and cream design. */

/* ==========================================================================
 *  NETROKONA COLLECTORATE SCHOOL — MEMBER DASHBOARD (AURUM PRIME · FINAL)
 *  ==========================================================================
 *  File: src/app/dashboard/member/page.tsx
 *  Institution: Netrokona Collectorate School (EIIN 138346 · est. 2016)
 *  Language: 100% English
 *  Aesthetic: Navy · Emerald · Gold · Cream
 *  ========================================================================== */

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-session";
import { authClient } from "@/lib/auth-client";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { toast } from "sonner";
import {
  User,
  Mail,
  MapPin,
  Phone,
  Sparkles,
  BadgeCheck,
  ShieldCheck,
  GraduationCap,
  Users,
  BookOpen,
  Award,
  Calendar,
  Bell,
  FileText,
  Settings,
  LogOut,
  Copy,
  Check,
  Edit3,
  Clock,
  Activity,
  ChevronRight,
  ArrowRight,
  Building2,
  Lock,
  KeyRound,
  Fingerprint,
  Globe,
  Hash,
  Zap,
  RefreshCw,
  ImageIcon,
  Trophy,
  Sun,
  Moon,
  Laptop,
  Smartphone,
  Monitor,
  MapPinned,
  CalendarDays,
  Megaphone,
  Star,
  Heart,
  Download,
  Trash2,
  ToggleLeft,
  ToggleRight,
  Send,
  MessageSquare,
  HelpCircle,
  ExternalLink,
  ShieldAlert,
  Eye,
  EyeOff,
  Fingerprint as FingerIcon,
  LogIn,
  UserCheck,
  AtSign,
  Briefcase,
  TrendingUp,
  Palette,
  Languages,
  MailCheck,
  Rss,
  Wand2,
} from "lucide-react";

/* ==========================================================================
 *  SECTION 1: CONSTANTS
 *  ========================================================================== */

const EASE = [0.22, 1, 0.36, 1] as const;
const PREFS_KEY = "ncs-member-prefs-v1";

const SCHOOL = {
  name: "Netrokona Collectorate School",
  short: "Netrokona Collectorate",
  eiin: "138346",
  established: "2016",
  classes: "6 – 10",
  motto: "Knowledge · Discipline · Service",
  managedBy: "Netrokona District Administration",
  email: "netrakonacollectorate2016@gmail.com",
  phone: "+880 1793-716822",
  address:
    "Old Collectorate Premises, Moktarpur, Netrokona Sadar (Ward 07), Netrokona 2400",
  facebook:
    "https://www.facebook.com/p/Netrakona-Collectorate-School-100063856718814/",
  stats: {
    students: 600,
    teachers: 19,
    classrooms: 14,
    years: Math.max(1, new Date().getFullYear() - 2016),
  },
};

const QUICK_ACTIONS = [
  {
    href: "/notices",
    label: "Notices",
    description: "Latest updates",
    icon: Bell,
    tone: "brand",
  },
  {
    href: "/events",
    label: "Events",
    description: "Upcoming",
    icon: Calendar,
    tone: "amber",
  },
  {
    href: "/blog",
    label: "Articles",
    description: "News & stories",
    icon: FileText,
    tone: "blue",
  },
  {
    href: "/gallery",
    label: "Gallery",
    description: "Campus photos",
    icon: ImageIcon,
    tone: "emerald",
  },
  {
    href: "/teachers",
    label: "Faculty",
    description: "Meet educators",
    icon: Users,
    tone: "purple",
  },
  {
    href: "/contact",
    label: "Contact",
    description: "Reach the school",
    icon: MessageSquare,
    tone: "rose",
  },
] as const;

const RECENT_ACTIVITY = [
  {
    icon: Bell,
    title: "New notice published",
    description: "Annual Exam Schedule 2026 released",
    time: "2 hours ago",
    tone: "brand",
  },
  {
    icon: Calendar,
    title: "Upcoming event",
    description: "Annual Sports Day on March 15",
    time: "1 day ago",
    tone: "amber",
  },
  {
    icon: FileText,
    title: "Article added",
    description: "NCS Language Club hosts debate competition",
    time: "3 days ago",
    tone: "blue",
  },
  {
    icon: Trophy,
    title: "Achievement unlocked",
    description: "School ranked #1 in Netrokona district",
    time: "1 week ago",
    tone: "emerald",
  },
] as const;

const RECENT_LOGINS = [
  {
    device: "Chrome on Windows 11",
    icon: Monitor,
    location: "Netrokona, Bangladesh",
    time: "Active now",
    current: true,
  },
  {
    device: "Safari on iPhone 15",
    icon: Smartphone,
    location: "Dhaka, Bangladesh",
    time: "2 days ago",
    current: false,
  },
  {
    device: "Chrome on MacBook Pro",
    icon: Laptop,
    location: "Mymensingh, Bangladesh",
    time: "1 week ago",
    current: false,
  },
] as const;

const NOTIFICATION_PREFS = [
  {
    key: "notices",
    label: "New Notices",
    description: "Get notified when a new notice is published",
    icon: Bell,
    default: true,
    tone: "brand",
  },
  {
    key: "events",
    label: "Event Reminders",
    description: "Upcoming school events and activities",
    icon: Calendar,
    default: true,
    tone: "amber",
  },
  {
    key: "articles",
    label: "News Articles",
    description: "New stories and announcements from school",
    icon: FileText,
    default: false,
    tone: "blue",
  },
  {
    key: "achievements",
    label: "Achievements",
    description: "Celebrate school and student achievements",
    icon: Trophy,
    default: true,
    tone: "emerald",
  },
  {
    key: "newsletter",
    label: "Weekly Newsletter",
    description: "A curated digest of everything from this week",
    icon: Rss,
    default: false,
    tone: "purple",
  },
] as const;

const UPCOMING_EVENTS = [
  {
    title: "Annual Sports Day 2026",
    date: "March 15, 2026",
    location: "Main Playground",
    icon: Trophy,
    tone: "amber",
  },
  {
    title: "Parent-Teacher Meeting",
    date: "March 22, 2026",
    location: "Classroom Hall",
    icon: Users,
    tone: "brand",
  },
  {
    title: "Science Fair 2026",
    date: "April 5, 2026",
    location: "Main Auditorium",
    icon: Wand2,
    tone: "emerald",
  },
] as const;

const RECENT_NOTICES = [
  {
    title: "Exam Schedule for Classes 6–10 Released",
    category: "Exam",
    time: "2h ago",
    tone: "brand",
  },
  {
    title: "Admission Open for 2026 Academic Year",
    category: "Admission",
    time: "1d ago",
    tone: "amber",
  },
  {
    title: "NCS Language Club Wins District Championship",
    category: "Achievement",
    time: "3d ago",
    tone: "emerald",
  },
] as const;

/* ==========================================================================
 *  SECTION 2: MAIN COMPONENT
 *  ========================================================================== */

export default function MemberDashboard() {
  const router = useRouter();
  const { user } = useAuth() as any;
  const prefersReducedMotion = useReducedMotion() ?? false;

  /* -------------------- State -------------------- */
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [prefs, setPrefs] = useState<Record<string, boolean>>({});
  const [mounted, setMounted] = useState(false);
  const [showFullActivity, setShowFullActivity] = useState(false);

  /* -------------------- Mount: load persisted prefs -------------------- */
  useEffect(() => {
    setMounted(true);
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      if (raw) {
        setPrefs(JSON.parse(raw));
      } else {
        const defaults: Record<string, boolean> = {};
        NOTIFICATION_PREFS.forEach((p) => {
          defaults[p.key] = p.default;
        });
        setPrefs(defaults);
      }
    } catch {
      /* noop */
    }
  }, []);

  /* -------------------- Derived -------------------- */
  const userName = user?.name || "Member";
  const userEmail = user?.email || "";
  const userPhone = user?.phone || "";
  const userAddress = user?.address || "";
  const userRole = user?.role || "member";
  const userInitial = (userName?.[0] || "M").toUpperCase();
  const userId =
    user?.id || user?._id
      ? `NCS-${String(user.id || user._id).slice(-6).toUpperCase()}`
      : "NCS-000000";

  const profileCompletion = useMemo(() => {
    const fields = [
      { key: "name", filled: !!userName && userName !== "Member" },
      { key: "email", filled: !!userEmail },
      { key: "phone", filled: !!userPhone },
      { key: "address", filled: !!userAddress },
    ];
    const filled = fields.filter((f) => f.filled).length;
    return {
      percentage: Math.round((filled / fields.length) * 100),
      filled,
      total: fields.length,
      missing: fields.filter((f) => !f.filled).map((f) => f.key),
    };
  }, [userName, userEmail, userPhone, userAddress]);

  const enabledNotifications = useMemo(() => {
    return Object.values(prefs).filter(Boolean).length;
  }, [prefs]);

  /* -------------------- Handlers -------------------- */
  const copyToClipboard = async (value: string, field: string) => {
    if (!value) {
      toast.error("Nothing to copy");
      return;
    }
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      toast.success(`${field} copied to clipboard`);
      setTimeout(() => setCopiedField(null), 2000);
    } catch {
      toast.error("Could not copy");
    }
  };

  const togglePref = (key: string) => {
    setPrefs((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        localStorage.setItem(PREFS_KEY, JSON.stringify(next));
      } catch {
        /* noop */
      }
      return next;
    });
  };

  const handleSignOut = async () => {
    try {
      await authClient.signOut();
      toast.success("Signed out successfully");
      router.push("/");
    } catch {
      toast.error("Sign out failed");
    }
  };

  const handleExportData = () => {
    try {
      const data = {
        name: userName,
        email: userEmail,
        phone: userPhone,
        address: userAddress,
        role: userRole,
        memberId: userId,
        exportedAt: new Date().toISOString(),
      };
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `ncs-member-${userId}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Your data has been downloaded");
    } catch {
      toast.error("Could not export data");
    }
  };

  /* ==========================================================================
   *  RENDER
   *  ========================================================================== */
  return (
    <div className="premium-page-shell relative max-w-7xl mx-auto space-y-6 pb-20 overflow-hidden">

      {/* ==================================================================
       *  AMBIENT BACKGROUND
       *  ================================================================== */}
      <div className="absolute inset-0 -z-10 pointer-events-none">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-brand-500/[0.04] rounded-full blur-[120px]" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-amber-500/[0.03] rounded-full blur-[120px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-500/[0.02] rounded-full blur-[140px]" />
      </div>

      {/* ==================================================================
       *  HEADER
       *  ================================================================== */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: EASE }}
        className="relative"
      >
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/20 ring-1 ring-inset ring-white/[0.04] text-[10px] font-black text-brand-500 uppercase tracking-[0.2em]">
            <Sparkles className="h-3.5 w-3.5" strokeWidth={2.5} />
            Member Portal
          </div>
          <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--bg-soft)] border border-[var(--border)] text-[9px] font-black text-[var(--fg-muted)] uppercase tracking-[0.16em] font-mono">
            <Hash className="h-2.5 w-2.5" strokeWidth={2.5} />
            {userId}
          </div>
          <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[9px] font-black text-emerald-600 uppercase tracking-[0.16em]">
            <BadgeCheck className="h-2.5 w-2.5" strokeWidth={2.5} />
            Verified
          </div>
          <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-[9px] font-black text-blue-600 uppercase tracking-[0.16em]">
            <Clock className="h-2.5 w-2.5" strokeWidth={2.5} />
            Member since {SCHOOL.established}
          </div>
        </div>

        <h1 className="text-3xl sm:text-4xl font-black tracking-tight font-display">
          Welcome back,{" "}
          <span className="bg-gradient-to-r from-amber-500 via-brand-500 to-amber-500 bg-clip-text text-transparent">
            {userName}
          </span>
        </h1>
        <p className="text-sm font-medium text-[var(--fg-muted)] mt-2 max-w-2xl leading-relaxed">
          Here&rsquo;s your complete profile, security settings, notification
          preferences, and quick access to everything at{" "}
          {SCHOOL.short}.
        </p>
      </motion.div>

      {/* ==================================================================
       *  STATS STRIP
       *  ================================================================== */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1, ease: EASE }}
        className="grid grid-cols-2 lg:grid-cols-4 gap-3"
      >
        {[
          {
            icon: BadgeCheck,
            label: "Account Status",
            value: "Active",
            sub: "Verified",
            tone: "emerald",
          },
          {
            icon: ShieldCheck,
            label: "Access Level",
            value: userRole === "admin" ? "Admin" : "Member",
            sub: "Role-based",
            tone: "brand",
          },
          {
            icon: Activity,
            label: "Profile",
            value: `${profileCompletion.percentage}%`,
            sub: `${profileCompletion.filled}/${profileCompletion.total}`,
            tone: "amber",
          },
          {
            icon: Bell,
            label: "Notifications",
            value: mounted ? `${enabledNotifications}` : "—",
            sub: `of ${NOTIFICATION_PREFS.length} enabled`,
            tone: "blue",
          },
        ].map((stat) => {
          const Icon = stat.icon;
          const toneClass =
            stat.tone === "emerald"
              ? "bg-emerald-500/10 ring-emerald-500/20 text-emerald-500"
              : stat.tone === "amber"
              ? "bg-amber-500/10 ring-amber-500/20 text-amber-500"
              : stat.tone === "blue"
              ? "bg-blue-500/10 ring-blue-500/20 text-blue-500"
              : "bg-brand-500/10 ring-brand-500/20 text-brand-500";
          return (
            <div
              key={stat.label}
              className="relative group p-4 rounded-2xl bg-[var(--card)]/60 backdrop-blur-md border border-[var(--border)] hover:border-[var(--primary)]/30 hover:bg-[var(--card)]/85 transition-all duration-300 overflow-hidden"
            >
              <div className="absolute -top-8 -right-8 w-24 h-24 bg-brand-500/[0.06] rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
              <div className="relative flex items-start justify-between mb-2">
                <div
                  className={`w-8 h-8 rounded-lg grid place-items-center ring-1 ring-inset ${toneClass}`}
                >
                  <Icon className="h-4 w-4" strokeWidth={2.5} />
                </div>
              </div>
              <div className="relative text-lg font-black leading-none mb-1 tracking-tight tabular-nums">
                {stat.value}
              </div>
              <div className="relative text-[9px] uppercase tracking-[0.14em] font-black text-[var(--fg-muted)] opacity-80">
                {stat.label}
                <span className="opacity-60 ml-1 normal-case tracking-normal">
                  · {stat.sub}
                </span>
              </div>
            </div>
          );
        })}
      </motion.div>

      {/* ==================================================================
       *  PROFILE COMPLETION BANNER
       *  ================================================================== */}
      {profileCompletion.percentage < 100 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15, ease: EASE }}
          className="relative p-5 rounded-2xl bg-gradient-to-br from-amber-500/[0.06] via-[var(--card)]/80 to-brand-500/[0.03] backdrop-blur-md border border-amber-500/25 overflow-hidden"
        >
          <div className="absolute -top-8 -right-8 w-28 h-28 bg-amber-500/[0.08] rounded-full blur-2xl pointer-events-none" />
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-amber-500/50 to-transparent" />

          <div className="relative flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 ring-1 ring-amber-500/25 text-amber-600 grid place-items-center shrink-0">
              <Sparkles className="h-5 w-5" strokeWidth={2.5} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] uppercase tracking-[0.16em] font-black text-amber-600">
                  Complete your profile
                </span>
                <span className="text-[10px] font-mono tabular-nums font-black text-[var(--fg-muted)]">
                  {profileCompletion.percentage}%
                </span>
              </div>
              <p className="text-[12px] text-[var(--fg-muted)] font-medium leading-relaxed">
                Add{" "}
                {profileCompletion.missing
                  .map((m) =>
                    m === "address"
                      ? "your address"
                      : m === "phone"
                      ? "your phone number"
                      : m === "email"
                      ? "your email"
                      : m
                  )
                  .join(" and ")}{" "}
                to unlock the full member experience.
              </p>
              <div className="mt-2 h-1.5 rounded-full bg-[var(--bg-soft)] overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${profileCompletion.percentage}%` }}
                  transition={{ duration: 1.2, ease: EASE }}
                  className="h-full rounded-full bg-gradient-to-r from-amber-500 to-brand-500"
                />
              </div>
            </div>
            <Link
              href="/dashboard/member/edit"
              className="group inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-[10px] uppercase tracking-[0.14em] font-black shadow-md shadow-amber-500/25 transition-all duration-300 shrink-0"
            >
              <Edit3 className="h-3 w-3" strokeWidth={2.5} />
              Complete Profile
            </Link>
          </div>
        </motion.div>
      )}

      {/* ==================================================================
       *  MAIN GRID
       *  ================================================================== */}
      <div className="grid lg:grid-cols-12 gap-5">

        {/* ============================================================
         *  LEFT COLUMN (8)
         *  ============================================================ */}
        <div className="lg:col-span-8 space-y-5">

          {/* ---------------- PROFILE CARD ---------------- */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: EASE }}
          >
            <Card className="relative p-6 sm:p-8 rounded-[2rem] border border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-xl shadow-2xl shadow-black/[0.04] overflow-hidden group">
              {/* Top hairline */}
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.10] to-transparent pointer-events-none" />
              {/* Corner glow */}
              <div className="absolute -top-24 -right-24 w-64 h-64 bg-brand-500/[0.06] rounded-full blur-3xl pointer-events-none" />

              {/* Header */}
              <div className="relative flex flex-col sm:flex-row items-start sm:items-center gap-5 mb-7 pb-7 border-b border-[var(--border)]">
                {/* Avatar */}
                <div className="relative shrink-0">
                  <div className="absolute inset-0 -m-2 bg-gradient-to-br from-brand-500 to-amber-500 rounded-full blur-xl opacity-20 group-hover:opacity-40 transition-opacity duration-500" />
                  <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full gradient-brand grid place-items-center text-white text-3xl sm:text-4xl font-black shadow-lg shadow-brand-500/25 ring-2 ring-[var(--card)] border border-white/20">
                    <div className="absolute inset-0 rounded-full bg-gradient-to-br from-white/[0.2] via-transparent to-transparent pointer-events-none" />
                    <span className="relative drop-shadow-md">{userInitial}</span>
                  </div>
                  <motion.div
                    animate={
                      prefersReducedMotion ? {} : { scale: [1, 1.08, 1] }
                    }
                    transition={{
                      duration: 2.5,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-emerald-500 border-2 border-[var(--card)] grid place-items-center shadow-sm shadow-emerald-500/30"
                  >
                    <BadgeCheck
                      className="h-4 w-4 text-white"
                      strokeWidth={3}
                    />
                  </motion.div>
                </div>

                {/* Name / role / tags */}
                <div className="min-w-0 flex-1">
                  <h2 className="text-2xl sm:text-3xl font-black tracking-tight truncate">
                    {userName}
                  </h2>
                  <div className="flex flex-wrap items-center gap-2 mt-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-brand-500/10 border border-brand-500/20 text-[10px] font-black uppercase tracking-[0.14em] text-brand-500">
                      <ShieldCheck className="h-3 w-3" strokeWidth={2.5} />
                      {userRole === "admin" ? "Administrator" : "Member"}
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-black uppercase tracking-[0.14em] text-emerald-600">
                      <Check className="h-3 w-3" strokeWidth={2.5} />
                      Verified Account
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--bg-soft)] border border-[var(--border)] text-[10px] font-black uppercase tracking-[0.14em] text-[var(--fg-muted)] font-mono">
                      <Hash className="h-3 w-3" strokeWidth={2.5} />
                      {userId}
                    </span>
                  </div>
                </div>

                {/* Edit button */}
                <Link
                  href="/dashboard/member/edit"
                  className="group/edit inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[var(--bg-soft)] hover:bg-[var(--card)] border border-[var(--border)] hover:border-brand-500/40 text-[var(--fg-muted)] hover:text-brand-500 text-[10px] uppercase tracking-[0.14em] font-black transition-all duration-300 shrink-0"
                >
                  <Edit3
                    className="h-3 w-3 group-hover/edit:rotate-12 transition-transform duration-300"
                    strokeWidth={2.5}
                  />
                  Edit Profile
                </Link>
              </div>

              {/* Info rows */}
              <div className="relative space-y-3">
                <InfoRow
                  icon={Mail}
                  label="Email Address"
                  value={userEmail || "Not provided"}
                  empty={!userEmail}
                  onCopy={
                    userEmail
                      ? () => copyToClipboard(userEmail, "Email")
                      : undefined
                  }
                  isCopied={copiedField === "Email"}
                />
                <InfoRow
                  icon={Phone}
                  label="Phone Number"
                  value={userPhone || "Not provided"}
                  empty={!userPhone}
                  href={userPhone ? `tel:${userPhone}` : undefined}
                  onCopy={
                    userPhone
                      ? () => copyToClipboard(userPhone, "Phone")
                      : undefined
                  }
                  isCopied={copiedField === "Phone"}
                />
                <InfoRow
                  icon={MapPin}
                  label="Current Address"
                  value={userAddress || "No address set"}
                  empty={!userAddress}
                />
                <InfoRow
                  icon={Fingerprint}
                  label="Member ID"
                  value={userId}
                  mono
                  onCopy={() => copyToClipboard(userId, "Member ID")}
                  isCopied={copiedField === "Member ID"}
                />
              </div>

              {/* Footer */}
              <div className="relative mt-6 pt-4 border-t border-[var(--border)] flex items-center justify-between gap-3 flex-wrap">
                <span className="text-[9px] uppercase tracking-[0.16em] font-black text-[var(--fg-muted)] opacity-60">
                  Member since · {SCHOOL.established}
                </span>
                <button
                  onClick={handleSignOut}
                  className="group/signout inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/25 text-[10px] uppercase tracking-[0.14em] font-black transition-all duration-300"
                >
                  <LogOut
                    className="h-3 w-3 group-hover/signout:-translate-x-0.5 transition-transform"
                    strokeWidth={2.5}
                  />
                  Sign Out
                </button>
              </div>
            </Card>
          </motion.div>

          {/* ---------------- ACCOUNT DETAILS GRID ---------------- */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.25, ease: EASE }}
          >
            <Card className="relative p-6 rounded-[2rem] border border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-xl shadow-xl shadow-black/[0.03] overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />

              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-blue-500/10 ring-1 ring-blue-500/20 text-blue-500 grid place-items-center">
                  <UserCheck className="h-4 w-4" strokeWidth={2.5} />
                </div>
                <h3 className="text-[11px] uppercase tracking-[0.18em] font-black text-[var(--fg)]">
                  Account Details
                </h3>
              </div>

              <div className="grid sm:grid-cols-2 gap-2.5">
                {[
                  {
                    icon: AtSign,
                    label: "Email",
                    value: userEmail || "Not set",
                    tone: "brand",
                    mono: false,
                  },
                  {
                    icon: Briefcase,
                    label: "Role",
                    value: userRole === "admin" ? "Administrator" : "Member",
                    tone: "amber",
                    mono: false,
                  },
                  {
                    icon: Fingerprint,
                    label: "Member ID",
                    value: userId,
                    tone: "blue",
                    mono: true,
                  },
                  {
                    icon: Calendar,
                    label: "Joined",
                    value: `${SCHOOL.established}`,
                    tone: "emerald",
                    mono: false,
                  },
                  {
                    icon: Globe,
                    label: "Country",
                    value: "Bangladesh",
                    tone: "purple",
                    mono: false,
                  },
                  {
                    icon: MapPinned,
                    label: "Region",
                    value: "Netrokona, Mymensingh",
                    tone: "rose",
                    mono: false,
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  const toneClass =
                    item.tone === "amber"
                      ? "bg-amber-500/10 ring-amber-500/20 text-amber-500"
                      : item.tone === "blue"
                      ? "bg-blue-500/10 ring-blue-500/20 text-blue-500"
                      : item.tone === "emerald"
                      ? "bg-emerald-500/10 ring-emerald-500/20 text-emerald-500"
                      : item.tone === "purple"
                      ? "bg-purple-500/10 ring-purple-500/20 text-purple-500"
                      : item.tone === "rose"
                      ? "bg-rose-500/10 ring-rose-500/20 text-rose-500"
                      : "bg-brand-500/10 ring-brand-500/20 text-brand-500";
                  return (
                    <div
                      key={item.label}
                      className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[var(--bg-soft)]/50 border border-[var(--border)]"
                    >
                      <div
                        className={`w-7 h-7 rounded-lg grid place-items-center shrink-0 ring-1 ring-inset ${toneClass}`}
                      >
                        <Icon className="h-3.5 w-3.5" strokeWidth={2.5} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-[9px] uppercase tracking-[0.14em] font-black text-[var(--fg-muted)] opacity-70">
                          {item.label}
                        </div>
                        <div
                          className={`text-[11px] font-bold text-[var(--fg)] truncate ${
                            item.mono ? "font-mono" : ""
                          }`}
                        >
                          {item.value}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </motion.div>

          {/* ---------------- SECURITY & ACCESS ---------------- */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3, ease: EASE }}
          >
            <Card className="relative p-6 rounded-[2rem] border border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-xl shadow-xl shadow-black/[0.03] overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />
              <div className="absolute -top-16 -right-16 w-40 h-40 bg-emerald-500/[0.05] rounded-full blur-3xl pointer-events-none" />

              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/10 ring-1 ring-emerald-500/20 text-emerald-500 grid place-items-center">
                    <Lock className="h-4 w-4" strokeWidth={2.5} />
                  </div>
                  <h3 className="text-[11px] uppercase tracking-[0.18em] font-black text-[var(--fg)]">
                    Security & Access
                  </h3>
                </div>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 text-[9px] uppercase tracking-[0.14em] font-black">
                  <ShieldCheck className="h-2.5 w-2.5" strokeWidth={2.5} />
                  Protected
                </span>
              </div>

              <div className="grid sm:grid-cols-2 gap-2.5">
                {[
                  {
                    icon: ShieldCheck,
                    label: "Session",
                    value: "Encrypted · TLS 1.3",
                    tone: "emerald",
                    href: undefined,
                  },
                  {
                    icon: KeyRound,
                    label: "Password",
                    value: "Set · Change anytime",
                    tone: "brand",
                    href: "/dashboard/member/settings/password",
                  },
                  {
                    icon: Fingerprint,
                    label: "Email Verified",
                    value: "Yes",
                    tone: "blue",
                    href: undefined,
                  },
                  {
                    icon: ShieldAlert,
                    label: "Two-Factor Auth",
                    value: "Not enabled",
                    tone: "amber",
                    href: "/dashboard/member/settings/2fa",
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  const toneClass =
                    item.tone === "emerald"
                      ? "bg-emerald-500/10 ring-emerald-500/20 text-emerald-500"
                      : item.tone === "blue"
                      ? "bg-blue-500/10 ring-blue-500/20 text-blue-500"
                      : item.tone === "amber"
                      ? "bg-amber-500/10 ring-amber-500/20 text-amber-500"
                      : "bg-brand-500/10 ring-brand-500/20 text-brand-500";
                  const Wrapper: any = item.href ? Link : "div";
                  return (
                    <Wrapper
                      key={item.label}
                      href={item.href || undefined}
                      className={`flex items-center gap-2.5 p-2.5 rounded-xl bg-[var(--bg-soft)]/50 border border-[var(--border)] transition-colors duration-200 ${
                        item.href
                          ? "hover:border-brand-500/30 hover:bg-[var(--bg-soft)] cursor-pointer"
                          : ""
                      }`}
                    >
                      <div
                        className={`w-7 h-7 rounded-lg grid place-items-center shrink-0 ring-1 ring-inset ${toneClass}`}
                      >
                        <Icon className="h-3.5 w-3.5" strokeWidth={2.5} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-[9px] uppercase tracking-[0.14em] font-black text-[var(--fg-muted)] opacity-70">
                          {item.label}
                        </div>
                        <div className="text-[11px] font-bold text-[var(--fg)] truncate">
                          {item.value}
                        </div>
                      </div>
                      {item.href && (
                        <ChevronRight
                          className="h-3 w-3 text-[var(--fg-muted)] shrink-0"
                          strokeWidth={2.5}
                        />
                      )}
                    </Wrapper>
                  );
                })}
              </div>
            </Card>
          </motion.div>

          {/* ---------------- NOTIFICATION PREFERENCES ---------------- */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.35, ease: EASE }}
          >
            <Card className="relative p-6 rounded-[2rem] border border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-xl shadow-xl shadow-black/[0.03] overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />

              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-amber-500/10 ring-1 ring-amber-500/20 text-amber-500 grid place-items-center">
                    <Bell className="h-4 w-4" strokeWidth={2.5} />
                  </div>
                  <h3 className="text-[11px] uppercase tracking-[0.18em] font-black text-[var(--fg)]">
                    Notification Preferences
                  </h3>
                </div>
                <span className="text-[9px] uppercase tracking-[0.14em] font-black text-[var(--fg-muted)] font-mono tabular-nums">
                  {mounted ? enabledNotifications : "—"}/
                  {NOTIFICATION_PREFS.length} on
                </span>
              </div>

              <div className="space-y-2">
                {NOTIFICATION_PREFS.map((pref) => {
                  const Icon = pref.icon;
                  const isOn = mounted ? !!prefs[pref.key] : pref.default;
                  const toneClass =
                    pref.tone === "amber"
                      ? "bg-amber-500/10 ring-amber-500/20 text-amber-500"
                      : pref.tone === "blue"
                      ? "bg-blue-500/10 ring-blue-500/20 text-blue-500"
                      : pref.tone === "emerald"
                      ? "bg-emerald-500/10 ring-emerald-500/20 text-emerald-500"
                      : pref.tone === "purple"
                      ? "bg-purple-500/10 ring-purple-500/20 text-purple-500"
                      : "bg-brand-500/10 ring-brand-500/20 text-brand-500";
                  return (
                    <div
                      key={pref.key}
                      className="flex items-center gap-3 p-2.5 rounded-xl bg-[var(--bg-soft)]/50 border border-[var(--border)] hover:border-brand-500/25 transition-colors duration-200"
                    >
                      <div
                        className={`w-8 h-8 rounded-lg grid place-items-center shrink-0 ring-1 ring-inset ${toneClass}`}
                      >
                        <Icon className="h-4 w-4" strokeWidth={2.5} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-[12px] font-black text-[var(--fg)] leading-tight mb-0.5">
                          {pref.label}
                        </div>
                        <div className="text-[10px] text-[var(--fg-muted)] font-medium leading-snug truncate">
                          {pref.description}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => togglePref(pref.key)}
                        className={`relative shrink-0 w-9 h-5 rounded-full transition-colors duration-300 ${
                          isOn ? "bg-brand-500" : "bg-[var(--border-strong)]"
                        }`}
                        aria-label={`Toggle ${pref.label}`}
                        aria-pressed={isOn}
                      >
                        <motion.span
                          layout
                          transition={{
                            type: "spring",
                            stiffness: 500,
                            damping: 30,
                          }}
                          className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-md ${
                            isOn ? "left-[calc(100%-1.125rem)]" : "left-0.5"
                          }`}
                        />
                      </button>
                    </div>
                  );
                })}
              </div>
            </Card>
          </motion.div>

          {/* ---------------- LOGIN HISTORY ---------------- */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4, ease: EASE }}
          >
            <Card className="relative p-6 rounded-[2rem] border border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-xl shadow-xl shadow-black/[0.03] overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />

              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/10 ring-1 ring-blue-500/20 text-blue-500 grid place-items-center">
                    <LogIn className="h-4 w-4" strokeWidth={2.5} />
                  </div>
                  <h3 className="text-[11px] uppercase tracking-[0.18em] font-black text-[var(--fg)]">
                    Login History
                  </h3>
                </div>
                <Link
                  href="/dashboard/member/settings/sessions"
                  className="inline-flex items-center gap-1 text-[9px] uppercase tracking-[0.14em] font-black text-[var(--fg-muted)] hover:text-brand-500 transition-colors"
                >
                  Manage
                  <ChevronRight className="h-2.5 w-2.5" strokeWidth={2.5} />
                </Link>
              </div>

              <div className="space-y-2">
                {RECENT_LOGINS.map((login, i) => {
                  const Icon = login.icon;
                  return (
                    <div
                      key={i}
                      className={`relative flex items-center gap-3 p-2.5 rounded-xl border transition-colors ${
                        login.current
                          ? "bg-emerald-500/[0.04] border-emerald-500/25"
                          : "bg-[var(--bg-soft)]/50 border-[var(--border)]"
                      }`}
                    >
                      <div
                        className={`w-8 h-8 rounded-lg grid place-items-center shrink-0 ring-1 ring-inset ${
                          login.current
                            ? "bg-emerald-500/10 ring-emerald-500/20 text-emerald-500"
                            : "bg-[var(--bg-soft)] ring-[var(--border)] text-[var(--fg-muted)]"
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" strokeWidth={2.5} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[11px] font-bold text-[var(--fg)] truncate">
                            {login.device}
                          </span>
                          {login.current && (
                            <span className="shrink-0 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-600 text-[8px] uppercase tracking-[0.14em] font-black">
                              Current
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1 text-[9px] text-[var(--fg-muted)] font-medium mt-0.5">
                          <MapPin className="h-2 w-2" strokeWidth={2.5} />
                          <span className="truncate">{login.location}</span>
                          <span className="opacity-40">·</span>
                          <Clock className="h-2 w-2" strokeWidth={2.5} />
                          <span>{login.time}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </motion.div>

          {/* ---------------- RECENT ACTIVITY ---------------- */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.45, ease: EASE }}
          >
            <Card className="relative p-6 rounded-[2rem] border border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-xl shadow-xl shadow-black/[0.03] overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />

              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-brand-500/10 ring-1 ring-brand-500/20 text-brand-500 grid place-items-center">
                    <Activity className="h-4 w-4" strokeWidth={2.5} />
                  </div>
                  <h3 className="text-[11px] uppercase tracking-[0.18em] font-black text-[var(--fg)]">
                    Recent Activity
                  </h3>
                </div>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 text-[8px] uppercase tracking-[0.14em] font-black">
                  <span className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse" />
                  Live
                </span>
              </div>

              <div className="relative space-y-2">
                <AnimatePresence initial={false}>
                  {(showFullActivity
                    ? RECENT_ACTIVITY
                    : RECENT_ACTIVITY.slice(0, 3)
                  ).map((item, i) => {
                    const Icon = item.icon;
                    const toneClass =
                      item.tone === "amber"
                        ? "bg-amber-500/10 ring-amber-500/20 text-amber-500"
                        : item.tone === "blue"
                        ? "bg-blue-500/10 ring-blue-500/20 text-blue-500"
                        : item.tone === "emerald"
                        ? "bg-emerald-500/10 ring-emerald-500/20 text-emerald-500"
                        : "bg-brand-500/10 ring-brand-500/20 text-brand-500";
                    return (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          delay: i * 0.04,
                          duration: 0.3,
                          ease: EASE,
                        }}
                        className="group/activity relative flex items-start gap-2.5 p-2.5 rounded-xl bg-[var(--bg-soft)]/40 hover:bg-[var(--bg-soft)]/70 border border-transparent hover:border-[var(--border)] transition-all duration-300"
                      >
                        <div
                          className={`w-7 h-7 rounded-lg grid place-items-center shrink-0 ring-1 ring-inset transition-transform duration-300 group-hover/activity:scale-110 ${toneClass}`}
                        >
                          <Icon className="h-3.5 w-3.5" strokeWidth={2.5} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-[11px] font-bold text-[var(--fg)] leading-tight mb-0.5 truncate">
                            {item.title}
                          </div>
                          <div className="text-[10px] text-[var(--fg-muted)] font-medium leading-snug line-clamp-1">
                            {item.description}
                          </div>
                          <div className="flex items-center gap-1 mt-1 text-[8px] uppercase tracking-[0.14em] font-black text-[var(--fg-muted)] opacity-60">
                            <Clock className="h-2 w-2" strokeWidth={2.5} />
                            {item.time}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>

              {RECENT_ACTIVITY.length > 3 && (
                <button
                  onClick={() => setShowFullActivity((v) => !v)}
                  className="mt-3 flex items-center justify-center gap-1.5 w-full py-2 rounded-lg bg-[var(--bg-soft)]/60 hover:bg-brand-500/10 border border-[var(--border)] hover:border-brand-500/30 text-[var(--fg-muted)] hover:text-brand-500 text-[9px] uppercase tracking-[0.14em] font-black transition-all duration-300"
                >
                  {showFullActivity ? "Show Less" : "View All Activity"}
                  <ChevronRight
                    className={`h-2.5 w-2.5 transition-transform ${
                      showFullActivity ? "-rotate-90" : "rotate-90"
                    }`}
                    strokeWidth={2.5}
                  />
                </button>
              )}
            </Card>
          </motion.div>
        </div>

        {/* ============================================================
         *  RIGHT COLUMN (4)
         *  ============================================================ */}
        <div className="lg:col-span-4 space-y-5">

          {/* ---------------- QUICK ACTIONS ---------------- */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.25, ease: EASE }}
          >
            <Card className="relative p-5 rounded-[2rem] border border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-xl shadow-xl shadow-black/[0.03] overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />

              <h3 className="text-[10px] uppercase tracking-[0.18em] font-black text-[var(--fg)] mb-3 flex items-center gap-2">
                <Zap
                  className="h-3.5 w-3.5 text-amber-500"
                  strokeWidth={2.5}
                />
                Quick Actions
              </h3>

              <div className="grid grid-cols-2 gap-2">
                {QUICK_ACTIONS.map((action) => {
                  const Icon = action.icon;
                  const toneClass =
                    action.tone === "amber"
                      ? "bg-amber-500/10 ring-amber-500/20 text-amber-500"
                      : action.tone === "blue"
                      ? "bg-blue-500/10 ring-blue-500/20 text-blue-500"
                      : action.tone === "emerald"
                      ? "bg-emerald-500/10 ring-emerald-500/20 text-emerald-500"
                      : action.tone === "purple"
                      ? "bg-purple-500/10 ring-purple-500/20 text-purple-500"
                      : action.tone === "rose"
                      ? "bg-rose-500/10 ring-rose-500/20 text-rose-500"
                      : "bg-brand-500/10 ring-brand-500/20 text-brand-500";
                  return (
                    <Link
                      key={action.href}
                      href={action.href}
                      className="group relative flex flex-col items-center gap-1.5 p-3 rounded-xl bg-[var(--bg-soft)]/50 border border-[var(--border)] hover:border-[var(--primary)]/30 hover:bg-[var(--bg-soft)] transition-all duration-300"
                    >
                      <div
                        className={`w-8 h-8 rounded-lg grid place-items-center ring-1 ring-inset transition-all duration-300 group-hover:scale-110 group-hover:-rotate-3 ${toneClass}`}
                      >
                        <Icon className="h-4 w-4" strokeWidth={2.5} />
                      </div>
                      <div className="text-center min-w-0 w-full">
                        <div className="text-[11px] font-black text-[var(--fg)] leading-tight truncate">
                          {action.label}
                        </div>
                        <div className="text-[8px] uppercase tracking-[0.12em] font-black text-[var(--fg-muted)] opacity-60 truncate">
                          {action.description}
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </Card>
          </motion.div>

          {/* ---------------- RECENT NOTICES ---------------- */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3, ease: EASE }}
          >
            <Card className="relative p-5 rounded-[2rem] border border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-xl shadow-xl shadow-black/[0.03] overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />

              <div className="flex items-center justify-between mb-3">
                <h3 className="text-[10px] uppercase tracking-[0.18em] font-black text-[var(--fg)] flex items-center gap-2">
                  <Bell
                    className="h-3.5 w-3.5 text-brand-500"
                    strokeWidth={2.5}
                  />
                  Latest Notices
                </h3>
                <Link
                  href="/notices"
                  className="text-[9px] uppercase tracking-[0.14em] font-black text-[var(--fg-muted)] hover:text-brand-500 transition-colors inline-flex items-center gap-0.5"
                >
                  All
                  <ChevronRight className="h-2.5 w-2.5" strokeWidth={2.5} />
                </Link>
              </div>

              <div className="space-y-2">
                {RECENT_NOTICES.map((notice, i) => {
                  const toneClass =
                    notice.tone === "amber"
                      ? "bg-amber-500/10 text-amber-600 ring-amber-500/20"
                      : notice.tone === "emerald"
                      ? "bg-emerald-500/10 text-emerald-600 ring-emerald-500/20"
                      : "bg-brand-500/10 text-brand-500 ring-brand-500/20";
                  return (
                    <Link
                      key={i}
                      href="/notices"
                      className="group/notice block p-2.5 rounded-xl bg-[var(--bg-soft)]/40 hover:bg-[var(--bg-soft)]/70 border border-transparent hover:border-[var(--border)] transition-all duration-300"
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span
                          className={`inline-flex items-center px-1.5 py-0.5 rounded text-[8px] uppercase tracking-[0.14em] font-black ring-1 ring-inset ${toneClass}`}
                        >
                          {notice.category}
                        </span>
                        <span className="text-[8px] uppercase tracking-[0.14em] font-black text-[var(--fg-muted)] opacity-60">
                          {notice.time}
                        </span>
                      </div>
                      <p className="text-[11px] font-bold text-[var(--fg)] leading-snug line-clamp-2 group-hover/notice:text-brand-500 transition-colors">
                        {notice.title}
                      </p>
                    </Link>
                  );
                })}
              </div>
            </Card>
          </motion.div>

          {/* ---------------- UPCOMING EVENTS ---------------- */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.35, ease: EASE }}
          >
            <Card className="relative p-5 rounded-[2rem] border border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-xl shadow-xl shadow-black/[0.03] overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />

              <div className="flex items-center justify-between mb-3">
                <h3 className="text-[10px] uppercase tracking-[0.18em] font-black text-[var(--fg)] flex items-center gap-2">
                  <CalendarDays
                    className="h-3.5 w-3.5 text-amber-500"
                    strokeWidth={2.5}
                  />
                  Upcoming Events
                </h3>
                <Link
                  href="/events"
                  className="text-[9px] uppercase tracking-[0.14em] font-black text-[var(--fg-muted)] hover:text-amber-500 transition-colors inline-flex items-center gap-0.5"
                >
                  All
                  <ChevronRight className="h-2.5 w-2.5" strokeWidth={2.5} />
                </Link>
              </div>

              <div className="space-y-2">
                {UPCOMING_EVENTS.map((event, i) => {
                  const Icon = event.icon;
                  const toneClass =
                    event.tone === "amber"
                      ? "bg-amber-500/10 ring-amber-500/20 text-amber-500"
                      : event.tone === "emerald"
                      ? "bg-emerald-500/10 ring-emerald-500/20 text-emerald-500"
                      : "bg-brand-500/10 ring-brand-500/20 text-brand-500";
                  return (
                    <div
                      key={i}
                      className="flex items-start gap-2.5 p-2.5 rounded-xl bg-[var(--bg-soft)]/40 border border-transparent hover:border-[var(--border)] transition-colors duration-300"
                    >
                      <div
                        className={`w-7 h-7 rounded-lg grid place-items-center shrink-0 ring-1 ring-inset ${toneClass}`}
                      >
                        <Icon className="h-3.5 w-3.5" strokeWidth={2.5} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-[11px] font-bold text-[var(--fg)] leading-tight mb-0.5 truncate">
                          {event.title}
                        </div>
                        <div className="flex items-center gap-1 text-[9px] text-[var(--fg-muted)] font-medium">
                          <Calendar className="h-2 w-2" strokeWidth={2.5} />
                          <span className="truncate">{event.date}</span>
                        </div>
                        <div className="flex items-center gap-1 text-[9px] text-[var(--fg-muted)] font-medium mt-0.5">
                          <MapPin className="h-2 w-2" strokeWidth={2.5} />
                          <span className="truncate">{event.location}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </motion.div>

          {/* ---------------- SCHOOL IDENTITY ---------------- */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4, ease: EASE }}
          >
            <Card className="relative p-5 rounded-[2rem] border border-[var(--border)] bg-gradient-to-br from-[var(--card)]/80 via-[var(--card)]/60 to-amber-500/[0.03] backdrop-blur-xl shadow-xl shadow-black/[0.03] overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-amber-500/40 to-transparent" />
              <div className="absolute -bottom-12 -right-12 w-32 h-32 bg-amber-500/[0.06] rounded-full blur-2xl pointer-events-none" />

              <div className="relative flex items-center gap-2.5 mb-3">
                <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-amber-500 to-amber-600 text-white grid place-items-center shadow-md shadow-amber-500/25">
                  <GraduationCap className="h-4 w-4" strokeWidth={2.5} />
                </div>
                <div>
                  <div className="text-[9px] uppercase tracking-[0.16em] font-black text-amber-600">
                    Your School
                  </div>
                  <div className="text-[12px] font-black text-[var(--fg)] leading-tight">
                    {SCHOOL.name}
                  </div>
                </div>
              </div>

              <div className="relative space-y-1.5 text-[10.5px] leading-relaxed">
                <div className="flex items-start gap-2">
                  <ShieldCheck
                    className="h-3 w-3 mt-0.5 shrink-0 text-emerald-500"
                    strokeWidth={2.5}
                  />
                  <span className="text-[var(--fg-muted)] font-medium">
                    EIIN {SCHOOL.eiin} · Est. {SCHOOL.established} · Classes{" "}
                    {SCHOOL.classes}
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <Building2
                    className="h-3 w-3 mt-0.5 shrink-0 text-brand-500"
                    strokeWidth={2.5}
                  />
                  <span className="text-[var(--fg-muted)] font-medium">
                    {SCHOOL.managedBy}
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <MapPin
                    className="h-3 w-3 mt-0.5 shrink-0 text-brand-500"
                    strokeWidth={2.5}
                  />
                  <span className="text-[var(--fg-muted)] font-medium line-clamp-2">
                    {SCHOOL.address}
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <Phone
                    className="h-3 w-3 mt-0.5 shrink-0 text-brand-500"
                    strokeWidth={2.5}
                  />
                  <a
                    href={`tel:${SCHOOL.phone.replace(/\s/g, "")}`}
                    className="text-[var(--fg-muted)] hover:text-brand-500 font-medium transition-colors"
                  >
                    {SCHOOL.phone}
                  </a>
                </div>
                <div className="flex items-start gap-2">
                  <Mail
                    className="h-3 w-3 mt-0.5 shrink-0 text-brand-500"
                    strokeWidth={2.5}
                  />
                  <a
                    href={`mailto:${SCHOOL.email}`}
                    className="text-[var(--fg-muted)] hover:text-brand-500 font-medium transition-colors break-all"
                  >
                    {SCHOOL.email}
                  </a>
                </div>
              </div>

              <div className="relative mt-3 pt-3 border-t border-[var(--border)] flex items-center justify-between">
                <span className="text-[8px] uppercase tracking-[0.16em] font-black text-amber-600 italic">
                  {SCHOOL.motto}
                </span>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-0.5 text-[8px] uppercase tracking-[0.14em] font-black text-brand-500 hover:text-brand-600 transition-colors"
                >
                  Contact
                  <ChevronRight className="h-2 w-2" strokeWidth={2.5} />
                </Link>
              </div>
            </Card>
          </motion.div>

          {/* ---------------- DATA EXPORT ---------------- */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.45, ease: EASE }}
          >
            <Card className="relative p-5 rounded-[2rem] border border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-xl shadow-xl shadow-black/[0.03] overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />

              <h3 className="text-[10px] uppercase tracking-[0.18em] font-black text-[var(--fg)] mb-3 flex items-center gap-2">
                <Download
                  className="h-3.5 w-3.5 text-blue-500"
                  strokeWidth={2.5}
                />
                Your Data
              </h3>

              <p className="text-[10.5px] text-[var(--fg-muted)] font-medium leading-relaxed mb-3">
                Download a copy of your personal data in JSON format. You may
                request full deletion anytime.
              </p>

              <button
                onClick={handleExportData}
                className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg bg-[var(--bg-soft)] hover:bg-blue-500/10 border border-[var(--border)] hover:border-blue-500/40 text-[var(--fg-muted)] hover:text-blue-500 text-[9px] uppercase tracking-[0.14em] font-black transition-all duration-300 mb-2"
              >
                <Download className="h-3 w-3" strokeWidth={2.5} />
                Export My Data
              </button>

              <Link
                href="/privacy"
                className="flex items-center justify-center gap-1.5 w-full py-2 rounded-lg bg-transparent hover:bg-rose-500/[0.06] border border-[var(--border)] hover:border-rose-500/30 text-[var(--fg-muted)] hover:text-rose-500 text-[9px] uppercase tracking-[0.14em] font-black transition-all duration-300"
              >
                <ShieldCheck className="h-3 w-3" strokeWidth={2.5} />
                Privacy Policy
              </Link>
            </Card>
          </motion.div>
        </div>
      </div>

      {/* ==================================================================
       *  FOOTER STRIP
       *  ================================================================== */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.55, ease: EASE }}
        className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 pt-4 text-[9px] uppercase tracking-[0.16em] font-black text-[var(--fg-muted)] opacity-50"
      >
        <span className="inline-flex items-center gap-1">
          <ShieldCheck
            className="h-2.5 w-2.5 text-emerald-500"
            strokeWidth={2.5}
          />
          Secure Session
        </span>
        <span className="w-1 h-1 rounded-full bg-[var(--fg-muted)] opacity-40" />
        <span className="inline-flex items-center gap-1">
          <Globe className="h-2.5 w-2.5" strokeWidth={2.5} />
          TLS 1.3 · AES-256
        </span>
        <span className="w-1 h-1 rounded-full bg-[var(--fg-muted)] opacity-40" />
        <span className="inline-flex items-center gap-1">
          <Sparkles
            className="h-2.5 w-2.5 text-amber-500"
            strokeWidth={2.5}
          />
          Aurum Prime X Edition
        </span>
      </motion.div>
    </div>
  );
}

/* ==========================================================================
 *  SECTION 3: SUB-COMPONENT
 *  ========================================================================== */

interface InfoRowProps {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  label: string;
  value: string;
  empty?: boolean;
  mono?: boolean;
  href?: string;
  onCopy?: () => void;
  isCopied?: boolean;
}

function InfoRow({
  icon: Icon,
  label,
  value,
  empty,
  mono,
  href,
  onCopy,
  isCopied,
}: InfoRowProps) {
  const content = (
    <>
      <div className="relative shrink-0 p-2.5 rounded-xl bg-[var(--card)] ring-1 ring-inset ring-[var(--border)] shadow-sm group-hover/row:scale-110 group-hover/row:text-brand-500 transition-all duration-300 text-[var(--fg-muted)]">
        <Icon className="h-4 w-4" strokeWidth={2.5} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)] mb-1">
          {label}
        </p>
        <p
          className={`text-sm font-bold truncate ${
            empty ? "text-[var(--fg-muted)] italic" : "text-[var(--fg)]"
          } ${mono ? "font-mono" : ""}`}
        >
          {value}
        </p>
      </div>
      {onCopy && !empty && (
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onCopy();
          }}
          className="relative shrink-0 p-2 rounded-lg text-[var(--fg-muted)] hover:text-brand-500 hover:bg-brand-500/10 transition-all duration-200"
          aria-label={`Copy ${label}`}
        >
          <AnimatePresence mode="wait" initial={false}>
            {isCopied ? (
              <motion.span
                key="check"
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.5, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <Check
                  className="h-3.5 w-3.5 text-emerald-500"
                  strokeWidth={2.5}
                />
              </motion.span>
            ) : (
              <motion.span
                key="copy"
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.5, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <Copy className="h-3.5 w-3.5" strokeWidth={2.5} />
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      )}
    </>
  );

  if (href) {
    return (
      <a
        href={href}
        className="group/row flex items-center gap-4 p-4 rounded-2xl bg-[var(--bg-soft)]/50 border border-[var(--border)] ring-1 ring-inset ring-white/[0.02] hover:bg-[var(--bg-soft)] hover:border-brand-500/30 transition-all duration-300"
      >
        {content}
      </a>
    );
  }

  return (
    <div className="group/row flex items-center gap-4 p-4 rounded-2xl bg-[var(--bg-soft)]/50 border border-[var(--border)] ring-1 ring-inset ring-white/[0.02] hover:bg-[var(--bg-soft)] hover:border-brand-500/30 transition-all duration-300">
      {content}
    </div>
  );
}
