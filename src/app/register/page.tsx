"use client";

/* Aurum Prime X page layer — premium navy, emerald, gold and cream design. */

/* ==========================================================================
 *  NETROKONA COLLECTORATE SCHOOL — REGISTER PAGE (AURUM PRIME X EDITION)
 *  ==========================================================================
 *  File: app/register/page.tsx
 *  Institution: Netrokona Collectorate School (EIIN 138346 · est. 2016)
 *  Language: 100% English
 *  Aesthetic: Navy · Emerald · Gold · Cream
 *  ========================================================================== */

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";
import {
  Mail, Lock, User, Eye, EyeOff, ArrowRight, ArrowLeft,
  CheckCircle2, ShieldCheck, Zap, Sparkles, GraduationCap,
  Users, BookOpen, Phone, MapPin, School,
  TrendingUp, Check, X, Building2, FileBadge, Fingerprint, Bell,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

/* ==========================================================================
 * SECTION 1: CONSTANTS
 * ========================================================================== */

const LOGO = "https://i.ibb.co.com/DBVgsGm/LOGO-2.jpg";
const EASE = [0.22, 1, 0.36, 1] as const;

const SCHOOL = {
  name: "Netrokona Collectorate School",
  short: "Netrokona Collectorate",
  tagline: "The Only Secondary School Run by Netrakona District Administration",
  motto: "Knowledge · Discipline · Service",
  eiin: "138346",
  established: "2016",
  classes: "6 – 10",
  phone: "+880 1793-716822",
  email: "netrakonacollectorate2016@gmail.com",
  address: "Old Collectorate Premises, Moktarpur, Netrokona Sadar (Ward 07), Netrokona 2400, Mymensingh Division",
  managedBy: "Netrakona District Administration",
  stats: {
    students: 600,
    teachers: 19,
    classrooms: 14,
    years: Math.max(1, new Date().getFullYear() - 2016),
  },
};

/* ==========================================================================
 * SECTION 2: PASSWORD UTILITIES
 * ========================================================================== */

function getPasswordStrength(pass: string): number {
  let score = 0;
  if (!pass) return score;
  if (pass.length >= 8) score++;
  if (/[A-Z]/.test(pass)) score++;
  if (/[0-9]/.test(pass)) score++;
  if (/[^A-Za-z0-9]/.test(pass)) score++;
  return score;
}

const PASSWORD_RULES = [
  { key: "length", label: "At least 8 characters", test: (p: string) => p.length >= 8 },
  { key: "upper", label: "One uppercase letter", test: (p: string) => /[A-Z]/.test(p) },
  { key: "number", label: "One number", test: (p: string) => /[0-9]/.test(p) },
  { key: "special", label: "One special character", test: (p: string) => /[^A-Za-z0-9]/.test(p) },
] as const;

/* ==========================================================================
 * SECTION 3: MAIN COMPONENT
 * ========================================================================== */

export default function RegisterPage() {
  const router = useRouter();

  /* -------------------- State -------------------- */
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [touched, setTouched] = useState({ name: false, email: false, password: false });

  const strength = getPasswordStrength(form.password);

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email);
  const nameValid = form.name.trim().length >= 2;
  const passwordValid = form.password.length >= 8;
  const canSubmit = nameValid && emailValid && passwordValid && agreeTerms;

  /* -------------------- Handlers -------------------- */
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!passwordValid) return toast.error("Password must be at least 8 characters");
    if (!emailValid) return toast.error("Please enter a valid email address");
    if (!nameValid) return toast.error("Please enter your full name");
    if (!agreeTerms) return toast.error("Please agree to the Terms of Service");

    setLoading(true);
    try {
      const res = await authClient.signUp.email({
        email: form.email,
        password: form.password,
        name: form.name,
      });

      if (res.error) throw new Error(res.error.message);

      const userRole = (res.data?.user as any)?.role;

      if (userRole === "admin") {
        toast.success("Admin account created! Welcome aboard.");
        router.push("/dashboard/admin");
      } else {
        toast.success("Account created! Welcome to Netrokona Collectorate.");
        router.push("/dashboard");
      }
      router.refresh();
    } catch (err: any) {
      toast.error(err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    setGoogleLoading(true);
    try {
      await authClient.signIn.social({
        provider: "google",
        callbackURL: window.location.origin + "/dashboard",
      });
    } catch (err: any) {
      toast.error(err.message || "Google signup failed");
      setGoogleLoading(false);
    }
  }

  /* ==========================================================================
   * RENDER
   * ========================================================================== */
  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-[var(--bg)]">
      {/* ============================================================
       *  LEFT SIDE — REGISTER FORM
       * ============================================================ */}
      <motion.div
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8, ease: EASE }}
        className="relative flex items-center justify-center p-4 sm:p-8 lg:p-12 overflow-hidden order-2 lg:order-1"
      >
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-[var(--primary)]/10 rounded-full blur-[100px] lg:hidden pointer-events-none" />
        <div className="absolute top-0 right-0 w-[320px] h-[320px] bg-amber-500/[0.06] rounded-full blur-[100px] lg:hidden pointer-events-none" />

        <Link href="/" className="absolute top-6 left-6 lg:hidden flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)] hover:text-[var(--fg)] z-20 group/back">
          <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover/back:-translate-x-0.5" strokeWidth={2.5} /> Back
        </Link>

        <div className="relative w-full max-w-[460px] z-10">
          <div className="text-center mb-8">
            <div className="lg:hidden flex justify-center mb-6">
              <div className="relative">
                <div className="absolute inset-0 -m-1 rounded-2xl bg-[var(--primary)]/25 blur-lg" />
                <div className="relative w-16 h-16 rounded-2xl overflow-hidden shadow-glow bg-white border border-[var(--border)] ring-1 ring-inset ring-white/20">
                  <Image src={LOGO} alt={SCHOOL.name + " Logo"} fill className="object-cover" unoptimized />
                </div>
              </div>
            </div>

            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE }} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-500/10 ring-1 ring-brand-500/20 text-[10px] font-black text-brand-500 uppercase tracking-[0.18em] mb-4">
              <Sparkles className="h-3 w-3" strokeWidth={2.5} /> New Account
            </motion.div>

            <h2 className="text-3xl sm:text-4xl font-black font-display tracking-tight mb-2">
              Join the <span className="bg-gradient-to-r from-amber-500 to-brand-500 bg-clip-text text-transparent">community</span>.
            </h2>
            <p className="text-sm text-[var(--fg-muted)] font-medium">
              Create your account at {SCHOOL.name}.
            </p>
          </div>

          <div className="relative p-6 sm:p-10 rounded-[2.5rem] bg-[var(--card)]/70 backdrop-blur-2xl border border-[var(--border)] shadow-2xl shadow-black/[0.06] overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[var(--primary)]/60 to-transparent pointer-events-none" />
            <div className="absolute -top-24 -right-24 w-64 h-64 bg-[var(--primary)]/[0.08] rounded-full blur-3xl pointer-events-none" />

            <form onSubmit={handleSubmit} className="relative space-y-5">
              {/* Full Name */}
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, ease: EASE }} className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-black uppercase tracking-[0.18em] text-[var(--fg-muted)] ml-0.5">Full Name</label>
                  <AnimatePresence>
                    {touched.name && nameValid && (
                      <motion.span initial={{ opacity: 0, x: -5 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-[0.14em] text-emerald-500">
                        <Check className="h-2.5 w-2.5" strokeWidth={3} /> Valid
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>
                <div className="relative group">
                  <div className="absolute inset-0 -m-0.5 rounded-xl bg-gradient-to-r from-brand-500/20 via-transparent to-amber-500/20 opacity-0 group-focus-within:opacity-100 blur-md transition-opacity duration-500 pointer-events-none" />
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[var(--fg-muted)] group-focus-within:text-[var(--primary)] transition-colors duration-300 z-10" strokeWidth={2.5} />
                  <Input placeholder="e.g. Ahsan Labib" className="relative pl-12 h-14 bg-[var(--bg-soft)]/70 backdrop-blur-md border border-[var(--border)] hover:border-[var(--primary)]/30 focus:border-[var(--primary)]/50 focus:bg-[var(--bg)] focus:ring-2 focus:ring-brand-500/10 transition-all duration-300 text-base rounded-xl font-medium" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} onBlur={() => setTouched({ ...touched, name: true })} required />
                </div>
              </motion.div>

              {/* Email */}
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25, ease: EASE }} className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-black uppercase tracking-[0.18em] text-[var(--fg-muted)] ml-0.5">Email Address</label>
                  <AnimatePresence>
                    {touched.email && emailValid && (
                      <motion.span initial={{ opacity: 0, x: -5 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-[0.14em] text-emerald-500">
                        <Check className="h-2.5 w-2.5" strokeWidth={3} /> Valid
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>
                <div className="relative group">
                  <div className="absolute inset-0 -m-0.5 rounded-xl bg-gradient-to-r from-brand-500/20 via-transparent to-amber-500/20 opacity-0 group-focus-within:opacity-100 blur-md transition-opacity duration-500 pointer-events-none" />
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[var(--fg-muted)] group-focus-within:text-[var(--primary)] transition-colors duration-300 z-10" strokeWidth={2.5} />
                  <Input type="email" placeholder="you@example.com" className="relative pl-12 h-14 bg-[var(--bg-soft)]/70 backdrop-blur-md border border-[var(--border)] hover:border-[var(--primary)]/30 focus:border-[var(--primary)]/50 focus:bg-[var(--bg)] focus:ring-2 focus:ring-brand-500/10 transition-all duration-300 text-base rounded-xl font-medium" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} onBlur={() => setTouched({ ...touched, email: true })} required />
                </div>
              </motion.div>

              {/* Password */}
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35, ease: EASE }} className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-[0.18em] text-[var(--fg-muted)] ml-0.5">Password</label>
                <div className="relative group">
                  <div className="absolute inset-0 -m-0.5 rounded-xl bg-gradient-to-r from-brand-500/20 via-transparent to-amber-500/20 opacity-0 group-focus-within:opacity-100 blur-md transition-opacity duration-500 pointer-events-none" />
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[var(--fg-muted)] group-focus-within:text-[var(--primary)] transition-colors duration-300 z-10" strokeWidth={2.5} />
                  <Input type={showPassword ? "text" : "password"} placeholder="Min. 8 characters" className="relative pl-12 pr-12 h-14 bg-[var(--bg-soft)]/70 backdrop-blur-md border border-[var(--border)] hover:border-[var(--primary)]/30 focus:border-[var(--primary)]/50 focus:bg-[var(--bg)] focus:ring-2 focus:ring-brand-500/10 transition-all duration-300 text-base rounded-xl tracking-widest font-medium" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} onBlur={() => setTouched({ ...touched, password: true })} required minLength={8} />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--fg-muted)] hover:text-[var(--primary)] transition-colors duration-300 p-2 rounded-lg hover:bg-[var(--primary)]/[0.08] z-10" aria-label={showPassword ? "Hide password" : "Show password"}>
                    {showPassword ? <EyeOff className="h-5 w-5" strokeWidth={2.5} /> : <Eye className="h-5 w-5" strokeWidth={2.5} />}
                  </button>
                </div>

                <div className="pt-2">
                  <div className="flex items-center gap-1.5 mb-2">
                    {[1, 2, 3, 4].map((level) => (
                      <div key={level} className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${strength >= level ? (strength === 1 ? "bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.55)]" : strength === 2 ? "bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.55)]" : strength === 3 ? "bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.55)]" : "bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.55)]") : "bg-[var(--border)]"}`} />
                    ))}
                  </div>
                  <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-[0.16em] mb-3">
                    <span className={strength > 0 ? "text-[var(--fg-muted)]" : "text-transparent"}>Security Level</span>
                    <span className={strength === 1 ? "text-red-500" : strength === 2 ? "text-amber-500" : strength === 3 ? "text-blue-500" : strength === 4 ? "text-emerald-500" : "text-transparent"}>
                      {form.password.length === 0 ? "None" : strength === 1 ? "Weak" : strength === 2 ? "Fair" : strength === 3 ? "Good" : "Strong"}
                    </span>
                  </div>

                  <AnimatePresence>
                    {form.password.length > 0 && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.3, ease: EASE }} className="grid grid-cols-2 gap-1.5 pt-1">
                        {PASSWORD_RULES.map((rule) => {
                          const passes = rule.test(form.password);
                          return (
                            <div key={rule.key} className={`flex items-center gap-1.5 text-[10px] font-bold transition-colors duration-300 ${passes ? "text-emerald-500" : "text-[var(--fg-muted)] opacity-70"}`}>
                              {passes ? <Check className="h-2.5 w-2.5 shrink-0" strokeWidth={3} /> : <X className="h-2.5 w-2.5 shrink-0" strokeWidth={3} />}
                              <span className="truncate">{rule.label}</span>
                            </div>
                          );
                        })}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>

              {/* Terms */}
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.45, ease: EASE }} className="flex items-start gap-3 pt-2">
                <input type="checkbox" id="terms" checked={agreeTerms} onChange={(e) => setAgreeTerms(e.target.checked)} className="mt-1 w-4 h-4 rounded-md border-[var(--border)] text-[var(--primary)] focus:ring-2 focus:ring-brand-500/20 focus:ring-offset-0 cursor-pointer transition-all" />
                <label htmlFor="terms" className="text-xs font-medium text-[var(--fg-muted)] leading-relaxed cursor-pointer select-none">
                  I agree to the <Link href="/terms" className="text-[var(--primary)] hover:underline underline-offset-4 decoration-2 font-bold">Terms of Service</Link> and <Link href="/privacy" className="text-[var(--primary)] hover:underline underline-offset-4 decoration-2 font-bold">Privacy Policy</Link>.
                </label>
              </motion.div>

              {/* Submit */}
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55, ease: EASE }}>
                <Button type="submit" disabled={!canSubmit || loading} className="relative w-full h-14 gradient-brand text-base font-bold shadow-xl shadow-[var(--primary)]/25 hover:shadow-2xl hover:shadow-[var(--primary)]/35 hover:scale-[1.01] disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-300 rounded-xl group mt-2 overflow-hidden" loading={loading}>
                  <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                  <span className="relative inline-flex items-center">Create Account<ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform duration-300" strokeWidth={2.5} /></span>
                </Button>
              </motion.div>
            </form>

            <div className="relative my-7">
              <div className="absolute inset-0 flex items-center"><div className="w-full h-px bg-gradient-to-r from-transparent via-[var(--border)] to-transparent" /></div>
              <div className="relative flex justify-center text-[10px] font-black uppercase tracking-[0.2em]"><span className="px-4 bg-[var(--card)] text-[var(--fg-muted)]">Or sign up with</span></div>
            </div>

            <Button variant="outline" size="lg" className="w-full h-14 bg-[var(--card)] hover:bg-[var(--bg-soft)] border border-[var(--border)] hover:border-[var(--primary)]/30 font-bold text-base rounded-xl transition-all duration-300 hover:shadow-md ring-1 ring-inset ring-white/[0.03] group/google" onClick={handleGoogle} loading={googleLoading} type="button">
              <svg className="h-5 w-5 mr-3 transition-transform duration-300 group-hover/google:scale-110" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              Continue with Google
            </Button>
          </div>

          <p className="mt-8 text-center text-sm font-bold text-[var(--fg-muted)]">
            Already have an account? <Link href="/login" className="text-[var(--primary)] hover:underline underline-offset-4 decoration-2 transition-colors">Sign in</Link>
          </p>

          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7, duration: 0.5, ease: EASE }} className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[9px] uppercase tracking-[0.16em] font-black text-[var(--fg-muted)] opacity-70">
            <span className="inline-flex items-center gap-1"><ShieldCheck className="h-3 w-3 text-emerald-500" strokeWidth={2.5} /> Encrypted</span>
            <span className="w-1 h-1 rounded-full bg-[var(--fg-muted)] opacity-30" />
            <span className="inline-flex items-center gap-1"><Fingerprint className="h-3 w-3 text-brand-500" strokeWidth={2.5} /> Verified</span>
            <span className="w-1 h-1 rounded-full bg-[var(--fg-muted)] opacity-30" />
            <span className="inline-flex items-center gap-1"><Zap className="h-3 w-3 text-amber-500" strokeWidth={2.5} /> Instant Access</span>
          </motion.div>
        </div>
      </motion.div>

      {/* ============================================================
       *  RIGHT SIDE — BRANDING PANEL
       * ============================================================ */}
      <motion.div
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8, ease: EASE, delay: 0.1 }}
        className="hidden lg:flex relative flex-col justify-between p-12 lg:p-16 overflow-hidden bg-[var(--bg)] border-l border-[var(--border)] order-1 lg:order-2"
      >
        <div className="absolute inset-0 opacity-[0.5]" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, var(--border) 1px, transparent 0)", backgroundSize: "32px 32px", maskImage: "radial-gradient(ellipse 70% 70% at 50% 50%, #000 40%, transparent 100%)", WebkitMaskImage: "radial-gradient(ellipse 70% 70% at 50% 50%, #000 40%, transparent 100%)" }} />

        <motion.div animate={{ scale: [1, 1.1, 1], opacity: [0.12, 0.18, 0.12] }} transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }} className="absolute -top-32 -left-32 w-[600px] h-[600px] bg-[var(--primary)] rounded-full blur-[120px] pointer-events-none" />
        <motion.div animate={{ scale: [1, 1.2, 1], opacity: [0.1, 0.18, 0.1] }} transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 1 }} className="absolute -bottom-32 -right-32 w-[500px] h-[500px] bg-amber-500 rounded-full blur-[100px] pointer-events-none" />

        {/* Brand Lockup with FULL NAME */}
        <Link href="/" className="relative z-10 flex items-center gap-4 justify-end w-max ml-auto group">
          <div className="text-right">
            <p className="font-extrabold text-lg xl:text-xl leading-tight gradient-text tracking-tight max-w-[280px] ml-auto">
              {SCHOOL.name}
            </p>
            <p className="text-[10px] font-black text-[var(--fg-muted)] tracking-[0.2em] uppercase mt-1">
              EIIN {SCHOOL.eiin} · Est. {SCHOOL.established}
            </p>
          </div>
          <div className="relative shrink-0">
            <div className="absolute inset-0 -m-1 rounded-2xl bg-[var(--primary)]/25 blur-lg opacity-60 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="relative w-14 h-14 rounded-2xl overflow-hidden shadow-2xl shadow-brand-500/30 border border-white/20 ring-1 ring-inset ring-white/20 bg-white group-hover:scale-105 transition-transform duration-500">
              <Image src={LOGO} alt={SCHOOL.name} fill className="object-cover" unoptimized />
            </div>
          </div>
        </Link>

        <div className="relative z-10 max-w-xl ml-auto text-right mt-12">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.6, ease: EASE }}>
            <div className="relative inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--card)]/60 backdrop-blur-md border border-[var(--primary)]/25 ring-1 ring-inset ring-white/[0.04] text-[10px] font-black text-[var(--primary)] uppercase tracking-[0.2em] mb-8 ml-auto">
              <Sparkles className="h-3.5 w-3.5" strokeWidth={2.5} /> Est. {SCHOOL.established} · Government Partner
            </div>

            <h1 className="text-4xl lg:text-5xl font-black font-display leading-[1.05] mb-6 tracking-tight">
              Start your journey with <span className="gradient-text">{SCHOOL.name}</span>.
            </h1>

            <p className="text-lg text-[var(--fg-muted)] font-medium leading-relaxed mb-3">
              {SCHOOL.tagline}. Register to access notices, admission applications, exam schedules, and the full school portal — all in one place.
            </p>

            <p className="text-[11px] font-black uppercase tracking-[0.2em] text-amber-600 mb-10">
              {SCHOOL.motto}
            </p>

            <div className="space-y-4 flex flex-col items-end">
              {[
                { icon: BookOpen, text: "Instant access to the member dashboard", tone: "brand" },
                { icon: Bell, text: "Real-time school notices & events", tone: "amber" },
                { icon: GraduationCap, text: "Seamless online admission applications", tone: "emerald" },
                { icon: FileBadge, text: "Download academic documents anytime", tone: "blue" },
              ].map((item, i) => {
                const Icon = item.icon;
                return (
                  <motion.div key={i} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 + i * 0.08, duration: 0.5, ease: EASE }} className="flex items-center gap-4 flex-row-reverse group/item w-full justify-end">
                    <div className={`relative w-9 h-9 rounded-full grid place-items-center shrink-0 group-hover/item:scale-110 transition-all duration-300 ring-1 ring-inset ${item.tone === "amber" ? "bg-amber-500/10 ring-amber-500/25 text-amber-500" : item.tone === "emerald" ? "bg-emerald-500/10 ring-emerald-500/25 text-emerald-500" : item.tone === "blue" ? "bg-blue-500/10 ring-blue-500/25 text-blue-500" : "bg-brand-500/10 ring-brand-500/25 text-brand-500"}`}>
                      <Icon className="h-4 w-4" strokeWidth={2.5} />
                    </div>
                    <span className="text-[15px] font-bold text-[var(--fg)] group-hover/item:text-[var(--primary)] transition-colors duration-300 tracking-tight text-right">{item.text}</span>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </div>

        {/* School stats */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7, duration: 0.6, ease: EASE }} className="relative z-10 grid grid-cols-4 gap-2 mt-10 mb-8">
          {[
            { icon: Users, value: SCHOOL.stats.students + "+", label: "Students", tone: "brand" },
            { icon: GraduationCap, value: SCHOOL.stats.teachers, label: "Teachers", tone: "amber" },
            { icon: School, value: SCHOOL.stats.classrooms, label: "Rooms", tone: "emerald" },
            { icon: TrendingUp, value: SCHOOL.stats.years + "+", label: "Years", tone: "blue" },
          ].map(({ icon: Icon, value, label, tone }) => (
            <div key={label} className="relative p-3 rounded-2xl bg-[var(--card)]/60 backdrop-blur-md border border-[var(--border)] text-center hover:border-[var(--primary)]/30 transition-colors duration-300 overflow-hidden">
              <div className={`w-7 h-7 rounded-lg grid place-items-center mx-auto mb-1.5 ring-1 ring-inset ${tone === "amber" ? "bg-amber-500/10 ring-amber-500/20 text-amber-500" : tone === "emerald" ? "bg-emerald-500/10 ring-emerald-500/20 text-emerald-500" : tone === "blue" ? "bg-blue-500/10 ring-blue-500/20 text-blue-500" : "bg-brand-500/10 ring-brand-500/20 text-brand-500"}`}>
                <Icon className="h-3.5 w-3.5" strokeWidth={2.5} />
              </div>
              <div className="text-[15px] font-black leading-none mb-0.5 tabular-nums">{value}</div>
              <div className="text-[8.5px] uppercase tracking-[0.14em] font-black text-[var(--fg-muted)] opacity-70">{label}</div>
            </div>
          ))}
        </motion.div>

        {/* School identity card */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.85, duration: 0.6, ease: EASE }} className="relative z-10 rounded-2xl bg-[var(--card)]/60 backdrop-blur-md border border-[var(--border)] p-4 overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-amber-500/40 to-transparent" />
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500 to-amber-600 text-white grid place-items-center shrink-0 shadow-md shadow-amber-500/25">
              <Building2 className="h-4 w-4" strokeWidth={2.5} />
            </div>
            <div className="flex-1 min-w-0 text-left">
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span className="text-[10px] font-black uppercase tracking-[0.16em] text-amber-600">Managed by</span>
                <span className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg)]">{SCHOOL.managedBy}</span>
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-[10.5px]">
                <div className="flex items-center gap-1.5 text-[var(--fg-muted)]"><Phone className="h-2.5 w-2.5 shrink-0 text-brand-500" strokeWidth={2.5} /><span className="truncate font-semibold">{SCHOOL.phone}</span></div>
                <div className="flex items-center gap-1.5 text-[var(--fg-muted)]"><GraduationCap className="h-2.5 w-2.5 shrink-0 text-brand-500" strokeWidth={2.5} /><span className="truncate font-semibold">Classes {SCHOOL.classes}</span></div>
                <div className="col-span-2 flex items-start gap-1.5 text-[var(--fg-muted)]"><MapPin className="h-2.5 w-2.5 shrink-0 mt-0.5 text-brand-500" strokeWidth={2.5} /><span className="truncate font-semibold">{SCHOOL.address}</span></div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Security footer */}
        <div className="relative z-10 flex items-center justify-end gap-6 pt-6 mt-6 border-t border-[var(--border)]/60">
          <div className="flex items-center gap-2 text-[10px] font-black text-[var(--fg-muted)] uppercase tracking-[0.18em]">
            <div className="w-7 h-7 rounded-lg bg-amber-500/10 ring-1 ring-amber-500/20 grid place-items-center"><Zap className="h-3.5 w-3.5 text-amber-500" strokeWidth={2.5} /></div>
            Instant Access
          </div>
          <div className="flex items-center gap-2 text-[10px] font-black text-[var(--fg-muted)] uppercase tracking-[0.18em]">
            <div className="w-7 h-7 rounded-lg bg-emerald-500/10 ring-1 ring-emerald-500/20 grid place-items-center"><ShieldCheck className="h-3.5 w-3.5 text-emerald-500" strokeWidth={2.5} /></div>
            100% Secure
          </div>
        </div>
      </motion.div>
    </div>
  );
}
