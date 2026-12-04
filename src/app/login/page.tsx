"use client";

/* Aurum Prime X page layer — premium navy, emerald, gold and cream design. */

/* ==========================================================================
 *  NETROKONA COLLECTORATE SCHOOL — LOGIN PAGE (AURUM PRIME X EDITION · FINAL)
 *  ==========================================================================
 *  File: src/app/login/page.tsx
 *  Institution: Netrokona Collectorate School (EIIN 138346 · est. 2016)
 *  Language: 100% English
 *  Aesthetic: Navy · Emerald · Gold · Cream
 *  ========================================================================== */

import { useState, useEffect, useMemo, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { useAuth } from "@/hooks/use-session";
import { toast } from "sonner";
import {
  Mail, Lock, Eye, EyeOff, ArrowRight, ArrowLeft, ShieldCheck,
  CheckCircle2, Sparkles, AlertCircle, Landmark, Phone,
  HelpCircle, Users, Calendar, Fingerprint, Clock, Facebook,
  BookOpen, FileText, MessageSquare, Accessibility, UserCheck,
  GraduationCap, Bell, Wifi, WifiOff, ShieldAlert, Quote, MoveRight,
} from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

/* ==========================================================================
 *  SECTION 1: CONFIG
 * ========================================================================== */

const SCHOOL = {
  name: "Netrokona Collectorate School",
  shortName: "NCS",
  tagline: "The Only Secondary School Run by Netrakona District Administration",
  motto: "Knowledge · Discipline · Service",
  established: 2016,
  eiin: "138346",
  phone: "+880 1793-716822",
  email: "netrakonacollectorate2016@gmail.com",
  facebook: "https://www.facebook.com/p/Netrakona-Collectorate-School-100063856718814/",
  address: "Old Collectorate Premises, Moktarpur, Netrokona Sadar (Ward 07), Netrokona 2400",
  managedBy: "Netrokona District Administration",
};

const LOGO_URL = "https://i.ibb.co.com/DBVgsGm/LOGO-2.jpg";
const EASE = [0.22, 1, 0.36, 1] as const;
const EMAIL_STORAGE_KEY = "ncs-last-email";
const MAX_ATTEMPTS_BEFORE_LOCKOUT = 5;
const LOCKOUT_SECONDS = 30;

/* ==========================================================================
 *  SECTION 2: DATA
 * ========================================================================== */

const TESTIMONIALS = [
  { quote: "The dashboard makes managing notices and admissions effortless. It's the digital backbone our school deserves.", name: "Ahsan Labib Ramin", role: "System Administrator", initials: "AR" },
  { quote: "Publishing exam schedules used to take days. Now it's instant — and parents get notified the same moment.", name: "Academic Coordinator", role: "Faculty Member", initials: "FM" },
  { quote: "The role-based access gives us peace of mind. Every administrative action is logged and verified.", name: "Administrator", role: "Netrokona District Administration", initials: "NA" },
  { quote: "Since 2016, we've served 600+ students. This portal is our commitment to modern, transparent education.", name: "Netrokona Collectorate", role: "Institutional Record", initials: "NC" },
] as const;

const FEATURES = [
  { icon: Bell, text: "Publish notices, events, and announcements" },
  { icon: FileText, text: "Manage articles, achievements, and gallery" },
  { icon: UserCheck, text: "Review student admission applications" },
  { icon: ShieldCheck, text: "Role-based, secure admin access" },
] as const;

const LIVE_STATS = [
  { icon: Users, value: "600+", label: "Students" },
  { icon: GraduationCap, value: "19", label: "Teachers" },
  { icon: BookOpen, value: "14", label: "Classrooms" },
  { icon: Calendar, value: "10+", label: "Years" },
] as const;

const TRUST_BADGES = [
  { icon: Landmark, label: "Govt. Operated", sub: "District Administration", color: "text-blue-500", bg: "bg-blue-500/10", ring: "ring-blue-500/20" },
  { icon: ShieldCheck, label: `EIIN ${SCHOOL.eiin}`, sub: "Registered Institution", color: "text-emerald-500", bg: "bg-emerald-500/10", ring: "ring-emerald-500/20" },
  { icon: Calendar, label: `Est. ${SCHOOL.established}`, sub: "Serving Netrakona", color: "text-amber-500", bg: "bg-amber-500/10", ring: "ring-amber-500/20" },
  { icon: Accessibility, label: "Inclusive", sub: "Wheelchair accessible", color: "text-rose-500", bg: "bg-rose-500/10", ring: "ring-rose-500/20" },
] as const;

/* ==========================================================================
 *  SECTION 3: SCHOOL MARK
 * ========================================================================== */

function SchoolMark({ size = 56 }: { size?: number }) {
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <div className="absolute inset-0 -m-1 rounded-2xl bg-[var(--primary)]/25 blur-lg opacity-60" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={LOGO_URL}
        alt={`${SCHOOL.name} logo`}
        className="relative rounded-2xl object-cover border border-white/20 ring-1 ring-inset ring-white/20 shadow-2xl shadow-brand-500/30 bg-white"
        style={{ width: size, height: size }}
      />
      <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-[var(--card)] shadow-md" />
    </div>
  );
}

/* ==========================================================================
 *  SECTION 4: PASSWORD STRENGTH
 * ========================================================================== */

function getPasswordStrength(pass: string): number {
  let score = 0;
  if (!pass) return score;
  if (pass.length >= 8) score++;
  if (pass.length >= 12) score++;
  if (/[A-Z]/.test(pass)) score++;
  if (/[0-9]/.test(pass)) score++;
  if (/[^A-Za-z0-9]/.test(pass)) score++;
  return Math.min(score, 4);
}

/* ==========================================================================
 *  SECTION 5: MAIN COMPONENT
 * ========================================================================== */

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const prefersReducedMotion = useReducedMotion() ?? false;

  const auth = useAuth() as any;
  const sessionUser = auth?.user;
  const isAuthenticated = auth?.isAuthenticated ?? false;

  const emailInputRef = useRef<HTMLInputElement>(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [trustDevice, setTrustDevice] = useState(true);
  const [capsLock, setCapsLock] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [lockoutUntil, setLockoutUntil] = useState<number | null>(null);
  const [countdown, setCountdown] = useState(0);

  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [passkeyLoading, setPasskeyLoading] = useState(false);

  const [isOnline, setIsOnline] = useState(true);
  const [testimonialIndex, setTestimonialIndex] = useState(0);
  const [isMounted, setIsMounted] = useState(false);

  const isValidEmail = useMemo(() => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim()), [email]);
  const passwordStrength = useMemo(() => getPasswordStrength(password), [password]);
  const isLockedOut = countdown > 0;
  const canSubmit = isValidEmail && password.length >= 1 && !isLockedOut && isOnline;

  const strengthLabel = useMemo(() => {
    if (!password) return "";
    if (passwordStrength <= 1) return "Weak";
    if (passwordStrength === 2) return "Fair";
    if (passwordStrength === 3) return "Good";
    return "Strong";
  }, [password, passwordStrength]);

  const strengthColor = useMemo(() => {
    if (passwordStrength <= 1) return "bg-red-500";
    if (passwordStrength === 2) return "bg-amber-500";
    if (passwordStrength === 3) return "bg-blue-500";
    return "bg-emerald-500";
  }, [passwordStrength]);

  const strengthTextColor = useMemo(() => {
    if (passwordStrength <= 1) return "text-red-500";
    if (passwordStrength === 2) return "text-amber-500";
    if (passwordStrength === 3) return "text-blue-500";
    return "text-emerald-500";
  }, [passwordStrength]);

  useEffect(() => {
    setIsMounted(true);
    try {
      const savedEmail = localStorage.getItem(EMAIL_STORAGE_KEY);
      if (savedEmail) {
        setEmail(savedEmail);
        setRemember(true);
      }
    } catch {}
    if (typeof navigator !== "undefined") setIsOnline(navigator.onLine);
    
    const timer = setTimeout(() => {
      try {
        if (emailInputRef.current && !localStorage.getItem(EMAIL_STORAGE_KEY)) {
          emailInputRef.current.focus();
        }
      } catch {}
    }, 600);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const error = searchParams.get("error");
    if (error === "unable_to_link_account") {
      toast.error("An account with this email already exists. Please sign in with your password instead of Google.");
    } else if (error === "oauth") {
      toast.error("Failed to authenticate with Google. Please try again.");
    }
  }, [searchParams]);

  useEffect(() => {
    const handleOnline = () => { setIsOnline(true); toast.success("Back online"); };
    const handleOffline = () => { setIsOnline(false); toast.error("You are offline"); };
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) return;
    const interval = setInterval(() => setTestimonialIndex((i) => (i + 1) % TESTIMONIALS.length), 6000);
    return () => clearInterval(interval);
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (!lockoutUntil) return;
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((lockoutUntil - Date.now()) / 1000));
      setCountdown(remaining);
      if (remaining === 0) {
        setLockoutUntil(null);
        setAttempts(0);
      }
    };
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [lockoutUntil]);

  function handlePasswordKey(e: React.KeyboardEvent<HTMLInputElement>) {
    if (typeof e.getModifierState === "function") {
      setCapsLock(e.getModifierState("CapsLock"));
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (isLockedOut) return toast.error(`Too many attempts. Please wait ${countdown}s.`);
    if (!isOnline) return toast.error("You are offline. Check your connection.");
    
    setLoading(true);
    try {
      const res = await authClient.signIn.email({ email, password });
      if (res.error) throw new Error(res.error.message);
      const userRole = (res.data?.user as { role?: string })?.role;

      try {
        if (remember) localStorage.setItem(EMAIL_STORAGE_KEY, email);
        else localStorage.removeItem(EMAIL_STORAGE_KEY);
      } catch {}

      if (userRole === "admin") {
        toast.success("Welcome back, Admin!");
        router.push("/dashboard/admin");
      } else {
        toast.success("Welcome back!");
        router.push("/dashboard/member");
      }
      router.refresh();
    } catch (err: unknown) {
      const nextAttempts = attempts + 1;
      setAttempts(nextAttempts);
      if (nextAttempts >= MAX_ATTEMPTS_BEFORE_LOCKOUT) {
        setLockoutUntil(Date.now() + LOCKOUT_SECONDS * 1000);
        toast.error(`Too many failed attempts. Locked for ${LOCKOUT_SECONDS}s.`);
      } else {
        toast.error(err instanceof Error ? err.message : "Login failed");
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    if (!isOnline) return toast.error("You are offline.");
    setGoogleLoading(true);
    try {
      const origin = window.location.origin;
      await authClient.signIn.social({
        provider: "google",
        callbackURL: `${origin}/dashboard`,
        errorCallbackURL: `${origin}/login?error=oauth`,
      });
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Google login failed");
      setGoogleLoading(false);
    }
  }

  async function handlePasskey() {
    if (!isOnline) return toast.error("You are offline.");
    setPasskeyLoading(true);
    try {
      await new Promise((r) => setTimeout(r, 800));
      toast.info("Passkey login is coming soon. Please use email and password or Google for now.", { duration: 5000 });
    } finally {
      setPasskeyLoading(false);
    }
  }

  function handleForgotPassword() {
    toast.info("Please contact the school administrator to reset your password.", {
      description: `${SCHOOL.email} · ${SCHOOL.phone}`, duration: 6000,
    });
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-[var(--bg)]">
      {/* LEFT — BRANDING PANEL */}
      <motion.div
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8, ease: EASE }}
        className="hidden lg:flex relative flex-col justify-between p-10 lg:p-14 xl:p-16 overflow-hidden border-r border-[var(--border)]"
      >
        <div className="absolute inset-0 opacity-[0.5]" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, var(--border) 1px, transparent 0)", backgroundSize: "32px 32px", maskImage: "radial-gradient(ellipse 70% 70% at 50% 50%, #000 40%, transparent 100%)", WebkitMaskImage: "radial-gradient(ellipse 70% 70% at 50% 50%, #000 40%, transparent 100%)" }} />
        
        <motion.div animate={{ scale: [1, 1.1, 1], opacity: [0.12, 0.18, 0.12] }} transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }} className="absolute -top-32 -right-32 w-[600px] h-[600px] bg-[var(--primary)] rounded-full blur-[120px] pointer-events-none" />
        <motion.div animate={{ scale: [1, 1.2, 1], opacity: [0.1, 0.18, 0.1] }} transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 1 }} className="absolute -bottom-32 -left-32 w-[500px] h-[500px] bg-amber-500 rounded-full blur-[100px] pointer-events-none" />

        {/* Brand Lockup with FULL NAME */}
        <Link href="/" className="relative z-10 flex items-center gap-4 w-max group">
          <SchoolMark size={56} />
          <div>
            <p className="font-extrabold text-xl lg:text-2xl leading-tight gradient-text tracking-tight max-w-[300px]">
              {SCHOOL.name}
            </p>
            <p className="text-[10px] font-black text-[var(--fg-muted)] tracking-[0.22em] uppercase mt-1">
              EIIN {SCHOOL.eiin} · Est. {SCHOOL.established}
            </p>
          </div>
        </Link>

        {/* Hero */}
        <div className="relative z-10 max-w-xl my-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.6, ease: EASE }}>
            <div className="relative inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--card)]/60 backdrop-blur-md border border-[var(--primary)]/25 ring-1 ring-inset ring-white/[0.04] text-[10px] font-black text-[var(--primary)] uppercase tracking-[0.2em] mb-6">
              <Landmark className="h-3.5 w-3.5" strokeWidth={2.5} />
              District Administration · Netrokona
            </div>

            <h1 className="text-4xl xl:text-5xl font-black font-display leading-[1.05] mb-5 tracking-tight">
              Manage Netrokona&apos;s <span className="gradient-text">Future</span>, one page at a time.
            </h1>
            <p className="text-[17px] text-[var(--fg-muted)] font-medium leading-relaxed mb-6">
              Sign in to publish notices, manage admissions, update achievements, and keep the {SCHOOL.name} community informed — all from one secure dashboard.
            </p>
            <p className="text-[10px] uppercase tracking-[0.2em] font-black text-amber-600 mb-8">
              {SCHOOL.motto}
            </p>

            <div className="space-y-3.5">
              {FEATURES.map((item, i) => {
                const Icon = item.icon;
                return (
                  <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 + i * 0.1, duration: 0.5, ease: EASE }} className="flex items-center gap-4 group/item">
                    <div className="relative w-9 h-9 rounded-full bg-[var(--primary)]/10 border border-[var(--primary)]/20 grid place-items-center shrink-0 group-hover/item:scale-110 group-hover/item:bg-[var(--primary)]/20 transition-all duration-300">
                      <Icon className="h-4 w-4 text-[var(--primary)]" strokeWidth={2.5} />
                    </div>
                    <span className="text-[15px] font-bold text-[var(--fg)] group-hover/item:text-[var(--primary)] transition-colors duration-300 tracking-tight">{item.text}</span>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </div>

        {/* Live stats + testimonial + trust */}
        <div className="relative z-10 space-y-5">
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8, duration: 0.5, ease: EASE }} className="grid grid-cols-4 gap-2">
            {LIVE_STATS.map((stat) => {
              const Icon = stat.icon;
              return (
                <div key={stat.label} className="relative p-2.5 rounded-xl bg-[var(--card)]/60 backdrop-blur-md border border-[var(--border)] text-center hover:border-brand-500/30 transition-colors duration-300">
                  <Icon className="h-3.5 w-3.5 mx-auto mb-1 text-[var(--primary)]" strokeWidth={2.5} />
                  <div className="text-[15px] font-black leading-none mb-0.5 tabular-nums tracking-tight">{stat.value}</div>
                  <div className="text-[8px] uppercase tracking-[0.14em] font-black text-[var(--fg-muted)] opacity-70">{stat.label}</div>
                </div>
              );
            })}
          </motion.div>

          <div className="relative min-h-[70px] p-4 rounded-2xl bg-gradient-to-br from-[var(--card)]/80 via-[var(--card)]/60 to-amber-500/[0.03] backdrop-blur-md border border-[var(--border)] overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-amber-500/40 to-transparent" />
            <Quote className="absolute top-2 right-3 h-6 w-6 text-amber-500/15" strokeWidth={2} />
            <AnimatePresence mode="wait">
              <motion.div key={testimonialIndex} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.4, ease: EASE }}>
                <p className="text-[13px] italic text-[var(--fg-soft)] leading-relaxed font-medium mb-2 line-clamp-3">&ldquo;{TESTIMONIALS[testimonialIndex].quote}&rdquo;</p>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full gradient-brand text-white grid place-items-center text-[9px] font-black">{TESTIMONIALS[testimonialIndex].initials}</div>
                  <div className="min-w-0">
                    <div className="text-[10px] font-black text-[var(--fg)] leading-tight truncate">{TESTIMONIALS[testimonialIndex].name}</div>
                    <div className="text-[8px] uppercase tracking-[0.14em] font-black text-[var(--fg-muted)] opacity-70 truncate">{TESTIMONIALS[testimonialIndex].role}</div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {TRUST_BADGES.map((t, i) => {
              const Icon = t.icon;
              return (
                <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 + i * 0.06, duration: 0.4, ease: EASE }} className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[var(--card)]/60 backdrop-blur-md border border-[var(--border)] hover:border-brand-500/30 transition-colors">
                  <div className={`p-1.5 rounded-lg ${t.bg} ring-1 ${t.ring} ${t.color} shrink-0`}>
                    <Icon className="h-3.5 w-3.5" strokeWidth={2.5} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-black text-[var(--fg)] tracking-tight truncate">{t.label}</p>
                    <p className="text-[9px] text-[var(--fg-muted)] font-medium truncate">{t.sub}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-[var(--border)]/60">
            <div className="flex items-center gap-2 text-[10px] font-black text-[var(--fg-muted)] uppercase tracking-[0.18em]">
              <div className="w-7 h-7 rounded-lg bg-emerald-500/10 ring-1 ring-emerald-500/20 grid place-items-center"><Lock className="h-3.5 w-3.5 text-emerald-500" strokeWidth={2.5} /></div>
              Encrypted Session
            </div>
            <div className="flex items-center gap-2 text-[10px] font-black text-[var(--fg-muted)] uppercase tracking-[0.18em]">
              <div className="w-7 h-7 rounded-lg bg-blue-500/10 ring-1 ring-blue-500/20 grid place-items-center"><Fingerprint className="h-3.5 w-3.5 text-blue-500" strokeWidth={2.5} /></div>
              Secure Auth
            </div>
            <div className="flex items-center gap-2 text-[10px] font-black text-[var(--fg-muted)] uppercase tracking-[0.18em]">
              <div className="w-7 h-7 rounded-lg bg-amber-500/10 ring-1 ring-amber-500/20 grid place-items-center"><ShieldCheck className="h-3.5 w-3.5 text-amber-500" strokeWidth={2.5} /></div>
              SSL Protected
            </div>
          </div>
        </div>
      </motion.div>

      {/* RIGHT — LOGIN FORM */}
      <div className="relative flex items-center justify-center p-4 sm:p-8 lg:p-10 overflow-hidden">
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-[var(--primary)]/10 rounded-full blur-[100px] lg:hidden pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[320px] h-[320px] bg-amber-500/[0.06] rounded-full blur-[100px] lg:hidden pointer-events-none" />

        <Link href="/" className="absolute top-6 left-6 lg:hidden flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)] hover:text-[var(--fg)] z-20 group/back">
          <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover/back:-translate-x-0.5" strokeWidth={2.5} /> Back
        </Link>

        <div className="absolute top-6 right-6 lg:hidden z-20">
          <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-[0.14em] ${isOnline ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-600" : "bg-red-500/10 border border-red-500/20 text-red-600"}`}>
            {isOnline ? <Wifi className="h-2.5 w-2.5" strokeWidth={2.5} /> : <WifiOff className="h-2.5 w-2.5" strokeWidth={2.5} />}
            {isOnline ? "Online" : "Offline"}
          </div>
        </div>

        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE, delay: 0.1 }} className="relative w-full max-w-[460px] z-10 py-10 lg:py-0">
          <div className="relative p-7 sm:p-9 rounded-[2.25rem] bg-[var(--card)]/70 backdrop-blur-2xl border border-[var(--border)] shadow-2xl shadow-black/[0.06] overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[var(--primary)]/60 to-transparent pointer-events-none" />
            <div className="absolute -top-24 -right-24 w-64 h-64 bg-[var(--primary)]/[0.08] rounded-full blur-3xl pointer-events-none" />

            <AnimatePresence>
              {isMounted && isAuthenticated && sessionUser && (
                <motion.div initial={{ opacity: 0, height: 0, marginBottom: 0 }} animate={{ opacity: 1, height: "auto", marginBottom: 20 }} exit={{ opacity: 0, height: 0, marginBottom: 0 }} className="relative overflow-hidden">
                  <div className="relative flex items-start gap-3 p-3 rounded-xl bg-emerald-500/[0.06] border border-emerald-500/20">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/15 ring-1 ring-emerald-500/25 grid place-items-center shrink-0"><CheckCircle2 className="h-4 w-4 text-emerald-500" strokeWidth={2.5} /></div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[11px] font-black text-[var(--fg)] leading-tight mb-0.5">Already signed in</p>
                      <p className="text-[10px] text-[var(--fg-muted)] font-medium truncate mb-1.5">as {sessionUser.email || "your account"}</p>
                      <Link href="/dashboard" className="inline-flex items-center gap-1 text-[9px] uppercase tracking-[0.14em] font-black text-emerald-600 hover:text-emerald-700 transition-colors">
                        Go to Dashboard <MoveRight className="h-2.5 w-2.5" strokeWidth={2.5} />
                      </Link>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="relative text-center mb-7">
              <div className="lg:hidden flex justify-center mb-5"><SchoolMark size={64} /></div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--bg-soft)]/60 border border-[var(--border)] text-[9px] font-black uppercase tracking-[0.2em] text-[var(--fg-muted)] mb-4">
                <Landmark className="h-3 w-3" strokeWidth={2.5} />
                {SCHOOL.name} Portal
              </div>
              <h2 className="text-3xl font-black font-display tracking-tight mb-1.5">Sign In</h2>
              <p className="text-sm text-[var(--fg-muted)] font-medium">Enter your credentials to access the dashboard.</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, ease: EASE }} className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-[0.18em] text-[var(--fg-muted)] ml-0.5">Email Address</label>
                <div className="relative group">
                  <div className="absolute inset-0 -m-0.5 rounded-xl bg-gradient-to-r from-brand-500/20 via-transparent to-amber-500/20 opacity-0 group-focus-within:opacity-100 blur-md transition-opacity duration-500 pointer-events-none" />
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[var(--fg-muted)] group-focus-within:text-[var(--primary)] transition-colors duration-300 z-10" strokeWidth={2.5} />
                  <Input ref={emailInputRef} type="email" placeholder="you@netrakona-collectorate.edu.bd" className="relative pl-12 pr-12 h-13 bg-[var(--bg-soft)]/70 backdrop-blur-md border border-[var(--border)] hover:border-[var(--primary)]/30 focus:border-[var(--primary)]/50 focus:bg-[var(--bg)] focus:ring-2 focus:ring-brand-500/10 transition-all duration-300 text-[15px] rounded-xl font-medium" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" inputMode="email" required />
                  <AnimatePresence>
                    {email.length > 0 && (
                      <motion.span initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} transition={{ duration: 0.2 }} className="absolute right-3 top-1/2 -translate-y-1/2 z-10">
                        {isValidEmail ? <CheckCircle2 className="h-5 w-5 text-emerald-500" strokeWidth={2.5} /> : <AlertCircle className="h-5 w-5 text-[var(--fg-muted)]/50" strokeWidth={2.5} />}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>

              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, ease: EASE }} className="space-y-2">
                <div className="flex items-center justify-between ml-0.5">
                  <label className="text-[10px] font-black uppercase tracking-[0.18em] text-[var(--fg-muted)]">Password</label>
                  <button type="button" onClick={handleForgotPassword} className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--primary)] hover:text-[var(--primary)]/80 hover:underline underline-offset-4 transition-colors">Forgot password?</button>
                </div>
                <div className="relative group">
                  <div className="absolute inset-0 -m-0.5 rounded-xl bg-gradient-to-r from-brand-500/20 via-transparent to-amber-500/20 opacity-0 group-focus-within:opacity-100 blur-md transition-opacity duration-500 pointer-events-none" />
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[var(--fg-muted)] group-focus-within:text-[var(--primary)] transition-colors duration-300 z-10" strokeWidth={2.5} />
                  <Input type={showPassword ? "text" : "password"} placeholder="••••••••" className="relative pl-12 pr-12 h-13 bg-[var(--bg-soft)]/70 backdrop-blur-md border border-[var(--border)] hover:border-[var(--primary)]/30 focus:border-[var(--primary)]/50 focus:bg-[var(--bg)] focus:ring-2 focus:ring-brand-500/10 transition-all duration-300 text-[15px] rounded-xl tracking-widest font-medium" value={password} onChange={(e) => setPassword(e.target.value)} onKeyDown={handlePasswordKey} onKeyUp={handlePasswordKey} autoComplete="current-password" required />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--fg-muted)] hover:text-[var(--primary)] transition-colors duration-300 p-2 rounded-lg hover:bg-[var(--primary)]/[0.08] z-10" aria-label={showPassword ? "Hide password" : "Show password"}>
                    {showPassword ? <EyeOff className="h-5 w-5" strokeWidth={2.5} /> : <Eye className="h-5 w-5" strokeWidth={2.5} />}
                  </button>
                </div>

                <AnimatePresence>
                  {password.length > 0 && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden pt-1">
                      <div className="flex items-center gap-1.5 mb-1">
                        {[1, 2, 3, 4].map((level) => (
                          <div key={level} className={`h-1 flex-1 rounded-full transition-all duration-300 ${passwordStrength >= level ? strengthColor : "bg-[var(--border)]"}`} />
                        ))}
                      </div>
                      <div className="flex items-center justify-between text-[9px] uppercase tracking-[0.14em] font-black">
                        <span className="text-[var(--fg-muted)] opacity-70">Password strength</span>
                        <span className={strengthTextColor}>{strengthLabel}</span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <AnimatePresence>
                  {capsLock && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden">
                      <p className="flex items-center gap-1.5 text-[11px] font-bold text-amber-500 ml-0.5"><AlertCircle className="h-3 w-3 shrink-0" strokeWidth={2.5} /> Caps Lock is on</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>

              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4, ease: EASE }} className="flex flex-col gap-2.5 pt-1">
                <div className="flex items-center gap-3">
                  <input type="checkbox" id="remember" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="w-4 h-4 rounded-md border-[var(--border)] text-[var(--primary)] focus:ring-2 focus:ring-brand-500/20 focus:ring-offset-0 cursor-pointer transition-all" />
                  <label htmlFor="remember" className="text-sm font-bold text-[var(--fg-muted)] cursor-pointer select-none hover:text-[var(--fg)] transition-colors">Remember me for 30 days</label>
                </div>
                <div className="flex items-center gap-3">
                  <input type="checkbox" id="trust" checked={trustDevice} onChange={(e) => setTrustDevice(e.target.checked)} className="w-4 h-4 rounded-md border-[var(--border)] text-[var(--primary)] focus:ring-2 focus:ring-brand-500/20 focus:ring-offset-0 cursor-pointer transition-all" />
                  <label htmlFor="trust" className="text-sm font-bold text-[var(--fg-muted)] cursor-pointer select-none hover:text-[var(--fg)] transition-colors inline-flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5 text-emerald-500" strokeWidth={2.5} /> Trust this device</label>
                </div>
              </motion.div>

              <AnimatePresence>
                {isLockedOut && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                    <div className="flex items-start gap-2 p-2.5 rounded-lg bg-red-500/[0.06] border border-red-500/20">
                      <ShieldAlert className="h-4 w-4 text-red-500 shrink-0 mt-0.5" strokeWidth={2.5} />
                      <p className="text-[11px] font-bold text-red-600 leading-relaxed">Too many failed attempts. Try again in <span className="font-mono tabular-nums">{countdown}s</span>.</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <AnimatePresence>
                {attempts > 0 && !isLockedOut && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                    <div className="flex items-start gap-2 p-2.5 rounded-lg bg-amber-500/[0.06] border border-amber-500/20">
                      <AlertCircle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" strokeWidth={2.5} />
                      <p className="text-[11px] font-bold text-amber-600 leading-relaxed">{attempts} failed attempt{attempts === 1 ? "" : "s"}. {MAX_ATTEMPTS_BEFORE_LOCKOUT - attempts} remaining before lockout.</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, ease: EASE }}>
                <Button type="submit" disabled={(!canSubmit && !loading) || isLockedOut} className="relative w-full h-13 gradient-brand text-base font-bold shadow-xl shadow-[var(--primary)]/25 hover:shadow-2xl hover:shadow-[var(--primary)]/35 hover:scale-[1.01] disabled:opacity-50 disabled:hover:scale-100 transition-all duration-300 rounded-xl group overflow-hidden" loading={loading}>
                  <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                  <span className="relative inline-flex items-center">
                    {isLockedOut ? (<>Locked ({countdown}s)<Clock className="ml-2 h-5 w-5" strokeWidth={2.5} /></>) : (<>Sign In<ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform duration-300" strokeWidth={2.5} /></>)}
                  </span>
                </Button>
              </motion.div>
            </form>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center"><div className="w-full h-px bg-gradient-to-r from-transparent via-[var(--border)] to-transparent" /></div>
              <div className="relative flex justify-center text-[10px] font-black uppercase tracking-[0.2em]"><span className="px-4 bg-[var(--card)] text-[var(--fg-muted)]">Or continue with</span></div>
            </div>

            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55, ease: EASE }}>
              <Button variant="outline" size="lg" className="w-full h-13 bg-[var(--card)] hover:bg-[var(--bg-soft)] border border-[var(--border)] hover:border-[var(--primary)]/30 font-bold text-base rounded-xl transition-all duration-300 hover:shadow-md ring-1 ring-inset ring-white/[0.03] group/google" onClick={handleGoogle} loading={googleLoading} disabled={!isOnline} type="button">
                <svg className="h-5 w-5 mr-3 transition-transform duration-300 group-hover/google:scale-110" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                Continue with Google
              </Button>
            </motion.div>

            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6, ease: EASE }} className="mt-3">
              <button type="button" onClick={handlePasskey} disabled={passkeyLoading || !isOnline} className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-transparent hover:bg-[var(--bg-soft)]/60 border border-dashed border-[var(--border)] hover:border-brand-500/40 text-[var(--fg-muted)] hover:text-brand-500 text-[10px] uppercase tracking-[0.14em] font-black transition-all duration-300 disabled:opacity-50 disabled:pointer-events-none">
                {passkeyLoading ? (<><span className="h-3 w-3 rounded-full border-2 border-current border-t-transparent animate-spin" /> Authenticating…</>) : (<><Fingerprint className="h-3.5 w-3.5" strokeWidth={2.5} /> Use Passkey / Biometric <span className="ml-1 px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-600 text-[8px] tracking-[0.14em]">Soon</span></>)}
              </button>
            </motion.div>

            <p className="mt-6 text-center text-sm font-bold text-[var(--fg-muted)]">Don&apos;t have an account? <Link href="/register" className="text-[var(--primary)] hover:underline underline-offset-4 decoration-2 transition-colors">Request access</Link></p>
          </div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.6, ease: EASE }} className="mt-5 relative rounded-2xl border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md p-4 overflow-hidden">
            <div className="absolute -top-12 -right-12 w-32 h-32 bg-brand-500/[0.06] rounded-full blur-3xl pointer-events-none" />
            <div className="relative flex items-start gap-3">
              <div className="shrink-0 p-2 rounded-lg bg-[var(--primary)]/10 ring-1 ring-[var(--primary)]/20 text-[var(--primary)]"><HelpCircle className="h-4 w-4" strokeWidth={2.5} /></div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-black text-[var(--fg)] tracking-tight">Trouble signing in?</p>
                <p className="text-[11px] text-[var(--fg-muted)] font-medium mt-0.5 leading-relaxed mb-2">Contact the school administrator for account help.</p>
                <div className="flex flex-wrap gap-1.5">
                  <a href={`tel:${SCHOOL.phone.replace(/\s/g, "")}`} className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[var(--bg-soft)] border border-[var(--border)] text-[10px] font-bold text-[var(--fg-muted)] hover:text-brand-500 hover:border-brand-500/40 transition-colors"><Phone className="h-2.5 w-2.5" strokeWidth={2.5} /> Call</a>
                  <a href={`mailto:${SCHOOL.email}`} className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[var(--bg-soft)] border border-[var(--border)] text-[10px] font-bold text-[var(--fg-muted)] hover:text-brand-500 hover:border-brand-500/40 transition-colors"><Mail className="h-2.5 w-2.5" strokeWidth={2.5} /> Email</a>
                  <a href={SCHOOL.facebook} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[var(--bg-soft)] border border-[var(--border)] text-[10px] font-bold text-[var(--fg-muted)] hover:text-brand-500 hover:border-brand-500/40 transition-colors"><Facebook className="h-2.5 w-2.5" strokeWidth={2.5} /> Facebook</a>
                  <Link href="/contact" className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[var(--bg-soft)] border border-[var(--border)] text-[10px] font-bold text-[var(--fg-muted)] hover:text-brand-500 hover:border-brand-500/40 transition-colors"><MessageSquare className="h-2.5 w-2.5" strokeWidth={2.5} /> Contact</Link>
                </div>
              </div>
            </div>
          </motion.div>

          <p className="mt-5 text-center text-[10px] font-black uppercase tracking-[0.22em] text-[var(--fg-muted)]/70 leading-relaxed">
            © {new Date().getFullYear()} {SCHOOL.name}<br />
            <span className="text-[9px] tracking-[0.18em]">Old Collectorate Premises · Netrokona Sadar · EIIN {SCHOOL.eiin}</span>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
